import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { isAbsolute } from 'node:path';
import { StringDecoder } from 'node:string_decoder';
import { randomUUID, timingSafeEqual } from 'node:crypto';

const token = process.env.RUNNER_TOKEN;
if (!token || token.length < 24) throw new Error('RUNNER_TOKEN en az 24 karakter olmalıdır.');
const toolchainPath = process.env.RUNNER_TOOLCHAIN_DIR;
if (toolchainPath && !isAbsolute(toolchainPath)) throw new Error('RUNNER_TOOLCHAIN_DIR mutlak bir yol olmalıdır.');
const toolchain = toolchainPath && realpathSync(toolchainPath);
const image = process.env.RUNNER_IMAGE || (toolchain ? 'alpine:3.23' : 'rust:1.91-slim-bookworm');
const compile = toolchain
  ? 'set -- /opt/rust/lib/rustlib/*-unknown-linux-musl/bin/rust-lld && timeout -k 1 8 /opt/rust/bin/rustc --edition=2024 -C linker="$1" -C linker-flavor=ld.lld main.rs -o program'
  : 'timeout -k 1 8 rustc --edition=2024 main.rs -o program';
const runtime = process.env.RUNNER_RUNTIME;
const coursePath = process.env.RUNNER_COURSE_LIBS_DIR;
if (coursePath && !isAbsolute(coursePath)) throw new Error('Kurs kitaplığı yolu mutlak olmalıdır.');
const courseLibs = coursePath && realpathSync(coursePath);
const courseFlags = '-L dependency=/opt/course ' + ['tokio','axum','tower','serde_json','futures_core']
  .map(name => `--extern ${name}=/opt/course/lib${name}.rlib`).join(' ');
let active = 0;

function sandbox(source, useCourseLibs) {
  return new Promise(resolve => {
    const name = `academy-${randomUUID()}`;
    const args = ['run','--rm','--pull=never','--name',name,'-i','--network=none','--ipc=none',
      '--memory=384m','--memory-swap=384m','--cpus=1','--pids-limit=64','--read-only',
      '--cap-drop=ALL','--security-opt=no-new-privileges','--user=65534:65534',
      '--tmpfs=/tmp:rw,exec,nosuid,nodev,size=64m,mode=1777','--workdir=/tmp',
      '--ulimit=nofile=128:128','--ulimit=fsize=16777216:16777216','--log-driver=none',
      ...(runtime ? ['--runtime',runtime] : []),
      ...(toolchain ? ['--mount',`type=bind,src=${toolchain},dst=/opt/rust,readonly`,'--env','LD_LIBRARY_PATH=/opt/rust/compat'] : []),
      ...(useCourseLibs ? ['--mount',`type=bind,src=${courseLibs},dst=/opt/course,readonly`] : []),
      image,'sh','-c',`cat > main.rs && ${compile}${useCourseLibs ? ' ' + courseFlags : ''} || exit "$?"
        timeout -k 1 2 ./program
        status=$?
        case "$status" in 137|143) exit 124 ;; *) exit "$status" ;; esac`];
    const child = spawn('docker',args,{stdio:['pipe','pipe','pipe']});
    const outputDecoder = new StringDecoder('utf8');
    const diagnosticDecoder = new StringDecoder('utf8');
    let output = '', diagnostics = '', stopped = '', bytes = 0;
    const stop = reason => {
      if (stopped) return;
      stopped = reason;
      spawn('docker',['rm','-f',name],{stdio:'ignore'}).on('error',()=>{});
      child.kill('SIGKILL');
    };
    const timer = setTimeout(()=>stop('Süre sınırı aşıldı.'),14000);
    const collect = (chunk, stderr) => {
      bytes += chunk.length;
      if (bytes > 32768) return stop('Çıktı sınırı aşıldı.');
      if (stderr) diagnostics += diagnosticDecoder.write(chunk);
      else output += outputDecoder.write(chunk);
    };
    child.stdout.on('data',c=>collect(c,false));
    child.stderr.on('data',c=>collect(c,true));
    child.stdin.on('error',()=>{});
    child.on('error',()=>{ stopped='Çalıştırıcıya ulaşılamadı.'; });
    child.on('close',code=>{
      clearTimeout(timer);
      output += outputDecoder.end();
      diagnostics += diagnosticDecoder.end();
      if ([125,126,127].includes(code)) {
        console.error(diagnostics);
        return resolve({ok:false,output:'',diagnostics:'Çalıştırma ortamı kullanılamıyor.',unavailable:true});
      }
      resolve({ok:code===0 && !stopped,output,diagnostics:stopped || (code===124 ? 'Süre sınırı aşıldı.' : diagnostics)});
    });
    child.stdin.end(source);
  });
}

createServer(async (req,res)=>{
  const send = (status,body) => {res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(body));};
  const auth = Buffer.from(req.headers.authorization || '');
  const expected = Buffer.from(`Bearer ${token}`);
  if (auth.length !== expected.length || !timingSafeEqual(auth,expected)) return send(401,{error:'Yetkisiz istek.'});
  if(req.method!=='POST' || req.url!=='/run') return send(404,{error:'İstek bulunamadı.'});
  if(active>=3) return send(429,{error:'Çalıştırıcı dolu. Biraz sonra yeniden dene.'});
  active++;
  try {
    const chunks=[];
    let size=0;
    for await(const chunk of req) {
      size+=chunk.length;
      if(size>40000) return send(413,{error:'Kod uzunluğu sınırı aşıldı.'});
      chunks.push(chunk);
    }
    const {code,profile}=JSON.parse(Buffer.concat(chunks).toString());
    if(typeof code!=='string' || Buffer.byteLength(code)>30000) return send(400,{error:'Geçersiz Rust kodu.'});
    if (profile !== undefined && profile !== 'async') return send(400,{error:'Geçersiz ders ortamı.'});
    if (profile === 'async' && !courseLibs) return send(503,{error:'Tokio ve Axum çalışma ortamı yapılandırılmamış.'});
    const result=await sandbox(code,profile === 'async');
    send(result.unavailable?503:200,result);
  } catch {send(400,{error:'Geçersiz çalıştırma isteği.'});}
  finally {active--;}
}).listen(Number(process.env.RUNNER_PORT || 4310),process.env.RUNNER_HOST || '127.0.0.1');

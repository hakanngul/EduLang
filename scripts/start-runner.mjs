import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'

// RUNNER_TOKEN gibi gerekli değerleri dışarıdan al; DB ve uygulama sırlarını child'a geçirme.
const allowed=['PATH','HOME','DOCKER_HOST','DOCKER_CONTEXT','DOCKER_CONFIG','XDG_RUNTIME_DIR','RUNNER_TOKEN','RUNNER_TOOLCHAIN_DIR','RUNNER_COURSE_LIBS_DIR','RUNNER_IMAGE','RUNNER_PYTHON_IMAGE','RUNNER_DART_IMAGE','RUNNER_RUNTIME','RUNNER_HOST','RUNNER_PORT','RUNNER_REQUIRE_HARDENED_RUNTIME']
const env=Object.fromEntries(allowed.filter(key=>process.env[key]!==undefined).map(key=>[key,process.env[key]]))
if(!env.RUNNER_TOKEN)throw new Error('RUNNER_TOKEN gerekli.')
for(const key of Object.keys(process.env))if(!allowed.includes(key))delete process.env[key]
const child=spawn(process.execPath,['runner/server.mjs'],{cwd:fileURLToPath(new URL('..',import.meta.url)),env,stdio:'inherit'})
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>child.kill(signal))
child.on('exit',code=>{process.exitCode=code??1})

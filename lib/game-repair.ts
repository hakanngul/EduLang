import { randomBytes } from 'node:crypto'
import { db } from '@/lib/db'
import { runnerEndpoint } from '@/lib/runner-endpoint'
import { buildHarness, judge, newMarker, stripMarkers } from '@/lib/python-harness.mjs'
import * as dartHarness from '@/lib/dart-harness.mjs'

type Case=[string,string]
export type RepairAnswer={cases:Case[];hints:string[];solution:string}
export type RepairPayload={prompt:string;starter:string;level:number;boss:boolean;examples:Case[];testCount:number}
type RunnerResult={ok:boolean;output:string;diagnostics:string}
export function repairAnswer(value:unknown):RepairAnswer|null{
 if(!value||typeof value!=='object')return null
 const data=value as Partial<RepairAnswer>
 if(!Array.isArray(data.cases)||!Array.isArray(data.hints)||typeof data.solution!=='string')return null
 if(data.cases.length<2||data.cases.length>8||data.cases.some(item=>!Array.isArray(item)||item.length!==2||item.some(part=>typeof part!=='string'))||data.hints.some(item=>typeof item!=='string'))return null
 return data as RepairAnswer
}
export async function previousRepair(id:string,language:string,position:number){
 return db.gameChallenge.findFirst({where:{type:'REPAIR',language,position:{lt:position}},orderBy:{position:'desc'},select:{id:true}})
}
export async function runRepair(language:string,code:string,cases:Case[]){
 const marker=`EDULANG_${randomBytes(12).toString('hex')}`
 if(language==='rust'){
  const source=`${code}\nfn main() {\n${cases.map(([call],index)=>`    println!("${marker}:${index}:{:?}", ${call});`).join('\n')}\n}`
  let result:RunnerResult
  try{
   const response=await fetch(runnerEndpoint(),{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${process.env.RUNNER_TOKEN}`},body:JSON.stringify({code:source}),signal:AbortSignal.timeout(17000)})
   if(!response.ok)return {unavailable:true,diagnostics:'Rust çalıştırıcısı şu anda yanıt vermiyor.',passed:false,passedCount:0}
   result=await response.json() as RunnerResult
  }catch{return {unavailable:true,diagnostics:'Rust çalıştırıcısına ulaşılamadı.',passed:false,passedCount:0}}
  const lines=result.output.replace(/\r\n/g,'\n').trimEnd().split('\n')
  const passedCount=result.ok?cases.filter(([,expected],index)=>lines[index]===`${marker}:${index}:${expected}`).length:0
  const diagnostics=result.diagnostics.split(/\r?\n/).filter(line=>!line.includes(marker)).join('\n').slice(0,16000)
  return {unavailable:false,diagnostics,passed:result.ok&&passedCount===cases.length,passedCount}
 }
 if(language==='go'){
  const source=`${code}\nfunc main(){\n${cases.map(([call],index)=>`println("${marker}:${index}:START");println(${call});println("${marker}:${index}:END")`).join('\n')}\n}`
  type GoResult={Errors:string;Events:{Message:string;Kind:string}[];Status:number}
  let result:GoResult
  try{
   const response=await fetch('https://play.golang.org/compile',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({version:'2',body:source,withVet:'true'}),signal:AbortSignal.timeout(18000),cache:'no-store'})
   if(!response.ok)return {unavailable:true,diagnostics:'Go çalıştırıcısı şu anda yanıt vermiyor.',passed:false,passedCount:0}
   result=await response.json() as GoResult
  }catch{return {unavailable:true,diagnostics:'Go çalıştırıcısına ulaşılamadı.',passed:false,passedCount:0}}
  const stderr=(result.Events||[]).filter(event=>event.Kind==='stderr').map(event=>event.Message).join('').replace(/\r\n/g,'\n')
  const passedCount=result.Status===0&&!result.Errors?cases.filter(([,expected],index)=>{
   const start=`${marker}:${index}:START\n`,end=`\n${marker}:${index}:END`
   const from=stderr.indexOf(start),until=from<0?-1:stderr.indexOf(end,from+start.length)
   return from>=0&&until>=0&&stderr.slice(from+start.length,until)===expected
  }).length:0
  const diagnostics=[result.Errors,stderr.replace(new RegExp(`${marker}:\\d+:START\\n[\\s\\S]*?\\n${marker}:\\d+:END\\n?`,'g'),'')].filter(Boolean).join('\n').split(/\r?\n/).filter(line=>!line.includes(marker)).join('\n').slice(0,16000)
  return {unavailable:false,diagnostics,passed:result.Status===0&&!result.Errors&&passedCount===cases.length,passedCount}
 }
 if(language==='python'){
  const suite={mode:'function',cases:cases.map(([call,expected])=>({call,expected}))}
  const pyMarker=newMarker()
  let result:RunnerResult
  try{
   const response=await fetch(runnerEndpoint(),{method:'POST',headers:{'content-type':'application/json',authorization:`Bearer ${process.env.RUNNER_TOKEN}`},body:JSON.stringify({code:buildHarness(code,suite,pyMarker),profile:'python'}),signal:AbortSignal.timeout(17000)})
   if(!response.ok)return {unavailable:true,diagnostics:'Python çalıştırıcısı şu anda yanıt vermiyor.',passed:false,passedCount:0}
   result=await response.json() as RunnerResult
  }catch{return {unavailable:true,diagnostics:'Python çalıştırıcısına ulaşılamadı.',passed:false,passedCount:0}}
  const verdict=judge(result.output||'',suite,pyMarker)
  const diagnostics=stripMarkers(result.diagnostics||'',pyMarker).slice(0,16000)
  return {unavailable:false,diagnostics,passed:Boolean(verdict.allPassed),passedCount:verdict.passed}
 }
 if(language==='dart'){
  const suite={mode:'function',cases:cases.map(([call,expected])=>({call,expected}))}
  const dMarker=dartHarness.newMarker()
  let result:RunnerResult
  try{
   const response=await fetch(runnerEndpoint(),{method:'POST',headers:{'content-type':'application/json',authorization:`Bearer ${process.env.RUNNER_TOKEN}`},body:JSON.stringify({code:dartHarness.buildHarness(code,suite,dMarker),profile:'dart'}),signal:AbortSignal.timeout(17000)})
   if(!response.ok)return {unavailable:true,diagnostics:'Dart çalıştırıcısı şu anda yanıt vermiyor.',passed:false,passedCount:0}
   result=await response.json() as RunnerResult
  }catch{return {unavailable:true,diagnostics:'Dart çalıştırıcısına ulaşılamadı.',passed:false,passedCount:0}}
  const verdict=dartHarness.judge(result.output||'',suite,dMarker)
  const diagnostics=dartHarness.stripMarkers(result.diagnostics||'',dMarker).slice(0,16000)
  return {unavailable:false,diagnostics,passed:Boolean(verdict.allPassed),passedCount:verdict.passed}
 }
 return {unavailable:true,diagnostics:'Bu oyun dili desteklenmiyor.',passed:false,passedCount:0}
}
export function repairTips(language:string,diagnostics:string){
 const tips:string[]=[]
 if(language==='rust'){
  if(/E0382/.test(diagnostics))tips.push('E0382: Değer taşındıktan sonra eski bağlama kullanılamaz. Yeni sahibi veya bir referansı kullan.')
  if(/E0502/.test(diagnostics))tips.push('E0502: Paylaşımlı ve değiştirilebilir ödünç almaların kullanım sırasını kontrol et.')
  if(/E0106/.test(diagnostics))tips.push('E0106: Dönen referansın hangi girdiye bağlı olduğunu yaşam süresi parametresiyle belirt.')
  if(/E0308/.test(diagnostics))tips.push('E0308: Derleyicinin beklediği türle bulduğu türü karşılaştır.')
 }else if(language==='python'){
  if(/SyntaxError|IndentationError/.test(diagnostics))tips.push('Sözdizimi hatası: iki nokta, girinti ve parantezleri satır satır kontrol et.')
  if(/NameError/.test(diagnostics))tips.push('NameError: değişkenin kullanıldığı yerde tanımlı olduğundan emin ol.')
  if(/TypeError/.test(diagnostics))tips.push('TypeError: işlemdeki değerlerin türlerini karşılaştır.')
  if(/KeyError/.test(diagnostics))tips.push('KeyError: anahtar yoksa get() veya in ile kontrol et.')
  if(/ZeroDivisionError/.test(diagnostics))tips.push('ZeroDivisionError: bölmeden önce paydanın sıfır olup olmadığına bak.')
 }else if(language==='dart'){
  if(/Expected ';'|Expected an identifier|Expected to find/.test(diagnostics))tips.push('Sözdizimi hatası: noktalı virgül, parantez ve süslü parantezleri kontrol et.')
  if(/isn't defined|Undefined name/.test(diagnostics))tips.push('Tanımsız ad: değişken veya fonksiyonun kullanıldığı yerde tanımlı olduğundan emin ol.')
  if(/can't be assigned|isn't a subtype|argument type/.test(diagnostics))tips.push('Tür uyuşmazlığı: atanan değerin türüyle değişkenin türünü karşılaştır.')
  if(/nullable|can't be used as a|null check/.test(diagnostics))tips.push('Null safety: String? gibi nullable değeri ?, ?? veya null kontrolüyle kullan.')
 }else{
  if(/cannot use/.test(diagnostics))tips.push('Dönüş türü ve ifadenin türü uyuşmuyor. Fonksiyon imzasını kontrol et.')
  if(/index out of range/.test(diagnostics))tips.push('Slice indekslemeden önce uzunluğu kontrol et.')
 }
 return tips
}

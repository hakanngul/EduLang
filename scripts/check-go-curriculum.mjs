import assert from 'node:assert/strict'
import { goLessons } from '../prisma/go-course.mjs'
import { goFrameworkLessons } from '../prisma/go-frameworks.mjs'

const mode=process.argv[2] ?? '--core'
let lessons
if(mode==='--core')lessons=goLessons
else if(mode==='--frameworks')lessons=goFrameworkLessons
else if(mode==='--gap'){
 const {goGapLessons}=await import('../prisma/go-gap.mjs')
 lessons=goGapLessons
}else if(mode==='--all'){
 const {goGapLessons}=await import('../prisma/go-gap.mjs')
 lessons=[...goLessons,...goFrameworkLessons,...goGapLessons]
}else throw Error('Kullanım: --core | --frameworks | --gap | --all')

async function verify(lesson){
 const code=lesson.solution.split('```go\n')[1]?.split('\n```')[0]
 assert.ok(code,`${lesson.slug}: Go çözümü bulunamadı`)
 const {fn,args,expected}=lesson.tests
 const marker=`KONTROL_${lesson.slug.replace(/[^a-z0-9]/g,'_')}`
 const source=`${code}\nfunc init(){\n${args.map((arg,index)=>`println("${marker}:${index}:START")\nprintln(${fn}(${arg}))\nprintln("${marker}:${index}:END")`).join('\n')}\n}`
 const response=await fetch('https://play.golang.org/compile',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({version:'2',body:source,withVet:'true'}),signal:AbortSignal.timeout(30000)})
 assert.ok(response.ok,`${lesson.slug}: Go Playground HTTP ${response.status}`)
 const result=await response.json()
 assert.equal(result.Errors,'',`${lesson.slug}: ${result.Errors}`)
 assert.equal(result.Status,0,`${lesson.slug}: çalışma hatası`)
 const stderr=result.Events?.filter(event=>event.Kind==='stderr').map(event=>event.Message).join('')??''
 const normalized=stderr.replace(/\r\n/g,'\n')
 for(const [index,want] of expected.entries()){
  const start=`${marker}:${index}:START\n`
  const end=`\n${marker}:${index}:END`
  const from=normalized.indexOf(start)
  const until=from<0?-1:normalized.indexOf(end,from+start.length)
  const got=until<0?undefined:normalized.slice(from+start.length,until)
  assert.equal(got,want,`${lesson.slug}: vaka ${index+1}`)
 }
 return `${lesson.slug} · ${expected.length} vaka`
}
let failures=0
for(let index=0;index<lessons.length;index+=4){
 const results=await Promise.allSettled(lessons.slice(index,index+4).map(verify))
 for(const result of results){
  if(result.status==='fulfilled')console.log(result.value)
  else{failures++;console.error(result.reason)}
 }
}
console.log(`${lessons.length-failures}/${lessons.length} Go dersi doğrulandı`)
if(failures)process.exitCode=1

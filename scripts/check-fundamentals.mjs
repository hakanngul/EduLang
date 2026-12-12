import assert from 'node:assert/strict'
import { fundamentals } from '../prisma/fundamentals.mjs'
import { nextLessons } from '../prisma/next-paths.mjs'

async function run(code,profile) {
 const response = await fetch(new URL('/run',process.env.RUNNER_URL), {
  method:'POST',
  headers:{'Content-Type':'application/json',Authorization:`Bearer ${process.env.RUNNER_TOKEN}`},
  body:JSON.stringify({code,profile}),
  signal:AbortSignal.timeout(18000),
 })
 assert.ok(response.ok, `Çalıştırıcı HTTP ${response.status}`)
 return response.json()
}

let lessons = process.argv.includes('--next') ? nextLessons : fundamentals
if (process.argv.includes('--frameworks')) {
 const [{actixLessons}, {rocketLessons}] = await Promise.all([
  import('../prisma/actix-hotel.mjs'),
  import('../prisma/rocket-library.mjs'),
 ])
 lessons = [...actixLessons, ...rocketLessons]
}

if (process.argv.includes('--ui')) {
 const [{tauriLessons}, {dioxusLessons}] = await Promise.all([
  import('../prisma/tauri-course.mjs'),
  import('../prisma/dioxus-course.mjs'),
 ])
 lessons = [...tauriLessons, ...dioxusLessons]
}

if (process.argv.includes('--gap')) {
 const {rustGapLessons} = await import('../prisma/rust-gap.mjs')
 lessons = rustGapLessons
}

for (const lesson of lessons) {
 const {profile}=lesson.tests
 const example=await run(lesson.example,profile)
 assert.ok(example.ok,`${lesson.slug} örneği: ${example.diagnostics}`)
 const {fn,args,expected}=lesson.tests
 const harness = code => `mod ogrenci {
${code}
    pub fn degerlendir() {
        ${args.map(input=>`println!("{}", ${fn}(${input}));`).join('\n        ')}
    }
}
fn main() { ogrenci::degerlendir(); }`
 const result=await run(harness(lesson.reference),profile)
 assert.ok(result.ok,`${lesson.slug} çözümü: ${result.diagnostics}`)
 assert.equal(result.output,expected.join('\n')+'\n',lesson.slug)
 const starter=await run(harness(lesson.starter),profile)
 assert.equal(starter.ok,false, `${lesson.slug} başlangıç kodu tamamlanmamış kalmalı`)
 assert.match(starter.diagnostics,/not yet implemented/, `${lesson.slug} başlangıç kodu derlenebilmeli`)
 console.log(`${lesson.slug} · örnek, başlangıç kodu ve ${args.length} vaka doğrulandı`)
}

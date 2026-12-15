// Test Otomasyonu Academy içerik denetimi (ağ gerektirmez).
//  1. Şema: zorunlu alanlar, benzersiz slug, geçerli modül, kaynak URL'leri.
//  2. Çözüm ve başlangıç kodları TypeScript strict ile derlenir.
//  3. Çözüm, tests.checks vakalarının tamamını geçer; başlangıç kodu en az bir vakada başarısız olur.
// Kullanım: node scripts/check-test-automation.mjs
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import vm from 'node:vm'
import ts from 'typescript'
import { testAutomationCourses, testAutomationLessons } from '../prisma/test-automation-course.mjs'

const extract = (lesson) => lesson.solution.split('```ts\n')[1]?.split('\n```')[0]
const course = testAutomationCourses[0]
const moduleIds = new Set(course.modules.map(([id]) => id))
const slugs = new Set()
const errors = []
const fail = (slug, message) => errors.push(`${slug}: ${message}`)

for (const [id] of course.modules) {
  if (!testAutomationLessons.some((l) => l.moduleId === id)) fail(id, 'modülde ders yok')
}
for (const l of testAutomationLessons) {
  if (slugs.has(l.slug)) fail(l.slug, 'tekrar eden slug')
  slugs.add(l.slug)
  if (!moduleIds.has(l.moduleId)) fail(l.slug, `bilinmeyen modül ${l.moduleId}`)
  for (const key of ['title', 'summary', 'explanation', 'example', 'exercise', 'starter', 'solution']) {
    if (typeof l[key] !== 'string' || !l[key].trim()) fail(l.slug, `${key} boş`)
  }
  if (l.objectives?.length < 2) fail(l.slug, 'en az 2 hedef gerekli')
  if (l.hints?.length < 2) fail(l.slug, 'en az 2 ipucu gerekli')
  if (!l.sources?.length || l.sources.some(([t, u, e]) => !t || !/^https:\/\//.test(u) || !e)) fail(l.slug, 'kaynak eksik veya geçersiz')
  if (!extract(l)) fail(l.slug, 'çözümde ts kod bloğu yok')
  if (l.tests?.mode !== 'static' || !l.tests.checks?.length) fail(l.slug, 'tests.checks yok')
}

// TypeScript derlemesi
const dir = mkdtempSync(join(tmpdir(), 'ta-check-'))
try {
  for (const l of testAutomationLessons) {
    writeFileSync(join(dir, `${l.slug}.starter.ts`), l.starter)
    writeFileSync(join(dir, `${l.slug}.solution.ts`), extract(l) ?? '')
  }
  writeFileSync(join(dir, 'tsconfig.json'), JSON.stringify({ compilerOptions: { strict: true, noEmit: true, target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', lib: ['ES2022', 'DOM', 'DOM.Iterable'], skipLibCheck: true, types: [] }, include: ['*.ts'] }))
  try {
    execFileSync('npx', ['tsc', '-p', join(dir, 'tsconfig.json')], { stdio: 'pipe', encoding: 'utf8' })
  } catch (e) {
    for (const line of String(e.stdout).split('\n').filter(Boolean)) errors.push(`tsc: ${line}`)
  }
} finally {
  rmSync(dir, { recursive: true, force: true })
}

// Vaka çalıştırma
async function run(code, call) {
  const source = `${code}\nexports.__r = (async () => (${call}))();`
  const js = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText
  const sandbox = { exports: {}, console: { log() {} }, URL, Date, Set, Map, JSON, Math, Number, Object, Array, Error, Promise, String, RegExp }
  vm.runInNewContext(js, sandbox, { timeout: 2000 })
  return sandbox.exports.__r
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
let cases = 0
for (const l of testAutomationLessons) {
  const solution = extract(l)
  if (!solution) continue
  let starterFailures = 0
  for (const check of l.tests.checks) {
    cases++
    let got, threw = false
    try { got = await run(solution, check.call) } catch { threw = true }
    if (check.throws) { if (!threw) fail(l.slug, `${check.call} hata fırlatmalıydı`) }
    else if (threw) fail(l.slug, `${check.call} beklenmedik hata fırlattı`)
    else if (!same(got, check.expected)) fail(l.slug, `${check.call} → ${JSON.stringify(got)}, beklenen ${JSON.stringify(check.expected)}`)
    let sgot, sthrew = false
    try { sgot = await run(l.starter, check.call) } catch { sthrew = true }
    const starterPasses = check.throws ? sthrew : !sthrew && same(sgot, check.expected)
    if (!starterPasses) starterFailures++
  }
  if (!starterFailures) fail(l.slug, 'başlangıç kodu tüm vakaları zaten geçiyor')
}

const perModule = course.modules.map(([id, title]) => `${title}: ${testAutomationLessons.filter((l) => l.moduleId === id).length}`)
console.log(perModule.join('\n'))
console.log(`${testAutomationLessons.length} ders · ${course.modules.length} modül · ${cases} vaka`)
if (errors.length) {
  console.error(`\n${errors.length} sorun:\n${errors.join('\n')}`)
  process.exit(1)
}
console.log('Tüm denetimler geçti')

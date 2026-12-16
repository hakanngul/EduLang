// Dart müfredat kontrolü: her dersin çözümünü çalıştırıcıyla aynı Docker kısıtlarıyla koşar,
// aynı harness ile (lib/dart-harness.mjs) sunucu beklentilerine karşı doğrular; kaynak URL'lerini kontrol eder.
import { spawn } from 'node:child_process'
import { dartLessons, dartGames, dartProjects } from '../prisma/dart-course.mjs'
import { buildHarness, judge, newMarker, validSuite } from '../lib/dart-harness.mjs'

const image = process.env.RUNNER_DART_IMAGE || 'dart:stable'
const skipUrls = process.argv.includes('--no-urls')

function runDart(source) {
  return new Promise(resolve => {
    const args = ['run', '--rm', '--pull=never', '-i', '--network=none', '--ipc=none', '--memory=384m', '--memory-swap=384m',
      '--cpus=1', '--pids-limit=64', '--read-only', '--cap-drop=ALL', '--security-opt=no-new-privileges', '--user=65534:65534',
      '--tmpfs=/tmp:rw,exec,nosuid,nodev,size=64m,mode=1777', '--workdir=/tmp', '--log-driver=none', '-e', 'HOME=/tmp', '-e', 'DART_SUPPRESS_ANALYTICS=true', image, 'sh', '-c',
      'cat > main.dart; timeout -k 1 12 dart run main.dart']
    const child = spawn('docker', args, { stdio: ['pipe', 'pipe', 'pipe'] })
    let out = '', err = ''
    child.stdout.on('data', d => { out += d }); child.stderr.on('data', d => { err += d })
    child.on('close', code => resolve({ out, err, code }))
    child.stdin.end(source)
  })
}

const extractSolution = text => { const m = text.match(/```dart\n([\s\S]*?)\n```\s*$/); return m ? m[1] : null }

async function pool(items, size, task) {
  const results = []; let next = 0
  await Promise.all(Array.from({ length: size }, async () => { while (next < items.length) { const i = next++; results[i] = await task(items[i]) } }))
  return results
}

let failed = 0
const problems = []
const slugs = new Set()

const lessonResults = await pool(dartLessons, 3, async lesson => {
  const issues = []
  if (slugs.has(lesson.slug) || !/^[a-z0-9-]+$/.test(lesson.slug)) issues.push('slug geçersiz/yinelenen')
  slugs.add(lesson.slug)
  if (!validSuite(lesson.tests)) { issues.push('test paketi geçersiz'); return { lesson, issues } }
  const code = extractSolution(lesson.solution)
  if (!code) { issues.push('çözümde ```dart bloğu yok'); return { lesson, issues } }
  const marker = newMarker()
  const run = await runDart(buildHarness(code, lesson.tests, marker))
  const verdict = judge(run.out, lesson.tests, marker)
  if (!verdict.allPassed) issues.push(...verdict.failures.map(f => `${f.call}: ${f.note}${run.err ? ' | ' + run.err.slice(-200) : ''}`))
  // Başlangıç kodu çözüm olmamalı: tüm testleri geçmesin.
  const m2 = newMarker()
  const starterRun = await runDart(buildHarness(lesson.starter, lesson.tests, m2))
  if (judge(starterRun.out, lesson.tests, m2).allPassed) issues.push('başlangıç kodu zaten testleri geçiyor')
  return { lesson, issues }
})
for (const { lesson, issues } of lessonResults) if (issues.length) { failed++; problems.push(`DERS ${lesson.slug}\n   - ${issues.join('\n   - ')}`) }

// Oyun kod parçaları
let gameCount = 0
for (const game of dartGames ?? []) {
  gameCount++
  if (game.type === 'OUTPUT' || game.type === 'DETECTIVE') {
    const code = game.payload?.code
    const options = game.payload?.options
    if (!Array.isArray(options) || !Number.isInteger(game.answer) || game.answer < 0 || game.answer >= options.length) { failed++; problems.push(`OYUN ${game.id}: seçenek/cevap geçersiz`); continue }
    if (game.type === 'OUTPUT' && code) {
      const run = await runDart(code)
      const got = run.out.replace(/\s+$/, '')
      if (got !== String(options[game.answer]).replace(/\s+$/, '')) { failed++; problems.push(`OYUN ${game.id}: çıktı "${got}" ≠ cevap "${options[game.answer]}"`) }
    }
  } else if (game.type === 'REPAIR') {
    const { cases, solution } = game.answer
    const suite = { mode: 'function', cases: cases.map(([call, expected]) => ({ call, expected })) }
    const sol = extractSolution(solution) ?? solution
    const marker = newMarker()
    const run = await runDart(buildHarness(sol, suite, marker))
    const verdict = judge(run.out, suite, marker)
    if (!verdict.allPassed) { failed++; problems.push(`OYUN ${game.id}: çözüm testleri geçmiyor ${JSON.stringify(verdict.failures)}`) }
  }
}

// Kaynak URL'leri (taslak olmayanlar 200 dönmeli)
let urlCount = 0
if (!skipUrls) {
  const urls = new Set()
  for (const lesson of dartLessons) for (const [, url] of lesson.sources) urls.add(url)
  for (const game of dartGames ?? []) if (game.sourceUrl) urls.add(game.sourceUrl)
  const list = [...urls]
  urlCount = list.length
  const checks = await pool(list, 6, async url => {
    try {
      const res = await fetch(url, { redirect: 'follow', headers: { 'user-agent': 'edulang-curriculum-check' } })
      return { url, ok: res.status === 200 && new URL(res.url).hostname === new URL(url).hostname, status: res.status, final: res.url }
    } catch (error) { return { url, ok: false, status: String(error.message) } }
  })
  for (const c of checks) if (!c.ok) { failed++; problems.push(`URL ${c.url} → ${c.status} ${c.final ?? ''}`) }
}

for (const p of dartProjects ?? []) for (const step of p.steps) if (!slugs.has(step)) { failed++; problems.push(`PROJE ${p.slug}: adım dersi yok → ${step}`) }
const projectCount = (dartProjects ?? []).length
console.log(`${dartLessons.length - lessonResults.filter(r => r.issues.length).length}/${dartLessons.length} Dart dersi doğrulandı · ${gameCount} oyun · ${projectCount} proje · ${urlCount} kaynak URL'si`)
if (problems.length) console.log(problems.join('\n'))
if (failed) process.exitCode = 1

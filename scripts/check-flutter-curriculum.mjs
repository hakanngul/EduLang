// Flutter müfredat kontrolü. Flutter dersleri statiktir (otomatik notlanmaz); bu betik yapıyı, referansları,
// kaynak URL'lerini ve (--analyze ile) çözüm kodlarının `flutter analyze` sonucunu doğrular.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { flutterLessons, flutterGames, flutterProjects, flutterCourses } from '../prisma/flutter-course.mjs'

const skipUrls = process.argv.includes('--no-urls')
const analyze = process.argv.includes('--analyze')
const problems = []
const slugs = new Set()
const extractSolution = text => { const m = text.match(/\n\n```dart\n([\s\S]*?)\n```\s*$/); return m ? m[1] : null }

const moduleIds = new Set(flutterCourses.flatMap(c => c.modules.map(m => m[0])))
for (const l of flutterLessons) {
  if (slugs.has(l.slug) || !/^[a-z0-9-]+$/.test(l.slug)) problems.push(`DERS ${l.slug}: slug geçersiz/yinelenen`)
  slugs.add(l.slug)
  if (!moduleIds.has(l.moduleId)) problems.push(`DERS ${l.slug}: modül yok → ${l.moduleId}`)
  if (l.tests?.mode !== 'static') problems.push(`DERS ${l.slug}: tests.mode 'static' olmalı`)
  if (!extractSolution(l.solution)) problems.push(`DERS ${l.slug}: çözümde \`\`\`dart bloğu yok`)
  if (!l.starter?.trim() || !l.explanation?.trim() || !l.objectives?.length) problems.push(`DERS ${l.slug}: eksik alan`)
  if (!l.sources?.length) problems.push(`DERS ${l.slug}: kaynak yok`)
}
for (const p of flutterProjects) {
  if (p.steps.length < 3) problems.push(`PROJE ${p.slug}: çok az adım`)
  for (const s of p.steps) if (!slugs.has(s)) problems.push(`PROJE ${p.slug}: adım dersi yok → ${s}`)
}
const allUrls = new Set(flutterLessons.flatMap(l => l.sources.map(s => s[1])))
for (const g of flutterGames) {
  if (!['OUTPUT', 'DETECTIVE'].includes(g.type)) problems.push(`OYUN ${g.id}: tür desteklenmiyor (${g.type})`)
  const o = g.payload?.options
  if (!Array.isArray(o) || !Number.isInteger(g.answer) || g.answer < 0 || g.answer >= o.length) problems.push(`OYUN ${g.id}: seçenek/cevap geçersiz`)
  if (g.lessonSlug && !slugs.has(g.lessonSlug)) problems.push(`OYUN ${g.id}: ders yok → ${g.lessonSlug}`)
  if (g.sourceUrl) allUrls.add(g.sourceUrl)
}

let analyzed = 0
if (analyze) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flcheck-'))
  try {
    execFileSync('flutter', ['create', '--no-pub', '--project-name', 'fcheck', '--platforms=web', dir], { stdio: 'ignore' })
    const lib = path.join(dir, 'lib'); fs.rmSync(lib, { recursive: true, force: true }); fs.mkdirSync(lib); fs.rmSync(path.join(dir, 'test'), { recursive: true, force: true })
    for (const l of flutterLessons) { fs.writeFileSync(path.join(lib, l.slug.replace(/-/g, '_') + '.dart'), extractSolution(l.solution) + '\n'); analyzed++ }
    execFileSync('flutter', ['pub', 'get'], { cwd: dir, stdio: 'ignore' })
    try { execFileSync('flutter', ['analyze', '--no-fatal-infos', '--no-pub'], { cwd: dir, stdio: 'pipe' }) }
    catch (e) { problems.push('flutter analyze başarısız:\n' + String(e.stdout).split('\n').filter(x => /error|warning/.test(x)).slice(0, 30).join('\n')) }
  } finally { fs.rmSync(dir, { recursive: true, force: true }) }
}

async function pool(items, size, task) {
  const out = []; let n = 0
  await Promise.all(Array.from({ length: size }, async () => { while (n < items.length) { const i = n++; out[i] = await task(items[i]) } }))
  return out
}
if (!skipUrls) {
  const list = [...allUrls]
  const res = await pool(list, 6, async url => {
    try { const r = await fetch(url, { redirect: 'follow', headers: { 'user-agent': 'edulang-curriculum-check' } }); return { url, ok: r.status === 200 && new URL(r.url).hostname === new URL(url).hostname, status: r.status, final: r.url } }
    catch (e) { return { url, ok: false, status: String(e.message) } }
  })
  for (const c of res) if (!c.ok) problems.push(`URL ${c.url} → ${c.status} ${c.final ?? ''}`)
}

console.log(`${flutterLessons.length} Flutter dersi · ${flutterGames.length} oyun · ${flutterProjects.length} proje · ${allUrls.size} kaynak URL'si${analyze ? ` · ${analyzed} çözüm analiz edildi` : ''}`)
if (problems.length) { console.log(problems.join('\n')); process.exitCode = 1 } else console.log('Sorun yok.')

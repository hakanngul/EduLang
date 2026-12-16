// Ders metinlerinden (başlık + açıklama) en sık geçen Latin harfli yabancı terimleri çıkarır.
// Kullanım: node scripts/extract-tts-terms.mjs <lessons.json> [minSayı] [--missing]
// lessons.json: { rows: [{ slug, title, explanation, moduleId }] }  (DB'den salt-okunur dökümü)
// --missing: sözlükte (lib/tts/lexicon) olmayanları da/yalnız bunları göster.
import { readFileSync } from 'node:fs'

const [file, minArg, ...flags] = process.argv.slice(2)
if (!file) { console.error('kullanım: node scripts/extract-tts-terms.mjs <lessons.json> [minSayı] [--missing]'); process.exit(1) }
const min = Number(minArg) || 3
const { rows } = JSON.parse(readFileSync(file, 'utf8'))

// Türkçe harfe bitişik parçaları (çekim ekleri vb.) token sayma: yalnız tam ASCII kelimeler.
const TOKEN = /(?<![\p{L}\p{N}_])[A-Za-z][A-Za-z0-9_]*(?![\p{L}\p{N}_])/gu
const counts = new Map()
for (const r of rows) {
 for (const m of `${r.title}\n${r.explanation}`.matchAll(TOKEN)) {
  const k = m[0]
  counts.set(k, (counts.get(k) ?? 0) + 1)
 }
}

let known = new Set()
try {
 const { LEXICON } = await import('../lib/tts/lexicon/index.ts')
 known = new Set(Object.keys(LEXICON))
} catch { /* sözlük henüz yok / ts yüklenemedi */ }

const onlyMissing = flags.includes('--missing')
const out = [...counts]
 .filter(([, n]) => n >= min)
 .filter(([w]) => !onlyMissing || !known.has(w.toLowerCase()))
 .sort((a, b) => b[1] - a[1])
for (const [w, n] of out) console.log(`${n}\t${w}${known.has(w.toLowerCase()) ? '' : '\tYOK'}`)

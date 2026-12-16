// Teknik Türkçe metni (Rust/kod terimleri dahil) TTS modelinin doğru okuyacağı düz yazıya çevirir.
import { applyLexicon } from './lexicon'

const ONES = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz']
const TENS = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan']
const SCALES = ['', 'bin', 'milyon', 'milyar']

function below1000(n: number): string {
 const h = Math.floor(n / 100)
 const t = Math.floor((n % 100) / 10)
 const o = n % 10
 const parts: string[] = []
 if (h) parts.push(h === 1 ? 'yüz' : `${ONES[h]} yüz`)
 if (t) parts.push(TENS[t])
 if (o) parts.push(ONES[o])
 return parts.join(' ')
}

/** 0 – 999 999 999 999 arası tam sayıyı Türkçe okur. Daha büyük sayılar rakam rakam okunur. */
export function numberToTurkish(value: string): string {
 const digits = value.replace(/^0+(?=\d)/, '')
 if (digits.length > 12) return [...digits].map(d => (d === '0' ? 'sıfır' : ONES[Number(d)])).join(' ')
 let n = Number(digits)
 if (n === 0) return 'sıfır'
 const groups: number[] = []
 while (n > 0) { groups.push(n % 1000); n = Math.floor(n / 1000) }
 const out: string[] = []
 for (let i = groups.length - 1; i >= 0; i--) {
  const g = groups[i]
  if (!g) continue
  if (i === 1 && g === 1) out.push('bin') // "bir bin" denmez
  else out.push(`${below1000(g)}${SCALES[i] ? ` ${SCALES[i]}` : ''}`)
 }
 return out.join(' ')
}

// Sıra önemli: uzun/özel kalıplar önce.
type Replacer = string | ((...args: string[]) => string)
const WORD_RULES: Array<[RegExp, Replacer]> = [
 [/\blet\s+mut\b/gi, 'let myut'],
 [/\bmut\b/gi, 'myut'],
 [/\busize\b/g, 'u size'],
 [/\bisize\b/g, 'i size'],
 [/\b([iu])(8|16|32|64|128)\b/g, (_m, k, n) => `${k} ${numberToTurkish(n)}`],
 [/\bf(32|64)\b/g, (_m, n) => `f ${numberToTurkish(n)}`],
 [/\bconst\b/gi, 'konst'],
 [/\bchar\b/gi, 'çar'],
 [/\bstr\b/g, 'es ti ar'],
 [/\bString\b/g, 'string'],
 [/\bVec\b/g, 'vek'],
 [/\bfn\b/g, 'fonksiyon'],
 [/\bimpl\b/g, 'implement'],
 [/\bstruct\b/gi, 'strakt'],
 [/\benum\b/gi, 'inam'],
 [/\bmatch\b/g, 'maç'],
 [/\bunwrap\b/g, 'anrap'],
 [/\bNone\b/g, 'non'],
 [/\bSome\b/g, 'sam'],
 [/\bOption\b/g, 'opşın'],
 [/\bResult\b/g, 'rizalt'],
]

const SYMBOL_RULES: Array<[RegExp, string]> = [
 [/->|→/g, ' döner '],
 [/=>/g, ' karşılığı '],
 [/::/g, ' çift iki nokta '],
 [/&&/g, ' ve '],
 [/\|\|/g, ' veya '],
 [/!=/g, ' eşit değil '],
 [/==/g, ' eşittir '],
 [/<=/g, ' küçük eşit '],
 [/>=/g, ' büyük eşit '],
 [/\+=/g, ' artı eşittir '],
 [/-=/g, ' eksi eşittir '],
 [/&mut\b/g, ' referans myut '],
 [/&(?=[a-zA-Z_])/g, ' referans '],
 [/\.\.=/g, ' dahil aralık '],
 [/\.\./g, ' aralık '],
 [/\{\}/g, ' süslü parantez '],
 [/\bprintln!/g, 'println makro'],
 [/\b(\w+)!\(/g, '$1 makro ('],
 [/\//g, ' bölü '],
 [/\*/g, ' çarpı '],
 [/%/g, ' yüzde '],
 [/\+/g, ' artı '],
 [/=/g, ' eşittir '],
 [/</g, ' küçüktür '],
 [/>/g, ' büyüktür '],
 [/_/g, ' alt çizgi '],
 [/#/g, ' diyez '],
 [/@/g, ' et işareti '],
 [/\$/g, ' dolar '],
 [/\^/g, ' şapka '],
 [/~/g, ' tilde '],
]

/** Türkçe'ye duyarlı küçük harfe çevirme (I → ı, İ → i). */
export function trLower(text: string): string {
 return text.replace(/I/g, 'ı').replace(/İ/g, 'i').toLowerCase()
}

/** `lexicon: false` yalnızca /tts-demo karşılaştırması içindir; üretimde her zaman sözlük uygulanır. */
export function normalizeTechnicalText(text: string, opts: { lexicon?: boolean } = {}): string {
 let s = text.normalize('NFC')
 // Kod blokları ve satır içi kod: işaretleri kaldır, içeriği koru.
 s = s.replace(/```[a-zA-Z]*\n?/g, '\n').replace(/`/g, '')
 // Tuple ve dizi tipleri: "(i32, bool)" -> "i32, bool"; "[i32; 3]" -> "i32, 3 elemanlı dizi"
 s = s.replace(/\[\s*([^\[\];]+?)\s*;\s*(\d+)\s*\]/g, (_m, t: string, n: string) => `${t}, ${n} elemanlı dizi`)
 s = s.replace(/\(\s*([^()]*?,[^()]*?)\s*\)/g, ' $1 ')
 s = s.replace(/;/g, ', ')
 // Jenerikler: "Vec<i32>" -> "Vec içinde i32" (iç içe olanlar için birkaç tur).
 for (let i = 0; i < 4; i++) s = s.replace(/\b([A-Za-z_]\w*)<([^<>]+)>/g, '$1 içinde $2')
 // Sembol -> söz; ardından anahtar kelime ve veri tipleri.
 for (const [re, to] of SYMBOL_RULES) s = s.replace(re, to)
 for (const [re, to] of WORD_RULES) s = s.replace(re, to as string)
 // Kalan sayıları Türkçe oku (ondalıklar: "3.14" -> "üç virgül bir dört").
 s = s.replace(/(\d+)[.,](\d+)/g, (_m, a: string, b: string) => `${numberToTurkish(a)} virgül ${[...b].map(d => (d === '0' ? 'sıfır' : ONES[Number(d)])).join(' ')}`)
 s = s.replace(/\d+/g, m => numberToTurkish(m))
 // Kalan köşeli/süslü/açı parantezleri sadeleştir.
 s = s.replace(/[\[\]{}()]/g, ', ')
 // Madde işaretleri ve fazla boşluklar.
 s = s.replace(/^\s*[-•*]\s+/gm, '').replace(/[ \t]+/g, ' ').replace(/\s*,(\s*,)+/g, ',').replace(/ ,/g, ',')
 if (opts.lexicon !== false) s = applyLexicon(s)
 return s.replace(/\n{2,}/g, '\n').trim()
}

export type TtsChunk = { text: string; pauseMs: number }

/** Metni cümle bazında böler; uzun cümleleri virgülden, hâlâ uzunsa kelime sınırından kırar. */
export function chunkText(text: string, maxLen = 240): TtsChunk[] {
 const chunks: TtsChunk[] = []
 const push = (t: string, pauseMs: number) => { const v = t.trim(); if (v) chunks.push({ text: v, pauseMs }) }
 // Çok kısa cümleler (başlıklar) kendi parçası olursa farklı bir ses gibi duyulur: sonrakiyle birleştir.
 const sentences: string[] = []
 for (const raw of text.split(/(?<=[.!?…])\s+|\n+/)) {
  const t = raw.trim()
  if (!t) continue
  const last = sentences[sentences.length - 1]
  if (last !== undefined && last.length < 40 && (last + ' ' + t).length <= maxLen) sentences[sentences.length - 1] = `${last} ${t}`
  else sentences.push(t)
 }
 for (const sentence of sentences) {
  const s = sentence.trim()
  if (!s) continue
  if (s.length <= maxLen) { push(s, 380); continue }
  const parts = s.split(/(?<=[,;])\s+/)
  let buf = ''
  const flush = (pause: number) => { if (buf) { push(buf, pause); buf = '' } }
  for (const part of parts) {
   if (part.length > maxLen) {
    flush(180)
    const words = part.split(/\s+/)
    let w = ''
    for (const word of words) {
     if ((w + ' ' + word).length > maxLen) { push(w, 120); w = word } else w = w ? `${w} ${word}` : word
    }
    push(w, 180)
    continue
   }
   if ((buf + ' ' + part).trim().length > maxLen) flush(180)
   buf = buf ? `${buf} ${part}` : part
  }
  flush(380)
 }
 if (chunks.length) chunks[chunks.length - 1].pauseMs = 0
 return chunks
}

// MMS-TTS Türkçe sözlüğü (vocab.json) yalnızca bu karakterleri tanır.
const SUPPORTED = new Set("abcçdefgğhıijklmnoöprsştuüvyzâîû'-".split(''))
// Sözlükte 5, 7, 8, 9 rakamları ve q/w/x yok; normalize sonrası sayılar zaten yazıya dökülür.
export function toModelText(text: string): string {
 let s = trLower(text)
 s = s.replace(/[^\p{L}\p{M}' \-]/gu, ' ')
 s = s.replace(/(^|\s)x(?=\s|$)/g, '$1iks').replace(/q/g, 'k').replace(/w/g, 'v').replace(/x/g, 'ks')
 s = [...s].map(c => (SUPPORTED.has(c) || c === ' ' ? c : ' ')).join('')
 return s.replace(/\s+/g, ' ').trim()
}

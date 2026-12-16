// Okunuş sözlüğü: dilediğin akademi için ayrı dosya ekleyip aşağıdaki listeye kat.
// Anahtarlar küçük harftir; eşleşme büyük/küçük harf duyarsızdır ve yalnız tam kelimede çalışır.
import { COMMON } from './common'
import { DART_FLUTTER } from './dart-flutter'
import { GO } from './go'
import { PYTHON_JS } from './python-js'
import { RUST } from './rust'
import { TESTING } from './testing'

/** Akademilere göre ayrılmış sözlükler; sonradan gelen öncekini ezer (örn. "go" Go akademisinde). */
export const LEXICON_PARTS: Record<string, string>[] = [COMMON, PYTHON_JS, TESTING, DART_FLUTTER, RUST, GO]

export const LEXICON: Record<string, string> = Object.assign({}, ...LEXICON_PARTS)

const LETTER_NAMES: Record<string, string> = {
  a: 'a', b: 'be', c: 'ce', d: 'de', e: 'e', f: 'ef', g: 'ge', h: 'ha', i: 'i', j: 'je', k: 'ke',
  l: 'el', m: 'em', n: 'en', o: 'o', p: 'pe', q: 'ku', r: 'ar', s: 'es', t: 'te', u: 'u', v: 've',
  w: 'çift ve', x: 'iks', y: 'ye', z: 'ze',
}
const DIGIT_NAMES = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz']

// Türkçe harfe bitişik olmayan Latin harfli kelime (Türkçe ekli kelimeler eşleşmez).
const TOKEN = /(?<![\p{L}\p{N}_])[A-Za-z][A-Za-z0-9_]*(?![\p{L}\p{N}_])/gu

function spell(token: string): string {
  return [...token.toLowerCase()]
    .map((ch) => LETTER_NAMES[ch] ?? DIGIT_NAMES[Number(ch)] ?? ch)
    .join(' ')
}

function readPart(part: string): string {
  const lower = part.toLowerCase()
  return LEXICON[lower] ?? lower
}

/** Sözlükte olmayan Latin harfli belirteçler için yedek okuma kuralı. */
function fallback(token: string): string {
  if (token.includes('_')) {
    return token
      .split('_')
      .filter(Boolean)
      .map((p) => LEXICON[p.toLowerCase()] ?? (/^[A-Z]{2,6}$/.test(p) ? spell(p) : p.toLowerCase()))
      .join(' ')
  }
  // CamelCase / PascalCase: kelimelere böl, her birini sözlükten oku.
  if (/[a-z][A-Z]/.test(token) || /^[A-Z]{2,}[a-z]/.test(token)) {
    const parts = token.match(/[A-Z]+(?![a-z])|[A-Z]?[a-z]+|\d+/g) ?? [token]
    return parts.map((p) => (/^[A-Z]{2,6}$/.test(p) ? (LEXICON[p.toLowerCase()] ?? spell(p)) : readPart(p))).join(' ')
  }
  // Tamamı büyük kısa kısaltma: harf harf.
  if (/^[A-Z]{2,6}$/.test(token)) return spell(token)
  // Harf+rakam karışık kısa kod (S3, L1, Q4): harf harf.
  if (/^[A-Za-z]\d{1,2}$/.test(token)) return spell(token)
  return token
}

/** Metindeki yabancı/teknik terimleri Türkçe okunuşla değiştirir. */
export function applyLexicon(text: string): string {
  return text.replace(TOKEN, (token) => {
    const hit = LEXICON[token.toLowerCase()]
    return hit ?? fallback(token)
  })
}

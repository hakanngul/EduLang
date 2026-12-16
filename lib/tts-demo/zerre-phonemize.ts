// zerre-tts (erkint/zerre-tts, Apache-2.0) tarayıcı fonemleştiricisinin TypeScript uyarlaması.
// Kaynak: github.com/erkinemreta1/zerre-tts web/public/phonemize-tr.js — önce sözlük, yoksa kural tabanlı yedek.
export type ZerreLexicon = { words: Record<string, [string, string]>; symbols: string[] }

const VOWEL_PHONE = new Set(['a', 'e', 'i', 'o', 'u', 'y', 'ø', 'œ', 'ɯ'])
const BACK = new Set(['a', 'ı', 'o', 'u'])
const BASE: Record<string, string> = { a: 'a', b: 'b', c: 'dʒ', ç: 'tʃ', d: 'd', e: 'e', f: 'f', g: 'g', h: 'h', ı: 'ɯ', i: 'i', j: 'ʒ', k: 'k', l: 'l', m: 'm', n: 'n', o: 'o', ö: 'œ', p: 'p', r: 'ɾ', s: 's', ş: 'ʃ', t: 't', u: 'u', ü: 'y', v: 'v', y: 'j', z: 'z' }

function fallbackPhones(word: string) {
 const phones: string[] = []
 const stress: number[] = []
 for (let index = 0; index < word.length; index++) {
  const letter = word[index]
  if (letter === 'ğ') {
   if (phones.length && /[aeıioöuü]/.test(word[index - 1])) phones[phones.length - 1] += 'ː'
   continue
  }
  if (!(letter in BASE)) continue
  const following = word[index + 1]
  const front = following && /[eiöü]/.test(following)
  let phone = BASE[letter]
  if (letter === 'k' && front) phone = 'c'
  if (letter === 'g' && front) phone = 'ɟ'
  if (letter === 'l' && word[index - 1] && BACK.has(word[index - 1])) phone = 'ɫ'
  phones.push(phone)
  stress.push(0)
 }
 for (let index = phones.length - 1; index >= 0; index--) {
  if (VOWEL_PHONE.has(phones[index].replace('ː', ''))) { stress[index] = 1; break }
 }
 return { phones, stress }
}

export function phonemize(text: string, lexicon: ZerreLexicon) {
 const symbols = lexicon.symbols
 const index = new Map(symbols.map((s, i) => [s, i]))
 const ids: number[] = []
 const stress: number[] = []
 const push = (symbol: string, level = 0) => {
  const id = index.get(symbol)
  if (id === undefined) return
  ids.push(id); stress.push(level)
 }
 push('<bos>')
 let lastWasWord = false
 for (const token of text.match(/[\p{L}]+|[.,!?;:—…]/gu) || []) {
  if (/^[\p{L}]+$/u.test(token)) {
   if (lastWasWord) push('<sp>')
   const key = token.toLocaleLowerCase('tr')
   const entry = lexicon.words[key]
   let phones: string[]
   let levels: number[]
   if (entry) { phones = entry[0].split(' ').filter(Boolean); levels = entry[1].split('').map(Number) }
   else ({ phones, stress: levels } = fallbackPhones(key))
   phones.forEach((phone, i) => push(phone, levels[i]))
   lastWasWord = true
  } else { push(token); lastWasWord = false }
 }
 push('<eos>')
 return { ids, stress, symbols: ids.map(id => symbols[id]) }
}

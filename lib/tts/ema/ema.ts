// EMA Lightning (Türkçe, tek ses) için tarayıcı çıkarımı: normalizer-tr (WASM) + 3 ONNX grafiği (text, sound, decoder).
// mrfakename/ema-lightning-webgpu Space'indeki worker.js'in TypeScript uyarlaması. Dosya adresleri ve sağlama toplamları ../config.ts'de.
import type { InferenceSession, Tensor } from 'onnxruntime-web'
import { TTS_FILES, TTS_SAMPLE_RATE, TTS_WASM_URL } from '../config'

export const EMA_FILES = TTS_FILES.filter(f => f.name !== 'meta') as ReadonlyArray<(typeof TTS_FILES)[number] & { name: 'text' | 'sound' | 'decoder' }>
export const EMA_META_URL = TTS_FILES.find(f => f.name === 'meta')!.url
export const EMA_SAMPLE_RATE = TTS_SAMPLE_RATE
export const EMA_WASM_URL = TTS_WASM_URL

type OrtModule = typeof import('onnxruntime-web')
type Meta = { vocab: string[]; times: number[]; latent_dim: number }
type Norm = { memory: WebAssembly.Memory; alloc(n: number): number; dealloc(p: number, n: number): void; normalize(p: number, n: number): number; out_len(): number }
export type EmaRuntime = { ort: OrtModule; text: InferenceSession; sound: InferenceSession; decoder: InferenceSession; meta: Meta; stoi: Map<string, number>; norm: Norm }

const MAX_WORD_FRAMES = 250, MAX_FRAMES = 3000
const enc = new TextEncoder(), dec = new TextDecoder()

export type EmaDevice = 'webgpu' | 'wasm'
/** Oturumlar tek tek açılır: WebGPU EP aynı anda birden fazla oturum açılmasını reddediyor. */
export async function createEma(ort: OrtModule, models: Record<'text' | 'sound' | 'decoder', Uint8Array>, meta: Meta, wasm: ArrayBuffer, device: EmaDevice = 'wasm'): Promise<EmaRuntime> {
 const norm = (await WebAssembly.instantiate(wasm, {})).instance.exports as unknown as Norm
 const opt = { executionProviders: [device], graphOptimizationLevel: 'all' as const }
 const text = await ort.InferenceSession.create(models.text, opt)
 const sound = await ort.InferenceSession.create(models.sound, opt)
 const decoder = await ort.InferenceSession.create(models.decoder, opt)
 return { ort, text, sound, decoder, meta, stoi: new Map(meta.vocab.map((c, i) => [c, i])), norm }
}
export async function releaseEma(rt: EmaRuntime) {
 await Promise.all([rt.text.release(), rt.sound.release(), rt.decoder.release()]).catch(() => {})
}

// ---- metin ön yüzü (ema_lightning/frontend.py) ----
function normalize(n: Norm, text: string) {
 const b = enc.encode(text)
 const p = n.alloc(b.length)
 new Uint8Array(n.memory.buffer, p, b.length).set(b)
 const o = n.normalize(p, b.length)
 n.dealloc(p, b.length)
 if (!o) return text
 return dec.decode(new Uint8Array(n.memory.buffer, o, n.out_len()).slice())
}
const TURKISH = new Set('çğıöşüÇĞİÖŞÜ')
const TYPO: Record<string, string> = { '’': "'", '‘': "'", 'ʼ': "'", '´': "'", '`': "'", '“': '"', '”': '"', '„': '"', '«': '"', '»': '"', '–': '-', '—': '-', '−': '-', '…': '...' }
// eslint-disable-next-line no-control-regex
const UNSAFE = /[\x00-\x08\x0b-\x1f\x7f-\x9f؜‎‏‪-‮⁦-⁩]/g
function blocks(text: string) {
 const out: string[] = []
 let block: string[] = [], size = 0
 for (const w of text.split(/\s+/).filter(Boolean)) {
  const n = enc.encode(w).length + 1
  if (block.length && size + n > 8192) { out.push(block.join(' ')); block = []; size = 0 }
  block.push(w); size += n
 }
 if (block.length) out.push(block.join(' '))
 return out
}
function alphabet(text: string, stoi: Map<string, number>) {
 text = [...text].map(c => TYPO[c] ?? c).join('').replaceAll('İ', 'i').replaceAll('I', 'ı').toLowerCase()
 let out = ''
 for (let ch of text) {
  if (!TURKISH.has(ch)) ch = ch.normalize('NFKD').replace(/\p{M}/gu, '')
  out += ch && [...ch].every(c => stoi.has(c)) ? ch : ' '
 }
 return out.replace(/\s+/g, ' ').trim()
}
export function emaFrontend(rt: EmaRuntime, text: string) {
 text = text.replace(UNSAFE, ' ')
 if (!text.trim()) return ''
 return alphabet(blocks(text).map(b => normalize(rt.norm, b)).join(' '), rt.stoi)
}

// ---- parçalayıcı (ema_lightning/chunker.py) ----
const CUTS: [RegExp, number][] = [[/[.!?]+["')]*(?= )/g, 0.25], [/[,;:](?= )/g, 0.12], [/\S(?= )/g, 0.12]]
function finish(p: string) {
 if (/[.!?]$/.test(p.replace(/["')]+$/, ''))) return p
 return p.replace(/[,;:\- ]+$/, '') + '.'
}
export function emaChunk(text: string, speed: number): [string, number][] {
 const limit = Math.floor(Math.min(250, 18 * 10 * speed))
 const pieces: [string, number][] = []
 let rest = text.trim()
 while (rest) {
  let cut = rest.length, pause = 0
  if (rest.length > limit) {
   cut = limit
   const win = rest.slice(0, limit + 1)
   for (const [re, gap] of CUTS) {
    const ends = [...win.matchAll(re)].map(m => (m.index ?? 0) + m[0].length)
    if (ends.length) { cut = ends[ends.length - 1]; pause = gap; break }
   }
  }
  const piece = rest.slice(0, cut).trim(); rest = rest.slice(cut).trim()
  if (/\p{L}/u.test(piece)) pieces.push([finish(piece), pause])
 }
 if (pieces.length) pieces[pieces.length - 1][1] = 0
 return pieces
}

// ---- model ----
function rng(seed: number) { // mulberry32 + Box-Muller
 let a = seed >>> 0
 const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (((t ^ (t >>> 14)) >>> 0) + 1) / 4294967297 }
 return () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u())
}
const roundHalfEven = (x: number) => { const r = Math.round(x); return Math.abs(x % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r }

async function speakPiece(rt: EmaRuntime, text: string, speed: number, seed: number): Promise<Float32Array> {
 const { ort, meta, stoi } = rt
 const i64 = (arr: number[]) => new ort.Tensor('int64', BigInt64Array.from(arr, BigInt), [1, arr.length])
 const chars = [...text]
 const ids = chars.map(c => stoi.get(c) ?? 1)
 const starts: number[] = []
 chars.forEach((c, i) => { if (c !== ' ' && (i === 0 || chars[i - 1] === ' ')) starts.push(i) })
 if (!starts.length) starts.push(0)
 const bounds = [0, ...starts.slice(1), chars.length]
 const cw: number[] = [], wstart: number[] = []
 for (let w = 0; w + 1 < bounds.length; w++) for (let i = bounds[w]; i < bounds[w + 1]; i++) { cw.push(w); wstart.push(bounds[w]) }
 const L = ids.length
 const t1 = await rt.text.run({ ids: i64(ids) })
 const h = t1.h as Tensor
 const dur = Float32Array.from((t1.dur as Tensor).data as Float32Array, d => d / speed)
 const nW = cw[L - 1] + 1, sums = new Float64Array(nW)
 for (let i = 0; i < L; i++) sums[cw[i]] += dur[i]
 const counts = Array.from(sums, s => Math.min(MAX_WORD_FRAMES, Math.max(1, roundHalfEven(Math.fround(s)))))
 const fw: number[] = [], fp: number[] = []
 for (let w = 0; w < nW && fw.length < MAX_FRAMES; w++) for (let k = 0; k < counts[w] && fw.length < MAX_FRAMES; k++) { fw.push(w); fp.push(k / counts[w]) }
 const T = fw.length, steps = meta.times.length, D = meta.latent_dim
 const g = rng(seed), noise = new Float32Array(steps * T * D)
 for (let i = 0; i < noise.length; i++) noise[i] = g()
 const s = await rt.sound.run({
  h, dur: new ort.Tensor('float32', dur, [1, L]), cw: i64(cw), wstart: i64(wstart), fw: i64(fw),
  fp: new ort.Tensor('float32', Float32Array.from(fp), [1, T]),
  noise: new ort.Tensor('float32', noise, [1, steps, T, D]),
 })
 const a = await rt.decoder.run({ latents: s.latents })
 return new Float32Array((a.audio as Tensor).data as Float32Array)
}

/** Ham metin -> 48 kHz ses. Tek ses; aynı tohum aynı sesi verir. */
export async function emaSynth(rt: EmaRuntime, text: string, seed = 0, speed = 1): Promise<Float32Array> {
 const pieces = emaChunk(emaFrontend(rt, text), speed)
 const parts: Float32Array[] = []
 for (let i = 0; i < pieces.length; i++) {
  const [p, pause] = pieces[i]
  parts.push(await speakPiece(rt, p, speed, (seed * 1000003 + i) >>> 0))
  if (pause) parts.push(new Float32Array(Math.round(pause * EMA_SAMPLE_RATE)))
 }
 const out = new Float32Array(parts.reduce((a, b) => a + b.length, 0))
 let o = 0
 for (const p of parts) { out.set(p, o); o += p.length }
 return out
}

/// <reference lib="webworker" />
// /tts-demo: farklı TTS modellerini aynı arayüzle karşılaştırmak için ayrı Web Worker.
// EMA ve Ahenk çıkarım kodunu üretimle paylaşır; kendi önbelleğini kullanır.
// Modeller WebGPU (hızlı) veya WASM (CPU) ile çalışabilir; WebGPU başarısız olursa otomatik WASM'a düşer.
// Yüklenen oturumlar model+cihaz başına saklanır; cihaz değiştirilip geri dönüldüğünde yeniden kurulmaz.
import type { InferenceSession, Tensor } from 'onnxruntime-web'
import { TTS_ORT_PATH } from '../tts/config'
import { phonemize, type ZerreLexicon } from './zerre-phonemize'
import { sha256Hex } from '../tts/sha256'
import { ahenkFiles, ahenkSynth, createAhenk, releaseAhenk, AHENK_SAMPLE_RATE, type AhenkFile, type AhenkGraph, type AhenkRuntime, type AhenkVariant } from './ahenk/ahenk'
import { createEma, emaSynth, EMA_FILES, EMA_META_URL, EMA_SAMPLE_RATE, EMA_WASM_URL, releaseEma, type EmaRuntime } from '../tts/ema/ema'
import { openDemoCache, type DemoFileCache } from './idb-cache'

export type DemoModel = 'zerre' | 'ema' | 'ahenk'
export type DemoDevice = 'webgpu' | 'wasm'
export type DemoIn =
 | { type: 'load'; model: DemoModel; device: DemoDevice }
 | { type: 'synth'; id: number; model: DemoModel; device: DemoDevice; text: string; voice: number }
export type DemoOut =
 | { type: 'progress'; model: DemoModel; device: DemoDevice; loaded: number; total: number }
 | { type: 'loaded'; model: DemoModel; device: DemoDevice; actualDevice: DemoDevice; bytes: number; downloadMs: number; initMs: number; fromCache: boolean; note: string }
 | { type: 'audio'; id: number; model: DemoModel; device: DemoDevice; samples: Float32Array; sampleRate: number; ms: number }
 | { type: 'error'; model: DemoModel; device: DemoDevice; id?: number; message: string }

// zerre-tts (Apache-2.0): int8 ONNX + sözlük. Sabit sürümler.
const ZERRE_MODEL_URL = 'https://huggingface.co/erkint/zerre-tts/resolve/55753a04ae624998cba86f7c17625616e318124e/onnx/model-int8.onnx'
const ZERRE_LEXICON_URL = 'https://raw.githubusercontent.com/erkinemreta1/zerre-tts/cf3cdfaaa54a9e8ec541081bb5c2e97c3d563db4/web/public/lexicon-tr.json'
const ZERRE_SAMPLE_RATE = 24000
const DEMO_CACHE = 'edulang-tts-demo-v1'

const ctx = self as unknown as DedicatedWorkerGlobalScope
const post = (m: DemoOut, transfer: Transferable[] = []) => ctx.postMessage(m, transfer)

type OrtModule = typeof import('onnxruntime-web')
let ortP: Promise<OrtModule> | null = null
function getOrt() {
 return (ortP ??= (async () => {
  const url = `${TTS_ORT_PATH}ort.webgpu.min.mjs`
  const o = (await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ url)) as OrtModule
  o.env.wasm.wasmPaths = TTS_ORT_PATH
  o.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 2) : 1
  try { (o.env.webgpu as unknown as { powerPreference?: string }).powerPreference = 'high-performance' } catch { /* eski sürüm */ }
  return o
 })())
}

type Expected = { bytes: number; sha256?: string }
let cacheApiP: Promise<Cache | null> | null = null
let idbP: Promise<DemoFileCache | null> | null = null
const getCacheApi = () => (cacheApiP ??= typeof caches !== 'undefined' ? caches.open(DEMO_CACHE).catch(() => null) : Promise.resolve(null))
const getIdb = () => (idbP ??= openDemoCache())

// Güvenli bağlamda Cache API, değilse (http + LAN IP) IndexedDB kullanılır. Boyut/sha256 uyuşmazsa önbellek yok sayılır.
async function fetchBytes(url: string, model: DemoModel, device: DemoDevice, expected: Expected, onProgress?: (loaded: number) => void): Promise<{ bytes: Uint8Array; fromCache: boolean }> {
 const cache = await getCacheApi()
 const idb = cache ? null : await getIdb()
 if (cache) {
  const hit = await cache.match(url)
  if (hit) {
   const b = new Uint8Array(await hit.arrayBuffer())
   if ((!expected.bytes || b.byteLength === expected.bytes) && (!expected.sha256 || (await sha256Hex(b.buffer as ArrayBuffer)) === expected.sha256)) return { bytes: b, fromCache: true }
   await cache.delete(url) // bozuk/eski önbellek
  }
 } else if (idb) {
  const hit = await idb.get(url, expected)
  if (hit) return { bytes: hit, fromCache: true }
 }
 const res = await fetch(url)
 if (!res.ok || !res.body) throw new Error(`İndirilemedi (HTTP ${res.status}): ${url}`)
 const total = Number(res.headers.get('content-length')) || expected.bytes
 const reader = res.body.getReader()
 const parts: Uint8Array[] = []
 let loaded = 0
 for (;;) {
  const { done, value } = await reader.read()
  if (done) break
  parts.push(value); loaded += value.byteLength
  if (onProgress) onProgress(loaded)
  else post({ type: 'progress', model, device, loaded, total })
 }
 const out = new Uint8Array(loaded)
 let off = 0
 for (const p of parts) { out.set(p, off); off += p.byteLength }
 if (expected.sha256 && (await sha256Hex(out.buffer as ArrayBuffer)) !== expected.sha256) throw new Error(`Dosya doğrulanamadı (sha256): ${url}`)
 if (cache) await cache.put(url, new Response(out)).catch(() => {})
 else if (idb) await idb.put(url, out, expected.sha256)
 return { bytes: out, fromCache: false }
}

// Üretimdeki seviye eşitleme: tüm çıktılar aynı RMS'e getirilir.
function levelAudio(a: Float32Array): Float32Array {
 if (!a.length) return a
 let sum = 0, peak = 0
 for (let i = 0; i < a.length; i++) { const v = a[i]; sum += v * v; peak = Math.max(peak, Math.abs(v)) }
 const rms = Math.sqrt(sum / a.length)
 if (!(rms > 1e-4) || !(peak > 0)) return a
 const gain = Math.min(0.07 / rms, 0.95 / peak, 8)
 for (let i = 0; i < a.length; i++) a[i] *= gain
 return a
}

// WebGPU'da üretilen sesin geçerli olduğunu doğrula (boş/NaN çıktı olabilir).
function usable(a: Float32Array) {
 if (!a.length) return false
 let peak = 0
 for (let i = 0; i < a.length; i += 7) { const v = a[i]; if (!Number.isFinite(v)) return false; peak = Math.max(peak, Math.abs(v)) }
 return peak > 0.01
}

type Loaded =
 | { model: 'zerre'; actualDevice: DemoDevice; session: InferenceSession; lex: ZerreLexicon; bytes: number; downloadMs: number; initMs: number; fromCache: boolean; note: string }
 | { model: 'ema'; actualDevice: DemoDevice; rt: EmaRuntime; bytes: number; downloadMs: number; initMs: number; fromCache: boolean; note: string }
 | { model: 'ahenk'; actualDevice: DemoDevice; variant: AhenkVariant; rt: AhenkRuntime; bytes: number; downloadMs: number; initMs: number; fromCache: boolean; note: string }

const runtimes = new Map<string, Loaded>()
const loading = new Map<string, Promise<Loaded>>()
const keyOf = (model: DemoModel, device: DemoDevice) => `${model}:${device}`

function announce(loaded: Loaded, model: DemoModel, requested: DemoDevice) {
 const note = loaded.actualDevice !== requested ? `${loaded.note} — WebGPU çalışmadı, WASM'a düşüldü` : loaded.note
 post({ type: 'loaded', model, device: requested, actualDevice: loaded.actualDevice, bytes: loaded.bytes, downloadMs: loaded.downloadMs, initMs: loaded.initMs, fromCache: loaded.fromCache, note })
}

async function loadZerre(requested: DemoDevice): Promise<Loaded> {
 const o = await getOrt()
 const t0 = performance.now()
 const [{ bytes, fromCache }, lexBytes] = await Promise.all([
  fetchBytes(ZERRE_MODEL_URL, 'zerre', requested, { bytes: 8_549_070 }),
  fetchBytes(ZERRE_LEXICON_URL, 'zerre', requested, { bytes: 0 }, () => {}),
 ])
 const lex = JSON.parse(new TextDecoder().decode(lexBytes.bytes)) as ZerreLexicon
 const t1 = performance.now()
 const build = async (dev: DemoDevice) => o.InferenceSession.create(bytes, { executionProviders: [dev], graphOptimizationLevel: 'all' })
 const note = 'zerre-tts int8 (8,5 MB) + ~1,2 MB fonem sözlüğü (indirme süresine dahil)'
 if (requested === 'webgpu') {
  try {
   const s = await build('webgpu')
   if (usable(await synthZerre(o, s, lex, 'merhaba.', 0))) {
    const r: Loaded = { model: 'zerre', actualDevice: 'webgpu', session: s, lex, bytes: bytes.byteLength, downloadMs: t1 - t0, initMs: performance.now() - t1, fromCache, note }
    announce(r, 'zerre', requested)
    return r
   }
   await s.release().catch(() => {})
  } catch { /* WASM'a düş */ }
 }
 const s = await build('wasm')
 await synthZerre(o, s, lex, 'merhaba.', 0) // ısınma
 const r: Loaded = { model: 'zerre', actualDevice: 'wasm', session: s, lex, bytes: bytes.byteLength, downloadMs: t1 - t0, initMs: performance.now() - t1, fromCache, note }
 announce(r, 'zerre', requested)
 return r
}

async function loadEma(requested: DemoDevice): Promise<Loaded> {
 const o = await getOrt()
 const t0 = performance.now()
 const total = EMA_FILES.reduce((a, f) => a + f.bytes, 0)
 const got = [0, 0, 0]
 const report = () => post({ type: 'progress', model: 'ema', device: requested, loaded: got[0] + got[1] + got[2], total })
 const [files, meta, wasm] = await Promise.all([
  Promise.all(EMA_FILES.map((f, i) => fetchBytes(f.url, 'ema', requested, { bytes: f.bytes, sha256: f.sha256 }, l => { got[i] = l; report() }))),
  fetch(EMA_META_URL).then(r => { if (!r.ok) throw new Error(`meta.json indirilemedi (HTTP ${r.status})`); return r.json() }),
  fetch(EMA_WASM_URL).then(r => { if (!r.ok) throw new Error(`normalizer-tr.wasm indirilemedi (HTTP ${r.status})`); return r.arrayBuffer() }),
 ])
 const t1 = performance.now()
 const [text, sound, decoder] = files
 const models = { text: text.bytes, sound: sound.bytes, decoder: decoder.bytes }
 const bytes = files.reduce((a, f) => a + f.bytes.byteLength, 0) + wasm.byteLength
 const fromCache = files.every(f => f.fromCache)
 const note = 'EMA Lightning (8,6M parametre, fp32 ONNX, tek ses, 48 kHz) + normalizer-tr WASM (1,3 MB); oturum açma süresi ısınma cümlesini içerir'
 if (requested === 'webgpu') {
  try {
   const g = await createEma(o, models, meta, wasm, 'webgpu')
   if (usable(await emaSynth(g, 'merhaba.'))) {
    const r: Loaded = { model: 'ema', actualDevice: 'webgpu', rt: g, bytes, downloadMs: t1 - t0, initMs: performance.now() - t1, fromCache, note }
    announce(r, 'ema', requested)
    return r
   }
   await releaseEma(g)
  } catch { /* WASM'a düş */ }
 }
 const w = await createEma(o, models, meta, wasm, 'wasm')
 await emaSynth(w, 'merhaba.') // ısınma: ilk gerçek cümle gecikmesin
 const r: Loaded = { model: 'ema', actualDevice: 'wasm', rt: w, bytes, downloadMs: t1 - t0, initMs: performance.now() - t1, fromCache, note }
 announce(r, 'ema', requested)
 return r
}

async function fetchAhenkFiles(files: AhenkFile[], requested: DemoDevice): Promise<{ bytes: Uint8Array; fromCache: boolean }[]> {
 const total = files.reduce((a, f) => a + f.bytes, 0)
 const got = files.map(() => 0)
 const report = () => post({ type: 'progress', model: 'ahenk', device: requested, loaded: got.reduce((a, b) => a + b, 0), total })
 return Promise.all(files.map(async (f, i) => {
  return fetchBytes(f.url, 'ahenk', requested, { bytes: f.bytes, sha256: f.sha256 }, l => { got[i] = l; report() })
 }))
}

async function loadAhenk(requested: DemoDevice): Promise<Loaded> {
 const o = await getOrt()
 const t0 = performance.now()
 const baseNote = 'Ahenk Cep (kadın sesi, EMA Lightning ince ayarı, ONNX, 4 grafik, 48 kHz) + trnorm ön yüzü; sentetik (yapay zekâ) ses; ağırlıklar CC BY 4.0 — ozguradmin/ahenk-turkish-tts; oturum açma süresi ısınma cümlesini içerir'
 if (requested === 'webgpu') {
  // WebGPU'da f16 ağırlıklar yarı boyutta iner ve GPU'da daha hızlı çalışır.
  try {
   const files = await fetchAhenkFiles(ahenkFiles('f16'), 'webgpu')
   const t1 = performance.now()
   const [text, cond, step, decoder] = files
   const models = { text: text.bytes, cond: cond.bytes, step: step.bytes, decoder: decoder.bytes } as Record<AhenkGraph, Uint8Array>
   const rt = await createAhenk(o, models, 'webgpu')
   if (usable(await ahenkSynth(rt, 'merhaba.'))) {
    const r: Loaded = { model: 'ahenk', actualDevice: 'webgpu', variant: 'f16', rt, bytes: files.reduce((a, f) => a + f.bytes.byteLength, 0), downloadMs: t1 - t0, initMs: performance.now() - t1, fromCache: files.every(f => f.fromCache), note: `f16 ağırlıklar · ${baseNote}` }
    announce(r, 'ahenk', 'webgpu')
    return r
   }
   await releaseAhenk(rt)
  } catch { /* WASM'a düş */ }
  // f16/WebGPU olmadıysa fp32 ile WASM.
 }
 const files = await fetchAhenkFiles(ahenkFiles('fp32'), 'wasm')
 const t1 = performance.now()
 const [text, cond, step, decoder] = files
 const models = { text: text.bytes, cond: cond.bytes, step: step.bytes, decoder: decoder.bytes } as Record<AhenkGraph, Uint8Array>
 const rt = await createAhenk(o, models, 'wasm')
 await ahenkSynth(rt, 'merhaba.') // ısınma
 const r: Loaded = { model: 'ahenk', actualDevice: 'wasm', variant: 'fp32', rt, bytes: files.reduce((a, f) => a + f.bytes.byteLength, 0), downloadMs: t1 - t0, initMs: performance.now() - t1, fromCache: files.every(f => f.fromCache), note: `fp32 ağırlıklar · ${baseNote}` }
 announce(r, 'ahenk', requested)
 return r
}

function load(model: DemoModel, device: DemoDevice): Promise<Loaded> {
 const key = keyOf(model, device)
 const existing = runtimes.get(key)
 if (existing) { announce(existing, model, device); return Promise.resolve(existing) }
 let p = loading.get(key)
 if (!p) {
  p = (model === 'ema' ? loadEma(device) : model === 'ahenk' ? loadAhenk(device) : loadZerre(device)).then(loaded => {
   runtimes.set(key, loaded)
   return loaded
  }).catch(err => {
   loading.delete(key)
   post({ type: 'error', model, device, message: err instanceof Error ? err.message : String(err) })
   throw err
  })
  loading.set(key, p)
 }
 return p
}

async function synthZerre(o: OrtModule, session: InferenceSession, lex: ZerreLexicon, text: string, voice: number) {
 const sentences = text.replace(/\s+/g, ' ').trim().split(/(?<=[.!?…])\s+/).filter(Boolean)
 const chunks: Float32Array[] = []
 for (const s of sentences) {
  const ph = phonemize(s, lex)
  if (ph.ids.length < 3 || ph.ids.length > 512) continue
  const n = ph.ids.length
  const ints = (v: number[]) => new o.Tensor('int64', BigInt64Array.from(v.map(BigInt)), [1, n])
  const f = (v: number) => new o.Tensor('float32', Float32Array.from([v]), [1])
  const out = await session.run({
   tokens: ints(ph.ids), stress: ints(ph.stress),
   voice: new o.Tensor('int64', BigInt64Array.from([BigInt(voice)]), [1]),
   speed: f(1), pitch_shift: f(0), pitch_range: f(1),
  })
  chunks.push(new Float32Array((out.audio as Tensor).data as Float32Array))
 }
 const total = chunks.reduce((a, c) => a + c.length, 0)
 const all = new Float32Array(total)
 let off = 0
 for (const c of chunks) { all.set(c, off); off += c.length }
 return all
}

ctx.onmessage = (e: MessageEvent<DemoIn>) => {
 const m = e.data
 if (m.type === 'load') {
  void load(m.model, m.device).catch(() => {})
  return
 }
 void (async () => {
  try {
   const loaded = await load(m.model, m.device)
   const t0 = performance.now()
   let raw: Float32Array
   if (loaded.model === 'ema') raw = await emaSynth(loaded.rt, m.text)
   else if (loaded.model === 'ahenk') raw = await ahenkSynth(loaded.rt, m.text)
   else raw = await synthZerre(await getOrt(), loaded.session, loaded.lex, m.text, m.voice)
   const ms = performance.now() - t0
   const samples = levelAudio(raw)
   post({ type: 'audio', id: m.id, model: m.model, device: m.device, samples, sampleRate: loaded.model === 'ema' ? EMA_SAMPLE_RATE : loaded.model === 'ahenk' ? AHENK_SAMPLE_RATE : ZERRE_SAMPLE_RATE, ms }, [samples.buffer])
  } catch (err) {
   post({ type: 'error', model: m.model, device: m.device, id: m.id, message: err instanceof Error ? err.message : String(err) })
  }
 })()
}

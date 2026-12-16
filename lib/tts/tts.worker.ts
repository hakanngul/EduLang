/// <reference lib="webworker" />
// Ses üretimi ana iş parçacığını dondurmasın diye ayrı Web Worker'da çalışır.
import type { InferenceSession, Tensor } from 'onnxruntime-web'
import { TTS_CACHE_NAME, TTS_MODEL_BYTES, TTS_MODEL_SHA256, TTS_MODEL_URL, TTS_ORT_PATH, TTS_SAMPLE_RATE } from './config'
import { toModelText } from './normalize'
import { sha256Hex } from './sha256'
import { VOCAB } from './vocab'

type OrtModule = typeof import('onnxruntime-web')
export type WorkerIn = { type: 'init' } | { type: 'synth'; gen: number; index: number; text: string } | { type: 'cancel'; gen: number }
export type WorkerOut =
 | { type: 'progress'; loaded: number; total: number }
 | { type: 'status'; message: string }
 | { type: 'ready'; device: 'webgpu' | 'wasm' }
 | { type: 'audio'; gen: number; index: number; samples: Float32Array; sampleRate: number }
 | { type: 'error'; message: string; gen?: number }

const ctx = self as unknown as DedicatedWorkerGlobalScope
const post = (m: WorkerOut, transfer: Transferable[] = []) => ctx.postMessage(m, transfer)

let ort: OrtModule | null = null
let session: InferenceSession | null = null
let initPromise: Promise<void> | null = null
let currentGen = 0

async function downloadModel(): Promise<ArrayBuffer> {
 const cache = typeof caches !== 'undefined' ? await caches.open(TTS_CACHE_NAME).catch(() => null) : null
 const hit = cache ? await cache.match(TTS_MODEL_URL) : undefined
 if (hit) {
  post({ type: 'status', message: 'Ses modeli önbellekten yükleniyor' })
  const buf = await hit.arrayBuffer()
  if (!TTS_MODEL_SHA256 || (await sha256Hex(buf)) === TTS_MODEL_SHA256) { post({ type: 'progress', loaded: buf.byteLength, total: buf.byteLength }); return buf }
  await cache!.delete(TTS_MODEL_URL) // bozuk önbellek
 }
 post({ type: 'status', message: 'Ses modeli indiriliyor' })
 const res = await fetch(TTS_MODEL_URL)
 if (!res.ok || !res.body) throw new Error(`Model indirilemedi (HTTP ${res.status})`)
 const total = Number(res.headers.get('content-length')) || TTS_MODEL_BYTES
 const reader = res.body.getReader()
 const parts: Uint8Array[] = []
 let loaded = 0
 for (;;) {
  const { done, value } = await reader.read()
  if (done) break
  parts.push(value); loaded += value.byteLength
  post({ type: 'progress', loaded, total })
 }
 const out = new Uint8Array(loaded)
 let off = 0
 for (const p of parts) { out.set(p, off); off += p.byteLength }
 if (TTS_MODEL_SHA256 && (await sha256Hex(out.buffer)) !== TTS_MODEL_SHA256) throw new Error('Model dosyası doğrulanamadı (sağlama toplamı uyuşmuyor)')
 if (cache) await cache.put(TTS_MODEL_URL, new Response(out, { headers: { 'content-type': 'application/octet-stream' } })).catch(() => {})
 return out.buffer
}

// Model, VITS gürültü ölçeklerini grafiğe sabit olarak gömüyor (süre tahmini 0.8, gizli uzay 0.667).
// Varsayılan değerlerde her çalıştırmada ton/hız biraz değişir ("her cümle başka ses"). Doğrulanmış
// (SHA-256) model baytlarında bu iki float32 sabiti bellekte düşük değerle değiştirip sesi sabitleriz.
// Dosya boyutu değişmez; önbellekteki özgün model bozulmaz.
const NOISE_PATCHES: Array<{ offset: number; expected: number }> = [
 { offset: 562153, expected: 0.8 }, // /duration_predictor/Constant_3
 { offset: 956614, expected: 0.667 }, // /Constant_33
]
const NOISE_SCALE = 0.3

function stabilizeVoice(model: Uint8Array) {
 if (model.byteLength !== TTS_MODEL_BYTES) return
 const view = new DataView(model.buffer, model.byteOffset, model.byteLength)
 for (const p of NOISE_PATCHES) if (Math.abs(view.getFloat32(p.offset, true) - p.expected) > 1e-6) return // beklenmeyen model: dokunma
 for (const p of NOISE_PATCHES) view.setFloat32(p.offset, NOISE_SCALE, true)
}

// Cümleler arası ses seviyesi dengesi: her parçayı aynı RMS'e getirir (tepe sınırlı).
const TARGET_RMS = 0.07
const PEAK_LIMIT = 0.95
function levelAudio(a: Float32Array): Float32Array {
 if (!a.length) return a
 let sum = 0, peak = 0
 for (let i = 0; i < a.length; i++) { const v = a[i]; sum += v * v; peak = Math.max(peak, Math.abs(v)) }
 const rms = Math.sqrt(sum / a.length)
 if (!(rms > 1e-4) || !(peak > 0)) return a
 const gain = Math.min(TARGET_RMS / rms, PEAK_LIMIT / peak, 8)
 for (let i = 0; i < a.length; i++) a[i] *= gain
 return a
}

function encode(text: string): { ids: bigint[] } {
 // HF VitsTokenizer: add_blank=true -> her karakterin önüne/sonuna blank (id 0) ekle.
 const ids: bigint[] = [0n]
 for (const ch of toModelText(text)) {
  const id = VOCAB[ch]
  if (id === undefined) continue
  ids.push(BigInt(id), 0n)
 }
 return { ids }
}

async function run(sess: InferenceSession, o: OrtModule, text: string): Promise<Float32Array> {
 const { ids } = encode(text)
 if (ids.length <= 1) return new Float32Array(0)
 const input_ids = new o.Tensor('int64', BigInt64Array.from(ids), [1, ids.length])
 const attention_mask = new o.Tensor('int64', new BigInt64Array(ids.length).fill(1n), [1, ids.length])
 const out = await sess.run({ input_ids, attention_mask })
 const wave = out.waveform as Tensor
 return levelAudio(new Float32Array(wave.data as Float32Array))
}

function usable(samples: Float32Array) {
 if (!samples.length) return false
 let peak = 0
 for (let i = 0; i < samples.length; i += 7) { const v = samples[i]; if (!Number.isFinite(v)) return false; peak = Math.max(peak, Math.abs(v)) }
 return peak > 0.01
}

async function init() {
 post({ type: 'status', message: 'Ses motoru hazırlanıyor' })
 const ortUrl = `${TTS_ORT_PATH}ort.webgpu.min.mjs`
 const o = (await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ ortUrl)) as OrtModule
 o.env.wasm.wasmPaths = TTS_ORT_PATH
 o.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 2) : 1
 ort = o
 const model = new Uint8Array(await downloadModel())
 stabilizeVoice(model)
 post({ type: 'status', message: 'Ses modeli başlatılıyor' })
 if ('gpu' in navigator) {
  try {
   const s = await o.InferenceSession.create(model, { executionProviders: ['webgpu'], graphOptimizationLevel: 'all' })
   if (usable(await run(s, o, 'merhaba'))) { session = s; post({ type: 'ready', device: 'webgpu' }); return }
   await s.release()
  } catch { /* WebGPU bu model için çalışmadı: WASM'a düş */ }
 }
 session = await o.InferenceSession.create(model, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' })
 post({ type: 'ready', device: 'wasm' })
}

// Sentez istekleri sırayla işlenir; iptal edilen nesillerin istekleri atlanır.
let queue: Promise<void> = Promise.resolve()

ctx.onmessage = (e: MessageEvent<WorkerIn>) => {
 const msg = e.data
 if (msg.type === 'cancel') { currentGen = msg.gen; return }
 if (msg.type === 'init') {
  initPromise ??= init().catch(err => { initPromise = null; post({ type: 'error', message: err instanceof Error ? err.message : String(err) }) })
  return
 }
 if (msg.type === 'synth') {
  currentGen = msg.gen
  queue = queue.then(async () => {
   if (msg.gen !== currentGen) return
   try {
    await initPromise
    if (!session || !ort) return
    const samples = await run(session, ort, msg.text)
    if (msg.gen !== currentGen) return
    post({ type: 'audio', gen: msg.gen, index: msg.index, samples, sampleRate: TTS_SAMPLE_RATE }, [samples.buffer])
   } catch (err) {
    post({ type: 'error', gen: msg.gen, message: err instanceof Error ? err.message : String(err) })
   }
  })
 }
}

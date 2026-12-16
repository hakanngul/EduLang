/// <reference lib="webworker" />
// Ses üretimi ana iş parçacığını dondurmasın diye ayrı Web Worker'da çalışır. Model: EMA Lightning (bkz. config.ts).
import { TTS_CACHE_NAME, TTS_FILES, TTS_MODEL_BYTES, TTS_ORT_PATH, TTS_SAMPLE_RATE, TTS_WASM_URL, type TtsFile } from './config'
import { createEma, emaSynth, releaseEma, type EmaRuntime } from './ema/ema'
import { sha256Hex } from './sha256'
import { openIdbCache, type IdbFileCache } from './idb-cache'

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

let ema: EmaRuntime | null = null
let initPromise: Promise<void> | null = null
let currentGen = 0

// Her dosya Cache API'de ayrı saklanır ve SHA-256 ile doğrulanır (bozuk önbellek silinip yeniden indirilir).
async function fetchFile(f: TtsFile, cache: Cache | null, idb: IdbFileCache | null, report: (delta: number) => void): Promise<{ bytes: Uint8Array; cached: boolean }> {
 const idbHit = !cache && idb ? await idb.get(f.url, f.sha256, f.bytes) : undefined
 if (idbHit) { report(idbHit.byteLength); return { bytes: idbHit, cached: true } } // IndexedDB kaydı yazılırken doğrulandı
 const hit = cache ? await cache.match(f.url) : undefined
 if (hit) {
  const buf = new Uint8Array(await hit.arrayBuffer())
  if ((await sha256Hex(buf.buffer)) === f.sha256) { report(buf.byteLength); return { bytes: buf, cached: true } }
  await cache!.delete(f.url) // bozuk önbellek
 }
 const res = await fetch(f.url)
 if (!res.ok || !res.body) throw new Error(`Model indirilemedi (HTTP ${res.status})`)
 const reader = res.body.getReader()
 const parts: Uint8Array[] = []
 let loaded = 0
 for (;;) {
  const { done, value } = await reader.read()
  if (done) break
  parts.push(value); loaded += value.byteLength
  report(value.byteLength)
 }
 const out = new Uint8Array(loaded)
 let off = 0
 for (const p of parts) { out.set(p, off); off += p.byteLength }
 if ((await sha256Hex(out.buffer)) !== f.sha256) throw new Error('Model dosyası doğrulanamadı (sağlama toplamı uyuşmuyor)')
 if (cache) await cache.put(f.url, new Response(out, { headers: { 'content-type': 'application/octet-stream' } })).catch(() => {})
 else if (idb) await idb.put(f.url, f.sha256, out)
 return { bytes: out, cached: false }
}

async function downloadModel() {
 const cache = typeof caches !== 'undefined' ? await caches.open(TTS_CACHE_NAME).catch(() => null) : null
 // Hepsi önbellekte mi? Değilse "indiriliyor" mesajı gönder (hoparlör düğmesindeki ilk indirme uyarısı buna bağlı).
 const idb = cache ? null : await openIdbCache()
 const cachedAll = cache
  ? (await Promise.all(TTS_FILES.map(f => cache.match(f.url)))).every(Boolean)
  : idb ? (await Promise.all(TTS_FILES.map(f => idb.get(f.url, f.sha256, f.bytes)))).every(Boolean) : false
 post({ type: 'status', message: cachedAll ? 'Ses modeli önbellekten yükleniyor' : 'Ses modeli indiriliyor' })
 let loaded = 0
 const report = (d: number) => { loaded += d; post({ type: 'progress', loaded, total: TTS_MODEL_BYTES }) }
 const got = await Promise.all(TTS_FILES.map(f => fetchFile(f, cache, idb, report)))
 const by = Object.fromEntries(TTS_FILES.map((f, i) => [f.name, got[i].bytes])) as Record<TtsFile['name'], Uint8Array>
 return by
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
 const [files, wasm] = await Promise.all([
  downloadModel(),
  fetch(TTS_WASM_URL).then(r => { if (!r.ok) throw new Error(`Metin normalleştirici yüklenemedi (HTTP ${r.status})`); return r.arrayBuffer() }),
 ])
 const meta = JSON.parse(new TextDecoder().decode(files.meta))
 const models = { text: files.text, sound: files.sound, decoder: files.decoder }
 post({ type: 'status', message: 'Ses modeli başlatılıyor' })
 if ('gpu' in navigator) {
  try {
   const g = await createEma(o, models, meta, wasm, 'webgpu')
   if (usable(await emaSynth(g, 'merhaba.'))) { ema = g; post({ type: 'ready', device: 'webgpu' }); return }
   await releaseEma(g)
  } catch { /* WebGPU bu model için çalışmadı: WASM'a düş */ }
 }
 const w = await createEma(o, models, meta, wasm, 'wasm')
 await emaSynth(w, 'merhaba.') // ısınma: ilk gerçek cümle gecikmesin
 ema = w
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
    if (!ema) return
    const samples = levelAudio(await emaSynth(ema, msg.text))
    if (msg.gen !== currentGen) return
    post({ type: 'audio', gen: msg.gen, index: msg.index, samples, sampleRate: TTS_SAMPLE_RATE }, [samples.buffer])
   } catch (err) {
    post({ type: 'error', gen: msg.gen, message: err instanceof Error ? err.message : String(err) })
   }
  })
 }
}

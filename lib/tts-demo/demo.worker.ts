/// <reference lib="webworker" />
// /tts-demo: farklı TTS modellerini aynı arayüzle karşılaştırmak için ayrı Web Worker.
// Üretim sesinden (lib/tts) bağımsızdır; yalnızca yapılandırma ve sözcük dağarcığı dosyalarını paylaşır.
// Tüm modeller adil karşılaştırma için WASM (CPU) üzerinde çalışır.
import type { InferenceSession, Tensor } from 'onnxruntime-web'
import { TTS_CACHE_NAME, TTS_MODEL_BYTES, TTS_MODEL_URL, TTS_ORT_PATH, TTS_SAMPLE_RATE } from '../tts/config'
import { toModelText } from '../tts/normalize'
import { VOCAB } from '../tts/vocab'
import { phonemize, type ZerreLexicon } from './zerre-phonemize'
import { sha256Hex } from '../tts/sha256'
import { AHENK_FILES, AHENK_SAMPLE_RATE, ahenkSynth, createAhenk, type AhenkRuntime } from './ahenk/ahenk'
import { createEma, emaSynth, EMA_FILES, EMA_META_URL, EMA_SAMPLE_RATE, EMA_WASM_URL, type EmaRuntime } from './ema/ema'

export type DemoModel = 'mms' | 'zerre' | 'ema' | 'ahenk'
export type DemoIn = { type: 'load'; model: DemoModel } | { type: 'synth'; id: number; model: DemoModel; text: string; voice: number }
export type DemoOut =
 | { type: 'progress'; model: DemoModel; loaded: number; total: number }
 | { type: 'loaded'; model: DemoModel; bytes: number; downloadMs: number; initMs: number; fromCache: boolean; note: string }
 | { type: 'audio'; id: number; model: DemoModel; samples: Float32Array; sampleRate: number; ms: number }
 | { type: 'error'; model: DemoModel; id?: number; message: string }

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
  return o
 })())
}

async function fetchBytes(url: string, cacheName: string, model: DemoModel, expected: number, onProgress?: (loaded: number) => void): Promise<{ bytes: Uint8Array; fromCache: boolean }> {
 const cache = typeof caches !== 'undefined' ? await caches.open(cacheName).catch(() => null) : null
 const hit = cache ? await cache.match(url) : undefined
 if (hit) { const b = new Uint8Array(await hit.arrayBuffer()); return { bytes: b, fromCache: true } }
 const res = await fetch(url)
 if (!res.ok || !res.body) throw new Error(`İndirilemedi (HTTP ${res.status}): ${url}`)
 const total = Number(res.headers.get('content-length')) || expected
 const reader = res.body.getReader()
 const parts: Uint8Array[] = []
 let loaded = 0
 for (;;) {
  const { done, value } = await reader.read()
  if (done) break
  parts.push(value); loaded += value.byteLength
  if (onProgress) onProgress(loaded)
  else post({ type: 'progress', model, loaded, total })
 }
 const out = new Uint8Array(loaded)
 let off = 0
 for (const p of parts) { out.set(p, off); off += p.byteLength }
 if (cache) await cache.put(url, new Response(out)).catch(() => {})
 return { bytes: out, fromCache: false }
}

// Üretimdeki ses sabitleme yaması (lib/tts/tts.worker.ts ile aynı sabitler): MMS gürültü ölçeklerini 0.3'e çeker.
function stabilizeMms(model: Uint8Array) {
 if (model.byteLength !== TTS_MODEL_BYTES) return
 const view = new DataView(model.buffer, model.byteOffset, model.byteLength)
 const patches = [{ offset: 562153, expected: 0.8 }, { offset: 956614, expected: 0.667 }]
 for (const p of patches) if (Math.abs(view.getFloat32(p.offset, true) - p.expected) > 1e-6) return
 for (const p of patches) view.setFloat32(p.offset, 0.3, true)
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

let mms: InferenceSession | null = null
let zerre: InferenceSession | null = null
let zerreLex: ZerreLexicon | null = null
let ema: EmaRuntime | null = null
let ahenk: AhenkRuntime | null = null
const loading = new Map<DemoModel, Promise<void>>()

async function loadMms() {
 const o = await getOrt()
 const t0 = performance.now()
 const { bytes, fromCache } = await fetchBytes(TTS_MODEL_URL, TTS_CACHE_NAME, 'mms', TTS_MODEL_BYTES)
 const t1 = performance.now()
 stabilizeMms(bytes)
 mms = await o.InferenceSession.create(bytes, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' })
 post({ type: 'loaded', model: 'mms', bytes: bytes.byteLength, downloadMs: t1 - t0, initMs: performance.now() - t1, fromCache, note: 'MMS-TTS Türkçe (VITS), ses sabitleme yamasıyla — üretimdeki gibi' })
}

async function loadZerre() {
 const o = await getOrt()
 const t0 = performance.now()
 const [{ bytes, fromCache }, lex] = await Promise.all([
  fetchBytes(ZERRE_MODEL_URL, DEMO_CACHE, 'zerre', 8_549_070),
  fetch(ZERRE_LEXICON_URL).then(r => { if (!r.ok) throw new Error(`Sözlük indirilemedi (HTTP ${r.status})`); return r.json() as Promise<ZerreLexicon> }),
 ])
 const t1 = performance.now()
 zerreLex = lex
 zerre = await o.InferenceSession.create(bytes, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' })
 post({ type: 'loaded', model: 'zerre', bytes: bytes.byteLength, downloadMs: t1 - t0, initMs: performance.now() - t1, fromCache, note: 'zerre-tts int8 (8,5 MB) + ~1,2 MB fonem sözlüğü (indirme süresine dahil)' })
}

async function loadEma() {
 const o = await getOrt()
 const t0 = performance.now()
 const total = EMA_FILES.reduce((a, f) => a + f.bytes, 0)
 const got = [0, 0, 0]
 const report = () => post({ type: 'progress', model: 'ema', loaded: got[0] + got[1] + got[2], total })
 const [files, meta, wasm] = await Promise.all([
  Promise.all(EMA_FILES.map((f, i) => fetchBytes(f.url, DEMO_CACHE, 'ema', f.bytes, l => { got[i] = l; report() }))),
  fetch(EMA_META_URL).then(r => { if (!r.ok) throw new Error(`meta.json indirilemedi (HTTP ${r.status})`); return r.json() }),
  fetch(EMA_WASM_URL).then(r => { if (!r.ok) throw new Error(`normalizer-tr.wasm indirilemedi (HTTP ${r.status})`); return r.arrayBuffer() }),
 ])
 const t1 = performance.now()
 const [text, sound, decoder] = files
 ema = await createEma(o, { text: text.bytes, sound: sound.bytes, decoder: decoder.bytes }, meta, wasm)
 await emaSynth(ema, 'merhaba.') // ısınma: ilk çalıştırma ek süre içerir
 post({ type: 'loaded', model: 'ema', bytes: files.reduce((a, f) => a + f.bytes.byteLength, 0) + wasm.byteLength, downloadMs: t1 - t0, initMs: performance.now() - t1, fromCache: files.every(f => f.fromCache), note: 'EMA Lightning (8,6M parametre, fp32 ONNX, tek ses, 48 kHz) + normalizer-tr WASM (1,3 MB); oturum açma süresi ısınma cümlesini içerir' })
}

async function loadAhenk() {
 const o = await getOrt()
 const t0 = performance.now()
 const total = AHENK_FILES.reduce((a, f) => a + f.bytes, 0)
 const got = AHENK_FILES.map(() => 0)
 const report = () => post({ type: 'progress', model: 'ahenk', loaded: got.reduce((a, b) => a + b, 0), total })
 const files = await Promise.all(AHENK_FILES.map(async (f, i) => {
  const r = await fetchBytes(f.url, DEMO_CACHE, 'ahenk', f.bytes, l => { got[i] = l; report() })
  const hex = await sha256Hex(r.bytes.buffer as ArrayBuffer)
  if (hex !== f.sha256) throw new Error(`${f.graph}.onnx sha256 uyuşmuyor`)
  return r
 }))
 const t1 = performance.now()
 const [text, cond, step, decoder] = files
 ahenk = await createAhenk(o, { text: text.bytes, cond: cond.bytes, step: step.bytes, decoder: decoder.bytes })
 await ahenkSynth(ahenk, 'merhaba.') // ısınma
 post({ type: 'loaded', model: 'ahenk', bytes: files.reduce((a, f) => a + f.bytes.byteLength, 0), downloadMs: t1 - t0, initMs: performance.now() - t1, fromCache: files.every(f => f.fromCache), note: 'Ahenk Cep (kadın sesi, EMA Lightning ince ayarı, fp32 ONNX, 4 grafik, 48 kHz) + trnorm ön yüzü; sentetik (yapay zekâ) ses; ağırlıklar CC BY 4.0 — ozguradmin/ahenk-turkish-tts; oturum açma süresi ısınma cümlesini içerir' })
}

function encodeMms(text: string) {
 const ids: bigint[] = [0n]
 for (const ch of toModelText(text)) { const id = VOCAB[ch]; if (id !== undefined) ids.push(BigInt(id), 0n) }
 return ids
}

async function synthMms(text: string) {
 const o = await getOrt()
 const ids = encodeMms(text)
 if (ids.length <= 1) return new Float32Array(0)
 const out = await mms!.run({
  input_ids: new o.Tensor('int64', BigInt64Array.from(ids), [1, ids.length]),
  attention_mask: new o.Tensor('int64', new BigInt64Array(ids.length).fill(1n), [1, ids.length]),
 })
 return new Float32Array((out.waveform as Tensor).data as Float32Array)
}

async function synthZerre(text: string, voice: number) {
 const o = await getOrt()
 const sentences = text.replace(/\s+/g, ' ').trim().split(/(?<=[.!?…])\s+/).filter(Boolean)
 const chunks: Float32Array[] = []
 for (const s of sentences) {
  const ph = phonemize(s, zerreLex!)
  if (ph.ids.length < 3 || ph.ids.length > 512) continue
  const n = ph.ids.length
  const ints = (v: number[]) => new o.Tensor('int64', BigInt64Array.from(v.map(BigInt)), [1, n])
  const f = (v: number) => new o.Tensor('float32', Float32Array.from([v]), [1])
  const out = await zerre!.run({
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
  if (!loading.has(m.model)) {
   const p = (m.model === 'mms' ? loadMms() : m.model === 'ema' ? loadEma() : m.model === 'ahenk' ? loadAhenk() : loadZerre()).catch(err => {
    loading.delete(m.model)
    post({ type: 'error', model: m.model, message: err instanceof Error ? err.message : String(err) })
   })
   loading.set(m.model, p)
  }
  return
 }
 void (async () => {
  try {
   await loading.get(m.model)
   if (m.model === 'mms' ? !mms : m.model === 'ema' ? !ema : m.model === 'ahenk' ? !ahenk : !zerre) throw new Error('Model yüklenmedi')
   const t0 = performance.now()
   const raw = m.model === 'mms' ? await synthMms(m.text) : m.model === 'ema' ? await emaSynth(ema!, m.text) : m.model === 'ahenk' ? await ahenkSynth(ahenk!, m.text) : await synthZerre(m.text, m.voice)
   const ms = performance.now() - t0
   const samples = levelAudio(raw)
   post({ type: 'audio', id: m.id, model: m.model, samples, sampleRate: m.model === 'mms' ? TTS_SAMPLE_RATE : m.model === 'ema' ? EMA_SAMPLE_RATE : m.model === 'ahenk' ? AHENK_SAMPLE_RATE : ZERRE_SAMPLE_RATE, ms }, [samples.buffer])
  } catch (err) {
   post({ type: 'error', model: m.model, id: m.id, message: err instanceof Error ? err.message : String(err) })
  }
 })()
}

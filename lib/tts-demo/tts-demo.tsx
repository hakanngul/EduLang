'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { normalizeTechnicalText } from '../tts/normalize'
import { SAMPLES } from './samples'
import type { DemoDevice, DemoIn, DemoModel, DemoOut } from './demo.worker'

type Stat = { state: 'idle' | 'loading' | 'ready' | 'error'; loaded?: number; total?: number; bytes?: number; downloadMs?: number; initMs?: number; fromCache?: boolean; note?: string; actualDevice?: DemoDevice; error?: string }
type Clip = { samples: Float32Array; sampleRate: number; ms: number }
const MODELS: { id: DemoModel; label: string }[] = [
 { id: 'zerre', label: 'zerre-tts int8' },
 { id: 'ema', label: 'EMA Lightning' },
 { id: 'ahenk', label: 'Ahenk Cep (kadın)' },
]
const DEVICES: { id: DemoDevice; label: string }[] = [
 { id: 'webgpu', label: 'WebGPU (hızlı)' },
 { id: 'wasm', label: 'WASM (CPU)' },
]
const mb = (n?: number) => (n === undefined ? '–' : `${(n / 1048576).toFixed(1)} MB`)
const sec = (ms?: number) => (ms === undefined ? '–' : `${(ms / 1000).toFixed(1)} sn`)
const statKey = (model: DemoModel, device: DemoDevice) => `${model}:${device}`

export function TtsDemo() {
 const worker = useRef<Worker | null>(null)
 const ctxRef = useRef<AudioContext | null>(null)
 const srcRef = useRef<AudioBufferSourceNode | null>(null)
 const nextId = useRef(1)
 const pending = useRef(new Map<number, { key: string }>())
 const [stats, setStats] = useState<Record<string, Stat>>({})
 const [clips, setClips] = useState<Record<string, Clip | 'busy' | { error: string }>>({})
 const [voice, setVoice] = useState(0)
 const [device, setDevice] = useState<DemoDevice>('wasm')
 const [env, setEnv] = useState<{ secure: boolean; gpu: boolean; isolated: boolean; cores: number } | null>(null)
 const [playing, setPlaying] = useState<string | null>(null)
 const gpuAvailable = env?.gpu ?? false

 useEffect(() => {
  const e = {
   secure: window.isSecureContext,
   gpu: 'gpu' in navigator,
   isolated: window.crossOriginIsolated,
   cores: navigator.hardwareConcurrency || 1,
  }
  setEnv(e)
  if (e.gpu) setDevice('webgpu')
 }, [])

 useEffect(() => {
  const w = new Worker(new URL('./demo.worker.ts', import.meta.url), { type: 'module' })
  worker.current = w
  w.onmessage = (e: MessageEvent<DemoOut>) => {
   const m = e.data
   const key = statKey(m.model, m.device)
   if (m.type === 'progress') setStats(s => ({ ...s, [key]: { ...s[key], state: 'loading', loaded: m.loaded, total: m.total } }))
   else if (m.type === 'loaded') setStats(s => ({ ...s, [key]: { state: 'ready', bytes: m.bytes, downloadMs: m.downloadMs, initMs: m.initMs, fromCache: m.fromCache, note: m.note, actualDevice: m.actualDevice } }))
   else if (m.type === 'audio') {
    const p = pending.current.get(m.id)
    if (p) { pending.current.delete(m.id); setClips(c => ({ ...c, [p.key]: { samples: m.samples, sampleRate: m.sampleRate, ms: m.ms } })) }
   } else if (m.type === 'error') {
    const p = m.id !== undefined ? pending.current.get(m.id) : undefined
    if (p && m.id !== undefined) { pending.current.delete(m.id); setClips(c => ({ ...c, [p.key]: { error: m.message } })) }
    else setStats(s => ({ ...s, [key]: { state: 'error', error: m.message } }))
   }
  }
  return () => { w.terminate(); srcRef.current?.stop(); void ctxRef.current?.close() }
 }, [])

 const send = (m: DemoIn) => worker.current?.postMessage(m)
 const load = (model: DemoModel, dev: DemoDevice = device) => {
  setStats(s => ({ ...s, [statKey(model, dev)]: { ...s[statKey(model, dev)], state: 'loading' } }))
  send({ type: 'load', model, device: dev })
 }

 const play = useCallback((key: string, clip: Clip) => {
  srcRef.current?.stop()
  const ctx = (ctxRef.current ??= new AudioContext())
  void ctx.resume()
  const buf = ctx.createBuffer(1, clip.samples.length, clip.sampleRate)
  buf.copyToChannel(new Float32Array(clip.samples), 0)
  const src = ctx.createBufferSource()
  src.buffer = buf; src.connect(ctx.destination)
  src.onended = () => setPlaying(p => (p === key ? null : p))
  src.start(); srcRef.current = src; setPlaying(key)
 }, [])

 const run = (idx: number, model: DemoModel, lexicon: boolean) => {
  const key = `${idx}:${model}:${device}:${lexicon ? 'lex' : 'raw'}:${model === 'zerre' ? voice : 0}`
  const existing = clips[key]
  if (existing && existing !== 'busy' && !('error' in existing)) { play(key, existing); return }
  if (!stats[statKey(model, device)] || stats[statKey(model, device)].state === 'idle') load(model)
  const id = nextId.current++
  pending.current.set(id, { key })
  setClips(c => ({ ...c, [key]: 'busy' }))
  send({ type: 'synth', id, model, device, voice, text: normalizeTechnicalText(SAMPLES[idx], { lexicon }) })
 }
 // Üretilen sesi bir kez çal.
 const autoplayed = useRef(new Set<string>())
 useEffect(() => {
  for (const [key, v] of Object.entries(clips)) {
   if (v !== 'busy' && !('error' in v) && !autoplayed.current.has(key)) { autoplayed.current.add(key); play(key, v) }
  }
 }, [clips, play])

 const cell = (idx: number, model: DemoModel, lexicon: boolean) => {
  const key = `${idx}:${model}:${device}:${lexicon ? 'lex' : 'raw'}:${model === 'zerre' ? voice : 0}`
  const c = clips[key]
  const busy = c === 'busy'
  return (
   <td className="p-2 align-top">
    <button disabled={busy} onClick={() => run(idx, model, lexicon)} className="rounded border px-2 py-1 text-xs disabled:opacity-50">
     {busy ? '…' : playing === key ? '▶ çalıyor' : '▶ Dinle'}
    </button>
    {c && c !== 'busy' && ('error' in c ? <div className="mt-1 text-xs text-red-600">{c.error}</div> : <div className="mt-1 text-xs opacity-70">{sec(c.ms)} üretim · {(c.samples.length / c.sampleRate).toFixed(1)} sn ses</div>)}
   </td>
  )
 }

 return (
  <main className="mx-auto max-w-7xl p-6 text-sm">
   <h1 className="mb-1 text-2xl font-bold">TTS karşılaştırma (yalnızca geliştirme)</h1>
   <p className="mb-4 opacity-80">Aynı cümleler okunuş sözlüğü olmadan (“ham”) ve sözlükle (“sözlüklü”) seslendirilir. Modeller seçilen cihazda (WebGPU hızlıdır; desteklenmezse ya da çalışmazsa otomatik WASM/CPU'ya düşer) çalışır; süreler bu cihaza aittir. Ses seviyeleri eşitlenir. Modeller ilk dinlemede indirilir, oturumlar model+cihaz başına saklanır.</p>
   {env && !env.secure && (
    <div className="mb-4 rounded border border-amber-500/50 bg-amber-500/10 p-3 text-xs">
     Bu adres güvenli bağlam değil (http + LAN IP): <b>WebGPU kapalı</b>, Cache API yok (IndexedDB kullanılır) ve WASM tek iş parçacıklı çalışır. Hızlı referans için bu makinede <b>http://localhost:3000/tts-demo</b>, başka cihazdan test için HTTPS (<code>npm run dev:https</code>) kullan.
    </div>
   )}
   <div className="mb-4 flex flex-wrap items-center gap-3">
    <div className="flex items-center gap-1 rounded border p-1">
     {DEVICES.map(d => (
      <button key={d.id} disabled={d.id === 'webgpu' && !gpuAvailable} onClick={() => setDevice(d.id)} title={d.id === 'webgpu' && !gpuAvailable ? 'Bu tarayıcıda WebGPU yok' : undefined} className={`rounded px-2 py-1 text-xs disabled:opacity-40 ${device === d.id ? 'bg-white/15 font-semibold' : ''}`}>
       {d.label}
      </button>
     ))}
    </div>
    {env && !env.gpu && <span className="text-xs opacity-60">Bu tarayıcıda WebGPU yok; WASM kullanılıyor.</span>}
    {env && <span className="text-xs opacity-60">
     {env.secure ? 'güvenli bağlam' : 'güvensiz bağlam'} · WASM {env.isolated ? `${Math.min(4, env.cores)} iş parçacığı` : 'tek iş parçacığı'}
    </span>}
   </div>
   <section className="mb-6 grid gap-3 md:grid-cols-3">
    {MODELS.map(m => {
     const s = stats[statKey(m.id, device)] ?? { state: 'idle' as const }
     return (
      <div key={m.id} className="rounded border p-3">
       <div className="font-semibold">{m.label}</div>
       {s.state === 'idle' && <button className="mt-2 rounded border px-2 py-1 text-xs" onClick={() => load(m.id)}>Modeli yükle</button>}
       {s.state === 'loading' && <div className="mt-1">Yükleniyor… {s.total ? `${mb(s.loaded)} / ${mb(s.total)}` : ''}</div>}
       {s.state === 'ready' && <div className="mt-1 space-y-0.5">
        <div>{s.actualDevice === 'webgpu' ? 'WebGPU' : 'WASM (CPU)'} · Boyut: {mb(s.bytes)}</div>
        <div>{s.fromCache ? 'Önbellekten okundu' : 'İndirme'}: {sec(s.downloadMs)} · oturum açma: {sec(s.initMs)}</div>
        <div className="opacity-70">{s.note}</div>
       </div>}
       {s.state === 'error' && <div className="mt-1 text-red-600">Çalışmadı: {s.error}</div>}
      </div>
     )
    })}
   </section>
   <label className="mb-3 flex items-center gap-2">zerre ses:
    <select value={voice} onChange={e => setVoice(Number(e.target.value))} className="rounded border bg-transparent px-2 py-1">
     <option value={0}>Ses A (MK)</option>
     <option value={1}>Ses B (NK)</option>
    </select>
   </label>
   <div className="overflow-x-auto">
    <table className="w-full border-collapse text-left">
     <thead><tr className="border-b">
      <th className="p-2">Cümle</th><th className="p-2">zerre ham</th><th className="p-2">zerre sözlüklü</th><th className="p-2">EMA ham</th><th className="p-2">EMA sözlüklü</th><th className="p-2">Ahenk Cep ham</th><th className="p-2">Ahenk Cep sözlüklü</th>
     </tr></thead>
     <tbody>
      {SAMPLES.map((t, i) => (
       <tr key={i} className="border-b">
        <td className="p-2 align-top"><div>{t}</div><div className="text-xs opacity-60">→ {normalizeTechnicalText(t)}</div></td>
        {cell(i, 'zerre', false)}{cell(i, 'zerre', true)}{cell(i, 'ema', false)}{cell(i, 'ema', true)}{cell(i, 'ahenk', false)}{cell(i, 'ahenk', true)}
       </tr>
      ))}
     </tbody>
    </table>
   </div>
   <p className="mt-4 text-xs opacity-70">Ahenk Cep sesi yapay zekâ ile üretilmiş sentetik bir sestir. Ahenk Cep — Ahenk (https://github.com/ozguradmin/ahenk-turkish-tts), CC BY 4.0; EMA Lightning (Apache-2.0) üzerine ince ayar.</p>
  </main>
 )
}

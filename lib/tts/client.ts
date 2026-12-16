'use client'
// Ana iş parçacığı tarafı: worker'ı tembel başlatır, cümleleri sırayla sentezletir ve art arda çalar.
import { chunkText, normalizeTechnicalText } from './normalize'
import type { WorkerIn, WorkerOut } from './tts.worker'

export type TtsState = 'idle' | 'loading' | 'playing' | 'error'
export type TtsSnapshot = { state: TtsState; progress: number; message: string; device: string }

type Listener = (s: TtsSnapshot) => void
type Slot = { samples: Float32Array; sampleRate: number; pauseMs: number }

class TtsEngine {
 private worker: Worker | null = null
 private ready = false
 private ctx: AudioContext | null = null
 private listeners = new Set<Listener>()
 private snap: TtsSnapshot = { state: 'idle', progress: 0, message: '', device: '' }
 private gen = 0
 private owner: string | null = null
 private sources: AudioBufferSourceNode[] = []
 private startAt = 0
 private pending = new Map<number, Slot>()
 private nextToSchedule = 0
 private total = 0
 private pauses: number[] = []
 private endTimer: ReturnType<typeof setTimeout> | null = null
 private lastText = ''

 subscribe(l: Listener) { this.listeners.add(l); return () => { this.listeners.delete(l) } }
 getSnapshot() { return this.snap }
 getOwner() { return this.owner }
 private set(p: Partial<TtsSnapshot>) { this.snap = { ...this.snap, ...p }; this.listeners.forEach(l => l(this.snap)) }

 private ensureWorker() {
  if (this.worker) return this.worker
  const w = new Worker(new URL('./tts.worker.ts', import.meta.url), { type: 'module' })
  w.onmessage = (e: MessageEvent<WorkerOut>) => this.onMessage(e.data)
  w.onerror = () => this.fail('Ses motoru başlatılamadı.')
  this.worker = w
  return w
 }
 private send(m: WorkerIn) { this.ensureWorker().postMessage(m) }

 private onMessage(m: WorkerOut) {
  if (m.type === 'progress') this.set({ progress: m.total ? Math.min(100, Math.round((m.loaded / m.total) * 100)) : 0 })
  else if (m.type === 'status') this.set({ message: m.message })
  else if (m.type === 'ready') { this.ready = true; this.set({ device: m.device, message: '' }) }
  else if (m.type === 'audio') {
   if (m.gen !== this.gen) return
   this.pending.set(m.index, { samples: m.samples, sampleRate: m.sampleRate, pauseMs: this.pauses[m.index] ?? 0 })
   this.flush()
  } else if (m.type === 'error') {
   if (m.gen !== undefined && m.gen !== this.gen) return
   this.worker?.terminate(); this.worker = null; this.ready = false
   this.fail(m.message || 'Ses üretilemedi.')
  }
 }

 private fail(message: string) {
  this.stopAudio()
  this.set({ state: 'error', message, progress: 0 })
 }

 private stopAudio() {
  if (this.endTimer) clearTimeout(this.endTimer)
  this.endTimer = null
  for (const s of this.sources) { s.onended = null; try { s.stop() } catch { /* zaten durmuş */ } }
  this.sources = []
  this.pending.clear()
 }

 // Sırası gelen parçaları kesintisiz çalınacak şekilde zamanla.
 private flush() {
  const ctx = this.ctx
  if (!ctx) return
  let scheduled = false
  while (this.pending.has(this.nextToSchedule)) {
   const slot = this.pending.get(this.nextToSchedule)!
   this.pending.delete(this.nextToSchedule)
   this.nextToSchedule++
   if (slot.samples.length) {
    const buf = ctx.createBuffer(1, slot.samples.length, slot.sampleRate)
    buf.copyToChannel(slot.samples as Float32Array<ArrayBuffer>, 0)
    const src = ctx.createBufferSource()
    src.buffer = buf
    src.connect(ctx.destination)
    const at = Math.max(this.startAt, ctx.currentTime + 0.05)
    src.start(at)
    this.startAt = at + buf.duration + slot.pauseMs / 1000
    this.sources.push(src)
    scheduled = true
   }
  }
  if (scheduled && this.snap.state === 'loading') this.set({ state: 'playing', message: '' })
  if (this.nextToSchedule >= this.total) this.scheduleEnd()
 }

 private scheduleEnd() {
  const ctx = this.ctx
  if (!ctx) return
  const wait = Math.max(0, (this.startAt - ctx.currentTime) * 1000) + 120
  if (this.endTimer) clearTimeout(this.endTimer)
  const g = this.gen
  this.endTimer = setTimeout(() => { if (g === this.gen) this.finish() }, wait)
 }

 private finish() {
  this.owner = null
  this.stopAudio()
  this.set({ state: 'idle', message: '', progress: 0 })
 }

 /** Tıklama olay işleyicisinden doğrudan çağrılmalı: AudioContext kullanıcı hareketiyle açılır. */
 start(owner: string, rawText: string) {
  this.gen++
  this.stopAudio()
  this.owner = owner
  this.lastText = rawText
  if (!this.ctx) {
   const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
   this.ctx = new AC()
  }
  void this.ctx.resume()
  const chunks = chunkText(normalizeTechnicalText(rawText))
  if (!chunks.length) { this.owner = null; this.set({ state: 'error', message: 'Okunacak metin bulunamadı.' }); return }
  this.total = chunks.length
  this.pauses = chunks.map(c => c.pauseMs)
  this.nextToSchedule = 0
  this.startAt = 0
  this.set({ state: 'loading', message: this.ready ? 'Ses hazırlanıyor' : 'Ses motoru hazırlanıyor', progress: this.ready ? 100 : 0, device: this.snap.device })
  const gen = this.gen
  this.send({ type: 'init' })
  chunks.forEach((c, index) => this.send({ type: 'synth', gen, index, text: c.text }))
 }

 stop() {
  this.gen++
  this.worker?.postMessage({ type: 'cancel', gen: this.gen } satisfies WorkerIn)
  this.owner = null
  this.stopAudio()
  this.set({ state: 'idle', message: '', progress: 0 })
 }

 retry() { if (this.owner !== null || this.lastText) this.start(this.owner ?? 'retry', this.lastText) }
}

let engine: TtsEngine | null = null
export function getTts() { return (engine ??= new TtsEngine()) }

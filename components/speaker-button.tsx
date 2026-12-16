'use client'

import { useId, useSyncExternalStore } from 'react'
import { Download, Loader2, RotateCcw, Square, Volume2 } from 'lucide-react'
import { TTS_MODEL_BYTES } from '@/lib/tts/config'
import { getTts, type TtsSnapshot } from '@/lib/tts/client'

const MODEL_MB = Math.round(TTS_MODEL_BYTES / 1e6)
const SERVER: TtsSnapshot = { state: 'idle', progress: 0, message: '', device: '' }

/** Tamamen tarayıcıda çalışan Türkçe sesli okuma. Model ilk tıklamada yüklenir. */
export function SpeakerButton({ text, label = 'Metni dinle' }: { text: string; label?: string }) {
 const id = useId()
 const tts = getTts()
 const snap = useSyncExternalStore(l => tts.subscribe(l), () => tts.getSnapshot(), () => SERVER)
 const mine = snap.state !== 'idle' && tts.getOwner() === id
 const state = mine ? snap.state : 'idle'
 const loading = state === 'loading'
 // Worker bu iletiyi yalnızca önbellekte model yoksa gönderir; önbellekten yüklemede uyarı çıkmaz.
 const firstDownload = loading && snap.message.includes('indiriliyor')
 const downloading = loading && snap.progress < 100 && snap.message.includes('indiriliyor')

 const click = () => {
  if (state === 'playing' || loading) tts.stop()
  else tts.start(id, text) // kullanıcı hareketi içinde: AudioContext bu tıklamada açılır
 }

 return <div className="speaker" data-state={state}>
  <button type="button" className={`speaker-btn${state === 'playing' ? ' is-playing' : ''}`} onClick={click}
   aria-label={state === 'playing' || loading ? 'Okumayı durdur' : state === 'error' ? 'Tekrar dene' : label}
   title={state === 'idle' ? 'Metni dinle' : state === 'error' ? 'Tekrar dene' : 'Durdur'}>
   {loading ? <Loader2 size={16} className="speaker-spin" aria-hidden/> : state === 'playing' ? <Square size={14} fill="currentColor" aria-hidden/> : state === 'error' ? <RotateCcw size={15} aria-hidden/> : <Volume2 size={16} aria-hidden/>}
   <span>{loading ? (downloading ? `Yükleniyor %${snap.progress}` : snap.message || 'Hazırlanıyor') : state === 'playing' ? 'Durdur' : state === 'error' ? 'Tekrar dene' : label}</span>
   {state === 'playing' && <span className="speaker-bars" aria-hidden><i/><i/><i/></span>}
  </button>
  {loading && snap.progress > 0 && snap.progress < 100 && <span className="speaker-meter" aria-hidden><i style={{ width: `${snap.progress}%` }}/></span>}
  {loading && firstDownload && <p className="speaker-notice" role="status">
   <Download size={14} aria-hidden/>
   <span>İlk kullanımda ses modeli (~{MODEL_MB} MB) indiriliyor. Bir kere indirilir ve tarayıcıda saklanır; sonraki dinlemeler anında başlar.</span>
  </p>}
  {state === 'error' && <span className="small speaker-error" role="alert">{snap.message}</span>}
  <span className="sr-only" role="status" aria-live="polite">{state === 'playing' ? 'Okuma başladı' : ''}</span>
 </div>
}

'use client'

import { useId, useSyncExternalStore } from 'react'
import { Loader2, RotateCcw, Square, Volume2 } from 'lucide-react'
import { getTts, type TtsSnapshot } from '@/lib/tts/client'

const SERVER: TtsSnapshot = { state: 'idle', progress: 0, message: '', device: '' }

/** Tamamen tarayıcıda çalışan Türkçe sesli okuma. Model ilk tıklamada yüklenir. */
export function SpeakerButton({ text, label = 'Metni dinle' }: { text: string; label?: string }) {
 const id = useId()
 const tts = getTts()
 const snap = useSyncExternalStore(l => tts.subscribe(l), () => tts.getSnapshot(), () => SERVER)
 const mine = snap.state !== 'idle' && tts.getOwner() === id
 const state = mine ? snap.state : 'idle'
 const loading = state === 'loading'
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
  {state === 'error' && <span className="small speaker-error" role="alert">{snap.message}</span>}
  <span className="sr-only" role="status" aria-live="polite">{state === 'playing' ? 'Okuma başladı' : ''}</span>
 </div>
}

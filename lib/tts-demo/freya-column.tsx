'use client'
import { useEffect, useState } from 'react'

// Freya-TTS-small tarayıcıda çalışmaz (ONNX yok, ~733 MB PyTorch); örnekler Mac mini'de Python ile önceden üretilip
// public/tts-demo-samples/freya/ altında statik dosya olarak sunulur. Yalnızca ses kalitesini dinletir.
type Timing = { i: number; sec: number; audio: number }
const BASE = '/tts-demo-samples/freya'

export function useFreyaTimings() {
 const [t, setT] = useState<Timing[] | null>(null)
 useEffect(() => { fetch(`${BASE}/timing.json`).then(r => (r.ok ? r.json() : null)).then(setT).catch(() => setT(null)) }, [])
 return t
}

export const FREYA_HEADER = 'Freya sözlüklü (örnek, tarayıcıda çalışmaz)'

export function FreyaCell({ idx, timings }: { idx: number; timings: Timing[] | null }) {
 const t = timings?.find(x => x.i === idx)
 if (!t) return <td className="p-2 align-top text-xs opacity-60">örnek yok</td>
 return (
  <td className="p-2 align-top">
   <audio controls preload="none" src={`${BASE}/${idx}.wav`} className="h-8 w-44" />
   <div className="mt-1 text-xs opacity-70">{t.sec.toFixed(1)} sn üretim (Mac mini, Python) · {t.audio.toFixed(1)} sn ses</div>
  </td>
 )
}

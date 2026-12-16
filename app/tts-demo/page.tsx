import { notFound } from 'next/navigation'
import { TtsDemo } from '@/lib/tts-demo/tts-demo'

export const metadata = { title: 'TTS karşılaştırma (geliştirme)', robots: { index: false, follow: false } }

// Yalnızca geliştirme ortamında erişilir; menüde yoktur.
export default function TtsDemoPage() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <TtsDemo />
}

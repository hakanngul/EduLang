// Türkçe TTS: EMA Lightning (tek ses, Apache-2.0) — 3 ONNX grafiği (text, sound, decoder) + meta.json.
// Kaynak: mrfakename/ema-lightning-webgpu Space'i, sabit commit. Metin normalleştirme: normalizer-tr (WASM).
const EMA_REV = 'a2c8a396bc92754c63110f1b44e973106c9e7d22'
const BASE = `https://huggingface.co/spaces/mrfakename/ema-lightning-webgpu/resolve/${EMA_REV}/onnx/`

export type TtsFile = { name: 'text' | 'sound' | 'decoder' | 'meta'; url: string; bytes: number; sha256: string }
export const TTS_FILES: readonly TtsFile[] = [
 { name: 'text', url: `${BASE}text.onnx`, bytes: 4_806_399, sha256: '6bebd1b07c9ab89bf561f9b53a7ca56b558a3ab794ecd089062365d9913912a8' },
 { name: 'sound', url: `${BASE}sound.onnx`, bytes: 18_125_453, sha256: '6a3e48c31423dcb1a781f5518186ac386f033e3b9860cfc3c5cce68a8de67cef' },
 { name: 'decoder', url: `${BASE}decoder.onnx`, bytes: 12_032_058, sha256: '97966bcf43ae44da7e92fc4f2d987d50bc2d1ceeb4579995270e091e406a7ca5' },
 { name: 'meta', url: `${BASE}meta.json`, bytes: 368, sha256: '337c8cb15ad4fbad4af02645a653985b7439a628d810c1cbd68d142356aa96e1' },
]
export const TTS_WASM_URL = '/tts/normalizer-tr.wasm'
// İlk indirmenin boyutu (3 ONNX + meta ≈ 34,96 MB), kullanıcıya gösterilen "~35 MB". Normalizer WASM (1,3 MB) kendi kaynağımızdan gelir ve HTTP önbelleğinde durur.
export const TTS_MODEL_BYTES = TTS_FILES.reduce((a, f) => a + f.bytes, 0)
export const TTS_CACHE_NAME = 'edulang-tts-v2'
export const TTS_ORT_PATH = '/vendor/ort/'
export const TTS_SAMPLE_RATE = 48000

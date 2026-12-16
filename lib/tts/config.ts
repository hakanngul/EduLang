// Türkçe TTS: Meta MMS-TTS (facebook/mms-tts-tur, VITS) modelinin ONNX dışa aktarımı.
// Not: "Xenova/mms-tts-tur" Hugging Face'te yok; "ozcancelik/ema-lightning-web" da yok.
// Model lisansı CC-BY-NC 4.0 (ticari olmayan kullanım). Ticari yayına almadan önce lisansı gözden geçir.
export const TTS_MODEL_URL =
 process.env.NEXT_PUBLIC_TTS_MODEL_URL ||
 'https://huggingface.co/rahman777/facebook-mms-tts-tur-onnx/resolve/c4667d5c294fd1d171bdf01fb8f9a1e6983d7e93/mms-tts-tur-onnx/model.onnx'
// Bütünlük doğrulaması (yalnızca varsayılan model için).
export const TTS_MODEL_SHA256 = process.env.NEXT_PUBLIC_TTS_MODEL_URL ? '' : '3ccd3b413bd8385e8f959687393a8ebfa01e018c022979e2a28681dd88bb4760'
export const TTS_MODEL_BYTES = 114205043
export const TTS_CACHE_NAME = 'edulang-tts-v1'
export const TTS_ORT_PATH = '/vendor/ort/'
export const TTS_SAMPLE_RATE = 16000

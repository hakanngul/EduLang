# Ahenk Cep (dev-only /tts-demo)

Kadın sesi; EMA Lightning'in ince ayarı. Model: `ozgurguler/ahenk-cep-tr` (ağırlıklar CC BY 4.0, kod Apache-2.0).
Atıf: "Ahenk Cep, Ahenk (https://github.com/ozguradmin/ahenk-turkish-tts), CC BY 4.0". Ses yapay zekâ ile üretilmiştir.

Dört ONNX grafiği (text, cond, step, decoder; fp32, ~34 MB) çalışma anında Hugging Face'ten (sabit commit) indirilir,
sha256 doğrulanır, repoya girmez. EMA'daki 3 grafikli düzenden farklıdır; Euler + classifier-free guidance döngüsü JS'tedir.

- `engine.js`, `randn.js`, `front.js`, `manifest.json`: ozguradmin/ahenk-turkish-tts tarayıcı demosundan (Apache-2.0).
- `trnorm/`: `@ozgurguler/trnorm` 0.1.3 kaynakları (Apache-2.0, LICENSE içinde); modelin eğitildiği metin ön yüzü.
- `ahenk.ts`: oturum kurulumu ve `ahenkSynth`.

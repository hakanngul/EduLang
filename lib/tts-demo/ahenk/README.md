# Ahenk Cep (dev-only /tts-demo)

Kadın sesi; EMA Lightning'in ince ayarı. Model: `ozgurguler/ahenk-cep-tr` (ağırlıklar CC BY 4.0, kod Apache-2.0).
Atıf: "Ahenk Cep, Ahenk (https://github.com/ozguradmin/ahenk-turkish-tts), CC BY 4.0". Ses yapay zekâ ile üretilmiştir.

Dört ONNX grafiği (text, cond, step, decoder) çalışma anında Hugging Face'ten (sabit commit) indirilir,
sha256 doğrulanır, repoya girmez. WebGPU'da f16 varyantı (~17 MB) kullanılır; WASM'ta fp32 (~33 MB).
WebGPU çalışmazsa otomatik WASM'a düşülür. EMA'daki 3 grafikli düzenden farklıdır; Euler + classifier-free guidance döngüsü JS'tedir.
`/tts-demo` sayfası COOP/COEP ile cross-origin isolated çalışır; böylece WASM yedeği de çok iş parçacıklıdır.
LAN'dan (http) testte Cache API olmadığından model dosyaları IndexedDB'de saklanır (`../idb-cache.ts`).

- `engine.js`, `randn.js`, `front.js`, `manifest.json`: ozguradmin/ahenk-turkish-tts tarayıcı demosundan (Apache-2.0).
- `trnorm/`: `@ozgurguler/trnorm` 0.1.3 kaynakları (Apache-2.0, LICENSE içinde); modelin eğitildiği metin ön yüzü.
- `ahenk.ts`: oturum kurulumu ve `ahenkSynth`.

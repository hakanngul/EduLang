# EMA Lightning (üretim hoparlörü + /tts-demo)

Tarayıcı portu: `canberkkkkkk/ema-lightning` (Apache-2.0) için `mrfakename/ema-lightning-webgpu` Space'indeki
ONNX dışa aktarımı (`text.onnx`, `sound.onnx`, `decoder.onnx`, sabit sürüm) kullanılır. Ağırlıklar çalışma anında
Hugging Face'ten indirilir (repoya girmez). Metin normalleştirici `normalizer-tr` (Apache-2.0, v0.7.0) WebAssembly'dir;
`public/tts/normalizer-tr.wasm` bu klasördeki `normalizer-wasm/` kaynağından derlendi:

    cd lib/tts/ema/normalizer-wasm
    rustup target add wasm32-unknown-unknown
    cargo build --release --target wasm32-unknown-unknown
    cp target/wasm32-unknown-unknown/release/nwasm.wasm ../../../../public/tts/normalizer-tr.wasm

`ema.ts`, Space'teki `worker.js` ve `ema_lightning/frontend.py` / `chunker.py` mantığının TypeScript uyarlamasıdır.

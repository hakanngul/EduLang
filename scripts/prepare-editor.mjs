import { cp, mkdir, readFile, writeFile } from 'node:fs/promises'

const target = 'public/vendor/monaco'
await mkdir('public/vendor', { recursive: true })
await cp('node_modules/monaco-editor/min', target, { recursive: true })
// Monaco 0.55.1 adds an extra .js to both the AMD filename and module ID.
const locale = await readFile(`${target}/vs/nls.messages.tr.js.js`, 'utf8')
await writeFile(`${target}/vs/nls.messages.tr.js`, locale.replace('define("vs/nls.messages.tr.js"', 'define("vs/nls.messages.tr"'))

// Yerel Türkçe TTS (Hoparlör) için onnxruntime-web çalışma dosyaları.
const ortTarget = 'public/vendor/ort'
await mkdir(ortTarget, { recursive: true })
for (const f of ['ort.webgpu.min.mjs', 'ort-wasm-simd-threaded.asyncify.mjs', 'ort-wasm-simd-threaded.asyncify.wasm', 'ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.wasm']) {
  await cp(`node_modules/onnxruntime-web/dist/${f}`, `${ortTarget}/${f}`)
}

// Ahenk Cep (kadın sesi, EMA Lightning ince ayarı) için tarayıcı çıkarımı. Yalnızca /tts-demo kullanır.
// Model: ozgurguler/ahenk-cep-tr (ağırlıklar CC BY 4.0, kod Apache-2.0). Dört ONNX grafiği: text, cond, step, decoder;
// Euler + classifier-free guidance döngüsü JavaScript'te (engine.js). Ön yüz: trnorm (Apache-2.0) + front.js.
// engine.js, randn.js, front.js ve trnorm/ ozguradmin/ahenk-turkish-tts ve ozguradmin/trnorm-js deposundan alınmıştır.
import type { InferenceSession } from 'onnxruntime-web'
import manifest from './manifest.json'
import { CepEngine, variantFiles } from './engine.js'
import { prepare } from './front.js'

export const AHENK_REV = 'f8782a9b237fee68587ce91ba802dfbb2f1513bb' // HF model commit'i (sabit)
const BASE = `https://huggingface.co/ozgurguler/ahenk-cep-tr/resolve/${AHENK_REV}/onnx/`
export const AHENK_FILES: { graph: 'text' | 'cond' | 'step' | 'decoder'; url: string; bytes: number; sha256: string }[] =
 (variantFiles(manifest, 'fp32') as { graph: 'text' | 'cond' | 'step' | 'decoder'; file: string; bytes: number; sha256: string }[]).map(f => ({ graph: f.graph, url: BASE + f.file, bytes: f.bytes, sha256: f.sha256 }))
export const AHENK_SAMPLE_RATE: number = manifest.sample_rate

type OrtModule = typeof import('onnxruntime-web')
export type AhenkRuntime = { engine: { say(text: string, o?: { style?: string; steps?: number; cfg?: number; speed?: number; seed?: number }): Promise<{ audio: Float32Array; sampleRate: number }> } }

export async function createAhenk(ort: OrtModule, models: Record<'text' | 'cond' | 'step' | 'decoder', Uint8Array>): Promise<AhenkRuntime> {
 const opt = { executionProviders: ['wasm' as const], graphOptimizationLevel: 'all' as const }
 const sessions: Record<string, InferenceSession> = {}
 for (const g of ['text', 'cond', 'step', 'decoder'] as const) sessions[g] = await ort.InferenceSession.create(models[g], opt)
 return { engine: new CepEngine(ort, sessions, manifest, (text: string, speed: number) => prepare(text, speed, manifest.vocab)) }
}

export async function ahenkSynth(rt: AhenkRuntime, text: string, seed = 0, speed = 1): Promise<Float32Array> {
 const { audio } = await rt.engine.say(text, { style: 'neutral', speed, seed })
 return audio
}

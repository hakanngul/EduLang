import { runnerEndpoint } from '@/lib/runner-endpoint'

/**
 * Kod çalıştırma sağlayıcıları. Karar sunucuda verilir: gizli testler ve beklenen değerler
 * istemciye gitmez, sağlayıcıya yalnızca birleştirilmiş kaynak kod gider.
 *
 *  - rust   : varsayılan Rust Playground (play.rust-lang.org). `EXECUTOR_RUST=runner` Docker çalıştırıcısını seçer.
 *             `profile: 'async'` (Axum dersleri) Playground'da axum crate'i olmadığı için her zaman çalıştırıcıya gider.
 *  - python : varsayılan Wandbox (wandbox.org, CPython 3.14). `EXECUTOR_PYTHON=runner` Docker çalıştırıcısını seçer.
 *  - dart   : çevrimiçi karşılığı yok; her zaman Docker çalıştırıcısı.
 * Çalıştırıcı seçilip RUNNER_URL/RUNNER_TOKEN yoksa istek "kullanılamıyor" döner.
 */
export type ExecResult = { ok: boolean; output: string; diagnostics: string; unavailable?: boolean }
export type ExecLanguage = 'rust' | 'python' | 'dart'

const LIMIT = 32000
const clip = (value: unknown) => (typeof value === 'string' ? value.slice(0, LIMIT) : '')
const unavailable = (diagnostics: string): ExecResult => ({ ok: false, output: '', diagnostics, unavailable: true })
const label: Record<ExecLanguage, string> = { rust: 'Rust', python: 'Python', dart: 'Dart' }

export function executorFor(language: ExecLanguage, profile?: string): 'online' | 'runner' {
  if (language === 'dart') return 'runner'
  if (language === 'rust' && profile === 'async') return 'runner'
  const choice = process.env[language === 'rust' ? 'EXECUTOR_RUST' : 'EXECUTOR_PYTHON']
  return choice === 'runner' ? 'runner' : 'online'
}

export async function execute(language: ExecLanguage, source: string, profile?: string): Promise<ExecResult> {
  if (executorFor(language, profile) === 'online') return language === 'rust' ? rustPlayground(source) : wandboxPython(source)
  return dockerRunner(language, source, profile)
}

async function dockerRunner(language: ExecLanguage, source: string, profile?: string): Promise<ExecResult> {
  const body = JSON.stringify({ code: source, profile: language === 'rust' ? profile : language })
  try {
    const response = await fetch(runnerEndpoint(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.RUNNER_TOKEN}` },
      body,
      signal: AbortSignal.timeout(17000),
    })
    if (response.status === 429) return unavailable('Çalıştırıcı yoğun. Tekrar dene.')
    if (!response.ok) return unavailable(`${label[language]} çalıştırıcısına ulaşılamadı.`)
    const data = (await response.json()) as ExecResult
    return { ok: !!data.ok, output: data.output ?? '', diagnostics: data.diagnostics ?? '' }
  } catch {
    return unavailable(`${label[language]} çalıştırıcısına ulaşılamadı.`)
  }
}

// --- Rust Playground ---------------------------------------------------------------------------
// POST https://play.rust-lang.org/execute (JSON). Başarıda 200 {success,exitDetail,stdout,stderr}.
// 10 sn'lik toplam süre dolunca 500 {"error":"...deadline has elapsed"} döner.
const cargoNoise = /^\s*(Compiling|Finished|Running|Blocking|Downloaded|Updating)\b.*$/
export async function rustPlayground(source: string): Promise<ExecResult> {
  let response: Response
  try {
    response = await fetch(process.env.RUST_PLAYGROUND_URL || 'https://play.rust-lang.org/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel: 'stable', mode: 'debug', edition: '2024', crateType: 'bin', tests: false, backtrace: false, code: source }),
      signal: AbortSignal.timeout(18000),
      cache: 'no-store',
    })
  } catch {
    return unavailable('Rust çalıştırıcısına ulaşılamadı.')
  }
  let data: { success?: boolean; stdout?: string; stderr?: string; error?: string } | null = null
  try { data = await response.json() } catch { /* aşağıda ele alınır */ }
  if (!data) return unavailable('Rust çalıştırıcısı şu anda yanıt vermiyor.')
  if (typeof data.error === 'string') {
    if (/timed out|deadline/i.test(data.error)) return { ok: false, output: '', diagnostics: 'Süre sınırı aşıldı.' }
    return unavailable('Rust çalıştırıcısı şu anda yanıt vermiyor.')
  }
  if (!response.ok || typeof data.success !== 'boolean') return unavailable('Rust çalıştırıcısı şu anda yanıt vermiyor.')
  const diagnostics = clip(data.stderr).replace(/\r\n/g, '\n').split('\n')
    .filter(line => !cargoNoise.test(line)).join('\n').replace(/src\/main\.rs/g, 'main.rs').trim()
  return { ok: data.success, output: clip(data.stdout), diagnostics }
}

// --- Wandbox (Python) --------------------------------------------------------------------------
// POST https://wandbox.org/api/compile.json {compiler,code,save:false}. Yanıt: {status,signal,program_output,program_error,...}
let cachedCompiler: { name: string; at: number } | undefined
const wandboxBase = () => process.env.WANDBOX_URL || 'https://wandbox.org'

async function pythonCompiler(): Promise<string> {
  if (process.env.WANDBOX_PYTHON_COMPILER) return process.env.WANDBOX_PYTHON_COMPILER
  if (cachedCompiler && Date.now() - cachedCompiler.at < 3600_000) return cachedCompiler.name
  const fallback = cachedCompiler?.name ?? 'cpython-3.14.10'
  try {
    const response = await fetch(`${wandboxBase()}/api/list.json`, { signal: AbortSignal.timeout(8000), cache: 'no-store' })
    const list = (await response.json()) as { name: string; language: string }[]
    const versions = list.filter(item => item.language === 'Python' && /^cpython-3\.14\.\d+$/.test(item.name))
      .sort((a, b) => Number(b.name.split('.').pop()) - Number(a.name.split('.').pop()))
    cachedCompiler = { name: versions[0]?.name ?? fallback, at: Date.now() }
  } catch {
    cachedCompiler = { name: fallback, at: Date.now() - 3000_000 } // 10 dk sonra yeniden dene
  }
  return cachedCompiler.name
}

export async function wandboxPython(source: string): Promise<ExecResult> {
  let response: Response
  try {
    response = await fetch(`${wandboxBase()}/api/compile.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ compiler: await pythonCompiler(), code: source, save: false }),
      signal: AbortSignal.timeout(18000),
      cache: 'no-store',
    })
  } catch {
    return unavailable('Python çalıştırıcısına ulaşılamadı.')
  }
  if (!response.ok) return unavailable('Python çalıştırıcısı şu anda yanıt vermiyor.')
  let data: { status?: string; signal?: string; program_output?: string; program_error?: string; compiler_error?: string } | null = null
  try { data = await response.json() } catch { /* aşağıda ele alınır */ }
  if (!data || typeof data.status !== 'string') return unavailable('Python çalıştırıcısı şu anda yanıt vermiyor.')
  const killed = !!data.signal
  const diagnostics = [clip(data.compiler_error), clip(data.program_error)].filter(Boolean).join('\n')
    .replace(/(["'/])(?:[^"'\s]*\/)?prog\.py/g, '$1main.py')
  return { ok: data.status === '0' && !killed, output: clip(data.program_output), diagnostics: killed ? 'Süre sınırı aşıldı.' : diagnostics }
}

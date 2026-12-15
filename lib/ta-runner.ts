// Kullanıcı kodunu izole biçimde çalıştırır.
// Katmanlar: (1) sandbox="allow-scripts" iframe (opak origin: çerez/depolama/aynı-origin erişimi yok),
// (2) iframe içinde CSP ile ağ kapalı (connect-src 'none'), (3) kod bir Web Worker'da koşar,
// (4) ana sayfa vakaya özel zaman aşımı uygular: süre dolarsa iframe yok edilir ve Worker sonlanır.
import type { TaCheck } from './ta-playground'

export type CaseResult = {
  status: 'pass' | 'fail' | 'timeout' | 'error'
  got?: string
  expected?: string
  message?: string
  logs: string[]
}

const WORKER_SOURCE = `
const fmt = (v) => { if (typeof v === 'string') return v; try { const s = JSON.stringify(v); return s === undefined ? String(v) : s } catch { return String(v) } }
self.onmessage = async (e) => {
  const { js, calls, start } = e.data
  for (let i = start; i < calls.length; i++) {
    const logs = []
    const log = (...a) => { if (logs.length < 50) logs.push(a.map(fmt).join(' ').slice(0, 500)) }
    const con = { log, info: log, warn: log, error: log, debug: log }
    let out
    try {
      const fn = new Function('exports', 'module', 'console', js + '\\nreturn (async () => (' + calls[i] + '))()')
      const got = await fn({}, { exports: {} }, con)
      out = { i, threw: false, got: String(JSON.stringify(got)) }
    } catch (err) {
      out = { i, threw: true, name: String(err && err.name || 'Error'), message: String(err && err.message || err).slice(0, 500) }
    }
    out.logs = logs
    self.postMessage(out)
  }
  self.postMessage({ done: true })
}`

const FRAME_HTML = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; worker-src blob:"><script>
const src = ${JSON.stringify(WORKER_SOURCE)}
const w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })))
w.onmessage = (m) => parent.postMessage(m.data, '*')
addEventListener('message', (e) => { if (e.source === parent) w.postMessage(e.data) })
parent.postMessage({ ready: true }, '*')
</script>`

const STARTUP_MS = 5000

function evaluate(check: TaCheck, d: { threw: boolean; got?: string; name?: string; message?: string; logs?: string[] }): CaseResult {
  const logs = d.logs ?? []
  const expected = check.throws ? 'hata fırlatmalı' : String(JSON.stringify(check.expected))
  if (check.throws) {
    // ReferenceError/SyntaxError çoğunlukla "fonksiyon yok / kod bozuk" demektir, gerçek bir doğrulama sayılmaz.
    const real = d.threw && d.name !== 'ReferenceError' && d.name !== 'SyntaxError'
    return real ? { status: 'pass', expected, got: `${d.name}: ${d.message}`, logs } : { status: 'fail', expected, got: d.threw ? `${d.name}: ${d.message}` : `değer döndü: ${d.got}`, logs }
  }
  if (d.threw) return { status: 'error', expected, message: `${d.name}: ${d.message}`, logs }
  return d.got === expected ? { status: 'pass', expected, got: d.got, logs } : { status: 'fail', expected, got: d.got, logs }
}

export async function runChecks(js: string, checks: TaCheck[], onResult: (index: number, result: CaseResult) => void, caseTimeoutMs = 2000) {
  let next = 0
  let consecutiveTimeouts = 0
  while (next < checks.length) {
    const iframe = document.createElement('iframe')
    iframe.setAttribute('sandbox', 'allow-scripts')
    iframe.setAttribute('aria-hidden', 'true')
    iframe.tabIndex = -1
    iframe.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden'
    iframe.srcdoc = FRAME_HTML
    let timer: ReturnType<typeof setTimeout> | undefined
    const outcome = await new Promise<'done' | 'timeout' | 'startup'>((resolve) => {
      let started = false
      const arm = (ms: number, kind: 'timeout' | 'startup') => { clearTimeout(timer); timer = setTimeout(() => resolve(kind), ms) }
      const onMessage = (ev: MessageEvent) => {
        if (ev.source !== iframe.contentWindow) return
        const d = ev.data
        if (d?.ready) {
          started = true
          iframe.contentWindow?.postMessage({ js, calls: checks.map((c) => c.call), start: next }, '*')
          arm(caseTimeoutMs, 'timeout')
        } else if (d?.done) resolve('done')
        else if (started && typeof d?.i === 'number') {
          consecutiveTimeouts = 0
          onResult(d.i, evaluate(checks[d.i], d))
          next = d.i + 1
          arm(caseTimeoutMs, 'timeout')
        }
      }
      window.addEventListener('message', onMessage)
      arm(STARTUP_MS, 'startup')
      document.body.appendChild(iframe)
      ;(iframe as unknown as { _off: () => void })._off = () => window.removeEventListener('message', onMessage)
    })
    clearTimeout(timer)
    ;(iframe as unknown as { _off: () => void })._off()
    iframe.remove() // Worker'ı da sonlandırır (sonsuz döngü koruması).
    if (outcome === 'done') break
    if (outcome === 'startup') {
      for (; next < checks.length; next++) onResult(next, { status: 'error', message: 'Çalıştırıcı başlatılamadı.', logs: [] })
      break
    }
    consecutiveTimeouts++
    const message = `${caseTimeoutMs / 1000} sn içinde bitmedi (sonsuz döngü olabilir).`
    // Art arda iki zaman aşımında (ör. üst düzey sonsuz döngü) kalan vakalar da atlanır.
    const last = consecutiveTimeouts >= 2 ? checks.length : next + 1
    for (; next < last; next++) onResult(next, { status: 'timeout', message, logs: [] })
  }
}

// Python ders testleri için tek harness: API rotası ve müfredat kontrol betiği aynı kodu kullanır.
// Beklenen değerler Python kaynağına konmaz; yalnız sunucu tarafında karşılaştırılır.
import { randomBytes } from 'node:crypto'

export const maxCases = 8

export function newMarker() {
  return `EDULANG_${randomBytes(12).toString('hex')}`
}

const b64 = value => Buffer.from(value, 'utf8').toString('base64')

/** Test paketi: {mode:'function',cases:[{call,expected?,throws?}]} veya {mode:'stdout',cases:[{stdin?,expected}]} */
export function validSuite(suite) {
  if (!suite || typeof suite !== 'object') return false
  if (!['function', 'stdout'].includes(suite.mode)) return false
  if (!Array.isArray(suite.cases) || !suite.cases.length || suite.cases.length > maxCases) return false
  return suite.cases.every(item => suite.mode === 'function'
    ? typeof item.call === 'string' && (typeof item.expected === 'string' || typeof item.throws === 'string')
    : typeof item.expected === 'string' && (item.stdin === undefined || typeof item.stdin === 'string'))
}

export function buildHarness(code, suite, marker) {
  const publicCases = suite.cases.map(item => suite.mode === 'function' ? { call: item.call } : { stdin: item.stdin ?? '' })
  return `import sys, io, json, base64, contextlib
_out = sys.stdout
_mark = ${JSON.stringify(marker)}
_src = base64.b64decode(${JSON.stringify(b64(code))}).decode('utf-8')
_cases = json.loads(base64.b64decode(${JSON.stringify(b64(JSON.stringify(publicCases)))}).decode('utf-8'))

def _emit(i, **data):
    _out.write(_mark + ':' + str(i) + ':' + json.dumps(data) + '\\n')
    _out.flush()

${suite.mode === 'function' ? `try:
    _ns = {'__name__': 'ogrenci'}
    exec(compile(_src, 'main.py', 'exec'), _ns)
except BaseException as _e:
    _emit(-1, e=type(_e).__name__, m=str(_e)[:300])
    raise SystemExit(0)
for _i, _c in enumerate(_cases):
    try:
        _emit(_i, v=repr(eval(_c['call'], _ns)))
    except BaseException as _e:
        _emit(_i, e=type(_e).__name__, m=str(_e)[:300])
` : `for _i, _c in enumerate(_cases):
    _buf = io.StringIO()
    sys.stdin = io.StringIO(_c.get('stdin', ''))
    try:
        with contextlib.redirect_stdout(_buf):
            exec(compile(_src, 'main.py', 'exec'), {'__name__': '__main__'})
        _emit(_i, v=_buf.getvalue())
    except SystemExit:
        _emit(_i, v=_buf.getvalue())
    except BaseException as _e:
        _emit(_i, e=type(_e).__name__, m=str(_e)[:300], v=_buf.getvalue())
`}`
}

const normalize = text => text.replace(/\r\n/g, '\n').replace(/[ \t]+$/gm, '').trimEnd()

/** Çalıştırıcı çıktısından vaka sonuçlarını ayrıştırır ve sunucudaki beklentilerle karşılaştırır. */
export function judge(output, suite, marker) {
  const results = new Map()
  for (const line of output.replace(/\r\n/g, '\n').split('\n')) {
    if (!line.startsWith(`${marker}:`)) continue
    const rest = line.slice(marker.length + 1)
    const split = rest.indexOf(':')
    if (split < 0) continue
    try { results.set(Number(rest.slice(0, split)), JSON.parse(rest.slice(split + 1))) } catch { /* bozuk satır yok sayılır */ }
  }
  const setup = results.get(-1)
  const failures = []
  let passed = 0
  suite.cases.forEach((item, index) => {
    const got = results.get(index)
    let ok = false
    let note = ''
    if (setup) note = `${setup.e}: ${setup.m || ''}`.trim()
    else if (!got) note = 'sonuç alınamadı'
    else if (suite.mode === 'function') {
      if (item.throws) { ok = got.e === item.throws; note = got.e ? got.e : `hata beklenirken ${got.v} döndü` }
      else { ok = !got.e && got.v === item.expected; note = got.e ? `${got.e}: ${got.m || ''}`.trim() : `${got.v} döndü` }
    } else {
      ok = !got.e && normalize(got.v ?? '') === normalize(item.expected)
      note = got.e ? `${got.e}: ${got.m || ''}`.trim() : 'çıktı beklenenle eşleşmedi'
    }
    if (ok) passed++
    else failures.push({ index, call: suite.mode === 'function' ? item.call : `girdi ${index + 1}`, note })
  })
  return { passed, total: suite.cases.length, failures, allPassed: passed === suite.cases.length }
}

/** Harness satırlarını kullanıcıya görünen çıktı/diagnostik metninden ayıklar. */
export function stripMarkers(text, marker) {
  return text.split('\n').filter(line => !line.startsWith(`${marker}:`)).join('\n')
}

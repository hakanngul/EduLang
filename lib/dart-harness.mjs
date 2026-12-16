// Dart ders testleri için tek harness: API rotası ve müfredat kontrol betiği aynı kodu kullanır.
// Beklenen değerler Dart kaynağına konmaz; yalnız sunucu tarafında karşılaştırılır.
// Fonksiyon modu: öğrencinin kodu `main` içermez; harness her vaka için `call` ifadesini çalıştırır
// ve sonucun `toString()` değerini işaretli satır olarak basar. Stdout modu: kod olduğu gibi çalışır.
import { randomBytes } from 'node:crypto'

export const maxCases = 8

export function newMarker() {
  return `EDULANG_${randomBytes(12).toString('hex')}`
}

/** Test paketi: {mode:'function',cases:[{call,expected?,throws?}]} veya {mode:'stdout',cases:[{expected}]} */
export function validSuite(suite) {
  if (!suite || typeof suite !== 'object') return false
  if (!['function', 'stdout'].includes(suite.mode)) return false
  if (!Array.isArray(suite.cases) || !suite.cases.length || suite.cases.length > maxCases) return false
  if (suite.mode === 'stdout') return suite.cases.length === 1 && typeof suite.cases[0].expected === 'string'
  return suite.cases.every(item => typeof item.call === 'string' && item.call.length < 400 && (typeof item.expected === 'string' || typeof item.throws === 'string'))
}

/** Öğrenci kodunu çalıştırılabilir tek dosyaya çevirir. */
export function buildHarness(code, suite, marker) {
  if (suite.mode === 'stdout') return code
  const cases = suite.cases.map((item, i) => `  try {
    final r = await (${item.call});
    _emit(${i}, {'v': '$r'});
  } catch (e) {
    _emit(${i}, {'e': e.runtimeType.toString(), 'm': e.toString().split('\\n').first});
  }`).join('\n')
  // İçe aktarma, öğrencinin ilk satırıyla aynı satırda kalır: hata satır numaraları kaymaz.
  return `import 'dart:convert' as _edu; ${code}

void _emit(int i, Map<String, String> data) => print('${marker}:\$i:' + _edu.jsonEncode(data));

Future<void> main() async {
${cases}
}
`
}

const normalize = text => text.replace(/\r\n/g, '\n').replace(/[ \t]+$/gm, '').trimEnd()

/** Çalıştırıcı çıktısını sunucudaki beklentilerle karşılaştırır. */
export function judge(output, suite, marker) {
  if (suite.mode === 'stdout') {
    const ok = normalize(output) === normalize(suite.cases[0].expected)
    return { passed: ok ? 1 : 0, total: 1, failures: ok ? [] : [{ index: 0, call: 'çıktı', note: 'çıktı beklenenle eşleşmedi' }], allPassed: ok }
  }
  const results = new Map()
  for (const line of output.replace(/\r\n/g, '\n').split('\n')) {
    if (!line.startsWith(`${marker}:`)) continue
    const rest = line.slice(marker.length + 1)
    const split = rest.indexOf(':')
    if (split < 0) continue
    try { results.set(Number(rest.slice(0, split)), JSON.parse(rest.slice(split + 1))) } catch { /* bozuk satır yok sayılır */ }
  }
  const failures = []
  let passed = 0
  suite.cases.forEach((item, index) => {
    const got = results.get(index)
    let ok = false
    let note = ''
    if (!got) note = 'sonuç alınamadı'
    else if (item.throws) { ok = got.e === item.throws; note = got.e ? got.e : `hata beklenirken ${got.v} döndü` }
    else { ok = !got.e && got.v === item.expected; note = got.e ? `${got.e}: ${got.m || ''}`.trim() : `${got.v} döndü` }
    if (ok) passed++
    else failures.push({ index, call: item.call, note })
  })
  return { passed, total: suite.cases.length, failures, allPassed: passed === suite.cases.length }
}

/** Harness satırlarını kullanıcıya görünen çıktı/diagnostik metninden ayıklar. */
export function stripMarkers(text, marker) {
  return text.split('\n').filter(line => !line.startsWith(`${marker}:`)).join('\n')
}

// Test Otomasyonu Academy · Modül 13-16: hata ayıklama, kararlı testler, tarayıcı ve erişilebilirlik, CI ve test mimarisi.
import { r, pw, web, taLesson } from './ta-helpers.mjs';

export const advancedModules = [
  ['ta-hata-ayiklama', 'İleri · Hata ayıklama'],
  ['ta-kararlilik', 'İleri · Kararlı testler'],
  ['ta-tarayici', 'İleri · Tarayıcı ve erişilebilirlik'],
  ['ta-ci', 'İleri · CI ve test mimarisi'],
];

const trace = pw('Trace Viewer', 'trace-viewer');
const traceIntro = pw('Trace Viewer (intro)', 'trace-viewer-intro');
const debug = pw('Debugging Tests', 'debug');
const config = pw('Test configuration', 'test-configuration');
const use = pw('Test use options', 'test-use-options');
const retries = pw('Test retries', 'test-retries');
const parallel = pw('Parallelism', 'test-parallel');
const bestPractices = pw('Best Practices', 'best-practices');
const assertions = pw('Assertions', 'test-assertions');
const projects = pw('Test projects', 'test-projects');
const emulation = pw('Emulation', 'emulation');
const a11y = pw('Accessibility testing', 'accessibility-testing');
const snapshots = pw('Visual comparisons', 'test-snapshots');
const ci = pw('Continuous Integration', 'ci');
const ciIntro = pw('Setting up CI', 'ci-intro');
const sharding = pw('Sharding', 'test-sharding');
const wcag = web('WCAG 2.1 · Contrast (Minimum)', 'https://www.w3.org/TR/WCAG21/#contrast-minimum');
const flaky = web('Test Flakiness (Google Testing Blog)', 'https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html');

export const advancedLessons = [
  // ───────────── Modül 13 · Hata ayıklama ─────────────
  taLesson('ta-hata-ayiklama', 'ta-debug-trace', 'Trace Viewer ile başarısızlığı incele',
    'Trace modlarını bil; başarısız testi adım adım geri oynat.',
    `Trace, bir testin tüm çalışmasını kaydeden bir arşivdir: her eylemin öncesi ve sonrası DOM anlık görüntüsü, ağ istekleri, konsol mesajları ve kaynak kodu satırı. Trace Viewer’da testi adım adım geri sararak başarısızlığın neden olduğunu gözünle görürsün; “makinemde çalışıyor” tartışmasını bitirir.\n\nuse içindeki trace seçeneği ne zaman kaydedileceğini belirler. 'on' her testi kaydeder ve disk yükünü büyütür. 'retain-on-failure' her testi kaydeder ama yalnızca başarısızlarda saklar. 'on-first-retry' ilk yeniden denemede kaydeder; CI için çoğunlukla en dengeli seçimdir çünkü ilk koşuyu yavaşlatmaz ama flaky bir testin yeniden denemesini yakalar. 'off' hiç kaydetmez.\n\nTrace dosyası npx playwright show-trace trace.zip komutuyla veya trace.playwright.dev üzerinden açılır. HTML raporunda başarısız testin yanında doğrudan bağlantı vardır. Trace sırlar içerebileceği için dışarıyla paylaşmadan önce içeriğine bak.`,
    ['Trace modlarının farkını açıkla', 'CI için uygun trace politikasını seç'],
    {
      exercise: 'traceSaklansin fonksiyonu trace modu ve test sonucunu alıp trace dosyasının saklanıp saklanmayacağını döndürsün. "on": her zaman true. "off": her zaman false. "retain-on-failure": test başarısızsa true. "on-first-retry": yalnızca ilk yeniden deneme koşusunda (denemeNo === 1) true. Bilinmeyen modda hata fırlat. denemeNo ilk koşuda 0’dır.',
      starter: r`type Mod = 'off' | 'on' | 'retain-on-failure' | 'on-first-retry';

interface Sonuc {
  basarisiz: boolean;
  denemeNo: number;
}

export function traceSaklansin(mod: Mod, sonuc: Sonuc): boolean {
  return false;
}
`,
      hints: ['Her mod için bir case yaz; default dalında hata fırlat.', 'on-first-retry koşulunu sonuc.denemeNo === 1 ile ifade et.'],
      solutionText: 'switch ve default’ta hata, yeni bir mod eklendiğinde ele alınmayı unutulmasını önler. on-first-retry yalnızca denemeNo 1’de sakladığı için ilk (0) koşu ve ikinci yeniden deneme dışarıda kalır.',
      solutionCode: r`type Mod = 'off' | 'on' | 'retain-on-failure' | 'on-first-retry';

interface Sonuc {
  basarisiz: boolean;
  denemeNo: number;
}

export function traceSaklansin(mod: Mod, sonuc: Sonuc): boolean {
  switch (mod) {
    case 'on':
      return true;
    case 'off':
      return false;
    case 'retain-on-failure':
      return sonuc.basarisiz;
    case 'on-first-retry':
      return sonuc.denemeNo === 1;
    default:
      throw new Error('Bilinmeyen trace modu: ' + String(mod));
  }
}
`,
      example: r`// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  retries: process.env.CI ? 2 : 0,
  use: {
    trace: 'on-first-retry',
  },
});

// Başarısız testin trace dosyasını aç
// npx playwright show-trace test-results/arama-iptal/trace.zip
`,
      checks: [
        { call: "traceSaklansin('on', { basarisiz: false, denemeNo: 0 })", expected: true },
        { call: "traceSaklansin('off', { basarisiz: true, denemeNo: 0 })", expected: false },
        { call: "traceSaklansin('retain-on-failure', { basarisiz: true, denemeNo: 0 })", expected: true },
        { call: "traceSaklansin('retain-on-failure', { basarisiz: false, denemeNo: 0 })", expected: false },
        { call: "traceSaklansin('on-first-retry', { basarisiz: true, denemeNo: 0 })", expected: false },
        { call: "traceSaklansin('on-first-retry', { basarisiz: false, denemeNo: 1 })", expected: true },
        { call: "traceSaklansin('on-first-retry', { basarisiz: true, denemeNo: 2 })", expected: false },
        { call: "traceSaklansin('x' as never, { basarisiz: true, denemeNo: 0 })", throws: true },
      ],
      sources: [trace, traceIntro],
    }),
  taLesson('ta-hata-ayiklama', 'ta-debug-artefakt', 'Screenshot, video ve artefakt politikası',
    'Ortama göre artefakt toplama ayarlarını seç; maliyeti hesaba kat.',
    `Trace dışında iki artefakt daha vardır: ekran görüntüsü ve video. screenshot seçeneği 'off', 'on', 'only-on-failure' değerlerini alır; video ise 'off', 'on', 'retain-on-failure', 'on-first-retry'. Ekran görüntüsü ucuzdur ve başarısızlıkta neredeyse her zaman değerlidir. Video belirgin biçimde daha pahalıdır: kayıt süreci testi yavaşlatır ve dosyalar disk ile aktarım maliyeti yaratır.\n\nBu yüzden politika ortama göre ayrılır. Yerelde geliştirici zaten tarayıcıyı görebilir veya UI modunu kullanabilir; video çoğunlukla gereksizdir. CI’da kimse ekranı izlemediği için başarısızlık sonrası yeniden üretme güçtür ve artefakt değer kazanır; ama her test için video saklamak yerine yalnızca başarısızlarda saklamak maliyeti düşürür.\n\nArtefaktların da yaşam süresi olmalıdır: CI’da birkaç günden fazla saklamak depolama maliyetini büyütür ve hassas veri birikimini artırır. Ayarı değiştirmeden önce ihtiyacını sor: hata ayıklamak için en az hangi kanıt yeterli?`,
    ['Ekran görüntüsü, video ve trace’in maliyet farkını açıkla', 'Yerel ve CI için ayrı artefakt politikası belirle'],
    {
      exercise: 'artefaktPolitikasi fonksiyonu ortama göre ayar nesnesi döndürsün. "yerel": screenshot "only-on-failure", video "off", trace "retain-on-failure". "ci": screenshot "only-on-failure", video "retain-on-failure", trace "on-first-retry". Bilinmeyen ortamda hata fırlat.',
      starter: r`interface Politika {
  screenshot: 'off' | 'on' | 'only-on-failure';
  video: 'off' | 'on' | 'retain-on-failure' | 'on-first-retry';
  trace: 'off' | 'on' | 'retain-on-failure' | 'on-first-retry';
}

export function artefaktPolitikasi(ortam: string): Politika {
  throw new Error('Alıştırmayı tamamla');
}
`,
      hints: ['İki ortamı bir Record<string, Politika> içinde tut.', 'Kayıt yoksa açık hata mesajıyla throw et.'],
      solutionText: 'Politikayı veri olarak tutmak, ortam başına ayarı tek yerde görünür kılar ve yeni bir ortamın (örneğin gece koşusu) eklenmesini kolaylaştırır.',
      solutionCode: r`interface Politika {
  screenshot: 'off' | 'on' | 'only-on-failure';
  video: 'off' | 'on' | 'retain-on-failure' | 'on-first-retry';
  trace: 'off' | 'on' | 'retain-on-failure' | 'on-first-retry';
}

const politikalar: Record<string, Politika> = {
  yerel: { screenshot: 'only-on-failure', video: 'off', trace: 'retain-on-failure' },
  ci: { screenshot: 'only-on-failure', video: 'retain-on-failure', trace: 'on-first-retry' },
};

export function artefaktPolitikasi(ortam: string): Politika {
  const politika = politikalar[ortam];
  if (!politika) throw new Error('Bilinmeyen ortam: ' + ortam);
  return politika;
}
`,
      example: r`import { defineConfig } from '@playwright/test';

const ci = !!process.env.CI;

export default defineConfig({
  use: {
    screenshot: 'only-on-failure',
    video: ci ? 'retain-on-failure' : 'off',
    trace: ci ? 'on-first-retry' : 'retain-on-failure',
  },
  // Çıktı klasörü her koşuda temizlenir; CI artefaktı birkaç gün saklanır
  outputDir: 'test-results',
});
`,
      checks: [
        { call: "artefaktPolitikasi('yerel')", expected: { screenshot: 'only-on-failure', video: 'off', trace: 'retain-on-failure' } },
        { call: "artefaktPolitikasi('ci')", expected: { screenshot: 'only-on-failure', video: 'retain-on-failure', trace: 'on-first-retry' } },
        { call: "artefaktPolitikasi('prod')", throws: true },
      ],
      sources: [use, debug],
    }),
  taLesson('ta-hata-ayiklama', 'ta-debug-okuma', 'Hata mesajını okuyup sebebini sınıflandır',
    'Locator, assertion, zaman aşımı ve tür hatalarını birbirinden ayır.',
    `Başarısız bir testte ilk iş hata mesajını dikkatle okumaktır; çoğu zaman cevap oradadır. Dört temel sınıf vardır. Strict mode violation, locator’ın birden çok elemente eşleştiğini söyler. Assertion hatası, “Expected” ve “Received” değerlerini gösterir ve uygulamanın beklenenden farklı davrandığını işaret eder. Zaman aşımı, “Timeout 5000ms exceeded” ve neyi beklediğini (“waiting for locator…”) söyler. TypeScript derleme hatası ise “error TS2322” gibi bir kodla gelir ve test hiç çalışmaz.\n\nSınıfı doğru belirlemek, doğru yere bakmanı sağlar. Locator hatası ise locator’ı daralt, assertion hatası ise uygulamayı veya beklentiyi gözden geçir, zaman aşımı ise neyin gelmediğini incele (ağ, durum, yanlış locator), tür hatası ise önce derleyiciyi memnun et. Aynı hata mesajında birden çok ipucu olabilir; en spesifik olanı seç.\n\nHer başarısızlığı otomatik olarak “flaky” ilan etme. Önce sınıfla, sonra trace ile ilerle; sebebini bulmadan eklenen retry veya zaman aşımı artışı sorunu gizler.`,
    ['Dört temel hata sınıfını ayırt et', 'Her sınıf için ilk bakılacak yeri bil'],
    {
      exercise: 'hataSinifla fonksiyonu bir hata mesajını sınıflandırsın. Öncelik sırası: "strict mode violation" içeriyorsa "locator"; /error TS\\d+/ eşleşirse "tur"; hem "Expected" hem "Received" içeriyorsa "assertion"; /Timeout \\d+ms exceeded/ eşleşirse "zaman-asimi"; hiçbiri değilse "bilinmiyor".',
      starter: r`type Sinif = 'locator' | 'tur' | 'assertion' | 'zaman-asimi' | 'bilinmiyor';

export function hataSinifla(mesaj: string): Sinif {
  return 'bilinmiyor';
}
`,
      hints: ['Kontrolleri verilen öncelik sırasıyla yaz; ilk eşleşmede dön.', 'Zaman aşımı mesajları assertion mesajlarının içinde de geçebilir, bu yüzden sıra önemlidir.'],
      solutionText: 'Öncelik sırası kasıtlıdır: bir assertion mesajı da “Timeout … exceeded” içerebilir, ama Expected/Received varsa asıl sorun beklenen değerdir. En spesifik işaret önce kontrol edilir.',
      solutionCode: r`type Sinif = 'locator' | 'tur' | 'assertion' | 'zaman-asimi' | 'bilinmiyor';

export function hataSinifla(mesaj: string): Sinif {
  if (mesaj.includes('strict mode violation')) return 'locator';
  if (/error TS\d+/.test(mesaj)) return 'tur';
  if (mesaj.includes('Expected') && mesaj.includes('Received')) return 'assertion';
  if (/Timeout \d+ms exceeded/.test(mesaj)) return 'zaman-asimi';
  return 'bilinmiyor';
}
`,
      example: r`Error: strict mode violation: getByRole('button', { name: 'Sil' }) resolved to 2 elements
  → locator’ı daralt: önce satırı filter({ hasText }) ile seç

Error: expect(locator).toHaveText(expected)
  Expected: "Rezervasyon onaylandı"
  Received: "Kapasite dolu"
  → uygulama beklenenden farklı davrandı; veriyi ve akışı incele

Error: locator.click: Timeout 5000ms exceeded.
  waiting for getByRole('button', { name: 'Öde' })
  → buton hiç gelmedi; trace’te önceki adımların sonucuna bak
`,
      checks: [
        { call: "hataSinifla(\"strict mode violation: getByRole('button') resolved to 2 elements\")", expected: 'locator' },
        { call: "hataSinifla('steps/a.ts(3,5): error TS2322: Type string is not assignable')", expected: 'tur' },
        { call: "hataSinifla('expect(locator).toHaveText\\nExpected: a\\nReceived: b\\nTimeout 5000ms exceeded')", expected: 'assertion' },
        { call: "hataSinifla('locator.click: Timeout 5000ms exceeded.')", expected: 'zaman-asimi' },
        { call: "hataSinifla('ağ bağlantısı koptu')", expected: 'bilinmiyor' },
      ],
      sources: [debug, trace],
    }),

  // ───────────── Modül 14 · Kararlı testler ─────────────
  taLesson('ta-kararlilik', 'ta-kararli-yaris', 'Yarış koşulu: bekleme neden yetmez?',
    'Koşul gerçekleşene kadar kısa aralıklarla yeniden dene.',
    `Çoğu flaky test bir yarış koşuludur: test, uygulamanın işini bitirmesinden önce sonucu kontrol eder. Aynı kod hızlı makinede geçer, yavaşta kırılır. Sabit bekleme bu yarışı çözmez, yalnızca olasılığını azaltır; çözüm, beklenen durumun gerçekleştiğini anlayana kadar yeniden denemektir.\n\nPlaywright’ın web-first assertion’ları bunu kendiliğinden yapar. expect.poll ile, locator olmayan değerler (API sonucu, dosya içeriği) için de aynısını yaparsın: asıl kontrol fonksiyonunu yeniden çalıştırır, her denemeden sonra giderek uzayan aralıklarla bekler. Varsayılan aralıklar 100, 250, 500 ve 1000 ms’dir; son değer tekrarlanır.\n\nPolling’in bir sınırı olmalıdır. Koşul asla gerçekleşmezse test sonsuza kadar beklememeli, zaman aşımıyla anlaşılır bir hata vermelidir. Bu ders, kendi küçük poll fonksiyonunu yazarken bu iki ilkeyi (artan aralık, sınırlı deneme) uygulatır.`,
    ['Yarış koşulunun neden flaky test ürettiğini açıkla', 'Artan aralıklı, sınırlı deneme döngüsü yaz'],
    {
      exercise: 'bekleKosul fonksiyonu kontrol() fonksiyonunu en fazla deneme kez çağırsın. true dönerse hemen true döndür. false dönerse ve deneme hakkı kaldıysa bekle(ms) çağır; aralıklar sırayla 100, 250, 500, 1000 ve sonrasında hep 1000. Son denemeden sonra bekleme yapılmaz; hâlâ false ise false döndür.',
      starter: r`export async function bekleKosul(
  kontrol: () => Promise<boolean>,
  deneme: number,
  bekle: (ms: number) => Promise<void>,
): Promise<boolean> {
  return false;
}
`,
      hints: ['Aralıkları [100, 250, 500, 1000] dizisinde tut ve indeksi Math.min(i, 3) ile sınırla.', 'Son denemede bekleme çağrısını atla; döngüden çıkınca false döndür.'],
      solutionText: 'Aralığı dizi ve en büyük indeksle sınırlamak Playwright’ın varsayılanını taklit eder. Son denemeden sonra beklememek, başarısızlığı gereksiz yere geciktirmez.',
      solutionCode: r`export async function bekleKosul(
  kontrol: () => Promise<boolean>,
  deneme: number,
  bekle: (ms: number) => Promise<void>,
): Promise<boolean> {
  const araliklar = [100, 250, 500, 1000];
  for (let i = 0; i < deneme; i++) {
    if (await kontrol()) return true;
    if (i < deneme - 1) await bekle(araliklar[Math.min(i, araliklar.length - 1)]);
  }
  return false;
}
`,
      example: r`import { test, expect } from '@playwright/test';

test('sipariş durumu eninde sonunda tamamlanır', async ({ request }) => {
  // API sonucu bir koşula ulaşana kadar yeniden denenir
  await expect
    .poll(
      async () => {
        const yanit = await request.get('/api/rezervasyonlar/42');
        return (await yanit.json()).durum;
      },
      { intervals: [100, 250, 500, 1000], timeout: 10_000 },
    )
    .toBe('onaylandi');
});
`,
      checks: [
        { call: "(async () => { const log: number[] = []; let n = 0; const ok = await bekleKosul(async () => ++n === 3, 5, async (ms) => { log.push(ms); }); return [ok, log]; })()", expected: [true, [100, 250]] },
        { call: "(async () => { const log: number[] = []; const ok = await bekleKosul(async () => false, 6, async (ms) => { log.push(ms); }); return [ok, log]; })()", expected: [false, [100, 250, 500, 1000, 1000]] },
        { call: "(async () => { const log: number[] = []; const ok = await bekleKosul(async () => true, 3, async (ms) => { log.push(ms); }); return [ok, log]; })()", expected: [true, []] },
      ],
      sources: [assertions, actionabilityDoc()],
    }),
  taLesson('ta-kararlilik', 'ta-kararli-flaky', 'Flaky test teşhisi',
    'Tekrarlı koşuyla testin gerçekten kararsız olup olmadığını ölç.',
    `Flaky test, kodda veya testte hiçbir değişiklik yokken bazen geçen bazen kalan testtir. Güveni aşındırır: ekip kırmızı bir sonucu “muhtemelen flaky” diye görmezden gelmeye başlarsa, gerçek hatalar da kaçmaya başlar. Bu yüzden flaky testler hızla ölçülmeli ve çözülmelidir.\n\nTeşhisin ilk adımı tekrarlı çalıştırmaktır. npx playwright test tests/arama.spec.ts --repeat-each=20 aynı testi 20 kez koşar. Hep geçen test kararlıdır, hep kalan test kırıktır (deterministik hata, daha kolay bulunur), karışık sonuç veren flaky’dir. Paralel koşuda (--workers) ve tek işçide (--workers=1) ayrı ayrı dene; yalnızca paralelde kırılıyorsa neredeyse kesin veri çakışması veya paylaşılan durumdur.\n\nNedenleri sınırlıdır ve çoğu tanıdıktır: yarış koşulu, paylaşılan veri, gerçek saate bağımlılık, dış servis, sıralama varsayımı ve animasyon. Sebebi bulunmadan eklenen retry sorunu çözmez, saklar.`,
    ['--repeat-each ile tekrarlı koşu planla', 'Kararlı, kırık ve flaky ayrımını yap'],
    {
      exercise: 'flakyDurumu fonksiyonu bir testin tekrarlı koşu sonuçlarını (true = geçti) alıp { durum, oran } döndürsün. Hepsi true ise durum "kararli-gecer", hepsi false ise "kararli-kirik", karışıksa "flaky". oran, başarısız koşuların toplam koşuya oranıdır (iki ondalığa yuvarlanmış). Boş listede hata fırlat.',
      starter: r`interface Teshis {
  durum: 'kararli-gecer' | 'kararli-kirik' | 'flaky';
  oran: number;
}

export function flakyDurumu(sonuclar: boolean[]): Teshis {
  throw new Error('Alıştırmayı tamamla');
}
`,
      hints: ['Başarısız sayısını filter ile bul.', 'Oranı Math.round(x * 100) / 100 ile iki ondalığa yuvarla.'],
      solutionText: 'Oran, sorunun ciddiyetini sayısal olarak verir: %5 flaky ile %50 flaky aynı öncelikte değildir. Boş girdide hata vermek, hiç koşmadan “kararlı” demeyi engeller.',
      solutionCode: r`interface Teshis {
  durum: 'kararli-gecer' | 'kararli-kirik' | 'flaky';
  oran: number;
}

export function flakyDurumu(sonuclar: boolean[]): Teshis {
  if (sonuclar.length === 0) throw new Error('Koşu sonucu yok');
  const basarisiz = sonuclar.filter((s) => !s).length;
  const oran = Math.round((basarisiz / sonuclar.length) * 100) / 100;
  if (basarisiz === 0) return { durum: 'kararli-gecer', oran };
  if (basarisiz === sonuclar.length) return { durum: 'kararli-kirik', oran };
  return { durum: 'flaky', oran };
}
`,
      example: r`# Aynı testi 20 kez, tek işçide ve paralelde çalıştır
npx playwright test tests/rezervasyon.spec.ts --repeat-each=20 --workers=1
npx playwright test tests/rezervasyon.spec.ts --repeat-each=20 --workers=4

# Yalnızca ikincisi kırılıyorsa: paylaşılan veri veya kaynak çakışması şüphelisi
`,
      checks: [
        { call: 'flakyDurumu([true, true, true])', expected: { durum: 'kararli-gecer', oran: 0 } },
        { call: 'flakyDurumu([false, false])', expected: { durum: 'kararli-kirik', oran: 1 } },
        { call: 'flakyDurumu([true, false, true, true])', expected: { durum: 'flaky', oran: 0.25 } },
        { call: 'flakyDurumu([])', throws: true },
      ],
      sources: [retries, flaky],
    }),
  taLesson('ta-kararlilik', 'ta-kararli-retry', 'Retry: tedavi mi, maske mi?',
    'Yeniden denemeyi güvenlik ağı olarak kullan; flaky sonuçları raporla.',
    `retries seçeneği başarısız bir testi belirtilen sayıda yeniden dener. Playwright sonuçları üç sınıfa ayırır: ilk denemede geçen, tüm denemelerde kalan ve başta kalıp sonra geçen. Üçüncüsüne flaky denir ve raporda ayrı gösterilir. Retry, geçici altyapı sorunlarına karşı bir güvenlik ağıdır; flaky bir testi iyileştirmez.\n\nRetry’ın tehlikesi, CI’ı yeşil tutarak sorunu görünmez kılmasıdır. Test yarım saniyede geçiyorsa ve her gece üçüncü denemede yeşile dönüyorsa, aslında hiç düzelmemiş demektir. Bu yüzden flaky olarak işaretlenen testlerin sayısını izle ve rapora bak: yeşil bir koşu, flaky testsiz olduğu anlamına gelmez.\n\nİyi bir uygulama: CI’da 1 veya 2 retry kullan, yerelde sıfır. Flaky listesini düzenli gözden geçir, her biri için bir sahip ve düzeltme planı belirle. Retry sayısını yükselterek kararsızlığı çözmeye çalışma.`,
    ['Retry sonuçlarını üç sınıfa ayır', 'Flaky testleri yeşil koşunun içinde görünür kıl'],
    {
      exercise: 'retryRaporu fonksiyonu her test için deneme sonuçları listesini ("passed" | "failed") alıp { flaky, kirik } döndürsün. Son sonuç "passed" ve öncesinde en az bir "failed" varsa test flaky’dir. Son sonuç "failed" ise kırıktır. İlk denemede geçen testler hiçbirinde yer almaz. Her listede testler girdi sırasını korur.',
      starter: r`interface Test {
  ad: string;
  sonuclar: ('passed' | 'failed')[];
}

export function retryRaporu(testler: Test[]): { flaky: string[]; kirik: string[] } {
  return { flaky: [], kirik: [] };
}
`,
      hints: ['Son sonucu sonuclar[sonuclar.length - 1] ile oku.', 'Flaky için son sonuç passed ve sonuclar.length > 1 ve içinde failed var koşulunu kullan.'],
      solutionText: 'Karar yalnızca son sonuca ve önceki başarısızlığa bakar; bu Playwright’ın flaky tanımıyla aynıdır. Böylece yeşil görünen bir koşuda bile yeniden deneme gerektirenler ortaya çıkar.',
      solutionCode: r`interface Test {
  ad: string;
  sonuclar: ('passed' | 'failed')[];
}

export function retryRaporu(testler: Test[]): { flaky: string[]; kirik: string[] } {
  const flaky: string[] = [];
  const kirik: string[] = [];
  for (const t of testler) {
    const son = t.sonuclar[t.sonuclar.length - 1];
    if (son === 'failed') kirik.push(t.ad);
    else if (son === 'passed' && t.sonuclar.includes('failed')) flaky.push(t.ad);
  }
  return { flaky, kirik };
}
`,
      example: r`import { defineConfig } from '@playwright/test';

export default defineConfig({
  // CI: iki yeniden deneme, yerel: sıfır
  retries: process.env.CI ? 2 : 0,
  reporter: [['html', { open: 'never' }], ['list']],
});

// Rapor özeti örneği:
//   18 passed, 1 flaky (rezervasyon iptali), 0 failed
// Yeşil koşuda flaky varsa sahibi ve düzeltme tarihi belirlenmeli.
`,
      checks: [
        { call: "retryRaporu([{ ad: 'a', sonuclar: ['passed'] }, { ad: 'b', sonuclar: ['failed', 'passed'] }, { ad: 'c', sonuclar: ['failed', 'failed', 'failed'] }, { ad: 'd', sonuclar: ['failed', 'failed', 'passed'] }])", expected: { flaky: ['b', 'd'], kirik: ['c'] } },
        { call: "retryRaporu([{ ad: 'x', sonuclar: ['passed'] }])", expected: { flaky: [], kirik: [] } },
        { call: 'retryRaporu([])', expected: { flaky: [], kirik: [] } },
      ],
      sources: [retries, flaky],
    }),
  taLesson('ta-kararlilik', 'ta-kararli-paralel', 'Paralel koşuda veri çakışması',
    'Aynı kaynağı kullanan testleri bul; izole et.',
    `Playwright testleri worker süreçlerinde paralel çalıştırır. Dosyalar farklı worker’lara dağıtılır; fullyParallel açıksa aynı dosyadaki testler de ayrılır. Paralellik hızı artırır ama ortak kaynaklara dokunan testlerde veri çakışması doğurur: iki test aynı kullanıcıyı siler, aynı etkinliğin son biletini alır veya aynı sayacı sıfırlar.\n\nÇakışma tipik olarak yalnızca paralelde ortaya çıkar ve her koşuda farklı yerde kırılır, bu yüzden flaky görünür. Çözümler: her teste benzersiz veri üret (ad veya kimlik içine worker ve test indeksini kat), paylaşılan kaynağı fixture ile test başına ayır, gerçekten paylaşılması gereken (örneğin tek bir global ayar) testleri test.describe.configure({ mode: 'serial' }) ile sıraya al veya ayrı bir projeye taşı.\n\nÖnce çakışma noktalarını görünür kıl: hangi kaynağı hangi testler kullanıyor? Birden fazla testin kullandığı kaynak, izolasyon adayıdır. Bu envanter, sorunun kök nedenini aramadan önce yapılacak en ucuz analizdir.`,
    ['Paralel koşuda çakışma kaynaklarını tanımla', 'Paylaşılan kaynağı izole etme stratejisi seç'],
    {
      exercise: 'cakisanlar fonksiyonu { ad, kaynaklar } biçimindeki testlerden, birden fazla testte kullanılan kaynak adlarını alfabetik sırayla döndürsün. Aynı testte tekrar eden kaynak bir kez sayılır.',
      starter: r`interface Test {
  ad: string;
  kaynaklar: string[];
}

export function cakisanlar(testler: Test[]): string[] {
  return [];
}
`,
      hints: ['Her test için Set oluşturup kaynak sayaçlarını Map’te artır.', 'Sayısı 1’den büyük olanları seç ve sort ile sırala (varsayılan sort alfabetiktir).'],
      solutionText: 'Test başına Set, “kaç ayrı test kullanıyor” sorusunu doğru yanıtlar. Alfabetik sıra çıktıyı kararlı yapar ve raporlarda karşılaştırmayı kolaylaştırır.',
      solutionCode: r`interface Test {
  ad: string;
  kaynaklar: string[];
}

export function cakisanlar(testler: Test[]): string[] {
  const sayac = new Map<string, number>();
  for (const test of testler) {
    for (const kaynak of new Set(test.kaynaklar)) {
      sayac.set(kaynak, (sayac.get(kaynak) ?? 0) + 1);
    }
  }
  return [...sayac].filter(([, adet]) => adet > 1).map(([kaynak]) => kaynak).sort();
}
`,
      example: r`import { test as base } from '@playwright/test';

// Her test (ve worker) için benzersiz kullanıcı
export const test = base.extend<{ kullanici: { eposta: string } }>({
  kullanici: async ({ request }, testInfo) => {
    const eposta = 'w' + testInfo.workerIndex + '-t' + testInfo.testId + '@ornek.test';
    await request.post('/api/test/kullanicilar', { data: { eposta } });
    return { eposta };
  },
});

// Gerçekten paylaşılan global ayarı değiştiren testler sıraya alınır
// test.describe.configure({ mode: 'serial' });
`,
      checks: [
        { call: "cakisanlar([{ ad: 'a', kaynaklar: ['kullanici-1', 'etk-1'] }, { ad: 'b', kaynaklar: ['etk-1'] }, { ad: 'c', kaynaklar: ['kullanici-1', 'kullanici-1', 'sayac'] }])", expected: ['etk-1', 'kullanici-1'] },
        { call: "cakisanlar([{ ad: 'a', kaynaklar: ['x', 'x'] }])", expected: [] },
        { call: 'cakisanlar([])', expected: [] },
      ],
      sources: [parallel, bestPractices],
    }),

  // ───────────── Modül 15 · Tarayıcı ve erişilebilirlik ─────────────
  taLesson('ta-tarayici', 'ta-tarayici-projeler', 'Chromium, Firefox ve WebKit projeleri',
    'Aynı testleri birden çok tarayıcıda ve cihazda çalıştır.',
    `Playwright aynı test koduyla Chromium, Firefox ve WebKit’i çalıştırır. Bunları playwright.config.ts içinde projects dizisiyle tanımlarsın; her proje bir ad, bir tarayıcı ve isteğe bağlı cihaz ayarı taşır. devices['Desktop Chrome'], devices['iPhone 14'] gibi hazır tanımlar viewport, kullanıcı aracısı ve dokunmatik desteği ayarlar.\n\nHer testi her tarayıcıda çalıştırmak pahalıdır. Bir strateji: hızlı PR kontrolünde yalnızca Chromium, birleştirme sonrası veya gece koşusunda tüm tarayıcılar ve mobil cihazlar. Tarayıcı farkına özel hatalar (Safari’de tarih alanı gibi) nadirdir ama yakalanması pahalıdır; bu yüzden kritik akışları çoklu tarayıcıda tutmak mantıklıdır.\n\nProje adları raporda ve filtrelemede (--project) kullanıldığı için tutarlı ve doğru olmalıdır. Bilinmeyen bir tarayıcı adı sessizce atlanmamalı, yapılandırma aşamasında hata vermelidir.`,
    ['projects ile tarayıcı ve cihaz matrisi tanımla', 'Hangi testlerin hangi tarayıcıda çalışacağını stratejiyle belirle'],
    {
      exercise: 'projeAdlari fonksiyonu tarayıcı listesi ve mobil cihaz listesinden proje adlarını üretsin: önce tarayıcılar olduğu gibi, sonra her mobil cihaz için "mobil-<cihaz>". Tarayıcı yalnızca chromium, firefox veya webkit olabilir; başka ad için hata fırlat. Tekrarlanan adlar bir kez yer alsın.',
      starter: r`export function projeAdlari(tarayicilar: string[], mobil: string[]): string[] {
  return [];
}
`,
      hints: ['Önce tarayıcıları izinli listeye karşı doğrula.', 'Sonda new Set ile tekrarları kaldırıp diziye çevir.'],
      solutionText: 'Doğrulamayı en başta yapmak, yanlış yazılmış bir tarayıcı adının (“crome”) testlerde sessizce atlanmasını önler. Set, ekleme sırasını koruyarak tekrarı kaldırır.',
      solutionCode: r`const izinli = ['chromium', 'firefox', 'webkit'];

export function projeAdlari(tarayicilar: string[], mobil: string[]): string[] {
  for (const t of tarayicilar) {
    if (!izinli.includes(t)) throw new Error('Bilinmeyen tarayıcı: ' + t);
  }
  const adlar = [...tarayicilar, ...mobil.map((m) => 'mobil-' + m)];
  return [...new Set(adlar)];
}
`,
      example: r`import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobil-iphone', use: { ...devices['iPhone 14'] } },
  ],
});

// PR kontrolü:  npx playwright test --project=chromium
// Gece koşusu:  npx playwright test
`,
      checks: [
        { call: "projeAdlari(['chromium', 'webkit'], ['iphone', 'pixel'])", expected: ['chromium', 'webkit', 'mobil-iphone', 'mobil-pixel'] },
        { call: "projeAdlari(['chromium', 'chromium'], [])", expected: ['chromium'] },
        { call: "projeAdlari(['crome'], [])", throws: true },
        { call: 'projeAdlari([], [])', expected: [] },
      ],
      sources: [projects, emulation],
    }),
  taLesson('ta-tarayici', 'ta-tarayici-klavye', 'Klavye gezintisi ve mobil görünüm',
    'Odak sırasını doğrula; mobil viewport’ta kritik akışı dene.',
    `Fare kullanamayan veya kullanmayan kullanıcılar uygulamayı klavyeyle gezer. Tab tuşu odağı sıradaki etkileşimli elemente taşır; sıra DOM sırasına ve tabindex değerlerine bağlıdır. Mantıksız bir odak sırası, bir formun ya da menünün kullanılamaz hâle gelmesi demektir. Playwright’ta page.keyboard.press('Tab') ile gezinip expect(locator).toBeFocused() ile odağı doğrularsın.\n\nTemel kontroller: Tab sırası görsel sırayla örtüşüyor mu, odak görünür mü, Enter ve Space düğmeleri tetikliyor mu, Escape diyalogları kapatıyor mu, diyalog açıkken odak diyalog içinde kalıyor mu? Bu davranışlar fare testinde görünmez; yalnızca klavye testiyle yakalanır.\n\nMobil görünümde aynı akışı daha dar bir viewport ve dokunmatik ayarlarıyla dene: menü hamburgere dönüşür, tablolar kayar, hedef boyutları küçülür. devices tanımı ve test.use({ viewport }) ile mobili emüle edersin; gerçek cihazın yerini tutmaz ama düzen sorunlarının çoğunu yakalar.`,
    ['Tab sırasını bir beklentiyle doğrula', 'Klavye ve mobil görünümde kritik akışı test et'],
    {
      exercise: 'tabSirasiKontrol fonksiyonu beklenen ve gerçek odak sırasını karşılaştırsın. Eşitse null; farklıysa ilk farkı "Sıra N: <beklenen> bekleniyordu, <gerçek> geldi" (N 1 tabanlı) olarak döndür. Biri diğerinden kısaysa eksik tarafı "yok" olarak yaz.',
      starter: r`export function tabSirasiKontrol(beklenen: string[], gercek: string[]): string | null {
  return null;
}
`,
      hints: ['Uzunlukların büyüğüne kadar döngü kur.', 'Eksik elemanı ?? "yok" ile doldur.'],
      solutionText: 'İlk farkı raporlamak, odak sırası hatasında sorunun başladığı noktayı gösterir; sonraki farklar çoğunlukla onun yan etkisidir. Eksik tarafı “yok” yazmak, odak sırasının erken bitmesini ya da fazla uzamasını açıkça ayırır.',
      solutionCode: r`export function tabSirasiKontrol(beklenen: string[], gercek: string[]): string | null {
  const uzunluk = Math.max(beklenen.length, gercek.length);
  for (let i = 0; i < uzunluk; i++) {
    const b = beklenen[i] ?? 'yok';
    const g = gercek[i] ?? 'yok';
    if (b !== g) return 'Sıra ' + (i + 1) + ': ' + b + ' bekleniyordu, ' + g + ' geldi';
  }
  return null;
}
`,
      example: r`import { test, expect } from '@playwright/test';

test('rezervasyon formu klavyeyle doldurulur', async ({ page }) => {
  await page.goto('/rezervasyon');

  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Ad')).toBeFocused();
  await page.keyboard.type('Ada');

  await page.keyboard.press('Tab');
  await expect(page.getByLabel('E-posta')).toBeFocused();
});

test.describe('mobil görünüm', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('menü hamburger düğmesiyle açılır', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menüyü aç' }).click();
    await expect(page.getByRole('navigation')).toBeVisible();
  });
});
`,
      checks: [
        { call: "tabSirasiKontrol(['Ad', 'E-posta', 'Gönder'], ['Ad', 'E-posta', 'Gönder'])", expected: null },
        { call: "tabSirasiKontrol(['Ad', 'E-posta', 'Gönder'], ['Ad', 'Gönder', 'E-posta'])", expected: 'Sıra 2: E-posta bekleniyordu, Gönder geldi' },
        { call: "tabSirasiKontrol(['Ad', 'Gönder'], ['Ad'])", expected: 'Sıra 2: Gönder bekleniyordu, yok geldi' },
        { call: "tabSirasiKontrol([], ['Ad'])", expected: 'Sıra 1: yok bekleniyordu, Ad geldi' },
      ],
      sources: [pw('Actions · Keys and shortcuts', 'input#keys-and-shortcuts'), emulation],
    }),
  taLesson('ta-tarayici', 'ta-tarayici-erisilebilirlik', 'Erişilebilirlik denetimi ve görsel karşılaştırma',
    'Kontrast oranını hesapla; axe ve görsel anlık görüntüleri doğru kullan.',
    `Erişilebilirlik testi, uygulamanın ekran okuyucu, klavye ve düşük görme gibi koşullarda kullanılabilirliğini sınar. @axe-core/playwright paketi sayfayı axe motoruyla tarar ve kontrast eksikliği, adsız düğme, eksik etiket gibi otomatik bulunabilen sorunları listeler. Otomatik araçlar sorunların yalnızca bir kısmını yakalar; klavye gezintisi ve ekran okuyucu deneyimi için elle inceleme de gerekir.\n\nRenk kontrastı sayısal olarak hesaplanabilir: WCAG, normal metin için en az 4.5:1 oranı ister. Oran, iki rengin göreli parlaklıklarına (L) dayanır: (L1 + 0.05) / (L2 + 0.05), burada L1 açık rengin parlaklığıdır. Parlaklık, sRGB kanallarının doğrusallaştırılıp 0.2126, 0.7152 ve 0.0722 ağırlıklarıyla toplanmasıyla bulunur.\n\ntoHaveScreenshot ile görsel karşılaştırma ise piksel farkını yakalar. Referans görüntüler işletim sistemi ve tarayıcıya göre değiştiği için kırılgandır; dinamik alanları (tarih, rastgele içerik) maskele, görüntüleri sabit bir ortamda (örneğin Docker) üret ve yalnızca gerçekten görsel bütünlüğün önemli olduğu birkaç yerde kullan.`,
    ['WCAG kontrast oranını hesapla', 'Axe ve görsel karşılaştırmanın sınırlarını açıkla'],
    {
      exercise: 'kontrastOrani fonksiyonu iki #rrggbb rengi alıp WCAG kontrast oranını iki ondalığa yuvarlanmış olarak döndürsün (örneğin siyah ve beyaz için 21). Renkler hangi sırada verilirse verilsin oran aynı olmalı. Geçersiz renkte hata fırlat. Kanal doğrusallaştırma: c ≤ 0.03928 ise c/12.92, değilse ((c+0.055)/1.055)^2.4.',
      starter: r`export function kontrastOrani(renk1: string, renk2: string): number {
  return 1;
}
`,
      hints: ['Hex’i /^#([0-9a-f]{6})$/i ile doğrula; üç kanalı parseInt(.., 16) / 255 ile al.', 'Parlaklıkları hesapla, büyüğü L1 yap ve (L1 + 0.05) / (L2 + 0.05) oranını yuvarla.'],
      solutionText: 'Büyük parlaklığı payda değil paya koymak, sıralamadan bağımsız sonuç verir. Doğrusallaştırma adımı atlanırsa oran yanlış çıkar; bu yüzden formülü adım adım uygula.',
      solutionCode: r`function parlaklik(renk: string): number {
  const eslesme = /^#([0-9a-f]{6})$/i.exec(renk);
  if (!eslesme) throw new Error('Geçersiz renk: ' + renk);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(eslesme[1].slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function kontrastOrani(renk1: string, renk2: string): number {
  const l1 = parlaklik(renk1);
  const l2 = parlaklik(renk2);
  const acik = Math.max(l1, l2);
  const koyu = Math.min(l1, l2);
  return Math.round(((acik + 0.05) / (koyu + 0.05)) * 100) / 100;
}
`,
      example: r`import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('etkinlik listesinde otomatik erişilebilirlik ihlali yok', async ({ page }) => {
  await page.goto('/etkinlikler');
  const sonuc = await new AxeBuilder({ page }).analyze();
  expect(sonuc.violations).toEqual([]);
});

test('giriş sayfası görsel olarak değişmedi', async ({ page }) => {
  await page.goto('/giris');
  await expect(page).toHaveScreenshot('giris.png', { mask: [page.getByTestId('tarih')] });
});
`,
      checks: [
        { call: "kontrastOrani('#000000', '#ffffff')", expected: 21 },
        { call: "kontrastOrani('#ffffff', '#000000')", expected: 21 },
        { call: "kontrastOrani('#767676', '#ffffff')", expected: 4.54 },
        { call: "kontrastOrani('#777777', '#777777')", expected: 1 },
        { call: "kontrastOrani('kirmizi', '#ffffff')", throws: true },
      ],
      sources: [a11y, snapshots, wcag],
    }),

  // ───────────── Modül 16 · CI ve test mimarisi ─────────────
  taLesson('ta-ci', 'ta-ci-pr-kontrolu', 'PR kontrolü ve CI yapılandırması',
    'Playwright testlerini CI’da güvenle ve tekrarlanabilir çalıştır.',
    `CI’da testler her pull request’te çalışmalı ve sonucu birleştirmeyi engellemelidir. Playwright için tipik adımlar: bağımlılıkları kur (npm ci), tarayıcıları kur (npx playwright install --with-deps), uygulamayı başlat (webServer ile), testleri çalıştır, raporu artefakt olarak yükle. Rapor, başarısız bir testi yerelde yeniden üretmeye çalışmaktan önce ilk bakılacak yerdir.\n\nCI ortamı yerelden farklıdır ve yapılandırma bunu yansıtmalıdır: forbidOnly açık, retries 1-2, workers sınırlı, trace on-first-retry. Tarayıcı ve bağımlılıkları önbelleğe almak koşuyu kısaltır; ama tarayıcı sürümü Playwright sürümüyle eşleşmelidir, bu yüzden önbellek anahtarına paket sürümünü kat.\n\nGüvenlik: CI’da gerçek kimlik bilgilerini kullanma; sır depolamasından test hesaplarını ver. Fork’lardan gelen PR’larda sırlar kullanılamaz; bu durumda yalnızca sırsız testler çalışır. Test ortamı dış servislere (ödeme, e-posta) gerçek istek atmamalıdır.`,
    ['CI iş akışının adımlarını sırala', 'Ortama özel güvenli yapılandırma uygula'],
    {
      exercise: 'ciKomutu fonksiyonu seçeneklerden playwright komutu üretsin: "npx playwright test", proje verilirse " --project=<ad>", shard verilirse " --shard=<x>/<y>". shard [x, y] biçimindedir; x 1 ile y arasında, y en az 1 bir tam sayı olmalıdır; aksi hâlde hata fırlat. Sıra: önce proje, sonra shard.',
      starter: r`interface Secenek {
  proje?: string;
  shard?: [number, number];
}

export function ciKomutu(s: Secenek = {}): string {
  return 'npx playwright test';
}
`,
      hints: ['Shard doğrulamasını komutu kurmadan önce yap.', 'Number.isInteger ile iki sayıyı da doğrula; x >= 1 ve x <= y koşulunu ekle.'],
      solutionText: 'Geçersiz shard değeri CI’da sessizce hiç test çalıştırmayan veya tekrar eden bir koşu yaratabilir. Doğrulamayı başta yapmak bu sorunu yapılandırma aşamasında yakalar.',
      solutionCode: r`interface Secenek {
  proje?: string;
  shard?: [number, number];
}

export function ciKomutu(s: Secenek = {}): string {
  let komut = 'npx playwright test';
  if (s.proje) komut += ' --project=' + s.proje;
  if (s.shard) {
    const [x, y] = s.shard;
    if (!Number.isInteger(x) || !Number.isInteger(y) || y < 1 || x < 1 || x > y) throw new Error('Geçersiz shard: ' + x + '/' + y);
    komut += ' --shard=' + x + '/' + y;
  }
  return komut;
}
`,
      example: r`# .github/workflows/e2e.yml (özet)
name: e2e
on: pull_request

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test --project=chromium
      - uses: actions/upload-artifact@v4
        if: ${'${{ !cancelled() }}'}
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 7
`,
      checks: [
        { call: 'ciKomutu()', expected: 'npx playwright test' },
        { call: "ciKomutu({ proje: 'chromium', shard: [2, 4] })", expected: 'npx playwright test --project=chromium --shard=2/4' },
        { call: 'ciKomutu({ shard: [5, 4] })', throws: true },
        { call: 'ciKomutu({ shard: [0, 4] })', throws: true },
        { call: 'ciKomutu({ shard: [1.5, 4] })', throws: true },
      ],
      sources: [ciIntro, ci],
    }),
  taLesson('ta-ci', 'ta-ci-shard', 'Sharding ve test paketini dengeli bölme',
    'Süresi uzun paketi birden çok makineye eşit yük dağıtarak böl.',
    `Test paketi büyüdükçe tek makinede koşmak yavaşlar. Sharding, paketi birkaç parçaya (shard) bölüp her birini ayrı bir CI işinde çalıştırır: --shard=1/4 ilk dörtte birini koşar. Toplam süre, en yavaş shard’ın süresine yaklaşır; bu yüzden amaç parçaları süre açısından dengeli bölmektir.\n\nPlaywright, testleri dosya veya test grubu düzeyinde dağıtır. fullyParallel açıksa tek tek testler; kapalıysa dosyalar bir arada tutulur. Dağıtım dengesizse bir shard 2 dakikada biterken diğeri 10 dakika sürer ve kazanç beklentiyi karşılamaz. Sonuçları tek bir rapora birleştirmek için blob reporter ve merge-reports komutu kullanılır.\n\nDengeli dağıtımın klasik yaklaşımı açgözlü atamadır: en uzun işi önce al, her seferinde şu ana kadar en az yük almış shard’a ver. Mükemmel çözüm değildir ama pratikte çok iyi sonuç verir. Shard sayısını artırmak sonsuz kazanç sağlamaz: her iş kurulum ve tarayıcı indirme süresi ekler.`,
    ['Sharding’in toplam süreye etkisini açıkla', 'Açgözlü dağıtımla dengeli bölme yap'],
    {
      exercise: 'shardlaraBol fonksiyonu { ad, sureSn } listesini n shard’a bölsün. Dosyaları süreye göre azalan sırada (eşitlikte girdi sırasıyla) işle; her dosyayı o ana kadar toplam süresi en az olan shard’a ver (eşitlikte küçük indeksli). Sonuç, her shard’ın dosya adlarını atandıkları sırayla içeren n uzunluklu bir dizidir. n 1’den küçük veya tam sayı değilse hata fırlat.',
      starter: r`interface Dosya {
  ad: string;
  sureSn: number;
}

export function shardlaraBol(dosyalar: Dosya[], n: number): string[][] {
  return [];
}
`,
      hints: ['Kararlı bir azalan sıralama için önce indeksle eşle, sonra sureSn farkı ve indeks farkıyla sırala.', 'Her shard için toplam süreyi ayrı bir dizide tut ve en küçüğünü ilk bulunan indeksle seç.'],
      solutionText: 'Uzun işi önce yerleştirmek, sonda küçük işlerin boşlukları doldurmasına izin verir; bu yüzden toplam süre dengesi iyidir. Eşitlikte küçük indeksi seçmek sonucu deterministik kılar.',
      solutionCode: r`interface Dosya {
  ad: string;
  sureSn: number;
}

export function shardlaraBol(dosyalar: Dosya[], n: number): string[][] {
  if (!Number.isInteger(n) || n < 1) throw new Error('Geçersiz shard sayısı: ' + n);
  const sirali = dosyalar.map((d, i) => ({ ...d, i })).sort((a, b) => b.sureSn - a.sureSn || a.i - b.i);
  const shardlar: string[][] = Array.from({ length: n }, () => []);
  const yuk: number[] = Array(n).fill(0);
  for (const dosya of sirali) {
    let secilen = 0;
    for (let k = 1; k < n; k++) {
      if (yuk[k] < yuk[secilen]) secilen = k;
    }
    shardlar[secilen].push(dosya.ad);
    yuk[secilen] += dosya.sureSn;
  }
  return shardlar;
}
`,
      example: r`# Dört shard, sonra raporları birleştir
npx playwright test --shard=1/4 --reporter=blob
npx playwright test --shard=2/4 --reporter=blob
# ...her shard ayrı bir CI işinde; blob raporları tek bir işe indirilir
npx playwright merge-reports --reporter=html ./all-blob-reports
`,
      checks: [
        { call: "shardlaraBol([{ ad: 'a', sureSn: 100 }, { ad: 'b', sureSn: 60 }, { ad: 'c', sureSn: 50 }, { ad: 'd', sureSn: 40 }], 2)", expected: [['a', 'd'], ['b', 'c']] },
        { call: "shardlaraBol([{ ad: 'x', sureSn: 10 }, { ad: 'y', sureSn: 10 }, { ad: 'z', sureSn: 10 }], 3)", expected: [['x'], ['y'], ['z']] },
        { call: "shardlaraBol([{ ad: 'x', sureSn: 10 }], 2)", expected: [['x'], []] },
        { call: 'shardlaraBol([], 0)', throws: true },
      ],
      sources: [sharding, ci],
    }),
  taLesson('ta-ci', 'ta-ci-bakim', 'Test paketinin bakım maliyeti ve karantina',
    'Flaky testleri sahibi ve süresiyle karantinaya al; gizlice silme.',
    `Test paketi bir üründür ve bakım ister. Büyüdükçe yavaşlar, kararsız testler birikir ve ekip ona güvenmeyi bırakabilir. Bu noktada en tehlikeli refleks, kırmızı testi sessizce devre dışı bırakmak veya silmektir: kapsam gizlice azalır ve bunu kimse fark etmez.\n\nKarantina, bu refleksin disiplinli sürümüdür. Kararsız bir test ana kapıdan (birleştirmeyi engelleyen koşudan) çıkarılır ama ayrı bir koşuda çalışmaya devam eder; böylece sonucu izlenir. Her karantina kaydının bir sahibi, bir nedeni ve bir son tarihi olmalıdır. Süresi dolan test ya düzeltilir ya da bilinçli olarak silinir.\n\nKarar verirken veriye bak: hangi testlerin flaky oranı yüksek, hangileri uzun sürüyor? Oranı yüksek ve yavaş testler hem güveni hem süreyi zedeler; onlar önce incelenmelidir. Test sayısını artırmaktan çok, güvenilir ve hızlı bir çekirdek paket tutmak uzun vadede daha değerlidir.`,
    ['Karantina ile silme/atlamanın farkını açıkla', 'Veriyle karantina adaylarını sırala'],
    {
      exercise: 'karantinaAdaylari fonksiyonu { ad, flakyOrani, sureSn } testlerinden, flakyOrani eşik değerine eşit veya büyük olanların adlarını döndürsün. Sıralama: flakyOrani azalan, eşitlikte sureSn azalan, yine eşitse girdi sırası. Eşik 0 ile 1 arasında değilse hata fırlat.',
      starter: r`interface Test {
  ad: string;
  flakyOrani: number;
  sureSn: number;
}

export function karantinaAdaylari(testler: Test[], esik: number): string[] {
  return [];
}
`,
      hints: ['Önce eşik aralığını doğrula, sonra filter ile eşiği geçenleri al.', 'Sıralamada eşitlik bozmak için indeksi de tut ve karşılaştırmaya ekle.'],
      solutionText: 'İkincil sıralama anahtarı olarak süreyi kullanmak, aynı oranlı testlerde daha pahalı olanı öne çıkarır. İndeks, sonucu deterministik tutar.',
      solutionCode: r`interface Test {
  ad: string;
  flakyOrani: number;
  sureSn: number;
}

export function karantinaAdaylari(testler: Test[], esik: number): string[] {
  if (!(esik >= 0 && esik <= 1)) throw new Error('Eşik 0 ile 1 arasında olmalı');
  return testler
    .map((t, i) => ({ ...t, i }))
    .filter((t) => t.flakyOrani >= esik)
    .sort((a, b) => b.flakyOrani - a.flakyOrani || b.sureSn - a.sureSn || a.i - b.i)
    .map((t) => t.ad);
}
`,
      example: r`// Karantinadaki testler ana koşudan çıkar ama gece koşusunda çalışır
import { test } from '@playwright/test';

test('rezervasyon iptali @karantina', async ({ page }) => {
  // SAHİP: ada | NEDEN: iptal sonrası liste yenilemesi yarışıyor | SON TARİH: 2026-12-31
  // ...
});

// Ana koşu:  npx playwright test --grep-invert @karantina
// Gece:      npx playwright test --grep @karantina
`,
      checks: [
        { call: "karantinaAdaylari([{ ad: 'a', flakyOrani: 0.05, sureSn: 10 }, { ad: 'b', flakyOrani: 0.2, sureSn: 5 }, { ad: 'c', flakyOrani: 0.2, sureSn: 30 }, { ad: 'd', flakyOrani: 0.01, sureSn: 99 }], 0.05)", expected: ['c', 'b', 'a'] },
        { call: "karantinaAdaylari([{ ad: 'a', flakyOrani: 0.1, sureSn: 1 }, { ad: 'b', flakyOrani: 0.1, sureSn: 1 }], 0.1)", expected: ['a', 'b'] },
        { call: 'karantinaAdaylari([], 0.5)', expected: [] },
        { call: 'karantinaAdaylari([], 2)', throws: true },
      ],
      sources: [ci, flaky],
    }),
];

function actionabilityDoc() {
  return pw('Auto-waiting', 'actionability');
}

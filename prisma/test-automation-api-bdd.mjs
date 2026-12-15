// Test Otomasyonu Academy · Modül 8-12: API testleri, oturum ve roller, playwright-bdd temelleri, BDD tasarımı, BDD fixtures ve hooks.
import { r, pw, bdd, web, taLesson } from './ta-helpers.mjs';

export const apiBddModules = [
  ['ta-api', 'Orta · API testleri'],
  ['ta-oturum', 'Orta · Oturum ve roller'],
  ['ta-bdd-temel', 'Orta · playwright-bdd temelleri'],
  ['ta-bdd-tasarim', 'Orta · BDD tasarımı'],
  ['ta-bdd-ileri', 'İleri · BDD fixtures ve hooks'],
];

const apiTesting = pw('API testing', 'api-testing');
const apiRequest = pw('APIRequestContext', 'api/class-apirequestcontext');
const auth = pw('Authentication', 'auth');
const fixtures = pw('Fixtures', 'test-fixtures');
const bestPractices = pw('Best Practices', 'best-practices');
const testUse = pw('Test use options', 'test-use-options');
const bddIndex = bdd('Configuration', 'configuration/index.md');
const bddOptions = bdd('Configuration options', 'configuration/options.md');
const bddFeatures = bdd('Writing features', 'writing-features/index.md');
const bddSteps = bdd('Playwright-style steps', 'writing-steps/playwright-style.md');
const bddFixtures = bdd('BDD fixtures', 'writing-steps/bdd-fixtures.md');
const bddScenarioHooks = bdd('Scenario hooks', 'writing-hooks/scenario-hooks.md');
const bddWorkerHooks = bdd('Worker hooks', 'writing-hooks/worker-hooks.md');
const gherkin = web('Gherkin Reference', 'https://cucumber.io/docs/gherkin/reference/');
const cucumberExpr = web('Cucumber Expressions', 'https://github.com/cucumber/cucumber-expressions#readme');
const bddGuide = web('Writing better Gherkin', 'https://cucumber.io/docs/bdd/better-gherkin/');

export const apiBddLessons = [
  // ───────────── Modül 8 · API testleri ─────────────
  taLesson('ta-api', 'ta-api-request-context', 'APIRequestContext ile ilk API testi',
    'Tarayıcı açmadan HTTP isteği at ve durum koduna göre doğrula.',
    `Playwright’ın request fixture’ı bir APIRequestContext verir: get, post, put, delete gibi metodlarla tarayıcı açmadan HTTP isteği atarsın. API testi UI testinden çok daha hızlı ve kararlıdır; bu yüzden iş kuralları (kapasite aşımı, geçersiz kupon, yetki) önce API katmanında doğrulanmalı, UI testi yalnızca kullanıcıya görünen sonuç için yazılmalıdır.\n\nİstek bir APIResponse döndürür. response.ok() 200-299 aralığını, status() tam kodu verir; json() gövdeyi ayrıştırır. expect(response).toBeOK() başarısız olduğunda durum kodunu ve gövdeyi hata mesajına ekler, bu yüzden elle ok() okumaktan iyidir. Hatalı durumlar için kodu açıkça doğrula: geçersiz istek 422, olmayan kaynak 404, yetkisiz 401 veya 403.\n\nUstalık gerektiren nokta: sadece başarılı yanıtı değil, hatalı yanıtın gövdesini de sına. Bir API 500 yerine anlamlı bir 4xx ve okunur bir hata mesajı döndürmelidir.`,
    ['request fixture ile bir API çağrısı yaz', 'Başarılı ve hatalı durum kodlarını ayrı ayrı doğrula'],
    {
      exercise: 'durumSinifi fonksiyonu HTTP durum kodunu sınıflandırsın: 200-299 "basari", 300-399 "yonlendirme", 400-499 "istemci-hatasi", 500-599 "sunucu-hatasi". Bunların dışındaki ve tam sayı olmayan değerler için "bilinmiyor" döndür.',
      starter: r`type Sinif = 'basari' | 'yonlendirme' | 'istemci-hatasi' | 'sunucu-hatasi' | 'bilinmiyor';

export function durumSinifi(kod: number): Sinif {
  return 'bilinmiyor';
}
`,
      hints: ['Önce Number.isInteger(kod) kontrolü yap.', 'Aralıkları yukarıdan aşağı sırayla if ile kontrol et.'],
      solutionText: 'Aralık kontrolü, tek tek kodları saymaktan daha sağlamdır: yeni bir 4xx kodu eklendiğinde sınıflandırma değişmez. Tam sayı kontrolü, NaN ve ondalık girdileri baştan eler.',
      solutionCode: r`type Sinif = 'basari' | 'yonlendirme' | 'istemci-hatasi' | 'sunucu-hatasi' | 'bilinmiyor';

export function durumSinifi(kod: number): Sinif {
  if (!Number.isInteger(kod)) return 'bilinmiyor';
  if (kod >= 200 && kod < 300) return 'basari';
  if (kod >= 300 && kod < 400) return 'yonlendirme';
  if (kod >= 400 && kod < 500) return 'istemci-hatasi';
  if (kod >= 500 && kod < 600) return 'sunucu-hatasi';
  return 'bilinmiyor';
}
`,
      example: r`import { test, expect } from '@playwright/test';

test('geçersiz kupon 422 döner ve açıklayıcı mesaj verir', async ({ request }) => {
  const yanit = await request.post('/api/rezervasyonlar', {
    data: { etkinlik: 'etk-1', adet: 2, kupon: 'YOK-BOYLE-KUPON' },
  });
  expect(yanit.status()).toBe(422);
  expect(await yanit.json()).toMatchObject({ hata: 'Geçersiz kupon' });
});

test('etkinlik listesi başarıyla döner', async ({ request }) => {
  const yanit = await request.get('/api/etkinlikler');
  await expect(yanit).toBeOK();
});
`,
      checks: [
        { call: 'durumSinifi(204)', expected: 'basari' },
        { call: 'durumSinifi(301)', expected: 'yonlendirme' },
        { call: 'durumSinifi(422)', expected: 'istemci-hatasi' },
        { call: 'durumSinifi(503)', expected: 'sunucu-hatasi' },
        { call: 'durumSinifi(99)', expected: 'bilinmiyor' },
        { call: 'durumSinifi(200.5)', expected: 'bilinmiyor' },
      ],
      sources: [apiTesting, apiRequest],
    }),
  taLesson('ta-api', 'ta-api-sema', 'Yanıt şemasını doğrulama',
    'Gövdenin alanlarını ve türlerini tek tek denetle.',
    `Bir API yanıtında yalnızca durum koduna bakmak yetmez; gövdenin sözleşmeye uyduğunu da doğrulamalısın. Beklenen alanlar var mı, türleri doğru mu, gereksiz alan sızıyor mu? Bir alanın sayı yerine metin dönmesi, API’yi tüketen UI’ı sessizce bozar ve kimi zaman yalnızca üretimde fark edilir.\n\nPlaywright’ta toMatchObject ile beklenen alt kümeyi, toEqual ile tam yapıyı doğrularsın. Alan türlerini denetlemek için expect.any(Number) gibi eşleştiriciler veya Zod gibi bir şema kütüphanesi kullanabilirsin. Şema kütüphanesi, hata mesajında hangi alanın neden reddedildiğini söylediği için hata ayıklamayı kolaylaştırır.\n\nÖnemli ilke: hata mesajı hangi alanın ve hangi türün sorunlu olduğunu açıkça söylemelidir. “Şema uyuşmadı” demek yerine “kapasite: number bekleniyordu, string geldi” demek, başarısız testi tek bakışta çözülebilir kılar.`,
    ['Yanıt gövdesinde alan ve tür denetimi yap', 'Okunur şema hata mesajları üret'],
    {
      exercise: 'sekilHatalari fonksiyonu bilinmeyen bir değeri beklenen şekle göre denetlesin. beklenen, alan adından "string", "number" veya "boolean" türüne bir nesnedir. Alan yoksa "<alan>: eksik", tür farklıysa "<alan>: <beklenen> bekleniyordu, <gelen> geldi" mesajı üret. Değer bir nesne değilse tek mesaj olarak "Gövde bir nesne olmalı" döndür. Mesajlar beklenen alanların sırasını izlesin.',
      starter: r`type Tur = 'string' | 'number' | 'boolean';

export function sekilHatalari(deger: unknown, beklenen: Record<string, Tur>): string[] {
  return [];
}
`,
      hints: ['Önce deger’in null olmayan bir nesne olduğunu doğrula (typeof deger === "object" && deger !== null).', 'Değeri Record<string, unknown> olarak ele alıp beklenen alanları Object.entries ile dolaş.'],
      solutionText: 'Mesajları beklenen alan sırasıyla üretmek çıktıyı kararlı yapar. unknown türü, gelen gövdeye güvenmediğini derleyiciye de söyler: önce doğrula, sonra eriş.',
      solutionCode: r`type Tur = 'string' | 'number' | 'boolean';

export function sekilHatalari(deger: unknown, beklenen: Record<string, Tur>): string[] {
  if (typeof deger !== 'object' || deger === null || Array.isArray(deger)) return ['Gövde bir nesne olmalı'];
  const nesne = deger as Record<string, unknown>;
  const hatalar: string[] = [];
  for (const [alan, tur] of Object.entries(beklenen)) {
    if (!(alan in nesne)) hatalar.push(alan + ': eksik');
    else if (typeof nesne[alan] !== tur) hatalar.push(alan + ': ' + tur + ' bekleniyordu, ' + typeof nesne[alan] + ' geldi');
  }
  return hatalar;
}
`,
      example: r`import { test, expect } from '@playwright/test';

test('etkinlik yanıtı sözleşmeye uyar', async ({ request }) => {
  const yanit = await request.get('/api/etkinlikler/etk-1');
  expect(yanit.status()).toBe(200);

  expect(await yanit.json()).toEqual({
    id: expect.any(String),
    ad: expect.any(String),
    kapasite: expect.any(Number),
    fiyat: expect.any(Number),
    acik: expect.any(Boolean),
  });
});
`,
      checks: [
        { call: "sekilHatalari({ ad: 'A', kapasite: 10 }, { ad: 'string', kapasite: 'number' })", expected: [] },
        { call: "sekilHatalari({ ad: 'A', kapasite: '10' }, { ad: 'string', kapasite: 'number', acik: 'boolean' })", expected: ['kapasite: number bekleniyordu, string geldi', 'acik: eksik'] },
        { call: "sekilHatalari('metin', { ad: 'string' })", expected: ['Gövde bir nesne olmalı'] },
        { call: "sekilHatalari(null, { ad: 'string' })", expected: ['Gövde bir nesne olmalı'] },
      ],
      sources: [apiTesting, pw('Assertions', 'test-assertions')],
    }),
  taLesson('ta-api', 'ta-api-auth', 'Kimlik doğrulama ve başlıklar',
    'İstek başlıklarını güvenli ve tutarlı kur.',
    `Korumalı bir API’yi test ederken her isteğe kimlik doğrulama başlığı eklemen gerekir. Tek tek her çağrıya yazmak yerine, Playwright’ta request context’i yapılandırırken extraHTTPHeaders verebilir veya test.use ile tüm bir dosyaya uygulayabilirsin. Böylece token tek yerde durur ve testlerde tekrar etmez.\n\nBearer token biçimi “Authorization: Bearer <token>” şeklindedir. Token boşsa veya yalnızca boşluktan oluşuyorsa başlığı hiç eklememek, “yetkisiz” senaryosunu test etmenin doğru yoludur: gerçek bir istemci de token olmadan başlık göndermez. Başına/sonuna sızan boşluk veya satır sonu, başlığın geçersiz olmasına yol açar, bu yüzden token’ı kırp.\n\nGerçek kimlik bilgilerini test kodunda saklama. Ortam değişkenlerinden oku, CI’da sır deposundan ver. Hesapları yalnızca test ortamı için oluştur ve yetkilerini en aza indir.`,
    ['Authorization başlığını tek yerden yönet', 'Token’ı kırp ve boş durumda başlığı ekleme'],
    {
      exercise: 'yetkiBasligi fonksiyonu API istekleri için başlık nesnesi döndürsün. Her zaman Accept: "application/json" olsun. Token verildiyse ve kırpıldıktan sonra boş değilse Authorization: "Bearer <token>" ekle. Üçüncü parametredeki ekstra başlıklar sonda uygulanır ve aynı adlı başlığı ezer.',
      starter: r`export function yetkiBasligi(token?: string, ekstra: Record<string, string> = {}): Record<string, string> {
  return {};
}
`,
      hints: ['Temel nesneyi { Accept: ... } ile kur; token varsa Authorization ekle.', 'Ekstra başlıkları en son yay: { ...baslik, ...ekstra }.'],
      solutionText: 'Yayılım sırası “ekstra son” kuralını uygular ve testin belirli bir isteği özelleştirmesine izin verir. Boş token’da başlık eklememek “yetkisiz” senaryosunu gerçekçi kılar.',
      solutionCode: r`export function yetkiBasligi(token?: string, ekstra: Record<string, string> = {}): Record<string, string> {
  const baslik: Record<string, string> = { Accept: 'application/json' };
  const temiz = token?.trim();
  if (temiz) baslik.Authorization = 'Bearer ' + temiz;
  return { ...baslik, ...ekstra };
}
`,
      example: r`import { test as base, expect } from '@playwright/test';

const test = base.extend({});

test.use({
  extraHTTPHeaders: {
    Accept: 'application/json',
    Authorization: 'Bearer ' + process.env.API_TOKEN,
  },
});

test('yetkili istek kendi rezervasyonlarını döndürür', async ({ request }) => {
  const yanit = await request.get('/api/rezervasyonlarim');
  await expect(yanit).toBeOK();
});
`,
      checks: [
        { call: "yetkiBasligi('abc123')", expected: { Accept: 'application/json', Authorization: 'Bearer abc123' } },
        { call: "yetkiBasligi('  abc \\n')", expected: { Accept: 'application/json', Authorization: 'Bearer abc' } },
        { call: "yetkiBasligi('   ')", expected: { Accept: 'application/json' } },
        { call: 'yetkiBasligi()', expected: { Accept: 'application/json' } },
        { call: "yetkiBasligi('t', { Accept: 'text/plain', 'X-Test': '1' })", expected: { Accept: 'text/plain', Authorization: 'Bearer t', 'X-Test': '1' } },
      ],
      sources: [auth, testUse],
    }),
  taLesson('ta-api', 'ta-api-ui-karsilastirma', 'UI ve API sonucunu karşılaştır',
    'Ekranda görüneni sunucunun döndürdüğüyle doğrula.',
    `UI ve API aynı veriyi gösteriyorsa, birini diğerine karşı doğrulamak güçlü bir testtir: arayüzdeki rezervasyon listesi, API’nin döndürdüğü listeyle aynı olmalıdır. Bu yaklaşım hem arayüzün veriyi doğru gösterdiğini hem de API’nin beklenen veriyi döndürdüğünü tek testte sınar.\n\nVeriyi hazırlarken UI’a değil API’ye güven. Bir testte rezervasyonu API ile oluşturmak, UI’dan formu doldurmaktan çok daha hızlı ve kararlıdır; UI akışı zaten kendi testinde sınanır. Test sonunda ise sonucu iki tarafta da kontrol et: ekrandaki sayı ve API’deki sayı eşit mi, silinen kayıt iki tarafta da kayboldu mu?\n\nKarşılaştırma yardımcısı farkları açıkça listelemelidir. “Listeler eşit değil” bir ipucu vermez; “Sadece UI’da: Caz gecesi” veya “Adet farkı: UI 2, API 3” ise başarısızlığı hemen yönlendirir.`,
    ['UI ve API verisini karşılaştırarak çift taraflı doğrulama yap', 'Farkları okunur biçimde raporla'],
    {
      exercise: 'farklar fonksiyonu UI ve API’deki { ad, adet } listelerini karşılaştırsın. Önce UI sırasına göre: ad API’de yoksa "Sadece UI’da: <ad>", adetler farklıysa "Adet farkı <ad>: UI <a>, API <b>". Sonra API’de olup UI’da olmayanlar için API sırasıyla "Sadece API’de: <ad>". Fark yoksa boş dizi döndür.',
      starter: r`interface Satir {
  ad: string;
  adet: number;
}

export function farklar(ui: Satir[], api: Satir[]): string[] {
  return [];
}
`,
      hints: ['API listesini ada göre bir Map’e çevir; UI’daki her satırı bu Map ile karşılaştır.', 'UI’da görülen adları bir Set’te tut; sonra API’yi dolaşıp Set’te olmayanları ekle.'],
      solutionText: 'Map ile ada göre arama, iç içe döngüden hem daha hızlı hem daha okunurdur. Üç fark türü ayrı mesajlarla verildiği için başarısız bir testin nedeni tek bakışta anlaşılır.',
      solutionCode: r`interface Satir {
  ad: string;
  adet: number;
}

export function farklar(ui: Satir[], api: Satir[]): string[] {
  const apiAdet = new Map(api.map((s) => [s.ad, s.adet]));
  const uiAdlar = new Set<string>();
  const sonuc: string[] = [];
  for (const satir of ui) {
    uiAdlar.add(satir.ad);
    const beklenen = apiAdet.get(satir.ad);
    if (beklenen === undefined) sonuc.push('Sadece UI’da: ' + satir.ad);
    else if (beklenen !== satir.adet) sonuc.push('Adet farkı ' + satir.ad + ': UI ' + satir.adet + ', API ' + beklenen);
  }
  for (const satir of api) {
    if (!uiAdlar.has(satir.ad)) sonuc.push('Sadece API’de: ' + satir.ad);
  }
  return sonuc;
}
`,
      example: r`import { test, expect } from '@playwright/test';

test('rezervasyon listesi API ile tutarlıdır', async ({ page, request }) => {
  await request.post('/api/test/rezervasyonlar', { data: { etkinlik: 'etk-1', adet: 2 } });

  const apiListe = await (await request.get('/api/rezervasyonlarim')).json();

  await page.goto('/rezervasyonlarim');
  await expect(page.getByRole('listitem')).toHaveCount(apiListe.length);
  await expect(page.getByRole('listitem').first()).toContainText('2 bilet');
});
`,
      checks: [
        { call: "farklar([{ ad: 'A', adet: 1 }], [{ ad: 'A', adet: 1 }])", expected: [] },
        { call: "farklar([{ ad: 'A', adet: 2 }, { ad: 'B', adet: 1 }], [{ ad: 'A', adet: 3 }, { ad: 'C', adet: 1 }])", expected: ['Adet farkı A: UI 2, API 3', 'Sadece UI’da: B', 'Sadece API’de: C'] },
        { call: 'farklar([], [])', expected: [] },
      ],
      sources: [apiTesting, bestPractices],
    }),

  // ───────────── Modül 9 · Oturum ve roller ─────────────
  taLesson('ta-oturum', 'ta-oturum-storage-state', 'storageState ile girişi yeniden kullan',
    'Giriş akışını bir kez çalıştır; oturumu testlere dağıt.',
    `Her testte giriş formunu doldurmak yavaştır ve gereksizdir. Playwright’ın çözümü storageState’tir: giriş bir kez yapılır, çerezler ve localStorage bir JSON dosyasına kaydedilir ve testler bu dosyayla başlar. Kurulum işlemi bir setup projesi olarak tanımlanır; diğer projeler ona dependencies ile bağlanır.\n\nDosya her çalıştırmada yeniden üretilebilir olmalıdır. Süresi dolmuş bir oturumla başlayan test, ilk istekte giriş sayfasına yönlenir ve anlaşılması zor bir hata verir. Bu yüzden setup, dosya yoksa veya süresi dolduysa girişi yeniden yapmalı; en basit yaklaşım her koşuda yeniden üretmektir.\n\nstorageState dosyası oturum çerezleri içerir; bir sırdır. Depoya ekleme (.gitignore), CI artefaktlarına koyma ve gerçek kullanıcı hesabıyla üretme. Yalnızca test ortamındaki test hesaplarını kullan.`,
    ['storageState’in neyi sakladığını açıkla', 'Süresi dolmuş oturumu yeniden üretmeyi planla'],
    {
      exercise: 'girisGerekli fonksiyonu oturum durumu ve şimdiki zamanı (ms) alıp giriş gerekip gerekmediğini döndürsün. dosyaVar false ise true. sonGecerlilik tanımlıysa ve şimdiden küçük veya eşitse true. Aksi durumda (dosya var ve süresi dolmamış ya da bilinmiyor) false.',
      starter: r`interface Durum {
  dosyaVar: boolean;
  sonGecerlilik?: number;
}

export function girisGerekli(durum: Durum, simdi: number): boolean {
  return true;
}
`,
      hints: ['Önce dosyanın varlığını kontrol et; yoksa süreyi hiç sorma.', 'sonGecerlilik <= simdi koşulunda süre dolmuş sayılır; sınırda eşitlik de dolmuştur.'],
      solutionText: 'Eşitlik durumunu dolmuş saymak, sınırda yanlış yönde hata yapmaz: tam süre bittiği anda eski oturumla istek atmaktan kaçınır.',
      solutionCode: r`interface Durum {
  dosyaVar: boolean;
  sonGecerlilik?: number;
}

export function girisGerekli(durum: Durum, simdi: number): boolean {
  if (!durum.dosyaVar) return true;
  if (durum.sonGecerlilik !== undefined && durum.sonGecerlilik <= simdi) return true;
  return false;
}
`,
      example: r`// tests/auth.setup.ts
import { test as setup, expect } from '@playwright/test';

const dosya = 'playwright/.auth/uye.json';

setup('üye olarak giriş yap', async ({ page }) => {
  await page.goto('/giris');
  await page.getByLabel('E-posta').fill(process.env.TEST_UYE_EPOSTA!);
  await page.getByLabel('Parola').fill(process.env.TEST_UYE_PAROLA!);
  await page.getByRole('button', { name: 'Giriş yap' }).click();
  await expect(page.getByRole('link', { name: 'Hesabım' })).toBeVisible();
  await page.context().storageState({ path: dosya });
});
`,
      checks: [
        { call: 'girisGerekli({ dosyaVar: false }, 100)', expected: true },
        { call: 'girisGerekli({ dosyaVar: true, sonGecerlilik: 50 }, 100)', expected: true },
        { call: 'girisGerekli({ dosyaVar: true, sonGecerlilik: 100 }, 100)', expected: true },
        { call: 'girisGerekli({ dosyaVar: true, sonGecerlilik: 500 }, 100)', expected: false },
        { call: 'girisGerekli({ dosyaVar: true }, 100)', expected: false },
      ],
      sources: [auth, pw('Test projects', 'test-projects')],
    }),
  taLesson('ta-oturum', 'ta-oturum-roller', 'Roller ve yetki matrisi',
    'Her rol için izinli ve yasak eylemleri tabloya çevir.',
    `Birden çok kullanıcı rolü olan bir uygulamada her rolün neyi yapabildiği ve neyi yapamadığı test edilmelidir. Misafir rezervasyon yapamaz, üye yapabilir ama başkasınınkini iptal edemez, yönetici etkinlik silebilir. Yalnızca “izinli” durumu sınamak yetmez; yasak eylemin gerçekten reddedildiğini göstermek güvenlik açısından daha değerlidir.\n\nRol başına ayrı storageState dosyası ve ayrı bir Playwright projesi tanımlamak, testleri rol bazında gruplar. Yetki kontrolünü hem UI’da (düğme gizli veya devre dışı) hem de API’de (403 yanıtı) doğrula; yalnızca düğmeyi gizlemek bir güvenlik önlemi değildir.\n\nYetki matrisi, rol ve eylem çiftlerini yan yana koyan bir tablodur. Bu tablodan test vakalarını üretmek, eksik kombinasyon kalmasını önler ve yeni bir rol eklendiğinde neyin test edilmesi gerektiğini görünür kılar.`,
    ['Yetki matrisinden test vakaları üret', 'İzinli ve yasak eylemleri birlikte doğrula'],
    {
      exercise: 'testVakalari fonksiyonu rolden izinli eylem listesine bir nesne ve eylemler listesi alsın. Her rol (nesnedeki sıraya göre) ve her eylem (verilen sıraya göre) için { rol, eylem, izinli } üretsin; izinli, eylemin o rolün listesinde olup olmadığıdır.',
      starter: r`interface Vaka {
  rol: string;
  eylem: string;
  izinli: boolean;
}

export function testVakalari(yetkiler: Record<string, string[]>, eylemler: string[]): Vaka[] {
  return [];
}
`,
      hints: ['Object.entries(yetkiler) rol sırasını korur.', 'Her rol için eylemler listesini dolaşıp includes ile izin kontrolü yap.'],
      solutionText: 'İki iç içe döngü tüm kombinasyonları üretir; böylece izinli kadar yasak durumlar da test planında yer alır. Çıktının sırası belirli olduğu için tablo raporlarda tutarlı görünür.',
      solutionCode: r`interface Vaka {
  rol: string;
  eylem: string;
  izinli: boolean;
}

export function testVakalari(yetkiler: Record<string, string[]>, eylemler: string[]): Vaka[] {
  const vakalar: Vaka[] = [];
  for (const [rol, izinler] of Object.entries(yetkiler)) {
    for (const eylem of eylemler) {
      vakalar.push({ rol, eylem, izinli: izinler.includes(eylem) });
    }
  }
  return vakalar;
}
`,
      example: r`import { test, expect } from '@playwright/test';

const yetkiler = {
  misafir: { rezervasyon: false },
  uye: { rezervasyon: true },
};

for (const [rol, { rezervasyon }] of Object.entries(yetkiler)) {
  test(rol + ' rezervasyon yetkisi: ' + rezervasyon, async ({ request }) => {
    const yanit = await request.post('/api/test-rol/' + rol + '/rezervasyonlar', { data: { etkinlik: 'etk-1', adet: 1 } });
    expect(yanit.status()).toBe(rezervasyon ? 201 : 403);
  });
}
`,
      checks: [
        { call: "testVakalari({ misafir: ['gor'], uye: ['gor', 'rezerve'] }, ['gor', 'rezerve'])", expected: [{ rol: 'misafir', eylem: 'gor', izinli: true }, { rol: 'misafir', eylem: 'rezerve', izinli: false }, { rol: 'uye', eylem: 'gor', izinli: true }, { rol: 'uye', eylem: 'rezerve', izinli: true }] },
        { call: "testVakalari({}, ['x'])", expected: [] },
      ],
      sources: [auth, pw('Test projects', 'test-projects')],
    }),
  taLesson('ta-oturum', 'ta-oturum-gizli-veri', 'Gizli veriyi artefaktlara sızdırma',
    'Log, rapor ve trace içine sır karışmasını engelle.',
    `Test çıktıları paylaşılır: CI logları, HTML raporu, trace dosyaları, ekran görüntüleri ve videolar ekip içinde ve bazen dışarıda dolaşır. Bir sırrın bu çıktılardan birine girmesi, kimlik bilgisinin sızması demektir. Trace dosyası istek başlıklarını ve gövdelerini, ekran görüntüsü ise formdaki yazılı değeri içerebilir.\n\nÖnlemler katmanlıdır. Sırları ortam değişkeninden oku ve kodda asla düz metin tutma. Parola alanlarına yazarken ekran görüntüsü ve trace’te maskelenmesi için hassas alanlara mask seçeneği ver. Loglarda token veya parola yazdırma. CI’da sırları sağlayıcının gizli depolama özelliğiyle ver; çoğu sağlayıcı logdaki değerleri otomatik maskeler ama başlık veya tek başına kodlanmış hâllerini yakalayamayabilir.\n\nSon çare olarak, dışarı çıkan metinlerde bilinen sırları maskeleyen küçük bir yardımcı kullan. Önce uzun sırları maskele: bir sır diğerinin parçasıysa kısa olanı önce değiştirmek, uzunun yarım kalmasına yol açar.`,
    ['Hangi test çıktılarında sır bulunabileceğini say', 'Bilinen sırları metinden maskele'],
    {
      exercise: 'maskele fonksiyonu bir metindeki gizli değerlerin tüm geçişlerini "***" ile değiştirsin. Boş sırları yok say. Sırlar birbirinin parçası olabilir: önce uzun olanı maskele. Düzenli ifade kullanma; split ve join ile çalış.',
      starter: r`export function maskele(metin: string, gizliler: string[]): string {
  return metin;
}
`,
      hints: ['Gizlileri uzunluğa göre azalan sırada sırala; sort sonucu kopya üzerinde yap.', 'Her sır için metin.split(sir).join("***") tüm geçişleri değiştirir.'],
      solutionText: 'Uzun sırı önce maskelemek, “abc123” içindeki “abc” kısmının önce değiştirilip “***123” bırakmasını önler. split/join kullanmak, sırdaki özel karakterlerin düzenli ifadeyi bozma riskini ortadan kaldırır.',
      solutionCode: r`export function maskele(metin: string, gizliler: string[]): string {
  const sirali = gizliler.filter((g) => g !== '').sort((a, b) => b.length - a.length);
  let sonuc = metin;
  for (const sir of sirali) {
    sonuc = sonuc.split(sir).join('***');
  }
  return sonuc;
}
`,
      example: r`import { defineConfig } from '@playwright/test';

export default defineConfig({
  use: {
    // Parola alanları ekran görüntülerinde ve trace anlık görüntülerinde gizlenir
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});

// Testte: ekran görüntüsünde hassas alanı gizle
// await expect(page).toHaveScreenshot({ mask: [page.getByLabel('Parola')] });
`,
      checks: [
        { call: "maskele('token=abc123 ve abc', ['abc123', 'abc'])", expected: 'token=*** ve ***' },
        { call: "maskele('parola: x.y', ['x.y'])", expected: 'parola: ***' },
        { call: "maskele('temiz metin', [''])", expected: 'temiz metin' },
        { call: "maskele('a a', ['a'])", expected: '*** ***' },
      ],
      sources: [auth, pw('Trace Viewer', 'trace-viewer')],
    }),

  // ───────────── Modül 10 · playwright-bdd temelleri ─────────────
  taLesson('ta-bdd-temel', 'ta-bdd-feature-step', 'Feature, scenario ve step definition',
    'Gherkin cümlesini bir step definition ile eşleştir.',
    `BDD’de davranış, iş diline yakın Gherkin cümleleriyle yazılır. Bir .feature dosyası Feature başlığı, bir veya daha çok Scenario ve her senaryoda Given (başlangıç durumu), When (eylem) ve Then (beklenen sonuç) adımlarından oluşur. Bu dosya testin okunabilir belgesidir ve çalıştırılabilir bir sözleşmedir.\n\nHer Gherkin cümlesi bir step definition ile eşleşmelidir: TypeScript’te Given('Etkinlik listesi açık', async ({ page }) => { ... }) biçiminde yazılan fonksiyon. Eşleşme bulunamazsa “undefined step”, birden çok eşleşme varsa “ambiguous step” hatası alırsın. İkisi de BDD’nin en sık karşılaşılan hatalarıdır ve Playwright’tan değil, Gherkin ile adım tanımları arasındaki uyumsuzluktan gelir.\n\nDers sonunda yazacağın fonksiyon, bir cümleyi kalıplarla eşleştirip bu iki hatayı ayırır. Kalıpta {string} tırnak içindeki bir metni, {int} tam sayıyı temsil eder.`,
    ['Given/When/Then rollerini ayır', 'Undefined ve ambiguous step hatalarının farkını açıkla'],
    {
      exercise: 'stepEsle fonksiyonu kalıp listesinde cümleye uyan kalıbın indeksini döndürsün. Kalıpta {string} "..." biçiminde tırnaklı metne, {int} ise (negatif olabilen) tam sayıya karşılık gelir; kalan metin harfi harfine eşleşir ve tam eşleşme aranır. Hiçbiri uymazsa -1; birden fazlası uyarsa "Belirsiz step" hatası fırlat.',
      starter: r`export function stepEsle(kaliplar: string[], cumle: string): number {
  return -1;
}
`,
      hints: ['Kalıbı düzenli ifadeye çevir: önce özel karakterleri kaçır, sonra {string} yerine "([^"]*)" ve {int} yerine (-?\\d+) koy.', 'Eşleşen indeksleri bir dizide topla; uzunluğuna göre -1, tek indeks veya hata döndür.'],
      solutionText: 'Kalıbı düzenli ifadeye çevirmek Cucumber ifadelerinin temel fikridir. Tam eşleşme için ^ ve $ kullanılır; eşleşme sayısını sayarak undefined ve ambiguous durumları ayrı ayrı yakalarsın.',
      solutionCode: r`function kalipRegex(kalip: string): RegExp {
  const kacisli = kalip.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
  const kaynak = kacisli.replace(/\{string\}/g, '"([^"]*)"').replace(/\{int\}/g, '(-?\\d+)');
  return new RegExp('^' + kaynak + '$');
}

export function stepEsle(kaliplar: string[], cumle: string): number {
  const eslesenler: number[] = [];
  kaliplar.forEach((kalip, index) => {
    if (kalipRegex(kalip).test(cumle)) eslesenler.push(index);
  });
  if (eslesenler.length > 1) throw new Error('Belirsiz step: ' + cumle);
  return eslesenler.length === 1 ? eslesenler[0] : -1;
}
`,
      example: r`# features/rezervasyon.feature
Feature: Rezervasyon

  Scenario: Müsait etkinliğe bilet alınır
    Given "Caz gecesi" etkinliği açık
    When 2 bilet için rezervasyon yapılır
    Then "Rezervasyon onaylandı" mesajı görünür

// steps/rezervasyon.steps.ts
import { createBdd } from 'playwright-bdd';
const { Given, When, Then } = createBdd();

Given('{string} etkinliği açık', async ({ page }, ad: string) => {
  await page.goto('/etkinlikler');
  await page.getByRole('link', { name: ad }).click();
});
`,
      checks: [
        { call: "stepEsle(['{string} etkinliği açık', '{int} bilet alınır'], '\"Caz\" etkinliği açık')", expected: 0 },
        { call: "stepEsle(['{string} etkinliği açık', '{int} bilet alınır'], '3 bilet alınır')", expected: 1 },
        { call: "stepEsle(['{string} etkinliği açık'], 'başka bir cümle')", expected: -1 },
        { call: "stepEsle(['{int} bilet alınır', '{int} bilet alınır'], '2 bilet alınır')", throws: true },
        { call: "stepEsle(['sepet (boş)'], 'sepet (boş)')", expected: 0 },
      ],
      sources: [bddFeatures, gherkin],
    }),
  taLesson('ta-bdd-temel', 'ta-bdd-config', 'createBdd, defineBddConfig ve bddgen',
    'playwright-bdd akışını kur: yapılandırma, üretim ve çalıştırma.',
    `playwright-bdd, .feature dosyalarını bddgen komutuyla yerel Playwright test dosyalarına dönüştürür ve çalıştırmayı Playwright runner’a bırakır. Yani ayrı bir Cucumber çalıştırıcısına gerek yoktur: Playwright’ın paralellik, fixture, trace ve rapor özelliklerinin hepsi geçerli kalır.\n\nAkış üç parçadır. playwright.config.ts içinde defineBddConfig({ features, steps }) çağrısı, hangi feature ve step dosyalarının kullanılacağını söyler ve dönen testDir’i Playwright yapılandırmasına verirsin. Step dosyalarında createBdd() ile Given, When ve Then fonksiyonlarını alırsın. Son olarak npx bddgen testleri üretir, npx playwright test çalıştırır; iki adım genellikle && ile birleştirilir.\n\nFeature veya step dosyasını değiştirdiğinde bddgen’i yeniden çalıştırmayı unutma: üretilmiş testler eski kalırsa yeni senaryo çalışmaz veya hata “undefined step” olarak görünür. Bu yüzden package.json içinde tek bir test betiği tanımla.`,
    ['bddgen ve playwright test sırasını açıkla', 'Etiket filtresiyle belirli senaryoları çalıştır'],
    {
      exercise: 'bddKomutu fonksiyonu seçeneklere göre bddgen ve playwright test komutunu && ile birleştirerek döndürsün. tags verilirse bddgen --tags "ifade" olarak, proje verilirse playwright test --project=ad olarak eklensin. Varsayılan komut "npx bddgen && npx playwright test" olsun.',
      starter: r`interface Secenek {
  tags?: string;
  proje?: string;
}

export function bddKomutu(s: Secenek = {}): string {
  return '';
}
`,
      hints: ['İki komutu ayrı ayrı kur: önce bddgen, sonra playwright test.', 'Son olarak ikisini " && " ile birleştir.'],
      solutionText: 'İki komutu ayrı kurmak, hangi seçeneğin hangi aşamaya ait olduğunu net tutar: etiket üretimi bddgen’de filtreler, proje seçimi Playwright’ta yapılır.',
      solutionCode: r`interface Secenek {
  tags?: string;
  proje?: string;
}

export function bddKomutu(s: Secenek = {}): string {
  let uret = 'npx bddgen';
  if (s.tags) uret += ' --tags "' + s.tags + '"';
  let calistir = 'npx playwright test';
  if (s.proje) calistir += ' --project=' + s.proje;
  return uret + ' && ' + calistir;
}
`,
      example: r`// playwright.config.ts
import { defineConfig } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const testDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: 'steps/**/*.ts',
});

export default defineConfig({
  testDir,
  use: { baseURL: 'http://127.0.0.1:3000' },
});

// package.json
// "scripts": { "test:bdd": "bddgen && playwright test" }
`,
      checks: [
        { call: 'bddKomutu()', expected: 'npx bddgen && npx playwright test' },
        { call: "bddKomutu({ tags: '@rezervasyon and not @yavas' })", expected: 'npx bddgen --tags "@rezervasyon and not @yavas" && npx playwright test' },
        { call: "bddKomutu({ proje: 'chromium' })", expected: 'npx bddgen && npx playwright test --project=chromium' },
      ],
      sources: [bddIndex, bddOptions],
    }),
  taLesson('ta-bdd-temel', 'ta-bdd-parametreler', 'Step parametreleri ve Cucumber expressions',
    'Cümledeki değerleri step fonksiyonuna tipli parametre olarak geçir.',
    `Step kalıplarındaki {string}, {int}, {float} ve {word} ifadeleri Cucumber expressions’tır. Cümledeki karşılık gelen değeri yakalar ve step fonksiyonuna ikinci ve sonraki argümanlar olarak, türüne uygun biçimde verir: {int} bir number, {string} tırnaklı metnin tırnaksız hâlidir. İlk argüman her zaman fixture’ları taşıyan nesnedir.\n\nPlaywright-style adımlarda fonksiyonun imzası şöyle olur: Given('{int} bilet seçilir', async ({ page }, adet: number) => { ... }). Parametre türünü TypeScript’te açıkça yazman gerekir; ifade türü ile fonksiyon imzası uyuşmazsa hata ancak çalışma sırasında ortaya çıkar. Bu yüzden her step’in parametre türünü kalıpla birlikte gözden geçir.\n\nDeğerleri cümleye gömmek ile tabloya koymak arasında bir denge vardır. Tek bir basit değer (etkinlik adı, bilet sayısı) cümlede okunaklıdır; çok sayıda alan içeren veri ise tabloya ait olur (sonraki modül).`,
    ['{string}, {int} ve {float} ifadelerini kullan', 'Yakalanan değerin türünü step imzasına yansıt'],
    {
      exercise: 'parametreCikar fonksiyonu kalıp ve cümleyi alıp yakalanan değerleri sırayla bir dizi olarak döndürsün. {string} tırnaksız metin, {int} ve {float} number olarak dönmeli. Cümle kalıpla tam eşleşmiyorsa null döndür.',
      starter: r`export function parametreCikar(kalip: string, cumle: string): (string | number)[] | null {
  return null;
}
`,
      hints: ['Kalıbı yakalama gruplu düzenli ifadeye çevir ve gruplara denk gelen türleri sırayla kaydet.', '{float} için (-?\\d+(?:\\.\\d+)?) kullan; Number() ile çevir.'],
      solutionText: 'Parametre türlerini kalıptaki sırayla kaydetmek, regex gruplarını doğru türe çevirmeyi sağlar. Tam eşleşme (^…$) olmadan “2 bilet” kalıbı “12 bileti” de eşleştirirdi.',
      solutionCode: r`type Tur = 'string' | 'int' | 'float';

export function parametreCikar(kalip: string, cumle: string): (string | number)[] | null {
  const turler: Tur[] = [];
  const kacisli = kalip.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
  const kaynak = kacisli.replace(/\{(string|int|float)\}/g, (_, tur: Tur) => {
    turler.push(tur);
    if (tur === 'string') return '"([^"]*)"';
    if (tur === 'int') return '(-?\\d+)';
    return '(-?\\d+(?:\\.\\d+)?)';
  });
  const eslesme = new RegExp('^' + kaynak + '$').exec(cumle);
  if (!eslesme) return null;
  return turler.map((tur, i) => (tur === 'string' ? eslesme[i + 1] : Number(eslesme[i + 1])));
}
`,
      example: r`import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';

const { Given, When, Then } = createBdd();

When('{int} bilet seçilir', async ({ page }, adet: number) => {
  await page.getByLabel('Bilet sayısı').selectOption(String(adet));
});

Then('toplam tutar {float} TL olarak görünür', async ({ page }, tutar: number) => {
  await expect(page.getByTestId('toplam')).toHaveText(tutar.toFixed(2) + ' TL');
});
`,
      checks: [
        { call: "parametreCikar('{int} bilet seçilir', '3 bilet seçilir')", expected: [3] },
        { call: "parametreCikar('{string} için {int} bilet', '\"Caz gecesi\" için 2 bilet')", expected: ['Caz gecesi', 2] },
        { call: "parametreCikar('toplam {float} TL', 'toplam 12.5 TL')", expected: [12.5] },
        { call: "parametreCikar('{int} bilet', '12 bileti')", expected: null },
        { call: "parametreCikar('sepet boş', 'sepet boş')", expected: [] },
      ],
      sources: [cucumberExpr, bddSteps],
    }),

  // ───────────── Modül 11 · BDD tasarımı ─────────────
  taLesson('ta-bdd-tasarim', 'ta-bdd-outline', 'Scenario Outline ve Examples',
    'Aynı akışı birden çok veriyle tek şablondan çalıştır.',
    `Aynı akışı farklı girdilerle doğruluyorsan, her biri için ayrı senaryo kopyalamak yerine Scenario Outline kullan. Şablon adımlarında <alan> yer tutucuları bulunur ve Examples tablosundaki her satır için ayrı bir senaryo üretilir. Böylece sınır değerleri ve geçersiz girdileri tek bir şablonda gösterirsin.\n\nÖrnek: bilet sayısı doğrulaması. “<adet> bilet seçilirse <sonuc> görünür” şablonu ve 0, 1, 4, 5 satırları, dört ayrı senaryo üretir. Her satır ayrı bir Playwright testi olarak çalışır ve raporda ayrı görünür; hangi satırın başarısız olduğunu hemen görürsün.\n\nOutline’ı aşırı kullanma. Satırlar yalnızca değerde değil davranışta farklılaşıyorsa (bir satırda hata, diğerinde başarı gibi farklı akışlar), ayrı senaryolar daha okunurdur. İyi bir Examples tablosu aynı akışın veri varyasyonunu gösterir.`,
    ['Scenario Outline ve Examples’ı doğru ayır', 'Şablon yer tutucularını satır verisiyle doldur'],
    {
      exercise: 'outlineAc fonksiyonu bir şablon cümlesini, başlık listesini ve veri satırlarını alıp her satır için doldurulmuş cümleyi döndürsün. <baslik> biçimindeki yer tutucular satırdaki aynı sıradaki değerle değiştirilir. Şablonda tanımsız bir yer tutucu varsa veya satırın uzunluğu başlıklardan farklıysa hata fırlat.',
      starter: r`export function outlineAc(sablon: string, basliklar: string[], satirlar: string[][]): string[] {
  return [];
}
`,
      hints: ['Önce her satırın uzunluğunu doğrula, sonra her başlığı replaceAll ile değiştir.', 'Değiştirmeden sonra "<" ile başlayan ve ">" ile biten kalıntı kaldıysa tanımsız yer tutucu vardır.'],
      solutionText: 'Doldurma sonrası kalan yer tutucuyu aramak, başlık yazım hatasını (örneğin <sonuç> yerine <sonuc>) hemen yakalar. Satır uzunluğu denetimi eksik hücreli tabloları sessiz bırakmaz.',
      solutionCode: r`export function outlineAc(sablon: string, basliklar: string[], satirlar: string[][]): string[] {
  return satirlar.map((satir) => {
    if (satir.length !== basliklar.length) throw new Error('Satır uzunluğu başlıklarla uyuşmuyor');
    let cumle = sablon;
    basliklar.forEach((baslik, i) => {
      cumle = cumle.replaceAll('<' + baslik + '>', satir[i]);
    });
    const kalinti = cumle.match(/<[^<>]+>/);
    if (kalinti) throw new Error('Tanımsız yer tutucu: ' + kalinti[0]);
    return cumle;
  });
}
`,
      example: r`Feature: Bilet sayısı doğrulaması

  Scenario Outline: Bilet sayısı sınırları
    Given Etkinlik sayfası açık
    When <adet> bilet seçilir
    Then "<mesaj>" görünür

    Examples:
      | adet | mesaj                                |
      | 0    | Bilet sayısı 1 ile 4 arasında olmalı |
      | 1    | Rezervasyon onaylandı                |
      | 4    | Rezervasyon onaylandı                |
      | 5    | Bilet sayısı 1 ile 4 arasında olmalı |
`,
      checks: [
        { call: "outlineAc('<adet> bilet -> <mesaj>', ['adet', 'mesaj'], [['0', 'hata'], ['2', 'tamam']])", expected: ['0 bilet -> hata', '2 bilet -> tamam'] },
        { call: "outlineAc('<a> ve <a>', ['a'], [['x']])", expected: ['x ve x'] },
        { call: "outlineAc('<a> <b>', ['a'], [['x']])", throws: true },
        { call: "outlineAc('<a>', ['a', 'b'], [['x']])", throws: true },
        { call: "outlineAc('sabit', ['a'], [])", expected: [] },
      ],
      sources: [gherkin, bddFeatures],
    }),
  taLesson('ta-bdd-tasarim', 'ta-bdd-tablo', 'Data table ve okunur senaryo dili',
    'Çok alanlı veriyi tabloyla ver ve nesne listesine çevir.',
    `Bir adımın birden çok alanlı veriye ihtiyacı varsa, cümleyi uzatmak yerine altına bir data table koyabilirsin: “Given şu etkinlikler var” ve altında ad, kapasite, fiyat sütunları. Step fonksiyonu tabloyu bir DataTable nesnesi olarak alır; hashes() ilk satırı başlık kabul edip her satırı bir nesneye çevirir.\n\nTablo, Examples’tan farklıdır. Examples senaryoyu çoğaltır (her satır ayrı bir test); data table ise tek bir adımın girdisidir ve senaryo bir kez çalışır. Veri hazırlama için tablo, aynı akışın varyasyonları için Outline kullan.\n\nOkunabilirlik BDD’nin asıl amacıdır. Senaryo, kullanıcı arayüzünün ayrıntılarını değil iş davranışını anlatmalıdır: “Giriş yap düğmesine tıklanır” yerine “üye olarak giriş yapılır”. Bir senaryoyu teknik bilgisi olmayan bir ekip arkadaşına okuttuğunda ne yaptığını anlıyorsa iyi yazılmıştır.`,
    ['Data table ile Scenario Outline farkını açıkla', 'Tabloyu nesne listesine çevir'],
    {
      exercise: 'tabloyuNesneye fonksiyonu ilk satırı başlık kabul eden bir string tablosunu nesne listesine çevirsin. Satır uzunluğu başlıktan farklıysa "N. satır başlıkla uyuşmuyor" (satır numarası veri satırlarında 1’den başlar) hatası fırlat. Yalnızca başlık varsa boş liste döndür; tablo tamamen boşsa hata fırlat.',
      starter: r`export function tabloyuNesneye(tablo: string[][]): Record<string, string>[] {
  return [];
}
`,
      hints: ['İlk satırı const [basliklar, ...satirlar] = tablo ile ayır.', 'Her satırı basliklar.map ile (başlık, değer) çiftlerine çevirip Object.fromEntries ile nesne yap.'],
      solutionText: 'Uzunluk denetimi, DataTable.hashes() ile aynı kısıtı uygular ve eksik hücre yüzünden sessizce undefined üretmeyi engeller. Hata mesajı satır numarasını verdiği için feature dosyasında sorunu hemen bulursun.',
      solutionCode: r`export function tabloyuNesneye(tablo: string[][]): Record<string, string>[] {
  if (tablo.length === 0) throw new Error('Tablo boş');
  const [basliklar, ...satirlar] = tablo;
  return satirlar.map((satir, index) => {
    if (satir.length !== basliklar.length) throw new Error((index + 1) + '. satır başlıkla uyuşmuyor');
    return Object.fromEntries(basliklar.map((baslik, i) => [baslik, satir[i]]));
  });
}
`,
      example: r`# features/etkinlik-listesi.feature
Scenario: Fiyata göre sıralanır
  Given şu etkinlikler var:
    | ad          | kapasite | fiyat |
    | Caz gecesi  | 100      | 150   |
    | Tiyatro     | 40       | 90    |
  When etkinlikler fiyata göre sıralanır
  Then ilk etkinlik "Tiyatro" olur

// steps/etkinlik.steps.ts
import { createBdd } from 'playwright-bdd';
import type { DataTable } from '@cucumber/cucumber';
const { Given } = createBdd();

Given('şu etkinlikler var:', async ({ request }, tablo: DataTable) => {
  for (const satir of tablo.hashes()) {
    await request.post('/api/test/etkinlikler', { data: satir });
  }
});
`,
      checks: [
        { call: "tabloyuNesneye([['ad', 'fiyat'], ['A', '1'], ['B', '2']])", expected: [{ ad: 'A', fiyat: '1' }, { ad: 'B', fiyat: '2' }] },
        { call: "tabloyuNesneye([['ad']])", expected: [] },
        { call: "tabloyuNesneye([['ad', 'fiyat'], ['A']])", throws: true },
        { call: 'tabloyuNesneye([])', throws: true },
      ],
      sources: [gherkin, bddGuide],
    }),
  taLesson('ta-bdd-tasarim', 'ta-bdd-tag-background', 'Tag, Background ve senaryo seçimi',
    'Etiketlerle senaryoları grupla; Background ile tekrarı azalt.',
    `Tag’ler, senaryoları gruplamak ve seçmek için kullanılan @etiketlerdir. @hizli, @rezervasyon, @yavas, @wip gibi etiketlerle CI’da hızlı bir alt küme, gece koşusunda ağır bir küme çalıştırabilirsin. playwright-bdd’de --tags veya defineBddConfig({ tags }) ile bir Cucumber etiket ifadesi verilir: '@rezervasyon and not @yavas'.\n\nBackground, bir feature’daki tüm senaryolarda ortak olan başlangıç adımlarını tek yerde toplar. Çok uzun bir Background, okuyucuyu senaryodan koparır; en fazla birkaç adım içermelidir. Bir senaryoda farklı bir başlangıç gerekiyorsa o senaryo muhtemelen ayrı bir feature’a aittir.\n\nEtiket disiplini gerekir: kontrolsüz etiketler zamanla anlamsızlaşır. Etiket sözlüğünü kısa tut ve @wip veya @skip gibi geçici etiketleri sahibi ve son tarihiyle kullan. Bir testi etiketle atlamak, onu silmenin gizlenmiş bir biçimidir.`,
    ['Etiket ifadesiyle senaryo seç', 'Background’ın doğru kullanımını tanımla'],
    {
      exercise: 'etiketFiltresi fonksiyonu senaryo listesinden, dahil listesindeki tüm etiketlere sahip ve haric listesindeki hiçbir etikete sahip olmayan senaryoların adlarını (girdi sırasıyla) döndürsün. dahil boşsa her senaryo uygun sayılır.',
      starter: r`interface Senaryo {
  ad: string;
  etiketler: string[];
}

export function etiketFiltresi(senaryolar: Senaryo[], dahil: string[], haric: string[]): string[] {
  return [];
}
`,
      hints: ['dahil.every(e => s.etiketler.includes(e)) boş dahil listesinde true döner.', 'haric için !haric.some(...) kullan.'],
      solutionText: 'every boş listede true döndüğü için “dahil boşsa hepsi” kuralı ekstra koşul gerektirmez. Mantık Cucumber’ın “@a and @b and not @c” ifadesinin sade bir karşılığıdır.',
      solutionCode: r`interface Senaryo {
  ad: string;
  etiketler: string[];
}

export function etiketFiltresi(senaryolar: Senaryo[], dahil: string[], haric: string[]): string[] {
  return senaryolar
    .filter((s) => dahil.every((e) => s.etiketler.includes(e)) && !haric.some((e) => s.etiketler.includes(e)))
    .map((s) => s.ad);
}
`,
      example: r`@rezervasyon
Feature: Rezervasyon

  Background:
    Given üye olarak giriş yapılmış

  @hizli
  Scenario: Tek bilet alınır
    When "Caz gecesi" için 1 bilet alınır
    Then rezervasyon onaylanır

  @yavas @odeme
  Scenario: Kartla ödeme tamamlanır
    When "Caz gecesi" için 2 bilet kartla alınır
    Then ödeme onayı görünür

# npx bddgen --tags "@rezervasyon and not @yavas" && npx playwright test
`,
      checks: [
        { call: "etiketFiltresi([{ ad: 'a', etiketler: ['@hizli'] }, { ad: 'b', etiketler: ['@hizli', '@yavas'] }], ['@hizli'], ['@yavas'])", expected: ['a'] },
        { call: "etiketFiltresi([{ ad: 'a', etiketler: ['@x'] }, { ad: 'b', etiketler: [] }], [], [])", expected: ['a', 'b'] },
        { call: "etiketFiltresi([{ ad: 'a', etiketler: ['@x'] }], ['@x', '@y'], [])", expected: [] },
      ],
      sources: [bddOptions, bddFeatures],
    }),

  // ───────────── Modül 12 · BDD fixtures ve hooks ─────────────
  taLesson('ta-bdd-ileri', 'ta-bddfx-baglam', 'Senaryo bağlamı ve fixture’lar',
    'Adımlar arasında durumu güvenli taşı.',
    `Bir senaryodaki adımlar çoğu zaman bilgi paylaşır: Given adımında oluşturulan rezervasyonun kimliği, Then adımında kullanılır. playwright-bdd’de bu paylaşım Playwright fixture’larıyla yapılır; her senaryo kendi fixture örnekleriyle çalışır ve senaryolar arasında durum sızmaz. Paylaşılan durum için bir bağlam (world) nesnesi fixture’ı tanımlarsın ve adımlar onu parametre olarak alır.\n\nTek bir senaryoya özel durumu modül düzeyinde bir değişkende saklama. Modül değişkenleri tüm testler arasında paylaşılır ve paralel çalışmada senaryolar birbirinin verisini ezer. Fixture ise test başına yeniden kurulur ve izolasyon verir.\n\nBağlam nesnesi okunamayan bir değer istendiğinde sessizce undefined dönmemelidir. “Bağlamda rezervasyon yok” diye açık bir hata, hangi adımın sırasının yanlış olduğunu hemen gösterir. Bu, adımların bağımsız yazılıp sonradan birleştirilmesindeki en yaygın hatayı yakalar.`,
    ['Senaryo bağlamını fixture olarak tanımla', 'Eksik bağlam değerinde okunur hata ver'],
    {
      exercise: 'SenaryoBaglami sınıfı yaz: yaz(anahtar, deger) değeri saklar, oku(anahtar) değeri döndürür ve anahtar yoksa "Bağlamda <anahtar> yok" hatası fırlatır, var(anahtar) boolean döndürür. Değer undefined olarak da yazılabilir ve bu “var” sayılır.',
      starter: r`export class SenaryoBaglami {
  yaz(anahtar: string, deger: unknown): void {}

  oku<T>(anahtar: string): T {
    throw new Error('Alıştırmayı tamamla');
  }

  var(anahtar: string): boolean {
    return false;
  }
}
`,
      hints: ['Değerleri bir Map<string, unknown> içinde sakla.', 'Var kontrolü için map.has kullan; undefined değer de var sayılır.'],
      solutionText: 'Map.has ile var kontrolü, undefined değeri “yok” saymaz. Okuma sırasında eksik anahtarda hata vermek, adım sırası hatalarını anlamlı bir mesajla yüzeye çıkarır.',
      solutionCode: r`export class SenaryoBaglami {
  private veri = new Map<string, unknown>();

  yaz(anahtar: string, deger: unknown): void {
    this.veri.set(anahtar, deger);
  }

  oku<T>(anahtar: string): T {
    if (!this.veri.has(anahtar)) throw new Error('Bağlamda ' + anahtar + ' yok');
    return this.veri.get(anahtar) as T;
  }

  var(anahtar: string): boolean {
    return this.veri.has(anahtar);
  }
}
`,
      example: r`// fixtures.ts
import { test as base, createBdd } from 'playwright-bdd';

type Baglam = { rezervasyonId?: string };

export const test = base.extend<{ baglam: Baglam }>({
  baglam: async ({}, use) => {
    await use({}); // her senaryo için yeni nesne
  },
});

export const { Given, When, Then } = createBdd(test);

// steps/rezervasyon.steps.ts
Given('{int} bilet için rezervasyon yapılmış', async ({ request, baglam }, adet: number) => {
  const yanit = await request.post('/api/test/rezervasyonlar', { data: { adet } });
  baglam.rezervasyonId = (await yanit.json()).id;
});
`,
      checks: [
        { call: "(() => { const b = new SenaryoBaglami(); b.yaz('id', 42); return b.oku<number>('id'); })()", expected: 42 },
        { call: "(() => { const b = new SenaryoBaglami(); return [b.var('x'), (b.yaz('x', undefined), b.var('x'))]; })()", expected: [false, true] },
        { call: "new SenaryoBaglami().oku('yok')", throws: true },
      ],
      sources: [bddFixtures, fixtures],
    }),
  taLesson('ta-bdd-ileri', 'ta-bddfx-hooks', 'Hooks kapsamı ve çalışma sırası',
    'Senaryo öncesi ve sonrası hook’ların sırasını ve etiket kapsamını bil.',
    `playwright-bdd, Cucumber’ın hook’larını destekler: BeforeScenario (Before) ve AfterScenario (After) her senaryo için, BeforeWorker (BeforeAll) ve AfterWorker her worker süreci için çalışır. Hook’lara etiket vererek yalnızca belirli senaryolarda çalışmasını sağlayabilirsin: BeforeScenario({ tags: '@mobil' }, async () => {}).\n\nÇalışma sırası kurallıdır. Before hook’ları tanımlandıkları sırada, After hook’ları ise tersten çalışır; bu, açılan kaynakların kapanışta tersten yıkılması ilkesidir. Hook etiketi tanımlıysa yalnızca o etikete sahip senaryolarda devreye girer.\n\nÖnemli bir ilke: hook’lar yerine mümkünse fixture kullan. Fixture hem kurulumu hem temizliği bir arada tutar, bağımlılıklarını açıkça bildirir ve yalnızca gerektiğinde kurulur. Hook, gizli bir global etki gibi davranır ve testi okuyan kişi çalıştığını fark etmeyebilir. Hook’u yalnızca gerçekten senaryo çapında, fixture’a sığmayan bir iş için kullan.`,
    ['Hook çalışma sırasını doğru tahmin et', 'Etiketli hook’ların kapsamını belirle'],
    {
      exercise: 'hookSirasi fonksiyonu hook tanımlarını ve senaryo etiketlerini alıp çalışacak hook adlarını sırayla döndürsün: önce tanım sırasıyla tüm "before" hook’ları, sonra tanım sırasının tersiyle tüm "after" hook’ları. etiket alanı olan hook yalnızca senaryo etiketlerinde bu etiket varsa çalışır; etiketsiz hook her zaman çalışır.',
      starter: r`interface Hook {
  ad: string;
  tur: 'before' | 'after';
  etiket?: string;
}

export function hookSirasi(hooklar: Hook[], senaryoEtiketleri: string[]): string[] {
  return [];
}
`,
      hints: ['Önce etiket uygunluğuna göre filtrele; sonra before ve after’ı ayır.', 'After listesini reverse etmeden önce kopyasını al.'],
      solutionText: 'Filtrelemeyi bir kez yapıp iki listeyi bundan türetmek, etiket kuralını tek yerde tutar. After hook’larının tersten çalışması, kurulumun tam tersi sırada yıkımı sağlar.',
      solutionCode: r`interface Hook {
  ad: string;
  tur: 'before' | 'after';
  etiket?: string;
}

export function hookSirasi(hooklar: Hook[], senaryoEtiketleri: string[]): string[] {
  const uygun = hooklar.filter((h) => !h.etiket || senaryoEtiketleri.includes(h.etiket));
  const once = uygun.filter((h) => h.tur === 'before').map((h) => h.ad);
  const sonra = uygun.filter((h) => h.tur === 'after').map((h) => h.ad).reverse();
  return [...once, ...sonra];
}
`,
      example: r`import { test as base, createBdd } from 'playwright-bdd';

export const test = base.extend({});
const { BeforeScenario, AfterScenario } = createBdd(test);

BeforeScenario(async ({ request }) => {
  await request.post('/api/test/sifirla');
});

BeforeScenario({ tags: '@mobil' }, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
});

AfterScenario(async ({ $testInfo }) => {
  console.log('Senaryo bitti:', $testInfo.title);
});
`,
      checks: [
        { call: "hookSirasi([{ ad: 'b1', tur: 'before' }, { ad: 'a1', tur: 'after' }, { ad: 'b2', tur: 'before' }, { ad: 'a2', tur: 'after' }], [])", expected: ['b1', 'b2', 'a2', 'a1'] },
        { call: "hookSirasi([{ ad: 'mobil', tur: 'before', etiket: '@mobil' }, { ad: 'temel', tur: 'before' }], ['@masaustu'])", expected: ['temel'] },
        { call: "hookSirasi([{ ad: 'mobil', tur: 'after', etiket: '@mobil' }], ['@mobil'])", expected: ['mobil'] },
      ],
      sources: [bddScenarioHooks, bddWorkerHooks],
    }),
  taLesson('ta-bdd-ileri', 'ta-bddfx-tekrar-step', 'Tekrar eden step’leri yönetme',
    'Çoğalan cümleleri bul; tek tanıma indir.',
    `Feature sayısı arttıkça aynı cümleler birçok senaryoda geçer: “üye olarak giriş yapılmış”, “etkinlik sayfası açık”. Aynı davranışı farklı kelimelerle yazmak, her biri için ayrı step tanımı gerektirir ve bakım yükünü katlar. Tersine, çok genel adımlar (“tıklanır”) senaryoyu arayüz ayrıntısına boğar.\n\nİki yönlü bir denge kur: iş davranışını anlatan, yeniden kullanılabilir adımlar yaz ve cümleleri bir sözlükte tek biçimde tut. “giriş yapılmış”, “oturum açılmış” ve “kullanıcı login olmuş” gibi eşanlamlıları tek ifadeye indir. Çok tekrar eden adım bir Background veya bir fixture adayıdır.\n\nBu işi elle yapmak yerine, feature dosyalarındaki adımları sayan basit bir denetim bile ekibe hangi cümlelerin çoğaldığını gösterir. Cümleleri Given, When, Then, And ve But anahtar kelimelerinden arındırıp karşılaştır: “And etkinlik açık” ile “Given etkinlik açık” aynı adımdır.`,
    ['Çoğalan step cümlelerini tespit et', 'Eşanlamlı cümleleri tek tanıma indir'],
    {
      exercise: 'tekrarEdenStepler fonksiyonu feature metnindeki step satırlarını (Given, When, Then, And, But ile başlayan, baştaki boşluklar önemsiz) anahtar kelimesiz hâliyle sayıp en az 2 kez geçenleri { step, adet } olarak döndürsün. Sıralama: adet azalan, eşitlikte step metni alfabetik (localeCompare olmadan, < karşılaştırmasıyla).',
      starter: r`interface Sayim {
  step: string;
  adet: number;
}

export function tekrarEdenStepler(feature: string): Sayim[] {
  return [];
}
`,
      hints: ['Her satırı trim et ve /^(Given|When|Then|And|But)\\s+(.+)$/ ile eşleştir.', 'Map ile say; filtrele ve sort içinde önce adet, sonra metin karşılaştır.'],
      solutionText: 'Anahtar kelimeyi atarak sayım yapmak, “Given” ile “And” biçimindeki aynı cümleleri birleştirir. Sıralamada karşılaştırma işlecini kullanmak, makineden bağımsız deterministik bir sıra verir.',
      solutionCode: r`interface Sayim {
  step: string;
  adet: number;
}

export function tekrarEdenStepler(feature: string): Sayim[] {
  const sayac = new Map<string, number>();
  for (const satir of feature.split('\n')) {
    const eslesme = /^(Given|When|Then|And|But)\s+(.+)$/.exec(satir.trim());
    if (!eslesme) continue;
    const step = eslesme[2].trim();
    sayac.set(step, (sayac.get(step) ?? 0) + 1);
  }
  return [...sayac]
    .filter(([, adet]) => adet >= 2)
    .map(([step, adet]) => ({ step, adet }))
    .sort((a, b) => b.adet - a.adet || (a.step < b.step ? -1 : a.step > b.step ? 1 : 0));
}
`,
      example: r`Feature: Rezervasyon iptali

  Scenario: Üye rezervasyonu iptal eder
    Given üye olarak giriş yapılmış
    And 2 bilet için rezervasyon yapılmış
    When rezervasyon iptal edilir
    Then "Rezervasyon iptal edildi" mesajı görünür

  Scenario: İptal edilen rezervasyon listeden kalkar
    Given üye olarak giriş yapılmış
    And 2 bilet için rezervasyon yapılmış
    When rezervasyon iptal edilir
    Then rezervasyon listesi boş olur
`,
      checks: [
        { call: "tekrarEdenStepler('Feature: X\\n  Given a\\n  When b\\n  Then c\\n  Given a\\n  And b\\n  Then c\\n  And c')", expected: [{ step: 'c', adet: 3 }, { step: 'a', adet: 2 }, { step: 'b', adet: 2 }] },
        { call: "tekrarEdenStepler('Given tek\\nWhen tek2')", expected: [] },
        { call: "tekrarEdenStepler('')", expected: [] },
      ],
      sources: [bddFeatures, bddGuide],
    }),
];

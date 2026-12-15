// Test Otomasyonu Academy · Modül 3-7: Playwright projesi, locator/assertion, kullanıcı akışları, veri/izolasyon, fixtures.
import { r, pw, ts, taLesson } from './ta-helpers.mjs';

export const playwrightModules = [
  ['ta-playwright-projesi', 'Giriş · Playwright projesi'],
  ['ta-locator', 'Giriş · Locator ve assertion'],
  ['ta-akislar', 'Giriş · Kullanıcı akışları'],
  ['ta-veri', 'Orta · Veri ve izolasyon'],
  ['ta-fixtures', 'Orta · Fixtures ve soyutlama'],
];

const intro = pw('Installation', 'intro');
const config = pw('Test configuration', 'test-configuration');
const writing = pw('Writing tests', 'writing-tests');
const running = pw('Running tests', 'running-tests');
const reporters = pw('Reporters', 'test-reporters');
const locators = pw('Locators', 'locators');
const bestPractices = pw('Best Practices', 'best-practices');
const assertions = pw('Assertions', 'test-assertions');
const actionability = pw('Auto-waiting', 'actionability');
const input = pw('Actions', 'input');
const dialogs = pw('Dialogs', 'dialogs');
const navigations = pw('Navigations', 'navigations');
const timeouts = pw('Timeouts', 'test-timeouts');
const downloads = pw('Downloads', 'downloads');
const isolation = pw('Isolation', 'browser-contexts');
const clock = pw('Clock', 'clock');
const fixtures = pw('Fixtures', 'test-fixtures');
const pom = pw('Page object models', 'pom');
const parallel = pw('Parallelism', 'test-parallel');

export const playwrightLessons = [
  // ───────────── Modül 3 · Playwright projesi ─────────────
  taLesson('ta-playwright-projesi', 'ta-pw-kurulum', 'Kurulum ve playwright.config.ts',
    'Yeni bir Playwright projesi kur ve yapılandırmayı yerel ile CI için ayır.',
    `Yeni bir proje için npm init playwright@latest komutu, @playwright/test paketini ekler, playwright.config.ts dosyasını ve örnek bir tests klasörünü oluşturur. Tarayıcı ikilileri ayrıca indirilir: npx playwright install chromium komutu yalnızca ihtiyacın olan tarayıcıyı kurar. CI makinelerinde sistem kütüphaneleri için install --with-deps seçeneği kullanılır.\n\nTüm davranış playwright.config.ts içindeki defineConfig çağrısında toplanır. testDir testlerin yerini, fullyParallel dosya içindeki testlerin de paralel koşmasını, retries başarısız testin yeniden denenme sayısını, workers eşzamanlı süreç sayısını belirler. use bloğundaki baseURL sayesinde testlerde page.goto('/etkinlikler') gibi göreli adresler yazarsın. webServer ise testten önce uygulamayı başlatır.\n\nYerel makine ile CI aynı yapılandırmayı paylaşmalı, ama ayarlar ortama göre farklılaşmalıdır: yerelde hızlı geri bildirim, CI’da ise kararlılık ve unutulmuş test.only’ye karşı koruma istenir. forbidOnly bu yüzden CI’da true olmalıdır.`,
    ['playwright.config.ts içindeki temel alanların işini açıkla', 'Yerel ve CI ortamı için farklı ayarları tek yapılandırmada yönet'],
    {
      exercise: 'projeAyari fonksiyonu ortam adına göre bir ayar nesnesi döndürsün. “yerel”: retries 0, forbidOnly false, reporter "list", workers tanımsız. “ci”: retries 2, forbidOnly true, reporter "html", workers 1. Bilinmeyen ortamda hata fırlat.',
      starter: r`interface Ayar {
  retries: number;
  forbidOnly: boolean;
  reporter: 'list' | 'html';
  workers?: number;
}

export function projeAyari(ortam: string): Ayar {
  throw new Error('Alıştırmayı tamamla');
}
`,
      hints: ['İki ortamı bir Record<string, Ayar> nesnesinde sakla ve ortam adıyla eriş.', 'Kayıt yoksa açık bir hata mesajıyla throw et; sessizce yerel ayara düşme.'],
      solutionText: 'Ayarları veri olarak tutmak, yeni ortam eklemeyi tek satırlık bir iş yapar. Bilinmeyen ortamda hata vermek, yanlış yazılmış bir CI değişkeninin sessizce yerel ayarla çalışmasını önler.',
      solutionCode: r`interface Ayar {
  retries: number;
  forbidOnly: boolean;
  reporter: 'list' | 'html';
  workers?: number;
}

const ayarlar: Record<string, Ayar> = {
  yerel: { retries: 0, forbidOnly: false, reporter: 'list' },
  ci: { retries: 2, forbidOnly: true, reporter: 'html', workers: 1 },
};

export function projeAyari(ortam: string): Ayar {
  const ayar = ayarlar[ortam];
  if (!ayar) throw new Error('Bilinmeyen ortam: ' + ortam);
  return ayar;
}
`,
      example: r`// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

const ci = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: ci,
  retries: ci ? 2 : 0,
  workers: ci ? 1 : undefined,
  reporter: ci ? 'html' : 'list',
  use: {
    baseURL: 'http://127.0.0.1:3000',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run start',
    url: 'http://127.0.0.1:3000',
    reuseExistingServer: !ci,
  },
});
`,
      checks: [
        { call: "projeAyari('yerel')", expected: { retries: 0, forbidOnly: false, reporter: 'list' } },
        { call: "projeAyari('ci')", expected: { retries: 2, forbidOnly: true, reporter: 'html', workers: 1 } },
        { call: "projeAyari('staging')", throws: true },
      ],
      sources: [intro, config],
    }),
  taLesson('ta-playwright-projesi', 'ta-pw-ilk-test', 'İlk test: test, expect ve page',
    'test, describe ve expect ile okunabilir bir test dosyası kur.',
    `Bir Playwright testi, @playwright/test paketinden gelen test fonksiyonuyla yazılır. İlk parametre testin adı, ikincisi ise fixture’ları alan async fonksiyondur. { page } yazdığında Playwright her test için temiz bir tarayıcı bağlamı ve yeni bir sayfa verir; testler birbirinin çerezini veya yerel verisini görmez.\n\nTest adı bir davranışı anlatmalıdır: “rezervasyon yapılır” iyi, “test1” kötüdür. test.describe ile ilişkili testleri gruplarsın; rapor ve filtreleme bu gruba göre çalışır. Her testte tek bir davranışı doğrula ve hatayı okuyan kişi neyin bozulduğunu addan anlayabilsin.\n\nasync/await burada zorunludur: page.goto, click, fill gibi her eylem bir Promise döndürür. await’i unutmak, testin işlem bitmeden ilerlemesine ve zamanlamaya bağlı sonuç vermesine yol açar. Playwright’ın no-floating-promises tarzı lint kuralları bu hatayı yakalar.`,
    ['test, describe ve expect’in rollerini ayırt et', 'Test adını davranış cümlesi olarak yaz'],
    {
      exercise: 'testPlani fonksiyonu “Özellik: davranış” biçimindeki satırları özelliğe göre gruplasın. Sonuç, özellik adından davranış listesine bir nesne olsun; davranışlar girdideki sırayı korusun. İki nokta üst üstesi olmayan satırda hata fırlat.',
      starter: r`export function testPlani(satirlar: string[]): Record<string, string[]> {
  return {};
}
`,
      hints: ['Her satırı ilk ": " ayracından böl; ayraç yoksa throw et.', 'Özellik daha önce görülmediyse boş bir dizi başlat, sonra davranışı push et.'],
      solutionText: 'İlk ayraçtan bölmek, davranış cümlesinde iki nokta geçse bile özelliği doğru ayırır. Sonuç nesnesi test.describe gruplarının planına doğrudan karşılık gelir.',
      solutionCode: r`export function testPlani(satirlar: string[]): Record<string, string[]> {
  const plan: Record<string, string[]> = {};
  for (const satir of satirlar) {
    const yer = satir.indexOf(': ');
    if (yer < 0) throw new Error('Geçersiz satır: ' + satir);
    const ozellik = satir.slice(0, yer);
    const davranis = satir.slice(yer + 2);
    (plan[ozellik] ??= []).push(davranis);
  }
  return plan;
}
`,
      example: r`import { test, expect } from '@playwright/test';

test.describe('Etkinlik arama', () => {
  test('anahtar kelimeyle eşleşen etkinlikleri listeler', async ({ page }) => {
    await page.goto('/etkinlikler');
    await page.getByRole('searchbox', { name: 'Etkinlik ara' }).fill('konser');
    await page.getByRole('button', { name: 'Ara' }).click();

    await expect(page.getByRole('listitem')).toHaveCount(3);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('3 sonuç');
  });
});
`,
      checks: [
        { call: "testPlani(['Arama: kelime ile bulur', 'Rezervasyon: iptal edilir', 'Arama: boşken hepsini listeler'])", expected: { Arama: ['kelime ile bulur', 'boşken hepsini listeler'], Rezervasyon: ['iptal edilir'] } },
        { call: "testPlani(['Giriş: hata: parola yanlış'])", expected: { Giriş: ['hata: parola yanlış'] } },
        { call: "testPlani(['ayracsiz'])", throws: true },
      ],
      sources: [writing, bestPractices],
    }),
  taLesson('ta-playwright-projesi', 'ta-pw-cli-rapor', 'CLI, UI modu ve HTML raporu',
    'Testleri komut satırından seç, çalıştır ve raporu incele.',
    `npx playwright test tüm testleri çalıştırır. Dosya yolu vererek tek dosyayı, -g ile başlığa göre tek testi, --project ile tek tarayıcı projesini seçebilirsin. --headed tarayıcıyı görünür açar; --ui ise testleri izleyebildiğin, zaman çizelgesinde gezebildiğin etkileşimli bir arayüz sunar. --debug Playwright Inspector ile adım adım ilerletir.\n\nÇalışma bitince HTML raporu playwright-report klasörüne yazılır ve npx playwright show-report ile açılır. Rapor başarısız testin hata mesajını, adımlarını, ekran görüntüsünü ve varsa trace dosyasını bir arada gösterir. Geçen, başarısız, atlanan ve flaky testler ayrı ayrı sayılır.\n\nKomutları tahmin etmek yerine yazıp betiğe dönüştürmek (package.json scripts) ekip içinde herkesin aynı şekilde çalışmasını sağlar. Bir testi yerelde yeniden üretmeden CI’da düzeltmeye çalışmak vakit kaybettirir; önce aynı komutu yerelde çalıştır.`,
    ['Dosya, başlık ve proje filtrelerini kullan', 'HTML raporunun ve UI modunun ne zaman işe yaradığını açıkla'],
    {
      exercise: 'komutUret fonksiyonu seçeneklere göre playwright komutu kursun. Sıra: "npx playwright test", dosya, -g "başlık", --project=ad, ardından ui true ise --ui, değilse headed true ise --headed. Verilmeyen parça komuta eklenmesin.',
      starter: r`interface Secenek {
  dosya?: string;
  baslik?: string;
  proje?: string;
  headed?: boolean;
  ui?: boolean;
}

export function komutUret(s: Secenek): string {
  return 'npx playwright test';
}
`,
      hints: ['Parçaları bir diziye topla ve sonunda boşlukla birleştir.', '--ui ve --headed birlikte yazılmaz; önce ui’ı kontrol et.'],
      solutionText: 'Parça dizisi kullanmak, çift boşluk ve fazladan ayraç sorunlarını ortadan kaldırır. ui seçeneği headed’i gölgelediği için ikisi aynı komutta yer almaz.',
      solutionCode: r`interface Secenek {
  dosya?: string;
  baslik?: string;
  proje?: string;
  headed?: boolean;
  ui?: boolean;
}

export function komutUret(s: Secenek): string {
  const parcalar = ['npx playwright test'];
  if (s.dosya) parcalar.push(s.dosya);
  if (s.baslik) parcalar.push('-g "' + s.baslik + '"');
  if (s.proje) parcalar.push('--project=' + s.proje);
  if (s.ui) parcalar.push('--ui');
  else if (s.headed) parcalar.push('--headed');
  return parcalar.join(' ');
}
`,
      example: r`# Tek dosya, tek tarayıcı
npx playwright test tests/arama.spec.ts --project=chromium

# Başlığa göre tek test, görünür tarayıcıda
npx playwright test -g "iptal edilir" --headed

# Etkileşimli UI modu ve ardından rapor
npx playwright test --ui
npx playwright show-report
`,
      checks: [
        { call: 'komutUret({})', expected: 'npx playwright test' },
        { call: "komutUret({ dosya: 'tests/arama.spec.ts', proje: 'chromium' })", expected: 'npx playwright test tests/arama.spec.ts --project=chromium' },
        { call: "komutUret({ baslik: 'iptal edilir', headed: true })", expected: 'npx playwright test -g "iptal edilir" --headed' },
        { call: 'komutUret({ headed: true, ui: true })', expected: 'npx playwright test --ui' },
      ],
      sources: [running, reporters],
    }),

  // ───────────── Modül 4 · Locator ve assertion ─────────────
  taLesson('ta-locator', 'ta-loc-erisilebilir-ad', 'getByRole ve erişilebilir ad',
    'Elementleri kullanıcının ve ekran okuyucunun gördüğü adla bul.',
    `getByRole, bir elementi rolü ve erişilebilir adıyla bulur: getByRole('button', { name: 'Kaydet' }). Bu, kullanıcının sayfayı algılama biçimine en yakın yöntemdir ve CSS sınıfı değişse bile kırılmaz. Üstelik bulamadığında uygulamanın erişilebilirlik sorununu da ortaya çıkarır: adı olmayan bir düğmeye ekran okuyucu da erişemez.\n\nErişilebilir ad şu sırayla hesaplanır: aria-labelledby ile gösterilen metin, sonra aria-label, sonra elementin içeriği, en son title özniteliği. Ad, name seçeneğinde varsayılan olarak büyük/küçük harfe duyarsız ve alt dize eşleşmesiyle denenir; tam eşleşme için exact: true kullanılır.\n\nÖrnek: <button aria-label="Sepeti aç">🛒</button> düğmesinin adı “Sepeti aç”tır; içerikteki emoji kullanılmaz. Bu sırayı bilmek, bir getByRole çağrısı neden eşleşmediğinde doğru yere bakmanı sağlar.`,
    ['getByRole için role ve name kavramlarını ayırt et', 'Erişilebilir adın hangi kaynaktan geldiğini belirle'],
    {
      exercise: 'erisilebilirAd fonksiyonu bir elementin erişilebilir adını hesaplasın: önce labelledByMetin, sonra ariaLabel, sonra icerik, sonra title. Değerlerin başındaki ve sonundaki boşlukları kırp; boş olanları atla. Hiçbiri yoksa null döndür.',
      starter: r`interface Oge {
  labelledByMetin?: string;
  ariaLabel?: string;
  icerik?: string;
  title?: string;
}

export function erisilebilirAd(oge: Oge): string | null {
  return null;
}
`,
      hints: ['Öncelik sırasını bir dizide tut: [oge.labelledByMetin, oge.ariaLabel, oge.icerik, oge.title].', 'Her adayı trim et; boş string’i “yok” say ama undefined ile birlikte.'],
      solutionText: 'Aday listesini öncelik sırasıyla dolaşmak, kuralı kodda görünür kılar. trim sonrası boşluk kontrolü, yalnızca boşluktan oluşan bir aria-label değerinin adı gölgelemesini önler.',
      solutionCode: r`interface Oge {
  labelledByMetin?: string;
  ariaLabel?: string;
  icerik?: string;
  title?: string;
}

export function erisilebilirAd(oge: Oge): string | null {
  const adaylar = [oge.labelledByMetin, oge.ariaLabel, oge.icerik, oge.title];
  for (const aday of adaylar) {
    const metin = aday?.trim();
    if (metin) return metin;
  }
  return null;
}
`,
      example: r`import { test, expect } from '@playwright/test';

test('sepet düğmesi erişilebilir adıyla bulunur', async ({ page }) => {
  await page.goto('/');
  // <button aria-label="Sepeti aç">🛒</button>
  await page.getByRole('button', { name: 'Sepeti aç' }).click();
  await expect(page.getByRole('dialog', { name: 'Sepetim' })).toBeVisible();
});
`,
      checks: [
        { call: "erisilebilirAd({ ariaLabel: 'Sepeti aç', icerik: '🛒' })", expected: 'Sepeti aç' },
        { call: "erisilebilirAd({ labelledByMetin: ' Ad ', ariaLabel: 'x' })", expected: 'Ad' },
        { call: "erisilebilirAd({ ariaLabel: '   ', icerik: 'Kaydet' })", expected: 'Kaydet' },
        { call: "erisilebilirAd({ title: 'İpucu' })", expected: 'İpucu' },
        { call: 'erisilebilirAd({})', expected: null },
      ],
      sources: [locators, pw('Accessibility testing', 'accessibility-testing')],
    }),
  taLesson('ta-locator', 'ta-loc-secim-sirasi', 'Locator seçim sırası: rol, etiket, metin, test id',
    'Her element için en dayanıklı locator’ı öncelik sırasıyla seç.',
    `Playwright ekibinin önerdiği sıra şöyledir: önce getByRole, form alanları için getByLabel, etiketsiz alanlar için getByPlaceholder, statik metinler için getByText, ve hiçbiri uygun değilse getByTestId. CSS ve XPath en sona kalır. Sıra, kullanıcının gördüğü şeyden uygulamanın iç yapısına doğru ilerler; ne kadar içeri inersen test o kadar kırılgan olur.\n\ngetByTestId, ekranda anlamlı bir rolü ya da metni olmayan elementler için meşru bir çıkış yoludur ve data-testid özniteliğini okur. Ancak her elemente test id eklemek, erişilebilirlik eksiklerini gizleyen bir alışkanlığa dönüşebilir. Önce elementin gerçekten bir rolü ve adı olup olmadığını sorgula.\n\nBu derste bir element tanımından en uygun locator kodunu üreteceksin. Aynı mantığı kod incelemesinde de uygula: bir PR’da page.locator('.btn-primary') görürsen sırayı hatırlat.`,
    ['Locator öncelik sırasını uygula', 'getByTestId’nin ne zaman gerekli olduğunu ayırt et'],
    {
      exercise: 'locatorOnerisi fonksiyonu bir element tanımından locator kodu döndürsün. Öncelik: rol+ad → getByRole(\'rol\', { name: \'ad\' }); etiket → getByLabel(\'etiket\'); metin → getByText(\'metin\'); testId → getByTestId(\'id\'). Hiçbir alan yoksa hata fırlat. Rol varsa ama ad yoksa getByRole(\'rol\') döndür.',
      starter: r`interface Oge {
  rol?: string;
  ad?: string;
  etiket?: string;
  metin?: string;
  testId?: string;
}

export function locatorOnerisi(oge: Oge): string {
  throw new Error('Alıştırmayı tamamla');
}
`,
      hints: ['if zincirini öncelik sırasıyla yaz: rol, etiket, metin, testId.', 'Rol varsa adın olup olmadığına göre iki farklı çıktı üret.'],
      solutionText: 'Sıralı if zinciri, önerilen öncelik sırasını kodun kendisinde belgeler. Hiçbir ipucu yoksa hata vermek, tanımı eksik bir elementin sessizce rastgele bir locator almasını engeller.',
      solutionCode: r`interface Oge {
  rol?: string;
  ad?: string;
  etiket?: string;
  metin?: string;
  testId?: string;
}

export function locatorOnerisi(oge: Oge): string {
  if (oge.rol && oge.ad) return "getByRole('" + oge.rol + "', { name: '" + oge.ad + "' })";
  if (oge.rol) return "getByRole('" + oge.rol + "')";
  if (oge.etiket) return "getByLabel('" + oge.etiket + "')";
  if (oge.metin) return "getByText('" + oge.metin + "')";
  if (oge.testId) return "getByTestId('" + oge.testId + "')";
  throw new Error('Locator için ipucu yok');
}
`,
      example: r`// Önerilen sıra (üstteki, alttakinden önce denenir)
page.getByRole('button', { name: 'Rezervasyon yap' });
page.getByLabel('E-posta');
page.getByPlaceholder('Etkinlik ara');
page.getByText('Rezervasyon onaylandı');
page.getByTestId('bilet-sayaci');
`,
      checks: [
        { call: "locatorOnerisi({ rol: 'button', ad: 'Kaydet', testId: 'k' })", expected: "getByRole('button', { name: 'Kaydet' })" },
        { call: "locatorOnerisi({ rol: 'navigation' })", expected: "getByRole('navigation')" },
        { call: "locatorOnerisi({ etiket: 'E-posta', metin: 'x' })", expected: "getByLabel('E-posta')" },
        { call: "locatorOnerisi({ testId: 'bilet-sayaci' })", expected: "getByTestId('bilet-sayaci')" },
        { call: 'locatorOnerisi({})', throws: true },
      ],
      sources: [locators, bestPractices],
    }),
  taLesson('ta-locator', 'ta-loc-kirilgan', 'Kırılgan locator’ları tanı',
    'Uygulamanın iç yapısına bağlı seçicileri kod incelemesinde yakala.',
    `Kırılgan bir locator, kullanıcıyı ilgilendirmeyen bir değişiklikle bozulan locator’dır: sınıf adı yeniden adlandırılır, bir sarmalayıcı div eklenir, liste sırası değişir. Tipik işaretleri şunlardır: ebeveyn-çocuk zincirleri (div > div > span), nth-child veya index’e bağlı seçim, mutlak XPath ve stil amaçlı CSS sınıfları (.btn-primary, .mt-4).\n\nBu seçicilerin ortak sorunu, doğruluğu görsel yapıdan türetmeleridir. Bir tasarım yenilemesi davranışı değiştirmediği hâlde tüm paketi kırar. Daha kötüsü, yanlış elemente de eşleşip testin yanlış sebeple geçmesine neden olabilir.\n\nTamamen yasak değildir: başka seçenek yoksa stabil bir data-testid veya yapısal bir kapsam (örneğin bir bölümün içinde aramak) kabul edilebilir. Önemli olan, seçimi bilinçli yapmak ve kırılganlığı kod incelemesinde görünür kılmaktır.`,
    ['Kırılgan seçicinin işaretlerini say', 'Locator’ı davranışa bağlı bir alternatifle değiştir'],
    {
      exercise: 'kirilganMi fonksiyonu bir seçici metnine bakıp kırılgansa true döndürsün. Kırılgan sayılacaklar: " > " içeren zincirler, nth-child veya nth-of-type içerenler, "//" ile başlayan XPath ve nokta ile başlayan sınıf seçicileri. getByRole(...), getByLabel(...) ve [data-testid=...] biçimleri kırılgan değildir.',
      starter: r`export function kirilganMi(secici: string): boolean {
  return false;
}
`,
      hints: ['Önce secici.trim() ile başındaki boşlukları at.', 'startsWith, includes ve bir düzenli ifadeyle dört işareti ayrı ayrı kontrol et.'],
      solutionText: 'Her kuralı ayrı bir koşul olarak yazmak, yeni bir kırılganlık işareti eklemeyi kolaylaştırır. Test amaçlı öznitelikler ve rol tabanlı locator’lar yapıya değil davranışa bağlı olduğu için dışarıda kalır.',
      solutionCode: r`export function kirilganMi(secici: string): boolean {
  const s = secici.trim();
  if (s.startsWith('//')) return true;
  if (s.includes(' > ')) return true;
  if (s.includes('nth-child') || s.includes('nth-of-type')) return true;
  if (s.startsWith('.')) return true;
  return false;
}
`,
      example: r`// Kırılgan
page.locator('div.card > div:nth-child(2) > button.btn-primary');
page.locator('//div[3]/span');

// Dayanıklı
page.getByRole('button', { name: 'Rezervasyon yap' });
page.getByRole('listitem').filter({ hasText: 'Caz gecesi' }).getByRole('button');
`,
      checks: [
        { call: "kirilganMi('.btn-primary')", expected: true },
        { call: "kirilganMi('div > div > span')", expected: true },
        { call: "kirilganMi('li:nth-child(2)')", expected: true },
        { call: "kirilganMi('//div[3]/span')", expected: true },
        { call: "kirilganMi('[data-testid=bilet-sayaci]')", expected: false },
        { call: "kirilganMi(\"getByRole('button', { name: 'Kaydet' })\")", expected: false },
      ],
      sources: [locators, bestPractices],
    }),
  taLesson('ta-locator', 'ta-assert-web-first', 'Web-first assertion ve strictness',
    'Otomatik yeniden deneyen assertion’ları kullan ve strict mode hatasını oku.',
    `await expect(locator).toBeVisible() gibi web-first assertion’lar, koşul sağlanana kadar belirli bir süre yeniden dener. expect(await locator.isVisible()).toBe(true) ise değeri bir kez okur ve o an için yanlışsa hemen başarısız olur. İlkinin kararlı, ikincisinin flaky olmasının sebebi budur. Kural basit: locator’ı expect’e ver, değeri sen okuma.\n\nPlaywright locator’ları ayrıca strict’tir. Bir locator birden fazla elemente eşleşirken click veya fill gibi tek elementli bir eylem çağırırsan “strict mode violation” hatası alırsın. Bu hata bir sorun değil, korumadır: yanlış elemente tıklayan sessiz bir testten iyidir. Çözüm locator’ı daraltmaktır: filter({ hasText }), bir kapsam içinde arama veya nth ile bilinçli seçim.\n\nHata mesajında kaç elemente eşleştiğini ve hangilerinin olduğunu görürsün; önce bunu oku, sonra sıfır eşleşme ile çoklu eşleşmeyi ayır.`,
    ['Web-first assertion ile elle okunan değeri ayırt et', 'Strict mode ihlalinin nedenini ve çözümünü açıkla'],
    {
      exercise: 'eslesmeDurumu fonksiyonu bir locator’ın eşleştiği element sayısına göre mesaj döndürsün. 0 ise "Bulunamadı", 1 ise "Tek eşleşme", 1’den fazla ise "Strict mode ihlali: N eleman". Sayı negatif veya tam sayı değilse hata fırlat.',
      starter: r`export function eslesmeDurumu(sayi: number): string {
  return '';
}
`,
      hints: ['Önce Number.isInteger(sayi) ve sayi >= 0 koşulunu doğrula.', 'Üç durumu if ile ayır; son durumda sayıyı mesaja ekle.'],
      solutionText: 'Geçersiz girdiyi başta reddetmek, sonraki dalların her zaman anlamlı bir sayıyla çalışmasını sağlar. Üç durum Playwright’ın gerçek davranışıyla birebir örtüşür.',
      solutionCode: r`export function eslesmeDurumu(sayi: number): string {
  if (!Number.isInteger(sayi) || sayi < 0) throw new Error('Geçersiz eşleşme sayısı: ' + sayi);
  if (sayi === 0) return 'Bulunamadı';
  if (sayi === 1) return 'Tek eşleşme';
  return 'Strict mode ihlali: ' + sayi + ' eleman';
}
`,
      example: r`import { test, expect } from '@playwright/test';

test('rezervasyon onay mesajı görünür', async ({ page }) => {
  await page.goto('/rezervasyon/42');

  // Doğru: yeniden dener
  await expect(page.getByRole('status')).toHaveText('Rezervasyon onaylandı');

  // Yanlış: değeri bir kez okur, flaky olur
  // expect(await page.getByRole('status').textContent()).toBe('Rezervasyon onaylandı');

  // Strict mode: iki "Sil" düğmesi varsa önce daralt
  await page.getByRole('listitem').filter({ hasText: 'Caz gecesi' }).getByRole('button', { name: 'Sil' }).click();
});
`,
      checks: [
        { call: 'eslesmeDurumu(0)', expected: 'Bulunamadı' },
        { call: 'eslesmeDurumu(1)', expected: 'Tek eşleşme' },
        { call: 'eslesmeDurumu(3)', expected: 'Strict mode ihlali: 3 eleman' },
        { call: 'eslesmeDurumu(-1)', throws: true },
        { call: 'eslesmeDurumu(1.5)', throws: true },
      ],
      sources: [assertions, locators],
    }),

  // ───────────── Modül 5 · Kullanıcı akışları ─────────────
  taLesson('ta-akislar', 'ta-akis-form', 'Form doldurma ve doğrulama mesajları',
    'Formu hem geçerli hem geçersiz verilerle test et.',
    `fill bir alanı temizleyip değeri yazar ve alan boşsa veya düzenlenemezse otomatik bekler. pressSequentially tuş vuruşlarını tek tek gönderir; yalnızca uygulamanın her tuşa tepki verdiği (otomatik tamamlama gibi) durumlarda gerekir. Seçim kutuları için selectOption, onay kutuları için check ve uncheck kullanılır; check eylemi sonunda durumu kendisi doğrular.\n\nForm testlerinde en sık yapılan hata yalnızca mutlu yolu denemektir. Her doğrulama kuralı için en az bir olumsuz vaka yaz: boş ad, hatalı e-posta, sınır dışı bilet sayısı. Hata mesajı doğru alanla ilişkilendirilmiş mi diye de bak; mesajın görünür olması yeterli değil, erişilebilir ad üzerinden alanla bağlanmalıdır.\n\nBu dersteki fonksiyon, uygulamanın doğrulama kurallarının bir modelidir. Gerçek testte aynı vaka tablosunu hem bu kurallar hem de arayüz üzerinden sürebilirsin.`,
    ['Form alanlarını fill, selectOption ve check ile doldur', 'Her kural için olumsuz test vakası belirle'],
    {
      exercise: 'formHatalari fonksiyonu bir rezervasyon formunu denetlesin ve alan adından Türkçe mesaja bir nesne döndürsün. ad (kırpılmış) boşsa "Ad zorunlu"; eposta basit bir biçime (x@y.z) uymuyorsa "Geçerli bir e-posta gir"; adet 1 ile 4 arasında bir tam sayı değilse "Bilet sayısı 1 ile 4 arasında olmalı". Hata yoksa boş nesne döndür.',
      starter: r`interface Form {
  ad: string;
  eposta: string;
  adet: number;
}

export function formHatalari(f: Form): Record<string, string> {
  return {};
}
`,
      hints: ['E-posta için /^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/ gibi basit bir düzenli ifade yeterlidir.', 'Number.isInteger(f.adet) ile hem ondalığı hem NaN’ı elersin.'],
      solutionText: 'Her kural kendi alanına yazıldığı için bir form birden çok hatayı aynı anda döndürür; testte hangi mesajın hangi alana ait olduğunu ayrı ayrı doğrulayabilirsin.',
      solutionCode: r`interface Form {
  ad: string;
  eposta: string;
  adet: number;
}

export function formHatalari(f: Form): Record<string, string> {
  const hatalar: Record<string, string> = {};
  if (f.ad.trim() === '') hatalar.ad = 'Ad zorunlu';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.eposta)) hatalar.eposta = 'Geçerli bir e-posta gir';
  if (!Number.isInteger(f.adet) || f.adet < 1 || f.adet > 4) hatalar.adet = 'Bilet sayısı 1 ile 4 arasında olmalı';
  return hatalar;
}
`,
      example: r`import { test, expect } from '@playwright/test';

test('geçersiz e-posta hata mesajı gösterir', async ({ page }) => {
  await page.goto('/rezervasyon');
  await page.getByLabel('Ad').fill('Ada');
  await page.getByLabel('E-posta').fill('ada-at-ornek');
  await page.getByLabel('Bilet sayısı').selectOption('2');
  await page.getByRole('checkbox', { name: 'Koşulları kabul ediyorum' }).check();
  await page.getByRole('button', { name: 'Rezervasyon yap' }).click();

  await expect(page.getByText('Geçerli bir e-posta gir')).toBeVisible();
  await expect(page).toHaveURL(/\/rezervasyon$/);
});
`,
      checks: [
        { call: "formHatalari({ ad: 'Ada', eposta: 'ada@ornek.com', adet: 2 })", expected: {} },
        { call: "formHatalari({ ad: '  ', eposta: 'ada-at', adet: 5 })", expected: { ad: 'Ad zorunlu', eposta: 'Geçerli bir e-posta gir', adet: 'Bilet sayısı 1 ile 4 arasında olmalı' } },
        { call: "formHatalari({ ad: 'Ada', eposta: 'a@b.c', adet: 2.5 })", expected: { adet: 'Bilet sayısı 1 ile 4 arasında olmalı' } },
      ],
      sources: [input, bestPractices],
    }),
  taLesson('ta-akislar', 'ta-akis-navigasyon-dialog', 'Navigasyon, URL ve dialog',
    'Sayfa geçişlerini URL üzerinden doğrula; dialog’u eylemden önce dinle.',
    `page.goto adresi açar; baseURL tanımlıysa göreli yol yeterlidir. Tıklamayla başlayan navigasyonu beklemek için ayrıca bir şey yazmana gerek yoktur: Playwright eylemden sonra başlayan navigasyonu bekler. Sonucu expect(page).toHaveURL ile doğrula; bu assertion de yeniden dener.\n\nURL’yi yalnızca bütün metin olarak karşılaştırmak kırılgandır. Yol ve sorgu parametrelerini ayrı doğrula: filtre veya sayfa numarası gibi durumlar çoğunlukla sorgu dizesinde taşınır. Sıralamaya bağlı olmayan kontrol için URL’yi ayrıştırıp parametreleri karşılaştır.\n\nconfirm, alert ve prompt dialog’ları varsayılan olarak otomatik kapatılır. Bir dialog’a tepki vermen gerekiyorsa page.on('dialog', ...) dinleyicisini dialog’u açan eylemden önce kaydet; sonra kaydedersen olay çoktan kaçmış olur. Yeni sekme açan bağlantılar için context.waitForEvent('page') kullanılır.`,
    ['URL’nin yol ve sorgu bölümlerini ayrı doğrula', 'Dialog dinleyicisini doğru sırada kaydet'],
    {
      exercise: 'urlCoz fonksiyonu tam bir adresi ayrıştırıp { yol, sorgu } nesnesi döndürsün. yol, pathname değeridir; sorgu, parametre adından değere bir nesnedir (aynı ad tekrarlanırsa son değer geçerli). Geçersiz adreste hata fırlat.',
      starter: r`interface Cozum {
  yol: string;
  sorgu: Record<string, string>;
}

export function urlCoz(adres: string): Cozum {
  return { yol: '', sorgu: {} };
}
`,
      hints: ['new URL(adres) geçersiz adreste kendisi TypeError fırlatır.', 'url.searchParams.forEach veya Object.fromEntries(url.searchParams) kullan.'],
      solutionText: 'Yerleşik URL sınıfı kodlanmış karakterleri ve sorgu dizesini doğru ayrıştırır; elle bölmekten çok daha güvenlidir. Object.fromEntries aynı adlı parametrede son değeri tutar.',
      solutionCode: r`interface Cozum {
  yol: string;
  sorgu: Record<string, string>;
}

export function urlCoz(adres: string): Cozum {
  const url = new URL(adres);
  return { yol: url.pathname, sorgu: Object.fromEntries(url.searchParams) };
}
`,
      example: r`import { test, expect } from '@playwright/test';

test('filtre sorgu parametresine yansır', async ({ page }) => {
  await page.goto('/etkinlikler');
  await page.getByRole('combobox', { name: 'Kategori' }).selectOption('muzik');
  await expect(page).toHaveURL(/kategori=muzik/);
});

test('silme onayı kabul edilir', async ({ page }) => {
  await page.goto('/rezervasyonlarim');
  // Dinleyici, dialog’u açan tıklamadan ÖNCE kaydedilir
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'İptal et' }).click();
  await expect(page.getByText('Rezervasyon iptal edildi')).toBeVisible();
});
`,
      checks: [
        { call: "urlCoz('http://127.0.0.1:3000/etkinlikler?kategori=muzik&sayfa=2')", expected: { yol: '/etkinlikler', sorgu: { kategori: 'muzik', sayfa: '2' } } },
        { call: "urlCoz('http://x.test/a')", expected: { yol: '/a', sorgu: {} } },
        { call: "urlCoz('http://x.test/a?k=1&k=2')", expected: { yol: '/a', sorgu: { k: '2' } } },
        { call: "urlCoz('adres degil')", throws: true },
      ],
      sources: [navigations, dialogs],
    }),
  taLesson('ta-akislar', 'ta-akis-bekleme', 'Auto-waiting ve sabit beklemeden kaçınma',
    'Eylemin otomatik beklediği koşulları bil; waitForTimeout’u kod incelemesinde yakala.',
    `Playwright bir eylemi yapmadan önce actionability kontrollerini bekler: element eklenmiş, görünür, kararlı (animasyon bitmiş), etkin ve başka bir element tarafından örtülmemiş olmalıdır. Bu yüzden çoğu zaman ek bekleme yazmana gerek kalmaz. Beklemeler iki ayrı zaman aşımıyla sınırlıdır: eylem zaman aşımı ve testin toplam zaman aşımı (varsayılan 30 saniye).\n\npage.waitForTimeout(3000) gibi sabit bekleme, “bu kadar süre sonra hazır olur” tahminidir. Makine yavaşsa yetmez, hızlıysa boşuna zaman harcar; flaky testin en yaygın kaynağıdır. Bunun yerine bir olayı veya koşulu bekle: expect(locator), page.waitForResponse, page.waitForURL.\n\nZaman aşımını artırmak çoğu zaman belirtiyi gizler. Önce neyin beklendiğini bul; gerçekten yavaş bir işlem varsa yalnızca o assertion için expect(locator).toBeVisible({ timeout: 10000 }) gibi hedefli bir süre ver.`,
    ['Actionability kontrollerini say', 'Sabit beklemeyi olay veya koşul beklemesiyle değiştir'],
    {
      exercise: 'sabitBeklemeleriBul fonksiyonu bir test kaynağındaki waitForTimeout( çağrılarının 1 tabanlı satır numaralarını döndürsün. Yorum satırlarındaki (// ile başlayan, baştaki boşluklar hariç) çağrıları sayma.',
      starter: r`export function sabitBeklemeleriBul(kaynak: string): number[] {
  return [];
}
`,
      hints: ['kaynak.split("\\n") ile satırlara böl ve her satırı index ile dolaş.', 'Satırı trim et; "//" ile başlıyorsa atla, aksi hâlde includes("waitForTimeout(") kontrol et.'],
      solutionText: 'Satır satır tarama, hatanın tam yerini gösterdiği için kod incelemesi aracına dönüşebilir. Yorum satırlarını atlamak, kasıtlı olarak bırakılmış açıklamaların yanlış alarm üretmesini önler.',
      solutionCode: r`export function sabitBeklemeleriBul(kaynak: string): number[] {
  const bulunanlar: number[] = [];
  kaynak.split('\n').forEach((satir, index) => {
    const temiz = satir.trim();
    if (temiz.startsWith('//')) return;
    if (temiz.includes('waitForTimeout(')) bulunanlar.push(index + 1);
  });
  return bulunanlar;
}
`,
      example: r`import { test, expect } from '@playwright/test';

test('arama sonuçları gelir', async ({ page }) => {
  await page.goto('/etkinlikler');
  const yanit = page.waitForResponse((y) => y.url().includes('/api/etkinlikler') && y.ok());
  await page.getByRole('button', { name: 'Ara' }).click();
  await yanit;

  // await page.waitForTimeout(3000);   // Yanlış: tahmine dayalı bekleme
  await expect(page.getByRole('listitem')).not.toHaveCount(0);
});
`,
      checks: [
        { call: "sabitBeklemeleriBul('await page.goto(\"/\");\\nawait page.waitForTimeout(500);\\nawait x();\\nawait page.waitForTimeout(1);')", expected: [2, 4] },
        { call: "sabitBeklemeleriBul('  // await page.waitForTimeout(100);\\nawait ok();')", expected: [] },
        { call: "sabitBeklemeleriBul('')", expected: [] },
      ],
      sources: [actionability, timeouts],
    }),
  taLesson('ta-akislar', 'ta-akis-dosya', 'Dosya yükleme ve indirme',
    'setInputFiles ile yüklemeyi, download olayıyla indirmeyi test et.',
    `Dosya yüklemek için input[type=file] elementine setInputFiles verirsin: tek dosya yolu, çoklu dosya veya bellekteki bir Buffer ile { name, mimeType, buffer } nesnesi. Gerçek dosya oluşturmak zorunda değilsin; küçük bir Buffer ile geçerli ve geçersiz içerikleri hızla üretebilirsin. Dosya seçiciyi bir düğme açıyorsa page.waitForEvent('filechooser') ile yakalanır.\n\nİndirme testinde, indirmeyi başlatan eylemden önce page.waitForEvent('download') çağrısını başlat (await etmeden), sonra tıkla ve Promise’i bekle. Ardından download.suggestedFilename() ile dosya adını doğrula; içeriği okumak gerekirse download.path() geçici dosyayı verir.\n\nYükleme alanlarında olumsuz vakalar değerlidir: izin verilmeyen uzantı, boyut aşımı, boş dosya. Kural kümesi sunucuda da uygulanır; UI testinde mesajı, API testinde durum kodunu doğrularsın.`,
    ['setInputFiles ve download olayını kullan', 'Dosya doğrulama kurallarını olumsuz vakalara çevir'],
    {
      exercise: 'dosyaKontrol fonksiyonu bir yüklemeyi denetlesin. Uzantı (büyük/küçük harfe duyarsız) izinli listede yoksa "Desteklenmeyen dosya türü: .xxx"; boyut azami değeri aşıyorsa "Dosya çok büyük: en fazla N KB"; sorun yoksa null döndür. Uzantı kontrolü boyuttan önce yapılır. Uzantısı olmayan dosya adında "Desteklenmeyen dosya türü: yok" döndür.',
      starter: r`export function dosyaKontrol(ad: string, boyutKb: number, izinli: string[], azamiKb: number): string | null {
  return null;
}
`,
      hints: ['Uzantıyı ad.lastIndexOf(".") ile bul; nokta yoksa uzantı “yok” sayılır.', 'izinli listeyi de küçük harfe çevirerek karşılaştır.'],
      solutionText: 'Uzantıyı küçük harfe çevirmek “RAPOR.PDF” gibi adları da doğru işler. Sıralı kontrol, aynı anda iki sorun varsa her zaman aynı mesajı üretir; bu da testi deterministik yapar.',
      solutionCode: r`export function dosyaKontrol(ad: string, boyutKb: number, izinli: string[], azamiKb: number): string | null {
  const nokta = ad.lastIndexOf('.');
  if (nokta < 0 || nokta === ad.length - 1) return 'Desteklenmeyen dosya türü: yok';
  const uzanti = ad.slice(nokta).toLowerCase();
  if (!izinli.map((i) => i.toLowerCase()).includes(uzanti)) return 'Desteklenmeyen dosya türü: ' + uzanti;
  if (boyutKb > azamiKb) return 'Dosya çok büyük: en fazla ' + azamiKb + ' KB';
  return null;
}
`,
      example: r`import { test, expect } from '@playwright/test';

test('profil fotoğrafı yüklenir', async ({ page }) => {
  await page.goto('/profil');
  await page.getByLabel('Profil fotoğrafı').setInputFiles({
    name: 'foto.png',
    mimeType: 'image/png',
    buffer: Buffer.from('küçük test içeriği'),
  });
  await expect(page.getByText('foto.png yüklendi')).toBeVisible();
});

test('bilet PDF olarak indirilir', async ({ page }) => {
  await page.goto('/rezervasyon/42');
  const indirme = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Bileti indir' }).click();
  expect((await indirme).suggestedFilename()).toBe('bilet-42.pdf');
});
`,
      checks: [
        { call: "dosyaKontrol('foto.PNG', 100, ['.png', '.jpg'], 500)", expected: null },
        { call: "dosyaKontrol('virus.exe', 10, ['.png'], 500)", expected: 'Desteklenmeyen dosya türü: .exe' },
        { call: "dosyaKontrol('buyuk.png', 900, ['.png'], 500)", expected: 'Dosya çok büyük: en fazla 500 KB' },
        { call: "dosyaKontrol('uzantisiz', 1, ['.png'], 500)", expected: 'Desteklenmeyen dosya türü: yok' },
        { call: "dosyaKontrol('a.exe', 900, ['.png'], 500)", expected: 'Desteklenmeyen dosya türü: .exe' },
      ],
      sources: [input, downloads],
    }),

  // ───────────── Modül 6 · Veri ve izolasyon ─────────────
  taLesson('ta-veri', 'ta-veri-fabrika', 'Test verisi fabrikası',
    'Varsayılanlı ve geçersiz kılınabilir test verisi üret.',
    `Testlerde aynı nesneyi her yerde elle yazmak hem gürültü hem bakım yüküdür. Veri fabrikası, geçerli bir varsayılan nesne üretir ve testin yalnızca önemsediği alanı geçersiz kılmana izin verir: etkinlikOlustur(1, { kapasite: 0 }). Testi okuyan kişi, o testte hangi alanın önemli olduğunu hemen görür.\n\nFabrika deterministik olmalıdır. Rastgele değerler hata ayıklamayı zorlaştırır; bir test başarısız olduğunda aynı veriyi yeniden üretemezsin. Benzersizlik gerekiyorsa rastgele değer yerine sıra numarası veya worker ve test indeksi kullan. Veri üretirken yalnızca test için üretilmiş, gerçek kişi içermeyen değerler seç.\n\nTypeScript’in Partial<T> türü bu kalıba çok uygundur: geçersiz kılma nesnesi, tanımlı alanların herhangi bir alt kümesini kabul eder ve yazım hatalarını derleme zamanında yakalar.`,
    ['Varsayılan değerli veri fabrikası yaz', 'Test için yalnızca önemli alanı geçersiz kıl'],
    {
      exercise: 'etkinlikOlustur fonksiyonu sıra numarası ve isteğe bağlı geçersiz kılma nesnesi alsın. Varsayılanlar: id "etk-<sıra>", ad "Test Etkinliği <sıra>", kapasite 100, fiyat 150, durum "acik". Geçersiz kılma verilen alanları değiştirsin.',
      starter: r`interface Etkinlik {
  id: string;
  ad: string;
  kapasite: number;
  fiyat: number;
  durum: 'acik' | 'kapali';
}

export function etkinlikOlustur(sira: number, ozel: Partial<Etkinlik> = {}): Etkinlik {
  throw new Error('Alıştırmayı tamamla');
}
`,
      hints: ['Önce varsayılan nesneyi kur, sonra ...ozel ile üzerine yaz.', 'Şablon dizeleri yerine "etk-" + sira biçimini de kullanabilirsin.'],
      solutionText: 'Yayılım (spread) sırası önemlidir: varsayılanlar önce, geçersiz kılmalar sonra gelir. Sıra numarası kullanmak her çağrıda tutarlı ve benzersiz bir kimlik verir.',
      solutionCode: r`interface Etkinlik {
  id: string;
  ad: string;
  kapasite: number;
  fiyat: number;
  durum: 'acik' | 'kapali';
}

export function etkinlikOlustur(sira: number, ozel: Partial<Etkinlik> = {}): Etkinlik {
  return {
    id: 'etk-' + sira,
    ad: 'Test Etkinliği ' + sira,
    kapasite: 100,
    fiyat: 150,
    durum: 'acik',
    ...ozel,
  };
}
`,
      example: r`import { test, expect } from '@playwright/test';

test('kapasitesi dolu etkinlik için rezervasyon kapalıdır', async ({ page, request }) => {
  const etkinlik = { id: 'etk-1', ad: 'Test Etkinliği 1', kapasite: 0, fiyat: 150, durum: 'acik' };
  await request.post('/api/test/etkinlikler', { data: etkinlik });

  await page.goto('/etkinlikler/etk-1');
  await expect(page.getByRole('button', { name: 'Rezervasyon yap' })).toBeDisabled();
});
`,
      checks: [
        { call: 'etkinlikOlustur(1)', expected: { id: 'etk-1', ad: 'Test Etkinliği 1', kapasite: 100, fiyat: 150, durum: 'acik' } },
        { call: "etkinlikOlustur(7, { kapasite: 0, durum: 'kapali' })", expected: { id: 'etk-7', ad: 'Test Etkinliği 7', kapasite: 0, fiyat: 150, durum: 'kapali' } },
      ],
      sources: [bestPractices, ts('TypeScript Handbook · Utility Types', 'https://www.typescriptlang.org/docs/handbook/utility-types.html')],
    }),
  taLesson('ta-veri', 'ta-veri-bagimsizlik', 'Bağımsız testler ve temizlik',
    'Her testin kendi verisini kurmasını ve geri almasını sağla.',
    `Her test kendi başına çalışabilmeli ve çalışma sırasından etkilenmemelidir. Bir testin önceki testin oluşturduğu rezervasyona güvenmesi, paralel koşuda veya tek testi yeniden çalıştırırken kırılan gizli bir bağımlılıktır. Playwright bu yüzden her test için yeni bir tarayıcı bağlamı verir; veritabanı ve sunucu tarafı verisi ise senin sorumluluğundadır.\n\nİki yaklaşım vardır: her test için benzersiz veri oluşturup işi bitince silmek, ya da her testten önce bilinen bir duruma sıfırlamak. Temizlik, oluşturmanın tersi sırada yapılmalıdır: önce rezervasyon, sonra etkinlik, sonra kullanıcı. Aksi hâlde bağımlı kayıt yüzünden silme işlemi başarısız olur.\n\nTemizlik testin başarısız olmasında da çalışmalıdır. Playwright fixture’larında use çağrısından sonraki kod bu garantiyi verir; test içinde en sona yazılan silme satırı ise hata durumunda atlanır.`,
    ['Testler arası gizli bağımlılığı tanı', 'Temizliği oluşturmanın tersi sırada planla'],
    {
      exercise: 'temizlikSirasi fonksiyonu oluşturulan kaynakların adlarını alıp silinme sırasını döndürsün: tersten, ve tekrar eden adlar yalnızca bir kez (ilk silinecekleri konumda) yer alsın. Girdi dizisini değiştirme.',
      starter: r`export function temizlikSirasi(olusturulanlar: string[]): string[] {
  return olusturulanlar;
}
`,
      hints: ['Önce kopya al: [...olusturulanlar].reverse(). reverse() orijinali değiştirir.', 'Set ile tekrarları ele; Set ekleme sırasını korur.'],
      solutionText: 'Diziyi kopyalayıp ters çevirmek, paylaşılan girdiyi bozmaz. Set ile tekrarı ayıklamak, aynı kaynağın iki kez silinmeye çalışılıp ikinci denemede hata vermesini önler.',
      solutionCode: r`export function temizlikSirasi(olusturulanlar: string[]): string[] {
  return [...new Set([...olusturulanlar].reverse())];
}
`,
      example: r`import { test as base } from '@playwright/test';

export const test = base.extend<{ rezervasyon: { id: string } }>({
  rezervasyon: async ({ request }, use) => {
    const yanit = await request.post('/api/test/rezervasyonlar', { data: { etkinlik: 'etk-1', adet: 2 } });
    const rezervasyon = await yanit.json();
    await use(rezervasyon);
    // use’dan sonraki kod test başarısız olsa da çalışır
    await request.delete('/api/test/rezervasyonlar/' + rezervasyon.id);
  },
});
`,
      checks: [
        { call: "temizlikSirasi(['kullanici', 'etkinlik', 'rezervasyon'])", expected: ['rezervasyon', 'etkinlik', 'kullanici'] },
        { call: "temizlikSirasi(['a', 'b', 'a'])", expected: ['a', 'b'] },
        { call: "(() => { const g = ['x', 'y']; temizlikSirasi(g); return g; })()", expected: ['x', 'y'] },
        { call: 'temizlikSirasi([])', expected: [] },
      ],
      sources: [isolation, fixtures],
    }),
  taLesson('ta-veri', 'ta-veri-deterministik', 'Deterministik saat ve veri',
    'Zamana bağlı davranışı sabit saatle test et.',
    `Zamana bağlı bir davranış, gerçek saate güvenirse her gün farklı sonuç verir: “etkinliğe 2 gün kaldı” metni bugün doğru, yarın yanlıştır. Çözüm saati testin kontrolüne almaktır. Playwright’ta page.clock API’si saati sabitlemeye (setFixedTime), ilerletmeye (fastForward) ve zamanlayıcıları hızlandırmaya izin verir.\n\nKodunu da buna uygun tasarla: bir fonksiyon içinde doğrudan new Date() çağırmak yerine, “şimdi”yi parametre olarak al. Böylece birim testinde istediğin anı verirsin; uygulamada ise gerçek saati geçirirsin. Bu kalıba bağımlılık enjeksiyonu denir ve zaman dışında rastgele sayı ve kimlik üreticileri için de geçerlidir.\n\nSaat dilimini de sabitle. Testin CI’da farklı bir saat diliminde koşması, gün sınırındaki testleri kırabilir. Playwright’ın use bloğundaki timezoneId ve locale seçenekleri bunu sağlar.`,
    ['“Şimdi”yi parametre alan, test edilebilir fonksiyon yaz', 'Playwright saat API’sinin ne işe yaradığını açıkla'],
    {
      exercise: 'kalanSure fonksiyonu şimdi ve başlangıç anını alıp okunur bir metin döndürsün: başlangıç şimdiden önce veya eşitse "Başladı"; 1 gün (24 saat) veya fazlaysa "N gün"; 1 saat veya fazlaysa "N saat"; değilse "N dk". N, tam birime aşağı yuvarlanır. Başlangıçtan şimdiye 1 dakikadan az kalsa bile "0 dk" döndür.',
      starter: r`export function kalanSure(simdi: Date, baslangic: Date): string {
  return '';
}
`,
      hints: ['Farkı milisaniye olarak al: baslangic.getTime() - simdi.getTime().', 'Math.floor ile önce gün, sonra saat, sonra dakika hesapla.'],
      solutionText: '“Şimdi” parametre olduğu için fonksiyon her çalıştırmada aynı sonucu verir. Büyük birimden küçüğe doğru kontrol etmek, “1 gün 3 saat” gibi bir durumda “1 gün” demeyi sağlar.',
      solutionCode: r`export function kalanSure(simdi: Date, baslangic: Date): string {
  const fark = baslangic.getTime() - simdi.getTime();
  if (fark <= 0) return 'Başladı';
  const dakika = Math.floor(fark / 60000);
  const saat = Math.floor(dakika / 60);
  const gun = Math.floor(saat / 24);
  if (gun >= 1) return gun + ' gün';
  if (saat >= 1) return saat + ' saat';
  return dakika + ' dk';
}
`,
      example: r`import { test, expect } from '@playwright/test';

test('etkinliğe kalan süre sabit saatle gösterilir', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
  await page.goto('/etkinlikler/etk-1'); // etkinlik 2026-12-17T10:00:00Z
  await expect(page.getByText('2 gün')).toBeVisible();
});
`,
      checks: [
        { call: "kalanSure(new Date('2026-12-15T10:00:00Z'), new Date('2026-12-17T10:00:00Z'))", expected: '2 gün' },
        { call: "kalanSure(new Date('2026-12-15T10:00:00Z'), new Date('2026-12-15T13:30:00Z'))", expected: '3 saat' },
        { call: "kalanSure(new Date('2026-12-15T10:00:00Z'), new Date('2026-12-15T10:45:30Z'))", expected: '45 dk' },
        { call: "kalanSure(new Date('2026-12-15T10:00:00Z'), new Date('2026-12-15T10:00:30Z'))", expected: '0 dk' },
        { call: "kalanSure(new Date('2026-12-15T10:00:00Z'), new Date('2026-12-15T09:00:00Z'))", expected: 'Başladı' },
      ],
      sources: [clock, bestPractices],
    }),

  // ───────────── Modül 7 · Fixtures ve soyutlama ─────────────
  taLesson('ta-fixtures', 'ta-fx-test-extend', 'test.extend ve fixture yaşam döngüsü',
    'Kurulum, kullanım ve temizliği tek bir fixture içinde topla.',
    `Fixture, testin ihtiyaç duyduğu ortamı tanımlayan ve Playwright’ın isteğe göre kurup yok ettiği bir değerdir. page, context ve request yerleşik fixture’lardır. test.extend ile kendi fixture’ını eklersin; testin parametre listesinde adını yazman yeterlidir, Playwright yalnızca kullanılan fixture’ları kurar.\n\nBir fixture üç aşamadan oluşur: kurulum, use(değer) ile testin çalışması, ardından temizlik. use çağrısından sonraki kod, test başarısız olsa bile çalışır. Bu, try/finally kalıbının kodlanmış hâlidir ve temizliği testin gövdesinden ayırır.\n\nKapsam seçimi önemlidir. Test kapsamlı (varsayılan) fixture her test için yeniden kurulur; worker kapsamlı fixture bir worker süreci boyunca bir kez kurulur ve pahalı kaynaklar (veritabanı bağlantısı) için uygundur. Worker kapsamlı fixture’ı test verisiyle kirletme: testler arası izolasyon bozulur.`,
    ['Fixture’ın kurulum/kullanım/temizlik aşamalarını ayırt et', 'Test ve worker kapsamını doğru seç'],
    {
      exercise: 'fixtureCalistir fonksiyonu bir fixture’ın yaşam döngüsünü taklit etsin: önce kur() çağrılıp değer alınır, sonra test(değer) çalışır, en sonda temizle(değer) çağrılır. test hata fırlatsa bile temizle çalışmalı ve hata yeniden fırlatılmalıdır.',
      starter: r`export async function fixtureCalistir<T>(
  kur: () => Promise<T>,
  test: (deger: T) => Promise<void>,
  temizle: (deger: T) => Promise<void>,
): Promise<void> {
}
`,
      hints: ['Değeri await kur() ile al, sonra try/finally kur.', 'finally bloğunda await temizle(deger) çağır; hata kendiliğinden yukarı çıkar.'],
      solutionText: 'finally, hem başarılı hem başarısız testte temizliği garanti eder ve hatayı yutmaz. Playwright’ın use sonrası kodu aynı garantiyi sağlar.',
      solutionCode: r`export async function fixtureCalistir<T>(
  kur: () => Promise<T>,
  test: (deger: T) => Promise<void>,
  temizle: (deger: T) => Promise<void>,
): Promise<void> {
  const deger = await kur();
  try {
    await test(deger);
  } finally {
    await temizle(deger);
  }
}
`,
      example: r`import { test as base, expect } from '@playwright/test';

type Fixtures = { acikEtkinlik: { id: string; ad: string } };

export const test = base.extend<Fixtures>({
  acikEtkinlik: async ({ request }, use) => {
    const yanit = await request.post('/api/test/etkinlikler', { data: { ad: 'Caz gecesi' } });
    const etkinlik = await yanit.json();
    await use(etkinlik);
    await request.delete('/api/test/etkinlikler/' + etkinlik.id);
  },
});

test('etkinlik detayı açılır', async ({ page, acikEtkinlik }) => {
  await page.goto('/etkinlikler/' + acikEtkinlik.id);
  await expect(page.getByRole('heading', { name: acikEtkinlik.ad })).toBeVisible();
});
`,
      checks: [
        { call: "(async () => { const log: string[] = []; await fixtureCalistir(async () => { log.push('kur'); return 1; }, async () => { log.push('test'); }, async () => { log.push('temizle'); }); return log; })()", expected: ['kur', 'test', 'temizle'] },
        { call: "(async () => { const log: string[] = []; try { await fixtureCalistir(async () => 1, async () => { throw new Error('x'); }, async () => { log.push('temizle'); }); } catch { log.push('hata'); } return log; })()", expected: ['temizle', 'hata'] },
      ],
      sources: [fixtures, isolation],
    }),
  taLesson('ta-fixtures', 'ta-fx-page-object', 'Page Object ne zaman işe yarar?',
    'Tekrarlanan sayfa eylemlerini küçük bir sınıfta topla.',
    `Page Object, bir sayfanın veya bileşenin locator’larını ve eylemlerini tek bir sınıfta toplar. Amaç, bir arayüz değişikliğinde yalnızca tek bir yeri güncellemektir: giriş formundaki etiket değişirse testlerin değil, GirisSayfasi sınıfının güncellenmesi yeterli olur.\n\nİyi bir Page Object kullanıcı niyetini ifade eden metodlar sunar (girisYap, rezervasyonYap); tıklama ve alan doldurma ayrıntılarını içine saklar. Assertion’ları çoğunlukla testte bırak: sınıf “ne yapılır”ı, test “ne beklenir”i söylesin. Metodlar mümkünse yeni bir Page Object veya anlamlı bir değer döndürsün.\n\nBu derste sınıfı gerçek Page yerine küçük bir arayüze bağlıyorsun. Böylece aynı kod hem gerçek tarayıcıyla hem de sahte bir uygulamayla çalışır; Page Object’in sorumluluğunu bağımlılıktan ayrı sınayabilirsin.`,
    ['Page Object’in sorumluluğunu tanımla', 'Eylem metodlarını kullanıcı niyetiyle adlandır'],
    {
      exercise: 'GirisSayfasi sınıfı yapıcıda bir Sayfa nesnesi alsın. girisYap(eposta, parola) metodu sırasıyla doldur("E-posta", eposta), doldur("Parola", parola) ve tikla("Giriş yap") çağırsın. eposta veya parola boşsa hiçbir çağrı yapmadan hata fırlatsın.',
      starter: r`interface Sayfa {
  doldur(etiket: string, deger: string): Promise<void>;
  tikla(ad: string): Promise<void>;
}

export class GirisSayfasi {
  constructor(private sayfa: Sayfa) {}

  async girisYap(eposta: string, parola: string): Promise<void> {
  }
}
`,
      hints: ['Doğrulamayı en başta yap; hata varsa sayfa metodları hiç çağrılmasın.', 'Üç çağrıyı sırayla await et; sıra form davranışını belirler.'],
      solutionText: 'Girdiyi önce doğrulamak, yarım kalmış bir form gönderimini önler. Sınıf tarayıcıya değil küçük bir arayüze bağlı olduğu için gerçek Page ile de sahte bir uygulamayla da kullanılabilir.',
      solutionCode: r`interface Sayfa {
  doldur(etiket: string, deger: string): Promise<void>;
  tikla(ad: string): Promise<void>;
}

export class GirisSayfasi {
  constructor(private sayfa: Sayfa) {}

  async girisYap(eposta: string, parola: string): Promise<void> {
    if (!eposta || !parola) throw new Error('E-posta ve parola zorunlu');
    await this.sayfa.doldur('E-posta', eposta);
    await this.sayfa.doldur('Parola', parola);
    await this.sayfa.tikla('Giriş yap');
  }
}
`,
      example: r`import type { Page } from '@playwright/test';

export class GirisSayfasi {
  constructor(private readonly page: Page) {}

  async ac() {
    await this.page.goto('/giris');
  }

  async girisYap(eposta: string, parola: string) {
    await this.page.getByLabel('E-posta').fill(eposta);
    await this.page.getByLabel('Parola').fill(parola);
    await this.page.getByRole('button', { name: 'Giriş yap' }).click();
  }
}
`,
      checks: [
        { call: "(async () => { const log: string[] = []; const s = { doldur: async (e: string, d: string) => { log.push('doldur:' + e + '=' + d); }, tikla: async (a: string) => { log.push('tikla:' + a); } }; await new GirisSayfasi(s).girisYap('a@b.c', 'gizli'); return log; })()", expected: ['doldur:E-posta=a@b.c', 'doldur:Parola=gizli', 'tikla:Giriş yap'] },
        { call: "(async () => { const log: string[] = []; const s = { doldur: async () => { log.push('d'); }, tikla: async () => { log.push('t'); } }; try { await new GirisSayfasi(s).girisYap('', 'x'); } catch { log.push('hata'); } return log; })()", expected: ['hata'] },
      ],
      sources: [pom, fixtures],
    }),
  taLesson('ta-fixtures', 'ta-fx-asiri-soyutlama', 'Aşırı soyutlamadan kaçınma',
    'Soyutlamayı tekrar görünce yap; tahmin ederek değil.',
    `Test kodunda soyutlama bir maliyettir: her ek katman, testi okuyan kişiyi bir dosyaya daha göndermek demektir. Test, bir davranışın belgesi olarak okunabilmelidir. Her tıklamayı bir yardımcı fonksiyona, her sayfayı bir sınıfa dönüştürmek, kısa sürede “önce yardımcı katmanı anlamadan hiçbir testi anlayamıyorum” noktasına götürür.\n\nPratik kural: bir adım dizisi üçüncü kez göründüğünde çıkar. İlk kullanımda yaz, ikincide kopyala ve fark et, üçüncüde ortak yapıyı gerçekten bildiğin için soyutla. Erken soyutlama genellikle yanlış sınırlar seçer ve sonradan değişmesi zor olur.\n\nYardımcı fonksiyonlara koşul ve döngü koymaktan da kaçın. Test koduna mantık eklemek, testin kendisinin test edilmesi gereken bir şeye dönüşmesine yol açar. Bir yardımcı “bazen şunu, bazen bunu yapar” diyorsa, ikiye bölmek daha doğrudur.`,
    ['Soyutlamanın maliyetini ve üç tekrar kuralını açıkla', 'Tekrar eden adım dizilerini bul'],
    {
      exercise: 'tekrarlayanAdimlar fonksiyonu test başına adım listelerini alıp, en az 3 testte geçen adımları ilk görüldükleri sırayla döndürsün. Aynı testte tekrarlanan adım o test için bir kez sayılır.',
      starter: r`export function tekrarlayanAdimlar(testler: string[][]): string[] {
  return [];
}
`,
      hints: ['Her test için Set oluştur; böylece aynı test içindeki tekrarlar tek sayılır.', 'Sayaçları bir Map’te tut; Map ekleme sırasını koruduğu için ilk görülme sırası kendiliğinden gelir.'],
      solutionText: 'Test başına Set kullanmak, “kaç testte geçiyor” sorusunu doğru yanıtlar. Map’in ekleme sırası, sonucu deterministik ve okunur kılar.',
      solutionCode: r`export function tekrarlayanAdimlar(testler: string[][]): string[] {
  const sayac = new Map<string, number>();
  for (const test of testler) {
    for (const adim of new Set(test)) {
      sayac.set(adim, (sayac.get(adim) ?? 0) + 1);
    }
  }
  return [...sayac].filter(([, adet]) => adet >= 3).map(([adim]) => adim);
}
`,
      example: r`// Üçüncü kez göründüğünde ortak adımı çıkar
async function girisYapVeEtkinligeGit(page: Page) {
  await page.goto('/giris');
  await page.getByLabel('E-posta').fill('ada@ornek.com');
  await page.getByLabel('Parola').fill('gizli');
  await page.getByRole('button', { name: 'Giriş yap' }).click();
  await page.goto('/etkinlikler/etk-1');
}

// Koşul ve döngü içeren “akıllı” yardımcı yerine, iki ayrı küçük yardımcı yaz.
`,
      checks: [
        { call: "tekrarlayanAdimlar([['giris', 'ara'], ['giris', 'sepet'], ['giris', 'ara', 'ara'], ['ara']])", expected: ['giris', 'ara'] },
        { call: "tekrarlayanAdimlar([['a', 'a', 'a'], ['b']])", expected: [] },
        { call: 'tekrarlayanAdimlar([])', expected: [] },
      ],
      sources: [pom, bestPractices],
    }),
];

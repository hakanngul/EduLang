// Test Otomasyonu Academy · Proje modülü: üç uygulamalı proje (test case tasarımı, sınır değer / denklik sınıfı, mini test çerçevesi).
// Saf TypeScript; Playwright gerektirmez. Her proje 3 adımlı bir derslik zincirdir; /projeler sayfasında proje olarak listelenir.
import { r, ts, web, taLesson } from './ta-helpers.mjs';

export const taProjectModules = [['ta-projeler', 'Projeler · Uygulamalı pratik']];

const everyday = ts('TypeScript Handbook · Everyday Types', 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html');
const objects = ts('TypeScript Handbook · Object Types', 'https://www.typescriptlang.org/docs/handbook/2/objects.html');
const functions = ts('TypeScript Handbook · Functions', 'https://www.typescriptlang.org/docs/handbook/2/functions.html');
const pyramid = web('Martin Fowler · The Practical Test Pyramid', 'https://martinfowler.com/articles/practical-test-pyramid.html');

export const taProjectLessons = [
  // ───────────── Proje 1 · Test senaryosu ve test case tasarımı ─────────────
  taLesson('ta-projeler', 'ta-proje-tc-olustur', 'Proje 1 · Test case oluşturucu',
    'Kimliği, başlığı ve adımları doğrulayan bir test case fabrikası yaz.',
    `İyi bir test case; benzersiz bir kimliği, açık bir başlığı, sıralı adımları ve tek bir beklenen sonucu olan küçük bir sözleşmedir. Bu projede test case’leri kodla üretip geçersiz olanları daha en başta reddeden bir fabrika yazacaksın.\n\nKimlik biçimi TC- ve üç rakamdır (örn. TC-001). Başlık boş olamaz; adım listesi en az bir adım içermelidir. Geçersiz girdi sessizce düzeltilmez, hata fırlatılır: hatalı bir test case’in sonradan fark edilmesi, baştan reddedilmesinden pahalıdır. Yeni oluşan her test case “taslak” durumundadır; gözden geçirme sonrası durum değişir.`,
    ['Test case’in zorunlu alanlarını sayabilirsin', 'Geçersiz girdiyi erken reddeden fonksiyon yazabilirsin'],
    {
      exercise: 'testCaseOlustur(id, baslik, adimlar, beklenen) fonksiyonunu yaz. id /^TC-\\d{3}$/ biçiminde olmalı, baslik boş olmamalı (boşluklar sayılmaz) ve adimlar en az bir öğe içermeli; aksi hâlde Error fırlat. Geçerliyse { id, baslik, adimlar, beklenen, durum: "taslak" } nesnesini bu anahtar sırasıyla döndür.',
      starter: r`export interface TestCase {
  id: string;
  baslik: string;
  adimlar: string[];
  beklenen: string;
  durum: 'taslak';
}

export function testCaseOlustur(id: string, baslik: string, adimlar: string[], beklenen: string): TestCase {
  return { id: '', baslik: '', adimlar: [], beklenen: '', durum: 'taslak' };
}
`,
      hints: ['Kimlik için /^TC-\\d{3}$/.test(id) kullan.', 'Başlığı trim() ile kontrol et; adım listesinin length değerine bak.'],
      solutionText: 'Doğrulamalar nesne oluşturulmadan önce yapılır; böylece geçersiz bir test case hiçbir zaman var olmaz. Durum her zaman taslakla başlar.',
      solutionCode: r`export interface TestCase {
  id: string;
  baslik: string;
  adimlar: string[];
  beklenen: string;
  durum: 'taslak';
}

export function testCaseOlustur(id: string, baslik: string, adimlar: string[], beklenen: string): TestCase {
  if (!/^TC-\d{3}$/.test(id)) throw new Error('Geçersiz id: ' + id);
  if (baslik.trim() === '') throw new Error('Başlık boş olamaz');
  if (adimlar.length === 0) throw new Error('En az bir adım gerekli');
  return { id, baslik, adimlar, beklenen, durum: 'taslak' };
}
`,
      example: r`const tc = testCaseOlustur(
  'TC-001',
  'Geçerli bilgilerle giriş yap',
  ['Giriş sayfasını aç', 'E-posta ve parolayı gir', 'Gönder’e bas'],
  'Kullanıcı panele yönlendirilir',
);
// tc.durum === 'taslak'
`,
      checks: [
        { call: "testCaseOlustur('TC-001', 'Giriş yap', ['Formu aç', 'Gönder'], 'Panel açılır')", expected: { id: 'TC-001', baslik: 'Giriş yap', adimlar: ['Formu aç', 'Gönder'], beklenen: 'Panel açılır', durum: 'taslak' } },
        { call: "testCaseOlustur('TC-042', 'Arama', ['Ara'], 'Sonuç gelir').id", expected: 'TC-042' },
        { call: "testCaseOlustur('TC-1', 'Giriş', ['Ara'], 'x')", throws: true },
        { call: "testCaseOlustur('TC-001', '   ', ['Ara'], 'x')", throws: true },
        { call: "testCaseOlustur('TC-001', 'Giriş', [], 'x')", throws: true },
      ],
      sources: [everyday, objects],
    }),
  taLesson('ta-projeler', 'ta-proje-kapsam', 'Proje 1 · Gereksinim kapsam oranı',
    'Test case’lerin hangi gereksinimleri kapsadığını yüzde olarak hesapla.',
    `Kapsam, “hangi gereksinim için en az bir test case var?” sorusunun yanıtıdır. Oran; kapsanan gereksinim sayısının toplam gereksinim sayısına bölünmesiyle bulunur. Aynı gereksinimi birden çok test case kapsayabilir; bu oranı artırmaz, çünkü sayılan şey kapsanan gereksinimlerin tekil kümesidir.\n\nGereksinim listesi boşsa bölme yapılmaz ve oran 0 döner. Sonuç en yakın tam sayıya yuvarlanır. Yüksek kapsam kaliteyi tek başına garanti etmez ama kapsanmamış gereksinimleri görünür kılar; test planında ilk bakılacak göstergelerden biridir.`,
    ['Kapsamın ne ölçtüğünü ve neyi ölçmediğini açıklayabilirsin', 'Küme ile tekil sayım yapabilirsin'],
    {
      exercise: 'kapsamOrani(gereksinimler, caseler) fonksiyonunu yaz. Her case { id, kapsar: string[] } biçimindedir. En az bir case tarafından kapsanan gereksinimlerin toplam gereksinime oranını tam sayı yüzde olarak döndür (Math.round). Gereksinim listesi boşsa 0 döndür.',
      starter: r`export interface Case {
  id: string;
  kapsar: string[];
}

export function kapsamOrani(gereksinimler: string[], caseler: Case[]): number {
  return 0;
}
`,
      hints: ['Kapsanan gereksinimleri bir Set içinde topla.', 'gereksinimler içinde kaç tanesinin bu kümede olduğunu say; boş listede önce 0 döndür.'],
      solutionText: 'Set, aynı gereksinimi kapsayan birden çok case’i tek sayar. Boş liste kontrolü sıfıra bölmeyi önler.',
      solutionCode: r`export interface Case {
  id: string;
  kapsar: string[];
}

export function kapsamOrani(gereksinimler: string[], caseler: Case[]): number {
  if (gereksinimler.length === 0) return 0;
  const kapsanan = new Set<string>();
  for (const c of caseler) {
    for (const g of c.kapsar) kapsanan.add(g);
  }
  const sayi = gereksinimler.filter((g) => kapsanan.has(g)).length;
  return Math.round((sayi / gereksinimler.length) * 100);
}
`,
      example: r`const gereksinimler = ['R1', 'R2', 'R3', 'R4'];
const caseler = [
  { id: 'TC-001', kapsar: ['R1', 'R2'] },
  { id: 'TC-002', kapsar: ['R2'] },
];
// R1 ve R2 kapsanıyor → %50
`,
      checks: [
        { call: "kapsamOrani(['R1', 'R2', 'R3', 'R4'], [{ id: 'TC-001', kapsar: ['R1', 'R2'] }, { id: 'TC-002', kapsar: ['R2'] }])", expected: 50 },
        { call: "kapsamOrani(['R1', 'R2'], [{ id: 'TC-001', kapsar: ['R1', 'R2'] }])", expected: 100 },
        { call: "kapsamOrani([], [{ id: 'TC-001', kapsar: ['R1'] }])", expected: 0 },
        { call: "kapsamOrani(['R1', 'R2', 'R3'], [{ id: 'TC-001', kapsar: ['R1'] }])", expected: 33 },
        { call: "kapsamOrani(['R1', 'R2', 'R3'], [{ id: 'TC-001', kapsar: ['R1', 'R2'] }])", expected: 67 },
      ],
      sources: [everyday, pyramid],
    }),
  taLesson('ta-projeler', 'ta-proje-onceliklendir', 'Proje 1 · Risk bazlı önceliklendirme',
    'Test case’leri olasılık × etki skoruna göre sırala.',
    `Zaman sınırlıdır; hepsini aynı anda çalıştıramazsan önce riski yüksek olanlardan başlarsın. Risk skoru, hatanın olasılığı ile etkisinin çarpımıdır (örn. 1-5 arası iki ölçek). Skoru yüksek olan test case önce koşulur.\n\nEşit skorlarda sıra belirsiz kalmamalı: test sırası her koşuda aynı olsun diye ikinci ölçüt olarak kimlik artan sırada kullanılır. Orijinal liste değiştirilmez; sıralama kopya üzerinde yapılır, çünkü planlama girdisini bozmak sonradan karışıklık yaratır.`,
    ['Risk skorunu olasılık ve etkiden hesaplayabilirsin', 'Kararlı (deterministik) bir sıralama kuralı yazabilirsin'],
    {
      exercise: 'onceliklendir(liste) fonksiyonunu yaz. Her öğe { id, olasilik, etki } biçimindedir. Öğeleri olasilik * etki değerine göre büyükten küçüğe sırala; skor eşitse id’ye göre artan sırala. Yalnızca id’lerden oluşan diziyi döndür ve giriş listesini değiştirme.',
      starter: r`export interface Risk {
  id: string;
  olasilik: number;
  etki: number;
}

export function onceliklendir(liste: Risk[]): string[] {
  return liste.map((x) => x.id);
}
`,
      hints: ['Önce [...liste] ile kopya al, sonra sort kullan.', 'Karşılaştırmada önce skor farkına bak; eşitse id’leri < ile karşılaştır.'],
      solutionText: 'Kopya üzerinde sıralama girdiyi korur. Eşit skorda id ile ikinci ölçüt, sonucu her çalıştırmada aynı yapar.',
      solutionCode: r`export interface Risk {
  id: string;
  olasilik: number;
  etki: number;
}

export function onceliklendir(liste: Risk[]): string[] {
  return [...liste]
    .sort((a, b) => {
      const fark = b.olasilik * b.etki - a.olasilik * a.etki;
      if (fark !== 0) return fark;
      return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    })
    .map((x) => x.id);
}
`,
      example: r`onceliklendir([
  { id: 'TC-003', olasilik: 2, etki: 5 }, // skor 10
  { id: 'TC-001', olasilik: 5, etki: 2 }, // skor 10
  { id: 'TC-002', olasilik: 1, etki: 1 }, // skor 1
]);
// ['TC-001', 'TC-003', 'TC-002']
`,
      checks: [
        { call: "onceliklendir([{ id: 'B', olasilik: 2, etki: 5 }, { id: 'A', olasilik: 5, etki: 2 }, { id: 'C', olasilik: 1, etki: 1 }])", expected: ['A', 'B', 'C'] },
        { call: "onceliklendir([{ id: 'X', olasilik: 1, etki: 1 }, { id: 'Y', olasilik: 4, etki: 4 }])", expected: ['Y', 'X'] },
        { call: 'onceliklendir([])', expected: [] },
        { call: "onceliklendir([{ id: 'T2', olasilik: 3, etki: 3 }, { id: 'T1', olasilik: 3, etki: 3 }])", expected: ['T1', 'T2'] },
      ],
      sources: [functions, pyramid],
    }),

  // ───────────── Proje 2 · Sınır değer ve denklik sınıfı test seti ─────────────
  taLesson('ta-projeler', 'ta-proje-denklik', 'Proje 2 · Denklik sınıflandırıcı',
    'Yaş girdisini denklik sınıflarına ayır; geçersiz girdileri yakala.',
    `Denklik sınıfı bölümlemesinde girdi uzayı, sistemin aynı davrandığı gruplara ayrılır. Her gruptan bir temsilci test etmek yeterlidir; grubun diğer üyelerinin de aynı sonucu vermesi beklenir. Böylece sonsuz sayıda girdi yerine az sayıda anlamlı vaka seçilir.\n\nBu projede yaş için üç geçerli sınıf vardır: 0-12 çocuk, 13-64 yetişkin, 65-120 yaşlı. Bunların dışındaki her şey (negatif, 120’den büyük, ondalıklı) geçersizdir. Önce sınıflandırıcıyı yazacaksın; sonraki derslerde bu sınıfların sınırlarını test eden bir set üreteceksin.`,
    ['Geçerli ve geçersiz denklik sınıflarını ayırt edebilirsin', 'Sınıflandırıcıyı tam sayı kontrolüyle yazabilirsin'],
    {
      exercise: 'denklikSinifi(yas) fonksiyonunu yaz. 0-12 için "cocuk", 13-64 için "yetiskin", 65-120 için "yasli" döndür. Tam sayı olmayan veya 0-120 aralığı dışındaki her değer için "gecersiz" döndür.',
      starter: r`export type Sinif = 'cocuk' | 'yetiskin' | 'yasli' | 'gecersiz';

export function denklikSinifi(yas: number): Sinif {
  return 'gecersiz';
}
`,
      hints: ['Önce Number.isInteger(yas) ve aralık kontrolüyle geçersizleri ele.', 'Sonra yas <= 12 ve yas <= 64 ile sınıfları sırayla ayır.'],
      solutionText: 'Geçersiz girdiler en başta elenir; kalan değerler artan sınırlarla üç sınıfa bölünür. Her sınırın tek bir sahibi vardır, çakışma olmaz.',
      solutionCode: r`export type Sinif = 'cocuk' | 'yetiskin' | 'yasli' | 'gecersiz';

export function denklikSinifi(yas: number): Sinif {
  if (!Number.isInteger(yas) || yas < 0 || yas > 120) return 'gecersiz';
  if (yas <= 12) return 'cocuk';
  if (yas <= 64) return 'yetiskin';
  return 'yasli';
}
`,
      example: r`denklikSinifi(8);   // 'cocuk'
denklikSinifi(30);  // 'yetiskin'
denklikSinifi(70);  // 'yasli'
denklikSinifi(-1);  // 'gecersiz'
`,
      checks: [
        { call: 'denklikSinifi(0)', expected: 'cocuk' },
        { call: 'denklikSinifi(12)', expected: 'cocuk' },
        { call: 'denklikSinifi(13)', expected: 'yetiskin' },
        { call: 'denklikSinifi(64)', expected: 'yetiskin' },
        { call: 'denklikSinifi(65)', expected: 'yasli' },
        { call: 'denklikSinifi(120)', expected: 'yasli' },
        { call: 'denklikSinifi(-1)', expected: 'gecersiz' },
        { call: 'denklikSinifi(121)', expected: 'gecersiz' },
        { call: 'denklikSinifi(12.5)', expected: 'gecersiz' },
      ],
      sources: [everyday, pyramid],
    }),
  taLesson('ta-projeler', 'ta-proje-sinir', 'Proje 2 · Sınır değer üretici',
    'Bir aralığın alt ve üst sınırları çevresindeki test değerlerini üret.',
    `Hatalar çoğunlukla aralıkların kenarında yaşar: “<” yerine “<=” yazmak gibi tek karakterlik farklar sınırda ortaya çıkar. Sınır değer analizi bu yüzden her sınırın hemen altını, kendisini ve hemen üstünü test eder.\n\nmin ile max aralığı için altı değer üretilir: min-1, min, min+1, max-1, max, max+1. Aralık çok dar olduğunda bu değerler çakışabilir (örn. min = max); sonuç tekrarsız ve artan sırada olmalıdır. min, max’tan büyükse aralık tanımsızdır ve hata fırlatılır.`,
    ['Sınır değer analizinin altı noktasını sayabilirsin', 'Çakışan değerleri tekilleştirip sıralayabilirsin'],
    {
      exercise: 'sinirDegerleri(min, max) fonksiyonunu yaz. [min-1, min, min+1, max-1, max, max+1] değerlerini tekrarsız ve artan sırada dizi olarak döndür. min > max ise Error fırlat.',
      starter: r`export function sinirDegerleri(min: number, max: number): number[] {
  return [];
}
`,
      hints: ['Değerleri bir Set içine koyarak tekrarları ele.', 'Array.from(set).sort((a, b) => a - b) ile sayısal sıralama yap.'],
      solutionText: 'Set çakışan sınırları tek sayar; sayısal karşılaştırmalı sort ise sonucu artan sırada tutar. Geçersiz aralık erken reddedilir.',
      solutionCode: r`export function sinirDegerleri(min: number, max: number): number[] {
  if (min > max) throw new Error('min, max değerinden büyük olamaz');
  const degerler = new Set<number>([min - 1, min, min + 1, max - 1, max, max + 1]);
  return Array.from(degerler).sort((a, b) => a - b);
}
`,
      example: r`sinirDegerleri(18, 65); // [17, 18, 19, 64, 65, 66]
sinirDegerleri(5, 5);   // [4, 5, 6]
`,
      checks: [
        { call: 'sinirDegerleri(18, 65)', expected: [17, 18, 19, 64, 65, 66] },
        { call: 'sinirDegerleri(1, 2)', expected: [0, 1, 2, 3] },
        { call: 'sinirDegerleri(5, 5)', expected: [4, 5, 6] },
        { call: 'sinirDegerleri(10, 1)', throws: true },
      ],
      sources: [everyday, functions],
    }),
  taLesson('ta-projeler', 'ta-proje-test-seti', 'Proje 2 · Test seti üretici',
    'Sınır değerlerden beklenen sonuçlu bir test seti üret.',
    `Sınır değerleri tek başına yetmez; her değer için beklenen sonucu da bilmen gerekir. Aralığın içindeki değerler geçerli, dışındakiler geçersizdir. Üretilen set, bir test otomasyonunda doğrudan tablo güdümlü (data-driven) teste verilebilir.\n\nBu derste önceki iki dersi birleştiriyorsun: sınır değerleri üret, her birine “gecerli” veya “gecersiz” etiketi ata. Sonuç artan girdi sırasındadır; böylece raporlar ve karşılaştırmalar kararlı olur.`,
    ['Sınır değerlerden beklenen sonuçlu test vakaları üretebilirsin', 'Tablo güdümlü test girdisinin biçimini tasarlayabilirsin'],
    {
      exercise: 'testSetiUret(min, max) fonksiyonunu yaz. min-1, min, min+1, max-1, max, max+1 değerlerini tekrarsız ve artan sırada üret; her biri için { girdi, beklenen } döndür. min ≤ girdi ≤ max ise beklenen "gecerli", aksi hâlde "gecersiz". min > max ise Error fırlat.',
      starter: r`export interface TestVakasi {
  girdi: number;
  beklenen: 'gecerli' | 'gecersiz';
}

export function testSetiUret(min: number, max: number): TestVakasi[] {
  return [];
}
`,
      hints: ['Değerleri Set ile tekilleştir, sayısal olarak sırala.', 'Her girdi için girdi >= min && girdi <= max ifadesine göre etiketle.'],
      solutionText: 'Üretim ve etiketleme ayrı adımlardır: önce tekrarsız sıralı girdiler, sonra aralık kontrolüyle beklenen sonuç. Aynı kural tek yerde olduğu için set tutarlıdır.',
      solutionCode: r`export interface TestVakasi {
  girdi: number;
  beklenen: 'gecerli' | 'gecersiz';
}

export function testSetiUret(min: number, max: number): TestVakasi[] {
  if (min > max) throw new Error('min, max değerinden büyük olamaz');
  const girdiler = Array.from(new Set<number>([min - 1, min, min + 1, max - 1, max, max + 1])).sort((a, b) => a - b);
  return girdiler.map((girdi) => ({
    girdi,
    beklenen: girdi >= min && girdi <= max ? 'gecerli' : 'gecersiz',
  }));
}
`,
      example: r`testSetiUret(1, 2);
// [
//   { girdi: 0, beklenen: 'gecersiz' },
//   { girdi: 1, beklenen: 'gecerli' },
//   { girdi: 2, beklenen: 'gecerli' },
//   { girdi: 3, beklenen: 'gecersiz' },
// ]
`,
      checks: [
        { call: 'testSetiUret(18, 65)', expected: [{ girdi: 17, beklenen: 'gecersiz' }, { girdi: 18, beklenen: 'gecerli' }, { girdi: 19, beklenen: 'gecerli' }, { girdi: 64, beklenen: 'gecerli' }, { girdi: 65, beklenen: 'gecerli' }, { girdi: 66, beklenen: 'gecersiz' }] },
        { call: 'testSetiUret(1, 2)', expected: [{ girdi: 0, beklenen: 'gecersiz' }, { girdi: 1, beklenen: 'gecerli' }, { girdi: 2, beklenen: 'gecerli' }, { girdi: 3, beklenen: 'gecersiz' }] },
        { call: 'testSetiUret(3, 1)', throws: true },
      ],
      sources: [objects, pyramid],
    }),

  // ───────────── Proje 3 · Mini test çerçevesi ve raporlayıcı ─────────────
  taLesson('ta-projeler', 'ta-proje-esit', 'Proje 3 · Assertion: esit',
    'Çerçevenin çekirdeğini yaz: eşitliği doğrulayan ve açıklayıcı hata veren bir assertion.',
    `Her test çerçevesinin çekirdeğinde bir assertion bulunur: beklenen ile gelen değeri karşılaştırır, uyuşmazsa hata fırlatır. Test çalıştırıcı bu hatayı yakalayıp testi “başarısız” sayar; hata mesajı da neyin neden başarısız olduğunu söyler.\n\nİyi bir mesaj iki şeyi gösterir: beklenen ve gelen değer. “Hata oluştu” gibi mesajlar teşhis süresini uzatır. Karşılaştırma için değerleri JSON metnine çevirip eşitliğe bakacaksın; böylece diziler ve nesneler de yapısal olarak karşılaştırılır.`,
    ['Assertion’ın başarısız testi nasıl işaretlediğini açıklayabilirsin', 'Beklenen ve gelen değeri gösteren hata mesajı yazabilirsin'],
    {
      exercise: 'esit(gercek, beklenen) fonksiyonunu yaz. İki değer JSON.stringify ile aynı metni üretiyorsa "ok" döndür; aksi hâlde "beklenen " + JSON.stringify(beklenen) + ", gelen " + JSON.stringify(gercek) biçiminde mesajlı bir Error fırlat.',
      starter: r`export function esit(gercek: unknown, beklenen: unknown): string {
  return 'ok';
}
`,
      hints: ['Karşılaştırma için JSON.stringify(gercek) === JSON.stringify(beklenen) yeterli.', 'Hata mesajında önce beklenen, sonra gelen değer yer alsın.'],
      solutionText: 'JSON metni karşılaştırması diziler ve nesneler için yapısal eşitlik sağlar. Hata mesajı iki değeri birlikte gösterdiği için başarısızlığın nedeni tek bakışta anlaşılır.',
      solutionCode: r`export function esit(gercek: unknown, beklenen: unknown): string {
  const g = JSON.stringify(gercek);
  const b = JSON.stringify(beklenen);
  if (g !== b) throw new Error('beklenen ' + b + ', gelen ' + g);
  return 'ok';
}
`,
      example: r`esit(2 + 2, 4);        // 'ok'
esit([1, 2], [1, 2]);  // 'ok'
esit('a', 'b');        // Error: beklenen "b", gelen "a"
`,
      checks: [
        { call: 'esit(2, 2)', expected: 'ok' },
        { call: 'esit([1, 2], [1, 2])', expected: 'ok' },
        { call: "esit({ a: 1 }, { a: 1 })", expected: 'ok' },
        { call: "esit('a', 'b')", throws: true },
        { call: 'esit({ a: 1 }, { a: 2 })', throws: true },
      ],
      sources: [functions, everyday],
    }),
  taLesson('ta-projeler', 'ta-proje-calistir', 'Proje 3 · Test çalıştırıcı',
    'Bir test gövdesini çalıştır; sonucu ad, geçti/kaldı ve hata mesajıyla özetle.',
    `Çalıştırıcı, test gövdesini try/catch içinde çalıştırır. Hata fırlamazsa test geçmiştir; fırlarsa kalmıştır ve hata mesajı sonuca yazılır. Bir testin başarısızlığı diğer testlerin çalışmasını engellememelidir; bu yüzden hata dışarı sızdırılmaz, sonuç nesnesine dönüştürülür.\n\nHer sonuç aynı biçimdedir: { ad, gecti, hata }. Hata alanı her zaman metindir; geçen testte boş metin olur, böylece sonucu işleyen kodun undefined ile uğraşması gerekmez. Fırlatılan şey Error olmayabilir (örn. düz metin); bu durumda String ile metne çevrilir.`,
    ['Test gövdesini try/catch ile sonuca dönüştürebilirsin', 'Error olmayan fırlatılan değerleri de işleyebilirsin'],
    {
      exercise: 'testCalistir(ad, govde) fonksiyonunu yaz. govde hata fırlatmazsa { ad, gecti: true, hata: "" }, fırlatırsa { ad, gecti: false, hata: mesaj } döndür. Fırlatılan değer Error ise mesajını, değilse String(değer) metnini kullan. Anahtar sırası ad, gecti, hata olsun.',
      starter: r`export interface Sonuc {
  ad: string;
  gecti: boolean;
  hata: string;
}

export function testCalistir(ad: string, govde: () => void): Sonuc {
  return { ad, gecti: true, hata: '' };
}
`,
      hints: ['govde() çağrısını try bloğuna al.', 'catch içinde e instanceof Error ? e.message : String(e) kullan.'],
      solutionText: 'Hata yakalanıp veriye çevrildiği için bir testin başarısızlığı çalıştırıcıyı durdurmaz. hata alanı hep metin olduğundan raporlayıcı ek kontrol yapmaz.',
      solutionCode: r`export interface Sonuc {
  ad: string;
  gecti: boolean;
  hata: string;
}

export function testCalistir(ad: string, govde: () => void): Sonuc {
  try {
    govde();
    return { ad, gecti: true, hata: '' };
  } catch (e) {
    return { ad, gecti: false, hata: e instanceof Error ? e.message : String(e) };
  }
}
`,
      example: r`testCalistir('toplama', () => {
  if (1 + 1 !== 2) throw new Error('hatalı');
});
// { ad: 'toplama', gecti: true, hata: '' }
`,
      checks: [
        { call: "testCalistir('toplama', () => { if (1 + 1 !== 2) throw new Error('hatalı'); })", expected: { ad: 'toplama', gecti: true, hata: '' } },
        { call: "testCalistir('çıkarma', () => { throw new Error('beklenen 1, gelen 2'); })", expected: { ad: 'çıkarma', gecti: false, hata: 'beklenen 1, gelen 2' } },
        { call: "testCalistir('düz', () => { throw 'düz metin'; })", expected: { ad: 'düz', gecti: false, hata: 'düz metin' } },
      ],
      sources: [functions, objects],
    }),
  taLesson('ta-projeler', 'ta-proje-rapor', 'Proje 3 · Raporlayıcı',
    'Test sonuçlarını okunabilir bir metin raporuna dönüştür.',
    `Raporlayıcı, sonuç listesini insanın hızlıca tarayabileceği bir metne çevirir. Geçen testler ✓, kalanlar ✗ işaretiyle ve hata mesajıyla yazılır; sonda toplam, geçen ve kalan sayıları bir özet satırında verilir.\n\nÇıktı biçimi sabittir: her sonuç bir satırdır, satırlar \\n ile birleştirilir ve son satır özettir. Sabit biçim, raporun başka araçlarca (CI günlükleri, karşılaştırma) güvenle işlenmesini sağlar. Boş sonuç listesinde yalnızca özet satırı döner.`,
    ['Sonuç listesinden özet satırı hesaplayabilirsin', 'Sabit biçimli bir metin raporu üretebilirsin'],
    {
      exercise: 'rapor(sonuclar) fonksiyonunu yaz. Her sonuç { ad, gecti, hata } biçimindedir. Geçen test için "✓ ad", kalan için "✗ ad: hata" satırı üret; satırların ardına "Toplam: N, Geçen: G, Kalan: K" özet satırını ekle ve hepsini "\\n" ile birleştir.',
      starter: r`export interface Sonuc {
  ad: string;
  gecti: boolean;
  hata: string;
}

export function rapor(sonuclar: Sonuc[]): string {
  return '';
}
`,
      hints: ['Önce sonuclar.map ile satırları üret.', 'Geçen sayısını filter(s => s.gecti).length ile bul; kalan = toplam - geçen.'],
      solutionText: 'Satırlar ve özet tek bir dizide toplanıp tek join ile birleştirilir; böylece boş listede de tutarlı bir çıktı elde edilir.',
      solutionCode: r`export interface Sonuc {
  ad: string;
  gecti: boolean;
  hata: string;
}

export function rapor(sonuclar: Sonuc[]): string {
  const satirlar = sonuclar.map((s) => (s.gecti ? '✓ ' + s.ad : '✗ ' + s.ad + ': ' + s.hata));
  const gecen = sonuclar.filter((s) => s.gecti).length;
  const toplam = sonuclar.length;
  satirlar.push('Toplam: ' + toplam + ', Geçen: ' + gecen + ', Kalan: ' + (toplam - gecen));
  return satirlar.join('\n');
}
`,
      example: r`rapor([
  { ad: 'toplama', gecti: true, hata: '' },
  { ad: 'çıkarma', gecti: false, hata: 'beklenen 1, gelen 2' },
]);
// ✓ toplama
// ✗ çıkarma: beklenen 1, gelen 2
// Toplam: 2, Geçen: 1, Kalan: 1
`,
      checks: [
        { call: 'rapor([])', expected: 'Toplam: 0, Geçen: 0, Kalan: 0' },
        { call: "rapor([{ ad: 'a', gecti: true, hata: '' }, { ad: 'b', gecti: false, hata: 'x' }])", expected: '✓ a\n✗ b: x\nToplam: 2, Geçen: 1, Kalan: 1' },
        { call: "rapor([{ ad: 'a', gecti: true, hata: '' }])", expected: '✓ a\nToplam: 1, Geçen: 1, Kalan: 0' },
      ],
      sources: [functions, everyday],
    }),
];

// /projeler sayfasındaki proje tanımları (ders slug'larıyla); seed.mjs bu diziyi kullanır.
export const taProjects = [
  {
    slug: 'ta-test-case-tasarimi',
    courseId: 'test-otomasyon-temeller',
    title: 'Test Senaryosu ve Test Case Tasarımı',
    description: 'Test case fabrikası, gereksinim kapsam oranı ve risk bazlı önceliklendirme: bir test planının çekirdeğini saf TypeScript ile yaz.',
    archive: null,
    steps: ['ta-proje-tc-olustur', 'ta-proje-kapsam', 'ta-proje-onceliklendir'],
  },
  {
    slug: 'ta-sinir-deger-test-seti',
    courseId: 'test-otomasyon-temeller',
    title: 'Sınır Değer ve Denklik Sınıfı Test Seti',
    description: 'Yaş doğrulaması için denklik sınıfları, sınır değerler ve beklenen sonuçlu bir test seti üret.',
    archive: null,
    steps: ['ta-proje-denklik', 'ta-proje-sinir', 'ta-proje-test-seti'],
  },
  {
    slug: 'ta-mini-test-cercevesi',
    courseId: 'test-otomasyon-temeller',
    title: 'Mini Test Çerçevesi ve Raporlayıcı',
    description: 'Assertion, test çalıştırıcı ve metin raporlayıcıdan oluşan küçük bir test çerçevesi kur.',
    archive: null,
    steps: ['ta-proje-esit', 'ta-proje-calistir', 'ta-proje-rapor'],
  },
];

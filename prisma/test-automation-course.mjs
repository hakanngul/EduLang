// Test Otomasyonu Academy · 24 modül (7’si ISTQB CTFL v4.0.1 temelli). Modül 1-2 bu dosyada, ISTQB modülleri test-automation-istqb.mjs'te, 3-7 test-automation-playwright.mjs,
// 8-12 test-automation-api-bdd.mjs, 13-16 test-automation-advanced.mjs içinde.
// Statik içerik: bu derslerin kodu henüz sunucuda çalıştırılmaz (bkz. docs/test-automation-academy-plan.md, MVP sınırı).
// Kaynak sürümleri yayın öncesi doğrulanmalıdır; edition alanı bunu açıkça belirtir.
import { taLesson } from './ta-helpers.mjs';
import { playwrightModules, playwrightLessons } from './test-automation-playwright.mjs';
import { apiBddModules, apiBddLessons } from './test-automation-api-bdd.mjs';
import { advancedModules, advancedLessons } from './test-automation-advanced.mjs';
import { istqbModules, istqbLessons } from './test-automation-istqb.mjs';
import { taProjectModules, taProjectLessons } from './test-automation-projects.mjs';
const draft = 'Taslak · TypeScript 5.9 hedefli, yayın öncesi sürüm doğrulaması bekliyor';
const src = (title, url) => [title, url, draft];
const pyramid = src('Practical Test Pyramid (Martin Fowler)', 'https://martinfowler.com/articles/practical-test-pyramid.html');
const bestPractices = src('Playwright · Best Practices', 'https://playwright.dev/docs/best-practices');
const assertions = src('Playwright · Assertions', 'https://playwright.dev/docs/test-assertions');
const everyday = src('TypeScript Handbook · Everyday Types', 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html');
const objects = src('TypeScript Handbook · Object Types', 'https://www.typescriptlang.org/docs/handbook/2/objects.html');
const functionsDoc = src('TypeScript Handbook · More on Functions', 'https://www.typescriptlang.org/docs/handbook/2/functions.html');
const generics = src('TypeScript Handbook · Generics', 'https://www.typescriptlang.org/docs/handbook/2/generics.html');
const asyncDoc = src('MDN · async function', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function');

export const testAutomationCourses = [
  {
    id: 'test-otomasyon-temeller',
    title: 'Test Otomasyonu',
    description: 'Test düşüncesinden TypeScript’e, Playwright ve playwright-bdd ile UI/API testlerine, kararlı testlere ve CI’a: etkinlik ve bilet rezervasyon uygulaması üzerinden 24 modül (7’si ISTQB CTFL v4.0.1 temelli, derslerde bölüm ve öğrenme hedefi etiketi).',
    language: 'typescript',
    modules: [
      ['ta-test-dusuncesi', 'Giriş · Test düşüncesi'],
      ['ta-typescript', 'Giriş · TypeScript temelleri'],
      ...istqbModules,
      ...playwrightModules,
      ...apiBddModules,
      ...advancedModules,
      ...taProjectModules,
    ],
  },
];

export const testAutomationLessons = [
  taLesson('ta-test-dusuncesi', 'ta-test-piramidi', 'Test piramidi ve UI/API sınırı',
    'Bir davranışı hangi katmanda test edeceğini seç.',
    'Test piramidi, çok sayıda hızlı ve ucuz testi tabanda, az sayıda yavaş ve pahalı testi tepede tutmayı önerir. Birim testler tek bir fonksiyonun mantığını, API testleri sunucunun sözleşmesini, UI testleri ise kullanıcının gördüğü bütünü sınar.\n\nAynı davranışı üç katmanda tekrar tekrar test etmek bakım yükünü artırır. Örneğin kupon indirimi hesabı bir birim testle, “geçersiz kuponda 422 döner” bir API testiyle, “kullanıcı kuponu girince toplamın değiştiğini görür” ise tek bir UI testiyle yeterince korunabilir.\n\nBir testi yazmadan önce şunu sor: Bu davranışın bozulması hangi en alt katmanda yakalanır? Mümkünse oraya yaz; UI testini yalnızca kullanıcı akışının bütünlüğünü korumak için kullan.',
    ['Birim, API ve UI testlerinin sorumluluklarını ayırt et', 'Bir davranış için en ucuz yeterli katmanı seç'],
    {
      exercise: 'katmanSec fonksiyonu, verilen senaryo kimliğine göre en uygun test katmanını döndürsün: kupon-hesabi → birim, gecersiz-kupon-422 → api, rezervasyon-onay-mesaji → ui. Bilinmeyen senaryoda hata fırlat.',
      starter: "type Katman = 'birim' | 'api' | 'ui';\n\nexport function katmanSec(senaryo: string): Katman {\n  throw new Error('Alıştırmayı tamamla');\n}\n",
      hints: ['Senaryo kimliklerini bir Record<string, Katman> nesnesinde topla.', 'Eşleşme yoksa açık bir hata mesajıyla throw et.'],
      solutionText: 'Eşleştirmeyi veri olarak tutmak, yeni senaryo eklemeyi tek satırlık bir değişikliğe indirir. Bilinmeyen kimlikte sessizce varsayılan dönmek yerine hata vermek, yanlış yazılmış senaryoyu hemen ortaya çıkarır.',
      solutionCode: "type Katman = 'birim' | 'api' | 'ui';\n\nconst katmanlar: Record<string, Katman> = {\n  'kupon-hesabi': 'birim',\n  'gecersiz-kupon-422': 'api',\n  'rezervasyon-onay-mesaji': 'ui',\n};\n\nexport function katmanSec(senaryo: string): Katman {\n  const katman = katmanlar[senaryo];\n  if (!katman) throw new Error(`Bilinmeyen senaryo: ${senaryo}`);\n  return katman;\n}\n",
      example: "const piramit = [\n  { katman: 'birim', hiz: 'çok hızlı', adet: 'çok' },\n  { katman: 'api', hiz: 'hızlı', adet: 'orta' },\n  { katman: 'ui', hiz: 'yavaş', adet: 'az' },\n];\nconsole.table(piramit);\n",
      checks: [{ call: "katmanSec('kupon-hesabi')", expected: 'birim' }, { call: "katmanSec('gecersiz-kupon-422')", expected: 'api' }, { call: "katmanSec('rezervasyon-onay-mesaji')", expected: 'ui' }, { call: "katmanSec('yok')", throws: true }],
      sources: [pyramid, bestPractices],
    }),
  taLesson('ta-test-dusuncesi', 'ta-iyi-assertion', 'İyi assertion nasıl olur?',
    'Testin yanlış sebeple geçmesini önleyen doğrulamalar yaz.',
    'Bir assertion, testin neyi garanti ettiğini söyler. “Sayfa hata vermedi” gibi zayıf bir doğrulama, uygulama yanlış sonuç üretse bile geçebilir. İyi assertion belirli bir beklentiyi, anlaşılır bir hata mesajıyla sınar.\n\nKullanıcıya görünen davranışı doğrula: rezervasyon durumu, bilet sayısı ve toplam tutar gibi. Uygulamanın iç ayrıntılarına, örneğin CSS sınıfına veya rastgele bir kimliğe bağlanmak testi kırılgan yapar.\n\nYanlış sebeple geçen test, hiç testi olmamasından kötüdür; çünkü yanlış güven verir. Bu yüzden her testte “bu doğrulama hangi hatayı yakalar?” sorusunu cevaplayabilmelisin.',
    ['Zayıf ve güçlü assertion farkını açıkla', 'Birden çok beklentiyi okunur hata mesajlarına dönüştür'],
    {
      exercise: 'rezervasyonHatalari fonksiyonu bir rezervasyonu denetlesin ve bulunan her sorun için ayrı bir Türkçe mesaj döndürsün: durum “onaylandi” değilse, biletSayisi 1’den küçükse veya toplam biletSayisi * birimFiyat değerine eşit değilse. Sorun yoksa boş dizi döndür.',
      starter: "interface Rezervasyon {\n  durum: string;\n  biletSayisi: number;\n  birimFiyat: number;\n  toplam: number;\n}\n\nexport function rezervasyonHatalari(r: Rezervasyon): string[] {\n  return [];\n}\n",
      hints: ['Boş bir hatalar dizisi oluşturup koşul sağlandıkça push et.', 'Toplam karşılaştırmasında biletSayisi * birimFiyat hesabını kullan.'],
      solutionText: 'Hataları tek tek toplamak, ilk başarısızlıkta durmak yerine tüm sorunları bir kerede gösterir. Böylece hata raporu, düzeltme için yeterli bilgi verir.',
      solutionCode: "interface Rezervasyon {\n  durum: string;\n  biletSayisi: number;\n  birimFiyat: number;\n  toplam: number;\n}\n\nexport function rezervasyonHatalari(r: Rezervasyon): string[] {\n  const hatalar: string[] = [];\n  if (r.durum !== 'onaylandi') hatalar.push(`Durum onaylandi olmalı, gelen: ${r.durum}`);\n  if (r.biletSayisi < 1) hatalar.push('En az bir bilet olmalı');\n  if (r.toplam !== r.biletSayisi * r.birimFiyat) hatalar.push('Toplam, bilet sayısı ile birim fiyatın çarpımına eşit değil');\n  return hatalar;\n}\n",
      example: "const sonuc = { durum: 'onaylandi', biletSayisi: 2, toplam: 300 };\nconst zayif = sonuc !== undefined; // her zaman true: neyi sınadığı belirsiz\nconst guclu = sonuc.toplam === sonuc.biletSayisi * 150;\nconsole.log(zayif, guclu);\n",
      checks: [{ call: "rezervasyonHatalari({durum:'onaylandi',biletSayisi:2,birimFiyat:150,toplam:300})", expected: [] }, { call: "rezervasyonHatalari({durum:'bekliyor',biletSayisi:0,birimFiyat:100,toplam:5}).length", expected: 3 }],
      sources: [assertions, bestPractices],
    }),
  taLesson('ta-test-dusuncesi', 'ta-sinir-degerleri', 'Test vakası seçimi ve sınır değerler',
    'Az sayıda ama hata yakalayan test girdileri seç.',
    'Her olası girdiyi denemek mümkün değildir. İyi bir test vakası kümesi, hataların en sık çıktığı yerlere yoğunlaşır. Sınır değer analizi bunun en pratik yoludur: izin verilen aralığın alt ve üst sınırında, bir altında ve bir üstünde test et.\n\nÖrneğin bir rezervasyonda en fazla 4 bilet alınabiliyorsa 0, 1, 4 ve 5 değerleri tek bir 2 değerinden çok daha fazla bilgi verir. Hatalar çoğunlukla “küçüktür” ile “küçük eşittir” karıştığında ortaya çıkar.\n\nVakaları seçerken geçerli ve geçersiz girdileri ayrı sınıflar olarak düşün; her sınıftan temsilci ve sınırlardan örnek al.',
    ['Alt ve üst sınır değerlerini belirle', 'Geçerli ve geçersiz girdi sınıflarını ayır'],
    {
      exercise: 'sinirDegerleri fonksiyonu min ve max verilen bir aralık için şu altı sayıyı bu sırayla döndürsün: min-1, min, min+1, max-1, max, max+1. min, max değerinden büyükse hata fırlat.',
      starter: 'export function sinirDegerleri(min: number, max: number): number[] {\n  return [];\n}\n',
      hints: ['Önce min > max durumunu throw ile ele al.', 'Altı değeri tek bir dizi literal içinde sırayla yaz.'],
      solutionText: 'Geçersiz aralığı en başta reddetmek, sonraki hesapların her zaman anlamlı olmasını sağlar. Dönen dizi, doğrudan test girdisi tablosu olarak kullanılabilir.',
      solutionCode: "export function sinirDegerleri(min: number, max: number): number[] {\n  if (min > max) throw new Error('min, max değerinden büyük olamaz');\n  return [min - 1, min, min + 1, max - 1, max, max + 1];\n}\n",
      example: "// Bilet sayısı 1–4 arasında geçerli\nconst girdiler = [0, 1, 2, 4, 5];\nfor (const adet of girdiler) {\n  const gecerli = adet >= 1 && adet <= 4;\n  console.log(adet, gecerli);\n}\n",
      checks: [{ call: 'sinirDegerleri(1, 4)', expected: [0, 1, 2, 3, 4, 5] }, { call: 'sinirDegerleri(5, 1)', throws: true }],
      sources: [bestPractices, pyramid],
    }),
  taLesson('ta-typescript', 'ta-ts-turler', 'Türler ve tür çıkarımı',
    'string, number, boolean ve birleşim türlerini kullan.',
    'TypeScript, JavaScript’e statik tür denetimi ekler. Temel türler string, number ve boolean’dır. Çoğu yerde tür açıkça yazılmaz; derleyici değerden türü çıkarır. Fonksiyon parametrelerinde ise tür yazmak gerekir.\n\nBirleşim türü, bir değerin birkaç olası değerden biri olabileceğini söyler: \'bos\' | \'kismen\' | \'dolu\' gibi. Derleyici bu listenin dışındaki bir değeri reddeder, yazım hatalarını çalışmadan yakalar.\n\nTest kodunda bu çok işe yarar: durum adları, rol adları ve tarayıcı adları gibi sabit kümeler birleşim türü olarak yazılırsa hatalı bir değer testi çalıştırmadan fark edilir.',
    ['Tür çıkarımı ile açık tür notasyonunu ayırt et', 'Birleşim türü ile sabit değer kümesi tanımla'],
    {
      exercise: 'doluluk fonksiyonu kapasite ve satilan değerlerinden durumu döndürsün: satilan 0 ise \'bos\', kapasiteye ulaştıysa veya aştıysa \'dolu\', diğer durumlarda \'kismen\'.',
      starter: "type Doluluk = 'bos' | 'kismen' | 'dolu';\n\nexport function doluluk(kapasite: number, satilan: number): Doluluk {\n  return 'bos';\n}\n",
      hints: ['Önce satilan === 0 durumunu kontrol et.', 'satilan >= kapasite koşulu hem tam dolu hem aşırı satışı kapsar.'],
      solutionText: 'Koşulları belirli olandan genele doğru sıralamak okunabilirliği artırır. Dönüş türü birleşim türü olduğu için derleyici üç değer dışında bir şey döndürmene izin vermez.',
      solutionCode: "type Doluluk = 'bos' | 'kismen' | 'dolu';\n\nexport function doluluk(kapasite: number, satilan: number): Doluluk {\n  if (satilan === 0) return 'bos';\n  if (satilan >= kapasite) return 'dolu';\n  return 'kismen';\n}\n",
      example: "let ad = 'Konser'; // string olarak çıkarılır\nconst kapasite: number = 120;\nlet durum: 'acik' | 'kapali' = 'acik';\ndurum = 'kapali';\nconsole.log(ad, kapasite, durum);\n",
      checks: [{ call: 'doluluk(100, 0)', expected: 'bos' }, { call: 'doluluk(100, 40)', expected: 'kismen' }, { call: 'doluluk(100, 100)', expected: 'dolu' }, { call: 'doluluk(100, 101)', expected: 'dolu' }],
      sources: [everyday],
    }),
  taLesson('ta-typescript', 'ta-ts-nesneler', 'Nesne türleri ve interface',
    'Test verisini interface ile tanımla; isteğe bağlı alanları ele al.',
    'interface, bir nesnenin hangi alanlara sahip olduğunu tanımlar. Test verisi çoğunlukla nesne olduğundan, ortak veri şekillerini bir kez tanımlayıp her yerde kullanmak hem yazım hatalarını hem de eksik alanları yakalar.\n\nİsteğe bağlı alan adın sonuna ? koyarak yazılır; değeri number | undefined olur. Kullanmadan önce değerin var olup olmadığını denetlemelisin. readonly ise bir alanın sonradan değiştirilmesini engeller; sabit test verisi için uygundur.\n\nUyarı: TypeScript türleri yalnızca derleme zamanında vardır. Sunucudan gelen JSON’un gerçekten bu şekle uyduğunu çalışma zamanında ayrıca doğrulamak gerekir; API testlerinde bunu göreceksin.',
    ['interface ile nesne şekli tanımla', 'İsteğe bağlı alanı güvenli kullan'],
    {
      exercise: 'fiyatEtiketi fonksiyonu bir Etkinlik alsın. indirimliFiyat tanımlıysa “İndirimli: 80 TL”, değilse “Fiyat: 100 TL” biçiminde metin döndürsün. İndirimli fiyat 0 ise de tanımlı sayılmalıdır.',
      starter: 'interface Etkinlik {\n  readonly ad: string;\n  fiyat: number;\n  indirimliFiyat?: number;\n}\n\nexport function fiyatEtiketi(e: Etkinlik): string {\n  return \'\';\n}\n',
      hints: ['Doğrudan if (e.indirimliFiyat) yazma; 0 değeri yanlışlıkla elenir.', 'e.indirimliFiyat !== undefined ile açıkça karşılaştır.'],
      solutionText: 'Truthy kontrolü 0 değerini “yok” sayar ve ücretsiz etkinliği yanlış etiketler. undefined ile açık karşılaştırma bu kenar durumu doğru yönetir.',
      solutionCode: "interface Etkinlik {\n  readonly ad: string;\n  fiyat: number;\n  indirimliFiyat?: number;\n}\n\nexport function fiyatEtiketi(e: Etkinlik): string {\n  if (e.indirimliFiyat !== undefined) return `İndirimli: ${e.indirimliFiyat} TL`;\n  return `Fiyat: ${e.fiyat} TL`;\n}\n",
      example: "interface Kullanici {\n  ad: string;\n  rol: 'misafir' | 'uye' | 'yonetici';\n  telefon?: string;\n}\nconst ada: Kullanici = { ad: 'Ada', rol: 'uye' };\nconsole.log(ada.telefon ?? 'telefon yok');\n",
      checks: [{ call: "fiyatEtiketi({ad:'A',fiyat:100})", expected: 'Fiyat: 100 TL' }, { call: "fiyatEtiketi({ad:'A',fiyat:100,indirimliFiyat:80})", expected: 'İndirimli: 80 TL' }, { call: "fiyatEtiketi({ad:'A',fiyat:100,indirimliFiyat:0})", expected: 'İndirimli: 0 TL' }],
      sources: [objects, everyday],
    }),
  taLesson('ta-typescript', 'ta-ts-fonksiyonlar-diziler', 'Fonksiyonlar, diziler ve generics',
    'Dizi üzerinde çalışan, türü korunan yardımcı fonksiyonlar yaz.',
    'Fonksiyon imzasında parametre ve dönüş türlerini yazarsın. Bir fonksiyonu başka bir fonksiyona parametre olarak verebilirsin; (x: T) => boolean gibi bir tür, “T alıp boolean döndüren fonksiyon” demektir.\n\nGenerics, aynı fonksiyonu farklı türlerle güvenle kullanmanı sağlar. filtrele<T>(liste: T[], kosul: (x: T) => boolean): T[] imzası, dizinin eleman türünü kaybetmeden döndürür. Bu yüzden Etkinlik dizisini filtrelediğinde sonuç yine Etkinlik[] olur.\n\nTest yardımcı kodlarında bu kalıp sıktır: bir listeden belirli kayıtları seçmek, bir alanı ayıklamak veya kayıtları gruplamak.',
    ['Fonksiyon türünü parametre olarak kullan', 'Basit bir generic fonksiyon yaz'],
    {
      exercise: 'filtrele fonksiyonunu generic olarak yaz: kosul fonksiyonunu sağlayan elemanlardan oluşan yeni bir dizi döndürsün. Orijinal diziyi değiştirme. Dahili Array.prototype.filter kullanmadan, döngüyle yaz.',
      starter: 'export function filtrele<T>(liste: T[], kosul: (eleman: T) => boolean): T[] {\n  return [];\n}\n',
      hints: ['Boş bir sonuç dizisi oluştur: const sonuc: T[] = [].', 'for...of ile dolaş ve koşul doğruysa push et.'],
      solutionText: 'Sonuç için yeni bir dizi oluşturmak orijinali değiştirmez; testlerde paylaşılan verinin istemeden bozulmasını önler. Generic T sayesinde dönüş türü girdi türünü korur.',
      solutionCode: 'export function filtrele<T>(liste: T[], kosul: (eleman: T) => boolean): T[] {\n  const sonuc: T[] = [];\n  for (const eleman of liste) {\n    if (kosul(eleman)) sonuc.push(eleman);\n  }\n  return sonuc;\n}\n',
      example: "const fiyatlar = [50, 120, 80, 200];\nconst ucuzlar = fiyatlar.filter((f) => f < 100);\nconsole.log(ucuzlar);\n",
      checks: [{ call: 'filtrele([1,2,3,4], (n) => n % 2 === 0)', expected: [2, 4] }, { call: "filtrele(['a','bb'], (s) => s.length > 1)", expected: ['bb'] }],
      sources: [functionsDoc, generics],
    }),
  taLesson('ta-typescript', 'ta-ts-async', 'async/await, Promise ve hata yakalama',
    'Asenkron işlemleri sırayla bekle ve hatayı kontrollü ele al.',
    'Tarayıcı ve ağ işlemleri zaman alır; bu yüzden Playwright’ın neredeyse tüm API’leri Promise döndürür. async fonksiyon her zaman bir Promise verir; await ise o Promise sonuçlanana kadar fonksiyonun devamını bekletir.\n\nEn sık yapılan hata await’i unutmaktır. Bu durumda test, işlem bitmeden sonraki satıra geçer; sonuç bazen geçer, bazen kırılır ve flaky bir test ortaya çıkar. Derleyici ve linter bu hatayı yakalamana yardım eder.\n\nBir Promise reddedildiğinde await ifadesi hata fırlatır; try/catch ile yakalanır. Hatayı yutmak yerine anlamlı bir sonuca veya daha açık bir hataya dönüştür.',
    ['await’in neden gerekli olduğunu açıkla', 'Reddedilen Promise’i try/catch ile ele al'],
    {
      exercise: 'guvenliGetir fonksiyonu bir getir fonksiyonu alsın. Promise başarıyla sonuçlanırsa değeri döndürsün; reddedilirse “hata: ” ile hata mesajını birleştirip döndürsün. Hata Error değilse “hata: bilinmeyen” döndür.',
      starter: 'export async function guvenliGetir(getir: () => Promise<string>): Promise<string> {\n  return \'\';\n}\n',
      hints: ['try içinde return await getir() kullan; await olmadan hata yakalanmaz.', 'catch bloğunda hatanın Error olup olmadığını instanceof ile kontrol et.'],
      solutionText: 'try içindeki return await önemlidir: await olmazsa Promise doğrudan döndürülür ve red durumu catch bloğuna uğramaz. instanceof Error denetimi, fırlatılan değerin her zaman Error olmadığı gerçeğini karşılar.',
      solutionCode: "export async function guvenliGetir(getir: () => Promise<string>): Promise<string> {\n  try {\n    return await getir();\n  } catch (hata) {\n    return hata instanceof Error ? `hata: ${hata.message}` : 'hata: bilinmeyen';\n  }\n}\n",
      example: "const bekle = (ms: number) => new Promise<void>((coz) => setTimeout(coz, ms));\n\nasync function main() {\n  await bekle(100);\n  console.log('100 ms sonra');\n}\nmain();\n",
      checks: [{ call: "await guvenliGetir(async () => 'tamam')", expected: 'tamam' }, { call: "await guvenliGetir(async () => { throw new Error('ağ') })", expected: 'hata: ağ' }, { call: "await guvenliGetir(() => Promise.reject('x'))", expected: 'hata: bilinmeyen' }],
      sources: [asyncDoc, everyday],
    }),
  ...istqbLessons,
  ...playwrightLessons,
  ...apiBddLessons,
  ...advancedLessons,
  ...taProjectLessons,
];

// Test Otomasyonu Academy · ISTQB CTFL temelli 6 modül (v4.0 bölüm yapısını izler).
// Statik içerik: kod sunucuda çalıştırılmaz. Anlatımlar özgün Türkçe metindir; müfredat metninden kopya değildir.
// Müfredat sürümü ve terimler yayın öncesi resmî ISTQB CTFL belgesiyle doğrulanmalıdır (bkz. edition alanı).
import { r, taLesson } from './ta-helpers.mjs';
import { tagExisting } from './istqb-helpers.mjs';
import { istqbMoreLessons } from './test-automation-istqb-more.mjs';

export const istqbModules = [
  ['ta-istqb-temeller', 'ISTQB · Test temelleri'],
  ['ta-istqb-surec', 'ISTQB · Test seviyeleri ve türleri'],
  ['ta-istqb-statik', 'ISTQB · Statik test'],
  ['ta-istqb-kara-kutu', 'ISTQB · Test teknikleri: kara kutu'],
  ['ta-istqb-beyaz-deneyim', 'ISTQB · Beyaz kutu ve deneyim temelli'],
  ['ta-istqb-isbirligi', 'ISTQB · İş birliği temelli yaklaşımlar'],
  ['ta-istqb-yonetim', 'ISTQB · Test yönetimi ve araçlar'],
];


const L = (moduleId, slug, title, summary, explanation, objectives, cfg) =>
  taLesson(moduleId, slug, title, summary, explanation, objectives, { sources: [], ...cfg });

const baseLessons = [
  // ---------- 1. Test temelleri ----------
  L('ta-istqb-temeller', 'ta-istqb-hata-kusur-ariza', 'Hata, kusur ve arıza',
    'İnsan hatası, koddaki kusur ve çalışırken görülen arızayı ayır.',
    'ISTQB terminolojisinde üç ayrı kavram vardır. Hata (error), bir insanın yaptığı yanlıştır: gereksinimi yanlış anlamak ya da yanlış koşul yazmak gibi. Kusur (defect), bu hatanın kodda, belgede ya da yapılandırmada bıraktığı izdir. Arıza (failure) ise kusurlu kod çalıştığında kullanıcının ya da testin gördüğü yanlış davranıştır.\n\nHer kusur arızaya yol açmaz: o koda hiç ulaşılmayan bir yolda duruyor olabilir. Her arıza da kusurdan gelmez; ortam koşulları ya da donanım etkisi de arıza gibi görünebilir. Bu ayrım, hata raporu yazarken “ne gördüm” (arıza) ile “neden oldu” (kusur) bilgisini karıştırmamanı sağlar.\n\nTest, arızaları ortaya çıkarır; kusuru bulup düzeltmek ise hata ayıklamadır (debugging). Bu iki faaliyet farklıdır ve farklı rollerce yapılabilir.',
    ['Error, defect ve failure kavramlarını ayırt et', 'Testin ve hata ayıklamanın farkını açıkla'],
    {
      exercise: 'kavram fonksiyonu bir olay tanımını alıp ISTQB kavramını döndürsün: "insan-yanlisi" → "error", "kodda-kusur" → "defect", "calisirken-yanlis-davranis" → "failure". Bilinmeyen tanımda hata fırlat.',
      starter: "type Kavram = 'error' | 'defect' | 'failure';\n\nexport function kavram(tanim: string): Kavram {\n  throw new Error('Alıştırmayı tamamla');\n}\n",
      hints: ['Eşleştirmeyi bir Record<string, Kavram> nesnesinde topla.', 'Eşleşme yoksa açık mesajlı bir hata fırlat.'],
      solutionText: 'Eşleştirme veri olarak tutulduğunda yeni tanım eklemek tek satırdır. Bilinmeyen girdide hata vermek, yazım hatasını sessizce yutmaz.',
      solutionCode: r`type Kavram = 'error' | 'defect' | 'failure';

const harita: Record<string, Kavram> = {
  'insan-yanlisi': 'error',
  'kodda-kusur': 'defect',
  'calisirken-yanlis-davranis': 'failure',
};

export function kavram(tanim: string): Kavram {
  const sonuc = harita[tanim];
  if (!sonuc) throw new Error('Bilinmeyen tanım: ' + tanim);
  return sonuc;
}
`,
      example: "// Hata (error): geliştirici ≥ yerine > yazdı\n// Kusur (defect): koddaki yanlış koşul\n// Arıza (failure): 4 bilet alınırken sistem reddediyor\nconst bilet = 4;\nconst izinli = bilet > 4 ? false : true;\nconsole.log(izinli);\n",
      checks: [{ call: "kavram('insan-yanlisi')", expected: 'error' }, { call: "kavram('kodda-kusur')", expected: 'defect' }, { call: "kavram('calisirken-yanlis-davranis')", expected: 'failure' }, { call: "kavram('yok')", throws: true }],
    }),
  L('ta-istqb-temeller', 'ta-istqb-yedi-ilke', 'Yedi test ilkesi ve hata kümelenmesi',
    'Test ilkelerini bilerek test çabasını doğru yere yönelt.',
    'CTFL testin yedi genel ilkesini sıralar: test, hataların varlığını gösterir ama yokluğunu kanıtlayamaz; kapsamlı (her girdiyi deneyen) test mümkün değildir; erken test zaman ve para kazandırır; hatalar kümelenir; aynı testler tekrarlandıkça etkisini yitirir; test bağlama bağlıdır; hatasız yazılım yanılgısı, hatasız olmanın tek başına kullanıcı ihtiyacını karşılamadığını söyler.\n\nHata kümelenmesi pratik bir araçtır: hataların büyük bölümü çoğu zaman küçük bir modül kümesinde çıkar. Hata sayılarını modül bazında izleyip en çok hata veren modüllere daha fazla test çabası ayırmak, sınırlı zamanı verimli kullanmanın yoludur.\n\nİlkeleri ezberlemek yerine karar anlarında kullan: “her şeyi test edemem, öyleyse riske göre seçmeliyim” demek ikinci ilkenin uygulamasıdır.',
    ['Yedi ilkeyi kendi cümlelerinle açıkla', 'Hata kümelenmesini sayılardan çıkar'],
    {
      exercise: 'kumelenme fonksiyonu modül adı → hata sayısı nesnesi alsın. Hataların en az %80’ini kapsayan en az sayıda modülün adını, hata sayısına göre azalan sırayla (eşitlikte ada göre alfabetik) döndürsün. Toplam hata 0 ise boş dizi döndür.',
      starter: 'export function kumelenme(hatalar: Record<string, number>): string[] {\n  return [];\n}\n',
      hints: ['Object.entries ile diziye çevirip sayıya göre azalan, eşitlikte ada göre sırala.', 'Toplamın %80’ine ulaşana kadar modülleri sırayla ekle; ulaşınca dur.'],
      solutionText: 'Önce sıralamak, sonra kümülatif toplamla ilerlemek eşik aşıldığı anda durmanı sağlar. Eşitlikte alfabetik sıra sonucu deterministik yapar.',
      solutionCode: r`export function kumelenme(hatalar: Record<string, number>): string[] {
  const girdiler = Object.entries(hatalar).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const toplam = girdiler.reduce((t, [, n]) => t + n, 0);
  if (toplam === 0) return [];
  const sonuc: string[] = [];
  let birikim = 0;
  for (const [ad, n] of girdiler) {
    if (birikim >= toplam * 0.8) break;
    sonuc.push(ad);
    birikim += n;
  }
  return sonuc;
}
`,
      example: "const hatalar = { odeme: 40, rezervasyon: 35, profil: 15, yardim: 10 };\nconst toplam = Object.values(hatalar).reduce((a, b) => a + b, 0);\nconsole.log(toplam); // 100\n",
      checks: [{ call: 'kumelenme({a:50,b:30,c:10,d:10})', expected: ['a', 'b'] }, { call: 'kumelenme({x:1,y:1})', expected: ['x', 'y'] }, { call: 'kumelenme({x:0})', expected: [] }],
    }),

  // ---------- 2. Seviyeler ve türler ----------
  L('ta-istqb-surec', 'ta-istqb-test-seviyeleri', 'Test seviyeleri',
    'Bir testin hangi seviyeye ait olduğunu odağına göre belirle.',
    'CTFL beş test seviyesi sayar: bileşen (birim) testi tek bir bileşeni, bileşen entegrasyon testi bileşenler arasındaki arayüzü ve etkileşimi, sistem testi sistemin bütününü gereksinimlere göre, sistem entegrasyon testi sistemler ya da servisler arası arayüzü, kabul testi ise kullanıcı ya da işletme ihtiyacına uygunluğu sınar.\n\nSeviyeyi odağa göre seçersin: tek fonksiyonun mantığı bileşen, iki modülün birbirine verdiği veri entegrasyon, uçtan uca iş akışı sistem seviyesidir. Aynı seviyede farklı test türleri (işlevsel, performans gibi) çalışabilir; tür ile seviye ayrı eksenlerdir.\n\nBu, kursun test piramidi dersiyle de uyumludur: alt seviyeler hızlı ve çok, üst seviyeler yavaş ve az olmalıdır.',
    ['Beş test seviyesini ve odaklarını say', 'Seviye ile test türünü birbirinden ayır'],
    {
      exercise: 'seviyeSec fonksiyonu odağı alıp seviyeyi döndürsün: "tek-fonksiyon" → "bilesen", "moduller-arasi-arayuz" → "bilesen-entegrasyonu", "butun-sistem-gereksinimleri" → "sistem", "sistemler-arasi-arayuz" → "sistem-entegrasyonu", "kullanici-ihtiyaci" → "kabul". Bilinmeyen odakta hata fırlat.',
      starter: "type Seviye = 'bilesen' | 'bilesen-entegrasyonu' | 'sistem' | 'sistem-entegrasyonu' | 'kabul';\n\nexport function seviyeSec(odak: string): Seviye {\n  throw new Error('Alıştırmayı tamamla');\n}\n",
      hints: ['Beş eşleşmeyi bir Record içinde tut.', 'Bulunamazsa throw et.'],
      solutionText: 'Birleşim türü, dönüş değerinin yalnızca beş geçerli seviyeden biri olmasını derleyiciye güvence altına aldırır.',
      solutionCode: r`type Seviye = 'bilesen' | 'bilesen-entegrasyonu' | 'sistem' | 'sistem-entegrasyonu' | 'kabul';

const harita: Record<string, Seviye> = {
  'tek-fonksiyon': 'bilesen',
  'moduller-arasi-arayuz': 'bilesen-entegrasyonu',
  'butun-sistem-gereksinimleri': 'sistem',
  'sistemler-arasi-arayuz': 'sistem-entegrasyonu',
  'kullanici-ihtiyaci': 'kabul',
};

export function seviyeSec(odak: string): Seviye {
  const seviye = harita[odak];
  if (!seviye) throw new Error('Bilinmeyen odak: ' + odak);
  return seviye;
}
`,
      example: "const seviyeler = ['bilesen', 'bilesen-entegrasyonu', 'sistem', 'sistem-entegrasyonu', 'kabul'];\nconsole.log(seviyeler.length);\n",
      checks: [{ call: "seviyeSec('tek-fonksiyon')", expected: 'bilesen' }, { call: "seviyeSec('moduller-arasi-arayuz')", expected: 'bilesen-entegrasyonu' }, { call: "seviyeSec('butun-sistem-gereksinimleri')", expected: 'sistem' }, { call: "seviyeSec('sistemler-arasi-arayuz')", expected: 'sistem-entegrasyonu' }, { call: "seviyeSec('kullanici-ihtiyaci')", expected: 'kabul' }, { call: "seviyeSec('x')", throws: true }],
    }),
  L('ta-istqb-surec', 'ta-istqb-dogrulama-regresyon', 'Doğrulama (confirmation) ve regresyon testi',
    'Düzeltmeden sonra ne yeniden test edilir, ne korunur?',
    'Bir hata düzeltildiğinde iki ayrı soru sorulur. Birincisi: hata gerçekten giderildi mi? Bunu doğrulama testi (confirmation testing) yanıtlar; hatayı ortaya çıkaran senaryo yeniden çalıştırılır. İkincisi: düzeltme başka bir yeri bozdu mu? Bunu regresyon testi yanıtlar; değişiklikten etkilenebilecek alanlardaki mevcut testler yeniden çalıştırılır.\n\nRegresyon testleri tekrar tekrar çalıştığı için otomasyonun en değerli olduğu yerdir. Playwright ile yazdığın testlerin çoğu aslında regresyon güvenlik ağıdır.\n\nBakım testi (maintenance testing), canlıdaki sistemde yapılan değişiklik, taşıma ya da emeklilik sonrası yapılan testtir; tetikleyici olan değişikliğin etki analizi hangi regresyon testlerinin seçileceğini belirler.',
    ['Doğrulama ve regresyon testini ayırt et', 'Etki analizinden regresyon kümesi seç'],
    {
      exercise: 'yenidenTestPlani fonksiyonu düzeltilen hata kimliklerini ve değişiklikten etkilenen modül adlarını alsın. { dogrulama, regresyon } nesnesi döndürsün: dogrulama kimlikleri olduğu gibi, regresyon ise modül adlarının tekrarsız ve alfabetik sıralı hali olsun. Girdi dizilerini değiştirme.',
      starter: 'export function yenidenTestPlani(hatalar: string[], moduller: string[]): { dogrulama: string[]; regresyon: string[] } {\n  return { dogrulama: [], regresyon: [] };\n}\n',
      hints: ['Tekrarları kaldırmak için new Set kullan.', 'sort() diziyi yerinde değiştirir; önce kopya al.'],
      solutionText: 'Set ile tekrar kaldırılır; yeni dizi oluşturmak girdiyi bozmaz. İki liste ayrı tutulduğu için raporda hangisinin neyi doğruladığı net görünür.',
      solutionCode: r`export function yenidenTestPlani(hatalar: string[], moduller: string[]): { dogrulama: string[]; regresyon: string[] } {
  return {
    dogrulama: [...hatalar],
    regresyon: [...new Set(moduller)].sort(),
  };
}
`,
      example: "const duzeltilen = ['BUG-12'];\nconst etkilenen = ['odeme', 'rezervasyon', 'odeme'];\nconsole.log(duzeltilen, new Set(etkilenen).size);\n",
      checks: [{ call: "yenidenTestPlani(['BUG-1'], ['odeme','arama','odeme'])", expected: { dogrulama: ['BUG-1'], regresyon: ['arama', 'odeme'] } }, { call: 'yenidenTestPlani([], [])', expected: { dogrulama: [], regresyon: [] } }],
    }),

  // ---------- 3. Statik test ----------
  L('ta-istqb-statik', 'ta-istqb-statik-dinamik', 'Statik ve dinamik test',
    'Kodu çalıştırmadan bulunabilen kusurları tanı.',
    'Dinamik testte yazılım çalıştırılır ve davranışı gözlenir. Statik testte ise çalışma ürünleri (gereksinim, tasarım, kod) çalıştırılmadan incelenir: gözden geçirme (review) ve statik analiz araçları bu gruptadır.\n\nStatik test, gereksinimdeki belirsizlik, tutarsızlık, tasarım hatası ya da kodlama standardı ihlali gibi kusurları çok erken, düzeltmesi ucuzken yakalar. Dinamik test ise ancak çalışırken ortaya çıkan davranış sorunlarını (performans, entegrasyon hatası) bulur. İkisi birbirinin yerini tutmaz, birbirini tamamlar.\n\nOtomasyon bağlamında linter ve tür denetimi (TypeScript derleyicisi) statik analizdir; Playwright testi ise dinamiktir.',
    ['Statik ve dinamik testi tanımla', 'Hangi kusurun hangi yöntemle bulunduğunu söyle'],
    {
      exercise: 'testTuru fonksiyonu bir faaliyet adını alıp "statik" ya da "dinamik" döndürsün. Statik: "kod-incelemesi", "gereksinim-gozden-gecirme", "linter-calistir", "tip-denetimi". Dinamik: "birim-testi-calistir", "playwright-testi-calistir", "performans-testi". Bilinmeyen faaliyette hata fırlat.',
      starter: "export function testTuru(faaliyet: string): 'statik' | 'dinamik' {\n  throw new Error('Alıştırmayı tamamla');\n}\n",
      hints: ['İki ayrı Set oluştur: statik ve dinamik faaliyetler.', 'Hiçbirinde yoksa throw et.'],
      solutionText: 'Set üyelik sorgusu okunaklıdır ve yeni faaliyet eklemek tek satırdır.',
      solutionCode: r`const statik = new Set(['kod-incelemesi', 'gereksinim-gozden-gecirme', 'linter-calistir', 'tip-denetimi']);
const dinamik = new Set(['birim-testi-calistir', 'playwright-testi-calistir', 'performans-testi']);

export function testTuru(faaliyet: string): 'statik' | 'dinamik' {
  if (statik.has(faaliyet)) return 'statik';
  if (dinamik.has(faaliyet)) return 'dinamik';
  throw new Error('Bilinmeyen faaliyet: ' + faaliyet);
}
`,
      example: "// tsc --noEmit: kodu çalıştırmadan tür hatası bulur (statik)\n// playwright test: tarayıcıda çalıştırır (dinamik)\nconsole.log('statik + dinamik');\n",
      checks: [{ call: "testTuru('kod-incelemesi')", expected: 'statik' }, { call: "testTuru('tip-denetimi')", expected: 'statik' }, { call: "testTuru('playwright-testi-calistir')", expected: 'dinamik' }, { call: "testTuru('x')", throws: true }],
    }),
  L('ta-istqb-statik', 'ta-istqb-gozden-gecirme', 'Gözden geçirme süreci',
    'Beş adımlı gözden geçirme akışını ve inceleme türlerini öğren.',
    'CTFL gözden geçirme sürecini beş faaliyetle anlatır: planlama, gözden geçirmeyi başlatma, bireysel inceleme, iletişim ve analiz, düzeltme ve raporlama. Her katılımcı önce kendi başına inceler; sonra bulgular ortak toplantıda ya da çevrimiçi tartışılır ve hangilerinin kusur sayılacağına karar verilir.\n\nGözden geçirme türleri biçimsellik düzeyine göre ayrılır: gayriresmî (informal) gözden geçirme, walkthrough, teknik gözden geçirme ve inspection (en biçimsel olanı). Gün içinde yaptığın kod incelemesi (pull request review) pratikte gayriresmî ya da teknik gözden geçirmeye karşılık gelir.\n\nİyi bir gözden geçirmenin başarısı, doğru kişilerin dahil olması, yeterli hazırlık süresi ve kişiyi değil çalışma ürününü eleştiren bir kültüre bağlıdır.',
    ['Gözden geçirmenin beş faaliyetini sırala', 'İnceleme türlerini biçimsellik düzeyine göre ayır'],
    {
      exercise: 'sonrakiAdim fonksiyonu mevcut adımı alıp bir sonraki adımı döndürsün. Sıra: "planlama", "baslatma", "bireysel-inceleme", "iletisim-ve-analiz", "duzeltme-ve-raporlama". Son adımda null döndür; bilinmeyen adımda hata fırlat.',
      starter: 'export function sonrakiAdim(adim: string): string | null {\n  return null;\n}\n',
      hints: ['Adımları sıralı bir diziye koy ve indexOf kullan.', 'indexOf -1 dönerse bilinmeyen adımdır.'],
      solutionText: 'Sırayı tek bir dizide tutmak, adım eklendiğinde ya da sıra değiştiğinde tek yerden düzeltmeyi sağlar.',
      solutionCode: r`const adimlar = ['planlama', 'baslatma', 'bireysel-inceleme', 'iletisim-ve-analiz', 'duzeltme-ve-raporlama'];

export function sonrakiAdim(adim: string): string | null {
  const i = adimlar.indexOf(adim);
  if (i === -1) throw new Error('Bilinmeyen adım: ' + adim);
  return adimlar[i + 1] ?? null;
}
`,
      example: "const turler = ['gayriresmi', 'walkthrough', 'teknik', 'inspection'];\nconsole.log(turler[turler.length - 1]); // en biçimsel\n",
      checks: [{ call: "sonrakiAdim('planlama')", expected: 'baslatma' }, { call: "sonrakiAdim('bireysel-inceleme')", expected: 'iletisim-ve-analiz' }, { call: "sonrakiAdim('duzeltme-ve-raporlama')", expected: null }, { call: "sonrakiAdim('x')", throws: true }],
    }),

  // ---------- 4. Kara kutu teknikleri ----------
  L('ta-istqb-kara-kutu', 'ta-istqb-esdeger-sinir', 'Eşdeğerlik bölümleme ve sınır değer analizi',
    'Girdi uzayını bölümlere ayır ve sınırlardan test değeri seç.',
    'Eşdeğerlik bölümleme (equivalence partitioning) girdileri, yazılımın aynı davranışı göstereceği varsayılan gruplara ayırır. Her bölümden tek bir temsilci seçmek yeterlidir. Geçerli bölümlerin yanında geçersiz bölümler de test edilir.\n\nSınır değer analizi (boundary value analysis) bölümlerin kenarlarına odaklanır, çünkü hatalar çoğunlukla “<” ile “≤” karıştığında ortaya çıkar. CTFL iki değerli yaklaşımı anlatır: her sınır için sınırın kendisi ve komşu bölümdeki en yakın değer test edilir. Bilet sayısı 1–4 ise 0, 1, 4 ve 5 seçilir. Üç değerli yaklaşım ek olarak sınırın diğer yanındaki komşuyu da ekler.\n\nBu iki teknik birlikte, az sayıda testle yüksek hata yakalama oranı sağlar.',
    ['Geçerli ve geçersiz bölümleri belirle', 'İki değerli sınır değer analizi uygula'],
    {
      exercise: 'bolum(deger, min, max) değerin hangi bölümde olduğunu döndürsün: "gecersiz-alt", "gecerli" ya da "gecersiz-ust". ikiDegerSinir(min, max) ise [min-1, min, max, max+1] dizisini döndürsün. min > max ise ikisi de hata fırlatsın.',
      starter: "export function bolum(deger: number, min: number, max: number): 'gecersiz-alt' | 'gecerli' | 'gecersiz-ust' {\n  return 'gecerli';\n}\n\nexport function ikiDegerSinir(min: number, max: number): number[] {\n  return [];\n}\n",
      hints: ['Önce min > max durumunu throw ile ele al.', 'deger < min alt, deger > max üst, geri kalanı geçerlidir.'],
      solutionText: 'Aralık doğrulaması iki fonksiyonda da en başta yapılır. Sınır değerleri fonksiyon üretir; böylece aralık değişince test girdileri de otomatik değişir.',
      solutionCode: r`function aralikKontrol(min: number, max: number): void {
  if (min > max) throw new Error('min, max değerinden büyük olamaz');
}

export function bolum(deger: number, min: number, max: number): 'gecersiz-alt' | 'gecerli' | 'gecersiz-ust' {
  aralikKontrol(min, max);
  if (deger < min) return 'gecersiz-alt';
  if (deger > max) return 'gecersiz-ust';
  return 'gecerli';
}

export function ikiDegerSinir(min: number, max: number): number[] {
  aralikKontrol(min, max);
  return [min - 1, min, max, max + 1];
}
`,
      example: "// Bilet sayısı 1-4 geçerli\nfor (const adet of [0, 1, 4, 5]) {\n  console.log(adet, adet >= 1 && adet <= 4);\n}\n",
      checks: [{ call: 'bolum(0, 1, 4)', expected: 'gecersiz-alt' }, { call: 'bolum(3, 1, 4)', expected: 'gecerli' }, { call: 'bolum(5, 1, 4)', expected: 'gecersiz-ust' }, { call: 'ikiDegerSinir(1, 4)', expected: [0, 1, 4, 5] }, { call: 'ikiDegerSinir(5, 1)', throws: true }],
    }),
  L('ta-istqb-kara-kutu', 'ta-istqb-karar-durum', 'Karar tablosu ve durum geçişi testi',
    'Koşul kombinasyonlarını ve durum değişimlerini sistemli test et.',
    'Karar tablosu testi (decision table testing), birden çok koşulun birleşiminden doğan iş kurallarını sistemli sınar. Tablonun her sütunu bir koşul kombinasyonu ve beklenen eylemdir. Örneğin “üye mi?” ve “geçerli kupon var mı?” iki koşulu dört kombinasyon üretir; her birinin ayrı bir testi olur. Böylece unutulan kombinasyon görünür hale gelir.\n\nDurum geçişi testi (state transition testing) ise bir nesnenin durumları ve olaylarla yaptığı geçişleri modeller. Rezervasyon “bekliyor” durumundan “onaylandı” ya da “iptal”e geçebilir; “iptal”den geri dönemez. Test; geçerli geçişlerin yanında geçersiz geçişlerin de reddedildiğini doğrular.\n\nİkisi de bir tablo ya da diyagramdan sistemli biçimde test üretmeni sağlar; BDD’deki Scenario Outline ile iyi eşleşir.',
    ['Karar tablosundan test vakaları türet', 'Geçerli ve geçersiz durum geçişlerini ayır'],
    {
      exercise: 'indirim(uye, kupon) şu tabloyu uygulasın: üye ve kupon → "yuzde-20", yalnızca üye → "yuzde-10", yalnızca kupon → "yuzde-5", ikisi de yok → "yok". gecis(durum, olay) rezervasyon durumunu ilerletsin: bekliyor + onayla → onaylandi, bekliyor + iptal → iptal, onaylandi + iptal → iptal. Başka her kombinasyonda hata fırlat.',
      starter: "export function indirim(uye: boolean, kupon: boolean): string {\n  return 'yok';\n}\n\nexport function gecis(durum: string, olay: string): string {\n  return durum;\n}\n",
      hints: ['Dört kombinasyonu if zinciriyle ya da iç içe ternary ile ele al.', 'Geçişleri "durum:olay" anahtarlı bir Record içinde tut, yoksa throw et.'],
      solutionText: 'Tablo veri olarak tutulduğunda test vakalarıyla birebir eşleşir. Geçersiz geçişin hata vermesi, modelde tanımlı olmayan davranışı yakalar.',
      solutionCode: r`export function indirim(uye: boolean, kupon: boolean): string {
  if (uye && kupon) return 'yuzde-20';
  if (uye) return 'yuzde-10';
  if (kupon) return 'yuzde-5';
  return 'yok';
}

const gecisler: Record<string, string> = {
  'bekliyor:onayla': 'onaylandi',
  'bekliyor:iptal': 'iptal',
  'onaylandi:iptal': 'iptal',
};

export function gecis(durum: string, olay: string): string {
  const yeni = gecisler[durum + ':' + olay];
  if (!yeni) throw new Error('Geçersiz geçiş: ' + durum + ' + ' + olay);
  return yeni;
}
`,
      example: "const tablo = [\n  { uye: true, kupon: true, sonuc: 'yuzde-20' },\n  { uye: true, kupon: false, sonuc: 'yuzde-10' },\n  { uye: false, kupon: true, sonuc: 'yuzde-5' },\n  { uye: false, kupon: false, sonuc: 'yok' },\n];\nconsole.table(tablo);\n",
      checks: [{ call: 'indirim(true, true)', expected: 'yuzde-20' }, { call: 'indirim(true, false)', expected: 'yuzde-10' }, { call: 'indirim(false, true)', expected: 'yuzde-5' }, { call: 'indirim(false, false)', expected: 'yok' }, { call: "gecis('bekliyor', 'onayla')", expected: 'onaylandi' }, { call: "gecis('onaylandi', 'iptal')", expected: 'iptal' }, { call: "gecis('iptal', 'onayla')", throws: true }],
    }),

  // ---------- 5. Beyaz kutu ve deneyim temelli ----------
  L('ta-istqb-beyaz-deneyim', 'ta-istqb-kapsam', 'Deyim ve dal kapsamı',
    'Beyaz kutu testte kapsamı hesapla ve yorumla.',
    'Beyaz kutu teknikler testi kodun iç yapısına göre tasarlar. Deyim testi (statement testing) kaç deyimin çalıştırıldığını, dal testi (branch testing) ise karar noktalarının doğru ve yanlış kollarının kaçının çalıştırıldığını ölçer. Kapsam yüzdesi çalışan öğe sayısının toplam öğe sayısına oranıdır.\n\nÖnemli bir ilişki: %100 dal kapsamı her zaman %100 deyim kapsamı sağlar; ancak tersi doğru değildir. Bir if içinde else yoksa, yalnızca doğru kolu çalıştıran testle deyim kapsamı tamamlanabilir ama yanlış kol hiç denenmemiş olur.\n\nKapsam “test yeterli” demek değildir; yalnızca hangi kodun hiç çalıştırılmadığını söyler. Yüksek kapsamlı ama zayıf assertion’lı test hâlâ yanlış güven verir.',
    ['Kapsam yüzdesini hesapla', 'Dal kapsamının deyim kapsamından güçlü olduğunu açıkla'],
    {
      exercise: 'dalKapsami fonksiyonu çalışan dal adlarını ve tüm dal adlarını alsın; tekrarsız tüm dalların yüzde kaçının çalıştığını bir ondalık basamağa yuvarlayarak döndürsün. Tüm dallar boşsa hata fırlat. Tüm dallarda olmayan çalışan adları yok say.',
      starter: 'export function dalKapsami(calisan: string[], tumu: string[]): number {\n  return 0;\n}\n',
      hints: ['Tüm dalları Set yap; çalışanlardan bu set içinde olanları da tekrarsız say.', 'Math.round(yuzde * 10) / 10 ile bir ondalığa yuvarla.'],
      solutionText: 'Çalışanları yalnızca tanımlı dallarla sınırlamak, kapsamın %100’ü aşmasını engeller. Boş kümede bölme yapmamak için önce hata kontrolü gelir.',
      solutionCode: r`export function dalKapsami(calisan: string[], tumu: string[]): number {
  const hepsi = new Set(tumu);
  if (hepsi.size === 0) throw new Error('Dal listesi boş');
  const kapsanan = new Set(calisan.filter((d) => hepsi.has(d)));
  return Math.round((kapsanan.size / hepsi.size) * 1000) / 10;
}
`,
      example: "function kategori(yas: number) {\n  if (yas < 18) return 'cocuk'; // dal A\n  return 'yetiskin'; // dal B\n}\nconsole.log(kategori(10), kategori(30));\n",
      checks: [{ call: "dalKapsami(['A'], ['A','B'])", expected: 50 }, { call: "dalKapsami(['A','B','A'], ['A','B'])", expected: 100 }, { call: "dalKapsami(['A','Z'], ['A','B','C'])", expected: 33.3 }, { call: 'dalKapsami([], [])', throws: true }],
    }),
  L('ta-istqb-beyaz-deneyim', 'ta-istqb-deneyim-temelli', 'Deneyim temelli testler ve kontrol listesi',
    'Hata tahmini, keşif testi ve kontrol listesi temelli testi kullan.',
    'Deneyim temelli teknikler, testçinin bilgisine, sezgisine ve geçmiş hatalara dayanır. Hata tahmini (error guessing) “bu tür bir form genelde şurada patlar” bilgisiyle test girdisi seçer: boş alan, çok uzun metin, özel karakter. Keşif testi (exploratory testing) öğrenmeyi, test tasarımını ve yürütmeyi eş zamanlı yapar; genellikle zaman kutusu ve bir amaç (charter) ile yönetilir. Kontrol listesi temelli test ise önceden hazırlanmış bir madde listesine göre ilerler.\n\nBu teknikler biçimsel tekniklerin bıraktığı boşlukları doldurur ve otomatik testin yazılmadığı, davranışı henüz tam bilinmeyen alanlarda değerlidir. Zayıf yanı tekrarlanabilirliğin düşük olmasıdır; bu yüzden bulguları kaydetmek önemlidir.\n\nKeşifle bulduğun değerli senaryoları sonra otomatik regresyon testine dönüştürebilirsin.',
    ['Üç deneyim temelli tekniği ayırt et', 'Kontrol listesi sonucunu özetle'],
    {
      exercise: 'kontrolOzeti fonksiyonu madde adı → geçti mi nesnesi alsın. { basarisiz, tamam } döndürsün: basarisiz geçmeyen maddelerin adları (nesnedeki sırayla), tamam ise hiç başarısız madde yoksa true. Boş listede tamam true olsun.',
      starter: 'export function kontrolOzeti(sonuclar: Record<string, boolean>): { basarisiz: string[]; tamam: boolean } {\n  return { basarisiz: [], tamam: false };\n}\n',
      hints: ['Object.entries ile filtrele: değeri false olanların adlarını al.', 'tamam, basarisiz.length === 0 demektir.'],
      solutionText: 'Başarısız maddeleri ayrı bir listede toplamak, raporun doğrudan neyin düzeltileceğini göstermesini sağlar.',
      solutionCode: r`export function kontrolOzeti(sonuclar: Record<string, boolean>): { basarisiz: string[]; tamam: boolean } {
  const basarisiz = Object.entries(sonuclar).filter(([, gecti]) => !gecti).map(([ad]) => ad);
  return { basarisiz, tamam: basarisiz.length === 0 };
}
`,
      example: "const girdiler = ['', ' ', 'a'.repeat(300), '<b>', \"o'neil\"];\nconsole.log(girdiler.length); // hata tahmini girdileri\n",
      checks: [{ call: "kontrolOzeti({baslik:true, fiyat:false, tarih:false})", expected: { basarisiz: ['fiyat', 'tarih'], tamam: false } }, { call: 'kontrolOzeti({})', expected: { basarisiz: [], tamam: true } }],
    }),

  // ---------- 6. Yönetim ve araçlar ----------
  L('ta-istqb-yonetim', 'ta-istqb-risk', 'Risk tabanlı test',
    'Olasılık ve etkiye göre test önceliğini belirle.',
    'Risk, olumsuz bir olayın olasılığı ve etkisinin birleşimidir. Ürün riski yazılımın kendi kalitesiyle (hatalı ödeme hesabı), proje riski ise sürecin kendisiyle (takvim, kaynak) ilgilidir. Test, kısıtlı zamanın en riskli alanlara harcanması için risk analizi kullanır.\n\nBasit bir yaklaşım, her maddeye olasılık ve etki için 1–5 arası puan verip çarpmaktır. Yüksek puanlı alanlar daha önce, daha derin ve daha çok teknikle test edilir; düşük puanlı alanlar hafif test edilir ya da bilinçli olarak ertelenir. Bu, “her şeyi test edemem” ilkesinin somut uygulamasıdır.\n\nRisk değerlendirmesi bir kerelik değildir: proje ilerledikçe bilgi arttıkça gözden geçirilmelidir.',
    ['Risk puanını olasılık ve etkiden hesapla', 'Test önceliğini risk puanına göre sırala'],
    {
      exercise: 'riskSirala fonksiyonu { ad, olasilik, etki } nesneleri alsın ve risk puanına (olasilik * etki) göre azalan sırayla ad listesi döndürsün. Puanlar eşitse ada göre alfabetik sırala. Girdi dizisini değiştirme.',
      starter: 'interface Madde {\n  ad: string;\n  olasilik: number;\n  etki: number;\n}\n\nexport function riskSirala(maddeler: Madde[]): string[] {\n  return [];\n}\n',
      hints: ['Önce [...maddeler] ile kopya al, sonra sort et.', 'Karşılaştırmada önce puan farkına, eşitse ada bak.'],
      solutionText: 'Kopya üzerinde sıralamak girdiyi bozmaz. İkinci sıralama ölçütü, eşit puanlarda sonucu deterministik yapar.',
      solutionCode: r`interface Madde {
  ad: string;
  olasilik: number;
  etki: number;
}

export function riskSirala(maddeler: Madde[]): string[] {
  return [...maddeler]
    .sort((a, b) => b.olasilik * b.etki - a.olasilik * a.etki || (a.ad < b.ad ? -1 : 1))
    .map((m) => m.ad);
}
`,
      example: "const odeme = { olasilik: 4, etki: 5 };\nconst profil = { olasilik: 2, etki: 2 };\nconsole.log(odeme.olasilik * odeme.etki, profil.olasilik * profil.etki);\n",
      checks: [{ call: "riskSirala([{ad:'profil',olasilik:2,etki:2},{ad:'odeme',olasilik:4,etki:5}])", expected: ['odeme', 'profil'] }, { call: "riskSirala([{ad:'b',olasilik:2,etki:3},{ad:'a',olasilik:3,etki:2}])", expected: ['a', 'b'] }, { call: 'riskSirala([])', expected: [] }],
    }),
  L('ta-istqb-yonetim', 'ta-istqb-tahmin', 'Test tahmini: üç nokta tahmini',
    'İyimser, olası ve kötümser süreyle tahmin ve belirsizlik hesapla.',
    'Test çabasını tahmin etmek için CTFL birkaç yaklaşım sayar: oran temelli, ekstrapolasyon, Wideband Delphi ve üç nokta tahmini. Üç nokta tahmininde her iş için üç değer istenir: iyimser (a), en olası (m) ve kötümser (b). Beklenen süre E = (a + 4m + b) / 6, belirsizlik ise standart sapma (b − a) / 6 ile hesaplanır.\n\nTek bir sayı yerine aralık vermek paydaşlarla dürüst konuşmanı sağlar: “beklenen 10 gün, ± 2 gün”. Sapma büyükse iş belirsizdir ve önce bilgi toplamak mantıklıdır.\n\nTahmin; ürünün karmaşıklığına, ekibin deneyimine, otomasyon altyapısının olgunluğuna ve önceki projelerin verisine bağlıdır. Tahmini gerçekleşenle karşılaştırıp kalibre etmek tahmin kalitesini artırır.',
    ['Üç nokta tahmin formülünü uygula', 'Tahmini belirsizlik aralığıyla birlikte aktar'],
    {
      exercise: 'ucNoktaTahmin(iyimser, olasi, kotumser) { beklenen, sapma } döndürsün: beklenen = (iyimser + 4*olasi + kotumser) / 6, sapma = (kotumser - iyimser) / 6; ikisi de iki ondalığa yuvarlansın. iyimser > olasi veya olasi > kotumser ise hata fırlat.',
      starter: 'export function ucNoktaTahmin(iyimser: number, olasi: number, kotumser: number): { beklenen: number; sapma: number } {\n  return { beklenen: 0, sapma: 0 };\n}\n',
      hints: ['Önce sıralamayı (iyimser ≤ olası ≤ kötümser) doğrula.', 'Math.round(x * 100) / 100 ile iki ondalığa yuvarla.'],
      solutionText: 'Tutarsız girdi (iyimserin kötümserden büyük olması gibi) en başta reddedilir; yuvarlama sonuca yalnızca sunum aşamasında uygulanır.',
      solutionCode: r`const yuvarla = (x: number): number => Math.round(x * 100) / 100;

export function ucNoktaTahmin(iyimser: number, olasi: number, kotumser: number): { beklenen: number; sapma: number } {
  if (iyimser > olasi || olasi > kotumser) throw new Error('Değerler iyimser ≤ olası ≤ kötümser olmalı');
  return {
    beklenen: yuvarla((iyimser + 4 * olasi + kotumser) / 6),
    sapma: yuvarla((kotumser - iyimser) / 6),
  };
}
`,
      example: "const [a, m, b] = [6, 10, 20];\nconsole.log((a + 4 * m + b) / 6);\n",
      checks: [{ call: 'ucNoktaTahmin(6, 10, 20)', expected: { beklenen: 11, sapma: 2.33 } }, { call: 'ucNoktaTahmin(5, 5, 5)', expected: { beklenen: 5, sapma: 0 } }, { call: 'ucNoktaTahmin(10, 5, 20)', throws: true }],
    }),
  L('ta-istqb-yonetim', 'ta-istqb-otomasyon-adayi', 'Test araçları ve otomasyon adayı seçimi',
    'Otomasyonun fayda ve risklerini tartarak aday testleri seç.',
    'Test otomasyonu tekrar eden testleri hızlandırır, insan hatasını azaltır ve regresyon geri bildirimini kısaltır. Karşılığında ilk kurulum ve bakım maliyeti, gerçekçi olmayan beklentiler ve araca aşırı güven riski getirir. Otomatik test, doğru tasarlanmamışsa kırılgan ve pahalı olur.\n\nHer test otomasyona uygun değildir. İyi adaylar sık tekrarlanan, kararlı ve deterministik sonuç veren, yüksek riskli işlevleri kapsayan testlerdir. Kötü adaylar ise sık değişen arayüzü, tek seferlik kontrolleri ve insan yargısı gerektiren (örneğin görsel beğeni) kontrolleri kapsar.\n\nBu kurs boyunca yazdığın Playwright testleri bu kararın uygulamasıdır: önce neyi otomatize edeceğine karar ver, sonra nasıl yazacağına.',
    ['Otomasyonun faydalarını ve risklerini say', 'Test adaylarını ölçütlere göre ele'],
    {
      exercise: 'otomasyonAdaylari fonksiyonu { ad, tekrar, kararli, riskli } nesneleri alsın. tekrar >= 3, kararli true ve riskli true olan testlerin adlarını, girdideki sırayla döndürsün.',
      starter: 'interface Test {\n  ad: string;\n  tekrar: number;\n  kararli: boolean;\n  riskli: boolean;\n}\n\nexport function otomasyonAdaylari(testler: Test[]): string[] {\n  return [];\n}\n',
      hints: ['filter ile üç koşulu birlikte uygula.', 'Sonra map ile yalnızca adları al.'],
      solutionText: 'Ölçütleri tek bir filtre koşulunda toplamak, kararın neden verildiğini açık eder; ölçüt değiştiğinde tek satır güncellenir.',
      solutionCode: r`interface Test {
  ad: string;
  tekrar: number;
  kararli: boolean;
  riskli: boolean;
}

export function otomasyonAdaylari(testler: Test[]): string[] {
  return testler.filter((t) => t.tekrar >= 3 && t.kararli && t.riskli).map((t) => t.ad);
}
`,
      example: "const ornek = { ad: 'odeme-akisi', tekrar: 10, kararli: true, riskli: true };\nconsole.log(ornek.tekrar >= 3 && ornek.kararli && ornek.riskli);\n",
      checks: [{ call: "otomasyonAdaylari([{ad:'odeme',tekrar:10,kararli:true,riskli:true},{ad:'tema',tekrar:1,kararli:true,riskli:false},{ad:'giris',tekrar:5,kararli:false,riskli:true}])", expected: ['odeme'] }, { call: 'otomasyonAdaylari([])', expected: [] }],
    }),
];

// Mevcut 13 dersin ISTQB etiketi (kaynak: CTFL v4.0.1 içindekiler ve öğrenme hedefleri, 15.12.2026).
const baseMeta = {
  'ta-istqb-hata-kusur-ariza': { section: '1.2.3', lo: ['FL-1.2.3'], k: 'K2', verified: true },
  'ta-istqb-yedi-ilke': { section: '1.3', lo: ['FL-1.3.1'], k: 'K2', verified: true },
  'ta-istqb-test-seviyeleri': { section: '2.2.1', lo: ['FL-2.2.1'], k: 'K2', verified: true },
  'ta-istqb-dogrulama-regresyon': { section: '2.2.3', lo: ['FL-2.2.3'], k: 'K2', verified: true },
  'ta-istqb-statik-dinamik': { section: '3.1', lo: ['FL-3.1.2', 'FL-3.1.3'], k: 'K2', verified: true },
  'ta-istqb-gozden-gecirme': { section: '3.2.2', lo: ['FL-3.2.2'], k: 'K2', verified: true },
  'ta-istqb-esdeger-sinir': { section: '4.2.1 · 4.2.2', lo: ['FL-4.2.1', 'FL-4.2.2'], k: 'K3', verified: true },
  'ta-istqb-karar-durum': { section: '4.2.3 · 4.2.4', lo: ['FL-4.2.3', 'FL-4.2.4'], k: 'K3', verified: true },
  'ta-istqb-kapsam': { section: '4.3.1 · 4.3.2', lo: ['FL-4.3.1', 'FL-4.3.2'], k: 'K2', verified: true },
  'ta-istqb-deneyim-temelli': { section: '4.4', lo: ['FL-4.4.1', 'FL-4.4.2', 'FL-4.4.3'], k: 'K2', verified: true },
  'ta-istqb-risk': { section: '5.2.1 · 5.2.3', lo: ['FL-5.2.1', 'FL-5.2.3'], k: 'K1-K2', verified: true },
  'ta-istqb-tahmin': { section: '5.1.4', lo: ['FL-5.1.4'], k: 'K3', verified: true },
  'ta-istqb-otomasyon-adayi': { section: '6.2', lo: ['FL-6.2.1'], k: 'K1', verified: false },
};

// Ders sırası syllabus bölüm sırasını izler. Modül içi pozisyon bu sıradan türetilir (seed bunun için pozisyonları kaydırır).
const order = [
  'ta-istqb-test-amaclari', 'ta-istqb-hata-kusur-ariza', 'ta-istqb-yedi-ilke', 'ta-istqb-test-faaliyetleri', 'ta-istqb-roller-bagimsizlik',
  'ta-istqb-sdlc-shift-left', 'ta-istqb-test-seviyeleri', 'ta-istqb-test-turleri', 'ta-istqb-dogrulama-regresyon', 'ta-istqb-bakim-testi',
  'ta-istqb-statik-dinamik', 'ta-istqb-gozden-gecirme', 'ta-istqb-gozden-gecirme-turleri',
  'ta-istqb-esdeger-sinir', 'ta-istqb-ep-kapsam', 'ta-istqb-bva-iki-uc', 'ta-istqb-karar-durum', 'ta-istqb-karar-tablosu-kapsam', 'ta-istqb-durum-gecisi-kapsam',
  'ta-istqb-kapsam', 'ta-istqb-deyim-dal-hesabi', 'ta-istqb-deneyim-temelli', 'ta-istqb-kesif-oturumu',
  'ta-istqb-kullanici-hikayesi', 'ta-istqb-kabul-kriterleri', 'ta-istqb-atdd',
  'ta-istqb-tahmin', 'ta-istqb-giris-cikis', 'ta-istqb-onceliklendirme', 'ta-istqb-piramit-ceyrek',
  'ta-istqb-risk', 'ta-istqb-proje-urun-riski', 'ta-istqb-metrikler-rapor', 'ta-istqb-hata-raporu',
  'ta-istqb-otomasyon-adayi', 'ta-istqb-otomasyon-fayda-risk',
];

for (const l of baseLessons) tagExisting(l, baseMeta[l.slug]);
const all = [...baseLessons, ...istqbMoreLessons];
const bySlug = new Map(all.map((l) => [l.slug, l]));
if (order.length !== all.length || order.some((s) => !bySlug.has(s))) throw new Error('ISTQB ders sırası ile ders listesi uyuşmuyor');
export const istqbLessons = order.map((s) => bySlug.get(s));

// Test Otomasyonu Academy · ISTQB CTFL v4.0.1 genişletme dersleri (syllabus bölümlerine 1:1 etiketli).
// Anlatımlar özgün Türkçe metindir; müfredattan birebir kopya yoktur. Alıştırmalar saf TypeScript'tir, tarayıcı/Playwright gerekmez.
import { r } from './ta-helpers.mjs';
import { istqbLesson as L } from './istqb-helpers.mjs';

const M = { t: 'ta-istqb-temeller', s: 'ta-istqb-surec', st: 'ta-istqb-statik', k: 'ta-istqb-kara-kutu', b: 'ta-istqb-beyaz-deneyim', i: 'ta-istqb-isbirligi', y: 'ta-istqb-yonetim' };

export const istqbMoreLessons = [
  // ---------- Bölüm 1 ----------
  L(M.t, 'ta-istqb-test-amaclari', 'Test amaçları ve hata ayıklama',
    'Test ile hata ayıklamanın farkını ve test amaçlarını ayır.',
    'Testin amaçları duruma göre değişir: gereksinimleri ve riskleri değerlendirmek, kapsama ulaşmak, arızaları ve kusurları ortaya çıkarmak, kalite hakkında bilgi vermek, güven oluşturmak, uyumluluğu kanıtlamak gibi. Aynı proje içinde bile bir sprintin amacı hızlı geri bildirim, yayın öncesi aşamanın amacı ise kabul güveni olabilir.\n\nTest ile hata ayıklama (debugging) farklı faaliyetlerdir. Test, arızayı tetikler ya da kusuru statik olarak gösterir. Hata ayıklama ise arızanın nedenini bulur, analiz eder ve kusuru düzeltir. Düzeltmeden sonra gelen doğrulama testi (confirmation testing), düzeltmenin işe yarayıp yaramadığını kontrol eder.\n\nBu ayrım iş bölümü açısından da önemlidir: testçi “ne gördüm ve nasıl tekrarlarım” bilgisini verir, geliştirici “neden oldu ve nasıl düzelir” sorusunu çözer.',
    ['Testin farklı amaçlarına örnek ver', 'Test faaliyeti ile hata ayıklama faaliyetini ayırt et'],
    {
      exercise: 'faaliyet fonksiyonu bir adım adını alıp "test" ya da "hata-ayiklama" döndürsün. Test: "arizayi-gozlemle", "duzeltmeyi-dogrula". Hata ayıklama: "kusuru-bul", "kusuru-duzelt". Bilinmeyen adımda hata fırlat.',
      starter: "export function faaliyet(adim: string): 'test' | 'hata-ayiklama' {\n  return 'test';\n}\n",
      hints: ['Dört adımı bir Record içinde eşle.', 'Eşleşme yoksa açık bir hata mesajıyla throw et.'],
      solutionText: 'Eşleştirmeyi veri olarak tutmak yeni adım eklemeyi kolaylaştırır. Bilinmeyen adımda hata vermek yanlış yazılmış adımı gizlemez.',
      solutionCode: r`const harita: Record<string, 'test' | 'hata-ayiklama'> = {
  'arizayi-gozlemle': 'test',
  'duzeltmeyi-dogrula': 'test',
  'kusuru-bul': 'hata-ayiklama',
  'kusuru-duzelt': 'hata-ayiklama',
};

export function faaliyet(adim: string): 'test' | 'hata-ayiklama' {
  const sonuc = harita[adim];
  if (!sonuc) throw new Error('Bilinmeyen adım: ' + adim);
  return sonuc;
}
`,
      example: "// Test: arıza gözlemlendi\nconst beklenen = 300;\nconst gercek = 150 * 2 + 10;\nconsole.log(beklenen === gercek ? 'geçti' : 'ARIZA: toplam yanlış');\n// Hata ayıklama: kusur 'fiyat * adet + kargo' satırındaydı (kargo her zaman eklenmemeli)\n",
      checks: [{ call: "faaliyet('arizayi-gozlemle')", expected: 'test' }, { call: "faaliyet('duzeltmeyi-dogrula')", expected: 'test' }, { call: "faaliyet('kusuru-bul')", expected: 'hata-ayiklama' }, { call: "faaliyet('kusuru-duzelt')", expected: 'hata-ayiklama' }, { call: "faaliyet('x')", throws: true }],
    },
    { section: '1.1', lo: ['FL-1.1.1', 'FL-1.1.2'], k: 'K1-K2', verified: true }),

  L(M.t, 'ta-istqb-test-faaliyetleri', 'Test faaliyetleri, testware ve izlenebilirlik',
    'Gereksinimden teste izlenebilirlik matrisiyle boşlukları bul.',
    'Test süreci; test planlama, izleme ve kontrol, analiz, tasarım, gerçekleştirme, yürütme ve tamamlama gibi faaliyetlerden oluşur. Bunlar katı bir şelale sırası değildir; proje bağlamına (yaşam döngüsü, risk, ekip) göre iç içe geçebilir ve tekrarlanabilir.\n\nBu faaliyetler çıktı üretir: test planı, test koşulları, test senaryoları, test verisi, test betikleri, test raporları. Hepsine birlikte testware denir. Testware sürüm kontrolüne girer ve bakımı yapılır, çünkü yeniden kullanılacaktır.\n\nİzlenebilirlik (traceability), test temeli (gereksinim, kullanıcı hikâyesi) ile testware arasındaki bağdır. Değer verdiği yerler: hangi gereksinimin hiç test edilmediğini görmek, bir gereksinim değişince hangi testlerin etkileneceğini bulmak ve kapsamı raporlamak.',
    ['Test faaliyetlerini ve çıktılarını (testware) eşleştir', 'İzlenebilirlikten kapsanmayan gereksinimleri çıkar'],
    {
      exercise: 'izlenebilirlik fonksiyonu gereksinim kimlikleri ile testleri ({ ad, gereksinimler }) alsın. { kapsanmayan, kapsam } döndürsün: kapsanmayan hiçbir testin bağlanmadığı gereksinimler (girdi sırasıyla), kapsam ise kapsanan gereksinimlerin yüzdesi (bir ondalık basamak). Gereksinim listesi boşsa hata fırlat.',
      starter: 'interface Test {\n  ad: string;\n  gereksinimler: string[];\n}\n\nexport function izlenebilirlik(gereksinimler: string[], testler: Test[]): { kapsanmayan: string[]; kapsam: number } {\n  return { kapsanmayan: [], kapsam: 0 };\n}\n',
      hints: ['Testlerin bağlandığı tüm kimlikleri bir Set içinde topla (flatMap).', 'Yüzde için Math.round(oran * 1000) / 10 kullan.'],
      solutionText: 'Set sorguları hızlıdır ve tekrarları eler. Boş gereksinim listesinde yüzde tanımsız olduğundan hata vermek sıfıra bölmeyi önler.',
      solutionCode: r`interface Test {
  ad: string;
  gereksinimler: string[];
}

export function izlenebilirlik(gereksinimler: string[], testler: Test[]): { kapsanmayan: string[]; kapsam: number } {
  if (gereksinimler.length === 0) throw new Error('Gereksinim listesi boş');
  const kapsanan = new Set(testler.flatMap((t) => t.gereksinimler));
  const kapsanmayan = gereksinimler.filter((g) => !kapsanan.has(g));
  const kapsam = Math.round(((gereksinimler.length - kapsanmayan.length) / gereksinimler.length) * 1000) / 10;
  return { kapsanmayan, kapsam };
}
`,
      example: "const matris = {\n  'R1 bilet satın al': ['T1', 'T2'],\n  'R2 bileti iptal et': ['T3'],\n  'R3 kupon kullan': [],\n};\nfor (const [gereksinim, testler] of Object.entries(matris)) {\n  console.log(gereksinim, testler.length ? 'kapsandı' : 'KAPSANMADI');\n}\n",
      checks: [{ call: "izlenebilirlik(['R1','R2','R3'], [{ad:'t1',gereksinimler:['R1']},{ad:'t2',gereksinimler:['R1','R3']}])", expected: { kapsanmayan: ['R2'], kapsam: 66.7 } }, { call: "izlenebilirlik(['R1'], [])", expected: { kapsanmayan: ['R1'], kapsam: 0 } }, { call: "izlenebilirlik(['R1'], [{ad:'t',gereksinimler:['R1']}])", expected: { kapsanmayan: [], kapsam: 100 } }, { call: 'izlenebilirlik([], [])', throws: true }],
    },
    { section: '1.4', lo: ['FL-1.4.1', 'FL-1.4.3', 'FL-1.4.4'], k: 'K2', verified: true }),

  L(M.t, 'ta-istqb-roller-bagimsizlik', 'Test rolleri ve test bağımsızlığı',
    'Test yönetimi ve test rolünü, bağımsızlık düzeylerini ayır.',
    'CTFL iki ana rolü ayırır. Test yönetimi rolü test sürecinin planlama, izleme, kontrol ve tamamlama kısmından sorumludur. Test rolü ise analiz, tasarım, gerçekleştirme ve yürütme gibi mühendislik işlerini yapar. Bir kişi duruma göre iki rolü de üstlenebilir.\n\nBağımsızlık, testi yapanın kodu yazandan ne kadar ayrı olduğudur. Kendi kodunu test eden geliştirici kendi yanlış varsayımlarını görmekte zorlanır. Aynı ekipten bir meslektaş, ayrı bir test ekibi ya da kurum dışından bir ekip bağımsızlığı kademeli olarak artırır.\n\nBağımsızlık yararlıdır ama bedelsiz değildir: bağımsız testçi bağlamı daha az bilebilir, geliştirici ise kalite sorumluluğunu “nasılsa testçi bulur” diye devredebilir. Tüm ekip yaklaşımı bu yüzden kaliteyi ortak sorumluluk sayar.',
    ['Test yönetimi ve test rolünün işlerini ayır', 'Bağımsızlık düzeylerini ve artı/eksilerini açıkla'],
    {
      exercise: 'bagimsizlik fonksiyonu kodu yazan, testi yapan, aynı ekipte olup olmadıkları ve aynı kurumda olup olmadıkları bilgisini alsın. Aynı kişiyse "yok", farklı kişi ama aynı ekipse "ayni-ekip", farklı ekip ama aynı kurumsa "bagimsiz-ekip", farklı kurumsa "bagimsiz-kurum" döndürsün.',
      starter: "type Duzey = 'yok' | 'ayni-ekip' | 'bagimsiz-ekip' | 'bagimsiz-kurum';\n\nexport function bagimsizlik(yazan: string, testEden: string, ayniEkip: boolean, ayniKurum: boolean): Duzey {\n  return 'yok';\n}\n",
      hints: ['Önce kişilerin aynı olup olmadığına bak.', 'Sonra ekip, sonra kurum bilgisini sırayla kontrol et.'],
      solutionText: 'Koşulları en dar bağımsızlıktan en genişe doğru sıralamak mantığı doğrusal ve okunur tutar.',
      solutionCode: r`type Duzey = 'yok' | 'ayni-ekip' | 'bagimsiz-ekip' | 'bagimsiz-kurum';

export function bagimsizlik(yazan: string, testEden: string, ayniEkip: boolean, ayniKurum: boolean): Duzey {
  if (yazan === testEden) return 'yok';
  if (ayniEkip) return 'ayni-ekip';
  if (ayniKurum) return 'bagimsiz-ekip';
  return 'bagimsiz-kurum';
}
`,
      example: "const kod = { yazan: 'ayse' };\nconst testEden = 'ayse';\nconsole.log(kod.yazan === testEden ? 'Kendi kodunu test ediyor: bağımsızlık yok' : 'Farklı kişi');\n",
      checks: [{ call: "bagimsizlik('ayse','ayse',true,true)", expected: 'yok' }, { call: "bagimsizlik('ayse','can',true,true)", expected: 'ayni-ekip' }, { call: "bagimsizlik('ayse','can',false,true)", expected: 'bagimsiz-ekip' }, { call: "bagimsizlik('ayse','can',false,false)", expected: 'bagimsiz-kurum' }],
    },
    { section: '1.4.5 · 1.5.3', lo: ['FL-1.4.5', 'FL-1.5.3'], k: 'K2', verified: true }),

  // ---------- Bölüm 2 ----------
  L(M.s, 'ta-istqb-sdlc-shift-left', 'Yaşam döngüsü, test-first ve shift-left',
    'Hataları erken fazlarda yakalama oranını ölç.',
    'Seçtiğin yazılım geliştirme yaşam döngüsü testin ne zaman, ne sıklıkla ve kimlerle yapılacağını belirler. Ardışık modelde test fazları genellikle geliştirmeden sonra gelir; iteratif ve çevik modellerde her iterasyonda test vardır ve geri bildirim döngüsü kısadır. Hangi modelde olursan ol geçerli iyi pratikler vardır: her geliştirme etkinliğine karşılık gelen bir test etkinliği, her seviye için uygun hedefler ve geliştirme başlamadan test analizi ile tasarımına başlamak gibi.\n\nTest-first yaklaşımları testi koddan önce yazar: TDD birim testle, ATDD kabul kriterleriyle, BDD ise davranış senaryolarıyla başlar. DevOps hattında otomatik testler her değişiklikte çalışır; bu hızlı geri bildirim sağlar ama bakım gerektirir.\n\nShift-left, test faaliyetlerini sürecin daha erken noktasına çekmektir: gereksinimi gözden geçirmek, kod yazılmadan test tasarlamak, birim ve entegrasyon testini erken çalıştırmak gibi. Retrospektifler ise öğrenilenleri bir sonraki iterasyona taşıyarak süreci iyileştirir.',
    ['Yaşam döngüsünün test üzerindeki etkisini açıkla', 'Shift-left’in ne olduğunu ve neden değer verdiğini anlat'],
    {
      exercise: 'erkenBulunanOran fonksiyonu { faz, adet } kayıtlarını ve “erken” sayılan faz adlarını alsın. Hataların yüzde kaçının erken fazlarda bulunduğunu bir ondalık basamakla döndürsün. Toplam hata 0 ise hata fırlat.',
      starter: 'interface Kayit {\n  faz: string;\n  adet: number;\n}\n\nexport function erkenBulunanOran(hatalar: Kayit[], erkenFazlar: string[]): number {\n  return 0;\n}\n',
      hints: ['Önce tüm adetleri topla; 0 ise throw et.', 'erkenFazlar.includes(faz) olanların adetlerini ayrıca topla.'],
      solutionText: 'Oranı iki toplamdan hesaplamak, faz sayısı değişse de çalışır. Sıfıra bölme durumunu baştan reddetmek NaN üretmez.',
      solutionCode: r`interface Kayit {
  faz: string;
  adet: number;
}

export function erkenBulunanOran(hatalar: Kayit[], erkenFazlar: string[]): number {
  const toplam = hatalar.reduce((t, k) => t + k.adet, 0);
  if (toplam === 0) throw new Error('Hiç hata kaydı yok');
  const erken = hatalar.filter((k) => erkenFazlar.includes(k.faz)).reduce((t, k) => t + k.adet, 0);
  return Math.round((erken / toplam) * 1000) / 10;
}
`,
      example: "const hatalar = [\n  { faz: 'gereksinim', adet: 5 },\n  { faz: 'kodlama', adet: 15 },\n  { faz: 'canli', adet: 5 },\n];\nconsole.log(hatalar.map((h) => h.faz + ': ' + h.adet).join(' | '));\n",
      checks: [{ call: "erkenBulunanOran([{faz:'gereksinim',adet:5},{faz:'kodlama',adet:15},{faz:'canli',adet:5}], ['gereksinim','tasarim','kodlama'])", expected: 80 }, { call: "erkenBulunanOran([{faz:'canli',adet:3}], ['kodlama'])", expected: 0 }, { call: "erkenBulunanOran([{faz:'a',adet:1},{faz:'b',adet:2}], ['a'])", expected: 33.3 }, { call: 'erkenBulunanOran([], [])', throws: true }],
    },
    { section: '2.1', lo: ['FL-2.1.1', 'FL-2.1.2', 'FL-2.1.3', 'FL-2.1.4', 'FL-2.1.5', 'FL-2.1.6'], k: 'K1-K2', verified: true }),

  L(M.s, 'ta-istqb-test-turleri', 'Test türleri',
    'Bir kalite niteliğinin işlevsel mi işlevsel olmayan mı olduğunu belirle.',
    'Test seviyesi “nerede” sorusunu, test türü ise “neyi” sorusunu yanıtlar. CTFL’ye göre işlevsel testler sistemin ne yapması gerektiğini, işlevsel olmayan testler ise ne kadar iyi yaptığını sınar: performans, güvenlik, kullanılabilirlik, güvenilirlik gibi nitelikler buraya girer. Kara kutu testler davranışa ve spesifikasyona, beyaz kutu testler ise iç yapıya dayanır.\n\nHer tür her seviyede uygulanabilir: bileşen seviyesinde de performans ölçülebilir, kabul seviyesinde de işlevsellik sınanır. Test türünü seçerken önce hangi kalite niteliğinin risk taşıdığını sor; yalnızca işlevselliğe bakıp performans ya da güvenliği atlamak sık yapılan bir hatadır.\n\nPlaywright ile yazdığın uçtan uca testlerin çoğu işlevsel testtir. Erişilebilirlik ve temel performans kontrolleri ise işlevsel olmayan testlere örnektir; kursun ilerleyen modüllerinde bunlara değineceğiz.',
    ['İşlevsel ve işlevsel olmayan testi ayırt et', 'Test seviyesi ile test türünün ayrı eksenler olduğunu açıkla'],
    {
      exercise: 'turSec fonksiyonu bir kalite niteliği adı alsın. "islevsel-uygunluk" için "islevsel"; "performans", "guvenlik", "kullanilabilirlik", "guvenilirlik" için "islevsel-olmayan" döndürsün. Bilinmeyen nitelikte hata fırlat.',
      starter: "export function turSec(nitelik: string): 'islevsel' | 'islevsel-olmayan' {\n  return 'islevsel';\n}\n",
      hints: ['İşlevsel olmayan nitelikleri bir diziye koy.', 'Hiçbir listede yoksa throw et.'],
      solutionText: 'Bilinen nitelikleri açıkça listelemek, yazım hatasının sessizce “işlevsel” sayılmasını engeller.',
      solutionCode: r`const islevselOlmayan = ['performans', 'guvenlik', 'kullanilabilirlik', 'guvenilirlik'];

export function turSec(nitelik: string): 'islevsel' | 'islevsel-olmayan' {
  if (nitelik === 'islevsel-uygunluk') return 'islevsel';
  if (islevselOlmayan.includes(nitelik)) return 'islevsel-olmayan';
  throw new Error('Bilinmeyen nitelik: ' + nitelik);
}
`,
      example: "const testler = [\n  { ad: 'kullanıcı bilet alabilir', tur: 'işlevsel' },\n  { ad: 'sayfa 2 saniyede açılır', tur: 'işlevsel olmayan (performans)' },\n];\nconsole.table(testler);\n",
      checks: [{ call: "turSec('islevsel-uygunluk')", expected: 'islevsel' }, { call: "turSec('performans')", expected: 'islevsel-olmayan' }, { call: "turSec('guvenlik')", expected: 'islevsel-olmayan' }, { call: "turSec('kullanilabilirlik')", expected: 'islevsel-olmayan' }, { call: "turSec('x')", throws: true }],
    },
    { section: '2.2.2', lo: ['FL-2.2.2'], k: 'K2', verified: true }),

  L(M.s, 'ta-istqb-bakim-testi', 'Bakım testi ve etki analizi',
    'Bir değişikliğin etkilediği tüm modülleri bağımlılıklardan çıkar.',
    'Bakım testi, canlıdaki bir sistemde yapılan değişiklikten sonra yapılan testtir. Tetikleyiciler üç gruba ayrılır: değişiklik (iyileştirme, düzeltme, acil yama, ortam yükseltmesi), taşıma (başka platforma ya da veri tabanına geçiş) ve emeklilik (sistemin kullanımdan kaldırılması; veri arşivi ve taşınan işlevler test edilir).\n\nBakım testinin kapsamı, değişikliğin boyutuna, riskine ve sistemin ne kadar büyük olduğuna bağlıdır. Burada etki analizi devreye girer: değişen bileşene doğrudan ya da dolaylı bağımlı olanları bulup regresyon testlerini onlara yoğunlaştırırsın.\n\nBağımlılık haritası tutan ekipler etki analizini çok daha hızlı yapar. Modüller arası bağımlılıklar kodda, import grafında ya da mimari belgelerde yer alabilir.',
    ['Bakım testinin tetikleyicilerini say', 'Etki analizinden regresyon kapsamını çıkar'],
    {
      exercise: 'etkiAnalizi fonksiyonu değişen modül adlarını ve bağımlilik haritasını alsın. bagimlilik[m], m modülünü doğrudan kullanan modüllerin listesidir. Değişen modüller dahil, doğrudan ya da dolaylı etkilenen tüm modülleri tekrarsız ve alfabetik sıralı döndürsün. Döngüsel bağımlılıkta sonsuz döngüye girme.',
      starter: 'export function etkiAnalizi(degisen: string[], bagimlilik: Record<string, string[]>): string[] {\n  return [];\n}\n',
      hints: ['Bir kuyruk ve ziyaret edilenler kümesiyle genişlik öncelikli dolaş.', 'Ziyaret edilmiş modülü tekrar kuyruğa ekleme: döngüyü bu keser.'],
      solutionText: 'Ziyaret edilenler kümesi hem tekrarı hem döngüyü çözer. Sonuçta sort() ile deterministik sıra elde edilir.',
      solutionCode: r`export function etkiAnalizi(degisen: string[], bagimlilik: Record<string, string[]>): string[] {
  const ziyaret = new Set<string>();
  const kuyruk = [...degisen];
  while (kuyruk.length > 0) {
    const modul = kuyruk.shift() as string;
    if (ziyaret.has(modul)) continue;
    ziyaret.add(modul);
    for (const bagimli of bagimlilik[modul] ?? []) kuyruk.push(bagimli);
  }
  return [...ziyaret].sort();
}
`,
      example: "const bagimlilik = { odeme: ['rezervasyon'], rezervasyon: ['rapor'] };\nconsole.log('odeme değişirse:', bagimlilik.odeme, 've dolaylı olarak', bagimlilik.rezervasyon);\n",
      checks: [{ call: "etkiAnalizi(['odeme'], {odeme:['rezervasyon'],rezervasyon:['rapor'],profil:['rapor']})", expected: ['odeme', 'rapor', 'rezervasyon'] }, { call: 'etkiAnalizi([], {})', expected: [] }, { call: "etkiAnalizi(['a'], {a:['b'],b:['a']})", expected: ['a', 'b'] }, { call: "etkiAnalizi(['x'], {})", expected: ['x'] }],
    },
    { section: '2.3', lo: ['FL-2.3.1'], k: 'K2', verified: true }),

  // ---------- Bölüm 3 ----------
  L(M.st, 'ta-istqb-gozden-gecirme-turleri', 'Gözden geçirme türleri ve roller',
    'Biçimsellik düzeyine göre gözden geçirme türünü seç.',
    'Gözden geçirmede roller vardır: yazar çalışma ürününü üretir, yönetim süreci planlar ve kaynak ayırır, kolaylaştırıcı (moderatör) toplantıyı yönetir, gözden geçirme lideri genel sorumluluğu taşır, gözden geçirenler bulguları üretir ve not tutucu (scribe) bulguları kaydeder. Küçük ekiplerde bir kişi birden çok rolü üstlenebilir.\n\nTürler biçimsellik düzeyiyle ayrılır. Gayriresmî gözden geçirme tanımlı bir süreç gerektirmez, amacı hızlıca anomali bulmaktır. Walkthrough’u çoğunlukla yazar yönetir; amaç anlaşılırlığı artırmak, fikir toplamak ve ortak anlayış yaratmaktır. Teknik gözden geçirme teknik açıdan yetkin kişilerle ve bir kolaylaştırıcıyla yürür. Inspection en biçimseldir: tanımlı süreç, belirli roller ve ölçümler vardır, yazar değil eğitimli bir kolaylaştırıcı yönetir.\n\nGünlük pull request incelemelerin çoğu gayriresmî ya da teknik gözden geçirmeye karşılık gelir.',
    ['Gözden geçirme rollerini say', 'Dört gözden geçirme türünü biçimselliğe göre sırala'],
    {
      exercise: 'inceleme fonksiyonu { yazarYonetir, egitimliKolaylastirici, tanimliSurec } alsın ve türü döndürsün. Eğitimli kolaylaştırıcı var, tanımlı süreç var ve yazar yönetmiyorsa "inspection". Eğitimli kolaylaştırıcı var ve yazar yönetmiyorsa "teknik-gozden-gecirme". Yazar yönetiyorsa "walkthrough". Diğer durumlarda "gayriresmi". (Bu, dersi öğretmek için basitleştirilmiş bir karar kuralıdır.)',
      starter: "interface Ozellik {\n  yazarYonetir: boolean;\n  egitimliKolaylastirici: boolean;\n  tanimliSurec: boolean;\n}\n\nexport function inceleme(o: Ozellik): string {\n  return 'gayriresmi';\n}\n",
      hints: ['Koşulları en biçimselden başlayarak sırala.', 'Yazar yönetiyorsa diğer özelliklere bakmadan walkthrough döndür; ama önce yazarın yönetmediği koşulları ele al.'],
      solutionText: 'Karar sırası önemlidir: önce en özel (en biçimsel) kural, sonra daha genel olanlar gelir. Böylece çakışan koşullarda sonuç öngörülebilir kalır.',
      solutionCode: r`interface Ozellik {
  yazarYonetir: boolean;
  egitimliKolaylastirici: boolean;
  tanimliSurec: boolean;
}

export function inceleme(o: Ozellik): string {
  if (!o.yazarYonetir && o.egitimliKolaylastirici && o.tanimliSurec) return 'inspection';
  if (!o.yazarYonetir && o.egitimliKolaylastirici) return 'teknik-gozden-gecirme';
  if (o.yazarYonetir) return 'walkthrough';
  return 'gayriresmi';
}
`,
      example: "const roller = ['yazar', 'yönetim', 'kolaylaştırıcı', 'gözden geçirme lideri', 'gözden geçirenler', 'not tutucu'];\nconsole.log(roller.join(' · '));\n",
      checks: [{ call: 'inceleme({yazarYonetir:false,egitimliKolaylastirici:false,tanimliSurec:false})', expected: 'gayriresmi' }, { call: 'inceleme({yazarYonetir:true,egitimliKolaylastirici:false,tanimliSurec:false})', expected: 'walkthrough' }, { call: 'inceleme({yazarYonetir:false,egitimliKolaylastirici:true,tanimliSurec:false})', expected: 'teknik-gozden-gecirme' }, { call: 'inceleme({yazarYonetir:false,egitimliKolaylastirici:true,tanimliSurec:true})', expected: 'inspection' }, { call: 'inceleme({yazarYonetir:true,egitimliKolaylastirici:true,tanimliSurec:true})', expected: 'walkthrough' }],
    },
    { section: '3.2.3 · 3.2.4', lo: ['FL-3.2.3', 'FL-3.2.4'], k: 'K1-K2', verified: true }),

  // ---------- Bölüm 4.2 ----------
  L(M.k, 'ta-istqb-ep-kapsam', 'Eşdeğerlik bölümleme kapsamı',
    'Hangi bölümlerin hiç denenmediğini ve kapsam yüzdesini hesapla.',
    'Eşdeğerlik bölümlemede kapsam öğesi bölümün kendisidir. Kapsam, en az bir testin düştüğü bölümlerin toplam bölümlere oranıdır ve geçersiz bölümler de sayılır. %100 kapsam için her geçerli ve geçersiz bölümden en az bir değer denenmelidir.\n\nBölümleri belirlerken sayısal aralıklar kadar kümeleri de düşün: bilet türü “tam”, “öğrenci”, “yaşlı” gibi ayrık değerler alıyorsa her biri ayrı bir bölümdür. Birden çok girdi varsa her girdinin bölümleri ayrı ayrı kapsanır; her seçimin en az bir kez kullanılması (each choice) kombinasyonları değil yalnızca her bölümü garanti eder.\n\nKapsam yüzdesi eksik kalan bölümleri açıkça gösterir: “geçersiz üst bölüm hiç denenmemiş” cümlesi, “%75 kapsam”dan daha eyleme dönüktür.',
    ['Girdi alanından geçerli ve geçersiz bölümleri çıkar', 'Bölüm kapsamını hesapla'],
    {
      exercise: 'bolumKapsami fonksiyonu bölümleri ({ ad, min, max } aralıkları, uçlar dahil) ve denenen değerleri alsın. { kapsanmayan, kapsam } döndürsün: kapsanmayan hiçbir değerin düşmediği bölüm adları (girdi sırasıyla), kapsam ise kapsanan bölümlerin yüzdesi (bir ondalık). Bölüm listesi boşsa hata fırlat.',
      starter: 'interface Bolum {\n  ad: string;\n  min: number;\n  max: number;\n}\n\nexport function bolumKapsami(bolumler: Bolum[], degerler: number[]): { kapsanmayan: string[]; kapsam: number } {\n  return { kapsanmayan: [], kapsam: 0 };\n}\n',
      hints: ['Bir bölüm, değerlerden en az biri [min, max] içindeyse kapsanmıştır (some).', 'Yüzde için Math.round(oran * 1000) / 10 kullan.'],
      solutionText: 'some() ilk eşleşmede durur. Bölümleri tek tek değerlendirmek eksik bölüm adlarını doğrudan raporlamayı sağlar.',
      solutionCode: r`interface Bolum {
  ad: string;
  min: number;
  max: number;
}

export function bolumKapsami(bolumler: Bolum[], degerler: number[]): { kapsanmayan: string[]; kapsam: number } {
  if (bolumler.length === 0) throw new Error('Bölüm listesi boş');
  const kapsanmayan = bolumler.filter((b) => !degerler.some((d) => d >= b.min && d <= b.max)).map((b) => b.ad);
  const kapsam = Math.round(((bolumler.length - kapsanmayan.length) / bolumler.length) * 1000) / 10;
  return { kapsanmayan, kapsam };
}
`,
      example: "// Bilet sayısı: geçersiz alt (≤0), geçerli (1–4), geçersiz üst (≥5)\nconst bolumler = [\n  { ad: 'gecersiz-alt', min: -Infinity, max: 0 },\n  { ad: 'gecerli', min: 1, max: 4 },\n  { ad: 'gecersiz-ust', min: 5, max: Infinity },\n];\nconsole.log(bolumler.length, 'bölüm');\n",
      checks: [{ call: "bolumKapsami([{ad:'alt',min:-Infinity,max:0},{ad:'gecerli',min:1,max:4},{ad:'ust',min:5,max:Infinity}], [2,7])", expected: { kapsanmayan: ['alt'], kapsam: 66.7 } }, { call: "bolumKapsami([{ad:'alt',min:-Infinity,max:0},{ad:'gecerli',min:1,max:4}], [0,3])", expected: { kapsanmayan: [], kapsam: 100 } }, { call: "bolumKapsami([{ad:'g',min:1,max:4}], [])", expected: { kapsanmayan: ['g'], kapsam: 0 } }, { call: 'bolumKapsami([], [1])', throws: true }],
    },
    { section: '4.2.1', lo: ['FL-4.2.1'], k: 'K3', verified: true }),

  L(M.k, 'ta-istqb-bva-iki-uc', 'İki ve üç değerli sınır değer analizi',
    'İki ve üç değerli yaklaşımı karşılaştır, hangi hatayı yakaladığını göster.',
    'Sınır değer analizi sıralı bölümlerin uçlarında çalışır. İki değerli yaklaşımda her sınır için iki değer seçilir: sınırın kendisi ve komşu bölümdeki en yakın değer. Bilet sayısı 1–4 geçerliyse 0, 1, 4 ve 5 denenir. Üç değerli yaklaşım her sınır için bir değer daha ekler: 0, 1, 2 ve 3, 4, 5.\n\nÜç değerli yaklaşım daha sıkıdır; iki değerlinin kaçırdığı hataları yakalayabilir. Örneğin doğru koşul “adet ≤ 4” iken geliştirici yanlışlıkla “adet = 4” yazmışsa, 4 ve 5 değerleri doğru ve hatalı kodda aynı sonucu verir; 3 ise farkı ortaya çıkarır.\n\nHangi yaklaşımı seçeceğin riske bağlıdır: kritik alanlarda üç değerli, düşük riskli alanlarda iki değerli yeterli olabilir.',
    ['İki değerli ve üç değerli sınır değerlerini türet', 'Üç değerlinin yakaladığı ama iki değerlinin kaçırdığı hatayı göster'],
    {
      exercise: 'sinirTesti(min, max, deger) iki (2) ya da üç (3) değerli yaklaşıma göre sınır değerlerini tekrarsız ve artan sırada döndürsün. İki değerli: min-1, min, max, max+1. Üç değerli: bunlara min+1 ve max-1 eklenir. min > max ya da deger 2 ya da 3 değilse hata fırlat. hatayiYakalarMi(girdiler, dogru, hatali) ise girdilerden en az birinde doğru ve hatalı uygulama farklı sonuç veriyorsa true döndürsün.',
      starter: 'export function sinirTesti(min: number, max: number, deger: 2 | 3): number[] {\n  return [];\n}\n\nexport function hatayiYakalarMi(girdiler: number[], dogru: (n: number) => boolean, hatali: (n: number) => boolean): boolean {\n  return false;\n}\n',
      hints: ['Bir Set ile tekrarları ele ve sayısal sıralama için sort((a, b) => a - b) kullan.', 'hatayiYakalarMi için girdiler.some(...) yeterli.'],
      solutionText: 'Set, dar aralıklarda (örneğin 1–2) çakışan değerleri otomatik eler. hatayiYakalarMi ise “mutasyon” fikrinin en küçük hâlidir: hatalı sürüm ile doğru sürümü aynı girdilerle karşılaştırır.',
      solutionCode: r`export function sinirTesti(min: number, max: number, deger: 2 | 3): number[] {
  if (min > max) throw new Error('min, max değerinden büyük olamaz');
  if (deger !== 2 && deger !== 3) throw new Error('deger 2 ya da 3 olmalı');
  const degerler = [min - 1, min, max, max + 1];
  if (deger === 3) degerler.push(min + 1, max - 1);
  return [...new Set(degerler)].sort((a, b) => a - b);
}

export function hatayiYakalarMi(girdiler: number[], dogru: (n: number) => boolean, hatali: (n: number) => boolean): boolean {
  return girdiler.some((n) => dogru(n) !== hatali(n));
}
`,
      example: "const dogru = (n: number) => n <= 4;\nconst hatali = (n: number) => n === 4; // yanlış yazılmış koşul\nconsole.log([4, 5].map((n) => dogru(n) === hatali(n))); // iki değerli: fark görünmez\nconsole.log(dogru(3) === hatali(3)); // 3 farkı ortaya çıkarır\n",
      checks: [{ call: 'sinirTesti(1, 4, 2)', expected: [0, 1, 4, 5] }, { call: 'sinirTesti(1, 4, 3)', expected: [0, 1, 2, 3, 4, 5] }, { call: 'sinirTesti(1, 2, 3)', expected: [0, 1, 2, 3] }, { call: 'sinirTesti(5, 1, 2)', throws: true }, { call: 'hatayiYakalarMi([4, 5], (n) => n <= 4, (n) => n === 4)', expected: false }, { call: 'hatayiYakalarMi([3, 4, 5], (n) => n <= 4, (n) => n === 4)', expected: true }],
    },
    { section: '4.2.2', lo: ['FL-4.2.2'], k: 'K3', verified: true }),

  L(M.k, 'ta-istqb-karar-tablosu-kapsam', 'Karar tablosu: kombinasyonlar ve kapsam',
    'Koşul kombinasyonlarını üret ve kapsanan sütun yüzdesini hesapla.',
    'Karar tablosunda her koşul bir satırdır ve her sütun bir koşul kombinasyonuna karşılık gelen kuralı temsil eder. N tane ikili (doğru/yanlış) koşul varsa tam tabloda 2 üzeri N sütun bulunur. Tablodaki bazı kombinasyonlar mantıksal olarak imkânsız olabilir (örneğin “öğrenci değil” ve “öğrenci indirimi uygulandı”); bunlar uygulanabilir olmayan sütunlar olarak tablodan çıkarılır.\n\nKapsam, uygulanabilir sütunlardan en az bir testle denenenlerin oranıdır. %100 kapsam her uygulanabilir sütunun test edildiği anlamına gelir. Büyük tablolarda aynı eylemi üreten sütunlar birleştirilerek (minimizasyon) ya da risk temelli bir seçimle test sayısı düşürülebilir.\n\nTablo hazırlamak testi yazmadan önce iş kuralındaki belirsizlikleri ortaya çıkarır; “bu iki koşul birlikte olursa ne olmalı?” sorusu çoğu zaman burada yanıtlanır.',
    ['İkili koşullardan tam karar tablosu üret', 'Uygulanabilir sütunlar üzerinden kapsamı hesapla'],
    {
      exercise: 'kombinasyonlar(n) n ikili koşul için tüm kombinasyonları döndürsün: ilk koşul en yavaş değişsin, doğru (true) önce gelsin (n=2: [t,t], [t,f], [f,t], [f,f]). n 1’den küçük ya da tam sayı değilse hata fırlat. kapsam(gecerli, calisan) geçerli sütunların kaçının calisan içinde yer aldığını yüzde olarak (bir ondalık) döndürsün; geçerli liste boşsa hata fırlat.',
      starter: 'export function kombinasyonlar(n: number): boolean[][] {\n  return [];\n}\n\nexport function kapsam(gecerli: boolean[][], calisan: boolean[][]): number {\n  return 0;\n}\n',
      hints: ['i. satırın j. koşulu: ((i >> (n - 1 - j)) & 1) === 0 (0 → true).', 'Sütunları join(",") ile anahtara çevirip Set içinde karşılaştır.'],
      solutionText: 'Bit kaydırma, ikili sayıyı koşul dizisine çevirmenin en kısa yoludur. Sütunları metin anahtarına çevirmek dizi karşılaştırmasını basitleştirir.',
      solutionCode: r`export function kombinasyonlar(n: number): boolean[][] {
  if (!Number.isInteger(n) || n < 1) throw new Error('n pozitif tam sayı olmalı');
  const satirlar: boolean[][] = [];
  for (let i = 0; i < 2 ** n; i++) {
    const sutun: boolean[] = [];
    for (let j = 0; j < n; j++) sutun.push(((i >> (n - 1 - j)) & 1) === 0);
    satirlar.push(sutun);
  }
  return satirlar;
}

export function kapsam(gecerli: boolean[][], calisan: boolean[][]): number {
  if (gecerli.length === 0) throw new Error('Geçerli sütun yok');
  const calisanAnahtar = new Set(calisan.map((s) => s.join(',')));
  const kapsanan = gecerli.filter((s) => calisanAnahtar.has(s.join(','))).length;
  return Math.round((kapsanan / gecerli.length) * 1000) / 10;
}
`,
      example: "// Koşullar: üye mi? kupon var mı?\n// Eylem: indirim oranı\nconst tablo = [\n  { uye: true, kupon: true, indirim: '%20' },\n  { uye: true, kupon: false, indirim: '%10' },\n  { uye: false, kupon: true, indirim: '%5' },\n  { uye: false, kupon: false, indirim: 'yok' },\n];\nconsole.log(tablo.length, 'sütun');\n",
      checks: [{ call: 'kombinasyonlar(2)', expected: [[true, true], [true, false], [false, true], [false, false]] }, { call: 'kombinasyonlar(3).length', expected: 8 }, { call: 'kombinasyonlar(0)', throws: true }, { call: 'kapsam(kombinasyonlar(2), [[true,true],[false,false]])', expected: 50 }, { call: 'kapsam([[true],[false]], [[true],[false],[true]])', expected: 100 }, { call: 'kapsam([], [])', throws: true }],
    },
    { section: '4.2.3', lo: ['FL-4.2.3'], k: 'K3', verified: true }),

  L(M.k, 'ta-istqb-durum-gecisi-kapsam', 'Durum geçişi: kapsam türleri',
    'Tüm durumlar ve geçerli geçişler kapsamını karşılaştır.',
    'Durum geçişi modelinde durumlar, olaylar ve geçişler vardır; bir geçiş “şu durumdayken şu olay olursa şu duruma geç” şeklinde okunur. Kapsam öğesi seçtiğin ölçüye bağlıdır.\n\nTüm durumlar kapsamı en zayıf ölçüdür: her durumun en az bir kez görülmesi yeterlidir. Geçerli geçişler kapsamı (0-switch) her geçerli geçişin en az bir kez denenmesini ister ve pratikte en sık kullanılandır; %100 geçerli geçiş kapsamı tüm durumları da kapsar. Tüm geçişler kapsamı bunlara ek olarak geçersiz geçişlerin denenip reddedildiğini de içerir ve güvenlik ya da görev açısından kritik sistemlerde önerilir.\n\nGeçersiz geçişleri test ederken her testte yalnızca bir geçersiz geçiş dene; aksi hâlde bir hata diğerini maskeleyebilir.',
    ['Üç durum geçişi kapsam ölçüsünü ayırt et', 'Geçerli geçiş ve durum kapsamını hesapla'],
    {
      exercise: 'gecisKapsami fonksiyonu geçerli geçişleri ([kaynak, olay, hedef]) ve çalıştırılan geçişleri alsın. { gecisKapsami, durumKapsami } döndürsün: ilki çalıştırılan geçerli geçişlerin yüzdesi, ikincisi çalıştırılan geçerli geçişlerde görülen durumların tüm durumlara yüzdesi (ikisi de bir ondalık). Geçersiz (listede olmayan) geçişleri yok say. Geçerli liste boşsa hata fırlat.',
      starter: "type Gecis = [string, string, string];\n\nexport function gecisKapsami(gecerli: Gecis[], calisan: Gecis[]): { gecisKapsami: number; durumKapsami: number } {\n  return { gecisKapsami: 0, durumKapsami: 0 };\n}\n",
      hints: ['Geçişleri join("|") ile anahtara çevir.', 'Durumlar kümesi için hem kaynak hem hedefi ekle.'],
      solutionText: 'Çalıştırılan geçişleri önce geçerli olanlarla süzmek, geçersiz geçişlerin kapsamı şişirmesini engeller. İki yüzdeyi birlikte vermek “tüm durumlar”ın neden daha zayıf ölçü olduğunu gösterir.',
      solutionCode: r`type Gecis = [string, string, string];

const yuzde = (a: number, b: number) => Math.round((a / b) * 1000) / 10;

export function gecisKapsami(gecerli: Gecis[], calisan: Gecis[]): { gecisKapsami: number; durumKapsami: number } {
  if (gecerli.length === 0) throw new Error('Geçerli geçiş yok');
  const anahtar = (g: Gecis) => g.join('|');
  const gecerliAnahtar = new Set(gecerli.map(anahtar));
  const calisanGecerli = new Map<string, Gecis>();
  for (const g of calisan) if (gecerliAnahtar.has(anahtar(g))) calisanGecerli.set(anahtar(g), g);
  const tumDurumlar = new Set(gecerli.flatMap((g) => [g[0], g[2]]));
  const gorulen = new Set([...calisanGecerli.values()].flatMap((g) => [g[0], g[2]]));
  return {
    gecisKapsami: yuzde(calisanGecerli.size, gecerliAnahtar.size),
    durumKapsami: yuzde(gorulen.size, tumDurumlar.size),
  };
}
`,
      example: "const gecerli = [\n  ['bekliyor', 'onayla', 'onaylandi'],\n  ['bekliyor', 'iptal', 'iptal'],\n  ['onaylandi', 'iptal', 'iptal'],\n];\nconsole.log(gecerli.length, 'geçerli geçiş');\n",
      checks: [{ call: "gecisKapsami([['bekliyor','onayla','onaylandi'],['bekliyor','iptal','iptal'],['onaylandi','iptal','iptal']], [['bekliyor','onayla','onaylandi'],['onaylandi','iptal','iptal']])", expected: { gecisKapsami: 66.7, durumKapsami: 100 } }, { call: "gecisKapsami([['a','x','b']], [])", expected: { gecisKapsami: 0, durumKapsami: 0 } }, { call: "gecisKapsami([['a','x','b']], [['b','y','a']])", expected: { gecisKapsami: 0, durumKapsami: 0 } }, { call: 'gecisKapsami([], [])', throws: true }],
    },
    { section: '4.2.4', lo: ['FL-4.2.4'], k: 'K3', verified: true }),

  // ---------- Bölüm 4.3 / 4.4 ----------
  L(M.b, 'ta-istqb-deyim-dal-hesabi', 'Deyim ve dal kapsamını birlikte hesapla',
    'Aynı testlerle deyim ve dal kapsamının neden farklı çıktığını gör.',
    'Deyim kapsamı çalıştırılan çalıştırılabilir deyimlerin oranıdır; dal kapsamı ise karar noktalarının doğru ve yanlış çıkışlarından çalıştırılanların oranıdır. Dal kapsamı her zaman deyim kapsamından daha az ya da ona eşit değildir: %100 dal kapsamı %100 deyim kapsamını garanti eder, ters yönde garanti yoktur.\n\nKlasik örnek, else kolu olmayan bir if’tir. Yalnızca koşulun doğru olduğu bir test tüm deyimleri çalıştırır (deyim kapsamı %100) ama koşulun yanlış çıktığı yol hiç sınanmamıştır (dal kapsamı %50). Bu yüzden dal testi daha güçlüdür.\n\nBeyaz kutu testinin değeri, gereksinimler belirsiz ya da eksik olduğunda bile kodun kendisine bakarak boşlukları görebilmesidir. Statik beyaz kutu teknikleri (kod incelemesi) de bu değerin parçasıdır. Ama kapsam, testin doğru şeyi doğruladığını söylemez.',
    ['Deyim ve dal kapsamını sayılardan hesapla', '%100 dal kapsamının %100 deyim kapsamını neden sağladığını açıkla'],
    {
      exercise: 'kapsamlar fonksiyonu bir program ({ ortak, dallar }) ve çalıştırılan dal adlarını alsın. ortak, hiçbir dala bağlı olmayan deyim sayısıdır; dallar ise dal adı → o daldaki deyim sayısı nesnesidir. { deyim, dal } döndürsün (yüzde, bir ondalık). Hiç dal çalışmadıysa ikisi de 0 olsun. Programda dal yoksa hata fırlat. Bilinmeyen dal adlarını yok say.',
      starter: 'interface Program {\n  ortak: number;\n  dallar: Record<string, number>;\n}\n\nexport function kapsamlar(p: Program, calisan: string[]): { deyim: number; dal: number } {\n  return { deyim: 0, dal: 0 };\n}\n',
      hints: ['Çalışan dalları dallar nesnesinin anahtarlarıyla süz ve tekrarları Set ile ele.', 'Deyim toplamı: ortak + tüm dalların deyimleri; çalışan: ortak + çalışan dalların deyimleri.'],
      solutionText: 'Bilinmeyen dal adlarını elemek yazım hatasının kapsamı şişirmesini önler. Hiç test çalışmadıysa ortak deyimler de çalışmamış sayılır.',
      solutionCode: r`interface Program {
  ortak: number;
  dallar: Record<string, number>;
}

const yuzde = (a: number, b: number) => Math.round((a / b) * 1000) / 10;

export function kapsamlar(p: Program, calisan: string[]): { deyim: number; dal: number } {
  const adlar = Object.keys(p.dallar);
  if (adlar.length === 0) throw new Error('Programda dal yok');
  const calisanDallar = [...new Set(calisan)].filter((a) => adlar.includes(a));
  if (calisanDallar.length === 0) return { deyim: 0, dal: 0 };
  const toplamDeyim = p.ortak + adlar.reduce((t, a) => t + p.dallar[a], 0);
  const calisanDeyim = p.ortak + calisanDallar.reduce((t, a) => t + p.dallar[a], 0);
  return { deyim: yuzde(calisanDeyim, toplamDeyim), dal: yuzde(calisanDallar.length, adlar.length) };
}
`,
      example: "function indirim(uye: boolean, tutar: number) {\n  let sonuc = tutar;\n  if (uye) {\n    sonuc = tutar * 0.9; // yalnızca doğru kolu\n  }\n  return sonuc;\n}\nconsole.log(indirim(true, 100)); // tüm deyimler çalışır, yanlış kol denenmez\n",
      checks: [{ call: "kapsamlar({ortak:2,dallar:{'if-dogru':3,'if-yanlis':0}}, ['if-dogru'])", expected: { deyim: 100, dal: 50 } }, { call: "kapsamlar({ortak:2,dallar:{'if-dogru':3,'if-yanlis':0}}, ['if-dogru','if-yanlis'])", expected: { deyim: 100, dal: 100 } }, { call: "kapsamlar({ortak:2,dallar:{a:1,b:3}}, ['a'])", expected: { deyim: 50, dal: 50 } }, { call: "kapsamlar({ortak:2,dallar:{a:1}}, [])", expected: { deyim: 0, dal: 0 } }, { call: 'kapsamlar({ortak:1,dallar:{}}, [])', throws: true }],
    },
    { section: '4.3', lo: ['FL-4.3.1', 'FL-4.3.2', 'FL-4.3.3'], k: 'K2', verified: true }),

  L(M.b, 'ta-istqb-kesif-oturumu', 'Keşif testi: oturum ve zaman kutusu',
    'Amaçlı, zaman kutulu keşif oturumları planla.',
    'Keşif testinde test tasarımı, yürütme ve öğrenme eş zamanlı yürür; bulduklarına göre sonraki adımı belirlersin. Yönetilebilir olması için çoğunlukla oturum tabanlı yapılır: her oturumun bir test amacı (charter) ve bir zaman kutusu vardır, sonunda kısa bir özet ve bulgular kaydedilir.\n\nHata tahmini ise testçinin deneyimine dayanarak olası hata türlerini listelemesidir: boş değer, çok uzun metin, özel karakter, çift tıklama, geçmiş tarih gibi. Tahmin, geçmiş hata verilerinden ve “bu tür ekranlar genelde şurada kırılır” bilgisinden beslenir.\n\nBu teknikler gereksinimler eksikken ya da zaman kısıtlıyken özellikle değerlidir; ama tekrarlanabilirlikleri düşüktür. Bu yüzden iyi bulduğun bir senaryoyu otomatik regresyon testine çevirmek yaygın bir pratiktir.',
    ['Keşif testinin amaç ve zaman kutusuyla yönetildiğini açıkla', 'Hata tahmini ile keşif testini ayırt et'],
    {
      exercise: 'oturumlar(toplamDakika, kutu, amaclar) amaçları sırayla zaman kutusu kadar oturuma ayırsın. Her oturum { amac, dakika } olsun; kalan süre kutudan azsa son oturum kalan süre kadar olsun. Süre bitince ya da amaçlar tükenince dur. toplamDakika ya da kutu 0 veya negatifse hata fırlat.',
      starter: 'interface Oturum {\n  amac: string;\n  dakika: number;\n}\n\nexport function oturumlar(toplamDakika: number, kutu: number, amaclar: string[]): Oturum[] {\n  return [];\n}\n',
      hints: ['Kalan süreyi bir değişkende tut ve her oturumda Math.min(kutu, kalan) kadar düş.', 'Kalan 0 olunca döngüyü bitir.'],
      solutionText: 'Kalan süre değişkeni son oturumun kısalmasını doğal biçimde yönetir. Amaç listesi bitince dönmek fazla oturum üretmeyi engeller.',
      solutionCode: r`interface Oturum {
  amac: string;
  dakika: number;
}

export function oturumlar(toplamDakika: number, kutu: number, amaclar: string[]): Oturum[] {
  if (toplamDakika <= 0 || kutu <= 0) throw new Error('Süreler pozitif olmalı');
  const sonuc: Oturum[] = [];
  let kalan = toplamDakika;
  for (const amac of amaclar) {
    if (kalan <= 0) break;
    const dakika = Math.min(kutu, kalan);
    sonuc.push({ amac, dakika });
    kalan -= dakika;
  }
  return sonuc;
}
`,
      example: "const charter = 'Kupon alanını farklı biçimlerde girerek ödeme akışında beklenmedik davranış ara';\nconst oturum = { charter, kutuDakika: 60 };\nconsole.log(oturum);\n",
      checks: [{ call: "oturumlar(150, 60, ['odeme','iptal','profil'])", expected: [{ amac: 'odeme', dakika: 60 }, { amac: 'iptal', dakika: 60 }, { amac: 'profil', dakika: 30 }] }, { call: "oturumlar(60, 60, ['a','b'])", expected: [{ amac: 'a', dakika: 60 }] }, { call: 'oturumlar(90, 60, [])', expected: [] }, { call: "oturumlar(0, 60, ['a'])", throws: true }],
    },
    { section: '4.4', lo: ['FL-4.4.1', 'FL-4.4.2', 'FL-4.4.3'], k: 'K2', verified: true }),

  // ---------- Bölüm 4.5 ----------
  L(M.i, 'ta-istqb-kullanici-hikayesi', 'Kullanıcı hikâyesi ve INVEST',
    'Bir hikâyenin iyi hikâye ölçütlerini sağlayıp sağlamadığını denetle.',
    'İş birliğine dayalı yaklaşımlarda test, hikâyenin yazıldığı andan başlar. İyi bir kullanıcı hikâyesi üç parçadan oluşur: kart (rol, istek ve fayda), konuşma (geliştirici, testçi ve iş temsilcisi arasında ayrıntıların netleşmesi) ve doğrulama (kabul kriterleri). Üç farklı bakış açısı bir arada olunca belirsizlikler erkenden görünür.\n\nİyi hikâye ölçütleri INVEST kısaltmasıyla hatırlanır: bağımsız, müzakere edilebilir, değerli, tahmin edilebilir, küçük ve test edilebilir. Test edilemeyen bir hikâye genellikle kabul kriteri eksik bir hikâyedir.\n\nTestçi bu konuşmaya sorularıyla katkı verir: “boş sepette ne olmalı?”, “iki sekmeden aynı anda ödenirse?”. Bu sorular gereksinimdeki boşlukları kod yazılmadan önce kapatır.',
    ['Hikâyenin kart, konuşma ve doğrulama bileşenlerini say', 'INVEST ölçütleriyle bir hikâyeyi değerlendir'],
    {
      exercise: 'investEksikleri fonksiyonu altı boolean ({ bagimsiz, muzakere, degerli, tahmin, kucuk, test }) alsın ve false olanların adlarını bu sırayla döndürsün: "bagimsiz", "muzakere-edilebilir", "degerli", "tahmin-edilebilir", "kucuk", "test-edilebilir".',
      starter: 'interface Hikaye {\n  bagimsiz: boolean;\n  muzakere: boolean;\n  degerli: boolean;\n  tahmin: boolean;\n  kucuk: boolean;\n  test: boolean;\n}\n\nexport function investEksikleri(h: Hikaye): string[] {\n  return [];\n}\n',
      hints: ['Ad ve alan eşleşmesini sıralı bir dizide tut.', 'filter ile değeri false olanları ayıkla.'],
      solutionText: 'Ölçütleri veri olarak tanımlamak, yeni ölçüt eklemeyi ve sırayı korumayı kolaylaştırır.',
      solutionCode: r`interface Hikaye {
  bagimsiz: boolean;
  muzakere: boolean;
  degerli: boolean;
  tahmin: boolean;
  kucuk: boolean;
  test: boolean;
}

const olcutler: [keyof Hikaye, string][] = [
  ['bagimsiz', 'bagimsiz'],
  ['muzakere', 'muzakere-edilebilir'],
  ['degerli', 'degerli'],
  ['tahmin', 'tahmin-edilebilir'],
  ['kucuk', 'kucuk'],
  ['test', 'test-edilebilir'],
];

export function investEksikleri(h: Hikaye): string[] {
  return olcutler.filter(([alan]) => !h[alan]).map(([, ad]) => ad);
}
`,
      example: "const hikaye = {\n  rol: 'üye',\n  istek: 'biletimi iptal etmek',\n  fayda: 'planım değişirse parasını geri almak',\n};\nconsole.log('Bir ' + hikaye.rol + ' olarak ' + hikaye.istek + ' istiyorum; böylece ' + hikaye.fayda + '.');\n",
      checks: [{ call: 'investEksikleri({bagimsiz:true,muzakere:true,degerli:true,tahmin:true,kucuk:true,test:true})', expected: [] }, { call: 'investEksikleri({bagimsiz:true,muzakere:false,degerli:true,tahmin:true,kucuk:false,test:true})', expected: ['muzakere-edilebilir', 'kucuk'] }, { call: 'investEksikleri({bagimsiz:false,muzakere:false,degerli:false,tahmin:false,kucuk:false,test:false})', expected: ['bagimsiz', 'muzakere-edilebilir', 'degerli', 'tahmin-edilebilir', 'kucuk', 'test-edilebilir'] }],
    },
    { section: '4.5.1', lo: ['FL-4.5.1'], k: 'K2', verified: true }),

  L(M.i, 'ta-istqb-kabul-kriterleri', 'Kabul kriterleri: Given/When/Then',
    'Senaryo odaklı bir kabul kriterini parçalarına ayır.',
    'Kabul kriterleri hikâyenin “bitti” sayılması için karşılanması gereken koşulları söyler. Yazım biçimlerinin başlıcaları: senaryo odaklı (Given/When/Then), kural odaklı (madde işaretli kural listesi ya da tablo) ve ihtiyaca göre başka özel biçimler. Seçim ekibin alışkanlığına ve kuralın doğasına bağlıdır.\n\nSenaryo odaklı biçimde Given başlangıç durumunu, When tetikleyen olayı, Then beklenen sonucu anlatır. Bu biçim BDD araçlarının (kursun ilerleyen bölümlerinde playwright-bdd) girdisi olan Gherkin ile uyumludur. Bir kriter ölçülebilir ve tek anlamlı olmalıdır: “hızlı açılmalı” kriter değil, “2 saniye içinde açılmalı” kriterdir.\n\nİyi kriterler hem geliştiricinin neyi yapacağını hem testçinin neyi doğrulayacağını açıkça söyler; böylece yanlış anlaşılma azalır.',
    ['Kabul kriteri yazım biçimlerini ayırt et', 'Given/When/Then bölümlerini ayrıştır'],
    {
      exercise: 'gwtAyristir fonksiyonu "Given ... When ... Then ..." biçimindeki tek satırlık metni { given, when, then } nesnesine ayırsın (her bölüm kırpılmış metin olsun). Üç anahtar sözcükten biri eksikse ya da sırası yanlışsa hata fırlat.',
      starter: 'export function gwtAyristir(metin: string): { given: string; when: string; then: string } {\n  return { given: \'\', when: \'\', then: \'\' };\n}\n',
      hints: ['Üç yakalama grubu olan bir düzenli ifade kullan: ^Given (.+?) When (.+?) Then (.+)$', 'exec sonucu null ise throw et.'],
      solutionText: 'Tembel (.+?) eşleşme, anahtar sözcükler arasındaki metni doğru yakalar. Eşleşme yoksa hata vermek sessiz hatalı veriyi engeller.',
      solutionCode: r`export function gwtAyristir(metin: string): { given: string; when: string; then: string } {
  const eslesme = /^\s*Given\s+(.+?)\s+When\s+(.+?)\s+Then\s+(.+?)\s*$/s.exec(metin);
  if (!eslesme) throw new Error('Given/When/Then biçimi bulunamadı');
  return { given: eslesme[1], when: eslesme[2], then: eslesme[3] };
}
`,
      example: "const kriter = 'Given üye giriş yapmış When bileti sepete ekler Then sepet 1 ürün gösterir';\nconsole.log(kriter.split(/ (?=When |Then )/));\n",
      checks: [{ call: "gwtAyristir('Given kullanici giris yapmis When bileti sepete ekler Then sepet 1 urun gosterir')", expected: { given: 'kullanici giris yapmis', when: 'bileti sepete ekler', then: 'sepet 1 urun gosterir' } }, { call: "gwtAyristir('  Given a When b Then c  ')", expected: { given: 'a', when: 'b', then: 'c' } }, { call: "gwtAyristir('When x Then y')", throws: true }, { call: "gwtAyristir('Given x Then y When z')", throws: true }],
    },
    { section: '4.5.2', lo: ['FL-4.5.2'], k: 'K2', verified: true }),

  L(M.i, 'ta-istqb-atdd', 'ATDD: kabul testlerini önceden türet',
    'Kabul kriterinden sınır değerli kabul testleri üret.',
    'Kabul testi güdümlü geliştirmede (ATDD) testler, kod yazılmadan önce iş temsilcisi, geliştirici ve testçinin birlikte yaptığı bir çalıştayda belirlenir. Çalıştayda kullanıcı hikâyesi ve kabul kriterleri netleştirilir; ardından kabul kriterlerinden test senaryoları türetilir. Bu senaryolar test-first yaklaşımının bir biçimidir: önce başarısız olurlar, geliştirme bitince geçmeleri beklenir.\n\nTest türetirken daha önce öğrendiğin kara kutu tekniklerinden yararlanırsın: bir kriter sayısal aralık içeriyorsa eşdeğerlik bölümleme ve sınır değer analizi, birden çok koşul varsa karar tablosu uygun olur. Böylece kabul testleri hem iş dilinde anlaşılır hem de sistemli olur.\n\nBDD ile ilişkisi yakındır: BDD de senaryoları ortak dilde yazar, ATDD ise odağı kabul kriterlerinin test olarak türetilmesine koyar.',
    ['ATDD çalıştayının çıktısını ve akışını açıkla', 'Kabul kriterinden kara kutu teknikle test türet'],
    {
      exercise: 'kabulTestleriUret fonksiyonu { ad, min, max } kabul kriterini alsın ve iki değerli sınır değerleri için { girdi, beklenen } testlerini artan girdi sırasıyla döndürsün: min-1, min, max, max+1 (çakışanları tek yaz). Aralık içindeki girdi "kabul", dışındaki "red" olsun. min > max ise hata fırlat.',
      starter: "interface Kriter {\n  ad: string;\n  min: number;\n  max: number;\n}\n\nexport function kabulTestleriUret(k: Kriter): { girdi: number; beklenen: 'kabul' | 'red' }[] {\n  return [];\n}\n",
      hints: ['Girdileri bir Set ile tekrarsız yap ve sırala.', 'beklenen: girdi >= min && girdi <= max ise kabul.'],
      solutionText: 'Kriteri veri olarak almak, aynı fonksiyonu farklı kurallar için kullanmayı sağlar. min ve max eşitse tekrarlı girdiler Set ile elenir.',
      solutionCode: r`interface Kriter {
  ad: string;
  min: number;
  max: number;
}

export function kabulTestleriUret(k: Kriter): { girdi: number; beklenen: 'kabul' | 'red' }[] {
  if (k.min > k.max) throw new Error('min, max değerinden büyük olamaz');
  const girdiler = [...new Set([k.min - 1, k.min, k.max, k.max + 1])].sort((a, b) => a - b);
  return girdiler.map((girdi) => ({ girdi, beklenen: girdi >= k.min && girdi <= k.max ? 'kabul' : 'red' }));
}
`,
      example: "// Kabul kriteri: bir siparişte en fazla 4 bilet alınabilir (en az 1)\nconst kriter = { ad: 'bilet-adedi', min: 1, max: 4 };\nconsole.log(kriter);\n",
      checks: [{ call: "kabulTestleriUret({ad:'bilet',min:1,max:4})", expected: [{ girdi: 0, beklenen: 'red' }, { girdi: 1, beklenen: 'kabul' }, { girdi: 4, beklenen: 'kabul' }, { girdi: 5, beklenen: 'red' }] }, { call: "kabulTestleriUret({ad:'x',min:3,max:3})", expected: [{ girdi: 2, beklenen: 'red' }, { girdi: 3, beklenen: 'kabul' }, { girdi: 4, beklenen: 'red' }] }, { call: "kabulTestleriUret({ad:'x',min:5,max:1})", throws: true }],
    },
    { section: '4.5.3', lo: ['FL-4.5.3'], k: 'K3', verified: true }),

  // ---------- Bölüm 5 ----------
  L(M.y, 'ta-istqb-giris-cikis', 'Giriş ve çıkış kriterleri',
    'Çıkış kriterlerinin karşılanıp karşılanmadığını denetle.',
    'Giriş kriterleri (entry criteria) bir test faaliyetine başlamak için gereken ön koşullardır: test ortamının hazır olması, test verisinin bulunması, test edilecek yapının teslim edilmiş olması gibi. Çıkış kriterleri (exit criteria) faaliyetin bittiğini söyleyen ölçütlerdir: kapsama hedefi, kabul edilebilir açık hata düzeyi, tamamlanmış test yürütmesi gibi.\n\nÇevik ekiplerde bunlara benzer kavramlar “hazır olma tanımı” (definition of ready) ve “bitti tanımı” (definition of done) olarak geçer. İyi kriterler ölçülebilirdir: “yeterince test edildi” yerine “kritik testlerin %95’i geçti ve açık kritik hata yok”.\n\nÇıkış kriterlerini yalnızca bitiş çizgisi olarak değil, kaynak yönetimi aracı olarak düşün: süre bittiğinde hangi kriterin karşılanmadığını açıkça bilmek, yayın kararını bilinçli bir risk kararına çevirir.',
    ['Giriş ve çıkış kriterlerini ayırt et', 'Ölçülebilir bir çıkış kriteri tanımla ve denetle'],
    {
      exercise: 'cikisKriteri fonksiyonu kriterleri ({ minGecenOran, maxAcikKritikHata, minKapsam }) ve durumu ({ gecenOran, acikKritikHata, kapsam }) alsın. { tamam, eksikler } döndürsün; eksikler sağlanmayan kriterlerin adları olsun, şu sırayla: "gecen-oran", "kritik-hata", "kapsam". Hepsi sağlanıyorsa tamam true olsun. Sınır değerler (eşitlik) sağlanmış sayılır.',
      starter: 'interface Kriter {\n  minGecenOran: number;\n  maxAcikKritikHata: number;\n  minKapsam: number;\n}\n\ninterface Durum {\n  gecenOran: number;\n  acikKritikHata: number;\n  kapsam: number;\n}\n\nexport function cikisKriteri(k: Kriter, d: Durum): { tamam: boolean; eksikler: string[] } {\n  return { tamam: true, eksikler: [] };\n}\n',
      hints: ['Her kriteri ayrı bir koşulla kontrol edip eksikler dizisine ekle.', 'tamam, eksikler.length === 0 demektir.'],
      solutionText: 'Eksikleri tek tek toplamak “neden çıkamıyoruz?” sorusunu doğrudan yanıtlar. Eşitliği sağlanmış saymak kriterlerin alt/üst sınır semantiğiyle uyumludur.',
      solutionCode: r`interface Kriter {
  minGecenOran: number;
  maxAcikKritikHata: number;
  minKapsam: number;
}

interface Durum {
  gecenOran: number;
  acikKritikHata: number;
  kapsam: number;
}

export function cikisKriteri(k: Kriter, d: Durum): { tamam: boolean; eksikler: string[] } {
  const eksikler: string[] = [];
  if (d.gecenOran < k.minGecenOran) eksikler.push('gecen-oran');
  if (d.acikKritikHata > k.maxAcikKritikHata) eksikler.push('kritik-hata');
  if (d.kapsam < k.minKapsam) eksikler.push('kapsam');
  return { tamam: eksikler.length === 0, eksikler };
}
`,
      example: "const cikis = { minGecenOran: 95, maxAcikKritikHata: 0, minKapsam: 80 };\nconsole.log('Çıkış kriterleri:', cikis);\n",
      checks: [{ call: 'cikisKriteri({minGecenOran:95,maxAcikKritikHata:0,minKapsam:80},{gecenOran:96,acikKritikHata:0,kapsam:85})', expected: { tamam: true, eksikler: [] } }, { call: 'cikisKriteri({minGecenOran:95,maxAcikKritikHata:0,minKapsam:80},{gecenOran:95,acikKritikHata:1,kapsam:79})', expected: { tamam: false, eksikler: ['kritik-hata', 'kapsam'] } }, { call: 'cikisKriteri({minGecenOran:95,maxAcikKritikHata:2,minKapsam:80},{gecenOran:90,acikKritikHata:2,kapsam:80})', expected: { tamam: false, eksikler: ['gecen-oran'] } }],
    },
    { section: '5.1.3', lo: ['FL-5.1.3'], k: 'K2', verified: true }),

  L(M.y, 'ta-istqb-onceliklendirme', 'Test senaryosu önceliklendirme',
    'Önceliğe ve bağımlılıklara göre yürütme sırası kur.',
    'Tüm testleri yürütecek zaman çoğu zaman olmaz; hangi sırayla çalıştıracağın sonucu değiştirir. CTFL üç yaklaşım anlatır: risk temelli (en riskli alanın testleri önce), kapsam temelli (en yüksek kapsamı sağlayan test önce, sonra en çok ek kapsam getiren) ve gereksinim temelli (iş açısından önemi yüksek gereksinimler önce).\n\nÖncelik yalnızca bir sıralama değildir: bir test başka bir testin ön koşuluna ya da bıraktığı veriye bağlıysa o sırayı bozamazsın. Bu yüzden önceliklendirme bağımlılıkları da hesaba katmalıdır. Pratikte bağımsız test yazmak bu kısıtı en aza indirir ve yürütmeyi paralel hale getirir.\n\nCI hattında hızlı ve yüksek öncelikli testler önce, yavaş testler sonra çalıştırılırsa geri bildirim erken gelir.',
    ['Risk, kapsam ve gereksinim temelli öncelikleri ayırt et', 'Bağımlılıkları koruyarak yürütme sırası üret'],
    {
      exercise: 'onceliklendir fonksiyonu { ad, oncelik, bagimli? } testlerini alsın (oncelik 1 en yüksek). Ad listesini yürütme sırasıyla döndürsün: önce öncelik, eşitlikte ad sırası; ama bir test bağımlı olduğu test çalışmadan çalışmasın (uygun olan sıradaki bir sonraki testi seç). Çözülemeyen bağımlılık ya da döngü varsa hata fırlat. Girdiyi değiştirme.',
      starter: 'interface Test {\n  ad: string;\n  oncelik: number;\n  bagimli?: string;\n}\n\nexport function onceliklendir(testler: Test[]): string[] {\n  return [];\n}\n',
      hints: ['Önce kopya diziyi öncelik, sonra ada göre sırala.', 'Her turda bağımlılığı karşılanmış ilk testi bul; bulamazsan throw et.'],
      solutionText: 'Sıralı listeden “ilk uygun” olanı seçmek öncelik sırasını mümkün olduğunca korur. Hiçbiri uygun değilse bağımlılık çözülemez demektir.',
      solutionCode: r`interface Test {
  ad: string;
  oncelik: number;
  bagimli?: string;
}

export function onceliklendir(testler: Test[]): string[] {
  const kalan = [...testler].sort((a, b) => a.oncelik - b.oncelik || (a.ad < b.ad ? -1 : 1));
  const sonuc: string[] = [];
  while (kalan.length > 0) {
    const i = kalan.findIndex((t) => !t.bagimli || sonuc.includes(t.bagimli));
    if (i === -1) throw new Error('Çözülemeyen bağımlılık');
    sonuc.push(kalan[i].ad);
    kalan.splice(i, 1);
  }
  return sonuc;
}
`,
      example: "const testler = [\n  { ad: 'odeme-basarili', oncelik: 1 },\n  { ad: 'profil-fotografi', oncelik: 4 },\n];\nconsole.log(testler.sort((a, b) => a.oncelik - b.oncelik).map((t) => t.ad));\n",
      checks: [{ call: "onceliklendir([{ad:'c',oncelik:1,bagimli:'a'},{ad:'a',oncelik:3},{ad:'b',oncelik:2}])", expected: ['b', 'a', 'c'] }, { call: "onceliklendir([{ad:'y',oncelik:1},{ad:'x',oncelik:1}])", expected: ['x', 'y'] }, { call: 'onceliklendir([])', expected: [] }, { call: "onceliklendir([{ad:'a',oncelik:1,bagimli:'b'},{ad:'b',oncelik:1,bagimli:'a'}])", throws: true }],
    },
    { section: '5.1.5', lo: ['FL-5.1.5'], k: 'K3', verified: true }),

  L(M.y, 'ta-istqb-piramit-ceyrek', 'Test piramidi ve test dörtlüleri',
    'Testi dörtlülerden birine yerleştir.',
    'Test piramidi, çok sayıda hızlı ve küçük testi tabanda, az sayıda yavaş ve büyük testi tepede tutmayı öğütler: alt katmanlar daha ucuz, daha kararlı ve daha çabuk geri bildirim verir. CTFL piramidi bir kavram olarak ele alır; kaç katman olduğu bağlama göre değişebilir.\n\nTest dörtlüleri (testing quadrants) çevik bağlamda testleri iki eksende sınıflar: işe dönük mü teknolojiye dönük mü, ve ekibi destekleyen mi ürünü eleştiren mi. Q1 teknolojiye dönük ve ekibi destekler (bileşen ve bileşen entegrasyon testleri). Q2 işe dönük ve ekibi destekler (işlevsel testler, kullanıcı hikâyesi testleri, sistem ve kabul testleri). Q3 işe dönük ve ürünü eleştirir (keşif testi, kullanılabilirlik, kullanıcı kabul). Q4 teknolojiye dönük ve ürünü eleştirir (performans, güvenlik gibi işlevsel olmayan testler).\n\nDörtlüler bir kontrol listesi gibi çalışır: hiç Q4 testin yoksa performans ve güvenlik riskini kimin gördüğünü sorgulamalısın.',
    ['Test piramidinin fikrini anlat', 'Bir testi Q1–Q4 dörtlülerinden birine yerleştir'],
    {
      exercise: 'ceyrek fonksiyonu bir test türü adı alıp dörtlüyü döndürsün. "birim" ve "bilesen-entegrasyonu" için "Q1"; "islevsel-sistem" ve "kullanici-hikayesi-testi" için "Q2"; "kesif" ve "kullanilabilirlik" için "Q3"; "performans" ve "guvenlik" için "Q4". Bilinmeyen türde hata fırlat.',
      starter: "export function ceyrek(tur: string): 'Q1' | 'Q2' | 'Q3' | 'Q4' {\n  return 'Q1';\n}\n",
      hints: ['Sekiz eşleşmeyi bir Record içinde tut.', 'Bulunamazsa throw et.'],
      solutionText: 'Eşleşmeyi veri olarak tutmak, ekibin kendi test türlerini eklemesini kolaylaştırır.',
      solutionCode: r`const harita: Record<string, 'Q1' | 'Q2' | 'Q3' | 'Q4'> = {
  birim: 'Q1',
  'bilesen-entegrasyonu': 'Q1',
  'islevsel-sistem': 'Q2',
  'kullanici-hikayesi-testi': 'Q2',
  kesif: 'Q3',
  kullanilabilirlik: 'Q3',
  performans: 'Q4',
  guvenlik: 'Q4',
};

export function ceyrek(tur: string): 'Q1' | 'Q2' | 'Q3' | 'Q4' {
  const sonuc = harita[tur];
  if (!sonuc) throw new Error('Bilinmeyen test türü: ' + tur);
  return sonuc;
}
`,
      example: "const piramit = [\n  { katman: 'UI', adet: 'az' },\n  { katman: 'API / servis', adet: 'orta' },\n  { katman: 'birim', adet: 'çok' },\n];\nconsole.table(piramit);\n",
      checks: [{ call: "ceyrek('birim')", expected: 'Q1' }, { call: "ceyrek('islevsel-sistem')", expected: 'Q2' }, { call: "ceyrek('kesif')", expected: 'Q3' }, { call: "ceyrek('guvenlik')", expected: 'Q4' }, { call: "ceyrek('x')", throws: true }],
    },
    { section: '5.1.6 · 5.1.7', lo: ['FL-5.1.6', 'FL-5.1.7'], k: 'K1-K2', verified: true }),

  L(M.y, 'ta-istqb-proje-urun-riski', 'Proje riski, ürün riski ve karşı önlemler',
    'Bir riski proje ya da ürün riski olarak sınıflandır.',
    'Proje riskleri projenin hedeflerine ulaşmasını tehdit eder: ekip üyesinin ayrılması, bütçenin kesilmesi, test ortamının geç hazır olması, kaynak sıkıntısı gibi. Ürün riskleri ise yazılımın kalitesiyle ilgilidir: hatalı ödeme hesabı, güvenlik açığı, yavaş sayfa, kullanılması zor arayüz gibi.\n\nÜrün risk analizi test kapsamını ve titizliğini etkiler: yüksek riskli alanlar daha çok ve daha erken test edilir, daha deneyimli kişiler görevlendirilir, birden çok teknik uygulanır. Riske verilen yanıtlar kabul etme, azaltma, devretme ya da acil durum planı hazırlama gibi seçeneklerdir; testte en yaygını azaltmadır, yani riskli alana test çabası ayırmak.\n\nÖnceki derste risk düzeyini olasılık ve etkiden hesaplamıştın. Burada sorun hangi tür riskle uğraştığını bilmektir, çünkü proje riskleri çoğunlukla yönetim kararıyla, ürün riskleri test ve geliştirme ile ele alınır.',
    ['Proje ve ürün risklerine örnek ver', 'Risk analizinin test kapsamını nasıl etkilediğini açıkla'],
    {
      exercise: 'riskSinifla fonksiyonu bir risk adı alıp "proje" ya da "urun" döndürsün. Proje: "ekip-uyesi-ayrildi", "test-ortami-gec-hazir", "butce-kesildi". Ürün: "odeme-hesabi-yanlis", "guvenlik-acigi", "sayfa-yavas". Bilinmeyen riskte hata fırlat.',
      starter: "export function riskSinifla(risk: string): 'proje' | 'urun' {\n  return 'proje';\n}\n",
      hints: ['İki küçük liste kullan: proje ve ürün riskleri.', 'Hiçbirinde yoksa throw et.'],
      solutionText: 'İki ayrı liste, hangi riskin hangi kategoride olduğunu okunur kılar; bilinmeyen risk sessizce bir kategoriye atanmaz.',
      solutionCode: r`const proje = ['ekip-uyesi-ayrildi', 'test-ortami-gec-hazir', 'butce-kesildi'];
const urun = ['odeme-hesabi-yanlis', 'guvenlik-acigi', 'sayfa-yavas'];

export function riskSinifla(risk: string): 'proje' | 'urun' {
  if (proje.includes(risk)) return 'proje';
  if (urun.includes(risk)) return 'urun';
  throw new Error('Bilinmeyen risk: ' + risk);
}
`,
      example: "const riskler = [\n  { ad: 'ödeme hesabı yanlış', tur: 'ürün', yanit: 'azaltma: yoğun test' },\n  { ad: 'test ortamı geç hazır', tur: 'proje', yanit: 'acil durum planı: yerel ortam' },\n];\nconsole.table(riskler);\n",
      checks: [{ call: "riskSinifla('ekip-uyesi-ayrildi')", expected: 'proje' }, { call: "riskSinifla('butce-kesildi')", expected: 'proje' }, { call: "riskSinifla('odeme-hesabi-yanlis')", expected: 'urun' }, { call: "riskSinifla('sayfa-yavas')", expected: 'urun' }, { call: "riskSinifla('x')", throws: true }],
    },
    { section: '5.2.2 – 5.2.4', lo: ['FL-5.2.2', 'FL-5.2.3', 'FL-5.2.4'], k: 'K2', verified: true }),

  L(M.y, 'ta-istqb-metrikler-rapor', 'Test metrikleri ve raporlama',
    'Test raporu için ilerleme ve başarı oranlarını hesapla.',
    'Test metrikleri ilerlemeyi ve kaliteyi sayılarla görünür kılar. CTFL metrik kategorilerini proje ilerlemesi, test ilerlemesi, ürün kalitesi, hata, risk, kapsam ve maliyet olarak sayar. Örnekler: planlanan ve çalıştırılan test oranı, geçen test oranı, açık hata sayısı, kapsam yüzdesi, harcanan çaba.\n\nTest raporu amaca ve hedef kitleye göre biçimlenir. İlerleme raporu planlanana göre nerede olduğunu, tamamlama raporu ise ne yapıldığını ve kalan riski özetler. Yönetici özet ve trend ister, geliştirici ayrıntı ve tekrar adımı ister.\n\nMetrikleri tek başına yorumlama: yüksek geçme oranı iyi bir testten de zayıf testten de gelebilir. Rapor sayıyla birlikte sayının ne anlama geldiğini ve açık riskleri de söylemelidir.',
    ['Test metriklerinin kategorilerini say', 'Rapor için temel oranları hesapla'],
    {
      exercise: 'testRaporu fonksiyonu { planlanan, calisan, gecen, basarisiz, engellenen } alsın ve { ilerleme, basari, engellenen } yüzdelerini bir ondalıkla döndürsün: ilerleme = çalışan/planlanan, başarı = geçen/çalışan, engellenen = engellenen/planlanan. Planlanan 0 veya negatifse hata fırlat. Çalışan 0 ise başarı 0 olsun.',
      starter: 'interface Durum {\n  planlanan: number;\n  calisan: number;\n  gecen: number;\n  basarisiz: number;\n  engellenen: number;\n}\n\nexport function testRaporu(d: Durum): { ilerleme: number; basari: number; engellenen: number } {\n  return { ilerleme: 0, basari: 0, engellenen: 0 };\n}\n',
      hints: ['Yüzde için küçük bir yardımcı yaz: (a / b) * 100, bir ondalığa yuvarla.', 'Çalışan 0 iken bölme yapma.'],
      solutionText: 'Yüzde hesabı tek bir yardımcıda toplanınca yuvarlama kuralı tutarlı kalır. Sıfıra bölme durumları açıkça ele alınır.',
      solutionCode: r`interface Durum {
  planlanan: number;
  calisan: number;
  gecen: number;
  basarisiz: number;
  engellenen: number;
}

const yuzde = (a: number, b: number) => Math.round((a / b) * 1000) / 10;

export function testRaporu(d: Durum): { ilerleme: number; basari: number; engellenen: number } {
  if (d.planlanan <= 0) throw new Error('Planlanan test sayısı pozitif olmalı');
  return {
    ilerleme: yuzde(d.calisan, d.planlanan),
    basari: d.calisan === 0 ? 0 : yuzde(d.gecen, d.calisan),
    engellenen: yuzde(d.engellenen, d.planlanan),
  };
}
`,
      example: "const durum = { planlanan: 50, calisan: 40, gecen: 30, basarisiz: 10, engellenen: 5 };\nconsole.log('Kalan:', durum.planlanan - durum.calisan);\n",
      checks: [{ call: 'testRaporu({planlanan:50,calisan:40,gecen:30,basarisiz:10,engellenen:5})', expected: { ilerleme: 80, basari: 75, engellenen: 10 } }, { call: 'testRaporu({planlanan:10,calisan:0,gecen:0,basarisiz:0,engellenen:2})', expected: { ilerleme: 0, basari: 0, engellenen: 20 } }, { call: 'testRaporu({planlanan:0,calisan:0,gecen:0,basarisiz:0,engellenen:0})', throws: true }],
    },
    { section: '5.3.1 · 5.3.2', lo: ['FL-5.3.1', 'FL-5.3.2'], k: 'K1-K2', verified: true }),

  L(M.y, 'ta-istqb-hata-raporu', 'Hata yönetimi ve hata raporu içeriği',
    'Eksik alanları olan bir hata raporunu yakala.',
    'Hata yönetimi, bulunan anomalilerin kayda geçirilmesi, sınıflandırılması, çözülmesi ve kapatılmasıdır. İyi bir hata raporu, sorunu başkasının yeniden üretebilmesi için yeterli bilgiyi taşır: açık bir başlık, tekrar adımları, beklenen ve gerçekleşen sonuç, ortam bilgisi ve ciddiyet. Ayrıca raporun tanımlayıcısı, tarihi, raporlayanı ve durumu gibi izleme alanları da kullanılır.\n\nZayıf rapor geliştiricinin zamanını yer: “ödeme çalışmıyor” demek yerine “Chrome’da 2 bilet seçip kupon uyguladıktan sonra Öde’ye basınca 500 hatası alınıyor” demek hem tekrarı hem nedeni daraltır.\n\nYapılandırma yönetimi ise test edilen ve test eden her şeyin (kod, testware, ortam) sürümlerinin izlenebilir olmasını sağlar; böylece hata raporu “hangi sürümde” sorusuna yanıt verebilir. Otomatik testlerde başarısız olan bir testin raporu da aynı alanları içermelidir: iz (trace), ekran görüntüsü ve sürüm.',
    ['İyi bir hata raporunun alanlarını say', 'Yapılandırma yönetiminin hata raporuna katkısını açıkla'],
    {
      exercise: 'hataRaporuEksikleri fonksiyonu bir rapor nesnesi (alan → metin) alsın ve eksik ya da boş (yalnızca boşluktan oluşan) zorunlu alanların adlarını şu sırayla döndürsün: "baslik", "adimlar", "beklenen", "gerceklesen", "ortam", "onem". Girdiyi değiştirme.',
      starter: 'export function hataRaporuEksikleri(rapor: Record<string, string | undefined>): string[] {\n  return [];\n}\n',
      hints: ['Zorunlu alanları sıralı bir dizide tut.', 'Değer undefined ya da trim() sonrası boşsa eksiktir.'],
      solutionText: 'Zorunlu alan listesini sabit tutmak raporlama biçimini standartlaştırır. trim kontrolü boşluk karakterleriyle doldurulmuş alanları da yakalar.',
      solutionCode: r`const zorunlu = ['baslik', 'adimlar', 'beklenen', 'gerceklesen', 'ortam', 'onem'];

export function hataRaporuEksikleri(rapor: Record<string, string | undefined>): string[] {
  return zorunlu.filter((alan) => !rapor[alan] || rapor[alan]!.trim() === '');
}
`,
      example: "const rapor = {\n  baslik: 'Kupon uygulanınca ödeme 500 veriyor',\n  adimlar: '2 bilet seç, KUPON10 gir, Öde',\n  beklenen: 'Ödeme tamamlanır',\n  gerceklesen: '500 Internal Server Error',\n  ortam: 'Chrome 140, test ortamı',\n  onem: 'yüksek',\n};\nconsole.log(Object.keys(rapor));\n",
      checks: [{ call: "hataRaporuEksikleri({baslik:'a',adimlar:'b',beklenen:'c',gerceklesen:'d',ortam:'e',onem:'f'})", expected: [] }, { call: "hataRaporuEksikleri({baslik:'a',adimlar:'  ',beklenen:'c',ortam:'e'})", expected: ['adimlar', 'gerceklesen', 'onem'] }, { call: 'hataRaporuEksikleri({})', expected: ['baslik', 'adimlar', 'beklenen', 'gerceklesen', 'ortam', 'onem'] }],
    },
    { section: '5.4 · 5.5', lo: ['FL-5.4.1', 'FL-5.5.1'], k: 'K2-K3', verified: false }),

  L(M.y, 'ta-istqb-otomasyon-fayda-risk', 'Test otomasyonunun faydası ve baş başa nokta',
    'Otomasyonun kendini kaç çalıştırmada amorti ettiğini hesapla.',
    'Test otomasyonunun faydaları hızlı ve tekrarlanabilir yürütme, insan hatasının azalması, daha geniş kapsam ve erken geri bildirimdir. Riskleri ise gerçekçi olmayan beklentiler, ilk kurulum ve bakım maliyetinin hafife alınması, araca aşırı güven ve aracın desteklediği teknolojilerle ilgili kısıtlardır.\n\nOtomasyonun ne zaman değdiğini kabaca baş başa noktasıyla düşünebilirsin: kurulum maliyetini, elle yapılan her çalıştırmaya göre kazanılan süre kapatana kadar kaç çalıştırma gerekir? Gerçek hayatta bakım maliyeti de eklenir ve genellikle ilk tahminden büyüktür.\n\nBu hesap karar vermene yardımcı olur ama tek ölçüt değildir: nadiren çalışan ama kritik bir test, baş başa noktasına ulaşmasa da otomatikleştirilebilir.',
    ['Otomasyonun faydalarını ve risklerini say', 'Baş başa noktasını basit bir modelle hesapla'],
    {
      exercise: 'otomasyonBasabas(kurulumDk, elleDk, otoDk) otomasyonun kendini amorti etmesi için gereken en az çalıştırma sayısını döndürsün: kurulum / (elle - oto) değerinin yukarı yuvarlanmış hali. Elle süre otomatik süreden büyük değilse hata fırlat.',
      starter: 'export function otomasyonBasabas(kurulumDk: number, elleDk: number, otoDk: number): number {\n  return 0;\n}\n',
      hints: ['Önce elleDk <= otoDk durumunu throw ile ele al.', 'Math.ceil kullan.'],
      solutionText: 'Kazancı olmayan durumda sonsuz çalıştırma gerekir; bu yüzden hata vermek anlamlı bir sayı uydurmaktan iyidir.',
      solutionCode: r`export function otomasyonBasabas(kurulumDk: number, elleDk: number, otoDk: number): number {
  if (elleDk <= otoDk) throw new Error('Otomasyon çalıştırma başına kazanç sağlamıyor');
  return Math.ceil(kurulumDk / (elleDk - otoDk));
}
`,
      example: "const kurulum = 600; // dk\nconst kazancCalistirmaBasina = 30 - 5;\nconsole.log('Yaklaşık', Math.ceil(kurulum / kazancCalistirmaBasina), 'çalıştırmada amorti olur');\n",
      checks: [{ call: 'otomasyonBasabas(600, 30, 5)', expected: 24 }, { call: 'otomasyonBasabas(100, 10, 2)', expected: 13 }, { call: 'otomasyonBasabas(10, 5, 5)', throws: true }],
    },
    { section: '6.2', lo: ['FL-6.2.1'], k: 'K1', verified: false }),
];

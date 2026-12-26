// Dart Academy · Yol 1 "Dart Temelleri" (ilk sürüm). Standart: docs/academy-standard.md
// Her dersin çözümü scripts/check-dart-curriculum.mjs ile dart:stable içinde çalıştırılıp
// testlerle doğrulanır. Beklenen değerler Dart toString() biçimindedir (function modu).
// Kod parçalarında `${` yerine `§{` yazılır (JS şablonu ile karışmasın); D etiketi bunu `${` yapar.
const edition='Dart 3.14 belgeleri · 16.12.2026 tarihinde doğrulandı'
const doc=(title,url)=>[title,url,edition]
const W='https://dart.dev/'
export const dtSources={
 tour:doc('Dart Dil Turu',W+'language'),
 variables:doc('Dart · Variables',W+'language/variables'),
 types:doc('Dart · Built-in types',W+'language/built-in-types'),
 operators:doc('Dart · Operators',W+'language/operators'),
 nullsafety:doc('Dart · Null safety',W+'null-safety'),
 branches:doc('Dart · Branches',W+'language/branches'),
 loops:doc('Dart · Loops',W+'language/loops'),
 functions:doc('Dart · Functions',W+'language/functions'),
 collections:doc('Dart · Collections',W+'language/collections'),
 classes:doc('Dart · Classes',W+'language/classes'),
 constructors:doc('Dart · Constructors',W+'language/constructors'),
 extend:doc('Dart · Extend a class',W+'language/extend'),
 mixins:doc('Dart · Mixins',W+'language/mixins'),
 extensions:doc('Dart · Extension methods',W+'language/extension-methods'),
 records:doc('Dart · Records',W+'language/records'),
 patterns:doc('Dart · Patterns',W+'language/patterns'),
 modifiers:doc('Dart · Class modifiers',W+'language/class-modifiers'),
 enums:doc('Dart · Enumerated types',W+'language/enums'),
 generics:doc('Dart · Generics',W+'language/generics'),
 errors:doc('Dart · Error handling',W+'language/error-handling'),
 async:doc('Dart · Asynchronous programming',W+'language/async'),
 streams:doc('Dart · Streams',W+'libraries/async/using-streams'),
 libraries:doc('Dart · Libraries',W+'libraries'),
 convert:doc('Dart · dart:convert',W+'libraries/dart-convert'),
 testing:doc('Dart · Testing',W+'tools/testing'),
 core:doc('Dart · dart:core',W+'libraries/dart-core'),
}
const S=dtSources

export const dartCourses=[
 {id:'dart-temeller',title:'Dart Temelleri',description:'İlk programdan null güvenliğine, koleksiyonlara, sınıflara, modern Dart özelliklerine ve async programlamaya kadar uygulamalı Dart. Flutter öncesi sağlam temel.',modules:[
  ['dt-baslangic','Başlangıç · ilk programlar'],['dt-null','Null güvenliği ve sabitler'],['dt-akis','Akış kontrolü'],['dt-fonksiyon','Fonksiyonlar'],['dt-koleksiyon','Koleksiyonlar'],['dt-sinif','Sınıflar'],['dt-kalitim','Kalıtım, mixin ve extension'],['dt-modern','Modern Dart · record, pattern, sealed, enum'],['dt-generics','Generics'],['dt-hata','Hata yönetimi'],['dt-async','Async · Future ve Stream'],['dt-metin','Metin, veri ve kütüphaneler'],['dt-projeler','Projeler · Uygulamalı pratik']]},
]

const pad=code=>code.replace(/^\n/,'').replace(/\n$/,'')
const D=(s,...v)=>pad(String.raw(s,...v).replace(/§/g,'$'))
function lesson(moduleId,slug,title,summary,explanation,objectives,c){
 const {example,task,sig,hints,text,sol,cases,mode='function',starter,sources=[S.tour],minutes=20,xp=50}=c
 const solution=pad(sol)
 return {moduleId,slug,title,summary,minutes,xp,explanation,objectives,example:pad(example),exercise:task,
  starter:starter?pad(starter):`${sig} {\n  // Çözümü buraya yaz\n  throw UnimplementedError();\n}`,hints,
  solution:`${text}\n\n\`\`\`dart\n${solution}\n\`\`\``,
  tests:{mode,cases:cases.map(x=>mode==='function'?(x[2]?{call:x[0],throws:x[2]===true?x[1]:x[2]}:{call:x[0],expected:x[1]}):x)},sources}
}

const L1=[
 lesson('dt-baslangic','dt-ilk-program','İlk Dart programı','main fonksiyonu ve print ile ilk çıktını üret.',
  'Her Dart programı main fonksiyonundan başlar. print, verdiğin değeri ekrana yazar ve satır sonu ekler. Cümleler noktalı virgülle biter; bloklar süslü parantezle kurulur. Dart derlenen, türü statik olan bir dildir: kod çalışmadan önce türler denetlenir ve hatalar erken yakalanır.\n\nBu derste bir program yazıyorsun: testler programını çalıştırır ve ekrana yazdığın çıktıyı karşılaştırır. Metinleri tek veya çift tırnakla yazabilirsin.',
  ['main fonksiyonunu tanı','print ile çıktı üret'],{
  mode:'stdout',example:D`
void main() {
  print('Merhaba, Dart!');
}`,task:'Programın iki satır yazdırsın: önce “Merhaba, Dart!”, sonra “Hazırım.”',starter:D`
void main() {
  // print ile iki satır yaz
}`,hints:['print her çağrıda yeni satıra geçer.','İki ayrı print çağrısı yazabilirsin.'],text:'main giriş noktasıdır; her print çağrısı bir satır üretir.',sol:D`
void main() {
  print('Merhaba, Dart!');
  print('Hazırım.');
}`,cases:[{expected:'Merhaba, Dart!\nHazırım.'}],sources:[S.tour]}),
 lesson('dt-baslangic','dt-degiskenler','Değişkenler ve türler','var, int, double, String, bool ve tür çıkarımı.',
  'Dart’ta değişkenin türünü yazabilir (int adet = 3) ya da var ile derleyicinin çıkarmasına bırakabilirsin (var adet = 3). İkisinde de tür sabittir: adet bir kez int olduktan sonra ona metin atayamazsın. Temel türler int, double, String, bool’dur; num ise int ve double’ın ortak üst türüdür.\n\nÇıkarım sayesinde kısa yazarsın ama güvenlik kaybetmezsin. Okunabilirlik için fonksiyon imzalarında türleri açık yaz.',
  ['Tür yazarak ve var ile değişken tanımla','Aritmetik ifadeyi yerel değişkenle kur'],{
  example:D`
void main() {
  var dil = 'Dart';
  int puan = 10;
  puan += 2;
  print('§dil §puan');
}`,sig:'int sepetToplami(int fiyat, int adet, int indirim)',task:'fiyat * adet toplamından indirimi düş. Sonuç negatif olursa 0 döndür.',hints:['Önce final toplam = fiyat * adet - indirim; yaz.','Negatif ise 0 döndürmek için if veya ?: kullan.'],text:'Ara sonucu bir değişkene aldık; negatifse 0 döndürerek tabana sabitledik.',sol:D`
int sepetToplami(int fiyat, int adet, int indirim) {
  final toplam = fiyat * adet - indirim;
  return toplam < 0 ? 0 : toplam;
}`,cases:[['sepetToplami(10, 3, 5)','25'],['sepetToplami(4, 0, 0)','0'],['sepetToplami(7, 2, 14)','0'],['sepetToplami(5, 1, 10)','0']],sources:[S.variables,S.types]}),
 lesson('dt-baslangic','dt-sayilar','Sayılar ve bölme','/, ~/ ve % ile tam sayı aritmetiği.',
  'Dart’ta / her zaman double döndürür (7 / 2 = 3.5). Tam sayı bölmesi için ~/ kullanılır (7 ~/ 2 = 3), kalan için % kullanılır (7 % 2 = 1). Üs almak için dart:math içindeki pow vardır. int ve double arasında dönüşüm için toInt(), toDouble() kullanılır.\n\nDakikayı saat ve dakikaya çevirmek gibi işlerde ~/ ve % birlikte çalışır.',
  ['~/ ile % farkını bil','Sayıyı metin içine yerleştir'],{
  example:D`
void main() {
  print(7 / 2);   // 3.5
  print(7 ~/ 2);  // 3
  print(7 % 2);   // 1
}`,sig:'String sure(int dk)',task:'Toplam dakikayı “2s 15dk” biçiminde döndür: 135 → 2s 15dk.',hints:['Saat için dk ~/ 60, dakika için dk % 60.','Metin içine §{ifade} ile yerleştir.'],text:'~/ saati, % kalan dakikayı verir; ikisini string interpolasyonuyla birleştirdik.',sol:D`
String sure(int dk) {
  return '§{dk ~/ 60}s §{dk % 60}dk';
}`,cases:[["sure(135)",'2s 15dk'],["sure(60)",'1s 0dk'],["sure(5)",'0s 5dk']],sources:[S.operators,S.types]}),
 lesson('dt-baslangic','dt-string-interpolasyon','String ve interpolasyon','$ad, ${ifade} ve toStringAsFixed ile metin kur.',
  'Dart stringlerinin içine değer yerleştirmek için $ad yazarsın; ifade ise ${ifade} biçimindedir. Birleştirme (+) yerine interpolasyon daha okunaklıdır. Stringler değiştirilemez (immutable): her işlem yeni bir string üretir.\n\ndouble değerini belli sayıda ondalıkla yazmak için toStringAsFixed(n) kullanılır; yuvarlar ve metin döndürür.',
  ['İfadeyi string içine yerleştir','Ondalık sayıyı biçimle'],{
  example:D`
void main() {
  final ad = 'Ada';
  final puan = 91.456;
  print('§ad: §{puan.toStringAsFixed(1)}');
}`,sig:'String kart(String ad, double puan)',task:'“Ada: 90.5” biçiminde döndür: ad, iki nokta, boşluk ve tek ondalıklı puan.',hints:['puan.toStringAsFixed(1) metin döndürür.','İfadeler için ${...} gerekir.'],text:'toStringAsFixed yuvarlayıp tek ondalıkla yazar; interpolasyon metni kurar.',sol:D`
String kart(String ad, double puan) {
  return '§ad: §{puan.toStringAsFixed(1)}';
}`,cases:[["kart('Ada', 90.54)",'Ada: 90.5'],["kart('Can', 7)",'Can: 7.0'],["kart('Eda', 100)",'Eda: 100.0']],sources:[S.types,S.operators]}),
 lesson('dt-null','dt-null-safety','Null güvenliği','Nullable tür (String?) ve ?. operatörü.',
  'Dart’ta bir tür varsayılan olarak null olamaz: String ad = null derlenmez. Null kabul eden değişken için türün sonuna ? koyarsın: String? ad. Nullable bir değerin üyesine doğrudan erişemezsin; ?. null ise null döndürür, değilse üyeyi çağırır.\n\nBu sayede “null hatası” çalışma zamanında değil, derleme sırasında yakalanır.',
  ['String ve String? farkını bil','?. ile güvenli erişim kur'],{
  example:D`
void main() {
  String? ad;
  print(ad?.length);   // null
  ad = 'Ada';
  print(ad?.length);   // 3
}`,sig:'int uzunluk(String? s)',task:'s null değilse uzunluğunu, null ise 0 döndür.',hints:['s?.length int? verir.','?? ile varsayılan 0 ver.'],text:'?. null olabilen değerde güvenli erişim sağlar, ?? ile 0 yedek değeri verdik.',sol:D`
int uzunluk(String? s) {
  return s?.length ?? 0;
}`,cases:[["uzunluk('dart')",'4'],['uzunluk(null)','0'],["uzunluk('')",'0']],sources:[S.nullsafety]}),
 lesson('dt-null','dt-null-operatorleri','??, ??= ve ! operatörleri','Varsayılan değer ve null kontrolü.',
  '?? soldaki null ise sağdaki değeri verir: ad ?? "Misafir". ??= yalnızca değişken null ise atama yapar. ! (null assertion) “bu null değil” demektir; yanılırsan çalışma zamanında hata alırsın, bu yüzden son çare olarak kullan.\n\nZincirleme ?? kullanarak öncelik sırası kurabilirsin: ilk null olmayan değer kazanır.',
  ['?? ile varsayılan ver','Zincirleme ?? öncelik sırasını kur'],{
  example:D`
void main() {
  String? takma;
  print(takma ?? 'Misafir');
  takma ??= 'ada42';
  print(takma);
}`,sig:'String gorunenAd(String? ad, String? takmaAd)',task:'Önce takmaAd, yoksa ad, ikisi de yoksa “Misafir” döndür.',hints:['takmaAd ?? ad ?? ... biçiminde zincirle.','Son yedek ‘Misafir’ olsun.'],text:'?? soldan sağa ilk null olmayan değeri seçer.',sol:D`
String gorunenAd(String? ad, String? takmaAd) {
  return takmaAd ?? ad ?? 'Misafir';
}`,cases:[["gorunenAd('Ada', 'ada42')",'ada42'],["gorunenAd('Ada', null)",'Ada'],['gorunenAd(null, null)','Misafir']],sources:[S.nullsafety,S.operators]}),
 lesson('dt-null','dt-final-const-late','final, const ve late','Değişmez değişkenler ve geç ilklendirme.',
  'final bir değişkene yalnızca bir kez atanır; değeri çalışma zamanında belirlenebilir. const derleme zamanında bilinen sabittir ve const koleksiyonlar tamamen değişmezdir. late, ilk kullanıma kadar atamayı geciktirir ve sahte null kullanmanı engeller.\n\nİyi alışkanlık: değiştirmeyeceksen final yaz. Değişmezlik hataları azaltır.',
  ['final ve const farkını bil','Orijinal listeyi bozmadan kopya üret'],{
  example:D`
void main() {
  final simdi = DateTime.now();
  const pi2 = 3.14159 * 2;
  final liste = [1, 2];
  print(liste);
}`,sig:'List<int> kopyaEkle(List<int> liste, int x)',task:'Verilen listeyi değiştirmeden, sonuna x eklenmiş yeni bir liste döndür.',hints:['Spread operatörü ...liste var.','[...liste, x] yeni liste oluşturur.'],text:'Orijinal listeyi değiştirmek yerine yayarak (spread) yeni liste oluşturduk.',sol:D`
List<int> kopyaEkle(List<int> liste, int x) {
  return [...liste, x];
}`,cases:[['kopyaEkle([1, 2], 3)','[1, 2, 3]'],['kopyaEkle([], 1)','[1]'],['kopyaEkle(const [5], 6)','[5, 6]']],sources:[S.variables]}),
 lesson('dt-akis','dt-if-else','if/else ve koşul ifadeleri','Dallanma ve ?: üçlü operatörü.',
  'if / else if / else bloklarıyla akışı dallandırırsın. Koşul mutlaka bool olmalıdır; Dart’ta 0 veya boş string “false” sayılmaz. Kısa seçimler için koşul ? a : b kullanılır. Mantıksal işleçler &&, || ve ! şeklindedir.\n\nKoşullar yukarıdan aşağı değerlendirilir; ilk doğru olan dal çalışır. Bu yüzden önce en dar durumu yazarsın.',
  ['if/else if zinciri kur','Koşulların sırasına dikkat et'],{
  example:D`
void main() {
  final puan = 85;
  if (puan >= 90) {
    print('A');
  } else if (puan >= 80) {
    print('B');
  } else {
    print('C');
  }
}`,sig:'String harfNotu(int puan)',task:'90+ → A, 80+ → B, 70+ → C, 50+ → D, altı F döndür.',hints:['En yüksekten başla: puan >= 90.','else if zincirini kullan.'],text:'Koşullar sırayla denenir; ilk doğru dal döndürülür.',sol:D`
String harfNotu(int puan) {
  if (puan >= 90) return 'A';
  if (puan >= 80) return 'B';
  if (puan >= 70) return 'C';
  if (puan >= 50) return 'D';
  return 'F';
}`,cases:[['harfNotu(95)','A'],['harfNotu(85)','B'],['harfNotu(70)','C'],['harfNotu(50)','D'],['harfNotu(10)','F']],sources:[S.branches,S.operators]}),
 lesson('dt-akis','dt-donguler','Döngüler','for, for-in ve while ile tekrar.',
  'Klasik for (var i = 0; i < n; i++) sayaçlı tekrar içindir. Koleksiyonu gezmek için for (final x in liste) daha okunaklıdır. while koşul doğru olduğu sürece, do-while ise en az bir kez çalışır. break döngüyü bitirir, continue sıradaki adıma geçer.\n\nDöngüyü yazmadan önce sorunun “kaç kez” mi yoksa “ne zamana kadar” mı olduğunu düşün.',
  ['for ve for-in kullan','continue ile adım atla'],{
  example:D`
void main() {
  var toplam = 0;
  for (var i = 1; i <= 5; i++) {
    toplam += i;
  }
  print(toplam);
}`,sig:'int toplamCift(int n)',task:'1’den n’e kadar (n dahil) çift sayıların toplamını döndür.',hints:['i.isEven çift mi diye sorar.','toplamı bir değişkende biriktir.'],text:'1..n aralığında çift olanları toplayarak biriktirdik.',sol:D`
int toplamCift(int n) {
  var toplam = 0;
  for (var i = 1; i <= n; i++) {
    if (i.isEven) toplam += i;
  }
  return toplam;
}`,cases:[['toplamCift(10)','30'],['toplamCift(1)','0'],['toplamCift(0)','0'],['toplamCift(7)','12']],sources:[S.loops]}),
 lesson('dt-akis','dt-switch','switch ifadesi','Dart 3 switch expression ve | ile birleşik durumlar.',
  'Dart 3 ile switch bir ifade olarak değer üretebilir: final r = switch (x) { 1 => "bir", _ => "diğer" }. Her kol => ile bir değer verir; _ varsayılan durumdur. Birden fazla durumu | ile birleştirebilirsin. Switch ifadelerinde tüm olasılıklar kapsanmak zorundadır (exhaustive).\n\nEski tarz switch deyimi de vardır ama yeni ifade biçimi daha kısa ve güvenlidir.',
  ['switch expression yaz','| ile durumları birleştir'],{
  example:D`
String ad(int n) => switch (n) {
  1 => 'bir',
  2 => 'iki',
  _ => 'çok',
};`,sig:'String gunTipi(int gun)',task:'1–5 için “hafta içi”, 6 veya 7 için “hafta sonu”, diğerleri için “geçersiz” döndür.',hints:['1 || 2 yerine 1 | 2 | 3 yazılır.','_ ile geri kalan durumları yakala.'],text:'Switch ifadesi tek bir değer döndürür; _ tüm geri kalanı kapsar.',sol:D`
String gunTipi(int gun) {
  return switch (gun) {
    1 || 2 || 3 || 4 || 5 => 'hafta içi',
    6 || 7 => 'hafta sonu',
    _ => 'geçersiz',
  };
}`,cases:[['gunTipi(1)','hafta içi'],['gunTipi(5)','hafta içi'],['gunTipi(6)','hafta sonu'],['gunTipi(7)','hafta sonu'],['gunTipi(0)','geçersiz']],sources:[S.branches,S.patterns]}),
 lesson('dt-fonksiyon','dt-fonksiyonlar','Fonksiyonlar ve dönüş değeri','Parametre, return ve => kısa gövde.',
  'Fonksiyon türü, adı, parametreleri ve gövdesiyle tanımlanır: int topla(int a, int b) { return a + b; }. Tek ifadelik gövde => ile kısaltılır: int topla(int a, int b) => a + b. Fonksiyonlar birinci sınıf değerlerdir; değişkene atanır, parametre olarak geçirilir.\n\nBoş liste gibi sınır durumlarını fonksiyonun başında ele almak iyi bir alışkanlıktır.',
  ['Parametre ve return kullan','Boş girdiyi güvenle ele al'],{
  example:D`
int topla(int a, int b) => a + b;

void main() {
  print(topla(2, 3));
}`,sig:'double ortalama(List<int> sayilar)',task:'Listenin ortalamasını döndür. Liste boşsa 0.0 döndür.',hints:['sayilar.isEmpty ile kontrol et.','Toplamı length’e böl; / double verir.'],text:'Boş listeyi başta yakaladık, sonra toplamı eleman sayısına böldük.',sol:D`
double ortalama(List<int> sayilar) {
  if (sayilar.isEmpty) return 0.0;
  var toplam = 0;
  for (final s in sayilar) {
    toplam += s;
  }
  return toplam / sayilar.length;
}`,cases:[['ortalama([1, 2, 3, 4])','2.5'],['ortalama([])','0.0'],['ortalama([5])','5.0']],sources:[S.functions]}),
 lesson('dt-fonksiyon','dt-adlandirilmis-parametre','Adlandırılmış ve opsiyonel parametreler','{ } ve [ ] ile esnek imzalar.',
  'Süslü parantez içindeki parametreler adlandırılmıştır: f(genislik: 6). Varsayılan değer verebilirsin (int genislik = 0) ya da required işaretleyebilirsin. Köşeli parantez ise konuma bağlı opsiyonel parametreleri tanımlar. Adlandırılmış parametreler çağrıyı kendi kendini belgeleyen hâle getirir.\n\nFlutter’da widget oluştururken adlandırılmış parametreleri her yerde göreceksin.',
  ['Adlandırılmış parametre tanımla','Varsayılan değer ver'],{
  example:D`
String selam(String ad, {String onEk = 'Merhaba'}) => '§onEk, §ad';

void main() {
  print(selam('Ada'));
  print(selam('Ada', onEk: 'Selam'));
}`,sig:"String bicimle(String metin, {int genislik = 0, bool buyuk = false})",task:'buyuk true ise metni büyük harfe çevir; sonra soldan * ile genislik uzunluğuna tamamla.',hints:['metin.toUpperCase() büyük harf yapar.','padLeft(genislik, "*") soldan doldurur.'],text:'Önce biçim (büyük harf) uygulandı, sonra padLeft ile doldurma yapıldı.',sol:D`
String bicimle(String metin, {int genislik = 0, bool buyuk = false}) {
  final m = buyuk ? metin.toUpperCase() : metin;
  return m.padLeft(genislik, '*');
}`,cases:[["bicimle('dart')",'dart'],["bicimle('dart', genislik: 6)",'**dart'],["bicimle('dart', buyuk: true, genislik: 6)",'**DART']],sources:[S.functions]}),
 lesson('dt-fonksiyon','dt-closure','Closure ve fonksiyon türleri','Fonksiyon döndüren fonksiyonlar.',
  'Fonksiyonlar değer olduğu için başka fonksiyondan döndürülebilir. İç fonksiyon, dışındaki değişkenleri “yakalar” (closure) ve dış fonksiyon bittikten sonra bile kullanır. Tür yazımı: int Function(int). Anonim fonksiyon (x) => x * 2 gibi yazılır.\n\nListe işlemlerinde (map, where) ve olay işleyicilerinde sürekli closure kullanacaksın.',
  ['Fonksiyon döndür','Closure ile değer yakala'],{
  example:D`
int Function(int) toplayici(int a) => (b) => a + b;

void main() {
  final ekle5 = toplayici(5);
  print(ekle5(3)); // 8
}`,sig:'int Function(int) carpanUret(int k)',task:'Verilen k ile çarpan bir fonksiyon döndür. carpanUret(3)(5) → 15.',hints:['Döndürülecek şey (x) => x * k olabilir.','k closure tarafından yakalanır.'],text:'Döndürdüğümüz fonksiyon k değerini yakalar ve her çağrıda kullanır.',sol:D`
int Function(int) carpanUret(int k) {
  return (x) => x * k;
}`,cases:[['carpanUret(3)(5)','15'],['carpanUret(0)(9)','0'],['carpanUret(-2)(4)','-8']],sources:[S.functions]}),
]

const L2=[
 lesson('dt-koleksiyon','dt-liste-where-map','Liste, where ve map','Koleksiyonları zincirleme dönüştür.',
  'List sıralı bir koleksiyondur. where() koşulu sağlayanları süzer, map() her elemanı dönüştürür. İkisi de tembel bir Iterable döndürür; sonucu List yapmak için toList() çağırılır. Zincirleme yazım okunaklıdır: liste.where(...).map(...).toList().\n\nFlutter’da ListView içeriğini böyle üretirsin.',
  ['where ile süz','map ile dönüştür','toList ile listeye çevir'],{
  example:D`
void main() {
  final sayilar = [1, 2, 3, 4, 5];
  final sonuc = sayilar.where((x) => x > 2).map((x) => x * 10).toList();
  print(sonuc); // [30, 40, 50]
}`,sig:'List<int> ciftleriKarele(List<int> s)',task:'Listedeki çift sayıların karelerini, sırayı bozmadan liste olarak döndür.',hints:['isEven çift kontrolü yapar.','where, sonra map, en sonda toList().'],text:'Önce çiftleri süzdük, sonra her birinin karesini aldık ve listeye çevirdik.',sol:D`
List<int> ciftleriKarele(List<int> s) {
  return s.where((x) => x.isEven).map((x) => x * x).toList();
}`,cases:[['ciftleriKarele([1, 2, 3, 4])','[4, 16]'],['ciftleriKarele([])','[]'],['ciftleriKarele([3, 5])','[]']],sources:[S.collections]}),
 lesson('dt-koleksiyon','dt-map-koleksiyonu','Map ile sayma','Anahtar-değer çiftleri.',
  'Map<K, V> anahtarlardan değerlere bir eşlemedir. m[anahtar] olmayan anahtar için null verir; bu yüzden sayaçlarda (m[k] ?? 0) + 1 kalıbı kullanılır. Map’in toString çıktısı {a: 2, b: 1} biçimindedir.',
  ['Map oluştur ve güncelle','Olmayan anahtarı ?? ile ele al'],{
  example:D`
void main() {
  final yas = <String, int>{'Ada': 30, 'Can': 25};
  yas['Ece'] = 41;
  print(yas['Ada']);   // 30
  print(yas['Yok']);   // null
}`,sig:'Map<String, int> kelimeSay(List<String> kelimeler)',task:'Her kelimenin listede kaç kez geçtiğini Map olarak döndür. İlk görülme sırası korunur.',hints:['Boş bir <String, int>{} ile başla.','m[k] = (m[k] ?? 0) + 1'],text:'Her kelime için mevcut sayıyı (yoksa 0) bir artırdık.',sol:D`
Map<String, int> kelimeSay(List<String> kelimeler) {
  final m = <String, int>{};
  for (final k in kelimeler) {
    m[k] = (m[k] ?? 0) + 1;
  }
  return m;
}`,cases:[["kelimeSay(['a', 'b', 'a'])",'{a: 2, b: 1}'],['kelimeSay([])','{}'],["kelimeSay(['x', 'x', 'x'])",'{x: 3}']],sources:[S.collections]}),
 lesson('dt-koleksiyon','dt-set-koleksiyonu','Set ile tekrarsızlaştırma','Aynı değeri bir kez tutan koleksiyon.',
  'Set aynı elemanı yalnızca bir kez tutar. Bir listeyi toSet() ile Set’e çevirip toList() ile geri döndürmek tekrarları atar. Varsayılan Set ekleme sırasını korur.',
  ['Set kullan','Tekrarları ele'],{
  example:D`
void main() {
  final s = {1, 2, 2, 3};
  print(s);          // {1, 2, 3}
  print(s.contains(2)); // true
}`,sig:'List<int> tekrarsiz(List<int> s)',task:'Tekrar eden sayıları ele; ilk görülme sırası korunsun.',hints:['toSet() ve toList() zinciri yeterli.'],text:'Set yinelenenleri düşürür; ekleme sırası korunduğu için sonuç ilk görülme sırasındadır.',sol:D`
List<int> tekrarsiz(List<int> s) {
  return s.toSet().toList();
}`,cases:[['tekrarsiz([3, 1, 3, 2, 1])','[3, 1, 2]'],['tekrarsiz([])','[]'],['tekrarsiz([7, 7])','[7]']],sources:[S.collections]}),
 lesson('dt-koleksiyon','dt-koleksiyon-if-for','Collection if, for ve spread','Liste literalinin içinde mantık.',
  'Dart liste literallerinin içinde if, for ve ... (spread) kullanılabilir. if koşullu eleman ekler, ...liste başka bir listeyi içeri açar. Bu özellik Flutter’ın bildirimsel arayüz yazımının temelidir: children: [Baslik(), if (giris) Profil()].',
  ['Koşullu eleman ekle','Spread ile birleştir'],{
  example:D`
void main() {
  final ekstra = ['C', 'D'];
  final liste = ['A', if (true) 'B', ...ekstra];
  print(liste); // [A, B, C, D]
}`,sig:'List<String> menu(bool admin, List<String> ekstra)',task:'Menü “Ana Sayfa” ile başlasın; admin ise ardından “Yönetim” gelsin; sonra ekstra öğeler eklensin.',hints:['Liste literalinde if (admin) "Yönetim" kullan.','...ekstra ile ekle.'],text:'Tek bir liste literalinde koşul ve spread bir araya geldi.',sol:D`
List<String> menu(bool admin, List<String> ekstra) {
  return ['Ana Sayfa', if (admin) 'Yönetim', ...ekstra];
}`,cases:[["menu(true, ['Ayarlar'])",'[Ana Sayfa, Yönetim, Ayarlar]'],['menu(false, [])','[Ana Sayfa]'],["menu(false, ['A', 'B'])",'[Ana Sayfa, A, B]']],sources:[S.collections]}),
 lesson('dt-koleksiyon','dt-siralama','Sıralama ve karşılaştırma','sort ve compareTo.',
  'sort() listeyi yerinde sıralar; özel sıra için karşılaştırma fonksiyonu verilir: (a, b) => a.length.compareTo(b.length). Orijinal listeyi bozmak istemiyorsan önce kopyala: [...liste].',
  ['Özel sıralama yaz','Orijinali koru'],{
  example:D`
void main() {
  final l = [3, 1, 2];
  l.sort((a, b) => b.compareTo(a));
  print(l); // [3, 2, 1]
}`,sig:'List<String> uzunlugaGoreSirala(List<String> k)',task:'Metinleri uzunluğa göre artan sırala (uzunluklar farklı). Orijinal liste değişmesin.',hints:['Önce [...k] ile kopyala.','compareTo ile uzunlukları karşılaştır.'],text:'Kopya üzerinde uzunluğa göre sıralama yaptık; orijinal liste olduğu gibi kaldı.',sol:D`
List<String> uzunlugaGoreSirala(List<String> k) {
  final c = [...k];
  c.sort((a, b) => a.length.compareTo(b.length));
  return c;
}`,cases:[["uzunlugaGoreSirala(['kedi', 'at', 'aslan', 'fil'])",'[at, fil, kedi, aslan]'],['uzunlugaGoreSirala([])','[]'],["uzunlugaGoreSirala(['abc', 'a'])",'[a, abc]']],sources:[S.collections]}),

 lesson('dt-sinif','dt-sinif-temel','İlk sınıfın: alanlar ve getter','class, final alan, kısa yapıcı.',
  'Sınıf, veriyi ve davranışı bir araya getirir. final alanlar yapıcıdan sonra değişmez. Yapıcıda this.ad yazımı alanı doğrudan doldurur. get ile hesaplanan bir özellik tanımlanır; çağrılırken parantez kullanılmaz: urun.toplam.',
  ['Sınıf tanımla','Kısa yapıcı yaz','Getter yaz'],{
  example:D`
class Kisi {
  final String ad;
  final int yas;
  Kisi(this.ad, this.yas);
  bool get yetiskin => yas >= 18;
}

void main() {
  print(Kisi('Ada', 20).yetiskin); // true
}`,starter:D`
class Urun {
  // ad, fiyat ve adet alanlarını, yapıcıyı ve toplam getter’ını yaz
}`,sig:'class Urun',task:'Urun sınıfı: String ad, int fiyat, int adet; sıralı yapıcı; toplam getter’ı fiyat * adet döndürsün. Urun("kalem", 5, 3).toplam → 15.',hints:['Urun(this.ad, this.fiyat, this.adet);','int get toplam => fiyat * adet;'],text:'Alanlar final, yapıcı this. ile dolduruyor, toplam hesaplanan bir getter.',sol:D`
class Urun {
  final String ad;
  final int fiyat;
  final int adet;
  Urun(this.ad, this.fiyat, this.adet);
  int get toplam => fiyat * adet;
}`,cases:[["Urun('kalem', 5, 3).toplam",'15'],["Urun('defter', 12, 0).toplam",'0'],["Urun('silgi', 2, 7).ad",'silgi']],sources:[S.classes]}),
 lesson('dt-sinif','dt-yapicilar','Adlandırılmış yapıcılar ve toString','Birden çok yoldan nesne üret.',
  'Bir sınıfın birden çok yapıcısı olabilir: Nokta.orijin() gibi adlandırılmış yapıcılar. İki noktadan sonra gelen initializer list, gövdeden önce alanları doldurur. toString() geçersiz kılınırsa print ve $ interpolasyonu nesneyi okunaklı gösterir.',
  ['Adlandırılmış yapıcı yaz','Initializer list kullan','toString’i geçersiz kıl'],{
  example:D`
class Daire {
  final double r;
  Daire(this.r);
  Daire.birim() : r = 1;
  @override
  String toString() => 'Daire(§r)';
}

void main() => print(Daire.birim()); // Daire(1.0)`,starter:D`
class Nokta {
  // x, y; Nokta(x, y); Nokta.orijin(); Nokta.listeden(List<int>);
  // toString() => "(x, y)"; topla(Nokta) yeni Nokta döndürür
}`,sig:'class Nokta',task:'Nokta sınıfı: sıralı yapıcı, Nokta.orijin() (0, 0), Nokta.listeden([x, y]), toString "(x, y)" döndürsün ve topla(Nokta o) iki noktayı toplayan yeni nokta versin.',hints:['Nokta.orijin() : x = 0, y = 0;','toString() geçersiz kılınırken @override yaz.'],text:'Üç farklı yoldan nesne üretiliyor; toString çıktıyı biçimlendiriyor.',sol:D`
class Nokta {
  final int x;
  final int y;
  Nokta(this.x, this.y);
  Nokta.orijin() : x = 0, y = 0;
  Nokta.listeden(List<int> l) : x = l[0], y = l[1];
  Nokta topla(Nokta o) => Nokta(x + o.x, y + o.y);
  @override
  String toString() => '($x, $y)';
}`,cases:[['Nokta.orijin()','(0, 0)'],['Nokta.listeden([3, 4]).topla(Nokta(1, 1))','(4, 5)'],['Nokta(2, 3)','(2, 3)']],sources:[S.constructors]}),
 lesson('dt-sinif','dt-getter-setter','Getter, setter ve gizlilik','_ ile kitaplık-özel üyeler.',
  'Dart’ta public/private anahtar kelimesi yoktur; adı _ ile başlayan üye aynı kitaplık (dosya) dışından görünmez. Dışarıya kontrollü erişim için get/set çifti yazılır; set içinde doğrulama yapılabilir. Cascade (..) aynı nesne üzerinde art arda işlem yapmayı sağlar.',
  ['Özel alan tanımla','Doğrulamalı setter yaz','Cascade kullan'],{
  example:D`
class Hesap {
  int _bakiye = 0;
  int get bakiye => _bakiye;
  set bakiye(int v) {
    if (v < 0) throw ArgumentError('negatif olamaz');
    _bakiye = v;
  }
}`,starter:D`
class Sayac {
  // _deger alanı, deger getter/setter’ı, artir() ve azalt()
}`,sig:'class Sayac',task:'Sayac: özel _deger (başlangıç 0); deger getter; setter negatifte ArgumentError atsın; artir() ve azalt() this döndürsün; azalt() değer 0 iken StateError atsın.',hints:['artir() içinde _deger++; return this;','Setter: if (v < 0) throw ArgumentError(...)'],text:'Alan _deger özel; deger getter/setter doğrulayarak erişim sağlıyor, artir/azalt this döndürerek zincirleme mümkün kılıyor.',sol:D`
class Sayac {
  int _deger = 0;
  int get deger => _deger;
  set deger(int v) {
    if (v < 0) throw ArgumentError('negatif olamaz');
    _deger = v;
  }
  Sayac artir() {
    _deger++;
    return this;
  }
  Sayac azalt() {
    if (_deger == 0) throw StateError('sıfırın altına inemez');
    _deger--;
    return this;
  }
}`,cases:[['(Sayac()..artir()..artir()).deger','2'],['(Sayac()..artir()..azalt()).deger','0'],['(Sayac()..azalt()).deger','StateError',true],['(Sayac()..deger = 5).deger','5'],['(Sayac()..deger = -1).deger','ArgumentError',true]],sources:[S.classes]}),

 lesson('dt-kalitim','dt-soyut-sinif','Soyut sınıf ve kalıtım','abstract, extends, super.',
  'Soyut sınıf (abstract) doğrudan örneklenemez; alt sınıfların dolduracağı sözleşmeyi tanımlar. extends ile kalıtım alınır, super(...) ile üst yapıcı çağrılır. Kare, bir Dikdörtgen’in özel hâli olarak modellenebilir.',
  ['abstract sınıf yaz','extends ile alt sınıf üret','super ile üst yapıcıyı çağır'],{
  example:D`
abstract class Hayvan {
  String ses();
}
class Kedi extends Hayvan {
  @override
  String ses() => 'miyav';
}`,starter:D`
abstract class Sekil {
  // double alan();
}
// Dikdortgen(en, boy) ve Kare(kenar) sınıflarını yaz`,sig:'abstract class Sekil',task:'Sekil soyut sınıfı alan() tanımlasın; Dikdortgen(double en, double boy) ve onun alt sınıfı Kare(double k) alan() değerini double olarak döndürsün.',hints:['Kare(double k) : super(k, k);','alan() => en * boy'],text:'Sekil sözleşmeyi verir; Dikdortgen uygular; Kare, Dikdortgen’i super(k, k) ile yeniden kullanır.',sol:D`
abstract class Sekil {
  double alan();
}

class Dikdortgen extends Sekil {
  final double en;
  final double boy;
  Dikdortgen(this.en, this.boy);
  @override
  double alan() => en * boy;
}

class Kare extends Dikdortgen {
  Kare(double k) : super(k, k);
}`,cases:[['Dikdortgen(3, 4).alan()','12.0'],['Kare(5).alan()','25.0'],['[Dikdortgen(2, 3), Kare(2)].map((s) => s.alan()).toList()','[6.0, 4.0]']],sources:[S.extend]}),
 lesson('dt-kalitim','dt-mixin','Mixin ile davranış paylaşımı','with ile yeniden kullanım.',
  'Mixin, sınıf hiyerarşisine bağlı olmadan birden çok sınıfa davranış eklemenin yoludur. mixin anahtar kelimesiyle tanımlanır, with ile kullanılır. Loglama, önbellek gibi çapraz özellikler için uygundur.',
  ['mixin tanımla','with ile sınıfa ekle'],{
  example:D`
mixin Yuzebilen {
  void yuz() => print('yüzüyor');
}
class Ordek with Yuzebilen {}

void main() => Ordek().yuz();`,starter:D`
mixin Loglayici {
  // kayitlar listesi ve logla(String) metodu
}
// Loglayici kullanan Servis sınıfını yaz`,sig:'mixin Loglayici',task:'Loglayici mixini kayitlar (List<String>) tutsun; logla(m) "[LOG] m" ekler. Servis sınıfı Loglayici ile gelsin; calistir(String isim) önce "basladi: isim" logla, sonra "tamam: isim" döndürsün.',hints:['final List<String> kayitlar = [];','calistir içinde logla("basladi: $isim") çağır.'],text:'Servis, log davranışını mixin’den aldı; kalıtım zincirine gerek kalmadı.',sol:D`
mixin Loglayici {
  final List<String> kayitlar = [];
  void logla(String m) {
    kayitlar.add('[LOG] $m');
  }
}

class Servis with Loglayici {
  String calistir(String isim) {
    logla('basladi: $isim');
    return 'tamam: $isim';
  }
}`,cases:[["Servis().calistir('yedekle')",'tamam: yedekle'],["(Servis()..calistir('yedekle')).kayitlar",'[[LOG] basladi: yedekle]'],['Servis().kayitlar.length','0']],sources:[S.mixins]}),
 lesson('dt-kalitim','dt-extension','Extension metotları','Var olan türe yeni yetenek.',
  'extension, sahibi olmadığın bir türe (String, int, List) yeni metot veya getter ekler. Orijinal sınıfı değiştirmez; yalnızca extension’ın göründüğü kapsamda kullanılabilir.',
  ['extension tanımla','Getter ekle'],{
  example:D`
extension IntEk on int {
  bool get ciftMi => this % 2 == 0;
}

void main() => print(4.ciftMi); // true`,starter:D`
extension StringEk on String {
  // basHarfBuyuk getter’ı ve palindrom getter’ı
}`,sig:'extension StringEk on String',task:'basHarfBuyuk: ilk harfi büyük yapar (boşsa kendisi). palindrom: büyük/küçük harf farkı olmadan tersiyle aynı mı.',hints:['this[0].toUpperCase() + substring(1)','split("").reversed.join() ile ters çevir.'],text:'İki getter, String türüne dışarıdan eklendi.',sol:D`
extension StringEk on String {
  String get basHarfBuyuk =>
      isEmpty ? this : this[0].toUpperCase() + substring(1);
  bool get palindrom {
    final t = toLowerCase();
    return t == t.split('').reversed.join();
  }
}`,cases:[["'dart'.basHarfBuyuk",'Dart'],["'a'.basHarfBuyuk",'A'],["'Radar'.palindrom",'true'],["'dart'.palindrom",'false']],sources:[S.extensions]}),
]

const L3=[
 lesson('dt-modern','dt-records','Record ile birden çok değer döndür','Küçük, adsız veri paketleri.',
  'Record, birden çok değeri tek bir değerde toplayan hafif bir türdür: (1, 5) veya (ad: "Ada", yas: 30). Fonksiyonlar birden çok sonuç döndürmek için record kullanabilir. Konumlu alanlara $1, $2 ile; adlandırılmış alanlara adla erişilir. Record’lar değer eşitliğine sahiptir ve toString çıktısı (1, 5) biçimindedir.',
  ['Record oluştur','Record döndür','Record alanlarına eriş'],{
  example:D`
(int, int) bol(int a, int b) => (a ~/ b, a % b);

void main() {
  final r = bol(17, 5);
  print(r.$1); // 3
  print(r.$2); // 2
}`,sig:'(int, int) minMax(List<int> l)',task:'Boş olmayan listenin en küçük ve en büyük değerini (en küçük, en büyük) record olarak döndür.',hints:['İlk elemanla başla.','return (en, bu); yaz.'],text:'Tek geçişte hem en küçük hem en büyük bulundu ve record olarak döndürüldü.',sol:D`
(int, int) minMax(List<int> l) {
  var en = l.first;
  var bu = l.first;
  for (final x in l) {
    if (x < en) en = x;
    if (x > bu) bu = x;
  }
  return (en, bu);
}`,cases:[['minMax([3, 1, 5, 2])','(1, 5)'],['minMax([7])','(7, 7)'],['minMax([-2, -9, 4])','(-9, 4)']],sources:[S.records]}),
 lesson('dt-modern','dt-pattern-matching','Pattern matching ve switch ifadesi','Yapıyı eşleştir ve değer üret.',
  'Dart 3’te switch bir ifade olarak değer üretebilir: switch (x) { 1 => "bir", _ => "başka" }. Desenler (pattern) Map, List ve record yapısını doğrudan eşleştirip içindeki değerleri değişkenlere bağlar: {"tip": "kare", "kenar": int k}. _ her şeyi yakalayan varsayılan koldur.',
  ['switch ifadesi yaz','Map deseni kullan','Değerleri desenle ayıkla'],{
  example:D`
String tanimla(Object? x) => switch (x) {
      int n when n < 0 => 'negatif',
      int() => 'tam sayı',
      String s => 'metin: §s',
      _ => 'bilinmiyor',
    };`,sig:'String ozet(Map<String, Object?> m)',task:'tip "kare" ve kenar int ise "kare: <alan>"; tip "dikdortgen", en ve boy int ise "dikdortgen: <alan>"; diğer her şey için "bilinmiyor" döndür.',hints:['Map deseni: {"tip": "kare", "kenar": int k}','Son kola _ => ... ekle.'],text:'Map desenleri hem anahtar/tür koşulunu denetler hem de değerleri k, e, b değişkenlerine bağlar.',sol:D`
String ozet(Map<String, Object?> m) {
  return switch (m) {
    {'tip': 'kare', 'kenar': int k} => 'kare: §{k * k}',
    {'tip': 'dikdortgen', 'en': int e, 'boy': int b} => 'dikdortgen: §{e * b}',
    _ => 'bilinmiyor',
  };
}`,cases:[["ozet({'tip': 'kare', 'kenar': 3})",'kare: 9'],["ozet({'tip': 'dikdortgen', 'en': 2, 'boy': 5})",'dikdortgen: 10'],["ozet({'tip': 'daire'})",'bilinmiyor'],["ozet({'tip': 'kare', 'kenar': 'x'})",'bilinmiyor']],sources:[S.patterns]}),
 lesson('dt-modern','dt-sealed-sinif','Sealed sınıf ve kapsamlı switch','Derleyici tüm durumları denetlesin.',
  'sealed sınıf, alt türleri aynı kitaplıkta tanımlanan kapalı bir hiyerarşi kurar. Derleyici bir switch’in tüm alt türleri kapsayıp kapsamadığını denetler; yeni bir alt tür eklediğinde unutulan yerleri hata olarak gösterir. Sonuç/hata modellemek için çok kullanılır.',
  ['sealed hiyerarşi kur','Kapsamlı switch yaz'],{
  example:D`
sealed class Sekil {}
class Daire extends Sekil {}
class Kare extends Sekil {}

String ad(Sekil s) => switch (s) {
      Daire() => 'daire',
      Kare() => 'kare',
    };`,starter:D`
sealed class Sonuc {}

class Basari extends Sonuc {
  final int deger;
  Basari(this.deger);
}

class Hata extends Sonuc {
  final String mesaj;
  Hata(this.mesaj);
}

String goster(Sonuc s) {
  // Basari ise "ok: <deger>", Hata ise "hata: <mesaj>"
  throw UnimplementedError();
}`,sig:'String goster(Sonuc s)',task:'Verilen Sonuc için Basari ise "ok: <deger>", Hata ise "hata: <mesaj>" döndüren kapsamlı bir switch ifadesi yaz.',hints:['Basari(deger: var d) => ... deseni de kullanılabilir.','İki alt türü de kapsa; _ gerekmez.'],text:'switch, sealed hiyerarşinin tüm alt türlerini kapsadığı için varsayılan kol gerekmedi.',sol:D`
sealed class Sonuc {}

class Basari extends Sonuc {
  final int deger;
  Basari(this.deger);
}

class Hata extends Sonuc {
  final String mesaj;
  Hata(this.mesaj);
}

String goster(Sonuc s) {
  return switch (s) {
    Basari(deger: final d) => 'ok: §d',
    Hata(mesaj: final m) => 'hata: §m',
  };
}`,cases:[['goster(Basari(5))','ok: 5'],["goster(Hata('disk dolu'))",'hata: disk dolu'],['goster(Basari(0))','ok: 0']],sources:[S.modifiers]}),
 lesson('dt-modern','dt-enum','Gelişmiş enum','Alan ve metot taşıyan sabit kümeler.',
  'enum sabit bir değerler kümesidir. Gelişmiş enum alan, const yapıcı ve metot taşıyabilir. values tüm değerleri liste olarak verir; name değerin adını döndürür. Bilet türü, durum ya da rol gibi sınırlı seçenekler için idealdir.',
  ['enum tanımla','Alan ve metot ekle','values ve name kullan'],{
  example:D`
enum Renk {
  kirmizi('#f00'),
  mavi('#00f');

  final String hex;
  const Renk(this.hex);
}

void main() => print(Renk.mavi.hex);`,starter:D`
enum Bilet {
  // tam(100), ogrenci(50), cocuk(25) ve toplam(int adet)
}`,sig:'enum Bilet',task:'Bilet enum’u: tam (100), ogrenci (50), cocuk (25). fiyat alanı ve toplam(int adet) metodu fiyat * adet döndürsün.',hints:['final int fiyat; const Bilet(this.fiyat);','Değerlerin sonunda ; koy.'],text:'Her enum değeri kendi fiyatını taşıyor; toplam metodu bu alandan hesap yapıyor.',sol:D`
enum Bilet {
  tam(100),
  ogrenci(50),
  cocuk(25);

  final int fiyat;
  const Bilet(this.fiyat);

  int toplam(int adet) => fiyat * adet;
}`,cases:[['Bilet.ogrenci.toplam(3)','150'],['Bilet.values.length','3'],['Bilet.tam.name','tam'],['Bilet.cocuk.toplam(0)','0']],sources:[S.enums]}),

 lesson('dt-generics','dt-generic-sinif','Generic sınıf','Türden bağımsız kutu.',
  'Generics, aynı kodu farklı türlerle güvenle kullanmanı sağlar: List<int>, Map<String, int>. Kendi sınıfına tür parametresi eklersin: class Kutu<T>. Metoda da ayrı tür parametresi verilebilir: Kutu<R> donustur<R>(R Function(T) f).',
  ['Tür parametreli sınıf yaz','Generic metot yaz','Fonksiyonu parametre olarak al'],{
  example:D`
class Cift<A, B> {
  final A sol;
  final B sag;
  Cift(this.sol, this.sag);
}

void main() {
  final c = Cift('a', 1);
  print(c.sol);
}`,starter:D`
class Kutu<T> {
  // deger alanı, yapıcı, donustur<R> ve toString => "Kutu(deger)"
}`,sig:'class Kutu<T>',task:'Kutu<T>: final T deger; Kutu(this.deger); Kutu<R> donustur<R>(R Function(T) f) yeni kutuya f(deger) koysun; toString "Kutu(<deger>)".',hints:['return Kutu<R>(f(deger));','toString() => "Kutu($deger)"'],text:'Kutu hangi türü taşıdığını bilmeden çalışır; donustur türü değiştirerek yeni kutu üretir.',sol:D`
class Kutu<T> {
  final T deger;
  Kutu(this.deger);
  Kutu<R> donustur<R>(R Function(T) f) => Kutu<R>(f(deger));
  @override
  String toString() => 'Kutu(§deger)';
}`,cases:[['Kutu(3).donustur((x) => x * 2)','Kutu(6)'],["Kutu('dart').donustur((s) => s.length).deger",'4'],["Kutu('a')",'Kutu(a)']],sources:[S.generics]}),
 lesson('dt-generics','dt-generic-sinirlama','Tür sınırlaması ve Comparable','extends ile tür kısıtla.',
  'Tür parametresini extends ile kısıtlayabilirsin: T extends Comparable<T>, "T türü karşılaştırılabilir olmalı" demektir. Böylece int, double, String gibi türlerde compareTo çağırabilirsin. Boş listede en büyük yoktur; bu durumu StateError ile bildirmek yaygındır.',
  ['Tür sınırlaması koy','compareTo ile karşılaştır','Geçersiz durumda StateError at'],{
  example:D`
T ilk<T>(List<T> l) => l.first;

void main() {
  print(ilk([4, 5]));
}`,sig:'T enBuyuk<T extends Comparable<T>>(List<T> l)',task:'Listenin en büyük elemanını döndür. Liste boşsa StateError at.',hints:['Boşsa throw StateError("boş liste").','compareTo > 0 ise büyüktür.'],text:'Sınırlama sayesinde her T için compareTo çağrılabiliyor.',sol:D`
T enBuyuk<T extends Comparable<T>>(List<T> l) {
  if (l.isEmpty) throw StateError('boş liste');
  var en = l.first;
  for (final x in l) {
    if (x.compareTo(en) > 0) en = x;
  }
  return en;
}`,cases:[['enBuyuk([3, 9, 2])','9'],["enBuyuk(['a', 'c', 'b'])",'c'],['enBuyuk(<int>[])','StateError',true]],sources:[S.generics]}),

 lesson('dt-hata','dt-try-catch','try, catch ve FormatException','Hatayı yakala ve güvenli varsayılan ver.',
  'Hatalar istisna (exception) olarak fırlatılır. try içindeki kod hata verirse catch bloğu çalışır. on FormatException catch (e) belirli bir türü yakalar. finally her durumda çalışır. int.parse geçersiz metinde FormatException fırlatır; int.tryParse ise null döndürür.',
  ['try/catch/finally yaz','Belirli bir istisna türünü yakala'],{
  example:D`
void main() {
  try {
    print(int.parse('abc'));
  } on FormatException catch (e) {
    print('geçersiz: §{e.message}');
  } finally {
    print('bitti');
  }
}`,sig:'int guvenliInt(String s, {int varsayilan = -1})',task:'Metni int’e çevir; FormatException olursa varsayilan değerini döndür. int.parse kullan ve hatayı yakala.',hints:['try { return int.parse(s); } on FormatException { return varsayilan; }'],text:'Geçersiz metinde program çökmek yerine varsayılan değere dönüyor.',sol:D`
int guvenliInt(String s, {int varsayilan = -1}) {
  try {
    return int.parse(s);
  } on FormatException {
    return varsayilan;
  }
}`,cases:[["guvenliInt('42')",'42'],["guvenliInt('x')",'-1'],["guvenliInt('x', varsayilan: 0)",'0'],["guvenliInt('')",'-1']],sources:[S.errors]}),
 lesson('dt-hata','dt-ozel-istisna','Özel istisna sınıfı','Kendi hata türünü tanımla.',
  'Anlamlı hatalar için Exception’ı uygulayan kendi sınıfını yazabilirsin. Hata türü adı, çağıranın neyi yakalayacağını belirler. Geçersiz argümanda ArgumentError, bozuk durumda StateError, alana özgü hatada kendi sınıfın kullanılır.',
  ['Exception implement et','throw ile fırlat','Doğru hata türünü seç'],{
  example:D`
class DosyaYok implements Exception {
  final String yol;
  DosyaYok(this.yol);
}

void ac(String yol) => throw DosyaYok(yol);`,starter:D`
class YetersizBakiye implements Exception {
  // kalan ve istenen alanları
}

class Hesap {
  // bakiye, cek(int tutar)
}`,sig:'class Hesap',task:'YetersizBakiye istisnası (final int bakiye, int istenen). Hesap(this.bakiye); cek(int tutar): tutar ≤ 0 ise ArgumentError; bakiye yetmezse YetersizBakiye; yoksa bakiyeden düşüp yeni bakiyeyi döndür.',hints:['ArgumentError.value ya da ArgumentError("...") kullan.','bakiye alanı final olmamalı.'],text:'Üç farklı durum üç farklı hata türüyle ayrıştırıldı.',sol:D`
class YetersizBakiye implements Exception {
  final int bakiye;
  final int istenen;
  YetersizBakiye(this.bakiye, this.istenen);
}

class Hesap {
  int bakiye;
  Hesap(this.bakiye);

  int cek(int tutar) {
    if (tutar <= 0) throw ArgumentError('tutar pozitif olmalı');
    if (tutar > bakiye) throw YetersizBakiye(bakiye, tutar);
    bakiye -= tutar;
    return bakiye;
  }
}`,cases:[['Hesap(100).cek(30)','70'],['Hesap(100).cek(100)','0'],['Hesap(10).cek(50)','YetersizBakiye',true],['Hesap(10).cek(0)','ArgumentError',true],['Hesap(10).cek(-5)','ArgumentError',true]],sources:[S.errors]}),
]

const L4=[
 lesson('dt-async','dt-future-async-await','Future, async ve await','Beklemeli işleri sırayla yaz.',
  'Future, ileride tamamlanacak bir değeri temsil eder. async bir fonksiyonu Future döndüren fonksiyona çevirir; await, sonucu beklerken kodu okunaklı bir sırayla yazmanı sağlar. Future.delayed gecikmeli iş simüle eder. Ağ, dosya ve veritabanı işlemleri Flutter’da bu kalıpla yapılır.',
  ['async/await yaz','Future.delayed kullan','Future<String> döndür'],{
  example:D`
Future<int> sayiGetir() async {
  await Future.delayed(const Duration(milliseconds: 10));
  return 42;
}

Future<void> main() async {
  print(await sayiGetir());
}`,sig:'Future<String> selamla(String ad)',task:'Kısa bir gecikmeden (Duration(milliseconds: 10)) sonra "Merhaba <ad>" döndür.',hints:['await Future.delayed(const Duration(milliseconds: 10));'],text:'Gecikme await ile beklendi, sonra değer döndürüldü.',sol:D`
Future<String> selamla(String ad) async {
  await Future.delayed(const Duration(milliseconds: 10));
  return 'Merhaba §ad';
}`,cases:[["selamla('Ada')",'Merhaba Ada'],["selamla('')",'Merhaba '],["selamla('Can')",'Merhaba Can']],sources:[S.async]}),
 lesson('dt-async','dt-yeniden-dene','Yeniden deneme ve hata yönetimi','async içinde try/catch.',
  'async fonksiyonlarda hatalar da try/catch ile yakalanır. Geçici hatalarda işi birkaç kez yeniden denemek yaygın bir kalıptır. İşi parametre olarak bir fonksiyon verirsin; kaç denemede başarılı olduğuna göre sonuç ya da son hata döner.',
  ['await ile hata yakala','Yeniden deneme döngüsü yaz'],{
  example:D`
Future<void> main() async {
  try {
    await Future.error(StateError('x'));
  } catch (e) {
    print('yakalandı: §e');
  }
}`,sig:'Future<T> yeniden<T>(Future<T> Function() isi, int deneme)',task:'isi fonksiyonunu en fazla deneme kez çağır; ilk başarılı sonucu döndür. Tüm denemeler başarısız olursa son hatayı yeniden fırlat. (deneme ≥ 1)',hints:['for döngüsü; son denemede rethrow et.','try { return await isi(); } catch (_) {...}'],text:'Hata her denemede yakalanıyor; son denemede yukarı fırlatılıyor.',sol:D`
Future<T> yeniden<T>(Future<T> Function() isi, int deneme) async {
  for (var i = 1; i <= deneme; i++) {
    try {
      return await isi();
    } catch (_) {
      if (i == deneme) rethrow;
    }
  }
  throw StateError('deneme sayısı geçersiz');
}`,cases:[["yeniden(() async => 'tamam', 3)",'tamam'],['yeniden(() async => throw StateError(\'x\'), 2)','StateError',true],['yeniden(() async => 7, 1)','7']],sources:[S.async]}),
 lesson('dt-async','dt-stream','Stream ile veri akışı','async* ve yield.',
  'Stream, zaman içinde birden çok değer üreten bir akıştır. async* ile işaretli bir fonksiyon yield ile değer yayar. toList() akışın tüm değerlerini bir Future<List> olarak toplar. Flutter’da kullanıcı olayları, sohbet mesajları ve sensör verileri Stream ile gelir.',
  ['Stream üret','yield kullan','Stream’i listeye topla'],{
  example:D`
Stream<int> say(int n) async* {
  for (var i = 1; i <= n; i++) {
    yield i;
  }
}

Future<void> main() async {
  await for (final x in say(3)) {
    print(x);
  }
}`,sig:'Stream<int> kareler(int n)',task:'1’den n’e kadar sayıların karelerini sırayla yayan bir Stream döndür.',hints:['Gövdeden önce async* yaz.','yield i * i;'],text:'Her karedeğer yield ile akışa verildi.',sol:D`
Stream<int> kareler(int n) async* {
  for (var i = 1; i <= n; i++) {
    yield i * i;
  }
}`,cases:[['kareler(4).toList()','[1, 4, 9, 16]'],['kareler(0).toList()','[]'],['kareler(1).toList()','[1]']],sources:[S.streams]}),

 lesson('dt-metin','dt-metin-islemleri','Metin işleme','String metotları ve slug üretme.',
  'String’in toLowerCase, trim, split, replaceAll, contains, substring gibi metotları vardır. Slug üretmek için metni küçült, kırp, boşlukları - yap. Dart String’leri değişmezdir; her işlem yeni bir String döndürür.',
  ['String metotlarını kullan','Metni dönüştür'],{
  example:D`
void main() {
  final s = '  Merhaba Dünya  ';
  print(s.trim().toLowerCase());
}`,sig:'String slug(String baslik)',task:'Başlığı küçük harfe çevir, kenar boşluklarını kırp, ardışık boşlukları tek "-" yap. "  Dart Dili  Rehberi " → "dart-dili-rehberi".',hints:['trim, toLowerCase ve split(RegExp(r"\\s+")).join("-")'],text:'Metin kırpıldı, küçültüldü ve boşluk gruplarından kısa çizgi üretildi.',sol:D`
String slug(String baslik) {
  return baslik.trim().toLowerCase().split(RegExp(r'\s+')).join('-');
}`,cases:[["slug('  Dart Dili  Rehberi ')",'dart-dili-rehberi'],["slug('Merhaba')",'merhaba'],["slug('a b')",'a-b']],sources:[S.core]}),
 lesson('dt-metin','dt-regexp','Düzenli ifadeler (RegExp)','Metinde desen ara.',
  'RegExp, metinde desen aramak için kullanılır. allMatches tüm eşleşmeleri verir; group(1) parantezli grubun içeriğini alır. r"..." ham string ters eğik çizgileri olduğu gibi bırakır. #(\\w+) bir etiketi yakalar.',
  ['RegExp oluştur','allMatches ile tara','group ile ayıkla'],{
  example:D`
void main() {
  final r = RegExp(r'\d+');
  print(r.allMatches('a1b22').map((m) => m.group(0)).toList());
}`,sig:'List<String> etiketler(String metin)',task:'Metindeki #etiket kalıplarını (# olmadan) görüldüğü sırayla liste olarak döndür.',hints:["RegExp(r'#(\\w+)')","m.group(1)! ile al."],text:'Desen # sonrasındaki kelimeyi grup olarak yakalar.',sol:D`
List<String> etiketler(String metin) {
  return RegExp(r'#(\w+)').allMatches(metin).map((m) => m.group(1)!).toList();
}`,cases:[["etiketler('Merhaba #dart ve #flutter!')",'[dart, flutter]'],["etiketler('etiket yok')",'[]'],["etiketler('#a#b')",'[a, b]']],sources:[S.core]}),
 lesson('dt-metin','dt-json','JSON ile çalışmak','dart:convert ile ayrıştır.',
  'dart:convert kitaplığı jsonDecode ve jsonEncode içerir. jsonDecode bir String’i Map/List yapısına çevirir; değerler dynamic gelir, bu yüzden türünü deseni veya as ile netleştirirsin. Kitaplık kullanmak için dosyanın başına import "dart:convert"; yazılır.',
  ['jsonDecode kullan','jsonEncode kullan','Türü doğrula'],{
  example:D`
import 'dart:convert';

void main() {
  final m = jsonDecode('{"ad": "Ada", "yas": 30}') as Map<String, dynamic>;
  print(m['ad']);
}`,sig:'String ozet(String json)',task:'JSON nesnesinden ad ve yas alanlarını okuyup "ad (yas)" biçiminde döndür. Kodun başına import "dart:convert"; ekle.',hints:["import 'dart:convert';","jsonDecode(json) as Map<String, dynamic>"],text:'jsonDecode metni Map’e çevirdi; alanları okuyup biçimlendirdik.',sol:D`
import 'dart:convert';

String ozet(String json) {
  final m = jsonDecode(json) as Map<String, dynamic>;
  return '§{m['ad']} (§{m['yas']})';
}`,starter:D`
import 'dart:convert';

String ozet(String json) {
  // Çözümü buraya yaz
  throw UnimplementedError();
}`,cases:[['ozet(\'{"ad": "Ada", "yas": 30}\')','Ada (30)'],['ozet(\'{"ad": "Can", "yas": 5}\')','Can (5)']],sources:[S.convert]}),
 lesson('dt-metin','dt-math','dart:math ve sayısal hesap','sqrt, pow ve Point.',
  'dart:math kitaplığı sqrt, pow, min, max, pi gibi sabit ve fonksiyonları sağlar. Bu sonuçlar double’dır; toString çıktısında 5.0 gibi görünür. İki nokta arası uzaklık sqrt(dx*dx + dy*dy) ile hesaplanır.',
  ['dart:math import et','sqrt kullan','double sonuçları anla'],{
  example:D`
import 'dart:math';

void main() {
  print(sqrt(16)); // 4.0
  print(pow(2, 3)); // 8
}`,sig:'double mesafe(num x1, num y1, num x2, num y2)',task:'İki nokta arasındaki öklid uzaklığını double olarak döndür. Başa import "dart:math"; ekle.',hints:["import 'dart:math';",'sqrt(dx * dx + dy * dy)'],text:'dx ve dy farkından hipotenüs hesaplandı.',sol:D`
import 'dart:math';

double mesafe(num x1, num y1, num x2, num y2) {
  final dx = x2 - x1;
  final dy = y2 - y1;
  return sqrt(dx * dx + dy * dy);
}`,starter:D`
import 'dart:math';

double mesafe(num x1, num y1, num x2, num y2) {
  // Çözümü buraya yaz
  throw UnimplementedError();
}`,cases:[['mesafe(0, 0, 3, 4)','5.0'],['mesafe(1, 1, 1, 1)','0.0'],['mesafe(0, 0, 5, 12)','13.0']],sources:[S.core]}),
 lesson('dt-metin','dt-dogrulama-test','Doğrulama ve test zihniyeti','assert ve beklenen sonuçlar.',
  'İyi kod, sınır durumlarını (boş metin, null, sıfır) düşünür. Dart’ta assert geliştirme sırasında varsayımı denetler; gerçek projelerde package:test ile birim testler yazılır: test("ad", () => expect(f(1), 2)). Bu platformda her dersin testleri aynı mantıkla çağrı → beklenen sonuç çiftleridir.',
  ['Sınır durumlarını düşün','Beklenen sonuçla karşılaştır'],{
  example:D`
bool bosMu(String s) => s.trim().isEmpty;

void main() {
  assert(bosMu('  '));
  print('tamam');
}`,sig:'bool gecerliEposta(String s)',task:'Basit e-posta kuralı: tam bir @ olsun, @’ten önce ve sonra en az bir karakter olsun, @ sonrası bir nokta içersin ve nokta ne ilk ne son karakter olsun, boşluk içermesin.',hints:['split("@") iki parça vermeli.','Alan adı: contains("."), startsWith/endsWith kontrolü.'],text:'Tüm sınır durumları tek tek denetlenip birleştirildi.',sol:D`
bool gecerliEposta(String s) {
  if (s.contains(' ')) return false;
  final p = s.split('@');
  if (p.length != 2) return false;
  final yerel = p[0];
  final alan = p[1];
  if (yerel.isEmpty || alan.isEmpty) return false;
  if (!alan.contains('.')) return false;
  return !alan.startsWith('.') && !alan.endsWith('.');
}`,cases:[["gecerliEposta('ada@site.com')",'true'],["gecerliEposta('ada@site')",'false'],["gecerliEposta('@site.com')",'false'],["gecerliEposta('a@b@c.com')",'false'],["gecerliEposta('ada@.com')",'false'],["gecerliEposta('a da@site.com')",'false']],sources:[S.testing]}),
]

// ---- dt-projeler: proje adım dersleri ----
const GOREV=D`
class Gorev {
  String baslik;
  bool bitti;

  Gorev(this.baslik, {this.bitti = false});

  @override
  String toString() => bitti ? '[x] §baslik' : '[ ] §baslik';
}`.replace(/§/g,'$')
const GOREV_LISTE=D`
class GorevListesi {
  final List<Gorev> gorevler = [];

  void ekle(String baslik) {
    gorevler.add(Gorev(baslik));
  }

  void tamamla(int sira) {
    if (sira < 0 || sira >= gorevler.length) {
      throw RangeError('Geçersiz sıra');
    }
    gorevler[sira].bitti = true;
  }

  List<String> get bekleyen =>
      gorevler.where((g) => !g.bitti).map((g) => g.baslik).toList();
}`
const KITAP=D`
enum Durum { rafta, oduncte }

class Kitap {
  final String baslik;
  Durum durum = Durum.rafta;

  Kitap(this.baslik);

  @override
  String toString() => '§baslik (§{durum.name})';
}`.replace(/§/g,'$')
const KUTUPHANE=D`
class Kutuphane {
  final List<Kitap> kitaplar = [];

  void ekle(String baslik) {
    kitaplar.add(Kitap(baslik));
  }

  void oduncAl(String baslik) {
    final kitap = kitaplar.where((k) => k.baslik == baslik).firstOrNull;
    if (kitap == null) throw StateError('Kitap yok');
    if (kitap.durum == Durum.oduncte) throw StateError('Zaten ödünçte');
    kitap.durum = Durum.oduncte;
  }

  List<String> get musait =>
      kitaplar.where((k) => k.durum == Durum.rafta).map((k) => k.baslik).toList();
}`
const stub=(sig)=>`${sig} {\n  // Çözümü buraya yaz\n  throw UnimplementedError();\n}`
const LOG_AYIR=D`
(String, String) satirAyir(String satir) {
  final i = satir.indexOf(':');
  if (i < 0) throw FormatException('Biçim hatalı: §satir');
  return (satir.substring(0, i).trim(), satir.substring(i + 1).trim());
}`.replace(/§/g,'$')
const LOG_SAY=D`
Map<String, int> seviyeSay(List<String> satirlar) {
  final sayac = <String, int>{};
  for (final s in satirlar) {
    try {
      final (seviye, _) = satirAyir(s);
      sayac[seviye] = (sayac[seviye] ?? 0) + 1;
    } on FormatException {
      continue;
    }
  }
  return sayac;
}`

const L5=[
 lesson('dt-projeler','dt-gorev-model','Görev Listesi · 1: Gorev modeli','Başlık ve durum taşıyan bir model sınıfı yaz.',
  'Projenin ilk adımı veriyi modellemek. Gorev sınıfı bir başlık ve bitti bilgisini taşır. İsimli ve varsayılanlı yapıcı (Gorev("a", bitti: true)) çağrıyı okunur kılar; toString ise nesneyi konsolda anlamlı gösterir.\n\nBu proje üç adımda ilerler: model, liste işlemleri ve JSON ile dışa/içe aktarma. Her adımın çözümü önceki adımların sınıflarını içerir.',
  ['Model sınıfı tasarla','toString ile nesneyi okunur yap'],{
  example:D`
class Not {
  final String metin;
  Not(this.metin);
}

void main() {
  print(Not('süt al').metin);
}`,task:'Gorev sınıfını yaz: baslik (String), bitti (bool, varsayılan false, isimli parametre). toString bitmişse "[x] baslik", bitmemişse "[ ] baslik" döndürsün.',starter:stub('class Gorev')+'\n',hints:['Yapıcı: Gorev(this.baslik, {this.bitti = false});','toString içinde koşullu ifade kullan.'],text:'Alanlar yapıcıda bağlandı, durum toString’e yansıdı.',sol:GOREV,cases:[["Gorev('oku')",'[ ] oku'],["Gorev('yaz', bitti: true)",'[x] yaz'],["Gorev('a').bitti",'false']],sources:[S.classes,S.constructors]}),
 lesson('dt-projeler','dt-gorev-liste','Görev Listesi · 2: Liste işlemleri','ekle, tamamla ve bekleyen görevler.',
  'Listeyi saran GorevListesi sınıfı ekleme, tamamlama ve sorgulama işlerini üstlenir. Geçersiz sıra numarasında RangeError fırlatarak çağıranı uyarırız; bekleyen ise bitmemiş görevlerin başlıklarını döndüren bir getter’dır.\n\nTestlerde cascade (..) kullanılıyor: (GorevListesi()..ekle("a")..tamamla(0)) ifadesi aynı nesne üzerinde birden çok çağrı yapıp nesneyi döndürür.',
  ['Koleksiyonu sınıfla sar','Hatalı girdide hata fırlat'],{
  example:D`
class Sepet {
  final List<String> urunler = [];
  void ekle(String u) => urunler.add(u);
  int get adet => urunler.length;
}

void main() {
  final s = Sepet()..ekle('elma')..ekle('pir');
  print(s.adet);
}`,task:'Önceki Gorev sınıfının üstüne GorevListesi yaz: ekle(String), tamamla(int sira) — geçersiz sırada RangeError fırlatır —, bekleyen getter’ı (bitmemiş görevlerin başlıkları).',starter:GOREV+'\n\nclass GorevListesi {\n  final List<Gorev> gorevler = [];\n  // ekle, tamamla ve bekleyen burada\n}',hints:['where((g) => !g.bitti).map((g) => g.baslik).toList()','if (sira < 0 || sira >= gorevler.length) throw RangeError("...");'],text:'Koleksiyon sınıfın içinde saklandı, hatalı girdi RangeError ile reddedildi.',sol:GOREV+'\n\n'+GOREV_LISTE,cases:[["(GorevListesi()..ekle('a')..ekle('b')..tamamla(0)).bekleyen",'[b]'],["(GorevListesi()..ekle('a')).bekleyen",'[a]'],['(GorevListesi()..tamamla(0))','RangeError',true]],sources:[S.collections,S.errors]}),
 lesson('dt-projeler','dt-gorev-json','Görev Listesi · 3: JSON ile aktarma','dart:convert ile görevleri metne çevir ve geri oku.',
  'Veriyi kalıcı kılmanın ilk adımı onu metne çevirmektir. dart:convert içindeki jsonEncode Map ve List’leri JSON metnine, jsonDecode ise geri nesnelere çevirir. Kendi sınıflarını önce Map’e dönüştürmen gerekir.\n\njsonDecode dynamic döndürür; içindeki yapıyı tür kontrolü ve cast ile güvenli kullanmalısın.',
  ['Nesneyi Map’e çevir','jsonEncode / jsonDecode kullan'],{
  example:D`
import 'dart:convert';

void main() {
  final metin = jsonEncode({'ad': 'Ada', 'yas': 7});
  print(metin);
  print(jsonDecode(metin)['ad']);
}`,task:'disaAktar(List<Gorev>) görevleri JSON metni yapsın ({"baslik":..,"bitti":..} nesnelerinin listesi); iceAktar(String) metni tekrar List<Gorev> yapsın. Başa import "dart:convert"; ekle.',starter:"import 'dart:convert';\n\n"+GOREV+'\n\nString disaAktar(List<Gorev> liste) {\n  // Çözümü buraya yaz\n  throw UnimplementedError();\n}\n\nList<Gorev> iceAktar(String metin) {\n  // Çözümü buraya yaz\n  throw UnimplementedError();\n}',hints:["jsonEncode(liste.map((g) => {'baslik': g.baslik, 'bitti': g.bitti}).toList())",'jsonDecode(metin) as List; her eleman Map<String, dynamic>.'],text:'Önce Map’e, sonra JSON metnine; geri dönüşte tersi yapıldı.',sol:"import 'dart:convert';\n\n"+GOREV+D`


String disaAktar(List<Gorev> liste) {
  return jsonEncode(
    liste.map((g) => {'baslik': g.baslik, 'bitti': g.bitti}).toList(),
  );
}

List<Gorev> iceAktar(String metin) {
  final veri = jsonDecode(metin) as List;
  return veri
      .map((e) => Gorev(e['baslik'] as String, bitti: e['bitti'] as bool))
      .toList();
}`,cases:[["disaAktar([Gorev('a'), Gorev('b', bitti: true)])",'[{"baslik":"a","bitti":false},{"baslik":"b","bitti":true}]'],["iceAktar('[{\"baslik\":\"x\",\"bitti\":true}]')",'[[x] x]'],["iceAktar('[]')",'[]']],sources:[S.convert]}),
 lesson('dt-projeler','dt-log-satir','Log Analizi · 1: Satır ayrıştırma','"SEVİYE: mesaj" satırını record olarak ayır.',
  'Log analizcisi satırları ayrıştırarak başlar. Her satır "SEVİYE: mesaj" biçimindedir. Satırı ilk iki noktada bölüp iki değeri bir record ile döndürürüz: (seviye, mesaj). Biçim bozuksa FormatException fırlatırız; bu çağıranın hatayı yakalamasını sağlar.',
  ['Metni indeksle bölme','Record döndürme ve özel hata'],{
  example:D`
(String, int) ayir(String s) {
  final p = s.split('-');
  return (p[0], int.parse(p[1]));
}

void main() {
  print(ayir('elma-3'));
}`,task:'satirAyir(String) → (String, String): ilk ":" karakterinde böl, iki parçayı trim’le. ":" yoksa FormatException fırlat.',sig:'(String, String) satirAyir(String satir)',hints:['indexOf(":") ve substring kullan.','Bulunamazsa indexOf -1 döner.'],text:'İlk iki noktada bölündü; parçalar kırpıldı.',sol:LOG_AYIR,cases:[["satirAyir('ERROR: disk dolu')",'(ERROR, disk dolu)'],["satirAyir('INFO:  ok ')",'(INFO, ok)'],["satirAyir('bozuk satir')",'FormatException',true]],sources:[S.records,S.errors]}),
 lesson('dt-projeler','dt-log-say','Log Analizi · 2: Seviyeleri say','Satırları ayrıştır, bozuk olanları atla, seviyeleri say.',
  'İkinci adımda birçok satırı tek tek ayrıştırıp seviyeleri sayarız. Bozuk bir satır tüm analizi bozmamalı: FormatException’ı yakalayıp o satırı atlarız. Sayaç için Map kullanırız ve eksik anahtarı (sayac[k] ?? 0) + 1 ile güvenle artırırız.',
  ['Hata yakalayarak döngüye devam et','Map ile sayma'],{
  example:D`
void main() {
  final say = <String, int>{};
  for (final k in ['a', 'b', 'a']) {
    say[k] = (say[k] ?? 0) + 1;
  }
  print(say);
}`,task:'seviyeSay(List<String>) → Map<String, int>: her seviyenin kaç satırda geçtiğini döndür; ayrıştırılamayan satırları atla. Çözümde satirAyir de bulunmalı.',starter:LOG_AYIR+'\n\nMap<String, int> seviyeSay(List<String> satirlar) {\n  // Çözümü buraya yaz\n  throw UnimplementedError();\n}',hints:['try { ... } on FormatException { continue; }','Record açma: final (seviye, _) = satirAyir(s);'],text:'Bozuk satırlar yakalanıp atlandı, geçerliler sayıldı.',sol:LOG_AYIR+'\n\n'+LOG_SAY,cases:[["seviyeSay(['ERROR: a', 'INFO: b', 'ERROR: c'])",'{ERROR: 2, INFO: 1}'],["seviyeSay(['bozuk', 'WARN: x'])",'{WARN: 1}'],['seviyeSay([])','{}']],sources:[S.collections,S.errors]}),
 lesson('dt-projeler','dt-log-rapor','Log Analizi · 3: Sıralı rapor','Sayıları çoktan aza sırala ve tek satırlık rapor üret.',
  'Son adımda sonuçları insana okunur kılarız: seviyeleri sayısı çoktan aza, eşitlikte adına göre sırala ve "SEVİYE=sayı" çiftlerini " | " ile birleştir. sort’a karşılaştırma fonksiyonu verirsin; ikinci ölçüt için önce birincide eşitlik kontrolü yaparsın.',
  ['Karşılaştırma fonksiyonuyla sırala','join ile rapor üret'],{
  example:D`
void main() {
  final l = ['kedi', 'at', 'aslan'];
  l.sort((a, b) => a.length.compareTo(b.length));
  print(l.join(' | '));
}`,task:'rapor(List<String>) → String: seviyeSay sonucunu sayıya göre azalan, eşitlikte ada göre artan sırala; "ERROR=2 | INFO=1" biçiminde birleştir.',starter:LOG_AYIR+'\n\n'+LOG_SAY+'\n\nString rapor(List<String> satirlar) {\n  // Çözümü buraya yaz\n  throw UnimplementedError();\n}',hints:['sayac.entries.toList() üzerinde sort çağır.','Önce b.value.compareTo(a.value), eşitse a.key.compareTo(b.key).'],text:'entries sıralandı, her biri "ad=sayı" yazıldı ve birleştirildi.',sol:LOG_AYIR+'\n\n'+LOG_SAY+D`


String rapor(List<String> satirlar) {
  final girdiler = seviyeSay(satirlar).entries.toList();
  girdiler.sort((a, b) {
    final fark = b.value.compareTo(a.value);
    return fark != 0 ? fark : a.key.compareTo(b.key);
  });
  return girdiler.map((e) => '§{e.key}=§{e.value}').join(' | ');
}`,cases:[["rapor(['INFO: a', 'ERROR: b', 'ERROR: c'])",'ERROR=2 | INFO=1'],["rapor(['WARN: a', 'INFO: b'])",'INFO=1 | WARN=1'],["rapor(['ERROR: a', 'x', 'WARN: b', 'WARN: c', 'WARN: d'])",'WARN=3 | ERROR=1']],sources:[S.collections]}),
 lesson('dt-projeler','dt-kut-kitap','Kütüphane · 1: Kitap ve Durum','enum ve durum taşıyan Kitap sınıfı.',
  'Kütüphane projesi bir enum ile başlar: Durum.rafta ve Durum.oduncte kitabın hangi hâlde olduğunu tek bir güvenli değerle anlatır. Kitap sınıfı başlığı değişmez, durumu değiştirilebilir tutar. enum değerinin adı için .name kullanılır.',
  ['enum ile durum modelle','Değişmez ve değişen alanları ayır'],{
  example:D`
enum Renk { kirmizi, mavi }

void main() {
  print(Renk.mavi.name);
}`,task:'Durum enum’unu (rafta, oduncte) ve Kitap sınıfını yaz: baslik final, durum başlangıçta rafta. toString "baslik (durum adı)" döndürsün.',starter:'enum Durum { rafta, oduncte }\n\nclass Kitap {\n  // Çözümü buraya yaz\n}',hints:['Durum durum = Durum.rafta;','toString içinde durum.name kullan.'],text:'Enum durumu güvenle ifade etti; toString okunur çıktı verdi.',sol:KITAP,cases:[["Kitap('Dune')",'Dune (rafta)'],["Kitap('Dune').durum.name",'rafta'],["(Kitap('X')..durum = Durum.oduncte)",'X (oduncte)']],sources:[S.enums,S.classes]}),
 lesson('dt-projeler','dt-kut-depo','Kütüphane · 2: Ödünç alma','Kutuphane sınıfı, ödünç alma kuralları ve StateError.',
  'Kutuphane kitapları tutar ve kuralları uygular: olmayan kitap ya da zaten ödünçteki kitap alınamaz. Bu durumlar programcı hatası değil geçersiz durumdur; StateError bunun için uygundur. musait getter’ı rafta duran başlıkları döndürür.',
  ['İş kurallarını sınıfta topla','Geçersiz durumda StateError fırlat'],{
  example:D`
class Kasa {
  int bakiye = 0;
  void cek(int n) {
    if (n > bakiye) throw StateError('Yetersiz');
    bakiye -= n;
  }
}

void main() {
  final k = Kasa();
  try {
    k.cek(5);
  } on StateError catch (e) {
    print(e.message);
  }
}`,task:'Kutuphane yaz: kitaplar listesi, ekle(String), oduncAl(String) — yoksa ya da ödünçteyse StateError —, musait getter’ı (rafta olanların başlıkları).',starter:KITAP+'\n\nclass Kutuphane {\n  final List<Kitap> kitaplar = [];\n  // ekle, oduncAl, musait\n}',hints:['firstOrNull ile ilk eşleşmeyi bul (yoksa null).','Durumu kontrol edip Durum.oduncte yap.'],text:'Kurallar sınıfın içinde, ihlaller StateError ile bildirildi.',sol:KITAP+'\n\n'+KUTUPHANE,cases:[["(Kutuphane()..ekle('A')..ekle('B')..oduncAl('A')).musait",'[B]'],["(Kutuphane()..oduncAl('Z'))",'StateError',true],["(Kutuphane()..ekle('A')..oduncAl('A')..oduncAl('A'))",'StateError',true]],sources:[S.errors,S.classes]}),
 lesson('dt-projeler','dt-kut-async','Kütüphane · 3: Asenkron rapor','Future ile gecikmeli ödünç sayısı.',
  'Gerçek uygulamalarda kayıtlar çoğu zaman bir ağ ya da veritabanından gelir ve bu bir Future’dır. Son adımda oduncteSay, kısa bir bekleme sonrası ödünçteki kitap sayısını döndürür. async/await ile kod sıralıymış gibi yazılır ama bekleme sırasında program diğer işleri yapabilir.',
  ['async fonksiyon yaz','Future.delayed ile beklemeyi simüle et'],{
  example:D`
Future<int> gecikmeliSay() async {
  await Future.delayed(Duration(milliseconds: 10));
  return 3;
}

void main() async {
  print(await gecikmeliSay());
}`,task:'oduncteSay(Kutuphane) → Future<int>: 10 ms bekle, sonra durumu oduncte olan kitapların sayısını döndür.',starter:KITAP+'\n\n'+KUTUPHANE+'\n\nFuture<int> oduncteSay(Kutuphane k) async {\n  // Çözümü buraya yaz\n  throw UnimplementedError();\n}',hints:['await Future.delayed(Duration(milliseconds: 10));','where(...).length'],text:'Bekleme await ile yapıldı, sonra sayı hesaplandı.',sol:KITAP+'\n\n'+KUTUPHANE+D`


Future<int> oduncteSay(Kutuphane k) async {
  await Future.delayed(Duration(milliseconds: 10));
  return k.kitaplar.where((x) => x.durum == Durum.oduncte).length;
}`,cases:[["oduncteSay(Kutuphane()..ekle('A')..ekle('B')..oduncAl('B'))",'1'],['oduncteSay(Kutuphane())','0']],sources:[S.async]}),
]

export const dartLessons=[...L1,...L2,...L3,...L4,...L5]

export const dartProjects=[
 {slug:'dart-gorev-listesi',courseId:'dart-temeller',title:'Dart ile Görev Listesi',description:'Model, liste işlemleri ve JSON ile aktarmayı üç aşamada kur.',archive:null,steps:['dt-gorev-model','dt-gorev-liste','dt-gorev-json']},
 {slug:'dart-log-analiz',courseId:'dart-temeller',title:'Log Dosyası Analizcisi',description:'Satırları ayrıştır, seviyeleri say ve sıralı bir rapor üret.',archive:null,steps:['dt-log-satir','dt-log-say','dt-log-rapor']},
 {slug:'dart-kutuphane',courseId:'dart-temeller',title:'Kütüphane Yönetimi',description:'enum ile durum, ödünç alma kuralları ve asenkron rapor.',archive:null,steps:['dt-kut-kitap','dt-kut-depo','dt-kut-async']},
]

const dtOut=(id,difficulty,title,summary,xp,src,lessonSlug,code,options,answer,explanation)=>({id:`dart-cikti-${id}`,type:'OUTPUT',language:'dart',difficulty,title,summary,xp,sourceUrl:src[1],lessonSlug,payload:{prompt:'Bu kod çalışınca ne yazdırır?',code,options},answer,explanation})
const dtDet=(id,difficulty,title,summary,xp,src,lessonSlug,code,options,answer,repairHint,explanation)=>({id:`dart-hata-${id}`,type:'DETECTIVE',language:'dart',difficulty,title,summary,xp,sourceUrl:src[1],lessonSlug,payload:{prompt:'Bu kodun beklenen sonucu vermemesinin nedeni nedir?',code,options,repairHint,repairCode:code},answer,explanation})
const dtFix=(id,level,title,prompt,starter,cases,hints,solution,explanation,src,lessonSlug)=>({id:`dart-onar-${id}`,type:'REPAIR',language:'dart',difficulty:['Başlangıç','Orta','İleri'][level-1],title,summary:prompt,xp:level*15,sourceUrl:src[1],lessonSlug,payload:{prompt,starter,level,boss:level===3,examples:[cases[0]],testCount:cases.length},answer:{cases,hints,solution},explanation})
export const dartGames=[
 dtOut('null-uzunluk','Başlangıç','Null ve uzunluk','?. işlecinin null üzerindeki davranışı.',20,S.nullsafety,'dt-null-operatorleri',"void main() {\n  String? ad;\n  print(ad?.length);\n}",['0','null','Çalışma zamanı hatası','boş satır'],1,'?. alıcı null ise çağrıyı atlar ve ifade null olur; hata oluşmaz.'),
 dtOut('atama','Başlangıç','Null ise ata','??= ve tür yükseltmeyi gör.',20,S.nullsafety,'dt-null-operatorleri',"void main() {\n  String? ad;\n  ad ??= 'Ada';\n  print(ad.length);\n}",['0','3','null','Derleme hatası'],1,'??= yalnızca null ise atar; sonrasında ad artık null olamayacağı için length güvenle çağrılır.'),
 dtOut('bolme','Başlangıç','Bölme türleri','/, ~/ ve % işleçlerini karşılaştır.',20,S.operators,'dt-sayilar',"void main() {\n  print('§{7 / 2} §{7 ~/ 2} §{7 % 2}');\n}".replace(/§/g,'$'),['3.5 3 1','3 3 1','3.5 3.5 1','3.5 4 1'],0,'/ her zaman double verir, ~/ tam bölümdür, % kalandır.'),
 dtOut('yayilim','Orta','Yayılım kopyası','Spread ile oluşan listenin bağımsızlığı.',30,S.collections,'dt-koleksiyon-if-for',"void main() {\n  final a = [1, 2];\n  final b = [...a, 3];\n  a.add(9);\n  print(b);\n}",['[1, 2, 3]','[1, 2, 3, 9]','[1, 2, 9, 3]','[9, 1, 2, 3]'],0,'Yayılım öğeleri yeni bir listeye kopyalar; sonradan a’ya eklenenler b’yi etkilemez.'),
 dtOut('record','Orta','Record alanı','Konumsal record alanlarına $n ile eriş.',30,S.records,'dt-records',"void main() {\n  final r = (1, 'a', true);\n  print(r.\$3);\n}",['1','a','true','Derleme hatası'],2,'Konumsal alanlar 1’den başlayarak $1, $2, $3 ile okunur; üçüncü alan true’dur.'),
 dtOut('closure','Orta','Döngüde closure','for içindeki closure’ların yakaladığı değerler.',30,S.functions,'dt-closure',"void main() {\n  final fs = <Function>[];\n  for (var i = 0; i < 3; i++) {\n    fs.add(() => i);\n  }\n  print(fs.map((f) => f()).toList());\n}",['[3, 3, 3]','[0, 1, 2]','[2, 2, 2]','[0, 0, 0]'],1,'Dart her yineleme için ayrı bir i oluşturur; closure’lar kendi turlarının değerini yakalar.'),
 dtDet('null-uzunluk','Başlangıç','Nullable uzunluk','Derleme hatasının nedenini bul.',25,S.nullsafety,'dt-null-safety',"String? bul(int id) => id == 1 ? 'Ada' : null;\n\nvoid main() {\n  final ad = bul(2);\n  print(ad.length);\n}",['bul String döndürmediği için','ad String? olduğundan null olabilir; length’ten önce null denetimi gerekir','print int yazdıramadığı için','final değişkenlere metot çağrılamadığı için'],1,'ad?.length ya da if (ad != null) denetimi kullan.','Dönüş türü String? olduğundan ad null olabilir. Dart null güvenliği, denetlenmemiş erişimi derleme zamanında reddeder.'),
 dtDet('indeks','Orta','Bir fazla döngü','RangeError’ın nedenini bul.',30,S.loops,'dt-donguler',"void main() {\n  final l = [1, 2, 3];\n  for (var i = 0; i <= l.length; i++) {\n    print(l[i]);\n  }\n}",['Liste değiştirilemez olduğu için','Döngü koşulu <= olduğundan son turda l[3] okunur ve geçerli aralığın dışına çıkılır','print liste elemanı yazdıramadığı için','i değişkeni final olmalı olduğu için'],1,'Koşulu i < l.length yap.','İndeksler 0..length-1 aralığındadır. <= kullanınca i, length olur ve RangeError oluşur.'),
 dtDet('final','Başlangıç','final’a atama','Atama hatasının nedenini bul.',25,S.variables,'dt-final-const-late',"void main() {\n  final puan = 10;\n  puan = 20;\n  print(puan);\n}",['final değişken yalnızca bir kez atanabildiği için','int değiştirilemez olduğu için','print final ile kullanılamadığı için','puan tanımlanmadığı için'],0,'Değişecekse final yerine var ya da int kullan.','final bir değişkene ikinci kez atama yapılamaz; derleyici bunu hata olarak bildirir.'),
 dtFix('kare',1,'Eksik dönüş','kare fonksiyonu sayının karesini döndürsün.','int kare(int n) {\n  n * n;\n}',[['kare(3)','9'],['kare(-4)','16'],['kare(0)','0']],['Fonksiyon bir değer döndürmüyor.','İfadenin başına return ekle.'],'int kare(int n) {\n  return n * n;\n}','Dönüş türü int olan fonksiyon her yolda değer döndürmelidir; return olmadan derleme hatası oluşur.',S.functions,'dt-fonksiyonlar'),
 dtFix('say',2,'Kelime sayacı','say, metindeki kelimeleri küçük harfe çevirip Map’te saysın.','Map<String, int> say(String metin) {\n  final sonuc = <String, int>{};\n  for (final k in metin.split(\' \')) {\n    sonuc[k] += 1;\n  }\n  return sonuc;\n}',[["say('a b a')",'{a: 2, b: 1}'],["say('A a')",'{a: 2}'],["say('x')",'{x: 1}']],['Map okuması null olabilir.','(sonuc[k] ?? 0) + 1 kullan ve toLowerCase() ekle.'],"Map<String, int> say(String metin) {\n  final sonuc = <String, int>{};\n  for (final k in metin.toLowerCase().split(' ')) {\n    sonuc[k] = (sonuc[k] ?? 0) + 1;\n  }\n  return sonuc;\n}",'Map[anahtar] int? döndürür; ?? 0 eksik anahtarda başlangıç değeri verir.',S.collections,'dt-map-koleksiyonu'),
 dtFix('guvenli',3,'Güvenli bölme','guvenliBol, b sıfırsa null; değilse a ~/ b döndürsün.','int guvenliBol(int a, int b) {\n  return a ~/ b;\n}',[['guvenliBol(8, 2)','4'],['guvenliBol(5, 0)','null'],['guvenliBol(-9, 3)','-3']],['Sıfıra bölme hata fırlatır.','Dönüş türünü int? yap ve b == 0 ise null döndür.'],'int? guvenliBol(int a, int b) {\n  if (b == 0) return null;\n  return a ~/ b;\n}','Sonuç olmayabiliyorsa dönüş türü nullable (int?) olur ve çağıran bunu denetlemek zorunda kalır.',S.errors,'dt-try-catch'),
]

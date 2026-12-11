export const modules = [
 ['veri-modelleme','Dilimler ve veri modelleme'],
 ['guvenilir-rust','Koleksiyonlar ve güvenilir Rust'],
 ['soyutlama','Tür soyutlaması ve kod düzeni'],
 ['todo-cli','Bitirme projesi · Todo CLI'],
];

const book = chapter => ['The Rust Programming Language', `https://doc.rust-lang.org/book/${chapter}.html`, 'Rust 2024 · Rust Book (1.98.0 tabanlı)'];
const std = (name, path) => [name, `https://doc.rust-lang.org/1.91.1/std/${path}.html`, 'Rust standart kütüphanesi 1.91.1'];

export function lesson(moduleId, slug, title, summary, minutes, sources, explanation, objectives, config) {
 const {name, signature, context = '', cases, task, hints, body, solutionBody, reasoning, main, incomplete, referenceContext} = config;
 const display = main || `fn main() {\n    println!("{}", ${name}(${cases[0][0]}));\n}`;
 const program = (implementation, definitions = context) => `${definitions}${definitions ? '\n\n' : ''}${signature} {\n${implementation}\n}\n\n${display}`;
 return {
   moduleId, slug, title, summary, minutes, xp: moduleId === 'todo-cli' ? 75 : 50,
   explanation, objectives, exercise: task, hints,
   starter: incomplete ? program(body) : program('    todo!()'),
   reference: program(solutionBody || body, referenceContext),
   solution: reasoning,
   tests: {fn: name, args: cases.map(([args])=>args), expected: cases.map(([,expected])=>expected)},
   sources,
 };
}

export const fundamentals = [
 lesson('veri-modelleme','slices','Dilimler ve &str','Verinin bir bölümünü sahipliği almadan kullan.',25,[book('ch04-03-slices')],
  'Bir dilim, verinin bitişik bir bölümüne ödünç erişim verir. &[T] bir eleman dizisini, &str ise geçerli UTF-8 metni temsil eder. &veri[başlangıç..bitiş] aralığında bitiş indeksi dışarıda kalır. Metin dilimlerindeki indeksler bayt konumudur ve karakter sınırına denk gelmelidir. Sınırları bilinmeyen indisler için get ile Option alabilirsin. Özellikle bir metindeki ilk karakteri almak için &metin[..1] kullanmak Türkçe karakterlerde panic üretebilir.',
  ['Dizi ve Vec değerlerini &[T] olarak ödünç al','UTF-8 metni güvenli sınırdan böl'], {
  name:'ilk_sozcuk',signature:'fn ilk_sozcuk(metin: &str) -> &str',
  cases:[['"ışık hızında"','ışık'],['"Rust"','Rust'],['" boşluk"',''],['""','']],
  task:'İlk ASCII boşluğa kadar olan dilimi döndür. Boşluk yoksa metnin tamamı, metin boşlukla başlıyorsa boş dilim dönsün.',
  hints:['find(\' \') boşluğun başladığı bayt indeksini verir.','map_or ile boşluk bulunmadığında bütün metni döndürebilirsin.'],
  body:`    let son = metin.find(' ').unwrap_or(metin.len());
    &metin[..son]`,
  reasoning:'find ile bulunan bayt indeksi bir karakter sınırıdır. ..son ile o sınırın öncesini ödünç alırsın. Yeni bir String ayırmaya gerek kalmaz.',
 }),
 lesson('veri-modelleme','struct-ve-metotlar','Struct ve Metotlar','Birbiriyle ilgili verileri ve davranışları bir araya getir.',26,[book('ch05-01-defining-structs'),book('ch05-03-method-syntax')],
  'struct ile adlandırılmış alanları olan kendi türünü oluşturursun. impl bloğu o türe ait metotları ve ilişkili fonksiyonları tanımlar. &self kullanan metot veriyi okur, &mut self alan metot durumu değiştirebilir. Self, impl bloğundaki türün adıdır. new gibi self almayan bir fonksiyonu Tür::new biçiminde çağırırsın.',
  ['Alanlar ve ilişkili fonksiyonla veri modeli kur','&mut self ile bir nesnenin durumunu değiştir'], {
  name:'acik_kalan',signature:'fn acik_kalan(bitti: bool) -> bool',
  context:`struct Gorev { bitti: bool }

impl Gorev {
    fn tamamla(&mut self) {
        self.bitti = true;
    }
}`,
  cases:[['true','false'],['false','true']],
  task:'Başlangıçta açık bir Gorev oluştur. bitti doğruysa tamamla metodunu çağır. Görevin hâlâ açık olup olmadığını döndür.',
  hints:['Gorev { bitti: false } bir struct değeri oluşturur.','Değeri değiştireceğin için let mut kullan.'],
  body:`    let mut gorev = Gorev { bitti: false };
    if bitti {
        gorev.tamamla();
    }
    !gorev.bitti`,
  reasoning:'tamamla, görevi &mut self üzerinden değiştirir. Alanı daha sonra okuyup tersini döndürerek görevin açık kalıp kalmadığını belirtirsin.',
 }),
 lesson('veri-modelleme','enum-ve-option','Enum ve Option','Seçenekleri ve eksik değeri tür sistemiyle göster.',25,[book('ch06-01-defining-an-enum'),book('ch06-03-if-let')],
  'enum bir değerin hangi seçeneklerden biri olduğunu tanımlar. Varyantlar veri taşıyabilir. Option<T>, Some(T) ile bir değerin varlığını, None ile yokluğunu gösterir. Option içindeki T değerini kullanmadan önce bu iki olasılığı ele alırsın. Bir tek varyant ilgini çekiyorsa if let, iki olasılık da önemliyse match okunaklıdır.',
  ['Veri taşıyan bir enum varyantı tanı','Option değerinde yokluk durumunu işle'], {
  name:'goster',signature:'fn goster(puan: Option<u32>) -> String',
  cases:[['Some(42)','Puan: 42'],['None','Puan yok'],['Some(0)','Puan: 0']],
  task:'Puan varsa “Puan: {değer}”, yoksa “Puan yok” metnini döndür. Sıfır geçerli bir puandır.',
  hints:['Some(deger) kalıbı içteki sayıyı bağlar.','None dalında String::from kullanabilirsin.'],
  body:`    match puan {
        Some(deger) => format!("Puan: {deger}"),
        None => String::from("Puan yok"),
    }`,
  reasoning:'Yokluğu değerle karıştırmamak için her varyanta ayrı davranış ver. Some(0) da Some(deger) dalına girer.',
 }),
 lesson('veri-modelleme','pattern-matching','Pattern Matching','Kalıplar, aralıklar ve koşullarla veriyi çözümle.',24,[book('ch06-02-match'),book('ch06-03-if-let')],
  'match dalları yukarıdan aşağı denenir ve ilk eşleşen dal çalışır. Kalıplar sabitleri, kapsayıcı aralıkları ve bileşik değerlerin alanlarını eşleştirebilir. Bir dalın sonuna if koşulu ekleyerek eşleşmeyi daraltabilirsin. match tüm olasılıkları kapsamalıdır. _ kalanı eşleştiren bir joker kalıptır. Aynı kalıp sözdizimi let ile tuple parçalamada ve if let ifadelerinde de görünür.',
  ['Kapsayıcı aralıklarla değerleri sınıflandır','Tüm durumları kapsayan match yaz'], {
  name:'siniflandir',signature:"fn siniflandir(puan: i32) -> &'static str",
  cases:[['100','yüksek'],['85','yüksek'],['84','geçti'],['50','geçti'],['49','kaldı'],['-1','geçersiz'],['101','geçersiz']],
  task:'0–49 için “kaldı”, 50–84 için “geçti”, 85–100 için “yüksek”, diğer değerlerde “geçersiz” döndür.',
  hints:['Bir aralık kalıbı 0..=49 biçiminde yazılır.','Beklenmeyen puanlara en sonda _ ile karşılık ver.'],
  body:`    match puan {
        0..=49 => "kaldı",
        50..=84 => "geçti",
        85..=100 => "yüksek",
        _ => "geçersiz",
    }`,
  reasoning:'Kapsayıcı aralıklar sınır değerlerini içerir. Joker dal aralıkların dışında kalan i32 değerlerini işler.',
 }),
 lesson('guvenilir-rust','result-ve-hata-yonetimi','Result ve Hata Yönetimi','Hataları çağırana ilet ve uygun yerde işle.',30,[book('ch09-02-recoverable-errors-with-result')],
  'Result<T, E>, başarılı sonucu Ok(T), hatayı Err(E) ile taşır. Kullanıcı girdisinin ayrıştırılamaması beklenebilen bir hatadır. ? operatörü Ok değerini açar ve Err değerini mevcut fonksiyondan erken döndürür. Çıktıdaki hata türünün uyumlu olması gerekir. panic! ise programın o noktada devam edemediğini ifade eder. Kullanıcı girdisinde unwrap kullanmak beklenen bir hatayı panic’e dönüştürebilir.',
  ['Result değerini ayrıştır','? ile hatayı çağırana ilet'], {
  name:'oku',signature:'fn oku(metin: &str) -> String',
  cases:[['"6"','12'],['" 9 "','18'],['"hata"','geçersiz sayı'],['"-1"','geçersiz sayı'],['"4294967295"','taşma']],
  context:`fn iki_kat(metin: &str) -> Result<u32, &'static str> {
    let sayi = metin.trim().parse::<u32>().map_err(|_| "geçersiz sayı")?;
    sayi.checked_mul(2).ok_or("taşma")
}`,
  task:'iki_kat sonucunu kullanıcı metnine çevir. Başarıda sayıyı, hatada özgün hata metnini String olarak döndür.',
  hints:['match ile Ok ve Err dallarını ayrı işle.','u32 değeri için to_string, &str için String::from kullan.'],
  body:`    match iki_kat(metin) {
        Ok(sayi) => sayi.to_string(),
        Err(hata) => String::from(hata),
    }`,
  reasoning:'iki_kat ayrıştırma ve taşma hatalarını Result ile bildirir. oku bu iki yolu ele alır ve arayüzde gösterilecek metni üretir.',
 }),
 lesson('guvenilir-rust','vektorler','Vec ve Koleksiyonlarda Gezinme','Boyutu değişebilen bir sıralı koleksiyon oluştur.',26,[book('ch08-01-vectors')],
  'Vec<T> aynı türden değerleri sıralı tutar. push ile sonuna eleman eklenir. vec[i] sınır dışına çıkarsa panic üretir, get(i) ise None döndürür. for eleman in &koleksiyon, elemanları ödünç alır. Sahip olunan Vec değerini doğrudan dolaşmak elemanları tüketir. Bir Vec büyürken bellekte taşınabileceği için ondan alınmış bir referans hâlâ kullanılıyorsa push çağrısını derleyici engeller.',
  ['Bir Vec oluştur ve eleman ekle','Koleksiyonu ödünç alarak dolaş'], {
  name:'pozitifler',signature:'fn pozitifler(sayilar: &[i32]) -> String',
  cases:[['&[-1, 2, 0, 5]','2,5'],['&[]',''],['&[3, 3, -1]','3,3']],
  task:'Pozitif sayıları bir Vec içinde sırayla topla ve virgülle birleştir. Sıfırı alma, tekrarları koru.',
  hints:['Vec<String> oluşturup her pozitif sayıyı to_string ile ekleyebilirsin.','Metinlerden oluşan bir dilimde join(",") yöntemini kullan.'],
  body:`    let mut secilen = Vec::new();
    for &sayi in sayilar {
        if sayi > 0 {
            secilen.push(sayi.to_string());
        }
    }
    secilen.join(",")`,
  reasoning:'for &sayi kalıbı ödünç alınmış i32 değerlerini kopyalar. Sıra ve tekrarlar push ile korunur.',
 }),
 lesson('guvenilir-rust','string-ve-utf8','String ve UTF-8','Metni büyüt, dolaş ve güvenli biçimde işle.',22,[book('ch08-02-strings')],
  'String sahip olunan, değiştirilebilir UTF-8 metindir. &str bir metin görünümüdür. String::push tek bir char, push_str bir &str ekler. Rust metinleri tamsayıyla indekslemez. bytes baytları, chars Unicode skaler değerlerini dolaşır. Kullanıcının tek karakter olarak algıladığı bir sembol birden fazla skaler değerden oluşabilir.',
  ['String ve &str arasındaki sahiplik farkını kullan','chars ile çok baytlı metni dolaş'], {
  name:'ters_cevir',signature:'fn ters_cevir(metin: &str) -> String',
  cases:[['"ışık"','kışı'],['""',''],['"a🦀é"','é🦀a']],
  task:'Metnin Unicode skaler değerlerini sondan başa alıp yeni String döndür.',
  hints:['chars() ile başlayabilirsin.','rev sıralamayı tersine çevirir. collect sonucu String olarak toplayabilir.'],
  body:'    metin.chars().rev().collect()',
  reasoning:'chars çok baytlı karakterleri bölmez. rev elemanların sırasını tersine çevirir. Dönüş türü collect’in String oluşturacağını belirtir.',
 }),
 lesson('guvenilir-rust','hashmap','HashMap ve Anahtarlar','Anahtarları değerlere bağla ve sayaç tut.',24,[book('ch08-03-hash-maps')],
  'HashMap<K, V> her anahtara bir değer bağlar. get, anahtar bulunamadığında None döndürür. entry mevcut bir değeri güncelleme veya eksik değeri başlatma arasında tek aramayla seçim sağlar. or_insert sonucu, değer için değiştirilebilir referanstır. HashMap dolaşım sırasına güvenme. Belirli bir anahtarın değerini get ile sorgula veya görüntülemeden önce anahtarları sırala.',
  ['entry ile sayaç oluşturup güncelle','get ile eksik anahtarı işle'], {
  name:'tekrar',signature:'fn tekrar(metin: &str, aranan: &str) -> usize',
  context:'use std::collections::HashMap;',
  cases:[['"rust rust kod", "rust"','2'],['"rust kod", "Rust"','0'],['"", "rust"','0'],['"  ışık  ışık ", "ışık"','2']],
  task:'split_whitespace ile sözcükleri ayır. Her sözcüğün sayısını HashMap’te tut. Aranan sözcüğün sayısını, yoksa 0 döndür. Büyük ve küçük harfleri ayrı say.',
  hints:['entry(sozcuk).or_insert(0), sayaca &mut erişim verir.','get ile bulunan &usize değerini copied() ile kopyalayabilirsin.'],
  body:`    let mut sayac = HashMap::new();
    for sozcuk in metin.split_whitespace() {
        *sayac.entry(sozcuk).or_insert(0) += 1;
    }
    sayac.get(aranan).copied().unwrap_or(0)`,
  reasoning:'Anahtarlar metinden ödünç alınır. entry ilk karşılaşmada sıfırla başlatır. Sonuçta eksik anahtarın sayısı sıfır kabul edilir.',
 }),
 lesson('soyutlama','generics','Generics','Aynı kodu birden fazla türle kullan.',24,[book('ch10-01-syntax')],
  'Generic tür parametresi, fonksiyonun veya struct’ın hangi somut türle kullanılacağını çağrıya bırakır. fn ilk<T>(degerler: &[T]) -> Option<&T> farklı türlerde dilim kabul eder. Generic kodda T üzerinde yalnızca imzanın izin verdiği işlemleri yapabilirsin. Bir değeri ödünç döndürmek kopyalama şartını ortadan kaldırır.',
  ['Bir fonksiyona tür parametresi ekle','Generic dilimden ödünç sonuç döndür'], {
  name:'dene',signature:'fn dene(sayilar: &[i32], adlar: &[&str]) -> String',
  context:`fn ilk<T>(degerler: &[T]) -> Option<&T> {
    degerler.first()
}`,
  cases:[['&[3, 6], &["Ada"]','3:Ada'],['&[], &["Deniz"]','0:Deniz'],['&[9], &[]','9:—']],
  task:'Aynı generic ilk fonksiyonunu iki dilim için çağır. İlk sayı ile ilk adı “sayı:ad” biçiminde birleştir. Boş sayı diliminde 0, boş ad diliminde “—” kullan.',
  hints:['ilk(sayilar) bir Option<&i32> verir. copied() ile içteki sayıyı kopyala.','ilk(adlar) bir Option<&&str> verir. Burada da copied() kullanabilirsin.'],
  body:`    let sayi = ilk(sayilar).copied().unwrap_or(0);
    let ad = ilk(adlar).copied().unwrap_or("—");
    format!("{sayi}:{ad}")`,
  reasoning:'İki çağrıda T sırasıyla i32 ve &str olarak belirlenir. Aynı fonksiyon her dilime kendi eleman türünde referans verir.',
 }),
 lesson('soyutlama','traits','Traits ve Trait Bounds','Ortak davranışı bir sözleşme olarak tanımla.',28,[book('ch10-02-traits')],
  'trait, bir türün hangi metotları sağladığını tanımlar. impl Trait for Tur, o tür için davranışı uygular. T: Trait şeklindeki sınır, generic fonksiyonun T üzerinde o trait’in metotlarını kullanmasına izin verir. Bir parametrede impl Trait, bu trait’i uygulayan bir türün alınacağını ifade etmenin kısa yoludur.',
  ['Bir trait’i türe uygula','Generic fonksiyondan trait metodu çağır'], {
  name:'etiket',signature:'fn etiket(ad: &str, oncelik: u8) -> String',
  context:`trait Etiket {
    fn metin(&self) -> String;
}

struct Gorev<'a> { ad: &'a str, oncelik: u8 }

impl Etiket for Gorev<'_> {
    fn metin(&self) -> String {
        format!("P{} {}", self.oncelik, self.ad)
    }
}

fn bicimle<T: Etiket>(oge: &T) -> String {
    format!("[{}]", oge.metin())
}`,
  cases:[['"Oku", 2','[P2 Oku]'],['"Yaz", 1','[P1 Yaz]'],['"Derle", 0','[P0 Derle]']],
  task:'ad ve oncelik ile bir Gorev oluştur ve bicimle fonksiyonunu çağırarak “[P2 Oku]” biçiminde bir etiket üret.',
  hints:['Alan adları değişken adlarıyla aynıysa Gorev { ad, oncelik } yazabilirsin.','bicimle, oluşturduğun görevi referans olarak kabul eder.'],
  body:`    let gorev = Gorev { ad, oncelik };
    bicimle(&gorev)`,
  reasoning:'bicimle, Gorev türünün alanlarını bilmeden Etiket::metin davranışını kullanır. &Gorev geçirildiğinde sahiplik çağıranda kalır.',
 }),
 lesson('soyutlama','lifetimes','Lifetimes','Dönen bir referansın hangi girdilere bağlı olduğunu belirt.',30,[book('ch10-03-lifetime-syntax')],
  'Lifetime, bir referansın geçerli olduğu kullanım aralığını ifade eder. Çoğu basit imzada derleyici lifetime’ları elision kurallarıyla çıkarır. Birden fazla referans parametresi olduğunda ve sonuç bunlardan birinden gelebiliyorsa bağlantıyı açıkça yazman gerekebilir. Aynı \'a ile işaretlenen iki girdi, sonuç kullanıldığı sürece geçerli olan ortak bir aralık sağlar. Lifetime yazmak bir değerin ömrünü uzatmaz.',
  ['İmzada girdi ve çıktı referanslarını ilişkilendir','Geçici bir yerel değere referans döndürmekten kaçın'], {
  name:'uzun',signature:"fn uzun<'a>(ilk: &'a str, ikinci: &'a str) -> &'a str",
  cases:[['"aaa", "b"','aaa'],['"a", "bb"','bb'],['"ab", "cd"','ab'],['"ış", "abc"','abc']],
  task:'Unicode skaler değeri sayısı daha yüksek olan metnin referansını döndür. Eşitlikte ilk metni seç.',
  hints:['chars().count() değerlerini karşılaştır.','İki dalda da doğrudan girdi referansını döndürebilirsin.'],
  body:`    if ilk.chars().count() >= ikinci.chars().count() {
        ilk
    } else {
        ikinci
    }`,
  reasoning:'Sonuç iki girdiden de gelebilir. İmzadaki \'a, dönen referansın güvenle kullanılabileceği aralığı iki girdiyle ilişkilendirir.',
 }),
 lesson('soyutlama','moduller','Modüller, use ve Görünürlük','İlgili kodu ad alanlarına ayır.',24,[book('ch07-02-defining-modules-to-control-scope-and-privacy'),book('ch07-04-bringing-paths-into-scope-with-the-use-keyword')],
  'mod bir ad alanı oluşturur. Bir modülün öğeleri varsayılan olarak dışarıya özeldir. pub ile erişilebilir öğeleri seçersin. crate:: kökten, self:: mevcut modülden, super:: üst modülden başlayan yolu belirtir. use bir yolu mevcut kapsama getirir. mod ad; bildirimi, modülü ayrı bir dosyadan yüklemek için de kullanılabilir.',
  ['pub ile bir modülün giriş noktasını aç','Bir işleve modül yoluyla eriş'], {
  name:'baslik',signature:'fn baslik(ad: &str) -> String',
  context:`mod gorunum {
    fn temizle(ad: &str) -> &str { ad.trim() }

    pub fn gorev(ad: &str) -> String {
        format!("Görev: {}", temizle(ad))
    }
}`,
  cases:[['"  Oku  "','Görev: Oku'],['"Yaz"','Görev: Yaz'],['"ışık"','Görev: ışık']],
  task:'Başlığı gorunum modülündeki genel fonksiyonu kullanarak döndür. Boşlukları temizleme işini modüle bırak.',
  hints:['gorunum::gorev tam yolu bu kapsamda kullanılabilir.','Özel temizle fonksiyonu modülün içinde kalır.'],
  body:'    gorunum::gorev(ad)',
  reasoning:'Çağıran kod yalnızca modülün dışarı açtığı gorev fonksiyonunu bilir. Özel yardımcı işlevin nasıl çalıştığı modülün sorumluluğudur.',
 }),
 lesson('soyutlama','cargo-test','Cargo ve Birim Testleri','Bir fonksiyonun normal ve sınır durumlarını doğrula.',26,[book('ch11-01-writing-tests')],
  'Bir Rust test fonksiyonu #[test] niteliğiyle işaretlenir. Cargo projesinde cargo test bu fonksiyonları çalıştırır. assert_eq! beklenen ile gerçekleşen değeri karşılaştırır. #[cfg(test)] ile test modülünü yalnızca test derlemesine ekleyebilirsin. Birim testleri küçük bir davranışı yalıtarak doğrular. Bu editörde Test et seçeneği alıştırma fonksiyonunun sonucunu sunucudaki vakalarla karşılaştırır.',
  ['Bir Rust birim testi yaz','Testte tipik girdi ve sınır durumunu kapsa'], {
  name:'kalan',signature:'fn kalan(toplam: u32, biten: u32) -> u32',
  context:`#[cfg(test)]
mod tests {
    use super::kalan;

    #[test]
    fn normal_ve_sinir_durumu() {
        assert_eq!(kalan(7, 3), 4);
        assert_eq!(kalan(2, 7), 0);
    }
}`,
  cases:[['7, 3','4'],['0, 0','0'],['2, 7','0'],['5, 5','0']],
  task:'Kalan görev sayısını hesapla. biten toplamı aşarsa 0 döndür. Cargo projesinde örneği src/main.rs dosyasına koyup cargo test ile verilen birim testi de çalıştır.',
  hints:['u32 negatif sonuç temsil etmez.','saturating_sub, çıkarma alt sınırı aşarsa sonucu sıfıra sabitler.'],
  body:'    toplam.saturating_sub(biten)',
  reasoning:'Normal durumda çıkarma yapılır. Alt sınırı aşan durumda sıfır döndüğü için hem beklenen iş kuralı hem sınır testi karşılanır.',
 }),
 lesson('veri-modelleme','ownership-hata-duzeltme','Ownership · E0382 Hatasını Düzelt','Taşınmış bir String değerini referansla güvenli biçimde kullan.',22,[book('ch04-01-what-is-ownership'),['Rust hata kodu E0382','https://doc.rust-lang.org/error_codes/E0382.html','Rust hata kodları · 2024 edition']],
  'String, Copy uygulamadığı için başka bir bağlamaya atanırsa sahipliği taşınır. Eski bağlamanın yeniden kullanılması E0382 hatasına yol açar. Aynı değeri yalnızca okumak istiyorsan &String ya da &str referansı alabilirsin. Ödünç alma, özgün sahibin değerini geçerli bırakır. Bu alıştırmada hatalı satırı onarıp kodu gerçekten derle.',
  ['E0382 tanısını kod üzerinde bul','Taşınma yerine paylaşımlı referans kullan'],{
  name:'ozet',signature:'fn ozet(ad: String) -> String',
  cases:[['String::from("Rust")','Rust/Rust'],['String::from("ışık")','ışık/ışık'],['String::new()','/']],
  task:'Başlangıç kodu E0382 ile derlenmez. Sahipliği taşımadan ad değerini iki kez kullan ve “ad/ad” metnini döndür.',
  hints:['let yeni = ad ifadesi String değerini taşır.','let yeni = &ad yazarsan yalnızca ödünç alırsın.'],
  incomplete:true,body:'    let yeni = ad;\n    format!("{ad}/{yeni}")',
  solutionBody:'    let yeni = &ad;\n    format!("{ad}/{yeni}")',
  reasoning:'let yeni = &ad ifadesi paylaşımlı referans oluşturur. ad sahip olarak kalır; format! iki bağlamayı da okuyabilir.',
  referenceContext:'',
 }),
 lesson('veri-modelleme','borrowing-hata-duzeltme','Borrowing · E0502 Hatasını Düzelt','Paylaşımlı ve değiştirilebilir erişimi doğru sıraya koy.',24,[book('ch04-02-references-and-borrowing'),['Rust hata kodu E0502','https://doc.rust-lang.org/error_codes/E0502.html','Rust hata kodları · 2024 edition']],
  'Aynı String üzerinde etkin bir paylaşımlı referans varken değiştirilebilir ödünç alma yapılamaz. Derleyici, referansın son kullanımını izler. Okuma işini bitirdikten sonra değiştirmeyi yapabilir veya önce değiştirip sonra yeni bir referans oluşturabilirsin. Hatalı sırayı onarırken çıktıda eklenen ünlemi koru.',
  ['E0502 çatışmasını tanı','Okuma ve değiştirme sırasını güvenli biçimde düzenle'],{
  name:'vurgu',signature:'fn vurgu(ad: &mut String) -> String',
  cases:[['&mut String::from("Rust")','Rust!'],['&mut String::from("ışık")','ışık!'],['&mut String::new()','!']],
  task:'Başlangıç kodu paylaşımlı referans hâlâ kullanılırken String değerini değiştirmeye çalışır. Hatalı sıralamayı düzelt ve güncellenmiş metni döndür.',
  hints:['push çağrısını okumadan önce yapabilirsin.','Dönüş için ad.to_string() kullanabilirsin.'],
  incomplete:true,body:'    let okuma = &*ad;\n    ad.push(\'!\');\n    okuma.to_string()',
  solutionBody:'    ad.push(\'!\');\n    ad.to_string()',
  reasoning:'Önce ad.push(\'!\') ile değiştirme yapılır. Ardından ad.to_string() ile son hâli döndürülür; çakışan referans kalmaz.',
 }),
];

const parser = `enum Komut<'a> {
    Ekle(&'a str),
    Listele,
    Tamamla(usize),
}

fn komut_oku<'a>(arg: &'a [&str]) -> Result<Komut<'a>, &'static str> {
    match arg {
        ["ekle", baslik] if !baslik.trim().is_empty() && !baslik.contains(['\\n', '\\r', '\\t']) => {
            Ok(Komut::Ekle(baslik.trim()))
        }
        ["listele"] => Ok(Komut::Listele),
        ["tamamla", sira] => match sira.parse::<usize>() {
            Ok(sira) if sira > 0 => Ok(Komut::Tamamla(sira)),
            _ => Err("Geçersiz sıra"),
        },
        _ => Err("Geçersiz komut"),
    }
}`;

const storage = `use std::{fs, io, path::Path};

#[derive(Default)]
struct Gorevler(Vec<(bool, String)>);

impl Gorevler {
    fn oku(yol: &Path) -> io::Result<Self> {
        let metin = match fs::read_to_string(yol) {
            Ok(metin) => metin,
            Err(hata) if hata.kind() == io::ErrorKind::NotFound => return Ok(Self::default()),
            Err(hata) => return Err(hata),
        };
        let mut gorevler = Vec::new();
        for satir in metin.lines() {
            let durum = match satir.split_once('\\t') {
                Some(("0", baslik)) if !baslik.trim().is_empty() => (false, baslik),
                Some(("1", baslik)) if !baslik.trim().is_empty() => (true, baslik),
                _ => return Err(io::Error::new(io::ErrorKind::InvalidData, "Bozuk görev satırı")),
            };
            gorevler.push((durum.0, durum.1.to_owned()));
        }
        Ok(Self(gorevler))
    }

    fn yaz(&self, yol: &Path) -> io::Result<()> {
        let mut metin = String::new();
        for (bitti, baslik) in &self.0 {
            metin.push_str(&format!("{}\\t{baslik}\\n", u8::from(*bitti)));
        }
        fs::write(yol, metin)
    }

    fn listele(&self) -> String {
        let mut satirlar = Vec::new();
        for (i, (bitti, baslik)) in self.0.iter().enumerate() {
            let isaret = if *bitti { 'x' } else { ' ' };
            satirlar.push(format!("{} [{isaret}] {baslik}", i + 1));
        }
        if satirlar.is_empty() {
            String::from("Görev yok")
        } else {
            satirlar.join("\\n")
        }
    }
}`;

fundamentals.push(
 lesson('todo-cli','todo-cli-komutlar','Todo CLI 1 · Komutları Ayrıştır','Görev komutlarını bir enum ile modelle.',30,[book('ch12-01-accepting-command-line-arguments'),book('ch06-02-match')],
  'Proje boyunca bir görev listesi uygulaması oluşturacaksın. Terminal sözcükleri String olarak getirir. Ayrıştırıcı, bu sözcükleri uygulamanın anlayabileceği türlere dönüştürür. &[&str] üzerinde dilim kalıpları kullanarak komutun hem adını hem parametre sayısını denetleyebilirsin. Görev sırası kullanıcı için 1’den başlar.',
  ['Komutları veri taşıyan enum ile temsil et','Eksik, fazla ve geçersiz argümanları reddet'], {
  name:'dene',incomplete:true,referenceContext:parser,signature:'fn dene(arg: &[&str]) -> String',
  context:`enum Komut<'a> {
    Ekle(&'a str),
    Listele,
    Tamamla(usize),
}

fn komut_oku<'a>(arg: &'a [&str]) -> Result<Komut<'a>, &'static str> {
    todo!()
}`,
  cases:[['&["ekle", "  Rust oku "]','ekle:Rust oku'],['&["listele"]','listele'],['&["tamamla", "2"]','tamamla:2'],['&["tamamla", "0"]','Geçersiz sıra'],['&["tamamla", "abc"]','Geçersiz sıra'],['&["ekle", " "]','Geçersiz komut'],['&["ekle", "iki\\nsatır"]','Geçersiz komut'],['&["listele", "fazla"]','Geçersiz komut'],['&[]','Geçersiz komut']],
  task:'komut_oku gövdesini tamamla. ekle tek ve boş olmayan bir başlık alır; başlığı trim ile temizle ve içinde satır sonu veya tab varsa reddet. listele argüman almaz. tamamla pozitif bir usize sırası alır. Geçersiz sıra için “Geçersiz sıra”, diğer sorunlar için “Geçersiz komut” döndür. dene, testlerin okuyacağı çıktıyı oluşturur.',
  hints:['match arg içinde ["listele"] ve ["tamamla", sira] dilim kalıplarını kullan.','sira.parse::<usize>() sonucundaki Ok değerine sıfır denetimi ekle.'],
  body:`    match komut_oku(arg) {
        Ok(Komut::Ekle(baslik)) => format!("ekle:{baslik}"),
        Ok(Komut::Listele) => String::from("listele"),
        Ok(Komut::Tamamla(sira)) => format!("tamamla:{sira}"),
        Err(hata) => hata.to_owned(),
    }`,
  reasoning:'Dilim kalıpları komutun biçimini denetler. Komut çözümlendikten sonra ayrı bir match, sonucu görünür metne dönüştürür.',
 }),
 lesson('todo-cli','todo-cli-dosya','Todo CLI 2 · Dosyaya Kaydet','Görevleri UTF-8 dosyadan oku ve yeniden yaz.',38,[book('ch12-02-reading-a-file'),std('std::fs','fs/index')],
  'Bu adım görevleri bir metin dosyasında saklar. Her satırda 0 veya 1 durum kodu, bir tab ve başlık bulunur. read_to_string tüm dosyayı okur. Dosya yoksa boş listeyle başlamak, bozuk bir dosya veya izin hatasını kullanıcıya bildirmek uygundur. fs::write içeriği yeniden yazar. Testlerin kullandığı dosyalar çalıştırıcının her çalıştırmada temizlenen alanındadır.',
  ['Bir dosyayı okuyup Result değerini işle','Veriyi dosyaya yazdıktan sonra yeniden okuyarak doğrula'], {
  name:'kaydet_ve_oku',signature:'fn kaydet_ve_oku(basliklar: &[&str]) -> String',
  context:storage,
  cases:[['&["Rust oku", "Kod yaz"]','1 [ ] Rust oku\n2 [ ] Kod yaz'],['&[]','Görev yok'],['&["🦀 Türkçe"]','1 [ ] 🦀 Türkçe']],
  task:'Başlıkları açık görev olarak Vec içinde topla. todo-depo.txt dosyasına yaz, sonra dosyadan yeniden oku ve listeyi döndür. Girdi başlıklarının boş olmadığını ve tab veya satır sonu içermediğini varsay. Bir I/O hatasında “Dosya hatası” döndür.',
  hints:['Gorevler::default() boş bir liste üretir.','Önce yaz, başarılıysa oku ve dönen yeni Gorevler değerinde listele çağır.'],
  body:`    let mut gorevler = Gorevler::default();
    for &baslik in basliklar {
        gorevler.0.push((false, baslik.to_owned()));
    }
    let yol = Path::new("todo-depo.txt");
    match gorevler.yaz(yol).and_then(|()| Gorevler::oku(yol)) {
        Ok(kayit) => kayit.listele(),
        Err(_) => String::from("Dosya hatası"),
    }`,
  reasoning:'Vec içindeki görevler önce diske yazılır. and_then, yazma başarılıysa yeni bir okuma yapar. Kullanıcıya okunan görevler gösterilir.',
 }),
 lesson('todo-cli','todo-cli-bitirme','Todo CLI 3 · Uygulamayı Tamamla','Ekleme, listeleme ve tamamlama akışını gerçek bir CLI’da birleştir.',45,
  [book('ch12-01-accepting-command-line-arguments'),book('ch12-02-reading-a-file'),std('std::env::args','env/fn.args')],
  'Son adımda komut ayrıştırıcı, dosya deposu ve terminal arayüzü birleşir. Çekirdek fonksiyon dosya yolunu ve argümanları parametre olarak alır. Böylece testler her akışı geçici bir dosyayla sınayabilir. main, std::env::args ile program adını atlar, kalan değerleri çekirdeğe geçirir ve hatalarda sıfırdan farklı bir çıkış kodu verir. Tarayıcıda Çalıştır, örnek akışı gösterir. Yerelde cargo run -- ekle "Rust oku", cargo run -- listele ve cargo run -- tamamla 1 komutlarıyla deneyebilirsin.\n\nKendini sınamak için başlangıç koduna dön ve çözüme bakmadan akışı tamamla. Görev başlığının nerede ödünç alındığını, diske yazmadan önce hangi hataların döndürüldüğünü ve bir görevi bellekte değiştirmekle dosyada kalıcılaştırmak arasındaki farkı açıkla.',
  ['Komutları dosya üzerinde çalışan bir uygulamaya bağla','Ekleme, yeniden okuma, tamamlama ve geçersiz sıra durumlarını doğrula'], {
  name:'senaryo',incomplete:true,referenceContext:`${parser}

${storage}

fn calistir(yol: &Path, arg: &[&str]) -> Result<String, String> {
    let komut = komut_oku(arg)?;
    let mut gorevler = Gorevler::oku(yol).map_err(|hata| hata.to_string())?;
    let mesaj = match komut {
        Komut::Listele => return Ok(gorevler.listele()),
        Komut::Ekle(baslik) => {
            gorevler.0.push((false, baslik.to_owned()));
            "Eklendi"
        }
        Komut::Tamamla(sira) => {
            let gorev = gorevler.0.get_mut(sira - 1).ok_or("Görev bulunamadı")?;
            gorev.0 = true;
            "Tamamlandı"
        }
    };
    gorevler.yaz(yol).map_err(|hata| hata.to_string())?;
    Ok(mesaj.to_owned())
}`,signature:'fn senaryo(komutlar: &[&[&str]]) -> String',
  context:`${parser}

${storage}

fn calistir(yol: &Path, arg: &[&str]) -> Result<String, String> {
    todo!()
}`,
  cases:[
   ['&[&["ekle","Rust oku"], &["listele"], &["tamamla","1"], &["listele"]]','Eklendi\n1 [ ] Rust oku\nTamamlandı\n1 [x] Rust oku'],
   ['&[&["listele"], &["tamamla","2"], &["listele"]]','Görev yok\nGörev bulunamadı\nGörev yok'],
   ['&[&["ekle","ışık"], &["ekle","kod"], &["tamamla","0"], &["tamamla","2"], &["listele"]]','Eklendi\nEklendi\nGeçersiz sıra\nTamamlandı\n1 [ ] ışık\n2 [x] kod'],
   ['&[&["ekle","Oku"], &["tamamla","2"], &["listele"], &["bilinmeyen"]]','Eklendi\nGörev bulunamadı\n1 [ ] Oku\nGeçersiz komut'],
  ],
  task:'calistir gövdesini tamamla. Önce komutu ayrıştır ve mevcut görevleri dosyadan oku. Ekle görevi sona ekler, dosyaya yazar ve “Eklendi” döndürür. Listele yalnızca mevcut listeyi döndürür. Tamamla 1 tabanlı sırayı kullanır, görevi tamamlayıp kaydeder ve “Tamamlandı” döndürür. Sıra yoksa “Görev bulunamadı” hatası dön ve dosyayı değiştirme. Dosya hatalarını Result ile üst kata ilet.',
  hints:['komut_oku(arg)? ile ayrıştır, Gorevler::oku(yol).map_err(|hata| hata.to_string())? ile listeyi aç.','Tamamla dalında get_mut(sira - 1) kullan. Kimlik doğrulaması parser’da yapıldığı için sira en az 1.','Ekle ve tamamla dallarında, başarı metnini döndürmeden önce gorevler.yaz(yol) çağır.'],
  body:`    let yol = Path::new("todo-test.txt");
    if let Err(hata) = fs::remove_file(yol) {
        if hata.kind() != io::ErrorKind::NotFound {
            return hata.to_string();
        }
    }
    let mut sonuclar = Vec::new();
    for arg in komutlar {
        sonuclar.push(calistir(yol, arg).unwrap_or_else(|hata| hata));
    }
    sonuclar.join("\\n")`,
  reasoning:'Önce komutu doğrula, ardından geçerli komutun gerektirdiği dosya işlemini yap. Listeleme dosyayı değiştirmez. Sıra bulunamadığında yazma yapılmadan hata döner. Her çağrıda dosya yeniden açıldığı için komutların arasındaki kalıcılık test edilebilir.',
  main:`fn main() -> std::process::ExitCode {
    let argumanlar: Vec<String> = std::env::args().skip(1).collect();
    let argumanlar: Vec<&str> = argumanlar.iter().map(String::as_str).collect();
    if argumanlar.is_empty() {
        println!("{}", senaryo(&[&["ekle", "Rust oku"], &["listele"], &["tamamla", "1"], &["listele"]]));
        return std::process::ExitCode::SUCCESS;
    }
    match calistir(Path::new("todo.txt"), &argumanlar) {
        Ok(mesaj) => { println!("{mesaj}"); std::process::ExitCode::SUCCESS }
        Err(hata) => { eprintln!("{hata}"); std::process::ExitCode::FAILURE }
    }
}`,
 }),
);

const examples = {
 slices: `fn main() {
    let renkler = ["turuncu", "mavi", "yeşil"];
    let ilk_iki: &[&str] = &renkler[..2];
    println!("{ilk_iki:?}");
}`,
 'struct-ve-metotlar': `struct Sayac { deger: u32 }

impl Sayac {
    fn artir(&mut self) { self.deger += 1; }
}

fn main() {
    let mut sayac = Sayac { deger: 0 };
    sayac.artir();
    println!("{}", sayac.deger);
}`,
 'enum-ve-option': `fn main() {
    let sayilar = [4, 8];
    if let Some(ilk) = sayilar.first() {
        println!("İlk sayı: {ilk}");
    }
}`,
 'pattern-matching': `fn main() {
    let konum = (0, 8);
    match konum {
        (0, y) if y > 0 => println!("Dikey eksende, yukarıda"),
        (0, _) => println!("Dikey eksende"),
        (x, y) => println!("({x}, {y})"),
    }
}`,
 'result-ve-hata-yonetimi': `fn sonraki(girdi: &str) -> Result<u8, std::num::ParseIntError> {
    let sayi = girdi.parse::<u8>()?;
    Ok(sayi.saturating_add(1))
}

fn main() {
    println!("{:?}", sonraki("12"));
    println!("{:?}", sonraki("pas"));
}`,
 vektorler: `fn main() {
    let mut renkler = vec!["turuncu"];
    renkler.push("yeşil");
    for renk in &renkler {
        println!("{renk}");
    }
    println!("Toplam {}", renkler.len());
}`,
 'string-ve-utf8': `fn main() {
    let mut metin = String::from("ışık");
    metin.push('!');
    println!("{} bayt", metin.len());
    println!("{} skaler değer", metin.chars().count());
}`,
 hashmap: `use std::collections::HashMap;

fn main() {
    let mut fiyatlar = HashMap::new();
    fiyatlar.insert("kitap", 40);
    let fiyat = fiyatlar.get("kitap").copied().unwrap_or(0);
    println!("{fiyat}");
}`,
 generics: `struct Kutu<T> { icerik: T }

fn main() {
    let sayi = Kutu { icerik: 3 };
    let kelime = Kutu { icerik: "Rust" };
    println!("{} {}", sayi.icerik, kelime.icerik);
}`,
 traits: `trait Alan {
    fn alan(&self) -> u32;
}

struct Kare(u32);
impl Alan for Kare {
    fn alan(&self) -> u32 { self.0 * self.0 }
}

fn yaz(sekil: &impl Alan) {
    println!("{}", sekil.alan());
}

fn main() { yaz(&Kare(3)); }`,
 lifetimes: `fn gecerli_ad<'a>(ad: &'a str, yedek: &'a str) -> &'a str {
    if ad.is_empty() { yedek } else { ad }
}

fn main() {
    let yedek = String::from("Misafir");
    println!("{}", gecerli_ad("", &yedek));
}`,
 moduller: `mod renk {
    pub fn varsayilan() -> &'static str { "turuncu" }
}

use self::renk::varsayilan;

fn main() { println!("{}", varsayilan()); }`,
 'cargo-test': `fn iki_kat(deger: i32) -> i32 { deger * 2 }

#[cfg(test)]
mod tests {
    use super::iki_kat;

    #[test]
    fn negatif_sayi() { assert_eq!(iki_kat(-3), -6); }
}

fn main() { println!("{}", iki_kat(4)); }`,
 'todo-cli-komutlar': `fn main() {
    let arg = ["etiket", "Rust"];
    match arg.as_slice() {
        ["etiket", deger] => println!("[{deger}]"),
        _ => println!("Geçersiz komut"),
    }
}`,
 'todo-cli-dosya': `fn main() -> std::io::Result<()> {
    std::fs::write("ornek.txt", "Rust öğren\\n")?;
    let metin = std::fs::read_to_string("ornek.txt")?;
    print!("{metin}");
    Ok(())
}`,
 'todo-cli-bitirme': `fn main() {
    let arg = std::env::args().nth(1);
    match arg.as_deref() {
        Some("yardim") | None => println!("Komutlar: ekle, listele, tamamla"),
        Some(diger) => println!("Seçilen komut: {diger}"),
    }
}`,
};
for (const item of fundamentals) item.example = examples[item.slug] || item.reference;

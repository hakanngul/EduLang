import { lesson } from './fundamentals.mjs'

const giris = 'actix-otel-giris'
const orta = 'actix-otel-orta'
const ileri = 'actix-otel-ileri'

export const actixCourse = {
 id: 'actix-otel',
 title: 'Actix Web ile Otel Rezervasyonu',
 description: 'Oda listelemeden çakışma denetimine, iptale ve eşzamanlı rezervasyonlara kadar üç seviyede bir otel API’si geliştir. Tarayıcıda iş kurallarını çalıştır, indirilebilir Cargo projesinde gerçek Actix Web uçlarını test et.',
 modules: [
  [giris, 'Giriş · Uçlar, Girdi ve Tarih'],
  [orta, 'Orta · Müsaitlik, Çakışma ve İptal'],
  [ileri, 'İleri · Paylaşılan Durum, Eşzamanlılık ve Test'],
 ],
}

const belgeler = (ad, sayfa) => [`Actix Web · ${ad}`, `https://actix.rs/docs/${sayfa}/`, 'Actix Web 4.11.0']
const apiler = (ad, sayfa) => [`Actix Web · ${ad}`, `https://docs.rs/actix-web/4.11.0/actix_web/${sayfa}.html`, 'Actix Web 4.11.0']
const mutex = ['Rust standart kütüphanesi · Mutex', 'https://doc.rust-lang.org/1.91.1/std/sync/struct.Mutex.html', 'Rust 1.91.1']
const conflict = ['RFC 9110 · 409 Conflict', 'https://www.rfc-editor.org/rfc/rfc9110.html#name-409-conflict', 'RFC 9110']

function ders(modul, slug, title, summary, minutes, sources, explanation, goals, config, example) {
 const item = lesson(modul, `actix-otel-${slug}`, title, summary, minutes, sources,
  `${explanation} Tarayıcı alıştırması standart Rust ile iş kuralını sınar. Actix Web’i yerelde kursun Cargo projesiyle çalıştır.`,
  goals, config)
 return { ...item, example }
}

export const actixLessons = [
 ders(giris, 'rotalar', 'İlk Actix Web Rotası ve Oda Listesi', 'Oda ve sağlık uçları için yöntem ile yol eşleşmesini tanımla.', 22,
  [belgeler('İlk uygulama','getting-started'), belgeler('Uygulama','application')],
  'Yerel projede HttpServer bir App fabrikası alır. App içinde route kaydı, bir HTTP yöntemi ile yolu bir handler’a bağlar. GET /odalar oda envanterini, GET /saglik uygulamanın cevap verdiğini gösteren metni sunar. POST /rezervasyonlar yeni bir kayıt oluşturur. Uygulamadaki gerçek Actix rotalarını src/lib.rs içindeki rotalar işlevinde görebilirsin.',
  ['Yol ve yöntemi ayrı değerlendir','Uçların görevini bir sözleşmeyle belirle'], {
  name:'eylem', signature:'fn eylem(yontem: &str, yol: &str) -> &\'static str',
  cases:[['"GET", "/odalar"','odalar'],['"GET", "/saglik"','saglik'],['"POST", "/rezervasyonlar"','olustur'],['"POST", "/odalar"','yontem_yok'],['"GET", "/baska"','yol_yok']],
  task:'Üç desteklenen yöntem-yol çiftini eyleme dönüştür. Yol tanıdık ama yöntem yanlışsa yontem_yok, başka bir yolsa yol_yok döndür. Bu tablo iş kuralı için küçük bir modeldir.',
  hints:['(yontem, yol) tuple’ını match ile eşleştir.','Desteklenen çiftleri, kalan tanıdık yollardan önce yaz.'],
  body:`    match (yontem, yol) {
        ("GET", "/odalar") => "odalar",
        ("GET", "/saglik") => "saglik",
        ("POST", "/rezervasyonlar") => "olustur",
        (_, "/odalar" | "/saglik" | "/rezervasyonlar") => "yontem_yok",
        _ => "yol_yok",
    }`,
  reasoning:'Daha özel eşleşmeler önce gelir. Gerçek Actix örneği bu iş mantığını framework’ün rota kayıtları ve yöntem korumaları ile birleştirir.',
 },`fn main() {
    let istek = ("GET", "/saglik");
    let mut sonuc = "bulunamadı";
    if istek == ("GET", "/saglik") {
        sonuc = "otel hazır";
    }
    println!("{sonuc}");
}`),
 ders(giris, 'girdi', 'JSON Girdisi ve Hata Yanıtları', 'Rezervasyon için misafir adını doğrula ve uygun HTTP durumunu seç.', 24,
  [belgeler('Extractor’lar','extractors'), belgeler('Hata yanıtları','errors')],
  'Actix Web’de web::Json<T>, JSON istek gövdesini Serde ile T türüne dönüştüren bir extractor’dır. Ayrıştırma başarılı olsa bile iş kuralları ayrıca denetlenir. Bu projede baştaki ve sondaki boşlukları temizlenen misafir adı 1–80 Unicode skaler değeri içermeli. Geçersiz girdi 400, bilinmeyen oda 404, oluşturulan rezervasyon 201 döndürür. Yanıttaki Location başlığı yeni kaydın yolunu gösterir.',
  ['Gövde ayrıştırmasını iş kuralı doğrulamasından ayır','Oluşturma ve doğrulama yanıtlarını ayırt et'], {
  name:'girdi_kodu', signature:'fn girdi_kodu(misafir: &str, oda_var: bool) -> u16',
  cases:[['"  Ada  ", true','201'],['"   ", true','400'],['"ışık", false','404'],['"", false','400'],['&"a".repeat(80), true','201'],['&"é".repeat(81), true','400']],
  task:'Misafir adını temizle. Boş veya 80 karakterden uzunsa 400 döndür. Sonra oda yoksa 404, aksi hâlde 201 döndür. Karakter sayısı için bayt uzunluğu kullanma.',
  hints:['trim, baştaki ve sondaki boşlukları atar.','chars().count() Unicode skaler değerlerini sayar.'],
  body:`    let temiz = misafir.trim();
    if !(1..=80).contains(&temiz.chars().count()) {
        return 400;
    }
    if oda_var { 201 } else { 404 }`,
  reasoning:'Çok baytlı metinlerde len() baytları sayar. İş kuralı karakterleri saydığı için chars() seçilir. 201, girdi geçerliyken ve oda bulunmuşken oluşturma sonucunu temsil eder.',
 },`fn main() {
    let alan = "  Işık  ";
    let temiz = alan.trim();
    println!("{temiz}: {} karakter", temiz.chars().count());
}`),
 ders(giris, 'tarihler', 'Gerçek Tarih ve Konaklama Aralığı', 'Takvim gününü doğrula ve çıkışın girişten sonra olmasını sağla.', 32,
  [belgeler('Extractor’lar','extractors'), ['Rust · FromStr','https://doc.rust-lang.org/1.91.1/std/str/trait.FromStr.html','Rust 1.91.1']],
  'Yerel projede Tarih türü yalnızca doğrulanmış YYYY-MM-DD metinlerinden oluşturulur. Ayın uzunluğu sabit değildir. Şubat, yıl dörde bölünüyorsa 29 gündür. Yıl yüze bölünüyorsa dörde bölünebilmesi yetmez, dört yüze de bölünmesi gerekir. Takvim günü doğrulandıktan sonra ayrı bir kural çıkışın girişten sonra gelmesini zorunlu kılar. Otelde aynı gün giriş ve çıkış, sıfır gecelik bir aralıktır.',
  ['Artık yılı doğru belirle','Gün doğrulamasını aralık doğrulamasından ayır'], {
  name:'tarih_gecerli', signature:'fn tarih_gecerli(yil: u16, ay: u8, gun: u8) -> bool',
  cases:[['2028, 2, 29','true'],['1900, 2, 29','false'],['2000, 2, 29','true'],['2027, 4, 31','false'],['2027, 12, 31','true'],['2027, 0, 1','false'],['2027, 3, 0','false'],['0, 1, 1','false']],
  task:'Yıl 1–9999 arasındaysa ayın uzunluğunu hesapla. Gün 1 ile o ayın son günü arasında ise true döndür. Artık yıl kuralını uygula.',
  hints:['4, 6, 9 ve 11. aylar 30 gün sürer.','Artık yılı hesaplamak için % 4, % 100 ve % 400 sonuçlarını kullan.'],
  body:`    if !(1..=9999).contains(&yil) {
        return false;
    }
    let artik = yil % 4 == 0 && (yil % 100 != 0 || yil % 400 == 0);
    let son_gun = match ay {
        2 if artik => 29,
        2 => 28,
        4 | 6 | 9 | 11 => 30,
        1 | 3 | 5 | 7 | 8 | 10 | 12 => 31,
        _ => return false,
    };
    (1..=son_gun).contains(&gun)`,
  reasoning:'Takvim aralığı ve ayrıştırma ayrı sorumluluklardır. Gün ve ay geçerli olsa bile iki tarih arasında sıfır veya negatif gece olmamalıdır.',
 },`fn main() {
    let giris = "2027-07-01";
    let cikis = "2027-07-05";
    // Doğrulanmış, sıfır dolgulu ISO günleri kronolojik sıralanır.
    println!("Giriş çıkıştan önce: {}", giris < cikis);
}`),
 ders(orta, 'cakisma', 'Yarım Açık Aralık ve Çakışma', 'Ardışık rezervasyonlara izin ver, aynı geceyi iki kez satma.', 30,
  [conflict, ['Rust · Range','https://doc.rust-lang.org/1.91.1/std/ops/struct.Range.html','Rust 1.91.1']],
  'Bir konaklamayı [giriş, çıkış) şeklinde düşün. Giriş gecesi dahildir, çıkış tarihi hariçtir. 1–4 Temmuz ile 4–6 Temmuz çakışmaz. Ancak 3–5 Temmuz birinci aralığa girer. İki aralık, her bir başlangıç ötekinin bitişinden kesin biçimde önceyse çakışır. Başka bir rezervasyon yüzünden oda satılamadığında gerçek HTTP uç noktası 409 döndürür.',
  ['Çıkış gününü aralıktan çıkar','İki tarih aralığını simetrik olarak karşılaştır'], {
  name:'cakisma', signature:'fn cakisma(ilk: (u16, u16), ikinci: (u16, u16)) -> bool',
  cases:[['(1, 4), (4, 6)','false'],['(1, 4), (3, 5)','true'],['(3, 5), (1, 4)','true'],['(2, 6), (3, 4)','true'],['(1, 4), (1, 4)','true'],['(2, 2), (1, 4)','false']],
  task:'Tamsayı günlerle temsil edilen iki yarım açık aralığın çakışıp çakışmadığını hesapla. Boş veya ters aralık geldiğinde false döndür. Gerçek API boş ya da ters aralığı 400 ile reddeder.',
  hints:['Geçerlilik için her başlangıcın kendi bitişinden önce olmasını iste.','Günler eşitse çıkış ve giriş arasında çakışma yoktur.'],
  body:`    let (a, b) = ilk;
    let (c, d) = ikinci;
    a < b && c < d && a < d && c < b`,
  reasoning:'Kesin küçüktür karşılaştırması, bir rezervasyonun çıkış tarihinde yenisinin başlamasını mümkün kılar.',
 },`fn main() {
    let ilk = 1..4;
    println!("3. gece satıldı: {}", ilk.contains(&3));
    println!("4. gece satıldı: {}", ilk.contains(&4));
}`),
 ders(orta, 'musaitlik', 'Sorgu Parametreleri ve Müsait Oda Arama', 'Verilen tarih aralığında boş kalan oda kimliklerini bul.', 29,
  [apiler('Query','web/struct.Query'), belgeler('Extractor’lar','extractors')],
  'GET /odalar?giris=2027-07-01&cikis=2027-07-04, yerel projede web::Query<T> ile tarih parametrelerini alır. İki tarih birlikte verilirse oda envanteri filtrelenir, ikisi de yoksa envanter gösterilir, yalnızca biri verilirse 400 döner. Bir odanın müsait olması için o odaya ait hiçbir etkin rezervasyon yeni aralıkla çakışmamalıdır. Arama anı ile rezervasyon anı arasında durum değişebileceği için POST ayrıca kontrol eder.',
  ['Yalnızca etkin rezervasyonları kontrol et','İki oda için bağımsız müsaitlik kararı ver'], {
  name:'musait_odalar', signature:'fn musait_odalar(odalar: &[u32], kayitlar: &[(u32, u16, u16, bool)], giris: u16, cikis: u16) -> String',
  cases:[['&[101, 102], &[(101, 1, 4, true)], 3, 5','102'],['&[101, 102], &[(101, 1, 4, true)], 4, 5','101,102'],['&[101], &[(101, 1, 4, false)], 1, 4','101'],['&[101], &[(101, 1, 4, true)], 2, 3',''],['&[], &[], 1, 3','']],
  task:'Her kayıt (oda_id, giriş, çıkış, etkin) biçimindedir. Uygun oda kimliklerini girdideki sırayla virgülle birleştir. Hiç oda yoksa boş metin döndür. Geçerli tarih aralığı verildiğini varsay.',
  hints:['Dıştaki filter her oda için çalışır.','any ile odayı meşgul eden tek bir etkin kayıt olup olmadığını bul.'],
  body:`    odalar.iter()
        .filter(|&&oda| !kayitlar.iter().any(|&(id, a, b, etkin)| {
            oda == id && etkin && giris < b && a < cikis
        }))
        .map(u32::to_string)
        .collect::<Vec<_>>()
        .join(",")`,
  reasoning:'Oda kimliği ve etkinlik kontrol edilmeden yalnızca tarihe bakmak başka odaların veya iptal edilen kayıtların müsaitliği bozmasına yol açar.',
 },`fn main() {
    let odalar = [101, 102, 103];
    let dolu = [102];
    let musait: Vec<_> = odalar.iter().filter(|oda| !dolu.contains(oda)).collect();
    println!("{musait:?}");
}`),
 ders(orta, 'iptal', 'İptal ve Tekrarlanabilir DELETE', 'İptal edilen rezervasyonun odayı yeniden müsait kılmasını sağla.', 25,
  [belgeler('URL dağıtımı','url-dispatch'), ['RFC 9110 · İdempotent yöntemler','https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods','RFC 9110']],
  'Yerel projede DELETE /rezervasyonlar/{id}, web::Path<u64> ile rezervasyon kimliğini alır. Kayıt mevcutsa iptal bayrağı true yapılır ve 204 döndürülür. İkinci çağrı aynı durumu korur. Bu davranış idempotenttir. Bilinmeyen kimlik 404 döndürür. İptal edilen kayıt geçmişte kalır ve çakışma kontrolüne katılmaz.',
  ['Kimliğe göre doğru kaydı güncelle','Aynı iptalin tekrar uygulanmasını güvenli kıl'], {
  name:'iptal_et', signature:'fn iptal_et(id: u64, adet: u8) -> String',
  cases:[['1, 1','204:iptal'],['1, 2','204:iptal'],['1, 0','0:etkin'],['9, 1','404:etkin'],['9, 3','404:etkin']],
  task:'Başlangıçta yalnızca id=1 kaydı etkin olsun. Verilen id için adet kadar iptal uygula. Son çağrının kodunu ve 1 numaralı kaydın durumunu kod:iptal veya kod:etkin biçiminde döndür. Çağrı yoksa kod 0 olur.',
  hints:['İptal sırasında bayrağı tersine çevirme, false değerini ata.','id eşleşmiyorsa çağrı 404 döndürmeli ve durum değişmemeli.'],
  body:`    let mut etkin = true;
    let mut kod = 0;
    for _ in 0..adet {
        if id == 1 {
            etkin = false;
            kod = 204;
        } else {
            kod = 404;
        }
    }
    format!("{kod}:{}", if etkin { "etkin" } else { "iptal" })`,
  reasoning:'İkinci iptal, etkinlik durumunu geri çevirmediği için ilk iptal ile aynı sonuca ulaşır.',
 },`fn main() {
    let mut durumlar = [true, true];
    durumlar[0] = false;
    durumlar[0] = false;
    println!("Etkin kayıt: {}", durumlar.iter().filter(|&&durum| durum).count());
}`),
 ders(ileri, 'durum', 'Worker’lar Arasında Paylaşılan Otel Durumu', 'Uygulama fabrikası ile paylaşılan state arasındaki sınırı kur.', 30,
  [belgeler('Sunucu ve worker’lar','server'), apiler('Data','web/struct.Data'), mutex],
  'HttpServer::new içindeki uygulama fabrikası worker başına App kurabilir. Her çağrıda yeni bir otel oluşturursan worker’lar ayrı envanter görür. Yerel projede web::Data<Mutex<Otel>> fabrikadan önce oluşturulur ve Data her App için klonlanır. Data kendi Arc paylaşımını sağlar. Tarayıcı alıştırmasında aynı kavramı Arc ve Mutex ile iki iş parçacığında denersin.',
  ['Sahibi çoğaltırken veriyi paylaş','Kısa değişiklikleri Mutex ile sıraya al'], {
  name:'sayac', signature:'fn sayac(ilk: u32, ikinci: u32) -> u32',
  context:'use std::sync::{Arc, Mutex};',
  cases:[['2, 3','5'],['0, 11','11'],['0, 0','0'],['4, 4','8']],
  task:'0 değerinde tek paylaşılan sayaç oluştur. İki iş parçacığı sayaca ilk ve ikinci değerleri eklesin. İkisi de tamamlanınca son değeri döndür.',
  hints:['Her iş parçacığına Arc::clone ile aynı sayacı taşı.','lock ve join sonuçlarını bu kontrollü örnekte unwrap ile açabilirsin.'],
  body:`    let sayac = Arc::new(Mutex::new(0));
    let is = |artis| {
        let ortak = Arc::clone(&sayac);
        std::thread::spawn(move || { *ortak.lock().unwrap() += artis; })
    };
    let a = is(ilk);
    let b = is(ikinci);
    a.join().unwrap();
    b.join().unwrap();
    let sonuc = *sayac.lock().unwrap();
    sonuc`,
  reasoning:'İki Arc aynı Mutex’i işaret eder. Ekleme guard hayattayken yapıldığı için biri ötekinin güncellemesini kaybetmez.',
 },`use std::sync::Arc;
fn main() {
    let oda = Arc::new(101);
    let gorunum = Arc::clone(&oda);
    println!("Aynı oda kaydı: {}", Arc::ptr_eq(&oda, &gorunum));
}`),
 ders(ileri, 'yaris', 'Son Oda Yarışı ve Atomik Rezervasyon', 'Müsaitlik kontrolü ile kayıt eklemeyi aynı kilit altında yap.', 34,
  [mutex, conflict, belgeler('Sunucu ve worker’lar','server')],
  'Ayrı iki işlemde önce sorgulayıp sonra yazarsan iki istek de odayı boş görebilir. Yerel projede Mutex guard alınır, oda çakışması kontrol edilir ve rezervasyon aynı kritik bölümde eklenir. Guard bir await boyunca tutulmaz. Bu çözüm tek süreç için geçerlidir. Birden çok sunucu ve kalıcı veri için çakışma kuralı ortak veritabanında transaction ve kısıtlarla güvenceye alınmalıdır.',
  ['Kontrol ile yazmayı ayırınca doğan yarışı açıkla','İki denemeden yalnızca birinin başarılı olmasını test et'], {
  name:'son_oda', signature:'fn son_oda(dolu_baslangic: bool, aday_sayisi: usize) -> String',
  context:'use std::sync::Mutex;',
  cases:[['false, 2','1 olustu, 1 dolu'],['true, 2','0 olustu, 2 dolu'],['false, 0','0 olustu, 0 dolu'],['false, 4','1 olustu, 3 dolu']],
  task:'Aday başına bir iş parçacığı başlat. Tek bir Mutex altında boşluğu kontrol et ve oda boşsa aynı guard ile dolu yap. Her adayın sonucunu sayıp “1 olustu, 1 dolu” biçiminde döndür. Testler en fazla dört aday gönderir.',
  hints:['std::thread::scope ile aynı Mutex referansını paylaş.','Mutex guard’ını kontrol ve atama tamamlanana kadar bırakma.'],
  body:`    let oda = Mutex::new(dolu_baslangic);
    let olusan = std::thread::scope(|scope| {
        let isler: Vec<_> = (0..aday_sayisi).map(|_| scope.spawn(|| {
            let mut dolu = oda.lock().unwrap();
            if *dolu {
                false
            } else {
                *dolu = true;
                true
            }
        })).collect();
        isler.into_iter().map(|is| is.join().unwrap()).filter(|&basarili| basarili).count()
    });
    format!("{olusan} olustu, {} dolu", aday_sayisi - olusan)`,
  reasoning:'Hangi adayın kazandığı önemli değildir. Oda boş başlamışsa bir aday kazanır, daha sonra kilidi alanlar artık dolu görür.',
 },`use std::sync::Mutex;
fn main() {
    let bos = Mutex::new(true);
    let mut durum = bos.lock().unwrap();
    if *durum {
        *durum = false;
        println!("Oda ayrıldı");
    }
}`),
 ders(ileri, 'sozlesme', 'HTTP Sözleşmesini Uçtan Uca Test Et', 'Başarı, çakışma, iptal ve yeniden rezervasyonu sırayla doğrula.', 34,
  [belgeler('Test','testing'), apiler('TestRequest','test/struct.TestRequest')],
  'Yerel projede actix_web::test::init_service bir App örneğini dinleme portu açmadan hazırlar. TestRequest istek üretir, call_service gerçek Actix handler’ını ve extractor’ları çalıştırır. İyi bir test yalnızca başarılı ilk çağrıyı denetlemez. Aynı odayı yeniden ayırma 409, iptal 204, iptal sonrası yeni rezervasyon 201 üretmelidir. Bu alıştırma diziyi standart Rust ile modeller, indirilen projedeki testler gerçek HTTP yanıtlarını denetler.',
  ['Bir iş akışını sıralı HTTP durumları olarak ifade et','Hata sonrasında durumun değişmediğini doğrula'], {
  name:'akis', signature:'fn akis(eylemler: &[&str]) -> String',
  cases:[['&["ayir", "ayir", "iptal", "ayir"]','201,409,204,201'],['&["iptal", "ayir", "iptal", "iptal"]','404,201,204,204'],['&["yok", "ayir"]','400,201'],['&[]','']],
  task:'Bir odada ayir eylemini uygula. Doluysa 409, boşsa 201 döndür. iptal eylemi daha önce rezervasyon yoksa 404, varsa mevcut kaydı iptal ederek veya iptal durumunu koruyarak 204 döndürsün. Bilinmeyen eylem 400 döndürsün. Kodları virgülle birleştir.',
  hints:['Daha önce kayıt olup olmadığı ile odanın şu anda dolu olup olmadığını ayrı tut.','Model tek bir etkin kayıt izler, gerçek API her rezervasyon için ayrı kimlik verir.'],
  body:`    let mut kayit_var = false;
    let mut dolu = false;
    let kodlar = eylemler.iter().map(|&eylem| match eylem {
        "ayir" if dolu => "409",
        "ayir" => {
            kayit_var = true;
            dolu = true;
            "201"
        }
        "iptal" if kayit_var => {
            dolu = false;
            "204"
        }
        "iptal" => "404",
        _ => "400",
    }).collect::<Vec<_>>();
    kodlar.join(",")`,
  reasoning:'Çakışma 409 döndürürken durumu değiştirmez. İptal sonrası yeni bir rezervasyon odayı yeniden doldurabilir.',
 },`fn main() {
    let gozlenen = [201, 409, 204, 201];
    assert_eq!(gozlenen[1], 409);
    println!("Akış {} adımda doğrulandı.", gozlenen.len());
}`),
]

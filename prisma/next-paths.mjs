import { axumLevels } from './axum-levels.mjs';
import { lesson } from './fundamentals.mjs';

export const pathways = [
 {id:'orta-seviye',title:'Orta Seviye Rust ve Async',description:'Todo listesini iterator’larla işle, test edilebilir modüller yaz ve Tokio ile async görevleri yönet.',
  modules:[['orta-kod','Iterator, closure ve test'],['tokio-async','Futures ve Tokio']]},
 {id:'axum-todo',title:'Axum ile Todo API',description:'Todo CLI’yi giriş, orta ve ileri seviyede geliştir. HTTP sözleşmesinden PostgreSQL, middleware ve SSE’ye ilerle.',
  modules:[['axum-http','Giriş · HTTP, Router ve Extractor’lar'],['axum-postgres','Orta · PostgreSQL, Sayfalama ve Test'],['axum-ileri','İleri · Middleware, Yaşam Döngüsü ve SSE']]},
];

const book = (chapter, title) => [title,`https://doc.rust-lang.org/book/${chapter}.html`,'Rust 2024 · Rust Book'];
const tokio = (path, title) => [title,`https://docs.rs/tokio/1.48.0/tokio/${path}.html`,'Tokio 1.48.0'];
const axum = (path, title) => [title,`https://docs.rs/axum/0.8.7/axum/${path}.html`,'Axum 0.8.7'];
const runtime = `fn runtime() -> tokio::runtime::Runtime {
    tokio::runtime::Builder::new_current_thread().enable_time().build().unwrap()
}`;

function add(module,slug,title,summary,minutes,sources,explanation,objectives,config,example,profile) {
 const item=lesson(module,slug,title,summary,minutes,sources,explanation,objectives,config);
 item.example=example;
 if (profile) item.tests.profile=profile;
 return item;
}

export const nextLessons = [
 add('orta-kod','iterator-filtreleme','Iterator ve Closure','Todo kayıtlarını ödünç al, filtrele ve dönüştür.',30,
  [book('ch13-01-closures','Rust Book · Closures'),book('ch13-02-iterators','Rust Book · Iterators')],
  'iter() koleksiyondan referanslar üretir. filter, predicate olarak adlandırılan bool döndüren bir closure ile elemanları seçer. map kalan elemanları dönüştürür. Bu adaptörler tembeldir; collect ya da count gibi bir tüketici çalışana kadar elemanlar işlenmez. Closure çevresindeki değerleri ödünç alabilir veya sahiplenebilir. Bu örnekte arama metni yalnızca okunur.',
  ['iter ve into_iter arasındaki sahiplik farkını açıkla','filter, map ve collect ile bir işlem zinciri kur'], {
   name:'acik_basliklar',signature:'fn acik_basliklar(gorevler: &[(&str, bool)], aranan: &str) -> String',
   cases:[['&[("Rust oku", false), ("Rust yaz", true), ("API yaz", false)], "Rust"','Rust oku'],['&[("Oku", false), ("Yaz", false)], ""','Oku, Yaz'],['&[], "Rust"',''],['&[("Oku", true)], ""','']],
   task:'Tamamlanmamış ve başlığında aranan metin geçen görevleri seç. Başlıkları korunan sırayla virgül ve boşlukla birleştir.',
   hints:['iter() ile ödünç al.','filter için !bitti ve baslik.contains(aranan) koşullarını kullan.'],
   body:`    gorevler.iter()
        .filter(|(baslik, bitti)| !bitti && baslik.contains(aranan))
        .map(|(baslik, _)| *baslik)
        .collect::<Vec<_>>()
        .join(", ")`,
   reasoning:'Arama metni closure tarafından ödünç alınır. Vec yalnızca başlık referanslarını toplar. Son String join ile üretilir.',
  },`fn main() {
    let sonuc: Vec<_> = [1, 2, 3, 4].iter().filter(|&&n| n % 2 == 0).map(|n| n * 10).collect();
    println!("{sonuc:?}");
}`),
 add('orta-kod','kutuphane-entegrasyon-testleri','Kütüphane ve Entegrasyon Testleri','Uygulama mantığını ayır ve genel API üzerinden test et.',30,
  [book('ch11-03-test-organization','Rust Book · Test düzeni'),book('ch07-02-defining-modules-to-control-scope-and-privacy','Rust Book · Modüller')],
  'Kütüphane kodu src/lib.rs içinde bulunabilir. Terminal uygulaması src/main.rs içinden bu kütüphaneyi kullanır. tests dizinindeki entegrasyon testleri ayrı crate olarak derlenir ve kütüphaneye dış kullanıcı gibi yalnızca genel API üzerinden erişir. Özel yardımcıları içerde tutup çıktısı gözlenebilen bir işleve test yazmak, iç yapıyı değiştirmeyi kolaylaştırır.',
  ['İş mantığını tüketilebilir bir modüle ayır','Genel davranış, sınır durumu ve hata için test düşün'], {
   name:'goster',signature:'fn goster(sira: usize, basliklar: &[&str]) -> String',
   context:`mod gorevler {
    pub fn bul<'a>(sira: usize, basliklar: &'a [&str]) -> Option<&'a str> {
        let indeks = sira.checked_sub(1)?;
        basliklar.get(indeks).copied()
    }
}`,
   cases:[['1, &["Oku", "Yaz"]','Oku'],['2, &["Oku", "Yaz"]','Yaz'],['0, &["Oku"]','Görev yok'],['2, &["Oku"]','Görev yok']],
   task:'Modülün genel bul fonksiyonunu çağır. Görev varsa başlığı, yoksa “Görev yok” metnini döndür. Verilen vakaları test ederken modülün içindeki indeksi kullanma.',
   hints:['Bir modül fonksiyonu gorevler::bul ile çağrılır.','unwrap_or varsayılan bir &str döndürebilir.'],
   body:'    gorevler::bul(sira, basliklar).unwrap_or("Görev yok").to_owned()',
   reasoning:'Testler sıfır, sınır dışı ve geçerli sıra durumlarını genel API üzerinden ölçer. Depodaki indeksleme kararı bu API’nin arkasında kalır.',
  },`pub fn baslik_gecerli(baslik: &str) -> bool { !baslik.trim().is_empty() }

fn main() {
    assert!(baslik_gecerli("Rust"));
    assert!(!baslik_gecerli(" "));
}

// Bir Cargo projesinde fonksiyon src/lib.rs dosyasına taşınabilir.
// tests/baslik.rs dosyası kütüphaneyi adıyla içe aktararak #[test] çalıştırabilir.`),
 add('tokio-async','future-ve-await','Future ve async/await','Future oluşturma ile çalıştırma arasındaki farkı gör.',28,
  [book('ch17-01-futures-and-syntax','Rust Book · Futures ve async sözdizimi'),tokio('runtime/struct.Runtime','Tokio · Runtime')],
  'async fn çağrısı bir Future üretir. Future yürütücü tarafından poll edilince ilerler. .await, Future hazır olana kadar mevcut async görevin duraklayabilmesine izin verir. Tokio’nun block_on çağrısı senkron giriş noktasını async koda bağlar. Bir async işin içinde bloklayan I/O veya thread::sleep kullanmak, aynı yürütücüdeki diğer görevleri geciktirebilir.',
  ['async fn çağrısının bir Future olduğunu açıkla','İki Future’ı aynı async blokta await et'], {
   name:'etiketleri_birlestir',signature:'fn etiketleri_birlestir(ilk: &str, ikinci: &str) -> String',
   context:`${runtime}

async fn etiket(ad: &str) -> String { format!("[{ad}]") }`,
   cases:[['"Oku", "Yaz"','[Oku] [Yaz]'],['"ışık", ""','[ışık] []'],['"", ""','[] []']],
   task:'İki etiketi runtime().block_on içindeki bir async blokta ayrı ayrı await et. Etiketleri tek boşlukla birleştir.',
   hints:['block_on(async { ... }) bir değer döndürebilir.','etiket(ilk).await çağrısı String verir.'],
   body:`    runtime().block_on(async {
        let sol = etiket(ilk).await;
        let sag = etiket(ikinci).await;
        format!("{sol} {sag}")
    })`,
   reasoning:'Etiket fonksiyonları çağrıda Future oluşturur. await sonuçları alır. İkinci çağrı bu örnekte birinci tamamlandıktan sonra yapılır.',
  },`${runtime}
async fn sayi() -> u32 { 21 }
fn main() { println!("{}", runtime().block_on(async { sayi().await * 2 })); }`,'async'),
 add('tokio-async','tokio-gorevler','Tokio Görevleri','spawn ile ayrı görev başlat ve sonucunu bekle.',30,
  [tokio('task/fn.spawn','Tokio · spawn'),tokio('task/struct.JoinHandle','Tokio · JoinHandle')],
  'tokio::spawn bir Future’ı bağımsız görev olarak zamanlar ve JoinHandle döndürür. Handle’ı await etmek görev sonucunu Result içinde verir. spawn edilen Future, sahip olduğu verilerle güvenli biçimde yaşayabilmelidir; async move bu değerleri göreve taşımaya yarar. Bir görevden dönüş sırasını tahmin etmek yerine sonuçları hangi sırayla kullanacağını açıkça belirle.',
  ['İki görev başlat','JoinHandle sonuçlarını belirtilen sırada birleştir'], {
   name:'isle',signature:'fn isle(sol: i64, sag: i64) -> String',context:runtime,
   cases:[['2, 5','4:10'],['-3, 0','-6:0'],['0, 7','0:14']],
   task:'İki ayrı göreve birer sayı taşı. Her görev sayının iki katını hesaplasın. Önce sol, sonra sağ sonucu “sol:sağ” biçiminde yaz.',
   hints:['spawn(async move { sol * 2 }) ile başlayabilirsin.','Her iki handle oluşturulduktan sonra sırayla .await kullan.'],
   body:`    runtime().block_on(async move {
        let a = tokio::spawn(async move { sol * 2 });
        let b = tokio::spawn(async move { sag * 2 });
        format!("{}:{}", a.await.unwrap(), b.await.unwrap())
    })`,
   reasoning:'Sayılar görevlerin içine taşınır. Handle’ların await sırası, görevlerin zamanlanma sırasından bağımsız olarak çıktı sırasını belirler.',
  },`${runtime}
fn main() {
    runtime().block_on(async {
        let baslik = String::from("Görev tamamlandı");
        let is = tokio::spawn(async move { baslik });
        println!("{}", is.await.unwrap());
    });
}`,'async'),
 add('tokio-async','tokio-kanallar','Tokio mpsc Kanalları','Görevler arasında sınırlı kapasiteli bir kanalla mesaj taşı.',30,
  [tokio('sync/mpsc/index','Tokio · mpsc')],
  'mpsc çok üreticili ve tek tüketicili bir kanaldır. channel(kapasite) sınırlı bir tampon oluşturur. Tampon dolduğunda send bekleyebilir. recv bir mesaj geldiğinde Some, kanal kapanıp tampon tükendiğinde None döndürür. Göndericiyi ayrı bir göreve taşımak, tek iş parçacıklı yürütücüde bile alıcı ve göndericinin sırayla ilerlemesine izin verir.',
  ['Sınırlı kapasiteli kanal oluştur','Kanal kapanana kadar mesajları tüket'], {
   name:'topla',signature:'fn topla(girdiler: Vec<i64>) -> i64',context:runtime,
   cases:[['vec![2, 5, 8]','15'],['vec![]','0'],['vec![-8, 4, 1]','-3']],
   task:'Kapasitesi 1 olan kanal aç. Ayrı bir görev girdileri sırayla göndersin. Alıcı tüm mesajları toplayıp toplamı döndürsün.',
   hints:['tx üretici görevin içine taşınabilir.','while let Some(n) = rx.recv().await kanal kapanana kadar sürer.'],
   body:`    runtime().block_on(async move {
        let (tx, mut rx) = tokio::sync::mpsc::channel(1);
        let uretici = tokio::spawn(async move {
            for sayi in girdiler { tx.send(sayi).await.unwrap(); }
        });
        let mut toplam = 0;
        while let Some(sayi) = rx.recv().await { toplam += sayi; }
        uretici.await.unwrap();
        toplam
    })`,
   reasoning:'Üretici tamamlandığında tek gönderici düşer. Alıcı tamponu boşalttıktan sonra None alır ve döngü biter.',
  },`${runtime}
fn main() {
    runtime().block_on(async {
        let (tx, mut rx) = tokio::sync::mpsc::channel(1);
        tx.send("Hazır").await.unwrap();
        println!("{:?}", rx.recv().await);
    });
}`,'async'),
 add('tokio-async','tokio-zaman-asimi','Tokio ile Zaman Aşımı','Süre bütçesi dolduğunda Future sonucunu işle.',25,
  [tokio('time/fn.timeout','Tokio · timeout'),tokio('time/fn.sleep','Tokio · sleep')],
  'timeout, bir Future’ı belirtilen süre içinde tamamlama sonucuna göre Ok veya Elapsed hatası verir. Future düzenli olarak yürütücüye kontrolü bırakmalıdır; uzun, kesintisiz senkron hesaplamayı timeout zorla durdurmaz. Bir timeout Future’ı bırakıldığında içindeki Future da bırakılır. Ayrı spawn edilmiş görevler için yalnızca handle’ı bırakmak görevi iptal etmez.',
  ['Bir Future’a zaman sınırı koy','Başarı ve süre aşımını ayır'], {
   name:'bekle',signature:"fn bekle(hizli: bool) -> &'static str",context:runtime,
   cases:[['true','tamamlandı'],['false','süre aşıldı']],
   task:'İki dalı tokio::time::timeout ile sınırla. Hızlı dal anında bitsin, diğer dal std::future::pending::<()>() ile hiç hazır olmasın. 25 ms süre ver. Başarıda “tamamlandı”, hatada “süre aşıldı” döndür.',
   hints:['timeout(sure, async { ... }).await bir Result döndürür.','Süresiz Future için pending::<()>().await kullan.'],
   body:`    runtime().block_on(async {
        let is = async { if !hizli { std::future::pending::<()>().await; } };
        match tokio::time::timeout(std::time::Duration::from_millis(25), is).await {
            Ok(()) => "tamamlandı",
            Err(_) => "süre aşıldı",
        }
    })`,
   reasoning:'Hazır Future beklemeden sonuçlanır. Pending dalı süre dolana kadar hazır olmaz, böylece testler sistemin hızına bağlı bir sleep yarışına girmez.',
  },`${runtime}
fn main() {
    runtime().block_on(async {
        tokio::time::sleep(std::time::Duration::from_millis(1)).await;
        println!("Zamanlayıcı tamamlandı");
    });
}`,'async'),
];

const request = `use axum::{Router, body::{Body, to_bytes}, http::{Request, StatusCode}, routing::get};
use tower::ServiceExt;

async fn durum() -> &'static str { "hazır" }

async fn yanit(app: Router, yontem: &str, yol: &str) -> (StatusCode, String) {
    let req = Request::builder().method(yontem).uri(yol).body(Body::empty()).unwrap();
    let yanit = app.oneshot(req).await.unwrap();
    let durum = yanit.status();
    let ham = to_bytes(yanit.into_body(), 2048).await.unwrap();
    (durum, String::from_utf8(ham.to_vec()).unwrap())
}`;

nextLessons.push(
 add('axum-http','axum-yonlendirme','Axum Router ve HTTP Durumları','İlk rotayı yaz ve ağ açmadan doğrula.',28,
  [axum('struct.Router','Axum · Router'),axum('routing/index','Axum · Yönlendirme')],
  'Router, HTTP yöntemi ve yolu bir handler ile eşleştirir. GET /durum gibi bir kaynak, doğrudan metin döndürebilir. Eşleşmeyen yol 404, tanınan yolda desteklenmeyen HTTP yöntemi 405 döndürür. Tower ServiceExt::oneshot, hazırlanan bir isteği doğrudan router’a verir. Böylece bu alıştırmada ağ bağlantısı açmadan gerçek Axum davranışını test edebilirsin.',
  ['Router’a GET rotası ekle','200, 404 ve 405 durumlarını doğrula'], {
   name:'denetle',signature:'fn denetle(yontem: &str, yol: &str) -> String',context:request,
   cases:[['"GET", "/durum"','200:hazır'],['"GET", "/yok"','404:'],['"POST", "/durum"','405:']],
   task:'durum handler’ını GET /durum rotasına bağla. Router’ı yanit yardımcısıyla çağır ve “durum:kod gövdesi” biçiminde, örneğin “200:hazır” döndür.',
   hints:['Router::new().route("/durum", get(durum)) kullan.','status.as_u16() sayısal HTTP durumunu verir.'],
   body:`    let app = Router::new().route("/durum", get(durum));
    let (status, govde) = tokio::runtime::Builder::new_current_thread()
        .build().unwrap().block_on(yanit(app, yontem, yol));
    format!("{}:{govde}", status.as_u16())`,
   reasoning:'Router yöntemi ve yolu ayrı ayrı eşleştirir. oneshot gerçek yanıt nesnesini döndürür. İki bilgi de yanıtın üstünden okunur.',
  },`${request}
fn main() {
    let app = Router::new().route("/kontrol", get(durum));
    let (kod, metin) = tokio::runtime::Builder::new_current_thread().build().unwrap()
        .block_on(yanit(app, "GET", "/kontrol"));
    println!("{} {metin}", kod.as_u16());
}`,'async'),
 add('axum-http','axum-todo-http','Todo API · JSON, State ve HTTP Testi','POST, GET ve PATCH uçlarını aynı görev durumuna bağla.',42,
  [axum('extract/struct.State','Axum · State'),axum('struct.Json','Axum · Json'),axum('extract/struct.Path','Axum · Path')],
  'Json extractor istek gövdesini okur. State extractor paylaşılan uygulama durumunu handler’a getirir ve Path URL’deki id parametresini çözümler. İstek düzeyindeki testler durum kodunu, gövdeyi ve art arda gelen isteklerde durumun korunmasını birlikte sınar. İndirilebilir Todo API projesinde POST /gorevler, GET /gorevler ve PATCH /gorevler/{id}/tamamla uçlarının hepsi bulunur.',
  ['Bir REST isteğinden JSON oku ve yanıt üret','Router klonları üzerinden aynı state’i test et'], {
   name:'dene',signature:'fn dene(baslik: &str) -> String',
   context:`use axum::{Json, Router, body::{Body, to_bytes}, extract::State, http::{Request, StatusCode}, routing::post};
use serde_json::{Value, json};
use std::sync::{Arc, Mutex};
use tower::ServiceExt;

type Gorevler = Arc<Mutex<Vec<String>>>;`,
   cases:[['"  Rust oku  "','201:Rust oku'],['"  "','400:Geçersiz başlık'],['"ışık"','201:ışık']],
   task:'POST /gorevler için async bir handler yaz. JSON başlığını oku, boşlukları temizle ve doluysa State içindeki listeye ekleyip (201, Json({"baslik": ...})) döndür. Boşsa 400 ve {"hata":"Geçersiz başlık"} döndür. dene içinde router’ı kur, verilen başlıkla oneshot isteği gönder ve durum koduyla JSON içeriğini “201:başlık” veya “400:hata” biçiminde birleştir.',
   hints:['Body::from(json!({"baslik": baslik}).to_string()) ile istek gövdesini kur.','Json extractor için content-type: application/json başlığı ekle.','Handler içinde Mutex kilidini await boyunca tutma.'],
   body:`    async fn ekle(State(gorevler): State<Gorevler>, Json(veri): Json<Value>) -> (StatusCode, Json<Value>) {
        let baslik = veri["baslik"].as_str().unwrap_or_default().trim();
        if baslik.is_empty() {
            return (StatusCode::BAD_REQUEST, Json(json!({"hata": "Geçersiz başlık"})));
        }
        gorevler.lock().unwrap().push(baslik.to_owned());
        (StatusCode::CREATED, Json(json!({"baslik":baslik})))
    }
    let app = Router::new().route("/gorevler", post(ekle)).with_state(Gorevler::default());
    tokio::runtime::Builder::new_current_thread().build().unwrap().block_on(async {
        let req = Request::post("/gorevler").header("content-type", "application/json")
            .body(Body::from(json!({"baslik":baslik}).to_string())).unwrap();
        let yanit = app.oneshot(req).await.unwrap();
        let kod = yanit.status().as_u16();
        let ham = to_bytes(yanit.into_body(), 2048).await.unwrap();
        let veri: Value = serde_json::from_slice(&ham).unwrap();
        let anahtar = if kod == 201 { "baslik" } else { "hata" };
        format!("{kod}:{}", veri[anahtar].as_str().unwrap())
    })`,
   reasoning:'Handler geçersiz başlığı yazmadan reddeder. Geçerli değer listeye sahip olunan String olarak eklenir ve doğru HTTP durumu döner. Test kodu yanıtın JSON gövdesini okuyarak sözleşmeyi kontrol eder.',
  },`use axum::{Json, Router, body::Body, http::Request, routing::get};
use serde_json::json;
use tower::ServiceExt;

fn main() {
    let app = Router::new().route("/gorevler", get(|| async { Json(json!([])) }));
    let req = Request::builder().uri("/gorevler").body(Body::empty()).unwrap();
    println!("{}", tokio::runtime::Builder::new_current_thread().build().unwrap()
        .block_on(app.oneshot(req)).unwrap().status());
}`,'async'),
 add('axum-postgres','axum-todo-postgres','Todo API · PostgreSQL Kalıcılığı','Görevleri PostgreSQL’e taşı ve yeni bağlantıyla geri oku.',45,
  [['tokio-postgres · Client','https://docs.rs/tokio-postgres/0.7.15/tokio_postgres/struct.Client.html','tokio-postgres 0.7.15'],
   ['PostgreSQL · INSERT','https://www.postgresql.org/docs/17/sql-insert.html','PostgreSQL 17']],
  'Bellek deposu süreç kapanınca kaybolur. PostgreSQL deposunda INSERT yeni görev ekler, SELECT sıralı listeyi getirir, UPDATE görevi tamamlar. $1 gibi parametreler SQL komutunu kullanıcı verisinden ayırır. Etkilenen satırı RETURNING ile alarak güncel görevi cevapta kullanabilirsin. Tarayıcı alıştırması veritabanı satırının HTTP JSON sözleşmesine dönüştürülmesini ölçer. Gerçek bağlantı ve kalıcılık testi indirilebilir Cargo projesinde, ayrı bir PostgreSQL test veritabanıyla çalışır.',
  ['Sorgu parametrelerinin neden kullanıldığını açıkla','Depo kaydı ile HTTP yanıtı arasındaki dönüşümü sınayabil','Yeni bağlantı açıp tamamlanan kaydı yeniden oku'], {
   name:'satir_json',signature:'fn satir_json(id: i64, baslik: &str, bitti: bool) -> String',
   cases:[['1, "Rust oku", false','1:Rust oku:false'],['12, "ışık", true','12:ışık:true']],
   task:'id, baslik ve bitti alanlarını JSON nesnesine yerleştir. Daha sonra kendi JSON nesnenden bu üç alanı okuyup “id:başlık:bitti” biçiminde döndür. Projenin ikinci bölümünde Cargo entegrasyon testiyle PostgreSQL kalıcılığını doğrula.',
   hints:['serde_json::json! makrosunu kullan.','JSON String değerini as_str() ile al.'],
   body:`    let veri = serde_json::json!({"id":id, "baslik":baslik, "bitti":bitti});
    format!("{}:{}:{}", veri["id"], veri["baslik"].as_str().unwrap(), veri["bitti"])`,
   reasoning:'Veritabanındaki id sayısal, bitti mantıksal bir değer olarak JSON’a taşınır. Başlık bir metindir. Bu sözleşme, bellek ve PostgreSQL depolarında aynı kalır.',
  },`fn main() {
    let sql = "INSERT INTO academy_todo (baslik) VALUES ($1) RETURNING id, baslik, bitti";
    let veri = serde_json::json!({"baslik": "Rust çalış"});
    println!("{sql}");
    println!("Parametre: {}", veri["baslik"]);
}`,'async'),
);

nextLessons.push(...axumLevels);

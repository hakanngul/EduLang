import { lesson } from './fundamentals.mjs'

const axum = (title,path) => [`Axum · ${title}`,`https://docs.rs/axum/0.8.7/axum/${path}.html`,'Axum 0.8.7']
const io = `use axum::{Router, body::{Body, to_bytes}, http::{Request, StatusCode}};
use tower::ServiceExt;

fn calistir<T>(is: impl std::future::Future<Output=T>) -> T {
    tokio::runtime::Builder::new_current_thread().build().unwrap().block_on(is)
}

async fn istek(app: Router, req: Request<Body>) -> (StatusCode, String) {
    let yanit = app.oneshot(req).await.unwrap();
    let kod = yanit.status();
    let baytlar = to_bytes(yanit.into_body(), 4096).await.unwrap();
    (kod, String::from_utf8(baytlar.to_vec()).unwrap())
}`

function lab(moduleId,slug,title,summary,minutes,sources,explanation,objectives,config,example) {
 const item=lesson(moduleId,slug,title,summary,minutes,sources,explanation,objectives,config)
 item.tests.profile='async'
 return {...item,example}
}

export const axumLevels = [
 lab('axum-http','axum-path-query','Path ve Query Extractor’ları','Görev kimliğini yol, filtreyi sorgu parametresinden al.',28,
  [axum('Path','extract/struct.Path'),axum('Query','extract/struct.Query')],
  'Path, /gorevler/{id} yolundaki id değerini çözümler. Query, ?durum=acik gibi parametreleri ayrıştırır. Axum 0.8 dinamik yol bölümlerinde {id} sözdizimini kullanır. Path<u32>, sayısal olmayan bir değeri handler’a ulaşmadan 400 yanıtıyla reddeder. Sorgu parametresine varsayılan değer verirken boş parametreyle eksik parametreyi aynı kabul edip etmediğini açıkça belirle.',
  ['Dinamik rotadan tür denetimli id al','Durum filtresini sorgu dizesinden oku'],{
   name:'denetle',signature:'fn denetle(url: &str) -> String',
   context:`${io}
use axum::{extract::{Path, Query}, routing::get};
use std::collections::HashMap;

async fn gorev(Path(id): Path<u32>, Query(sorgu): Query<HashMap<String,String>>) -> String {
    let durum = sorgu.get("durum").map(String::as_str).unwrap_or("hepsi");
    format!("{id}:{durum}")
}`,
   task:'gorev handler’ını GET /gorevler/{id} rotasına bağla. Verilen URL ile bir istek gönder. Başarıda yanıt gövdesini, diğer durumlarda yalnızca sayısal HTTP kodunu döndür.',
   hints:['Request::get(url).body(Body::empty()) isteği oluşturur.','Kodun başarılı olup olmadığını is_success ile sorgula.'],
   body:`    let app = Router::new().route("/gorevler/{id}", get(gorev));
    let req = Request::get(url).body(Body::empty()).unwrap();
    let (kod, govde) = calistir(istek(app, req));
    if kod.is_success() { govde } else { kod.as_u16().to_string() }`,
   reasoning:'Yol tipi ve filtre ayrı extractor’larla denetlenir. Başarısız tip dönüşümünü router’ın gerçek HTTP yanıtında gözlemleyebilirsin.',
   cases:[['"/gorevler/7?durum=acik"','7:acik'],['"/gorevler/2"','2:hepsi'],['"/gorevler/abc"','400'],['"/yok"','404']],
  },`${io}
use axum::{extract::Path, routing::get};
async fn yankila(Path(id): Path<u32>) -> String { format!("Görev {id}") }
fn main() {
    let req = Request::get("/ornek/12").body(Body::empty()).unwrap();
    let app = Router::new().route("/ornek/{id}", get(yankila));
    println!("{}", calistir(istek(app, req)).1);
}`),
 lab('axum-http','axum-json-dogrulama','JSON Doğrulama ve Hata Sözleşmesi','Hatalı JSON ve geçersiz alanları ayrı ele al.',35,
  [axum('Json','struct.Json'),axum('Hata yönetimi','error_handling/index')],
  'Json extractor gövdeyi tüketir ve handler imzasında sona yazılır. Result<Json<T>, JsonRejection> kullanarak ayrıştırma hatasını kendi JSON biçimine çevirebilirsin. Bu alıştırma bozuk istek gövdesini 400, okunabilen ancak iş kuralını karşılamayan başlığı 422 ile bildirir. 415 gibi HTTP düzeyindeki diğer extractor hatalarını gerçek bir API’de özgün durum koduyla bildirmek de geçerli bir tasarımdır.',
  ['Extractor hatasını JSON hata yanıtına çevir','Alan doğrulamasını ayrıştırmadan ayır'],{
   name:'dene',signature:'fn dene(metin: &str) -> String',
   context:`${io}
use axum::{Json, extract::rejection::JsonRejection, routing::post};
use serde_json::{Value, json};

async fn ekle(veri: Result<Json<Value>, JsonRejection>) -> (StatusCode, Json<Value>) {
    let Ok(Json(veri)) = veri else {
        return (StatusCode::BAD_REQUEST, Json(json!({"mesaj":"Bozuk JSON"})));
    };
    let baslik = veri["baslik"].as_str().unwrap_or("").trim();
    if baslik.is_empty() {
        return (StatusCode::UNPROCESSABLE_ENTITY, Json(json!({"mesaj":"Başlık gerekli"})));
    }
    (StatusCode::CREATED, Json(json!({"mesaj":baslik})))
}`,
   task:'POST /gorevler rotasını ekle handler’ına bağla. metin verisini application/json olarak gönder. JSON yanıtındaki mesajı “kod:mesaj” biçiminde döndür.',
   hints:['Request::post ile istek hazırla.','serde_json::from_str::<Value> ile gövdeyi ayrıştır.'],
   body:`    let app = Router::new().route("/gorevler", post(ekle));
    let req = Request::post("/gorevler").header("content-type", "application/json")
        .body(Body::from(metin.to_owned())).unwrap();
    let (kod, govde) = calistir(istek(app, req));
    let yanit: Value = serde_json::from_str(&govde).unwrap();
    format!("{}:{}", kod.as_u16(), yanit["mesaj"].as_str().unwrap())`,
   reasoning:'Bozuk girdi extractor’da, eksik başlık doğrulamada yakalanır. Çağıran her iki hatada da aynı mesaj alanını okuyabilir.',
   cases:[['r#"{"baslik":"  Oku  "}"#','201:Oku'],['r#"{"baslik":" "}"#','422:Başlık gerekli'],['r#"{"baslik":12}"#','422:Başlık gerekli'],['"{"','400:Bozuk JSON']],
  },`use axum::{Json, response::IntoResponse, http::StatusCode};
fn main() {
    let yanit = (StatusCode::BAD_REQUEST, Json(serde_json::json!({"mesaj":"Girdi geçersiz"}))).into_response();
    println!("{}", yanit.status());
}`),
 lab('axum-postgres','axum-sayfalama','Sayfalama ve Kararlı Sıralama','Liste uçlarını sınırla ve bir sonraki sayfayı hesapla.',32,
  [['PostgreSQL · LIMIT ve OFFSET','https://www.postgresql.org/docs/17/queries-limit.html','PostgreSQL 17'],axum('Query','extract/struct.Query')],
  'LIMIT döndürülecek satır sayısını, OFFSET atlanacak satır sayısını belirler. ORDER BY id olmadan sayfaların sırası garanti edilmez. Kullanıcıdan gelen limit değerini sınırla. Büyük offset değerleri pahalı olabilir ve araya eklenen kayıtlar sayfaları kaydırabilir. Keyset sayfalama id > $1 ORDER BY id gibi bir sorguyla son görülen kimlikten devam eder. Tarayıcı alıştırmasında aynı sınır kurallarını bir dilim üzerinde test edeceksin.',
  ['Limit ve offset için sınır doğrulaması yap','Sonraki sayfanın başlangıcını hesapla'],{
   name:'sayfala',signature:'fn sayfala(kayitlar: &[u32], ofset: usize, limit: usize) -> String',
   task:'Sıralı kayıtlardan ofset’ten sonraki en çok limit kadar id seç. Limit 1–3 aralığının dışındaysa “geçersiz” döndür. Çıktıyı “id,id|sonraki_ofset” biçiminde üret. Sonraki sayfa yoksa “-” yaz.',
   hints:['skip(ofset) ve take(limit) seçimi yapar.','Listenin uzunluğuyla kıyaslamadan önce ofset + seçilen sayısı için saturating_add kullan.'],
   body:`    if !(1..=3).contains(&limit) { return "geçersiz".into(); }
    let secim = kayitlar.iter().skip(ofset).take(limit).map(u32::to_string).collect::<Vec<_>>();
    let son = ofset.saturating_add(secim.len());
    let sonraki = if son < kayitlar.len() { son.to_string() } else { "-".into() };
    format!("{}|{sonraki}", secim.join(","))`,
   reasoning:'Önce limit doğrulanır. Sınır dışı ofset boş iterator verir. Yalnızca dönülecek başka satır varsa sonraki ofset oluşturulur.',
   cases:[['&[1,2,3,4], 0, 2','1,2|2'],['&[1,2,3,4], 2, 2','3,4|-'],['&[1], 99, 1','|-'],['&[], 0, 0','geçersiz'],['&[], 0, 4','geçersiz']],
  },`fn main() {
    let satirlar = [10, 12, 21, 25];
    let ikinci_sayfa: Vec<_> = satirlar.iter().skip(2).take(2).collect();
    println!("{ikinci_sayfa:?}");
}`),
 lab('axum-postgres','axum-transaction','Transaction ve Atomik Güncelleme','Görev değişikliğini ve olay kaydını birlikte kalıcılaştır.',35,
  [['tokio-postgres · Transaction','https://docs.rs/tokio-postgres/0.7.15/tokio_postgres/struct.Transaction.html','tokio-postgres 0.7.15']],
  'Bir görev tamamlandığında hem görevi güncelleyip hem olay kaydı eklemek isteyebilirsin. İki yazma ayrı ayrı commit edilirse ikincisi başarısız olduğunda tutarsız veri oluşur. tokio-postgres ile aynı bağlantıda transaction başlat, iki sorguda da parametre kullan ve son adım başarılıysa commit et. Bu tarayıcı alıştırması yayınlama kuralını bellekte sınar. Gerçek veritabanı uygulamasında rollback davranışı PostgreSQL entegrasyon testiyle ayrıca doğrulanır.',
  ['Birden çok işlemi tek başarı koşuluna bağla','İkinci adımın hatasında ilk değişikliği yayımlama'],{
   name:'tamamla',signature:'fn tamamla(mevcut: bool, olay_yazildi: bool) -> String',
   context:`struct Taslak { bitti: bool, olaylar: Vec<&'static str> }`,
   task:'Başlangıçta mevcut görev tamamlanmamış olsun. Görev yoksa “404:false:0” döndür. Görevi taslakta tamamla ve olay yazma başarılıysa taslağı “200:true:1” olarak yayımla. Olay yazma başarısız olursa önceki durumu “500:false:0” olarak döndür.',
   hints:['Taslağı başarı kesinleşince gözlemlenebilir sonuca dönüştür.','Olay listesindeki eleman sayısını len ile al.'],
   body:`    if !mevcut { return "404:false:0".into(); }
    let mut taslak = Taslak { bitti: true, olaylar: Vec::new() };
    if !olay_yazildi { return "500:false:0".into(); }
    taslak.olaylar.push("gorev-tamamlandi");
    format!("200:{}:{}", taslak.bitti, taslak.olaylar.len())`,
   reasoning:'Olay yazılmazsa taslak yayımlanmaz. PostgreSQL’de aynı sınırı transaction ve commit ile kurarsın.',
   cases:[['true, true','200:true:1'],['true, false','500:false:0'],['false, true','404:false:0'],['false, false','404:false:0']],
  },`fn main() {
    let adimlar: Result<(), &str> = Ok(()).and_then(|()| Err("Olay yazılamadı"));
    println!("{}", if adimlar.is_ok() { "commit" } else { "rollback" });
}`),
 lab('axum-postgres','axum-http-entegrasyon','HTTP Entegrasyon Testi','Aynı router’da art arda gönderilen istekleri doğrula.',30,
  [axum('Router','struct.Router'),['Tower · ServiceExt','https://docs.rs/tower/0.5.2/tower/util/trait.ServiceExt.html','Tower 0.5.2']],
  'Bir handler’ı doğrudan çağırmak router’ın yöntemi, yolu ve extractor’ları nasıl uyguladığını sınamaz. Router’a gerçek Request değerleri ver ve Response içindeki kod ile gövdeyi denetle. Aynı uygulama örneğine art arda çağrılar göndererek durumun paylaşıldığını da kontrol edebilirsin.',
  ['Aynı state’e sahip iki HTTP isteği gönder','Başarı ve desteklenmeyen HTTP yöntemi davranışlarını ayırt et'],{
   name:'akisi_dene',signature:'fn akisi_dene(ilk_yontem: &str) -> String',
   context:`${io}
use axum::{extract::State, routing::get};
use std::sync::{Arc, atomic::{AtomicUsize, Ordering}};
type Sayac = Arc<AtomicUsize>;
async fn say(State(sayac): State<Sayac>) -> String { sayac.load(Ordering::Relaxed).to_string() }
async fn ekle(State(sayac): State<Sayac>) -> StatusCode {
    sayac.fetch_add(1, Ordering::Relaxed);
    StatusCode::CREATED
}`,
   task:'GET /gorevler rotasını say handler’ına, POST’u ekle handler’ına bağla. Önce ilk_yontem ile bir istek gönder, ardından aynı uygulamadan GET ile sayacı oku. İlk kodu ve son sayıyı “kod:sayı” olarak döndür.',
   hints:['Router klonu aynı Arc state’i kullanır.','İlk yanıtın gövdesine ihtiyacın yok.'],
   body:`    let app = Router::new().route("/gorevler", get(say).post(ekle)).with_state(Sayac::default());
    let ilk = Request::builder().method(ilk_yontem).uri("/gorevler").body(Body::empty()).unwrap();
    let ikinci = Request::get("/gorevler").body(Body::empty()).unwrap();
    calistir(async {
        let (kod, _) = istek(app.clone(), ilk).await;
        let (_, sayi) = istek(app, ikinci).await;
        format!("{}:{sayi}", kod.as_u16())
    })`,
   reasoning:'İlk istek POST ise sayaç artar. GET ve desteklenmeyen yöntem kayıt durumunu değiştirmez.',
   cases:[['"POST"','201:1'],['"GET"','200:0'],['"DELETE"','405:0']],
  },`${io}
use axum::routing::get;
fn main() {
    let app = Router::new().route("/durum", get(|| async { "hazır" }));
    let req = Request::get("/durum").body(Body::empty()).unwrap();
    let (kod, govde) = calistir(istek(app, req));
    assert_eq!(kod, StatusCode::OK);
    assert_eq!(govde, "hazır");
    println!("HTTP sözleşmesi doğrulandı");
}`),
]

axumLevels.push(
 lab('axum-ileri','axum-auth-middleware','Middleware ile Kimlik ve Rota Koruması','Kimliği handler’dan önce doğrula ve korunan rotayı ayır.',35,
  [axum('Middleware','middleware/index'),axum('FromRequestParts','extract/trait.FromRequestParts')],
  'Middleware bir isteği handler’dan önce inceleyebilir. next.run(request) çağrılırsa istek sonraki katmana geçer. route_layer yalnızca eşleşen rotayı korur. Yetkisiz korunan istek 401 alır. Kimliği bilinen bir kullanıcının o kayda erişim izni yoksa 403 uygun olabilir. Bu laboratuvar sabit deneme kimliği kullanır; gerçek projede sunucu tarafından doğrulanan oturum ve kayıt sahibine göre yetki kontrolü gerekir.',
  ['Korunan rotaya middleware ekle','401 yanıtını başarılı ve herkese açık yanıtlarla karşılaştır'],{
   name:'dene',signature:'fn dene(yol: &str, yetki: &str) -> u16',
   context:`${io}
use axum::{extract::Request as AxumRequest, middleware::{from_fn, Next}, response::{IntoResponse, Response}, routing::get};

async fn kimlik(req: AxumRequest, next: Next) -> Response {
    if req.headers().get("authorization").and_then(|value| value.to_str().ok()) != Some("Bearer ornek-oturum") {
        return (StatusCode::UNAUTHORIZED, [("www-authenticate", "Bearer")]).into_response();
    }
    next.run(req).await
}`,
   task:'GET /ozel rotasını kimlik middleware’i ile koru. GET /durum rotasını herkese açık bırak. yetki boş değilse authorization başlığında gönder. İsteğin HTTP kodunu döndür.',
   hints:['Kimlik katmanını /ozel rotasını ekledikten sonra route_layer ile uygula.','Herkese açık rotayı katmanı ekledikten sonra aynı router’a ekleyebilirsin.'],
   body:`    let app = Router::new().route("/ozel", get(|| async { "görevler" }))
        .route_layer(from_fn(kimlik))
        .route("/durum", get(|| async { "hazır" }));
    let mut req = Request::get(yol);
    if !yetki.is_empty() { req = req.header("authorization", yetki); }
    calistir(istek(app, req.body(Body::empty()).unwrap())).0.as_u16()`,
   reasoning:'Kimlik denetimi korunan eşleşmede çalışır. Genel rota bağımsız kalır. Bulunamayan yol kimlik hatasına dönüşmez.',
   cases:[['"/ozel", ""','401'],['"/ozel", "Bearer gecersiz"','401'],['"/ozel", "Bearer ornek-oturum"','200'],['"/durum", ""','200'],['"/yok", ""','404']],
  },`${io}
use axum::{extract::Request as AxumRequest, middleware::{from_fn, Next}, response::Response, routing::get};
async fn isaretle(req: AxumRequest, next: Next) -> Response {
    let mut yanit = next.run(req).await;
    yanit.headers_mut().insert("x-ornek", "academy".parse().unwrap());
    yanit
}
fn main() {
    let app = Router::new().route("/", get(|| async { "hazır" })).layer(from_fn(isaretle));
    let req = Request::get("/").body(Body::empty()).unwrap();
    let yanit = calistir(app.oneshot(req)).unwrap();
    println!("{:?}", yanit.headers().get("x-ornek"));
}`),
 lab('axum-ileri','axum-istek-siniri','İstek Boyutu Sınırı','Gövdeyi okumadan önce endpoint’in sınırını belirle.',28,
  [axum('DefaultBodyLimit','extract/struct.DefaultBodyLimit'),axum('Middleware','middleware/index')],
  'Gövde boyutunu sınırlamak endpoint’in beklediği veri sözleşmesinin parçasıdır. DefaultBodyLimit, Bytes ve Json gibi bu sınırı kullanan extractor’lara uygulanır. Gövdeyi kendisi düşük düzeyde parça parça okuyan kodda ayrıca sınır koymak gerekir. HTTP 413, bu endpoint’in izin verdiği boyutun aşıldığını bildirir. Sınır bayt cinsindendir. Çok baytlı UTF-8 sınırı beklenenden önce doldurabilir.',
  ['Bytes extractor’a boyut sınırı uygula','Sınırdaki ve sınırı aşan girdiyi doğrula'],{
   name:'dene',signature:'fn dene(metin: &str) -> u16',
   context:`${io}
use axum::{body::Bytes, extract::DefaultBodyLimit, routing::post};
async fn al(_veri: Bytes) -> StatusCode { StatusCode::ACCEPTED }`,
   task:'POST /aktar rotasında al handler’ı için 4 bayt sınırı uygula. metin gövdesini gönderip HTTP kodunu döndür.',
   hints:['DefaultBodyLimit::max(4) ile bir katman kur.','Body::from(metin.to_owned()) gönderilecek gövdeyi oluşturur.'],
   body:`    let app = Router::new().route("/aktar", post(al)).layer(DefaultBodyLimit::max(4));
    let req = Request::post("/aktar").body(Body::from(metin.to_owned())).unwrap();
    calistir(istek(app, req)).0.as_u16()`,
   reasoning:'Bytes extractor sınırı denetler. 4 bayt kabul edilir. ASCII dışı karakterlerde char sayısı yerine UTF-8 bayt uzunluğu geçerlidir.',
   cases:[['""','202'],['"Rust"','202'],['"Rust!"','413'],['"ış"','202'],['"ışa"','413']],
  },`${io}
use axum::{body::Bytes, routing::post};
fn main() {
    let app = Router::new().route("/", post(|bayt: Bytes| async move { bayt.len().to_string() }));
    let req = Request::post("/").body(Body::from("ış")).unwrap();
    println!("Bayt sayısı: {}", calistir(istek(app, req)).1);
}`),
 lab('axum-ileri','axum-health-shutdown','Sağlık, Hazırlık ve Düzgün Kapanış','Kapanan bir servisin yeni trafik kabul etmesini önle.',32,
  [axum('Serve','serve/struct.Serve'),axum('State','extract/struct.State')],
  'Canlılık kontrolü sürecin yanıt verebildiğini gösterir. Hazırlık kontrolü yeni iş alıp alamadığını gösterir. Kapanış başlarken hazırlığı kapat, sonra with_graceful_shutdown için verilen Future’ı tamamla. Bu ayar sunucunun mevcut bağlantıları düzgün kapatmasını sağlar. Uzun ömürlü SSE akışlarının da uygulamanın kapanış sinyalini dinlemesi gerekir. Laboratuvar hazırlık durumunun HTTP sonucunu ölçer; kod örneğindeki gerçek dinleyici işlevi yerel projeye taşınabilir.',
  ['Canlılık ve hazırlık uçlarını ayır','Hazırlık kapandığında 503 döndür'],{
   name:'dene',signature:'fn dene(hazir: bool, yol: &str) -> String',
   context:`${io}
use axum::{extract::State, routing::get};
use std::sync::{Arc, atomic::{AtomicBool, Ordering}};
type Hazirlik = Arc<AtomicBool>;

async fn durum(State(hazir): State<Hazirlik>) -> (StatusCode, &'static str) {
    if hazir.load(Ordering::Relaxed) {
        (StatusCode::OK, "hazır")
    } else {
        (StatusCode::SERVICE_UNAVAILABLE, "bekle")
    }
}`,
   task:'GET /canli her zaman “yaşıyor”, GET /hazir ise durum handler’ını döndürsün. hazir değerini paylaşılan state’e koy. “HTTP kodu:gövde” döndür.',
   hints:['Hazirlik bir Arc<AtomicBool> takma adı. Arc::new(AtomicBool::new(hazir)) kullan.','İki rotada farklı handler’lar tanımla.'],
   body:`    let app = Router::new().route("/canli", get(|| async { "yaşıyor" }))
        .route("/hazir", get(durum))
        .with_state(Arc::new(AtomicBool::new(hazir)));
    let req = Request::get(yol).body(Body::empty()).unwrap();
    let (kod, govde) = calistir(istek(app, req));
    format!("{}:{govde}", kod.as_u16())`,
   reasoning:'Süreç canlıyken hazırlık kapalı olabilir. 503 hazırlık kontrolüne trafik gönderilmemesi gerektiğini bildirir.',
   cases:[['true, "/hazir"','200:hazır'],['false, "/hazir"','503:bekle'],['false, "/canli"','200:yaşıyor']],
  },`use axum::{Router, routing::get};
use tokio::{net::TcpListener, sync::oneshot};

#[allow(dead_code)]
async fn sun(dinleyici: TcpListener, kapanis: oneshot::Receiver<()>) -> std::io::Result<()> {
    let app = Router::new().route("/canli", get(|| async { "yaşıyor" }));
    axum::serve(dinleyici, app).with_graceful_shutdown(async move {
        let _ = kapanis.await;
    }).await
}

fn main() { println!("Kapanış Future’ı sunucuya aktarılabilir"); }`),
 lab('axum-ileri','axum-sse','SSE ile Görev Olayları','Görev değişikliklerini olay akışı olarak gönder.',38,
  [axum('Sse','response/sse/struct.Sse'),axum('Event','response/sse/struct.Event'),['futures-core · Stream','https://docs.rs/futures-core/0.3.34/futures_core/stream/trait.Stream.html','futures-core 0.3.34']],
  'SSE, sunucudan tarayıcıya tek yönlü olay akışı sağlar. Axum, Sse ile Stream içindeki Event değerlerini text/event-stream biçiminde yazar. poll_next yeni olay hazır olduğunda Some, akış bittiğinde None, henüz veri yoksa Pending döndürür. Bu laboratuvar sonlu bir kuyruk kullanır. Gerçek bir uygulamada görev değişikliklerini bir kanaldan alabilir ve bağlantıya yalnızca kullanıcının yetkili olduğu olayları gönderebilirsin.',
  ['Axum Event ve Sse türleriyle yanıt oluştur','Olay sırasını ve UTF-8 verisini doğrula'],{
   name:'akis',signature:'fn akis(girdiler: &[&str]) -> String',
   context:`${io}
use axum::{response::{IntoResponse, sse::{Event, Sse}}, routing::get};
use futures_core::Stream;
use std::{collections::VecDeque, convert::Infallible, pin::Pin, task::{Context, Poll}};

struct Olaylar(VecDeque<String>);
impl Stream for Olaylar {
    type Item = Result<Event, Infallible>;
    fn poll_next(mut self: Pin<&mut Self>, _: &mut Context<'_>) -> Poll<Option<Self::Item>> {
        Poll::Ready(self.0.pop_front().map(|veri| Ok(Event::default().event("gorev").data(veri))))
    }
}`,
   task:'Girdileri Olaylar kuyruğuna aktar ve Sse::new ile gerçek bir Axum yanıtı oluştur. Yanıtın SSE Content-Type değerini doğrula. Gövdedeki data: satırlarının değerlerini sırayla virgülle birleştir.',
   hints:['Yanıtı IntoResponse ile açıp headers ve into_body kullan.','data: ön ekini strip_prefix ile at ve kalan kısmın başındaki boşluğu temizle.'],
   body:`    let kuyruk = Olaylar(girdiler.iter().map(|&s| s.to_owned()).collect());
    let yanit = Sse::new(kuyruk).into_response();
    assert_eq!(yanit.headers()["content-type"], "text/event-stream");
    let govde = calistir(to_bytes(yanit.into_body(), 4096)).unwrap();
    String::from_utf8(govde.to_vec()).unwrap().lines()
        .filter_map(|satir| satir.strip_prefix("data:"))
        .map(str::trim_start).collect::<Vec<_>>().join(",")`,
   reasoning:'Kuyruk sırasıyla Event üretir ve boşaldığında akışı kapatır. Test, Axum’un gerçekten oluşturduğu yanıt gövdesini okur.',
   cases:[['&["ekleme", "tamamlandı"]','ekleme,tamamlandı'],['&["ışık"]','ışık'],['&[]','']],
  },`use axum::response::sse::Event;
fn main() {
    let olay = Event::default().event("gorev").data("tamamlandı");
    println!("{olay:?}");
}`),
)

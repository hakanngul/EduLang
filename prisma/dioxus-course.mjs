import { tutorial } from './ui-tutorial.mjs'

export const dioxusCourse = {
 id:'dioxus',title:'Dioxus 0.7 ile Rust Arayüzleri',
 description:'RSX ve bileşenlerden routing, async veri, server function, SSR, test ve dağıtıma kadar Dioxus’u konu konu öğren.',
 modules:[
  ['dioxus-giris','Giriş · Hedefler, RSX ve bileşenler'],
  ['dioxus-orta','Orta · Reaktivite, formlar, rotalar ve async'],
  ['dioxus-ileri','İleri · Full-stack, erişilebilirlik ve dağıtım'],
 ],
}
const [giris,orta,ileri]=dioxusCourse.modules.map(([id])=>id)
const docs=(title,path)=>[`Dioxus · ${title}`,`https://dioxuslabs.com/learn/0.7/${path}`,'Dioxus 0.7.10']
const rsx=docs('RSX','essentials/ui/rsx')
const signals=docs('Signals','essentials/basics/signals')
const server=docs('Server functions','essentials/fullstack/server_functions')
const demo=(code)=>`fn main() { ${code} }`
const app=(body)=>`use dioxus::prelude::*;

fn main() { dioxus::launch(App); }

#[component]
fn App() -> Element {
${body}
}`
export const dioxusLessons = [
 tutorial(giris,'dioxus-kurulum','Kurulum, dx ve Platform Hedefleri','Aynı bileşen modelini uygun renderer ile başlat.',32,
  [docs('Başlangıç','getting_started/'),docs('Web','guides/platforms/web'),docs('Masaüstü','guides/platforms/desktop')],
  'Dioxus, Rust bileşenlerinden bir arayüz ağacı üretir. Web renderer tarayıcıda WebAssembly ve DOM ile çalışır. Masaüstü renderer bir WebView içinde çalışır ve işletim sistemi ön koşullarına ihtiyaç duyar. Bir API’nin web hedefinde çalışması, örneğin yerel dosya veya pencere erişimi yüzünden diğer hedefte aynı davranacağı anlamına gelmez.\n\nDioxus CLI, proje iskeletini, geliştirme sunucusunu ve varlık derlemesini yönetir. İlk çalışmada web şablonunu seç. dx serve kaynak değişikliklerini izler, dx build dağıtılabilir çıktı hazırlar. Cargo.toml’daki Dioxus sürümü ile dx sürümünü uyumlu tut. Terminaldeki derleme hatası ve tarayıcı konsolundaki çalışma zamanı hatası farklı katmanlardadır.',
  ['Web ve masaüstü hedeflerini ayır','Sabit sürümle bir web iskeleti başlat'],
  {notes:'Rust araç zinciri kurulu olmalı. dx new sırasında web şablonunu seç ve proje dizinine geç. Cargo.toml içindeki Dioxus sürümünü 0.7.10 ile eşleştir. Son komutun gösterdiği adresi tarayıcıda aç.',code:`
rustup target add wasm32-unknown-unknown
cargo install dioxus-cli --version 0.7.10 --locked
dx new dioxus-lab
cd dioxus-lab
dx serve --platform web
`},
  {parameters:'hedef: &str, wasm_hazir: bool, webview_hazir: bool',result:"&'static str",
   task:'web hedefi hazırsa “web”, WASM yoksa “wasm gerekli”; desktop hedefi hazırsa “desktop”, WebView yoksa “webview gerekli”; diğer hedeflerde “bilinmiyor” döndür.',
   hints:['Hedefi match ile seç.','Her hedef için ayrı ön koşulu değerlendir.'],
   body:`    match hedef {
        "web" if wasm_hazir => "web", "web" => "wasm gerekli",
        "desktop" if webview_hazir => "desktop", "desktop" => "webview gerekli",
        _ => "bilinmiyor",
    }`,
   reasoning:'Gerekli araçlar renderer’a göre değişir.',
   cases:[['"web",true,false','web'],['"web",false,true','wasm gerekli'],['"desktop",false,true','desktop'],['"desktop",true,false','webview gerekli'],['"cli",true,true','bilinmiyor']],
   example:demo('println!("{}", matches!("web", "web" | "desktop"));')}),
 tutorial(giris,'dioxus-rsx','RSX, Bileşen ve Koşullu Arayüz','Arayüzü deklaratif öğelerle ifade et.',30,
  [rsx,docs('Bileşenler','essentials/ui/components'),docs('Koşullar','essentials/ui/conditional')],
  'rsx! makrosu Rust koşulları, değişkenleri ve arayüz öğelerini birlikte ifade eder. h1, p ve button HTML öğelerini, büyük harfle başlayan Kart gibi isimler bileşenleri gösterir. Bir bileşen Element döndürür. Başlık ve liste gibi semantik öğeler hem görünümü hem ekran okuyucunun anlayacağı belge yapısını oluşturur.\n\nKoşullu içerik için RSX içinde if kullan. Öğe özellikleri içerikten önce yazılır. Arayüzü üretirken hesaplamayı yan etkilerden ayır. Örneğin boş durumun görünmesi için render sırasında ağ isteği başlatmaya gerek yoktur.',
  ['RSX ile semantik arayüz oluştur','Veri durumuna göre görünür öğeyi seç'],
  {notes:'Web iskeletinin src/main.rs dosyasını aşağıdaki örnekle değiştir, dx serve --platform web ile aç. Başlık ve boş durum metni görünür. hazir değerini true yapıp değişikliği gözlemle.',code:app(`    let hazir = false;
    rsx! {
        main {
            h1 { "Katalog" }
            if hazir {
                p { "Kayıtlar hazır" }
            } else {
                p { "Henüz kayıt yok" }
            }
        }
    }`)},
  {parameters:'kayit: usize, yukleniyor: bool',result:"&'static str",task:'Yükleme sürüyorsa “yükleniyor”, bitti ve kayıt yoksa “boş”, aksi halde “liste” döndür.',
   hints:['Yükleme durumu boş veri konumundan önce gelmeli.','Her durumda yalnızca bir görünüm seç.'],
   body:`    if yukleniyor { "yükleniyor" }
    else if kayit == 0 { "boş" }
    else { "liste" }`,
   reasoning:'Görsel durum, verinin varlığı ve yükleme bilgisi üzerinden türetilir.',
   cases:[['0,true','yükleniyor'],['4,true','yükleniyor'],['0,false','boş'],['4,false','liste']],
   example:demo('let durum = if [7].is_empty() { "boş" } else { "liste" }; println!("{durum}");')}),
 tutorial(giris,'dioxus-props','Props ve Bileşen Sınırları','Ebeveynden çocuğa açık bir veri sözleşmesi kur.',30,
  [docs('Bileşenler ve props','essentials/ui/components'),rsx],
  'Props, bileşenin çalışması için gerekli girişlerdir. #[component] makrosu fonksiyon parametrelerinden prop tanımı üretir. Bir başlık ve sayaç prop’u alan bileşen, aynı görünümü farklı verilerle tekrar kullanabilir. Veri ebeveynde tutulurken çocuk yalnızca gösteriyorsa props yeterlidir. Çocuğun seçim yapması gerekiyorsa EventHandler ile kararın sonucunu ebeveyne bildirebilirsin.\n\nTekrar kullanım için çok fazla bağımsız bool prop eklemek yerine bazı seçimleri enum ile modelle. Büyük koleksiyonları sırf bir alt bileşene aktarmak için her render’da gereksiz clone etme. Bileşenin hangi veriyi okuyup neyi geri bildirdiğini açık tut.',
  ['Tipli props ile bileşen kullan','Görüntüleme ile durum sahipliğini ayır'],
  {notes:'src/main.rs içine yerleştir. Sayfada “Kitaplar: 3” ve “Yazarlar: 2” metinleri görünür. Bir item sayısı değiştiğinde aynı bileşen sözleşmesi korunur.',code:`${app(`    rsx! {
        Ozet { baslik: "Kitaplar".to_owned(), adet: 3 }
        Ozet { baslik: "Yazarlar".to_owned(), adet: 2 }
    }`)}

#[component]
fn Ozet(baslik: String, adet: usize) -> Element {
    rsx! { p { "{baslik}: {adet}" } }
}`},
  {parameters:'baslik: &str, adet: usize',result:'String',task:'Boşlukları temizle. Başlık boşsa “Kayıt” kullan. Sonucu “başlık: adet” biçiminde üret.',
   hints:['trim ve is_empty kullan.','Prop değerleri ile bu saf biçimlendirme fonksiyonunu çağırabilirsin.'],
   body:`    let ad = baslik.trim();
    let ad = if ad.is_empty() { "Kayıt" } else { ad };
    format!("{ad}: {adet}")`,
   reasoning:'Varsayılan davranışı bileşenden bağımsız test ederek props sözleşmesini netleştirirsin.',
   cases:[['"Kitaplar",3','Kitaplar: 3'],['"  Yazarlar ",2','Yazarlar: 2'],['" ",0','Kayıt: 0']],
   example:demo('println!("{}: {}", "Kitap", 4);')}),
 tutorial(giris,'dioxus-listeler-key','Listeler, Koşullar ve Kararlı Key','Filtrelenen listede bileşen kimliğini koru.',31,
  [docs('Listeleme','essentials/ui/iteration'),docs('Koşullu içerik','essentials/ui/conditional')],
  'RSX içindeki for, bir koleksiyonu tekrar eden arayüz öğelerine dönüştürür. key, bir öğeyi kardeşleri arasında tanımlar. Liste silinir, filtrelenir veya sıralanırsa dizi konumu değişebilir. Veritabanı kaydının id’si gibi kalıcı bir anahtar seçersen arayüz durumu yanlış satıra bağlanmaz.\n\nKardeşler arasında yinelenen key kullanma. Kullanıcıya gösterilen başlık değişebilir, bu yüzden onu kimlik olarak kullanmak kırılgandır. Filtrelemeden sonra boş durum metnini ayrıca göster. Bu yaklaşım grafik arayüz testlerinde hangi kayda tıklandığını da daha belirgin yapar.',
  ['Listeyi RSX ile oluştur','Key ile sıra numarasını ayır'],
  {notes:'src/main.rs içine yerleştir. İki kitap görünür. items dizisinin sırasını değiştirip key alanlarının aynı kaldığını gözlemle.',code:app(`    let kayitlar = [(15, "Rust"), (38, "Dioxus")];
    rsx! {
        ul {
            for (id, ad) in kayitlar {
                li { key: "{id}", "{ad}" }
            }
        }
    }`)},
  {parameters:'kimlikler: &[u32], gizle: u32',result:'String',task:'gizle ile aynı id’leri çıkar. Kalan kimlikleri sıra ve değerleri korunacak şekilde virgülle birleştir.',
   hints:['iter().filter(...) dizini değiştirmeden seçer.','u32::to_string ile String topla.'],
   body:`    kimlikler.iter().filter(|&&id| id != gizle)
        .map(u32::to_string).collect::<Vec<_>>().join(",")`,
   reasoning:'Filtre öğeleri değiştirir; kalan öğelerin kimlikleri aynı kalır.',
   cases:[['&[15,38,19],38','15,19'],['&[4,2],9','4,2'],['&[3],3',''],['&[],0','']],
   example:demo('let ids = [15, 38, 19]; println!("{:?}", &ids[1..]);')}),
 tutorial(orta,'dioxus-signals','Signals ve Türetilmiş Değerler','Okunan sinyallere göre yeniden hesaplanan değerler kur.',38,
  [signals,docs('Reaktivite','essentials/basics/reactivity'),docs('Hooks','essentials/basics/hooks')],
  'use_signal bileşen için reaktif durum oluşturur. Okuyan bileşen veya memo, sinyal değiştiğinde yeniden hesaplanabilir. Signal’i çağırmak Copy veya klonlanabilir bir değer almanın kısa yoludur. Büyük bir değer için read ile ödünç alarak klonlamayı azaltabilirsin. += ve set, değişikliğin gözlenmesini sağlar.\n\nuse_memo, sinyallerden türetilen ağır veya tekrar kullanılacak hesabı tutar. Aynı bilgiyi iki sinyalde saklarsan bunlar zamanla ayrışabilir. Hook’ları koşullu bir dal veya döngü içine koyma. Hesaplama sırasında write ile döngüye yol açacak değişiklikler yapmak yerine yazmayı olay işleyicisine bırak.',
  ['Sinyali oku ve olaydan güncelle','use_memo ile kaynak değerden hesapla'],
  {notes:'src/main.rs içine yerleştir. Artır’a bastığında sayaç ve iki katı aynı anda güncellenir. Türetilmiş değer için ikinci bir signal oluşturmak gerekmez.',code:app(`    let mut sayac = use_signal(|| 0_u32);
    let kat = use_memo(move || sayac().saturating_mul(2));
    rsx! {
        button { onclick: move |_| sayac += 1, "Artır" }
        p { "Sayaç: {sayac}, iki katı: {kat}" }
    }`)},
  {parameters:'sayi: u32, katsayi: u32',result:'u32',task:'Tek kaynak sayıdan katsayı ile çarpımı türet. Üst sınır aşılırsa u32::MAX döndür.',
   hints:['saturating_mul taşmayı sınırlar.','Sonuç için ayrı durum tutma.'],
   body:'    sayi.saturating_mul(katsayi)',
   reasoning:'Kaynak değer değiştikçe aynı saf dönüşüm yeni sonucu üretir.',
   cases:[['4,2','8'],['0,20','0'],['u32::MAX,2','4294967295']],
   example:demo('println!("{}", 11_u32.saturating_mul(2));')}),
 tutorial(orta,'dioxus-olay-form','Etkinlikler, Kontrollü Girdi ve Form','Girdi olayından sinyali güncelle ve gönderimi doğrula.',36,
  [docs('Event handlers','essentials/basics/event_handlers'),docs('Formlar','essentials/fullstack/forms'),signals],
  'Kontrollü girdinin value alanı sinyalden gelir ve oninput geçerli alan değerini sinyale yazar. Form gönderiminde e.prevent_default() tarayıcının formu varsayılan şekilde gönderip sayfayı yenilemesini önler. Girdiyi doğrulama sonucu ve gösterilen hata mesajı ayrı durumlar olabilir. Boş alan ve uzun alan gibi durumlarda kullanıcıya neyi düzelteceğini söyle.\n\nDoğrulamayı istemcide kullanıcı deneyimi için yap. Sunucuya veri gönderildiğinde aynı iş kuralını sunucuda yeniden uygula. label ile input’un id’sini bağla ve sonucu role="status" alanında sun. Bu sayede klavye ve ekran okuyucu ile işlem takip edilebilir.',
  ['oninput ile kontrollü girdi oluştur','Form gönderiminde doğrulama akışını çalıştır'],
  {notes:'src/main.rs içine yerleştir. Boş başlıkta uyarı, dolu başlıkta “Geçerli” metni görünmeli. Enter ile form gönderimi de çalışır.',code:app(`    let mut baslik = use_signal(String::new);
    let mut sonuc = use_signal(|| "");
    rsx! {
        form {
            onsubmit: move |e| {
                e.prevent_default();
                sonuc.set(if baslik.read().trim().is_empty() { "Başlık gerekli" } else { "Geçerli" });
            },
            label { r#for: "baslik", "Başlık" }
            input { id: "baslik", value: "{baslik}", oninput: move |e| baslik.set(e.value()) }
            button { r#type: "submit", "Doğrula" }
            p { role: "status", "{sonuc}" }
        }
    }`)},
  {parameters:'girdi: &str, ust: usize',result:"&'static str",task:'trim sonrası boşsa “zorunlu”, skaler değer sayısı sınırı aşarsa “uzun”, aksi halde “geçerli” döndür.',
   hints:['Önce trim kullan.','chars().count() ile sınırı kıyasla.'],
   body:`    let girdi = girdi.trim();
    if girdi.is_empty() { "zorunlu" }
    else if girdi.chars().count() > ust { "uzun" }
    else { "geçerli" }`,
   reasoning:'Form geçerliliğini DOM ve olay işleyicisinden bağımsız bir fonksiyonla ölçebilirsin.',
   cases:[['" ",5','zorunlu'],['"  şık ",3','geçerli'],['"dioxus",4','uzun']],
   example:demo('println!("{}", "  başlık ".trim());')}),
 tutorial(orta,'dioxus-router','Router, Link ve Layout','Tipli rota tanımla ve ortak arayüzü paylaş.',40,
  [docs('Rotalar','essentials/router/routes'),docs('Layout ve Outlet','essentials/router/layouts'),docs('Gezinme','essentials/router/navigation')],
  'Routable türevi Rust enum varyantlarını URL desenleriyle ilişkilendirir. Router::<Rota> uygulamadaki etkin rotayı bulur. Link ile tipli bir rota değerini hedef gösterebilirsin. Bu sayede kullanıcıya görünen etiket ile URL ve parametre sözleşmesi ayrılır.\n\nOrtak başlık ve gezinmeyi layout bileşenine taşı. Outlet o layout’un içinde etkin alt rotayı gösterir. Parametre tipi değiştiğinde derleyici Link kullanan yerlerde tutarsızlığı yakalayabilir. Web hosting’de doğrudan alt rotayı yenilemek için SPA fallback yapılandırmasını kontrol et.',
  ['Routable enum ile sayfa tanımla','Layout ve Outlet ile ortak başlık kullan'],
  {notes:'Cargo.toml’daki dioxus özelliklerine router ekle. src/main.rs içine yerleştir. “Bilgi” bağlantısı /bilgi adresine gider ve gezinme menüsü iki sayfada da kalır.',code:`use dioxus::prelude::*;

fn main() { dioxus::launch(App); }

#[derive(Clone, Routable, PartialEq)]
enum Rota {
    #[layout(Cerceve)]
    #[route("/")]
    Ana {},
    #[route("/bilgi")]
    Bilgi {},
}

fn App() -> Element { rsx! { Router::<Rota> {} } }

#[component]
fn Cerceve() -> Element {
    rsx! {
        nav {
            Link { to: Rota::Ana {}, "Ana sayfa" }
            Link { to: Rota::Bilgi {}, "Bilgi" }
        }
        Outlet::<Rota> {}
    }
}

#[component]
fn Ana() -> Element { rsx! { h1 { "Ana sayfa" } } }

#[component]
fn Bilgi() -> Element { rsx! { h1 { "Bilgi" } } }`},
  {parameters:'yol: &str',result:"&'static str",task:'“/” için “ana”, “/bilgi” için “bilgi”, “/kitap/” öneki ardından pozitif u32 varsa “kitap”, diğer durumda “404” döndür.',
   hints:['strip_prefix ve parse::<u32>() kullan.','0 geçersiz id.'],
   body:`    match yol {
        "/" => "ana", "/bilgi" => "bilgi",
        yol if yol.strip_prefix("/kitap/").and_then(|id| id.parse::<u32>().ok()).is_some_and(|id| id > 0) => "kitap",
        _ => "404",
    }`,
   reasoning:'Rota yalnızca URL kalıbına değil, parametrenin kabul edilen tür ve değerine de bağlıdır.',
   cases:[['"/"','ana'],['"/bilgi"','bilgi'],['"/kitap/24"','kitap'],['"/kitap/0"','404'],['"/kitap/abc"','404']],
   example:demo('println!("{:?}", "/kitap/12".strip_prefix("/kitap/"));')}),
 tutorial(orta,'dioxus-resource-context','Async Kaynaklar ve Context','Paylaşılan veriyi yükleme, başarı ve hata durumlarına ayır.',42,
  [docs('Async kaynaklar','essentials/basics/resources'),docs('Context','essentials/basics/context')],
  'use_resource async bir kaynağın durumunu bir bileşene bağlar. İlk sonucu gelmeden okuma None, tamamlanınca Some içerir. Kaynak Result üretiyorsa hata ve başarıyı ayrı görünüm olarak göster. Kaynak içinde okunan sinyal değiştiğinde işlem yeniden çalışabilir. Hızlı arama gibi girişlerde her tuşta ağ çağrısı yapmak yerine bekletme veya butonla tetikleme seçeneğini değerlendir.\n\nAynı durumu çok katmanlı bileşen ağacına taşımak için use_context_provider ve use_context kullan. Context’e geniş uygulama verisinin tamamını koymak yerine bir amaca özgü tür ver. Provider, onu okuyacak bileşenin bir atasında olmalı. Kaynak fetch işleminin hatalarını Result ile taşı ve arayüzde kullanıcıya anlaşılır bir mesaj göster.',
  ['None, Ok ve Err için görünüm yaz','Context ile bağımlılığı bileşen ağacından al'],
  {notes:'src/main.rs içine yerleştir. Buradaki async kaynak sabit veri döndürür ve harici sunucuya bağlanmaz. Panel üst bileşenin sağladığı kaynak adını okur.',code:`${app(`    use_context_provider(|| String::from("Katalog"));
    rsx! { Panel {} }`)}

#[component]
fn Panel() -> Element {
    let ad = use_context::<String>();
    let kaynak = use_resource(|| async { Ok::<usize, &'static str>(3) });
    let satir = match &*kaynak.read() {
        None => "Yükleniyor".to_owned(),
        Some(Ok(adet)) => format!("{ad}: {adet}"),
        Some(Err(hata)) => format!("Hata: {hata}"),
    };
    rsx! { p { role: "status", "{satir}" } }
}`},
  {parameters:"sonuc: Option<Result<usize, &str>>",result:'String',task:'None için “yükleniyor”, başarı için “sayı:{adet}”, hata için “hata:{mesaj}” döndür.',
   hints:['İç içe match kalıpları kullan.','Ok(0) başarılı bir boş sonuçtur.'],
   body:`    match sonuc {
        None => "yükleniyor".into(),
        Some(Ok(adet)) => format!("sayı:{adet}"),
        Some(Err(hata)) => format!("hata:{hata}"),
    }`,
   reasoning:'Başarı ile hata, yükleme durumu tamamlandıktan sonra ayrı bilgi olarak değerlendirilir.',
   cases:[['None','yükleniyor'],['Some(Ok(3))','sayı:3'],['Some(Ok(0))','sayı:0'],['Some(Err("bağlantı"))','hata:bağlantı']],
   example:demo('let kaynak = Some(Ok::<_, &str>(8)); println!("{kaynak:?}");')}),
 tutorial(ileri,'dioxus-server-functions','Server Functions ve Güven Sınırı','Sunucu işlemini tipli istemci çağrısıyla kullan.',42,
  [server,docs('Full-stack kurulum','essentials/fullstack/project_setup'),docs('Server function hataları','essentials/fullstack/errors')],
  'Dioxus server function makroları Rust fonksiyonunu istemciden çağrılabilen bir HTTP uç noktasına bağlar. Full-stack yapılandırmada tarayıcı derlemesi gerçek sunucu gövdesini çalıştırmaz. Veritabanı bağlantısı, anahtarlar ve gizli ayarlar sunucu tarafında kalmalıdır. Tarayıcıdan gelen bir argüman Rust türüne dönüştürülse dahi uygulama kuralları ve erişim yetkisi sunucuda denetlenir.\n\nOk sonuçları serileştirilir. Hata değerlerini kullanıcıya anlaşılır mesajlara çevir. HTTP endpoint’i görünür kılmak için uygun yöntemi ve URL’yi seç. Okuma için GET seçebilirsin. Veri değiştiren bir işlemi GET ile modellemek önbellek ve tekrar çağrı davranışı açısından sorun yaratabilir.',
  ['Server function ile istemci ve sunucuyu ayır','Girdi doğrulamasını güvenilir tarafta uygula'],
  {notes:'Bu örnek dx new ile oluşturulmuş 0.7.10 full-stack şablonunda src/main.rs içindir. dx serve çıktısındaki adrese gidip “Sunucudan oku” düğmesini kullan. Salt web şablonu için önce resmî full-stack kurulum sayfasını uygula.',code:`${app(`    let mut sonuc = use_signal(String::new);
    rsx! {
        button {
            onclick: move |_| async move {
                sonuc.set(durum().await.unwrap_or_else(|_| "Sunucu yanıt vermedi".into()));
            },
            "Sunucudan oku"
        }
        p { "{sonuc}" }
    }`)}

#[get("/api/durum")]
async fn durum() -> Result<String> {
    Ok("Sunucu hazır".into())
}`},
  {parameters:'kullanici_var: bool, baslik: &str',result:"&'static str",task:'Kimlik yoksa “401”, kimlik var ama trim sonrası başlık boşsa “422”, aksi halde “201” döndür.',
   hints:['Önce kimliğe bak.','Bu örnek gerçek oturum doğrulaması yapmaz.'],
   body:`    if !kullanici_var { "401" }
    else if baslik.trim().is_empty() { "422" }
    else { "201" }`,
   reasoning:'Sunucu güvenlik ve veri kurallarını kendi katmanında kararlaştırır.',
   cases:[['false,"başlık"','401'],['false,""','401'],['true," "','422'],['true,"Rust"','201']],
   example:demo('let baslik = " Rust ".trim(); println!("{}", !baslik.is_empty());')}),
 tutorial(ileri,'dioxus-ssr-hydration','SSR, Hydration ve İlk Veri','Sunucu ve tarayıcıda tutarlı ilk arayüz üret.',45,
  [docs('SSR ve hydration','essentials/fullstack/ssr'),server],
  'SSR, sunucunun başlangıç HTML’sini üretmesidir. Hydration, tarayıcıdaki bileşen ağacının bu HTML’ye canlanarak olay işleyicilerini bağlamasıdır. Aynı koşullarda ilk ağaç sunucu ile tarayıcıda eşleşmelidir. Render sırasında rastgele sayı, yerel saat veya yalnızca tarayıcıya ait API kullanırsan ağaçlar farklılaşabilir.\n\nYerelde bulunan bir değeri sunucu da bilmiyorsa ilk görünümde ortak bir durum seç, sonra istemci tarafında güncelle. use_server_future sunucudan alınan sonucu hydration için aktarabilir. suspend mekanizması kullanılırken bekleme yüzeyi için anlamlı bir SuspenseBoundary kurgula. İlk yükleme durumunu da başarı kadar test et.',
  ['SSR ve hydration adımlarını ayır','Kararlı ilk render verisi kullan'],
  {notes:'0.7.10 full-stack şablonunun src/main.rs dosyasında dene. İlk render’da sabit bir metin aktarılır. Sunucuda ve tarayıcıda bağımsız rastgele değer üretmek yerine sabit kaynağı kullanır.',code:`${app(`    let deger = use_server_future(durum)?;
    let metin = match deger() {
        Some(Ok(metin)) => metin,
        Some(Err(_)) => "Veri alınamadı".to_owned(),
        None => "Yükleniyor".to_owned(),
    };
    rsx! { p { "{metin}" } }`)}

#[get("/api/ssr-durum")]
async fn durum() -> Result<String> {
    Ok("İlk görünüm hazır".into())
}`},
  {parameters:'sunucu: &str, istemci: &str',result:"&'static str",task:'İki ilk render metni aynıysa “uyumlu”, farklıysa “uyuşmazlık” döndür. Boş değerler de karşılaştırılır.',
   hints:['Tam dize eşitliğini kullan.','Boşluk farkı da bu modelde farktır.'],
   body:`    if sunucu == istemci { "uyumlu" } else { "uyuşmazlık" }`,
   reasoning:'İlk görünüm kararlı olduğunda mevcut HTML’ye davranış bağlanabilir.',
   cases:[['"hazır","hazır"','uyumlu'],['"hazır","yükleniyor"','uyuşmazlık'],['"",""','uyumlu'],['"a","a "','uyuşmazlık']],
   example:demo('let ilk = "Bekleniyor"; println!("{}", ilk == "Bekleniyor");')}),
 tutorial(ileri,'dioxus-css-erisebilirlik','Stil, Varlıklar ve Erişilebilirlik','Semantik bileşenleri CSS ve klavye davranışıyla tamamla.',38,
  [docs('Stil','essentials/ui/styling'),docs('Varlıklar','essentials/ui/assets'),rsx],
  'Dioxus RSX sınıf ve stil özelliklerini kullanabilir. Yeniden kullanılan stil için CSS dosyasını asset! ile pakete al ve document::Stylesheet ile yükle. Varlık yolu build sırasında çözülür. Semantik button gibi öğeler tarayıcıda klavye davranışını hazır getirir. Tıklanabilir div yaparsan klavye ve erişilebilir ad davranışını kendin sağlaman gerekir.\n\nDöngü içinde her öğeye benzersiz ve anlamlı bir etiket ver. Görsel durumları yalnızca renkle belirtme. Odak çizgisini kaldırmak yerine görünür hale getir. Kullanılabilirlik testi sırasında sadece fareyle değil Tab, Enter ve Space ile de gez.',
  ['CSS ve asset yolunu bağla','Erişilebilir ad ve görünür odak oluştur'],
  {notes:'Rust bölümünü src/main.rs içine yerleştir. CSS bölümünü proje kökündeki assets/main.css dosyasına yaz. Tab ile düğmeye odaklanınca ana hat görünmeli.',code:`${app(`    rsx! {
        document::Stylesheet { href: asset!("/assets/main.css") }
        button { class: "ileri", "Sonraki adım" }
    }`)}

/* assets/main.css */
.ileri:focus-visible { outline: 2px solid #005fcc; outline-offset: 3px; }`},
  {parameters:'gorunen: &str, aria: &str',result:'String',task:'aria boş değilse onu, aksi halde görünür metni temizleyip kullan. İkisi de boşsa “etiket gerekli” döndür.',
   hints:['trim ile yalnız boşluktan oluşan girdiyi yok say.','Erişilebilir ad bu alıştırmada basitleştirilmiş biçimde modellenir.'],
   body:`    let aria = aria.trim();
    let gorunen = gorunen.trim();
    if !aria.is_empty() { aria.into() }
    else if !gorunen.is_empty() { gorunen.into() }
    else { "etiket gerekli".into() }`,
   reasoning:'Bir kontrolün erişilebilir adı, görünümü okuyamayan kullanıcıya amacını aktarır.',
   cases:[['""," Kapat "','Kapat'],['" Kaydet ",""','Kaydet'],['"İleri","İleri git"','İleri git'],['" ",""','etiket gerekli']],
   example:demo('println!("{}", " Sonraki adım ".trim());')}),
 tutorial(ileri,'dioxus-test-dagitim','Test, Hata Ayıklama ve Dağıtım','Saf mantığı test et, çıktıyı doğru hedefe yayınla.',40,
  [docs('Web testleri','guides/testing/web'),docs('Dağıtım','guides/deploy/'),docs('Paketleme','tutorial/bundle')],
  'Saf dönüşümleri Rust unit testleriyle sınayabilirsin. Arayüz sözleşmesinde sayfada görünen başlık, durum metni ve klavye etkileşimi gibi dış davranışları test et. Tarayıcı testleri router, form ve yükleme durumunun birlikte çalıştığını ölçer. Geliştirme sunucusundaki HMR, temiz bir release derlemesinin yerini tutmaz.\n\nWeb hedefinde statik varlıklar dağıtılır. Full-stack hedefinde sunucu binarı da gerekir, yalnızca HTML ve WASM dosyalarını kopyalamak server function rotalarını yayınlamaz. Build tamamlandığında çıktının yerini terminalden doğrula. Alt rota doğrudan açılıyor mu, statik varlıklar geliyor mu ve hata yanıtları doğru mu kontrol et.',
  ['Unit, arayüz ve dağıtım kontrollerini ayır','Web ve full-stack dağıtım girdilerini doğru seç'],
  {notes:'Web şablonunu proje kökünde test ve release derlemesinden geçir. Full-stack için dağıtım rehberindeki sunucu yapılandırmasını izle. Uygulama yayınlanınca /bilgi gibi doğrudan açılan bir alt rotayı da kontrol et.',code:`
cargo test
dx build --platform web --release

# Test et: ana sayfa → alt rota → sayfayı yenile → asset isteklerini gözlemle
`},
  {parameters:'web: bool, sunucu_gerekli: bool, asset_var: bool',result:"&'static str",task:'Varlık yoksa “eksik asset”, varlık varsa ve sunucu gerekiyorsa “sunucu ve asset”, salt web ise “statik”, kalan durumda “native” döndür.',
   hints:['Önce gerekli derleme çıktısını kontrol et.','Server function olan projede sunucu süreci gerekir.'],
   body:`    if !asset_var { "eksik asset" }
    else if sunucu_gerekli { "sunucu ve asset" }
    else if web { "statik" }
    else { "native" }`,
   reasoning:'Yayın çıktısını seçmek için hedef ve sunucu gereksinimi birlikte değerlendirilir.',
   cases:[['true,false,true','statik'],['true,true,true','sunucu ve asset'],['false,false,true','native'],['true,true,false','eksik asset']],
   example:demo('let hedef = "web"; assert_ne!(hedef, "desktop"); println!("hedef doğrulandı");')}),
]

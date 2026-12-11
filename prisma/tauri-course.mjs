import { tutorial } from './ui-tutorial.mjs'

export const tauriCourse = {
 id:'tauri',title:'Tauri 2 ile Masaüstü Geliştirme',
 description:'Kurulumdan paketlemeye kadar Tauri’nin WebView, Rust komutları, durum, pencere, eklenti ve izin modelini konu konu öğren.',
 modules:[
  ['tauri-giris','Giriş · Kurulum, mimari ve IPC'],
  ['tauri-orta','Orta · Durum, olaylar, pencereler ve eklentiler'],
  ['tauri-ileri','İleri · Güvenlik, test ve dağıtım'],
 ],
}
const [giris,orta,ileri]=tauriCourse.modules.map(([id])=>id)
const docs=(title,path)=>[`Tauri · ${title}`,`https://v2.tauri.app/${path}/`,'Tauri v2']
const cmd=docs('Rust komutları','develop/calling-rust')
const labExample=(code)=>`fn main() { ${code} }`

export const tauriLessons = [
 tutorial(giris,'tauri-kurulum','Tauri Kurulumu ve İlk Çalıştırma','Web arayüzü ile Rust sürecini aynı geliştirme akışında başlat.',30,
  [docs('Ön koşullar','start/prerequisites'),docs('Proje oluşturma','start/create-project')],
  'Tauri bir WebView içinde web arayüzünü gösterir. Rust süreci işletim sistemiyle konuşur. Bu nedenle proje için hem Rust araç zinciri hem seçtiğin frontend paket yöneticisi gerekir. Windows’ta Microsoft C++ Build Tools ve WebView2, macOS’ta Xcode araçları, Linux’ta dağıtıma uygun WebKitGTK paketleri gerekir. Resmî ön koşul listesini kendi işletim sistemin için uygula.\n\ncreate-tauri-app sihirbazında TypeScript ve Vanilla seçerek en küçük yüzeyle başla. npm install arayüz paketlerini kurar. npm run tauri dev arayüz geliştirme sunucusunu ve Rust uygulamasını birlikte başlatır. Sadece npm run dev çalıştırırsan arayüz tarayıcıda açılabilir; native IPC köprüsü o ortamda hazır olmayabilir.',
  ['Platform bağımlılıklarını ayırt et','Frontend geliştirme sunucusu ile Tauri kipinin farkını açıkla'],
  {notes:'İlk iki komutu boş bir üst dizinde çalıştır. Sihirbazda proje adını tauri-lab, paket yöneticisini npm, şablonu Vanilla ve dili TypeScript seç. Son komut masaüstü penceresi açar. Sonraki dersler aynı iskeletin ilgili dosyalarına uygulanabilir.',code:`
rustc --version
npm create tauri-app@latest
cd tauri-lab
npm install
npm run tauri dev
`},
  {parameters:'hedef: &str, rust_var: bool, webview_var: bool',result:"&'static str",
   task:'windows, macos ve linux hedeflerini kabul et. Bilinmeyen hedefte “hedef”, Rust yoksa “rust”, WebView ön koşulu yoksa “webview”, aksi durumda “hazır” döndür. Öncelik bu sırada.',
   hints:['matches! birden fazla sabit kalıbı kontrol eder.','Erken return ile ilk eksik koşulu döndür.'],
   body:`    if !matches!(hedef, "windows" | "macos" | "linux") { return "hedef"; }
    if !rust_var { return "rust"; }
    if !webview_var { return "webview"; }
    "hazır"`,
   reasoning:'İlk başarısız denetim kurulum sırasındaki somut eksikliği gösterir.',
   cases:[['"linux",true,true','hazır'],['"windows",true,false','webview'],['"macos",false,false','rust'],['"wasm",true,true','hedef']],
   example:labExample('println!("{}", matches!(std::env::consts::OS, "linux" | "windows" | "macos"));')}),
 tutorial(giris,'tauri-yapi','Proje Yapısı ve Yapılandırma','Hangi ayarın hangi dosyada bulunduğunu öğren.',25,
  [docs('Proje yapısı','start/project-structure'),docs('Yapılandırma','reference/config')],
  'src/ arayüzü, src-tauri/ Rust paketini içerir. src-tauri/src/lib.rs içinde Builder ve plugin kayıtları bulunur. Masaüstü şablonunun main.rs dosyası genellikle kütüphanedeki run fonksiyonunu çağırır. tauri.conf.json geliştirme URL’sini, derlenmiş frontend dizinini, pencereleri ve paket bilgilerini tanımlar.\n\ndevUrl yalnızca geliştirme sunucusuna işaret eder. frontendDist üretim çıktısının src-tauri dizinine göre yoludur. Mevcut yapılandırmadaki identifier, productName ve güvenlik ayarlarını koruyarak ilgili anahtarları değiştir. URL’nin çalışması üretim paketinde dosyaların doğru yerde olduğunu garanti etmez.',
  ['Arayüz, Rust ve yapılandırma dosyalarını ayır','Geliştirme ve paketleme girdilerini eşleştir'],
  {notes:'Aşağıdaki build bölümünü src-tauri/tauri.conf.json içine birleştir. Şablon npm run dev ile 1420 portunu kullanıyorsa değerleri koru. npm run build sonunda dist dizini oluşmalı.',code:`
{
  "build": {
    "beforeDevCommand": "npm run dev",
    "devUrl": "http://localhost:1420",
    "beforeBuildCommand": "npm run build",
    "frontendDist": "../dist"
  }
}
`},
  {parameters:'dosya: &str',result:"&'static str",task:'src-tauri/tauri.conf.json için “ayar”, src-tauri/src/ altı için “rust”, src/ altı için “arayüz”, kalanında “diğer” döndür.',
   hints:['En özel dosyayı önce kontrol et.','starts_with dizin ön ekini sınar.'],
   body:`    if dosya == "src-tauri/tauri.conf.json" { "ayar" }
    else if dosya.starts_with("src-tauri/src/") { "rust" }
    else if dosya.starts_with("src/") { "arayüz" }
    else { "diğer" }`,
   reasoning:'Yükleme ve derleme davranışı yapılandırmaya, native işlemler Rust koduna aittir.',
   cases:[['"src-tauri/tauri.conf.json"','ayar'],['"src-tauri/src/lib.rs"','rust'],['"src/main.ts"','arayüz'],['"package-lock.json"','diğer']],
   example:labExample('println!("{}", "src/main.ts".starts_with("src/"));')}),
 tutorial(giris,'tauri-command-invoke','Command ve invoke ile IPC','JavaScript’ten tür güvenli bir Rust işlemi çağır.',35,
  [cmd,docs('Süreç modeli','concept/process-model')],
  'Bir command, arayüzün Rust’a yaptığı istek ve yanıt çağrısıdır. #[tauri::command] ile işaretlenen fonksiyon generate_handler! listesine kaydedilir. Arayüz @tauri-apps/api/core paketinden invoke kullanır. invoke bir Promise döndürür. Rust argümanları varsayılan ayarla JavaScript tarafında camelCase anahtar olarak gönderilir.\n\nArayüz olayını command içinde çalıştırılan işten ayır. Örneğin butonun görünümü arayüzde kalır, native bir işlem Rust’ta yürür. Komut adı ve argümanlar bir sözleşmedir. invoke bulunamıyorsa pencerenin Tauri üzerinden açıldığını ve handler kaydını kontrol et.',
  ['Command kaydet ve çağır','Rust ile JavaScript arasındaki argüman adını doğru kullan'],
  {notes:'Rust bölümünü src-tauri/src/lib.rs dosyasına ekle ve örnek invoke_handler satırını mevcut Builder zincirine koy. TypeScript satırlarını src/main.ts içine koy. Çıktı “Merhaba, Ada!” olur.',code:`// src-tauri/src/lib.rs
#[tauri::command]
fn selamla(kullanici_adi: String) -> String {
    format!("Merhaba, {}!", kullanici_adi.trim())
}
// Mevcut Builder zincirinde:
// .invoke_handler(tauri::generate_handler![selamla])

// src/main.ts
import { invoke } from "@tauri-apps/api/core";
const mesaj = await invoke<string>("selamla", { kullaniciAdi: "Ada" });
console.log(mesaj);`},
  {parameters:'ad: &str',result:'String',task:'Adın baş ve son boşluklarını sil. Sonuç boşsa “Merhaba, misafir!”, doluysa “Merhaba, {ad}!” üret.',
   hints:['trim, ödünç bir metin dilimi verir.','format! sonucu String üretir.'],
   body:`    let ad = ad.trim();
    let ad = if ad.is_empty() { "misafir" } else { ad };
    format!("Merhaba, {ad}!")`,
   reasoning:'Komutun saf dönüşümünü IPC dışından da test edebilirsin.',
   cases:[['" Ada "','Merhaba, Ada!'],['""','Merhaba, misafir!'],['"  Deniz  "','Merhaba, Deniz!']],
   example:labExample('println!("Merhaba, {}!", " Rust ".trim());')}),
 tutorial(giris,'tauri-serde-hatalar','Serileştirme ve Komut Hataları','JSON sözleşmesi tasarla ve arayüzde hataları yönet.',34,[cmd],
  'invoke ile gelen nesneleri Deserialize, dönecek değerleri Serialize ile Rust türlerine bağla. Result<T, E> kullanıldığında Ok değeri Promise’i tamamlar, serileştirilebilir Err değeri Promise’i reddeder. Arayüz taşıma hatası, kullanıcı girdisi hatası ve beklenmedik hatayı farklı şekilde sunabilir.\n\nRust hata türü serileştirilebilir olmalı. Kullanıcıya gösterilecek hata için kararlı bir kod ve anlaşılır bir mesaj taşı. std::io::Error gibi dahili hata türlerini doğrudan döndürmek yerine sınırda uygulama hatasına çevir. Tür eşleşmesi, Rust tarafında çalışma zamanı doğrulamasının yerini tutmaz.',
  ['Deserialize ve Serialize rollerini ayır','Girdi hatasını Result ile döndür'],
  {notes:'Cargo.toml içindeki serde bağımlılığında derive özelliği açık olmalı. Rust komutunu lib.rs içine kaydet. Geçerli uzunluk sayı döndürür, boş girişte arayüz catch dalına düşer.',code:`#[derive(serde::Deserialize)]
struct Girdi { baslik: String }

#[derive(serde::Serialize)]
struct KomutHatasi { kod: &'static str }

#[tauri::command]
fn uzunluk(girdi: Girdi) -> Result<usize, KomutHatasi> {
    let baslik = girdi.baslik.trim();
    if baslik.is_empty() {
        return Err(KomutHatasi { kod: "bos_baslik" });
    }
    Ok(baslik.chars().count())
}

// TypeScript: await invoke("uzunluk", { girdi: { baslik: "Merhaba" } })`},
  {parameters:'baslik: &str, ust: usize',result:'String',task:'trim sonrası boş giriş “bos”, Unicode skaler değer sayısı üst sınırı aşarsa “uzun”, aksi halde “ok:{sayı}” döndür.',
   hints:['chars().count() bayt sayısı yerine skaler değer sayısını verir.','Başarılı sonucu format! ile oluştur.'],
   body:`    let metin = baslik.trim();
    let sayi = metin.chars().count();
    if sayi == 0 { "bos".into() }
    else if sayi > ust { "uzun".into() }
    else { format!("ok:{sayi}") }`,
   reasoning:'Boş ve fazla uzun girdiler farklı uygulama hataları olarak modellenir.',
   cases:[['"şab",3','ok:3'],['" ş ",1','ok:1'],['" ",1','bos'],['"abcd",3','uzun']],
   example:labExample('println!("{}", "ışık".chars().count());')}),
 tutorial(orta,'tauri-state','State ile Paylaşılan Durum','Birden çok command arasında güvenli veri paylaş.',38,
  [docs('Durum yönetimi','develop/state-management')],
  'Builder::manage ile uygulamaya bir değer kaydet. State<T> komutun bu değere ödünç erişmesini sağlar. Değişiklik gerekiyorsa Mutex gibi iç değiştirilebilirlik sağlayan bir tür seç. Tauri yönetilen durumu paylaştığı için çoğu basit örnekte dışarıdan Arc eklemen gerekmez.\n\nKilit altındaki işi kısa tut. Disk ve ağ işlemi yapacaksan veri kopyasını alıp kilidi bırak. Özellikle std::sync::Mutex koruyucusuyla await sınırını geçme. Birden çok pencere aynı yönetilen değeri okuyabilir, bu yüzden pencereye özgü değerler için pencere etiketini anahtar olarak kullanmak gerekebilir.',
  ['State<T> enjeksiyonunu kullan','Kilit altında atomik bir değişiklik yap'],
  {notes:'lib.rs içindeki Builder’a .manage(Sayac::default()) ve artir komutunun handler kaydını ekle. artir’ı arayüzden iki kez çağırınca 1 ve 2 dönmelidir.',code:`#[derive(Default)]
struct Sayac(std::sync::Mutex<u32>);

#[tauri::command]
fn artir(sayac: tauri::State<'_, Sayac>) -> Result<u32, String> {
    let mut deger = sayac.0.lock().map_err(|_| "Durum kilitlendi".to_owned())?;
    *deger = deger.checked_add(1).ok_or("Sayaç doldu")?;
    Ok(*deger)
}
// Builder: .manage(Sayac::default())
// Handler: tauri::generate_handler![artir]`},
  {parameters:'ilk: u32, artis: u32',result:'String',task:'Mutex ile korunan ilk değeri kilitle, checked_add ile artır. Taşmada “taşma”, başarıda yeni değeri döndür.',
   hints:['Mutex::new(ilk) ve lock() kullan.','checked_add None döndürürse değer değişmemeli.'],
   body:`    let depo = std::sync::Mutex::new(ilk);
    let mut sayi = depo.lock().unwrap();
    let Some(yeni) = sayi.checked_add(artis) else { return "taşma".into() };
    *sayi = yeni;
    sayi.to_string()`,
   reasoning:'Okuma, sınır kontrolü ve yazma aynı kilit altında yapılır.',
   cases:[['4,2','6'],['0,0','0'],['u32::MAX,1','taşma']],
   example:labExample('let n = std::sync::Mutex::new(7); println!("{}", *n.lock().unwrap());')}),
 tutorial(orta,'tauri-olay-kanal','Events ve Channel','Bildirim ile akış arasında doğru IPC aracını seç.',38,
  [docs('Frontend’e bildirim','develop/calling-frontend')],
  'Bir command yanıtı tek sonuç içindir. Event, gevşek bağlı bir bildirim için uygundur. Örneğin ayar değişikliğini birden fazla pencereye duyurabilirsin. Bir isteğe bağlı ilerlemeyi sıralı mesajlar olarak göndermek için Channel kullan. Geniş veri veya sık güncelleme içeren akışlarda tek tek genel event yayınlamak yerine kanalın maliyetini değerlendir.\n\nFrontend tarafında listen ile kaydettiğin dinleyicinin unlisten fonksiyonunu bileşen kaldırılırken çağır. Command içindeki Channel gönderimi başarısız olabilir. Arayüz kapanmışsa hatayı ele al ve işi durdurma gereksinimini ayrıca tasarla.',
  ['Command, Event ve Channel kullanımını ayır','Frontend kaynaklarını kapatmayı hatırla'],
  {notes:'ilerlet komutunu Rust tarafında kaydet. TypeScript örneği 25, 50 ve 100 değerlerini konsola gönderir. Channel için paket @tauri-apps/api/core’dur. Event akışı için Rust’ta use tauri::Emitter ile bir AppHandle üzerinde app.emit("tema-degisti", "koyu") çağırabilirsin.',code:`#[tauri::command]
fn ilerlet(akis: tauri::ipc::Channel<u8>) -> Result<(), String> {
    for deger in [25, 50, 100] {
        akis.send(deger).map_err(|hata| hata.to_string())?;
    }
    Ok(())
}

// src/main.ts
import { Channel, invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
const temizle = await listen<string>("tema-degisti", olay => console.log(olay.payload));
// Bu ekran kaldırılırken temizle() çağır.
const akis = new Channel<number>();
akis.onmessage = (deger) => console.log(deger);
await invoke("ilerlet", { akis });`},
  {parameters:'tek_yanit: bool, sirali: bool',result:"&'static str",task:'Tek yanıt varsa “command”, aksi halde sıralı akış gerekiyorsa “channel”, diğer durumda “event” döndür.',
   hints:['İlk koşul önceliklidir.','Her durumda tek araç döndür.'],
   body:`    match (tek_yanit, sirali) {
        (true, _) => "command",
        (false, true) => "channel",
        _ => "event",
    }`,
   reasoning:'İstek sözleşmesi gereken iletişim aracını belirler.',
   cases:[['true,false','command'],['true,true','command'],['false,true','channel'],['false,false','event']],
   example:labExample('for yuzde in [25, 50, 100] { println!("{yuzde}"); }')}),
 tutorial(orta,'tauri-pencereler','Pencere ve WebView Yaşam Döngüsü','Pencere etiketleriyle mevcut pencereyi bul veya oluştur.',35,
  [docs('WebviewWindow API','reference/javascript/api/namespacewebviewwindow'),['Tauri · WebviewWindowBuilder','https://docs.rs/tauri/latest/tauri/webview/struct.WebviewWindowBuilder.html','Tauri v2']],
  'Bir WebviewWindow hem işletim sistemi penceresini hem web içeriğini yönetir. Her pencereye benzersiz bir label ver. Tek örnek açılması gereken ayarlar ekranında önce etiketi ara, varsa mevcut pencereye odaklan. Yeni pencere arayüz dosyasını veya tek sayfalı arayüzde farklı bir yolu açabilir.\n\nWindows’ta eşzamanlı bir command içinden WebView oluştururken kilitlenme riski vardır. Resmî Rust belge uyarısına uygun olarak async command veya ayrı iş parçacığı kullan. Pencere kapandığında o pencereye bağlı tüketiciler ve dinleyiciler de temizlenmeli.',
  ['Pencere etiketini yeniden kullan','Yeni pencere açma ile odaklama ilişkisini kur'],
  {notes:'src-tauri/src/lib.rs içine ekle ve handler’a kaydet. Önce uygulama içinde bir butondan iki kez invoke et. İkinci çağrı mevcut ayarlar penceresine odaklanmalı.',code:`use tauri::Manager;

#[tauri::command]
async fn ayarlari_ac(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(pencere) = app.get_webview_window("ayarlar") {
        return pencere.set_focus().map_err(|e| e.to_string());
    }
    tauri::WebviewWindowBuilder::new(
        &app, "ayarlar", tauri::WebviewUrl::App("index.html".into())
    ).title("Ayarlar").build().map_err(|e| e.to_string())?;
    Ok(())
}`},
  {parameters:'etiket: &str, acik: &[&str]',result:"&'static str",task:'Boş etiket için “geçersiz”, etiket açık listesinde varsa “odakla”, aksi halde “oluştur” döndür.',
   hints:['contains ile listede tam eşleşme ara.','Boş etiket önce kontrol edilir.'],
   body:`    if etiket.is_empty() { "geçersiz" }
    else if acik.contains(&etiket) { "odakla" }
    else { "oluştur" }`,
   reasoning:'Etiket kayıt anahtarıdır. Aynı anahtar yeni pencere yaratmadan mevcut pencereye eriştirir.',
   cases:[['"ayarlar",&["ana","ayarlar"]','odakla'],['"yardim",&["ana"]','oluştur'],['"",&[]','geçersiz']],
   example:labExample('println!("{}", ["ana", "ayarlar"].contains(&"ayarlar"));')}),
 tutorial(orta,'tauri-plugin-store','Plugin, Dialog ve Store','Sistem özelliklerini eklentiyle kullan ve tercihleri kaydet.',40,
  [docs('Eklentiler','plugin'),docs('Dialog','plugin/dialog'),docs('Store','plugin/store'),docs('Dosya sistemi','plugin/file-system')],
  'Eklentiler native işlemler için Rust kaydı ve çoğu zaman bir frontend paketi sunar. Tauri CLI’nin add komutu ilgili bağımlılıkları kurar ve kaydı ekler. Dialog dosya seçtirir, FS izinli dosyada okuma ve yazma yapar, Store ise küçük JSON tercihlerine uygundur. Sık kullanılan tercihler için Store kullanmak, her ayarı ayrı dosyaya yazma kodunu azaltır.\n\nDosya seçici kapatıldığında işlemi iptal olarak ele al. Kullanıcının seçtiği yol ile uygulamanın kendi ayar dizinini ayır. Store yüklenince önce varsayılan değeri düşün, sonra yeni değeri set ile yaz ve save çağrısını await et. Yüzeyde bir API sağlanmış olsa bile ilgili capability izinleri gerekebilir.',
  ['Eklentinin Rust ve JavaScript taraflarını bağla','Kalıcı tercih ile geçici durumu ayırt et'],
  {notes:'Önce proje kökünde npm run tauri add store çalıştır. src-tauri/capabilities/default.json içinde ilgili pencere için store:default iznini kontrol et. src/main.ts içine kodu ekle. Yeniden başlattığında seçilen tema daha önce kaydedilmiş olmalı.',code:`import { load } from "@tauri-apps/plugin-store";

const store = await load("ayarlar.json", { defaults: { tema: "sistem" } });
console.log(await store.get<string>("tema"));
await store.set("tema", "koyu");
await store.save();`},
  {parameters:'deger: Option<&str>',result:"&'static str",task:'“açık” ve “koyu” tercihlerini koru. Eksik veya tanınmayan değerde “sistem” döndür.',
   hints:['Some("açık") gibi kalıplar kullan.','Bilinmeyen değer eski bir ayar dosyasından gelebilir.'],
   body:`    match deger {
        Some("açık") => "açık",
        Some("koyu") => "koyu",
        _ => "sistem",
    }`,
   reasoning:'Bozuk veya eski kayıt, desteklenen bir varsayılana düşürülür.',
   cases:[['Some("açık")','açık'],['Some("koyu")','koyu'],['Some("mavi")','sistem'],['None','sistem']],
   example:labExample('println!("{}", None::<&str>.unwrap_or("sistem"));')}),
 tutorial(ileri,'tauri-capabilities','Capabilities ve Dosya Scope’ları','Her pencereye yalnızca gereken ayrıcalıkları ver.',42,
  [docs('Capabilities','security/capabilities'),docs('Command scopes','security/scope'),docs('FS izinleri','plugin/file-system')],
  'Capability bir veya birkaç pencereyi izinlerle ilişkilendirir. Permissions hangi komutların çağrılabileceğini, scope gerekirse hangi kaynaklarda uygulanabileceğini tanımlar. Bir pencere sadece tercih dosyası okuyorsa tüm ev dizinine izin verme. Masaüstü uygulamasına dış kaynaklardan yüklenen içeriği native izinlerle birleştirirken tehdit modelini ayrıca değerlendir.\n\nCustom command’larda argüman doğrulamasını Rust tarafında yap. Frontend doğrulaması güvenlik sınırı değildir. Capability dosyaları bir pencere için birleşebildiğinden dar kapsamın etkisini test ederken diğer capability’lerin eşleşip eşleşmediğini de kontrol et. Dizin içindeki dosya adlarını sıradan metinle birleştirerek güvenlik kararı verme.',
  ['Pencere etiketi, komut izni ve kaynak kapsamını ayırt et','En az ayrıcalıkla bir okuma izni tanımla'],
  {notes:'npm run tauri add fs sonrasında src-tauri/capabilities/ayar-okuma.json dosyasını oluştur. ayarlar etiketli pencereden yalnızca belirtilen uygulama verisi dosyası okunabilir. Diğer capability dosyalarının aynı pencereye ek yazma izni vermediğini kontrol et.',code:`
{
  "identifier": "ayar-okuma",
  "description": "Ayar penceresinin tek dosya okuma izni",
  "windows": ["ayarlar"],
  "permissions": [
    {
      "identifier": "fs:allow-read-text-file",
      "allow": [{ "path": "$APPDATA/ayar.json" }]
    }
  ]
}
`},
  {parameters:'pencere: &str, islem: &str, kaynak: &str',result:'bool',task:'İzin verilmesi için pencere “ayarlar”, işlem “oku” ve kaynak tam olarak “ayar.json” olmalı. Diğer istekleri reddet.',
   hints:['Üç koşulu && ile birleştir.','Yol örneği bir eşleşme modelidir, gerçek dosya sistemi doğrulaması değildir.'],
   body:'    pencere == "ayarlar" && islem == "oku" && kaynak == "ayar.json"',
   reasoning:'Bir izin komut çağrısına da, hedef kaynağa da bağlıdır.',
   cases:[['"ayarlar","oku","ayar.json"','true'],['"ana","oku","ayar.json"','false'],['"ayarlar","yaz","ayar.json"','false'],['"ayarlar","oku","../ayar.json"','false']],
   example:labExample('let izinli = ["ayar.json"]; println!("{}", izinli.contains(&"diger.json"));')}),
 tutorial(ileri,'tauri-test-debug','Test, Mock ve IPC Hata Ayıklama','Saf mantığı, IPC köprüsünü ve native davranışı ayrı sınayabil.',35,
  [docs('Testler','develop/tests'),docs('Debug','develop/debug'),docs('Mock Tauri API','develop/tests/mocking')],
  'Saf Rust dönüşümünü unit test ile doğrula. Bazı frontend testlerinde mockIPC, invoke çağrısına kontrollü yanıt üretir. Gerçek pencere, dialog ve işletim sistemi entegrasyonlarını hedef platformda elle veya desteklenen WebDriver araçlarıyla kontrol et. Mock test, gerçek capability ayarının çalıştığını göstermez.\n\nArayüz hataları için WebView geliştirici araçlarına, Rust panic veya eklenti başlangıcı için terminal çıktısına bak. Bir “command not found” hatasında komut adını ve generate_handler! kaydını birlikte denetle. Paket prod modunda farklı davranıyorsa frontendDist dahil paket yapılandırmasını kontrol et.',
  ['Saf komut mantığı ile IPC entegrasyonunu ayır','Tekrarlanabilir bir hata ayıklama planı oluştur'],
  {notes:'Rust kısmını lib.rs içine yerleştir ve src-tauri içinde cargo test çalıştır. İlk test başlığın trim davranışını doğrular. TypeScript testinde mockIPC ayrı bir frontend test ortamında kullanılır.',code:`fn etiket(deger: &str) -> String {
    deger.trim().to_owned()
}

#[cfg(test)]
mod tests {
    #[test]
    fn bosluklar_temizlenir() {
        assert_eq!(super::etiket("  Merhaba  "), "Merhaba");
    }
}

// Frontend test kurulumu: import { mockIPC } from "@tauri-apps/api/mocks";
// mockIPC((komut) => komut === "etiket" ? "Merhaba" : undefined);`},
  {parameters:'asama: &str, komut_var: bool',result:"&'static str",task:'frontend aşamasında “webview”, rust aşamasında “terminal”, ipc aşamasında komut yoksa “handler”, varsa “girdi”, diğerinde “bilinmiyor” döndür.',
   hints:['match içinde (asama, komut_var) kullan.','IPC ve Rust hataları farklı kayıt yüzeylerinde görülebilir.'],
   body:`    match (asama, komut_var) {
        ("frontend", _) => "webview", ("rust", _) => "terminal",
        ("ipc", false) => "handler", ("ipc", true) => "girdi",
        _ => "bilinmiyor",
    }`,
   reasoning:'İlk hata kaynağını sınıflandırmak, yanlış katmanda vakit kaybetmeyi önler.',
   cases:[['"frontend",true','webview'],['"rust",false','terminal'],['"ipc",false','handler'],['"ipc",true','girdi']],
   example:labExample('assert_eq!(" Rust ".trim(), "Rust"); println!("test geçti");')}),
 tutorial(ileri,'tauri-paketleme','Paketleme, İmzalama ve Dağıtım','Geliştirme çıktısından kurulabilir bir sürüm üret.',35,
  [docs('Dağıtım','distribute'),docs('Yapılandırma','reference/config')],
  'Dağıtım derlemesi frontendDist içeriğini paketler. Paket türü hedef işletim sistemine göre değişir. Örneğin Windows MSI veya NSIS, macOS uygulama paketi ve DMG, Linux ise AppImage gibi seçenekler kullanabilir. Tüm hedeflerin kendi sistem bağımlılıkları, sertifika ve dağıtım gereksinimleri vardır. Platformu hedefleyen bir CI matrisi kullanmak bunları görünür kılar.\n\nYerel derleme bitince yeni bir kullanıcı oturumunda veya temiz bir hedef ortamda kurulumu dene. Uygulamanın adı, sürümü, identifier ve ikonları tutarlı olmalı. İmzalama anahtarlarını paket içerisine ya da kaynak koduna koyma. macOS dağıtımında imzalama ile notarization, otomatik güncelleme imzasından ayrı mekanizmalardır.',
  ['Dağıtım derlemesini çalıştır','Platform imzası ve artifact doğrulamasını ayır'],
  {notes:'Komutu hedef platformda, proje kökünde çalıştır. Çıkan kurulum dosyasını src-tauri/target/release/bundle altında hedefe uygun alt dizinde ara. macOS veya Windows imzalama adımlarını resmî dağıtım sayfasından tamamla.',code:`
npm run tauri build

# Örnek platform seçimi: Linux üzerinde yalnız AppImage
npm run tauri build -- --bundles appimage
`},
  {parameters:'hedef: &str, frontend_var: bool',result:"&'static str",task:'Frontend derlenmediyse “frontend” döndür. Hazırsa windows için “msi”, macos için “dmg”, linux için “appimage”, bilinmeyen hedef için “hedef” döndür.',
   hints:['İlk olarak frontend çıktısını kontrol et.','Bu eşlemeler örnek paket tercihleri.'],
   body:`    if !frontend_var { return "frontend"; }
    match hedef { "windows" => "msi", "macos" => "dmg", "linux" => "appimage", _ => "hedef" }`,
   reasoning:'Paketleme ancak web varlıkları hazır olduğunda anlamlıdır.',
   cases:[['"linux",true','appimage'],['"windows",true','msi'],['"macos",true','dmg'],['"linux",false','frontend'],['"web",true','hedef']],
   example:labExample('println!("Hedef: {}", std::env::consts::OS);')}),
 tutorial(ileri,'tauri-updater','Sürüm Kontrolü ve İmzalı Güncelleme','Güncellemeyi bul, imzasını doğrula ve kullanıcıya durum göster.',40,
  [docs('Updater','plugin/updater'),docs('Dağıtım','distribute')],
  'Updater eklentisi yapılandırılan uç noktadan hedef platforma uygun sürümü arar. İmzalı güncelleme paketi için açık anahtar uygulamanın yapılandırmasında bulunur ve özel anahtar yayınlama sisteminde kalır. Framework indirilen güncelleme imzasını doğrular. Platformun kendi uygulama imzası ayrı bir işlemdir.\n\nKontrol, indirme, kurulum ve yeniden başlatma ayrı aşamalardır. Güncelleme yoksa kullanıcıya başarısızlık göstermemelisin. Ağ hatası, geçersiz imza ve sürüm bulunamaması için farklı sonuç düşün. Arayüz ilerleme bilgisi gösterebilir. Dağıtım kanalını değiştirdiğinde eski bir kurulumun güncelleme yolunu da dene.',
  ['Updater yapılandırması ve imzayı ilişkilendir','Güncelleme yaşam döngüsü için durum tasarla'],
  {notes:'Önce updater eklentisini ekle. Resmî kurulum adımlarındaki endpoints ve pubkey alanlarıyla imzalı bir sürüm yayınla ve check iznini aç. Bu örnek yalnızca sürüm arar, kurulum yapmaz.',code:`import { check } from "@tauri-apps/plugin-updater";

try {
  const guncelleme = await check();
  console.log(guncelleme ? "Sürüm: " + guncelleme.version : "Güncel");
} catch (hata) {
  console.error("Sürüm denetimi başarısız", hata);
}`},
  {parameters:'aday_var: bool, imza_gecerli: bool',result:"&'static str",task:'Aday yoksa “güncel”, aday var ama imza geçersizse “reddet”, ikisi de hazırsa “kurulabilir” döndür.',
   hints:['İmza yalnızca bir aday varsa değerlendirilir.','Bu örnek gerçek kriptografik doğrulamayı modellemez.'],
   body:`    if !aday_var { "güncel" }
    else if !imza_gecerli { "reddet" }
    else { "kurulabilir" }`,
   reasoning:'Kurulum, imza doğrulaması başarılı olduğunda değerlendirilebilir.',
   cases:[['false,false','güncel'],['false,true','güncel'],['true,false','reddet'],['true,true','kurulabilir']],
   example:labExample('let surum: Option<&str> = None; println!("{}", surum.unwrap_or("güncel"));')}),
]

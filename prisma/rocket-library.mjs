import { lesson } from './fundamentals.mjs';

export const rocketCourse = {
  id: 'rocket-kutuphane',
  title: 'Rocket ile Kütüphane Ödünç Sistemi',
  description: 'Girişte kataloğu kur, ortada ödünç ve iade akışını geliştir, ileri seviyede request guard ve eşzamanlı istekleri test et.',
  modules: [
    ['rocket-kutuphane-giris', 'Giriş · Katalog, yollar ve yanıtlar'],
    ['rocket-kutuphane-orta', 'Orta · Ödünç, iade ve ortak durum'],
    ['rocket-kutuphane-ileri', 'İleri · Request guard ve eşzamanlılık'],
  ],
};

const belge = (ad, bolum) => [`Rocket · ${ad}`, `https://rocket.rs/guide/v0.5/${bolum}/`, 'Rocket 0.5 rehberi'];
const api = (ad, yol) => [`Rocket · ${ad}`, `https://docs.rs/rocket/0.5.1/rocket/${yol}`, 'Rocket 0.5.1'];
const [giris, orta, ileri] = rocketCourse.modules.map(([id]) => id);
const tarayiciNotu = 'Editörde standart Rust ile endpoint’in iş kuralını test edersin. İndirilebilir Cargo projesinde bu kural gerçek Rocket rotası ve HTTP testleriyle çalışır.';

function ders(moduleId, slug, title, summary, minutes, sources, explanation, objectives, config, example) {
  const item = lesson(moduleId, slug, title, summary, minutes, sources,
    `${explanation}\n\n${tarayiciNotu}`, objectives, config);
  return { ...item, example };
}

export const rocketLessons = [
  ders(giris, 'rocket-katalog', 'Katalog, Rota ve Sorgu',
    'Kitapları listele, müsaitlik filtresi ekle ve bir kitap kimliğini çözümle.', 32,
    [belge('İstekler ve rotalar', 'requests'), belge('Yanıtlar', 'responses')],
    'Rocket’ta #[get("/kitaplar?<musait>")] rota makrosu isteği bir handler ile eşleştirir. Handler’daki Option<bool> sorgu parametresi, filtre gönderilmediğinde None olur. #[get("/kitaplar/<id>")] ise dinamik yol parçasını id: u32 olarak ayrıştırabilir. Projenin mount çağrısı iki rotayı uygulamaya bağlar. Katalogdaki müsaitlik sayısı toplam kopyadan aktif ödünçler çıkarılarak bulunur.',
    ['Rota yolu ile sorgu parametresini ayırt et', 'Müsait kitapları katalog sırasını koruyarak listele'], {
      name: 'katalog', signature: 'fn katalog(kitaplar: &[(u32, u32)], musait: Option<bool>) -> String',
      task: 'Her çift (kitap kimliği, müsait kopya sayısı) biçimindedir. Yalnızca musait Some(true) ise sıfır kopyalı kitapları çıkar. Kimlikleri sıralarını değiştirmeden virgülle birleştir. Boş sonuç boş string olsun.',
      hints: ['musait != Some(true) filtresiz seçimi ifade eder.', 'map ile seçilen kimlikleri string’e dönüştür, sonra join kullan.'],
      body: `    kitaplar.iter()
        .filter(|(_, kopya)| musait != Some(true) || *kopya > 0)
        .map(|(id, _)| id.to_string())
        .collect::<Vec<_>>()
        .join(",")`,
      reasoning: 'Önce filtre uygulanır, sonra seçilen kitap kimlikleri birleştirilir. Rocket handler’ındaki sorgu parametresi aynı filtreyi etkinleştirir.',
      cases: [['&[(1, 2), (2, 0), (3, 1)], Some(true)', '1,3'], ['&[(1, 0), (2, 1)], None', '1,2'],
        ['&[(9, 0)], Some(false)', '9'], ['&[(2, 0)], Some(true)', ''], ['&[], None', '']],
    }, `fn main() {
    let filtre = Some(true);
    let musait_kopya = 2;
    let goster = filtre != Some(true) || musait_kopya > 0;
    println!("Kitap listede görünsün mü? {goster}");
}`),
  ders(giris, 'rocket-odunc-yaniti', 'Ödünç Oluşturma Yanıtı',
    '201, 404 ve 409 durumlarını kütüphane kurallarıyla eşleştir.', 28,
    [belge('Yanıt üretme', 'responses'), api('Created', 'response/status/struct.Created.html')],
    'POST /oduncler yeni bir ödünç kaydı oluşturur. Created::new("/oduncler/1").body(Json(...)) yanıtı 201 durum kodu, oluşturulan kaydın konumu ve JSON gövdesiyle döndürür. Kitap bulunamazsa 404, bir kopya tahsis edilemiyorsa 409 döner. İstemci 201 yanıtındaki Location adresini kullanarak yeni kaydı okuyabilir.',
    ['Başarılı oluşturma ve çakışma yanıtlarını ayırt et', 'Location yolunu ödünç kimliğinden üret'], {
      name: 'yanit', signature: 'fn yanit(kitap_var: bool, kopya_var: bool, odunc_id: u64) -> String',
      task: 'Kitap yoksa "404", kitap var ancak kopya yoksa "409" döndür. Başarıda "201:/oduncler/{odunc_id}" döndür. İki koşul da yanlış ise önce kitap yokluğunu bildir.',
      hints: ['İlk karar kitabın varlığı olmalı.', 'Başarı yolunda format! ile ödünç kimliğini kullan.'],
      body: `    if !kitap_var {
        "404".into()
    } else if !kopya_var {
        "409".into()
    } else {
        format!("201:/oduncler/{odunc_id}")
    }`,
      reasoning: 'Kaynak yokluğu ve mevcut kaynağın durumu ayrı kontrol edilir. Yalnızca başarılı sonuç Location taşır.',
      cases: [['true, true, 72', '201:/oduncler/72'], ['false, true, 1', '404'],
        ['true, false, 7', '409'], ['false, false, 1', '404']],
    }, `fn main() {
    let yeni_odunc_id = 14;
    let konum = format!("/oduncler/{yeni_odunc_id}");
    println!("Oluşturulan kaydın yolu: {konum}");
}`),
  ders(orta, 'rocket-kopya-tahsisi', 'Paylaşılan Durum ve Kopya Tahsisi',
    'Aynı üyeye tekrar ödünç vermeyi engelle ve ilk boş kopyayı seç.', 35,
    [belge('Yönetilen durum', 'state'), api('State', 'struct.State.html')],
    'Uygulama açılırken manage(Mutex::new(depo)) çağrısıyla ortak durum oluşturulur. Handler, aynı türü &State<Mutex<Kutuphane>> olarak ister. Ödünç kaydının kopya numarası fiziksel kopyayı, üye numarası kopyayı ödünç alan kişiyi gösterir. Kopya seçmeden önce aynı üyenin aynı kitapta aktif kaydı olup olmadığı denetlenir. Bir kontrol ile onun sonucunda yapılan yazma aynı kilit altında yapılır.',
    ['Bir kitap için aktif kopyaları sorgula', 'Yinelenen ödünç ve stok yokluğu hatalarını ayır'], {
      name: 'tahsis', signature: 'fn tahsis(toplam: u32, aktif: &[(u32, u32)], uye_id: u32) -> String',
      task: 'Aktif çiftler (üye, kopya) biçimindedir ve aynı kitaba aittir. Üye zaten varsa "zaten_oduncte" döndür. Aksi halde 1 ile toplam arasındaki en küçük boş kopyayı string olarak döndür. Kalmadıysa "kopya_yok" döndür.',
      hints: ['any ile önce üye numarasını ara.', 'Kopya aralığında find kullan ve numarası aktif kayıtlarda geçen kopyaları ele.'],
      body: `    if aktif.iter().any(|(uye, _)| *uye == uye_id) {
        return "zaten_oduncte".into();
    }
    (1..=toplam).find(|kopya| !aktif.iter().any(|(_, tutulan)| tutulan == kopya))
        .map_or_else(|| "kopya_yok".into(), |kopya| kopya.to_string())`,
      reasoning: 'Var olan ödünç önce reddedilir. Sistem tek bir aktif kopya kümesine bakarak ilk boş kopyayı seçer.',
      cases: [['2, &[(7, 1)], 7', 'zaten_oduncte'], ['2, &[(7, 1)], 8', '2'],
        ['3, &[(7, 2), (8, 3)], 9', '1'], ['1, &[(7, 1)], 8', 'kopya_yok'], ['0, &[], 1', 'kopya_yok']],
    }, `fn main() {
    let aktif_kopyalar = [1, 3];
    let bos_kopya = (1..=3).find(|kopya| !aktif_kopyalar.contains(kopya));
    println!("İlk boş kopya: {bos_kopya:?}");
}`),
  ders(orta, 'rocket-iade', 'İade ve Kayıt Sahipliği',
    'Bir ödüncü sahibine göre bul, sonra kopyayı yeniden müsait yap.', 35,
    [belge('Rota parametreleri', 'requests'), belge('HTTP yanıtları', 'responses')],
    'İade için DELETE /oduncler/<id> seçildi. Bu endpoint, aktif ödünç kaydını kaldırır. Başarılı DELETE 204 döndürür ve gövde taşımaz. Ödünç bulunmadığında veya kayıt verilen üye numarasıyla eşleşmediğinde 404 döner. Kopya sayısını ayrı bir sayaçla güncellemek yerine müsaitliği kalan aktif ödünçlerden türetmek tutarlılığı kolaylaştırır.',
    ['Sahiplik denetiminden sonra durumu değiştir', 'İkinci iade girişiminde stoku tekrar artırma'], {
      name: 'iade', signature: 'fn iade(mut kayitlar: Vec<(u64, u32)>, odunc_id: u64, uye_id: u32) -> String',
      task: 'Kayıtlar (ödünç id, üye id) biçimindedir. Yalnızca iki alan da eşleşirse kaydı kaldır ve "204:kalan_sayı" döndür. Eşleşme yoksa listeyi koru ve "404:kalan_sayı" döndür.',
      hints: ['position ile iki koşulu karşılayan kaydın indeksini bul.', 'Önce durumu seç, sonra aynı formatla kalan kayıt sayısını ekle.'],
      body: `    let bulunan = kayitlar.iter().position(|&(id, uye)| id == odunc_id && uye == uye_id);
    let kod = if let Some(indeks) = bulunan {
        kayitlar.remove(indeks);
        204
    } else {
        404
    };
    format!("{kod}:{}", kayitlar.len())`,
      reasoning: 'İade işlemi id ve sahibi birlikte denetler. Başarısız iade hiçbir kayıt kaldırmadığı için kopya durumu da değişmez.',
      cases: [['vec![(1, 7), (2, 8)], 1, 7', '204:1'], ['vec![(1, 7)], 1, 8', '404:1'],
        ['vec![(1, 7)], 99, 7', '404:1'], ['vec![], 1, 7', '404:0']],
    }, `fn main() {
    let mut oduncler = vec![10, 11];
    oduncler.retain(|id| *id != 10);
    println!("Kalan aktif ödünçler: {oduncler:?}");
}`),
  ders(ileri, 'rocket-request-guard', 'Request Guard ile Üye Girdisi',
    'Handler çalışmadan önce üye başlığını denetle ve JSON hata üret.', 38,
    [belge('Request guard', 'requests'), api('FromRequest', 'request/trait.FromRequest.html')],
    'FromRequest, handler için istekten bir değer üretir. Eğitim projesindeki Uye guard’ı tek bir X-Uye-Id değeri bekler ve bunu pozitif u32 olarak ayrıştırır. Hatalı durumda Outcome::Error üretir. Handler Result<Uye, Hata> alarak bu hatayı JSON hata gövdesine dönüştürebilir. Bu başlığı istemci seçtiği için güvenilir bir kimlik oluşturmaz. Gerçek bir uygulamada üyeyi doğrulanmış oturumdan çıkar.',
    ['Tek ve geçerli başlığı ayırt et', 'Girdi denetimi ile kimlik doğrulamanın sınırını açıkla'], {
      name: 'uye', signature: 'fn uye(basliklar: &[&str]) -> String',
      task: 'Yalnızca tek başlık ve ayrıştırılabilen pozitif u32 varsa "ok:{id}" döndür. Başlık eksik, çoklu, sıfır veya geçersizse "400:gecersiz_uye" döndür.',
      hints: ['[deger] dilim kalıbı tam bir eleman kabul eder.', 'parse::<u32>() sonrası sıfır kontrolü yap.'],
      body: `    if let [deger] = basliklar {
        if let Ok(id) = deger.parse::<u32>() {
            if id > 0 { return format!("ok:{id}"); }
        }
    }
    "400:gecersiz_uye".into()`,
      reasoning: 'Başlık sayısı ve türü ayrı doğrulanır. Başarı elde edilirse rota iş kuralını ayrıştırılmış üye numarasıyla çalıştırabilir.',
      cases: [['&["42"]', 'ok:42'], ['&[]', '400:gecersiz_uye'], ['&["1", "2"]', '400:gecersiz_uye'],
        ['&["0"]', '400:gecersiz_uye'], ['&["-1"]', '400:gecersiz_uye'], ['&["4294967296"]', '400:gecersiz_uye']],
    }, `fn main() {
    let gelen = "12";
    match gelen.parse::<u32>() {
        Ok(id) if id > 0 => println!("Üye numarası: {id}"),
        _ => println!("Geçersiz üye numarası"),
    }
}`),
  ders(ileri, 'rocket-son-kopya', 'Son Kopya Yarışı ve Yerel HTTP Testi',
    'Aynı anda gelen iki istekte kapasite kuralını koru.', 42,
    [belge('Test', 'testing'), api('Yerel test istemcisi', 'local/blocking/struct.Client.html'),
      ['Rust · Mutex', 'https://doc.rust-lang.org/1.91.1/std/sync/struct.Mutex.html', 'Rust 1.91.1']],
    'İki istek son kopyayı aynı anda kontrol eder ve yazma ayrı yapılırsa iki ödünç oluşabilir. Mutex ile kontrol ve azaltma aynı kritik bölgede yapılır. Kilit burada yalnızca kısa bellek işlemi için tutulur. .await veya uzun süren I/O boyunca tutulmaz. Cargo projesinin Rocket yerel test istemcisi rota, JSON ve durum kodlarını ağ açmadan sınar. Ayrı bir iş parçacığı testi iki isteğin aynı anda depoya ulaşmasını sağlar.',
    ['Stok kontrolü ile güncellemeyi tek kilitte birleştir', 'Kazanan üyenin kimliğine bağlanmadan yarış sonucunu doğrula'], {
      name: 'dene', signature: 'fn dene(kopya: u32) -> String',
      context: `use std::{sync::{Barrier, Mutex}, thread};`,
      task: 'kopya sayısını Mutex içinde paylaş. İki iş parçacığını Barrier ile aynı anda başlat. Her iş parçacığı tek kilit altında, kopya kaldıysa bir tane alsın. "başarılı:kalan" döndür. Hangi iş parçacığının kazandığını varsayma.',
      hints: ['thread::scope yerel Mutex ve Barrier referanslarının iş parçacıklarında kullanılmasına izin verir.', 'Guard kapsamından çıkana kadar hem kontrolü hem azaltmayı bitir.'],
      body: `    let stok = Mutex::new(kopya);
    let baslangic = Barrier::new(2);
    let basarili = thread::scope(|alan| {
        let istek = || {
            baslangic.wait();
            let mut kalan = stok.lock().unwrap();
            if *kalan == 0 { return 0; }
            *kalan -= 1;
            1
        };
        let ilk = alan.spawn(istek);
        let ikinci = alan.spawn(istek);
        ilk.join().unwrap() + ikinci.join().unwrap()
    });
    format!("{basarili}:{}", stok.into_inner().unwrap())`,
      reasoning: 'İstekler aynı kilidi kullandığından ikinci istek stokun güncellenmiş hâlini görür. 1 kopyada tek işlem başarılı olur.',
      cases: [['0', '0:0'], ['1', '1:0'], ['2', '2:0'], ['4', '2:2']],
    }, `use std::sync::Mutex;

fn main() {
    let stok = Mutex::new(1);
    {
        let mut kalan = stok.lock().unwrap();
        if *kalan > 0 { *kalan -= 1; }
    }
    println!("Kalan kopya: {}", stok.into_inner().unwrap());
}`),
];

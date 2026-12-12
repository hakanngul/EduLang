import {lesson} from './fundamentals.mjs';

const book=(chapter,title)=>[title,`https://doc.rust-lang.org/book/${chapter}.html`,'Rust 2024 · Rust Book (12.12.2026 doğrulandı)'];
const std=(name,path)=>[name,`https://doc.rust-lang.org/1.91.1/std/${path}.html`,'Rust std 1.91.1 (12.12.2026 doğrulandı)'];
const reference=(name,path)=>[name,`https://doc.rust-lang.org/reference/${path}.html`,'Rust Reference (12.12.2026 doğrulandı)'];
function add(moduleId,slug,title,summary,minutes,sources,explanation,objectives,config,example){
 const item=lesson(moduleId,slug,title,summary,minutes,sources,explanation,objectives,config);
 item.example=example;
 item.xp=moduleId.startsWith('ileri-')?75:50;
 return item;
}
export const rustGapModules=[
 ['orta-akilli-pointer','Akıllı pointer ve sahiplik','orta-seviye',3],
 ['orta-eszamanli','Thread ve paylaşımlı durum','orta-seviye',4],
];
export const rustGapCourses=[
 {id:'ileri-seviye',title:'İleri Seviye Rust',description:'Dinamik soyutlama, gelişmiş ödünç alma, Pin, unsafe ve FFI ile üretim sınırlarını güvenle yönet.',modules:[['ileri-soyutlama','Dinamik soyutlama ve makrolar'],['ileri-bellek','Pin, unsafe ve FFI'],['ileri-uretim','Performans ve üretim mimarisi']]},
];
export const rustGapLessons=[
 add('orta-akilli-pointer','box-oz-yineli','Box ve özyinelemeli türler','Box<T> ile boyutu bilinen özyinelemeli enum kur.',30,[book('ch15-01-box','Rust Book · Box<T>'),std('Box','boxed/struct.Box')],
  'Bir enum kendi türünü doğrudan alan olarak taşısa derleyici sabit boyut hesaplayamaz. Box<T> içteki değeri heap üzerinde tutar ve kutunun kendisi sabit boyutlu bir pointer’dır. Bu yüzden Node(i32, Box<Liste>) gibi özyinelemeli yapı kurulabilir. Box tek sahipliğe uyar; kutu taşınırsa eski bağlama kullanılamaz. Bu alıştırmada dilimden bir liste kurup tüm düğümleri dolaş. Boş dilimi de Empty ile temsil et.',
  ['Özyinelemeli enumun neden dolaylılık gerektirdiğini açıkla','Box ile kurulan listeyi güvenli biçimde dolaş'],{
  name:'liste_toplami',signature:'fn liste_toplami(sayilar: &[i32]) -> i32',context:'enum Liste { Dugum(i32, Box<Liste>), Bos }',
  cases:[['&[1, 2, 3]','6'],['&[]','0'],['&[-4, 8, -1]','3'],['&[7]','7']],
  task:'sayilar dilimini tersten dolaşıp Box bağlantılı Liste oluştur. Ardından match ile her düğümün değerini topla.',
  hints:['let mut liste = Liste::Bos ile başla.','for &n in sayilar.iter().rev() içinde eski listeyi Box::new ile sar.'],
  body:`    let mut liste = Liste::Bos;
    for &n in sayilar.iter().rev() {
        liste = Liste::Dugum(n, Box::new(liste));
    }
    let mut toplam = 0;
    let mut simdiki = &liste;
    loop {
        match simdiki {
            Liste::Dugum(n, devam) => { toplam += n; simdiki = devam; }
            Liste::Bos => break,
        }
    }
    toplam`,
  reasoning:'Box, enumun her düğümünü sabit boyutlu yapar. Referansla dolaşma sırasında kutuların sahipliği taşınmaz.',
  },'enum Liste { Dugum(i32, Box<Liste>), Bos }\nfn main() { let liste = Liste::Dugum(3, Box::new(Liste::Bos)); if let Liste::Dugum(n, _) = liste { println!("{n}"); } }'),
 add('orta-akilli-pointer','rc-paylasimli-sahiplik','Rc ile paylaşımlı sahiplik','Tek thread içinde bir değeri birden çok sahip arasında paylaş.',28,[book('ch15-04-rc','Rust Book · Rc<T>'),std('Rc','rc/struct.Rc')],
  'Rc<T>, referans sayımıyla tek thread içinde aynı heap değerine birden çok sahip verir. Rc::clone değerin kendisini kopyalamaz; sayacı artıran yeni bir sahip oluşturur. Son sahip bırakıldığında iç değer bırakılır. Rc<T> thread’ler arasında göndermek için uygun değildir; eşzamanlı paylaşımda Arc<T> gerekir. Bu alıştırma güçlü referans sayısının kopyalar oluşurken ve kapsamdan çıkarken nasıl değiştiğini görünür kılar.',
  ['Rc::clone ile paylaşımlı sahip oluştur','strong_count değerini sahip sayısıyla ilişkilendir'],{
  name:'kalan_sahip',signature:'fn kalan_sahip(kopya: usize) -> usize',context:'use std::rc::Rc;',
  cases:[['0','1'],['1','1'],['3','1'],['8','1']],
  task:'Bir Rc<String> oluştur. kopya kadar Rc::clone değerini Vec içinde tut. Vec kapsamdan çıktıktan sonra özgün Rc için güçlü sahip sayısını döndür.',
  hints:['Bir iç blok içinde let mut sahipler = Vec::new() kullan.','Blok bitince klonlar düşer; sonra Rc::strong_count(&asil) çağır.'],
  body:`    let asil = Rc::new(String::from("paylaşılan"));
    {
        let mut sahipler = Vec::new();
        for _ in 0..kopya { sahipler.push(Rc::clone(&asil)); }
        assert_eq!(Rc::strong_count(&asil), kopya + 1);
    }
    Rc::strong_count(&asil)`,
  reasoning:'Kopyalar blok içinde yaşar. Vec ve klonlar bırakılınca geriye yalnızca asil kalır; güçlü sayım tekrar 1 olur.',
  },'use std::rc::Rc;\nfn main() { let a = Rc::new("veri"); let b = Rc::clone(&a); println!("{}", Rc::strong_count(&b)); }'),
 add('orta-akilli-pointer','refcell-ic-degiskenlik','RefCell ve iç değişkenlik','Ödünç alma kurallarının çalışma zamanı denetimini gör.',30,[book('ch15-05-interior-mutability','Rust Book · RefCell<T>'),std('RefCell','cell/struct.RefCell')],
  'RefCell<T>, tek thread içinde iç değişkenlik sağlar. borrow ve borrow_mut çağrıları Rust’ın birden çok okuyucu ya da tek yazar kuralını çalışma zamanında denetler. Çakışan borrow_mut panic üretir; mümkün olduğunda normal &mut T daha açıktır. RefCell, paylaşımlı bir kapsayıcı içindeki değeri güncellemek gerektiğinde yararlıdır. Bu alıştırmada geçici yazma ödüncünü bitirdikten sonra değeri tekrar oku.',
  ['borrow_mut kapsamını kısa tut','RefCell kural ihlalinin panic olduğunu açıkla'],{
  name:'guncel_deger',signature:'fn guncel_deger(baslangic: i32, degisim: i32) -> i32',context:'use std::cell::RefCell;',
  cases:[['3, 2','5'],['0, -4','-4'],['-7, 7','0']],
  task:'RefCell ile başlangıç değerini tut. borrow_mut ile degisim ekle; yazma ödüncü sona erince güncel değeri döndür.',
  hints:['let hucre = RefCell::new(baslangic) oluştur.','*hucre.borrow_mut() += degisim; ardından ayrı bir okuma yap.'],
  body:`    let hucre = RefCell::new(baslangic);
    *hucre.borrow_mut() += degisim;
    let sonuc = *hucre.borrow();
    sonuc`,
  reasoning:'Yazma RefMut değeri deyim sonunda düşer. Sonraki borrow güvenle okuyabilir; aynı anda ikisini elde tutmak panic üretirdi.',
  },'use std::cell::RefCell;\nfn main() { let sayac = RefCell::new(1); *sayac.borrow_mut() += 1; println!("{}", sayac.borrow()); }'),
 add('orta-eszamanli','thread-join','Thread ve JoinHandle','Taşınan veriyi ayrı thread’de işle ve sonucu bekle.',30,[book('ch16-01-threads','Rust Book · Thread'),std('thread::spawn','thread/fn.spawn')],
  'std::thread::spawn yeni işletim sistemi thread’i başlatır ve JoinHandle verir. move closure, sahip olunan veriyi thread’e taşır; ödünç veriyi rastgele yaşam süresine taşımak güvenli değildir. join, thread bitene kadar bekler ve panik olasılığı nedeniyle Result döndürür. Sonuç sırasını çalışma zamanının zamanlamasına bırakmak yerine handle’ların çıktısını açıkça birleştir. İki alt dilimi sahip olunan Vec değerlerine ayırıp ayrı thread’lerde topla.',
  ['move closure ile sahipliği thread’e taşı','join ile iki sonucu birleştir'],{
  name:'iki_thread_toplami',signature:'fn iki_thread_toplami(sayilar: Vec<i64>) -> i64',context:'use std::thread;',
  cases:[['vec![1, 2, 3, 4]','10'],['vec![]','0'],['vec![-4, 9, 1]','6'],['vec![7]','7']],
  task:'Girdiyi ortadan iki sahip olunan parçaya ayır. İki thread her parçayı toplasın. Her iki handle’ı join ederek toplamı döndür.',
  hints:['let orta = sayilar.len() / 2 ve split_at kullan.','Parçaları to_vec ile sahip olunan hale getir; her closure move olsun.'],
  body:`    let orta = sayilar.len() / 2;
    let (sol, sag) = sayilar.split_at(orta);
    let sol = sol.to_vec();
    let sag = sag.to_vec();
    let a = thread::spawn(move || sol.into_iter().sum::<i64>());
    let b = thread::spawn(move || sag.into_iter().sum::<i64>());
    a.join().unwrap() + b.join().unwrap()`,
  reasoning:'Kopyalanan iki Vec thread içinde sahiplenilir. join her iki sonuç için bekler; test edilen toplam zamanlama sırasına bağlı değildir.',
  },'use std::thread;\nfn main() { let is = thread::spawn(|| 21 * 2); println!("{}", is.join().unwrap()); }'),
 add('orta-eszamanli','std-mpsc-kanal','std::sync::mpsc ile mesaj','Thread’ler arasında sahipliği kanal üzerinden aktar.',30,[book('ch16-02-message-passing','Rust Book · Mesajlaşma'),std('mpsc','sync/mpsc/index')],
  'std::sync::mpsc çok üreticili tek tüketicili bir kanaldır. send değerin sahipliğini gönderir; gönderilen String eski yerde kullanılamaz. Receiver::iter, göndericiler kapatılıp kuyruk boşalana kadar değer üretir. Gönderici klonları açık kalırsa alıcı sonsuza kadar bekleyebilir. Sınırsız kanal yerine yük denetimi gerekiyorsa sync_channel kullanılabilir. Bu derste üretici thread verileri gönderir ve kanal kapandığında tüketici toplamı döndürür.',
  ['send ile sahiplik devrini açıkla','Gönderici kapandığında alıcı döngüsünü bitir'],{
  name:'kanal_toplami',signature:'fn kanal_toplami(sayilar: Vec<i32>) -> i32',context:'use std::sync::mpsc;\nuse std::thread;',
  cases:[['vec![2, 4, 6]','12'],['vec![]','0'],['vec![-3, 8, 1]','6']],
  task:'mpsc::channel aç. Üretici thread, sayıları sırayla göndersin. Alıcı kanal kapanana kadar okuyup toplamı döndürsün.',
  hints:['let (tx, rx) = mpsc::channel() ile başla.','for sayi in sayilar { tx.send(sayi).unwrap(); } üretici içinde çalışabilir.'],
  body:`    let (tx, rx) = mpsc::channel();
    let uretici = thread::spawn(move || {
        for sayi in sayilar { tx.send(sayi).unwrap(); }
    });
    let toplam = rx.iter().sum();
    uretici.join().unwrap();
    toplam`,
  reasoning:'Üretici tamamlandığında tx düşer. Alıcı bekleyen tüm sayıları alıp sonra None durumunda döngüyü bitirir.',
  },'use std::sync::mpsc;\nuse std::thread;\nfn main() { let (tx, rx) = mpsc::channel(); thread::spawn(move || tx.send(7).unwrap()).join().unwrap(); println!("{}", rx.recv().unwrap()); }'),
 add('orta-eszamanli','arc-mutex-sayac','Arc ve Mutex','Birden çok thread’in ortak sayacı güvenle güncellemesini sağla.',32,[book('ch16-03-shared-state','Rust Book · Paylaşımlı durum'),std('Arc','sync/struct.Arc'),std('Mutex','sync/struct.Mutex')],
  'Arc<T>, atomik referans sayımıyla bir değeri thread’ler arasında paylaşır. Mutex<T> aynı anda tek thread’in iç değeri değiştirmesini sağlar. lock bir MutexGuard döndürür; guard kapsamdan çıktığında kilit serbest kalır. Arc tek başına iç değeri değiştirilebilir yapmaz. PoisonError, kilit tutulurken bir thread paniklediğinde ortaya çıkabilir. Her artışı kısa kilit kapsamında yap ve bütün thread’lerin tamamlanmasını bekle.',
  ['Arc::clone ile ortak durum paylaş','MutexGuard kapsamını kısa tut'],{
  name:'ortak_sayac',signature:'fn ortak_sayac(artislar: &[u32]) -> u32',context:'use std::sync::{Arc, Mutex};\nuse std::thread;',
  cases:[['&[1, 2, 3]','6'],['&[]','0'],['&[5, 0, 7, 8]','20']],
  task:'Arc<Mutex<u32>> oluştur. Her artış için bir thread başlat; thread kilidi alıp sayacı artırsın. Tüm handle’ları bekleyip sonucu döndür.',
  hints:['let sayac = Arc::new(Mutex::new(0u32)) ile başla.','Her döngüde let ortak = Arc::clone(&sayac) ve let artis = *artis kullan.'],
  body:`    let sayac = Arc::new(Mutex::new(0u32));
    let mut isler = Vec::new();
    for &artis in artislar {
        let ortak = Arc::clone(&sayac);
        isler.push(thread::spawn(move || { *ortak.lock().unwrap() += artis; }));
    }
    for is in isler { is.join().unwrap(); }
    let sonuc = *sayac.lock().unwrap();
    sonuc`,
  reasoning:'Arc her thread’e sahiplik verir. Mutex aynı anda yapılan artışların kaybolmasını engeller. join sonrası son değer okunur.',
  },'use std::sync::{Arc, Mutex};\nuse std::thread;\nfn main() { let n = Arc::new(Mutex::new(0)); let m = Arc::clone(&n); thread::spawn(move || *m.lock().unwrap() += 1).join().unwrap(); println!("{}", n.lock().unwrap()); }'),
 add('ileri-soyutlama','trait-objects-dyn','Trait objects ve dyn','Farklı somut türleri ortak davranış üzerinden kullan.',32,[book('ch18-02-trait-objects','Rust Book · Trait objects'),std('Box','boxed/struct.Box')],
  'Generic tür parametreleri çoğu kullanımda her somut tür için ayrı kod üretir. Box<dyn Trait> ise çalışma zamanında farklı somut türlerden gelen değerleri aynı koleksiyonda saklayabilir; çağrı dinamik dağıtım kullanır. Trait object yalnızca nesne güvenliği koşullarını sağlayan trait’lerle kurulabilir. Bu örnekte iki farklı etiketleme stratejisini aynı Etiket trait’i üzerinden seç. Gerçek projede seçim zamanı, koleksiyon çeşitliliği ve performans gereksinimini değerlendir.',
  ['dyn Trait ile heterojen davranış seç','Nesne güvenliği kısıtını açıkla'],{
  name:'etiketi_goster',signature:'fn etiketi_goster(ad: &str, buyuk: bool) -> String',
  context:`trait Etiket { fn yaz(&self, ad: &str) -> String; }
struct Duz;
struct Buyuk;
impl Etiket for Duz { fn yaz(&self, ad: &str) -> String { format!("[{ad}]") } }
impl Etiket for Buyuk { fn yaz(&self, ad: &str) -> String { format!("[{}]", ad.to_uppercase()) } }`,
  cases:[['"Rust", false','[Rust]'],['"go", true','[GO]'],['"", false','[]'],['"ışık", true','[IŞIK]']],
  task:'buyuk değerine göre Box<dyn Etiket> içine Duz veya Buyuk koy. Seçilen davranışın yaz metodunu çağırıp String döndür.',
  hints:['let bicim: Box<dyn Etiket> = if buyuk { ... } else { ... }; yaz.','Box::new(Buyuk) ve Box::new(Duz) kullan.'],
  body:`    let bicim: Box<dyn Etiket> = if buyuk { Box::new(Buyuk) } else { Box::new(Duz) };
    bicim.yaz(ad)`,
  reasoning:'Her iki Box değeri aynı trait object türüne dönüştürülür. Çağrı seçilen somut implementasyona yönelir.',
  },'trait Ses { fn soyle(&self) -> &str; }\nstruct Kedi;\nimpl Ses for Kedi { fn soyle(&self) -> &str { "miyav" } }\nfn main() { let ses: Box<dyn Ses> = Box::new(Kedi); println!("{}", ses.soyle()); }'),
 add('ileri-soyutlama','macro-rules-kalip','macro_rules! ile tekrar','Bir makronun kalıp eşleşmesini ve ifade üretmesini uygula.',30,[book('ch19-06-macros','Rust Book · Macros'),reference('Macros','macros')],
  'macro_rules! sözdizimsel kalıpları eşleştirip yeni Rust kodu açar. Fonksiyonun aksine makro, aldığı token’ların türü belirlenmeden önce genişler. $deger:expr bir ifadeyi, tekrar kalıpları birden çok öğeyi yakalayabilir. Üretilen kodda yanlışlıkla aynı değişken adını veya ifadeyi iki kez değerlendirmek hatalı davranış doğurabilir. Küçük bir makroyu gerçek bir ifadeye genişlet ve bölme sıfır durumunu açıkça işle.',
  ['expr eşleştiricisini tanı','Makro genişlemesinde tek değerlendirme yap'],{
  name:'bolum_etiketi',signature:'fn bolum_etiketi(a: i32, b: i32) -> String',
  context:`macro_rules! guvenli_bol {
    ($pay:expr, $payda:expr) => {{
        let pay = $pay;
        let payda = $payda;
        if payda == 0 { String::from("sıfıra bölünemez") }
        else { (pay / payda).to_string() }
    }};
}`,
  cases:[['12, 3','4'],['3, 0','sıfıra bölünemez'],['-9, 2','-4'],['0, 7','0']],
  task:'Verilen guvenli_bol! makrosunu a ve b ile çağırıp ürettiği String değerini döndür.',
  hints:['Makro çağrısı fonksiyondan farklı olarak ! kullanır.','Son ifade guvenli_bol!(a, b) olabilir.'],
  body:'    guvenli_bol!(a, b)',
  reasoning:'Makro girdileri yerel pay ve payda değişkenlerine bir kez atanır; sıfır durumunda bölme hiç çalışmaz.',
  },'macro_rules! iki_kat { ($x:expr) => { $x * 2 }; }\nfn main() { println!("{}", iki_kat!(21)); }'),
 add('ileri-soyutlama','cow-ileri-yasam','Cow ve ödünç yaşamı','Gerektiğinde kopyalayan bir arayüz tasarla.',32,[std('Cow','borrow/enum.Cow'),book('ch10-03-lifetime-syntax','Rust Book · Lifetimes')],
  'Cow<\'a, str>, metni ödünç alınmış veya sahip olunan biçimde taşıyabilir. Dönüştürme gerekmiyorsa Borrowed ile tahsis yapmadan aynı veriyi döndürür; değişiklik gerekiyorsa Owned yeni String tutar. Yaşam süresi parametresi ödünç varyantın girdiden uzun yaşayamayacağını ifade eder. Bu teknik her yeri clone ile kopyalamak yerine yalnız gerektiğinde ayırmaya yarar. Özellikle API sınırında çıktı tipi ile sahiplik ilişkisini imzada görünür kıl.',
  ['Cow::Borrowed ve Cow::Owned seçimini yap','Dönüş yaşam süresini girdiye bağla'],{
  name:'temiz_gorunum',signature:"fn temiz_gorunum<'a>(metin: &'a str, kirp: bool) -> std::borrow::Cow<'a, str>",
  cases:[['" Rust ", false',' Rust '],['" Rust ", true','Rust'],['"ışık", true','ışık'],['"", false','']],
  task:'kirp yanlışsa Cow::Borrowed(metin) döndür. Doğruysa metni trim ile kırpıp Cow::Owned(String) döndür.',
  hints:['std::borrow::Cow::Borrowed(metin) tahsis yapmaz.','trim().to_owned() yeni String üretir.'],
  body:`    if kirp {
        std::borrow::Cow::Owned(metin.trim().to_owned())
    } else {
        std::borrow::Cow::Borrowed(metin)
    }`,
  reasoning:'Ödünç yol girdiyle aynı yaşam süresini taşır. Kirpma yolunda sonuç kendi belleğine sahip olduğu için girdiden bağımsız olabilir.',
  },'use std::borrow::Cow;\nfn etiket(ad: &str) -> Cow<\'_, str> { Cow::Borrowed(ad) }\nfn main() { println!("{}", etiket("Rust")); }'),
 add('ileri-bellek','pin-phantom-pinned','Pin ve !Unpin','Adres kararlılığının neyi garanti ettiğini öğren.',34,[std('Pin','pin/struct.Pin'),std('PhantomPinned','marker/struct.PhantomPinned')],
  'Pin<P>, pinlenen hedefin güvenli yollarla başka adrese taşınmasını kısıtlar. Çoğu sıradan tür Unpin olduğu için Pin tek başına özel bir etki yaratmaz. PhantomPinned taşıyan bir tür !Unpin olur; onu Box::pin ile sabit bir heap konumuna yerleştirebilirsin. Pin, iç referans kullanan Future gibi yapılarda önemlidir, fakat kendi kendine referans kurmak güvenlik değişmezlerini ayrıca gerektirir. Bu ders yalnız pinlenen değeri güvenli biçimde okur; tehlikeli öz referans üretmez.',
  ['Pin ve Unpin ayrımını açıkla','!Unpin değeri get_ref ile oku'],{
  name:'pinli_iki_kat',signature:'fn pinli_iki_kat(n: i32) -> i32',
  context:`use std::marker::PhantomPinned;
struct Sabit { deger: i32, _pin: PhantomPinned }`,
  cases:[['4','8'],['0','0'],['-3','-6']],
  task:'Sabit değeri Box::pin ile oluştur. pin.as_ref().get_ref().deger okuyup iki katını döndür.',
  hints:['Box::pin(Sabit { deger: n, _pin: PhantomPinned }) kullan.','Pin<&Sabit> üzerinden get_ref güvenli okumadır.'],
  body:`    let pin = Box::pin(Sabit { deger: n, _pin: PhantomPinned });
    pin.as_ref().get_ref().deger * 2`,
  reasoning:'PhantomPinned, Sabit türünü !Unpin yapar. Box::pin sonrasında güvenli API ile hedef taşınmaz; get_ref yalnız okur.',
  },'use std::marker::PhantomPinned;\nstruct Sabit { n: i32, _pin: PhantomPinned }\nfn main() { let x = Box::pin(Sabit { n: 21, _pin: PhantomPinned }); println!("{}", x.as_ref().get_ref().n); }'),
 add('ileri-bellek','unsafe-ham-pointer','unsafe ve ham pointer','Ham pointer okumasının güvenlik önkoşullarını belirt.',34,[book('ch20-01-unsafe-rust','Rust Book · Unsafe Rust'),reference('Unsafe blocks','expressions/block-expr')],
  'Ham pointer (*const T) referans gibi derleme zamanında geçerlilik garantisi taşımaz. Dereference işlemi unsafe blok gerektirir. Bu sözdizimi derleyicinin bellek kurallarını kaldırmaz: pointer hâlâ geçerli, hizalı ve doğru türü göstermelidir. Güvenli bir yerel değişkenden pointer üretip aynı kapsamda yalnız okumak bu örneğin güvenlik değişmezidir. Gerçek kütüphane kodunda unsafe bloğun hemen üstünde neden güvenli olduğunu belgelemelisin.',
  ['unsafe işlemi ile güvenli arayüzü ayır','Ham pointer dereference önkoşulunu yaz'],{
  name:'ham_okuma',signature:'fn ham_okuma(n: i32) -> i32',
  cases:[['7','7'],['0','0'],['-12','-12']],
  task:'n değerinin adresinden *const i32 oluştur. n kapsam içindeyken unsafe blokta pointer’ı dereference edip sonucu döndür.',
  hints:['let ptr = &n as *const i32 yaz.','unsafe { *ptr } ifadesini kullan.'],
  body:`    let ptr = &n as *const i32;
    // SAFETY: n bu fonksiyonun sonuna kadar canlı ve ptr &n adresinden üretildi.
    unsafe { *ptr }`,
  reasoning:'Pointer aynı fonksiyon içinde yaşayan n değerini işaret eder; adres geçerli ve i32 için hizalıdır. unsafe yalnız gerekli işlemi sarar.',
  },'fn main() { let n = 42; let ptr = &n as *const i32; println!("{}", unsafe { *ptr }); }'),
 add('ileri-bellek','ffi-c-abi','FFI ve C ABI','C fonksiyon çağrısında ABI ve güven sınırını gör.',34,[book('ch20-01-unsafe-rust','Rust Book · Unsafe Rust'),['Rustonomicon · FFI','https://doc.rust-lang.org/nomicon/ffi.html','Rustonomicon (12.12.2026 doğrulandı)']],
  'FFI başka dilde derlenmiş kodla ABI üzerinden konuşur. extern "C" bildirimi C çağrı kuralını seçer; parametre ve dönüş türleri C tarafıyla uyumlu olmalıdır. Dış fonksiyonun sözleşmesini Rust derleyicisi doğrulayamaz, bu yüzden çağrı unsafe içindedir. Bu örnekte Linux ortamındaki standart C abs fonksiyonu kullanılır. i32::MIN için C abs sonucu temsil edilemediğinden onu çağırmadan önce ayrı ele al; platform bağımlı FFI kodunu taşınabilir çekirdek mantığından ayır.',
  ['extern C bildiriminin anlamını açıkla','FFI çağrısı öncesi sayısal önkoşulu kontrol et'],{
  name:'c_mutlak',signature:'fn c_mutlak(n: i32) -> String',
  context:'unsafe extern "C" { fn abs(value: i32) -> i32; }',
  cases:[['-7','7'],['0','0'],['8','8'],['i32::MIN','taşma']],
  task:'n == i32::MIN ise “taşma” döndür. Diğer değerlerde unsafe abs(n) C çağrısını yapıp sonucu String olarak döndür.',
  hints:['Önce i32::MIN durumundan return ile çık.','unsafe { abs(n) }.to_string() çağır.'],
  body:`    if n == i32::MIN { return String::from("taşma"); }
    // SAFETY: i32::MIN elendi; kalan i32 değerlerinin C abs sonucu temsil edilebilir.
    unsafe { abs(n) }.to_string()`,
  reasoning:'En küçük i32 değerini C’ye göndermeden eleriz. Diğer değerler için C abs sonucu i32 aralığına sığar.',
  },'unsafe extern "C" { fn abs(value: i32) -> i32; }\nfn main() { println!("{}", unsafe { abs(-7) }); }'),
 add('ileri-uretim','thread-scope-odunc','Scoped thread ve ödünç veri','Yaşam süresi bilinen thread’lere dilim ödünç ver.',33,[std('thread::scope','thread/fn.scope'),book('ch16-01-threads','Rust Book · Thread')],
  'thread::scope, scope bitmeden tüm alt thread’lerin tamamlanacağını garanti eder. Bu sayede thread::spawn için gereken sahip olunan ya da static veriye karşılık, yerel bir dilimden ödünç alınmış parçalar kullanılabilir. Yine de veri yarışına izin verilmez: iki thread aynı değiştirilebilir dilimi çakışan biçimde kullanamaz. Bu örnekte girdi iki ayrık okunur parçaya ayrılır ve pozitif eleman sayısı iki handle’ın sonucuyla birleştirilir.',
  ['thread::scope yaşam süresi garantisini açıkla','Ayrık dilimleri paralel oku'],{
  name:'paralel_pozitif_say',signature:'fn paralel_pozitif_say(sayilar: &[i32]) -> usize',context:'use std::thread;',
  cases:[['&[-2, 3, 0, 5]','2'],['&[]','0'],['&[1, 2, 3]','3'],['&[-1, -2]','0']],
  task:'Dilim ortadan bölünsün. thread::scope içinde her parçanın pozitif sayısını ayrı scoped thread ile say; sonuçları topla.',
  hints:['let (sol, sag) = sayilar.split_at(sayilar.len()/2) kullan.','thread::scope(|s| { let a=s.spawn(|| ...); ... }) biçimini izle.'],
  body:`    let (sol, sag) = sayilar.split_at(sayilar.len() / 2);
    thread::scope(|s| {
        let a = s.spawn(|| sol.iter().filter(|&&n| n > 0).count());
        let b = s.spawn(|| sag.iter().filter(|&&n| n > 0).count());
        a.join().unwrap() + b.join().unwrap()
    })`,
  reasoning:'scope iki ödünç dilimin thread’lerden daha uzun yaşadığını garanti eder. İki sonuç sırasız çalışsa da toplam belirlenimlidir.',
  },'use std::thread;\nfn main() { let veri = [1, 2, 3]; let n = thread::scope(|s| s.spawn(|| veri.len()).join().unwrap()); println!("{n}"); }'),
 add('ileri-uretim','performans-vektoru','Vec, sıralama ve tahsis','Koleksiyon işlemini ölçülebilir ve belirlenimli tasarla.',30,[std('Vec','vec/struct.Vec'),std('slice::sort_unstable','primitive.slice')],
  'Vec::with_capacity beklenen eleman sayısına göre kapasite ayırır; mantıksal uzunluğu değiştirmez. sort_unstable kararlı sıra garantisi gerekmediğinde tercih edilebilir; aynı anahtarlı farklı kayıtların sırasını korumaz. dedup yalnız yan yana eşit değerleri kaldırdığı için önce sıralamak gerekir. Performans iddiasını tek küçük örnekten çıkarma; gerçek veri boyutuyla benchmark ve profil sonuçlarını karşılaştır. Bu alıştırma tekrarları sıralayarak kaldırır ve belirlenimli metin üretir.',
  ['capacity ile len farkını açıkla','sort_unstable ve dedup sırasını uygula'],{
  name:'tekil_sirali',signature:'fn tekil_sirali(sayilar: &[i32]) -> String',
  cases:[['&[3, 1, 3, 2]','1,2,3'],['&[]',''],['&[-2, -2, 0, 5]','-2,0,5']],
  task:'Dilimden uzunluğu kadar kapasiteli Vec oluştur, sayıları ekle, sort_unstable ve dedup uygula. Virgülle birleştirilmiş sonucu döndür.',
  hints:['Vec::with_capacity(sayilar.len()) ile başla.','extend_from_slice sonrası sort_unstable ve dedup kullan.'],
  body:`    let mut veri = Vec::with_capacity(sayilar.len());
    veri.extend_from_slice(sayilar);
    veri.sort_unstable();
    veri.dedup();
    veri.iter().map(i32::to_string).collect::<Vec<_>>().join(",")`,
  reasoning:'Kapasite baştan ayrılır ama len yalnız eklenen elemanlarla büyür. Sıralama eşitleri bitiştirir; dedup tekrarları kaldırır.',
  },'fn main() { let mut veri = vec![3, 1, 3]; veri.sort_unstable(); veri.dedup(); println!("{veri:?}"); }'),
 add('ileri-uretim','katmanli-hata-mimarisi','Katmanlı hata sözleşmesi','Alt katman hatasını türle ayırıp kullanıcı mesajına çevir.',34,[book('ch09-02-recoverable-errors-with-result','Rust Book · Result'),std('TryFrom','convert/trait.TryFrom')],
  'Üretim kodunda ayrıştırma, alan doğrulaması ve hesaplama farklı hata nedenleri üretebilir. Her katmanın error değerini panik yerine Result ile üst katmana iletmesi gerekir. Alt katmanın ayrıntısını kullanıcıya olduğu gibi sunmak güvenlik ve kararlılık açısından sakıncalı olabilir; sınır katmanı belirli bir hata sözleşmesine çevirir. Bu derste parse hatası, negatif değer ve çarpma taşması ayrı enum varyantlarıyla temsil edilir. ? ve map_err kullanımı akışı kısa tutar.',
  ['Hata nedenlerini enum varyantlarına ayır','Result sınırında güvenli mesaj üret'],{
  name:'iki_kat_yaniti',signature:'fn iki_kat_yaniti(metin: &str) -> String',
  context:`enum GirdiHatasi { Gecersiz, Negatif, Tasma }
fn iki_kat_hesapla(metin: &str) -> Result<i32, GirdiHatasi> {
    let sayi = metin.trim().parse::<i32>().map_err(|_| GirdiHatasi::Gecersiz)?;
    if sayi < 0 { return Err(GirdiHatasi::Negatif); }
    sayi.checked_mul(2).ok_or(GirdiHatasi::Tasma)
}`,
  cases:[['"12"','24'],['"hata"','geçersiz'],['"-3"','negatif'],['"2147483647"','taşma'],['" 0 "','0']],
  task:'iki_kat_hesapla sonucunu sınır katmanında String’e çevir. Ok sayı; Gecersiz için “geçersiz”, Negatif için “negatif”, Tasma için “taşma” döndür.',
  hints:['match ile Ok ve üç Err varyantını ayır.','Ok(n) dalında n.to_string() kullan.'],
  body:`    match iki_kat_hesapla(metin) {
        Ok(n) => n.to_string(),
        Err(GirdiHatasi::Gecersiz) => String::from("geçersiz"),
        Err(GirdiHatasi::Negatif) => String::from("negatif"),
        Err(GirdiHatasi::Tasma) => String::from("taşma"),
    }`,
  reasoning:'Her hata nedeni ayrı varyanttır; sınır katmanı bunları kararlı kullanıcı mesajlarına çevirir. Hesaplama kodu sunum metinlerini bilmez.',
  },'fn iki_kat(n: i32) -> Result<i32, &\'static str> { n.checked_mul(2).ok_or("taşma") }\nfn main() { println!("{:?}", iki_kat(i32::MAX)); }'),
];

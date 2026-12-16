import { tauriCourse, tauriLessons } from './tauri-course.mjs';
import { dioxusCourse, dioxusLessons } from './dioxus-course.mjs';
import { actixCourse, actixLessons } from './actix-hotel.mjs';
import { rocketCourse, rocketLessons } from './rocket-library.mjs';
import { pathways, nextLessons } from './next-paths.mjs';
import { fundamentals, modules } from './fundamentals.mjs';
import { ecosystem } from './ecosystem.mjs';
import { references } from './reference.mjs';
import { reviewQuestions } from './review-questions.mjs';
import { PrismaClient } from '@prisma/client';
import { games } from './games.mjs';
import { expandedGames } from './games-expansion.mjs';
import { seededRepairGames } from './repair-games.mjs';
import { goCourses, goLessons } from './go-course.mjs';
import { goFrameworkCourses, goFrameworkLessons } from './go-frameworks.mjs';
import { goGapModules, goGapCourses, goGapLessons } from './go-gap.mjs';
import { testAutomationCourses, testAutomationLessons } from './test-automation-course.mjs';
import { rustGapModules, rustGapCourses, rustGapLessons } from './rust-gap.mjs';
import { taProjects } from './test-automation-projects.mjs';
import { pythonCourses, pythonLessons, pythonProjects, pythonGames } from './python-course.mjs';
import { dartCourses, dartLessons, dartProjects, dartGames } from './dart-course.mjs'
import { flutterCourses, flutterLessons, flutterProjects, flutterGames } from './flutter-course.mjs';
const db = new PrismaClient();
const lessons = [
 ['merhaba-cargo','Kurulum ve Cargo','İlk Rust programını oluştur, derle ve çalıştır.',12,'cargo-lesson','Cargo, Rust projelerini oluşturur ve bağımlılıkları yönetir. rustup ile kararlı araç zincirini kurduktan sonra cargo new merhaba komutu, Cargo.toml ve src/main.rs içeren bir proje oluşturur. Proje dizininde cargo run, programı derleyip çalıştırır. Programın giriş noktası main fonksiyonudur.', ['Cargo projesinin yapısını tanı','println! ile terminale çıktı yaz'], 'fn main() {\n    println!("Merhaba, Rust!");\n}', 'selamla fonksiyonunu, verilen ismi kullanarak “Merhaba, Ada!” biçiminde bir String döndürecek şekilde tamamla.', 'fn selamla(isim: &str) -> String {\n    todo!()\n}\n\nfn main() {\n    println!("{}", selamla("Ada"));\n}', ['format! bir metni terminale yazmak yerine String olarak üretir.'], 'format!("Merhaba, {}!", isim) ifadesini fonksiyonun sonuna noktalı virgül eklemeden yaz.', 'selamla', ['"Ada"','"Deniz"','"İpek"'], ['Merhaba, Ada!','Merhaba, Deniz!','Merhaba, İpek!']],
 ['degiskenler','Değişkenler ve Türler','Bağlamaları, değişkenliği ve temel sayısal türleri öğren.',16,'variables','let ile oluşturulan bağlama varsayılan olarak değiştirilemez. let mut, aynı bağlamaya yeni bir değer atamayı sağlar. Yeni bir let ile aynı ismi kullanmak, önceki bağlamayı gölgeler. Rust çoğu türü çıkarabilir, ancak i32 gibi bir türü açıkça belirtebilirsin.', ['let ve let mut arasındaki farkı uygula','i32 ile aritmetik yap'], 'fn main() {\n    let mut puan: i32 = 10;\n    puan += 2;\n    println!("{puan}");\n}', 'eksiği_tamamla verilen puana 5 ekleyip sonucu döndürsün. Gövdede let mut ile yerel bir bağlama oluştur.', 'fn eksiği_tamamla(puan: i32) -> i32 {\n    todo!()\n}\n\nfn main() {\n    println!("{}", eksiği_tamamla(10));\n}', ['let mut sonuc = puan ile başlayabilirsin.'], 'Yerel bağlamayı sonuc += 5 ile güncelle. Son satırdaki sonuc ifadesi değeri döndürür.', 'eksiği_tamamla', ['10','-9','0'], ['15','-4','5']],
 ['fonksiyonlar','Fonksiyonlar','Parametreler ve dönüş değerleriyle kodu düzenle.',18,'functions','fn ile fonksiyon tanımlarsın. Parametrelerin türleri imzada açıkça belirtilir. Ok işareti, dönüş türünü yazmak için kullanılır. Gövdenin sonundaki noktalı virgülsüz ifade, fonksiyonun sonucudur.', ['Türlü parametre tanımla','Son ifade ile değer döndür'], 'fn iki_kat(sayi: i32) -> i32 {\n    sayi * 2\n}\n\nfn main() {\n    println!("{}", iki_kat(4));\n}', 'alan fonksiyonu genişlik ile yüksekliğin çarpımını döndürsün.', 'fn alan(genislik: u32, yukseklik: u32) -> u32 {\n    todo!()\n}\n\nfn main() {\n    println!("{}", alan(4, 3));\n}', ['Çarpma operatörü * kullanılır.'], 'genislik * yukseklik ifadesini gövdenin sonuna noktalı virgülsüz yaz.', 'alan', ['4, 3','0, 5','7, 9'], ['12','0','63']],
 ['kontrol-akisi','Kontrol Akışı','Koşullar ve döngülerle programın davranışını yönlendir.',22,'flow','if koşulu bool olmalıdır. if bir ifade olarak kullanılabilir ve bu durumda dallardaki değerler aynı türde olmalıdır. for döngüsü bir aralığı veya başka bir IntoIterator değerini dolaşır. 1..=n aralığı n değerini de kapsar.', ['if ifadesiyle değer seç','Kapsayıcı aralığı for ile dolaş'], 'fn main() {\n    let mut toplam = 0;\n    for sayi in 1..=4 {\n        toplam += sayi;\n    }\n    println!("{toplam}");\n}', 'cift_toplam fonksiyonu 1 ile n arasındaki çift sayıların toplamını döndürsün. n üst sınıra dahildir.', 'fn cift_toplam(n: u32) -> u32 {\n    todo!()\n}\n\nfn main() {\n    println!("{}", cift_toplam(6));\n}', ['Bir sayının çift olup olmadığını sayi % 2 == 0 ile kontrol et.'], 'Toplamı sıfırdan başlat. 1..=n aralığında yalnızca çift sayıları ekle ve son toplamı döndür.', 'cift_toplam', ['6','0','9'], ['12','0','20']],
 ['ownership','Ownership','Değerlerin sahipliğini ve taşınma kurallarını kavra.',25,'ownership','Rust’ta her değerin bir sahibi vardır. Sahibi kapsamdan çıktığında değer genellikle bırakılır. String gibi Copy olmayan bir değer başka bir bağlamaya atandığında taşınır ve eski bağlama kullanılamaz. Tamsayılar gibi Copy türleri atamada kopyalanır. clone çağrısı ise String için açık bir kopya üretir.', ['String değerinin ne zaman taşındığını belirle','Bir fonksiyona sahipliği aktar'], 'fn main() {\n    let ilk = String::from("Rust");\n    let yeni = ilk;\n    println!("{yeni}");\n}', 'etiketle bir String değerinin sahipliğini alsın, sonuna “!” eklesin ve aynı String değerini döndürsün.', 'fn etiketle(mut metin: String) -> String {\n    todo!()\n}\n\nfn main() {\n    let ad = String::from("Rust");\n    let etiket = etiketle(ad);\n    println!("{etiket}");\n}', ['String::push bir char alır. Tek karakter için tek tırnak kullan.'], 'metin.push(\'!\'); çağrısından sonra metin ifadesini döndür. Çağıran taraf yeni bağlamanın sahibidir.', 'etiketle', ['String::from("Rust")','String::new()','String::from("Ödünç")'], ['Rust!','!','Ödünç!']],
 ['borrowing','Borrowing ve Referanslar','Değerin sahipliğini devretmeden ona eriş.',28,'borrowing','&T bir paylaşımlı referanstır. &mut T ise benzersiz erişim sağlar ve hedefi değiştirmeye izin verir. Derleyici çakışan erişimleri engeller. Bir referans yalnızca hedefi geçerli olduğu sürece kullanılabilir. Okuma için &str kullanmak, hem String dilimlerini hem metin sabitlerini kabul etmeyi sağlar.', ['&str ile sahipliği koru','Bayt uzunluğu ile karakter sayısını ayırt et'], 'fn uzunluk(metin: &str) -> usize {\n    metin.len()\n}\n\nfn main() {\n    let ad = String::from("Rust");\n    println!("{}", uzunluk(&ad));\n    println!("{ad}");\n}', 'karakter_sayisi bir &str ödünç alsın ve Unicode skaler değerlerini saysın. Örneğin “ışık” dört değer içerir.', 'fn karakter_sayisi(metin: &str) -> usize {\n    todo!()\n}\n\nfn main() {\n    let metin = String::from("ışık");\n    println!("{}", karakter_sayisi(&metin));\n    println!("{metin} hâlâ kullanılabilir.");\n}', ['len bayt sayısını verir. chars bir iterator döndürür.'], 'metin.chars().count() ile Unicode skaler değerlerini say. Birleşik karakterler birden çok skaler değer içerebilir.', 'karakter_sayisi', ['"ışık"','""','"a🦀é"'], ['4','0','3']]
];
const foundationNotes = {
 'merhaba-cargo': 'Rustup ile kararlı araç zincirini kurduktan sonra rustc --version ve cargo --version ile kurulumu kontrol et. cargo check hızlı tür denetimi yapar. cargo build çalıştırılabilir dosya üretir. cargo run onu çalıştırır ve cargo test projedeki testleri yürütür. Cargo.toml proje tanımını, Cargo.lock çözümlenen bağımlılık sürümlerini tutar.',
 degiskenler: 'Tamsayılar işaretli (i32) veya işaretsiz (u32) olabilir. f64 kayan nokta sayısı, bool doğru/yanlış değeri, char bir Unicode skaler değeridir. (i32, bool) gibi tuple’lar farklı türleri bir araya getirir. [i32; 3] gibi dizilerin eleman türü ortak ve uzunluğu sabittir. const bir tür belirtmeyi gerektirir. Gölgelenen bir isim yeni bir bağlama olduğundan türü de değişebilir.',
 fonksiyonlar: 'Bir fonksiyon değer döndürmüyorsa dönüş türü () olur. let bir deyimdir. { let x = 2; x + 1 } bloğu ise 3 üreten bir ifadedir. Fonksiyondan erken çıkmak için return kullanabilirsin. Son ifadeye noktalı virgül eklersen bloğun değeri () olur.',
 'kontrol-akisi': 'while koşul doğru kaldığı sürece, loop ise açıkça durdurulana kadar döner. break döngüden çıkar, continue sıradaki tura geçirir. loop, break ile bir değer döndürebilir. 0..3 aralığı 0, 1 ve 2 değerlerini; 0..=3 ise 3’ü de içerir.',
 ownership: 'Bir değeri fonksiyona vererek veya fonksiyondan döndürerek sahipliği taşıyabilirsin. Örneğin fn al(s: String) imzasında s fonksiyonun sahip olduğu bir değerdir. Alınan String geri döndürülürse çağıran yeni bir bağlama ile sahipliği devralabilir. Clone kullanmadan önce ödünç almanın yeterli olup olmadığını düşün.',
 borrowing: 'Bir paylaşımlı referans son kez kullanıldıktan sonra, aynı bağlamayı değiştirilebilir ödünç almak mümkün olabilir. &mut T alan fonksiyonun imzası çağırana değişiklik yapılabileceğini söyler. Yerel bir String’e referans döndürmeye çalıştığında Rust bunu reddeder, çünkü sahip fonksiyondan dönerken kapsam dışına çıkar.',
};
const anchors = { 'cargo-lesson':'ch01-03-hello-cargo', variables:'ch03-01-variables-and-mutability', functions:'ch03-03-how-functions-work', flow:'ch03-05-control-flow', ownership:'ch04-01-what-is-ownership', borrowing:'ch04-02-references-and-borrowing' };
try {
 for (const course of testAutomationCourses) {
   const data={title:course.title,description:course.description,language:course.language};
   await db.course.upsert({where:{id:course.id},create:{id:course.id,...data},update:data});
   // (courseId, position) benzersiz: araya modül eklenince eski sıralar çakışmasın diye önce geçici olarak kaydır.
   await db.module.updateMany({where:{courseId:course.id,position:{lt:1000}},data:{position:{increment:1000}}});
   for (const [index,[id,title]] of course.modules.entries()) {
     const moduleData={courseId:course.id,title,position:index+1};
     await db.module.upsert({where:{id},create:{id,...moduleData},update:moduleData});
   }
 }
 // (moduleId, position) benzersiz: ders sırası değişince/araya ders eklenince çakışmasın diye önce geçici olarak kaydır.
 for (const course of testAutomationCourses) await db.lesson.updateMany({where:{module:{courseId:course.id},position:{lt:1000}},data:{position:{increment:1000}}});
 const taPositions=new Map();
 for (const {slug,sources,tests,...fields} of testAutomationLessons) {
   const position=(taPositions.get(fields.moduleId)??0)+1;
   taPositions.set(fields.moduleId,position);
   const data={...fields,position,tests:JSON.stringify(tests)};
   await db.lesson.upsert({where:{slug},create:{slug,...data},update:data});
   for (const [index,[title,url,edition]] of sources.entries()) {
     const id=`${slug}-kaynak-${index+1}`;
     const source={lessonId:slug,title,url,edition,verifiedAt:new Date('2026-12-14')};
     await db.documentationSource.upsert({where:{id},create:{id,...source},update:source});
   }
 }
 for (const course of [...goCourses,...goGapCourses,...goFrameworkCourses]) {
   await db.course.upsert({where:{id:course.id},create:{id:course.id,title:course.title,description:course.description,language:'go'},update:{title:course.title,description:course.description,language:'go'}});
   for (const [index,[id,title]] of course.modules.entries()) {
     const data={courseId:course.id,title,position:index+1};
     await db.module.upsert({where:{id},create:{id,...data},update:data});
   }
 }
 for(const module of goGapModules){
   const data={courseId:module.courseId,title:module.title,position:module.position};
   await db.module.upsert({where:{id:module.id},create:{id:module.id,...data},update:data});
 }
 const goPositions=new Map();
 for (const {slug,sources,tests,...fields} of [...goLessons,...goGapLessons,...goFrameworkLessons]) {
   const position=(goPositions.get(fields.moduleId)??0)+1;
   goPositions.set(fields.moduleId,position);
   const data={...fields,position,tests:JSON.stringify(tests)};
   await db.lesson.upsert({where:{slug},create:{slug,...data},update:data});
   for (const [index,[title,url,edition]] of sources.entries()) {
     const id=`${slug}-kaynak-${index+1}`;
     const source={lessonId:slug,title,url,edition,verifiedAt:new Date('2026-12-12')};
     await db.documentationSource.upsert({where:{id},create:{id,...source},update:source});
   }
 }
 for (const course of pythonCourses) {
   await db.course.upsert({where:{id:course.id},create:{id:course.id,title:course.title,description:course.description,language:'python'},update:{title:course.title,description:course.description,language:'python'}});
   for (const [index,[id,title]] of course.modules.entries()) {
     const data={courseId:course.id,title,position:index+1};
     await db.module.upsert({where:{id},create:{id,...data},update:data});
   }
 }
 const pyPositions=new Map();
 for (const {slug,sources,tests,...fields} of pythonLessons) {
   const position=(pyPositions.get(fields.moduleId)??0)+1;
   pyPositions.set(fields.moduleId,position);
   const data={...fields,position,tests:JSON.stringify(tests)};
   await db.lesson.upsert({where:{slug},create:{slug,...data},update:data});
   for (const [index,[title,url,edition]] of sources.entries()) {
     const id=`${slug}-kaynak-${index+1}`;
     const source={lessonId:slug,title,url,edition,verifiedAt:new Date('2026-12-16')};
     await db.documentationSource.upsert({where:{id},create:{id,...source},update:source});
   }
 }
 for (const course of dartCourses) {
   await db.course.upsert({where:{id:course.id},create:{id:course.id,title:course.title,description:course.description,language:'dart'},update:{title:course.title,description:course.description,language:'dart'}});
   for (const [index,[id,title]] of course.modules.entries()) {
     const data={courseId:course.id,title,position:index+1};
     await db.module.upsert({where:{id},create:{id,...data},update:data});
   }
 }
 const dtPositions=new Map();
 for (const {slug,sources,tests,...fields} of dartLessons) {
   const position=(dtPositions.get(fields.moduleId)??0)+1;
   dtPositions.set(fields.moduleId,position);
   const data={...fields,position,tests:JSON.stringify(tests)};
   await db.lesson.upsert({where:{slug},create:{slug,...data},update:data});
   for (const [index,[title,url,edition]] of sources.entries()) {
     const id=`${slug}-kaynak-${index+1}`;
     const source={lessonId:slug,title,url,edition,verifiedAt:new Date('2026-12-16')};
     await db.documentationSource.upsert({where:{id},create:{id,...source},update:source});
   }
 }
 for (const course of flutterCourses) {
   await db.course.upsert({where:{id:course.id},create:{id:course.id,title:course.title,description:course.description,language:'flutter'},update:{title:course.title,description:course.description,language:'flutter'}});
   for (const [index,[id,title]] of course.modules.entries()) {
     const data={courseId:course.id,title,position:index+1};
     await db.module.upsert({where:{id},create:{id,...data},update:data});
   }
 }
 const flPositions=new Map();
 for (const {slug,sources,tests,...fields} of flutterLessons) {
   const position=(flPositions.get(fields.moduleId)??0)+1;
   flPositions.set(fields.moduleId,position);
   const data={...fields,position,tests:JSON.stringify(tests)};
   await db.lesson.upsert({where:{slug},create:{slug,...data},update:data});
   for (const [index,[title,url,edition]] of sources.entries()) {
     const id=`${slug}-kaynak-${index+1}`;
     const source={lessonId:slug,title,url,edition,verifiedAt:new Date('2026-12-16')};
     await db.documentationSource.upsert({where:{id},create:{id,...source},update:source});
   }
 }
 const course = {title:'Rust Temelleri',description:'İlk programdan bağımsız bir Todo CLI uygulamasına kadar Rust’ın temel yapı taşlarını öğren ve uygula.'};
 await db.course.upsert({where:{id:'temeller'},update:course,create:{id:'temeller',...course}});
 await db.module.upsert({where:{id:'baslangic'},update:{},create:{id:'baslangic',courseId:'temeller',title:'Rust’a Başlangıç',position:1}});
 for (const [i,[slug,title,summary,minutes,anchor,explanation,objectives,example,exercise,starter,hints,solution,fn,args,expected]] of lessons.entries()) {
   const data = {moduleId:'baslangic',position:i+1,title,summary,minutes,xp:i<4?25:50,explanation:`${explanation}\n\n${foundationNotes[slug]}`,objectives,example,exercise,starter,hints,solution,tests:JSON.stringify({fn,args,expected})};
   await db.lesson.upsert({where:{slug},update:data,create:{slug,...data}});
   const source={lessonId:slug,title:'The Rust Programming Language',url:`https://doc.rust-lang.org/book/${anchors[anchor]}.html`,edition:'Rust 2024 · Rust Book (1.98.0 tabanlı)',verifiedAt:new Date('2026-12-11')};
   await db.documentationSource.upsert({where:{id:slug},update:source,create:{id:slug,...source}});
 }
 const typesSource={lessonId:'degiskenler',title:'Rust Book · Veri türleri',url:'https://doc.rust-lang.org/book/ch03-02-data-types.html',edition:'Rust 2024 · Rust Book (1.98.0 tabanlı)',verifiedAt:new Date('2026-12-11')};
 await db.documentationSource.upsert({where:{id:'degiskenler-veri-turleri'},update:typesSource,create:{id:'degiskenler-veri-turleri',...typesSource}});
 for (const [index,[id,title]] of modules.entries()) {
   const data = {courseId:'temeller',title,position:index+2};
   await db.module.upsert({where:{id},update:data,create:{id,...data}});
 }
 for (const {id,title,description,modules} of [...pathways, ...rustGapCourses, actixCourse, rocketCourse, tauriCourse, dioxusCourse]) {
   await db.course.upsert({where:{id},update:{title,description},create:{id,title,description}});
   for (const [index,[moduleId,moduleTitle]] of modules.entries()) {
     const data={courseId:id,title:moduleTitle,position:index+1};
     await db.module.upsert({where:{id:moduleId},update:data,create:{id:moduleId,...data}});
   }
 }
 for(const [id,title,courseId,position] of rustGapModules){
   const data={courseId,title,position};
   await db.module.upsert({where:{id},create:{id,...data},update:data});
 }
 const positions = new Map();
 for (const {slug,sources,reference,tests,...fields} of [...fundamentals, ...nextLessons, ...rustGapLessons, ...actixLessons, ...rocketLessons, ...tauriLessons, ...dioxusLessons]) {
   const position = (positions.get(fields.moduleId) ?? 0) + 1;
   positions.set(fields.moduleId,position);
   const data = {...fields,position,solution:`${fields.solution}\n\n\`\`\`rust\n${reference}\n\`\`\``,tests:JSON.stringify(tests)};
   await db.lesson.upsert({where:{slug},update:data,create:{slug,...data}});
   for (const [index,[title,url,edition]] of sources.entries()) {
     const id = `${slug}-${index+1}`;
     const data = {lessonId:slug,title,url,edition,verifiedAt:new Date(edition.includes('12.12.2026')?'2026-12-12':'2026-12-11')};
     await db.documentationSource.upsert({where:{id},update:data,create:{id,...data}});
   }
 }
 for (const [position,[slug,name,category,description,url]] of ecosystem.entries()) {
   const data={name,category,description,url,position,verifiedAt:new Date('2026-12-11')};
   await db.ecosystemSource.upsert({where:{slug},update:data,create:{slug,...data}});
 }
 for (const entry of references) {
   const data={...entry,verifiedAt:new Date('2026-12-11')};
   await db.referenceEntry.upsert({where:{slug:entry.slug},update:data,create:data});
 }
 for (const [index,[referenceSlug,prompt,options,correctIndex,explanation]] of reviewQuestions.entries()) {
   const id=`${referenceSlug}-${index}`;
   const rotation=index%options.length;
   const shuffled=[...options.slice(rotation),...options.slice(0,rotation)];
   const data={referenceSlug,prompt,options:shuffled,correctIndex:(correctIndex-rotation+options.length)%options.length,explanation,position:index};
   await db.reviewQuestion.upsert({where:{id},update:data,create:{id,...data}});
 }
 for (const [position,game] of [...games,...expandedGames,...seededRepairGames,...pythonGames,...dartGames,...flutterGames].entries()) {
   const data={...game,position:position+1,verifiedAt:new Date(game.type==='REPAIR'?'2026-12-13':'2026-12-12')};
   await db.gameChallenge.upsert({where:{id:game.id},update:data,create:data});
 }
 for (const [id,title,description,threshold] of [
   ['ilk-adim','İlk adım','İlk kod alıştırmanı tamamladın.',1],
   ['bes-ders','Düzenli öğrenci','Beş dersi tamamladın.',5],
   ['on-ders','Kararlı geliştirici','On dersi tamamladın.',10],
   ['ilk-oyun','İlk oyun','İlk mini oyununu ilk denemede doğru tamamladın.',1],
   ['oyun-ustasi','Oyun ustası','Beş mini oyunu ilk denemede doğru tamamladın.',5],
   ['ilk-yildiz','İlk yıldız','İlk alıştırmanı başarıyla çözdün.',1],
   ['pekiştirme','Pekiştirme ustası','Bir dersi farklı günlerde tekrar ederek iki yıldız kazandın.',2],
   ['kalici-bilgi','Kalıcı bilgi','Bir dersi bir hafta sonra tekrar ederek üç yıldız kazandın.',3],
   ['temeller-ustasi','Rust temelleri ustası','Rust Temelleri yolundaki tüm dersleri tamamladın.',24],
 ]) {
   await db.achievement.upsert({where:{id},update:{title,description,threshold},create:{id,title,description,threshold}});
 }
 const existingUsers=await db.user.findMany({select:{id:true}});
 const fundamentalTotal=await db.lesson.count({where:{module:{courseId:'temeller'}}});
 for(const user of existingUsers){
   const [count,fundamentalCount]=await Promise.all([
     db.lessonProgress.count({where:{userId:user.id}}),
     db.lessonProgress.count({where:{userId:user.id,lesson:{module:{courseId:'temeller'}}}}),
   ]);
   const ids=[count>=1&&'ilk-adim',count>=5&&'bes-ders',count>=10&&'on-ders',fundamentalTotal>0&&fundamentalCount===fundamentalTotal&&'temeller-ustasi'].filter(Boolean);
   if(ids.length)await db.userAchievement.createMany({data:ids.map(achievementId=>({userId:user.id,achievementId})),skipDuplicates:true});
 }
 const adminEmail=process.env.ACADEMY_ADMIN_EMAIL?.trim().toLowerCase();
 if(adminEmail) await db.user.updateMany({where:{email:adminEmail},data:{role:'ADMIN'}});
 for (const project of [
   {slug:'go-not-defteri',courseId:'go-temeller',title:'Go Not Defteri CLI',description:'Komut ayrıştırma, JSON dosya kalıcılığı ve birim testleriyle çalışan bir terminal aracı geliştir.',archive:'go-notes',steps:['go-testler','go-cli-komutlar','go-cli-kayit','go-dosya-io']},
   {slug:'todo-cli',courseId:'temeller',title:'Todo CLI',description:'Komut ayrıştırma, dosya kalıcılığı ve uçtan uca komut akışını üç aşamada kur.',archive:null,steps:['todo-cli-komutlar','todo-cli-dosya','todo-cli-bitirme']},
   {slug:'axum-todo',courseId:'axum-todo',title:'Axum Todo API',description:'HTTP rotalarından PostgreSQL ve üretim davranışlarına ilerleyen API çalışması.',archive:'todo-api',steps:['axum-yonlendirme','axum-todo-http','axum-todo-postgres','axum-http-entegrasyon','axum-auth-middleware']},
   {slug:'actix-otel',courseId:'actix-otel',title:'Actix Web Otel Rezervasyonu',description:'Tarih doğrulama, çakışma denetimi, iptal ve eşzamanlı rezervasyonları uygula.',archive:'actix-hotel',steps:['actix-otel-rotalar','actix-otel-tarihler','actix-otel-cakisma','actix-otel-iptal','actix-otel-yaris']},
   {slug:'rocket-kutuphane',courseId:'rocket-kutuphane',title:'Rocket Kütüphane Ödünç Sistemi',description:'Katalog, kopya tahsisi, iade ve son kopya yarışını adım adım çöz.',archive:'rocket-library',steps:['rocket-katalog','rocket-kopya-tahsisi','rocket-iade','rocket-request-guard','rocket-son-kopya']},
   {slug:'gin-gorev-api',courseId:'go-gin',title:"Gin ile Görev API'si",description:'Gin ile rota, JSON, parametre doğrulama, hata yanıtı, middleware, handler testi ve veritabanı kalıcılığını adım adım kur.',archive:null,steps:['go-gin-rota','go-gin-json','go-gin-parametreler','go-gin-hata-yaniti','go-gin-middleware','go-gin-handler-testi','go-gin-veritabani']},
   {slug:'echo-gorev-api',courseId:'go-echo',title:"Echo ile Görev API'si",description:'Echo ile rota, JSON, parametre doğrulama, hata yanıtı, middleware, handler testi ve veritabanı kalıcılığını adım adım kur.',archive:null,steps:['go-echo-rota','go-echo-json','go-echo-parametreler','go-echo-hata-yaniti','go-echo-middleware','go-echo-handler-testi','go-echo-veritabani']},
   {slug:'chi-gorev-api',courseId:'go-chi',title:"Chi ile Görev API'si",description:'Chi ile rota, JSON, parametre doğrulama, hata yanıtı, middleware, handler testi ve veritabanı kalıcılığını adım adım kur.',archive:null,steps:['go-chi-rota','go-chi-json','go-chi-parametreler','go-chi-hata-yaniti','go-chi-middleware','go-chi-handler-testi','go-chi-veritabani']},
   {slug:'fiber-gorev-api',courseId:'go-fiber',title:"Fiber ile Görev API'si",description:'Fiber ile rota, JSON, parametre doğrulama, hata yanıtı, middleware, handler testi ve veritabanı kalıcılığını adım adım kur.',archive:null,steps:['go-fiber-rota','go-fiber-json','go-fiber-parametreler','go-fiber-hata-yaniti','go-fiber-middleware','go-fiber-handler-testi','go-fiber-veritabani']},
   ...taProjects,
   ...pythonProjects,
   ...dartProjects,
   ...flutterProjects,
 ]){
   const {steps,...data}=project;
   await db.project.upsert({where:{slug:data.slug},create:data,update:data});
   for(const [position,lessonId] of steps.entries()){
     await db.projectStep.upsert({where:{projectSlug_lessonId:{projectSlug:data.slug,lessonId}},create:{projectSlug:data.slug,lessonId,position:position+1},update:{position:position+1}});
   }
 }
} finally { await db.$disconnect(); }

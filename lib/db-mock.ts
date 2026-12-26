import { randomUUID } from 'node:crypto'
import type { PrismaClient } from '@prisma/client'
import { tauriCourse, tauriLessons } from '../prisma/tauri-course.mjs'
import { dioxusCourse, dioxusLessons } from '../prisma/dioxus-course.mjs'
import { actixCourse, actixLessons } from '../prisma/actix-hotel.mjs'
import { rocketCourse, rocketLessons } from '../prisma/rocket-library.mjs'
import { pathways, nextLessons } from '../prisma/next-paths.mjs'
import { fundamentals, modules as rustExtraModules } from '../prisma/fundamentals.mjs'
import { ecosystem } from '../prisma/ecosystem.mjs'
import { references } from '../prisma/reference.mjs'
import { reviewQuestions } from '../prisma/review-questions.mjs'
import { games } from '../prisma/games.mjs'
import { expandedGames } from '../prisma/games-expansion.mjs'
import { seededRepairGames } from '../prisma/repair-games.mjs'
import { goCourses, goLessons } from '../prisma/go-course.mjs'
import { goFrameworkCourses, goFrameworkLessons } from '../prisma/go-frameworks.mjs'
import { goGapModules, goGapCourses, goGapLessons } from '../prisma/go-gap.mjs'
import { testAutomationCourses, testAutomationLessons } from '../prisma/test-automation-course.mjs'
import { rustGapModules, rustGapCourses, rustGapLessons } from '../prisma/rust-gap.mjs'
import { taProjects } from '../prisma/test-automation-projects.mjs'
import { pythonCourses, pythonLessons, pythonProjects, pythonGames } from '../prisma/python-course.mjs'
import { dartCourses, dartLessons, dartProjects, dartGames } from '../prisma/dart-course.mjs'
import { flutterCourses, flutterLessons, flutterProjects, flutterGames } from '../prisma/flutter-course.mjs'

type Row = Record<string, any>

interface Store {
  user: Row[]
  session: Row[]
  course: Row[]
  module: Row[]
  lesson: Row[]
  documentationSource: Row[]
  lessonProgress: Row[]
  lessonStar: Row[]
  xPTransaction: Row[]
  submission: Row[]
  rateBucket: Row[]
  runnerLease: Row[]
  ecosystemSource: Row[]
  referenceEntry: Row[]
  reviewQuestion: Row[]
  userReviewCard: Row[]
  achievement: Row[]
  userAchievement: Row[]
  project: Row[]
  projectStep: Row[]
  gameChallenge: Row[]
  gameAttempt: Row[]
  gameRepairProgress: Row[]
}

const introLessons = [
  ['merhaba-cargo','Kurulum ve Cargo','İlk Rust programını oluştur, derle ve çalıştır.',12,'cargo-lesson','Cargo, Rust projelerini oluşturur ve bağımlılıkları yönetir. rustup ile kararlı araç zincirini kurduktan sonra cargo new merhaba komutu, Cargo.toml ve src/main.rs içeren bir proje oluşturur. Proje dizininde cargo run, programı derleyip çalıştırır. Programın giriş noktası main fonksiyonudur.', ['Cargo projesinin yapısını tanı','println! ile terminale çıktı yaz'], 'fn main() {\n    println!("Merhaba, Rust!");\n}', 'selamla fonksiyonunu, verilen ismi kullanarak “Merhaba, Ada!” biçiminde bir String döndürecek şekilde tamamla.', 'fn selamla(isim: &str) -> String {\n    todo!()\n}\n\nfn main() {\n    println!("{}", selamla("Ada"));\n}', ['format! bir metni terminale yazmak yerine String olarak üretir.'], 'format!("Merhaba, {}!", isim) ifadesini fonksiyonun sonuna noktalı virgül eklemeden yaz.', 'selamla', ['"Ada"','"Deniz"','"İpek"'], ['Merhaba, Ada!','Merhaba, Deniz!','Merhaba, İpek!']],
  ['degiskenler','Değişkenler ve Türler','Bağlamaları, değişkenliği ve temel sayısal türleri öğren.',16,'variables','let ile oluşturulan bağlama varsayılan olarak değiştirilemez. let mut, aynı bağlamaya yeni bir değer atamayı sağlar. Yeni bir let ile aynı ismi kullanmak, önceki bağlamayı gölgeler. Rust çoğu türü çıkarabilir, ancak i32 gibi bir türü açıkça belirtebilirsin.', ['let ve let mut arasındaki farkı uygula','i32 ile aritmetik yap'], 'fn main() {\n    let mut puan: i32 = 10;\n    puan += 2;\n    println!("{puan}");\n}', 'eksiği_tamamla verilen puana 5 ekleyip sonucu döndürsün. Gövdede let mut ile yerel bir bağlama oluştur.', 'fn eksiği_tamamla(puan: i32) -> i32 {\n    todo!()\n}\n\nfn main() {\n    println!("{}", eksiği_tamamla(10));\n}', ['let mut sonuc = puan ile başlayabilirsin.'], 'Yerel bağlamayı sonuc += 5 ile güncelle. Son satırdaki sonuc ifadesi değeri döndürür.', 'eksiği_tamamla', ['10','-9','0'], ['15','-4','5']],
  ['fonksiyonlar','Fonksiyonlar','Parametreler ve dönüş değerleriyle kodu düzenle.',18,'functions','fn ile fonksiyon tanımlarsın. Parametrelerin türleri imzada açıkça belirtilir. Ok işareti, dönüş türünü yazmak için kullanılır. Gövdenin sonundaki noktalı virgülsüz ifade, fonksiyonun sonucudur.', ['Türlü parametre tanımla','Son ifade ile değer döndür'], 'fn iki_kat(sayi: i32) -> i32 {\n    sayi * 2\n}\n\nfn main() {\n    println!("{}", iki_kat(4));\n}', 'alan fonksiyonu genişlik ile yüksekliğin çarpımını döndürsün.', 'fn alan(genislik: u32, yukseklik: u32) -> u32 {\n    todo!()\n}\n\nfn main() {\n    println!("{}", alan(4, 3));\n}', ['Çarpma operatörü * kullanılır.'], 'genislik * yukseklik ifadesini gövdenin sonuna noktalı virgülsüz yaz.', 'alan', ['4, 3','0, 5','7, 9'], ['12','0','63']],
  ['kontrol-akisi','Kontrol Akışı','Koşullar ve döngülerle programın davranışını yönlendir.',22,'flow','if koşulu bool olmalıdır. if bir ifade olarak kullanılabilir ve bu durumda dallardaki değerler aynı türde olmalıdır. for döngüsü bir aralığı veya başka bir IntoIterator değerini dolaşır. 1..=n aralığı n değerini de kapsar.', ['if ifadesiyle değer seç','Kapsayıcı aralığı for ile dolaş'], 'fn main() {\n    let mut toplam = 0;\n    for sayi in 1..=4 {\n        toplam += sayi;\n    }\n    println!("{toplam}");\n}', 'cift_toplam fonksiyonu 1 ile n arasındaki çift sayıların toplamını döndürsün. n üst sınıra dahildir.', 'fn cift_toplam(n: u32) -> u32 {\n    todo!()\n}\n\nfn main() {\n    println!("{}", cift_toplam(6));\n}', ['Bir sayının çift olup olmadığını sayi % 2 == 0 ile kontrol et.'], 'Toplamı sıfırdan başlat. 1..=n aralığında yalnızca çift sayıları ekle ve son toplamı döndür.', 'cift_toplam', ['6','0','9'], ['12','0','20']],
  ['ownership','Ownership','Değerlerin sahipliğini ve taşınma kurallarını kavra.',25,'ownership','Rust’ta her değerin bir sahibi vardır. Sahibi kapsamdan çıktığında değer genellikle bırakılır. String gibi Copy olmayan bir değer başka bir bağlamaya atandığında taşınır ve eski bağlama kullanılamaz. Tamsayılar gibi Copy türleri atamada kopyalanır. clone çağrısı ise String için açık bir kopya üretir.', ['String değerinin ne zaman taşındığını belirle','Bir fonksiyona sahipliği aktar'], 'fn main() {\n    let ilk = String::from("Rust");\n    let yeni = ilk;\n    println!("{yeni}");\n}', 'etiketle bir String değerinin sahipliğini alsın, sonuna “!” eklesin ve aynı String değerini döndürsün.', 'fn etiketle(mut metin: String) -> String {\n    todo!()\n}\n\nfn main() {\n    let ad = String::from("Rust");\n    let etiket = etiketle(ad);\n    println!("{etiket}");\n}', ['String::push bir char alır. Tek karakter için tek tırnak kullan.'], 'metin.push(\'!\'); çağrısından sonra metin ifadesini döndür. Çağıran taraf yeni bağlamanın sahibidir.', 'etiketle', ['String::from("Rust")','String::new()','String::from("Ödünç")'], ['Rust!','!','Ödünç!']],
  ['borrowing','Borrowing ve Referanslar','Değerin sahipliğini devretmeden ona eriş.',28,'borrowing','&T bir paylaşımlı referanstır. &mut T ise benzersiz erişim sağlar ve hedefi değiştirmeye izin verir. Derleyici çakışan erişimleri engeller. Bir referans yalnızca hedefi geçerli olduğu sürece kullanılabilir. Okuma için &str kullanmak, hem String dilimlerini hem metin sabitlerini kabul etmeyi sağlar.', ['&str ile sahipliği koru','Bayt uzunluğu ile karakter sayısını ayırt et'], 'fn uzunluk(metin: &str) -> usize {\n    metin.len()\n}\n\nfn main() {\n    let ad = String::from("Rust");\n    println!("{}", uzunluk(&ad));\n    println!("{ad}");\n}', 'karakter_sayisi bir &str ödünç alsın ve Unicode skaler değerlerini saysın. Örneğin “ışık” dört değer içerir.', 'fn karakter_sayisi(metin: &str) -> usize {\n    todo!()\n}\n\nfn main() {\n    let metin = String::from("ışık");\n    println!("{}", karakter_sayisi(&metin));\n    println!("{metin} hâlâ kullanılabilir.");\n}', ['len bayt sayısını verir. chars bir iterator döndürür.'], 'metin.chars().count() ile Unicode skaler değerlerini say. Birleşik karakterler birden çok skaler değer içerebilir.', 'karakter_sayisi', ['"ışık"','""','"a🦀é"'], ['4','0','3']],
] as const

const foundationNotes: Record<string, string> = {
  'merhaba-cargo': 'Rustup ile kararlı araç zincirini kurduktan sonra rustc --version ve cargo --version ile kurulumu kontrol et. cargo check hızlı tür denetimi yapar. cargo build çalıştırılabilir dosya üretir. cargo run onu çalıştırır ve cargo test projedeki testleri yürütür. Cargo.toml proje tanımını, Cargo.lock çözümlenen bağımlılık sürümlerini tutar.',
  degiskenler: 'Tamsayılar işaretli (i32) veya işaretsiz (u32) olabilir. f64 kayan nokta sayısı, bool doğru/yanlış değeri, char bir Unicode skaler değeridir. (i32, bool) gibi tuple’lar farklı türleri bir araya getirir. [i32; 3] gibi dizilerin eleman türü ortak ve uzunluğu sabittir. const bir tür belirtmeyi gerektirir. Gölgelenen bir isim yeni bir bağlama olduğundan türü de değişebilir.',
  fonksiyonlar: 'Bir fonksiyon değer döndürmüyorsa dönüş türü () olur. let bir deyimdir. { let x = 2; x + 1 } bloğu ise 3 üreten bir ifadedir. Fonksiyondan erken çıkmak için return kullanabilirsin. Son ifadeye noktalı virgül eklersen bloğun değeri () olur.',
  'kontrol-akisi': 'while koşul doğru kaldığı sürece, loop ise açıkça durdurulana kadar döner. break döngüden çıkar, continue sıradaki tura geçirir. loop, break ile bir değer döndürebilir. 0..3 aralığı 0, 1 ve 2 değerlerini; 0..=3 ise 3’ü de içerir.',
  ownership: 'Bir değeri fonksiyona vererek veya fonksiyondan döndürerek sahipliği taşıyabilirsin. Örneğin fn al(s: String) imzasında s fonksiyonun sahip olduğu bir değerdir. Alınan String geri döndürülürse çağıran yeni bir bağlama ile sahipliği devralabilir. Clone kullanmadan önce ödünç almanın yeterli olup olmadığını düşün.',
  borrowing: 'Bir paylaşımlı referans son kez kullanıldıktan sonra, aynı bağlamayı değiştirilebilir ödünç almak mümkün olabilir. &mut T alan fonksiyonun imzası çağırana değişiklik yapılabileceğini söyler. Yerel bir String’e referans döndürmeye çalıştığında Rust bunu reddeder, çünkü sahip fonksiyondan dönerken kapsam dışına çıkar.',
}

const anchors: Record<string, string> = {
  'cargo-lesson': 'ch01-03-hello-cargo',
  variables: 'ch03-01-variables-and-mutability',
  functions: 'ch03-03-how-functions-work',
  flow: 'ch03-05-control-flow',
  ownership: 'ch04-01-what-is-ownership',
  borrowing: 'ch04-02-references-and-borrowing',
}

function upsertRow(list: Row[], match: (r: Row) => boolean, create: Row, update: Row) {
  const idx = list.findIndex(match)
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...update }
    return list[idx]
  }
  list.push(create)
  return create
}

function buildSeedStore(): Store {
  const store: Store = {
    user: [],
    session: [],
    course: [],
    module: [],
    lesson: [],
    documentationSource: [],
    lessonProgress: [],
    lessonStar: [],
    xPTransaction: [],
    submission: [],
    rateBucket: [],
    runnerLease: [],
    ecosystemSource: [],
    referenceEntry: [],
    reviewQuestion: [],
    userReviewCard: [],
    achievement: [],
    userAchievement: [],
    project: [],
    projectStep: [],
    gameChallenge: [],
    gameAttempt: [],
    gameRepairProgress: [],
  }

  for (const course of testAutomationCourses as any[]) {
    const data = { title: course.title, description: course.description, language: course.language }
    upsertRow(store.course, r => r.id === course.id, { id: course.id, ...data }, data)
    for (const [index, [id, title]] of course.modules.entries()) {
      const m = { courseId: course.id, title, position: index + 1 }
      upsertRow(store.module, r => r.id === id, { id, ...m }, m)
    }
  }
  const taPos = new Map<string, number>()
  for (const entry of (testAutomationLessons as any[]).filter(Boolean)) {
    const { slug, sources, tests, ...fields } = entry
    const position = (taPos.get(fields.moduleId) ?? 0) + 1
    taPos.set(fields.moduleId, position)
    const data = { ...fields, frameworkExample: fields.frameworkExample ?? null, frameworkNotes: fields.frameworkNotes ?? null, position, tests: JSON.stringify(tests) }
    upsertRow(store.lesson, r => r.slug === slug, { slug, ...data }, data)
    for (const [index, [title, url, edition]] of sources.entries()) {
      const id = `${slug}-kaynak-${index + 1}`
      const src = { lessonId: slug, title, url, edition, verifiedAt: new Date('2026-12-14') }
      upsertRow(store.documentationSource, r => r.id === id, { id, ...src }, src)
    }
  }

  for (const course of [...goCourses, ...goGapCourses, ...goFrameworkCourses] as any[]) {
    const data = { title: course.title, description: course.description, language: 'go' }
    upsertRow(store.course, r => r.id === course.id, { id: course.id, ...data }, data)
    for (const [index, [id, title]] of course.modules.entries()) {
      const m = { courseId: course.id, title, position: index + 1 }
      upsertRow(store.module, r => r.id === id, { id, ...m }, m)
    }
  }
  for (const mod of goGapModules as any[]) {
    const m = { courseId: mod.courseId, title: mod.title, position: mod.position }
    upsertRow(store.module, r => r.id === mod.id, { id: mod.id, ...m }, m)
  }
  const goPos = new Map<string, number>()
  for (const { slug, sources, tests, ...fields } of [...goLessons, ...goGapLessons, ...goFrameworkLessons] as any[]) {
    const position = (goPos.get(fields.moduleId) ?? 0) + 1
    goPos.set(fields.moduleId, position)
    const data = { ...fields, frameworkExample: fields.frameworkExample ?? null, frameworkNotes: fields.frameworkNotes ?? null, position, tests: JSON.stringify(tests) }
    upsertRow(store.lesson, r => r.slug === slug, { slug, ...data }, data)
    for (const [index, [title, url, edition]] of sources.entries()) {
      const id = `${slug}-kaynak-${index + 1}`
      const src = { lessonId: slug, title, url, edition, verifiedAt: new Date('2026-12-12') }
      upsertRow(store.documentationSource, r => r.id === id, { id, ...src }, src)
    }
  }

  for (const [courses, lessons, language] of [
    [pythonCourses, pythonLessons, 'python'],
    [dartCourses, dartLessons, 'dart'],
    [flutterCourses, flutterLessons, 'flutter'],
  ] as [any[], any[], string][]) {
    for (const course of courses) {
      const data = { title: course.title, description: course.description, language }
      upsertRow(store.course, r => r.id === course.id, { id: course.id, ...data }, data)
      for (const [index, [id, title]] of course.modules.entries()) {
        const m = { courseId: course.id, title, position: index + 1 }
        upsertRow(store.module, r => r.id === id, { id, ...m }, m)
      }
    }
    const pos = new Map<string, number>()
    for (const { slug, sources, tests, ...fields } of lessons) {
      const position = (pos.get(fields.moduleId) ?? 0) + 1
      pos.set(fields.moduleId, position)
      const data = { ...fields, frameworkExample: fields.frameworkExample ?? null, frameworkNotes: fields.frameworkNotes ?? null, position, tests: JSON.stringify(tests) }
      upsertRow(store.lesson, r => r.slug === slug, { slug, ...data }, data)
      for (const [index, [title, url, edition]] of sources.entries()) {
        const id = `${slug}-kaynak-${index + 1}`
        const src = { lessonId: slug, title, url, edition, verifiedAt: new Date('2026-12-16') }
        upsertRow(store.documentationSource, r => r.id === id, { id, ...src }, src)
      }
    }
  }

  const temeller = { title: 'Rust Temelleri', description: 'İlk programdan bağımsız bir Todo CLI uygulamasına kadar Rust’ın temel yapı taşlarını öğren ve uygula.', language: 'rust' }
  upsertRow(store.course, r => r.id === 'temeller', { id: 'temeller', ...temeller }, temeller)
  upsertRow(store.module, r => r.id === 'baslangic', { id: 'baslangic', courseId: 'temeller', title: 'Rust’a Başlangıç', position: 1 }, {})

  for (const [i, [slug, title, summary, minutes, anchor, explanation, objectives, example, exercise, starter, hints, solution, fn, args, expected]] of introLessons.entries()) {
    const data = {
      moduleId: 'baslangic',
      position: i + 1,
      title,
      summary,
      minutes,
      xp: i < 4 ? 25 : 50,
      explanation: `${explanation}\n\n${foundationNotes[slug]}`,
      objectives: [...objectives],
      example,
      frameworkExample: null,
      frameworkNotes: null,
      exercise,
      starter,
      hints: [...hints],
      solution,
      tests: JSON.stringify({ fn, args: [...args], expected: [...expected] }),
    }
    upsertRow(store.lesson, r => r.slug === slug, { slug, ...data }, data)
    const src = { lessonId: slug, title: 'The Rust Programming Language', url: `https://doc.rust-lang.org/book/${anchors[anchor]}.html`, edition: 'Rust 2024 · Rust Book (1.98.0 tabanlı)', verifiedAt: new Date('2026-12-11') }
    upsertRow(store.documentationSource, r => r.id === slug, { id: slug, ...src }, src)
  }
  const typesSrc = { lessonId: 'degiskenler', title: 'Rust Book · Veri türleri', url: 'https://doc.rust-lang.org/book/ch03-02-data-types.html', edition: 'Rust 2024 · Rust Book (1.98.0 tabanlı)', verifiedAt: new Date('2026-12-11') }
  upsertRow(store.documentationSource, r => r.id === 'degiskenler-veri-turleri', { id: 'degiskenler-veri-turleri', ...typesSrc }, typesSrc)

  for (const [index, [id, title]] of (rustExtraModules as any[]).entries()) {
    const m = { courseId: 'temeller', title, position: index + 2 }
    upsertRow(store.module, r => r.id === id, { id, ...m }, m)
  }
  for (const { id, title, description, modules } of [...pathways, ...rustGapCourses, actixCourse, rocketCourse, tauriCourse, dioxusCourse] as any[]) {
    upsertRow(store.course, r => r.id === id, { id, title, description, language: 'rust' }, { title, description })
    for (const [index, [moduleId, moduleTitle]] of modules.entries()) {
      const m = { courseId: id, title: moduleTitle, position: index + 1 }
      upsertRow(store.module, r => r.id === moduleId, { id: moduleId, ...m }, m)
    }
  }
  for (const [id, title, courseId, position] of rustGapModules as any[]) {
    const m = { courseId, title, position }
    upsertRow(store.module, r => r.id === id, { id, ...m }, m)
  }
  const rPos = new Map<string, number>()
  for (const { slug, sources, reference, tests, ...fields } of [...fundamentals, ...nextLessons, ...rustGapLessons, ...actixLessons, ...rocketLessons, ...tauriLessons, ...dioxusLessons] as any[]) {
    const position = (rPos.get(fields.moduleId) ?? 0) + 1
    rPos.set(fields.moduleId, position)
    const data = { ...fields, frameworkExample: fields.frameworkExample ?? null, frameworkNotes: fields.frameworkNotes ?? null, position, solution: `${fields.solution}\n\n\`\`\`rust\n${reference}\n\`\`\``, tests: JSON.stringify(tests) }
    upsertRow(store.lesson, r => r.slug === slug, { slug, ...data }, data)
    for (const [index, [title, url, edition]] of sources.entries()) {
      const id = `${slug}-${index + 1}`
      const src = { lessonId: slug, title, url, edition, verifiedAt: new Date(edition.includes('12.12.2026') ? '2026-12-12' : '2026-12-11') }
      upsertRow(store.documentationSource, r => r.id === id, { id, ...src }, src)
    }
  }

  for (const [position, [slug, name, category, description, url]] of (ecosystem as any[]).entries()) {
    const data = { name, category, description, url, position, verifiedAt: new Date('2026-12-11') }
    upsertRow(store.ecosystemSource, r => r.slug === slug, { slug, ...data }, data)
  }
  for (const entry of references as any[]) {
    const data = { ...entry, verifiedAt: new Date('2026-12-11') }
    upsertRow(store.referenceEntry, r => r.slug === entry.slug, data, data)
  }
  for (const [index, [referenceSlug, prompt, options, correctIndex, explanation]] of (reviewQuestions as any[]).entries()) {
    const id = `${referenceSlug}-${index}`
    const rotation = index % options.length
    const shuffled = [...options.slice(rotation), ...options.slice(0, rotation)]
    const data = { referenceSlug, prompt, options: shuffled, correctIndex: (correctIndex - rotation + options.length) % options.length, explanation, position: index }
    upsertRow(store.reviewQuestion, r => r.id === id, { id, ...data }, data)
  }
  for (const [position, game] of [...games, ...expandedGames, ...seededRepairGames, ...pythonGames, ...dartGames, ...flutterGames].entries() as Iterable<[number, any]>) {
    const data = { ...game, lessonSlug: game.lessonSlug ?? null, position: position + 1, verifiedAt: new Date(game.type === 'REPAIR' ? '2026-12-13' : '2026-12-12') }
    upsertRow(store.gameChallenge, r => r.id === game.id, data, data)
  }
  for (const [id, title, description, threshold] of [
    ['ilk-adim', 'İlk adım', 'İlk kod alıştırmanı tamamladın.', 1],
    ['bes-ders', 'Düzenli öğrenci', 'Beş dersi tamamladın.', 5],
    ['on-ders', 'Kararlı geliştirici', 'On dersi tamamladın.', 10],
    ['ilk-oyun', 'İlk oyun', 'İlk mini oyununu ilk denemede doğru tamamladın.', 1],
    ['oyun-ustasi', 'Oyun ustası', 'Beş mini oyunu ilk denemede doğru tamamladın.', 5],
    ['ilk-yildiz', 'İlk yıldız', 'İlk alıştırmanı başarıyla çözdün.', 1],
    ['pekiştirme', 'Pekiştirme ustası', 'Bir dersi farklı günlerde tekrar ederek iki yıldız kazandın.', 2],
    ['kalici-bilgi', 'Kalıcı bilgi', 'Bir dersi bir hafta sonra tekrar ederek üç yıldız kazandın.', 3],
    ['temeller-ustasi', 'Rust temelleri ustası', 'Rust Temelleri yolundaki tüm dersleri tamamladın.', 24],
  ] as const) {
    upsertRow(store.achievement, r => r.id === id, { id, title, description, threshold }, { title, description, threshold })
  }

  for (const project of [
    { slug: 'go-not-defteri', courseId: 'go-temeller', title: 'Go Not Defteri CLI', description: 'Komut ayrıştırma, JSON dosya kalıcılığı ve birim testleriyle çalışan bir terminal aracı geliştir.', archive: 'go-notes', steps: ['go-testler', 'go-cli-komutlar', 'go-cli-kayit', 'go-dosya-io'] },
    { slug: 'todo-cli', courseId: 'temeller', title: 'Todo CLI', description: 'Komut ayrıştırma, dosya kalıcılığı ve uçtan uca komut akışını üç aşamada kur.', archive: null, steps: ['todo-cli-komutlar', 'todo-cli-dosya', 'todo-cli-bitirme'] },
    { slug: 'axum-todo', courseId: 'axum-todo', title: 'Axum Todo API', description: 'HTTP rotalarından PostgreSQL ve üretim davranışlarına ilerleyen API çalışması.', archive: 'todo-api', steps: ['axum-yonlendirme', 'axum-todo-http', 'axum-todo-postgres', 'axum-http-entegrasyon', 'axum-auth-middleware'] },
    { slug: 'actix-otel', courseId: 'actix-otel', title: 'Actix Web Otel Rezervasyonu', description: 'Tarih doğrulama, çakışma denetimi, iptal ve eşzamanlı rezervasyonları uygula.', archive: 'actix-hotel', steps: ['actix-otel-rotalar', 'actix-otel-tarihler', 'actix-otel-cakisma', 'actix-otel-iptal', 'actix-otel-yaris'] },
    { slug: 'rocket-kutuphane', courseId: 'rocket-kutuphane', title: 'Rocket Kütüphane Ödünç Sistemi', description: 'Katalog, kopya tahsisi, iade ve son kopya yarışını adım adım çöz.', archive: 'rocket-library', steps: ['rocket-katalog', 'rocket-kopya-tahsisi', 'rocket-iade', 'rocket-request-guard', 'rocket-son-kopya'] },
    { slug: 'gin-gorev-api', courseId: 'go-gin', title: "Gin ile Görev API'si", description: 'Gin ile rota, JSON, parametre doğrulama, hata yanıtı, middleware, handler testi ve veritabanı kalıcılığını adım adım kur.', archive: null, steps: ['go-gin-rota', 'go-gin-json', 'go-gin-parametreler', 'go-gin-hata-yaniti', 'go-gin-middleware', 'go-gin-handler-testi', 'go-gin-veritabani'] },
    { slug: 'echo-gorev-api', courseId: 'go-echo', title: "Echo ile Görev API'si", description: 'Echo ile rota, JSON, parametre doğrulama, hata yanıtı, middleware, handler testi ve veritabanı kalıcılığını adım adım kur.', archive: null, steps: ['go-echo-rota', 'go-echo-json', 'go-echo-parametreler', 'go-echo-hata-yaniti', 'go-echo-middleware', 'go-echo-handler-testi', 'go-echo-veritabani'] },
    { slug: 'chi-gorev-api', courseId: 'go-chi', title: "Chi ile Görev API'si", description: 'Chi ile rota, JSON, parametre doğrulama, hata yanıtı, middleware, handler testi ve veritabanı kalıcılığını adım adım kur.', archive: null, steps: ['go-chi-rota', 'go-chi-json', 'go-chi-parametreler', 'go-chi-hata-yaniti', 'go-chi-middleware', 'go-chi-handler-testi', 'go-chi-veritabani'] },
    { slug: 'fiber-gorev-api', courseId: 'go-fiber', title: "Fiber ile Görev API'si", description: 'Fiber ile rota, JSON, parametre doğrulama, hata yanıtı, middleware, handler testi ve veritabanı kalıcılığını adım adım kur.', archive: null, steps: ['go-fiber-rota', 'go-fiber-json', 'go-fiber-parametreler', 'go-fiber-hata-yaniti', 'go-fiber-middleware', 'go-fiber-handler-testi', 'go-fiber-veritabani'] },
    ...taProjects,
    ...pythonProjects,
    ...dartProjects,
    ...flutterProjects,
  ]) {
    const { steps, ...data } = project
    upsertRow(store.project, r => r.slug === data.slug, data, data)
    for (const [position, lessonId] of steps.entries()) {
      upsertRow(
        store.projectStep,
        r => r.projectSlug === data.slug && r.lessonId === lessonId,
        { projectSlug: data.slug, lessonId, position: position + 1 },
        { position: position + 1 },
      )
    }
  }

  return store
}

const g = globalThis as typeof globalThis & { __academyMockStore?: Store }
export function getMockStore(): Store {
  if (!g.__academyMockStore) {
    console.warn('[AI Studio] DATABASE_URL not set — using in-memory database seeded from prisma/*.mjs')
    g.__academyMockStore = buildSeedStore()
  }
  return g.__academyMockStore
}

function relationValue(store: Store, model: keyof Store, row: Row, key: string): any {
  if (model === 'session' && key === 'user') return store.user.find(u => u.id === row.userId) ?? null
  if (model === 'course' && key === 'modules') return store.module.filter(m => m.courseId === row.id)
  if (model === 'course' && key === 'projects') return store.project.filter(p => p.courseId === row.id)
  if (model === 'module' && key === 'course') return store.course.find(c => c.id === row.courseId) ?? null
  if (model === 'module' && key === 'lessons') return store.lesson.filter(l => l.moduleId === row.id)
  if (model === 'lesson' && key === 'module') return store.module.find(m => m.id === row.moduleId) ?? null
  if (model === 'lesson' && key === 'sources') return store.documentationSource.filter(s => s.lessonId === row.slug)
  if (model === 'documentationSource' && key === 'lesson') return store.lesson.find(l => l.slug === row.lessonId) ?? null
  if (model === 'lessonProgress' && key === 'lesson') return store.lesson.find(l => l.slug === row.lessonId) ?? null
  if (model === 'lessonProgress' && key === 'user') return store.user.find(u => u.id === row.userId) ?? null
  if (model === 'userReviewCard' && key === 'reference') return store.referenceEntry.find(r => r.slug === row.referenceSlug) ?? null
  if (model === 'referenceEntry' && key === 'questions') return store.reviewQuestion.filter(q => q.referenceSlug === row.slug)
  if (model === 'reviewQuestion' && key === 'reference') return store.referenceEntry.find(r => r.slug === row.referenceSlug) ?? null
  if (model === 'userAchievement' && key === 'achievement') return store.achievement.find(a => a.id === row.achievementId) ?? null
  if (model === 'project' && key === 'course') return store.course.find(c => c.id === row.courseId) ?? null
  if (model === 'project' && key === 'steps') return store.projectStep.filter(s => s.projectSlug === row.slug)
  if (model === 'projectStep' && key === 'lesson') return store.lesson.find(l => l.slug === row.lessonId) ?? null
  if (model === 'projectStep' && key === 'project') return store.project.find(p => p.slug === row.projectSlug) ?? null
  return undefined
}

function relationModel(model: keyof Store, key: string): keyof Store | null {
  const map: Record<string, Record<string, keyof Store>> = {
    session: { user: 'user' },
    course: { modules: 'module', projects: 'project' },
    module: { course: 'course', lessons: 'lesson' },
    lesson: { module: 'module', sources: 'documentationSource' },
    documentationSource: { lesson: 'lesson' },
    lessonProgress: { lesson: 'lesson', user: 'user' },
    userReviewCard: { reference: 'referenceEntry' },
    referenceEntry: { questions: 'reviewQuestion' },
    reviewQuestion: { reference: 'referenceEntry' },
    userAchievement: { achievement: 'achievement' },
    project: { course: 'course', steps: 'projectStep' },
    projectStep: { lesson: 'lesson', project: 'project' },
  }
  return map[model]?.[key] ?? null
}

function cmp(a: any, b: any): number {
  if (a === b) return 0
  if (a == null) return -1
  if (b == null) return 1
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime()
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b))
}

function matchesWhere(store: Store, model: keyof Store, row: Row, where?: Row): boolean {
  if (!where) return true
  for (const [k, cond] of Object.entries(where)) {
    if (cond === undefined) continue
    // Composite unique keys
    if (cond && typeof cond === 'object' && !(cond instanceof Date) && !Array.isArray(cond)) {
      if (k === 'userId_lessonId' || k === 'userId_rewardKey' || k === 'userId_referenceSlug' || k === 'userId_challengeId' || k === 'projectSlug_lessonId') {
        if (!matchesWhere(store, model, row, cond)) return false
        continue
      }
      const rel = relationModel(model, k)
      if (rel) {
        const target = relationValue(store, model, row, k)
        if (!target || Array.isArray(target) || !matchesWhere(store, rel, target, cond)) return false
        continue
      }
      const v = row[k]
      if ('in' in cond && !cond.in.includes(v)) return false
      if ('lt' in cond && !(cmp(v, cond.lt) < 0)) return false
      if ('lte' in cond && !(cmp(v, cond.lte) <= 0)) return false
      if ('gt' in cond && !(cmp(v, cond.gt) > 0)) return false
      if ('gte' in cond && !(cmp(v, cond.gte) >= 0)) return false
      if ('startsWith' in cond && !(typeof v === 'string' && v.startsWith(cond.startsWith))) return false
      continue
    }
    if (row[k] !== cond) return false
  }
  return true
}

function getOrderValue(store: Store, model: keyof Store, row: Row, spec: Row): { val: any; dir: 'asc' | 'desc' } {
  const [key, val] = Object.entries(spec)[0]
  if (typeof val === 'string') return { val: row[key], dir: val as 'asc' | 'desc' }
  const rel = relationModel(model, key)
  if (rel) {
    const target = relationValue(store, model, row, key)
    if (target && !Array.isArray(target)) return getOrderValue(store, rel, target, val)
  }
  return { val: undefined, dir: 'asc' }
}

function sortRows(store: Store, model: keyof Store, rows: Row[], orderBy?: Row | Row[]): Row[] {
  if (!orderBy) return rows
  const specs = Array.isArray(orderBy) ? orderBy : [orderBy]
  return [...rows].sort((a, b) => {
    for (const spec of specs) {
      const av = getOrderValue(store, model, a, spec)
      const bv = getOrderValue(store, model, b, spec)
      const c = cmp(av.val, bv.val)
      if (c !== 0) return av.dir === 'desc' ? -c : c
    }
    return 0
  })
}

function projectRow(store: Store, model: keyof Store, row: Row, args?: Row): Row {
  if (!args?.select && !args?.include) return { ...row }
  const out: Row = args.select ? {} : { ...row }
  const spec: Row = args.select ?? args.include
  for (const [key, opt] of Object.entries(spec)) {
    if (!opt) continue
    if (key === '_count' && typeof opt === 'object' && opt.select) {
      const counts: Row = {}
      for (const [ck, cv] of Object.entries(opt.select)) {
        if (!cv) continue
        const list = relationValue(store, model, row, ck)
        counts[ck] = Array.isArray(list) ? list.length : 0
      }
      out._count = counts
      continue
    }
    const rel = relationModel(model, key)
    if (rel) {
      const val = relationValue(store, model, row, key)
      const subArgs = typeof opt === 'object' ? opt : undefined
      if (Array.isArray(val)) {
        const filtered = subArgs?.where ? val.filter(r => matchesWhere(store, rel, r, subArgs.where)) : val
        const sorted = sortRows(store, rel, filtered, subArgs?.orderBy)
        out[key] = sorted.map(r => projectRow(store, rel, r, subArgs))
      } else {
        out[key] = val ? projectRow(store, rel, val, subArgs) : null
      }
    } else {
      out[key] = row[key]
    }
  }
  return out
}

function applyUpdate(row: Row, data: Row) {
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined) continue
    if (v && typeof v === 'object' && !(v instanceof Date) && !Array.isArray(v) && 'increment' in v) {
      row[k] = (typeof row[k] === 'number' ? row[k] : 0) + Number((v as Row).increment)
    } else {
      row[k] = v
    }
  }
}

function makeKeyMatcher(model: keyof Store, where: Row): Row {
  const keys = ['userId_lessonId', 'userId_rewardKey', 'userId_referenceSlug', 'userId_challengeId', 'projectSlug_lessonId']
  const out: Row = {}
  for (const [k, v] of Object.entries(where)) {
    if (keys.includes(k) && v && typeof v === 'object') Object.assign(out, v)
    else out[k] = v
  }
  void model
  return out
}

function defaultsFor(model: keyof Store, data: Row): Row {
  const now = new Date()
  if (model === 'user') return { id: data.id ?? randomUUID(), createdAt: now, weeklyGoal: 3, leaderboardVisible: false, role: 'USER', ...data }
  if (model === 'submission') return { id: data.id ?? randomUUID(), createdAt: now, ...data }
  if (model === 'lessonProgress') return { completedAt: now, ...data }
  if (model === 'lessonStar') return { stars: 1, firstPassedAt: now, lastReviewedAt: now, ...data }
  if (model === 'xPTransaction') return { createdAt: now, ...data }
  if (model === 'userReviewCard') return { dueAt: now, repetitions: 0, correctCount: 0, wrongCount: 0, ...data }
  if (model === 'userAchievement') return { earnedAt: now, ...data }
  if (model === 'gameAttempt') return { createdAt: now, ...data }
  if (model === 'gameRepairProgress') return { attempts: 0, hintsUsed: 0, passed: false, stars: 0, completedAt: null, ...data }
  return { ...data }
}

function primaryConflict(model: keyof Store, list: Row[], candidate: Row): boolean {
  if (model === 'user') return list.some(r => r.email === candidate.email || r.id === candidate.id)
  if (model === 'session') return list.some(r => r.token === candidate.token)
  if (model === 'course' || model === 'module' || model === 'documentationSource' || model === 'reviewQuestion' || model === 'achievement' || model === 'gameChallenge') return list.some(r => r.id === candidate.id)
  if (model === 'lesson' || model === 'ecosystemSource' || model === 'referenceEntry' || model === 'project') return list.some(r => r.slug === candidate.slug)
  if (model === 'lessonProgress' || model === 'lessonStar') return list.some(r => r.userId === candidate.userId && r.lessonId === candidate.lessonId)
  if (model === 'xPTransaction') return list.some(r => r.userId === candidate.userId && r.rewardKey === candidate.rewardKey)
  if (model === 'userReviewCard') return list.some(r => r.userId === candidate.userId && r.referenceSlug === candidate.referenceSlug)
  if (model === 'userAchievement') return list.some(r => r.userId === candidate.userId && r.achievementId === candidate.achievementId)
  if (model === 'gameAttempt' || model === 'gameRepairProgress') return list.some(r => r.userId === candidate.userId && r.challengeId === candidate.challengeId)
  if (model === 'projectStep') return list.some(r => r.projectSlug === candidate.projectSlug && r.lessonId === candidate.lessonId)
  return false
}

function makeDelegate(model: keyof Store) {
  return {
    async findMany(args?: Row) {
      const store = getMockStore()
      let rows = store[model].filter(r => matchesWhere(store, model, r, args?.where))
      rows = sortRows(store, model, rows, args?.orderBy)
      if (args?.distinct?.length) {
        const seen = new Set<string>()
        rows = rows.filter(r => {
          const key = args.distinct.map((f: string) => String(r[f])).join('|')
          if (seen.has(key)) return false
          seen.add(key)
          return true
        })
      }
      if (typeof args?.take === 'number') rows = rows.slice(0, args.take)
      return rows.map(r => projectRow(store, model, r, args))
    },
    async findUnique(args: Row) {
      const store = getMockStore()
      const row = store[model].find(r => matchesWhere(store, model, r, args?.where))
      return row ? projectRow(store, model, row, args) : null
    },
    async findUniqueOrThrow(args: Row) {
      const row = await this.findUnique(args)
      if (!row) throw Object.assign(new Error('Record not found'), { code: 'P2025' })
      return row
    },
    async findFirst(args?: Row) {
      const rows = await this.findMany({ ...args, take: 1 })
      return rows[0] ?? null
    },
    async count(args?: Row) {
      const store = getMockStore()
      return store[model].filter(r => matchesWhere(store, model, r, args?.where)).length
    },
    async aggregate(args?: Row) {
      const store = getMockStore()
      const rows = store[model].filter(r => matchesWhere(store, model, r, args?.where))
      const out: Row = {}
      if (args?._sum) {
        out._sum = {}
        for (const field of Object.keys(args._sum)) {
          out._sum[field] = rows.length ? rows.reduce((sum, r) => sum + (Number(r[field]) || 0), 0) : null
        }
      }
      return out
    },
    async create(args: Row) {
      const store = getMockStore()
      const row = defaultsFor(model, args.data)
      if (primaryConflict(model, store[model], row)) throw Object.assign(new Error('Unique constraint failed'), { code: 'P2002' })
      store[model].push(row)
      return projectRow(store, model, row, args)
    },
    async createMany(args: Row) {
      const store = getMockStore()
      const items = Array.isArray(args.data) ? args.data : [args.data]
      let count = 0
      for (const item of items) {
        const row = defaultsFor(model, item)
        if (primaryConflict(model, store[model], row)) {
          if (args.skipDuplicates) continue
          throw Object.assign(new Error('Unique constraint failed'), { code: 'P2002' })
        }
        store[model].push(row)
        count++
      }
      return { count }
    },
    async update(args: Row) {
      const store = getMockStore()
      const row = store[model].find(r => matchesWhere(store, model, r, args.where))
      if (!row) throw Object.assign(new Error('Record not found'), { code: 'P2025' })
      applyUpdate(row, args.data)
      return projectRow(store, model, row, args)
    },
    async updateMany(args: Row) {
      const store = getMockStore()
      const rows = store[model].filter(r => matchesWhere(store, model, r, args.where))
      for (const r of rows) applyUpdate(r, args.data)
      return { count: rows.length }
    },
    async upsert(args: Row) {
      const store = getMockStore()
      const existing = store[model].find(r => matchesWhere(store, model, r, args.where))
      if (existing) {
        applyUpdate(existing, args.update ?? {})
        return projectRow(store, model, existing, args)
      }
      const row = defaultsFor(model, { ...makeKeyMatcher(model, args.where), ...(args.create ?? {}) })
      store[model].push(row)
      return projectRow(store, model, row, args)
    },
    async deleteMany(args?: Row) {
      const store = getMockStore()
      const before = store[model].length
      store[model] = store[model].filter(r => !matchesWhere(store, model, r, args?.where))
      return { count: before - store[model].length }
    },
  }
}

export function createMockDb(): PrismaClient {
  const client: Record<string, any> = {
    $transaction: async (fn: any) => (typeof fn === 'function' ? fn(client) : Promise.all(fn)),
    $queryRaw: async () => [],
    $executeRaw: async () => 0,
    $disconnect: async () => {},
  }
  const models: (keyof Store)[] = [
    'user', 'session', 'course', 'module', 'lesson', 'documentationSource',
    'lessonProgress', 'lessonStar', 'xPTransaction', 'submission',
    'rateBucket', 'runnerLease', 'ecosystemSource', 'referenceEntry',
    'reviewQuestion', 'userReviewCard', 'achievement', 'userAchievement',
    'project', 'projectStep', 'gameChallenge', 'gameAttempt', 'gameRepairProgress',
  ]
  for (const m of models) client[m] = makeDelegate(m)
  return client as PrismaClient
}

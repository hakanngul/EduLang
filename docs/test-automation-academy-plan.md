# Test Otomasyonu Academy · TypeScript, Playwright ve playwright-bdd

**Durum:** Müfredat içeriği yazıldı (23 modül, 89 statik ders; ISTQB CTFL v4.0.1 temelli 7 modül/36 ders `test-automation-istqb*.mjs`, bölüm/öğrenme hedefi etiketli, bkz. `docs/istqb-verification.md`; `prisma/test-automation-*.mjs`, `node scripts/check-test-automation.mjs` ile doğrulanır). Çalıştırıcı, çok dosyalı editör ve ilerleme kaydı henüz yok; dersler statik önizleme olarak yayımlanır. 13.12.2026 tarihinde resmî belgeler ve npm kararlı etiketleri kontrol edilerek hazırlandı.

## Amaç ve kapsam

EduLang içinde Rust ve Go akademilerinin yanında Türkçe bir **Test Otomasyonu Academy** kurulacak. Öğrenci kurs sonunda bir web uygulamasının UI ve API testlerini TypeScript ile yazacak, davranışları Gherkin senaryolarına dönüştürecek, `playwright-bdd` step definitions bağlayacak, kararsız testleri düzeltecek ve test paketini CI üzerinde çalıştıracak.

Ana teknoloji `@playwright/test` ve TypeScript'tir. BDD katmanında `playwright-bdd` kullanılacak: `.feature` dosyaları `bddgen` ile yerel Playwright testlerine çevrilir, testleri Playwright runner yürütür. CucumberJS ayrı test çalıştırıcısı olarak kurulmayacak. Gherkin sözdizimi ve API adları özgün kalacak; anlatımlar, senaryolar, ipuçları ve hata açıklamaları doğal Türkçe olacak. Türkçe Gherkin anahtar sözcükleri kullanılmadan önce kurulu sürümde küçük bir uyumluluk testiyle doğrulanacak.

Önkoşul: temel JavaScript bilgisi. TypeScript'e yeni başlayanlar için giriş modülleri zorunlu; deneyimli öğrenciler doğrulama alıştırmasıyla ilgili bölümleri hızla geçebilir.

## Öğretim ilkeleri

Her ders şu parçaları içermeli: amaç, ön bilgi, kısa açıklama, resmî kaynak, çalışan örnek, düzenlenebilir çok dosyalı alıştırma, görünür ve saklı değerlendirme, Türkçe hata rehberi, kademeli ipucu, çözümün gerekçesi ve sıradaki ders. Eğitim yalnızca metin okumaya dayanmamalı. Öğrenci kendi testini yazarak başarısız sonucu görmeli, uygulamayı veya testi düzeltip tekrar çalıştırmalıdır.

Görünür sonuç; test adı, başarısız step, assertion farkı, derleyici/TypeScript tanısı ve ilgili artefaktı açıkça göstermeli. Başarılı test kadar **testin yanlış sebeple geçmesi**, kötü locator ve testler arası bağımlılık da öğretilmeli.

## Müfredat

Önerilen kapsam **16 modül, yaklaşık 45–55 tam uygulamalı ders**. Aşağıdaki konu listesi ders yazımı sırasında daha küçük birimlere ayrılabilir; sayı hedefi içerik kalitesinin yerine geçmez.

| Aşama | Modül | Zorunlu uygulama |
| --- | --- | --- |
| Giriş | 1. Test düşüncesi | Test piramidi, UI/API sınırı, iyi assertion ve test vakası seçimi |
| Giriş | 2. TypeScript temelleri | Türler, fonksiyonlar, nesneler, modüller, `async/await`, `Promise`, hata yakalama |
| Giriş | 3. Playwright projesi | Kurulum, `playwright.config.ts`, browser kurulumu, ilk test, CLI ve rapor |
| Giriş | 4. Locator ve assertion | `getByRole`, `getByLabel`, `getByText`, erişilebilir ad, `expect`, strictness |
| Giriş | 5. Kullanıcı akışları | Form, navigasyon, dialog, dosya yükleme; auto-waiting ve zaman aşımı |
| Orta | 6. Veri ve izolasyon | Test verisi oluşturma, temizleme, bağımsız testler, deterministik saat/veri |
| Orta | 7. Fixtures ve soyutlama | Test ve worker fixtures, Page Object ne zaman işe yarar, aşırı soyutlamadan kaçınma |
| Orta | 8. API testleri | `APIRequestContext`, auth, durum kodu, şema ve UI ile API sonucu karşılaştırma |
| Orta | 9. Oturum ve roller | `storageState`, kullanıcı rolleri, gizli veriyi artefaktlara sızdırmama |
| Orta | 10. playwright-bdd temelleri | `.feature`, scenario, step definition, `createBdd`, `defineBddConfig`, `bddgen` |
| Orta | 11. BDD tasarımı | Scenario Outline, veri tabloları, tag, arka plan, okunur senaryo dili |
| İleri | 12. BDD fixtures ve hooks | Senaryo bağlamı, hazırlık/temizlik, hook kapsamı, tekrar eden step yönetimi |
| İleri | 13. Hata ayıklama | Trace Viewer, screenshot, video, HTML raporu, başarısız step inceleme |
| İleri | 14. Kararlı testler | Yarış koşulu, flaky test, retry, ağ gecikmesi, paralel çalışmada veri çakışması |
| İleri | 15. Tarayıcı ve erişilebilirlik | Chromium/Firefox/WebKit, mobil viewport, klavye, erişilebilir ad, görsel karşılaştırma |
| İleri | 16. CI ve test mimarisi | PR kontrolü, sharding, cache, artefakt, güvenlik, test paketi bakım maliyeti |

Her modül sonunda en az bir kod görevi; üç aşamanın her birinde uygulamalı değerlendirme olacak. BDD'yi en başa koymak yerine önce TypeScript ve düz Playwright kavramları öğretilecek. Böylece öğrenci BDD hatası ile browser otomasyonu hatasını ayırt edebilir.

## Proje yolu

Kurs boyunca sıfırlanabilir veriye sahip bir **etkinlik ve bilet rezervasyon uygulaması** kullanılacak. Öğrenci aynı ürünü giderek daha kapsamlı test eder:

1. **Giriş:** etkinlik arama, filtreleme, form doğrulama ve erişilebilir locator.
2. **Orta:** kayıt/giriş, rezervasyon, iptal; UI ve API sonucunu birlikte kontrol etme.
3. **BDD:** ürün davranışlarını Türkçe `.feature` dosyalarına yazıp TypeScript step definitions ile çalıştırma.
4. **Bitirme:** farklı roller, dolu etkinlik, başarısız ödeme benzetimi, çoklu tarayıcı, CI ve hata raporu.

Uygulamanın eğitim verisi her çalıştırmada güvenle sıfırlanabilmeli. Dış ödeme veya e-posta hizmetine gerçek istek gönderilmemeli. Proje adımları bağımsız değerlendirilmeli; çözüm kodunu yalnız ezberleyerek geçmeyi azaltmak için saklı kenar durumları kullanılmalı.

## EduLang ürün deneyimi

- **Academy girişi:** Rust ve Go'dan ayrı rota, Türkçe tanıtım, seviyeler, ders ve proje ilerlemesi.
- **Çok dosyalı Monaco:** `.feature`, `.ts`, `playwright.config.ts` sekmeleri; sözdizimi vurgusu, dosya ağacı, sıfırlama ve kaydetme.
- **Çalıştırma paneli:** geçen/kalan senaryolar, step ve assertion farkı; ilgili trace, screenshot ve video bağlantıları.
- **İpuçları:** önce sorunun katmanı, sonra API/locator yönü, son aşamada çözüm açıklaması.
- **Alıştırma türleri:** testi yaz, başarısız testi düzelt, flaky testi kararlı hâle getir, senaryoyu Gherkin'e dönüştür, kod incelemesi yap.
- **İlerleme:** ders, modül, proje adımı ve değerlendirme kayıtları; XP ve yıldız yalnızca sunucunun doğruladığı ilk başarıyla verilir.
- **Kaynaklar:** sürüm, kaynak URL'si ve son doğrulama tarihi ders kaydında tutulur.

## Çalıştırma ve güvenlik mimarisi

Mevcut Rust çalıştırıcısı Playwright için uygun değildir. Browser, Node.js ve çok dosyalı çalışma alanı gerektiren **ayrı bir test çalıştırma servisi** tasarlanmalı. Öğrenci kodu Next.js uygulama sürecinde veya üretim veritabanı yanında doğrudan çalıştırılmamalı.

- Her gönderim atılabilir bir çalışma ortamında yürütülür. Browser ve test sürecine CPU, bellek, süre, süreç sayısı, çıktı ve artefakt boyutu sınırları konur.
- Test ortamı yalnızca eğitim uygulamasına ve gereken yerel test hizmetlerine erişir; genel ağ varsayılan olarak kapalıdır. Gerçek kullanıcı hesapları, platform API anahtarları ve üretim veritabanı erişimi verilmez.
- Görünür testler öğrenciye açıklanır; saklı değerlendirme yalnız sunucuda tutulur. İstemci `passed`, yıldız veya XP kararı gönderemez.
- Kullanıcı başına kota, global eşzamanlılık sınırı, kısa kuyruk, iptal ve zaman aşımı uygulanır. Trace ve videolar sınırlı süre saklanır; hassas veriler ayıklanır.
- Servis ayrı makine/işçi üzerinde, özel ağ ve kimlik doğrulamalı bağlantıyla konuşur. Sandbox kaçışı ve kaynak tüketimi ayrıca güvenlik testleriyle denenir.

**MVP sınırı:** önce kontrollü dosya şablonları ve tek browser. Serbest çok dosyalı test çalıştırma ile paralel browser kullanımı, izolasyon ve kota kontrolleri geçtikten sonra açılır.

## Değerlendirme ve kalite ölçütleri

- Locator dersinde doğru element erişilebilir rol/etiket üzerinden seçilir; kırılgan CSS zinciri ödüllendirilmez.
- API dersinde başarılı ve hatalı durumlar ayrı doğrulanır.
- BDD dersinde `.feature` senaryosu doğru step definitions ile eşleşir, `bddgen` başarılı olur ve Playwright testi geçer.
- İleri derslerde test tekrar çalıştırmalarda ve paralel koşuda tutarlı kalır. Retry, kararsızlığı saklayan tek çözüm olarak kabul edilmez.
- Bitirme projesinde görünür ve saklı senaryolar, test izolasyonu, rapor kalitesi ve CI sonucu birlikte değerlendirilir.
- Aynı görevi tekrar çalıştırmak sınırsız XP vermez. Yıldızlarda doğruluk, deneme/ipucu kullanımı ve ilgili görevde kararlılık dikkate alınır.

## Uygulama sırası ve kapılar

1. Mevcut EduLang şemasını ve oyun/ders modelini incele; Academy, çok dosyalı alıştırma ve submission veri modelini tasarla.
2. Eğitim rezervasyon uygulamasını, sıfırlanabilir veriyi ve değerlendirme örneklerini kur.
3. TypeScript ve düz Playwright giriş derslerini resmî kaynaklara göre yaz; örnekleri çalışan sürümde doğrula.
4. İzole Playwright çalıştırıcısını oluştur; güvenlik, kota, iptal ve saklı test sınırlarını geçmeden öğrencilerin kod çalıştırmasını açma.
5. Monaco çok dosyalı editör ve Türkçe sonuç ekranını ekle.
6. `playwright-bdd` entegrasyonunu ve Türkçe Gherkin derslerini ekle; `bddgen` + Playwright runner akışını uçtan uca test et.
7. Trace/rapor/artefakt deneyimini, orta ve ileri projeleri, CI derslerini tamamla.
8. Tekrarlı koşu, paralellik, mobil görünüm, erişilebilirlik ve güvenlik doğrulamasını yap; kaynak sürümlerini kaydet.

**İlk yayınlanabilir bölüm:** TypeScript temelleri, Playwright kurulumu, locator/assertion, ilk Türkçe BDD senaryosu, çalışan editör ve 10–12 eksiksiz uygulamalı ders. Bu bölüm gerçek test çalıştırmadan yalnızca statik bir öğretici olarak yayımlanmamalı.

## Kaynak ve sürüm notu

13.12.2026 tarihinde resmî belgeler ve npm registry kararlı etiketleri kontrol edildi: `playwright-bdd` **9.2.1**, `@playwright/test` **1.66.0**. npm metadata bu ikisinin peer dependency aralığı açısından uyumlu olduğunu gösteriyor; gerçek kurulumda birlikte test edilecek. `playwright-bdd` ana dalında 10.x ön sürüm içeriği bulunduğundan kararlı 9.x API'si doğrulanmadan ana daldaki örnekler derslere taşınmamalı. Node.js 22 hedeflenebilir; seçilen sürümlerin resmî engine gereksinimleri en az Node.js 20'dir. TypeScript sürümü kurulum anında uyumluluk testiyle sabitlenmeli. Sürüm ve son doğrulama tarihi her içerik güncellemesinde yenilenmeli.

Birincil kaynaklar:

- [playwright-bdd belgeleri](https://vitalets.github.io/playwright-bdd/#/)
- [playwright-bdd kurulum](https://vitalets.github.io/playwright-bdd/#/getting-started/installation)
- [playwright-bdd yapılandırma](https://vitalets.github.io/playwright-bdd/#/configuration/index)
- [playwright-bdd yerelleştirme](https://vitalets.github.io/playwright-bdd/#/writing-features/i18n)
- [Playwright belgeleri](https://playwright.dev/docs/intro)
- [Playwright fixtures](https://playwright.dev/docs/test-fixtures)
- [Playwright Trace Viewer](https://playwright.dev/docs/trace-viewer)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

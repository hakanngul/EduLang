# EduLang

Gelecek **Test Otomasyonu Academy** için TypeScript, Playwright ve playwright-bdd müfredat ve uygulama planı `docs/test-automation-academy-plan.md` dosyasındadır.

EduLang, programlama dilleri için Türkçe ve uygulamalı akademiler sunan bir platformdur. Rust Academy ve Go Academy canlıdır. Go Academy; Go Temelleri, Orta Seviye Go ve Gin, Echo, Chi, Fiber yollarında veritabanından yüklenen 78 uygulamalı ders sunar. Her framework yolu giriş, orta ve ileri seviye modüllerinde dokuz ders içerir. Derslerde Monaco editörü, resmî Go Playground üzerinden gerçek çalıştırma, gizli testler ve kaydedilen ilerleme vardır. Python ve JavaScript akademileri hazırlık aşamasındadır.

## Yerel geliştirme

Node.js 22+ ve PostgreSQL için Docker Compose gerekir. Rust ve Python dersleri çevrimiçi hizmetlerde (Rust Playground, Wandbox) çalışır; Docker kod çalıştırıcısı yalnızca Dart ve Axum dersleri için gerekir (bkz. `docs/runner-isolation.md`). `.env.example` dosyasını `.env` olarak kopyala. PostgreSQL parolasını ve çalıştırıcı anahtarını değiştir. PostgreSQL parolası URL’nin bir parçası olduğundan URL güvenli bir değer kullan.

```sh
docker compose up -d db
npm ci
npx prisma generate
npx prisma migrate deploy
npm run seed
```

`npm run dev` çalıştır; Dart veya Axum derslerini denemek için ayrı bir terminalde `npm run start:runner` de gerekir (Docker imajları: `docker pull dart:stable`, Axum için `runner/prepare-course-deps.sh`). Uygulama `http://localhost:3000` adresinde açılır. `npm run seed`, dersleri ve kaynakları Prisma ile yeniden yükler ve kullanıcı ilerlemesine dokunmaz.

macOS'ta çalıştırıcıyı açılışta otomatik başlatmak için `scripts/launchd/install-runner-launchd.sh` çalıştır (LaunchAgent `dev.edulang.runner`, günlük `~/Library/Logs/edulang-runner.log`). Kaldırmak için `--uninstall` ver. Proje yolunda boşluk olabilir.

Yönetici hesabı için önce normal kayıt oluştur, sonra sunucu ortamına `ACADEMY_ADMIN_EMAIL` değerini ekleyip `npm run seed` çalıştır. Bu e-posta ile eşleşen mevcut hesap yönetici rolü alır. İstemci üzerinden rol değiştirme yolu yoktur.

## Doğrulama

```sh
npm run typecheck
npm run build
npx playwright install chromium
npm test
```

Testler çalışan uygulama, PostgreSQL ve Rust çalıştırıcısını kullanır. Sistem Chromium’u için `CHROMIUM_PATH`, farklı bir test adresi için `TEST_BASE_URL` ayarla. Test kayıtları veritabanında kalır, bu yüzden ayrı bir test veritabanı kullan.

## Mimari

- **Uygulama.** Next.js App Router, React ve TypeScript. Tailwind ve shadcn bileşen yapısını izleyen temel arayüz bileşenleri. Monaco varlıkları uygulamadan sunulur.
- **Veriler.** PostgreSQL ve Prisma migration’ları. Dersler, alıştırmalar, test verileri, dokümantasyon kaynakları ve ekosistem kataloğu veritabanından yüklenir.
- **Oturum.** Parolalar ayrı salt değerleriyle scrypt kullanılarak saklanır. Oturum anahtarlarının özetleri veritabanında tutulur. Oturum çerezleri HttpOnly, SameSite=Lax ve HTTPS’te Secure özelliktedir.
- **Çalıştırma.** Uygulama, Rust kaynak kodunu özel HTTP çalıştırıcısına gönderir. Çalıştırıcı her istek için ağ erişimi olmayan, yetkileri kaldırılmış ve salt okunur kök dosya sistemi olan geçici bir Docker konteyneri oluşturur. CPU, bellek, işlem sayısı, dosya boyutu, çalışma süresi ve çıktı sınırları uygulanır. API, değerlendirme için beklenen çıktıyı kendi tarafında karşılaştırır.
- **İlerleme.** Başarılı test sonucu, tamamlanma ve XP kaydını tek veritabanı işleminde oluşturur. Benzersiz kayıt anahtarları tekrar XP kazanımını engeller. Seri, İstanbul saatine göre başarılı test günlerinden hesaplanır. Dersler tekrar XP vermez; günlük görev +10 XP, haftalık hedef +30 XP verir. Her ödül dönem başına bir kez kaydedilir.
- **Öğrenme araçları.** Hızlı başvuru, arama, Ownership görselleştirmesi ve sunucuda değerlendirilen tekrar soruları vardır. Yanlış yanıtlanan kavramlar daha erken geri gelir. Derleyici çıktısı özgün biçiminde gösterilir; kural tabanlı kod rehberi kademeli Türkçe ipuçları verir.
- **Projeler.** Beş proje, otomatik test edilen ders adımlarına bağlanır. Tamamlanma sunucudaki ders ilerlemesinden hesaplanır. Axum, Actix Web ve Rocket Cargo projeleri indirilebilir ve yerel entegrasyon testleri içerir.
- **Mini oyunlar.** `/oyunlar` altında veritabanından gelen 54 Türkçe görev bulunur: Rust ve Go için çıktı tahmini, derleyici hatası teşhisi, değer akışı labirenti ve **Kodu Onar**. Her dilde önceki üç türden 6’şar, Kodu Onar’dan 9 görev vardır. Dil ve tür sekmeleri listeleri kısa tutar. Kodu Onar görevleri başlangıç, orta ve ileri seviyede üçer görevden oluşur; her seviyenin sonu mücadeledir. Monaco editöründeki kod sunucu üzerinden Rust için ağ erişimi kapalı Docker çalıştırıcısında, Go için resmî Go Playground hizmetinde gizli testlerle değerlendirilir. Gizli test girdileri ve çözümler istemciye gönderilmez. Giriş yapan kullanıcılar görevleri sırayla açar; deneme, açılan ipucu, en iyi yıldız ve ilk tamamlamanın XP’si veritabanında kalır. Günün önerisi, ilerleme, oyun serisi ve uygun ilk tamamlama için günlük tek seferlik +10 XP bonusu vardır. Diğer oyun türlerinin XP’si yalnızca ilk doğru denemede verilir. Her görev ilgili derse ve resmî kaynağa bağlanır.
- **Topluluk ve yönetim.** Haftalık hedef, pekiştirme yıldızları, günlük/haftalık görevler, başarımlar ve yalnızca açıkça katılmayı seçen hesapları gösteren haftalık/tüm zamanlar liderlik tablosu vardır. Yıldızlar ilk başarılı test, ertesi gün tekrar ve en az bir hafta sonraki tekrar ile 1–3 düzeyine yükselir. Yönetici rolü, mevcut kursları, dersleri, başvuru maddelerini ve kaynakları düzenleyebilir.

## Dağıtım

Yeni sunucu kurulumunu bir agent'a devretmek için `docs/new-server-agent-prompt.md` dosyasındaki hazır görev metnini kullan.

`Dockerfile` yalnızca Next.js uygulamasını paketler. PostgreSQL migration’larını ayrı bir dağıtım adımında çalıştır ve uygulamaya `DATABASE_URL`, `RUNNER_URL`, `RUNNER_TOKEN` ve HTTPS adresini belirten `PUBLIC_ORIGIN` ayarlarını ver. Docker soketini web uygulamasına bağlama. 

Çalıştırıcının ayrıntılı güvenlik ve ayrı makineye taşıma adımları `docs/runner-isolation.md` dosyasındadır. Önizleme, tek kullanıcılı bulut ortamındaki rootless Docker ve gVisor (`runsc`) ile doğrulandı. Bu ortamın VFS depolama sürücüsünde disk kullanımını azaltmak için Alpine konteynerine yalnızca resmî Rust 1.91.1 araç zinciri salt okunur bağlandı. Bu seçenek, hazır musl araç zincirinin mutlak yolunu `RUNNER_TOOLCHAIN_DIR` ile alır. Varsayılan yerel kurulum resmî Rust imajını kullanır. Herkese açık bir dağıtım için çalıştırıcıyı uygulama ve veritabanından ayrı, özel ağdaki bir işçi makinesinde çalıştır. İşçi ortamına sır dosyalarını veya uygulama disklerini bağlama. `RUNNER_RUNTIME` ile bu işçi için yapılandırılmış gVisor gibi ek bir izolasyon katmanı seç. İşçi bağlantısını özel ağ ve TLS ile koru. Reverse proxy doğrulanmış istemci IP başlığının üzerine yazıyorsa `TRUSTED_IP_HEADER` ayarını kullan. Süresi dolan oturum ve hız sınırı kayıtları için veritabanında düzenli temizlik çalıştır.

## Uygulama planı

1. **İlk kilometre taşı.** Türkçe gezinme, kullanıcı hesabı, öğrenme paneli, Rust Temelleri, sürüm bilgili kaynaklar, Monaco, izole Rust çalıştırma, otomatik kontroller ve kalıcı ilerleme tamamlandı.
2. **Temel müfredat.** Dilimler, veri modelleme, koleksiyonlar, hata yönetimi, generics, trait’ler, lifetimes, modüller, birim testleri, hata düzeltme alıştırmaları ve üç adımlı Todo CLI tamamlandı.
3. **Ekosistem dersleri.** Orta Seviye Rust ve Async, Axum, Actix Web, Rocket, Tauri ve Dioxus yolları eklendi. Diğer katalog frameworkleri için ayrıntılı kurslar henüz hazırlanmadı.
4. **Platform.** Başvuru, tekrar, proje adımları, temel başarımlar, haftalık hedef, isteğe bağlı liderlik ve mevcut içerikleri düzenleyen yönetim ekranı eklendi. Çok dosyalı framework projelerini tarayıcıda Cargo ile değerlendirme ve üretken AI sağlayıcısı henüz yoktur.

## Dokümantasyon araştırması

11 Aralık 2026 tarihinde Rust Book’un kurulum ve Cargo, değişkenler, fonksiyonlar, kontrol akışı, ownership ve borrowing bölümleri kontrol edildi. Ders kayıtları ilgili bölümü, doğrulama tarihini ve Rust 2024 edition bilgilerini içerir. Erişilen Rust Book, 1.98.0 ve sonraki Rust sürümlerini temel aldığını belirtiyor. Ders örnekleri ve kontroller Rust **1.91.1** ile de çalışacak temel API’leri kullanır.

- [Rust Documentation](https://doc.rust-lang.org/) · [The Rust Book](https://doc.rust-lang.org/book/) · [Rust Reference](https://doc.rust-lang.org/reference/)
- [Rust By Example](https://doc.rust-lang.org/rust-by-example/) · [Cargo Book](https://doc.rust-lang.org/cargo/) · [Rust Standard Library](https://doc.rust-lang.org/std/) · [Rustlings](https://github.com/rust-lang/rustlings)
- Katalogdaki [Tokio](https://tokio.rs/), [Axum](https://docs.rs/axum/latest/axum/), [Actix Web](https://actix.rs/), [Rocket](https://rocket.rs/), [Leptos](https://leptos.dev/), [Dioxus](https://dioxuslabs.com/), [SQLx](https://github.com/launchbadge/sqlx), [Diesel](https://diesel.rs/), [SeaORM](https://www.sea-ql.org/SeaORM/), [Bevy](https://bevy.org/), [Clap](https://docs.rs/clap/latest/clap/), [Ratatui](https://ratatui.rs/), [Serde](https://serde.rs/) ve [Reqwest](https://docs.rs/reqwest/latest/reqwest/) bağlantıları aynı tarihte kontrol edildi. Bu katalog resmî kaynakları listeler. Her kursun API ve sürüm uyumluluğu ilgili kurs hazırlanırken doğrulanır.

İlk altı dersteki üçer kontrolün ardından 16 yeni ders ve proje adımı eklendi. Yeni içerik Rust Book’un 3–12. bölümlerindeki ilgili sayfalar ve Todo CLI için kararlı Rust standart kütüphanesi belgeleriyle karşılaştırıldı. Her ders kendi kaynak bağlantısını ve doğrulama tarihini taşır.

Yeni örneklerin, başlangıç kodlarının ve referans çözümlerin tamamını çalışan Rust servisiyle denetlemek için `node --env-file=.env scripts/check-fundamentals.mjs` komutunu çalıştır.

Bir ders güncellenirken kaynak bölümü yeniden kontrol edilir, doğrulama tarihi güncellenir ve örnekler hedef Rust sürümünde çalıştırılır.

## Orta seviye ve Axum eğitim yolları

Rust Temelleri’nin ardından **Orta Seviye Rust ve Async** altı ders içerir. **Axum ile Todo API** giriş, orta ve ileri seviyede dört derslik üç modül ve indirilebilir Cargo projesi içerir. Dersler sabit sürüm belgeleriyle birlikte veritabanına yüklenir. İlerleme her öğrenme yolu için ayrı görünür.

Tokio ve Axum alıştırmaları için işçinin kullanacağı **aynı Rust sürümü ve hedefiyle** sabit bağımlılık paketini güvenilir bir derleme ortamında hazırla.

```sh
runner/prepare-course-deps.sh /mutlak/yol/academy-course-libs
```

Çalıştırıcıya `RUNNER_COURSE_LIBS_DIR=/mutlak/yol/academy-course-libs` ver ve hizmeti yeniden başlat. Çalıştırıcı bu dizini salt okunur bağlar. Öğrenci kodu ağ erişimi kapalı olarak çalışır ve alıştırma çalıştırırken Cargo bağımlılık indirmez. Ders kodu yalnızca dersin veritabanında tanımlı çalışma ortamını kullanır. Derleyici hedefi ile paket hedefi aynı olmalıdır. Standart kütüphane derslerinde bu ayar gerekmez.

Yeni derslerin örneklerini ve çözümlerini `node --env-file=.env scripts/check-fundamentals.mjs --next` komutuyla doğrula. Yerel Axum projesi `projects/todo-api/` dizinindedir. Derslerdeki ZIP, kaynak kodu, kilit dosyasını ve Türkçe çalıştırma kılavuzunu içerir. HTTP ve PostgreSQL kalıcılık testlerinin komutları proje README’sindedir.

## Actix Web ve Rocket örnek projeleri

**Actix Web ile Otel Rezervasyonu** ve **Rocket ile Kütüphane Ödünç Sistemi**, Dersler sayfasında giriş, orta ve ileri seviyeli ayrı öğrenme yollarıdır. Tarayıcı alıştırmaları standart Rust ile, ağ erişimi kapalı olarak iş kurallarını sınar. Derslerdeki indirilebilir Cargo projeleri gerçek HTTP sunucusunu ve framework entegrasyon testlerini içerir.

- Actix Web projesi `projects/actix-hotel/` dizininde.
- Rocket projesi `projects/rocket-library/` dizininde.
- Her projenin yerel çalıştırma ve test komutları kendi README dosyasındadır.
- Yeni tarayıcı alıştırmalarını `node --env-file=.env scripts/check-fundamentals.mjs --frameworks` ile denetle.

## Tauri ve Dioxus öğreticileri

Tauri v2 ve Dioxus 0.7.10 yolları giriş, orta ve ileri modüllerinde 12’şer ders içerir. Her ders, konuya özgü yerel framework kodunu ve kurulum notlarını veritabanından gösterir. Tarayıcı editörü, aynı fikrin standart Rust alıştırmasını ağ erişimi kapalı çalıştırıcıda doğrular. Framework örneklerini derlemek için ilgili dersin yerel ortamını kullan.

Yeni dersleri ekleyen şema değişikliğini `npx prisma migrate deploy` ile uygula, Prisma istemcisini yeniden üret ve `npm run seed` çalıştır. Tarayıcı alıştırmalarının örneklerini, başlangıç kodlarını ve referans çözümlerini `node --env-file=.env scripts/check-fundamentals.mjs --ui` ile denetle.


## Go Academy

`/go` giriş sayfası, `/go/dersler` öğrenme yolları ve `/go/oyun-alani` serbest editördür. Go kodu uygulama sunucusunda çalışmaz; API, kodu resmî Go Playground hizmetine gönderir. Bu yüzden özel veri veya anahtar yazılmamalıdır. Testler sunucuda eklenir ve sonuçlar sunucuda değerlendirilir. Go Playground dış hizmetine erişilemezse çalıştırma geçici olarak kullanılamaz. Framework örnekleri yerel `go.mod` projesi gerektirir; tarayıcıdaki alıştırmalar standart Go ile iş kurallarını uygular. Derslerin kaynak sürümleri ve son doğrulama tarihleri her dersin altında kayıtlıdır.

Go içeriği `prisma/go-course.mjs` ve `prisma/go-frameworks.mjs` dosyalarında tutulur, `npm run seed` ile PostgreSQL'e aktarılır. Şema değişikliği `npx prisma migrate deploy` ile uygulanır.

Ana sayfadaki akademi vitrini, veritabanında etkin dili bulunan ve `components/academy-showcase.tsx` içinde tanımlı akademileri gösterir. Yeni akademi açıldığında Türkçe tanıtım metni ve çalışır kod örneği aynı yapılandırmaya eklenir; oklar, sekmeler ve görünürken otomatik geçiş yeni slaytı da kapsar.


## Genişletilen dil müfredatı

Rust orta seviye yolu akıllı pointer ve thread konularıyla 12 derse çıktı. Yeni **İleri Seviye Rust** yolu dokuz derste trait objects, makrolar, `Pin`, `unsafe`, FFI, performans ve hata mimarisini uygular. Bu dersler `prisma/rust-gap.mjs` içinden veritabanına yüklenir; örnek, başlangıç kodu ve referans çözümler `node --env-file=.env scripts/check-fundamentals.mjs --gap` ile doğrulanır.

Go Temelleri 21, Orta Seviye Go 14 ve yeni İleri Seviye Go 7 ders içerir. `defer`, `panic/recover`, type switch, embedding, `io.Reader`/`Writer`, dosya I/O, gerçek `net/http` handler testi, HTTP client ve eşzamanlılık konuları `prisma/go-gap.mjs` içinden yüklenir. Go çözümlerinin saklı vakalarını `node --use-env-proxy scripts/check-go-curriculum.mjs --all` ile resmî Go Playground üzerinden doğrula; proxy gerekmeyen ortamda `node scripts/check-go-curriculum.mjs --all` kullan.

`projects/go-notes/` standart kütüphaneyle çalışan çok dosyalı Go CLI örneğidir. Kaynak ZIP’i proje sayfasından indirilebilir. Yerelde `go test ./...` ve `go test -race ./...` ile sınanır. Bu ortamda Go araç zinciri kurulu olmadığından proje akışı resmî Go Playground’da çok dosyalı kaynak olarak çalıştırıldı; yerel test paketi burada yürütülmedi.

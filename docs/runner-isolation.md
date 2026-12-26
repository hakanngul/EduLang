# Kod çalıştırıcısı güvenlik ve dağıtım notları

## Çevrimiçi sağlayıcılar (Docker'sız yol)

`lib/executor.ts` dil başına sağlayıcı seçer. Karar her zaman sunucuda verilir: gizli testler ve beklenen değerler istemciye gitmez, sağlayıcıya yalnızca birleştirilmiş kaynak kod gönderilir.

| Dil | Varsayılan | Docker çalıştırıcısı gerekir mi? |
| --- | --- | --- |
| Rust (Axum hariç tüm dersler, Kodu Onar) | Rust Playground `play.rust-lang.org/execute` (stable, 2024 edition, debug, toplam 10 sn) | Hayır. `EXECUTOR_RUST=runner` ile dönülebilir |
| Rust, `profile: async` (Axum dersleri) | Yok: Playground'da `axum` crate'i yok (canlı denendi) | Evet |
| Python | Wandbox `wandbox.org/api/compile.json` (CPython 3.14.x, otomatik seçilir) | Hayır. `EXECUTOR_PYTHON=runner` ile dönülebilir |
| Go | Resmî Go Playground (önceden beri) | Hayır |
| Dart | Yok: DartPad derlemeyi tarayıcıda çalıştırır, sunucuya sonuç vermez | Evet |
| Test Otomasyonu (TypeScript) | Tarayıcı içi, sonucu istemci bildirir (önceden beri) | Hayır |

Doğrulanmayan noktalar: Rust Playground ve Wandbox için yayımlanmış bir hız sınırı veya kullanım şartı bulunamadı; uygulamadaki kullanıcı başına dakikalık sınır ve `RunnerLease` yükü azaltır ama sağlayıcı tarafı garanti vermez. Wandbox tek çalıştırmada ölçümde 4–8 sn sürdü ve sonsuz döngüde 60 sn sonra 504 döndü; uygulama 18 sn'de keser. Playground'un `stable` kanalı yükselirse derleyici mesajları değişebilir. Kod üçüncü taraflara gittiği için öğrencilerin gizli anahtar yazmaması gerekir. Piston'un herkese açık API'si 15 Şubat 2026'dan beri yetkilendirme istiyor, bu yüzden kullanılmadı.

Docker çalıştırıcısı (`runner/server.mjs`) silinmedi: Dart ve Axum dersleri onsuz çalışmaz, ayrıca çevrimiçi hizmetler kullanılamazsa geri dönüş yoludur.

## Mevcut sınır (Docker çalıştırıcısı)

Rust kodu Next.js sürecinde çalışmaz. Ayrı HTTP servisinin başlattığı geçici, ağ erişimi kapalı Docker container'ında derlenir ve çalışır. Container salt okunur kök dosya sistemi, yetkisiz kullanıcı, tüm Linux yeteneklerini düşürme, `no-new-privileges`, özel IPC/UTS/cgroup ad alanları, CPU, bellek, süreç, süre, dosya ve çıktı sınırları kullanır. Docker'ın varsayılan seccomp politikası uygulanır. Bu izolasyon tek başına bir güvenlik garantisi değildir; servis Docker daemon'ına erişebildiği için üretimde uygulamadan ve veritabanından ayrı bir makinede çalıştırılmalıdır.

Go dersleri ve Kodu Onar görevleri şu anda resmî Go Playground hizmetini kullanır. Kod ve sunucuda eklenen testler bu dış hizmete gider. Kullanıcıların editöre gizli anahtar veya özel veri yazmaması gerekir. Yerel Go sandbox'ı devreye alınmadan hizmetin kendi Go çalıştırıcısı varmış gibi sunulmamalıdır.

## Dart profili

`profile: "dart"` istekleri `RUNNER_DART_IMAGE` (varsayılan `dart:stable`) imajında çalışır. Docker sınırları Rust/Python profiliyle aynıdır (ağ kapalı, salt okunur kök, yetkisiz kullanıcı, yetenekler düşürülmüş, bellek/süreç/dosya sınırları, geçici `/tmp`). `HOME=/tmp` verilir; kod `dart run main.dart` ile 12 saniye zaman aşımıyla çalışır (ilk çalıştırma JIT derlemesi içerir); süre aşımı `124` koduyla biter. İmaj `--pull=never` ile çalıştığı için önceden çekilmelidir (`docker pull dart:stable`). Üretimde Dart dersleri, çalıştırıcı bu profille yeniden dağıtılıp doğrulanmadan canlıya açılmaz.

## Python profili

Aynı servis `profile: "python"` ile gelen istekleri `RUNNER_PYTHON_IMAGE` (varsayılan `python:3.14-slim`) imajında çalıştırır. Docker sınırları Rust profiliyle aynıdır: ağ kapalı, salt okunur kök dosya sistemi, yetkisiz kullanıcı, tüm yetenekler düşürülmüş, bellek/süreç/dosya sınırları, geçici `/tmp`. Kod `python -I -B main.py` ile 5 saniye zaman aşımıyla çalışır; süre aşımı `124` koduyla biter. Rust toolchain ve ders kitaplıkları bu profile bağlanmaz. İmaj `--pull=never` ile çalıştığı için çalıştırıcı makinede önceden çekilmelidir (`docker pull python:3.14-slim`). Üretimde Python dersleri, çalıştırıcı bu profille yeniden dağıtılıp doğrulanmadan canlıya açılmaz.

## Ayrı makineye taşıma

1. Yalnız çalıştırıcı için bir makine sağla. PostgreSQL ve Next.js bu makineye kurulmaz. Makineye yalnız gereken Rust toolchain, ders kitaplıkları ve sandbox imajı yüklenir. Docker daemon erişimi yalnız çalıştırıcı kullanıcısına verilir; başka iş yükü barındırılmaz.
2. Servise sadece `RUNNER_TOKEN`, `RUNNER_TOOLCHAIN_DIR`, `RUNNER_COURSE_LIBS_DIR`, `RUNNER_IMAGE`, `RUNNER_PYTHON_IMAGE`, `RUNNER_RUNTIME`, `RUNNER_HOST` ve `RUNNER_PORT` ver. `scripts/start-runner.mjs` başka uygulama değişkenlerini child sürece geçirmez. Token en az 24 karakter olmalı ve gizli yönetim sisteminden sağlanmalıdır. Veritabanı bağlantısı ve uygulama oturum anahtarları bu makinede bulunmamalıdır.
3. Servisi özel ağda tut. Reverse proxy veya servis mesh ile TLS sonlandır, yalnız uygulama sunucusunun adresine erişim aç. Uygulamada `RUNNER_URL=https://...` kullan; uzak HTTP bağlantısı kod tarafından reddedilir. Bearer token'ı URL veya log içine koyma. Makineye doğrudan genel internetten erişim açma.
4. gVisor gibi ek izolasyon kurulu ve doğrulanmışsa `RUNNER_RUNTIME=runsc` ayarla. Üretimde bu gerekliliği zorunlu kılmak için `RUNNER_REQUIRE_HARDENED_RUNTIME=1` kullan. Runtime mevcut değilse servis açılmaz; önce sandbox testlerini çalıştır.
5. Rust toolchain, sandbox imajı, işletim sistemi ve Docker sürümlerini düzenli güncelle. İmaj sürümünü sabitle ve her güncellemeden sonra örnek kod, sonsuz döngü, bellek ve çıktı sınırı testlerini çalıştır.

Bu projeye bağlı ikinci makine henüz tanımlı değildir; yukarıdaki dağıtım adımları altyapı sağlandığında tamamlanabilir. Mevcut Cloud önizlemesi aynı makinedeki çalıştırıcıyı kullanır.

## Kota, kayıt ve uyarı

Next.js tarafı kullanıcı/IP başına dakikalık istek sınırı uygular. `RunnerLease` tablosu aynı kimliğin eşzamanlı ikinci derlemesini 4,5 saniyeye kadar bekletir. Rust servisi aynı anda en fazla 3 iş çalıştırır, 6 işi en fazla 5 saniye bekletir. Program ve derleyici çıktısı 32 KiB ile sınırlıdır. Test kararları sunucuda verilir.

Çalıştırıcı yalnız iş süresi ve sonuç nedenini yapılandırılmış loga yazar; kod ve token loglanmaz. Yetkili `GET /health` çağrısı etkin ve bekleyen işlerle sayaçları döndürür. `node --env-file=.env scripts/check-runner-health.mjs` 6 bekleyen iş veya 10 süre/çıktı sınırı olayı için başarısız çıkar. Üretimde bunu periyodik izleyiciye bağla ve eşikleri trafik hacmine göre ayarla. Sağlık uç noktasını da yalnız özel ağda tut.

`TRUSTED_IP_HEADER` ancak güvenilir reverse proxy gelen başlığı silip gerçek istemci IP'siyle yeniden yazıyorsa ayarlanmalıdır. Aksi halde misafirler ortak bir kota kullanır; başlık doğrudan istemciden güvenilir kabul edilmemelidir.

`npm run cleanup:runtime` süresi geçmiş lease, hız sınırı ve oturum kayıtlarını temizler. Üretimde bunu periyodik iş olarak çalıştır.

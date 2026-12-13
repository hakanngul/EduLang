# Yeni sunucu kurulum agent promptu

Aşağıdaki metni yeni sunucuya erişimi olan kodlama agent'ına ver. Köşeli parantezleri gerçek ortam bilgileriyle doldur; parola ve token değerlerini prompta yazma, sunucunun gizli değer yönetimini kullan.

---

EduLang uygulamasını `https://github.com/hakanngul/EduLang.git` reposundan **[sunucu / sağlayıcı]** ortamına **[alan adı]** adresinde kur ve çalışan bir üretim dağıtımı olarak doğrula. Uygulama Türkçe Rust ve Go öğrenme platformudur. Mevcut kullanıcı verisi varsa korunması zorunludur.

Önce `README.md`, `.env.example`, `docs/runner-isolation.md`, `Dockerfile`, `compose.yaml`, Prisma migration'ları ve ilgili npm komutlarını oku. Reponun geçerli `main` commit'ini ve çalışma ağacını kaydet. Sunucunun işletim sistemi, disk alanı, Docker/Compose sürümü, erişilebilir portları, TLS yöntemi ve mevcut PostgreSQL verisi olup olmadığını incele. Eksik olan **alan adı, sunucu erişimi, gizli değer kaynağı veya mevcut verinin taşınıp taşınmayacağı** gibi bilgiler için yalnızca gerekli soruları sor. Bunlar netleşirken bağımsız kurulum hazırlığına devam et.

## Kurulum sırası

1. Mevcut kurulum veya veri varsa önce yedek al ve geri yüklemeyi test et. Veritabanı hacmini silme, yeniden oluşturma veya üzerine yazma. Boş kurulum ile veri taşıma senaryosunu açıkça ayırt et.
2. PostgreSQL'i kalıcı depolama ve düzenli yedeklemeyle kur. Güçlü, yeni sırları sunucunun secret yönetiminde tut. `.env` içeriğini, `DATABASE_URL` parolasını ve `RUNNER_TOKEN` değerini Git'e, loga veya yanıta yazma.
3. Next.js uygulamasını `Dockerfile` üzerinden derle ve çalıştır. Veritabanı için `npx prisma migrate deploy` uygula; `npm run seed` komutunun mevcut ilerlemeyi koruyan upsert davranışını doğrula. Üretim ortamında `npm run dev` kullanma.
4. Rust çalıştırıcısını tercihen uygulama ve veritabanından **ayrı bir makinede** kur. Ayrı makine yoksa bunu tamamlanmamış güvenlik adımı olarak raporla; aynı makinede geçici kurulum yapılıyorsa riskini belirt. `docs/runner-isolation.md` içindeki ağ, TLS, gizli değer, sandbox ve gVisor talimatlarını uygula. `RUNNER_URL` uzak sunucuyu gösteriyorsa HTTPS kullan; çalıştırıcının genel internete doğrudan açılmasına izin verme. gVisor kurulu ve doğrulanmışsa `RUNNER_RUNTIME=runsc` ile çalıştır ve `RUNNER_REQUIRE_HARDENED_RUNTIME=1` ayarla. Docker soketini Next.js container'ına bağlama.
5. Go kodunun şu anda **resmî Go Playground hizmetine gönderildiğini** koru ve bunu kullanıcıya açık tut. Yerel Go sandbox'ı kurulduğunu iddia etme. Dış hizmete erişim ve gizlilik uyarısını doğrula.
6. Alan adında HTTPS ve reverse proxy yapılandır. `PUBLIC_ORIGIN` gerçek HTTPS kökeni olsun. `TRUSTED_IP_HEADER` değerini yalnızca proxy gelen başlığı silip gerçek IP ile yeniden yazıyorsa ayarla. Uygulama, veritabanı ve çalıştırıcı arasında yalnız gerekli portları aç.
7. `npm run check:runner` sağlık denetimini ve `npm run cleanup:runtime` temizliğini periyodik işlere bağla. Çalıştırıcı hata ve süre aşımı kayıtları için uyarı oluştur. PostgreSQL yedeği ve geri yükleme talimatını belgeleyip test et.

## Kabul kontrolleri

- Ana sayfa, Rust ve Go dersleri, kayıt/giriş, oyunlar ve ilerleme sayfası alan adında doğru görünüyor; CSS ve Monaco varlıkları yükleniyor.
- Yeni bir test hesabıyla Rust kodu gerçekten derlenip çalışıyor; yanlış kodun tanısı ve doğru kodun test sonucu geliyor. Sonsuz döngü süre sınırında duruyor; ağ erişimi ve salt okunur dosya sistemi sınırları çalışıyor.
- Go kodu ve Go “Kodu Onar” testi resmî Go Playground üzerinden çalışıyor; dış hizmete erişilemiyorsa anlaşılır Türkçe hata gösteriliyor.
- XP aynı görevde tekrar çoğalmıyor; oturum ve ilerleme sayfa yenilemesinden sonra kalıyor. Yönetici rotaları yetkisiz kullanıcıya kapalı.
- `npm run typecheck`, `npm run build` ve uygun test veritabanında `npm test` geçiyor. Testleri canlı kullanıcı verisine zarar verecek şekilde çalıştırma.
- Dağıtımın commit SHA'sını, sağlık durumunu, yedekleme konumunu (sır içermeden), uygulanan güvenlik ayarlarını ve kalan riskleri raporla. Yapılamayan kontrolü “geçti” diye işaretleme.

Mevcut veriyi silmek, DNS'i değiştirmek veya herkese açık yayına almak gibi geri dönüşü zor işlemlerde önce somut planı ve etkilenecek kaynakları göster; gerekli yetkiyi al. Kurulumu mümkün olan son güvenli adıma kadar hazırla.

---

Bu belge otomatik dağıtım betiği değildir; yeni ortamı inceleyecek agent için görev tanımıdır. Sunucu bilgileri ve erişim sağlandığında agent, gerçek komutları ve yapılandırmayı ortama göre belirlemelidir.

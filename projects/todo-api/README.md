# Axum ile Todo API

Rust 2024 ile yazılmış örnek çözüm. Cargo.lock doğrudan ve geçişli bağımlılıkları sabitler. Rust 1.91.1, Axum 0.8.7, Tokio 1.48.0 ve PostgreSQL 17 ile doğrulandı.

## 1. Bellek deposuyla başla

```sh
cargo run --locked
```

Uygulama varsayılan olarak `127.0.0.1:3030` adresini dinler. Aşağıdaki komutları ayrı bir terminalde çalıştır.

```sh
curl -i http://127.0.0.1:3030/gorevler
curl -i -X POST -H 'Content-Type: application/json' \
  --data '{"baslik":"Rust çalış"}' http://127.0.0.1:3030/gorevler
curl -i -X PATCH http://127.0.0.1:3030/gorevler/1/tamamla
curl -i http://127.0.0.1:3030/gorevler
```

POST için beklenen durum 201, listeleme ve tamamlama için 200’dür. Boş başlık 400, bulunamayan görev 404 döndürür. Tamamlanmış bir göreve PATCH’i yeniden göndermek görevi tamamlanmış bırakır. Bellek deposu süreç durduğunda boşalır.

## 2. Entegrasyon testini çalıştır

```sh
cargo test --locked --test http
```

`tests/http.rs` içindeki test, kütüphanenin genel `uygulama` fonksiyonuyla router kurar. HTTP isteklerini `oneshot` ile doğrudan router’a verir ve yanıt sözleşmesini kontrol eder.

## 3. PostgreSQL’e geç

Yerel bir PostgreSQL sunucusunda bu proje ve testler için ayrı veritabanları oluştur. Bağlantı adreslerini aşağıdaki komutlarda kendi yerel değerlerinle değiştir. Proje, eğitim amacıyla yerel PostgreSQL’e `NoTls` ile bağlanır.

```sh
DATABASE_URL='postgresql://kullanici:parola@127.0.0.1:5432/todo' cargo run --locked
TODO_TEST_DATABASE_URL='postgresql://kullanici:parola@127.0.0.1:5432/todo_test' \
  cargo test --locked --test http -- --include-ignored
```

İlk bağlantıda `schema.sql` çalışır. Test ayrı test veritabanına bir görev ekler, görevi tamamlar, yeni bağlantı açar ve tamamlanmış kaydı yeniden okur. Test görevleri test veritabanında kalır.

## Proje görevi

Kodu okumadan önce üç rotayı bellek deposuyla kurmayı dene. Sonra HTTP testindeki boş başlık, eksik görev ve görev tamamlama durumlarını karşıla. Son adımda PostgreSQL deposunu aynı API sözleşmesine bağla. Bitirdiğinde istek ayrıştırma, iş mantığı ve depolamanın nerede gerçekleştiğini kendi sözlerinle açıkla.

## Axum seviyelerine göre proje çalışması

### Giriş

`src/lib.rs` içindeki Router’ı incele. Geçerli görev, boş başlık ve bozuk JSON için üç ayrı istek gönder. Bozuk JSON’un da `{"hata":"..."}` biçiminde yanıtlandığını ve durumu koruduğunu doğrula. Sonra tarayıcıdaki **Path ve Query Extractor’ları** dersinde görev id’si ve filtreyi ayrı ayrı oku.

### Orta

`GET /gorevler?limit=1&ofset=1` ile ikinci görevi iste. Limit 1–100 ve ofset 0–10.000 aralığındadır. Bellek ile PostgreSQL listeleri aynı sırayı kullanır. PostgreSQL’de PATCH bir transaction içinde görev durumunu günceller ve `academy_todo_olay` tablosuna kayıt ekler. Tamamlamayı iki kez gönder ve bir görev için tek olay üretildiğini entegrasyon testiyle doğrula.

Bu proje şemayı açılışta `CREATE TABLE IF NOT EXISTS` ile hazırlar ve işlemleri tek bir async kilitle korunan PostgreSQL bağlantısı üzerinden yürütür. Bir sonraki uygulama çalışması olarak şemayı sürümlü migration’lara ayırabilir ve bağlantı havuzunu ekleyebilirsin.

### İleri

`GET /canli` işlemin yanıt verdiğini gösterir. POST gövdesi 32 KiB’ı aşınca 413 döner. Tarayıcı laboratuvarları korunan rotanın middleware’ini, ayrı hazırlık kontrolünü ve gerçek SSE yanıtını ağ açmadan uygular.

Bitirme çalışmasında önce korunan rota ve sahibe göre sorgu filtresi ekle. Ardından hazırlık durumunu kapanış sinyalinin alındığı anda kapat. Son olarak tamamlanma olayını bir kanala yayınla ve SSE çıktısını bu kanaldan besle. İlerlemeyi doğrulamak için yetkisiz istek, kapanış sırasında 503 ve iki olayın sıralı teslimi için ayrı testler yaz.

# Actix Web ile Otel Rezervasyonu

İki örnek odayla çalışan bir HTTP API. Girişte rotaları ve doğrulamayı, ortada müsaitlik ve iptali, ileride worker’lar arası paylaşılan durumu öğrenirsin. Rust Academy editöründeki alıştırmalar iş kurallarını standart Rust ile sınar. Bu Cargo projesi gerçek Actix Web uygulamasını ve HTTP testlerini içerir.

## Çalıştırma

Rust 1.91.1 ve Cargo ile proje dizininde çalıştır.

```sh
cargo run --locked
```

Sunucu varsayılan olarak `127.0.0.1:8091` adresinde dinler. `OTEL_ADRES` ortam değişkeniyle yerel adresi değiştirebilirsin. Proje örnek veri ve süreç belleği kullanır. Her başlatmada iki boş oda bulunur ve süreç durduğunda rezervasyonlar silinir.

## Giriş · İlk rezervasyon

`src/main.rs` dosyasındaki `HttpServer` ve `src/lib.rs` içindeki `rotalar` işlevini incele. Sonra sağlık durumunu, oda listesini ve bir rezervasyon isteğini dene.

```sh
curl -i http://127.0.0.1:8091/saglik
curl -i http://127.0.0.1:8091/odalar
curl -i -X POST http://127.0.0.1:8091/rezervasyonlar \
  -H 'Content-Type: application/json' \
  --data '{"oda_id":101,"misafir":"Ada Örnek","giris":"2027-07-01","cikis":"2027-07-04"}'
```

İlk rezervasyon `201 Created` döndürür. `Location` başlığı yeni kaydın yolunu gösterir. Misafir adı, tarih ve oda kimliği için geçerli ve geçersiz örnekler dene. Geçersiz tarih veya JSON için 400, bilinmeyen oda için 404 beklenir.

## Orta · Müsaitlik ve iptal

```sh
curl -i 'http://127.0.0.1:8091/odalar?giris=2027-07-02&cikis=2027-07-04'
curl -i http://127.0.0.1:8091/rezervasyonlar/1
curl -i -X DELETE http://127.0.0.1:8091/rezervasyonlar/1
```

`src/hotel.rs` dosyasındaki tarih kurallarını ve `[giriş, çıkış)` karşılaştırmasını incele. İlk rezervasyonu iptal etmeden önce aynı gövdeyle yeniden POST gönderirsen 409 alırsın. Çıkış günü yeni bir rezervasyon başlatabilirsin. İptal 204 üretir ve odayı yeniden açar. İptali tekrarlamak aynı durumu korur. İptal edilmiş kaydı GET ile okumaya devam edebilirsin.

## İleri · Son oda yarışı ve test

```sh
cargo test --locked
```

HTTP testleri rota, ayrıştırma, yanıt gövdesi, durum kodu ve `Location` başlığını port açmadan test eder. Eşzamanlılık testi iki iş parçacığını aynı anda başlatır. Paylaşılan `Mutex<Otel>` altında kontrol ve yazmanın tek adım olduğunu, yalnızca bir rezervasyonun gerçekleştiğini doğrular.

`web::Data<Mutex<Otel>>` fabrikadan önce oluşturulur. Worker’lar bunu klonlayarak aynı envanteri paylaşır. Kilit yalnızca kısa bellek işlemlerinde tutulur. Birden fazla süreçte aynı kuralı uygulamak için kalıcı veritabanında çakışmayı engelleyen transaction veya kısıt gerekir.

## Resmî dokümantasyon

- [Actix Web 4.11.0 API belgeleri](https://docs.rs/actix-web/4.11.0/actix_web/)
- [Actix Web extractor’ları](https://actix.rs/docs/extractors/)
- [Actix Web HTTP testleri](https://actix.rs/docs/testing/)

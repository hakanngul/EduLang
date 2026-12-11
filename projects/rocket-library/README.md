# Rocket ile Kütüphane Ödünç Sistemi

Rust 1.91.1 ve Rocket 0.5.1 ile yazılan eğitim projesi. Katalogda üç kitap ve toplam dört adet fiziksel kopya var. Ödünç kayıtları uygulama belleğinde tutulur.

```sh
cargo run --locked
cargo test --locked
```

Rocket varsayılan olarak `http://127.0.0.1:8000` adresini kullanır. Örnekleri boş bir sunucuda sırayla çalıştırabilirsin.

## Giriş · Katalog ve rotalar

`GET /kitaplar` kataloğu döndürür. `GET /kitaplar/1` tek kitabı getirir. `GET /kitaplar?musait=true` boş kopyası olan kitapları seçer. Rota makrolarını `src/lib.rs` içindeki `mount` çağrısıyla birlikte incele.

```sh
curl -i 'http://127.0.0.1:8000/kitaplar?musait=true'
```

## Orta · Paylaşılan durum ve ödünç akışı

1. Tek kopyası olan 2 numaralı kitabı 7 numaralı üyeye ver. Sonuç `201 Created` ve `Location: /oduncler/1` olur.
2. Aynı kitabı 8 numaralı üyeye vermeyi dene. Yanıt `409 Conflict` ve `kopya_yok` kodudur.
3. İade et. Yanıt `204 No Content` olur. 8 numaralı üye artık kitabı alabilir.

```sh
curl -i -H 'Content-Type: application/json' -H 'X-Uye-Id: 7' \
  --data '{"kitap_id":2}' http://127.0.0.1:8000/oduncler
curl -i -H 'Content-Type: application/json' -H 'X-Uye-Id: 8' \
  --data '{"kitap_id":2}' http://127.0.0.1:8000/oduncler
curl -i -X DELETE -H 'X-Uye-Id: 7' http://127.0.0.1:8000/oduncler/1
```

Aynı üye aynı kitaptan ikinci bir kopya istediğinde boş kopya olsa bile `409` ve `zaten_oduncte` döner. Aktif bir ödüncü aynı `Location` adresinden GET ile okuyabilirsin.

## İleri · Request guard ve yarış durumu

`Uye` guard’ı, eğitim amaçlı `X-Uye-Id` başlığında tek bir pozitif tamsayı arar. Eksik veya yanlış başlıkta `400` oluşturulur. Başlığı gönderen taraf değeri seçebilir. Gerçek bir serviste kullanıcı numarası, sunucu tarafında doğrulanan bir oturum veya erişim belirtecinden gelmelidir.

`State<Mutex<Kutuphane>>` aynı sürecin istekleri arasında bir kütüphane durumu paylaşır. Çakışma kontrolü ve ödünç oluşturma tek kilit altında yapılır. Bu nedenle son kopyayı iki ayrı iş parçacığı aynı anda alamaz. Birden fazla sunucu süreci veya yeniden başlatma sonrası kalıcılık için veritabanında işlem ve benzersizlik kuralları gerekir.

`tests/http.rs`, ağ bağlantısı açmadan Rocket’ın yerel test istemcisiyle HTTP davranışını doğrular. `son_kopyayi_yalniz_bir_uye_alir` testi iki iş parçacığını bir bariyerde buluşturur ve son kopyanın bir üyeye verildiğini sınar.

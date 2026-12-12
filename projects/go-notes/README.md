# Go Not Defteri CLI

Bu proje Go Temelleri derslerinden sonra gerçek dosya kalıcılığı, komut ayrıştırma ve birim testlerini birlikte uygular. Standart kütüphane dışında bağımlılığı yoktur.

```sh
go run . ekle "Go öğren"
go run . ekle "Test yaz"
go run . listele
go run . sil 1
go test ./...
go test -race ./...
```

Varsayılan kayıt dosyası `notes.json` olur. Başka yol kullanmak için `GO_NOTES_FILE=/mutlak/yol/notlar.json` ayarla. Kayıtlar JSON olarak yazılır. Yazma önce aynı dizindeki geçici dosyaya yapılır, ardından dosya yeniden adlandırılır. Bu düzen tek işlemde yapılan değişikliği korur; birden fazla CLI süreci aynı dosyayı eşzamanlı yazarsa ayrıca dosya kilidi veya veritabanı gerekir. `notes.json` kişisel veri içerebileceği için sürüm kontrolüne ekleme.

Öğrenme adımları: 1) `run` ile komutları ayrıştır; 2) `Store.List` ve `Store.Add` ile oku/yaz; 3) `Store.Remove` ve hata yollarını test et; 4) `go test -race` çalıştır ve testlerde geçici dizin kullan. İlgili belgeler: [os](https://pkg.go.dev/os), [encoding/json](https://pkg.go.dev/encoding/json), [testing](https://pkg.go.dev/testing).

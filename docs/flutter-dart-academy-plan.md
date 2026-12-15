# Flutter + Dart Academy · Araştırma ve Plan

**Durum:** Yalnız araştırma/plan, kod yok. 15.12.2026'da hazırlandı. Doğrulanan bilgiler kaynağıyla yazıldı; doğrulanamayanlar **[DOĞRULANMADI]** etiketli. Efor tahminleri tahmindir, ölçüm değildir.

## Özet (karar için)

1. **Dart dili Academy'si bugün yapılabilir.** Rust çalıştırıcısı ve Go test mantığı (marker satırlı `main()` çıktısı) aynen uyarlanır. Tek dosyalı `Lesson` modeli yeter.
2. **Flutter UI önizlemesi tarayıcıda gerçekçi, ama sadece DartPad iframe'i ile.** Yeni DartPad (Dart 3.14, beta) analiz ve derlemeyi tarayıcıda WebAssembly ile yapıyor, `embed=true&mode=flutter` ile gömülüyor. Bunu kendi sayfamıza kütüphane olarak alamayız (`dartpad_editor` "private workspace package, pub.dev'de yayınlı değil"). Yani önizleme var, **otomatik değerlendirme yok** (iframe'den sonuç alma API'si doğrulanmadı).
3. **Flutter dersleri için değerlendirme = sunucuda `flutter test` (widget test).** Headless çalışır, tarayıcı gerekmez, UI'yi `find`/`pumpWidget` ile doğrular. Ağır imaj ve çok dosyalı model gerektirir; Test Otomasyonu Academy ile aynı altyapı ihtiyacı.
4. **Öneri:** Faz 1 Dart (runner + DartPad playground), Faz 2 Flutter (DartPad önizleme + statik/quiz + çok dosyalı model), Faz 3 Flutter widget-test grading.

## Doğrulanan güncel durum

| Konu | Bilgi | Kaynak |
| --- | --- | --- |
| Dart kararlı | **3.14**, 11.11.2026 | [Dart blog](https://dart.dev/blog), [Announcing Dart 3.14](https://dart.dev/blog/announcing-dart-3-14) |
| Flutter eşleşmesi | Dart 3.14 ↔ **Flutter 3.50**, 11.11.2026 | [What's new in Flutter 3.50](https://flutter.dev/blog/whats-new-in-flutter-3-50) |
| Dil | Primary constructors 3.13'te stable (`class Point(final int x, final int y);`) | [Dart 3.13](https://dart.dev/blog/announcing-dart-3-13) |
| Flutter web | Chrome/Edge 137+ varsayılan Wasm; Safari 26.2+ / Firefox 147+ `wasmAllowList` ile opt-in; `dart:html`/`package:js` deprecated, `dart:js_interop` + `package:web` | Flutter 3.50 ve Dart 3.14 yazıları |
| Material/Cupertino | 3.47'de ayrı paketlere ayrılma haberi var, ayrıntı doğrulanmadı | arama özeti, [3.47 notları](https://docs.flutter.dev/release/release-notes/release-notes-3.47.0) **[DOĞRULANMADI]** |
| Yeni DartPad | Beta; `package:dartpad`; analiz/derleme tarayıcıda WebAssembly + Web Worker; LSP; pub.dev'den paket; çok dosya | Dart 3.14 yazısı |
| DartPad gömme | iframe, ör. `https://dartpad.dev/?sample=counter&embed=true&theme=light`. Parametreler: `sample`, `gist`, `package`, `url` (tar), `file`, `entrypoint`, `sdk=dart\|flutter[:ver]`, `mode=console\|flutter`, `panels`, `theme`, `embed` | [dart-pad README](https://github.com/dart-lang/dart-pad) |
| Lisans | DartPad BSD tarzı lisans (LICENSE başlığı doğrulandı, 3-Clause varsayımı README'den). Flutter/Dart docs içeriği **CC BY 4.0**, kod örnekleri **BSD-3** | [docs.flutter.dev](https://docs.flutter.dev/), [dart.dev/tools/dartpad](https://dart.dev/tools/dartpad) |

Doğrulanamayanlar: dartpad.dev **kullanım şartları** (sayfa içeriği okunamadı), iframe ile **postMessage/JS API** var mı, eski `stable.api.dartpad.dev` backend'inin durumu (yeni mimaride sunucu gerekmiyor görünüyor ama doğrulanmadı), DartPad'in hangi Flutter sürümünü paketlediği, çapraz-origin izolasyonu (COOP/COEP) gerekip gerekmediği, eski "desteklenen paket" listesinin yeni sürümde geçerliliği (wiki 06.11.2026 önbelleği; yeni sürüm "allowlist yok, pub.dev" diyor).

## Mevcut EduLang yapısı (repo okumasından)

- `Course.language` (`rust|go|typescript`) → `Module` → `Lesson` (tek dosya: `starter`, `solution`, `tests` JSON metin). `DocumentationSource` ders başına kaynak/sürüm/tarih tutar.
- Seed: `prisma/*.mjs`. Go: `goLesson()` yardımcısı, `tests={fn,args,expected}`.
- Rust: `runner/server.mjs`, ağsız, salt-okunur Docker (3 eşzamanlı, 6 kuyruk, 32 KiB çıktı). Go: play.golang.org, sunucu `func init()` içine marker'lı `println` ekleyip stderr'den değer okur (`app/api/go/calistir/route.ts`). TS: tarayıcı sandbox (iframe + Worker), sonuç kaydedilmez.
- Dil switch'leri sabit kodlu yerler: `app/dersler/[slug]/page.tsx` (isGo/isTa), `app/page.tsx`, `app/liderlik/page.tsx` (`rust|go`), `app/panel`, `components/academy-showcase.tsx`. Yeni dil = bu noktaların hepsine dokunmak.
- `X-Frame-Options: DENY` yalnız EduLang'ın kendisinin çerçevelenmesini engeller; DartPad'i gömmeye engel değil. İleride CSP eklenirse `frame-src https://dartpad.dev` gerekir.

## Müfredat

Hedef: Rust/Go genişliği. Tahmin: **Dart ~45 ders (14 modül), Flutter ~60 ders (16 modül)**. Önkoşul: temel programlama. Sıra: önce Dart (Flutter'a geçmeden), sonra Flutter.

### A) Dart Academy (Faz 1)

| # | Modül | Ana konular |
| --- | --- | --- |
| 1 | İlk adımlar | `main`, `print`, `dart run`, `pubspec.yaml`, `dart format/analyze` |
| 2 | Değişkenler ve türler | `var/final/const/late`, `int/double/String/bool`, string interpolation, tür çıkarımı |
| 3 | Null safety | `?`, `!`, `??`, `?.`, flow analysis, `late` tuzakları |
| 4 | Kontrol akışı | `if/else`, `switch` ifadesi, `for`, `while`, collection `if/for` |
| 5 | Fonksiyonlar | Named/optional parametre, `required`, arrow, closure, higher-order |
| 6 | Koleksiyonlar | `List/Set/Map`, spread, `map/where/fold`, `Iterable` tembelliği |
| 7 | Sınıflar | Constructor çeşitleri, primary constructors (3.13+), getter/setter, `static`, factory |
| 8 | Kalıtım ve mixin | `extends/implements/with`, `abstract`, `mixin`, `extension` metotları/türleri |
| 9 | Modern Dart | Records, pattern matching, destructuring, sealed class, `switch` kapsamlılığı, enhanced enum |
| 10 | Generics | Tür parametreleri, sınırlar, `Comparable`, tür güvenliği |
| 11 | Hata yönetimi | `try/catch/finally`, `Exception` vs `Error`, `rethrow`, özel istisna |
| 12 | Asenkron | `Future`, `async/await`, `Stream`, `async*`, zaman aşımı, `Completer` |
| 13 | Paketler ve I/O | `dart:convert` JSON, `dart:io` (yalnız yerelde), `pub add`, import/export, kütüphane |
| 14 | Test ve proje | `package:test`, CLI uygulaması (todo/not defteri), isolate'lara giriş |

### B) Flutter Academy (Faz 2–3)

| # | Modül | Ana konular |
| --- | --- | --- |
| 1 | Flutter'a giriş | Widget ağacı, `runApp`, `StatelessWidget`, Hot reload düşüncesi, proje yapısı |
| 2 | Temel widget'lar | `Text/Container/Row/Column/Stack`, `Expanded`, `Padding`, `SizedBox` |
| 3 | Layout | Constraints ("yukarı kısıt, aşağı boyut"), `Flex`, overflow hataları, responsive (`LayoutBuilder`, `MediaQuery`) |
| 4 | Material ve tema | `ThemeData`, `ColorScheme`, `Scaffold/AppBar`, `TextTheme`, Cupertino farkı |
| 5 | Listeler | `ListView.builder`, `GridView`, `Sliver`, kaydırma, performans |
| 6 | Etkileşim ve formlar | `GestureDetector`, butonlar, `TextField`, `Form`/validator, `FocusNode` |
| 7 | StatefulWidget | `setState`, yaşam döngüsü, `key`, widget/element/render ağacı |
| 8 | State management | `InheritedWidget`, `ValueNotifier`, Provider, Riverpod; bloc'a giriş, ne zaman hangisi |
| 9 | Navigasyon | `Navigator`, `go_router`, argüman, deep link |
| 10 | Animasyon | Implicit (`AnimatedContainer`), `AnimationController`, `Hero`, geçişler |
| 11 | Ağ ve veri | `http`, JSON model, `FutureBuilder/StreamBuilder`, hata/yükleniyor durumu, `shared_preferences`, sqlite/drift |
| 12 | Mimari | Katmanlar, repository, dependency injection, klasör yapısı |
| 13 | Test | Widget test (`pumpWidget`, `find`, `tap`), unit, golden, integration |
| 14 | Platform | Platform kanalları, eklentiler, izinler, Android/iOS/web farkları |
| 15 | Performans ve erişilebilirlik | DevTools, rebuild maliyeti, `const`, `Semantics`, yerelleştirme (`intl`, Türkçe) |
| 16 | Yayınlama ve proje | Build modları, imzalama, mağaza süreci, Flutter web deploy; bitirme projesi |

Notlar: Firebase, harita, kamera gibi platform/hesap isteyen konular **anlatım + yerel proje** olur, tarayıcıda koşturulmaz. Bitirme projeleri (hava durumu/not uygulaması) Go'daki gibi indirilebilir zip.

## Çalıştırma stratejisi

| Seçenek | Ne yapar | Artı | Eksi / risk |
| --- | --- | --- | --- |
| **1. Kendi runner'ımız: `dart run`/`dart test`** (Rust runner'ı genişlet, `language=dart`) | Dart dersleri için sunucuda derle-çalıştır, marker'lı çıktıyla gizli test | Tam kontrol, güvenilir not, mevcut izolasyon modeli, çevrimdışı, gizlilik | Yeni imaj (`dart:stable`, boyutu **[DOĞRULANMADI]**), ağsız `pub get` için önceden doldurulmuş paket önbelleği, Dart/Flutter güncelleme bakımı. Rust runner ile aynı makine/izolasyon uyarıları geçerli |
| **2. DartPad iframe** (`embed=true`) | Serbest oyun alanı ve Flutter UI canlı önizleme | Flutter'ı gerçekten tarayıcıda çalıştırır, sunucu maliyeti yok, kod tarayıcıda derlenir (blog) | Beta; iframe'den sonuç/değerlendirme alınamıyor (API **[DOĞRULANMADI]**), 3. taraf bağımlılık, kullanım şartları okunamadı, kendi sayfamıza kütüphane olarak alınamaz |
| **3. Kendi tarayıcı derleyicimiz** (`dart compile js/wasm` WASM'da) | Tam kontrol, sunucusuz | — | `package:dartpad` yayınlı değil (dartpad_editor README + issue #3839), SDK'yi kendimiz paketlemek ağır ve kırılgan. **Önerilmez** |
| **4. `flutter test` (sunucu)** | Widget test = Flutter dersleri için değerlendirme | Tarayıcısız, deterministik, "bu widget şu metni gösteriyor mu / tıklayınca değişiyor mu" kontrolü | Flutter SDK imajı çok büyük (GB düzeyi, **tahmin**), soğuk başlangıç yavaş (saniyeler, **tahmin**), çok dosyalı model şart |
| **5. `flutter build web` + hosted preview** | Öğrenci kodundan gerçek web build | — | Dakikalar, çok maliyetli, saldırı yüzeyi büyük. **Önerilmez** |
| **6. Dış Dart derleme servisi (eski dart-services API)** | Go'daki play.golang.org gibi | Ucuz | Statüsü doğrulanmadı; yeni DartPad bunu kullanmıyor görünüyor. Bağımlı olmamak lazım |

**Öneri:** Dart = (1) + DartPad playground (2). Flutter = (2) önizleme + (4) widget test ile not; çok dosyalı model gelene kadar Flutter dersleri "önizle + oku + quiz" statik başlar.

### Flutter UI tarayıcıda gerçekçi mi?

**Evet, görüntüleme için; hayır, otomatik not için.**
- DartPad iframe'inde Flutter çalışır (`mode=flutter`; README'de `counter`, `flutter` örnekleri var). Layout, tema, animasyon gibi görsel konular için en iyi öğretim aracı bu.
- Sınırlar: paketler beta sürümde pub.dev'den gelse de platform eklentileri (kamera, dosya sistemi, Firebase) web sandbox'ında çalışmaz; eski allowlist'te Firebase "kaldırılacak" listesindi (wiki, 06.11.2026 önbelleği). İlk açılışta SDK/Wasm indirme maliyeti **[ölçülmedi]**. Mobil tarayıcılarda deneyim zayıf olabilir **[DOĞRULANMADI]**.
- Wasm Flutter çıktısı Safari/Firefox'ta opt-in; DartPad'in kendi derleme hedefi/tarayıcı desteği **[DOĞRULANMADI]**. Destek matrisini test etmeden "her tarayıcıda çalışır" denmemeli.
- Öğrencinin kodunu bizim uygulamamıza geri okumak için kendi çözümümüz gerekir: pratikte "DartPad'de dene, sonra bizim editöre yapıştırıp Test et" akışı (kopyala-yapıştır sürtünmesi) ya da sadece `flutter test`.

## Alıştırma formatı

- **Dart (tek dosya, Go modeli):** öğrenci fonksiyonu yazar; sunucu `main()`'e marker'lı `print` ekler, çıktıyı beklenenle karşılaştırır (`tests={fn,args,expected}`). Hata mesajları Türkçe rehber. Yan etki/IO dersleri için `stdout` beklentisi.
- **Dart gelişmiş:** `package:test` ile birim testi yazdırma (çok dosyalı model gerekir).
- **Flutter (faz 2):** DartPad önizlemeli "bu UI'yi yeniden üret" görevleri; kontrol listesi/quiz ve "çıktıyı tahmin et". XP yok ya da sunucu doğrulamalı değil → ilerleme "okundu/yapıldı" olarak işaretlenir (Test Otomasyonu statik derslerinde olduğu gibi, dürüstçe belirtilerek).
- **Flutter (faz 3):** başlangıç `lib/` + gizli `test/*_test.dart`; widget test sonuçları ders sonuçlarına dönüşür. Süre ve imaj boyutu için kota.
- Alıştırma türleri: boşluk doldur, hatayı düzelt (overflow, null hatası), widget ağacı okuma, refactor (StatefulWidget → ValueNotifier), kod incelemesi.
- Her derste: amaç, açıklama, çalışan örnek, ipuçları (3 kademe), çözüm gerekçesi, kaynak URL + sürüm + doğrulama tarihi (`DocumentationSource`). Kaynak lisansı: docs CC BY 4.0, örnek kod BSD-3 → atıf gerekir, içeriği kopyalamak yerine kendi Türkçe anlatımımızı yazarız.

## Teknik iş listesi (kodlama sırası öncesi)

1. `Course.language` için `dart` ve `flutter` değerleri; dil switch'lerinin (yukarıdaki dosyalar) tek bir kayıt tablosuna toplanması (refactor, bu akademiyi kolaylaştırır).
2. `runner/server.mjs` → `language=dart` (aynı sandbox bayrakları, `dart:stable` imajı, ağsız, offline `pub` önbelleği). `lib/runner-client.ts` ortaklaştırma (Go thread'indeki önerilen tasarımla aynı).
3. `app/dart/...` rotaları + `app/api/dart/calistir/route.ts` (Go rotasını kopyala-uyarla). Marker mantığı Dart için: `print` stdout'a gider.
4. DartPad playground bileşeni (iframe, `embed=true`, `theme` uyumu), `title`, `loading=lazy`, `referrerpolicy`. Gizlilik metni: "Kod tarayıcıda derlenir" iddiası kendi testimizle doğrulanmadan yazılmamalı.
5. Çok dosyalı ders modeli (Test Otomasyonu ile ortak): `LessonFile` ya da `starter` JSON.
6. `scripts/check-dart-curriculum.mjs`: çözümleri CI'da derleyip testleri çalıştırır (`check-test-automation.mjs` / `check-go-curriculum.mjs` gibi). CI'da Dart SDK kurulumu gerekir; CI'da repo SHA-256 sorunu nedeniyle `actions/checkout` kullanılamıyor (not).

## Efor (tahmin, ölçüm değil)

| Parça | Tahmin |
| --- | --- |
| Dart müfredat içeriği (45 ders + check script) | 1–2 hafta (TA 66 dersin tempo referansı) |
| Dart runner + rota + UI | 3–5 gün |
| DartPad playground + sürüm/tarayıcı testi | 1–2 gün |
| Flutter statik içerik (60 ders) | 2–3 hafta |
| Çok dosyalı model + Flutter widget-test runner | 1.5–3 hafta (en belirsiz parça) |

## Riskler

- **Hızlı sürüm akışı:** Dart/Flutter çeyreklik çıkıyor (3.12 Mayıs, 3.13 Ağustos, 3.14 Kasım 2026). Ders içeriği ve test imajı eskir; sürümü kayıt altında tutmak ve her çeyrek doğrulamak şart.
- **DartPad beta + 3. taraf bağımlılığı:** parametre/davranış değişebilir; şartlar doğrulanmadı. Hata verirse ders akışı bozulmamalı (önizleme isteğe bağlı kalmalı).
- **Güvenlik:** `dart run` ağ/dosya erişimi var → sandbox zorunlu (ağsız, salt okunur, kota). `flutter test` daha geniş yüzey. Mevcut runner uyarısı geçerli: üretimde ayrı makine.
- **Gizlilik/KVKK:** DartPad sayfasında "cookies management controls" görüldü; 3. taraf çerez/analitik olasılığı. Açık rıza veya tıklayınca yükleme (facade) düşünülmeli.
- **Mevcut durum:** Rust runner'ın hâlâ ayrı makinesi yok; üçüncü bir dil yükü artırır.
- **Kapsam şişmesi:** Flutter çok geniş (platform, mağaza). Faz sınırı net tutulmalı.
- **Beklenti:** Flutter'da "gerçek cihaz/emülatör deneyimi" verilemez; bunu dürüstçe yazmak lazım.

## Açık sorular (Hakan'a)

1. Önce yalnız **Dart** mı (öneri), yoksa Flutter'ı statik + DartPad ile paralel mi başlatalım?
2. Flutter'da otomatik not için ağır `flutter test` runner'ı yatırımı değer mi, yoksa DartPad önizleme + quiz ile başlayıp gerekirse ekleyelim mi?
3. 3. taraf iframe için çerez/rıza yaklaşımı (tıklayınca yükle) kabul mü?
4. Sıra: Python, Flutter+Dart, JavaScript, TypeScript için developer ajanı **sıralı** kodlayacak (talimat). Dart tarafı runner ortaklığı nedeniyle TS/JS ile aynı "tarayıcı sandbox vs runner" kararından etkilenecek; önce o karar verilmeli mi?
5. Türkçe terim kuralı: "widget", "state", "hot reload" İngilizce kalsın mı (öneri: evet, parantezle açıkla)?

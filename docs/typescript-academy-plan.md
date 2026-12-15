# TypeScript Academy · Araştırma ve Plan

**Durum:** Yalnızca araştırma/plan. Kod, seed veya rota eklenmedi. Hazırlanma tarihi: 15.12.2026.

**Doğrulama notu:** "Doğrulandı" işaretli bilgiler bu çalışmada npm registry ve devblogs.microsoft.com/typescript üzerinden kontrol edildi. "Doğrulanmadı" işaretliler ders yazılmadan önce tekrar kontrol edilmeli. Efor rakamları tahmindir, ölçüm değildir.

## 1. Güncel TypeScript durumu (doğrulandı)

- npm `typescript@latest` = **7.0.2** (8 Tem 2026). 7.0 kararlı sürümü 8 Tem 2026'da duyuruldu; derleyici ve language service Go'ya taşındı (native port). Microsoft "çoğu projede 6.0'dan ~10x hızlı" diyor (üretici iddiası, kendimiz ölçmedik).
- 7.1: beta 20 Eki 2026, **RC 4 Ara 2026** (`rc` etiketi 7.1.1-rc). Duyuruya göre RC; API iyileştirmesi, hız/bellek iyileştirmesi ve **tarayıcı/WASI için deneysel WebAssembly paketi** içeriyor (ayrıntıyı doğrulamadık).
- TypeScript 6.0 (23 Mar 2026) eski JS tabanlı kod tabanının son sürümü. `@typescript/typescript6` paketi (latest 6.0.2) `tsc6` ve eski programatik API'yi sağlıyor.
- **7.0'da programatik API yok.** Yeni (farklı) API'nin 7.1'de gelmesi bekleniyor. typescript-eslint gibi `import ts from 'typescript'` yapan araçlar 6.0 API'sine (alias ile) bağlı kalmalı.
- 6.0'a göre varsayılan değişiklikleri: `strict` varsayılan true, `module` varsayılanı `esnext`, `rootDir` varsayılanı `./`, `types` varsayılanı `[]`. Sert hata olan eski seçenekler: `target: es5`, `downlevelIteration`, `moduleResolution: node/node10/classic`, `baseUrl`, `module: amd/umd/systemjs/none`. Ayrıca template literal çıkarımı Unicode kod noktalarını birlikte tutuyor.
- Dersler 7.x varsayılanlarıyla yazılmalı; "tsconfig" dersleri eski seçenekleri sadece "neden artık hata" olarak anlatmalı.

**Bu repoya etkisi:**
- Repo `typescript ^5.9.0` kullanıyor ve `scripts/check-test-automation.mjs` `import ts from 'typescript'` ile API çağırıyor. `typescript@7`'ye yükseltmek bu betiği **kırar**. Seçenek: `typescript` 5.9/6.0'da kalmak veya `npm:@typescript/typescript6` alias'ı. Tip denetimi için CLI olarak 7.x ayrı kullanılabilir.
- Tarayıcı editörü TS 7'yi kullanmıyor: Monaco kendi içinde JS tabanlı TS paketliyor (`monaco-editor@0.55.1` package.json'da `typescript ^5.9.3` bağımlılığı doğrulandı; çalışma anındaki tam sürümü doğrulanmadı). Monaco `latest` 0.58.0 (repo 0.55.1'de). Sonuç: editör **5.x semantiği** ile tip denetler. 7.x'e özgü sert hataları (ör. `baseUrl`) editör göstermez.

## 2. Repoda bulunan altyapı

| Konu | Mevcut durum |
| --- | --- |
| Ders modeli | `Course(language)` → `Module(position)` → `Lesson` (tek dosya: `starter`, `solution`, `tests` JSON, `hints[]`, `sources[]`). Çok dosyalı model yok. |
| Çalıştırıcılar | Rust: kendi Docker runner (`runner/server.mjs`). Go: play.golang.org. TA/TS: **tarayıcıda**, `lib/ta-runner.ts`. |
| Tarayıcı TS çalıştırıcı | `components/ts-playground.tsx`: Monaco TS worker ile derler (`getEmitOutput`), `sandbox="allow-scripts"` iframe + CSP `connect-src` kapalı + Web Worker + vaka başına zaman aşımı (2 sn), sonsuz döngüde iframe yok edilir. Vaka = `{call, expected | throws}`. |
| Tip hatası geri bildirimi | Mevcut: `getSyntacticDiagnostics` hatası durdurur; **semantik tip hataları sadece "N tür uyarısı var, kod yine de çalıştırıldı" diye sayılır, içerik gösterilmez ve notlandırmaya girmez.** TS Academy için ana eksik burası. |
| İçerik doğrulama | `scripts/check-test-automation.mjs` (CI'da): çözümleri strict derler, vakaları offline koşar. Aynı yaklaşım TS Academy'e uyarlanabilir. |
| İlerleme | TS dersleri için kayıt/XP yok (istemci doğrulaması hileye açık). `Submission/LessonProgress` Rust/Go sunucu doğrulamasına bağlı. |
| Rota/Menü | `/test-otomasyon`, `/dersler/[slug]` ortak. Ders sayfası `isTa = course.language === 'typescript'` ile dallanıyor. |

### Kritik çakışma: `Course.language = 'typescript'` zaten Test Otomasyonu'na ait

`'typescript'` değerini şu yerler Test Otomasyonu için kullanıyor: `app/dersler/[slug]/page.tsx` (`isTa`), `app/page.tsx` (ders/modül sayacı), `app/test-otomasyon/page.tsx` (`findFirst`). TS Academy aynı değeri alırsa `findFirst` yanlış kursu getirir. Seçenekler:

1. **(Önerilen)** Test Otomasyonu kursunu `language: 'test-automation'` yap, `'typescript'`ı TS Academy'e bırak. Seed `upsert` ile kurs satırını günceller; 3 çağrı noktası (yukarıdaki) tek PR'da değişir. JS Academy `'javascript'`, Python `'python'`, Flutter `'dart'` ile tutarlı kalır.
2. TS Academy `'ts-academy'` olsun. Sıfır değişiklik, ama "language" alanı dil değil akademi adı olmaya başlar; ileride dağınıklık.
3. `Course.academy` sütunu ekle (migration). Doğru ama dört akademi için fazla; şimdilik gereksiz.

## 3. Müfredat önerisi

Önkoşul: temel JavaScript (JS Academy ile sıra için bkz. §7). Hedef: ~16 modül, ~65–70 ders (Rust/Go genişliği için bir referans; Go/Rust'taki gerçek ders sayısını ayrıca saymadık). **MVP: Modül 1–9, ~38 ders.**

| # | Modül | Dersler (özet) | Ders |
| --- | --- | --- | --- |
| 1 | Başlangıç | TS nedir, `tsc`/tsconfig minimal, strict, tür çıkarımı, derleyici hatasını okumak | 4 |
| 2 | Temel tipler | primitive'ler, literal tipler, `any`/`unknown`/`never`, dizi/tuple, `enum` vs union, `as const`, `satisfies` | 5 |
| 3 | Nesneler ve fonksiyonlar | `interface` vs `type`, optional/readonly, index signature, fonksiyon tipleri, overload, `this` | 5 |
| 4 | Narrowing | `typeof`/`in`/`instanceof`, truthiness, discriminated union, kullanıcı tanımlı guard, assertion fonksiyonu, `never` ile exhaustiveness | 5 |
| 5 | Generics | temel, constraint, default, generic sınıf/interface, çıkarım, `keyof` | 5 |
| 6 | Utility types | `Partial/Required/Readonly/Pick/Omit/Record`, `ReturnType/Parameters/Awaited`, `NoInfer`, kendi utility tipini yazmak | 4 |
| 7 | Sınıflar | erişim belirleyiciler, parameter properties, `abstract`, `implements`, `override`, `#private`, getter/setter | 4 |
| 8 | Modüller ve tsconfig | ESM/CJS, `import type`, `verbatimModuleSyntax`, `moduleResolution` (bundler/nodenext), `paths`, `.d.ts`, `@types`, `isolatedModules`, TS 6→7 geçiş notları | 5 |
| 9 | Async ve hata | `Promise<T>`, async iterator, `unknown` catch, Result tipi, `AbortSignal` | 4 |
| 10 | İleri tipler I | conditional, `infer`, distributive, mapped, key remapping | 5 |
| 11 | İleri tipler II | template literal tipleri, recursive tipler, variance, branded tipler, tip testleri (`Equal`/`Expect`) | 4 |
| 12 | Tip güvenliğinin sınırları | runtime doğrulama (zod), `JSON.parse`, `as`/`!` riskleri, tip daraltma vs şema | 4 |
| 13 | Node ile TS | `@types/node`, `fs/promises`, ESM/CJS, çalıştırma yolları, tipli HTTP API (Hono/Express) | 4 |
| 14 | React ile TS | props/children, hook tipleri, event tipleri, generic component, reducer + discriminated union, context | 5 |
| 15 | Test ve kalite | Vitest + `expectTypeOf`, mock tipleri, typescript-eslint | 3 |
| 16 | Bitirme projeleri | tipli event emitter, tipli query builder, tipli API client (adım adım) | 3 |

Modül 13–15 için sürüm bağımlı iddialar **doğrulanmadı** ve ders yazılırken kontrol edilmeli: Node'un yerleşik "type stripping" özelliği ve hangi sürümden itibaren bayraksız olduğu, React/@types/react güncel sürümü, zod ve Vitest güncel sürümleri, typescript-eslint'in TS 7 desteği (API yokluğu nedeniyle `typescript6` alias'ına ihtiyaç duyabilir).

### Kaynaklar
Birincil: TypeScript Handbook (typescriptlang.org/docs), TSConfig Reference, devblogs.microsoft.com/typescript (7.0 ve 7.1 duyuruları), Node/React/Vitest resmî dokümanları. Her ders kaydında mevcut `DocumentationSource` modeli gibi sürüm ve doğrulama tarihi tutulmalı; "Taslak" etiketi doğrulanana kadar kalsın.

## 4. Test Otomasyonu ile tekrar ve çakışma

TA'daki TS içeriği: Modül `ta-typescript` (4 ders): **tipler/çıkarım, nesne tipleri/interface, fonksiyonlar-diziler-generics (giriş), async/await-Promise**. Ayrıca `ta-api-sema` (şema doğrulama), `ta-fx-*` (fixture/test.extend), `ta-veri-*` birer TS uygulaması ama konu test.

| Konu | Karar |
| --- | --- |
| TA `ta-ts-turler`, `ta-ts-nesneler` | TS Academy M1–M3 ile örtüşür. **Tekrar etme, derinleştir**: TA'daki dersler "test yazmak için gereken asgari TS" olarak kalsın; TS Academy M2–M3 farklı örnek alanıyla (kitap/envanter/sipariş gibi) yazılsın, aynı alıştırma tekrar edilmesin. |
| TA `ta-ts-fonksiyonlar-diziler` (generics girişi) | TS Academy M5'in girişi; TA dersine "Generics'i derinlemesine TS Academy'de gör" bağlantısı. |
| TA `ta-ts-async` | TS Academy M9 ile örtüşür; M9 `AbortSignal`, async iterator, Result tipi gibi TA'da olmayan kısımlara odaklansın. |
| TA `ta-api-sema` | TS Academy M12'de zod/runtime doğrulama ile bağlanır; çakışmayı önlemek için M12 genel güvenlik, TA ise API test bakış açısı. |
| Playwright/BDD/CI/ISTQB | Çakışma yok. |

Öneri: TA derslerini silme/taşıma (ilerleme kaydı yok ama link/seed kimlikleri `ta-*` olarak sabit). TS Academy slug'ları `ts-` ile başlasın. TA M2 açıklamasına "TypeScript Academy'de ileri konular" yönlendirmesi, TS Academy'nin ilk sayfasına "test için hızlı TS yolu" notu eklenir.

## 5. Çalıştırma stratejisi

### Mevcut tarayıcı çalıştırıcı neyi karşılar
Runtime davranışı (fonksiyon çağır, değer karşılaştır) mevcut `ts-playground` ile çalışır: Modül 1–9 ve 12–13'ün büyük kısmı yalnızca bununla yazılabilir.

### TS Academy için eksikler
1. **Tip hatası notlandırması.** Bir "tip dersinde" öğrenci kodunun *derlenmesi* (veya belirli bir hatayı vermesi) hedeftir; çalıştırılan değer değil. Şu an tip hataları yok sayılıyor. Gereken: Monaco worker'dan `getSemanticDiagnostics` sonuçlarını **kod + satır + mesaj** ile göstermek ve vaka türü olarak kullanmak.
2. **Tip düzeyi vakalar.** Üç format öneriyorum:
   - `compiles`: öğrenci kodu hata vermemeli (en yaygın).
   - `errors`: kasıtlı hata beklenen kod (`// @ts-expect-error` kullanımı + beklenen TS kodu, ör. 2322). Öğrenci "neden hata?" sorusunu çözer.
   - `typeTests`: gizli ek dosya `Expect<Equal<Çıkarılan, Beklenen>>` yardımcılarıyla (tip düzeyi testler); sadece derleme başarısı kontrol edilir. İleri tipler (M10–11) bunsuz yazılamaz.
3. **Çok dosyalı alıştırma.** Modül/tsconfig/`.d.ts` dersleri için ≥2 dosya gerekir. Monaco'da birden çok model + `addExtraLib` ile mümkün, ama `Lesson` modeli tek dosyalı; `starter`/`solution` için JSON dosya haritası (`tests` JSON'unun içine veya yeni nullable alan) gerekir.
4. **Harici tip paketleri** (`@types/node`, React, zod). Monaco'ya `addExtraLib` ile verilir; yük ve sürüm kilitleme maliyeti var. MVP'de (M1–9) ihtiyaç yok.
5. **tsconfig dersleri.** Monaco derleyici seçeneklerini *kendisi* ayarlıyor; öğrencinin yazdığı `tsconfig.json`'u çalıştırmaz ve TS 7'ye özgü sert hataları vermez. Çözüm: bu dersler "doğru seçeneği seç / hatayı ayıkla" şeklinde statik kural kontrolüyle (JSON ayrıştır + kural listesi) notlansın. Gerçek `tsc` gerekirse sunucu tarafı (aşağıda).

### Seçenekler ve trade-off

| Seçenek | Artı | Eksi |
| --- | --- | --- |
| **A. Monaco TS worker (önerilen, MVP)** | Sunucu yok, mevcut sandbox çalışıyor, anlık geri bildirim, sıfır işletme maliyeti | 5.x semantiği (7'ye özgü hatalar yok), tsconfig gerçek değil, ilerleme/XP için güvenilir değil (istemci hileye açık), büyük tip hesapları ana thread'i yavaşlatabilir (worker'da çalışır, ama zaman aşımı yok → tip düzeyi sonsuz döngü riski) |
| **B. Sunucu tarafı yalnızca tip denetimi** | Öğrenci kodu **çalıştırılmaz**, sadece `tsc --noEmit`; saldırı yüzeyi küçük. Gerçek tsconfig ve 7.x ile uyumlu. XP/ilerleme için güvenilir. | Yeni servis/kuyruk, derleme CPU/zaman limiti (tip düzeyi DoS için süre sınırı şart), `typescript6` alias veya `tsc` CLI yönetimi, ağ bağımlılığı |
| **C. TS 7.1 WASM paketi tarayıcıda** | Gerçek 7.x semantiği, sunucu yok | 7.1 RC, "deneysel" etiketli; API/davranış sabit değil; **şu an bağımlı olunmamalı**. 7.1 kararlı olunca yeniden değerlendir |

Öneri: **A ile başla (MVP), ilerleme/XP ihtiyacı doğunca B'yi ekle (yalnızca tip denetimi).** Rust runner'ının zaten Docker/izolasyon altyapısı var (`docs/runner-isolation.md`); B için `language=ts` ve yalnız `tsc --noEmit` (çalıştırma yok) ile yeni kod yürütme riski eklemez. C'yi izle.

### Gerçekçi efor (tahmin)
- Altyapı (A seviyesi): semantik tanı gösterimi, `compiles/errors/typeTests` vaka türleri, `scripts/check-typescript-academy.mjs`, TS Academy rotası + ders sayfası dalı, language yeniden adlandırma PR'ı: ~2–4 geliştirici günü.
- Çok dosyalı model + `.d.ts`/modül dersleri: +2–3 gün.
- İçerik: TA'daki 53 ders tek PR'da yazıldı; benzer hızda ~38 ders MVP için 2–3 thread/PR, tamamı için 4–6. Her ders resmî kaynak doğrulaması + çözüm doğrulaması gerektirir; hız hedefi içerik kalitesinin yerine geçmez.
- Sunucu tip denetimi (B): ~3–5 gün (servis + limitler + güvenlik testi). Bu rakamlar tahmindir.

## 6. Alıştırma formatı

Mevcut: `starter` + `solution` + `checks[{call, expected|throws}]` + `hints[]` + `sources[]`. TS Academy'e ek olarak:

- `exercise.kind`: `runtime` (mevcut `checks`), `compiles`, `errors`, `typeTests`, `multifile`.
- `errors` türünde beklenen TS hata kodu listesi ve "hata neden?" alıştırması: öğrenci hatayı **düzeltmek** veya **kasıtlı üretmek** zorunda.
- Tip hatası geri bildirimi: `TS2322` gibi kod + Türkçe açıklama + resmî hata sayfasına bağlantı yerine kısa Türkçe "neden" cümlesi (derleyici mesajı İngilizce kalır).
- Saklı vaka: ezber çözümü azaltmak için gizli ek test dosyası (sunucu tarafı B gelince tam anlamlı; A'da istemciden görünür, bunu açıkça belirt).
- Alıştırma tipleri: tip yaz, hatayı düzelt, `any`'yi kaldır (refactor), `@ts-expect-error` satırlarını doğru yere koy, kod incelemesi ("bu tip neden yanlış güven veriyor?").
- Her ders: amaç, ön bilgi, açıklama, çalışan örnek, alıştırma, ipuçları (3 kademe), çözüm gerekçesi, kaynaklar. TA'daki `taLesson` yardımcısı kopyalanıp `tsLesson` yapılabilir; **ortak modüle çıkarmak** ileride Python/JS için de işe yarar.
- İçerik denetimi: `check-test-automation.mjs` gibi bir betik; çözümü strict derle, `compiles/errors/typeTests` vakalarını koş, başlangıç kodu en az bir vakada başarısız olsun.

## 7. JavaScript Academy ile sıralama

- TS Academy önkoşulu JS bilgisi. JS Academy yoksa TS Academy M1'e "JS önkoşul kontrol listesi" eklenmeli.
- **Önerilen sıra: JavaScript → TypeScript**, TS Academy'nin JS Academy'den *sonra* kodlanması (önkoşul bağı, ortak `tsLesson/jsLesson` yardımcısı ve tarayıcı çalıştırıcının önce JS için sertleştirilmesi). Hakan'ın listesindeki sıra (Python, Flutter, JS, TS) ile uyumlu: JS ve TS birbirinin yanında kalıyor, Python/Flutter bağımsız.
- Ortak altyapı: JS Academy de tarayıcıda koşar (`ts-runner` JS'e `transpile` gerektirmeden çalışır). Çalıştırıcıyı `lib/ta-runner.ts` → ortak `lib/browser-runner.ts` yapmak iki akademiye yarar; ama bunu kendi PR'ında, davranış değiştirmeden yap.
- "TS biliyorum" kullanıcıları için M1'i atlama (yerleştirme alıştırması) düşünülebilir; MVP'de gerekmez.

## 8. Riskler

1. **`language='typescript'` çakışması** (yukarıda): çözülmeden TS Academy eklenirse Test Otomasyonu sayfası/sayaçları bozulur.
2. **Monaco 5.x vs öğrencinin makinesindeki 7.x:** Öğrenci kendi makinesinde 7.x kurar, tarayıcıda gördüğünden farklı hata alabilir (özellikle tsconfig). Derslerde sürüm notu ve tsconfig derslerinde statik kural kontrolü gerekir.
3. **Programatik API yokluğu (7.0):** İçerik denetim betiği ve gelecekte sunucu denetimi `typescript` paketinin API'sine bağlıysa 7'ye yükseltince çalışmaz; `@typescript/typescript6` alias'ı geçici çözüm, 7.1 API'si sabitlenince geçiş maliyeti.
4. **Tip düzeyi hesaplamalar (DoS):** Tarayıcı worker'ında sonsuz derlemeyi kesen zaman aşımı yok; recursive tipler (M10–11) sekmeyi kilitleyebilir. En azından tanı çağrısına zaman aşımı + worker yeniden başlatma gerekir.
5. **İstemci doğrulaması:** TA'da olduğu gibi ilerleme/XP verilmez; kalıcı ilerleme için B (sunucu) gerekir.
6. **Sürüm bağımlı içerik eskimesi:** TS 7.x hızlı ilerliyor (7.1 RC bile yayında). Her ders sürüm+tarih tutmalı; "Taslak" etiketi doğrulama olmadan kalkmamalı.
7. **Kapsam:** 16 modül büyük; MVP kesintisi net olmazsa JS Academy gecikir. MVP = M1–9.
8. **Monaco yükseltme:** 0.55.1 → 0.58.0 TS worker sürümünü değiştirebilir (doğrulanmadı); yükseltme ayrı PR ve ders denetimiyle.

## 9. Açık sorular (Hakan'a)

1. TA kursunun `language` değerini `'test-automation'` yapıp `'typescript'`ı TS Academy'e vermeyi onaylıyor musun? (Varsayılan öneri: evet.)
2. İlk sürümde ilerleme/XP **olmadan** (yalnız tarayıcıda çalıştır) yayımlamak kabul mu, yoksa sunucu tip denetimi (B) MVP'ye girsin mi? (Varsayılan: kabul, B sonra.)
3. Modül 13–15 (Node/React/test) ilk sürümde mi, "ikinci faz" mı? (Varsayılan: ikinci faz, MVP = M1–9.)
4. Ders dili: hata mesajları İngilizce kalıp Türkçe açıklama mı, yoksa sade Türkçe özet mi? (Varsayılan: derleyici mesajı olduğu gibi + Türkçe açıklama.)
5. Sıra: JS Academy'den önce TS Academy kodlanır mı? (Varsayılan: JS önce.)

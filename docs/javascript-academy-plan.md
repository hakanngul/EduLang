# JavaScript Academy · Araştırma ve Plan

**Durum:** Yalnızca araştırma/plan. Kod yazılmadı. 15.12.2026 tarihinde mevcut repo okunarak ve web'den güncel sürümler kontrol edilerek hazırlandı. Doğrulanamayan her şey "**[doğrulanmadı]**" ile işaretli.

## 1. Kısa özet

- JS Academy, **Test Otomasyonu'ndaki tarayıcı sandbox'ının (iframe + Worker) yeniden kullanımıyla**, runner/DB gerektirmeden ilk sürümde yayına alınabilir. Bu yüzden en ucuz akademi odur.
- Bu yol **ilerleme/XP kaydedemez**: sonuç istemcide hesaplanıyor, sahte `postMessage` ile geçilebilir. Test Otomasyonu da aynı sınırda (ilerleme kaydedilmez). XP için sunucu tarafı değerlendirme (Faz 2) gerekir.
- DOM dersleri mevcut Worker modeliyle çalışmaz (Worker'da DOM yok). Ya ana iframe'de çalıştırılır (sonsuz döngüde sekme donabilir) ya da Worker içinde sanal DOM kullanılır. Öneri: **önce POC**, bkz. §5.
- Node dersleri tarayıcıda gerçekçi çalışmaz. Öneri: Faz 1'de "yerelde çalıştır" proje zip'i (Rust/Go'daki `projects/*.zip` kalıbı), sunucu runner'ı sonra.
- TypeScript ile ayrım: **JS = dil + web platformu + Node çalışma zamanı; TS = tür sistemi**. TS Academy, JS Academy'yi önkoşul alır. Bkz. §8.

## 2. Güncel sürüm bilgisi (web'den doğrulandı)

| Konu | Bulgu | Kaynak |
| --- | --- | --- |
| ECMAScript | **ES2026 (17. baskı), 30.06.2026'da Ecma tarafından onaylandı.** Yedi ekleme: `Array.fromAsync`, `Error.isError`, `Math.sumPrecise`, `Uint8Array` base64/hex, `Iterator.concat`, `JSON.parse` kaynak metin erişimi + `JSON.rawJSON`, `Map/WeakMap` upsert (`getOrInsert`). | [InfoWorld](https://www.infoworld.com/article/4193461/ecmascript-2026-specification-approved.html), [pawelgrzybek.com](https://pawelgrzybek.com/whats-new-in-ecmascript-2026/) |
| ES2027 | Haziran 2027 onayı bekleniyor (kesin değil). Aday: Temporal, Explicit Resource Management, `Atomics.pause`, Joint Iteration. | [braindetox.kr](https://braindetox.kr/en/posts/ecmascript_2026_features_es2027_preview.html) (ikincil kaynak) |
| Temporal | Stage 4'e Mart 2026'da ulaştı (ikincil kaynak). Tarayıcı: Chrome/Edge 144, Firefox 139, Node 26 varsayılan açık; Safari yalnız Technology Preview. **[Dersten önce MDN/caniuse ile yeniden doğrulanmalı]** | aynı |
| Node.js | v26 (Lithium) LTS, v24 (Krypton) LTS, v22 (Jod) LTS; v27 alpha. Resmî takvime göre v22 EOL **30.04.2027**, v24 EOL 30.04.2028, v26 EOL 30.04.2029. v26 LTS'e 28.10.2026'da geçti. **Node 27'den itibaren yıllık sürüm döngüsü.** | [nodejs.org/about/releases](https://nodejs.org/en/about/releases/), [Release schedule.json](https://raw.githubusercontent.com/nodejs/Release/main/schedule.json) |

Not: nodejs.org sayfasının "Last updated" sütunu EOL değildir; EOL tarihleri schedule.json'dan alındı (önbellekli kopya, 05.12.2026).

**Karar önerisi:** Derslerde ES2025 tabanı + ES2026 eklemeleri ayrı "Yeni" kutularında; hedef Node **24 LTS** (en geniş destek) veya **26 LTS**. Repo CI'ı Node 22 kullanıyor, 22 Nisan 2027'ye kadar destekli ama kısa ömürlü. Sürüm etiketleri `edition` alanında tutulur (TA'daki "Taslak" kalıbı).

## 3. Mevcut repo: ilgili bulgular

(`hakanngul/EduLang` main, 15.12.2026)

- **Veri modeli:** `Course.language` string (`rust`, `go`, `typescript`). Ders tek dosyalı: `starter`, `solution`, `tests`, `hints`, `objectives`, `sources` (`DocumentationSource`: url, edition, verifiedAt). Modül/ders `position` benzersiz. `ReviewQuestion`/`ReferenceEntry` tekrar kartları var.
- **JS'in şu anki durumu:** yalnız vitrin. `app/page.tsx` içinde "JavaScript Academy · YAKINDA" kartı ve `.javascript-symbol` stili. Rota, kurs, ders yok.
- **Rota kalıbı:** `/go` (landing + `/go/dersler?yol=`), `/test-otomasyon`; dersler ortak `app/dersler/[slug]` sayfasında, dile göre dallanıyor (`isGo`, `isTa`).
- **Çalıştırma, 3 mekanizma:**
  1. Rust: kendi Docker runner'ı (`runner/server.mjs`, `POST /run`), Rust'a özgü.
  2. Go: public play.golang.org.
  3. **TypeScript (TA): tarayıcı sandbox'ı**: `components/ts-playground.tsx` + `lib/ta-runner.ts`. `sandbox="allow-scripts"` iframe (opak origin), CSP `default-src 'none'` (ağ kapalı), kod Worker'da `new Function` ile koşar, vaka başına 2 sn zaman aşımı, süre dolunca iframe yok edilir, art arda 2 timeout'ta kalan vakalar atlanır. Monaco TS'i JS'e derler. Vakalar `tests.checks = [{call, expected | throws}]` (`lib/ta-playground.ts`). Console çıktısı yakalanır (50 satır × 500 karakter).
- **Sunucu değerlendirmesi/XP yalnız Rust ve Go'da.** TA dersleri "ilerleme kaydedilmez". Liderlik filtresi sadece `rust|go`.
- **Content doğrulama:** `scripts/check-test-automation.mjs` çözümleri derleyip `checks`'e karşı çalıştırıyor, CI'da. JS için birebir kopyalanabilir (daha da basit: derleme yok).
- Next.js 16: `AGENTS.md` uyarısı gereği kod yazılırken `node_modules/next/dist/docs/` okunmalı.

## 4. Hedef kitle

1. **Birincil:** Programlamaya yeni başlayan, Türkçe öğrenen kişi ("web'in dilini yazarak öğren" vitrin metni). Önkoşul yok.
2. **İkincil:** Başka dilden gelip modern JS'i (ES modülleri, async, iterator'lar) öğrenmek isteyen.
3. **Hat içi:** Test Otomasyonu ve TypeScript akademilerine giriş (TA planı "temel JS bilgisi" önkoşulu istiyor, şu an bu önkoşulu karşılayan ders yok).

Ölçek hedefi: TA ile aynı, yaklaşık **14 modül / 60–70 ders**. Rust/Go ders sayılarını bu araştırmada ayrıca saymadım; "Rust/Go genişliği" derken kapsam genişliğini kastediyorum, ders sayısı eşitliğini değil.

## 5. Müfredat önerisi

| # | Modül | İçerik | Çalıştırma |
| --- | --- | --- | --- |
| 1 | İlk adımlar | Değişkenler (`let/const`), türler, `console.log`, şablon dizgileri, tür dönüşümü tuzakları | Worker |
| 2 | Operatörler ve akış | Karşılaştırma (`===`), truthy/falsy, `??`/`?.`, koşullar, döngüler | Worker |
| 3 | Fonksiyonlar | Bildirim/ifade/ok fonksiyonu, parametreler, closure, scope, `this` giriş | Worker |
| 4 | Diziler ve nesneler | Dizi metotları (`map/filter/reduce`), destructuring, spread, `Object.entries`, JSON | Worker |
| 5 | Koleksiyonlar ve iterator | `Map/Set`, iterator/generator, `Iterator.concat` (ES2026), Map upsert (ES2026) | Worker |
| 6 | Nesne yönelimli JS | Prototip, `class`, getter/setter, private alanlar, kalıtım, `this` bağlama | Worker |
| 7 | Hata yönetimi | `try/catch`, hata türleri, `Error.isError` (ES2026), özel hata sınıfları | Worker |
| 8 | Asenkron JS | Event loop, `setTimeout`, Promise, `async/await`, `Promise.all/allSettled`, `Array.fromAsync` | Worker + sahte zamanlayıcı/fetch |
| 9 | Modüller | ES modülleri, `import/export`, dinamik `import()`, CommonJS farkı | Çok dosya gerektirir → bkz. risk |
| 10 | DOM temelleri | Seçiciler, düğüm oluşturma, özellik/öznitelik, sınıf | **DOM sandbox** |
| 11 | Olaylar ve formlar | `addEventListener`, bubbling/delegation, form doğrulama, erişilebilirlik | DOM sandbox |
| 12 | Tarayıcı API'leri | `fetch` (sahte), `localStorage` (sahte), `URL`, `Intl`, Temporal (kaynak doğrulanınca), `IntersectionObserver` | Sahte API'lerle |
| 13 | Node.js temelleri | `process`, `fs/promises`, `path`, `node:` önekli modüller, CLI betikleri, npm/`package.json` | Yerelde (zip) |
| 14 | Test ve kalite | `node:test` + `assert`, `console` ile hata ayıklama, ESLint/Prettier, performans temelleri | Yerelde (zip) + saf-fonksiyon vakaları |

**Bitirme projeleri (3):** (a) saf JS: görev listesi mantığı (modül 1–8, vaka tabanlı), (b) DOM: etkileşimli arayüz (modül 10–12, DOM sandbox), (c) Node: dosya tabanlı CLI (modül 13–14, indirilebilir proje). Yapı Rust/Go `projects/*.zip` kalıbıyla aynı.

Ders başına: amaç, açıklama, çalışan örnek, alıştırma, ≥2 ipucu, çözüm gerekçesi, kaynak (`MDN`/`ECMA-262`/`nodejs.org/docs`, `edition` + `verifiedAt`). Bu TA kalitesiyle aynı.

## 6. Çalıştırma stratejisi

### 6.1 Saf JS dersleri (modül 1–8): mevcut sandbox'ın yeniden kullanımı

- `ta-runner.ts` neredeyse olduğu gibi çalışır. TS derleme adımı atlanır; Monaco `language="javascript"`. Vaka formatı (`checks: [{call, expected|throws}]`) aynı kalır.
- Yeni bileşen `JsPlayground` veya `TsPlayground`'u `language` prop'uyla genelleştirmek. **Genelleştirme önerilir**; kopya yerine tek editör, ileride TS Academy de aynısını kullanır.
- Eksikler: (1) `console.log` çıktısı kontrolü (stdout eşleştirme) için `logs` zaten toplanıyor, yeni vaka türü `expectLogs` eklenebilir. (2) Async derslerde `setTimeout` gerçek süre harcar → sahte (virtual) zamanlayıcı ve sahte `fetch` enjekte edilmeli, çünkü CSP ağı kapatıyor.
- **Güvenlik/zarar sınırı (mevcut modelin sınırları):** CPU süre aşımı var; **bellek sınırı yok** (Worker'ı sınırlayamıyoruz), kullanıcı yalnız kendi sekmesini çökertir. Sonuç istemcide hesaplandığı için **XP/yıldız güvenilmez**. TA'nın "ilerleme kaydedilmez" kararıyla tutarlı.

### 6.2 DOM dersleri (modül 10–12)

Worker'da `document` yok. İki seçenek:

| Seçenek | Artı | Eksi |
| --- | --- | --- |
| A. Kodu sandbox iframe'in **ana thread'inde** çalıştırıp gerçek DOM'a karşı kontrol et | Gerçek DOM, olay/odak/erişilebilirlik davranışı doğru | Sonsuz döngüde iframe thread'i takılır. Opak-origin sandbox iframe'in ayrı süreçte koşması **garanti değil** (site isolation'a bağlı) **[doğrulanmadı]** → sekme donabilir. Önlem: koda döngü-koruma enstrümantasyonu (AST ile `while/for`'a sayaç) veya iframe'i `postMessage` heartbeat ile izleyip kısa süreli çalıştırma |
| B. **Worker içinde sanal DOM** (ör. `linkedom`) | Zaman aşımı çalışır, mevcut mimariye uyar | Bundle ağırlığı, tam tarayıcı davranışı (layout, focus, olay yönlendirme) yok; paket seçimi/lisans/boyut **[doğrulanmadı]** |

**Öneri:** DOM modüllerinde **A + döngü koruması** ile POC yap (≈2–3 gün). POC başarısız olursa B. Hangisi seçilirse seçilsin ders şablonu aynı: HTML fixture + öğrenci JS'i + `querySelector` tabanlı doğrulama.

### 6.3 Node dersleri (modül 13–14)

- Tarayıcıda gerçek Node çalıştırmak (WebContainers vb.) ticari kullanım koşulu ve COOP/COEP gereksinimleri nedeniyle **ilk faz için önerilmiyor** **[koşullar doğrulanmadı]**; site ayrıca `X-Frame-Options: DENY` ve sıkı başlıklar kullanıyor.
- **Faz 1:** "Yerelde çalıştır": ders başına/proje başına indirilebilir zip (Rust/Go ile aynı kalıp), `node --test` ile yerel doğrulama. Tarayıcıda yalnız saf-fonksiyon vakaları (ör. `path`/URL mantığı değil, mantık bölümü).
- **Faz 2 (opsiyonel):** Rust runner mimarisinden türetilmiş izole Node runner (`language=node`, süre/bellek/süreç/ağ sınırı, salt-okunur dosya sistemi). Efor ve güvenlik riski yüksek, **yalnız Hakan onaylarsa**; mevcut karar "kendi runner'ı yok" (Go için verildi) ile aynı çizgide ertelenir.

### 6.4 Faz özeti ve gerçekçi efor

Tahminler (kalibrasyon: TA'nın 66 ders içeriği zaten yazılmış durumda, ancak ben süre ölçümü görmedim, bunlar benim tahminim):

| Faz | Kapsam | Tahmini efor |
| --- | --- | --- |
| 0 | `ts-playground` → dil parametreli editör; `javascript` kursu, rota (`/javascript`), landing, vitrin kartı "AÇIK", `check-javascript-curriculum.mjs`, e2e | 3–4 gün |
| 1 | Modül 1–8 içeriği (~40 ders, vaka + ipucu + kaynak) | 8–12 gün (içerik yazımı ağırlıklı) |
| 2 | DOM sandbox POC + modül 10–12 (~15 ders) | 6–9 gün |
| 3 | Modül 9, 13–14 + 3 proje zip'i | 5–7 gün |
| 4 (ops.) | Sunucu doğrulaması/XP (Node runner veya `isolated-vm`/`vm` tabanlı sunucu değerlendirme) | 8–15 gün, yüksek risk |

Doğrulama kuralı: her dersin çözümü `checks`'ten geçer, başlangıç kodu en az bir vakada başarısız olur (TA denetiminin aynısı).

## 7. Alıştırma formatları

1. **Fonksiyon vakaları:** `call` + `expected` (mevcut).
2. **Çıktı tahmini:** `ReviewQuestion` modeliyle çoktan seçmeli ("Bu kod ne yazdırır?"), özellikle event loop sırası, `this`, hoisting, `==` tuzakları.
3. **Konsol çıktısı eşleştirme:** `expectLogs` (yeni).
4. **Hatayı düzelt:** bozuk kod + vakalar.
5. **DOM görevi:** fixture HTML + `expect(selector).property`.
6. **Kod okuma:** kısa kod, soru, cevap + gerekçe.
7. **Refactor:** ES5 benzeri kodu modern JS'e çevir (vaka davranışı korur).
8. **Mini proje adımı:** `ProjectStep` modeli (var).

## 8. TypeScript Academy ile çakışma ve ayrım

| Konu | JavaScript Academy | TypeScript Academy |
| --- | --- | --- |
| Dil çekirdeği, closure, prototip, async, event loop | **Burada öğretilir** | Önkoşul, tekrar edilmez |
| Modüller, Node, DOM, tarayıcı API'leri | **Burada** | Tür açısından (`lib.dom` tipleri, `@types/node`) |
| Tür sistemi (generic, narrowing, utility types, `tsconfig`) | Yok | **Burada** |
| Test | `node:test` temel | Tür testleri, Vitest/Playwright tip desteği |
| Çalıştırma | Mevcut JS sandbox | Aynı editör, TS derlemeli |

Öneriler:
- **Tek editör bileşeni** iki akademiyi de besler (JS dalında derleme atlanır).
- TA'nın Modül 2 "TypeScript temelleri" bölümü, TS Academy'ye link verilecek şekilde sadeleştirilebilir (TA planına sonradan müdahale gerektirir, bu araştırmada yapılmadı).
- Çakışma riski: TA içindeki "async/await, Promise, modüller" dersleri JS Academy ile yinelenir. Çözüm: TA bunları tekrar etmek yerine ilgili JS dersine yönlendirir.
- Node'un yerleşik tür soyma (type stripping) özelliği, `.ts` dosyalarını doğrudan çalıştırma konusunda sürüm/bayrak durumu **[doğrulanmadı]**; iki akademi arasındaki köprü ders konusu olabilir, yazmadan önce nodejs.org'dan kontrol edilmeli.

## 9. Riskler

| Risk | Etki | Azaltma |
| --- | --- | --- |
| İstemci tarafı değerlendirme sahte geçilebilir | XP/yıldız güvenilmez | Faz 1'de XP yok (TA gibi); liderliğe girmez. Sunucu değerlendirmesi Faz 4 |
| DOM iframe sonsuz döngüde sekmeyi dondurur | Kullanıcı deneyimi | POC + döngü koruma; Worker+sanal DOM yedek |
| `unsafe-eval` zorunlu (sandbox CSP) | Yalnız iframe içi, opak origin, ağ kapalı | Mevcut tasarım; ana sayfa CSP'sini gevşetme |
| Bellek bombası (`'a'.repeat(1e9)`) sekmeyi çökertir | Kullanıcı kendi sekmesini kaybeder | Kabul edilebilir; uyarı metni; sonuç sunucuya güvenilmez zaten |
| Sürüm eskimesi (ES2026/27, Temporal, Node 22 EOL) | Yanlış bilgi | `edition` + `verifiedAt`; Temporal yalnız doğrulanınca |
| Ders hacmi (60–70 ders) yazım maliyeti | Takvim | Faz 1 sonunda yayın, DOM/Node sonra |
| Public repo + CI'da Node sürümü (22) | EOL 30.04.2027 | CI'yı 24'e almayı ayrı işte öner |
| Node derslerinin tarayıcıda çalışmaması | Öğrenci beklentisi | Net "yerelde çalıştır" etiketi, Go playground notundaki gibi |
| İçerik, uydurma API riski | Yanlış ders | Her API için MDN/ECMA linki ve çözüm doğrulama betiği |

## 10. Açık sorular (Hakan için)

1. **XP/ilerleme:** JS Academy ilk sürümde ilerleme/XP'siz (TA gibi) çıksa olur mu, yoksa sunucu değerlendirmesi şart mı? (Efor farkı: ~1 hafta vs. ~3 hafta+.)
2. **Hedef sürüm:** Derslerde Node 24 LTS mi, 26 LTS mi? ES2026 özelliklerini ana akışta mı, "Yeni" kutusunda mı?
3. **DOM sandbox:** POC'yi önce yapıp A/B seçeneğini sonuca göre mi seçelim?
4. **Node dersleri:** İlk fazda yalnız "yerelde çalıştır" yeterli mi, yoksa Node runner'ı da planda mı?
5. **Kapsam sırası:** Faz 1'de (saf JS, DOM'suz) yayın, ardından DOM, makul mü? Kodlama sırası talimatına göre bu akademi, Python → Flutter/Dart → **JS** → TS sırasında geliyor; TS'ten önce biten JS editör genellemesi TS için de zemin olur.
6. **TA Modül 2:** TS temelleri dersleri TS Academy hazır olunca ona yönlendirilsin mi?

## 11. Birincil kaynaklar

- [ECMA-262 / TC39 proposals](https://github.com/tc39/proposals), [Ecma International](https://ecma-international.org/)
- [MDN JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
- [Node.js releases](https://nodejs.org/en/about/releases/), [Release schedule](https://github.com/nodejs/Release)
- [Node.js belgeleri](https://nodejs.org/docs/latest/api/), [`node:test`](https://nodejs.org/api/test.html)
- İkincil (sürüm teyidi gerekir): InfoWorld, pawelgrzybek.com, braindetox.kr yazıları (ES2026 ve Temporal durumu)

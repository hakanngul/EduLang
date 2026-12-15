# Python Academy · Araştırma ve uygulama planı

**Durum:** Yalnızca araştırma. Kod, seed veya şema değişikliği yok. 15.12.2026 tarihinde repo ve resmî kaynaklar incelenerek hazırlandı. Doğrulanamayan her şey "(doğrulanmadı)" ile işaretli; efor rakamları tahmindir, ölçüm değildir.

## 1. Özet ve öneri

- **Python hedef sürümü: 3.14.** Pyodide 314.0.8 (13.11.2026) Python 3.14 taşıyor; sunucu runner'ı ile tarayıcı aynı sürümde davranır. 3.14 desteği 2030-10'a kadar sürüyor. Python 3.15 yayında (2026-10-09, son sürüm 3.15.3, 08.12.2026) ama Pyodide henüz 3.15'e geçmedi (doğrulanmadı: 3.15 tabanlı Pyodide yok gibi görünüyor). 3.15'e geçiş, Pyodide yetişince tek satırlık sürüm kararı olmalı; dersler sürüme özgü davranışa dayanmamalı.
- **Çalıştırma: iki katmanlı (hibrit), aşamalı.** Faz 1'de mevcut Docker runner'a `python` profili eklenir; sonuç sunucuda doğrulanır, XP/yıldız Rust ve Go ile aynı yoldan verilir. Faz 2'de Pyodide (Web Worker) serbest "oyun alanı" ve anında ön kontrol olarak eklenir, sunucu yükünü azaltır. Gerekçe §5'te.
- **Şema değişikliği gerekmez.** `Course.language='python'`, mevcut `Module`/`Lesson` yapısı ve `Lesson.tests` (JSON) yeter. Yeni olan: test formatı (§6), `/python` rotaları, `/api/python/calistir`, Monaco `python` dili, ana sayfa/README güncellemesi.
- **Kapsam önerisi:** 3 yol, 15 modül, yaklaşık 72 ders (Go: 78, Test Otomasyonu: 66 ders). İlk yayın: Python Temelleri (6 modül, ~30 ders).
- **Toplam efor (tahmin):** tek geliştirici için 3–4 hafta (Faz 1 + içerik), Pyodide fazı +1 hafta. Ayrıntı §8.

## 2. Mevcut durum (repodan)

- Python şu an yalnızca ana sayfada "Python Academy · YAKINDA" kartı (`app/page.tsx`, `tone:'python'`) ve README'de "hazırlık aşamasında" cümlesi. Ders, rota, seed yok.
- Veri modeli (`prisma/schema.prisma`): `Course{id,title,description,language}` → `Module{position}` → `Lesson{slug, explanation, objectives[], example, exercise, starter, hints[], solution, tests(String), xp, minutes}`. Tek dosyalı ders. `sources` (`DocumentationSource`) ile kaynak/sürüm/doğrulama tarihi tutulur. `GameChallenge.language` tamir oyunları için ayrı dil alanı taşır.
- Seed: `prisma/seed.mjs` dil başına `.mjs` içeri aktarır (`go-course.mjs`, `test-automation-*.mjs`). Aynı kalıp: `python-course.mjs` + `python-*.mjs`.
- Çalıştırma örnekleri:
  - **Rust:** `runner/server.mjs`, `POST /run {code}` → `{ok,output,diagnostics}`. Geçici Docker container, ağ kapalı, salt okunur kök, CPU/bellek/süre/çıktı sınırı (32 KiB), aynı anda en fazla 3 iş, kuyruk 6. Test kararı sunucuda. Dağıtım ve sınırlar `docs/runner-isolation.md`'de; ayrı makine henüz tanımlı değil.
  - **Go:** `app/api/go/calistir/route.ts`, kullanıcı kodunu play.golang.org'a gönderir; testler `func init()` + rastgele marker satırlarıyla sunucuda eklenir ve stderr'den okunur. Hakan Go'yu şimdilik dış hizmette tutmaya karar verdi.
  - **Test Otomasyonu:** tarayıcıda, `sandbox="allow-scripts"` iframe + CSP `connect-src 'none'` + Web Worker + vaka başına zaman aşımı (`lib/ta-runner.ts`). **İlerleme kaydedilmez** (istemci kararı güvenilmez), XP verilmez.
- Ortak altyapı (yeniden kullanılır): `rateLimit`, `acquireRunnerLease/releaseRunnerLease`, `recordLessonResult` (XP, 3 aşamalı yıldız, günlük/haftalık bonus), `awardAchievements`, `allowedOrigin`, `readJson`.
- Genelleme gereken yerler: `app/dersler/[slug]/page.tsx` (`isGo`/`isTa` bayrakları), `components/editor.tsx` (`language:'rust'|'go'`, tema), `components/academy-showcase.tsx` (slayt tipi), `lib/game-repair.ts` (`runRepair` dil dallanması), kaynaklar sayfası dil rozeti (`.resource-language.go` CSS), ana sayfa sayaçları.
- Monaco: `scripts/prepare-editor.mjs` tüm `monaco-editor/min` klasörünü kopyalıyor; Python sözdizimi vurgusu Monaco'nun yerleşik basic-languages'inde var (doğrulanmadı: kopyalanan `/vendor/monaco` içinde `basic-languages/python` yolu çalışırken kontrol edilmeli).

## 3. Hedef kitle

1. **Sıfırdan başlayanlar** (ana kitle): hiç kod yazmamış, Türkçe kaynak arayan öğrenciler; "Python ile veri/otomasyon" motivasyonu.
2. **Başka dilden gelenler** (JS/Go/Rust öğrencileri): Python'un farklarını hızla görmek isteyen, "hızlı geçiş" modülleri.
3. **Test/veri/otomasyon odaklılar:** Test Otomasyonu Academy ile komşu; `pytest` ve betik yazma ilgisi.

Önkoşul yok. Türkçe anlatım, İngilizce terimler özgün kalır (Hakan'ın proje tercihi): `list comprehension`, `decorator`, `generator`.

## 4. Müfredat önerisi (15 modül · ~72 ders)

Ders başına hedef 10–20 dk. Her derste: amaç, kısa açıklama, çalışan örnek, alıştırma, saklı test, 2+ ipucu, çözüm gerekçesi, resmî kaynak (sürüm + tarih).

### Yol 1 · Python Temelleri (6 modül, ~30 ders)

| # | Modül | İçerik |
| --- | --- | --- |
| 1 | Başlangıç | `print`, değişkenler, temel türler, `input`, aritmetik, f-string, yorumlar |
| 2 | Akış kontrolü | `if/elif/else`, karşılaştırma, `and/or/not`, `while`, `for`, `range`, `break/continue` |
| 3 | Veri yapıları | `list`, `tuple`, `dict`, `set`, dilimleme (slicing), sıralama, değiştirilebilir/değiştirilemez |
| 4 | Fonksiyonlar | parametre, varsayılan/anahtar kelime argümanları, `*args/**kwargs`, kapsam (scope), `lambda`, docstring |
| 5 | Stringler ve dosya mantığı | string metotları, biçimlendirme, `split/join`, `pathlib` ve dosya okuma/yazma (sanal dosya sistemi), `csv` |
| 6 | Hata yönetimi ve proje | `try/except/else/finally`, istisna türleri, `raise`, küçük komut satırı projesi (görev listesi) |

### Yol 2 · Orta Seviye Python (5 modül, ~24 ders)

| # | Modül | İçerik |
| --- | --- | --- |
| 7 | Pythonic kod | `list/dict/set comprehension`, `enumerate`, `zip`, `sorted(key=)`, unpacking, `any/all`, `collections` |
| 8 | Nesne yönelimli | sınıflar, `__init__`, kalıtım, `@property`, `@dataclass`, `__repr__/__eq__`, özel metotlar |
| 9 | İleri dil özellikleri | `iterator`, `generator`, `yield`, `decorator`, `context manager`, `functools`, `itertools` |
| 10 | Tip ipuçları ve kalite | `typing`, `Optional`/`|` sözdizimi, `Protocol`, `mypy` mantığı, okunabilirlik, PEP 8 |
| 11 | Test ve hata ayıklama | `assert`, `unittest`/`pytest` temelleri, fixture, parametrize, `logging`, `pdb` mantığı |

### Yol 3 · Veri ve Otomasyon (4 modül, ~18 ders)

| # | Modül | İçerik |
| --- | --- | --- |
| 12 | Standart kütüphane | `datetime`, `json`, `re`, `math/statistics`, `random` (sabit seed), `argparse` |
| 13 | Veri işleme | `csv`/`json` ile temizleme, gruplama, `Counter`, giriş: `numpy`/`pandas` (yalnız Pyodide'da yüklü; runner'da yok, bkz. risk) |
| 14 | Otomasyon ve ağ | dosya/metin otomasyonu, `requests` kavramı (gerçek ağ yok: sahte yanıtlarla), API tüketimi mantığı, `asyncio` giriş |
| 15 | Bitirme | `venv`/`pip`/`pyproject.toml` (anlatım, çalıştırma yok), proje yapısı, 2 bitirme projesi |

**Sonraya bırakılanlar** (Go'nun framework yolları gibi "yerelde çalıştır" modeliyle, ayrı faz): FastAPI, Flask, Django, SQLAlchemy. Tarayıcı/runner'da çalıştırılamaz; Go Gin/Echo modeli gibi iş kuralını standart kütüphaneyle sınayıp gerçek framework kodunu indirilebilir proje olarak sunmak mümkün.

**Proje yolu (öneri):** Yol 1 sonunda "Görev listesi CLI'si", Yol 2 sonunda "Kütüphane/envanter sınıfları + testler", Yol 3 sonunda "Log dosyası analizcisi" (`Project`/`ProjectStep` mevcut modeline uyar).

**Tamir (Kodu Onar) oyunları:** `GameChallenge.language='python'` ile 20–30 görev (kasıtlı hatalı kod → düzelt); `runRepair`'e python dalı eklenir. İlk lansmana şart değil.

## 5. Çalıştırma stratejisi: seçenekler

| | A. Pyodide (tarayıcı) | B. Mevcut runner'a `python` profili | C. Hibrit (öneri) |
| --- | --- | --- | --- |
| Çalışma yeri | İstemci, Web Worker | Mevcut Docker runner (ağ kapalı container) | Faz 1: B, Faz 2: + A |
| Karar sunucuda mı | **Hayır** (istemci sahteleyebilir) | **Evet** | Evet (gönderimde B, çalıştırmada A) |
| XP/yıldız/liderlik | Güvenilir verilemez (TA'daki gibi kaydedilmez) | Rust/Go ile aynı | B ile aynı |
| Sunucu maliyeti | Yok | Container başına ~CPU/bellek; eşzamanlılık 3 | Faz 2 sonrası B yükü düşer |
| Güvenlik | Tarayıcı sandbox'ı + CSP; sunucuya zarar yok | Docker sertleştirme (mevcut); runner sunucu uygulamasından ayrılmalı | İkisi de |
| İlk yükleme | Ağır (§aşağı) | Yok | A katmanında ağır, lazy yüklenir |
| Kütüphane | `numpy`, `pandas`, `matplotlib`, `pytest`, `requests` (stub) hazır paketler | İmajda ne kurarsak; ağ kapalıyken `pip` yok, önceden kurulu olmalı | İkisinin paket listesi eşleşmeli |
| Kısıtlar | Thread/multiprocessing/socket çalışmaz; `time.sleep` bloklar; `input()` özel işlem ister | Tam CPython; `subprocess`/ağ için container kuralları | |
| Sonsuz döngü | `worker.terminate()` ile sonlandırma (genel Worker davranışı) | Süre sınırı (`timeout`) | |

Pyodide hakkında doğrulananlar (pyodide.org belgeleri, 13–15.12.2026):

- Güncel kararlı sürüm **314.0.8** (13.11.2026), Python 3.14. Sürüm numarası Python minor'una bağlı (314.x).
- Web Worker'da çalışması için **module worker** gerekir (classic `importScripts` desteklenmez).
- `pyodide.setInterruptBuffer()` ile `KeyboardInterrupt` gönderme **SharedArrayBuffer** ister ve sayfanın bunun için gereken güvenlik başlıklarıyla (cross-origin isolation, COOP/COEP) sunulmasını gerektirir. Bu başlıklar üçüncü taraf gömmelerini (CDN, iframe) kırabilir; mevcut `next.config.ts`'de bu başlıklar yok. **Öneri:** interrupt'a güvenme, zaman aşımında worker'ı öldürüp yeniden başlat (state kaybı kabul edilebilir).
- `threading`/`multiprocessing` import edilir ama çalışmaz; soketler çalışmaz.
- Hazır paketler (listeden): numpy 2.4.6, pandas 3.0.2, matplotlib 3.10.8, pytest 9.0.2, requests 2.33.1 (ağ yok), mypy 1.19.1, pydantic, sqlalchemy. Pure-Python wheel'ler `micropip` ile PyPI'dan gelir (ağ gerektirir; üretimde gereksiz, paketler önceden self-host edilmeli).
- Barındırma: jsDelivr CDN önerilir (tarayıcı önbelleği); kendi sunucudan sunmak için doğru WASM MIME ve CORS başlıkları yeter. Tam dağıtım 200+ MB, çekirdek çok daha küçük. **İlk yükleme boyutu/süresi ölçülmedi (doğrulanmadı);** Faz 2 başında Safari/mobilde ölçülmeli. Lazy yükleme ve "Python'u hazırla" ilerleme göstergesi şart.
- Stack switching Safari iOS'ta çalışıyor ama iOS 18.0–18.5 desteği düştü (314.0.8 notu) → eski iOS'ta uyarı gerekebilir.

**Neden hibrit/öneri B önce:**
1. EduLang'ın değer önermesi sunucu doğrulamalı ilerleme (XP, yıldız, liderlik, günlük bonus). Salt Pyodide bunu veremez; TA Academy bu yüzden "ilerleme kaydedilmez" modunda ve bu zaten bir ürün eksiği.
2. Runner altyapısı (lease, rate limit, log, sağlık denetimi, `docs/runner-isolation.md`) var; Python Rust'tan daha basit: derleme adımı yok, süre ~saniyenin altı (tahmin), sadece imaj ve komut değişir.
3. Pyodide sonradan **eklenir**; test formatı iki ortamda aynı olacağı için içerik yeniden yazılmaz.

**B'nin riskleri:** runner henüz ayrı makinede değil; Python kodu yürüten bir yüzey eklemek, Rust'taki mevcut riski büyütür (ek imaj, ek dil, daha serbest stdlib: `os`, `subprocess`, `socket`). Container sertleştirmesi (ağ yok, salt okunur kök, kullanıcısız, cap drop, seccomp) aynı kalmalı ve **üretimde ayrı makine** şartı Python için de geçerlidir. Hakan'ın "runner-sız academy canlıya alma" kuralı buraya aynen uygulanır: Python, runner'ı canlıda doğrulanana kadar yayınlanmamalı. Alternatif: Faz 2'yi (Pyodide) öne alıp Python'u "ilerleme kaydedilmez" önizleme olarak açmak; bu en hızlı ama TA'daki ürün eksiğini tekrarlar.

## 6. Alıştırma ve test formatı

Hedef: içerik, çalıştırıcıdan bağımsız tek format; hem sunucu runner'ı hem Pyodide aynı JSON'u yürütür. Mevcut TA formatına (`{call, expected, throws}`) ve Go formatına (`{fn,args,expected}`) yakın.

`Lesson.tests` (JSON string), `mode` alanıyla:

- `mode:"function"`: `{"mode":"function","checks":[{"call":"topla(2,3)","expected":"5"},{"call":"bol(1,0)","throws":"ZeroDivisionError"}]}` Harness, kullanıcı kodundan sonra her `call`'ı çalıştırır, `repr()` çıktısını **rastgele marker** satırlarıyla (Go'daki kalıp) stdout'a yazar; sunucu marker aralığını ayrıştırır. Kullanıcı `print` çıktısı marker'ı taklit edemez (marker sunucuda üretilir, istekte gizli).
- `mode:"stdout"`: `{"mode":"stdout","stdin":"3\n4\n","expected":"7\n"}` Program çıktısını karşılaştırır (`input()` için stdin sunucuda verilir). Başlangıç dersleri için.
- `mode:"pytest"`: yalnız Yol 2 modül 11 ve sonrası; saklı `test_*.py` kullanıcı koduyla birlikte `pytest -q` çalıştırır, sonuç JSON raporuyla okunur. İmajda `pytest` önceden kurulu olmalı.
- Ortak alanlar: `timeoutMs`, `seed` (random derslerinde `random.seed` sunucudan), `files` (sanal dosya sistemi için ders başına tohumlanan dosyalar; yazma geçici dizine).

Ders alıştırma türleri: kod yaz, hatayı düzelt, çıktıyı tahmin et (çalıştırmadan, çoktan seçmeli), kod okuma/refactor, mini proje adımı. `review-questions` ile aralıklı tekrar kartları mevcut yapıyla eklenir.

İçerik doğrulama betiği (`scripts/check-python-curriculum.mjs`, TA'daki `check-test-automation.mjs` gibi): şema alanları, benzersiz slug, kaynak URL'leri, **her çözümün tüm checks'i geçmesi, başlangıç kodunun en az birini kaçırması** (CPython ile çalıştırarak, ağsız). CI'ya eklenebilir (CI ortamında `python3` kurulu; sürüm 3.14'e sabitlenmeli: doğrulanmadı, `actions` yerine mevcut manuel checkout hilesi nedeniyle `python` kurulumu ayrıca çözülmeli).

## 7. Mevcut modele uyum

| Alan | Uyum | Yapılacak |
| --- | --- | --- |
| `Course/Module/Lesson` | Doğrudan | 3 kurs (`python-temeller`, `python-orta`, `python-veri`), `language='python'` |
| `Lesson.tests` | String JSON, serbest | `mode` formatı (§6); DB değişikliği yok |
| Tek dosyalı ders | Yeterli (Yol 1–3) | Çok dosyalı yalnız `pytest` modülü ve proje adımları için gerekirse `files` alanı; model değişmez |
| `DocumentationSource` | Doğrudan | `docs.python.org/3.14/` bağlantıları, sürüm 3.14, doğrulama tarihi |
| `Project/ProjectStep` | Doğrudan | 3 proje (§4) |
| `GameChallenge.language` | Doğrudan | `python` repair görevleri (Faz 3) |
| Seed | `python-*.mjs` + `seed.mjs` import | (courseId, position) kayması PR #7 ile giderildi |
| Rota/UI | Go'yu kopyala-genelle | `/python`, `/python/dersler`, `/python/oyun-alani`, `/api/python/calistir`; `[slug]` sayfasında dil→bileşen eşlemesi (`isGo/isTa` yerine map); editör `language` ve tema; ana sayfa "YAKINDA"→"AÇIK", `academy-showcase` slaytı, README, kaynaklar rozet CSS |
| `lib/gamification` | Değişmez | `recordLessonResult` olduğu gibi |
| Rate limit/lease | Değişmez | `python-run` anahtarı |
| Runner | Genişletilir | `runner/server.mjs`: `language`/`profile` alanı; ayrı imaj (python:3.14-slim tabanlı, `pytest` önceden kurulu; imaj adı doğrulanmadı), stdin desteği, çıktı limiti, `timeout -k` |

## 8. Efor tahmini (tek geliştirici, tahmin; ölçüm değil)

| İş | Süre |
| --- | --- |
| Runner `python` profili + imaj + güvenlik testleri (sonsuz döngü, bellek, çıktı, `socket`/`subprocess`/dosya denemesi) | 2–3 gün |
| `/api/python/calistir` + test harness (marker, stdin, pytest modu) + hata mesajı Türkçeleştirme (`SyntaxError`/`Traceback` → ipucu) | 2–3 gün |
| UI: rotalar, editör dili/tema, ana sayfa/showcase/README, Monaco Python kontrolü | 2 gün |
| Doğrulama betiği + CI | 1 gün |
| İçerik: Yol 1 (~30 ders) | 4–5 gün |
| İçerik: Yol 2 + Yol 3 (~42 ders) | 6–8 gün |
| Faz 2 Pyodide: worker, lazy yükleme, `input()`, ağ kapalı CSP, ölçüm, mobil/Safari testi | 4–5 gün |
| Faz 3: tamir oyunları, projeler, framework "yerelde" yolları | 4–6 gün |

Toplam Faz 1 ≈ 3 hafta (içerik ajanlarla paralelleşirse daha kısa; içerik doğrulaması ve gözden geçirme darboğaz). Ders yazımı hızlı, ama her çözümün çalıştırılıp doğrulanması ve Türkçe kalite incelemesi zaman alır. İçerik "Taslak" olarak işaretlenip (TA'daki gibi) yayın öncesi gözden geçirilmeli.

## 9. Riskler

1. **Runner güvenliği:** Python stdlib'i (`os`, `subprocess`, `socket`, `ctypes`) Rust'tan daha geniş yüzey. Ağ kapalı, salt okunur kök, kullanıcısız, `no-new-privileges`, bellek/süreç sınırı şart; `RLIMIT_NPROC`/fork bomb testi. Üretimde runner ayrı makine, mümkünse gVisor (`runsc`) zorunlu (mevcut `RUNNER_REQUIRE_HARDENED_RUNTIME`).
2. **Kapasite:** runner aynı anda 3 iş; Python kısa sürse de yoğunlukta kuyruk dolar (6 bekleyen, sonrası reddedilir). Faz 2 Pyodide yükü azaltır; bu da öneriyi destekler. Eşzamanlılık değerlerini Python için ölçerek ayarla.
3. **Pyodide ilk yükleme maliyeti ve mobil bellek** (ölçülmedi). Tarayıcıda hâlâ güvenilmez sonuç: istemci tarafı sonuçtan XP verilmez.
4. **İki ortam farkı:** Pyodide ile CPython arasında davranış farkları (thread, `time.sleep`, dosya sistemi, `input`). Her ders iki ortamda da çalışmalı; farklı olanlar `runnerOnly` bayrağıyla işaretlenmeli.
5. **Sürüm kayması:** 3.14 ↔ 3.15, Pyodide 3.15'e geçince. Dersler `f-string`/`match`/`typing` gibi stabil özelliklere dayanmalı; 3.14 yeniliklerini (örn. template string literals, ertelenmiş annotation değerlendirmesi) ayrı "yeni özellikler" dersine koy ve yazarken 3.14 "What's new" belgesine karşı doğrula.
6. **Paket kullanımı:** `numpy`/`pandas` runner'da yok; `pip` ağ gerektirir. Modül 13 ya Pyodide'e bağlı ya da imaja önceden kurulacak (imaj büyür, güvenlik yüzeyi artar). Öneri: Faz 1'de standart kütüphane ile sınırlı, veri bilimi Faz 2'de Pyodide'e özel.
7. **Hata mesajı kalitesi:** Python traceback'leri İngilizce ve uzun; Türkçe ipucu eşleştirme (`NameError`, `IndentationError`, `TypeError`...) yazmak ayrı iş, öğrenme deneyiminin kalbi.
8. **İçerik doğruluğu:** Ders çözümleri kendi sürümümüzde (3.14) çalıştırılmadan yayınlanmamalı; "Taslak" etiketi ve doğrulama betiği bunun için.
9. **CI:** Repo SHA-256 nesne biçiminde, `actions/checkout` çalışmıyor; Python kurulumunu/`pytest` doğrulamasını mevcut manuel workflow'a eklemek ek iş (e2e zaten yok).

## 10. Açık sorular (Hakan'a)

1. Faz 1'de sunucu doğrulamalı (runner) yol mu, yoksa hızlı çıkış için Pyodide-önizleme (ilerleme kaydedilmez) mi? Öneri: runner (B), Pyodide sonra.
2. Runner için ayrı makine ne zaman? Python canlıya çıkışı buna bağlı olmalı mı (Rust için de kural: runner-sız academy canlıya alınmaz)?
3. Python 3.14 mı 3.15 mi hedef? Öneri: 3.14 (Pyodide ile aynı), 3.15'e Pyodide yetişince geç.
4. Kapsam: 15 modül/72 ders ile mi başlayalım, yoksa Yol 1 (30 ders) ilk sürüm mü? Öneri: Yol 1 ile çık.
5. Framework yolları (FastAPI/Flask/Django) isteniyor mu? Go'daki gibi indirilebilir proje + iş kuralı alıştırması mı?
6. `numpy`/`pandas` dersleri hedef mi? Öyleyse Pyodide'e bağımlı olurlar.
7. Başka akademilerin (JS, TS, Flutter/Dart) çalıştırıcı kararı ortak mı alınmalı? Pyodide worker altyapısı JS/TS için de yeniden kullanılabilir.

## 11. Uygulama sırası (kapılar)

1. Bu planı onayla; açık soruları (özellikle 1–3) kapat.
2. Test formatı + `check-python-curriculum.mjs` + 3–5 örnek ders (çalışan dikey dilim).
3. Runner `python` profili ve güvenlik testleri; **geçmeden** kullanıcı kodu açılmaz.
4. `/api/python/calistir`, rotalar, editör; Yol 1 içeriği "Taslak" olarak seed.
5. Gözden geçirme ve ana sayfada "AÇIK"; Yol 2–3 sırayla.
6. Faz 2 Pyodide oyun alanı; Faz 3 tamir oyunları, projeler, framework yolları.

## Kaynaklar

- [Status of Python versions](https://devguide.python.org/versions/) (3.14 destek sonu 2030-10, 3.15 yayın 2026-10-09)
- [Python downloads](https://www.python.org/downloads/) (3.15.3, 08.12.2026)
- [PEP 745, Python 3.14 release schedule](https://peps.python.org/pep-0745/)
- [Pyodide changelog](https://pyodide.org/en/stable/project/changelog.html) (314.0.8)
- [Pyodide: Web Worker kullanımı](https://pyodide.org/en/stable/usage/webworker.html)
- [Pyodide: keyboard interrupts](https://pyodide.org/en/stable/usage/keyboard-interrupts.html)
- [Pyodide: indirme ve dağıtım](https://pyodide.org/en/stable/usage/downloading-and-deploying.html)
- [Pyodide: yerleşik paketler](https://pyodide.org/en/stable/usage/packages-in-pyodide.html)
- [Pyodide: WebAssembly kısıtları](https://pyodide.org/en/stable/usage/wasm-constraints.html)
- [Python 3.14 What's new](https://docs.python.org/3.14/whatsnew/3.14.html)

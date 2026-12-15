# ISTQB CTFL içerik doğrulaması (15.12.2026)

**Kaynak:** ISTQB CTFL Syllabus v4.0.1 (resmî PDF: https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf; sayfa: https://www.istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0). Müfredattan metin kopyalanmadı; anlatımlar özgündür.

## Doğrulananlar
- Bölüm yapısı: 1 Test temelleri · 2 SDLC boyunca test · 3 Statik test · 4 Test analizi ve tasarımı · 5 Test faaliyetlerinin yönetimi · 6 Test araçları.
- Öğrenme hedefi kimlikleri ve K seviyeleri: Bölüm 1–4 ve 5.1.1–5.3.2 syllabus metninden okundu.
- Kapsam kuralları: EP kapsamı (geçersiz bölümler dahil), 2/3 değerli sınır değer, karar tablosu (uygulanabilir sütunlar), durum geçişi (tüm durumlar < geçerli geçişler < tüm geçişler), %100 dal kapsamı ⇒ %100 deyim kapsamı.
- Beş test seviyesi, beş gözden geçirme faaliyeti, dört gözden geçirme türü, yedi test ilkesi, dört tahmin tekniği (üç nokta: E=(a+4m+b)/6, SD=(b−a)/6), metrik kategorileri.

## Doğrulanamayanlar (derslerde "Taslak" etiketi kalır)
- 5.3.3, 5.4.1, 5.5.1, 6.1.1, 6.2.1 öğrenme hedefi kimlik/K seviyeleri (metin bu oturumda tam okunamadı). Etkilenen dersler: `ta-istqb-hata-raporu`, `ta-istqb-otomasyon-fayda-risk`, `ta-istqb-otomasyon-adayi`.
- Resmî Türkçe karşılıklar (Turkish Testing Board sözlüğü) doğrulanamadı; derslerdeki Türkçe terimler bu kursun kendi karşılıklarıdır, İngilizce asıl terim parantez içinde verilir. Sözlük kaynağı bu yüzden Taslak kalır.

## Düzeltme
Mevcut 13 dersin içeriği syllabus ile çelişmiyordu; yapısal eksikler (1.1, 1.4, 1.5, 2.1, 2.2.2, 2.3, 4.5, 5.1.3, 5.1.5–5.1.7, 5.2.2–5.2.4, 5.3, 5.4–5.5, 6.2) 23 yeni dersle kapatıldı.

## Etiket mekanizması
Şema/migration yok: `Lesson.tests` JSON alanına `meta.istqb = { syllabus, section, lo[], k, verified }` yazılır (`prisma/istqb-helpers.mjs`). UI rozeti `lib/ta-istqb.ts` ile okunur. `verified:false` olan derslerde rozet "Taslak" gösterir. Seed `(moduleId, position)` çakışmasını önlemek için ders pozisyonlarını +1000 kaydırır.

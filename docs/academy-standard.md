# Academy standardı

Her academy (Rust, Go, Test Otomasyonu, Python, …) bu listedeki bileşenlerin hepsini içerir.
Yeni academy eklerken önce `lib/academies.ts` (`academyRegistry`) ve `lib/academy-theme.ts` düzenlenir; menü ve ana sayfa kartları bu kayıttan türer.

## Zorunlu bileşenler

1. **Müfredat**: modüller ve dersler (`Course` → `Module` → `Lesson`), ilerleme ve XP sunucuda doğrulanır ve saklanır.
2. **Kod çalıştırma**: `runner/server.mjs` içinde dile ait profil, Rust runner ile aynı izolasyon (ağ yok, salt okunur, kaynak/süre sınırı). Çalıştırma API'si `app/api/<dil>/calistir`.
3. **Projeler**: en az 2 proje (`Project` + `ProjectStep`), `/projeler` sayfasında kendi grubu ve filtresi.
4. **Oyunlar / oyun alanı**: en az 1 oyun (`GameChallenge`, `language` = academy dili), `/oyunlar` filtresi ve `/<academy>/oyun-alani`.
5. **Açılış sayfası**: `/<academy>`; ortak `AcademyHero`, `PathCards`, `ResourcesSection` bileşenleri (`components/academy-landing.tsx`).
6. **Menü + ana sayfa**: Academy menüsünde giriş, ana sayfada kart, hero listesinde satır. Kaynak: `academyRegistry`.
7. **Tek renk kaynağı**: `lib/academy-theme.ts`. Kart rengi = sayfa rengi; sayfa içinde ayrıca renk yazılmaz.
8. **Kaynaklar bölümü**: yalnızca doğrulanmış resmi bağlantılar; doğrulanamayan "Taslak" işaretlenir.
9. **Seed + kontrol betiği**: `prisma/<dil>-course.mjs` (upsert) ve `scripts/check-<dil>-curriculum.mjs` (çözümleri gerçekten çalıştırıp beklenen çıktıyla karşılaştırır). Kontrol geçmeden seed çalıştırılmaz.
10. **Dürüst durum etiketi**: `live` yalnızca üretim runner'ı o dili çalıştırıyorsa; aksi halde `preview` ("ÖNİZLEME").

## Yeni academy kontrol listesi

- [ ] `academyRegistry` girişi + `academy-theme.ts` paleti
- [ ] Müfredat dosyası + seed + kontrol betiği geçiyor
- [ ] Runner profili + `/api/<dil>/calistir`
- [ ] `/projeler`, `/oyunlar`, `/liderlik`, `/panel`, arama ve kaynak sayfalarında dil eşlemesi (bilinmeyen dil Rust'a düşmemeli)
- [ ] Açılış sayfası, menü, ana sayfa kartı
- [ ] `npm run typecheck` ve `npm run build` geçiyor

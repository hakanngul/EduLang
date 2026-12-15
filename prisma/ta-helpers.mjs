// Test Otomasyonu Academy · ortak ders yardımcıları.
// Statik içerik: bu derslerin kodu henüz sunucuda çalıştırılmaz (bkz. docs/test-automation-academy-plan.md, MVP sınırı).
// Kaynak sürümleri yayın öncesi doğrulanmalıdır; edition alanı bunu açıkça belirtir.
export const r = String.raw;

const pwDraft = 'Taslak · Playwright 1.66 hedefli, yayın öncesi sürüm doğrulaması bekliyor';
const bddDraft = 'Taslak · playwright-bdd 9.2 hedefli, yayın öncesi sürüm doğrulaması bekliyor';
const tsDraft = 'Taslak · TypeScript 5.9 hedefli, yayın öncesi sürüm doğrulaması bekliyor';
const webDraft = 'Taslak · yayın öncesi sürüm doğrulaması bekliyor';

export const pw = (title, path) => [`Playwright · ${title}`, `https://playwright.dev/docs/${path}`, pwDraft];
export const bdd = (title, path) => [`playwright-bdd · ${title}`, `https://github.com/vitalets/playwright-bdd/blob/main/docs/${path}`, bddDraft];
export const ts = (title, url) => [title, url, tsDraft];
export const web = (title, url) => [title, url, webDraft];

export function taLesson(moduleId, slug, title, summary, explanation, objectives, config) {
  const { exercise, starter, hints, solutionText, solutionCode, example, checks, sources, minutes = 20 } = config;
  return {
    moduleId, slug, title, summary, minutes, xp: 40, explanation, objectives, example,
    exercise, starter, hints,
    solution: `${solutionText}\n\n\`\`\`ts\n${solutionCode}\n\`\`\``,
    // Statik ders: sunucu tarafı değerlendirme yok. checks yalnızca ileride runner eklendiğinde kullanılacak beklentileri belgeler
    // (scripts/check-test-automation.mjs bunları yerelde çalıştırarak doğrular).
    tests: { mode: 'static', checks },
    sources,
  };
}

/** Test Otomasyonu öğrenme yolları: mevcut modül id'lerinden türetilir (veri/seed değişmez). */
export type TaPath = { id: string; title: string; blurb: string; match: (moduleId: string) => boolean }

export const taPaths: TaPath[] = [
  { id: 'test-dusuncesi', title: 'Test düşüncesi ve ISTQB', blurb: 'Test piramidi, iyi assertion ve ISTQB CTFL v4.0 temelli test bilgisi.', match: (m) => m === 'ta-test-dusuncesi' || m.startsWith('ta-istqb-') },
  { id: 'typescript', title: 'TypeScript', blurb: 'Testleri yazarken ihtiyaç duyduğun TypeScript temelleri.', match: (m) => m === 'ta-typescript' },
  { id: 'playwright', title: 'Playwright', blurb: 'Proje kurulumu, locator, kullanıcı akışları, veri, fixtures, API ve oturum testleri.', match: (m) => ['ta-playwright-projesi', 'ta-locator', 'ta-akislar', 'ta-veri', 'ta-fixtures', 'ta-api', 'ta-oturum'].includes(m) },
  { id: 'bdd', title: 'BDD (playwright-bdd)', blurb: 'Gherkin senaryoları, BDD tasarımı, fixtures ve hooks.', match: (m) => m.startsWith('ta-bdd-') },
  { id: 'kararli-ci', title: 'Kararlı testler ve CI', blurb: 'Hata ayıklama, flaky testleri önleme, tarayıcı/erişilebilirlik ve CI mimarisi.', match: (m) => ['ta-hata-ayiklama', 'ta-kararlilik', 'ta-tarayici', 'ta-ci'].includes(m) },
]

export function groupTaModules<M extends { id: string }>(modules: M[]) {
  const used = new Set<string>()
  const groups = taPaths.map((p) => {
    const mods = modules.filter((m) => p.match(m.id))
    mods.forEach((m) => used.add(m.id))
    return { path: p, modules: mods }
  })
  const rest = modules.filter((m) => !used.has(m.id)) // yeni modül eklenirse kaybolmasın
  if (rest.length) groups.push({ path: { id: 'diger', title: 'Diğer modüller', blurb: '', match: () => false }, modules: rest })
  return groups.filter((g) => g.modules.length)
}

/** Bir modülün ait olduğu öğrenme yolu id'si (ders sayfasındaki "Derslere dön" için). */
export function taPathIdOf(moduleId: string): string | undefined {
  return taPaths.find((p) => p.match(moduleId))?.id
}

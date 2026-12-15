// Test Otomasyonu dersleri için tarayıcıda çalışan TypeScript editörü (Seviye 1).
// Yeni bir dersi açmak için slug'ını aşağıdaki listeye eklemek yeterli: ders verisi,
// seed ve check-test-automation betiği değişmez. Tüm derslere açmak için
// `isPlaygroundLesson` içinde `checks.length > 0` kontrolüne geçilebilir.
export type TaCheck = { call: string; expected?: unknown; throws?: boolean }

export const playgroundLessons: ReadonlySet<string> = new Set([
  'ta-test-piramidi',
  'ta-iyi-assertion',
  'ta-ts-fonksiyonlar-diziler',
  'ta-ts-async',
])

export function parseChecks(raw: string | null | undefined): TaCheck[] {
  try {
    const data = JSON.parse(raw ?? '')
    return Array.isArray(data?.checks) ? data.checks.filter((c: TaCheck) => typeof c?.call === 'string') : []
  } catch {
    return []
  }
}

export function isPlaygroundLesson(slug: string, checks: TaCheck[]) {
  return playgroundLessons.has(slug) && checks.length > 0
}

// Test Otomasyonu dersleri için tarayıcıda çalışan TypeScript editörü.
// Kural: vakası (checks) olan her ders editörle açılır; ders verisi, seed ve
// check-test-automation betiği değişmez. Bir ders tarayıcıda çalışamıyorsa
// (DOM/ağ/Playwright gerektiriyorsa) slug'ı playgroundExcluded'a eklemek yeterli.
export type TaCheck = { call: string; expected?: unknown; throws?: boolean }

export const playgroundExcluded: ReadonlySet<string> = new Set([])

export function parseChecks(raw: string | null | undefined): TaCheck[] {
  try {
    const data = JSON.parse(raw ?? '')
    return Array.isArray(data?.checks) ? data.checks.filter((c: TaCheck) => typeof c?.call === 'string') : []
  } catch {
    return []
  }
}

export function isPlaygroundLesson(slug: string, checks: TaCheck[]) {
  return !playgroundExcluded.has(slug) && checks.length > 0
}

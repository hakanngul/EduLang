// ISTQB etiketi: Lesson.tests JSON alanındaki meta.istqb (şema değişikliği yok; bkz. prisma/istqb-helpers.mjs).
export type IstqbTag = { syllabus: string; section: string; lo: string[]; k: string; verified: boolean }

export function parseIstqbTag(raw: string | null | undefined): IstqbTag | null {
  try {
    const t = JSON.parse(raw ?? '')?.meta?.istqb
    if (!t || typeof t.section !== 'string') return null
    return { syllabus: String(t.syllabus ?? 'CTFL v4.0.1'), section: t.section, lo: Array.isArray(t.lo) ? t.lo.map(String) : [], k: String(t.k ?? ''), verified: t.verified === true }
  } catch {
    return null
  }
}

export function istqbLabel(t: IstqbTag) {
  return `ISTQB ${t.syllabus} · Bölüm ${t.section}`
}

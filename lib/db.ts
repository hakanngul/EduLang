import { PrismaClient } from '@prisma/client'
const cache = globalThis as typeof globalThis & { academyDb?: PrismaClient }
export const db = cache.academyDb ?? new PrismaClient()
if (process.env.NODE_ENV !== 'production') cache.academyDb = db
export const courseLessons = (courseId = 'temeller') => db.lesson.findMany({
  where: { module: { courseId } },
  orderBy: [{ module: { position: 'asc' } }, { position: 'asc' }],
  select: { slug: true, title: true, summary: true, minutes: true, xp: true },
})

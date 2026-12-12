import { db } from '@/lib/db'
import { ResourceExplorer } from '@/components/resource-explorer'

export const metadata = { title: 'Kaynaklar' }

export default async function Resources() {
 const [sources, ecosystem] = await Promise.all([
  db.documentationSource.findMany({
   include: { lesson: { select: { title: true, slug: true, module: { select: { course: { select: { id: true, title: true, language: true } } } } } } },
   orderBy: [{ lesson: { module: { course: { title: 'asc' } } } }, { lesson: { title: 'asc' } }, { id: 'asc' }],
  }),
  db.ecosystemSource.findMany({ orderBy: { position: 'asc' } }),
 ])
 return <ResourceExplorer
  sources={sources.map(source => ({ id: source.id, title: source.title, url: source.url, edition: source.edition, verifiedAt: source.verifiedAt.toISOString(), lessonTitle: source.lesson.title, lessonSlug: source.lesson.slug, courseId: source.lesson.module.course.id, courseTitle: source.lesson.module.course.title, language: source.lesson.module.course.language }))}
  ecosystem={ecosystem.map(item => ({ slug: item.slug, name: item.name, category: item.category, description: item.description, url: item.url, verifiedAt: item.verifiedAt.toISOString() }))}
 />
}

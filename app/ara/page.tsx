import { db } from '@/lib/db'
import { SearchExplorer } from '@/components/search-explorer'

export const metadata = { title: 'Ara · EduLang' }
export default async function SearchPage({searchParams}:{searchParams:Promise<{q?:string|string[]}>}) {
 const raw = (await searchParams).q
 const initialQuery = typeof raw === 'string' ? raw.slice(0,80) : ''
 const [references,lessons] = await Promise.all([
  db.referenceEntry.findMany({orderBy:{title:'asc'},select:{slug:true,title:true,category:true,summary:true,keywords:true}}),
  db.lesson.findMany({select:{slug:true,title:true,summary:true,module:{select:{course:{select:{id:true,title:true,language:true}}}}},orderBy:{title:'asc'}}),
 ])
 return <SearchExplorer initialQuery={initialQuery} references={references} lessons={lessons.map(item=>({slug:item.slug,title:item.title,summary:item.summary,courseId:item.module.course.id,courseTitle:item.module.course.title,language:item.module.course.language}))}/>
}

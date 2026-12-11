import Link from 'next/link'
import { db } from '@/lib/db'
import { pathHref, pathIds, type PathId } from '@/lib/paths'

export async function PathNavigation({active,base}:{active:PathId;base:'/dersler'|'/panel'}) {
 const courses = await db.course.findMany({
  where:{id:{in:[...pathIds]}},select:{id:true,title:true},
 })
 const titles = new Map(courses.map(course=>[course.id,course.title]))
 return <nav className="course-tabs" aria-label="Öğrenme yolları">
  {pathIds.filter(id=>titles.has(id)).map(id=><Link key={id}
   href={pathHref(base,id)} aria-current={active===id?'page':undefined}
  >{titles.get(id)}</Link>)}
 </nav>
}

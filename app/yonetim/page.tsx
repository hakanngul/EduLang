import { notFound } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { ContentManager } from '@/components/content-manager'
export const metadata={title:'İçerik yönetimi'}
export default async function AdminPage(){
 const user=await currentUser()
 if(user?.role!=='ADMIN') notFound()
 const [courses,lessons,references,sources]=await Promise.all([
  db.course.findMany({select:{id:true,title:true,description:true},orderBy:{title:'asc'}}),
  db.lesson.findMany({select:{slug:true,title:true,summary:true,explanation:true,exercise:true,hints:true},orderBy:{title:'asc'}}),
  db.referenceEntry.findMany({select:{slug:true,title:true,category:true,summary:true,example:true,lessonId:true,sourceUrl:true,keywords:true},orderBy:{title:'asc'}}),
  db.documentationSource.findMany({select:{id:true,lessonId:true,title:true,url:true,edition:true},orderBy:{title:'asc'}}),
 ])
 return <div className="shell interior admin-page"><div className="eyebrow section-label"><span/> YÖNETİM</div><h1>İçerik yönetimi.</h1><p className="page-lead">Dersleri, kurs açıklamalarını, başvuru maddelerini ve resmî kaynakları düzenle. Güncellediğin kayıtlar doğrudan veritabanına yazılır.</p><ContentManager courses={courses} lessons={lessons} references={references} sources={sources}/></div>
}

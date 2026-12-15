import Link from 'next/link'
import {ArrowRight,BookOpen,CheckCircle2,Clock3} from 'lucide-react'
import {db} from '@/lib/db'
import {currentUser} from '@/lib/auth'
import {neonStyle} from '@/lib/academy-theme'
import {orderGoPaths} from '@/lib/go-paths'
export const metadata={title:'Go Dersleri | EduLang'}
export default async function GoLessons({searchParams}:{searchParams:Promise<{yol?:string}>}){
 const requested=(await searchParams).yol||'go-temeller'
 const [courses,user]=await Promise.all([db.course.findMany({where:{language:'go'},orderBy:{id:'asc'},select:{id:true,title:true}}),currentUser()])
 const orderedCourses=orderGoPaths(courses)
 const id=orderedCourses.some(c=>c.id===requested)?requested:'go-temeller'
 const course=await db.course.findUnique({where:{id},include:{modules:{orderBy:{position:'asc'},include:{lessons:{orderBy:{position:'asc'},select:{slug:true,title:true,summary:true,minutes:true,position:true}}}}}})
 const done=new Set(user?(await db.lessonProgress.findMany({where:{userId:user.id,lesson:{module:{courseId:id}}},select:{lessonId:true}})).map(x=>x.lessonId):[])
 const lessons=course?.modules.flatMap(m=>m.lessons)||[]
 return <main className="shell interior go-surface neon" style={neonStyle('go')}><div className="eyebrow section-label"><span/> GO ACADEMY / ÖĞRENME YOLU</div><nav className="go-tabs" aria-label="Go öğrenme yolları">{orderedCourses.map(c=><Link key={c.id} href={`/go/dersler?yol=${c.id}`} aria-current={id===c.id?'page':undefined}>{c.title}</Link>)}</nav><h1>{course?.title}</h1><p className="page-lead">{course?.description}</p><p className="small curriculum-total">{course?.modules.length} modül · {lessons.length} ders · {done.size}/{lessons.length} tamamlandı</p>{id.startsWith('go-')&&!['go-temeller','go-orta','go-ileri'].includes(id)&&<p className="small curriculum-total">Önce <Link href="/go/dersler?yol=go-temeller">Go Temelleri</Link> ve <Link href="/go/dersler?yol=go-orta">Orta Seviye Go</Link> ve <Link href="/go/dersler?yol=go-ileri">İleri Seviye Go</Link> derslerini tamamlamanı öneririz. Framework örneklerini yerelde çalıştırabilirsin.</p>}<div className="curriculum-modules">{course?.modules.map(m=><section className="course-panel" key={m.id}><div className="course-panel-head"><span className="lesson-icon icon-0"><BookOpen size={20}/></span><div><h2>{m.title}</h2><p>{m.lessons.length} ders</p></div>{user&&<span className="course-progress">{m.lessons.filter(l=>done.has(l.slug)).length}/{m.lessons.length} tamamlandı</span>}</div>{m.lessons.map(l=><Link key={l.slug} className="course-row" href={`/dersler/${l.slug}`}><span className="course-number">{done.has(l.slug)?<CheckCircle2 size={19}/>:String(l.position).padStart(2,'0')}</span><div><h3>{l.title}</h3><p>{l.summary}</p></div><span className="row-time"><Clock3 size={15}/> {l.minutes} dk</span><ArrowRight size={18}/></Link>)}</section>)}</div></main>
}

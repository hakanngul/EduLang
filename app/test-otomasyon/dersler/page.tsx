import Link from 'next/link'
import {ArrowRight,BookOpen,CheckCircle2,Clock3} from 'lucide-react'
import {db} from '@/lib/db'
import {currentUser} from '@/lib/auth'
import {themeStyle} from '@/lib/academy-theme'
import {groupTaModules} from '@/lib/ta-paths'
import {parseIstqbTag} from '@/lib/ta-istqb'
export const metadata={title:'Test Otomasyonu Dersleri | EduLang'}
export default async function TaLessons({searchParams}:{searchParams:Promise<{yol?:string}>}){
 const requested=(await searchParams).yol
 const [course,user]=await Promise.all([
  db.course.findFirst({where:{language:'typescript'},include:{modules:{orderBy:{position:'asc'},include:{lessons:{orderBy:{position:'asc'},select:{slug:true,title:true,summary:true,minutes:true,position:true,tests:true}}}}}}),
  currentUser(),
 ])
 const groups=groupTaModules(course?.modules??[])
 const group=groups.find(g=>g.path.id===requested)??groups[0]
 const done=new Set(user?(await db.lessonProgress.findMany({where:{userId:user.id,lesson:{module:{courseId:course?.id}}},select:{lessonId:true}})).map(x=>x.lessonId):[])
 const lessons=group?.modules.flatMap(m=>m.lessons)??[]
 return <main className="shell interior ta-surface neon" style={themeStyle('test-automation')}>
  <div className="eyebrow section-label"><span/> TEST OTOMASYONU / ÖĞRENME YOLU</div>
  <nav className="go-tabs" aria-label="Test Otomasyonu öğrenme yolları">{groups.map(g=><Link key={g.path.id} href={`/test-otomasyon/dersler?yol=${g.path.id}`} aria-current={group?.path.id===g.path.id?'page':undefined}>{g.path.title}</Link>)}</nav>
  {!group?<p className="review-empty">İçerik henüz yüklenmedi.</p>:<>
   <h1>{group.path.title}</h1><p className="page-lead">{group.path.blurb}</p>
   <p className="small curriculum-total">{group.modules.length} modül · {lessons.length} ders · {lessons.filter(l=>done.has(l.slug)).length}/{lessons.length} tamamlandı</p>
   <div className="curriculum-modules">{group.modules.map(m=><section className="course-panel" key={m.id}><div className="course-panel-head"><span className="lesson-icon icon-0"><BookOpen size={20}/></span><div><h2>{m.title}</h2><p>{m.lessons.length} ders</p></div>{user&&<span className="course-progress">{m.lessons.filter(l=>done.has(l.slug)).length}/{m.lessons.length} tamamlandı</span>}</div>{m.lessons.map(l=><Link key={l.slug} className="course-row" href={`/dersler/${l.slug}`}><span className="course-number">{done.has(l.slug)?<CheckCircle2 size={19}/>:String(l.position).padStart(2,'0')}</span><div><h3>{l.title}{(()=>{const t=parseIstqbTag(l.tests);return t?<span className="istqb-tag istqb-tag-sm">ISTQB {t.section}</span>:null})()}</h3><p>{l.summary}</p></div><span className="row-time"><Clock3 size={15}/> {l.minutes} dk</span><ArrowRight size={18}/></Link>)}</section>)}</div>
  </>}
  <p className="save-note"><Link href="/test-otomasyon">← Test Otomasyonu Academy</Link></p>
 </main>
}

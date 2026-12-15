import Link from 'next/link'
import { ArrowRight, BookOpen, CheckCircle2, Clock3 } from 'lucide-react'
import { db } from '@/lib/db'
import { PathNavigation } from '@/components/path-navigation'
import { courseProjects, localTutorials, pathHref, selectedPath } from '@/lib/paths'
import { currentUser } from '@/lib/auth'
import { neonStyle } from '@/lib/academy-theme'
import { parseIstqbTag } from '@/lib/ta-istqb'

export const metadata = { title: 'Dersler' }

export default async function LessonsPage({searchParams}:{searchParams:Promise<{yol?:string}>}) {
 const id = selectedPath((await searchParams).yol)
 const project = courseProjects[id]
 const [course, user] = await Promise.all([
  db.course.findUnique({
   where: { id },
   include: { modules: { orderBy: { position: 'asc' }, include: {
    lessons: { orderBy: { position: 'asc' }, select: {
     slug: true, title: true, summary: true, minutes: true, position: true, tests: true,
    } },
   } } },
  }),
  currentUser(),
 ])
 const progress = user ? await db.lessonProgress.findMany({ where: { userId: user.id } }) : []
 const done = new Set(progress.map(item => item.lessonId))
 const modules = course?.modules ?? []
 const lessons = modules.flatMap(module => module.lessons)
 return <div className="shell interior neon" style={neonStyle('rust')}>
  <div className="eyebrow section-label"><span/> ÖĞRENME YOLU</div>
  <PathNavigation active={id} base="/dersler"/>
  <h1>{course?.title}</h1>
  <p className="page-lead">{course?.description}</p>
  {id==='orta-seviye'&&<p className="small curriculum-total">Önce <Link href="/dersler/todo-cli-bitirme">Todo CLI bitirme projesini</Link> çözüme bakmadan tamamla.</p>}
  {id==='ileri-seviye'&&<p className="small curriculum-total">Bu yola geçmeden önce <Link href={pathHref('/dersler','orta-seviye')}>Orta Seviye Rust ve Async</Link> alıştırmalarını tamamlamanı öneririz.</p>}
  {id==='axum-todo'&&<p className="small curriculum-total">Bu yoldan önce <Link href={pathHref('/dersler','orta-seviye')}>Orta Seviye Rust ve Async</Link> yolundaki Tokio konularını ve <Link href={pathHref('/dersler','ileri-seviye')}>İleri Seviye Rust</Link> yolunu uygula.</p>}
  {project?.localFramework&&<p className="small curriculum-total">Tarayıcıda iş kurallarını çalıştır. HTTP rotalarını yerelde denemek için <a href={`/projeler/${project.archive}.zip`} download>Cargo projesini indir</a>.</p>}
  {localTutorials[id]&&<p className="small curriculum-total">{localTutorials[id]} örneklerini yerelde, bağımsız Rust alıştırmalarını ders editöründe çalıştır.</p>}
  <p className="small curriculum-total">{modules.length} modül · {lessons.length} ders · {lessons.reduce((sum, lesson) => sum + lesson.minutes, 0)} dakika</p>
  <div className="curriculum-modules">
   {modules.map(module => {
    const completed = module.lessons.filter(lesson => done.has(lesson.slug)).length
    return <section className="course-panel" key={module.id} aria-labelledby={`modul-${module.id}`}>
     <div className="course-panel-head">
      <span className="lesson-icon icon-0"><BookOpen size={20}/></span>
      <div><h2 id={`modul-${module.id}`}>{module.title}</h2><p>{module.lessons.length} ders</p></div>
      {user && <span className="course-progress">{completed}/{module.lessons.length} tamamlandı</span>}
     </div>
     {module.lessons.map(lesson => <Link key={lesson.slug} className="course-row" href={`/dersler/${lesson.slug}`}>
      <span className="course-number">{done.has(lesson.slug) ? <CheckCircle2 size={19} aria-label="Tamamlandı"/> : String(lesson.position).padStart(2, '0')}</span>
      <div><h3>{lesson.title}{(()=>{const t=parseIstqbTag(lesson.tests);return t?<span className="istqb-tag istqb-tag-sm">ISTQB {t.section}</span>:null})()}</h3><p>{lesson.summary}</p></div>
      <span className="row-time"><Clock3 size={15}/> {lesson.minutes} dk</span><ArrowRight size={18}/>
     </Link>)}
    </section>
   })}
  </div>
 </div>
}

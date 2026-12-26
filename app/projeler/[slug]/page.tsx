import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3 } from 'lucide-react'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { neonStyle } from '@/lib/academy-theme'
export default async function ProjectPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params
 const [project,user]=await Promise.all([db.project.findUnique({where:{slug},include:{course:{select:{title:true,language:true}},steps:{orderBy:{position:'asc'},include:{lesson:{select:{slug:true,title:true,summary:true,minutes:true}}}}}}),currentUser()])
 if(!project)notFound()
 const completed=new Set(user?(await db.lessonProgress.findMany({where:{userId:user.id,lessonId:{in:project.steps.map(step=>step.lessonId)}},select:{lessonId:true}})).map(row=>row.lessonId):[])
 return <main className="shell interior project-page neon" style={neonStyle(project.course.language==='go'?'go':project.course.language==='python'?'python':project.course.language==='dart'||project.course.language==='flutter'?'flutter-dart':project.course.language==='typescript'?'test-automation':'rust')}><Link href="/projeler" className="back-link"><ArrowLeft size={15}/> Projelere dön</Link><div className="eyebrow section-label"><span/> {project.course.title.toLocaleUpperCase('tr-TR')}</div><h1>{project.title}</h1><p className="page-lead">{project.description}</p><div className="project-progress"><strong>{completed.size}/{project.steps.length} adım tamamlandı</strong><progress max={project.steps.length} value={completed.size} aria-label="Proje ilerlemesi"/></div>{project.archive&&<p className="project-note">{project.course.language==='go'?'Tarayıcı alıştırmalarından sonra gerçek dosya kalıcılığı ve birim testleri içeren Go CLI projesini yerelde çalıştır.':'Tarayıcıdaki adımlar Rust iş kurallarını otomatik test eder. Framework rotalarını ve entegrasyon testlerini yerelde çalıştır.'} <a href={`/projeler/${project.archive}.zip`} download>{project.course.language==='go'?'Go projesini indir':'Cargo projesini indir'}</a>.</p>}<div className="course-panel">{project.steps.map(step=><Link key={step.lessonId} href={`/dersler/${step.lessonId}`} className="course-row"><span className="course-number">{completed.has(step.lessonId)?<CheckCircle2 size={19}/>:String(step.position).padStart(2,'0')}</span><div><h3>{step.lesson.title}</h3><p>{step.lesson.summary}</p></div><span className="row-time"><Clock3 size={15}/> {step.lesson.minutes} dk</span><ArrowRight size={17}/></Link>)}</div></main>
}

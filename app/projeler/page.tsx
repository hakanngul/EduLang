import Link from 'next/link'
import {ArrowRight,CheckCircle2,Download,FolderCode,Layers3} from 'lucide-react'
import {db} from '@/lib/db'
import {currentUser} from '@/lib/auth'
import {neonStyle,type AcademyThemeKey,coreAccents} from '@/lib/academy-theme'
type NeonKey=AcademyThemeKey|keyof typeof coreAccents
export const metadata={title:'Uygulamalı projeler'}
const academies:{key:string;label:string;theme:NeonKey}[]=[{key:'rust',label:'Rust',theme:'rust'},{key:'go',label:'Go',theme:'go'}]
const themeFor=(language:string):NeonKey=>language==='go'?'go':'rust'
const labelFor=(language:string)=>language==='go'?'Go':'Rust'
export default async function ProjectsPage({searchParams}:{searchParams:Promise<{akademi?:string}>}){
 const {akademi}=await searchParams
 const [user,all]=await Promise.all([currentUser(),db.project.findMany({include:{steps:true,course:{select:{title:true,language:true}}},orderBy:{title:'asc'}})])
 const completed=new Set(user?(await db.lessonProgress.findMany({where:{userId:user.id},select:{lessonId:true}})).map(item=>item.lessonId):[])
 const active=academies.find(a=>a.key===akademi)
 const projects=active?all.filter(p=>themeFor(p.course.language)===active.theme):all
 const totalSteps=all.reduce((n,p)=>n+p.steps.length,0)
 const doneSteps=all.reduce((n,p)=>n+p.steps.filter(s=>completed.has(s.lessonId)).length,0)
 const countOf=(key:string)=>all.filter(p=>themeFor(p.course.language)===key).length
 return <main className="shell interior projects-page neon neon-landing" style={neonStyle('rust')}>
  <div className="eyebrow section-label"><span/> EDULANG / UYGULAMALI PROJELER</div>
  <section className="pj-hero">
   <div><h1>Gerçek projelerle pekiştir.</h1><p className="page-lead">Her projeyi küçük adımlara ayır; kodunu çalıştırıp her adımın gizli testlerini geçerek ilerle.</p></div>
   <dl className="pj-stats"><div><dt>Proje</dt><dd>{all.length}</dd></div><div><dt>Adım</dt><dd>{totalSteps}</dd></div>{user&&<div><dt>Tamamlanan</dt><dd>{doneSteps}</dd></div>}</dl>
  </section>
  <nav className="pj-tabs" aria-label="Academy filtresi">
   <Link href="/projeler" aria-current={active?undefined:'page'}>Tümü <small>{all.length}</small></Link>
   {academies.map(a=><Link key={a.key} href={`/projeler?akademi=${a.key}`} aria-current={active?.key===a.key?'page':undefined} style={neonStyle(a.theme)}>{a.label} <small>{countOf(a.key)}</small></Link>)}
  </nav>
  {projects.length===0?<div className="pj-empty"><FolderCode size={26}/><h2>Bu academy için henüz proje yok.</h2><p>Yeni projeler eklendikçe burada görünecek.</p><Link href="/projeler" className="button button-primary">Tüm projeleri gör</Link></div>:
  <div className="pj-grid">{projects.map(project=>{
   const done=project.steps.filter(step=>completed.has(step.lessonId)).length,total=project.steps.length,pct=total?Math.round(done/total*100):0,lang=project.course.language
   return <Link href={`/projeler/${project.slug}`} className="pj-card" key={project.slug} style={neonStyle(themeFor(lang))}>
    <div className="card-top"><span className="lesson-icon"><FolderCode size={20}/></span><span className="pj-chip">{labelFor(lang)}</span></div>
    <h2>{project.title}</h2><p>{project.description}</p>
    <div className="pj-meta"><span><Layers3 size={14}/> {total} adım</span>{project.archive&&<span><Download size={14}/> Proje dosyası</span>}{done===total&&total>0&&<span className="pj-done"><CheckCircle2 size={14}/> Tamamlandı</span>}</div>
    <div className="pj-bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label={`${project.title} ilerlemesi`}><i style={{width:`${pct}%`}}/></div>
    <div className="card-bottom"><span>{done}/{total} adım · {project.course.title}</span><ArrowRight size={17}/></div>
   </Link>})}</div>}
 </main>
}

import Link from 'next/link'
import {ArrowRight,CheckCircle2,Download,FolderCode} from 'lucide-react'
import {db} from '@/lib/db'
import {currentUser} from '@/lib/auth'
import {neonStyle,type AcademyThemeKey,coreAccents} from '@/lib/academy-theme'
type NeonKey=AcademyThemeKey|keyof typeof coreAccents
export const metadata={title:'Uygulamalı projeler'}
const academies:{key:string;label:string;theme:NeonKey}[]=[{key:'rust',label:'Rust',theme:'rust'},{key:'go',label:'Go',theme:'go'},{key:'python',label:'Python',theme:'python'},{key:'dart',label:'Dart',theme:'flutter-dart'},{key:'flutter',label:'Flutter',theme:'flutter-dart'},{key:'test-otomasyon',label:'Test Otomasyonu',theme:'test-automation'}]
const themeFor=(language:string):NeonKey=>language==='go'?'go':language==='python'?'python':language==='dart'||language==='flutter'?'flutter-dart':language==='typescript'?'test-automation':'rust'
export default async function ProjectsPage({searchParams}:{searchParams:Promise<{akademi?:string}>}){
 const {akademi}=await searchParams
 const [user,all]=await Promise.all([currentUser(),db.project.findMany({include:{steps:true,course:{select:{title:true,language:true}}},orderBy:{title:'asc'}})])
 const completed=new Set(user?(await db.lessonProgress.findMany({where:{userId:user.id},select:{lessonId:true}})).map(item=>item.lessonId):[])
 const active=academies.find(a=>a.key===akademi)
 const groups=academies.filter(a=>!active||a.key===active.key).map(a=>({...a,items:all.filter(p=>themeFor(p.course.language)===a.theme)})).filter(g=>g.items.length>0)
 const totalSteps=all.reduce((n,p)=>n+p.steps.length,0)
 const doneSteps=all.reduce((n,p)=>n+p.steps.filter(s=>completed.has(s.lessonId)).length,0)
 const countOf=(theme:NeonKey)=>all.filter(p=>themeFor(p.course.language)===theme).length
 return <main className="shell interior projects-page neon neon-landing" style={neonStyle('rust')}>
  <header className="pj-head">
   <div className="eyebrow section-label"><span/> EDULANG / UYGULAMALI PROJELER</div>
   <h1>Gerçek projelerle pekiştir.</h1>
   <p className="page-lead">Her projeyi küçük adımlara ayır; kodunu çalıştırıp gizli testleri geçerek ilerle.</p>
  </header>
  <div className="pj-bar-row">
   <nav className="pj-tabs" aria-label="Academy filtresi">
    <Link href="/projeler" aria-current={active?undefined:'page'}>Tümü <small>{all.length}</small></Link>
    {academies.map(a=><Link key={a.key} href={`/projeler?akademi=${a.key}`} aria-current={active?.key===a.key?'page':undefined} style={neonStyle(a.theme)}>{a.label} <small>{countOf(a.theme)}</small></Link>)}
   </nav>
   <p className="pj-summary">{all.length} proje · {totalSteps} adım{user?` · ${doneSteps} tamamlandı`:''}</p>
  </div>
  {groups.length===0?<div className="pj-empty"><FolderCode size={26}/><h2>Bu academy için henüz proje yok.</h2><p>Yeni projeler eklendikçe burada görünecek.</p><Link href="/projeler" className="button button-primary">Tüm projeleri gör</Link></div>:
  groups.map(g=><section className="pj-group" key={g.key} style={neonStyle(g.theme)}>
   <div className="pj-group-head"><h2><i/>{g.label}</h2><span>{g.items.length} proje</span></div>
   <div className="pj-grid">{g.items.map(project=>{
    const done=project.steps.filter(step=>completed.has(step.lessonId)).length,total=project.steps.length,pct=total?Math.round(done/total*100):0
    return <Link href={`/projeler/${project.slug}`} className="pj-card" key={project.slug}>
     <div className="pj-card-top"><span className="pj-ico"><FolderCode size={18}/></span>{project.archive&&<span className="pj-file" title="Proje dosyası"><Download size={13}/> dosya</span>}</div>
     <h3>{project.title}</h3><p>{project.description}</p>
     <div className="pj-foot">
      <div className="pj-bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label={`${project.title} ilerlemesi`}><i style={{width:`${pct}%`}}/></div>
      <div className="pj-foot-row"><span>{done===total&&total>0?<><CheckCircle2 size={13}/> Tamamlandı</>:`${done}/${total} adım`}</span><ArrowRight size={16}/></div>
     </div>
    </Link>})}</div>
  </section>)}
 </main>
}

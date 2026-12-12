import Link from 'next/link'
import { ArrowRight, FolderCode } from 'lucide-react'
import { db } from '@/lib/db'
import { currentUser } from '@/lib/auth'
export const metadata={title:'Uygulamalı projeler'}
export default async function ProjectsPage(){
 const [user,projects]=await Promise.all([currentUser(),db.project.findMany({include:{steps:true,course:{select:{title:true}}},orderBy:{title:'asc'}})])
 const completed=new Set(user?(await db.lessonProgress.findMany({where:{userId:user.id},select:{lessonId:true}})).map(item=>item.lessonId):[])
 return <div className="shell interior projects-page"><div className="eyebrow section-label"><span/> UYGULAYARAK ÖĞREN</div><h1>Uygulamalı projeler.</h1><p className="page-lead">Her projeyi küçük adımlara ayır; kodunu çalıştırıp her adımın gizli testlerini geçerek ilerle.</p><div className="project-grid">{projects.map(project=>{const done=project.steps.filter(step=>completed.has(step.lessonId)).length;return <Link href={`/projeler/${project.slug}`} className="lesson-card" key={project.slug}><div className="card-top"><span className="lesson-icon"><FolderCode size={20}/></span><span className="lesson-time">{done}/{project.steps.length} adım</span></div><h2>{project.title}</h2><p>{project.description}</p><div className="card-bottom"><span>{project.course.title}</span><ArrowRight size={17}/></div></Link>})}</div></div>
}

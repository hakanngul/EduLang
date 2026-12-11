import { ArrowUpRight, BookOpen } from 'lucide-react'
import { db } from '@/lib/db'
export const metadata={title:'Kaynaklar'}
export default async function Resources(){
 const sources=await db.documentationSource.findMany({include:{lesson:{select:{title:true}}},orderBy:[{lesson:{module:{position:'asc'}}},{lesson:{position:'asc'}},{id:'asc'}]})
 const ecosystem=await db.ecosystemSource.findMany({orderBy:{position:'asc'}})
 return <div className="shell interior"><div className="eyebrow section-label"><span/> RESMÎ DOKÜMANTASYON</div><h1>Kaynaklar</h1><p className="page-lead">Derslerde kullanılan resmî Rust dokümantasyonu ve doğrulama bilgileri.</p><div className="course-panel">{sources.map(s=><a className="course-row" key={s.id} href={s.url} target="_blank" rel="noreferrer"><span className="course-number"><BookOpen size={18}/></span><div><h3>{s.lesson.title}</h3><p>{s.title} · {s.edition} · {s.verifiedAt.toLocaleDateString('tr-TR',{timeZone:'UTC'})}</p></div><ArrowUpRight size={18}/></a>)}</div><section className="resource-section" id="ekosistem"><div className="eyebrow section-label"><span/> EKOSİSTEM KATALOĞU</div><h2>Kütüphaneler ve framework’ler</h2><div className="ecosystem-grid">{ecosystem.map(item=><a className="ecosystem-card" href={item.url} target="_blank" rel="noreferrer" key={item.slug}><span>{item.category}</span><h3>{item.name} <ArrowUpRight size={16}/></h3><p>{item.description}</p><small>Erişim kontrolü · {item.verifiedAt.toLocaleDateString('tr-TR',{timeZone:'UTC'})}</small></a>)}</div></section></div>
}

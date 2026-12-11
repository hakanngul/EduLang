import Link from 'next/link'
import { ArrowRight, Search } from 'lucide-react'
import { db } from '@/lib/db'

export const metadata={title:'Ara · Rust başvuru'}
export default async function SearchPage({searchParams}:{searchParams:Promise<{q?:string|string[]}>}){
 const raw=(await searchParams).q
 const q=typeof raw==='string'?raw.slice(0,80):''
 const query=q.trim().slice(0,80).toLocaleLowerCase('tr-TR')
 const [references,lessons]=await Promise.all([
  db.referenceEntry.findMany({orderBy:{title:'asc'}}),
  db.lesson.findMany({select:{slug:true,title:true,summary:true,module:{select:{course:{select:{title:true}}}}},orderBy:{title:'asc'}}),
 ])
 const matches=(fields:string[])=>!query||fields.some(field=>field.toLocaleLowerCase('tr-TR').includes(query))
 const entries=references.filter(item=>matches([item.title,item.category,item.summary,...item.keywords]))
 const results=lessons.filter(item=>matches([item.title,item.summary,item.module.course.title]))
 return <div className="shell interior search-page"><div className="eyebrow section-label"><span/> RUST BAŞVURU</div><h1>Aradığın konuya ulaş.</h1><p className="page-lead">Dersleri, temel kavramları, türleri ve derleyici hata kodlarını ara.</p>
  <form action="/ara" className="search-form"><Search size={19}/><input type="search" name="q" defaultValue={q} maxLength={80} autoFocus aria-label="Rust konularında ara" placeholder="Örneğin E0382, &mut veya Vec<T>"/><button className="button button-primary" type="submit">Ara</button></form>
  <div className="search-columns"><section><h2>Hızlı başvuru <small>{entries.length}</small></h2>{entries.map(item=><Link key={item.slug} className="reference-row" href={`/basvuru/${item.slug}`}><span><small>{item.category}</small><strong>{item.title}</strong><span>{item.summary}</span></span><ArrowRight size={17}/></Link>)}{!entries.length&&<p className="small">Bu aramayla eşleşen başvuru maddesi bulunamadı.</p>}</section><section><h2>Dersler <small>{results.length}</small></h2>{results.map(item=><Link key={item.slug} className="reference-row" href={`/dersler/${item.slug}`}><span><small>{item.module.course.title}</small><strong>{item.title}</strong><span>{item.summary}</span></span><ArrowRight size={17}/></Link>)}{!results.length&&<p className="small">Bu aramayla eşleşen ders bulunamadı.</p>}</section></div>
 </div>
}

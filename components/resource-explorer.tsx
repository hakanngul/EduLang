'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, BookOpen, ExternalLink, LibraryBig, Search, X } from 'lucide-react'

type Source = { id:string; title:string; url:string; edition:string; verifiedAt:string; lessonTitle:string; lessonSlug:string; courseId:string; courseTitle:string; language:string }
type Ecosystem = { slug:string; name:string; category:string; description:string; url:string; verifiedAt:string }
const PAGE_SIZE = 12
const date = (value:string) => new Date(value).toLocaleDateString('tr-TR', { timeZone:'UTC' })
const fold = (value:string) => value.toLocaleLowerCase('tr-TR')

export function ResourceExplorer({sources,ecosystem}:{sources:Source[];ecosystem:Ecosystem[]}) {
 const [section,setSection] = useState<'docs'|'ecosystem'>('docs')
 const [language,setLanguage] = useState('all')
 const [course,setCourse] = useState('all')
 const [query,setQuery] = useState('')
 const [page,setPage] = useState(1)
 const courses = useMemo(() => Array.from(new Map(sources.filter(s => language==='all'||s.language===language).map(s => [s.courseId,{id:s.courseId,title:s.courseTitle}])).values()),[sources,language])
 const languages = useMemo(() => Array.from(new Set(sources.map(s => s.language))),[sources])
 const categories = useMemo(() => Array.from(new Set(ecosystem.map(item => item.category))),[ecosystem])
 const [category,setCategory] = useState('all')
 const term = fold(query.trim())
 const filteredSources = sources.filter(s => (language==='all'||s.language===language) && (course==='all'||s.courseId===course) && (!term||fold(`${s.title} ${s.lessonTitle} ${s.courseTitle} ${s.edition}`).includes(term)))
 const filteredEcosystem = ecosystem.filter(item => (category==='all'||item.category===category) && (!term||fold(`${item.name} ${item.category} ${item.description}`).includes(term)))
 const count = section==='docs'?filteredSources.length:filteredEcosystem.length
 const totalPages = Math.max(1,Math.ceil(count/PAGE_SIZE))
 const currentPage = Math.min(page,totalPages)
 const offset = (currentPage-1)*PAGE_SIZE
 function changeSection(value:'docs'|'ecosystem') { setSection(value);setPage(1);setQuery('') }
 return <div className="shell interior resource-explorer">
  <div className="resource-hero"><div><div className="eyebrow section-label"><span/> ÖĞRENME KÜTÜPHANESİ</div><h1>Kaynaklar</h1><p className="page-lead">Derslerin resmî belgelerine ve ekosistem araçlarına tek yerden ulaş.</p></div><div className="resource-hero-stat"><LibraryBig size={22}/><strong>{sources.length}</strong><span>ders kaynağı</span></div></div>
  <div className="resource-controls"><div className="resource-tabs" role="tablist" aria-label="Kaynak türü"><button type="button" role="tab" aria-selected={section==='docs'} onClick={()=>changeSection('docs')}><BookOpen size={17}/> Ders kaynakları <span>{sources.length}</span></button><button type="button" role="tab" aria-selected={section==='ecosystem'} onClick={()=>changeSection('ecosystem')}><LibraryBig size={17}/> Ekosistem <span>{ecosystem.length}</span></button></div><label className="resource-search"><Search size={18}/><span className="sr-only">Kaynaklarda ara</span><input value={query} onChange={e=>{setQuery(e.target.value);setPage(1)}} placeholder={section==='docs'?'Belge, ders veya kurs ara…':'Araç veya kategori ara…'}/>{query&&<button type="button" aria-label="Aramayı temizle" onClick={()=>{setQuery('');setPage(1)}}><X size={16}/></button>}</label></div>
  {section==='docs'?<><div className="resource-filters" aria-label="Dil filtresi"><button type="button" className={language==='all'?'active':''} onClick={()=>{setLanguage('all');setCourse('all');setPage(1)}}>Tüm diller</button>{languages.map(item=><button type="button" key={item} className={language===item?'active':''} onClick={()=>{setLanguage(item);setCourse('all');setPage(1)}}>{item==='go'?'Go':item==='rust'?'Rust':item==='python'?'Python':item==='dart'?'Dart':item==='flutter'?'Flutter':item}</button>)}</div><div className="resource-course-filter"><label htmlFor="resource-course">Öğrenme yolu</label><select id="resource-course" value={course} onChange={e=>{setCourse(e.target.value);setPage(1)}}><option value="all">Tüm öğrenme yolları</option>{courses.map(item=><option value={item.id} key={item.id}>{item.title}</option>)}</select></div></>:<div className="resource-filters" aria-label="Ekosistem kategorisi"><button type="button" className={category==='all'?'active':''} onClick={()=>{setCategory('all');setPage(1)}}>Tüm kategoriler</button>{categories.map(item=><button type="button" key={item} className={category===item?'active':''} onClick={()=>{setCategory(item);setPage(1)}}>{item}</button>)}</div>}
  <div className="resource-results-head"><div><strong>{count} sonuç</strong><span>{section==='docs'?'Derslerle bağlantılı resmî dokümantasyon':'Kütüphane ve framework belgeleri'}</span></div><small>{currentPage} / {totalPages} sayfa</small></div>
  {count===0?<div className="resource-empty"><Search size={25}/><h2>Kaynak bulunamadı</h2><p>Arama sözcüğünü veya seçili filtreleri değiştir.</p></div>:section==='docs'?<div className="resource-list">{filteredSources.slice(offset,offset+PAGE_SIZE).map(item=><article className="resource-item" key={item.id}><div className={`resource-language ${item.language==='go'?'go':''}`}>{item.language==='go'?'Go':'Rs'}</div><div className="resource-item-body"><span className="resource-item-kicker">{item.courseTitle} · {item.edition}</span><h2>{item.title}</h2><p><BookOpen size={14}/> {item.lessonTitle}</p></div><div className="resource-item-actions"><small>Doğrulandı: {date(item.verifiedAt)}</small><div><Link href={`/dersler/${item.lessonSlug}`} aria-label={`${item.lessonTitle} dersine git`}>Ders <ArrowRight size={14}/></Link><a href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`${item.title} resmî belgesini aç`}>Belge <ExternalLink size={14}/></a></div></div></article>)}</div>:<div className="resource-ecosystem-grid">{filteredEcosystem.slice(offset,offset+PAGE_SIZE).map(item=><a className="resource-ecosystem-card" href={item.url} target="_blank" rel="noopener noreferrer" key={item.slug}><div><span>{item.category}</span><ArrowUpRight size={17}/></div><h2>{item.name}</h2><p>{item.description}</p><small>Doğrulandı: {date(item.verifiedAt)}</small></a>)}</div>}
  {totalPages>1&&<nav className="resource-pagination" aria-label="Kaynak sayfaları"><button type="button" disabled={currentPage===1} onClick={()=>setPage(currentPage-1)}>← Önceki</button><span>{currentPage} / {totalPages}</span><button type="button" disabled={currentPage===totalPages} onClick={()=>setPage(currentPage+1)}>Sonraki →</button></nav>}
 </div>
}

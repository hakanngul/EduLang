'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, BookOpen, Code2, Search, X } from 'lucide-react'

type Reference = {slug:string;title:string;category:string;summary:string;keywords:string[]}
type Lesson = {slug:string;title:string;summary:string;courseId:string;courseTitle:string;language:string}
const LIMIT = 12
const fold = (value:string) => value.toLocaleLowerCase('tr-TR')
export function SearchExplorer({initialQuery,references,lessons}:{initialQuery:string;references:Reference[];lessons:Lesson[]}) {
 const [query,setQuery] = useState(initialQuery)
 const [tab,setTab] = useState<'lessons'|'references'>('lessons')
 const [language,setLanguage] = useState('all')
 const [course,setCourse] = useState('all')
 const [category,setCategory] = useState('all')
 const [page,setPage] = useState(1)
 const term = fold(query.trim())
 const courses = Array.from(new Map(lessons.filter(item=>language==='all'||item.language===language).map(item=>[item.courseId,{id:item.courseId,title:item.courseTitle}])).values())
 const categories = Array.from(new Set(references.map(item=>item.category)))
 const matchingLessons = lessons.filter(item=>(language==='all'||item.language===language)&&(course==='all'||item.courseId===course)&&(!term||fold(`${item.title} ${item.summary} ${item.courseTitle}`).includes(term)))
 const matchingReferences = references.filter(item=>(category==='all'||item.category===category)&&(!term||fold(`${item.title} ${item.category} ${item.summary} ${item.keywords.join(' ')}`).includes(term)))
 const results = tab==='lessons'?matchingLessons:matchingReferences
 const totalPages = Math.max(1,Math.ceil(results.length/LIMIT))
 const currentPage = Math.min(page,totalPages)
 const visible = results.slice((currentPage-1)*LIMIT,currentPage*LIMIT)
 function selectTab(value:'lessons'|'references'){setTab(value);setPage(1)}
 return <div className="shell interior search-explorer"><div className="eyebrow section-label"><span/> EĞİTİM KÜTÜPHANESİ</div><div className="search-hero"><div><h1>Ne öğrenmek istiyorsun?</h1><p className="page-lead">Rust ve Go derslerini, kavramları ve derleyici hata kodlarını bul.</p></div><div className="search-hero-icon"><Search size={30}/></div></div>
  <label className="search-command"><Search size={21}/><span className="sr-only">Ders ve başvuru ara</span><input type="search" value={query} maxLength={80} onChange={e=>{setQuery(e.target.value);setPage(1)}} placeholder="Ders, kavram, E0382, &mut veya Vec<T> ara…" autoFocus/>{query&&<button type="button" onClick={()=>{setQuery('');setPage(1)}} aria-label="Aramayı temizle"><X size={17}/></button>}</label>
  <div className="search-workspace"><aside className="search-sidebar"><span>İÇERİK TÜRÜ</span><button type="button" className={tab==='lessons'?'active':''} onClick={()=>selectTab('lessons')}><BookOpen size={17}/> Dersler <small>{matchingLessons.length}</small></button><button type="button" className={tab==='references'?'active':''} onClick={()=>selectTab('references')}><Code2 size={17}/> Hızlı başvuru <small>{matchingReferences.length}</small></button><div className="search-sidebar-note">Arama sonuçlarını dil, öğrenme yolu veya konuya göre daralt.</div></aside>
   <section className="search-results" aria-label="Arama sonuçları"><div className="search-results-top"><div><h2>{tab==='lessons'?'Dersler':'Hızlı başvuru'}</h2><p>{results.length} sonuç bulundu</p></div><span>{currentPage} / {totalPages} sayfa</span></div>
   {tab==='lessons'?<div className="search-filter-bar"><div className="search-pills" aria-label="Dil filtresi"><button type="button" className={language==='all'?'active':''} onClick={()=>{setLanguage('all');setCourse('all');setPage(1)}}>Tümü</button><button type="button" className={language==='rust'?'active':''} onClick={()=>{setLanguage('rust');setCourse('all');setPage(1)}}>Rust</button><button type="button" className={language==='go'?'active':''} onClick={()=>{setLanguage('go');setCourse('all');setPage(1)}}>Go</button><button type="button" className={language==='python'?'active':''} onClick={()=>{setLanguage('python');setCourse('all');setPage(1)}}>Python</button><button type="button" className={language==='dart'?'active':''} onClick={()=>{setLanguage('dart');setCourse('all');setPage(1)}}>Dart</button><button type="button" className={language==='flutter'?'active':''} onClick={()=>{setLanguage('flutter');setCourse('all');setPage(1)}}>Flutter</button></div><label>Öğrenme yolu <select value={course} onChange={e=>{setCourse(e.target.value);setPage(1)}}><option value="all">Tüm yollar</option>{courses.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select></label></div>:<div className="search-filter-bar"><label>Konu <select value={category} onChange={e=>{setCategory(e.target.value);setPage(1)}}><option value="all">Tüm konular</option>{categories.map(item=><option key={item} value={item}>{item}</option>)}</select></label></div>}
   {visible.length?<div className="search-result-list">{tab==='lessons'?(visible as Lesson[]).map(item=><Link key={item.slug} className="search-result-item" href={`/dersler/${item.slug}`}><span className={`search-result-icon ${item.language==='go'?'go':''}`}><BookOpen size={17}/></span><span className="search-result-copy"><small>{item.courseTitle}</small><strong>{item.title}</strong><span>{item.summary}</span></span><ArrowRight className="search-result-arrow" size={17}/></Link>):(visible as Reference[]).map(item=><Link key={item.slug} className="search-result-item" href={`/basvuru/${item.slug}`}><span className="search-result-icon"><Code2 size={17}/></span><span className="search-result-copy"><small>{item.category}</small><strong>{item.title}</strong><span>{item.summary}</span></span><ArrowRight className="search-result-arrow" size={17}/></Link>)}</div>:<div className="resource-empty"><Search size={25}/><h2>Sonuç bulunamadı</h2><p>Başka bir sözcük ara veya filtreleri değiştir.</p></div>}
   {totalPages>1&&<nav className="resource-pagination" aria-label="Arama sonuçları sayfaları"><button type="button" disabled={currentPage===1} onClick={()=>setPage(currentPage-1)}>← Önceki</button><span>{currentPage} / {totalPages}</span><button type="button" disabled={currentPage===totalPages} onClick={()=>setPage(currentPage+1)}>Sonraki →</button></nav>}</section></div>
 </div>
}

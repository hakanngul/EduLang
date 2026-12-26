'use client'
import {useEffect,useRef,useState} from 'react'
import Link from 'next/link'
import {ArrowUpRight,BookOpen,ChevronDown} from 'lucide-react'
import {upcomingAcademies,registryOpenAcademies} from '@/lib/academies'
export function AcademyMenu(){
 const [open,setOpen]=useState(false)
 const root=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const closeOutside=(event:PointerEvent)=>{if(root.current&&!root.current.contains(event.target as Node))setOpen(false)}
  const closeEscape=(event:KeyboardEvent)=>{if(event.key==='Escape')setOpen(false)}
  document.addEventListener('pointerdown',closeOutside)
  document.addEventListener('keydown',closeEscape)
  return()=>{document.removeEventListener('pointerdown',closeOutside);document.removeEventListener('keydown',closeEscape)}
 },[])
 return <div ref={root} className="academy-nav" data-open={open} onPointerEnter={event=>{if(event.pointerType==='mouse')setOpen(true)}} onPointerLeave={event=>{if(event.pointerType==='mouse')setOpen(false)}} onKeyDown={event=>{if(event.key==='Escape')setOpen(false)}}>
  <button type="button" className="academy-nav-trigger" aria-expanded={open} aria-controls="academy-menu" onClick={()=>setOpen(value=>!value)}>Academy <ChevronDown size={14}/></button>
  <div id="academy-menu" className="academy-menu" hidden={!open}>
   <Link href="/rust" onClick={()=>setOpen(false)}><BookOpen size={16}/><span><strong>Rust Academy</strong><small>Sistem programlama</small></span></Link>
   <Link href="/go" onClick={()=>setOpen(false)}><span className="academy-menu-go">Go</span><span><strong>Go Academy</strong><small>Servisler ve eşzamanlılık</small></span></Link>
   <Link href="/test-otomasyon" onClick={()=>setOpen(false)}><span className="academy-menu-go">TS</span><span><strong>Test Otomasyonu</strong><small>Playwright ve BDD</small></span></Link>
   {registryOpenAcademies.map(a=><Link key={a.id} href={a.href} onClick={()=>setOpen(false)}><span className="academy-menu-go">{a.symbol}</span><span><strong>{a.name}</strong><small>{a.menuNote}</small></span><em>Önizleme</em></Link>)}
   {upcomingAcademies.map(a=><div key={a.id} className="academy-menu-item academy-menu-soon" aria-disabled="true" style={{'--acc':a.accent} as React.CSSProperties}><span className="academy-menu-go academy-menu-soon-symbol">{a.symbol}</span><span><strong>{a.name}</strong><small>{a.menuNote}</small></span><em>Yakında</em></div>)}
   <Link href="/#akademiler" className="academy-menu-all" onClick={()=>setOpen(false)}>Tüm akademileri gör <ArrowUpRight size={14}/></Link>
  </div>
 </div>
}

'use client'
import {useEffect,useRef,useState} from 'react'
import Link from 'next/link'
import {ArrowLeft,ArrowRight,ArrowUpRight,Check,Code2} from 'lucide-react'
import {CodeEditor} from '@/components/editor'

type AcademySlide={id:string;name:string;language:'rust'|'go';eyebrow:string;title:string;accent:string;description:string;points:string[];href:string;secondaryHref:string;secondaryLabel:string;starter:string;version:string}
const slides:AcademySlide[]=[
 {id:'rust',name:'Rust Academy',language:'rust',eyebrow:'RUST ACADEMY',title:'Rust öğrenmeye',accent:'şimdi başla.',description:'Türkçe derslerde Ownership, Borrowing ve daha fazlasını öğren. Kodunu gerçek Rust derleyicisinde çalıştır, testleri geç ve ilerlemeni kaydet.',points:['Türkçe müfredat','Gerçek Rust çıktısı','Kalıcı ilerleme'],href:'/dersler',secondaryHref:'/projeler',secondaryLabel:'Projeleri incele',starter:'fn main() {\n    let dil = "Rust";\n    let hedef = "öğrenmek";\n\n    println!("Merhaba, {dil}! 🦀");\n    println!("Bugünkü hedef: {hedef}.");\n}',version:'Rust 1.91.1'},
 {id:'go',name:'Go Academy',language:'go',eyebrow:'GO ACADEMY',title:'Go öğrenmeye',accent:'şimdi başla.',description:'Go’nun sade sözdiziminden goroutine ve HTTP servislerine ilerle. Gin, Echo, Chi ve Fiber yollarında kod yaz, testleri geç ve gelişimini izle.',points:['Türkçe Go dersleri','Gerçek Go çıktısı','6 öğrenme yolu'],href:'/go',secondaryHref:'/go/dersler',secondaryLabel:'Dersleri incele',starter:'package main\n\nimport "fmt"\n\nfunc main() {\n    dil := "Go"\n    fmt.Println("Merhaba, " + dil + "! 👋")\n}',version:'Go 1.27'},
]
export function AcademyShowcase({availableLanguages}:{availableLanguages:string[]}){
 const available=slides.filter(slide=>availableLanguages.includes(slide.id))
 const items=available.length?available:slides
 const [index,setIndex]=useState(0)
 const [visible,setVisible]=useState(false)
 const [paused,setPaused]=useState(false)
 const [reducedMotion,setReducedMotion]=useState(false)
 const [direction,setDirection]=useState<'next'|'previous'>('next')
 const section=useRef<HTMLElement>(null)
 useEffect(()=>{
  const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.3})
  if(section.current)observer.observe(section.current)
  return()=>observer.disconnect()
 },[])
 useEffect(()=>{
  const media=window.matchMedia('(prefers-reduced-motion: reduce)')
  const update=()=>setReducedMotion(media.matches)
  update();media.addEventListener('change',update)
  return()=>media.removeEventListener('change',update)
 },[])
 useEffect(()=>{
  if(!visible||paused||reducedMotion||items.length<2)return
  const timer=window.setInterval(()=>{setDirection('next');setIndex(current=>(current+1)%items.length)},6500)
  return()=>window.clearInterval(timer)
 },[visible,paused,reducedMotion,items.length,index])
 const select=(next:number)=>{setDirection(next<index?'previous':'next');setIndex((next+items.length)%items.length)}
 const slide=items[index%items.length]
 return <section ref={section} className={`shell platform-section academy-showcase showcase-${slide.id}`} aria-label="Akademi vitrini" onPointerEnter={event=>{if(event.pointerType==='mouse')setPaused(true)}} onPointerLeave={event=>{if(event.pointerType==='mouse')setPaused(false)}} onFocusCapture={()=>setPaused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node))setPaused(false)}}>
  <div className="showcase-controls"><div className="showcase-tabs" role="tablist" aria-label="Akademi seç">{items.map((item,position)=><button key={item.id} type="button" role="tab" aria-selected={index===position} aria-controls="academy-showcase-content" className={index===position?'active':''} onClick={()=>select(position)}>{item.name}</button>)}</div><div className="showcase-arrows"><span>{String(index+1).padStart(2,'0')} / {String(items.length).padStart(2,'0')}</span><button type="button" aria-label="Önceki akademi" onClick={()=>select(index-1)}><ArrowLeft size={17}/></button><button type="button" aria-label="Sonraki akademi" onClick={()=>select(index+1)}><ArrowRight size={17}/></button></div></div>
  <div id="academy-showcase-content" key={slide.id} className={`showcase-slide featured-rust slide-${direction}`} role="tabpanel" aria-label={slide.name}>
   <div className="featured-copy"><div className="platform-eyebrow"><span/> {slide.eyebrow}</div><h2>{slide.title}<br/><em>{slide.accent}</em></h2><p>{slide.description}</p><div className="featured-points">{slide.points.map(point=><span key={point}><Check size={15}/> {point}</span>)}</div><div className="featured-actions"><Link className="button platform-primary" href={slide.href}>{slide.name}’ye gir <ArrowRight size={16}/></Link><Link className="featured-link" href={slide.secondaryHref}>{slide.secondaryLabel} <ArrowUpRight size={15}/></Link></div></div>
   <div className="featured-editor"><div className="featured-editor-top"><span className="featured-editor-icon"><Code2 size={17}/></span><div><strong>İlk kodunu çalıştır</strong><small>{slide.name} · Etkileşimli önizleme</small></div><span className="featured-editor-live"><i/> CANLI EDİTÖR</span></div><CodeEditor starter={slide.starter} language={slide.language} compact/><div className="editor-caption"><span><i/> {slide.version}</span><span>MONACO EDITOR</span></div></div>
  </div>
 </section>
}

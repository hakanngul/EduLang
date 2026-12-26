import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Gamepad2 } from 'lucide-react'
import { coreAccents, academyThemes } from '@/lib/academy-theme'
import { AcademyShowcase } from '@/components/academy-showcase'
import { courseLessons, db } from '@/lib/db'
import { upcomingAcademies, registryOpenAcademies } from '@/lib/academies'


const steps = [
 {title:'Yolunu seç',description:'İlgini çeken dili seç ve seviyene uygun derslerden başla.'},
 {title:'Kod yazarak öğren',description:'Açıklamayı oku, örneği değiştir ve editörde kendin dene.'},
 {title:'İlerlemeni gör',description:'Testleri geç, projeleri tamamla ve öğrendiklerini tekrar et.'},
]

type Row = {id:string;name:string;href?:string;accent:string;category:string;description:string;meta:string}

export default async function Home(){
 const [lessons,totalLessons,courses,projects,goLessons,academyLanguages,rustLessons,rustProjects,gameCount,taLessons,taModules] = await Promise.all([
  courseLessons(),
  db.lesson.count(),
  db.course.count(),
  db.project.count(),
  db.lesson.count({where:{module:{course:{language:'go'}}}}),
  db.course.findMany({select:{language:true},distinct:['language']}),
  db.lesson.count({where:{module:{course:{language:'rust'}}}}),
  db.project.count({where:{course:{language:'rust'}}}),
  db.gameChallenge.count(),
  db.lesson.count({where:{module:{course:{language:'typescript'}}}}),
  db.module.count({where:{course:{language:'typescript'}}}),
 ])
 // Satır rengi = academy sayfasının vurgu rengi (tek kaynak: lib/academy-theme.ts).
 const rows:Row[] = [
  {id:'rust',name:'Rust',href:'/rust',accent:coreAccents.rust.accent,category:'Sistem programlama',description:'Ownership’den async’e, temellerden gerçek web projelerine.',meta:`${rustLessons} ders · ${rustProjects} proje`},
  {id:'go',name:'Go',href:'/go',accent:coreAccents.go.accent,category:'Servisler ve eşzamanlılık',description:'Goroutine’lerden HTTP servislerine. Gin, Echo, Chi ve Fiber ile tanış.',meta:`${goLessons} ders`},
  {id:'test-otomasyon',name:'Test Otomasyonu',href:'/test-otomasyon',accent:academyThemes['test-automation'].accent,category:'Playwright, BDD, ISTQB',description:'Test düşüncesinden Playwright, BDD ve CI’a. Testleri TypeScript ile yaz.',meta:`${taModules} modül · ${taLessons} ders`},
  ...registryOpenAcademies.map(a=>({id:a.id,name:a.title[0],href:a.href,accent:a.accent,category:a.category.toLowerCase().replace(/^./,c=>c.toUpperCase()),description:a.description,meta:'Önizleme'})),
  ...upcomingAcademies.map(a=>({id:a.id,name:a.title[0],accent:a.accent,category:a.category.toLowerCase().replace(/^./,c=>c.toUpperCase()),description:a.description,meta:'Yakında'})),
 ]
 return <div className="hm">
  <section className="shell hm-intro">
   <h1>Programlamayı okuyarak değil, yazarak öğren.</h1>
   <div className="hm-intro-side">
    <p>Her Academy Türkçe anlatım, kendi editöründe çalıştırdığın alıştırmalar ve adım adım ilerleyen bir yol sunar. Aşağıdan bir dil seç.</p>
    <Link className="button platform-primary" href="/dersler">Derslere göz at <ArrowRight size={16}/></Link>
   </div>
  </section>

  <section id="akademiler" className="shell" aria-label="Academy listesi">
   <ul className="hm-index">{rows.map((r,i)=>{
    const body=<>
     <span className="hm-name">{r.name}</span>
     <span className="hm-info"><b>{r.category}</b><span>{r.description}</span></span>
     <span className="hm-meta">{r.href?<>{r.meta}<ArrowUpRight size={20} aria-hidden="true"/></>:r.meta}</span>
    </>
    const style={'--acc':r.accent,'--i':i} as React.CSSProperties
    return <li key={r.id} style={style}>{r.href?<Link href={r.href} className="hm-row hm-open">{body}</Link>:<div className="hm-row hm-soon">{body}</div>}</li>
   })}</ul>
   <p className="hm-count">Şu an {totalLessons} uygulamalı ders, {courses} öğrenme yolu ve {projects} proje var.</p>
  </section>

  <section className="shell hm-steps" aria-labelledby="hm-steps-title">
   <h2 id="hm-steps-title">Oku. Yaz. Çalıştır. Öğren.</h2>
   <ol>{steps.map((s,i)=><li key={s.title}><span>{i+1}</span><h3>{s.title}</h3><p>{s.description}</p></li>)}</ol>
  </section>

  <section className="shell platform-games"><div className="platform-games-copy"><span><Gamepad2 size={16}/> Mini oyunlar</span><h2>Kodunla bir tur oyna.</h2><p>Çıktıyı tahmin et, derleyici hatasını bul ve ownership yolunu çöz. {gameCount} kısa görevde öğrendiklerini pekiştir.</p></div><Link href="/oyunlar" className="button platform-primary">Oyunları keşfet <ArrowRight size={16}/></Link></section>

  <AcademyShowcase availableLanguages={academyLanguages.map(course=>course.language)}/>

  <section className="shell hm-final"><h2>İlk satırı bugün yaz.</h2><Link className="button platform-primary" href={lessons[0]?`/dersler/${lessons[0].slug}`:'/dersler'}>İlk derse geç <ArrowRight size={17}/></Link></section>
 </div>
}

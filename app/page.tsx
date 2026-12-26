import Link from 'next/link'
import { ArrowRight, ArrowUpRight, BookOpen, ChevronRight, Code2, Compass, Gamepad2, Layers3, Sparkles, Terminal, Trophy } from 'lucide-react'
import { themeStyle } from '@/lib/academy-theme'
import { AcademyShowcase } from '@/components/academy-showcase'
import { courseLessons, db } from '@/lib/db'
import { upcomingAcademies, registryOpenAcademies, openAcademyCount } from '@/lib/academies'



const steps = [
 {number:'01',icon:Compass,title:'Yolunu seç',description:'İlgini çeken dili seç ve seviyene uygun derslerden başla.'},
 {number:'02',icon:Code2,title:'Kod yazarak öğren',description:'Açıklamayı oku, örneği değiştir ve editörde kendin dene.'},
 {number:'03',icon:Trophy,title:'İlerlemeni gör',description:'Testleri geç, projeleri tamamla ve öğrendiklerini tekrar et.'},
]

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
 return <div className="platform-home">
  <section className="platform-hero"><div className="shell platform-hero-grid">
   <div className="platform-hero-copy"><div className="platform-kicker"><span className="platform-kicker-dot"/> YENİ NESİL ÖĞRENME ALANI <span className="platform-kicker-line"/> EDULANG</div>
    <h1>Bir dil seç.<br/><span>Yeni bir dünya</span><br/>inşa et.</h1>
    <p>Programlama dillerini okuyarak değil, kod yazarak öğren. Her Academy; Türkçe anlatım, gerçek alıştırmalar ve adım adım ilerleyen bir öğrenme yolu sunar.</p>
    <div className="platform-hero-actions"><Link className="button platform-primary" href="/dersler">Öğrenmeye Başla <ArrowRight size={17}/></Link><a className="button platform-secondary" href="#akademiler">Akademileri keşfet <ChevronRight size={17}/></a></div>
    <div className="platform-hero-proof"><span className="proof-icons"><i>R</i><i>Go</i><i>Py</i></span><span><strong>Rust ve Go Academy</strong> şimdi açık</span></div>
   </div>
   <div className="academy-preview" aria-label="Akademi seçimi önizlemesi"><div className="preview-top"><span><Layers3 size={15}/> EDULANG / AKADEMİLER</span><span className="preview-live"><i/> CANLI</span></div><div className="preview-intro"><span className="preview-overline">ÖĞRENME ALANIN</span><h2>Hangi dili keşfedeceksin?</h2><p>Bir Academy seç, ilk satırından gerçek projelere ilerle.</p></div>
    <div className="preview-scroll" tabIndex={0} role="region" aria-label="Academy listesi"><Link href="/rust" className="preview-rust"><span className="academy-symbol rust-symbol">R</span><span><small>ÖĞRENMEYE AÇIK</small><strong>Rust Academy</strong><em>Güvenli sistemler. Güçlü temeller.</em></span><ArrowUpRight size={19}/></Link>
    <Link href="/go" className="preview-future"><span className="academy-symbol go-symbol">Go</span><span>Go Academy</span><small>AÇIK ↗</small></Link><Link href="/test-otomasyon" className="preview-future" style={themeStyle('test-automation')}><span className="academy-symbol ta-symbol">TS</span><span>Test Otomasyonu</span><small>ÖNİZLEME ↗</small></Link>{registryOpenAcademies.map(a=><Link key={a.id} href={a.href} className="preview-future" style={a.themeKey?themeStyle(a.themeKey):undefined}><span className="academy-symbol ta-symbol">{a.symbol}</span><span>{a.name}</span><small>ÖNİZLEME ↗</small></Link>)}{upcomingAcademies.map(a=><div className="preview-future" key={a.id} aria-disabled="true" style={{'--acc':a.accent} as React.CSSProperties}><span className="academy-symbol soon-symbol">{a.symbol}</span><span>{a.name}</span><small>YAKINDA</small></div>)}</div><div className="preview-bottom"><span><Terminal size={14}/> Öğrenme, ilk kod satırınla başlar.</span><span>↗</span></div>
   </div>
  </div><div className="platform-hero-glow"/></section>

  <section className="platform-proof"><div className="shell platform-proof-inner"><div><span className="proof-mark"><BookOpen size={19}/></span><strong>{totalLessons}</strong><span>uygulamalı ders</span></div><div><span className="proof-mark"><Layers3 size={19}/></span><strong>{courses}</strong><span>öğrenme yolu</span></div><div><span className="proof-mark"><Code2 size={19}/></span><strong>{projects}</strong><span>uygulamalı proje</span></div><p>Tek platform.<br/><b>Öğrenmek için sınırsız merak.</b></p></div></section>

  <section id="akademiler" className="shell platform-section academies-section"><div className="platform-section-head"><div><div className="platform-eyebrow"><span/> AKADEMİLER</div><h2>Bir sonraki becerini seç.</h2><p>Her dil için kendine özgü bir yol. Aynı uygulamalı öğrenme deneyimi.</p></div><span className="catalog-count">{String(openAcademyCount).padStart(2,'0')} AÇIK{upcomingAcademies.length>0?` · ${String(upcomingAcademies.length).padStart(2,'0')} YAKINDA`:''}</span></div>
   <div className="academy-grid"><Link href="/rust" className="academy-card academy-card-rust"><div className="academy-card-top"><span className="academy-symbol rust-symbol">R</span><span className="academy-status academy-status-live"><i/> ŞİMDİ AÇIK</span></div><div className="academy-card-body"><span className="academy-category">SİSTEM PROGRAMLAMA</span><h3>Rust<br/>Academy<span>.</span></h3><p>Ownership’den async’e, temellerden gerçek web projelerine. Rust’ı yazarak öğren.</p></div><div className="academy-card-foot"><span>{rustLessons} ders · {rustProjects} proje</span><span className="academy-round-arrow"><ArrowUpRight size={19}/></span></div></Link>
    <Link href="/go" className="academy-card academy-card-future academy-card-go"><div className="academy-card-top"><span className="academy-symbol go-symbol">Go</span><span className="academy-status academy-status-live"><i/> ŞİMDİ AÇIK</span></div><div className="academy-card-body"><span className="academy-category">SERVİSLER VE EŞZAMANLILIK</span><h3>Go<br/>Academy<span>.</span></h3><p>Go temellerinden goroutine ve HTTP servislerine. Gin, Echo, Chi ve Fiber ile tanış.</p></div><div className="academy-card-foot"><span>{goLessons} uygulamalı ders</span><span className="academy-round-arrow"><ArrowUpRight size={19}/></span></div></Link>
    <Link href="/test-otomasyon" className="academy-card academy-card-future academy-card-ta" style={themeStyle('test-automation')}><div className="academy-card-top"><span className="academy-symbol ta-symbol">TS</span><span className="academy-status academy-status-live"><i/> ŞİMDİ AÇIK</span></div><div className="academy-card-body"><span className="academy-category">PLAYWRIGHT · BDD · ISTQB</span><h3>Test<br/>Otomasyonu<span>.</span></h3><p>Test düşüncesi ve ISTQB temellerinden Playwright, BDD ve CI’a. Testleri TypeScript ile yaz.</p></div><div className="academy-card-foot"><span>{taModules} modül · {taLessons} ders</span><span className="academy-round-arrow"><ArrowUpRight size={19}/></span></div></Link>
    {registryOpenAcademies.map(academy=><Link key={academy.id} href={academy.href} className="academy-card academy-card-future academy-card-ta" style={academy.themeKey?themeStyle(academy.themeKey):undefined}><div className="academy-card-top"><span className="academy-symbol ta-symbol">{academy.symbol}</span><span className="academy-status academy-status-live"><i/> ÖNİZLEME</span></div><div className="academy-card-body"><span className="academy-category">{academy.category}</span><h3>{academy.title[0]}<br/>{academy.title[1]}<span>.</span></h3><p>{academy.description}</p></div><div className="academy-card-foot"><span>Ön izleme</span><span className="academy-round-arrow"><ArrowUpRight size={19}/></span></div></Link>)}
    {upcomingAcademies.map(academy=><article className="academy-card academy-card-future academy-card-soon" key={academy.id} aria-disabled="true" style={{'--acc':academy.accent} as React.CSSProperties}><div className="academy-card-top"><span className="academy-symbol soon-symbol">{academy.symbol}</span><span className="academy-status">YAKINDA</span></div><div className="academy-card-body"><span className="academy-category">{academy.category}</span><h3>{academy.title[0]}<br/>{academy.title[1]}<span>.</span></h3><p>{academy.description}</p></div><div className="academy-card-foot"><span>Hazırlık aşamasında</span><span className="future-dot">●</span></div></article>)}</div>
  </section>

  <section className="platform-method"><div className="shell platform-section"><div className="platform-section-head"><div><div className="platform-eyebrow"><span/> NASIL ÇALIŞIR?</div><h2>Oku. Yaz. Çalıştır. Öğren.</h2><p>İzlemekle kalma; her konuyu kendi kodunla uygula.</p></div></div><div className="method-grid">{steps.map(({number,icon:Icon,title,description})=><div className="method-step" key={number}><span className="method-number">{number}</span><span className="method-icon"><Icon size={21}/></span><h3>{title}</h3><p>{description}</p></div>)}</div></div></section>

  <section className="shell platform-games"><div className="platform-games-copy"><span><Gamepad2 size={16}/> MİNİ OYUNLAR</span><h2>Kodunla bir tur oyna.</h2><p>Çıktıyı tahmin et, derleyici hatasını bul ve ownership yolunu çöz. {gameCount} kısa görevde öğrendiklerini pekiştir.</p></div><Link href="/oyunlar" className="button platform-primary">Oyunları keşfet <ArrowRight size={16}/></Link></section>

  <AcademyShowcase availableLanguages={academyLanguages.map(course=>course.language)}/>

  <section className="shell platform-final"><div className="platform-final-inner"><div><span><Sparkles size={16}/> ÖĞRENME YOLCULUĞUN BAŞLIYOR</span><h2>İlk satırı bugün yaz.</h2><p>Bir Academy ile başla. Gerisini merakın getirsin.</p></div><Link className="button platform-primary" href={lessons[0]?`/dersler/${lessons[0].slug}`:'/dersler'}>İlk derse geç <ArrowRight size={17}/></Link></div></section>
 </div>
}

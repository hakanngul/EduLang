import Link from 'next/link'
import { ArrowRight, ArrowUpRight, BookOpen, Braces, Check, ChevronRight, Code2, Cpu, FlaskConical, Layers3, Terminal, Zap } from 'lucide-react'
import { CodeEditor } from '@/components/editor'
import { courseLessons, db } from '@/lib/db'

const demo = 'fn main() {\n    let dil = "Rust";\n    let hedef = "öğrenmek";\n\n    println!("Merhaba, {dil}! 🦀");\n    println!("Bugünkü hedef: {hedef}.");\n}'
const features = [
 {icon:Terminal,title:'Gerçek Rust derleyicisi',detail:'Kodunu tarayıcıda çalıştır'},
 {icon:BookOpen,title:'Türkçe öğrenme',detail:'Baştan sona Türkçe içerik'},
 {icon:FlaskConical,title:'Otomatik testler',detail:'Çözümünü anında doğrula'},
 {icon:Zap,title:'Kendi hızında ilerle',detail:'İlerlemeni ve XP’ni takip et'},
]
const icons = [Terminal,Braces,Code2,Layers3,Cpu,FlaskConical]
export default async function Home(){
 const [lessons, ecosystem] = await Promise.all([
   courseLessons(), db.ecosystemSource.findMany({take:4,orderBy:{position:'asc'}}),
 ])
 return <>
   <section className="hero"><div className="shell hero-inner">
     <div className="hero-copy"><div className="eyebrow hero-badge"><span className="live-dot"/> TÜRKÇE RUST ÖĞRENME PLATFORMU</div>
       <h1>Rust’ı kod yazarak<br/><em>öğren.</em></h1>
       <p>İlk satırından ownership’e kadar Rust’ı uygulayarak keşfet. Türkçe dersler, tarayıcıda çalışan bir editör ve gerçek derleyici tek yerde.</p>
       <div className="hero-actions"><Link className="button button-primary" href="/dersler">Öğrenmeye Başla <ArrowRight size={18}/></Link><Link className="button button-outline" href="/oyun-alani"><Code2 size={18}/> Oyun Alanı</Link></div>
       <div className="hero-note"><Check size={15}/> Ücretsiz başla <span/> <Check size={15}/> Kurulum gerektirmez</div>
     </div>
     <div className="hero-editor"><CodeEditor starter={demo} compact/><div className="editor-caption"><span><i/> Rust 1.91.1</span><span>MONACO EDITOR</span></div></div>
   </div></section>
   <section className="feature-band" aria-label="Platform özellikleri"><div className="shell feature-grid">{features.map(({icon:Icon,title,detail})=><div className="feature" key={title}><span className="feature-icon"><Icon size={19}/></span><div><strong>{title}</strong><p>{detail}</p></div></div>)}</div></section>
   <section className="shell learning-section"><div className="section-top"><div><div className="eyebrow section-label"><span/> MÜFREDAT</div><h2>Rust Temelleri</h2><p>İlk programını yaz, sonra Rust’ın temel yapı taşlarını keşfet.</p></div><Link className="button button-outline" href="/dersler">Tüm dersler <ArrowUpRight size={16}/></Link></div>
   <div className="lesson-grid">{lessons.slice(0,6).map((lesson,i)=>{const Icon=icons[i%icons.length];return <Link href={`/dersler/${lesson.slug}`} className="lesson-card" key={lesson.slug}><div className="card-top"><span className={`lesson-icon icon-${i%3}`}><Icon size={20}/></span><span className="mono lesson-time">{lesson.minutes} DK</span></div><h3>{lesson.title}</h3><p>{lesson.summary}</p><div className="card-bottom"><span>+{lesson.xp} XP</span><ChevronRight size={18}/></div></Link>})}</div>
   </section>
   <section className="shell learning-section"><div className="section-top"><div><div className="eyebrow section-label"><span/> EKOSİSTEM</div><h2>Rust ile neler yapabilirsin?</h2><p>Popüler kütüphaneleri kendi resmî kaynaklarından keşfet.</p></div><Link className="button button-outline" href="/kaynaklar#ekosistem">Ekosistemi keşfet <ArrowUpRight size={16}/></Link></div><div className="ecosystem-grid">{ecosystem.map(item=><a className="ecosystem-card" href={item.url} target="_blank" rel="noreferrer" key={item.slug}><span>{item.category}</span><h3>{item.name} <ArrowUpRight size={16}/></h3></a>)}</div></section>
   <section className="shell learning-section"><div className="section-top"><div><h2>Temellerden web geliştirmeye</h2><p>Async Rust’ı öğren, ardından üç ayrı backend projesinde HTTP ve iş kurallarını uygula.</p></div></div><div className="ecosystem-grid"><Link className="ecosystem-card" href="/dersler?yol=orta-seviye"><h3>Orta Seviye Rust ve Async <ArrowRight size={16}/></h3></Link><Link className="ecosystem-card" href="/dersler?yol=axum-todo"><h3>Axum ile Todo API <ArrowRight size={16}/></h3></Link><Link className="ecosystem-card" href="/dersler?yol=actix-otel"><h3>Actix Web ile Otel Rezervasyonu <ArrowRight size={16}/></h3></Link><Link className="ecosystem-card" href="/dersler?yol=rocket-kutuphane"><h3>Rocket ile Kütüphane <ArrowRight size={16}/></h3></Link></div></section>
   <section className="shell learning-section"><div className="section-top"><div><h2>Masaüstü ve arayüz geliştirme</h2><p>Tauri’de masaüstü entegrasyonunu, Dioxus’ta reaktif arayüzleri küçük örneklerle öğren.</p></div></div><div className="ecosystem-grid"><Link className="ecosystem-card" href="/dersler?yol=tauri"><h3>Tauri <ArrowRight size={16}/></h3></Link><Link className="ecosystem-card" href="/dersler?yol=dioxus"><h3>Dioxus <ArrowRight size={16}/></h3></Link></div></section>
   <section className="shell bottom-section"><div className="bottom-cta"><div><h2>İlk programın seni bekliyor.</h2><p>Bir ders seç, kodu değiştir ve sonucunu anında gör.</p></div><Link className="button button-primary" href={lessons[0]?`/dersler/${lessons[0].slug}`:'/dersler'}>İlk derse geç <ArrowRight size={17}/></Link></div></section>
 </>
}

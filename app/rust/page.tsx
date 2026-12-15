import Link from 'next/link'
import {ArrowRight,Code2,Layers3} from 'lucide-react'
import {db} from '@/lib/db'
import {CodeEditor} from '@/components/editor'
import {neonStyle} from '@/lib/academy-theme'
import {pathHref,pathIds} from '@/lib/paths'
import {AcademyHero,PathCards,ResourcesSection} from '@/components/academy-landing'
export const metadata={title:'Rust Academy | EduLang'}
const demo='fn main() {\n    let dil = "Rust";\n    println!("Merhaba, {dil}! 🦀");\n}'
const sources=[
 {href:'https://doc.rust-lang.org/book/',label:'The Rust Programming Language'},
 {href:'https://doc.rust-lang.org/rust-by-example/',label:'Rust by Example'},
 {href:'https://doc.rust-lang.org/std/',label:'std belgeleri'},
 {href:'https://docs.rs/',label:'docs.rs'},
 {href:'https://crates.io/',label:'crates.io'},
 {href:'https://rustup.rs/',label:'rustup'},
]
export default async function RustHome(){
 const courses=await db.course.findMany({where:{id:{in:[...pathIds]}},include:{modules:{include:{_count:{select:{lessons:true}}}}}})
 const ordered=pathIds.map(id=>courses.find(c=>c.id===id)).filter((c):c is NonNullable<typeof c>=>!!c)
 const items=ordered.map((c,i)=>({id:c.id,href:pathHref('/dersler',c.id),title:c.title,description:c.description,label:i<3?`0${i+1} / DİL YOLU`:'PROJE YOLU',lessons:c.modules.reduce((s,m)=>s+m._count.lessons,0),modules:c.modules.length}))
 const total=items.reduce((s,i)=>s+i.lessons,0)
 return <main className="shell interior rust-landing neon neon-landing" style={neonStyle('rust')}>
  <div className="eyebrow section-label"><span/> EDULANG / RUST ACADEMY</div>
  <AcademyHero title="Rust’ı yazarak öğren." lead="Ownership’ten async’e, temellerden gerçek web projelerine. Türkçe dersler, gerçek Rust çıktısı, testler ve kalıcı ilerleme tek yerde."
   actions={<><Link className="button button-primary" href={pathHref('/dersler','temeller')}>Temellerden başla <ArrowRight size={17}/></Link><Link className="button button-outline" href="#ogrenme-yollari">Öğrenme yolları <Layers3 size={16}/></Link><Link className="button button-outline" href="/oyun-alani">Oyun alanı <Code2 size={16}/></Link><Link className="button button-outline" href="/panel">İlerlemem</Link></>}
   stats={`${total} uygulamalı ders · ${items.length} öğrenme yolu`}
   demo={<><CodeEditor starter={demo} language="rust" compact/><p className="small">Örneği değiştirip çalıştırabilirsin.</p></>}/>
  {items.length?<PathCards items={items} heading="Temelden projelere" intro="Önce dilin yapı taşlarını öğren; sonra async, ileri seviye konular ve web/masaüstü projelerine geç."/>:<p className="review-empty">İçerik henüz yüklenmedi.</p>}
  <ResourcesSection links={sources}>Dersler resmî Rust belgelerine dayanır. Kodlarını yerelde çalıştırmak için rustup ile Rust’ı kur; kütüphaneleri crates.io’da ara ve docs.rs’te oku.</ResourcesSection>
 </main>
}

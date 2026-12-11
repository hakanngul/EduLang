import { CodeEditor } from '@/components/editor'
import { db } from '@/lib/db'
export const metadata={title:'Oyun Alanı'}
export default async function Playground({searchParams}:{searchParams:Promise<{ornek?:string|string[]}>}){
 const raw=(await searchParams).ornek
 const ornek=typeof raw==='string'&&raw.length<=80?raw:undefined
 const entry=ornek?await db.referenceEntry.findUnique({where:{slug:ornek},select:{example:true,title:true}}):null
 return <div className="shell interior playground"><div className="eyebrow section-label"><span/> RUST OYUN ALANI</div><h1>Yaz, çalıştır, keşfet.</h1><p className="page-lead">{entry?`${entry.title} örneği editöre yüklendi. Kodu çalıştır, değiştir ve tekrar dene.`:'Kendi Rust kodunu yaz ve sonucunu gör. Ortam Rust 2024 edition ve standart kütüphaneyi destekler.'}</p><CodeEditor starter={entry?.example??'fn main() {\n    let mesaj = "Merhaba, Rust!";\n    println!("{mesaj}");\n}'}/></div>
}

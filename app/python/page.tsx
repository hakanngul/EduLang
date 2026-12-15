import Link from 'next/link'
import {ArrowRight,Code2,Layers3} from 'lucide-react'
import {db} from '@/lib/db'
import {themeStyle} from '@/lib/academy-theme'
import {CodeEditor} from '@/components/editor'
import {AcademyHero,PathCards,ResourcesSection} from '@/components/academy-landing'
export const metadata={title:'Python Academy | EduLang'}
const sources=[
 {href:'https://docs.python.org/3.14/tutorial/index.html',label:'Python Tutorial'},
 {href:'https://docs.python.org/3.14/library/index.html',label:'Python Standart Kütüphane'},
 {href:'https://docs.python.org/3.14/reference/index.html',label:'Python Dil Başvurusu'},
]
export default async function PythonHome(){
 const course=await db.course.findFirst({where:{language:'python'},orderBy:{id:'asc'},include:{modules:{orderBy:{position:'asc'},include:{lessons:{orderBy:{position:'asc'},select:{slug:true}}}}}})
 const modules=course?.modules??[]
 const lessonCount=modules.reduce((s,m)=>s+m.lessons.length,0)
 const first=modules.flatMap(m=>m.lessons)[0]
 const items=course?[{id:course.id,href:'/python/dersler',title:course.title,description:course.description,label:'01 / YOL',lessons:lessonCount,modules:modules.length}]:[]
 return <main className="shell interior py-surface neon neon-landing" style={themeStyle('python')}>
  <div className="eyebrow section-label"><span/> EDULANG / PYTHON ACADEMY</div>
  <AcademyHero title="Python’u yazarak öğren." lead="Değişkenlerden fonksiyonlara, veri yapılarından dosya ve hata yönetimine kadar Python’u Türkçe derslerle öğren. Her derste çalışan örnek ve alıştırma var; ardından projeler ve oyunlarla pekiştir."
   actions={<>{first&&<Link className="button button-primary" href={`/dersler/${first.slug}`}>İlk dersten başla <ArrowRight size={17}/></Link>}<Link className="button button-outline" href="#ogrenme-yollari">Öğrenme yolu <Layers3 size={16}/></Link><Link className="button button-outline" href="/python/oyun-alani">Oyun alanı <Code2 size={16}/></Link></>}
   stats={`${lessonCount} ders · ${modules.length} modül · Projeler ve oyunlar · Önkoşul yok`}
   demo={<><CodeEditor language="python" starter={'isimler = ["Ada", "Linus", "Guido"]\nfor i, isim in enumerate(isimler, start=1):\n    print(f"{i}. {isim}")\n'}/><p className="small">Kodun izole bir Python ortamında çalışır; ağ erişimi ve süre sınırı vardır.</p></>}/>
  <p className="save-note">Durum: önizleme. Dersler, projeler ve oyunlar açık; kod sunucuda izole bir ortamda çalıştırılır. Resmî belge bağlantıları dışında içerik EduLang’e özgüdür.</p>
  {!course?<p className="review-empty">İçerik henüz yüklenmedi.</p>:<PathCards items={items} heading="Temellerden projeye" intro="Önce dilin temelini oturt; sonra veri yapıları, fonksiyonlar, metin ve hata yönetimiyle küçük projeler yaz."/>}
  <ResourcesSection links={sources}>Dersler Python 3.14 resmî belgelerine dayanır. Serbest denemek için <Link href="/python/oyun-alani">oyun alanını</Link>, bilgini sınamak için <Link href="/oyunlar">oyunları</Link>, uygulamak için <Link href="/projeler">projeleri</Link> kullan.</ResourcesSection>
 </main>
}

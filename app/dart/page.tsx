import Link from 'next/link'
import {ArrowRight,Code2,Layers3} from 'lucide-react'
import {db} from '@/lib/db'
import {themeStyle} from '@/lib/academy-theme'
import {CodeEditor} from '@/components/editor'
import {AcademyHero,PathCards,ResourcesSection} from '@/components/academy-landing'
export const metadata={title:'Flutter + Dart Academy | EduLang'}
const sources=[
 {href:'https://docs.flutter.dev',label:'Flutter Belgeleri'},
 {href:'https://api.flutter.dev',label:'Flutter API Başvurusu'},
 {href:'https://dart.dev/language',label:'Dart Dil Turu'},
 {href:'https://dart.dev/libraries',label:'Dart Kütüphaneleri'},
 {href:'https://api.dart.dev',label:'Dart API Başvurusu'},
]
export default async function DartHome(){
 const course=await db.course.findFirst({where:{language:'dart'},orderBy:{id:'asc'},include:{modules:{orderBy:{position:'asc'},include:{lessons:{orderBy:{position:'asc'},select:{slug:true}}}}}})
 const flutter=await db.course.findFirst({where:{language:'flutter'},orderBy:{id:'asc'},include:{modules:{orderBy:{position:'asc'},include:{lessons:{orderBy:{position:'asc'},select:{slug:true}}}}}})
 const fModules=flutter?.modules??[]
 const fLessonCount=fModules.reduce((s,m)=>s+m.lessons.length,0)
 const modules=course?.modules??[]
 const lessonCount=modules.reduce((s,m)=>s+m.lessons.length,0)
 const first=modules.flatMap(m=>m.lessons)[0]
 const items=course?[{id:course.id,href:'/dart/dersler',title:course.title,description:course.description,label:'01 / YOL',lessons:lessonCount,modules:modules.length}]:[]
 if(flutter)items.push({id:flutter.id,href:'/flutter/dersler',title:flutter.title,description:flutter.description,label:'02 / YOL',lessons:fLessonCount,modules:fModules.length})
 return <main className="shell interior dart-surface neon neon-landing" style={themeStyle('flutter-dart')}>
  <div className="eyebrow section-label"><span/> EDULANG / FLUTTER + DART ACADEMY</div>
  <AcademyHero title="Dart’ı yazarak öğren." lead="Değişkenlerden null güvenliğine, sınıflardan async programlamaya kadar Dart’ı Türkçe derslerle öğren; ardından Flutter ile mobil arayüze ilerle. Her derste çalışan örnek ve alıştırma var; ardından projeler ve oyunlarla pekiştir."
   actions={<>{first&&<Link className="button button-primary" href={`/dersler/${first.slug}`}>İlk dersten başla <ArrowRight size={17}/></Link>}<Link className="button button-outline" href="#ogrenme-yollari">Öğrenme yolu <Layers3 size={16}/></Link><Link className="button button-outline" href="/dart/oyun-alani">Oyun alanı <Code2 size={16}/></Link></>}
   stats={`${lessonCount+fLessonCount} ders · ${modules.length+fModules.length} modül · Projeler ve oyunlar · Önkoşul yok`}
   demo={<><CodeEditor language="dart" starter={"void main() {\n  final isimler = ['Ada', 'Linus', 'Guido'];\n  for (final (i, isim) in isimler.indexed) {\n    print('${i + 1}. $isim');\n  }\n}\n"}/><p className="small">Kodun izole bir Dart ortamında çalışır; ağ erişimi ve süre sınırı vardır.</p></>}/>
  <p className="save-note">Durum: önizleme. Dart dersleri sunucuda izole bir ortamda çalıştırılır ve doğrulanır; Flutter dersleri statiktir (kod burada çalıştırılmaz, DartPad ile denenebilir) ve henüz otomatik test edilmez. Resmî belge bağlantıları dışında içerik EduLang’e özgüdür.</p>
  {!course?<p className="review-empty">İçerik henüz yüklenmedi.</p>:<PathCards items={items} heading="Temellerden projeye" intro="Önce dilin temelini oturt; sonra null güvenliği, koleksiyonlar, sınıflar ve async ile küçük projeler yaz."/>}
  <ResourcesSection links={sources}>Dersler Dart 3.14 resmî belgelerine dayanır. Serbest denemek için <Link href="/dart/oyun-alani">oyun alanını</Link>, bilgini sınamak için <Link href="/oyunlar">oyunları</Link>, uygulamak için <Link href="/projeler">projeleri</Link> kullan.</ResourcesSection>
 </main>
}

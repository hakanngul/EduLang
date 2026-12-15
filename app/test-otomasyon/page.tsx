import Link from 'next/link'
import {ArrowRight,Code2,Layers3} from 'lucide-react'
import {db} from '@/lib/db'
import {themeStyle} from '@/lib/academy-theme'
import {groupTaModules,taPaths} from '@/lib/ta-paths'
import {TsPlayground} from '@/components/ts-playground'
import {AcademyHero,PathCards,ResourcesSection} from '@/components/academy-landing'
export const metadata={title:'Test Otomasyonu Academy | EduLang'}
const sources=[
 {href:'https://www.typescriptlang.org/docs/',label:'TypeScript belgeleri'},
 {href:'https://playwright.dev/docs/intro',label:'Playwright belgeleri'},
 {href:'https://vitalets.github.io/playwright-bdd/',label:'playwright-bdd'},
 {href:'https://www.istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0',label:'ISTQB CTFL v4.0'},
]
const demo={
 starter:"export function kuponIndirimi(toplam: number, kupon: string): number {\n  // YAZ10 kuponu toplamdan %10 düşer; bilinmeyen kupon indirim yapmaz.\n  return toplam;\n}\n",
 solution:"export function kuponIndirimi(toplam: number, kupon: string): number {\n  return kupon === 'YAZ10' ? toplam * 0.9 : toplam;\n}\n",
 hints:['Kupon kodunu karşılaştır; eşleşirse toplam * 0.9 döndür.'],
 checks:[{call:"kuponIndirimi(200, 'YAZ10')",expected:180},{call:"kuponIndirimi(200, 'YOK')",expected:200},{call:"kuponIndirimi(0, 'YAZ10')",expected:0}],
}
export default async function TestAutomationHome(){
 const course=await db.course.findFirst({where:{language:'typescript'},include:{modules:{orderBy:{position:'asc'},include:{lessons:{orderBy:{position:'asc'},select:{slug:true}}}}}})
 const modules=course?.modules??[]
 const lessonCount=modules.reduce((sum,m)=>sum+m.lessons.length,0)
 const groups=groupTaModules(modules)
 const first=modules.flatMap(m=>m.lessons)[0]
 const items=groups.map((g,i)=>({id:g.path.id,href:`/test-otomasyon/dersler?yol=${g.path.id}`,title:g.path.title,description:g.path.blurb,label:`${String(i+1).padStart(2,'0')} / YOL`,lessons:g.modules.reduce((s,m)=>s+m.lessons.length,0),modules:g.modules.length}))
 return <main className="shell interior ta-surface neon neon-landing" style={themeStyle('test-automation')}>
  <div className="eyebrow section-label"><span/> EDULANG / TEST OTOMASYONU ACADEMY</div>
  <AcademyHero title="Test otomasyonunu yazarak öğren." lead="TypeScript, Playwright ve playwright-bdd ile web uygulamalarının UI ve API testlerini Türkçe derslerle yaz. Test düşüncesinden ISTQB temellerine, BDD’den kararlı testlere ve CI’a ilerle."
   actions={<>{first&&<Link className="button button-primary" href={`/dersler/${first.slug}`}>İlk dersten başla <ArrowRight size={17}/></Link>}<Link className="button button-outline" href="#ogrenme-yollari">Öğrenme yolları <Layers3 size={16}/></Link><Link className="button button-outline" href="/test-otomasyon/oyun-alani">Oyun alanı <Code2 size={16}/></Link></>}
   stats={`${lessonCount} ders · ${modules.length} modül · ${taPaths.length} öğrenme yolu · Önkoşul: temel JavaScript`}
   demo={<><TsPlayground lesson="landing-demo" starter={demo.starter} checks={demo.checks} hints={demo.hints} solution={demo.solution}/><p className="small">Gerçek mini alıştırma: kod tarayıcında derlenir ve vakalara karşı çalışır.</p></>}/>
  <p className="save-note">Durum: dersler açık. Her derste açıklama, çalışan örnek, alıştırma ve çözüm var. Sınırlar: alıştırmalar saf TypeScript’tir, gerçek tarayıcıda Playwright testi çalıştırılmaz; giriş yaptıysan tüm vakaları geçen dersler ilerlemene kaydedilir (sonuç tarayıcıda hesaplandığı için sunucu yeniden doğrulamaz). “Taslak” işaretli derslerde (ISTQB müfredatı, Playwright ve playwright-bdd örnekleri) içerik güncel sürümlerle henüz doğrulanmadı.</p>
  {!course?<p className="review-empty">İçerik henüz yüklenmedi.</p>:<PathCards items={items} heading="Düşünceden CI’a" intro="Önce test düşüncesini ve TypeScript’i oturt; sonra Playwright, BDD ve kararlı testlere geç."/>}
  <ResourcesSection links={sources}>Dersler resmî belgelere dayanır. Tarayıcıdaki alıştırmalar saf TypeScript ile çalışır; Playwright testlerini kendi bilgisayarında proje olarak çalıştırırsın, burada çalıştırılmaz. Serbest denemek için <Link href="/test-otomasyon/oyun-alani">oyun alanını</Link> kullan.</ResourcesSection>
 </main>
}

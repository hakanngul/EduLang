import Link from 'next/link'
import {ArrowRight,BookOpen,Clock3,Code2,ExternalLink,Layers3} from 'lucide-react'
import {db} from '@/lib/db'
import {themeStyle} from '@/lib/academy-theme'
import {groupTaModules,taPaths} from '@/lib/ta-paths'
import {TsPlayground} from '@/components/ts-playground'
export const metadata={title:'Test Otomasyonu Academy | EduLang'}
const demo={
 starter:"export function kuponIndirimi(toplam: number, kupon: string): number {\n  // YAZ10 kuponu toplamdan %10 düşer; bilinmeyen kupon indirim yapmaz.\n  return toplam;\n}\n",
 solution:"export function kuponIndirimi(toplam: number, kupon: string): number {\n  return kupon === 'YAZ10' ? toplam * 0.9 : toplam;\n}\n",
 hints:['Kupon kodunu karşılaştır; eşleşirse toplam * 0.9 döndür.'],
 checks:[{call:"kuponIndirimi(200, 'YAZ10')",expected:180},{call:"kuponIndirimi(200, 'YOK')",expected:200},{call:"kuponIndirimi(0, 'YAZ10')",expected:0}],
}
export default async function TestAutomationHome(){
 const course=await db.course.findFirst({where:{language:'typescript'},include:{modules:{orderBy:{position:'asc'},include:{lessons:{orderBy:{position:'asc'},select:{slug:true,title:true,summary:true,minutes:true,position:true}}}}}})
 const modules=course?.modules??[]
 const lessonCount=modules.reduce((sum,m)=>sum+m.lessons.length,0)
 const groups=groupTaModules(modules)
 const first=modules.flatMap(m=>m.lessons)[0]
 return <main className="shell interior ta-surface neon neon-landing" style={themeStyle('test-automation')}>
  <div className="eyebrow section-label"><span/> EDULANG / TEST OTOMASYONU ACADEMY</div>
  <section className="ac-hero"><div>
   <h1>Test otomasyonunu yazarak öğren.</h1>
   <p className="page-lead">TypeScript, Playwright ve playwright-bdd ile web uygulamalarının UI ve API testlerini Türkçe derslerle yaz. Test düşüncesinden ISTQB temellerine, BDD’den kararlı testlere ve CI’a ilerle.</p>
   <div className="ac-actions">{first&&<Link className="button button-primary" href={`/dersler/${first.slug}`}>İlk dersten başla <ArrowRight size={17}/></Link>}<Link className="button button-outline" href="#ogrenme-yollari">Öğrenme yolları <Layers3 size={16}/></Link><Link className="button button-outline" href="/test-otomasyon/oyun-alani">Oyun alanı <Code2 size={16}/></Link><Link className="button button-outline" href="#moduller">Tüm modüller</Link></div>
   <p className="small">{lessonCount} ders · {modules.length} modül · {taPaths.length} öğrenme yolu · Önkoşul: temel JavaScript</p>
  </div>
  <div className="ac-demo"><TsPlayground lesson="landing-demo" starter={demo.starter} checks={demo.checks} hints={demo.hints} solution={demo.solution}/><p className="small">Gerçek mini alıştırma: kod tarayıcında derlenir ve vakalara karşı çalışır.</p></div></section>
  <p className="save-note">Durum: dersler açık. Her derste açıklama, çalışan örnek, alıştırma ve çözüm var. Sınırlar: alıştırmalar saf TypeScript’tir, gerçek tarayıcıda Playwright testi çalıştırılmaz; giriş yaptıysan tüm vakaları geçen dersler ilerlemene kaydedilir (sonuç tarayıcıda hesaplandığı için sunucu yeniden doğrulamaz). “Taslak” işaretli derslerde (ISTQB müfredatı, Playwright ve playwright-bdd örnekleri) içerik güncel sürümlerle henüz doğrulanmadı.</p>
  {!course?<p className="review-empty">İçerik henüz yüklenmedi.</p>:<>
   <section className="ac-paths" id="ogrenme-yollari"><div className="eyebrow section-label"><span/> ÖĞRENME YOLLARI</div><h2>Düşünceden CI’a</h2><p>Önce test düşüncesini ve TypeScript’i oturt; sonra Playwright, BDD ve kararlı testlere geç.</p>
    <div className="ac-path-grid">{groups.map((g,i)=>{const n=g.modules.reduce((s,m)=>s+m.lessons.length,0);return <Link className="ac-path-card" href={`#yol-${g.path.id}`} key={g.path.id}><span className="ac-path-icon">{i<2?<BookOpen size={22}/>:<Layers3 size={22}/>}</span><small>{String(i+1).padStart(2,'0')} / YOL</small><h3>{g.path.title}</h3><p>{g.path.blurb}</p><span className="ac-path-foot">{g.modules.length} modül · {n} ders <ArrowRight size={17}/></span></Link>})}</div></section>
   <section id="moduller" className="ac-modules"><div className="eyebrow section-label"><span/> MODÜLLER VE DERSLER</div>
    {groups.map(g=><div className="ac-group" id={`yol-${g.path.id}`} key={g.path.id}><h2 className="ac-group-title">{g.path.title}</h2><div className="curriculum-modules">{g.modules.map(m=><section className="course-panel" key={m.id}><div className="course-panel-head"><span className="lesson-icon icon-0"><BookOpen size={20}/></span><div><h2>{m.title}</h2><p>{m.lessons.length} ders</p></div></div>{m.lessons.map(l=><Link key={l.slug} className="course-row" href={`/dersler/${l.slug}`}><span className="course-number">{String(l.position).padStart(2,'0')}</span><div><h3>{l.title}</h3><p>{l.summary}</p></div><span className="row-time"><Clock3 size={15}/> {l.minutes} dk</span><ArrowRight size={18}/></Link>)}</section>)}</div></div>)}
   </section></>}
  <section className="go-sources ta-sources"><h2>Kaynaklar ve araçlar</h2><p>Dersler resmî belgelere dayanır: <a href="https://www.typescriptlang.org/docs/" target="_blank" rel="noreferrer">TypeScript belgeleri <ExternalLink size={14}/></a>, <a href="https://www.istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0" target="_blank" rel="noreferrer">ISTQB CTFL v4.0 <ExternalLink size={14}/></a>, <a href="https://playwright.dev/docs/intro" target="_blank" rel="noreferrer">Playwright belgeleri <ExternalLink size={14}/></a> ve <a href="https://vitalets.github.io/playwright-bdd/" target="_blank" rel="noreferrer">playwright-bdd <ExternalLink size={14}/></a>. Tarayıcıdaki alıştırmalar saf TypeScript ile çalışır; Playwright testlerini kendi bilgisayarında proje olarak çalıştırırsın, burada çalıştırılmaz. Serbest denemek için <Link href="/test-otomasyon/oyun-alani">oyun alanını</Link> kullan.</p></section>
 </main>
}

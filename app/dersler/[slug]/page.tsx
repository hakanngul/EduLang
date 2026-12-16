import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, Clock3, Lightbulb, Target } from 'lucide-react'
import { db,courseLessons } from '@/lib/db'
import { courseProjects, localTutorials, pathHref, selectedPath } from '@/lib/paths'
import { currentUser } from '@/lib/auth'
import { CopyCode } from '@/components/copy-code'
import { CodeEditor } from '@/components/editor'
import { TsPlayground } from '@/components/ts-playground'
import { isPlaygroundLesson, parseChecks } from '@/lib/ta-playground'
import { istqbLabel, parseIstqbTag } from '@/lib/ta-istqb'
import { neonStyle } from '@/lib/academy-theme'
import { goPathOrder } from '@/lib/go-paths'
import { taPathIdOf } from '@/lib/ta-paths'
import { DartPadFrame } from '@/components/dartpad-frame'
import { SpeakerButton } from '@/components/speaker-button'
export default async function LessonPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params
 const [lesson,user]=await Promise.all([
  db.lesson.findUnique({where:{slug},include:{sources:true,module:{include:{course:true}}}}),
  currentUser(),
 ])
 if (!lesson) notFound()
 const courseId=lesson.module.courseId
 const isGo=lesson.module.course.language==='go'
 const isTa=lesson.module.course.language==='typescript'
 const isPy=lesson.module.course.language==='python'
 const isDart=lesson.module.course.language==='dart'
 const isFlutter=lesson.module.course.language==='flutter'
 const all=await courseLessons(courseId)
 const taPath=isTa?taPathIdOf(lesson.module.id):undefined
 const courseUrl=isTa?(taPath?`/test-otomasyon/dersler?yol=${taPath}`:'/test-otomasyon'):isPy?'/python/dersler':isDart?'/dart/dersler':isFlutter?'/flutter/dersler':isGo?`/go/dersler?yol=${courseId}`:pathHref('/dersler',courseId)
 const project=isGo||isTa||isPy||isDart||isFlutter?undefined:courseProjects[selectedPath(courseId)]
 const framework=isGo||isTa||isPy||isDart||isFlutter?lesson.module.course.title:localTutorials[selectedPath(courseId)]
 const goIndex=goPathOrder.indexOf(courseId as typeof goPathOrder[number])
 const followingCourse=isTa||isPy||isDart||isFlutter?null:isGo?(goIndex>=0?goPathOrder[goIndex+1]??null:null):courseId==='temeller'?'orta-seviye':courseId==='orta-seviye'?'ileri-seviye':courseId==='ileri-seviye'?'axum-todo':null
 const index=all.findIndex(l=>l.slug===slug)
 const next=index>=0?all[index+1]:undefined
 const [solutionText,solutionCode]=lesson.solution.split(isTa?'\n\n```ts\n':isPy?'\n\n```python\n':isDart||isFlutter?'\n\n```dart\n':isGo?'\n\n```go\n':'\n\n```rust\n')
 const taChecks=isTa?parseChecks(lesson.tests):[]
 const istqb=isTa?parseIstqbTag(lesson.tests):null
 const taPlayground=isTa&&isPlaygroundLesson(slug,taChecks)
 const done=user&&await db.lessonProgress.findUnique({where:{userId_lessonId:{userId:user.id,lessonId:slug}}})
 return <div className={`shell interior lesson-page neon${isGo ? " go-surface" : ""}${isPy ? " py-surface" : ""}${isDart||isFlutter ? " dart-surface" : ""}${isTa ? " ta-surface" : ""}${lesson.frameworkExample ? " framework-lesson" : ""}`} style={neonStyle(isTa?'test-automation':isPy?'python':isDart||isFlutter?'flutter-dart':isGo?'go':'rust')}>
  <Link className="back-link" href={courseUrl}><ArrowLeft size={15}/> {lesson.module.course.title}</Link>
  <div className="lesson-heading"><div className="eyebrow section-label"><span/> DERS {String(index+1).padStart(2,'0')}</div><h1>{lesson.title}</h1><p className="page-lead">{lesson.summary}</p><div className="lesson-meta"><span><Clock3 size={15}/> {lesson.minutes} dk</span><span>+{lesson.xp} XP</span>{istqb&&<span className="istqb-tag" title={`Öğrenme hedefi: ${istqb.lo.join(', ')} (${istqb.k})${istqb.verified?' · resmî syllabus ile doğrulandı':' · kısmen doğrulandı (Taslak)'}`}>{istqbLabel(istqb)} · {istqb.k}{!istqb.verified&&' · Taslak'}</span>}{done&&<span className="console-success"><Check size={15}/> Tamamlandı</span>}</div></div>
  <div className="lesson-layout"><article className="lesson-copy"><div className="lesson-copy-heading"><h2>Konu anlatımı</h2><SpeakerButton text={`${lesson.title}. ${lesson.explanation}`}/></div>{lesson.explanation.split(/\n\n+/).map((paragraph,index)=><p key={index} className="lesson-paragraph">{paragraph}</p>)}<h3><Target size={18}/> Öğrenme hedefleri</h3><ul>{lesson.objectives.map(x=><li key={x}>{x}</li>)}</ul>{lesson.frameworkExample&&<section className="framework-walkthrough" aria-label="Yerel framework örneği"><div className="framework-heading"><h3><BookOpen size={18}/> {framework} kod parçası</h3><CopyCode code={lesson.frameworkExample}/></div>{lesson.frameworkNotes&&<p>{lesson.frameworkNotes}</p>}<pre className="example-code"><code>{lesson.frameworkExample}</code></pre></section>}<h3><BookOpen size={18}/> {lesson.frameworkExample?`Tarayıcı için ${isPy?'Python':isDart?'Dart':isFlutter?'Flutter':isGo?'Go':'Rust'} örneği`:'Kod örneği'}</h3><pre className="example-code">{lesson.example}</pre><details><summary><Lightbulb size={17}/> İpuçları</summary><ul>{lesson.hints.map(x=><li key={x}>{x}</li>)}</ul></details><details><summary><Check size={17}/> Çözüm açıklaması</summary><p>{solutionText}</p>{solutionCode&&<pre className="example-code">{solutionCode.replace(/\n```$/u,'')}</pre>}</details><h3>Dokümantasyon</h3>{lesson.sources.map(s=><div key={s.id} className="source"><a href={s.url} target="_blank" rel="noreferrer">{s.title} <ArrowUpRight size={14}/></a><small>{s.edition} · {s.verifiedAt.toLocaleDateString('tr-TR',{timeZone:'UTC'})}</small></div>)}</article>
  <div className="lesson-workspace"><h2>{lesson.frameworkExample?'Tarayıcı alıştırması':'Alıştırma'}</h2>{lesson.frameworkExample&&<p className="small">Bu editör, konunun temel mantığını standart {isPy?'Python':isDart?'Dart':isGo?'Go':'Rust'} ile çalıştırır.</p>}<p>{lesson.exercise}</p>{isPy&&<p className="small">Kod EduLang’in izole Python çalıştırıcısında çalışır; tüm testler geçince ilerlemen sunucuda doğrulanıp kaydedilir.</p>}{isDart&&<p className="small">Kod EduLang’in izole Dart çalıştırıcısında çalışır; tüm testler geçince ilerlemen sunucuda doğrulanıp kaydedilir.</p>}{isGo&&<p className="small">Kodun çalıştırılmak üzere resmî Go Playground hizmetine gönderilir.</p>}{project&&<p className="save-note"><a href={`/projeler/${project.archive}.zip`} download>{project.title} Cargo projesini indir</a>{project.localFramework?` · Tarayıcıda Rust iş kuralları, Cargo projesinde gerçek ${project.localFramework} HTTP rotaları ve testleri`:' · Kaynak kodu, PostgreSQL şeması ve HTTP testleri'}</p>}{taPlayground?<><p className="small">Kod tarayıcında, izole bir ortamda çalışır. Tüm vakalar geçince (girişliysen) ilerlemen kaydedilir; sonuç tarayıcıda hesaplandığı için sunucu tarafından yeniden doğrulanmaz.</p><TsPlayground saveProgress lesson={lesson.slug} starter={lesson.starter} checks={taChecks} hints={lesson.hints} solution={(solutionCode??'').replace(/\n```\s*$/u,'')}/></>:isTa?<><p className="small">Bu ders statiktir: TypeScript çalıştırıcısı henüz açık değil, bu yüzden kod burada çalıştırılmaz ve ilerleme kaydedilmez. Başlangıç kodunu kendi ortamında dene.</p><pre className="example-code">{lesson.starter}</pre></>:isFlutter?<><p className="small">Bu ders statiktir: Flutter kodu burada çalıştırılmaz ve ilerleme sunucuda doğrulanmaz. Başlangıç kodunu aşağıdan kopyalayıp kendi Flutter ortamında veya DartPad'de dene.</p><pre className="example-code">{lesson.starter}</pre><DartPadFrame/></>:<CodeEditor starter={lesson.starter} lesson={lesson.slug} language={isPy?'python':isDart?'dart':isGo?'go':'rust'}/>}{!user&&<p className="save-note"><Link href={`/giris?sonraki=/dersler/${slug}`}>Giriş yap</Link> ve başarılı testlerden sonra ilerlemeni kaydet.</p>}</div></div>
 <div className="next-row"><Link href={courseUrl} className="button button-outline">Derslere dön</Link>{next&&<Link href={`/dersler/${next.slug}`} className="button button-primary">{next.title} <ArrowRight size={16}/></Link>}{!next&&followingCourse&&<Link href={isGo?`/go/dersler?yol=${followingCourse}`:pathHref('/dersler',followingCourse)} className="button button-primary">Sonraki öğrenme yolu <ArrowRight size={16}/></Link>}</div></div>
}

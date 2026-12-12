import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowRight, Award, BookOpen, CheckCircle2, Flame, Zap } from 'lucide-react'
import { SignOut } from '@/components/account'
import { PathNavigation } from '@/components/path-navigation'
import { pathHref, selectedPath } from '@/lib/paths'
import { currentUser } from '@/lib/auth'
import { courseLessons,db } from '@/lib/db'
import { LearningSettings } from '@/components/learning-settings'
import { orderGoPaths } from '@/lib/go-paths'
import { missionWindow } from '@/lib/gamification'
export const metadata={title:'Öğrenme paneli'}
export default async function Dashboard({searchParams}:{searchParams:Promise<{yol?:string}>}){
 const requested=(await searchParams).yol
 const goCourses=await db.course.findMany({where:{language:'go'},select:{id:true,title:true},orderBy:{id:'asc'}})
 const orderedGoCourses=orderGoPaths(goCourses)
 const id=orderedGoCourses.some(course=>course.id===requested)?requested!:selectedPath(requested)
 const isGo=goCourses.some(course=>course.id===id)
 const user=await currentUser()
 if(!user) redirect('/giris')
 const [lessons,progress,xp,course,reviewCount,dueCount,stars,missionXp]=await Promise.all([courseLessons(id),db.lessonProgress.findMany({where:{userId:user.id}}),db.xPTransaction.aggregate({where:{userId:user.id},_sum:{amount:true}}),db.course.findUnique({where:{id},select:{title:true}}),db.userReviewCard.count({where:{userId:user.id}}),db.userReviewCard.count({where:{userId:user.id,dueAt:{lte:new Date()}}}),db.lessonStar.findMany({where:{userId:user.id},select:{lessonId:true,stars:true}}),db.xPTransaction.findMany({where:{userId:user.id,rewardKey:{startsWith:'daily:'}},select:{rewardKey:true,createdAt:true}})])
 const lessonIds=new Set(lessons.map(lesson=>lesson.slug))
 const done=new Set(progress.filter(entry=>lessonIds.has(entry.lessonId)).map(entry=>entry.lessonId))
 const starMap=new Map(stars.map(item=>[item.lessonId,item.stars]))
 const {dayKey:todayKey,weekKey}=missionWindow()
 const dailyDone=missionXp.some(item=>item.rewardKey===`daily:${todayKey}`)
 const weeklyBonus=await db.xPTransaction.findUnique({where:{userId_rewardKey:{userId:user.id,rewardKey:`weekly:${weekKey}`}}})
 const dayKey=(date:Date)=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',dateStyle:'short'}).format(date)
 const days=new Set([...progress.map(p=>dayKey(p.completedAt)),...missionXp.map(x=>dayKey(x.createdAt))])
 const date=new Date()
 if(!days.has(dayKey(date))) date.setUTCDate(date.getUTCDate()-1)
 let streak=0
 while(days.has(dayKey(date))){streak++;date.setUTCDate(date.getUTCDate()-1)}
 const score=xp._sum.amount??0
 const localNow=new Date(Date.now()+3*3600000)
 const weekStart=new Date(Date.UTC(localNow.getUTCFullYear(),localNow.getUTCMonth(),localNow.getUTCDate()-((localNow.getUTCDay()+6)%7))-3*3600000)
 const [weeklyCompleted,achievements]=await Promise.all([
  db.lessonProgress.count({where:{userId:user.id,completedAt:{gte:weekStart}}}),
  db.userAchievement.findMany({where:{userId:user.id},include:{achievement:true},orderBy:{earnedAt:'asc'}}),
 ])
 const next=lessons.find(lesson=>!done.has(lesson.slug))
 const percent=lessons.length?Math.round(done.size*100/lessons.length):0
 return <div className={`shell interior dashboard${isGo?" go-surface":""}`}><div className="section-top"><div><div className="eyebrow section-label"><span/> ÖĞRENME PANELİ</div><h1>Merhaba, {user.name}.</h1><p className="page-lead">{isGo?'Go':'Rust'} yolculuğuna kaldığın yerden devam et.</p></div><SignOut/></div>
 {isGo?<nav className="go-tabs" aria-label="Go öğrenme yolları">{orderedGoCourses.map(course=><Link key={course.id} href={`/panel?yol=${course.id}`} aria-current={id===course.id?'page':undefined}>{course.title}</Link>)}<Link href="/panel">Rust yolları</Link></nav>:<><PathNavigation active={selectedPath(requested)} base="/panel"/><p className="small"><Link href="/panel?yol=go-temeller">Go Academy ilerlemeni gör →</Link></p></>}
 <div className="stat-grid">{[{icon:BookOpen,label:'Tamamlanan ders',value:`${done.size}/${lessons.length}`},{icon:Zap,label:'Toplam XP',value:score},{icon:Award,label:'Seviye',value:1+Math.floor(score/100)},{icon:Flame,label:'Günlük seri',value:`${streak} gün`}].map(({icon:Icon,label,value})=><div className="stat" key={label}><Icon size={19}/><small>{label}</small><strong>{value}</strong></div>)}</div>
 <div className="course-panel dashboard-course"><div className="section-top"><div><h2>Tekrar kuyruğu</h2><p>{reviewCount} kayıtlı kavram · {dueCount} tekrara hazır</p></div><Link href="/tekrar" className="button button-outline">Tekrara geç <ArrowRight size={17}/></Link></div></div>
 <div className="mission-grid"><div className="course-panel dashboard-course mission-card"><h2>Günlük görev <span>+10 XP</span></h2><p>Bugün bir dersin testlerini başarıyla geç.</p><strong>{dailyDone?'Tamamlandı ✓':'Devam ediyor'}</strong></div><div className="course-panel dashboard-course mission-card"><h2>Haftalık görev <span>+30 XP</span></h2><p>Haftalık ders hedefini tamamla.</p><strong>{weeklyBonus?'Tamamlandı ✓':`${weeklyCompleted}/${user.weeklyGoal} ders`}</strong></div></div>
 <div className="course-panel dashboard-course"><div className="section-top"><div><h2>Haftalık hedef</h2><p>Bu hafta {weeklyCompleted}/{user.weeklyGoal} ders tamamlandı.</p></div><Link href="/liderlik" className="button button-outline">Liderlik tablosu <ArrowRight size={17}/></Link></div><progress max={user.weeklyGoal} value={Math.min(weeklyCompleted,user.weeklyGoal)} aria-label="Haftalık öğrenme hedefi"/><LearningSettings goal={user.weeklyGoal} visible={user.leaderboardVisible}/></div>
 <div className="course-panel dashboard-course"><div className="section-top"><div><h2>Mini oyunlar</h2><p>Kısa görevlerle çıktı tahmin et, hata bul ve ownership çalış.</p></div><Link href="/oyunlar" className="button button-outline">Oyunlara geç <ArrowRight size={17}/></Link></div></div>
 <div className="course-panel dashboard-course"><h2>Yıldızların</h2><p className="small">İlk başarılı testte 1 yıldız, sonraki gün tekrar geçince 2 yıldız, en az bir hafta sonra yeniden geçince 3 yıldız kazanırsın.</p><p className="lesson-stars">{stars.reduce((sum,item)=>sum+item.stars,0)} yıldız · {stars.filter(item=>item.stars===3).length} ders tam pekiştirildi</p></div>
 <div className="course-panel dashboard-course"><h2>Başarımlar</h2><div className="achievement-list">{achievements.length?achievements.map(({achievement})=><div className="achievement" key={achievement.id}><Award size={19}/><span><strong>{achievement.title}</strong><small>{achievement.description}</small></span></div>):<p className="small">İlk dersini tamamladığında başarımın burada görünecek.</p>}</div></div>
 <div className="course-panel dashboard-course"><div className="section-top"><div><h2>{course?.title}</h2><p>{next?`Sıradaki ders · ${next.title}`:'Tüm dersleri tamamladın.'}</p></div><Link href={next?`/dersler/${next.slug}`:isGo?`/go/dersler?yol=${id}`:pathHref('/dersler',id)} className="button button-primary">{next?'Derse devam et':'Dersleri incele'} <ArrowRight size={17}/></Link></div><progress max={100} value={percent} aria-label="Kurs ilerlemesi"/><span className="small">%{percent} tamamlandı</span></div>
 <div className="course-panel">{lessons.map(lesson=><Link className="course-row" href={`/dersler/${lesson.slug}`} key={lesson.slug}><span className="course-number">{done.has(lesson.slug)?<CheckCircle2 size={19}/>:<BookOpen size={18}/>}</span><div><h3>{lesson.title}</h3><p>{done.has(lesson.slug)?'Tamamlandı':lesson.summary}</p>{starMap.has(lesson.slug)&&<span className="lesson-stars" aria-label={`${starMap.get(lesson.slug)} yıldız`}>{'★'.repeat(starMap.get(lesson.slug)!)}{'☆'.repeat(3-starMap.get(lesson.slug)!)}</span>}</div><ArrowRight size={18}/></Link>)}</div></div>
}

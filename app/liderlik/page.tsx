import Link from 'next/link'
import { db, shouldUseMockDb } from '@/lib/db'
import { Prisma } from '@prisma/client'
import { missionWindow } from '@/lib/gamification'
export const metadata={title:'Liderlik tablosu'}
export default async function Leaderboard({searchParams}:{searchParams:Promise<{donem?:string;dil?:string}>}){
 const params=await searchParams
 const period=params.donem==='tum'?'tum':'hafta'
 const language=params.dil==='rust'||params.dil==='go'||params.dil==='python'||params.dil==='dart'||params.dil==='flutter'?params.dil:'all'
 const week=missionWindow().week
 const ranked=!(await shouldUseMockDb())?await (async()=>{
  const timeFilter=period==='hafta'?Prisma.sql`AND x."createdAt" >= ${week}`:Prisma.empty
  const languageFilter=language==='all'?Prisma.empty:Prisma.sql`AND x."rewardKey" LIKE 'lesson:%' AND c."language" = ${language}`
  return db.$queryRaw<Array<{id:string;name:string;score:bigint}>>`SELECT u."id",u."name",COALESCE(SUM(x."amount"),0)::bigint AS score FROM "User" u LEFT JOIN "XPTransaction" x ON x."userId"=u."id" ${timeFilter} LEFT JOIN "Lesson" l ON l."slug"=SUBSTRING(x."rewardKey" FROM 8) LEFT JOIN "Module" m ON m."id"=l."moduleId" LEFT JOIN "Course" c ON c."id"=m."courseId" WHERE u."leaderboardVisible"=true ${languageFilter} GROUP BY u."id",u."name" ORDER BY score DESC,u."id" ASC LIMIT 20`
 })():await (async()=>{
  const [users,txs,lessons]=await Promise.all([
   db.user.findMany({where:{leaderboardVisible:true},select:{id:true,name:true}}),
   db.xPTransaction.findMany({where:period==='hafta'?{createdAt:{gte:week}}:undefined,select:{userId:true,rewardKey:true,amount:true}}),
   db.lesson.findMany({select:{slug:true,module:{select:{course:{select:{language:true}}}}}}),
  ])
  const langBySlug=new Map(lessons.map(l=>[l.slug,l.module.course.language]))
  const scores=new Map<string,number>()
  for(const tx of txs){
   if(language!=='all'){
    if(!tx.rewardKey.startsWith('lesson:'))continue
    if(langBySlug.get(tx.rewardKey.slice(7))!==language)continue
   }
   scores.set(tx.userId,(scores.get(tx.userId)??0)+tx.amount)
  }
  return users.map(u=>({id:u.id,name:u.name,score:BigInt(scores.get(u.id)??0)})).sort((a,b)=>Number(b.score-a.score)||a.id.localeCompare(b.id)).slice(0,20)
 })()
 return <div className="shell interior leaderboard-page"><div className="eyebrow section-label"><span/> TOPLULUK</div><h1>Liderlik tablosu.</h1><p className="page-lead">Yalnızca görünür olmayı seçen öğrenciler listelenir. Genel sıralama ders ve görev XP’sini içerir. Dil filtreleri yalnızca o dilin ders XP’sini gösterir.</p><nav className="leaderboard-tabs" aria-label="Liderlik dönemi"><Link href={`/liderlik?donem=hafta&dil=${language}`} aria-current={period==='hafta'?'page':undefined}>Bu hafta</Link><Link href={`/liderlik?donem=tum&dil=${language}`} aria-current={period==='tum'?'page':undefined}>Tüm zamanlar</Link></nav><nav className="leaderboard-tabs" aria-label="Dil filtresi">{(['all','rust','go','python','dart','flutter'] as const).map(item=><Link key={item} href={`/liderlik?donem=${period}&dil=${item}`} aria-current={language===item?'page':undefined}>{item==='all'?'Tüm diller':item==='rust'?'Rust':item==='go'?'Go':item==='python'?'Python':item==='flutter'?'Flutter':'Dart'}</Link>)}</nav><div className="course-panel">{ranked.length?ranked.map((row,index)=><div className="course-row" key={row.id}><span className="course-number">{index+1}</span><div><h3>{row.name}</h3></div><strong>{Number(row.score)} XP</strong></div>):<p className="review-empty">Henüz görünür öğrenci yok. <Link href="/panel">Panelinden katılabilirsin.</Link></p>}</div></div>
}

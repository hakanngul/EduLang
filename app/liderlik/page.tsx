import Link from 'next/link'
import { db } from '@/lib/db'
export const metadata={title:'Liderlik tablosu'}
export default async function Leaderboard(){
 const rows=await db.$queryRaw<Array<{id:string,name:string,score:bigint}>>`
  SELECT u."id",u."name",COALESCE(SUM(x."amount"),0)::bigint AS score
  FROM "User" u LEFT JOIN "XPTransaction" x ON x."userId"=u."id"
  WHERE u."leaderboardVisible"=true
  GROUP BY u."id",u."name"
  ORDER BY score DESC,u."id" ASC LIMIT 20`
 return <div className="shell interior leaderboard-page"><div className="eyebrow section-label"><span/> TOPLULUK</div><h1>Liderlik tablosu.</h1><p className="page-lead">Yalnızca adını göstermeyi seçen öğrenciler listelenir. XP, başarılı derslerin ilk tamamlanmasında kazanılır.</p><div className="course-panel">{rows.length?rows.map((row,index)=><div className="course-row" key={row.id}><span className="course-number">{index+1}</span><div><h3>{row.name}</h3></div><strong>{Number(row.score)} XP</strong></div>):<p className="review-empty">Henüz görünür öğrenci yok. <Link href="/panel">Panelinden katılabilirsin.</Link></p>}</div></div>
}

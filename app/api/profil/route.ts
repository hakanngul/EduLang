import { z } from 'zod'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { allowedOrigin,readJson,rateLimit } from '@/lib/http'

const schema=z.object({weeklyGoal:z.number().int().min(1).max(14),leaderboardVisible:z.boolean()})
export async function POST(req:Request){
 if(!allowedOrigin(req)) return Response.json({error:'İstek kaynağı doğrulanamadı.'},{status:403})
 const user=await currentUser()
 if(!user) return Response.json({error:'Oturum açmalısın.'},{status:401})
 if(!await rateLimit('profile',user.id,20,60)) return Response.json({error:'Çok sık istek gönderildi.'},{status:429})
 const parsed=schema.safeParse(await readJson(req,1000).catch(()=>null))
 if(!parsed.success) return Response.json({error:'Haftalık hedef 1 ile 14 arasında olmalıdır.'},{status:400})
 const updated=await db.user.update({where:{id:user.id},data:parsed.data,select:{weeklyGoal:true,leaderboardVisible:true}})
 return Response.json(updated)
}

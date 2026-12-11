import { z } from 'zod'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { allowedOrigin,clientKey,rateLimit,readJson } from '@/lib/http'
import { ruleBasedAssistant } from '@/lib/learning-assistant'

const schema=z.object({code:z.string().max(12000),diagnostics:z.string().max(12000)})
export async function POST(req:Request){
 if(!allowedOrigin(req)) return Response.json({error:'İstek kaynağı doğrulanamadı.'},{status:403})
 const parsed=schema.safeParse(await readJson(req,26000).catch(()=>null))
 if(!parsed.success) return Response.json({error:'Kod veya derleyici çıktısı geçersiz.'},{status:400})
 const user=await currentUser()
 if(!await rateLimit('guide',user?.id||clientKey(req),user?30:12,60))return Response.json({error:'Yardım sınırına ulaştın.'},{status:429})
 const count=user?await db.lessonProgress.count({where:{userId:user.id}}):0
 return Response.json(ruleBasedAssistant.explain({...parsed.data,level:count>=10?'gelisen':'baslangic'}))
}

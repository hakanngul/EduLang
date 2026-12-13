import { z } from 'zod'
import { db } from '@/lib/db'
import { currentUser } from '@/lib/auth'
import { allowedOrigin,clientKey,rateLimit,readJson } from '@/lib/http'
import { previousRepair,repairAnswer } from '@/lib/game-repair'

const schema=z.object({id:z.string().min(1).max(100),index:z.number().int().min(1).max(5)})
export async function POST(req:Request){
 if(!allowedOrigin(req))return Response.json({error:'İstek kaynağı doğrulanamadı.'},{status:403})
 const parsed=schema.safeParse(await readJson(req,1000).catch(()=>null))
 if(!parsed.success)return Response.json({error:'İpucu isteği geçersiz.'},{status:400})
 const user=await currentUser()
 if(!await rateLimit('repair-hint',user?.id||clientKey(req),15,60))return Response.json({error:'İpucu sınırına ulaştın.'},{status:429})
 const game=await db.gameChallenge.findUnique({where:{id:parsed.data.id}})
 if(!game||game.type!=='REPAIR')return Response.json({error:'Görev bulunamadı.'},{status:404})
 const answer=repairAnswer(game.answer)
 if(!answer||parsed.data.index>answer.hints.length)return Response.json({error:'Başka ipucu yok.'},{status:400})
 if(user){
  const previous=await previousRepair(game.id,game.language,game.position)
  if(previous){const unlocked=await db.gameRepairProgress.findUnique({where:{userId_challengeId:{userId:user.id,challengeId:previous.id}},select:{passed:true}});if(!unlocked?.passed)return Response.json({error:'Bu görev henüz açılmadı.'},{status:403})}
  const progress=await db.gameRepairProgress.upsert({where:{userId_challengeId:{userId:user.id,challengeId:game.id}},create:{userId:user.id,challengeId:game.id},update:{}})
  if(parsed.data.index>progress.hintsUsed+1)return Response.json({error:'İpuçlarını sırayla aç.'},{status:409})
  if(parsed.data.index===progress.hintsUsed+1)await db.gameRepairProgress.update({where:{userId_challengeId:{userId:user.id,challengeId:game.id}},data:{hintsUsed:{increment:1}}})
 }
 return Response.json({hint:answer.hints[parsed.data.index-1],index:parsed.data.index,total:answer.hints.length},{headers:{'Cache-Control':'no-store'}})
}

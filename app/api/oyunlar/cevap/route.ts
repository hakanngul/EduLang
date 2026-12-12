import { z } from 'zod'
import { db } from '@/lib/db'
import { currentUser } from '@/lib/auth'
import { allowedOrigin, clientKey, rateLimit, readJson } from '@/lib/http'
import { missionWindow } from '@/lib/gamification'

const schema=z.object({id:z.string().min(1).max(100),response:z.union([z.number().int().min(0).max(10),z.array(z.number().int().min(0).max(10)).min(1).max(8)])})
export async function POST(req:Request){
 if(!allowedOrigin(req))return Response.json({error:'İstek kaynağı doğrulanamadı.'},{status:403})
 const parsed=schema.safeParse(await readJson(req,3000).catch(()=>null))
 if(!parsed.success)return Response.json({error:'Geçerli bir cevap seç.'},{status:400})
 const user=await currentUser()
 if(!await rateLimit('game',user?.id||clientKey(req),30,60))return Response.json({error:'Çok hızlı cevap gönderiyorsun. Bir dakika sonra tekrar dene.'},{status:429})
 const game=await db.gameChallenge.findUnique({where:{id:parsed.data.id}})
 if(!game)return Response.json({error:'Oyun bulunamadı.'},{status:404})
 const answer=game.answer as number|number[]
 const response=parsed.data.response
 const valid=Array.isArray(answer)?Array.isArray(response)&&response.length===answer.length:typeof response==='number'
 if(!valid)return Response.json({error:'Bu oyun için cevap biçimi geçersiz.'},{status:400})
 const correct=Array.isArray(answer)?(response as number[]).every((value,index)=>value===answer[index]):response===answer
 let earned=0
 let dailyBonus=0
 let firstAttempt=false
 if(user){
  await db.$transaction(async tx=>{
   const inserted=await tx.gameAttempt.createMany({data:{userId:user.id,challengeId:game.id,response,passed:correct},skipDuplicates:true})
   firstAttempt=inserted.count===1
   if(firstAttempt&&correct){
    const reward=await tx.xPTransaction.createMany({data:{userId:user.id,rewardKey:`game:${game.id}`,amount:game.xp},skipDuplicates:true})
    earned=reward.count?game.xp:0
    if(reward.count){
     const bonus=await tx.xPTransaction.createMany({data:{userId:user.id,rewardKey:`daily-game:${missionWindow().dayKey}`,amount:10},skipDuplicates:true})
     dailyBonus=bonus.count?10:0
    }
    const wins=await tx.gameAttempt.count({where:{userId:user.id,passed:true}})
    const badges=[wins>=1&&'ilk-oyun',wins>=5&&'oyun-ustasi'].filter((id):id is string=>typeof id==='string')
    if(badges.length)await tx.userAchievement.createMany({data:badges.map(achievementId=>({userId:user.id,achievementId})),skipDuplicates:true})
   }
  })
 }
 return Response.json({correct,answer,explanation:game.explanation,earned,dailyBonus,firstAttempt,saved:!!user},{headers:{'Cache-Control':'no-store'}})
}

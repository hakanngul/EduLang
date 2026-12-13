import { z } from 'zod'
import { db } from '@/lib/db'
import { currentUser } from '@/lib/auth'
import { allowedOrigin,clientKey,rateLimit,readJson } from '@/lib/http'
import { missionWindow } from '@/lib/gamification'
import { previousRepair,repairAnswer,repairTips,runRepair } from '@/lib/game-repair'
import { acquireRunnerLease,releaseRunnerLease } from '@/lib/runner-capacity'

const schema=z.object({id:z.string().min(1).max(100),code:z.string().min(1).max(12000).refine(value=>Buffer.byteLength(value)<=12000)})
export async function POST(req:Request){
 if(!allowedOrigin(req))return Response.json({error:'İstek kaynağı doğrulanamadı.'},{status:403})
 const parsed=schema.safeParse(await readJson(req,26000).catch(()=>null))
 if(!parsed.success)return Response.json({error:'Geçerli bir kod gönder.'},{status:400})
 const user=await currentUser()
 if(!await rateLimit('repair',user?.id||clientKey(req),user?20:8,60))return Response.json({error:'Çok sık test yapıyorsun. Bir dakika sonra tekrar dene.'},{status:429})
 const game=await db.gameChallenge.findUnique({where:{id:parsed.data.id}})
 if(!game||game.type!=='REPAIR')return Response.json({error:'Kodu Onar görevi bulunamadı.'},{status:404})
 const answer=repairAnswer(game.answer)
 if(!answer)return Response.json({error:'Görev testleri yapılandırılmamış.'},{status:500})
 if(user){
  const previous=await previousRepair(game.id,game.language,game.position)
  if(previous){const unlocked=await db.gameRepairProgress.findUnique({where:{userId_challengeId:{userId:user.id,challengeId:previous.id}},select:{passed:true}});if(!unlocked?.passed)return Response.json({error:'Önce önceki Kodu Onar görevini tamamla.'},{status:403})}
 }
 const lease=await acquireRunnerLease(user?.id||clientKey(req))
 if(!lease)return Response.json({error:'Önceki kodun hâlâ çalışıyor. Biraz sonra yeniden dene.'},{status:429})
 let evaluated:Awaited<ReturnType<typeof runRepair>>
 try{evaluated=await runRepair(game.language,parsed.data.code,answer.cases)}
 finally{await releaseRunnerLease(lease).catch(()=>{})}
 if(evaluated.unavailable)return Response.json({error:evaluated.diagnostics},{status:503})
 let earned=0,dailyBonus=0,stars=0,attempts=0,firstCompleted=false
 if(user){
  await db.$transaction(async tx=>{
   const initial=await tx.gameRepairProgress.upsert({where:{userId_challengeId:{userId:user.id,challengeId:game.id}},create:{userId:user.id,challengeId:game.id},update:{}})
   if(initial.passed){stars=initial.stars;attempts=initial.attempts;return}
   const nextAttempts=initial.attempts+1
   const score=nextAttempts===1&&initial.hintsUsed===0?3:nextAttempts<=2&&initial.hintsUsed<=1?2:1
   const updated=await tx.gameRepairProgress.updateMany({where:{userId:user.id,challengeId:game.id,passed:false},data:{attempts:{increment:1},...(evaluated.passed?{passed:true,stars:score,completedAt:new Date()}: {})}})
   if(!updated.count)return
   attempts=nextAttempts
   if(evaluated.passed){
    firstCompleted=true;stars=score
    const reward=await tx.xPTransaction.createMany({data:{userId:user.id,rewardKey:`game:${game.id}`,amount:game.xp},skipDuplicates:true})
    earned=reward.count?game.xp:0
    if(earned){const bonus=await tx.xPTransaction.createMany({data:{userId:user.id,rewardKey:`daily-game:${missionWindow().dayKey}`,amount:10},skipDuplicates:true});dailyBonus=bonus.count?10:0}
   }
  })
 }
 return Response.json({passed:evaluated.passed,passedCount:evaluated.passedCount,total:answer.cases.length,diagnostics:evaluated.diagnostics,tips:repairTips(game.language,evaluated.diagnostics),explanation:evaluated.passed?game.explanation:undefined,solution:evaluated.passed?answer.solution:undefined,earned,dailyBonus,stars,attempts,firstCompleted,saved:!!user},{headers:{'Cache-Control':'no-store'}})
}

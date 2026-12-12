import type { Prisma } from '@prisma/client'

const DAY = 86400000
const localDay = (date:Date) => new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate()) + 3*3600000).toISOString().slice(0,10)
function dayStart(date:Date) {
 const local = new Date(date.getTime()+3*3600000)
 return new Date(Date.UTC(local.getUTCFullYear(),local.getUTCMonth(),local.getUTCDate())-3*3600000)
}
function weekStart(date:Date) {
 const start=dayStart(date)
 const local=new Date(start.getTime()+3*3600000)
 return new Date(start.getTime()-((local.getUTCDay()+6)%7)*DAY)
}
export function missionWindow(now=new Date()){const today=dayStart(now);return {today,week:weekStart(now),dayKey:localDay(today),weekKey:localDay(weekStart(now))}}

export async function recordLessonResult(tx:Prisma.TransactionClient,userId:string,lessonId:string,xp:number,passed:boolean,now=new Date()) {
 await tx.submission.create({data:{userId,lessonId,passed,createdAt:now}})
 if(!passed)return null
 const {today,week,dayKey,weekKey}=missionWindow(now)
 await tx.lessonProgress.createMany({data:{userId,lessonId,completedAt:now},skipDuplicates:true})
 await tx.xPTransaction.createMany({data:{userId,rewardKey:`lesson:${lessonId}`,amount:xp,createdAt:now},skipDuplicates:true})
 await tx.lessonStar.createMany({data:{userId,lessonId,stars:1,firstPassedAt:now,lastReviewedAt:now},skipDuplicates:true})
 const record=await tx.lessonStar.findUniqueOrThrow({where:{userId_lessonId:{userId,lessonId}}})
 let target=record.stars
 if(record.stars===1&&dayStart(record.firstPassedAt).getTime()<today.getTime())target=2
 if(record.stars===2&&dayStart(record.lastReviewedAt).getTime()<today.getTime()&&today.getTime()-dayStart(record.firstPassedAt).getTime()>=7*DAY)target=3
 if(target>record.stars)await tx.lessonStar.updateMany({where:{userId,lessonId,stars:{lt:target}},data:{stars:target,lastReviewedAt:now}})
 await tx.xPTransaction.createMany({data:{userId,rewardKey:`daily:${dayKey}`,amount:10,createdAt:now},skipDuplicates:true})
 const [weeklyCompleted,user]=await Promise.all([tx.lessonProgress.count({where:{userId,completedAt:{gte:week}}}),tx.user.findUniqueOrThrow({where:{id:userId},select:{weeklyGoal:true}})])
 if(weeklyCompleted>=user.weeklyGoal)await tx.xPTransaction.createMany({data:{userId,rewardKey:`weekly:${weekKey}`,amount:30,createdAt:now},skipDuplicates:true})
 return target
}

import type { Prisma } from '@prisma/client'

export async function awardAchievements(tx: Prisma.TransactionClient,userId:string){
 const [completed,fundamentals,totalFundamentals]=await Promise.all([
  tx.lessonProgress.count({where:{userId}}),
  tx.lessonProgress.count({where:{userId,lesson:{module:{courseId:'temeller'}}}}),
  tx.lesson.count({where:{module:{courseId:'temeller'}}}),
 ])
 const earned=[
  completed>=1&&'ilk-adim',
  completed>=5&&'bes-ders',
  completed>=10&&'on-ders',
  totalFundamentals>0&&fundamentals===totalFundamentals&&'temeller-ustasi',
 ].filter((id):id is string=>typeof id==='string')
 if(earned.length) await tx.userAchievement.createMany({data:earned.map(achievementId=>({userId,achievementId})),skipDuplicates:true})
}

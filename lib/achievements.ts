import type { Prisma } from '@prisma/client'

export async function awardAchievements(tx: Prisma.TransactionClient,userId:string){
 const [completed,fundamentals,totalFundamentals,twoStars,threeStars]=await Promise.all([
  tx.lessonProgress.count({where:{userId}}),
  tx.lessonProgress.count({where:{userId,lesson:{module:{courseId:'temeller'}}}}),
  tx.lesson.count({where:{module:{courseId:'temeller'}}}),
  tx.lessonStar.count({where:{userId,stars:{gte:2}}}),
  tx.lessonStar.count({where:{userId,stars:{gte:3}}}),
 ])
 const earned=[
  completed>=1&&'ilk-adim',
  completed>=5&&'bes-ders',
  completed>=10&&'on-ders',
  completed>=1&&'ilk-yildiz',
  twoStars>=1&&'pekiştirme',
  threeStars>=1&&'kalici-bilgi',
  totalFundamentals>0&&fundamentals===totalFundamentals&&'temeller-ustasi',
 ].filter((id):id is string=>typeof id==='string')
 if(earned.length) await tx.userAchievement.createMany({data:earned.map(achievementId=>({userId,achievementId})),skipDuplicates:true})
}

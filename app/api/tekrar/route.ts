import { z } from 'zod'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { allowedOrigin, rateLimit, readJson } from '@/lib/http'

const schema=z.discriminatedUnion('action',[
 z.object({action:z.literal('save'),slug:z.string().min(1).max(80)}),
 z.object({action:z.literal('remove'),slug:z.string().min(1).max(80)}),
 z.object({action:z.literal('answer'),questionId:z.string().min(1).max(100),choice:z.number().int().min(0).max(5)}),
])
export async function POST(req:Request){
 if(!allowedOrigin(req)) return Response.json({error:'İstek kaynağı doğrulanamadı.'},{status:403})
 const user=await currentUser()
 if(!user) return Response.json({error:'Tekrar kuyruğu için giriş yap.'},{status:401})
 if(!await rateLimit('review',user.id,40,60)) return Response.json({error:'Çok sık istek gönderildi.'},{status:429})
 const parsed=schema.safeParse(await readJson(req,2000).catch(()=>null))
 if(!parsed.success) return Response.json({error:'Geçersiz istek.'},{status:400})
 const input=parsed.data
 if(input.action==='save'){
  const entry=await db.referenceEntry.findUnique({where:{slug:input.slug},select:{slug:true}})
  if(!entry) return Response.json({error:'Kavram bulunamadı.'},{status:404})
  await db.userReviewCard.upsert({where:{userId_referenceSlug:{userId:user.id,referenceSlug:input.slug}},create:{userId:user.id,referenceSlug:input.slug},update:{}})
  return Response.json({saved:true})
 }
 if(input.action==='remove'){
  await db.userReviewCard.deleteMany({where:{userId:user.id,referenceSlug:input.slug}})
  return Response.json({saved:false})
 }
 const question=await db.reviewQuestion.findUnique({where:{id:input.questionId},include:{reference:{select:{lessonId:true}}}})
 if(!question) return Response.json({error:'Soru bulunamadı.'},{status:404})
 const card=await db.userReviewCard.findUnique({where:{userId_referenceSlug:{userId:user.id,referenceSlug:question.referenceSlug}}})
 if(!card) return Response.json({error:'Önce kavramı tekrar kuyruğuna ekle.'},{status:400})
 const correct=input.choice===question.correctIndex
 const dueAt=new Date(Date.now()+(correct?Math.min(1+card.repetitions,7)*86400000:10*60000))
 await db.userReviewCard.update({where:{userId_referenceSlug:{userId:user.id,referenceSlug:question.referenceSlug}},data:{dueAt,repetitions:correct?{increment:1}:0,correctCount:correct?{increment:1}:undefined,wrongCount:correct?undefined:{increment:1}}})
 return Response.json({correct,correctIndex:question.correctIndex,explanation:question.explanation,lessonHref:`/dersler/${question.reference.lessonId}`,dueAt:dueAt.toISOString()})
}

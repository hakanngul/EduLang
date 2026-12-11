import { z } from 'zod'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { allowedOrigin,rateLimit,readJson } from '@/lib/http'

const text=z.string().trim().min(1)
const sourceUrl=z.string().url().max(500).refine(value=>new URL(value).protocol==='https:')
const schema=z.discriminatedUnion('action',[
 z.object({action:z.literal('lesson'),slug:z.string().min(1).max(100),title:text.max(150),summary:text.max(400),explanation:text.max(12000),exercise:text.max(3000),hints:z.array(text.max(500)).max(8)}),
 z.object({action:z.literal('reference'),slug:z.string().regex(/^[a-z0-9-]+$/).max(80),title:text.max(150),category:text.max(80),summary:text.max(1200),example:text.max(8000),lessonId:z.string().min(1).max(100),sourceUrl,keywords:z.array(text.max(80)).max(15)}),
 z.object({action:z.literal('source'),id:z.string().min(1).max(150),title:text.max(150),url:sourceUrl,edition:text.max(120)}),
 z.object({action:z.literal('course'),id:z.string().min(1).max(100),title:text.max(150),description:text.max(1000)}),
])
export async function POST(req:Request){
 if(!allowedOrigin(req)) return Response.json({error:'İstek kaynağı doğrulanamadı.'},{status:403})
 const user=await currentUser()
 if(!user||user.role!=='ADMIN') return Response.json({error:'Bu işlem için yönetici yetkisi gerekir.'},{status:403})
 if(!await rateLimit('admin',user.id,30,60)) return Response.json({error:'Çok sık istek gönderildi.'},{status:429})
 const parsed=schema.safeParse(await readJson(req,22000).catch(()=>null))
 if(!parsed.success) return Response.json({error:'İçerik alanlarını kontrol et.'},{status:400})
 const data=parsed.data
 try {
  if(data.action==='lesson') await db.lesson.update({where:{slug:data.slug},data:{title:data.title,summary:data.summary,explanation:data.explanation,exercise:data.exercise,hints:data.hints}})
  if(data.action==='reference'){
   const lesson=await db.lesson.findUnique({where:{slug:data.lessonId},select:{slug:true}})
   if(!lesson) return Response.json({error:'İlgili ders bulunamadı.'},{status:400})
   const {action, ...entry}=data
   await db.referenceEntry.upsert({where:{slug:data.slug},create:{...entry,verifiedAt:new Date()},update:{...entry,verifiedAt:new Date()}})
  }
  if(data.action==='source') await db.documentationSource.update({where:{id:data.id},data:{title:data.title,url:data.url,edition:data.edition,verifiedAt:new Date()}})
  if(data.action==='course') await db.course.update({where:{id:data.id},data:{title:data.title,description:data.description}})
 } catch(error){if((error as {code?:string}).code==='P2025')return Response.json({error:'Kayıt bulunamadı.'},{status:404});throw error}
 return Response.json({ok:true})
}

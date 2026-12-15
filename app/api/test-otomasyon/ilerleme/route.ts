import { z } from 'zod'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { awardAchievements } from '@/lib/achievements'
import { recordLessonResult } from '@/lib/gamification'
import { allowedOrigin,clientKey,rateLimit,readJson } from '@/lib/http'

// Test Otomasyonu ilerleme kaydı.
// DÜRÜST NOT: Alıştırmalar tarayıcıda (istemcide) çalıştığı için sonucu istemci bildirir; sunucu kodu
// yeniden çalıştırıp doğrulamaz. Bu yüzden kayıt, kullanıcının kendi ilerlemesini tutmak içindir
// (rozet/XP/liderlik için güvenilir bir kanıt değildir). Kötüye kullanıma karşı: oturum şart,
// ders yalnızca typescript kursundan olmalı, istek hız sınırlı. XP ders başına bir kez verilir
// (recordLessonResult skipDuplicates kullanır). Sunucu tarafı doğrulama için ileride runner gerekir.
const schema=z.object({lesson:z.string().min(1).max(100),passed:z.boolean()})

export async function POST(req:Request){
 if(!allowedOrigin(req))return Response.json({error:'İstek kaynağı doğrulanamadı.'},{status:403})
 const parsed=schema.safeParse(await readJson(req,2000).catch(()=>null))
 if(!parsed.success)return Response.json({error:'Geçersiz istek.'},{status:400})
 const user=await currentUser()
 if(!user)return Response.json({saved:false,reason:'login'},{status:401})
 if(!await rateLimit('ta-progress',user.id,60,60))return Response.json({error:'Çok sık kayıt. Biraz bekle.'},{status:429})
 const {lesson,passed}=parsed.data
 const row=await db.lesson.findUnique({where:{slug:lesson},include:{module:{include:{course:true}}}})
 if(!row||row.module.course.language!=='typescript')return Response.json({error:'Ders bulunamadı.'},{status:404})
 const stars=await db.$transaction(async tx=>{
  const earned=await recordLessonResult(tx,user.id,row.slug,row.xp,passed)
  if(passed)await awardAchievements(tx,user.id)
  return earned
 })
 return Response.json({saved:passed,stars})
}

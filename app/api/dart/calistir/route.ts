import { z } from 'zod'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { awardAchievements } from '@/lib/achievements'
import { recordLessonResult } from '@/lib/gamification'
import { allowedOrigin,clientKey,rateLimit,readJson } from '@/lib/http'
import { runnerEndpoint } from '@/lib/runner-endpoint'
import { acquireRunnerLease,releaseRunnerLease } from '@/lib/runner-capacity'
import { buildHarness,judge,newMarker,stripMarkers,validSuite } from '@/lib/dart-harness.mjs'

const requestSchema=z.object({code:z.string().min(1).max(12000).refine(value=>Buffer.byteLength(value)<=12000),lesson:z.string().max(100).optional(),test:z.boolean().default(false)})

export async function POST(req:Request){
 if(!allowedOrigin(req))return Response.json({error:'İstek kaynağı doğrulanamadı.'},{status:403})
 const parsed=requestSchema.safeParse(await readJson(req,26000).catch(()=>null))
 if(!parsed.success)return Response.json({error:'Geçerli bir Dart kodu gir.'},{status:400})
 const {code,lesson,test}=parsed.data
 const user=await currentUser()
 if(!await rateLimit('dart-run',user?.id||clientKey(req),user?25:12,60))return Response.json({error:'Çalıştırma sınırına ulaştın. Bir dakika sonra tekrar dene.'},{status:429})
 const row=lesson?await db.lesson.findUnique({where:{slug:lesson},include:{module:{include:{course:true}}}}):null
 if((test||lesson)&&(!row||row.module.course.language!=='dart'))return Response.json({error:'Dart dersi bulunamadı.'},{status:404})
 let suite:ReturnType<typeof JSON.parse>=null
 if(test&&row){
  try{suite=JSON.parse(row.tests)}catch{suite=null}
  if(!validSuite(suite))return Response.json({error:'Ders testleri yapılandırılmamış.'},{status:500})
 }
 const marker=newMarker()
 const source=suite?buildHarness(code,suite,marker):code
 let result:{ok:boolean;output:string;diagnostics:string}
 const lease=await acquireRunnerLease(user?.id||clientKey(req))
 if(!lease)return Response.json({error:'Önceki kodun hâlâ çalışıyor. Biraz sonra yeniden dene.'},{status:429})
 try{
  const response=await fetch(runnerEndpoint(),{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${process.env.RUNNER_TOKEN}`},body:JSON.stringify({code:source,profile:'dart'}),signal:AbortSignal.timeout(17000)})
  if(!response.ok)return Response.json({error:response.status===429?'Çalıştırıcı yoğun. Tekrar dene.':'Dart çalıştırıcısına ulaşılamadı.'},{status:response.status===429?429:503})
  result=await response.json()
 }catch{return Response.json({error:'Dart çalıştırıcısına ulaşılamadı.'},{status:503})}
 finally{await releaseRunnerLease(lease).catch(()=>{})}
 const verdict=suite?judge(result.output||'',suite,marker):null
 const passed=verdict?verdict.allPassed:undefined
 let stars:number|null=null
 if(row&&user&&verdict){
  stars=await db.$transaction(async tx=>{
   const earned=await recordLessonResult(tx,user.id,row.slug,row.xp,!!passed)
   if(passed)await awardAchievements(tx,user.id)
   return earned
  })
 }
 const diagnostics=stripMarkers(result.diagnostics||'',marker).replace(/\/tmp\/main\.dart|main\.dart/g,'main.dart').slice(0,32000)
 const tips:string[]=[]
 if(/Error: Expected|Expected ';'|Expected an identifier/.test(diagnostics))tips.push('Sözdizimi hatası var. İşaret edilen satırdan önce eksik bir noktalı virgül, parantez veya süslü parantez olabilir.')
 if(/isn't defined|Undefined name|Undefined class/.test(diagnostics))tips.push('Tanımlanmamış bir ad kullanılıyor. Yazımı, büyük/küçük harfi ve import satırlarını kontrol et.')
 if(/can't be assigned to|isn't a subtype|argument type/.test(diagnostics))tips.push('Tür uyuşmazlığı var. Değişkenin türünü ve atadığın değerin türünü karşılaştır; gerekirse int.parse veya toString kullan.')
 if(/can't be accessed|nullable|null check|Null check/i.test(diagnostics))tips.push('Null güvenliği hatası: değer null olabilir. ?., ?? veya ! (emin olduğunda) kullanmayı düşün.')
 if(verdict&&!passed&&verdict.failures.length)tips.push(`Başarısız test: ${verdict.failures.slice(0,3).map(item=>`${item.call} → ${item.note}`).join('; ')}`)
 return Response.json({ok:!!result.ok,output:suite?'':stripMarkers(result.output||'',marker),diagnostics:suite&&verdict&&!passed&&!diagnostics?'':diagnostics,passed,total:verdict?.total,tips,saved:!!user&&!!passed,stars})
}

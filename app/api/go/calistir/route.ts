import { randomBytes } from 'node:crypto'
import { z } from 'zod'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { awardAchievements } from '@/lib/achievements'
import { recordLessonResult } from '@/lib/gamification'
import { allowedOrigin,clientKey,rateLimit,readJson } from '@/lib/http'
import { acquireRunnerLease,releaseRunnerLease } from '@/lib/runner-capacity'

const requestSchema=z.object({code:z.string().min(1).max(12000).refine(value=>Buffer.byteLength(value)<=12000),lesson:z.string().max(100).optional(),test:z.boolean().default(false)})
type PlaygroundResponse={Errors:string;Events:{Message:string;Kind:string}[];Status:number}
type Suite={fn:string;args:string[];expected:string[]}

export async function POST(req:Request){
 if(!allowedOrigin(req))return Response.json({error:'İstek kaynağı doğrulanamadı.'},{status:403})
 const parsed=requestSchema.safeParse(await readJson(req,26000).catch(()=>null))
 if(!parsed.success)return Response.json({error:'Geçerli bir Go kodu gir.'},{status:400})
 const {code,lesson,test}=parsed.data
 const user=await currentUser()
 if(!await rateLimit('go-run',user?.id||clientKey(req),user?25:12,60))return Response.json({error:'Çalıştırma sınırına ulaştın. Bir dakika sonra tekrar dene.'},{status:429})
 const row=lesson?await db.lesson.findUnique({where:{slug:lesson},include:{module:{include:{course:true}}}}):null
 if((test||lesson)&&(!row||row.module.course.language!=='go'))return Response.json({error:'Go dersi bulunamadı.'},{status:404})
 const suite=test&&row?JSON.parse(row.tests) as Suite:null
 if(suite&&(!Array.isArray(suite.args)||suite.args.length>8||suite.args.length!==suite.expected.length))return Response.json({error:'Ders testleri yapılandırılmamış.'},{status:500})
 const marker=`EDULANG_${randomBytes(12).toString('hex')}`
 const source=suite?`${code}\nfunc init(){\n${suite.args.map((args,index)=>`println("${marker}:${index}:START")\nprintln(${suite.fn}(${args}))\nprintln("${marker}:${index}:END")`).join('\n')}\n}`:code
 const body=new URLSearchParams({version:'2',body:source,withVet:'true'})
 let result:PlaygroundResponse
 const lease=await acquireRunnerLease(user?.id||clientKey(req))
 if(!lease)return Response.json({error:'Önceki kodun hâlâ çalışıyor. Biraz sonra yeniden dene.'},{status:429})
 try{
  const response=await fetch('https://play.golang.org/compile',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body,signal:AbortSignal.timeout(18000),cache:'no-store'})
  if(!response.ok)return Response.json({error:'Go çalıştırıcısı şu anda yanıt vermiyor.'},{status:503})
  result=await response.json() as PlaygroundResponse
 }catch{return Response.json({error:'Go çalıştırıcısına ulaşılamadı.'},{status:503})}
 finally{await releaseRunnerLease(lease).catch(()=>{})}
 const events=Array.isArray(result.Events)?result.Events:[]
 const stdout=events.filter(event=>event.Kind==='stdout').map(event=>event.Message).join('').slice(0,32000)
 const stderr=events.filter(event=>event.Kind==='stderr').map(event=>event.Message).join('').slice(0,32000)
 const errors=typeof result.Errors==='string'?result.Errors.slice(0,32000):''
 const normalizedStderr=stderr.replace(/\r\n/g,'\n')
 const values=suite?suite.args.map((_,index)=>{
  const start=`${marker}:${index}:START\n`
  const end=`\n${marker}:${index}:END`
  const from=normalizedStderr.indexOf(start)
  if(from<0)return undefined
  const until=normalizedStderr.indexOf(end,from+start.length)
  return until<0?undefined:normalizedStderr.slice(from+start.length,until)
 }):[]
 const passed=suite?result.Status===0&&!errors&&values.every((value,index)=>value===suite.expected[index]):undefined
 let stars:number|null=null
 if(row&&user&&suite){
  stars=await db.$transaction(async tx=>{
   const earned=await recordLessonResult(tx,user.id,row.slug,row.xp,!!passed)
   if(passed)await awardAchievements(tx,user.id)
   return earned
  })
 }
 const cleanStderr=suite?normalizedStderr.replace(new RegExp(`${marker}:\\d+:START\\n[\\s\\S]*?\\n${marker}:\\d+:END\\n?`,'g'),'').trim():stderr.trim()
 const diagnostics=[errors,cleanStderr].filter(Boolean).join('\n').slice(0,32000)
 const tips: string[]=[]
 if(/undefined:/.test(diagnostics))tips.push('Tanımlanmamış adı, büyük ve küçük harfleri ve gerekli import satırlarını kontrol et.')
 if(/cannot use .* as .* value/.test(diagnostics))tips.push('Bu ifadenin türü beklenen türle uyuşmuyor. Fonksiyon imzasıyla dönüş değerini karşılaştır.')
 if(/panic: Alıştırmayı tamamla/.test(diagnostics))tips.push('Fonksiyondaki panic satırını alıştırmanın istediği Go koduyla değiştir.')
 return Response.json({ok:result.Status===0&&!errors,output:suite?'':stdout,diagnostics,passed,total:suite?.args.length,tips,saved:!!user&&!!passed,stars})
}

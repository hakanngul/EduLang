import { z } from 'zod'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { allowedOrigin,clientKey,rateLimit,readJson } from '@/lib/http'
import { awardAchievements } from '@/lib/achievements'
import { recordLessonResult } from '@/lib/gamification'
import { runnerEndpoint } from '@/lib/runner-endpoint'
import { acquireRunnerLease,releaseRunnerLease } from '@/lib/runner-capacity'

const requestSchema = z.object({code:z.string().min(1).max(12000).refine(s=>Buffer.byteLength(s)<=12000), lesson:z.string().max(80).optional(), test:z.boolean().default(false)})
const explanations: Record<string,string> = {
 E0382:'Bu değer başka bir bağlamaya taşındı. Sahipliği korumak için referans kullanmayı veya açıkça clone çağırmayı düşün.',
 E0499:'Aynı değer için çakışan iki değiştirilebilir referans var. İlk referansın son kullanımını ikinci ödünç almadan önceye taşı.',
 E0502:'Paylaşımlı ve değiştirilebilir ödünç almalar çakışıyor. Referansların kullanım sırasını kontrol et.',
 E0308:'Bir ifadenin türü beklenen türle uyuşmuyor. Derleyicinin gösterdiği expected ve found satırlarını karşılaştır.',
 E0596:'Değiştirme için değiştirilebilir bir bağlama veya &mut referansı gerekir.',
 E0597:'Ödünç alınan değer, referansın kullanımından önce kapsam dışına çıkıyor.',
}
export async function POST(req: Request) {
 if (!allowedOrigin(req)) return Response.json({error:'İstek kaynağı doğrulanamadı.'},{status:403})
 const parsed = requestSchema.safeParse(await readJson(req,26000).catch(()=>null))
 if (!parsed.success) return Response.json({error:'Geçerli bir Rust kodu gir.'},{status:400})
 const {code,test,lesson} = parsed.data
 const user = await currentUser()
 if (!await rateLimit('run',user?.id || clientKey(req),user?25:12,60)) return Response.json({error:'Çalıştırma sınırına ulaştın. Bir dakika sonra tekrar dene.'},{status:429})
 const row = lesson ? await db.lesson.findUnique({where:{slug:lesson},include:{module:{include:{course:true}}}}) : null
 if ((test || lesson) && (!row || row.module.course.language !== 'rust')) return Response.json({error:'Rust dersi bulunamadı.'},{status:404})
 const config = row ? JSON.parse(row.tests) as {fn:string,args:string[],expected:string[],profile?:'async'} : null
 const suite = test ? config : null
 const source = suite ? `mod ogrenci {
${code}
    pub fn degerlendir() {
        ${suite.args.map(args=>`println!("{}", ${suite.fn}(${args}));`).join('\n        ')}
    }
}
fn main() { ogrenci::degerlendir(); }` : code
 let result: {ok:boolean;output:string;diagnostics:string}
 const lease=await acquireRunnerLease(user?.id||clientKey(req))
 if(!lease)return Response.json({error:'Önceki kodun hâlâ çalışıyor. Biraz sonra yeniden dene.'},{status:429})
 try {
   const response = await fetch(runnerEndpoint(),{method:'POST',headers:{
     'Content-Type':'application/json', Authorization:`Bearer ${process.env.RUNNER_TOKEN}`,
   },body:JSON.stringify({code:source,profile:config?.profile}),signal:AbortSignal.timeout(17000)})
   if (!response.ok) return Response.json({error:response.status===429?'Çalıştırıcı yoğun. Tekrar dene.':'Rust çalıştırıcısına ulaşılamadı.'},{status:response.status===429?429:503})
   result = await response.json()
 } catch {return Response.json({error:'Rust çalıştırıcısına ulaşılamadı.'},{status:503})}
 finally {await releaseRunnerLease(lease).catch(()=>{})}
 const passed = suite ? result.ok && result.output.replace(/\r\n/g,'\n') === suite.expected.join('\n')+'\n' : undefined
 let stars:number|null=null
 if (row && user && suite) {
  stars=await db.$transaction(async tx=>{
   const earned=await recordLessonResult(tx,user.id,row.slug,row.xp,!!passed)
   if(passed)await awardAchievements(tx,user.id)
   return earned
  })
 }
 const tips = [...new Set(result.diagnostics.match(/E\d{4}/g) || [])].flatMap(id=>explanations[id]?[explanations[id]]:[])
 if (!result.ok && !tips.length && /not yet implemented/.test(result.diagnostics)) tips.push('todo! henüz tamamlanmamış kodu işaretler. Fonksiyonun gövdesini alıştırmaya göre doldur.')
 if (!result.ok && !tips.length && /error/.test(result.diagnostics)) tips.push('Derleyici ilgili satırı ve hata nedenini aşağıda gösteriyor. Önce ilk hatayı düzeltip tekrar çalıştır.')
 const diagnostics = suite ? result.diagnostics.split(/\r?\n/).filter(line=>!line.includes('println!')).join('\n') : result.diagnostics
 return Response.json({...result,diagnostics,output:suite?'':result.output,passed,total:suite?.args.length,tips,saved:!!user && !!passed,stars})
}

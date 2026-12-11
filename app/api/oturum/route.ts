import { z } from 'zod'
import { db } from '@/lib/db'
import { endSession, passwordHash, startSession, verifyPassword } from '@/lib/auth'
import { allowedOrigin,clientKey,rateLimit,readJson } from '@/lib/http'

const account = z.object({ action:z.enum(['login','register']), email:z.string().trim().email().max(254).transform(s=>s.toLowerCase()), password:z.string().min(10).max(128), name:z.string().trim().min(2).max(60).optional() })
export async function POST(req: Request) {
  if (!allowedOrigin(req)) return Response.json({error:'İstek kaynağı doğrulanamadı.'},{status:403})
  const raw = await readJson(req,4096).catch(()=>null)
  if (raw?.action === 'logout') { await endSession(); return Response.json({ok:true}) }
  const parsed = account.safeParse(raw)
  if (!parsed.success) return Response.json({error:'Geçerli bir e-posta ve en az 10 karakterli bir parola gir.'},{status:400})
  const {action,email,password,name} = parsed.data
  if (!await rateLimit('auth-ip',clientKey(req),60,600) || !await rateLimit('auth-account',email,10,600)) {
    return Response.json({error:'Çok fazla deneme yapıldı. Biraz sonra tekrar dene.'},{status:429})
  }
  let user = await db.user.findUnique({where:{email}})
  if (action==='register') {
    if (user || !name) return Response.json({error:'Bu e-posta kullanılıyor veya ad eksik.'},{status:409})
    const passwordDigest = await passwordHash(password)
    try { user = await db.user.create({data:{name,email,password:passwordDigest}}) }
    catch (e) {
      if ((e as {code?:string}).code !== 'P2002') throw e
      return Response.json({error:'Bu e-posta kullanılıyor.'},{status:409})
    }
  } else if (!await verifyPassword(password,user?.password)) {
    return Response.json({error:'E-posta veya parola hatalı.'},{status:401})
  }
  if (!user) return Response.json({error:'Oturum açılamadı.'},{status:401})
  await startSession(user.id,new URL(req.headers.get('origin')!).protocol === 'https:')
  return Response.json({ok:true})
}

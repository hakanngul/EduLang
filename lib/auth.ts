import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { cookies } from 'next/headers'
import { db } from './db'

const derive = promisify(scrypt)
export const cookieName = 'academy_session'
const hash = (s: string) => createHash('sha256').update(s).digest('hex')
export async function passwordHash(password: string, salt = randomBytes(16).toString('hex')) {
  const key = await derive(password, salt, 64) as Buffer
  return salt + ':' + key.toString('hex')
}
export async function verifyPassword(password: string, saved?: string) {
  const candidate = await passwordHash(password, saved?.split(':')[0] ?? 'unknown-account-salt')
  return !!saved && candidate.length === saved.length && timingSafeEqual(Buffer.from(candidate), Buffer.from(saved))
}
export async function currentUser() {
  const token = (await cookies()).get(cookieName)?.value
  if (!token) return null
  const session = await db.session.findUnique({where:{token:hash(token)},include:{user:true}})
  return session && session.expires > new Date() ? session.user : null
}
export async function startSession(userId: string, secure: boolean) {
  const token = randomBytes(32).toString('base64url')
  const expires = new Date(Date.now()+30*86400000)
  await db.session.create({data:{token:hash(token),userId,expires}})
  const embeddedPreview = process.env.ACADEMY_EMBEDDED_PREVIEW === '1' && secure
  ;(await cookies()).set(cookieName,token,{httpOnly:true,sameSite:embeddedPreview?'none':'lax',secure,partitioned:embeddedPreview,path:'/',expires})
}
export async function endSession() {
  const jar = await cookies()
  const token = jar.get(cookieName)?.value
  if (token) await db.session.deleteMany({where:{token:hash(token)}})
  if (process.env.ACADEMY_EMBEDDED_PREVIEW === '1') jar.set(cookieName,'',{httpOnly:true,sameSite:'none',secure:true,partitioned:true,path:'/',expires:new Date(0)})
  else jar.delete(cookieName)
}

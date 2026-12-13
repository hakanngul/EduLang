import { createHash,randomUUID } from 'node:crypto'
import { db } from '@/lib/db'

const pause=(ms:number)=>new Promise(resolve=>setTimeout(resolve,ms))
/** Bir kullanıcının aynı anda tek derleme başlatmasını sağlar. Kısa bekleme kuyruğu dolarsa null döner. */
export async function acquireRunnerLease(identity:string){
 const key=createHash('sha256').update(identity).digest('hex')
 const token=randomUUID()
 const deadline=Date.now()+4500
 do{
  const rows=await db.$queryRaw<Array<{key:string}>>`
   INSERT INTO "RunnerLease" ("key","token","expires") VALUES (${key},${token},NOW()+INTERVAL '25 seconds')
   ON CONFLICT ("key") DO UPDATE SET "token"=EXCLUDED."token","expires"=EXCLUDED."expires"
   WHERE "RunnerLease"."expires" <= NOW()
   RETURNING "key"`
  if(rows.length)return {key,token}
  await pause(250)
 }while(Date.now()<deadline)
 return null
}
export async function releaseRunnerLease(lease:{key:string;token:string}){
 await db.$executeRaw`DELETE FROM "RunnerLease" WHERE "key"=${lease.key} AND "token"=${lease.token}`
}

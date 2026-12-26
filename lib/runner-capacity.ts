import { createHash,randomUUID } from 'node:crypto'
import { db, shouldUseMockDb } from '@/lib/db'

const memoryLeases = new Map<string, { token: string; expires: number }>()
const pause=(ms:number)=>new Promise(resolve=>setTimeout(resolve,ms))
/** Bir kullanıcının aynı anda tek derleme başlatmasını sağlar. Kısa bekleme kuyruğu dolarsa null döner. */
export async function acquireRunnerLease(identity:string){
 const key=createHash('sha256').update(identity).digest('hex')
 const token=randomUUID()
 const deadline=Date.now()+4500
 const mock=await shouldUseMockDb()
 do{
  if(mock){
   const now=Date.now()
   const cur=memoryLeases.get(key)
   if(!cur||cur.expires<=now){memoryLeases.set(key,{token,expires:now+25000});return {key,token}}
  }else{
   const rows=await db.$queryRaw<Array<{key:string}>>`
    INSERT INTO "RunnerLease" ("key","token","expires") VALUES (${key},${token},NOW()+INTERVAL '25 seconds')
    ON CONFLICT ("key") DO UPDATE SET "token"=EXCLUDED."token","expires"=EXCLUDED."expires"
    WHERE "RunnerLease"."expires" <= NOW()
    RETURNING "key"`
   if(rows.length)return {key,token}
  }
  await pause(250)
 }while(Date.now()<deadline)
 return null
}
export async function releaseRunnerLease(lease:{key:string;token:string}){
 if(await shouldUseMockDb()){
  const cur=memoryLeases.get(lease.key)
  if(cur&&cur.token===lease.token)memoryLeases.delete(lease.key)
  return
 }
 await db.$executeRaw`DELETE FROM "RunnerLease" WHERE "key"=${lease.key} AND "token"=${lease.token}`
}

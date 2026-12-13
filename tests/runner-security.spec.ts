import {test,expect} from '@playwright/test'
import {PrismaClient} from '@prisma/client'
import {createHash,randomUUID} from 'node:crypto'

test('aynı kullanıcının ikinci derlemesi sıraya girer ve lease bırakılır',async({page,baseURL})=>{
 const email=`runner-${randomUUID()}@example.com`
 await page.goto('/kayit')
 await page.getByLabel('Adın').fill('Güvenlik Öğrencisi')
 await page.getByLabel('E-posta').fill(email)
 await page.getByLabel('Parola').fill('RustAc4demyTest!')
 await page.getByRole('button',{name:'Hesap oluştur'}).click()
 await expect(page.getByRole('heading',{name:'Merhaba, Güvenlik Öğrencisi.'})).toBeVisible()
 const db=new PrismaClient()
 try{
  const user=await db.user.findUniqueOrThrow({where:{email},select:{id:true}})
  const key=createHash('sha256').update(user.id).digest('hex')
  const post=(code:string)=>page.request.post('/api/calistir',{headers:{Origin:baseURL!},data:{code}})
  const first=post('fn main(){std::thread::sleep(std::time::Duration::from_millis(1200));println!("ilk");}')
  await expect.poll(async()=>db.runnerLease.findUnique({where:{key}}),{timeout:10000}).not.toBeNull()
  const lease=await db.runnerLease.findUniqueOrThrow({where:{key}})
  const second=post('fn main(){println!("ikinci");}')
  await new Promise(resolve=>setTimeout(resolve,250))
  await expect(db.runnerLease.findUnique({where:{key}})).resolves.toMatchObject({token:lease.token})
  expect(await (await first).json()).toMatchObject({ok:true,output:'ilk\n'})
  expect(await (await second).json()).toMatchObject({ok:true,output:'ikinci\n'})
  await expect.poll(async()=>db.runnerLease.findUnique({where:{key}})).toBeNull()
 }finally{await db.$disconnect()}
})

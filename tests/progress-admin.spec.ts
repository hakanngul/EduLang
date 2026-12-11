import { test,expect } from '@playwright/test'
import { randomUUID } from 'node:crypto'
import { PrismaClient } from '@prisma/client'

test('yeni Ownership ve Borrowing alıştırmaları gerçekten değerlendirilir',async({page,baseURL})=>{
 await page.goto('/kayit')
 await page.getByLabel('Adın').fill('Alıştırma Testi')
 await page.getByLabel('E-posta').fill(`exercise-${randomUUID()}@example.com`)
 await page.getByLabel('Parola').fill('RustAc4demyTest!')
 await page.getByRole('button',{name:'Hesap oluştur'}).click()
 await expect(page.getByRole('heading',{name:'Merhaba, Alıştırma Testi.'})).toBeVisible()
 const run=(lesson:string,code:string)=>page.request.post('/api/calistir',{headers:{Origin:baseURL!},data:{lesson,code,test:true}})
 for(const [lesson,code] of [
  ['ownership-hata-duzeltme','fn ozet(ad: String) -> String { let yeni = &ad; format!("{ad}/{yeni}") }'],
  ['borrowing-hata-duzeltme','fn vurgu(ad: &mut String) -> String { ad.push(\'!\'); ad.to_string() }'],
 ]){
  const response=await run(lesson,code)
  expect(await response.json()).toMatchObject({passed:true,total:3})
 }
 await expect((await run('ownership-hata-duzeltme','fn ozet(ad: String) -> String { let yeni = ad; format!("{ad}/{yeni}") }')).json()).resolves.toMatchObject({passed:false})
})

test('başarım, haftalık hedef, liderlik tercihi ve yönetici koruması',async({page,baseURL})=>{
 await page.goto('/kayit')
 await page.getByLabel('Adın').fill('Ece')
 await page.getByLabel('E-posta').fill(`progress-${randomUUID()}@example.com`)
 await page.getByLabel('Parola').fill('RustAc4demyTest!')
 await page.getByRole('button',{name:'Hesap oluştur'}).click()
 await expect(page.getByRole('heading',{name:'Merhaba, Ece.'})).toBeVisible()
 const unauthorized=await page.request.post('/api/yonetim',{headers:{Origin:baseURL!},data:{action:'course',id:'temeller',title:'Yanlış',description:'Yanlış'}})
 expect(unauthorized.status()).toBe(403)
 await page.goto('/yonetim')
 await expect(page.getByText('Sayfa bulunamadı')).toBeVisible()
 const response=await page.request.post('/api/calistir',{headers:{Origin:baseURL!},data:{code:'fn etiketle(mut metin: String) -> String { metin.push(\'!\'); metin }',lesson:'ownership',test:true}})
 expect(await response.json()).toMatchObject({passed:true,saved:true})
 await page.goto('/panel')
 await expect(page.getByText('İlk adım')).toBeVisible()
 await expect(page.getByText('Bu hafta 1/3 ders tamamlandı.')).toBeVisible()
 await page.getByLabel('Haftalık ders hedefi').selectOption('5')
 await page.getByLabel('Adımı liderlik tablosunda göster').check()
 await page.getByRole('button',{name:'Tercihleri kaydet'}).click()
 await expect(page.getByText('Tercihler kaydedildi.')).toBeVisible()
 await page.reload()
 await expect(page.getByText('Bu hafta 1/5 ders tamamlandı.')).toBeVisible()
 await page.goto('/liderlik')
 await expect(page.getByRole('heading',{name:'Ece'}).first()).toBeVisible()
 await page.goto('/projeler')
 await expect(page.getByRole('link',{name:/Todo CLI/})).toBeVisible()
 await page.getByRole('link',{name:/Todo CLI/}).click()
 await expect(page.getByRole('link',{name:/Todo CLI 3/})).toBeVisible()
})

test('kod rehberi aşamalı ipucu ve ilgili ders sunar',async({page})=>{
 await page.goto('/kayit')
 await page.getByLabel('Adın').fill('Rehber Testi')
 await page.getByLabel('E-posta').fill(`guide-${randomUUID()}@example.com`)
 await page.getByLabel('Parola').fill('RustAc4demyTest!')
 await page.getByRole('button',{name:'Hesap oluştur'}).click()
 await expect(page.getByRole('heading',{name:'Merhaba, Rehber Testi.'})).toBeVisible()
 await page.goto('/oyun-alani?ornek=e0382')
 await page.getByRole('button',{name:'Çalıştır'}).click()
 await expect(page.getByRole('status')).toContainText('E0382',{timeout:20000})
 await page.getByRole('button',{name:'Hatayı adım adım açıkla'}).click()
 await expect(page.getByText('Taşınmış değer yeniden kullanılıyor')).toBeVisible()
 await page.getByRole('button',{name:'Sonraki ipucu'}).click()
 await expect(page.getByText('İpucu 2/3:')).toBeVisible()
 await expect(page.getByRole('link',{name:'İlgili derse git'})).toHaveAttribute('href','/dersler/ownership-hata-duzeltme')
})

test('yönetici içerik düzenler ve değişiklik veritabanına yazılır',async({page,baseURL})=>{
 const db=new PrismaClient()
 const email=`admin-test-${randomUUID()}@example.com`
 await page.goto('/kayit')
 await page.getByLabel('Adın').fill('Yönetici Testi')
 await page.getByLabel('E-posta').fill(email)
 await page.getByLabel('Parola').fill('RustAc4demyTest!')
 await page.getByRole('button',{name:'Hesap oluştur'}).click()
 await expect(page.getByRole('heading',{name:'Merhaba, Yönetici Testi.'})).toBeVisible()
 const original=await db.course.findUniqueOrThrow({where:{id:'temeller'},select:{description:true}})
 try{
  await db.user.update({where:{email},data:{role:'ADMIN'}})
  await page.goto('/yonetim')
  await expect(page.getByRole('heading',{name:'İçerik yönetimi.'})).toBeVisible()
  await page.getByRole('button',{name:'Kurslar'}).click()
  await page.getByLabel('Kayıt seç').selectOption('temeller')
  await page.getByLabel('Açıklama').fill('Doğrulama için geçici kurs açıklaması.')
  await page.getByRole('button',{name:'Değişiklikleri kaydet'}).click()
  await expect(page.getByText('Kaydedildi.')).toBeVisible()
  expect((await db.course.findUniqueOrThrow({where:{id:'temeller'}})).description).toBe('Doğrulama için geçici kurs açıklaması.')
 }finally{
  await db.course.update({where:{id:'temeller'},data:{description:original.description}})
  await db.$disconnect()
 }
})

import { test, expect } from '@playwright/test'
import { randomUUID } from 'node:crypto'
import { PrismaClient } from '@prisma/client'

test('yıldız ve görev XP ödülleri tekrar testte çoğalmaz', async ({page,baseURL}) => {
 const email=`star-${randomUUID()}@example.com`
 await page.goto('/kayit')
 await page.getByLabel('Adın').fill('Yıldız Öğrencisi')
 await page.getByLabel('E-posta').fill(email)
 await page.getByLabel('Parola').fill('RustAc4demyTest!')
 await page.getByRole('button',{name:'Hesap oluştur'}).click()
 await expect(page.getByRole('heading',{name:'Merhaba, Yıldız Öğrencisi.'})).toBeVisible()
 const headers={Origin:baseURL!}
 const profile=await page.request.post('/api/profil',{headers,data:{weeklyGoal:1,leaderboardVisible:true}})
 expect(profile.ok()).toBeTruthy()
 const data={code:'fn karakter_sayisi(metin: &str) -> usize { metin.chars().count() }',lesson:'borrowing',test:true}
 for(let i=0;i<2;i++){
  const response=await page.request.post('/api/calistir',{headers,data})
  expect(await response.json()).toMatchObject({passed:true,stars:1})
 }
 const db=new PrismaClient()
 try {
  const user=await db.user.findUniqueOrThrow({where:{email}})
  const eightDaysAgo=new Date(Date.now()-8*86400000)
  const twoDaysAgo=new Date(Date.now()-2*86400000)
  await db.lessonStar.update({where:{userId_lessonId:{userId:user.id,lessonId:'borrowing'}},data:{firstPassedAt:eightDaysAgo,lastReviewedAt:twoDaysAgo}})
  const second=await page.request.post('/api/calistir',{headers,data})
  expect(await second.json()).toMatchObject({passed:true,stars:2})
  await db.lessonStar.update({where:{userId_lessonId:{userId:user.id,lessonId:'borrowing'}},data:{lastReviewedAt:twoDaysAgo}})
  const third=await page.request.post('/api/calistir',{headers,data})
  expect(await third.json()).toMatchObject({passed:true,stars:3})
 } finally { await db.$disconnect() }
 await page.goto('/panel')
 await expect(page.getByText('Toplam XP').locator('..')).toContainText('90')
 await expect(page.getByText('Günlük görev')).toBeVisible()
 await expect(page.getByText('Haftalık görev')).toBeVisible()
 await expect(page.getByText('3 yıldız · 1 ders tam pekiştirildi')).toBeVisible()
 await page.goto('/liderlik?donem=hafta&dil=rust')
 await expect(page.getByRole('heading',{name:'Yıldız Öğrencisi'}).first()).toBeVisible()
})

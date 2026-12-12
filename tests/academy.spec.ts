import { test,expect } from '@playwright/test'
import { randomUUID } from 'node:crypto'

test('Monaco çalışır ve oyun alanı Rust çıktısı üretir',async({page})=>{
 await page.goto('/')
 await expect(page.getByRole('heading',{name:'Bir dil seç. Yeni bir dünya inşa et.'})).toBeVisible()
 await expect(page.locator('.monaco-editor')).toBeVisible({timeout:15000})
 await page.getByRole('button',{name:'Çalıştır'}).click()
 await expect(page.getByRole('status')).toContainText('Merhaba, Rust!',{timeout:20000})
 await page.getByRole('link',{name:'Öğrenmeye Başla'}).click()
 await expect(page.getByRole('link',{name:/Borrowing ve Referanslar/})).toBeVisible()
})

test('kayıt, test, XP tekilleştirme ve yeniden giriş',async({page,baseURL})=>{
 const email=`test-${randomUUID()}@example.com`
 const password='RustAc4demyTest!'
 await page.goto('/kayit')
 await page.getByLabel('Adın').fill('Ada')
 await page.getByLabel('E-posta').fill(email)
 await page.getByLabel('Parola').fill(password)
 await page.getByRole('button',{name:'Hesap oluştur'}).click()
 await expect(page.getByRole('heading',{name:'Merhaba, Ada.'})).toBeVisible()
 await page.goto('/dersler/borrowing')
 await expect(page.locator('.monaco-editor')).toBeVisible()
 const post=(data:object)=>page.request.post('/api/calistir',{headers:{Origin:baseURL!},data})
 const wrong=await post({code:'fn karakter_sayisi(metin: &str) -> usize { metin.len() }',lesson:'borrowing',test:true})
 expect(await wrong.json()).toMatchObject({passed:false,saved:false})
 const valid={code:'fn karakter_sayisi(metin: &str) -> usize { metin.chars().count() }',lesson:'borrowing',test:true}
 for(let i=0;i<2;i++){
   const response=await post(valid)
   expect(await response.json()).toMatchObject({passed:true,saved:true,total:3})
 }
 const diagnostic=await post({code:'fn main() { let a = String::from("Ada"); let b = a; println!("{a} {b}"); }'})
 expect(await diagnostic.json()).toMatchObject({ok:false,diagnostics:expect.stringContaining('E0382'),tips:[expect.stringContaining('taşındı')]})
 await page.goto('/panel')
 await expect(page.getByText('Toplam XP').locator('..')).toContainText('50')
 await expect(page.getByText('Tamamlanan ders').locator('..')).toContainText('1/24')
 await page.getByRole('button',{name:'Çıkış yap'}).click()
 await page.waitForURL('/')
 await page.goto('/panel')
 await page.waitForURL('/giris')
 await page.getByLabel('E-posta').fill(email)
 await page.getByLabel('Parola').fill(password)
 await page.getByRole('button',{name:'Giriş yap'}).click()
 await expect(page.getByText('Toplam XP').locator('..')).toContainText('50')
})

test('dar ekranda sayfa yatay taşmaz',async({page})=>{
 await page.setViewportSize({width:375,height:812})
 for(const route of ['/','/dersler','/dersler/ownership','/oyun-alani','/kayit']){
   await page.goto(route)
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
 }
})

test('ownership çözümü geçer ve sonsuz döngü durdurulur',async({request,baseURL})=>{
 const execute=(data:object)=>request.post('/api/calistir',{headers:{Origin:baseURL!},data})
 const ownership=await execute({
  code:'fn etiketle(mut metin: String) -> String { metin.push(\'!\'); metin }',
  lesson:'ownership',test:true,
 })
 expect(await ownership.json()).toMatchObject({ok:true,passed:true,total:3,saved:false})
 const runaway=await execute({code:'fn main() { loop { std::hint::spin_loop(); } }'})
 expect(await runaway.json()).toMatchObject({ok:false,diagnostics:'Süre sınırı aşıldı.'})
})

test('oturum API’si başka kökenden gelen isteği reddeder',async({request})=>{
 const response=await request.post('/api/oturum',{headers:{Origin:'https://example.org'},data:{action:'logout'}})
 expect(response.status()).toBe(403)
})

test('temel yol modülleriyle sıralanır ve Todo CLI çözümü kalıcı akışı geçer', async ({page,baseURL})=>{
 await page.goto('/dersler')
 await expect(page.getByRole('main').getByRole('heading',{level:2})).toHaveText([
  'Rust’a Başlangıç','Dilimler ve veri modelleme','Koleksiyonlar ve güvenilir Rust',
  'Tür soyutlaması ve kod düzeni','Bitirme projesi · Todo CLI',
 ])
 await page.getByRole('link',{name:/Borrowing ve Referanslar/}).click()
 await page.getByRole('link',{name:'Dilimler ve &str'}).click()
 await expect(page.getByRole('heading',{name:'Dilimler ve &str'})).toBeVisible()
 await page.goto('/dersler/todo-cli-bitirme')
 await page.getByText('Çözüm açıklaması',{exact:true}).click()
 const source=await page.locator('details[open] pre').innerText()
 const response=await page.request.post('/api/calistir',{
  headers:{Origin:baseURL!},data:{code:source,lesson:'todo-cli-bitirme',test:true},
 })
 expect(await response.json()).toMatchObject({ok:true,passed:true,total:4})
})

test('Todo CLI’den Tokio ve Axum yollarına geçilir, framework kodu değerlendirilir',async({page,baseURL})=>{
 await page.goto('/dersler/todo-cli-bitirme')
 await page.getByRole('link',{name:'Sonraki öğrenme yolu'}).click()
 await expect(page.getByRole('heading',{name:'Orta Seviye Rust ve Async',exact:true})).toBeVisible()
 await page.getByRole('link',{name:/Tokio Görevleri/}).click()
 await page.getByText('Çözüm açıklaması',{exact:true}).click()
 const tokioCode=await page.locator('details[open] pre').innerText()
 const execute=(data:object)=>page.request.post('/api/calistir',{headers:{Origin:baseURL!},data})
 expect(await (await execute({code:tokioCode,lesson:'tokio-gorevler',test:true})).json()).toMatchObject({ok:true,passed:true,total:3})
 await page.goto('/dersler?yol=axum-todo')
 await expect(page.getByRole('heading',{name:'Axum ile Todo API',exact:true})).toBeVisible()
 await page.getByRole('link',{name:/PostgreSQL Kalıcılığı/}).click()
 const download=await page.getByRole('link',{name:/Todo API Cargo projesini indir/}).getAttribute('href')
 expect(download).toBe('/projeler/todo-api.zip')
 expect((await page.request.get(download!)).ok()).toBeTruthy()
 await page.getByText('Çözüm açıklaması',{exact:true}).click()
 const axumCode=await page.locator('details[open] pre').innerText()
 expect(await (await execute({code:axumCode,lesson:'axum-todo-postgres',test:true})).json()).toMatchObject({ok:true,passed:true,total:2})
})

test('Axum seviyeleri sıralanır ve ileri SSE alıştırması değerlendirilir',async({page,baseURL})=>{
 await page.goto('/dersler?yol=axum-todo')
 const bolumler=page.getByRole('main').getByRole('heading',{level:2})
 await expect(bolumler).toHaveText([
  'Giriş · HTTP, Router ve Extractor’lar',
  'Orta · PostgreSQL, Sayfalama ve Test',
  'İleri · Middleware, Yaşam Döngüsü ve SSE',
 ])
 await page.getByRole('link',{name:/SSE ile Görev Olayları/}).click()
 await page.getByText('Çözüm açıklaması',{exact:true}).click()
 const source=await page.locator('details[open] pre').innerText()
 const response=await page.request.post('/api/calistir',{
  headers:{Origin:baseURL!},data:{code:source,lesson:'axum-sse',test:true},
 })
 expect(await response.json()).toMatchObject({ok:true,passed:true,total:3})
})

test('Actix Web ve Rocket kurslarında üç seviye, proje ve çalışan alıştırma var',async({page,baseURL})=>{
 for(const [id,archive] of [['actix-otel','actix-hotel'],['rocket-kutuphane','rocket-library']]){
  await page.goto(`/dersler?yol=${id}`)
  const levels=page.getByRole('main').getByRole('heading',{level:2})
  await expect(levels).toHaveCount(3)
  await expect(levels.nth(0)).toContainText(/^Giriş ·/)
  await expect(levels.nth(1)).toContainText(/^Orta ·/)
  await expect(levels.nth(2)).toContainText(/^İleri ·/)
  const download=page.getByRole('link',{name:'Cargo projesini indir',exact:true})
  await expect(download).toHaveAttribute('href',`/projeler/${archive}.zip`)
  const zip=await page.request.get(`/projeler/${archive}.zip`)
  expect(zip.ok()).toBeTruthy()
  expect((await zip.body()).subarray(0,4)).toEqual(Buffer.from([0x50,0x4b,0x03,0x04]))
  await page.locator('.curriculum-modules .course-row').first().click()
  await page.getByText('Çözüm açıklaması',{exact:true}).click()
  const slug=new URL(page.url()).pathname.split('/').at(-1)
  const source=await page.locator('details[open] pre').innerText()
  const response=await page.request.post('/api/calistir',{
   headers:{Origin:baseURL!},data:{code:source,lesson:slug,test:true},
  })
  expect(await response.json()).toMatchObject({ok:true,passed:true})
 }
})

test('Tauri ve Dioxus öğreticileri yerel örneği ve tarayıcı alıştırmasını gösterir',async({page,baseURL})=>{
 for(const [id,slug,framework,localCode] of [
  ['tauri','tauri-command-invoke','Tauri','tauri::command'],
  ['dioxus','dioxus-signals','Dioxus','use_signal'],
 ]){
  await page.goto(`/dersler?yol=${id}`)
  const sections=page.getByRole('main').getByRole('heading',{level:2})
  await expect(sections).toHaveCount(3)
  await expect(page.locator('.curriculum-modules .course-row')).toHaveCount(12)
  await page.locator(`a[href="/dersler/${slug}"]`).click()
  const walkthrough=page.getByRole('region',{name:'Yerel framework örneği'})
  await expect(walkthrough.getByRole('heading',{name:`Yerel ${framework} örneği`})).toBeVisible()
  await expect(walkthrough.locator('pre code')).toContainText(localCode)
  await expect(walkthrough.getByRole('button',{name:'Kodu kopyala'})).toBeVisible()
  await expect(page.getByRole('heading',{name:'Tarayıcı alıştırması'})).toBeVisible()
  await page.getByText('Çözüm açıklaması',{exact:true}).click()
  const code=await page.locator('details[open] pre').innerText()
  const response=await page.request.post('/api/calistir',{
   headers:{Origin:baseURL!},data:{code,lesson:slug,test:true},
  })
  expect(await response.json()).toMatchObject({ok:true,passed:true})
 }
})

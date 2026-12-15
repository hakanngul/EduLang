import Link from 'next/link'
import {themeStyle} from '@/lib/academy-theme'
import {TsPlayground} from '@/components/ts-playground'
export const metadata={title:'Test Otomasyonu Oyun Alanı | EduLang'}
const starter="// Serbest deneme: kodu yaz, \"Çalıştır\"a bas, console.log çıktısını gör.\nfunction toplamFiyat(fiyatlar: number[], kdv = 0.2): number {\n  const ara = fiyatlar.reduce((t, f) => t + f, 0)\n  return Math.round(ara * (1 + kdv) * 100) / 100\n}\n\nconsole.log(toplamFiyat([100, 49.9]))\n"
export default function TestAutomationPlayground(){
 return <main className="shell interior ta-surface neon neon-landing" style={themeStyle('test-automation')}>
  <div className="eyebrow section-label"><span/> TEST OTOMASYONU / OYUN ALANI</div>
  <h1>TypeScript kodunu dene.</h1>
  <p className="page-lead">Kodunu düzenle ve çıktısını gör. Bu alan serbest denemedir: vaka yok, ilerleme kaydedilmez.</p>
  <p className="small">Kod tarayıcında, izole bir ortamda çalışır; hiçbir yere gönderilmez. Playwright ve gerçek tarayıcı testleri burada çalışmaz.</p>
  <TsPlayground free lesson="oyun-alani" starter={starter} checks={[{call:'undefined'}]} hints={[]} solution=""/>
  <p className="save-note"><Link href="/test-otomasyon">← Test Otomasyonu Academy</Link></p>
 </main>
}

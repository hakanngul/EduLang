import type { Metadata } from 'next'
import { Header, Footer } from '@/components/site'
import './globals.css'
export const metadata: Metadata = {title:{default:'EduLang — Programlama dillerini kod yazarak öğren',template:'%s | EduLang'},description:'Türkçe programlama akademileri. Rust Academy ile gerçek kod yaz, çalıştır ve öğren.'}
export default function Layout({children}:{children:React.ReactNode}) {
 return <html lang="tr"><body><a className="skip" href="#icerik">İçeriğe geç</a><Header/><main id="icerik">{children}</main><Footer/></body></html>
}

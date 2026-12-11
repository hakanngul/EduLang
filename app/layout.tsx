import type { Metadata } from 'next'
import { Header, Footer } from '@/components/site'
import './globals.css'
export const metadata: Metadata = {title:{default:'Rust Academy — Rust’ı kod yazarak öğren',template:'%s | Rust Academy'},description:'Türkçe Rust dersleri, gerçek kod çalıştırma ve etkileşimli alıştırmalar.'}
export default function Layout({children}:{children:React.ReactNode}) {
 return <html lang="tr"><body><a className="skip" href="#icerik">İçeriğe geç</a><Header/><main id="icerik">{children}</main><Footer/></body></html>
}

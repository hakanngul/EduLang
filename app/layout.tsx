import type { Metadata } from 'next'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Header, Footer } from '@/components/site'
import './globals.css'
export const metadata: Metadata = {title:{default:'EduLang — Programlama dillerini kod yazarak öğren',template:'%s | EduLang'},icons:{icon:[{url:'/brand/lamput-academy-light-icon.svg',type:'image/svg+xml',media:'(prefers-color-scheme: light)'},{url:'/brand/lamput-academy-dark-icon.svg',type:'image/svg+xml',media:'(prefers-color-scheme: dark)'}]},description:'Türkçe programlama akademileri. Rust Academy ile gerçek kod yaz, çalıştır ve öğren.'}
export default function Layout({children}:{children:React.ReactNode}) {
 const previewCss = process.env.ACADEMY_EMBEDDED_PREVIEW === '1' ? readFileSync(join(process.cwd(),'app/globals.css'),'utf8').replace(/^@import [^;]+;\s*/,'') : null
 return <html lang="tr">{previewCss&&<head><style data-preview-fallback dangerouslySetInnerHTML={{__html:previewCss}}/></head>}<body><a className="skip" href="#icerik">İçeriğe geç</a><Header/><main id="icerik">{children}</main><Footer/></body></html>
}

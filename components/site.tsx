import Link from 'next/link'
import { ArrowUpRight, Gamepad2, Github, LayoutDashboard, Search, Terminal } from 'lucide-react'
import { currentUser } from '@/lib/auth'
import { AcademyMenu } from '@/components/academy-menu'
export function Brand(){
 return <Link href="/" className="brand" aria-label="EduLang ana sayfa"><span className="brand-icon"><Terminal size={19} strokeWidth={2.7}/></span><span>edu<span className="brand-muted">lang</span><b>.</b></span></Link>
}
export async function Header(){
 const user = await currentUser()
 return <header className="site-header"><div className="shell header-inner"><Brand/><nav aria-label="Ana menü"><AcademyMenu/><Link href="/projeler">Projeler</Link><Link href="/oyunlar" className="game-nav" aria-label="Mini oyunlar"><Gamepad2 size={15}/><span>Oyunlar</span></Link><Link href="/ara"><Search size={15}/> Ara</Link><Link href="/kaynaklar">Kaynaklar</Link></nav><div className="header-actions">{user?<>{user.role==='ADMIN'&&<Link href="/yonetim" className="login-link">Yönetim</Link>}<Link href="/panel" className="button button-outline"><LayoutDashboard size={15}/> Panelim</Link></>:<><Link className="login-link" href="/giris">Giriş Yap</Link><Link className="button button-primary header-cta" href="/kayit">Başla <ArrowUpRight size={14}/></Link></>}</div></div></header>
}
export function Footer(){
 return <footer className="site-footer"><div className="shell footer-inner"><Brand/><span>Merak eden, yazan ve öğrenen herkes için.</span><a href="https://github.com/hakanngul/EduLang" target="_blank" rel="noreferrer"><Github size={17}/> GitHub <ArrowUpRight size={13}/></a></div></footer>
}

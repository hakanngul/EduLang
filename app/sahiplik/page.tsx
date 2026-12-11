import Link from 'next/link'
import { OwnershipWalkthrough } from '@/components/ownership-walkthrough'
export const metadata={title:'Sahiplik görselleştirmesi'}
export default function OwnershipPage(){
 return <div className="shell interior ownership-page"><div className="eyebrow section-label"><span/> ETKİLEŞİMLİ RUST</div><h1>Sahipliği adım adım gör.</h1><p className="page-lead">Kod satırlarını ilerlet, değerin kime ait olduğunu tahmin et, ardından gerçek Rust derleyicisinde sonucu doğrula.</p><OwnershipWalkthrough/><p className="small ownership-source">Kaynak: <a href="https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html">The Rust Book · Ownership</a> ve <a href="https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html">References and Borrowing</a> · 11.12.2026 tarihinde doğrulandı. <Link href="/dersler/ownership">Ownership dersine geç</Link></p></div>
}

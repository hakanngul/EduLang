import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { db } from '@/lib/db'
import { currentUser } from '@/lib/auth'
import { SaveReference } from '@/components/save-reference'

export default async function ReferencePage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params
 const entry=await db.referenceEntry.findUnique({where:{slug}})
 if(!entry) notFound()
 const user=await currentUser()
 const saved=user?await db.userReviewCard.findUnique({where:{userId_referenceSlug:{userId:user.id,referenceSlug:slug}}}):null
 return <div className="shell interior reference-page"><Link className="back-link" href="/ara"><ArrowLeft size={15}/> Başvuruya dön</Link><div className="eyebrow section-label"><span/> {entry.category.toLocaleUpperCase('tr-TR')}</div><h1>{entry.title}</h1><p className="page-lead">{entry.summary}</p><div className="reference-detail"><section><h2>Çalıştırılabilir örnek</h2><pre className="example-code"><code>{entry.example}</code></pre><div className="reference-actions"><Link className="button button-primary" href={`/oyun-alani?ornek=${encodeURIComponent(entry.slug)}`}>Editörde aç <ArrowRight size={16}/></Link><Link className="button button-outline" href={`/dersler/${entry.lessonId}`}>İlgili derse geç</Link></div></section><aside><h2>Kaynak</h2><a href={entry.sourceUrl} target="_blank" rel="noreferrer">Resmî Rust dokümantasyonu <ArrowUpRight size={15}/></a><p className="small">Son doğrulama: {entry.verifiedAt.toLocaleDateString('tr-TR',{timeZone:'UTC'})}</p><SaveReference slug={slug} initial={!!saved} authenticated={!!user}/>{['ownership','borrowing','e0382','e0502'].includes(entry.slug)&&<Link className="back-link" href="/sahiplik">Sahiplik görselleştirmesini aç <ArrowRight size={15}/></Link>}</aside></div></div>
}

import Link from 'next/link'
import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { ReviewSession } from '@/components/review-session'
export const metadata={title:'Tekrar kuyruğu'}
export default async function ReviewPage(){
 const user=await currentUser()
 if(!user) redirect('/giris?sonraki=/tekrar')
 const cards=await db.userReviewCard.findMany({where:{userId:user.id},orderBy:{dueAt:'asc'},include:{reference:{include:{questions:{orderBy:{position:'asc'},select:{id:true,prompt:true,options:true,referenceSlug:true}}}}}})
 const due=cards.filter(card=>card.dueAt<=new Date())
 const questions=due.flatMap(card=>card.reference.questions).slice(0,5)
 return <div className="shell interior review-page"><div className="eyebrow section-label"><span/> KİŞİSEL TEKRAR</div><h1>Bilgini tazele.</h1><p className="page-lead">Kaydettiğin kavramlardan kısa sorular çöz. Yanlış yanıtlardan sonra kart daha erken geri gelir.</p><div className="review-summary"><strong>{cards.length}</strong> kayıtlı kavram · <strong>{due.length}</strong> tekrara hazır</div>{questions.length?<ReviewSession questions={questions}/>:<p className="course-panel review-empty">{cards.length?'Şu anda tekrar zamanı gelmiş kart yok.':'Henüz kavram kaydetmedin.'} <Link href="/ara">Rust başvurusunu keşfet →</Link></p>}<h2>Kayıtlı kavramlar</h2><div className="review-cards">{cards.map(card=><Link className="reference-row" href={`/basvuru/${card.referenceSlug}`} key={card.referenceSlug}><span><strong>{card.reference.title}</strong><small>{card.dueAt<=new Date()?'Tekrara hazır':`Sıradaki tekrar: ${card.dueAt.toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'})}`}</small></span></Link>)}</div></div>
}

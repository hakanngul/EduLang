import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { db } from '@/lib/db'
import { currentUser } from '@/lib/auth'
import { GamePlayer, type GamePayload } from '@/components/game-player'

export default async function GamePage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params
 const [game,user]=await Promise.all([db.gameChallenge.findUnique({where:{id:slug},select:{id:true,type:true,language:true,difficulty:true,title:true,summary:true,payload:true,sourceUrl:true,lessonSlug:true,xp:true,verifiedAt:true,position:true}}),currentUser()])
 if(!game)notFound()
 const [attempt,next]=await Promise.all([user?db.gameAttempt.findUnique({where:{userId_challengeId:{userId:user.id,challengeId:slug}},select:{passed:true}}):null,db.gameChallenge.findFirst({where:{position:{gt:game.position},language:game.language,type:game.type},orderBy:{position:'asc'},select:{id:true,title:true}})])
 return <div className="shell interior game-detail"><Link className="back-link" href={`/oyunlar?dil=${game.language}&tur=${game.type}`}><ArrowLeft size={15}/> Tüm oyunlar</Link><div className="eyebrow section-label"><span/> {game.type==='OUTPUT'?'ÇIKTIYI TAHMİN ET':game.type==='DETECTIVE'?'DERLEYİCİ DEDEKTİFİ':game.language==='go'?'DEĞER AKIŞI LABİRENTİ':'OWNERSHIP LABİRENTİ'} · {game.language==='go'?'GO':'RUST'}</div><h1>{game.title}</h1><p className="page-lead">{game.summary}</p><GamePlayer game={{id:game.id,type:game.type,language:game.language,payload:game.payload as GamePayload,sourceUrl:game.sourceUrl,lessonSlug:game.lessonSlug,xp:game.xp,verifiedAt:game.verifiedAt.toISOString(),difficulty:game.difficulty}} priorAttempt={attempt?.passed??null} signedIn={!!user} next={next}/></div>
}

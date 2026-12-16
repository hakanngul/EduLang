import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { db } from '@/lib/db'
import { currentUser } from '@/lib/auth'
import { GamePlayer, type GamePayload } from '@/components/game-player'
import { RepairPlayer } from '@/components/repair-player'
import { previousRepair,repairAnswer,type RepairPayload } from '@/lib/game-repair'

export default async function GamePage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params
 const [game,user]=await Promise.all([db.gameChallenge.findUnique({where:{id:slug},select:{id:true,type:true,language:true,difficulty:true,title:true,summary:true,payload:true,sourceUrl:true,lessonSlug:true,xp:true,verifiedAt:true,position:true}}),currentUser()])
 if(!game)notFound()
 const [attempt,next,repairProgress,previous]=await Promise.all([user&&game.type!=='REPAIR'?db.gameAttempt.findUnique({where:{userId_challengeId:{userId:user.id,challengeId:slug}},select:{passed:true}}):null,db.gameChallenge.findFirst({where:{position:{gt:game.position},language:game.language,type:game.type},orderBy:{position:'asc'},select:{id:true,title:true}}),user&&game.type==='REPAIR'?db.gameRepairProgress.findUnique({where:{userId_challengeId:{userId:user.id,challengeId:slug}},select:{attempts:true,hintsUsed:true,passed:true,stars:true}}):null,game.type==='REPAIR'?previousRepair(game.id,game.language,game.position):null])
 const unlocked=!user||!previous||!!(await db.gameRepairProgress.findUnique({where:{userId_challengeId:{userId:user.id,challengeId:previous.id}},select:{passed:true}}))?.passed
 const repair=game.type==='REPAIR'
 const answer=repair?repairAnswer((await db.gameChallenge.findUnique({where:{id:slug},select:{answer:true}}))?.answer):null
 return <div className="shell interior game-detail"><Link className="back-link" href={`/oyunlar?dil=${game.language}&tur=${game.type}`}><ArrowLeft size={15}/> Tüm oyunlar</Link><div className="eyebrow section-label"><span/> {repair?'KODU ONAR':game.type==='OUTPUT'?'ÇIKTIYI TAHMİN ET':game.type==='DETECTIVE'?'DERLEYİCİ DEDEKTİFİ':game.language==='go'?'DEĞER AKIŞI LABİRENTİ':game.language==='python'?'VERİ AKIŞI LABİRENTİ':game.language==='dart'||game.language==='flutter'?'NULL GÜVENLİĞİ LABİRENTİ':'OWNERSHIP LABİRENTİ'} · {game.language==='go'?'GO':game.language==='python'?'PYTHON':game.language==='dart'?'DART':game.language==='flutter'?'FLUTTER':'RUST'}</div><h1>{game.title}</h1><p className="page-lead">{game.summary}</p>{!unlocked?<div className="games-login">Bu görev kilitli. Önce önceki Kodu Onar görevini tamamla. <Link href={`/oyunlar/${previous?.id}?dil=${game.language}&tur=REPAIR`}>Önceki göreve git →</Link></div>:repair?<RepairPlayer game={{id:game.id,language:game.language,payload:game.payload as RepairPayload,sourceUrl:game.sourceUrl,lessonSlug:game.lessonSlug,xp:game.xp,verifiedAt:game.verifiedAt.toISOString(),difficulty:game.difficulty}} progress={repairProgress?{...repairProgress,revealed:answer?.hints.slice(0,repairProgress.hintsUsed)??[]}:null} signedIn={!!user} next={next}/>:<GamePlayer game={{id:game.id,type:game.type,language:game.language,payload:game.payload as GamePayload,sourceUrl:game.sourceUrl,lessonSlug:game.lessonSlug,xp:game.xp,verifiedAt:game.verifiedAt.toISOString(),difficulty:game.difficulty}} priorAttempt={attempt?.passed??null} signedIn={!!user} next={next}/>}</div>
}

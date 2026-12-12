import Link from 'next/link'
import { ArrowRight, BrainCircuit, Bug, Compass, Gamepad2, Sparkles } from 'lucide-react'
import { db } from '@/lib/db'
import { currentUser } from '@/lib/auth'
import { missionWindow } from '@/lib/gamification'

export const metadata={title:'Mini oyunlar'}
const modes=[{id:'OUTPUT',title:'Çıktıyı Tahmin Et',description:'Kodun sonucunu çalıştırmadan önce düşün.',icon:BrainCircuit},{id:'DETECTIVE',title:'Derleyici Dedektifi',description:'Hatanın nedenini bul, sonra kodu düzelt.',icon:Bug},{id:'LABYRINTH',title:'Değer Akışı Labirenti',description:'Rust sahipliğini ve Go değer paylaşımını adım adım izle.',icon:Compass}]
export default async function GamesPage({searchParams}:{searchParams:Promise<{dil?:string;tur?:string}>}){
 const params=await searchParams
 const language=params.dil==='rust'||params.dil==='go'?params.dil:'all'
 const mode=modes.some(item=>item.id===params.tur)?params.tur:'OUTPUT'
 const user=await currentUser()
 const {dayKey,today}=missionWindow()
 const [games,attempts,dailyReward]=await Promise.all([db.gameChallenge.findMany({orderBy:{position:'asc'},select:{id:true,type:true,language:true,difficulty:true,title:true,summary:true,xp:true}}),user?db.gameAttempt.findMany({where:{userId:user.id},select:{challengeId:true,passed:true,createdAt:true}}):Promise.resolve([]),user?db.xPTransaction.findUnique({where:{userId_rewardKey:{userId:user.id,rewardKey:`daily-game:${dayKey}`}},select:{rewardKey:true}}):Promise.resolve(null)])
 const visibleGames=games.filter(game=>language==='all'||game.language===language)
 const attempted=new Map(attempts.map(item=>[item.challengeId,item.passed]))
 const visibleIds=new Set(visibleGames.map(game=>game.id))
 const wins=attempts.filter(item=>item.passed&&visibleIds.has(item.challengeId)).length
 const freshGames=visibleGames.filter(game=>!attempted.has(game.id))
 const dailyPool=freshGames.length?freshGames:visibleGames
 const daily=dailyPool[Number(dayKey.replaceAll('-',''))%dailyPool.length]
 const passedDays=new Set(attempts.filter(item=>item.passed).map(item=>missionWindow(item.createdAt).dayKey))
 let cursor=today
 if(!passedDays.has(dayKey))cursor=new Date(cursor.getTime()-86400000)
 let streak=0
 while(passedDays.has(missionWindow(cursor).dayKey)){streak++;cursor=new Date(cursor.getTime()-86400000)}
 return <div className="shell interior games-page"><div className="games-hero"><div><div className="eyebrow section-label"><span/> KODLA OYNA</div><h1>Öğrendiklerini<br/><em>oyuna dönüştür.</em></h1><p className="page-lead">Kısa görevlerde tahmin et, hatayı bul ve Rust ya da Go değer akışının izini sür. Her cevaptan sonra nedenini öğren.</p><div className="games-hero-stats"><span><Gamepad2 size={17}/> {visibleGames.length} oyun</span><span><Sparkles size={17}/> {wins}/{visibleGames.length} tamamlandı</span><span>🔥 {streak} gün oyun serisi</span></div></div><div className="games-hero-art" aria-hidden="true"><span>{'{'}</span><strong>?</strong><span>{'}'}</span><small>ÇÖZ · ÖĞREN · TEKRARLA</small></div></div>
 {!user&&<div className="games-login"><span>Misafir olarak oynayabilirsin. XP ve başarımlar için hesabına giriş yap.</span><Link href="/giris?sonraki=/oyunlar">Giriş yap <ArrowRight size={15}/></Link></div>}
 {daily&&<div className="game-daily"><div className="game-daily-icon">✦</div><div><span>GÜNÜN ÖNERİSİ · {language==='all'?'RUST + GO':language.toUpperCase()}</span><h2>{daily.title}</h2><p>{daily.summary} Bugün yeni bir oyunu ilk denemende çözerek +10 XP bonus kazan.</p><small>{dailyReward?'Günlük bonus kazanıldı ✓':'Günlük bonus hazır'}</small></div><Link href={`/oyunlar/${daily.id}?dil=${daily.language}&tur=${daily.type}`} className="button button-primary">Oyuna başla <ArrowRight size={15}/></Link></div>}
 {user&&<div className="game-progress"><div><strong>Oyun ilerlemen</strong><span>{wins}/{visibleGames.length} görev</span></div><progress max={visibleGames.length||1} value={wins} aria-label="Oyun ilerlemesi"/></div>}
 <nav className="game-language-filter" aria-label="Oyun dili">{([{id:'all',label:'Tüm oyunlar'},{id:'rust',label:'Rust'},{id:'go',label:'Go'}] as const).map(item=><Link key={item.id} href={`/oyunlar?dil=${item.id}&tur=${mode}`} aria-current={language===item.id?'page':undefined}>{item.label} <small>{item.id==='all'?games.length:games.filter(game=>game.language===item.id).length}</small></Link>)}</nav>
 <nav className="game-mode-nav" aria-label="Oyun türleri">{modes.map(({id,title,icon:Icon})=><Link href={`/oyunlar?dil=${language}&tur=${id}`} aria-current={mode===id?'page':undefined} key={id}><Icon size={17}/>{title} <small>{visibleGames.filter(game=>game.type===id).length}</small></Link>)}</nav>
 {modes.filter(item=>item.id===mode).map(({id,title,description,icon:Icon})=><section className="game-section" id={id.toLowerCase()} key={id}><div className="game-section-heading"><span className="game-mode-icon"><Icon size={20}/></span><div><h2>{title}</h2><p>{description}</p></div><small>{visibleGames.filter(game=>game.type===id).length} görev</small></div><div className="game-card-grid">{visibleGames.filter(game=>game.type===id).map(game=><Link className="game-card" href={`/oyunlar/${game.id}?dil=${game.language}&tur=${game.type}`} key={game.id}><div className="game-card-top"><span className={game.language==='go'?'game-lang go':'game-lang'}>{game.language==='go'?'Go':'Rust'}</span><span>{game.difficulty}</span></div><h3>{game.title}</h3><p>{game.summary}</p><div className="game-card-bottom"><span className={attempted.get(game.id)?'game-done':''}>{attempted.has(game.id)?attempted.get(game.id)?'Tamamlandı ✓':'Pratik yap':'İlk deneme · +'+game.xp+' XP'}</span><ArrowRight size={18}/></div></Link>)}</div></section>)}
 </div>
}

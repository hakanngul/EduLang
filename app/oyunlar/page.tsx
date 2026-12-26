import Link from 'next/link'
import { ArrowRight, BrainCircuit, Bug, Compass, Gamepad2, Sparkles, Wrench, LockKeyhole } from 'lucide-react'
import { db } from '@/lib/db'
import { currentUser } from '@/lib/auth'
import { missionWindow } from '@/lib/gamification'

export const metadata={title:'Mini oyunlar'}
const modes=[{id:'OUTPUT',title:'Çıktıyı Tahmin Et',description:'Kodun sonucunu çalıştırmadan önce düşün.',icon:BrainCircuit},{id:'DETECTIVE',title:'Derleyici Dedektifi',description:'Hatanın nedenini bul, sonra kodu düzelt.',icon:Bug},{id:'LABYRINTH',title:'Değer Akışı Labirenti',description:'Rust sahipliğini ve Go değer paylaşımını adım adım izle.',icon:Compass},{id:'REPAIR',title:'Kodu Onar',description:'Gerçek kodu düzelt, gizli testleri geçir ve yıldız kazan.',icon:Wrench}]
export default async function GamesPage({searchParams}:{searchParams:Promise<{dil?:string;tur?:string}>}){
 const params=await searchParams
 const language=params.dil==='rust'||params.dil==='go'||params.dil==='python'||params.dil==='dart'||params.dil==='flutter'?params.dil:'all'
 const mode=modes.some(item=>item.id===params.tur)?params.tur:'OUTPUT'
 const user=await currentUser()
 const {dayKey,today}=missionWindow()
 const [games,attempts,repairs,dailyReward]=await Promise.all([db.gameChallenge.findMany({orderBy:{position:'asc'},select:{id:true,type:true,language:true,difficulty:true,title:true,summary:true,xp:true,payload:true}}),user?db.gameAttempt.findMany({where:{userId:user.id},select:{challengeId:true,passed:true,createdAt:true}}):Promise.resolve([]),user?db.gameRepairProgress.findMany({where:{userId:user.id},select:{challengeId:true,passed:true,stars:true,completedAt:true}}):Promise.resolve([]),user?db.xPTransaction.findUnique({where:{userId_rewardKey:{userId:user.id,rewardKey:`daily-game:${dayKey}`}},select:{rewardKey:true}}):Promise.resolve(null)])
 const visibleGames=games.filter(game=>language==='all'||game.language===language)
 const attempted=new Map([...attempts.map(item=>[item.challengeId,item.passed] as const),...repairs.map(item=>[item.challengeId,item.passed] as const)])
 const repairStars=new Map(repairs.map(item=>[item.challengeId,item.stars]))
 const repairOrder=new Map<string,string[]>()
 for(const game of games.filter(item=>item.type==='REPAIR'))repairOrder.set(game.language,[...(repairOrder.get(game.language)??[]),game.id])
 const locked=(id:string,language:string)=>{if(!user)return false;const order=repairOrder.get(language)??[];const index=order.indexOf(id);return index>0&&!attempted.get(order[index-1])}
 const visibleIds=new Set(visibleGames.map(game=>game.id))
 const wins=[...attempted].filter(([id,passed])=>passed&&visibleIds.has(id)).length
 const availableGames=visibleGames.filter(game=>game.type!=='REPAIR'||!locked(game.id,game.language))
 const freshGames=availableGames.filter(game=>game.type==='REPAIR'?!attempted.get(game.id):!attempted.has(game.id))
 const dailyPool=freshGames.length?freshGames:availableGames
 const daily=dailyPool[Number(dayKey.replaceAll('-',''))%dailyPool.length]
 const passedDays=new Set([...attempts.filter(item=>item.passed).map(item=>missionWindow(item.createdAt).dayKey),...repairs.filter(item=>item.passed&&item.completedAt).map(item=>missionWindow(item.completedAt!).dayKey)])
 let cursor=today
 if(!passedDays.has(dayKey))cursor=new Date(cursor.getTime()-86400000)
 let streak=0
 while(passedDays.has(missionWindow(cursor).dayKey)){streak++;cursor=new Date(cursor.getTime()-86400000)}
 return <div className="shell interior games-page"><div className="games-hero"><div><div className="eyebrow section-label"><span/> KODLA OYNA</div><h1>Öğrendiklerini<br/><em>oyuna dönüştür.</em></h1><p className="page-lead">Kısa görevlerde tahmin et, hatayı bul, değer akışını izle ve gerçek kodu onar. Her cevaptan sonra nedenini öğren.</p><div className="games-hero-stats"><span><Gamepad2 size={17}/> {visibleGames.length} oyun</span><span><Sparkles size={17}/> {wins}/{visibleGames.length} tamamlandı</span><span>🔥 {streak} gün oyun serisi</span></div></div><div className="games-hero-art" aria-hidden="true"><span>{'{'}</span><strong>?</strong><span>{'}'}</span><small>ÇÖZ · ÖĞREN · TEKRARLA</small></div></div>
 {!user&&<div className="games-login"><span>Misafir olarak oynayabilirsin. XP ve başarımlar için hesabına giriş yap.</span><Link href="/giris?sonraki=/oyunlar">Giriş yap <ArrowRight size={15}/></Link></div>}
 {daily&&<div className="game-daily"><div className="game-daily-icon">✦</div><div><span>GÜNÜN ÖNERİSİ · {language==='all'?'RUST + GO':language.toUpperCase()}</span><h2>{daily.title}</h2><p>{daily.summary} Uygun yeni bir oyunu tamamlayarak günlük +10 XP bonusunu kazan.</p><small>{dailyReward?'Günlük bonus kazanıldı ✓':'Günlük bonus hazır'}</small></div><Link href={`/oyunlar/${daily.id}?dil=${daily.language}&tur=${daily.type}`} className="button button-primary">Oyuna başla <ArrowRight size={15}/></Link></div>}
 {user&&<div className="game-progress"><div><strong>Oyun ilerlemen</strong><span>{wins}/{visibleGames.length} görev</span></div><progress max={visibleGames.length||1} value={wins} aria-label="Oyun ilerlemesi"/></div>}
 <nav className="game-language-filter" aria-label="Oyun dili">{([{id:'all',label:'Tüm oyunlar'},{id:'rust',label:'Rust'},{id:'go',label:'Go'},{id:'python',label:'Python'},{id:'dart',label:'Dart'},{id:'flutter',label:'Flutter'}] as const).map(item=><Link key={item.id} href={`/oyunlar?dil=${item.id}&tur=${mode}`} aria-current={language===item.id?'page':undefined}>{item.label} <small>{item.id==='all'?games.length:games.filter(game=>game.language===item.id).length}</small></Link>)}</nav>
 <nav className="game-mode-nav" aria-label="Oyun türleri">{modes.map(({id,title,icon:Icon})=><Link href={`/oyunlar?dil=${language}&tur=${id}`} aria-current={mode===id?'page':undefined} key={id}><Icon size={17}/>{title} <small>{visibleGames.filter(game=>game.type===id).length}</small></Link>)}</nav>
 {modes.filter(item=>item.id===mode).map(({id,title,description,icon:Icon})=><section className="game-section" id={id.toLowerCase()} key={id}><div className="game-section-heading"><span className="game-mode-icon"><Icon size={20}/></span><div><h2>{title}</h2><p>{description}</p></div><small>{visibleGames.filter(game=>game.type===id).length} görev</small></div><div className="game-card-grid">{visibleGames.filter(game=>game.type===id).map(game=>{const isLocked=game.type==='REPAIR'&&locked(game.id,game.language);const level=game.type==='REPAIR'?(game.payload as {level?:number;boss?:boolean}):null;const content=<><div className="game-card-top"><span className={game.language==='go'?'game-lang go':game.language==='python'?'game-lang python':game.language==='dart'||game.language==='flutter'?'game-lang dart':'game-lang'}>{game.language==='go'?'Go':game.language==='python'?'Python':game.language==='dart'?'Dart':game.language==='flutter'?'Flutter':'Rust'}</span><span>{level?.boss?'Seviye mücadelesi · ':''}{game.difficulty}</span></div><h3>{game.title}</h3><p>{game.summary}</p><div className="game-card-bottom"><span className={attempted.get(game.id)?'game-done':''}>{isLocked?'Önceki görevi tamamla':attempted.has(game.id)?attempted.get(game.id)?game.type==='REPAIR'?`Tamamlandı · ${'★'.repeat(repairStars.get(game.id)??0)}`:'Tamamlandı ✓':'Pratik yap':`İlk çözüm · +${game.xp} XP`}</span>{isLocked?<LockKeyhole size={18}/>:<ArrowRight size={18}/>}</div></>;return isLocked?<div className="game-card game-card-locked" key={game.id} aria-label={`${game.title} kilitli`}>{content}</div>:<Link className="game-card" href={`/oyunlar/${game.id}?dil=${game.language}&tur=${game.type}`} key={game.id}>{content}</Link>})}</div></section>)}
 </div>
}

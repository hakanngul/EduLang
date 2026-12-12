import Link from 'next/link'
import { ArrowRight, BrainCircuit, Bug, Compass, Gamepad2, Sparkles } from 'lucide-react'
import { db } from '@/lib/db'
import { currentUser } from '@/lib/auth'

export const metadata={title:'Mini oyunlar'}
const modes=[{id:'OUTPUT',title:'Çıktıyı Tahmin Et',description:'Kodun sonucunu çalıştırmadan önce düşün.',icon:BrainCircuit},{id:'DETECTIVE',title:'Derleyici Dedektifi',description:'Hatanın nedenini bul, sonra kodu düzelt.',icon:Bug},{id:'LABYRINTH',title:'Ownership Labirenti',description:'Sahipliği ve referansları adım adım izle.',icon:Compass}]
export default async function GamesPage(){
 const user=await currentUser()
 const [games,attempts]=await Promise.all([db.gameChallenge.findMany({orderBy:{position:'asc'},select:{id:true,type:true,language:true,difficulty:true,title:true,summary:true,xp:true}}),user?db.gameAttempt.findMany({where:{userId:user.id},select:{challengeId:true,passed:true}}):Promise.resolve([])])
 const attempted=new Map(attempts.map(item=>[item.challengeId,item.passed]))
 const wins=attempts.filter(item=>item.passed).length
 return <div className="shell interior games-page"><div className="games-hero"><div><div className="eyebrow section-label"><span/> KODLA OYNA</div><h1>Öğrendiklerini<br/><em>oyuna dönüştür.</em></h1><p className="page-lead">Kısa görevlerde tahmin et, hatayı bul ve Rust sahipliğinin izini sür. Her cevaptan sonra nedenini öğren.</p><div className="games-hero-stats"><span><Gamepad2 size={17}/> {games.length} oyun</span><span><Sparkles size={17}/> {wins} tamamlandı</span></div></div><div className="games-hero-art" aria-hidden="true"><span>{'{'}</span><strong>?</strong><span>{'}'}</span><small>ÇÖZ · ÖĞREN · TEKRARLA</small></div></div>
 {!user&&<div className="games-login"><span>Misafir olarak oynayabilirsin. XP ve başarımlar için hesabına giriş yap.</span><Link href="/giris?sonraki=/oyunlar">Giriş yap <ArrowRight size={15}/></Link></div>}
 <nav className="game-mode-nav" aria-label="Oyun türleri">{modes.map(({id,title,icon:Icon})=><a href={`#${id.toLowerCase()}`} key={id}><Icon size={17}/>{title}</a>)}</nav>
 {modes.map(({id,title,description,icon:Icon})=><section className="game-section" id={id.toLowerCase()} key={id}><div className="game-section-heading"><span className="game-mode-icon"><Icon size={20}/></span><div><h2>{title}</h2><p>{description}</p></div><small>{games.filter(game=>game.type===id).length} görev</small></div><div className="game-card-grid">{games.filter(game=>game.type===id).map(game=><Link className="game-card" href={`/oyunlar/${game.id}`} key={game.id}><div className="game-card-top"><span className={game.language==='go'?'game-lang go':'game-lang'}>{game.language==='go'?'Go':'Rust'}</span><span>{game.difficulty}</span></div><h3>{game.title}</h3><p>{game.summary}</p><div className="game-card-bottom"><span className={attempted.get(game.id)?'game-done':''}>{attempted.has(game.id)?attempted.get(game.id)?'Tamamlandı ✓':'Pratik yap':'İlk deneme · +'+game.xp+' XP'}</span><ArrowRight size={18}/></div></Link>)}</div></section>)}
 </div>
}

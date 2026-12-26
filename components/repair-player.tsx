'use client'

import { useState } from 'react'
import Link from 'next/link'
import Editor,{loader} from '@monaco-editor/react'
import { ArrowRight, ArrowUpRight, BookOpen, CheckCircle2, CircleHelp, Play, RotateCcw, Sparkles, Terminal, XCircle } from 'lucide-react'
import { palette } from '@/components/editor'
import type { RepairPayload } from '@/lib/game-repair'

loader.config({paths:{vs:'/vendor/monaco/vs'},'vs/nls':{availableLanguages:{'*':'tr'}}})
type Outcome={passed:boolean;passedCount:number;total:number;diagnostics:string;tips:string[];explanation?:string;solution?:string;earned:number;dailyBonus:number;stars:number;attempts:number;firstCompleted:boolean;saved:boolean;error?:string}
type Game={id:string;language:string;payload:RepairPayload;sourceUrl:string;lessonSlug:string|null;xp:number;verifiedAt:string;difficulty:string}
export function RepairPlayer({game,progress,signedIn,next}:{game:Game;progress:{attempts:number;hintsUsed:number;passed:boolean;stars:number;revealed:string[]}|null;signedIn:boolean;next:{id:string;title:string}|null}){
 const [code,setCode]=useState(game.payload.starter)
 const [hints,setHints]=useState(progress?.revealed??[])
 const [outcome,setOutcome]=useState<Outcome|null>(null)
 const [busy,setBusy]=useState(false)
 const [hintBusy,setHintBusy]=useState(false)
 const [error,setError]=useState('')
 async function evaluate(){
  if(busy)return
  setBusy(true);setError('');setOutcome(null)
  try{
   const response=await fetch('/api/oyunlar/onar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:game.id,code})})
   const data=await response.json()
   if(!response.ok){setError(data.error||'Kod değerlendirilemedi.');return}
   setOutcome(data)
  }catch{setError('Bağlantı kurulamadı. Tekrar dene.')}finally{setBusy(false)}
 }
 async function reveal(){
  if(hintBusy||hints.length>=2)return
  setHintBusy(true);setError('')
  try{
   const response=await fetch('/api/oyunlar/ipucu',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:game.id,index:hints.length+1})})
   const data=await response.json()
   if(!response.ok){setError(data.error||'İpucu açılamadı.');return}
   setHints(items=>[...items,data.hint])
  }catch{setError('İpucu alınamadı. Tekrar dene.')}finally{setHintBusy(false)}
 }
 return <div className="game-player repair-player"><div className="game-play-main"><div className="game-play-top"><span>{game.difficulty}{game.payload.boss?' · Seviye mücadelesi':''}</span><span><Sparkles size={15}/> İlk çözüm · +{game.xp} XP</span></div>
  <div className="game-question"><div className="game-question-label"><CircleHelp size={17}/> KODU ONAR · SEVİYE {game.payload.level}</div><h2>{game.payload.prompt}</h2></div>
  <div className="repair-example"><strong>Görünür örnek</strong><code>{game.payload.examples[0]?.[0]} → {game.payload.examples[0]?.[1]}</code><small>Değerlendirmede {game.payload.testCount} test kullanılır; diğer girdiler gizlidir.</small></div>
  {game.language==='go'&&<p className="external-code-notice">Go kodun resmî Go Playground hizmetine gönderilir. Şifre veya API anahtarı yazma.</p>}
  {game.language==='rust'&&<p className="external-code-notice">Rust kodun Rust Playground hizmetine gönderilir. Şifre veya API anahtarı yazma.</p>}
  {game.language==='python'&&<p className="external-code-notice">Python kodun Wandbox hizmetine gönderilir. Şifre veya API anahtarı yazma.</p>}
  <section className={`code-window ${game.language==='go'?'go-editor':game.language==='python'?'python-editor':game.language==='dart'?'dart-editor':''}`} aria-label={`${game.language==='go'?'Go':game.language==='python'?'Python':game.language==='dart'?'Dart':'Rust'} kod editörü`}><div className="window-bar"><div className="window-dots"><i/><i/><i/></div><div className="file-tab"><span>◆</span> {game.language==='go'?'main.go':game.language==='python'?'main.py':game.language==='dart'?'main.dart':'main.rs'}</div><span className="edition">{game.language==='go'?'GO':game.language==='python'?'PYTHON 3.14':game.language==='dart'?'DART 3.14':'RUST 2024'}</span></div><div className="editor-wrap"><Editor height={350} defaultLanguage={game.language==='go'?'go':game.language==='python'?'python':game.language==='dart'?'java':'rust'} theme={game.language==='go'?'academy-go':game.language==='python'?'academy-python':game.language==='dart'?'academy-dart':'academy'} beforeMount={palette} value={code} onChange={value=>setCode(value??'')} loading={<div className="editor-loading">Editör yükleniyor…</div>} options={{ariaLabel:`${game.language==='go'?'Go':game.language==='python'?'Python':game.language==='dart'?'Dart':'Rust'} kaynak kodu`,fontSize:14,fontFamily:'var(--mono)',minimap:{enabled:false},padding:{top:17,bottom:13},lineNumbersMinChars:3,scrollBeyondLastLine:false,wordWrap:'on',automaticLayout:true,tabSize:4,overviewRulerLanes:0,stickyScroll:{enabled:false}}}/></div><div className="console-bar"><span><Terminal size={15}/> Test sonucu</span><div><button className="button button-ghost" type="button" disabled={busy} onClick={()=>{setCode(game.payload.starter);setOutcome(null);setError('')}}><RotateCcw size={15}/> Sıfırla</button><button className="button button-primary" type="button" disabled={busy||!code.trim()} onClick={evaluate}><Play size={14}/> {busy?'Test ediliyor…':'Testleri çalıştır'}</button></div></div><div className="console-output" role="status" aria-live="polite">{busy?<span className="console-muted">Kod değerlendiriliyor…</span>:outcome?<><p className={outcome.passed?'console-success':'console-error'}>{outcome.passed?<CheckCircle2 size={16}/>:<XCircle size={16}/>} {outcome.passed?'Tüm testler geçti.':`${outcome.passedCount}/${outcome.total} test geçti.`}</p>{outcome.diagnostics&&<pre>{outcome.diagnostics}</pre>}{outcome.tips.map(tip=><p className="diagnostic" key={tip}>{tip}</p>)}</>:<span className="console-muted">› Kodu düzeltip testleri çalıştır.</span>}{error&&<p role="alert" className="console-error">{error}</p>}</div></section>
  <div className="repair-hints"><div><h2>Kademeli ipuçları</h2><p>İpucu kullanmak çözümü engellemez; yıldız puanını etkileyebilir.</p></div>{hints.map((hint,index)=><p key={index}><strong>İpucu {index+1}:</strong> {hint}</p>)}{hints.length<2&&<button className="button button-outline" type="button" disabled={hintBusy} onClick={reveal}>{hintBusy?'Açılıyor…':`${hints.length+1}. ipucunu aç`}</button>}</div>
  {outcome?.passed&&<div className="game-feedback correct" role="status"><div><CheckCircle2 size={24}/><h2>Çözüm tamamlandı!</h2></div><p>{outcome.explanation}</p><p><strong>{outcome.stars?'Kazandığın yıldızlar: '+ '★'.repeat(outcome.stars)+'☆'.repeat(3-outcome.stars):'Misafir çözümü'}</strong></p><small>{outcome.earned?`+${outcome.earned} XP${outcome.dailyBonus?` ve günlük +${outcome.dailyBonus} XP bonusu`:''} hesabına eklendi.`:outcome.saved?'Bu görevin XP ödülünü daha önce kazandın.':'Giriş yaparsan ilerlemen ve ödüllerin kaydedilir.'}</small><details className="repair-solution"><summary>Çözüm kodunu ve açıklamayı göster</summary><pre><code>{outcome.solution}</code></pre></details><div className="game-feedback-actions">{next&&<Link className="button button-primary" href={`/oyunlar/${next.id}?dil=${game.language}&tur=REPAIR`}>Sonraki görev <ArrowRight size={15}/></Link>}</div></div>}
 </div><aside className="game-aside"><div className="game-aside-card"><h3>Yıldız kuralları</h3><p>İlk testte, ipucusuz başarı 3 yıldızdır. En fazla iki deneme ve bir ipucu 2 yıldız; diğer başarılar 1 yıldız kazandırır. XP yalnızca ilk tamamlamada verilir.</p><div className="game-aside-line"><Sparkles size={17}/><span>Bu görev</span><strong>+{game.xp} XP</strong></div><div className="game-aside-line"><CheckCircle2 size={17}/><span>Durum</span><strong>{outcome?.passed||progress?.passed?'Tamamlandı':progress?.attempts?'Pratik':'Yeni'}</strong></div>{!signedIn&&<Link className="game-aside-login" href={`/giris?sonraki=/oyunlar/${game.id}`}>İlerlemeyi kaydetmek için giriş yap <ArrowRight size={14}/></Link>}</div><div className="game-aside-card"><h3>Öğrenmeye devam et</h3>{game.lessonSlug&&<Link href={`/dersler/${game.lessonSlug}`}><BookOpen size={16}/> İlgili ders <ArrowRight size={14}/></Link>}<a href={game.sourceUrl} target="_blank" rel="noopener noreferrer">Resmî dokümantasyon <ArrowUpRight size={14}/></a><small>Kaynak doğrulama: {new Date(game.verifiedAt).toLocaleDateString('tr-TR',{timeZone:'UTC'})}</small></div></aside></div>
}

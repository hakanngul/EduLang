'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, BookOpen, CheckCircle2, CircleHelp, RotateCcw, Sparkles, Terminal, XCircle } from 'lucide-react'
import { CodeEditor } from '@/components/editor'

type Step={title:string;code:string;state:string;question:string;options:string[]}
export type GamePayload={prompt:string;code?:string;options?:string[];repairCode?:string;repairHint?:string;steps?:Step[]}
type Game={id:string;type:string;language:string;payload:GamePayload;sourceUrl:string;lessonSlug:string|null;xp:number;verifiedAt:string;difficulty:string}
type Result={correct:boolean;answer:number|number[];explanation:string;earned:number;dailyBonus?:number;firstAttempt:boolean;saved:boolean;error?:string}
export function GamePlayer({game,priorAttempt,signedIn,next}:{game:Game;priorAttempt:boolean|null;signedIn:boolean;next:{id:string;title:string}|null}){
 const [step,setStep]=useState(0)
 const [answers,setAnswers]=useState<number[]>([])
 const [choice,setChoice]=useState<number|null>(null)
 const [result,setResult]=useState<Result|null>(null)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const [showEditor,setShowEditor]=useState(false)
 const maze=game.type==='LABYRINTH'
 const current=maze?game.payload.steps?.[step]:null
 const options=current?.options??game.payload.options??[]
 const code=current?.code??game.payload.code
 const prompt=current?.question??game.payload.prompt
 const lastStep=!maze||step===(game.payload.steps?.length??1)-1
 async function submit(answer:number|number[]){
  setBusy(true);setError('')
  try{
   const response=await fetch('/api/oyunlar/cevap',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:game.id,response:answer})})
   const data=await response.json()
   if(!response.ok){setError(data.error??'Cevap gönderilemedi.');return}
   setResult(data)
  }catch{setError('Bağlantı kurulamadı. Tekrar dene.')}finally{setBusy(false)}
 }
 function advance(){
  if(choice===null)return
  const updated=[...answers,choice]
  if(lastStep)submit(maze?updated:choice)
  else {setAnswers(updated);setStep(step+1);setChoice(null)}
 }
 function reset(){setStep(0);setAnswers([]);setChoice(null);setResult(null);setError('');setShowEditor(false)}
 const correctAnswers=Array.isArray(result?.answer)?result.answer:[result?.answer]
 return <div className="game-player"><div className="game-play-main"><div className="game-play-top"><span>{game.difficulty}</span><span><Sparkles size={15}/> İlk doğru deneme · +{game.xp} XP</span></div>
  {maze&&<div className="maze-progress" aria-label="Labirent adımları">{game.payload.steps?.map((item,index)=><div key={item.title} className={index===step?'current':index<step?'complete':''}><span>{index<step?'✓':index+1}</span><small>{item.title}</small></div>)}</div>}
  {current&&<div className="maze-state"><span>SAHİPLİK DURUMU</span><pre>{current.state}</pre></div>}
  <div className="game-question"><div className="game-question-label"><CircleHelp size={17}/> {maze?`ADIM ${step+1} / ${game.payload.steps?.length}`:'SORU'}</div><h2>{prompt}</h2></div>
  {code&&<div className="game-code"><div><Terminal size={14}/>{game.language==='go'?'main.go':game.language==='python'?'main.py':game.language==='dart'||game.language==='flutter'?'main.dart':'main.rs'}</div><pre><code>{code}</code></pre></div>}
  {!result?<><fieldset className="game-options"><legend>Bir cevap seç</legend>{options.map((option,index)=><label className={choice===index?'selected':''} key={`${step}-${index}`}><input type="radio" name={`answer-${step}`} checked={choice===index} onChange={()=>setChoice(index)}/><span className="game-option-letter">{String.fromCharCode(65+index)}</span><span>{option}</span></label>)}</fieldset><div className="game-actions"><button className="button button-primary" type="button" disabled={choice===null||busy} onClick={advance}>{busy?'Değerlendiriliyor…':lastStep?'Cevabı değerlendir':'Sonraki adım'} <ArrowRight size={16}/></button>{maze&&step>0&&<button className="button button-outline" type="button" onClick={()=>{setStep(step-1);setChoice(answers[step-1]);setAnswers(answers.slice(0,-1))}}>Önceki adım</button>}</div>{error&&<p role="alert" className="console-error">{error}</p>}</>:<div className={result.correct?'game-feedback correct':'game-feedback incorrect'} role="status"><div>{result.correct?<CheckCircle2 size={24}/>:<XCircle size={24}/>}<h2>{result.correct?'Doğru cevap!':'Bir daha inceleyelim'}</h2></div><p>{result.explanation}</p>{maze?<ol>{game.payload.steps?.map((item,index)=><li key={item.title}><strong>{item.title}:</strong> {item.options[(correctAnswers[index]??0) as number]}{answers[index]!==correctAnswers[index]&&<span> · Senin seçimin: {item.options[answers[index]]}</span>}</li>)}</ol>:<p><strong>Doğru seçenek:</strong> {options[(correctAnswers[0]??0) as number]}</p>}<small>{result.earned?`+${result.earned} XP${result.dailyBonus?` ve günlük +${result.dailyBonus} XP bonusu`:''} hesabına eklendi.`:!result.saved?'Giriş yaptığında sonraki oyunlarda XP kazanabilirsin.':!result.firstAttempt?'Bu oyunun ilk deneme ödülü daha önce değerlendirildi.':'Bu denemede XP kazanılmadı.'}</small><div className="game-feedback-actions"><button className="button button-outline" type="button" onClick={reset}><RotateCcw size={15}/> Yeniden oyna</button>{next&&<Link className="button button-primary" href={`/oyunlar/${next.id}?dil=${game.language}&tur=${game.type}`}>Sonraki oyun <ArrowRight size={15}/></Link>}</div></div>}
  {result&&game.type==='DETECTIVE'&&game.payload.repairCode&&<div className="game-repair"><h2>Kodu düzelt ve çalıştır</h2><p>{game.payload.repairHint} Aşağıdaki gerçek {game.language==='go'?'Go':game.language==='python'?'Python':game.language==='dart'?'Dart':'Rust'} çalıştırıcısında çözümünü dene.</p>{showEditor?<CodeEditor starter={game.payload.repairCode} language={game.language==='go'?'go':game.language==='python'?'python':game.language==='dart'?'dart':'rust'}/>:<button className="button button-outline" type="button" onClick={()=>setShowEditor(true)}>Editörü aç <ArrowRight size={15}/></button>}</div>}
 </div><aside className="game-aside"><div className="game-aside-card"><h3>Nasıl puanlanır?</h3><p>Doğru cevabı ilk denemende verirsen XP kazanırsın. Tekrar oynayarak pratik yapabilirsin; aynı görevden ikinci kez XP verilmez.</p><div className="game-aside-line"><Sparkles size={17}/><span>Bu görev</span><strong>+{game.xp} XP</strong></div><div className="game-aside-line"><CheckCircle2 size={17}/><span>Durum</span><strong>{result?.saved?(result.earned||priorAttempt?'Tamamlandı':'Pratik'):priorAttempt===null?'Yeni':priorAttempt?'Tamamlandı':'Pratik'}</strong></div>{!signedIn&&<Link className="game-aside-login" href={`/giris?sonraki=/oyunlar/${game.id}`}>XP için giriş yap <ArrowRight size={14}/></Link>}</div><div className="game-aside-card"><h3>Öğrenmeye devam et</h3>{game.lessonSlug&&<Link href={`/dersler/${game.lessonSlug}`}><BookOpen size={16}/> İlgili ders <ArrowRight size={14}/></Link>}<a href={game.sourceUrl} target="_blank" rel="noopener noreferrer">Resmî dokümantasyon <ArrowUpRight size={14}/></a><small>Kaynak doğrulama: {new Date(game.verifiedAt).toLocaleDateString('tr-TR',{timeZone:'UTC'})}</small></div></aside></div>
}

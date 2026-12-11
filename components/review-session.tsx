'use client'
import { useState } from 'react'
import Link from 'next/link'
type Question={id:string,prompt:string,options:string[],referenceSlug:string}
type Answer={correct:boolean,correctIndex:number,explanation:string,lessonHref:string}
export function ReviewSession({questions}:{questions:Question[]}){
 const [index,setIndex]=useState(0)
 const [answer,setAnswer]=useState<Answer|null>(null)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const question=questions[index]
 if(!question) return <div className="course-panel review-complete"><h2>Tekrar tamamlandı.</h2><p>Yanlış yanıtladığın kavramlar kısa süre sonra tekrar görünecek.</p><Link className="button button-primary" href="/panel">Panele dön</Link></div>
 return <section className="course-panel review-quiz"><small>SORU {index+1} / {questions.length}</small><h2>{question.prompt}</h2><div className="review-options">{question.options.map((option,choice)=><button key={choice} type="button" disabled={!!answer||busy} className={answer?(choice===answer.correctIndex?'correct':choice!==answer.correctIndex?'muted':''):''} onClick={async()=>{
  setBusy(true);setError('')
  try{const response=await fetch('/api/tekrar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'answer',questionId:question.id,choice})});const data=await response.json();if(!response.ok)throw Error(data.error);setAnswer(data)}catch(e){setError(e instanceof Error?e.message:'Yanıt kaydedilemedi.')}finally{setBusy(false)}
 }}>{option}</button>)}</div>{error&&<p className="console-error" role="alert">{error}</p>}{answer&&<div className="review-feedback" role="status"><strong>{answer.correct?'Doğru!':'Tekrar deneyelim.'}</strong><p>{answer.explanation}</p>{!answer.correct&&<Link href={answer.lessonHref}>İlgili dersi incele →</Link>}<button className="button button-primary" type="button" onClick={()=>{setIndex(index+1);setAnswer(null)}}>Sonraki soru</button></div>}</section>
}

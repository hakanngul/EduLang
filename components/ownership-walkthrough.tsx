'use client'
import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ArrowLeft } from 'lucide-react'
import { CodeEditor } from './editor'

const scenarios={
 move:{title:'Taşınma',code:'fn main() {\n    let a = String::from("Rust");\n    let b = a;\n    println!("{a} ve {b}");\n}',steps:[
  {line:2,owner:'a',reference:'Yok',detail:'String değeri oluşturuldu. İlk sahibi a bağlamasıdır.'},
  {line:3,owner:'b',reference:'Yok',detail:'String Copy olmadığı için sahiplik b bağlamasına taşındı. a artık geçerli değildir.'},
  {line:4,owner:'b',reference:'Yok',detail:'a yeniden kullanılmaya çalışılıyor. Derleyici E0382 hatası verir. Kodu editörde çalıştırıp gözle.'},
 ]},
 borrow:{title:'Ödünç alma',code:'fn main() {\n    let a = String::from("Rust");\n    let b = &a;\n    println!("{a} ve {b}");\n}',steps:[
  {line:2,owner:'a',reference:'Yok',detail:'String değerinin sahibi a bağlamasıdır.'},
  {line:3,owner:'a',reference:'b → a',detail:'b, a değerini paylaşımlı referansla ödünç alır. Sahiplik a üzerinde kalır.'},
  {line:4,owner:'a',reference:'b → a',detail:'a ve b birlikte okunabilir. Kod başarıyla derlenir.'},
 ]},
}
type Scenario=keyof typeof scenarios
export function OwnershipWalkthrough(){
 const [mode,setMode]=useState<Scenario>('move')
 const [step,setStep]=useState(0)
 const scenario=scenarios[mode]
 const current=scenario.steps[step]
 return <div className="walkthrough"><div className="walkthrough-tabs" role="group" aria-label="Sahiplik senaryosu">{(Object.keys(scenarios) as Scenario[]).map(key=><button key={key} type="button" className={mode===key?'active':''} aria-pressed={mode===key} onClick={()=>{setMode(key);setStep(0)}}>{scenarios[key].title}</button>)}</div><div className="walkthrough-grid"><section><h2>Kod akışı</h2><pre className="example-code">{scenario.code.split('\n').map((line,index)=><span key={index} className={index+1===current.line?'active-line':''}>{String(index+1).padStart(2,' ')}  {line}{'\n'}</span>)}</pre><div className="walkthrough-controls"><button className="button button-outline" type="button" disabled={step===0} onClick={()=>setStep(step-1)}><ArrowLeft size={15}/> Önceki</button><span>{step+1} / {scenario.steps.length}</span><button className="button button-primary" type="button" disabled={step===scenario.steps.length-1} onClick={()=>setStep(step+1)}>Sonraki <ArrowRight size={15}/></button></div></section><section className="ownership-state"><h2>Satır {current.line} sonrası</h2><div><small>String sahibi</small><strong>{current.owner}</strong></div><div><small>Referans</small><strong>{current.reference}</strong></div><p>{current.detail}</p></section></div><h2>Gerçek derleyicide dene</h2><p className="small">Kodu düzenleyebilir, çalıştırabilir ve konsoldaki hatayı görebilirsin.</p><CodeEditor key={mode} starter={scenario.code}/><Link className="back-link" href={mode==='move'?'/dersler/ownership':'/dersler/borrowing'}>İlgili derse geç <ArrowRight size={15}/></Link></div>
}

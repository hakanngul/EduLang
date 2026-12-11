'use client'
import { useState } from 'react'
import Link from 'next/link'
export function SaveReference({slug,initial,authenticated}:{slug:string,initial:boolean,authenticated:boolean}){
 const [saved,setSaved]=useState(initial)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 if(!authenticated) return <Link className="button button-outline" href={`/giris?sonraki=/basvuru/${slug}`}>Giriş yap ve kaydet</Link>
 return <div><button className="button button-outline" disabled={busy} onClick={async()=>{
  setBusy(true);setError('')
  try{const response=await fetch('/api/tekrar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:saved?'remove':'save',slug})});const data=await response.json();if(!response.ok)throw Error(data.error);setSaved(data.saved)}catch(e){setError(e instanceof Error?e.message:'İşlem tamamlanamadı.')}finally{setBusy(false)}
 }}>{saved?'Tekrar kuyruğundan çıkar':'Tekrar için kaydet'}</button>{error&&<p className="console-error" role="alert">{error}</p>}{saved&&<Link className="back-link" href="/tekrar">Tekrar kuyruğuna git →</Link>}</div>
}

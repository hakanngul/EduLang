'use client'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, LogOut, Terminal } from 'lucide-react'
import { Button } from './ui/button'
export function Account({register,next}:{register:boolean;next:string}){
 const [error,setError]=useState('')
 const [busy,setBusy]=useState(false)
 const other=register?'/giris':'/kayit'
 return <div className="auth-card"><span className="lesson-icon icon-0"><Terminal size={22}/></span><h1>{register?'Hesap oluştur':'Tekrar hoş geldin'}</h1><p>{register?'İlerlemeni kaydet ve öğrenmeye başla.':'Rust öğrenimine kaldığın yerden devam et.'}</p>
 <form onSubmit={async event=>{
  event.preventDefault()
  if(busy) return
  const data=Object.fromEntries(new FormData(event.currentTarget))
  setError('');setBusy(true)
  try{
   const response=await fetch('/api/oturum',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,action:register?'register':'login'})})
   const result=await response.json()
   if(response.ok) window.location.assign(next)
   else setError(result.error)
  }catch{setError('Bağlantı kurulamadı. Tekrar dene.')}finally{setBusy(false)}
 }}>
 {register&&<label>Adın<input name="name" autoComplete="name" minLength={2} maxLength={60} required/></label>}
 <label>E-posta<input name="email" type="email" autoComplete="email" maxLength={254} required/></label>
 <label>Parola<input name="password" type="password" autoComplete={register?'new-password':'current-password'} minLength={10} maxLength={128} required/></label>
 {register&&<small>En az 10 karakter kullan.</small>}
 {error&&<p role="alert" className="console-error">{error}</p>}
 <Button type="submit" disabled={busy}>{busy?'Bekleniyor…':register?'Hesap oluştur':'Giriş yap'} <ArrowRight size={16}/></Button>
 </form><div className="auth-switch">{register?'Zaten hesabın var mı?':'Henüz hesabın yok mu?'} <Link href={`${other}?sonraki=${encodeURIComponent(next)}`}>{register?'Giriş yap':'Hesap oluştur'}</Link></div></div>
}
export function SignOut(){
 const [error,setError]=useState(false)
 return <><Button variant="outline" onClick={async()=>{
  try{
   const res=await fetch('/api/oturum',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'logout'})})
   if(res.ok) window.location.assign('/')
   else setError(true)
  }catch{setError(true)}
 }}><LogOut size={16}/> Çıkış yap</Button>{error&&<span role="alert">Çıkış yapılamadı.</span>}</>
}

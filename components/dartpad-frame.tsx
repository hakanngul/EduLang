'use client'
import {useState} from 'react'

// Gizlilik için DartPad yalnızca kullanıcı isteyince yüklenir (üçüncü taraf istek yok).
export function DartPadFrame(){
 const [open,setOpen]=useState(false)
 return <section className="dartpad-frame" aria-label="DartPad Flutter önizlemesi">
  {open?<iframe title="DartPad Flutter" src="https://dartpad.dev/embed-flutter.html?theme=dark" sandbox="allow-scripts allow-same-origin allow-popups allow-forms" loading="lazy" style={{width:'100%',height:520,border:'1px solid var(--line, #333)',borderRadius:12}}/>:<div>
   <p className="small">DartPad, Flutter ekibinin resmî tarayıcı editörüdür. Yüklendiğinde dartpad.dev’e bağlanır; ders testleriyle doğrulanmaz.</p>
   <button type="button" className="button secondary" onClick={()=>setOpen(true)}>DartPad’i yükle</button>
  </div>}
 </section>
}

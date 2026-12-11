'use client'

import { useState } from 'react'
import { Copy } from 'lucide-react'
import { Button } from './ui/button'

export function CopyCode({code}:{code:string}) {
 const [feedback,setFeedback]=useState('')
 return <div className="copy-code">
  <Button variant="outline" onClick={async()=>{
   try {
    await navigator.clipboard.writeText(code)
    setFeedback('Kopyalandı')
   } catch {
    setFeedback('Panoya yazılamadı. Kodu seçip kopyalayabilirsin.')
   }
  }}><Copy size={14}/> Kodu kopyala</Button>
  {feedback&&<span className="small" role="status">{feedback}</span>}
 </div>
}

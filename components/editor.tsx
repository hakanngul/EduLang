'use client'
import { useState, useRef } from 'react'
import Link from 'next/link'
import Editor,{loader,type Monaco} from '@monaco-editor/react'
import { CircleCheck, FlaskConical, Play, RotateCcw, Terminal, Zap } from 'lucide-react'
import { Button } from './ui/button'
import type { Guidance } from '@/lib/learning-assistant'
loader.config({paths:{vs:'/vendor/monaco/vs'}, 'vs/nls':{availableLanguages:{'*':'tr'}}})

type Result = {ok?:boolean;output?:string;diagnostics?:string;passed?:boolean;total?:number;tips?:string[];saved?:boolean;stars?:number|null;error?:string}
export const palette = (monaco:Monaco) => {
 monaco.editor.defineTheme('academy',{
 base:'vs-dark',inherit:true,rules:[
  {token:'keyword',foreground:'F09570'},{token:'string',foreground:'AFD69A'},{token:'comment',foreground:'8C8790'},
 ],colors:{'editor.background':'#15141a','editor.foreground':'#eee9e8','editorLineNumber.foreground':'#625d70','editorLineNumber.activeForeground':'#b5a9bf','editor.lineHighlightBackground':'#1c1a22','editorCursor.foreground':'#ff784c','editor.selectionBackground':'#694330'}
 })
 monaco.editor.defineTheme('academy-go',{
  base:'vs-dark',inherit:true,rules:[
   {token:'keyword',foreground:'5DCEE9'},{token:'string',foreground:'A7DCBD'},{token:'comment',foreground:'7795A3'},{token:'number',foreground:'B6C9F1'},
  ],colors:{'editor.background':'#0A1722','editor.foreground':'#E7F4F8','editorLineNumber.foreground':'#567182','editorLineNumber.activeForeground':'#A0DBEA','editor.lineHighlightBackground':'#102535','editorCursor.foreground':'#45C9E8','editor.selectionBackground':'#14516A'}
 })
}
export function CodeEditor({starter,lesson,compact=false,language='rust'}:{starter:string;lesson?:string;compact?:boolean;language?:'rust'|'go'}){
 const [code,setCode] = useState(starter)
 const [result,setResult] = useState<Result>()
 const [busy,setBusy] = useState(false)
 const [guidance,setGuidance]=useState<Guidance>()
 const [hintIndex,setHintIndex]=useState(0)
 const [helpBusy,setHelpBusy]=useState(false)
 const [helpError,setHelpError]=useState('')
 const request = useRef(false)
 async function execute(test:boolean) {
  if (request.current) return
  request.current=true
  setBusy(true)
  setResult(undefined)
  setGuidance(undefined)
  try {
   const response = await fetch(language==='go'?'/api/go/calistir':'/api/calistir',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,lesson,test})})
   setResult(await response.json())
  } catch {setResult({error:'Bağlantı kesildi. Tekrar dene.'})}
  finally {request.current=false;setBusy(false)}
 }
 async function explain(){
  if(!result?.diagnostics||helpBusy)return
  setHelpBusy(true);setHelpError('')
  try{const response=await fetch('/api/yardimci',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,diagnostics:result.diagnostics})});const data=await response.json();if(!response.ok)throw Error(data.error);setGuidance(data);setHintIndex(0)}catch(error){setHelpError(error instanceof Error?error.message:'Açıklama alınamadı.')}finally{setHelpBusy(false)}
 }
 return <section className={`code-window ${language==='go'?'go-editor':''} ${compact?'compact':''}`} aria-label={`${language==='go'?'Go':'Rust'} kod editörü`}>
   <div className="window-bar"><div className="window-dots"><i/><i/><i/></div><div className="file-tab"><span>◆</span> {language==='go'?'main.go':'main.rs'}</div><span className="edition">{language==='go'?'GO 1.27':'RUST 2024'}</span></div>
   {language==='go'&&!compact&&<p className="external-code-notice">Go kodun resmî Go Playground hizmetine gönderilir. Şifre veya API anahtarı yazma.</p>}
   <div className="editor-wrap"><Editor height={compact?205:315} defaultLanguage={language==='go'?'go':'rust'} theme={language==='go'?'academy-go':'academy'} beforeMount={palette} value={code} onChange={v=>setCode(v??'')} loading={<div className="editor-loading">Editör yükleniyor…</div>} options={{ariaLabel:`${language==='go'?'Go':'Rust'} kaynak kodu`,fontSize:compact?13:14,fontFamily:'var(--mono)',minimap:{enabled:false},padding:{top:17,bottom:13},lineNumbersMinChars:3,scrollBeyondLastLine:false,renderLineHighlight:'none',wordWrap:'on',automaticLayout:true,tabSize:4,overviewRulerLanes:0,folding:false,contextmenu:false,stickyScroll:{enabled:false}}}/></div>
   <div className="console-bar"><span><Terminal size={15}/> Çıktı</span><div><Button variant="ghost" title="Kodu sıfırla" aria-label="Kodu sıfırla" disabled={busy} onClick={()=>{setCode(starter);setResult(undefined);setGuidance(undefined)}}><RotateCcw size={15}/></Button><Button variant={lesson?'outline':'primary'} disabled={busy} onClick={()=>execute(false)}><Play size={13}/> Çalıştır</Button>{lesson&&<Button disabled={busy} onClick={()=>execute(true)}><FlaskConical size={14}/> Test et</Button>}</div></div>
   <div className="console-output" role="status" aria-live="polite">
     {busy?<span className="console-muted">Derleniyor…</span>:result?<>{result.error&&<p className="console-error">{result.error}</p>}{result.passed!==undefined&&<p className={result.passed?'console-success':'console-error'}>{result.passed?<><CircleCheck size={15}/> {result.total} test başarılı{result.saved?' · İlerleme kaydedildi':''}{result.stars?' · '+'★'.repeat(result.stars)+'☆'.repeat(3-result.stars):''}</>:'Testler geçilemedi. Alıştırmanın koşullarını kontrol et.'}</p>}{result.output&&<pre>{result.output}</pre>}{result.diagnostics&&<pre>{result.diagnostics}</pre>}{result.tips?.map(tip=><p key={tip} className="diagnostic"><Zap size={14}/>{tip}</p>)}{result.ok && result.passed===undefined && !result.output&&<span className="console-success">Program tamamlandı.</span>}</>:<span className="console-muted">›  Çıktıyı görmek için kodu çalıştır.</span>}
   </div>
   {language==='rust'&&result&&!result.ok&&result.diagnostics&&<div className="editor-help"><button className="button button-outline" type="button" disabled={helpBusy} onClick={explain}>{guidance?'Açıklamayı yenile':'Hatayı adım adım açıkla'}</button>{helpError&&<p role="alert" className="console-error">{helpError}</p>}{guidance&&<div className="help-card"><h3>{guidance.title}</h3><p>{guidance.explanation}</p><p><strong>İpucu {hintIndex+1}/{guidance.hints.length}:</strong> {guidance.hints[hintIndex]}</p><div>{hintIndex<guidance.hints.length-1&&<button className="button button-ghost" type="button" onClick={()=>setHintIndex(hintIndex+1)}>Sonraki ipucu</button>}<Link href={`/dersler/${guidance.lessonSlug}`}>İlgili derse git →</Link><a href={guidance.sourceUrl} target="_blank" rel="noreferrer">Resmî kaynak ↗</a></div></div>}</div>}
 </section>
}

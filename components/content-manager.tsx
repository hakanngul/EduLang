'use client'
import { useState } from 'react'

type Course={id:string,title:string,description:string}
type Lesson={slug:string,title:string,summary:string,explanation:string,exercise:string,hints:string[]}
type Reference={slug:string,title:string,category:string,summary:string,example:string,lessonId:string,sourceUrl:string,keywords:string[]}
type Source={id:string,lessonId:string,title:string,url:string,edition:string}
type Kind='course'|'lesson'|'reference'|'source'
type Entry=Record<string,string|string[]>
const fields:Record<Kind,{key:string,label:string,multiline?:boolean}[]>={
 course:[{key:'title',label:'Kurs adı'},{key:'description',label:'Açıklama',multiline:true}],
 lesson:[{key:'title',label:'Ders adı'},{key:'summary',label:'Özet',multiline:true},{key:'explanation',label:'Konu anlatımı',multiline:true},{key:'exercise',label:'Alıştırma',multiline:true},{key:'hints',label:'İpuçları · satır başına bir ipucu',multiline:true}],
 reference:[{key:'slug',label:'Kısa adres'},{key:'title',label:'Başlık'},{key:'category',label:'Kategori'},{key:'summary',label:'Türkçe açıklama',multiline:true},{key:'example',label:'Çalıştırılabilir Rust örneği',multiline:true},{key:'lessonId',label:'İlgili dersin kısa adresi'},{key:'sourceUrl',label:'Resmî kaynak URL'},{key:'keywords',label:'Arama anahtarları · satır başına bir anahtar',multiline:true}],
 source:[{key:'title',label:'Kaynak adı'},{key:'url',label:'Resmî kaynak URL'},{key:'edition',label:'Sürüm bilgisi'}],
}
const labels:Record<Kind,string>={course:'Kurslar',lesson:'Dersler',reference:'Başvuru maddeleri',source:'Dokümantasyon kaynakları'}
function EditorForm({kind,initial,id}:{kind:Kind,initial:Entry,id:string}){
 const [values,setValues]=useState<Record<string,string>>(()=>Object.fromEntries(Object.entries(initial).map(([key,value])=>[key,Array.isArray(value)?value.join('\n'):value])))
 const [message,setMessage]=useState('')
 const [busy,setBusy]=useState(false)
 return <form className="admin-form" onSubmit={async event=>{
  event.preventDefault();setBusy(true);setMessage('')
  const data:Record<string,string|string[]>={action:kind}
  data[kind==='lesson'||kind==='reference'?'slug':'id']=id||values.slug
  for(const field of fields[kind]) data[field.key]=field.key==='hints'||field.key==='keywords'?values[field.key].split('\n').map(item=>item.trim()).filter(Boolean):values[field.key]
  try{const response=await fetch('/api/yonetim',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const result=await response.json();if(!response.ok)throw Error(result.error);setMessage('Kaydedildi. Güncel listeyi görmek için sayfayı yenile.')}catch(error){setMessage(error instanceof Error?error.message:'Kaydetme başarısız.')}finally{setBusy(false)}
 }}><div className="admin-fields">{fields[kind].map(field=><label key={field.key}>{field.label}{field.multiline?<textarea value={values[field.key]??''} onChange={event=>setValues({...values,[field.key]:event.target.value})} rows={field.key==='explanation'||field.key==='example'?8:3} required/>:<input value={values[field.key]??''} onChange={event=>setValues({...values,[field.key]:event.target.value})} required readOnly={field.key==='slug'&&!!id}/>}</label>)}</div><button className="button button-primary" type="submit" disabled={busy}>Değişiklikleri kaydet</button>{message&&<p role="status" className="admin-message">{message}</p>}</form>
}
export function ContentManager({courses,lessons,references,sources}:{courses:Course[],lessons:Lesson[],references:Reference[],sources:Source[]}){
 const [kind,setKind]=useState<Kind>('lesson')
 const [selected,setSelected]=useState('')
 const lists:Record<Kind,(Entry&{id?:string,slug?:string,title?:string})[]>={course:courses,lesson:lessons,reference:references,source:sources}
 const list=lists[kind]
 const id=selected||String(list[0]?.id??list[0]?.slug??'')
 const record=list.find(item=>(item.id??item.slug)===id)
 return <div className="admin-manager"><div className="walkthrough-tabs" role="group" aria-label="İçerik türü">{(Object.keys(labels) as Kind[]).map(option=><button type="button" className={kind===option?'active':''} key={option} onClick={()=>{setKind(option);setSelected('')}}>{labels[option]}</button>)}</div><label className="admin-select">Kayıt seç <select value={id} onChange={event=>setSelected(event.target.value)}>{kind==='reference'&&<option value="new">Yeni başvuru maddesi</option>}{list.map(item=><option key={item.id??item.slug} value={item.id??item.slug}>{item.title} · {item.id??item.slug}</option>)}</select></label>{kind==='reference'&&id==='new'?<EditorForm key="new" kind="reference" id="" initial={{slug:'',title:'',category:'Temel kavram',summary:'',example:'',lessonId:'',sourceUrl:'',keywords:[]}}/>:record?<EditorForm key={`${kind}:${id}`} kind={kind} id={id} initial={record}/>:<p>Kayıt bulunamadı.</p>}</div>
}

'use client'
import { useState } from 'react'
export function LearningSettings({goal,visible}:{goal:number,visible:boolean}){
 const [weeklyGoal,setWeeklyGoal]=useState(goal)
 const [leaderboardVisible,setLeaderboardVisible]=useState(visible)
 const [message,setMessage]=useState('')
 const [busy,setBusy]=useState(false)
 return <form className="learning-settings" onSubmit={async event=>{
  event.preventDefault();setBusy(true);setMessage('')
  try{const response=await fetch('/api/profil',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({weeklyGoal,leaderboardVisible})});const data=await response.json();if(!response.ok)throw Error(data.error);setMessage('Tercihler kaydedildi. İlerleme sayısını yenilemek için sayfayı güncelle.')}catch(error){setMessage(error instanceof Error?error.message:'Tercihler kaydedilemedi.')}finally{setBusy(false)}
 }}><label>Haftalık ders hedefi <select value={weeklyGoal} onChange={event=>setWeeklyGoal(Number(event.target.value))}>{[1,2,3,4,5,6,7,10,14].map(value=><option key={value} value={value}>{value} ders</option>)}</select></label><label className="settings-check"><input type="checkbox" checked={leaderboardVisible} onChange={event=>setLeaderboardVisible(event.target.checked)}/> Adımı liderlik tablosunda göster</label><button className="button button-outline" disabled={busy} type="submit">Tercihleri kaydet</button>{message&&<p role="status">{message}</p>}</form>
}

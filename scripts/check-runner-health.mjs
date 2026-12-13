const base=process.env.RUNNER_URL
const token=process.env.RUNNER_TOKEN
if(!base||!token)throw new Error('RUNNER_URL ve RUNNER_TOKEN gerekli.')
const url=new URL('/health',base)
const response=await fetch(url,{headers:{Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(3000)})
if(!response.ok)throw new Error(`Çalıştırıcı sağlık isteği başarısız: ${response.status}`)
const data=await response.json()
console.log(JSON.stringify(data))
if(data.queued>=6||data.counters?.timedOut>=10||data.counters?.outputLimited>=10){
 console.error('Çalıştırıcı uyarı eşiği aşıldı.')
 process.exitCode=1
}

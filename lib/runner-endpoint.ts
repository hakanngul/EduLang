/** Çalıştırıcı başka bir makinedeyse bearer token yalnızca TLS üzerinden taşınır. */
export function runnerEndpoint(){
 const value=process.env.RUNNER_URL
 if(!value)throw new Error('RUNNER_URL yapılandırılmamış.')
 const url=new URL(value)
 const loopback=['localhost','127.0.0.1','[::1]'].includes(url.hostname)
 if(url.protocol!=='https:'&&!(loopback&&url.protocol==='http:'))throw new Error('Uzak Rust çalıştırıcısı HTTPS kullanmalıdır.')
 if(url.username||url.password||url.search||url.hash)throw new Error('RUNNER_URL içinde kimlik bilgisi veya sorgu bulunamaz.')
 return new URL('/run',url)
}

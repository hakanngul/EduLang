import { Account } from '@/components/account'
import { safeNext } from '@/lib/redirect'
export const metadata={title:'Giriş yap'}
export default async function Login({searchParams}:{searchParams:Promise<{sonraki?:string}>}){
 return <div className="shell auth-layout"><Account register={false} next={safeNext((await searchParams).sonraki)}/></div>
}

import { Account } from '@/components/account'
import { safeNext } from '@/lib/redirect'
export const metadata={title:'Hesap oluştur'}
export default async function Register({searchParams}:{searchParams:Promise<{sonraki?:string}>}){
 return <div className="shell auth-layout"><Account register next={safeNext((await searchParams).sonraki)}/></div>
}

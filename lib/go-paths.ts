export const goPathOrder=['go-temeller','go-orta','go-ileri','go-gin','go-echo','go-chi','go-fiber'] as const
export function orderGoPaths<T extends {id:string}>(courses:T[]):T[]{
 const rank=(id:string)=>{const index=goPathOrder.indexOf(id as typeof goPathOrder[number]);return index<0?goPathOrder.length:index}
 return [...courses].sort((a,b)=>rank(a.id)-rank(b.id)||a.id.localeCompare(b.id,'tr'))
}

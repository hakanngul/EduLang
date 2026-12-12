export const goPathOrder=['go-temeller','go-orta','go-gin','go-echo','go-chi','go-fiber'] as const
export function orderGoPaths<T extends {id:string}>(courses:T[]):T[]{
 return [...courses].sort((a,b)=>goPathOrder.indexOf(a.id as typeof goPathOrder[number])-goPathOrder.indexOf(b.id as typeof goPathOrder[number]))
}

export function safeNext(path:unknown){
 return typeof path==='string' && /^\/(?:panel|dersler(?:\/[a-z-]+)?|oyun-alani)$/.test(path) ? path : '/panel'
}

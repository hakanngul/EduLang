import { createHash } from 'node:crypto'
import { db, shouldUseMockDb } from './db'

const memoryRateBuckets = new Map<string, { count: number; expires: number }>()

export function allowedOrigin(req: Request) {
  const origin = req.headers.get('origin')
  if (!origin) return false
  try {
    const host = req.headers.get('host')
    const forwardedHost = req.headers.get('x-forwarded-host')
    const originHost = new URL(origin).host
    return origin === process.env.PUBLIC_ORIGIN || originHost === host || (!!forwardedHost && originHost === forwardedHost)
  } catch { return false }
}
export async function readJson(req: Request, limit: number) {
  const reader = req.body?.getReader()
  if (!reader) throw new Error('İstek boş.')
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const {value,done} = await reader.read()
    if (done) break
    size += value.length
    if (size > limit) { await reader.cancel(); throw new Error('İstek çok büyük.') }
    chunks.push(value)
  }
  return JSON.parse(Buffer.concat(chunks).toString())
}
export function clientKey(req: Request) {
  // Set only behind a reverse proxy that overwrites the configured header.
  const header = process.env.TRUSTED_IP_HEADER
  return header ? req.headers.get(header)?.split(',').pop()?.trim() || 'unknown' : 'local'
}
export async function rateLimit(scope: string, identity: string, limit: number, seconds: number) {
  const key = scope + ':' + createHash('sha256').update(identity).digest('hex')
  if (await shouldUseMockDb()) {
    const now = Date.now()
    const current = memoryRateBuckets.get(key)
    if (!current || current.expires <= now) {
      memoryRateBuckets.set(key, { count: 1, expires: now + seconds * 1000 })
      return 1 <= limit
    }
    current.count += 1
    return current.count <= limit
  }
  const [row] = await db.$queryRaw<Array<{count:number}>>`
    INSERT INTO "RateBucket" ("key","count","expires") VALUES (${key},1,NOW() + ${seconds} * INTERVAL '1 second')
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateBucket"."expires" <= NOW() THEN 1 ELSE "RateBucket"."count" + 1 END,
      "expires" = CASE WHEN "RateBucket"."expires" <= NOW() THEN EXCLUDED."expires" ELSE "RateBucket"."expires" END
    RETURNING "count"`
  return row.count <= limit
}

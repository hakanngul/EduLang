import net from 'node:net'
import { PrismaClient } from '@prisma/client'
import { createMockDb } from './db-mock'

export const hasDatabase = Boolean(process.env.DATABASE_URL)

const cache = globalThis as typeof globalThis & {
  academyRealDb?: PrismaClient
  academyMockDb?: PrismaClient
  academyDbMode?: 'real' | 'mock'
  academyDbProbe?: Promise<'real' | 'mock'>
}

function getMockDb(): PrismaClient {
  if (!cache.academyMockDb) cache.academyMockDb = createMockDb()
  return cache.academyMockDb
}

function getRealDb(): PrismaClient {
  if (!cache.academyRealDb) cache.academyRealDb = new PrismaClient()
  return cache.academyRealDb
}

function tcpProbe(host: string, port: number, timeoutMs = 400): Promise<boolean> {
  return new Promise(resolve => {
    const socket = net.createConnection({ host, port })
    const done = (ok: boolean) => {
      socket.removeAllListeners()
      socket.destroy()
      resolve(ok)
    }
    socket.setTimeout(timeoutMs)
    socket.once('connect', () => done(true))
    socket.once('timeout', () => done(false))
    socket.once('error', () => done(false))
  })
}

async function resolveMode(): Promise<'real' | 'mock'> {
  if (!process.env.DATABASE_URL) return 'mock'
  if (cache.academyDbMode) return cache.academyDbMode
  if (!cache.academyDbProbe) {
    cache.academyDbProbe = (async () => {
      try {
        const raw = process.env.DATABASE_URL!
        const parsed = new URL(raw)
        const unixHost = parsed.searchParams.get('host')
        if (unixHost && unixHost.startsWith('/')) {
          await getRealDb().$queryRaw`SELECT 1`
          cache.academyDbMode = 'real'
          return 'real'
        }
        const host = parsed.hostname || '127.0.0.1'
        const port = parsed.port ? Number(parsed.port) : 5432
        const reachable = await tcpProbe(host, port)
        if (!reachable) {
          console.warn(`[AI Studio] Database at ${host}:${port} is unreachable — using in-memory database`)
          cache.academyDbMode = 'mock'
          return 'mock'
        }
        await getRealDb().$queryRaw`SELECT 1`
        cache.academyDbMode = 'real'
        return 'real'
      } catch {
        console.warn('[AI Studio] Database connection unavailable — using in-memory database')
        cache.academyDbMode = 'mock'
        return 'mock'
      }
    })()
  }
  return cache.academyDbProbe
}

export async function shouldUseMockDb(): Promise<boolean> {
  return (await resolveMode()) === 'mock'
}

async function activeDb(): Promise<PrismaClient> {
  return (await resolveMode()) === 'real' ? getRealDb() : getMockDb()
}

const delegateCache = new Map<string | symbol, unknown>()

export const db = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    if (prop === 'then') return undefined
    if (prop === '$transaction') {
      return async (...args: unknown[]) => {
        const client = await activeDb()
        return (client.$transaction as (...a: unknown[]) => unknown)(...args)
      }
    }
    if (prop === '$queryRaw' || prop === '$executeRaw' || prop === '$disconnect') {
      return async (...args: unknown[]) => {
        const client = await activeDb()
        return (client[prop] as (...a: unknown[]) => unknown)(...args)
      }
    }
    if (typeof prop !== 'string') return undefined
    if (!delegateCache.has(prop)) {
      delegateCache.set(
        prop,
        new Proxy(
          {},
          {
            get(_t, method) {
              if (method === 'then') return undefined
              return async (...args: unknown[]) => {
                const client = await activeDb()
                const delegate = (client as unknown as Record<string, Record<string, (...a: unknown[]) => unknown>>)[prop]
                return delegate[String(method)](...args)
              }
            },
          },
        ),
      )
    }
    return delegateCache.get(prop)
  },
})

export const courseLessons = (courseId = 'temeller') =>
  db.lesson.findMany({
    where: { module: { courseId } },
    orderBy: [{ module: { position: 'asc' } }, { position: 'asc' }],
    select: { slug: true, title: true, summary: true, minutes: true, xp: true },
  })

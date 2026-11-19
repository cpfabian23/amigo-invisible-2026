import { Redis } from '@upstash/redis'
import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from 'node:crypto'

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN

type KV = {
  get<T>(k: string): Promise<T | null>
  set(k: string, v: unknown, o?: { nx: true }): Promise<unknown>
  del(k: string): Promise<unknown>
  rpush(k: string, v: string): Promise<number>
  lrange(k: string, a: number, b: number): Promise<string[]>
  keys(pattern: string): Promise<string[]>
}

// ponytail: in-memory store only for `npm run dev` without Upstash; refuses to run on Vercel.
const mem: Map<string, any> = ((globalThis as any).__mem ??= new Map())
const local = (): Map<string, any> => {
  if (process.env.VERCEL) throw new Error('Falta conectar Upstash Redis (KV_REST_API_URL)')
  return mem
}
const memory: KV = {
  get: async (k) => local().get(k) ?? null,
  set: async (k, v, o) => (o?.nx && local().has(k) ? null : (local().set(k, v), 'OK')),
  del: async (k) => local().delete(k),
  rpush: async (k, v) => local().set(k, [...(local().get(k) ?? []), v]).get(k).length,
  lrange: async (k) => local().get(k) ?? [],
  keys: async (p) => [...local().keys()].filter((k) => k.startsWith(p.slice(0, -1))), // ponytail: only trailing `*` patterns
}

export const kv: KV = url && token ? (new Redis({ url, token }) as unknown as KV) : memory

// --- secrets: each assignment is encrypted with a key derived from the giver's link token.
// The DB only holds sha256(token); the token itself only exists in that person's email.
export const newToken = () => randomBytes(32).toString('base64url')
export const tokenHash = (t: string) => createHash('sha256').update(t).digest('hex')
const keyOf = (t: string) => createHash('sha256').update('key:' + t).digest()

export type Sealed = { iv: string; ct: string }

export function seal(t: string, data: object): Sealed {
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', keyOf(t), iv)
  const ct = Buffer.concat([c.update(JSON.stringify(data)), c.final(), c.getAuthTag()])
  return { iv: iv.toString('base64'), ct: ct.toString('base64') }
}

export function open<T>(t: string, s: Sealed): T {
  const buf = Buffer.from(s.ct, 'base64')
  const d = createDecipheriv('aes-256-gcm', keyOf(t), Buffer.from(s.iv, 'base64'))
  d.setAuthTag(buf.subarray(-16))
  return JSON.parse(Buffer.concat([d.update(buf.subarray(0, -16)), d.final()]).toString())
}

export function isAdmin(req: Request) {
  const want = process.env.ADMIN_KEY
  if (!want) return false
  const h = (s: string) => createHash('sha256').update(s).digest()
  return timingSafeEqual(h(req.headers.get('x-admin-key') ?? ''), h(want))
}

export type Registration = { email: string; at: string; hints?: string; emailId?: string }

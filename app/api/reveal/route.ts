import { byId } from '@/lib/config'
import { kv, open, tokenHash, type Registration, type Sealed } from '@/lib/store'

export const dynamic = 'force-dynamic'

// POST only: mail scanners prefetch links with GET, and those visits must not count as views.
export async function POST(req: Request) {
  const { token } = await req.json().catch(() => ({}))
  if (!/^[\w-]{43}$/.test(String(token))) return Response.json({ error: 'Enlace no válido' }, { status: 400 })
  const h = tokenHash(token)
  const sealed = await kv.get<Sealed>(`r:${h}`)
  if (!sealed) return Response.json({ error: 'Enlace no válido' }, { status: 404 })

  const { g, r } = open<{ g: string; r: string }>(token, sealed)
  await kv.rpush(`v:${h}`, new Date().toISOString())
  const receiver = byId(r)!
  const reg = await kv.get<Registration>(`p:${r}`) // hints only leave the server here, after the reveal
  return Response.json({
    giver: byId(g)!.name,
    receiver: { name: receiver.name, image: `/ilustraciones/${receiver.id}.png`, hints: reg?.hints ?? '' },
    views: await kv.lrange(`v:${h}`, 0, -1),
  })
}

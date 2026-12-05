import { byId } from '@/lib/config'
import { notifyHints } from '@/lib/mail'
import { kv, open, tokenHash, type Registration, type Sealed } from '@/lib/store'

export const dynamic = 'force-dynamic'

// POST only: mail scanners prefetch links with GET, and those visits must not count as views.
export async function POST(req: Request) {
  const { token, hints } = await req.json().catch(() => ({}))
  if (!/^[\w-]{43}$/.test(String(token))) return Response.json({ error: 'Enlace no válido' }, { status: 400 })
  const h = tokenHash(token)
  const sealed = await kv.get<Sealed>(`r:${h}`)
  if (!sealed) return Response.json({ error: 'Enlace no válido' }, { status: 404 })

  const { g, r } = open<{ g: string; r: string }>(token, sealed)

  // The link proves who the giver is, so it can edit its own hints (not a view).
  if (typeof hints === 'string') {
    const mine = await kv.get<Registration>(`p:${g}`)
    const clean = hints.trim().slice(0, 500)
    await kv.set(`p:${g}`, { ...mine!, hints: clean })
    // Hints are already saved: a failed notice must not fail the save.
    if (clean && clean !== mine?.hints) await notifyHints(byId(g)!.name).catch((e) => console.error('notifyHints', e))
    return Response.json({ ok: true })
  }

  await kv.rpush(`v:${h}`, new Date().toISOString())
  const receiver = byId(r)!
  // hints only leave the server here, after the reveal
  const [reg, mine] = await Promise.all([kv.get<Registration>(`p:${r}`), kv.get<Registration>(`p:${g}`)])
  return Response.json({
    giver: byId(g)!.name,
    receiver: { name: receiver.name, image: `/ilustraciones/${receiver.id}.png`, hints: reg?.hints ?? '' },
    myHints: mine?.hints ?? '',
    views: await kv.lrange(`v:${h}`, 0, -1),
  })
}

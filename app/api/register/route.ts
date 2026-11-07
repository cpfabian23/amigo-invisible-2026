import { PEOPLE, byId } from '@/lib/config'
import { kv, type Registration } from '@/lib/store'

export const dynamic = 'force-dynamic'

export async function GET() {
  const regs = await Promise.all(PEOPLE.map((p) => kv.get<Registration>(`p:${p.id}`)))
  return Response.json({
    drawn: !!(await kv.get('draw')),
    people: PEOPLE.map((p, i) => ({
      id: p.id,
      name: p.name,
      guardian: p.guardian ? byId(p.guardian)?.name : undefined,
      registered: !!regs[i],
    })),
  })
}

// ponytail: re-registering overwrites the email — that's how typos get fixed before the draw.
export async function POST(req: Request) {
  const { id, email, hints } = await req.json().catch(() => ({}))
  const clean = String(email ?? '').trim().toLowerCase()
  const h = String(hints ?? '').trim().slice(0, 500)
  if (!byId(id)) return Response.json({ error: 'Elige tu nombre' }, { status: 400 })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return Response.json({ error: 'Correo no válido' }, { status: 400 })
  if (await kv.get('draw')) return Response.json({ error: 'El sorteo ya se hizo' }, { status: 409 })
  await kv.set(`p:${id}`, { email: clean, at: new Date().toISOString(), hints: h } satisfies Registration)
  return Response.json({ ok: true })
}

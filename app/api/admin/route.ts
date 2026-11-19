import { PEOPLE, PAIRS, byId } from '@/lib/config'
import { draw } from '@/lib/draw'
import { appUrl, message, resendTo, sendAll } from '@/lib/mail'
import { isAdmin, kv, newToken, seal, tokenHash, type Registration } from '@/lib/store'

export const dynamic = 'force-dynamic'

const mask = (e: string) => e.replace(/^(.).*(@.*)$/, '$1•••$2')
const regsOf = () => Promise.all(PEOPLE.map((p) => kv.get<Registration>(`p:${p.id}`)))

export async function GET(req: Request) {
  if (!isAdmin(req)) return Response.json({ error: 'Clave incorrecta' }, { status: 401 })
  const regs = await regsOf()
  return Response.json({
    drawn: await kv.get('draw'),
    people: PEOPLE.map((p, i) => ({
      id: p.id,
      name: p.name,
      email: regs[i] ? mask(regs[i]!.email) : null,
      sent: !!regs[i]?.emailId,
    })),
  })
}

export async function POST(req: Request) {
  if (!isAdmin(req)) return Response.json({ error: 'Clave incorrecta' }, { status: 401 })
  const body = await req.json().catch(() => ({}))

  if (body.action === 'draw') {
    const regs = await regsOf()
    const missing = PEOPLE.filter((_, i) => !regs[i]).map((p) => p.name)
    if (missing.length) return Response.json({ error: `Faltan: ${missing.join(', ')}` }, { status: 400 })
    if (!(await kv.set('draw', { at: new Date().toISOString() }, { nx: true })))
      return Response.json({ error: 'El sorteo ya está hecho' }, { status: 409 })

    let ids: string[]
    try {
      // The pairing lives only in memory here: never logged, never returned.
      const pairs = draw(PEOPLE, PAIRS)
      const msgs = await Promise.all(
        PEOPLE.map(async (p, i) => {
          const t = newToken()
          await kv.set(`r:${tokenHash(t)}`, seal(t, { g: p.id, r: pairs.get(p.id) }))
          return message(p, regs[i]!.email, `${appUrl()}/r/${t}`)
        }),
      )
      ids = await sendAll(msgs) // one batch call: all emails go out, or none
    } catch (e) {
      await kv.del('draw') // nothing was sent: allow a retry
      return Response.json({ error: (e as Error).message }, { status: 500 })
    }
    await Promise.all(PEOPLE.map((p, i) => kv.set(`p:${p.id}`, { ...regs[i]!, emailId: ids[i] })))
    return Response.json({ ok: true })
  }

  // Wipes the draw (assignments, views, sent-email ids) but keeps everyone's registration, so it can be redone.
  if (body.action === 'reset') {
    const regs = await regsOf()
    const old = [...(await kv.keys('r:*')), ...(await kv.keys('v:*'))]
    await Promise.all([
      ...old.map((k) => kv.del(k)),
      ...PEOPLE.map((p, i) => {
        if (!regs[i]) return null
        const { emailId, ...keep } = regs[i]!
        return kv.set(`p:${p.id}`, keep)
      }),
    ])
    await kv.del('draw')
    return Response.json({ ok: true })
  }

  // Real template + real Resend config, but no draw: the link just points to the home page.
  if (body.action === 'test') {
    const to = String(body.email ?? '').trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return Response.json({ error: 'Correo no válido' }, { status: 400 })
    try {
      await sendAll([message({ id: 'prueba', name: 'Prueba' }, to, appUrl())])
    } catch (e) {
      return Response.json({ error: (e as Error).message }, { status: 500 })
    }
    return Response.json({ ok: true })
  }

  if (body.action === 'resend') {
    const p = byId(body.id)
    const reg = p && (await kv.get<Registration>(`p:${p.id}`))
    if (!reg?.emailId) return Response.json({ error: 'No hay correo enviado para esa persona' }, { status: 400 })
    const to = String(body.email || reg.email).trim().toLowerCase()
    const emailId = await resendTo(reg.emailId, to)
    await kv.set(`p:${p!.id}`, { ...reg, email: to, emailId })
    return Response.json({ ok: true })
  }

  return Response.json({ error: 'Acción desconocida' }, { status: 400 })
}

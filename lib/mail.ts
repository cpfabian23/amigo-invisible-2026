import { Resend } from 'resend'
import { EVENT, byId } from './config'
import type { Person } from './draw'

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null
const FROM = process.env.EMAIL_FROM ?? 'Amigo Invisible <amigoinvisible@mikel-landa-etxea.com>'

export const appUrl = () =>
  process.env.APP_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000')

// The email holds only a link — never the name or picture — so the Resend dashboard reveals nothing.
export function message(p: Person, to: string, link: string) {
  const guardian = p.guardian && byId(p.guardian)
  const subject = guardian ? `🎁 El amigo invisible de ${p.name}` : `🎁 Tu ${EVENT}`
  const intro = guardian
    ? `Este es el enlace de <b>${p.name}</b> para el amigo invisible. Ábrelo con ${p.name} para descubrir a quién le regala.`
    : `Hola <b>${p.name}</b>, el sorteo ya está hecho. Pulsa el botón para descubrir a quién le regalas.`
  const html = `<div style="font-family:Georgia,serif;background:#f6f0e4;padding:32px 16px">
  <div style="max-width:480px;margin:auto;background:#fffdf8;border-radius:16px;padding:32px;border:1px solid #e6dcc6;color:#1f2a22">
    <h1 style="margin:0 0 16px;font-size:26px;color:#1f3d2b">${EVENT}</h1>
    <p style="font-size:17px;line-height:1.5">${intro}</p>
    <p style="text-align:center;margin:28px 0">
      <a href="${link}" style="background:#a4262c;color:#fff;text-decoration:none;padding:14px 26px;border-radius:999px;font-size:17px;display:inline-block">Descubrir 🎁</a>
    </p>
    <p style="font-size:14px;color:#5b6b60;line-height:1.5">Este enlace es solo ${guardian ? `de ${p.name}` : 'tuyo'}: no lo reenvíes. La página te dirá si alguien lo abrió antes.</p>
  </div></div>`
  const text = `${EVENT}\n\n${intro.replace(/<\/?b>/g, '')}\n\n${link}\n\nEste enlace es privado: no lo reenvíes.`
  return { from: FROM, to, subject, html, text }
}

type Msg = ReturnType<typeof message>

export async function sendAll(msgs: Msg[]): Promise<string[]> {
  if (!resend) {
    if (process.env.VERCEL) throw new Error('Falta RESEND_API_KEY')
    msgs.forEach((m) => console.log(`[dev] email → ${m.to}: ${m.text.match(/https?:\S+/)?.[0]}`))
    return msgs.map((_, i) => `dev-${i}`)
  }
  const { data, error } = await resend.batch.send(msgs)
  if (error) throw new Error(error.message)
  const list: { id: string }[] = (data as any)?.data ?? data
  return list.map((d) => d.id)
}

// Re-sends the exact stored email (same private link) without the admin ever seeing it.
export async function resendTo(emailId: string, to: string): Promise<string> {
  if (!resend) return emailId
  const { data, error } = await resend.emails.get(emailId)
  if (error || !data) throw new Error(error?.message ?? 'Email no encontrado en Resend')
  const sent = await resend.emails.send({ from: FROM, to, subject: data.subject, html: data.html!, text: data.text ?? undefined })
  if (sent.error) throw new Error(sent.error.message)
  return sent.data!.id
}

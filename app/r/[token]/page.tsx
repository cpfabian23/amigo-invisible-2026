'use client'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import Image from 'next/image'

type Result = { giver: string; receiver: { name: string; image: string; hints: string }; views: string[] }

const fmt = (iso: string) =>
  new Date(iso).toLocaleString('es-ES', { timeZone: 'Europe/Madrid', dateStyle: 'medium', timeStyle: 'short' })

export default function Reveal() {
  const { token } = useParams<{ token: string }>()
  const [res, setRes] = useState<Result>()
  const [err, setErr] = useState('')
  const [noImg, setNoImg] = useState(false)

  async function reveal() {
    const r = await fetch('/api/reveal', { method: 'POST', body: JSON.stringify({ token }) })
    const j = await r.json()
    r.ok ? setRes(j) : setErr(j.error)
  }

  if (!res)
    return (
      <div className="card center">
        <h1>Amigo Invisible 2026</h1>
        <p className="sub">Asegúrate de que nadie mira la pantalla 👀</p>
        <button onClick={reveal}>Descubrir a quién le regalo 🎁</button>
        {err && <p className="msg err">{err}</p>}
      </div>
    )

  const earlier = res.views.slice(0, -1)
  return (
    <div className="card center">
      <p className="sub">{res.giver}, te toca regalar a…</p>
      {noImg ? (
        <div className="mono">{res.receiver.name[0]}</div>
      ) : (
        // next/image: the originals are ~2 MB PNGs, Vercel serves a resized version
        <Image className="portrait" src={res.receiver.image} alt={res.receiver.name} width={640} height={954} sizes="(max-width: 520px) 90vw, 320px" priority onError={() => setNoImg(true)} />
      )}
      <div className="big">{res.receiver.name}</div>
      <p>¡Shhh! Que no se entere nadie.</p>
      <div className="hints">
        <strong>🎁 Pistas de {res.receiver.name}</strong>
        <p>{res.receiver.hints || 'No ha dejado pistas… ¡a usar la imaginación!'}</p>
      </div>
      {earlier.length === 0 ? (
        <p className="note fresh">✓ Es la primera vez que se abre este resultado. Nadie más lo ha visto.</p>
      ) : (
        <p className="note seen">
          Ojo: este resultado ya se había abierto antes ({earlier.map(fmt).join(', ')}). Si no fuiste tú, avisa.
        </p>
      )}
    </div>
  )
}

'use client'
import { useEffect, useState } from 'react'
import { PEOPLE } from '@/lib/config'

type State = {
  lobby: string[]
  game: null | { order: string[]; turn: number; round: number; guessed: string[]; card?: string; revealed: Record<string, string> }
}

const name = (id?: string) => PEOPLE.find((p) => p.id === id)?.name ?? ''
const img = (id: string) => `/ilustraciones/${id}-small.png`
const COUNTDOWN = 5

export default function Juego() {
  const [s, setS] = useState<State>()
  const [me, setMe] = useState('')
  const [show, setShow] = useState<number | 'card' | null>(null) // countdown seconds, the card, or hidden
  const [err, setErr] = useState('')

  const load = () => fetch(`/api/game?me=${me}`).then((r) => r.json()).then(setS)
  const act = async (body: object) => {
    const r = await fetch('/api/game', { method: 'POST', body: JSON.stringify(body) })
    setErr(r.ok ? '' : (await r.json()).error)
    load()
  }

  useEffect(() => setMe(localStorage.getItem('me') ?? ''), [])
  // ponytail: polling every 2s, a dozen phones at a table don't need websockets
  useEffect(() => {
    load()
    const t = setInterval(load, 2000)
    return () => clearInterval(t)
  }, [me])

  // countdown → card; screen stays awake while the phone is on your forehead
  useEffect(() => {
    if (typeof show === 'number') {
      const t = setTimeout(() => setShow(show > 1 ? show - 1 : 'card'), 1000)
      return () => clearTimeout(t)
    }
    if (show === 'card') {
      const lock = navigator.wakeLock?.request('screen').catch(() => undefined)
      return () => void lock?.then((l) => l?.release())
    }
  }, [show])

  if (!s) return <p className="sub">Cargando…</p>
  const g = s.game
  const join = (id: string) => (localStorage.setItem('me', id), setMe(id), act({ action: 'join', id, prev: me }))
  const reset = () => confirm('¿Terminar esta partida y empezar otra?') && act({ action: 'reset' })

  // --- full-screen countdown / card, to be held on the forehead
  if (g?.card && show !== null) {
    const current = g.order[g.turn]
    return (
      <div className="stage" onClick={() => setShow(null)}>
        {show === 'card' ? (
          <>
            <img src={img(g.card)} alt="" />
            <p className="big">{name(g.card)}</p>
            <p className="tiny">Turno de {name(current)} · toca para ocultar</p>
          </>
        ) : (
          <>
            <p className="count">{show}</p>
            <p>Ponte el móvil en la frente, con la pantalla hacia fuera</p>
          </>
        )}
      </div>
    )
  }

  // --- lobby
  if (!g) {
    const inLobby = s.lobby.includes(me)
    return (
      <>
        <h1>¿Quién es quién?</h1>
        <p className="sub">
          A cada uno le toca la cara de alguien de la familia, al azar: puede repetirse e incluso puede ser la tuya. Cuando te toca,
          te pones el móvil en la frente y haces una pregunta de sí o no hasta adivinar quién eres.
        </p>
        <div className="card">
          <fieldset>
            <legend>{inLobby ? `Juegas como ${name(me)} ✓` : '¿Quién eres?'}</legend>
            <div className="carousel in-card">
              {PEOPLE.map((p) => (
                <label key={p.id} className="face pick">
                  <input type="radio" name="who" checked={me === p.id && inLobby} onChange={() => join(p.id)} />
                  <img src={img(p.id)} alt="" width={300} height={447} loading="lazy" />
                  <span className="cap">
                    {p.name}
                    <small>{s.lobby.includes(p.id) ? '✓ juega' : ''}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <p className="help">
            {s.lobby.length} {s.lobby.length === 1 ? 'jugador' : 'jugadores'}: {s.lobby.map(name).join(', ') || 'nadie aún'}. No hace
            falta que estén todos.
          </p>
          <button className="wide" disabled={s.lobby.length < 2} onClick={() => act({ action: 'start' })}>
            Empezar partida
          </button>
          {inLobby && (
            <button className="ghost wide" onClick={() => (localStorage.removeItem('me'), setMe(''), act({ action: 'leave', id: me }))}>
              No juego
            </button>
          )}
          {err && <p className="msg err">{err}</p>}
        </div>
      </>
    )
  }

  // --- game in progress
  const current = g.order[g.turn]
  const over = g.guessed.length === g.order.length
  const playing = g.order.includes(me)
  const iGuessed = g.guessed.includes(me)

  return (
    <>
      <h1>¿Quién es quién?</h1>
      <p className="sub">{over ? '¡Todos adivinaron!' : `Ronda ${g.round} · Turno de ${name(current)}`}</p>

      {!playing ? (
        <div className="card">
          <p>Hay una partida en curso y no estás dentro. Puedes mirar, o terminarla para empezar otra.</p>
        </div>
      ) : iGuessed ? (
        <div className="card center">
          <img className="portrait" src={img(g.card!)} alt="" />
          <p className="big">Eras {name(g.card)} 🎉</p>
        </div>
      ) : (
        <div className="card center">
          {current === me ? <p className="big">¡Te toca!</p> : <p>Cuando sea tu turno, haz una pregunta de sí o no.</p>}
          <button className="wide" onClick={() => setShow(COUNTDOWN)}>
            Mostrar mi carta en la frente
          </button>
          <button className="ghost wide" onClick={() => confirm('¿Seguro que lo adivinaste?') && act({ action: 'guessed', id: me })}>
            ¡Lo adiviné!
          </button>
        </div>
      )}

      {!over && (
        <button className="wide" onClick={() => act({ action: 'next', turn: g.turn })}>
          Siguiente turno →
        </button>
      )}

      <h2 className="row-title">Jugadores</h2>
      <div className="carousel">
        {g.order.map((p, i) => (
          <figure key={p} className={`face ${i === g.turn && !over ? 'on' : ''}`}>
            <img src={img(p)} alt="" width={300} height={447} loading="lazy" />
            <figcaption>
              {name(p)}
              <small>{g.revealed[p] ? `✓ era ${name(g.revealed[p])}` : i === g.turn ? 'le toca' : ''}</small>
            </figcaption>
          </figure>
        ))}
      </div>

      <button className="ghost wide" onClick={reset}>
        {over ? 'Jugar otra vez' : 'Terminar partida'}
      </button>
      {err && <p className="msg err">{err}</p>}
    </>
  )
}

'use client'
import { useEffect, useState } from 'react'

type Row = { id: string; name: string; email: string | null; sent: boolean }

export default function Admin() {
  const [key, setKey] = useState('')
  const [data, setData] = useState<{ drawn: { at: string } | null; people: Row[] }>()
  const [msg, setMsg] = useState('')

  const call = (body?: object) =>
    fetch('/api/admin', {
      method: body ? 'POST' : 'GET',
      headers: { 'x-admin-key': key },
      body: body && JSON.stringify(body),
    }).then(async (r) => ({ ok: r.ok, j: await r.json() }))

  const load = async () => {
    const { ok, j } = await call()
    if (!ok) return setMsg(j.error), setData(undefined)
    try { sessionStorage.setItem('k', key) } catch {}
    setData(j), setMsg('')
  }

  useEffect(() => {
    try { setKey(sessionStorage.getItem('k') ?? '') } catch {}
  }, [])

  async function act(body: object, confirmText: string) {
    if (!confirm(confirmText)) return
    setMsg('Trabajando…')
    const { ok, j } = await call(body)
    setMsg(ok ? 'Hecho ✓' : j.error)
    if (ok) load()
  }

  const all = data?.people.every((p) => p.email)

  return (
    <>
      <h1>Panel</h1>
      <p className="sub">Aquí nunca se muestra quién le regala a quién.</p>
      <form className="card" onSubmit={(e) => (e.preventDefault(), load())}>
        <label htmlFor="k">Clave de administración</label>
        <input id="k" type="password" value={key} onChange={(e) => setKey(e.target.value)} />
        <button className="wide">Entrar</button>
      </form>
      {msg && <p className="msg err">{msg}</p>}

      {data && (
        <div className="card">
          <table>
            <tbody>
              {data.people.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.email ?? <i>pendiente</i>}</td>
                  <td className="center">
                    {p.sent && (
                      <button
                        className="ghost"
                        onClick={() => {
                          const email = prompt(`Reenviar el correo de ${p.name}. Deja vacío para usar el mismo, o escribe uno nuevo:`, '')
                          if (email !== null) act({ action: 'resend', id: p.id, email }, `¿Reenviar el enlace de ${p.name}?`)
                        }}
                      >
                        Reenviar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button
            className="ghost"
            style={{ marginTop: 16 }}
            onClick={() => {
              const email = prompt('¿A qué correo envío la prueba?')
              if (email) act({ action: 'test', email }, `¿Enviar un correo de prueba a ${email}?`)
            }}
          >
            Enviar correo de prueba
          </button>
          {data.drawn ? (
            <>
              <p className="msg ok">Sorteo hecho el {new Date(data.drawn.at).toLocaleString('es-ES')}. Correos enviados.</p>
              <button
                className="ghost"
                onClick={() => act({ action: 'reset' }, 'Se borra el sorteo y todos los enlaces enviados dejan de funcionar. Los correos apuntados se conservan. ¿Reiniciar?')}
              >
                Reiniciar sorteo
              </button>
            </>
          ) : (
            <button className="wide" disabled={!all} onClick={() => act({ action: 'draw' }, 'Se hará el sorteo y se enviarán los 12 correos. No se puede repetir. ¿Seguimos?')}>
              Hacer el sorteo y enviar correos
            </button>
          )}
        </div>
      )}
    </>
  )
}

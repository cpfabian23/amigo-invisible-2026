"use client";
import { useEffect, useState } from "react";

type P = { id: string; name: string; guardian?: string; registered: boolean };

export default function Register() {
  const [data, setData] = useState<{ drawn: boolean; people: P[] }>();
  const [id, setId] = useState("");
  const [email, setEmail] = useState("");
  const [hints, setHints] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string }>();

  const load = () =>
    fetch("/api/register")
      .then((r) => r.json())
      .then(setData);
  useEffect(() => void load(), []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/register", {
      method: "POST",
      body: JSON.stringify({ id, email, hints }),
    });
    const j = await r.json();
    const who = data?.people.find((p) => p.id === id);
    setMsg(
      r.ok
        ? {
            ok: true,
            text: `¡${who?.name} apuntado! Cuando estemos todos llegará el correo.`,
          }
        : { ok: false, text: j.error },
    );
    if (r.ok) (setEmail(""), setHints(""), load());
  }

  if (!data) return <p className="sub">Cargando…</p>;
  const done = data.people.filter((p) => p.registered).length;
  const sel = data.people.find((p) => p.id === id);

  return (
    <>
      <h1>Amigo Invisible 2026</h1>
      <p className="sub">
        Fin de año en familia · {done} de {data.people.length} apuntados ·
      </p>

      {data.drawn ? (
        <div className="card">
          <h2>🎉 ¡El sorteo ya está hecho!</h2>
          <p>
            Revisa tu correo: ahí tienes tu enlace para descubrir a quién le
            regalas.
          </p>
        </div>
      ) : (
        <form className="card" onSubmit={submit}>
          <fieldset>
            <legend>¿Quién eres?</legend>
            {/* ponytail: native radios styled as avatars, keyboard + screen reader for free */}
            <div className="carousel in-card">
              {data.people.map((p) => (
                <label key={p.id} className="face pick">
                  <input
                    type="radio"
                    name="who"
                    value={p.id}
                    checked={id === p.id}
                    onChange={() => (setId(p.id), setMsg(undefined))}
                  />
                  <img
                    src={`/ilustraciones/${p.id}-small.png`}
                    alt=""
                    width={300}
                    height={447}
                    loading="lazy"
                  />
                  <span className="cap">
                    {p.name}
                    <small>{p.registered ? "✓ apuntado" : "pendiente"}</small>
                  </span>
                </label>
              ))}
            </div>
            <p className="picked">
              {sel ? `¡Hola, ${sel.name}! 👋` : "Desliza y toca tu dibujo"}
            </p>
          </fieldset>
          <label htmlFor="email">
            {sel?.guardian
              ? `Correo de ${sel.guardian} (recibe el de ${sel.name})`
              : "Tu correo"}
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          <label htmlFor="hints">
            {sel?.guardian
              ? `Pistas para el regalo de ${sel.name}`
              : "Pistas para tu regalo"}{" "}
            <small className="opt">(opcional)</small>
          </label>
          <textarea
            id="hints"
            rows={3}
            maxLength={500}
            value={hints}
            onChange={(e) => setHints(e.target.value)}
            placeholder="Ej.: me encanta el café, juego básquet, leo novelas, me gustan los masajes, camiseta de Messi talla M…"
          />
          <p className="help">
            Solo lo verá quien te toque, al descubrir su resultado.
          </p>
          <button className="wide" disabled={!id}>
            Apuntarme
          </button>
          {msg && <p className={`msg ${msg.ok ? "ok" : "err"}`}>{msg.text}</p>}
          {sel?.registered && !msg && (
            <p className="msg ok">
              {sel.name} ya está apuntado. Si vuelves a enviar, se cambia el
              correo.
            </p>
          )}
        </form>
      )}

      {data.drawn && (
        <>
          <h2 className="row-title">Quién juega</h2>
          <div className="carousel">
            {data.people.map((p) => (
              <figure key={p.id} className="face on">
                <img
                  src={`/ilustraciones/${p.id}-small.png`}
                  alt=""
                  width={300}
                  height={447}
                  loading="lazy"
                />
                <figcaption>{p.name}</figcaption>
              </figure>
            ))}
          </div>
        </>
      )}
      <h2 className="sub">Jugamos?</h2>
      {/* List without bullet points */}
      <ul className="row" style={{ listStyle: "none", padding: 0 }}>
        <li>
          <a style={{ textDecoration: "none" }} href="/juego">
            🎲 ¿Quién es quién?
          </a>{" "}
        </li>
        <li>
          <a style={{ textDecoration: "none" }} href="/mimica">
            🎭 Mímica
          </a>
        </li>
        <li>
          <a style={{ textDecoration: "none" }} href="/tabu">
            🤐 Tabú
          </a>
        </li>
      </ul>
    </>
  );
}

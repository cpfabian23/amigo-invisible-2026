"use client";
import { useEffect, useState } from "react";
import { buzzer, shuffle, unlockAudio } from "@/lib/party";
import { CARDS, forbidden } from "@/lib/tabu";

// ponytail: same pass-the-phone model as Mímica: no server state, scores live in localStorage.
const SECONDS = 60;

export default function Tabu() {
  const [deck] = useState(() => shuffle(CARDS));
  const [i, setI] = useState(0);
  const [scores, setScores] = useState([0, 0]);
  const [team, setTeam] = useState(0);
  const [easy, setEasy] = useState(false); // chosen every turn, by who gives the clues
  const [end, setEnd] = useState<number>(); // timestamp when the current turn ends
  const [left, setLeft] = useState(SECONDS);
  const [got, setGot] = useState(0);
  const [fouls, setFouls] = useState(0);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem("tabu") ?? "");
      (setScores(s.scores), setTeam(s.team));
    } catch {}
  }, []);
  const save = (scores: number[], team: number) => {
    (setScores(scores), setTeam(team));
    localStorage.setItem("tabu", JSON.stringify({ scores, team }));
  };

  const playing = end !== undefined;
  const over = playing && left <= 0;

  // Timestamp-based timer: keeps the right time even if the phone throttles the interval.
  useEffect(() => {
    if (!playing || over) return;
    const lock = navigator.wakeLock?.request("screen").catch(() => undefined);
    const t = setInterval(
      () => setLeft(Math.ceil((end - Date.now()) / 1000)),
      200,
    );
    return () => (clearInterval(t), void lock?.then((l) => l?.release()));
  }, [end, over]);

  useEffect(
    () => void (over && (buzzer(), navigator.vibrate?.([300, 100, 300]))),
    [over],
  );

  const card = deck[i % deck.length];
  const points = got - fouls;

  if (over)
    return (
      <div className="card center">
        <p className="big">¡Tiempo!</p>
        <p>
          Equipo {team + 1}: {got} {got === 1 ? "acertada" : "acertadas"} −{" "}
          {fouls} tabú = <b>{points}</b>
        </p>
        <button
          className="wide"
          onClick={() => (
            save(
              scores.map((v, k) => (k === team ? v + points : v)),
              1 - team,
            ),
            setI(i + 1), // the card on screen when time ran out was already seen
            setEasy(false),
            setEnd(undefined)
          )}
        >
          Turno del Equipo {2 - team}
        </button>
      </div>
    );

  if (playing)
    return (
      <div className="stage tabu">
        <p className="timer">{left}</p>
        <p className="word">{card.word}</p>
        <p className="no">🚫 No puedes decir</p>
        <ul>
          {forbidden(card, easy).map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <button
          className="yes"
          onClick={() => (setGot(got + 1), setI(i + 1))}
        >
          ✓ Acertada
        </button>
        <div className="row">
          <button className="ghost" onClick={() => setI(i + 1)}>
            Pasar
          </button>
          <button onClick={() => (setFouls(fouls + 1), setI(i + 1))}>
            ¡Tabú! −1
          </button>
        </div>
      </div>
    );

  return (
    <>
      <h1>Tabú</h1>
      <p className="sub">
        Por equipos. Describe la palabra a tu equipo sin decir las prohibidas.
        Tienes {SECONDS} segundos: cada acierto suma 1 y cada tabú resta 1.
        Pasar es gratis.
      </p>
      <div className="card center">
        <p className="score">
          Equipo 1 · <b>{scores[0]}</b> — <b>{scores[1]}</b> · Equipo 2
        </p>
        <p className="big">Turno del Equipo {team + 1}</p>
        <label className="easy">
          <input
            type="checkbox"
            checked={easy}
            onChange={(e) => setEasy(e.target.checked)}
          />
          Modo fácil: solo 3 palabras prohibidas
        </label>
        <button
          className="wide"
          onClick={() => (
            unlockAudio(),
            setGot(0),
            setFouls(0),
            setLeft(SECONDS),
            setEnd(Date.now() + SECONDS * 1000)
          )}
        >
          Empezar ({SECONDS} s)
        </button>
        <p className="help">
          El móvil lo tiene quien da las pistas. Alguien del otro equipo mira a
          su lado y vigila. Tampoco valen gestos ni partes de la palabra.
        </p>
      </div>
      <button
        className="ghost wide"
        onClick={() =>
          confirm("¿Poner el marcador a cero?") && save([0, 0], 0)
        }
      >
        Reiniciar marcador
      </button>
    </>
  );
}

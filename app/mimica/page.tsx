"use client";
import { useEffect, useState } from "react";

// ponytail: one phone passed around, so no server state; scores live in localStorage.
const SECONDS = 60;
const WORDS = [
  // acciones
  "Bailar tango",
  "Cocinar un asado",
  "Lavar los platos",
  "Hacer surf",
  "Montar a caballo",
  "Pescar",
  "Tocar la guitarra",
  "Tocar el piano",
  "Nadar",
  "Esquiar",
  "Hacer yoga",
  "Cambiar un pañal",
  "Planchar",
  "Pintar una pared",
  "Hacerse un selfie",
  "Conducir",
  "Dormir la siesta",
  "Roncar",
  "Estornudar",
  "Maquillarse",
  "Afeitarse",
  "Lavarse los dientes",
  "Pasear al perro",
  "Hacer malabares",
  "Remar",
  "Escalar",
  "Patinar",
  "Tejer",
  "Tomar mate",
  "Comer espaguetis",
  "Hacer una tarta",
  "Cortar el pelo",
  "Hacer la compra",
  "Mandar un audio",
  // deportes
  "Fútbol",
  "Básquet",
  "Tenis",
  "Golf",
  "Boxeo",
  "Rugby",
  "Vóley",
  "Ping-pong",
  "Bolos",
  "Esgrima",
  "Béisbol",
  "Hockey",
  "Karate",
  "Ciclismo",
  "Paracaidismo",
  "Levantamiento de pesas",
  "Salto con pértiga",
  "Lanzamiento de jabalina",
  "Patinaje artístico",
  "Tirar un penalti",
  "Hacer una chilena",
  "Hacer una volcada en básquet",
  "Atajar un penalti",
  // animales
  "Gallina",
  "Canguro",
  "Elefante",
  "Mono",
  "Pingüino",
  "Serpiente",
  "Cangrejo",
  "Pulpo",
  "Jirafa",
  "Gato",
  "Perro",
  "Mariposa",
  "Rana",
  "Tiburón",
  "Oso",
  "León",
  "Caracol",
  "Pato",
  "Mosquito",
  "Delfín",
  // oficios y personajes
  "Bombero",
  "Dentista",
  "Peluquero",
  "Mago",
  "Árbitro",
  "Camarero",
  "Director de orquesta",
  "Astronauta",
  "Pirata",
  "Superhéroe",
  "Vampiro",
  "Zombi",
  "Robot",
  "Payaso",
  "Policía de tráfico",
  "Profesor",
  "Fotógrafo",
  "Cirujano",
  // cosas y lugares
  "Paraguas",
  "Montaña rusa",
  "Ascensor",
  "Lavadora",
  "Secador de pelo",
  "Tijeras",
  "Avión",
  "Helicóptero",
  "Bicicleta",
  "Volcán",
  "Playa",
  "Gimnasio",
  "Cine",
  "Discoteca",
  "Aeropuerto",
  "Dentadura postiza",
  // fiestas
  "Papá Noel",
  "Reyes Magos",
  "Árbol de Navidad",
  "Fuegos artificiales",
  "Brindar",
  "Comer las uvas",
  "Abrir un regalo",
  "Muñeco de nieve",
  "Envolver un regalo",
  "Pelea de bolas de nieve",
  "Cantar villancicos",
  "Resaca",
];

// Basketball end-of-game buzzer, synthesized with Web Audio (no audio file).
// The context is created on the "Empezar" tap: iOS only lets audio play if it started from a user gesture.
// ponytail: BUZZ_HZ / BUZZ_SECONDS / BUZZ_VOLUME are the knobs if it sounds off on real phones.
const BUZZ_HZ = [233, 236]; // two slightly detuned saws give the harsh, beating arena-horn sound
const BUZZ_SECONDS = 1.6;
const BUZZ_VOLUME = 0.25;
let audio: AudioContext | undefined;
const unlockAudio = () => void (audio ??= new AudioContext()).resume();
function buzzer() {
  if (!audio) return;
  const t = audio.currentTime;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(BUZZ_VOLUME, t + 0.03);
  gain.gain.setValueAtTime(BUZZ_VOLUME, t + BUZZ_SECONDS - 0.15);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + BUZZ_SECONDS);
  gain.connect(audio.destination);
  for (const hz of BUZZ_HZ) {
    const osc = audio.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.value = hz;
    osc.connect(gain);
    osc.start(t);
    osc.stop(t + BUZZ_SECONDS);
  }
}

function shuffle<T>(a: T[]): T[] {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Mimica() {
  const [deck] = useState(() => shuffle(WORDS));
  const [i, setI] = useState(0);
  const [scores, setScores] = useState([0, 0]);
  const [team, setTeam] = useState(0);
  const [end, setEnd] = useState<number>(); // timestamp when the current turn ends
  const [left, setLeft] = useState(SECONDS);
  const [got, setGot] = useState(0);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem("mimica") ?? "");
      (setScores(s.scores), setTeam(s.team));
    } catch {}
  }, []);
  useEffect(
    () => localStorage.setItem("mimica", JSON.stringify({ scores, team })),
    [scores, team],
  );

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

  const word = deck[i % deck.length];
  const other = 2 - team; // label of the other team (teams are shown as 1 and 2)

  if (over)
    return (
      <div className="card center">
        <p className="big">¡Tiempo!</p>
        <p>
          Equipo {team + 1}: {got} {got === 1 ? "acertada" : "acertadas"}
        </p>
        <button
          className="wide"
          onClick={() => (
            setScores(scores.map((v, k) => (k === team ? v + got : v))),
            setTeam(1 - team),
            setEnd(undefined)
          )}
        >
          Turno del Equipo {other}
        </button>
      </div>
    );

  if (playing)
    return (
      <div className="stage">
        <p className="timer">{left}</p>
        <p className="word">{word}</p>
        <div className="row">
          <button className="ghost" onClick={() => setI(i + 1)}>
            Pasar
          </button>
          <button onClick={() => (setGot(got + 1), setI(i + 1))}>
            ✓ Acertada
          </button>
        </div>
        <p className="tiny">
          {got} {got === 1 ? "acertada" : "acertadas"}
        </p>
      </div>
    );

  return (
    <>
      <h1>Mímica</h1>
      <p className="sub">
        Por equipos. Quien actúa ve la palabra y la representa sin hablar. Su
        equipo tiene {SECONDS} segundos para adivinar todas las que pueda.
      </p>
      <div className="card center">
        <p className="score">
          Equipo 1 · <b>{scores[0]}</b> — <b>{scores[1]}</b> · Equipo 2
        </p>
        <p className="big">Turno del Equipo {team + 1}</p>
        <button
          className="wide"
          onClick={() => (
            unlockAudio(),
            setGot(0),
            setLeft(SECONDS),
            setEnd(Date.now() + SECONDS * 1000)
          )}
        >
          Empezar ({SECONDS} s)
        </button>
        <p className="help">
          Dale el móvil a quien actúa: solo lo puede ver esa persona.
        </p>
      </div>
      <button
        className="ghost wide"
        onClick={() =>
          confirm("¿Poner el marcador a cero?") &&
          (setScores([0, 0]), setTeam(0))
        }
      >
        Reiniciar marcador
      </button>
    </>
  );
}

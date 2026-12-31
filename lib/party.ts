// Shared by the pass-the-phone games (Mímica, Tabú).

// Basketball end-of-game buzzer, synthesized with Web Audio (no audio file).
// The context is created on the "Empezar" tap: iOS only lets audio play if it started from a user gesture.
// ponytail: BUZZ_HZ / BUZZ_SECONDS / BUZZ_VOLUME are the knobs if it sounds off on real phones.
const BUZZ_HZ = [233, 236]; // two slightly detuned saws give the harsh, beating arena-horn sound
const BUZZ_SECONDS = 1.6;
const BUZZ_VOLUME = 0.25;
let audio: AudioContext | undefined;
export const unlockAudio = () => void (audio ??= new AudioContext()).resume();
export function buzzer() {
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

export function shuffle<T>(a: T[]): T[] {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

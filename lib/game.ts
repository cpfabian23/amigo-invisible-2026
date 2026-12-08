import { randomInt } from 'node:crypto'

// order: turn order · cards: player → face they have to guess · turn: index into order
export type Game = { order: string[]; cards: Record<string, string>; turn: number; round: number; guessed: string[] }

function shuffle<T>(a: T[]): T[] {
  a = [...a]
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Each player gets an independent random face: repeats allowed, own face allowed.
// So seeing everyone else's card tells you nothing about yours.
export function deal(players: string[], pool: string[]): Game {
  const cards = Object.fromEntries(players.map((p) => [p, pool[randomInt(pool.length)]]))
  return { order: shuffle(players), cards, turn: 0, round: 1, guessed: [] }
}

// Next player who hasn't guessed yet; wrapping around starts a new round.
export function advance(g: Game): Game {
  const n = g.order.length
  for (let k = 1; k <= n; k++) {
    const i = (g.turn + k) % n
    if (!g.guessed.includes(g.order[i])) return { ...g, turn: i, round: g.round + (i <= g.turn ? 1 : 0) }
  }
  return g
}

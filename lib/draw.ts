import { randomInt } from 'node:crypto'

export type Person = { id: string; name: string; guardian?: string }

export function blocked(g: Person, r: Person, pairs: [string, string][]) {
  return (
    g.id === r.id ||
    g.guardian === r.id ||
    pairs.some(([a, b]) => (a === g.id && b === r.id) || (a === r.id && b === g.id))
  )
}

// Single cycle A→B→…→A: nobody gets themselves and nobody swaps with each other.
// ponytail: retry-until-valid; fine for a family, needs a real solver with many tight exclusions.
export function draw(people: Person[], pairs: [string, string][]): Map<string, string> {
  for (let attempt = 0; attempt < 10_000; attempt++) {
    const order = [...people]
    for (let i = order.length - 1; i > 0; i--) {
      const j = randomInt(i + 1)
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    const pairsOk = order.every((g, i) => !blocked(g, order[(i + 1) % order.length], pairs))
    if (pairsOk) return new Map(order.map((g, i) => [g.id, order[(i + 1) % order.length].id]))
  }
  throw new Error('No hay sorteo posible con estas exclusiones')
}

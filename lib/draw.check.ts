// Run: npm run check — 10k draws, asserts every rule, prints only counts (never a pairing).
import assert from 'node:assert'
import { draw, blocked } from './draw.ts'
import { PEOPLE, PAIRS } from './config.ts'

for (let n = 0; n < 10_000; n++) {
  const m = draw(PEOPLE, PAIRS)
  assert.equal(m.size, PEOPLE.length)
  assert.equal(new Set(m.values()).size, PEOPLE.length, 'everyone receives exactly once')
  for (const [g, r] of m) {
    const G = PEOPLE.find((p) => p.id === g)!
    const R = PEOPLE.find((p) => p.id === r)!
    assert(!blocked(G, R, PAIRS), 'rule broken')
    assert.notEqual(m.get(r), g, 'no swaps')
  }
  let cur = m.get(PEOPLE[0].id)!
  let len = 1
  while (cur !== PEOPLE[0].id) (cur = m.get(cur)!), len++
  assert.equal(len, PEOPLE.length, 'single cycle')
}
console.log(`OK: 10000 sorteos válidos para ${PEOPLE.length} personas`)

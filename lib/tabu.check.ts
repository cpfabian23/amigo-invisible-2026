// Run: npm run check. Catches typos in the hand-written card list.
import assert from 'node:assert'
import { CARDS, forbidden } from './tabu.ts'

for (const c of CARDS) {
  assert.equal(new Set(c.taboo).size, 5, `${c.word}: needs 5 different forbidden words`)
  assert(c.taboo.every((t) => t && t.toLowerCase() !== c.word.toLowerCase()), `${c.word}: bad forbidden word`)
  assert.equal(forbidden(c, true).length, 3)
  assert.equal(forbidden(c, false).length, 5)
}
assert.equal(new Set(CARDS.map((c) => c.word)).size, CARDS.length, 'repeated card')
console.log(`OK: ${CARDS.length} cartas de Tabú`)

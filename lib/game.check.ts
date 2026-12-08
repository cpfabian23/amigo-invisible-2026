// Run: npm run check — deal is independent per player (repeats and own face happen), turns skip players who already guessed.
import assert from 'node:assert'
import { deal, advance } from './game.ts'
import { PEOPLE } from './config.ts'

const pool = PEOPLE.map((p) => p.id)
let repeats = 0
let self = 0
for (let n = 0; n < 10_000; n++) {
  const players = pool.slice(0, 2 + (n % (pool.length - 1)))
  const g = deal(players, pool)
  assert.deepEqual([...g.order].sort(), [...players].sort())
  for (const p of players) assert(pool.includes(g.cards[p]), 'card comes from the pool')
  if (new Set(Object.values(g.cards)).size < players.length) repeats++
  if (players.some((p) => g.cards[p] === p)) self++
}
assert(repeats > 0 && self > 0, 'repeats and own face must be possible, or seeing others leaks your card')

let g = { ...deal(['a', 'b', 'c'], ['a', 'b', 'c', 'd']), order: ['a', 'b', 'c'] }
g = advance(g)
assert.deepEqual([g.turn, g.round], [1, 1])
g = advance({ ...g, guessed: ['c'] })
assert.deepEqual([g.turn, g.round], [0, 2], 'skips c and wraps to a new round')
assert.equal(advance({ ...g, guessed: ['a', 'b', 'c'] }).turn, 0, 'all guessed: stays put')
console.log('OK: reparto y turnos del juego')

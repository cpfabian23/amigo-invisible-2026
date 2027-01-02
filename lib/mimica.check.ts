// Run: npm run check. Catches repeated words in the hand-written list.
import assert from 'node:assert'
import { WORDS } from './mimica.ts'

const seen = new Set<string>()
for (const w of WORDS) {
  assert(!seen.has(w.toLowerCase()), `repeated word: ${w}`)
  seen.add(w.toLowerCase())
}
console.log(`OK: ${WORDS.length} palabras de Mímica`)

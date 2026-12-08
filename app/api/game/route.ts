import { PEOPLE, byId } from '@/lib/config'
import { kv } from '@/lib/store'
import { deal, advance, type Game } from '@/lib/game'

export const dynamic = 'force-dynamic'

// ponytail: no auth — party game around one table; anyone can start, pass turns or reset.
const lobby = async () => (await kv.keys('g:in:*')).map((k) => k.slice(5)).filter((id) => byId(id))

export async function GET(req: Request) {
  const me = new URL(req.url).searchParams.get('me') ?? ''
  const g = await kv.get<Game>('g:state')
  return Response.json({
    lobby: await lobby(),
    game: g && {
      order: g.order,
      turn: g.turn,
      round: g.round,
      guessed: g.guessed,
      card: g.cards[me], // only your own card, to show on your forehead
      revealed: Object.fromEntries(g.guessed.map((p) => [p, g.cards[p]])),
    },
  })
}

export async function POST(req: Request) {
  const { action, id, prev, turn } = await req.json().catch(() => ({}))
  const g = await kv.get<Game>('g:state')
  const err = (error: string, status = 400) => Response.json({ error }, { status })

  if (action === 'join') {
    if (!byId(id)) return err('Elige tu dibujo')
    if (g) return err('Hay una partida en curso', 409)
    if (prev && prev !== id) await kv.del(`g:in:${prev}`)
    await kv.set(`g:in:${id}`, 1)
  } else if (action === 'leave') {
    await kv.del(`g:in:${id}`)
  } else if (action === 'start') {
    const players = await lobby()
    if (players.length < 2) return err('Hacen falta al menos 2 jugadores')
    await kv.set('g:state', deal(players, PEOPLE.map((p) => p.id)), { nx: true })
  } else if (action === 'next') {
    // turn guard: two phones tapping "next" at once only advance once
    if (g && g.turn === turn) await kv.set('g:state', advance(g))
  } else if (action === 'guessed') {
    if (!g?.order.includes(id) || g.guessed.includes(id)) return Response.json({ ok: true })
    const n = { ...g, guessed: [...g.guessed, id] }
    await kv.set('g:state', g.order[g.turn] === id ? advance(n) : n)
  } else if (action === 'reset') {
    await kv.del('g:state') // players stay in the lobby, ready for another round
  } else return err('Acción desconocida')

  return Response.json({ ok: true })
}

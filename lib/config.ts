import type { Person } from './draw'

export const EVENT = 'Amigo Invisible 2026'

// guardian: id of the adult who receives the minor's email.
// The draw never assigns a minor to give to their own guardian.
export const PEOPLE: Person[] = [
  { id: 'noe', name: 'Noe' },
  { id: 'tito', name: 'Tito' },
  { id: 'sil', name: 'Sil' },
  { id: 'benja', name: 'Benja' },
  { id: 'feli', name: 'Feli' },
  { id: 'fa', name: 'Fa' },
  { id: 'ceci', name: 'Ceci' },
  { id: 'pedrito', name: 'Pedrito', guardian: 'alvaro' },
  { id: 'alvaro', name: 'Alvaro' },
  { id: 'clarita', name: 'Clarita', guardian: 'ceci' },
  { id: 'anita', name: 'Anita' },
  { id: 'fabri', name: 'Fabri' },
]

// Pairs that must not give to each other (both directions).
export const PAIRS: [string, string][] = [
  ['anita', 'fa'],
  ['feli', 'sil'],
  ['benja', 'sil'],
]

export const byId = (id: string) => PEOPLE.find((p) => p.id === id)

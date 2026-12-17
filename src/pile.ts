import { stored } from './stored'

/** Keys of everything put aside: see bookKey and merchKey. */
export const pile = stored<string[]>(
  'intro-bookie:pile',
  [],
  (v): v is string[] => Array.isArray(v) && v.every((item) => typeof item === 'string'),
)

export const inPile = (key: string) => pile.value.includes(key)

export function togglePile(key: string) {
  pile.value = inPile(key) ? pile.value.filter((item) => item !== key) : [...pile.value, key]
}

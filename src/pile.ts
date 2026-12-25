import { computed, ref } from 'vue'
import { bookKey } from '../shared/book'
import { merchKey } from '../shared/merch'
import { bookCatalogue, merchCatalogue } from './catalogue'
import { stored } from './stored'

/** False once the browser has refused to save the pile. */
export const pileSaved = ref(true)

/**
 * Keys of everything put aside: see bookKey and merchKey. A key appears once per copy, so piles
 * saved before there were quantities still work.
 */
export const pile = stored<string[]>(
  'intro-bookie:pile',
  [],
  (v): v is string[] => Array.isArray(v) && v.every((item) => typeof item === 'string'),
  (saved) => (pileSaved.value = saved),
)

export const inPile = (key: string) => pile.value.includes(key)

export function togglePile(key: string) {
  pile.value = inPile(key) ? pile.value.filter((item) => item !== key) : [...pile.value, key]
}

export function addCopy(key: string) {
  pile.value = [...pile.value, key]
}

/** Stops at one copy: taking something off the pile is a separate, deliberate button. */
export function removeCopy(key: string) {
  const last = pile.value.lastIndexOf(key)
  if (pile.value.indexOf(key) !== last) pile.value = pile.value.filter((_, index) => index !== last)
}

/** What is in the pile and still in a loaded catalogue, with how many of each. */
export const pileEntries = computed(() =>
  [
    ...bookCatalogue.items.value.map((book) => {
      const key = bookKey(book)
      return { key, name: book.title, price: book.price, href: `./#book=${encodeURIComponent(key)}` }
    }),
    ...merchCatalogue.items.value.map((item) => ({
      key: merchKey(item),
      name: item.name,
      price: item.price,
      href: `./merchandise.html#${item.id}`,
    })),
  ]
    .map((entry) => ({ ...entry, quantity: pile.value.filter((key) => key === entry.key).length }))
    .filter(({ quantity }) => quantity > 0),
)

export const pileCount = computed(() => pileEntries.value.reduce((sum, { quantity }) => sum + quantity, 0))

/** One total per currency, leaving out anything without a price. */
export const pileTotals = computed(() => {
  const totals = new Map<string, number>()
  for (const { price, quantity } of pileEntries.value) {
    if (price) totals.set(price.currency, (totals.get(price.currency) ?? 0) + price.amount * quantity)
  }
  return [...totals].map(([currency, amount]) => ({ currency, amount }))
})

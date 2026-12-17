import { ref, shallowRef } from 'vue'
import type { Book, Price } from '../shared/book'
import type { MerchItem } from '../shared/merch'

function catalogue<T>(name: string) {
  const items = shallowRef<T[]>([])
  const status = ref<'loading' | 'ready' | 'failed'>('loading')

  async function load() {
    status.value = 'loading'
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}api/${name}.json`)
      if (!response.ok) throw new Error(`Catalogue request failed: ${response.status}`)
      items.value = await response.json()
      status.value = 'ready'
    } catch (error) {
      console.error(error)
      status.value = 'failed'
    }
  }
  return { items, status, load }
}

// Separate, so one failing leaves the other usable. Both pages need both, for the pile.
export const bookCatalogue = catalogue<Book>('books')
export const merchCatalogue = catalogue<MerchItem>('merch')

export function loadCatalogues() {
  void bookCatalogue.load()
  void merchCatalogue.load()
}

export const priceLabel = (price: Price | null) =>
  price
    ? new Intl.NumberFormat(undefined, { style: 'currency', currency: price.currency }).format(price.amount)
    : 'Price to be confirmed'

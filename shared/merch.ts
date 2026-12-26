import type { Price } from './book'

export const merchKinds = ['mug', 'tea', 'candle', 'blanket', 'socks'] as const

export type MerchKind = (typeof merchKinds)[number]

/** null marks a detail the shop owner still has to supply. */
export interface MerchItem {
  /** Permanent: saved piles and links refer to it. */
  id: string
  name: string
  kind: MerchKind
  price: Price | null
  description: string | null
  /** Ingredients, allergens, scent, material or size. */
  contents?: string
  /** A file in `public/merch/`, with a description for people who can't see it. */
  image?: { file: string; alt: string }
}

/** Prefixed so it cannot clash with a book's key. */
export const merchKey = (item: MerchItem) => `merch:${item.id}`

export const quietTags = [
  'one-sitting',
  'slow-and-gentle',
  'deep-dive',
  'small-cast',
  'solitude',
  'comfort-read',
] as const

export type QuietTag = (typeof quietTags)[number]

export interface Price {
  amount: number
  currency: string
}

/** null marks a detail the shop owner still has to supply. */
export interface Book {
  title: string
  author: string[]
  isbn: string | null
  format: 'paperback' | 'hardback' | 'ebook' | 'audiobook' | null
  genre: string
  price: Price | null
  blurb: string
  contentNote?: string
  quietTags: QuietTag[]
  pages?: number
}

/** Stable identity for a book, usable before its ISBN is known. */
export const bookKey = (book: Book) => book.isbn ?? `${book.title}|${book.author.join(',')}`

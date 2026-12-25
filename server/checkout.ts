import express, { type Express } from 'express'
import Stripe from 'stripe'
import { bookKey, type Book } from '../shared/book'
import { maxQuantity, type OrderLine } from '../shared/checkout'
import { merchKey, type MerchItem } from '../shared/merch'

interface Options {
  secretKey: string | undefined
  /** Where customers come back to after paying, without a trailing slash. */
  siteUrl: string
  readCatalogue: (name: 'books' | 'merch') => Promise<unknown[]>
}

/** A problem with the order itself, in words a customer can read. */
class OrderProblem extends Error {}

function readLines(body: unknown): OrderLine[] {
  const lines = (body as { lines?: unknown } | undefined)?.lines
  if (!Array.isArray(lines) || !lines.length) throw new OrderProblem('There is nothing to order yet.')
  const seen = new Set<string>()
  return lines.map((line: Partial<OrderLine> | null) => {
    const { key, quantity } = line ?? {}
    if (typeof key !== 'string' || typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || seen.has(key)) {
      throw new OrderProblem("The order couldn't be read. Please reload the page and try again.")
    }
    if (quantity > maxQuantity) throw new OrderProblem(`An order can have up to ${maxQuantity} of each thing.`)
    seen.add(key)
    return { key, quantity }
  })
}

export function addCheckout(app: Express, { secretKey, siteUrl, readCatalogue }: Options) {
  // Test keys only, on purpose: delivery has no price yet, so a real order would be undercharged.
  const isTestKey = /^(sk|rk)_test_/.test(secretKey ?? '')
  if (secretKey && !isTestKey) console.warn('Checkout is closed: STRIPE_SECRET_KEY must be a Stripe test key for now.')
  const stripe = secretKey && isTestKey ? new Stripe(secretKey) : null

  app.get('/api/checkout.json', (_req, res) => {
    res.json({ open: stripe !== null })
  })
  if (!stripe) return

  app.post('/api/checkout', express.json({ limit: '20kb' }), async (req, res) => {
    try {
      const lines = readLines(req.body)
      const [books, merch] = await Promise.all([
        readCatalogue('books') as Promise<Book[]>,
        readCatalogue('merch') as Promise<MerchItem[]>,
      ])
      const stock = new Map([
        ...books.map((book) => [bookKey(book), { name: book.title, price: book.price }] as const),
        ...merch.map((item) => [merchKey(item), { name: item.name, price: item.price }] as const),
      ])
      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        shipping_address_collection: { allowed_countries: ['GB'] },
        line_items: lines.map(({ key, quantity }) => {
          const item = stock.get(key)
          if (!item?.price || item.price.currency !== 'GBP') {
            throw new OrderProblem("Something in your pile can't be ordered right now. Please reload the page and try again.")
          }
          return {
            quantity,
            price_data: {
              currency: 'gbp',
              unit_amount: Math.round(item.price.amount * 100),
              product_data: { name: item.name },
            },
          }
        }),
        success_url: `${siteUrl}/review.html?order={CHECKOUT_SESSION_ID}`,
        cancel_url: `${siteUrl}/review.html`,
      })
      res.json({ url: session.url })
    } catch (error) {
      if (error instanceof OrderProblem) return void res.status(400).json({ message: error.message })
      console.error('Could not start checkout:', error)
      res.status(502).json({ message: "The payment page couldn't be opened. Nothing has been charged." })
    }
  })

  // Complete, not paid, because some payment methods settle later. Check Stripe before posting an order.
  // Says only whether it was placed, so an order address gives nothing personal away.
  app.get('/api/checkout/:id', async (req, res) => {
    try {
      const session = await stripe.checkout.sessions.retrieve(req.params.id)
      res.json({ placed: session.status === 'complete' })
    } catch (error) {
      console.error('Could not look up an order:', error)
      res.status(502).json({ message: 'Could not look up the order' })
    }
  })
}

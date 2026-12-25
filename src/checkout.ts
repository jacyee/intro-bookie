import { ref } from 'vue'
import type { OrderLine } from '../shared/checkout'
import { pile } from './pile'

const api = `${import.meta.env.BASE_URL}api/checkout`
const orderKey = 'intro-bookie:order'

/** null until known. False on the public site, which has no server to take orders. */
export const checkoutOpen = ref<boolean | null>(null)

export async function loadCheckout() {
  try {
    const response = await fetch(`${api}.json`)
    checkoutOpen.value = response.ok && (await response.json()).open === true
  } catch {
    checkoutOpen.value = false
  }
}

/** Goes to the payment page. Returns a message for the customer if it can't. */
export async function startCheckout(lines: OrderLine[]): Promise<string | undefined> {
  const failed = "The payment page couldn't be opened. Nothing has been charged. You can try again now or come back later."
  try {
    const response = await fetch(api, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lines }),
    })
    const { url, message } = await response.json()
    if (!response.ok || !url) return message ?? failed
    try {
      sessionStorage.setItem(orderKey, JSON.stringify(lines))
    } catch {
      // Storage is blocked: the order still works, but the pile won't be tidied afterwards.
    }
    location.assign(url)
  } catch (error) {
    console.error(error)
    return failed
  }
}

export async function orderPlaced(id: string): Promise<boolean> {
  const response = await fetch(`${api}/${encodeURIComponent(id)}`)
  if (!response.ok) throw new Error(`Order lookup failed: ${response.status}`)
  return (await response.json()).placed === true
}

/** Takes what was just bought off the pile, once, leaving anything else there. */
export function clearOrdered() {
  try {
    const lines: OrderLine[] = JSON.parse(sessionStorage.getItem(orderKey) ?? '[]')
    sessionStorage.removeItem(orderKey)
    const left = new Map(lines.map(({ key, quantity }) => [key, quantity]))
    pile.value = pile.value.filter((key) => {
      const count = left.get(key) ?? 0
      if (count) left.set(key, count - 1)
      return !count
    })
  } catch {
    // Storage is blocked or unreadable: leave the pile as it is.
  }
}

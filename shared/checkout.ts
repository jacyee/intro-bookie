/** What the page sends to start an order. Prices are left out: the server looks them up. */
export interface OrderLine {
  /** See bookKey and merchKey. */
  key: string
  quantity: number
}

export const maxQuantity = 99

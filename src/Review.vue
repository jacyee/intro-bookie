<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { maxQuantity } from '../shared/checkout'
import { bookCatalogue, loadCatalogues, merchCatalogue, priceLabel } from './catalogue'
import { checkoutOpen, clearOrdered, loadCheckout, orderPlaced, startCheckout } from './checkout'
import { pileEntries, pileSaved, pileTotals } from './pile'
import PileList from './PileList.vue'
import SiteHeader from './SiteHeader.vue'

const catalogues = [bookCatalogue, merchCatalogue]
const loading = computed(() => catalogues.some(({ status }) => status.value === 'loading'))
const failed = computed(() => catalogues.some(({ status }) => status.value === 'failed'))

const priced = computed(() => pileEntries.value.filter(({ price }) => price))
const unpriced = computed(() => pileEntries.value.filter(({ price }) => !price))
const tooMany = computed(() => priced.value.some(({ quantity }) => quantity > maxQuantity))

const order = ref<'none' | 'checking' | 'placed' | 'unfinished' | 'unknown'>('none')
const opening = ref(false)
const problem = ref('')

async function pay() {
  if (opening.value) return
  opening.value = true
  problem.value = ''
  const message = await startCheckout(priced.value.map(({ key, quantity }) => ({ key, quantity })))
  if (message) {
    problem.value = message
    opening.value = false
  } // Otherwise the payment page is on its way, so the button stays busy.
}

async function checkOrder() {
  const id = new URLSearchParams(location.search).get('order')
  if (!id) return
  order.value = 'checking'
  try {
    order.value = (await orderPlaced(id)) ? 'placed' : 'unfinished'
  } catch (error) {
    console.error(error)
    order.value = 'unknown' // The address is kept, so reloading checks again.
    return
  }
  if (order.value === 'placed') clearOrdered()
  history.replaceState(history.state, '', location.pathname)
}

// Pressing Back from the payment page can bring this page back exactly as it was left.
const onReturn = (event: PageTransitionEvent) => {
  if (event.persisted) opening.value = false
}
onMounted(() => {
  addEventListener('pageshow', onReturn)
  loadCatalogues()
  void loadCheckout()
  void checkOrder()
})
onUnmounted(() => removeEventListener('pageshow', onReturn))
</script>

<template>
  <SiteHeader page="review" />

  <main>
    <p v-if="order === 'checking'" class="message" role="status">Checking your order…</p>
    <section v-else-if="order === 'placed'" class="intro" role="status">
      <h1>Thank you. Your order is in.</h1>
      <p>There's nothing else you need to do. What you ordered is off your pile.</p>
      <p><a href="./">Back to the shelf</a></p>
    </section>

    <template v-else>
      <section class="intro">
        <h1 id="pile-heading" tabindex="-1">Review your pile</h1>
        <p>Change anything you like. There's no rush, and nothing is ordered until you pay.</p>
      </section>
      <p v-if="order === 'unfinished'" class="notice" role="status">That payment wasn't finished. Your pile is still here.</p>
      <p v-else-if="order === 'unknown'" class="notice" role="status">
        We couldn't check your last order just now. Reload the page to check again before paying a second time.
      </p>

      <p v-if="loading" role="status">Fetching your pile…</p>
      <div v-else-if="failed" class="message" role="alert">
        <p>
          Some of the shop didn't load, so your pile can't be reviewed
          yet.<template v-if="pileSaved"> It's still saved in this browser.</template>
        </p>
        <button class="main-button" type="button" @click="loadCatalogues">Try again</button>
      </div>
      <p v-else-if="!pileEntries.length">Your pile is empty. <a href="./">Back to the shelf</a></p>

      <div v-else class="review">
        <section class="pile" aria-label="Things in your pile"><PileList /></section>

        <section class="summary" aria-labelledby="summary-heading">
          <h2 id="summary-heading">Your order</h2>
          <p v-if="pileTotals.length" class="summary-total">Items: {{ pileTotals.map(priceLabel).join(' + ') }}</p>
          <p v-if="priced.length">Delivery isn't included, because its price isn't decided yet.</p>
          <p v-if="unpriced.length">
            Not in this order, because there's no price yet: {{ unpriced.map(({ name }) => name).join(', ') }}.
            {{ unpriced.length === 1 ? 'It stays' : 'They stay' }} on your pile.
          </p>

          <p v-if="checkoutOpen === false" class="notice">
            Ordering isn't open yet.<template v-if="pileSaved"> Your pile is saved in this browser for when it is.</template>
          </p>
          <template v-else-if="checkoutOpen && priced.length">
            <p>
              You'll pay on a secure page run by Stripe, which also asks for your email and a UK address. You don't need
              an account.
            </p>
            <p v-if="tooMany" class="notice">An order can have up to {{ maxQuantity }} of each thing.</p>
            <button v-else class="main-button" type="button" :aria-disabled="opening" @click="pay">
              {{ opening ? 'Opening the payment page…' : 'Proceed to checkout' }}
            </button>
            <p class="notice" role="alert">{{ problem }}</p>
          </template>
          <p><a href="./">Keep browsing</a></p>
        </section>
      </div>
    </template>
  </main>
</template>

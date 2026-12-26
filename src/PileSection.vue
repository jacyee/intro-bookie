<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { bookCatalogue, merchCatalogue, priceLabel } from './catalogue'
import { checkoutOpen, loadCheckout } from './checkout'
import { pile, pileEntries, pileSaved, pileTotals } from './pile'
import PileList from './PileList.vue'

const catalogues = [bookCatalogue, merchCatalogue]
const loading = computed(() => catalogues.some(({ status }) => status.value === 'loading'))
const failed = computed(() => catalogues.some(({ status }) => status.value === 'failed'))

const someMissing = computed(() => failed.value && new Set(pile.value).size > pileEntries.value.length)
const someUnpriced = computed(() => pileEntries.value.some(({ price }) => !price))
onMounted(loadCheckout)
</script>

<template>
  <section v-if="!loading" class="pile" aria-labelledby="pile-heading">
    <h2 id="pile-heading" tabindex="-1">Your pile</h2>
    <p v-if="someMissing">
      Some of your pile can't be shown right now.<template v-if="pileSaved"> It's still saved in this browser.</template>
    </p>
    <p v-if="!pileSaved" role="status">
      This browser isn't saving your pile, so it will be gone when you leave this page.
    </p>
    <p v-else-if="pileEntries.length">
      Saved in this browser only. Anyone who uses it can see your pile, and clearing browser data removes it.
    </p>
    <p v-else-if="!someMissing">Nothing here yet. Things you put aside are saved in this browser only.</p>
    <template v-if="pileEntries.length">
      <PileList />
      <p v-if="pileTotals.length" class="pile-total">
        Total: {{ pileTotals.map(priceLabel).join(' + ') }}
      </p>
      <p v-if="someUnpriced">
        {{
          pileTotals.length
            ? "Things without a price yet aren't in the total."
            : "There's no total yet, because nothing in your pile has a price."
        }}
      </p>
      <p v-if="checkoutOpen === false">You can't order here yet, but you can look over your pile.</p>
      <p><a class="main-button" href="./review.html">Review your pile</a></p>
    </template>
  </section>
</template>

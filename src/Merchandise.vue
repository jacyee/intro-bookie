<script setup lang="ts">
import { nextTick, onMounted, watch } from 'vue'
import { merchKey, type MerchKind } from '../shared/merch'
import { loadCatalogues, merchCatalogue, priceLabel } from './catalogue'
import { inPile, togglePile } from './pile'
import PileSection from './PileSection.vue'
import SiteHeader from './SiteHeader.vue'

const cloths: Record<MerchKind, string> = {
  mug: 'cloth-0',
  tea: 'cloth-5',
  candle: 'cloth-1',
  blanket: 'cloth-2',
  socks: 'cloth-4',
}

const { items, status, load } = merchCatalogue

// The browser looks for the #item before the cards exist, so look again once they do.
watch(status, async (now) => {
  if (now !== 'ready' || !location.hash) return
  await nextTick()
  document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'start' })
})
onMounted(loadCatalogues)
</script>

<template>
  <SiteHeader page="merchandise" />

  <main>
    <section class="intro">
      <h1>A few things for staying in.</h1>
      <p>
        Cosy company for a book. Look for as long as you like. You can't order here yet, but you can browse and keep a
        pile.
      </p>
    </section>

    <p v-if="status === 'loading'" class="message" role="status">Opening the cupboard…</p>
    <div v-else-if="status === 'failed'" class="message" role="alert">
      <p>The merchandise didn't load. Please try again in a moment.</p>
      <button class="main-button" type="button" @click="load">Try again</button>
    </div>
    <p v-else-if="!items.length" class="message">
      The cupboard is empty for now. Things will appear here once they're added.
    </p>

    <ul v-else class="merch">
      <li v-for="item in items" :id="item.id" :key="item.id">
        <h2 :class="cloths[item.kind]">{{ item.name }}</h2>
        <div class="merch-body">
          <p>{{ item.description ?? 'Details to come' }}</p>
          <p v-if="item.contents" class="note">{{ item.contents }}</p>
          <p class="price">{{ priceLabel(item.price) }}</p>
          <button
            class="main-button"
            type="button"
            :aria-label="`${inPile(merchKey(item)) ? 'Take off my pile' : 'Put on my pile'}: ${item.name}`"
            @click="togglePile(merchKey(item))"
          >
            {{ inPile(merchKey(item)) ? 'Take off my pile' : 'Put on my pile' }}
          </button>
        </div>
      </li>
    </ul>

    <PileSection />
  </main>
</template>

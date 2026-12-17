<script setup lang="ts">
import { computed } from 'vue'
import { bookKey } from '../shared/book'
import { merchKey } from '../shared/merch'
import { bookCatalogue, merchCatalogue } from './catalogue'
import { inPile, pile, pileSaved, togglePile } from './pile'

const catalogues = [bookCatalogue, merchCatalogue]
const loading = computed(() => catalogues.some(({ status }) => status.value === 'loading'))
const failed = computed(() => catalogues.some(({ status }) => status.value === 'failed'))

const entries = computed(() =>
  [
    ...bookCatalogue.items.value.map((book) => {
      const key = bookKey(book)
      return { key, name: book.title, href: `./#book=${encodeURIComponent(key)}` }
    }),
    ...merchCatalogue.items.value.map((item) => ({
      key: merchKey(item),
      name: item.name,
      href: `./merchandise.html#${item.id}`,
    })),
  ].filter(({ key }) => inPile(key)),
)
const someMissing = computed(() => failed.value && pile.value.length > entries.value.length)
</script>

<template>
  <section v-if="!loading" class="pile" aria-labelledby="pile-heading">
    <h2 id="pile-heading">Your pile</h2>
    <p v-if="someMissing">
      Some of your pile can't be shown right now.<template v-if="pileSaved"> It's still saved in this browser.</template>
    </p>
    <p v-if="!pileSaved" role="status">
      This browser isn't saving your pile, so it will be gone when you leave this page.
    </p>
    <p v-else-if="entries.length">
      Saved in this browser only. Anyone who uses it can see your pile, and clearing browser data removes it.
    </p>
    <p v-else-if="!someMissing">Nothing here yet. Things you put aside are saved in this browser only.</p>
    <ul v-if="entries.length">
      <li v-for="{ key, name, href } in entries" :key="key">
        <a class="pile-title" :href="href">{{ name }}</a>
        <button class="quiet-button" type="button" :aria-label="`Take off my pile: ${name}`" @click="togglePile(key)">
          Take off
        </button>
      </li>
    </ul>
  </section>
</template>

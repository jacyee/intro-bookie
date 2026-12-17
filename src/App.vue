<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { bookKey, quietTags, type QuietTag } from '../shared/book'
import { bookCatalogue, loadCatalogues, priceLabel } from './catalogue'
import { inPile, togglePile } from './pile'
import PileSection from './PileSection.vue'
import SiteHeader from './SiteHeader.vue'

const moods: Record<QuietTag, string> = {
  'one-sitting': 'Done in an evening',
  'slow-and-gentle': 'Slow and gentle',
  'deep-dive': 'To sink into',
  'small-cast': 'Few characters',
  solitude: 'About being alone',
  'comfort-read': 'Comforting',
}

const { items: books, status, load } = bookCatalogue
const mood = ref<QuietTag | null>(null)
const selectedKey = ref<string | null>(null)

const availableMoods = computed(() =>
  quietTags.filter((tag) => books.value.some((book) => book.quietTags.includes(tag))),
)
// Index comes from the full catalogue, so a book keeps its look when the shelf is filtered.
const shelf = computed(() =>
  books.value
    .map((book, index) => ({ book, index, key: bookKey(book) }))
    .filter(({ book }) => !mood.value || book.quietTags.includes(mood.value)),
)
// Looked up in the full catalogue, so choosing a mood never closes the book being read.
const selected = computed(() => books.value.find((book) => bookKey(book) === selectedKey.value))

watch(books, ([first]) => {
  if (!selected.value) selectedKey.value = first ? bookKey(first) : null
})

// Pile links name a book in the address: #book=<key>
async function openFromAddress() {
  const key = new URLSearchParams(location.hash.slice(1)).get('book')
  if (!key || !books.value.some((book) => bookKey(book) === key)) return
  mood.value = null
  selectedKey.value = key
  // Cleared so that following the same link again still counts as a change.
  history.replaceState(history.state, '', location.pathname + location.search)
  await nextTick()
  document.getElementById('shelf')?.scrollIntoView({ block: 'start' })
}
watch(status, (now) => {
  if (now === 'ready') void openFromAddress()
})
onMounted(() => {
  addEventListener('hashchange', openFromAddress)
  loadCatalogues()
})
onUnmounted(() => removeEventListener('hashchange', openFromAddress))
</script>

<template>
  <SiteHeader page="books" />

  <main>
    <section class="intro">
      <h1>Take your time. Nobody will ask if you need help.</h1>
      <p>
        A small book store for introverts. Pull a book off the shelf to read about it. You can't order here yet, but
        you can browse and keep a pile.
      </p>
    </section>

    <p v-if="status === 'loading'" class="message" role="status">Opening the shop…</p>
    <div v-else-if="status === 'failed'" class="message" role="alert">
      <p>The shelf didn't load. You can try again now or come back later.</p>
      <button class="main-button" type="button" @click="load">Try again</button>
    </div>
    <p v-else-if="!books.length" class="message">The shelf is empty for now. Books will appear here once they're added.</p>

    <template v-else>
      <div class="moods" role="group" aria-label="Filter the shelf by mood">
        <button type="button" :aria-pressed="mood === null" @click="mood = null">Everything</button>
        <button
          v-for="tag in availableMoods"
          :key="tag"
          type="button"
          :aria-pressed="mood === tag"
          @click="mood = tag"
        >
          {{ moods[tag] }}
        </button>
      </div>

      <section id="shelf" class="shelf" aria-label="Book shelf">
        <button
          v-for="{ book, index, key } in shelf"
          :key="key"
          type="button"
          class="spine"
          :class="[`cloth-${index % 6}`, `size-${index % 5}`]"
          :aria-pressed="key === selectedKey"
          :aria-label="`${book.title} by ${book.author.join(', ')}`"
          @click="selectedKey = key"
        >
          <span class="spine-title">{{ book.title }}</span>
          <span class="spine-author">{{ book.author[0]?.split(' ').at(-1) }}</span>
        </button>
      </section>

      <article v-if="selected" class="book" aria-live="polite">
        <div class="book-heading">
          <h2>{{ selected.title }}</h2>
          <p>{{ selected.author.join(', ') }}</p>
        </div>
        <div class="book-body">
          <p class="blurb">{{ selected.blurb }}</p>
          <p v-if="selected.contentNote" class="note">Content note: {{ selected.contentNote }}</p>
        </div>
        <div class="book-facts">
          <p class="price">{{ priceLabel(selected.price) }}</p>
          <p>
            {{ selected.genre }}<template v-if="selected.format">, {{ selected.format }}</template
            ><template v-if="selected.pages">, {{ selected.pages }} pages</template>
          </p>
          <ul>
            <li v-for="tag in selected.quietTags" :key="tag">{{ moods[tag] }}</li>
          </ul>
          <button class="main-button" type="button" @click="togglePile(bookKey(selected))">
            {{ inPile(bookKey(selected)) ? 'Take off my pile' : 'Put on my pile' }}
          </button>
        </div>
      </article>
    </template>

    <PileSection />
  </main>
</template>

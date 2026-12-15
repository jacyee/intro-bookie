<script setup lang="ts">
import { computed, onMounted, ref, watch, watchEffect } from 'vue'
import { bookKey, quietTags, type Book, type QuietTag } from '../shared/book'
import { stored } from './stored'

const moods: Record<QuietTag, string> = {
  'one-sitting': 'Done in an evening',
  'slow-and-gentle': 'Slow and gentle',
  'deep-dive': 'To sink into',
  'small-cast': 'Few characters',
  solitude: 'About being alone',
  'comfort-read': 'Comforting',
}

const books = ref<Book[]>([])
const status = ref<'loading' | 'ready' | 'failed'>('loading')
const mood = ref<QuietTag | null>(null)
const selectedKey = ref<string | null>(null)

const pile = stored<string[]>(
  'intro-bookie:pile',
  [],
  (v): v is string[] => Array.isArray(v) && v.every((item) => typeof item === 'string'),
)
const dimmed = stored<boolean>(
  'intro-bookie:dimmed',
  matchMedia('(prefers-color-scheme: dark)').matches,
  (v): v is boolean => typeof v === 'boolean',
)
watchEffect(() => {
  document.documentElement.dataset.light = dimmed.value ? 'low' : 'day'
})

const availableMoods = computed(() =>
  quietTags.filter((tag) => books.value.some((book) => book.quietTags.includes(tag))),
)
// Index comes from the full catalogue, so a book keeps its look when the shelf is filtered.
const shelf = computed(() =>
  books.value
    .map((book, index) => ({ book, index, key: bookKey(book) }))
    .filter(({ book }) => !mood.value || book.quietTags.includes(mood.value)),
)
const selected = computed(() => shelf.value.find(({ key }) => key === selectedKey.value)?.book)
const pileBooks = computed(() => books.value.filter((book) => pile.value.includes(bookKey(book))))

watch(shelf, (entries) => {
  if (!entries.some(({ key }) => key === selectedKey.value)) selectedKey.value = entries[0]?.key ?? null
})

const inPile = (book: Book) => pile.value.includes(bookKey(book))
function togglePile(book: Book) {
  const key = bookKey(book)
  pile.value = inPile(book) ? pile.value.filter((item) => item !== key) : [...pile.value, key]
}
function openFromPile(book: Book) {
  mood.value = null
  selectedKey.value = bookKey(book)
  document.getElementById('shelf')?.scrollIntoView({ block: 'start' })
}

const priceLabel = (price: Book['price']) =>
  price
    ? new Intl.NumberFormat(undefined, { style: 'currency', currency: price.currency }).format(price.amount)
    : 'Price to be confirmed'

async function load() {
  status.value = 'loading'
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}api/books.json`)
    if (!response.ok) throw new Error(`Catalogue request failed: ${response.status}`)
    books.value = await response.json()
    status.value = 'ready'
  } catch (error) {
    console.error(error)
    status.value = 'failed'
  }
}
onMounted(load)
</script>

<template>
  <header class="top">
    <p class="name">intro-bookie</p>
    <button class="quiet-button" type="button" @click="dimmed = !dimmed">
      {{ dimmed ? 'Turn the lights up' : 'Dim the lights' }}
    </button>
  </header>

  <main>
    <section class="intro">
      <h1>Take your time. Nobody will ask if you need help.</h1>
      <p>A small book store for introverts. Pull a book off the shelf to read about it.</p>
    </section>

    <p v-if="status === 'loading'" class="message" role="status">Opening the shop…</p>
    <div v-else-if="status === 'failed'" class="message" role="alert">
      <p>The shelf didn't load. Check that the shop's server is running, then try again.</p>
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
          <button class="main-button" type="button" @click="togglePile(selected)">
            {{ inPile(selected) ? 'Take off my pile' : 'Put on my pile' }}
          </button>
        </div>
      </article>

      <section class="pile" aria-labelledby="pile-heading">
        <h2 id="pile-heading">Your pile</h2>
        <p v-if="!pileBooks.length">Nothing here yet. Books you put aside are remembered on this device only.</p>
        <template v-else>
          <p>Remembered on this device only, for as long as you like.</p>
          <ul>
            <li v-for="book in pileBooks" :key="bookKey(book)">
              <button class="pile-title" type="button" @click="openFromPile(book)">{{ book.title }}</button>
              <button
                class="quiet-button"
                type="button"
                :aria-label="`Take ${book.title} off my pile`"
                @click="togglePile(book)"
              >
                Take off
              </button>
            </li>
          </ul>
        </template>
      </section>
    </template>
  </main>
</template>

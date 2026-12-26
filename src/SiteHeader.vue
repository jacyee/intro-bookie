<script setup lang="ts">
import { watchEffect } from 'vue'
import { pileCount } from './pile'
import { stored } from './stored'

defineProps<{ page: 'books' | 'merchandise' | 'review' }>()

const dimmed = stored<boolean>(
  'intro-bookie:dimmed',
  matchMedia('(prefers-color-scheme: dark)').matches,
  (v): v is boolean => typeof v === 'boolean',
)
watchEffect(() => {
  document.documentElement.dataset.light = dimmed.value ? 'low' : 'day'
})
</script>

<template>
  <header class="top">
    <p class="name">intro-bookie</p>
    <nav class="site-nav" aria-label="Shop">
      <a href="./" :aria-current="page === 'books' ? 'page' : undefined">Books</a>
      <a href="./merchandise.html" :aria-current="page === 'merchandise' ? 'page' : undefined">Merchandise</a>
      <a href="#pile-heading">Your pile<template v-if="pileCount"> ({{ pileCount }})</template></a>
    </nav>
    <button class="quiet-button" type="button" @click="dimmed = !dimmed">
      {{ dimmed ? 'Turn the lights up' : 'Dim the lights' }}
    </button>
  </header>
</template>

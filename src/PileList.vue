<script setup lang="ts">
import { priceLabel } from './catalogue'
import { addCopy, pileEntries, removeCopy, togglePile } from './pile'
</script>

<template>
  <ul>
    <li v-for="{ key, name, href, price, quantity } in pileEntries" :key="key">
      <a class="pile-title" :href="href">{{ name }}</a>
      <span class="pile-price">
        {{ priceLabel(price && { ...price, amount: price.amount * quantity }) }}
      </span>
      <div class="quantity" role="group" :aria-label="`How many: ${name}`">
        <!-- aria-disabled, not disabled, so keyboard focus stays put on reaching one. -->
        <button type="button" aria-label="One fewer" :aria-disabled="quantity === 1" @click="removeCopy(key)">−</button>
        <span role="status">{{ quantity }}</span>
        <button type="button" aria-label="One more" @click="addCopy(key)">+</button>
      </div>
      <button class="quiet-button" type="button" :aria-label="`Take off my pile: ${name}`" @click="togglePile(key)">
        Take off
      </button>
    </li>
  </ul>
</template>

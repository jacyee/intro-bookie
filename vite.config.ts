import { readFile } from 'node:fs/promises'
import vue from '@vitejs/plugin-vue'
import { defineConfig, type Plugin } from 'vite'

/** Copies the catalogues into the build, at the paths the server uses, for hosts without a server. */
function staticCatalogue(): Plugin {
  return {
    name: 'static-catalogue',
    apply: 'build',
    async generateBundle() {
      for (const name of ['books', 'merch']) {
        const source = await readFile(new URL(`./data/${name}.json`, import.meta.url), 'utf8')
        JSON.parse(source) // Stop the build rather than publish a broken catalogue.
        this.emitFile({ type: 'asset', fileName: `api/${name}.json`, source })
      }
      // Without a server there is nobody to take an order. server/checkout.ts answers this instead when there is.
      this.emitFile({ type: 'asset', fileName: 'api/checkout.json', source: '{"open":false}' })
    },
  }
}

// Relative base, so the build works at a domain root and under /intro-bookie/ on GitHub Pages.
export default defineConfig({
  base: './',
  plugins: [vue(), staticCatalogue()],
  build: { rollupOptions: { input: ['index.html', 'merchandise.html', 'review.html'] } },
})

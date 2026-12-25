import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import express from 'express'
import { addCheckout } from './checkout'

const root = path.resolve(import.meta.dirname, '..')
if (existsSync(path.join(root, '.env'))) process.loadEnvFile(path.join(root, '.env'))
const port = Number(process.env.PORT ?? 3000)
const isDev = process.argv.includes('--dev')

const app = express()
app.disable('x-powered-by')

// Read on every request so catalogue edits show up on refresh, without a restart.
async function readCatalogue(name: 'books' | 'merch'): Promise<unknown[]> {
  const entries: unknown = JSON.parse(await readFile(path.join(root, `data/${name}.json`), 'utf8'))
  if (!Array.isArray(entries)) throw new Error(`data/${name}.json must contain an array`)
  return entries
}

function serveCatalogue(name: 'books' | 'merch') {
  app.get(`/api/${name}.json`, async (_req, res) => {
    try {
      res.json(await readCatalogue(name))
    } catch (error) {
      console.error(`Could not read data/${name}.json:`, error)
      res.status(500).json({ error: 'Could not read the catalogue' })
    }
  })
}
serveCatalogue('books')
serveCatalogue('merch')
addCheckout(app, {
  secretKey: process.env.STRIPE_SECRET_KEY,
  siteUrl: (process.env.SITE_URL || `http://localhost:${port}`).replace(/\/+$/, ''),
  readCatalogue,
})

if (isDev) {
  const { createServer } = await import('vite')
  const vite = await createServer({ root, server: { middlewareMode: true } })
  app.use(vite.middlewares)
} else {
  app.use(express.static(path.join(root, 'dist')))
}

// Bound to this machine only; nothing else on the network can reach it.
app.listen(port, '127.0.0.1', (error?: Error) => {
  if (error) {
    console.error(`Could not start on port ${port}: ${error.message}`)
    process.exit(1)
  }
  console.log(`intro-bookie is open at http://localhost:${port}`)
})

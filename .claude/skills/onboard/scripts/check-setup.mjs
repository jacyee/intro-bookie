#!/usr/bin/env node
// Checks that intro-bookie is ready to work on. Read-only, and needs no
// installed packages, so it can run straight after cloning.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..')
const read = (file) => readFileSync(path.join(root, file), 'utf8')
let failures = 0

const pass = (message) => console.log(`PASS  ${message}`)
const note = (message) => console.log(`NOTE  ${message}`)
const fail = (message, fix) => {
  failures++
  console.log(`FAIL  ${message}\n      Fix: ${fix}`)
}

function checkNode() {
  // Vite's supported range: ^20.19.0 || >=22.12.0
  const [major, minor] = process.versions.node.split('.').map(Number)
  const ok = (major === 20 && minor >= 19) || (major === 22 && minor >= 12) || major > 22
  if (ok) pass(`Node ${process.versions.node}`)
  else fail(`Node ${process.versions.node} is not supported`, 'install Node 22.12 or newer')
}

function checkTypes() {
  const vueTsc = path.join(root, 'node_modules/vue-tsc/bin/vue-tsc.js')
  if (!existsSync(vueTsc)) return fail('Packages are not installed', 'run npm install')
  pass('Packages installed')
  const result = spawnSync(process.execPath, [vueTsc, '--noEmit'], { cwd: root, encoding: 'utf8' })
  if (result.status === 0) pass('Type check')
  else fail('Type check', `resolve these errors:\n${result.stdout || result.stderr || result.error}`)
}

function readTags() {
  const list = read('shared/book.ts').match(/quietTags = \[([^\]]*)\]/)?.[1] ?? ''
  const tags = [...list.matchAll(/'([^']+)'/g)].map((match) => match[1])
  if (!tags.length) {
    fail('No quiet tags found in shared/book.ts', 'restore the quietTags list, or update this script if it moved')
    return null
  }
  const section = read('.claude/skills/add-book/SKILL.md').split('## Quiet tags')[1]?.split('\n## ')[0] ?? ''
  const documented = [...section.matchAll(/^- `([^`]+)`/gm)].map((match) => match[1])
  const mismatched = [
    ...tags.filter((tag) => !documented.includes(tag)),
    ...documented.filter((tag) => !tags.includes(tag)),
  ]
  if (mismatched.length) {
    fail(`Quiet tags differ between the code and the add-book skill: ${mismatched.join(', ')}`,
      'make shared/book.ts and .claude/skills/add-book/SKILL.md list the same tags')
  } else pass('Quiet tags match the add-book skill')
  return tags
}

const isText = (value) => typeof value === 'string' && value.trim() !== ''

function isIsbn13(value) {
  if (typeof value !== 'string' || !/^97[89]\d{10}$/.test(value)) return false
  const sum = [...value].reduce((total, digit, i) => total + Number(digit) * (i % 2 ? 3 : 1), 0)
  return sum % 10 === 0
}

function isPrice(value) {
  if (typeof value?.amount !== 'number' || !(value.amount >= 0)) return false
  return typeof value.currency === 'string' && /^[A-Z]{3}$/.test(value.currency)
}

function problemsWith(book, tags) {
  const formats = ['paperback', 'hardback', 'ebook', 'audiobook']
  const problems = []
  for (const field of ['title', 'genre', 'blurb']) {
    if (!isText(book[field])) problems.push(`${field} is missing`)
  }
  if (!Array.isArray(book.author) || !book.author.length || !book.author.every(isText)) {
    problems.push('author must be a list of names')
  }
  if (book.isbn !== null && !isIsbn13(book.isbn)) problems.push('isbn must be null or a valid ISBN-13 without hyphens')
  if (book.format !== null && !formats.includes(book.format)) problems.push(`format must be null or one of ${formats.join(', ')}`)
  if (book.price !== null && !isPrice(book.price)) {
    problems.push('price must be null or like { "amount": 9.99, "currency": "USD" }')
  }
  if (!Array.isArray(book.quietTags) || book.quietTags.length < 1 || book.quietTags.length > 3) {
    problems.push('quietTags must list one to three tags')
  } else if (tags) {
    const unknown = book.quietTags.filter((tag) => !tags.includes(tag))
    if (unknown.length) problems.push(`unknown quiet tags: ${unknown.join(', ')}`)
  }
  return problems
}

function checkCatalogue(tags) {
  let books
  try {
    books = JSON.parse(read('data/books.json'))
  } catch (error) {
    return fail(`data/books.json could not be read: ${error.message}`, 'restore the file or correct its JSON')
  }
  if (!Array.isArray(books)) return fail('data/books.json is not a list', 'wrap the books in [ ]')

  let valid = true
  const seen = new Set()
  books.forEach((entry, index) => {
    const book = entry ?? {}
    const name = isText(book.title) ? book.title : `entry ${index + 1}`
    const problems = problemsWith(book, tags)
    const key = book.isbn ?? `${book.title}|${book.author}`
    if (seen.has(key)) problems.push('duplicate of an earlier entry')
    seen.add(key)
    if (problems.length) {
      valid = false
      fail(`${name}: ${problems.join('; ')}`, 'correct the entry in data/books.json')
    }
  })
  if (valid) pass(`Catalogue: ${books.length} books`)

  for (const field of ['isbn', 'format', 'price']) {
    const count = books.filter((book) => book?.[field] === null).length
    if (count) note(`${count} of ${books.length} books are waiting on the owner for: ${field}`)
  }
}

function checkMerch() {
  let items
  try {
    items = JSON.parse(read('data/merch.json'))
  } catch (error) {
    return fail(`data/merch.json could not be read: ${error.message}`, 'restore the file or correct its JSON')
  }
  if (!Array.isArray(items)) return fail('data/merch.json is not a list', 'wrap the items in [ ]')

  const list = read('shared/merch.ts').match(/merchKinds = \[([^\]]*)\]/)?.[1] ?? ''
  const kinds = [...list.matchAll(/'([^']+)'/g)].map((match) => match[1])
  if (!kinds.length) {
    return fail('No merchandise kinds found in shared/merch.ts', 'restore the merchKinds list, or update this script if it moved')
  }

  let valid = true
  const seen = new Set()
  items.forEach((entry, index) => {
    const item = entry ?? {}
    const problems = []
    if (typeof item.id !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(item.id)) {
      problems.push('id must be lower-case words joined by hyphens')
    } else if (['app', 'pile-heading'].includes(item.id)) problems.push('id is already used by the page')
    if (seen.has(item.id)) problems.push('id is used by an earlier item')
    seen.add(item.id)
    if (!isText(item.name)) problems.push('name is missing')
    if (!kinds.includes(item.kind)) problems.push(`kind must be one of ${kinds.join(', ')}`)
    if (item.description !== null && !isText(item.description)) problems.push('description must be null or text')
    if (item.contents !== undefined && !isText(item.contents)) problems.push('contents must be text, or left out')
    if (item.image !== undefined) {
      if (!isText(item.image?.file) || !isText(item.image?.alt)) {
        problems.push('image must have a file and an alt description, or be left out')
      } else if (!existsSync(path.join(root, 'public/merch', item.image.file))) {
        problems.push(`image public/merch/${item.image.file} does not exist`)
      }
    }
    if (item.price !== null && !isPrice(item.price)) {
      problems.push('price must be null or like { "amount": 9.99, "currency": "USD" }')
    }
    if (problems.length) {
      valid = false
      fail(`${isText(item.name) ? item.name : `item ${index + 1}`}: ${problems.join('; ')}`, 'correct the entry in data/merch.json')
    }
  })
  if (valid) pass(`Merchandise: ${items.length} items`)

  for (const field of ['description', 'price']) {
    const count = items.filter((item) => item?.[field] === null).length
    if (count) note(`${count} of ${items.length} merchandise items are waiting on the owner for: ${field}`)
  }
}

checkNode()
checkTypes()
checkCatalogue(readTags())
checkMerch()

console.log(failures ? `\n${failures} to fix.` : '\nReady.')
process.exitCode = failures ? 1 : 0

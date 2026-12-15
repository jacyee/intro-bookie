# intro-bookie

A book store for introverts.

Use that audience to settle open product and design choices: prefer the quiet, self-serve, low-pressure option. When a feature would require customers to talk to someone, be visible to others, or respond to a prompt, offer a way to complete it without that.

## Status

New project: the items below are undecided. Ask before choosing one, then replace its TODO with the decision and the reason for it.

- TODO: Format (online shop, physical store website, or both)
- Tech stack: Vue 3 and Vite for the page, Express for the server, TypeScript throughout (owner's choice of Node.js, TypeScript and Vue). TypeScript stays on 5.x because `vue-tsc` has not been tested here with 7.
- Book data: entered by hand in `data/books.json`, matching the `Book` type in `shared/book.ts`. Chosen as the simplest start; revisit if the catalogue outgrows one file.
- TODO: How payments and orders are handled

## Commands

- `npm install`, then `npm run build` and `npm start`: the built store at http://localhost:3000
- `npm run dev`: same address, with live reload (stop `npm start` first, or set `PORT`)
- `npm run typecheck`: the only automated check so far; there are no tests

## Conventions

- A `null` `isbn`, `format` or `price` in the catalogue means the owner still has to supply it. Ask for it; the page shows "Price to be confirmed" meanwhile.
- Quiet tags live in both `shared/book.ts` and the `add-book` skill. Change them together, and add a customer-facing label in `src/App.vue`.

# intro-bookie

A book store for introverts.

Use that audience to settle open product and design choices: prefer the quiet, self-serve, low-pressure option. When a feature would require customers to talk to someone, be visible to others, or respond to a prompt, offer a way to complete it without that.

## Status

New project: the items below are undecided. Ask before choosing one, then replace its TODO with the decision and the reason for it.

- TODO: Format (online shop, physical store website, or both)
- Tech stack: Vue 3 and Vite for the page, Express for the server, TypeScript throughout (owner's choice of Node.js, TypeScript and Vue). TypeScript stays on 5.x because `vue-tsc` has not been tested here with 7.
- Book data: entered by hand in `data/books.json`, matching the `Book` type in `shared/book.ts`. Chosen as the simplest start; revisit if the catalogue outgrows one file.
- Merchandise: cosy things, entered by hand in `data/merch.json`, matching `MerchItem` in `shared/merch.ts`. On its own page (owner's choice) and added to the same pile as books.
- Pages: two plain HTML entries, `index.html` and `merchandise.html`, with no router because two pages don't need one. Keep them at the project root: data requests are relative to the page.
- TODO: How payments and orders are handled

## Commands

- `npm install`, then `npm run build` and `npm start`: the built store at http://localhost:3000
- `npm run dev`: same address, with live reload (stop `npm start` first, or set `PORT`)
- `npm run typecheck`: types only; there are no tests yet
- `node .claude/skills/onboard/scripts/check-setup.mjs`: setup, types, catalogue and merchandise entries, and quiet tags. Run it after editing `data/books.json` or `data/merch.json`

## Deployment

Pushing to `main` publishes the site to GitHub Pages (`.github/workflows/deploy.yml`). Pages serves static files only, so anything that needs `server/index.ts` works locally but not on the public site. Payments or orders will need different hosting or an outside service.

## Conventions

- A `null` `isbn`, `format` or `price` in the catalogue means the owner still has to supply it. Ask for it; the page shows "No price yet" meanwhile.
- In `data/merch.json`, a `null` `description` or `price` means the same. Also ask for tea ingredients and allergens, and candle scent and safety details; they go in `contents`.
- A merchandise `id` is permanent: saved piles and links use it.
- Quiet tags live in both `shared/book.ts` and the `add-book` skill. Change them together, and add a customer-facing label in `src/App.vue`.

## Agent skills

### Issue tracker

Issues live in GitHub Issues for jacyee/intro-bookie, managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default triage labels, named after their roles: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root, created only when they're needed. See `docs/agents/domain.md`.

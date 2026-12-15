# How intro-bookie fits together

## From catalogue to shelf

1. `data/books.json` holds every book. It is the only data store.
2. `server/index.ts` reads that file on each request to `GET /api/books.json`, so edits appear on refresh without a restart. The same server delivers the page: live from source with `npm run dev`, or from `dist/` with `npm start`. The public site on GitHub Pages has no server: the build copies the catalogue to the same path, so book changes appear there after the next deploy.
3. `src/App.vue` fetches the books once on load, then does all mood filtering in the browser.
4. `shared/book.ts` defines the `Book` type and the quiet tags. The server does not validate books against it, so a malformed entry reaches the page. The onboarding setup check catches most such mistakes.

## Where to change things

| To change | Go to |
|---|---|
| Books | `data/books.json`, using the `add-book` skill |
| Page content, filtering, the pile | `src/App.vue` |
| Colours, spacing, light and dim themes | `src/style.css` (theme colours are variables at the top) |
| What gets remembered on the device | `src/stored.ts` and its uses in `src/App.vue` |
| Fields a book can have | `shared/book.ts`, then `src/App.vue` and the `add-book` skill |
| API or port | `server/index.ts` |

## Choices that look odd until explained

- **No accounts.** The pile and the light setting live in the visitor's `localStorage`, so browsing stays private. Clearing browser data clears the pile.
- **A book's key** is its ISBN, or title and author while the ISBN is `null`. Filling in an ISBN therefore drops that book from piles saved earlier.
- **Spine colour and height** come from a book's position in the catalogue. Append new books to the end to keep existing spines looking the same.
- **The server listens on `127.0.0.1`**, so other devices can't reach it. Opening it up is a deployment decision for the owner.
- **`npm start` serves the last build.** After changing anything in `src/` or `shared/`, run `npm run build` to see it there.

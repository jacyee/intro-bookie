# How intro-bookie fits together

## From catalogue to shelf

1. `data/books.json` holds every book, and `data/merch.json` all merchandise. They are the only data stores.
2. `server/index.ts` reads those files on each request to `GET /api/books.json` and `GET /api/merch.json`, so edits appear on refresh without a restart. The same server delivers the page: live from source with `npm run dev`, or from `dist/` with `npm start`. The public site on GitHub Pages has no server: the build copies both files to the same paths, so changes appear there after the next deploy.
3. There are three pages: `index.html` runs `src/App.vue` (books), `merchandise.html` runs `src/Merchandise.vue` and `review.html` runs `src/Review.vue` (cart review and checkout). Each fetches both files once on load through `src/catalogue.ts`, because the pile can hold either. `src/App.vue` does all mood filtering in the browser.
4. `shared/book.ts` defines the `Book` type and the quiet tags; `shared/merch.ts` defines merchandise. The server does not validate entries against them, so a malformed entry reaches the page. The onboarding setup check catches most such mistakes.

## Where to change things

| To change | Go to |
|---|---|
| Books | `data/books.json`, using the `add-book` skill |
| Merchandise | `data/merch.json` |
| Book page content and filtering | `src/App.vue` |
| Merchandise page content | `src/Merchandise.vue` |
| The pile | `src/pile.ts`, `src/PileList.vue` (the list) and `src/PileSection.vue` (below the shelf and merchandise) |
| Review and checkout | `src/Review.vue`, `src/checkout.ts` and `server/checkout.ts` |
| Navigation and the light switch | `src/SiteHeader.vue` |
| Colours, spacing, light and dim themes | `src/style.css` (theme colours are variables at the top) |
| What gets remembered on the device | `src/stored.ts` and its uses in `src/pile.ts` and `src/SiteHeader.vue` |
| Fields a book can have | `shared/book.ts`, then `src/App.vue` and the `add-book` skill |
| Fields or kinds merchandise can have | `shared/merch.ts`, then `src/Merchandise.vue` and the setup check |
| API or port | `server/index.ts` |

## Choices that look odd until explained

- **No accounts.** The pile and the light setting live in the visitor's `localStorage`, so browsing stays private. Clearing browser data clears the pile.
- **A book's key** is its ISBN, or title and author while the ISBN is `null`. Filling in an ISBN therefore drops that book from piles saved earlier.
- **Spine colour and height** come from a book's position in the catalogue. Append new books to the end to keep existing spines looking the same.
- **The server listens on `127.0.0.1`**, so other devices can't reach it. Opening it up is a deployment decision for the owner.
- **`npm start` serves the last build.** After changing anything in `src/` or `shared/`, run `npm run build` to see it there.

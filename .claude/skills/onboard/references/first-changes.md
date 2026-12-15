# First changes

Small, real tasks, easiest first. Check each against the current code before offering it, and remove it here once done.

| Task | Teaches | Done when |
|---|---|---|
| Reword a mood label | Vue template, live reload | The new label shows, and the mood buttons still fit on one row at 1280px wide |
| Add a book with the `add-book` skill | Catalogue format, store voice | The setup check passes and the book is on the shelf |
| Show the number of books in the current mood | Computed values | The count follows the filter and is announced to screen readers |
| Give each book its own link, such as `/#piranesi` | State and the browser URL | Opening the link selects the book, and Back works |
| Have the server reject malformed catalogue entries | Server code, shared types | A bad entry gives a clear server error naming the book |

Payments and ordering are waiting on an owner decision (see Status in `CLAUDE.md`), so they are not first changes.

Before calling any change finished, run `npm run build` and look at the page in both light settings and at phone width.

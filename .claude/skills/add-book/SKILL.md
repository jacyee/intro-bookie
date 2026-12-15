---
name: add-book
description: Add a book to the intro-bookie catalogue with complete, consistent details. Use when the user wants to add, list or stock one or more books.
---

# Add a book

## Steps

1. **Find the catalogue.** Look for where the project stores its books and follow the existing format; it takes precedence over the field names below. If there is no catalogue yet, ask the user where books should live, offering `data/books.json` (an array of book objects) as the simple default. Done when you know the exact file or table to write to.
2. **Check for a duplicate** by ISBN, then by title and author. If the book is already there, show the entry and ask whether to update it or add a separate edition.
3. **Collect the details** in the table below. Look up bibliographic facts if you can, and ask for everything still missing in a single message. Done when every required field has a value from the user or a source you can cite.
4. **Write the blurb** with the `write-blurb` skill, unless the user supplied one.
5. **Save the entry**, leaving other entries unchanged. Done when the catalogue still parses and the new entry reads back correctly.
6. **Report** the saved entry, where each looked-up fact came from, and any optional fields left empty.

For several books, run steps 2 to 5 for each, and collect all the questions into one message.

## Details

| Field | Required | Notes |
|---|---|---|
| `title` | Yes | As printed on the cover |
| `author` | Yes | List of names, in cover order |
| `isbn` | Yes | ISBN-13, stored as text without hyphens; must match the edition being sold |
| `format` | Yes | `paperback`, `hardback`, `ebook` or `audiobook` |
| `genre` | Yes | Reuse an existing genre where one fits |
| `price` | Yes | Always from the user, including the currency |
| `blurb` | Yes | From step 4 |
| `contentNote` | No | Heavy themes, from step 4 |
| `quietTags` | Yes | One to three, from the list below |
| `pages` | No | For this edition |

## Quiet tags

Tags describe the reading experience, so customers can browse by mood without asking anyone.

- `one-sitting`: short enough for a single evening
- `slow-and-gentle`: low stakes, unhurried
- `deep-dive`: rewards long, focused reading
- `small-cast`: few characters to keep track of
- `solitude`: being alone is central to the book
- `comfort-read`: warm, with a reassuring ending

Use these exact tags. If none fits, suggest a new one to the user and add it here once they agree.

## Rules

- **Ask instead of guessing** an ISBN or price. A wrong ISBN sells the wrong book, and a wrong price costs the store money.

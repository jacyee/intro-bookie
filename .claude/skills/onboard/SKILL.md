---
name: onboard
description: Onboard someone to the intro-bookie codebase. Use when a newcomer wants the project explained, needs help getting it running for the first time, or wants a written onboarding guide.
---

# Onboard to intro-bookie

## Steps

1. **Check the setup.** From the project root, run `node .claude/skills/onboard/scripts/check-setup.mjs`. Work through each `FAIL` using the fix it prints, then run it again. `NOTE` lines are details the store owner still has to supply; mention them and move on. Done when it exits with no `FAIL`.
2. **Get the store open.** Run `npm run dev` in the background and give the newcomer the address it prints. If the port is taken, the store may already be running there; check before choosing another with `PORT=3001 npm run dev`. Done when `/api/books.json` at that address returns the catalogue.
3. **Give the tour.** Read [references/architecture.md](references/architecture.md), then open the source files it names, so the tour matches the code as it is today. Explain in plain language: what the store is for, how a book travels from the catalogue to the shelf, and where to make common changes. Match the depth to the newcomer's experience; ask if it isn't clear.
4. **Offer a first change** from [references/first-changes.md](references/first-changes.md), suited to their experience. Done when they have picked one or declined.

If they want a written guide, fill in [assets/onboarding-guide.md](assets/onboarding-guide.md) and save it where they ask, with `docs/onboarding.md` as the default.

If the code and a reference file disagree, trust the code and correct the reference.

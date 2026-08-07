# Three Thirteen — Score Recorder

A score recorder for the card game **Three Thirteen**. It runs entirely in the
browser: no server, no accounts, no network after the page loads.

**Play it:** https://cjmcgin.github.io/three-thirteen-app/

On an iPhone or iPad, use *Share → Add to Home Screen* and it behaves like an
app.

## What it does

Humans play with real cards at the table; this records what happened. Eleven
rounds, numbered by how many cards are dealt (3 through 13). Each round it
records every player's penalty points and marks who went out first. Low total
wins.

- Any number of players, minimum two
- Per-game Ace ruleset (1, 10, or 15 points; Aces high-or-low or low-only)
- Automatic short handles for the grid, with collisions numbered alphabetically
- Saved games kept in this browser's `localStorage`, one per game

Games are stored **per device**. Two people running this app keep entirely
separate histories — which is the point: it is meant for two households playing
independently.

## Files

| File | Purpose |
|---|---|
| `index.html` | the app — UI and driver |
| `three-thirteen.js` | the scoring engine (rules, scoring, name derivation) |
| `saved-games.js` | `localStorage` persistence |
| `test-three-thirteen.js` | the test suite (44 tests) |
| `test-three-thirteen.html` | test runner — open it to run them |

No build step, no package manager, no dependencies. Open `index.html` and it
works, including straight from the filesystem.

## A note on provenance

This is a **port**, not the original. The reference implementation is a Python
program kept in a separate private repository, and its test suite is the
functional specification. Rules change in Python first, are proved there, and
are only then ported here and proved again by `test-three-thirteen.js`.

The two engines are kept honest against each other: all 44 tests are ported
one-for-one, and both engines have been run over the same real saved games with
byte-identical output.

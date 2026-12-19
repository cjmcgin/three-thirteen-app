# Three Thirteen — Score Recorder

A score recorder for the card game **Three Thirteen**. It runs entirely in the
browser: no server, no accounts, and no network after the first opening.

**Play it:** https://cjmcgin.github.io/three-thirteen-app/

On an iPhone or iPad, open it in Safari and use *Share → View More → Add to
Home Screen*. (On iOS 27, *Share* is in the page menu at the left of the address
bar.) Then open the icon once with a signal and wait for "ready offline" at the
bottom of the page. From then on it opens and records with no connection.

## What it does

Humans play with real cards at the table; this records what happened. Eleven
rounds, numbered by how many cards are dealt (3 through 13). Each round it
records every player's penalty points and marks who went out first. Low total
wins.

- Any number of players, minimum two
- Per-game Ace ruleset (1, 10, or 15 points; Aces high-or-low or low-only)
- Automatic short handles for the grid, with collisions numbered alphabetically
- Saved games kept in this browser's `localStorage`, one per game
- The game in progress is stored after every round, and comes back after the app
  is closed
- New versions arrive by themselves: fetched at one opening, used at the next

Games are stored **per device**. Two people running this app keep entirely
separate histories — which is the point: it is meant for two households playing
independently.

## Files

| File | Purpose |
|---|---|
| `index.html` | the app — UI and driver |
| `three-thirteen.js` | the scoring engine (rules, scoring, name derivation) |
| `saved-games.js` | `localStorage` persistence |
| `sw.js` | the service worker: keeps the phone's own copy of the app, and lists its files |
| `sw-backout.js` | not loaded by the app; the way back to a version without `sw.js` |
| `test-three-thirteen.js` | the test suite (58 tests) |
| `test-three-thirteen.html` | test runner — open it to run them |
| `test-app.mjs` | tests of the page itself, in a hidden Chrome: `node test-app.mjs` (30 tests) |

No build step, no package manager, no dependencies. Open `index.html` and it
works, including straight from the filesystem (there without the offline copy,
which needs a web address).

## A note on provenance

This is a **port**, not the original. The reference implementation is a Python
program kept in a separate private repository, and its test suite is the
functional specification. Rules change in Python first, are proved there, and
are only then ported here and proved again by `test-three-thirteen.js`.

The two engines are kept honest against each other: the 51 tests of the Python
suite are ported one-for-one (the other 7 cover storage in the browser), and both engines have been run over the same real saved games with
byte-identical output.

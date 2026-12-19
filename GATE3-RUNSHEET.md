# Run Sheet: Three Thirteen offline version, Gate 3

**For the reviewed build of December 19, 2026** (branch `offline-version`). About ten minutes, on your iPhone, with the Mac nowhere in it. It runs on a **staged copy** at its own address, from its own icon, so your real icon and its saved games are not touched and nothing on the live site changes.

Use invented names, as below. The page is public; what you type stays on the phone.

Work from the top. **If a step doesn't show what it says, stop there** and tell Claude the step's number and what you saw.

## Part A: get the staged copy (with a signal)

| ✓ | # | Do this | You should see |
|---|---|---|---|
| ☐ | A1 | In Safari on the iPhone, open `https://cjmcgin.github.io/three-thirteen-trial/gate3/` | The Score Recorder with the New game card. At the very bottom, "build" with the day Claude published the copy and, within a few seconds, "· ready offline". Don't start a game in this tab. |
| ☐ | A2 | Page menu at the left of the address bar, Share, View More, Add to Home Screen. Name it **313 Test** and tap Add. | A second icon, "313 Test", beside your real one. |
| ☐ | A3 | Open **313 Test**. Tap "Saved games". | "· ready offline" at the bottom, and "No saved games yet." That shows the test icon keeps its own storage. If it lists your real games instead, tell Claude afterward and go on: they are only read. |
| ☐ | A4 | Swipe the app away. Turn on Airplane Mode, and check that Wi-Fi is off. | The airplane in the status bar. |

## Part B: with no connection

| ✓ | # | Do this | You should see |
|---|---|---|---|
| ☐ | B1 | Open **313 Test**. | It opens as before, with "· ready offline". |
| ☐ | B2 | In the names box type three names, one a line: `Ann Able`, `Bob Baker`, `Cal Cole`. Tap **Start game**, then tap **Record round** right away. | "Record round — next: 3 cards". "Who went out first?" reads "Pick a player", and there are no score boxes. After the tap, in red: "Pick who went out first, for 3 cards." |
| ☐ | B3 | Pick **Bob**. Type 12 for Cal and 7 for Ann. | Two boxes, Cal first and then Ann: the seating order after Bob. |
| ☐ | B4 | Change "Who went out first?" to **Cal**, then back to **Bob**. | With Cal picked: Ann's box still holds 7, and Bob's is empty. Back on Bob: Cal 12 and Ann 7 again. |
| ☐ | B5 | Tap **Record round** twice, quickly. | "Recorded 3 cards: Ann 7, Bob 0*, Cal 12. Next: 4 cards." and, from the second tap, "Pick who went out first, for 4 cards." in red. The page did not zoom. The scoresheet shows 7, 0* and 12 under 3. |
| ☐ | B6 | Force-quit: swipe up for the app switcher and swipe 313 Test away. Open it again. | The game is back: the 3-card round is on the scoresheet, and the heading reads "next: 4 cards". |
| ☐ | B7 | Pick **Cal**. Type 5 for Ann and leave Bob's box empty. Tap **Record round**, and answer **Cancel**. | The question "No score for Bob. Record 0?". After Cancel nothing is recorded: the heading still reads "next: 4 cards". |
| ☐ | B8 | Type 9 for Bob and tap **Record round**. | "Recorded 4 cards: Ann 5, Bob 9, Cal 0*. Next: 5 cards." |
| ☐ | B9 | Under "Cards dealt" choose **3 cards (entered)**. Tap Cal's box and type 20. Tap **Record round**. | The round opens as it was recorded: Bob out first, Cal 12, Ann 7. Cal's box empties when tapped and shows a gray 12. Afterward: "Recorded 3 cards: Ann 7, Bob 0*, Cal 20. Next: 5 cards." It is 20, not 1220. |
| ☐ | B10 | Enter the nine rounds from 5 cards to 13 cards: each time pick anyone, type any scores, tap **Record round**. | A "Recorded …" line each time. After the last: "… All rounds are in.", and under the scoresheet "Game complete — saved as tt_", today's date and a letter. |
| ☐ | B11 | Scroll to the very bottom and tap the heading "Saved games". Then **View** on the one game listed. That is the heading, not the **Save game** button under the scoresheet. | One saved game, with AA, BB, CC. Its scoresheet matches the one on the screen, totals included. |
| ☐ | B12 | Force-quit again and open **313 Test**. | The finished game is back with all eleven rounds, the heading reads "all rounds entered", and "Saved games" still lists one game. |
| ☐ | B13 | Turn Airplane Mode off. | |

## B12 again: after the stop of December 19, 2026

The first run stopped at B12 with three saved games, `tt_261219a.json`, `b` and `c`, where one was expected. Replayed on the Mac, reopening the app made none of them, and two taps on the **Save game** button made exactly those three. This short run checks that on the phone, in the same **313 Test** icon.

| ✓ | # | Do this | You should see |
|---|---|---|---|
| ☐ | R1 | Airplane Mode on, Wi-Fi off. Open **313 Test**, scroll to the very bottom and tap the heading "Saved games". | The three games, a, b and c. |
| ☐ | R2 | Tap **Delete** beside `tt_261219b.json` and answer OK. Do the same for `tt_261219c.json`. | One game is left, `tt_261219a.json`. |
| ☐ | R3 | Force-quit 313 Test, open it, and tap the heading "Saved games". Then do all of that once more. | Both times the heading at the top reads "all rounds entered", and "Saved games" lists one game. |
| ☐ | R4 | Turn Airplane Mode off. | |

R3 showed one game both times on December 19, 2026.

## Part B2: the fixed Save game button

Chris chose to have the button fixed before go-live. The staged copy now holds the fixed build, and **313 Test** fetches it by itself. This run shows the new build arriving over the finished game, and the button.

| ✓ | # | Do this | You should see |
|---|---|---|---|
| ☐ | S1 | Airplane Mode off, with a signal. Open **313 Test** and wait about ten seconds. Then force-quit it and open it again. | At the very bottom, "build Dec 19, 2026," with the new time Claude gives you. The game is still there, and the heading reads "all rounds entered". If the time is still the old one, force-quit and open once more. |
| ☐ | S2 | Tap the **Save game** button under the scoresheet. Tap it once more. | Beside it, both times: "Already saved as tt_261219a.json". |
| ☐ | S3 | Scroll to the very bottom and tap the heading "Saved games". | One game, `tt_261219a.json`. |
| ☐ | S4 | Airplane Mode on, Wi-Fi off. Force-quit 313 Test and open it. Tap the heading "Saved games". | It opens, with "· ready offline" at the bottom and "all rounds entered" at the top, and still one game. |
| ☐ | S5 | Turn Airplane Mode off. | |

## When you have finished Part B

- **"Passed"**: every step showed what it says (after the stop of December 19: S1 to S5 above). Claude then publishes the same files to the live address, checks that the address serves them, and asks you for Part C.
- **"Stopped at B6"** (or S2, or whichever step): say what you saw. Nothing goes live.

## Part C: after Claude says the live address is ready (with a signal)

| ✓ | # | Do this | You should see |
|---|---|---|---|
| ☐ | C1 | Open your real **Three Thirteen** icon. Tap "Saved games". | At the very bottom, "build" with the day it went live and, within a few seconds, "· ready offline". Your saved games are listed as before. If the build date is an old one and "ready offline" doesn't come, swipe the app away and open it once more. |
| ☐ | C2 | Swipe it away. Airplane Mode on, Wi-Fi off. Open the real icon again. | It opens, with your saved games. Then turn Airplane Mode off. |
| ☐ | C3 | Delete the **313 Test** icon: touch and hold it, Remove App, Delete. | Only your real icon is left. Its games are not affected. |

- **"Live passed"**: Claude takes the staged copy down, copies the files to the private repository, and writes the Gate 3 entry in the notes.
- **"Stopped at C1"** (or C2): say what you saw. Claude backs the live site out to the version before, which keeps every saved game.

# Three Thirteen app: project CLAUDE.md

The browser score recorder for the card game Three Thirteen. Plain JavaScript, no build step, no dependencies. `README.md` says what the app does.

**This repository is public, and its `main` branch is the live site** (GitHub Pages). Keep family names, notes and anything private out of every file here, this one included.

## Where things stand (December 19, 2026)

The effort in progress is the **offline version**, run under the Project Kickoff Procedure (`~/projects/kickoff/Project_Kickoff_Procedure.md`). Built by Opus 5.5 at xhigh, vetted cold by Fable 5.2 at xhigh.

- **Gate 1 (Frame) is passed.** Chris said "Go, all defaults" on December 19, 2026, with the button in the session, so the answer has no stamp. The frame is in `3-13 offline version notes.docx`, under the prompt stamped 2026-12-19 05:06:27.
- **The trial ran** on December 19, 2026, version 2 from 5:47 AM, at https://cjmcgin.github.io/three-thirteen-trial/offline/ (turned off after Gate 3; source in `~/projects/three-thirteen-trial/offline/`). It passed in a desktop Chrome, published copy included, with the network cut off, and from a Home Screen icon in the iPhone simulator (iOS 27.3), with its server stopped.
- **The trial passed on Chris's iPhone** (December 19, 2026, Safari 27.3): two openings in airplane mode with Wi-Fi off, two force-quits, no recorded round lost. Version 2 arrived at the second opening (told by voice).
- **Gate 2 (Design) is passed.** Chris said "Go, all defaults" on December 19, 2026, in the session. The design is `SPEC.md`. The entry is in the same notes document, as follow-up 1 to the prompt above.
- **The app is built** on the local branch `offline-version`, which go-live pushes as `main`. 58 unit tests and 39 page tests pass. What was tried in the iPhone simulator is in `SPEC.md`, Section 6; that was before the review's fixes.
- **The cold review is done** (Fable 5.2 at xhigh, December 19, 2026, in a session that did not build this). It broke each rule on purpose, 25 breaks, and the tests caught every one. It fixed four faults and one unsteady test, each with a test that failed first. `SPEC.md`, Section 7, lists them, with what was left and what was not checked. Nothing was published.
- **Gate 3 (Go-live) is passed.** The offline version is live since December 19, 2026, 7:57 AM, at commit `ee32ff7`. Chris typed "Go, all defaults" in the review session and gave the later answers by voice ("Let's fix the button", "Passed", "live passed"), so none has a stamp. The decisions are listed below, under "The eight decisions (Gate 3)", with two added during the run.
- **How the gate ran.** A staged copy on the trial page, from a second icon. Parts A and B of `GATE3-RUNSHEET.md` in airplane mode, where the run stopped at B12 with three copies of one game: two taps on the **Save game** button, which sat just above the heading "Saved games". The recheck passed, Chris chose to fix the button first (`SPEC.md`, rule 1.2.6), the fixed build passed Part B2, and Part C passed on his real icon, also in airplane mode. `SPEC.md`, Section 8, has the record.
- **"Done" is met on his iPhone.** Points 1 to 3 by Part B on the staged copy, with the real icon opened in airplane mode in Part C. Point 4 by the tests.
- **After the gate:** the staged copy is removed, and the trial repository's pages are turned off at Chris's word, so all its addresses answer 404. The source of the two trials is kept in `~/projects/three-thirteen-trial`. The private repository's `docs/` holds the live files (its commit `2ca2de2`, pushed), and both test sets pass there. The Gate 3 entry is in the notes, as follow-up 2 to the prompt above.
- **The closing documents went up** on December 19, 2026, 8:11 AM, as commit `58a8f22`, on Chris's yes. Every push of `main` publishes again and changes the build time on every phone, so each one waits for his yes.
- **The icon's name is "3-13"** (Chris, by voice, December 19, 2026). It is the name an iPhone proposes at Add to Home Screen, in place of "Three Thirteen", and it is one line of `index.html`. The picture is unchanged. An icon already on a phone keeps the name it was given. Seen in the iPhone simulator (iOS 27.3). It is the commit after `58a8f22`, pushed only on his yes.
- **Next is Gate 4 (Acceptance):** the first live runs are checked, and Chris accepts and picks from the backlog after a week's soak, to about December 26, 2026.
- **Voice score entry is shelved** (decision 2). Its branch `voice-entry` and its findings are kept; see the end of this file.
- **The two glitches Chris sees** (told by voice, December 19, 2026): a round sometimes won't enter, and sometimes the scores shown are not the ones he typed. He does not recall the wrong ones being zeros, and it has not happened recently. The cause is not settled; the candidates are under "What was found in the code".
- **How he enters a round** (also by voice that day): he picks who went out first, then goes around the table in seating order as each player finishes the hand. Picking who went out is fundamental, so the design starts from it.

## The goal and what "done" means

The score recorder runs entirely on the phone, with no connection needed, so that Chris can share it with family and friends, each using it independently. A round that is entered is always recorded.

1. On his iPhone, from the Home Screen icon, in airplane mode, the app opens and a full eleven-round game is recorded and saved.
2. A force-quit in the middle of a game loses no recorded round.
3. Scores typed before picking who went out first are kept.
4. The 51 existing tests pass, with new ones for the stored game.

Point 3 was written before Gate 2. Since decision D3 no box shows until someone is picked, so its check is now that typed scores survive a change of who went out first (`SPEC.md`, 1.3, rule 3).

## Constraints

- Browser only: no server, no fee.
- Saved games are unchanged, in their keys and in their JSON.
- No family names in this repository or on the trial page.
- Pushing `main` publishes it. Every change to the live site is Chris's call.
- Ask Chris first: rule changes, anything live, anything sent to others, money.
- Not now: voice entry, syncing or sharing games between phones, an export or backup button, a native app.

## The six decisions (Gate 1)

1. **An offline web app at the same address.** Not a native app: Apple's program is $99 a year, and an app signed with a free account expires after 7 days.
2. **Voice entry is shelved.** Its notes, findings and branch are kept.
3. **Updates:** the phone's copy opens at once. With a signal, the app fetches the new version in the background and uses it at the next opening.
4. **The game in progress** is stored on the phone after every round, under its own key, and restored on opening.
5. **The round that won't enter:** typed scores survive a change of who went out, a message confirms each recorded round, and the app asks before recording a round whose boxes are all empty.
6. **The trial** runs on the public trial page, with no names.

## The eight decisions (Gate 3)

1. **The new version is reached first as a staged copy** on the public trial page, from its own icon. Not by going live first.
2. **It goes live on Chris's word "Passed"** after Part B of the run sheet, with no second ask. The live address is then compared with the files before he opens his real icon.
3. **If Part C fails on his real icon,** the live site is backed out at once (`SPEC.md`, Section 3), and he is told afterward.
4. **After "Live passed,"** the staged copy is taken down, and the same files go to `docs/` in the private repository, committed and pushed.
5. **The Gate 3 entry** goes into the notes once, when the gate closes. Chris allowed the script to save, close and reopen the document in Word for that entry.
6. **The review's five leftovers** wait in the backlog for a week of use.
7. **"Done" point 3** is proved by steps B3 and B4 of the run sheet.
8. **The first names in the engine's comments and tests** stay as they are.

Added during the run, after it stopped at B12:

9. **The Save game button is fixed before go-live** (Chris, by voice, December 19, 2026). The staged copy is replaced with the fixed build, and he reruns a short part of the sheet.
10. **The trial pages are taken down as well** (Chris, by voice, with "live passed"). The trial repository and its source stay.

## What was found in the code (December 19, 2026)

This is the version before the offline one, which is still the live one. The new version fixes every fault listed here.

- **Recording a round never uses the network.** Only opening the page does.
- **`$("winner").onchange` and `$("round").onchange` rebuild the score boxes,** so scores typed before that are erased, and Record round then saves zeros. Reproduced in a desktop browser; not confirmed on the iPhone.
- **A second tap on Record round** records the next round as all zeros. Reproduced the same way, and in iPhone Safari (simulator), where it also zooms the page and leaves the score boxes off the right edge.
- **Reopening an entered round picks the wrong player as out first.** "Who went out first" shows the first player, not the one on record. Correcting one score there and tapping Record round moves the 0* to the first player, whose own score becomes 0, and gives the real one 0 as well. Reproduced: AA 7, BB 0*, CC 12, DD 30 became AA 0*, BB 0, CC 20, DD 30 when only CC was corrected. The likeliest cause of wrong scores so far. Confirmed in iPhone Safari (simulator).
- **In a reopened round, typed digits are added to the old score:** 12 and then 5 became 512 in a desktop browser, and 7 and then 5 became 75 in iPhone Safari (simulator).
- **An empty box is saved as 0 without a word.** In the simulator, a 12 sent by the test tool right after a tap never reached its box, and the round was saved with that player at 0. The same steps with the on-screen keys worked (one try), so the lost 12 is put down to the tool. Later seen on a bare test page too: Safari can drop a key that comes about 0.1 s after a change of box, and took every key at about 0.7 s. The silence is the app's; the new version asks (`SPEC.md`, 1.3, rule 5).
- **A fix made after the eleventh round never reaches the saved game.** The game is saved by itself once, at the eleventh round. A 5 then fixed to 40 showed 40 on the screen and 5 in the saved game (desktop browser). Another way to see scores that are not the ones entered.
- **After a fix under "Change a score," the player goes back to the first in the list,** so a second fix can land on the wrong player.
- **The erased scores (above) need an order he does not normally use,** scores first and then the winner.
- **His normal order is sound.** 300 random games of 2 to 8 players, 3,300 rounds with 1,439 corrections, gave no wrong score, and the boxes always followed the seating order (desktop browser).
- **The game in progress is held only in memory,** so it is gone when the iPhone unloads the app.
- **A nickname in straight quotes stops a whole game.** A name whose first or last word begins with a straight quote mark cuts that player's handle short on the page, and no round of that game can be entered ("Missing scores for non-winners", at the top of the page). Found at the cold review, in a desktop browser. An iPhone types curly quotes by default, and those do no harm, so this is an unlikely cause of the round that won't enter.
- **The live app and the trial page share one web origin,** so in a Safari tab they share `localStorage`. The offline trial therefore stores only when opened from its own icon, and only under the key `trial-offline`, which the app never reads.
- **The app's Browser pane refuses service workers on outside sites.** They work there on localhost. Check a published copy in a real browser.
- **A refresh must use `cache: "reload"`.** With `"no-cache"`, two versions with the same timestamp brought back a page that had been refused.

## Files and tests

- **The private repository** `~/projects/three-thirteen` holds the Python reference engine and, in `docs/`, a copy of this app that is kept identical. At go-live the same files go to both.
- **Rules change in Python first,** are proved there, and are then ported here.
- **The tests:** open `test-three-thirteen.html`, or run this in the folder:

```
cat three-thirteen.js saved-games.js test-three-thirteen.js <(echo 'const r = runTests(); console.log(r.passed, "passed", r.failed, "failed")') | node
```

- **The page tests:** `node test-app.mjs`. They run the page in a hidden Chrome with its own server and profile. `node test-app.mjs <folder>` runs them on another copy of the app.
- **The counts:** 58 unit tests (51 shared with the Python suite, 7 for storage in the browser) and 39 page tests.
- **A page test that changes the server's files** does it with `publish()`, which first waits for the last opening to stop fetching. Setting `changed` directly made one test fail now and then.
- **Are the tests any good?** Break a rule in a scratch copy and run `node test-app.mjs <that folder>`: a test should fail. The cold review did this 34 times.
- **Trying a change on localhost:** the page now keeps its own copy there as well, so a change shows at the second load.
- **Simple test servers mislead about updates.** Python's `http.server` goes by the file's time alone, and answers "not changed" when the new file is older than the copy the phone holds. Touch the files first. GitHub Pages also sends an ETag.
- **The notes documents** `3-13 offline version notes.docx` and `3-13 voice score entry notes.docx`, and their `.backups/`, are in this folder and excluded from version control, in `.gitignore` and in `.git/info/exclude`. Append to them only through the append-to-docs skill.

## Backlog (ideas, not approved)

- **In the middle of a game, "Save game" still saves one more copy at every tap,** and a game saved in the middle and then finished is in the list twice. One entry for one game would close it. For a finished game this was fixed at Gate 3.
- **New game in the middle of a game** discards that game without asking, as it always has.
- **A second tab that is behind** writes its older game over the newer one (`SPEC.md`, failure table). The icon opens once, so it needs a Safari tab opened twice. A check when a tab comes back to the front would close it.
- **Scores typed but not yet recorded** are lost when the iPhone unloads the app. The half-typed round could be stored too.
- **Cancel on the empty-box question** leaves no message beside the button.
- **"Fix a round" before any round is entered** reads "undefined" and "NaN".

# Shelved: voice score entry (December 18 and 19, 2026)

Shelved at Gate 1 of the offline version. Scores come in one player at a time as each goes out, so saying a whole round at once does not fit the game, and the iOS 27 bug makes the microphone unreliable. What follows is kept for the day it is taken up again. Run 4 was never run.

## Voice: Where things stand (December 18, 2026)

**Voice score entry** was run under the Project Kickoff Procedure (`~/projects/kickoff/Project_Kickoff_Procedure.md`). Built by Opus 5.5 at xhigh, vetted cold by Fable 5.2 at xhigh.

- **Gate 1 (Frame) is passed.** Chris said "Go, all defaults" on December 18, 2026, with the button in the session, so the answer has no stamp. The frame is in the notes document, under the prompt stamped 2026-12-18 16:12:52.
- **The trial page ran** from December 18, 2026 at https://cjmcgin.github.io/three-thirteen-trial/ (source in `~/projects/three-thirteen-trial`). It was turned off on December 19, 2026, with the rest of that repository's pages. Run 4 needs the pages turned on again in the repository's settings on GitHub.
- **Runs 1 and 3 are done** (12/18; Safari 27.3; Run 1 in a browser tab, Run 3 from the Home Screen icon). Run 2 was replaced by Run 4. The findings are below, under "What the trial showed".
- **Next is Run 4, the last one.** It tries up to three ways to keep the microphone working, moves to the next way by itself when a reading is deaf, forces a real pause between players, and has one reading after the phone is locked.
- **If none of the three ways works,** the keyboard's microphone becomes the main way in, and the button waits for Apple's fix. That would change decision 1, so it goes to Chris at Gate 2.
- **Then Gate 2 (Design).**
- **Raw results hold family names.** They are in `trial_results/`, excluded from version control. Tests made from them use invented names.
- **No voice code exists yet.** The work is on the local branch `voice-entry`, not pushed.

## Voice: The goal and what "done" means

On the Record round screen, one tap on a microphone button lets Chris say each player's score. The app fills in the boxes, and he checks them before the round is recorded.

1. It works on his iPhone from the Home Screen icon.
2. It works for all eleven rounds of a game without restarting the app, by the button or the fallback.
3. Spoken names, nicknames, numbers and number words reach the right player.
4. A misheard score is shown for correction and never recorded silently.
5. The 51 existing tests pass, with new ones for the parsing.

## Voice: Constraints

- Browser only: no server, no paid speech service.
- Saved games are unchanged, in their keys and in their JSON.
- Nothing on the live site changes before Gate 3. Pushing `main` publishes it.
- Ask Chris first: rule changes, anything live, anything sent to others, money.
- Not now: always-listening, voice for who went out first, entering scores on a call with Claude.

## Voice: The six decisions (Gate 1)

1. **Two ways in, one parser.** A microphone button that uses Safari's speech recognition, and the iPhone keyboard's own microphone key as the fallback. Both produce a line of text, and the same code turns it into scores.
2. **The trial page** is its own public repository, `three-thirteen-trial` (local copy `~/projects/three-thirteen-trial`). It holds no names and saves nothing. Its page is turned off after Gate 3.
3. **Nicknames:** the app asks once who a nickname is, and remembers it on the phone under its own storage key, apart from the saved games.
4. **A player it did not hear:** the box stays empty and marked, and Record round waits until it is filled. In a round that is typed, an empty box still counts as 0.
5. **The confirmation** is the existing Record round button. No extra panel.
6. **"Done means"** reads as above: 51 tests, not 44, and all eleven rounds.

Assumed, and not objected to: no change to the scoring engine or to the Python, because listening is input and not a rule of the game; who went out first is picked from the list, as now; American English only.

## Voice: Facts already checked (December 18, 2026)

- **Speech recognition from a Home Screen icon** did not work for years (WebKit bug 225298). Developers report it working from iOS 26.6.
- **iOS 27 has a regression** (WebKit bugs 326069 and 321436, reported on 27.0 through 27.3 Beta 1). The first session works. Later ones fire `start` and `audiostart` and then hear nothing. A reload does not clear it. Quitting the app does, and waiting a minute or so sometimes does. The keyboard's microphone keeps working.
- **The fix** entered WebKit's source on December 14, 2026. Safari 27.3 came out that day, and its notes do not list the fix.
- **A reported workaround** (bug 321436, comment 8): a short `speechSynthesis` phrase before each session, `continuous = false`, and never calling `stop()` or `abort()`. The trial's Run 2 tests it.
- **Names cannot be supplied in advance** to Safari's recognizer. It does return alternatives (`maxAlternatives`).
- **Audio:** WebKit asks for recognition on the device wherever the device supports it. Otherwise the audio goes to Apple.
- **Today an empty score box is recorded as 0** (`$("record").onclick` in `index.html`). Decision 4 is about this line.
- **The live app and the trial page share one web origin,** `cjmcgin.github.io`, so in a Safari tab they share `localStorage`. The trial page must therefore never write to it.

## Voice: What the trial showed (December 18, 2026)

**Speech recognition does run from the Home Screen icon.** The icon is not the problem; the iOS 27 bug is, in a tab and from the icon alike.

**When a session is deaf,** over the 22 sessions that followed another one:

| What came before | Heard |
|---|---|
| A session that heard something, whatever the wait (7 to 122 s) | 0 of 8 |
| A deaf session that was stopped, then 10 s of quiet or more | 7 of 7 |
| A deaf session that was stopped, then less quiet | 1 of 7 |

- **An earlier reading of Run 1 was wrong.** It said the wait made no difference. It makes none after a heard session, but after a stopped one it is what matters.
- **Run 3's fix failed for that reason:** it cleared the microphone at the next tap and listened at once, with no quiet between. An immediate second try failed too, 4 times of 5.
- **The fix in Run 4:** clear straight after a reading, then leave it quiet. In a game the next round is minutes away. Not yet shown to work on the phone.
- **A likely cause, inferred and not confirmed:** after a session ends by itself, Safari keeps the microphone open (WebKit bug 331689), and a stopped one lets go of it after some seconds.

**What it writes down:**

- **Numbers by the button:** 27 of 27 right, fifteen and fifty included. They come back as digits or as words, mixed in one line. "Nothing" comes back as a word.
- **Numbers by the keyboard's microphone:** 8 of 9. "Two" came back once as "do". Flag a word that is not a number; do not guess.
- **Names:** a nickname came back right every time. One name mostly comes back in a shorter spelling that sounds alike, and one came back once as a different word. With every other player matched, the leftover word can only be the leftover player: fill that box and mark it for checking.
- **It also hears talk at the table.** One session returned a whole sentence that was no score. The parser must fill nothing from such a line.
- **The alternatives help with names** and also hold traps: "to" for "two", "sick" for "six".
- **The keyboard** adds commas, also between a name and its score, and once a question mark.
- **It takes about 5 seconds** from the first word heard to the final text, for three players.
- **Not shown yet:** a real pause between players, and a locked phone. In Run 3 the log shows no sign that the phone was locked.

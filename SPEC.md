# Three Thirteen, offline version: functional spec

**Approved at Gate 2 on December 19, 2026, with every default.** Built the same day, and reviewed cold the same day (Section 7). A rule marked with a decision number (D2 to D5) is one that Chris settled there. "Today" in the text means the version before this one.

## 1. Rules

### 1.1 The phone's own copy

1. The phone stores a copy of every file the app needs: the page, `three-thirteen.js`, `saved-games.js` and the icon. A new file, `sw.js`, keeps that copy and answers from it.
2. The app always opens from the stored copy, with a signal or without.
3. After each opening, with a signal, the app fetches all of its files again in the background. It stores all of them or none.
4. A new version is used at the next opening, never in the middle of a game.
5. The footer keeps its build stamp, which is the date of the copy that is running, and adds "ready offline" once the copy is stored.
6. The app asks the browser to keep its data for good.
7. The code that fetches updates stands in its own script on the page, apart from the rest. A published version with a broken script can then still fetch its repair.
8. The page loads its two scripts with `?v=2`. Without it, Safari ran the new page once with scripts it had kept from the old version (seen in the simulator, December 19). From this version on, `sw.js` keeps the files of a version together, so the number need not change.

### 1.2 The game in progress

1. It is stored on the phone under its own key, `three-thirteen-current`. The entry holds the game, in the same JSON as a saved game, and the name it was saved under once it is finished. The list of saved games never shows it.
2. It is stored after Start game, after every recorded round, and after every fix to a round.
3. On opening, the app goes straight back to it.
4. New game removes it. A finished game is still saved once, by itself, as now, and is not saved a second time after a restore.
5. **(D5)** A fix made after the game was saved by itself is written to that saved game as well, under the same name. Today the saved game keeps the old score.
6. **(Gate 3) A finished game has one saved copy.** Once the game is saved, the **Save game** button makes no other copy and answers "Already saved as" with the game's name. If a finished game has no copy, because the phone was full at the eleventh round or the copy was deleted, the button saves it and ties the game to that copy, so a later fix reaches it. In the middle of a game the button saves a copy as before, and the game goes on apart from it. After the button, the list of saved games shows the copy at once. Before, every tap made one more copy, and the list showed it only later.

### 1.3 Entering a round

1. **(D3) Who went out first comes first.** A round opens with nobody picked. The score boxes appear once someone is, in seating order from the next player. Today the app silently picks the first player. Until there is a pick, Record round only asks for one, so a second tap can't record a round of zeros.
2. **(D4) A round already entered opens as it is on record,** with the right player as out first and every score in its box. Typing in a box replaces the old score; it never adds digits to it.
3. Scores already typed survive a change of who went out first, and changing back brings back every score typed. They also survive a change to a round not yet entered.
4. After Record round, a line beside the button names the round and each player's score as it was stored, and says what is next. A wrong score is then seen at once, whatever caused it. An error shows in the same place.
5. **(D2)** If any box is empty, the app names those players and asks before it records 0 for them. A typed 0 is not empty.
6. Under "Fix a round," the player picked stays picked after Apply, and a line says what was stored.
7. A second quick tap on a button does not zoom the page. Today it does, and the score boxes end up off the right edge.
8. A score is a whole number, 0 or more. Anything else is refused with a message, and nothing of that round is stored. That holds for a box with something in it that is no number at all ("-", "1e"), which a number box reports as empty.
9. Once all eleven rounds are in, the last one stays open for a fix.

For rule 2: a comment in the code says iPhone Safari ignores `select()` on number boxes, so selecting the old score will not do. The box empties when it is tapped, and gets the old score back if nothing is typed.

### 1.4 Unchanged

The scoring rules, the Python engine, the saved games' keys and JSON, the address, and the icon.

## 2. When something fails

| What fails | What happens |
|---|---|
| No signal, or a weak one | The app opens from the stored copy. Nothing waits for the network |
| The stored copy can't be read | With a signal, the app opens from the network, as it does with no stored copy |
| The signal drops during an update | The old copy stays whole. The next opening tries again |
| A publish is incomplete | The update is refused and the old copy stays |
| The very first opening has no signal | The app can't open. Each person opens it once from the icon with a signal |
| The iPhone unloads the app, or it is force-quit | The game comes back with every recorded round. Scores typed but not yet recorded are lost |
| The phone's storage is full, or the phone refuses storage | The app says so. The game goes on in memory, and New game still works |
| The stored game is damaged | The app says so and shows the New game screen. Saved games are not touched |
| The saved game was deleted, and then the finished game is fixed | The fix stays on the screen. The deleted game is not brought back |
| The app is open in two tabs of one browser | The last change wins, and it carries that tab's whole game: a tab that is behind writes its older game over the newer one, so rounds recorded in the other tab are lost. A saved game is touched only when the same finished game is fixed in both tabs. The icon opens once, so it can't happen there |
| The iPhone clears the app's data | The games on that phone are gone. Nothing in this version prevents it |

## 3. Operations

- **Install, for each person:** open the link in Safari, then the page menu at the left of the address bar, Share, View More, Add to Home Screen (the path on iOS 27.3). Then open the icon once with a signal and look for "ready offline" in the footer.
- **Start games from the icon.** Take the icon and a Safari tab as keeping separate games.
- **Android:** the same files should work in Chrome. Not tried.
- **Phones that have the icon now:** nothing to do. The next opening with a signal stores the copy. Saved games stay.
- **Publish:** push `main`. A phone has the new version at the second opening after that. GitHub can hand out the old files for up to ten minutes. A phone that opens in that time can store a new page with an old script. In the worst case one opening then says the game could not be read back, and the next opening is right; the stored game is not touched (tried in a desktop browser). So after a publish, check that the address serves the new files before anyone opens the app.
- **If the update code on the page is itself what broke,** the page no longer asks for its files. Publish the repair with any change to `sw.js`: the browser checks that file by itself, and a changed one fetches everything.
- **Back out:** publish `sw-backout.js` under the name `sw.js`, with the old page. It deletes the stored copy and removes itself. Putting back the old page alone is not enough, because the old page never asks for updates. The browser checks `sw.js` by itself, so this reaches every phone that has a signal. Publish the two together, never the back-out file with this version's page: this page registers `sw.js` again at every opening, and its footer can then say "ready offline" with no stored copy (seen in a desktop browser at the cold review).
- **A new file** must be added to the list in `sw.js`. A test compares that list with what the page loads, and fails if one is missing.
- **Health:** the footer's build stamp and "ready offline".
- **At go-live** the same files go to the `docs/` folder of the private repository, as now.

## 4. Data handling

- Names and scores stay on the phone. The app sends nothing; it only downloads its own files from GitHub.
- Each phone holds its own games. Nothing is shared between phones or backed up.
- There is no log.
- Deleting the icon should be taken as deleting its games.

## 5. The trial

| # | Risk | In a desktop browser | In the iPhone simulator, from the icon | On Chris's iPhone |
|---|---|---|---|---|
| 1 | Opens with no connection | Passed, 12/19 | Passed, 12/19, twice | Passed, 12/19, twice, in airplane mode with Wi-Fi off |
| 2 | A new version arrives | Passed, 12/19, after one fix (below) | Passed, 12/19, at the second opening | Passed, 12/19, at the second opening (told by voice) |
| 3 | What was stored survives a force-quit | Passed for a reload with no connection, 12/19 | Passed, 12/19, four force-quits | Passed, 12/19, two force-quits |
| 4 | How long the phone keeps it | Not testable | Not testable; Safari reports the storage as persistent | Safari reports the storage as persistent; the first week of use will say more |

The simulator was an iPhone 18 Pro on iOS 27.3. It has no airplane mode, so "no connection" there means that the trial's server was stopped. Airplane mode itself was shown on Chris's iPhone (Safari 27.3), where the app opened from its stored copy in 14 and 12 ms.

**Do not trust `navigator.onLine`.** On the iPhone it still said true at the first opening in airplane mode, when nothing could be reached. The app tries the fetch and goes by what happens.

**What the trial changed in the design:** the update first asked the server "changed since?". When two versions carried the same timestamp, that brought back part of a version already refused. The update now goes past the browser's own cache every time.

## 6. Tests

- The 51 existing tests, unchanged.
- New, in `test-three-thirteen.js`: the stored game is written, restored and removed; it never shows among the saved games; a damaged one is reported; a fix after the end reaches the saved game, and a deleted one is not brought back.
- New, in `test-app.mjs`: 39 tests that drive the page in a hidden Chrome. They cover the file list of Section 3, each rule of 1.3, names with markup characters, the game in progress, a full phone, a phone that refuses storage, a damaged game, 60 random games against a separate tally, no signal, updates, a half-published version, a broken one, a stored copy that can't be read, and the back-out. Run on the version before this one, 27 of the first 29 fail, which shows that they can. Five of them came from the Gate 3 run, for the Save game button (Section 8).
- In the iPhone simulator, from the icon, December 19, 2026 (table below).
- On the iPhone, at Gate 3: the four points of "done" in CLAUDE.md.

**What was tried in the iPhone simulator** (iPhone 18 Pro, iOS 27.3, three invented players, "no connection" meaning that the server was stopped):

| What | Result |
|---|---|
| A full eleven-round game with no connection | Passed. The totals matched a separate count, and one game was saved |
| Force-quit after round 1, and again after the last round | Passed. The game came back both times, the first with no connection |
| Nobody picked at first; boxes in seating order after the pick | Passed |
| A change of who went out first, with a score typed | Passed. The score stayed |
| An empty box | Passed. The app asked by name, Cancel stored nothing, and a typed 0 went through |
| Two quick taps on Record round | Passed. No second round, no zoom |
| An entered round opened again, one score retyped | Passed. The right player was out first, and only that score changed |
| A fix after the last round | Passed. It reached the saved game |
| One score changed under "Fix a round" | Passed. The player stayed picked, and the line said what was stored |
| A new version | Passed. Fetched at the first opening, used at the second, with the game kept |
| The back-out | Passed. The old page came at the second opening, with the saved game listed |
| From the back-out to this version again | Passed, after the test server was made to send the files (see "Simple test servers" in CLAUDE.md). The game in progress was still there |

**Only in the tests, not in the simulator:** typed scores kept through a change of round, a score that is not a whole number, a change of who went out first under "Fix a round," a full phone, a damaged game, a fix after the saved game was deleted, and a half-published or broken version.

**Not tried anywhere:** the very first opening with no signal. Two tabs at once were tried in a desktop browser at the cold review; the failure table says what happens.

## 7. The cold review (December 19, 2026)

By Fable 5.2 at xhigh, in a session that did not build this, from CLAUDE.md, this file and the code.

**How the tests were judged:** each rule of 1.1 to 1.3, the full phone and the back-out were broken on purpose, one at a time, in a scratch copy: 25 breaks. The page tests caught all 25. The same was done for the fixes below: 9 breaks, all caught.

**Fixed, each with a test that failed first:**

| What was wrong | Now |
|---|---|
| Junk in a score box ("-", "1e") read as an empty box. In a new round the app asked to record 0. In a reopened round it stored the old score again and said "Recorded". Only a real keyboard can type it, not the iPhone's number pad | Refused with a message, and nothing is stored (rule 1.3.8). The junk stays in its box until it is corrected |
| A name whose first or last word began with a straight quote mark, such as a nickname in quotes, cut that player's handle short on the page. No round of that game could be entered: "Missing scores for non-winners". The version before this one has the same fault. An iPhone types curly quotes by default, which do no harm | Names and handles go into the page as text. Quote marks, angle brackets and ampersands play like any other character |
| On a phone that refuses storage, New game did nothing | New game works, and says that the stored game could not be removed |
| If the stored copy could not be read, the app could not open, even with a signal | It opens from the network (failure table) |
| One update test ("a version with one more file") failed once in seven runs at the review. It changed the server's files while the opening before was still fetching | The update tests wait for the server to fall quiet before they publish. Shown with a slowed server: without the wait they fail, with it they pass |

**Corrected in this file:** the row for two tabs, which said that saved games are not affected; the ten-minute window after a publish; what to do if the update code itself breaks; the back-out file must not be published with this version's page.

**Found and left** (in the backlog in CLAUDE.md; none is new in this version): "Fix a round" opened before any round is entered reads "undefined" and "NaN"; Cancel on the empty-box question leaves no message; after "Save game" the list of saved games shows the new one only after the next recorded round (fixed at Gate 3, Section 8).

**In `three-thirteen.js`** (not changed, since rules change in Python first): nothing wrong was found in how it scores. `setScore` takes any number that is not negative, so 1.5 or a missing number would go in; the page checks for a whole number before it calls.

**Not checked:** anything on a real iPhone, which is Gate 3's run sheet; the review's fixes in iPhone Safari or the simulator (the tests run in Chrome); whether Safari, like Chrome, checks `sw.js` by itself when the stored page does not ask; how long an iPhone keeps the stored data (Section 5, risk 4).

## 8. The Gate 3 run on the iPhone (December 19, 2026)

Chris ran `GATE3-RUNSHEET.md` on his iPhone, on the staged copy, from the icon "313 Test", and told each step by voice.

- **Part A and steps B1 to B11 showed what the sheet says,** in airplane mode: the scores that survive a change of who went out, the double tap, the force-quit in the middle of the game, the empty-box question, a reopened round, and eleven rounds ending in "Game complete — saved as tt_261219a.json". At B5 the "Recorded" line was not read out; the red line and "next: 4 cards" were.
- **The run stopped at B12.** After the force-quit, "Saved games" listed three games, `tt_261219a.json`, `b` and `c`, where the sheet says one.
- **The cause, replayed on the Mac on the staged files, and not yet confirmed on the phone:** two taps on the **Save game** button. The page makes a new saved game in two places only, the eleventh round and that button. With the phone's own steps and scores, eight more openings of the finished game, with and without a signal, left one saved game. Two taps on the button gave exactly a, b and c, all three the same game.
- **Why it looked like the force-quit:** the list of saved games is not redrawn after the button, so at B11 it still showed one game. The two copies first showed at the next opening.
- **Why the button was tapped:** it sits under the scoresheet, just above the heading "Saved games", which is what step B11 asked for, and the two names differ by one letter.
- **Not new in this version.** The live version has the same button, and each tap has always saved one more copy. The page test "a finished game is saved once, and a later fix reaches it, also after a reopening" covers the reopening.
- **The recheck on the phone passed** (told by voice). With b and c deleted, two more force-quits and openings in airplane mode each showed "all rounds entered" and one saved game. So on the phone, too, reopening makes no saved game.
- **Chris's decision** (by voice, "Let's fix the button"): the button is fixed before go-live. It is rule 1.2.6.
- **The fix, with five page tests.** Four failed on the old button. A finished game went from one copy to three at two taps, as on the phone. The list did not show a copy made in the middle of a game. A finished game whose copy was deleted got two copies at two taps. On a full phone at the eleventh round, the button and a later fix left two copies, the first without the fix. The fifth: after the button on such a phone, a force-quit loses no round.
- **Are those tests any good?** The fix was broken six ways in a scratch copy. The first four tests caught four; two of them were then tightened and the fifth added, and all six were caught.
- **Left as it is:** in the middle of a game every tap still saves one more copy, now shown at once, and a game saved in the middle and then finished is in the list twice.
- **Step B11 now names the heading,** and the run sheet has two short runs: "B12 again", which passed, and "Part B2" for the fixed build.
- **The staged copy was replaced** with the fixed build at 7:49 AM (commit `c6e5dcc`; only `index.html` differs). Every file the address serves was compared with the commit. On the phone the 313 Test icon fetches it by itself, over the finished game it holds, which is Part C in small.
- **Part B2 passed on the phone** (told by voice). One opening after the fixed build was staged still showed the 7:08 AM build, and the next showed 7:49 AM, with the finished game in place. The button answered "Already saved as tt_261219a.json" at both taps, the list showed one game, and the app opened in airplane mode with that game. Chris said "Passed", and `main` was pushed.
- **Part C passed on his real icon** (told by voice). It showed the 7:57 AM build and "ready offline", listed his saved games as before, and opened in airplane mode with them. He deleted the test icon.
- **The gate closed on "live passed".** The staged copy was removed, and the trial repository's pages were turned off at his word. The same files went to `docs/` in the private repository, where both test sets pass. The Gate 3 entry is in the notes.

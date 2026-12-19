# Three Thirteen, offline version: functional spec

**For Gate 2, December 19, 2026.** Not approved yet. A rule marked with a decision number (D2 to D5) is one that Chris settles at Gate 2; the text shows the default.

## 1. Rules

### 1.1 The phone's own copy

1. The phone stores a copy of every file the app needs: the page, `three-thirteen.js`, `saved-games.js` and the icon. A new file, `sw.js`, keeps that copy and answers from it.
2. The app always opens from the stored copy, with a signal or without.
3. After each opening, with a signal, the app fetches all of its files again in the background. It stores all of them or none.
4. A new version is used at the next opening, never in the middle of a game.
5. The footer keeps its build stamp, which is the date of the copy that is running, and adds "ready offline" once the copy is stored.
6. The app asks the browser to keep its data for good.

### 1.2 The game in progress

1. It is stored on the phone under its own key, `three-thirteen-current`. The entry holds the game, in the same JSON as a saved game, and the name it was saved under once it is finished. The list of saved games never shows it.
2. It is stored after Start game, after every recorded round, and after every fix to a round.
3. On opening, the app goes straight back to it.
4. New game removes it. A finished game is still saved once, by itself, as now, and is not saved a second time after a restore.
5. **(D5)** A fix made after the game was saved by itself is written to that saved game as well, under the same name. Today the saved game keeps the old score.

### 1.3 Entering a round

1. **(D3) Who went out first comes first.** A round opens with nobody picked. The score boxes appear once someone is, in seating order from the next player. Today the app silently picks the first player. Until there is a pick, Record round only asks for one, so a second tap can't record a round of zeros.
2. **(D4) A round already entered opens as it is on record,** with the right player as out first and every score in its box. Typing in a box replaces the old score; it never adds digits to it.
3. Scores already typed survive a change of who went out first, and changing back brings back every score typed. They also survive a change to a round not yet entered.
4. After Record round, a line beside the button names the round and each player's score as it was stored, and says what is next. A wrong score is then seen at once, whatever caused it. An error shows in the same place.
5. **(D2)** If any box is empty, the app names those players and asks before it records 0 for them. A typed 0 is not empty.
6. Under "Fix a round," the player picked stays picked after Apply, and a line says what was stored.
7. A second quick tap on a button does not zoom the page. Today it does, and the score boxes end up off the right edge.

For rule 2: a comment in the code says iPhone Safari ignores `select()` on number boxes, so selecting the old score will not do. The box empties when it is tapped, and gets the old score back if nothing is typed.

### 1.4 Unchanged

The scoring rules, the Python engine, the saved games' keys and JSON, the address, and the icon.

## 2. When something fails

| What fails | What happens |
|---|---|
| No signal, or a weak one | The app opens from the stored copy. Nothing waits for the network |
| The signal drops during an update | The old copy stays whole. The next opening tries again |
| A publish is incomplete | The update is refused and the old copy stays |
| The very first opening has no signal | The app can't open. Each person opens it once from the icon with a signal |
| The iPhone unloads the app, or it is force-quit | The game comes back with every recorded round. Scores typed but not yet recorded are lost |
| The phone's storage is full | The app says so. The game goes on in memory |
| The stored game is damaged | The app says so and shows the New game screen. Saved games are not touched |
| The saved game was deleted, and then the finished game is fixed | The fix stays on the screen. The deleted game is not brought back |
| The app is open in two tabs of one browser | The last change wins for the game in progress. Saved games are not affected |
| The iPhone clears the app's data | The games on that phone are gone. Nothing in this version prevents it |

## 3. Operations

- **Install, for each person:** open the link in Safari, then the page menu at the left of the address bar, Share, View More, Add to Home Screen (the path on iOS 27.3). Then open the icon once with a signal and look for "ready offline" in the footer.
- **Start games from the icon.** Take the icon and a Safari tab as keeping separate games.
- **Android:** the same files should work in Chrome. Not tried.
- **Phones that have the icon now:** nothing to do. The next opening with a signal stores the copy. Saved games stay.
- **Publish:** push `main`. A phone has the new version at the second opening after that. GitHub can hand out the old files for up to ten minutes.
- **Back out:** publish a `sw.js` that deletes the stored copy and removes itself, with the old page. Putting back the old page alone is not enough, because the old page never asks for updates. The browser checks `sw.js` by itself, so this reaches every phone that has a signal.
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
- New, the file list check of Section 3.
- In the iPhone simulator, from the icon: each rule of 1.3, each row of Section 2 that can be forced, a full eleven-round game, and the back-out.
- On the iPhone, at Gate 3: the four points of "done" in CLAUDE.md.

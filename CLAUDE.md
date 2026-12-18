# Three Thirteen app: project CLAUDE.md

The browser score recorder for the card game Three Thirteen. Plain JavaScript, no build step, no dependencies. `README.md` says what the app does.

**This repository is public, and its `main` branch is the live site** (GitHub Pages). Keep family names, notes and anything private out of every file here, this one included.

## Where things stand (December 18, 2026)

The effort in progress is **voice score entry**, run under the Project Kickoff Procedure (`~/projects/kickoff/Project_Kickoff_Procedure.md`). Built by Opus 5.5 at xhigh, vetted cold by Fable 5.2 at xhigh.

- **Gate 1 (Frame) is passed.** Chris said "Go, all defaults" on December 18, 2026, with the button in the session, so the answer has no stamp. The frame is in the notes document, under the prompt stamped 2026-12-18 16:12:52.
- **The trial page is live** since December 18, 2026: https://cjmcgin.github.io/three-thirteen-trial/ (source in `~/projects/three-thirteen-trial`).
- **Run 1 is done** (12/18, 4:46 PM, Safari 27.3), but in a browser tab and not from the Home Screen icon. Its findings are below, under "What Run 1 showed".
- **Next is Run 3, from the icon:** eight button readings with the fix, one of them after locking the phone, then one by the keyboard's microphone. Run 2 (a spoken word before each session) is needed only if Run 3 has readings that stay deaf after the second try.
- **Then Gate 2 (Design).**
- **Raw results hold family names.** They are in `trial_results/`, excluded from version control. Tests made from them use invented names.
- **No voice code exists yet.** The work is on the local branch `voice-entry`, not pushed.

## The goal and what "done" means

On the Record round screen, one tap on a microphone button lets Chris say each player's score. The app fills in the boxes, and he checks them before the round is recorded.

1. It works on his iPhone from the Home Screen icon.
2. It works for all eleven rounds of a game without restarting the app, by the button or the fallback.
3. Spoken names, nicknames, numbers and number words reach the right player.
4. A misheard score is shown for correction and never recorded silently.
5. The 51 existing tests pass, with new ones for the parsing.

## Constraints

- Browser only: no server, no paid speech service.
- Saved games are unchanged, in their keys and in their JSON.
- Nothing on the live site changes before Gate 3. Pushing `main` publishes it.
- Ask Chris first: rule changes, anything live, anything sent to others, money.
- Not now: always-listening, voice for who went out first, entering scores on a call with Claude.

## The six decisions (Gate 1)

1. **Two ways in, one parser.** A microphone button that uses Safari's speech recognition, and the iPhone keyboard's own microphone key as the fallback. Both produce a line of text, and the same code turns it into scores.
2. **The trial page** is its own public repository, `three-thirteen-trial` (local copy `~/projects/three-thirteen-trial`). It holds no names and saves nothing. Its page is turned off after Gate 3.
3. **Nicknames:** the app asks once who a nickname is, and remembers it on the phone under its own storage key, apart from the saved games.
4. **A player it did not hear:** the box stays empty and marked, and Record round waits until it is filled. In a round that is typed, an empty box still counts as 0.
5. **The confirmation** is the existing Record round button. No extra panel.
6. **"Done means"** reads as above: 51 tests, not 44, and all eleven rounds.

Assumed, and not objected to: no change to the scoring engine or to the Python, because listening is input and not a rule of the game; who went out first is picked from the list, as now; American English only.

## Facts already checked (December 18, 2026)

- **Speech recognition from a Home Screen icon** did not work for years (WebKit bug 225298). Developers report it working from iOS 26.6.
- **iOS 27 has a regression** (WebKit bugs 326069 and 321436, reported on 27.0 through 27.3 Beta 1). The first session works. Later ones fire `start` and `audiostart` and then hear nothing. A reload does not clear it. Quitting the app does, and waiting a minute or so sometimes does. The keyboard's microphone keeps working.
- **The fix** entered WebKit's source on December 14, 2026. Safari 27.3 came out that day, and its notes do not list the fix.
- **A reported workaround** (bug 321436, comment 8): a short `speechSynthesis` phrase before each session, `continuous = false`, and never calling `stop()` or `abort()`. The trial's Run 2 tests it.
- **Names cannot be supplied in advance** to Safari's recognizer. It does return alternatives (`maxAlternatives`).
- **Audio:** WebKit asks for recognition on the device wherever the device supports it. Otherwise the audio goes to Apple.
- **Today an empty score box is recorded as 0** (`$("record").onclick` in `index.html`). Decision 4 is about this line.
- **The live app and the trial page share one web origin,** `cjmcgin.github.io`, so in a Safari tab they share `localStorage`. The trial page must therefore never write to it.

## What Run 1 showed (December 18, 2026)

Eleven button readings and two by the keyboard's microphone, three players, in a Safari tab.

- **Strict alternation.** Every odd reading was heard, and every even one was deaf. The wait made no difference: 122 seconds did not cure it, and 10 seconds after a deaf session was enough.
- **So the state follows the last session, not the clock.** After a session that heard something, the next is deaf. After a deaf session that was stopped, the next works.
- **The fix being tried:** when the last session heard something, open a throwaway session and stop it at `audiostart`, then start the real one. If that one is still deaf after 5 seconds, stop it and listen again without a new tap. Not yet shown to work on the phone.
- **The numbers were all right:** 24 of 24 scores in the readings that were heard, fifteen and fifty included. They come back as digits or as words, mixed in one line ("five", "zero", "12"). "Nothing" came back as a word.
- **The names were not always.** Of 24, 17 came back as typed. One name came back six times out of eight in a shorter spelling that sounds alike, and one came back once as a different word. With every other player matched, the leftover word can only be the leftover player: fill that box and mark it for checking.
- **The alternatives help with names** and also hold traps: "to" for "two", "sick" for "six".
- **The keyboard's microphone** was right both times. It adds commas, also between a name and its score.
- **It takes about 5 seconds** from the first word heard to the final text, for three players. Safari ended each session by itself.
- **Not tested yet:** the Home Screen icon, a pause between players, quick speech, a nickname, and the phone locking between rounds.

## Files and tests

- **The private repository** `~/projects/three-thirteen` holds the Python reference engine and, in `docs/`, a copy of this app that is kept identical. At go-live the same files go to both.
- **Rules change in Python first,** are proved there, and are then ported here.
- **The tests:** open `test-three-thirteen.html`, or run this in the folder:

```
cat three-thirteen.js saved-games.js test-three-thirteen.js <(echo 'const r = runTests(); console.log(r.passed, "passed", r.failed, "failed")') | node
```

- **The README says 44 tests.** The suite has 51, in both languages. To be corrected with the voice change.
- **The notes document** `3-13 voice score entry notes.docx` and its `.backups/` are in this folder and excluded from version control, in `.gitignore` and in `.git/info/exclude`. Append to it only through the append-to-docs skill.

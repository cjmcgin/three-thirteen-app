/*
 * Tests for the Three Thirteen scoring engine — JavaScript port.
 *
 * PORT, NOT FORK. `test_three_thirteen.py` is the functional spec; this file
 * re-expresses all 51 of its tests in JavaScript, in the same order, under the
 * same suite names. When a rule changes, it changes in Python first and is
 * ported here — never the other way round. See DECISIONS.md (Aug 7, 2026).
 *
 * Mainframe analogy: same test plan, recompiled for a different runtime.
 *
 * Run by opening test-three-thirteen.html — no server, no build step, no
 * package manager. Everything is loaded as a plain <script> and communicates
 * through globals, which is deliberate: ES modules would require an http://
 * origin, and this way the page also works when double-clicked from Finder.
 *
 * Three places where a faithful port is impossible, and what was done instead:
 *
 *   1. Python's ValueError / KeyError become Error subclasses of the same name,
 *      defined in three-thirteen.js, so assertRaises can tell them apart.
 *
 *   2. Python's tempfile.TemporaryDirectory() becomes MemoryStore below — an
 *      object implementing the localStorage API (getItem/setItem/removeItem/
 *      length/key). The `directory=` argument of Python's save()/list_game_files()
 *      becomes a `store` argument. Production code takes exactly the same path;
 *      only the storage object differs, which is the point.
 *
 *   3. Python's _entered_rounds / _coerce_round print advisory messages. The JS
 *      versions stay silent and only return, since the tests assert on return
 *      values alone and a browser has no console-first driver.
 */

/* ------------------------------------------------------------------ */
/* A minimal test harness — describe / it / assertions                 */
/* ------------------------------------------------------------------ */

const SUITES = [];
let CURRENT = null;

function describe(name, body) {
  CURRENT = { name: name, tests: [], setUp: null };
  SUITES.push(CURRENT);
  body();
  CURRENT = null;
}

/** Runs before each test in the suite — the port of unittest's setUp(). */
function setUp(fn) {
  CURRENT.setUp = fn;
}

function it(name, body) {
  CURRENT.tests.push({ name: name, body: body });
}

class AssertionError extends Error {}

function fail(message) {
  throw new AssertionError(message);
}

function show(value) {
  return typeof value === "string" ? JSON.stringify(value) : String(value);
}

function assertEqual(actual, expected, msg) {
  if (actual !== expected) {
    fail(`${msg ? msg + ": " : ""}expected ${show(expected)}, got ${show(actual)}`);
  }
}

/** Structural comparison, for the array- and object-returning functions. */
function assertDeepEqual(actual, expected, msg) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) {
    fail(`${msg ? msg + ": " : ""}expected ${e}, got ${a}`);
  }
}

function assertTrue(value, msg) {
  if (value !== true) fail(`${msg ? msg + ": " : ""}expected true, got ${show(value)}`);
}

function assertFalse(value, msg) {
  if (value !== false) fail(`${msg ? msg + ": " : ""}expected false, got ${show(value)}`);
}

function assertIsNull(value, msg) {
  if (value !== null) fail(`${msg ? msg + ": " : ""}expected null, got ${show(value)}`);
}

function assertIn(needle, haystack, msg) {
  if (!haystack.includes(needle)) {
    fail(`${msg ? msg + ": " : ""}expected ${show(haystack)} to contain ${show(needle)}`);
  }
}

function assertNotIn(needle, haystack, msg) {
  if (haystack.includes(needle)) {
    fail(`${msg ? msg + ": " : ""}expected ${show(haystack)} NOT to contain ${show(needle)}`);
  }
}

/** The port of `with self.assertRaises(X):` — the error TYPE must match. */
function assertRaises(errorClass, fn) {
  let raised = null;
  try {
    fn();
  } catch (err) {
    raised = err;
  }
  if (raised === null) {
    fail(`expected ${errorClass.name} to be thrown, but nothing was thrown`);
  }
  if (!(raised instanceof errorClass)) {
    fail(`expected ${errorClass.name}, got ${raised.constructor.name}: ${raised.message}`);
  }
}

/** Count occurrences of a substring — the port of str.count(). */
function countOf(haystack, needle) {
  return haystack.split(needle).length - 1;
}

/** Find the first line starting with a prefix — the port of the render() probes. */
function lineStartingWith(text, prefix) {
  const line = text.split("\n").find((l) => l.startsWith(prefix));
  if (line === undefined) fail(`no line starting with ${show(prefix)} in output`);
  return line;
}

/**
 * An in-memory stand-in for localStorage, implementing the same API.
 * This is the port of tempfile.TemporaryDirectory(): a throwaway storage
 * area so tests never touch the real saved games.
 */
class MemoryStore {
  constructor() {
    this.map = new Map();
  }
  get length() {
    return this.map.size;
  }
  key(i) {
    return Array.from(this.map.keys())[i] ?? null;
  }
  getItem(k) {
    return this.map.has(k) ? this.map.get(k) : null;
  }
  setItem(k, v) {
    this.map.set(k, String(v));
  }
  removeItem(k) {
    this.map.delete(k);
  }
}

/* ------------------------------------------------------------------ */
/* TestShortNames — the pnx derivation and its collision handling      */
/* ------------------------------------------------------------------ */

describe("TestShortNames", () => {
  it("first and last initial", () => {
    assertDeepEqual(makeShortNames(["Chris Mercer"]), ["CM"]);
  });

  it("single word name first two letters", () => {
    assertDeepEqual(makeShortNames(["Madonna"]), ["MA"]);
  });

  it("unique initials stay bare", () => {
    assertDeepEqual(makeShortNames(["Alice Jones", "Bob Smith"]), ["AJ", "BS"]);
  });

  it("collision numbers both from one", () => {
    // Cheryl and Chris Mercer both reduce to "CM"; numbered alphabetically
    // -> Cheryl=CM1, Chris=CM2 (here entry order matches alpha order).
    assertDeepEqual(
      makeShortNames(["Cheryl Mercer", "Chris Mercer"]),
      ["CM1", "CM2"]
    );
  });

  it("collision numbering is alphabetical not entry order", () => {
    // Entry order reversed: Chris first, Cheryl last. The number must still
    // follow the name alphabetically, regardless of seating slot.
    assertDeepEqual(
      makeShortNames(["Chris Mercer", "Cheryl Mercer"]),
      ["CM2", "CM1"]
    );
  });

  it("identical names break tie by entry order", () => {
    assertDeepEqual(makeShortNames(["John Smith", "John Smith"]), ["JS1", "JS2"]);
  });

  it("mononym and fullname can collide", () => {
    // "Mary Adams" -> MA and "Madonna" -> MA share a base; both numbered
    // alphabetically: "Madonna" < "Mary Adams" -> Madonna=MA1, Mary=MA2.
    assertDeepEqual(makeShortNames(["Mary Adams", "Madonna"]), ["MA2", "MA1"]);
  });
});

/* ------------------------------------------------------------------ */
/* TestDisplayNames — friendly first-name labels for the standings     */
/* ------------------------------------------------------------------ */

describe("TestDisplayNames", () => {
  it("unique first names stay bare", () => {
    assertDeepEqual(
      makeDisplayNames(["Cheryl Mercer", "Chris Mercer"]),
      ["Cheryl", "Chris"]
    );
  });

  it("shared first name adds last initial", () => {
    assertDeepEqual(
      makeDisplayNames(["Chris Mercer", "Chris Craft"]),
      ["Chris M", "Chris C"]
    );
  });

  it("shared first and last initial numbers", () => {
    // Same first name, both last initial "M": numbered alphabetically by full
    // name, so Mason < Murphy.
    assertDeepEqual(
      makeDisplayNames(["Chris Murphy", "Chris Mason"]),
      ["Chris M2", "Chris M1"]
    );
  });

  it("identical full names break tie by entry order", () => {
    assertDeepEqual(
      makeDisplayNames(["Chris Mercer", "Chris Mercer"]),
      ["Chris M1", "Chris M2"]
    );
  });

  it("single word collision numbers with space", () => {
    assertDeepEqual(makeDisplayNames(["Madonna", "Madonna"]), ["Madonna 1", "Madonna 2"]);
  });

  it("first name match is case insensitive", () => {
    assertDeepEqual(
      makeDisplayNames(["chris Mercer", "Chris Craft"]),
      ["chris M", "Chris C"]
    );
  });

  it("displayNames maps handles", () => {
    const sheet = ScoreSheet.fromNames(["Chris Mercer", "Chris Craft"]);
    const labels = sheet.displayNames();
    assertEqual(labels["CM"], "Chris M");
    assertEqual(labels["CC"], "Chris C");
  });
});

/* ------------------------------------------------------------------ */
/* TestRuleset — Ace values and the coupling to run direction          */
/* ------------------------------------------------------------------ */

describe("TestRuleset", () => {
  it("value 1 is low only", () => {
    const rs = Ruleset.fromChoice(1);
    assertEqual(rs.aceValue, 1);
    assertFalse(rs.aceHighOrLow);
  });

  it("value 15 is high or low", () => {
    const rs = Ruleset.fromChoice(15);
    assertEqual(rs.aceValue, 15);
    assertTrue(rs.aceHighOrLow);
  });

  it("value 10 respects the house choice", () => {
    assertTrue(Ruleset.fromChoice(10, true).aceHighOrLow);
    assertFalse(Ruleset.fromChoice(10, false).aceHighOrLow);
  });

  it("bad ace value rejected", () => {
    assertRaises(ValueError, () => Ruleset.fromChoice(7));
    assertRaises(ValueError, () => new Ruleset({ aceValue: 7 }));
  });

  it("permitted values", () => {
    assertDeepEqual(ACE_VALUES, [1, 10, 15]);
  });
});

/* ------------------------------------------------------------------ */
/* TestSetup — building a sheet and validating the player count        */
/* ------------------------------------------------------------------ */

describe("TestSetup", () => {
  it("minimum players enforced", () => {
    assertRaises(ValueError, () => ScoreSheet.fromNames(["Solo Player"]));
  });

  it("two players allowed", () => {
    const sheet = ScoreSheet.fromNames(["Alice Jones", "Bob Smith"]);
    assertEqual(sheet.players.length, MIN_PLAYERS);
  });

  it("grid starts empty", () => {
    const sheet = ScoreSheet.fromNames(["Alice Jones", "Bob Smith"]);
    for (const p of sheet.players) {
      assertEqual(sheet.total(p.pnx), 0);
    }
    for (const r of ROUNDS) {
      assertIsNull(sheet.winners[r], `round ${r}`);
    }
  });
});

/* ------------------------------------------------------------------ */
/* TestRoundRecording — whole rounds, winners, and totals              */
/* ------------------------------------------------------------------ */

describe("TestRoundRecording", () => {
  let sheet;
  setUp(() => {
    sheet = ScoreSheet.fromNames(["Alice Jones", "Bob Smith", "Carol Webb"]);
  });

  it("winner is stored per round", () => {
    sheet.recordRound(3, { BS: 5, CW: 7 }, "AJ");
    assertEqual(sheet.winners[3], "AJ");
  });

  it("winner score is zeroed", () => {
    // Even if a stray winner score is passed, the winner is forced to 0.
    sheet.recordRound(3, { AJ: 99, BS: 5, CW: 7 }, "AJ");
    assertEqual(sheet.scores["AJ"][3], 0);
  });

  it("total sums every round", () => {
    const scores = [5, 0, 10, 3, 7, 0, 12, 4, 8, 2, 6]; // Carol's, rounds 3..13
    assertEqual(scores.reduce((a, b) => a + b, 0), 57); // check the test's own math
    ROUNDS.forEach((r, i) => {
      sheet.recordRound(r, { BS: scores[i], CW: scores[i] }, "AJ");
    });
    assertEqual(sheet.total("CW"), 57);
    assertEqual(sheet.total("AJ"), 0); // winner every round
  });

  it("missing non winner score rejected", () => {
    assertRaises(ValueError, () => sheet.recordRound(3, { BS: 5 }, "AJ")); // Carol missing
  });

  it("negative score rejected", () => {
    assertRaises(ValueError, () => sheet.recordRound(3, { BS: -1, CW: 7 }, "AJ"));
  });

  it("invalid round rejected", () => {
    assertRaises(ValueError, () => sheet.recordRound(2, { BS: 5, CW: 7 }, "AJ"));
  });

  it("unknown winner rejected", () => {
    assertRaises(KeyError, () => sheet.recordRound(3, { BS: 5, CW: 7 }, "Nobody"));
  });
});

/* ------------------------------------------------------------------ */
/* TestScoreEditing — correcting one recorded score                    */
/* ------------------------------------------------------------------ */

describe("TestScoreEditing", () => {
  let sheet;
  setUp(() => {
    sheet = ScoreSheet.fromNames(["Alice Jones", "Bob Smith", "Carol Webb"]);
    sheet.recordRound(3, { BS: 5, CW: 7 }, "AJ");
  });

  it("setScore corrects value and total", () => {
    // Bob was misreported as 5; correct to 8.
    sheet.setScore("BS", 3, 8);
    assertEqual(sheet.scores["BS"][3], 8);
    assertEqual(sheet.total("BS"), 8);
  });

  it("enteredRounds lists only recorded", () => {
    assertDeepEqual(enteredRounds(sheet), [3]);
    sheet.recordRound(4, { BS: 2, CW: 1 }, "AJ");
    assertDeepEqual(enteredRounds(sheet), [3, 4]);
  });

  it("coerceRound accepts entered rejects others", () => {
    assertEqual(coerceRound("3", [3]), 3);
    assertIsNull(coerceRound("4", [3])); // not yet recorded
    assertIsNull(coerceRound("x", [3])); // not a number
  });

  it("edited score is persisted", () => {
    // A correction must survive a save/load round-trip.
    sheet.setScore("CW", 3, 99);
    const store = new MemoryStore();
    const key = saveGame(sheet, null, store);
    const reloaded = loadGame(key, store);
    assertEqual(reloaded.scores["CW"][3], 99);
  });
});

/* ------------------------------------------------------------------ */
/* TestAsteriskAndLeader — the asterisk is derived from the winner     */
/* ------------------------------------------------------------------ */

describe("TestAsteriskAndLeader", () => {
  it("only winner is starred even when others score zero", () => {
    const sheet = ScoreSheet.fromNames(["Alice Jones", "Bob Smith"]);
    // Bob also scores 0 this round, but Alice went out first.
    sheet.recordRound(3, { BS: 0 }, "AJ");
    const out = sheet.render();
    const bobRow = lineStartingWith(out, "BS");
    const aliceRow = lineStartingWith(out, "AJ");
    assertIn("0*", aliceRow); // winner starred
    assertNotIn("*", bobRow); // non-winner with 0 is NOT starred
  });

  it("changing winner moves the only asterisk", () => {
    const sheet = ScoreSheet.fromNames(["Alice Jones", "Bob Smith"]);
    sheet.recordRound(3, { BS: 4 }, "AJ");
    sheet.setWinner(3, "BS"); // correct the winner
    assertEqual(sheet.winners[3], "BS");
    const out = sheet.render();
    const bobRow = lineStartingWith(out, "BS");
    const aliceRow = lineStartingWith(out, "AJ");
    assertEqual(countOf(bobRow, "*"), 1);
    assertNotIn("*", aliceRow);
  });

  it("leader is lowest total", () => {
    const sheet = ScoreSheet.fromNames(["Alice Jones", "Bob Smith"]);
    sheet.recordRound(3, { AJ: 20 }, "BS"); // Bob 0, Alice 20
    assertEqual(sheet.leader(), "BS");
  });
});

/* ------------------------------------------------------------------ */
/* TestDealerRotation — who deals which round                          */
/* ------------------------------------------------------------------ */

describe("TestDealerRotation", () => {
  // The deal rotates one seat per round, and seating order is the order the
  // players were entered. This used to live only in the web drivers, computed
  // twice and known to neither engine; it belongs in the engine so there is one
  // rule in one place. Two scales exist and must not be confused: the engine
  // keys rounds by CARDS DEALT (3..13); players count rounds 1..11, so their
  // round 1 is the 3-card round. Drivers say "9 cards", never "round 9".

  it("six players rotate and wrap", () => {
    const sheet = ScoreSheet.fromNames(
      ["Ann Lee", "Bob Cox", "Dee Ash", "Eve Ray", "Fay Ito", "Gus Poe"]
    );
    const expected = {
      3: "AL", 4: "BC", 5: "DA", 6: "ER", 7: "FI", 8: "GP",
      9: "AL", 10: "BC", 11: "DA", 12: "ER", 13: "FI",
    };
    for (const r of ROUNDS) {
      assertEqual(sheet.dealerForRound(r), expected[r], `round ${r}`);
    }
  });

  it("two players alternate", () => {
    const sheet = ScoreSheet.fromNames(["Ann Lee", "Bob Cox"]);
    for (const r of ROUNDS) {
      assertEqual(sheet.dealerForRound(r), r % 2 ? "AL" : "BC", `round ${r}`);
    }
  });

  it("seating order determines the dealer", () => {
    // Same people, different seats -> different dealer for the same round.
    const a = ScoreSheet.fromNames(["Ann Lee", "Bob Cox", "Dee Ash"]);
    const b = ScoreSheet.fromNames(["Dee Ash", "Ann Lee", "Bob Cox"]);
    assertEqual(a.dealerForRound(3), "AL");
    assertEqual(b.dealerForRound(3), "DA");
  });

  it("invalid round rejected", () => {
    const sheet = ScoreSheet.fromNames(["Ann Lee", "Bob Cox"]);
    assertRaises(ValueError, () => sheet.dealerForRound(2));
    assertRaises(ValueError, () => sheet.dealerForRound(14));
  });
});

/* ------------------------------------------------------------------ */
/* TestWinnerCorrection — fixing a round recorded with the wrong winner */
/* ------------------------------------------------------------------ */

describe("TestWinnerCorrection", () => {
  // Real incident (Aug 8, 2026): a scorekeeper picked the wrong player as
  // having gone out and only noticed after the round was recorded. The engine
  // already supports the correction; these tests pin down what a correct fix
  // looks like, so the drivers have a spec to satisfy.
  //
  // The subtlety: the mis-marked player's 0 is a RULE (winners score 0), not a
  // measurement of what they held. Correcting the winner therefore needs a fact
  // the game never captured — the old winner's real score — and it must be
  // supplied, not derived.
  let sheet;
  setUp(() => {
    sheet = ScoreSheet.fromNames(["Ann Lee", "Bob Cox", "Dee Ash", "Eve Ray"]);
    // Dee actually went out first, but Bob was recorded as the winner.
    sheet.recordRound(3, { AL: 12, DA: 7, ER: 9 }, "BC");
  });

  it("correction moves winner and leaves other scores alone", () => {
    sheet.setWinner(3, "DA");     // the player who really went out
    sheet.setScore("BC", 3, 11);  // what Bob was actually holding
    assertEqual(sheet.winners[3], "DA");
    assertEqual(sheet.scores["DA"][3], 0);   // winner forced to 0
    assertEqual(sheet.scores["BC"][3], 11);  // ex-winner's real score
    assertEqual(sheet.scores["AL"][3], 12);  // untouched
    assertEqual(sheet.scores["ER"][3], 9);   // untouched
  });

  it("only the corrected winner is starred", () => {
    sheet.setWinner(3, "DA");
    sheet.setScore("BC", 3, 11);
    const out = sheet.render();
    assertIn("0*", lineStartingWith(out, "DA"));    // the real winner is starred
    assertNotIn("*", lineStartingWith(out, "BC"));  // the mis-marked player is not
  });

  it("correction survives save and load", () => {
    sheet.setWinner(3, "DA");
    sheet.setScore("BC", 3, 11);
    const store = new MemoryStore();
    const reloaded = loadGame(saveGame(sheet, null, store), store);
    assertEqual(reloaded.winners[3], "DA");
    assertEqual(reloaded.scores["BC"][3], 11);
    assertEqual(reloaded.scores["DA"][3], 0);
  });
});

/* ------------------------------------------------------------------ */
/* TestSixPlayerGame — full game with hand-checked totals              */
/* ------------------------------------------------------------------ */

describe("TestSixPlayerGame", () => {
  // Every non-winner scores a flat 5 each round; the winner scores 0. So a
  // player's total = 5 * (number of rounds they did NOT win). CM1 wins 3
  // rounds (3, 9, 13) and is the unique leader; DL and EA win once each.
  let sheet;
  let winners;
  const expected = {
    CM1: 40, // 3 wins -> 8 * 5
    CM2: 45, // 2 wins -> 9 * 5
    BS: 45, // 2 wins
    AJ: 45, // 2 wins
    DL: 50, // 1 win  -> 10 * 5
    EA: 50, // 1 win
  };

  setUp(() => {
    sheet = ScoreSheet.fromNames([
      "Chris Mercer", // -> CM1
      "Chris Moran", // -> CM2   (collision handled)
      "Bob Smith", // -> BS
      "Alice Jones", // -> AJ
      "Dave Lee", // -> DL
      "Eve Adams", // -> EA
    ]);
    winners = {
      3: "CM1", 4: "CM2", 5: "BS", 6: "AJ", 7: "DL",
      8: "EA", 9: "CM1", 10: "CM2", 11: "BS", 12: "AJ",
      13: "CM1",
    };
    const allPnx = sheet.players.map((p) => p.pnx);
    for (const r of ROUNDS) {
      const winner = winners[r];
      const scores = {};
      for (const pnx of allPnx) {
        if (pnx !== winner) scores[pnx] = 5; // flat 5 for losers
      }
      sheet.recordRound(r, scores, winner);
    }
  });

  it("collision short names", () => {
    const names = sheet.players.map((p) => p.pnx);
    assertIn("CM1", names);
    assertIn("CM2", names);
  });

  it("winners each round score zero", () => {
    for (const r of ROUNDS) {
      assertEqual(sheet.scores[winners[r]][r], 0, `round ${r}`);
    }
  });

  it("all totals match hand math", () => {
    for (const pnx of Object.keys(expected)) {
      assertEqual(sheet.total(pnx), expected[pnx], `total for ${pnx}`);
    }
  });

  it("unique overall leader", () => {
    assertEqual(sheet.leader(), "CM1");
  });
});

/* ------------------------------------------------------------------ */
/* TestPersistence — save, list, load, delete round-trips cleanly      */
/* ------------------------------------------------------------------ */

describe("TestPersistence", () => {
  function buildGame() {
    const sheet = ScoreSheet.fromNames(
      ["Alice Jones", "Bob Smith"],
      Ruleset.fromChoice(15) // non-default ruleset, to prove it survives
    );
    sheet.recordRound(3, { BS: 8 }, "AJ");
    sheet.recordRound(4, { AJ: 6 }, "BS");
    return sheet;
  }

  it("save list load round trip", () => {
    const original = buildGame();
    const store = new MemoryStore();
    const key = saveGame(original, "unit test game", store);
    assertDeepEqual(listGameKeys(store), [key]);

    const loaded = loadGame(key, store);
    // Scores, winners, and ruleset all survive the trip.
    assertEqual(loaded.total("AJ"), original.total("AJ"));
    assertEqual(loaded.total("BS"), original.total("BS"));
    assertEqual(loaded.winners[3], "AJ");
    assertEqual(loaded.winners[4], "BS");
    assertEqual(loaded.ruleset.aceValue, 15);
    assertTrue(loaded.ruleset.aceHighOrLow);
  });

  it("filename follows house style", () => {
    const store = new MemoryStore();
    const key = saveGame(buildGame(), null, store);
    assertTrue(key.startsWith("tt_"), `key was ${show(key)}`);
    assertTrue(key.endsWith(".json"), `key was ${show(key)}`);
  });

  it("two games same day get different letters", () => {
    const store = new MemoryStore();
    const k1 = saveGame(buildGame(), null, store);
    const k2 = saveGame(buildGame(), null, store);
    assertTrue(k1 !== k2, `both keys were ${show(k1)}`);
    assertEqual(listGameKeys(store).length, 2);
  });

  it("delete removes only that game", () => {
    const store = new MemoryStore();
    const k1 = saveGame(buildGame(), null, store);
    const k2 = saveGame(buildGame(), null, store);
    deleteGame(k1, store);
    assertDeepEqual(listGameKeys(store), [k2]);
  });
});

/* ------------------------------------------------------------------ */
/* Only in the browser app: the game in progress, and late fixes.      */
/* These have no Python counterpart; the 51 tests above do.            */
/* ------------------------------------------------------------------ */

/** One round recorded, three players, a ruleset that is not the default. */
function gameInProgress() {
  const sheet = ScoreSheet.fromNames(
    ["Alice Jones", "Bob Smith", "Cal Cole"], Ruleset.fromChoice(15));
  sheet.recordRound(3, { BS: 12, CC: 5 }, "AJ");
  return sheet;
}

describe("TestGameInProgress", () => {
  it("comes back with every recorded round", () => {
    const store = new MemoryStore();
    const sheet = gameInProgress();
    storeCurrent(sheet, null, store);
    const back = restoreCurrent(store);
    assertDeepEqual(back.sheet.scores, sheet.scores);
    assertDeepEqual(back.sheet.winners, sheet.winners);
    assertEqual(back.sheet.created, sheet.created);
    assertEqual(back.savedAs, null);
  });

  it("remembers the name a finished game was saved under", () => {
    const store = new MemoryStore();
    const sheet = gameInProgress();
    const key = saveGame(sheet, null, store);
    storeCurrent(sheet, key, store);
    assertEqual(restoreCurrent(store).savedAs, key);
  });

  it("never shows among the saved games", () => {
    const store = new MemoryStore();
    storeCurrent(gameInProgress(), null, store);
    assertDeepEqual(listGameKeys(store), []);
  });

  it("is gone after New game", () => {
    const store = new MemoryStore();
    storeCurrent(gameInProgress(), null, store);
    clearCurrent(store);
    assertEqual(restoreCurrent(store), null);
  });

  it("a damaged one is reported, not swallowed", () => {
    for (const bad of ["{half a game", "{}", '{"game":{"players":[]}}']) {
      const store = new MemoryStore();
      store.setItem(CURRENT_KEY, bad);
      let thrown = false;
      try { restoreCurrent(store); } catch (e) { thrown = true; }
      assertTrue(thrown, `accepted ${show(bad)}`);
    }
  });
});

describe("TestFixAfterTheEnd", () => {
  it("reaches the saved game, under the same key", () => {
    const store = new MemoryStore();
    const sheet = gameInProgress();
    const key = saveGame(sheet, "a label", store);
    const before = JSON.parse(store.getItem(key));
    const pnx = sheet.players.find((p) => p.pnx !== sheet.winners[3]).pnx;
    sheet.setScore(pnx, 3, 77);
    assertTrue(updateSavedGame(key, sheet, store));
    const after = JSON.parse(store.getItem(key));
    assertEqual(after.rounds["3"].scores[pnx], 77);
    assertEqual(after.label, "a label");
    assertEqual(after.finished, before.finished);
    assertDeepEqual(Object.keys(after), Object.keys(before));
    assertDeepEqual(listGameKeys(store), [key]);
  });

  it("does not bring back a deleted game", () => {
    const store = new MemoryStore();
    const sheet = gameInProgress();
    const key = saveGame(sheet, null, store);
    deleteGame(key, store);
    assertFalse(updateSavedGame(key, sheet, store));
    assertDeepEqual(listGameKeys(store), []);
  });
});

/* ------------------------------------------------------------------ */
/* Runner                                                              */
/* ------------------------------------------------------------------ */

function runTests() {
  const results = [];
  let passed = 0;
  let failed = 0;

  for (const suite of SUITES) {
    for (const test of suite.tests) {
      let error = null;
      try {
        if (suite.setUp) suite.setUp();
        test.body();
      } catch (err) {
        error = err;
      }
      if (error === null) {
        passed += 1;
      } else {
        failed += 1;
      }
      results.push({
        suite: suite.name,
        name: test.name,
        ok: error === null,
        message: error === null ? "" : `${error.constructor.name}: ${error.message}`,
      });
    }
  }
  return { results: results, passed: passed, failed: failed, total: passed + failed };
}

/*
 * Three Thirteen — tests of the page itself, in a hidden Chrome.
 *
 * test-three-thirteen.js proves the scoring and the storage. This file drives
 * index.html and sw.js the way a player does: picking, tapping, typing,
 * quitting, and losing the signal. It needs Node 22 or later and Chrome,
 * nothing else, and it uses its own empty browser profile and its own server,
 * so it can't touch real games.
 *
 *     node test-app.mjs            tests this folder
 *     node test-app.mjs <folder>   tests another copy
 */
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const folder = resolve(process.argv[2] || here);
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

// ---- A server that can change a file, lose one, or go away -----------------
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png" };
let changed = {}, down = false, asked = [], lastAsk = 0;
const fileText = name => readFileSync(join(folder, name), "utf8");
const server = createServer((req, res) => {
  lastAsk = Date.now();
  if (down) return req.socket.destroy();
  const name = new URL(req.url, "http://x").pathname.slice(1) || "index.html";
  asked.push(name);
  const body = name in changed ? changed[name]
    : existsSync(join(folder, name)) ? readFileSync(join(folder, name)) : null;
  // Scripts may be reused for ten minutes, as on GitHub Pages. The page itself
  // is always asked for again: the case where a new page meets an old script.
  res.writeHead(body === null ? 404 : 200, {
    "content-type": TYPES[extname(name)] || "text/plain",
    "cache-control": name === "index.html" ? "no-cache" : "max-age=600",
  });
  res.end(body);
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const URL_ = `http://127.0.0.1:${server.address().port}/`;

// ---- Chrome ----------------------------------------------------------------
const profile = mkdtempSync(join(tmpdir(), "three-thirteen-"));
let chrome, socket, nextId, waiting, target, session;

async function startChrome() {
  chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`,
    "--no-first-run", "--no-default-browser-check", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const address = await new Promise((ok, no) => {
    let text = "";
    chrome.stderr.on("data", d => { text += d; const m = text.match(/ws:\/\/\S+/); if (m) ok(m[0]); });
    chrome.on("exit", () => no(new Error("Chrome did not start: " + text.slice(-300))));
  });
  socket = new WebSocket(address);
  await once(socket, "open");
  nextId = 0; waiting = new Map();
  socket.onmessage = e => {
    const m = JSON.parse(e.data);
    if (waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); }
  };
}
const send = (method, params = {}, sessionId) => new Promise((ok, no) => {
  const id = ++nextId;
  waiting.set(id, m => m.error ? no(new Error(`${method}: ${m.error.message}`)) : ok(m.result));
  socket.send(JSON.stringify({ id, method, params, sessionId }));
});
const quitChrome = async () => { const gone = once(chrome, "exit"); send("Browser.close").catch(() => {}); await gone; };

// Run code in the page. The body may use $ and the helpers below.
const HELPERS = `
  const pick = v => { const w = $("winner"); w.value = v; w.dispatchEvent(new Event("change")); };
  const round = v => { const r = $("round"); r.value = v; r.dispatchEvent(new Event("change")); };
  const boxes = () => [...document.querySelectorAll("#scoreinputs input")];
  const order = () => boxes().map(b => b.dataset.pnx).join(" ");
  const box = p => boxes().find(b => b.dataset.pnx === p);
  const fill = o => { for (const p in o) { box(p).focus(); document.execCommand("insertText", false, String(o[p])); } };
  const tap = id => $(id).click();
  const begin = names => { $("names").value = names.join("\\n"); tap("start"); };
  const FOUR = ["Ann Able", "Bob Baker", "Cal Cole", "Dee Dunn"];
  const row = r => state.players.map(p => p.pnx + " " + sheet.scores[p.pnx][r] + (sheet.winners[r] === p.pnx ? "*" : "")).join(", ");
  const text = id => $(id).textContent;
  const seen = id => !$(id).classList.contains("hidden");
`;
async function page(body) {
  const r = await send("Runtime.evaluate",
    { expression: `(async () => { ${HELPERS} ${body} })()`, awaitPromise: true, returnByValue: true }, session);
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description?.split("\n")[0] || "page error");
  return r.result.value;
}
async function until(what, test) {
  const end = Date.now() + 10000;
  for (;;) {
    if (await test().catch(() => false)) return;
    if (Date.now() > end) throw new Error(`waited 10 s for: ${what}`);
    await new Promise(r => setTimeout(r, 20));
  }
}
// A fresh opening of the app, as from its icon.
async function openApp() {
  ({ targetId: target } = await send("Target.createTarget", { url: "about:blank" }));
  ({ sessionId: session } = await send("Target.attachToTarget", { targetId: target, flatten: true }));
  await send("Emulation.setFocusEmulationEnabled", { enabled: true }, session);
  await send("Page.enable", {}, session);
  // The questions the app asks, and the answer it gets.
  await send("Page.addScriptToEvaluateOnNewDocument",
    { source: "window.questions = []; window.answer = true; window.confirm = q => { questions.push(q); return answer; };" }, session);
  const { errorText } = await send("Page.navigate", { url: URL_ }, session);
  if (errorText) throw new Error(`the app did not open: ${errorText}`);
  await until("the page to load", () => page(`return document.readyState === "complete" && location.href.startsWith("${URL_}")`));
}
const closeApp = () => send("Target.closeTarget", { targetId: target });
const reopen = async () => { await closeApp(); await openApp(); };
const cleanStart = async () => { await page("localStorage.clear()"); await reopen(); };

// ---- The harness -----------------------------------------------------------
let passed = 0, failed = 0;
function same(got, want, what = "") {
  const a = JSON.stringify(got), b = JSON.stringify(want);
  if (a !== b) throw new Error(`${what && what + ": "}expected ${b}, got ${a}`);
}
async function test(name, body) {
  try { await body(); passed += 1; console.log("PASS ", name); }
  catch (e) { failed += 1; console.log("FAIL ", name, "\n        ", e.message); }
  down = false;   // a test that failed with the signal off must not spoil the next
}
const entryTest = (name, body) => test(name, async () => { await cleanStart(); await body(); });

try {
  await startChrome();

  // ---- A phone that has the version from before the offline copy --------------
  changed = {
    "index.html": '<!doctype html><script src="three-thirteen.js"></script><script src="saved-games.js"></script>',
    "three-thirteen.js": "const OLD = true;", "saved-games.js": "const OLDER = true;",
  };
  await openApp();
  changed = {};
  await test("the first offline version never runs with scripts from the version before it", async () => {
    await reopen();
    same(await page(`return [typeof ScoreSheet, typeof restoreCurrent, text("error")]`), ["function", "function", ""]);
  });

  // ---- The file list ---------------------------------------------------------
  await test("sw.js lists every file the page loads, and each one exists", async () => {
    const listed = JSON.parse(fileText("sw.js").match(/const FILES = (\[[^\]]*\])/)[1]);
    const loaded = [...fileText("index.html").matchAll(/<(?:script|link|img)[^>]+(?:src|href)="([^"?]+)/g)].map(m => m[1]);
    same(loaded.length >= 3, true, "files found in the page");
    same(loaded.filter(f => !listed.includes(f)), [], "missing from sw.js");
    same(listed.filter(f => f !== "./" && !existsSync(join(folder, f))), [], "listed but not there");
  });

  // ---- Entering a round ------------------------------------------------------
  await entryTest("a round opens with nobody picked, and records nothing until someone is", async () => {
    same(await page(`begin(FOUR); const before = [$("winner").value, order()]; tap("record");
      return [before, sheet.winners[3], /Pick who went out first/.test(text("entryerr"))]`), [["", ""], null, true]);
  });
  await entryTest("the boxes follow the seating order, from the player after the one who went out", async () => {
    same(await page(`begin(FOUR); pick("BB"); return order()`), "CC DD AA");
    same(await page(`pick("DD"); return order()`), "AA BB CC");
  });
  await entryTest("a recorded round is stored, and the line says what was stored", async () => {
    same(await page(`begin(FOUR); pick("BB"); fill({ CC: 12, DD: 30, AA: 7 }); tap("record");
      return [row(3), text("entrymsg"), questions]`),
      ["AA 7, BB 0*, CC 12, DD 30", "Recorded 3 cards: Ann 7, Bob 0*, Cal 12, Dee 30. Next: 4 cards.", []]);
  });
  await entryTest("a second quick tap records nothing, and the line stays", async () => {
    same(await page(`begin(FOUR); pick("BB"); fill({ CC: 12, DD: 30, AA: 7 }); tap("record"); tap("record"); tap("record");
      return [row(3), sheet.winners[4], text("entrymsg").startsWith("Recorded 3 cards")]`),
      ["AA 7, BB 0*, CC 12, DD 30", null, true]);
  });
  await entryTest("a second quick tap after the eleventh round changes nothing", async () => {
    same(await page(`begin(FOUR);
      for (const r of ROUNDS) { pick("BB"); fill({ CC: r, DD: 30, AA: 7 }); tap("record"); }
      const all = () => ROUNDS.map(row).join("|"); const before = all(), said = text("entrymsg"); tap("record");
      return [before === all(), said === text("entrymsg"), /All rounds are in/.test(said), listGameKeys().length]`),
      [true, true, true, 1]);
  });
  await entryTest("a reopened round shows the right player out first; one correction changes one score", async () => {
    same(await page(`begin(FOUR); pick("BB"); fill({ CC: 12, DD: 30, AA: 7 }); tap("record");
      round(3); const shown = [$("winner").value, boxes().map(b => b.value)];
      fill({ CC: 20 }); tap("record"); return [shown, row(3)]`),
      [["BB", ["12", "30", "7"]], "AA 7, BB 0*, CC 20, DD 30"]);
  });
  await entryTest("typing replaces a score, and a box that is only tapped keeps it", async () => {
    same(await page(`begin(FOUR); pick("BB"); fill({ CC: 7, DD: 30, AA: 9 }); fill({ CC: 5 });
      box("DD").focus(); const gray = [box("DD").value, box("DD").placeholder]; box("DD").blur();
      const after = box("DD").value; box("AA").focus(); tap("record"); return [gray, after, row(3)]`),
      [["", "30"], "30", "AA 9, BB 0*, CC 5, DD 30"]);
  });
  await entryTest("typed scores survive a change of who went out, and changing back", async () => {
    same(await page(`begin(FOUR); pick("BB"); fill({ CC: 12, DD: 30, AA: 7 });
      pick("CC"); const other = [order(), boxes().map(b => b.value)];
      pick("BB"); return [other, boxes().map(b => b.value)]`),
      [["DD AA BB", ["30", "7", ""]], ["12", "30", "7"]]);
  });
  await entryTest("typed scores survive a change of round, and a look at an entered one", async () => {
    same(await page(`begin(FOUR); pick("BB"); fill({ CC: 12, DD: 30, AA: 7 }); tap("record");
      pick("AA"); fill({ BB: 1, CC: 2, DD: 3 });
      round(6); const moved = [$("winner").value, boxes().map(b => b.value)];
      round(3); fill({ CC: 13 }); tap("record");
      return [moved, row(3), $("round").value, $("winner").value, boxes().map(b => b.value)]`),
      [["AA", ["1", "2", "3"]], "AA 7, BB 0*, CC 13, DD 30", "4", "AA", ["1", "2", "3"]]);
  });
  await entryTest("in a reopened round, moving the 0* asks for the score that was never known", async () => {
    same(await page(`begin(FOUR); pick("BB"); fill({ CC: 12, DD: 30, AA: 7 }); tap("record");
      round(3); pick("AA"); const b = box("BB").value; tap("record");
      const asked = questions.slice(); round(3); fill({ BB: 9 }); tap("record"); return [b, asked, row(3)]`),
      ["", ["No score for Bob. Record 0?"], "AA 0*, BB 9, CC 12, DD 30"]);
  });
  await entryTest("an empty box is asked about by name; no stores nothing, yes stores 0, a typed 0 is not empty", async () => {
    same(await page(`begin(FOUR); pick("BB"); fill({ DD: 0 }); answer = false; tap("record"); const no = sheet.winners[3];
      answer = true; tap("record"); const yes = row(3), asked = questions.slice();
      pick("BB"); fill({ CC: 0, DD: 0, AA: 0 }); tap("record"); return [no, yes, asked, questions.length]`),
      [null, "AA 0, BB 0*, CC 0, DD 0", Array(2).fill("No score for Cal, Ann. Record 0?"), 2]);
  });
  await entryTest("a score that is not a whole number is refused, and the round is not half changed", async () => {
    same(await page(`begin(FOUR); pick("BB"); fill({ CC: 12, DD: 30, AA: 7 }); tap("record"); round(3);
      fill({ CC: 99 }); box("AA").focus(); box("AA").value = "-3"; tap("record");
      return [row(3), /Ann's score must be a whole number/.test(text("entryerr"))]`), ["AA 7, BB 0*, CC 12, DD 30", true]);
  });
  // A number box that holds "-" or "1e" reads as empty. A real keyboard can type that.
  await entryTest("junk in a box is refused: it passes neither for an empty box nor for the old score", async () => {
    const refused = "Cal's score must be a whole number, 0 or more.", onRecord = "AA 7, BB 0*, CC 12, DD 30";
    same(await page(`begin(FOUR); pick("BB"); fill({ DD: 30, AA: 7, CC: "-" }); tap("record");
      const typing = [sheet.winners[3], questions.length, text("entryerr")];
      box("DD").focus(); tap("record"); const left = [sheet.winners[3], questions.length, text("entryerr")];
      fill({ CC: 12 }); tap("record"); round(3);
      fill({ CC: "1e" }); tap("record"); const overOld = [row(3), $("round").value, text("entryerr")];
      box("DD").focus(); tap("record"); const overOldLeft = [row(3), $("round").value, text("entryerr")];
      box("CC").focus(); box("DD").focus(); const back = box("CC").value; tap("record");
      return [typing, left, overOld, overOldLeft, back, row(3), $("round").value]`),
      [[null, 0, refused], [null, 0, refused], [onRecord, "3", refused], [onRecord, "3", refused], "12", onRecord, "4"]);
  });
  // A nickname typed in quotes once cut the player's handle short on the page,
  // and no round of that game could be entered.
  await entryTest("a name with a quote mark, an angle bracket or an ampersand plays like any other", async () => {
    same(await page(`begin(['Ann "Annie"', "<b>Bob Baker", "Cal &Cole"]); const ps = state.players.map(p => p.pnx);
      pick(ps[1]); const boxOrder = order(); fill({ [ps[2]]: 12, [ps[0]]: 7 }); tap("save"); tap("record");
      $("editplayer").value = ps[0]; $("editscore").value = "8"; tap("applyedit");
      return [ps, boxOrder, row(3), text("fixmsg"), [...$("winner").options].map(o => o.textContent),
        [...$("grid").querySelectorAll("tbody td:first-child")].map(td => td.textContent), $("grid").querySelector("tbody td").title,
        text("standings"), /A", <B, C&$/.test(text("gamelist").trim())]`),
      [['A"', "<B", "C&"], 'C& A"', 'A" 8, <B 0*, C& 12', "Fixed. 3 cards: Ann 8, <b>Bob 0*, Cal 12.",
        ["Pick a player", 'Ann (A")', "<b>Bob (<B)", "Cal (C&)"], ['A"', "<B", "C&"], 'Ann "Annie"',
        "<b>Bob — 0Ann — 8Cal — 12", true]);
  });

  // ---- Fix a round -----------------------------------------------------------
  await entryTest("under Change a score the player stays picked, and the line says what is stored", async () => {
    same(await page(`begin(FOUR); pick("BB"); fill({ CC: 12, DD: 30, AA: 7 }); tap("record");
      $("editplayer").value = "DD"; $("editscore").value = "31"; tap("applyedit");
      const kept = $("editplayer").value; $("editscore").value = "32"; tap("applyedit");
      return [kept, row(3), text("fixmsg")]`),
      ["DD", "AA 7, BB 0*, CC 12, DD 32", "Fixed. 3 cards: Ann 7, Bob 0*, Cal 12, Dee 32."]);
  });
  await entryTest("a fix leaves the round being typed alone, and redraws an open old round", async () => {
    same(await page(`begin(FOUR); pick("BB"); fill({ CC: 12, DD: 30, AA: 7 }); tap("record");
      pick("CC"); fill({ DD: 1, AA: 2 });
      $("winplayer").value = "AA"; $("winoldscore").value = "8"; tap("applywinner");
      const typing = [$("round").value, $("winner").value, boxes().map(b => b.value)];
      round(3); $("editplayer").value = "CC"; $("editscore").value = "14"; tap("applyedit");
      const redrawn = [$("winner").value, box("CC").value]; tap("record");
      return [typing, redrawn, row(3)]`),
      [["4", "CC", ["1", "2", ""]], ["AA", "14"], "AA 0*, BB 8, CC 14, DD 30"]);
  });
  await entryTest("a bad number in a fix changes nothing", async () => {
    same(await page(`begin(FOUR); pick("BB"); fill({ CC: 12, DD: 30, AA: 7 }); tap("record");
      $("winplayer").value = "AA"; $("winoldscore").value = "-4"; tap("applywinner");
      $("editplayer").value = "CC"; $("editscore").value = "1.5"; tap("applyedit");
      return [row(3), text("fixerr") !== ""]`), ["AA 7, BB 0*, CC 12, DD 30", true]);
  });

  // ---- The game in progress --------------------------------------------------
  await entryTest("every recorded round comes back after the app is closed", async () => {
    await page(`begin(FOUR)`);
    for (const r of [3, 4, 5]) {
      await page(`pick("BB"); fill({ CC: ${r}, DD: 30, AA: 7 }); tap("record")`);
      await reopen();
      same(await page(`return [seen("entry"), row(${r}), $("round").value]`),
        [true, `AA 7, BB 0*, CC ${r}, DD 30`, String(r + 1)]);
    }
  });
  await test("and after the whole browser is quit", async () => {
    await quitChrome(); await startChrome(); await openApp();
    same(await page(`return [seen("entry"), row(5)]`), [true, "AA 7, BB 0*, CC 5, DD 30"]);
  });
  await entryTest("a finished game is saved once, and a later fix reaches it, also after a reopening", async () => {
    await page(`begin(FOUR); for (const r of ROUNDS) { pick("BB"); fill({ CC: 5, DD: 30, AA: 7 }); tap("record"); }`);
    await reopen();
    const fix = n => `$("editround").value = "13"; $("editround").onchange(); $("editplayer").value = "CC";
      $("editscore").value = "${n}"; tap("applyedit");`;
    same(await page(`const k = listGameKeys(); ${fix(40)}
      return [k.length, listGameKeys().length, loadGame(k[0]).scores.CC[13], sheet.scores.CC[13]]`), [1, 1, 40, 40]);
    same(await page(`deleteGame(listGameKeys()[0]); ${fix(41)} return [listGameKeys().length, sheet.scores.CC[13]]`), [0, 41]);
  });
  // THE "SAVE GAME" BUTTON. It once made one more copy at every tap, also of a
  // game that had saved itself, and the list did not show the copy until later.
  const ALL = `for (const r of ROUNDS) { pick("BB"); fill({ CC: 5, DD: 30, AA: 7 }); tap("record"); }`;
  const LISTED = `JSON.stringify([...$("gamelist").querySelectorAll("[data-view]")].map(b => b.dataset.view)) === JSON.stringify(listGameKeys())`;
  const FIX40 = `$("editround").value = "13"; $("editround").onchange(); $("editplayer").value = "CC";
    $("editscore").value = "40"; tap("applyedit");`;
  await entryTest("Save game on a finished game makes no second copy and says so, also after a reopening", async () => {
    await page(`begin(FOUR); ${ALL}`);
    same(await page(`const k = listGameKeys(); tap("save"); tap("save");
      return [k.length, listGameKeys().length, text("savemsg") === "Already saved as " + k[0]]`), [1, 1, true]);
    await reopen();
    same(await page(`const k = listGameKeys(); tap("save");
      return [listGameKeys().length, text("savemsg") === "Already saved as " + k[0]]`), [1, true]);
  });
  await entryTest("Save game in the middle of a game shows its copy in the list at once, and the game goes on apart from it", async () => {
    same(await page(`begin(FOUR); pick("BB"); fill({ CC: 5, DD: 30, AA: 7 }); tap("record"); tap("save");
      const k = listGameKeys(); return [k.length, ${LISTED}, text("savemsg") === "Saved as " + k[0]]`), [1, true, true]);
    same(await page(`pick("BB"); fill({ CC: 5, DD: 30, AA: 7 }); tap("record");
      return [sheet.winners[4], loadGame(listGameKeys()[0]).winners[4]]`), ["BB", null]);
  });
  await entryTest("a finished game whose saved copy was deleted is saved again by the button, once, and a later fix reaches it", async () => {
    // A copy made after the first round takes the letter a, so the finished game is saved as b.
    // With both deleted, the button's copy is a again: another name than the one the game was tied to.
    same(await page(`begin(FOUR); pick("BB"); fill({ CC: 5, DD: 30, AA: 7 }); tap("record"); tap("save");
      for (const r of ROUNDS.slice(1)) { pick("BB"); fill({ CC: 5, DD: 30, AA: 7 }); tap("record"); }
      const two = listGameKeys().length; for (const k of listGameKeys()) deleteGame(k); tap("save"); tap("save");
      const k = listGameKeys(); return [two, k.length, ${LISTED}, text("savemsg") === "Already saved as " + k[0]]`), [2, 1, true, true]);
    await reopen();
    same(await page(`${FIX40} const k = listGameKeys(); return [k.length, loadGame(k[0]).scores.CC[13]]`), [1, 40]);
  });
  await entryTest("a game finished on a full phone is saved by the button, and a later fix makes no second copy", async () => {
    same(await page(`begin(FOUR); const real = Storage.prototype.setItem; const most = ROUNDS.slice(0, -1);
      for (const r of most) { pick("BB"); fill({ CC: 5, DD: 30, AA: 7 }); tap("record"); }
      Storage.prototype.setItem = () => { throw new Error("The quota has been exceeded."); };
      pick("BB"); fill({ CC: 5, DD: 30, AA: 7 }); tap("record"); Storage.prototype.setItem = real;
      const none = listGameKeys().length; tap("save"); ${FIX40}
      const k = listGameKeys(); return [none, k.length, loadGame(k[0]).scores.CC[13]]`), [0, 1, 40]);
  });
  await entryTest("and after the button the whole game is on the phone: a force-quit loses no round", async () => {
    await page(`begin(FOUR); const real = Storage.prototype.setItem;
      for (const r of ROUNDS.slice(0, -1)) { pick("BB"); fill({ CC: 5, DD: 30, AA: 7 }); tap("record"); }
      Storage.prototype.setItem = () => { throw new Error("The quota has been exceeded."); };
      pick("BB"); fill({ CC: 5, DD: 30, AA: 7 }); tap("record"); Storage.prototype.setItem = real; tap("save")`);
    await reopen();
    same(await page(`return [ROUNDS.filter(r => sheet.winners[r] !== null).length, listGameKeys().length]`), [11, 1]);
  });
  await entryTest("New game ends it for good, and keeps the saved games", async () => {
    await page(`begin(FOUR); pick("BB"); fill({ CC: 5, DD: 30, AA: 7 }); tap("record"); tap("save"); tap("newgame")`);
    await reopen();
    same(await page(`return [seen("setup"), seen("entry"), listGameKeys().length]`), [true, false, 1]);
  });
  await entryTest("a damaged game is reported, and saved games are not touched", async () => {
    await page(`begin(FOUR); pick("BB"); fill({ CC: 5, DD: 30, AA: 7 }); tap("record"); tap("save");
      localStorage.setItem("three-thirteen-current", "{half a game")`);
    await reopen();
    same(await page(`return [seen("setup"), /could not be read back/.test(text("error")), listGameKeys().length]`), [true, true, 1]);
  });
  await entryTest("a full phone is reported, and the game goes on", async () => {
    same(await page(`begin(FOUR); const real = Storage.prototype.setItem;
      Storage.prototype.setItem = () => { throw new Error("The quota has been exceeded."); };
      pick("BB"); fill({ CC: 5, DD: 30, AA: 7 }); tap("record"); Storage.prototype.setItem = real;
      return [row(3), $("round").value, /could not store the game/.test(text("entryerr"))]`),
      ["AA 7, BB 0*, CC 5, DD 30", "4", true]);
  });
  await entryTest("New game still works on a phone that refuses storage, and says so", async () => {
    same(await page(`begin(FOUR); const real = Storage.prototype.removeItem;
      Storage.prototype.removeItem = () => { throw new Error("The operation is insecure."); };
      tap("newgame"); Storage.prototype.removeItem = real;
      return [seen("setup"), seen("entry"), /could not remove the stored game/.test(text("error"))]`), [true, false, true]);
  });

  // ---- Many games against a second set of books --------------------------------
  await entryTest("60 random games of 2 to 8 players: the app and a separate tally never differ", async () => {
    const result = await page(`
      let seed = 1219; const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 2147483648 * n); };
      const NAMES = ["Ann Able", "Bob Baker", "Cal Cole", "Dee Dunn", "Eve Else", "Flo Ford", "Gus Gray", "Hal Hart"];
      let rounds = 0, fixes = 0, reopened = 0;
      for (let g = 0; g < 60; g++) {
        begin(NAMES.slice(0, 2 + rnd(7)));
        const ps = state.players.map(p => p.pnx), book = {};
        const check = where => { for (const r in book) for (const p of ps)
          if (sheet.scores[p][r] !== book[r].s[p] || sheet.winners[r] !== book[r].w ||
              restoreCurrent().sheet.scores[p][r] !== book[r].s[p]) throw new Error(where + ", game " + g + ", round " + r + ", " + p); };
        for (const r of ROUNDS) {
          const w = ps[rnd(ps.length)], s = {};
          for (const p of ps) s[p] = p === w ? 0 : rnd(60);
          if (rnd(4) === 0) pick(ps[rnd(ps.length)]);          // a wrong pick first
          pick(w);
          const typed = { ...s }; delete typed[w]; fill(typed);
          tap("record"); if (rnd(5) === 0) tap("record");
          book[r] = { w, s }; rounds++; check("record");
          const old = 3 + rnd(r - 2), b = book[old], others = ps.filter(p => p !== b.w), who = others[rnd(others.length)], n = rnd(60);
          const act = rnd(4);
          if (act === 0) { round(old); fill({ [who]: n }); tap("record"); b.s[who] = n; reopened++; }
          if (act === 1) { $("editround").value = old; $("editround").onchange(); $("editplayer").value = who;
            $("editscore").value = n; tap("applyedit"); b.s[who] = n; fixes++; }
          if (act === 2) { $("winround").value = old; $("winround").onchange(); $("winplayer").value = who;
            $("winoldscore").value = n; tap("applywinner"); b.s[b.w] = n; b.s[who] = 0; b.w = who; fixes++; }
          check("change " + act);
        }
        const saved = loadGame(listGameKeys().pop());
        for (const r in book) for (const p of ps) if (saved.scores[p][r] !== book[r].s[p]) throw new Error("saved game " + g);
        deleteGame(listGameKeys().pop()); tap("newgame");
      }
      return { rounds, questions: questions.length, mixed: fixes > 100 && reopened > 100 }`);
    same(result, { rounds: 660, questions: 0, mixed: true });
  });

  // ---- No signal, updates, and the way back ------------------------------------
  // Put other files on the server, as a publish does. An opening goes on
  // fetching for a moment after it has loaded, so this waits for the server to
  // fall quiet first. Without the wait, the last opening's refresh could store
  // part of the new version, and "a version with one more file" then failed
  // now and then.
  const publish = async files => {
    while (Date.now() - lastAsk < 250) await new Promise(r => setTimeout(r, 25));
    changed = files;
  };
  const ready = () => until('"ready offline"', () => page(`return /ready offline/.test(document.body.textContent)`));
  const stored = name => page(`return (await (await (await caches.open("three-thirteen-app")).match("${name}")).text())`);
  const title = () => page(`return document.title`);
  const version = n => fileText("index.html").replace("<title>Three Thirteen</title>", `<title>Version ${n}</title>`);
  const arrives = n => until(`version ${n} to be stored`, async () => (await stored("index.html")).includes(`Version ${n}<`));

  await entryTest("with no signal the app opens, records a round, and opens again", async () => {
    await ready(); await page(`begin(FOUR)`);
    down = true; await reopen();
    await page(`pick("BB"); fill({ CC: 5, DD: 30, AA: 7 }); tap("record")`);
    await reopen(); await ready();
    same(await page(`return [row(3), $("build").textContent !== ""]`), ["AA 7, BB 0*, CC 5, DD 30", true]);
    down = false;
  });
  await test("a new version is fetched at one opening and used at the next", async () => {
    await publish({ "index.html": version(2) });
    await reopen(); same(await title(), "Three Thirteen"); await arrives(2);
    await reopen(); same(await title(), "Version 2");
  });
  await test("a half-published version is refused, whole", async () => {
    await publish({ "index.html": version(3), "saved-games.js": null }); asked = [];
    await reopen();
    await until("the refused file to be asked for", async () => asked.includes("saved-games.js"));
    await reopen(); await ready();
    same([await title(), (await stored("index.html")).includes("Version 2<")], ["Version 2", true]);
  });
  await test("a broken app file can't keep a phone from getting the repair", async () => {
    await publish({ "index.html": version(4), "three-thirteen.js": "this is not a program" });
    await reopen(); await arrives(4);
    await reopen(); same(await page(`return typeof ScoreSheet`).catch(() => "broken"), "undefined");
    await publish({ "index.html": version(5) });
    await reopen(); await arrives(5);
    await reopen(); same(await page(`return [document.title, typeof ScoreSheet]`), ["Version 5", "function"]);
  });
  await test("a version with one more file arrives whole, and works with no signal", async () => {
    await publish({
      "index.html": version(6).replace('<script src="saved-games.js', '<script src="extra.js"></script>\n<script src="saved-games.js'),
      "extra.js": "const EXTRA = 6;",
      "sw.js": fileText("sw.js").replace('"saved-games.js"', '"saved-games.js", "extra.js"'),
    });
    await reopen(); await arrives(6);
    await closeApp(); down = true; await openApp();
    same(await page(`return [document.title, EXTRA]`), ["Version 6", 6]);
    down = false;
  });
  const settled = () => page(`const r = await navigator.serviceWorker.getRegistration(); return !r.installing && !r.waiting`);
  await test("a stored copy that can't be read does not keep the app from opening, with a signal", async () => {
    // sw.js as it is, except that reading the stored copy now fails.
    await publish({ "index.html": version(7),
      "sw.js": 'Cache.prototype.match = () => Promise.reject(new Error("storage broken"));\n' + fileText("sw.js") });
    try {
      await reopen(); await arrives(7); await until("that sw.js to take over", settled);
      await reopen();
      same(await page(`return [document.title, typeof ScoreSheet]`), ["Version 7", "function"]);
    } finally {
      // Back to sw.js as it is, for the tests that follow.
      await publish({});
      await reopen().catch(() => {});
      await until("sw.js as it is to take over", async () =>
        (await stored("index.html")).includes("<title>Three Thirteen<") && await settled());
    }
  });
  await test("the way back out: the stored copy goes, the older page comes back, the games stay", async () => {
    const games = await page(`return JSON.stringify(localStorage)`);
    await publish({ "sw.js": fileText("sw-backout.js"), "index.html": "<!doctype html><title>The older page</title>" });
    await reopen();
    await until("the stored copy to go", () => page(`return !(await caches.keys()).length && !(await navigator.serviceWorker.getRegistrations()).length`));
    await reopen();
    same([await title(), (await page(`return JSON.stringify(localStorage)`)) === games && games.length > 100], ["The older page", true]);
  });
} finally {
  chrome?.kill(); server.close(); server.closeAllConnections();
  await once(chrome, "exit").catch(() => {});
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
console.log(`${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;

/* Kurenai OS — smoke262.test.js
   Mind's three memory labs, tried on yourself (docs/mind-plan.md §8.1, §8.2, frame 32v;
   invariants 76, 111, 137, 141, 166).

   The claims:

     A · THE WORDS. Four lists of 15 different words; no word on a list can be taken for another.
         Scoring forgives case, spaces, accents and a plural slip, counts a repeat once, and says
         which words were not on the list.
     B · THE SCENE. Neither scene holds any of its false details, and each holds all its true ones; a
         slipped question carries its detail and the plain one does not. Every try slips in three of
         six, whichever they are, and tests all twelve statements.
     C · THE BINS, by hand-worked numbers: only a card seen before and brought back a day or more later
         counts; Again is forgotten; a bin under 10 has no figure; 100% only when it is.
     D · LOW DATA. How many more it needs, worked by hand; below it no figure of yours is drawn.
     E · THE VIEWS. Nothing starts by itself; the words come one at a time, Pause and Stop work, the
         results say what was scored; the scene's reveal says what was done and marks each detail.
     F · THE TIMER STOPS when the page is left, redrawn or hidden, and a redraw comes back paused.
     G · NOTHING IS KEPT: no state, no storage, no session, no change to the review log.
     H · WHERE IT OPENS: the desk, #/mind/memory[/<lab>], and in place from a lesson's block.
     I · THE KEYBOARD AND THE FINGER, in a real Chrome: a scene from Start to its reveal by Tab and
         Enter; every control at least 44px on a coarse pointer; nothing wider than a phone.

   Run: node tools/smoke262.test.js                                                            */
"use strict";
const fs = require("fs"), path = require("path"), http = require("http");
const { boot, ROOT } = require("./lib/app-harness");
const { findChrome, launch } = require("./lib/chrome");
const Y = require("../js/labs/memory.js");

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }

let app, K, doc, win;
const ui = (hook, root) => (root || doc).querySelector("[data-ui~='" + hook + "']");
const all = (hook, root) => [...(root || doc).querySelectorAll("[data-ui~='" + hook + "']")];
const text = (n) => (n ? n.textContent.replace(/\s+/g, " ").trim() : "");
const phase = () => ui("mind.self").getAttribute("data-phase");
const open = (id) => { K.show("home"); K.show("mind", { page: "memory", id }); };
/* a random source that gives the same run every time */
function seeded(s) { s = 48271 * s % 2147483647; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

/* ---------------- A ---------------- */
step("A · four lists of 15 plain words, none to be mistaken for another", () => {
  eq(Y.LISTS.length, 4, "lists");
  Y.LISTS.forEach((l, n) => {
    eq(l.length, 15, "list " + n);
    l.forEach((w, i) => { assert(/^[a-z]{3,10}$/.test(w) && !/s$/.test(w), w + " is plain and singular"); l.slice(i + 1).forEach((v) => assert(!Y.same(w, v), w + " / " + v)); });
  });
  const flat = Y.LISTS.flat(); eq(new Set(flat).size, 60, "a second list shares no word with the first");
  const s = Y.shuffle(Y.LISTS[0], seeded(7)); eq(s.slice().sort(), Y.LISTS[0].slice().sort(), "a shuffle keeps every word"); assert(s.join() !== Y.LISTS[0].join(), "and moves them");
});
const L = Y.LISTS[0];   /* candle river button ladder pepper | violin carpet tunnel pencil garden | helmet magnet acorn statue lemon */
step("A · scoring forgives case, spaces, numbering, accents and plural slips", () => {
  const r = Y.score(L, "  CANDLE \n2. Rivers\n\n can dle\nlémon\nviolin, carpets; tunnel");
  eq(r.thirds, [2, 3, 1], "by place"); eq(r.n, 6, "in all"); eq(r.repeats, 1, "candle twice is one word"); eq(r.extra, [], "nothing extra");
  eq(r.got.map((g, i) => (g ? i : -1)).filter((i) => i >= 0), [0, 1, 5, 6, 7, 14], "which places");
  assert(Y.same("daisy", "daisies") && Y.same("knives", "knife") && Y.same("boxes", "box") && Y.same("shelf", "shelves") && Y.same("toy", "toys"), "plurals both ways");
  assert(!Y.same("cat", "cart") && !Y.same("", "s") && !Y.same("mug", "magnet"), "and nothing else");
});
step("A · intrusions, repeats of them, several words on a line, nothing at all", () => {
  const r = Y.score(L, "teapot\nTeapots\ncondal\nriver button zebra\nold shoe");
  eq(r.extra, ["teapot", "condal", "zebra", "old shoe"], "each said once, as typed"); eq(r.thirds, [2, 0, 0], "the line of three words is read word by word"); eq(r.repeats, 1, "teapots again");
  eq([Y.score(L, "").n, Y.score(L, null).n, Y.score(L, " \n 12 \n -").extra.length], [0, 0, 0], "an empty page");
  eq(Y.score(L, "a candle and the river\npepper / violin & acorn").extra, [], "small words between them are not words of yours");
  const full = Y.score(L, L.slice().reverse().join("\n")); eq([full.n, full.thirds], [15, [5, 5, 5]], "all of them, in any order");
});

step("A · one slip in the spelling still counts, is said, and never turns into another word", () => {
  const r = Y.score(L, "candel\nrivver\nbuton\nladdar\npeppars\ncandle\nvoilin\nhandle\nlemur\nmagent");
  eq([r.thirds, r.n], [[5, 1, 1], 7], "swapped, too many, missing, wrong, in a plural");
  eq(r.slips, [["candel", "candle"], ["rivver", "river"], ["buton", "button"], ["laddar", "ladder"], ["peppars", "pepper"], ["voilin", "violin"], ["magent", "magnet"]], "each beside the word it was read as");
  eq([r.repeats, r.extra], [1, ["handle", "lemur"]], "the right spelling after it is a repeat; another first letter and two slips are other words");
  const flat = Y.LISTS.flat(), blank = Array(14).fill("zzzzzzzz");
  flat.forEach((a) => flat.forEach((b) => { if (a !== b) eq(Y.score([a].concat(blank), b).n, 0, b + " is not taken for " + a); }));
});

/* ---------------- B ---------------- */
step("B · every false detail is absent, every true one present, and only a slipped question says it", () => {
  eq(Y.SCENES.length, 2, "two scenes");
  Y.SCENES.forEach((s) => {
    const t = s.text.join(" ");
    eq([s.ask.length, s.real.length], [6, 6], s.id);
    s.ask.forEach((a) => {
      a.key.forEach((k) => assert(!t.toLowerCase().includes(k), s.id + ": the scene must not say " + k));
      assert(a.slip.includes(a.said) && !a.plain.includes(a.said), a.plain);
      assert(a.key.some((k) => a.slip.toLowerCase().includes(k)), a.slip + " carries its detail");
      a.key.forEach((k) => assert(!a.plain.toLowerCase().includes(k), a.plain + " says " + k));
      eq(new Set(a.o).size, 3, "three answers");
    });
    s.real.forEach((r) => assert(t.includes(r[1]), s.id + ": " + r[1]));
    /* a question must not give away a true statement of the test */
    s.real.forEach((r) => s.ask.forEach((a) => assert(!(a.plain + a.slip).includes(r[1]), a.plain + " gives away " + r[1])));
  });
});
step("B · each try slips in three of the six, all six in turn, and the tally counts them", () => {
  const seen = new Set();
  Y.SCENES.forEach((s) => { for (let k = 1; k <= 200; k++) {
    const d = Y.deal(s, seeded(k * 31));
    eq([d.slipped.length, new Set(d.slipped).size, d.asks.length, d.test.length], [3, 3, 6, 12], "a deal");
    d.asks.forEach((a) => assert(a.q === (d.slipped.includes(a.i) ? s.ask[a.i].slip : s.ask[a.i].plain), "the right wording"));
    eq(d.test.filter((x) => x.kind === "slipped").map((x) => x.i).sort(), d.slipped, "the test asks about them");
    d.slipped.forEach((i) => seen.add(s.id + i));
  } });
  eq(seen.size, 12, "every detail is slipped in on some try");
  const d = Y.deal(Y.SCENES[0], seeded(5)), said = (f) => Y.tally(d, d.test.map(f)), n = (r) => [r.caught, r.guessed, r.right];
  eq([n(said(() => true)), n(said(() => false)), n(said((x) => x.kind !== "never"))], [[3, 3, 6], [0, 0, 0], [3, 0, 6]], "yes to all, no to all, caught by the questions alone");
});

/* ---------------- C, D ---------------- */
const row = (el, g, o) => Object.assign({ key: "maths:P1.1:" + (o && o.c || 0), g, el, s0: 3, d0: 5, day: "2026-12-01", ts: 1 }, o || {});
const many = (n, ok, el) => Array.from({ length: n }, (_, i) => row(el, i < ok ? 3 : 1, { c: i % 5, ts: i }));
step("C · the bins, by hand", () => {
  /* 12 at one day, 9 of them remembered (75%); 10 at two and three days, all; 9 at a week: too few; 11 at 22 days, 1 remembered (9%) */
  const b = Y.bins([].concat(many(12, 9, 1), many(5, 5, 2), many(5, 5, 3), many(9, 8, 7), many(11, 1, 22)));
  eq(b.bins.map((x) => [x.n, x.ok, x.pct]), [[12, 9, 75], [10, 10, 100], [9, 8, null], [0, 0, null], [11, 1, 9]], "each bin");
  eq([b.n, b.ok, b.pct, b.cards], [42, 28, 67, 5], "in all: 28 of 42");
  eq([[1, 0], [3, 1], [4, 2], [7, 2], [8, 3], [21, 3], [22, 4], [900, 4]].map(([d, i]) => Y.bins([row(d, 3)]).bins.findIndex((x) => x.n) === i), Array(8).fill(true), "the edges");
  eq([1, 2, 3, 4].map((g) => Y.bins([row(5, g)]).ok), [0, 1, 1, 1], "Again is forgotten; Hard, Good and Easy are remembered");
  eq([Y.pct(299, 300), Y.pct(1, 300), Y.pct(300, 300), Y.pct(0, 300), Y.pct(0, 0)], [99, 1, 100, 0, null], "never rounded to certainty");
});
step("C · what is not a test of keeping is not counted", () => {
  const no = [row(0, 3), row(0.4, 3), row(5, 3, { s0: null }), row(5, 3, { key: "q:maths:P1.1:1" }), row(5, 3, { key: "e:it:B1:1" }), row(5, 3, { key: "x:maths:4" }), row(null, 3), row(5, 9), null];
  eq(Y.bins(no).n, 0, "same day, first looks, questions, redo items, rubbish");
  eq(Y.bins([row(5, 3), row(5, 3, { key: "mind:validity:0" }), row(5, 3, { key: "code:C1:2" }), row(5, 3, { key: "ja:kana:a" })]).n, 4, "every space's cards are");
  eq(Y.bins(null).n, 0, "no log at all");
});
step("D · how many more it needs, by hand", () => {
  const need = (...r) => Y.needs(Y.bins([].concat(...r)));
  eq(need([]), 30, "nothing yet"); eq(need(many(12, 9, 1), many(6, 6, 3)), 12, "18 so far: 12 more, and two gaps by then");
  eq(need(many(28, 20, 1)), 10, "28 at one gap: a second gap needs 10"); eq(need(many(60, 50, 1), many(9, 9, 5)), 1, "one short at the second gap");
  eq(need(many(20, 15, 1), many(10, 9, 3)), 0, "30, and two gaps with 10"); eq(need(Array.from({ length: 40 }, (_, i) => row(i % 2 ? 1 : 5, 3))), 2, "one card over and over is not enough");
});

/* ---------------- E ---------------- */
/* the labs' own waits (1.2 s, 1.5 s, 1 s) are held here and let go one at a time;
   the app's other timers run as they do */
let held = [], realSet, realClear;
function holdClock() {
  realSet = win.setTimeout; realClear = win.clearTimeout; held = [];
  let id = 9e6;
  win.setTimeout = function (fn, ms) { if (!/node\.isConnected/.test(String(fn)) || ![1000, 1200, 1500].includes(ms)) return realSet.apply(win, arguments); held.push({ id: ++id, fn, ms }); return id; };
  win.clearTimeout = function (t) { if (t > 9e6) held = held.filter((h) => h.id !== t); else realClear.call(win, t); };
}
function freeClock() { win.setTimeout = realSet; win.clearTimeout = realClear; }
function fire() { const h = held.shift(); assert(h, "a wait is running"); h.fn(); return h.ms; }
const word = () => text(ui("mind.self-word"));
step("E · fifteen words: nothing starts by itself, one at a time, Pause, Stop, counting, writing", async () => {
  app = await boot({ clock: "2026-12-22T10:00:00" });
  K = app.KOS; doc = app.document; win = app.window;
  eq(app.errors, [], "boot errors"); assert(K.reviewLog.available(), "the review log is there");
  holdClock();
  open("order");
  eq([phase(), held.length], ["idle", 0], "it waits for Start");
  ui("mind.self-start").click();
  eq([phase(), word(), held.length], ["words", "Get ready", 1], "one wait at a time"); eq(doc.activeElement, ui("mind.self-pause"), "focus is on Pause");
  eq(fire(), 1200, "a moment to get ready");
  const shown = [word()]; eq(fire(), 1500, "each word for a second and a half"); shown.push(word());
  ui("mind.self-pause").click(); eq([held.length, word(), text(ui("mind.self-pause"))], [0, "Paused", "Continue"], "paused: no wait, and the word is hidden");
  ui("mind.self-pause").click(); eq([held.length, word()], [1, shown[1]], "Continue gives the same word again, in full");
  while (phase() === "words") { fire(); if (phase() === "words") shown.push(word()); }
  eq([phase(), shown.length, new Set(shown).size], ["count", 15, 15], "15 different words, then counting");
  assert(Y.LISTS.some((l) => l.slice().sort().join() === shown.slice().sort().join()), "one whole list");
  assert(/Count back in threes from 2\d\d/.test(text(ui("mind.self"))), "from a number");
  let n = 0; while (phase() === "count") { eq(fire(), 1000, "a second"); n++; } eq([n, phase(), held.length], [20, "recall", 0], "20 seconds");
  const ta = ui("mind.self-recall"); eq(doc.activeElement, ta, "ready to type"); assert(text(doc.querySelector("label[for='" + ta.id + "']")), "and labelled");
  ta.value = [shown[0].toUpperCase(), shown[1] + "s", shown[14], shown[14], "teapot"].join("\n"); ta.dispatchEvent(new win.Event("input", { bubbles: true }));
  K.rerender(); eq(ui("mind.self-recall").value.split("\n").length, 5, "a redraw keeps what was typed");
  ui("mind.self-done").click();
  eq(all("mind.self-place").map((p) => text(p.querySelector("strong"))), ["2 of 5", "0 of 5", "1 of 5"], "by place");
  const t = text(ui("mind.self"));
  assert(/You remembered 3 of 15/.test(t) && /Not on the list: teapot\./.test(t) && /1 repeat left out/.test(t), "what was scored: " + t.slice(0, 200));
  assert(/full 20 seconds/.test(t) && /very small sample/.test(t) && /Robust/.test(t) && /Murdock \(1962\)/.test(t), "beside what is usually found");
  assert(!/\d%/.test(t), "no invented figure"); eq(all("mind.self-tries").length, 0, "one try has no table");
  /* a second try, on another list, with no counting */
  ui("mind.self-again-bare").click(); const second = []; fire(); second.push(word()); while (phase() === "words") { fire(); if (phase() === "words") second.push(word()); }
  eq([phase(), second.filter((w) => shown.includes(w)).length], ["recall", 0], "straight to writing, and no word again");
  ui("mind.self-done").click(); eq([...ui("mind.self-tries").querySelectorAll("tbody tr")].map((r) => [...r.children].map(text).join("|")), ["1|Counted 20 s|2|0|1", "2|No counting|0|0|0"], "the two side by side");
  assert(/did not count first/.test(text(ui("mind.self"))), "and it says so");
  ui("mind.self-again").click(); fire(); fire(); const stopped = word(); ui("mind.self-stop").click(); eq([phase(), held.length], ["result", 0], "Stop goes back, and stops the clock");
  ui("mind.self-again").click(); const fourth = []; while (phase() === "words") { fire(); if (phase() === "words") fourth.push(word()); } assert(!fourth.includes(stopped), "a list stopped half way is not given again"); fire(); fire(); ui("mind.self-skip").click(); ui("mind.self-done").click();
  assert(/only 2 of the 20 seconds/.test(text(ui("mind.self"))), "a skip says how long you counted");
  eq(app.errors, [], "no errors");
});
/* answer: f(kind of statement) → yes? Returns the questions asked. */
function playScene(f) {
  ui("mind.self-start") ? ui("mind.self-start").click() : ui("mind.self-again").click();
  const read = text(ui("mind.self-scene")), s = Y.SCENES.find((x) => read.includes(x.text[0].slice(0, 30))), asked = [];
  ui("mind.self-read").click();
  while (phase() === "ask") { asked.push(text(ui("mind.self-q"))); ui("mind.self-option").click(); }
  const slipped = s.ask.map((a, i) => (asked.includes(a.slip) ? i : -1)).filter((i) => i >= 0);
  while (phase() === "test") { const q = text(ui("mind.self-q")), i = s.ask.findIndex((a) => a.claim === q); all("mind.self-option")[f(i < 0 ? "real" : slipped.includes(i) ? "slipped" : "never") ? 0 : 1].click(); }
  return { s, asked, slipped };
}
step("E · a scene: read against a clock, eight questions, twelve statements, then the reveal", () => {
  open("scene");
  eq([phase(), held.length], ["idle", 0], "it waits for Start");
  assert(/told at the end/.test(text(ui("mind.self"))) && !/misinform|false|slip/i.test(text(doc.getElementById("main"))), "it says something is kept back, and does not spoil it");
  ui("mind.self-start").click();
  eq(held.length, 1, "one wait"); fire(); eq(text(ui("mind.self-left")), "44 s left", "the clock"); ui("mind.self-more").click(); eq(text(ui("mind.self-left")), "64 s left", "more time when asked");
  const first = text(ui("mind.self-scene"));
  let n = 0; while (phase() === "read") { fire(); n++; } eq([n, phase()], [64, "ask"], "time up goes on by itself"); assert(!ui("mind.self-scene"), "and the scene is gone");
  eq(doc.activeElement, ui("mind.self-q"), "focus is on the question");
  ui("mind.self-stop").click(); eq(phase(), "idle", "Stop");
  const one = playScene((k) => k !== "never");
  assert(!first.includes(one.s.text[0].slice(0, 30)), "a scene stopped half way is not given again");
  eq([one.asked.length, one.slipped.length], [8, 3], "two sums and six questions, three of them slipped");
  let t = text(ui("mind.self"));
  assert(/You said yes to 3 of the 3 details our questions slipped in/.test(t), "the headline"); assert(/Three of the six questions took for granted something the scene never said/.test(text(ui("mind.self-told"))), "what was done");
  eq(all("mind.self-slip").map((x) => text(x.querySelector("mark"))).sort(), one.slipped.map((i) => one.s.ask[i].said).sort(), "each detail is marked in its question");
  assert(all("mind.self-slip").every((x) => /You said it was in the scene\. It was not\./.test(text(x))), "beside your answer");
  eq(all("mind.self-tally").map((x) => text(x.querySelector("strong"))), ["3 of 3", "0 of 3", "6 of 6"], "the three counts");
  assert(/Being caught is normal/.test(t) && /That gap is what the effect looks like/.test(t) && /small sample/.test(t) && /Loftus, Miller & Burns \(1978\)/.test(t), "and what it shows");
  const two = playScene((k) => k === "real"); t = text(ui("mind.self"));
  assert(two.s !== one.s, "the second try is the other scene"); assert(/You turned down all 3/.test(t) && /Being caught would be normal too/.test(t), "not caught");
  assert(/met both scenes/.test(t), "a third try is less fair, and it says so");
  playScene(() => true); t = text(ui("mind.self")); assert(/more like guessing/.test(t) && /Mistakes here are normal/.test(t) && !/Being caught/.test(t), "yes to everything is not the effect, and is not called being caught");
  playScene((k) => k === "never"); assert(/turned down all 3/.test(text(ui("mind.self"))), "nor is guessing alone");
  eq(app.errors, [], "no errors");
});
const put = (rows) => new Promise((r) => K.reviewLog.importAll(rows, r)), logged = () => new Promise((r) => K.reviewLog.exportAll((e, x) => r(JSON.stringify(x))));
async function curveNow() { open("curve"); for (let i = 0; i < 100 && !ui("mind.self").getAttribute("data-phase"); i++) await sleep(20); }
step("E · your own forgetting: low data says what is missing, enough draws the bins", async () => {
  await put(many(12, 9, 1)); await curveNow();
  let t = text(ui("mind.self-own"));
  eq(phase(), "low", "12 is not enough"); assert(/At least 18 more reviews/.test(t) && /You have 12 reviews that can be used/.test(t), t); assert(!ui("mind.self-bars") && !/%/.test(t), "and no figure of yours");
  assert(/sketch, not data/i.test(text(ui("mind.self-shape"))) && !/\d/.test(text(ui("mind.self-shape"))), "the textbook shape says what it is and has no numbers");
  assert(/^A sketch, not data/.test(ui("mind.self-shape").querySelector("[role='img']").getAttribute("aria-label")), "for a screen reader too");
  await put([].concat(many(12, 9, 1), many(10, 10, 3), many(9, 8, 7))); await curveNow();
  eq([...ui("mind.self-bars").querySelectorAll("tbody tr")].map((r) => [...r.children].map(text).filter(Boolean).join("|")), ["1 day|75%|12", "2–3 days|100%|10", "4–7 days|few|9", "1–3 weeks|none|0", "3+ weeks|none|0"], "the bins, in words");
  assert(/31 on 5 cards/.test(text(ui("mind.self-own"))) && /87%/.test(text(ui("mind.self-own"))), "27 of 31");
  assert(/not a true forgetting curve/.test(text(ui("mind.self"))) && /aims for about 90%/.test(text(ui("mind.self"))), "and why it is not one");
});

/* ---------------- F, G ---------------- */
step("F · leaving, redrawing or hiding the page stops the clock; a redraw comes back paused", () => {
  const begin = (id) => { open(id); ui("mind.self-start").click(); if (id === "order") fire(); eq(held.length, 1, id + " is running"); };
  ["order", "scene"].forEach((id) => {
    begin(id); K.show("home"); eq(held.length, 0, id + ": leaving stops it");
    begin(id); const p = phase(), at = id === "order" && word(); K.rerender(); eq([held.length, phase()], [0, p], id + ": a redraw stops it and keeps its place");
    const go = ui(id === "order" ? "mind.self-pause" : "mind.self-more"); eq(text(go), "Continue", id + ": paused"); go.click(); eq(held.length, 1, id + ": and it goes on");
    if (at) eq(word(), at, "from the same word");
    Object.defineProperty(doc, "hidden", { value: true, configurable: true }); doc.dispatchEvent(new win.Event("visibilitychange")); delete doc.hidden;
    eq(held.length, 0, id + ": a hidden page waits"); K.show("home");
  });
  /* a lab taken off the page some other way: the last wait does nothing */
  begin("order"); const node = ui("mind.self"); node.remove(); fire(); eq(held.length, 0, "a lab off the page asks for no more time");
});
step("G · all of it writes, pays and rates nothing", async () => {
  const log = await logged(), sum = () => JSON.stringify([K.store.state, Object.keys(win.localStorage).sort().map((k) => [k, win.localStorage.getItem(k)]), K.sessions.all().length]);
  K.show("home"); K.show("mind", { page: "memory" }); K.store.flush && K.store.flush(); await sleep(1200);
  /* the page shown last is the app's own record: begin and end on the same one */
  const s0 = sum();
  ui("mind.self-start").click(); while (phase() === "words") fire(); while (phase() === "count") fire();
  ui("mind.self-recall").value = "candle"; ui("mind.self-done").click(); ui("mind.self-again").click(); ui("mind.self-stop").click();
  const at = K.mindSelf.lab("scene", {}); doc.getElementById("main").appendChild(at); ui("mind.self", doc.getElementById("main")).remove(); playScene(() => true);
  at.replaceWith(K.mindSelf.lab("curve", {})); await sleep(1500);
  assert(sum() === s0, "the state, this device's storage and the sessions are untouched"); assert((await logged()) === log, "and the review log is only read");
});

/* ---------------- H ---------------- */
step("H · the desk, the address and a lesson's block", () => {
  freeClock();
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), block = html.split('<template data-lazy="page-mind">')[1].split("</template>")[0];
  ["js/labs/memory.js", "js/modules/mindself.js"].forEach((f) => { assert(block.includes(f), f + " is in page-mind"); eq(html.split(f).length, 2, f + " is tagged once"); });
  K.mind.markPage("F1.1", 0); K.show("subject", "mind");
  assert(ui("mind.lab-go"), "the Bayes box is still there"); ui("mind.memory-go").click();
  eq(ui("mind.self").getAttribute("data-lab"), "order", "the desk opens the first lab");
  all("mind.self-tab")[1].click(); eq([ui("mind.self").getAttribute("data-lab"), win.location.hash], ["scene", "#/mind/memory/scene"], "each has its address");
  eq(all("mind.self-tab").map((b) => b.getAttribute("aria-current")), [null, "page", null], "and says where you are");
  K.show("mind", { page: "memory", id: "nonsense" }); eq(ui("mind.self").getAttribute("data-lab"), "order", "an unknown lab is the first");
  /* in a lesson: a page of F1.1 is lent the block for this step */
  const pg = win.KOS_MIND.LESSONS["F1.1"].pages[1], was = pg.blocks; pg.blocks = [{ self: { lab: "scene", t: "Try it first." } }].concat(was);
  try {
    const u = K.mind.ui(); u.page = u.page || {}; u.page["F1.1"] = 1; K.show("ref", { subject: "mind", ref: "F1.1" });
    assert(/A scene to remember.*Try it first\./.test(text(ui("mind.self-card"))), "the card first, with the lesson's line"); assert(!ui("mind.self"), "closed");
    ui("mind.self-open").click(); eq(doc.activeElement, ui("mind.self-start"), "focus moves into it");
    K.rerender(); assert(ui("mind.self-start"), "it stays open through a redraw");
  } finally { pg.blocks = was; }
  eq(app.errors, [], "no errors");
});

/* ---------------- I ---------------- */
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };
function serve() {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split("?")[0]); if (p === "/") p = "/index.html";
    const f = path.normalize(path.join(ROOT, p));
    if (!f.startsWith(ROOT + path.sep) || /env\.local\.js$|\/\.git\//.test(f) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); fs.createReadStream(f).pipe(res);
  });
  return new Promise((r) => srv.listen(0, "127.0.0.1", () => r(srv)));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
step("I · the keyboard and the finger, in a real Chrome", async () => {
  const chrome = findChrome();
  if (!chrome) { console.log("       (no Chrome on this machine: skipped)"); return; }
  const srv = await serve(), C = await launch(chrome);
  try {
    await C.send("Page.enable");
    await C.send("Page.addScriptToEvaluateOnNewDocument", { source: 'try { localStorage.setItem("kurenai-os-data-mode", "sample"); } catch (e) {}' });
    await C.send("Page.navigate", { url: "http://127.0.0.1:" + srv.address().port + "/" });
    const until = async (js, what) => { for (let i = 0; i < 150; i++) { if (await C.evaluate(js).catch(() => false)) return; await sleep(200); } throw new Error("waited for " + what); };
    await until("document.readyState === 'complete' && !!(window.KOS && KOS.show && KOS.store && KOS.store.state)", "the app");
    await C.evaluate("KOS.show('mind', { page: 'memory', id: 'scene' }); 1");
    await until("!!document.querySelector(\"[data-ui='mind.self-start']\")", "the lab, loaded on first use");
    const key = async (k, code, vk, t) => { const e = { key: k, code, windowsVirtualKeyCode: vk }; await C.send("Input.dispatchKeyEvent", Object.assign({ type: t ? "keyDown" : "rawKeyDown" }, e, t ? { text: t } : {})); await C.send("Input.dispatchKeyEvent", Object.assign({ type: "keyUp" }, e)); await sleep(50); };
    const tab = () => key("Tab", "Tab", 9), enter = () => key("Enter", "Enter", 13, "\r");
    const at = () => C.evaluate("(document.activeElement && document.activeElement.getAttribute('data-ui')) || ''"), ph = () => C.evaluate("document.querySelector(\"[data-ui='mind.self']\").getAttribute('data-phase')");
    await C.evaluate("document.querySelectorAll(\"[data-ui='mind.self-tab']\")[2].focus(); 1");
    await tab(); eq(await at(), "mind.self-start", "Tab reaches Start"); await enter();
    eq([await ph(), await at()], ["read", "mind.self-scene"], "Enter starts it, and focus is on the scene");
    await tab(); eq(await at(), "mind.self-read", "then I have read it"); await enter();
    for (let i = 0; i < 20; i++) { eq(await at(), "mind.self-q", "question " + (i + 1)); await tab(); eq(await at(), "mind.self-option", "its first answer"); await (i % 2 ? enter() : key(" ", "Space", 32, " ")); }
    eq([await ph(), await at()], ["result", "mind.self-head"], "and the reveal, read out");
    /* a finger, on an iPad and a phone: every phase of the first lab, and the reveal */
    await C.send("Emulation.setTouchEmulationEnabled", { enabled: true });
    await C.send("Emulation.setEmulatedMedia", { features: [{ name: "pointer", value: "coarse" }, { name: "hover", value: "none" }] });
    const fits = async (what) => { const r = JSON.parse(await C.evaluate("(() => { const W = innerWidth, q = [...document.querySelectorAll('#main .k-mind-self button, #main .k-mind-self summary, #main .k-mind-self-nav button, #main .k-mind-self textarea')].filter((b) => b.getBoundingClientRect().height); return JSON.stringify({ n: q.length, small: q.filter((b) => { const r = b.getBoundingClientRect(); return r.height < 43.5 || r.width < 43.5; }).map((b) => b.textContent), wide: [...document.querySelectorAll('#main .k-mind-self *')].filter((e) => e.getBoundingClientRect().right > W + 1).length }); })()")); assert(r.n > 3, what + " has controls"); eq([r.small, r.wide], [[], 0], what); };
    for (const [w, h] of [[1180, 820], [820, 1180], [390, 844]]) {
      await C.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false }); await sleep(250);
      await fits(w + ": the reveal");
      await C.evaluate("KOS.show('mind', { page: 'memory', id: 'order' }); 1"); await fits(w + ": idle");
      await C.evaluate("document.querySelector(\"[data-ui='mind.self-start']\").click(); 1"); await fits(w + ": the words"); await until("/Word 2 of 15/.test(document.querySelector(\"[data-ui='mind.self']\").textContent)", "the second word, on a real clock");
      await C.evaluate("KOS.show('mind', { page: 'memory', id: 'scene' }); (() => { const c = (h) => document.querySelector(\"[data-ui='\" + h + \"']\").click(); c('mind.self-start'); c('mind.self-read'); for (let i = 0; i < 20; i++) c('mind.self-option'); })(); 1");
      eq(await ph(), "result", "a run");
    }
    await fits("390: the reveal, drawn there");
  } finally { await C.close(); srv.close(); }
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); } catch (e) { failed++; console.log("FAIL  " + name + "\n      " + (e.stack || e).toString().split("\n").slice(0, 4).join("\n      ")); }
  }
  console.log("\n==============================");
  console.log(failed ? "SMOKE262 FAIL: " + failed + " of " + steps.length : "SMOKE262 PASS — the three memory labs (" + steps.length + " steps).");
  process.exit(failed ? 1 : 0);
})();

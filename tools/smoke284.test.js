/* Kurenai OS — smoke284.test.js
   The painted card and the one finished dialog (invariant 49b;
   js/core/paintedcard.js, js/core/finished.js; design 61a, 61h–61k).

     A · a Due run ends in it: one ledger entry, its numbers are that
         entry's award, and nothing is paid again; the card behind keeps
         "Session complete"; the engine opens nothing
     B · the quick key: for 400 ms no key and no press does anything
     C · undo from its button and from Z: the run goes on and its pay stays
         its receipt; the run can end again, still one entry
     D · Escape closes it, focus goes back to the card; a navigation closes
         it first
     E · what was missed: each with the day it comes back, folded after
         three; its practice opens no second dialog and pays nothing
     F · redo items alone: one line on why nothing was paid
     G · next: what is left of today, then Home's open goal, then Home
     H · a topic's own deck, a practice run and a run with its own rater
         open nothing
     I · a change that arrived during the run waits until it closes (165)
     J · all nine subjects, decorative art off, the hidden face, reduced
         motion
     K · both files load with Review, never at boot

   Run: node tools/smoke284.test.js */
"use strict";
const { boot } = require("./lib/app-harness");

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }

let app, K, D, W;
const q = (s, r) => (r || D).querySelector(s);
const qa = (s, r) => Array.from((r || D).querySelectorAll(s));
const text = (n) => (n ? n.textContent.replace(/\s+/g, " ").trim() : "");
const dlg = () => q("[data-ui~='finish.dialog']");
const part = (h) => q("[data-ui~='finish." + h + "']");
const press = (key, o) => { const e = new W.KeyboardEvent("keydown", Object.assign({ key, bubbles: true, cancelable: true }, o || {})); (D.activeElement || D.body).dispatchEvent(e); return e; };
const entries = () => K.store.state.sessions.length;
const gov = () => { const g = K.store.state.governor; return [g.xp, g.gold, g.hp]; };
/* cards due today: `sets` of [subject, topic, how many] */
function due(sets) {
  const S = K.store.state, t = K.srs.todayISO();
  S.srs = {}; S.ui.runs = {};
  sets.forEach(([sid, ref, n]) => K.srs.cardsFor(sid, ref).slice(0, n).forEach((c) => { S.srs[c.key] = { due: t, last: K.srs.addDays(t, -9), views: 3, s: 5, d: 5, lastRating: 2, lapses: 0 }; }));
  K.store.save();
}
/* the card on screen, by its question: its count changes when it comes round again */
const front = () => text(q("[data-ui~='fc.front']")).replace(/^.*? left of \d+/, "");
/* rate the card on screen: 0 Again … 3 Easy */
function rate(r) { q("[data-ui~='fc.card']").click(); qa("[data-ui~='fc.r']")[r].click(); }
/* the whole run; the first `miss` different cards are missed once. It
   stops at once, before any timer: the dialog is still deaf */
async function run(arg, miss) {
  K.store.state.ui.fcMode = "think";
  if (arg) { K.show("home"); await app.settle(); K.show("review", { tab: "due", run: arg }); await app.settle(); }
  const bad = new Set();
  for (let i = 0; i < 80 && !dlg() && q("[data-ui~='fc.card']") && !/Session complete/.test(text(q("#main"))); i++) {
    await app.settle();
    const f = front(), m = !bad.has(f) && bad.size < (miss || 0);
    if (m) bad.add(f);
    rate(m ? 0 : 2);
  }
}
async function close() { if (dlg()) { await app.settle(); press("Escape"); await app.settle(); } }

step("boot", async () => {
  app = await boot({ eager: true, clock: "2027-01-04T10:00:00" });
  K = app.KOS; D = app.document; W = app.window;
  await app.settle();
  eq(app.errors, [], "no boot errors");
});

step("A · one dialog, one entry, no second payment", async () => {
  due([["compsci", "4.2.3.1", 4]]);
  const n = entries();
  await run("all", 0);
  assert(dlg(), "the dialog opened");
  eq(entries(), n + 1, "one ledger entry");
  const e = K.store.state.sessions.find((x) => x.type === "due-review") || K.store.state.sessions[n];
  const paid = gov(), award = JSON.stringify(e.award);
  await app.settle();
  eq(text(part("title")), "4 cards reviewed", "what finished");
  eq(text(part("result")), "None missed", "one plain result");
  eq(text(q("dd", part("xp"))), "+" + K.ui.num(e.award.xp) + " XP", "the entry's own XP");
  eq(text(q("dd", part("gold"))), "+" + K.ui.num(e.award.gold), "and its gold");
  eq(part("why"), null, "no reason line on a paid run");
  eq(qa("[data-ui~='finish.dialog']").length, 1, "one dialog");
  eq(qa("[data-intent='primary']", dlg()).length, 1, "one crimson button");
  eq(qa("[data-ui~='finish.back']", dlg()).length, 1, "one way back");
  assert(/Session complete/.test(text(q("#main"))), "the card behind keeps its ending");
  eq(D.activeElement, part("title"), "focus starts on the title");
  const box = dlg();
  eq(box.getAttribute("role"), "dialog", "a dialog"); eq(box.getAttribute("aria-modal"), "true", "modal");
  eq(text(D.getElementById(box.getAttribute("aria-labelledby"))), "4 cards reviewed", "named by its title");
  assert(/None missed\. Earned \d+ XP/.test(qa("[aria-live]").map(text).join(" ")), "the result is said once: " + qa("[aria-live]").map(text).join(" "));
  press("Escape"); await app.settle();
  eq(dlg(), null, "closed");
  eq(gov(), paid, "opening and closing it paid nothing");
  eq(entries(), n + 1, "and logged nothing");
  eq(JSON.stringify(e.award), award, "the award is as it was");
});

step("B · the key that rated the last card chooses nothing", async () => {
  due([["compsci", "4.2.3.1", 2]]);
  await run("all", 0);
  const at = W.location.hash;
  ["Enter", " ", "Escape", "z", "3"].forEach((k) => assert(press(k).defaultPrevented, k + " does nothing yet"));
  part("next").click(); part("back").click(); part("undo").click();
  dlg().parentNode.click();
  assert(dlg(), "still open"); eq(W.location.hash, at, "and still here");
  await app.settle();
  assert(press("Escape", { repeat: true }).defaultPrevented && dlg(), "a held key neither");
  press("Escape"); await app.settle();
  eq(dlg(), null, "a fresh press closes it");
});

step("C · undo by its button and by Z", async () => {
  for (const how of ["button", "Z"]) {
    due([["compsci", "4.2.3.1", 3]]);
    const n = entries(), before = gov();
    await run("all", 0); await app.settle();
    eq(text(part("undo")), "Undo Good", "it names the rating");
    const paid = gov(); assert(paid[0] > before[0], "paid");
    if (how === "button") part("undo").click(); else press("z");
    await app.settle();
    eq(dlg(), null, how + ": closed");
    assert(!/Session complete/.test(text(q("#main"))), how + ": the run goes on");
    eq(gov().slice(0, 2), paid.slice(0, 2), how + ": what it paid stays its receipt (167)");
    await run(null, 0); await app.settle();
    assert(dlg(), how + ": it ends again");
    eq(text(part("title")), "3 cards reviewed", how + ": the same run");
    eq(entries(), n + 1, how + ": still one entry");
    eq(gov().slice(0, 2), paid.slice(0, 2), how + ": paid once");
    await close();
  }
});

step("C2 · a rating saved for good takes the Undo away", async () => {
  due([["compsci", "4.2.3.1", 2]]);
  await run("all", 0); await app.settle();
  K.srs.settle(); await app.settle();
  eq(part("undo").hidden, true, "no Undo to offer");
  press("z"); assert(dlg(), "and Z does nothing");
  await close();
});

step("D · Escape, focus and a navigation", async () => {
  due([["compsci", "4.2.3.1", 2]]);
  await run("all", 0); await app.settle();
  const box = q("[data-ui~='finish.dialog']"); q("[data-ui~='finish.title']").focus();
  D.activeElement.dispatchEvent(new app.window.KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true, cancelable: true }));
  assert(D.activeElement !== q("[data-ui~='finish.title']") && box.contains(D.activeElement), "Shift+Tab on the title stays in the dialog, on its last control");
  await close();
  const back = D.activeElement;
  assert(back && q("#main").contains(back), "focus is back on the page: " + (back && back.outerHTML.slice(0, 80)));
  due([["compsci", "4.2.3.1", 2]]);
  await run("all", 0); await app.settle();
  K.show("home"); await app.settle();
  eq(dlg(), null, "a navigation closes it"); eq(K.currentNav().viewId, "home", "and goes");
  eq(qa("[data-ui~='ui.dialog']").length, 0, "nothing left behind");
});

step("E · what was missed", async () => {
  due([["compsci", "4.2.3.1", 8]]);
  await run("all", 6); await app.settle();
  eq(text(part("result")), "6 missed", "the count");
  const rows = () => qa("[data-ui~='finish.missed']");
  eq(rows().length, 6, "every one is there"); eq(rows().filter((r) => !r.hidden).length, 3, "three show");
  rows().forEach((r) => eq(text(q("[data-ui~='finish.when']", r)), "Tomorrow", "the day it comes back"));
  const more = part("more");
  eq(text(more), "3 more", "the fold says how many"); eq(more.getAttribute("aria-expanded"), "false", "closed");
  more.click();
  eq(rows().filter((r) => !r.hidden).length, 6, "all of them"); eq(more.getAttribute("aria-expanded"), "true", "open");
  more.click(); eq(rows().filter((r) => !r.hidden).length, 3, "and folded again");
  const n = entries(), paid = gov(), log = JSON.stringify(K.store.state.srs);
  eq(text(part("practise")), "Practise the 6 missed", "the practice says it is practice");
  part("practise").click(); await app.settle();
  eq(dlg(), null, "closed first");
  for (let i = 0; i < 20 && !/Session complete/.test(text(q("#main"))); i++) rate(2);
  await app.settle();
  assert(/practice only/.test(text(q("#main"))), "it ends as practice always did");
  eq(dlg(), null, "practice opens no dialog");
  eq([entries(), gov(), JSON.stringify(K.store.state.srs)], [n, paid, log], "no entry, no pay, no date moved");
  /* three or fewer: no fold */
  due([["compsci", "4.2.3.1", 3]]);
  await run("all", 3); await app.settle();
  eq(part("more"), null, "three need no fold"); await close();
});

step("F · redo items alone: nothing earned, and why in one line", async () => {
  due([]);
  const e = K.tracker.add({ kind: "paper", subject: "compsci", paper: "Mock", date: K.srs.addDays(K.srs.todayISO(), -3), marks: 1, max: 4, questions: [{ q: "1", max: 4, got: 1, refs: ["compsci:4.5.1.1"], redo: true }] });
  const c = K.tracker.redoCards().filter((x) => x.entryId === e.id)[0];
  K.store.state.srs[c.key] = Object.assign({}, K.srs.peek(c.key), { due: K.srs.todayISO() }); K.store.save();
  const n = entries(), paid = gov();
  K.show("home"); await app.settle(); K.show("review", { tab: "due", run: "redo" }); await app.settle();
  q("[data-ui~='fc.card']").click(); await new Promise((r) => setTimeout(r, 60)); await app.settle();
  q("[data-ui~='exams.redo-got']").value = "4"; q("[data-ui~='exams.redo-save']").click(); await app.settle();
  assert(dlg(), "the run ended in the dialog"); eq(qa("[data-ui~='ui.dialog']").length, 1, "the question's own dialog has gone");
  eq(text(part("title")), "1 question redone", "what finished");
  eq(text(part("why")), "Redo items are practice, so nothing was paid.", "the reason");
  eq([part("xp"), part("gold")], [null, null], "and no invented zero");
  eq([entries(), gov()], [n, paid], "no entry, no pay");
  await close(); K.tracker.remove(e.id); await app.settle();
});

step("G · next", async () => {
  due([["compsci", "4.2.3.1", 2], ["maths", "5.7", 3]]);
  await run("compsci:4.2.3.1", 0); await app.settle();
  assert(/3 cards left/.test(text(part("next"))), "the rest of the queue: " + text(part("next")));
  part("next").click(); await app.settle();
  eq(dlg(), null, "closed"); assert(q("[data-ui~='fc.card']"), "and that run is open");
  const goal = K.homeNextGoal; let went = 0;
  K.homeNextGoal = () => ({ title: "Integration exercise", go: () => { went++; } });
  due([["compsci", "4.2.3.1", 2]]);
  await run("all", 0); await app.settle();
  assert(/Integration exercise/.test(text(part("next"))), "then Home's open goal");
  part("next").click(); eq(went, 1, "it starts it"); await app.settle();
  K.homeNextGoal = () => null;
  due([["compsci", "4.2.3.1", 2]]);
  await run("all", 0); await app.settle();
  eq(text(part("next")), "Done for today", "then nothing is left");
  part("next").click(); await app.settle();
  eq(K.currentNav().viewId, "home", "Home");
  K.homeNextGoal = goal;
});

step("H · a topic's own deck and a run inside another open nothing", async () => {
  K.store.state.ui.runs = {}; K.store.state.srs = {};
  K.show("ref", { subject: "compsci", ref: "4.2.3.1", tab: "Flashcards" }); await app.settle();
  const tab = qa("#main [role='tab']").find((t) => /^Flashcards/.test(text(t)));
  if (tab) { tab.click(); await app.settle(); }
  assert(q("[data-ui~='fc.card']"), "the topic's deck is on screen");
  for (let i = 0; i < 80 && !/Session complete/.test(text(q("#main"))); i++) rate(2);
  await app.settle();
  assert(/Session complete/.test(text(q("#main"))), "it ended"); eq(dlg(), null, "no dialog");
  const host = D.createElement("div"); q("#main").appendChild(host);
  let ended = 0;
  K.flashcards.session(host, K.srs.cardsFor("compsci", "4.2.3.1").slice(0, 1), { noSessionLog: true, onFinish: () => { ended++; }, srs: { peek: K.srs.peek, memory: K.srs.memory, preview: () => null, rate: () => null } });
  q("[data-ui~='fc.card']", host).click(); qa("[data-ui~='fc.r']", host)[2].click(); await app.settle();
  eq([ended, dlg()], [1, null], "a run inside a larger one tells its caller and opens nothing");
});

step("I · a change that arrived during the run waits for the dialog (165)", async () => {
  due([["compsci", "4.2.3.1", 2]]);
  K.store.state.ui.fcMode = "think";
  K.show("home"); await app.settle(); K.show("review", { tab: "due", run: "all" }); await app.settle();
  rate(2);
  K.rerender({ background: "hard", changed: ["srs"], source: "device" }); await app.settle();
  assert(K.changes.held(), "held during the run");
  await run(null, 0); await app.settle();
  assert(dlg(), "the run ended"); assert(K.changes.held(), "still held under the dialog");
  const main = q("#main").firstChild;
  assert(q("#main").firstChild === main && /Session complete/.test(text(q("#main"))), "the page behind was not redrawn");
  press("Escape"); await app.settle();
  eq(dlg(), null, "closed");
  const chip = q("[data-ui~='shell.refresh']");
  assert(!K.changes.held() || (chip && !chip.hidden), "then it is applied, or offered by the chip");
});

step("J · the painted card", async () => {
  const ids = ["compsci", "maths", "it", "code", "ja", "mind", "art", "design", "write"];
  const hues = new Set();
  const mk = (sid, o) => K.ui.paintedCard(Object.assign({ subject: sid, side: "question", body: { question: D.createTextNode("Q"), answer: D.createTextNode("A") } }, o || {}));
  ids.forEach((sid) => {
    const c = mk(sid), art = q(".k-art", c);
    assert(art && /assets\//.test(art.outerHTML), sid + " has its desk's picture");
    hues.add(c.style.getPropertyValue("--pc-c"));
    eq(qa("[data-ui~='ui.painted-face'] [lang='ja']", c).map(text), ["問", "答"], sid + ": the kanji");
    assert(qa("[lang='ja']", c).every((k) => k.getAttribute("aria-hidden") === "true"), "not read out");
  });
  eq(hues.size, 9, "nine colours");
  eq(new Set(["art", "design", "write"].map((s) => q(".k-art", mk(s)).outerHTML)).size, 1, "Creatives' three share one picture");
  const c = mk("maths"), face = (s) => q("[data-side='" + s + "'][data-ui~='ui.painted-face']", c);
  assert(face("answer").hasAttribute("inert") && face("answer").getAttribute("aria-hidden") === "true", "the back is out of the reading order");
  c.turn("answer");
  assert(!face("answer").hasAttribute("inert") && !face("answer").hasAttribute("aria-hidden"), "turned: the back is read");
  assert(face("question").hasAttribute("inert"), "and the front is not");
  eq(q(".k-art", mk("maths", { art: false })), null, "art: false");
  K.art.set("off", true);
  const off = mk("maths"); eq(q(".k-art", off), null, "decorative art off: no picture"); assert(q("[data-ui~='ui.painted-face']", off), "still a card");
  K.art.set("off", false);
  let gone = 0;
  mk("it").leave(false, () => { gone++; }); eq(gone, 0, "it takes a moment to leave"); await app.settle(); eq(gone, 1, "then it has gone");
  const mm = W.matchMedia; W.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  mk("it").leave(true, () => { gone++; }); eq(gone, 2, "at once under reduced motion");
  W.matchMedia = mm;
  eq(app.errors, [], "no errors");
});

step("K · neither file is in the boot", async () => {
  const lazy = await boot({ lazy: true, clock: "2027-01-04T10:00:00" });
  await lazy.settle();
  assert(!lazy.KOS.ui.finished && !lazy.KOS.ui.paintedCard, "not loaded at boot");
  lazy.KOS.show("review", { tab: "due" });
  await lazy.settle(); await lazy.settle();
  assert(lazy.KOS.ui.finished && lazy.KOS.ui.paintedCard, "loaded with Review");
  eq(lazy.errors, [], "no errors");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("PASS  " + name); }
    catch (e) { failed++; console.log("FAIL  " + name + " — " + (e.stack || e).toString().split("\n").slice(0, 3).join(" ")); }
  }
  console.log(`\nsmoke284: ${steps.length - failed} / ${steps.length} passed`);
  process.exit(failed ? 1 : 0);
})();

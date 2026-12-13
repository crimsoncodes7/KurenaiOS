/* Kurenai OS — smoke225.test.js
   Code desk fixes (12 December 2026).

     A · sticky   a lesson finished with a retrieval stays Completed when a
                 later Daily 20 task, kata or practice proves the same skill
                 (prove() overwrote proven[c].by, so the fourth check went
                 and U1 read "4 / 8 done"); proven[c].ret keeps the first
                 retrieval's time
     B · restore  KOS.code.restoreRetrieval gives ret back to a record whose
                 retrieval a later task overwrote, from a card whose last
                 answer passed or a ledger retrieval entry, and brings its
                 lesson back to Completed; a second run writes nothing
     C · early   stage 1 and 2 cards come back sooner: the first review the
                 next day in stage 1, intervals capped by passes in a row
                 (2, 4, 7, 14, 21 days in stage 1; 3, 6, 12, 21, 30 in stage
                 2); later stages keep FSRS's interval; capEarly brings a
                 card scheduled before the cap forward, never later
     D · capstone  a stage's diamond lights ("next") only once every lesson
                 of its units is read, run and has a task passed — not as
                 soon as the stage begins
     E · another  once the day's Daily 20 is passed, planDay(day, {another})
                 gives the next best task (every passed one out) and the
                 card offers "Do another Daily 20", which opens it
     F · desk    Projects sits beside the analytics and Retrieval due in the
                 closing row; on a Saturday the Projects card says "this
                 weekend" and an open project's button is the primary one
     G · lazy    on a lazy boot the passes run from the boot index's stubs
                 (before content-code loads): Home's count and the lesson's
                 status are right without opening Code

   Run: node tools/smoke225.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { boot } = require("./lib/app-harness");

const ROOT = path.resolve(__dirname, "..");
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b));
}

let app, K, doc, W;
const q = (s, r) => (r || doc).querySelector(s);
const qa = (s, r) => Array.from((r || doc).querySelectorAll(s));
async function fresh(clock, opts) {
  if (app && app.window) app.window.close();
  app = await boot(Object.assign({ eager: true, clock: clock || "2026-12-11T12:00:00" }, opts || {}));
  K = app.KOS; doc = app.document; W = app.window;
  await app.settle();
  eq(app.errors, [], "boot errors");
  K.store.state.code = K.code.normalise({});
}
const st = () => K.store.state.code;
const status = (ref) => (K.store.peekProgress("code", ref) || {}).status;
/* every page read, every listing run */
function cover(units) {
  K.code.lessons().filter((l) => units.includes(l.unit)).forEach((l) => {
    const n = K.code.evidence(l.ref).pages;
    for (let i = 0; i < n; i++) K.code.markPage(l.ref, i);
    K.code.listingsOf(l.ref).forEach((x) => K.code.markListing(l.ref, x.id));
  });
}
/* covered, and one lesson task passed in each */
function finish(units) {
  cover(units);
  K.code.lessons().filter((l) => units.includes(l.unit)).forEach((l) => {
    const t = K.code.tasksOf(l.ref)[0];
    if (t) K.code.recordCheck(t.id, { passed: true });
  });
}
/* a card of the lesson whose concepts are all the lesson's own */
function cardOf(ref) {
  const own = new Set(K.code.conceptsOf(ref).map((c) => c.id));
  return Object.values(W.KOS_CODE.CARDS).find((c) => c.lesson === ref && (c.concepts || []).length && c.concepts.every((x) => own.has(x)));
}

step("boot", () => fresh());

/* ---------------- A · a retrieval's tick is kept ---------------- */
step("A · a Daily 20 or kata proof after a retrieval keeps the lesson Completed", () => {
  finish(["U1"]);
  const ref = "1.1", cd = cardOf(ref);
  assert(cd, "1.1 has a card of its own");
  const out = K.code.recordCard(cd.id, { passed: true, tries: 1, secs: 60 });
  assert(out && out.grade !== "again", "the retrieval passed");
  eq(status(ref), "done", "1.1 is Completed after its retrieval");
  const c = cd.concepts[0], ret = st().proven[c].ret;
  assert(ret && st().proven[c].by === "retrieval", "ret is set by the retrieval: " + JSON.stringify(st().proven[c]));
  /* a bank task that proves the same skill (the Daily 20 / a kata) */
  const bankT = K.code.bankTasks("daily").concat(K.code.bankTasks("kata")).find((t) => (t.concepts || []).includes(c));
  assert(bankT, "a bank task proves " + c);
  K.code.recordCheck(bankT.id, { passed: true });
  assert(st().proven[c].by !== "retrieval", "the newest proof is the bank task's");
  eq(st().proven[c].ret, ret, "ret is kept");
  /* practice proving it again, then another retrieval elsewhere re-syncs every lesson it touches */
  K.code.recordPractice(ref, "p1", [c]);
  K.code.lessons().filter((l) => l.unit === "U1").forEach((l) => K.code.syncChecks(l.ref));
  eq(status(ref), "done", "1.1 is still Completed");
  eq(K.store.peekProgress("code", ref).check, [true, true, true, true], "all four checks");
});

/* ---------------- B · the restore ---------------- */
step("B · restoreRetrieval gives ret back from a passed card or the ledger", () => {
  const ref = "1.1", cd = cardOf(ref), c = cd.concepts[0];
  /* as a device before this fix left it: the retrieval overwritten */
  cd.concepts.forEach((x) => { st().proven[x] = { at: Date.now(), by: "task", id: "x", grade: null }; });
  K.code.syncChecks(ref);
  assert(status(ref) !== "done", "the lesson regressed: " + status(ref));
  const n = K.code.restoreRetrieval();
  assert(n >= 1, "restored at least one: " + n);
  assert(st().proven[c].ret, "ret is back");
  eq(st().proven[c].by, "task", "the newest proof is untouched");
  eq(status(ref), "done", "1.1 Completed again");
  eq(K.code.restoreRetrieval(), 0, "a second run writes nothing");
  /* the ledger alone: a card answered Again last, a retrieval passed earlier */
  const ref2 = "1.2", cd2 = cardOf(ref2), c2 = cd2.concepts[0];
  K.code.recordCard(cd2.id, { passed: true, tries: 1, secs: 60 });
  st().cards[cd2.id].grade = "again";
  cd2.concepts.forEach((x) => { delete st().proven[x].ret; st().proven[x].by = "kata"; });
  K.code.syncChecks(ref2);
  assert(status(ref2) !== "done", "1.2 regressed");
  K.code.restoreRetrieval();
  assert(st().proven[c2].ret, "ret from the ledger's retrieval entry");
  eq(status(ref2), "done", "1.2 Completed again");
});

/* ---------------- C · early stages come back sooner ---------------- */
step("C · stage 1 and 2 intervals are capped; later stages are not; capEarly", async () => {
  await fresh();
  const s1 = K.code.lessons().find((l) => l.stage === 1), s3 = K.code.lessons().find((l) => l.stage === 3 && cardOf(l.ref));
  const c1 = cardOf(s1.ref), c3 = cardOf(s3.ref);
  /* first proof: the next day in stage 1 */
  K.code.recordPractice(s1.ref, "p1", [c1.concepts[0]]);
  eq(st().cards[c1.id].due, "2026-12-12", "stage 1's first review is the next day");
  /* an Easy pass: FSRS would send it away for days; the cap is 2, then 4 */
  let o = K.code.recordCard(c1.id, { passed: true, tries: 1, secs: 30 });
  eq(o.grade, "easy", "graded Easy");
  eq(st().cards[c1.id].ivl, 2, "capped at 2 days after one pass");
  o = K.code.recordCard(c1.id, { passed: true, tries: 1, secs: 30 });
  eq(st().cards[c1.id].ivl, 4, "4 after two in a row");
  eq(K.code.earlyCap(c1, 9), 21, "stage 1 tops out at 21 days");
  eq(K.code.earlyCap(W.KOS_CODE.CARDS[Object.keys(W.KOS_CODE.CARDS).find((id) => (K.code.lesson(W.KOS_CODE.CARDS[id].lesson) || {}).stage === 2)], 1), 3, "stage 2 starts at 3");
  eq(K.code.earlyCap(c3, 1), null, "no cap in stage 3");
  o = K.code.recordCard(c3.id, { passed: true, tries: 1, secs: 30 });
  assert(st().cards[c3.id].ivl > 2, "stage 3 keeps FSRS's interval: " + st().cards[c3.id].ivl);
  /* a card scheduled before the cap comes forward; never later */
  st().cards[c1.id] = Object.assign(st().cards[c1.id], { last: "2026-12-01", reps: 1, due: "2027-01-20", ivl: 50 });
  st().cards[c3.id] = Object.assign(st().cards[c3.id], { last: "2026-12-01", reps: 1, due: "2027-01-20", ivl: 50 });
  eq(K.code.capEarly(), 1, "one card brought forward");
  eq([st().cards[c1.id].due, st().cards[c1.id].ivl], ["2026-12-03", 2], "to last + 2");
  eq(st().cards[c3.id].due, "2027-01-20", "stage 3 untouched");
  eq(K.code.capEarly(), 0, "idempotent");
});

/* ---------------- D · the capstone diamond ---------------- */
step("D · a capstone lights only once its stage's lessons are finished", async () => {
  await fresh();
  const stage1 = K.code.lessons().filter((l) => ["U1", "U2", "U3"].includes(l.unit));
  assert(stage1.every((l) => K.code.tasksOf(l.ref).length || K.code.projectMilestonesOf(l.ref).length), "every stage 1 lesson has work to pass");
  eq(K.code.capStage("C1"), "later", "nothing done");
  finish(["U1"]);
  cover(["U2"]);
  K.show("subject", "code"); await app.settle();
  eq(K.code.capStage("C1"), "later", "U1 done, U2 under way: still later");
  eq(q("[data-ui~='code.path-capstone']").getAttribute("data-state"), "later", "the diamond is not lit");
  finish(["U2", "U3"]);
  eq(K.code.capStage("C1"), "next", "every stage 1 lesson finished: next");
  eq(K.code.capStage("C2"), "later", "stage 2 untouched");
  K.show("subject", "code"); await app.settle();
  eq(q("[data-ui~='code.path-capstone']").getAttribute("data-state"), "next", "the diamond lights");
  eq(app.errors, [], "errors");
});

/* ---------------- E · another Daily 20 ---------------- */
step("E · after the day's Daily 20, another is offered and opens", async () => {
  await fresh();
  cover(["U1", "U2"]);
  const plan = K.code.planDay();
  assert(plan && plan.task && plan.bank, "a bank task today");
  K.show("subject", "code"); await app.settle();
  assert(!q("[data-ui~='code.daily20-another']"), "no Another before it is done");
  K.code.recordCheck(plan.task.id, { passed: true });
  eq(K.code.planDay().task.id, plan.task.id, "the day's pick holds");
  assert(K.code.planDay().done, "and reads Done");
  const more = K.code.planDay(null, { another: true });
  assert(more && more.task && more.task.id !== plan.task.id && more.another, "another, different task");
  assert(!(st().tasks[more.task.id] || {}).passAt, "not passed yet");
  K.show("subject", "code"); await app.settle();
  const btn = q("[data-ui~='code.daily20-another']");
  assert(btn && /Do another Daily 20/.test(btn.textContent), "the card offers another");
  btn.click(); await app.settle();
  assert(/code\/task/.test(W.location.hash) && W.location.hash.indexOf(encodeURIComponent(more.task.id)) >= 0 || W.location.hash.indexOf(more.task.id) >= 0, "it opens that task: " + W.location.hash);
  /* passing it moves Another on again */
  K.code.recordCheck(more.task.id, { passed: true });
  const third = K.code.planDay(null, { another: true });
  assert(third.task && ![plan.task.id, more.task.id].includes(third.task.id), "a third");
  eq(K.code.planDay().task.id, plan.task.id, "the day's own pick still holds");
  eq(app.errors, [], "errors");
});

/* ---------------- F · the desk's layout ---------------- */
step("F · Projects beside the analytics, Retrieval due in the closing row; a Saturday", async () => {
  await fresh("2026-12-12T10:00:00");
  finish(["U1"]);
  K.show("subject", "code"); await app.settle();
  const rows = qa(".k-subj-row");
  assert(rows[1] && rows[1].querySelector("[data-ui~='code.analytics']") && rows[1].querySelector("[data-ui~='code.weekend']"), "Projects beside the analytics");
  assert(!rows[1].querySelector("[data-ui~='code.retrieval-due']"), "Retrieval due is not there");
  assert(q(".k-cx-close [data-ui~='code.retrieval-due']") && q(".k-cx-close [data-ui~='code.skillmap-card']"), "Retrieval due in the closing row");
  const card = q("[data-ui~='code.weekend']");
  eq(card.getAttribute("data-state"), "weekend", "Saturday: the weekend state");
  assert(/this weekend/.test(card.textContent), "says this weekend");
  const go = q("[data-ui~='code.weekend-go']");
  assert(go && go.getAttribute("data-intent") === "primary", "an open project's button is primary on a weekend");
  go.click(); await app.settle();
  assert(/code\/weekend\//.test(W.location.hash), "opens the project: " + W.location.hash);
  /* a Friday: no weekend state */
  await fresh("2026-12-11T10:00:00");
  finish(["U1"]);
  K.show("subject", "code"); await app.settle();
  eq(q("[data-ui~='code.weekend']").getAttribute("data-state"), null, "no weekend state on a Friday");
  assert(q("[data-ui~='code.weekend-go']").getAttribute("data-intent") !== "primary", "and not primary");
  eq(app.errors, [], "errors");
});

/* ---------------- G · a lazy boot ---------------- */
step("G · on a lazy boot the passes run from the stubs, before content-code", async () => {
  await fresh();
  finish(["U1"]);
  const cd = cardOf("1.1");
  K.code.recordCard(cd.id, { passed: true, tries: 1, secs: 60 });
  cd.concepts.forEach((x) => { delete st().proven[x].ret; st().proven[x].by = "task"; });
  K.code.syncChecks("1.1");
  st().cards[cd.id].due = "2027-02-01";
  K.store.save(); K.store.flush && K.store.flush();
  const storage = {};
  for (let i = 0; i < W.localStorage.length; i++) { const k = W.localStorage.key(i); storage[k] = W.localStorage.getItem(k); }
  const lazyApp = await boot({ lazy: true, clock: "2026-12-11T12:00:00", storage });
  try {
    await lazyApp.settle();
    const LK = lazyApp.KOS;
    assert(!LK.lazy.ready("content-code"), "content-code not loaded");
    eq((LK.store.peekProgress("code", "1.1") || {}).status, "done", "1.1 Completed at boot");
    assert(LK.store.state.code.proven[cd.concepts[0]].ret, "ret restored");
    assert(LK.store.state.code.cards[cd.id].due <= "2026-12-31", "the card came forward: " + LK.store.state.code.cards[cd.id].due);
    eq(lazyApp.errors, [], "lazy errors");
  } finally { lazyApp.window.close(); }
});

/* ---------------- Z ---------------- */
step("Z · boot JS <= 5,370,002 B; run_smoke finds smoke225", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) for (const x of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(x[1]);
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((x) => !/^https?:/.test(x) && x !== "js/env.local.js");
  const bytes = all.filter((x) => !held.has(x)).reduce((n, x) => n + fs.statSync(path.join(ROOT, x)).size, 0);
  assert(bytes <= 5370002, "boot JS must stay <= 5,370,002 B (smoke205): got " + bytes);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke225/.test(ls.stdout), "run_smoke --list finds smoke225");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 5).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE225 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE225 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();

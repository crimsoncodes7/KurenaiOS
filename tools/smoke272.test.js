/* Kurenai OS — smoke272.test.js
   What counted (invariant 5b): a goal's page lists the records behind its figure.

     A · EVERY ADDITIVE TYPE. One world holds records inside the goal's days and decoys outside
         them; for each type the figure is the one worked out by hand, and its rows add up to it.
         A type registered as additive with no case here fails the suite.
     B · THE OTHER TYPES say what they read: the best mark of the papers, each review's own
         recall, a baseline, or one line where no record makes the figure.
     C · THE DAYS are compute()'s: the current period, a past one by its key, a part first one
         from the goal's start; a record changed since is said beside the saved outcome.
     D · A SOURCE FOR EVERY ROW: where a row leads exists; a title and a Money entry open
         themselves.
     E · PRIVATE. No Journal text, Creatives title or Focus objective is in a row.
     F · READING WRITES NOTHING, engine and page.
     G · THE PAGE. Eight rows, then all; big lists by sixty; a bar shows its period and the way
         back; a redraw keeps the place, a visit starts afresh; one line when there is nothing;
         no card for a count kept by hand.
     H · HIDE AMOUNTS hides the rows, the total and the history's figures.
     I · A PULL that re-keys the goal under an open page: the bars still act on this goal.

   Run: node tools/smoke272.test.js   (needs jsdom, fake-indexeddb) */
"use strict";
const { boot } = require("./lib/app-harness");
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }
function p(fn) { return new Promise((res, rej) => fn((err, out) => (err ? rej(err) : res(out)))); }

const TODAY = "2026-11-18", FROM = "2026-11-09", TO = "2026-11-30", OUT = "2026-11-03";   // a Wednesday; the goals' days; a decoy's day
let app, K, G, D, S, M, sid = 9000;
const ms = (d, h) => { const [y, m, x] = d.split("-").map(Number); return new Date(y, m - 1, x, h == null ? 12 : h).getTime(); };
function log(date, type, subject, metrics, more) {
  const e = Object.assign({ id: sid++, ts: ms(date), date, type, subject: subject || null, ref: null, refs: [], dur: null, metrics: metrics || {}, award: { xp: 0, gold: 0 } }, more || {});
  S.sessions.push(e); return e;
}
const counted = (id, period) => new Promise((r) => G.counted(id, r, period));
const row = async (id) => (await p((cb) => G.compute(cb, { archived: true }))).find((r) => r.id === id);
const add = (type, f) => G.add(Object.assign({ title: "Goal " + type, type, target: 500, startDate: FROM, deadline: TO }, f || {}));
const q = (h, r) => (r || D).querySelector(`[data-ui~='${h}']`), qa = (h, r) => Array.from((r || D).querySelectorAll(`[data-ui~='${h}']`));
async function show(v, a) { K.show(v, a); for (let i = 0; i < 4; i++) await app.settle(); }
async function settle() { for (let i = 0; i < 4; i++) await app.settle(); }
const PRIVATE = ["Dear diary", "My secret sketch", "Private objective"];
const W = {};

step("the world: records inside the goal's days, and decoys outside", async () => {
  app = await boot({ clock: TODAY + "T10:00:00" });
  K = app.KOS; G = K.goals; D = app.document; S = K.store.state; M = K.money;
  await app.settle();
  S.sessions = []; S.goals = { v: 3, nextId: 1, items: [], completionLedger: {} };
  S.calendar.events = [];
  Object.keys(S.exams.assessments).forEach((id) => K.exams.remove(id));
  S.pacing.entries = [];

  /* Focus: 1 h CS, a 50-minute session switched CS → Maths, media time, a decoy before */
  log("2026-11-10", "focus", "compsci", { objective: "Private objective" }, { ref: "4.1.1.1", dur: 3600 });
  log("2026-11-12", "focus", null, { segments: [{ subject: "compsci", ref: "4.1.1.1", secs: 1800 }, { subject: "maths", ref: "1.1", secs: 1200 }] }, { dur: 3000 });
  log("2026-11-13", "focus", "media", {}, { dur: 1500 });
  log(OUT, "focus", "compsci", {}, { dur: 7200 });
  /* reviews: 40 cards with 10 forgotten, a mixed run of 20 (5 of them Maths), 12 facets */
  log("2026-11-10", "flashcards", "compsci", { cards: 40, again: 10 }, { ref: "4.1.1.1" });
  log("2026-11-14", "due-review", null, { cards: 20, again: 2, bySubject: { compsci: { cards: 15, again: 2 }, maths: { cards: 5, again: 0 } } });
  log("2026-11-15", "ja", "ja", { kind: "session", n: 12, passed: 9 });
  log(OUT, "flashcards", "compsci", { cards: 100, again: 0 });
  /* ticks */
  log("2026-11-11", "todo", null, { item: "Stats homework", source: "assignment" });
  log("2026-11-11", "todo", null, { item: "Water the plant", source: "habit" });
  log("2026-11-12", "todo", null, { item: "Taken back", source: "habit", undone: true });
  log(OUT, "todo", null, { item: "Before" });
  /* Mind, Japanese, Code, Creatives */
  log("2026-11-10", "mind", "mind", { kind: "reviews", cards: 9, passed: 7 });
  log("2026-11-10", "mind", "mind", { kind: "lesson", first: true }, { ref: "F1.1" });
  log("2026-11-11", "mind", "mind", { kind: "lesson" }, { ref: "F1.1" });
  log("2026-11-11", "mind", "mind", { kind: "journal", text: "Dear diary" });
  log("2026-11-16", "ja", "ja", { kind: "lesson", first: true }, { ref: "H1" });
  log("2026-11-12", "code", "code", { kind: "task", id: "6.2-average" }, { ref: "6.2" });
  log("2026-11-13", "code", "code", { kind: "task", id: "gone-task" }, { ref: "1.1" });
  log("2026-11-13", "code", "code", { kind: "task", id: "x", seen: true }, { ref: "1.1" });
  log("2026-11-14", "code", "code", { kind: "retrieval", id: "r1", grade: "good" }, { ref: "1.1" });
  log("2026-11-14", "code", "code", { kind: "retrieval", id: "r2", grade: "again" }, { ref: "1.1" });
  log("2026-11-12", "creatives", "creatives", { kind: "study", first: true, title: "My secret sketch" }, { ref: "A1.1" });
  log("2026-11-12", "creatives", "creatives", { kind: "study", first: true, title: "My secret sketch" }, { ref: "A1.1" });
  log("2026-11-13", "creatives", "creatives", { kind: "study", title: "My secret sketch" }, { ref: "A1.1" });
  log("2026-11-12", "creatives", "creatives", { kind: "drill" }); log("2026-11-12", "creatives", "creatives", { kind: "drill" });
  log("2026-11-14", "creatives", "creatives", { kind: "drill" });
  log("2026-11-15", "creatives", "creatives", { kind: "project", first: true, unit: "A1" }, { ref: "A1.1" });
  K.creatives.peek && K.creatives.peek();
  S.creatives = S.creatives || {}; S.creatives.works = Object.assign({}, S.creatives.works, {
    w1: { at: ms("2026-11-12"), track: "write", words: 300, title: "My secret sketch" }, w2: { at: ms("2026-11-12", 15), track: "write", words: 200, title: "My secret sketch" },
    w3: { at: ms(OUT), track: "write", words: 999, title: "My secret sketch" } });
  S.mind = S.mind || {}; S.mind.daily15 = { "2026-11-11": 1, "2026-11-12": 1, "2026-11-01": 1 };
  S.code = S.code || {}; S.code.capstones = Object.assign({}, S.code.capstones, { C1: { passAt: ms("2026-11-15") } });
  S.sessions.sort((a, b) => a.ts - b.ts);

  /* Japanese's facets */
  const f = (s, first) => ({ reps: 4, s, d: 5, firstAt: first || "2026-10-01", last: "2026-11-10", due: "2026-12-01" });
  S.japanese = Object.assign({}, K.ja.peek()); S.japanese.facets = { "k:あ|R": f(20), "k:ん|R": f(9), "k:が|R": f(30), "k:っ|R": f(30), "k:あ|W": f(30), "k:い|R": f(2), "w:猫|R": f(25), "w:犬|R": f(3), "w:猫|L": f(40) };

  /* the plan: two ticked in range, one before; one row carried from last week (not a seed id: a seed row
     from before the record began is no backlog, 82a) */
  const pr = (id, wb, title, more) => Object.assign({ id, source: "personal", subject: "compsci", wb, title, refs: [], detail: "", kind: "", area: "", paper: "", note: "" }, more || {});
  S.pacing.entries.push(pr("p1", "2026-11-09", "Trees", { done: true, doneAt: ms("2026-11-10") }), pr("p2", "2026-11-09", "Graphs", { done: true, doneAt: ms("2026-11-13") }),
    pr("p3", "2026-11-02", "Before", { done: true, doneAt: ms(OUT) }), pr("p4", "2026-11-09", "Hidden", { done: true, doneAt: ms("2026-11-13"), hidden: true }), pr("own5", "2026-11-09", "Carried over"));

  K.assignments.add({ title: "Late essay", due: "2026-11-10", subject: "it" });
  K.assignments.add({ title: "Later lab", due: "2026-11-15" });
  K.assignments.add({ title: "In time", due: "2026-11-25" });

  /* a unit: two of its topics completed */
  W.unit = K.spec.resolve(["compsci:4.1.1"]);
  W.unit.slice(0, 2).forEach((k) => { const x = K.spec.parse(k); K.store.getProgress(x.subject, x.ref).status = "done"; });

  /* a routine kept on four of the last days */
  W.routine = K.routines.add({ name: "Stretch", kind: "custom", days: [], steps: [{ text: "Stretch" }] });
  W.routine.createdAt = ms("2026-10-01");
  ["2026-11-05", "2026-11-12", "2026-11-15", "2026-11-16", "2026-11-17"].forEach((d) => K.routines.tick(W.routine.id, W.routine.steps[0].id, true, { day: d, now: ms(d, 13) }));
  S.sessions = S.sessions.filter((e) => !(e.metrics && e.metrics.routine));   // its receipts are ticks too: this suite counts its own

  /* Money */
  W.pot = M.addPot({ name: "Laptop", targetAmount: 900 });
  await p((cb) => M.addTx({ date: "2026-11-10", amount: 20.1, cat: "food", payee: "Grocer" }, cb));
  await p((cb) => M.addTx({ date: "2026-11-12", amount: 30.2, cat: "social", payee: "Cinema" }, cb));
  await p((cb) => M.addTx({ date: "2026-11-13", amount: 5, cat: "food", kind: "refund", payee: "Grocer" }, cb));
  await p((cb) => M.addTx({ date: "2026-11-14", amount: 100, cat: "job", kind: "in", payee: "Work" }, cb));
  await p((cb) => M.addTx({ date: OUT, amount: 77, cat: "food", payee: "Before" }, cb));
  await p((cb) => M.addTx({ date: "2026-10-15", amount: 200, kind: "transfer", pot: W.pot.id }, cb));
  await p((cb) => M.addTx({ date: "2026-11-15", amount: 50, kind: "transfer", dir: "out", pot: W.pot.id }, cb));
  M.addRule({ name: "Music", amount: 12, start: "2026-12-12", cat: "subscriptions", sub: true });
  M.addRule({ name: "Backup", amount: 24, every: { n: 1, unit: "year" }, start: "2026-12-20", cat: "subscriptions", sub: true });

  /* the vault, by its journal */
  const add1 = (e) => p((cb) => K.mediadb.add(e, cb));
  const J = (d, kind, a, b) => [ms(d), kind, a, b];
  W.anime = await add1({ module: "anime", title: "Alpha", status: "completed", favourite: true, genres: ["Drama"], progress: { current: 12, total: 12, unit: "ep" }, journal: [J(OUT, "progress", 0, 4), J("2026-11-10", "progress", 4, 9), J("2026-11-12", "progress", 9, 12), J("2026-11-12", "status", "inProgress", "completed")] });
  W.old = await add1({ module: "anime", title: "Old one", status: "completed", genres: ["Drama"], progress: { current: 12, total: 12, unit: "ep" }, journal: [J(OUT, "status", "inProgress", "completed")] });
  W.book = await add1({ module: "books", title: "Beta", status: "completed", genres: ["Action"], progress: { current: 40, total: 100, volumes: 5, totalVolumes: 10, unit: "ch" }, journal: [J("2026-11-11", "progress", 30, 40), J("2026-11-11", "progress", 40, 35), J("2026-11-11", "volumes", 3, 5), J("2026-11-13", "status", "inProgress", "completed")] });
  W.vn = await add1({ module: "vn", title: "Gamma", status: "inProgress", journal: [J("2026-11-14", "route", 1, 3), J(OUT, "route", 0, 1)] });
  W.game = await add1({ module: "game", title: "Delta", status: "inProgress", journal: [J("2026-11-14", "hours", 1.5, 4)] });
  S.wishlist = Object.assign({}, S.wishlist, { currency: "GBP", items: [
    { id: 1, title: "Volume 3", module: "books", price: 9.99, status: "purchased", purchasedAt: ms("2026-11-10") }, { id: 2, title: "Volume 4", module: "books", price: 8.5, status: "purchased", purchasedAt: ms("2026-11-12") },
    { id: 3, title: "Before", module: "books", price: 50, status: "purchased", purchasedAt: ms(OUT) }, { id: 4, title: "Wanted", module: "books", price: 7, status: "planned" }] });

  /* an exam with papers and a checklist */
  W.exam = K.exams.add({ tier: "real_exam", subject: "compsci", date: "2027-06-10", title: "CS Paper 2", scope: { include: ["compsci:4.1.1"] } });
  const T = K.tracker, paper = (name, marks, date, more) => T.add(Object.assign({ kind: "paper", paper: name, subject: "compsci", marks, max: 100, timed: true, mins: 150, date, assessmentId: W.exam.id }, more || {}));
  paper("June 2022", 60, "2026-11-10"); paper("June 2023", 72, "2026-11-15"); paper("June 2021", 90, OUT); paper("Untimed", 40, "2026-11-16", { timed: false });
  await settle();
  eq(app.errors, [], "boot errors");
});

/* ---------------- A ---------------- */
/* type → [the figure by hand, the goal's fields, the row titles expected (newest first) or null] */
function cases() {
  const exam = { links: { examId: W.exam.id }, deadline: "2027-06-10" };
  return {
    "study-hours": [1.8, { links: {} }, ["4.1.1.1 Data types", "4.1.1.1 Data types"]],
    "cards-reviewed": [83, {}, null],
    "focus-hours": [2.3, {}, null],
    "focus-blocks": [13, {}, null],
    "todos-done": [3, {}, ["Taken back", "Stats homework", "Water the plant"]],
    "plan-ticked": [2, {}, ["Graphs", "Trees"]],
    "study-finish-unit": [2, { links: { refs: ["compsci:4.1.1"] } }, null],
    "habit-streak": [3, { params: { routine: W.routine.id } }, ["Stretch", "Stretch", "Stretch"]],
    "routine-days": [4, { params: { routine: W.routine.id } }, ["Stretch", "Stretch", "Stretch", "Stretch"]],
    "routine-streak": [3, { params: { routine: W.routine.id } }, ["Stretch", "Stretch", "Stretch"]],
    "no-overdue": [2, {}, ["Later lab", "Late essay"]],
    "carryovers-cleared": [1, {}, ["Carried over"]],
    "money-subs-under": [14, {}, ["Music", "Backup"]],
    "money-spend-under": [45.3, {}, ["Grocer", "Cinema", "Grocer"]],
    "money-income": [100, {}, ["Work"]],
    "money-no-spend": [null, {}, null],
    "money-save": [150, { links: { pot: W.pot.id } }, ["Taken out", "Put in"]],
    "code-tasks": [2, {}, ["1.1 Your first program", "Class average"]],
    "code-retrievals": [1, {}, null],
    "code-capstone": [1, { links: { capstone: "C1" } }, null],
    "cr-studies": [2, {}, ["2 micro-studies passed"]],
    "cr-drill-days": [2, {}, ["1 drill batch", "2 drill batches"]],
    "cr-projects": [1, {}, null],
    "cr-words": [500, {}, ["2 pieces saved"]],
    "ja-reviews": [9, {}, ["Japanese reviews"]],
    "ja-lessons": [1, {}, ["H1 あ and か rows"]],
    "mind-reviews": [7, {}, ["Mind reviews"]],
    "mind-lessons": [1, {}, null],
    "ja-facets": [12, {}, ["Japanese reviews"]],
    "ja-kana-held": [2, {}, ["あ", "ん"]],
    "ja-words-stable": [1, {}, ["猫"]],
    "mind-daily15": [2, {}, ["Daily 15 finished", "Daily 15 finished"]],
    "gov-streak": [null, {}, null],
    "titles-completed": [2, {}, ["Beta", "Alpha"]],
    "episodes-watched": [8, {}, ["Alpha"]],
    "chapters-read": [10, {}, ["Beta"]],
    "volumes-read": [2, {}, ["Beta"]],
    "specific-title": [1, { linkedEntryId: W.anime.id, linkedSyncId: W.anime.syncId }, ["Alpha"]],
    "finish-series": [100, { linkedEntryId: W.book.id, linkedSyncId: W.book.syncId }, ["Beta"]],
    "filtered-completed": [1, { filterKind: "genre", filterValue: "Drama" }, ["Alpha"]],
    "spend-below": [18.49, {}, ["Volume 4", "Volume 3"]],
    "library-size": [5, {}, null],
    "purchases": [2, {}, ["Volume 4", "Volume 3"]],
    "game-hours": [2.5, {}, ["Delta"]],
    "routes-cleared": [2, {}, ["Gamma"]],
    "exam_topics_green": [2, Object.assign({}, exam, { params: { basis: "covered" } }), null],
    "exam_papers_done": [2, exam, ["June 2023", "June 2022"]],
    "exam_checklist": [null, exam, null]
  };
}
step("A · the rows of every additive type add up to its figure", async () => {
  const C = cases(), types = G.types().filter((t) => t.adds).map((t) => t.id);
  eq(types.filter((id) => !C[id]).concat(Object.keys(C).filter((id) => types.indexOf(id) === -1)), [], "a case for every additive type, and no other");
  const bad = [];
  for (const id of types) {
    const [want, fields, titles] = C[id], g = add(id, fields);
    const c = await counted(g.id), r = await row(g.id);
    if (!(c.total > 0) || (want != null && c.total !== want)) bad.push(`${id}: figure ${c.total}, by hand ${want}`);
    if (r._current !== c.total) bad.push(`${id}: compute() says ${r._current}, counted ${c.total}`);
    if (!c.additive || c.sum !== c.total) bad.push(`${id}: rows come to ${c.sum}, the figure is ${c.total}`);
    if (!c.rows.length || c.rows.some((x) => !x.title || !x.value)) bad.push(`${id}: a row with no title or value ${JSON.stringify(c.rows.slice(0, 2))}`);
    if (titles && JSON.stringify(c.rows.map((x) => x.title)) !== JSON.stringify(titles)) bad.push(`${id}: ${JSON.stringify(c.rows.map((x) => x.title))}`);
    if (c.rows.some((x, i) => i && x.date && c.rows[i - 1].date && x.date > c.rows[i - 1].date)) bad.push(`${id}: not newest first`);
    if (!r._displayOnly && /streak|unit|kana|stable|overdue|carry|subs|save|capstone|title|series|exam/.test(id) === false && c.rows.some((x) => x.date && (x.date < FROM || x.date > TODAY))) bad.push(`${id}: a row outside the goal's days`);
    (W.all = W.all || []).push([id, c]);
    G.remove(g.id);
  }
  assert(!bad.length, "\n       " + bad.join("\n       "));
  /* a subject's goal reads its own share of a mixed session */
  const g = add("study-hours", { links: { subject: "maths" } }), c = await counted(g.id);
  /* 20 minutes are kept as 0.3 h (18 m): the card says why; one hour and a half needs no word */
  assert(/rounded to a tenth of an hour/.test(c.note), "a rounded total is said: " + c.note);
  const cs = add("study-hours", { links: { subject: "compsci" } }), cc = await counted(cs.id);
  eq([cc.total, cc.note], [1.5, ""], "an exact one is not"); G.remove(cs.id);
  eq([c.total, c.rows.length, c.rows[0].title], [0.3, 1, "1.1 Methods of proof"], "Maths' stretch of the switched session");
  const m = add("cards-reviewed", { links: { subject: "maths" } }), mc = await counted(m.id);
  eq([mc.total, mc.sum, mc.rows.length], [5, 5, 1], "Maths' share of the mixed run");
  const f = add("money-spend-under", { links: { category: "food" } }), fc = await counted(f.id);
  eq([fc.total, fc.sum, fc.rows.map((x) => x.value)], [15.1, 15.1, [-5, 20.1]], "one category, its refund taken off");
  [g, m, f].forEach((x) => G.remove(x.id));
});

/* ---------------- B ---------------- */
step("B · the other types say honestly what they read", async () => {
  for (const t of G.types().filter((x) => x.auto && !x.adds)) {
    const g = add(t.id, t.exam ? { links: { examId: W.exam.id }, deadline: "2027-06-10", params: { basis: "best" } } : {}), c = await counted(g.id);
    assert(t.list && c && !c.additive && c.sum === null && (c.rows.length || c.note), t.id + " has rows or a line of its own");
    W.all.push([t.id, c]); W[t.id] = c;
    G.remove(g.id);
  }
  const best = W["study-paper-score"];
  eq([best.total, best.rows.map((r) => [r.title, r.value, !!r.best])], [72, [["Untimed", 40, false], ["June 2023", 72, true], ["June 2022", 60, false]]], "the papers in range, the best marked");
  eq(W.exam_grade.rows.map((r) => [r.value, !!r.best]), [[72, false], [60, false], [90, true]], "an exam's timed papers, the best marked");
  const rec = W["recall-rate"];
  eq([rec.total, rec.rows.map((r) => r.value)], [78, [75, 90, 100, 0, 75, 78]], "each review's own recall beside the whole's");
  assert(/every card taken together/.test(rec.note), "said not to be an average");
  assert(/less the 1 held when counting began/.test(W.favourites.note) && W.favourites.rows[0].title === "Alpha" && W.favourites.rows[0].value === null, "favourites: a baseline, said");
  assert(/no single record/.test(W["gov-level"].note) && /hold now/.test(W["gov-gold"].note), "level and gold");
  const hand = G.add({ title: "By hand", type: "custom-manual", target: 3 });
  assert(/by hand/.test((await counted(hand.id)).note), "a manual goal");
  const lost = add("exam_papers_done", { links: { examId: "gone99" } });
  const lc = await counted(lost.id);
  assert(!lc.rows.length && lc.note, "an exam that is not there: a line");
  eq(await counted(98765), null, "an unknown goal is null");
  [hand, lost].forEach((x) => G.remove(x.id));
});

/* ---------------- C ---------------- */
step("C · the days are compute()'s: now, a past period, a part first one", async () => {
  const g = add("todos-done", { repeat: "week", target: 2, startDate: "2026-11-04", deadline: null });
  log("2026-11-02", "todo", null, { item: "Before the start" }); log("2026-11-05", "todo", null, { item: "First week" }); log("2026-11-17", "todo", null, { item: "This week" });
  await row(g.id);
  const o = G.get(g.id).outcomes;
  let c = await counted(g.id);
  eq([c.period, c.from, c.to, c.rows.map((r) => r.title), c.saved], ["2026-11-16", "2026-11-16", "2026-11-22", ["This week"], null], "this week");
  c = await counted(g.id, "2026-11-09");
  eq([c.from, c.to, c.total, c.saved.value, c.partial], ["2026-11-09", "2026-11-15", 3, 3, false], "last week, as it was judged");
  c = await counted(g.id, "2026-11-02");
  eq([c.from, c.partial, c.rows.map((r) => r.title), o["2026-11-02"].value], ["2026-11-04", true, ["First week"], 1], "the first week from the goal's own start (GO-03)");
  eq(await counted(g.id, "rubbish"), null, "a key that is no period");
  /* a month, and Money's own month */
  const m = add("money-spend-under", { repeat: "month", target: 100, startDate: "2026-10-01", deadline: null });
  await row(m.id);
  const key = Object.keys(G.get(m.id).outcomes)[0], mc = await counted(m.id, key), pr = M.periodRange(key);
  eq([mc.from, mc.to, mc.total], [pr.from, pr.to, G.get(m.id).outcomes[key].value], "Money's month");
  /* a repeating title goal reads the period's journal, not the vault */
  const t = add("titles-completed", { repeat: "week", target: 1, startDate: "2026-11-02", deadline: null });
  await row(t.id);
  eq([(await counted(t.id)).rows.length, (await counted(t.id, "2026-11-09")).rows.map((r) => r.title), (await counted(t.id, "2026-11-02")).rows.map((r) => r.title)], [0, ["Beta", "Alpha"], ["Old one"]], "each week its own titles");
  Object.assign(W, { weekly: g, monthly: m, titles: t });
});

/* ---------------- D ---------------- */
step("D · every row's source is there; a title and a Money entry open themselves", async () => {
  const none = [];
  W.all.forEach(([id, c]) => c.rows.forEach((r) => {
    if (r.go && typeof K.views[r.go.view] !== "function") none.push(id + " → " + r.go.view);
    if (!r.go && !(id === "todos-done" && r.title === "Stats homework")) none.push(id + ": " + r.title + " leads nowhere");
  }));
  eq([...new Set(none)], [], "routes");
  const seen = new Set();
  for (const [id, c] of W.all) for (const r of c.rows) {
    const k = r.go && JSON.stringify(r.go); if (!k || seen.has(k)) continue; seen.add(k);
    await show(r.go.view, r.go.arg);
    assert(D.getElementById("main").textContent.trim(), id + ": " + k + " is an empty page");
  }
  eq(app.errors, [], "no page failed");
  const entries = W.all.find(([id]) => id === "titles-completed")[1].rows, tx = W.all.find(([id]) => id === "money-spend-under")[1].rows;
  eq(entries.map((r) => r.entry), [W.book.syncId, W.anime.syncId], "a title by its own id");
  assert(tx.every((r) => r.tx), "a Money entry by its own id");
  let opened = null; const was = K.mediaEditor; K.mediaEditor = (e) => { opened = e.title; };
  const a = add("titles-completed"); await show("goals", { id: a.id });
  qa("goal.record-open")[0].click(); await settle();
  K.mediaEditor = was; eq(opened, "Beta", "a title's own editor");
  let one = null; const ed = K.moneyUI.entryEditor; K.moneyUI.entryEditor = (t) => { one = t.payee; };
  const b = add("money-income"); await show("goals", { id: b.id });
  qa("goal.record-open")[0].click(); await settle();
  K.moneyUI.entryEditor = ed; eq(one, "Work", "a Money entry's own editor");
  const s = add("mind-lessons"); await show("goals", { id: s.id });
  qa("goal.record-open")[0].click(); await settle();
  assert(/F1\.1/.test(app.window.location.hash), "a lesson's page: " + app.window.location.hash);
  [a, b, s].forEach((x) => G.remove(x.id));
});

/* ---------------- E, F ---------------- */
step("E · nothing private is in a row", () => {
  const all = JSON.stringify(W.all);
  PRIVATE.forEach((t) => assert(!all.includes(t), "“" + t + "” is in a row"));
});
step("F · reading writes nothing", async () => {
  await row(W.weekly.id);
  const before = JSON.stringify(S), save = K.store.save; let saves = 0;
  K.store.save = function () { saves++; return save.apply(this, arguments); };
  try {
    for (const g of G.all()) { await counted(g.id); for (const k of Object.keys(g.outcomes || {})) await counted(g.id, k); }
  } finally { K.store.save = save; }
  eq(saves, 0, "no save"); assert(JSON.stringify(S) === before, "the state is as it was");
});

/* ---------------- G ---------------- */
const titles = () => qa("goal.record").map((r) => r.querySelector(".k-gl-strong").textContent);
step("G · the page: eight rows, then all; a bar shows its period, with the way back", async () => {
  for (let i = 0; i < 10; i++) log("2026-11-16", "todo", null, { item: "Tick " + i }, { ts: ms("2026-11-16", 9) + i });
  await show("goals", { id: W.weekly.id });
  const card = q("goal.records");
  assert(card && !q("goal.detail").querySelector(".k-gl-coll"), "one card, and the old vault list is gone");
  assert(/^What counted/.test(card.textContent) && /11 records/.test(card.textContent), "its count: " + card.textContent.slice(0, 60));
  eq([titles().length, titles()[0], titles()[1]], [8, "This week", "Tick 9"], "the first eight, newest first");
  const more = q("goal.records-more"); eq(more.textContent, "Show all 11", "the rest");
  more.focus(); more.click();
  eq([titles().length, q("goal.records-more")], [11, null], "in place");
  assert(D.activeElement === qa("goal.record")[8].querySelector("button"), "the reader carries on at the ninth");
  /* a past period */
  const bars = () => qa("goal.period");
  eq(bars().map((b) => [b.tagName, b.getAttribute("aria-pressed")]), [["BUTTON", "false"], ["BUTTON", "false"], ["BUTTON", "true"]], "bars are buttons; this week is shown");
  bars()[1].click(); await settle();
  assert(/Week of 9 Nov · 3 records/.test(q("goal.records").textContent), "last week: " + q("goal.records").textContent.slice(0, 60));
  eq(titles(), ["Taken back", "Stats homework", "Water the plant"], "its rows");
  eq(bars().map((b) => b.getAttribute("aria-pressed")), ["false", "true", "false"], "its bar");
  /* a redraw keeps the place; a visit starts afresh */
  K.rerender(); await settle();
  eq(titles().length, 3, "a redraw stays on last week");
  /* a record changed since the week was judged */
  log("2026-11-14", "todo", null, { item: "Found later" });
  K.rerender(); await settle();
  assert(/Saved as 3 .*when the week ended; the records here now come to 4/.test(q("goal.records-note").textContent), "said: " + (q("goal.records-note") || {}).textContent);
  q("goal.records-now").focus(); q("goal.records-now").click(); await settle();
  eq([titles().length, q("goal.records-now"), bars()[2].getAttribute("aria-pressed")], [8, null, "true"], "back to this week");
  assert(q("goal.records").contains(D.activeElement), "the focus stays in the card");
  bars()[0].click(); await settle();
  assert(/Counted from Wed 4 Nov, when the goal began/.test(q("goal.records-note").textContent), "a part week says so");
  await show("home"); await show("goals", { id: W.weekly.id });
  eq(titles()[0], "This week", "a new visit is on this week");
  /* sixty at a time */
  for (let i = 0; i < 90; i++) log("2026-11-16", "todo", null, { item: "Many " + i }, { ts: ms("2026-11-16", 14) + i });
  await show("home"); await show("goals", { id: W.weekly.id });
  const seen = [titles().length];
  while (q("goal.records-more")) { seen.push(q("goal.records-more").textContent); q("goal.records-more").click(); seen.push(titles().length); }
  eq(seen, [8, "Show 60 more of 101", 68, "Show 33 more of 101", 101], "by sixty");
  /* nothing yet, and a count kept by hand */
  await show("goals", { id: W.titles.id });
  eq([q("goal.records-empty").textContent, titles().length], ["Nothing has counted yet.", 0], "one short line");
  const hand = G.add({ title: "By hand", type: "custom-manual", target: 3 });
  await show("goals", { id: hand.id });
  eq(q("goal.records"), null, "no card for a count kept by hand");
  assert(/yourself/.test(q("goal.counted").textContent), "which says so");
  G.remove(hand.id);
});

/* ---------------- H ---------------- */
step("H · Hide amounts hides the rows, the total and the history", async () => {
  await show("goals", { id: W.monthly.id });
  assert(/£45\.30|£122\.30/.test(q("goal.records").textContent), "shown: " + q("goal.records").textContent.slice(0, 80));
  /* over a bar the pence would run into the next one (48 px on a tablet); its label keeps them */
  const now = qa("goal.period").pop();
  assert(/^£\d+$/.test(now.firstElementChild.textContent) && /£\d+\.\d\d/.test(now.getAttribute("aria-label")), "a bar's figure in whole pounds: " + now.firstElementChild.textContent + " / " + now.getAttribute("aria-label"));
  /* a part period's bar is the colour of the chosen period's ground, so it changes when chosen */
  assert(/histbar\[data-state="none"\]\[aria-pressed="true"\] > i/.test(require("fs").readFileSync(require("path").join(__dirname, "../css/views/goals.css"), "utf8")), "a chosen part period keeps a visible bar");
  M.setHidden(true);
  try {
    await show("home"); await show("goals", { id: W.monthly.id });
    /* the primitive keeps the text under its mask (its width never changes) and says "amount hidden" */
    const vals = qa("goal.record-value"), bare = (n) => { const c = n.cloneNode(true); c.querySelectorAll(".k-amount[data-state~='hidden']").forEach((x) => x.remove()); return c.textContent; };
    assert(vals.length && vals.every((v) => v.querySelector(".k-amount[data-state~='hidden']") && !/\d/.test(bare(v))), "a row's amount: " + vals.map(bare).join(" "));
    assert(!/£|\d\.\d\d/.test(bare(q("goal.records"))), "the total: " + bare(q("goal.records")));
    qa("goal.period").forEach((b) => assert(b.querySelector(".k-amount[data-state~='hidden']") && !/£\d|\d\.\d\d/.test(b.getAttribute("aria-label")), "a bar's figure: " + bare(b) + " / " + b.getAttribute("aria-label")));
  } finally { M.setHidden(false); }
  eq(app.errors, [], "no error");
});

/* ---------------- I ---------------- */
step("I · a pull that gives this goal another number: a bar still shows this goal's records (GO-28)", async () => {
  const items = S.goals.items, mine = items.find((g) => g.id === W.weekly.id), was = mine.id;
  mine.createdAt += 7;                                    // the suite's clock stands still: this goal's own moment
  await show("goals", { id: was });
  const theirs = G.normalise({ id: was, title: "THEIR goal", type: "mind-lessons", target: 5, startDate: FROM, createdAt: 1764000900000 });
  mine.id = 990; items.push(theirs);                      // the pull lands with the page drawn
  qa("goal.period")[1].click(); await settle();
  assert(/Week of 9 Nov · \d+ record/.test(q("goal.records").textContent) && titles().includes("Stats homework"), "this goal's week, not theirs: " + q("goal.records").textContent.slice(0, 80));
  /* and once it is gone, a bar says so and leaves what is shown */
  items.splice(items.indexOf(mine), 1);
  const before = titles();
  qa("goal.period")[0].click(); await settle();
  eq([titles(), q("goal.records").getAttribute("aria-busy"), qa("goal.period")[1].getAttribute("aria-pressed")], [before, "false", "true"], "a goal that is gone");
  assert(/Look again/.test(D.getElementById("toast").textContent), "said");
  items.splice(items.indexOf(theirs), 1); mine.id = was; items.push(mine);
  eq(app.errors, [], "no error");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + (e && e.stack ? e.stack.split("\n").slice(0, 24).join("\n       ") : e)); }
  }
  console.log(failed ? `\nsmoke272: ${failed} of ${steps.length} steps FAILED` : `\nsmoke272: all ${steps.length} steps passed`);
  process.exit(failed ? 1 : 0);
})();

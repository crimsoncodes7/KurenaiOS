/* Kurenai OS — smoke221.test.js
   Code: every skill provable and in spaced retrieval, and retrieval beside
   the reviews (kos-qol-14, 11 December 2026).

     A · provable  every one of the 259 skills is proven by a released
                 lesson task, a Rider project's milestone or a lesson
                 practice item (as "Prove it now"
                 reads them: an item without concepts proves its lesson's
                 first two); the eight that could not be (var, const,
                 escapes, jagged, unicode, file-formats, linear-search,
                 sql-index) each name theirs, and the Skill map's panel for
                 const offers it
     B · cards   every skill has at least one retrieval card; no card id was
                 registered twice (KOS_CODE.DUPES); every card's first three
                 variations are whole (a predict has its program, a write its
                 cases and answer); the shipped cards keep their ids
     C · schedule  a practice item's first pass proves its skill and puts its
                 card into retrieval, once: the next day in stage 1, two
                 days on elsewhere (12 December 2026)
     D · Today   KOS.today.build(day).retrieval counts the Code cards due on
                 that day and names their lessons; null when none are due or
                 Code was never opened; the morning Daily Review's Today step
                 carries it and draws one row that opens Code's Retrieval
     E · Review  #/review's "by kind" strip has a Code retrieval kind with the
                 count due, whose Start opens Code's Retrieval page; it stays
                 out for someone who never opened Code
     F · checks  tools/lib/code-content.js programs() runs every PREDICT card
                 (cs_diff and the interpreter checks missed them: a card's
                 variation never carries its kind)
     G · boot    Code's registries in the boot index are value rows under
                 code.F: a lazy boot rebuilds each card's id, title, lesson,
                 concepts and kind before content-code loads, and Today
                 counts retrieval from them without loading it
     Z · budget  boot JS at or below 5,370,002 B, the lazy index current,
                 run_smoke finds this

   Run: node tools/smoke221.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { boot } = require("./lib/app-harness");
const { loadCode, programs } = require("./lib/code-content.js");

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
async function fresh(opts) {
  if (app && app.window) app.window.close();
  app = await boot(Object.assign({ eager: true, clock: "2026-12-11T12:00:00" }, opts || {}));
  K = app.KOS; doc = app.document; W = app.window;
  await app.settle();
  eq(app.errors, [], "boot errors");
}
const EIGHT = ["var", "const", "escapes", "jagged", "unicode", "file-formats", "linear-search", "sql-index"];

step("boot", async () => { await fresh(); });

/* ---------------- A · every skill provable ---------------- */
step("A · every skill can be proven in the app: the 259 of C# and SQL, T3's, and the Python path's", async () => {
  const C = K.code, CC = W.KOS_CODE.CONCEPTS;
  eq(Object.keys(CC).filter((c) => !/^(P|T3|D)/.test(CC[c].lesson)).length, 259, "the skill count of C# and SQL");
  const by = {};
  C.allTasks().forEach((t) => { if (!t.retrievalOnly && C.lesson(t.lesson) && C.hasLesson(t.lesson)) (t.concepts || []).forEach((c) => { by[c] = by[c] || "task " + t.id; }); });
  C.lessons().forEach((l) => {
    if (!C.hasLesson(l.ref)) return;
    const pr = (C.content(l.ref) || {}).practice || {};
    const lead = C.conceptsOf(l.ref).map((x) => x.id).slice(0, 2);
    ["predict", "fill", "bug"].forEach((k) => (pr[k] || []).forEach((it) => (it.concepts && it.concepts.length ? it.concepts : lead).forEach((c) => { by[c] = by[c] || "practice " + l.ref + " " + it.id; })));
  });
  /* a Rider project's milestone proves every skill of the lessons it names */
  C.projects().forEach((pj) => (pj.milestones || []).forEach((m) => (m.lessons || []).forEach((l) => C.conceptsOf(l).forEach((c) => { by[c.id] = by[c.id] || "project " + pj.id; }))));
  const none = Object.keys(CC).filter((c) => !by[c]);
  eq(none, [], "skills nothing proves");
  EIGHT.forEach((c) => {
    const pr = (C.content(CC[c].lesson) || {}).practice || {};
    assert(["predict", "fill", "bug"].some((k) => (pr[k] || []).some((it) => (it.concepts || []).includes(c))), c + ": a practice item names it");
  });
  /* the Skill map's panel offers the practice for const */
  C.recordPractice("1.1", "p1");
  K.show("code", { page: "skills" }); await app.settle();
  const b = q("[data-concept='const'], [data-id='const']");
  assert(b, "const on the Skill map");
  b.click(); await app.settle();
  const btn = q("[data-ui~='code.concept-panel'] [data-ui~='code.prove-now']");
  assert(btn && /1\.3's practice/.test(btn.textContent), "const: Prove it in 1.3's practice: " + (btn && btn.textContent));
  assert(!q("[data-ui~='code.prove-none']"), "no skill panel says it can't be proven");
});

/* ---------------- B · a card for every skill ---------------- */
step("B · every skill has a retrieval card; none registered twice", () => {
  const KC = W.KOS_CODE, CC = KC.CONCEPTS, cards = Object.values(KC.CARDS);
  eq(KC.DUPES || [], [], "ids registered twice");
  const has = new Set();
  cards.forEach((c) => (c.concepts || []).forEach((x) => { assert(CC[x], c.id + ": a real skill " + x); has.add(x); }));
  eq(Object.keys(CC).filter((c) => !has.has(c)), [], "skills with no card");
  /* the shipped cards keep their ids and skills */
  [["u1-swap", "assign"], ["u2-switch", "switch-expr"], ["u5-dates", null], ["u9-generic", null], ["u11-async", null], ["u2-logic", "logical"]].forEach(([id, c]) => {
    assert(KC.CARDS[id], "the shipped card " + id);
    if (c) assert(KC.CARDS[id].concepts.includes(c), id + " still proves " + c);
  });
  /* every card's first variations are whole */
  const { variation } = require("./lib/code-content.js");
  cards.forEach((cd) => {
    for (let n = 1; n <= 3; n++) {
      const v = variation(cd, n);
      assert(v.prompt && v.label != null, cd.id + " v" + n + ": prompt and label");
      if (cd.kind === "predict") assert(v.src, cd.id + " v" + n + ": a program to predict");
      if (cd.kind === "write") assert(v.answer && (v.cases || []).length, cd.id + " v" + n + ": cases and an answer");
    }
  });
});

/* ---------------- C · proof puts the card into retrieval ---------------- */
step("C · a practice pass proves its skill and schedules the card once", () => {
  const C = K.code, st = () => K.store.state.code;
  assert(!st().cards["u1-const"], "not scheduled before");
  C.recordPractice("1.3", "p4", ["const"]);
  assert(st().proven.const, "const proven");
  const s = st().cards["u1-const"];
  assert(s && s.due === "2026-12-12", "u1-const (stage 1) due the next day: " + JSON.stringify(s));
  C.recordPractice("1.3", "p4", ["const"]);
  eq(st().cards["u1-const"].due, "2026-12-12", "a second pass leaves the schedule");
  C.recordPractice("12.3", "p3", ["linear-search"]);
  assert(st().cards["u12-linear"] && st().cards["u12-linear"].due === "2026-12-13", "linear search's card (unit 12) two days on");
});

/* ---------------- D · Today ---------------- */
step("D · KOS.today.build carries Code retrieval; the morning review draws it", async () => {
  eq(K.today.build("2026-12-11").retrieval, null, "nothing due today yet");
  const r = K.today.build("2026-12-13").retrieval;
  assert(r && r.n >= 2 && r.lessons.includes("1.3") && r.lessons.includes("12.3"), "two due on the 13th: " + JSON.stringify(r));
  K.store.state.code.cards["u1-const"].due = "2026-12-11";
  const t = K.today.build("2026-12-11").retrieval;
  eq(t && t.n, 1, "one due today");
  eq(t.lessons, ["1.3"], "its lesson");
  /* the morning Daily Review's Today step */
  const c = K.dayReview.content("morning", { now: Date.parse("2026-12-11T08:00:00") });
  const today = c.steps.find((s) => s.id === "today");
  assert(today && today.retrieval && today.retrieval.n === 1, "the Today step carries it: " + JSON.stringify(c.steps.map((s) => s.id)));
  const src = fs.readFileSync(path.join(ROOT, "js/modules/dayreview.js"), "utf8");
  assert(/review\.code-retrieval[\s\S]{0,200}KOS\.show\("code", \{ page: "retrieval" \}\)/.test(src), "its row opens Code's Retrieval");
  /* the Mind line is untouched: the spaces' rows are their own */
  assert(Array.isArray(K.today.build("2026-12-11").spaces), "spaces still listed");
});

/* ---------------- E · Review ---------------- */
step("E · #/review lists Code retrieval by kind and opens it", async () => {
  K.show("review", { tab: "due" }); await app.settle();
  const kind = q("[data-ui~='review.kind-code']");
  assert(kind, "the Code retrieval kind");
  assert(/\b1\b/.test(kind.textContent) && /Code retrieval/.test(kind.textContent), "its count: " + kind.textContent);
  const start = q("[data-ui~='review.kind-code-start']", kind);
  assert(start, "a Start button");
  start.click(); await app.settle();
  assert(/#\/code\/retrieval/.test(W.location.hash), "opens Code's Retrieval: " + W.location.hash);
  /* the other three kinds are still there */
  K.show("review", { tab: "due" }); await app.settle();
  ["review.kind-cards", "review.kind-questions", "review.kind-redo"].forEach((k) => assert(q("[data-ui~='" + k + "']"), k));
  /* someone who never opened Code sees no Code kind and no Today line */
  await fresh();
  K.show("review", { tab: "due" }); await app.settle();
  assert(!q("[data-ui~='review.kind-code']"), "no Code kind before Code is opened");
  eq(K.today.build("2026-12-11").retrieval, null, "no Today line either");
});

/* ---------------- F · the predict cards are checked ---------------- */
step("F · programs() runs every predict card (cs_diff's corpus)", () => {
  const { K: KC, content } = loadCode();
  const ps = programs(KC, content);
  const predict = Object.values(KC.CARDS).filter((c) => c.kind === "predict");
  assert(predict.length > 50, "predict cards: " + predict.length);
  predict.forEach((c) => assert(ps.some((p) => p.kind === "card-predict" && p.where === "card " + c.id + " v1"), c.id + " is in the corpus"));
  const runs = ps.filter((p) => p.kind === "card-predict").length;
  eq(runs, predict.length * 20, "twenty variations of each");
  /* and the new practice items are in it */
  ["code:1.3 predict p4", "code:1.5 predict p3", "code:12.3 predict p3"].forEach((w) => assert(ps.some((p) => p.where === w), w));
});

/* ---------------- G · the boot index ---------------- */
step("G · Code's boot index rows are values under code.F; a lazy boot rebuilds them", async () => {
  const src = fs.readFileSync(path.join(ROOT, "js/data/lazy-index.js"), "utf8");
  const win = {}; new Function("window", src)(win);
  const ix = win.KOS_LAZY_INDEX.code;
  eq(ix.F.CARDS.slice(0, 3), ["title", "lesson", "concepts"], "the cards' fields");
  assert(Array.isArray(ix.CARDS["u1-const"][0]), "a card row is values");
  assert(!src.includes('"id":"u1-const"'), "no row repeats its key as an id");
  assert(!Object.keys(ix.TASKS).some((id) => /^(d|k|wp)-/.test(id)), "no bank task at boot");
  const lazyApp = await boot({ lazy: true, clock: "2026-12-11T12:00:00" });
  try {
    await lazyApp.settle();
    const L = lazyApp.KOS.lazy;
    assert(!L.ready("content-code"), "content-code not loaded at boot");
    const cd = lazyApp.window.KOS_CODE.CARDS["u12-route"];
    eq([cd.id, cd.title, cd.lesson, cd.concepts, cd.kind], ["u12-route", "A path back", "12.14", ["route-planner"], "predict"], "a stub card");
    const st = lazyApp.KOS.store.state;
    st.code = { v: 1, tasks: {}, lessons: { "12.14": { at: 1 } }, proven: { "route-planner": { at: 1, by: "task" } }, cards: { "u12-route": { due: "2026-12-10", ivl: 2, ef: 2.5, reps: 0, lapses: 0, n: 1 } }, practice: {} };
    const r = lazyApp.KOS.today.build("2026-12-11").retrieval;
    eq(r, { n: 1, lessons: ["12.14"] }, "Today counts it from the stubs");
    assert(!L.ready("content-code"), "still not loaded");
  } finally { lazyApp.window.close(); }
});

/* ---------------- Z · budget ---------------- */
step("Z · boot JS <= 5,370,002 B, the lazy index current, run_smoke finds smoke221", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) for (const x of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(x[1]);
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((x) => !/^https?:/.test(x) && x !== "js/env.local.js");
  const bytes = all.filter((x) => !held.has(x)).reduce((n, x) => n + fs.statSync(path.join(ROOT, x)).size, 0);
  assert(bytes <= 5370002, "boot JS must stay <= 5,370,002 B (smoke205): got " + bytes);
  ["js/data/content/code-cards.js", "js/data/content/code-daily.js", "js/data/content/code-katas.js", "js/data/content/code-weekend.js"].forEach((f) => assert(held.has(f), f + " loads with content-code, not at boot"));
  const gl = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(gl.status === 0, "gen_lazy_index --check: " + gl.stdout + gl.stderr);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke221/.test(ls.stdout), "run_smoke --list finds smoke221");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 5).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE221 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE221 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();

/* Kurenai OS — smoke263.test.js
   Mind's Y1, Learning and memory: sixteen lessons in two units, their checkpoints and the memory
   labs in place (docs/mind-plan.md §2.3; invariants 137, 141, 168).

   The claims:

     A · THE UNIT. How memory works (Y1.1–Y1.9) and Learning on purpose (Y1.10–Y1.16) are released
         whole and in order, and every page of each draws with its text and no error.
     B · THE LADDER. Every concept of both units reaches Recall, Explain, Apply and Evaluate.
     C · THE QUESTIONS. Right answers are spread over A, B and C and are never the longest option;
         every option has its own why.
     D · THE EVIDENCE. Every evidence block carries one of the three marks, a body and a source, and
         the page shows all three.
     E · THE LOCKS. Y1.U1 waits for the whole Foundation path, Y1.U2 for Y1.U1, its checkpoint passed.
     F · THE CHECKPOINTS. A synthesis under twenty words passes nothing; a good attempt passes and
         pays once; a scenario missed and put right the same day counts for the pass, and for Apply
         only on a later day.
     G · THE LABS open inside Y1.4, Y1.5 and Y1.6, each its own, and opening one writes nothing.
     H · A LAZY BOOT computes the same locks, reach and spine as an eager one before Mind's content is
         in, then draws a Y1 page with its text.
     I · THE NUMBERS. tools/mind_numbers_check.mjs passes, and fails on a copy with one Y1 number
         changed: a study's figure, a sum, a table's cell, a number in words, a checkpoint's.

   Run: node tools/smoke263.test.js                                                            */
"use strict";
const fs = require("fs"), os = require("os"), path = require("path");
const { spawnSync } = require("child_process");
const { boot, ROOT } = require("./lib/app-harness");

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }

const CLOCK = "2026-12-22T10:00:00", DAY = 864e5, seq = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => "Y1." + (a + i));
const UNITS = { "Y1.U1": seq(1, 9), "Y1.U2": seq(10, 16) }, ALL = [].concat(UNITS["Y1.U1"], UNITS["Y1.U2"]), CPS = { "Y1.U1": "Y1.9", "Y1.U2": "Y1.16" };
const LABS = { "Y1.4": "order", "Y1.5": "curve", "Y1.6": "scene" };
let app, K, M, C, doc, afterF;
const ui = (hook, root) => (root || doc).querySelector("[data-ui~='" + hook + "']");
const every = (hook, root) => [...(root || doc).querySelectorAll("[data-ui~='" + hook + "']")];
const text = (n) => (n ? n.textContent.replace(/\s+/g, " ").trim() : "");
const plain = (s) => String(s).replace(/<[^>]+>|[*`]/g, "").replace(/\s+/g, " ").trim();
const words = (n) => Array.from({ length: n }, (_, i) => "word" + i).join(" ");
const rungs = (id) => M.ladder(id).rungs.map((on) => (on ? 1 : 0)).join("");
const openPage = (id, i) => { const u = M.ui(); u.page = u.page || {}; u.page[id] = i; K.show("ref", { subject: "mind", ref: id }); };
async function anew(o) {
  if (app) app.window.close();
  app = await boot(Object.assign({ clock: CLOCK }, o || {}));
  K = app.KOS; M = K.mind; C = app.window.KOS_MIND; doc = app.document;
  eq(app.errors, [], "boot errors");
}
function readAndCheck(id) { M.pages(id).forEach((_, i) => M.markPage(id, i)); M.checkItems(id).forEach((it, q) => M.answerCheck(id, q, it.a)); }
const ticks = (u) => Object.fromEntries(C.CHECKPOINTS[u].synthesis.rubric.map((_, i) => [i, true]));
const right = (u) => Object.fromEntries(C.CHECKPOINTS[u].apply.map((_, i) => [i, true]));
const pass = (u) => M.recordCheckpoint(u, { cards: 8, apply: right(u), synth: { bullets: [words(24)], ticks: ticks(u) } });
function finishUnit(u) { C.released(u).forEach((id) => { if (C.LESSONS[id].kind === "checkpoint") { M.pages(id).forEach((_, i) => M.markPage(id, i)); pass(u); } else readAndCheck(id); }); }
/* everything a page's block says, as the learner reads it */
function said(b) {
  const out = [];
  (function walk(v, k) {
    if (typeof v === "string") { if (!/^(id|ref|lab|tag|tone|kind|type|main|src)$/.test(k) && v.length > 12) out.push(plain(v)); }
    else if (Array.isArray(v)) v.forEach((x) => walk(x, k));
    else if (v && typeof v === "object") Object.keys(v).forEach((x) => walk(v[x], x));
  })(b, "");
  return out;
}

/* ---------------- A ---------------- */
step("A · sixteen lessons in two units, all released and in order", async () => {
  await anew();
  const path1 = C.PATHS.find((p) => p.id === "Y1");
  eq(path1.units.map((u) => [u.id, u.n]), [["Y1.U1", 9], ["Y1.U2", 7]], "the path's units");
  Object.keys(UNITS).forEach((u) => {
    eq(C.released(u), UNITS[u], u + "'s lessons");
    eq(C.released(u).map((id) => C.LESSONS[id].n), UNITS[u].map((_, i) => i + 1), u + "'s order");
    eq(UNITS[u].filter((id) => C.LESSONS[id].kind === "checkpoint"), [CPS[u]], u + " ends on its checkpoint");
  });
  eq(M.lessons().map((l) => l.id).filter((id) => /^Y1\./.test(id)), ALL, "the subject lists them in order");
});
step("A · every page of every lesson draws, with its own words and no error", () => {
  /* every unit before Y1.U2 finished, so none of these pages is locked */
  ["F1", "F2", "Y1.U1"].forEach(finishUnit);
  let n = 0;
  ALL.forEach((id) => {
    assert(M.pages(id).length >= (C.LESSONS[id].kind === "checkpoint" ? 1 : 6), id + "'s pages: " + M.pages(id).length);
    M.pages(id).forEach((p, i) => {
      n++; openPage(id, i);
      const t = text(doc.getElementById("main"));
      /* a checkpoint is one page, headed by its lesson's title */
      assert(t.includes(plain(C.LESSONS[id].kind === "checkpoint" ? C.LESSONS[id].title : p.t)) && t.length > 200, id + " page " + i + " draws");
      assert(!/undefined|NaN|\[object|\bnull\b/.test(t), id + " page " + i + ": " + (t.match(/.{30}(undefined|NaN|\[object|\bnull\b).{10}/) || [""])[0]);
      (p.blocks || []).filter((b) => b.p || b.h || b.table || b.evidence || b.list).forEach((b) => said(b).forEach((s) => assert(t.includes(s), id + " page " + i + " leaves out: " + s.slice(0, 80))));
    });
  });
  assert(n >= 14 * 6 + 2, "all the pages: " + n);
  eq(app.errors, [], "no errors");
});

/* ---------------- B, C, D ---------------- */
const mine = () => Object.keys(C.CONCEPTS).filter((id) => ALL.includes(C.CONCEPTS[id].lesson));
step("B · every concept of both units reaches all four rungs", () => {
  const ids = mine();
  assert(ids.length >= 25, "two units' concepts: " + ids.length);
  ids.forEach((id) => { eq(M.reach(id), [true, true, true, true], id + "'s reach"); assert(C.CONCEPTS[id].cards.length >= 2, id + "'s cards"); });
  ALL.forEach((id) => assert(C.LESSONS[id].concepts.every((c) => C.CONCEPTS[c]), id + " names a concept that is not there"));
  const r = spawnSync(process.execPath, [path.join(ROOT, "tools/mind_tree_check.mjs")], { encoding: "utf8" });
  eq(r.status, 0, "the release check: " + r.stderr.slice(0, 300));
});
step("C · right answers are spread over A, B and C, and never the longest", () => {
  const sets = {};
  ALL.forEach((id) => { if (M.checkItems(id).length) sets[id] = M.checkItems(id); });
  Object.keys(CPS).forEach((u) => { sets[CPS[u]] = C.CHECKPOINTS[u].apply; });
  eq(Object.keys(sets).sort(), ALL.slice().sort(), "every lesson asks something");
  sets.own = [].concat(...mine().map((id) => ((C.CONCEPTS[id].routes || {}).apply) || []));
  const share = {};
  Object.keys(sets).forEach((k) => {
    const at = [0, 0, 0];
    sets[k].forEach((it, i) => {
      const len = it.options.map((o) => plain(o).length), name = k + " question " + i;
      eq([it.options.length, it.why.length], [3, 3], name + "'s options and whys");
      assert(it.why.every((w) => plain(w).length > 15), name + ": a why for each");
      assert(it.a >= 0 && it.a < 3, name + "'s answer");
      assert(!len.every((x, o) => o === it.a || x < len[it.a]), name + ": the right option is the longest (" + it.options[it.a] + ")");
      at[it.a]++;
      if (k === "own") return; const u = C.LESSONS[k].unit; (share[u] = share[u] || [0, 0, 0])[it.a]++;
    });
    assert(at.filter(Boolean).length === 3, k + ": right answers at " + at);
  });
  Object.keys(share).forEach((u) => { const n = share[u].reduce((a, b) => a + b); share[u].forEach((x, i) => assert(x / n > 0.22 && x / n < 0.45, u + ": " + "ABC"[i] + " is right " + x + " times in " + n)); });
});
step("D · every evidence block has a mark, a body and a source, and shows them", () => {
  let n = 0;
  const seen = {};
  ALL.forEach((id) => M.pages(id).forEach((p, i) => (p.blocks || []).forEach((b) => {
    if (!b.evidence) return;
    n++;
    const e = b.evidence, at = id + " page " + i + ": " + (e.t || "");
    assert(["robust", "debated", "failed"].includes(e.tag), at + ": tag " + e.tag); seen[e.tag] = 1;
    assert(plain(e.body || "").length > 60, at + ": a body");
    assert(/\b(18|19|20)\d\d\b/.test(e.src || ""), at + ": a named source with its year");
    openPage(id, i);
    const t = text(doc.getElementById("main"));
    assert(t.includes(plain(e.body)) && t.includes(plain(e.src)), at + ": drawn whole");
    assert(new RegExp({ robust: "robust", debated: "debated", failed: "failed to replicate" }[e.tag], "i").test(t), at + ": the mark in words");
  })));
  assert(n >= 60, "evidence blocks: " + n);
  eq(Object.keys(seen).sort(), ["debated", "failed", "robust"], "all three marks are used");
});

/* ---------------- E ---------------- */
step("E · Y1.U1 waits for the whole Foundation path", async () => {
  await anew();
  assert(M.lock("Y1.U1") && /Thinking well/.test(M.lock("Y1.U1").after), "locked at first");
  assert(!M.nextLesson().unit.startsWith("Y1"), "and never the next lesson");
  finishUnit("F1");
  assert(M.lock("Y1.U1"), "F1 alone does not open it");
  C.released("F2").filter((id) => C.LESSONS[id].kind !== "checkpoint").forEach(readAndCheck);
  assert(M.lock("Y1.U1"), "nor F2 with its checkpoint still to pass");
  eq(M.lock("Y1.U1").need.map((x) => x.sub), ["Pass the checkpoint"], "and that is the one thing it names");
  pass("F2");
  eq(M.lock("Y1.U1"), null, "Foundation finished: open");
  assert(M.lock("Y1.U2"), "Y1.U2 is still locked");
  K.store.flush && K.store.flush();
  afterF = Object.fromEntries(Object.keys(app.window.localStorage).map((k) => [k, app.window.localStorage.getItem(k)]));
});
step("E · Y1.U2 waits for Y1.U1, its checkpoint passed", async () => {
  K.show("ref", { subject: "mind", ref: "Y1.10" }); await app.settle();
  assert(/locked|opens (after|once|when)/i.test(text(doc.getElementById("main"))), "the lesson's page says it is locked");
  UNITS["Y1.U1"].slice(0, 8).forEach(readAndCheck);
  eq(M.lock("Y1.U2").need.map((x) => x.label), ["Y1.9 " + C.LESSONS["Y1.9"].title], "only the checkpoint is left");
  const bad = M.recordCheckpoint("Y1.U1", { cards: 8, apply: {}, synth: { bullets: [words(24)], ticks: ticks("Y1.U1") } });
  assert(!bad.pass && M.lock("Y1.U2"), "a failed try does not open it");
  pass("Y1.U1");
  eq(M.lock("Y1.U2"), null, "passed: open");
});

/* ---------------- F ---------------- */
Object.keys(CPS).forEach((u) => step("F · " + CPS[u] + ": twenty words, two thirds right, and Apply only on a later day", async () => {
  await anew({ storage: afterF });
  if (u === "Y1.U2") finishUnit("Y1.U1");
  const id = CPS[u], cp = C.CHECKPOINTS[u], need = Math.ceil(cp.apply.length * 2 / 3), xp = () => K.store.state.governor.xp + K.store.state.governor.gold;
  const p0 = xp(), n0 = K.sessions.all().length;
  /* short */
  let out = M.recordCheckpoint(u, { cards: 8, apply: right(u), synth: { bullets: [words(19)], ticks: ticks(u) } });
  eq([out.pass, out.paid, out.missing.words, M.finished(id)], [false, false, 1, false], "nineteen words, every box ticked");
  eq([xp(), K.sessions.all().length], [p0, n0], "nothing paid, nothing logged");
  /* a miss put right the same day, on a concept with no other way to Apply held yet */
  delete K.store.state.mind.checkpoints[u];
  const qi = cp.apply.findIndex((it) => cp.apply.filter((x) => x.concept === it.concept).length === 1 && !M.ladder(it.concept).rungs[2]);
  assert(qi >= 0, "a scenario that is its concept's only one here");
  const cid = cp.apply[qi].concept, wrong = (cp.apply[qi].a + 1) % 3;
  eq(M.answerScenario(u, qi, wrong), { ok: false, counts: false }, "a miss");
  eq(M.answerScenario(u, qi, cp.apply[qi].a), { ok: true, counts: false }, "right the same day: right, and no evidence yet");
  const apply = { [qi]: true };
  for (let i = 0; Object.keys(apply).length < need; i++) if (i !== qi) { eq(M.answerScenario(u, i, cp.apply[i].a), { ok: true, counts: true }, "scenario " + i); apply[i] = true; }
  out = M.recordCheckpoint(u, { cards: 8, apply, synth: { bullets: [words(24)], ticks: ticks(u) } });
  eq([out.pass, out.paid, out.right], [true, true, need], "it counts for the pass");
  assert(M.finished(id) && xp() > p0, "finished and paid");
  eq(M.ladder(cid).rungs[2], false, cid + " has no Apply today: " + rungs(cid));
  Object.values(K.store.state.mind.checkpoints[u].answers).forEach((a) => { a.at -= DAY; });
  eq(M.answerScenario(u, qi, cp.apply[qi].a), { ok: true, counts: true }, "right on another day counts");
  eq(M.ladder(cid).rungs[2], true, cid + " reaches Apply");
  const p1 = xp(); out = pass(u);
  eq([out.pass, out.paid, xp()], [true, false, p1], "a second pass is not paid");
}));
step("F · on the page: it starts, and Finish waits for twenty words", async () => {
  await anew({ storage: afterF });
  UNITS["Y1.U1"].slice(0, 8).forEach(readAndCheck);
  const u = "Y1.U1", cp = C.CHECKPOINTS[u];
  openPage("Y1.9", 0); await app.settle();
  ui("mind.cp-start").click(); await app.settle();
  assert(ui("mind.cp-card"), "it starts with its cards");
  const at = (words) => { M.ui().cp = { [u]: { step: "synth", i: 0, cards: 8, apply: right(u), map: null, synth: [words], ticks: ticks(u) } }; openPage("Y1.9", 0); };
  at(words(19)); await app.settle();
  ui("mind.cp-finish").click(); await app.settle();
  assert(!M.finished("Y1.9") && ui("mind.cp-finish"), "nineteen words: Finish does not finish");
  assert(/20 words or more/.test(text(ui("mind.checkpoint").querySelector("[role='alert']"))), "and says why");
  const box = ui("mind.checkpoint").querySelector("textarea, input[type='text'], [contenteditable]");
  box.value = words(24); box.dispatchEvent(new app.window.Event("input", { bubbles: true })); await app.settle();
  assert(ui("mind.checkpoint").querySelector("[role='alert']").hidden && /enough/.test(text(ui("mind.cp-words"))), "the complaint goes once there are enough words");
  at(words(20)); await app.settle();
  ui("mind.cp-finish").click(); await app.settle();
  assert(M.finished("Y1.9"), "twenty words: passed");
  assert(/Checkpoint passed/.test(text(doc.getElementById("main"))), "and it says so: " + text(doc.getElementById("main")).slice(0, 300));
  eq(doc.querySelectorAll(".k-mind-insp-concepts li").length, cp.concepts.length, "the inspector lists every concept of the unit, not the first eight");
  eq(cp.apply.length, 10, "ten scenarios"); eq(app.errors, [], "no errors");
});

/* ---------------- G ---------------- */
step("G · each lab opens inside its own lesson and writes nothing", async () => {
  await anew({ storage: afterF });
  for (const id of Object.keys(LABS)) {
    const pages = M.pages(id), at = pages.findIndex((p) => (p.blocks || []).some((b) => b.self));
    assert(at >= 0, id + " has its lab");
    eq(pages[at].blocks.filter((b) => b.self).map((b) => b.self.lab), [LABS[id]], id + "'s own lab");
    openPage(id, at); await app.settle();
    const card = ui("mind.self-card"); assert(card && !ui("mind.self"), id + ": a card first, and nothing starts by itself");
    const was = JSON.stringify(K.store.state.mind), purse = JSON.stringify(K.store.state.governor);
    ui("mind.self-open", card).click(); await app.settle();
    eq(ui("mind.self").getAttribute("data-lab"), LABS[id], id + ": it opens in place");
    assert(text(ui("mind.self")).length > 60, id + ": with its words");
    eq([JSON.stringify(K.store.state.mind) === was, JSON.stringify(K.store.state.governor) === purse], [true, true], id + ": nothing kept, nothing paid");
  }
  const Y = K.memory; assert(Y.LISTS.every((l) => l.length === 15), "fifteen words, as Y1.4 says");
  eq(app.errors, [], "no errors");
});

/* ---------------- H ---------------- */
step("H · a lazy boot reads the same locks, reach and spine, and draws a page with its text", async () => {
  const look = (a) => {
    const m = a.KOS.mind, w = a.window.KOS_MIND;
    const all = [].concat(...w.PATHS.map((p) => p.units.map((u) => u.id)));
    return JSON.stringify({
      locks: all.map((u) => { const l = m.lock(u); return [u, l && l.after, l && l.need.map((x) => [x.label, x.sub])]; }),
      reach: Object.keys(w.CONCEPTS).sort().map((c) => [c, m.reach(c), m.ladder(c).rungs]),
      next: m.nextLesson().id, spine: a.window.KOS_DATA.mind, lessons: m.lessons().map((l) => [l.id, l.title, l.unit, l.kind])
    });
  };
  for (const storage of [{}, afterF]) {
    const eager = await boot({ clock: CLOCK, storage }), lazy = await boot({ clock: CLOCK, storage, lazy: true });
    const loaded = () => lazy.lazy.loaded.some((s) => /content\/mind-y1/.test(s));
    assert(!loaded(), "Y1's text is not in at boot");
    assert(look(lazy) === look(eager), "the same locks, reach and spine");
    assert(!loaded(), "and reading them loaded nothing");
    if (storage === afterF) {
      eq(lazy.KOS.mind.nextLesson().id, "Y1.1", "with Foundation finished, Y1.1 is next");
      lazy.KOS.show("ref", { subject: "mind", ref: "Y1.1" }); await lazy.settle();
      assert(loaded(), "opening a lesson brings the text in");
      const first = eager.window.KOS_MIND.LESSONS["Y1.1"].pages[0], t = text(lazy.document.getElementById("main"));
      assert(t.includes(plain(first.t)) && t.includes(plain(first.blocks[0].story)), "and the page has its story");
      assert(look(lazy) === look(eager), "the same again with the text in");
      eq([lazy.lazy.misses, lazy.errors], [[], []], "nothing read before it was in, no errors");
    }
    eager.window.close(); lazy.window.close();
  }
});

/* ---------------- I ---------------- */
step("I · the numbers check passes, and fails on one wrong number in Y1", () => {
  const run = (dir) => spawnSync(process.execPath, [path.join(ROOT, "tools/mind_numbers_check.mjs")].concat(dir ? [dir] : []), { encoding: "utf8" });
  const good = run(); eq(good.status, 0, "it passes: " + good.stderr.slice(0, 300));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kos-smoke263-"));
  try {
    fs.mkdirSync(path.join(dir, "js/data/content"), { recursive: true });
    [["a", "20 of the 24 didn't report it", "21 of the 24 didn't report it", /Y1\.1: nobody accounts for 21/], ["a", '["6 days", "25%"]', '["6 days", "26%"]', /Y1\.5: the sums give the row/],
      ["a", "1,410 + 282 = 1,692", "1,410 + 282 = 1,682", /Y1\.2: /], ["b", "50 innocent people are named", "60 innocent people are named", /Y1\.7: /], ["b", "about 62", "about 63", /Y1\.8: /],
      ["c", "all twelve right", "all eleven right", /Y1\.12: /], ["c", "258 people", "285 people", /Y1\.10: /], ["d", "14 out of 20", "15 out of 20", /Y1\.16: /]
    ].forEach(([k, a, b, want]) => {
      const name = "js/data/content/mind-y1" + k + ".js", f = path.join(dir, name), src = fs.readFileSync(path.join(ROOT, name), "utf8");
      assert(src.includes(a), "the text has " + a);
      fs.writeFileSync(f, src.replace(a, b));
      const r = run(dir); fs.unlinkSync(f);
      eq(r.status, 1, b + " fails"); assert(want.test(r.stderr), b + ": " + r.stderr.slice(0, 300));
    });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); } catch (e) { failed++; console.log("FAIL  " + name + "\n      " + (e.stack || e).toString().split("\n").slice(0, 4).join("\n      ")); }
  }
  console.log("\n==============================");
  console.log(failed ? "SMOKE263 FAIL: " + failed + " of " + steps.length : "SMOKE263 PASS — Mind's Y1 (" + steps.length + " steps).");
  process.exit(failed ? 1 : 0);
})();

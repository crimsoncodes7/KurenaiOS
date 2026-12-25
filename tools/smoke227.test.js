/* Kurenai OS — smoke227.test.js
   Prerequisite locks in Japanese, Mind and Creatives (invariant 2, 12
   December 2026; spaces.md 116, 137, 154). Code's are smoke226.

     A · Japanese   H open; K, F1, F2 locked, each after the unit before
                   it, the lock listing what is left nearest first; cp-H
                   locked until H's lessons are finished; finishing them
                   (notes read, every example heard, the practice passed —
                   no review) opens cp-H, and passing it opens K; the day's
                   new lesson is never in a locked unit
     B · begun      a check earned in a later unit keeps it, and every unit
                   before it, open; a page glanced at does not
     C · Japanese pages  the desk's locked card says what it opens after,
                   opens study.lock-dialog and does not navigate; the stage
                   path and the checkpoints carry it; a deep link to a
                   locked lesson, its learn session or its checkpoint draws
                   study.lock-panel and writes nothing
     D · Mind       F1 open; a second unit (F2) locked after F1, a
                   Psychology unit after the Foundation path, a Crossing
                   after a unit on each side; finishing F1 (pages read,
                   checks passed, the checkpoint passed — no prompt, no
                   retrieval) opens F2; a check answered begins a unit
     E · Mind pages  the locked core-path card, its dialog, the deep link's
                   panel; the Daily 15's sitting is never in a locked unit
     F · Creatives  each track's first unit open; A2 locked after A1, its
                   lessons and project listed; the lessons' work alone
                   (read, studies saved and passed, no theory card) leaves
                   the project, and the project made opens A2; the next
                   study is never in a locked unit; a work saved begins a
                   unit
     G · Creatives pages  the locked card, the dialog, a deep link to a
                   lesson, a sketch study and a project
     H · A-levels   never lock; no errors anywhere

   Run: node tools/smoke227.test.js */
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
async function fresh() {
  if (app && app.window) app.window.close();
  app = await boot({ eager: true, clock: "2026-12-12T12:00:00" });
  K = app.KOS; doc = app.document; W = app.window;
  await app.settle();
  eq(app.errors, [], "boot errors");
}
async function show(v, a) { K.show(v, a); await app.settle(); }
function closeDialogs() { qa('[data-ui~="study.lock-dialog"]').forEach((d) => d.close ? d.close() : d.remove()); }

/* ---------------- Japanese ---------------- */
const jaUnit = (id) => [].concat(...W.KOS_JA.STAGES.map((s) => s.units)).find((u) => u.id === id);
function jaFinish(uid) {
  jaUnit(uid).lessons.forEach((id) => {
    const pages = (K.ja.content(id) || {}).pages || [];
    pages.forEach((pg, i) => {
      K.ja.markPage(id, i);
      (pg.blocks || []).forEach((b) => {
        if (b.line) K.ja.markHeard(id, b.line.ja);
        if (b.pattern) K.ja.markHeard(id, b.pattern.eg);
        if (b.shadow) b.shadow.forEach((ln) => K.ja.markHeard(id, ln.ja));
      });
    });
    /* the practice passed: every facet the lesson asks answered right once */
    K.ja.finishLesson(id, (K.ja.lesson(id).items || []).map((k) => ({ key: k + "|R", verdict: "correct" })));
  });
}

step("A · Japanese: H open; K, F1, F2 locked in order; H's lessons open cp-H, its pass opens K", async () => {
  await fresh();
  eq(K.ja.lock("H"), null, "the first unit is open");
  const k = K.ja.lock("K");
  assert(k && k.after === "Hiragana", "K opens after Hiragana: " + JSON.stringify(k && k.after));
  assert(/^H1 /.test(k.need[0].label) && typeof k.need[0].go === "function", "nearest first, with a way there: " + k.need[0].label);
  assert(k.need.some((n) => /checkpoint/i.test(n.label)), "the checkpoint is listed");
  eq(K.ja.lock("F1").after, "Katakana", "F1 after Katakana");
  eq(K.ja.lock("F2").after, "F1 First conversations", "F2 after F1");
  assert(K.ja.lock("cp-H"), "cp-H locked until H's lessons are finished");
  assert(K.studyLock.lockFor("ja", "K1") && !K.studyLock.lockFor("ja", "H1"), "the lesson page's read follows the unit");
  jaFinish("H");
  eq(K.ja.lock("cp-H"), null, "H's lessons finished: its checkpoint opens straight after");
  const k2 = K.ja.lock("K");
  assert(k2 && k2.need.length === 1 && /checkpoint/i.test(k2.need[0].label), "K now waits on the checkpoint alone: " + JSON.stringify(k2 && k2.need.map((n) => n.label)));
  assert(!K.ja.evidence("H1").checks[3], "no review has happened (Held in reviews is still open)");
  eq(K.ja.nextLesson(), null, "the day's new lesson is never in a locked unit");
  assert(!K.ja.planDay().learn, "Today serves no new lesson from K");
  K.ja.recordCheckpoint("cp-H", { R: 1, W: 1, L: 1 });
  eq(K.ja.lock("K"), null, "the checkpoint passed: K opens");
  eq(K.ja.nextLesson().id, "K1", "and K1 is the next lesson");
  assert(K.ja.lock("F1"), "F1 still waits on Katakana");
  eq(app.errors, [], "errors");
});

step("B · Japanese: a check earned keeps a later unit open, and every unit before it; a glance does not", async () => {
  await fresh();
  K.ja.markPage("1.1", 0);
  assert(K.ja.lock("F1"), "one page glanced at does not begin F1");
  const n = ((K.ja.content("1.1") || {}).pages || []).length;
  for (let i = 0; i < n; i++) K.ja.markPage("1.1", i);
  assert(K.ja.evidence("1.1").checks[0], "1.1's notes are read");
  eq(K.ja.lock("F1"), null, "F1 begun stays open");
  eq(K.ja.lock("K"), null, "K, before the furthest unit begun, stays open");
  assert(K.ja.lock("F2"), "F2 is still locked");
  eq(app.errors, [], "errors");
});

step("C · Japanese pages: the locked card, the dialog, the path and the panels", async () => {
  await fresh();
  await show("subject", "ja");
  const card = qa('[data-ui~="ja.unit"]').find((c) => /^K/.test(c.textContent));
  assert(card && card.getAttribute("data-state") === "locked", "K's card is locked");
  assert(/locked, opens after Hiragana/.test(card.getAttribute("aria-label")), "its name says so: " + card.getAttribute("aria-label"));
  const foot = q('[data-ui~="study.lock-foot"]', card);
  assert(foot && /Opens after Hiragana/.test(foot.textContent), "its foot says what it opens after");
  assert(!/Recommended later/i.test(doc.body.textContent), "no Recommended later is left");
  const h = qa('[data-ui~="ja.unit"]').find((c) => /^H/.test(c.textContent));
  assert(h.getAttribute("data-state") !== "locked", "H's card is open");
  const hash = W.location.hash;
  card.click(); await app.settle();
  const dlg = q('[data-ui~="study.lock-dialog"]');
  assert(dlg, "the lock dialog opens");
  assert(/Opens after Hiragana/.test(dlg.textContent) && q('[data-ui~="study.lock-need"] button', dlg), "it lists what is left");
  eq(W.location.hash, hash, "it does not navigate");
  closeDialogs();
  const sq = qa('[data-ui~="ja.path-unit"]').find((b) => b.textContent === "K");
  assert(sq && sq.getAttribute("data-state") === "locked", "the stage path's K is locked");
  await show("japanese", { page: "checkpoints" });
  assert(qa('[data-ui~="ja.checkpoint"][data-state="locked"]').length === Object.keys(W.KOS_JA.CHECKPOINTS).length, "every checkpoint waits on its unit's lessons");
  assert(!/recommended later/i.test(doc.body.textContent), "no recommended later on Checkpoints");
  const before = JSON.stringify(K.store.state.japanese) + JSON.stringify(K.store.peekProgress("ja", "K1") || null);
  for (const [v, a] of [["ref", { subject: "ja", ref: "K1" }], ["japanese", { page: "session", id: "learn-K1" }], ["japanese", { page: "session", id: "practice-1.1" }], ["japanese", { page: "checkpoints", id: "cp-K" }]]) {
    await show(v, a);
    assert(q('[data-ui~="study.lock-panel"]'), JSON.stringify(a) + " draws the lock panel");
    assert(!q('[data-ui~="ja.runner"]') && !q('[data-ui~="ja.checkpoint-run"]'), JSON.stringify(a) + " runs nothing");
  }
  eq(JSON.stringify(K.store.state.japanese) + JSON.stringify(K.store.peekProgress("ja", "K1") || null), before, "a locked page writes nothing");
  await show("ref", { subject: "ja", ref: "H1" });
  assert(!q('[data-ui~="study.lock-panel"]') && q('[data-ui~="ja.checks"]'), "an open lesson draws as before");
  eq(app.errors, [], "errors");
});

/* ---------------- Mind ---------------- */
/* F1 is the one released unit: a test unit F2 (two lessons) and Y1.U1 (one) are released here */
function mindFixtures() {
  const M = W.KOS_MIND;
  const L = (id, n, unit) => M.lesson({ id, n, unit, title: "Test lesson " + id, kind: "explain", concepts: [], prompt: { q: "Explain it." },
    pages: [{ t: "Hook", blocks: [{ p: "One." }] }, { t: "Check", kind: "check" }], check: [{ q: "Pick one", options: ["a", "b"], a: 0, why: "a" }] });
  L("F2.1", 1, "F2"); L("F2.2", 2, "F2"); L("Y1.U1.1", 1, "Y1.U1");
  M.spine();
  const by = K.hub._.BYREF.mind;
  ["F2.1", "F2.2", "Y1.U1.1"].forEach((id) => { by[id] = { ref: id, title: "Test lesson " + id, content: ["x"], info: [], path: [], section: {} }; });
}
function mindFinishF1() {
  K.mind.unitLessons("F1").forEach((l) => {
    if (l.kind === "checkpoint") return;
    K.mind.pages(l.id).forEach((_, i) => K.mind.markPage(l.id, i));
    K.mind.checkItems(l.id).forEach((it, qi) => K.mind.answerCheck(l.id, qi, it.a));
    K.mind.maybeFinish(l.id);
  });
}

step("D · Mind: F1 open; F2, a Psychology unit and a Crossing locked; F1 finished opens F2; a check answered begins a unit", async () => {
  await fresh();
  mindFixtures();
  eq(K.mind.lock("F1"), null, "the first unit is open");
  const f2 = K.mind.lock("F2");
  assert(f2 && f2.after === "F1" && /^F1\.1 /.test(f2.need[0].label), "F2 opens after F1, F1.1 first: " + JSON.stringify(f2 && [f2.after, f2.need[0].label]));
  const y = K.mind.lock("Y1.U1");
  assert(y && y.after === "Thinking well", "a Psychology path opens after the Foundation path: " + (y && y.after));
  const x = K.mind.lock("X3");
  assert(x && /Y1/.test(x.after) && /P1/.test(x.after), "a Crossing after a unit on each side: " + (x && x.after));
  assert(K.studyLock.lockFor("mind", "F2.1") && !K.studyLock.lockFor("mind", "F1.1"), "the lesson page's read follows the unit");
  mindFinishF1();
  const left = K.mind.lock("F2");
  assert(left && left.need.length === 1 && /checkpoint/i.test(left.need[0].sub), "only the checkpoint is left: " + JSON.stringify(left && left.need));
  const cp = W.KOS_MIND.CHECKPOINTS.F1;
  const apply = {}; (cp.apply || []).forEach((_, i) => { apply[i] = true; });
  const ticks = {}; ((cp.synthesis && cp.synthesis.rubric) || []).forEach((_, i) => { ticks[i] = true; });
  assert(K.mind.recordCheckpoint("F1", { apply, synth: { bullets: ["The friend is half right, since losing a streak does sting, but many people feeling it is not a reason that the argument holds."], ticks } }).pass, "the checkpoint passes");
  eq(K.mind.lock("F2"), null, "F1 finished: F2 opens, with no prompt written and no card reviewed");
  assert(!K.mind.unitLessons("F1").some((l) => K.mind.evidence(l.id).retrieval), "no retrieval happened");
  assert(K.mind.lock("Y1.U1"), "Y1 still waits on the whole Foundation path (F2)");
  /* begun */
  await fresh();
  mindFixtures();
  K.mind.markPage("F2.1", 0);
  assert(K.mind.lock("F2"), "a page glanced at does not begin F2");
  K.mind.answerCheck("F2.1", 0, 1);
  eq(K.mind.lock("F2"), null, "a check answered (even wrong) begins F2 and keeps it open");
  eq(app.errors, [], "errors");
});

step("E · Mind pages: the locked card and dialog, the panel, and the Daily 15", async () => {
  await fresh();
  mindFixtures();
  await show("subject", "mind");
  const card = qa('[data-ui~="mind.unit"]').find((c) => /^F2/.test(c.textContent));
  assert(card && card.getAttribute("data-state") === "locked", "F2's card is locked");
  assert(/locked, opens after F1/.test(card.getAttribute("aria-label")), "its name says so");
  assert(q('[data-ui~="study.lock-foot"]', card) && /Opens after F1/.test(card.textContent), "its foot");
  const hash = W.location.hash;
  card.click(); await app.settle();
  assert(q('[data-ui~="study.lock-dialog"]'), "the lock dialog opens");
  eq(W.location.hash, hash, "it does not navigate");
  closeDialogs();
  await show("mind", { page: "path" });
  const row = qa('[data-ui~="mind.path-unit"]').find((b) => /^F2/.test(b.textContent));
  assert(row && row.getAttribute("data-state") === "locked", "the path page's F2 row is locked");
  assert(!/Start anyway|suggested/i.test(doc.body.textContent), "no soft copy is left on the path page");
  const before = JSON.stringify(K.store.state.mind);
  await show("ref", { subject: "mind", ref: "F2.1" });
  assert(q('[data-ui~="study.lock-panel"]'), "a deep link to a locked lesson draws the panel");
  eq(JSON.stringify(K.store.state.mind), before, "and writes nothing");
  mindFinishF1();
  const p = K.mind.planDay();
  assert(!p.sitting || /^F1/.test(p.sitting.lesson), "the Daily 15's sitting is never in a locked unit: " + JSON.stringify(p.sitting));
  eq(app.errors, [], "errors");
});

/* ---------------- Creatives ---------------- */
function crLessons(uid) {
  K.creatives.unit(uid).lessons.forEach((lid) => {
    const pages = (K.creatives.content(lid) || {}).pages || [];
    pages.forEach((_, i) => K.creatives.markPage(lid, i));
    K.creatives.lesson(lid).studies.forEach((s) => {
      const w = K.creatives.addWork({ lesson: lid, study: s.id, kind: "note", title: "Study " + s.id });
      K.creatives.setCheck(w, { rows: (K.creatives.lesson(lid).check.rows || [1]).map(() => true) });
    });
  });
}

step("F · Creatives: first units open; A2 after A1's lessons and project; the next study never in a locked unit", async () => {
  await fresh();
  W.KOS_CR.TRACKS.forEach((t) => eq(K.creatives.lock(t.units[0]), null, t.name + "'s first unit is open"));
  const a2 = K.creatives.lock("A2");
  assert(a2 && a2.after === "A1 Lines and confidence", "A2 opens after A1: " + (a2 && a2.after));
  assert(/^A1\.1 /.test(a2.need[0].label) && a2.need.some((n) => n.label === K.creatives.project("A1").t), "its lessons first, then its project");
  eq(K.creatives.lock("A3").after, "A2 Boxes and forms", "A3 after A2");
  assert(K.studyLock.lockFor("creatives", "A2.1") && !K.studyLock.lockFor("creatives", "D1.1"), "the lesson page's read follows the unit");
  crLessons("A1");
  assert(!K.creatives.evidence("A1.1").checks[3], "no theory card is held");
  const left = K.creatives.lock("A2");
  assert(left && left.need.length === 1 && left.need[0].label === K.creatives.project("A1").t, "the lessons' work done: only the project is left");
  eq(K.creatives.nextStudy("art"), null, "the next study is never in a locked unit");
  K.creatives.project("A1").milestones.forEach((_, i) => K.creatives.addWork({ unit: "A1", ms: i, kind: "note", title: "Milestone " + i, track: "art" }));
  assert(K.creatives.projectState("A1").ready, "the project is made");
  eq(K.creatives.lock("A2"), null, "A1 finished: A2 opens");
  eq(K.creatives.nextStudy("art").lesson.id, "A2.1", "and A2.1 is the next study");
  /* begun */
  await fresh();
  K.creatives.addWork({ lesson: "W2.1", study: K.creatives.lesson("W2.1").studies[0].id, kind: "note", title: "x" });
  eq(K.creatives.lock("W2"), null, "a work saved begins W2");
  assert(K.creatives.lock("W3"), "W3 is still locked");
  await fresh();
  K.creatives.markPage("D2.1", 0);
  assert(K.creatives.lock("D2"), "a page glanced at does not begin D2");
  eq(app.errors, [], "errors");
});

step("G · Creatives pages: the locked card and dialog, and the deep links' panel", async () => {
  await fresh();
  K.creatives.ui().track = "art"; K.store.save();
  await show("subject", "creatives");
  const card = qa('[data-ui~="cr.unit"]').find((c) => /^A2/.test(c.textContent));
  assert(card && card.getAttribute("data-state") === "locked", "A2's card is locked");
  assert(/locked, opens after A1/.test(card.getAttribute("aria-label")) && q('[data-ui~="study.lock-foot"]', card), "it says what it opens after");
  const hash = W.location.hash;
  card.click(); await app.settle();
  assert(q('[data-ui~="study.lock-dialog"]'), "the lock dialog opens");
  eq(W.location.hash, hash, "it does not navigate");
  closeDialogs();
  let marked = 0;
  for (const space of ["art", "design", "writing"]) { await show("creatives", { space, page: "path" }); marked += qa('[data-ui~="cr.path-card"][data-state~="locked"]').length; }
  assert(marked >= 5, "the three Paths mark every locked unit (A2, A3, D2, W2, W3): " + marked);
  await show("creatives", { space: "art" });
  const before = JSON.stringify(K.store.state.creatives);
  for (const [v, a] of [["ref", { subject: "creatives", ref: "A2.1" }], ["creatives", { page: "sketch", id: "A2.1.a" }], ["creatives", { page: "project", id: "A2" }]]) {
    await show(v, a);
    assert(q('[data-ui~="study.lock-panel"]'), JSON.stringify(a) + " draws the lock panel");
  }
  assert(!q('[data-ui~="cr.sketch"]'), "the sketchbook did not open");
  eq(JSON.stringify(K.store.state.creatives), before, "a locked page writes nothing");
  await show("ref", { subject: "creatives", ref: "A1.1" });
  assert(!q('[data-ui~="study.lock-panel"]'), "an open lesson draws as before");
  eq(app.errors, [], "errors");
});

/* ---------------- A-levels ---------------- */
step("H · the A-levels never lock", async () => {
  await fresh();
  for (const sid of ["compsci", "maths", "it"]) {
    const leaves = K.hub._.LEAVES[sid];
    assert(leaves.length > 10, sid + " has leaves");
    leaves.forEach((l) => eq(K.studyLock.lockFor(sid, l.ref), null, sid + " " + l.ref + " is open"));
    const last = leaves[leaves.length - 1].ref;
    await show("ref", { subject: sid, ref: last });
    assert(!q('[data-ui~="study.lock-panel"]'), sid + "'s last topic draws");
  }
  eq(app.errors, [], "errors");
});

step("Z · boot JS <= 5,370,002 B; run_smoke finds smoke227", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) for (const x of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(x[1]);
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((x) => !/^https?:/.test(x) && x !== "js/env.local.js");
  const bytes = all.filter((x) => !held.has(x)).reduce((n, x) => n + fs.statSync(path.join(ROOT, x)).size, 0);
  assert(bytes <= 5370002, "boot JS must stay <= 5,370,002 B (smoke205): got " + bytes);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke227/.test(ls.stdout), "run_smoke --list finds smoke227");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 5).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE227 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE227 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();

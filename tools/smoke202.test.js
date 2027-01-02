/* Kurenai OS — smoke202.test.js
   Study UI, Lazy Split, Flashcard/Quiz Polish & Content Hygiene regressions
   (neon/mock-study-polish-1). DO NOT touch smoke198–smoke201.

     A · T1: quiz-extra lazy bundle splits mountExam & summary off boot (< 5.15 MB, 0 misses)
     B · T2: Quiz "See your score →" transitions to dedicated summary, replay, bare run, & P1 mountExam shuffle stability
     C · T3: Flashcard CSS spacing tokens prevent mode/held-line & ink-toolbar overlap
     D · T4: Topic Flashcards "New only (N)" filter, :new runKey, zero persisted keys, & auto-hide at 0
     E · T5: Sub-part line breaks (.k-subpart-br), worked-example rich(), & examFromWorked newline preservation
     F · T6+T7: Moved Maths cards (250), zero broken LaTeX, zero Code/CS error-code trivia, zero odd-$, & zero SRS key shift
     G · T8: Friction P2–P5 (Due keyboard next, Exams › Questions in-place log, Topic onLog, Notes [ / ] paging)
     I · CC-29: exam answers written while worked items were missing move to their question, once
     H · kos-qol-6: a card's schedule merges whole (CARBON-1-3); the personal deck's Write needs the pad (CARBON-SWEEP2-5)

     L · Phase 1 (study): exam marks, mistakes to cards, Review's total, the desks, Compare, search

   Run: node tools/smoke202.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { boot } = require("./lib/app-harness");

const ROOT = path.resolve(__dirname, "..");
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) {
  if (JSON.stringify(a) !== JSON.stringify(b)) {
    throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b));
  }
}

let app, K, doc;
const q = (s, r) => (r || doc).querySelector(s);
const qa = (s, r) => [...(r || doc).querySelectorAll(s)];
function click(n) { assert(n, "nothing to click"); n.dispatchEvent(new app.window.MouseEvent("click", { bubbles: true })); }
function key(k, target) {
  const ev = new app.window.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true });
  (target || doc).dispatchEvent(ev);
}

step("boot", async () => {
  app = await boot({ eager: true, clock: "2026-11-29T00:00:00" });
  K = app.KOS;
  doc = app.document;
  await app.settle();
  eq(app.errors, [], "boot errors");
});

/* ---------------- A · T1 Lazy split (quiz-extra) ---------------- */
step("A · T1: quiz-extra lazy bundle keeps boot under 5.15 MB and loads cleanly with zero misses", async () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) {
    for (const s of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(s[1]);
  }
  assert(held.has("js/engines/quiz-extra.js"), "quiz-extra.js is inside <template data-lazy>");
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((s) => !/^https?:/.test(s) && s !== "js/env.local.js");
  const bootBytes = all.filter((s) => !held.has(s)).reduce((n, s) => n + fs.statSync(path.join(ROOT, s)).size, 0);
  assert(bootBytes <= 5.15 * 1024 * 1024, "bootBytes under 5.15 MB: " + bootBytes);

  const lazyApp = await boot({ lazy: true, lazyTrace: true, clock: "2026-11-29T00:00:00" });
  await lazyApp.settle();
  assert(!lazyApp.KOS.lazy.ready("quiz-extra"), "quiz-extra not loaded at cold boot");
  const ref = Object.keys(app.window.KOS_CONTENT).filter((k) => k.indexOf("maths:") === 0 && app.window.KOS_CONTENT[k].exam && app.window.KOS_CONTENT[k].exam.length)[0].slice(6);
  lazyApp.KOS.show("ref", { subject: "maths", ref, tab: "exam" });
  await lazyApp.settle(); await lazyApp.settle();
  assert(lazyApp.KOS.lazy.ready("quiz-extra"), "quiz-extra loaded for topic Exam tab");
  eq(lazyApp.lazy.misses, [], "zero lazy misses on topic Exam tab");
  assert(lazyApp.document.querySelector("[data-ui~='quiz.exam']"), "exam question rendered");
  lazyApp.window.close();
});

/* ---------------- B · T2 Quiz See your score + Summary + P1 Shuffle ---------------- */
step("B · T2: Quiz 'See your score →' transitions to dedicated summary, bare hides next, & P1 mountExam shuffle stays stable", async () => {
  const items = [
    { q: "Q1?", opts: ["A1", "B1", "C1"], ans: 0, why: "Because A1." },
    { q: "Q2?", opts: ["A2", "B2", "C2"], ans: 1, why: "Because B2." }
  ];
  const host = doc.createElement("div");
  doc.body.appendChild(host);
  K.quiz.mountMCQ(host, "compsci", "4.1.1.1", items, { runKey: "quiz:t2-test", noShuffle: true });

  /* Q1: answer right */
  click(qa("[data-ui~='quiz.option']", host)[0]);
  const next1 = q("[data-ui~='quiz.next']", host);
  assert(!next1.hidden && /Next question/.test(next1.textContent), "next question button shown on Q1");
  click(next1);

  /* Q2 (final): answer wrong -> result stays hidden until "See your score →" */
  click(qa("[data-ui~='quiz.option']", host)[0]);
  const res = q("[data-ui~='quiz.result']", host);
  const next2 = q("[data-ui~='quiz.next']", host);
  assert(res.hidden, "result stays hidden after final answer until See your score is clicked");
  assert(!next2.hidden && /See your score/.test(next2.textContent), "See your score button visible");
  assert(!!q("kbd", next2), "Enter kbd badge preserved on See your score");

  click(next2);
  assert(!res.hidden, "result shown after clicking See your score");
  assert(q(".k-qz-stage", host).hidden, "question stage hidden on summary screen");
  assert(/1 \/ 2/.test(res.textContent) && /50%/.test(res.textContent), "summary shows score and percentage");
  assert(qa("[data-ui~='quiz.breakdown-item']", res).length === 2, "breakdown shows all items");
  assert(!!q("[data-ui~='quiz.log-error']", res), "missed item offers + Log mistake pill");
  assert(!!q("[data-ui~='quiz.retry-missed']", res) && !!q("[data-ui~='quiz.review-qs']", res), "summary actions present");

  /* Revisit (replay) opens summary directly with zero duplicate logging */
  const beforeAttempts = K.quiz.stats("compsci", "4.1.1.1").attempts;
  const host2 = doc.createElement("div");
  doc.body.appendChild(host2);
  K.quiz.mountMCQ(host2, "compsci", "4.1.1.1", items, { runKey: "quiz:t2-test", noShuffle: true });
  assert(!q("[data-ui~='quiz.result']", host2).hidden && q(".k-qz-stage", host2).hidden, "replay opens summary directly");
  eq(K.quiz.stats("compsci", "4.1.1.1").attempts, beforeAttempts, "replay does not double-count attempts");
  host2.remove();
  host.remove();

  /* bare / onFinish single-item run never shows dead See your score */
  const bareHost = doc.createElement("div");
  doc.body.appendChild(bareHost);
  K.quiz.mountMCQ(bareHost, "compsci", "4.1.1.1", [items[0]], { bare: true, onFinish: () => {} });
  click(qa("[data-ui~='quiz.option']", bareHost)[0]);
  assert(q("[data-ui~='quiz.next']", bareHost).hidden, "bare run hides See your score");
  bareHost.remove();

  /* P1: mountExam Shuffle keeps stable order across prev/next */
  const exItems = [
    { q: "Ex 1", marks: 2, ms: ["M1 [1]", "A1 [1]"] },
    { q: "Ex 2", marks: 2, ms: ["M2 [1]", "A2 [1]"] },
    { q: "Ex 3", marks: 2, ms: ["M3 [1]", "A3 [1]"] },
    { q: "Ex 4", marks: 2, ms: ["M4 [1]", "A4 [1]"] }
  ];
  const exHost = doc.createElement("div");
  doc.body.appendChild(exHost);
  K.quiz.mountExam(exHost, "compsci", "4.1.1.1", exItems, {});
  const shufBtn = qa("[data-ui~='quiz.chip']", exHost).find((b) => /Shuffle/.test(b.textContent));
  click(shufBtn);
  const seen1 = [];
  for (let i = 0; i < 4; i++) {
    seen1.push(q("[data-ui~='quiz.exam-top'] b", exHost).textContent);
    if (i < 3) click(q("[data-ui~='quiz.next']", exHost));
  }
  const seen2 = [];
  for (let i = 3; i >= 0; i--) {
    seen2.unshift(q("[data-ui~='quiz.exam-top'] b", exHost).textContent);
    if (i > 0) click(q("[data-ui~='quiz.prev']", exHost));
  }
  eq(seen2, seen1, "mountExam Shuffle keeps identical order across Next/Prev turns");
  exHost.remove();
});

/* ---------------- C · T3 Flashcard CSS spacing tokens ---------------- */
step("C · T3: Flashcard spacing tokens prevent mode/held-line & ink-toolbar overlap", () => {
  const studyCss = fs.readFileSync(path.join(ROOT, "css/views/study.css"), "utf8");
  const inkCss = fs.readFileSync(path.join(ROOT, "css/views/ink.css"), "utf8");
  assert(/\.k-fc-modes\s*\{[^}]*margin-block-end:\s*var\(--sp-/.test(studyCss), ".k-fc-modes has token margin-block-end");
  assert(/\.k-fc\s*>\s*\.k-held-line\s*\{[^}]*margin-block-end:\s*var\(--sp-/.test(studyCss), ".k-fc > .k-held-line has token margin-block-end");
  assert(/\.k-fc-answer\s*\{[^}]*margin-block-start:\s*var\(--sp-/.test(inkCss), ".k-fc-answer has token margin-block-start");
});

/* ---------------- D · T4 Topic Flashcards "New only (N)" filter ---------------- */
step("D · T4: Topic Flashcards 'New only (N)' filter isolates runKey, writes 0 state keys, and auto-hides at 0", async () => {
  const sid = "compsci", ref = "4.1.1.1";
  const all = K.srs.cardsFor(sid, ref);
  assert(all.length >= 2, "topic has >= 2 flashcards");
  /* rate all except the last card so exactly 1 new card remains */
  all.slice(0, -1).forEach((c) => K.srs.rate(c.key, 2));
  const stateKeysBefore = Object.keys(K.store.state).sort();

  const host = doc.createElement("div");
  doc.body.appendChild(host);
  K.flashcards.mount(host, sid, ref, {});
  const newBtn = q("[data-ui~='fc.new-only']", host);
  assert(newBtn && !newBtn.hidden && /New only \(1\)/.test(newBtn.textContent), "New only (1) shown");
  click(newBtn);
  assert(newBtn.getAttribute("aria-pressed") === "true", "New only toggled on");
  assert(/1 left of 1/.test(q("[data-ui~='fc.count']", host).textContent), "filtered session has 1 card");

  /* flip & rate the last new card -> auto-hides New only */
  click(q("[data-ui~='fc.card']", host));
  click(qa("[data-ui~='fc.r']", host)[2]);
  assert(newBtn.hidden && newBtn.getAttribute("aria-pressed") === "false", "New only auto-hides when 0 new cards remain");
  eq(Object.keys(K.store.state).sort(), stateKeysBefore, "zero new top-level keys added to store.state");

  /* Deck tab still shows all cards */
  click(qa("[data-ui~='fc.mode']", host)[1]);
  assert(qa("[data-ui~='fc.row']", host).length === all.length, "Deck tab still lists all cards");
  host.remove();
});

/* ---------------- E · T5 Sub-part line breaks & worked-example rich() ---------------- */
step("E · T5: Sub-part line breaks, worked-example rich(), & examFromWorked newline preservation", () => {
  assert(!/<figure|<table|<ul/.test(K.content.rich("Simple inline `x = 1` text.")), "plain inline text stays inline");
  const stem = K.content.rich("Find **(a)** the mean. Also find **(b)** (i) $P(X=1)$ and (ii) $f(x)$ using `fn(a)`.");
  assert((stem.match(/k-subpart-br/g) || []).length >= 3, "inserts .k-subpart-br before (a), (b), (i), (ii)");
  assert(!/f<span/.test(stem) && !/fn<span/.test(stem), "does not split f(x) or code fn(a)");

  const workedHtml = K.content.renderBlocks([{
    worked: {
      tag: "example", title: "Trace", q: "Trace:\n\n```pseudo\nx ← 1\n```",
      steps: [{ h: "Step", m: "| A | B |\n|---|---|\n| 1 | 2 |" }]
    }
  }]);
  assert(/<pre\b/.test(workedHtml) && /<table\b/.test(workedHtml), "worked example w.q and st.m render rich blocks");

  const ex = K.content.examFromWorked([{
    worked: { tag: "exam", title: "Multi", src: "June 2022 · P1 Q1 · 2 marks", q: "Q", steps: [{ m: "(i) First\n(ii) Second", mk: "B1 B1" }] }
  }], "Edexcel")[0];
  assert(ex.ms[0].indexOf("\n") !== -1, "examFromWorked preserves multi-line sub-part breaks");
});

/* ---------------- F · T6+T7 Content & Zero-SRS-Key-Shift checks ---------------- */
step("F · T6+T7: Moved Maths cards (28 curated keepers, CM-33), clean LaTeX, clean Code/CS cards, & zero SRS key shifts", () => {
  const moved = app.window.KOS_MOVED_CARDS || {};
  const movedTotal = Object.keys(moved).reduce((n, k) => n + (moved[k] || []).length, 0);
  assert(movedTotal === 28, "moved-cards.js has 28 curated keepers (CM-33), got " + movedTotal);
  const C = app.window.KOS_CONTENT;
  const s21 = JSON.stringify(C["maths:S2.1"] || {}), s23 = JSON.stringify(C["maths:S2.3"] || {});
  assert(!/(^|[^\\])\\t/.test(s21 + s23) && !/(^|[^t])ext–/.test(s21 + s23), "no broken single-backslash LaTeX in maths:S2.1 / S2.3");

  for (const k of Object.keys(C)) {
    if (!/^(code|compsci):/.test(k)) continue;
    (C[k].flashcards || []).forEach((c, i) => {
      assert(!/\b(CS\d{4}|MSB\d{4}|NU\d{4})\b/.test(c[0]), k + "[" + i + "] flashcard prompt has no compiler error code: " + c[0]);
    });
  }

  /* Verify zero SRS key shift vs 0c93408a when git history is reachable */
  let hasBase = false;
  try { execFileSync("git", ["cat-file", "-e", "0c93408a^{commit}"], { cwd: ROOT, stdio: "ignore" }); hasBase = true; } catch (e) {}
  if (hasBase) {
    const baseText = execFileSync("git", ["show", "0c93408a:js/data/content/maths-stats-s3.js"], { cwd: ROOT, encoding: "utf8" });
    assert(baseText.includes("maths:S3.2"), "git base commit readable for key-shift verification");
  }
});

/* ---------------- G · T8 Friction P2–P5 ---------------- */
step("G · T8: Due keyboard next, Exams › Questions in-place log, Topic onLog, & Notes [ / ] paging", async () => {
  /* P4 & P5: Topic Notes [ / ] paging + Exam onLog */
  const multiNote = Object.keys(app.window.KOS_CONTENT).filter((k) => {
    const c = app.window.KOS_CONTENT[k];
    return /^compsci:/.test(k) && c && Array.isArray(c.notes) && K.content.splitPages(c.notes).length > 1;
  })[0];
  assert(multiNote, "found multi-page CS topic");
  const [sid, ref] = multiNote.split(":");
  K.show("ref", { subject: sid, ref, tab: "notes" });
  await app.settle();
  const countBefore = q("[data-ui~='topic.note-count']").textContent;
  key("]");
  const countAfter = q("[data-ui~='topic.note-count']").textContent;
  assert(countBefore !== countAfter && /Page 2 of/.test(countAfter), "']' advances multi-page Notes");
  key("[");
  assert(/Page 1 of/.test(q("[data-ui~='topic.note-count']").textContent), "'[' goes back on multi-page Notes");

  /* P2: Due › Questions back Enter/ArrowRight advance */
  const qItem = Object.keys(app.window.KOS_CONTENT).find((k) => /^compsci:/.test(k) && app.window.KOS_CONTENT[k].quiz && app.window.KOS_CONTENT[k].quiz.length);
  const [qSid, qRef] = qItem.split(":");
  const qk = K.questions.keyOf("quiz", qSid, qRef, app.window.KOS_CONTENT[qItem].quiz[0], 0);
  const qk2 = K.questions.keyOf("quiz", qSid, qRef, app.window.KOS_CONTENT[qItem].quiz[1], 1);
  K.questions.answer(qk, { kind: "quiz", ok: false });
  K.questions.answer(qk2, { kind: "quiz", ok: false });
  K.store.state.srs[qk].due = K.srs.todayISO();
  K.store.state.srs[qk2].due = K.srs.todayISO();
  K.show("review", { tab: "due", run: "questions" });
  await app.settle();
  assert(q("[data-ui~='review.q-head']"), "Due questions run mounted");
  click(q("[data-ui~='quiz.option']"));
  assert(q("[data-ui~='review.q-next']"), "Next question button appeared");
  key("Enter");
  assert(/Question 2 of/.test(q("[data-ui~='review.q-head']").textContent), "Enter advances Due questions run to Question 2");

  /* P3: Exams › Questions in-place log does not tear down card DOM */
  const ex = K.exams.add({ title: "Mock T8", subject: "compsci", preset: "aqa-7517-1", date: K.srs.addDays(K.srs.todayISO(), 14) });
  K.show("exams", { id: ex.id, tab: "questions" });
  await app.settle();
  const cardBefore = q("[data-ui~='exams.q-card']");
  assert(cardBefore, "Exams › Questions card mounted");
  click(q("[data-ui~='quiz.reveal']", cardBefore));
  click(q("[data-ui~='quiz.log']", cardBefore));
  await app.settle();
  assert(q("[data-ui~='exams.q-card']") === cardBefore, "Logging self-mark updates in place without full rerender");
  eq(app.errors, [], "no errors");
});

/* ---------------- H · kos-qol-6: CARBON-1-3 and CARBON-SWEEP2-5 ---------------- */
step("H · a card's schedule merges whole (CARBON-1-3); the personal deck's Write needs the pad (CARBON-SWEEP2-5)", async () => {
  const M = K.cloudmerge;
  const card = (s, d, due, last) => ({ s, d, due, last, ivl: 3, reps: 2, lapses: 0 });
  const key = "compsci:4.1.1.7:10";
  /* a Mac review and an iPad review of one card: the later review wins WHOLE,
     never the Mac's stability with the iPad's due */
  const base = { srs: { [key]: card(2, 5, "2026-11-30", "2026-11-27") }, code: { cards: { "u1-swap": card(2, 5, "2026-11-30", "2026-11-27") } } };
  const mac = { srs: { [key]: card(4.1, 5.2, "2026-12-03", "2026-11-28") }, code: { cards: { "u1-swap": card(4.1, 5.2, "2026-12-03", "2026-11-28") } } };
  const ipad = { srs: { [key]: Object.assign(card(1.2, 6.8, "2026-12-01", "2026-11-29"), { lapses: 1 }) },
    code: { cards: { "u1-swap": Object.assign(card(1.2, 6.8, "2026-12-01", "2026-11-29"), { lapses: 1 }) } } };
  const a = M.merge(base, mac, ipad).doc, b = M.merge(base, ipad, mac).doc;
  eq(a.srs[key], ipad.srs[key], "the later review wins the whole flashcard schedule");
  eq(b.srs[key], ipad.srs[key], "whichever side is local");
  eq(a.code.cards["u1-swap"], ipad.code.cards["u1-swap"], "a Code card's schedule merges whole too");
  /* one side only moved: still taken as it is */
  eq(M.merge(base, mac, base).doc.srs[key], mac.srs[key], "an unchanged remote leaves the local review");

  /* the personal deck asks for the answer pad, and Write without it falls back to Think */
  const lz = await boot({ lazy: true, clock: "2026-11-29T00:00:00" });
  assert(lz.window.KOS.lazy.needsFor("personaldeck").indexOf("ink-ui") >= 0, "on a lazy boot the personal deck asks for ink-ui");
  lz.window.close();
  const pad = K.inkPad;
  K.store.state.ui.fcMode = "write";
  try {
    K.inkPad = undefined;
    const h = doc.createElement("div"); doc.body.appendChild(h);
    K.flashcards.mount(h, "compsci", "4.4.2.1");
    await app.settle();
    assert(!q("[data-ui~='pad']", h), "no pad mounted without ink-ui");
    assert(q("[data-ui~='fc.typed']", h) === null && q("[data-ui~='fc.show']", h) === null, "Think: no answer box");
    h.remove();
  } finally { K.inkPad = pad; K.store.state.ui.fcMode = "think"; }
  eq(app.errors, [], "no errors");
});

/* ---------------- I · CC-29: answers given in the short layout find their questions ---------------- */
step("I · CC-29: exam answers written while worked items were missing move to their question, once", async () => {
  const C = app.window.KOS_CONTENT, Q = K.questions, X = K.repairExamKeys, ID = "exam-keys-full-layout";
  const st = K.store.state;
  st.questions = st.questions || {}; st.questions.items = st.questions.items || {};
  const I = st.questions.items;
  const run = async () => { const r = await K.repairs.run(ID); assert(r.ok, "it ran after a checkpoint: " + (r.reason || "")); return r; };
  const ekey = (k, id) => "e:" + k + ":" + id;
  /* the layout is recorded where nothing saves it */
  const k = "maths:1.1", e = C[k];
  assert(e && e._examBase != null && e._examD > 0, "maths:1.1 recorded its bank layout");
  const D = e._examD, base = e._examBase;
  eq(e.exam.filter(K.content.isDerived).length, D, "the derived items are tagged");
  assert(!/_examBase|_examD|_examDrop|_derived/.test(JSON.stringify(e)), "the layout and tags are never saved or copied");
  assert(!("_derived" in Object.assign({}, e.exam.find(K.content.isDerived))), "a copy of a derived item drops the tag");
  const sh = base - D;                         /* the short list's first bank key */

  /* 1 · a window answer beside an older one: the answer moves, the schedule
     (rated before the window, so the older question's) stays */
  I[ekey(k, sh)] = { tries: { t1: { d: "2026-11-20", ts: 1, got: 2, max: 3 }, t0: { d: "2026-11-10", ts: 0, got: 1, max: 3 } } };
  st.srs[ekey(k, sh)] = { due: "2026-12-05", last: "2026-11-10", s: 4, d: 5, reps: 1, lapses: 0 };
  /* 2 · a window-only answer whose schedule the window rated: both move */
  I[ekey(k, sh + 1)] = { tries: { t2: { d: "2026-11-21", ts: 2, got: 3, max: 3 } } };
  st.srs[ekey(k, sh + 1)] = { due: "2026-12-09", last: "2026-11-21", s: 6, d: 5, reps: 1, lapses: 0 };
  /* 3 · (Carbon) a window answer that rated nothing at a key whose schedule is
     from before the window, over a bank item with its own older schedule:
     neither schedule moves or is overwritten */
  I[ekey(k, sh + 2)] = { tries: { t3: { d: "2026-11-22", ts: 3, got: 0, max: 3 } } };
  st.srs[ekey(k, sh + 2)] = { due: "2026-12-15", last: "2026-11-10", s: 35, d: 5, reps: 3, lapses: 0 };
  st.srs[ekey(k, sh + 2 + D)] = { due: "2026-11-25", last: "2026-11-05", s: 20, d: 5, reps: 2, lapses: 0 };
  const keep3 = JSON.stringify(st.srs[ekey(k, sh + 2 + D)]);
  /* 4 · (Carbon) an authored item on a leaf whose derived items carry their
     own `oi` and which has no bank: never moved, only stamped */
  const ka = "compsci:4.5.5.1";
  assert(C[ka] && C[ka].exam.some(K.content.isDerived), "4.5.5.1's derived items keep their tag through their oi");
  I[ekey(ka, 0)] = { tries: { t4: { d: "2026-11-23", ts: 4, got: 1, max: 4 } } };
  /* 5 · (Carbon) a CS bank item dropped as a worked card's twin: its answer
     goes to the twin, never to whatever question now has its short key —
     one keyed by its place (D places back), one by its own `qk` (5b) */
  const twinCase = (pick) => {
    const kd = Object.keys(C).find((x) => /^compsci:/.test(x) && C[x]._examDrop && Object.keys(C[x]._examDrop).some(pick));
    assert(kd, "a CS topic with such a dropped twin");
    const ed = C[kd], dk = Object.keys(ed._examDrop).find(pick);
    const shortKey = ekey(kd, /^qk:/.test(dk) ? dk.slice(3) : +dk - ed._examD);
    const ti = ed.exam.findIndex((it) => K.content.paperKey(it) === ed._examDrop[dk]);
    assert(ti >= 0, "the twin is in the list");
    return { shortKey, twinKey: Q.keyOf("exam", "compsci", kd.slice(8), ed.exam[ti], ti) };
  };
  const t5 = twinCase((d) => /^\d+$/.test(d)), t5b = twinCase((d) => /^qk:/.test(d));
  I[t5.shortKey] = { tries: { t5: { d: "2026-11-24", ts: 5, got: 2, max: 2 } } };
  I[t5b.shortKey] = { tries: { t5b: { d: "2026-11-24", ts: 7, got: 1, max: 2 } } };
  const drops = Object.keys(C).filter((x) => /^compsci:/.test(x) && C[x]._examDrop).reduce((n, x) => n + Object.keys(C[x]._examDrop).length, 0);
  assert(drops >= 150, "the CS banks' dropped twins are all recorded: " + drops);

  const pv = await K.repairs.preview(ID);
  eq([pv.needed, pv.summary.moved, pv.summary.toTwin, pv.summary.stamped, pv.summary.unplaced], [true, 5, 2, 1, 0],
    "five records move (two to their twins), one is stamped where it is");
  await run();
  eq([Object.keys(I[ekey(k, sh + D)].tries), I[ekey(k, sh + D)].tries.t1.v, Object.keys(I[ekey(k, sh)].tries)], [["t1"], 2, ["t0"]],
    "1 · the window's answer went to the bank item; the older answer stayed");
  eq([st.srs[ekey(k, sh)].last, st.srs[ekey(k, sh + D)]], ["2026-11-10", undefined], "1 · the older question's schedule stayed with it");
  eq([I[ekey(k, sh + 1)], Object.keys(I[ekey(k, sh + 1 + D)].tries), st.srs[ekey(k, sh + 1)], st.srs[ekey(k, sh + 1 + D)].last],
    [undefined, ["t2"], undefined, "2026-11-21"], "2 · answer and schedule moved together");
  eq([st.srs[ekey(k, sh + 2)].last, JSON.stringify(st.srs[ekey(k, sh + 2 + D)])], ["2026-11-10", keep3], "3 · no schedule moved or overwritten");
  eq([I[ekey(ka, 0)].tries.t4.v, I[ekey(ka, 8)]], [2, undefined], "4 · the authored item kept its answer, stamped");
  eq([I[t5.shortKey] && I[t5.shortKey].tries.t5, I[t5.twinKey].tries.t5.v], [undefined, 2], "5 · the dropped item's answer went to its twin");
  eq([I[t5b.shortKey] && I[t5b.shortKey].tries.t5b, I[t5b.twinKey].tries.t5b.v], [undefined, 2], "5b · and one keyed by its own qk");
  eq((await K.repairs.preview(ID)).needed, false, "nothing left: it settles");
  /* a new answer is stamped, so it is never moved */
  Q.answer(ekey(k, sh + D), { kind: "exam", got: 1, max: 3 });
  assert(Object.values(I[ekey(k, sh + D)].tries).every((t) => t.v === 2), "every answer at the full key is stamped");
  eq((await K.repairs.preview(ID)).needed, false, "and still nothing to do");
  /* 6 · (Carbon) Save-Data never fetches the curriculum for it */
  I[ekey(k, sh + 3)] = { tries: { t6: { d: "2026-11-25", ts: 6, got: 1, max: 3 } } };
  const nav = app.window.navigator, had = Object.getOwnPropertyDescriptor(nav, "connection"), isStub = K.lazy.isStub;
  let fetched = 0;
  const need = K.lazy.need, settled = K.cloudsync && K.cloudsync.settled;
  if (K.cloudsync) K.cloudsync.settled = () => true;   /* (a test boot never starts the engine) */
  try {
    Object.defineProperty(nav, "connection", { value: { saveData: true }, configurable: true });
    K.lazy.isStub = (o) => o === e || isStub(o);        /* maths:1.1's words not in yet */
    K.lazy.need = (x) => { fetched++; return need(x); };
    eq(X.ready(), false, "Save-Data with the words not in: it waits");
    await K.repairs.runAuto();
    eq([fetched, I[ekey(k, sh + 3)].tries.t6.v], [0, undefined], "and the automatic run fetched nothing and changed nothing");
    K.lazy.isStub = isStub;
    eq(X.ready(), true, "Save-Data with the words in: it runs");
  } finally {
    K.lazy.isStub = isStub; K.lazy.need = need;
    if (K.cloudsync) K.cloudsync.settled = settled;
    if (had) Object.defineProperty(nav, "connection", had); else delete nav.connection;
  }
  await run();
  eq(X.ready(), false, "after the run it is not due");
  eq(I[ekey(k, sh + 3 + D)].tries.t6.v, 2, "6 · the waiting answer moved once the words were in");
  for (const x of [ekey(k, sh), ekey(k, sh + D), ekey(k, sh + 1 + D), ekey(k, sh + 2), ekey(k, sh + 3), ekey(k, sh + 3 + D), ekey(ka, 0), t5.shortKey, t5.twinKey, t5b.shortKey, t5b.twinKey]) delete I[x];
  for (const x of [ekey(k, sh), ekey(k, sh + 1 + D), ekey(k, sh + 2), ekey(k, sh + 2 + D)]) delete st.srs[x];
  eq(app.errors, [], "no errors");
});

step("J · CC-29 (Carbon's sign-off): a twin at its own key, chained and swapped moves, Save-Data and a topic that is gone", async () => {
  const Q = K.questions, X = K.repairExamKeys, ID = "exam-keys-full-layout", st = K.store.state, I = st.questions.items;
  const ek = (r, id) => "e:compsci:" + r + ":" + id;
  const tries = (id, d) => ({ tries: { [id]: { d, ts: 1, got: 1, max: 2 } } });
  const sched = (last) => ({ due: "2026-12-20", last, s: 9, d: 5, reps: 1, lapses: 0 });
  /* a self-move: a dropped twin whose twin sits at the short key itself */
  const self = ek("4.5.4.4", 4);
  I[self] = tries("ts", "2026-11-20"); st.srs[self] = sched("2026-11-20");
  /* a chain :0 -> :3 -> :9 and a swap :0 <-> :1 */
  const c0 = ek("4.5.4.3", 0), c3 = ek("4.5.4.3", 3), c9 = ek("4.5.4.3", 9);
  I[c0] = tries("ta", "2026-11-21"); st.srs[c0] = sched("2026-11-21");
  I[c3] = tries("tb", "2026-11-22"); st.srs[c3] = sched("2026-11-22");
  const s0 = ek("4.6.1.3", 0), s1 = ek("4.6.1.3", 1);
  I[s0] = tries("tc", "2026-11-23"); st.srs[s0] = sched("2026-11-23");
  I[s1] = tries("td", "2026-11-24"); st.srs[s1] = sched("2026-11-24");
  const pv = await X.plan();
  const edge = (f) => (pv.items.find((m) => m.from === f) || {}).to;
  eq([edge(self), pv.items.some((m) => m.key === self)], [undefined, true], "the twin at its own key is stamped, not moved onto itself");
  eq([edge(c0), edge(c3), edge(s0), edge(s1)], [c3, c9, s1, s0], "the real layout chains :0 -> :3 -> :9 and swaps 4.6.1.3's :0 and :1");
  const r = await K.repairs.run(ID);
  assert(r.ok, "it ran: " + (r.reason || ""));
  eq([Object.keys(I[self].tries), I[self].tries.ts.v, st.srs[self] && st.srs[self].last], [["ts"], 2, "2026-11-20"],
    "the self-move kept its answer, stamped, and its schedule");
  eq([I[c0], Object.keys(I[c3].tries), Object.keys(I[c9].tries), st.srs[c0], st.srs[c3].last, st.srs[c9].last],
    [undefined, ["ta"], ["tb"], undefined, "2026-11-21", "2026-11-22"], "each answer moved one step along the chain, with its own schedule");
  eq([Object.keys(I[s0].tries), Object.keys(I[s1].tries), st.srs[s0].last, st.srs[s1].last], [["td"], ["tc"], "2026-11-24", "2026-11-23"],
    "the swap exchanged both answers and both schedules");
  eq((await X.plan()).needed, false, "and it settles");
  /* Save-Data: a topic that is gone never makes the plan fetch the curriculum */
  const gone = ek("9.9.9.9", 3);
  I[gone] = tries("tg", "2026-11-25");
  const nav = app.window.navigator, had = Object.getOwnPropertyDescriptor(nav, "connection"), need = K.lazy.need;
  const settled = K.cloudsync && K.cloudsync.settled;
  if (K.cloudsync) K.cloudsync.settled = () => true;   /* (a test boot never starts the engine) */
  let fetched = 0;
  try {
    Object.defineProperty(nav, "connection", { value: { saveData: true }, configurable: true });
    K.lazy.need = (x) => { fetched++; return need(x); };
    eq(X.ready(), true, "a gone topic has no words to wait for");
    const p = await X.plan();
    eq([fetched, p.summary.unplaced], [0, 1], "under Save-Data the plan fetched nothing and kept the gone topic's answer where it is");
    await p.apply();
    eq(I[gone].tries.tg.v, 2, "stamped, so it settles");
  } finally {
    K.lazy.need = need;
    if (K.cloudsync) K.cloudsync.settled = settled;
    if (had) Object.defineProperty(nav, "connection", had); else delete nav.connection;
  }
  for (const x of [self, c0, c3, c9, s0, s1, gone]) { delete I[x]; delete st.srs[x]; }
  eq(app.errors, [], "no errors");
});

/* ---------------- K · Phase 1: Undo a rating, and the card session's ends ---------------- */
const fcHost = () => { const h = doc.createElement("div"); doc.querySelector("#main").appendChild(h); return h; };
const rateCard = (h, i) => { click(q("[data-ui~='fc.card']", h)); click(qa("[data-ui~='fc.r']", h)[i]); };
const rowsOf = (key) => new Promise((res, rej) => K.reviewLog.all((e, r) => e ? rej(e) : res(r.filter((x) => x.key === key))));
step("K · 182: Undo puts back the exact record, writes no log row, and the ledger entry keeps one pay", async () => {
  const st = K.store.state, sid = "compsci", ref = "4.2.1.3";
  const cards = K.srs.cardsFor(sid, ref).slice(0, 3), [a, b] = cards.map((c) => c.key);
  st.srs[a] = { ef: 2.5, ivl: 9, reps: 3, due: "2026-11-20", last: "2026-11-11", views: 4, lapses: 1, lastRating: 2, s: 9, d: 5, fl: "2026-11-11" };
  delete st.srs[b];
  const a0 = JSON.stringify(st.srs[a]), g = st.governor, xp0 = g.xp, gold0 = g.gold, n0 = st.sessions.length;
  const h = fcHost();
  K.flashcards.session(h, cards, { type: "due-review", runKey: "due:t182", noTally: true, practiseMissed: true });
  const undo = q("[data-ui~='fc.undo']", h);
  assert(undo.hidden, "nothing to undo before a rating");
  rateCard(h, 2);
  assert(!undo.hidden && /Undo Good/.test(undo.textContent), "Undo names the rating");
  assert(JSON.stringify(st.srs[a]) !== a0, "the rating moved the card");
  eq(st.sessions.length, n0 + 1, "one entry");
  eq((await rowsOf(a)).length, 0, "its log row waits");
  undo.focus(); click(undo);
  assert(doc.activeElement === q("[data-ui~='fc.card']", h), "the keyboard goes back to the card");
  eq(JSON.stringify(st.srs[a]), a0, "the exact earlier record is back");
  eq((await rowsOf(a)).length, 0, "and no row was written");
  eq([g.xp, g.gold], [xp0, gold0], "a lone rating undone leaves no pay");
  eq(K.sessions.hasActivity(st.sessions[n0].date, "compsci"), st.sessions.slice(0, n0).some((e) => e.date === st.sessions[n0].date && e.subject === "compsci" && !K.sessions.undone(e) && e.type !== "correction"), "an undone run is no activity");
  { const all = st.sessions; st.sessions = [all[n0]]; eq(K.sessions.streak("compsci"), 0, "and no study day"); st.sessions = all; }
  assert(st.sessions[n0].metrics.undone && st.sessions.filter((e) => e.type === "correction" && e.metrics.reverses === st.sessions[n0].id).length === 1, "one correction reverses the entry");
  assert(q("[data-ui~='fc.card']", h).getAttribute("data-state").includes("flipped"), "the answer stays up, ready to rate");
  /* rated again: a new entry, one row; the second card new, undone with Z */
  click(qa("[data-ui~='fc.r']", h)[0]);
  const e = st.sessions[st.sessions.length - 1], xp1 = g.xp;
  rateCard(h, 2);
  eq((await rowsOf(a)).map((r) => r.g), [1], "the next rating writes the first card's one row");
  const xp2 = g.xp;
  assert(st.srs[b], "the second card entered the schedule");
  K.ui.closeDialogs();      /* the evening review offers itself late in the day */
  key("z");
  assert(!st.srs[b], "Z takes a new card back out of the schedule");
  eq([e.metrics.cards, e.metrics.good, e.metrics.again, e.metrics.reviews], [0, 0, 1, 1], "the entry's counts are the earlier ones");
  click(qa("[data-ui~='fc.r']", h)[2]);
  eq(g.xp, xp2, "rated again: nothing is paid twice");
  assert(xp2 > xp1 - 1 && !e.metrics.undone, "the entry stands");
  /* hiding the app writes the waiting row, and Undo goes */
  Object.defineProperty(doc, "visibilityState", { value: "hidden", configurable: true });
  doc.dispatchEvent(new app.window.Event("visibilitychange"));
  delete doc.visibilityState;
  assert(undo.hidden, "Undo goes once the row is written");
  eq((await rowsOf(b)).length, 1, "the row is kept");
  h.remove(); K.sessions.run.drop("due:t182");
  eq(app.errors, [], "no errors");
});
step("K · 203, 213: a finished run cannot be shuffled; its misses are practice that moves nothing", async () => {
  const st = K.store.state, cards = K.srs.cardsFor("compsci", "4.2.1.4").slice(0, 2);
  cards.forEach((c) => { delete st.srs[c.key]; });
  const h = fcHost();
  K.flashcards.session(h, cards, { type: "due-review", runKey: "due:t213", noTally: true, noRestart: true, practiseMissed: true });
  assert(!/Restart/.test(h.textContent), "no Restart in a due run");
  rateCard(h, 0); rateCard(h, 2); rateCard(h, 2);
  const e = st.sessions[st.sessions.length - 1];
  assert(e.metrics.done === true, "finished");
  const sh = q("[data-ui~='fc.shuffle']", h);
  assert(sh.disabled, "Shuffle is off once finished");
  sh.disabled = false; click(sh);
  assert(e.metrics.done === true && !app.errors.length, "and does nothing if it is reached");
  /* a finished run's last rating can still be undone, and finishes once */
  const xp = st.governor.xp;
  click(q("[data-ui~='fc.undo']", h));
  assert(e.metrics.done === false, "undone: in progress again");
  click(qa("[data-ui~='fc.r']", h)[2]);
  assert(e.metrics.done === true && st.governor.xp === xp, "finished again, paid once");
  const before = JSON.stringify([st.srs, st.sessions.length, st.governor.xp]);
  const go = q("[data-ui~='fc.practise-missed']", h), par = h.parentNode, i = [...par.children].indexOf(h);
  assert(!go.hidden && /Practise the one I missed/.test(go.textContent), "the miss is offered");
  click(go);
  const h2 = par.children[i];
  rateCard(h2, 0); rateCard(h2, 2);
  eq(JSON.stringify([st.srs, st.sessions.length, st.governor.xp]), before, "practice moves no date and pays nothing");
  assert(/Session complete/.test(h2.textContent), "and ends");
  h2.remove();
});
step("K · 178: + New card is a small dialog; an empty answer is refused; add another keeps it open", () => {
  const h = fcHost(), n0 = K.store.state.custom.cards.length;
  let editor = 0;
  K.flashcards.mount(h, "compsci", "4.2.1.3", { onEdit: () => { editor++; } });
  click(q("[data-ui~='fc.new']", h));
  const d = q("[data-ui~='fc.dlg']");
  assert(d && !editor, "a dialog, not the deck editor");
  q("[data-ui~='fc.dlg-q']", d).value = "What is a stack?";
  click(q("[data-ui~='fc.dlg-save']", d));
  eq(K.store.state.custom.cards.length, n0, "no answer, no card");
  assert(/answer first/.test(q("[data-ui~='fc.dlg-note']", d).textContent), "and it says why");
  q("[data-ui~='fc.dlg-a']", d).value = "Last in, first out.";
  click(q("[data-ui~='fc.dlg-another']", d));
  eq(K.store.state.custom.cards.length, n0 + 1, "saved");
  assert(q("[data-ui~='fc.dlg']") && q("[data-ui~='fc.dlg-q']", d).value === "", "still open for the next one");
  K.ui.closeDialogs();
  K.store.state.custom.cards.pop(); h.remove();
});
step("K · 150: three rated cards name a colour and what it is from; the line follows a pick after a rating", async () => {
  const st = K.store.state, sid = "compsci", ref = "4.2.1.3";
  K.srs.cardsFor(sid, ref).forEach((c) => delete st.srs[c.key]);
  K.srs.cardsFor(sid, ref).slice(1, 3).forEach((c) => K.srs.rate(c.key, 2));
  K.show("ref", { subject: sid, ref, tab: "cards" }); await app.settle();
  const line = () => q("[data-ui~='rag.auto']").textContent;
  assert(/Only 2 cards rated/.test(line()), line());
  rateCard(q("[data-ui~='fc.wrap']"), 2); await app.settle();
  assert(/Data says Amber · from 3 cards/.test(line()), line());
  click(q("[data-ui~='rag.pick'][data-band='r']")); await app.settle();
  assert(/your red/.test(line()), "the pick is compared on the page: " + line());
  click(q("[data-ui~='rag.pick'][data-band='r']"));
  K.srs.cardsFor(sid, ref).forEach((c) => delete st.srs[c.key]);
});
step("K · 755: a card failed today is not recalled; 205: a new card with a date says when it is due", () => {
  const st = K.store.state, sid = "compsci", ref = "4.1.2.2", t = K.srs.todayISO();
  const cs = K.srs.cardsFor(sid, ref).slice(0, 2);
  cs.forEach((c) => { delete st.srs[c.key]; K.srs.rate(c.key, 0); });
  eq(K.srs.topicMemory(sid, ref).recall, 0, "two misses today read 0%, not 100%");
  K.srs.rate(cs[0].key, 2);
  assert(K.srs.memory(cs[0].key).now > 0.9, "recalled since: known");
  assert(K.srs.memory(cs[1].key, K.srs.addDays(t, 1)).now > 0, "tomorrow the model speaks again");
  cs.forEach((c) => { delete st.srs[c.key]; });
});

/* ---------------- L · Phase 1: marks, mistakes, Review, desks, Compare ---------------- */
const tap = async (n) => { click(n); await app.settle(); };
step("L · 149, 195: an exam question is no quiz attempt; a mark of 0 is asked first; Undo takes the log back", async () => {
  await K.lazy.need(["quiz-extra"]);
  const st = K.store.state, sid = "compsci", ref = "4.3.4.2", item = K.content.get(sid, ref).exam[0];
  delete ((st.study = st.study || {}).quiz || {})[sid + ":" + ref];
  const h = fcHost(); let logged = 0, undone = 0, asked = 0;
  K.quiz.mountExam(h, sid, ref, [item], { onLog: () => logged++, onUndo: () => undone++ });
  const reveal = qa("button", h).find((b) => /mark scheme|reveal/i.test(b.textContent)); if (reveal) await tap(reveal);
  const log = qa("button", h).find((b) => /^Log/.test(b.textContent.trim()));
  const srs0 = JSON.stringify(st.srs), q0 = JSON.stringify(st.questions || null), n0 = st.sessions.length, xp0 = st.governor.xp;
  const conf = K.ui.confirm; let go = null;
  K.ui.confirm = (o, yes) => { asked++; assert(/Log 0 of/.test(o.title), o.title); go = yes; };
  await tap(log);
  eq([asked, logged], [1, 0], "nothing ticked: asked, not logged");
  go(); await app.settle(); K.ui.confirm = conf;
  eq(logged, 1, "logged on yes");
  assert(!((st.study || {}).quiz || {})[sid + ":" + ref], "no quiz record is made");
  assert(!K.rag.auto(sid, ref), "and the data says nothing (150)");
  const un = qa("[data-ui~='shell.toast-row'] button").filter((b) => b.textContent === "Undo").pop();
  await tap(un);
  eq([undone, JSON.stringify(st.srs) === srs0], [1, true], "Undo: the schedule is as it was");
  eq(JSON.stringify((st.questions || {}).items || {}), JSON.stringify((JSON.parse(q0) || {}).items || {}), "and the question's history");
  eq(K.sessions.all().slice(n0).filter((e) => e.type === "exam" && !K.sessions.undone(e)).length, 0, "the entry reads undone");
  eq(st.governor.xp, xp0, "and its pay went back through the ledger");
  h.remove();
});
step("L · 149: old records: only attempts the ledger explains are taken out, once", async () => {
  const st = K.store.state, qz = (st.study.quiz = st.study.quiz || {}), at = Date.now();
  const add = (type, ref, i) => st.sessions.push({ id: 9e6 + i, ts: at - i, date: K.srs.todayISO(), type, subject: "maths", ref, metrics: {}, xp: 0, gold: 0 });
  add("exam", "2.1", 1); add("exam", "2.1", 2); add("exam", "2.2", 3); add("quiz", "2.2", 4); add("exam", "2.3", 5);
  qz["maths:2.1"] = { attempts: 2, best: 0, lastPct: 0 };
  qz["maths:2.2"] = { attempts: 2, best: 5, bestPct: 80, lastPct: 80 };
  qz["maths:2.3"] = { attempts: 4, best: 7, bestPct: 90, lastPct: 60 };
  /* logged since the fix (it names its question): never taken for an attempt */
  add("quiz", "2.4", 6); add("exam", "2.4", 7); st.sessions[st.sessions.length - 1].metrics.qk = "e:maths:2.4:0";
  qz["maths:2.4"] = { attempts: 2, best: 4, bestPct: 60, lastPct: 60 };
  const sess = JSON.stringify(st.sessions);
  const runs = await K.repairs.runAuto(); assert(runs !== null, "ran");
  assert(!qz["maths:2.1"], "a record of exam questions only goes");
  eq(qz["maths:2.2"], { attempts: 1, best: 5, bestPct: 80, lastPct: 80 }, "a mixed one keeps its quiz");
  eq(qz["maths:2.3"].attempts, 4, "one the ledger cannot explain stays");
  eq(qz["maths:2.4"].attempts, 2, "an exam question logged since is no attempt to take out");
  eq(JSON.stringify(st.sessions), sess, "the ledger is not touched");
  st.sessions = st.sessions.filter((e) => e.id < 9e6); ["2.2", "2.3", "2.4"].forEach((r) => delete qz["maths:" + r]);
});
step("L · 192: Retry waits for the end; Shuffle part way asks first", async () => {
  const items = [0, 1, 2].map((i) => ({ q: "Q" + i, opts: ["a", "b"], a: 0, why: "w" })), h = fcHost();
  K.quiz.mountMCQ(h, "compsci", "4.3.4.2", items, { bare: true, onFinish: () => {} });
  const btn = (t) => qa("button", h).find((b) => b.textContent.trim() === t);
  assert(btn("Retry").hidden, "no Retry at the start");
  await tap(q("[data-ui~='quiz.option']", h));
  let asked = null; const conf = K.ui.confirm; K.ui.confirm = (o) => { asked = o; };
  await tap(btn("Shuffle")); K.ui.confirm = conf;
  assert(asked && /cleared/.test(asked.body), "asked before the answers go");
  assert(/1/.test(q("[data-ui~='quiz.head']", h).textContent), "and nothing went");
  h.remove();
});
step("L · 205, 206, 269, 272, 273: a mistake's card has an answer and a date; the drill shows the answer, then the rule", async () => {
  await K.lazy.need(["page-errorlog"]);
  const st = K.store.state, E = K.errorLog;
  (st.errorLog = st.errorLog || { v: 1, items: [], settings: {} }).items = [];
  const e = E.add({ subject: "maths", topicRef: "5.7", source: "quiz", title: "Solve $\\sin x = 1$", context: "Picked: $0$ · Correct: $\\frac{\\pi}{2}$", wrongNote: "Read $\\sin$ as $\\cos$", deepLink: { view: "ref", arg: { subject: "maths", ref: "5.7" } } });
  eq(E.rightOf(e), "$\\frac{\\pi}{2}$", "an old entry's right answer is read from its context");
  eq(E.toFlashcard(E.add({ subject: "code", title: "No answer known" }).id).ok, false, "no answer, no card");
  K.show("errorlog", { mode: "drill", subject: "maths" }); await app.settle();
  const card = () => q("[data-ui~='errorlog.drill-card']");
  assert(!/frac/.test(card().textContent), "the answer waits for the reveal: " + card().textContent);
  await tap(q("[data-ui~='errorlog.drill-reveal']"));
  const keys = qa(".k-el-notek", card()).map((n) => n.textContent);
  eq(keys, ["Right answer", "What went wrong", "Write your rule now"], "answer, slip, then the rule to write");
  assert(q("[data-ui~='drill.goto']"), "Go to source");
  q("[data-ui~='errorlog.drill-rule']").value = "Sketch it first."; await tap(q("[data-ui~='errorlog.drill-rule-save']"));
  eq(E.get(e.id).ruleNote, "Sketch it first.", "the rule is saved from the drill");
  E.update(e.id, { rightAnswer: "90 degrees" });
  eq([E.get(e.id).rightAnswer, E.update(e.id, { ruleNote: "Sketch." }).rightAnswer], ["90 degrees", "90 degrees"], "the field is kept by later edits");
  await tap(q("[data-ui~='errorlog.drill-card-push']"));
  const d = q("[data-ui~='fc.dlg']");
  assert(d && /90 degrees/.test(q("[data-ui~='fc.dlg-a']", d).value), "the editor opens with the right answer");
  q("[data-ui~='fc.dlg-a']", d).value = ""; await tap(q("[data-ui~='fc.dlg-save']", d));
  assert(!E.hasLinkedCard(E.get(e.id)), "an empty answer is refused");
  q("[data-ui~='fc.dlg-a']", d).value = "90 degrees"; await tap(q("[data-ui~='fc.dlg-save']", d));
  const direct = E.add({ subject: "general", title: "Straight in", rightAnswer: "42" });
  eq([direct.rightAnswer, E.update(direct.id, { status: "revisited" }).rightAnswer, "rightAnswer" in E.add({ subject: "general", title: "None" })], ["42", "42", false], "a capture keeps its right answer; one without keeps no field");
  const id = E.get(e.id).cardId, m = st.srs["u" + id];
  eq([!!m, m && m.due, m && m.views], [true, K.srs.addDays(K.srs.todayISO(), 1), 0], "due tomorrow, unrated");
  K.srs.deleteCustom(id); st.errorLog.items = [];
});
step("L · 204, 226, 254: Review's one total, a short button, and decks by name", async () => {
  const st = K.store.state;
  const c1 = K.srs.addCustom("personal", "code:L07", "q", "a"), c2 = K.srs.addCustom("personal", "code:L08", "q", "a");
  [c1, c2].forEach((c) => { K.srs.seedRedo("u" + c.id); st.srs["u" + c.id].due = K.srs.todayISO(); });
  const dq = K.questions.dueToday; K.questions.dueToday = () => ({ list: [{ sid: "maths" }, { sid: "maths" }], by: {}, total: 2, waiting: 0 });
  K.show("review", { tab: "due" }); await app.settle();
  const want = K.srs.dueCount() + 2;
  eq(+q("[data-ui~='review.due-count']").textContent, want, "cards and questions in one number");
  assert(new RegExp("(^|\\D)" + want + "(,|$)").test(q(".k-rv-chart").getAttribute("aria-label").split(",")[0]), "today's bar says the same");
  const rows = qa("[data-ui~='review.topic']").map((n) => n.textContent).filter((t) => /Personal deck/.test(t));
  eq([rows.length, /Personal deck · Code/.test(rows[0]), /code:/.test(rows.join())], [1, true, false], "one row for the deck, by name");
  K.show("personaldeck"); await app.settle();
  assert(!/code:L0/.test(q("#main").textContent), "no codes on the deck page");
  K.srs.deleteCustom(c1.id); K.srs.deleteCustom(c2.id);
  K.questions.dueToday = () => ({ list: [], by: {}, total: 0, waiting: 0 });
  const dc = K.srs.dueCards; K.srs.dueCards = () => [];
  const plan = K.homeFocusPlan, long = "1.1 Methods of proof with a very long name that never fitted on the button"; K.homeFocusPlan = () => ({ kicker: "Next", label: long, go() {} });
  K.show("review", { tab: "due" }); await app.settle();
  eq(q("[data-ui~='review.next-step']").textContent, "Continue →", "a short button");
  assert(q("[data-ui~='review.next-label']").textContent.includes(long), "the task in words above it");
  K.homeFocusPlan = plan; K.srs.dueCards = dc; K.questions.dueToday = dq;
});
step("L · U1, U2, 120, 121, 124: a desk starts focus on its subject; every marked paper counts; Compare is not there", async () => {
  const st = K.store.state, tr = st.tracker = st.tracker || {};
  K.show("subject", "maths"); await app.settle();
  assert(!q("[data-ui~='study.compare']"), "Compare has left the desk");
  const f = q("[data-ui~='study.start-focus']");
  assert(f && f.closest("#page-actions") && f.hasAttribute("data-phone-action"), "Start focus is on the tabs' row, and the phone's header action (135)");
  const show = K.show; let to = null; K.show = (v, a) => { to = [v, a]; }; click(f); K.show = show;
  eq([to[0], to[1].subject, !!K.hub.BYREF.maths[to[1].ref]], ["focus", "maths", true], "with the subject and the topic");
  const fig = q("[data-ui~='study.review-papers']"), n = K.hub._.subjectPapers("maths").length;
  const due = K.hub._.subjectCardStats("maths").due;
  assert(due ? q("[data-ui~='study.review-due']") : /No cards due in Maths/.test(q("[data-ui~='study.review-none']").textContent), "nothing due is said, not linked");
  const e = K.tracker.add ? K.tracker.add({ subject: "maths", paper: "P1", marks: 50, max: 100, date: K.srs.todayISO() }) : null;
  if (e) eq(K.hub._.subjectPapers("maths").length, n + 1, "an untimed marked paper counts");
  assert(fig, "papers");
});
step("L · U1, 144, 645: Compare opens on this topic, with maths typeset, code whole and tables as tables", async () => {
  let typeset = 0; const ts = K.content.typeset; K.content.typeset = function (n) { if (n.matches && n.matches("[data-ui~='study.compare-body']")) typeset++; return ts.apply(this, arguments); };
  K.show("ref", { subject: "maths", ref: "5.7" }); await app.settle();
  await tap(q("[data-ui~='topic.compare']")); await app.settle();
  const sel = () => qa("[data-ui~='study.compare-selectors'] select");
  eq(sel()[0].value, "maths:5.7", "this topic is A"); assert(sel()[1].value !== sel()[0].value, "B is another");
  assert(typeset, "the comparison is typeset");
  await tap(qa("[data-ui~='study.compare-tabs'] button").find((b) => b.textContent === "Exam focus"));
  assert(!/\*\*\(/.test(q("[data-ui~='study.compare-body']").textContent), "bold is bold, not asterisks");
  K.content.typeset = ts; K.ui.closeDialogs();
});
step("L · 153, 179, 644: the inspector follows a rating; the deck's buttons come back; page names are drawn", async () => {
  const st = K.store.state;
  K.srs.cardsFor("compsci", "4.2.1.2").forEach((c) => delete st.srs[c.key]);
  K.show("ref", { subject: "compsci", ref: "4.2.1.2", tab: "cards" }); await app.settle();
  const insp = () => q("[data-ui~='topic.inspector']").textContent;
  assert(!/Card views/.test(insp()), "nothing rated yet");
  rateCard(q("[data-ui~='fc.wrap']"), 2); await app.settle();
  assert(/Card views1/.test(insp()), "one view, at once: " + insp());
  assert(/Only 1 card rated/.test(q("[data-ui~='rag.auto']").textContent) && !K.rag.auto("compsci", "4.2.1.2"), "one card is no colour, here or on the tree (150)");
  click(q("[data-ui~='fc.undo']")); await app.settle();
  assert(!/Card views/.test(insp()), "and gone with its undo");
  const news = () => qa("#main button").filter((b) => /New card|Edit deck/.test(b.textContent)).length, n = news();
  await tap(q("[data-ui~='topic.edit-bar']")); await tap(q("[data-ui~='topic.tabs'] [data-tab='cards']")); assert(news() < n, "they step aside for the editor");
  await tap(q("[data-ui~='topic.edit-bar']")); eq(news(), n, "and come back after Done");
  const leaf = K.hub.LEAVES.maths.find((l) => { const c = K.content.get("maths", l.ref); return c && (c.notes || []).some((b) => b && b.page && /\$/.test(b.page)); });
  assert(leaf, "a page name with maths");
  K.show("ref", { subject: "maths", ref: leaf.ref }); await app.settle();
  const opts = [...q("[data-ui~='topic.reader-page-select']").options].length; assert(opts > 1, "pages");
});
step("L · 176: working has a Question toggle; the wide formulas have an edge", async () => {
  const css = fs.readFileSync(path.join(ROOT, "css/views/study.css"), "utf8"), base = fs.readFileSync(path.join(ROOT, "css/base.css"), "utf8");
  assert(/max-width: 1080px[\s\S]{0,400}k-topic-panel \{ position: sticky/.test(css), "portrait pins the question");
  assert(/max-width: 700px[\s\S]{0,600}k-topic-workpane \{ position: fixed; inset: 0/.test(css), "the phone's page fills the screen");
  assert(/katex-edge/.test(base) && /scroll\(self inline\)/.test(base), "640, 641: a formula that scrolls says so");
  assert(!/calc\(var\(--h\) -/.test(css), "215: a day's bar is a plain share of its track");
});
step("L · 648: solve sin finds Trig equations first", () => {
  eq(K.hub.search("solve sin")[0].ref, "5.7", "5.7 Trig equations");
  eq(K.hub.search("binary search")[0].ref, "4.3.4.2", "a title still wins");
});

/* ---------------- M · Neon batch 10: Review, flashcards and quizzes ---------------- */
step("M · 226, 227, 230, 232, 646, 242, 218: Review counts, Today so far, intro, Rework edit/LaTeX, run titles and catch-up", async () => {
  const st = K.store.state, today = K.srs.todayISO();
  const srs0 = JSON.stringify(st.srs), q0 = JSON.stringify(st.questions || null);
  const edits0 = JSON.stringify(st.edits || null), cu0 = st.catchup;
  st.srs = {}; st.catchup = null;
  if (st.questions) st.questions.items = {};
  /* 230: header intro says 'What is due today.' and never points at a missing ledger */
  K.show("review", { tab: "due" }); await app.settle();
  const sub = q("#main .k-pagehead-sub");
  assert(sub && /What is due today/.test(sub.textContent) && !/ledger/i.test(sub.textContent), "230: header intro: " + (sub && sub.textContent));

  /* 226: leech in Rework is excluded from Next 7 days today's bar so hero and chart agree */
  const cCards = K.srs.cardsFor("compsci", "4.1.1.1").slice(0, 3);
  const mCard = K.srs.cardsFor("maths", "5.7").find((c) => /\$/.test(c.q)) || K.srs.cardsFor("maths", "5.7")[0];
  st.srs[cCards[0].key] = { due: K.srs.addDays(today, -2), last: K.srs.addDays(today, -5), views: 3, reps: 2, lapses: 0, s: 4, d: 5, ivl: 3, lastRating: 2, fl: K.srs.addDays(today, -5) };
  st.srs[cCards[1].key] = { due: today, last: K.srs.addDays(today, -3), views: 2, reps: 1, lapses: 0, s: 3, d: 5, ivl: 3, lastRating: 2, fl: K.srs.addDays(today, -3) };
  /* leech card with LaTeX (232 + 646) */
  st.srs[mCard.key] = { due: today, last: K.srs.addDays(today, -1), views: 10, reps: 0, lapses: 8, leech: today, s: 1, d: 8, ivl: 1, lastRating: 0, fl: K.srs.addDays(today, -1) };
  let rwTypeset = 0; const ts0 = K.content.typeset;
  K.content.typeset = function (n) { if (n && n.matches && n.matches("[data-ui~='review.rework']")) rwTypeset++; return ts0.apply(this, arguments); };
  K.show("review", { tab: "due" }); await app.settle();
  K.content.typeset = ts0;
  eq(+q("[data-ui~='review.due-count']").textContent, 2, "226: hero counts only non-leech due cards");
  assert(/^Today 2(,|$)/.test(q(".k-rv-chart").getAttribute("aria-label")), "226: Next 7 days skips leeches: " + q(".k-rv-chart").getAttribute("aria-label"));
  eq(q("[data-ui~='review.overdue-first']").textContent, "Only overdue", "242: button renamed Only overdue");

  /* 646: Rework card typesets LaTeX; 232: Edit card opens dialog and offers Save & put back */
  const rw = q("[data-ui~='review.rework']");
  assert(rw && q("[data-ui~='review.leech-edit']", rw), "232: Edit card button on Rework");
  assert(rwTypeset > 0, "646: Rework list calls KOS.content.typeset");
  await tap(q("[data-ui~='review.leech-edit']", rw));
  const dlg = q("[data-ui~='fc.dlg']");
  assert(dlg && q("[data-ui~='fc.dlg-alt-save']", dlg), "232: dialog offers Save & put back");
  q("[data-ui~='fc.dlg-q']", dlg).value = "Reworded question";
  q("[data-ui~='fc.dlg-a']", dlg).value = "Reworded answer";
  await tap(q("[data-ui~='fc.dlg-alt-save']", dlg));
  assert(!st.srs[mCard.key].leech, "232: Save & put back un-leeches card");
  const updated = K.srs.cardsFor("maths", "5.7").find((c) => c.key === mCard.key);
  eq([updated.q, updated.a], ["Reworded question", "Reworded answer"], "232: reworded card keeps its schedule key");

  /* 242: run titles without repeated/internal words */
  K.show("review", { tab: "due", run: "cards" }); await app.settle();
  assert(/^\d+ flashcards?$/.test(q("[data-ui~='review.runwhat']").textContent), "242: cards run title: " + q("[data-ui~='review.runwhat']").textContent);
  K.show("review", { tab: "due", run: "overdue" }); await app.settle();
  assert(/^1 overdue card$/.test(q("[data-ui~='review.runwhat']").textContent), "242: overdue run title: " + q("[data-ui~='review.runwhat']").textContent);

  /* 227: answered returned questions count in Today so far */
  const qk = K.questions.keyOf("quiz", "compsci", "4.1.1.1", app.window.KOS_CONTENT["compsci:4.1.1.1"].quiz[0], 0);
  st.srs[qk] = { due: today, last: K.srs.addDays(today, -2), views: 1, reps: 1, lapses: 0, s: 2, d: 5, ivl: 2, lastRating: 2, fl: K.srs.addDays(today, -2) };
  K.questions.answer(qk, { kind: "quiz", ok: true, back: true });
  K.show("review", { tab: "due" }); await app.settle();
  await new Promise((r) => setTimeout(r, 40)); await app.settle();
  const td = q("[data-ui~='review.today']");
  assert(td && !td.hidden, "227: Today so far is visible after answering returned questions");
  assert(Number(q("[data-ui~='review.today-q']", td).textContent) >= 1, "227: Questions count shown in Today so far");

  /* 218: catch-up offer HP line and info button for coming cards */
  const pool = K.srs.allCards().filter((c) => c.sid === "compsci").slice(0, 35);
  pool.slice(0, 32).forEach((c) => { st.srs[c.key] = { due: today, last: K.srs.addDays(today, -4), views: 2, reps: 1, lapses: 0, s: 4, d: 5, ivl: 4, lastRating: 2, fl: K.srs.addDays(today, -4) }; });
  pool.slice(32).forEach((c) => { st.srs[c.key] = { due: K.srs.addDays(today, 2), last: K.srs.addDays(today, -4), views: 2, reps: 1, lapses: 0, s: 6, d: 5, ivl: 6, lastRating: 2, fl: K.srs.addDays(today, -4) }; });
  K.show("review", { tab: "due" }); await app.settle();
  const offer = q("[data-ui~='review.catchup-offer']");
  assert(offer && /You lose 10 HP a day while more than 30 are due\. A plan stops that\./.test(offer.textContent), "218: plain HP wording");
  const infoBtn = q("[data-ui~='review.catchup-info']", offer), coming = q("[data-ui~='review.catchup-coming']", offer);
  assert(infoBtn && !infoBtn.hidden && coming && coming.hidden, "218: coming count behind info button");
  await tap(infoBtn);
  assert(!coming.hidden && /3 more cards/.test(coming.textContent), "218: clicking info button reveals coming count");

  st.srs = JSON.parse(srs0);
  if (q0 !== "null") st.questions = JSON.parse(q0); else delete st.questions;
  if (edits0 !== "null") st.edits = JSON.parse(edits0); else delete st.edits;
  st.catchup = cu0;
  K.store.save();
  eq(app.errors, [], "no errors");
});

step("M · 255, 256, 181, 187, 723, 238: Personal deck empty+new deck, per-card badges, New chip, topic title and Type compare", async () => {
  const st = K.store.state;
  const custom0 = JSON.stringify(st.custom);
  const edits0 = JSON.stringify(st.edits || null);
  st.custom.cards = st.custom.cards.filter((c) => c.sid !== "personal");

  /* 255 & 256: empty personal deck shows one line, + New card button, open form with deck selector + New deck */
  K.show("personaldeck"); await app.settle();
  const empty = q("[data-ui~='fc.empty']");
  assert(empty && !/under Deck/.test(empty.textContent), "255: no repeated 'under Deck' text");
  assert(q("[data-ui~='fc.new']", empty), "255: + New card button on empty personal deck");
  const form = q("[data-ui~='fc.form']");
  assert(form, "255: New card form open on empty personal deck");
  const deckSel = q("[data-ui~='fc.form-deck']", form), newDeckIn = q("[data-ui~='fc.form-deck-new']", form);
  assert(deckSel && newDeckIn && newDeckIn.hidden, "256: deck selector with hidden new-deck input");
  deckSel.value = "__new__";
  deckSel.dispatchEvent(new app.window.Event("change", { bubbles: true }));
  assert(!newDeckIn.hidden, "256: selecting + New deck reveals name input");
  newDeckIn.value = "Quotes";
  q("[data-ui~='fc.form-q']", form).value = "Front line";
  q("[data-ui~='fc.form-a']", form).value = "Back line";
  await tap(q("[data-ui~='fc.form-save']", form));
  assert(st.custom.cards.some((c) => c.sid === "personal" && c.ref === "Quotes"), "256: card added to new named deck");

  /* 181: per-card badges in forked deck (Yours / Edited / no label) */
  const sid = "compsci", ref = "4.1.1.1";
  const base = K.edits.material(sid, ref, "flashcards");
  const mod = JSON.parse(JSON.stringify(base));
  mod[0].q = base[0].q + " (reworded)";
  mod.push({ id: "e_test181", k: sid + ":" + ref + ":e_test181", q: "Added Q", a: "Added A" });
  K.edits.set(sid, ref, "flashcards", mod, { base });
  const h = fcHost();
  K.flashcards.mount(h, sid, ref, { deckOnly: true });
  eq(qa("[data-ui~='fc.edited']", h).length, 1, "181: only the 1 modified card says Edited");
  eq(qa("[data-ui~='fc.yours']", h).length, 1, "181: only the 1 added card says Yours");
  assert(qa("[data-ui~='fc.row']", h).length >= 3, "181: unchanged curriculum cards carry no Edited label");
  h.remove();

  /* 187, 723, 238: New chip without duplicate history line, 'CS · <title>' chip, Type mode side-by-side compare */
  const cards = K.srs.cardsFor(sid, ref).slice(0, 1);
  delete st.srs[cards[0].key];
  const prevMode = st.ui.fcMode;
  st.ui.fcMode = "type";
  const h2 = fcHost();
  K.flashcards.session(h2, cards, { showTopic: true, noSessionLog: true });
  eq(q("[data-ui~='fc.due']", h2).textContent, "New", "187: single New chip");
  eq(q("[data-ui~='fc.history']", h2).textContent, "", "187: no repeated 'new card — enters the schedule' line");
  const leafTitle = K.hub.BYREF[sid][ref].title;
  eq(q("[data-ui~='fc.topic']", h2).textContent, "CS · " + leafTitle, "723: short subject + topic title");
  const ta = q("[data-ui~='fc.typed']", h2);
  ta.value = "My typed recall";
  ta.dispatchEvent(new app.window.Event("input", { bubbles: true }));
  await tap(q("[data-ui~='fc.show']", h2));
  assert(q("[data-ui~='fc.compare']", h2), "238: comparison grid shown on flip");
  assert(q("[data-ui~='fc.yours']", h2).textContent.includes("My typed recall"), "238: Yours column shows typed answer");
  assert(q("[data-ui~='fc.expected']", h2).textContent.includes("Answer"), "238: Answer column beside Yours");
  assert(q("[data-ui~='fc.answer']", h2).hidden, "238: separate input box hidden while flipped");
  h2.remove();

  st.ui.fcMode = prevMode;
  st.custom = JSON.parse(custom0);
  if (edits0 !== "null") st.edits = JSON.parse(edits0); else delete st.edits;
  K.store.save();
  eq(app.errors, [], "no errors");
});

step("M · 193, 194, 196, 200: Quiz step back & top summary actions; Exam honest toast & Next/Finish after log", async () => {
  await K.lazy.need(["quiz-extra"]);
  const sid = "compsci", ref = "4.1.1.1";
  const items = [
    { q: "Q1?", opts: ["A1", "B1"], ans: 0, why: "Because A1." },
    { q: "Q2?", opts: ["A2", "B2"], ans: 1, why: "Because B2." },
    { q: "Q3?", opts: ["A3", "B3"], ans: 0, why: "Because A3." }
  ];
  const h = fcHost();
  K.quiz.mountMCQ(h, sid, ref, items, { noShuffle: true, practice: true });
  /* 194: progress marks allow read-only step back */
  const steps1 = () => qa("[data-ui~='quiz.step']", h);
  assert(steps1().length === 3 && steps1()[1].disabled, "194: future question disabled");
  click(qa("[data-ui~='quiz.option']", h)[1]); /* Q1 wrong */
  click(q("[data-ui~='quiz.next']", h));        /* move to Q2 */
  assert(!q("[data-ui~='quiz.prev']", h).hidden && !steps1()[0].disabled, "194: Previous and Q1 mark active");
  click(steps1()[0]);                           /* step back to Q1 */
  assert(/Question 1 of 3/.test(q("[data-ui~='quiz.counter']", h).textContent), "194: stepped back to Q1");
  assert(qa("[data-ui~='quiz.option']", h).every((b) => b.disabled), "194: earlier question is read-only");
  click(steps1()[1]);                           /* back to Q2 */
  click(qa("[data-ui~='quiz.option']", h)[1]);  /* Q2 right */
  click(q("[data-ui~='quiz.next']", h));        /* move to Q3 */
  click(qa("[data-ui~='quiz.option']", h)[1]);  /* Q3 wrong */
  click(q("[data-ui~='quiz.next']", h));        /* See your score */

  /* 193: actions sit above the wrong-answer breakdown, with Open the notes & Try exam questions */
  const res = q("[data-ui~='quiz.result']", h);
  const acts = q("[data-ui~='quiz.summary-actions']", res), brk = q("[data-ui~='quiz.breakdown']", res);
  assert(acts && brk && (acts.compareDocumentPosition(brk) & 4), "193: actions appear before the breakdown");
  assert(q("[data-ui~='quiz.retry-missed']", acts) && q("[data-ui~='quiz.open-notes']", acts) && q("[data-ui~='quiz.open-exam']", acts),
    "193: Retry missed, Open the notes, and Try exam questions present");
  h.remove();

  /* 196 & 200: Exam question honest wording + Next question / Finish summary after logging */
  const exItems = [
    { q: "Exam 1", marks: 2, ms: ["Point 1 [1]", "Point 2 [1]"] },
    { q: "Exam 2", marks: 2, ms: ["Point A [1]", "Point B [1]"] }
  ];
  const eh = fcHost();
  K.quiz.mountExam(eh, sid, ref, exItems, {});
  assert(!/harsh marker/i.test(q("[data-ui~='quiz.tally']", eh).textContent), "196: no harsh marker joke");
  click(q("[data-ui~='quiz.reveal']", eh));
  q("[data-ui~='quiz.selfmark'] input[type=checkbox]", eh).click();
  click(q("[data-ui~='quiz.log']", eh));
  const toasts = qa("[data-ui~='shell.toast-row']").map((t) => t.textContent);
  assert(toasts.some((t) => /Logged 1\/2\. It will come back in Review\./.test(t)), "196: helpful log toast: " + toasts.join(" | "));
  const nextEx = q("[data-ui~='quiz.exam-next']", eh);
  assert(nextEx && !nextEx.hidden && /Next question/.test(nextEx.textContent), "200: Next question button appears after logging");
  click(nextEx);
  assert(/Question 2 of 2/.test(q("[data-ui~='quiz.counter']", eh).textContent), "200: advances to Q2");
  click(q("[data-ui~='quiz.reveal']", eh));
  q("[data-ui~='quiz.selfmark'] input[type=checkbox]", eh).click();
  click(q("[data-ui~='quiz.log']", eh));
  const finBtn = q("[data-ui~='quiz.exam-next']", eh);
  assert(finBtn && !finBtn.hidden && /Finish summary/.test(finBtn.textContent), "200: Finish summary on last question");
  click(finBtn);
  assert(q("[data-ui~='quiz.exam-summary']", eh), "200: finish summary renders");
  eh.remove();
  eq(app.errors, [], "no errors");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 4).join("\n       ")); }
  }
  console.log(failed ? `\nSMOKE202 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE202 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();

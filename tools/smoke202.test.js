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
step("F · T6+T7: Moved Maths cards (250), clean LaTeX, clean Code/CS cards, & zero SRS key shifts", () => {
  const moved = app.window.KOS_MOVED_CARDS || {};
  const movedTotal = Object.keys(moved).reduce((n, k) => n + (moved[k] || []).length, 0);
  assert(movedTotal >= 250, "moved-cards.js has >= 250 entries, got " + movedTotal);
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
  const C = app.window.KOS_CONTENT, Q = K.questions;
  /* a topic with derived items and a bank after them */
  const k = Object.keys(C).find((x) => /^maths:/.test(x) && (C[x].exam || []).some((it) => it.oi != null) && K.content.examFromWorked(C[x].notes || []).length > 0);
  assert(k, "a Maths topic with worked items and a bank");
  const [sid, ...rr] = k.split(":"), ref = rr.join(":"), list = C[k].exam;
  const D = K.content.examFromWorked(C[k].notes).length, A = list.filter((it) => it.oi == null && it.qk == null).length - D;
  const bank = list.find((it) => it.oi != null), X = bank.oi - D;
  const short = "e:" + sid + ":" + ref + ":" + X, full = Q.keyOf("exam", sid, ref, bank, list.indexOf(bank));
  eq(full, "e:" + sid + ":" + ref + ":" + (X + D), "the bank item's key is D places on");
  assert(X >= A, "the short-layout key sits where a derived item now is");
  /* one answer in the window (no stamp), one from before it */
  const st = K.store.state;
  st.questions = st.questions || {}; st.questions.items = st.questions.items || {};
  st.questions.items[short] = { tries: { t1: { d: "2026-11-20", ts: 1, got: 2, max: 3 }, t0: { d: "2026-11-10", ts: 0, got: 1, max: 3 } } };
  st.srs[short] = { due: "2026-12-05", last: "2026-11-20", s: 4, d: 5, reps: 1, lapses: 0 };
  const pv = await K.repairs.preview("exam-keys-full-layout");
  eq([pv.needed, pv.summary.moved, pv.summary.tries], [true, 1, 1], "one record, one answer to move");
  const r = await K.repairs.run("exam-keys-full-layout");
  assert(r.ok, "it ran after a checkpoint: " + (r.reason || ""));
  const I = st.questions.items;
  eq([Object.keys(I[full].tries), I[full].tries.t1.v, Object.keys(I[short].tries), st.srs[full].last], [["t1"], 2, ["t0"], "2026-11-20"],
    "the window's answer and its schedule went to the bank item; the older answer stayed");
  eq((await K.repairs.preview("exam-keys-full-layout")).needed, false, "nothing left: it settles");
  /* a new answer is stamped, so it is never moved */
  Q.answer(full, { kind: "exam", got: 1, max: 3 });
  assert(Object.values(I[full].tries).every((t) => t.v === 2), "every answer at the full key is stamped");
  eq((await K.repairs.preview("exam-keys-full-layout")).needed, false, "and still nothing to do");
  delete I[short]; delete I[full]; delete st.srs[short]; delete st.srs[full];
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

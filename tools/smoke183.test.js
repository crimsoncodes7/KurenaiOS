/* Kurenai OS — smoke183.test.js
   Exams & Papers fixes that need no design (the rework plan §9.1–9.2):

     A · CC-25: a scheme line holding two or more "(n)" marks is one point
         a mark, each worth its own number; a trailing "[4]" on a part's
         question is not repeated beside its tariff.
     B · "dM1" and "ddM1" are read as method marks in every reader (the
         topic's tally, the paper tally, the Companion), so a scheme's codes
         add up.
     C · CM-21: a worked example citing two questions is worth both, with
         each tariff stripped from its source.
     D · EX-29: an attempt logged with no total says "You got 40", never
         "of null".
     E · EX-40: start-by is counted in days and never before the assessment
         was added; a short test whose need still fits says "Start now ·
         … needed", not "passed".
     F · EX-47: thin evidence names what is missing ("needs: …"), never a
         "limiting" signal.
     G · EX-42: a timed paper picked up after a reload says, once, that its
         clock kept running.
     H · §9.2: a mock with no board paper of its own (the CS pre-public
         exam) takes its guide from the paper with a full Companion it
         overlaps most; its predicted papers never borrow one.
     P1 · the audit of December 2026, papers: one sitting a paper (#69),
         the marking page (#71–#73, #656), the sitting room (#79–#81).
     J · Exam essentials, the guide's first section for each mock.
     I · no errors, no request.

   Run: node tools/smoke183.test.js */
"use strict";
const { boot } = require("./lib/app-harness");
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }
let app, K;
const day = (n) => K.srs.addDays(K.srs.todayISO(), n);

step("boot", async () => { app = await boot(); K = app.KOS; await app.settle(); });

step("A · CC-25: one point a mark; no repeated tariff", async () => {
  const Q = K.quiz;
  const pts = Q.splitPoints(["Deletion (1): remove the rows with missing values (1).", "Imputation (1) — fill with the mean (1)", "Any one other (1)"]);
  eq(pts.length, 5, "two two-mark bullets become four points, the single stays");
  eq(pts.map(Q.weightOf), [1, 1, 1, 1, 1], "each worth one");
  eq(Q.splitPoints(["Uses VARCHAR(20) for the name (1)"]), ["Uses VARCHAR(20) for the name (1)"], "code brackets are not marks");
  eq(Q.weightOf("Explains the effect (2)"), 2, "a point ending (2) is worth 2");
  /* an exam part drawn with a trailing [4] */
  const host = app.document.createElement("div"); app.document.body.appendChild(host);
  K.quiz.mountExam(host, "it", "F201.2.2", [{ q: "Describe two ways missing data could be handled. [4]", marks: 4, ms: ["Deletion (1): remove the rows (1).", "Imputation (1): fill with a mean (1)."] }], {});
  await app.settle();
  const qt = host.querySelector(".k-qz-part-t");
  assert(qt && !/\[4\]/.test(qt.textContent) && /handled\./.test(qt.textContent), "the [4] is not repeated: " + (qt && qt.textContent));
  host.remove();
});

step("B · dM and ddM are method marks everywhere", async () => {
  const chips = K.examPaper.chips({ marks: 5, ms: ["M1 A1 for the integral", "ddM1 A1 for the limits", "B1 the form"] });
  eq(chips.map((c) => c.label), ["M1", "A1", "ddM1", "A1", "B1"], "the paper tally reads ddM1");
  assert(chips[2].needs === chips[0].id, "a ddM needs the M before it");
  eq(K.examDeep.marksOf ? K.examDeep.marksOf("M1 dM1 A1") : 3, 3, "the Companion counts dM1");
});

step("B2 · CM-15: every Maths worked example's codes add up, through the app's readers", async () => {
  /* Edexcel writes M1 A1 B1, dM1 or DM1 or ddM1, a dependent dA1 or dB1,
     M1d or M1dd, A1ft, A1*, A1cso: the tally, the Companion and the topic's
     exam questions read them all, so no worked example falls back to a
     chip a mark */
  const bad = [];
  K.spec.leaves("maths").forEach((leaf) => {
    const c = K.content.get("maths", leaf.ref);
    if (!c || !Array.isArray(c.notes)) return;
    K.content.examFromWorked(c.notes, "Edexcel").forEach((it) => {
      const ch = K.examPaper.chips({ marks: it.marks, ms: it.ms });
      if (ch.some((x) => /^\d+$/.test(x.label))) bad.push(leaf.ref + " " + it.src + ": the codes do not add up to " + it.marks);
    });
    c.notes.forEach((b) => {
      const w = b && b.worked;
      if (!w || w.tag !== "exam" || !w.src || !/marks?/.test(w.src)) return;
      const marks = (w.src.match(/(\d+)\s*marks?/g) || []).reduce((t, x) => t + parseInt(x, 10), 0);
      const deep = K.examDeep.marksOf((w.steps || []).map((st) => st.mk || "").join(" "));
      if (deep !== marks) bad.push(leaf.ref + " " + w.src + ": the Companion reads " + deep + " of " + marks);
    });
  });
  eq(bad, [], "every worked example");
  eq(K.quiz.weightOf("Step [DM1 A1ft]"), 2, "DM1 and A1ft read by the topic's exam questions");
  eq(K.examPaper.chips({ marks: 2, ms: ["B1", "dB1"] }).map((c) => [c.label, !!c.needs]), [["B1", false], ["dB1", true]], "a dependent B needs the mark before it");
});

step("C · CM-21: both questions' marks", async () => {
  const items = K.content.examFromWorked([{ worked: { tag: "exam", title: "Two in one", q: "(i) Prove … (ii) Find …",
    src: "AS June 2018 · P1 Q10 · 4 marks; A-level June 2022 · P2 Q4 · 3 marks", steps: [{ m: "x", mk: "M1 A1 A1 A1" }, { m: "y", mk: "M1 A1 A1" }] } }], "Edexcel");
  eq(items.length, 1, "one item");
  eq(items[0].marks, 7, "4 + 3 marks");
  assert(!/marks/.test(items[0].src) && /P2 Q4/.test(items[0].src), "each tariff stripped from its source: " + items[0].src);
});

step("D · EX-29: no total, no 'of null'", async () => {
  const e = K.tracker.add({ kind: "exam", subject: "compsci", paper: "Class test", marks: 40, max: null, date: day(-1) });
  K.show("exams", { attempt: e.uid }); await app.settle();
  const t = app.document.querySelector("#main").textContent;
  assert(!/of null/.test(t) && /You got 40/.test(t), "the post-mortem without a total");
  K.tracker.remove(e.id);
});

step("E · EX-40: days, not weeks; 'Start now' while it fits", async () => {
  const a = K.exams.add({ tier: "topic_test", subject: "compsci", title: "Databases test", date: day(3), scope: { include: ["compsci:4.10.1"] } }, { quiet: true });
  const sb = K.exams.startBy(a), st = K.exams.startState(a);
  assert(sb.days < 7 && sb.date >= day(0), "a half-hour need is days, not a week, and not before today: " + JSON.stringify(sb));
  assert(!st || st.state !== "passed", "a short test is never born 'passed': " + (st && st.state));
  K.show("exams", { id: a.id }); await app.settle();
  const chip = app.document.querySelector("[data-ui~='exams.startby']");
  assert(!chip || !/passed/.test(chip.textContent), "no 'Start-by passed' chip: " + (chip && chip.textContent));
  K.exams.remove(a.id);
});

step("F · EX-47: thin says what is missing", async () => {
  /* the band is gone in the rework (45c): each empty cell of Today's strip
     names the action that fills it, never "Not enough evidence" nor a
     "limiting" signal */
  const a = K.exams.add({ tier: "mock", subject: "compsci", title: "Thin mock", date: day(20), scope: { include: ["compsci:4.10"] } }, { quiet: true });
  K.show("exams", { id: a.id }); await app.settle();
  const strip = app.document.querySelector("[data-ui~='exams.strip']");
  assert(strip && !/limiting|Not enough evidence/.test(strip.textContent) && /to see this/.test(strip.textContent), "thin: the action that fills it: " + (strip && strip.textContent));
  K.exams.remove(a.id);
});

step("G · EX-42: a reload says the clock kept running, once", async () => {
  const a = K.exams.add({ preset: "aqa-7517-2", tier: "mock", title: "Reload", date: day(30) }, { quiet: true });
  K.show("exams", { id: a.id, tab: "paper", sub: "1" }); await app.settle();
  app.document.querySelector("[data-ui~='exams.timed-start']").click(); await app.settle();
  const toasts = []; const t0 = K.ui.toast; K.ui.toast = (m) => toasts.push(m);
  try {
    K.rerender(); await app.settle();
    eq(toasts.length, 0, "a redraw in the same load says nothing");
    /* a sitting this page load has not seen is one that was reloaded */
    const s = K.store.state.ui.examSits[a.id + "|1"];
    s.started -= 60000;
    const before = JSON.stringify(K.store.state.ui);
    K.rerender(); await app.settle();
    eq(toasts.filter((m) => /clock kept running/.test(m)).length, 1, "a reload says it");
    K.rerender(); await app.settle();
    eq(toasts.length, 1, "once");
    eq(JSON.stringify(K.store.state.ui), before, "and the draw writes nothing");
  } finally { K.ui.toast = t0; }
  delete K.store.state.ui.examSits;
  K.exams.remove(a.id);
});

/* ---------- the audit of December 2026: papers ---------- */
const hook = (x) => app.document.querySelector("[data-ui~='" + x + "']");
const tap = async (x) => { const n = hook(x); assert(n, "there is a " + x); n.click(); await app.settle(); };
const type = async (i, words) => { const t = app.document.querySelectorAll(".k-ex-tq-ta")[i]; t.value = words; t.dispatchEvent(new app.window.Event("input", { bubbles: true })); await app.settle(); };

step("P1 · #69: a second paper never destroys the one being sat", async () => {
  const a = K.exams.add({ preset: "ocr-f201", tier: "mock", title: "Two papers", date: day(30) }, { quiet: true });
  const open = async (n) => { K.show("exams", { id: a.id, tab: "paper", sub: String(n) }); await app.settle(); };
  await open(1); await tap("exams.timed-start"); await type(0, "My answer to one");
  await open(2); await tap("exams.timed-start");
  const dlg = hook("exams.open-dialog");
  assert(dlg && /Another paper is open/.test(dlg.textContent) && /In progress, 1 h 30 left/.test(dlg.textContent), "it asks first: " + (dlg && dlg.textContent));
  eq(K.examPaperView.sittings(a.id).length, 1, "nothing started or lost yet");
  /* continue */
  await tap("exams.open-continue");
  eq(app.document.querySelectorAll(".k-ex-tq-ta")[0].value, "My answer to one", "Continue opens it with its answer");
  /* discard asks again, and No keeps it */
  await open(2); await tap("exams.timed-start"); await tap("exams.open-discard"); await tap("ui.confirm-no");
  eq(K.examPaperView.sitting(a.id, 1).state, "running", "No keeps it");
  hook("exams.open-dialog") && (await tap("ui.dialog-close"));
  /* finish and mark: it waits, and the second one starts beside it */
  await tap("exams.timed-start"); await tap("exams.open-finish");
  assert(hook("exams.marking") && /My answer to one/.test(hook("exams.mark-answer").textContent), "Finish and mark opens its marking");
  await open(2); await tap("exams.timed-start");
  eq(K.examPaperView.sittings(a.id).map((x) => x.seed + x.state).sort(), ["1marking", "2running"], "one stored sitting a paper");
  assert(/Waiting to be marked, 0 of \d+ parts/.test(K.examPaperView.sitting(a.id, 1).text), "each says its state");
  delete K.store.state.ui.examSits;
  K.exams.remove(a.id);
});

step("P1 · #70: Papers leads back to a paper that is open", async () => {
  const D = app.window.document, sel = '[data-ui~="exams.paper-row"][data-n="1"]';
  const a = K.exams.add({ preset: "ocr-f201", tier: "mock", title: "Come back", date: day(30) }, { quiet: true });
  K.show("exams", { id: a.id, tab: "papers" }); await app.settle();
  assert(D.querySelector(sel + ' [data-ui~="exams.paper-sit"]') && !D.querySelector(sel + ' [data-ui~="exams.paper-resume"]'), "not sat: Sit");
  K.show("exams", { id: a.id, tab: "paper", sub: "1" }); await app.settle();
  await tap("exams.timed-start"); await type(0, "Half way");
  K.show("exams", { id: a.id, tab: "papers" }); await app.settle();
  const row = D.querySelector(sel);
  assert(row.querySelector('[data-ui~="exams.paper-state"]') && !row.querySelector('[data-ui~="exams.paper-sit"]'), "open: the row says so: " + row.textContent);
  row.querySelector('[data-ui~="exams.paper-resume"]').click(); await app.settle();
  assert(D.querySelector('[data-ui~="exams.tend"]'), "Resume goes back into the paper");
  delete K.store.state.ui.examSits; K.show("home"); await app.settle(); K.exams.remove(a.id);
});

step("P1 · #69: Discard takes the answers, the recording and the pages of that paper only, then starts the new one", async () => {
  const a = K.exams.add({ preset: "ocr-f201", tier: "mock", title: "Discard", date: day(30) }, { quiet: true });
  const open = async (n) => { K.show("exams", { id: a.id, tab: "paper", sub: String(n) }); await app.settle(); };
  await open(1); await tap("exams.timed-start"); await type(0, "Gone"); await tap("exams.tend"); await tap("ui.confirm-yes");
  await open(2); await tap("exams.timed-start"); await type(0, "Also gone");
  const s2 = K.store.state.ui.examSits[a.id + "|2"], rec = s2.rec, went = [], del = K.ink.deleteDoc, all = K.ink.allDocs;
  K.ink.allDocs = () => [{ key: "pad:x", item: "attempt:" + rec + ":1|(a)" }, { key: "pad:y", item: "attempt:0000:1|(a)" }];
  K.ink.deleteDoc = (k) => went.push(k);
  try {
    await open(3); await tap("exams.timed-start"); await tap("exams.open-discard");
    assert(K.examPaperView.sitting(a.id, 2), "still there until it is confirmed");
    await tap("ui.confirm-yes");
  } finally { K.ink.deleteDoc = del; K.ink.allDocs = all; }
  eq(K.examPaperView.sittings(a.id).map((x) => x.seed + x.state).sort(), ["1marking", "3running"], "only that sitting goes, and the new one starts");
  eq(went, ["pad:x"], "with its own handwriting");
  await new Promise((r) => setTimeout(r, 700));
  assert(!K.store.state.ui.examSits[a.id + "|2"], "a late save of what was typed does not bring it back");
  await new Promise((r) => K.attempts.get(rec, (e, r2) => { assert(!r2, "and its recording is gone"); r(); }));
  delete K.store.state.ui.examSits;
  K.exams.remove(a.id);
});

step("P1 · #80: the next question and the next part start at their top", async () => {
  const a = K.exams.add({ preset: "ocr-f201", tier: "mock", title: "Top", date: day(30) }, { quiet: true });
  K.show("exams", { id: a.id, tab: "paper", sub: "1" }); await app.settle(); await tap("exams.timed-start");
  const down = (sel) => { const n = app.document.querySelector(sel); n.scrollTop = 300; return n.scrollTop; };
  eq(down(".k-ex-sitbody"), 300, "scrolled"); await tap("exams.tflag");
  eq(app.document.querySelector(".k-ex-sitbody").scrollTop, 300, "a flag leaves the page where it is");
  await tap("exams.tnext");
  eq(app.document.querySelector(".k-ex-sitbody").scrollTop, 0, "the next question starts at its top");
  await tap("exams.tend"); await tap("ui.confirm-yes");
  down(".k-ex-marking"); down(".k-ex-mans"); await tap("exams.mark-next");
  eq([app.document.querySelector(".k-ex-marking").scrollTop, app.document.querySelector(".k-ex-mans").scrollTop], [0, 0], "and so does the next part");
  delete K.store.state.ui.examSits;
  K.exams.remove(a.id);
});

step("P1 · #74: an AQA part keeps its own number, and one logged as 101.1 is still found", async () => {
  const a = K.exams.add({ preset: "aqa-7517-ppe", tier: "mock", title: "AQA names", date: day(30) }, { quiet: true });
  const p = K.examPaper.build(a, 1), full = {};
  p.questions.forEach((x) => { full[x.n] = {}; x.parts.forEach((y, j) => { full[x.n][j] = { _zero: true }; }); });
  const f = K.examPaper.toAttempt(p, full, { timed: true });
  eq(f.questions.slice(0, 2).map((x) => x.q), ["01.1", "01.2"], "the paper's own numbers");
  const old = JSON.parse(JSON.stringify(f)); let k = 0;
  p.questions.forEach((x) => x.parts.forEach((y) => { old.questions[k++].q = x.n + y.label; }));
  eq(old.questions[0].q, "101.1", "as they were logged before");
  for (const one of [f, old]) {
    const e = K.tracker.add(one), L = K.examReview.losses(a, e);
    eq(L.items.slice(0, 2).map((x) => x.q), ["01.1", "01.2"], "read the same");
    assert(L.items.every((x) => x.command), "each finds its question");
    eq(K.examReview.paperFor(a, e).questions.length, p.questions.length, "and the whole paper");
    K.tracker.remove(e.id);
  }
  K.exams.remove(a.id);
});

step("P1 · #664: a paper sat before its total was exact keeps its questions and their types", async () => {
  const a = K.exams.add({ preset: "edexcel-9ma0-2", tier: "mock", title: "Old draw", date: day(30) }, { quiet: true });
  let n = 0, was = null;
  for (let i = 1; i < 40 && !n; i++) { was = K.examPaper.build(a, i, { was: true }); if (was.marks !== 100) n = i; }
  assert(n, "an older draw that missed its total");
  const ticks = {}; was.questions.forEach((x) => { ticks[x.n] = {}; x.parts.forEach((y, j) => { ticks[x.n][j] = { _zero: true }; }); });
  const f = K.examPaper.toAttempt(was, ticks, { timed: true });
  const shapes = f.questions.map((x) => x.shape || null);
  f.questions.forEach((x) => { delete x.shape; delete x.item; });
  const e = K.tracker.add(f);
  eq(K.examReview.paperFor(a, e).questions.map((x) => x.id), was.questions.map((x) => x.id), "Review opens the paper that was sat");
  eq(e.questions.map((x) => K.examTypes.place(e, x)), shapes, "and question-type mastery still places every row");
  K.tracker.remove(e.id); K.exams.remove(a.id);
});

step("P1 · #69: a session saved in the old single slot still opens", async () => {
  const a = K.exams.add({ preset: "ocr-f201", tier: "mock", title: "Old slot", date: day(30) }, { quiet: true });
  const q1 = K.examPaper.build(a, 1).questions[0], now = app.window.Date.now();
  K.store.state.ui.examPaperSess = { aid: a.id, seed: 1, started: now - 600000, paused: null, pausedMs: 0, breaks: 0, cur: 1, flags: {}, spent: {}, enteredAt: now - 600000, rec: null, loadedAt: now, typed: { [q1.n + "|" + q1.parts[0].label]: "Kept words" } };
  eq(K.examPaperView.sitting(a.id, 1).text, "In progress, 1 h 20 left", "read from the old slot");
  K.show("exams", { id: a.id, tab: "paper", sub: "1" }); await app.settle();
  eq(app.document.querySelectorAll(".k-ex-tq-ta")[0].value, "Kept words", "with its answers");
  assert(K.store.state.ui.examPaperSess, "a draw writes nothing");
  await tap("exams.tflag");
  assert(!K.store.state.ui.examPaperSess && K.store.state.ui.examSits[a.id + "|1"].flags[q1.n], "the next write moves it to its paper's place");
  /* time that ran out while the app was closed ends when it ran out */
  const s = K.store.state.ui.examSits[a.id + "|1"];
  s.started = now - 10 * 3600000; s.enteredAt = now - 9.5 * 3600000; s.spent = {};
  eq(K.examPaperView.sitting(a.id, 1).state, "marking", "it is waiting to be marked");
  K.rerender(); await app.settle(); await new Promise((r) => setTimeout(r, 50)); await app.settle();
  assert(hook("exams.marking"), "it opens its marking");
  eq([s.marking.mins, Math.round(s.spent[q1.n] / 60000)], [90, 60], "and counts the paper's own time, not the hours away");
  delete K.store.state.ui.examSits;
  K.exams.remove(a.id);
});

step("P1 · #79, #80, #81: the navigator, Finish and the tables", async () => {
  const a = K.exams.add({ preset: "ocr-f201", tier: "mock", title: "Navigator", date: day(30) }, { quiet: true });
  K.show("exams", { id: a.id, tab: "paper", sub: "1" }); await app.settle();
  await tap("exams.timed-start");
  const st = () => [...app.document.querySelectorAll(".k-ex-tnav-b")].map((b) => (b.getAttribute("data-state") || "-") + (b.hasAttribute("data-flag") ? "!" : ""));
  eq(st().slice(0, 3), ["blank", "-", "-"], "opened, nothing written");
  await type(0, "words");
  eq(st()[0], "done", "an answer shows at once");
  await tap("exams.tflag"); await tap("exams.tnext"); await tap("exams.tnext");
  eq(st().slice(0, 4), ["done!", "blank", "blank", "-"], "visited is not answered, a flag shows on any");
  eq([...hook("exams.tkey").children].map((n) => n.textContent), ["Answered", "Opened, blank", "Flagged"], "the key");
  await tap("exams.tend");
  const t = hook("exams.tend-dialog").textContent;
  assert(/Not answered2345678/.test(t) && /Parts left blank1\(b\)/.test(t) && /Flagged1/.test(t), "Finish lists what is left: " + t);
  eq(app.document.activeElement, hook("exams.tend-no"), "Keep going is the safe choice");
  hook("exams.tend-jump").click(); await app.settle();
  eq(app.document.querySelector(".k-ex-tnav-b[aria-current]").textContent, "2", "a number opens its question");
  const css = require("fs").readFileSync(require("path").join(__dirname, "../css/views/exams.css"), "utf8");
  assert(/:is\(\.k-ex-sit, \.k-xv-read\) \.k-ex-ms-table th \{ background: var\(--s2\); color: var\(--text\)/.test(css) && /:is\(\.k-ex-sit, \.k-xv-read\) \.k-ex-ms-table \{[^}]*--fs-14/.test(css), "the stage's tables use the theme, at 14 px");
  delete K.store.state.ui.examSits;
  K.exams.remove(a.id);
});

step("P1 · #71, #72, #73, #656, #665: marking shows the whole question; part-marked is saved", async () => {
  const a = K.exams.add({ preset: "ocr-f201", tier: "mock", title: "Marking", date: day(30) }, { quiet: true });
  K.show("exams", { id: a.id, tab: "paper", sub: "1" }); await app.settle();
  let went = null; const siv = app.window.Element.prototype.scrollIntoView;
  app.window.Element.prototype.scrollIntoView = function () { went = this; };
  await tap("exams.ms-toggle");
  assert(went && went.classList.contains("k-ex-ms-page"), "Mark scheme goes to the scheme");
  app.window.Element.prototype.scrollIntoView = siv;
  await tap("exams.timed-start"); await tap("exams.tend"); await tap("ui.confirm-yes");
  const paper = K.examPaper.build(a, 1), flat = paper.questions.flatMap((q) => q.parts.map((p) => [q, p]));
  const plain = (t) => { const n = app.document.createElement("div"); n.innerHTML = K.content.inline(t); return n.textContent.replace(/\s+/g, ""); };
  for (let i = 0; i < flat.length; i++) {
    const box = hook("exams.mark-question"), txt = box.textContent.replace(/\s+/g, "");
    String(flat[i][1].q).split(/\n\n+/).forEach((para) => assert(txt.includes(plain(para)), "part " + (i + 1) + " shows its whole question: " + para.slice(-60)));
    if (flat[i][1].table || flat[i][1].fill) assert(box.querySelector("table"), "with its table");
    if (i < flat.length - 1) await tap("exams.mark-next");
  }
  assert(hook("exams.mark-gap"), "the last part leads to one not marked yet, not to logging");
  await tap("exams.mark-gap");
  await tap("exams.mzero");
  const main = hook("exams.mark-later");
  assert(/Save and mark the rest later/.test(main.textContent) && main.classList.contains("k-btn--primary") && !hook("exams.tally-log").classList.contains("k-btn--primary"), "the main button keeps the marks");
  const n = K.tracker.all().length;
  await tap("exams.mark-later");
  eq([K.tracker.all().length, K.examPaperView.sitting(a.id, 1).marked], [n, 1], "nothing logged, the mark kept");
  /* every part marked: Finish and log leads */
  const s = K.store.state.ui.examSits[a.id + "|1"];
  flat.forEach(([q, p]) => { (s.marking.ticks[q.n] = s.marking.ticks[q.n] || {})[q.parts.indexOf(p)] = { _zero: true }; });
  K.show("exams", { id: a.id, tab: "paper", sub: "1" }); await app.settle();
  assert(/Finish and log/.test(hook("exams.tally-log").textContent) && hook("exams.tally-log").classList.contains("k-btn--primary"), "all marked: Finish and log");
  delete K.store.state.ui.examSits;
  K.exams.remove(a.id);
});

step("P1 · #664: a paper from your scope adds up to the board's total exactly", async () => {
  for (const pre of ["edexcel-9ma0-1", "edexcel-9ma0-2", "edexcel-9ma0-3", "aqa-7517-1", "aqa-7517-2"]) {
    const a = K.exams.add({ preset: pre, tier: "mock", title: pre, date: day(25) }, { quiet: true });
    const want = K.examPaper.blueprint(a).marks;
    for (let n = 1; n <= 12; n++) {
      const p = K.examPaper.build(a, n), got = p.questions.reduce((t, q) => t + q.parts.reduce((u, x) => u + x.marks, 0), 0);
      eq([got, p.marks], [want, want], pre + " paper " + n);
      if (n === 3) eq(JSON.stringify(K.examPaper.build(a, n)), JSON.stringify(p), "and it is the same paper each time");
    }
    K.exams.remove(a.id);
  }
});

step("P1 · #70: Review shows a paper being sat or waiting to be marked", async () => {
  const a = K.exams.add({ preset: "ocr-f201", tier: "mock", title: "Waiting", date: day(30) }, { quiet: true });
  K.show("exams", { id: a.id, tab: "paper", sub: "1" }); await app.settle();
  await tap("exams.timed-start");
  K.show("exams", { id: a.id, tab: "review" }); await app.settle();
  assert(/In progress, 1 h \d+ left|In progress, \d/.test(hook("exams.review-open").textContent) && /Resume/.test(hook("exams.review-open-go").textContent), "in progress: " + hook("exams.review-open").textContent);
  await tap("exams.review-open-go"); await tap("exams.tend"); await tap("ui.confirm-yes");
  K.show("exams", { id: a.id, tab: "review" }); await app.settle();
  assert(/Waiting to be marked, 0 of \d+ parts/.test(hook("exams.review-open").textContent), "waiting: " + hook("exams.review-open").textContent);
  await tap("exams.review-open-go");
  assert(hook("exams.marking"), "it opens the marking");
  delete K.store.state.ui.examSits;
  K.exams.remove(a.id);
});

step("H · §9.2: a school mock borrows a guide, never a predicted paper", async () => {
  const a = K.exams.add({ preset: "aqa-7517-ppe", tier: "mock", title: "PPE", date: day(25) }, { quiet: true });
  assert(K.examDeep.paperOf(a) && K.examDeep.paperOf(a, true) === null, "the guide borrows; the engine does not");
  const ix = K.examDeep.index(a);
  /* with Paper 1's partial Companion (smoke184) it reads both papers' units, and only the scope's */
  assert(ix && ix.archetypes > 10 && ix.units.every((u) => /^4\.(1|2|3|6|7|8|10)(\.|$)/.test(u.unit)), "only the scope's units");
  eq(K.examPaper.build(a, 2).kind, "practice", "paper 2 is a practice paper over the whole scope");
  K.exams.remove(a.id);
});

step("J · Exam essentials: the guide's first section for each December mock", async () => {
  const X = app.window.KOS_EXAMS;
  eq(X.essentialsFor("ocr-f201", "OCR").glance[0], ["Time", "1 h 30 min"], "F201 is 1 h 30 (the specification)");
  eq(X.essentialsFor("ocr-f201").objectives.map((o) => o.code), ["PO1", "PO2", "PO3"], "F201's three performance objectives");
  const pure = X.essentialsFor("edexcel-9ma0-pure-mock", "Edexcel");
  assert(pure.booklet.given.some((t) => /Small-angle/.test(t)) && pure.booklet.learn.some((t) => /double-angle/.test(t)), "what the booklet gives and what to learn");
  assert(X.essentialsFor("aqa-7517-2", "AQA") === X.essentials["board:AQA"], "a board paper reads its board's");
  for (const pre of ["ocr-f201", "aqa-7517-ppe", "edexcel-9ma0-pure-mock"]) {
    const a = K.exams.add({ preset: pre, tier: "mock", title: pre, date: day(25) }, { quiet: true });
    eq(K.examCompanion.guide(a).sections[0].id, "essentials", pre + ": essentials first");
    /* the rework (46b): Exam essentials is Revise's first chapter */
    K.show("exams", { id: a.id, tab: "revise", sub: "essentials" }); await app.settle();
    assert(app.document.querySelector("[data-ui~='exams.chapter'][data-chapter='essentials'] .k-xr-tile"), pre + ": drawn");
    eq(K.examSession.chapters(a)[0].id, "essentials", pre + ": Revise's first chapter");
    K.exams.remove(a.id);
  }
});

step("I · no errors, no request", async () => {
  eq(app.errors, [], "no error");
  assert(!app.fetches.length, "no request");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 4).join("\n       ")); }
  }
  console.log(failed ? "smoke183: " + failed + " failed" : "smoke183: all " + steps.length + " passed");
  process.exit(failed ? 1 : 0);
})();

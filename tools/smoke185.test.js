/* Kurenai OS — smoke185.test.js
   Exams & Papers, reworked around one exam (docs/exams-rework-plan.md
   §4–§8, design turns 45–47): the pages.

     A · All exams (45a): the next exam's hero with today's session, every
         exam as a row with ONE state word; the hub's tab row is Exams ·
         Timetable · Results · Library · Load; old addresses redirect
         (guide → Revise, readiness → Today).
     B · An exam (45b): eight sections in the sidebar, each with a mark;
         Today (45c) is computed, never stored — a render writes nothing;
         the strip names the action that fills an empty cell, never "Not
         enough evidence".
     C · Topics (45d): one row per topic, weakest first; a confidence chip
         cycles Red · Amber · Green through KOS.rag; a two-paper scope
         shows its paper.
     D · Plan (45f): the days to the exam with sessions placed; nothing is
         written until Send, which writes only this exam's personal Pacing
         rows (invariant 126).
     E · Revise (46a–46e, 46g): chapters in order, a chapter marked read
         per device, the cheat sheet and the night before; the card drill
         is the flashcard run with a clock.
     F · Questions (46f): three sets; ONE question at a time through
         KOS.quiz.mountExam.
     G · Papers and Review (47a, 47e–47h): a paper sat and marked logs ONE
         attempt; Review shows the score and the estimated grade from the
         IT unit boundaries; a reply that does not fit stores nothing; one
         that fits is stored and its actions become targets; a target
         measured by minutes a mark closes after two attempts meet it.
     N–R · the November 2026 audit's fixes, each named by its issue number.
     H · no errors, no request.

   Run: node tools/smoke185.test.js */
"use strict";
const { boot } = require("./lib/app-harness");
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }
let app, K, D, F, C;
const day = (n) => K.srs.addDays(K.srs.todayISO(), n);
const q = (s) => D.querySelector(s);
const qa = (s) => Array.from(D.querySelectorAll(s));
const text = (s) => (q(s) || {}).textContent || "";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function tap(hook, soft, within) { const b = q((within ? within + " " : "") + "[data-ui~='" + hook + "']"); if (!b && soft) return; assert(b, hook + " is on the page"); b.click(); await app.settle(); }
function snap() { return JSON.stringify(Object.assign({}, K.store.state, { ui: null })); }

step("boot", async () => {
  app = await boot(); K = app.KOS; D = app.document; await app.settle();
  F = K.exams.add({ preset: "ocr-f201", tier: "mock", title: "F201 mock", date: day(27), time: "09:00" }, { quiet: true });
  C = K.exams.add({ preset: "aqa-7517-ppe", tier: "mock", title: "CS PPE", date: day(28), time: "09:00" }, { quiet: true });
});

step("A · All exams: the hero, the rows, the tabs, the redirects", async () => {
  K.show("exams"); await app.settle();
  assert(q("[data-ui~='exams.all']"), "All exams draws");
  const tabs = qa("[data-ui~='exams.tabs'] [role='tab']").map((b) => b.getAttribute("aria-label") || b.textContent.replace(/\d+$/, "").trim());
  eq(tabs.map((t) => t.replace(/\s*\d+$/, "")), ["Exams", "Timetable", "Results", "Practice", "Load"], "one tab row");
  assert(q("[data-ui~='exams.next'] [data-ui~='exams.hero-steps']"), "the next exam carries today's session");
  const rows = qa("[data-ui~='exams.row']");
  assert(rows.length >= 2, "every exam is a row");
  rows.forEach((r) => { const st = r.querySelector("[data-ui~='exams.state']"); assert(st && /On track|Behind|Started|Not started|Needs a scope/.test(st.textContent), "one state word: " + (st && st.textContent)); });
  assert(!/Not enough evidence/.test(text("#main")), "no 'Not enough evidence' anywhere");
  K.show("exams", { tab: "guide", sub: F.id }); await app.settle();
  assert(q("[data-ui~='exams.revise']"), "the old Companion address opens Revise (D3)");
  K.show("exams", { id: F.id, tab: "readiness" }); await app.settle();
  assert(q("[data-ui~='exams.s-today']"), "an exam's old Readiness opens Today");
  for (const t of ["timetable", "results", "library", "load"]) { K.show("exams", t); await app.settle(); assert(q("[data-ui~='exams.tabs']"), t + " keeps the tab row"); }
});

step("B · An exam: eight sections with marks; Today computed and read-only", async () => {
  const before = snap();
  K.show("exams", { id: F.id }); await app.settle();
  eq(qa("[data-ui~='exams.sections'] [data-ui~='exams.section']").map((b) => b.getAttribute("data-section")),
    ["today", "plan", "topics", "revise", "questions", "papers", "review", "day"], "the eight sections");
  assert(q("[data-ui~='exams.s-today']"), "an exam with a scope opens on Today");
  eq(qa("[data-ui~='exams.cell']").length, 4, "Coverage · Recall · Practice · Calibration");
  assert(/Do a timed paper to see this/.test(text("[data-ui~='exams.strip']")), "an empty cell names its action");
  const td = K.examSession.today(F);
  assert(td.steps.length >= 1 && td.steps.length <= 5, "three to five steps at most: " + td.steps.length);
  assert(td.steps.some((s) => s.kind === "topic"), "the weakest topic's next step");
  eq(snap(), before, "drawing Today writes nothing");
  /* a paper day places a paper (the exam's own weekday) */
  const pd = K.examSession.nextPaperDay(F, K.srs.todayISO());
  assert(pd && new Date(pd + "T00:00:00").getDay() === new Date(F.date + "T00:00:00").getDay(), "paper days fall on the exam's weekday");
});

step("C · Topics: rows weakest first; confidence cycles; two papers named", async () => {
  K.show("exams", { id: C.id, tab: "topics" }); await app.settle();
  const rows = qa("[data-ui~='exams.topic']");
  assert(rows.length === K.examSession.topics(C).length && rows.length >= 10, "one row per topic: " + rows.length);
  assert(q("[data-ui~='exams.plc'][data-multi]"), "the PPE's paper column shows");
  eq(K.examSession.papersOf(C).map(K.examSession.paperShort), ["P1", "P2"], "both papers");
  const t0 = K.examSession.topics(C)[3];
  const chip = q("[data-key='" + t0.key + "'] [data-ui~='exams.rag']");
  chip.click(); await app.settle();
  eq(K.rag.effective(t0.sid, t0.ref).band, "r", "a first tap is Red");
  q("[data-key='" + t0.key + "'] [data-ui~='exams.rag']").click(); await app.settle();
  eq(K.rag.effective(t0.sid, t0.ref).band, "a", "then Amber");
  eq(K.examSession.weakest(K.examSession.topics(C))[0].key, t0.key, "the only rated-down topic sorts first");
  q("[data-key='" + t0.key + "']").click(); await app.settle();
  assert(q("[data-ui~='exams.topic-open'] [data-ui~='exams.topic-read']"), "a row opens to Read the chapter");
  K.rag.setManual(t0.sid, t0.ref, null);
});

step("D · Plan: computed until Send; Send writes only this exam's rows", async () => {
  const sch = K.examSession.schedule(F, { hours: 4 });
  assert(sch.sessions > 4 && sch.days[sch.days.length - 1].exam, "sessions placed, the exam last: " + sch.sessions);
  assert(sch.days.some((d) => d.items.some((i) => i.kind === "paper")), "a paper day");
  assert(sch.days[sch.days.length - 2].items[0].kind === "night", "the night before, the day before");
  const rowsBefore = K.pacing.entries().length;
  K.show("exams", { id: F.id, tab: "plan" }); await app.settle();
  eq(K.pacing.entries().length, rowsBefore, "drawing the plan writes no Pacing row");
  const r = K.examSession.sendSchedule(F, sch);
  const mine = K.pacing.entries().filter((e) => e.tag === "exam:" + F.id);
  assert(r.added + r.skipped === sch.sessions && mine.length === r.added, "Send writes a row a session (or names the ones outside Pacing): " + JSON.stringify(r));
  assert(mine.every((e) => e.source === "personal"), "personal rows only");
  mine.forEach((e) => K.pacing.removeEntry(e.id));
});

step("E · Revise: chapters, read per device, the drill", async () => {
  const chs = K.examSession.chapters(F);
  eq(chs[0].kind, "essentials", "Exam essentials first");
  eq(chs.slice(-3).map((c) => c.kind), ["lose", "cheat", "night"], "yours last");
  K.show("exams", { id: F.id, tab: "revise", sub: chs[1].id }); await app.settle();
  assert(q("[data-ui~='exams.sections'][data-folded]"), "Revise folds the sidebar");
  assert(q("[data-ui~='exams.chapter'] .k-callout"), "key notes come through the notes renderer");
  assert(qa("[data-ui~='exams.toc'] [data-ui~='exams.toc-link']").length >= 3, "On this page");
  q("[data-ui~='exams.chapter-read']").click(); await app.settle();
  assert(K.examSession.isRead(F.id, chs[1].id), "Mark as read");
  assert(K.store.state.ui.examRead[F.id + "|" + chs[1].id], "kept per device (state.ui)");
  K.show("exams", { id: F.id, tab: "revise", sub: "cheat" }); await app.settle();
  /* P1 · #77, #657: every topic, whole sentences, no raw marks */
  const tops = K.examSession.topics(F).length, none = (text("[data-ui~='exams.cheat-none']").match(/\d+\.\d+ /g) || []).length;
  eq(qa("[data-ui~='exams.cheat'] section").length + none, tops, "every topic is on the sheet, or named as having nothing yet");
  assert(qa("[data-ui~='exams.cheat'] section").length > 9, "not only the first nine");
  qa("[data-ui~='exams.cheat'] li").forEach((li) => {
    const t = li.textContent.trim();
    assert(t.length > 12 && !/\*\*/.test(t), "no empty item and no raw asterisks: " + t.slice(0, 60));
    assert(!/(^| )\d+\.$|:$/.test(t), "never ends on a bare number or a colon: " + t.slice(-40));
  });
  assert(!/one page/i.test(text("[data-ui~='exams.chapter']")), "it does not say it is one page");
  K.show("exams", { id: F.id, tab: "revise", sub: "night" }); await app.settle();
  assert(qa("[data-ui~='exams.night'] input[type=checkbox]").length >= 4, "the night-before checklist");
  K.show("exams", { id: F.id, tab: "revise", sub: "drill" }); await app.settle();
  assert(q("[data-ui~='exams.drill'] [data-ui~='fc.wrap'], [data-ui~='exams.drill']") && q("[data-ui~='exams.drill-clock']"), "the drill is the card run with a clock");
  assert(!qa("[data-ui~='exams.drill'] button").some((b) => /Restart/.test(b.textContent)), "no Restart: it would rate the same cards twice (213)");
  K.show("exams", { id: F.id }); await app.settle();
});

step("F · Questions: three sets, one question at a time", async () => {
  eq(K.examSession.sets(F).map((s) => s.id), ["weak", "six", "wrong"], "the three sets");
  K.show("exams", { id: F.id, tab: "questions", sub: "six" }); await app.settle();
  eq(qa("[data-ui~='exams.q-card']").length, 1, "one question on the page");
  assert(q("[data-ui~='exams.q-engine'] [data-ui~='pad.answer']") || q("[data-ui~='exams.q-engine'] textarea"), "with room to answer (the study engine)");
  assert(K.examSession.sets(F)[1].items.every((x) => x.marks >= 6), "six-markers are 6+");
});

step("G · Papers, the attempt, Review, feedback and targets", async () => {
  K.show("exams", { id: F.id, tab: "papers" }); await app.settle();
  assert(qa("[data-ui~='exams.paper-row']").length >= 2, "board style and from your scope");
  K.show("exams", { id: F.id, tab: "paper", sub: "1" }); await app.settle();
  q("[data-ui~='exams.timed-start']").click(); await app.settle();
  assert(qa("[data-ui~='exams.tpad']").length >= 1, "a pad under every part");
  assert(q("[data-ui~='exams.timed'].k-ex-sit") && q("[data-ui~='exams.tcomeback']"), "full screen, with Come back on the navigator (47b)");
  q("[data-ui~='exams.tend']").click(); await app.settle();
  q("[data-ui~='ui.confirm-yes']").click(); await app.settle();
  assert(q("[data-ui~='exams.marking'] [data-ui~='exams.mark-answer']") && q("[data-ui~='exams.marking'] [data-ui~='exams.tally']"), "your answer beside the scheme (47d)");
  qa("[data-ui~='exams.mchip']").forEach((c, i) => { if (i % 2 === 0 && !c.disabled) c.click(); });
  const n0 = K.tracker.all().length;
  q("[data-ui~='exams.tally-log']").click(); await app.settle();
  const confirmPartial = q("[data-ui~='ui.confirm-yes']");
  if (confirmPartial) { confirmPartial.click(); await app.settle(); }
  await app.settle(); await app.settle();
  eq(K.tracker.all().length, n0 + 1, "ONE attempt logged (invariant 124)");
  eq(K.examSession.papers(F).sat, 1, "paper 1 counts as sat");
  /* the estimated grade from the IT unit boundaries */
  const g = K.examReview.grade(F, 41, 60);
  eq([g.grade, g.next.grade, g.next.need], ["Merit", "Distinction", 7], "41 of 60 is Merit, 7 to Distinction");
  K.show("exams", { id: F.id, tab: "review" }); await app.settle(); await new Promise((r) => setTimeout(r, 200)); await app.settle();
  /* P1 · #71: part-marked, so the score is of what is marked and there is no grade yet */
  let e1 = K.exams.attemptsFor(F).slice(-1)[0];
  const seen = e1.questions.filter((x) => x.got != null);
  assert(seen.length < e1.questions.length, "this attempt is part-marked");
  assert(q("[data-ui~='exams.review-partial']") && !q("[data-ui~='exams.review-grade']"), "part-marked: no grade");
  assert(text("[data-ui~='exams.review-score']").includes("of the " + seen.reduce((t, x) => t + x.max, 0) + " marks marked so far"), "out of the marks marked");
  /* #71: until then it is no result anywhere: no percentage, no average, no "is this the result?" */
  assert(K.tracker.pct(e1) === null && K.tracker.partial(e1), "a part-marked paper has no percentage");
  assert(/^\d+\/\d+ so far$/.test(K.tracker.scoreText(e1)), "it says so far: " + K.tracker.scoreText(e1));
  assert(!K.report.compute || K.exams.loggedFor(Object.assign({}, F, { date: "2026-01-01", result: null })) !== e1, "it is not offered as the result");
  /* every part marked: the grade */
  K.tracker.update(e1.id, { marks: 41, questions: e1.questions.map((x, i, l) => { const left = 41 - l.slice(0, i).reduce((t, y) => t + y.max, 0); return Object.assign({}, x, { got: Math.max(0, Math.min(x.max, left)) }); }) });
  K.show("exams", { id: F.id, tab: "review" }); await app.settle(); await new Promise((r) => setTimeout(r, 200)); await app.settle();
  assert(q("[data-ui~='exams.review-score']") && q("[data-ui~='exams.review-grade']") && !q("[data-ui~='exams.review-partial']"), "the score and the estimated grade");
  /* P1 · #74: each column adds up to the marks lost */
  e1 = K.exams.attemptsFor(F).slice(-1)[0];
  const L = K.examReview.losses(F, e1);
  eq(L.lost, 19, "60 less 41");
  K.examReview.lossCols(F, e1, L).forEach((c) => { if (c.rows.length) eq(c.rows.reduce((t, x) => t + x[1], 0), L.lost, c.title + " adds up to the marks lost"); });
  const paper1 = K.examPaper.build(F, 1), last = e1.questions[e1.questions.length - 1], lastQ = paper1.questions[paper1.questions.length - 1];
  const it = L.items.filter((x) => x.q === last.q)[0];
  assert(it && lastQ.parts[lastQ.parts.length - 1].q.toLowerCase().includes(it.command.toLowerCase().split(" ")[0]), "the command word is the part's own: " + (it && it.command));
  assert(/estimate|straight line/i.test(text("[data-ui~='exams.review-grade']")), "labelled as an estimate");
  /* a reply that does not fit stores nothing */
  q("[data-ui~='exams.add-feedback']").click(); await app.settle();
  const ta = q("[data-ui~='exams.feedback-paste']");
  ta.value = "Great work! No JSON here."; ta.dispatchEvent(new app.window.Event("input")); await app.settle();
  assert(q("[data-ui~='exams.feedback-bad']") && q("[data-ui~='exams.feedback-store']").disabled, "a reply that does not fit is named and cannot be stored");
  ta.value = 'Review.\n```json\n{"kos":"exam-feedback/1","model":"Claude Opus","summary":"Apply it to the organisation.","remark":[],"findings":[{"parts":["6"],"error_type":"technique","what":"No weighed conclusion","lost":3}],"actions":[{"text":"Write a weighed conclusion on every 9-marker","kind":"technique"},{"text":"≤ 1.5 min a mark on 2-markers","kind":"timing"}]}\n```';
  ta.dispatchEvent(new app.window.Event("input")); await app.settle();
  qa("[data-ui~='exams.feedback-target']").forEach((b) => b.click());
  q("[data-ui~='exams.feedback-store']").click(); await app.settle(); await app.settle();
  const ts = K.examSession.targets(F.id);
  eq(ts.length, 2, "both actions became targets");
  const mpm = ts.filter((t) => t.rule.type === "mpm")[0];
  assert(mpm && mpm.rule.max === 1.5 && mpm.rule.lo === 2, "the timing target reads its rule: " + JSON.stringify(mpm && mpm.rule));
  /* two attempts meeting it close it */
  const fig = (uid) => ({ uid, parts: [{ id: "1", marks: 2, timeMs: 150000 }, { id: "2", marks: 2, timeMs: 160000 }] });
  K.examSession.noteEvidence(mpm, "u1", fig("u1"));
  eq(K.examSession.targets(F.id).filter((t) => t.id === mpm.id)[0].state, "open", "met once: still open");
  K.examSession.noteEvidence(K.examSession.targets(F.id).filter((t) => t.id === mpm.id)[0], "u2", fig("u2"));
  eq(K.examSession.targets(F.id).filter((t) => t.id === mpm.id)[0].state, "met", "met twice: closed by evidence");
  K.show("exams", { id: F.id, tab: "today" }); await app.settle();
  assert(K.examSession.today(F).steps.some((s) => s.kind === "target"), "an open target rides Today");
  K.show("exams", { id: F.id, tab: "review", sub: "targets" }); await app.settle();
  eq(qa("[data-ui~='exams.target']").length, 2, "Targets lists both");
});

step("P1 · #75, #76, #101: the feedback is a page to read, with Accept and Make a target", async () => {
  K.show("exams", { id: F.id, tab: "review" }); await app.settle(); await wait(200);
  assert(q("[data-ui~='exams.get-feedback']") && q("[data-ui~='exams.add-feedback']"), "Get and Add feedback");
  const e1 = K.exams.attemptsFor(F).slice(-1)[0], sum = (n) => e1.questions.filter((x) => parseInt(x.q, 10) === n).reduce((t, x) => t + x.got, 0);
  const qs = e1.questions.map((x) => parseInt(x.q, 10)), last = Math.max(...qs), was = sum(last);
  await tap("exams.add-feedback");
  const ta = q("[data-ui~='exams.feedback-paste']");
  ta.value = "```json\n" + JSON.stringify({ kos: "exam-feedback/1", model: "Claude Opus", summary: "Read the second one.", remark: [{ part: String(last), was, should: was + 1, why: "The scheme allows it" }],
    findings: [{ parts: [String(last)], error_type: "technique", what: "Named but not explained", evidence: "it is big", lost: 1 }], actions: [{ text: "Say what each cleaning technique does", kind: "topic", topic: "2.2" }] }) + "\n```";
  ta.dispatchEvent(new app.window.Event("input")); await app.settle();
  assert(!q("[data-ui~='exams.feedback-bad']"), "the reply fits: " + text("[data-ui~='exams.feedback-bad']"));
  await tap("exams.feedback-store"); await wait(300);
  K.show("exams", { id: F.id, tab: "review", sub: "feedback" }); await app.settle(); await wait(200);
  const card = qa("[data-ui~='exams.feedback-item']").filter((c) => /Read the second one/.test(c.textContent))[0];
  card.querySelector("[data-ui~='exams.feedback-read']").click(); await app.settle(); await wait(200);
  assert(/Read the second one/.test(text("[data-ui~='exams.reader-verdict']")), "the verdict first");
  const box = q("[data-ui~='exams.reader-question']"), paper1 = K.examPaper.build(F, 1);
  const plain = (t) => { const n = D.createElement("div"); n.innerHTML = K.content.inline(t); return n.textContent.replace(/\s+/g, ""); };
  assert(box.textContent.replace(/\s+/g, "").includes(plain(paper1.questions[last - 1].parts[0].q.split(/\n\n/)[0]).slice(0, 60)), "the question itself is shown");
  assert(/Your answer/.test(box.textContent) && /Named but not explained/.test(box.textContent) && /it is big/.test(box.textContent), "your answer, the finding and its evidence");
  /* the last question's parts as they were sat, with their own tables */
  const want = paper1.questions[last - 1].parts.filter((p) => p.table || p.fill).length;
  assert(box.querySelectorAll("table").length >= want, "with each part's table");
  const n0 = K.examSession.targets(F.id).length;
  await tap("exams.reader-target"); await wait(200);
  const at = D.activeElement;
  assert(at && at !== D.body && at.closest("[data-ui~='exams.reader-finding']"), "the keyboard stays on what it acted on: " + (at && at.outerHTML.slice(0, 80)));
  eq(K.examSession.targets(F.id).length, n0 + 1, "Make a target from the finding");
  /* a mark is taken only when you accept it */
  eq(K.exams.attemptsFor(F).slice(-1)[0].marks, 41, "nothing changes on its own");
  const xp = JSON.stringify(K.store.state.sessions || []);
  K.tracker.update(K.exams.attemptsFor(F).slice(-1)[0].id, { notes: "Rest breaks: 5 · Partially marked (3 of 4 parts · 2 of 3 marked marks; 1 unmarked)" });
  await tap("exams.reader-accept"); await wait(100);
  const ins = qa("[data-ui~='exams.reader-part']");
  if (ins.length) {
    const free = ins.filter((x) => +x.value < +x.max)[0]; free.value = String(+free.value + 1); free.dispatchEvent(new app.window.Event("input"));
    await tap("exams.reader-save");
  }
  await wait(200);
  eq(K.exams.attemptsFor(F).slice(-1)[0].marks, 42, "the accepted mark is in the attempt");
  eq(JSON.stringify(K.store.state.sessions || []), xp, "and nothing was paid");
  eq(K.exams.attemptsFor(F).slice(-1)[0].notes, "Rest breaks: 5", "marked whole, it is no longer noted as part-marked");
  /* the action's topic goes with the target */
  await tap("exams.reader-target", false, "[data-ui~='exams.reader-actions']");
  const t = K.examSession.targets(F.id).filter((x) => /cleaning technique/.test(x.text))[0];
  assert(t && t.refs.length === 1 && /2\.2/.test(t.refs[0]), "the target keeps its topic: " + JSON.stringify(t && t.refs));
  K.show("exams", { id: F.id, tab: "review", sub: "targets" }); await app.settle();
  const go = qa("[data-ui~='exams.target']").filter((x) => /cleaning technique/.test(x.textContent))[0].querySelector("[data-ui~='exams.target-practise']");
  assert(go && /^Practise \d questions? on 2\.2$/.test(go.textContent), "Practise n questions on 2.2: " + (go && go.textContent));
  go.click(); await app.settle();
  assert(q("[data-ui~='exams.q-card']"), "it opens those questions");
});

step("P1 · #73, #75: the reader shows a part's table; a mark that agrees is not a questioned one", async () => {
  const e1 = K.exams.attemptsFor(F).slice(-1)[0], paper1 = K.examPaper.build(F, 1);
  const pq = paper1.questions.filter((x) => x.parts.some((p) => p.table))[0], part = pq.parts.filter((p) => p.table)[0], name = pq.n + part.label;
  const got = e1.questions.filter((x) => x.q === name)[0].got;
  K.store.state.exams.feedback = K.store.state.exams.feedback || {};
  K.store.state.exams.feedback.tbl = { id: "tbl", aid: F.id, attempt: e1.uid, at: Date.now() + 1, date: day(0), model: "Gemini", summary: "One part.", findings: [], actions: [], remark: [{ part: name, was: got, should: got, why: "Right" }] };
  K.show("exams", { id: F.id, tab: "review", sub: "f:tbl" }); await app.settle(); await wait(200);
  const box = q("[data-ui~='exams.reader-question']");
  eq(box.querySelectorAll("table").length, 1, "the table the part speaks of");
  eq(box.querySelector("thead").textContent, part.table.head.join(""), "its own");
  assert(/no marks questioned/.test(text("[data-ui~='exams.reader-verdict']")) && /Agrees with you/.test(box.textContent) && !/Accepted/.test(box.textContent), "it says it agrees");
  delete K.store.state.exams.feedback.tbl;
});

step("P1 · #71: beside an earlier attempt, full marks say so and a part-marked one is not compared", async () => {
  const p2 = K.examPaper.build(F, 2), t = {};
  p2.questions.forEach((x) => { t[x.n] = {}; x.parts.forEach((y, j) => { t[x.n][j] = {}; y.chips.forEach((c) => { t[x.n][j][c.id] = true; }); }); });
  const f = K.examPaper.toAttempt(p2, t, { timed: true }); f.marks = 60; f.questions.forEach((x) => { x.got = x.max; });
  const e = K.tracker.add(f);
  K.show("exams", { id: F.id, tab: "review", sub: "a:" + e.uid }); await app.settle();
  assert(/\+18 on Practice paper 1/.test(text("[data-ui~='exams.review-score']")), "against the one before: " + text("[data-ui~='exams.review-score']"));
  eq((text("[data-ui~='exams.review-lost']").match(/No marks lost/g) || []).length, 3, "nothing lost, said in each column");
  K.tracker.update(e.id, { marks: f.questions[0].max, questions: f.questions.map((x, i) => Object.assign({}, x, { got: i ? null : x.max })) });
  K.show("exams", { id: F.id, tab: "review", sub: "a:" + e.uid }); await app.settle();
  assert(!/ on Practice paper 1/.test(text("[data-ui~='exams.review-score']")) && q("[data-ui~='exams.review-partial']"), "part-marked: no comparison");
  K.tracker.remove(e.id);
});

step("P1 · #77, #78: a printed chapter is black on white in every theme, without its column of buttons", () => {
  const css = require("fs").readFileSync(require("path").join(__dirname, "..", "css/views/exams.css"), "utf8");
  assert(/\.k-ex-print > :is\(h1, \.k-xr-chapter\)\) \{[^}]*--text: var\(--ex-paper-ink\)[^}]*--text-2: var\(--ex-paper-ink\)/.test(css), "the paper's own inks");
  K.show("exams", { id: F.id, tab: "revise", sub: "lose" });
  const real = app.window.print; let row = null; app.window.print = () => { row = q("#k-ex-print .k-xr-loserow"); };
  qa(".k-xr button").filter((b) => /Print$/.test(b.textContent.trim()))[0].click();
  app.window.print = real; app.window.dispatchEvent(new app.window.Event("afterprint"));
  eq(row && row.children.length, 4, "no empty Target column");
  assert(/\.k-xr-cheath \{ break-after: avoid; break-inside: avoid; \}/.test(css), "a heading is never split over two columns");
});

step("P1 · #78, #98, #100: one sum for the marks lost, each row with its action", async () => {
  K.show("exams", { id: F.id, tab: "revise", sub: "lose" }); await app.settle(); await wait(300);
  const lost = K.examReview.lostTotal(F), rows = qa("[data-ui~='exams.lose-row']");
  eq(+text("[data-ui~='exams.lose-total']"), lost, "the page's total is Review's");
  const mine = Array.from(q("[data-ui~='exams.lose'] .k-xr-lose").querySelectorAll("[data-ui~='exams.lose-row']"));
  eq(mine.reduce((t, r) => t + +r.dataset.n, 0), lost, "the rows add up to it");
  assert(!mine.some((r) => /untagged/i.test(r.textContent)), "no lump of untagged marks");
  assert(/Practice paper 1/.test(text("[data-ui~='exams.lose-papers']")), "the papers are named");
  rows.forEach((r) => { assert(r.querySelector(".k-xr-loseact").textContent.trim(), "an action on every row"); });
  K.show("exams", { id: F.id, tab: "questions" }); await app.settle();
  assert(/Single questions I got wrong/.test(text("[data-ui~='exams.q-sets']")), "the set says it holds single questions");
  assert(text("[data-ui~='exams.q-papers']").includes(lost + " marks lost on papers"), "the papers' marks are said beside it");
  await tap("exams.q-lose");
  assert(q("[data-ui~='exams.lose']"), "with the way to them");
  /* the rules that hid them on a tablet and a phone are gone */
  const css = require("fs").readFileSync(require("path").join(__dirname, "../css/views/exams.css"), "utf8");
  assert(!/\.k-xr-loserow > :nth-child\(5\)[^{}]*\{[^}]*display: none/.test(css), "the action shows at every width");
  assert(/\.k-xs-body\[data-section="review"\] \.k-xs-content > \.k-xs-shead \{ display: flex/.test(css), "#76: Review keeps its actions on a phone");
});

step("P1 · #657, #658: formulas are cut only between whole ones", async () => {
  const R = K.examRevise;
  eq(R.formulas("a = b \\qquad \\text{if } c \\qquad d"), ["a = b", "\\text{if } c", "d"], "one formula a line");
  eq(R.formulas("\\begin{cases} a \\qquad b \\end{cases}"), ["\\begin{cases} a \\qquad b \\end{cases}"], "never inside an environment");
  const css = require("fs").readFileSync(require("path").join(__dirname, "../css/views/exams.css"), "utf8");
  assert(/\.k-xr-chapter \.katex-display \.katex > \[aria-hidden\] \{ white-space: normal/.test(css), "a long formula goes on to a second line in a chapter");
  assert(/\.k-xr-chapter \.katex-display\[data-more\] \{ mask-image/.test(css), "one that cannot be broken shows there is more");
  const l = R.cheatLine({ h: "**Laws**", body: ["$$a^m \\times a^n = a^{m+n} \\qquad (a^m)^n = a^{mn}$$", "Learn **both ways**. " + "A long sentence that will not fit on the line at all. ".repeat(6)] }, 80);
  assert(l.h === "Laws" && l.text.indexOf("$a^m \\times a^n = a^{m+n}$ · $(a^m)^n = a^{mn}$") === 0, "whole formulas: " + l.text);
  eq((l.text.match(/\$/g) || []).length % 2, 0, "no formula is cut");
  assert(/\.$/.test(l.text), "ends at the end of a sentence");
  assert(R.cheatLine({ h: "Steps", body: ["1. One", "2. " + "x".repeat(300)] }, 80) === null, "steps stand together or not at all");
  assert(R.cheatLine({ h: "Nothing", body: ["", "  "] }, 80) === null, "an empty item is dropped");
});

step("I · Scope from a list (45e): every line matched, chosen or kept; nothing dropped", async () => {
  const r = K.examSession.matchList("Y1:\nLogic gates and Boolean algebra\nOOP\nStacks\nRecursion\nGraphs\nSorting and searching\nDatabases\nPractise past paper questions", "compsci");
  eq(r.skipped, ["Y1:"], "a year heading is skipped and listed");
  const by = {}; r.rows.forEach((x) => { by[x.line] = x; });
  eq(by["Logic gates and Boolean algebra"].matches.map((m) => m.ref), ["4.6.4", "4.6.5"], "a line joined by 'and' matches both");
  eq(by["OOP"].matches.map((m) => m.ref), ["4.1.2.3"], "an abbreviation is spelled out");
  eq(by["Stacks"].matches.map((m) => m.ref), ["4.2.3"], "a title that IS the line wins");
  eq(by["Recursion"].matches.map((m) => m.ref), ["4.1.1.16"], "recursion → recursive techniques");
  eq(by["Practise past paper questions"].state, "none", "no match stays visible");
  const x = K.exams.add({ tier: "mock", subject: "compsci", title: "Pasted", date: day(30) }, { quiet: true });
  K.show("exams", { id: x.id }); await app.settle();
  q("[data-ui~='exams.scope-paste']").click(); await app.settle();
  const ta = q("[data-ui~='exams.scope-paste-box']");
  ta.value = "OOP\nStacks\nDatabases\nRevise the lot";
  q("[data-ui~='exams.scope-read']").click(); await app.settle();
  assert(/Confirm 3 topics/.test(q("[data-ui~='exams.scope-confirm']").textContent), "Confirm counts what is saved");
  q("[data-ui~='exams.scope-confirm']").click(); await app.settle();
  const a = K.exams.get(x.id);
  eq(a.scope.include, ["compsci:4.1.2.3", "compsci:4.2.3", "compsci:4.10"], "the scope as matched");
  assert(/Revise the lot/.test(a.notes), "the unmatched line is kept in the notes, not dropped");
  K.exams.remove(x.id);
});

step("J · typical grade boundaries and objectives for CS and Maths (as for IT)", async () => {
  const tb = (pre) => K.exams.typicalBounds(K.exams.add({ preset: pre, tier: "mock", title: pre, date: day(40) }, { quiet: true }));
  const ppe = tb("aqa-7517-ppe"), pure = tb("edexcel-9ma0-pure-mock"), it = tb("ocr-f201"), p2 = tb("aqa-7517-2");
  eq(ppe.series.map((x) => x.series), ["2026-06", "2025-06", "2024-06"], "the last three series");
  eq(p2.series[0].marks, { "A*": 81, A: 63, B: 53, C: 43, D: 33, E: 23 }, "AQA's June 2026 notional Paper 2 boundaries");
  assert(ppe.kind === "paper" && /Paper 1 and Paper 2/.test(ppe.from), "a mock over both papers averages both");
  eq(pure.series[0].marks.A, Math.round(210 / 300 * 100), "Pearson's June 2026 A (210 of 300) as a percentage of the paper");
  assert(pure.kind === "subject" && /no grade is printed per paper/.test(pure.from), "Edexcel's per-paper grade is read from the subject's percentages");
  eq(it.grades.map((g) => [g.grade, g.marks]), [["Distinction", 48], ["Merit", 36], ["Pass", 24]], "IT's unit boundaries");
  const typical = ppe.grades.filter((g) => g.grade === "A")[0].marks;
  const g = K.exams.typicalGrade(ppe, typical);
  eq(g.grade, "A", "the typical A mark is an A");
  const pa = K.exams.all().filter((x) => x.preset === "aqa-7517-ppe" && x.title === "aqa-7517-ppe")[0];
  const est = K.examReview.grade(pa, typical - 1, 100);
  assert(est.grade === "B" && est.next.grade === "A" && est.next.need === 1 && /mean of June 2026, June 2025, June 2024/.test(est.from), "Review's estimate for a CS mock: " + JSON.stringify(est));
  for (const pre of ["aqa-7517-ppe", "edexcel-9ma0-pure-mock"]) {
    const x = app.window.KOS_EXAMS.essentialsFor(pre);
    eq(x.objectives.map((o) => o.code), ["AO1", "AO2", "AO3"], pre + ": AO1–AO3");
    assert(x.objectives.every((o) => o.weight) && x.structure.length && x.notExaminable.length, pre + ": weights, how the marks go, what is not examinable");
    const a = K.exams.all().filter((y) => y.title === pre)[0];
    K.show("exams", { id: a.id, tab: "revise", sub: "essentials" }); await app.settle();
    assert(q("[data-ui~='exams.bounds']") && /Typical/.test(text("[data-ui~='exams.bounds']")), pre + ": Grade boundaries in Exam essentials");
  }
  K.exams.all().filter((x) => /^(aqa|edexcel|ocr)-/.test(x.title)).forEach((x) => K.exams.remove(x.id));
});

step("K · Plan's Send asks, then writes", async () => {
  K.show("exams", { id: F.id, tab: "plan" }); await app.settle();
  const n0 = K.pacing.entries().filter((e) => e.tag === "exam:" + F.id).length;
  q("[data-ui~='exams.plan-send']").click(); await app.settle();
  eq(K.pacing.entries().filter((e) => e.tag === "exam:" + F.id).length, n0, "nothing before the confirm");
  q("[data-ui~='ui.confirm-yes']").click(); await app.settle();
  const mine = K.pacing.entries().filter((e) => e.tag === "exam:" + F.id);
  assert(mine.length > n0 || K.examSession.schedule(F).sessions === 0, "Send wrote this exam's rows: " + mine.length);
  mine.forEach((e) => K.pacing.removeEntry(e.id));
});

step("M · the editor: required fields marked, a paper named once, IT graded by unit", async () => {
  const it = K.exams.add({ preset: "ocr-f201", tier: "mock", title: "Grade check", date: day(30), target: "Merit" }, { quiet: true });
  eq(it.target, "Merit", "an IT unit's grade is kept");
  eq(K.exams.readiness(it).targetPct, 60, "Merit is 36 of 60 (js/data/it-grades.js)");
  const ov = K.examEditor(it, {}, () => {}); await app.settle();
  const t = q("[aria-label='Target grade']");
  eq([...t.options].map((o) => o.value), ["", "Distinction", "Merit", "Pass"], "IT's grades");
  eq(t.value, "Merit", "the saved target shows");
  eq(qa("[aria-required='true']").map((x) => x.getAttribute("data-ui")), ["exams.title", "exams.date"], "the name and date are required");
  assert(q("[data-ui~='exams.reqnote']") && qa(".k-field-req").length >= 3, "an asterisk on each, and what it means");
  const labels = [...q("[data-ui~='exams.preset']").options].map((o) => o.textContent);
  assert(!labels.some((l) => { const parts = l.split(" · "); return parts.length > 1 && parts[1].toLowerCase().indexOf(parts[0].toLowerCase()) === 0; }), "no paper named twice: " + labels.filter((l) => /Paper 1/.test(l)).join(" | "));
  ov.close();
  const cs = K.examEditor(null, { preset: "aqa-7517-2" }, () => {}); await app.settle();
  q("[data-ui~='exams.preset']").value = "aqa-7517-2"; q("[data-ui~='exams.preset']").dispatchEvent(new app.window.Event("change")); await app.settle();
  eq([...q("[aria-label='Target grade']").options].map((o) => o.value), ["", "A*", "A", "B", "C", "D", "E"], "an A level's grades");
  cs.close();
  K.exams.remove(it.id);
});

step("N · the November audit: a sat exam's result, the editor, the import (1, 2, 3, 35, 64)", async () => {
  const closeDialogs = () => qa(".k-dialog-overlay").forEach((o) => o.close && o.close());
  /* 1 and 64: opened from a sat exam, the form is that exam's result */
  const sat = K.exams.add({ tier: "mock", subject: "compsci", title: "Sat mock", date: day(-11), marks: 100, scope: { include: ["compsci:4.5"] } }, { quiet: true });
  assert(K.exams.awaiting().some((a) => a.id === sat.id), "a sat exam with no marks waits for a result");
  K.trackerLog({ assessmentId: sat.id }, () => {}); await app.settle();
  eq([q("[aria-label='Date']").value, q("[data-ui~='tracker.result']").checked, q("[data-ui~='tracker.assessment']").value], [day(-11), true, sat.id], "its own date, ticked as the result, linked");
  eq(q("[data-ui~='tracker.assessment']").closest("label").querySelector(".k-field-label").textContent, "Result of", "the label says result, not practice");
  assert(q("[data-ui~='tracker.ix-field']").closest("[hidden]"), "the past-paper index waits");
  q("[data-ui~='tracker.marks']").value = "61";
  q("[data-ui~='tracker.save']").click(); await app.settle();
  const r = K.exams.get(sat.id).result;
  assert(r && r.marks === 61 && r.max === 100 && r.at === day(-11), "Record result saves with no name asked for: " + JSON.stringify(r));
  eq(K.tracker.all().filter((e) => e.uid === r.attempt).map((e) => [e.paper, e.role, e.subject]), [["Sat mock", "result", "compsci"]], "named by its exam");
  closeDialogs();
  K.trackerLog({ assessmentId: F.id }, () => {}); await app.settle();
  assert(!q("[data-ui~='tracker.result']").checked && !q("[data-ui~='tracker.ix-field']").closest("[hidden]"), "an exam still to come logs practice as before");
  closeDialogs();
  /* 2: opening the editor and saving changes nothing */
  const ed = K.exams.add({ preset: "ocr-f201", tier: "mock", title: "Own length", date: day(20) }, { quiet: true });
  K.exams.update(ed.id, { durationMins: 113, marks: 55, calculator: "none" });
  K.examEditor(K.exams.get(ed.id), {}, () => {}); await app.settle();
  q("[data-ui~='exams.save']").click(); await app.settle();
  const e2 = K.exams.get(ed.id);
  eq([e2.durationMins, e2.marks, e2.calculator, e2.subject], [113, 55, "none", "it"], "length, marks and calculator set by hand survive Save");
  K.exams.remove(ed.id);
  /* 3: the board's date never moves a school mock */
  const mk = K.exams.add({ preset: "aqa-7517-1", tier: "mock", title: "CS P1 mock", date: day(39) }, { quiet: true });
  const rows = K.exams.importMatch(K.examStats.parseTimetable("7517/1 Computer Science P1  Mon 07 Jun 2027 am 2h30"));
  eq([rows[0].status, /CS P1 mock stays/.test(rows[0].why)], ["new", true], "a real exam beside the mock: " + JSON.stringify(rows[0]));
  K.exams.importApply(rows);
  const both = K.exams.all().filter((a) => a.preset === "aqa-7517-1");
  eq(both.map((a) => [a.tier, a.date]), [["mock", day(39)], ["real_exam", "2027-06-07"]], "the mock keeps its date");
  /* 35: a clash opens that exam's own plan */
  K.exams.add({ tier: "mock", subject: "maths", title: "Same day", date: day(39), scope: { include: ["maths:5"] } }, { quiet: true });
  K.show("exams", "load"); await app.settle();
  q("[data-ui~='exams.run-plan']").click(); await app.settle();
  assert(q("[data-ui~='exams.s-plan']") || q("[data-ui~='exams.plan-send']"), "the plan of an exam in the clash, not All exams: " + app.window.location.hash);
  K.exams.all().filter((a) => a.id !== F.id && a.id !== C.id).forEach((a) => K.exams.remove(a.id));
  K.tracker.all().slice().forEach((e) => { if (e.paper === "Sat mock") K.tracker.remove(e.id); });
});

step("O · the plan: room for papers, longer weeks, ticks, what changed (5, 6, 22, 24, 739, 740)", async () => {
  const X = K.examSession, a = K.exams.add({ preset: "ocr-f201", tier: "mock", title: "Plan check", date: day(27), time: "09:00", planHours: 8 }, { quiet: true });
  /* 22: more hours are more work, week by week */
  const at = (h) => X.schedule(K.exams.get(a.id), { hours: h });
  assert(at(4).mins > at(2).mins && at(8).mins > at(4).mins + 120 && at(15).mins > at(8).mins + 120, "4, 8 and 15 hours differ: " + [2, 4, 8, 15].map((h) => at(h).mins).join(" "));
  [2, 4, 8, 15].forEach((h) => at(h).weeks.forEach((w) => assert(w.mins <= h * 60, h + " h bounds the week: " + w.mins)));
  /* 6: papers come first, and a week too short for one says so */
  assert(at(2).paperDays >= 1, "two hours a week still sit a paper");
  assert(at(1).paperDays === 0 && at(1).paperNote, "one hour has no room for a 90-minute paper, and says it: " + at(1).paperNote);
  K.show("exams", { id: a.id, tab: "plan" }); await app.settle();
  assert(/Not in Pacing yet/.test(text("[data-ui~='exams.plan-state']")), "not sent yet");
  const send = async () => { q("[data-ui~='exams.plan-send']").click(); await app.settle(); q("[data-ui~='ui.confirm-yes']").click(); await app.settle(); };
  await send();
  const rows = () => K.pacing.entries().filter((e) => e.tag === "exam:" + a.id);
  const n = rows().length;
  assert(n > 4, "sent: " + n);
  /* 24: a plan that stands asks for nothing */
  assert(/In Pacing, up to date/.test(text("[data-ui~='exams.plan-state']")), text("[data-ui~='exams.plan-state']"));
  eq(text("[data-ui~='exams.plan-send']"), "Rebuild from today", "no Update when nothing changed");
  assert(!q("[data-ui~='exams.plan-send'].k-btn--primary"), "and it is quiet");
  const past = X.plan(K.exams.get(a.id), { now: day(1) });
  eq(past.missed, new Date(day(1) + "T00:00:00").getDay() === 1 ? 0 : rows().filter((e) => K.srs.addDays(e.wb, e.day - 1) === day(0)).length, "a session whose day went by is counted, not hidden");
  /* the evening before asks for the plan's own light work, no extra topic */
  eq(X.today(K.exams.get(a.id), day(26)).steps.filter((s) => s.kind === "topic").length, 0, "no unplanned chapter the day before the exam");
  /* 739: Today asks for the plan's session, and Pacing's tick finishes it */
  const td = X.today(K.exams.get(a.id)), first = td.steps.filter((x) => x.kind === "topic")[0];
  assert(/^Planned: /.test(first.title) && first.rows.length >= 1 && !first.done, "Today reads the sent rows: " + first.title);
  const rid = first.rows[0], rowTitle = rows().filter((e) => e.id === rid)[0].title;
  K.pacing.setDone(rid, true);
  assert(X.today(K.exams.get(a.id)).steps.filter((x) => x.topic === first.topic)[0].done, "ticked in Pacing, done on the exam page");
  /* 5: sending again keeps the tick and does not add the same session */
  X.sendSchedule(K.exams.get(a.id), X.schedule(K.exams.get(a.id))); 
  const after = rows();
  eq(after.filter((e) => e.done).map((e) => e.id), [rid], "the ticked row stays");
  eq(after.filter((e) => e.title === rowTitle && e.wb === after.filter((x) => x.id === rid)[0].wb && e.day === after.filter((x) => x.id === rid)[0].day).length, 1, "and is not sent twice");
  /* 740: moving the exam says the rows are old, here and on Today */
  K.exams.update(a.id, { date: day(41) });
  K.show("exams", { id: a.id, tab: "plan" }); await app.settle(); K.rerender(); await app.settle();
  assert(/from the old date/.test(text("[data-ui~='exams.plan-state']")), text("[data-ui~='exams.plan-state']"));
  eq(text("[data-ui~='exams.plan-send']"), "Update Pacing", "and offers the one press");
  K.show("exams", { id: a.id, tab: "today" }); await app.settle();
  assert(/from the old date/.test(text("[data-ui~='exams.today-plan-changed']")), "Today says so too");
  K.show("exams", { id: a.id, tab: "plan" }); await app.settle();
  await send();
  assert(/up to date/.test(text("[data-ui~='exams.plan-state']")) && rows().some((e) => e.title && !e.done), "moved");
  /* one topic and many hours: never the same topic twice in a day */
  const one = K.exams.add({ tier: "topic_test", subject: "compsci", title: "One topic", date: day(10), scope: { include: ["compsci:4.2.3.1"] } }, { quiet: true });
  assert(X.schedule(one, { hours: 15 }).days.every((d) => d.items.filter((i) => i.kind === "topic").length <= 1), "one topic is asked for once a day");
  K.exams.remove(one.id);
  /* a drawn page writes nothing */
  const before = snap(); K.show("exams", { id: a.id, tab: "today" }); await app.settle(); K.rerender(); await app.settle();
  eq(snap(), before, "rendering ticks no row");
  /* 739, the other way: work done here ticks its row after a click */
  const t2 = X.today(K.exams.get(a.id)).steps.filter((x) => x.kind === "topic" && !x.done)[0];
  if (t2) {
    X.markRead(a.id, "t:" + t2.topic, true);
    const qs = X.questions(K.exams.get(a.id)).filter((x) => x.topic === t2.topic);
    qs.slice(0, 5).forEach((x) => K.questions.answer(x.qk, { got: 1, max: 2 }));
    await app.settle();
    q("[data-ui~='exams.s-today']").click(); await app.settle();
    assert(t2.rows.every((id) => rows().filter((e) => e.id === id)[0].done), "finished here, ticked in Pacing");
  }
  rows().forEach((e) => K.pacing.removeEntry(e.id));
  K.exams.remove(a.id);
});

step("P · Today: five questions, the way on, the state word, the command word (7, 8, 10, 15, 95, 756)", async () => {
  const X = K.examSession, wait = () => app.settle();
  const a = K.exams.add({ tier: "topic_test", subject: "compsci", title: "Stacks test", date: day(9), scope: { include: ["compsci:4.2.3.1", "compsci:4.4.1.1"] } }, { quiet: true });
  /* 15: nothing practised is Not started, whatever the straight line says */
  eq(K.exams.readiness(a).band.band === "on" || K.exams.readiness(a).band.band === "ready", false, "never On track with nothing done");
  K.show("exams"); await app.settle();
  const row = () => qa("[data-ui~='exams.row']").filter((r) => /Stacks test/.test(r.textContent))[0];
  assert(/Not started|Behind/.test(row().querySelector("[data-ui~='exams.state']").textContent), row().textContent);
  const step0 = X.today(a).steps.filter((x) => x.kind === "topic")[0], of = step0.work.of;
  assert(new RegExp("then " + of + " question").test(step0.title), step0.title);
  eq(step0.go.section, "revise", "first the chapter");
  X.start(a, step0);
  K.show("exams", { id: a.id, tab: "revise", sub: "t:" + step0.topic }); await app.settle();
  assert(/^Today: read .* then \d+ questions?$/.test(text("[data-ui~='exams.session-bar'] b")), "the session's bar: " + text("[data-ui~='exams.session-bar']"));
  /* 8: read, so the next press is its questions */
  X.markRead(a.id, "t:" + step0.topic, true);
  const s1 = X.today(a).steps.filter((x) => x.kind === "topic")[0];
  eq([s1.go.section, s1.go.sub, s1.done], ["questions", "topic:" + step0.topic, false], "a chapter read hands on to its questions");
  K.rerender(); await app.settle();
  eq(text("[data-ui~='exams.session-next']"), "Go to the questions", "one way on");
  /* 7: one question, scored nothing, is one of five */
  const list = X.questions(a).filter((x) => x.topic === step0.topic);
  assert(list.length >= of, "its questions: " + list.length);
  K.questions.answer(list[0].qk, { got: 0, max: 3 }); await wait();
  const s2 = X.today(a).steps.filter((x) => x.kind === "topic")[0];
  eq([s2.done, s2.progress && s2.progress.n, s2.progress && s2.progress.of], [of === 1, of === 1 ? null : 1, of === 1 ? null : of], "one try is one question");
  list.slice(1, of).forEach((x) => K.questions.answer(x.qk, { got: 1, max: 3 })); await wait();
  assert(X.today(a).steps.filter((x) => x.topic === step0.topic)[0].done, "all of them is the step");
  /* 95 */
  eq(["Based on its current state, explain why the stack is empty.", "A list is used. State the value of the pointer. You must show your working.", "Using the graph, calculate the gradient.", "You must show your working."].map(X.commandOf), ["Explain", "State", "Calculate", null], "the command word");
  /* 756: a marked paper's question counts on its topic */
  const e = K.tracker.add({ kind: "paper", subject: "compsci", paper: "Class paper", date: day(-1), marks: 3, max: 4, questions: [{ q: "1", max: 4, got: 3, refs: ["compsci:4.4.1.1"] }] });
  await wait();
  const t = X.topics(K.exams.get(a.id)).filter((x) => x.leaves.indexOf("compsci:4.4.1.1") !== -1)[0];
  if (t.leaves.length && t.key !== step0.topic) eq([X.bestText(t.best), t.last], ["Best 3/4 from paper", day(-1)], "best and last from the paper");
  if (e) K.tracker.remove(e.id);
  K.exams.remove(a.id);
});

step("Q · after the exam and on the day (11, 12, 14, 25, 26, 27)", async () => {
  const sat = K.exams.add({ tier: "mock", subject: "compsci", title: "Sat mock", date: day(-11), marks: 100, scope: { include: ["compsci:4.5"] } }, { quiet: true });
  /* 26: it stays on All exams, first */
  K.show("exams"); await app.settle();
  eq(qa("[data-ui~='exams.wait-row']").map((r) => r.getAttribute("data-id")), [sat.id], "waiting for a result");
  /* 11: its page asks how it went, and has no Today, Plan or On the day */
  K.show("exams", sat.id); await app.settle();
  assert(q("[data-ui~='exams.outcome']") && q("[data-ui~='exams.enter-result']"), "it opens on How it went");
  eq(qa("[data-ui~='exams.sections'] [data-ui~='exams.section']").map((b) => b.getAttribute("data-section")), ["outcome", "topics", "revise", "questions", "papers", "review"], "what is left to do");
  K.show("exams", { id: sat.id, tab: "plan" }); await app.settle();
  assert(q("[data-ui~='exams.outcome']"), "an old address opens it too");
  /* a practice attempt logged for it can become the result, and back */
  const e = K.tracker.add({ kind: "paper", subject: "compsci", paper: "Sat mock", date: day(-11), marks: 61, max: 100, assessmentId: sat.id });
  /* All exams and Results lead to those marks, not to a second blank form */
  K.show("exams"); await app.settle();
  eq([text("[data-ui~='exams.check-result']"), !!q("[data-ui~='exams.wait-row'] [data-ui~='exams.enter-result']")], ["Is 61/100 the result?", false], "the logged marks are offered");
  K.show("exams", "results"); await app.settle();
  assert(qa("[data-ui~='exams.result-row'] button").some((b) => b.textContent === "Is 61/100 the result?"), "and on Results");
  K.show("exams", sat.id); await app.settle(); K.rerender(); await app.settle();
  q("[data-ui~='exams.use-attempt']").click(); await app.settle();
  eq([K.exams.get(sat.id).result.marks, K.tracker.all().filter((x) => x.id === e.id)[0].role], [61, "result"], "one press");
  assert(/61\/100/.test(text("[data-ui~='exams.outcome']")), "and it shows");
  /* 27: Results has it, and an IT unit already graded, before any series */
  K.show("exams", "results"); await app.settle();
  assert(qa("[data-ui~='exams.result-row']").some((r) => /Sat mock/.test(r.textContent) && /61\/100/.test(r.textContent) && /61%/.test(r.textContent)), "a mock's marks are a result: " + text("[data-ui~='exams.results']"));
  K.show("exams"); await app.settle();
  assert(!q("[data-ui~='exams.wait-row']") && q("[data-ui~='exams.past-toggle']"), "then it is under Past");
  /* 25: archiving leaves for All exams and can be undone */
  K.show("exams", sat.id); await app.settle();
  q("[data-ui~='exams.next-archive']").click(); await app.settle();
  assert(K.exams.get(sat.id).archived && q("[data-ui~='exams.all']"), "archived, and back on All exams");
  assert(/archived/.test(text("#toast")) && q("#toast button"), "with Undo");
  K.show("exams", sat.id); await app.settle();
  assert(q("[data-ui~='exams.archived-chip']"), "and its page says it is archived");
  K.tracker.remove(e.id); K.exams.remove(sat.id);
  /* sat this morning with its marks in: past, not the next exam */
  const am = K.exams.add({ tier: "mock", subject: "compsci", title: "This morning", date: day(-1), scope: { include: ["compsci:4.5"] } }, { quiet: true });
  K.exams.update(am.id, { date: day(0), time: "00:00", durationMins: 1 });
  const nowMins = new Date().getHours() * 60 + new Date().getMinutes();
  if (nowMins >= 2) {
    const ae = K.tracker.add({ kind: "exam", subject: "compsci", paper: "This morning", date: day(0), marks: 40, max: 60, assessmentId: am.id, role: "result" });
    K.show("exams"); await app.settle();
    assert(!/This morning/.test(text("[data-ui~='exams.next']")) && /This morning/.test(text("[data-ui~='exams.past']")), "a marked exam is never the next one");
    K.tracker.remove(ae.id);
  }
  K.exams.remove(am.id);
  /* 12: the day itself opens on the day, with the Exam Room as the one way in */
  const now = K.exams.add({ tier: "topic_test", subject: "compsci", title: "Today's test", date: day(0), location: "Hall", scope: { include: ["compsci:4.5"] } }, { quiet: true });
  K.show("exams"); await app.settle();
  if (/Today's test/.test(text("[data-ui~='exams.next']"))) assert(/Hall/.test(text("[data-ui~='exams.hero-day']")) && !q("[data-ui~='exams.session-start']"), "All exams leads with the day too, not a chapter");
  K.show("exams", now.id); await app.settle();
  assert(q("[data-ui~='exams.day-lead']") && q("[data-ui~='exams.day-lead'] [data-ui~='exams.room-btn']"), "room, seat and the Exam Room lead");
  /* 14: Plan and On the day are on the phone's list, the day first */
  eq(qa("[data-ui~='exams.section']").filter((b) => b.hasAttribute("data-phone")).map((b) => b.getAttribute("data-section")).filter((x) => x === "plan" || x === "day"), ["plan", "day"], "both reach the phone");
  assert(q(".k-xs-body[data-day-near]"), "marked so the day leads there");
  K.exams.remove(now.id);
});

step("R · the scope is ticked, and a redo item is done (4, 208)", async () => {
  const a = K.exams.add({ tier: "topic_test", subject: "compsci", title: "Scope check", date: day(9), scope: { include: ["compsci:4.2"] } }, { quiet: true });
  K.show("exams", { id: a.id, tab: "scope" }); await app.settle();
  const tick = (k) => q("[data-ui~='exams.scope-tick'][data-key='" + k + "']"), open = (k) => q("[data-ui~='exams.scope-open'][data-key='" + k + "']");
  eq([tick("compsci:4.2").getAttribute("role"), tick("compsci:4.2").getAttribute("aria-checked"), tick("compsci:4.1").getAttribute("aria-checked")], ["checkbox", "true", "false"], "a real tick box a unit");
  tick("compsci:4.1").click();
  eq(tick("compsci:4.1").getAttribute("aria-checked"), "true", "a press ticks it");
  tick("compsci:4.1").click();
  eq(tick("compsci:4.1").getAttribute("aria-checked"), "false", "and again unticks it");
  open("compsci:4.2").click();
  const kid = K.spec.children("compsci", "4.2")[0].key;
  tick(kid).click();
  eq([tick(kid).getAttribute("aria-checked"), tick("compsci:4.2").getAttribute("aria-checked")], ["false", "mixed"], "one section out leaves the unit part ticked");
  q("[data-ui~='exams.scope-save']").click(); await app.settle();
  const sc = K.exams.get(a.id).scope;
  eq([sc.include, sc.exclude], [["compsci:4.2"], [kid]], "stored as before: include, and exclude");
  K.show("exams", { id: a.id, tab: "scope" }); await app.settle();
  tick("compsci:4.2").click();
  eq(tick("compsci:4.2").getAttribute("aria-checked"), "true", "ticking a part-ticked unit puts all of it in");
  /* a preset is a fresh start: nothing taken out before stays out unseen */
  open("compsci:4.2") && tick("compsci:4.2.1") && tick("compsci:4.2.1").click();
  const whole = qa("[data-ui~='exams.scope-preset']").filter((b) => /Whole specification/.test(b.textContent))[0];
  whole.click();
  eq(qa("[data-ui~='exams.scope-tick']").filter((b) => b.getAttribute("aria-checked") !== "true").length, 0, "Whole specification ticks everything");
  assert(D.activeElement && /Whole specification/.test(D.activeElement.textContent), "and keeps the focus");
  K.exams.remove(a.id);
  /* 208 */
  /* two in a row, closed with Escape after the first: the page hears of it,
     and the second item's dialog still has its name */
  const e0 = K.tracker.add({ kind: "paper", subject: "compsci", paper: "Two items", date: day(-3), marks: 2, max: 8, questions: [{ q: "1", max: 4, got: 1, refs: ["compsci:4.5.1.1"], redo: true }, { q: "2", max: 4, got: 1, refs: ["compsci:4.5.1.1"], redo: true }] });
  let told = null;
  K.examRedo.open(K.tracker.redoCards().filter((x) => x.entryId === e0.id), (n) => { told = n; }); await app.settle();
  q("[data-ui~='exams.redo-got']").value = "4"; q("[data-ui~='exams.redo-save']").click(); await app.settle();
  const dlg = q("[data-ui~='exams.redo']");
  assert(/Redo question 2/.test((D.getElementById(dlg.getAttribute("aria-labelledby")) || {}).textContent), "the second item names the dialog");
  D.dispatchEvent(new app.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await app.settle();
  eq([told, !!q("[data-ui~='exams.redo']")], [1, false], "Escape reports the one marked");
  K.tracker.remove(e0.id);
  const e = K.tracker.add({ kind: "paper", subject: "compsci", paper: "Old paper", date: day(-3), marks: 4, max: 10, questions: [{ q: "04.2", max: 6, got: 2, refs: ["compsci:4.5.1.1"], redo: true }] });
  const c = K.tracker.redoCards().filter((x) => x.entryId === e.id)[0];
  K.examRedo.open([c]); await app.settle();
  assert(/04\.2/.test(text("[data-ui~='exams.redo']")) && /Last time 2 out of 6/.test(text("[data-ui~='exams.redo']")), "it says which question and what you got: " + text("[data-ui~='exams.redo']"));
  q("[data-ui~='exams.redo-got']").value = "9"; q("[data-ui~='exams.redo-save']").click(); await app.settle();
  assert(q("[data-ui~='exams.redo']") && /0 to 6/.test(text("[data-ui~='exams.redo'] [role='alert']")), "marks stay within the question's");
  q("[data-ui~='exams.redo-got']").value = "6"; q("[data-ui~='exams.redo-save']").click(); await app.settle();
  const m = K.srs.peek(c.key);
  eq([m.last, m.lastRating, m.due > day(0), !!q("[data-ui~='exams.redo']")], [day(0), 3, true, false], "full marks set its return, and it closes");
  eq(K.tracker.all().filter((x) => x.id === e.id)[0].questions[0].got, 2, "the attempt keeps its marks");
  K.tracker.remove(e.id);
});

step("P1 · #208: on Review a redo item opens its own step; its marks count it done once, Later keeps it", async () => {
  const e = K.tracker.add({ kind: "paper", subject: "compsci", paper: "Review paper", date: day(-3), marks: 2, max: 8, questions: [{ q: "1", max: 4, got: 1, refs: ["compsci:4.5.1.1"], redo: true }, { q: "2", max: 4, got: 1, refs: ["compsci:4.5.1.1"], redo: true }] });
  const cards = K.tracker.redoCards().filter((x) => x.entryId === e.id);
  const host = D.createElement("div"); D.getElementById("main").appendChild(host);
  const pay = JSON.stringify(K.store.state.sessions || []);
  K.flashcards.session(host, cards, {}); await app.settle();
  const press = async () => { host.querySelector("[data-ui~='fc.card']").click(); await wait(60); await app.settle(); };
  assert(/open the question/.test(host.textContent) && !host.querySelector("[data-ui~='fc.typed']"), "it says it opens the question");
  await press();
  assert(/Redo question 1/.test(text("[data-ui~='exams.redo']")), "its own step opens");
  qa("[data-ui~='exams.redo'] button").filter((b) => b.textContent === "Later")[0].click(); await app.settle();
  assert(/2 left of 2/.test(host.textContent) && !K.srs.peek(cards[0].key).last, "Later: still in the run, no date moved");
  await press();
  assert(/Redo question 2/.test(text("[data-ui~='exams.redo']")), "and the next one is offered");
  q("[data-ui~='exams.redo-got']").value = "4"; q("[data-ui~='exams.redo-save']").click(); await app.settle();
  assert(/1 left of 2/.test(host.textContent), "marked: done in the run");
  const m = K.srs.peek(cards[1].key);
  eq([m.last, m.views], [day(0), 1], "rated once, by its marks");
  await press();
  q("[data-ui~='exams.redo-got']").value = "0"; q("[data-ui~='exams.redo-save']").click(); await app.settle();
  assert(!/left of 2/.test(host.textContent) || /Done|complete|finished|clear/i.test(host.textContent), "the run ends: " + host.textContent.slice(0, 120));
  eq(JSON.stringify(K.store.state.sessions || []), pay, "redo pays nothing and logs no session");
  host.remove(); K.tracker.remove(e.id);
});

step("H · no errors, no request", async () => {
  eq(app.errors, [], "no error");
  assert(!app.fetches.length, "no request: " + JSON.stringify(app.fetches.slice(0, 3)));
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 4).join("\n       ")); }
  }
  console.log(failed ? "smoke185: " + failed + " failed" : "smoke185: all " + steps.length + " passed");
  process.exit(failed ? 1 : 0);
})();

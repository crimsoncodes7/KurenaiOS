/* Kurenai OS — smoke217.test.js
   The December audit's final batch, agent A: the Error Log's capture from
   quizzes and exam questions, the Quick Error Drill, the topic inspector,
   the quiz history on a phone and the reports' days-and-Focus sentences.

     A · ST-45   with Auto-log quiz misses on, a quiz attempt picked up
                 again logs nothing: an undone entry stays undone and a
                 resolved one gets no open twin; a fresh miss still logs
     B · ST-55   the same quiz miss logged from the topic and asked back
                 by Due alone is ONE entry: the key is the question's own
                 id, never its place in the mounted list
     C · ST-46   a captured title is the question's asking text (the data or
                 code it opens with left out) and the hub and the Drill draw
                 its `code`, **bold** and $maths$ as the quiz does
     D · ST-48   the Quick Error Drill counts and drills exactly the open
                 entries the hub lists under every filter (type, source,
                 search, subject, topic), and clearing the topic chip takes
                 the topic out of the address
     E · ST-53   the inspector's Quiz best value sits right like every other
                 row (the link button, not only a direct <strong>, takes the
                 auto margin)
     F · ST-54   the quiz history on a phone is two lines a question: it and
                 its % on the first, the marks and when on the second
                 (measured in the browser at 402 px: 60 px a row, was ~130)
     G · HR-35   where the study days and the Focus time meet (the month's
                 words, the story's Study time, the study persona) each is
                 its own sentence, and an average is per Focus day
     H · ST-49   (verify: closed by SY-31) Undo on a drill's 'Marked
                 resolved' keeps its place and the run's tallies
     I · CM-30   (verify: closed by CC-37) a sentence that only mentions a
                 part ('part (b) of', 'the answer to (a) is') takes no
                 sub-part break; a real part after a full stop still does
     Z · budget  boot JS at or below 5,370,002 B (smoke205), the lazy index
                 current, run_smoke finds this suite

   Run: node tools/smoke217.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { boot } = require("./lib/app-harness");
const { layerCss } = require("./lib/css");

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
  app = await boot(Object.assign({ eager: true, clock: "2026-12-05T12:00:00" }, opts || {}));
  K = app.KOS; doc = app.document; W = app.window;
  await app.settle();
  eq(app.errors, [], "boot errors");
}
function EL() {
  const s = K.store.state;
  s.errorLog = s.errorLog || { v: 1, items: [], settings: {} };
  s.errorLog.settings = s.errorLog.settings || {};
  return s.errorLog;
}
function holder() {
  const h = doc.createElement("div");
  doc.body.appendChild(h);
  return h;
}
function clickWrong(h, item) {
  const b = qa("[data-ui~='quiz.option']", h).find((x) => +x.getAttribute("data-oi") !== item.ans);
  assert(b, "a wrong option");
  b.click();
}

step("boot", async () => { await fresh(); });

/* ---------------- A · ST-45 ---------------- */
step("A · ST-45: a picked-up quiz attempt never re-logs an undone or resolved miss", async () => {
  const items = K.content.get("compsci", "4.2.1.2").quiz;
  const E = EL();
  E.items = [];
  E.settings.autoLogQuiz = true;
  const runKey = "quiz:smoke217:A";
  let h = holder();
  K.quiz.mountMCQ(h, "compsci", "4.2.1.2", items, { runKey: runKey });
  /* the first question (the order starts unshuffled), missed: auto-logged once */
  clickWrong(h, items[0]);
  await app.settle();
  eq(E.items.length, 1, "a fresh miss is auto-logged");
  /* (a) Undo, then the attempt is picked up again */
  q("[data-ui~='quiz.log-undo']", h).click();
  eq(E.items.length, 0, "Undo removes it");
  h.remove(); h = holder();
  K.quiz.mountMCQ(h, "compsci", "4.2.1.2", items, { runKey: runKey });
  await app.settle();
  assert(q("[data-ui~='quiz.why']", h), "the picked-up attempt shows the answered question");
  eq(E.items.length, 0, "the undone miss stays undone");
  /* (b) logged by hand, resolved, then picked up again */
  q("[data-ui~='quiz.log-error']", h).click();
  eq(E.items.length, 1, "logged by hand");
  E.items[0].status = "resolved";
  h.remove(); h = holder();
  K.quiz.mountMCQ(h, "compsci", "4.2.1.2", items, { runKey: runKey });
  await app.settle();
  eq(E.items.map((x) => x.status), ["resolved"], "no open twin of the resolved entry");
  h.remove();
  E.items = []; E.settings.autoLogQuiz = false;
  K.sessions.run.drop(runKey);
  eq(app.errors, [], "errors");
});

/* ---------------- B · ST-55 ---------------- */
step("B · ST-55: a miss logged on the topic reads Logged when Due asks the question back", async () => {
  const items = K.content.get("maths", "S4.1").quiz;
  const E = EL();
  E.items = []; E.settings.autoLogQuiz = false;
  /* the topic's quiz, on its second question */
  let h = holder();
  K.quiz.mountMCQ(h, "maths", "S4.1", items, { noShuffle: true });
  clickWrong(h, items[0]);
  q("[data-ui~='quiz.next']", h).click();
  clickWrong(h, items[1]);
  const pills = qa("[data-ui~='quiz.log-error']", h);
  pills[pills.length - 1].click();
  eq(E.items.length, 1, "one entry logged on the topic");
  h.remove();
  /* Due mounts the one question alone, under its question id */
  const id = K.questions.idOf(items[1], 1);
  h = holder();
  const item = Object.assign({}, items[1], { qk: id, oi: items[1].oi != null ? items[1].oi : 1 });
  K.quiz.mountMCQ(h, "maths", "S4.1", [item], { attempts: 0, bare: true, onFinish: function () {} });
  clickWrong(h, item);
  const pill = q("[data-ui~='quiz.log-error']", h);
  eq(pill && pill.getAttribute("data-state"), "logged", "Due's pill finds the topic's entry");
  pill.click();
  await app.settle();
  if (q("[data-ui~='ui.dialog']")) { const x = q("[data-ui~='ui.dialog'] [data-ui~='ui.dialog-close']"); if (x) x.click(); await app.settle(); }
  eq(E.items.length, 1, "still one entry");
  h.remove();
  E.items = [];
  eq(app.errors, [], "errors");
});

/* ---------------- C · ST-46 ---------------- */
step("C · ST-46: Error Log titles are the asking text, drawn with their markup", async () => {
  const ask = K.quiz._.ask;
  /* CS 4.2.1.2 exam Q1 opens with a data line and code; the ask comes last */
  const ex = K.content.get("compsci", "4.2.1.2").exam[0];
  assert(/^Dry run the algorithm/.test(ask(ex.q)), "the exam title is the asking sentence: " + ask(ex.q).slice(0, 60));
  eq(ask("Which subnet mask?\n- **A** `255.0.0.0`\n- **B** `255.255.0.0`"), "Which subnet mask?", "option lists left out");
  eq(ask("Two integers:\n| A | B |\n|---|---|\n| 1 | 2 |\n\nWhat is A + B?"), "What is A + B?", "a data lead-in gives way to the question");
  eq(ask("```cs\nint i;\n```\n\nIn C#, this code:"), "In C#, this code:", "never empty");
  assert(/Explain why/.test(ask("```hs\nf 1 = 1\n```\n\nExplain why it is slow.")), "a stem that opens with code");
  assert(/KOS\.quiz\._\.ask\(part\.q\)/.test(fs.readFileSync(path.join(ROOT, "js/engines/quiz-extra.js"), "utf8")), "the exam pill titles by ask()");
  /* a quiz miss logged and drawn */
  const items = K.content.get("compsci", "4.1.1.3").quiz;
  const E = EL(); E.items = []; E.settings.autoLogQuiz = false;
  const one = items.find((it) => /`/.test(it.q) && !/\n/.test(it.q));
  const h = holder();
  K.quiz.mountMCQ(h, "compsci", "4.1.1.3", [one], { noShuffle: true });
  clickWrong(h, one);
  q("[data-ui~='quiz.log-error']", h).click();
  h.remove();
  eq(E.items.length, 1, "logged");
  eq(E.items[0].title, one.q, "the title keeps its markup source");
  K.show("errorlog"); await app.settle(); await app.settle();
  const t = q(".k-el-title");
  assert(t && t.querySelector("code") && !/`/.test(t.textContent), "the hub draws the title's code: " + (t && t.innerHTML));
  const dr = q("[data-ui~='errorlog.start-drill']");
  dr.click(); await app.settle();
  const dq = q("[data-ui~='errorlog.drill'] h2");
  assert(dq && dq.querySelector("code") && !/`/.test(dq.textContent), "the Drill draws it too");
  K.show("home"); await app.settle();
  E.items = [];
  eq(app.errors, [], "errors");
});

/* ---------------- D · ST-48 ---------------- */
step("D · ST-48: the drill's count and queue are the list's open entries", async () => {
  const E = EL(); E.items = [];
  const L = K.errorLog;
  const mk = (o) => L.add(Object.assign({ subject: "compsci", space: "study", topicRef: "4.2.1.2", source: "quiz", title: "t" + Math.random() }, o));
  mk({ mistakeTypes: ["careless"] }); mk({ mistakeTypes: ["careless"], source: "manual" }); mk({}); mk({});
  mk({ subject: "maths", topicRef: "S4.1" }); mk({ subject: "maths", topicRef: "S4.1" });
  const r = mk({ mistakeTypes: ["careless"] }); r.status = "resolved";
  const btn = () => q("[data-ui~='errorlog.start-drill']");
  const cards = () => qa("[data-ui~='errorlog.card']").length;
  const kicker = () => q(".k-el-drill-k").textContent;
  /* a type filter: two careless entries open */
  K.show("errorlog"); await app.settle(); await app.settle();
  eq(btn().textContent, "▶ Quick Error Drill (6)", "unfiltered: every open entry");
  const typeF = q("[data-ui~='errorlog.filter-type']");
  typeF.value = "careless"; typeF.dispatchEvent(new W.Event("change")); await app.settle();
  eq(cards(), 2, "two cards listed");
  eq(btn().textContent, "▶ Quick Error Drill (2)", "the count follows the filter");
  btn().click(); await app.settle();
  eq(kicker(), "DRILL · 1 OF 2", "the drill takes the same two");
  q("[data-ui~='errorlog.drill-back']").click(); await app.settle();
  eq(q("[data-ui~='errorlog.filter-type']").value, "careless", "Back keeps the filter");
  /* a source filter on top */
  const srcF = q("[data-ui~='errorlog.filter-source']");
  srcF.value = "manual"; srcF.dispatchEvent(new W.Event("change")); await app.settle();
  eq([cards(), btn().textContent], [1, "▶ Quick Error Drill (1)"], "type and source");
  /* a topic deep link, then its chip cleared */
  K.show("errorlog", { subject: "compsci", topicRef: "4.2.1.2" }); await app.settle(); await app.settle();
  eq([cards(), btn().textContent], [4, "▶ Quick Error Drill (4)"], "the topic's four");
  const s = q("[data-ui~='errorlog.search']");
  s.value = E.items[2].title; s.dispatchEvent(new W.Event("input")); await app.settle();
  eq([cards(), btn().textContent], [1, "▶ Quick Error Drill (1)"], "a search narrows the count");
  btn().click(); await app.settle();
  eq(kicker(), "DRILL · 1 OF 1", "and the drill");
  K.show("errorlog", { subject: "compsci", topicRef: "4.2.1.2" }); await app.settle(); await app.settle();
  assert(/4\.2\.1\.2/.test(W.location.hash), "the topic is in the address: " + W.location.hash);
  q("[data-ui~='errorlog.clear-topic']").click(); await app.settle();
  assert(!/4\.2\.1\.2/.test(W.location.hash), "clearing the chip clears the address: " + W.location.hash);
  eq(btn().textContent, "▶ Quick Error Drill (4)", "every open CS entry");
  K.show("home"); await app.settle();
  E.items = [];
  eq(app.errors, [], "errors");
});

/* ---------------- E · ST-53 ---------------- */
step("E · ST-53: the inspector's linked Quiz best value is pushed right", async () => {
  const css = layerCss("views/study");
  assert(/\.k-insp-list \.k-insp-link\s*\{[^}]*margin-inline-start:\s*auto/.test(css), "the link takes the auto margin");
  K.store.state.study = K.store.state.study || {};
  K.store.state.study.quiz = Object.assign({}, K.store.state.study.quiz, { "maths:S4.1": { attempts: 1, best: 3, bestPct: 25, lastPct: 25 } });
  K.show("ref", { subject: "maths", ref: "S4.1" }); await app.settle(); await app.settle();
  const b = q("[data-ui~='topic.quiz-history']");
  assert(b && b.parentNode.tagName === "LI" && b.parentNode.closest(".k-insp-list") && /25%/.test(b.textContent), "Quiz best is a link in the inspector's list");
  delete K.store.state.study.quiz["maths:S4.1"];
  K.show("home"); await app.settle();
  eq(app.errors, [], "errors");
});

/* ---------------- F · ST-54 ---------------- */
step("F · ST-54: the phone tier lays a history row on two lines", () => {
  const css = layerCss("views/study");
  const m = css.match(/@media \(max-width: 560px\) \{[^@]*?\.k-qz-hist-row \{[^@]*?\n\}/);
  assert(m, "the 560 tier styles the history row");
  const t = m[0];
  assert(/\.k-qz-hist-row\[data-state~="unseen"\] \.k-qz-hist-pct[^{]*\{\s*grid-area:\s*1 \/ 2/.test(t), "the % beside the question, an unseen row's too");
  assert(/\.k-qz-hist-marks \{\s*grid-area:\s*2 \/ 1/.test(t) && /\.k-qz-hist-when \{\s*grid-area:\s*2 \/ 2/.test(t), "marks and when share the second line");
  assert(!/grid-column:\s*1 \/ -1/.test(t), "nothing spans a line of its own");
});

/* ---------------- G · HR-35 ---------------- */
step("G · HR-35: study days and Focus time are never one sentence", async () => {
  await fresh({ clock: "2026-11-10T12:00:00" });
  const S = K.store.state.sessions;
  let n = 0;
  /* cards every day of October; Focus on four days only */
  for (let d = 1; d <= 31; d++) {
    const date = "2026-10-" + String(d).padStart(2, "0");
    S.push({ id: 910000 + (++n), type: "flashcards", date: date, ts: new Date(date + "T19:00:00").getTime(), subject: "compsci", ref: null, refs: [], metrics: { cards: 10, again: 1 } });
    if (d % 8 === 1) S.push({ id: 910000 + (++n), type: "focus", date: date, ts: new Date(date + "T11:00:00").getTime(), dur: 2400, subject: d < 17 ? "maths" : "compsci", ref: null, refs: [],
      metrics: { mode: "custom", rule: "blocks", complete: true, mins: 40 } });
  }
  K.store.save();
  const f = await new Promise((res) => K.report.build(K.report.month("2026-10-01"), { rebuilt: false, prev: null }, res));
  eq([f.study.days, f.study.dayMins.filter((m) => m > 0).length], [31, 4], "31 study days, 4 with Focus");
  const w = K.reportWords.template(f).narrative;
  assert(/You studied on 31 of 31 days\. Focus came to 2h 40m/.test(w), "the month's words: " + w);
  assert(!/days for \d/.test(w), "no days-for-time sentence");
  const per = f.studyPersona;
  assert(per && per.id === "climber", "Steady Climber");
  assert(/You studied on 31 of 31 days; your longest Focus day was/.test(per.fact), "the persona's fact: " + per.fact);
  eq(per.stats[1], ["40m", "a Focus day"], "the average is per Focus day");
  /* the Study time story, drawn from these facts (pure) */
  const sl = K.reportStory.slides({ period: "month", start: "2026-10-01", facts: Object.assign({}, f, { stories: ["study"] }) })[0];
  assert(sl && sl.ch === "Study time", "the Study time story");
  eq(sl.unit, "across 4 Focus sessions", "the unit is Focus alone");
  assert(/^You studied on 31 of 31 days\. That is about 40m on each day with Focus\.$/.test(sl.foot), "the days on their own line: " + sl.foot);
  eq(app.errors, [], "errors");
});

/* ---------------- H · ST-49 (verify) ---------------- */
step("H · ST-49: Undo in the drill keeps the card and the tallies (SY-31)", async () => {
  const E = EL(); E.items = [];
  for (let i = 0; i < 4; i++) K.errorLog.add({ subject: "compsci", title: "Drill " + i, wrongNote: "w", ruleNote: "r", source: "manual" });
  K.show("errorlog", { mode: "drill" }); await app.settle();
  const kicker = () => q(".k-el-drill-k").textContent;
  eq(kicker(), "DRILL · 1 OF 4", "card 1");
  q("[data-ui~='errorlog.drill-reveal']").click(); await app.settle();
  q("[data-ui~='errorlog.drill-resolve']").click(); await app.settle();
  eq(kicker(), "DRILL · 2 OF 4", "on to card 2");
  const undo = qa(".k-toast-act").find((b) => b.textContent === "Undo");
  assert(undo, "the Undo");
  undo.click(); await app.settle();
  eq(kicker(), "DRILL · 2 OF 4", "Undo keeps the place, never card 1");
  for (let i = 0; i < 3; i++) {
    q("[data-ui~='errorlog.drill-reveal']").click(); await app.settle();
    q("[data-ui~='errorlog.drill-revisit']").click(); await app.settle();
  }
  assert(/0 resolved · 3 marked to revisit/.test(q("#main").textContent), "the tallies are the run's: " + q("#main").textContent.slice(0, 200));
  K.show("home"); await app.settle();
  E.items = [];
  eq(app.errors, [], "errors");
});

/* ---------------- I · CM-30 (verify) ---------------- */
step("I · CM-30: a mention of a part never breaks the sentence (CC-37)", () => {
  const br = (t) => (K.content.inline(t).match(/k-subpart-br/g) || []).length;
  ["Read exactly what part (b) of the real question then asks.", "Using the answer to part (a) and without a calculator, find x.",
    "This is why part (a) asked for four terms.", "An error in (a) need not cost the marks.", "The method in (b) is shown in full.",
    "Substitute (a) for 1 − cos 2x here.", "Use the expression from (a) — that is why (a) was asked.",
    "Check the answers to (a) and (b) together.", "So the answer to (a) is unlikely to be negative."].forEach((t) => eq(br(t), 0, "no break in: " + t));
  eq(br("(a) Find k. (b) Find the sum."), 1, "a real part after a full stop still breaks");
});

/* ---------------- Z · the boot budget ---------------- */
step("Z · boot JS <= 5,370,002 B, the lazy index current, run_smoke finds smoke217", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) for (const x of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(x[1]);
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((x) => !/^https?:/.test(x) && x !== "js/env.local.js");
  const bytes = all.filter((x) => !held.has(x)).reduce((n, x) => n + fs.statSync(path.join(ROOT, x)).size, 0);
  assert(bytes <= 5370002, "boot JS must stay <= 5,370,002 B (smoke205): got " + bytes);
  const gl = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(gl.status === 0, "gen_lazy_index --check: " + gl.stdout + gl.stderr);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke217/.test(ls.stdout), "run_smoke --list finds smoke217");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 5).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE217 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE217 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();

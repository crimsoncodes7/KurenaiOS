/* Kurenai OS — smoke222.test.js
   The Daily 20's own bank (code/daily, 11 December 2026): tasks apart from
   the lessons', for Units 1–6 and Bridge B, that the desk draws from first.

     A · bank    every skill of Units 1–6 and Bridge B is proven by at least
                 one bank task; ids are d-<lesson>-<slug>, unique, and shadow
                 no lesson task; requires name only skills taught by the
                 lesson or before; each task has a starter, two examples,
                 three hidden cases and three hints; tasksOf never lists one
     B · draw    a learner who covered Units 1–2 gets a bank task whose
                 skills (and requires) all come from Units 1–2
     C · pay     passing it pays once (one ledger entry, a second pass
                 nothing) and proves its skills
     D · fall    every eligible bank task passed → a lesson task, marked
                 caughtUp; nothing left → no task, the next lesson to cover
     E · desk    the desk card shows a bank task's own title with a short
                 Start; the caught-up card says so; the task page goes back
                 to the desk, says what it practises, never offers the
                 lesson's next task
     Z · budget  the bank is not in boot: boot JS at or below 5,370,002 B,
                 the lazy index current, run_smoke finds this

   Run: node tools/smoke222.test.js */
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

let app, K, doc;
const q = (s, r) => (r || doc).querySelector(s);
const qa = (s, r) => Array.from((r || doc).querySelectorAll(s));
async function fresh() {
  if (app && app.window) app.window.close();
  app = await boot({ eager: true, clock: "2026-12-11T12:00:00" });
  K = app.KOS; doc = app.document;
  await app.settle();
  eq(app.errors, [], "boot errors");
}
const UNITS = ["U1", "U2", "U3", "U4", "U5", "U6", "B"];
/* U1 and U2 covered and their lesson tasks passed */
function studied(units) {
  K.code.lessons().filter((l) => units.includes(l.unit)).forEach((l) => {
    K.store.setStatus("code", l.ref, "done");
    K.code.tasksOf(l.ref).forEach((t) => K.code.recordCheck(t.id, { passed: true }));
  });
}
const DAY = 86400000;

step("boot", fresh);

/* ---------------- A · the bank ---------------- */
step("A · every U1–U6/B skill is proven by a bank task; ids, requires and shape", () => {
  const C = K.code, bank = C.bankTasks("daily");
  assert(bank.length >= 90, "about a hundred bank tasks: " + bank.length);
  const order = {}; C.lessons().forEach((l, i) => { order[l.ref] = i; });
  const ls = C.lessons().filter((l) => UNITS.includes(l.unit));
  const proven = new Set(); bank.forEach((t) => (t.concepts || []).forEach((c) => proven.add(c)));
  const missing = [];
  ls.forEach((l) => C.conceptsOf(l.ref).forEach((c) => { if (!proven.has(c.id)) missing.push(c.id); }));
  eq(missing, [], "skills no bank task proves");
  const lessonIds = new Set(C.allTasks().map((t) => t.id));
  const seen = new Set();
  bank.forEach((t) => {
    assert(/^d-[A-Z0-9]+\.\d+-[a-z0-9-]+$/.test(t.id), "id shape: " + t.id);
    assert(t.id.startsWith("d-" + t.lesson + "-"), t.id + ": the id names its lesson " + t.lesson);
    assert(!seen.has(t.id), "duplicate id " + t.id); seen.add(t.id);
    assert(!lessonIds.has(t.id), t.id + " shadows a lesson task");
    const L = C.lesson(t.lesson);
    assert(L && UNITS.includes(L.unit), t.id + ": a Unit 1–6 or Bridge B lesson");
    assert((t.concepts || []).length > 0, t.id + ": proves something");
    (t.concepts || []).concat(t.requires || []).forEach((c) => {
      const cc = C.concept(c);
      assert(cc, t.id + ": unknown skill " + c);
      assert(order[cc.lesson] <= order[t.lesson], t.id + ": " + c + " is taught at " + cc.lesson + ", after " + t.lesson);
    });
    assert(typeof t.starter === "string" && t.starter.trim(), t.id + ": a starter");
    assert((t.examples || []).length >= 2, t.id + ": two examples");
    assert((t.hidden || []).length >= 3, t.id + ": three hidden cases");
    eq((t.hints || []).length, 3, t.id + ": three hints");
    assert(["warm-up", "core", "stretch"].includes(t.tier), t.id + ": a tier");
    assert(C.tasksOf(t.lesson).every((x) => x.id !== t.id), t.id + " is not in its lesson's task list");
  });
  const tiers = { "warm-up": 0, core: 0, stretch: 0 }; bank.forEach((t) => tiers[t.tier]++);
  assert(tiers.core > tiers["warm-up"] && tiers["warm-up"] > 0 && tiers.stretch > 0, "a spread of tiers: " + JSON.stringify(tiers));
  UNITS.forEach((u) => assert(bank.some((t) => C.lesson(t.lesson).unit === u), "a task for " + u));
});

/* ---------------- B · the draw ---------------- */
step("B · U1–U2 covered → a bank task whose skills all come from U1–U2", async () => {
  await fresh();
  studied(["U1", "U2"]);
  const C = K.code, plan = C.planDay();
  assert(plan && plan.task, "a task");
  assert(plan.bank === true && plan.task.bank === "daily", "from the bank: " + plan.task.id);
  const known = new Set();
  C.lessons().filter((l) => l.unit === "U1" || l.unit === "U2").forEach((l) => C.conceptsOf(l.ref).forEach((c) => known.add(c.id)));
  plan.task.concepts.concat(plan.task.requires || []).forEach((c) => assert(known.has(c), plan.task.id + " uses " + c + ", not from U1–U2"));
  /* and over a fortnight of days, never one beyond */
  for (let d = 12; d < 26; d++) {
    const p = C.planDay("2026-12-" + d);
    assert(p.bank, "day " + d + " draws from the bank");
    p.task.concepts.concat(p.task.requires || []).forEach((c) => assert(known.has(c), "day " + d + ": " + p.task.id + " uses " + c));
  }
});

/* ---------------- C · pay once, prove ---------------- */
step("C · passing a bank task pays once and proves its skills", () => {
  const C = K.code, t = C.planDay().task;
  const n0 = K.store.state.sessions.length;
  const r1 = C.recordCheck(t.id, { passed: true });
  assert(r1.paid && r1.pay, "the first pass pays");
  const e = K.store.state.sessions.slice(n0);
  eq(e.length, 1, "one ledger entry");
  eq([e[0].metrics.kind, e[0].metrics.id, e[0].metrics.tier], ["task", t.id, t.tier], "the entry names the bank task");
  t.concepts.forEach((c) => { const p = C.state().proven[c]; assert(p && p.by === "task" && p.id === t.id, c + " proven by " + t.id); });
  const r2 = C.recordCheck(t.id, { passed: true });
  assert(!r2.paid, "a second pass pays nothing");
  eq(K.store.state.sessions.length, n0 + 1, "and logs nothing new");
  const p = C.planDay();
  assert(p.task.id === t.id && p.done, "the pick holds for the day and reads Done");
});

/* ---------------- D · the fallbacks ---------------- */
step("D · every eligible bank task passed → a lesson task; nothing left → the next lesson", async () => {
  await fresh();
  studied(["U1", "U2"]);
  const C = K.code, st = C.state();
  const known = new Set();
  C.lessons().filter((l) => l.unit === "U1" || l.unit === "U2").forEach((l) => C.conceptsOf(l.ref).forEach((c) => known.add(c.id)));
  const eligible = C.bankTasks("daily").filter((t) => t.concepts.concat(t.requires || []).every((c) => known.has(c)));
  assert(eligible.length >= 10, "enough bank tasks for U1–U2: " + eligible.length);
  eligible.forEach((t) => C.recordCheck(t.id, { passed: true }));
  /* tomorrow: the bank and every lesson task passed before the day */
  let p = C.planDay("2026-12-12");
  eq([p.task, p.caughtUp, p.lesson && p.lesson.ref], [null, true, "3.1"], "nothing left: no task, the next lesson");
  assert(/passed every task/.test(p.why) && /3\.1/.test(p.why), "it says so: " + p.why);
  /* one lesson task not yet passed → that, never a bank task */
  const lt = C.tasksOf("2.3")[0];
  delete st.tasks[lt.id].passAt;
  p = C.planDay("2026-12-12");
  assert(p.task && !p.bank && p.task.id === lt.id, "the lesson task: " + (p.task && p.task.id));
  assert(p.caughtUp === true && /own tasks/.test(p.why), "marked caught up: " + p.why);
  /* a learner who covered nothing is not caught up */
  await fresh();
  p = K.code.planDay();
  assert(!p.task && !p.caughtUp && p.lesson, "nothing covered: locked, not caught up");
});

/* ---------------- E · the desk and the task page ---------------- */
step("E · the desk card, the caught-up card and the bank task page", async () => {
  await fresh();
  studied(["U1", "U2"]);
  const C = K.code, plan = C.planDay();
  K.show("subject", "code"); await app.settle();
  const card = q("[data-ui~='code.daily20']");
  assert(card, "the Daily 20 card");
  assert(/(^| )bank( |$)/.test(card.getAttribute("data-state") || ""), "its state is bank");
  assert(card.textContent.includes(plan.task.title), "the bank task's own title");
  const go = q("[data-ui~='code.daily20-start']", card);
  assert(go && go.textContent.length <= 12, "a short Start: " + (go && go.textContent));
  go.click(); await app.settle();
  assert(q("[data-ui~='code.task']"), "the task page");
  const pr = q("[data-ui~='code.task-practises']");
  const L = C.lesson(plan.task.lesson);
  assert(pr && pr.textContent === "Practises " + L.ref + " " + L.title, "says what it practises: " + (pr && pr.textContent));
  const desk = q("[data-ui~='code.task-desk']");
  assert(desk, "the crumb goes back to the Daily 20 desk");
  assert(!/One of|task \d+ of/i.test(q("[data-ui~='code.task']").textContent), "no claim it is one of the lesson's tasks");
  /* opened without from: still the Daily 20's, never its lesson's crumb */
  K.show("code", { page: "task", id: plan.task.id }); await app.settle();
  q("[data-ui~='code.task-desk']").click(); await app.settle();
  assert(q("[data-ui~='code.daily20']"), "back on the desk");
  /* the caught-up card */
  const real = C.planDay;
  C.planDay = () => ({ task: null, lesson: C.lesson("3.1"), caughtUp: true, done: false, review: false, why: "You've passed every task for what you've covered. Cover 3.1 next for more." });
  K.rerender(); await app.settle();
  const cu = q("[data-ui~='code.daily20']");
  assert(/caught-up/.test(cu.getAttribute("data-state") || ""), "the caught-up state");
  assert(/All caught up/.test(cu.textContent), "it says so");
  assert(q("[data-ui~='code.daily20-lesson']", cu), "and opens the next lesson");
  C.planDay = real;
  eq(app.errors, [], "errors");
});

/* a Check that passes, without running C# */
function passEverything() {
  K.codeRun.check = (spec) => Promise.resolve({ passed: true, pass: spec.cases.length, total: spec.cases.length,
    results: spec.cases.map((c, i) => ({ i, ok: true, hidden: !!c.hidden, out: c.out, got: c.out, stdin: c.stdin })) });
}
const until = async (sel) => { for (let i = 0; i < 60 && !q(sel); i++) await app.settle(); return q(sel); };

step("E2 · a pass goes back to the desk; passed with the answer open it is done today, pays nothing and offers another (281)", async () => {
  await fresh();
  studied(["U1", "U2"]);
  passEverything();
  const C = K.code, g = K.store.state.governor, t = C.planDay().task, pay0 = [g.xp, g.gold], proven0 = JSON.stringify(K.store.state.code.proven);
  K.show("code", { page: "task", id: t.id, from: "daily" }); await app.settle();
  q("[data-ui~='code.see-answer']").click(); await app.settle();
  const dlg = q("[data-ui~='ui.confirm'], [data-ui~='ui.dialog']");
  assert(dlg && /will no longer pay a reward/.test(dlg.textContent), "before a pass the warning shows");
  qa("button", dlg).find((b) => b.textContent === "See the answer").click(); await app.settle();
  q("[data-ui~='code.check']").click();
  assert(await until("[data-ui~='code.task-seen-done']"), "the pass reads Done today · answer opened");
  assert(q("[data-ui~='code.back-desk']") && !q("[data-ui~='code.next-task']"), "Back to the desk, not the lesson's next task");
  assert(q("[data-ui~='code.task-another']"), "and another is offered");
  assert(/passed/.test(q("[data-ui~='code.task-bar'] [data-ui~='code.task-verdict']").textContent), "the verdict is in the bar (286)");
  eq([g.xp, g.gold], pay0, "nothing paid");
  const s = C.taskState(t.id);
  assert(s.seenPass && s.doneAt && !s.passAt && !s.paid, "recorded as a pass with the answer seen: " + JSON.stringify(s));
  eq(JSON.stringify(K.store.state.code.proven), proven0, "no skill proven by it");
  const p = C.planDay();
  assert(p.task.id === t.id && p.done, "the Daily 20 holds it as done");
  assert(C.planDay(null, { another: true }).task.id !== t.id, "another is a different task");
  K.show("subject", "code"); await app.settle();
  assert(/Done today · answer opened/.test(q("[data-ui~='code.daily20-done']").textContent), "the desk says so");
  assert(q("[data-ui~='code.daily20-another']"), "with Do another");
  /* an older record (practisedAt only, before seenPass) reads the same */
  const rec = K.store.state.code.tasks[t.id]; delete rec.seenPass;
  assert(C.planDay().done && C.taskState(t.id).seenPass, "an older record still reads done");
  /* …and passing it again keeps the day it was finished, so it never takes another day's place */
  rec.practisedAt -= 3 * 86400000;
  const was = C.taskState(t.id).doneAt;
  C.recordCheck(t.id, { passed: true, total: 3, pass: 3 });
  eq(C.taskState(t.id).doneAt, was, "finished on its own day still");
  assert(C.planDay().task.id !== t.id, "and not today's Daily 20");
  eq(app.errors, [], "errors");
});

step("E3 · the desk shows what was really paid (302); once passed the answer opens with no warning (U5)", async () => {
  await fresh();
  studied(["U1", "U2"]);
  const C = K.code, t = C.planDay().task;
  C.recordCheck(t.id, { passed: true, total: 3, pass: 3 }, { phone: true });
  const e = K.store.state.sessions.filter((x) => x.metrics && x.metrics.id === t.id)[0];
  K.show("subject", "code"); await app.settle();
  const line = q("[data-ui~='code.daily20-done']").textContent, full = C.award({ kind: "task", id: t.id });
  assert(line.includes("+" + e.award.xp + " XP") && e.award.xp < full.xp, "the phone's reduced pay, not the full one: " + line);
  const g0 = K.store.state.governor.gold;
  K.show("code", { page: "task", id: t.id, from: "daily" }); await app.settle();
  assert(!q("[data-ui~='code.answer-cost']"), "no note about losing the reward");
  q("[data-ui~='code.see-answer']").click(); await app.settle();
  assert(!q("[data-ui~='ui.confirm'], [data-ui~='ui.dialog']"), "no warning");
  assert(q("[data-ui~='code.answer']"), "the answer is open");
  assert(!C.taskState(t.id).seen, "and it is not held against the pass");
  eq(K.store.state.governor.gold, g0, "nothing moved");
});

step("E4 · one current lesson: the desk's Continue, its unit card and the path agree; learned is not proven (304)", async () => {
  await fresh();
  const C = K.code;
  C.lessons().filter((l) => l.unit === "U1").forEach((l) => {
    for (let i = 0; i < C.evidence(l.ref).pages; i++) C.markPage(l.ref, i);
    C.listingsOf(l.ref).forEach((x) => C.markListing(l.ref, x.id));
    C.recordCheck(C.tasksOf(l.ref)[0].id, { passed: true, total: 1, pass: 1 });
  });
  const us = C.unitState("U1"), cur = C.stats().current;
  assert(us.learned === us.total && us.done === 0, "all learned, none proven: " + JSON.stringify([us.learned, us.done, us.total]));
  eq(C.unitState(cur.unit).next.ref, cur.ref, "the unit's next is the desk's current");
  K.show("subject", "code"); await app.settle();
  const foots = qa("[data-ui~='code.unit'] [data-ui~='study.unit-foot']").map((f) => f.textContent);
  eq(foots[0], us.total + " / " + us.total + " learned · 0 proven", "the card says both");
});

/* ---------------- Z · the boot budget ---------------- */
step("Z · the bank is lazy; boot JS <= 5,370,002 B, the lazy index current, run_smoke finds smoke222", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) for (const x of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(x[1]);
  assert(held.has("js/data/content/code-daily.js"), "the Daily 20 bank loads with Code's content, not at boot");
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((x) => !/^https?:/.test(x) && x !== "js/env.local.js");
  const bytes = all.filter((x) => !held.has(x)).reduce((n, x) => n + fs.statSync(path.join(ROOT, x)).size, 0);
  assert(bytes <= 5370002, "boot JS must stay <= 5,370,002 B (smoke205): got " + bytes);
  const gl = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(gl.status === 0, "gen_lazy_index --check: " + gl.stdout + gl.stderr);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke222/.test(ls.stdout), "run_smoke --list finds smoke222");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 5).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE222 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE222 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();

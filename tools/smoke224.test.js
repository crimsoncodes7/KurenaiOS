/* Kurenai OS — smoke224.test.js
   Code · Weekend projects and the Rider projects' gating (11 December 2026).

     A · content   one project for each of units 1–6 and Bridge B, each of
                   3–5 well-formed steps (≥2 examples, ≥3 hidden, 3 hints, a
                   starter) whose skills come from its unit or earlier; ids
                   unique; every step a "weekend" bank task, not a lesson's
     B · the page  #/code/weekend lists every project unit by unit, the
                   open ones again under Ready now; one not yet covered
                   says which lesson it opens after (skill-gated, 12
                   December 2026); a project page shows its steps
     C · paid once passing every step (with the unit covered) sets done and
                   logs exactly one paid "weekend" session with the reward;
                   the steps alone pay nothing; passing again pays nothing
     D · the task  a step's page names its project and step, and after a
                   pass offers the next step (the last: back to reflect)
     E · reflect   the reflection saves through KOS.code.weekendNote
     F · gating    a learner in unit 2 sees the later Rider projects folded
                   behind a real disclosure button (code.projects-later),
                   which shows them and is remembered per device; a
                   project's own route still opens
     Z · budget    the bank file is not in boot; boot JS ≤ 5,370,002 B

   Run: node tools/smoke224.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const { boot } = require("./lib/app-harness");

const ROOT = path.resolve(__dirname, "..");
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }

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
/* every lesson of the given units covered, the way smoke216 seeds it */
function covered(units) {
  K.code.lessons().filter((l) => units.includes(l.unit)).forEach((l) => {
    K.store.setStatus("code", l.ref, "done");
    K.code.tasksOf(l.ref).forEach((t) => K.code.recordCheck(t.id, { passed: true }));
  });
}
const weekendSessions = () => (K.store.state.sessions || []).filter((s) => s.type === "code" && s.metrics && s.metrics.kind === "weekend" && s.metrics.first);

step("boot", fresh);

step("A · a project for every unit but 10, thirty in all, well-formed, skills from its unit or earlier", () => {
  const W = K.code.weekendList(), KC = app.window.KOS_CODE;
  const order = K.code.lessons().map((l) => l.ref);
  ["U1", "U2", "U3", "U4", "U5", "U6", "B", "U7", "U8", "U9", "U11", "U12"].forEach((u) => assert(W.some((w) => w.unit === u), "a project for " + u));
  assert(W.length >= 30, "the core bank's thirty projects (docs/code-plan.md §6): " + W.length);
  const ids = new Set();
  W.forEach((w) => {
    const last = order.indexOf(w.lesson);
    assert(last >= 0 && K.code.lesson(w.lesson).unit === w.unit, w.id + ": its lesson is in its unit");
    assert(w.steps.length >= 3 && w.steps.length <= 5, w.id + ": 3–5 steps");
    assert(w.reward && w.reward.xp > 0 && !w.reward.hp, w.id + ": a reward, no HP");
    assert((w.brief || []).length && (w.reflect || []).length >= 2, w.id + ": a brief and reflection prompts");
    assert(!ids.has(w.id), "unique " + w.id); ids.add(w.id);
    w.steps.forEach((sid) => {
      const t = K.code.task(sid);
      assert(t && t.bank === "weekend" && t.wp === w.id, sid + ": a weekend bank task");
      assert(!ids.has(sid), "unique " + sid); ids.add(sid);
      assert((t.examples || []).length >= 2 && (t.hidden || []).length >= 3, sid + ": ≥2 examples, ≥3 hidden");
      eq((t.hints || []).length, 3, sid + ": three hints");
      assert(typeof t.starter === "string" && t.starter.length && t.answer, sid + ": starter and answer");
      (t.concepts || []).concat(t.requires || []).forEach((c) => {
        const cc = KC.CONCEPTS[c];
        assert(cc, sid + ": known skill " + c);
        assert(order.indexOf(cc.lesson) <= last, sid + ": " + c + " (" + cc.lesson + ") is not later than " + w.lesson);
      });
    });
  });
  /* the bank stays out of the lessons' own counts */
  assert(!K.code.allTasks().some((t) => t.bank), "allTasks keeps to the lessons' tasks");
});

step("B · the Weekend page lists every project; one not yet covered opens later", async () => {
  /* a new learner: nothing ready, the row shows the next four to open (no empty band) */
  K.show("code", { page: "weekend" }); await app.settle();
  eq(qa("[data-ui~='code.weekend-ready']").length, 0, "nothing ready yet");
  eq(qa("[data-ui~='code.weekend-soon'] [data-ui~='code.weekend-row']").map((r) => r.getAttribute("data-id")),
    ["wp-u1-bake-sale", "wp-u1-parkrun", "wp-u1-cafe-till", "wp-u2-tennis-court"], "the next four to open, in course order");
  covered(["U1"]);
  K.show("code", { page: "weekend" }); await app.settle();
  const rows = qa("[data-ui~='code.weekend-list'] [data-ui~='code.weekend-row']");
  eq(rows.length, K.code.weekendList().length, "every project listed once by unit");
  const ready = qa("[data-ui~='code.weekend-ready'] [data-ui~='code.weekend-row']").map((r) => r.getAttribute("data-id"));
  assert(ready.includes("wp-u1-cafe-till"), "unit 1's is under Ready now: " + ready);
  eq(ready.length, K.code.weekendReady(), "Ready now holds every open one");
  const u1 = rows.find((r) => r.getAttribute("data-id") === "wp-u1-cafe-till");
  const u3 = rows.find((r) => r.getAttribute("data-id") === "wp-u3-ticket-machine");
  assert(!/Opens after/.test(u1.textContent), "unit 1's is open: " + u1.textContent);
  assert(/Opens after 3\.\d/.test(u3.textContent) && u3.getAttribute("data-state") === "later", "unit 3's names the lesson it opens after: " + u3.textContent);
  eq(K.code.weekendView("wp-u3-ticket-machine").open, false, "weekendView says so");
  u1.click(); await app.settle();
  const st = qa("[data-ui~='code.weekend-step']");
  eq(st.length, 4, "its steps");
  eq(st.map((b) => b.getAttribute("data-state")), ["next", "locked", "locked", "locked"], "the first is next");
  assert(/0 of 4/.test(q("[data-ui~='code.weekend-count']").textContent), "progress");
  assert(/\+60 XP/.test(q("[data-ui~='code.weekend-reward']").textContent), "the reward");
  eq(app.errors, [], "errors");
});

step("C · every step passed pays the reward once; steps alone pay nothing", async () => {
  const C = K.code, w = C.weekend("wp-u1-cafe-till");
  const gold0 = K.store.state.governor.gold, xp0 = K.store.state.governor.xp;
  w.steps.slice(0, -1).forEach((s) => C.recordCheck(s, { passed: true, total: 6, pass: 6 }));
  eq(weekendSessions().length, 0, "no project session yet");
  eq([K.store.state.governor.gold, K.store.state.governor.xp], [gold0, xp0], "steps alone pay nothing");
  const out = C.recordCheck(w.steps[w.steps.length - 1], { passed: true, total: 6, pass: 6 });
  eq(out.weekendDone, w.id, "the last step finishes it");
  assert(C.weekendView(w.id).done, "done is set");
  const s = weekendSessions();
  eq(s.length, 1, "exactly one paid weekend session");
  eq([K.store.state.governor.gold - gold0, K.store.state.governor.xp - xp0 >= w.reward.xp], [w.reward.gold, true], "the reward paid");
  w.steps.forEach((x) => C.recordCheck(x, { passed: true, total: 6, pass: 6 }));
  eq(weekendSessions().length, 1, "passing again pays nothing");
  eq(K.store.state.governor.gold - gold0, w.reward.gold, "no more gold");
  K.show("code", { page: "weekend", id: w.id }); await app.settle();
  eq(qa("[data-ui~='code.weekend-step']").map((b) => b.getAttribute("data-state")), ["pass", "pass", "pass", "pass"], "all passed");
  assert(q("[data-ui~='code.weekend-done']"), "a finished project opens on its completion (smoke229)");
  assert(/\+60 XP.*paid|paid/.test(q("[data-ui~='code.weekend-reward']").textContent), "shown paid");
});

step("D · a step's task page names its project and step, and goes on", async () => {
  const w = K.code.weekend("wp-u2-step-log");
  K.show("code", { page: "task", id: w.steps[1], from: "weekend" }); await app.settle();
  eq(q("[data-ui~='code.weekend-stepline']").textContent, "Step 2 of 4 · " + w.title, "the step line");
  assert(q("[data-ui~='code.weekend-back']"), "the crumb goes back to the project");
  q("[data-ui~='code.weekend-back']").click(); await app.settle();
  eq(q("[data-ui~='code.weekend-project']").getAttribute("data-id"), w.id, "back on the project");
  /* a pass: jsdom has no worker, so the runner's check answers as a pass */
  K.codeRun.check = (spec) => Promise.resolve({ passed: true, total: spec.cases.length, pass: spec.cases.length,
    results: spec.cases.map((c, i) => ({ i, ok: true, hidden: !!c.hidden, out: c.out, got: c.out, stdin: c.stdin })) });
  const t = K.code.task(w.steps[1]);
  K.show("code", { page: "task", id: t.id, from: "weekend" }); await app.settle();
  const ed = q("[data-ui~='code.task'] textarea.k-cx-code, [data-ui~='code.task'] textarea:not([data-ui~='code.stdin'])");
  if (ed) { ed.value = t.answer; ed.dispatchEvent(new app.window.Event("input")); }
  q("[data-ui~='code.check']").click();
  for (let i = 0; i < 60 && !q("[data-ui~='code.weekend-next-step']"); i++) await app.settle();
  const nx = q("[data-ui~='code.weekend-next-step']");
  assert(nx && /^Step 3 · /.test(nx.textContent), "the next step offered: " + (nx ? nx.textContent : "none") + " / " + q("[data-ui~='code.tests']").textContent.slice(0, 200));
  /* the last step offers the project and its reflection */
  K.show("code", { page: "task", id: w.steps[3], from: "weekend" }); await app.settle();
  const ed2 = q("[data-ui~='code.task'] textarea.k-cx-code, [data-ui~='code.task'] textarea:not([data-ui~='code.stdin'])");
  if (ed2) { ed2.value = K.code.task(w.steps[3]).answer; ed2.dispatchEvent(new app.window.Event("input")); }
  q("[data-ui~='code.check']").click();
  for (let i = 0; i < 60 && !q("[data-ui~='code.weekend-reflect-go']"); i++) await app.settle();
  assert(q("[data-ui~='code.weekend-reflect-go']"), "the last step goes back to reflect");
  eq(app.errors, [], "errors");
});

step("E · the reflection saves", async () => {
  K.show("code", { page: "weekend", id: "wp-u1-cafe-till" }); await app.settle();
  const box = q("[data-ui~='code.weekend-reflect']");
  assert(box, "a reflection box on a project under way or done");
  assert(qa("li", box).length >= 2, "its prompts");
  /* as it is typed (290): no button */
  const inc = q("[data-ui~='code.weekend-pack-note']");
  assert(inc && inc.disabled, "nothing to include yet");
  const ta = q("[data-ui~='code.weekend-note']");
  ta.value = "Pence, not";
  ta.dispatchEvent(new app.window.Event("input", { bubbles: true }));
  await app.settle();
  eq(K.code.weekendView("wp-u1-cafe-till").note, "Pence, not", "saved after the last key, with no button");
  eq(q("[data-ui~='code.weekend-note-status']").textContent, "Saved", "and says so");
  assert(!inc.disabled, "the feedback pack can take it at once");
  /* leaving straight after typing loses nothing */
  ta.value = "Pence, not pounds.";
  ta.dispatchEvent(new app.window.Event("input", { bubbles: true }));
  K.show("code", { page: "weekend" }); await app.settle();
  eq(K.code.weekendView("wp-u1-cafe-till").note, "Pence, not pounds.", "saved");
  K.show("code", { page: "weekend", id: "wp-u1-cafe-till" }); await app.settle();
  eq(q("[data-ui~='code.weekend-note']").value, "Pence, not pounds.", "shown again");
});

step("E2 · a project finished today stays on the desk as Finished today, with Do another (308)", async () => {
  await fresh();
  covered(["U1", "U2"]);
  const C = K.code, w = C.weekend("wp-u1-cafe-till");
  w.steps.forEach((s) => C.recordCheck(s, { passed: true, total: 3, pass: 3 }));
  const next = C.weekendNext();
  assert(next && next.id !== w.id, "another project is ready");
  K.show("subject", "code"); await app.settle();
  const card = q("[data-ui~='code.weekend']");
  assert(card.textContent.includes(w.title) && /✓ Finished today/.test(q("[data-ui~='code.weekend-held']", card).textContent), "the finished one holds its place");
  assert(/Get feedback/.test(q("[data-ui~='code.weekend-open-done']", card).textContent), "Get feedback");
  q("[data-ui~='code.weekend-another']", card).click(); await app.settle();
  eq(K.currentNav().arg.id, next.id, "Do another opens the next");
  /* the day after, the next one has the place */
  K.store.state.code.weekend[w.id].done -= 86400000;
  K.show("subject", "code"); await app.settle();
  assert(!q("[data-ui~='code.weekend-held']") && q("[data-ui~='code.weekend']").textContent.includes(next.title), "the next day it moves on");
  eq(app.errors, [], "errors");
});

step("F · a learner in unit 2 sees the later Rider projects folded; the toggle shows them", async () => {
  await fresh();
  covered(["U1"]);
  K.store.setStatus("code", "2.1", "done");
  eq(K.code.stats().current.unit, "U2", "the learner is in unit 2");
  K.show("subject", "code"); await app.settle();
  const card = q("[data-ui~='code.weekend']");
  assert(q("[data-ui~='code.weekend-next']", card), "the desk card leads with the weekend project");
  const btn = q("[data-ui~='code.projects-later']", card);
  assert(btn && btn.tagName === "BUTTON" && btn.getAttribute("aria-expanded") === "false", "a closed disclosure button");
  assert(/^Show \d+ later projects?$/.test(btn.textContent), "its words: " + btn.textContent);
  const list = doc.getElementById(btn.getAttribute("aria-controls"));
  assert(list && list.hidden, "the later ones are hidden");
  assert(!qa("[data-ui~='code.project-row']", card).some((r) => !r.closest("[hidden]")), "no Rider project shown outside the fold");
  btn.click(); await app.settle();
  eq(btn.getAttribute("aria-expanded"), "true", "open");
  assert(!list.hidden && qa("[data-ui~='code.project-row']", list).length >= 1, "the later ones shown");
  eq(K.code.ui().projectsLater, true, "remembered per device");
  /* the Weekend page's Rider list folds the same way (capstones included) */
  K.show("code", { page: "weekend" }); await app.settle();
  const b2 = q("[data-ui~='code.rider-list'] [data-ui~='code.projects-later']");
  assert(b2 && b2.getAttribute("aria-expanded") === "true", "the page keeps the choice");
  eq(q("[data-ui~='ui.page-header'] h1, .k-pagehead h1, .k-pagehead h2").textContent, "Projects", "the page is Projects (305)");
  const lit = () => [...app.document.querySelectorAll("#subnav [aria-current='page'], #subnav [aria-selected='true']")].map((n) => n.textContent.trim()).join("|");
  assert(/Projects/.test(lit()), "the Study bar has Projects, and it is lit: " + lit());
  eq(qa("[data-ui~='code.rider-list'] [data-ui~='code.project-row']").length, K.code.projects().filter((p) => !p.capstone).length, "every Rider project is there");
  const caps = Object.keys(app.window.KOS_CODE.CAPSTONES).filter((c) => K.code.capstone(c));
  eq(qa("[data-ui~='code.capstone-list'] [data-ui~='code.capstone-row']").map((r) => r.getAttribute("data-id")), caps, "every capstone is there too");
  assert(K.code.projects().filter((p) => p.capstone).every((p) => caps.includes(p.capstone)), "a capstone's Rider project is reached from its capstone");
  b2.click(); await app.settle();
  eq(K.code.ui().projectsLater, false, "closed again");
  /* a direct route still opens */
  K.show("code", { page: "project", id: "rp-u10-library" }); await app.settle();
  assert(!q("[data-ui~='code.weekend-page']") && q("#main").textContent.indexOf("Lending Library") >= 0, "the project's own page opens");
  /* a learner at unit 6 sees Bridge B's project outside the fold */
  covered(["U2", "U3", "U4", "U5"]);
  K.code.lessons().filter((l) => l.unit === "U6").slice(0, 3).forEach((l) => K.store.setStatus("code", l.ref, "done"));
  K.show("subject", "code"); await app.settle();
  const shown = qa("[data-ui~='code.weekend'] [data-ui~='code.project-row']").filter((r) => !r.closest("[hidden]"));
  eq(shown.map((r) => r.getAttribute("data-project")), ["rp-bridge-hello"], "the next Rider project, and only it");
  eq(app.errors, [], "errors");
});

step("Z · the bank file is lazy; boot JS ≤ 5,370,002 B", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) for (const x of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(x[1]);
  assert(held.has("js/data/content/code-weekend.js"), "code-weekend.js loads with a lazy bundle");
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((x) => !/^https?:/.test(x) && x !== "js/env.local.js");
  const bytes = all.filter((x) => !held.has(x)).reduce((n, x) => n + fs.statSync(path.join(ROOT, x)).size, 0);
  assert(bytes <= 5370002, "boot JS must stay <= 5,370,002 B: got " + bytes);
  assert(!/wp-u1-cafe-till/.test(fs.readFileSync(path.join(ROOT, "js/data/lazy-index.js"), "utf8")), "weekend steps are not in the boot index");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 5).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE224 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE224 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();

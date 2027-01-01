/* Kurenai OS — smoke228.test.js
   Code: a weekend step passed after its answer was opened, the café till's
   const rule, and the editor saying when live help is off (12 December 2026).

     A · seen step  a weekend step whose answer was opened still counts as
                    passed when it passes (passAt, seenPass), proves none of
                    its skills, and lets the project finish and pay once;
                    before, the pass recorded nothing and the project could
                    never finish (the café till's step 3 stayed "Next")
     B · dialog     See the answer on a weekend step says the step still
                    counts, not "pays nothing now anyway"
     C · const      the café till's step 3 rule takes any constant
                    (const int, const decimal, const double, any name) and
                    still refuses a plain variable
     D · live help  with the full runtime not on the device the editor's
                    status bar says "Live help off", and the button
                    opens the runtime dialog (nothing downloads unasked);
                    with the runtime ready it is hidden
     E · search     Global Search (/) finds no Kata, Daily 20 or Weekend
                    step (a locked unit's bank stays out of sight), while a
                    lesson task is still found (kos-qol-17, Carbon)
     Z · budget     boot JS ≤ 5,370,002 B; run_smoke finds smoke228

   Run: node tools/smoke228.test.js */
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
const st = () => K.store.state.code;
async function fresh() {
  if (app && app.window) app.window.close();
  app = await boot({ eager: true, clock: "2026-12-12T18:50:00" });
  K = app.KOS; doc = app.document;
  await app.settle();
  eq(app.errors, [], "boot errors");
}
const weekendPaid = () => (K.store.state.sessions || []).filter((s) => s.type === "code" && s.metrics && s.metrics.kind === "weekend" && s.metrics.first);

step("boot", fresh);

step("A · a step passed after its answer was opened counts, proves nothing, and the project finishes", () => {
  const C = K.code, w = C.weekend("wp-u1-cafe-till"), s3 = w.steps[2], t3 = C.task(s3);
  const gold0 = K.store.state.governor.gold;
  [w.steps[0], w.steps[1], w.steps[3]].forEach((s) => C.recordCheck(s, { passed: true, total: 5, pass: 5 }));
  C.seeAnswer(s3);
  C.recordCheck(s3, { passed: false, total: 5, pass: 5 });
  assert(!st().tasks[s3].passAt, "a failed check records no pass");
  const before = JSON.stringify(t3.concepts.map((c) => st().proven[c] && st().proven[c].id));
  const out = C.recordCheck(s3, { passed: true, total: 5, pass: 5 });
  assert(st().tasks[s3].passAt, "the pass is recorded although the answer was opened");
  eq(st().tasks[s3].seenPass, true, "marked as passed with the answer seen");
  eq(JSON.stringify(t3.concepts.map((c) => st().proven[c] && st().proven[c].id)), before, "no skill proven by this step");
  eq(out.weekendDone, w.id, "the project finishes");
  eq(weekendPaid().length, 1, "and pays once");
  eq(K.store.state.governor.gold - gold0, w.reward.gold, "its reward");
  C.recordCheck(s3, { passed: true, total: 5, pass: 5 });
  eq(weekendPaid().length, 1, "passing again pays nothing");
});

step("B · See the answer on a weekend step says the step still counts", async () => {
  await fresh();
  const w = K.code.weekend("wp-u1-cafe-till");
  K.show("code", { page: "task", id: w.steps[2] }); await app.settle();
  const see = q("[data-ui~='code.see-answer']");
  assert(see, "the See the answer link");
  see.click(); await app.settle();
  const dlg = q("[data-ui~='ui.confirm'], [data-ui~='ui.dialog']");
  assert(dlg && /still counts toward the project/.test(dlg.textContent), "the confirm says so: " + (dlg && dlg.textContent.slice(0, 200)));
  assert(!/pays nothing now anyway/.test(dlg.textContent), "not the old words");
  const cancel = qa("button", dlg).find((b) => /Cancel/.test(b.textContent));
  if (cancel) cancel.click();
  await app.settle();
  eq(app.errors, [], "errors");
});

step("C · the const rule takes any constant and refuses a plain variable", () => {
  const t = K.code.task("wp-u1-cafe-till-3"), ok = (src) => t.rules.every((r) => r.test(src));
  ["const int percentage = 10;", "const int ServicePercent = 10;", "const decimal Service = 10m;", "const double pct = 10;", "    const   int  SERVICE_PERCENT=10;"]
    .forEach((s) => assert(ok(s), "accepts " + s));
  ["int percentage = 10;", "var percentage = 10;", "decimal service = 0.10m;"]
    .forEach((s) => assert(!ok(s), "refuses " + s));
  assert(/const int ServicePercent = 10/.test(t.rules[0].msg), "its message shows an example");
});

step("D · the editor says when live help is off and offers the download", async () => {
  const R = K.codeRun, real = R.runtime;
  R.runtime = () => Object.assign(real(), { state: "absent", wanted: false });
  K.show("code", { page: "task", id: K.code.tasksOf("1.1")[0].id }); await app.settle();
  await new Promise((r) => setTimeout(r, 0)); await app.settle();
  const live = q("[data-ui~='code.editor-live-off']");
  assert(live && !live.hidden, "the status bar says live help is off");
  assert(/Live help off/.test(live.textContent), "in words: " + (live && live.textContent));
  live.click(); await app.settle();
  assert(q("[data-ui~='code.runtime-dialog']"), "the runtime dialog opens (nothing downloads unasked)");
  const close = qa("[data-ui~='code.runtime-dialog'] button").find((b) => /Not now|Cancel|Close/.test(b.textContent));
  if (close) close.click(); else doc.dispatchEvent(new app.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await app.settle();
  R.runtime = () => Object.assign(real(), { state: "ready", wanted: true });
  K.show("code", { page: "task", id: K.code.tasksOf("1.1")[0].id }); await app.settle();
  await new Promise((r) => setTimeout(r, 0)); await app.settle();
  const live2 = q("[data-ui~='code.editor-live-off']");
  assert(live2 && live2.hidden, "with the runtime ready it is hidden");
  R.runtime = real;
  eq(app.errors, [], "errors");
});

step("D2 · a third miss shows your answer beside the right one and why; the session ends with a summary held all day (284, 285)", async () => {
  await fresh();
  const C = K.code, day = K.srs.todayISO(), st8 = st();
  st8.cards = {};
  ["u1-copy", "u1-charstr"].forEach((id) => { st8.cards[id] = { due: day, ivl: 1, ef: 2.5, reps: 0, lapses: 0, last: null, n: 1, grade: null }; });
  K.codeRun.run = () => Promise.resolve({ ok: true, stdout: "4 2\n" });
  const wait = async (sel) => { for (let i = 0; i < 40 && !q(sel); i++) await app.settle(); return q(sel); };
  K.show("code", { page: "retrieval", id: "u1-copy" }); await app.settle();
  const type = (t) => { q("[data-ui~='code.retrieval-card'] textarea").value = t; q("[data-ui~='code.retrieval-check']").click(); };
  for (let i = 1; i <= 3; i++) { type("wrong " + i); await app.settle(); await app.settle(); }
  assert(await wait("[data-ui~='code.retrieval-compare']"), "the comparison shows");
  assert(/wrong 3/.test(q("[data-ui~='code.retrieval-mine']").textContent), "your third answer");
  assert(/4 2/.test(q("[data-ui~='code.retrieval-right']").textContent), "the right one");
  assert(/^Why: ./.test(q("[data-ui~='code.retrieval-why']").textContent), "and why");
  const out = q("[data-ui~='code.retrieval-outcome']");
  assert(qa("button", out).some((b) => /^Reread 1\.3/.test(b.textContent)), "Reread");
  q("[data-ui~='code.retrieval-next']", out).click(); await app.settle();
  type("4 2"); await wait("[data-ui~='code.retrieval-finish']");
  q("[data-ui~='code.retrieval-finish']").click(); await app.settle();
  const end = q("[data-ui~='code.retrieval-end']");
  assert(end && /1 proven today/.test(end.textContent) && /1 to reread/.test(end.textContent), "the summary: " + (end && end.textContent));
  const paid = K.store.state.sessions.filter((e) => e.metrics && e.metrics.kind === "retrieval").reduce((a, e) => a + (e.award ? e.award.xp : 0), 0);
  assert(end.textContent.includes("+" + paid + " XP"), "what it paid: " + paid);
  assert(q("[data-ui~='code.retrieval-reread'] button", end) && q("[data-ui~='code.retrieval-onward']", end), "the lesson to reread and the next step");
  K.show("subject", "code"); await app.settle();
  assert(/✓ 1 proven today/.test(q("[data-ui~='code.retrieval-day']").textContent), "the desk holds it");
  K.show("code", { page: "retrieval" }); await app.settle();
  assert(q("[data-ui~='code.retrieval-end']"), "and so does the page");
  eq(app.errors, [], "errors");
});

step("E · Global Search finds no Kata, Daily 20 or Weekend step, while a lesson task stays found", async () => {
  const run = (qs) => new Promise((res) => { K.search.run(qs, (g, done) => { if (done) res(g); }); });
  const codeGroup = (g) => g.find((x) => x.id === "code");
  const T = app.window.KOS_CODE.TASKS;
  const all = Object.keys(T).map((id) => T[id]);
  const plain = new Set(all.filter((t) => !t.bank).map((t) => t.title));
  for (const bank of ["kata", "daily", "weekend"]) {
    const t = all.find((x) => x.bank === bank && x.title && !plain.has(x.title));
    assert(t, "a " + bank + " task with its own title");
    const g = codeGroup(await run(t.title));
    assert(!g || !g.items.some((i) => i.title === t.title), bank + " task '" + t.title + "' must not be in search");
  }
  const lesson = codeGroup(await run("Hello, Kurenai"));
  assert(lesson && lesson.items.some((i) => /Task/.test(i.sub)), "a lesson task is still found");
});

step("Z · boot JS <= 5,370,002 B; run_smoke finds smoke228", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) for (const x of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(x[1]);
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((x) => !/^https?:/.test(x) && x !== "js/env.local.js");
  const bytes = all.filter((x) => !held.has(x)).reduce((n, x) => n + fs.statSync(path.join(ROOT, x)).size, 0);
  assert(bytes <= 5370002, "boot JS must stay <= 5,370,002 B (smoke205): got " + bytes);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke228/.test(ls.stdout), "run_smoke --list finds smoke228");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 5).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE228 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE228 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();

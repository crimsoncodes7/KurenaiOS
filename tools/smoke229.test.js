/* smoke229 — a finished weekend project's completion page (asked for 13
   December 2026, kos-qol-17; js/modules/codedone.js, spaces.md 106).

     A · facts      KOS.codeDone.facts reads the steps' own records: first
                    time, checks, hints, answers opened; the areas to
                    improve name the step whose answer was opened, the step
                    that took many checks and the hints leaned on; a clean
                    run has none and its own congratulation
     B · page       a project not finished has no completion; a finished
                    one opens on it (the band, its four figures, areas to
                    improve, feedback, your code, what next) with the crumb
                    above the two columns so their first cards line up;
                    drawing writes nothing
     C · pack       one text with the project, every step's task, the
                    learner's figures and code (or that it is missing), no
                    hidden case, and the reflection only when ticked
     D · reply      a noisy reply reads (repaired), another project's or an
                    unknown step is refused and stores nothing; Add feedback
                    stores it on the project's record, shows it, and pays,
                    logs and proves nothing
     E · code       the download is every step's code under its heading
     Z · budget     boot JS ≤ 5,370,002 B with codedone lazy (page-code);
                    gen_lazy_index --check; run_smoke finds smoke229

   Run: node tools/smoke229.test.js */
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
const ID = "wp-u1-cafe-till";
async function fresh() {
  if (app && app.window) app.window.close();
  app = await boot({ eager: true, clock: "2026-12-13T15:00:00" });
  K = app.KOS; doc = app.document;
  await app.settle();
  eq(app.errors, [], "boot errors");
}
/* the café till finished: step 1 clean, step 2 five checks, step 3 the
   answer opened, step 4 two hints */
function finish(opts) {
  opts = opts || {};
  const st = K.store.state.code, w = K.code.weekend(ID), now = Date.now();
  w.steps.forEach((sid, i) => {
    st.tasks[sid] = opts.clean ? { tries: 1, hints: 0, seen: null, passAt: now - (4 - i) * 6e5, paid: true }
      : { tries: [1, 5, 2, 2][i], hints: [0, 0, 0, 2][i], seen: i === 2 ? now - 13e5 : null, passAt: now - (4 - i) * 6e5, paid: true };
  });
  st.weekend[ID] = { done: now, note: opts.note || "" };
}
const reply = (o) => "Sure, here is my review.\n```JSON\n" + JSON.stringify(Object.assign({ kos: "code-feedback/1", project: ID, model: "Claude",
  summary: "A tidy till that never loses a penny.", strengths: ["Whole pence in step 3"],
  steps: [{ step: ID + "-3", comment: "Good use of const.", suggestion: "Call it ServicePercent." }],
  improve: [{ skill: "casting", what: "Casts twice.", practice: "A kata on casting." }], next: "The ticket machine." }, o || {}), null, 2).replace(/\n}$/, ",\n}") + "\n```\nGood luck!";

step("boot", fresh);

step("A · the facts, the areas to improve and the congratulation", () => {
  finish();
  const D = K.codeDone, f = D.facts(ID);
  eq([f.total, f.passed, f.clean, f.checks, f.hints, f.seen], [4, 4, 1, 10, 2, 1], "the figures");
  eq(D.insights(f).map((i) => [i.kind, i.step.n]), [["tries", 2], ["seen", 3], ["hints", 4]], "one area for each step that needed it");
  assert(/read as studied, not proven/.test(D.insights(f)[1].text), "the opened answer says its skills are not proven");
  assert(/opened the answer/.test(D.cheer(f).body), "the congratulation points at the opened answer");
  /* opened after that step had passed (U5): it took nothing away */
  K.store.state.code.tasks[ID + "-3"].seen = Date.now();
  eq(D.facts(ID).seen, 0, "an answer opened after the pass is not held against it");
  finish({ clean: true });
  const g = D.facts(ID);
  eq([g.clean, D.insights(g).length], [4, 0], "a clean run has nothing to improve");
  eq(D.cheer(g).title, "First time, every step.", "and its own congratulation");
});

step("B · the page: completion only once finished, the columns aligned, drawing writes nothing", async () => {
  await fresh();
  K.show("code", { page: "weekend", id: ID }); await app.settle();
  assert(!q("[data-ui~='code.weekend-done']"), "not finished: no completion");
  const grid = q("[data-ui~='code.weekend-project']"), crumb = q(".k-cx-crumb");
  assert(crumb && !grid.contains(crumb), "the crumb sits above the two columns, so their first cards line up");
  finish({ note: "Step 3 was hardest." });
  const before = JSON.stringify(K.store.state);
  K.show("code", { page: "weekend", id: ID }); await app.settle();
  assert(q("[data-ui~='code.weekend-done']"), "the completion band");
  eq(qa("[data-ui~='code.weekend-stats'] [data-ui~='ui.stat']").length, 4, "four figures");
  eq(q("[data-ui~='code.weekend-project']").getAttribute("data-state"), "done", "the grid knows it is done");
  for (const ui of ["code.weekend-improve-card", "code.weekend-feedback", "code.weekend-code", "code.weekend-whatnext", "code.weekend-steps", "code.weekend-brief", "code.weekend-reflect"]) assert(q("[data-ui~='" + ui + "']"), ui + " drawn");
  eq(qa("[data-ui~='code.weekend-improve']").length, 3, "three areas to improve");
  assert(/paid/.test(q("[data-ui~='code.weekend-reward']").textContent), "the reward shown paid");
  eq(JSON.stringify(K.store.state), before, "drawing writes nothing (invariant 108)");
  eq(app.errors, [], "no errors");
});

step("C · the pack: the project, every step, the code, no hidden case, the reflection only when asked", () => {
  K.code.setDraft(ID + "-1", "Console.WriteLine(\"till\");");
  const D = K.codeDone, f = D.facts(ID), p = D.pack(f);
  assert(p.indexOf('<project id="' + ID + '"') >= 0, "the project");
  K.code.weekend(ID).steps.forEach((s) => assert(p.indexOf('<step id="' + s + '"') >= 0, "step " + s));
  assert(/Console\.WriteLine\(&quot;till&quot;\)|Console\.WriteLine\("till"\)/.test(p), "the learner's code");
  eq((p.match(/<code missing="yes" \/>/g) || []).length, 3, "the steps without code say so");
  assert(/answer_opened="yes"/.test(p) && /checks="5"/.test(p), "the learner's own figures");
  const hidden = K.code.task(ID + "-3").hidden.map((h) => h.out.split("\n").pop());
  assert(hidden.every((o) => p.indexOf(o) === -1 || K.code.task(ID + "-3").examples.some((e) => e.out.indexOf(o) >= 0)), "no hidden case");
  assert(p.indexOf("<reflection>") === -1, "no reflection unless ticked");
  assert(D.pack(f, { reflection: true }).indexOf("<reflection>Step 3 was hardest.</reflection>") >= 0, "the reflection when ticked");
  assert(p.indexOf("```json") >= 0 && /"project"/.test(p), "the answer format");
});

step("D · the reply: read, refused, stored on the record, paying nothing", async () => {
  const D = K.codeDone, f = D.facts(ID);
  const r = D.parse(reply(), f);
  assert(r.ok && r.warnings.some((w) => /repairs/.test(w)), "a noisy reply reads, repaired: " + JSON.stringify(r));
  eq(D.parse(reply({ project: "wp-u2-step-log" }), f).ok, false, "another project's reply is refused");
  const bad = D.parse(reply({ steps: [{ step: "wp-nope", comment: "x" }] }), f);
  assert(!bad.ok && /does not have/.test(bad.errors[0]), "an unknown step is refused");
  assert(D.parse(reply({ improve: [{ skill: "telepathy", what: "x" }] }), f).warnings.some((w) => /does not know/.test(w)), "an unknown skill is kept as text");
  eq(D.parse("no json here", f).ok, false, "no JSON, no feedback");
  /* through the page */
  K.show("code", { page: "weekend", id: ID }); await app.settle();
  const gov = JSON.stringify([K.store.state.governor.gold, K.store.state.governor.xp]), n = (K.store.state.sessions || []).length, proven = JSON.stringify(K.store.state.code.proven);
  const ta = q("[data-ui~='code.weekend-reply']");
  ta.value = reply({ project: "wp-u2-step-log" });
  q("[data-ui~='code.weekend-reply-add']").click(); await app.settle();
  assert(/another project/.test(q("[data-ui~='code.weekend-reply-status']").textContent), "the refusal is said");
  assert(!K.store.state.code.weekend[ID].feedback, "nothing stored on a refusal");
  q("[data-ui~='code.weekend-reply']").value = reply();
  q("[data-ui~='code.weekend-reply-add']").click(); await app.settle();
  const fb = K.store.state.code.weekend[ID].feedback;
  assert(fb && fb.summary === "A tidy till that never loses a penny." && fb.steps[0].step === ID + "-3", "stored on the project's record");
  assert(q("[data-ui~='code.weekend-feedback-shown']") && /Call it ServicePercent/.test(q("[data-ui~='code.weekend-feedback-shown']").textContent), "and shown");
  eq(JSON.stringify([K.store.state.governor.gold, K.store.state.governor.xp]), gov, "no XP or gold");
  eq((K.store.state.sessions || []).length, n, "no session");
  eq(JSON.stringify(K.store.state.code.proven), proven, "nothing proven");
  eq(app.errors, [], "no errors");
});

step("E · the download is every step's code under its heading", () => {
  const D = K.codeDone, txt = D.codeFile(D.facts(ID));
  K.code.weekend(ID).steps.forEach((s, i) => assert(txt.indexOf("// ===== Step " + (i + 1) + ": " + K.code.task(s).title) >= 0, "step " + (i + 1) + " heading"));
  assert(txt.indexOf("Console.WriteLine(\"till\");") >= 0, "the kept code");
  assert(/not kept on this device/.test(txt), "a missing step says so");
});

step("Z · boot JS <= 5,370,002 B with codedone lazy; run_smoke finds smoke229", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) for (const x of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(x[1]);
  assert(held.has("js/modules/codedone.js"), "codedone.js loads with the Code pages");
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((x) => !/^https?:/.test(x) && x !== "js/env.local.js");
  const bytes = all.filter((x) => !held.has(x)).reduce((n, x) => n + fs.statSync(path.join(ROOT, x)).size, 0);
  assert(bytes <= 5370002, "boot JS must stay <= 5,370,002 B (smoke205): got " + bytes);
  const li = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(li.status === 0, "gen_lazy_index --check: " + li.stdout + li.stderr);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke229/.test(ls.stdout), "run_smoke --list finds smoke229");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 5).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE229 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE229 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();

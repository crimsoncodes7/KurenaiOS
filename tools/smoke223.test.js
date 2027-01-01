/* Kurenai OS — smoke223.test.js
   Code · the katas bank (11 December 2026, branch code/katas).

     A · THE BANK. Every kata of the core units (1–6, Bridge B and, since
         24 December 2026, 7–9, 11 and 12: at least four each) is a task of the
         "kata" bank: kind algorithm or refactor, its unit, at least two
         concepts and its requires all known, its lesson the latest any of
         those skills comes from, two to four numbered parts in the
         statement, at least two examples and three hidden cases, three
         hints, a starter (a refactor's starter also carries rules), tier
         core or stretch, 20–35 minutes; every unit and Bridge B holds at
         least five (the interview ladder of module D3, 23 December 2026,
         holds ten a part and also uses the tier warm-up); no id is
         registered twice; the answers themselves are
         held to .NET by tools/cs_diff.mjs and run by smoke75
     B · THE PAGE. A learner who covered units 1–3 sees Today's kata from
         units 1–3, the same all day; no kata of unit 4 or later is listed,
         those units show a locked count; the quick drill is still offered;
         opening a kata goes to its task page, which goes back to Katas and
         says a kata pays nothing
     C · PROOF, NO PAY. Passing a kata proves its concepts, logs one "kata"
         session and moves no XP or gold; Today's kata then moves on, the
         bank lists it passed (data-state) and the desk's Katas tile counts it
     D · THE QUICK DRILL still records a run in state.code.katas, paying
         nothing
     Z · budget  boot JS at or below 5,370,002 B (the bank is not in boot),
         the lazy index current, run_smoke finds this

   Run: node tools/smoke223.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { boot } = require("./lib/app-harness");

const ROOT = path.resolve(__dirname, "..");
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }

let app, K, doc;
const q = (s, r) => (r || doc).querySelector(s);
const qa = (s, r) => Array.from((r || doc).querySelectorAll(s));
const UNITS = ["U1", "U2", "U3", "U4", "U5", "U6", "B"], LATER = ["U7", "U8", "U9", "U11", "U12"], LADDER = ["D3A", "D3B", "D3C"];
const unitOf = (id) => { const m = /^k-(u\d+|b|d3[abc])-/.exec(id); return m ? m[1].toUpperCase() : null; };

step("boot", async () => {
  app = await boot({ eager: true, clock: "2026-12-11T12:00:00" });
  K = app.KOS; doc = app.document;
  await app.settle();
  eq(app.errors, [], "boot errors");
});

step("A · every kata of the core units and the ladder is well formed", () => {
  const KC = window_KOS_CODE();
  const katas = K.code.bankTasks("kata");
  assert(katas.length >= 100, "the core bank's hundred katas (docs/code-plan.md §6): " + katas.length);
  const order = {};
  K.code.lessons().forEach((l, i) => { order[l.ref] = i; });
  const per = {};
  katas.forEach((t) => {
    const at = t.id + ": ";
    assert(/^k-(u([1-9]|11|12)|b|d3[abc])-[a-z0-9-]+$/.test(t.id), at + "id shape");
    const ladder = LADDER.includes(t.unit);
    assert((ladder || UNITS.includes(t.unit) || LATER.includes(t.unit)) && unitOf(t.id) === t.unit, at + "unit " + t.unit);
    per[t.unit] = (per[t.unit] || 0) + 1;
    assert(t.kind === "algorithm" || t.kind === "refactor", at + "kind");
    assert(t.tier === "core" || t.tier === "stretch" || (ladder && t.tier === "warm-up"), at + "tier");
    assert(t.minutes >= 20 && t.minutes <= 35, at + "minutes");
    assert((t.concepts || []).length >= 2, at + "at least two concepts");
    const skills = (t.concepts || []).concat(t.requires || []);
    skills.forEach((c) => assert(KC.CONCEPTS[c], at + "unknown skill " + c));
    const latest = skills.map((c) => KC.CONCEPTS[c].lesson).sort((a, b) => order[b] - order[a])[0];
    eq(t.lesson, latest, at + "its lesson is the latest of its skills'");
    if (ladder) eq((K.code.lessons().find((l) => l.ref === t.lesson) || {}).unit, t.unit, at + "its lesson is in its part");
    else eq(String(t.lesson).split(".")[0], t.unit === "B" ? "B" : t.unit.slice(1), at + "its lesson is in its unit");
    const ol = (t.statement || []).find((b) => b && b.ol);
    assert(ol && ol.ol.length >= 2 && ol.ol.length <= 4, at + "two to four numbered parts");
    assert((t.examples || []).length >= 2 && (t.hidden || []).length >= 3, at + "examples and hidden cases");
    assert((t.hints || []).length === 3 && t.answer && t.title, at + "hints, answer, title");
    assert(typeof t.starter === "string", at + "starter");
    if (t.kind === "refactor") assert((t.rules || []).some((r) => !r.test(t.starter)), at + "a refactor's starter breaks one of its rules");
    (t.rules || []).forEach((r) => assert(r.test(t.answer), at + "the answer keeps rule " + r.id));
    assert(!K.code.tasksOf(t.lesson).some((x) => x.id === t.id), at + "not one of its lesson's tasks");
  });
  UNITS.forEach((u) => assert((per[u] || 0) >= 5, u + " has at least five katas: " + (per[u] || 0)));
  LATER.forEach((u) => assert((per[u] || 0) >= 4, u + " has at least four katas: " + (per[u] || 0)));
  LADDER.forEach((u) => {
    const mine = katas.filter((t) => t.unit === u), n = (tier) => mine.filter((t) => t.tier === tier).length;
    if (mine.length) eq([n("warm-up"), n("core"), n("stretch")], [3, 5, 2], u + "'s ladder: three warm-ups, five middling, two hard");
    mine.forEach((t) => assert(/^\/\/ Pattern: [\s\S]*?\n\/\/ Cost: /.test(t.answer), t.id + ": its answer names its pattern and its cost"));
  });
  const dupes = (KC.DUPES || []).filter((d) => /k-/.test(d));
  eq(dupes, [], "no kata id registered twice");
});

/* the error decoder (24 December 2026): checked against .NET by
   tools/cs_errors_check.mjs; here, that every entry says both things and
   that the slips the in-app runner reports most are all explained */
step("A · the error decoder explains the everyday slips", () => {
  const E = window_KOS_CODE().ERRORS, ids = Object.keys(E);
  assert(ids.length >= 150, "about 150 entries: " + ids.length);
  ids.forEach((id) => {
    assert(E[id].plain && /[.;)>]$/.test(E[id].plain), id + ": plain words, a whole sentence");
    assert(E[id].usually, id + ": what usually causes it");
  });
  ["CS1513", "CS1026", "CS1003", "CS1012", "CS0664", "CS0177", "CS0201"].forEach((c) => {
    const x = K.codeRun.explain({ kind: "compile", code: c, line: 1, msg: "raw" });
    assert(x.plain && x.usually, c + " is explained on the error card");
  });
});
function window_KOS_CODE() { return app.window.KOS_CODE; }

/* U1–U3 covered: every page read and every listing run */
function cover(units) {
  K.code.lessons().filter((l) => units.includes(l.unit)).forEach((l) => {
    const n = K.code.evidence(l.ref).pages;
    for (let i = 0; i < n; i++) K.code.markPage(l.ref, i);
    K.code.listingsOf(l.ref).forEach((x) => K.code.markListing(l.ref, x.id));
  });
}

let todayId = null;
step("B · U1–U3 covered: today's kata is from U1–U3, U4+ only as locked counts", async () => {
  K.store.state.code = K.code.normalise({});
  cover(["U1", "U2", "U3"]);
  assert(K.code.studied("3.8") && !K.code.studied("4.1"), "U1–U3 covered, U4 not");
  K.show("code", { page: "kata" }); await app.settle();
  const today = q('[data-ui~="code.kata-today"]');
  assert(today, "Today's kata card");
  todayId = today.getAttribute("data-id");
  assert(todayId && ["U1", "U2", "U3"].includes(unitOf(todayId)), "today's kata is from U1–U3: " + todayId);
  const listed = qa('[data-ui~="code.kata-item"]').map((b) => b.getAttribute("data-id"));
  assert(listed.length >= 15, "the open katas are listed: " + listed.length);
  assert(listed.every((id) => ["U1", "U2", "U3"].includes(unitOf(id))), "no U4+ kata listed: " + listed.filter((id) => !/^k-u[123]-/.test(id)).join(","));
  ["U4", "U5", "U6", "B"].forEach((u) => {
    const col = q('[data-ui~="code.kata-unit"][data-unit="' + u + '"]');
    assert(col && /locked/.test(col.getAttribute("data-state")), u + " is locked");
    const lock = q('[data-ui~="code.kata-locked"]', col);
    eq(Number(lock && lock.getAttribute("data-count")), K.code.bankTasks("kata").filter((t) => t.unit === u).length, u + "'s locked count");
  });
  assert(q('[data-ui~="code.kata-start"]'), "the quick drill is still offered");
  /* the same all day */
  K.show("code", { page: "kata" }); await app.settle();
  eq(q('[data-ui~="code.kata-today"]').getAttribute("data-id"), todayId, "today's kata holds on a redraw");
  /* opening it: the task page, back to Katas, no pay */
  q('[data-ui~="code.kata-open"]').click(); await app.settle();
  assert(q('[data-ui~="code.task"]'), "the kata opens on the task page");
  assert(q('[data-ui~="code.back-katas"]'), "its crumb goes back to Katas");
  assert(/pays nothing/.test((q('[data-ui~="code.kata-note"]') || {}).textContent || ""), "it says a kata pays nothing");
  eq(K.code.quote(todayId).why, "kata", "the quote is no reward · kata");
});

step("C · a kata's pass proves its concepts, logs a kata session and pays nothing", async () => {
  const g = K.store.state.governor, xp0 = g.xp, gold0 = g.gold;
  const n0 = K.store.state.sessions.length;
  const t = K.code.task(todayId);
  const out = K.code.recordCheck(todayId, { passed: true, total: 3, pass: 3, results: [] });
  assert(out && out.proved && !out.pay, "proved, not paid: " + JSON.stringify(out));
  eq([g.xp, g.gold], [xp0, gold0], "no XP or gold moved");
  t.concepts.forEach((c) => assert(K.store.state.code.proven[c], "proves " + c));
  const added = K.store.state.sessions.slice(n0).filter((e) => e.type === "code" && e.metrics && e.metrics.kind === "kata" && e.metrics.id === todayId);
  eq(added.length, 1, "one kata session");
  const again = K.code.recordCheck(todayId, { passed: true, total: 3, pass: 3, results: [] });
  assert(!again.proved && !again.pay, "a re-run proves and pays nothing more");
  K.show("code", { page: "kata" }); await app.settle();
  const row = q('[data-ui~="code.kata-item"][data-id="' + todayId + '"]');
  assert(row && /passed/.test(row.getAttribute("data-state")), "the bank lists it passed");
  /* held for the day (283): done, with what it proved, and another offered */
  const held = q('[data-ui~="code.kata-today"]');
  eq(held.getAttribute("data-id"), todayId, "today's kata holds until the day ends");
  assert(/✓ Done today · Proven: /.test(q('[data-ui~="code.kata-done"]', held).textContent), "done, naming what it proved");
  q('[data-ui~="code.kata-another"]', held).click(); await app.settle();
  const next = (K.currentNav().arg || {}).id;
  assert(next && next !== todayId && /^k-u[123]-/.test(next), "Another kata opens another open one: " + next);
  /* that one passed with its answer opened (282): finished, not proven */
  const C = K.code, before = JSON.stringify(K.store.state.code.proven), n1 = K.store.state.sessions.length;
  q("[data-ui~='code.see-answer']").click(); await app.settle();
  const dlg = q("[data-ui~='ui.confirm'], [data-ui~='ui.dialog']");
  assert(/won't prove its skills/.test(dlg.textContent) && !/pays nothing now anyway/.test(dlg.textContent), "the dialog says what it costs");
  qa("button", dlg).find((b) => b.textContent === "See the answer").click(); await app.settle();
  const o2 = C.recordCheck(next, { passed: true, total: 3, pass: 3, results: [] });
  assert(o2.seen && !o2.proved && !o2.pay, "seen, neither proven nor paid: " + JSON.stringify(o2));
  eq(JSON.stringify(K.store.state.code.proven), before, "no skill proven");
  eq([g.xp, g.gold], [xp0, gold0], "still no pay");
  const e2 = K.store.state.sessions.slice(n1);
  assert(e2.length === 1 && e2[0].metrics.seen, "logged once as practice: " + JSON.stringify(e2.map((e) => e.metrics)));
  K.show("code", { page: "kata" }); await app.settle();
  const r2 = q('[data-ui~="code.kata-item"][data-id="' + next + '"]');
  assert(r2.getAttribute("data-state") === "seen" && /◐/.test(r2.textContent) && /answer opened/.test(r2.textContent), "a half tick in the bank");
  q('[data-ui~="code.kata-another"]').click(); await app.settle();
  assert([todayId, next].indexOf(K.currentNav().arg.id) < 0, "and neither comes back as the next kata");
  K.show("subject", "code"); await app.settle();
  const tile = qa("#main [data-ui~='study.analytics-tile']").find((x) => (q("[data-ui~='part.label']", x) || {}).textContent === "Katas");
  assert(tile && /1 kata passed/.test(tile.getAttribute("title") || ""), "the desk's Katas tile counts it: " + (tile && tile.getAttribute("title")));
});

step("D · the quick drill still records a run and pays nothing", async () => {
  const g = K.store.state.governor, xp0 = g.xp, gold0 = g.gold, before = K.code.katas().length;
  const d = K.code.kataDraw();
  assert(d.length === K.code.KATA_N, "a drill of five");
  K.code.recordKata({ right: 4, total: 5, secs: 300, refs: d.map((x) => x.ref) });
  eq(K.code.katas().length, before + 1, "the drill is recorded in state.code.katas");
  eq([g.xp, g.gold], [xp0, gold0], "it pays nothing");
  K.show("code", { page: "kata" }); await app.settle();
  assert(/4 \/ 5/.test(q('[aria-label="Past drills"]').textContent), "Past drills shows it");
});

step("Z · boot JS <= 5,370,002 B, the bank lazy, the lazy index current, run_smoke finds smoke223", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) for (const x of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(x[1]);
  assert(held.has("js/data/content/code-katas.js"), "the katas bank loads with content-code, not at boot");
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((x) => !/^https?:/.test(x) && x !== "js/env.local.js");
  const bytes = all.filter((x) => !held.has(x)).reduce((n, x) => n + fs.statSync(path.join(ROOT, x)).size, 0);
  assert(bytes <= 5370002, "boot JS must stay <= 5,370,002 B: got " + bytes);
  const gl = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(gl.status === 0, "gen_lazy_index --check: " + gl.stdout + gl.stderr);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke223/.test(ls.stdout), "run_smoke --list finds smoke223");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 5).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE223 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE223 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();

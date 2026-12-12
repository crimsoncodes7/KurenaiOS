/* Kurenai OS — smoke226.test.js
   Code: prerequisite locks (invariant 2, 12 December 2026).

     A · rule     U1 is open; U2 opens after U1, U3 after U2 (its list
                  starting with U1's unfinished lessons); a track or
                  deepening module after the units it needs
     B · finished  a unit counts as finished once every lesson has its notes
                  read, listings run and a task passed — covered alone is
                  not enough, and no retrieval is needed
     C · begun    a unit already begun stays open, and so does every core
                  unit before the furthest one begun; the units after it
                  stay locked
     D · desk     a locked unit card and stage-path square say "Opens after
                  …", open the lock dialog listing what is left (each row
                  opening its lesson) and do not navigate
     E · deep link  a lesson or one of its tasks in a locked unit draws the
                  lock panel and writes nothing; a Daily 20 bank task never
                  locks
     F · map      the curriculum map's rows carry the lock; its banner no
                  longer says every written unit opens now
     G · tracks   a track card carries the lock; its page says it opens once
                  its units are finished
     H · A-levels  never lock: lockFor is null and the lesson page draws
     Z · budget   boot JS ≤ 5,370,002 B; run_smoke finds smoke226

   Run: node tools/smoke226.test.js */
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

let app, K, doc, W;
const q = (s, r) => (r || doc).querySelector(s);
const qa = (s, r) => Array.from((r || doc).querySelectorAll(s));
async function fresh() {
  if (app && app.window) app.window.close();
  app = await boot({ eager: true, clock: "2026-12-12T10:00:00" });
  K = app.KOS; doc = app.document; W = app.window;
  await app.settle();
  eq(app.errors, [], "boot errors");
  K.store.state.code = K.code.normalise({});
}
const lessonsOf = (u) => K.code.lessons().filter((l) => l.unit === u);
function cover(units) {
  lessonsOf.call(null, units[0]);
  K.code.lessons().filter((l) => units.includes(l.unit)).forEach((l) => {
    const n = K.code.evidence(l.ref).pages;
    for (let i = 0; i < n; i++) K.code.markPage(l.ref, i);
    K.code.listingsOf(l.ref).forEach((x) => K.code.markListing(l.ref, x.id));
  });
}
function finish(units) {
  cover(units);
  K.code.lessons().filter((l) => units.includes(l.unit)).forEach((l) => {
    const t = K.code.tasksOf(l.ref)[0];
    if (t) K.code.recordCheck(t.id, { passed: true });
  });
}
const tick = () => new Promise((r) => setTimeout(r, 0));

step("boot", fresh);

step("A · U1 open; each unit after the one before; tracks after their needs", async () => {
  eq(K.code.lock("U1"), null, "U1 is open");
  const u2 = K.code.lock("U2");
  assert(u2 && u2.after === "U1", "U2 opens after U1: " + JSON.stringify(u2 && u2.after));
  eq(u2.need.length, lessonsOf("U1").length, "every U1 lesson is left");
  assert(/^1\.1 /.test(u2.need[0].label) && /read the notes/.test(u2.need[0].sub), "nearest first, saying what is missing: " + JSON.stringify(u2.need[0]));
  const u3 = K.code.lock("U3");
  assert(u3 && u3.after === "U2" && /^1\.1 /.test(u3.need[0].label), "U3 after U2, its list from U1's first lesson");
  eq(K.code.lock("B").after, "U6", "Bridge B after U6");
  eq(K.code.lock("U7").after, "Bridge B", "U7 after Bridge B");
  const t1 = K.code.lock("T1");
  assert(t1 && /U7/.test(t1.after) && /U11/.test(t1.after), "T1 after U7 and U11: " + t1.after);
  eq(K.code.lock("D6").after, "Bridge B", "D6 after Bridge B");
  eq(K.code.lock("1.4"), null, "a U1 lesson is open");
  assert(K.code.lock("2.1") && K.code.lock("2.1").after === "U1", "a lesson takes its unit's lock");
  eq(K.studyLock.lockFor("code", "3.2").after, "U2", "registered for the lesson page");
});

step("B · finished = read, run and a task passed; covered alone is not; no retrieval", async () => {
  cover(["U1"]); await tick();
  assert(K.code.lock("U2"), "covered but no task passed: still locked");
  eq(K.code.stats().current.ref, "1.1", "Continue points at the open lesson still to finish, not into locked U2");
  finish(["U1"]); await tick();
  eq(K.code.lock("U2"), null, "U1 finished: U2 opens");
  assert(K.code.lessons().filter((l) => l.unit === "U1").some((l) => !K.store.peekProgress("code", l.ref).check[3]), "with no retrieval done");
  eq(K.code.lock("U3").after, "U2", "U3 still waits for U2");
  assert(K.code.lock("U3").need.every((n) => /^2\./.test(n.label)), "its list is U2's lessons only now");
});

step("C · a unit begun stays open, and every core unit before it", async () => {
  await fresh();
  /* begun = a check earned or a task tried (a page glanced at is not) */
  K.code.markPage("5.1", 0); await tick();
  assert(K.code.lock("U5"), "a page glanced at does not begin a unit");
  K.code.recordCheck(K.code.tasksOf("5.1")[0].id, { passed: false }); await tick();
  ["U2", "U3", "U4", "U5"].forEach((u) => eq(K.code.lock(u), null, u + " open (U5 begun)"));
  eq(K.code.lock("U6").after, "U5", "U6 still locked");
  /* a track begun stays open */
  const part = K.code.units().find((u) => u.track === "T1");
  const l = K.code.lessons().find((x) => x.unit === part.ref);
  K.code.recordCheck(K.code.tasksOf(l.ref)[0].id, { passed: false }); await tick();
  eq(K.code.lock("T1"), null, "T1 begun: open");
});

step("D · desk: a locked card and square open the lock, not the unit", async () => {
  await fresh();
  finish(["U1"]);
  K.show("subject", "code"); await app.settle();
  const card = qa("[data-ui~='code.unit']").find((c) => /U3/.test(c.querySelector(".k-unit-ref").textContent));
  assert(/locked/.test(card.getAttribute("data-state")), "U3 card locked: " + card.getAttribute("data-state"));
  assert(/Opens after U2/.test(card.querySelector("[data-ui~='study.lock-foot']").textContent), "says what it opens after");
  assert(/locked, opens after u2/i.test(card.getAttribute("aria-label")), "and its name says so: " + card.getAttribute("aria-label"));
  const u2 = qa("[data-ui~='code.unit']").find((c) => /U2/.test(c.querySelector(".k-unit-ref").textContent));
  assert(!/locked/.test(u2.getAttribute("data-state") || ""), "U2 open");
  const hash = W.location.hash;
  card.click(); await app.settle();
  const dlg = q("[data-ui~='study.lock-dialog']");
  assert(dlg, "the lock dialog opens");
  eq(W.location.hash, hash, "no navigation");
  const rows = qa("[data-ui~='study.lock-need'] button", dlg);
  assert(rows.length >= 1 && /^2\.1 /.test(rows[0].textContent), "lists U2's lessons, the first a button: " + (rows[0] && rows[0].textContent));
  rows[0].click(); await app.settle();
  assert(!q("[data-ui~='study.lock-dialog']"), "the dialog closes");
  assert(/ref/.test(W.location.hash) && /2\.1/.test(W.location.hash), "and the lesson opens: " + W.location.hash);
  K.show("subject", "code"); await app.settle();
  const sq = qa("[data-ui~='code.path-unit']").find((b) => b.textContent === "U3");
  assert(sq && /locked/.test(sq.getAttribute("data-state")), "the U3 square is locked");
  sq.click(); await app.settle();
  assert(q("[data-ui~='study.lock-dialog']"), "the square opens the lock");
  q("[data-ui~='study.lock-close']").click(); await app.settle();
  eq(app.errors, [], "errors");
});

step("E · a deep link to a locked lesson or its task: the panel, nothing written", async () => {
  const before = JSON.stringify(K.store.state.ui.lastRef || {});
  K.show("ref", { subject: "code", ref: "3.2" }); await app.settle();
  const p = q("[data-ui~='study.lock-panel']");
  assert(p && /Opens after U2/.test(p.textContent), "the lock panel");
  assert(!q(".k-topic-title"), "no lesson drawn");
  eq(JSON.stringify(K.store.state.ui.lastRef || {}), before, "lastRef untouched");
  const t = K.code.tasksOf("3.2")[0];
  K.show("code", { page: "task", id: t.id }); await app.settle();
  assert(q("[data-ui~='study.lock-panel']"), "its task locks too");
  q("[data-ui~='study.lock-go']").click(); await app.settle();
  assert(/2\.1/.test(W.location.hash), "Go to opens the first lesson left: " + W.location.hash);
  const bank = K.code.bankTasks("daily").find((x) => K.code.lesson(x.lesson) && K.code.lesson(x.lesson).unit === "U4");
  K.show("code", { page: "task", id: bank.id }); await app.settle();
  assert(!q("[data-ui~='study.lock-panel']"), "a bank task never locks");
  eq(app.errors, [], "errors");
});

step("F · the curriculum map carries the lock", async () => {
  K.show("code", { page: "map" }); await app.settle();
  const rows = qa("[data-ui~='code.map-row']");
  const u3 = rows.find((r) => /Methods and scope/.test(r.textContent));
  assert(u3 && /locked/.test(u3.getAttribute("data-state")) && /Opens after U2/.test(u3.textContent), "U3's row is locked");
  assert(!/every written unit opens now/.test(q("#main").textContent), "the old banner is gone");
  assert(!/Recommended later/.test(q("#main").textContent), "no Recommended later");
  u3.click(); await app.settle();
  assert(q("[data-ui~='study.lock-dialog']"), "a locked row opens the lock");
  q("[data-ui~='study.lock-close']").click(); await app.settle();
});

step("G · a track card and page carry the lock", async () => {
  K.show("code", { page: "map" }); await app.settle();
  const t1 = qa("[data-ui~='code.branch']").find((b) => /T1/.test(b.textContent));
  assert(t1 && /locked/.test(t1.getAttribute("data-state") || "") && /Opens after/.test(t1.textContent), "T1's card is locked: " + (t1 && t1.getAttribute("data-state")));
  K.show("code", { page: "track", id: "T1" }); await app.settle();
  assert(/opens once every unit above is finished/.test(q("[data-ui~='code.track-lock']").textContent), "the page says so");
  eq(app.errors, [], "errors");
});

step("H · A-levels never lock", async () => {
  ["compsci", "maths", "it"].forEach((sid) => {
    const ref = Object.keys(K.hub.BYREF[sid] || {}).pop();
    eq(K.studyLock.lockFor(sid, ref), null, sid + " " + ref + " never locks");
  });
  const ref = Object.keys(K.hub.BYREF.compsci).pop();
  K.show("ref", { subject: "compsci", ref }); await app.settle();
  assert(!q("[data-ui~='study.lock-panel']") && q(".k-topic-title"), "a CS topic draws");
  eq(app.errors, [], "errors");
});

step("Z · boot JS <= 5,370,002 B; run_smoke finds smoke226", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) for (const x of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(x[1]);
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((x) => !/^https?:/.test(x) && x !== "js/env.local.js");
  const bytes = all.filter((x) => !held.has(x)).reduce((n, x) => n + fs.statSync(path.join(ROOT, x)).size, 0);
  assert(bytes <= 5370002, "boot JS must stay <= 5,370,002 B (smoke205): got " + bytes);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke226/.test(ls.stdout), "run_smoke --list finds smoke226");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 5).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE226 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE226 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();

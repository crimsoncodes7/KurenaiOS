/* Kurenai OS — smoke205.test.js
   December audit, Phase 3 Wave 1 (C1, fix/2026-12-wave1-c1): the 19 P1s
   Carbon gave this branch, each pinned to its finding.

     A · AG-32  an Undone tick counts for no badge
     B · AG-36  Route master counts routes only; the consent repair takes
                back what hours and percent earned (invariant 162's second
                recorded exception)
     C · GO-29 / GO-38  a title goal follows the title's syncId across a
                pull in another order; its Target is not offered
     D · CL-90  a Wishlist link follows the syncId; Mark purchased never
                writes to another title; a fold re-points the link
     E · DI-29  a first link sees Pacing hides, order and weekdays and the
                Daily Review's times as this device's own
     F · DI-30  a schedule whose question is gone takes no cap slot and is
                not counted; a lazy topic's is never judged gone
     G · CARBON-SWEEP2-1  a cold #/trace, #/oop and #/worked land on their
                lab (lazy boot), and the two paid labs stay locked
     H · CARBON-SWEEP2-4  the header bell mounts at boot with no bundle
                (Save-Data); subject.js left boot; the boot budget fell

   Run: node tools/smoke205.test.js */
"use strict";
const { boot } = require("./lib/app-harness");

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b));
}
function p(fn) { return new Promise((res, rej) => fn((err, out) => err ? rej(err instanceof Error ? err : new Error(String(err))) : res(out))); }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let app, K, doc;
async function fresh(opts) {
  if (app && app.window) app.window.close();
  app = await boot(Object.assign({ eager: true, clock: "2026-12-05T12:00:00" }, opts || {}));
  K = app.KOS; doc = app.document;
  await app.settle();
  eq(app.errors, [], "boot errors");
}
function lifetime() { return K.achievements.lifetime(); }
function views() { return new Promise((res) => K.achievements.list(res)); }
async function badge(id) { return (await views()).filter((v) => v.id === id)[0]; }

step("boot", async () => { await fresh(); });

/* ---------------- A · AG-32 ---------------- */
step("A · AG-32: a tick and its Undo, three times, counts for no badge", async () => {
  const before = lifetime();
  const r = K.reminders.add({ title: "Badge probe" });
  for (let i = 0; i < 3; i++) {
    const done = K.reminders.completeUndoable(r.id);
    assert(done && done.undo, "the tick is undoable");
    done.undo();
  }
  assert(!K.reminders.get(r.id).done, "the reminder is not done");
  const after = lifetime();
  eq(after.reminders, before.reminders, "reminders badge count");
  eq(after.todo, before.todo, "Done and dusted count");
  eq(after.gold, before.gold, "gold earned count");
  /* a kept tick still counts once */
  K.reminders.completeUndoable(r.id);
  eq(lifetime().reminders, before.reminders + 1, "a kept tick counts");
});

/* ---------------- B · AG-36 ---------------- */
step("B · AG-36: Route master reads routes only; the repair takes back the rest", async () => {
  await fresh();
  const add = (row) => p((cb) => K.mediadb.add(Object.assign({ module: "vn", status: "inProgress" }, row), cb));
  await add({ title: "Timed VN", progressMode: "time", playtimeHours: 40 });
  await add({ title: "Percent VN", progressMode: "percent", progressPercent: 80 });
  await add({ title: "Routed VN", progressMode: "routes", routes: [{ name: "A", cleared: true }, { name: "B", cleared: true }, { name: "C", cleared: false }] });
  const v = await badge("route-master");
  eq(v.value, 2, "Route master counts the two cleared routes only");
  /* a tier the old sum earned, and the badge on the showcase */
  const S = K.store.state;
  S.achievements.earned["route-master"] = { tier: 2, at: Date.now(), t: { 1: Date.now(), 2: Date.now() } };
  S.achievements.showcase = ["route-master"];
  K.store.save();
  const pv = await K.repairs.preview("route-master-units");
  assert(pv.needed, "the repair is due");
  eq([pv.summary.routes, pv.summary.tierBefore, pv.summary.tierAfter, pv.summary.offShowcase], [2, 2, 0, true], "the preview");
  /* never automatic: a consent repair */
  if (K.repairs.runAuto) await K.repairs.runAuto();
  eq(S.achievements.earned["route-master"].tier, 2, "runAuto leaves a consent repair alone");
  const no = await K.repairs.run("route-master-units", { approved: "not-the-hash" });
  assert(!no.ok, "a wrong approval is refused");
  const r = await K.repairs.run("route-master-units", { approved: pv.hash });
  assert(r.ok, "the repair ran: " + JSON.stringify(r));
  assert(!S.achievements.earned["route-master"], "Route master is not earned");
  eq(S.achievements.showcase.indexOf("route-master"), -1, "off the showcase");
  const again = await K.repairs.preview("route-master-units");
  assert(!again.needed, "settled");
  /* the card on the Wall */
  S.achievements.earned["route-master"] = { tier: 1, at: Date.now(), t: { 1: Date.now() } };
  delete S.repairs["route-master-units"];
  K.store.save();
  K.show("achievements", "sets");
  await app.settle(); await wait(50); await app.settle();
  assert(doc.querySelector("#main [data-ui~='ach.repair-routes']"), "the Wall offers the fix");
});

/* ---------------- C · GO-29 / GO-38 ---------------- */
async function vault2(module) {
  const a = await p((cb) => K.mediadb.add({ module: module, title: "Alpha " + module, status: "inProgress", progress: { current: 5, total: 24 } }, cb));
  const b = await p((cb) => K.mediadb.add({ module: module, title: "Beta " + module, status: "completed", progress: { current: 12, total: 12 } }, cb));
  return [a, b];
}
/* the same rows as a second device holds them, pulled in the other order:
   each title has the OTHER one's local id */
async function reorder(rows) {
  for (const r of rows) await p((cb) => K.mediadb.remove(r.id, cb));
  const ids = rows.map((r) => r.id).reverse(), out = [];
  for (let i = 0; i < rows.length; i++) {
    const copy = Object.assign({}, rows[i], { id: ids[i] });
    out.push(await p((cb) => K.mediadb.put(copy, cb)));
  }
  return out;
}
step("C · GO-29: a title goal follows its title's syncId; GO-38 no Target", async () => {
  await fresh();
  const [a, b] = await vault2("anime");
  const g = K.goals.add({ type: "finish-series", title: "Finish Beta anime", linkedEntryId: b.id, target: 12 });
  await app.settle(); await wait(20);
  eq(K.goals.get(g.id).linkedSyncId, b.syncId, "the goal stores the title's syncId");
  const [a2, b2] = await reorder([a, b]);
  assert(b2.id !== b.id && a2.id === b.id, "the ids swapped (" + a2.id + "," + b2.id + ")");
  const rows = await new Promise((res) => K.goals.compute((e, r) => res(r)));
  const row = rows.filter((x) => x.id === g.id)[0];
  eq([row._meta, row._current, row._target], ["Beta anime", 12, 12], "the goal still measures Beta");
  /* a legacy goal (an id only) whose id now names another title is
     re-linked by its title, not by the id */
  const legacy = K.goals.add({ type: "finish-series", title: "Finish Alpha anime", target: 24 });
  const live = K.store.state.goals.items.filter((x) => x.id === legacy.id)[0];
  live.linkedEntryId = b2.id; live.linkedSyncId = null;   /* the id of Beta here */
  const n = await new Promise((res) => K.mediaLink.migrate(res));
  assert(n >= 1, "migrated");
  eq(live.linkedSyncId, a2.syncId, "a legacy link is resolved by its title");
  /* GO-38: no Target stepper for a title goal */
  K.show("goals", { id: g.id });
  await app.settle();
  K.goalsUI.goalDialog(K.goals.get(g.id));
  await app.settle(); await wait(20);
  assert(doc.querySelector("[data-ui~='goal.target-follows']"), "the editor says the title's own total");
  assert(!doc.querySelector("[data-ui~='goal.link-box']") || doc.querySelector("[data-ui~='goal.link-chosen']"), "the picker shows the linked title");
  const chosen = doc.querySelector("[data-ui~='goal.link-chosen']");
  assert(chosen && /Beta anime/.test(chosen.textContent), "the picker opens on Beta (by syncId): " + (chosen && chosen.textContent));
  [...doc.querySelectorAll(".k-gl-ov, [data-ui~='goal.dialog']")].forEach((n) => n.remove());
});

/* ---------------- D · CL-90 ---------------- */
step("D · CL-90: a Wishlist link follows the syncId; a purchase never lands on another title", async () => {
  await fresh();
  const [a, b] = await vault2("books");
  const it = K.wishlist.add({ module: "books", title: "Beta books", linkedEntryId: b.id, physicalVolumeNumber: 3 });
  await app.settle(); await wait(20);
  eq(K.wishlist.get(it.id).linkedSyncId, b.syncId, "the item stores the syncId");
  const [a2, b2] = await reorder([a, b]);
  await new Promise((res) => K.mediaLink.migrate(res));
  eq(K.wishlist.forEntry(b2.id).map((x) => x.id), [it.id], "the vault editor's 'on your wishlist' marks Beta");
  eq(K.wishlist.forEntry(a2.id), [], "and not Alpha");
  K.wishlist.markPurchased(it.id);
  await new Promise((res) => K.wishlist.handoffPurchased(it.id, () => res()));
  const A2 = await p((cb) => K.mediadb.get(a2.id, cb)), B2 = await p((cb) => K.mediadb.get(b2.id, cb));
  assert(!(A2.physical && A2.physical.volumes && A2.physical.volumes.length), "Alpha is untouched");
  assert(B2.physical && B2.physical.volumes && B2.physical.volumes.some((v) => v.number === 3), "Beta got volume 3");
  /* a legacy link whose id names another title and whose title matches no
     row: never written through */
  const lone = K.wishlist.add({ module: "books", title: "Gamma books (no row)", physicalVolumeNumber: 1 });
  const L = K.store.state.wishlist.items.filter((x) => x.id === lone.id)[0];
  L.linkedEntryId = a2.id; L.linkedSyncId = null;
  K.wishlist.markPurchased(lone.id);
  const err = await new Promise((res) => K.wishlist.handoffPurchased(lone.id, (e) => res(e)));
  assert(err, "the handoff refuses an unverified link");
  const A3 = await p((cb) => K.mediadb.get(a2.id, cb));
  assert(!(A3.physical && A3.physical.volumes && A3.physical.volumes.length), "Alpha is still untouched");
  /* a fold re-points the link to the row kept */
  const moved = K.mediaLink.repoint({ syncId: b2.syncId, id: b2.id }, a2);
  assert(moved >= 1, "repointed");
  eq(K.wishlist.get(it.id).linkedSyncId, a2.syncId, "the link follows the kept row");
});

/* ---------------- E · DI-29 ---------------- */
step("E · DI-29: Pacing hides, order, weekdays and review times are user data", async () => {
  await fresh();
  const S = K.store.state, ud = () => K.cloudsync.userData(JSON.parse(JSON.stringify(S)));
  eq(ud(), null, "a pristine boot holds no user data");
  const rows = S.pacing.entries;
  for (const [k, v] of [["hidden", true], ["order", 5], ["day", 4]]) {
    const was = rows[2][k];
    rows[2][k] = v;
    eq(ud(), "pacing", "a row's " + k + " is the user's");
    rows[2][k] = was;
    eq(ud(), null, "and back to pristine without it");
  }
  K.dayReview.setConfig({ slots: { morning: { on: true, weekday: "06:30", weekend: "09:00" } } });
  eq(ud(), "dayReview.config", "a changed review time is the user's");
});

/* ---------------- F · DI-30 ---------------- */
step("F · DI-30: an orphaned question schedule is neither counted nor capped", async () => {
  await fresh();
  const S = K.store.state, Q = K.questions, t = K.srs.todayISO();
  const C = K.content.get("compsci", "4.5.2.1");
  assert(C && Array.isArray(C.quiz) && C.quiz.length >= 10, "4.5.2.1 has a quiz");
  Object.keys(S.srs).filter((k) => /^[qe]:/.test(k)).forEach((k) => delete S.srs[k]);
  const sched = { due: t, last: "2026-11-20", reps: 1, lapses: 0, s: 3, d: 5, ivl: 3, views: 1 };
  const keys = C.quiz.slice(0, 10).map((it, i) => Q.keyOf("quiz", "compsci", "4.5.2.1", it, i));
  keys.forEach((k) => { S.srs[k] = Object.assign({}, sched); });
  /* a question the clean-up removed: its key is in no list */
  const gone = "q:compsci:4.5.2.1:gone-999";
  assert(Q.parse(gone) && !Q.itemOf(gone), "the probe key names no question");
  S.srs[gone] = Object.assign({}, sched, { due: "2026-11-01" });
  const d = Q.dueToday(t);
  eq(d.by.compsci.due, 10, "the orphan is not counted");
  eq(d.total, 10, "every real question is served");
  eq(d.waiting, 0, "no real question waits behind the orphan");
  assert(S.srs[gone], "the orphan's schedule is kept");
});

/* ---------------- G · CARBON-SWEEP2-1 ---------------- */
step("G · CARBON-SWEEP2-1: cold lab routes land and the paid labs stay gated", async () => {
  if (app && app.window) app.window.close();
  for (const v of ["trace", "oop", "worked"]) {
    const lz = await boot({ lazy: true, clock: "2026-12-05T12:00:00" });
    try {
      await lz.settle();
      lz.window.location.hash = "#/" + v;
      lz.KOS.show(v);
      for (let i = 0; i < 6; i++) { await lz.settle(); await wait(20); }
      eq(lz.errors, [], v + ": errors");
      eq(lz.KOS.lazy.misses(), [], v + ": lazy misses");
      assert(/^#\/(trace|oop|worked)/.test(lz.window.location.hash), v + ": the route stays (" + lz.window.location.hash + ")");
      const main = lz.document.querySelector("#main");
      if (v !== "worked") {
        assert(main.querySelector("[data-ui~='gov.lock']"), v + ": locked for 0 gold");
        assert(lz.KOS.views[v].gated, v + ": the real view is gated");
      } else assert(main.textContent.trim().length > 0 && !main.querySelector("[data-ui~='home.page'], [data-ui~='home']"), "worked: the lab drew");
    } finally { lz.window.close(); }
  }
  app = null;
});

/* ---------------- H · CARBON-SWEEP2-4 and the boot headroom ---------------- */
step("H · CARBON-SWEEP2-4: the bell is at boot; a subject desk loads on first use", async () => {
  const fs = require("fs"), path = require("path"), ROOT = path.resolve(__dirname, "..");
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const held = new Set();
  for (const m of html.matchAll(/<template data-lazy="[^"]+">([\s\S]*?)<\/template>/g)) for (const x of m[1].matchAll(/src="([^"]+)"/g)) held.add(x[1]);
  assert(held.has("js/modules/subject.js"), "subject.js is lazy");
  assert(!held.has("js/modules/notifybell.js"), "the bell is at boot");
  const bootBytes = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1])
    .filter((s) => !/^https?:/.test(s) && s !== "js/env.local.js" && !held.has(s))
    .reduce((n, s) => n + fs.statSync(path.join(ROOT, s)).size, 0);
  assert(bootBytes <= 5390002 - 20000, "boot fell well below kos-qol-8's 5,390,002 B: " + bootBytes);
  const lz = await boot({ lazy: true, clock: "2026-12-05T12:00:00", before: (w) => {
    Object.defineProperty(w.navigator, "connection", { value: { saveData: true }, configurable: true });
  } });
  try {
    await lz.settle();
    const bell = lz.document.querySelector("#notify-mount [data-ui~='notify.bell']");
    assert(bell, "the bell is in the header before any bundle");
    eq(lz.KOS.lazy.ready("page-notifications"), false, "the feed is not loaded");
    bell.click();
    await lz.settle();
    assert(lz.document.querySelector("[data-ui~='notify.panel']"), "the bell's panel opens at boot");
    lz.KOS.show("subject", "compsci");
    for (let i = 0; i < 6; i++) { await lz.settle(); await wait(20); }
    eq(lz.errors, [], "errors");
    eq(lz.KOS.lazy.misses(), [], "lazy misses");
    assert(lz.KOS.lazy.ready("page-subject"), "the desk's bundle loaded on first use");
    assert(!lz.KOS.views.subject.lazyStandIn, "the real desk");
    assert(/^#\/subject/.test(lz.window.location.hash), "the route stays: " + lz.window.location.hash);
    lz.KOS.show("notifications");
    for (let i = 0; i < 6; i++) { await lz.settle(); await wait(20); }
    assert(lz.document.querySelector("#main [data-ui~='notify.row'], #main .k-empty, #main [data-ui~='ui.empty']"), "the full feed draws with the shared row");
    eq(lz.errors, [], "errors after the feed");
  } finally { lz.window.close(); }
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 4).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE205 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE205 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();

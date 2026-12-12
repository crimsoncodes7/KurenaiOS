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
     I · MG-51  a typed entry that adopted a statement row is known to the
                same month's OFX
     J · MG-60  the app's own CSV export, read back, is all already here
     K · MG-57  a pot move edited into a between-pots move is two rows
     L · CARBON-2-1  a selection is dropped when the filter changes
     M · GO-30  a restarted exam goal runs to its exam; one whose exam
                passed is linked to another instead
     N · GO-31  Restart on a week that runs from its start day keeps
                every recorded week
     O · CARBON-4-pre-7  a gold goal whose item was bought is reached
     P · JM-51  a graded exercise is locked: a second press neither
                repaints the verdict nor reports again
     Q · JM-41  the kana page: five Enters on one answer are one review
     R · JM-40  a checkpoint scores each question's first answer only
     S · MI-22 (SY-34)  a #/mind/cards run is one entry from its first
                rating, paid as it goes, picked up after a redraw or leaving
     T · MI-20  "One more card set" from the desk is its own entry and pay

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

/* smoke227: a checkpoint opens once its unit's lessons are finished — notes read, every example
   heard, the practice passed */
function finishJaUnit(K, W, uid) {
  const u = [].concat(...W.KOS_JA.STAGES.map((s) => s.units)).find((x) => x.id === uid);
  u.lessons.forEach((id) => {
    const pages = (K.ja.content(id) || {}).pages || [];
    pages.forEach((pg, i) => {
      K.ja.markPage(id, i);
      (pg.blocks || []).forEach((b) => {
        if (b.line) K.ja.markHeard(id, b.line.ja);
        if (b.pattern) K.ja.markHeard(id, b.pattern.eg);
        if (b.shadow) b.shadow.forEach((ln) => K.ja.markHeard(id, ln.ja));
      });
    });
    K.store.state.japanese.lessons[id].doneAt = K.store.state.japanese.lessons[id].doneAt || Date.now();
  });
  K.store.save();
}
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

/* ---------------- I–L · Money ---------------- */
const fs = require("fs"), path = require("path");
const MFIX = path.join(__dirname, "fixtures", "money");
function settled(promise) {
  return (async () => {
    let done = false, val, err;
    promise.then((v) => { done = true; val = v; }, (e) => { done = true; err = e; });
    for (let i = 0; i < 2000 && !done; i++) await app.settle();
    if (!done) throw new Error("a promise never settled");
    if (err) throw err;
    return val;
  })();
}
const mcb = (fn) => settled(new Promise((res, rej) => fn((e, v) => e ? rej(e) : res(v))));
const mread = (name) => K.money.csv.parse(K.money.csv.decode(new Uint8Array(fs.readFileSync(path.join(MFIX, name)))), name);
const mpreview = (parsed) => mcb((c) => K.money.csv.preview(parsed, K.money.csv.guess(parsed.header), {}, c));
const mall = async () => (await mcb((c) => K.money.exportAll(c))).tx;
async function mwipe() {
  await mcb((c) => K.money.importAll({ tx: [], del: [] }, c));
  K.store.state.money = K.money.normalise({});
  K.store.save();
}

step("I · MG-51: a typed entry that took the CSV's row is known to the OFX of the same month", async () => {
  await fresh();
  const M = K.money;
  await mwipe();
  await mcb((c) => M.addTx({ kind: "out", minor: 345, date: "2026-10-28", payee: "Heron Foods", cat: "food" }, c));
  const parsed = mread("midata-comma.csv");
  const pv = await mpreview(parsed);
  const heron = pv.rows.filter((r) => r.same)[0];
  assert(heron && heron.dupOf === "typed", "the CSV's Heron Foods row is the typed entry");
  await mcb((c) => M.csv.import(pv.rows, { file: parsed.fileName, format: parsed.format, closing: pv.closing }, c));
  const typed = (await mall()).filter((t) => t.src === "manual" && t.minor === 345)[0];
  assert(typed && typed.imp && typed.adopt, "the typed entry adopted the row");
  eq(typed.bank && typed.bank.date, "2026-10-29", "it keeps the bank's own day");
  const before = (await mall()).length;
  const ofx = await mpreview(mread("santander.ofx"));
  const row = ofx.rows.filter((r) => r.minor === 345)[0];
  assert(row && row.duplicate, "the OFX's Heron Foods is already here: " + JSON.stringify(row && { dup: row.duplicate, of: row.dupOf }));
  await mcb((c) => M.csv.import(ofx.rows, { file: "santander.ofx", format: "ofx" }, c));
  eq((await mall()).filter((t) => t.minor === 345).length, 1, "one £3.45 Heron Foods, not two");
  assert((await mall()).length <= before + 1, "only the row the OFX cut short can be new");
});

step("J · MG-60: the app's own CSV export, imported over the same data, is all already here", async () => {
  const M = K.money;
  await mwipe();
  await mcb((c) => M.addTx({ kind: "out", minor: 450, date: "2026-10-14", payee: "Greggs", cat: "food" }, c));
  const parsed = mread("midata-comma.csv");
  const pv = await mpreview(parsed);
  await mcb((c) => M.csv.import(pv.rows, { file: parsed.fileName, format: parsed.format, closing: pv.closing }, c));
  const stored = await mall();
  assert(stored.some((t) => t.imp && t.src === "csv"), "some entries came from the statement");
  const text = await mcb((c) => M.csv.export(null, null, c));
  const own = await mpreview(M.csv.parse(text, "kurenai.csv"));
  eq([own.rows.length, own.rows.filter((r) => !r.duplicate).length], [stored.length, 0], "every row of the export is already here");
  /* each stored entry is used once: the same file with one more line has exactly one new row */
  const extra = text + text.trim().split("\n").slice(-1)[0] + "\n";
  const twice = await mpreview(M.csv.parse(extra, "kurenai.csv"));
  eq(twice.rows.filter((r) => !r.duplicate).length, 1, "a second copy of a line is new");
});

step("K · MG-57: editing a pot move into a between-pots move updates it and adds one", async () => {
  const M = K.money;
  await mwipe();
  const laptop = M.addPot({ name: "Laptop" }), emergency = M.addPot({ name: "Emergency" });
  K.store.save();
  await mcb((c) => M.addTx({ kind: "transfer", minor: 4000, date: "2026-12-02", pot: emergency.id, dir: "in", payee: "" }, c));
  const t = (await mall())[0];
  K.show("money", "transactions");
  await app.settle();
  K.moneyUI.entryEditor(t);
  await app.settle();
  const from = doc.querySelector("select[aria-label='From']"), to = doc.querySelector("select[aria-label='To']");
  assert(from && to, "the move's From and To");
  eq(to.value, emergency.id, "To is Emergency");
  from.value = laptop.id; from.dispatchEvent(new app.window.Event("change", { bubbles: true }));
  doc.querySelector("[data-ui~='money.ed-save']").click();
  for (let i = 0; i < 20; i++) await app.settle();
  const rows = (await mall()).filter((x) => x.kind === "transfer").map((x) => [x.pot === laptop.id ? "laptop" : "emergency", x.dir, x.minor]).sort();
  eq(rows, [["emergency", "in", 4000], ["laptop", "out", 4000]], "two moves: out of Laptop, into Emergency");
  assert((await mall()).some((x) => x.syncId === t.syncId), "the edited entry is one of them");
  eq(app.errors, [], "errors");
});

step("L · CARBON-2-1: a selection made under one filter is dropped when the filter changes", async () => {
  const M = K.money;
  await mwipe();
  await mcb((c) => M.addTx({ kind: "out", minor: 100, date: "2026-12-01", payee: "Cafe", cat: "food" }, c));
  await mcb((c) => M.addTx({ kind: "out", minor: 200, date: "2026-12-02", payee: "Bus", cat: "transport" }, c));
  K.show("money", "transactions");
  for (let i = 0; i < 10; i++) await app.settle();
  const allBox = doc.querySelector("[data-ui~='money.tx-select-all']");
  assert(allBox, "Select all");
  allBox.checked = true; allBox.dispatchEvent(new app.window.Event("change", { bubbles: true }));
  assert(!doc.querySelector("[data-ui~='money.bulk']").hidden, "the bulk bar shows two selected");
  const cat = doc.querySelector("[data-ui~='money.tx-cat']");
  cat.value = "food"; cat.dispatchEvent(new app.window.Event("change", { bubbles: true }));
  for (let i = 0; i < 10; i++) await app.settle();
  assert(doc.querySelector("[data-ui~='money.bulk']").hidden, "another filter starts with nothing selected");
  cat.value = ""; cat.dispatchEvent(new app.window.Event("change", { bubbles: true }));
  for (let i = 0; i < 10; i++) await app.settle();
  eq([...doc.querySelectorAll("[data-ui~='money.tx-tick']")].filter((b) => b.checked).length, 0, "and back: still none");
  /* leaving the page and coming back is a new visit */
  doc.querySelector("[data-ui~='money.tx-select-all']").checked = true;
  doc.querySelector("[data-ui~='money.tx-select-all']").dispatchEvent(new app.window.Event("change", { bubbles: true }));
  K.show("home"); await app.settle();
  K.show("money", "transactions");
  for (let i = 0; i < 10; i++) await app.settle();
  assert(doc.querySelector("[data-ui~='money.bulk']").hidden, "a new visit starts with nothing selected");
  eq(app.errors, [], "errors");
});

/* ---------------- M–O · Goals ---------------- */
const gcompute = () => p((c) => K.goals.compute(c));
async function grow(id) { return (await gcompute()).filter((r) => r.id === id)[0]; }

step("M · GO-30: Restart on a missed exam goal is judged on its exam; a passed exam asks for another", async () => {
  await fresh();
  const G = K.goals;
  const ahead = K.exams.add({ title: "Winter mock", tier: "mock", subject: "compsci", date: "2026-12-20" }, { quiet: true });
  const past = K.exams.add({ title: "Past mock", tier: "mock", subject: "compsci", date: "2026-11-18" }, { quiet: true });
  const a = G.add({ type: "exam_papers_done", title: "3 papers before (by 20 Nov)", target: 3, startDate: "2026-11-01",
    links: { examId: ahead.id, subject: "compsci" }, params: { by: "2026-11-20" }, deadline: "2026-11-20" });
  const b = G.add({ type: "exam_papers_done", title: "2 papers before Past mock", target: 2, startDate: "2026-11-01",
    links: { examId: past.id, subject: "compsci" }, deadline: "2026-11-18" });
  eq([(await grow(a.id))._status, (await grow(b.id))._status], ["failed", "failed"], "both missed");
  eq([G.restartable(a.id).ok, G.restartable(b.id).ok], [true, false], "only the one whose exam is ahead can restart");
  const next = G.restart(a.id, { deadline: "2026-12-30" });
  eq([next.params.by, next.deadline, G.deadlineFor(next)], [undefined, "2026-12-20", "2026-12-20"], "its own By goes; it runs to the exam");
  eq((await grow(a.id))._status, "active", "and it is not missed again at once");
  eq(G.restart(b.id, {}), null, "the passed one does not restart");
  K.show("goals");
  for (let i = 0; i < 6; i++) await app.settle();
  const relink = doc.querySelector("[data-ui~='goal.relink']");
  assert(relink, "the Missed card offers Link to an exam for it");
  relink.click(); await app.settle();
  assert(doc.querySelector("[data-ui~='goal.link-dialog']"), "the link dialog opens");
  G.linkExam(b.id, ahead.id);
  eq((await grow(b.id))._status, "active", "linked to the coming exam it is live again");
  eq(app.errors, [], "errors");
});

step("N · GO-31: Restart on a week from its start day keeps every recorded week", async () => {
  const G = K.goals;
  const g = G.add({ type: "focus-hours", title: "Focus 2h a week (from Wed)", target: 2, repeat: "week", weekFrom: "start", startDate: "2026-10-14" });
  await gcompute();
  const before = Object.keys(G.get(g.id).outcomes).sort();
  assert(before.length >= 6, "six or more ended weeks judged: " + before.length);
  G.restart(g.id);
  const kept = Object.keys(G.get(g.id).outcomes).sort();
  eq(kept, before, "every week is still there after Restart");
  await gcompute();
  const after = Object.keys(G.get(g.id).outcomes).sort();
  eq(after.slice(0, before.length), before, "and after it is judged again");
  /* an ordinary edit keeps them too */
  G.update(g.id, { title: "Focus 2h a week" });
  eq(Object.keys(G.get(g.id).outcomes).sort().slice(0, before.length), before, "an edit keeps them");
  /* GO-04 still holds: a change of grid re-reads the history */
  G.update(g.id, { repeat: "month" });
  assert(Object.keys(G.get(g.id).outcomes).every((k) => k.length === 7), "a change to months keeps no week");
});

step("O · CARBON-4-pre-7: a gold goal whose item was bought is reached, never missed", async () => {
  const G = K.goals, gov = K.store.state.governor;
  const it = K.governor.catalog().filter((c) => c.price > 50 && !K.governor.owns(c.id))[0];
  assert(it, "an item to save for");
  const g = G.add({ type: "gov-gold", title: "Save gold for " + it.name, target: it.price, params: { item: it.id }, startDate: "2026-11-01", deadline: "2026-12-01" });
  gov.gold = 20;
  eq((await grow(g.id))._status, "failed", "not bought, short and past its deadline: missed");
  G.reopen(g.id);
  gov.owned = (gov.owned || []).concat([it.id]);
  const row = await grow(g.id);
  eq([row._status, row._current >= it.price, /owned/.test(row._meta || "")], ["completed", true, true], "bought: reached, at its price");
  K.show("goals", { id: g.id });
  for (let i = 0; i < 6; i++) await app.settle();
  assert(!/Open Shop/.test(doc.querySelector("#main").textContent), "Open Shop is not offered for an item you own");
  eq(app.errors, [], "errors");
});

/* ---------------- P–R · Japanese ---------------- */
const enter = (inp) => inp.dispatchEvent(new app.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
function seedKana(chars) {
  const j = K.store.state.japanese;
  j.facets = j.facets || {};
  chars.forEach((c) => { j.facets["k:" + c + "|R"] = { due: "2026-12-12", reps: 1, s: 1.2, d: 5, last: "2026-12-01" }; });
  K.store.save();
}

step("P · JM-51: a graded exercise is locked; a second press repaints nothing and reports nothing", async () => {
  await fresh();
  seedKana(["あ"]);
  const host = doc.createElement("div"); doc.body.appendChild(host);
  const ex = K.jaRun.exercise("k:あ|R");
  const got = [];
  K.jaRun.mount(host, ex, (r) => got.push(r.verdict));
  await app.settle();
  const inp = host.querySelector("[data-ui~='ja.answer']");
  inp.value = "a"; enter(inp);
  const said = host.querySelector("[data-ui~='ja.exercise-out']").textContent;
  inp.value = "zzq"; enter(inp);
  host.querySelector("[data-ui~='ja.check']").click();
  eq(got, ["correct"], "one report");
  eq(host.querySelector("[data-ui~='ja.exercise-out']").textContent, said, "the verdict is not repainted");
  assert(inp.disabled && host.querySelector("[data-ui~='ja.check']").disabled, "the answer and Check are locked");
  host.remove();
});

step("Q · JM-41: five Enters and two Checks on one kana are one review, one result, one Next", async () => {
  seedKana(["あ", "い", "う", "え", "お"]);
  const log0 = (await p((c) => K.reviewLog && K.reviewLog.all ? K.reviewLog.all(c) : c(null, []))).length;
  K.show("japanese", { page: "kana" });
  for (let i = 0; i < 4; i++) await app.settle();
  const host = doc.querySelector("[data-ui~='ja.kana-read']");
  assert(host, "the Read it card");
  const inp = host.querySelector("[data-ui~='ja.answer']");
  const ch = inp.getAttribute("aria-label").replace("Type the reading of ", "");
  const key = "k:" + ch + "|R", reps0 = K.store.state.japanese.facets[key].reps;
  inp.value = K.ja.item("k:" + ch).r;
  for (let i = 0; i < 5; i++) enter(inp);
  host.querySelector("[data-ui~='ja.check']").click(); host.querySelector("[data-ui~='ja.check']").click();
  await app.settle();
  eq(K.store.state.japanese.facets[key].reps - reps0, 1, "one review of the facet");
  assert(/^1 of \d+$/.test(doc.querySelector("[data-ui~='ja.kana-set'] .k-mono").textContent), "the set counts one");
  eq([...host.querySelectorAll("button")].filter((b) => /^Next/.test(b.textContent)).length, 1, "one Next");
  if (K.reviewLog && K.reviewLog.all) {
    const log1 = await p((c) => K.reviewLog.all(c));
    eq(log1.length - log0, 1, "one review-log row");
  }
  eq(app.errors, [], "errors");
});

step("R · JM-40: a checkpoint scores each question's FIRST answer; wrong then right is wrong", async () => {
  const cps = app.window.KOS_JA.CHECKPOINTS, id = cps["cp-H"] ? "cp-H" : Object.keys(cps)[0];
  finishJaUnit(K, app.window, cps[id].unit);
  const gov0 = Object.assign({}, K.store.state.governor);
  K.show("japanese", { page: "checkpoints", id: id }); await app.settle();
  const run = doc.querySelector("[data-ui~='ja.checkpoint-run']");
  assert(run, "the checkpoint runs");
  for (let n = 0; n < 80; n++) {
    const host = run.querySelector(".k-ja-run-host");
    if (!host) break;
    const choices = [...host.querySelectorAll(".k-ja-opts button")];
    if (choices.length) { choices.forEach((b) => b.click()); choices.reverse().forEach((b) => b.click()); }
    else {
      const skip = host.querySelector("[data-ui~='ja.type-instead']");
      if (skip) { skip.click(); await app.settle(); }
      const inp = host.querySelector("input");
      const label = inp.getAttribute("aria-label") || "";
      const ch = label.replace("Type the reading of ", "");
      const item = K.ja.item("k:" + ch);
      inp.value = "zzq"; enter(inp);
      if (item) { inp.value = item.r; enter(inp); enter(inp); }
    }
    await app.settle();
    const nexts = [...host.querySelectorAll("button")].filter((b) => /^Next/.test(b.textContent));
    eq(nexts.length, 1, "one Next on question " + (n + 1));
    nexts[0].click(); await app.settle();
  }
  const rec = K.store.state.japanese.checkpoints[id];
  assert(rec && rec.last, "the attempt is recorded");
  assert(Object.values(rec.last).every((v) => v <= 1), "no skill above 100%: " + JSON.stringify(rec.last));
  if (rec.last.R != null) eq(rec.last.R, 0, "Reading: every first answer was wrong");
  assert(!rec.passAt, "not passed");
  eq([K.store.state.governor.xp, K.store.state.governor.gold], [gov0.xp, gov0.gold], "nothing paid");
  eq(app.errors, [], "errors");
});

/* ---------------- S–T · Mind ---------------- */
const mindReviews = () => K.sessions.all().filter((e) => e.type === "mind" && e.metrics && e.metrics.kind === "reviews");
async function rateGood(n, wrap) {
  for (let i = 0; i < n; i++) {
    const card = doc.querySelector("[data-ui~='" + wrap + "'] [data-ui~='fc.card']");
    assert(card, "card " + (i + 1));
    card.click(); await app.settle();
    doc.querySelector("[data-ui~='fc.r'][data-kind='good']").click(); await app.settle();
  }
}
function seedMind(n) {
  K.store.state.mind = K.mind.normalise({});
  if (K.store.state.ui && K.store.state.ui.mind) delete K.store.state.ui.mind.daily;
  K.mind.concepts().slice(0, n).forEach((c) => K.mind.introduce(c.id, "2026-12-03"));
  K.store.save();
}

step("S · MI-22: a Mind card run is one entry from its first rating, paid as it goes, picked up after a redraw and a return", async () => {
  await fresh();
  seedMind(3);
  const due = K.mind.due("2026-12-05", true).length;
  assert(due >= 4, "four or more cards due: " + due);
  const xp0 = K.store.state.governor.xp;
  K.show("mind", { page: "cards" }); await app.settle();
  await rateGood(2, "mind.review-card");
  eq(mindReviews().length, 1, "one entry after two ratings, before any finish");
  eq([mindReviews()[0].metrics.cards, mindReviews()[0].metrics.done, K.store.state.governor.xp - xp0], [2, false, 2], "two cards, in progress, +2 XP");
  /* a redraw (SY-34) and leaving and coming back (a reload's path) keep the run */
  K.rerender(); await app.settle();
  assert(doc.querySelector("[data-ui~='mind.cards-resumed']"), "picked up after a redraw");
  K.show("home"); await app.settle();
  K.show("mind", { page: "cards" }); await app.settle();
  assert(doc.querySelector("[data-ui~='mind.cards-resumed']"), "picked up after coming back");
  eq(mindReviews().length, 1, "still one entry");
  const left = K.mind.due("2026-12-05", true).length;
  eq(left, due - 2, "the rated two are not asked again");
  await rateGood(left, "mind.review-card");
  assert(doc.querySelector("[data-ui~='mind.cards-done']"), "finished");
  const e = mindReviews()[0];
  eq([mindReviews().length, e.metrics.cards, e.metrics.done], [1, due, true], "one entry holds the whole run");
  const pay = Math.min(K.mind.REVIEW_CAP, due);
  eq([e.metrics.pay, e.award.xp, K.store.state.governor.xp - xp0], [pay, pay, pay], "paid once, by difference, under the cap");
  assert(!K.sessions.run.get("mind:cards"), "nothing left to pick up");
  eq(app.errors, [], "errors");
});

step("T · MI-20: One more card set from the desk is its own entry, paid, and a redraw keeps its place", async () => {
  seedMind(3);
  const ui = K.mind.ui();
  ui.daily = { day: "2026-12-05", step: "done", doneAt: Date.now(), parts: { reviews: true }, results: [{ key: "x", grade: 3 }], logged: true, paid: 4 };
  K.store.save();
  const n0 = mindReviews().length, xp0 = K.store.state.governor.xp;
  K.show("subject", "mind"); await app.settle();
  const more = doc.querySelector("[data-ui~='mind.daily-start']");
  assert(more && /One more card set/.test(more.textContent), "the desk offers One more card set");
  more.click(); await app.settle();
  await rateGood(1, "mind.daily-card");
  K.rerender(); await app.settle();
  eq(K.mind.ui().daily.results.length, 1, "a redraw keeps the set's rating");
  await rateGood(1, "mind.daily-card");
  for (let i = 0; i < 40 && doc.querySelector("[data-ui~='mind.daily-card'] [data-ui~='fc.card']"); i++) await rateGood(1, "mind.daily-card");
  for (let i = 0; i < 6; i++) await app.settle();
  eq(mindReviews().length, n0 + 1, "the extra set is its own entry");
  const e = mindReviews().pop();
  assert(e.metrics.cards >= 2 && e.award.xp === e.metrics.pay && e.metrics.pay > 0, "and it is paid: " + JSON.stringify(e.metrics));
  eq(K.store.state.governor.xp - xp0, e.metrics.pay, "XP moved by its pay");
  eq(K.mind.ui().daily.paid, e.metrics.pay, "its end screen names its own pay, not the first set's");
  eq(app.errors, [], "errors");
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

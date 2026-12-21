/* Kurenai OS — smoke252.test.js
   The state was replaced, and everything that remembers it reads it again
   (Phase 5; invariant 164a). And a badge that cannot be measured says so
   (invariant 163).

   A restore, a cloud document and another tab's write all replace the whole
   state under a page that is already open. Each used to refresh its own
   hand-kept list of things, and the lists disagreed. Now KOS.store.replaced
   sends one event, `kos-state-replaced` {kind, changed}, and each part that
   holds something listens.

     A · A RESTORE: the event comes once, after every store is in; the theme,
         the HUD and the rail's counts follow; the Files and ink indexes are
         read again and no page keeps its old place.
     B · A CLOUD DOCUMENT: the theme, the HUD and the counts follow; Files,
         ink and the pages' places, which it did not touch, are left alone.
     C · ANOTHER TAB's change does the same; a change to this device's own
         settings sends nothing.
     D · one listener that fails does not stop the others, and no caller
         keeps a list of its own again.
     E · a badge whose measure throws is in the console once, by name, and
         the others are still measured. In the seeded account none does.

   Run: node tools/smoke252.test.js                                       */
"use strict";
const fs = require("fs"), path = require("path");
const { IDBFactory } = require("fake-indexeddb");
const { boot, ROOT, sharedStorage, fakeLocks } = require("./lib/app-harness");
const { seedAccount } = require("./lib/seed");

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }

let app, K, w, d, late = 0;
const calls = [];
/* what a reader sees of the state outside the page */
const theme = (x) => x.document.documentElement.dataset.theme;
const rem = (x) => x.document.getElementById("pc-rem").textContent;
const hud = (x) => x.document.querySelector("#hud [data-ui~='gov.hud']").title;
const other = (t) => (t === "atelier-dawn" ? "kurenai" : "atelier-dawn");
function watch(x) {
  const log = [];
  x.window.addEventListener("kos-state-replaced", (e) => log.push(e.detail));
  return log;
}
/* the state as another device would have it: another theme, more gold and one more overdue reminder */
function changedDoc(x) {
  const doc = JSON.parse(JSON.stringify(x.KOS.store.state));
  doc.governor.theme = other(theme(x)); doc.governor.themeFollow = false; doc.governor.gold = 4321;
  const r = x.KOS.reminders.normalise({ title: "Late", due: "2026-09-20", done: false, listId: null }, {});
  r.id = "r-late-" + (++late); doc.reminders.items.push(r);
  return doc;
}

step("boot", async () => {
  app = await boot(); K = app.KOS; w = app.window; d = app.document;
  await seedAccount(app); await app.settle();
  K.show("reminders"); K.refreshHUD(); K.refreshRailCounters(); await app.settle();
  w.addEventListener("kos-files-index", () => calls.push("files"));
  const n = K.reminders.counts().sections;
  assert(n.overdue > 0, "the account has overdue reminders");
  eq(+rem(app), K.reminders.all().filter((x) => !x.done && x.due && x.due <= K.srs.todayISO()).length, "each reminder due by today is counted once, an overdue one too");
  assert(d.getElementById("pc-rem") && d.querySelector("#hud [data-ui~='gov.hud']"), "the parts are there");
});

step("A · a restore", async () => {
  await new Promise((r) => K.files.refresh(r)); await app.settle();
  await new Promise((r) => K.ink.ready(r));
  const was = { theme: theme(app), rem: +rem(app) || 0 };
  const file = JSON.parse(await new Promise((res, rej) => K.store.snapshotFull((e, s) => (e ? rej(e) : res(typeof s === "string" ? s : JSON.stringify(s))))));
  file.state = changedDoc(app);
  K.view.keep("smoke252", () => ({ at: 9 }));
  const log = watch(app); calls.length = 0;
  let atEvent = null;
  w.addEventListener("kos-state-replaced", () => { atEvent = K.store.state.governor.gold; }, { once: true });
  const report = await new Promise((res, rej) => K.store.importFull(new w.Blob([JSON.stringify(file)], { type: "application/json" }), (e, r) => (e ? rej(e) : res(r))));
  await app.settle();
  eq(log.map((x) => x.kind), ["restore"], "one event");
  assert(report.restoredSections.length > 3 && atEvent === 4321, "after the stores were restored");
  assert(theme(app) !== was.theme, "the theme follows");
  eq(+rem(app), was.rem + 1, "the rail's count follows");
  assert(/4,?321/.test(hud(app)), "the HUD follows: " + hud(app).slice(0, 120));
  assert(calls.includes("files"), "the Files index was read again");
  eq(K.view.keep("smoke252", () => ({ at: 1 })).at, 1, "no page keeps its old place");
});

step("B · a cloud document", async () => {
  const doc = changedDoc(app), log = watch(app), was = theme(app);
  doc.governor.gold = 7654;
  const n = +rem(app); calls.length = 0;
  K.view.keep("smoke252b", () => ({ at: 9 }));
  K.store.replaceState(doc); K.store.replaced("device", ["governor", "reminders"]);
  await app.settle();
  eq(log.map((x) => [x.kind, x.changed]), [["device", ["governor", "reminders"]]], "what moved is named");
  assert(theme(app) !== was && /7,?654/.test(hud(app)), "the theme and the HUD follow");
  eq(+rem(app), n + 1, "and the count");
  eq(calls.length, 0, "the Files index was not read again");
  eq(K.view.keep("smoke252b", () => ({ at: 1 })).at, 9, "a page keeps its place");
  assert(/replaced\("device", changed\)/.test(fs.readFileSync(path.join(ROOT, "js/core/cloudsync.js"), "utf8")), "the sync engine sends it");
});

step("C · another tab", async () => {
  const shared = sharedStorage(), idb = new IDBFactory(), locks = fakeLocks();
  const a = await boot({ localStorage: shared, indexedDB: idb, locks }), b = await boot({ localStorage: shared, indexedDB: idb, locks });
  shared.deliver(); await a.settle(); await b.settle();
  b.KOS.show("reminders"); b.KOS.refreshRailCounters(); await b.settle();
  const log = watch(b), was = theme(b), n = +rem(b) || 0;
  a.KOS.store.replaceState(changedDoc(a)); a.KOS.store.flush(); await a.settle();
  shared.deliver(); await b.settle();
  assert(log.length >= 1 && log.every((x) => x.kind === "tab"), "the other tab's change arrived: " + JSON.stringify(log));
  assert(theme(b) !== was, "the theme follows");
  assert(/4,?321/.test(hud(b)), "the HUD follows");
  eq(+rem(b), n + 1, "the count follows");
  log.length = 0;
  a.KOS.store.state.ui.smoke252 = 1; a.KOS.store.flush(); await a.settle(); shared.deliver(); await b.settle();
  eq(log.length, 0, "a change to the other tab's own settings says nothing");
});

step("D · one failure stops nothing, and nobody keeps a list", async () => {
  let after = 0;
  const bad = () => { throw new Error("smoke252: a listener that fails"); };
  w.addEventListener("kos-state-replaced", bad); w.addEventListener("kos-state-replaced", () => { after++; });
  K.store.replaced("device"); eq(after, 1, "the next listener ran");
  w.removeEventListener("kos-state-replaced", bad);
  ["js/modules/dataview.js", "js/core/cloudsync.js"].forEach((f) => assert(!/applyCosmetics|refreshRailCounters|ink\._reset|view\.forget/.test(fs.readFileSync(path.join(ROOT, f), "utf8")), f + " refreshes by hand again: listen for kos-state-replaced in the part itself"));
});

step("E · a badge that cannot be measured is named, once", async () => {
  const A = K.achievements, said = [], real = w.console.warn;
  w.console.warn = (...x) => { if (/^achievements:/.test(String(x[0]))) said.push(String(x[0])); };
  try {
    await new Promise((r) => { A.evaluate(null, r); app.settle(); });
    A.defs().forEach((x) => A.measureOne(x, A.makeCtx(), () => {}));
    await app.settle();
    eq(said, [], "every badge of the seeded account can be read");
    const got = [], broken = { id: "smoke252-broken", tiers: [1], v: () => { throw new Error("no such record"); } };
    A.measureOne(broken, A.makeCtx(), (v) => got.push(v)); A.measureOne(broken, A.makeCtx(), (v) => got.push(v));
    A.measureOne({ id: "smoke252-fine", tiers: [1], v: () => 3 }, A.makeCtx(), (v) => got.push(v));
    eq(got, [null, null, 3], "it counts as not yet, and the next one is measured");
    eq(said, ["achievements: smoke252-broken could not be measured"], "said once");
  } finally { w.console.warn = real; }
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); } catch (e) { failed++; console.log("  FAIL " + name + "\n       " + (e && e.stack || e).split("\n").slice(0, 4).join("\n       ")); }
  }
  console.log(failed ? "\nsmoke252: " + failed + " failed" : "\nsmoke252: all " + steps.length + " passed");
  process.exit(failed ? 1 : 0);
})();

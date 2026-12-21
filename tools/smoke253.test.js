/* Kurenai OS — smoke253.test.js
   The full backup, part by part (Phase 5). Written against the hand-written
   branches in store.js and passing there, before the parts moved into the
   store registry (js/core/stores.js): the registry must pass it unchanged.
   The table below is this suite's own on purpose, never read from the app.

     A · every part is in the backup, exactly as its own store exports it.
     B · round trip, both layouts: wipe, restore, every part back; the parts
         restored in one fixed order, the report's words, then the cloud told
         once and the restore announced once.
     C · an empty device's backup holds every part, empty, and replaces.
     D · each part in turn cannot be read: named, the others there; without
         `partial` the whole backup fails; its restore keeps this device's.
     E · each part in turn is not in the file: kept, never emptied.
     F · each part in turn will not restore: named, the others restored.
     G · each store in turn is unavailable: not in the file, and said on restore.
     H · version 1 and the oldest layout: the state alone, no store touched;
         anything else is refused.
     I · a checkpoint holds and gives back the same parts.
     J · no errors, no request.

   Run: node tools/smoke253.test.js */
"use strict";
const { boot } = require("./lib/app-harness");

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error(m + ":\n         got  " + String(x).slice(0, 600) + "\n         want " + String(y).slice(0, 600)); }

let app, K, w, canon;
async function wait(promise) {
  let done = false, val, err;
  promise.then((v) => { done = true; val = v; }, (e) => { done = true; err = e; });
  for (let i = 0; i < 4000 && !done; i++) await app.settle();
  if (!done) throw new Error("a promise never settled");
  if (err) throw err;
  return val;
}
const cb = (fn) => wait(new Promise((res, rej) => fn((e, v) => e ? rej(e) : res(v))));
const doc = (o) => new w.Blob([JSON.stringify(o)], { type: "application/json" });
const snap = (opts) => cb((c) => K.store.snapshotFull(c, opts));
const restore = (blob) => cb((c) => K.store.importFull(blob, c));
const text = (blob) => wait(new Promise((res) => { const r = new w.FileReader(); r.onload = () => res(r.result); r.readAsText(blob); }));

/* THE PARTS, in the order a restore takes them: the key in the file, the
   store, what the report calls it, how it counts it, what "kept" calls it,
   and an empty one as the file holds it */
const PARTS = [
  { key: "mediaEntries", at: () => K.mediadb, name: "media vault", did: (n) => "media vault (" + n + " entries)", kept: "the Collection", n: 3, empty: [] },
  { key: "attachments", at: () => K.attach, name: "attachments", did: (n) => "attachments (" + n + " files)", kept: null, n: 2, empty: [] },
  { key: "money", at: () => K.money, name: "money transactions", did: (n) => "money transactions (" + n + ")", kept: "money transactions", n: 2, empty: { tx: [], del: [], pics: [] } },
  { key: "reviews", at: () => K.reviewLog, name: "review log", did: (n) => "review log (" + n + " reviews)", kept: "the review log", n: 3, empty: [] },
  { key: "ink", at: () => K.ink, name: "handwriting", did: (n) => "handwriting (" + n + " pages)", kept: "handwriting", n: 2, empty: { docs: [], pages: [] } },
  { key: "creatives", at: () => K.creatives.files, name: "creative work", did: (n) => "creative work (" + n + " files)", kept: "creative work", n: 2, empty: { files: [] } },
  { key: "mind", at: () => K.mindJournal, name: "Mind's Journal", did: (n) => "Mind's Journal (" + n + " entries)", kept: "Mind's Journal", n: 2, empty: { entries: [], del: [] } },
  { key: "ledger", at: () => K.ledgerArchive, name: "older sessions", did: (n) => "older sessions (" + n + ")", kept: "older sessions", n: 2, empty: [] },
  { key: "jaMined", at: () => K.jaMined, name: "mined Japanese lines", did: (n) => "mined Japanese lines (" + n + ")", kept: "mined Japanese lines", n: 2, empty: [] },
  { key: "reports", at: () => K.reportStore, name: "saved reports", did: (n) => "saved reports (" + n + ")", kept: "saved reports", n: 2, empty: { reports: [], snapshots: [] } },
  { key: "attempts", at: () => K.attempts, name: "recorded attempts", did: (n) => "recorded attempts (" + n + ")", kept: "recorded attempts", n: 2, empty: [] }
];
const KEYS = PARTS.map((p) => p.key), STATE = "study & governor data";
const part = (k) => PARTS.find((p) => p.key === k);
const saidAll = (but) => [STATE].concat(PARTS.filter((p) => p.key !== but).map((p) => p.did(p.n)));
/* a part as it can be compared: the test's IndexedDB keeps no real bytes, so
   a file is compared by its record */
const plain = (k, v) => canon(k === "attachments" ? v.map((a) => { const o = Object.assign({}, a); delete o.blobBase64; delete o.unreadable; return o; }) : v);

/* what a device holds now, from the stores themselves */
async function held() {
  const out = {};
  for (const p of PARTS) {
    const v = await cb((c) => p.at().exportAll(c));
    if (p.key === "mediaEntries") { out.mediaEntries = v.entries; out.mediaKV = v.kv; } else out[p.key] = v;
  }
  return out;
}
async function same(want, m, but) {
  const now = await held();
  Object.keys(want).filter((k) => k !== but).forEach((k) => eq(plain(k, now[k]), plain(k, want[k]), m + ": " + k));
}
async function wipe() {
  for (const p of PARTS) await cb((c) => p.at().importAll(p.key === "mediaEntries" ? { entries: [], kv: [] } : p.empty, c));
}
/* watch every store's restore, the cloud's note and the announcement */
function watch() {
  const log = [], undo = [];
  PARTS.forEach((p) => ["importAll", "importBegin"].forEach((f) => {
    const s = p.at(), real = s[f];
    if (!real) return;
    s[f] = function () { log.push(p.key); return real.apply(this, arguments); };
    undo.push(() => { s[f] = real; });
  }));
  const note = K.cloudsync.noteRestore, heard = (e) => log.push("said:" + e.detail.kind);
  K.cloudsync.noteRestore = function () { log.push("cloud"); return note.apply(this, arguments); };
  w.addEventListener("kos-state-replaced", heard);
  undo.push(() => { K.cloudsync.noteRestore = note; w.removeEventListener("kos-state-replaced", heard); });
  return { log, undo: () => undo.forEach((u) => u()) };
}
async function stub(s, f, fn, during) { const real = s[f]; s[f] = fn; try { return await during(); } finally { s[f] = real; } }
/* a store answers later, as IndexedDB does */
const no = (c) => setTimeout(() => c(new Error("the disk said no")), 0);

let full, base, lines;
step("boot, and something in every store", async () => {
  app = await boot();
  K = app.KOS; w = app.window; canon = K.backup.canon;
  await app.settle();
  const at = w.Date.now(), S = K.store.state;
  S.progress["compsci:4.1.1.1"] = { status: "done", check: [true, true, false, false], rag: "g", note: "" };
  K.store.save();
  for (const [i, module] of ["anime", "books", "game"].entries()) await cb((c) => K.mediadb.add({ module, title: "Title " + i, status: "planned" }, c));
  await cb((c) => K.mediadb.setKV("hero.anime", { id: 1 }, c));
  for (const n of ["notes.pdf", "scan.png"]) await cb((c) => K.attach.add("compsci", "4.1.1", new w.File(["some bytes"], n, { type: "application/pdf" }), c));
  for (const amount of [500, 1250]) await cb((c) => K.money.addTx({ date: "2026-11-01", amount, kind: "out", cat: "food", payee: "A shop" }, c));
  await cb((c) => K.reviewLog.importAll([1, 2, 3].map((i) => ({ key: "compsci:4.1.1.1:" + i, g: i, ts: at - i * 1000, uid: "u" + i })), c));
  await cb((c) => K.ink.importAll({ docs: [{ key: "topic:compsci:4.1.1", pages: ["p1", "p2"], at }], pages: ["p1", "p2"].map((id) => ({ id, doc: "topic:compsci:4.1.1", items: [], at })) }, c));
  for (const id of ["w1", "doc:d1"]) await cb((c) => K.creatives.files.put(id, "Some words", c));
  await cb((c) => K.mindJournal.importAll({ entries: ["j1", "j2"].map((id) => ({ id, kind: K.mindJournal.KINDS[0], text: "A line", at, updatedAt: at })), del: [{ id: "gone", at }] }, c));
  await cb((c) => K.ledgerArchive.importAll([1, 2].map((id) => ({ id, ts: at - id, date: "2026-01-01", type: "todo", metrics: {} })), c));
  await cb((c) => K.jaMined.importAll(["m1", "m2"].map((id) => ({ id, text: "猫が好きです。", at })), c));
  await cb((c) => K.reportStore.importAll({ reports: ["week:2026-11-02", "week:2026-11-09"].map((id) => ({ id, kind: "week", start: id.slice(5), facts: {} })), snapshots: [{ id: "2026-11-02", takenAt: 1 }] }, c));
  await cb((c) => K.attempts.importAll(["a1a1a1a1", "b2b2b2b2"].map((uid) => ({ uid, title: "A paper", started: at, updatedAt: at })), c));
  await app.settle();
  full = await snap();
  base = await held();
  PARTS.forEach((p) => {
    const v = base[p.key], n = Array.isArray(v) ? v.length : (v.tx || v.pages || v.files || v.entries || v.reports).length;
    eq(n, p.n, "the fixture's " + p.key);
  });
});

step("A · every part is in the backup, exactly as its store exports it", async () => {
  eq(Object.keys(full).sort(), ["kos_backup_version", "exportedAt", "state", "mediaKV"].concat(KEYS).sort(), "the file's keys");
  eq(full.kos_backup_version, 2, "version 2");
  Object.keys(base).forEach((k) => eq(plain(k, full[k]), plain(k, base[k]), k));
  assert(full.mediaKV.some((r) => r.key === "hero.anime"), "the Collection's own settings");
  eq(canon(full.state), canon(K.store.state), "the state");
  const s = await snap({ files: false });
  eq([s.attachments, Object.keys(s).sort()], [[], Object.keys(full).sort()], "files: false leaves the list empty and nothing else out");
  lines = (await cb((c) => K.backupFile.write(c))).blob;
  const read = JSON.parse(await text(lines));
  eq(Object.keys(read).filter((k) => k !== "kos_layout").sort(), Object.keys(full).sort(), "the file written in lines holds the same");
  Object.keys(base).forEach((k) => eq(plain(k, read[k]), plain(k, base[k]), "in lines: " + k));
});

step("B · round trip, both layouts", async () => {
  for (const [what, blob] of [["one document", doc(full)], ["a line per file", lines]]) {
    await wipe();
    delete K.store.state.progress["compsci:4.1.1.1"];
    const eyes = watch();
    let r;
    try { r = await restore(blob); } finally { eyes.undo(); }
    eq(eyes.log, KEYS.concat("cloud", "said:restore"), what + ": each part once, in order, then the cloud, then the announcement");
    eq([r.restoredSections, r.missingSections, r.kept], [saidAll(), [], []], what + ": the report");
    await same(base, what);
    eq(K.store.state.progress["compsci:4.1.1.1"].status, "done", what + ": the state");
  }
});

step("C · an empty device's backup holds every part, empty, and replaces", async () => {
  await wipe();
  const none = await snap();
  PARTS.forEach((p) => eq(canon(none[p.key]), canon(p.empty), "empty " + p.key));
  const file = (await cb((c) => K.backupFile.write(c))).blob;
  for (const [what, blob, files] of [["one document", doc(none), "attachments (0 files)"], ["a line per file", file, "attachments (none in this backup; this device's removed)"]]) {
    await restore(doc(full));
    const r = await restore(blob);
    eq(r.restoredSections, [STATE].concat(PARTS.map((p) => p.key === "attachments" ? files : p.did(0))), what + ": the report");
    eq([r.missingSections, r.kept], [[], []], what + ": nothing missing or kept");
    const now = await held();
    PARTS.forEach((p) => eq(canon(now[p.key]), canon(p.empty), what + ": emptied " + p.key));
  }
  await restore(doc(full));
  await same(base, "and the full one brings it back");
});

step("D · each part in turn cannot be read", async () => {
  for (const p of PARTS) {
    const s = p.at();
    let one, err = null, inLines;
    await stub(s, "exportAll", no, async () => {
      one = await snap({ partial: true });
      try { await snap(); } catch (e) { err = e; }
      if (p.key !== "attachments") inLines = await cb((c) => K.backupFile.write(c));
    });
    if (p.key === "attachments") await stub(s, "exportEach", (i, done) => no(done), async () => { inLines = await cb((c) => K.backupFile.write(c)); });
    const lost = [{ part: p.key, reason: "the disk said no" }];
    eq([one.missing, inLines.missing], [lost, lost], p.key + " is named, in both");
    eq(err && err.message, "the disk said no", p.key + ": without partial there is no backup");
    KEYS.filter((k) => k !== p.key).forEach((k) => eq(plain(k, one[k]), plain(k, base[k]), p.key + " lost, still there: " + k));
    for (const [what, blob] of [["one document", doc(one)], ["a line per file", inLines.blob]]) {
      const r = await restore(blob);
      eq(r.missingSections, [p.key + " (not in this backup: the disk said no)"], p.key + ", " + what + ": the restore says so");
      eq(r.kept, p.kept ? [p.kept] : [], p.key + ", " + what + ": kept");
      eq(r.restoredSections, saidAll(p.key), p.key + ", " + what + ": the others restored");
    }
    await same(base, p.key + " lost: this device's own stays");
  }
});

step("E · each part in turn is not in the file", async () => {
  for (const p of PARTS) {
    const less = Object.assign({}, full);
    delete less[p.key];
    const r = await restore(doc(less));
    eq([r.restoredSections, r.missingSections, r.kept], [saidAll(p.key), [], p.kept ? [p.kept] : []], "no " + p.key + ": the report");
    await same(base, "no " + p.key + ": kept");
  }
  const kv = Object.assign({}, full); delete kv.mediaKV;
  eq((await restore(doc(kv))).restoredSections, saidAll(), "a Collection without its settings still restores");
  eq((await held()).mediaKV, [], "with none");
  await restore(doc(full));
});

step("F · each part in turn will not restore", async () => {
  for (const p of PARTS) {
    const r = await stub(p.at(), "importAll", (v, c) => no(c), () => restore(doc(full)));
    eq([r.restoredSections, r.missingSections, r.kept], [saidAll(p.key), [p.name + " (error: the disk said no)"], []], p.key + ": the report");
    await same(base, p.key + " failed");
  }
  const r = await stub(K.attach, "importBegin", no, () => restore(lines));
  eq([r.restoredSections, r.missingSections], [saidAll("attachments"), ["attachments (error: the disk said no)"]], "in lines, the file store");
});

step("G · each store in turn is unavailable", async () => {
  for (const p of PARTS) {
    let s, r, l;
    await stub(p.at(), "available", () => false, async () => { s = await snap(); r = await restore(doc(full)); l = await restore(lines); });
    if (Array.isArray(p.empty) && /mediaEntries|attachments/.test(p.key)) eq(s[p.key], [], p.key + ": an empty list, as it always was");
    else assert(!(p.key in s), p.key + ": not in the file");
    assert(!s.missing, p.key + ": and not called unreadable");
    for (const x of [r, l]) eq([x.restoredSections, x.missingSections, x.kept], [saidAll(p.key), [p.name + " (IndexedDB unavailable)"], []], p.key + ": the restore says so");
    await same(base, p.key + " unavailable");
  }
});

step("H · version 1, the oldest layout, and what is not a backup", async () => {
  const state = JSON.parse(JSON.stringify(full.state));
  const NOT = ["media vault (not in this backup — re-sync from AniList/VNDB to restore)", "attachments (not in this backup — attach files again manually)"];
  for (const [what, o] of [["version 1", { kos_backup_version: 1, state }], ["no version", { state }], ["the state itself", state]]) {
    delete K.store.state.progress["compsci:4.1.1.1"];
    const eyes = watch();
    let r;
    try { r = await restore(doc(o)); } finally { eyes.undo(); }
    eq([r.restoredSections, r.missingSections, r.kept, r.from], [[STATE], NOT, [], null], what + ": the report");
    eq(eyes.log, ["said:restore"], what + ": no store touched");
    eq(K.store.state.progress["compsci:4.1.1.1"].status, "done", what + ": the state is back");
    await same(base, what);
  }
  for (const bad of [{ hello: 1 }, [], { state: { hello: 1 } }, { state: null }]) {
    let err = null;
    try { await restore(doc(bad)); } catch (e) { err = e; }
    eq(err && err.message, "Not a Kurenai OS backup file", "refused: " + JSON.stringify(bad));
  }
  let err = null;
  try { await restore(new w.Blob(["not json"])); } catch (e) { err = e; }
  assert(err, "and so is anything that does not read");
  await same(base, "nothing changed");
});

step("I · a checkpoint holds and gives back the same parts", async () => {
  eq(K.backup.PARTS.slice().sort(), ["state", "mediaKV"].concat(KEYS).sort(), "its parts");
  const cp = await wait(K.backup.checkpoint("smoke253"));
  assert(cp.ok, "taken: " + cp.reason);
  await wipe();
  const r = await wait(K.backup.restore(cp.id));
  eq([r.restoredSections, r.missingSections, r.kept], [saidAll(), [], []], "the report");
  await same(base, "back from the checkpoint");
});

step("J · no errors, no request", async () => {
  eq(app.errors, [], "no error");
  assert(!app.fetches.length, "no request: " + app.fetches.slice(0, 3).join(", "));
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 5).join("\n       ")); }
  }
  console.log(failed ? "smoke253: " + failed + " failed" : "smoke253: all " + steps.length + " passed");
  process.exit(failed ? 1 : 0);
})();

/* Kurenai OS — smoke219.test.js
   The December audit's final batch, agent C: the cloud merge, attempts'
   sync, the Archive's words and figures, notification bodies, the Books
   mirror's wording and Mind's card run.

     A · DI-31   the Wall's showcase merges whole: two devices reordering the
                 same six ids never double one badge and drop another
     B · DI-32   a deleted attempt stays deleted through the sync that sends
                 its tombstone (the pull's overlap re-delivers the row), and a
                 deletion made while an upload is in flight keeps its
                 tombstone for the next run
     C · AP-24   Settings › Storage's 'First page' runs from navigation to the
                 first page DRAWN: on a route that waits for its bundles the
                 mark comes once the stand-in is replaced, not at kos-interactive
     D · AA-32   in a review account (Empty, Sample) Backup & Restore's cloud
                 card and fact say sync is off here, never the developer's
                 env set-up note or 'not set up'
         AA-33   'This account on this device' sums this namespace's state
                 and databases (KOS.stores.size), never the origin's estimate
     E · AA-39   Reset everything names the checkpoints card on Backup &
                 Restore, and Storage's Checkpoints row opens it
         AA-90   a restore keeps this device's own 'last backup', never the
                 one the file carries
     F · AA-34   a kept notice names its day: a calendar alert's body, an
                 exam's start-by, its eve and exam season never say 'today',
                 'tomorrow' or 'N days away'
     G · CL-50   a Manga mirror pull counts as 'kept' only a row it protects
                 (AniList's, with your volumes), never a shelf-only or
                 unlinked Book that was never AniList's
     Z · budget  boot JS at or below 5,370,002 B (smoke205), the lazy index
                 current, run_smoke finds this

   Run: node tools/smoke219.test.js */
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
async function fresh(opts) {
  if (app && app.window) app.window.close();
  app = await boot(Object.assign({ eager: true, clock: "2026-12-05T12:00:00" }, opts || {}));
  K = app.KOS; doc = app.document; W = app.window;
  await app.settle();
  eq(app.errors, [], "boot errors");
}

step("boot", async () => { await fresh(); });

/* ---------------- A · DI-31 ---------------- */
step("A · DI-31: the showcase is one ordered leaf in the merge", () => {
  const wrap = (sc) => ({ achievements: { v: 1, earned: {}, months: {}, showcase: sc } });
  const m = (b, l, r) => K.cloudmerge.merge(wrap(b), wrap(l), wrap(r)).doc.achievements.showcase;
  eq(m(["a", "b", "c"], ["b", "a", "c"], ["a", "c", "b"]), ["b", "a", "c"], "both reordered: local's order whole, no doubled id");
  eq(m(["a", "b", "c", "d"], ["b", "a", "c", "d"], ["a", "b", "d", "c"]), ["b", "a", "c", "d"], "four ids: local whole");
  eq(m(["a", "b", "c"], ["a", "b", "c"], ["c", "b", "a"]), ["c", "b", "a"], "only remote moved: remote");
  eq(app.errors, [], "errors");
});

/* ---------------- B · DI-32 ---------------- */
const cbp = (fn) => new Promise((res, rej) => fn((e, v) => (e ? rej(e) : res(v))));
step("B · DI-32: a deleted attempt is not pulled back, and an in-flight deletion keeps its tombstone", async () => {
  const A = K.attempts, rows = new Map(); let n = 0, during = null;
  const ts = () => "2026-12-05T11:59:" + String(n++).padStart(2, "0") + ".000Z";
  A._setCloudApi({
    since(stamp, offset, done) {
      const list = [...rows.values()].filter((r) => !stamp || r.updated_at > stamp).sort((x, y) => (x.updated_at < y.updated_at ? -1 : 1));
      done(null, list.slice(offset, offset + 200));
    },
    upsert(batch, done) {
      batch.forEach((r) => rows.set(r.uid, Object.assign({}, r, { updated_at: ts() })));
      if (during) { const f = during; during = null; f().then(() => done(null, [])); } else done(null, []);
    }
  });
  const sync = () => cbp((c) => A.syncCloud(c));
  const count = async () => (await cbp((c) => A.list({}, c))).length;
  const realIn = K.cloud.signedIn, realUid = K.cloud.userId;
  try {
    await cbp((c) => K.mediadb.setKV("attempts.del", [], () => c(null)));
    const t = Date.now();
    const mk = (title) => { const u = A.begin({ kind: "paper", title: title, started: t, parts: [{ id: "1", marks: 4 }] }); A.open(u, "1", t + 1000); A.end(u, t + 9000); return u; };
    const a = mk("One");
    for (let i = 0; i < 20; i++) await app.settle();
    K.cloud.signedIn = () => true; K.cloud.userId = () => "u219";
    await sync(); await sync();
    assert(rows.has(a), "the attempt went up");
    await cbp((c) => A.remove(a, c));
    eq(await count(), 0, "deleted here");
    await sync();
    eq(await count(), 0, "the sync that sends the tombstone does not pull the row back");
    assert(rows.get(a).data_json.deleted, "the tombstone reached the server");
    /* a deletion while the upload is in flight */
    const b = mk("Two"), c2 = mk("Three");
    for (let i = 0; i < 20; i++) await app.settle();
    during = () => cbp((c) => A.remove(c2, c));
    await sync();
    const tomb = await cbp((c) => K.mediadb.getKV("attempts.del", c));
    eq((tomb || []).map((x) => x.uid), [c2], "the in-flight deletion keeps its tombstone");
    await sync();
    assert(rows.get(c2).data_json.deleted, "and it travels on the next run");
    eq((await cbp((c) => A.list({}, c))).map((r) => r.uid), [b], "only Two is left");
  } finally { K.cloud.signedIn = realIn; K.cloud.userId = realUid; A._setCloudApi(null); }
  eq(app.errors, [], "errors");
});

/* ---------------- C · AP-24 ---------------- */
step("C · AP-24: 'First page' is timed from navigation to the page drawn, after its bundles", async () => {
  const seen = [];
  const lz = await boot({ lazy: true, clock: "2026-12-05T12:00:00", before: (w) => {
    w.history.replaceState(null, "", "#/exams");
    const waits = () => !!w.document.querySelector("#main [data-ui~='lazy.wait']");
    w.performance.mark = (n) => { seen.push(["mark", n, waits()]); };
    w.performance.measure = (n, a, b) => { seen.push(["measure", n, a, b]); };
  } });
  for (let i = 0; i < 12 && !seen.some((x) => x[1] === "kos-first-page"); i++) await lz.settle();
  const at = (k, n) => seen.findIndex((x) => x[0] === k && x[1] === n);
  assert(at("mark", "kos-interactive") >= 0 && seen[at("mark", "kos-interactive")][2], "#/exams still waits for its bundles at kos-interactive: " + JSON.stringify(seen));
  assert(at("mark", "kos-first-page") > at("mark", "kos-interactive"), "kos-first-page comes after: " + JSON.stringify(seen));
  eq(seen[at("mark", "kos-first-page")][2], false, "and only once the stand-in is replaced");
  eq(seen[at("measure", "kos-first-page")].slice(2), [undefined, "kos-first-page"], "measured from navigation (time 0)");
  assert(lz.document.querySelector("[data-ui~='exams.page'], #main *:not([data-ui~='lazy.wait'])"), "the page drew");
  eq(lz.errors, [], "errors");
  lz.window.close();
  /* Storage prints the first page, not script time */
  const src = fs.readFileSync(path.join(ROOT, "js/modules/storage.js"), "utf8");
  assert(/"First page, this start" \}\), el\("span", \{ class: "k-mono", text: secs\(tm\.first\)/.test(src), "Storage's row reads tm.first");
});

/* ---------------- D · AA-32, AA-33 ---------------- */
step("D · AA-32/AA-33: a review account's cloud card says off here; the size is this account's own", async () => {
  await fresh();
  const realSt = W.navigator.storage;
  Object.defineProperty(W.navigator, "storage", { configurable: true, value: { estimate: () => Promise.resolve({ usage: 77.4e6, quota: 1e9 }) } });
  try {
    K.dataMode.mode = "empty";
    K.show("data"); for (let i = 0; i < 8; i++) await app.settle();
    const card = q("[data-ui~='archive.cloud-card']");
    assert(card, "the cloud card draws");
    assert(/off in the Empty account/.test(card.textContent), "the card says sync is off here: " + card.textContent);
    assert(!/env\.example|env\.local|Not set up/.test(card.textContent), "no developer set-up note: " + card.textContent);
    const keep = q("[data-ui~='archive.keep']").textContent;
    assert(/Cloud syncoff in this account/.test(keep), "the fact says off here: " + keep);
    assert(!/not set up/.test(keep), "never 'not set up'");
    /* AA-33: the account's own bytes */
    let tot = JSON.stringify(K.store.state).length;
    for (const r of K.stores.list()) tot += await cbp((c) => K.stores.size(r.id, c));
    for (let i = 0; i < 8; i++) await app.settle();
    const facts = qa("[data-ui~='archive.keep'] .k-bk-facts > div, [data-ui~='archive.keep'] div").map((d) => d.textContent);
    const line = facts.find((t) => /^This account on this device/.test(t));
    assert(line, "the fact is labelled for this account: " + facts.join(" | "));
    assert(!/77/.test(line), "never the origin's estimate: " + line);
    const want = K.ui.bytes(tot), got = line.replace("This account on this device", "");
    assert(got === want || Math.abs(parseFloat(got) - parseFloat(want)) <= 0.2, "the state and databases summed: " + got + " vs " + want);
  } finally {
    K.dataMode.mode = "";
    if (realSt) Object.defineProperty(W.navigator, "storage", { configurable: true, value: realSt }); else delete W.navigator.storage;
  }
  K.show("data"); for (let i = 0; i < 6; i++) await app.settle();
  assert(!/off in the Empty account/.test(q("[data-ui~='archive.cloud-card']").textContent), "on 'mine' the card is the usual one");
  K.show("home"); await app.settle();
  eq(app.errors, [], "errors");
});

/* ---------------- E · AA-39, AA-90 ---------------- */
step("E · AA-39/AA-90: the checkpoints are named where they are; a restore keeps this device's last backup", async () => {
  const src = fs.readFileSync(path.join(ROOT, "js/modules/dataview.js"), "utf8");
  assert(!/Archive › Storage/.test(src), "Backup & Restore no longer sends the reader to Storage for the checkpoints");
  assert((src.match(/Checkpoints on this device/g) || []).length >= 3, "the reset dialog and its failure name the checkpoints card");
  K.show("storage"); for (let i = 0; i < 10 && !q("[data-ui~='storage.checkpoints-open']"); i++) await app.settle();
  const open = q("[data-ui~='storage.checkpoints-open']");
  assert(open, "Storage's Checkpoints row has its way there");
  open.click(); for (let i = 0; i < 6; i++) await app.settle();
  assert(/#\/data/.test(W.location.hash) && q("[data-ui~='archive.checkpoints']"), "it opens Backup & Restore at the checkpoints: " + W.location.hash);
  /* AA-90: the file carries an older stamp; this device's own stays */
  const mine = Date.parse("2026-12-04T09:00:00Z"), theirs = Date.parse("2026-10-25T08:16:00Z");
  K.store.state.ui.lastBackupAt = mine; K.store.save();
  const snap = await cbp((c) => K.store.snapshotFull(c));
  snap.state.ui.lastBackupAt = theirs; snap.exportedAt = "2026-11-26T20:51:00Z";
  const pr = cbp((c) => K.store.importFull(new W.Blob([JSON.stringify(snap)], { type: "application/json" }), c));
  for (let i = 0; i < 6; i++) await app.settle();
  await pr;
  eq(K.store.state.ui.lastBackupAt, mine, "this device's own last backup is kept");
  K.store.state.ui.lastBackupAt = undefined; K.store.save();
  const snap2 = await cbp((c) => K.store.snapshotFull(c));
  snap2.state.ui.lastBackupAt = theirs;
  const pr2 = cbp((c) => K.store.importFull(new W.Blob([JSON.stringify(snap2)], { type: "application/json" }), c));
  for (let i = 0; i < 6; i++) await app.settle();
  await pr2;
  assert(!K.store.state.ui.lastBackupAt, "a device that never exported is not told it did");
  K.show("home"); await app.settle();
  eq(app.errors, [], "errors");
});

/* ---------------- F · AA-34 ---------------- */
step("F · AA-34: notification bodies name the day, never a relative word", async () => {
  const REL = /\btoday\b|\btomorrow\b|days? away/i;
  const today = K.srs.todayISO(), t1 = K.srs.addDays(today, 1);
  const ev = K.calendar.addEvent({ title: "Probe exam", type: "exam", date: today, time: "14:00", alerts: [60] });
  const ev2 = K.calendar.addEvent({ title: "Probe event", type: "event", date: t1, time: "09:30", alerts: [1440] });
  const from = Date.parse("2026-12-04T00:00:00"), to = Date.parse("2026-12-07T00:00:00");
  const cal = K.calendar.forecast(from, to, "08:00").filter((x) => /Probe/.test(x.title));
  eq(cal.length, 2, "both alerts are forecast: " + JSON.stringify(cal));
  cal.forEach((x) => assert(!REL.test(x.body), "a calendar body names the day: " + x.body));
  assert(cal.some((x) => /Exam · Sat 5 Dec, 14:00/.test(x.body)), "the exam's day and time: " + cal.map((x) => x.body));
  /* the exam notices: a start-by today, a topic test tomorrow */
  const a = K.exams.add({ title: "Probe mock", subject: "compsci", kind: "mock", date: K.srs.addDays(today, 20), time: "09:00", refs: [] });
  K.exams.update ? K.exams.update(a.id, { startBy: today }) : (a.startBy = today);
  const tt = K.exams.add({ title: "Probe test", subject: "maths", kind: "test", tier: "topic_test", date: t1, time: "10:00", refs: [] });
  K.store.save();
  const ns = K.exams.notices(today).filter((n) => n.id.indexOf(a.id) >= 0 || n.id.indexOf(tt.id) >= 0);
  assert(ns.some((n) => /:startby:/.test(n.id)), "the start-by notice: " + JSON.stringify(ns));
  assert(ns.some((n) => /:eve$/.test(n.id)), "the eve notice: " + JSON.stringify(ns));
  ns.forEach((n) => { assert(!REL.test(n.title) && !REL.test(n.body), "an exam notice names the day: " + n.title + " — " + n.body); });
  assert(ns.some((n) => /Sat 5 Dec/.test(n.body)), "the start-by day: " + ns.map((n) => n.body));
  K.calendar.deleteEvent && (K.calendar.deleteEvent(ev.id), K.calendar.deleteEvent(ev2.id));
  eq(app.errors, [], "errors");
});

/* ---------------- G · CL-50 ---------------- */
step("G · CL-50: the Books mirror's 'kept' counts only rows it protects", async () => {
  await fresh();
  const add = (e) => cbp((c) => K.mediadb.add(e, c));
  const pulled = (id, title) => ({ module: "books", title: title, status: "inProgress", progress: { current: 3, total: 12 }, score: 0, genres: [],
    dates: { started: null, finished: null }, externalIds: { anilistId: id, malId: null }, syncSource: "anilist", lastSyncedAt: Date.now() });
  const mirror = (list) => cbp((c) => K.mediadb.bulkUpsert(list, K.media.mirrorOpts("books"), c));
  await add(pulled(70001, "On AniList"));
  await add(Object.assign(pulled(70002, "Dropped from AniList, my volumes"), { physical: { owned: true, volumes: [{ number: 1 }] } }));
  await add({ module: "books", title: "Shelf only", physical: { owned: true, volumes: [{ number: 1 }] } });
  await add({ module: "books", title: "Hand-added, nothing else" });
  const r1 = await mirror([pulled(70001, "On AniList")]);
  eq([r1.kept, r1.removed], [1, 0], "only the AniList row kept for its volumes is 'kept': " + JSON.stringify(r1));
  const r2 = await mirror([pulled(70001, "On AniList")]);
  eq(r2.kept, 1, "and a pull that changes nothing says the same, not the shelf: " + JSON.stringify(r2));
  const titles = (await cbp((c) => K.mediadb.query({ module: "books" }, c))).map((r) => r.title).sort();
  eq(titles, ["Dropped from AniList, my volumes", "Hand-added, nothing else", "On AniList", "Shelf only"], "the shelf is untouched (91)");
  eq(app.errors, [], "errors");
});

/* ---------------- Z · the boot budget ---------------- */
step("Z · boot JS <= 5,370,002 B, the lazy index current, run_smoke finds smoke219", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) for (const x of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(x[1]);
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((x) => !/^https?:/.test(x) && x !== "js/env.local.js");
  const bytes = all.filter((x) => !held.has(x)).reduce((n, x) => n + fs.statSync(path.join(ROOT, x)).size, 0);
  assert(bytes <= 5370002, "boot JS must stay <= 5,370,002 B (smoke205): got " + bytes);
  const gl = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(gl.status === 0, "gen_lazy_index --check: " + gl.stdout + gl.stderr);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke219/.test(ls.stdout), "run_smoke --list finds smoke219");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 5).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE219 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE219 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();

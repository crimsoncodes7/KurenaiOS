/* Kurenai OS — smoke215.test.js
   Phase 3 Wave 2, agent C: Japanese, Mind, Code, the Archive, the Error
   Log, render lifecycles and the VN routes fixes.

     A · JM-42   a checkpoint in progress asks before ANY way out (a rail
                 tap, history Back, the ✕), Stay keeps the answers, and a
                 finished or untouched one leaves without asking
     B · JM-44   a lesson's inspector 'Due now' and its Reviews tab agree with
                 the review queue: a facet buried by its sibling reviewed
                 today reads 'tomorrow', never 'due'
     C · MI-21   Mind's card runs (#/mind/cards, the Daily 15) offer no
                 Restart, and a review entry counts each card once, its
                 last rating (finishReviews and syncReviews)
     D · MI-24   an unfinished lesson's Cards tab shows its deck and rates
                 nothing (no schedule, no First retrieval); a finished
                 lesson's Study is ONE paid Mind review entry from its first
                 rating, no Restart, and its end card names the Daily 15
     E · CO-39   a SQLite (or full runtime) still loading when a run's boot
                 watchdog fires is NOT killed: the run says it is still
                 loading, Try again reuses the same worker, and once it is
                 ready the run answers; a worker that answers failed is
                 replaced
     F · CO-40   live help never starts the full runtime from the wish alone:
                 with its cache emptied (only the manifest left) an assist
                 answers null and makes no worker, and Code settings says
                 'Not on this device'; with every file cached it starts
     G · AA-30   a backup made with no archived sessions, mined lines,
                 Reports or attempts carries those parts EMPTY, and restoring
                 it empties this device's; a part absent (an older file)
                 still keeps this device's own
     H · AA-31   restoring a backup REPLACES the recorded attempts: one
                 recorded after the backup is gone, a live recorder the
                 backup does not hold stops, and an empty backup part
                 empties the store
     I · AA-38   Storage's per-database size counts a stored binary's own
                 bytes (a 1 MB buffer measures at least 1 MB)
     J · CARBON-1-4  the Error Log joins the rest of the app: global search
                 finds an entry by its notes and opens it; the Assistant
                 lists, adds and resolves mistakes, each write with Undo; the
                 restore tally counts logged mistakes; two devices' mistake
                 types merge as a set; Turn into flashcard has an Undo that
                 removes the card and unlinks it
     K · CARBON-SWEEP2-3  render-scoped listeners end with the page: a Run
                 button's runner-status listener (left without running), the
                 runtime dialog's on Escape, #/data's cloud status and
                 kos-sidesync listeners, the Mind run's keydown and the
                 Daily 15's pagehide, and the flashcard engine's keydown on a
                 touch session where no key ever comes
     L · AG-36   Route master counts cleared routes on every VN, whatever its
                 progress counts by (chapters, time, percent), legacy
                 {name, done: true} included, and 0 on a VN with no routes;
                 the consent repair reads the same count
     M · routes  a legacy {name, done: true} route reads cleared in the
                 routes progress and the +1 route action, and the
                 Assistant's vn_update_routes can unclear it
     M2 · after the merge: vnProgress reads a legacy done route; the exam
                 room's timers and wake lock end with the page
                 (CARBON-SWEEP2-3); Files' Share passes {share: true} (EX-61)
     N · budget  boot JS at or below 5,370,002 B (smoke205), once (main 5,367,993 B less the
                 wave's 213 B), the lazy index current, run_smoke finds this

   Run: node tools/smoke215.test.js */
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
function p(fn) { return new Promise((res, rej) => fn((err, out) => err ? rej(err instanceof Error ? err : new Error(String(err))) : res(out))); }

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

/* ---------------- A · JM-42 ---------------- */
async function answerOne(run) {
  const host = q(".k-ja-run-host", run);
  const choices = qa(".k-ja-opts button", host);
  if (choices.length) choices[0].click();
  else {
    const skip = q("[data-ui~='ja.type-instead']", host);
    if (skip) { skip.click(); await app.settle(); }
    const inp = q("input", host);
    inp.value = "zzq";
    inp.dispatchEvent(new W.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  }
  await app.settle();
}
step("A · JM-42: a checkpoint in progress asks before a rail tap, Back and the ✕", async () => {
  const cps = W.KOS_JA.CHECKPOINTS, id = cps["cp-H"] ? "cp-H" : Object.keys(cps)[0];
  finishJaUnit(K, W, cps[id].unit);
  /* untouched: leaves without asking */
  K.show("japanese", { page: "checkpoints", id: id }); await app.settle();
  assert(q("[data-ui~='ja.checkpoint-run']"), "the checkpoint runs");
  K.show("home"); await app.settle();
  assert(!q("[data-ui~='ui.confirm']"), "nothing answered: no prompt");
  /* one answer, then a rail tap */
  K.show("japanese", { page: "checkpoints", id: id }); await app.settle();
  await answerOne(q("[data-ui~='ja.checkpoint-run']"));
  const hash = W.location.hash;
  K.show("home"); await app.settle();
  let dlg = q("[data-ui~='ui.confirm']");
  assert(dlg && /Leave the checkpoint/.test(dlg.textContent), "a rail tap asks");
  eq(W.location.hash, hash, "the address did not move");
  q("[data-ui~='ui.confirm-no']").click(); await app.settle();
  assert(q("[data-ui~='ja.checkpoint-run'] .k-ja-run-host"), "Stay keeps the run");
  /* the ✕ goes through the same one prompt */
  q("[data-ui~='ja.exit']").click(); await app.settle();
  eq(qa("[data-ui~='ui.confirm']").length, 1, "the ✕ asks once");
  q("[data-ui~='ui.confirm-no']").click(); await app.settle();
  /* history Back */
  W.history.back(); await app.settle();
  for (let i = 0; i < 3; i++) await app.settle();
  dlg = q("[data-ui~='ui.confirm']");
  assert(dlg && /Leave the checkpoint/.test(dlg.textContent), "Back asks");
  q("[data-ui~='ui.confirm-yes']").click(); await app.settle();
  assert(!q("[data-ui~='ja.checkpoint-run']"), "Leave leaves");
  eq(app.errors, [], "errors");
});

/* ---------------- B · JM-44 ---------------- */
step("B · JM-44: the lesson's Due now and Reviews tab read the queue, not every facet past its date", async () => {
  const today = K.srs.todayISO(), L = K.ja.lesson("H1");
  const kana = L.items.filter((k) => /^k:/.test(k)).slice(0, 4);
  const j = K.store.state.japanese = K.ja.peek();
  /* each kana's Reading reviewed today (due later), its Writing due today */
  kana.forEach((k) => {
    j.facets[k + "|R"] = { s: 3, d: 5, ivl: 3, due: "2026-12-08", last: today, reps: 1, lapses: 0, firstAt: today };
    j.facets[k + "|W"] = { s: 1, d: 5, ivl: 1, due: today, last: "2026-12-04", reps: 1, lapses: 0, firstAt: "2026-12-04" };
  });
  K.store.save();
  const queued = K.ja.due().filter((k) => L.items.indexOf(K.jaSrs.split(k).item) >= 0).length;
  eq(queued, 0, "the queue holds the buried Writing facets back today");
  K.show("ref", { subject: "ja", ref: "H1" }); await app.settle();
  const np = q("[aria-label='Next practice']");
  assert(np, "the inspector's Next practice");
  const dd = qa("dd", np).map((d) => d.textContent);
  eq(dd[1], "—", "Due now matches the queue (was " + kana.length + ")");
  const tab = qa("[role='tab']").find((t) => /^Reviews/.test(t.textContent));
  tab.click(); await app.settle();
  const rows = qa("[aria-label=\"This lesson's reviews\"] [role='row']").slice(1).map((r) => qa("[role='cell']", r).map((c) => c.textContent));
  assert(rows.length >= kana.length * 2, "the lesson's facets listed: " + rows.length);
  eq(rows.filter((r) => r[2] === "due").length, 0, "nothing reads 'due' that Reviews will not ask");
  eq(rows.filter((r) => r[2] === "tomorrow").length, kana.length, "the buried Writing facets wait a day");
  eq(app.errors, [], "errors");
});

/* ---------------- C · MI-21 ---------------- */
const footTexts = (wrap) => qa("[data-ui~='" + wrap + "'] [data-ui~='fc.foot'] button").map((b) => b.textContent);
function seedMind(n) {
  K.store.state.mind = K.mind.normalise({});
  if (K.store.state.ui && K.store.state.ui.mind) delete K.store.state.ui.mind.daily;
  K.mind.concepts().slice(0, n).forEach((c) => K.mind.introduce(c.id, "2026-12-03"));
  K.store.save();
}
step("C · MI-21: no Restart on Mind's runs; one entry counts a card once", async () => {
  seedMind(3);
  K.show("mind", { page: "cards" }); await app.settle();
  const ft = footTexts("mind.review-card");
  assert(ft.length && ft.some((t) => /Shuffle/.test(t)), "the cards page draws its foot: " + ft);
  assert(!ft.some((t) => /Restart/.test(t)), "#/mind/cards offers no Restart");
  K.show("mind", { page: "daily" }); await app.settle();
  const go = q("[data-ui~='mind.daily-go']");
  if (go) { go.click(); await app.settle(); }
  const fd = footTexts("mind.daily-card");
  assert(fd.length, "the Daily 15 reviews draw");
  assert(!fd.some((t) => /Restart/.test(t)), "the Daily 15 offers no Restart");
  K.show("home"); await app.settle();
  const keys = K.mind.due("2026-12-05", true).slice(0, 2);
  const n0 = K.sessions.all().length;
  const out = K.mind.finishReviews([{ key: keys[0], grade: 3 }, { key: keys[1], grade: 1 }, { key: keys[0], grade: 3 }, { key: keys[1], grade: 3 }]);
  const e = K.sessions.all()[K.sessions.all().length - 1];
  eq([K.sessions.all().length - n0, e.metrics.cards, e.metrics.passed, out.passed], [1, 2, 2, 2], "two cards, each once, the last rating");
  K.mind.syncReviews("mi21-probe", [{ key: keys[0], grade: 3 }, { key: keys[0], grade: 3 }, { key: keys[0], grade: 3 }]);
  eq(K.sessions.bySid("mi21-probe").metrics.cards, 1, "a run entry counts one card once");
  eq(app.errors, [], "errors");
});

/* ---------------- D · MI-24 ---------------- */
step("D · MI-24: a lesson's Cards tab rates nothing before the lesson is finished, and logs a review after", async () => {
  K.store.state.mind = K.mind.normalise({}); K.store.save();
  const ref = "F1.1", ks = K.mind.cardKeys(K.mind.lesson(ref).concepts[0]);
  assert(ks.length, "the lesson has cards");
  const openCards = async () => {
    K.show("ref", { subject: "mind", ref: ref }); await app.settle();
    qa("[role='tab']").find((t) => /^Cards/.test(t.textContent)).click(); await app.settle();
  };
  await openCards();
  assert(!q("[data-ui~='fc.card']"), "unfinished: no card to rate");
  eq(qa("[data-ui~='fc.mode']").map((b) => b.textContent.replace(/\s*\(.*$/, "")), ["Deck"], "unfinished: the deck only");
  assert(/day after you finish/.test(q("#main").textContent), "and it says when they join");
  eq(Object.keys(K.mind.peek().cards).length, 0, "nothing scheduled");
  eq(K.mind.evidence(ref).checks[3], false, "First retrieval not ticked");
  /* finished: Study is a review run */
  K.mind.peek().lessons[ref] = Object.assign({}, K.mind.peek().lessons[ref], { doneAt: Date.now() }); K.store.save();
  const n0 = K.sessions.all().filter((e) => e.type === "mind").length, xp0 = K.store.state.governor.xp;
  await openCards();
  const wrap = q("[data-ui~='fc.foot']");
  assert(wrap && !qa("button", wrap).some((b) => /Restart/.test(b.textContent)), "no Restart");
  const total = ks.length;
  for (let i = 0; i < 40 && q("[data-ui~='fc.card']") && !/Session complete/.test(q("[data-ui~='fc.card']").textContent); i++) {
    q("[data-ui~='fc.card']").click(); await app.settle();
    const good = q("[data-ui~='fc.r'][data-kind='good']");
    if (!good) break;
    good.click(); await app.settle();
    if (i === 0) {
      const e1 = K.sessions.all().filter((e) => e.type === "mind");
      eq([e1.length - n0, e1[e1.length - 1].metrics.cards, e1[e1.length - 1].metrics.kind], [1, 1, "reviews"], "one review entry from the first rating");
    }
  }
  const es = K.sessions.all().filter((e) => e.type === "mind");
  eq(es.length - n0, 1, "still one entry");
  const e = es[es.length - 1];
  assert(e.metrics.cards >= 1 && e.metrics.done && e.award.xp === e.metrics.pay && K.store.state.governor.xp - xp0 === e.metrics.pay && e.metrics.pay > 0, "paid like a review: " + JSON.stringify(e.metrics) + " of " + total);
  assert(/Daily 15/.test(q("[data-ui~='fc.card']").textContent), "the end card names the Daily 15");
  eq(K.mind.evidence(ref).checks[3], true, "First retrieval now ticks");
  eq(app.errors, [], "errors");
});

/* ---------------- E · CO-39 ---------------- */
function fakeWorkers(w) {
  const made = [];
  w.Worker = class {
    constructor(url) { this.url = String(url); this.posted = []; this.dead = false; made.push(this); }
    postMessage(m) { this.posted.push(m); }
    terminate() { this.dead = true; }
    say(data) { if (!this.dead && this.onmessage) this.onmessage({ data: data }); }
  };
  return made;
}
step("E · CO-39: a slow SQLite or runtime boot is waited for, not killed and restarted", async () => {
  let made;
  const lt = await boot({ eager: true, clock: "2026-12-05T12:00:00", longTimers: true, before: (w) => { made = fakeWorkers(w); } });
  try {
    const R = lt.KOS.codeRun;
    await lt.settle();
    /* SQL: three presses while SQLite loads */
    const outs = [];
    for (let i = 0; i < 3; i++) {
      const pr = R.run({ lang: "sql", src: "SELECT 1;", seed: "" });
      await lt.settle();
      outs.push(await pr);
    }
    const sqlW = made.filter((x) => /sql-worker/.test(x.url));
    eq(sqlW.length, 1, "one SQLite worker across three presses");
    assert(!sqlW[0].dead, "the loading worker is never killed");
    eq(outs.map((o) => o.error && o.error.code), ["BOOT_TIMEOUT", "BOOT_TIMEOUT", "BOOT_TIMEOUT"], "each press says it is still loading");
    assert(/still loading/.test(outs[0].error.msg), "in words: " + outs[0].error.msg);
    eq(R.runnerStatus("sql").state, "booting", "the status still reads loading, not failed");
    sqlW[0].say({ type: "ready" });
    const pr = R.run({ lang: "sql", src: "SELECT 1;", seed: "" });
    const last = sqlW[0].posted[sqlW[0].posted.length - 1];
    sqlW[0].say({ id: last.id, res: { ok: true, stdout: "1", sets: [], ms: 1 } });
    const ok = await pr;
    assert(ok.ok, "once ready, the same worker answers");
    /* a worker that answers failed is replaced on the next press */
    R._reset(); await lt.settle();
    const p2 = R.run({ lang: "sql", src: "SELECT 1;", seed: "" });
    const w2 = made[made.length - 1];
    w2.say({ type: "failed", msg: "no wasm" });
    eq((await p2).error.code, "RUNNER_FAILED", "a failed boot says so");
    R.run({ lang: "sql", src: "SELECT 1;", seed: "" }); await lt.settle();
    assert(made[made.length - 1] !== w2 && w2.dead, "and is replaced");
    /* the full runtime's 60 s boot watchdog keeps the download too */
    R._reset();
    lt.KOS.store.state.ui.code = Object.assign(lt.KOS.store.state.ui.code || {}, { runtime: true });
    const n0 = made.length;
    const pw = R.run({ runner: "wasm", src: "class P { static void Main() {} }", files: [] });
    await lt.settle();
    const ow = await pw;
    eq(ow.error && ow.error.code, "BOOT_TIMEOUT", "the runtime run says it is still loading");
    const wasm = made.slice(n0).filter((x) => /cs-wasm-worker/.test(x.url));
    eq(wasm.length, 1, "one runtime worker");
    assert(!wasm[0].dead, "not killed");
    eq(R.runtime().state, "downloading", "still downloading, not failed");
    eq(lt.errors, [], "errors");
  } finally { lt.window.close(); }
});

/* ---------------- F · CO-40 ---------------- */
function fakeCaches(w, store) {
  const resp = (body) => ({ json: () => Promise.resolve(body) });
  w.caches = {
    open: (n) => Promise.resolve({ match: (u) => Promise.resolve((store[n] || {})[String(u)] ? resp(store[n][String(u)]) : undefined) }),
    keys: () => Promise.resolve(Object.keys(store)),
    delete: (n) => Promise.resolve(delete store[n]),
    resp
  };
}
step("F · CO-40: live help starts the full runtime only when its files are on the device", async () => {
  let made; const store = {};
  const lt = await boot({ eager: true, clock: "2026-12-05T12:00:00", before: (w) => { made = fakeWorkers(w); fakeCaches(w, store); } });
  try {
    const R = lt.KOS.codeRun, id = R.runtime().id, dir = "assets/code/runtime/" + id + "/";
    lt.KOS.store.state.ui.code = Object.assign(lt.KOS.store.state.ui.code || {}, { runtime: true });
    eq(R.runtime().state, "idle", "the wish alone reads idle");
    /* evicted: only the manifest is left */
    store["kos-csharp-" + id] = { [dir + "kurenai-runtime.json"]: { files: ["a.wasm", "b.wasm"] } };
    const a1 = await R.assist({ files: [], diag: true });
    await lt.settle();
    eq([a1, made.length, R.runtime().state], [null, 0, "idle"], "no download, no worker, still idle");
    lt.KOS.show("code", { page: "settings" }); await lt.settle();
    const st = lt.document.querySelector("[data-ui~='code.runtime-state']");
    assert(st && /Not on this device/.test(st.textContent) && !/works offline/.test(st.textContent), "settings say it is not here: " + (st && st.textContent));
    /* every file present: help may start it */
    store["kos-csharp-" + id][dir + "a.wasm"] = 1; store["kos-csharp-" + id][dir + "b.wasm"] = 1;
    const p2 = R.assist({ files: [], diag: true });
    await lt.settle();
    eq(made.filter((x) => /cs-wasm-worker/.test(x.url)).length, 1, "with its files here, help starts it");
    void p2;
    lt.KOS.show("home");
    for (let i = 0; i < 6; i++) await lt.settle();
    eq(lt.errors, [], "errors");
  } finally { lt.window.close(); }
});

/* ---------------- G–H · AA-30, AA-31 ---------------- */
const cbp = (fn) => new Promise((res, rej) => fn((e, v) => e ? rej(e) : res(v)));
const snapFull = () => cbp((c) => K.store.snapshotFull(c));
const restoreFull = async (o) => { const pr = cbp((c) => K.store.importFull(new W.Blob([JSON.stringify(o)], { type: "application/json" }), c)); for (let i = 0; i < 6; i++) await app.settle(); return pr; };
const attemptRows = () => cbp((c) => K.attempts.exportAll(c));
const att = (uid, title) => cbp((c) => K.attempts.put({ uid: uid, title: title, parts: [{ id: "1", label: "Q1", marks: 2 }], ev: [] }, c));
step("G · AA-30: empty side stores are written as empty parts, and restoring them empties this device's", async () => {
  await fresh();
  const s0 = await snapFull();
  for (const part of ["ledger", "jaMined", "attempts"]) assert(Array.isArray(s0[part]) && s0[part].length === 0, part + " is written, empty: " + JSON.stringify(s0[part]));
  assert(s0.reports && Array.isArray(s0.reports.reports), "reports is written, empty");
  /* this device then mines a line and records an attempt */
  await K.jaMined.put({ id: "m1", text: "これはペンです", src: "probe" });
  await att("aa00000001", "after the backup");
  eq((await attemptRows()).length, 1, "one attempt recorded after");
  const rep = await restoreFull(s0);
  eq((await attemptRows()).length, 0, "the empty backup's attempts replace this device's");
  eq(await K.jaMined.count(), 0, "and its mined lines");
  assert(!(rep.kept || []).some((k) => /attempts|mined/.test(k)), "nothing reported as kept: " + JSON.stringify(rep.kept));
  /* an OLDER file without those parts keeps this device's */
  await att("aa00000002", "kept");
  const old = Object.assign({}, s0); delete old.attempts; delete old.jaMined; delete old.ledger; delete old.reports;
  const rep2 = await restoreFull(old);
  eq((await attemptRows()).length, 1, "an absent part keeps this device's own");
  assert((rep2.kept || []).indexOf("recorded attempts") >= 0, "and says so");
  eq(app.errors, [], "errors");
});
step("H · AA-31: a restore replaces the recorded attempts", async () => {
  await fresh();
  await att("aa00000001", "one"); await att("aa00000002", "two");
  const s1 = await snapFull();
  eq(s1.attempts.length, 2, "the backup holds two");
  await att("aa00000003", "after backup");
  eq((await attemptRows()).length, 3, "three before the restore");
  await restoreFull(s1);
  eq((await attemptRows()).map((r) => r.uid).sort(), ["aa00000001", "aa00000002"], "the backup's two, and only those");
  await cbp((c) => K.attempts.importAll([], c));
  eq((await attemptRows()).length, 0, "an empty part empties the store");
  eq(app.errors, [], "errors");
});

/* ---------------- I · AA-38 ---------------- */
step("I · AA-38: a database's size counts its stored binaries", async () => {
  const S = K.stores, dbName = S.name("files");
  const db = await new Promise((res, rej) => { const r = W.indexedDB.open(dbName); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const st = Array.from(db.objectStoreNames)[0];
  assert(st, "the files database has a store");
  const before = await cbp((c) => S.size("files", c));
  await new Promise((res, rej) => {
    const t = db.transaction(st, "readwrite"), os = t.objectStore(st);
    const key = os.keyPath ? null : "aa38";
    const rec = { bin: new W.Uint8Array(1 << 20) };
    if (os.keyPath) [].concat(os.keyPath).forEach((k) => { rec[k] = "aa38-probe"; });
    key ? os.put(rec, key) : os.put(rec);
    t.oncomplete = res; t.onerror = () => rej(t.error);
  });
  db.close();
  const after = await cbp((c) => S.size("files", c));
  assert(after - before >= (1 << 20), "a 1 MB binary measures at least 1 MB: +" + (after - before) + " B");
  eq(app.errors, [], "errors");
});

/* ---------------- J · CARBON-1-4 ---------------- */
const searchAll = (term) => new Promise((res) => K.search.run(term, (g, done) => { if (done) res(g); }));
const tool = (name, args) => new Promise((res) => K.ai.tools.execute(name, args, (err, out, undo) => res({ err, out, undo })));
step("J · CARBON-1-4: the Error Log in search, the Assistant, the tally, the merge and the flashcard push's Undo", async () => {
  await fresh();
  const e = K.errorLog.add({ title: "Sign error in the chain rule", subject: "maths", ruleNote: "differentiate the inside zanzibar", mistakeTypes: ["careless"] });
  /* search, by a word in its notes */
  const gs = await searchAll("zanzibar");
  const g = gs.find((x) => x.id === "errorlog");
  assert(g && g.items.length === 1 && /chain rule/.test(g.items[0].title), "search finds the entry: " + JSON.stringify(gs.map((x) => x.id)));
  g.items[0].open(); await app.settle();
  assert(/errorlog/.test(W.location.hash), "and opens the Error Log: " + W.location.hash);
  for (let i = 0; i < 4; i++) await app.settle();
  const sv = q("[data-ui~='errorlog.dlg-save']"), dlg = sv && sv.closest("[role='dialog'],dialog");
  assert(dlg && /Save changes/.test(sv.textContent) && qa("input, textarea", dlg).some((f) => /chain rule/.test(f.value)), "the entry opens in its editor");
  qa("button", dlg).find((b) => b.textContent === "Cancel").click();
  await app.settle();
  /* the Assistant */
  for (const n of ["errorlog_list", "errorlog_add", "errorlog_resolve"]) assert(K.ai.tools.get(n), "the Assistant has " + n);
  const l1 = await tool("errorlog_list", {});
  assert(!l1.err && l1.out.items.some((x) => x.id === e.id && x.rule === "differentiate the inside zanzibar"), "errorlog_list reads it");
  const a = await tool("errorlog_add", { title: "Off-by-one in a loop bound", subject: "code", mistakeTypes: ["edge"] });
  assert(!a.err && K.errorLog.get(a.out.id) && a.undo, "errorlog_add logs, with Undo");
  await new Promise((r) => a.undo.run(r));
  assert(!K.errorLog.get(a.out.id), "its Undo removes it");
  const rs = await tool("errorlog_resolve", { id: e.id, resolved: true });
  assert(!rs.err && K.errorLog.get(e.id).status === "resolved" && rs.undo, "errorlog_resolve resolves, with Undo");
  await new Promise((r) => rs.undo.run(r));
  eq(K.errorLog.get(e.id).status, "open", "its Undo reopens it");
  eq((await tool("errorlog_list", { status: "all", subject: "maths" })).out.items.length, 1, "filters by subject");
  /* the restore and first-link tally */
  eq(K.store.tally(K.store.state)["logged mistakes"], 1, "the tally counts logged mistakes");
  /* the cloud merge: mistake types as a set */
  const base = { errorLog: { v: 1, items: [Object.assign({}, e, { mistakeTypes: ["careless"] })] } };
  const loc = { errorLog: { v: 1, items: [Object.assign({}, e, { mistakeTypes: ["careless", "misread"] })] } };
  const rem = { errorLog: { v: 1, items: [Object.assign({}, e, { mistakeTypes: ["careless", "method"] })] } };
  const m = K.cloudmerge.merge(base, loc, rem);
  eq(m.doc.errorLog.items[0].mistakeTypes.slice().sort(), ["careless", "method", "misread"], "both devices' types survive");
  /* Turn into flashcard, then Undo */
  await new Promise((r) => K.lazy && K.lazy.need ? K.lazy.need(["page-errorlog"]).then(r, r) : r());
  const fc = K.errorLog.toFlashcard(e.id);
  assert(fc.ok && fc.cardId != null && typeof fc.undo === "function", "the push returns an Undo");
  const has = () => ((K.store.state.custom && K.store.state.custom.cards) || []).some((c) => c.id === fc.cardId);
  assert(has() && K.errorLog.get(e.id).cardId === fc.cardId, "the card is made and linked");
  fc.undo();
  assert(!has() && K.errorLog.get(e.id).cardId == null, "Undo removes the card and unlinks it");
  eq(app.errors, [], "errors");
});

/* ---------------- K · CARBON-SWEEP2-3 ---------------- */
function countListeners(w) {
  const live = { doc: {}, win: {} };
  for (const [t, k] of [[w.document, "doc"], [w, "win"]]) {
    const add = t.addEventListener.bind(t), rem = t.removeEventListener.bind(t), seen = new Set();
    t.addEventListener = (type, fn, o) => { if (!seen.has(fn)) { seen.add(fn); live[k][type] = (live[k][type] || 0) + 1; } add(type, fn, o); };
    t.removeEventListener = (type, fn, o) => { if (seen.has(fn)) { seen.delete(fn); live[k][type]--; } rem(type, fn, o); };
  }
  return live;
}
function countSubs(obj, name) {
  const orig = obj[name], c = { n: 0 };
  obj[name] = function (fn) {
    c.n++; let on = true;
    const off = orig.call(obj, fn);
    return function () { if (on) { on = false; c.n--; } if (typeof off === "function") off(); };
  };
  return c;
}
step("K · CARBON-SWEEP2-3: listeners a page adds end with it", async () => {
  let live;
  const lt = await boot({ eager: true, clock: "2026-12-05T12:00:00", before: (w) => { live = countListeners(w); } });
  try {
    const LK = lt.KOS, settle = async () => { for (let i = 0; i < 4; i++) await lt.settle(); };
    await settle();
    const runSubs = countSubs(LK.codeRun, "onStatus"), rtSubs = countSubs(LK.codeRun, "onRuntime"), cloudSubs = countSubs(LK.cloudsync, "onStatus");
    const kd0 = live.doc.keydown || 0, ph0 = live.win.pagehide || 0, ss0 = live.win["kos-sidesync"] || 0;
    /* a Code task with Run and Check, left without running */
    LK.show("code", { page: "task", id: "1.2-types" }); await settle();
    assert(runSubs.n > 0, "the task's Run buttons listen to the runner status");
    LK.show("home"); await settle();
    eq(runSubs.n, 0, "leaving the task lets its Run buttons go");
    /* the runtime dialog closed by Escape */
    LK.codeUI.runtimeOffer({}); await settle();
    assert(rtSubs.n === 1, "the runtime dialog listens to the runtime");
    lt.document.dispatchEvent(new lt.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await settle();
    eq(rtSubs.n, 0, "Escape lets it go");
    /* #/data, drawn and redrawn, then left */
    LK.show("data"); await settle();
    LK.rerender(); await settle();
    LK.show("home"); await settle();
    eq([cloudSubs.n, (live.win["kos-sidesync"] || 0) - ss0], [0, 0], "#/data's cloud status and kos-sidesync listeners end with it");
    /* Mind: the card run's keys and the Daily 15's pagehide */
    LK.store.state.mind = LK.mind.normalise({});
    LK.mind.concepts().slice(0, 2).forEach((c) => LK.mind.introduce(c.id, "2026-12-03"));
    LK.show("mind", { page: "cards" }); await settle();
    assert((live.doc.keydown || 0) > kd0, "the card run listens for keys");
    LK.show("mind", { page: "daily" }); await settle();
    assert((live.win.pagehide || 0) > ph0, "the Daily 15 listens for pagehide");
    LK.show("home"); await settle();
    eq([(live.doc.keydown || 0) - kd0, (live.win.pagehide || 0) - ph0], [0, 0], "no key or pagehide listener outlives its page, though no key ever came");
    eq(lt.errors, [], "errors");
  } finally { lt.window.close(); }
});

/* ---------------- L–M · the VN routes ---------------- */
const addVn = (row) => p((cb) => K.mediadb.add(Object.assign({ module: "vn", status: "inProgress" }, row), cb));
async function rawPut(rec) {
  const db = await new Promise((res, rej) => { const r = W.indexedDB.open(K.mediadb.name || "kurenai-os-media"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const st = Array.from(db.objectStoreNames).find((n) => /entr/i.test(n));
  await new Promise((res, rej) => { const t = db.transaction(st, "readwrite"); t.objectStore(st).put(rec); t.oncomplete = res; t.onerror = () => rej(t.error); });
  db.close();
}
let legacyId = null;
async function routeMaster() { return (await new Promise((res) => K.achievements.list(res))).filter((v) => v.id === "route-master")[0].value; }
step("L · AG-36: Route master counts cleared routes on every VN, whatever its progress counts by", async () => {
  await fresh();
  await addVn({ title: "Chaptered", progressMode: "chapters", chapters: [{ name: "Ch 1", status: "completed" }], routes: [{ name: "A", status: "cleared" }, { name: "B" }] });
  await addVn({ title: "Timed", progressMode: "time", playtimeHours: 30, routes: [{ name: "C", cleared: true }] });
  await addVn({ title: "Percent", progressMode: "percent", progressPercent: 90, routes: [{ name: "D", playing: true, status: "playing" }] });
  await addVn({ title: "No routes", progressMode: "time", playtimeHours: 80 });
  const legacy = await addVn({ title: "Legacy", progressMode: "routes" });
  const rec = await p((cb) => K.mediadb.get(legacy.id || legacy, cb));
  rec.routes = [{ name: "E", done: true }, { name: "F", done: false }];
  await rawPut(rec);
  legacyId = rec.id;
  eq(await routeMaster(), 3, "A, C and the legacy E; hours, percent and the playing route count nothing");
  /* the repair reads the same count: a tier 1 (10) earned stays out of reach, nothing above it is kept */
  K.store.state.achievements.earned["route-master"] = { tier: 1, at: Date.now(), t: { 1: Date.now() } };
  delete (K.store.state.repairs || {})["route-master-units"];
  const pv = await K.repairs.preview("route-master-units");
  eq(pv.summary.routes, 3, "the repair counts as the badge does");
  eq(app.errors, [], "errors");
});
step("M · a legacy {name, done: true} route reads cleared, and the Assistant can unclear it", async () => {
  await K.lazy.need(["page-vaults"]).catch(() => {});
  const legacyRoutes = [{ name: "E", done: true }, { name: "F", done: false }];
  eq(K.vn.routeProgress({ routes: legacyRoutes }), { cleared: 1, total: 2, pct: 50 }, "routeProgress reads done: true");
  const got = await p((cb) => K.mediadb.get(legacyId, cb));
  assert(got && got.routes[0].done === true && got.routes[0].cleared === undefined, "a legacy row stays un-resaved: " + JSON.stringify(got && got.routes));
  /* +1 route steps past the legacy cleared E to F */
  K.vnEditor(got, null, {}); await app.settle();
  const ed = q("[data-ui~='vn.editor']"), bump = q("[data-ui~='vault.editor-bump']", ed);
  assert(bump && /\+1 route/.test(bump.textContent), "the banner offers +1 route: " + (bump && bump.textContent));
  bump.click(); await app.settle();
  qa("button", ed).find((b) => b.textContent === "Save").click(); await app.settle();
  const bumped = await p((cb) => K.mediadb.get(legacyId, cb));
  eq(bumped.routes.map((x) => [x.name, x.cleared]), [["E", true], ["F", true]], "+1 route cleared F, the first not cleared");
  /* back to the legacy shape for the Assistant */
  bumped.routes = [{ name: "E", done: true }, { name: "F", done: false }];
  await rawPut(bumped);
  const r = await new Promise((res) => K.ai.tools.execute("vn_update_routes", { entryId: got.id, setCleared: [{ name: "E", cleared: false }] }, (err, out) => res({ err, out })));
  assert(!r.err, "the tool ran: " + (r.err && r.err.message));
  eq(r.out.routes, [{ name: "E", cleared: false }, { name: "F", cleared: false }], "E is uncleared");
  const after = await p((cb) => K.mediadb.get(got.id, cb));
  eq(after.routes.map((x) => [x.name, x.status, x.cleared]), [["E", "not_started", false], ["F", "not_started", false]], "and stored so");
  eq(app.errors, [], "errors");
});

/* ---------------- M2 · after the merge (kos-qol-12) ---------------- */
step("M2 · vnProgress reads a legacy done route; the exam room ends its timers and wake lock with the page; Files' Share asks for the share sheet", async () => {
  eq(K.mediadb.vnProgress({ module: "vn", progressMode: "routes", routes: [{ name: "E", done: true }, { name: "F", done: false }] }).current, 1, "a legacy {done: true} route counts as cleared");
  /* the exam room: two intervals and a wake lock, all gone when the page is left */
  /* the harness's clock may hand back no id, so the step hands out its own */
  const live = new Set(), realSet = W.setInterval.bind(W), realClear = W.clearInterval.bind(W), ids = new Map();
  W.setInterval = (fn, ms) => { const tok = {}; ids.set(tok, realSet(fn, ms)); if (ms >= 4000) live.add(tok); return tok; };
  W.clearInterval = (tok) => { live.delete(tok); realClear(ids.has(tok) ? ids.get(tok) : tok); };
  let released = 0;
  Object.defineProperty(W.navigator, "wakeLock", { configurable: true, value: { request: () => Promise.resolve({ release: () => { released++; return Promise.resolve(); } }) } });
  try {
    const id = K.exams.add({ title: "Room test", subject: "compsci", kind: "exam", date: "2026-12-05", time: "13:00", refs: [] }).id;
    await K.lazy.need(["page-exams"]).catch(() => {});
    K.show("exams", { id: id, tab: "room" }); for (let i = 0; i < 4; i++) await app.settle();
    assert(q("[data-ui~='exams.room']"), "the exam room drew");
    assert(live.size >= 2, "the room's two timers run: " + live.size);
    K.show("home"); for (let i = 0; i < 4; i++) await app.settle();
    eq(live.size, 0, "both timers end with the page");
    eq(released, 1, "the wake lock is let go");
  } finally { W.setInterval = realSet; W.clearInterval = realClear; delete W.navigator.wakeLock; }
  /* EX-61 follow-up: Share on a written-on file asks inkExport for the share sheet */
  const src = fs.readFileSync(path.join(ROOT, "js/modules/files.js"), "utf8");
  assert(/function share\(r\)[\s\S]{0,400}KOS\.inkExport\.deliver\(x\.blob, x\.name, \{ share: true \}\)/.test(src), "share(r) passes { share: true }");
  eq(app.errors, [], "errors");
});

/* ---------------- N · the boot budget ---------------- */
step("N · boot JS <= 5,370,002 B, the lazy index current, run_smoke finds smoke215", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) for (const x of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(x[1]);
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((x) => !/^https?:/.test(x) && x !== "js/env.local.js");
  const bytes = all.filter((x) => !held.has(x)).reduce((n, x) => n + fs.statSync(path.join(ROOT, x)).size, 0);
  assert(bytes <= 5370002, "boot JS must stay <= 5,370,002 B (smoke205): got " + bytes);
  const gl = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(gl.status === 0, "gen_lazy_index --check: " + gl.stdout + gl.stderr);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke215/.test(ls.stdout), "run_smoke --list finds smoke215");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 5).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE215 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE215 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();

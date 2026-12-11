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

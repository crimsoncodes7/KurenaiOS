/* Kurenai OS — smoke219.test.js
   The December audit's final batch, agent C: the cloud merge, attempts'
   sync, the Archive's words and figures, notification bodies, the Books
   mirror's wording and Mind's card run.

     A · DI-31   the Wall's showcase merges whole: two devices reordering the
                 same six ids never double one badge and drop another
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

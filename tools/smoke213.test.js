/* Kurenai OS — smoke213.test.js
   Phase 3 Wave 2, C2-A: fifteen P2 findings, each pinned to its id.

     A · budget      boot JS at or below 5,367,780 B, the lazy index current
                     and run_smoke finds this suite.
     B · CARBON-SWEEP2-2  KOS.show("tasks") lands on Routines: the address is
                     #/routines, the view id routines, and READS.tasks is
                     READS.routines.

   Run: node tools/smoke213.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { boot } = require("./lib/app-harness");

const ROOT = path.resolve(__dirname, "..");
const BOOT_CAP = 5367780;
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b));
}

let app, K, D, W;
const q = (s, r) => (r || D).querySelector(s);
const qa = (s, r) => Array.from((r || D).querySelectorAll(s));
async function fresh(opts) {
  if (app && app.close) app.close();
  app = await boot(Object.assign({ eager: true, clock: "2026-12-05T12:00:00" }, opts || {}));
  K = app.KOS; D = app.document; W = app.window;
  await app.settle();
}

step("A · boot JS <= 5,367,780 B, the lazy index current, run_smoke finds smoke213", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) {
    for (const s of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(s[1]);
  }
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((s) => !/^https?:/.test(s) && s !== "js/env.local.js");
  const bootBytes = all.filter((s) => !held.has(s)).reduce((n, s) => n + fs.statSync(path.join(ROOT, s)).size, 0);
  assert(bootBytes <= BOOT_CAP, "boot JS must stay <= " + BOOT_CAP + " B: got " + bootBytes);
  const gl = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(gl.status === 0, "gen_lazy_index --check failed: " + gl.stdout + gl.stderr);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke213/.test(ls.stdout), "run_smoke --list must discover smoke213");
});

step("B · CARBON-SWEEP2-2: KOS.show('tasks') is Routines, its address and its reads", async () => {
  await fresh();
  K.show("home"); await app.settle();
  K.show("tasks"); await app.settle();
  eq(K.currentNav().viewId, "routines", "the view on screen");
  assert(/^#\/routines/.test(W.location.hash), "the address is #/routines: " + W.location.hash);
  assert(q("[data-ui~='routine.page']"), "the Routines page is drawn");
  eq(K.changes.reads("tasks"), K.changes.reads("routines"), "READS.tasks is READS.routines");
  K.show("planner"); await app.settle();
  eq(K.currentNav().viewId, "wishlist", "the Planner is the Wishlist through KOS.show too");
  eq(app.errors, [], "no errors");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); }
    catch (e) {
      failed++;
      console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 6).join("\n       "));
    }
  }
  if (app && app.close) app.close();
  console.log(failed ? "\nsmoke213: " + failed + " failed" : "\nsmoke213: all " + steps.length + " passed");
  process.exit(failed ? 1 : 0);
})();

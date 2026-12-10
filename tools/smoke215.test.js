/* Kurenai OS — smoke215.test.js
   Phase 3 Wave 2, agent C: Japanese, Mind, Code, the Archive, the Error
   Log, render lifecycles and the VN routes fixes.

     A · JM-42   a checkpoint in progress asks before ANY way out (a rail
                 tap, history Back, the ✕), Stay keeps the answers, and a
                 finished or untouched one leaves without asking

   Run: node tools/smoke215.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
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
void fs; void ROOT;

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

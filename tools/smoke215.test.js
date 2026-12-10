/* Kurenai OS — smoke215.test.js
   Phase 3 Wave 2, agent C: Japanese, Mind, Code, the Archive, the Error
   Log, render lifecycles and the VN routes fixes.

     A · JM-42   a checkpoint in progress asks before ANY way out (a rail
                 tap, history Back, the ✕), Stay keeps the answers, and a
                 finished or untouched one leaves without asking
     B · JM-44   a lesson's inspector 'Due now' and its Reviews tab agree with
                 the review queue: a facet buried by its sibling reviewed
                 today reads 'tomorrow', never 'due'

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

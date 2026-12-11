/* Kurenai OS — smoke218.test.js
   December audit, final batch, group B (final/b): Money, Japanese, Mind
   and Code findings, each pinned to its id.

     A · MG-45   Overview's late-income card names the rule as written
                 ("Job pay has not arrived yet"), never "the job pay pay"
     B · money polish 1  the import preview's "Always put … in …?" is not
                 offered on a row a rule already places (a recurring
                 payment's match or a payee rule), and still is on a free row
     C · money polish 2  a month with no entry shows no "£0.00" as spent:
                 "Nothing spent yet", no Out row and no "0 days so far"
                 (invariant 77)
     Z · budget  boot JS at or below 5,370,002 B (smoke205), the lazy index
                 current, run_smoke finds this suite

   Run: node tools/smoke218.test.js */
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
async function fresh(opts) {
  if (app && app.window) app.window.close();
  app = await boot(Object.assign({ eager: true, clock: "2026-11-27T12:00:00" }, opts || {}));
  K = app.KOS; doc = app.document; W = app.window;
  await app.settle();
  eq(app.errors, [], "boot errors");
}
const q = (s, r) => (r || doc).querySelector(s);
const qa = (s, r) => Array.from((r || doc).querySelectorAll(s));
const text = (n) => (n ? n.textContent.replace(/\s+/g, " ").trim() : "");
async function settleN(n) { for (let i = 0; i < (n || 10); i++) await app.settle(); }
async function until(fn, n) { for (let i = 0; i < (n || 60) && !fn(); i++) await app.settle(); return fn(); }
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
async function mwipe() {
  await mcb((c) => K.money.importAll({ tx: [], del: [] }, c));
  K.store.state.money = K.money.normalise({});
  K.store.save();
  K.ui.closeDialogs();
}

step("boot", async () => { await fresh(); });

/* ---------------- A · MG-45 ---------------- */
step("A · MG-45: the late-income card names the rule as written", async () => {
  const M = K.money;
  await mwipe();
  M.addRule({ name: "Job pay", kind: "in", cat: "job", amount: 50, start: "2026-11-14", every: { n: 2, unit: "week" } });
  K.store.save();
  K.show("money"); await settleN(20);
  const late = q("[data-ui~='money.late']");
  assert(late, "the late card");
  assert(/Job pay has not arrived yet/.test(text(late)), "the rule's own name: " + text(late));
  assert(!/pay pay/i.test(text(late)), "never 'pay pay'");
  eq(app.errors, [], "errors");
});

/* ---------------- B · polish 1 ---------------- */
step("B · polish: no 'Always put … in …?' on a row a rule already places", async () => {
  const M = K.money;
  await mwipe();
  M.addRule({ name: "Phone", kind: "out", cat: "bills", payee: "Vodafone", amount: 10, start: "2026-11-05", every: { n: 1, unit: "month" } });
  M.learnPayee("Greggs", "food");
  K.store.save();
  const csv = "Date,Description,Amount\n05/11/2026,VODAFONE LTD,-10.00\n06/11/2026,GREGGS,-3.10\n07/11/2026,BOBS BIKE SHED,-12.00\n";
  K.show("money", "transactions"); await settleN();
  K.moneyUI.importDialog({ file: new W.File([csv], "b.csv", { type: "text/plain" }) });
  await until(() => q('[data-ui="money.import-preview"]'));
  q('[data-ui="money.import-preview"]').click();
  await until(() => q('[data-ui="money.import-go"]'));
  const rowOf = (name) => qa('[data-ui="money.import-row"]').find((r) => text(q(".k-mn-pm > b", r)) === name);
  const pick = async (name, cat) => {
    const sel = q('[data-ui="money.import-cat"]', rowOf(name));
    sel.value = cat; sel.dispatchEvent(new W.Event("change")); await settleN(3);
  };
  assert(q('[data-ui="money.import-match"]', rowOf("Vodafone")), "Vodafone pays the Phone rule");
  await pick("Vodafone", "subscriptions");
  assert(!q('[data-ui="money.import-learn"]'), "a recurring payment's row is not offered a payee rule");
  await pick("Greggs", "other");
  assert(!q('[data-ui="money.import-learn"]'), "a row a payee rule placed is not offered another");
  await pick("Bobs Bike Shed", "transport");
  assert(/Always put Bobs Bike Shed in Transport\?/.test(text(q('[data-ui="money.import-learn"]'))), "a free row still is");
  K.ui.closeDialogs(); await settleN();
  eq(app.errors, [], "errors");
});

/* ---------------- C · polish 2 ---------------- */
step("C · polish: a month with no entry shows nothing spent, not £0.00", async () => {
  const M = K.money;
  await mwipe();
  await mcb((c) => M.addTx({ kind: "out", minor: 450, date: "2026-10-12", payee: "Greggs", cat: "food" }, c));
  K.show("money"); await settleN(20);
  const hero = q("[data-ui~='money.hero']");
  assert(hero, "the Overview's hero");
  assert(!q("[data-ui~='money.spent']", hero), "no spent figure");
  assert(q("[data-ui~='money.spent-none']", hero) && /Nothing spent yet/.test(text(hero)), "it says nothing was spent: " + text(hero));
  assert(!/£0\.00/.test(text(hero)), "no £0.00 anywhere in the hero: " + text(hero));
  assert(!/0 days so far/.test(text(hero)), "no '0 days so far'");
  /* a month with an entry still leads with what was spent */
  await mcb((c) => M.addTx({ kind: "out", minor: 600, date: "2026-11-21", payee: "Stagecoach", cat: "transport" }, c));
  K.show("money"); await settleN(20);
  assert(/£6\.00/.test(text(q("[data-ui~='money.spent']"))), "£6.00 spent");
  eq(app.errors, [], "errors");
});

/* ---------------- Z · the boot budget ---------------- */
step("Z · boot JS <= 5,370,002 B, the lazy index current, run_smoke finds smoke218", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) for (const x of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(x[1]);
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((x) => !/^https?:/.test(x) && x !== "js/env.local.js");
  const bytes = all.filter((x) => !held.has(x)).reduce((n, x) => n + fs.statSync(path.join(ROOT, x)).size, 0);
  assert(bytes <= 5370002, "boot JS must stay <= 5,370,002 B (smoke205): got " + bytes);
  const gl = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(gl.status === 0, "gen_lazy_index --check: " + gl.stdout + gl.stderr);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke218/.test(ls.stdout), "run_smoke --list finds smoke218");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 5).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE218 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE218 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();

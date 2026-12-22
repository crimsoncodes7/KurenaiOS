#!/usr/bin/env node
/* Kurenai OS — tools/mind_numbers_check.mjs
   Every number in Mind's F2 (Evidence and belief), worked out again from its inputs (invariant 141).
   For each lesson, with its concepts' cards, key points and routes:
     given   the numbers the lesson supposes, or a study's own reported figures (each with where
             it comes from): nothing to work out;
     says    phrases made HERE from the inputs. Each must be in the lesson word for word, so a
             changed input or a slip in the text fails;
   and then every number left in the text must be one of those: a number nobody worked out fails.
   Years and references (F1.4, S3.2) are not numbers. The figures ({ freq }, { people }) are drawn
   from the same inputs by js/labs/bayes.js, and those inputs are checked here too.
   Exit 1 on any problem.   Run: node tools/mind_numbers_check.mjs                              */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const B = createRequire(import.meta.url)(path.join(ROOT, "js/labs/bayes.js"));
const win = { KOS: {} };
win.window = win;
const ctx = vm.createContext(win);
["js/data/mind.js", "js/data/content/mind-f2.js"].forEach((f) => vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f }));
const M = win.KOS_MIND;

const n = (v) => Number(v).toLocaleString("en-GB");
/* the chance of the first among both, as a percent: whole, or to d places */
const share = (a, b, d = 0) => (100 * a / (a + b)).toFixed(d) + "%";
/* exact (integer) versions of "right", so a rounding never hides a slip */
const whole = (v) => { if (Math.abs(v - Math.round(v)) > 1e-9) throw new Error(v + " is not a whole number"); return Math.round(v); };
const of = (total, pct) => whole(total * pct / 100);

const SUMS = {
  "F2.1": {
    /* the ends and the middle of the dial; the jar of 100; the said levels; an app's 30%; 71 and 72
       as two numbers nobody can tell apart; 1,000 raffle tickets; 20 claims at each level */
    given: [0, 50, 100, 95, 70, 60, 80, 90, 10, 99, 30, 71, 72, 20, 1000],
    says: [
      ...[[60, 12], [80, 14], [99, 16]].map(([, right]) => right + " of 20, or " + share(right, 20 - right)),
      "90% of 20 is " + of(20, 90), "About " + of(20, 90), "About " + of(20, 50),
      "You are " + share(999, 1, 1) + " sure it has lost",
      "wrong one day in " + ["", "", "two", "three", "four", "five"][whole(100 / (100 - 80))]
    ]
  }
  /*NEXT*/
};

const problems = [];
function strings(v, key, out) {
  if (typeof v === "string") { if (!/^(id|to|ref|type|kind|unit|case|concept|a|next|who|face|start|main|tag)$/.test(key) || key === "case" && /\s/.test(v)) out.push(v); }
  else if (Array.isArray(v)) v.forEach((x) => { if (key !== "keys" && key !== "concepts" && key !== "cards:ids") strings(x, key, out); });
  else if (v && typeof v === "object") Object.keys(v).forEach((k) => strings(v[k], k, out));
  return out;
}
const tokens = (t) => (t.replace(/\b[A-Z]\d+(\.\d+)*\b/g, " ").replace(/\b(1[5-9]|20)\d\d\b/g, " ").match(/\d[\d,]*(\.\d+)?/g) || []).map((x) => x.replace(/,/g, "").replace(/\.$/, ""));

let phrases = 0, numbers = 0;
Object.values(M.LESSONS).filter((l) => l.unit === "F2").sort((a, b) => a.n - b.n).forEach((l) => {
  const S = SUMS[l.id], bad = (m) => problems.push(l.id + ": " + m);
  if (!S) return bad("no sums for this lesson");
  const parts = [l].concat(Object.values(M.CONCEPTS).filter((c) => c.lesson === l.id));
  if (l.kind === "checkpoint" && M.CHECKPOINTS.F2) { const cp = Object.assign({}, M.CHECKPOINTS.F2); delete cp.cards; parts.push(cp); }
  const text = strings(parts, "", []), all = text.join("\n");
  const known = new Set((S.given || []).map(String));
  (S.says || []).forEach((p) => { phrases++; if (!all.includes(p)) bad("the sums give \"" + p + "\", which the text does not say"); tokens(p).forEach((t) => known.add(t)); });
  /* a figure's own inputs */
  (l.pages || []).forEach((p) => (p.blocks || []).forEach((b) => {
    const x = b.freq || b.people;
    if (!x) return;
    const want = (S.figures || []).some((f) => ["n", "base", "hit", "wrong"].every((k) => (f[k] || 1000) === (x[k] || 1000)));
    if (!want) bad("a figure drawn from numbers the sums do not use: " + JSON.stringify([x.n, x.base, x.hit, x.wrong]));
    const c = B.counts(x, x.n || 1000);
    if (b.freq && (c.has * x.hit % 100 || c.not * x.wrong % 100)) bad("a frequency tree with part of a person in it");
  }));
  text.forEach((t) => tokens(t).forEach((x) => { numbers++; if (!known.has(x)) bad("nobody worked out " + x + " in: " + t.slice(0, 110)); }));
});
if (problems.length) { console.error(problems.join("\n")); console.error("\n" + problems.length + " problem(s)"); process.exit(1); }
console.log("mind_numbers_check: " + phrases + " worked phrases, " + numbers + " numbers in F2's text, every one accounted for.");

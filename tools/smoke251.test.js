/* Kurenai OS — smoke251.test.js
   One helper, not a copy in every file (Phase 5; AGENTS.md "reuse a helper
   before writing one").

     A · KOS.ui.plural(n, one, many): "1 card", "1,200 cards", "2 leaves".
         No file keeps its own, but the report's words (js/core/
         reportwords.js): a saved report always reads in en-GB, wherever it
         was written.
     B · THE RATCHET. tools/baselines/smoke251-helpers.json holds today's
         private copies of the small helpers (pad, iso, dayLabel, hm …) and
         the files that still write `n === 1 ? "" : "s"` by hand. Neither may
         grow: use KOS.ui or the domain's own helper. When one goes:
           node tools/smoke251.test.js --write-baseline
     C · the guards bite.

   Run: node tools/smoke251.test.js                                       */
"use strict";
const fs = require("fs"), path = require("path");
const { boot, ROOT } = require("./lib/app-harness");
const BASE = path.join(ROOT, "tools/baselines/smoke251-helpers.json");
const WRITE = process.argv.includes("--write-baseline");

const NAMES = ["pad", "pad2", "iso", "isoOf", "dayLabel", "shortDate", "fmtDate", "prettyDate", "hm", "hmText", "num", "esc", "clamp", "cap", "bytes"];
const PLURAL_OK = ["js/core/reportwords.js", "js/core/ui.js"];

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function eq(a, b, m) { if (a !== b) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }
function scripts(dir, out = []) {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const p = dir + "/" + e.name;
    if (e.isDirectory()) { if (!/^js\/(vendor|data)$/.test(p)) scripts(p, out); } else if (/\.js$/.test(e.name) && !/env\./.test(e.name)) out.push(p);
  }
  return out;
}
const bare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, " ");
/* a private function, or an arrow, of one of the names */
function copies(src) {
  const out = [];
  for (const m of bare(src).matchAll(/\bfunction\s+(\w+)\s*\(|\b(?:var|let|const)\s+(\w+)\s*=\s*(?:function\b|\([^()]*\)\s*=>|\w+\s*=>)/g)) if (NAMES.includes(m[1] || m[2])) out.push(m[1] || m[2]);
  return out;
}
/* by hand: n === 1 ? "" : "s" */
const byHand = (src) => (bare(src).match(/={2,3}\s*1\s*\?\s*""\s*:\s*"s"/g) || []).length;
/* a function of its own that is the plural helper again, whatever its name */
const ownPlural = (src) => /function\s+\w+\s*\(\s*(\w+)\s*,\s*(\w+)[^)]*\)\s*\{\s*return[^{};]*\1\s*===?\s*1\s*\?\s*(?:\2\b|"")/.test(bare(src));

step("A · KOS.ui.plural, and no copy of it", async () => {
  const app = await boot(), p = app.KOS.ui.plural;
  eq(p(1, "card"), "1 card", "one"); eq(p(0, "card"), "0 cards", "none"); eq(p(2, "leaf", "leaves"), "2 leaves", "its own plural");
  eq(p(1, "thing is", "things are"), "1 thing is", "a phrase"); eq(p(1200, "card"), app.KOS.ui.num(1200) + " cards", "the app's number format");
  eq(scripts("js").filter((f) => !PLURAL_OK.includes(f) && ownPlural(fs.readFileSync(path.join(ROOT, f), "utf8"))).join(", "), "", "files with their own plural helper (use KOS.ui.plural)");
});

step("B · no new copy of a small helper", () => {
  const now = { copies: {}, byHand: {} };
  scripts("js").forEach((f) => {
    const src = fs.readFileSync(path.join(ROOT, f), "utf8"), n = byHand(src);
    copies(src).forEach((c) => { const k = c + " · " + f; now.copies[k] = (now.copies[k] || 0) + 1; });
    if (n) now.byHand[f] = n;
  });
  const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  console.log("  " + sum(now.copies) + " private copies, " + sum(now.byHand) + " plurals by hand");
  if (WRITE) { fs.writeFileSync(BASE, JSON.stringify(now, null, 1) + "\n"); return; }
  const base = JSON.parse(fs.readFileSync(BASE, "utf8")), bad = [], less = [];
  ["copies", "byHand"].forEach((w) => {
    Object.keys(now[w]).forEach((k) => { if (now[w][k] > (base[w][k] || 0)) bad.push((w === "byHand" ? "a plural by hand (KOS.ui.plural) in " : "a private copy of ") + k); });
    Object.keys(base[w]).forEach((k) => { if ((now[w][k] || 0) < base[w][k]) less.push(k); });
  });
  if (less.length) console.log("  fewer than the baseline: run --write-baseline (" + less.join(", ") + ")");
  eq(bad.join("\n    "), "", "reuse the shared helper");
});

step("C · the guards bite", () => {
  eq(copies("function pad(n) {} var iso = function (d) {}; const hm = (m) => m; var x = pad;").join(), "pad,iso,hm", "a function, a var and an arrow are seen");
  eq(copies("var pad = KOS.ui.pad; /* function pad(n) */").length, 0, "an alias and a comment are not copies");
  eq(byHand('n + " card" + (n === 1 ? "" : "s")'), 1, "a plural by hand is seen");
  eq(ownPlural('function pl(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }') && ownPlural('function k(n, one, many) { return num(n) + " " + (n === 1 ? one : many); }'), true, "a plural helper is seen under any name");
  eq(ownPlural("function a(n, b) { return b ? n : 1; }"), false, "another function is not");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); } catch (e) { failed++; console.log("  FAIL " + name + "\n       " + (e && e.stack || e)); }
  }
  console.log(failed ? "\nsmoke251: " + failed + " failed" : "\nsmoke251: all " + steps.length + " passed");
  process.exit(failed ? 1 : 0);
})();

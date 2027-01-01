/* Kurenai OS — smoke283.test.js
   The size of the interface's words (docs/redesign-plan.md, Step 1).

   Seven sizes are the target: 12 14 16 18 22 28 40. Nothing is under 12.

     A · THE SIZES. Every --fs-* token is one of the seven, an extra one the
         baseline counts, or a named surface of its own (OWN below). No token
         is under 12px but the five SMALL ones, and the seven keep their size.
     B · THE RATCHET. tools/baselines/smoke283-text.json holds today's uses
         of each extra size. None may grow, and no extra size may be added.
         When some go:
           node tools/smoke283.test.js --write-baseline
     C · NOTHING SMALL BY ANOTHER ROUTE. No stylesheet writes a raw size
         (smoke55 bans px; this adds em and rem under 12px), and no script
         sets an interface size under 12px. Words in an SVG or on a canvas
         are figures: FIGURES lists the files that draw them.
     D · A PAPER KEEPS ITS SIZES. Every extra size a shared part may bring to
         an A4 sheet is pointed back at the sheet's own, so a page break
         never moves.
     E · the guards bite.

   Run: node tools/smoke283.test.js [--write-baseline]                    */
"use strict";
const fs = require("fs"), path = require("path");
const { stylesheets } = require("./lib/css");
const ROOT = path.join(__dirname, "..");
const BASE = path.join(ROOT, "tools/baselines/smoke283-text.json");
const WRITE = process.argv.includes("--write-baseline");

const SEVEN = { "12": 12, "14": 14, "16": 16, "18": 18, "22": 22, "28": 28, "40": 40 };
/* surfaces that do not follow the seven, and why */
const OWN = [
  [/^sheet-/, "an exam paper's A4 sheet"],
  [/^code(-|$)/, "the code editor and listings"],
  [/^fig(-|$)/, "words inside an SVG figure or chart"],
  [/^clock-/, "a running clock"],
  [/^ja-/, "Japanese to read"],
  [/^(42|46|52|56|58|60|64|76|96|ach-name|gv-level)$/, "display numerals, names and kanji washes, all over 40px"]
];
const SMALL = ["sheet-11", "sheet-11-5", "fig", "fig-lg"];
/* scripts that draw words in an SVG, on a canvas or in a printed document of their own */
const FIGURES = ["js/core/charts.js", "js/core/figdiagram.js", "js/core/inkui.js", "js/core/inksurface.js", "js/core/reviewpack.js", "js/core/inkexport.js",
  "js/modules/shrine.js", "js/modules/reportshare.js", "js/modules/reports.js", "js/modules/dataview.js"];

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const bare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, " ");
function scripts(dir, out = []) {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const p = dir + "/" + e.name;
    if (e.isDirectory()) { if (!/^js\/(vendor|data)$/.test(p)) scripts(p, out); } else if (/\.js$/.test(e.name) && !/env\./.test(e.name)) out.push(p);
  }
  return out;
}

const own = (n) => OWN.some((o) => o[0].test(n));
/* { name: px } of the --fs-* tokens a stylesheet sets to a length */
function tokens(css) {
  const out = {};
  for (const m of bare(css).matchAll(/--fs-([\w-]+)\s*:\s*([\d.]+)px/g)) out[m[1]] = +m[2];
  return out;
}
/* uses of each extra size */
function uses(css, out = {}) {
  for (const m of bare(css).matchAll(/var\(\s*--fs-([\w-]+)/g)) if (!SEVEN[m[1]] && !own(m[1])) out[m[1]] = (out[m[1]] || 0) + 1;
  return out;
}
function sizeProblems(set, known) {
  const bad = [];
  Object.keys(SEVEN).forEach((n) => { if (set[n] !== SEVEN[n]) bad.push("--fs-" + n + " is " + set[n] + "px"); });
  Object.keys(set).forEach((n) => {
    if (set[n] < 12 && !SMALL.includes(n)) bad.push("--fs-" + n + " is under 12px");
    if (!SEVEN[n] && !own(n) && !(n in known)) bad.push("--fs-" + n + " is a new size: use one of the seven");
  });
  return bad;
}
const grown = (now, base) => Object.keys(now).filter((n) => now[n] > (base[n] || 0)).map((n) => "--fs-" + n + ": " + now[n] + " uses (was " + (base[n] || 0) + ")");
/* raw sizes: a rem, or an em of the 14px body, that comes out under 12px.
   code and kbd at 0.92em are code; a mark sized in its SVG's em is a figure */
function rawSmall(css) {
  const out = [];
  for (const m of bare(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)) for (const d of m[2].matchAll(/(?:^|[;\s])font(?:-size)?\s*:\s*([^;]+)/g)) {
    const v = d[1].match(/(?:^|\s)([\d.]+)(r?em|px)\b/);
    if (!v || /(^|,\s*)code\b/.test(m[1].trim()) || /\bfill\s*:/.test(m[2])) continue;
    if ((v[2] === "rem" ? 16 : v[2] === "em" ? 14 : 1) * v[1] < 12 && +v[1] > 0) out.push(m[1].trim().slice(0, 60) + " { " + d[0].trim().slice(0, 60) + " }");
  }
  return out;
}
const scriptSmall = (src) => (bare(src).match(/(?:font-size["']?\s*[:=]\s*["']?|fontSize\s*=\s*["']?|["']font-size["']\s*:\s*["']?)(?:\d|1[01])(?:\.\d+)?(?:px)?(?=["'\s;,})])/g) || []);

const allCss = () => stylesheets();
function count() { const now = {}; allCss().forEach((f) => uses(read(f), now)); return Object.fromEntries(Object.entries(now).sort((a, b) => a[0].localeCompare(b[0], "en", { numeric: true }))); }

step("A · the seven sizes, and nothing under 12px", () => {
  const set = tokens(read("css/tokens.css")), known = WRITE ? count() : JSON.parse(fs.readFileSync(BASE, "utf8"));
  const bad = sizeProblems(set, known);
  allCss().filter((f) => f !== "css/tokens.css").forEach((f) => Object.keys(tokens(read(f))).forEach((n) => bad.push(f + " sets --fs-" + n + ": sizes live in css/tokens.css")));
  assert(!bad.length, bad.join("\n    "));
  const all = allCss().map(read).join("\n"), gone = [...new Set([...bare(all).matchAll(/var\(\s*--fs-([\w-]+)/g)].map((m) => m[1]))].filter((n) => !(n in set));
  assert(!gone.length, "no such size: " + gone.map((n) => "--fs-" + n).join(", "));
  const idle = Object.keys(set).filter((n) => !SEVEN[n] && !bare(all).includes("var(--fs-" + n + ")"));
  assert(!idle.length, "nothing uses these any more, so delete them from css/tokens.css: " + idle.map((n) => "--fs-" + n).join(", "));
});

step("B · no extra size gains a use", () => {
  const now = count(), sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  if (WRITE) { fs.writeFileSync(BASE, JSON.stringify(now, null, 1) + "\n"); console.log("  wrote " + Object.keys(now).length + " extra sizes, " + sum(now) + " uses"); return; }
  const base = JSON.parse(fs.readFileSync(BASE, "utf8")), bad = grown(now, base);
  assert(!bad.length, "use one of the seven (12 14 16 18 22 28 40):\n    " + bad.join("\n    "));
  if (sum(now) < sum(base)) console.log("  " + (sum(base) - sum(now)) + " fewer uses than the baseline: run --write-baseline");
});

step("C · nothing small by another route", () => {
  const bad = [];
  allCss().forEach((f) => rawSmall(read(f)).forEach((b) => bad.push(f + ": " + b)));
  scripts("js").filter((f) => !FIGURES.includes(f)).forEach((f) => scriptSmall(read(f)).forEach((b) => bad.push(f + ": " + b)));
  assert(!bad.length, "under 12px:\n    " + bad.join("\n    "));
});

step("D · a paper's sheet keeps its own sizes", () => {
  const css = bare(read("css/views/exams.css")), set = tokens(read("css/tokens.css"));
  const m = css.match(/\.k-ex-ppage, \.k-ex-print \{([^}]*)\}/);
  assert(m, "css/views/exams.css points the shared sizes at the sheet's");
  const at = Object.fromEntries([...m[1].matchAll(/--fs-([\w-]+):\s*var\(--fs-([\w-]+)\)/g)].map((x) => [x[1], x[2]]));
  /* as printed before the small steps: the name is the size */
  ["11", "11-5", "12-5", "13", "13-5", "14-5", "15", "15-5", "17", "20"].forEach((n) => {
    assert(at[n] === "sheet-" + n, "--fs-" + n + " on a sheet");
    assert(set["sheet-" + n] === +n.replace("-", "."), "--fs-sheet-" + n + " is " + set["sheet-" + n] + "px");
  });
  ["11", "12", "13-5", "14", "16", "22", "26"].forEach((n) => assert(set["sheet-" + n] === +n.replace("-", "."), "--fs-sheet-" + n));
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((r) => /\.k-ex-(ppage|cover|sheet)\b/.test(r[1]) && /var\(--fs-(?!sheet-)/.test(r[2].replace(/--fs-[\w-]+:\s*var\(--fs-sheet-[\w-]+\)/g, "")));
  assert(!rules.length, "a sheet's rule uses an interface size: " + rules.map((r) => r[1].trim()).join(", "));
});

step("E · the guards bite", () => {
  const ok = Object.fromEntries(Object.entries(SEVEN));
  assert(!sizeProblems(ok, {}).length, "the seven pass");
  assert(sizeProblems({ ...ok, "11": 11 }, { "11": 1 }).length === 1, "11px is refused, even for a known name");
  assert(sizeProblems({ ...ok, "19": 19 }, {}).length === 1, "a new size is refused");
  assert(!sizeProblems({ ...ok, "fig": 11, "sheet-11": 11 }, {}).length, "a named surface may be small");
  assert(sizeProblems({ ...ok, "code-sm": 10 }, {}).length === 1, "but not every one");
  assert(sizeProblems({ ...ok, "16": 15 }, {}).length === 1, "the seven stay put");
  assert(grown(uses(".k-a { font: var(--fs-13) / 1 x; } /* var(--fs-13) */ .k-b { font-size: var(--fs-13); }"), { "13": 1 }).length === 1, "one more use is refused, a comment is not one");
  assert(rawSmall(".k-a { font-size: 0.7em; } .k-b { font: 600 0.7rem x; } .k-c { font-size: 1.05em; }").length === 2, "small em and rem");
  assert(scriptSmall('a.style.fontSize = "11px"; x("font-size: 9.5px;"); y("font-size:13px")').length === 2, "small sizes in a script");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); } catch (e) { failed++; console.log("  FAIL " + name + "\n    " + (e && e.message || e)); }
  }
  console.log(failed ? "FAILED " + failed : "ALL SMOKE283 STEPS PASS");
  process.exit(failed ? 1 : 0);
})();

#!/usr/bin/env node
/* tools/py_diff.mjs — Code's Python against real Python (the Python path),
   as cs_diff holds C# to .NET. Every Python program the content ships runs
   in the app's runner (Pyodide when it is on this machine, else its harness
   under python3) and as a plain `python3 main.py`; both must print the same
   text and stop on the same kind of error, and a written output must match.
     node tools/py_diff.mjs [PY1.]   every program, or one part's          */
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { pyPrograms } = require("./lib/code-content.js");
const { loadPy, nativeRuns } = require("./lib/py-node.js");
const only = process.argv[2];
const list = pyPrograms().filter((p) => !only || String(p.lesson).startsWith(only));
if (!list.length) { console.log("no Python programs" + (only ? " for " + only : "")); process.exit(only ? 1 : 0); }
const P = await loadPy();
if (!P) { console.error("needs python3 3.14 or tools/fetch_pyodide.mjs"); process.exit(2); }
const seen = new Map(), uniq = [];
list.forEach((p) => { const k = JSON.stringify([p.src, p.stdin, p.fs || null]); if (!seen.has(k)) { seen.set(k, uniq.length); uniq.push(p); } p.u = seen.get(k); });
const mine = P.batch(uniq.map((p) => ({ src: p.src, stdin: p.stdin, fs: p.fs, split: true, ms: 60000 })));
const real = nativeRuns(uniq.map((p) => ({ src: p.src, stdin: p.stdin, fs: p.fs })));
const norm = (s) => String(s || "").replace(/\r\n?/g, "\n").split("\n").map((l) => l.trimEnd()).join("\n").replace(/\n+$/, "");
let bad = 0;
list.forEach((p) => {
  const a = mine[p.u], b = real[p.u], err = a.error ? a.error.code : null;
  const why = norm(a.only) !== norm(b.stdout) ? "the output differs" : (err || null) !== (b.err || null) ? "the app says " + err + ", Python says " + b.err
    : p.expect != null && norm(b.stdout) !== norm(p.expect) ? "the expected output is not what Python prints"
    : p.expectNot != null && !b.err && norm(b.stdout) === norm(p.expectNot) ? "the broken program is not broken" : null;
  if (why) { bad++; console.log("✗ " + p.where + ": " + why + "\n--- app\n" + a.only + "\n--- python3\n" + b.stdout + (b.stderr || "") + (p.expect != null ? "\n--- expected\n" + p.expect : "") + "\n"); }
});
console.log((bad ? "✗ " + bad + " of " : "✓ ") + list.length + " Python program(s) agree with python3 (" + P.name + ", " + uniq.length + " different)");
process.exit(bad ? 1 : 0);

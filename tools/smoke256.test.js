/* Kurenai OS — smoke256.test.js
   Code's Python runner (the Python path; invariants 104 and 105).

     A · the harness, on the app's own Python when it is here, else python3:
         text in and out, files beside main.py, a local module, every kind of
         stop (a syntax error, an exception with its traceback, exit, an
         endless loop on one line and one that swallows every error), and
         nothing left behind for the next program.
     B · the page side: a Python lesson is main.py on "py", a C# one still is
         not; nothing is fetched and no worker starts until this device asks.
     C · in a real Chrome (needs tools/fetch_pyodide.mjs; else skipped): the
         download, a run, NumPy, input, an error, an endless loop stopped with
         the runner still answering, the network, storage and Python's road to
         JavaScript all gone, and Settings showing it ready.

   Run: node tools/smoke256.test.js */
"use strict";
const fs = require("fs");
const http = require("http");
const path = require("path");
const { loadPy, haveRuntime } = require("./lib/py-node");
const { boot } = require("./lib/app-harness");
const { findChrome, launch } = require("./lib/chrome");
const ROOT = path.resolve(__dirname, "..");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }
const steps = [];
const step = (n, f) => steps.push([n, f]);

step("A · the harness", async () => {
  const P = await loadPy();
  assert(P, "needs python3 3.14 or tools/fetch_pyodide.mjs");
  console.log("    on " + P.name);
  const R = {};
  const rs = P.batch([
    { src: "a = input()\nb = int(input('n? '))\nprint(a, b + 1)", stdin: "hi\n4" },
    { src: "import csv\nfrom shop import total\nwith open('a.csv', newline='') as f:\n    print(total(csv.reader(f)))", fs: { "a.csv": "x,2\ny,3\n", "shop.py": "def total(rows):\n    return sum(int(r[1]) for r in rows)\n" } },
    { src: "print('one')\nif True\n    pass" },
    { src: "def f(x):\n    return 1 / x\n\nprint('one')\nf(0)" },
    { src: "import sys\nprint('bye')\nsys.exit(3)" },
    { src: "while True: pass" },
    { src: "while True:\n    try:\n        1 / 0\n    except:\n        pass" },
    { src: "import builtins, random\nbuiltins.print_twice = 1\nleft_over = 5\nopen('left.txt', 'w').write('x')\nprint('ok')" },
    { src: "import os\nprint('left_over' in globals(), os.path.exists('left.txt'))" },
    { src: "from shop import total" },
    { src: "import statistics\nprint(statistics.mean([1, 3]))" },
    { src: "import statistics\nprint(statistics.mean([1, 3]))", fs: { "statistics.py": "" } },
    { src: "import statistics\nprint(statistics.mean([1, 3]))" }
  ]);
  ["io", "fs", "syn", "exc", "exit", "loop", "swallow", "mess", "clean", "gone", "warm", "shadow", "unshadow"].forEach((k, i) => { R[k] = rs[i]; });
  assert(R.shadow.error && R.shadow.error.code === "AttributeError" && R.unshadow.stdout.trim() === "2", "a file beside main.py hides a library module, for that program only: " + JSON.stringify([R.shadow, R.unshadow]));
  assert(R.io.ok && /hi 5/.test(R.io.stdout), "input and print: " + JSON.stringify(R.io));
  eq([R.fs.ok, R.fs.stdout.trim()], [true, "5"], "files and a local module");
  eq([R.syn.error.code, R.syn.error.kind, R.syn.error.line, R.syn.stdout], ["SyntaxError", "compile", 2, ""], "a syntax error, and nothing ran");
  eq([R.exc.error.code, R.exc.error.kind, R.exc.error.line, R.exc.stdout.trim()], ["ZeroDivisionError", "exception", 2, "one"], "an exception");
  assert(/main\.py/.test(R.exc.error.trace) && !/harness|<string>/.test(R.exc.error.trace), "the traceback names only the learner's file: " + R.exc.error.trace);
  assert(R.exit.stdout.trim() === "bye" && R.exit.exit === 3, "exit: " + JSON.stringify(R.exit));
  eq([R.loop.error.code, R.swallow.error.code], ["TIMEOUT", "TIMEOUT"], "endless loops stop");
  eq(R.clean.stdout.trim(), "False False", "nothing is left for the next program");
  eq(R.gone.error.code, "ModuleNotFoundError", "a module from the last program is gone");
});

step("B · nothing starts until this device asks", async () => {
  const app = await boot({ lazy: false });
  const K = app.KOS, C = K.code;
  eq([C.runnerFor("PY1.1"), C.fileFor("PY1.1"), C.langFor("PY1.1")], ["py", "main.py", "python"], "a Python lesson");
  eq([C.fileFor("1.1"), C.langFor("1.1")], ["Program.cs", null], "a C# lesson");
  assert(C.runnerFor("1.1") !== "py", "C# does not run on Python");
  assert(!(K.store.state.ui.code || {}).python, "not asked for");
  const r = await K.codeRun.run({ runner: "py", src: "print(1)" });
  assert(!r.ok && r.error.kind === "runtime", "a run says it needs Python: " + JSON.stringify(r));
  assert(!(K.store.state.ui.code || {}).python, "asking to run is not asking to download");
});

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".zip": "application/zip", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const srv = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p === "/") p = "/index.html";
  const f = path.normalize(path.join(ROOT, p));
  if (!f.startsWith(ROOT + path.sep) || /env\.local\.js$|\/\.git\//.test(f) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
  fs.createReadStream(f).pipe(res);
});
const CHROME = findChrome();
if (!CHROME || process.env.CI || !haveRuntime()) console.log("  SKIP C · " + (haveRuntime() ? "no Chrome, or CI" : "no Python runtime here (node tools/fetch_pyodide.mjs)"));
else step("C · real Python in a real browser, sealed", async () => {
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const B = await launch(CHROME);
  try {
    await B.send("Page.enable"); await B.send("Network.enable");
    await B.send("Network.setBypassServiceWorker", { bypass: true });
    await B.send("Page.addScriptToEvaluateOnNewDocument", { source: 'localStorage.setItem("kurenai-os-data-mode", "empty");' });
    await B.send("Page.navigate", { url: "http://127.0.0.1:" + srv.address().port + "/" });
    let up = false;
    for (let i = 0; i < 200 && !up; i++) { await sleep(100); up = await B.evaluate("document.readyState === 'complete' && !!(window.KOS && KOS.show && KOS.store && KOS.store.state)").catch(() => false); }
    assert(up, "the app opened");
    await B.evaluate("(() => { KOS.show('code', { page: 'settings' }); return true; })()");
    let there = false;
    for (let i = 0; i < 100 && !there; i++) { await sleep(100); there = await B.evaluate("!!(window.KOS.codePy && document.querySelector('[data-ui=\"code.python-state\"]'))"); }
    assert(there, "Settings shows Python");
    eq(await B.evaluate("KOS.codePy.runtime().state"), "absent", "before asking");
    const run = (src, stdin) => B.evaluate("KOS.codeRun.run(" + JSON.stringify({ runner: "py", src, stdin: stdin || "" }) + ")");
    await B.evaluate("(() => { KOS.codePy.startRuntime(); return true; })()");
    let st = "";
    for (let i = 0; i < 600 && st !== "ready" && st !== "failed"; i++) { await sleep(100); st = await B.evaluate("KOS.codePy.runtime().state"); }
    eq(st, "ready", "it loads (" + (await B.evaluate("KOS.codePy.runtime().error")) + ")");
    const a = await run("import numpy as np\nn = int(input())\nprint(np.arange(n).sum(), 2 ** 70)", "5");
    eq([a.ok, a.stdout.trim()], [true, "10 1180591620717411303424"], "NumPy and input");
    const e = await run("print('x')\n[][1]");
    eq([e.error.code, e.error.line], ["IndexError", 2], "an error");
    eq((await run("while True: pass")).error.code, "TIMEOUT", "an endless loop");
    eq((await run("print('still here')")).stdout.trim(), "still here", "the runner answers after it");
    for (const m of ["js", "pyodide", "pyodide.ffi", "pyodide.code", "pyodide_js", "_pyodide", "_pyodide_core"]) {
      const r = await run("import importlib\nm = importlib.import_module('" + m + "')\nprint(m)");
      assert(!r.ok, m + " is still importable: " + r.stdout);
    }
    const net = await run("import urllib.request\nprint(urllib.request.urlopen('http://127.0.0.1:" + srv.address().port + "/').status)");
    assert(!net.ok, "the network answered: " + net.stdout);
    /* pandas comes only when a program needs it: a sealed worker that has it takes over */
    const pd = await run("import pandas as pd\nprint(pd.DataFrame({'s': ['a', 'b', 'a'], 'm': [1, 2, 3]}).groupby('s')['m'].sum().to_dict())");
    eq([pd.ok, pd.stdout.trim()], [true, "{'a': 4, 'b': 2}"], "pandas, fetched on first use: " + JSON.stringify(pd.error));
    assert(!(await run("import js")).ok, "the worker with pandas is sealed too");
    const card = await B.evaluate("document.querySelector('[data-ui=\"code.python-state\"]').textContent");
    assert(/Ready/.test(card), "Settings says ready: " + card);
  } finally { await B.close(); srv.close(); }
});

(async () => {
  let failed = 0;
  for (const [n, f] of steps) {
    try { await f(); console.log("  ok " + n); } catch (e) { failed++; console.log("  FAIL " + n + "\n    " + (e.stack || e)); }
  }
  console.log("smoke256: " + (steps.length - failed) + "/" + steps.length + " steps");
  process.exit(failed ? 1 : 0);
})();

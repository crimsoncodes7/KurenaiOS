/* tools/lib/py-node.js — run Code's Python programs in Node for the gates.

     const P = await loadPy();      { run(req), batch(reqs), name }
     nativeRuns(list)               each program as a plain `python3 main.py`

   loadPy() uses the app's own runtime (Pyodide, assets/code/python/<id>/)
   when it is on this machine, and otherwise the same harness under
   python3 3.14; `name` says which. nativeRuns() is the reference
   tools/py_diff.mjs compares with: no harness at all.                     */
"use strict";
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const HARNESS = require("../../js/labs/py-harness.js");
const ROOT = path.join(__dirname, "..", "..");
const ID = (/PYTHON_ID = "([^"]+)"/.exec(fs.readFileSync(path.join(ROOT, "js/core/codepy.js"), "utf8")) || [])[1];
const DIR = path.join(ROOT, "assets/code/python", ID || "none");
/* .venv-pa: python3 with the pandas and NumPy versions the app runs (PA) */
const VENV = path.join(ROOT, ".venv-pa/bin/python3");
const PY = process.env.KOS_PYTHON || (fs.existsSync(VENV) ? VENV : "python3");
const ENV = Object.assign({}, process.env, { PYTHONHASHSEED: "0", PYTHONUTF8: "1", PYTHONDONTWRITEBYTECODE: "1" });

function pyBatch(script, input) {
  const r = spawnSync(PY, ["-c", script], { input: JSON.stringify(input), encoding: "utf8", maxBuffer: 1 << 29, env: ENV });
  if (r.status !== 0) throw new Error("python3 stopped: " + (r.stderr || r.error));
  return JSON.parse(r.stdout);
}
function harnessBatch(reqs) {
  return pyBatch(HARNESS + "\n_in = json.load(sys.stdin)\n_res = [json.loads(kurenai_run(json.dumps(r))) for r in _in]\nprint(json.dumps(_res))\n", reqs);
}
const haveRuntime = () => fs.existsSync(path.join(DIR, "kurenai-runtime.json"));

async function loadPy(opts) {
  opts = opts || {};
  if (!opts.native && haveRuntime()) {
    const { pathToFileURL } = require("url");
    const { loadPyodide } = await import(pathToFileURL(path.join(DIR, "pyodide.mjs")).href);
    const py = await loadPyodide({ indexURL: DIR + "/", env: { PYTHONHASHSEED: "0", HOME: "/home/pyodide" } });
    const has = fs.readFileSync(path.join(DIR, "kurenai-runtime.json"), "utf8");
    await py.loadPackage(has.includes("pandas") ? ["numpy", "pandas"] : "numpy", { messageCallback: () => {} });
    if (has.includes("pandas")) py.runPython("import pandas");
    py.runPython(HARNESS);
    const f = py.globals.get("kurenai_run");
    const run = (req) => JSON.parse(f(JSON.stringify(req)));
    return { name: "Pyodide " + ID, run, batch: (rs) => rs.map(run) };
  }
  const v = spawnSync(PY, ["-c", "import sys; print('%d.%d' % sys.version_info[:2])"], { encoding: "utf8" });
  if (v.status !== 0 || v.stdout.trim() !== "3.14") return null;
  return { name: "python3 " + v.stdout.trim(), run: (req) => harnessBatch([req])[0], batch: harnessBatch };
}

/* the reference: a real `python3 main.py`, many at a time */
function nativeRuns(list) {
  return pyBatch(String.raw`
import sys, os, re, json, subprocess, tempfile, shutil
from concurrent.futures import ThreadPoolExecutor
def one(p):
    d = tempfile.mkdtemp(prefix="kpy-")
    try:
        for n, b in (p.get("fs") or {}).items():
            q = os.path.join(d, n); os.makedirs(os.path.dirname(q), exist_ok=True)
            with open(q, "w", encoding="utf-8", newline="") as h: h.write(b)
        with open(os.path.join(d, "main.py"), "w", encoding="utf-8", newline="") as h: h.write(p["src"])
        try:
            r = subprocess.run([sys.executable, "main.py"], input=p.get("stdin") or "", capture_output=True, text=True, encoding="utf-8", cwd=d, timeout=10)
        except subprocess.TimeoutExpired:
            return {"ok": False, "stdout": "", "err": "TIMEOUT"}
        err = None
        if r.returncode and "Traceback" in r.stderr or (r.returncode and "Error:" in r.stderr):
            # the last "Name: words" line; a note may follow it (3.11+)
            last = [m.group(1) for m in (re.match(r"([\w.]+)(?::|$)", l) for l in r.stderr.strip().split("\n")) if m]
            named = [n for n in last if re.search(r"(Error|Exception|Exit|Iteration|Interrupt|Warning)$", n)] or last
            err = named[-1].split(".")[-1]
        return {"ok": err is None, "stdout": r.stdout, "err": err, "stderr": r.stderr}
    finally:
        shutil.rmtree(d, ignore_errors=True)
items = json.load(sys.stdin)
with ThreadPoolExecutor(8) as ex: print(json.dumps(list(ex.map(one, items))))
`, list);
}

module.exports = { loadPy, nativeRuns, haveRuntime, ID, DIR };

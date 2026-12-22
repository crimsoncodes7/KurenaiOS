/* Kurenai OS — labs/py-worker.js
   The sealed module worker for Code's Python runner (invariant 105's
   sandbox, for Python). It loads Pyodide and NumPy from
   assets/code/python/<id>/, warms them, then REMOVES the network and the
   app's storage — and Python's own road to JavaScript (the js and pyodide
   modules) — before the first learner program. js/core/codepy.js is the
   page side, with the watchdog; js/labs/py-harness.js does the running.   */
import "./py-harness.js";
const id = new URL(self.location.href).searchParams.get("id") || "";
const dir = new URL("../../assets/code/python/" + id.replace(/[^\w.-]/g, "") + "/", self.location.href).href;
/* pandas rides only a worker that asks for it (?data=1): the seal below shuts
   the network for good, so a pack is loaded before it or not at all */
const data = new URL(self.location.href).searchParams.get("data") === "1";
const post = (m) => self.postMessage(m);

/* progress: the manifest names every file and its size; each is fetched
   once here, so it lands in the service worker's cache */
async function download() {
  const m = await (await fetch(dir + "kurenai-runtime.json")).json();
  const files = m.files.filter((f) => !f.pack || (data && f.pack === "data"));
  const total = files.reduce((n, f) => n + f.bytes, 0);
  let loaded = 0;
  post({ type: "progress", loaded, total });
  await Promise.all(files.map(async (f) => {
    const r = await fetch(dir + f.name);
    if (!r.ok) throw new Error(f.name + " " + r.status);
    await r.arrayBuffer();
    loaded += f.bytes;
    post({ type: "progress", loaded, total });
  }));
}
function seal(py) {
  py.runPython([
    "import sys",
    "sys.meta_path[:] = [f for f in sys.meta_path if type(f).__name__ != 'JsFinder']",
    "for _m in [m for m in sys.modules if m in ('js', 'pyodide_js') or m.split('.')[0] in ('pyodide', '_pyodide', 'pyodide_js', 'js')]: sys.modules[_m] = None",
    "for _m in ('js', 'pyodide_js', 'pyodide', '_pyodide', '_pyodide_core'): sys.modules[_m] = None"
  ].join("\n"));
  ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "indexedDB", "caches", "BroadcastChannel"].forEach((k) => {
    try { Object.defineProperty(self, k, { value: undefined, configurable: false, writable: false }); } catch (e) { try { self[k] = undefined; } catch (e2) { /* gone */ } }
  });
}
const ready = (async () => {
  const t0 = performance.now();
  await download();
  const { loadPyodide } = await import(dir + "pyodide.mjs");
  const py = await loadPyodide({ indexURL: dir, env: { PYTHONHASHSEED: "0", HOME: "/home/pyodide" } });
  await py.loadPackage(data ? ["numpy", "pandas"] : "numpy", { messageCallback: () => {} });
  if (data) py.runPython("import pandas");
  py.runPython(self.KOS_PY_HARNESS);
  const f = py.globals.get("kurenai_run");
  const t1 = performance.now();
  f(JSON.stringify({ src: "print(sum(range(10)))" }));
  seal(py);
  post({ type: "ready", ms: Math.round(performance.now() - t0), warm: Math.round(performance.now() - t1) });
  return f;
})();
ready.catch((e) => post({ type: "failed", msg: String((e && e.message) || e) }));
self.addEventListener("message", (ev) => {
  const d = ev.data || {};
  if (d.id == null) return;
  ready.then((f) => {
    let res;
    try { res = JSON.parse(f(JSON.stringify(d.req || {}))); }
    catch (e) { res = { ok: false, stdout: "", steps: 0, ms: 0, error: { code: "RUNNER_FAILED", kind: "runner", runner: "py", line: 0, msg: "Python stopped: " + String((e && e.message) || e).split("\n").slice(-2).join(" ").trim() } }; }
    post({ id: d.id, res });
  }, () => { /* "failed" was posted */ });
});

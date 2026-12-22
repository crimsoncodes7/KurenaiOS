/* Kurenai OS — core/codepy.js
   The Python runner's page side (the Python path, docs/code-plan.md §3.6).
   Loads with content-code, so boot carries none of it; KOS.codeRun hands it
   every request whose lesson runs on "py" (KOS.code.runnerFor).

   CPython in WebAssembly (Pyodide) in a sealed module worker
   (js/labs/py-worker.js). It is an OPTIONAL DOWNLOAD like the .NET runtime:
   nothing is fetched until this device asks (state.ui.code.python); the
   service worker keeps it in kos-python-<id> across deploys. The same
   interface as KOS.codeRun's runtime (runtime, startRuntime, removeRuntime,
   runtimeSize, onRuntime), so one offer dialog serves both. A program stops
   itself past its budget; the watchdog is the backstop, and a runner still
   LOADING is never killed (CO-39).                                        */
(function () {
  "use strict";
  var PYTHON_ID = "py-314.0.8";
  var DIR = "assets/code/python/" + PYTHON_ID + "/";
  var BOOT = 90000, WATCHDOG = 9000;
  var DATA = /^[ \t]*(?:import|from)[ \t]+pandas\b/m;   // a program that needs the data pack
  var w = null, withData = false, seq = 0, pending = {}, state = null, listeners = [];
  var info = { loaded: 0, total: 0, ms: 0, warm: 0, size: null, error: null };

  function ui() { var u = KOS.store && KOS.store.state && KOS.store.state.ui; return u ? (u.code = u.code || {}) : {}; }
  function save() { if (KOS.store && KOS.store.save) KOS.store.save(); }
  function err(code, kind, msg) { return { ok: false, stdout: "", steps: 0, ms: 0, error: { code: code, kind: kind, runner: "py", line: 0, msg: msg } }; }
  function emit() {
    listeners.slice().forEach(function (f) { try { f(runtime()); } catch (e) { /* a listener's problem */ } });
    if (KOS.codeRun && KOS.codeRun._emit) KOS.codeRun._emit("py");
  }
  function set(st) { state = st; emit(); }
  function runtime() {
    var st = state;
    if (!st) st = !(typeof window.Worker === "function" && /^https?:$/.test(location.protocol)) ? "file"
      : ui().python ? (navigator.onLine === false && !w ? "offline" : "idle") : "absent";
    return { id: PYTHON_ID, state: st, wanted: !!ui().python, loaded: info.loaded, total: info.total, ms: info.ms, warm: info.warm, size: info.size, error: info.error };
  }
  function kill(why) {
    if (w) { try { w.terminate(); } catch (e) { /* gone */ } }
    w = null;
    Object.keys(pending).forEach(function (id) { var p = pending[id]; clearTimeout(p.t); delete pending[id]; p.res(p.dead(why)); });
    if (state === "ready" || state === "downloading") state = null;
  }
  function failed(msg) { info.error = msg; kill("failed"); set(navigator.onLine === false ? "offline" : "failed"); }
  function make() {
    try {
      var x = new window.Worker("js/labs/py-worker.js?id=" + encodeURIComponent(PYTHON_ID) + (withData ? "&data=1" : ""), { type: "module" });
      x.onmessage = function (ev) {
        var d = ev.data || {};
        if (d.type === "progress") { info.loaded = d.loaded; info.total = d.total; emit(); return; }
        if (d.type === "ready") { info.ms = d.ms; info.warm = d.warm; info.error = null; set("ready"); dropCaches("kos-python-" + PYTHON_ID); return; }
        if (d.type === "failed") { failed(d.msg); return; }
        var p = pending[d.id];
        if (!p) return;
        clearTimeout(p.t); delete pending[d.id];
        emit();
        p.res(d.res);
      };
      x.onerror = function (e) { failed((e && e.message) || "the worker stopped"); };
      return x;
    } catch (e) { info.error = String(e && e.message || e); set("failed"); return null; }
  }
  /* start (or reuse) the runtime; the first start is the download */
  function start() {
    if (runtime().state === "file") return false;
    if (!ui().python) { ui().python = true; save(); }
    if (!w) { w = make(); if (!w) return false; set("downloading"); w.postMessage({}); }
    return true;
  }
  function needs(st) {
    return err(st === "file" ? "RUNTIME_FILE" : "RUNTIME", "runtime", st === "file"
      ? "Python needs the app served over http(s), not opened as a file." : "This lesson runs on Python, which is not on this device yet.");
  }
  function booting(ms) { var r = err("BOOT_TIMEOUT", "runner", "Python is still loading — your code was not run. Try again in a moment."); r.ms = ms; return r; }
  function late(ms) { var r = err("TIMEOUT", "timeout", "Stopped after " + (ms / 1000) + " seconds."); r.ms = ms; return r; }
  function run(req) {
    var st = runtime().state;
    if (st === "absent" || st === "file") return Promise.resolve(needs(st));
    /* pandas: the running worker is sealed, so one that has it takes over */
    if (!withData && DATA.test([req.src || ""].concat((req.files || []).map(function (f) { return f.src || ""; }), Object.keys(req.fs || {}).map(function (n) { return /\.py$/.test(n) ? req.fs[n] : ""; })).join("\n"))) { withData = true; if (w) kill(); }
    if (!start()) return Promise.resolve(needs("failed"));
    var id = ++seq, ms = state === "ready" ? WATCHDOG : BOOT;
    var send = { files: req.files, src: req.src, stdin: req.stdin, fs: req.fs, mode: req.mode, call: req.call, budget: 2e6, ms: 3000 };
    return new Promise(function (res) {
      function dead(why) {
        if (why === "failed") return err("RUNNER_FAILED", "runner", "Python stopped before your code could run" + (info.error ? " (" + info.error + ")" : "") + ". Try again.");
        return state !== "ready" ? booting(ms) : late(ms);
      }
      var t = setTimeout(function () {
        if (!pending[id]) return;
        delete pending[id];
        var still = state !== "ready";
        /* CO-39: one still loading keeps loading */
        if (still) emit(); else { kill(); emit(); }
        res(still ? booting(ms) : late(ms));
      }, ms);
      pending[id] = { res: res, t: t, dead: dead };
      emit();
      w.postMessage({ id: id, req: send });
    });
  }
  function runtimeSize() {
    if (info.size != null || !window.fetch) return Promise.resolve(info.size);
    return window.fetch(DIR + "kurenai-runtime.json").then(function (r) { return r.ok ? r.json() : null; })
      .then(function (m) { info.size = m ? { bytes: m.bytes, gzip: m.gzipBytes, files: m.files.length } : null; return info.size; })
      .catch(function () { return null; });
  }
  function dropCaches(keep) {
    if (!window.caches || !window.caches.keys) return Promise.resolve();
    return window.caches.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) { return k.indexOf("kos-python-") === 0 && k !== keep; }).map(function (k) { return window.caches.delete(k); }));
    }).catch(function () { /* no caches */ });
  }
  function removeRuntime() {
    kill(); state = null; info.loaded = info.total = 0;
    ui().python = false;
    save();
    return dropCaches(null).then(emit);
  }
  function status() {
    var s = runtime().state;
    return { runner: "py", limitMs: WATCHDOG, bootMs: BOOT, error: info.error,
      state: s === "downloading" ? "booting" : s === "failed" || s === "offline" || s === "file" ? "failed" : Object.keys(pending).length ? "busy" : "ready" };
  }

  KOS.codePy = {
    PYTHON_ID: PYTHON_ID, RUNTIME_ID: PYTHON_ID, run: run, status: status,
    runtime: runtime, startRuntime: start, removeRuntime: removeRuntime, runtimeSize: runtimeSize,
    prune: function () { return dropCaches("kos-python-" + PYTHON_ID); },
    onRuntime: function (f) { listeners.push(f); return function () { listeners = listeners.filter(function (g) { return g !== f; }); }; },
    /* what the shared offer card and dialog say for this runtime (codeui.js) */
    WORDS: {
      name: "Python", mark: "Py", ready: "✓ Python ready",
      card: "These lessons run on real Python in this browser, downloaded once and kept on this device.",
      cardFile: "These lessons run on real Python in this browser, which needs the app served over http(s) rather than opened as a file.",
      get: "Get Python", title: "This lesson runs on Python",
      why: "The Python path runs real Python on this device. Download it once and it stays here, working offline afterwards. NumPy comes with it; pandas (about 5 MB) is added the first time a data lesson needs it.",
      meanwhile: "the C# lessons still run meanwhile", offline: "The download starts when you're back online. The C# lessons run as normal."
    },
    _reset: function () { kill(); state = null; info.error = null; withData = false; }
  };
})();

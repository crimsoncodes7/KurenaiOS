/* Kurenai OS — labs/py-harness.js
   The Python side of Code's Python runner (the Python path, docs/code-plan.md
   §3.6), as one string of Python: js/labs/py-worker.js runs it in Pyodide and
   tools/lib/py-node.js runs the SAME text under this machine's python3, so
   the app and the gates judge a program by one set of rules.

   kurenai_run(json) → json, the result shape every runner answers with
   (js/core/coderun.js): { ok, stdout, steps, ms, error, value, fs }.
     · each run is a new __main__ in an empty folder holding `fs` and the
       program's files, so `import shapes` finds shapes.py beside it;
     · a program that does not parse is a "compile" error (SyntaxError and
       its family); anything raised later is an "exception", with the line
       in the learner's file and the traceback Python itself prints;
     · lines and jumps are counted (sys.monitoring): past the budget or the clock the
       run stops as a TIMEOUT, even inside a bare `except`;
     · what a run changes outside its folder is put back.                  */
(function (root) {
  "use strict";
  var SRC = String.raw`
import sys, io, os, json, time, types, builtins, traceback, tempfile, shutil, linecache

class _KurenaiStop(BaseException):
    pass

class _Out(io.TextIOBase):
    LIMIT = 200000
    def __init__(self, sinks):
        self.sinks = sinks
        self.n = 0
    def writable(self):
        return True
    def write(self, s):
        if not isinstance(s, str):
            raise TypeError("write() argument must be str, not " + type(s).__name__)
        self.n += len(s)
        if self.n <= self.LIMIT:
            for k in self.sinks:
                k.append(s)
        elif self.n - len(s) <= self.LIMIT:
            for k in self.sinks:
                k.append("\n… output cut here\n")
        return len(s)
    def flush(self):
        pass

_TOOL = 4

def _watch(folder, budget, ms):
    mon = sys.monitoring
    state = {"n": 0, "why": None}
    end = time.perf_counter() + ms / 1000
    def line(code, no, to=None):
        f = code.co_filename
        if f != "main.py" and not f.startswith(folder):
            return mon.DISABLE
        state["n"] += 1
        if state["n"] > budget:
            state["why"] = "steps"
        elif state["n"] % 512 == 0 and time.perf_counter() > end:
            state["why"] = "clock"
        if state["why"]:
            raise _KurenaiStop()
    mon.use_tool_id(_TOOL, "kurenai")
    # a loop written on one line starts no new line: its jump back is counted
    both = mon.events.LINE | mon.events.JUMP
    mon.register_callback(_TOOL, mon.events.LINE, line)
    mon.register_callback(_TOOL, mon.events.JUMP, line)
    mon.set_events(_TOOL, both)
    def off():
        mon.set_events(_TOOL, 0)
        mon.register_callback(_TOOL, mon.events.LINE, None)
        mon.register_callback(_TOOL, mon.events.JUMP, None)
        mon.free_tool_id(_TOOL)
    return state, off

def _describe(e, folder):
    te = traceback.TracebackException(type(e), e, e.__traceback__)
    def mine(t):
        t.stack = traceback.StackSummary.from_list([f for f in t.stack if f.filename == "main.py" or f.filename.startswith(folder)])
        for f in t.stack:
            if f.filename.startswith(folder):
                f.filename = os.path.relpath(f.filename, folder)
        for u in (t.__cause__, t.__context__):
            if u is not None:
                mine(u)
    line = 0
    for f in te.stack:
        if f.filename == "main.py":
            line = f.lineno or 0
    mine(te)
    name = type(e).__name__
    last = [s for s in te.format_exception_only()][-1].strip() if not isinstance(e, SyntaxError) else (e.msg or "")
    if last.startswith(name):
        last = last[len(name):].lstrip(": ")
    elif ": " in last and last.split(": ", 1)[0].endswith("." + name):
        last = last.split(": ", 1)[1]
    if isinstance(e, SyntaxError):
        line = e.lineno or 0
    return {"code": name, "msg": last or name, "line": line, "trace": "".join(te.format()).rstrip()}

_AT_START = {"sys", "builtins", "abc", "codecs", "encodings", "io", "os", "posixpath", "site", "stat", "time", "zipimport", "marshal", "posix", "genericpath", "main"}


def kurenai_run(text):
    req = json.loads(text)
    files = req.get("files") or []
    if not files:
        files = [{"name": "main.py", "src": req.get("src") or ""}]
    main = next((f for f in files if f.get("name") == "main.py"), files[0])
    folder = os.path.realpath(tempfile.mkdtemp(prefix="kurenai-"))
    saved = (sys.stdin, sys.stdout, sys.stderr, sys.argv, list(sys.path), os.getcwd(), sys.getrecursionlimit(), dict(os.environ), sys.modules.get("__main__"), sys.dont_write_bytecode)
    before = set(sys.modules)
    shown, only = [], []
    res = {"ok": False, "stdout": "", "steps": 0, "ms": 0, "error": None}
    state, off, shadowed = {"n": 0, "why": None}, None, {}
    t0 = time.perf_counter()
    try:
        for name, body in (req.get("fs") or {}).items():
            p = os.path.join(folder, name)
            os.makedirs(os.path.dirname(p), exist_ok=True)
            with open(p, "w", encoding="utf-8", newline="") as h:
                h.write(body)
        for f in files:
            if f is not main and f.get("name"):
                with open(os.path.join(folder, f["name"]), "w", encoding="utf-8", newline="") as h:
                    h.write(f.get("src") or "")
        src = main.get("src") or ""
        given = {n for n in os.listdir(folder)}
        # a file beside main.py hides a library module of the same name, as it
        # does for a fresh python3; the few modules Python starts with stay
        for n in {g[:-3] if g.endswith(".py") else g for g in given} - _AT_START:
            for m in [m for m in sys.modules if m == n or m.startswith(n + ".")]:
                shadowed[m] = sys.modules.pop(m)
        with open(os.path.join(folder, "main.py"), "w", encoding="utf-8", newline="") as h:
            h.write(src)
        os.chdir(folder)
        sys.dont_write_bytecode = True
        sys.path[:] = [folder] + [p for p in saved[4] if p not in ("", folder)]
        sys.argv = ["main.py"]
        sys.stdin = io.StringIO(req.get("stdin") or "")
        sys.stdout = _Out([shown, only])
        sys.stderr = _Out([shown])
        linecache.clearcache()
        mod = types.ModuleType("__main__")
        mod.__dict__["__builtins__"] = builtins
        mod.__dict__["__file__"] = "main.py"
        try:
            code = compile(src, "main.py", "exec", dont_inherit=True)
        except (SyntaxError, ValueError) as e:
            res["error"] = dict(_describe(e, folder), kind="compile")
        else:
            sys.modules["__main__"] = mod
            state, off = _watch(folder, req.get("budget") or 2000000, req.get("ms") or 3000)
            try:
                exec(code, mod.__dict__)
                call = req.get("call")
                if req.get("mode") == "method" and call:
                    res["value"] = repr(mod.__dict__[call["name"]](*(call.get("args") or [])))
                res["ok"] = True
            except SystemExit as e:
                if isinstance(e.code, str):
                    sys.stderr.write(e.code + "\n")
                res["ok"] = True
                res["exit"] = 0 if e.code is None else e.code if isinstance(e.code, int) else 1
            except _KurenaiStop:
                pass
            except BaseException as e:
                off(); off = None
                res["error"] = dict(_describe(e, folder), kind="exception")
            if off:
                off(); off = None
            if state["why"]:
                res["ok"] = False
                res["error"] = {"code": "TIMEOUT", "kind": "timeout", "line": 0,
                    "msg": "Stopped after " + (format(state["n"] - 1, ",") + " steps." if state["why"] == "steps" else format((req.get("ms") or 3000) / 1000, "g") + " seconds.")}
        left = {}
        for root, dirs, names in os.walk(folder):
            dirs[:] = [d for d in dirs if d != "__pycache__"]
            for n in names:
                rel = os.path.relpath(os.path.join(root, n), folder)
                if rel == "main.py":
                    continue
                try:
                    with open(os.path.join(root, n), encoding="utf-8", newline="") as h:
                        left[rel] = h.read()
                except (OSError, UnicodeDecodeError):
                    pass
        if left:
            res["fs"] = left
    finally:
        if off:
            off()
        sys.stdin, sys.stdout, sys.stderr, sys.argv = saved[:4]
        sys.path[:] = saved[4]
        os.chdir(saved[5])
        sys.setrecursionlimit(saved[6])
        os.environ.clear(); os.environ.update(saved[7])
        if saved[8] is not None:
            sys.modules["__main__"] = saved[8]
        sys.dont_write_bytecode = saved[9]
        for n in list(sys.modules):
            f = getattr(sys.modules[n], "__file__", None) if n not in before or n in shadowed else None
            if f and f.startswith(folder):
                del sys.modules[n]
        sys.modules.update(shadowed)
        if "decimal" in sys.modules:
            d = sys.modules["decimal"]; d.setcontext(d.Context())
        if "logging" in sys.modules:
            g = sys.modules["logging"]; g.root.handlers.clear(); g.root.setLevel(g.WARNING)
        shutil.rmtree(folder, ignore_errors=True)
    res["stdout"] = "".join(shown)
    if req.get("split"):
        res["only"] = "".join(only)
    res["steps"] = state["n"]
    res["ms"] = round((time.perf_counter() - t0) * 1000)
    return json.dumps(res)
`;
  root.KOS_PY_HARNESS = SRC;
  if (typeof module === "object" && module.exports) module.exports = SRC;
})(typeof self !== "undefined" ? self : globalThis);

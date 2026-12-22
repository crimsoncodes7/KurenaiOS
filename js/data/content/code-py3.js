/* Kurenai OS — data/content/code-py3.js
   Code · the Python path, part PY3 "Tooling, testing and NumPy"
   (docs/code-plan.md §3.6, docs/python-plan.md).

   pytest, uv, mypy and Jupyter are programs you run in a terminal, so their
   commands and output are shown as {code} blocks, captured from the real
   tools (uv 0.14, pytest 9.2). In the app, tests run against PYTEST below:
   a small stand-in with pytest's own names, beside main.py as pytest.py, so
   the tests a learner writes here run unchanged under the real thing.
   NumPy comes with the app's Python. Never print a default integer dtype:
   the app is 32-bit.                                                      */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var P = function (s) { return String.raw(s).replace(/^\n/, "").replace(/\s+$/, ""); };
  function run(id, cap, src, stdin, fs) { var r = { id: id, cap: cap, src: src, stdin: stdin || "" }; if (fs) r.fs = fs; return { run: r }; }
  function page(t) { return { page: t }; }
  function call(t, h, body) { return { callout: { t: t, h: h, body: body } }; }
  function sh(cap, src) { return { code: { lang: "text", cap: cap, src: src } }; }
  function toml(cap, src) { return { code: { lang: "text", cap: cap, src: src } }; }
  function pick(r, list) { return list[r(list.length)]; }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(s); }, msg: msg }; }
  function avoid(re, msg, id) { return { id: id || "avoid", test: function (s) { return !re.test(s); }, msg: msg }; }

  /* the stand-in: test_* functions, raises, approx, fixture (with yield),
     mark.parametrize, tmp_path, capsys; pytest.main() runs the caller's */
  var PYTEST = P`
"""A small stand-in for pytest, for the app: the same names, one file."""
import contextlib, inspect, io, pathlib, re, sys, tempfile

_fixtures = {}


class _SetUp(Exception):
    """The test never started: something it asked for failed."""


class raises:
    def __init__(self, kind, match=None):
        self.kind, self.match, self.value = kind, match, None

    def __enter__(self):
        return self

    def __exit__(self, kind, value, tb):
        if kind is None:
            raise AssertionError(f"DID NOT RAISE {self.kind.__name__}")
        if not issubclass(kind, self.kind):
            return False
        self.value = value
        if self.match is not None and not re.search(self.match, str(value)):
            raise AssertionError(f"{str(value)!r} does not match {self.match!r}")
        return True


class approx:
    def __init__(self, want, rel=1e-6, abs=1e-12):
        self.want, self.rel, self.abs = want, rel, abs

    def __eq__(self, got):
        size = self.want if self.want >= 0 else -self.want
        gap = got - self.want
        return -max(self.rel * size, self.abs) <= gap <= max(self.rel * size, self.abs)

    def __repr__(self):
        return f"approx({self.want})"


def fixture(f):
    _fixtures[f.__name__] = f
    return f


class mark:
    @staticmethod
    def parametrize(names, rows):
        names = [n.strip() for n in names.split(",")]

        def wrap(f):
            f._cases = [(names, r if len(names) > 1 else (r,)) for r in rows]
            return f
        return wrap


class _Out:
    def __init__(self, text):
        self.out = text


class _Capture:
    def __init__(self):
        self.buffer = io.StringIO()

    def readouterr(self):
        text = self.buffer.getvalue()
        self.buffer.seek(0)
        self.buffer.truncate()
        return _Out(text)


def _one(f, given):
    open_, made = [], dict(given)
    with tempfile.TemporaryDirectory() as folder:
        capture = _Capture()

        def value(name):
            if name in made:
                return made[name]
            if name == "tmp_path":
                got = pathlib.Path(folder)
            elif name == "capsys":
                got = capture
            else:
                if name not in _fixtures:
                    raise LookupError(f"fixture '{name}' not found")
                make = _fixtures[name]
                got = make(**{n: value(n) for n in inspect.signature(make).parameters})
                if inspect.isgenerator(got):
                    open_.append(got)
                    got = next(got)
            made[name] = got
            return got

        try:
            with contextlib.redirect_stdout(capture.buffer):
                try:
                    ready = {n: value(n) for n in inspect.signature(f).parameters}
                except Exception as e:
                    raise _SetUp(str(e) if isinstance(e, LookupError) else f"{type(e).__name__}: {e}")
                f(**ready)
        finally:
            for g in reversed(open_):
                next(g, None)


def main(args=None):
    names = sys._getframe(1).f_globals
    passed = failed = errors = 0
    for name, f in list(names.items()):
        if not name.startswith("test_") or not callable(f):
            continue
        for keys, row in getattr(f, "_cases", [((), ())]):
            label = name + ("[" + "-".join(str(v) for v in row) + "]" if row else "")
            try:
                _one(f, dict(zip(keys, row)))
            except _SetUp as e:
                errors += 1
                print(f"{label} ERROR: {e}")
            except Exception as e:
                failed += 1
                print(f"{label} FAILED: {type(e).__name__}{': ' + str(e) if str(e) else ''}")
            else:
                passed += 1
                print(f"{label} PASSED")
    told = [f"{failed} failed"] * bool(failed) + [f"{passed} passed"] * bool(passed or failed)
    told += [f"{errors} error{'s' * (errors > 1)}"] * bool(errors)
    print(", ".join(told) or "no tests ran")
    return 1 if failed or errors else 0
`;
  var T = { "pytest.py": PYTEST };
  function withT(o) { return Object.assign({}, T, o || {}); }
  var IN_APP = call("tip", "In the app", ["The app's Python has a small `pytest.py` beside your file, with the same names.", "`pytest.main()` on the last line runs the tests here. On your computer you leave that line out and type `pytest`."]);

  K.add({ concepts: {
    "py-venv": { name: "Virtual environments", lesson: "PY3.1", about: "each project's own packages" },
    "py-pin": { name: "Versions and lock files", lesson: "PY3.1", about: "the same packages everywhere" },
    "py-layout": { name: "A project's layout", lesson: "PY3.2", about: "pyproject.toml, src, tests" },
    "py-package": { name: "Packages", lesson: "PY3.2", about: "a folder of modules" },
    "py-assert": { name: "Tests with assert", lesson: "PY3.3", about: "one claim, one test" },
    "py-raises": { name: "Testing for errors", lesson: "PY3.3", about: "pytest.raises and approx" },
    "py-fixture": { name: "Fixtures", lesson: "PY3.4", about: "set-up by parameter name" },
    "py-param": { name: "Parametrised tests", lesson: "PY3.4", about: "one test, many cases" },
    "py-trace": { name: "Tracebacks and logging", lesson: "PY3.5", about: "read from the bottom" },
    "py-timing": { name: "Measuring", lesson: "PY3.5", about: "count or time, then change" },
    "py-notebook": { name: "Notebook state", lesson: "PY3.6", about: "cells share one memory" },
    "np-array": { name: "NumPy arrays", lesson: "PY3.7", about: "shape, dtype, slices" },
    "np-vector": { name: "Whole-array arithmetic", lesson: "PY3.7", about: "no loop, axes, masks" },
    "py-port": { name: "Porting a program", lesson: "PY3.8", about: "same behaviour, new idiom" }
  } });

  /* ================================================================
     PY3.1 Environments and packages
     ================================================================ */
  K.lesson("PY3.1", {
    notes: [
      page("The problem it solves"),
      { ul: [ "Other people's code comes as **packages**, from the Python Package Index (PyPI) — Python's NuGet.", "If every project shared one set of packages, updating one for project A could break project B.", "So each project gets a **virtual environment**: its own folder of packages." ] },
      page("Core idea"),
      sh("the built-in way", "python3 -m venv .venv            # make the environment, once\nsource .venv/bin/activate       # use it (Windows: .venv\\Scripts\\activate)\npython -m pip install requests  # goes into .venv only\ndeactivate                      # stop using it"),
      { ul: [ "`.venv` is a folder with its own `python` and its own packages.", "While it is active, `python` and `pip` mean the ones inside it.", "It can always be made again, so it never goes into Git." ] },
      sh("the quick way: uv does all of it", "uv init gradebook     # a new project, in its own folder\ncd gradebook\nuv add requests       # install it and write it down\nuv run gradebook      # run the project, in its environment"),
      { ul: [ "`uv` is one fast tool for environments, packages and Python versions.", "It makes `.venv` for you, so there is nothing to activate." ] },
      page("Rules"),
      { ul: [
        "One environment a project, called `.venv`, beside the code.",
        "**Never** install into the Python that came with your computer.",
        "Write down what the project **needs** (`pyproject.toml`) and exactly what you **got** (`uv.lock`).",
        "Commit those two files. Do not commit `.venv`.",
        "The name you install is not always the name you import: `pip install beautifulsoup4`, then `import bs4`."
      ] },
      run("where", "which modules can this Python find?", P`
import importlib.util

for name in ["json", "numpy", "requestz"]:
    found = importlib.util.find_spec(name) is not None
    print(name, "found" if found else "missing")`),
      page("Variations"),
      { h: "What the version numbers mean" },
      { table: { head: ["Written", "Allows"], rows: [["`requests`", "any version"], ["`requests==2.32.3`", "that one only"], ["`requests>=2.32`", "2.32 or anything later"], ["`requests>=2.32,<3`", "2.32 up to, but not, 3.0"], ["`requests~=2.32`", "the same, shorter"]] } },
      { h: "Versions are not text" },
      run("versions", "compare the parts as numbers", P`
def parts(version):
    return tuple(int(p) for p in version.split("."))


print("2.10.0" > "2.9.0")
print(parts("2.10.0") > parts("2.9.0"))
print(parts("2.10.0"))`),
      { h: "Reading a list of requirements" },
      run("reqs", "the older requirements.txt", P`
from pathlib import Path

for line in Path("requirements.txt").read_text(encoding="utf-8").splitlines():
    line = line.split("#")[0].strip()
    if line:
        name, _, version = line.partition("==")
        print(f"{name:<10}{version or 'any'}")`, "", { "requirements.txt": "# what the shop needs\nrequests==2.32.3\nrich\npytest==9.2.0  # tests\n" }),
      { h: "Using a package that may not be there" },
      run("optional", "try it, and carry on without", P`
try:
    import fancy_tables
except ModuleNotFoundError:
    fancy_tables = None

print("Fancy" if fancy_tables else "Plain", "tables")`),
      { h: "Which Python, and is it an environment?" },
      run("version", "sys knows", P`
import sys

print(sys.version_info >= (3, 12))
print(sys.version_info.major)`),
      page("Under the hood"),
      { ul: [ "`import x` looks through the folders in `sys.path`, in order, and takes the first `x` it finds.", "Your program's own folder comes first; the environment's `site-packages` comes near the end.", "Activating an environment only changes which `python` your terminal finds first." ] },
      page("Pitfalls"),
      { h: "Installed somewhere else — ModuleNotFoundError" },
      run("pit-missing", "the package is in another environment, or none", P`
import requestz`),
      call("miscon", "\"But I installed it!\"", [ "Then `pip` and `python` are from different places.", "Use `python -m pip install …`, or `uv add`, so both are the same one." ]),
      { h: "A terminal command in a Python file — SyntaxError" },
      run("pit-shell", "pip is typed in the terminal", P`
pip install requests
import requests`),
      { h: "Comparing versions as text" },
      run("pit-text", "it picks the older one", P`
versions = ["3.9", "3.14", "3.12"]
print(max(versions))
print(max(versions, key=lambda v: tuple(map(int, v.split(".")))))`),
      { h: "Your file has a library's name — AttributeError" },
      run("pit-shadow", "import finds your file first", P`
import statistics

print(statistics.mean([1, 2, 3]))`, "", { "statistics.py": "# my notes on averages\n" }),
      page("Connections"),
      { ul: [ "**Back:** B.3 — a project file, and the packages it names.", "**Next:** PY3.2 lays out the whole project.", "**Later:** the machine-learning track installs NumPy, scikit-learn and PyTorch this way." ] },
      page("Good practice"),
      { ul: [ "Add only what you use, and remove it when you stop: `uv remove`.", "Check a package's name letter by letter: copies with nearly the same name are a real attack.", "Put `.venv/` in `.gitignore` on the first day." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *What is missing?* and *Does this version fit?*" ] },
      page("Quick reference"),
      { table: { head: ["Job", "pip and venv", "uv"], rows: [["make the environment", "`python3 -m venv .venv`", "`uv venv` (or nothing)"], ["add a package", "`python -m pip install x`", "`uv add x`"], ["add one for development", "—", "`uv add --dev pytest`"], ["get what the project needs", "`python -m pip install -r requirements.txt`", "`uv sync`"], ["run a file", "`python main.py`", "`uv run main.py`"], ["list what is there", "`python -m pip list`", "`uv pip list`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
print("10.0" > "9.0", (10, 0) > (9, 0))`, why: "As text, 1 comes before 9; as numbers, 10 is larger.", concepts: ["py-pin"] },
        { id: "p2", src: P`
import importlib.util
print(importlib.util.find_spec("nosuchthing"))`, why: "find_spec gives None when there is no such module.", concepts: ["py-venv"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap with the error import raises when a package is missing.", src: "try:\n    import turbo_maths\nexcept @@:\n    print(\"not installed\")", out: "not installed", answer: "ModuleNotFoundError", concepts: ["py-venv"] } ],
      bug: [ { id: "b1", q: "It should print the newest version, 3.14.", src: "versions = [\"3.9\", \"3.14\"]\nprint(max(versions))", out: "3.14", fixedText: "prints 3.14", why: "As text, \"3.9\" is larger than \"3.14\"; compare tuples of numbers.", concepts: ["py-pin"] } ]
    },
    flashcards: [
      ["Why a virtual environment?", "So each project has its own packages and versions."],
      ["Make one with the standard library?", "`python3 -m venv .venv`"],
      ["Add a package with uv?", "`uv add requests`"],
      ["Which goes in Git: `.venv` or `uv.lock`?", "`uv.lock`; `.venv` is made again from it."],
      ["What does a lock file record?", "The exact version of every package you got."],
      ["`requests~=2.32` allows…", "2.32 or later, but not 3.0."]
    ],
    quiz: [
      { q: "You ran `pip install rich`, but `import rich` fails. Most likely…", opts: ["rich is broken", "pip and python are from different environments", "the computer must be restarted first", "import needs a version"], ans: 1, why: "`python -m pip` makes sure they are the same one." },
      { q: "Which file says what a project needs?", opts: ["`.venv`", "`main.py`", "`pyproject.toml`", "`site-packages`"], ans: 2, why: "The lock file then records exactly what was installed." },
      { q: "`uv run main.py`…", opts: ["runs it in the project's environment", "uploads it", "installs Python for every user", "compiles it to an exe"], ans: 0, why: "uv makes the environment first if it has to." },
      { q: "Where should a project's environment live?", opts: ["In the system Python", "In your home folder, shared", "On GitHub", "In `.venv`, beside the code"], ans: 3, why: "One each, easy to find and to delete." }
    ]
  });

  /* ================================================================
     PY3.2 Laying out a project
     ================================================================ */
  var SHOP = { "shop/__init__.py": "\"\"\"A small shop.\"\"\"\nfrom .prices import total\n", "shop/prices.py": "def total(prices):\n    return sum(prices)\n", "shop/report.py": "from .prices import total\n\n\ndef line(prices):\n    return f\"Total: {total(prices):.2f}\"\n" };
  K.lesson("PY3.2", {
    notes: [
      page("The problem it solves"),
      { ul: [ "One file is fine for a script. A program that grows needs somewhere for its modules, its tests and its list of packages.", "Python has a usual shape for that. Follow it, and other people — and every tool — know where to look." ] },
      page("Core idea"),
      sh("what `uv init gradebook` makes, once you add your code and tests", "gradebook/\n├── pyproject.toml        name, version, what it needs\n├── uv.lock               exactly what it got\n├── README.md\n├── .python-version\n├── src/\n│   └── gradebook/        the package: import gradebook\n│       ├── __init__.py\n│       └── marks.py\n└── tests/\n    └── test_marks.py"),
      { ul: [ "`pyproject.toml` is the project file, like `.csproj`.", "A **package** is a folder of modules. `__init__.py` runs when the package is imported, and may be empty.", "Tests sit beside the code, not in it." ] },
      run("package", "a package beside main.py", P`
import shop
from shop.report import line

print(shop.total([2, 3]))
print(line([2, 3.5]))`, "", SHOP),
      page("Rules"),
      { ul: [
        "`import shop` runs `shop/__init__.py`.",
        "`shop.report` is the module `report.py` in that folder.",
        "Inside a package, `from .prices import total` means \"from the module beside me\". The dot matters.",
        "Names are lower case, with no spaces or hyphens: `my_shop`.",
        "Run a module inside a package with `python -m shop.report`, not by its path."
      ] },
      toml("pyproject.toml", "[project]\nname = \"gradebook\"\nversion = \"0.1.0\"\ndescription = \"Marks from a CSV file\"\nreadme = \"README.md\"\nrequires-python = \">=3.14\"\ndependencies = []\n\n[project.scripts]\ngradebook = \"gradebook:main\"\n\n[build-system]\nrequires = [\"uv_build>=0.14.0,<0.15.0\"]\nbuild-backend = \"uv_build\""),
      { ul: [ "`dependencies` is what it needs to run; `uv add` fills it in.", "`[project.scripts]` makes a command: typing `gradebook` calls `main()` in the package `gradebook`." ] },
      page("Variations"),
      { h: "Reading pyproject.toml" },
      run("toml", "tomllib is in the standard library", P`
import tomllib

with open("pyproject.toml", "rb") as f:
    project = tomllib.load(f)["project"]
print(project["name"], project["version"])
print(len(project["dependencies"]), "packages")`, "", { "pyproject.toml": "[project]\nname = \"gradebook\"\nversion = \"0.1.0\"\ndependencies = [\"rich>=14\", \"requests\"]\n" }),
      { h: "A main function that takes arguments" },
      run("args", "argparse reads the command line", P`
import argparse


def main(argv=None):
    parser = argparse.ArgumentParser(prog="gradebook")
    parser.add_argument("file")
    parser.add_argument("--top", type=int, default=3)
    args = parser.parse_args(argv)
    print(args.file, args.top)


main(["marks.csv"])
main(["marks.csv", "--top", "5"])`),
      { h: "Choosing what a package shows" },
      run("init", "__init__ picks the public names", P`
import shop

print(shop.__doc__)
print(shop.total.__module__)`, "", SHOP),
      { h: "Finding a file that travels with the code" },
      run("file", "from this file, not the current folder", P`
from pathlib import Path

here = Path(__file__).parent
print((here / "notes.txt").read_text(encoding="utf-8").strip())`, "", { "notes.txt": "beside the code\n" }),
      { h: "Splitting main from the work" },
      run("guard", "logic that can be tested, and a thin main", P`
def summary(marks):
    return f"{len(marks)} marks, best {max(marks)}"


def main():
    print(summary([72, 48, 91]))


if __name__ == "__main__":
    main()`),
      page("Pitfalls"),
      { h: "A hyphen in a name — SyntaxError" },
      run("pit-hyphen", "it reads as a minus sign", P`
import my-shop`),
      { h: "No such module in the package — ModuleNotFoundError" },
      run("pit-module", "the package is there; the module is not", P`
import shop.stock`, "", SHOP),
      { h: "No such name in the module — ImportError" },
      run("pit-name", "found the module, not the name", P`
from shop.prices import totl`, "", SHOP),
      { h: "The submodule was never imported — AttributeError" },
      run("pit-sub", "import shop does not load every module in it", P`
import shop

print(shop.stock)`, "", Object.assign({ "shop/stock.py": "items = []\n" }, SHOP)),
      { h: "A relative import in main.py — ImportError" },
      run("pit-rel", "main.py is not inside a package", P`
from .shop import total`, "", SHOP),
      page("Connections"),
      { ul: [ "**Back:** PY1.10 — modules and the `__main__` guard. B.3 — solutions and projects.", "**Next:** PY3.3 fills the `tests` folder.", "**Later:** PY3.8 lays out the gradebook this way." ] },
      page("Good practice"),
      { ul: [ "Start with one file; make a package when it stops fitting on a screen or two.", "Name modules for what they hold: `marks.py`, not `utils.py`.", "Keep `print` and `input` in `main`, and return values everywhere else. Those parts can be tested." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Read the project file* and *A command with options*." ] },
      page("Quick reference"),
      { table: { head: [".NET", "Python"], rows: [["`.csproj`", "`pyproject.toml`"], ["`packages.lock.json`", "`uv.lock`"], ["namespace", "package or module"], ["`using Shop;`", "`import shop`"], ["`dotnet add package X`", "`uv add x`"], ["`dotnet run`", "`uv run gradebook`"], ["`dotnet test`", "`uv run pytest`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import shop
print(shop.total([1, 2, 3]))`, fs: SHOP, why: "__init__.py brought total into the package itself.", concepts: ["py-package"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap to read a TOML file.", src: "import @@\n\nprint(tomllib.loads('name = \"shop\"')[\"name\"])", out: "shop", answer: "tomllib", concepts: ["py-layout"] },
        { id: "f2", q: "Fill the gap so main runs only when the file is run, not imported.", src: "def main():\n    print(\"running\")\n\n\nif __name__ == @@:\n    main()", out: "running", answer: "\"__main__\"", concepts: ["py-layout"] }
      ],
      bug: [ { id: "b1", q: "It should print Total: 5.00. The package shop has report.py with line(prices).", src: "import shop\nprint(shop.line([2, 3]))", fs: SHOP, out: "Total: 5.00", fixedText: "prints Total: 5.00", why: "line is in shop.report: import it from there.", concepts: ["py-package"] } ]
    },
    flashcards: [
      ["What is a package?", "A folder of modules, imported by its name."],
      ["What runs on `import shop`?", "`shop/__init__.py`"],
      ["Python's `.csproj`?", "`pyproject.toml`"],
      ["`from .prices import total`: what is the dot?", "This package: the module beside me."],
      ["What does `[project.scripts]` do?", "Makes a terminal command that calls one of your functions."],
      ["Which module reads TOML?", "`tomllib`, with the file opened as `\"rb\"`."]
    ],
    quiz: [
      { q: "Where do the tests go?", opts: ["In `__init__.py`", "In `tests/`", "In `.venv`", "In `pyproject.toml`"], ans: 1, why: "Beside the source, so they are not shipped with it." },
      { q: "`import shop.report` looks for…", opts: ["a class report in shop.py", "`report/shop.py`", "`shop/report.py`", "a package called shop.report on PyPI"], ans: 2, why: "A dot in an import is a step into a folder." },
      { q: "Why keep `print` out of most functions?", opts: ["Returned values can be tested and reused", "print is slow", "A module in a package cannot print", "It breaks imports"], ans: 0, why: "Let main do the printing." },
      { q: "`gradebook = \"gradebook:main\"` under `[project.scripts]` means…", opts: ["run main.py", "the version is main", "only main can be imported from gradebook", "the command gradebook calls main() in gradebook"], ans: 3, why: "The part after the colon is the function." }
    ]
  });

  /* ================================================================
     PY3.3 Testing: the first tests
     ================================================================ */
  K.lesson("PY3.3", {
    notes: [
      page("The problem it solves"),
      { ul: [ "You check a function by hand, it works, and you change it a week later. Is it still right?", "A **test** is that check written down, so it can be run again after every change.", "Python's usual tool is **pytest**. A test is just a function with `assert` in it." ] },
      page("Core idea"),
      run("first", "a function and its tests", P`
import pytest


def grade(mark):
    if mark >= 70:
        return "A"
    if mark >= 40:
        return "Pass"
    return "U"


def test_seventy_is_an_a():
    assert grade(70) == "A"


def test_below_forty_fails():
    assert grade(39) == "U"


pytest.main()`, "", T),
      { ul: [ "pytest finds every function whose name starts `test_`, in every file whose name starts `test_`.", "It calls each one. No error: it passed. An `assert` that is false: it failed." ] },
      IN_APP,
      sh("the same idea on your computer", "$ uv run pytest\n============================= test session starts ==============================\ncollected 4 items\n\ntest_shop.py ..F.                                                        [100%]"),
      { ul: [ "One character a test: `.` passed, `F` failed." ] },
      page("Rules"),
      { ul: [
        "One test, one claim. Its name says the claim.",
        "**Arrange** the inputs, **act** once, **assert** the result.",
        "Write the expected value yourself. Never compute it with the code you are testing.",
        "Tests must not depend on each other, or on their order.",
        "Test the edges: empty, one, the exact boundary, just under it."
      ] },
      sh("what a failure tells you", "    def test_takes_the_discount_off():\n>       assert total([10, 10], discount=25) == 5\nE       assert 15.0 == 5\nE        +  where 15.0 = total([10, 10], discount=25)\n\ntest_shop.py:15: AssertionError\n=========================== short test summary info ============================\nFAILED test_shop.py::test_takes_the_discount_off - assert 15.0 == 5\n========================= 1 failed, 3 passed in 0.02s =========================="),
      { ul: [ "The `>` marks the line that failed.", "The `E` lines show both sides, worked out.", "Here the code is right and the **test** is wrong: 25% off 20 is 15. Read before you fix." ] },
      page("Variations"),
      { h: "Expecting an error" },
      run("raises", "the test passes only if it raises", P`
import pytest


def withdraw(balance, amount):
    if amount > balance:
        raise ValueError("not enough money")
    return balance - amount


def test_cannot_overdraw():
    with pytest.raises(ValueError, match="not enough"):
        withdraw(10, 20)


def test_can_empty_it():
    assert withdraw(10, 10) == 0


pytest.main()`, "", T),
      { h: "Decimal answers" },
      run("approx", "approx allows a tiny difference", P`
import pytest


def test_exactly():
    assert 0.1 + 0.2 == 0.3


def test_nearly():
    assert 0.1 + 0.2 == pytest.approx(0.3)


pytest.main()`, "", T),
      { h: "Testing what was printed" },
      run("capsys", "ask for capsys", P`
import pytest


def greet(name):
    print(f"Hello, {name}")


def test_greets_by_name(capsys):
    greet("Ada")
    assert capsys.readouterr().out == "Hello, Ada\n"


pytest.main()`, "", T),
      { h: "A bug becomes a test" },
      run("regress", "write the test first, see it fail, then fix", P`
import pytest


def mean(xs):
    return sum(xs) / len(xs) if xs else None


def test_mean_of_nothing_is_none():
    # was: ZeroDivisionError on an empty class
    assert mean([]) is None


def test_mean():
    assert mean([2, 4]) == 3


pytest.main()`, "", T),
      page("Under the hood"),
      { ul: [ "`assert x, message` raises `AssertionError` when x is false. That is all it does.", "A test runner is a loop: find the functions, call each inside `try`, count." ] },
      run("tiny", "a test runner in ten lines", P`
def test_adds():
    assert 1 + 1 == 2


def test_wrong():
    assert 2 + 2 == 5, "2 + 2 is 4"


for name, f in list(globals().items()):
    if name.startswith("test_"):
        try:
            f()
            print(name, "passed")
        except AssertionError as e:
            print(name, "FAILED:", e)`),
      page("Pitfalls"),
      { h: "= in an assert — SyntaxError" },
      run("pit-eq", "compare with ==", P`
def test_total():
    assert sum([1, 2]) = 3`),
      { h: "A name pytest does not find" },
      run("pit-name", "no error, and no test", P`
import pytest


def check_total():
    assert sum([1, 2]) == 4


pytest.main()`, "", T),
      { h: "Brackets round the assert" },
      run("pit-tuple", "a tuple of two things is always true", P`
total = 5
assert (total == 3, "the total is wrong")
print("no complaint")`),
      { h: "A test that cannot fail" },
      run("pit-same", "the bug is on both sides", P`
import pytest


def area(w, h):
    return w + h


def test_area():
    w, h = 3, 4
    assert area(w, h) == w + h


pytest.main()`, "", T),
      { h: "Two tests with one name" },
      run("pit-twice", "the second replaces the first", P`
import pytest


def test_total():
    assert sum([1]) == 2


def test_total():
    assert sum([]) == 0


pytest.main()`, "", T),
      page("Connections"),
      { ul: [ "**Back:** PY2.1 — raising errors, which tests check for.", "**Next:** PY3.4 — shared set-up, and many cases from one test.", "**C#:** unit 10 does the same with xUnit: `Assert.Equal(expected, actual)`." ] },
      page("Good practice"),
      { ul: [ "See every new test fail once, or you do not know that it can.", "Run the tests before you commit.", "Test what a function promises, not how it does it." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Test the discount* and *Catch the bug*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["a test", "`def test_claim():` in `test_x.py`"], ["to check", "`assert got == want`"], ["to expect an error", "`with pytest.raises(ValueError):`"], ["to compare decimals", "`== pytest.approx(0.3)`"], ["to run them all", "`uv run pytest`"], ["to run some", "`pytest -k discount`"], ["to stop at the first failure", "`pytest -x`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import pytest


def test_a():
    assert "x" in "xyz"


def test_b():
    assert len("xyz") == 2


pytest.main()`, fs: T, why: "test_a holds. test_b's plain assert has no message, so only the error's name shows.", concepts: ["py-assert"] },
        { id: "p2", src: P`
import pytest


def test_it():
    with pytest.raises(KeyError):
        {"a": 1}["b"]


pytest.main()`, fs: T, why: "The missing key raises KeyError, which is what the test expects.", concepts: ["py-raises"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so the test expects the error.", src: "import pytest\n\n\ndef test_not_a_number():\n    with pytest.@@(ValueError):\n        int(\"abc\")\n\n\npytest.main()", fs: T, out: "test_not_a_number PASSED\n1 passed", answer: "raises", concepts: ["py-raises"] } ],
      bug: [ { id: "b1", q: "The code is right, and the test should pass.", src: "import pytest\n\n\ndef test_sum():\n    assert 0.1 * 3 == 0.3\n\n\npytest.main()", fs: T, out: "test_sum PASSED\n1 passed", fixedText: "the test passes", why: "0.1 * 3 is not exactly 0.3: compare with pytest.approx.", concepts: ["py-raises"] } ]
    },
    flashcards: [
      ["How does pytest find a test?", "A function `test_…` in a file `test_….py`."],
      ["Check that something raises?", "`with pytest.raises(ValueError):`"],
      ["Compare floats in a test?", "`assert x == pytest.approx(0.3)`"],
      ["Arrange, act, …", "assert."],
      ["What is wrong with `assert (x == 3, \"bad\")`?", "It asserts a tuple, which is always true."],
      ["Why see a test fail first?", "To know that it can."]
    ],
    quiz: [
      { q: "pytest prints `..F.` What happened?", opts: ["Four failed", "One of four failed", "Three failed", "It stopped at the third"], ans: 1, why: "One character a test, and F is a failure." },
      { q: "Which is the best expected value for `area(3, 4)`?", opts: ["`area(3, 4)`", "`3 * 4`, copied from the code", "`12`", "`anything > 0`"], ans: 2, why: "Work it out yourself, so the test can disagree with the code." },
      { q: "In a failure report, the `E` lines are…", opts: ["the values on each side", "the errors in pytest", "the end of the test", "extra tests"], ans: 0, why: "They show what the assert really compared." },
      { q: "A bug is reported. What first?", opts: ["Rewrite the function more simply", "Delete the failing test", "Add a print", "Write a test that fails because of it"], ans: 3, why: "Then you know when it is fixed, and that it stays fixed." }
    ]
  });

  /* ================================================================
     PY3.4 Testing: fixtures and parameters
     ================================================================ */
  K.lesson("PY3.4", {
    notes: [
      page("The problem it solves"),
      { ul: [ "Ten tests that each build the same basket hide what each one is really about.", "Ten tests that differ only in their numbers are one test, copied.", "**Fixtures** share the set-up. **Parametrising** runs one test over many cases." ] },
      page("Core idea"),
      run("fixture", "ask for it by name", P`
import pytest


@pytest.fixture
def basket():
    return ["tea", "milk"]


def test_starts_with_two(basket):
    assert len(basket) == 2


def test_can_add(basket):
    basket.append("eggs")
    assert basket[-1] == "eggs"


pytest.main()`, "", T),
      { ul: [ "A fixture is a function that makes something.", "A test asks for it by having a **parameter with its name**. pytest calls the fixture and passes the result in.", "Each test gets a **fresh** one, so they cannot spoil each other's." ] },
      run("param", "one test, four cases", P`
import pytest


def grade(mark):
    return "A" if mark >= 70 else "Pass" if mark >= 40 else "U"


@pytest.mark.parametrize("mark, want", [
    (70, "A"),
    (69, "Pass"),
    (40, "Pass"),
    (39, "U"),
])
def test_grade(mark, want):
    assert grade(mark) == want


pytest.main()`, "", T),
      { ul: [ "The first argument names the parameters; the second lists the cases.", "Each case is a test of its own, so one failing does not hide the others." ] },
      page("Rules"),
      { ul: [
        "A fixture's name is the parameter's name, spelt the same.",
        "Never call a fixture yourself.",
        "Fixtures can ask for other fixtures.",
        "Put a fixture that several files share in `tests/conftest.py`. Nothing needs to import it.",
        "Parametrise the **data**. If the cases need different steps, write different tests."
      ] },
      page("Variations"),
      { h: "Tidying up afterwards" },
      run("yield", "everything after yield runs at the end", P`
import pytest

log = []


@pytest.fixture
def connection():
    log.append("open")
    yield "conn"
    log.append("close")


def test_uses_it(connection):
    log.append("test with " + connection)


pytest.main()
print(log)`, "", T),
      { h: "A folder for this test only" },
      run("tmp", "tmp_path is built in", P`
import pytest


def save(path, names):
    path.write_text("\n".join(names), encoding="utf-8")


def test_saves_one_a_line(tmp_path):
    file = tmp_path / "names.txt"
    save(file, ["Ada", "Bo"])
    assert file.read_text(encoding="utf-8").splitlines() == ["Ada", "Bo"]


pytest.main()`, "", T),
      { h: "Fixtures built on fixtures" },
      run("chain", "each asks for what it needs", P`
import pytest


@pytest.fixture
def marks():
    return {"Ada": 91, "Bo": 48}


@pytest.fixture
def best(marks):
    return max(marks, key=marks.get)


def test_best(best):
    assert best == "Ada"


pytest.main()`, "", T),
      { h: "Standing in for something slow or random" },
      run("fake", "pass the awkward part in", P`
import pytest


def roll_total(times, roll):
    return sum(roll() for _ in range(times))


def test_three_rolls():
    rolls = iter([6, 1, 3])
    assert roll_total(3, lambda: next(rolls)) == 10


pytest.main()`, "", T),
      { h: "Bad inputs as cases" },
      run("bad", "one test for every wrong input", P`
import pytest


def read_mark(text):
    mark = int(text)
    if not 0 <= mark <= 100:
        raise ValueError("out of range")
    return mark


@pytest.mark.parametrize("text", ["", "abc", "-1", "101"])
def test_refuses(text):
    with pytest.raises(ValueError):
        read_mark(text)


pytest.main()`, "", T),
      page("Under the hood"),
      { ul: [ "pytest reads the names of your test's parameters and looks each one up among the fixtures.", "A fixture with `yield` is a generator (PY2.8): run to the `yield`, do the test, then run the rest." ] },
      run("inspect", "a function can be asked for its parameters", P`
import inspect


def test_basket(basket, tmp_path):
    pass


print(list(inspect.signature(test_basket).parameters))`),
      page("Pitfalls"),
      { h: "A missing bracket in the cases — SyntaxError" },
      run("pit-bracket", "count them on the last line", P`
import pytest


@pytest.mark.parametrize("a, b", [
    (1, 2),
    (3, 4),
)
def test_less(a, b):
    assert a < b`),
      { h: "A misspelt fixture" },
      run("pit-spell", "fixture 'baskt' not found: an error, as the test never started", P`
import pytest


@pytest.fixture
def basket():
    return []


def test_empty(baskt):
    assert baskt == []


pytest.main()`, "", T),
      { h: "Shared data instead of a fixture" },
      run("pit-shared", "the first test changed it for the second", P`
import pytest

basket = ["tea"]


def test_add():
    basket.append("milk")
    assert len(basket) == 2


def test_starts_with_one():
    assert len(basket) == 1


pytest.main()`, "", T),
      { h: "Forgetting to ask for it" },
      run("pit-ask", "basket is the function, not the list", P`
import pytest


@pytest.fixture
def basket():
    return ["tea"]


def test_one():
    assert basket == ["tea"]


pytest.main()`, "", T),
      page("Connections"),
      { ul: [ "**Back:** PY2.8 and PY2.9 — `yield`, and clean-up that always happens.", "**Next:** PY3.5 — when a test fails and you cannot see why.", "**C#:** `[Theory]` with `[InlineData]` is parametrising; a constructor does a fixture's job." ] },
      page("Good practice"),
      { ul: [ "Keep a fixture small, and name it for what it is: `empty_basket`.", "Prefer passing a fake in to reaching inside the code to replace something.", "Put the boundary cases side by side: 39, 40, 69, 70." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Test the postage table* and *A basket fixture*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["shared set-up", "`@pytest.fixture`"], ["clean-up too", "`yield` in the fixture"], ["many cases", "`@pytest.mark.parametrize(\"a, b\", [...])`"], ["a scratch folder", "a parameter called `tmp_path`"], ["the printed output", "a parameter called `capsys`"], ["fixtures for every file", "`tests/conftest.py`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import pytest


@pytest.mark.parametrize("n", [1, 2, 3])
def test_odd(n):
    assert n % 2 == 1


pytest.main()`, fs: T, why: "Three cases, and only 2 is not odd.", concepts: ["py-param"] },
        { id: "p2", src: P`
import pytest


@pytest.fixture
def xs():
    return [1]


def test_grow(xs):
    xs.append(2)
    assert len(xs) == 2


def test_fresh(xs):
    assert len(xs) == 1


pytest.main()`, fs: T, why: "Each test gets a list of its own.", concepts: ["py-fixture"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so the test receives the fixture.", src: "import pytest\n\n\n@pytest.fixture\ndef marks():\n    return [50, 70]\n\n\ndef test_mean(@@):\n    assert sum(marks) / len(marks) == 60\n\n\npytest.main()", fs: T, out: "test_mean PASSED\n1 passed", answer: "marks", concepts: ["py-fixture"] } ],
      bug: [ { id: "b1", q: "Both cases are right; the test's boundary case is written wrongly. Make both pass.", src: "import pytest\n\n\n@pytest.mark.parametrize(\"mark, want\", [(40, True), (39, True)])\ndef test_pass(mark, want):\n    assert (mark >= 40) == want\n\n\npytest.main()", fs: T, out: "test_pass[40-True] PASSED\ntest_pass[39-False] PASSED\n2 passed", fixedText: "both cases pass", why: "39 is below the pass mark, so it should expect False.", concepts: ["py-param"] } ]
    },
    flashcards: [
      ["How does a test get a fixture?", "By having a parameter with the fixture's name."],
      ["When does the code after `yield` run?", "After the test, even if it failed."],
      ["One test over many cases?", "`@pytest.mark.parametrize(\"a, b\", [(1, 2), …])`"],
      ["A temporary folder in a test?", "The built-in fixture `tmp_path`."],
      ["Where do shared fixtures go?", "`tests/conftest.py`"],
      ["Is a fixture shared between tests?", "No: each test gets a fresh one, unless you widen its scope."]
    ],
    quiz: [
      { q: "Three cases, and the second fails. What do you see?", opts: ["One failure, the rest not run", "One failed and two passed", "Three failures", "An error in pytest"], ans: 1, why: "Each case is its own test." },
      { q: "Best way to test code that rolls dice?", opts: ["Run it many times until it passes", "Test only the type", "Pass the roll in, and give a fixed one", "Do not test it"], ans: 2, why: "Then the answer is known." },
      { q: "`def test_x(basket):` and there is no such fixture…", opts: ["basket is None", "the test is skipped", "pytest makes an empty one for you", "an error: fixture 'basket' not found"], ans: 3, why: "pytest lists the fixtures it does have." },
      { q: "Which belongs in a fixture?", opts: ["Set-up that several tests need", "The assert", "Every number in the test", "The function being tested"], ans: 0, why: "Keep what the test is about in the test." }
    ]
  });

  /* ================================================================
     PY3.5 Debugging, logging and timing
     ================================================================ */
  K.lesson("PY3.5", {
    notes: [
      page("The problem it solves"),
      { ul: [ "A program fails, gives a wrong answer, or is slow. Guessing is the slowest way to find out why.", "Python tells you a lot, if you know where to look: the **traceback**, the **debugger**, the **log** and the **timer**." ] },
      page("Core idea"),
      run("calls", "report calls average", P`
def average(marks):
    return sum(marks) / len(marks)


def report(name, marks):
    print(f"{name}: {average(marks):.1f}")


report("Ada", [90, 80])`),
      sh("add report(\"Bo\", []) as line 10: read it from the bottom up", "Traceback (most recent call last):\n  File \"main.py\", line 10, in <module>\n    report(\"Bo\", [])\n    ~~~~~~^^^^^^^^^^\n  File \"main.py\", line 6, in report\n    print(f\"{name}: {average(marks):.1f}\")\n                     ~~~~~~~^^^^^^^\n  File \"main.py\", line 2, in average\n    return sum(marks) / len(marks)\n           ~~~~~~~~~~~^~~~~~~~~~~~\nZeroDivisionError: division by zero"),
      { ul: [ "**Last line:** what went wrong: `ZeroDivisionError: division by zero`.", "**Just above it:** the line it happened on, in `average`.", "**Further up:** who called it: `report`, from the last line of the file.", "The mistake is often not where it stopped. `average` is fine; an empty list reached it." ] },
      page("Rules"),
      { ul: [
        "Read the last line first, then go up to the first line that is **yours**.",
        "Make the failure small: the shortest input that still goes wrong.",
        "Change one thing at a time, and run again.",
        "Log to say what a program is doing; print to give its answer.",
        "Measure before you make anything faster."
      ] },
      page("Variations"),
      { h: "See a value, with its name" },
      run("repr", "!r shows the quotes and the spaces", P`
name = "Ada "
print(f"{name=}")
print(f"[{name}] {name!r}")`),
      { h: "Stop and look around" },
      sh("breakpoint() opens the debugger in the terminal", "(Pdb) p marks        print a value\n(Pdb) n              next line\n(Pdb) s              step into the call\n(Pdb) c              carry on\n(Pdb) w              where am I?\n(Pdb) q              quit"),
      { ul: [ "Write `breakpoint()` on the line where you want to stop. Your editor's breakpoints do the same job." ] },
      { h: "Logging" },
      run("logging", "levels you can turn up and down", P`
import logging
import sys

logging.basicConfig(level=logging.INFO, stream=sys.stdout,
                    format="%(levelname)s %(message)s")
log = logging.getLogger("shop")

log.debug("prices: %s", [2, 3])
log.info("loaded %d prices", 2)
log.warning("no price for %s", "milk")`),
      { h: "An error in the log, and the program goes on" },
      run("logexc", "keep going, but leave a record", P`
import logging
import sys

logging.basicConfig(stream=sys.stdout, format="%(levelname)s %(message)s")

for text in ["4", "x", "6"]:
    try:
        print(int(text) * 2)
    except ValueError as e:
        logging.warning("skipped %r (%s)", text, type(e).__name__)`),
      { h: "Counting instead of timing" },
      run("count", "a count is the same on every computer", P`
steps = 0


def has_pair(xs, target):
    global steps
    for i, a in enumerate(xs):
        for b in xs[i + 1:]:
            steps += 1
            if a + b == target:
                return True
    return False


for n in [10, 100, 500]:
    steps = 0
    has_pair(range(n), -1)
    print(f"{n:>5}{steps:>8}")`),
      { h: "Timing" },
      sh("timeit runs a line many times (your numbers will differ)", "$ python -m timeit -s \"xs = list(range(10000))\" \"9999 in xs\"\n$ python -m timeit -s \"xs = set(range(10000))\" \"9999 in xs\"\n\n$ python -m cProfile -s cumtime main.py     # where does the time go?"),
      page("Under the hood"),
      { ul: [ "Each call puts a **frame** on the stack: its local names, and where to go back to.", "An exception climbs back through the frames looking for an `except`. The traceback is the list of frames it left." ] },
      run("frames", "the traceback as data", P`
import traceback


def inner():
    return {}["key"]


def outer():
    return inner()


try:
    outer()
except KeyError as e:
    for frame in traceback.extract_tb(e.__traceback__):
        print(frame.name, "-", frame.line)`),
      page("Pitfalls"),
      { h: "A bracket that is never closed — SyntaxError" },
      run("pit-above", "it names the line where the bracket opened", P`
print(sum([1, 2, 3])
print("done")`),
      { h: "Hiding the evidence" },
      run("pit-pass", "the real mistake was a misspelt name", P`
marks = [70, 80]
try:
    print(sum(marks) / len(mark))
except Exception:
    print("No marks")`),
      { h: "The error is far from the mistake — TypeError" },
      run("pit-far", "a function that forgot to return", P`
def double(x):
    x * 2


a = double(4)
print("so far, so good")
print(a + 1)`),
      { h: "Only the first problem is shown" },
      run("pit-first", "fix it, run again, and meet the next", P`
prices = {"tea": "2"}
print(prices["tea"] + 1)
print(prices["milk"])`),
      page("Connections"),
      { ul: [ "**Back:** PY2.1 exceptions; 12.1 counting steps and Big O.", "**Next:** PY3.6 — notebooks, where the state you cannot see causes the bugs.", "**Later:** PY3.7 makes number work faster by leaving the loop to NumPy." ] },
      page("Good practice"),
      { ul: [ "Say the bug out loud: what you expected, what you got.", "Take your debugging prints out, or turn them into `log.debug`.", "Once it is fixed, add the test that would have caught it." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Skip and report* and *Fewer steps*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Use"], rows: [["what failed", "the traceback's last line"], ["a value with its name", "`print(f\"{x=}\")`"], ["to stop and look", "`breakpoint()`"], ["a record of a run", "`logging`"], ["the time of one line", "`python -m timeit`"], ["where the time goes", "`python -m cProfile`"]] } },
      { table: { head: ["Level", "For"], rows: [["`DEBUG`", "details, usually hidden"], ["`INFO`", "it is working"], ["`WARNING`", "odd, but carrying on (the default level)"], ["`ERROR`", "something failed"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
def f(x):
    print("in f")
    return g(x)


def g(x):
    print("in g")
    return x[0]


print(f("abc"))`, why: "f prints, then calls g; the value comes back through both.", concepts: ["py-trace"] },
        { id: "p2", src: P`
x = "5"
print(f"{x=}")`, why: "= shows the name and the value as code, with its quotes.", concepts: ["py-trace"] },
        { id: "p3", src: P`
steps = 0
for i in range(5):
    for j in range(i):
        steps += 1
print(steps)`, why: "0 + 1 + 2 + 3 + 4.", concepts: ["py-timing"] }
      ],
      bug: [ { id: "b1", q: "It should print 8.", src: "def double(x):\n    x * 2\n\n\nprint(double(4))", out: "8", fixedText: "prints 8", why: "The function worked it out and never returned it.", concepts: ["py-trace"] } ]
    },
    flashcards: [
      ["Where do you start reading a traceback?", "At the last line."],
      ["Stop a program and look around?", "`breakpoint()`"],
      ["Show a name and its value?", "`print(f\"{x=}\")`"],
      ["Default level of `logging`?", "`WARNING`: INFO and DEBUG are hidden."],
      ["Time one line?", "`python -m timeit \"…\"`"],
      ["Why count steps rather than time them?", "A count is the same on every run and computer."]
    ],
    quiz: [
      { q: "The traceback ends in a library's file. Where do you look?", opts: ["In the library", "At the last line that is your own code", "At the first line, and no further", "On the internet"], ans: 1, why: "You probably passed the library something wrong." },
      { q: "`except Exception: pass` is bad because…", opts: ["it is slow", "it only works the first time", "it hides mistakes you did not expect", "it is a syntax error"], ans: 2, why: "A misspelt name would vanish without a word." },
      { q: "Your program is slow. First…", opts: ["measure where the time goes", "rewrite it in C#", "take the functions out", "add more memory"], ans: 0, why: "It is rarely where you think." },
      { q: "Which shows by default?", opts: ["`log.debug`", "`log.info`", "Neither, and nothing else either", "`log.warning`"], ans: 3, why: "The default level is WARNING." }
    ]
  });

  /* ================================================================
     PY3.6 Notebooks
     ================================================================ */
  K.lesson("PY3.6", {
    notes: [
      page("The problem it solves"),
      { ul: [ "When you explore data you try one step, look at it, and then decide the next one.", "Running a whole script each time is slow, and the results scroll away.", "A **notebook** splits a program into cells. You run one at a time, and its output stays under it — with text and charts beside it." ] },
      page("Core idea"),
      sh("starting one", "uv add --dev jupyterlab\nuv run jupyter lab         # opens in your browser\n\n# VS Code and PyCharm open .ipynb files too"),
      { ul: [ "Every cell shares **one memory**, called the kernel.", "A cell's last value is shown without `print`.", "Cells run in the order **you** run them, not the order they are written in." ] },
      run("cells", "three cells, one memory", P`
memory = {}

cell_1 = "marks = [72, 48, 91]"
cell_2 = "marks.append(64)"
cell_3 = "print(len(marks), sum(marks))"

for cell in [cell_1, cell_2, cell_3]:
    exec(cell, memory)`),
      { ul: [ "`exec` runs text as code. This is close to what the kernel does, with `memory` as its names." ] },
      page("Rules"),
      { ul: [
        "The number in `[ ]` beside a cell is the order it ran in.",
        "Editing a cell changes nothing until you run it again.",
        "Deleting a cell does **not** delete the names it made.",
        "Before you trust or share a notebook: **Restart kernel and run all cells**.",
        "Move code that works into a `.py` module, and import it."
      ] },
      run("order", "the same cells, one run twice", P`
def run(cells, order):
    memory = {}
    for n in order:
        exec(cells[n], memory)
    return memory["marks"]


cells = {1: "marks = [72, 48]", 2: "marks.append(64)"}
print(run(cells, [1, 2]))
print(run(cells, [1, 2, 2, 2]))
print(run(cells, [1, 2, 1]))`),
      page("Variations"),
      { h: "What a notebook file is" },
      run("ipynb", "JSON, with your outputs saved inside it", P`
import json

nb = json.loads(open("a.ipynb", encoding="utf-8").read())
for cell in nb["cells"]:
    print(cell["cell_type"], cell.get("execution_count"), "".join(cell["source"]))`, "", { "a.ipynb": JSON.stringify({ cells: [{ cell_type: "markdown", source: ["# Marks"] }, { cell_type: "code", execution_count: 4, source: ["mean = 70"], outputs: [] }, { cell_type: "code", execution_count: 2, source: ["print(mean)"], outputs: [] }], nbformat: 4, nbformat_minor: 5, metadata: {} }) }),
      { h: "Spotting cells run out of order" },
      run("spot", "the counts should go up", P`
counts = [4, 2, 5]
in_order = all(a < b for a, b in zip(counts, counts[1:]))
print("fine" if in_order else "run out of order")`),
      { h: "Commands only a notebook has" },
      sh("% and ! are Jupyter's, not Python's", "%timeit sum(range(1000))      # time a line\n%pip install rich             # into this kernel's environment\n!ls data                      # a terminal command\nmean?                         # help on a name\n%load_ext autoreload          # pick up edits to your modules\n%autoreload 2"),
      { h: "Keeping work in a module" },
      run("module", "the notebook calls it; tests can too", P`
from cleaning import tidy

print(tidy(["  Ada ", "", "BO"]))`, "", { "cleaning.py": "def tidy(names):\n    return [n.strip().title() for n in names if n.strip()]\n" }),
      page("Pitfalls"),
      { h: "A cell above was never run — NameError" },
      run("pit-order", "the kernel only knows what has run", P`
memory = {}
exec("print(total)", memory)`),
      { h: "It works only because of a deleted cell" },
      run("pit-deleted", "fine today, broken after a restart", P`
memory = {}
exec("rate = 0.2", memory)       # this cell was deleted later
exec("print(100 * rate)", memory)

fresh = {}
try:
    exec("print(100 * rate)", fresh)
except NameError as e:
    print("After a restart:", e)`),
      { h: "Running a cell twice" },
      run("pit-twice", "20% off, and off again", P`
memory = {"price": 100}
cell = "price = price * 0.8"
exec(cell, memory)
exec(cell, memory)
print(round(memory["price"], 2))`),
      { h: "A % command in a .py file — SyntaxError" },
      run("pit-magic", "Python does not know it", P`
%timeit sum(range(10))`),
      call("miscon", "Before you share one", [ "The outputs are saved in the file: tables of names, and keys you printed.", "Clear them, or look through them, before you commit it." ]),
      page("Choosing"),
      { table: { head: ["A notebook", "A .py file"], rows: [["exploring data", "a program people run"], ["a chart beside its explanation", "code that needs tests"], ["trying an idea", "code used in two places"], ["teaching and reports", "anything that runs by itself"]] } },
      page("Connections"),
      { ul: [ "**Back:** PY1.10 — a module is where finished code belongs.", "**Next:** PY3.7, NumPy, which you will often use in a notebook.", "**Later:** most machine-learning work starts in one." ] },
      page("Good practice"),
      { ul: [ "Put imports and settings in the first cell.", "Give a changed value a new name — `sale_price`, not `price` — so running the cell twice is harmless.", "One idea a cell, with a line of text above it." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Did it run in order?* and *Restart and run all*." ] },
      page("Quick reference"),
      { table: { head: ["Key", "Does"], rows: [["Shift + Enter", "run the cell and move on"], ["Esc, then A or B", "a new cell above or below"], ["Esc, then M or Y", "make it text, or code"], ["Kernel › Restart and run all", "the honest check"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
memory = {}
for cell in ["x = 1", "x = x + 1", "x = x + 1"]:
    exec(cell, memory)
print(memory["x"])`, why: "The cells share one memory, so x keeps growing.", concepts: ["py-notebook"] },
        { id: "p2", src: P`
memory = {}
exec("a = 5", memory)
exec("b = a * 2", memory)
exec("a = 100", memory)
print(memory["b"])`, why: "Changing a does not run b's cell again.", concepts: ["py-notebook"] },
        { id: "p3", src: P`
counts = [1, 3, 2]
print(counts == sorted(counts))`, why: "The third cell ran before the second.", concepts: ["py-notebook"] }
      ],
      bug: [ { id: "b1", q: "The cell is run twice. Change the cell so it prints 80.0 however often it runs.", src: "memory = {\"price\": 100}\ncell = \"price = price * 0.8\"\nexec(cell, memory)\nexec(cell, memory)\nprint(memory[\"price\"])", out: "80.0", fixedText: "prints 80.0", why: "Work from a value the cell does not change: keep the full price, or set price = 100 * 0.8.", concepts: ["py-notebook"] } ]
    },
    flashcards: [
      ["What do a notebook's cells share?", "One memory: the kernel."],
      ["What does the number in `[ ]` mean?", "The order the cell ran in."],
      ["The honest check before sharing?", "Restart the kernel and run all cells."],
      ["You delete a cell that set `x`. Is `x` gone?", "No, not until the kernel restarts."],
      ["What format is an `.ipynb` file?", "JSON, with the outputs saved in it."],
      ["Where should finished code go?", "In a `.py` module the notebook imports."]
    ],
    quiz: [
      { q: "The cells show `[1]`, `[5]`, `[3]`. You should…", opts: ["trust the output", "restart and run all", "renumber them", "delete the second"], ans: 1, why: "They were run out of order, so the result may not be repeatable." },
      { q: "You edit cell 1, but cell 2 still shows the old answer. Why?", opts: ["The file was not saved", "Python cached it", "Neither cell has been run again", "Cells cannot depend on each other"], ans: 2, why: "Editing a cell does not run it. Run cell 1, then cell 2." },
      { q: "Which is a poor fit for a notebook?", opts: ["A program that runs every night by itself", "A first look at a data set you were sent", "A chart with notes", "Trying an idea"], ans: 0, why: "Use a .py file, with tests." },
      { q: "`!ls` works in a notebook because…", opts: ["it is Python", "ls is a module", "the kernel always runs on Linux", "Jupyter passes the line to the terminal"], ans: 3, why: "In a .py file it is a syntax error." }
    ]
  });

  /* ================================================================
     PY3.7 A first look at NumPy
     ================================================================ */
  K.lesson("PY3.7", {
    notes: [
      page("The problem it solves"),
      { ul: [ "Data and AI work is arithmetic on millions of numbers.", "A Python loop handles them one at a time, and each number is a whole object: slow.", "**NumPy** keeps them side by side in memory and does the loop in fast compiled code. You write the sum once, for the whole **array**." ] },
      page("Core idea"),
      run("first", "arithmetic on every element", P`
import numpy as np

prices = np.array([2.0, 3.5, 10.0])
print(prices * 1.2)
print(prices + 1)
print(prices.sum(), prices.mean(), prices.max())`),
      run("both", "two arrays, element by element", P`
import numpy as np

price = np.array([2.0, 3.5, 10.0])
count = np.array([3, 2, 1])
print(price * count)
print((price * count).sum())`),
      run("shape", "a table is a two-dimensional array", P`
import numpy as np

marks = np.array([[72, 48, 91],
                  [60, 55, 80]])
print(marks.shape)
print(marks[0, 2])
print(marks[1])
print(marks[:, 0])`),
      { ul: [ "`shape` is (rows, columns).", "`marks[row, column]` picks one; `:` means all of them." ] },
      page("Rules"),
      { ul: [
        "Everything in an array has **one type**, its `dtype`.",
        "An array has a fixed size. You make a new one rather than append.",
        "`+ - * /` work on each element, so the shapes must match — or stretch to match.",
        "`axis=0` goes **down** the rows and gives one answer a column. `axis=1` goes **across** and gives one a row.",
        "A slice is a **view** of the same numbers, not a copy. Lists are the other way round."
      ] },
      run("axis", "down the columns, across the rows", P`
import numpy as np

marks = np.array([[72, 48, 91],
                  [60, 55, 80]])
print(marks.sum())
print(marks.mean(axis=0))
print(marks.max(axis=1))`),
      page("Variations"),
      { h: "Making arrays" },
      run("make", "zeros, ranges and even steps", P`
import numpy as np

print(np.zeros(3))
print(np.arange(0, 10, 3))
print(np.linspace(0, 1, 5))
print(np.arange(6).reshape(2, 3))`),
      { h: "Choosing with a test" },
      run("mask", "a mask is an array of True and False", P`
import numpy as np

marks = np.array([72, 38, 91, 55])
passed = marks >= 40
print(passed)
print(marks[passed])
print(passed.sum(), "passed")
print(np.where(marks >= 40, "pass", "retake"))`),
      { h: "Broadcasting: a row against a table" },
      run("broadcast", "the row is used for every row", P`
import numpy as np

marks = np.array([[40.0, 20.0],
                  [30.0, 10.0]])
out_of = np.array([50.0, 20.0])
print(marks / out_of * 100)`),
      { h: "Random numbers you can repeat" },
      run("random", "the same seed, the same numbers", P`
import numpy as np

a = np.random.default_rng(7).integers(1, 7, size=5)
b = np.random.default_rng(7).integers(1, 7, size=5)
print((a == b).all(), a.min() >= 1, a.max() <= 6)`),
      { h: "Matrix multiplication" },
      run("matmul", "@ is not *", P`
import numpy as np

a = np.array([[1, 2],
              [3, 4]])
v = np.array([10, 1])
print(a @ v)
print(a * v)`),
      page("Under the hood"),
      { ul: [ "A list holds references to number objects scattered about memory. An array holds the numbers themselves, in one block.", "Because a slice is a view, taking one is quick however large it is. Changing it changes the original." ] },
      run("view", "a slice shares; copy() does not", P`
import numpy as np

a = np.array([1, 2, 3, 4])
part = a[1:3]
part[0] = 99
print(a)
safe = a[1:3].copy()
safe[0] = 0
print(a)`),
      page("Pitfalls"),
      { h: "A bracket short — SyntaxError" },
      run("pit-bracket", "a table needs two at each end", P`
import numpy as np

a = np.array([[1, 2], [3, 4])
print(a)`),
      { h: "Shapes that do not fit — ValueError" },
      run("pit-shape", "three numbers against two", P`
import numpy as np

print(np.array([1, 2, 3]) + np.array([1, 2]))`),
      { h: "if on a whole array — ValueError" },
      run("pit-if", "ask any() or all()", P`
import numpy as np

marks = np.array([50, 30])
if marks >= 40:
    print("passed")`),
      { h: "and between masks — ValueError" },
      run("pit-and", "use & with brackets round each side", P`
import numpy as np

m = np.array([35, 55, 75])
print(m[(m >= 40) & (m < 70)])
print(m[m >= 40 and m < 70])`),
      { h: "* on a list is not * on an array" },
      run("pit-list", "one repeats, the other multiplies", P`
import numpy as np

print([1, 2] * 2)
print(np.array([1, 2]) * 2)`),
      { h: "Whole-number arrays stay whole" },
      run("pit-int", "the .9 is lost", P`
import numpy as np

a = np.array([1, 2, 3])
a[0] = 9.9
print(a)`),
      page("Connections"),
      { ul: [ "**Back:** PY1.5 lists and slices; vectors and matrices from Maths.", "**Next:** PY3.8 brings the whole course together.", "**Later:** the machine-learning track (PB) builds everything on these arrays." ] },
      page("Good practice"),
      { ul: [ "`import numpy as np`: everyone does, so everyone can read it.", "If you are writing a `for` loop over an array, look for the whole-array way first.", "Print `.shape` when something does not fit." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Scale the marks* and *Best in each subject*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["an array", "`np.array([1, 2, 3])`"], ["its size", "`a.shape`"], ["a column", "`a[:, 0]`"], ["the ones that fit a test", "`a[a > 5]`"], ["a mean for each column", "`a.mean(axis=0)`"], ["the position of the largest", "`a.argmax()`"], ["another shape", "`a.reshape(2, 3)`"], ["a real copy", "`a.copy()`"], ["a matrix product", "`a @ b`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np
a = np.array([1, 2, 3])
print(a * a, a.sum())`, why: "* works element by element.", concepts: ["np-vector"] },
        { id: "p2", src: P`
import numpy as np
a = np.array([[1, 2], [3, 4], [5, 6]])
print(a.shape, a[2, 0])
print(a.sum(axis=0))`, why: "Three rows and two columns; axis 0 adds down each column.", concepts: ["np-array"] },
        { id: "p3", src: P`
import numpy as np
a = np.array([5, 12, 7])
print(a[a > 6])`, why: "The mask keeps the ones where the test is True.", concepts: ["np-vector"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap for one mean a row.", src: "import numpy as np\n\na = np.array([[2, 4], [6, 8]])\nprint(a.mean(axis=@@))", out: "[3. 7.]", answer: "1", concepts: ["np-vector"] } ],
      bug: [ { id: "b1", q: "It should print [1 2 3]: changing the part must not change a.", src: "import numpy as np\n\na = np.array([1, 2, 3])\npart = a[:2]\npart[0] = 50\nprint(a)", out: "[1 2 3]", fixedText: "prints [1 2 3]", why: "A slice is a view: take a .copy().", concepts: ["np-array"] } ]
    },
    flashcards: [
      ["`np.array([1, 2]) * 3`?", "`[3 6]`: each element."],
      ["What does `a.shape` give?", "The size of each dimension: (rows, columns)."],
      ["`a.mean(axis=0)` on a table?", "One mean for each column."],
      ["Is a slice of an array a copy?", "No, a view: changing it changes the original."],
      ["Keep the values over 5?", "`a[a > 5]`"],
      ["`*` or `@` for a matrix product?", "`@`"],
      ["Join two masks?", "`(a > 1) & (a < 9)`, with the brackets."]
    ],
    quiz: [
      { q: "Why is NumPy faster than a loop?", opts: ["It guesses", "It rounds, using less precise numbers", "One type, one block of memory, a compiled loop", "It skips the zeros"], ans: 2, why: "The loop still happens, but not in Python." },
      { q: "`np.array([1, 2, 3]) + 10` gives…", opts: ["`[1 2 3 10]`", "`[11 12 13]`", "an error", "`16`"], ans: 1, why: "The 10 is stretched to every element." },
      { q: "A table has shape (100, 4). `a.max(axis=0)` has…", opts: ["4 values", "100 values", "1 value", "400 values"], ans: 0, why: "It goes down the rows, one answer a column." },
      { q: "`if marks > 40:` on an array fails because…", opts: ["arrays cannot be compared", "40 is not an array", "it needs a loop", "there are many answers, not one"], ans: 3, why: "Say (marks > 40).any() or .all()." }
    ]
  });

  /* ================================================================
     PY3.8 Practise: the gradebook, in Python
     ================================================================ */
  var MARKS = "name,maths,physics,english\nAda,91,78,85\nKai,74,62,66\nLin,88,93,79\nZed,40,52,47\n";
  var MESSY = "name,maths,physics,english\nAda,91,78,85\nKai,74,,66\n\nLin,88,93,x\nMo,63,71\n";
  K.lesson("PY3.8", {
    notes: [
      page("The problem it solves"),
      { ul: [ "You built a gradebook in C# (capstone 2). Now you build the same program in Python.", "**Porting** a program shows you what a language is good at: you already know what it must do, so all your attention goes on how it is written.", "This lesson takes it apart. The capstone puts it together." ] },
      page("Core idea"),
      { ul: [ "Port the **behaviour**, not the lines. C# written in Python works, and reads badly.", "Ask of each piece: what is Python's own way to do this?" ] },
      { table: { head: ["In the C# gradebook", "In Python"], rows: [["an `int[]` of marks with −1 for missing", "a `dict` of subject to mark, with `None`"], ["`names`, `subjects` and `marks` kept in step", "a list of `Student` objects"], ["`int.TryParse`", "`try: int(text)`"], ["a loop with a total and a count", "`sum(...) / len(...)`"], ["a `switch` on the command", "`match`"], ["`StringBuilder` for a row", "an f-string and `join`"]] } },
      run("student", "one object instead of three lists", P`
from dataclasses import dataclass


@dataclass
class Student:
    name: str
    marks: dict[str, int | None]

    @property
    def average(self):
        have = [m for m in self.marks.values() if m is not None]
        return sum(have) / len(have) if have else None


ada = Student("Ada", {"maths": 91, "physics": 78, "english": None})
print(ada.average)
print(Student("Bo", {"maths": None}).average)`),
      page("Rules"),
      { ul: [
        "Pin the behaviour down first: C#'s acceptance cases are the tests.",
        "Work in slices that run: load, then list, then one command at a time.",
        "Functions return values or raise errors. Only the command loop prints.",
        "Do not carry over a trick the language does not need."
      ] },
      run("mark", "one mark: a value, nothing, or an error", P`
def read_mark(text):
    text = text.strip()
    if not text:
        return None
    try:
        mark = int(text)
    except ValueError:
        raise ValueError(f"'{text}' is not a mark") from None
    if not 0 <= mark <= 100:
        raise ValueError(f"{mark} is out of range")
    return mark


for text in ["91", "", " 40 ", "x", "147"]:
    try:
        print(repr(text), "->", read_mark(text))
    except ValueError as e:
        print(repr(text), "->", e)`),
      page("Variations"),
      { h: "Loading: hand out good rows and problems" },
      run("load", "yield each result; let the caller decide", P`
from pathlib import Path


def rows(path):
    lines = Path(path).read_text(encoding="utf-8").splitlines()
    head = [h.strip().lower() for h in lines[0].split(",")]
    for number, line in enumerate(lines[1:], start=2):
        if not line.strip():
            continue
        fields = [f.strip() for f in line.split(",")]
        if len(fields) != len(head):
            yield number, None, f"expected {len(head)} fields, found {len(fields)}"
        else:
            yield number, dict(zip(head, fields)), None


for number, row, problem in rows("messy.csv"):
    print(number, problem or row["name"])`, "", { "messy.csv": MESSY }),
      { h: "Grades: data, not a chain of ifs" },
      run("grade", "the first boundary it reaches", P`
from collections import Counter

BOUNDARIES = [(70, "A"), (60, "B"), (50, "C"), (40, "D")]


def grade(average):
    return next((g for low, g in BOUNDARIES if average >= low), "U")


grades = [grade(a) for a in [84.7, 67.3, 86.7, 39.9]]
print(grades)
counts = Counter(grades)
print(", ".join(f"{g}: {counts[g]}" for g in "ABCDU"))`),
      { h: "The best n" },
      run("top", "highest first, ties by name", P`
averages = {"Ada": 84.7, "Kai": 67.3, "Lin": 86.7, "Abe": 84.7}
ranked = sorted(averages.items(), key=lambda pair: (-pair[1], pair[0]))
for place, (name, average) in enumerate(ranked[:3], start=1):
    print(f"{place}. {name} {average:.1f}")`),
      { h: "The table" },
      run("table", "one function for every cell", P`
def cell(value):
    if value is None:
        return "-"
    return f"{value:.1f}" if isinstance(value, float) else str(value)


rows = [("Name", ["maths", "english", "Average"]),
        ("Ada", [91, 85, 88.0]),
        ("Bo", [None, 60, 60.0])]
for name, cells in rows:
    print(f"{name:<8}" + "".join(f"{cell(c):>8}" for c in cells))`),
      { h: "The command loop" },
      run("loop", "match takes the words apart", P`
import sys

for line in sys.stdin:
    match line.lower().split():
        case []:
            continue
        case ["quit"]:
            print("Goodbye.")
            break
        case ["top", n] if n.isdigit() and int(n) > 0:
            print("the best", int(n))
        case ["top", *_]:
            print("Top how many?")
        case [other, *_]:
            print(f"Unknown command: {other}. Type help.")`, "top 3\ntop\n\nDance now\nquit\ntop 1"),
      { h: "Tests for the pieces" },
      run("tests", "small functions are easy to test", P`
import pytest

BOUNDARIES = [(70, "A"), (60, "B"), (50, "C"), (40, "D")]


def grade(average):
    return next((g for low, g in BOUNDARIES if average >= low), "U")


@pytest.mark.parametrize("average, want", [(70, "A"), (69.9, "B"), (40, "D"), (39.9, "U")])
def test_boundaries(average, want):
    assert grade(average) == want


pytest.main()`, "", T),
      page("Pitfalls"),
      { h: "C# left in by habit — SyntaxError" },
      run("pit-cs", "&& is and", P`
mark = 50
if mark >= 0 && mark <= 100:
    print("fine")`),
      { h: "None in a sum — TypeError" },
      run("pit-none", "leave the missing ones out first", P`
marks = [91, None, 85]
print(sum(marks))`),
      { h: "Truth for \"is it there?\"" },
      run("pit-zero", "a mark of 0 disappears", P`
marks = [80, 0, None]
print([m for m in marks if m])
print([m for m in marks if m is not None])`),
      { h: "A tie does not always round up" },
      run("pit-round", "73.25 goes to the even digit, as with C#'s F1; 73.35 is stored a little low", P`
print(f"{73.25:.1f}", f"{73.35:.1f}")`),
      page("Connections"),
      { ul: [ "**Back:** capstone 2 — open your C# beside it. PY2.6 dataclasses, PY2.8 generators, PY3.4 parametrised tests.", "**Next:** the capstone, *The gradebook, in Python*.", "**Later:** PB starts from the same skills: load, clean, check, report." ] },
      page("Good practice"),
      { ul: [ "Get one whole slice working before the next.", "When the Python feels clumsy, you are probably still writing C#.", "Keep the C# version open for the behaviour, and closed for the style." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *One line of the file* and *The subject report*.", "Then the capstone." ] },
      page("Quick reference"),
      { table: { head: ["C# habit", "Python"], rows: [["`for (int i = 0; …)`", "`for x in xs` or `enumerate`"], ["a flag, or −1 for missing", "`None`"], ["parallel lists", "a dataclass"], ["`TryParse`", "`try` / `except ValueError`"], ["`GetX()` and `SetX()`", "an attribute or `@property`"], ["a loop to build a list", "a comprehension"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
marks = {"maths": 80, "art": None, "music": 60}
have = [m for m in marks.values() if m is not None]
print(sum(have) / len(have))`, why: "The missing mark is left out of both the total and the count.", concepts: ["py-port"] },
        { id: "p2", src: P`
match "set Ada maths 90".split():
    case ["set", name, subject, mark]:
        print(name, int(mark) + 1)
    case ["set", *_]:
        print("Use: set <name> <subject> <mark>")`, why: "Four words fit the first pattern, and mark is text until int.", concepts: ["py-port"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap to sort highest first, with ties by name.", src: "scores = [(\"Bo\", 7), (\"Al\", 7), (\"Cy\", 9)]\nprint(sorted(scores, key=lambda s: @@))", out: "[('Cy', 9), ('Al', 7), ('Bo', 7)]", answer: "(-s[1], s[0])", concepts: ["py-port"] } ],
      bug: [ { id: "b1", q: "It should print 2 marks: 0 is a real mark.", src: "marks = [0, None, 55]\nprint(len([m for m in marks if m]), \"marks\")", out: "2 marks", fixedText: "prints 2 marks", why: "0 counts as false: test is not None.", concepts: ["py-port"] } ]
    },
    flashcards: [
      ["What do you port: lines or behaviour?", "Behaviour, written in the new language's own way."],
      ["C#'s `int.TryParse` in Python?", "`try: int(text)` with `except ValueError`."],
      ["A missing mark in Python?", "`None`, tested with `is None`."],
      ["Three lists kept in step become…", "a list of dataclass objects."],
      ["Sort highest first, ties A to Z?", "`key=lambda s: (-s.score, s.name)`"]
    ],
    quiz: [
      { q: "What is the first step of a port?", opts: ["Translate it one line at a time", "Pin down what the old program does", "Choose a framework", "Delete the old one"], ans: 1, why: "Its cases become the new program's tests." },
      { q: "Why does `read_mark` raise instead of printing?", opts: ["Printing is slow", "A function in Python is not able to print", "The caller decides what to do, and it can be tested", "It is shorter"], ans: 2, why: "Work and talk are kept apart." },
      { q: "`if m:` where m is a mark is wrong for…", opts: ["a mark of 0", "a mark of 100", "every mark", "no mark at all"], ans: 0, why: "0 is false, though it is a real mark." },
      { q: "Which is the sign of C# written in Python?", opts: ["A dataclass", "A comprehension inside a call", "An f-string", "`for i in range(len(xs))` everywhere"], ans: 3, why: "Loop over the things themselves." }
    ]
  });

  /* ---------------- tasks ---------------- */
  var DISCOUNT_OK = "def total(prices, discount=0):\n    if not 0 <= discount <= 100:\n        raise ValueError(\"discount must be 0 to 100\")\n    return sum(prices) * (100 - discount) / 100\n";
  /* the mutant runner: main.py's tests must pass on the right code and
     fail on each broken one */
  var MUTANTS = P`
"""Runs your tests against the real function, then against broken ones."""
import contextlib, io, sys
import pytest


def judge(module, good, broken):
    names = sys._getframe(1).f_globals

    def result(source):
        scope = {}
        exec(source, scope)
        for k in [k for k in scope if not k.startswith("__")]:
            names[k] = scope[k]
        names["pytest"] = pytest
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            code = eval("pytest.main()", names)
        return code, "no tests" in out.getvalue(), out.getvalue()

    code, none, text = result(good)
    if none:
        print("no tests found")
        return
    print("right code:", "passes" if code == 0 else "FAILS a test\n" + text.strip())
    for label, source in broken:
        print(label + ":", "caught" if result(source)[0] else "NOT caught")
`;
  var DISC_JUDGE = "from judge import judge\n\nGOOD = '''\n" + DISCOUNT_OK + "'''\nBROKEN = [\n    (\"ignores the discount\", GOOD.replace(\"(100 - discount)\", \"100\")),\n    (\"adds the discount on\", GOOD.replace(\"100 - discount\", \"100 + discount\")),\n    (\"never refuses\", GOOD.replace(\"raise\", \"ValueError() or\").replace(\"ValueError() or ValueError\", \"ValueError\")),\n]\n";
  var POST_OK = "def postage(grams):\n    if grams <= 0:\n        raise ValueError(\"nothing to post\")\n    if grams <= 100:\n        return 1.65\n    if grams <= 750:\n        return 2.5\n    return 5.0\n";
  var POST_JUDGE = "GOOD = '''\n" + POST_OK + "'''\nBROKEN = [\n    (\"100 g costs too much\", GOOD.replace(\"<= 100\", \"< 100\")),\n    (\"750 g costs too much\", GOOD.replace(\"<= 750\", \"< 750\")),\n    (\"751 g costs too little\", GOOD.replace(\"<= 750\", \"<= 800\")),\n    (\"0 g is accepted\", GOOD.replace(\"grams <= 0\", \"grams < 0\")),\n]\n";
  K.add({ tasks: {
    "PY3.1-missing": { lesson: "PY3.1", title: "What is missing?", tier: "warm-up", minutes: 10, concepts: ["py-venv"], requires: ["py-for"],
      statement: ["Read module names, one per line, to the end of the input.", "For each, print `name: ok` if this Python can find it, or `name: missing`.", "End with `N to install`.", "Do not import them: importing runs their code."],
      starter: "import sys\n",
      examples: [{ stdin: "json\nrequestz\ncsv", out: "json: ok\nrequestz: missing\ncsv: ok\n1 to install" }],
      hidden: [{ stdin: "nope_a\nnope_b", out: "nope_a: missing\nnope_b: missing\n2 to install" }, { stdin: "math", out: "math: ok\n0 to install" }],
      rules: [uses(/find_spec/, "Look for it with importlib.util.find_spec.")],
      hints: ["import importlib.util", "find_spec(name) is None when there is no such module.", "Strip each line before you look it up."],
      answer: P`
import importlib.util
import sys

missing = 0
for line in sys.stdin:
    name = line.strip()
    if importlib.util.find_spec(name) is None:
        missing += 1
        print(f"{name}: missing")
    else:
        print(f"{name}: ok")
print(missing, "to install")` },
    "PY3.1-fits": { lesson: "PY3.1", title: "Does this version fit?", tier: "core", minutes: 15, concepts: ["py-pin"], requires: ["py-str"],
      statement: ["Each line is a version and a rule, split by a space: `2.10.1 >=2.9` or `1.4 <2`.", "The rule starts `>=`, `<` or `==`. Print `yes` or `no` for each line.", "Treat a missing part as 0: `2` is the same version as `2.0.0`. Versions have at most three parts."],
      starter: "import sys\n",
      examples: [{ stdin: "2.10.1 >=2.9\n1.4 <2\n3.0.1 ==3.0", out: "yes\nyes\nno" }],
      hidden: [{ stdin: "2 ==2.0.0\n2.9 >=2.10\n10.0 <9.5", out: "yes\nno\nno" }],
      rules: [], hints: ["Turn a version into a tuple of three numbers.", "Pad it: (parts + [0, 0, 0])[:3].", "Tuples compare part by part, just as versions do."],
      answer: P`
import sys


def parts(version):
    numbers = [int(p) for p in version.split(".")]
    return tuple((numbers + [0, 0, 0])[:3])


def fits(version, rule):
    if rule.startswith(">="):
        return parts(version) >= parts(rule[2:])
    if rule.startswith("=="):
        return parts(version) == parts(rule[2:])
    return parts(version) < parts(rule[1:])


for line in sys.stdin:
    version, rule = line.split()
    print("yes" if fits(version, rule) else "no")` },
    "PY3.2-toml": { lesson: "PY3.2", title: "Read the project file", tier: "warm-up", minutes: 10, concepts: ["py-layout"], requires: ["py-dict"],
      statement: ["`pyproject.toml` is beside your program.", "Print the project's name and version as `name version`, then each package it needs, A to Z, one per line. Print `needs nothing` if there are none (the list may be left out)."],
      fs: { "pyproject.toml": "[project]\nname = \"shop\"\nversion = \"1.2.0\"\ndependencies = [\"rich>=14\", \"numpy\"]\n" },
      starter: "import tomllib\n",
      examples: [{ stdin: "", out: "shop 1.2.0\nnumpy\nrich>=14" }],
      hidden: [{ stdin: "", fs: { "pyproject.toml": "[project]\nname = \"tiny\"\nversion = \"0.1.0\"\n" }, out: "tiny 0.1.0\nneeds nothing" }],
      rules: [uses(/tomllib\.loads?\s*\(/, "Read it with tomllib.")],
      hints: ["Open it with \"rb\" and pass the file to tomllib.load.", "The table is data[\"project\"].", "project.get(\"dependencies\", []) copes with a missing list."],
      answer: P`
import tomllib

with open("pyproject.toml", "rb") as f:
    project = tomllib.load(f)["project"]
print(project["name"], project["version"])
needs = project.get("dependencies", [])
for package in sorted(needs):
    print(package)
if not needs:
    print("needs nothing")` },
    "PY3.2-command": { lesson: "PY3.2", title: "A command with options", tier: "core", minutes: 15, concepts: ["py-package", "py-layout"], requires: ["py-def"],
      statement: ["A package `shop` is beside your program; its module `prices` has `total(prices)`.", "Each line of input is what someone typed after your command: some prices, and perhaps `--off N` (a percentage, a whole number, 0 if left out).", "For each line print the total after the discount, to two decimal places. Use `argparse`, with a function `main(argv)`."],
      fs: SHOP,
      starter: "import argparse\nimport sys\n\nfrom shop.prices import total\n",
      examples: [{ stdin: "2 3\n10 10 --off 25", out: "5.00\n15.00" }],
      hidden: [{ stdin: "--off 50 8\n1.5", out: "4.00\n1.50" }],
      rules: [uses(/argparse/, "Read the options with argparse."), uses(/def\s+main\s*\(/, "Put it in a function called main.", "main")],
      hints: ["parser.add_argument(\"prices\", type=float, nargs=\"+\") takes one or more prices.", "parser.add_argument(\"--off\", type=int, default=0)", "Call main(line.split()) for each line."],
      answer: P`
import argparse
import sys

from shop.prices import total


def main(argv):
    parser = argparse.ArgumentParser(prog="shop")
    parser.add_argument("prices", type=float, nargs="+")
    parser.add_argument("--off", type=int, default=0)
    args = parser.parse_args(argv)
    print(f"{total(args.prices) * (100 - args.off) / 100:.2f}")


for line in sys.stdin:
    main(line.split())` },
    "PY3.3-discount": { lesson: "PY3.3", title: "Test the discount", tier: "warm-up", minutes: 15, concepts: ["py-assert", "py-raises"], requires: ["py-def"],
      statement: ["`total(prices, discount=0)` adds the prices and takes a percentage off. A discount outside 0 to 100 raises `ValueError`.", "Write the tests. They run against the right function, then against three broken ones: your tests must pass the first and fail each of the others.", "Write only `test_` functions, above the last line. `total` and `pytest` are there for you."],
      fs: withT({ "judge.py": MUTANTS, "broken.py": DISC_JUDGE }),
      starter: "import pytest\nfrom broken import GOOD, BROKEN\nfrom judge import judge\n\n\ndef test_adds_the_prices():\n    assert total([2, 3]) == 5\n\n\njudge(\"total\", GOOD, BROKEN)\n",
      examples: [{ stdin: "", out: "right code: passes\nignores the discount: caught\nadds the discount on: caught\nnever refuses: caught" }],
      hidden: [], rules: [uses(/pytest\.raises/, "Check the refusal with pytest.raises."), avoid(/print\s*\(/, "Let the judge print; write tests.")],
      hints: ["A test with a discount: total([10, 10], discount=25) is 15.", "with pytest.raises(ValueError): then the call with a discount of 120.", "One claim a test, and a name that says it."],
      answer: P`
import pytest
from broken import GOOD, BROKEN
from judge import judge


def test_adds_the_prices():
    assert total([2, 3]) == 5


def test_takes_the_discount_off():
    assert total([10, 10], discount=25) == 15


def test_refuses_more_than_100():
    with pytest.raises(ValueError):
        total([1], discount=120)


judge("total", GOOD, BROKEN)` },
    "PY3.3-bug": { lesson: "PY3.3", title: "Catch the bug", tier: "core", minutes: 15, concepts: ["py-assert"], requires: ["py-str"],
      statement: ["`initials(name)` should give the first letter of each word in capitals: `ada king lovelace` gives `AKL`. An empty name gives an empty string.", "The tests are right and the function is not. Fix `initials` so that all four pass. Do not change the tests."],
      fs: T,
      starter: P`
import pytest


def initials(name):
    letters = ""
    for word in name.split(" "):
        letters += word[0]
    return letters


def test_three_words():
    assert initials("Ada King Lovelace") == "AKL"


def test_small_letters():
    assert initials("bo li") == "BL"


def test_extra_spaces():
    assert initials("  Cy   Ng ") == "CN"


def test_nothing():
    assert initials("") == ""


pytest.main()`,
      examples: [{ stdin: "", out: "test_three_words PASSED\ntest_small_letters PASSED\ntest_extra_spaces PASSED\ntest_nothing PASSED\n4 passed" }],
      hidden: [], rules: [uses(/initials\("  Cy {3}Ng "\) == "CN"/, "Leave the tests as they are.", "kept")],
      hints: ["Run it and read which tests fail, and with which error.", "split(\" \") gives empty strings between double spaces; split() does not.", "upper() makes the capitals."],
      answer: P`
import pytest


def initials(name):
    return "".join(word[0].upper() for word in name.split())


def test_three_words():
    assert initials("Ada King Lovelace") == "AKL"


def test_small_letters():
    assert initials("bo li") == "BL"


def test_extra_spaces():
    assert initials("  Cy   Ng ") == "CN"


def test_nothing():
    assert initials("") == ""


pytest.main()` },
    "PY3.4-postage": { lesson: "PY3.4", title: "Test the postage table", tier: "warm-up", minutes: 15, concepts: ["py-param"], requires: ["py-assert", "py-raises"],
      statement: ["`postage(grams)` costs 1.65 up to and including 100 g, 2.50 up to and including 750 g, and 5.00 above that. 0 or less raises `ValueError`.", "Test it with **one** parametrised test for the prices and one more for the refusal. Your tests must pass on the right function and catch all four broken ones."],
      fs: withT({ "judge.py": MUTANTS, "broken.py": POST_JUDGE }),
      starter: "import pytest\nfrom broken import GOOD, BROKEN\nfrom judge import judge\n\n\n@pytest.mark.parametrize(\"grams, want\", [\n    (50, 1.65),\n])\ndef test_price(grams, want):\n    assert postage(grams) == want\n\n\njudge(\"postage\", GOOD, BROKEN)\n",
      examples: [{ stdin: "", out: "right code: passes\n100 g costs too much: caught\n750 g costs too much: caught\n751 g costs too little: caught\n0 g is accepted: caught" }],
      hidden: [], rules: [uses(/parametrize/, "Use @pytest.mark.parametrize.")],
      hints: ["The bugs are at the edges: 100, 101, 750 and 751.", "Add each edge as a case.", "The refusal needs pytest.raises and exactly 0 g."],
      answer: P`
import pytest
from broken import GOOD, BROKEN
from judge import judge


@pytest.mark.parametrize("grams, want", [
    (1, 1.65),
    (100, 1.65),
    (101, 2.5),
    (750, 2.5),
    (751, 5.0),
])
def test_price(grams, want):
    assert postage(grams) == want


def test_nothing_to_post():
    with pytest.raises(ValueError):
        postage(0)


judge("postage", GOOD, BROKEN)` },
    "PY3.4-basket": { lesson: "PY3.4", title: "A basket fixture", tier: "core", minutes: 15, concepts: ["py-fixture"], requires: ["py-assert", "py-class"],
      statement: ["These tests share one basket, so they pass or fail by their order.", "Give each test its own: make a fixture called `basket` that holds a `Basket` with one tea in it, and have the three tests ask for it. Keep each test's name and its assert."],
      fs: T,
      starter: P`
import pytest


class Basket:
    def __init__(self):
        self.items = []

    def add(self, item):
        self.items.append(item)


basket = Basket()
basket.add("tea")


def test_add():
    basket.add("milk")
    assert basket.items == ["tea", "milk"]


def test_starts_with_tea():
    assert basket.items == ["tea"]


def test_add_twice():
    basket.add("tea")
    assert len(basket.items) == 2


pytest.main()`,
      examples: [{ stdin: "", out: "test_add PASSED\ntest_starts_with_tea PASSED\ntest_add_twice PASSED\n3 passed" }],
      hidden: [], rules: [uses(/@pytest\.fixture/, "Make the basket in a fixture."), uses(/def test_starts_with_tea\(\s*basket\s*\)/, "Have each test ask for basket as a parameter.", "asks")],
      hints: ["@pytest.fixture goes above def basket():", "Inside it: make a Basket, add tea, return it.", "Each test becomes def test_…(basket):"],
      answer: P`
import pytest


class Basket:
    def __init__(self):
        self.items = []

    def add(self, item):
        self.items.append(item)


@pytest.fixture
def basket():
    b = Basket()
    b.add("tea")
    return b


def test_add(basket):
    basket.add("milk")
    assert basket.items == ["tea", "milk"]


def test_starts_with_tea(basket):
    assert basket.items == ["tea"]


def test_add_twice(basket):
    basket.add("tea")
    assert len(basket.items) == 2


pytest.main()` },
    "PY3.5-skip": { lesson: "PY3.5", title: "Skip and report", tier: "warm-up", minutes: 12, concepts: ["py-trace"], requires: ["py-try"],
      statement: ["Read a number a line, to the end of the input. Some lines are not whole numbers.", "Print the total of the good ones. For each bad line, log a **warning** `line N: 'text'` through `logging`, set up to write `WARNING line 2: 'x'` to the output."],
      starter: "import logging\nimport sys\n\nlogging.basicConfig(stream=sys.stdout, format=\"%(levelname)s %(message)s\")\n",
      examples: [{ stdin: "4\nx\n6", out: "WARNING line 2: 'x'\n10" }],
      hidden: [{ stdin: "1\n2", out: "3" }, { stdin: "a\n\n5", out: "WARNING line 1: 'a'\nWARNING line 2: ''\n5" }],
      rules: [uses(/logging\.warning|\.warning\s*\(/, "Report with logging, not print.")],
      hints: ["enumerate(sys.stdin, start=1) counts the lines.", "Catch ValueError only.", "logging.warning(\"line %d: %r\", n, text) — %r adds the quotes."],
      answer: P`
import logging
import sys

logging.basicConfig(stream=sys.stdout, format="%(levelname)s %(message)s")

total = 0
for n, line in enumerate(sys.stdin, start=1):
    text = line.strip()
    try:
        total += int(text)
    except ValueError:
        logging.warning("line %d: %r", n, text)
print(total)` },
    "PY3.5-steps": { lesson: "PY3.5", title: "Fewer steps", tier: "core", minutes: 20, concepts: ["py-timing"], requires: ["py-set"],
      statement: ["Read a target, then a line of whole numbers. Print `yes` if two **different positions** add up to the target, else `no`.", "The last hidden case has 20,000 numbers, so checking every pair takes 200 million steps and is stopped. Do it in one pass."],
      starter: P`
target = int(input())
xs = [int(w) for w in input().split()]
found = False
for i in range(len(xs)):
    for j in range(i + 1, len(xs)):
        if xs[i] + xs[j] == target:
            found = True
print("yes" if found else "no")`,
      examples: [{ stdin: "10\n3 8 7 1", out: "yes" }],
      hidden: [{ stdin: "10\n5 1 2", out: "no" }, { stdin: "10\n5 5", out: "yes" }, { stdin: "-1\n" + Array.from({ length: 20000 }, function (_, i) { return i; }).join(" "), out: "no" }],
      rules: [], hints: ["For each x, the number you need is target - x.", "Keep a set of the numbers already seen: looking in a set is one step.", "Look first, then add x, so a number is never paired with itself."],
      answer: P`
target = int(input())
seen = set()
found = False
for x in [int(w) for w in input().split()]:
    if target - x in seen:
        found = True
        break
    seen.add(x)
print("yes" if found else "no")` },
    "PY3.6-order": { lesson: "PY3.6", title: "Did it run in order?", tier: "warm-up", minutes: 15, concepts: ["py-notebook"], requires: ["py-json"],
      statement: ["`work.ipynb` is a notebook beside your program: JSON, with a list called `cells`.", "Look only at the code cells. If any has no `execution_count` (it is `null`), print `cell N was never run` for the first such code cell, counting code cells from 1.", "Otherwise print `in order` if the counts go up all the way, or `out of order`."],
      fs: { "work.ipynb": JSON.stringify({ cells: [{ cell_type: "markdown", source: ["# Hi"] }, { cell_type: "code", execution_count: 3, source: ["x = 1"] }, { cell_type: "code", execution_count: 2, source: ["x"] }] }) },
      starter: "import json\n",
      examples: [{ stdin: "", out: "out of order" }],
      hidden: [
        { stdin: "", fs: { "work.ipynb": JSON.stringify({ cells: [{ cell_type: "code", execution_count: 1, source: [] }, { cell_type: "markdown", source: [] }, { cell_type: "code", execution_count: 4, source: [] }] }) }, out: "in order" },
        { stdin: "", fs: { "work.ipynb": JSON.stringify({ cells: [{ cell_type: "markdown", source: [] }, { cell_type: "code", execution_count: 9, source: [] }, { cell_type: "code", execution_count: null, source: [] }] }) }, out: "cell 2 was never run" }
      ],
      rules: [], hints: ["json.load gives a dictionary; its \"cells\" is a list.", "Collect the execution_count of the cells whose cell_type is \"code\".", "null becomes None: if None in counts, its position is counts.index(None)."],
      answer: P`
import json

with open("work.ipynb", encoding="utf-8") as f:
    cells = json.load(f)["cells"]
counts = [c["execution_count"] for c in cells if c["cell_type"] == "code"]
if None in counts:
    print(f"cell {counts.index(None) + 1} was never run")
elif all(a < b for a, b in zip(counts, counts[1:])):
    print("in order")
else:
    print("out of order")` },
    "PY3.6-restart": { lesson: "PY3.6", title: "Restart and run all", tier: "core", minutes: 15, concepts: ["py-notebook"], requires: ["py-try"],
      statement: ["Each line of input is one cell, in the order it is written in the notebook.", "Run them from the top in one fresh memory. If a cell raises an error, print `cell N: ErrorName` and stop. If they all run, print `runs from the top`."],
      starter: "import sys\n\nmemory = {}\n",
      examples: [{ stdin: "x = 5\ny = x * 2\nprint(y)", out: "10\nruns from the top" }],
      hidden: [{ stdin: "print(rate)\nrate = 0.2", out: "cell 1: NameError" }, { stdin: "a = 0\nb = 1 / a\nprint(b)", out: "cell 2: ZeroDivisionError" }],
      rules: [uses(/exec\s*\(/, "Run each cell with exec and one shared memory.")],
      hints: ["exec(cell, memory) runs the text with those names.", "type(e).__name__ is the error's name.", "break when one fails; the else of the for runs only when nothing broke out."],
      answer: P`
import sys

memory = {}
for n, cell in enumerate(sys.stdin.read().splitlines(), start=1):
    try:
        exec(cell, memory)
    except Exception as e:
        print(f"cell {n}: {type(e).__name__}")
        break
else:
    print("runs from the top")` },
    "PY3.7-scale": { lesson: "PY3.7", title: "Scale the marks", tier: "warm-up", minutes: 12, concepts: ["np-vector", "np-array"], requires: ["py-fstring"],
      statement: ["The first line is a paper's maximum mark; the second is the marks, split by spaces.", "Turn them into percentages with NumPy, with no loop over the marks. Print the mean to one decimal place, then how many are 40% or more."],
      starter: "import numpy as np\n",
      examples: [{ stdin: "80\n72 30 60 32", out: "60.6\n3" }],
      hidden: [{ stdin: "50\n19 20", out: "39.0\n1" }, { stdin: "10\n10", out: "100.0\n1" }],
      rules: [avoid(/^\s*for\b/m, "Let NumPy do the loop.")],
      hints: ["np.array(input().split(), dtype=float) converts the whole line.", "marks / top * 100 works on every one.", "(percent >= 40).sum() counts the Trues."],
      answer: P`
import numpy as np

top = float(input())
marks = np.array(input().split(), dtype=float)
percent = marks / top * 100
print(f"{percent.mean():.1f}")
print((percent >= 40).sum())` },
    "PY3.7-best": { lesson: "PY3.7", title: "Best in each subject", tier: "core", minutes: 15, concepts: ["np-array"], requires: ["py-for"],
      statement: ["The first line is the subjects. Each later line is a student's name and one mark a subject.", "Put the marks in one table (a two-dimensional array). For each subject print `subject: name mark (mean M)`, with the mean to one decimal place. The first student wins a tie."],
      starter: "import sys\n\nimport numpy as np\n\nsubjects = input().split()\n",
      examples: [{ stdin: "maths art\nAda 91 60\nBo 74 85", out: "maths: Ada 91 (mean 82.5)\nart: Bo 85 (mean 72.5)" }],
      hidden: [{ stdin: "music\nCy 50\nDi 50\nEd 20", out: "music: Cy 50 (mean 40.0)" }],
      rules: [uses(/axis\s*=/, "Work along an axis rather than one subject at a time.")],
      hints: ["Collect the names, and a list of rows of ints; then np.array(rows).", "table.argmax(axis=0) gives the winning row for each column.", "table.mean(axis=0) gives a mean for each column."],
      answer: P`
import sys

import numpy as np

subjects = input().split()
names, rows = [], []
for line in sys.stdin:
    name, *marks = line.split()
    names.append(name)
    rows.append([int(m) for m in marks])
table = np.array(rows)
best = table.argmax(axis=0)
means = table.mean(axis=0)
for column, subject in enumerate(subjects):
    row = best[column]
    print(f"{subject}: {names[row]} {table[row, column]} (mean {means[column]:.1f})")` },
    "PY3.8-line": { lesson: "PY3.8", title: "One line of the file", tier: "warm-up", minutes: 15, concepts: ["py-port"], requires: ["py-try", "py-str"],
      statement: ["Read the header line of a marks file, then student lines to the end of the input.", "For each student print the name and a dictionary of subject to mark. An empty mark is `None`. A mark that is not a whole number from 0 to 100 is `None` too, after a line `Line N: 'x' is not a mark`; the header is line 1.", "Trim spaces, and use lower case for the subjects."],
      starter: "import sys\n\nsubjects = [s.strip().lower() for s in input().split(\",\")][1:]\n",
      examples: [{ stdin: "name,Maths,Art\nAda,91,78\nBo,,x", out: "Ada {'maths': 91, 'art': 78}\nLine 3: 'x' is not a mark\nBo {'maths': None, 'art': None}" }],
      hidden: [{ stdin: "name,maths\n Cy , 0 \nDi,101", out: "Cy {'maths': 0}\nLine 3: '101' is not a mark\nDi {'maths': None}" }],
      rules: [], hints: ["Write read_mark(text) that returns a number or None, or raises ValueError.", "int(text) already raises ValueError for x; raise your own for 101.", "Build the dictionary subject by subject, catching the error where you know the line number."],
      answer: P`
import sys

subjects = [s.strip().lower() for s in input().split(",")][1:]


def read_mark(text):
    if not text:
        return None
    mark = int(text)
    if not 0 <= mark <= 100:
        raise ValueError
    return mark


for number, line in enumerate(sys.stdin, start=2):
    name, *fields = [f.strip() for f in line.split(",")]
    marks = {}
    for subject, text in zip(subjects, fields):
        try:
            marks[subject] = read_mark(text)
        except ValueError:
            print(f"Line {number}: '{text}' is not a mark")
            marks[subject] = None
    print(name, marks)` },
    "PY3.8-subject": { lesson: "PY3.8", title: "The subject report", tier: "core", minutes: 20, concepts: ["py-port"], requires: ["py-sort-key", "py-fstring"],
      statement: ["`marks.csv` is beside your program: a header, then students. A mark may be empty.", "Read subject names, one per line, and answer as the C# gradebook does:", { ul: ["`maths · 4 marks · mean 73.2 · highest 91 (Ada) · lowest 40 (Zed)`, where the first in the file wins a tie;", "`art · no marks` when every mark is missing;", "the word is always `marks`, even for one;", "`No subject called music.`"] }],
      fs: { "marks.csv": MARKS },
      starter: "import csv\nimport sys\n",
      examples: [{ stdin: "maths\nmusic", out: "maths · 4 marks · mean 73.2 · highest 91 (Ada) · lowest 40 (Zed)\nNo subject called music." }],
      hidden: [
        { stdin: "art\nmaths", fs: { "marks.csv": "name,maths,art\nAda,50,\nBo,50,\n" }, out: "art · no marks\nmaths · 2 marks · mean 50.0 · highest 50 (Ada) · lowest 50 (Ada)" },
        { stdin: "art", fs: { "marks.csv": "name,maths,art\nAda,50,0\nBo,50,\n" }, out: "art · 1 marks · mean 0.0 · highest 0 (Ada) · lowest 0 (Ada)" }
      ],
      rules: [], hints: ["csv.DictReader gives each student as a dictionary; its fieldnames are the header.", "For a subject, collect (mark, name) pairs, leaving out the empty ones.", "max(pairs, key=lambda p: p[0]) returns the first of equals."],
      answer: P`
import csv
import sys

with open("marks.csv", newline="", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    students = list(reader)
    subjects = reader.fieldnames[1:]

for line in sys.stdin:
    subject = line.strip()
    if subject not in subjects:
        print(f"No subject called {subject}.")
        continue
    pairs = [(int(s[subject]), s["name"]) for s in students if s[subject]]
    if not pairs:
        print(f"{subject} · no marks")
        continue
    mean = sum(m for m, _ in pairs) / len(pairs)
    high, high_name = max(pairs, key=lambda p: p[0])
    low, low_name = min(pairs, key=lambda p: p[0])
    print(f"{subject} · {len(pairs)} marks · mean {mean:.1f} · "
          f"highest {high} ({high_name}) · lowest {low} ({low_name})")` }
  } });

  /* ---------------- retrieval cards ---------------- */
  function some(r, n, lo, hi) { var o = []; for (var i = 0; i < n; i++) o.push(lo + r(hi - lo + 1)); return o; }
  var TAIL = "\n\n\npytest.main()";
  K.add({ cards: {
    "py31-version": { lesson: "PY3.1", kind: "predict", concepts: ["py-pin"], vary: function (r) {
      var a = 2 + r(8), b = 10 + r(9), m = 1 + r(5);
      return { prompt: "What does this print?", src: "a, b = \"" + m + "." + a + "\", \"" + m + "." + b + "\"\nprint(max(a, b))\nprint(max(a, b, key=lambda v: [int(p) for p in v.split(\".\")]))", why: "Text compares character by character; versions need numbers." }; } },
    "py31-find": { lesson: "PY3.1", kind: "write", concepts: ["py-venv"], vary: function (r) {
      var real = pick(r, ["json", "csv", "math", "random", "decimal"]), fake = pick(r, ["jsonn", "turbo", "maths", "panda_x"]);
      return { prompt: "Read a module's name. Print `yes` if this Python can find it, else `no`, without importing it.", starter: "import importlib.util\n",
        cases: [{ stdin: real, out: "yes" }, { stdin: fake, out: "no" }], rules: [uses(/find_spec/, "Use find_spec.")],
        answer: "import importlib.util\n\nfound = importlib.util.find_spec(input())\nprint(\"no\" if found is None else \"yes\")" }; } },
    "py32-package": { lesson: "PY3.2", kind: "predict", concepts: ["py-package"], vary: function (r) {
      var p = pick(r, ["shop", "game", "bank"]), f = pick(r, ["total", "score", "sum_up"]), xs = some(r, 3, 1, 9), up = r(2);
      var fs = {}; fs[p + "/__init__.py"] = up ? "from .core import " + f + "\n" : ""; fs[p + "/core.py"] = "def " + f + "(xs):\n    return sum(xs)\n";
      return { prompt: "`" + p + "/__init__.py` is " + (up ? "`from .core import " + f + "`" : "empty") + ", and `" + p + "/core.py` has `" + f + "(xs)`, which returns their sum. What does this print?",
        src: "import " + p + ".core\n\nprint(" + p + ".core." + f + "([" + xs.join(", ") + "]))\nprint(hasattr(" + p + ", \"" + f + "\"))", fs: fs, why: "The package itself has only what __init__.py brings in." }; } },
    "py32-toml": { lesson: "PY3.2", kind: "write", concepts: ["py-layout"], vary: function (r) {
      var key = pick(r, ["name", "version", "description"]), v = pick(r, ["shop", "0.3.1", "quiz", "2.0"]);
      return { prompt: "`pyproject.toml` is beside your program. Print the project's " + key + ".", starter: "import tomllib\n", fs: { "pyproject.toml": "[project]\n" + key + " = \"" + v + "\"\n" },
        cases: [{ stdin: "", out: v }], rules: [uses(/tomllib/, "Read it with tomllib.")],
        answer: "import tomllib\n\nwith open(\"pyproject.toml\", \"rb\") as f:\n    print(tomllib.load(f)[\"project\"][\"" + key + "\"])" }; } },
    "py33-result": { lesson: "PY3.3", kind: "predict", concepts: ["py-assert"], vary: function (r) {
      var a = 2 + r(8), b = 2 + r(8), off = r(2);
      return { prompt: "What does this print?", fs: T, src: "import pytest\n\n\ndef test_add():\n    assert " + a + " + " + b + " == " + (a + b + off) + "\n\n\ndef test_times():\n    assert " + a + " * " + b + " == " + a * b + TAIL, why: "A test passes when its assert holds, and each one is reported." }; } },
    "py33-raises": { lesson: "PY3.3", kind: "write", concepts: ["py-raises"], vary: function (r) {
      var w = pick(r, [["int(\"x\")", "ValueError"], ["[][0]", "IndexError"], ["{}[\"a\"]", "KeyError"], ["1 / 0", "ZeroDivisionError"], ["None.x", "AttributeError"]]);
      return { prompt: "Write one test, `test_it`, that passes because `" + w[0] + "` raises `" + w[1] + "`.", fs: T, starter: "import pytest\n\n\npytest.main()",
        cases: [{ stdin: "", out: "test_it PASSED\n1 passed" }], rules: [{ id: "raises", test: function (s) { return s.indexOf("raises(" + w[1]) >= 0 && s.indexOf(w[0]) >= 0; }, msg: "Use pytest.raises(" + w[1] + ") round " + w[0] + "." }],
        answer: "import pytest\n\n\ndef test_it():\n    with pytest.raises(" + w[1] + "):\n        " + w[0] + TAIL }; } },
    "py34-cases": { lesson: "PY3.4", kind: "predict", concepts: ["py-param"], vary: function (r) {
      var k = 3 + r(6), xs = [k - 1, k, k + 1 + r(3)];
      return { prompt: "What does this print?", fs: T, src: "import pytest\n\n\n@pytest.mark.parametrize(\"n\", [" + xs.join(", ") + "])\ndef test_big(n):\n    assert n >= " + k + TAIL, why: "Each case is a test; only " + (k - 1) + " is below " + k + "." }; } },
    "py34-fixture": { lesson: "PY3.4", kind: "write", concepts: ["py-fixture"], vary: function (r) {
      var n = pick(r, ["marks", "prices", "scores"]), xs = some(r, 3, 1, 20), s = xs[0] + xs[1] + xs[2];
      return { prompt: "Write the fixture `" + n + "`, which returns `[" + xs.join(", ") + "]`, so this test passes.", fs: T, starter: "import pytest\n\n\ndef test_sum(" + n + "):\n    assert sum(" + n + ") == " + s + TAIL,
        cases: [{ stdin: "", out: "test_sum PASSED\n1 passed" }], rules: [uses(/@pytest\.fixture/, "Use @pytest.fixture."), { id: "kept", test: function (t) { return t.indexOf("def test_sum(" + n + ")") >= 0; }, msg: "Leave the test as it is." }],
        answer: "import pytest\n\n\n@pytest.fixture\ndef " + n + "():\n    return [" + xs.join(", ") + "]\n\n\ndef test_sum(" + n + "):\n    assert sum(" + n + ") == " + s + TAIL }; } },
    "py35-steps": { lesson: "PY3.5", kind: "predict", concepts: ["py-timing"], vary: function (r) {
      var n = 3 + r(5), full = r(2);
      return { prompt: "How many steps?", src: "steps = 0\nfor i in range(" + n + "):\n    for j in range(" + (full ? n : "i") + "):\n        steps += 1\nprint(steps)", why: full ? "Every i goes with every j: n × n." : "0 + 1 + … up to n − 1." }; } },
    "py35-trace": { lesson: "PY3.5", kind: "write", concepts: ["py-trace"], vary: function (r) {
      var a = 2 + r(8), b = 2 + r(8);
      return { prompt: "Read lines to the end. For each, print its whole number times " + a + "; for one that is not a whole number print `bad: ` and the text as Python writes it, with quotes.", starter: "import sys\n",
        cases: [{ stdin: b + "\nx", out: a * b + "\nbad: 'x'" }, { stdin: "1.5\n0", out: "bad: '1.5'\n0" }], rules: [uses(/except\s+ValueError/, "Catch ValueError.")],
        answer: "import sys\n\nfor line in sys.stdin:\n    text = line.strip()\n    try:\n        print(int(text) * " + a + ")\n    except ValueError:\n        print(f\"bad: {text!r}\")" }; } },
    "py36-order": { lesson: "PY3.6", kind: "predict", concepts: ["py-notebook"], vary: function (r) {
      var a = 2 + r(8), k = 2 + r(3), order = pick(r, ["[1, 2, 3]", "[1, 2, 2, 3]", "[1, 3, 2]", "[1, 2, 1, 3]"]);
      return { prompt: "Three cells, run in this order. What is printed?", src: "cells = {1: \"x = " + a + "\", 2: \"x = x * " + k + "\", 3: \"print(x)\"}\nmemory = {}\nfor n in " + order + ":\n    exec(cells[n], memory)", why: "The cells share one memory, and only the order they ran in matters." }; } },
    "py36-restart": { lesson: "PY3.6", kind: "write", concepts: ["py-notebook"], vary: function (r) {
      var v = pick(r, ["rate", "total", "limit"]), n = 2 + r(8);
      return { prompt: "Each line of input is a cell. Run them from the top in one fresh memory, then print the value of `" + v + "`.", starter: "import sys\n",
        cases: [{ stdin: v + " = " + n + "\n" + v + " = " + v + " + 1", out: String(n + 1) }, { stdin: "a = 3\n" + v + " = a * a", out: "9" }], rules: [uses(/exec\s*\(/, "Use exec.")],
        answer: "import sys\n\nmemory = {}\nfor cell in sys.stdin:\n    exec(cell, memory)\nprint(memory[\"" + v + "\"])" }; } },
    "py37-whole": { lesson: "PY3.7", kind: "predict", concepts: ["np-vector"], vary: function (r) {
      var xs = some(r, 4, 1, 20), k = 2 + r(4), t = 5 + r(10);
      return { prompt: "What does this print?", src: "import numpy as np\n\na = np.array([" + xs.join(", ") + "])\nprint(a * " + k + ")\nprint((a > " + t + ").sum())", why: "Arithmetic and tests work on every element; True counts as 1." }; } },
    "py37-shape": { lesson: "PY3.7", kind: "predict", concepts: ["np-array"], vary: function (r) {
      var rows = 2 + r(2), cols = 2 + r(3), ax = r(2);
      return { prompt: "What does this print?", src: "import numpy as np\n\na = np.arange(" + rows * cols + ").reshape(" + rows + ", " + cols + ")\nprint(a.shape, a[1, 0])\nprint(a.sum(axis=" + ax + "))", why: ax ? "axis=1 goes across: one sum a row." : "axis=0 goes down: one sum a column." }; } },
    "py37-write": { lesson: "PY3.7", kind: "write", concepts: ["np-vector", "np-array"], vary: function (r) {
      var k = 3 + r(6), xs = some(r, 5, 1, 12);
      function f(a) { return String(a.filter(function (x) { return x >= k; }).reduce(function (s, x) { return s + x; }, 0)); }
      return { prompt: "Read a line of whole numbers into a NumPy array. Print the sum of those that are " + k + " or more, with no loop.", starter: "import numpy as np\n",
        cases: [{ stdin: xs.join(" "), out: f(xs) }, { stdin: k + " 1 30", out: f([k, 1, 30]) }], rules: [avoid(/^\s*for\b/m, "No loop: use a mask.")],
        answer: "import numpy as np\n\na = np.array(input().split(), dtype=int)\nprint(a[a >= " + k + "].sum())" }; } },
    "py38-mean": { lesson: "PY3.8", kind: "write", concepts: ["py-port"], vary: function (r) {
      var xs = some(r, 3, 0, 100);
      function f(a) { return a.length ? (Math.round(a.reduce(function (s, x) { return s + x; }, 0) / a.length * 1e6) / 1e6).toFixed(1) : "-"; }
      /* keep away from ties, which Python and JavaScript may round apart */
      while ((xs[0] + xs[1] + xs[2]) % 3 === 0 && r(2)) xs[0] = (xs[0] + 1) % 101;
      return { prompt: "Read a line of marks split by commas; some are empty. Print the mean of the marks that are there to one decimal place, or `-` if there are none. 0 is a real mark.", starter: "",
        cases: [{ stdin: xs.join(",,"), out: f(xs) }, { stdin: "0,,50", out: "25.0" }, { stdin: ",,", out: "-" }],
        answer: "marks = [int(m) for m in input().split(\",\") if m]\nprint(f\"{sum(marks) / len(marks):.1f}\" if marks else \"-\")" }; } }
  } });

  /* ================================================================
     The track's capstone: capstone 2 again, in Python. Its files, brief
     tables and acceptance cases ARE capstone 2's, read from it, so the two
     programs can never drift apart.
     ================================================================ */
  var C2 = K.CAPSTONES.C2;
  K.capstone("CPY", {
    minutes: 240,
    summary: "The gradebook you built in C#, written again as a Python programmer would write it, and checked by the same acceptance tests.",
    fs: withT(C2.fs),
    quiz: [
      { q: "`counts = {}; counts[\"x\"] += 1` gives…", opts: ["counts[\"x\"] is 1", "a KeyError", "a TypeError", "nothing happens"], ans: 1, lesson: "PY1.7", why: "Reading a missing key fails; use get, a Counter or a defaultdict." },
      { q: "`def add(x, xs=[])`: what goes wrong?", opts: ["Every call shares one list", "A list cannot be a default", "xs is always empty", "Nothing"], ans: 0, lesson: "PY1.9", why: "The default is made once, when the function is defined." },
      { q: "Which catches only text that is not a number?", opts: ["`except:`", "`except Exception:`", "`except ValueError:`", "`except int:`"], ans: 2, lesson: "PY2.1", why: "Catch exactly what you expect." },
      { q: "A dataclass field that is a list needs…", opts: ["`= []`", "`= field(default=list())`", "no default, ever", "`= field(default_factory=list)`"], ans: 3, lesson: "PY2.6", why: "So that each object gets its own list." },
      { q: "After `g = (x for x in [1, 2])`, `sum(g)` and then `sum(g)` again gives…", opts: ["3 and 3", "3 and 0", "an error", "0 and 3"], ans: 1, lesson: "PY2.8", why: "A generator is used up once." }
    ],
    brief: [
      "Build the gradebook of **capstone 2** again, in idiomatic Python. It must behave exactly the same: the acceptance tests are the same ones.",
      { ul: [ "Have your C# version open. Port what it **does**, not how it is written.", "The rules below are capstone 2's. Where they mention C#, use Python's own way.", "`help`, `quit` and `Unknown command` work before a file is loaded too; only the other commands say `Load a file first.`" ] }
    ].concat(C2.brief.slice(1).filter(function (b) { return !(b.callout || b.code || (b.h === "Useful pieces")); }).map(function (b) {
      return b.ul ? { ul: b.ul.map(function (t) { return t.replace("(`F1`)", "(`.1f`)").replace("(`Console.ReadLine()` gives `null`)", "(the loop over `sys.stdin` finishes)"); }) } : b;
    })).concat([
      { h: "Made for Python" },
      { ul: [ "One `Student` object, not parallel lists.", "Functions that return or raise; one place that prints.", "Rounding is the same with `.1f` as with C#'s `F1`: a mean of 73.25 prints as `73.2`, not `73.3`.", "Then write your tests on your own computer with real pytest: the boundaries, the messy file and the missing one." ] }
    ]),
    starter: P`
"""The gradebook. marks.csv, messy.csv and empty.csv are beside this file."""
import sys
from dataclasses import dataclass


@dataclass
class Student:
    name: str
    marks: dict[str, int | None]


def main():
    for line in sys.stdin:
        words = line.split()
        if not words:
            continue
        match [words[0].lower(), *words[1:]]:
            case ["quit", *_]:
                print("Goodbye.")
                break
            # milestone 1: load, list, help and anything else


if __name__ == "__main__":
    main()`,
    milestones: C2.milestones.map(function (m) { return { id: m.id, title: m.title, about: m.about, cases: m.cases }; }),
    rubric: [
      { id: "correct", title: "Correctness · acceptance tests", auto: true, max: 12 },
      { id: "idiom", title: "Idiomatic Python", max: 4, guide: ["C# with the braces removed", "Some Python ways: f-strings, for over items", "Comprehensions, unpacking and None used well", "A dataclass, and functions that return or raise", "A Python programmer would not guess it was a port"] },
      { id: "tests", title: "Your own tests", max: 4, guide: ["None", "One or two for the easy path", "The grade boundaries, parametrised", "And bad marks, short lines and missing files", "Fixtures, and a test for every bug you met"] },
      { id: "structure", title: "Structure and names", max: 4, guide: ["One long block", "A few functions", "One function per command", "Shared helpers written once; printing in one place", "Reads like the brief, no repeated code"] }
    ],
    writeupMin: 60,
    writeupPrompts: ["Compare the two versions: which is shorter, and where did the difference come from?", "Which mistake would C#'s compiler have caught that Python found only when it ran?", "Which piece would you now write differently in C#, having written it in Python?"],
    reward: { xp: 200, gold: 50, hp: 10 },
    answer: P`
"""The gradebook: marks from a CSV file, and a command loop over them."""
import sys
from collections import Counter
from dataclasses import dataclass
from pathlib import Path

HELP = ("Commands: load <file>, list, student <name>, subject <name>, top <n>, grade, "
        "set <name> <subject> <mark>, save <file>, help, quit")
BOUNDARIES = [(70, "A"), (60, "B"), (50, "C"), (40, "D")]


class Problem(Exception):
    """Something to tell the person, in their words."""


@dataclass
class Student:
    name: str
    marks: dict[str, int | None]

    @property
    def average(self):
        have = [m for m in self.marks.values() if m is not None]
        return sum(have) / len(have) if have else None

    @property
    def grade(self):
        if self.average is None:
            return "-"
        return next((g for low, g in BOUNDARIES if self.average >= low), "U")


def read_mark(text):
    if not text:
        return None
    try:
        mark = int(text)
    except ValueError:
        raise ValueError(f"'{text}' is not a mark") from None
    if not 0 <= mark <= 100:
        raise ValueError(f"{mark} is out of range")
    return mark


def show(value):
    if value is None:
        return "-"
    return f"{value:.1f}" if isinstance(value, float) else str(value)


class Gradebook:
    def __init__(self):
        self.subjects = []
        self.students = []
        self.loaded = False

    def load(self, file):
        try:
            lines = Path(file).read_text(encoding="utf-8").splitlines()
        except FileNotFoundError:
            raise Problem(f"No file called {file}.") from None
        if not lines:
            raise Problem(f"{file} is empty.")
        self.subjects = [s.strip().lower() for s in lines[0].split(",")][1:]
        self.students = []
        for number, line in enumerate(lines[1:], start=2):
            if line.strip():
                try:
                    self.add(number, [f.strip() for f in line.split(",")])
                except ValueError as e:
                    print(f"Line {number}: {e}")
        self.loaded = True
        print(f"Loaded {len(self.students)} students and {len(self.subjects)} subjects from {file}")

    def add(self, number, fields):
        want = len(self.subjects) + 1
        if len(fields) != want:
            raise ValueError(f"expected {want} fields, found {len(fields)}")
        name, *texts = fields
        if self.find(name):
            raise ValueError(f"{name} is already listed")
        marks = {}
        for subject, text in zip(self.subjects, texts):
            try:
                marks[subject] = read_mark(text)
            except ValueError as e:
                print(f"Line {number}: {e}")
                marks[subject] = None
        self.students.append(Student(name, marks))

    def find(self, name):
        return next((s for s in self.students if s.name.lower() == name.lower()), None)

    def student(self, name):
        found = self.find(name)
        if not found:
            raise Problem(f"No student called {name}.")
        return found

    def subject(self, name):
        if name.lower() not in self.subjects:
            raise Problem(f"No subject called {name.lower()}.")
        return name.lower()

    def table(self):
        yield f"{'Name':<8}" + "".join(f"{s:>8}" for s in [*self.subjects, "Average"])
        for s in self.students:
            yield f"{s.name:<8}" + "".join(f"{show(v):>8}" for v in [*s.marks.values(), s.average])

    def one_student(self, name):
        s = self.student(name)
        marks = [f"{subject} {show(mark)}" for subject, mark in s.marks.items()]
        return " · ".join([s.name, *marks, f"average {show(s.average)}"])

    def one_subject(self, name):
        subject = self.subject(name)
        pairs = [(s.marks[subject], s.name) for s in self.students if s.marks[subject] is not None]
        if not pairs:
            return f"{subject} · no marks"
        mean = sum(m for m, _ in pairs) / len(pairs)
        high = max(pairs, key=lambda p: p[0])
        low = min(pairs, key=lambda p: p[0])
        return (f"{subject} · {len(pairs)} marks · mean {mean:.1f} · "
                f"highest {high[0]} ({high[1]}) · lowest {low[0]} ({low[1]})")

    def top(self, n):
        ranked = sorted((s for s in self.students if s.average is not None),
                        key=lambda s: (-s.average, s.name))
        for place, s in enumerate(ranked[:n], start=1):
            yield f"{place}. {s.name} {s.average:.1f}"

    def grades(self):
        for s in self.students:
            yield f"{s.name} {s.grade}"
        counts = Counter(s.grade for s in self.students)
        yield ", ".join(f"{g}: {counts[g]}" for g in "ABCDU")

    def set(self, name, subject, text):
        s = self.student(name)
        subject = self.subject(subject)
        try:
            mark = read_mark(text)
        except ValueError:
            raise Problem("Marks are whole numbers from 0 to 100.") from None
        old, s.marks[subject] = s.marks[subject], mark
        return f"{s.name} {subject}: {show(old)} → {mark}"

    def save(self, file):
        lines = [",".join(["name", *self.subjects])]
        for s in self.students:
            lines.append(",".join([s.name, *("" if m is None else str(m) for m in s.marks.values())]))
        Path(file).write_text("\n".join(lines) + "\n", encoding="utf-8")
        return f"Saved {len(self.students)} students to {file}"


def answer(book, command, args):
    """The lines that answer one command."""
    match [command, *args]:
        case ["list", *_]:
            return book.table()
        case ["student", name, *_]:
            return [book.one_student(name)]
        case ["student"]:
            raise Problem("Student who?")
        case ["subject", name, *_]:
            return [book.one_subject(name)]
        case ["subject"]:
            raise Problem("Which subject?")
        case ["top", n, *_] if n.isdecimal() and int(n) > 0:
            return book.top(int(n))
        case ["top", *_]:
            raise Problem("Top how many?")
        case ["grade", *_]:
            return book.grades()
        case ["set", name, subject, mark]:
            return [book.set(name, subject, mark)]
        case ["set", *_]:
            raise Problem("Use: set <name> <subject> <mark>")
        case ["save", file, *_]:
            return [book.save(file)]
        case _:
            raise Problem("Save to which file?")


def main():
    book = Gradebook()
    for line in sys.stdin:
        words = line.split()
        if not words:
            continue
        command, args = words[0].lower(), words[1:]
        try:
            if command == "quit":
                print("Goodbye.")
                break
            elif command == "help":
                print(HELP)
            elif command == "load":
                if not args:
                    raise Problem("Load which file?")
                book.load(args[0])
            elif command not in ("list", "student", "subject", "top", "grade", "set", "save"):
                raise Problem(f"Unknown command: {words[0]}. Type help.")
            elif not book.loaded:
                raise Problem("Load a file first.")
            else:
                for text in answer(book, command, args):
                    print(text)
        except Problem as e:
            print(e)


if __name__ == "__main__":
    main()`
  });
})();

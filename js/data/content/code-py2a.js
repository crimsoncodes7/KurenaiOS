/* Kurenai OS — data/content/code-py2a.js
   Code · the Python path, part PY2 "Pythonic code", lessons 1–5
   (docs/code-plan.md §3.6, docs/python-plan.md).

   The same contract as every Code lesson (docs/code-plan.md §4.3). Each
   lesson registers its own concepts, tasks and retrieval cards beside it.
   Python source is written in String.raw templates, so a backslash is a
   backslash; tools/py_diff.mjs holds every program to a plain python3.    */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var P = function (s) { return String.raw(s).replace(/^\n/, "").replace(/\s+$/, ""); };
  function run(id, cap, src, stdin, fs) { var r = { id: id, cap: cap, src: src, stdin: stdin || "" }; if (fs) r.fs = fs; return { run: r }; }
  function page(t) { return { page: t }; }
  function call(t, h, body) { return { callout: { t: t, h: h, body: body } }; }
  function cs(cap, src) { return { code: { lang: "csharp", cap: cap, src: src } }; }
  function pick(r, list) { return list[r(list.length)]; }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(s); }, msg: msg }; }
  function avoid(re, msg, id) { return { id: id || "avoid", test: function (s) { return !re.test(s); }, msg: msg }; }
  var NAMES = ["Ada", "Bo", "Cy", "Di", "Eve", "Finn", "Gus", "Hana"];

  /* ================================================================
     PY2.1 Exceptions
     ================================================================ */
  K.add({ concepts: {
    "py-try": { name: "try and except", lesson: "PY2.1", about: "catch the type you expect" },
    "py-raise": { name: "Raising errors", lesson: "PY2.1", about: "raise, from, your own type" },
    "py-eafp": { name: "Ask forgiveness", lesson: "PY2.1", about: "try it, then handle the failure" }
  } });

  K.lesson("PY2.1", {
    notes: [
      page("The problem it solves"),
      { ul: [ "Input is wrong, a key is missing, a number divides by zero.", "Left alone, the error stops the program with a traceback.", "**Exception handling** lets the part that knows what to do deal with it, and lets every other mistake stay loud.", "The idea is C#'s `try` / `catch`. The words and the habits differ." ] },
      page("Core idea"),
      run("try", "try the risky line, handle the failure", P`
for text in ["12", "twelve"]:
    try:
        n = int(text)
        print("Double:", n * 2)
    except ValueError:
        print("Not a number:", text)
print("Still running")`),
      { ul: [ "`try:` holds the code that may fail.", "`except ValueError:` runs only if that kind of error is raised inside it.", "The rest of the `try` block is skipped, and the program carries on after the whole statement." ] },
      cs("the same in C#", 'try\n{\n    int n = int.Parse(text);\n    Console.WriteLine($"Double: {n * 2}");\n}\ncatch (FormatException)\n{\n    Console.WriteLine($"Not a number: {text}");\n}'),
      run("aserr", "as gives you the exception object", P`
try:
    print(int("4.5"))
except ValueError as e:
    print("Problem:", e)
    print(type(e).__name__)`),
      page("Rules"),
      { ul: [
        "`catch` is `except`; `throw` is `raise`.",
        "Name the type. `except ValueError:` catches that type and its subclasses, nothing else.",
        "Several types in one clause go in a tuple: `except (ValueError, ZeroDivisionError):`.",
        "Clauses are tried top to bottom, and only the first match runs. Put the narrow one first.",
        "The name in `as e` disappears when its `except` block ends. Copy the message out if you need it later.",
        "Catch only where you can do something useful. Otherwise let it travel up."
      ] },
      run("several", "one clause each, or one for both", P`
def share(total, people):
    try:
        return str(int(total) // int(people))
    except ZeroDivisionError:
        return "nobody to share with"
    except (ValueError, TypeError) as e:
        return "bad input: " + type(e).__name__

print(share("12", "4"))
print(share("12", "0"))
print(share("a lot", "4"))
print(share(None, "4"))`),
      page("Variations"),
      { h: "else and finally" },
      run("elsefin", "else: no error. finally: always", P`
for text in ["5", "x"]:
    try:
        n = int(text)
    except ValueError:
        print("bad:", text)
    else:
        print("good:", n)
    finally:
        print("checked", text)`),
      { ul: [ "`else` runs when the `try` block raised nothing. It keeps the `try` block down to the one risky line.", "`finally` runs either way, even while an error is on its way out." ] },
      { h: "Raising your own" },
      run("raise", "raise an exception object", P`
def set_marks(m):
    if not 0 <= m <= 80:
        raise ValueError(f"marks out of range: {m}")
    return m

try:
    set_marks(91)
except ValueError as e:
    print(e)`),
      { h: "Your own exception type" },
      run("own", "one line makes a new kind of error", P`
class OutOfStock(Exception):
    pass

stock = {"pen": 2}

def sell(item, n):
    if stock.get(item, 0) < n:
        raise OutOfStock(f"only {stock.get(item, 0)} {item} left")
    stock[item] -= n

try:
    sell("pen", 5)
except OutOfStock as e:
    print("Sorry:", e)`),
      { ul: [ "The two lines `class OutOfStock(Exception):` and `pass` say: a new error type, which is a kind of `Exception`.", "PY2.4 teaches classes properly. Nothing more is needed here." ] },
      { h: "Adding context, keeping the cause" },
      run("from", "raise ... from", P`
class BadConfig(Exception):
    pass

def load(text):
    try:
        return int(text)
    except ValueError as e:
        raise BadConfig(f"port must be a number, not {text!r}") from e

try:
    load("eighty")
except BadConfig as e:
    print(e)
    print("caused by", type(e.__cause__).__name__)`),
      { h: "Passing it on" },
      run("reraise", "a bare raise throws the same one again", P`
def read(text):
    try:
        return int(text)
    except ValueError:
        print("log: bad value", text)
        raise

try:
    read("?")
except ValueError:
    print("handled higher up")`),
      { h: "Ask forgiveness, or look before you leap" },
      run("eafp", "two ways to the same answer", P`
ages = {"Ada": 17}
name = "Bo"

if name in ages:                 # look before you leap
    print(ages[name])
else:
    print("unknown")

try:                             # ask forgiveness
    print(ages[name])
except KeyError:
    print("unknown")`),
      { ul: [ "Python people often just **try** it and catch the failure: this is called EAFP, easier to ask forgiveness than permission.", "It suits checks that are hard to write. `int(text)` is the best test of whether text is a number.", "Checking first suits cheap, common cases, such as `dict.get`." ] },
      page("Under the hood"),
      { ul: [ "Exception types form a family tree: `ValueError` and `KeyError` are subclasses of `Exception`.", "`except Exception:` therefore catches nearly everything.", "Above it sits `BaseException`, which also covers `KeyboardInterrupt` (Ctrl+C) and `SystemExit`.", "An uncaught error climbs out of each function in turn until a handler takes it, or the program ends." ] },
      run("travel", "the error climbs out of two functions", P`
def inner():
    raise KeyError("missing")

def outer():
    try:
        inner()
    finally:
        print("outer tidies up")

try:
    outer()
except LookupError as e:
    print("caught", type(e).__name__)`),
      page("Pitfalls"),
      { h: "A try on its own — SyntaxError" },
      run("pit-lonely", "try needs except or finally", P`
try:
    n = int("7")
print(n)`),
      { h: "as needs brackets round several types — SyntaxError" },
      run("pit-brackets", "write the tuple", P`
try:
    n = int("x")
except ValueError, TypeError as e:
    print(e)`),
      { h: "A bare except hides your own bugs" },
      run("pit-bare", "the typo is reported as bad input", P`
text = "12"
try:
    n = int(text)
    print(nn * 2)
except:
    print("Not a number")`),
      { ul: [ "A bare `except:` catches **everything**: a misspelt name, Ctrl+C, all of it.", "The text was fine. The bug was `nn`, and the program hid it." ] },
      { h: "A broad clause first — the narrow one never runs" },
      run("pit-order", "order is top to bottom", P`
try:
    int("x")
except Exception:
    print("something went wrong")
except ValueError:
    print("not a number")`),
      { h: "The name is gone after the block — NameError" },
      run("pit-gone", "e only lives inside except", P`
try:
    int("x")
except ValueError as e:
    message = str(e)
print(message)
print(e)`),
      { h: "assert is not for checking input — AssertionError" },
      run("pit-assert", "assert states what must already be true", P`
def mean(marks):
    assert marks, "mean of no marks"
    return sum(marks) / len(marks)

print(mean([4, 8]))
print(mean([]))`),
      call("mistake", "Where assert belongs", [ "`assert` is a check on **your own** reasoning, and `python -O` removes every one.", "For bad input from a person or a file, `raise ValueError(...)`." ]),
      page("Choosing"),
      { table: { head: ["Situation", "Do"], rows: [["you can fix or report it here", "`except` that type"], ["clean-up that must happen", "`finally` (or `with`, PY2.2)"], ["a caller gave a bad value", "`raise ValueError`"], ["your program's own failure", "your own exception class"], ["\"this can never happen\"", "`assert`"], ["nothing useful to do", "do not catch it"]] } },
      page("Connections"),
      { ul: [ "**Back:** 6.1–6.6 — `try`, `catch`, `throw`, `finally`; PY1.7, `KeyError` and `get`.", "**Next:** PY2.2, files, where errors are normal.", "**Later:** PY2.4 teaches classes; PY2.7 explains what \"a kind of `Exception`\" means." ] },
      page("Good practice"),
      { ul: [ "Keep the `try` block short.", "Catch the narrowest type that fits.", "Put the bad value in the message.", "Never write `except: pass`." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Safe average* and *Till check*." ] },
      page("Quick reference"),
      { table: { head: ["C#", "Python"], rows: [["`try { }`", "`try:`"], ["`catch (FormatException e)`", "`except ValueError as e:`"], ["`catch`", "`except Exception:`"], ["`finally`", "`finally:`"], ["`throw new ArgumentException(\"m\")`", "`raise ValueError(\"m\")`"], ["`throw;`", "`raise`"], ["`new Exception(\"m\", inner)`", "`raise X(\"m\") from e`"], ["`int.TryParse`", "`try:` `int(s)` `except ValueError:`"]] } },
      { table: { head: ["Error", "Raised when"], rows: [["`ValueError`", "right type, wrong value"], ["`TypeError`", "wrong type"], ["`KeyError`", "a dictionary has no such key"], ["`IndexError`", "a position past the end"], ["`ZeroDivisionError`", "dividing by zero"], ["`AssertionError`", "an `assert` was false"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
try:
    print("a")
    print(1 / 0)
    print("b")
except ZeroDivisionError:
    print("c")
finally:
    print("d")`, why: "The division fails, so b is skipped; finally still runs.", concepts: ["py-try"] },
        { id: "p2", src: P`
try:
    n = int("8")
except ValueError:
    print("no")
else:
    print("yes", n)`, why: "Nothing was raised, so else runs.", concepts: ["py-try"] },
        { id: "p3", src: P`
def check(n):
    if n < 0:
        raise ValueError("negative")
    return n

try:
    check(3)
    check(-1)
    print("both fine")
except ValueError as e:
    print(e)`, why: "The second call raises, so the print after it never happens.", concepts: ["py-raise"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap with the error a missing key raises.", src: "d = {}\ntry:\n    print(d[\"x\"])\nexcept @@:\n    print(\"none\")", out: "none", answer: "KeyError", concepts: ["py-eafp"] } ],
      bug: [ { id: "b1", q: "It should print 6, but it prints 0. Fix the handling, not the print.", src: P`
total = 0
try:
    for text in ["2", "x", "4"]:
        total += int(text)
except ValueError:
    total = 0
print(total)`, out: "6", fixedText: "prints 6", why: "The try was round the whole loop, so one bad value ended it. Put the try inside the loop.", concepts: ["py-try"] } ]
    },
    flashcards: [
      ["C#'s `catch` and `throw` in Python?", "`except` and `raise`."],
      ["When does `else` run on a `try`?", "When the `try` block raised nothing."],
      ["When does `finally` run?", "Always: error or not."],
      ["What is wrong with a bare `except:`?", "It catches everything, including your own bugs and Ctrl+C."],
      ["Keep the first error as the cause?", "`raise NewError(\"…\") from e`"],
      ["What does `raise` on its own do in an `except`?", "Raises the same exception again."],
      ["What does EAFP mean?", "Easier to ask forgiveness than permission: try it and catch the failure."]
    ],
    quiz: [
      { q: "Which catches two kinds of error in one clause?", opts: ["`except ValueError or KeyError:`", "`except (ValueError, KeyError):`", "`except ValueError && KeyError:`", "`except [ValueError] [or KeyError]:`"], ans: 1, why: "The types go in a tuple." },
      { q: "Where should the `except Exception` clause go, if there are others?", opts: ["First", "Anywhere", "Last", "Inside `finally`"], ans: 2, why: "The first matching clause wins." },
      { q: "A `try` block raises and no clause matches. What happens to `finally`?", opts: ["It runs, then the error carries on", "It is skipped", "It swallows the error and carries on quietly", "It runs only if `else` did"], ans: 0, why: "finally runs on every way out." },
      { q: "A user types a negative age. What should the function do?", opts: ["`assert age >= 0`", "return and say nothing", "`except ValueError`", "`raise ValueError`"], ans: 3, why: "Bad input is raised; assert can be switched off." }
    ]
  });

  K.add({ tasks: {
    "PY2.1-average": { lesson: "PY2.1", title: "Safe average", tier: "warm-up", minutes: 10, concepts: ["py-try", "py-eafp"], requires: ["py-for", "py-fstring"],
      statement: ["Read lines to the end of the input. Some are whole numbers; some are rubbish.", "For each line that is not a whole number print `skipped: ` and the line. Then print the mean of the numbers to one decimal place, or `no numbers` if there were none."],
      starter: "import sys\n\nfor line in sys.stdin:\n    print(int(line))\n",
      examples: [{ stdin: "4\nfive\n7", out: "skipped: five\n5.5" }],
      hidden: [{ stdin: "x\n3.5", out: "skipped: x\nskipped: 3.5\nno numbers" }, { stdin: "-4\n0\n4", out: "0.0" }],
      rules: [uses(/except\s+\(?\s*(ValueError|ZeroDivisionError)/, "Catch the error by its type.")],
      hints: ["Put only int(line) inside the try.", "except ValueError: print the line, after line.strip().", "Keep a list of the numbers; check it is not empty before you divide."],
      answer: P`
import sys

numbers = []
for line in sys.stdin:
    text = line.strip()
    try:
        numbers.append(int(text))
    except ValueError:
        print("skipped:", text)
if numbers:
    print(f"{sum(numbers) / len(numbers):.1f}")
else:
    print("no numbers")` },
    "PY2.1-till": { lesson: "PY2.1", title: "Till check", tier: "core", minutes: 15, concepts: ["py-raise", "py-try"], requires: ["py-str", "py-for"],
      statement: ["The stock is `{\"pen\": 5, \"pad\": 2}`. Each line of input is an order: an item and a quantity, split by a space.", "Write `sell(item, n)`. It raises your own `OrderError` with the message `no such item` for an unknown item, `bad quantity` for a quantity below 1, and `not enough` when stock is short; otherwise it takes the stock.", "For each order print `ok` or `refused: ` and the message. A quantity that is not a number is also `bad quantity`."],
      starter: "import sys\n\nstock = {\"pen\": 5, \"pad\": 2}\n",
      examples: [{ stdin: "pen 2\nink 1\npad 3", out: "ok\nrefused: no such item\nrefused: not enough" }],
      hidden: [{ stdin: "pen 0\npen -2\npad two", out: "refused: bad quantity\nrefused: bad quantity\nrefused: bad quantity" }, { stdin: "pen 3\npen 3\npen 2", out: "ok\nrefused: not enough\nok" }],
      rules: [uses(/class\s+OrderError\s*\(/, "Make your own OrderError class."), uses(/\braise\s+OrderError/, "Raise it from sell.", "raises")],
      hints: ["class OrderError(Exception): pass, on two lines.", "Turn the quantity into an int in its own try, and raise OrderError(\"bad quantity\") from there.", "One except OrderError as e around the order prints every refusal."],
      answer: P`
import sys

class OrderError(Exception):
    pass

stock = {"pen": 5, "pad": 2}

def sell(item, n):
    if item not in stock:
        raise OrderError("no such item")
    if n < 1:
        raise OrderError("bad quantity")
    if n > stock[item]:
        raise OrderError("not enough")
    stock[item] -= n

def quantity(text):
    try:
        return int(text)
    except ValueError as e:
        raise OrderError("bad quantity") from e

for line in sys.stdin:
    item, text = line.split()
    try:
        sell(item, quantity(text))
    except OrderError as e:
        print("refused:", e)
    else:
        print("ok")` }
  } });

  K.add({ cards: {
    "py21-flow": { lesson: "PY2.1", kind: "predict", concepts: ["py-try"], vary: function (r) {
      var v = pick(r, ["\"" + (1 + r(9)) + "\"", "\"0\"", "\"one\""]), end = pick(r, ["finally", "after"]);
      return { prompt: "What does this print?", src: "try:\n    n = int(" + v + ")\n    print(12 // n)\nexcept ValueError:\n    print(\"value\")\nexcept ZeroDivisionError:\n    print(\"zero\")\nelse:\n    print(\"fine\")\n" + (end === "finally" ? "finally:\n    print(\"end\")" : "print(\"end\")"), why: "One matching except runs, else only if nothing was raised, and the last line runs either way." }; } },
    "py21-raise": { lesson: "PY2.1", kind: "write", concepts: ["py-raise"], vary: function (r) {
      var w = pick(r, [["age", 0, 120], ["mark", 0, 80], ["hour", 0, 23], ["score", 1, 10], ["month", 1, 12]]), good = w[1] + r(w[2] - w[1] + 1), bad = w[2] + 1 + r(20);
      return { prompt: "Write `check(n)`: it returns n, or raises `ValueError` when n is outside " + w[1] + " to " + w[2] + ". Read one " + w[0] + "; print it, or `bad " + w[0] + "`.", starter: "n = int(input())\n",
        cases: [{ stdin: String(good), out: String(good) }, { stdin: String(bad), out: "bad " + w[0] }, { stdin: String(w[1] - 1), out: "bad " + w[0] }, { stdin: String(w[2]), out: String(w[2]) }],
        rules: [uses(/raise\s+ValueError/, "Raise ValueError.")],
        answer: "def check(n):\n    if not " + w[1] + " <= n <= " + w[2] + ":\n        raise ValueError\n    return n\n\ntry:\n    print(check(int(input())))\nexcept ValueError:\n    print(\"bad " + w[0] + "\")" }; } },
    "py21-forgive": { lesson: "PY2.1", kind: "predict", concepts: ["py-eafp"], vary: function (r) {
      var n = pick(r, NAMES), a = 10 + r(80), has = r(2), other = n === "Ada" ? "Bo" : "Ada", i = r(2);
      var src = i ? "d = {\"" + n + "\": " + a + "}\ntry:\n    print(d[\"" + (has ? n : other) + "\"])\nexcept KeyError as e:\n    print(\"no\", e)"
        : "xs = [" + a + "]\ntry:\n    print(xs[" + (has ? 0 : 1 + r(3)) + "])\nexcept IndexError:\n    print(\"past the end\")";
      return { prompt: "What does this print?", src: src, why: "Try it; the except runs only when the look-up fails." }; } }
  } });

  /* ================================================================
     PY2.2 Files, paths and with
     ================================================================ */
  K.add({ concepts: {
    "py-file": { name: "Text files and with", lesson: "PY2.2", about: "open, read, write, close" },
    "py-path": { name: "Paths with pathlib", lesson: "PY2.2", about: "Path, /, read_text, glob" }
  } });

  var SHOPPING = { "shopping.txt": "milk\neggs\nrice\n" };
  var WEEK = { "week/mon.txt": "3", "week/tue.txt": "5", "week/notes.md": "half term" };

  K.lesson("PY2.2", {
    notes: [
      page("The problem it solves"),
      { ul: [ "Variables vanish when the program ends. A **file** stays.", "Reading a list, keeping a log, saving a result: all files.", "Python opens a file in one line, and `with` closes it for you, as `using` does in C#." ] },
      page("Core idea"),
      run("read", "open it, and with closes it", P`
with open("shopping.txt", encoding="utf-8") as f:
    text = f.read()
print(repr(text))
print(f.closed)`, "", SHOPPING),
      { ul: [ "`open(name)` gives a file object. `as f` names it.", "When the `with` block ends, however it ends, the file is closed.", "`read()` gives the whole file as one string, newlines and all." ] },
      cs("the same in C#", 'using var reader = new StreamReader("shopping.txt");\nstring text = reader.ReadToEnd();'),
      run("lines", "a file can be looped over, line by line", P`
with open("shopping.txt", encoding="utf-8") as f:
    for n, line in enumerate(f, start=1):
        print(n, line.rstrip("\n"))`, "", SHOPPING),
      { ul: [ "Each line arrives **with** its `\\n`. `rstrip(\"\\n\")` takes it off.", "Looping reads one line at a time, so a huge file is no trouble." ] },
      page("Rules"),
      { table: { head: ["Mode", "Does", "If the file is missing"], rows: [["`\"r\"` (the default)", "reads", "`FileNotFoundError`"], ["`\"w\"`", "empties it, then writes", "creates it"], ["`\"a\"`", "writes at the end", "creates it"], ["`\"x\"`", "writes a new file only", "creates it; fails if it exists"]] } },
      { ul: [
        "Always give `encoding=\"utf-8\"`. Without it the encoding can depend on the machine.",
        "Always use `with`.",
        "`write` takes a **string**, and adds no newline."
      ] },
      run("write", "write, then read it back", P`
with open("scores.txt", "w", encoding="utf-8") as f:
    f.write("Ada 72\n")
    f.write("Bo 64\n")

with open("scores.txt", encoding="utf-8") as f:
    print(f.read(), end="")`),
      run("append", "a adds to what is there", P`
for entry in ["first", "second"]:
    with open("log.txt", "a", encoding="utf-8") as f:
        print(entry, file=f)

with open("log.txt", encoding="utf-8") as f:
    print(f.read(), end="")`),
      { ul: [ "`print(..., file=f)` writes to the file and adds the newline for you." ] },
      page("Variations"),
      { h: "All the lines at once" },
      run("split", "splitlines drops the newlines", P`
with open("shopping.txt", encoding="utf-8") as f:
    items = f.read().splitlines()
print(items)
print(len(items))`, "", SHOPPING),
      { h: "A missing file" },
      run("missing", "catch it and carry on", P`
try:
    with open("high.txt", encoding="utf-8") as f:
        best = int(f.read())
except FileNotFoundError as e:
    print("No file called", e.filename)
    best = 0
print("Best:", best)`),
      { h: "pathlib: a path is an object" },
      run("path", "/ joins the parts", P`
from pathlib import Path

folder = Path("saves")
folder.mkdir(exist_ok=True)
file = folder / "game.txt"

print(file.exists())
file.write_text("level 3\n", encoding="utf-8")
print(file.exists())
print(file.read_text(encoding="utf-8"), end="")`),
      { ul: [ "`write_text` and `read_text` open, work and close in one call.", "`/` between a path and a string is C#'s `Path.Combine`." ] },
      { h: "Asking a path about itself" },
      run("parts", "name, stem, suffix, parent", P`
from pathlib import Path

p = Path("work") / "essay.final.docx"
print(p.name)
print(p.stem)
print(p.suffix)
print(p.parent)
print(p.with_suffix(".pdf"))`),
      { h: "Finding files" },
      run("glob", "glob gives no set order, so sort", P`
from pathlib import Path

total = 0
for p in sorted(Path("week").glob("*.txt")):
    hours = int(p.read_text(encoding="utf-8"))
    print(p.stem, hours)
    total += hours
print("Total:", total)`, "", WEEK),
      page("Under the hood"),
      { ul: [ "Writes are **buffered**: text waits in memory and reaches the disk in chunks.", "Closing the file sends the rest. That is why a file left open can look empty or half written.", "`with` is a general promise to tidy up. PY2.9 shows you how to make your own." ] },
      run("buffer", "closed by with, even when the block fails", P`
try:
    with open("out.txt", "w", encoding="utf-8") as f:
        f.write("saved before the error")
        print(1 / 0)
except ZeroDivisionError:
    print("closed:", f.closed)

with open("out.txt", encoding="utf-8") as f:
    print(f.read())`),
      page("Pitfalls"),
      { h: "A Windows path in ordinary quotes — SyntaxError" },
      run("pit-path", "\\U starts an escape; use Path or r\"…\"", P`
path = "C:\Users\ada\marks.txt"
print(path)`),
      { h: "\"w\" empties the file at once" },
      run("pit-wipe", "opening was enough to lose it", P`
with open("shopping.txt", "w", encoding="utf-8") as f:
    pass

with open("shopping.txt", encoding="utf-8") as f:
    print(repr(f.read()))`, "", SHOPPING),
      { h: "The newline is still on the line" },
      run("pit-newline", "so the match fails", P`
with open("shopping.txt", encoding="utf-8") as f:
    for line in f:
        print(line == "eggs", line.strip() == "eggs")`, "", SHOPPING),
      { h: "Reading twice gives nothing" },
      run("pit-twice", "the position is at the end", P`
with open("shopping.txt", encoding="utf-8") as f:
    first = f.read()
    second = f.read()
print(len(first), len(second))`, "", SHOPPING),
      { h: "write needs text — TypeError" },
      run("pit-type", "convert with str or an f-string", P`
with open("n.txt", "w", encoding="utf-8") as f:
    f.write(42)`),
      { h: "A file left open has not been saved yet" },
      run("pit-open", "the text is still in the buffer", P`
f = open("a.txt", "w", encoding="utf-8")
f.write("hello")
with open("a.txt", encoding="utf-8") as g:
    print(repr(g.read()))
f.close()
with open("a.txt", encoding="utf-8") as g:
    print(repr(g.read()))`),
      page("Choosing"),
      { table: { head: ["You want", "Use"], rows: [["a small file, all at once", "`Path.read_text`"], ["a large file, line by line", "`with open(...)` and `for line in f`"], ["to replace a file", "`write_text` or mode `\"w\"`"], ["to add to a log", "mode `\"a\"`"], ["to build or take apart a path", "`pathlib.Path`"], ["a table or nested data", "`csv` or `json` (PY2.3)"]] } },
      page("Connections"),
      { ul: [ "**Back:** PY2.1, `FileNotFoundError` is one more exception; PY1.3, `strip` and `split`.", "**Next:** PY2.3, files with a shape: CSV and JSON.", "**Later:** PY2.9 writes a `with` block of your own." ] },
      page("Good practice"),
      { ul: [ "Build paths with `Path` and `/`, never by adding strings.", "Sort the result of `glob` before you rely on its order.", "Do not check `exists()` and then open: just open, and catch the error.", "Keep the `with` block short." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Line counter*, *Diary* and *Week's hours*.", "In the app each run starts with a fresh folder, so a task reads back what it writes." ] },
      page("Quick reference"),
      { table: { head: ["C#", "Python"], rows: [["`using var f = …`", "`with open(…) as f:`"], ["`File.ReadAllText(p)`", "`Path(p).read_text(encoding=\"utf-8\")`"], ["`File.ReadAllLines(p)`", "`….read_text(…).splitlines()`"], ["`File.WriteAllText(p, s)`", "`Path(p).write_text(s, encoding=\"utf-8\")`"], ["`File.AppendAllText(p, s)`", "`open(p, \"a\")`"], ["`File.Exists(p)`", "`Path(p).exists()`"], ["`Path.Combine(a, b)`", "`Path(a) / b`"], ["`Path.GetExtension(p)`", "`Path(p).suffix`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
with open("t.txt", "w", encoding="utf-8") as f:
    f.write("a")
    f.write("b")
with open("t.txt", encoding="utf-8") as f:
    print(f.read())`, why: "write adds no newline.", concepts: ["py-file"] },
        { id: "p2", src: P`
from pathlib import Path

p = Path("a") / "b" / "c.tar.gz"
print(p.name, p.suffix, p.stem)`, why: "suffix is only the last dot part; stem keeps the rest.", concepts: ["py-path"] },
        { id: "p3", src: P`
with open("shopping.txt", encoding="utf-8") as f:
    f.readline()
    print(f.read().split())`, fs: SHOPPING, why: "readline used up the first line, so read starts after it.", concepts: ["py-file"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap with the mode that adds to the end.", src: "with open(\"l.txt\", \"w\", encoding=\"utf-8\") as f:\n    f.write(\"a\")\nwith open(\"l.txt\", \"@@\", encoding=\"utf-8\") as f:\n    f.write(\"b\")\nwith open(\"l.txt\", encoding=\"utf-8\") as f:\n    print(f.read())", out: "ab", answer: "a", concepts: ["py-file"] } ],
      bug: [ { id: "b1", q: "It should print both names on separate lines. It keeps only the last.", src: P`
for name in ["Ada", "Bo"]:
    with open("names.txt", "w", encoding="utf-8") as f:
        print(name, file=f)
with open("names.txt", encoding="utf-8") as f:
    print(f.read(), end="")`, out: "Ada\nBo", fixedText: "prints Ada then Bo", why: "Mode w empties the file every time it is opened; use a, or open once round the loop.", concepts: ["py-file"] } ]
    },
    flashcards: [
      ["What does `with open(...) as f:` promise?", "The file is closed when the block ends, however it ends."],
      ["Which mode empties the file first?", "`\"w\"`"],
      ["Which mode adds to the end?", "`\"a\"`"],
      ["Does `write` add a newline?", "No. `print(..., file=f)` does."],
      ["Join a folder and a name with `pathlib`?", "`Path(folder) / name`"],
      ["`Path(\"a/notes.txt\")`: stem and suffix?", "`notes` and `.txt`"],
      ["Why sort the result of `glob`?", "The order files come in is not promised."]
    ],
    quiz: [
      { q: "A line read from a file usually ends with…", opts: ["nothing", "a newline character", "a full stop", "`None`"], ans: 1, why: "The newline is part of the line until you strip it." },
      { q: "`open(\"x.txt\")` and there is no such file. What happens?", opts: ["It creates an empty one", "It returns `None`", "It raises `FileNotFoundError`", "It waits until there is one"], ans: 2, why: "The default mode only reads." },
      { q: "Which writes a whole string to a `Path` called `p`?", opts: ["`p.write_text(s, encoding=\"utf-8\")`", "`p.write(s)`", "`p = s`", "`p.save_the_text_to_disk_now(s)`"], ans: 0, why: "write_text opens, writes and closes." },
      { q: "Why give `encoding=\"utf-8\"`?", opts: ["It makes reading quicker", "It compresses the file", "It is needed for `with`", "So every machine agrees"], ans: 3, why: "Without it the encoding can differ between machines." }
    ]
  });

  K.add({ tasks: {
    "PY2.2-count": { lesson: "PY2.2", title: "Line counter", tier: "warm-up", minutes: 10, concepts: ["py-file"], requires: ["py-str", "py-for"],
      statement: ["A file `notes.txt` sits beside your program.", "Print how many of its lines are not blank, then the longest line (the first, if two tie). If there are no such lines print `0` only."],
      starter: "with open(\"notes.txt\", encoding=\"utf-8\") as f:\n    print(f.read())\n",
      examples: [{ stdin: "", fs: { "notes.txt": "buy milk\n\nrevise paper two\ncall Bo\n" }, out: "3\nrevise paper two" }],
      hidden: [{ stdin: "", fs: { "notes.txt": "\n   \n" }, out: "0" }, { stdin: "", fs: { "notes.txt": "ab\ncd" }, out: "2\nab" }],
      rules: [uses(/\bwith\b|read_text/, "Open it with with, or use read_text.")],
      hints: ["Loop over f and strip each line.", "Keep a list of the lines that are not empty.", "max(lines, key=len) gives the first of the longest."],
      answer: P`
lines = []
with open("notes.txt", encoding="utf-8") as f:
    for line in f:
        line = line.strip()
        if line:
            lines.append(line)
print(len(lines))
if lines:
    print(max(lines, key=len))` },
    "PY2.2-diary": { lesson: "PY2.2", title: "Diary", tier: "core", minutes: 15, concepts: ["py-file"], requires: ["py-try", "py-for"],
      statement: ["`diary.txt` may already hold entries, one per line. It may not exist at all.", "Read one new entry from input and **add** it to the end of the file. Then read the file again and print every entry as `1. entry`.", "A blank entry is not added. If there is nothing to show print `empty`."],
      starter: "entry = input()\n",
      examples: [{ stdin: "swam", fs: { "diary.txt": "ran\nread\n" }, out: "1. ran\n2. read\n3. swam" }],
      hidden: [{ stdin: "first day", out: "1. first day" }, { stdin: "\n", out: "empty" }, { stdin: "  ", fs: { "diary.txt": "ran\n" }, out: "1. ran" }],
      rules: [uses(/["']a["']/, "Add to the file with mode \"a\".")],
      hints: ["Only open for appending when entry.strip() is not empty.", "print(entry, file=f) writes the line and its newline.", "Reading may raise FileNotFoundError: catch it and use an empty list."],
      answer: P`
entry = input().strip()
if entry:
    with open("diary.txt", "a", encoding="utf-8") as f:
        print(entry, file=f)
try:
    with open("diary.txt", encoding="utf-8") as f:
        entries = f.read().splitlines()
except FileNotFoundError:
    entries = []
for n, text in enumerate(entries, start=1):
    print(f"{n}. {text}")
if not entries:
    print("empty")` },
    "PY2.2-week": { lesson: "PY2.2", title: "Week's hours", tier: "stretch", minutes: 15, concepts: ["py-path", "py-file"], requires: ["py-for", "py-fstring"],
      statement: ["A folder `week` holds one `.txt` file a day, each with a whole number of hours in it. It may hold other files too.", "For each `.txt` file in name order print `name: hours`, using the name without `.txt`. Then write the total to `total.txt`, read it back and print `Total: N`."],
      starter: "from pathlib import Path\n\nfor p in Path(\"week\").glob(\"*\"):\n    print(p)\n",
      examples: [{ stdin: "", fs: { "week/tue.txt": "5", "week/mon.txt": "3", "week/plan.md": "rest" }, out: "mon: 3\ntue: 5\nTotal: 8" }],
      hidden: [{ stdin: "", fs: { "week/a.txt": "10\n", "week/b.txt": "0", "week/c.txt": "2", "week/d.csv": "9" }, out: "a: 10\nb: 0\nc: 2\nTotal: 12" }],
      rules: [uses(/glob\s*\(/, "Find the files with glob."), uses(/write_text|["']w["']/, "Write the total to total.txt.", "writes")],
      hints: ["sorted(Path(\"week\").glob(\"*.txt\")) gives only the text files, in order.", "p.stem is the name without the suffix; int ignores a trailing newline.", "write_text needs a string: str(total)."],
      answer: P`
from pathlib import Path

total = 0
for p in sorted(Path("week").glob("*.txt")):
    hours = int(p.read_text(encoding="utf-8"))
    print(f"{p.stem}: {hours}")
    total += hours
out = Path("total.txt")
out.write_text(str(total), encoding="utf-8")
print("Total:", out.read_text(encoding="utf-8"))` }
  } });

  K.add({ cards: {
    "py22-lines": { lesson: "PY2.2", kind: "predict", concepts: ["py-file"], vary: function (r) {
      var words = ["tea", "jam", "oats", "figs", "salt", "rice"], list = [], k = 2 + r(3), i;
      for (i = 0; i < k; i++) list.push(pick(r, words));
      var strip = r(2);
      return { prompt: "`list.txt` holds " + k + " lines: " + list.join(", ") + ". What does this print?", fs: { "list.txt": list.join("\n") + "\n" },
        src: "with open(\"list.txt\", encoding=\"utf-8\") as f:\n    for line in f:\n        print(len(line" + (strip ? ".strip()" : "") + "), end=\" \")\nprint()", why: strip ? "strip removes the newline before counting." : "Each line still has its newline, which counts as one character." }; } },
    "py22-mode": { lesson: "PY2.2", kind: "predict", concepts: ["py-file"], vary: function (r) {
      var a = pick(r, NAMES), b = pick(r, NAMES), mode = pick(r, ["w", "a"]);
      return { prompt: "What does this print?", src: "with open(\"n.txt\", \"w\", encoding=\"utf-8\") as f:\n    f.write(\"" + a + "\")\nwith open(\"n.txt\", \"" + mode + "\", encoding=\"utf-8\") as f:\n    f.write(\"" + b + "\")\nwith open(\"n.txt\", encoding=\"utf-8\") as f:\n    print(f.read())", why: mode === "w" ? "w empties the file first." : "a adds to the end, with no newline." }; } },
    "py22-path": { lesson: "PY2.2", kind: "predict", concepts: ["py-path"], vary: function (r) {
      var d = pick(r, ["work", "photos", "music", "code"]), n = pick(r, ["essay", "trip.day1", "song", "main.test"]), x = pick(r, [".txt", ".png", ".py", ".mp3"]);
      return { prompt: "What does this print?", src: "from pathlib import Path\n\np = Path(\"" + d + "\") / \"" + n + x + "\"\nprint(p.parent)\nprint(p.stem)\nprint(p.suffix)", why: "parent is the folder; suffix is the last dot part and stem is the name without it." }; } },
    "py22-sum": { lesson: "PY2.2", kind: "write", concepts: ["py-file", "py-path"], vary: function (r) {
      var name = pick(r, ["marks", "steps", "scores", "times"]) + ".txt", op = pick(r, [["total", "sum"], ["largest", "max"], ["smallest", "min"]]);
      function nums() { var o = []; for (var i = 0; i < 4; i++) o.push(1 + r(90)); return o; }
      function f(a) { return String(op[1] === "sum" ? a.reduce(function (x, y) { return x + y; }, 0) : Math[op[1]].apply(null, a)); }
      var a = nums(), b = nums(), fa = {}, fb = {};
      fa[name] = a.join("\n") + "\n"; fb[name] = b.join("\n");
      return { prompt: "`" + name + "` holds one whole number a line. Print the " + op[0] + ".", starter: "", cases: [{ stdin: "", fs: fa, out: f(a) }, { stdin: "", fs: fb, out: f(b) }],
        answer: "with open(\"" + name + "\", encoding=\"utf-8\") as f:\n    print(" + op[1] + "(int(line) for line in f))" }; } }
  } });
})();

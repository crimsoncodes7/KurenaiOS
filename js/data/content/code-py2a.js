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
        "Several types in one clause go in a tuple: `except (ValueError, ZeroDivisionError):`. From Python 3.14 the brackets may be left out, unless there is an `as`.",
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
      call("miscon", "Where assert belongs", [ "`assert` is a check on **your own** reasoning, and `python -O` removes every one.", "For bad input from a person or a file, `raise ValueError(...)`." ]),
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
      { q: "A line read from a file usually ends with…", opts: ["nothing", "a newline character", "a full stop and a space", "`None`"], ans: 1, why: "The newline is part of the line until you strip it." },
      { q: "`open(\"x.txt\")` and there is no such file. What happens?", opts: ["It creates an empty one", "It returns `None`", "It raises `FileNotFoundError`", "It waits until the file turns up"], ans: 2, why: "The default mode only reads." },
      { q: "Which writes a whole string to a `Path` called `p`?", opts: ["`p.write_text(s, encoding=\"utf-8\")`", "`p.write(s)`", "`p = s`", "`Path.write(p, s, encoding=\"utf-8\")`"], ans: 0, why: "write_text opens, writes and closes." },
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

  /* ================================================================
     PY2.3 CSV and JSON
     ================================================================ */
  K.add({ concepts: {
    "py-csv": { name: "CSV files", lesson: "PY2.3", about: "reader, DictReader, writer" },
    "py-json": { name: "JSON", lesson: "PY2.3", about: "loads and dumps, nested data" }
  } });

  var MARKS = { "marks.csv": "name,paper,mark\nAda,1,72\n\"Li, Bo\",1,9\nCy,2,100\n" };
  var BOOKS = { "books.json": '{\n  "owner": "Ada",\n  "books": [\n    {"title": "Emma", "pages": 448, "read": true},\n    {"title": "Dune", "pages": 604, "read": false}\n  ]\n}\n' };

  K.lesson("PY2.3", {
    notes: [
      page("The problem it solves"),
      { ul: [ "Other programs need to read your data, and you need to read theirs.", "**CSV** is a table as text: what a spreadsheet exports.", "**JSON** is nested data as text: what web services send.", "Python reads and writes both with its standard library. No package needed." ] },
      page("Core idea"),
      run("reader", "each row is a list of strings", P`
import csv

with open("marks.csv", encoding="utf-8", newline="") as f:
    for row in csv.reader(f):
        print(row)`, "", MARKS),
      { ul: [ "`csv.reader` splits each line into a list.", "The header is just the first row.", "`\"Li, Bo\"` stays one value: the quotes protect its comma. A quoted value may even hold a newline.", "Every value is **text**, even the numbers." ] },
      run("dictreader", "DictReader names each value", P`
import csv

with open("marks.csv", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        print(row["name"], int(row["mark"]) + 1)`, "", MARKS),
      { ul: [ "`DictReader` takes the first row as the keys.", "Each row is a dictionary, so you ask by column name, not position." ] },
      run("json", "text to Python and back", P`
import json

text = '{"name": "Ada", "marks": [72, 91], "pass": true, "note": null}'
data = json.loads(text)
print(data["marks"][0] + 1)
print(data["pass"], data["note"])
print(json.dumps(data))`),
      { ul: [ "`json.loads` reads a **s**tring; `json.dumps` makes one.", "You get ordinary dictionaries, lists, strings, numbers, `True`, `False` and `None`." ] },
      cs("the same in C#", 'using System.Text.Json;\n\nvar data = JsonDocument.Parse(text).RootElement;\nint first = data.GetProperty("marks")[0].GetInt32();'),
      page("Rules"),
      { table: { head: ["JSON", "Python"], rows: [["object `{ }`", "`dict`"], ["array `[ ]`", "`list` (a tuple is written as one too)"], ["string", "`str`"], ["`10`, `2.5`", "`int`, `float`"], ["`true` `false` `null`", "`True` `False` `None`"]] } },
      { ul: [
        "Open CSV files with `newline=\"\"`; the module handles line endings itself.",
        "JSON keys are always **strings**.",
        "JSON has no sets and no dates.",
        "`load` and `dump` work with a file; `loads` and `dumps` with a string."
      ] },
      run("keys", "a number key comes back as text", P`
import json

scores = {1: "gold", 2: "silver"}
back = json.loads(json.dumps(scores))
print(back)
print(back["1"])`),
      page("Variations"),
      { h: "Writing CSV" },
      run("writer", "the writer adds quotes where needed", P`
import csv
import sys

out = csv.writer(sys.stdout, lineterminator="\n")
out.writerow(["name", "town"])
out.writerow(["Li, Bo", "York"])
out.writerows([["Cy", 'the "old" town'], ["Di", ""]])`),
      { ul: [ "A writer needs something with `write`: a file, or here `sys.stdout`.", "To a file, use `open(name, \"w\", encoding=\"utf-8\", newline=\"\")`." ] },
      { h: "Dictionaries to a file" },
      run("dictwriter", "DictWriter, then read it back", P`
import csv

rows = [{"item": "pen", "qty": 3}, {"item": "pad", "qty": 1}]
with open("stock.csv", "w", encoding="utf-8", newline="") as f:
    w = csv.DictWriter(f, fieldnames=["item", "qty"])
    w.writeheader()
    w.writerows(rows)

with open("stock.csv", encoding="utf-8") as f:
    print(f.read(), end="")`),
      { h: "A JSON file, nested" },
      run("load", "load, walk, change, dump", P`
import json

with open("books.json", encoding="utf-8") as f:
    data = json.load(f)

for book in data["books"]:
    if not book["read"]:
        print("To read:", book["title"])
data["books"][1]["read"] = True

with open("books.json", "w", encoding="utf-8") as f:
    json.dump(data, f)
with open("books.json", encoding="utf-8") as f:
    print(json.load(f)["books"][1])`, "", BOOKS),
      { h: "Readable output" },
      run("indent", "indent lays it out; ensure_ascii=False keeps letters such as é", P`
import json

print(json.dumps({"name": "Zoé", "marks": [72, 91]}, indent=2))
print(json.dumps("café 日本"))
print(json.dumps("café 日本", ensure_ascii=False))`),
      { h: "Dates go as text" },
      run("dates", "isoformat out, fromisoformat back", P`
import json
from datetime import date

due = date(2027, 3, 4)
text = json.dumps({"due": due.isoformat()})
print(text)
back = date.fromisoformat(json.loads(text)["due"])
print(back.year, back.month, back.day)`),
      { h: "Text that will not parse" },
      run("bad", "JSONDecodeError says where", P`
import json

try:
    json.loads('{"a": 1,\n "b": }')
except json.JSONDecodeError as e:
    print(e.msg)
    print("line", e.lineno, "column", e.colno)`),
      page("Pitfalls"),
      { h: "A missing comma — SyntaxError" },
      run("pit-comma", "nested data is where it hides", P`
data = {
    "name": "Ada"
    "marks": [72, 91],
}`),
      { h: "split(\",\") breaks on quotes" },
      run("pit-split", "three columns become four", P`
import csv

line = '"Li, Bo",York,9'
print(line.split(","))
print(next(csv.reader([line])))`),
      { h: "Numbers from CSV are text" },
      run("pit-text", "\"9\" sorts after \"100\"", P`
import csv

with open("marks.csv", encoding="utf-8", newline="") as f:
    marks = [row["mark"] for row in csv.DictReader(f)]
print(max(marks))
print(max(int(m) for m in marks))`, "", MARKS),
      { h: "JSON is not Python — JSONDecodeError" },
      run("pit-single", "strings need double quotes", P`
import json

json.loads("{'name': 'Ada'}")`),
      { h: "A number key is gone — KeyError" },
      run("pit-key", "it is \"7\" after the round trip", P`
import json

seats = json.loads(json.dumps({7: "Ada"}))
print(seats[7])`),
      { h: "A date cannot be written — TypeError" },
      run("pit-date", "turn it into text first", P`
import json
from datetime import date

print(json.dumps({"due": date(2027, 3, 4)}))`),
      page("Choosing"),
      { table: { head: ["Your data", "Use"], rows: [["rows with the same columns", "CSV"], ["going to a spreadsheet", "CSV"], ["nested lists and objects", "JSON"], ["settings, or a web service", "JSON"], ["numbers must stay numbers", "JSON"]] } },
      page("Connections"),
      { ul: [ "**Back:** PY2.2, files; PY1.7, dictionaries.", "**Next:** PY2.4, classes, for when a dictionary is not enough.", "**Later:** PY2.6, dataclasses turn a row into a proper object." ] },
      page("Good practice"),
      { ul: [ "Convert the values as soon as you read a row.", "Catch `json.JSONDecodeError` where the text comes from outside.", "Never build CSV or JSON by joining strings.", "Write dates as `YYYY-MM-DD`." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Paper averages*, *Register to JSON* and *Stock room*." ] },
      page("Quick reference"),
      { table: { head: ["Call", "Does"], rows: [["`csv.reader(f)`", "rows as lists"], ["`csv.DictReader(f)`", "rows as dictionaries"], ["`csv.writer(f).writerow(xs)`", "writes one row"], ["`csv.DictWriter(f, fieldnames=…)`", "writes dictionaries"], ["`json.loads(s)`", "string to data"], ["`json.dumps(x, indent=2)`", "data to string"], ["`json.load(f)`", "file to data"], ["`json.dump(x, f)`", "data to file"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import csv

row = next(csv.reader(['a,"b,c",']))
print(len(row), row)`, why: "The quoted comma does not split, and the last comma leaves an empty value.", concepts: ["py-csv"] },
        { id: "p2", src: P`
import json

print(json.dumps({"ok": True, "n": None, "t": (1, 2)}))`, why: "True and None are spelled the JSON way, and a tuple becomes an array.", concepts: ["py-json"] },
        { id: "p3", src: P`
import csv

with open("marks.csv", encoding="utf-8", newline="") as f:
    rows = list(csv.DictReader(f))
print(len(rows), rows[0]["mark"] * 2)`, fs: MARKS, why: "The header is not a row, and \"72\" times 2 repeats the text.", concepts: ["py-csv"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so the text becomes a dictionary.", src: "import json\n\nd = json.@@('{\"a\": 5}')\nprint(d[\"a\"] + 1)", out: "6", answer: "loads", concepts: ["py-json"] } ],
      bug: [ { id: "b1", q: "It should print 30, the two quantities added.", src: P`
import csv

total = ""
for row in csv.reader(["pen,10", "pad,20"]):
    total += row[1]
print(total)`, out: "30", fixedText: "prints 30", why: "CSV values are text; start at 0 and add int(row[1]).", concepts: ["py-csv"] } ]
    },
    flashcards: [
      ["What type is every value from `csv.reader`?", "`str`"],
      ["Which argument do CSV files need in `open`?", "`newline=\"\"`"],
      ["Read rows by column name?", "`csv.DictReader(f)`"],
      ["`loads` against `load`?", "`loads` takes a string; `load` takes a file."],
      ["JSON `null` becomes…", "`None`"],
      ["What happens to an `int` key in JSON?", "It comes back as a string."],
      ["How do you store a date in JSON?", "As text: `d.isoformat()`, then `date.fromisoformat`."]
    ],
    quiz: [
      { q: "Why not `line.split(\",\")` for CSV?", opts: ["It is slower than using the csv module", "It drops the header", "A quoted value may hold a comma", "It returns a tuple"], ans: 2, why: "The quoting rules need a real CSV reader." },
      { q: "`json.dumps([1, None, False])` gives…", opts: ["`[1, null, false]`", "`[1, None, False]`", "`(1, null, false)`", "`[\"1\", null, \"false\"]`"], ans: 0, why: "JSON has its own spellings." },
      { q: "Which makes JSON easy for a person to read?", opts: ["`pretty=True`", "`indent=2`", "`sort=2`", "`lines=True`"], ans: 1, why: "indent puts each item on its own line." },
      { q: "Text that is not valid JSON raises…", opts: ["`SyntaxError`, as for bad code", "`KeyError`", "`TypeError`", "`json.JSONDecodeError`"], ans: 3, why: "It is a kind of ValueError." }
    ]
  });

  K.add({ tasks: {
    "PY2.3-marks": { lesson: "PY2.3", title: "Paper averages", tier: "warm-up", minutes: 12, concepts: ["py-csv"], requires: ["py-for", "py-fstring"],
      statement: ["`marks.csv` has the header `name,paper,mark`. Names may contain commas.", "Read a paper number from input. Print the names that sat it, one per line in file order, then `Mean: ` and their mean mark to one decimal place. If nobody sat it print `none`."],
      starter: "import csv\n\npaper = input()\n",
      examples: [{ stdin: "1", fs: { "marks.csv": "name,paper,mark\nAda,1,72\n\"Li, Bo\",1,9\nCy,2,100\n" }, out: "Ada\nLi, Bo\nMean: 40.5" }],
      hidden: [{ stdin: "3", fs: { "marks.csv": "name,paper,mark\nAda,1,72\n" }, out: "none" }, { stdin: "2", fs: { "marks.csv": "mark,name,paper\n5,Di,2\n\"10\",\"Eve, J\",2\n9,Finn,1\n" }, out: "Di\nEve, J\nMean: 7.5" }],
      rules: [uses(/csv\.(Dict)?[Rr]eader/, "Read it with the csv module.")],
      hints: ["DictReader lets you ask for row[\"paper\"] wherever the column is.", "Compare the paper as text: row[\"paper\"] == paper.", "Convert the mark with int before adding it."],
      answer: P`
import csv

paper = input()
marks = []
with open("marks.csv", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        if row["paper"] == paper:
            print(row["name"])
            marks.append(int(row["mark"]))
if marks:
    print(f"Mean: {sum(marks) / len(marks):.1f}")
else:
    print("none")` },
    "PY2.3-register": { lesson: "PY2.3", title: "Register to JSON", tier: "core", minutes: 15, concepts: ["py-json", "py-csv"], requires: ["py-for", "py-str"],
      statement: ["Input is CSV with the header `name,form,present`, where present is `yes` or `no`.", "Print one line of JSON: an object with a key for each form, in the order first seen, each holding the list of names that are **present**. A form with nobody present still gets an empty list.", "Keep letters such as é as they are."],
      starter: "import csv\nimport json\nimport sys\n\nrows = csv.DictReader(sys.stdin)\n",
      examples: [{ stdin: "name,form,present\nAda,7A,yes\nBo,7B,no\nCy,7A,yes", out: "{\"7A\": [\"Ada\", \"Cy\"], \"7B\": []}" }],
      hidden: [{ stdin: "name,form,present\n\"Li, Zoé\",10,yes", out: "{\"10\": [\"Li, Zoé\"]}" }, { stdin: "name,form,present", out: "{}" }],
      rules: [uses(/json\.dumps?\s*\(/, "Write the JSON with the json module.")],
      hints: ["forms = {} and forms.setdefault(row[\"form\"], []) gives the form's list, new or old.", "Append the name only when present is \"yes\".", "json.dumps(forms, ensure_ascii=False)."],
      answer: P`
import csv
import json
import sys

forms = {}
for row in csv.DictReader(sys.stdin):
    names = forms.setdefault(row["form"], [])
    if row["present"] == "yes":
        names.append(row["name"])
print(json.dumps(forms, ensure_ascii=False))` },
    "PY2.3-stock": { lesson: "PY2.3", title: "Stock room", tier: "stretch", minutes: 18, concepts: ["py-json", "py-file"], requires: ["py-try", "py-for"],
      statement: ["`stock.json` holds an object of item names and counts. It may be missing (then stock is empty).", "Each line of input is `item change`, such as `pen -2`. Apply every change; an item not yet there starts at 0.", "Save the object back to `stock.json`, then read the file again and print `item: count` for each item in name order, leaving out counts of 0. A file that is not valid JSON prints `bad file` and nothing else."],
      starter: "import json\nimport sys\n\n",
      examples: [{ stdin: "pen -2\nink 4", fs: { "stock.json": "{\"pen\": 5, \"pad\": 1}" }, out: "ink: 4\npad: 1\npen: 3" }],
      hidden: [{ stdin: "tag 1\ntag -1", out: "" }, { stdin: "pen 1", fs: { "stock.json": "{'pen': 2}" }, out: "bad file" }, { stdin: "a 2\na 3", fs: { "stock.json": "{}" }, out: "a: 5" }],
      rules: [uses(/json\.dump/, "Save the stock with the json module.")],
      hints: ["try: json.load, except FileNotFoundError: an empty dictionary, except json.JSONDecodeError: print and stop.", "stock[item] = stock.get(item, 0) + int(change).", "for item in sorted(stock): skip it when stock[item] is 0."],
      answer: P`
import json
import sys

try:
    with open("stock.json", encoding="utf-8") as f:
        stock = json.load(f)
except FileNotFoundError:
    stock = {}
except json.JSONDecodeError:
    print("bad file")
    sys.exit()

for line in sys.stdin:
    item, change = line.split()
    stock[item] = stock.get(item, 0) + int(change)

with open("stock.json", "w", encoding="utf-8") as f:
    json.dump(stock, f)
with open("stock.json", encoding="utf-8") as f:
    saved = json.load(f)
for item in sorted(saved):
    if saved[item]:
        print(f"{item}: {saved[item]}")` }
  } });

  K.add({ cards: {
    "py23-row": { lesson: "PY2.3", kind: "predict", concepts: ["py-csv"], vary: function (r) {
      var a = pick(r, NAMES), b = pick(r, ["York", "Leeds", "Hull", "Bath"]), n = 1 + r(90), m = 1 + r(9);
      return { prompt: "What does this print?", src: "import csv\n\nrow = next(csv.reader(['\"" + a + ", " + b + "\"," + n + "," + m + "']))\nprint(len(row))\nprint(row[0])\nprint(row[1] + row[2])", why: "The quoted comma stays in one value, and + joins text." }; } },
    "py23-dumps": { lesson: "PY2.3", kind: "predict", concepts: ["py-json"], vary: function (r) {
      var k = pick(r, ["a", "id", "key", "n"]), v = pick(r, ["True", "False", "None"]), n = 1 + r(99), m = 1 + r(99);
      return { prompt: "What does this print?", src: "import json\n\nd = {\"" + k + "\": " + v + ", " + n + ": (" + m + ",)}\nprint(json.dumps(d))", why: "JSON spells true, false and null its own way, makes keys strings and writes a tuple as an array." }; } },
    "py23-total": { lesson: "PY2.3", kind: "write", concepts: ["py-csv"], vary: function (r) {
      var col = pick(r, ["price", "qty", "score", "hours"]);
      function make(n) { var o = [], t = 0; for (var i = 0; i < n; i++) { var v = 1 + r(40); t += v; o.push("x" + i + "," + v); } return { text: "item," + col + "\n" + o.join("\n"), total: String(t) }; }
      var a = make(3), b = make(4);
      return { prompt: "Input is CSV with the header `item," + col + "`. Print the total of the `" + col + "` column.", starter: "import csv\nimport sys\n\n", cases: [{ stdin: a.text, out: a.total }, { stdin: b.text, out: b.total }],
        answer: "import csv\nimport sys\n\ntotal = 0\nfor row in csv.DictReader(sys.stdin):\n    total += int(row[\"" + col + "\"])\nprint(total)" }; } },
    "py23-read": { lesson: "PY2.3", kind: "write", concepts: ["py-json"], vary: function (r) {
      var k = pick(r, ["marks", "times", "scores", "temps"]), op = pick(r, [["largest", "max"], ["smallest", "min"], ["number", "len"]]);
      function nums(n) { var o = []; for (var i = 0; i < n; i++) o.push(1 + r(99)); return o; }
      function f(a) { return String(op[1] === "len" ? a.length : Math[op[1]].apply(null, a)); }
      var a = nums(3), b = nums(5);
      return { prompt: "Read one line of JSON, an object with a list under `" + k + "`. Print the " + op[0] + (op[1] === "len" ? " of items in it." : " item in it."), starter: "import json\n\n",
        cases: [{ stdin: JSON.stringify((function () { var o = {}; o[k] = a; return o; })()), out: f(a) }, { stdin: JSON.stringify((function () { var o = {}; o[k] = b; return o; })()), out: f(b) }],
        answer: "import json\n\ndata = json.loads(input())\nprint(" + op[1] + "(data[\"" + k + "\"]))" }; } }
  } });

  /* ================================================================
     PY2.4 Classes
     ================================================================ */
  K.add({ concepts: {
    "py-class": { name: "Classes and objects", lesson: "PY2.4", about: "one design, many objects" },
    "py-self": { name: "self and methods", lesson: "PY2.4", about: "the object the method works on" },
    "py-property": { name: "Properties", lesson: "PY2.4", about: "a method read like an attribute" }
  } });

  K.lesson("PY2.4", {
    notes: [
      page("The problem it solves"),
      { ul: [ "A pupil has a name, a form and some marks. Three loose lists soon fall out of step.", "A **class** describes one kind of thing: the data it holds and what it can do.", "An **object** is one example of it. One class, as many objects as you like." ] },
      page("Core idea"),
      run("first", "a class, then two objects", P`
class Dog:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    def bark(self):
        return f"{self.name} says woof"

rex = Dog("Rex", 3)
bella = Dog("Bella", 5)
print(rex.bark())
print(bella.bark())
print(rex.age + bella.age)`),
      { ul: [ "`class Dog:` starts the design. `Dog(\"Rex\", 3)` builds an object: there is no `new`.", "`__init__` runs straight after, to set the new object up. It is the constructor.", "`self.name = name` gives **this** object an **attribute** called `name`.", "A `def` inside a class is a **method**." ] },
      cs("the same class in C#", 'class Dog\n{\n    public string Name;\n    public int Age;\n    public Dog(string name, int age) { Name = name; Age = age; }\n    public string Bark() => $"{Name} says woof";\n}'),
      run("self", "self is the object before the dot", P`
class Counter:
    def __init__(self):
        self.count = 0

    def add(self, n):
        self.count += n

a = Counter()
b = Counter()
a.add(5)            # self is a, n is 5
Counter.add(b, 2)   # the same call written out
print(a.count, b.count)`),
      { ul: [ "`self` is C#'s `this`, but you write it: it is the first parameter of every ordinary method.", "`a.add(5)` means `Counter.add(a, 5)`.", "Inside a method, always say `self.count`. A bare `count` is a different, local name.", "`self` is a convention, not a keyword. Use it anyway." ] },
      page("Rules"),
      { ul: [
        "Class names are `CapWords`; attributes and methods are `snake_case`.",
        "Attributes are not declared. They exist once something assigns them, so assign them all in `__init__`.",
        "`__init__` returns nothing.",
        "Passing or assigning an object shares it, as a C# class does.",
        "There is no `private`. A leading underscore, `_balance`, means \"please leave this alone\"."
      ] },
      run("share", "two names, one object", P`
class Player:
    def __init__(self, name):
        self.name = name
        self.score = 0

p = Player("Ada")
q = p
q.score += 10
print(p.score, p is q)`),
      page("Variations"),
      { h: "Class attributes: one for them all" },
      run("classattr", "shared until an object gets its own", P`
class Pupil:
    school = "Kurenai High"

    def __init__(self, name):
        self.name = name

a = Pupil("Ada")
b = Pupil("Bo")
print(a.school, "|", b.school)
Pupil.school = "North High"
print(a.school, "|", b.school)
a.school = "South High"
print(a.school, "|", b.school, "|", Pupil.school)`),
      { ul: [ "Written in the class body: one value on the **class**, like a `static` field.", "Reading `a.school` looks on the object first, then on the class.", "Assigning `a.school = …` makes a new attribute on that one object." ] },
      { h: "The underscore" },
      run("under", "a hint, not a lock", P`
class Safe:
    def __init__(self):
        self._pin = 1234

    def opens(self, guess):
        return guess == self._pin

s = Safe()
print(s.opens(1111), s.opens(1234))
print(s._pin)`),
      { h: "A property: looks like data, runs a method" },
      run("property", "no brackets to read it", P`
class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height

    @property
    def area(self):
        return self.width * self.height

r = Rectangle(3, 4)
print(r.area)
r.width = 10
print(r.area)`),
      { h: "A setter that checks" },
      run("setter", "every assignment goes through it", P`
class Account:
    def __init__(self, balance):
        self.balance = balance      # uses the setter too

    @property
    def balance(self):
        return self._balance

    @balance.setter
    def balance(self, value):
        if value < 0:
            raise ValueError("balance cannot be negative")
        self._balance = value

a = Account(50)
a.balance += 25
print(a.balance)
try:
    a.balance = -1
except ValueError as e:
    print(e)
print(a.balance)`),
      { ul: [ "The property is `balance`; the value is stored in `_balance`.", "Callers write `a.balance`, as with a C# property.", "Start with a plain attribute. Change it to a property later: the callers need not change." ] },
      { h: "classmethod: another way to build one" },
      run("classmethod", "cls is the class itself", P`
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    @classmethod
    def from_text(cls, text):
        x, y = text.split(",")
        return cls(int(x), int(y))

p = Point.from_text("3,4")
print(p.x + p.y)`),
      { ul: [ "Python allows one `__init__` for a class. Extra constructors are class methods, by custom named `from_…`." ] },
      { h: "staticmethod: a helper that needs neither" },
      run("static", "no self, no cls", P`
class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius

    @staticmethod
    def to_f(c):
        return c * 9 / 5 + 32

    def fahrenheit(self):
        return Temperature.to_f(self.celsius)

print(Temperature.to_f(100))
print(Temperature(20).fahrenheit())`),
      { ul: [ "It is a plain function kept with the class it belongs to. A function outside the class is often just as good." ] },
      page("Under the hood"),
      { ul: [ "An object's attributes live in a dictionary of its own.", "`vars(obj)` shows it.", "That is why a new attribute can be added at any time, and why a misspelt one is not refused." ] },
      run("vars", "the object's own dictionary", P`
class Book:
    shelf = "A"

    def __init__(self, title):
        self.title = title

b = Book("Emma")
print(vars(b))
b.pages = 448
print(vars(b))
print(b.shelf, "shelf" in vars(b))`),
      page("Pitfalls"),
      { h: "A keyword as an attribute — SyntaxError" },
      run("pit-keyword", "class is taken; write form", P`
class Pupil:
    def __init__(self, name):
        self.class = "10B"`),
      { h: "No self in the method — TypeError" },
      run("pit-noself", "Python passes the object anyway", P`
class Greeter:
    def hello():
        print("hello")

Greeter().hello()`),
      { h: "Forgetting self. — the value is lost" },
      run("pit-local", "name = name sets nothing on the object", P`
class Cat:
    def __init__(self, name):
        name = name

print(Cat("Tom").name)`),
      { h: "A list on the class is shared by every object" },
      run("pit-shared", "one basket between them", P`
class Basket:
    items = []

    def add(self, item):
        self.items.append(item)

a = Basket()
b = Basket()
a.add("apple")
print(b.items)`),
      { ul: [ "The fix: `self.items = []` in `__init__`, so each object gets its own." ] },
      { h: "A method without brackets is always true" },
      run("pit-brackets", "the method is not called", P`
class Queue:
    def __init__(self):
        self.people = []

    def is_empty(self):
        return len(self.people) == 0

q = Queue()
q.people.append("Ada")
if q.is_empty:
    print("nobody waiting")
print(q.is_empty())`),
      { h: "A misspelt attribute makes a new one" },
      run("pit-typo", "no error, wrong object state", P`
class Player:
    def __init__(self):
        self.score = 0

p = Player()
p.scroe = 10
print(p.score)`),
      page("Choosing"),
      { table: { head: ["You want", "Write"], rows: [["data that each object has its own of", "`self.x = …` in `__init__`"], ["one constant for all of them", "a class attribute"], ["something worked out from other data", "`@property`"], ["a check on every assignment", "a property with a setter"], ["a second way to construct", "`@classmethod`"], ["one value and nothing to do", "no class: a plain variable or a tuple"]] } },
      page("Connections"),
      { ul: [ "**Back:** PY1.7, dictionaries; PY1.9, functions; PY2.1, your own exception class.", "**Next:** PY2.5, making objects print, compare and add.", "**Later:** PY2.6 writes `__init__` for you; PY2.7 is inheritance. C#'s units 7–9 cover the same ideas." ] },
      page("Good practice"),
      { ul: [ "Set every attribute in `__init__`.", "Never put a list or dictionary on the class unless it is meant to be shared.", "Keep attributes plain until you need a check.", "Give a method a verb for a name, a property a noun." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Tally counter*, *Thermostat* and *Register*." ] },
      page("Quick reference"),
      { table: { head: ["C#", "Python"], rows: [["`new Dog(\"Rex\")`", "`Dog(\"Rex\")`"], ["a constructor", "`def __init__(self, …):`"], ["`this.name`", "`self.name`"], ["`static` field", "class attribute"], ["`private int balance;`", "`self._balance` (by custom)"], ["`get` / `set`", "`@property` / `@x.setter`"], ["overloaded constructor", "`@classmethod` `from_…`"], ["`static` method", "`@staticmethod`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
class Box:
    def __init__(self, n=1):
        self.n = n

    def double(self):
        self.n *= 2

a = Box()
b = Box(5)
a.double()
a.double()
print(a.n, b.n)`, why: "Each object has its own n; only a was doubled.", concepts: ["py-class"] },
        { id: "p2", src: P`
class T:
    total = 0

    def __init__(self):
        T.total += 1
        self.number = T.total

a = T()
b = T()
print(a.number, b.number, a.total)`, why: "total belongs to the class, so both objects see the same one.", concepts: ["py-class", "py-self"] },
        { id: "p3", src: P`
class Sq:
    def __init__(self, side):
        self.side = side

    @property
    def area(self):
        return self.side ** 2

s = Sq(2)
s.side = 6
print(s.area)`, why: "The property works it out afresh each time it is read.", concepts: ["py-property"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so the method changes this object.", src: "class C:\n    def __init__(self):\n        self.n = 0\n\n    def up(@@):\n        self.n += 1\n\nc = C()\nc.up()\nprint(c.n)", out: "1", answer: "self", concepts: ["py-self"] } ],
      bug: [ { id: "b1", q: "It should print ['Ada'] then []. Give each team its own list.", src: P`
class Team:
    members = []

a = Team()
b = Team()
a.members.append("Ada")
print(a.members)
print(b.members)`, out: "['Ada']\n[]", fixedText: "prints ['Ada'] then []", why: "Create the list on the object: self.members = [] in __init__.", concepts: ["py-class"] } ]
    },
    flashcards: [
      ["Python's constructor method?", "`__init__`"],
      ["What is `self`?", "The object the method was called on; C#'s `this`, written out."],
      ["`obj.go(2)` is the same call as…", "`Class.go(obj, 2)`"],
      ["Where does a class attribute live?", "On the class, shared by every object."],
      ["What does `@property` do?", "Lets a method be read like an attribute, without brackets."],
      ["What does `_name` mean?", "A private-by-custom name: nothing enforces it."],
      ["First parameter of a `@classmethod`?", "`cls`, the class itself."]
    ],
    quiz: [
      { q: "How do you make a `Dog` object?", opts: ["`new Dog(\"Rex\")`", "`Dog.__init__(\"Rex\")`", "`Dog(\"Rex\")`", "`create Dog(\"Rex\")`"], ans: 2, why: "Calling the class builds an object." },
      { q: "A method is written `def reset():` in a class. Calling `obj.reset()` raises…", opts: ["a TypeError", "a NameError, as `self` is unknown", "a SyntaxError", "nothing"], ans: 0, why: "Python passes the object, and there is no parameter for it." },
      { q: "`a.school = \"X\"`, where `school` is a class attribute. What changes?", opts: ["Every object's school", "Only `a` has a new value", "The value held on the class itself", "It is an error"], ans: 1, why: "Assigning through an object makes an attribute on that object." },
      { q: "When should you turn an attribute into a property?", opts: ["Always, from the start", "When it is a number", "When another class needs to read it from outside", "When it needs a check or a calculation"], ans: 3, why: "Callers need not change when you do." }
    ]
  });

  K.add({ tasks: {
    "PY2.4-tally": { lesson: "PY2.4", title: "Tally counter", tier: "warm-up", minutes: 12, concepts: ["py-class", "py-self"], requires: ["py-for", "py-if"],
      statement: ["Write a class `Tally` with a name and a count that starts at 0. It has `add()` (add one) and `report()`, which returns `name: count`.", "The first line of input names two tallies. Each following line is one of those names: add one to it. Then print both reports, in the order named."],
      starter: "import sys\n\nfirst, second = input().split()\n",
      examples: [{ stdin: "cats dogs\ncats\ndogs\ncats", out: "cats: 2\ndogs: 1" }],
      hidden: [{ stdin: "a b", out: "a: 0\nb: 0" }, { stdin: "up down\ndown\ndown\ndown", out: "up: 0\ndown: 3" }],
      rules: [uses(/class\s+Tally\b/, "Write a class called Tally.")],
      hints: ["__init__(self, name) sets self.name and self.count = 0.", "Keep the two objects in a dictionary by name.", "for line in sys.stdin: tallies[line.strip()].add()."],
      answer: P`
import sys

class Tally:
    def __init__(self, name):
        self.name = name
        self.count = 0

    def add(self):
        self.count += 1

    def report(self):
        return f"{self.name}: {self.count}"

first, second = input().split()
tallies = {first: Tally(first), second: Tally(second)}
for line in sys.stdin:
    tallies[line.strip()].add()
print(tallies[first].report())
print(tallies[second].report())` },
    "PY2.4-thermo": { lesson: "PY2.4", title: "Thermostat", tier: "core", minutes: 15, concepts: ["py-property", "py-class"], requires: ["py-try", "py-raise"],
      statement: ["Write a class `Thermostat` whose `target` starts at 20 and must stay from 5 to 30. Use a property; its setter raises `ValueError` outside that range.", "Give it a read-only property `target_f`: the target in Fahrenheit, `target * 9 / 5 + 32`.", "Each input line is a new target (a whole number). For each print `ok` or `rejected`, then finally `C F`, the current target and its Fahrenheit value to one decimal place."],
      starter: "import sys\n\nclass Thermostat:\n    def __init__(self):\n        self.target = 20\n",
      examples: [{ stdin: "25\n40\n8", out: "ok\nrejected\nok\n8 46.4" }],
      hidden: [{ stdin: "4\n31", out: "rejected\nrejected\n20 68.0" }, { stdin: "5\n30", out: "ok\nok\n30 86.0" }],
      rules: [uses(/@target\.setter/, "Check the value in a property setter."), uses(/@property[\s\S]*def\s+target_f\b/, "Make target_f a property.", "tf")],
      hints: ["Store the value in self._target.", "if not 5 <= value <= 30: raise ValueError.", "Put the assignment in try, and print ok in else."],
      answer: P`
import sys

class Thermostat:
    def __init__(self):
        self.target = 20

    @property
    def target(self):
        return self._target

    @target.setter
    def target(self, value):
        if not 5 <= value <= 30:
            raise ValueError("out of range")
        self._target = value

    @property
    def target_f(self):
        return self._target * 9 / 5 + 32

t = Thermostat()
for line in sys.stdin:
    try:
        t.target = int(line)
    except ValueError:
        print("rejected")
    else:
        print("ok")
print(f"{t.target} {t.target_f:.1f}")` },
    "PY2.4-register": { lesson: "PY2.4", title: "Register", tier: "stretch", minutes: 18, concepts: ["py-class", "py-self", "py-property"], requires: ["py-for", "py-str"],
      statement: ["Each line of input is `name:mark,mark,…`; a pupil may have no marks (`Bo:`).", "Write a class `Pupil` with a class method `from_line(line)` that builds one, and a property `best` (the highest mark, or `None`).", "Print `name best` for each pupil in input order, then `Top: name`, the pupil with the highest best (first if tied), or `Top: none` if nobody has a mark."],
      starter: "import sys\n\nclass Pupil:\n    pass\n",
      examples: [{ stdin: "Ada:5,9\nBo:\nCy:9,2", out: "Ada 9\nBo None\nCy 9\nTop: Ada" }],
      hidden: [{ stdin: "Di:", out: "Di None\nTop: none" }, { stdin: "Eve:0\nFinn:", out: "Eve 0\nFinn None\nTop: Eve" }],
      rules: [uses(/@classmethod/, "Build pupils with a class method."), uses(/@property/, "Make best a property.", "prop")],
      hints: ["name, rest = line.strip().split(\":\")", "[int(m) for m in rest.split(\",\") if m] is empty when there are none.", "Keep the pupil with the best so far; test best is not None, because 0 is a real mark."],
      answer: P`
import sys

class Pupil:
    def __init__(self, name, marks):
        self.name = name
        self.marks = marks

    @classmethod
    def from_line(cls, line):
        name, rest = line.strip().split(":")
        return cls(name, [int(m) for m in rest.split(",") if m])

    @property
    def best(self):
        return max(self.marks) if self.marks else None

top = None
for line in sys.stdin:
    p = Pupil.from_line(line)
    print(p.name, p.best)
    if p.best is not None and (top is None or p.best > top.best):
        top = p
print("Top:", top.name if top else "none")` }
  } });

  K.add({ cards: {
    "py24-init": { lesson: "PY2.4", kind: "predict", concepts: ["py-class", "py-self"], vary: function (r) {
      var a = 1 + r(20), b = 1 + r(20), d = 1 + r(9);
      return { prompt: "What does this print?", src: "class P:\n    def __init__(self, n):\n        self.n = n\n\n    def add(self, k):\n        self.n += k\n\na = P(" + a + ")\nb = P(" + b + ")\n" + pick(r, ["a", "b"]) + ".add(" + d + ")\nprint(a.n, b.n)", why: "Only the object before the dot is changed." }; } },
    "py24-shared": { lesson: "PY2.4", kind: "predict", concepts: ["py-class"], vary: function (r) {
      var where = r(2), x = pick(r, NAMES), y = pick(r, NAMES);
      var body = where ? "    def __init__(self):\n        self.items = []" : "    items = []";
      return { prompt: "What does this print?", src: "class Bag:\n" + body + "\n\na = Bag()\nb = Bag()\na.items.append(\"" + x + "\")\nb.items.append(\"" + y + "\")\nprint(a.items)", why: where ? "Each object made its own list." : "One list on the class is shared by both." }; } },
    "py24-prop": { lesson: "PY2.4", kind: "predict", concepts: ["py-property"], vary: function (r) {
      var v = 1 + r(20), w = r(2) ? -(1 + r(9)) : 1 + r(40);
      return { prompt: "What does this print?", src: "class S:\n    def __init__(self, n):\n        self._n = n\n\n    @property\n    def n(self):\n        return self._n\n\n    @n.setter\n    def n(self, value):\n        self._n = max(value, 0)\n\ns = S(" + v + ")\ns.n = " + w + "\nprint(s.n)", why: "The setter runs on assignment and never stores a negative number." }; } },
    "py24-write": { lesson: "PY2.4", kind: "write", concepts: ["py-class", "py-self"], vary: function (r) {
      var w = pick(r, [["Lamp", "on", "toggle"], ["Door", "open", "push"], ["Alarm", "armed", "press"]]), a = 1 + r(5), b = a + 1;
      function f(n) { return n % 2 ? "True" : "False"; }
      return { prompt: "Write a class `" + w[0] + "` with `" + w[1] + "` starting False and a method `" + w[2] + "()` that flips it. Read a number n, call the method n times and print `" + w[1] + "`.", starter: "",
        cases: [{ stdin: String(a), out: f(a) }, { stdin: String(b), out: f(b) }, { stdin: "0", out: "False" }], rules: [uses(new RegExp("class\\s+" + w[0] + "\\b"), "Write the class.")],
        answer: "class " + w[0] + ":\n    def __init__(self):\n        self." + w[1] + " = False\n\n    def " + w[2] + "(self):\n        self." + w[1] + " = not self." + w[1] + "\n\nx = " + w[0] + "()\nfor i in range(int(input())):\n    x." + w[2] + "()\nprint(x." + w[1] + ")" }; } }
  } });

  /* ================================================================
     PY2.5 Dunder methods
     ================================================================ */
  K.add({ concepts: {
    "py-repr": { name: "__repr__ and __str__", lesson: "PY2.5", about: "how an object prints" },
    "py-eq-order": { name: "Equality, hashing and order", lesson: "PY2.5", about: "==, sets and sorting" },
    "py-operators": { name: "Container and operator methods", lesson: "PY2.5", about: "len, [], in, for, +" }
  } });

  K.lesson("PY2.5", {
    notes: [
      page("The problem it solves"),
      { ul: [ "`len`, `==`, `+`, `for` and `print` work on strings and lists.", "Your own class can join in.", "Python calls a method with two underscores each side, a **dunder**, when you use the ordinary syntax." ] },
      page("Core idea"),
      run("str", "__str__ for people, __repr__ for programmers", P`
class Card:
    def __init__(self, rank, suit):
        self.rank = rank
        self.suit = suit

    def __repr__(self):
        return f"Card({self.rank!r}, {self.suit!r})"

    def __str__(self):
        return f"{self.rank} of {self.suit}"

c = Card("Q", "hearts")
print(c)
print(repr(c))
print([c])
print(f"{c} | {c!r}")`),
      { ul: [ "`print(c)` and `f\"{c}\"` use `__str__`, C#'s `ToString`.", "`repr(c)` and a list of cards use `__repr__`.", "A good `__repr__` looks like the code that made the object.", "Define `__repr__` first: without `__str__`, `print` uses it." ] },
      cs("C# has ToString", 'public override string ToString() => $"{Rank} of {Suit}";'),
      run("len", "len, [] and in", P`
class Shelf:
    def __init__(self, *titles):
        self._titles = list(titles)

    def __len__(self):
        return len(self._titles)

    def __getitem__(self, i):
        return self._titles[i]

    def __contains__(self, title):
        return title.lower() in [t.lower() for t in self._titles]

s = Shelf("Emma", "Dune", "Holes")
print(len(s))
print(s[0], s[-1])
print(s[1:])
print("dune" in s)`),
      page("Rules"),
      { table: { head: ["You write", "Python calls"], rows: [["`print(x)`", "`x.__str__()`"], ["`repr(x)`", "`x.__repr__()`"], ["`a == b`", "`a.__eq__(b)`"], ["`a < b`", "`a.__lt__(b)`"], ["`len(x)`", "`x.__len__()`"], ["`x[i]`", "`x.__getitem__(i)`"], ["`v in x`", "`x.__contains__(v)`"], ["`for v in x`", "`x.__iter__()`"], ["`a + b`", "`a.__add__(b)`, then `b.__radd__(a)`"], ["`if x:`", "`x.__bool__()`, else `__len__`"]] } },
      { ul: [
        "Do not call dunders yourself: write `len(x)`, not `x.__len__()`.",
        "Comparison and maths methods that cannot handle the other value return **`NotImplemented`**.",
        "Python then tries the other side, and raises `TypeError` if neither can."
      ] },
      page("Variations"),
      { h: "Equality" },
      run("eq", "without __eq__, only the same object is equal", P`
class Plain:
    def __init__(self, n):
        self.n = n

class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __eq__(self, other):
        if not isinstance(other, Point):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

print(Plain(1) == Plain(1))
print(Point(1, 2) == Point(1, 2))
print(Point(1, 2) != Point(2, 1))
print(Point(1, 2) == "1,2")`),
      { ul: [ "`!=` is worked out from `__eq__` for you.", "`isinstance(x, Point)` asks whether `x` is a `Point`.", "`is` still asks whether two names are one object." ] },
      { h: "Hashing: needed for sets and dictionary keys" },
      run("hash", "__eq__ removes the hash; give it back", P`
class Tag:
    def __init__(self, name):
        self.name = name

    def __eq__(self, other):
        if not isinstance(other, Tag):
            return NotImplemented
        return self.name == other.name

    def __hash__(self):
        return hash(self.name)

tags = {Tag("exam"), Tag("exam"), Tag("cs")}
print(len(tags))
print(Tag("cs") in tags)`),
      { ul: [ "Equal objects must have equal hashes, so hash the same values `__eq__` compares.", "Do not change those values while the object is in a set." ] },
      { h: "Ordering" },
      run("order", "total_ordering fills in the rest", P`
from functools import total_ordering

@total_ordering
class Time:
    def __init__(self, hour, minute):
        self.hour = hour
        self.minute = minute

    def __repr__(self):
        return f"{self.hour:02}:{self.minute:02}"

    def __eq__(self, other):
        if not isinstance(other, Time):
            return NotImplemented
        return (self.hour, self.minute) == (other.hour, other.minute)

    def __lt__(self, other):
        if not isinstance(other, Time):
            return NotImplemented
        return (self.hour, self.minute) < (other.hour, other.minute)

times = [Time(14, 5), Time(9, 30), Time(9, 5)]
print(sorted(times))
print(max(times))
print(Time(9, 5) >= Time(9, 30))`),
      { ul: [ "`sorted`, `min` and `max` need only `__lt__`.", "`@total_ordering` adds `<=`, `>` and `>=` from `__eq__` and `__lt__`." ] },
      { h: "Looping" },
      run("iter", "hand out the list's iterator", P`
class Team:
    def __init__(self, names):
        self._names = names

    def __iter__(self):
        return iter(self._names)

t = Team(["Ada", "Bo"])
for name in t:
    print(name)
print(", ".join(t))
print(sorted(t, reverse=True))`),
      { ul: [ "`iter(xs)` gives the thing a `for` loop walks along. PY2.8 explains it." ] },
      { h: "Adding" },
      run("add", "__add__ returns a new object; __radd__ lets sum work", P`
class Money:
    def __init__(self, pence):
        self.pence = pence

    def __repr__(self):
        return f"£{self.pence / 100:.2f}"

    def __add__(self, other):
        if isinstance(other, Money):
            return Money(self.pence + other.pence)
        if other == 0:
            return self
        return NotImplemented

    __radd__ = __add__

a = Money(250)
b = Money(199)
print(a + b, a, b)
print(sum([a, b, Money(1)]))`),
      { ul: [ "`sum` starts at `0`, so it first works out `0 + a`. `int` cannot, so Python asks `a.__radd__(0)`." ] },
      { h: "True or false" },
      run("bool", "__bool__ decides if", P`
class Battery:
    def __init__(self, level):
        self.level = level

    def __bool__(self):
        return self.level > 0

for b in [Battery(40), Battery(0)]:
    print("on" if b else "flat")`),
      page("Under the hood"),
      { ul: [ "`a + b` asks `a` first. If it answers `NotImplemented`, Python asks `b` with `__radd__`.", "`==` works the same way, and finally falls back to `is`.", "With `__getitem__` alone, a `for` loop will try positions 0, 1, 2 … until `IndexError`." ] },
      run("fallback", "a for loop with only __getitem__", P`
class Squares:
    def __getitem__(self, i):
        if i >= 4:
            raise IndexError
        return i * i

print(list(Squares()))
print(9 in Squares())`),
      page("Pitfalls"),
      { h: "No colon on a def — SyntaxError" },
      run("pit-colon", "a dunder is an ordinary def", P`
class A:
    def __len__(self)
        return 0`),
      { h: "__eq__ without __hash__ — TypeError" },
      run("pit-hash", "it can no longer go in a set", P`
class Tag:
    def __init__(self, name):
        self.name = name

    def __eq__(self, other):
        return isinstance(other, Tag) and self.name == other.name

seen = {Tag("cs")}`),
      { h: "Sorting with no __lt__ — TypeError" },
      run("pit-sort", "equality gives no order", P`
class Mark:
    def __init__(self, score):
        self.score = score

marks = [Mark(3), Mark(1)]
marks.sort()`),
      { h: "__str__ must return text — TypeError" },
      run("pit-str", "a number is not enough", P`
class Score:
    def __str__(self):
        return 5

print(Score())`),
      { h: "A length of 0 makes the object false" },
      run("pit-falsy", "an empty queue is still a queue", P`
class Queue:
    def __init__(self):
        self.items = []

    def __len__(self):
        return len(self.items)

q = Queue()
if not q:
    print("no queue at all?")
print(q is not None)`),
      { h: "__add__ that changes self" },
      run("pit-mutate", "a + b altered a", P`
class Bag:
    def __init__(self, n):
        self.n = n

    def __add__(self, other):
        self.n += other.n
        return self

a = Bag(1)
b = Bag(2)
c = a + b
print(c.n, a.n, c is a)`),
      page("Choosing"),
      { table: { head: ["Your class is", "Write"], rows: [["anything you will debug", "`__repr__`"], ["shown to a person", "`__str__` too"], ["a value: a date, a point", "`__eq__` and `__hash__`"], ["something to be ranked", "`__eq__`, `__lt__`, `total_ordering`"], ["a collection", "`__len__`, `__iter__`, `__contains__`"], ["a quantity", "`__add__`"]] } },
      page("Connections"),
      { ul: [ "**Back:** PY2.4, classes and `self`; PY1.8, sorting with `key=`; 7.x, C#'s `ToString` and `Equals`.", "**Next:** PY2.6, dataclasses write `__init__`, `__repr__` and `__eq__` for you.", "**Later:** PY2.8, iterators; PY2.9, `__enter__` and `__exit__`." ] },
      page("Good practice"),
      { ul: [ "Operators should do what a reader expects: do not make `+` mean \"save\".", "Return a new object from `+`.", "Return `NotImplemented`, not `False`, for a type you do not know.", "A one-off order needs no `__lt__`: use `sorted(xs, key=…)`." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Money jar*, *Version order* and *Playlist*." ] },
      page("Quick reference"),
      { table: { head: ["C#", "Python"], rows: [["`ToString()`", "`__str__`"], ["`Equals`, `==`", "`__eq__`"], ["`GetHashCode()`", "`__hash__`"], ["`IComparable`", "`__lt__`"], ["`Count`", "`__len__`"], ["indexer `this[int i]`", "`__getitem__`"], ["`IEnumerable`", "`__iter__`"], ["`operator +`", "`__add__`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
class A:
    def __repr__(self):
        return "R"

    def __str__(self):
        return "S"

print(A(), [A()], str(A()))`, why: "print and str use __str__; a list shows each item with __repr__.", concepts: ["py-repr"] },
        { id: "p2", src: P`
class N:
    def __init__(self, v):
        self.v = v

a = N(1)
b = N(1)
c = a
print(a == b, a == c)`, why: "With no __eq__, equal means the very same object.", concepts: ["py-eq-order"] },
        { id: "p3", src: P`
class R:
    def __len__(self):
        return 3

    def __getitem__(self, i):
        return "abc"[i]

r = R()
print(len(r), r[-1], r[:2])`, why: "len calls __len__; the index or slice is passed straight to the string.", concepts: ["py-operators"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so len works.", src: "class Deck:\n    def @@(self):\n        return 52\n\nprint(len(Deck()))", out: "52", answer: "__len__", concepts: ["py-operators"] } ],
      bug: [ { id: "b1", q: "It should print 2: two different words.", src: P`
class Word:
    def __init__(self, text):
        self.text = text

    def __hash__(self):
        return hash(self.text)

print(len({Word("a"), Word("a"), Word("b")}))`, out: "2", fixedText: "prints 2", why: "A set needs __eq__ as well: without it two equal words are different objects.", concepts: ["py-eq-order"] } ]
    },
    flashcards: [
      ["Which dunder does `print(x)` use?", "`__str__`, falling back to `__repr__`."],
      ["What should `__repr__` look like?", "The code that would make the object."],
      ["What happens to hashing when you define `__eq__`?", "It is removed; define `__hash__` too."],
      ["What does `@total_ordering` need?", "`__eq__` and one of the order methods, such as `__lt__`."],
      ["What do you return for a type you cannot handle?", "`NotImplemented`"],
      ["Why does `sum` of your objects need `__radd__`?", "It starts with `0 + first`."],
      ["How do you make `for x in obj` work?", "`__iter__`, for example `return iter(self._items)`."]
    ],
    quiz: [
      { q: "A class has `__repr__` only. What does `print(obj)` show?", opts: ["A memory address", "The `__repr__` text", "Nothing at all, a blank line", "An error about `__str__`"], ans: 1, why: "With no `__str__`, Python uses `__repr__`." },
      { q: "`__lt__` gets an object it cannot compare with. It should return…", opts: ["`False`", "`NotImplementedError`", "`NotImplemented`", "`-1`"], ans: 2, why: "Python can then try the other side, or raise TypeError." },
      { q: "Two equal objects in a set must have…", opts: ["the same hash", "the same id and name", "`__lt__`", "`__len__`"], ans: 0, why: "A set looks by hash first, then by ==." },
      { q: "An object has `__len__` returning 0 and no `__bool__`. In `if obj:` it is…", opts: ["true, being an object", "an error", "`None`", "false"], ans: 3, why: "Truth falls back to the length." }
    ]
  });

  K.add({ tasks: {
    "PY2.5-money": { lesson: "PY2.5", title: "Money jar", tier: "warm-up", minutes: 12, concepts: ["py-repr", "py-operators"], requires: ["py-class", "py-str"],
      statement: ["Write a class `Money` that holds a whole number of pence. Printing it shows `£d.dd`, and two can be added with `+`.", "Each input line is an amount in pence. Print each amount as money, then `Total ` and their `sum` (£0.00 if there are none)."],
      starter: "import sys\n\nclass Money:\n    def __init__(self, pence):\n        self.pence = pence\n",
      examples: [{ stdin: "250\n199", out: "£2.50\n£1.99\nTotal £4.49" }],
      hidden: [{ stdin: "", out: "Total £0.00" }, { stdin: "5\n100\n1", out: "£0.05\n£1.00\n£0.01\nTotal £1.06" }],
      rules: [uses(/def\s+__(str|repr)__/, "Give Money its own text with __str__."), uses(/def\s+__add__/, "Add with __add__.", "add")],
      hints: ["f\"£{self.pence / 100:.2f}\"", "__add__ returns Money(self.pence + other.pence).", "sum(amounts, Money(0)) starts from no money."],
      answer: P`
import sys

class Money:
    def __init__(self, pence):
        self.pence = pence

    def __str__(self):
        return f"£{self.pence / 100:.2f}"

    def __add__(self, other):
        return Money(self.pence + other.pence)

amounts = [Money(int(line)) for line in sys.stdin]
for m in amounts:
    print(m)
print("Total", sum(amounts, Money(0)))` },
    "PY2.5-version": { lesson: "PY2.5", title: "Version order", tier: "core", minutes: 15, concepts: ["py-eq-order", "py-repr"], requires: ["py-class", "py-str"],
      statement: ["Each input line is a version such as `1.10.2` (major, minor, patch).", "Write a class `Version` that compares by number, not as text, and prints as `v1.10.2`. Give it equality, hashing and order.", "Print the different versions from oldest to newest, one per line, with repeats removed, then `Latest: ` and the newest."],
      starter: "import sys\n\nclass Version:\n    def __init__(self, text):\n        self.parts = text\n",
      examples: [{ stdin: "1.10.0\n1.9.5\n1.10.0", out: "v1.9.5\nv1.10.0\nLatest: v1.10.0" }],
      hidden: [{ stdin: "2.0.0\n10.0.0\n2.0.1\n2.0.0", out: "v2.0.0\nv2.0.1\nv10.0.0\nLatest: v10.0.0" }, { stdin: "0.0.1", out: "v0.0.1\nLatest: v0.0.1" }],
      rules: [uses(/def\s+__lt__/, "Order them with __lt__."), uses(/def\s+__hash__/, "Add __hash__ so they can go in a set.", "hash")],
      hints: ["tuple(int(p) for p in text.split(\".\")) compares number by number.", "__eq__ and __lt__ compare self.parts; __hash__ returns hash(self.parts).", "sorted(set(versions)), and the last one is the newest."],
      answer: P`
import sys
from functools import total_ordering

@total_ordering
class Version:
    def __init__(self, text):
        self.parts = tuple(int(p) for p in text.split("."))

    def __str__(self):
        return "v" + ".".join(str(p) for p in self.parts)

    def __eq__(self, other):
        if not isinstance(other, Version):
            return NotImplemented
        return self.parts == other.parts

    def __lt__(self, other):
        if not isinstance(other, Version):
            return NotImplemented
        return self.parts < other.parts

    def __hash__(self):
        return hash(self.parts)

ordered = sorted(set(Version(line.strip()) for line in sys.stdin))
for v in ordered:
    print(v)
print("Latest:", ordered[-1])` },
    "PY2.5-playlist": { lesson: "PY2.5", title: "Playlist", tier: "stretch", minutes: 15, concepts: ["py-operators"], requires: ["py-class", "py-for"],
      statement: ["Write a class `Playlist` that supports `len(p)`, `p[i]`, `song in p` and `for song in p`.", "The first line holds song titles split by commas (it may be empty). The second is a title to look for.", "Print the number of songs, then each numbered from 1, then `yes` or `no` for the search, ignoring case. If there are songs, end with `Last: title`."],
      starter: "class Playlist:\n    def __init__(self, songs):\n        self._songs = songs\n\nsongs = [s for s in input().split(\",\") if s]\nwanted = input()\n",
      examples: [{ stdin: "Kaze,Hoshi,Umi\nhoshi", out: "3\n1. Kaze\n2. Hoshi\n3. Umi\nyes\nLast: Umi" }],
      hidden: [{ stdin: "\nKaze", out: "0\nno" }, { stdin: "One\nTwo", out: "1\n1. One\nno\nLast: One" }],
      rules: [uses(/def\s+__len__/, "Give it __len__."), uses(/def\s+__contains__/, "Give it __contains__.", "contains"), uses(/def\s+__(iter|getitem)__/, "Let it be looped over.", "iter")],
      hints: ["__len__ returns len(self._songs); __getitem__ returns self._songs[i].", "__contains__ compares title.lower() with each song's lower().", "for n, song in enumerate(p, start=1): then p[-1] if len(p)."],
      answer: P`
class Playlist:
    def __init__(self, songs):
        self._songs = songs

    def __len__(self):
        return len(self._songs)

    def __getitem__(self, i):
        return self._songs[i]

    def __contains__(self, title):
        return title.lower() in [s.lower() for s in self._songs]

    def __iter__(self):
        return iter(self._songs)

p = Playlist([s for s in input().split(",") if s])
wanted = input()
print(len(p))
for n, song in enumerate(p, start=1):
    print(f"{n}. {song}")
print("yes" if wanted in p else "no")
if p:
    print("Last:", p[-1])` }
  } });

  K.add({ cards: {
    "py25-repr": { lesson: "PY2.5", kind: "predict", concepts: ["py-repr"], vary: function (r) {
      var n = pick(r, NAMES), both = r(2), form = pick(r, ["print(p)", "print([p])", "print(str(p))", "print(repr(p))"]);
      return { prompt: "What does this print?", src: "class P:\n    def __repr__(self):\n        return \"P(" + n + ")\"\n" + (both ? "\n    def __str__(self):\n        return \"" + n + "\"\n" : "") + "\np = P()\n" + form, why: "str and print use __str__ when there is one; lists and repr use __repr__." }; } },
    "py25-eq": { lesson: "PY2.5", kind: "predict", concepts: ["py-eq-order"], vary: function (r) {
      var a = 1 + r(4), b = 1 + r(4), c = 1 + r(4);
      return { prompt: "What does this print?", src: "class C:\n    def __init__(self, n):\n        self.n = n\n\n    def __eq__(self, other):\n        return self.n == other.n\n\n    def __hash__(self):\n        return hash(self.n)\n\nxs = [C(" + a + "), C(" + b + "), C(" + c + ")]\nprint(xs[0] == xs[1], len(set(xs)))", why: "Equal numbers make equal objects, and a set keeps one of each." }; } },
    "py25-add": { lesson: "PY2.5", kind: "predict", concepts: ["py-operators"], vary: function (r) {
      var a = 1 + r(20), b = 1 + r(20), op = pick(r, ["+", "-", "*"]);
      return { prompt: "What does this print?", src: "class V:\n    def __init__(self, n):\n        self.n = n\n\n    def __add__(self, other):\n        return V(self.n " + op + " other.n)\n\na = V(" + a + ")\nb = V(" + b + ")\nc = a + b\nprint(c.n, a.n, b.n)", why: "+ calls __add__, whatever it does, and returns a new object." }; } },
    "py25-write": { lesson: "PY2.5", kind: "write", concepts: ["py-repr", "py-operators"], vary: function (r) {
      var w = pick(r, [["Basket", "apple"], ["Crate", "tin"], ["Box", "pen"], ["Bag", "key"]]), k = 1 + r(4), items = [], i;
      for (i = 0; i < k; i++) items.push(w[1] + i);
      return { prompt: "Write a class `" + w[0] + "` holding a list of words, with `__len__` and `__str__` (`" + w[0] + " of N`). Read a line of words split by spaces and print the object.", starter: "",
        cases: [{ stdin: items.join(" "), out: w[0] + " of " + k }, { stdin: "a b c d e", out: w[0] + " of 5" }], rules: [uses(/def\s+__len__/, "Write __len__."), uses(/def\s+__str__/, "Write __str__.", "str")],
        answer: "class " + w[0] + ":\n    def __init__(self, words):\n        self.words = words\n\n    def __len__(self):\n        return len(self.words)\n\n    def __str__(self):\n        return f\"" + w[0] + " of {len(self)}\"\n\nprint(" + w[0] + "(input().split()))" }; } }
  } });
})();

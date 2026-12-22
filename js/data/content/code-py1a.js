/* Kurenai OS — data/content/code-py1a.js
   Code · the Python path, part PY1 "Python from C#", lessons 1–5
   (docs/code-plan.md §3.6, docs/python-plan.md).

   The same contract as every Code lesson (docs/code-plan.md §4.3): the
   layers in order, {run} listings, a Pitfalls page with a syntax error,
   practice, flashcards, a quiz, tasks and retrieval cards. Each idea sits
   beside its C# twin from units 1–6. Python source is written in String.raw
   templates, so a backslash is a backslash; tools/py_diff.mjs holds every
   program to a plain python3.                                            */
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

  K.add({ concepts: {
    "py-run": { name: "Running a Python file", lesson: "PY1.1", about: "top to bottom, no Main" },
    "py-indent": { name: "Indentation as blocks", lesson: "PY1.1", about: "a colon, then four spaces" },
    "py-input": { name: "input and print", lesson: "PY1.1", about: "text in, text out" },
    "py-names": { name: "Dynamic names", lesson: "PY1.2", about: "the value has the type" },
    "py-numbers": { name: "Numbers and division", lesson: "PY1.2", about: "/ and // and %" },
    "py-none": { name: "None and is", lesson: "PY1.2", about: "no value, tested with is" },
    "py-str": { name: "Slicing and string methods", lesson: "PY1.3", about: "text[a:b], split, join" },
    "py-fstring": { name: "f-strings", lesson: "PY1.3", about: "{value:format}" },
    "py-if": { name: "if, elif and truthiness", lesson: "PY1.4", about: "empty means false" },
    "py-for": { name: "for, range, enumerate, zip", lesson: "PY1.4", about: "loop over things" },
    "py-match": { name: "match", lesson: "PY1.4", about: "branch on a value's shape" },
    "py-list": { name: "Lists", lesson: "PY1.5", about: "append, insert, pop, sort" },
    "py-slice": { name: "List slices", lesson: "PY1.5", about: "a new list from a range" },
    "py-alias": { name: "Shared lists", lesson: "PY1.5", about: "two names, one list" }
  } });

  /* ================================================================
     PY1.1 From Program.cs to main.py
     ================================================================ */
  K.lesson("PY1.1", {
    notes: [
      page("The problem it solves"),
      { ul: [ "C# asks for a project, a compiler and a build before one line runs.", "Python runs a **file**: write `main.py`, type `python3 main.py`, and it starts at the top.", "That makes it quick for scripts, data and experiments — and it is where most data and AI work happens.", "You already know how to program. This part shows how each idea you know is **written** here, and where it behaves differently." ] },
      page("Core idea"),
      run("hello", "a whole program", P`
print("Hello, Kurenai")
print(2 + 3)
print("Total:", 2 + 3)`),
      { ul: [ "No `Main`, no class, no `using`, no semicolons: the file's lines run from top to bottom.", "`print` writes a line, like `Console.WriteLine`.", "Give `print` several values and it puts a space between them." ] },
      run("blocks", "indentation makes the block", P`
marks = 72
if marks >= 40:
    print("Pass")
    print("Well done")
print("Finished")`),
      { ul: [ "A line ending in `:` opens a block.", "The lines **indented** under it are the block. There are no braces.", "The first line back at the old indent ends it: `Finished` always prints." ] },
      cs("the same block in C#", 'int marks = 72;\nif (marks >= 40)\n{\n    Console.WriteLine("Pass");\n    Console.WriteLine("Well done");\n}\nConsole.WriteLine("Finished");'),
      run("input", "reading a line", P`
name = input()
age = int(input())
print("Hi", name)
print("Next year:", age + 1)`, "Ada\n17"),
      { ul: [ "`input()` reads one line as text, like `Console.ReadLine()`.", "`int(...)` turns text into a whole number, like `int.Parse`." ] },
      page("Rules"),
      { ul: [
        "Every line of a block has the **same** indent. Four spaces is the convention.",
        "Never mix tabs and spaces.",
        "`#` starts a comment that runs to the end of the line. There is no `/* */`.",
        "One statement a line; the end of the line ends it.",
        "Inside `( )`, `[ ]` or `{ }` a statement may carry on over several lines.",
        "An empty block is not allowed: write `pass` where nothing should happen."
      ] },
      run("long", "brackets let a line continue", P`
total = (12.50
         + 3.99
         + 8.00)
print(total)   # a comment

if total > 100:
    pass       # nothing to do yet
else:
    print("Small order")`),
      page("Variations"),
      { h: "Controlling what print adds" },
      run("sep", "sep goes between, end goes after", P`
print("2026", "12", "22", sep="-")
print("Loading", end="...")
print("done")
print()
print("a", "b", "c", sep="\n")`),
      { h: "A prompt" },
      run("prompt", "input can show a prompt first", P`
city = input("City? ")
print("Off to " + city)`, "Leeds"),
      { h: "Reading several numbers from one line" },
      run("two", "split, then convert each", P`
a, b = input().split()
print(int(a) + int(b))`, "19 23"),
      { h: "Reading until there is no more" },
      run("all", "every line of the input", P`
import sys

total = 0
for line in sys.stdin:
    total += int(line)
print("Sum:", total)`, "5\n10\n20"),
      page("Under the hood"),
      { ul: [
        "`python3` first **parses the whole file** and turns it into bytecode, then runs that — a bit like C#'s IL, but made fresh from the source.",
        "So a syntax error anywhere stops everything before the first line runs.",
        "Any other mistake — a wrong name, a wrong type — is found only when that line is **reached**. C# would have refused to compile it."
      ] },
      run("late", "a mistake on a line that never runs goes unseen", P`
ready = True
if ready:
    print("Fine")
else:
    pritn("Oops")`),
      page("Pitfalls"),
      { h: "No colon — SyntaxError" },
      run("pit-colon", "the line that opens a block needs its :", P`
marks = 72
if marks >= 40
    print("Pass")`),
      { h: "No indent — IndentationError" },
      run("pit-indent", "a block must be indented", P`
marks = 72
if marks >= 40:
print("Pass")`),
      { h: "input gives text — TypeError" },
      run("pit-type", "text and a number do not add", P`
age = input()
print(age + 1)`, "17"),
      { h: "A misspelt name — NameError, but only when reached" },
      run("pit-name", "the first line still ran", P`
print("Starting")
pritn("Hello")`),
      { h: "The wrong indent changes the meaning" },
      run("pit-inside", "no error, just a wrong answer", P`
total = 0
for n in [1, 2, 3]:
    total += n
    print("Total:", total)`),
      call("miscon", "Read an error from the bottom", [ "The **last line** names the error and says what went wrong.", "The lines above it show where, with the file and the line number." ]),
      page("Connections"),
      { ul: [ "**Back:** 1.1–1.6 — `Console.WriteLine`, `ReadLine`, `int.Parse`.", "**Next:** PY1.2 looks at the values themselves.", "**Later:** PY3.5 reads longer tracebacks and uses the debugger." ] },
      page("Good practice"),
      { ul: [ "Set your editor to insert four spaces for Tab.", "Name files and variables in `snake_case`: `exam_marks`, not `examMarks`.", "Convert input once, on the line that reads it." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Receipt* and *Countdown*." ] },
      page("Quick reference"),
      { table: { head: ["C#", "Python"], rows: [["`Console.WriteLine(x);`", "`print(x)`"], ["`Console.Write(x);`", "`print(x, end=\"\")`"], ["`Console.ReadLine()`", "`input()`"], ["`int.Parse(s)`", "`int(s)`"], ["`{ … }`", "`:` and an indent"], ["`// note`", "`# note`"], ["`{ }` (empty)", "`pass`"]] } },
      { table: { head: ["Error", "Means", "Page"], rows: [["SyntaxError", "a line Python cannot read", "Pitfalls"], ["IndentationError", "the indent does not fit", "Pitfalls"], ["NameError", "a name with no value", "Pitfalls"], ["TypeError", "text used as a number", "Pitfalls"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
x = 3
if x > 5:
    print("big")
print("end")`, why: "The condition is false, and the last line is outside the block.", concepts: ["py-indent"] },
        { id: "p2", src: P`
print("a", "b", sep="", end="!")
print("c")`, why: "Nothing goes between a and b, and end replaces the new line.", concepts: ["py-input"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so the sum is a number.", src: "n = @@(input())\nprint(n + 1)", stdin: "9", out: "10", answer: "int", concepts: ["py-input"] } ],
      bug: [ { id: "b1", q: "It should print the total once, after the loop.", src: P`
total = 0
for n in [4, 5, 6]:
    total += n
    print(total)`, out: "15", fixedText: "prints 15", why: "The print was indented, so it was part of the loop.", concepts: ["py-indent"] } ]
    },
    flashcards: [
      ["How do you run `main.py`?", "`python3 main.py`"],
      ["What marks a block in Python?", "A line ending in `:`, then an indent."],
      ["Python's `Console.ReadLine()`?", "`input()` — it always returns text."],
      ["What does `end=\"\"` do in `print`?", "Stops the new line at the end."],
      ["What do you write for an empty block?", "`pass`"],
      ["When is a misspelt name found?", "Only when that line runs."]
    ],
    quiz: [
      { q: "Where does a Python file start running?", opts: ["In a method called Main", "At its first line", "In the first function", "In the first class"], ans: 1, why: "The file runs from top to bottom." },
      { q: "`input()` reads `42`. What is its type?", opts: ["int", "float", "str", "It depends on the text"], ans: 2, why: "input always returns text; int() converts it." },
      { q: "A file has a missing colon on line 20. How many lines run?", opts: ["19", "20", "All the others", "None"], ans: 3, why: "The whole file is parsed before anything runs." },
      { q: "What ends an `if` block?", opts: ["A closing brace, as in C#", "The word end", "A line with less indent", "A blank line"], ans: 2, why: "Going back to the old indent ends the block." }
    ]
  });

  /* ================================================================
     PY1.2 Names, numbers and None
     ================================================================ */
  K.lesson("PY1.2", {
    notes: [
      page("The problem it solves"),
      { ul: [ "In C# a **variable** has a type, fixed when you declare it.", "In Python the **value** has the type. A name is only a label you put on a value, and you can move it.", "That is less to write, and it moves some mistakes from the compiler to the run." ] },
      page("Core idea"),
      run("names", "no type, no declaration", P`
score = 72
print(score, type(score))
score = "seventy-two"
print(score, type(score))`),
      { ul: [ "`=` creates the name the first time and moves it after that.", "`type(x)` tells you what a value is.", "Allowed is not the same as wise: keep one name for one kind of thing." ] },
      run("divide", "two divisions", P`
print(7 / 2)     # always a float
print(7 // 2)    # whole part, rounded down
print(7 % 2)     # remainder
print(6 / 2)
print(2 ** 10)   # to the power of`),
      call("miscon", "This one catches C# programmers", [ "In C#, `7 / 2` is `3`. In Python it is `3.5`.", "Use `//` when you want a whole number." ]),
      page("Rules"),
      { ul: [
        "`int` has **no limit**: it grows as large as it needs. There is no `long` and no overflow.",
        "`float` is C#'s `double`, with the same rounding errors.",
        "`bool` is `True` or `False`, with a capital letter.",
        "`None` means \"no value\", like `null`. Test it with `is None`, not `==`.",
        "The logic operators are words: `and`, `or`, `not`.",
        "There is no `++`: write `n += 1`."
      ] },
      run("big", "an int never overflows", P`
print(2 ** 100)
print(9_999_999_999 * 9_999_999_999)`),
      run("none", "None is one special value", P`
winner = None
print(winner is None)
winner = "Ada"
print(winner is not None)`),
      page("Variations"),
      { h: "Converting" },
      run("convert", "the type's name converts", P`
print(int("42") + 1)
print(float("2.5") * 2)
print(str(42) + "!")
print(int(3.99))
print(round(3.99))`),
      { h: "Several names at once" },
      run("swap", "a swap with no temporary", P`
a, b = 1, 2
a, b = b, a
print(a, b)
x = y = 0
print(x, y)`),
      { h: "Quotient and remainder together" },
      run("divmod", "minutes to hours and minutes", P`
hours, minutes = divmod(135, 60)
print(hours, "h", minutes, "min")`),
      { h: "Comparisons can be chained" },
      run("chain", "a range check", P`
mark = 72
print(40 <= mark < 80)
print(mark > 40 and not mark > 80)`),
      { h: "Exact money" },
      run("decimal", "Decimal is C#'s decimal", P`
from decimal import Decimal

print(0.1 + 0.2)
print(Decimal("0.1") + Decimal("0.2"))`),
      page("Under the hood"),
      { ul: [
        "Every value is an object, even `5`. A name holds a **reference** to it.",
        "`b = a` copies the reference, never the value.",
        "For numbers and text you cannot tell, because they never change: `n += 1` makes a new number and moves the name.",
        "It matters from PY1.5 on, where a list **can** change."
      ] },
      run("rebind", "moving one name leaves the other", P`
a = 5
b = a
a += 1
print(a, b)`),
      page("Pitfalls"),
      { h: "++ does not exist — SyntaxError" },
      run("pit-plus", "write n += 1", P`
n = 1
n++
print(n)`),
      { h: "Text that is not a whole number — ValueError" },
      run("pit-int", "int() refuses a decimal point in text", P`
print(int("3.5"))`),
      { h: "Joining text and a number — TypeError" },
      run("pit-join", "+ will not convert for you", P`
age = 17
print("Age: " + age)`),
      { h: "Negative numbers round down, not towards zero" },
      run("pit-neg", "C# would print -3 and -1", P`
print(-7 // 2)
print(-7 % 2)`),
      { h: "Comparing floats" },
      run("pit-float", "use a tolerance", P`
import math

print(0.1 + 0.2 == 0.3)
print(math.isclose(0.1 + 0.2, 0.3))`),
      { h: "round goes to the even neighbour" },
      run("pit-round", "the same rule as C#'s Math.Round", P`
print(round(2.5), round(3.5))`),
      page("Choosing"),
      { table: { head: ["You need", "Use"], rows: [["a count or an index", "`int`"], ["a measurement", "`float`"], ["money", "`Decimal`, or pence in an `int`"], ["\"nothing yet\"", "`None`"], ["a whole-number share", "`//` and `%`"]] } },
      page("Connections"),
      { ul: [ "**Back:** 1.2–1.7 — C#'s types, `int` division and `decimal`.", "**Next:** PY1.3, text.", "**Later:** PY2.11 adds type hints, so a checker can catch these mistakes early." ] },
      page("Good practice"),
      { ul: [ "Do not reuse a name for a different type.", "Write constants in capitals: `MAX_MARKS = 80`. Python will not stop you changing them.", "Never name a variable `list`, `str`, `sum` or `input`: you would lose the built-in." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Change from a note* and *Best so far*." ] },
      page("Quick reference"),
      { table: { head: ["C#", "Python"], rows: [["`int n = 5;`", "`n = 5`"], ["`7 / 2` → 3", "`7 // 2` → 3"], ["`7 / 2.0`", "`7 / 2` → 3.5"], ["`Math.Pow(2, 10)`", "`2 ** 10`"], ["`null`", "`None`"], ["`x == null`", "`x is None`"], ["`&&` `||` `!`", "`and` `or` `not`"], ["`true`", "`True`"], ["`n++;`", "`n += 1`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
print(9 / 3)
print(9 // 2)`, why: "/ always gives a float; // gives the whole part.", concepts: ["py-numbers"] },
        { id: "p2", src: P`
a = 10
b = a
a = 20
print(b)`, why: "Moving a does not move b.", concepts: ["py-names"] },
        { id: "p3", src: P`
x = None
print(x is None, not x)`, why: "None is None, and it counts as false.", concepts: ["py-none"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so it prints whole boxes of 6.", src: "eggs = 20\nprint(eggs @@ 6)", out: "3", answer: "//", concepts: ["py-numbers"] } ],
      bug: [ { id: "b1", q: "It should print the middle position of 9 items: 4.", src: "count = 9\nprint(count / 2)", out: "4", fixedText: "prints 4", why: "/ gives 4.5; // gives the whole number.", concepts: ["py-numbers"] } ]
    },
    flashcards: [
      ["`7 / 2` in Python?", "`3.5` — `/` always gives a float."],
      ["Whole-number division?", "`//`, which rounds **down**."],
      ["How big can an `int` get?", "As big as memory allows; it never overflows."],
      ["How do you test for `None`?", "`x is None`"],
      ["Python's `n++`?", "`n += 1`"],
      ["Swap `a` and `b`?", "`a, b = b, a`"],
      ["`-7 // 2`?", "`-4`: it rounds down."]
    ],
    quiz: [
      { q: "What has a type in Python?", opts: ["The name", "The value", "Both, and they must match", "Neither"], ans: 1, why: "A name can be moved to a value of any type." },
      { q: "What does `10 / 5` print?", opts: ["2", "2.0", "2.5", "An error"], ans: 1, why: "/ gives a float even when it divides exactly." },
      { q: "`2 ** 200` gives…", opts: ["an overflow error", "a negative number", "the exact number", "infinity"], ans: 2, why: "Python's int has no limit." },
      { q: "Which is the usual test for no value?", opts: ["`x == null`", "`x is None`", "`x.IsNone()`", "`None(x)`"], ans: 1, why: "None is a single object, so is asks the right question." }
    ]
  });

  /* ================================================================
     PY1.3 Strings and f-strings
     ================================================================ */
  K.lesson("PY1.3", {
    notes: [
      page("The problem it solves"),
      { ul: [ "Most programs read text, take it apart, and print it neatly.", "Python has short ways to do all three: **slices**, a rich set of **methods**, and **f-strings**.", "An f-string is C#'s `$\"...\"` under another letter." ] },
      page("Core idea"),
      run("fstring", "f before the quote, values in braces", P`
name = "Ada"
marks = 71.456
print(f"{name} scored {marks:.1f}")
print(f"{marks / 80:.0%} of the paper")`),
      run("slice", "text[start:stop]", P`
code = "KUR-2026"
print(code[0], code[-1])
print(code[0:3])
print(code[4:])
print(code[:3])
print(len(code))`),
      { ul: [ "Indexes start at 0, as in C#.", "A **negative** index counts from the end: `-1` is the last character.", "`[a:b]` starts at `a` and stops **before** `b`.", "Leave one out to go from the start, or to the end." ] },
      page("Rules"),
      { ul: [
        "Text goes in `\"double\"` or `'single'` quotes; they mean the same.",
        "There is no `char` type: one character is a string of length 1.",
        "Strings never change. A method returns a **new** string.",
        "A slice never fails: past the end, it just stops. A single index does fail.",
        "`in` tests for a piece of text: `\"cat\" in \"concatenate\"`."
      ] },
      run("same", "methods return new text", P`
word = "  Kurenai  "
word.strip()
print(f"[{word}]")
word = word.strip()
print(f"[{word}]")
print("ren" in word)`),
      page("Variations"),
      { h: "Split and join" },
      run("split", "text to a list and back", P`
line = "Ada,72,91"
parts = line.split(",")
print(parts)
print(" / ".join(parts))
print("  many   spaces  here ".split())`),
      { h: "Find, replace, test" },
      run("methods", "the everyday methods", P`
s = "Exam: Maths"
print(s.lower(), s.upper())
print(s.replace("Maths", "CS"))
print(s.find("Maths"), s.find("Art"))
print(s.startswith("Exam"), s.endswith("s"))
print(s.count("a"))
print("42".isdigit(), "4a".isdigit())`),
      { h: "Lining up columns" },
      run("align", "< left, > right, ^ centre", P`
rows = [("Tea", 2.5), ("Sandwich", 4.25)]
for item, price in rows:
    print(f"{item:<10}{price:>6.2f}")
print(f"{'MENU':^16}")
print(f"{7:03}  {1234567:,}")`),
      { h: "Text over several lines" },
      run("triple", "three quotes", P`
note = """Dear Ada,
See you at 5.
"""
print(note, end="")`),
      { h: "Seeing the name and the value" },
      run("debug", "= after the name", P`
total = 12
rate = 0.2
print(f"{total=} {rate=}")`),
      { h: "Reversing, and every other one" },
      run("step", "a third number is the step", P`
print("kurenai"[::-1])
print("kurenai"[::2])`),
      page("Under the hood"),
      { ul: [ "A string holds Unicode characters, so `len(\"日本\")` is 2.", "Because strings never change, adding to one in a loop builds a new string every time.", "Collect the pieces in a list and `\"\".join(...)` them once — the job of C#'s `StringBuilder`." ] },
      run("build", "collect, then join", P`
parts = []
for n in range(1, 6):
    parts.append(str(n * n))
print(", ".join(parts))
print(len("日本"))`),
      page("Pitfalls"),
      { h: "The closing quote is missing — SyntaxError" },
      run("pit-quote", "Python names the line it started on", P`
print("Hello)`),
      { h: "Changing a character — TypeError" },
      run("pit-change", "strings cannot be changed in place", P`
word = "cat"
word[0] = "b"`),
      { h: "One past the end — IndexError" },
      run("pit-index", "the slice is fine, the index is not", P`
word = "cat"
print(word[1:99])
print(word[3])`),
      { h: "Forgetting the f" },
      run("pit-f", "no error: the braces are printed", P`
name = "Ada"
print("Hi {name}")`),
      { h: "join needs text — TypeError" },
      run("pit-join", "convert each number first", P`
print(", ".join([1, 2, 3]))`),
      page("Connections"),
      { ul: [ "**Back:** 5.1–5.6 — `Substring`, `Split`, interpolation.", "**Next:** PY1.4 tests and loops over text.", "**Later:** slices work the same way on lists (PY1.5)." ] },
      page("Good practice"),
      { ul: [ "Use f-strings, not `+`, to build text from values.", "`strip()` what a person typed before you use it.", "Compare with `.lower()` on both sides when case should not matter." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Username* and *Price list*." ] },
      page("Quick reference"),
      { table: { head: ["C#", "Python"], rows: [["`$\"{x:F2}\"`", "`f\"{x:.2f}\"`"], ["`s.Length`", "`len(s)`"], ["`s.Substring(2, 3)`", "`s[2:5]`"], ["`s[^1]`", "`s[-1]`"], ["`s.Contains(\"a\")`", "`\"a\" in s`"], ["`s.Trim()`", "`s.strip()`"], ["`s.IndexOf(\"a\")`", "`s.find(\"a\")`"], ["`string.Join(\", \", xs)`", "`\", \".join(xs)`"]] } },
      { table: { head: ["Format", "Gives"], rows: [["`:.2f`", "two decimal places"], ["`:,`", "thousands separators"], ["`:.0%`", "a percentage"], ["`:<10` `:>10` `:^10`", "left, right, centre in 10"], ["`:03`", "padded with zeros to 3"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
s = "planet"
print(s[1:4])`, why: "Positions 1, 2 and 3; it stops before 4.", concepts: ["py-str"] },
        { id: "p2", src: P`
n = 3.14159
print(f"{n:.2f}|{5:>4}")`, why: "Two decimal places, then 5 on the right of four spaces.", concepts: ["py-fstring"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap to print the last three characters.", src: "s = \"photo.png\"\nprint(s[@@:])", out: "png", answer: "-3", concepts: ["py-str"] } ],
      bug: [ { id: "b1", q: "It should print HELLO.", src: "s = \"hello\"\ns.upper()\nprint(s)", out: "HELLO", fixedText: "prints HELLO", why: "upper() returns a new string; the old one is unchanged.", concepts: ["py-str"] } ]
    },
    flashcards: [
      ["`\"kurenai\"[-1]`?", "`\"i\"`: −1 is the last character."],
      ["`s[2:5]` holds how many characters?", "Three: 2, 3 and 4."],
      ["Two decimal places in an f-string?", "`f\"{x:.2f}\"`"],
      ["Join a list of strings with commas?", "`\", \".join(parts)`"],
      ["Reverse a string?", "`s[::-1]`"],
      ["Does `s.upper()` change `s`?", "No: it returns a new string."]
    ],
    quiz: [
      { q: "`\"abcdef\"[2:4]` is…", opts: ["`bcd`", "`cd`", "`cde`", "`bc`"], ans: 1, why: "From position 2, stopping before 4." },
      { q: "Which tests whether `s` holds \"cat\"?", opts: ["`s.contains(\"cat\")`", "`s.has(\"cat\")`", "`\"cat\" in s`", "`s in \"cat\"`"], ans: 2, why: "in is an operator: the piece first, then the text." },
      { q: "`\"abc\"[5:]` gives…", opts: ["an IndexError", "an empty string", "None", "`c`"], ans: 1, why: "A slice past the end is empty; only a single index fails." },
      { q: "`f\"{0.256:.0%}\"` prints…", opts: ["0.26", "0.256%", "26%", "25.6%"], ans: 2, why: "% multiplies by 100, here with no decimal places." }
    ]
  });

  /* ================================================================
     PY1.4 Decisions and loops
     ================================================================ */
  K.lesson("PY1.4", {
    notes: [
      page("The problem it solves"),
      { ul: [ "The ideas are the ones you know: choose, and repeat.", "Python writes them with less: no brackets round the condition, and no counter unless you need one.", "Its `for` is C#'s `foreach`. There is no three-part `for`." ] },
      page("Core idea"),
      run("elif", "if, elif, else", P`
mark = int(input())
if mark >= 70:
    print("A")
elif mark >= 50:
    print("C")
else:
    print("Try again")`, "64"),
      run("for", "loop over the things themselves", P`
for name in ["Ada", "Bo", "Cy"]:
    print(name)
for letter in "abc":
    print(letter, end=" ")
print()`),
      run("range", "range counts, and stops before the end", P`
for i in range(3):
    print(i, end=" ")
print()
for i in range(10, 0, -3):
    print(i, end=" ")
print()`),
      { ul: [ "`range(n)` gives 0 to n − 1.", "`range(a, b)` starts at a and stops before b.", "`range(a, b, step)` counts in steps, and a negative step counts down." ] },
      page("Rules"),
      { ul: [
        "`elif` is `else if`.",
        "These count as **false**: `False`, `None`, `0`, `\"\"`, and any empty collection. Everything else is true.",
        "`and` and `or` stop early, as `&&` and `||` do.",
        "`break` and `continue` work as in C#.",
        "`while` is the same; there is no `do … while`.",
        "The loop variable still exists after the loop."
      ] },
      run("truthy", "ask the thing itself", P`
names = []
if not names:
    print("No one yet")
names.append("Ada")
if names:
    print("We have", len(names))`),
      page("Variations"),
      { h: "The position as well" },
      run("enumerate", "enumerate gives both", P`
for i, name in enumerate(["Ada", "Bo"], start=1):
    print(f"{i}. {name}")`),
      { h: "Two lists together" },
      run("zip", "zip pairs them up", P`
names = ["Ada", "Bo", "Cy"]
marks = [72, 48, 91]
for name, mark in zip(names, marks):
    print(name, mark)`),
      { h: "Repeat until it is right" },
      run("while", "while True and break replace do … while", P`
while True:
    text = input()
    if text.isdigit():
        break
    print("Not a number:", text)
print("Got", int(text))`, "abc\n7"),
      { h: "One line to choose a value" },
      run("ternary", "C#'s ? : in words", P`
n = 1
print(f"{n} item" if n == 1 else f"{n} items")`),
      { h: "match: branch on a value" },
      run("match", "like a switch, with no fall-through", P`
command = "go north"
match command.split():
    case ["look"]:
        print("You see a door")
    case ["go", place]:
        print("You walk", place)
    case _:
        print("Pardon?")`),
      { h: "A loop's else" },
      run("forelse", "runs when nothing broke out", P`
n = 29
for d in range(2, n):
    if n % d == 0:
        print("Divides by", d)
        break
else:
    print(n, "is prime")`),
      page("Pitfalls"),
      { h: "= is not a test — SyntaxError" },
      run("pit-assign", "compare with ==", P`
x = 5
if x = 5:
    print("five")`),
      { h: "range stops one short" },
      run("pit-range", "1 to 5 needs range(1, 6)", P`
for i in range(1, 5):
    print(i, end=" ")
print()`),
      { h: "or does not list choices" },
      run("pit-or", "always true, because \"Sun\" is not empty", P`
day = "Mon"
if day == "Sat" or "Sun":
    print("Weekend")
if day in ("Sat", "Sun"):
    print("Really the weekend")`),
      { h: "range needs a whole number — TypeError" },
      run("pit-float", "/ made a float", P`
for i in range(10 / 2):
    print(i)`),
      { h: "0 counts as false" },
      run("pit-zero", "a real answer of 0 is missed", P`
goals = 0
if goals:
    print("Goals:", goals)
else:
    print("No result yet")
if goals is not None:
    print("Goals:", goals)`),
      page("Connections"),
      { ul: [ "**Back:** 2.1–2.8 — `if`, `switch`, `for`, `foreach`, `while`.", "**Next:** PY1.5, the lists you loop over.", "**Later:** PY1.8 turns many loops into one line; PY2.8 shows what `for` really asks for." ] },
      page("Good practice"),
      { ul: [ "Loop over the items, not over `range(len(items))`.", "Use `enumerate` when you need the position too.", "Say `is None` when 0 or an empty string is a real answer." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Numbered list* and *Robot steps*." ] },
      page("Quick reference"),
      { table: { head: ["C#", "Python"], rows: [["`else if`", "`elif`"], ["`for (int i = 0; i < n; i++)`", "`for i in range(n):`"], ["`foreach (var x in xs)`", "`for x in xs:`"], ["`c ? a : b`", "`a if c else b`"], ["`switch`", "`match` / `case`"], ["`default:`", "`case _:`"], ["`xs.Count == 0`", "`not xs`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
for i in range(2, 8, 2):
    print(i, end=",")`, why: "2, 4 and 6: it stops before 8.", concepts: ["py-for"] },
        { id: "p2", src: P`
for i, c in enumerate("hi"):
    print(i, c)`, why: "enumerate starts at 0 unless you say otherwise.", concepts: ["py-for"] },
        { id: "p3", src: P`
name = ""
print("Hello " + name if name else "Who are you?")`, why: "An empty string counts as false.", concepts: ["py-if"] },
        { id: "p4", src: P`
match [3, 4]:
    case [0, y]:
        print("on the axis", y)
    case [x, y]:
        print(x + y)`, why: "The first pattern needs a 0; the second takes both values apart.", concepts: ["py-match"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so it adds 1 to 10.", src: "total = 0\nfor n in range(1, @@):\n    total += n\nprint(total)", out: "55", answer: "11", concepts: ["py-for"] } ],
      bug: [ { id: "b1", q: "It should print No for a Wednesday.", src: "day = \"Wed\"\nif day == \"Sat\" or \"Sun\":\n    print(\"Yes\")\nelse:\n    print(\"No\")", out: "No", fixedText: "prints No", why: "\"Sun\" on its own counts as true; use day in (\"Sat\", \"Sun\").", concepts: ["py-if"] } ]
    },
    flashcards: [
      ["`range(5)` gives…", "0, 1, 2, 3, 4"],
      ["Python's `else if`?", "`elif`"],
      ["Which values count as false?", "`False`, `None`, `0`, `\"\"` and empty collections."],
      ["Loop with the position and the item?", "`for i, x in enumerate(xs):`"],
      ["Loop over two lists in step?", "`for a, b in zip(xs, ys):`"],
      ["`c ? a : b` in Python?", "`a if c else b`"],
      ["When does a loop's `else` run?", "When the loop ended without `break`."]
    ],
    quiz: [
      { q: "Which prints 1 to 3?", opts: ["`range(3)`", "`range(1, 3)`", "`range(1, 4)`", "`range(0, 3)`"], ans: 2, why: "The end is not included." },
      { q: "`if []:` …", opts: ["runs its block", "skips its block", "is an error", "loops for ever"], ans: 1, why: "An empty list counts as false." },
      { q: "`zip([1, 2, 3], [\"a\", \"b\"])` gives how many pairs?", opts: ["2", "3", "5", "6"], ans: 0, why: "zip stops at the shorter one." },
      { q: "What does `case _:` do?", opts: ["Matches an underscore", "Matches anything left", "Matches None", "Skips the case"], ans: 1, why: "It is the default." }
    ]
  });

  /* ================================================================
     PY1.5 Lists and slicing
     ================================================================ */
  K.lesson("PY1.5", {
    notes: [
      page("The problem it solves"),
      { ul: [ "C# gives you arrays, and `List<T>` when you need to grow.", "Python has one everyday sequence for both jobs: the **list**.", "It grows, shrinks, sorts and slices, and it can hold any mix of values." ] },
      page("Core idea"),
      run("make", "square brackets", P`
marks = [72, 48, 91]
print(marks)
print(len(marks), marks[0], marks[-1])
marks.append(64)
marks[1] = 50
print(marks)`),
      { ul: [ "`append` is `Add`, and `len(marks)` is `Count`.", "Printing a list shows its values: no `string.Join` needed." ] },
      run("slice", "slices work as they do on text", P`
a = [10, 20, 30, 40, 50]
print(a[1:3])
print(a[:2], a[-2:])
print(a[::-1])`),
      page("Rules"),
      { ul: [
        "A slice is always a **new** list.",
        "`=` never copies a list; it gives the same list a second name.",
        "`sort()` changes the list and returns `None`. `sorted(xs)` returns a new list.",
        "`x in xs` looks through the list one item at a time.",
        "`+` joins two lists into a new one; `*` repeats."
      ] },
      run("alias", "one list or two", P`
a = [1, 2, 3]
b = a          # the same list
c = a[:]       # a copy
a.append(4)
print(b)
print(c)
print(a is b, a is c)`),
      page("Variations"),
      { h: "Adding and removing" },
      run("edit", "insert, pop, remove, extend", P`
q = ["b", "d"]
q.insert(0, "a")
q.insert(2, "c")
q.extend(["e", "f"])
print(q)
last = q.pop()
first = q.pop(0)
q.remove("c")
print(first, last, q)`),
      { h: "Totals" },
      run("stats", "sum, max, min", P`
marks = [72, 48, 91, 64]
print(sum(marks), max(marks), min(marks))
print(f"Mean {sum(marks) / len(marks):.2f}")`),
      { h: "Sorting" },
      run("sort", "in place, or a new list", P`
names = ["Cy", "ada", "Bo"]
print(sorted(names))
print(sorted(names, key=str.lower))
names.sort(reverse=True)
print(names)`),
      { h: "Finding" },
      run("find", "in, index and count", P`
xs = [5, 3, 5, 9]
print(3 in xs, 7 in xs)
print(xs.index(5), xs.count(5))
if 7 in xs:
    print(xs.index(7))
else:
    print("7 is not there")`),
      { h: "A grid" },
      run("grid", "a list of lists", P`
grid = [[0] * 3 for _ in range(2)]
grid[0][1] = 7
for row in grid:
    print(row)`),
      { h: "Taking a list apart" },
      run("star", "* takes the rest", P`
first, *rest = [1, 2, 3, 4]
print(first, rest)
*start, last = [1, 2, 3, 4]
print(start, last)`),
      page("Under the hood"),
      { ul: [ "A list is an array of references that is copied to a bigger one when full — the way `List<T>` works.", "`append` and `pop()` at the end are quick: O(1).", "`insert(0, x)` and `pop(0)` move every item: O(n). For a queue use `collections.deque` (PY1.10)." ] },
      page("Pitfalls"),
      { h: "A bracket never closed — SyntaxError" },
      run("pit-bracket", "Python points at the one left open", P`
marks = [72, 48, 91
print(marks)`),
      { h: "Past the end — IndexError" },
      run("pit-index", "three items, last index 2", P`
marks = [72, 48, 91]
print(marks[3])`),
      { h: "Keeping what sort returns" },
      run("pit-none", "sort returns None", P`
marks = [3, 1, 2]
marks = marks.sort()
print(marks)`),
      { h: "Removing while looping" },
      run("pit-remove", "it skips the item after each removal", P`
xs = [1, 2, 2, 3]
for x in xs:
    if x == 2:
        xs.remove(x)
print(xs)`),
      { h: "Repeating an inner list" },
      run("pit-grid", "three names for one row", P`
grid = [[0] * 2] * 3
grid[0][0] = 9
print(grid)`),
      { h: "remove on a missing value — ValueError" },
      run("pit-missing", "test with in first", P`
xs = [1, 2]
xs.remove(5)`),
      page("Connections"),
      { ul: [ "**Back:** 4.1 arrays and 4.2 `List<T>`; 4.10, two names for one list.", "**Next:** PY1.6, tuples and sets.", "**Later:** PY1.8 builds lists in one line; PY3.7's NumPy arrays do sums on a whole row at once." ] },
      page("Good practice"),
      { ul: [ "Keep one kind of thing in a list.", "Build a new list rather than removing from the one you are looping over.", "Use `sorted` unless you mean to change the original." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Above the mean* and *Rotate the rota*." ] },
      page("Quick reference"),
      { table: { head: ["C#", "Python"], rows: [["`new List<int> { 1, 2 }`", "`[1, 2]`"], ["`xs.Add(5)`", "`xs.append(5)`"], ["`xs.Count`", "`len(xs)`"], ["`xs.Insert(0, x)`", "`xs.insert(0, x)`"], ["`xs.RemoveAt(i)`", "`xs.pop(i)`"], ["`xs.Contains(x)`", "`x in xs`"], ["`xs.Sort()`", "`xs.sort()`"], ["`xs.ToList()` (a copy)", "`xs[:]` or `list(xs)`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
a = [1, 2]
b = a
b.append(3)
print(a)`, why: "a and b are one list.", concepts: ["py-alias"] },
        { id: "p2", src: P`
xs = [4, 8, 15, 16]
print(xs[1:-1])`, why: "From position 1, stopping before the last.", concepts: ["py-slice"] },
        { id: "p3", src: P`
xs = [3, 1, 2]
ys = sorted(xs)
print(xs[0], ys[0])`, why: "sorted leaves the original alone.", concepts: ["py-list"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so b is a copy.", src: "a = [1, 2]\nb = a@@\nb.append(3)\nprint(a)", out: "[1, 2]", answer: "[:]", concepts: ["py-alias"] } ],
      bug: [ { id: "b1", q: "It should print [1, 2, 3].", src: "xs = [3, 1, 2]\nxs = xs.sort()\nprint(xs)", out: "[1, 2, 3]", fixedText: "prints [1, 2, 3]", why: "sort() changes the list and returns None.", concepts: ["py-list"] } ]
    },
    flashcards: [
      ["Add to the end of a list?", "`xs.append(x)`"],
      ["Copy a list?", "`xs[:]` or `list(xs)`"],
      ["`sort()` or `sorted()`: which returns a new list?", "`sorted()`; `sort()` returns `None`."],
      ["Last two items?", "`xs[-2:]`"],
      ["What does `pop(0)` cost?", "O(n): every item moves up."],
      ["`first, *rest = [1, 2, 3]`?", "`first` is 1; `rest` is `[2, 3]`."]
    ],
    quiz: [
      { q: "`b = a` for a list…", opts: ["copies the items", "copies only the first level", "gives one list two names", "is an error"], ans: 2, why: "Assignment never copies. Both names mean one list." },
      { q: "`[1, 2] + [3]` is…", opts: ["`[1, 2, 3]`", "`[4, 5]`", "`[[1, 2], [3]]`", "an error"], ans: 0, why: "`+` joins two lists into a new one." },
      { q: "Which takes the final item off `xs` and returns it?", opts: ["`xs.remove()`", "`xs.pop()`", "`xs.last()`", "`del xs`"], ans: 1, why: "pop with no index takes the last." },
      { q: "`xs = xs.sort()` leaves `xs` as…", opts: ["the sorted list", "the old list", "an empty list", "None"], ans: 3, why: "sort returns None, and that is what you kept." }
    ]
  });

  /* ---------------- tasks ---------------- */
  K.add({ tasks: {
    "PY1.1-receipt": { lesson: "PY1.1", title: "Receipt", tier: "warm-up", minutes: 8, concepts: ["py-run", "py-input"], requires: [],
      statement: ["Read an item's name, its price in whole pounds and how many were bought, one per line.", "Print the item, then `Total: N`, then `Free delivery` only when the total is 50 or more, and last `Thank you`."],
      starter: "item = input()\n",
      examples: [{ stdin: "Lamp\n20\n3", out: "Lamp\nTotal: 60\nFree delivery\nThank you" }],
      hidden: [{ stdin: "Pen\n2\n4", out: "Pen\nTotal: 8\nThank you" }, { stdin: "Desk\n50\n1", out: "Desk\nTotal: 50\nFree delivery\nThank you" }],
      rules: [], hints: ["int(input()) reads a whole number.", "Only the Free delivery line goes inside the if.", "Thank you goes back at the left edge, so it always prints."],
      answer: P`
item = input()
price = int(input())
count = int(input())
total = price * count
print(item)
print("Total:", total)
if total >= 50:
    print("Free delivery")
print("Thank you")` },
    "PY1.1-clock": { lesson: "PY1.1", title: "Countdown", tier: "core", minutes: 10, concepts: ["py-indent", "py-input"], requires: ["py-run"],
      statement: ["Read a whole number n (at least 1).", "Print n, n − 1, … 1 on **one line**, separated by spaces, then `Lift-off!` on the next line."],
      starter: "n = int(input())\n",
      examples: [{ stdin: "3", out: "3 2 1\nLift-off!" }],
      hidden: [{ stdin: "1", out: "1\nLift-off!" }, { stdin: "6", out: "6 5 4 3 2 1\nLift-off!" }],
      rules: [], hints: ["while n > 0: works as it does in C#.", "print(n, end=\" \") stays on the line.", "After the loop, print() ends the line; then print the last message."],
      answer: P`
n = int(input())
while n > 0:
    print(n, end=" ")
    n -= 1
print()
print("Lift-off!")` },
    "PY1.2-change": { lesson: "PY1.2", title: "Change from a note", tier: "warm-up", minutes: 10, concepts: ["py-numbers", "py-names"], requires: ["py-input"],
      statement: ["Read an amount of change in whole pounds.", "Print how many £10 notes, £5 notes and £1 coins make it, using as few as possible, as `10: a`, `5: b` and `1: c`."],
      starter: "change = int(input())\n",
      examples: [{ stdin: "38", out: "10: 3\n5: 1\n1: 3" }],
      hidden: [{ stdin: "4", out: "10: 0\n5: 0\n1: 4" }, { stdin: "50", out: "10: 5\n5: 0\n1: 0" }],
      rules: [avoid(/[^/]\/[^/]/, "Use // here: / gives a float.")],
      hints: ["change // 10 is how many tens.", "change % 10 is what is left.", "divmod(change, 10) gives both at once."],
      answer: P`
change = int(input())
tens, change = divmod(change, 10)
fives, ones = divmod(change, 5)
print("10:", tens)
print("5:", fives)
print("1:", ones)` },
    "PY1.2-best": { lesson: "PY1.2", title: "Best so far", tier: "core", minutes: 12, concepts: ["py-none", "py-names"], requires: ["py-input", "py-indent"],
      statement: ["Read whole numbers, one per line, until a line that says `end`.", "Print the largest. If there were none, print `None`.", "The numbers may all be negative, so starting from 0 will not do."],
      starter: "best = 0\n",
      examples: [{ stdin: "-5\n-2\n-9\nend", out: "-2" }],
      hidden: [{ stdin: "end", out: "None" }, { stdin: "0\n-1\nend", out: "0" }, { stdin: "4\n8\n8\nend", out: "8" }],
      rules: [uses(/is None|is not None/, "Test for no value yet with is None.")],
      hints: ["Start with best = None.", "The first number has nothing to beat: if best is None or n > best.", "Read the line as text first; convert it only when it is not end."],
      answer: P`
best = None
line = input()
while line != "end":
    n = int(line)
    if best is None or n > best:
        best = n
    line = input()
print(best)` },
    "PY1.3-user": { lesson: "PY1.3", title: "Username", tier: "warm-up", minutes: 10, concepts: ["py-str", "py-fstring"], requires: ["py-input"],
      statement: ["Read a full name (two words, perhaps with extra spaces round them) and a year of birth, one per line.", "Print a username: the first letter of the first name, a dot, the surname, all in lower case, then the last two digits of the year."],
      starter: "name = input()\nyear = input()\n",
      examples: [{ stdin: "Ada Lovelace\n2009", out: "a.lovelace09" }],
      hidden: [{ stdin: "  Bo Li \n1998", out: "b.li98" }, { stdin: "GRACE Hopper\n2010", out: "g.hopper10" }],
      rules: [uses(/\bf["']/, "Build it with an f-string.")],
      hints: ["name.lower().split() gives the two words, and ignores extra spaces.", "first[0] is the first letter; year[-2:] is the last two digits.", "f\"{first[0]}.{last}{year[-2:]}\""],
      answer: P`
name = input()
year = input()
first, last = name.lower().split()
print(f"{first[0]}.{last}{year[-2:]}")` },
    "PY1.3-prices": { lesson: "PY1.3", title: "Price list", tier: "core", minutes: 12, concepts: ["py-fstring", "py-str"], requires: ["py-indent"],
      statement: ["Each line of input is an item and a price, split by a comma. Read to the end of the input.", "Print each as a row: the item on the left of 12 characters, then the price on the right of 8 characters with two decimal places.", "End with a row for `Total`."],
      starter: "import sys\n\nfor line in sys.stdin:\n    print(line)\n",
      examples: [{ stdin: "Tea,2.5\nSandwich,4.25", out: "Tea             2.50\nSandwich        4.25\nTotal           6.75" }],
      hidden: [{ stdin: "Laptop,1299.99", out: "Laptop       1299.99\nTotal        1299.99" }],
      rules: [], hints: ["line.strip().split(\",\") gives the two parts.", "f\"{item:<12}{price:>8.2f}\"", "Convert the price with float, and add it up as you go."],
      answer: P`
import sys

total = 0.0
for line in sys.stdin:
    item, price = line.strip().split(",")
    price = float(price)
    total += price
    print(f"{item:<12}{price:>8.2f}")
print(f"{'Total':<12}{total:>8.2f}")` },
    "PY1.4-table": { lesson: "PY1.4", title: "Numbered list", tier: "warm-up", minutes: 10, concepts: ["py-for"], requires: ["py-fstring", "py-str"],
      statement: ["Read a line of names and a line of marks, each split by spaces, in the same order.", "Print a numbered line for each: `1. Ada 72`. Mark anyone under 40 with `(retake)` at the end."],
      starter: "names = input().split()\nmarks = input().split()\n",
      examples: [{ stdin: "Ada Bo Cy\n72 38 91", out: "1. Ada 72\n2. Bo 38 (retake)\n3. Cy 91" }],
      hidden: [{ stdin: "Di\n40", out: "1. Di 40" }],
      rules: [uses(/zip\s*\(|enumerate\s*\(/, "Loop with zip or enumerate rather than counting positions.")],
      hints: ["zip(names, marks) pairs them.", "for i, (name, mark) in enumerate(zip(names, marks), start=1):", "The marks are text: int(mark) < 40."],
      answer: P`
names = input().split()
marks = input().split()
for i, (name, mark) in enumerate(zip(names, marks), start=1):
    note = " (retake)" if int(mark) < 40 else ""
    print(f"{i}. {name} {mark}{note}")` },
    "PY1.4-robot": { lesson: "PY1.4", title: "Robot steps", tier: "core", minutes: 15, concepts: ["py-match", "py-if", "py-for"], requires: ["py-str"],
      statement: ["A robot starts at 0, 0. Read commands to the end of the input:", { ul: ["`up n`, `down n`, `left n`, `right n` move it n squares;", "`home` sends it back to 0, 0;", "anything else prints `?` and is ignored."] }, "Print where it ends as `x y`. Up adds to y; right adds to x."],
      starter: "import sys\n\nx = y = 0\n",
      examples: [{ stdin: "up 3\nright 2\ndance\ndown 1", out: "?\n2 2" }],
      hidden: [{ stdin: "left 5\nhome\nup 1", out: "0 1" }, { stdin: "up", out: "?\n0 0" }],
      rules: [uses(/^\s*match\b/m, "Use match for the commands.")],
      hints: ["match line.split():", "case [\"up\", n]: takes the number as text; convert it.", "case _: catches everything else, even up with no number."],
      answer: P`
import sys

x = y = 0
for line in sys.stdin:
    match line.split():
        case ["up", n]:
            y += int(n)
        case ["down", n]:
            y -= int(n)
        case ["left", n]:
            x -= int(n)
        case ["right", n]:
            x += int(n)
        case ["home"]:
            x = y = 0
        case _:
            print("?")
print(x, y)` },
    "PY1.5-above": { lesson: "PY1.5", title: "Above the mean", tier: "warm-up", minutes: 10, concepts: ["py-list"], requires: ["py-for", "py-fstring"],
      statement: ["Read whole numbers, one per line, to the end of the input (at least one).", "Print the mean to one decimal place, then the numbers above it, smallest first, as a Python list."],
      starter: "import sys\n\nmarks = []\n",
      examples: [{ stdin: "72\n48\n91\n64", out: "68.8\n[72, 91]" }],
      hidden: [{ stdin: "5", out: "5.0\n[]" }, { stdin: "9\n1\n8\n2", out: "5.0\n[8, 9]" }],
      rules: [], hints: ["Append int(line) for each line.", "The mean is sum(marks) / len(marks).", "Collect the ones above into a second list, then print(sorted(above))."],
      answer: P`
import sys

marks = []
for line in sys.stdin:
    marks.append(int(line))
mean = sum(marks) / len(marks)
above = []
for m in marks:
    if m > mean:
        above.append(m)
print(f"{mean:.1f}")
print(sorted(above))` },
    "PY1.5-rota": { lesson: "PY1.5", title: "Rotate the rota", tier: "core", minutes: 12, concepts: ["py-slice", "py-alias"], requires: ["py-str"],
      statement: ["Read a line of names split by spaces, then a whole number k from 0 to the number of names.", "Print the rota moved on by k (the first k names go to the end), split by spaces. On the next line print the original rota, unchanged."],
      starter: "names = input().split()\nk = int(input())\n",
      examples: [{ stdin: "Ada Bo Cy Di\n1", out: "Bo Cy Di Ada\nAda Bo Cy Di" }],
      hidden: [{ stdin: "Ada Bo\n0", out: "Ada Bo\nAda Bo" }, { stdin: "A B C\n3", out: "A B C\nA B C" }],
      rules: [uses(/\[[^\]\n]*:[^\]\n]*\]/, "Do it with slices.")],
      hints: ["names[k:] is everything from k on.", "names[:k] is the first k.", "Joining two slices with + makes a new list, so the original stays."],
      answer: P`
names = input().split()
k = int(input())
moved = names[k:] + names[:k]
print(" ".join(moved))
print(" ".join(names))` }
  } });

  /* ---------------- retrieval cards ---------------- */
  var NAMES = ["Ada", "Bo", "Cy", "Di", "Eve", "Finn", "Gus", "Hana"];
  function some(r, n, lo, hi) { var o = []; for (var i = 0; i < n; i++) o.push(lo + r(hi - lo + 1)); return o; }
  K.add({ cards: {
    "py11-block": { lesson: "PY1.1", kind: "predict", concepts: ["py-indent", "py-run"], vary: function (r) {
      var a = 1 + r(9), b = 1 + r(9), inside = r(2);
      return { prompt: "What does this print?", src: "n = " + a + "\nif n > " + b + ":\n    print(\"over\")\n" + (inside ? "    " : "") + "print(\"checked\")\nprint(\"done\")", why: "Only the indented lines belong to the if." }; } },
    "py11-read": { lesson: "PY1.1", kind: "write", concepts: ["py-input"], vary: function (r) {
      var w = pick(r, [["width and height", "Area", "*"], ["two scores", "Sum", "+"], ["a start and an end", "Gap", "-"]]), a = 10 + r(20), b = 1 + r(9);
      function f(x, y) { return w[1] + ": " + (w[2] === "*" ? x * y : w[2] === "+" ? x + y : x - y); }
      return { prompt: "Read " + w[0] + " (whole numbers, one per line) and print `" + w[1] + ": ` and the first " + w[2] + " the second.", starter: "",
        cases: [{ stdin: a + "\n" + b, out: f(a, b) }, { stdin: "7\n3", out: f(7, 3) }], answer: "a = int(input())\nb = int(input())\nprint(\"" + w[1] + ":\", a " + w[2] + " b)" }; } },
    "py12-divide": { lesson: "PY1.2", kind: "predict", concepts: ["py-numbers"], vary: function (r) {
      var b = 2 + r(5), a = b * (2 + r(6)) + r(b);
      return { prompt: "What does this print?", src: "print(" + a + " // " + b + ")\nprint(" + a + " % " + b + ")\nprint(" + (b * 3) + " / " + b + ")", why: "// is the whole part, % the remainder, and / always gives a float." }; } },
    "py12-rebind": { lesson: "PY1.2", kind: "predict", concepts: ["py-names", "py-none"], vary: function (r) {
      var a = 1 + r(20), d = 1 + r(5);
      return { prompt: "What does this print?", src: "a = " + a + "\nb = a\na += " + d + "\nc = None\nprint(a, b, c is None)", why: "a moved to a new number; b still names the old one." }; } },
    "py13-slice": { lesson: "PY1.3", kind: "predict", concepts: ["py-str"], vary: function (r) {
      var w = pick(r, ["kurenai", "planner", "python", "calendar", "sketchbook"]), a = 1 + r(3), b = a + 1 + r(3);
      return { prompt: "What does this print?", src: "s = \"" + w + "\"\nprint(s[" + a + ":" + b + "])\nprint(s[-1] + s[0])\nprint(s[:2].upper())", why: "A slice stops before its second number; −1 is the last." }; } },
    "py13-format": { lesson: "PY1.3", kind: "write", concepts: ["py-fstring"], vary: function (r) {
      var p = 1 + r(3), n = pick(r, NAMES), v = (100 + r(900)) / 7;
      function f(a, x) { return a + ": " + x.toFixed(p); }
      var x1 = Math.round(v * 1000 + 0.3) / 1000 + 0.0001, x2 = 2.25101;
      return { prompt: "Read a name and a decimal number, one per line. Print `name: number` with " + p + " decimal place" + (p > 1 ? "s" : "") + ".", starter: "name = input()\n",
        cases: [{ stdin: n + "\n" + x1.toFixed(4), out: f(n, +x1.toFixed(4)) }, { stdin: "Zed\n" + x2, out: f("Zed", x2) }], answer: "name = input()\nx = float(input())\nprint(f\"{name}: {x:." + p + "f}\")" }; } },
    "py14-range": { lesson: "PY1.4", kind: "predict", concepts: ["py-for"], vary: function (r) {
      var a = r(4), s = 1 + r(3), b = a + s * (2 + r(3)) + r(2);
      return { prompt: "What does this print?", src: "for i in range(" + a + ", " + b + ", " + s + "):\n    print(i, end=\" \")\nprint()", why: "range starts at the first number and stops before the second." }; } },
    "py14-truth": { lesson: "PY1.4", kind: "predict", concepts: ["py-if"], vary: function (r) {
      var v = pick(r, ["[]", "[0]", "\"\"", "\" \"", "0", "-1", "None", "\"0\""]);
      return { prompt: "What does this print?", src: "x = " + v + "\nif x:\n    print(\"yes\")\nelse:\n    print(\"no\")", why: "False, None, 0 and anything empty count as false; the rest is true." }; } },
    "py14-match": { lesson: "PY1.4", kind: "write", concepts: ["py-match"], vary: function (r) {
      var w = pick(r, [["add", "+"], ["take", "-"], ["times", "*"]]), a = 5 + r(20), b = 1 + r(5);
      function f(x, y) { return String(w[1] === "+" ? x + y : w[1] === "-" ? x - y : x * y); }
      return { prompt: "Read one line. For `" + w[0] + " a b` print a " + w[1] + " b; for `quit` print `Bye`; for anything else print `?`. Use match.", starter: "words = input().split()\n",
        cases: [{ stdin: w[0] + " " + a + " " + b, out: f(a, b) }, { stdin: "quit", out: "Bye" }, { stdin: w[0] + " 3", out: "?" }], rules: [uses(/^\s*match\b/m, "Use match.")],
        answer: "words = input().split()\nmatch words:\n    case [\"" + w[0] + "\", a, b]:\n        print(int(a) " + w[1] + " int(b))\n    case [\"quit\"]:\n        print(\"Bye\")\n    case _:\n        print(\"?\")" }; } },
    "py15-alias": { lesson: "PY1.5", kind: "predict", concepts: ["py-alias"], vary: function (r) {
      var xs = some(r, 3, 1, 9), copy = pick(r, ["a", "a[:]", "list(a)"]), n = 10 + r(9);
      return { prompt: "What does this print?", src: "a = [" + xs.join(", ") + "]\nb = " + copy + "\nb.append(" + n + ")\nprint(a)\nprint(len(b))", why: copy === "a" ? "b = a gives the same list a second name." : "b is a copy, so a does not change." }; } },
    "py15-slice": { lesson: "PY1.5", kind: "predict", concepts: ["py-slice"], vary: function (r) {
      var xs = some(r, 6, 1, 50), k = 1 + r(3);
      return { prompt: "What does this print?", src: "xs = [" + xs.join(", ") + "]\nprint(xs[" + k + ":" + (k + 2) + "])\nprint(xs[-" + k + ":])", why: "A slice stops before its end; a negative start counts from the back." }; } },
    "py15-top": { lesson: "PY1.5", kind: "write", concepts: ["py-list", "py-slice"], vary: function (r) {
      var k = 2 + r(2), xs = some(r, 6, 1, 60);
      function f(a) { return "[" + a.slice().sort(function (x, y) { return y - x; }).slice(0, k).join(", ") + "]"; }
      return { prompt: "Read a line of whole numbers split by spaces. Print the " + k + " largest, biggest first, as a Python list.", starter: "",
        cases: [{ stdin: xs.join(" "), out: f(xs) }, { stdin: "4 9 1 9 2", out: f([4, 9, 1, 9, 2]) }],
        answer: "xs = []\nfor w in input().split():\n    xs.append(int(w))\nxs.sort(reverse=True)\nprint(xs[:" + k + "])" }; } }
  } });
})();

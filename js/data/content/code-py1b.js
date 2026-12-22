/* Kurenai OS — data/content/code-py1b.js
   Code · the Python path, part PY1 "Python from C#", lessons 6–10
   (docs/code-plan.md §3.6, docs/python-plan.md).

   The same contract as code-py1a.js: the layers in order, {run} listings, a
   Pitfalls page with a syntax error, practice, flashcards, a quiz, tasks and
   retrieval cards, each idea beside its C# twin from units 1–6. */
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
  function some(r, n, lo, hi) { var o = []; for (var i = 0; i < n; i++) o.push(lo + r(hi - lo + 1)); return o; }
  function sortedSet(a) { return a.filter(function (v, i) { return a.indexOf(v) === i; }).sort(function (x, y) { return x - y; }); }
  function list(a) { return "[" + a.join(", ") + "]"; }

  /* ================================================================
     PY1.6 Tuples, unpacking and sets
     ================================================================ */
  K.add({ concepts: {
    "py-tuple": { name: "Tuples", lesson: "PY1.6", about: "a fixed group of values" },
    "py-unpack": { name: "Unpacking", lesson: "PY1.6", about: "one line, several names" },
    "py-set": { name: "Sets", lesson: "PY1.6", about: "no repeats, fast in" }
  } });

  K.lesson("PY1.6", {
    notes: [
      page("The problem it solves"),
      { ul: [ "Some values belong together: a point, a name with its mark. You do not want a class for each pair.", "Other times you only care **whether** something is there, not where or how often.", "A **tuple** is a fixed group. A **set** holds each value once and finds it at once." ] },
      page("Core idea"),
      run("tuple", "a tuple is a fixed group", P`
point = (3, 4)
print(point, len(point), point[0])
x, y = point
print(x * x + y * y)`),
      { ul: [ "Round brackets and commas make a tuple.", "You read it like a list, but you cannot change it.", "`x, y = point` is **unpacking**: each name takes one value." ] },
      cs("the same in C#", 'var point = (3, 4);\nvar (x, y) = point;\nConsole.WriteLine(x * x + y * y);'),
      run("set", "a set keeps one of each", P`
seen = {"maths", "art", "maths"}
print(sorted(seen), len(seen))
print("art" in seen, "it" in seen)`),
      { ul: [ "Curly brackets make a set: C#'s `HashSet<T>`.", "A repeat is simply not stored.", "A set has **no order**, so print it with `sorted(...)`." ] },
      page("Rules"),
      { ul: [
        "The **comma** makes the tuple: `1, 2` is a tuple without brackets.",
        "One item needs a trailing comma: `(5,)`. `(5)` is just the number 5.",
        "Unpacking needs the same number of names as values, unless one name has a `*`.",
        "An empty set is `set()`. `{}` is an empty **dictionary** (PY1.7).",
        "Set members and dictionary keys must be unchangeable: a tuple is fine, a list is not."
      ] },
      run("one", "the comma is what counts", P`
a = (5)
b = (5,)
c = 1, 2
print(a, type(a))
print(b, type(b))
print(c, len(c))`),
      run("empty", "two kinds of empty braces", P`
nothing = {}
tags = set()
print(type(nothing))
print(type(tags), len(tags))`),
      page("Variations"),
      { h: "Returning several values" },
      run("return", "return a, b gives a tuple", P`
def lowest_highest(xs):
    return min(xs), max(xs)

result = lowest_highest([72, 48, 91])
print(result)
low, high = result
print(high - low)`),
      { ul: [ "`def` starts a method (PY1.9 covers it). `return a, b` hands back one tuple.", "C# writes `(int, int) LowestHighest(…)` or uses `out`. Python just returns the pair." ] },
      { h: "A star takes the rest" },
      run("star", "* collects a list, wherever it sits", P`
first, *middle, last = (1, 2, 3, 4, 5)
print(first, middle, last)
name, *marks = "Ada 72 81".split()
print(name, marks)`),
      { h: "Swapping" },
      run("swap", "the right side is built first", P`
a, b, c = "x", "y", "z"
a, b, c = c, a, b
print(a, b, c)`),
      { h: "Tuples as keys and in order" },
      run("keys", "a pair can be a key, and pairs sort by parts", P`
board = {(0, 0): "X", (1, 1): "O"}
print(board[(1, 1)])
rows = [(72, "Cy"), (91, "Ada"), (72, "Bo")]
print(sorted(rows))`),
      { ul: [ "Tuples compare the first items, then the second if the first are equal." ] },
      { h: "Adding and removing" },
      run("change", "add, discard, remove", P`
tags = {"new", "home"}
tags.add("work")
tags.add("home")
tags.discard("new")
tags.discard("missing")   # no error
tags.remove("work")       # an error if it were missing
print(sorted(tags))`),
      { h: "Overlap" },
      run("overlap", "union, intersection, difference", P`
maths = {"Ada", "Bo", "Cy"}
art = {"Cy", "Di"}
print(sorted(maths | art))   # either
print(sorted(maths & art))   # both
print(sorted(maths - art))   # maths only
print(sorted(maths ^ art))   # exactly one`),
      { h: "Removing duplicates" },
      run("unique", "set loses the order; dict.fromkeys keeps it", P`
visits = ["b", "a", "b", "c", "a"]
print(sorted(set(visits)))
print(list(dict.fromkeys(visits)))`),
      page("Under the hood"),
      { ul: [
        "A set finds a value by its **hash**, like `HashSet<T>`: `in` takes about the same time for ten items or a million.",
        "A list checks one item at a time.",
        "A hash must not change while the value is stored, which is why a list cannot go in a set.",
        "A tuple cannot be changed, but a list **inside** a tuple still can."
      ] },
      page("Pitfalls"),
      { h: "Two starred names — SyntaxError" },
      run("pit-stars", "Python cannot know where one ends", P`
*head, *tail = [1, 2, 3]
print(head)`),
      { h: "Changing a tuple — TypeError" },
      run("pit-change", "make a new one instead", P`
point = (3, 4)
point[0] = 5`),
      { h: "Too many values — ValueError" },
      run("pit-count", "three values, two names", P`
a, b = (1, 2, 3)`),
      { h: "A one-item tuple without its comma — TypeError" },
      run("pit-comma", "this is only a number", P`
ids = (7)
for i in ids:
    print(i)`),
      { h: "{} is not a set — AttributeError" },
      run("pit-empty", "a dictionary has no add", P`
seen = {}
seen.add("a")`),
      { h: "A list in a set — TypeError" },
      run("pit-hash", "use a tuple", P`
points = set()
points.add((1, 2))
points.add([3, 4])`),
      call("miscon", "A set is not a list", [ "`s[0]` is a TypeError: there is no first item.", "Use `sorted(s)` when you need an order." ]),
      page("Choosing"),
      { table: { head: ["You need", "Use"], rows: [["a sequence that changes", "list"], ["a fixed group, or a key", "tuple"], ["each value once, quick `in`", "set"]] } },
      page("Connections"),
      { ul: [ "**Back:** 4.4 `HashSet`, 4.7 tuples, 3.5 `out`; PY1.5 lists.", "**Next:** PY1.7 dictionaries, which find a value by its key.", "**Later:** PY1.8 builds sets in one line." ] },
      page("Good practice"),
      { ul: [ "Unpack into names rather than reading `pair[0]` and `pair[1]`.", "Use `_` for a value you will not use: `name, _ = pair`.", "Test `in` against a set when you ask many times.", "Print `sorted(a_set)`, so the output is the same every run." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Best and worst* and *Two clubs*." ] },
      page("Quick reference"),
      { table: { head: ["C#", "Python"], rows: [["`(1, \"a\")`", "`(1, \"a\")`"], ["`var (x, y) = p;`", "`x, y = p`"], ["`new HashSet<int>()`", "`set()`"], ["`s.Add(x)`", "`s.add(x)`"], ["`s.Remove(x)`", "`s.discard(x)`"], ["`s.Contains(x)`", "`x in s`"], ["`a.UnionWith(b)`", "`a |= b`, or `a | b` for a new set"], ["`a.IntersectWith(b)`", "`a &= b`, or `a & b` for a new set"], ["`a.ExceptWith(b)`", "`a -= b`, or `a - b` for a new set"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
a, *b = [5, 6, 7]
print(a, b)`, why: "a takes the first; the starred name takes the rest as a list.", concepts: ["py-unpack"] },
        { id: "p2", src: P`
s = {1, 2}
s.add(2)
s.add(3)
print(len(s))`, why: "Adding 2 again changes nothing.", concepts: ["py-set"] },
        { id: "p3", src: P`
t = (4,)
print(len(t), len("four"))`, why: "The comma makes a tuple of one item.", concepts: ["py-tuple"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap to make an empty set.", src: "s = @@\ns.add(1)\nprint(s)", out: "{1}", answer: "set()", concepts: ["py-set"] } ],
      bug: [ { id: "b1", q: "It should print 2 1: the two values swapped.", src: "a, b = 1, 2\na = b\nb = a\nprint(a, b)", out: "2 1", fixedText: "prints 2 1", why: "a was overwritten before b could read it. a, b = b, a swaps.", concepts: ["py-unpack"] } ]
    },
    flashcards: [
      ["A tuple of one item?", "`(x,)` — the comma makes it."],
      ["An empty set?", "`set()`; `{}` is a dictionary."],
      ["`a, *b = [1, 2, 3]`?", "`a` is 1; `b` is `[2, 3]`."],
      ["Values in both sets?", "`a & b`"],
      ["Remove duplicates and keep the order?", "`list(dict.fromkeys(xs))`"],
      ["`discard` or `remove` for a value that may be missing?", "`discard`; `remove` raises KeyError."],
      ["Why can a tuple be a key but not a list?", "A tuple cannot change, so its hash stays the same."]
    ],
    quiz: [
      { q: "Which is a tuple?", opts: ["`(3)`", "`[3]`", "`3,`", "`{3}`"], ans: 2, why: "The comma makes the tuple." },
      { q: "`{1, 2} - {2, 3}` is…", opts: ["`{1}`", "`{3}`", "`{1, 3}`", "`{2}`"], ans: 0, why: "Difference keeps what only the left has." },
      { q: "`x, y = 1, 2, 3` gives…", opts: ["x = 1, y = 2", "x = 1, y = (2, 3)", "a TypeError", "a ValueError"], ans: 3, why: "There are more values than names." },
      { q: "Why is `in` quick on a set?", opts: ["It keeps the items sorted and halves the search", "It looks the value up by its hash", "It only checks the first few", "It remembers past answers"], ans: 1, why: "A set is a hash table, like HashSet." }
    ]
  });

  K.add({ tasks: {
    "PY1.6-ends": { lesson: "PY1.6", title: "Best and worst", tier: "warm-up", minutes: 10, concepts: ["py-tuple", "py-unpack"], requires: ["py-list"],
      statement: ["Each line of input is a name and a mark, split by a space. Read to the end of the input. No two marks are the same.", "Print `Best: name mark`, then `Worst: name mark`."],
      starter: "import sys\n\nrows = []\nfor line in sys.stdin:\n    name, mark = line.split()\n",
      examples: [{ stdin: "Ada 72\nBo 48\nCy 91", out: "Best: Cy 91\nWorst: Bo 48" }],
      hidden: [{ stdin: "Di 100\nEve 9", out: "Best: Di 100\nWorst: Eve 9" }, { stdin: "Gus 50", out: "Best: Gus 50\nWorst: Gus 50" }],
      rules: [], hints: ["Append a tuple (mark, name), with the mark as an int.", "Tuples compare the first item first, so max(rows) is the best mark.", "mark, name = max(rows) takes it apart."],
      answer: P`
import sys

rows = []
for line in sys.stdin:
    name, mark = line.split()
    rows.append((int(mark), name))
mark, name = max(rows)
print("Best:", name, mark)
mark, name = min(rows)
print("Worst:", name, mark)` },
    "PY1.6-clubs": { lesson: "PY1.6", title: "Two clubs", tier: "core", minutes: 12, concepts: ["py-set"], requires: ["py-str", "py-for"],
      statement: ["Line 1 names the chess club, line 2 the drama club, split by spaces. A name may be written twice on a line.", "Print three lines: `Both:` then `Chess only:` then `Drama only:`, each followed by its names in alphabetical order. Print `-` where there are none."],
      starter: "chess = input().split()\ndrama = input().split()\n",
      examples: [{ stdin: "Ada Bo Cy\nCy Di", out: "Both: Cy\nChess only: Ada Bo\nDrama only: Di" }],
      hidden: [{ stdin: "Bo Ada Bo\nEve", out: "Both: -\nChess only: Ada Bo\nDrama only: Eve" }, { stdin: "Gus Finn\nFinn Gus Gus", out: "Both: Finn Gus\nChess only: -\nDrama only: -" }],
      rules: [uses(/set\s*\(|\{/, "Use sets for the two clubs.")],
      hints: ["set(input().split()) removes the repeats.", "&, - and the order of the two sides give the three groups.", "\" \".join(sorted(group)) or \"-\" gives a dash when the text is empty."],
      answer: P`
chess = set(input().split())
drama = set(input().split())
for label, group in (("Both:", chess & drama), ("Chess only:", chess - drama), ("Drama only:", drama - chess)):
    print(label, " ".join(sorted(group)) or "-")` }
  } });

  K.add({ cards: {
    "py16-unpack": { lesson: "PY1.6", kind: "predict", concepts: ["py-unpack", "py-tuple"], vary: function (r) {
      var xs = some(r, 4, 1, 30), form = pick(r, ["a, *b", "*a, b"]);
      return { prompt: "What does this print?", src: "t = (" + xs.join(", ") + ")\n" + form + " = t\nprint(a)\nprint(b)", why: "The starred name takes what is left over, as a list." }; } },
    "py16-overlap": { lesson: "PY1.6", kind: "predict", concepts: ["py-set"], vary: function (r) {
      var a = some(r, 4, 1, 9), b = some(r, 4, 1, 9), op = pick(r, ["|", "&", "-", "^"]);
      return { prompt: "What does this print?", src: "a = {" + a.join(", ") + "}\nb = {" + b.join(", ") + "}\nprint(sorted(a " + op + " b))\nprint(len(a))", why: "| is either, & both, - the left only, ^ exactly one; a set keeps each value once." }; } },
    "py16-unique": { lesson: "PY1.6", kind: "write", concepts: ["py-set"], vary: function (r) {
      var xs = some(r, 8, 1, 6), keep = r(2);
      function f(a) { var o = a.filter(function (v, i) { return a.indexOf(v) === i; }); return (keep ? o : sortedSet(a)).join(" "); }
      return { prompt: "Read a line of whole numbers split by spaces. Print each value once, " + (keep ? "in the order it first appears." : "smallest first.") + " Split them with spaces.", starter: "xs = [int(w) for w in input().split()]\n",
        cases: [{ stdin: xs.join(" "), out: f(xs) }, { stdin: "10 2 10 9 2", out: f([10, 2, 10, 9, 2]) }],
        answer: "xs = [int(w) for w in input().split()]\nprint(*" + (keep ? "dict.fromkeys(xs)" : "sorted(set(xs))") + ")" }; } }
  } });

  /* ================================================================
     PY1.7 Dictionaries
     ================================================================ */
  K.add({ concepts: {
    "py-dict": { name: "Dictionaries", lesson: "PY1.7", about: "key to value" },
    "py-dict-get": { name: "Missing keys", lesson: "PY1.7", about: "in, get, KeyError" },
    "py-count-group": { name: "Counting and grouping", lesson: "PY1.7", about: "get and setdefault" }
  } });

  K.lesson("PY1.7", {
    notes: [
      page("The problem it solves"),
      { ul: [ "A list finds things by **position**. Often you have a name, not a position: the mark for Ada, the price of tea.", "A **dictionary** goes straight from a key to its value.", "It is C#'s `Dictionary<K,V>`, with less to write." ] },
      page("Core idea"),
      run("make", "key: value, in curly brackets", P`
marks = {"Ada": 72, "Bo": 48}
print(marks["Ada"])
marks["Cy"] = 91      # add
marks["Bo"] = 55      # change
print(marks)
print(len(marks))`),
      { ul: [ "`d[key]` reads a value.", "`d[key] = value` adds the key, or changes it if it is there.", "No `Add` method and no types to declare." ] },
      cs("the same in C#", 'var marks = new Dictionary<string, int> { ["Ada"] = 72, ["Bo"] = 48 };\nmarks["Cy"] = 91;\nConsole.WriteLine(marks["Ada"]);'),
      run("missing", "test first, or give a default", P`
marks = {"Ada": 72}
print("Ada" in marks, "Di" in marks)
print(marks.get("Di"))
print(marks.get("Di", 0))`),
      { ul: [ "`in` looks at the **keys**, like `ContainsKey`.", "`get` returns `None`, or your default, when the key is missing.", "Neither one adds the key." ] },
      cs("C#'s TryGetValue does the job of get", 'if (marks.TryGetValue("Di", out int m)) Console.WriteLine(m);\nelse Console.WriteLine(0);'),
      page("Rules"),
      { ul: [
        "`d[key]` on a missing key raises `KeyError`.",
        "A key appears **once**. Writing it again replaces the value.",
        "Keys must be unchangeable: text, numbers and tuples are fine, lists are not.",
        "A dictionary keeps the order in which keys were first added.",
        "`{}` is an empty dictionary.",
        "Keys are case-sensitive: `\"Ada\"` and `\"ada\"` differ."
      ] },
      run("order", "insertion order is kept", P`
d = {}
d["b"] = 2
d["a"] = 1
d["b"] = 3        # keeps its place
print(d)
print(list(d))`),
      page("Variations"),
      { h: "Walking a dictionary" },
      run("walk", "keys, values and items", P`
prices = {"tea": 2, "cake": 4}
for item in prices:                 # keys
    print(item, end=" ")
print()
for item, price in prices.items():
    print(f"{item}: {price}")
print(sum(prices.values()))`),
      { h: "Counting" },
      run("count", "get with 0, then add one", P`
votes = "red blue red green red blue".split()
count = {}
for v in votes:
    count[v] = count.get(v, 0) + 1
print(count)
print(max(count, key=count.get))`),
      { ul: [ "`max(count, key=count.get)` picks the key with the largest value (more in PY1.8)." ] },
      { h: "Grouping" },
      run("group", "setdefault makes the list the first time", P`
pupils = [("10A", "Ada"), ("10B", "Bo"), ("10A", "Cy")]
forms = {}
for form, name in pupils:
    forms.setdefault(form, []).append(name)
print(forms)`),
      { h: "Dictionaries inside dictionaries" },
      run("nested", "one key at a time", P`
school = {"Ada": {"maths": 72, "art": 65}, "Bo": {"maths": 48}}
print(school["Ada"]["art"])
school["Bo"]["art"] = 80
print(school["Bo"])
print(school.get("Cy", {}).get("maths", "none"))`),
      { h: "Removing and merging" },
      run("remove", "del, pop, and |", P`
stock = {"pen": 3, "pad": 0, "ink": 5}
del stock["pad"]
left = stock.pop("ink")
print(stock, left)
print(stock.pop("glue", 0))
more = stock | {"pen": 9, "tape": 1}
print(more)
print(stock)`),
      { ul: [ "`|` makes a new dictionary; the right-hand value wins.", "`pop` with a default does not fail on a missing key." ] },
      page("Under the hood"),
      { ul: [
        "A dictionary is a hash table, like `Dictionary<K,V>`: reading and writing by key take about the same time however large it is.",
        "Python also remembers the insertion order. C# does not promise any order.",
        "`.items()`, `.keys()` and `.values()` are **views**: they show later changes, so take `list(...)` to keep a copy."
      ] },
      page("Pitfalls"),
      { h: "A missing comma — SyntaxError" },
      run("pit-comma", "pairs are split by commas", P`
prices = {"tea": 2 "cake": 4}
print(prices)`),
      { h: "A missing key — KeyError" },
      run("pit-key", "use get or in", P`
prices = {"tea": 2}
print(prices["Tea"])`),
      { h: "Changing size while looping — RuntimeError" },
      run("pit-size", "loop over a copy of the keys", P`
stock = {"pen": 0, "ink": 5}
for item in stock:
    if stock[item] == 0:
        del stock[item]`),
      { h: "A list as a key — TypeError" },
      run("pit-list", "use a tuple", P`
seats = {}
seats[[1, 2]] = "Ada"`),
      { h: "Unpacking a dictionary gives keys — TypeError" },
      run("pit-pairs", "ask for items()", P`
ages = {1: 30, 2: 40}
for key, value in ages:
    print(key, value)`),
      call("miscon", "in looks at keys, not values", [ "`72 in marks` is `False` even if Ada's mark is 72.", "Use `72 in marks.values()`." ]),
      page("Choosing"),
      { table: { head: ["You need", "Use"], rows: [["look up by name", "dict"], ["items in order, found by position", "list"], ["only whether it is there", "set"]] } },
      page("Connections"),
      { ul: [ "**Back:** 4.3 `Dictionary`, PY1.5 lists, PY1.6 sets and tuple keys.", "**Next:** PY1.8 builds dictionaries in one line.", "**Later:** PY1.10's `Counter` and `defaultdict` do counting and grouping for you." ] },
      page("Good practice"),
      { ul: [ "Use `get` or `in` when a key may be missing; let `KeyError` show when it must be there.", "Loop with `.items()` when you need both.", "Name it after what it holds: `price_of`, `marks_by_name`." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Stock check* and *Word tally*." ] },
      page("Quick reference"),
      { table: { head: ["C#", "Python"], rows: [["`new Dictionary<string,int>()`", "`{}`"], ["`d[k] = v;`", "`d[k] = v`"], ["`d.ContainsKey(k)`", "`k in d`"], ["`d.TryGetValue(k, out v)`", "`v = d.get(k)`"], ["`d.GetValueOrDefault(k, 0)`", "`d.get(k, 0)`"], ["`d.Remove(k)`", "`d.pop(k, None)`"], ["`foreach (var p in d)`", "`for k, v in d.items():`"], ["`d.Count`", "`len(d)`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
d = {"a": 1}
d["a"] = 2
d["b"] = 3
print(len(d), d["a"])`, why: "The second write to a replaces the first.", concepts: ["py-dict"] },
        { id: "p2", src: P`
d = {"x": 5}
print(d.get("y", -1), "y" in d)`, why: "get gives the default and adds nothing.", concepts: ["py-dict-get"] },
        { id: "p3", src: P`
g = {}
for w in "aa b ac".split():
    g.setdefault(w[0], []).append(w)
print(g)`, why: "Words are grouped under their first letter.", concepts: ["py-count-group"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so each letter is counted.", src: "c = {}\nfor ch in \"aba\":\n    c[ch] = c.@@ + 1\nprint(c)", out: "{'a': 2, 'b': 1}", answer: "get(ch, 0)", concepts: ["py-count-group"] } ],
      bug: [ { id: "b1", q: "It should print each name with its age.", src: "ages = {\"Ada\": 17, \"Bo\": 16}\nfor name, age in ages.keys():\n    print(name, age)", out: "Ada 17\nBo 16", fixedText: "prints Ada 17 then Bo 16", why: "keys() gives names only; items() gives pairs.", concepts: ["py-dict"] } ]
    },
    flashcards: [
      ["Read a key that may be missing?", "`d.get(k)`, or `d.get(k, default)`."],
      ["Does `x in d` test keys or values?", "Keys."],
      ["Walk keys and values together?", "`for k, v in d.items():`"],
      ["Count an item in one line?", "`c[x] = c.get(x, 0) + 1`"],
      ["Add to a list that may not exist yet?", "`d.setdefault(k, []).append(x)`"],
      ["What does `a | b` do for dictionaries?", "Makes a new one; b's values win."]
    ],
    quiz: [
      { q: "`d[\"k\"]` when `k` is missing…", opts: ["returns None", "raises KeyError", "adds k with None", "returns 0"], ans: 1, why: "Square brackets insist the key is there." },
      { q: "Which can be a dictionary key?", opts: ["`[1, 2]`", "`{1, 2}`", "`{1: 2}`", "`(1, 2)`"], ans: 3, why: "A key must not be changeable." },
      { q: "In what order does a dictionary print?", opts: ["In the order the keys were first added", "In alphabetical order of the keys, like a phone book", "In no fixed order, as in C#", "In order of the values"], ans: 0, why: "Python keeps insertion order." },
      { q: "`d.setdefault(\"a\", [])` when `a` exists…", opts: ["empties it", "returns a new empty list", "returns the old value", "raises an error"], ans: 2, why: "It only sets the default when the key is missing." }
    ]
  });

  K.add({ tasks: {
    "PY1.7-stock": { lesson: "PY1.7", title: "Stock check", tier: "warm-up", minutes: 10, concepts: ["py-dict", "py-dict-get"], requires: ["py-str", "py-for"],
      statement: ["The first line holds the stock as `item:count` pairs, split by spaces. Each later line asks about one item.", "For each question print `item count`, or `item not stocked`. An item with a count of 0 **is** stocked. If an item is written twice, the last count is the one to use."],
      starter: "import sys\n\npairs = input().split()\n",
      examples: [{ stdin: "pen:3 pad:0\npen\nink\npad", out: "pen 3\nink not stocked\npad 0" }],
      hidden: [{ stdin: "a:1 b:2 a:5\na\nb", out: "a 5\nb 2" }, { stdin: "cup:0\nmug\ncup", out: "mug not stocked\ncup 0" }],
      rules: [], hints: ["pair.split(\":\") gives the name and the count.", "Build a dictionary first, then read the rest with for line in sys.stdin.", "Test with item in stock: a count of 0 is falsy, so if stock.get(item) would be wrong."],
      answer: P`
import sys

stock = {}
for pair in input().split():
    name, count = pair.split(":")
    stock[name] = int(count)
for line in sys.stdin:
    item = line.strip()
    if item in stock:
        print(item, stock[item])
    else:
        print(item, "not stocked")` },
    "PY1.7-tally": { lesson: "PY1.7", title: "Word tally", tier: "core", minutes: 15, concepts: ["py-count-group", "py-dict"], requires: ["py-str", "py-for"],
      statement: ["Read text to the end of the input. Count the words, treating `Cat` and `cat` as the same. Words are split by spaces; there is no punctuation.", "Print each word with its count, in the order the words **first appear**: `the 3`."],
      starter: "import sys\n\ncounts = {}\n",
      examples: [{ stdin: "The cat saw the dog\nthe Dog ran", out: "the 3\ncat 1\nsaw 1\ndog 2\nran 1" }],
      hidden: [{ stdin: "a a a", out: "a 3" }, { stdin: "Zed apple zed", out: "zed 2\napple 1" }],
      rules: [], hints: ["for line in sys.stdin, then for word in line.lower().split().", "counts[word] = counts.get(word, 0) + 1.", "A dictionary keeps insertion order, so just loop over counts.items()."],
      answer: P`
import sys

counts = {}
for line in sys.stdin:
    for word in line.lower().split():
        counts[word] = counts.get(word, 0) + 1
for word, n in counts.items():
    print(word, n)` },
    "PY1.7-forms": { lesson: "PY1.7", title: "Register by form", tier: "stretch", minutes: 15, concepts: ["py-count-group", "py-dict"], requires: ["py-list", "py-for"],
      statement: ["Each line of input is `form name`. Read to the end of the input.", "Print a line for each form, forms in alphabetical order: `10A (2): Ada Cy`, with the names in the order read."],
      starter: "import sys\n\nforms = {}\n",
      examples: [{ stdin: "10B Bo\n10A Ada\n10A Cy", out: "10A (2): Ada Cy\n10B (1): Bo" }],
      hidden: [{ stdin: "9C Di", out: "9C (1): Di" }, { stdin: "B x\nA y\nB z\nA w", out: "A (2): y w\nB (2): x z" }],
      rules: [], hints: ["forms.setdefault(form, []).append(name)", "sorted(forms) gives the keys in order.", "len(forms[form]) is the count; \" \".join(forms[form]) joins the names."],
      answer: P`
import sys

forms = {}
for line in sys.stdin:
    form, name = line.split()
    forms.setdefault(form, []).append(name)
for form in sorted(forms):
    names = forms[form]
    print(f"{form} ({len(names)}): {' '.join(names)}")` }
  } });

  K.add({ cards: {
    "py17-update": { lesson: "PY1.7", kind: "predict", concepts: ["py-dict"], vary: function (r) {
      var a = 1 + r(20), b = 1 + r(20), c = 1 + r(20), k = pick(r, ["pen", "cup", "mug"]);
      return { prompt: "What does this print?", src: "d = {\"" + k + "\": " + a + "}\nd[\"pad\"] = " + b + "\nd[\"" + k + "\"] += " + c + "\nprint(d)\nprint(len(d))", why: "Updating a key keeps its place; a new key goes to the end." }; } },
    "py17-get": { lesson: "PY1.7", kind: "predict", concepts: ["py-dict-get"], vary: function (r) {
      var v = r(10), key = pick(r, ["\"a\"", "\"b\"", "\"A\""]);
      return { prompt: "What does this print?", src: "d = {\"a\": " + v + ", \"b\": 0}\nprint(d.get(" + key + ", -1))\nprint(" + key + " in d)", why: "get gives the default only when the key is missing, and keys are case-sensitive." }; } },
    "py17-count": { lesson: "PY1.7", kind: "write", concepts: ["py-count-group"], vary: function (r) {
      var names = ["red", "blue", "green"], words = [];
      for (var i = 0; i < 7; i++) words.push(names[r(3)]);
      function f(ws) { var c = {}; ws.forEach(function (w) { c[w] = (c[w] || 0) + 1; }); return Object.keys(c).map(function (w) { return w + " " + c[w]; }).join("\n"); }
      return { prompt: "Read a line of words split by spaces. Print each word and how often it appears, one a line, in the order first seen.", starter: "words = input().split()\n",
        cases: [{ stdin: words.join(" "), out: f(words) }, { stdin: "z y z z", out: "z 3\ny 1" }],
        answer: "c = {}\nfor w in input().split():\n    c[w] = c.get(w, 0) + 1\nfor w, n in c.items():\n    print(w, n)" }; } }
  } });

  /* ================================================================
     PY1.8 Comprehensions and sorting by key
     ================================================================ */
  K.add({ concepts: {
    "py-comp": { name: "Comprehensions", lesson: "PY1.8", about: "build a collection in one line" },
    "py-sort-key": { name: "Sorting by a key", lesson: "PY1.8", about: "key=, lambda, ties" },
    "py-any-all": { name: "any, all and sum", lesson: "PY1.8", about: "one answer from many" }
  } });

  K.lesson("PY1.8", {
    notes: [
      page("The problem it solves"),
      { ul: [ "Again and again you write: make an empty list, loop, test, append.", "And you want data **in order**: by mark, by name, by length.", "A **comprehension** builds the collection in one line; `key=` tells `sorted` what to compare." ] },
      page("Core idea"),
      run("loop", "the loop you know, then one line", P`
marks = [72, 38, 91]

doubled = []
for m in marks:
    doubled.append(m * 2)
print(doubled)

print([m * 2 for m in marks])`),
      { ul: [ "Read it as: **this**, for each **item**, in **that**.", "The result is a new list; `marks` is unchanged." ] },
      run("filter", "if at the end keeps some items", P`
marks = [72, 38, 91, 40]
passed = [m for m in marks if m >= 40]
print(passed)`),
      run("key", "sorted by whatever you say", P`
words = ["pear", "fig", "banana"]
print(sorted(words))
print(sorted(words, key=len))
print(sorted(words, key=len, reverse=True))`),
      { ul: [ "`key=` is a function. It is called once on each item, and the results are compared.", "Here it is `len`, with no brackets: you pass the function, you do not call it." ] },
      cs("the loop and the sort in C#", 'var passed = new List<int>();\nforeach (var m in marks)\n    if (m >= 40) passed.Add(m);\nwords.Sort((a, b) => a.Length - b.Length);'),
      page("Rules"),
      { ul: [
        "`[...]` makes a list, `{...}` a set, `{k: v for ...}` a dictionary.",
        "An `if` **after** `for` filters. An `if … else` goes **before** `for` and chooses a value.",
        "The comprehension's name does not leak out of it.",
        "`sorted` returns a new list; `list.sort` changes the list. Both take `key=` and `reverse=`.",
        "Sorting is **stable**: equal keys keep their original order."
      ] },
      run("else", "choosing is not filtering", P`
marks = [72, 38, 91]
print([("pass" if m >= 40 else "retake") for m in marks])
print([m for m in marks if m >= 40])`),
      run("sets", "set and dictionary comprehensions", P`
words = ["Ada", "bo", "ADA"]
print(sorted({w.lower() for w in words}))
print({w: len(w) for w in words})`),
      page("Variations"),
      { h: "A lambda is a small nameless function" },
      run("lambda", "lambda item: value", P`
pupils = [("Cy", 91), ("Ada", 72), ("Bo", 91)]
print(sorted(pupils, key=lambda p: p[1]))`),
      { ul: [ "`lambda p: p[1]` means: given `p`, give back `p[1]`." ] },
      { h: "A tuple key breaks ties" },
      run("ties", "mark down, then name up", P`
pupils = [("Cy", 91), ("Ada", 72), ("Bo", 91)]
for name, mark in sorted(pupils, key=lambda p: (-p[1], p[0])):
    print(name, mark)`),
      { ul: [ "Tuples compare part by part. A minus sign turns one number round; `reverse=True` would turn both." ] },
      { h: "min and max with a key" },
      { ul: [ "A key can be any function, including one you write with `def` (PY1.9)." ] },
      run("minmax", "the item, not the key", P`
pupils = [("Cy", 91), ("Ada", 72)]
def mark_of(p):
    return p[1]

print(max(pupils, key=mark_of))
print(min(pupils, key=mark_of)[0])`),
      { h: "any, all and sum" },
      run("any", "a generator expression: no brackets needed", P`
marks = [72, 38, 91]
print(any(m < 40 for m in marks))
print(all(m >= 40 for m in marks))
print(sum(1 for m in marks if m >= 40))
print(sum(m for m in marks))`),
      { h: "Two loops in one" },
      run("nested", "read left to right, like nested for", P`
sizes = ["S", "M"]
colours = ["red", "blue"]
print([s + "-" + c for s in sizes for c in colours])
grid = [[1, 2], [3, 4]]
print([n for row in grid for n in row])`),
      { h: "When a loop is clearer" },
      run("clear", "several steps deserve a loop", P`
totals = {}
for line in ["Ada 5", "Bo 3", "Ada 2"]:
    name, n = line.split()
    totals[name] = totals.get(name, 0) + int(n)
print(totals)`),
      page("Under the hood"),
      { ul: [
        "A comprehension is a loop that Python builds and runs for you.",
        "`(x for x in xs)` is a **generator**: it makes one value at a time, so `sum` and `any` need no list. PY2 covers generators.",
        "`any` stops at the first true value and `all` at the first false one.",
        "`sorted` calls `key` once per item, not once per comparison."
      ] },
      page("Pitfalls"),
      { h: "if … else in the wrong place — SyntaxError" },
      run("pit-else", "else goes before the for", P`
marks = [72, 38]
print([m for m in marks if m >= 40 else 0])`),
      { h: "Calling the key — TypeError" },
      run("pit-call", "pass len, not len()", P`
words = ["pear", "fig"]
print(sorted(words, key=len()))`),
      { h: "Sorting mixed types — TypeError" },
      run("pit-mixed", "text and numbers have no order", P`
print(sorted([3, "2", 1]))`),
      { h: "Numbers as text sort as text" },
      run("pit-text", "no error, wrong order", P`
ids = ["10", "9", "2"]
print(sorted(ids))
print(sorted(ids, key=int))`),
      { h: "Indexing a set comprehension — TypeError" },
      run("pit-brace", "braces give a set, which has no index", P`
xs = {n for n in [3, 1, 3]}
print(xs[0])`),
      { h: "Using the name after the comprehension — NameError" },
      run("pit-leak", "it lives only inside", P`
squares = [n * n for n in range(3)]
print(n)`),
      call("tip", "A generator is used once", [ "A generator passed to `sum` or `any` is read once. Store a list if you need it twice." ]),
      page("Choosing"),
      { table: { head: ["You want", "Write"], rows: [["a new list, same length", "`[f(x) for x in xs]`"], ["some of the items", "`[x for x in xs if test]`"], ["one yes or no", "`any(...)` or `all(...)`"], ["several steps or a running total", "a `for` loop"]] } },
      page("Connections"),
      { ul: [ "**Back:** 4.8 sorting, PY1.5–1.7.", "**Next:** PY1.9 writes functions, including ones to pass as a key.", "**Later:** PY2 meets generators, PY3.7 NumPy." ] },
      page("Good practice"),
      { ul: [ "One comprehension, one idea: if it needs two ifs and two loops, write a loop.", "Do not use a comprehension only for its side effects, such as printing.", "Name a key function when the lambda gets long." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Passing names* and *League table*." ] },
      page("Quick reference"),
      { table: { head: ["C#", "Python"], rows: [["loop + `Add`", "`[f(x) for x in xs]`"], ["loop + `if` + `Add`", "`[x for x in xs if c]`"], ["`list.Sort((a, b) => …)`", "`xs.sort(key=…)`"], ["a flag set in a loop", "`any(c for x in xs)`"], ["a count in a loop", "`sum(1 for x in xs if c)`"], ["`p => p.Item2`", "`lambda p: p[1]`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
print([n * n for n in range(5) if n % 2 == 1])`, why: "Only odd n pass the filter; they are squared.", concepts: ["py-comp"] },
        { id: "p2", src: P`
words = ["bb", "a", "cc"]
print(sorted(words, key=len))`, why: "a is shortest; bb and cc tie and keep their order.", concepts: ["py-sort-key"] },
        { id: "p3", src: P`
xs = [2, 4, 6]
print(all(x % 2 == 0 for x in xs), any(x > 5 for x in xs))`, why: "Every number is even, and 6 is over 5.", concepts: ["py-any-all"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap to sort by the last letter.", src: "w = [\"ab\", \"ca\"]\nprint(sorted(w, key=@@))", out: "['ca', 'ab']", answer: "lambda s: s[-1]", concepts: ["py-sort-key"] } ],
      bug: [ { id: "b1", q: "It should print the marks of 40 and over.", src: "marks = [30, 50, 40]\nprint([m for m in marks if m > 40])", out: "[50, 40]", fixedText: "prints [50, 40]", why: "> leaves out 40 itself; >= keeps it.", concepts: ["py-comp"] } ]
    },
    flashcards: [
      ["Double every item of `xs`?", "`[x * 2 for x in xs]`"],
      ["Keep only the positives?", "`[x for x in xs if x > 0]`"],
      ["Sort by the second part of each pair?", "`sorted(ps, key=lambda p: p[1])`"],
      ["Score high first, then name A–Z?", "`key=lambda p: (-p[1], p[0])`"],
      ["Is any item negative?", "`any(x < 0 for x in xs)`"],
      ["What makes a dictionary comprehension?", "`{k: v for ...}`"],
      ["Does a stable sort keep ties in order?", "Yes: equal keys stay as they were."]
    ],
    quiz: [
      { q: "`[x for x in range(4) if x]` is…", opts: ["`[0, 1, 2, 3]`", "`[1, 2, 3]`", "`[0]`", "`[True, True, True]`"], ans: 1, why: "0 counts as false." },
      { q: "`max([\"aa\", \"b\", \"ccc\"], key=len)` gives…", opts: ["3", "`\"b\"`", "`\"aa\"`", "`\"ccc\"`"], ans: 3, why: "max returns the item, not its key." },
      { q: "Where does `else` go in a comprehension?", opts: ["Before the for", "After the final if", "At the very end", "Nowhere at all"], ans: 0, why: "`a if c else b` is a value, so it comes first." },
      { q: "`{c for c in \"level\"}` has how many items?", opts: ["5", "2", "3", "4"], ans: 2, why: "A set keeps l, e and v once each." }
    ]
  });

  K.add({ tasks: {
    "PY1.8-passed": { lesson: "PY1.8", title: "Passing names", tier: "warm-up", minutes: 10, concepts: ["py-comp", "py-any-all"], requires: ["py-str", "py-unpack"],
      statement: ["Each line of input is a name and a mark. Read to the end of the input.", "Print a list of the names with a mark of 40 or more, in the order read. Then print `All passed: True` or `All passed: False`."],
      starter: "import sys\n\nrows = [line.split() for line in sys.stdin]\n",
      examples: [{ stdin: "Ada 72\nBo 38\nCy 40", out: "['Ada', 'Cy']\nAll passed: False" }],
      hidden: [{ stdin: "Di 100", out: "['Di']\nAll passed: True" }, { stdin: "Eve 9\nFinn 39", out: "[]\nAll passed: False" }],
      rules: [uses(/\[[^\]]*\bfor\b/, "Use a comprehension.")],
      hints: ["Each row is [name, mark]; the mark is text.", "[name for name, mark in rows if int(mark) >= 40]", "all(int(mark) >= 40 for _, mark in rows)"],
      answer: P`
import sys

rows = [line.split() for line in sys.stdin]
print([name for name, mark in rows if int(mark) >= 40])
print("All passed:", all(int(mark) >= 40 for _, mark in rows))` },
    "PY1.8-league": { lesson: "PY1.8", title: "League table", tier: "core", minutes: 15, concepts: ["py-sort-key", "py-comp"], requires: ["py-fstring", "py-for"],
      statement: ["Each line of input is a team, its points and its goal difference. Read to the end of the input.", "Print the table: most points first; equal points, the better goal difference first; still equal, team name A to Z. Number the rows: `1. Ajax 9 4`."],
      starter: "import sys\n\nteams = [line.split() for line in sys.stdin]\n",
      examples: [{ stdin: "Lions 6 2\nBears 9 -1\nOwls 6 5", out: "1. Bears 9 -1\n2. Owls 6 5\n3. Lions 6 2" }],
      hidden: [{ stdin: "Zed 3 0\nAnt 3 0\nBee 3 1", out: "1. Bee 3 1\n2. Ant 3 0\n3. Zed 3 0" }, { stdin: "A 10 1\nB 9 20", out: "1. A 10 1\n2. B 9 20" }],
      rules: [uses(/key\s*=/, "Sort with key=.")],
      hints: ["The key can be a tuple: (-points, -difference, name).", "Convert with int inside the key, or first.", "enumerate(sorted(...), start=1) numbers the rows."],
      answer: P`
import sys

teams = [line.split() for line in sys.stdin]
table = sorted(teams, key=lambda t: (-int(t[1]), -int(t[2]), t[0]))
for i, (name, points, diff) in enumerate(table, start=1):
    print(f"{i}. {name} {points} {diff}")` }
  } });

  K.add({ cards: {
    "py18-comp": { lesson: "PY1.8", kind: "predict", concepts: ["py-comp"], vary: function (r) {
      var xs = some(r, 5, 1, 12), k = 3 + r(6), f = pick(r, ["x * 2", "x - 1", "x % 3"]);
      return { prompt: "What does this print?", src: "xs = [" + xs.join(", ") + "]\nprint([" + f + " for x in xs if x > " + k + "])\nprint([x > " + k + " for x in xs[:3]])", why: "The if filters items; without one, the expression is applied to every item." }; } },
    "py18-sort": { lesson: "PY1.8", kind: "write", concepts: ["py-sort-key"], vary: function (r) {
      var mode = r(2), ws = [];
      var pool = ["fig", "banana", "pear", "kiwi", "cherry", "date", "plum", "apple"];
      while (ws.length < 5) { var w = pick(r, pool); if (ws.indexOf(w) < 0) ws.push(w); }
      function f(a) { return a.slice().sort(function (x, y) { return (mode ? y.length - x.length : x.length - y.length) || (x < y ? -1 : x > y ? 1 : 0); }).join(" "); }
      return { prompt: "Read a line of words. Print them " + (mode ? "longest" : "shortest") + " first; equal lengths in alphabetical order. Split them with spaces.", starter: "words = input().split()\n",
        cases: [{ stdin: ws.join(" "), out: f(ws) }, { stdin: "bb a ccc aa", out: f(["bb", "a", "ccc", "aa"]) }],
        answer: "words = input().split()\nprint(*sorted(words, key=lambda w: (" + (mode ? "-len(w)" : "len(w)") + ", w)))" }; } },
    "py18-any": { lesson: "PY1.8", kind: "predict", concepts: ["py-any-all"], vary: function (r) {
      var xs = some(r, 4, -3, 9), k = r(4);
      return { prompt: "What does this print?", src: "xs = [" + xs.join(", ") + "]\nprint(any(x < 0 for x in xs))\nprint(all(x > " + k + " for x in xs))\nprint(sum(1 for x in xs if x > " + k + "))", why: "any needs one match, all needs every item, and sum of 1s counts." }; } }
  } });

  /* ================================================================
     PY1.9 Functions
     ================================================================ */
  K.add({ concepts: {
    "py-def": { name: "def and return", lesson: "PY1.9", about: "a function, and what it hands back" },
    "py-args": { name: "Arguments", lesson: "PY1.9", about: "defaults, keywords, *args, **kwargs" },
    "py-scope": { name: "Local names", lesson: "PY1.9", about: "what a function can see and change" }
  } });

  K.lesson("PY1.9", {
    notes: [
      page("The problem it solves"),
      { ul: [ "The same steps in three places means three places to fix.", "A **function** names the steps once; you pass in what differs and get a result back.", "You know this as a method. Python's needs no class, no types and no braces." ] },
      page("Core idea"),
      run("def", "def, parameters, return", P`
def area(width, height):
    return width * height

print(area(3, 4))
print(area(2.5, 2))`),
      { ul: [ "`def name(parameters):` then an indented body.", "No return type and no parameter types: any value may be passed.", "Define a function **above** the line that calls it." ] },
      cs("the same in C#", 'static int Area(int width, int height) => width * height;\nConsole.WriteLine(Area(3, 4));'),
      run("none", "no return means None", P`
def greet(name):
    print("Hi", name)

result = greet("Ada")
print(result)`),
      { ul: [ "`print` shows a value; `return` **hands it back** to the caller.", "A function that reaches its end, or says bare `return`, gives `None`. Python has no `void`." ] },
      page("Rules"),
      { ul: [
        "Positional arguments fill parameters from the left. **Keyword** arguments name theirs, in any order, after the positional ones.",
        "Parameters with defaults come after those without.",
        "A default is worked out **once**, when the `def` runs.",
        "A name assigned anywhere in a function is **local** to it for the whole body.",
        "`*args` collects extra positional arguments into a tuple; `**kwargs` collects extra keywords into a dictionary.",
        "Parameters after a bare `*` can only be passed by name."
      ] },
      run("defaults", "defaults and keywords", P`
def price(cost, rate=20, currency="£"):
    return f"{currency}{cost * (100 + rate) / 100:.2f}"

print(price(10))
print(price(10, 5))
print(price(10, currency="€"))
print(price(currency="$", cost=4))`),
      { ul: [ "C# has optional and named arguments too (3.4). C# also overloads; Python has one function per name." ] },
      page("Variations"),
      { h: "Any number of arguments" },
      run("args", "*args is a tuple", P`
def total(*numbers):
    print(numbers)
    return sum(numbers)

print(total(1, 2, 3))
print(total())
marks = [72, 48]
print(total(*marks))`),
      { ul: [ "`*marks` at the call **spreads** the list into separate arguments." ] },
      run("kwargs", "**kwargs is a dictionary", P`
def tag(name, **attrs):
    for key, value in attrs.items():
        name += f" {key}={value}"
    return name

print(tag("img", src="cat.png", width=40))
settings = {"width": 8}
print(tag("hr", **settings))`),
      { h: "Keyword-only arguments" },
      run("only", "a bare * forces the name", P`
def resize(width, *, height=10, keep=False):
    return width, height, keep

print(resize(5))
print(resize(5, keep=True, height=2))`),
      { h: "Returning several values" },
      run("pair", "it is one tuple", P`
def split_name(full):
    first, last = full.split()
    return first, last

first, last = split_name("Ada Lovelace")
print(last, first)`),
      { h: "Docstrings" },
      run("doc", "the first line can describe the function", P`
def area(width, height):
    """Return the area of a rectangle."""
    return width * height

print(area.__doc__)`),
      { ul: [ "A text on the first line of the body is the function's help. `help(area)` shows it." ] },
      { h: "Functions are values" },
      run("values", "pass one, store one", P`
def double(x):
    return x * 2

def apply(f, xs):
    return [f(x) for x in xs]

ops = {"double": double, "negate": lambda x: -x}
print(apply(double, [1, 2, 3]))
print(apply(ops["negate"], [1, 2]))`),
      page("Under the hood"),
      { ul: [
        "An argument is a new name for the **same** object. Changing a list inside changes the caller's list.",
        "Assigning a new value to the parameter only moves the local name.",
        "C#'s `ref` and `out` have no equivalent: return the new value instead."
      ] },
      run("share", "change the list, or move the name", P`
def add_one(xs):
    xs.append(1)

def replace(xs):
    xs = [9]

nums = []
add_one(nums)
replace(nums)
print(nums)`),
      page("Pitfalls"),
      { h: "A default before a plain parameter — SyntaxError" },
      run("pit-order", "defaults go last", P`
def greet(greeting="Hi", name):
    print(greeting, name)`),
      { h: "A mutable default — the list is shared" },
      run("pit-default", "the list is made once", P`
def add(item, basket=[]):
    basket.append(item)
    return basket

print(add("egg"))
print(add("milk"))`),
      run("fix-default", "the fix: default to None", P`
def add(item, basket=None):
    if basket is None:
        basket = []
    basket.append(item)
    return basket

print(add("egg"))
print(add("milk"))`),
      { h: "Assigning a global inside — UnboundLocalError" },
      run("pit-scope", "count is local all through the function", P`
count = 0

def bump():
    count += 1

bump()`),
      { h: "Too few arguments — TypeError" },
      run("pit-args", "every parameter without a default is needed", P`
def area(width, height):
    return width * height

area(3)`),
      { h: "Forgetting return — TypeError" },
      run("pit-return", "the sum is printed, not handed back", P`
def add(a, b):
    print(a + b)

total = add(1, 2) + 3`),
      { h: "Forgetting the brackets" },
      run("pit-call", "no call, no error, and the wrong answer", P`
def ready():
    return False

if ready:
    print("go")`),
      call("miscon", "global is rarely the answer", [ "`global count` would make the line work.", "Passing `count` in and returning the new value is easier to test." ]),
      page("Choosing"),
      { table: { head: ["You need", "Write"], rows: [["an optional value", "`def f(x, step=1)`"], ["a flag that reads clearly", "`def f(x, *, loud=False)`"], ["any number of values", "`def f(*values)`"], ["a throwaway key function", "`lambda`"]] } },
      page("Connections"),
      { ul: [ "**Back:** 3.1–3.5 methods, PY1.6 unpacking, PY1.8 keys.", "**Next:** PY1.10 puts functions in modules.", "**Later:** PY2 turns functions into methods of classes, and meets generators." ] },
      page("Good practice"),
      { ul: [ "Return a value rather than printing inside, and print where you call.", "Use keywords for anything that is unclear at the call, such as `True`.", "Never use a list, set or dictionary as a default.", "Keep a function to one job and name it with a verb." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Grade it* and *Pipeline*." ] },
      page("Quick reference"),
      { table: { head: ["C#", "Python"], rows: [["`int F(int x)`", "`def f(x):`"], ["`void F()`", "`def f():` returns None"], ["`F(x: 1)`", "`f(x=1)`"], ["`int F(int x = 2)`", "`def f(x=2):`"], ["`params int[] xs`", "`*xs`"], ["`out` / `ref`", "return a tuple"], ["`x => x * 2`", "`lambda x: x * 2`"], ["`/// <summary>`", "a docstring"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
def f(a, b=2, c=3):
    return a + b * c

print(f(1), f(1, c=10))`, why: "b and c take their defaults unless given; c by name.", concepts: ["py-args"] },
        { id: "p2", src: P`
def g(x):
    x = x + 1

n = 5
g(n)
print(n)`, why: "Only the local name moved.", concepts: ["py-scope"] },
        { id: "p3", src: P`
def h(x):
    if x > 0:
        return "up"

print(h(3), h(-1))`, why: "Without a return, a function gives None.", concepts: ["py-def"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so any number of numbers can be passed.", src: "def total(@@):\n    return sum(nums)\n\nprint(total(1, 2, 3))", out: "6", answer: "*nums", concepts: ["py-args"] } ],
      bug: [ { id: "b1", q: "It should print 1 twice.", src: "def fresh(x, seen=[]):\n    seen.append(x)\n    return len(seen)\n\nprint(fresh(\"a\"))\nprint(fresh(\"b\"))", out: "1\n1", fixedText: "prints 1 then 1", why: "The default list is shared between calls; use None and make a new list.", concepts: ["py-scope"] } ]
    },
    flashcards: [
      ["What does a function with no `return` give?", "`None`"],
      ["What is `args` in `def f(*args)`?", "A tuple of the extra positional arguments."],
      ["What is `kwargs` in `def f(**kwargs)`?", "A dictionary of the extra keyword arguments."],
      ["Safe default for a list parameter?", "`None`, then make the list inside."],
      ["Why can `count += 1` fail inside a function?", "Assigning makes `count` local: UnboundLocalError."],
      ["Force `loud` to be named?", "`def f(x, *, loud=False)`"],
      ["Spread a list into arguments?", "`f(*xs)`"]
    ],
    quiz: [
      { q: "When is a default value worked out?", opts: ["At every single call", "Once, when def runs", "At the first call", "When it is read"], ans: 1, why: "Which is why a list default is shared." },
      { q: "`def f(a, *b)`; after `f(1, 2, 3)`, `b` is…", opts: ["`[2, 3]`", "`3`", "`(1, 2, 3)`", "`(2, 3)`"], ans: 3, why: "*b collects what is left into a tuple." },
      { q: "Which call is a SyntaxError?", opts: ["`f(a=1, 2)`", "`f(1, b=2)`", "`f(b=2, a=1)`", "`f(*xs, c=1)`"], ans: 0, why: "A positional argument cannot follow a keyword one." },
      { q: "A function appends to the list it was given. The caller's list…", opts: ["stays as it was", "is replaced by a copy", "changes too", "becomes read-only"], ans: 2, why: "Both names refer to one list." }
    ]
  });

  K.add({ tasks: {
    "PY1.9-grade": { lesson: "PY1.9", title: "Grade it", tier: "warm-up", minutes: 10, concepts: ["py-def", "py-args"], requires: ["py-if"],
      statement: ["Write `grade(mark, boundary=40)` that **returns** `\"pass\"` when the mark is at least the boundary, else `\"fail\"`.", "Then read a mark and a boundary from one line (the boundary may be missing) and print the result."],
      starter: "parts = input().split()\n",
      examples: [{ stdin: "55", out: "pass" }, { stdin: "55 60", out: "fail" }],
      hidden: [{ stdin: "40", out: "pass" }, { stdin: "39", out: "fail" }, { stdin: "70 70", out: "pass" }],
      rules: [uses(/def\s+grade\s*\([^)]*boundary\s*=\s*40/, "Define grade with boundary=40.")],
      hints: ["The body is one if with two returns.", "numbers = [int(p) for p in parts]", "grade(*numbers) uses the default when only one number was given."],
      answer: P`
def grade(mark, boundary=40):
    if mark >= boundary:
        return "pass"
    return "fail"

parts = input().split()
print(grade(*[int(p) for p in parts]))` },
    "PY1.9-pipeline": { lesson: "PY1.9", title: "Pipeline", tier: "core", minutes: 15, concepts: ["py-def", "py-args", "py-scope"], requires: ["py-dict", "py-comp"],
      statement: ["The first line is a list of whole numbers. The second lists operations by name: `double`, `square`, `inc`.", "Write `apply_all(value, *funcs)`, which returns `value` after each function in turn. Print the numbers with every operation applied, split by spaces."],
      starter: "def double(x):\n    return x * 2\n\nnums = [int(w) for w in input().split()]\nnames = input().split()\n",
      examples: [{ stdin: "1 2 3\ndouble inc", out: "3 5 7" }],
      hidden: [{ stdin: "1 2 3\ninc double", out: "4 6 8" }, { stdin: "4\nsquare square", out: "256" }, { stdin: "-3 0\nsquare inc", out: "10 1" }],
      rules: [uses(/def\s+apply_all\s*\(\s*\w+\s*,\s*\*\w+/, "Define apply_all with a *parameter.")],
      hints: ["Keep the functions in a dictionary by name.", "funcs = [ops[n] for n in names], then apply_all(x, *funcs).", "Inside apply_all, loop: value = f(value)."],
      answer: P`
def double(x):
    return x * 2

def square(x):
    return x * x

def inc(x):
    return x + 1

def apply_all(value, *funcs):
    for f in funcs:
        value = f(value)
    return value

ops = {"double": double, "square": square, "inc": inc}
nums = [int(w) for w in input().split()]
funcs = [ops[n] for n in input().split()]
print(*[apply_all(x, *funcs) for x in nums])` }
  } });

  K.add({ cards: {
    "py19-default": { lesson: "PY1.9", kind: "predict", concepts: ["py-args"], vary: function (r) {
      var a = 1 + r(9), b = 1 + r(9), c = 1 + r(9);
      return { prompt: "What does this print?", src: "def f(x, y=" + b + ", z=1):\n    return x * y + z\n\nprint(f(" + a + "))\nprint(f(" + a + ", z=" + c + "))\nprint(f(" + a + ", " + c + "))", why: "Unnamed values fill parameters from the left; z= names one." }; } },
    "py19-scope": { lesson: "PY1.9", kind: "predict", concepts: ["py-scope"], vary: function (r) {
      var v = 2 + r(8), how = pick(r, ["xs.append(" + v + ")", "xs = [" + v + "]", "xs += [" + v + "]"]);
      return { prompt: "What does this print?", src: "def f(xs):\n    " + how + "\n\nnums = [1]\nf(nums)\nprint(nums)", why: how.indexOf("xs = ") === 0 ? "Assigning moves only the local name." : "This changes the list itself, which the caller shares." }; } },
    "py19-write": { lesson: "PY1.9", kind: "write", concepts: ["py-def"], vary: function (r) {
      var w = pick(r, [["square", "x * x", function (x) { return x * x; }], ["treble", "x * 3", function (x) { return x * 3; }], ["is_even", "x % 2 == 0", function (x) { return x % 2 === 0 ? "True" : "False"; }]]);
      var a = 2 + r(20);
      return { prompt: "Write `" + w[0] + "(x)` that returns " + (w[0] === "square" ? "x squared" : w[0] === "treble" ? "three times x" : "whether x is even") + ". Read a whole number and print `" + w[0] + "` of it.", starter: "x = int(input())\n",
        cases: [{ stdin: String(a), out: String(w[2](a)) }, { stdin: "7", out: String(w[2](7)) }, { stdin: "8", out: String(w[2](8)) }], rules: [uses(new RegExp("def\\s+" + w[0]), "Define " + w[0] + ".")],
        answer: "def " + w[0] + "(x):\n    return " + w[1] + "\n\nprint(" + w[0] + "(int(input())))" }; } }
  } });

  /* ================================================================
     PY1.10 Modules and the standard library
     ================================================================ */
  var TOOLS = P`
def area(width, height):
    return width * height

def perimeter(width, height):
    return 2 * (width + height)`;
  var GREET = P`
def hello(name):
    return f"Hello, {name}"

print("greet: __name__ is", __name__)

if __name__ == "__main__":
    print(hello("tester"))`;

  K.add({ concepts: {
    "py-import": { name: "Modules and import", lesson: "PY1.10", about: "import, from, as" },
    "py-main-guard": { name: "The main guard", lesson: "PY1.10", about: "if __name__ == \"__main__\"" },
    "py-collections": { name: "The standard library", lesson: "PY1.10", about: "Counter, deque, math, datetime" }
  } });

  K.lesson("PY1.10", {
    notes: [
      page("The problem it solves"),
      { ul: [ "One long file gets hard to read, and you cannot reuse its parts.", "Much of what you need is already written and ships with Python.", "A **module** is just a `.py` file; `import` brings its names in." ] },
      page("Core idea"),
      run("import", "import the module, use the dot", P`
import math

print(math.sqrt(16))
print(math.floor(3.7), math.ceil(3.2))
print(f"{math.pi:.4f}")`),
      { ul: [ "`import math` gives one name, `math`; reach inside with a dot, like `Math.Sqrt`." ] },
      run("own", "your own file beside main.py", P`
import tools

print(tools.area(3, 4))
print(tools.perimeter(3, 4))`, "", { "tools.py": TOOLS }),
      { code: { lang: "python", cap: "tools.py", src: TOOLS } },
      { ul: [ "The file name without `.py` is the module name.", "No namespace, class or project file is needed." ] },
      cs("the C# way of naming where things are", 'using System;\nConsole.WriteLine(Math.Sqrt(16));'),
      page("Rules"),
      { ul: [
        "`import m` — use `m.name`.",
        "`from m import a, b` — use `a` and `b` by themselves.",
        "`import m as x` or `from m import a as y` renames.",
        "Imports go at the **top** of the file.",
        "Avoid `from m import *`: you cannot tell where a name came from.",
        "A module's code runs **once**, on the first import; later imports reuse it.",
        "`__name__` is `\"__main__\"` in the file you run, and the module's name when imported."
      ] },
      run("forms", "three ways to import", P`
from math import gcd, sqrt as root
import statistics as stats

print(gcd(12, 18), root(49))
print(stats.mean([2, 4, 9]))`),
      page("Variations"),
      { h: "The main guard" },
      run("guard", "code that runs only when the file is run itself", P`
import greet

print(greet.hello("Ada"))
print("main: __name__ is", __name__)`, "", { "greet.py": GREET }),
      { code: { lang: "python", cap: "greet.py", src: GREET } },
      { ul: [ "`greet`'s first `print` ran on import; the guarded test line did not.", "Running `python3 greet.py` would print both." ] },
      { h: "A module runs once" },
      run("once", "the second import does nothing", P`
import counter
import counter

counter.total += 5
import counter
print(counter.total)`, "", { "counter.py": "print(\"loading counter\")\ntotal = 0" }),
      { h: "math" },
      run("math", "whole-number and exact helpers", P`
import math

print(math.isqrt(50), math.factorial(5))
print(math.isclose(0.1 + 0.2, 0.3))
print(math.prod([2, 3, 4]))`),
      { h: "random, with a seed" },
      run("random", "the same seed gives the same run", P`
import random

random.seed(7)
print(random.randint(1, 6), random.randint(1, 6))
print(random.choice(["tea", "coffee", "water"]))
cards = [1, 2, 3, 4, 5]
random.shuffle(cards)
print(cards)`),
      { ul: [ "`seed` fixes the sequence, so a test can repeat it. Leave it out for a fresh one." ] },
      { h: "datetime" },
      run("dates", "dates you can subtract", P`
from datetime import date, timedelta

exam = date(2027, 1, 15)
today = date(2026, 12, 22)
print((exam - today).days)
print(today + timedelta(days=10))
print(exam.strftime("%A %d %B"))`),
      { h: "collections" },
      run("counter", "Counter counts for you", P`
from collections import Counter

votes = Counter("red blue red green red blue".split())
print(votes["red"], votes["pink"])
print(votes.most_common(2))`),
      run("defaultdict", "defaultdict makes the missing value", P`
from collections import defaultdict

forms = defaultdict(list)
for form, name in [("10A", "Ada"), ("10B", "Bo"), ("10A", "Cy")]:
    forms[form].append(name)
print(dict(forms))`),
      run("deque", "a queue that is quick at both ends", P`
from collections import deque

line = deque(["Ada", "Bo"])
line.append("Cy")
line.appendleft("Zed")
print(line.popleft())
print(line.popleft())
print(list(line), len(line))`),
      { h: "string and statistics" },
      run("string", "ready-made alphabets", P`
import string
import statistics

print(string.ascii_lowercase[:6], string.digits)
marks = [72, 48, 91, 64, 72]
print(statistics.median(marks), statistics.mode(marks))
print(f"{statistics.stdev(marks):.2f}")`),
      page("Under the hood"),
      { ul: [
        "`import` looks in the list `sys.path`: the folder of the file you run comes first, then the library.",
        "Python keeps each loaded module in `sys.modules`, so a second import finds it there.",
        "The library is many modules of Python and C. Only what you import is loaded.",
        "Packages from others are installed with a tool such as `pip` (PY3)."
      ] },
      page("Pitfalls"),
      { h: "The words in the wrong order — SyntaxError" },
      run("pit-order", "from comes first", P`
import sqrt from math`),
      { h: "A name used without its module — NameError" },
      run("pit-name", "import math gives only math", P`
import math
print(sqrt(16))`),
      { h: "A module that does not exist — ModuleNotFoundError" },
      run("pit-missing", "check the spelling", P`
import mathss`),
      { h: "A name the module does not have — ImportError" },
      run("pit-import", "there is no squareroot", P`
from math import squareroot`),
      { h: "A file named after a library — AttributeError" },
      run("pit-shadow", "your file is found first", P`
import calendar

print(calendar.isleap(2028))`, "", { "calendar.py": "# my own list of dates\nexams = [\"15 January\"]" }),
      call("miscon", "Do not name your files after modules", [ "`random.py`, `string.py` and `calendar.py` hide the real ones.", "Rename your file, such as `dice_game.py`." ]),
      page("Choosing"),
      { table: { head: ["You want", "Use"], rows: [["how often each appears", "`Counter`"], ["a list or total per key", "`defaultdict`"], ["a queue", "`deque`"], ["days between dates", "`datetime.date`"], ["repeatable chance", "`random` with a seed"], ["mean, median", "`statistics`"]] } },
      page("Connections"),
      { ul: [ "**Back:** 4.5 queues, 5.9 dates, PY1.7 counting.", "**Next:** PY2, where you write your own classes.", "**Later:** PY3 installs packages and tests modules with pytest." ] },
      page("Good practice"),
      { ul: [ "Put imports at the top, one module a line.", "Prefer `import math` to `from math import *`.", "Guard your script code with `if __name__ == \"__main__\":`.", "Check the library before you write it yourself." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Days to go*, *Ticket queue* and *Port the gradebook*." ] },
      page("Quick reference"),
      { table: { head: ["C#", "Python"], rows: [["`using System.Collections.Generic;`", "`import collections`"], ["`Math.Sqrt(x)`", "`math.sqrt(x)`"], ["`new Random(7)`", "`random.seed(7)`"], ["`new DateTime(2027, 1, 15)`", "`date(2027, 1, 15)`"], ["`(b - a).Days`", "`(b - a).days`"], ["`Queue<T>`", "`deque`"], ["`Enqueue` / `Dequeue`", "`append` / `popleft`"], ["`static void Main`", "`if __name__ == \"__main__\":`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
from collections import Counter

c = Counter("banana")
print(c.most_common(1))`, why: "a appears three times, more than b or n.", concepts: ["py-collections"] },
        { id: "p2", src: P`
import math

print(math.ceil(7 / 2), math.floor(7 / 2), 7 // 2)`, why: "7 / 2 is 3.5: ceil goes up, floor and // go down.", concepts: ["py-import"] },
        { id: "p3", src: P`
print(__name__ == "__main__")`, why: "The file you run is called __main__.", concepts: ["py-main-guard"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so sqrt works as written.", src: "from @@ import sqrt\n\nprint(sqrt(25))", out: "5.0", answer: "math", concepts: ["py-import"] } ],
      bug: [ { id: "b1", q: "It should print Ada, who joined first.", src: "from collections import deque\n\nq = deque()\nq.append(\"Ada\")\nq.append(\"Bo\")\nprint(q.pop())", out: "Ada", fixedText: "prints Ada", why: "pop takes from the right; popleft takes from the front.", concepts: ["py-collections"] } ]
    },
    flashcards: [
      ["Use `sqrt` without `math.`?", "`from math import sqrt`"],
      ["How often does a module's code run?", "Once, on the first import."],
      ["`__name__` in the file you run?", "`\"__main__\"`"],
      ["Count items in one line?", "`Counter(xs)`"],
      ["Take from the front of a queue?", "`q.popleft()` on a `deque`."],
      ["Make random numbers repeat?", "`random.seed(n)`"],
      ["Why is a file called `random.py` a bad idea?", "It hides the library module."]
    ],
    quiz: [
      { q: "Which line lets you write `floor(x)`?", opts: ["`import math`", "`from math import floor`", "`import math.floor()`", "`using math`"], ans: 1, why: "from brings the name itself in." },
      { q: "When does code under `if __name__ == \"__main__\":` run?", opts: ["Every time the file is imported", "Never, it is a comment", "Only when that file is the one run", "Only when imported twice"], ans: 2, why: "Imported modules have their own name." },
      { q: "`Counter(\"aab\")[\"z\"]` is…", opts: ["0", "a KeyError", "None", "-1"], ans: 0, why: "A Counter gives 0 for what it never saw." },
      { q: "Where does `import` look first?", opts: ["The standard library", "The installed packages", "The newest file on disk", "The script's own folder"], ans: 3, why: "That is how your file can hide a module." }
    ]
  });

  K.add({ tasks: {
    "PY1.10-days": { lesson: "PY1.10", title: "Days to go", tier: "warm-up", minutes: 10, concepts: ["py-import", "py-collections"], requires: ["py-str", "py-unpack"],
      statement: ["Read two dates, one per line, each written `year-month-day` (such as `2026-12-22`). The second is later or the same.", "Print the number of days from the first to the second, then the name of the weekday of the second."],
      starter: "from datetime import date\n",
      examples: [{ stdin: "2026-12-22\n2027-01-15", out: "24\nFriday" }],
      hidden: [{ stdin: "2028-02-28\n2028-03-01", out: "2\nWednesday" }, { stdin: "2026-05-05\n2026-05-05", out: "0\nTuesday" }],
      rules: [uses(/\bdatetime\b/, "Use the datetime module.")],
      hints: ["date.fromisoformat(input()) reads that format.", "Subtracting dates gives a timedelta with .days.", "b.strftime(\"%A\") is the weekday's name."],
      answer: P`
from datetime import date

a = date.fromisoformat(input())
b = date.fromisoformat(input())
print((b - a).days)
print(b.strftime("%A"))` },
    "PY1.10-queue": { lesson: "PY1.10", title: "Ticket queue", tier: "core", minutes: 15, concepts: ["py-collections", "py-import"], requires: ["py-dict", "py-if"],
      statement: ["Commands arrive one per line to the end of the input:", { ul: ["`join NAME` adds NAME to the back of the queue;", "`vip NAME` adds NAME to the front;", "`serve` removes the front person and prints `serving NAME`, or `empty` if nobody is waiting."] }, "Then print `served:` followed by each name and how many times it was served, most often first, ties in the order first served. Each on its own line as `NAME n`."],
      starter: "import sys\nfrom collections import deque, Counter\n\nqueue = deque()\n",
      examples: [{ stdin: "join Ada\njoin Bo\nvip Cy\nserve\nserve\njoin Cy\nserve\nserve\nserve", out: "serving Cy\nserving Ada\nserving Bo\nserving Cy\nempty\nserved:\nCy 2\nAda 1\nBo 1" }],
      hidden: [{ stdin: "serve", out: "empty\nserved:" }, { stdin: "join A\njoin B\nserve\nserve\njoin B\nserve", out: "serving A\nserving B\nserving B\nserved:\nB 2\nA 1" }],
      rules: [uses(/\bdeque\b/, "Use a deque for the queue.")],
      hints: ["queue.appendleft(name) puts someone at the front.", "popleft() takes the front; test `if queue:` first.", "served = Counter(); served[name] += 1; then served.most_common()."],
      answer: P`
import sys
from collections import deque, Counter

queue = deque()
served = Counter()
for line in sys.stdin:
    match line.split():
        case ["join", name]:
            queue.append(name)
        case ["vip", name]:
            queue.appendleft(name)
        case ["serve"]:
            if queue:
                name = queue.popleft()
                served[name] += 1
                print("serving", name)
            else:
                print("empty")
print("served:")
for name, n in served.most_common():
    print(name, n)` },
    "PY1.10-port": { lesson: "PY1.10", title: "Port the gradebook", tier: "stretch", minutes: 20, concepts: ["py-collections", "py-main-guard"], requires: ["py-fstring", "py-def"],
      statement: ["Port this C# program to Python. It must print the same text.", { code: { lang: "csharp", src: "var marks = new Dictionary<string, List<int>>();\nstring line;\nwhile ((line = Console.ReadLine()) != null)\n{\n    var parts = line.Split(' ');\n    if (!marks.ContainsKey(parts[0])) marks[parts[0]] = new List<int>();\n    marks[parts[0]].Add(int.Parse(parts[1]));\n}\nvar names = new List<string>(marks.Keys);\nnames.Sort();\nforeach (var name in names)\n{\n    var list = marks[name];\n    int total = 0, best = list[0];\n    foreach (var m in list) { total += m; best = Math.Max(best, m); }\n    double mean = (double)total / list.Count;\n    Console.WriteLine($\"{name}: mean {mean:F1}, best {best}\");\n}" } }, "Use a `defaultdict` and put the program in a `main()` function called from the guard."],
      starter: "import sys\nfrom collections import defaultdict\n\ndef main():\n    marks = defaultdict(list)\n",
      examples: [{ stdin: "Bo 50\nAda 70\nBo 61\nAda 90", out: "Ada: mean 80.0, best 90\nBo: mean 55.5, best 61" }],
      hidden: [{ stdin: "Cy 7", out: "Cy: mean 7.0, best 7" }, { stdin: "Z 1\nA 2\nZ 2\nZ 2", out: "A: mean 2.0, best 2\nZ: mean 1.7, best 2" }],
      rules: [uses(/defaultdict\s*\(\s*list/, "Use a defaultdict(list)."), uses(/__name__\s*==\s*["']__main__["']/, "Call main() from the __name__ guard.")],
      hints: ["for line in sys.stdin, then name, mark = line.split().", "for name in sorted(marks): the sorted names.", "sum(xs) / len(xs) and max(xs); format the mean with :.1f."],
      answer: P`
import sys
from collections import defaultdict

def main():
    marks = defaultdict(list)
    for line in sys.stdin:
        name, mark = line.split()
        marks[name].append(int(mark))
    for name in sorted(marks):
        xs = marks[name]
        print(f"{name}: mean {sum(xs) / len(xs):.1f}, best {max(xs)}")

if __name__ == "__main__":
    main()` }
  } });

  K.add({ cards: {
    "py110-math": { lesson: "PY1.10", kind: "predict", concepts: ["py-import"], vary: function (r) {
      var a = 3 + r(20), b = 2 + r(5), c = 1 + r(5);
      return { prompt: "What does this print?", src: "import math\nfrom math import gcd\n\nprint(math.ceil(" + a + " / " + b + "), math.floor(" + a + " / " + b + "))\nprint(gcd(" + (b * c) + ", " + (b * (c + 1)) + "))", why: "ceil rounds up, floor down, and gcd is the largest number dividing both." }; } },
    "py110-guard": { lesson: "PY1.10", kind: "predict", concepts: ["py-main-guard"], vary: function (r) {
      var n = 1 + r(20), neg = r(2);
      return { prompt: "What does this print?", src: "def double(x):\n    return x * 2\n\nprint(\"ready\")\nif __name__ " + (neg ? "!=" : "==") + " \"__main__\":\n    print(double(" + n + "))", why: "The file you run has __name__ equal to \"__main__\"." }; } },
    "py110-count": { lesson: "PY1.10", kind: "write", concepts: ["py-collections"], vary: function (r) {
      var names = ["ant", "bee", "cat", "dog"], words = [];
      for (var i = 0; i < 8; i++) words.push(names[r(4)]);
      function f(ws) { var order = [], c = {}; ws.forEach(function (w) { if (!c[w]) { c[w] = 0; order.push(w); } c[w]++; }); var best = order[0]; order.forEach(function (w) { if (c[w] > c[best]) best = w; }); return best + " " + c[best]; }
      return { prompt: "Read a line of words. Print the most common word and its count; on a tie, the one seen first. Use a Counter.", starter: "words = input().split()\n",
        cases: [{ stdin: words.join(" "), out: f(words) }, { stdin: "y x x y z", out: "y 2" }], rules: [uses(/Counter/, "Use a Counter.")],
        answer: "from collections import Counter\n\nword, n = Counter(input().split()).most_common(1)[0]\nprint(word, n)" }; } }
  } });
})();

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
      call("mistake", "A set is not a list", [ "`s[0]` is a TypeError: there is no first item.", "Use `sorted(s)` when you need an order." ]),
      page("Choosing"),
      { table: { head: ["You need", "Use"], rows: [["a sequence that changes", "list"], ["a fixed group, or a key", "tuple"], ["each value once, quick `in`", "set"]] } },
      page("Connections"),
      { ul: [ "**Back:** 4.4 `HashSet`, 4.7 tuples, 3.5 `out`; PY1.5 lists.", "**Next:** PY1.7 dictionaries, which find a value by its key.", "**Later:** PY1.8 builds sets in one line." ] },
      page("Good practice"),
      { ul: [ "Unpack into names rather than reading `pair[0]` and `pair[1]`.", "Use `_` for a value you will not use: `name, _ = pair`.", "Test `in` against a set when you ask many times.", "Print `sorted(a_set)`, so the output is the same every run." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Best and worst* and *Two clubs*." ] },
      page("Quick reference"),
      { table: { head: ["C#", "Python"], rows: [["`(1, \"a\")`", "`(1, \"a\")`"], ["`var (x, y) = p;`", "`x, y = p`"], ["`new HashSet<int>()`", "`set()`"], ["`s.Add(x)`", "`s.add(x)`"], ["`s.Remove(x)`", "`s.discard(x)`"], ["`s.Contains(x)`", "`x in s`"], ["`UnionWith`", "`a | b`"], ["`IntersectWith`", "`a & b`"], ["`ExceptWith`", "`a - b`"]] } }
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
      { q: "Why is `in` quick on a set?", opts: ["It keeps the items sorted", "It looks the value up by its hash", "It only checks the first few", "It remembers past answers"], ans: 1, why: "A set is a hash table, like HashSet." }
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
      call("mistake", "in looks at keys, not values", [ "`72 in marks` is `False` even if Ada's mark is 72.", "Use `72 in marks.values()`." ]),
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
      { q: "In what order does a dictionary print?", opts: ["In the order the keys were first added", "In alphabetical order of the keys", "In no fixed order, as in C#", "In order of the values"], ans: 0, why: "Python keeps insertion order." },
      { q: "`d.setdefault(\"a\", [])` when `a` exists…", opts: ["empties it", "returns a new list", "returns the old value", "raises an error"], ans: 2, why: "It only sets the default when the key is missing." }
    ]
  });

  K.add({ tasks: {
    "PY1.7-stock": { lesson: "PY1.7", title: "Stock check", tier: "warm-up", minutes: 10, concepts: ["py-dict", "py-dict-get"], requires: ["py-str", "py-for"],
      statement: ["The first line holds the stock as `item:count` pairs, split by spaces. Each later line asks about one item.", "For each question print `item count`, or `item not stocked`. An item with a count of 0 **is** stocked."],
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
})();

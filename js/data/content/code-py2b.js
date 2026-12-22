/* Kurenai OS — data/content/code-py2b.js
   Code · the Python path, part PY2 "Pythonic code", lessons 6–11
   (docs/code-plan.md §3.6, docs/python-plan.md).

   The same contract and the same helpers as code-py1a.js. The learner has
   met classes and dunder methods in PY2.4 and PY2.5 and nothing of C#'s
   units 7–9 is assumed: those are only pointed at. mypy cannot run in the
   app, so PY2.11 shows its commands beside the output it really printed
   (mypy 2.5.0). tools/py_diff.mjs holds every program to a plain python3. */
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

  K.add({ concepts: {
    "py-dataclass": { name: "Dataclasses", lesson: "PY2.6", about: "@dataclass writes the methods" },
    "py-frozen": { name: "Frozen dataclasses", lesson: "PY2.6", about: "frozen=True and replace" },
    "py-enum": { name: "Enums", lesson: "PY2.6", about: "a fixed set of named choices" }
  } });

  /* ================================================================
     PY2.6 Dataclasses and enums
     ================================================================ */
  K.lesson("PY2.6", {
    notes: [
      page("The problem it solves"),
      { ul: [ "Many classes only **hold data**: a book, a mark, a point.", "Each one needs the same three methods from PY2.4 and PY2.5: `__init__`, `__repr__` and `__eq__`. Writing them by hand is dull, and it is easy to miss a field.", "`@dataclass` writes them for you from a list of fields.", "An **enum** does a second job: it names a fixed set of choices, so a typo is an error and not a new choice." ] },
      page("Core idea"),
      run("book", "list the fields; the methods are written", P`
from dataclasses import dataclass

@dataclass
class Book:
    title: str
    author: str
    pages: int = 0

a = Book("Dune", "Herbert", 412)
b = Book("Dune", "Herbert", 412)
print(a)
print(a == b)
print(Book("Emma", author="Austen"))`),
      { ul: [ "Each `name: type` line is a **field**, in the order the constructor takes them.", "`= 0` gives a field a default.", "`print` shows every field, and `==` compares every field.", "`@dataclass` is a **decorator**: it takes the class below it and adds to it. PY2.10 shows how one works." ] },
      run("byhand", "what @dataclass wrote for you", P`
class Book:
    def __init__(self, title, pages=0):
        self.title = title
        self.pages = pages

    def __repr__(self):
        return f"Book(title={self.title!r}, pages={self.pages!r})"

    def __eq__(self, other):
        if other.__class__ is not self.__class__:
            return NotImplemented
        return (self.title, self.pages) == (other.title, other.pages)

print(Book("Dune", 412))
print(Book("Dune", 412) == Book("Dune", 412))`),
      run("level", "an enum names the choices", P`
from enum import Enum

class Level(Enum):
    LOW = 1
    MEDIUM = 2
    HIGH = 3

now = Level.MEDIUM
print(now)
print(now.name, now.value)
print(now is Level.MEDIUM)`),
      { ul: [ "`Level.LOW` is a **member**. It has a `name` (text) and a `value` (what you gave it).", "There is only ever one of each member, so `is` is the right test." ] },
      page("Rules"),
      { ul: [
        "No annotation, no field: a plain `pages = 0` is one value shared by the whole class.",
        "The types are **notes**. Nothing checks them when the program runs (PY2.11).",
        "Fields with a default come after fields without one.",
        "A list, dict or set default needs `field(default_factory=list)`, so each object gets its own.",
        "`==` is true only between two objects of the same class.",
        "An enum member never equals its value: `Level.LOW == 1` is `False`.",
        "Members are written in capitals, and cannot be changed."
      ] },
      run("factory", "a new list for every object", P`
from dataclasses import dataclass, field

@dataclass
class Basket:
    owner: str
    items: list = field(default_factory=list)

a = Basket("Ada")
b = Basket("Bo")
a.items.append("tea")
print(a)
print(b)`),
      page("Variations"),
      { h: "Objects that cannot change" },
      run("frozen", "frozen=True, and replace for a changed copy", P`
from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Point:
    x: int
    y: int

p = Point(2, 5)
q = replace(p, y=9)
print(p, q)
visits = {p: "home", q: "school"}
print(visits[Point(2, 5)])`),
      { ul: [ "A frozen object can be a dictionary key or go in a set. An ordinary dataclass cannot." ] },
      { h: "Sorting" },
      run("order", "order=True compares field by field", P`
from dataclasses import dataclass

@dataclass(order=True)
class Version:
    major: int
    minor: int

print(Version(3, 9) < Version(3, 14))
print(max([Version(2, 7), Version(3, 14), Version(3, 9)]))`),
      { h: "Checking the values" },
      run("post", "__post_init__ runs after the constructor", P`
from dataclasses import dataclass

@dataclass
class Mark:
    name: str
    score: int

    def __post_init__(self):
        if not 0 <= self.score <= 80:
            raise ValueError(f"score out of range: {self.score}")

    @property
    def percent(self):
        return round(self.score / 80 * 100)

print(Mark("Ada", 60).percent)
try:
    Mark("Bo", 95)
except ValueError as e:
    print("Refused:", e)`),
      { h: "To a dictionary, and so to JSON" },
      run("asdict", "asdict goes all the way down", P`
import json
from dataclasses import dataclass, asdict

@dataclass
class Item:
    name: str
    price: float

@dataclass
class Order:
    number: int
    items: list

order = Order(7, [Item("Tea", 2.5), Item("Cake", 3.0)])
print(asdict(order))
print(json.dumps(asdict(order.items[0])))`),
      { h: "Looping, and looking members up" },
      run("lookup", "( ) finds by value, [ ] by name", P`
from enum import Enum, auto

class Suit(Enum):
    CLUBS = auto()
    HEARTS = auto()
    SPADES = auto()

for suit in Suit:
    print(suit.value, suit.name.title())
print(Suit(2))
print(Suit["SPADES"])
print(len(Suit))`),
      { ul: [ "`auto()` numbers the members 1, 2, 3 when the values do not matter." ] },
      { h: "Members that are also text" },
      run("strenum", "a StrEnum member equals its text", P`
from enum import StrEnum

class Mode(StrEnum):
    FOCUS = "focus"
    REST = "rest"

print(Mode.FOCUS == "focus", f"mode={Mode.REST}")`),
      { h: "The two together" },
      run("both", "match on an enum field", P`
from dataclasses import dataclass
from enum import Enum

class Status(Enum):
    TODO = "to do"
    DONE = "done"

@dataclass
class Job:
    title: str
    status: Status = Status.TODO

for job in [Job("Essay"), Job("Notes", Status.DONE)]:
    match job.status:
        case Status.TODO:
            print("[ ]", job.title)
        case Status.DONE:
            print("[x]", job.title)`),
      page("Pitfalls"),
      { h: "The type first, as in C# — SyntaxError" },
      run("pit-type", "in Python the name comes first", P`
from dataclasses import dataclass

@dataclass
class Book:
    str title
    int pages`),
      { h: "A list as a default — ValueError" },
      run("pit-list", "Python stops you sharing one list", P`
from dataclasses import dataclass

@dataclass
class Basket:
    items: list = []`),
      { h: "A default before a field without one — TypeError" },
      run("pit-order", "put fields with defaults last", P`
from dataclasses import dataclass

@dataclass
class Book:
    pages: int = 0
    title: str`),
      { h: "No annotation, so no field" },
      run("pit-bare", "no error: pages is missing from the object", P`
from dataclasses import dataclass

@dataclass
class Book:
    title: str
    pages = 0

a = Book("Dune")
b = Book("Dune")
b.pages = 412
print(a, a == b)`),
      { h: "Changing a frozen object — FrozenInstanceError" },
      run("pit-frozen", "use replace instead", P`
from dataclasses import dataclass

@dataclass(frozen=True)
class Point:
    x: int
    y: int

p = Point(2, 5)
p.x = 3`),
      { h: "Comparing a member with its value" },
      run("pit-value", "no error, always False", P`
from enum import Enum

class Level(Enum):
    LOW = 1
    HIGH = 2

typed = 1
print(typed == Level.LOW)
print(Level(typed) is Level.LOW)`),
      page("Choosing"),
      { table: { head: ["You have", "Use"], rows: [["two values to return once", "a tuple"], ["keys only known at run time", "a `dict`"], ["a record with named fields", "`@dataclass`"], ["a record used as a key, or never changed", "`@dataclass(frozen=True)`"], ["one choice from a fixed list", "`Enum`"], ["a choice that is saved as text", "`StrEnum`"]] } },
      page("Connections"),
      { ul: [ "**Back:** PY2.4 classes; PY2.5 `__repr__` and `__eq__`, now written for you.", "**In C#:** a `record` (8.7) and an `enum` (7.9) do these jobs. A C# enum is a number underneath; a Python member is an object.", "**Next:** PY2.7 shares behaviour between classes." ] },
      page("Good practice"),
      { ul: [ "Reach for a dataclass before a dictionary when the fields are known.", "Freeze it unless you have a reason to change it.", "Use an enum, not a bare `\"done\"`: a misspelt member stops the program, a misspelt string does not." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Stock check* and *Parcel tracker*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["a data class", "`@dataclass` above `class`"], ["a field with a default", "`pages: int = 0`"], ["an empty list for each object", "`field(default_factory=list)`"], ["no changes allowed", "`@dataclass(frozen=True)`"], ["a changed copy", "`replace(p, y=9)`"], ["`<` and sorting", "`@dataclass(order=True)`"], ["a check on the values", "`def __post_init__(self):`"], ["a dictionary", "`asdict(obj)`"]] } },
      { table: { head: ["Enum", "Gives"], rows: [["`Level.LOW`", "the member"], ["`Level(1)`", "the member with that value"], ["`Level[\"LOW\"]`", "the member with that name"], ["`m.name`, `m.value`", "its two parts"], ["`for m in Level`", "each member, in order"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
from dataclasses import dataclass

@dataclass
class Pet:
    name: str
    legs: int = 4

print(Pet("Rex"))
print(Pet("Rex") == Pet("Rex", 4))`, why: "Every field is printed, and equal fields make equal objects.", concepts: ["py-dataclass"] },
        { id: "p2", src: P`
from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Seat:
    row: str
    number: int

a = Seat("B", 4)
b = replace(a, row="C")
print(a.row, b.row, b.number)`, why: "replace makes a new object and leaves the old one alone.", concepts: ["py-frozen"] },
        { id: "p3", src: P`
from enum import Enum

class Size(Enum):
    S = 10
    M = 20

print(Size(20).name)
print(Size.S == 10)`, why: "Size(20) looks a member up by value, but a member is not equal to its value.", concepts: ["py-enum"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so each team gets its own list.", src: P`
from dataclasses import dataclass, field

@dataclass
class Team:
    name: str
    players: list = @@

a = Team("Red")
a.players.append("Ada")
print(a.players, Team("Blue").players)`, out: "['Ada'] []", answer: "field(default_factory=list)", concepts: ["py-dataclass"] } ],
      bug: [ { id: "b1", q: "It should print that the light is red.", src: P`
from enum import Enum

class Light(Enum):
    RED = "red"
    GREEN = "green"

text = "red"
if text == Light.RED:
    print("Stop")
else:
    print("Go")`, out: "Stop", fixedText: "prints Stop", why: "A member never equals its value: compare Light(text) with Light.RED.", concepts: ["py-enum"] } ]
    },
    flashcards: [
      ["Which three methods does `@dataclass` write?", "`__init__`, `__repr__` and `__eq__`"],
      ["What makes a line in a dataclass a field?", "Its annotation: `name: type`."],
      ["An empty list as a field's default?", "`field(default_factory=list)`"],
      ["Change one field of a frozen dataclass?", "Make a copy: `replace(obj, field=value)`."],
      ["Where do you check a dataclass's values?", "In `__post_init__`."],
      ["`Level(2)` or `Level[\"LOW\"]`: which looks up by name?", "`Level[\"LOW\"]`; round brackets take a value."],
      ["How do you compare enum members?", "With `is`: there is one of each."]
    ],
    quiz: [
      { q: "What does `items: list = []` do in a dataclass?", opts: ["Shares one list between all objects", "Gives each object a new list", "Raises ValueError at once", "Raises an error on the first append"], ans: 2, why: "A dataclass refuses a list, dict or set as a default." },
      { q: "`pages: int` is given `\"many\"`. What happens?", opts: ["It is stored", "TypeError", "It is converted to 0", "ValueError"], ans: 0, why: "The types are notes; nothing checks them at run time." },
      { q: "Which can be a dictionary key?", opts: ["Any dataclass object", "One with order=True", "One with a list field", "One with frozen=True"], ans: 3, why: "Frozen makes it hashable, as long as its fields are." },
      { q: "`Level.LOW = 1`. What is `Level.LOW == 1`?", opts: ["True", "False", "An error", "It depends on auto()"], ans: 1, why: "An Enum member is its own object; its value is Level.LOW.value." }
    ]
  });

  /* ---------------- tasks ---------------- */
  K.add({ tasks: {
    "PY2.6-stock": { lesson: "PY2.6", title: "Stock check", tier: "warm-up", minutes: 12, concepts: ["py-dataclass"], requires: ["py-for", "py-str"],
      statement: ["Each line of input is an item, a price in pence and, sometimes, a count, split by commas. With no count there is **1**.", "Write a dataclass `Item` with `name`, `price` and `count` (default 1), and a method or property for its worth: price × count.", "Print each `Item` as Python prints it, then `Total: N` in pence."],
      starter: "import sys\nfrom dataclasses import dataclass\n\nclass Item:\n    pass\n",
      examples: [{ stdin: "Pen,120,3\nRuler,90", out: "Item(name='Pen', price=120, count=3)\nItem(name='Ruler', price=90, count=1)\nTotal: 450" }],
      hidden: [{ stdin: "Desk,9900", out: "Item(name='Desk', price=9900, count=1)\nTotal: 9900" }, { stdin: "Cup,250,0\nTea bag,5,80", out: "Item(name='Cup', price=250, count=0)\nItem(name='Tea bag', price=5, count=80)\nTotal: 400" }],
      rules: [uses(/^\s*@(dataclasses\.)?dataclass\b/m, "Let @dataclass write the methods."), avoid(/def\s+__(init|repr)__/, "No __init__ or __repr__ by hand: @dataclass writes them.", "byhand")],
      hints: ["The fields are three lines: name: str, price: int, count: int = 1.", "name, *numbers = line.strip().split(\",\") takes one or two numbers.", "Item(name, *[int(n) for n in numbers]) leaves count to its default when it is missing."],
      answer: P`
import sys
from dataclasses import dataclass

@dataclass
class Item:
    name: str
    price: int
    count: int = 1

    @property
    def worth(self):
        return self.price * self.count

total = 0
for line in sys.stdin:
    name, *numbers = line.strip().split(",")
    item = Item(name, *[int(n) for n in numbers])
    print(item)
    total += item.worth
print("Total:", total)` },
    "PY2.6-parcel": { lesson: "PY2.6", title: "Parcel tracker", tier: "core", minutes: 18, concepts: ["py-frozen", "py-enum"], requires: ["py-dataclass", "py-list"],
      statement: ["A parcel moves through `PACKED`, `SENT` and `DELIVERED`, in that order. It is a **frozen** dataclass `Parcel` with a `code` and a `status`, an enum member.", "The first line of input is the code. It starts as `PACKED`. Each line after it is a status in any case:", { ul: ["the **next** status: keep a changed copy in a history list;", "any other status: print `Cannot go from X to Y`, with the names in capitals;", "not a status at all: print `Unknown: ` and the text as it was typed."] }, "At the end print the history, one per line, as `code: STATUS`."],
      starter: "import sys\nfrom dataclasses import dataclass, replace\nfrom enum import Enum\n\ncode = input()\n",
      examples: [{ stdin: "KX7\nsent\nlost\npacked\ndelivered", out: "Unknown: lost\nCannot go from SENT to PACKED\nKX7: PACKED\nKX7: SENT\nKX7: DELIVERED" }],
      hidden: [{ stdin: "A1", out: "A1: PACKED" }, { stdin: "B2\ndelivered\nSent\nsent", out: "Cannot go from PACKED to DELIVERED\nCannot go from SENT to SENT\nB2: PACKED\nB2: SENT" }, { stdin: "C3\nSENT\nDelivered\nPacked", out: "Cannot go from DELIVERED to PACKED\nC3: PACKED\nC3: SENT\nC3: DELIVERED" }],
      rules: [uses(/frozen\s*=\s*True/, "Make Parcel frozen.", "frozen"), uses(/\bclass\s+\w+\s*\(\s*(enum\.)?(Str|Int)?Enum\s*\)/, "Name the statuses in an Enum.", "enum"), uses(/\breplace\s*\(/, "Make the changed copy with replace.", "replace")],
      hints: ["Number the members 1, 2, 3: the next one has a value one higher.", "Status[text.upper()] looks a name up, and raises KeyError when it is not a status.", "replace(parcel, status=new) makes the copy; append it to the history."],
      answer: P`
import sys
from dataclasses import dataclass, replace
from enum import Enum

class Status(Enum):
    PACKED = 1
    SENT = 2
    DELIVERED = 3

@dataclass(frozen=True)
class Parcel:
    code: str
    status: Status = Status.PACKED

history = [Parcel(input())]
for line in sys.stdin:
    text = line.strip()
    now = history[-1].status
    try:
        new = Status[text.upper()]
    except KeyError:
        print("Unknown:", text)
        continue
    if new.value == now.value + 1:
        history.append(replace(history[-1], status=new))
    else:
        print(f"Cannot go from {now.name} to {new.name}")
for parcel in history:
    print(f"{parcel.code}: {parcel.status.name}")` }
  } });

  /* ---------------- retrieval cards ---------------- */
  K.add({ cards: {
    "py26-print": { lesson: "PY2.6", kind: "predict", concepts: ["py-dataclass"], vary: function (r) {
      var w = pick(r, [["Film", "title", "minutes"], ["Song", "name", "seconds"], ["Route", "name", "km"]]), n = pick(r, NAMES), d = 1 + r(9), v = 10 + r(80), same = r(2);
      return { prompt: "What does this print?", src: "from dataclasses import dataclass\n\n@dataclass\nclass " + w[0] + ":\n    " + w[1] + ": str\n    " + w[2] + ": int = " + d + "\n\na = " + w[0] + "(\"" + n + "\", " + v + ")\nb = " + w[0] + "(\"" + n + "\"" + (same ? ", " + v : "") + ")\nprint(b)\nprint(a == b)", why: "print shows each field by name; == is true when every field is equal." }; } },
    "py26-list": { lesson: "PY2.6", kind: "write", concepts: ["py-dataclass"], vary: function (r) {
      var w = pick(r, [["Club", "members"], ["Playlist", "songs"], ["Trolley", "items"]]), a = pick(r, NAMES), b = pick(r, ["Max", "Noor", "Pip"]);
      function f(x, y) { return w[0] + "(name='" + x + "', " + w[1] + "=['" + y + "'])\n" + w[0] + "(name='" + x + "', " + w[1] + "=[])"; }
      return { prompt: "Write a dataclass `" + w[0] + "` with a text field `name` and a field `" + w[1] + "` that starts as an empty list of its own. Read two words, one per line. Make two objects named with the first word, append the second word to the first object's list, and print both.", starter: "from dataclasses import dataclass, field\n",
        cases: [{ stdin: a + "\n" + b, out: f(a, b) }, { stdin: "x\ny", out: f("x", "y") }], rules: [uses(/default_factory/, "Give each object its own list with default_factory.")],
        answer: "from dataclasses import dataclass, field\n\n@dataclass\nclass " + w[0] + ":\n    name: str\n    " + w[1] + ": list = field(default_factory=list)\n\nname = input()\nword = input()\na = " + w[0] + "(name)\nb = " + w[0] + "(name)\na." + w[1] + ".append(word)\nprint(a)\nprint(b)" }; } },
    "py26-replace": { lesson: "PY2.6", kind: "predict", concepts: ["py-frozen"], vary: function (r) {
      var x = 1 + r(20), y = 1 + r(20), d = 1 + r(9), f = pick(r, ["x", "y"]);
      return { prompt: "What does this print?", src: "from dataclasses import dataclass, replace\n\n@dataclass(frozen=True)\nclass Point:\n    x: int\n    y: int\n\np = Point(" + x + ", " + y + ")\nq = replace(p, " + f + "=p." + f + " + " + d + ")\nprint(p.x, p.y)\nprint(q.x, q.y)\nprint(p == Point(" + x + ", " + y + "))", why: "replace builds a new Point; p never changes." }; } },
    "py26-enum": { lesson: "PY2.6", kind: "write", concepts: ["py-enum"], vary: function (r) {
      var w = pick(r, [["Day", ["MON", "TUE", "WED"]], ["Level", ["EASY", "NORMAL", "HARD"]], ["Medal", ["BRONZE", "SILVER", "GOLD"]]]), i = r(3);
      function f(k) { return w[1][k] + "\n" + (k === 2 ? "last" : "not last"); }
      return { prompt: "Write an enum `" + w[0] + "` with " + w[1].map(function (m, k) { return "`" + m + "` = " + (k + 1); }).join(", ") + ". Read a whole number from 1 to 3, print the name of the member with that value, then `last` if it is `" + w[0] + "." + w[1][2] + "` and `not last` if it is not.", starter: "from enum import Enum\n",
        cases: [{ stdin: String(i + 1), out: f(i) }, { stdin: "3", out: f(2) }, { stdin: "1", out: f(0) }], rules: [uses(/class\s+\w+\s*\(\s*Enum\s*\)/, "Write it as an Enum.")],
        answer: "from enum import Enum\n\nclass " + w[0] + "(Enum):\n" + w[1].map(function (m, k) { return "    " + m + " = " + (k + 1); }).join("\n") + "\n\nm = " + w[0] + "(int(input()))\nprint(m.name)\nprint(\"last\" if m is " + w[0] + "." + w[1][2] + " else \"not last\")" }; } }
  } });
})();

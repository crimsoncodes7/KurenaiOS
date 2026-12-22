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
    "py-enum": { name: "Enums", lesson: "PY2.6", about: "a fixed set of named choices" },
    "py-inherit": { name: "Inheritance and super", lesson: "PY2.7", about: "class Savings(Account)" },
    "py-duck": { name: "Duck typing", lesson: "PY2.7", about: "the right methods are enough" },
    "py-abc": { name: "Abstract base classes", lesson: "PY2.7", about: "ABC and @abstractmethod" },
    "py-iter": { name: "Iterators", lesson: "PY2.8", about: "iter, next and StopIteration" },
    "py-yield": { name: "Generators and yield", lesson: "PY2.8", about: "a function that pauses" },
    "py-lazy": { name: "Lazy pipelines", lesson: "PY2.8", about: "one item at a time, used once" },
    "py-with-class": { name: "Context manager classes", lesson: "PY2.9", about: "__enter__ and __exit__" },
    "py-contextmanager": { name: "@contextmanager", lesson: "PY2.9", about: "try, yield, finally" },
    "py-closure": { name: "Closures", lesson: "PY2.10", about: "a function that remembers" },
    "py-decorator": { name: "Decorators", lesson: "PY2.10", about: "wrap a function with @" },
    "py-cache": { name: "cache and partial", lesson: "PY2.10", about: "functools: remember, or pre-fill" },
    "py-hints": { name: "Type hints", lesson: "PY2.11", about: "n: int and -> str" },
    "py-optional": { name: "X | None and narrowing", lesson: "PY2.11", about: "test for None first" },
    "py-mypy": { name: "Checking with mypy", lesson: "PY2.11", about: "find the mistake before the run" }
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

  /* ================================================================
     PY2.7 Inheritance and duck typing
     ================================================================ */
  K.lesson("PY2.7", {
    notes: [
      page("The problem it solves"),
      { ul: [ "A savings account is an account with one extra rule. Copying the whole class to add that rule means fixing every bug twice.", "**Inheritance** starts a new class from an old one: keep what fits, replace what does not.", "The other half of the lesson is that Python often needs no shared class at all. If an object has the method you call, the call works. That is **duck typing**: if it walks like a duck and quacks like a duck, treat it as a duck." ] },
      page("Core idea"),
      run("savings", "the base class goes in brackets", P`
class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount

    def describe(self):
        return f"{self.owner}: {self.balance}"

class Savings(Account):
    def __init__(self, owner, balance, rate):
        super().__init__(owner, balance)
        self.rate = rate

    def describe(self):
        return super().describe() + f" at {self.rate}%"

a = Savings("Ada", 100, 4)
a.deposit(50)
print(a.describe())
print(isinstance(a, Savings), isinstance(a, Account))`),
      { ul: [ "`Savings` gets `deposit` without writing it.", "It writes its own `describe`, and that one is used: it **overrides** the base's.", "`super()` reaches the base class's version, so you can add to it instead of repeating it.", "`isinstance(x, C)` is true for `C` and for anything built on `C`." ] },
      run("duck", "no shared class, and it still works", P`
class Dog:
    def speak(self):
        return "Woof"

class Robot:
    def speak(self):
        return "Beep"

for thing in [Dog(), Robot()]:
    print(thing.speak())`),
      { ul: [ "`Dog` and `Robot` are not related. The loop only needs a `speak` method.", "Python looks for the method when the line runs. In C# both would have to share an interface first." ] },
      page("Rules"),
      { ul: [
        "`class Savings(Account):` — the base goes in brackets. With none, the base is `object`.",
        "Any method can be overridden. There is no `virtual` and no `override`.",
        "If the new class has its own `__init__`, the base's does **not** run by itself. Call `super().__init__(...)`, first.",
        "If it has no `__init__`, it uses the base's.",
        "`super()` takes no `self`: write `super().describe()`.",
        "An **abstract** class says which methods its subclasses must write, and cannot be created itself."
      ] },
      run("abc", "ABC and @abstractmethod", P`
from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self):
        """Every shape must say its area."""

    def describe(self):
        return f"{type(self).__name__} of area {self.area()}"

class Square(Shape):
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side ** 2

print(Square(3).describe())
try:
    Shape()
except TypeError as e:
    print(e)`),
      { ul: [ "`describe` lives once, in the base, and calls whichever `area` the object has." ] },
      page("Variations"),
      { h: "Exact class, or any subclass" },
      run("types", "isinstance is nearly always the one you want", P`
class Animal:
    pass

class Cat(Animal):
    pass

tom = Cat()
print(isinstance(tom, Animal), type(tom) is Animal)
print(isinstance(5, (int, float)))
print(isinstance(True, int))`),
      { h: "Duck typing in the standard library" },
      run("write", "print only needs a write method", P`
class Shout:
    def __init__(self):
        self.parts = []

    def write(self, text):
        self.parts.append(text.upper())

out = Shout()
print("ready", 5, file=out)
print("go", file=out)
print("".join(out.parts), end="")`),
      { h: "Naming the methods you need: Protocol" },
      run("protocol", "a note for readers and for a type checker", P`
from typing import Protocol

class Speaker(Protocol):
    def speak(self): ...

class Parrot:
    def speak(self):
        return "Hello"

def greet(who: Speaker):
    print(who.speak())

greet(Parrot())`),
      { ul: [ "`Parrot` never mentions `Speaker`. Having `speak` is enough.", "Nothing is checked as the program runs; the checker in PY2.11 reads it.", "The `...` is a real value, used here as an empty body." ] },
      { h: "Holding one instead of being one" },
      run("compose", "composition: a Car has an Engine", P`
class Engine:
    def __init__(self, power):
        self.power = power

    def start(self):
        return f"{self.power} hp running"

class Car:
    def __init__(self, name, engine):
        self.name = name
        self.engine = engine

    def start(self):
        return f"{self.name}: {self.engine.start()}"

print(Car("Mini", Engine(100)).start())`),
      { h: "Your own error is a subclass" },
      run("error", "often with no body at all", P`
class BankError(Exception):
    pass

class NotEnough(BankError):
    pass

try:
    raise NotEnough("20 short")
except BankError as e:
    print(type(e).__name__, "-", e)`),
      page("Under the hood"),
      { ul: [
        "For `a.describe()` Python looks in the object, then its class, then each base in turn, and takes the first it finds.",
        "That order is the class's **MRO** (method resolution order).",
        "So `self.area()` inside a base method starts the search at the object's own class.",
        "A class may have several bases, `class C(A, B)`, and the MRO decides who wins: `A` before `B`."
      ] },
      run("mro", "the search order", P`
class Base:
    def hello(self):
        return "base"

class A(Base):
    def hello(self):
        return "A then " + super().hello()

class B(Base):
    def hello(self):
        return "B then " + super().hello()

class C(A, B):
    pass

print([c.__name__ for c in C.__mro__])
print(C().hello())`),
      { ul: [ "`super()` means \"the next one in the MRO\", which is why `A` hands over to `B` here." ] },
      page("Pitfalls"),
      { h: "C#'s colon for the base — SyntaxError" },
      run("pit-colon", "the base goes in brackets", P`
class Account:
    pass

class Savings : Account:
    pass`),
      { h: "Forgetting super().__init__ — AttributeError" },
      run("pit-super", "the base's __init__ never ran, so there is no owner", P`
class Account:
    def __init__(self, owner):
        self.owner = owner

class Savings(Account):
    def __init__(self, owner, rate):
        self.rate = rate

a = Savings("Ada", 4)
print(a.rate)
print(a.owner)`),
      { h: "Passing self to super() — TypeError" },
      run("pit-self", "self is already there", P`
class Account:
    def __init__(self, owner):
        self.owner = owner

class Savings(Account):
    def __init__(self, owner):
        super().__init__(self, owner)

Savings("Ada")`),
      { h: "A misspelt override" },
      run("pit-name", "no error: the base's method runs", P`
class Account:
    def describe(self):
        return "an account"

class Savings(Account):
    def descirbe(self):
        return "a savings account"

print(Savings().describe())`),
      { h: "A missing abstract method — TypeError" },
      run("pit-abstract", "found when you create one, not before", P`
from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self):
        pass

class Circle(Shape):
    def __init__(self, r):
        self.r = r

print("Defined")
Circle(2)`),
      { h: "Not a duck after all — AttributeError" },
      run("pit-duck", "duck typing fails at the call", P`
class Dog:
    def speak(self):
        return "Woof"

for thing in [Dog(), "a stone"]:
    print(thing.speak())`),
      page("Choosing"),
      { table: { head: ["When", "Use"], rows: [["B **is a** kind of A, and shares its code", "inheritance"], ["B **has an** A, or uses one", "composition"], ["you only call one or two methods", "duck typing"], ["others must fill in the missing methods", "`ABC`"], ["you want a checker to know what you call", "`Protocol`"]] } },
      page("Connections"),
      { ul: [ "**Back:** PY2.4 classes; PY2.1: `except` catches an error and every subclass of it, which is why exceptions come in families.", "**In C#:** 8.1–8.4 do this with `:`, `virtual`, `override`, `abstract` and interfaces, and the compiler checks it.", "**Next:** PY2.8. Anything with `__iter__` can be looped over: duck typing again." ] },
      page("Good practice"),
      { ul: [ "Keep the family shallow: one level is usually enough.", "Prefer holding an object to inheriting from it, unless \"is a\" is really true.", "Do not test the type before a call that would work anyway. Call it." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Tickets*, *Quiz marker* and *Tee*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["a subclass", "`class Savings(Account):`"], ["the base's constructor", "`super().__init__(owner)`"], ["the base's version of a method", "`super().describe()`"], ["\"is it one of these?\"", "`isinstance(x, Account)`"], ["an abstract class", "`class Shape(ABC):`"], ["a method subclasses must write", "`@abstractmethod` above `def`"], ["the search order", "`C.__mro__`"]] } },
      { table: { head: ["C#", "Python"], rows: [["`class B : A`", "`class B(A):`"], ["`: base(owner)`", "`super().__init__(owner)`"], ["`override`", "just write the method again"], ["`x is A`", "`isinstance(x, A)`"], ["`interface`", "duck typing, or `Protocol`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
class Drink:
    def name(self):
        return "drink"

    def label(self):
        return "A " + self.name()

class Tea(Drink):
    def name(self):
        return "tea"

print(Drink().label())
print(Tea().label())`, why: "label is found in the base, but self.name() starts the search at Tea.", concepts: ["py-inherit"] },
        { id: "p2", src: P`
class Queue:
    def __len__(self):
        return 3

class Song:
    def __len__(self):
        return 200

print([len(x) for x in [Queue(), Song(), "abc"]])`, why: "len works on anything with a __len__ method.", concepts: ["py-duck"] },
        { id: "p3", src: P`
from abc import ABC, abstractmethod

class Tool(ABC):
    @abstractmethod
    def use(self):
        pass

class Hammer(Tool):
    def use(self):
        return "bang"

print(Hammer().use())
try:
    Tool()
except TypeError:
    print("no")`, why: "Hammer fills in use, so it can be made; Tool cannot.", concepts: ["py-abc"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so the name is stored by the base class.", src: P`
class Person:
    def __init__(self, name):
        self.name = name

class Student(Person):
    def __init__(self, name, year):
        @@
        self.year = year

s = Student("Ada", 13)
print(s.name, s.year)`, out: "Ada 13", answer: "super().__init__(name)", concepts: ["py-inherit"] } ],
      bug: [ { id: "b1", q: "It should print both parts: Ada (admin).", src: P`
class User:
    def __init__(self, name):
        self.name = name

    def show(self):
        return self.name

class Admin(User):
    def show(self):
        return super().show + " (admin)"

print(Admin("Ada").show())`, out: "Ada (admin)", fixedText: "prints Ada (admin)", why: "super().show is the method itself; super().show() calls it.", concepts: ["py-inherit"] } ]
    },
    flashcards: [
      ["Make `B` a subclass of `A`?", "`class B(A):`"],
      ["Run the base's constructor?", "`super().__init__(...)`, with no `self`."],
      ["When does the base's `__init__` run by itself?", "Only when the subclass has no `__init__`."],
      ["What is duck typing?", "Using any object that has the method you call, whatever its class."],
      ["What stops an abstract class being created?", "`ABC` as its base, and an `@abstractmethod` not yet written."],
      ["`isinstance(x, A)` or `type(x) is A`?", "`isinstance`: it is true for subclasses too."],
      ["What is the MRO?", "The order Python searches a class and its bases for a method."]
    ],
    quiz: [
      { q: "A subclass writes `__init__` and never calls `super()`. Then…", opts: ["the base's runs first anyway", "the base's never runs", "Python raises an error at once", "the base's runs afterwards"], ans: 1, why: "Your `__init__` replaces the base's; calling it is up to you." },
      { q: "Where must `virtual` go in Python so a method can be overridden?", opts: ["Above the base's method", "Above the subclass's method", "On both", "Nowhere"], ans: 3, why: "Every method can be overridden." },
      { q: "A subclass leaves out an abstract method. When do you find out?", opts: ["When you create one", "When the class is defined", "When the method is called", "Never"], ans: 0, why: "The TypeError comes from trying to make the object." },
      { q: "`print(x, file=out)` needs `out` to…", opts: ["inherit from a file class", "be a real open file", "have a write method", "be registered with print first"], ans: 2, why: "That is duck typing: the method is all that matters." }
    ]
  });

  /* ================================================================
     PY2.8 Iterators and generators
     ================================================================ */
  K.lesson("PY2.8", {
    notes: [
      page("The problem it solves"),
      { ul: [ "A list holds everything at once. For a file of ten million lines that is slow, and it may not fit.", "Often you need one item, then the next, and never the whole.", "An **iterator** hands over one item at a time. A **generator** is the easy way to write one: an ordinary function with `yield` in it.", "You have used iterators all along: every `for` loop asks one for its items." ] },
      page("Core idea"),
      run("next", "iter gets an iterator, next takes one item", P`
names = ["Ada", "Bo"]
it = iter(names)
print(next(it))
print(next(it))
try:
    next(it)
except StopIteration:
    print("Nothing left")`),
      run("for", "what a for loop really does", P`
names = ["Ada", "Bo"]

for name in names:
    print(name)

it = iter(names)
while True:
    try:
        name = next(it)
    except StopIteration:
        break
    print(name)`),
      { ul: [ "`for` calls `iter` once, then `next` again and again.", "`StopIteration` is the signal for \"no more\". The loop catches it for you." ] },
      run("yield", "yield hands over a value and pauses", P`
def countdown(n):
    print("(start)")
    while n > 0:
        yield n
        print("(back again)")
        n -= 1
    print("(end)")

for x in countdown(2):
    print("got", x)`),
      { ul: [ "Follow the order. The function stops at `yield`, the loop body runs, then the function carries on from **where it stopped**, with its variables as they were.", "When the function ends, the loop ends." ] },
      page("Rules"),
      { ul: [
        "A function with `yield` anywhere in it is a **generator function**.",
        "Calling it runs **none** of its body. It gives you a generator, which starts at the first `next`.",
        "A list can be looped over many times. An iterator goes forwards **once**, and then it is used up.",
        "`next(it, default)` gives the default when nothing is left.",
        "A generator has no `len` and no `[0]`: nobody knows yet what is coming.",
        "`list(gen)` collects whatever is left."
      ] },
      run("once", "used up after one pass", P`
def evens(limit):
    for n in range(0, limit, 2):
        yield n

g = evens(7)
print(next(g))
print(list(g))
print(list(g))
print(next(g, "none"))`),
      page("Variations"),
      { h: "A generator in one line" },
      run("genexp", "a comprehension in round brackets", P`
words = ["tea", "sandwich", "cake"]
lengths = (len(w) for w in words)
print(next(lengths))
print(sum(len(w) for w in words))
print(any(len(w) > 5 for w in words))`),
      { ul: [ "As the only argument, it needs no second pair of brackets.", "`any` stops at the first match, so later words are never measured." ] },
      { h: "No end at all" },
      run("infinite", "take what you need with islice", P`
from itertools import islice

def doubles(n):
    while True:
        yield n
        n *= 2

print(list(islice(doubles(1), 8)))
for n in doubles(3):
    if n > 50:
        break
print(n)`),
      { h: "Handing on another iterable" },
      run("from", "yield from passes on each item", P`
def menu():
    yield "Menu"
    yield from ["tea", "cake"]
    yield from range(2)

print(list(menu()))`),
      { h: "A pipeline" },
      run("pipeline", "each stage pulls from the one before", P`
import sys

lines = (line.strip() for line in sys.stdin)
full = (line for line in lines if line)
marks = (int(line.split(",")[1]) for line in full)
print(max(marks))`, "Ada,72\n\nBo,91\nCy,64"),
      { ul: [ "Nothing is read until `max` asks. Then one line at a time goes through all three stages." ] },
      { h: "Ready-made: itertools" },
      run("itertools", "count, chain and groupby", P`
from itertools import chain, count, groupby

ids = count(100)
print(next(ids), next(ids))
print(list(chain([1, 2], (3, 4), "ab")))

words = ["cat", "tea", "ox", "bird", "pi"]
words.sort(key=len)
for size, group in groupby(words, key=len):
    print(size, list(group))`),
      { ul: [ "`groupby` groups **neighbours** with the same key, so sort by that key first." ] },
      { h: "Making your own class loop" },
      run("class", "__iter__ written as a generator", P`
class Playlist:
    def __init__(self, songs):
        self.songs = songs

    def __iter__(self):
        for i, song in enumerate(self.songs, start=1):
            yield f"{i}. {song}"

p = Playlist(["Rain", "Dawn"])
print(list(p))
print(list(p))`),
      page("Under the hood"),
      { ul: [
        "Something you can loop over, an **iterable**, has `__iter__`, which returns an iterator.",
        "An **iterator** has `__next__`, and its own `__iter__` returns itself.",
        "Each loop over a list asks for a **new** iterator, so it starts again. A generator is its own iterator, so it cannot.",
        "A paused generator keeps its variables and its place. It holds one item, however long the sequence."
      ] },
      run("proof", "one is new each time, the other is itself", P`
xs = [1, 2, 3]
print(iter(xs) is iter(xs))
g = (x for x in xs)
print(iter(g) is g)`),
      page("Pitfalls"),
      { h: "yield outside a function — SyntaxError" },
      run("pit-outside", "it belongs inside def", P`
for n in range(3):
    yield n`),
      { h: "Looping twice over one generator" },
      run("pit-twice", "no error: the second pass is empty", P`
marks = (int(w) for w in "72 48 91".split())
print(max(marks))
print(sum(marks))`),
      { h: "Calling the function and nothing happens" },
      run("pit-call", "the body never ran", P`
def greet(names):
    for name in names:
        print("Hello", name)
        yield name

greet(["Ada", "Bo"])
print("Done")`),
      { h: "Asking for its length — TypeError" },
      run("pit-len", "a generator does not know", P`
evens = (n for n in range(10) if n % 2 == 0)
print(len(evens))`),
      { h: "next with nothing left — StopIteration" },
      run("pit-empty", "give next a default", P`
big = (n for n in [3, 5, 8] if n > 10)
print(next(big))`),
      { h: "groupby without sorting" },
      run("pit-group", "tea turns up twice", P`
from itertools import groupby

orders = ["tea", "tea", "cake", "tea"]
for name, group in groupby(orders):
    print(name, len(list(group)))`),
      page("Choosing"),
      { table: { head: ["You need", "Use"], rows: [["the items more than once, or by position", "a list"], ["one pass over something long", "a generator"], ["a short filter fed to `sum`, `max`, `any`", "a generator expression"], ["the first few", "`islice(gen, n)`"], ["the first match", "`next(gen, None)`"]] } },
      page("Connections"),
      { ul: [ "**Back:** PY1.8 comprehensions; PY2.2, where a file gave you one line at a time. A file is an iterator.", "**In C#:** `IEnumerable` and `yield return` (9.11), and LINQ's deferred execution (9.10).", "**Next:** PY2.9 uses one `yield` to write a `with` block." ] },
      page("Good practice"),
      { ul: [ "`yield` items rather than building a list only to loop over it.", "Return a list when the caller will want it twice.", "Keep each stage of a pipeline to one job, with a name that says it." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Pairs of lines*, *First errors* and *Flatten*." ] },
      page("Quick reference"),
      { table: { head: ["Write", "Gives"], rows: [["`iter(xs)`", "an iterator over `xs`"], ["`next(it)`", "the next item, or StopIteration"], ["`next(it, None)`", "the next item, or `None`"], ["`yield x`", "hands over `x` and pauses"], ["`yield from xs`", "hands over each item of `xs`"], ["`(f(x) for x in xs)`", "a generator in one line"], ["`islice(gen, 5)`", "the first five"], ["`count(1)`", "1, 2, 3, … for ever"], ["`chain(a, b)`", "all of `a`, then all of `b`"], ["`groupby(xs, key=f)`", "runs of neighbours with the same key"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
it = iter("abcd")
next(it)
print(next(it))
print(list(it))`, why: "Two items are taken by next, and list collects the rest.", concepts: ["py-iter"] },
        { id: "p2", src: P`
def steps():
    print("one")
    yield 1
    print("two")
    yield 2

g = steps()
print("made")
print(next(g))`, why: "Making the generator runs nothing; next runs it as far as the first yield.", concepts: ["py-yield"] },
        { id: "p3", src: P`
def check(n):
    print("checking", n)
    return n > 1

print(any(check(n) for n in [1, 2, 3]))`, why: "any stops at 2, so 3 is never checked.", concepts: ["py-lazy"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so the generator hands over each square.", src: P`
def squares(n):
    for i in range(1, n + 1):
        @@ i * i

print(list(squares(4)))`, out: "[1, 4, 9, 16]", answer: "yield", concepts: ["py-yield"] } ],
      bug: [ { id: "b1", q: "It should print how many marks there are and their total: 3 211.", src: P`
marks = (int(w) for w in "72 48 91".split())
count = len(list(marks))
print(count, sum(marks))`, out: "3 211", fixedText: "prints 3 211", why: "list used the generator up, so sum had nothing. Make marks a list, with square brackets.", concepts: ["py-lazy"] } ]
    },
    flashcards: [
      ["What does a `for` loop call to get each item?", "`next`, on the iterator that `iter` gave it."],
      ["How does an iterator say it has finished?", "It raises `StopIteration`."],
      ["What does calling a generator function run?", "Nothing yet: the body starts at the first `next`."],
      ["What happens at `yield`?", "The value is handed over and the function pauses there."],
      ["Loop over a generator a second time?", "It is empty: a generator is used up once."],
      ["First match, or `None`?", "`next((x for x in xs if test(x)), None)`"],
      ["What must you do before `groupby`?", "Sort by the same key."]
    ],
    quiz: [
      { q: "`g = (n * n for n in range(10**9))` takes…", opts: ["almost no time or memory", "a gigabyte of memory", "several minutes to run", "an error: too many items"], ans: 0, why: "Nothing is worked out until something asks for an item." },
      { q: "Which makes a function a generator?", opts: ["Its name", "Returning a list", "A yield in its body", "A decorator above it"], ans: 2, why: "One yield anywhere is enough." },
      { q: "`next(it, 0)` on a finished iterator…", opts: ["raises StopIteration", "starts again from the first item", "returns None", "returns 0"], ans: 3, why: "The second argument is the default." },
      { q: "Why can you loop over a list twice?", opts: ["Lists are copied by for", "Each loop gets a new iterator", "The iterator goes back to the start by itself", "You cannot"], ans: 1, why: "iter(xs) makes a fresh one each time." }
    ]
  });

  /* ================================================================
     PY2.9 Context managers
     ================================================================ */
  K.lesson("PY2.9", {
    notes: [
      page("The problem it solves"),
      { ul: [ "Some things come in pairs: open and close, lock and unlock, change a setting and put it back.", "The second half is the one that gets forgotten, or skipped when an error jumps past it.", "`with` guarantees it. You have used it for files; this lesson shows how to make **your own** objects work with it.", "An object that works with `with` is a **context manager**." ] },
      page("Core idea"),
      run("class", "two methods: one going in, one coming out", P`
class Section:
    def __init__(self, name):
        self.name = name

    def __enter__(self):
        print("start", self.name)
        return self

    def __exit__(self, exc_type, exc, tb):
        print("end", self.name)

with Section("notes") as s:
    print("working on", s.name)
print("after")`),
      { ul: [ "`__enter__` runs first. What it **returns** is what `as` names.", "`__exit__` runs when the block ends, however it ends." ] },
      run("error", "an error does not skip the clean-up", P`
class Section:
    def __enter__(self):
        print("start")

    def __exit__(self, exc_type, exc, tb):
        print("end, because of", exc_type.__name__)

try:
    with Section():
        print("before")
        int("x")
        print("never printed")
except ValueError:
    print("caught outside")`),
      run("manager", "the same thing as one function", P`
from contextlib import contextmanager

@contextmanager
def section(name):
    print("start", name)
    try:
        yield name.upper()
    finally:
        print("end", name)

with section("notes") as title:
    print("working on", title)`),
      { ul: [ "Before the `yield` is the way in; after it is the way out.", "The value you `yield` is what `as` names.", "`finally` makes the way out run after an error too.", "This is a generator (PY2.8) that yields exactly once." ] },
      page("Rules"),
      { ul: [
        "`__enter__(self)` takes nothing else. Return `self`, or whatever the block should use.",
        "`__exit__(self, exc_type, exc, tb)` takes three things about the error: its class, the error itself and its traceback. All three are `None` when the block ended well.",
        "If `__exit__` returns something true, the error is **swallowed** and the program goes on after the block.",
        "If it returns nothing, the error carries on outwards. That is what you want nearly every time.",
        "`return`, `break` and `continue` inside the block also run `__exit__`.",
        "Several managers are entered left to right, and left in the **opposite** order."
      ] },
      run("args", "the three arguments", P`
class Watch:
    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc, tb):
        if exc_type is None:
            print("ended well")
        else:
            print(exc_type.__name__, "-", exc)
        return exc_type is ZeroDivisionError

with Watch():
    print(6 / 3)
with Watch():
    print(6 / 0)
print("still running")`),
      page("Variations"),
      { h: "Change something, then put it back" },
      run("restore", "the caller's setting is safe", P`
from contextlib import contextmanager

settings = {"theme": "dawn", "size": 12}

@contextmanager
def using(**changes):
    before = dict(settings)
    settings.update(changes)
    try:
        yield settings
    finally:
        settings.clear()
        settings.update(before)

with using(size=20):
    print(settings)
print(settings)`),
      { h: "Several at once" },
      run("several", "last in, first out", P`
from contextlib import contextmanager

@contextmanager
def door(name):
    print("open", name)
    try:
        yield
    finally:
        print("close", name)

with door("outer"), door("inner"):
    print("inside")`),
      { h: "Ignoring one kind of error" },
      run("suppress", "suppress, instead of try … except … pass", P`
from contextlib import suppress
from pathlib import Path

with suppress(FileNotFoundError):
    Path("old.txt").unlink()
    print("deleted")
print("carry on")`),
      { ul: [ "The rest of the block is skipped, just as in a `try`." ] },
      { h: "Catching what is printed" },
      run("redirect", "redirect_stdout sends print somewhere else", P`
import io
from contextlib import redirect_stdout

def report():
    print("Total: 5")

page = io.StringIO()
with redirect_stdout(page):
    report()
print("Caught:", page.getvalue().strip())`),
      { h: "Leaving early" },
      run("return", "return still runs the way out", P`
from contextlib import contextmanager

@contextmanager
def logged(name):
    print("->", name)
    try:
        yield
    finally:
        print("<-", name)

def find(items, wanted):
    with logged("find"):
        for i, item in enumerate(items):
            if item == wanted:
                return i

print(find(["tea", "cake"], "cake"))`),
      page("Under the hood"),
      { ul: [ "`with` is short for a `try` you would have to get right every time.", "The way in is **outside** the `try`: if `__enter__` fails, there is nothing to clean up, so `__exit__` does not run." ] },
      run("longhand", "roughly what with does", P`
class Section:
    def __enter__(self):
        print("start")
        return self

    def __exit__(self, exc_type, exc, tb):
        print("end")

manager = Section()
s = manager.__enter__()
try:
    print("inside")
except BaseException as e:
    if not manager.__exit__(type(e), e, e.__traceback__):
        raise
else:
    manager.__exit__(None, None, None)`),
      page("Pitfalls"),
      { h: "Leaving out as — SyntaxError" },
      run("pit-as", "the name comes after as", P`
with open("notes.txt") f:
    print(f.read())`),
      { h: "No try and finally round the yield" },
      run("pit-finally", "the error skipped the clean-up: no \"close\"", P`
from contextlib import contextmanager

@contextmanager
def door():
    print("open")
    yield
    print("close")

try:
    with door():
        int("x")
except ValueError:
    print("caught")`),
      { h: "__enter__ returns nothing — AttributeError" },
      run("pit-enter", "as names None", P`
class Section:
    def __init__(self, name):
        self.name = name

    def __enter__(self):
        print("start")

    def __exit__(self, exc_type, exc, tb):
        print("end")

with Section("notes") as s:
    print(s.name)`),
      { h: "__exit__ without its three arguments — TypeError" },
      run("pit-exit", "it fails only on the way out", P`
class Section:
    def __enter__(self):
        return self

    def __exit__(self):
        print("end")

with Section():
    print("inside")`),
      { h: "Returning True hides every error" },
      run("pit-true", "no error, and no answer", P`
class Quiet:
    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc, tb):
        return True

total = 0
with Quiet():
    total = 5 + "5"
print("Total:", total)`),
      { h: "Forgetting @contextmanager — TypeError" },
      run("pit-decorator", "a plain generator is not a context manager", P`
def door():
    print("open")
    yield
    print("close")

with door():
    print("inside")`),
      page("Choosing"),
      { table: { head: ["You need", "Use"], rows: [["a simple before and after", "`@contextmanager`"], ["an object with other methods too", "a class with `__enter__` and `__exit__`"], ["to look at the error, or swallow some", "a class"], ["to ignore one known error", "`suppress`"], ["clean-up in one place only", "plain `try … finally`"]] } },
      page("Connections"),
      { ul: [ "**Back:** PY2.2 used `with` on files; PY2.1 `try … finally`; PY2.8 `yield`.", "**In C#:** a file you `Close` in a `finally` (6.4) is the same promise; `using` and `IDisposable` make it automatic. `Dispose` is not told about the error; `__exit__` is.", "**Next:** PY2.10 explains the `@` line." ] },
      page("Good practice"),
      { ul: [ "Put `try` and `finally` round the `yield` every time.", "Swallow only the errors you named, never all of them.", "Keep the block short: only what needs the open thing goes inside." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Tags* and *All or nothing*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["the way in", "`def __enter__(self): … return self`"], ["the way out", "`def __exit__(self, exc_type, exc, tb):`"], ["to swallow an error", "`return True` from `__exit__`"], ["one from a function", "`@contextmanager`, then `try: yield` and `finally:`"], ["two at once", "`with a() as x, b() as y:`"], ["to ignore an error", "`with suppress(KeyError):`"], ["to catch printed text", "`with redirect_stdout(io.StringIO()) as out:`"]] } },
      { table: { head: ["The block…", "`exc_type` is", "Then"], rows: [["ends normally", "`None`", "carries on"], ["raises, and `__exit__` returns nothing", "the error's class", "the error carries on outwards"], ["raises, and `__exit__` returns `True`", "the error's class", "carries on after the block"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
class Box:
    def __enter__(self):
        print("in")
        return 5

    def __exit__(self, exc_type, exc, tb):
        print("out")

with Box() as b:
    print(b + 1)`, why: "as names what __enter__ returned, not the Box.", concepts: ["py-with-class"] },
        { id: "p2", src: P`
from contextlib import contextmanager

@contextmanager
def tag(name):
    print("<" + name + ">")
    yield
    print("</" + name + ">")

with tag("b"), tag("i"):
    print("hi")`, why: "The last one entered is the first one left.", concepts: ["py-contextmanager"] },
        { id: "p3", src: P`
from contextlib import suppress

with suppress(KeyError):
    print("a")
    {}["x"]
    print("b")
print("c")`, why: "The error ends the block; suppress only stops it going further.", concepts: ["py-with-class"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so `bye` is printed even after the error.", src: P`
from contextlib import contextmanager

@contextmanager
def visit():
    print("hello")
    try:
        yield
    @@:
        print("bye")

try:
    with visit():
        raise ValueError
except ValueError:
    print("caught")`, out: "hello\nbye\ncaught", answer: "finally", concepts: ["py-contextmanager"] } ],
      bug: [ { id: "b1", q: "It should print start, then Ada, then end.", src: P`
class Session:
    def __init__(self, user):
        self.user = user

    def __enter__(self):
        print("start")

    def __exit__(self, exc_type, exc, tb):
        print("end")

with Session("Ada") as s:
    print(s.user)`, out: "start\nAda\nend", fixedText: "prints start, Ada, end", why: "__enter__ must return self for as to name the session.", concepts: ["py-with-class"] } ]
    },
    flashcards: [
      ["Which two methods make a context manager?", "`__enter__` and `__exit__`"],
      ["What does `as x` name?", "Whatever `__enter__` returned."],
      ["What are `__exit__`'s arguments after a block with no error?", "`None`, three times."],
      ["How does `__exit__` swallow an error?", "It returns something true."],
      ["In `@contextmanager`, what goes round the `yield`?", "`try` and `finally`"],
      ["`with a(), b():` — which is left first?", "`b`, the last one entered."],
      ["Ignore a missing file in one line?", "`with suppress(FileNotFoundError):`"]
    ],
    quiz: [
      { q: "A `return` runs inside a `with` block. `__exit__`…", opts: ["is skipped", "runs before it returns", "runs only if there was an error", "must be called by hand"], ans: 1, why: "However the block is left, `__exit__` runs." },
      { q: "`__exit__` has no return statement and the block raised ValueError. Next…", opts: ["the ValueError carries on", "the program goes on after the block", "the block runs again", "a TypeError is raised instead"], ans: 0, why: "It returned None, which is false, so nothing was swallowed." },
      { q: "`@contextmanager` needs a function that…", opts: ["returns self", "takes three arguments", "has no arguments", "yields once"], ans: 3, why: "The yield splits the way in from the way out." },
      { q: "`__enter__` itself raises an error. Does `__exit__` run?", opts: ["Yes, always", "Only with finally", "No", "Only if it returns True"], ans: 2, why: "The block was never entered, so there is nothing to leave." }
    ]
  });

  /* ================================================================
     PY2.10 Closures and decorators
     ================================================================ */
  K.lesson("PY2.10", {
    notes: [
      page("The problem it solves"),
      { ul: [ "You want ten functions to count their calls, or check who is asking, or try again after an error.", "Pasting the same lines into all ten is slow, and hides what each one is for.", "A **decorator** puts that code in one place and adds it with one line, `@counted`, above each function.", "It rests on two ideas: a function is a **value**, and an inner function **remembers** the names around it." ] },
      page("Core idea"),
      run("values", "a function is a value like any other", P`
def shout(text):
    return text.upper() + "!"

f = shout
print(f("hi"))

tools = {"shout": shout, "length": len}
for name, tool in tools.items():
    print(name, tool("tea"))`),
      { ul: [ "`shout` is the function; `shout(\"hi\")` calls it. Leave the brackets off to pass it around." ] },
      run("closure", "the inner function remembers count", P`
def make_counter():
    count = 0

    def step():
        nonlocal count
        count += 1
        return count

    return step

a = make_counter()
b = make_counter()
print(a(), a(), a())
print(b())`),
      { ul: [ "`make_counter` has finished, but `step` still has its `count`. That is a **closure**.", "Each call to `make_counter` makes a new `count`, so `a` and `b` are separate." ] },
      run("byhand", "a decorator takes a function and returns another", P`
def polite(func):
    def wrapper(name):
        return "Please, " + func(name)
    return wrapper

def ask(name):
    return "pass the salt, " + name

ask = polite(ask)
print(ask("Bo"))

@polite
def order(name):
    return "bring tea, " + name

print(order("Cy"))`),
      { ul: [ "`@polite` above `def order` means exactly `order = polite(order)` after it.", "The name `order` now points at `wrapper`, which calls the original inside." ] },
      page("Rules"),
      { ul: [
        "An inner function can **read** the outer names freely.",
        "To **move** an outer name with `=` or `+=`, say `nonlocal name` first. Changing a list in place needs nothing.",
        "A closure keeps the **name**, not the value it had. It looks when it is called.",
        "A wrapper takes `*args, **kwargs` and passes them on, so it fits any function.",
        "A wrapper must **return** what the function returned.",
        "Put `@functools.wraps(func)` on the wrapper, so the function keeps its own name and docstring."
      ] },
      run("general", "the shape to copy", P`
from functools import wraps

def logged(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        print("calling", func.__name__, args, kwargs)
        result = func(*args, **kwargs)
        print("returned", result)
        return result
    return wrapper

@logged
def price(item, count=1):
    """Price in pence."""
    return len(item) * 100 * count

total = price("tea", count=2)
print(total, price.__name__, "-", price.__doc__)`),
      page("Variations"),
      { h: "A function made to order" },
      run("maker", "the closure keeps the rate", P`
def taxed(rate):
    def add(pence):
        return pence + pence * rate // 100
    return add

food = taxed(0)
books = taxed(20)
print(food(500), books(500))`),
      { h: "A decorator with its own argument" },
      run("repeat", "one more layer: repeat(3) returns the decorator", P`
from functools import wraps

def repeat(times):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            for _ in range(times):
                result = func(*args, **kwargs)
            return result
        return wrapper
    return decorator

@repeat(3)
def knock():
    print("knock")

knock()`),
      { h: "More than one" },
      run("stack", "the nearest to def goes on first", P`
def bold(func):
    def wrapper():
        return "<b>" + func() + "</b>"
    return wrapper

def italic(func):
    def wrapper():
        return "<i>" + func() + "</i>"
    return wrapper

@bold
@italic
def word():
    return "tea"

print(word())`),
      { h: "Remembering answers: cache" },
      run("cache", "each question is worked out once", P`
from functools import cache

calls = 0

@cache
def fib(n):
    global calls
    calls += 1
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(30))
print("worked out", calls, "times")
fib(30)
print("still", calls)`),
      { ul: [ "Without `@cache`, `fib(30)` would take over two million calls." ] },
      { h: "Filling in an argument early: partial" },
      run("partial", "a new function with some arguments set", P`
from functools import partial

binary = partial(int, base=2)
print(binary("1010"), binary("11"))

row = partial(print, sep=" | ")
row("Ada", 72)`),
      { h: "Signing functions up" },
      run("register", "a decorator may return the function unchanged", P`
commands = {}

def command(func):
    commands[func.__name__] = func
    return func

@command
def greet(who):
    return f"Hello {who}"

@command
def leave(who):
    return f"Bye {who}"

print(sorted(commands))
print(commands["leave"]("Ada"))`),
      page("Under the hood"),
      { ul: [
        "`def` is a statement that runs. A decorator runs **then**, once, not at each call.",
        "The names a closure keeps live in small **cells** shared by the outer and inner functions.",
        "Without `wraps`, the function you see is the wrapper, name and all."
      ] },
      run("when", "at def time, and what wraps saves", P`
def tag(func):
    print("decorating", func.__name__)
    def wrapper():
        return func()
    return wrapper

@tag
def tea():
    return "tea"

print("defined")
print(tea.__name__)

def outer(x):
    return lambda: x

print(outer(5).__closure__[0].cell_contents)`),
      page("Pitfalls"),
      { h: "nonlocal on a name at file level — SyntaxError" },
      run("pit-nonlocal", "nonlocal is for an outer function; the file's own names need global", P`
count = 0

def step():
    nonlocal count
    count += 1

step()`),
      { h: "Forgetting nonlocal — UnboundLocalError" },
      run("pit-local", "+= makes count local to step", P`
def make_counter():
    count = 0
    def step():
        count += 1
        return count
    return step

print(make_counter()())`),
      { h: "Functions made in a loop" },
      run("pit-loop", "all three share one n; n=n keeps each value", P`
late = []
for n in [1, 2, 3]:
    late.append(lambda x: x * n)
print([f(10) for f in late])

fixed = []
for n in [1, 2, 3]:
    fixed.append(lambda x, n=n: x * n)
print([f(10) for f in fixed])`),
      { h: "The wrapper returns nothing" },
      run("pit-return", "no error: the answer is lost", P`
def logged(func):
    def wrapper(*args):
        print("calling")
        func(*args)
    return wrapper

@logged
def add(a, b):
    return a + b

print(add(2, 3))`),
      { h: "Leaving off a decorator's brackets — TypeError" },
      run("pit-brackets", "knock was taken as times", P`
def repeat(times):
    def decorator(func):
        def wrapper():
            for _ in range(times):
                func()
        return wrapper
    return decorator

@repeat
def knock():
    print("knock")

knock()`),
      { h: "cache needs arguments it can look up — TypeError" },
      run("pit-cache", "pass a tuple, not a list", P`
from functools import cache

@cache
def total(marks):
    return sum(marks)

print(total((1, 2, 3)))
print(total([1, 2, 3]))`),
      page("Choosing"),
      { table: { head: ["You need", "Use"], rows: [["one remembered value", "a closure"], ["several, with several methods", "a class (PY2.4)"], ["the same extra step on many functions", "a decorator"], ["a before and after round a few lines", "a context manager (PY2.9)"], ["the same questions asked again and again", "`@cache`"], ["a function with an argument filled in", "`partial`"]] } },
      page("Connections"),
      { ul: [ "**Back:** PY1.9 `*args` and `**kwargs`; `@property`, `@dataclass` and `@contextmanager` are all decorators.", "**In C#:** lambdas capture names the same way (9.4), but a `foreach` makes a new variable each time round, so the loop trap is only in its `for` loops. C#'s `[Attributes]` look like `@` but only label; a decorator **runs**.", "**Next:** PY2.11 says what a function takes and returns.", "**Later:** PY3.4's test fixtures are made with a decorator." ] },
      page("Good practice"),
      { ul: [ "Always use `wraps`: errors and help then show the real name.", "Do not cache a function that prints, reads a file or changes anything: the second call would skip it.", "Two decorators on one function is plenty." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Tills*, *Try again* and *Ways up the stairs*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["to pass a function", "its name, with no brackets"], ["to move an outer function's name", "`nonlocal count`"], ["to decorate", "`@logged` above `def`"], ["the same, by hand", "`f = logged(f)`"], ["to keep the name and docstring", "`@wraps(func)` on the wrapper"], ["a wrapper for any function", "`def wrapper(*args, **kwargs):`"], ["to remember answers", "`@cache`"], ["to remember only the last 100", "`@lru_cache(maxsize=100)`"], ["to fill in an argument", "`partial(int, base=2)`"], ["each value in a loop", "`lambda x, n=n: x * n`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
def keeper():
    items = []
    def add(x):
        items.append(x)
        return len(items)
    return add

a = keeper()
a("tea")
print(a("cake"))
print(keeper()("pie"))`, why: "Each call to keeper makes a new list, and add keeps hold of its own.", concepts: ["py-closure"] },
        { id: "p2", src: P`
def star(func):
    def wrapper(x):
        return "*" + func(x) + "*"
    return wrapper

@star
@star
def low(x):
    return x.lower()

print(low("TEA"))`, why: "The function is wrapped twice, so there are two stars on each side.", concepts: ["py-decorator"] },
        { id: "p3", src: P`
from functools import cache

@cache
def square(n):
    print("working")
    return n * n

print(square(4))
print(square(4))`, why: "The second call finds the answer and never runs the body.", concepts: ["py-cache"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so the counter can move.", src: P`
def counter():
    n = 0
    def step():
        @@ n
        n += 1
        return n
    return step

c = counter()
c()
print(c())`, out: "2", answer: "nonlocal", concepts: ["py-closure"] } ],
      bug: [ { id: "b1", q: "It should print 12.", src: P`
def doubled(func):
    def wrapper(*args):
        result = func(*args)
        result * 2
    return wrapper

@doubled
def add(a, b):
    return a + b

print(add(2, 4))`, out: "12", fixedText: "prints 12", why: "The wrapper worked the answer out but never returned it.", concepts: ["py-decorator"] } ]
    },
    flashcards: [
      ["What is a closure?", "An inner function that keeps using the names of the function it was made in."],
      ["Change an outer function's `count` from inside?", "Say `nonlocal count` first."],
      ["What does `@logged` above `def f` mean?", "`f = logged(f)`"],
      ["Why does a wrapper take `*args, **kwargs`?", "So it fits a function with any parameters."],
      ["What does `@wraps(func)` save?", "The original's name and docstring."],
      ["When does a decorator run?", "Once, when the `def` runs."],
      ["What must a cached function's arguments be?", "Hashable: a tuple, not a list."]
    ],
    quiz: [
      { q: "`@a` is above `@b`, above `def f`. This is…", opts: ["`f = b(a(f))`", "`f = a(b(f))`", "`f = a(f) + b(f)`", "`f = a(f)`, then b is ignored"], ans: 1, why: "The nearest to def goes on first." },
      { q: "Three lambdas are made in a loop over `n`. Called later, they use…", opts: ["the last n", "the n each was made with", "the first n", "0"], ans: 0, why: "They share one n and look at it when they are called." },
      { q: "`@repeat(3)`: what must `repeat(3)` return?", opts: ["The number 3", "The result of calling the function", "A decorator", "None"], ans: 2, why: "Python then hands the function to whatever repeat(3) gave back." },
      { q: "Which function is safe to `@cache`?", opts: ["One that prints a receipt", "One that reads the next line of input", "One that adds to a list", "One that only works out a number"], ans: 3, why: "The cached call skips the body, so nothing but the answer may matter." }
    ]
  });

  /* ================================================================
     PY2.11 Type hints and mypy
     (each `$ mypy` block is what mypy 2.5.0 printed for the program
     directly above it, saved as main.py)
     ================================================================ */
  function sh(cap, src) { return { code: { lang: "text", cap: cap, src: src } }; }
  K.lesson("PY2.11", {
    notes: [
      page("The problem it solves"),
      { ul: [ "C# will not build a program that passes text where a number belongs. Python runs it, and it fails later, or quietly gives a wrong answer.", "**Type hints** say what a function takes and returns.", "A **checker** such as mypy reads the hints and lists the mistakes without running anything.", "You get much of what C#'s compiler gave you, and you choose how much of it you want." ] },
      page("Core idea"),
      run("hints", ": type after a name, -> type for the result", P`
def average(marks: list[int]) -> float:
    return sum(marks) / len(marks)

ages: dict[str, int] = {"Ada": 17}
name = "Ada"
print(average([72, 48, 90]), ages[name])`),
      sh("the checker is happy", "$ mypy main.py\nSuccess: no issues found in 1 source file"),
      { ul: [ "`marks: list[int]` reads \"marks is a list of ints\".", "`-> float` is what comes back.", "`name` needs no hint: the checker sees that `\"Ada\"` is text." ] },
      run("nocheck", "Python itself ignores the hints", P`
def double(n: int) -> int:
    return n * 2

print(double(21))
print(double("ab"))`),
      sh("mypy does not", "$ mypy main.py\nmain.py:5: error: Argument 1 to \"double\" has incompatible type \"str\"; expected \"int\"  [arg-type]\nFound 1 error in 1 file (checked 1 source file)"),
      { ul: [ "The program runs and prints `abab`. **Nothing is checked at run time.**", "mypy names the line, says what is wrong, and gives the kind of error in brackets.", "mypy cannot run inside this app. The blocks marked `$` show what it printed on a computer." ] },
      page("Rules"),
      { ul: [
        "A parameter: `name: type`. With a default: `count: int = 1`.",
        "The result: `-> type` before the colon. A function that returns nothing is `-> None`.",
        "Collections say what they hold: `list[int]`, `set[str]`, `dict[str, int]`, `tuple[str, int]`.",
        "`int | None` means \"an int, or None\". It is C#'s `int?`.",
        "Before you use such a value, **test for `None`**. After the test, the checker knows better: that is **narrowing**.",
        "An empty collection needs a hint, as there is nothing to guess from: `names: list[str] = []`.",
        "A function with **no** hints is not checked inside. You can add them one function at a time."
      ] },
      run("maybe", "it works today, and will not when nobody is found", P`
def find(names: list[str], wanted: str) -> int | None:
    for i, name in enumerate(names):
        if name == wanted:
            return i
    return None

place = find(["Ada", "Bo"], "Bo")
print("Place", place + 1)`),
      sh("the None you forgot", "$ mypy main.py\nmain.py:8: error: Unsupported operand types for + (\"None\" and \"int\")  [operator]\nmain.py:8: note: Left operand is of type \"int | None\"\nFound 1 error in 1 file (checked 1 source file)"),
      run("narrow", "after the test, place is an int", P`
def find(names: list[str], wanted: str) -> int | None:
    for i, name in enumerate(names):
        if name == wanted:
            return i
    return None

for wanted in ["Bo", "Zed"]:
    place = find(["Ada", "Bo"], wanted)
    if place is None:
        print(wanted, "is not here")
    else:
        print(wanted, "is at place", place + 1)`),
      sh("fixed", "$ mypy main.py\nSuccess: no issues found in 1 source file"),
      page("Variations"),
      { h: "Functions and anything you can loop over" },
      run("callable", "Callable[[what it takes], what it returns]", P`
from collections.abc import Callable, Iterable

def total(items: Iterable[str], price: Callable[[str], int]) -> int:
    return sum(price(item) for item in items)

print(total(["tea", "cake"], len))
print(total({"tea": 1, "pie": 2}, lambda item: 100))`),
      { ul: [ "`Iterable[str]` accepts a list, a set, a dictionary's keys or a generator. Take the loosest type you can work with." ] },
      { h: "A short name for a long type" },
      run("alias", "type makes an alias", P`
type Marks = dict[str, list[int]]

def best(marks: Marks) -> dict[str, int]:
    return {name: max(ms) for name, ms in marks.items()}

print(best({"Ada": [72, 91], "Bo": [48, 64]}))`),
      { h: "A dictionary with known keys" },
      run("typed", "TypedDict: still a plain dict when it runs", P`
from typing import TypedDict

class Song(TypedDict):
    title: str
    seconds: int

a: Song = {"title": "Rain", "seconds": 201}
b: Song = {"title": "Dawn"}
print(a["seconds"], len(b))`),
      sh("the key that is not there", "$ mypy main.py\nmain.py:8: error: Missing key \"seconds\" for TypedDict \"Song\"  [typeddict-item]\nFound 1 error in 1 file (checked 1 source file)"),
      { h: "One function for every type: generics" },
      run("generic", "[T] says the types must match, whatever they are", P`
def first[T](items: list[T]) -> T | None:
    return items[0] if items else None

number = first([5, 6])
word = first(["tea", "cake"])
print(number, word, first([]))`),
      { ul: [ "`T` stands for a type chosen at each call: give it a `list[str]` and it returns `str | None`." ] },
      { h: "Any: stop checking here" },
      run("any", "what json.loads gives back is Any", P`
import json
from typing import Any

data: Any = json.loads('{"name": "Ada", "mark": 72}')
mark: int = data["mark"]
print(mark + 1)`),
      { ul: [ "The checker allows everything on an `Any`. Give the value a real type as soon as you can, as `mark` does." ] },
      { h: "A little at a time: gradual typing" },
      run("gradual", "no hints on add, so nothing inside it is checked", P`
def add(a, b):
    return a + b

def show(n: int) -> None:
    print("n is", n)

show(add(2, 3))`),
      sh("--strict asks for hints everywhere", "$ mypy main.py\nSuccess: no issues found in 1 source file\n\n$ mypy --strict main.py\nmain.py:1: error: Function is missing a type annotation  [no-untyped-def]\nmain.py:7: error: Call to untyped function \"add\" in typed context  [no-untyped-call]\nFound 2 errors in 1 file (checked 1 source file)"),
      page("Under the hood"),
      { ul: [ "Python stores the hints with the function and does nothing else with them.", "Other tools read them: mypy, your editor's suggestions, and `@dataclass`, which uses them to find its fields." ] },
      run("stored", "the hints are only data", P`
import inspect

def area(width: int, height: int = 1) -> int:
    return width * height

print(area.__annotations__)
print(inspect.signature(area))`),
      page("Pitfalls"),
      { h: "The arrow after the colon — SyntaxError" },
      run("pit-arrow", "-> int goes before the :", P`
def area(w: int, h: int): -> int
    return w * h`),
      { h: "A hint does not convert" },
      run("pit-convert", "no error: age is still text", P`
age: int = input()
print(age * 2)`, "17"),
      sh("mypy saw it", "$ mypy main.py\nmain.py:1: error: Incompatible types in assignment (expression has type \"str\", variable has type \"int\")  [assignment]\nFound 1 error in 1 file (checked 1 source file)"),
      { h: "Using a value that may be None — TypeError" },
      run("pit-none", "get gives None for a missing key", P`
stock: dict[str, int] = {"tea": 4}
left = stock.get("cake")
print(left - 1)`),
      { h: "A hint with no value makes no name — NameError" },
      run("pit-bare", "it is a note, not a declaration", P`
total: int
print(total)`),
      { h: "Testing for list[int] — TypeError" },
      run("pit-isinstance", "isinstance(xs, list) is as far as it goes", P`
xs = [1, 2]
print(isinstance(xs, list))
print(isinstance(xs, list[int]))`),
      { h: "Any hides the mistake — AttributeError" },
      run("pit-any", "a list has no add, and Any kept that quiet", P`
from typing import Any

names: Any = ["Ada"]
names.add("Bo")`),
      sh("nothing to say about an Any", "$ mypy main.py\nSuccess: no issues found in 1 source file"),
      page("Choosing"),
      { table: { head: ["You have", "Hint"], rows: [["a list you only loop over", "`Iterable[int]`"], ["a list you return", "`list[int]`"], ["a result that may be missing", "`int | None`"], ["a record you design", "a dataclass (PY2.6)"], ["a dictionary read from JSON", "`TypedDict`"], ["any object with a certain method", "`Protocol` (PY2.7)"], ["no idea yet", "no hint, rather than `Any`"]] } },
      page("Connections"),
      { ul: [ "**Back:** PY1.2, where the value has the type; PY1.9 functions; PY2.6, where hints make the fields.", "**In C#:** `int | None` is `int?` (7.8), and `[T]` is a generic method (9.2).", "**Next:** PY3.1 installs tools like mypy for one project." ] },
      page("Good practice"),
      { ul: [ "Hint every function's parameters and result; leave ordinary local names alone.", "Fix what the checker found. `# type: ignore` on a line silences it, so use it last and say why.", "Run mypy with your tests, before every commit." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Signatures* and *What the checker found*." ] },
      page("Quick reference"),
      { table: { head: ["C#", "Python"], rows: [["`int Twice(int n)`", "`def twice(n: int) -> int:`"], ["`void Show(string s)`", "`def show(s: str) -> None:`"], ["`List<int>`", "`list[int]`"], ["`Dictionary<string, int>`", "`dict[str, int]`"], ["`int?`", "`int | None`"], ["`(string, int)`", "`tuple[str, int]`"], ["`T First<T>(List<T> xs)`", "`def first[T](xs: list[T]) -> T:`"]] } },
      { table: { head: ["Command", "Does"], rows: [["`mypy main.py`", "checks one file and what it imports"], ["`mypy src`", "checks a whole folder"], ["`mypy --strict src`", "also asks for a hint on every function"]] } },
      { table: { head: ["mypy says", "Means"], rows: [["`[arg-type]`", "the wrong type was passed in"], ["`[return-value]`", "the wrong type is returned"], ["`[return]`", "one way through returns nothing"], ["`[assignment]`", "the value does not fit the name's hint"], ["`[operator]`", "often a `None` you have not tested for"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
def triple(n: int) -> int:
    return n * 3

print(triple("7"))`, why: "The hint is not checked or used to convert, so the text is repeated.", concepts: ["py-hints"] },
        { id: "p2", src: P`
def index(text: str, letter: str) -> int | None:
    place = text.find(letter)
    return None if place == -1 else place

for letter in "kz":
    at = index("kurenai", letter)
    print("none" if at is None else at)`, why: "k is at 0, which is not None; z is not there. Testing `if at` would have got k wrong.", concepts: ["py-optional"] },
        { id: "p3", src: P`
def half(n: int) -> int:
    return n / 2

print(half(8))`, why: "mypy would report the float in a function that says int; Python just prints it.", concepts: ["py-mypy", "py-hints"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap: the result is text, or None.", src: P`
import inspect

def nickname(name: str) -> @@:
    return name[:3] if len(name) > 5 else None

print(nickname("Lovelace"), nickname("Ada"))
print(inspect.signature(nickname))`, out: "Lov None\n(name: str) -> str | None", answer: "str | None", concepts: ["py-optional", "py-hints"] } ],
      bug: [ { id: "b1", q: "mypy says: Unsupported operand types for + (\"None\" and \"int\"). A missing item should count as 0.", src: P`
stock: dict[str, int] = {"tea": 4}

def after_delivery(name: str, extra: int) -> int:
    return stock.get(name) + extra

print(after_delivery("tea", 2))
print(after_delivery("cake", 5))`, out: "6\n5", fixedText: "prints 6, then 5", why: "get gives None for a missing key. stock.get(name, 0) always gives an int.", concepts: ["py-mypy", "py-optional"] } ]
    },
    flashcards: [
      ["Hint a function that takes an int and returns text?", "`def f(n: int) -> str:`"],
      ["What does Python do with a hint when the program runs?", "Stores it, and nothing else."],
      ["\"An int, or nothing\"?", "`int | None`"],
      ["What is narrowing?", "After a test such as `is None`, the checker knows the exact type."],
      ["The hint for a function that takes a str and returns an int?", "`Callable[[str], int]`"],
      ["What does `Any` do?", "Turns checking off for that value."],
      ["Check a file with mypy?", "`mypy main.py`"]
    ],
    quiz: [
      { q: "`def f(n: int)` is called with `f(\"x\")`. At run time…", opts: ["the call goes ahead", "TypeError before the body runs", "\"x\" is converted with int", "Python prints a warning"], ans: 0, why: "Hints are not checked when the program runs." },
      { q: "mypy reports `[operator]` on `place + 1`, where `place` is `int | None`. The best fix is…", opts: ["add `# type: ignore` to that line", "make the hint `Any`", "write `int(place) + 1`", "test `place is None` first"], ans: 3, why: "The None is real: decide what should happen when it comes." },
      { q: "A function only loops over what it is given. The best hint is…", opts: ["`list`", "`Any`", "`Iterable[str]`", "`Callable[[str], None]`"], ans: 2, why: "It then takes a list, a set or a generator." },
      { q: "A file has no hints at all. Plain `mypy` on it…", opts: ["reports every function as an error", "skips the insides of its functions", "refuses to run", "adds the hints to the file"], ans: 1, why: "That is gradual typing: you get checks where you add hints." }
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
    print(f"{parcel.code}: {parcel.status.name}")` },
    "PY2.7-tickets": { lesson: "PY2.7", title: "Tickets", tier: "warm-up", minutes: 12, concepts: ["py-inherit"], requires: ["py-for", "py-fstring"],
      statement: ["A `Ticket` has a `name` and a `price` in pence, a `cost()` that returns the price, and a `line()` that returns `name: cost`.", "Add two subclasses that change only what they must: a `Student` ticket costs half (`//`), and a `Group` ticket also has a number of people and costs price × people, less 500 when there are 10 or more.", "Each line of input is `full name price`, `student name price` or `group name price people`. Print each ticket's `line()`, then `Total: N`."],
      starter: P`
import sys

class Ticket:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def cost(self):
        return self.price

    def line(self):
        return f"{self.name}: {self.cost()}"
`,
      examples: [{ stdin: "full Ada 1200\nstudent Bo 1200\ngroup Year13 800 12", out: "Ada: 1200\nBo: 600\nYear13: 9100\nTotal: 10900" }],
      hidden: [{ stdin: "group Trio 700 3", out: "Trio: 2100\nTotal: 2100" }, { stdin: "student Cy 999\ngroup Ten 100 10", out: "Cy: 499\nTen: 500\nTotal: 999" }],
      rules: [uses(/class\s+Student\s*\(\s*Ticket\s*\)/, "Student should start from Ticket.", "student"), uses(/class\s+Group\s*\(\s*Ticket\s*\)/, "Group should start from Ticket.", "group"), uses(/super\(\)\.__init__/, "Let Ticket's __init__ store the name and the price.", "super")],
      hints: ["Student needs one method, cost, and nothing else.", "Group's __init__ takes people too: call super().__init__(name, price), then store it.", "line() stays in Ticket: it calls whichever cost the object has."],
      answer: P`
import sys

class Ticket:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def cost(self):
        return self.price

    def line(self):
        return f"{self.name}: {self.cost()}"

class Student(Ticket):
    def cost(self):
        return super().cost() // 2

class Group(Ticket):
    def __init__(self, name, price, people):
        super().__init__(name, price)
        self.people = people

    def cost(self):
        total = super().cost() * self.people
        return total - 500 if self.people >= 10 else total

total = 0
for line in sys.stdin:
    kind, name, *numbers = line.split()
    numbers = [int(n) for n in numbers]
    if kind == "student":
        ticket = Student(name, *numbers)
    elif kind == "group":
        ticket = Group(name, *numbers)
    else:
        ticket = Ticket(name, *numbers)
    print(ticket.line())
    total += ticket.cost()
print("Total:", total)` },
    "PY2.7-marker": { lesson: "PY2.7", title: "Quiz marker", tier: "core", minutes: 18, concepts: ["py-abc", "py-inherit"], requires: ["py-str"],
      statement: ["Write an abstract class `Question` with an abstract method `right(answer)`, and a method `mark(answer)` that returns 1 or 0 by calling it.", "Write two kinds:", { ul: ["`Text` is right when the answer matches, ignoring case and spaces at the ends;", "`Number` is right when the answer is a number no more than a **tolerance** away. An answer that is not a number is wrong."] }, "Each line of input is `text|expected|answer` or `number|expected|tolerance|answer`. Print `right` or `wrong` for each, then the score as `2/3`.", "Before reading, try to create a plain `Question()` and print `Question is abstract` when that raises `TypeError`."],
      starter: P`
import sys
from abc import ABC, abstractmethod

class Question:
    def right(self, answer):
        return False

    def mark(self, answer):
        return 1 if self.right(answer) else 0
`,
      examples: [{ stdin: "text|Paris| paris \nnumber|3.14|0.01|3.142\nnumber|10|0.5|eleven", out: "Question is abstract\nright\nright\nwrong\n2/3" }],
      hidden: [{ stdin: "number|10|1|11\nnumber|10|1|8.5\ntext|Ada|Bo", out: "Question is abstract\nright\nwrong\nwrong\n1/3" }, { stdin: "text|x|X", out: "Question is abstract\nright\n1/1" }],
      rules: [uses(/@(abc\.)?abstractmethod/, "Mark right as an @abstractmethod.", "abstract"), uses(/class\s+Question\s*\(\s*(abc\.)?ABC\s*\)/, "Question's base should be ABC.", "abc")],
      hints: ["class Question(ABC): with @abstractmethod above def right(self, answer):", "In Number.right, float(answer) raises ValueError for eleven: catch it and return False.", "abs(float(answer) - self.expected) <= self.tolerance"],
      answer: P`
import sys
from abc import ABC, abstractmethod

class Question(ABC):
    @abstractmethod
    def right(self, answer):
        pass

    def mark(self, answer):
        return 1 if self.right(answer) else 0

class Text(Question):
    def __init__(self, expected):
        self.expected = expected

    def right(self, answer):
        return answer.strip().lower() == self.expected.strip().lower()

class Number(Question):
    def __init__(self, expected, tolerance):
        self.expected = float(expected)
        self.tolerance = float(tolerance)

    def right(self, answer):
        try:
            return abs(float(answer) - self.expected) <= self.tolerance
        except ValueError:
            return False

try:
    Question()
except TypeError:
    print("Question is abstract")

score = count = 0
for line in sys.stdin:
    kind, *rest, answer = line.rstrip("\n").split("|")
    question = Text(*rest) if kind == "text" else Number(*rest)
    mark = question.mark(answer)
    print("right" if mark else "wrong")
    score += mark
    count += 1
print(f"{score}/{count}")` },
    "PY2.7-tee": { lesson: "PY2.7", title: "Tee", tier: "stretch", minutes: 15, concepts: ["py-duck"], requires: ["py-list", "py-str"],
      statement: ["`print(..., file=x)` works with any `x` that has a `write(text)` method.", "Write a class `Counter` that remembers how many characters and how many line ends were written to it, and a class `Tee` that is given a list of outputs and passes every `write` on to each of them.", "Read lines to the end of the input. Print each one, numbered as `1: text`, through **one** `print` call to a `Tee` over `sys.stdout` and a `Counter`. Then print, as usual, `L lines, C characters`."],
      starter: P`
import sys

for number, line in enumerate(sys.stdin, start=1):
    text = line.rstrip("\n")
    print(f"{number}: {text}")
`,
      examples: [{ stdin: "red\nblue", out: "1: red\n2: blue\n2 lines, 15 characters" }],
      hidden: [{ stdin: "", out: "0 lines, 0 characters" }, { stdin: "a\n\nc", out: "1: a\n2: \n3: c\n3 lines, 14 characters" }],
      rules: [uses(/class\s+Tee\b/, "Write the class Tee.", "tee"), uses(/file\s*=/, "Print to the Tee with file=.", "file")],
      hints: ["Counter.write adds len(text), and text.count(\"\\n\"), to its two totals.", "Tee.write is a loop: for out in self.outputs: out.write(text).", "sys.stdout has a write method too, so it goes in the list beside the counter."],
      answer: P`
import sys

class Counter:
    def __init__(self):
        self.lines = 0
        self.characters = 0

    def write(self, text):
        self.lines += text.count("\n")
        self.characters += len(text)

class Tee:
    def __init__(self, outputs):
        self.outputs = outputs

    def write(self, text):
        for out in self.outputs:
            out.write(text)

counter = Counter()
tee = Tee([sys.stdout, counter])
for number, line in enumerate(sys.stdin, start=1):
    text = line.rstrip("\n")
    print(f"{number}: {text}", file=tee)
print(f"{counter.lines} lines, {counter.characters} characters")` },
    "PY2.8-pairs": { lesson: "PY2.8", title: "Pairs of lines", tier: "warm-up", minutes: 10, concepts: ["py-iter"], requires: ["py-for", "py-str"],
      statement: ["The input comes in pairs: a name on one line, that person's mark on the next.", "Print `name: mark` for each pair. If the last name has no mark after it, print `name: absent`.", "Take the second line of each pair with `next`."],
      starter: "import sys\n\nfor line in sys.stdin:\n    print(line.strip())\n",
      examples: [{ stdin: "Ada\n72\nBo\n48\nCy", out: "Ada: 72\nBo: 48\nCy: absent" }],
      hidden: [{ stdin: "Di\n91", out: "Di: 91" }, { stdin: "Eve", out: "Eve: absent" }, { stdin: "", out: "" }],
      rules: [uses(/\bnext\s*\(/, "Use next to take the mark.")],
      hints: ["A for loop and next can share one iterator: lines = iter(sys.stdin).", "Inside for name in lines:, next(lines, \"absent\") takes the line after it.", "strip() both: each line still has its line end."],
      answer: P`
import sys

lines = iter(sys.stdin)
for name in lines:
    mark = next(lines, "absent")
    print(f"{name.strip()}: {mark.strip()}")` },
    "PY2.8-errors": { lesson: "PY2.8", title: "First errors", tier: "core", minutes: 18, concepts: ["py-lazy", "py-yield"], requires: ["py-iter"],
      statement: ["The first line of input is a whole number n. The rest is a log, one entry a line, such as `INFO started` or `ERROR disk full`.", "Write a generator `errors(lines)` that yields the message (the text after `ERROR `) of each error.", "Print the first n messages and read **no further** than you need. Then print `Next: ` and the line that comes after the last one you read, or `Next: nothing` at the end of the log."],
      starter: P`
import sys

def errors(lines):
    return [line for line in lines]

n = int(input())
`,
      examples: [{ stdin: "2\nINFO started\nERROR disk full\nINFO retry\nERROR no network\nINFO stopped\nERROR late", out: "disk full\nno network\nNext: INFO stopped" }],
      hidden: [{ stdin: "1\nERROR a\nERROR b", out: "a\nNext: ERROR b" }, { stdin: "3\nINFO x\nERROR only one", out: "only one\nNext: nothing" }, { stdin: "1\nINFO ERROR is a word\nERROR real\nINFO end", out: "real\nNext: INFO end" }],
      rules: [uses(/\byield\b/, "Write errors as a generator, with yield.")],
      hints: ["In errors: if line.startswith(\"ERROR \"): yield line[6:].strip()", "islice(errors(sys.stdin), n) stops as soon as it has n messages.", "next(sys.stdin, \"nothing\") is the first line that nobody has read yet."],
      answer: P`
import sys
from itertools import islice

def errors(lines):
    for line in lines:
        if line.startswith("ERROR "):
            yield line[6:].strip()

n = int(input())
for message in islice(errors(sys.stdin), n):
    print(message)
print("Next:", next(sys.stdin, "nothing").strip())` },
    "PY2.8-flatten": { lesson: "PY2.8", title: "Flatten", tier: "stretch", minutes: 15, concepts: ["py-yield"], requires: ["py-list"],
      statement: ["Read one line of JSON: a list that may hold numbers, text and more lists, to any depth.", "Write a generator `flatten(items)` that yields every value that is not a list, in order. Print them on one line, split by spaces, then how many there were."],
      starter: "import json\n\nitems = json.loads(input())\nprint(items)\n",
      examples: [{ stdin: "[1, [2, [3, 4]], 5]", out: "1 2 3 4 5\n5" }],
      hidden: [{ stdin: "[[[[\"deep\"]]], [], \"end\"]", out: "deep end\n2" }, { stdin: "[]", out: "\n0" }, { stdin: "[7]", out: "7\n1" }],
      rules: [uses(/\byield\b/, "Write flatten as a generator, with yield.")],
      hints: ["isinstance(item, list) tells you whether to go deeper.", "For a list inside the list: yield from flatten(item).", "You need the values twice, to print and to count: collect them with list() once."],
      answer: P`
import json

def flatten(items):
    for item in items:
        if isinstance(item, list):
            yield from flatten(item)
        else:
            yield item

values = list(flatten(json.loads(input())))
print(*values)
print(len(values))` },
    "PY2.9-tags": { lesson: "PY2.9", title: "Tags", tier: "warm-up", minutes: 12, concepts: ["py-contextmanager"], requires: ["py-for", "py-fstring"],
      statement: ["Write a context manager `tag(name)` with `@contextmanager`. It prints `<name>` on the way in and `</name>` on the way out.", "The first line of input is a heading; the rest are list items. Print the heading inside `h1`, then every item inside `li`, all of them inside one `ul`. Every tag and every piece of text has its own line.", "An item `STOP` ends the page: open its `li`, raise `ValueError` instead of printing it, and catch that outside the `ul`, then print `stopped`. The tags must still be closed."],
      starter: "import sys\nfrom contextlib import contextmanager\n\nheading = input()\n",
      examples: [{ stdin: "Shopping\ntea\ncake", out: "<h1>\nShopping\n</h1>\n<ul>\n<li>\ntea\n</li>\n<li>\ncake\n</li>\n</ul>" }],
      hidden: [{ stdin: "Plan\nread\nSTOP\nsleep", out: "<h1>\nPlan\n</h1>\n<ul>\n<li>\nread\n</li>\n<li>\n</li>\n</ul>\nstopped" }, { stdin: "Empty", out: "<h1>\nEmpty\n</h1>\n<ul>\n</ul>" }],
      rules: [uses(/@(contextlib\.)?contextmanager/, "Write tag with @contextmanager."), uses(/\bfinally\b/, "Close the tag in a finally, so an error cannot skip it.", "finally")],
      hints: ["Print the opening tag, then try: yield, then finally: print the closing one.", "Two with blocks inside each other: tag(\"ul\") round the loop, tag(\"li\") round each item.", "Raise the ValueError inside the li block, before printing the item."],
      answer: P`
import sys
from contextlib import contextmanager

@contextmanager
def tag(name):
    print(f"<{name}>")
    try:
        yield
    finally:
        print(f"</{name}>")

with tag("h1"):
    print(input())
try:
    with tag("ul"):
        for line in sys.stdin:
            item = line.strip()
            with tag("li"):
                if item == "STOP":
                    raise ValueError
                print(item)
except ValueError:
    print("stopped")` },
    "PY2.9-undo": { lesson: "PY2.9", title: "All or nothing", tier: "core", minutes: 20, concepts: ["py-with-class"], requires: ["py-str", "py-fstring"],
      statement: ["Everyone starts with 100. Each line of input is one **transaction** of one or more moves, split by spaces: `Ada>Bo:50 Bo>Cy:120`. The moves are made in order.", "A move that would leave someone below 0 raises `ValueError`, and then **none** of that line's moves may count.", "Write a class `Transaction` that takes the dictionary of balances. Going in, it remembers them. Coming out after a `ValueError`, it puts them back, prints `undone` and swallows the error. After no error it prints `done`. Any other error must carry on.", "At the end print each name and balance, in the order the names first appeared."],
      starter: P`
import sys

balances = {}
for line in sys.stdin:
    for move in line.split():
        people, amount = move.split(":")
        giver, taker = people.split(">")
        for name in (giver, taker):
            balances.setdefault(name, 100)
        balances[giver] -= int(amount)
        balances[taker] += int(amount)

for name, amount in balances.items():
    print(name, amount)
`,
      examples: [{ stdin: "Ada>Bo:50 Bo>Cy:120\nAda>Bo:10 Ada>Cy:60", out: "done\nundone\nAda 50\nBo 30\nCy 220" }],
      hidden: [{ stdin: "A>B:100\nA>B:1\nB>A:200", out: "done\nundone\ndone\nA 200\nB 0" }, { stdin: "A>B:30 B>C:131\nC>A:5", out: "undone\ndone\nA 105\nB 100\nC 95" }],
      rules: [uses(/def\s+__exit__/, "Write Transaction as a class with __enter__ and __exit__.")],
      hints: ["Set up the names before the with block, so putting the balances back does not lose them.", "__enter__ keeps dict(self.balances), a copy. To put it back, change the same dictionary: self.balances.update(self.before).", "In __exit__: if exc_type is ValueError, put it back, print undone and return True. If exc_type is None, print done."],
      answer: P`
import sys

class Transaction:
    def __init__(self, balances):
        self.balances = balances

    def __enter__(self):
        self.before = dict(self.balances)
        return self

    def __exit__(self, exc_type, exc, tb):
        if exc_type is None:
            print("done")
        elif exc_type is ValueError:
            self.balances.update(self.before)
            print("undone")
            return True

balances = {}
for line in sys.stdin:
    moves = []
    for move in line.split():
        people, amount = move.split(":")
        giver, taker = people.split(">")
        for name in (giver, taker):
            balances.setdefault(name, 100)
        moves.append((giver, taker, int(amount)))
    with Transaction(balances):
        for giver, taker, amount in moves:
            if balances[giver] < amount:
                raise ValueError(f"{giver} has too little")
            balances[giver] -= amount
            balances[taker] += amount

for name, amount in balances.items():
    print(name, amount)` },
    "PY2.10-tills": { lesson: "PY2.10", title: "Tills", tier: "warm-up", minutes: 12, concepts: ["py-closure"], requires: ["py-str", "py-fstring"],
      statement: ["Write `make_till(name)`. It returns a function `sell(pence)` that adds to that till's own total and returns `name: total`.", "Each line of input is a till's name and an amount in pence. Make a till the first time its name appears, then print what its `sell` returns.", "Keep each total in a closure: no class and no global."],
      starter: "import sys\n\ndef make_till(name):\n    total = 0\n\ntills = {}\n",
      examples: [{ stdin: "front 120\nback 50\nfront 80", out: "front: 120\nback: 50\nfront: 200" }],
      hidden: [{ stdin: "a 1\na 2\na 3", out: "a: 1\na: 3\na: 6" }, { stdin: "x 5\ny 5\nz 5\nx 1", out: "x: 5\ny: 5\nz: 5\nx: 6" }],
      rules: [uses(/\bnonlocal\b/, "Move the total with nonlocal."), avoid(/\bglobal\b|^\s*class\b/m, "No global and no class here: the closure keeps the total.")],
      hints: ["sell is a def inside make_till; end make_till with return sell.", "Inside sell: nonlocal total, then total += pence.", "tills is a dictionary from a name to its sell function: tills[name](int(pence))."],
      answer: P`
import sys

def make_till(name):
    total = 0

    def sell(pence):
        nonlocal total
        total += pence
        return f"{name}: {total}"

    return sell

tills = {}
for line in sys.stdin:
    name, pence = line.split()
    if name not in tills:
        tills[name] = make_till(name)
    print(tills[name](int(pence)))` },
    "PY2.10-retry": { lesson: "PY2.10", title: "Try again", tier: "core", minutes: 20, concepts: ["py-decorator"], requires: ["py-closure"],
      statement: ["Write a decorator `retry(times)`. The decorated function is called up to `times` times. Each `ValueError` prints `attempt K failed`; the first call that works gives the answer. If every attempt fails, the **last error is raised again**.", "The starter's `read_mark` reads one line and raises `ValueError` unless it is a whole number from 0 to 80. Decorate it. The first line of input is how many attempts are allowed.", "Print `mark: N`, or `gave up` if the error came out. Then print the function's `__name__`, which must still be `read_mark`."],
      starter: P`
from functools import wraps

times = int(input())

def read_mark():
    """Read one mark out of 80."""
    mark = int(input())
    if not 0 <= mark <= 80:
        raise ValueError("out of range")
    return mark

print("mark:", read_mark())
`,
      examples: [{ stdin: "3\nabc\n95\n64", out: "attempt 1 failed\nattempt 2 failed\nmark: 64\nread_mark" }],
      hidden: [{ stdin: "2\nx\ny\n50", out: "attempt 1 failed\nattempt 2 failed\ngave up\nread_mark" }, { stdin: "5\n0", out: "mark: 0\nread_mark" }, { stdin: "1\n81\n80", out: "attempt 1 failed\ngave up\nread_mark" }],
      rules: [uses(/^\s*@retry\s*\(/m, "Put @retry(times) above read_mark.", "retry"), uses(/@(functools\.)?wraps\s*\(/, "Keep the name with @wraps(func).", "wraps")],
      hints: ["Three layers: retry(times) returns decorator, decorator(func) returns wrapper.", "In wrapper: for k in range(1, times + 1): try: return func(*args, **kwargs).", "In the except, print the failure; if k == times, a bare raise sends the same error on."],
      answer: P`
from functools import wraps

times = int(input())

def retry(times):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            for k in range(1, times + 1):
                try:
                    return func(*args, **kwargs)
                except ValueError:
                    print("attempt", k, "failed")
                    if k == times:
                        raise
        return wrapper
    return decorator

@retry(times)
def read_mark():
    """Read one mark out of 80."""
    mark = int(input())
    if not 0 <= mark <= 80:
        raise ValueError("out of range")
    return mark

try:
    print("mark:", read_mark())
except ValueError:
    print("gave up")
print(read_mark.__name__)` },
    "PY2.10-stairs": { lesson: "PY2.10", title: "Ways up the stairs", tier: "core", minutes: 15, concepts: ["py-cache"], requires: ["py-if"],
      statement: ["You climb a staircase 1, 2 or 3 steps at a time. Read the number of steps n and print how many different ways there are to the top.", "The ways to n are the ways to n − 1, n − 2 and n − 3 added together. There is one way to climb 0 steps, and none to climb fewer than 0.", "Write it as a function that calls itself. The starter is right but far too slow for 80 steps: fix that without changing its body."],
      starter: P`
def ways(n):
    if n < 0:
        return 0
    if n == 0:
        return 1
    return ways(n - 1) + ways(n - 2) + ways(n - 3)

print(ways(int(input())))
`,
      examples: [{ stdin: "4", out: "7" }],
      hidden: [{ stdin: "0", out: "1" }, { stdin: "5", out: "13" }, { stdin: "80", out: "918838005896863447985" }],
      rules: [uses(/@(functools\.)?(lru_)?cache\b/, "Let functools remember the answers.")],
      hints: ["The slow version works out ways(5) again and again.", "from functools import cache", "Put @cache on the line above def ways(n):"],
      answer: P`
from functools import cache

@cache
def ways(n):
    if n < 0:
        return 0
    if n == 0:
        return 1
    return ways(n - 1) + ways(n - 2) + ways(n - 3)

print(ways(int(input())))` },
    "PY2.11-sign": { lesson: "PY2.11", title: "Signatures", tier: "warm-up", minutes: 10, concepts: ["py-hints"], requires: ["py-list"],
      statement: ["The program works but says nothing about its types. Add hints to the three functions, and change nothing else:", { ul: ["`average` takes a list of whole numbers and returns a decimal number;", "`longest` takes a list of text and returns text, or `None` when the list is empty;", "`tally` takes a list of text and returns a dictionary from text to whole numbers."] }, "The last lines print each function's signature, so you can see your hints."],
      starter: P`
import inspect

def average(marks):
    return sum(marks) / len(marks) if marks else 0.0

def longest(words):
    return max(words, key=len) if words else None

def tally(words):
    return {w: words.count(w) for w in words}

words = input().split()
print(average([len(w) for w in words]), longest(words), tally(words))
for f in (average, longest, tally):
    print(f.__name__ + str(inspect.signature(f)))
`,
      examples: [{ stdin: "tea cake tea ox", out: "3.0 cake {'tea': 2, 'cake': 1, 'ox': 1}\naverage(marks: list[int]) -> float\nlongest(words: list[str]) -> str | None\ntally(words: list[str]) -> dict[str, int]" }],
      hidden: [{ stdin: "\n", out: "0.0 None {}\naverage(marks: list[int]) -> float\nlongest(words: list[str]) -> str | None\ntally(words: list[str]) -> dict[str, int]" }],
      rules: [], hints: ["A parameter's hint goes after its name: marks: list[int].", "The result's hint goes before the last colon: -> float:", "\"Text, or None\" is str | None."],
      answer: P`
import inspect

def average(marks: list[int]) -> float:
    return sum(marks) / len(marks) if marks else 0.0

def longest(words: list[str]) -> str | None:
    return max(words, key=len) if words else None

def tally(words: list[str]) -> dict[str, int]:
    return {w: words.count(w) for w in words}

words = input().split()
print(average([len(w) for w in words]), longest(words), tally(words))
for f in (average, longest, tally):
    print(f.__name__ + str(inspect.signature(f)))` },
    "PY2.11-found": { lesson: "PY2.11", title: "What the checker found", tier: "core", minutes: 15, concepts: ["py-mypy", "py-optional"], requires: ["py-hints"],
      statement: ["The starter adds up an order. It works for `tea cake`, but mypy is not happy:", { code: { lang: "text", src: "$ mypy main.py\nmain.py:9: error: Unsupported operand types for + (\"int\" and \"None\")  [operator]\nmain.py:9: note: Right operand is of type \"int | None\"\nFound 1 error in 1 file (checked 1 source file)" } }, "It is right: `tea pizza` crashes. Fix `total` so an item with no price prints `No price: pizza` and is left out of the sum. Leave `price_of` as it is, and do not silence the checker.", "An item that costs 0 is not missing: it is simply free."],
      starter: P`
prices: dict[str, int] = {"tea": 250, "cake": 300, "water": 0}

def price_of(name: str) -> int | None:
    return prices.get(name)

def total(names: list[str]) -> int:
    result = 0
    for name in names:
        result += price_of(name)
    return result

print("Total:", total(input().split()))
`,
      examples: [{ stdin: "tea pizza cake", out: "No price: pizza\nTotal: 550" }],
      hidden: [{ stdin: "tea cake", out: "Total: 550" }, { stdin: "water tea", out: "Total: 250" }, { stdin: "x y", out: "No price: x\nNo price: y\nTotal: 0" }],
      rules: [uses(/price_of\s*\(\s*name\s*:\s*str\s*\)\s*->\s*int\s*\|\s*None/, "Leave price_of and its hints as they are.", "same"), avoid(/type:\s*ignore|\bAny\b|\bcast\b/, "Fix the None instead of silencing the checker.")],
      hints: ["Keep the answer in a name first: price = price_of(name).", "Test it with if price is None:, not if not price:, or free water counts as missing.", "In the else the checker knows price is an int, so result += price is fine."],
      answer: P`
prices: dict[str, int] = {"tea": 250, "cake": 300, "water": 0}

def price_of(name: str) -> int | None:
    return prices.get(name)

def total(names: list[str]) -> int:
    result = 0
    for name in names:
        price = price_of(name)
        if price is None:
            print("No price:", name)
        else:
            result += price
    return result

print("Total:", total(input().split()))` }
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
        answer: "from enum import Enum\n\nclass " + w[0] + "(Enum):\n" + w[1].map(function (m, k) { return "    " + m + " = " + (k + 1); }).join("\n") + "\n\nm = " + w[0] + "(int(input()))\nprint(m.name)\nprint(\"last\" if m is " + w[0] + "." + w[1][2] + " else \"not last\")" }; } },
    "py27-super": { lesson: "PY2.7", kind: "predict", concepts: ["py-inherit"], vary: function (r) {
      var n = pick(r, NAMES), a = 1 + r(20), b = 1 + r(9), w = pick(r, [["Player", "Captain", "score"], ["Worker", "Manager", "pay"], ["Runner", "Leader", "points"]]);
      return { prompt: "What does this print?", src: "class " + w[0] + ":\n    def " + w[2] + "(self):\n        return " + a + "\n\n    def show(self):\n        return \"" + n + " \" + str(self." + w[2] + "())\n\nclass " + w[1] + "(" + w[0] + "):\n    def " + w[2] + "(self):\n        return super()." + w[2] + "() + " + b + "\n\nprint(" + w[0] + "().show())\nprint(" + w[1] + "().show())", why: "show is inherited, but self." + w[2] + "() finds the subclass's version, which adds to the base's." }; } },
    "py27-init": { lesson: "PY2.7", kind: "write", concepts: ["py-inherit"], vary: function (r) {
      var w = pick(r, [["Vehicle", "name", "Bus", "seats"], ["Room", "name", "Lab", "benches"], ["Pet", "name", "Dog", "tricks"]]), n = pick(r, NAMES), k = 2 + r(50);
      return { prompt: "`" + w[0] + "` stores a name. Write a subclass `" + w[2] + "` that also stores `" + w[3] + "`, letting `" + w[0] + "` store the name. Read a name and a whole number, make a `" + w[2] + "`, and print its two attributes with a space between.", starter: "class " + w[0] + ":\n    def __init__(self, name):\n        self.name = name\n",
        cases: [{ stdin: n + "\n" + k, out: n + " " + k }, { stdin: "Zed\n1", out: "Zed 1" }], rules: [uses(new RegExp("class\\s+" + w[2] + "\\s*\\(\\s*" + w[0] + "\\s*\\)"), "Start " + w[2] + " from " + w[0] + ".", "sub"), uses(/super\(\)\.__init__/, "Call the base's __init__ with super().", "super")],
        answer: "class " + w[0] + ":\n    def __init__(self, name):\n        self.name = name\n\nclass " + w[2] + "(" + w[0] + "):\n    def __init__(self, name, " + w[3] + "):\n        super().__init__(name)\n        self." + w[3] + " = " + w[3] + "\n\nx = " + w[2] + "(input(), int(input()))\nprint(x.name, x." + w[3] + ")" }; } },
    "py27-duck": { lesson: "PY2.7", kind: "write", concepts: ["py-duck"], vary: function (r) {
      var m = pick(r, ["area", "price", "weight"]), k = 2 + r(8), a = 2 + r(9);
      function f(n) { return String(n * k + n * n); }
      return { prompt: "The function adds up `" + m + "()` over anything that has it. Write two classes with no shared base, `A` and `B`, each made from a whole number n: `A(n)." + m + "()` is n × " + k + " and `B(n)." + m + "()` is n × n. Read n, then print `total([A(n), B(n)])`.", starter: "def total(things):\n    return sum(t." + m + "() for t in things)\n",
        cases: [{ stdin: String(a), out: f(a) }, { stdin: "1", out: f(1) }, { stdin: "10", out: f(10) }],
        answer: "def total(things):\n    return sum(t." + m + "() for t in things)\n\nclass A:\n    def __init__(self, n):\n        self.n = n\n\n    def " + m + "(self):\n        return self.n * " + k + "\n\nclass B:\n    def __init__(self, n):\n        self.n = n\n\n    def " + m + "(self):\n        return self.n * self.n\n\nn = int(input())\nprint(total([A(n), B(n)]))" }; } },
    "py27-abc": { lesson: "PY2.7", kind: "predict", concepts: ["py-abc"], vary: function (r) {
      var w = pick(r, [["Shape", "area", "Square"], ["Exporter", "save", "Csv"], ["Game", "play", "Chess"]]), has = r(2), v = 1 + r(50);
      return { prompt: "What does this print?", src: "from abc import ABC, abstractmethod\n\nclass " + w[0] + "(ABC):\n    @abstractmethod\n    def " + w[1] + "(self):\n        pass\n\nclass " + w[2] + "(" + w[0] + "):\n    def " + (has ? w[1] : w[1] + "_all") + "(self):\n        return " + v + "\n\nprint(\"ready\")\ntry:\n    x = " + w[2] + "()\n    print(x." + (has ? w[1] : w[1] + "_all") + "())\nexcept TypeError:\n    print(\"cannot create it\")", why: has ? "Every abstract method is written, so the object can be made." : w[1] + " is still abstract, so creating the object raises TypeError." }; } },
    "py28-next": { lesson: "PY2.8", kind: "predict", concepts: ["py-iter"], vary: function (r) {
      var xs = some(r, 4, 1, 40), k = 1 + r(3);
      return { prompt: "What does this print?", src: "it = iter([" + xs.join(", ") + "])\n" + "next(it)\n".repeat(k - 1) + "print(next(it))\nprint(sum(it))\nprint(next(it, \"done\"))", why: "Each next takes one item, sum takes all the rest, and then the default is used." }; } },
    "py28-pause": { lesson: "PY2.8", kind: "predict", concepts: ["py-yield"], vary: function (r) {
      var a = 1 + r(9), b = 1 + r(9), n = 1 + r(2);
      return { prompt: "What does this print?", src: "def gen():\n    print(\"in\")\n    yield " + a + "\n    print(\"middle\")\n    yield " + b + "\n    print(\"out\")\n\ng = gen()\nprint(\"ready\")\n" + (n === 1 ? "print(next(g))\nprint(\"stop\")" : "for x in g:\n    print(x)"), why: "Nothing runs until the first next; each yield pauses until the one after." }; } },
    "py28-write": { lesson: "PY2.8", kind: "write", concepts: ["py-yield"], vary: function (r) {
      var w = pick(r, [["running", "the running total after each number", function (a) { var t = 0; return a.map(function (x) { return t += x; }); }, "    total = 0\n    for n in numbers:\n        total += n\n        yield total"],
        ["changes", "each number minus the one before it (nothing for the first)", function (a) { return a.slice(1).map(function (x, i) { return x - a[i]; }); }, "    last = None\n    for n in numbers:\n        if last is not None:\n            yield n - last\n        last = n"],
        ["records", "each number that is higher than every number before it (the first always is)", function (a) { var m = -1; return a.filter(function (x) { if (x > m) { m = x; return true; } return false; }); }, "    best = None\n    for n in numbers:\n        if best is None or n > best:\n            best = n\n            yield n"]]);
      var xs = some(r, 5, 1, 30);
      function f(a) { return "[" + w[2](a).join(", ") + "]"; }
      return { prompt: "Write a generator `" + w[0] + "(numbers)` that yields " + w[1] + ".", starter: "def " + w[0] + "(numbers):\n    return numbers\n\nprint(list(" + w[0] + "([int(w) for w in input().split()])))",
        cases: [{ stdin: xs.join(" "), out: f(xs) }, { stdin: "5 5 9 2", out: f([5, 5, 9, 2]) }], rules: [uses(/\byield\b/, "Use yield.")],
        answer: "def " + w[0] + "(numbers):\n" + w[3] + "\n\nprint(list(" + w[0] + "([int(w) for w in input().split()])))" }; } },
    "py28-once": { lesson: "PY2.8", kind: "predict", concepts: ["py-lazy"], vary: function (r) {
      var xs = some(r, 3, 1, 9), gen = r(2);
      return { prompt: "What does this print?", src: "xs = " + (gen ? "(" : "[") + "n * 2 for n in [" + xs.join(", ") + "]" + (gen ? ")" : "]") + "\nprint(sum(xs))\nprint(list(xs))", why: gen ? "Round brackets make a generator, and sum used it up." : "Square brackets make a list, which can be read again." }; } },
    "py29-exit": { lesson: "PY2.9", kind: "predict", concepts: ["py-with-class"], vary: function (r) {
      var fails = r(3) > 0, swallow = r(2), e = pick(r, [["int(\"x\")", "ValueError"], ["[][0]", "IndexError"], ["1 / 0", "ZeroDivisionError"]]), n = 1 + r(50);
      return { prompt: "What does this print?", src: "class Room:\n    def __enter__(self):\n        print(\"in\")\n        return " + n + "\n\n    def __exit__(self, exc_type, exc, tb):\n        print(\"out\", exc_type is None)\n        return " + (swallow ? "True" : "False") + "\n\ntry:\n    with Room() as x:\n        " + (fails ? e[0] : "x += 1") + "\n        print(x)\n    print(\"after\")\nexcept " + e[1] + ":\n    print(\"caught\")", why: !fails ? "No error, so exc_type is None and the program goes on." : swallow ? "__exit__ returned True, so the error went no further." : "__exit__ ran, then the error carried on to the except." }; } },
    "py29-write": { lesson: "PY2.9", kind: "write", concepts: ["py-contextmanager"], vary: function (r) {
      var w = pick(r, [["BEGIN", "END"], ["open", "close"], ["on", "off"], ["{", "}"]]), n = 1 + r(40);
      return { prompt: "Write a context manager `wrap()` with `@contextmanager` that prints `" + w[0] + "` going in and `" + w[1] + "` coming out, even after an error.", starter: "from contextlib import contextmanager\n\n\ntry:\n    with wrap():\n        print(int(input()))\nexcept ValueError:\n    print(\"bad\")",
        cases: [{ stdin: String(n), out: w[0] + "\n" + n + "\n" + w[1] }, { stdin: "x", out: w[0] + "\n" + w[1] + "\nbad" }], rules: [uses(/@(contextlib\.)?contextmanager/, "Use @contextmanager.")],
        answer: "from contextlib import contextmanager\n\n@contextmanager\ndef wrap():\n    print(\"" + w[0] + "\")\n    try:\n        yield\n    finally:\n        print(\"" + w[1] + "\")\n\ntry:\n    with wrap():\n        print(int(input()))\nexcept ValueError:\n    print(\"bad\")" }; } },
    "py29-order": { lesson: "PY2.9", kind: "predict", concepts: ["py-contextmanager"], vary: function (r) {
      var i = r(8), a = NAMES[i], b = NAMES[(i + 1 + r(6)) % 8], v = 1 + r(90);
      return { prompt: "What does this print?", src: "from contextlib import contextmanager\n\n@contextmanager\ndef guest(name):\n    print(name, \"arrives\")\n    try:\n        yield " + v + "\n    finally:\n        print(name, \"leaves\")\n\nwith guest(\"" + a + "\") as x, guest(\"" + b + "\"):\n    print(x)", why: "They are entered left to right and left in the opposite order; as names the yielded value." }; } },
    "py210-counter": { lesson: "PY2.10", kind: "predict", concepts: ["py-closure"], vary: function (r) {
      var s = r(20), d = 1 + r(5), t = 1 + r(9), n = 1 + r(3);
      return { prompt: "What does this print?", src: "def make(start, step):\n    n = start\n    def move():\n        nonlocal n\n        n += step\n        return n\n    return move\n\na = make(" + s + ", " + d + ")\nb = make(" + t + ", 10)\n" + "a()\n".repeat(n) + "print(a())\nprint(b())", why: "Each closure has its own n, and it keeps moving between calls." }; } },
    "py210-loop": { lesson: "PY2.10", kind: "predict", concepts: ["py-closure"], vary: function (r) {
      var fix = r(2), xs = some(r, 3, 1, 9), x = 2 + r(8);
      return { prompt: "What does this print?", src: "fs = []\nfor n in [" + xs.join(", ") + "]:\n    fs.append(lambda x" + (fix ? ", n=n" : "") + ": x * n)\nprint([f(" + x + ") for f in fs])", why: fix ? "n=n keeps each value as the lambda is made." : "All three look at the same n, which is now the last one." }; } },
    "py210-wrap": { lesson: "PY2.10", kind: "write", concepts: ["py-decorator"], vary: function (r) {
      var k = 2 + r(8), w = pick(r, [["scaled", "multiplies the function's answer by " + k, function (v) { return v * k; }, "func(*args, **kwargs) * " + k], ["raised", "adds " + k + " to the function's answer", function (v) { return v + k; }, "func(*args, **kwargs) + " + k], ["capped", "gives the function's answer, but never more than " + (k * 5), function (v) { return Math.min(v, k * 5); }, "min(func(*args, **kwargs), " + (k * 5) + ")"]]);
      var a = 1 + r(20), b = 1 + r(20);
      function f(x, y) { return w[2](x + y) + "\nadd"; }
      return { prompt: "Write a decorator `" + w[0] + "` that " + w[1] + ". It must fit any arguments and keep the function's name.", starter: "from functools import wraps\n\n\n@" + w[0] + "\ndef add(a, b):\n    return a + b\n\nprint(add(int(input()), b=int(input())))\nprint(add.__name__)",
        cases: [{ stdin: a + "\n" + b, out: f(a, b) }, { stdin: "50\n50", out: f(50, 50) }, { stdin: "1\n0", out: f(1, 0) }],
        answer: "from functools import wraps\n\ndef " + w[0] + "(func):\n    @wraps(func)\n    def wrapper(*args, **kwargs):\n        return " + w[3] + "\n    return wrapper\n\n@" + w[0] + "\ndef add(a, b):\n    return a + b\n\nprint(add(int(input()), b=int(input())))\nprint(add.__name__)" }; } },
    "py210-cache": { lesson: "PY2.10", kind: "predict", concepts: ["py-cache"], vary: function (r) {
      var a = 1 + r(5), b = 6 + r(5), xs = pick(r, [[a, a, b], [a, b, a, b], [b, b, b], [a, b, a]]), k = 2 + r(4);
      return { prompt: "What does this print?", src: "from functools import cache\n\ncalls = 0\n\n@cache\ndef times(n):\n    global calls\n    calls += 1\n    return n * " + k + "\n\nprint(sum(times(n) for n in [" + xs.join(", ") + "]))\nprint(calls)", why: "The body runs once for each different n; the other answers are remembered." }; } },
    "py210-partial": { lesson: "PY2.10", kind: "write", concepts: ["py-cache"], vary: function (r) {
      var w = pick(r, [["power", "    return base ** exponent", "base, exponent", "exponent", 2 + r(2), function (x, k) { return Math.pow(x, k); }], ["share", "    return total // people", "total, people", "people", 2 + r(6), function (x, k) { return Math.floor(x / k); }], ["add_tax", "    return price + price * rate // 100", "price, rate", "rate", 5 * (1 + r(5)), function (x, k) { return x + Math.floor(x * k / 100); }]]), x = 5 + r(60);
      return { prompt: "Use `partial` to make `quick`, which is `" + w[0] + "` with `" + w[3] + "` set to " + w[4] + ". Read a whole number and print `quick` of it.", starter: "from functools import partial\n\ndef " + w[0] + "(" + w[2] + "):\n" + w[1] + "\n",
        cases: [{ stdin: String(x), out: String(w[5](x, w[4])) }, { stdin: "20", out: String(w[5](20, w[4])) }], rules: [uses(/\bpartial\s*\(/, "Make quick with partial.")],
        answer: "from functools import partial\n\ndef " + w[0] + "(" + w[2] + "):\n" + w[1] + "\n\nquick = partial(" + w[0] + ", " + w[3] + "=" + w[4] + ")\nprint(quick(int(input())))" }; } },
    "py211-ignored": { lesson: "PY2.11", kind: "predict", concepts: ["py-hints"], vary: function (r) {
      var d = 2 + r(8), k = 2 + r(2), text = r(2);
      return { prompt: "What does this print?", src: "def times(n: int) -> int:\n    return n * " + k + "\n\nx: int = " + (text ? "\"" + d + "\"" : d) + "\nprint(times(x))", why: text ? "Hints neither check nor convert, so the text is repeated." : "The value is a real int, so it is ordinary arithmetic." }; } },
    "py211-sign": { lesson: "PY2.11", kind: "write", concepts: ["py-hints"], vary: function (r) {
      var w = pick(r, [["lengths", "words", "list[str]", "a list of text", "list[int]", "a list of whole numbers: the length of each", "[len(w) for w in words]", "[3, 4]"], ["index", "words", "list[str]", "a list of text", "dict[str, int]", "a dictionary from each text to its length", "{w: len(w) for w in words}", "{'tea': 3, 'cake': 4}"], ["mean", "words", "list[str]", "a list of text", "float", "their mean length, a decimal number", "sum(len(w) for w in words) / len(words)", "3.5"], ["ends", "words", "list[str]", "a list of text", "tuple[str, str]", "the first and the last, as a tuple", "(words[0], words[-1])", "('tea', 'cake')"]]);
      return { prompt: "Write `" + w[0] + "(" + w[1] + ")` with full type hints. It takes " + w[3] + " and returns " + w[5] + ".", starter: "import inspect\n\n\nprint(" + w[0] + "([\"tea\", \"cake\"]))\nprint(inspect.signature(" + w[0] + "))",
        cases: [{ stdin: "", out: w[7] + "\n(" + w[1] + ": " + w[2] + ") -> " + w[4] }],
        answer: "import inspect\n\ndef " + w[0] + "(" + w[1] + ": " + w[2] + ") -> " + w[4] + ":\n    return " + w[6] + "\n\nprint(" + w[0] + "([\"tea\", \"cake\"]))\nprint(inspect.signature(" + w[0] + "))" }; } },
    "py211-none": { lesson: "PY2.11", kind: "write", concepts: ["py-optional"], vary: function (r) {
      var k = 5 + r(30), w = pick(r, [["first number above " + k, function (a) { return a.filter(function (x) { return x > k; })[0]; }, "n > " + k], ["first number below " + k, function (a) { return a.filter(function (x) { return x < k; })[0]; }, "n < " + k], ["first even number", function (a) { return a.filter(function (x) { return x % 2 === 0; })[0]; }, "n % 2 == 0"]]);
      var xs = some(r, 4, 1, 60);
      function f(a) { var v = w[1](a); return (v === undefined ? "nothing" : String(v)) + "\n(numbers: list[int]) -> int | None"; }
      return { prompt: "Write `pick(numbers)` with type hints: it takes a list of whole numbers and returns the " + w[0] + ", or `None`. Then print `nothing` instead when the result is `None`.", starter: "import inspect\n\n\nnumbers = [int(w) for w in input().split()]\nfound = pick(numbers)\nprint(found)\nprint(inspect.signature(pick))",
        cases: [{ stdin: xs.join(" "), out: f(xs) }, { stdin: "\n", out: f([]) }, { stdin: "0 99", out: f([0, 99]) }],
        answer: "import inspect\n\ndef pick(numbers: list[int]) -> int | None:\n    for n in numbers:\n        if " + w[2] + ":\n            return n\n    return None\n\nnumbers = [int(w) for w in input().split()]\nfound = pick(numbers)\nprint(\"nothing\" if found is None else found)\nprint(inspect.signature(pick))" }; } },
    "py211-mypy": { lesson: "PY2.11", kind: "write", concepts: ["py-mypy"], vary: function (r) {
      var k = 2 + r(8), n = 1 + r(30), w = pick(r, [
        ["main.py:2: error: Incompatible return value type (got \"int\", expected \"str\")  [return-value]", "print the number times " + k + " and a `!`",
          "def label(n: int) -> str:\n    return n * " + k + "\n\nprint(label(int(input())) + \"!\")", "def label(n: int) -> str:\n    return str(n * " + k + ")\n\nprint(label(int(input())) + \"!\")", [[String(n), n * k + "!"], ["1", k + "!"]]],
        ["main.py:4: error: Argument 1 to \"total\" has incompatible type \"list[str]\"; expected \"list[int]\"  [arg-type]", "print the sum of the numbers, times " + k,
          "def total(prices: list[int]) -> int:\n    return sum(prices) * " + k + "\n\nprint(total(input().split()))", "def total(prices: list[int]) -> int:\n    return sum(prices) * " + k + "\n\nprint(total([int(w) for w in input().split()]))", [[n + " 4", String((n + 4) * k)], ["5", String(5 * k)]]],
        ["main.py:4: error: Unsupported operand types for + (\"None\" and \"int\")  [operator]", "add " + k + " to what is in stock, counting a missing item as 0",
          "stock: dict[str, int] = {\"tea\": " + n + "}\n\ndef after(name: str) -> int:\n    return stock.get(name) + " + k + "\n\nprint(after(input()))", "stock: dict[str, int] = {\"tea\": " + n + "}\n\ndef after(name: str) -> int:\n    return stock.get(name, 0) + " + k + "\n\nprint(after(input()))", [["tea", String(n + k)], ["cake", String(k)]]],
        ["main.py:1: error: Missing return statement  [return]", "print `pass` for a mark of " + (30 + k) + " or more and `fail` for anything less",
          "def grade(mark: int) -> str:\n    if mark >= " + (30 + k) + ":\n        return \"pass\"\n\nprint(grade(int(input())))", "def grade(mark: int) -> str:\n    if mark >= " + (30 + k) + ":\n        return \"pass\"\n    return \"fail\"\n\nprint(grade(int(input())))", [[String(30 + k), "pass"], [String(29 + k), "fail"]]]]);
      return { prompt: "mypy says `" + w[0] + "`. Fix the program without changing its hints. It should " + w[1] + ".", starter: w[2],
        cases: w[4].map(function (c) { return { stdin: c[0], out: c[1] }; }), rules: [avoid(/type:\s*ignore|\bAny\b/, "Fix it rather than silencing the checker.")], answer: w[3] }; } }
  } });
})();

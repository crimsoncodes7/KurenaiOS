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
    "py-abc": { name: "Abstract base classes", lesson: "PY2.7", about: "ABC and @abstractmethod" }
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
      { q: "A subclass writes `__init__` and never calls `super()`. Then…", opts: ["the base's runs first anyway", "the base's never runs", "Python raises an error at once", "the base's runs afterwards"], ans: 1, why: "Your __init__ replaces the base's; calling it is up to you." },
      { q: "Where must `virtual` go in Python so a method can be overridden?", opts: ["Above the base's method", "Above the subclass's method", "On both", "Nowhere"], ans: 3, why: "Every method can be overridden." },
      { q: "A subclass leaves out an abstract method. When do you find out?", opts: ["When you create one", "When the class is defined", "When the method is called", "Never"], ans: 0, why: "The TypeError comes from trying to make the object." },
      { q: "`print(x, file=out)` needs `out` to…", opts: ["inherit from a file class", "be a real open file", "have a write method", "be registered with print first"], ans: 2, why: "That is duck typing: the method is all that matters." }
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
print(f"{counter.lines} lines, {counter.characters} characters")` }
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
      return { prompt: "What does this print?", src: "from abc import ABC, abstractmethod\n\nclass " + w[0] + "(ABC):\n    @abstractmethod\n    def " + w[1] + "(self):\n        pass\n\nclass " + w[2] + "(" + w[0] + "):\n    def " + (has ? w[1] : w[1] + "_all") + "(self):\n        return " + v + "\n\nprint(\"ready\")\ntry:\n    x = " + w[2] + "()\n    print(x." + (has ? w[1] : w[1] + "_all") + "())\nexcept TypeError:\n    print(\"cannot create it\")", why: has ? "Every abstract method is written, so the object can be made." : w[1] + " is still abstract, so creating the object raises TypeError." }; } }
  } });
})();

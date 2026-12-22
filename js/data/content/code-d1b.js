/* Kurenai OS — data/content/code-d1b.js
   Code · deepening module D1, Advanced C# and the runtime · Part B ·
   Memory, D1.6–D1.9 (docs/code-plan.md §3.2), in the app on the FULL
   runtime (where: "sandbox", invariant 105).

   Structs, their copies and their size (D1.6), where values live and what
   the collector does (D1.7), Dispose in full (D1.8), spans and ref structs
   (D1.9). The in-app runtime is Mono on WebAssembly: exact byte counts, the
   generations and the moment an object is collected differ from .NET on a
   computer, so a program prints only what both agree on (zero or not, more
   or fewer), and anything else is a {code} block from a real run. Sources
   are String.raw templates; every program agrees with .NET
   (tools/cs_diff.mjs).                                                   */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var C = String.raw;
  function run(id, cap, src, o) {
    o = typeof o === "string" ? { stdin: o } : (o || {});
    var r = { id: id, cap: cap, src: src, stdin: o.stdin || "" };
    if (o.fails) r.fails = true;
    return { run: r };
  }
  function txt(cap, src) { return { code: { lang: "text", src: src, cap: cap } }; }
  function cs(cap, src) { return { code: { lang: "csharp", src: src, cap: cap } }; }
  function page(t) { return { page: t }; }
  function lesson(ref, o) { K.lesson(ref, o); }
  function pick(r, list) { return list[r(list.length)]; }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(s); }, msg: msg }; }
  function noUse(re, msg, id) { return { id: id || "avoid", test: function (s) { return !re.test(s); }, msg: msg }; }

  /* ================================================================
     D1.6 Structs, copies and layout
     ================================================================ */
  K.add({ concepts: {
    "struct-copies": { name: "Where a struct is copied", lesson: "D1.6", about: "a variable is the struct; a property, a list item or a result is a copy" },
    "hidden-copies": { name: "Copies you did not write", lesson: "D1.6", about: "readonly fields, in parameters and interfaces" },
    "ref-locals": { name: "ref locals and ref returns", lesson: "D1.6", about: "a second name for a variable, instead of a copy of its value" },
    "struct-layout": { name: "The size of a struct", lesson: "D1.6", about: "alignment, padding, and why the order of fields matters" }
  } });
  lesson("D1.6", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "8.8 gave the rule: a struct is copied when it is assigned, passed or returned. The rule is short, but the copies are easy to miss.",
        "`cells[0].Up()` changes the cell when `cells` is an array. When it is a `List<T>`, the same line changes a copy that is thrown away, and nothing warns you.",
        "This lesson answers three questions about any struct: **where is it copied**, **how big is it**, and **should it be a struct at all**?"
      ] },
      page("Core idea"),
      run("copies", "one line, an array and a list, two results", C`var array = new Cell[1];
var list = new List<Cell> { new Cell() };
array[0].Up();
list[0].Up();
Console.WriteLine($"array {array[0].Hits}, list {list[0].Hits}");

Cell taken = array[0];
taken.Up();
Console.WriteLine($"array {array[0].Hits}, taken {taken.Hits}");

struct Cell
{
    public int Hits;
    public void Up() => Hits++;
}`),
      { ul: [
        "`array[0]` **is** a variable. The struct sits there, and `Up` works on it directly.",
        "`list[0]` is a call to an indexer: a method that **returns** a `Cell`. A returned struct is a copy, so `Up` changed the copy.",
        "`Cell taken = array[0]` copies every field. From then on the two are separate.",
        "So ask of any expression: is it a **variable**, or a **value** that something handed me?"
      ] },
      page("Rules"),
      { table: { head: ["Expression", "Gives you", "A change…"], rows: [
        ["a local, a parameter, an ordinary field", "the variable", "stays"],
        ["an array element `xs[i]`", "the variable", "stays"],
        ["a property, or `list[i]`", "a copy", "is lost. Setting a field does not compile (CS1612)"],
        ["the result of a method", "a copy", "is lost"],
        ["a `foreach` variable", "a copy", "is lost. Setting a field does not compile (CS1654)"],
        ["a `readonly` field, or an `in` parameter", "read-only access", "a method may run on a **hidden** copy"],
        ["the struct as an interface or `object`", "a copy in a box on the heap", "stays in the box only"]
      ] } },
      run("hidden", "the readonly field never moves", C`var machine = new Machine();
machine.Run();
machine.Run();
Console.WriteLine($"open {machine.Open}, locked {machine.Locked}");

class Machine
{
    private Counter open = new();
    private readonly Counter locked = new();
    public void Run() { open.Up(); locked.Up(); }
    public int Open => open.N;
    public int Locked => locked.N;
}

struct Counter
{
    public int N { get; private set; }
    public void Up() => N++;
}`),
      { ul: [
        "`locked` may not change, and the compiler cannot promise that `Up` leaves it alone. So it copies `locked` and calls `Up` on the copy. This is a **defensive copy**.",
        "Mark a method `readonly` when it changes nothing: `public readonly int Double() => N * 2;`. Then no copy is needed.",
        "In a `readonly struct` every method is like that, so the hidden copies are gone and nobody can be surprised."
      ] },
      run("zero", "three ways to get a Fraction, one constructor call", C`var made = new Fraction();
Fraction zero = default;
var many = new Fraction[1];
Console.WriteLine($"{made.Bottom} {zero.Bottom} {many[0].Bottom}");

struct Fraction
{
    public int Top, Bottom;
    public Fraction() { Top = 0; Bottom = 1; }
}`),
      { ul: [
        "`default` and the elements of a new array are the struct with **every byte zero**. No constructor runs.",
        "So design a struct whose all-zero value makes sense, or that says clearly when it was never set."
      ] },
      page("Variations"),
      { h: "A second name for a variable: ref" },
      run("reflocal", "middle is board[1], not a copy of it", C`var board = new Cell[3];
ref Cell middle = ref board[1];
middle.Hits++;
middle.Hits++;
Console.WriteLine(board[1].Hits);

middle = new Cell { Hits = 50 };
Console.WriteLine(board[1].Hits);

middle = ref board[2];
middle.Hits = 7;
Console.WriteLine(string.Join(" ", board.Select(c => c.Hits)));

struct Cell { public int Hits; }`),
      { ul: [
        "`ref` in 8.8 passed a caller's variable. A **ref local** is the same idea inside one method: a new name for a variable that already exists.",
        "`middle = value` writes **through** the name, into `board[1]`. `middle = ref board[2]` makes the name mean a different variable."
      ] },
      { h: "Hand out the variable: ref return" },
      run("refreturn", "an indexer that behaves like an array's", C`var grid = new Grid(2, 3);
grid[0, 1].Hits++;
grid[0, 1].Hits++;
grid[1, 2] = new Cell { Hits = 9 };
Console.WriteLine($"{grid[0, 1].Hits} {grid[1, 2].Hits} {grid.Total}");

class Grid(int rows, int columns)
{
    private readonly Cell[] cells = new Cell[rows * columns];
    public ref Cell this[int r, int c] => ref cells[r * columns + c];
    public int Total => cells.Sum(x => x.Hits);
}

struct Cell { public int Hits; }`),
      { ul: [
        "The indexer returns `ref Cell`: the element itself. That is why it can be changed, and assigned, with no `set` (D1.3 wrote the ordinary kind).",
        "`ref readonly Cell` hands out the variable for reading only: no copy, and no change either."
      ] },
      { h: "Every item of a list, in place" },
      run("listspan", "a List keeps its items in an array; here is that array", C`using System.Runtime.InteropServices;

var cells = new List<Cell> { new() { Hits = 1 }, new() { Hits = 2 } };
foreach (ref Cell c in CollectionsMarshal.AsSpan(cells)) c.Hits *= 10;
Console.WriteLine($"{cells[0].Hits} {cells[1].Hits}");

Cell first = cells[0];
first.Hits = 99;
cells[0] = first;
Console.WriteLine(cells[0].Hits);

struct Cell { public int Hits; }`),
      { ul: [
        "`CollectionsMarshal.AsSpan` shows the list's own array (D1.9 is about spans). Do not add or remove items while you use it.",
        "The plain way also works, and is clear: copy out, change, **put back**."
      ] },
      { h: "record struct" },
      run("recordstruct", "== by value, with, and a choice about change", C`var a = new Size(2, 3);
var b = a with { Width = 9 };
b.Height = 4;
Console.WriteLine($"{a} {b}");
Console.WriteLine(a == new Size(2, 3));

var p = new Point(1, 1);
Console.WriteLine(p with { X = 5 });

record struct Size(int Width, int Height);
readonly record struct Point(int X, int Y);`),
      { ul: [
        "A `record class` has `init` properties. A plain `record struct` has properties with a **set**: `b.Height = 4` is allowed.",
        "`readonly record struct` gives `init` back. Make it your first choice for a small value."
      ] },
      { h: "Pass a big one without copying: in" },
      run("in", "the caller's variable, for reading only", C`var m = new Matrix(1, 2, 3, 4, 5, 6, 7, 8);
Console.WriteLine(Trace(in m));
Console.WriteLine(System.Runtime.CompilerServices.Unsafe.SizeOf<Matrix>());

static double Trace(in Matrix m) => m.A + m.D;

readonly record struct Matrix(double A, double B, double C, double D, double E, double F, double G, double H);`),
      { ul: [ "`in` passes the variable, like `ref`, and forbids changing it. It helps with a **large** `readonly struct`. For a small one, a copy is as cheap." ] },
      page("Under the hood"),
      { h: "Alignment and padding" },
      { ul: [
        "A processor reads a number most easily when its address is a multiple of the number's size. This is **alignment**: an `int` (4 bytes) starts at 0, 4, 8…; a `double` (8 bytes) at 0, 8, 16…",
        "To keep that true, unused bytes are left between fields. They are **padding**.",
        "The whole struct is then rounded up to a multiple of its largest alignment, so that the next one in an array is aligned too."
      ] },
      txt("two structs with the same three fields (. is padding)", C`byte   0        8        16       24
Loose  A.......BBBBBBBBC.......        24 bytes
Tight  BBBBBBBBAC......                16 bytes`),
      run("sizes", "the same three fields, in two orders", C`using System.Runtime.CompilerServices;

Console.WriteLine($"Loose {Unsafe.SizeOf<Loose>()}");
Console.WriteLine($"Tight {Unsafe.SizeOf<Tight>()}");
Console.WriteLine($"decimal {Unsafe.SizeOf<decimal>()}, DateTime {Unsafe.SizeOf<DateTime>()}, int? {Unsafe.SizeOf<int?>()}");

readonly record struct Loose(byte A, double B, byte C);
readonly record struct Tight(double B, byte A, byte C);`),
      { ul: [
        "`Unsafe.SizeOf<T>()` gives a type's size in bytes. `sizeof(T)` does the same for the built-in number types.",
        "Largest fields first leaves the least padding. A million `Loose` values waste 8 MB more than a million `Tight` ones.",
        "An `int?` is a struct of a `bool` and an `int`: 5 bytes of data in 8.",
        "C# asks for your fields in the order you wrote them. When a struct holds a **reference**, the runtime may reorder them, and a reference is 8 bytes on a 64-bit computer but 4 in this app. So only measure such a struct; do not rely on its layout."
      ] },
      { h: "Your own layout" },
      run("explicit", "two fields at one place: the bits of a float", C`using System.Runtime.InteropServices;

var bits = new FloatBits { Number = 1.0f };
Console.WriteLine($"{bits.Raw:X8}");
bits.Raw = 0x40490FDB;
Console.WriteLine($"{bits.Number:F4}");

[StructLayout(LayoutKind.Explicit)]
struct FloatBits
{
    [FieldOffset(0)] public float Number;
    [FieldOffset(0)] public int Raw;
}`),
      { ul: [ "`LayoutKind.Explicit` gives each field its position. It is for talking to hardware, file formats and C libraries, not for everyday types." ] },
      page("Pitfalls"),
      { h: "A struct that holds itself — CS0523" },
      run("pit-cycle", "a Node inside a Node inside a Node…", C`var n = new Node { Value = 1 };
Console.WriteLine(n.Value);

struct Node
{
    public int Value;
    public Node Next;
}`),
      "The compiler says the member *causes a cycle in the struct layout*. A struct contains its fields, so its size would have no end. A linked list (12.7) needs a `class`: a reference has a fixed size.",
      { h: "Changing an in parameter — CS8332" },
      run("pit-in", "in means read only", C`var p = new Spot { X = 3 };
Reset(in p);
Console.WriteLine(p.X);

static void Reset(in Spot s) => s.X = 0;

struct Spot { public int X; }`),
      "Use `ref` when the method should change the caller's variable. Better still, return a new value.",
      { h: "The constructor that never ran — NullReferenceException" },
      run("pit-default", "an array of structs is an array of zeros", C`var labels = new Label[2];
labels[0] = new Label("first");
foreach (Label l in labels) Console.WriteLine(l.Text.Length);

readonly struct Label(string text)
{
    public string Text { get; } = text;
}`),
      "`labels[1]` was never constructed, so `Text` is null, although its type says it cannot be. No warning is given. Give it a safe reading: `public string Text => text ?? \"\";`.",
      { h: "A struct behind an interface" },
      run("pit-box", "c went into a box; the box moved on without it", C`var c = new Counter();
IStep s = c;
s.Step();
s.Step();
Console.WriteLine($"c {c.N}, box {((Counter)s).N}");

interface IStep { void Step(); }
struct Counter : IStep
{
    public int N;
    public void Step() => N++;
}`),
      "`IStep s = c` **boxes** (8.8): it copies `c` into an object on the heap. A generic method `Go<T>(ref T t) where T : IStep` calls `Step` on the variable itself, with no box.",
      { h: "An enumerator in a readonly field" },
      run("pit-enum", "it never gets to the first item", C`var r = new Reader(new List<int> { 5, 6, 7 });
Console.WriteLine($"{r.Next()} {r.Next()} {r.Next()}");

class Reader(List<int> items)
{
    private readonly List<int>.Enumerator walk = items.GetEnumerator();
    public int Next() { walk.MoveNext(); return walk.Current; }
}`),
      "`List<T>.Enumerator` is a struct that changes. The `readonly` field makes `MoveNext` work on a hidden copy. Take `readonly` off a field that holds a changing struct.",
      page("Choosing"),
      { table: { head: ["Choose", "When"], rows: [
        ["`readonly record struct`", "a small value: a point, an amount, an id. Two with the same content are the same thing"],
        ["`readonly struct`", "the same, when you want to write equality and printing yourself"],
        ["a plain `struct`", "rarely: a private working value, kept in an array and changed in place"],
        ["`record` (a class)", "data with several or large members, compared by value"],
        ["`class`", "anything with an identity, a changing state, or a base class. The usual choice"]
      ] } },
      { ul: [
        "Microsoft's design guideline for a struct: it stands for **one value**, is **under 16 bytes**, never changes, and is seldom boxed. The 16 is a rule of thumb: measure before you argue about 24.",
        "A plain `struct` has no `==`, and its inherited `Equals` boxes and may use reflection (D1.11). A record struct writes both for you."
      ] },
      page("Connections"),
      { ul: [
        "**Back:** 8.8 value types and boxing; 8.9 a Vector struct; D1.3 indexers; D1.5 `readonly struct`.",
        "**Next:** D1.7 where these values live; D1.9 `ref struct` and spans, which are built on `ref`.",
        "**AQA:** 4.1.1.1 user-defined data types built from the language's own (records); 4.1.1.11 parameters by value and by reference."
      ] },
      page("Good practice"),
      { ul: [
        "Make every struct `readonly`, until you have a reason not to. Most surprises on these pages need a struct that changes.",
        "A struct that must change belongs in a local variable or an array. Change it there, not through a property.",
        "Keep `ref` inside a type or a method. In a public method, returning a new value is easier to follow.",
        "Reorder fields for size only when there are very many of the struct."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Votes that stick*, *A grid you can write to* and *How big is this struct?*" ] },
      page("Quick reference"),
      run("qr", "copy, second name, write back", C`var xs = new P[] { new(1), new(2) };
P copy = xs[0];
copy.X = 100;
ref P same = ref xs[1];
same.X = 200;
Console.WriteLine($"{xs[0].X} {xs[1].X}");

record struct P(int X);`),
      { ul: [
        "Variable: local, field, array element, `ref`. Copy: property, list item, result, `foreach` item.",
        "`ref var x = ref xs[i];` · `public ref T this[int i] => ref items[i];` · `foreach (ref var x in span)`.",
        "`default` and new arrays skip the constructor.",
        "Size: each field at a multiple of its own size, largest first for the least padding."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS1612", "changing a field of a copy that a property or list returned", "Rules"],
        ["CS0523", "a struct that contains itself", "Pitfalls"],
        ["CS8332", "changing an `in` parameter", "Pitfalls"],
        ["CS8340", "a field of a `readonly struct` that is not `readonly`", "Rules"],
        ["NullReferenceException", "a reference inside a `default` struct", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var list = new List<Tally> { new Tally { N = 1 } };
Tally t = list[0];
t.N += 5;
list.Add(t);
t.N += 5;
Console.WriteLine($"{list[0].N} {list[1].N} {t.N}");

struct Tally { public int N; }`, why: "t is a copy of item 0, and Add copies t into the list as it is at that moment. The last change reaches t only.", concepts: ["struct-copies"] },
        { id: "p2", src: C`var a = new Odometer();
Drive(in a);
Drive(in a);
Console.WriteLine(a.Km);

static void Drive(in Odometer o) => o.Add(10);

struct Odometer
{
    public int Km { get; private set; }
    public void Add(int km) => Km += km;
}`, why: "o is read-only, and Add is not marked readonly, so each call runs on a hidden copy. a never moves.", concepts: ["hidden-copies"] },
        { id: "p3", src: C`int[] xs = { 1, 2, 3 };
ref int r = ref xs[0];
r = xs[2];
r = ref xs[1];
r *= 10;
Console.WriteLine(string.Join(" ", xs));`, why: "r = xs[2] writes 3 into xs[0]. r = ref xs[1] moves the name, and the multiplication then changes xs[1].", concepts: ["ref-locals"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so the change reaches the array.", src: C`var seats = new Seat[2];
@@ Seat s = ref seats[1];
s.Taken = true;
Console.WriteLine($"{seats[0].Taken} {seats[1].Taken}");

struct Seat { public bool Taken; }`, out: "False True", answer: "ref", concepts: ["ref-locals"] },
        { id: "f2", q: "Fill the gap with the size in bytes of `Pixel`: an int, then a byte.", src: C`int guess = @@;
Console.WriteLine(guess == System.Runtime.CompilerServices.Unsafe.SizeOf<Pixel>());

readonly record struct Pixel(int Colour, byte Alpha);`, out: "True", answer: "8", concepts: ["struct-layout"] }
      ],
      bug: [
        { id: "b1", q: "Every price should go up by 10: it should print 60 90.", src: C`var items = new Item[] { new() { Pence = 50 }, new() { Pence = 80 } };
foreach (Item i in items)
{
    Item changed = i;
    changed.Pence += 10;
}
Console.WriteLine($"{items[0].Pence} {items[1].Pence}");

struct Item { public int Pence; }`, out: "60 90", fixedText: "prints 60 90", why: "i is a copy, and changed is a copy of that. Use a for loop with items[k].Pence += 10, or foreach (ref Item i in items.AsSpan()).", concepts: ["struct-copies"] },
        { id: "b2", q: "The lift should be at floor 2 after two calls to Up.", src: C`var building = new Building();
building.Up();
building.Up();
Console.WriteLine(building.Floor);

class Building
{
    private readonly Lift lift = new();
    public void Up() => lift.Rise();
    public int Floor => lift.Floor;
}

struct Lift
{
    public int Floor { get; private set; }
    public void Rise() => Floor++;
}`, out: "2", fixedText: "prints 2", why: "The field is readonly, so Rise runs on a defensive copy each time. Take readonly off the field, or make Lift a class.", concepts: ["hidden-copies"] }
      ]
    },
    flashcards: [
      ["Why does `list[0].Up()` not change a struct in a List?", "The indexer returns a copy, and Up runs on that copy."],
      ["Why does `array[0].Up()` change a struct in an array?", "An array element is a variable, so the method works on the struct itself."],
      ["What is a defensive copy?", "The hidden copy C# makes when a method that might change a struct is called on a readonly variable."],
      ["What does marking a struct's method `readonly` promise?", "That it changes no field, so it can run on a readonly variable without a copy."],
      ["Which values of a struct skip its constructor?", "`default` and the elements of a new array: every byte is zero."],
      ["What is a ref local?", "A second name for an existing variable: `ref int x = ref xs[2];`."],
      ["What is padding?", "Unused bytes left between fields so that each one starts at a multiple of its size."],
      ["Which order of fields wastes the least space in a struct?", "Largest first."],
      ["What is the difference between `record struct` and `readonly record struct`?", "The first has properties with set; in the second they are init, so it cannot change."],
      ["When is a struct a good choice?", "For one small value that never changes and is rarely boxed. Otherwise use a class."]
    ],
    quiz: [
      { q: "`shop.Till` is a property of a struct type. What does `shop.Till.Add(5);` do?", opts: ["adds 5 to the shop's till", "adds 5 to a copy, which is lost", "fails to compile with CS1612", "boxes the till, then adds 5"], ans: 1, why: "The property returns a copy. Only setting a field or property of it is refused by the compiler; calling a method is not." },
      { q: "What is the size of `struct S { byte A; int B; byte C; }`?", opts: ["6 bytes", "8 bytes", "12 bytes", "16 bytes"], ans: 2, why: "B must start at 4, C sits at 8, and the total of 9 is rounded up to a multiple of 4." },
      { q: "Which type is the best start for an amount of money, held as a long and compared by value?", opts: ["a readonly record struct", "a class with a set for the amount", "a struct with a public field", "a record struct with a set"], ans: 0, why: "It is one small value that should not change, and a record struct brings the equality." },
      { q: "`ref Cell c = ref grid[4];` then `c = new Cell();`. What has happened?", opts: ["c now names a new, separate cell", "the compiler refuses the second line", "grid still holds the old cell at 4", "element 4 of grid is now the new cell"], ans: 3, why: "Assigning to a ref local writes through it. Only `c = ref …` makes it name something else." },
      { q: "Why may a struct not have a field of its own type?", opts: ["it would have to be boxed", "its size would be endless", "structs cannot be null-checked", "fields must be built-in types"], ans: 1, why: "A struct contains its fields, so it would contain itself without end. A class holds only a reference." }
    ]
  });
  K.add({ tasks: {
    "D1.6-votes": { lesson: "D1.6", title: "Votes that stick", tier: "core", minutes: 15, concepts: ["struct-copies"],
      statement: ["Votes come in as `NAME yes` or `NAME no`, one per line, up to an empty line. They are counted in a `Dictionary<string, Tally>`, where `Tally` is a struct.", "The starter counts into copies, so every tally stays at 0. Make the votes stick, and keep `Tally` a struct. Then print each name in alphabetical order as `NAME YES-NO`, and last `total N`."],
      starter: C`var votes = new Dictionary<string, Tally>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    votes.TryAdd(p[0], new Tally());
    Tally t = votes[p[0]];
    if (p[1] == "yes") t.Yes++; else t.No++;
}
foreach (string name in votes.Keys.Order(StringComparer.Ordinal))
    Console.WriteLine($"{name} {votes[name].Yes}-{votes[name].No}");
Console.WriteLine($"total {votes.Values.Sum(t => t.Yes + t.No)}");

struct Tally { public int Yes, No; }
`,
      examples: [{ stdin: "Kai yes\nAda no\nKai yes\nKai no", out: "Ada 0-1\nKai 2-1\ntotal 4" }],
      hidden: [{ stdin: "Lin no", out: "Lin 0-1\ntotal 1" }, { stdin: "", out: "total 0" }, { stdin: "b yes\na yes\nb yes\na no\nb yes", out: "a 1-1\nb 3-0\ntotal 5" }],
      rules: [uses(/struct\s+Tally/, "Keep Tally a struct."), uses(/Dictionary<\s*string\s*,\s*Tally\s*>/, "Keep the Dictionary<string, Tally>.", "dictionary"), noUse(/\bclass\b/, "No class: the struct can do this.")],
      hints: ["`Tally t = votes[p[0]];` copies the tally out. What happens to the changed copy?", "Put it back: votes[p[0]] = t; after the change.", "Or get the variable itself: ref Tally t = ref CollectionsMarshal.GetValueRefOrAddDefault(votes, p[0], out _); from System.Runtime.InteropServices."],
      answer: C`var votes = new Dictionary<string, Tally>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    votes.TryAdd(p[0], new Tally());
    Tally t = votes[p[0]];
    if (p[1] == "yes") t.Yes++; else t.No++;
    votes[p[0]] = t;
}
foreach (string name in votes.Keys.Order(StringComparer.Ordinal))
    Console.WriteLine($"{name} {votes[name].Yes}-{votes[name].No}");
Console.WriteLine($"total {votes.Values.Sum(t => t.Yes + t.No)}");

struct Tally { public int Yes, No; }` },
    "D1.6-grid": { lesson: "D1.6", title: "A grid you can write to", tier: "core", minutes: 20, concepts: ["ref-locals", "struct-copies"],
      statement: ["Write a class `Grid` that keeps its cells in **one** `Cell[]`. Its indexer `grid[row, column]` returns the cell itself, by `ref`. Write `Swap(ref Cell a, ref Cell b)` too. `Cell` is the struct in the starter.", "The first line gives `ROWS COLUMNS`. Then come commands, up to an empty line: `add R C N` adds N to a cell's `Value`; `swap R C R C` swaps two cells; `best` prints the largest value, then sets that cell to 0 (the first one, row by row, if several are largest). At the end print the rows, the values separated by spaces."],
      starter: C`string[] size = (Console.ReadLine() ?? "").Split(' ');
int rows = int.Parse(size[0]), columns = int.Parse(size[1]);
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
}

struct Cell { public int Value; }
`,
      examples: [{ stdin: "2 3\nadd 0 1 5\nadd 1 2 8\nadd 0 1 1\nswap 0 0 0 1\nbest", out: "8\n6 0 0\n0 0 0" }],
      hidden: [{ stdin: "1 1\nadd 0 0 4\nadd 0 0 -9", out: "-5" }, { stdin: "2 2\nadd 0 1 3\nadd 1 0 3\nbest\nbest\nbest", out: "3\n3\n0\n0 0\n0 0" }, { stdin: "3 2\nadd 2 1 7\nswap 2 1 0 0\nswap 1 1 1 1", out: "7 0\n0 0\n0 0" }],
      rules: [uses(/ref\s+Cell\s+this\s*\[/, "The indexer returns ref Cell."), uses(/Swap\s*\(\s*ref\s+Cell\s+\w+\s*,\s*ref\s+Cell/, "Write Swap(ref Cell a, ref Cell b).", "swap"), uses(/struct\s+Cell/, "Cell stays a struct.", "struct"), noUse(/Cell\s*\[\s*,|int\s*\[\s*,|Cell\[\]\[\]/, "Keep the cells in one Cell[].")],
      hints: ["class Grid(int rows, int columns) { private readonly Cell[] cells = new Cell[rows * columns]; public ref Cell this[int r, int c] => ref cells[r * columns + c]; }", "add: grid[r, c].Value += n; swap: Swap(ref grid[a, b], ref grid[c, d]);", "best: ref Cell top = ref grid[0, 0]; for each cell, if (grid[r, c].Value > top.Value) top = ref grid[r, c]; then print top.Value and set it to 0."],
      answer: C`string[] size = (Console.ReadLine() ?? "").Split(' ');
int rows = int.Parse(size[0]), columns = int.Parse(size[1]);
var grid = new Grid(rows, columns);
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    int[] n = p.Skip(1).Select(int.Parse).ToArray();
    if (p[0] == "add") grid[n[0], n[1]].Value += n[2];
    else if (p[0] == "swap") Swap(ref grid[n[0], n[1]], ref grid[n[2], n[3]]);
    else
    {
        ref Cell top = ref grid[0, 0];
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < columns; c++)
                if (grid[r, c].Value > top.Value) top = ref grid[r, c];
        Console.WriteLine(top.Value);
        top.Value = 0;
    }
}
for (int r = 0; r < rows; r++)
{
    var row = new List<int>();
    for (int c = 0; c < columns; c++) row.Add(grid[r, c].Value);
    Console.WriteLine(string.Join(" ", row));
}

static void Swap(ref Cell a, ref Cell b) => (a, b) = (b, a);

class Grid(int rows, int columns)
{
    private readonly Cell[] cells = new Cell[rows * columns];
    public ref Cell this[int r, int c] => ref cells[r * columns + c];
}

struct Cell { public int Value; }` },
    "D1.6-size": { lesson: "D1.6", title: "How big is this struct?", tier: "stretch", minutes: 25, concepts: ["struct-layout"],
      statement: ["Each line lists the field types of a struct in order. Work out its size by the two rules of *Alignment and padding*: a field starts at the next multiple of its own size, and the total is rounded up to a multiple of the largest field.", "The types are `byte` and `bool` (1 byte), `short` and `char` (2), `int` and `float` (4), `long` and `double` (8). For each line print the size, the number of padding bytes, and the smallest size any order of the fields can give: `SIZE bytes, P padding, best B`. Stop at an empty line."],
      starter: C`string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] fields = line.Split(' ');
}
`,
      examples: [{ stdin: "byte double byte\nint int", out: "24 bytes, 14 padding, best 16\n8 bytes, 0 padding, best 8" }],
      hidden: [{ stdin: "byte int byte short", out: "12 bytes, 4 padding, best 8" }, { stdin: "bool\nchar byte char\nlong byte", out: "1 bytes, 0 padding, best 1\n6 bytes, 1 padding, best 6\n16 bytes, 7 padding, best 16" }, { stdin: "byte short byte int byte long byte", out: "32 bytes, 14 padding, best 24" }],
      rules: [noUse(/\bSizeOf\b|\bsizeof\b/, "Work it out from the rules: no SizeOf.")],
      hints: ["int SizeOfType(string t) => t switch { \"byte\" or \"bool\" => 1, \"short\" or \"char\" => 2, \"int\" or \"float\" => 4, _ => 8 };", "Round up n to a multiple of m: (n + m - 1) / m * m. For each field: at = Up(at, size); at += size; and remember the largest.", "One method Layout(IEnumerable<int> sizes) returns the total. The best order is largest first: Layout(sizes.OrderDescending())."],
      answer: C`string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    int[] sizes = line.Split(' ').Select(Bytes).ToArray();
    int size = Layout(sizes);
    Console.WriteLine($"{size} bytes, {size - sizes.Sum()} padding, best {Layout(sizes.OrderDescending())}");
}

static int Bytes(string type) => type switch
{
    "byte" or "bool" => 1,
    "short" or "char" => 2,
    "int" or "float" => 4,
    _ => 8
};

static int Up(int n, int multiple) => (n + multiple - 1) / multiple * multiple;

static int Layout(IEnumerable<int> sizes)
{
    int at = 0, largest = 1;
    foreach (int s in sizes)
    {
        at = Up(at, s) + s;
        largest = Math.Max(largest, s);
    }
    return Up(at, largest);
}` }
  }, cards: {
    "uD16-copies": { title: "Did the struct change?", lesson: "D1.6", concepts: ["struct-copies"], kind: "predict",
      vary: function (r, n) {
        var a = 1 + r(9), k = 2 + r(8), decl = C`

struct Cup
{
    public int Ml;
    public void Pour(int ml) => Ml += ml;
}`;
        var v = [
          ["an array element", C`var xs = new Cup[] { new() { Ml = ${a} } };
xs[0].Pour(${k});
Cup c = xs[0];
c.Pour(${k});
Console.WriteLine($"{xs[0].Ml} {c.Ml}");${decl}`],
          ["a list item", C`var xs = new List<Cup> { new() { Ml = ${a} } };
xs[0].Pour(${k});
Cup c = xs[0];
c.Pour(${k});
Console.WriteLine($"{xs[0].Ml} {c.Ml}");${decl}`],
          ["a property and a field", C`var t = new Tray();
t.Left = new Cup { Ml = ${a} };
t.Right = t.Left;
t.Left.Pour(${k});
t.Right.Pour(${k});
Console.WriteLine($"{t.Left.Ml} {t.Right.Ml}");

class Tray { public Cup Left; public Cup Right { get; set; } }${decl}`],
          ["a list, put back", C`var xs = new List<Cup> { new() { Ml = ${a} } };
Cup c = xs[0];
c.Pour(${k});
xs[0] = c;
c.Pour(${k});
Console.WriteLine($"{xs[0].Ml} {c.Ml}");${decl}`]
        ][n % 4];
        return { prompt: "What does this print?", label: v[0], params: [], src: v[1],
          hint: "An array element and a field are variables. A property and a list item are copies." };
      } },
    "uD16-hidden": { title: "Whose copy moved?", lesson: "D1.6", concepts: ["hidden-copies"], kind: "predict",
      vary: function (r, n) {
        var k = 2 + r(3), step = 1 + r(5), calls = "", form = n % 3;
        for (var i = 0; i < k; i++) calls += form === 2 ? "Go(in c);\n" : "m.Go();\n";
        var cnt = C`struct Count
{
    public int N { get; private set; }
    public void Up() => N += ${step};
}`;
        var src = form === 2
          ? "var c = new Count();\nc.Up();\n" + calls + "Console.WriteLine(c.N);\n\nstatic void Go(in Count x) => x.Up();\n\n" + cnt
          : "var m = new Meter();\n" + calls + "Console.WriteLine(m.Total);\n\nclass Meter\n{\n    private " + (form ? "readonly " : "") + "Count count = new();\n    public void Go() => count.Up();\n    public int Total => count.N;\n}\n\n" + cnt;
        return { prompt: "What does this print?", label: ["an ordinary field", "a readonly field", "an in parameter"][form], params: [], src: src,
          hint: "A method that is not marked readonly runs on a copy when the variable may not change." };
      } },
    "uD16-ref": { title: "Return the variable", lesson: "D1.6", concepts: ["ref-locals"], kind: "write",
      vary: function (r, n) {
        var big = n % 2 === 0, name = big ? "Largest" : "Smallest", to = r(2) ? 0 : 50 + r(40), op = big ? ">" : "<";
        var lists = [[4, 9, 2], [7, 1, 8, 3], [5]].map(function (xs) { return xs.map(function (x) { return x + r(3) * 10; }); });
        var out = function (xs) { var i = xs.indexOf(Math[big ? "max" : "min"].apply(Math, xs)); return xs.map(function (x, j) { return j === i ? to : x; }).join(" "); };
        var starter = "int[] xs = (Console.ReadLine() ?? \"\").Split(' ').Select(int.Parse).ToArray();\n" + name + "(xs) = " + to + ";\nConsole.WriteLine(string.Join(\" \", xs));\n";
        return { prompt: "Write `static ref int " + name + "(int[] xs)`. It returns the " + name.toLowerCase() + " element itself (the first, if several are equal), so that the starter's `" + name + "(xs) = " + to + ";` changes the array.", label: name + " = " + to, params: [name, String(to)], starter: starter,
          cases: lists.map(function (xs) { return { stdin: xs.join(" "), out: out(xs) }; }),
          rules: [{ id: "ref", test: function (s) { return /return\s+ref\b|=>\s*ref\b/.test(s); }, msg: "Return the element with return ref." }],
          hint: "Keep the index of the best element, then return ref xs[best]. Or move a ref local: best = ref xs[i];",
          answer: starter + "\nstatic ref int " + name + "(int[] xs)\n{\n    int best = 0;\n    for (int i = 1; i < xs.Length; i++)\n        if (xs[i] " + op + " xs[best]) best = i;\n    return ref xs[best];\n}" };
      } },
    "uD16-size": { title: "How many bytes?", lesson: "D1.6", concepts: ["struct-layout"], kind: "predict",
      vary: function (r, n) {
        var big = [["double", "X"], ["int", "X"], ["long", "X"], ["short", "X"]][n % 4], small = pick(r, [["byte", "A"], ["bool", "A"]]), other = pick(r, [["byte", "B"], ["short", "B"], ["int", "B"]]);
        var order = pick(r, [[small, big, other], [big, small, other], [other, small, big], [small, other, big]]);
        return { prompt: "What does this print?", label: order.map(function (f) { return f[0]; }).join(", "), params: [],
          src: "using System.Runtime.CompilerServices;\n\nConsole.WriteLine(Unsafe.SizeOf<S>());\n\nreadonly record struct S(" + order.map(function (f) { return f[0] + " " + f[1]; }).join(", ") + ");",
          hint: "Each field starts at a multiple of its own size. The total is rounded up to a multiple of the largest." };
      } }
  } });

  /* ================================================================
     D1.7 The stack, the heap and the garbage collector
     ================================================================ */
  /* the measuring method, the same in every program that counts bytes */
  var BYTES = C`
static long Bytes(Action work)
{
    work();
    long before = GC.GetAllocatedBytesForCurrentThread();
    work();
    return GC.GetAllocatedBytesForCurrentThread() - before;
}`;
  K.add({ concepts: {
    "where-values-live": { name: "Where a value lives", lesson: "D1.7", about: "a value lives where its variable lives" },
    "reachability": { name: "What keeps an object alive", lesson: "D1.7", about: "roots, and every chain of references from them" },
    "counting-allocations": { name: "Counting allocations", lesson: "D1.7", about: "how many bytes a piece of code asks the heap for" },
    "managed-leaks": { name: "Leaks the collector cannot see", lesson: "D1.7", about: "static lists, caches and events that never let go" }
  } });
  lesson("D1.7", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "\"Structs live on the stack, classes live on the heap.\" You will hear this everywhere, and it is **wrong**. A struct inside an array is on the heap, with the array.",
        "It matters when a program slows down because it makes too much rubbish, or when its memory grows all day although \"C# cleans up by itself\".",
        "This lesson gives the rule that is right, a way to **measure** what a method allocates, and the few things that keep objects alive for too long."
      ] },
      page("Core idea"),
      { callout: { t: "def", h: "The rule", body: ["**A value lives where its variable lives.** An object made with `new` from a class, an array or a string lives on the heap, and variables hold references to it."] } },
      run("places", "one struct type, five places", C`object? box = null;
Point[]? row = null;
Line? line = null;
int seen = 0;

Say("a local variable", () => { var p = new Point(1, 2); seen += p.X; });
Say("elements of an array", () => { row = new Point[8]; row[3] = new Point(1, 2); });
Say("a field of an object", () => { line = new Line { From = new Point(1, 2) }; });
Say("boxed as object", () => { box = new Point(1, 2); });
Say("captured by a lambda", () => { var p = new Point(1, 2); Func<int> f = () => p.X; seen += f(); });

static void Say(string where, Action work) =>
    Console.WriteLine($"{where}: {(Bytes(work) == 0 ? "no heap" : "heap")}");
${BYTES}

readonly record struct Point(int X, int Y);
class Line { public Point From; }`),
      { ul: [
        "`Point` is a struct all five times. Only the **local variable** needed nothing from the heap.",
        "In the array, the points lie inside the array object. In `Line`, the point is part of the line object. The box is an object made to hold it.",
        "A captured local lives in an object the compiler makes, because the lambda may outlive the method (9.4).",
        "`Bytes` runs the work twice and counts the second run. *Rules* explains why."
      ] },
      txt("three local variables, and what each one holds", C`stack: Main's frame            heap
  p     (1, 2)
  row   ------------------->   Point[] (0,0) (0,0) (0,0) (1,2) ...
  line  ------------------->   Line    From = (1, 2)`),
      page("Rules"),
      { table: { head: ["The variable is…", "The value lives…", "Until…"], rows: [
        ["a local or a parameter", "in the method's **frame** on the stack, or in a processor register", "the method returns"],
        ["a field of a class", "inside that object, on the heap", "the object is collected"],
        ["an array element", "inside the array, on the heap", "the array is collected"],
        ["a field of a struct", "wherever that struct lives", "the struct goes"],
        ["`static`", "in storage that belongs to the type", "the program ends"],
        ["captured by a lambda, or kept across a `yield return` or an `await`", "in an object the compiler makes, on the heap", "the object is collected"]
      ] } },
      { ul: [
        "For a **reference** type, this table is about the reference. The object itself is on the heap.",
        "What C# **guarantees** is the behaviour: when a value is copied, and how long a variable lasts. The stack is how .NET keeps that promise, not part of it.",
        "So .NET is free to do better. Since .NET 10 its optimiser can put a small array or a delegate on the **stack**, when it can prove that nothing outside the method will ever see it."
      ] },
      { h: "Counting" },
      { ul: [
        "`GC.GetAllocatedBytesForCurrentThread()` is the number of bytes this thread has ever asked the heap for. It only goes up: freeing does not lower it.",
        "Take it before and after, and subtract. The **first** run of any code also builds things that are kept, such as `static` fields and cached lambdas. So run the work once to **warm up**, then measure.",
        "Exact counts depend on the runtime and the computer. **Zero** or not zero, and more or fewer, are what you can compare.",
        "An optimised build (`-c Release`) may remove an allocation that these programs show. Measure the build you ship."
      ] },
      { h: "What the collector does" },
      { ul: [
        "The **garbage collector** (GC) runs when it judges that enough has been allocated. It starts from the **roots**: locals of running methods, `static` fields, and a few handles of the runtime's own.",
        "Everything it can reach from a root by following references stays. The rest is unreachable, and its memory is used again.",
        "You do not decide **when**. An unreachable object may stay in memory for a long time."
      ] },
      run("reach", "100 photos are made; the album holds every fourth", C`using System.Runtime.CompilerServices;

var album = new List<Photo>();
var watch = Load(album);
Collect();
Console.WriteLine($"in the album: {album.Count}");
Console.WriteLine($"the 25 are alive: {album.All(p => p.Data.Length > 0)}");
Console.WriteLine($"most others are gone: {watch.Count(w => w.TryGetTarget(out _)) < 50}");

album.Clear();
Collect();
Console.WriteLine($"album cleared, most of all are gone: {watch.Count(w => w.TryGetTarget(out _)) < 10}");

static void Collect() { GC.Collect(); GC.WaitForPendingFinalizers(); GC.Collect(); }

[MethodImpl(MethodImplOptions.NoInlining)]
static List<WeakReference<Photo>> Load(List<Photo> album)
{
    var watch = new List<WeakReference<Photo>>();
    for (int i = 0; i < 100; i++)
    {
        var p = new Photo();
        if (i % 4 == 0) album.Add(p);
        watch.Add(new WeakReference<Photo>(p));
    }
    return watch;
}

class Photo { public byte[] Data = new byte[1000]; }`),
      { ul: [
        "A `WeakReference<T>` points at an object **without** keeping it alive. `TryGetTarget` says whether it is still there.",
        "`Load` is a method of its own (`NoInlining` keeps it one), so no local of the main program still holds a photo.",
        "`GC.Collect()` is here to show the effect. In a real program, leave the timing to the collector."
      ] },
      page("Variations"),
      { h: "Two objects that point at each other" },
      run("cycle", "a ring of references does not keep itself alive", C`using System.Runtime.CompilerServices;

var watch = Rings();
GC.Collect();
GC.WaitForPendingFinalizers();
GC.Collect();
Console.WriteLine($"most rings are gone: {watch.Count(w => w.IsAlive) < 10}");

[MethodImpl(MethodImplOptions.NoInlining)]
static List<WeakReference> Rings()
{
    var watch = new List<WeakReference>();
    for (int i = 0; i < 100; i++)
    {
        var a = new Person();
        var b = new Person { Friend = a };
        a.Friend = b;
        watch.Add(new WeakReference(a));
    }
    return watch;
}

class Person { public Person? Friend; }`),
      { ul: [ "The question is never \"does anyone refer to it?\" but \"can a **root** reach it?\". Nobody outside the ring can." ] },
      { h: "What does this line cost?" },
      run("costs", "everyday lines, measured", C`string name = "Ada";
int n = 4, seen = 0;
var list = new List<int> { 1, 2, 3 };
IEnumerable<int> same = list;

Say("name + n", () => { string s = name + n; seen += s.Length; });
Say("Substring", () => { seen += name.Substring(1).Length; });
Say("list[0]", () => { seen += list[0]; });
Say("foreach over List", () => { foreach (int x in list) seen += x; });
Say("foreach over IEnumerable", () => { foreach (int x in same) seen += x; });
Say("Where", () => { foreach (int x in list.Where(x => x > 1)) seen += x; });
Say("an int as an object", () => { object o = n; seen += (int)o; });

static void Say(string what, Action work) =>
    Console.WriteLine($"{what}: {(Bytes(work) == 0 ? "nothing" : "allocates")}");
${BYTES}`),
      { ul: [
        "Every new string is a new object.",
        "`foreach` over a `List<T>` uses its **struct** enumerator, so it costs nothing. Through `IEnumerable<T>` that struct has to be boxed.",
        "A LINQ call makes an iterator object, however long the list is. That is a small price; it matters only in code that runs very often."
      ] },
      { h: "Capture, or not" },
      run("capture", "a lambda that captures makes an object each time", C`int[] marks = { 4, 7, 2, 9 };
int limit = 5, hits = 0;

long fixedLimit = Bytes(() => { hits = marks.Count(static m => m > 5); });
long captured = Bytes(() => { int above = limit; hits = marks.Count(m => m > above); });
Console.WriteLine($"no capture: {(fixedLimit == 0 ? "nothing" : "allocates")}");
Console.WriteLine($"captures above: {(captured == 0 ? "nothing" : "allocates")}");
${BYTES}`),
      { ul: [ "A lambda with no capture is made once and kept. `static` in front of it lets the compiler check that it captures nothing (9.4)." ] },
      { h: "Use it again" },
      run("reuse", "a new list, a list with room, and one list emptied each time", C`var kept = new List<int>();

long grown = Bytes(() => { var xs = new List<int>(); Fill(xs); });
long sized = Bytes(() => { var xs = new List<int>(100); Fill(xs); });
long reused = Bytes(() => { kept.Clear(); Fill(kept); });
Console.WriteLine($"a known size costs less: {sized < grown}");
Console.WriteLine($"cleared and reused: {(reused == 0 ? "nothing" : "allocates")}");

static void Fill(List<int> xs) { for (int i = 0; i < 100; i++) xs.Add(i); }
${BYTES}`),
      { ul: [
        "A growing list makes a new, larger array and copies into it, again and again. Say the size when you know it.",
        "`Clear()` empties a list and keeps its array."
      ] },
      { h: "An event that never lets go" },
      run("event", "nobody holds the pages, except the feed", C`var feed = new Feed();
OpenAndClose(feed, unsubscribe: false);
OpenAndClose(feed, unsubscribe: false);
feed.Post("news");
Console.WriteLine($"{feed.Listeners} listening");

OpenAndClose(feed, unsubscribe: true);
Console.WriteLine($"{feed.Listeners} listening");

static void OpenAndClose(Feed feed, bool unsubscribe)
{
    var page = new Page();
    feed.Posted += page.Show;
    if (unsubscribe) feed.Posted -= page.Show;
}

class Feed
{
    public event Action<string>? Posted;
    public void Post(string text) => Posted?.Invoke(text);
    public int Listeners => Posted?.GetInvocationList().Length ?? 0;
}

class Page { public void Show(string text) => Console.WriteLine($"a closed page shows {text}"); }`),
      { ul: [
        "`feed.Posted += page.Show` stores a delegate, and the delegate refers to the page (9.7). As long as the feed lives, so does every page.",
        "This is the commonest **memory leak** in C#: the objects are reachable, so the collector is right to keep them. The fix is `-=`. D1.8 wraps it so that it cannot be forgotten."
      ] },
      page("Under the hood"),
      { ul: [
        "Allocating is cheap: .NET hands out the next free bytes and moves a pointer. The cost comes later, when the collector must look at what is still alive.",
        "Most objects die young. So the heap is split into **generations**. New objects are in generation 0, which is collected often and quickly. What survives moves to 1, and then to 2, which is collected seldom.",
        "After a collection the survivors may be moved together, and every reference to them is updated. So an object has no fixed address.",
        "An array of 85,000 bytes or more goes to the **large object heap**, which is collected together with generation 2. Making many of these is the expensive kind of allocation."
      ] },
      cs("which generation is it in? (.NET 10 on a computer)", C`var kept = new object();
Console.Write(GC.GetGeneration(kept));
GC.Collect();
Console.Write(" " + GC.GetGeneration(kept));
GC.Collect();
Console.WriteLine(" " + GC.GetGeneration(kept));
Console.WriteLine($"80,000 bytes: {GC.GetGeneration(new byte[80_000])}");
Console.WriteLine($"90,000 bytes: {GC.GetGeneration(new byte[90_000])}");`),
      txt("its output", C`0 1 2
80,000 bytes: 0
90,000 bytes: 2`),
      { ul: [ "This is not run here: the runtime in this app has only two generations, so it prints other numbers. That is the best reason not to build a program on them." ] },
      page("Pitfalls"),
      { h: "A ref parameter in a lambda — CS1628" },
      run("pit-ref", "the lambda may outlive the variable", C`int score = 0;
Action add = Adder(ref score);
add();
Console.WriteLine(score);

static Action Adder(ref int n) => () => n++;`),
      "The compiler *cannot use ref, out, or in parameter 'n' inside* a lambda. A captured variable moves to the heap so that it can outlive the method. A `ref` parameter is somebody else's variable: it cannot be moved. Copy it into a local, or pass an object.",
      { h: "More than one array can hold — OutOfMemoryException" },
      run("pit-big", "one array of two thousand million ints", C`try
{
    var all = new int[int.MaxValue];
    Console.WriteLine(all.Length);
}
catch (OutOfMemoryException) { Console.WriteLine("refused: OutOfMemoryException"); }`),
      "An array is **one** block, and there is a limit to its length. Usually this exception means something simpler: a list that is never emptied. Read a file line by line (6.2) rather than all at once.",
      { h: "Measuring the first run" },
      run("pit-warm", "the same call, twice", C`long first = Once(() => Codes.Of("Leeds"));
long second = Once(() => Codes.Of("Leeds"));
Console.WriteLine($"the first run costs more: {first > second}");

static long Once(Action work)
{
    long before = GC.GetAllocatedBytesForCurrentThread();
    work();
    return GC.GetAllocatedBytesForCurrentThread() - before;
}

static class Codes
{
    private static readonly Dictionary<string, string> all = new() { ["Leeds"] = "LS", ["York"] = "YO" };
    public static string Of(string town) => all[town];
}`),
      "The first call also built the dictionary. Warm up, then measure, or you will blame the wrong line.",
      { h: "A cache with no limit" },
      run("pit-cache", "static, so it is a root; and it only grows", C`for (int i = 0; i < 1000; i++) Pictures.Get($"pic{i}");
Console.WriteLine($"{Pictures.Count} pictures kept, for ever");

static class Pictures
{
    private static readonly Dictionary<string, byte[]> cache = new();
    public static int Count => cache.Count;
    public static byte[] Get(string name)
    {
        if (!cache.TryGetValue(name, out var data)) cache[name] = data = new byte[1000];
        return data;
    }
}`),
      "A cache needs a rule for **removing**: a largest size, or an age.",
      page("Choosing"),
      { table: { head: ["What you see", "What to do"], rows: [
        ["the program is fast enough", "nothing. Clear code first"],
        ["a loop runs millions of times and allocates in each turn", "measure it with `Bytes`; then reuse, avoid the capture, or use a span (D1.9)"],
        ["memory grows all day", "look for what **holds** the objects: static collections, caches, events"],
        ["a file or connection stays open", "not the collector's job: `Dispose` (D1.8)"],
        ["you are about to call `GC.Collect()`", "do not. It costs more than it saves, and hides the cause"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 8.8 value types and boxing; 9.4 closures; 9.7 events; D1.1 an iterator's locals; D1.6 copies.",
        "**Next:** D1.8 what the collector does not release; D1.9 memory without the heap; 12.6 stack frames in recursion.",
        "**AQA:** 4.1.1.15 stack frames: return address, parameters and local variables. 4.2.1.4 dynamic data structures take their memory from the heap; memory that is never given back is a memory leak."
      ] },
      page("Good practice"),
      { ul: [
        "Do not choose a struct \"because it is on the stack\". Choose it because it is a small value (D1.6).",
        "Measure before you change anything, and again after it.",
        "Keep variables in the smallest scope. What is no longer reachable needs no `x = null;`.",
        "Whoever writes `+=` on a long-lived object plans the `-=` at the same time."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *The longest word, for nothing*, *Listeners that let go* and *Mark and sweep*." ] },
      page("Quick reference"),
      run("qr", "measure one piece of code", C`int seen = 0;
int[] xs = { 3, 1, 2 };
Console.WriteLine(Bytes(() => { foreach (int x in xs) seen += x; }) == 0 ? "allocates nothing" : "allocates");
${BYTES}`),
      { ul: [
        "A value lives where its variable lives: frame, object, array, box.",
        "Heap: every class object, array, string, box and capturing lambda.",
        "Alive means reachable from a root: a local in use, a `static`, and everything they refer to.",
        "Leaks: static collections, caches without a limit, events without `-=`."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS1628", "a `ref`, `in` or `out` parameter used in a lambda", "Pitfalls"],
        ["CS8820", "a `static` lambda that captures a variable", "Variations"],
        ["OutOfMemoryException", "too much asked for, or far too much kept", "Pitfalls"],
        ["StackOverflowException", "too many frames: a recursion without an end (12.6)", "Rules"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var steps = new List<Action>();
int shared = 0;
for (int i = 0; i < 3; i++)
{
    int own = 0;
    steps.Add(() => { own++; shared++; Console.Write($"{own}{shared} "); });
}
foreach (Action s in steps) s();
steps[0]();
Console.WriteLine();`, why: "Each turn of the loop makes a new variable `own`, kept by its own lambda in its own object. `shared` is one variable that all three hold.", concepts: ["where-values-live"] },
        { id: "p2", src: C`int seen = 0;
long a = Bytes(() => { var p = (X: 1, Y: 2); seen += p.X; });
long b = Bytes(() => { var p = new[] { 1, seen }; seen += p[0]; });
long c = Bytes(() => { var p = "tea" + seen; seen += p.Length; });
Console.WriteLine($"{a == 0} {b == 0} {c == 0}");
${BYTES}`, why: "A tuple is a struct in a local variable. The array and the new string are objects on the heap.", concepts: ["counting-allocations", "where-values-live"] },
        { id: "p3", src: C`var clock = new Clock();
for (int i = 0; i < 3; i++)
{
    var a = new Alarm(clock);
    if (i == 1) a.Off();
}
clock.Tick();
Console.WriteLine();

class Clock
{
    public event Action? Ticked;
    public void Tick() => Ticked?.Invoke();
}

class Alarm
{
    private readonly Clock clock;
    public Alarm(Clock c) { clock = c; c.Ticked += Ring; }
    public void Off() => clock.Ticked -= Ring;
    private void Ring() => Console.Write("ring ");
}`, why: "No variable holds the alarms after the loop, but the clock's event does. Only the second one was unsubscribed.", concepts: ["managed-leaks"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that emptying the list keeps its array, and nothing is allocated.", src: C`var buffer = new List<int>();
long used = Bytes(() =>
{
    buffer.@@();
    for (int i = 0; i < 50; i++) buffer.Add(i);
});
Console.WriteLine(used == 0 ? "nothing" : "allocates");
${BYTES}`, out: "nothing", answer: "Clear", concepts: ["counting-allocations"] },
        { id: "f2", q: "Which list of names can the collector free after this? Fill the gap with `a`, `b` or `c`: the only one no root can reach.", src: C`List<string>? a = new() { "Ada" }, b = new() { "Kai" }, c = new() { "Lin" };
var all = new List<List<string>> { a, c };
a = null;
b = null;
string free = "@@";
Console.WriteLine(free == "b" && all.Count == 2 && c != null ? "right" : "still reachable");`, out: "right", answer: "b", concepts: ["reachability"] }
      ],
      bug: [
        { id: "b1", q: "Closing a window must stop it listening: it should print 0.", src: C`var shop = new Shop();
for (int i = 0; i < 3; i++)
{
    var w = new Window(shop);
    w.Close();
}
Console.WriteLine(shop.Listeners);

class Shop
{
    public event Action? Changed;
    public int Listeners => Changed?.GetInvocationList().Length ?? 0;
}

class Window
{
    private readonly Shop shop;
    public Window(Shop s) { shop = s; shop.Changed += () => Draw(); }
    public void Close() => shop.Changed -= () => Draw();
    private void Draw() { }
}`, out: "0", fixedText: "prints 0", why: "The two lambdas are two different delegates, so -= finds nothing to remove. Subscribe and unsubscribe with the method itself: += Draw and -= Draw.", concepts: ["managed-leaks"] },
        { id: "b2", q: "Adding up should allocate nothing.", src: C`int total = 0;
IEnumerable<int> marks = new List<int> { 5, 6, 7 };
long used = Bytes(() => { foreach (int m in marks) total += m; });
Console.WriteLine(used == 0 ? "nothing" : "allocates");
${BYTES}`, out: "nothing", fixedText: "prints nothing", why: "Through IEnumerable<int> the list's struct enumerator is boxed for each walk. Declare marks as a List<int>.", concepts: ["counting-allocations"] }
      ]
    },
    flashcards: [
      ["Where does a value live?", "Where its variable lives: in a frame, inside an object, inside an array, or in a box."],
      ["Where are the elements of a Point[] when Point is a struct?", "On the heap, inside the array object."],
      ["Why does a captured local variable move to the heap?", "The lambda may be called after the method has returned and its frame is gone."],
      ["What does C# itself guarantee about the stack?", "Nothing. It guarantees copying and lifetimes; the stack is how .NET does it."],
      ["What is a root?", "A place the collector starts from: a local of a running method, a static field, or a runtime handle."],
      ["When may the collector free an object?", "When no root can reach it. When it really does so is up to the collector."],
      ["Do two objects that refer to each other keep each other alive?", "Not by themselves. If no root reaches either, both can go."],
      ["How do you count what a piece of code allocates?", "Run it once, then compare GC.GetAllocatedBytesForCurrentThread() before and after a second run."],
      ["Why is generation 0 collected most often?", "Most objects die young, so a quick look at the newest ones frees the most."],
      ["How does an event cause a memory leak?", "The publisher's delegate refers to the listener, so it stays reachable until -= removes it."]
    ],
    quiz: [
      { q: "`class Order { public decimal Total; }` Where is the `Total` of an order?", opts: ["on the stack: decimal is a struct", "inside the Order object, on the heap", "in a box of its own on the heap", "in static storage, with the class"], ans: 1, why: "A field lives inside its object, and an object of a class is on the heap." },
      { q: "`var a = new Node(); a.Next = new Node(); a = null;` in a method that goes on. Which nodes can be freed?", opts: ["both", "only the first", "only the second", "neither: they are linked"], ans: 0, why: "The local was the only way in. With it gone, neither node can be reached from a root." },
      { q: "A server's memory grows by 1 MB an hour and never falls. What is the most likely cause?", opts: ["the collector is switched off", "too many structs on the stack", "a static collection that is only added to", "strings, which cannot be collected"], ans: 2, why: "Reachable objects are kept, and a static field is a root. Look for what holds on." },
      { q: "Which loop allocates in every turn?", opts: ["one that adds an int to a total", "one that writes to an array element", "one that calls Clear and refills a list", "one that stores an int in an object variable"], ans: 3, why: "Storing an int as an object boxes it, and each box is a new object on the heap." },
      { q: "Why run the code once before measuring what it allocates?", opts: ["to fill the processor's cache", "to leave out what is built only once", "to make the collector run first", "to get an average of two runs"], ans: 1, why: "Static fields and cached lambdas are made on first use and kept, so they are not part of the running cost." }
    ]
  });
  K.add({ tasks: {
    "D1.7-longest": { lesson: "D1.7", title: "The longest word, for nothing", tier: "core", minutes: 15, concepts: ["counting-allocations"],
      statement: ["Write `static int Longest(string text)`: the length of the longest word in a line, where words are separated by one or more spaces. It must allocate **nothing**.", "The starter prints the result, and whether a call allocates. Its `Longest` gives the right number, but it builds a string for every word."],
      starter: C`string text = Console.ReadLine() ?? "";
int longest = 0;
long used = Bytes(() => { longest = Longest(text); });
Console.WriteLine($"{longest}, {(used == 0 ? "allocates nothing" : "allocates")}");

static int Longest(string text) => text.Split(' ').Max(w => w.Length);
${BYTES}
`,
      examples: [{ stdin: "a short walk through memory", out: "7, allocates nothing" }],
      hidden: [{ stdin: "", out: "0, allocates nothing" }, { stdin: "  two   spaces ", out: "6, allocates nothing" }, { stdin: "one", out: "3, allocates nothing" }, { stdin: "at the end extraordinary", out: "13, allocates nothing" }],
      rules: [uses(/static\s+int\s+Longest\s*\(\s*string/, "Keep static int Longest(string text)."), noUse(/\.Split\s*\(|Substring|\.ToArray\s*\(/, "No Split and no Substring: they make new objects."), uses(/GetAllocatedBytesForCurrentThread/, "Keep the measuring method as it is.", "measure")],
      hints: ["You need no words, only two numbers: the length of the word you are in, and the best so far.", "foreach (char c in text): on a space, set the current length to 0; on anything else, add 1 and keep the larger.", "foreach over a string becomes a plain loop over its characters and allocates nothing. LINQ over a string would allocate."],
      answer: C`string text = Console.ReadLine() ?? "";
int longest = 0;
long used = Bytes(() => { longest = Longest(text); });
Console.WriteLine($"{longest}, {(used == 0 ? "allocates nothing" : "allocates")}");

static int Longest(string text)
{
    int best = 0, current = 0;
    foreach (char c in text)
    {
        current = c == ' ' ? 0 : current + 1;
        best = Math.Max(best, current);
    }
    return best;
}
${BYTES}` },
    "D1.7-listeners": { lesson: "D1.7", title: "Listeners that let go", tier: "core", minutes: 20, concepts: ["managed-leaks"],
      statement: ["A `Feed` raises `Posted`, and every open `Reader` prints what is posted. In the starter a closed reader goes on printing, because the feed still refers to it.", "Give `Reader` a method `Close()` that lets go, and use it. Commands, one per line up to an empty line: `open NAME`, `close NAME`, `post WORD`. Opening a name that is already open, or closing one that is not, prints `no`. At the end print `listening N`."],
      starter: C`var feed = new Feed();
var open = new Dictionary<string, Reader>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    if (p[0] == "open") open[p[1]] = new Reader(p[1], feed);
    else if (p[0] == "close") open.Remove(p[1]);
    else feed.Post(p[1]);
}
Console.WriteLine($"listening {feed.Listeners}");

class Feed
{
    public event Action<string>? Posted;
    public void Post(string text) => Posted?.Invoke(text);
    public int Listeners => Posted?.GetInvocationList().Length ?? 0;
}

class Reader
{
    public Reader(string name, Feed feed) =>
        feed.Posted += text => Console.WriteLine($"{name}: {text}");
}
`,
      examples: [{ stdin: "open Ada\nopen Kai\npost hello\nclose Ada\npost again\nclose Ada", out: "Ada: hello\nKai: hello\nKai: again\nno\nlistening 1" }],
      hidden: [{ stdin: "open A\nopen A\npost x\nclose A\npost y", out: "no\nA: x\nlistening 0" }, { stdin: "post x\nclose B", out: "no\nlistening 0" }, { stdin: "open A\nclose A\nopen A\npost z", out: "A: z\nlistening 1" }],
      rules: [uses(/\bClose\s*\(\s*\)/, "Write Reader.Close()."), uses(/-=/, "Unsubscribe with -=.", "unsubscribe")],
      hints: ["A lambda cannot be unsubscribed unless you kept it. Make the handler a method, Show(string text), and subscribe that.", "Reader keeps its name and its feed in fields. Constructor: feed.Posted += Show; Close: feed.Posted -= Show;", "open: if (open.ContainsKey(name)) print no. close: if (open.Remove(name, out var r)) r.Close(); else print no."],
      answer: C`var feed = new Feed();
var open = new Dictionary<string, Reader>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    if (p[0] == "open")
    {
        if (open.ContainsKey(p[1])) Console.WriteLine("no");
        else open[p[1]] = new Reader(p[1], feed);
    }
    else if (p[0] == "close")
    {
        if (open.Remove(p[1], out Reader? r)) r.Close();
        else Console.WriteLine("no");
    }
    else feed.Post(p[1]);
}
Console.WriteLine($"listening {feed.Listeners}");

class Feed
{
    public event Action<string>? Posted;
    public void Post(string text) => Posted?.Invoke(text);
    public int Listeners => Posted?.GetInvocationList().Length ?? 0;
}

class Reader
{
    private readonly string name;
    private readonly Feed feed;

    public Reader(string name, Feed feed)
    {
        this.name = name;
        this.feed = feed;
        feed.Posted += Show;
    }

    public void Close() => feed.Posted -= Show;
    private void Show(string text) => Console.WriteLine($"{name}: {text}");
}` },
    "D1.7-mark": { lesson: "D1.7", title: "Mark and sweep", tier: "stretch", minutes: 30, concepts: ["reachability"],
      statement: ["Play the collector. The first line lists the **roots**. Each following line, up to an empty one, is an object and what it refers to: `A B C` means A refers to B and C, and a name alone is an object that refers to nothing.", "**Mark** everything reachable from the roots, however long the chain and even if it goes in a circle. Then print `kept` with the marked objects and `freed` with the rest, in alphabetical order, separated by spaces, or `none`. An object that is only mentioned in another's list, or as a root, exists too."],
      starter: C`string[] roots = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
var refers = new SortedDictionary<string, string[]>(StringComparer.Ordinal);
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    refers[p[0]] = p[1..];
}
`,
      examples: [{ stdin: "A\nA B\nB C\nD E\nE D", out: "kept A B C\nfreed D E" }],
      hidden: [{ stdin: "\nA B\nB A", out: "kept none\nfreed A B" }, { stdin: "X Y\nX Z\nZ X\nQ", out: "kept X Y Z\nfreed Q" }, { stdin: "a\na b\nb c\nc d\nd a\ne a", out: "kept a b c d\nfreed e" }, { stdin: "A\nA", out: "kept A\nfreed none" }],
      rules: [uses(/HashSet|SortedSet/, "Keep the marked objects in a set.")],
      hints: ["All the names: the roots, every key of refers, and every name in its lists. A SortedSet<string>(StringComparer.Ordinal) keeps them in order.", "Marking: push the roots on a Stack<string>. While it holds anything, pop one; if marked.Add(name) is true, push everything it refers to.", "marked.Add answers false for a name that is already marked. That is what stops a circle from going round for ever."],
      answer: C`string[] roots = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
var refers = new SortedDictionary<string, string[]>(StringComparer.Ordinal);
var all = new SortedSet<string>(roots, StringComparer.Ordinal);
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    refers[p[0]] = p[1..];
    all.UnionWith(p);
}

var marked = new HashSet<string>();
var waiting = new Stack<string>(roots);
while (waiting.Count > 0)
{
    string name = waiting.Pop();
    if (!marked.Add(name)) continue;
    if (refers.TryGetValue(name, out string[]? next))
        foreach (string n in next) waiting.Push(n);
}
Console.WriteLine("kept " + List(all.Where(marked.Contains)));
Console.WriteLine("freed " + List(all.Where(n => !marked.Contains(n))));

static string List(IEnumerable<string> names)
{
    string text = string.Join(" ", names);
    return text == "" ? "none" : text;
}` }
  }, cards: {
    "uD17-where": { title: "Does it need the heap?", lesson: "D1.7", concepts: ["where-values-live"], kind: "predict",
      vary: function (r, n) {
        var x = 1 + r(9), y = 1 + r(9);
        var all = [
          ["a local struct", C`var p = new Spot(${x}, ${y}); seen += p.X;`],
          ["a struct as object", C`object o = new Spot(${x}, ${y}); seen += o is Spot ? 1 : 0;`],
          ["structs in an array", C`var ps = new Spot[${2 + x}]; seen += ps[1].X;`],
          ["a struct inside a class", C`var h = new Holder { At = new Spot(${x}, ${y}) }; seen += h.At.Y;`],
          ["a copy of a local struct", C`var p = new Spot(${x}, ${y}); var q = p with { X = ${y} }; seen += q.X;`],
          ["a captured struct", C`var p = new Spot(${x}, ${y}); Func<int> f = () => p.X + p.Y; seen += f();`]
        ];
        var a = n % 2 === 0 ? all[0] : all[4], b = all[1 + (n + r(2)) % 3], c = pick(r, [all[5], all[0], all[4], all[1]]);
        if (c === a) c = all[5];
        if (c === b) c = all[2];
        var three = [[a, b, c], [b, a, c], [c, b, a]][n % 3];
        return { prompt: "`Heap` says whether a piece of code asked the heap for memory. What does this print?", label: three.map(function (t) { return t[0]; }).join(" · "), params: [],
          src: "int seen = 0;\n" + three.map(function (t) { return "Heap(() => { " + t[1] + " });"; }).join("\n") + "\n\nstatic void Heap(Action work) => Console.WriteLine(Bytes(work) == 0 ? \"no\" : \"yes\");\n" + BYTES + "\n\nreadonly record struct Spot(int X, int Y);\nclass Holder { public Spot At; }",
          hint: "A value lives where its variable lives. Which of these variables are inside an object?" };
      } },
    "uD17-reach": { title: "Who can still be reached?", lesson: "D1.7", concepts: ["reachability"], kind: "predict",
      vary: function (r, n) {
        var names = pick(r, [["a", "b", "c", "d"], ["p", "q", "r", "s"], ["w", "x", "y", "z"]]);
        var cut = n % 3, ring = r(2) === 0, root = r(2);
        var L = names.map(function (s) { return "var " + s + " = new Node(\"" + s + "\");"; });
        var links = names[0] + ".Next = " + names[1] + ";\n" + names[1] + ".Next = " + names[2] + ";\n" + names[2] + ".Next = " + names[3] + ";\n" + (ring ? names[3] + ".Next = " + names[0] + ";\n" : "");
        return { prompt: "Suppose `root` is the only root the collector has. `Mark` follows the references as the collector would. What does this print?", label: ring ? "a ring with one link changed" : "a chain with one link changed", params: [],
          src: L.join("\n") + "\n" + links + names[cut] + ".Next = " + (cut === 1 ? names[3] : "null") + ";\nNode root = " + names[root] + ";\nConsole.WriteLine(Mark(root));\n\nstatic string Mark(Node? n)\n{\n    var seen = new HashSet<Node>();\n    while (n is not null && seen.Add(n)) n = n.Next;\n    return string.Join(\" \", seen.Select(x => x.Name).Order());\n}\n\nclass Node(string name) { public string Name => name; public Node? Next; }",
          hint: "Start at root and follow Next. A node nobody on that path refers to is garbage, whatever it refers to itself." };
      } },
    "uD17-count": { title: "Nothing, or something?", lesson: "D1.7", concepts: ["counting-allocations"], kind: "predict",
      vary: function (r, n) {
        var k = 20 + r(60), lim = 1 + r(9);
        var free = [
          ["foreach over a List", "foreach (int x in list) seen += x;"],
          ["a loop over an array", "for (int i = 0; i < array.Length; i++) seen += array[i];"],
          ["clear and refill", "list.Clear(); for (int i = 0; i < " + k + "; i++) list.Add(i);"],
          ["a lambda with no capture", "seen += array.Count(static x => x > " + lim + ");"]
        ], paid = [
          ["foreach over IEnumerable", "foreach (int x in same) seen += x;"],
          ["a new list each time", "var xs = new List<int>(); for (int i = 0; i < " + k + "; i++) xs.Add(i); seen += xs.Count;"],
          ["a string with a number", "string s = word + seen; seen = s.Length;"],
          ["a lambda that captures", "int above = seen % " + lim + "; seen = array.Count(x => x > above);"],
          ["a substring", "seen += word.Substring(1, 2).Length;"]
        ];
        var a = pick(r, free), b = pick(r, paid), flip = n % 2 === 0, two = flip ? [a, b] : [b, a];
        return { prompt: "`Heap` says whether a second run of the code allocates. What does this print?", label: two[0][0] + ", then " + two[1][0], params: [],
          src: "int seen = 0;\nstring word = \"" + pick(r, ["memory", "garbage", "pointer"]) + "\";\nint[] array = { 3, 8, 5 };\nvar list = new List<int> { 1, 2, 3 };\nIEnumerable<int> same = list;\nHeap(() => { " + two[0][1] + " });\nHeap(() => { " + two[1][1] + " });\n\nstatic void Heap(Action work) => Console.WriteLine(Bytes(work) == 0 ? \"nothing\" : \"allocates\");\n" + BYTES,
          hint: "Every new class object, array, string and box is on the heap. A List's own foreach is a struct; behind IEnumerable it is boxed." };
      } },
    "uD17-leak": { title: "How many still listen?", lesson: "D1.7", concepts: ["managed-leaks"], kind: "predict",
      vary: function (r, n) {
        var k = 3 + r(4), off = r(2) + 2, form = n % 3;
        var handler = form === 1 ? ["() => Ring()", "() => Ring()"] : ["Ring", "Ring"];
        return { prompt: "What does this print?", label: ["-= with the method", "-= with a new lambda", "one closed, the rest forgotten"][form], params: [],
          src: "var bell = new Bell();\nfor (int i = 1; i <= " + k + "; i++)\n{\n    var d = new Door(bell);\n    if (i " + (form === 2 ? "== 1" : "% " + off + " == 0") + ") d.Close();\n}\nConsole.WriteLine(bell.Listeners);\n\nclass Bell\n{\n    public event Action? Rang;\n    public int Listeners => Rang?.GetInvocationList().Length ?? 0;\n}\n\nclass Door\n{\n    private readonly Bell bell;\n    public Door(Bell b) { bell = b; bell.Rang += " + handler[0] + "; }\n    public void Close() => bell.Rang -= " + handler[1] + ";\n    private void Ring() { }\n}",
          hint: "-= removes a delegate only when it is for the same method on the same object. A new lambda never matches an old one." };
      } }
  } });

})();

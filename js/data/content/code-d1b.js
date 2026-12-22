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
        "In a `readonly struct` every field must be `readonly` (CS8340) and every method is like that, so the hidden copies are gone."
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
    long least = long.MaxValue;
    for (int run = 1; run <= 10; run++)
    {
        long before = GC.GetAllocatedBytesForCurrentThread();
        work();
        least = Math.Min(least, GC.GetAllocatedBytesForCurrentThread() - before);
    }
    return least;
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
        "`Bytes` runs the work ten times and keeps the smallest count. *Rules* explains why."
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
        "The stack is small: one megabyte to a few, depending on the system. Too many frames end the program with a StackOverflowException, which cannot be caught (12.6).",
        "How .NET does it is its own affair. Since .NET 10 its optimiser can put a small array or a delegate on the **stack**, when it can prove that nothing outside the method will ever see it."
      ] },
      { h: "Counting" },
      { ul: [
        "`GC.GetAllocatedBytesForCurrentThread()` is the number of bytes this thread has ever asked the heap for. It only goes up: freeing does not lower it.",
        "Take it before and after, and subtract. The **first** run of any code also builds things that are kept, such as `static` fields and cached lambdas. The runtime can add a few bytes of its own to other early runs too. So run the work several times and keep the **smallest** count.",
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
      ["How do you count what a piece of code allocates?", "Compare GC.GetAllocatedBytesForCurrentThread() before and after a run. Do that several times and keep the smallest count: early runs cost more."],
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
      rules: [uses(/static\s+int\s+Longest\s*\(\s*string/, "Keep static int Longest(string text)."), uses(/GetAllocatedBytesForCurrentThread/, "Keep the measuring method as it is.", "measure")],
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
      statement: ["Play the collector. The first line lists the **roots**. Each following line, up to an empty one, is an object and what it refers to: `A B C` means A refers to B and C, and a name alone is an object that refers to nothing.", "**Mark** everything reachable from the roots, however long the chain and even if it goes in a circle. Keep the marked names in a set. Then print `kept` with the marked objects and `freed` with the rest, in alphabetical order, separated by spaces, or `none`. An object that is only mentioned in another's list, or as a root, exists too."],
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
        return { prompt: "`Heap` says whether the code still allocates once it has warmed up. What does this print?", label: two[0][0] + ", then " + two[1][0], params: [],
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

  /* ================================================================
     D1.8 IDisposable, properly
     ================================================================ */
  K.add({ concepts: {
    "dispose-contract": { name: "What Dispose promises", lesson: "D1.8", about: "release once, a second call does nothing, use after it throws" },
    "dispose-order": { name: "Order and failure", lesson: "D1.8", about: "last opened, first closed, even when something throws" },
    "dispose-ownership": { name: "Who disposes what", lesson: "D1.8", about: "the owner disposes; a borrower does not" },
    "dispose-tokens": { name: "Undo with a using", lesson: "D1.8", about: "a small disposable that puts something back" }
  } });
  lesson("D1.8", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "The collector frees **memory**. It knows nothing about an open file, a network connection, a lock, or a subscription to an event (D1.7).",
        "Those must be given back at a **known moment**: when you have finished, not when the collector happens to run.",
        "6.3 used `using` on types that others wrote. Now you write the other side: a type that can be disposed, that does it once, in the right order, even when something fails."
      ] },
      page("Core idea"),
      run("door", "a type that opens in its constructor and closes in Dispose", C`using (var d = new Door("front"))
{
    d.Pass("Ada");
    d.Pass("Kai");
}
Console.WriteLine("after the using");

sealed class Door : IDisposable
{
    private readonly string name;
    private bool closed;

    public Door(string name)
    {
        this.name = name;
        Console.WriteLine($"open {name}");
    }

    public void Pass(string who)
    {
        ObjectDisposedException.ThrowIf(closed, this);
        Console.WriteLine($"{who} goes through {name}");
    }

    public void Dispose()
    {
        if (closed) return;
        closed = true;
        Console.WriteLine($"close {name}");
    }
}`),
      { ul: [
        "`IDisposable` has one method: `void Dispose()`. It means \"I have finished with you\".",
        "`using` calls it at the end of the block, **however** the block ends: at its last line, by `return`, or by an exception.",
        "`closed` makes a second `Dispose()` do nothing, and lets `Pass` refuse to work afterwards.",
        "`ObjectDisposedException.ThrowIf(condition, this)` throws with the type's name in the message."
      ] },
      page("Rules"),
      { ul: [
        "`Dispose` **releases**. It does not free the object's memory: the object is still there, and still the collector's business.",
        "Calling it twice must be harmless. The second call does nothing.",
        "Other members throw `ObjectDisposedException` once the object is disposed.",
        "`Dispose` itself should not throw. *Pitfalls* shows what is lost when it does.",
        "If your class **owns** a disposable object, your class is disposable too, and passes the call on."
      ] },
      run("order", "three using declarations close in reverse", C`Work();
Console.WriteLine("back");

static void Work()
{
    using var building = new Step("building");
    using var floor = new Step("floor");
    using var room = new Step("room");
    Console.WriteLine("working");
}

class Step : IDisposable
{
    private readonly string name;
    public Step(string name) { this.name = name; Console.WriteLine($"enter {name}"); }
    public void Dispose() => Console.WriteLine($"leave {name}");
}`),
      { ul: [
        "`using var x = …;` disposes at the end of the enclosing **block**; here, the method.",
        "The last one opened is the first one closed. That is nearly always what you need: the room depends on the floor.",
        "A `using` variable cannot be given another object (CS1656): the first would never be closed."
      ] },
      run("fails", "an exception passes through, and everything is still closed", C`try
{
    using var file = new Step("file");
    using var copy = new Step("copy");
    throw new InvalidOperationException("the disk is full");
}
catch (InvalidOperationException e)
{
    Console.WriteLine($"caught: {e.Message}");
}

class Step(string name) : IDisposable
{
    public void Dispose() => Console.WriteLine($"close {name}");
}`),
      { ul: [ "The disposing comes **before** the `catch`: leaving the `try` block ends the scope of both variables." ] },
      page("Variations"),
      { h: "Undo something: a token" },
      run("token", "subscribe now, unsubscribe when the token is disposed", C`var feed = new Feed();
using (feed.Listen(text => Console.WriteLine($"heard {text}")))
{
    feed.Post("one");
}
feed.Post("two");
Console.WriteLine($"{feed.Listeners} listening");

class Feed
{
    private Action<string>? posted;
    public int Listeners => posted?.GetInvocationList().Length ?? 0;
    public void Post(string text) => posted?.Invoke(text);

    public IDisposable Listen(Action<string> handler)
    {
        posted += handler;
        return new Undo(() => posted -= handler);
    }
}

sealed class Undo(Action action) : IDisposable
{
    private Action? action = action;
    public void Dispose()
    {
        Action? todo = action;
        action = null;
        todo?.Invoke();
    }
}`),
      { ul: [
        "Nothing here is a file. `IDisposable` fits **anything that must be put back**: a subscription, a colour, an indent, a \"busy\" sign.",
        "`Listen` keeps the handler for the `-=`, so even a lambda can be removed. This closes the leak of D1.7.",
        "`Undo` runs its action once: it forgets the action before it calls it.",
        "`using (expression)` needs no variable, when you never use the object itself."
      ] },
      { h: "A class that owns several" },
      run("owner", "disposing the kitchen disposes its parts, last made first", C`using (var k = new Kitchen())
    Console.WriteLine("cooking");

sealed class Kitchen : IDisposable
{
    private readonly Tap gas = new("gas");
    private readonly Tap water = new("water");
    public void Dispose()
    {
        water.Dispose();
        gas.Dispose();
    }
}

sealed class Tap(string name) : IDisposable
{
    private bool off;
    public void Dispose()
    {
        if (off) return;
        off = true;
        Console.WriteLine($"{name} off");
    }
}`),
      { ul: [ "`Kitchen` made the taps, so it **owns** them (8.11 called this composition). It needs no flag of its own: its parts already ignore a second call." ] },
      { h: "Borrowed, not owned" },
      run("borrow", "leaveOpen: the writer must not close our stream", C`var memory = new MemoryStream();
using (var w = new StreamWriter(memory, leaveOpen: true)) w.Write("abc");
Console.WriteLine($"still open: {memory.CanRead}, {memory.Length} bytes");

using (var w = new StreamWriter(memory)) w.Write("def");
Console.WriteLine($"still open: {memory.CanRead}");`),
      { ul: [
        "A `StreamWriter` takes over the stream it is given, and closes it. `leaveOpen: true` says: I only lend it.",
        "In your own classes, say it in the documentation or in a parameter. What you were only lent, you do not dispose."
      ] },
      { h: "A constructor that fails half-way" },
      run("half", "the second door is locked, so the first is closed again", C`try
{
    using var way = new Passage("hall", "vault!");
    Console.WriteLine("never reached");
}
catch (IOException e) { Console.WriteLine(e.Message); }

sealed class Passage : IDisposable
{
    private readonly Door first, second;
    public Passage(string a, string b)
    {
        first = new Door(a);
        try { second = new Door(b); }
        catch { first.Dispose(); throw; }
    }
    public void Dispose() { second.Dispose(); first.Dispose(); }
}

sealed class Door : IDisposable
{
    private readonly string name;
    public Door(string name)
    {
        if (name.EndsWith('!')) throw new IOException($"{name} is locked");
        this.name = name;
        Console.WriteLine($"open {name}");
    }
    public void Dispose() => Console.WriteLine($"close {name}");
}`),
      { ul: [
        "When a constructor throws, the caller gets **no object**. Nobody can call `Dispose` on it, and `using` has nothing to dispose.",
        "So the constructor cleans up what it had already opened, and throws again (`throw;` keeps the original trace, 6.4)."
      ] },
      { h: "Closing that has to wait: await using" },
      run("async", "the last parts are sent while closing", C`await using (var up = new Upload("photo"))
{
    up.Add("part 1");
    up.Add("part 2");
}
Console.WriteLine("done");

sealed class Upload(string name) : IAsyncDisposable
{
    private readonly List<string> waiting = new();
    public void Add(string part) => waiting.Add(part);

    public async ValueTask DisposeAsync()
    {
        await Task.Delay(10);
        Console.WriteLine($"{name}: {waiting.Count} parts sent");
        waiting.Clear();
    }
}`),
      { ul: [ "Closing a connection may mean sending the last data, which takes time. `IAsyncDisposable` is the version you can `await` (11.5). Use `await using` for it." ] },
      { h: "A class others may inherit from" },
      run("inherit", "each class cleans up its own part, then calls its base", C`using (Report r = new PdfReport()) Console.WriteLine("writing");

class Report : IDisposable
{
    private bool disposed;

    public void Dispose()
    {
        Dispose(true);
        GC.SuppressFinalize(this);
    }

    protected virtual void Dispose(bool disposing)
    {
        if (disposed) return;
        disposed = true;
        if (disposing) Console.WriteLine("report: text closed");
    }
}

class PdfReport : Report
{
    private bool disposed;

    protected override void Dispose(bool disposing)
    {
        if (!disposed && disposing) Console.WriteLine("pdf: fonts closed");
        disposed = true;
        base.Dispose(disposing);
    }
}`),
      { ul: [
        "This is the full **dispose pattern** that you will meet in library code. `Dispose()` is not virtual; subclasses override `Dispose(bool)`.",
        "`disposing` is false only when a finaliser is calling (see *Under the hood*).",
        "Write `sealed` on your class, and the short version from *Core idea* is enough."
      ] },
      page("Under the hood"),
      { h: "What using becomes" },
      run("expand", "the same program with and without using", C`using (var a = new Bell("a")) { Console.WriteLine("in a"); }

Bell? b = new Bell("b");
try
{
    Console.WriteLine("in b");
}
finally
{
    if (b is not null) b.Dispose();
}

using (Bell? none = null) { Console.WriteLine("null is allowed"); }

sealed class Bell(string name) : IDisposable
{
    public void Dispose() => Console.WriteLine($"ring {name}");
}`),
      { ul: [ "A `using` is a `try` and a `finally`, written by the compiler. The object is made **before** the `try`: if the constructor throws, there is nothing to dispose. A null is skipped." ] },
      { h: "Finalisers: a net you should not need" },
      { ul: [
        "A **finaliser**, written `~Handle()`, is a method the collector calls some time after an object has become unreachable. It is the last chance to release something that nobody disposed.",
        "You cannot say when it runs, in which order, or whether it runs at all. .NET does not run the finalisers that are left when a program ends.",
        "An object with a finaliser also stays in memory longer. `GC.SuppressFinalize(this)` says it is no longer needed."
      ] },
      cs("one handle disposed, one forgotten, one too late (.NET 10 on a computer)", C`using System.Runtime.CompilerServices;

Open("forgotten", dispose: false);
Open("closed", dispose: true);
GC.Collect();
GC.WaitForPendingFinalizers();
Console.WriteLine("after a collection");
Open("late", dispose: false);
Console.WriteLine("end of the program");

[MethodImpl(MethodImplOptions.NoInlining)]
static void Open(string name, bool dispose)
{
    var h = new Handle(name);
    if (dispose) h.Dispose();
}

sealed class Handle(string name) : IDisposable
{
    private bool released;

    public void Dispose()
    {
        Release("Dispose");
        GC.SuppressFinalize(this);
    }

    ~Handle() => Release("the finaliser");

    private void Release(string by)
    {
        if (released) return;
        released = true;
        Console.WriteLine($"{name}: released by {by}");
    }
}`),
      txt("its output: nobody ever released \"late\"", C`closed: released by Dispose
forgotten: released by the finaliser
after a collection
end of the program`),
      { ul: [
        "It is not run here: this app has one thread, and a finaliser waits for its turn.",
        "You need one only when you hold a raw handle from the operating system. Even then, put the handle in a `SafeHandle`, which has the finaliser ready-made. `FileStream` does that for you."
      ] },
      page("Pitfalls"),
      { h: "Dispose without the interface — CS1674" },
      run("pit-iface", "a method called Dispose is not enough for a class", C`using var lamp = new Lamp();
Console.WriteLine("reading");

class Lamp
{
    public void Dispose() => Console.WriteLine("lamp off");
}`),
      "The message is *type used in a using statement must implement 'System.IDisposable'*. Add `: IDisposable`. If the type has `IAsyncDisposable` instead, the error is CS8418 and the cure is `await using`.",
      { h: "Handing out something already closed — ObjectDisposedException" },
      run("pit-return", "the using closes the reader before the caller gets it", C`TextReader reader = Open();
Console.WriteLine(reader.ReadLine());

static TextReader Open()
{
    using var r = new StringReader("one\ntwo");
    return r;
}`),
      "A method that **returns** a disposable gives it away. It must not use `using` on it: the caller does.",
      { h: "A Dispose that throws hides the real error" },
      run("pit-throw", "nobody will ever hear about the wrong number", C`try
{
    using var s = new Saver();
    throw new FormatException("line 7 is not a number");
}
catch (Exception e) { Console.WriteLine($"{e.GetType().Name}: {e.Message}"); }

class Saver : IDisposable
{
    public void Dispose() => throw new IOException("could not save");
}`),
      "The second exception replaces the first. Do work that can fail in a method such as `Save()`, called inside the block, and keep `Dispose` to releasing.",
      { h: "A disposable struct" },
      run("pit-struct", "each copy has its own flag, so it is given back twice", C`var pool = new Pool();
var ticket = new Ticket(pool);
var copy = ticket;
ticket.Dispose();
copy.Dispose();
Console.WriteLine($"given back {pool.Returned} times");

class Pool { public int Returned; }
struct Ticket(Pool pool) : IDisposable
{
    private bool done;
    public void Dispose()
    {
        if (done) return;
        done = true;
        pool.Returned++;
    }
}`),
      "D1.6 again: `copy` was made while `done` was false. Make a disposable a `class`, so that there is one object and one flag.",
      page("Choosing"),
      { table: { head: ["Situation", "Do this"], rows: [
        ["you use a disposable inside one method", "`using var x = …;`"],
        ["you keep it in a field, and you made it", "implement `IDisposable`, and dispose it there"],
        ["it was passed to you", "leave it alone, unless you agreed to take it over"],
        ["your method returns it", "no `using`: the caller owns it now"],
        ["something must be put back at the end", "return a small token, such as `Undo`"],
        ["only memory is involved", "nothing: the collector does it. No `Dispose`, no finaliser"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 6.3 `using`; 6.4 `finally`; 8.11 composition; D1.1 a `finally` inside an iterator; D1.7 events that keep objects alive.",
        "**Next:** D1.9 a `ref struct` can have a `Dispose` without the interface; 11.5 `await using`; 11.7 cancellation sources are disposable.",
        "**AQA:** 4.1.2.3 composition: when the whole goes, its parts go with it."
      ] },
      page("Good practice"),
      { ul: [
        "Open late, close early: put the `using` in the smallest block that needs it.",
        "Make disposable classes `sealed`, with one flag and the three-line `Dispose`.",
        "Decide who owns each disposable, and let only the owner dispose it.",
        "Do not write a finaliser. If you think you need one, look for a `SafeHandle` first."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *All or nothing*, *Sections that close themselves* and *A pool that counts its leases*." ] },
      page("Quick reference"),
      run("qr", "the short version, complete", C`using var note = new Note();
note.Write("hello");
note.Dispose();
note.Dispose();
try { note.Write("again"); }
catch (ObjectDisposedException) { Console.WriteLine("too late"); }

sealed class Note : IDisposable
{
    private bool disposed;
    public void Write(string text)
    {
        ObjectDisposedException.ThrowIf(disposed, this);
        Console.WriteLine(text);
    }
    public void Dispose()
    {
        if (disposed) return;
        disposed = true;
        Console.WriteLine("closed");
    }
}`),
      { ul: [
        "`using var x = …;` closes at the end of the block, last opened first.",
        "Dispose: once, quietly, and nothing works after it.",
        "Owner disposes. Borrower does not. A method that returns it, does not.",
        "Constructor fails half-way: close what is open, then `throw;`."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS1674", "`using` on a type without `IDisposable`", "Pitfalls"],
        ["CS8418", "the type needs `await using`", "Pitfalls"],
        ["CS1656", "assigning to a `using` variable", "Rules"],
        ["ObjectDisposedException", "used after it was disposed", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`using var a = new Tag("a");
{
    using var b = new Tag("b");
    using (new Tag("c")) Console.Write("x ");
    Console.Write("y ");
}
Console.Write("z ");

class Tag(string name) : IDisposable
{
    public void Dispose() => Console.Write(name + " ");
}`, why: "c closes at the end of its own statement, b at the end of the inner block, and a at the end of the program.", concepts: ["dispose-order"] },
        { id: "p2", src: C`var lamp = new Lamp();
using (lamp) lamp.On();
lamp.Dispose();
try { lamp.On(); }
catch (ObjectDisposedException) { Console.WriteLine("no lamp"); }

sealed class Lamp : IDisposable
{
    private bool gone;
    public void On()
    {
        ObjectDisposedException.ThrowIf(gone, this);
        Console.WriteLine("light");
    }
    public void Dispose()
    {
        if (gone) return;
        gone = true;
        Console.WriteLine("off");
    }
}`, why: "The using disposes the lamp once. The second Dispose does nothing, and On then refuses.", concepts: ["dispose-contract"] },
        { id: "p3", src: C`var ink = new Ink();
using (var p = new Pen(ink, owns: false)) p.Write();
using (var p = new Pen(ink, owns: true)) p.Write();
Console.WriteLine();

class Ink : IDisposable
{
    public void Dispose() => Console.Write("ink-closed ");
}

class Pen(Ink ink, bool owns) : IDisposable
{
    public void Write() => Console.Write("line ");
    public void Dispose()
    {
        Console.Write("pen-closed ");
        if (owns) ink.Dispose();
    }
}`, why: "The first pen only borrows the ink, so it leaves it open. The second was told that it owns it.", concepts: ["dispose-ownership"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so the colour is put back, even if printing throws.", src: C`var screen = new Screen();
@@ (screen.Use("red")) screen.Print("error");
screen.Print("ready");

class Screen
{
    private string colour = "white";
    public void Print(string s) => Console.WriteLine($"[{colour}] {s}");
    public IDisposable Use(string next)
    {
        string old = colour;
        colour = next;
        return new Back(() => colour = old);
    }
}

sealed class Back(Action undo) : IDisposable
{
    public void Dispose() => undo();
}`, out: "[red] error\n[white] ready", answer: "using", concepts: ["dispose-tokens"] },
        { id: "f2", q: "Fill the gap so that a second Dispose does nothing.", src: C`var g = new Gate();
g.Dispose();
g.Dispose();

sealed class Gate : IDisposable
{
    private bool shut;
    public void Dispose()
    {
        if (@@) return;
        shut = true;
        Console.WriteLine("shut");
    }
}`, out: "shut", answer: "shut", concepts: ["dispose-contract"] }
      ],
      bug: [
        { id: "b1", q: "The inner part must be closed before the outer one: inner, outer.", src: C`using (var box = new Box()) { }

class Box : IDisposable
{
    private readonly Part outer = new("outer");
    private readonly Part inner = new("inner");
    public void Dispose()
    {
        outer.Dispose();
        inner.Dispose();
    }
}

class Part(string name) : IDisposable
{
    public void Dispose() => Console.WriteLine(name);
}`, out: "inner\nouter", fixedText: "prints inner, then outer", why: "What was opened last may depend on what was opened first. Dispose in reverse order: inner.Dispose() first.", concepts: ["dispose-order"] },
        { id: "b2", q: "Load should hand back an open reader: it should print first.", src: C`using TextReader r = Load();
Console.WriteLine(r.ReadLine());

static TextReader Load()
{
    using var text = new StringReader("first\nsecond");
    return text;
}`, out: "first", fixedText: "prints first", why: "The using inside Load disposes the reader as Load returns. The caller owns it, so take the using out of Load.", concepts: ["dispose-ownership"] }
      ]
    },
    flashcards: [
      ["What does Dispose release, and what does it not?", "It releases files, connections, locks and subscriptions. The object's memory stays the collector's job."],
      ["What should a second call to Dispose do?", "Nothing. It must not throw and must not release twice."],
      ["What should the other methods of a disposed object do?", "Throw ObjectDisposedException."],
      ["In which order do several `using var` lines close?", "In reverse: the last one opened closes first."],
      ["What does the compiler turn `using` into?", "A try with a finally that calls Dispose if the object is not null."],
      ["Who should dispose a disposable object?", "Its owner: usually whoever created it. A borrower leaves it open."],
      ["A constructor opens two things and the second fails. What must it do?", "Dispose the first, then throw again. The caller never gets an object to dispose."],
      ["Why should Dispose not throw?", "Its exception replaces the one that was already on its way, so the real cause is lost."],
      ["What is a finaliser for?", "A last net for raw handles that nobody disposed. It runs late, or never."],
      ["When do you use `await using`?", "When the type implements IAsyncDisposable, because closing it takes time."]
    ],
    quiz: [
      { q: "A `using` block ends with an exception. When is Dispose called?", opts: ["after the catch block has run", "before the catch block runs", "only if nobody catches it", "when the collector next runs"], ans: 1, why: "Dispose is in a finally, which runs as the exception leaves the block." },
      { q: "Your class keeps a `StreamReader` that was passed to its constructor \"for the time being\". What should its Dispose do with it?", opts: ["dispose it, to be safe", "set it to null and dispose it", "call Flush and then dispose it", "leave it open for its owner"], ans: 3, why: "It was only lent. Whoever opened it will still want to use it, and will close it." },
      { q: "A class holds only a list of numbers and two strings. Does it need `IDisposable`?", opts: ["no: that is only memory", "yes, to free the list sooner", "yes, but without a finaliser", "only when the list is long"], ans: 0, why: "The collector frees memory by itself. Dispose is for what the collector does not know about." },
      { q: "What is wrong with releasing a file only in a finaliser?", opts: ["it runs twice for each object", "a finaliser cannot use fields", "nobody knows when it will run, if ever", "it stops the collector from running"], ans: 2, why: "The file would stay open until some later collection, and .NET runs no finalisers when the program ends." },
      { q: "`using var x = Make();` and `Make` returns null. What happens?", opts: ["nothing: a null is skipped", "NullReferenceException at the end", "it does not compile", "Dispose runs on an empty object"], ans: 0, why: "The generated finally checks for null before it calls Dispose." }
    ]
  });
  K.add({ tasks: {
    "D1.8-all": { lesson: "D1.8", title: "All or nothing", tier: "core", minutes: 20, concepts: ["dispose-order", "dispose-ownership"],
      statement: ["A `Rig` opens one `Device` for each name it is given. Opening a device whose name ends in `!` throws an `IOException`.", "Make `Rig` disposable. `Dispose` closes every device in reverse order. If a device cannot be opened, the constructor closes those that are already open, in reverse order, and lets the exception out again with `throw;`. The starter's first lines and `Device` stay as they are."],
      starter: C`string[] names = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
try
{
    using var rig = new Rig(names);
    Console.WriteLine("ready");
}
catch (IOException e) { Console.WriteLine($"failed: {e.Message}"); }

sealed class Rig : IDisposable
{
    private readonly List<Device> devices = new();
    public Rig(IEnumerable<string> names)
    {
        foreach (string name in names) devices.Add(new Device(name));
    }
    public void Dispose() { }
}

sealed class Device : IDisposable
{
    private readonly string name;
    public Device(string name)
    {
        if (name.EndsWith('!')) throw new IOException(name.TrimEnd('!'));
        this.name = name;
        Console.WriteLine($"open {name}");
    }
    public void Dispose() => Console.WriteLine($"close {name}");
}
`,
      examples: [{ stdin: "camera mic light", out: "open camera\nopen mic\nopen light\nready\nclose light\nclose mic\nclose camera" }, { stdin: "camera mic light! screen", out: "open camera\nopen mic\nclose mic\nclose camera\nfailed: light" }],
      hidden: [{ stdin: "", out: "ready" }, { stdin: "a!", out: "failed: a" }, { stdin: "a b!", out: "open a\nclose a\nfailed: b" }],
      rules: [uses(/class\s+Rig\s*:\s*IDisposable/, "Rig implements IDisposable."), uses(/\bthrow\s*;/, "Let the exception out again with throw;", "rethrow")],
      hints: ["Dispose: for (int i = devices.Count - 1; i >= 0; i--) devices[i].Dispose();", "In the constructor, put the loop in a try. In the catch, everything already in the list is open.", "catch { Dispose(); throw; } does both: close in reverse, then pass the exception on."],
      answer: C`string[] names = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
try
{
    using var rig = new Rig(names);
    Console.WriteLine("ready");
}
catch (IOException e) { Console.WriteLine($"failed: {e.Message}"); }

sealed class Rig : IDisposable
{
    private readonly List<Device> devices = new();
    public Rig(IEnumerable<string> names)
    {
        try
        {
            foreach (string name in names) devices.Add(new Device(name));
        }
        catch
        {
            Dispose();
            throw;
        }
    }

    public void Dispose()
    {
        for (int i = devices.Count - 1; i >= 0; i--) devices[i].Dispose();
        devices.Clear();
    }
}

sealed class Device : IDisposable
{
    private readonly string name;
    public Device(string name)
    {
        if (name.EndsWith('!')) throw new IOException(name.TrimEnd('!'));
        this.name = name;
        Console.WriteLine($"open {name}");
    }
    public void Dispose() => Console.WriteLine($"close {name}");
}` },
    "D1.8-sections": { lesson: "D1.8", title: "Sections that close themselves", tier: "core", minutes: 20, concepts: ["dispose-tokens", "dispose-contract"],
      statement: ["Write a class `Outline`. `Write(string)` prints a line, indented by two spaces for each open section. `Section(string)` writes a title, opens a section, and returns an `IDisposable`; disposing it closes the section and writes `end TITLE` at the title's own indent. Disposing it again does nothing.", "The starter reads commands: `+ TITLE` opens a section, `-` closes the innermost, and anything else is written as it is. At the end it closes what is open, and then disposes every token once more to test you."],
      starter: C`var outline = new Outline();
var open = new Stack<IDisposable>();
var all = new List<IDisposable>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    if (line.StartsWith("+ "))
    {
        open.Push(outline.Section(line[2..]));
        all.Add(open.Peek());
    }
    else if (line == "-") open.Pop().Dispose();
    else outline.Write(line);
}
while (open.Count > 0) open.Pop().Dispose();
foreach (IDisposable token in all) token.Dispose();
outline.Write("done");
`,
      examples: [{ stdin: "start\n+ Costs\nrent\n+ Food\ntea\n-\n-\nlast", out: "start\nCosts\n  rent\n  Food\n    tea\n  end Food\nend Costs\nlast\ndone" }],
      hidden: [{ stdin: "", out: "done" }, { stdin: "+ A\n+ B\n+ C", out: "A\n  B\n    C\n    end C\n  end B\nend A\ndone" }, { stdin: "+ A\n-\n+ A\nx", out: "A\nend A\nA\n  x\nend A\ndone" }],
      rules: [uses(/IDisposable\s+Section\s*\(\s*string/, "Section returns an IDisposable."), uses(/:\s*IDisposable/, "Write a small class for the token.", "token")],
      hints: ["Outline keeps an int depth. Write: Console.WriteLine(new string(' ', depth * 2) + text);", "Section: Write(title); depth++; return new Token(() => { depth--; Write($\"end {title}\"); });", "The token's Dispose must run its action once only: a bool, or set the action to null before calling it."],
      answer: C`var outline = new Outline();
var open = new Stack<IDisposable>();
var all = new List<IDisposable>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    if (line.StartsWith("+ "))
    {
        open.Push(outline.Section(line[2..]));
        all.Add(open.Peek());
    }
    else if (line == "-") open.Pop().Dispose();
    else outline.Write(line);
}
while (open.Count > 0) open.Pop().Dispose();
foreach (IDisposable token in all) token.Dispose();
outline.Write("done");

class Outline
{
    private int depth;
    public void Write(string text) => Console.WriteLine(new string(' ', depth * 2) + text);

    public IDisposable Section(string title)
    {
        Write(title);
        depth++;
        return new Token(() =>
        {
            depth--;
            Write($"end {title}");
        });
    }

    private sealed class Token(Action close) : IDisposable
    {
        private bool closed;
        public void Dispose()
        {
            if (closed) return;
            closed = true;
            close();
        }
    }
}` },
    "D1.8-pool": { lesson: "D1.8", title: "A pool that counts its leases", tier: "stretch", minutes: 30, concepts: ["dispose-contract", "dispose-ownership"],
      statement: ["A pool owns a few numbered connections and lends them out. `Pool.Rent()` returns a `Lease` with the lowest free number, or throws `InvalidOperationException` when none is free. `Lease.Use()` returns its number. Disposing a lease gives the number back, **once**; after that `Use()` throws `ObjectDisposedException`.", "The first line is the size of the pool (numbers from 1). Commands, up to an empty line: `rent NAME` prints `NAME has K` or `full`; `use NAME` prints `NAME uses K` or `NAME is closed`; `return NAME` disposes that lease and prints `free N`, the number of free connections. A name keeps its last lease, so it can be returned twice. Every name is rented before it is used."],
      starter: C`var pool = new Pool(int.Parse(Console.ReadLine() ?? "1"));
var leases = new Dictionary<string, Lease>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
}
`,
      examples: [{ stdin: "2\nrent Ada\nrent Kai\nrent Lin\nreturn Ada\nrent Lin\nuse Lin\nuse Ada\nreturn Ada\nuse Lin", out: "Ada has 1\nKai has 2\nfull\nfree 1\nLin has 1\nLin uses 1\nAda is closed\nfree 0\nLin uses 1" }],
      hidden: [{ stdin: "1\nrent A\nreturn A\nreturn A\nreturn A", out: "A has 1\nfree 1\nfree 1\nfree 1" }, { stdin: "3\nrent A\nrent B\nrent C\nreturn B\nreturn A\nrent D\nrent E\nrent F", out: "A has 1\nB has 2\nC has 3\nfree 1\nfree 2\nD has 1\nE has 2\nfull" }],
      rules: [uses(/class\s+Lease\b[^{]*:\s*IDisposable/, "Lease implements IDisposable."), uses(/ObjectDisposedException/, "Use after Dispose throws ObjectDisposedException.", "closed"), uses(/InvalidOperationException/, "Rent throws InvalidOperationException when nothing is free.", "full"), noUse(/struct\s+Lease/, "A disposable is a class: a copied struct would give back twice.", "class")],
      hints: ["The free numbers fit in a SortedSet<int>: Min is the lowest, Remove takes it, Add gives it back.", "Lease(Pool pool, int number): Dispose does if (closed) return; closed = true; pool.GiveBack(number);", "Read the commands with a switch, and catch the two exceptions where the command is handled."],
      answer: C`var pool = new Pool(int.Parse(Console.ReadLine() ?? "1"));
var leases = new Dictionary<string, Lease>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    try
    {
        if (p[0] == "rent")
        {
            leases[p[1]] = pool.Rent();
            Console.WriteLine($"{p[1]} has {leases[p[1]].Use()}");
        }
        else if (p[0] == "use") Console.WriteLine($"{p[1]} uses {leases[p[1]].Use()}");
        else
        {
            leases[p[1]].Dispose();
            Console.WriteLine($"free {pool.Free}");
        }
    }
    catch (ObjectDisposedException) { Console.WriteLine($"{p[1]} is closed"); }
    catch (InvalidOperationException) { Console.WriteLine("full"); }
}

class Pool(int size)
{
    private readonly SortedSet<int> free = new(Enumerable.Range(1, size));
    public int Free => free.Count;

    public Lease Rent()
    {
        if (free.Count == 0) throw new InvalidOperationException("nothing is free");
        int number = free.Min;
        free.Remove(number);
        return new Lease(this, number);
    }

    internal void GiveBack(int number) => free.Add(number);
}

sealed class Lease(Pool pool, int number) : IDisposable
{
    private bool closed;

    public int Use()
    {
        ObjectDisposedException.ThrowIf(closed, this);
        return number;
    }

    public void Dispose()
    {
        if (closed) return;
        closed = true;
        pool.GiveBack(number);
    }
}` }
  }, cards: {
    "uD18-order": { title: "Which closes first?", lesson: "D1.8", concepts: ["dispose-order"], kind: "predict",
      vary: function (r, n) {
        var s = pick(r, [["a", "b", "c"], ["p", "q", "r"], ["x", "y", "z"]]), form = n % 3;
        var body = [
          C`    using var ${s[0]} = new Tag("${s[0]}");
    using var ${s[1]} = new Tag("${s[1]}");
    Console.Write("work ");
    using var ${s[2]} = new Tag("${s[2]}");
    Console.Write("more ");`,
          C`    using var ${s[0]} = new Tag("${s[0]}");
    using (var ${s[1]} = new Tag("${s[1]}")) Console.Write("work ");
    using var ${s[2]} = new Tag("${s[2]}");
    throw new IOException();`,
          C`    using var ${s[0]} = new Tag("${s[0]}");
    {
        using var ${s[1]} = new Tag("${s[1]}");
        Console.Write("work ");
    }
    using var ${s[2]} = new Tag("${s[2]}");
    if (${1 + r(9)} > 0) return;
    Console.Write("more ");`
        ][form];
        return { prompt: "What does this print?", label: ["declarations in one method", "an exception on the way", "an inner block and an early return"][form], params: [],
          src: "try { Work(); }\ncatch (IOException) { Console.Write(\"caught \"); }\nConsole.WriteLine(\"end\");\n\nstatic void Work()\n{\n" + body + "\n}\n\nclass Tag(string name) : IDisposable\n{\n    public void Dispose() => Console.Write(name + \" \");\n}",
          hint: "Each closes at the end of its own block, last opened first. A catch outside runs after that." };
      } },
    "uD18-contract": { title: "Once is enough", lesson: "D1.8", concepts: ["dispose-contract"], kind: "predict",
      vary: function (r, n) {
        var flag = n % 2 === 0, extra = 1 + r(3), w = pick(r, ["tap", "lock", "file"]), use = r(2) === 0, calls = "";
        for (var i = 0; i < extra; i++) calls += "x.Dispose();\n";
        return { prompt: "What does this print?", label: flag ? "with a flag" : "without a flag", params: [],
          src: "int released = 0;\nusing (var x = new Thing(() => released++))\n{\n    x.Use();\n" + calls.replace(/^/gm, "    ").replace(/ +$/, "") + (use ? "    try { x.Use(); }\n    catch (ObjectDisposedException) { Console.WriteLine(\"closed\"); }\n" : "") + "}\nConsole.WriteLine($\"released {released}\");\n\nsealed class Thing(Action release) : IDisposable\n{\n    private bool done;\n    public void Use()\n    {\n        ObjectDisposedException.ThrowIf(done, this);\n        Console.WriteLine(\"" + w + " used\");\n    }\n    public void Dispose()\n    {\n" + (flag ? "        if (done) return;\n" : "") + "        done = true;\n        release();\n    }\n}",
          hint: "The using adds one more call at the end. Only a check on the flag stops the second release." };
      } },
    "uD18-owner": { title: "Is it still open?", lesson: "D1.8", concepts: ["dispose-ownership"], kind: "predict",
      vary: function (r, n) {
        var t = pick(r, ["abc", "hello", "memo", "ok"]), form = n % 3;
        var first = form === 0 ? ", leaveOpen: true" : "", second = form === 2 ? ", leaveOpen: true" : "";
        return { prompt: "What does this print?", label: ["lent", "handed over", "one each way"][form], params: [],
          src: form === 2
            ? "var a = new MemoryStream();\nvar b = new MemoryStream();\nusing (var w = new StreamWriter(a)) w.Write(\"" + t + "\");\nusing (var w = new StreamWriter(b" + second + ")) w.Write(\"" + t + "\");\nConsole.WriteLine($\"{a.CanWrite} {b.CanWrite} {b.Length}\");"
            : "var s = new MemoryStream();\nusing (var w = new StreamWriter(s" + first + ")) w.Write(\"" + t + "\");\ntry { Console.WriteLine($\"{s.CanWrite} {s.Length}\"); }\ncatch (ObjectDisposedException) { Console.WriteLine(\"closed\"); }",
          hint: "A StreamWriter closes the stream it was given, unless leaveOpen says that it was only lent. A closed stream has no Length." };
      } },
    "uD18-token": { title: "Put it back at the end", lesson: "D1.8", concepts: ["dispose-tokens"], kind: "write",
      vary: function (r, n) {
        var v = [["Counter", "Enter", "inside"], ["Printer", "Lock", "locks"], ["Mixer", "Mute", "muted"]][n % 3], by = 1 + r(3);
        var starter = "var x = new " + v[0] + "();\nint times = int.Parse(Console.ReadLine() ?? \"1\");\nvar tokens = new List<IDisposable>();\nfor (int i = 0; i < times; i++) tokens.Add(x." + v[1] + "());\nConsole.WriteLine(x.Level);\nforeach (var t in tokens) { t.Dispose(); t.Dispose(); }\nConsole.WriteLine(x.Level);\n";
        return { prompt: "Write a class `" + v[0] + "` with a readable `int Level`, 0 at the start, and a method `" + v[1] + "()`. The method adds " + by + " to `Level` and returns an `IDisposable` that takes the " + by + " away again, once, however often it is disposed.", label: v[0] + "." + v[1] + ", by " + by, params: [v[0], String(by)], starter: starter,
          cases: [1, 3, 0].map(function (k) { return { stdin: String(k), out: k * by + "\n0" }; }),
          rules: [{ id: "token", test: function (s) { return /:\s*IDisposable/.test(s); }, msg: "Write a class that implements IDisposable." }],
          hint: "The token gets an Action that undoes the change, and a flag that says it has already been done.",
          answer: starter + "\nclass " + v[0] + "\n{\n    public int Level { get; private set; }\n    public IDisposable " + v[1] + "()\n    {\n        Level += " + by + ";\n        return new Token(() => Level -= " + by + ");\n    }\n\n    private sealed class Token(Action undo) : IDisposable\n    {\n        private bool done;\n        public void Dispose()\n        {\n            if (done) return;\n            done = true;\n            undo();\n        }\n    }\n}" };
      } }
  } });

  /* ================================================================
     D1.9 Span and ref struct
     ================================================================ */
  K.add({ concepts: {
    "spans": { name: "Slices without copies", lesson: "D1.9", about: "Span<T> and ReadOnlySpan<T>: a view of memory that already exists" },
    "span-text": { name: "Reading text without new strings", lesson: "D1.9", about: "cut and parse a string through ReadOnlySpan<char>" },
    "stack-buffers": { name: "Small buffers on the stack", lesson: "D1.9", about: "stackalloc, TryFormat, and how much was written" },
    "ref-structs": { name: "ref structs and their limits", lesson: "D1.9", about: "a value that may never leave the stack, and one of your own" }
  } });
  lesson("D1.9", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "To read the month from `2026-12-22` you write `int.Parse(date.Substring(5, 2))`. That makes a new string, `12`, only to throw it away.",
        "For one date it does not matter. For a file of a million lines, cut into ten pieces each, it is ten million strings for the collector (D1.7).",
        "A **span** is a way to say \"these characters, over there\" without copying them."
      ] },
      page("Core idea"),
      run("slice", "a range of an array copies; a span does not", C`int[] marks = { 1, 2, 3, 4, 5 };
int[] copy = marks[1..3];
Span<int> view = marks.AsSpan(1..3);

copy[0] = 99;
view[1] = 30;
Console.WriteLine(string.Join(" ", marks));
Console.WriteLine($"{view.Length} items: {view[0]} {view[1]}");`),
      { ul: [
        "`Span<int>` is a **view** of part of the array: where it starts, and how long it is. Nothing was copied.",
        "Writing through the view changed the array. Writing to `copy` did not.",
        "Slicing a span gives another span: `view[1..]`. It costs the same for three items and for three million."
      ] },
      run("text", "the month, with and without a new string", C`string date = "2026-12-22";
int month = 0;

long cut = Bytes(() => { month = int.Parse(date.Substring(5, 2)); });
long view = Bytes(() => { month = int.Parse(date.AsSpan(5, 2)); });
Console.WriteLine(month);
Console.WriteLine($"Substring: {(cut == 0 ? "nothing" : "allocates")}");
Console.WriteLine($"AsSpan: {(view == 0 ? "nothing" : "allocates")}");
${BYTES}`),
      { ul: [
        "`AsSpan` on a string gives a `ReadOnlySpan<char>`: a string never changes, so its span cannot be written to.",
        "`int.Parse`, `double.Parse`, `DateOnly.Parse` and many others accept such a span."
      ] },
      page("Rules"),
      { table: { head: ["From", "You get", "Can write?"], rows: [
        ["an array `T[]`", "`Span<T>` or `ReadOnlySpan<T>`", "with `Span<T>`"],
        ["a `string`", "`ReadOnlySpan<char>`", "no"],
        ["`stackalloc T[n]`", "`Span<T>`", "yes"],
        ["`CollectionsMarshal.AsSpan(list)`", "`Span<T>`", "yes, until the list grows"],
        ["`[1, 2, 3]`", "either", "with `Span<T>`"]
      ] } },
      { ul: [
        "C# 14 converts an array or a string to a span by itself: pass `xs` where a `ReadOnlySpan<int>` is wanted, or call a span's extension method on it.",
        "`s[i]` outside the span throws `IndexOutOfRangeException`. `s[a..b]` or `Slice` outside it throws `ArgumentOutOfRangeException`. You can never read past the end.",
        "A span has no LINQ. Use a `foreach`, or its own methods: `IndexOf`, `Contains`, `StartsWith`, `Trim`, `Reverse`, `Sort`, `SequenceEqual`, `CopyTo`, `Fill`."
      ] },
      { h: "Where a span may live" },
      { ul: [
        "A span may point at memory on the **stack**, which is gone when the method returns. So the compiler makes sure that no span lives longer than the memory it points at.",
        "The means is `ref struct`. `Span<T>` is one. A `ref struct` may be a local, a parameter, a return value, or a field of **another** `ref struct`. It never goes to the heap."
      ] },
      { table: { head: ["Not allowed", "Error"], rows: [
        ["a field of a class or an ordinary struct", "CS8345"],
        ["an element of an array", "CS0611"],
        ["a type argument, as in `List<Span<int>>`", "CS9244"],
        ["an `object` or an interface: that would box it", "CS0029"],
        ["captured by a lambda or a local function", "CS8175 (a parameter: CS9108)"],
        ["still needed after an `await` or a `yield return`", "CS4007"],
        ["returned, when it points at this method's own stack", "CS8352"]
      ] } },
      run("generic", "a generic method can accept one, when it promises not to box", C`Console.WriteLine(CountAll("banana", 'a'));
Console.WriteLine(CountAll(new[] { 3, 1, 3 }, 3));
Console.WriteLine(Describe(new Meters(4)));

static int CountAll<T>(ReadOnlySpan<T> xs, T wanted) where T : IEquatable<T>
{
    int n = 0;
    foreach (T x in xs) if (x.Equals(wanted)) n++;
    return n;
}

static string Describe<T>(T thing) where T : IShow, allows ref struct => thing.Show();

interface IShow { string Show(); }
ref struct Meters(int value) : IShow { public string Show() => $"{value} m"; }`),
      { ul: [ "`allows ref struct` (C# 13) opens a type parameter to ref structs. The method then may not box or store its argument." ] },
      page("Variations"),
      { h: "Work through a line" },
      run("numbers", "find the comma, take what is before it, keep the rest", C`string line = "12,7,,30";
int total = 0;
long used = Bytes(() => { total = Sum(line); });
Console.WriteLine($"{total}, {(used == 0 ? "nothing allocated" : "allocates")}");

static int Sum(ReadOnlySpan<char> rest)
{
    int sum = 0;
    while (!rest.IsEmpty)
    {
        int comma = rest.IndexOf(',');
        ReadOnlySpan<char> field = comma < 0 ? rest : rest[..comma];
        rest = comma < 0 ? default : rest[(comma + 1)..];
        if (int.TryParse(field, out int n)) sum += n;
    }
    return sum;
}
${BYTES}`),
      { ul: [ "This is the shape of almost every reader made of spans: a `rest` that gets shorter. `default` is the empty span." ] },
      { h: "Let Split find the pieces" },
      run("split", "Split on a span gives ranges, not strings", C`ReadOnlySpan<char> line = "Ada;Computing;91";
foreach (Range r in line.Split(';'))
    Console.WriteLine($"{r} is {line[r]}");

Span<Range> parts = stackalloc Range[3];
int count = line.Split(parts, ';');
Console.WriteLine($"{count} parts, the mark is {int.Parse(line[parts[2]])}");`),
      { h: "Ask about text without cutting it" },
      run("ask", "patterns and comparisons work on spans", C`foreach (string s in new[] { "GET /home", "POST /login", "PING" })
    Console.WriteLine(Kind(s));

static string Kind(ReadOnlySpan<char> request)
{
    int space = request.IndexOf(' ');
    ReadOnlySpan<char> verb = space < 0 ? request : request[..space];
    return verb switch
    {
        "GET" => "read",
        "POST" => $"write to {request[(space + 1)..]}",
        _ => "unknown"
    };
}`),
      { ul: [ "A string constant is a pattern for a `ReadOnlySpan<char>` too (D1.4). `s.StartsWith(\"GET\")` and `s.SequenceEqual(\"GET\")` ask the same way." ] },
      { h: "A small buffer on the stack" },
      run("buffer", "TryFormat writes into your buffer and says how much", C`Span<char> buffer = stackalloc char[16];
int at = 0;
foreach (int n in new[] { 7, 42, 1999 })
{
    n.TryFormat(buffer[at..], out int written);
    at += written;
    buffer[at++] = '.';
}
Console.WriteLine($"{at} of {buffer.Length}: {buffer[..at]}");

Span<char> tiny = stackalloc char[2];
Console.WriteLine(1999.TryFormat(tiny, out _));`),
      { ul: [
        "`stackalloc` takes room in the method's own frame. It asks the heap for nothing, and it is gone when the method returns.",
        "Its content is **undefined** until you write it. Use only the part you filled: `buffer[..at]`.",
        "The stack is small. Keep such buffers to about a thousand bytes, and never let the user's input choose the size: `Span<char> b = n <= 256 ? stackalloc char[n] : new char[n];`.",
        "Do not put `stackalloc` in a loop: each turn takes more room, and nothing is given back before the method ends."
      ] },
      { h: "A ref struct of your own" },
      run("words", "a word reader that works with foreach and allocates nothing", C`int letters = 0;
string text = "  spans are  views ";
foreach (ReadOnlySpan<char> word in new Words(text)) Console.Write($"[{word}]");
Console.WriteLine();

long used = Bytes(() => { foreach (var w in new Words(text)) letters += w.Length; });
Console.WriteLine(used == 0 ? "nothing" : "allocates");
${BYTES}

ref struct Words(ReadOnlySpan<char> text)
{
    private ReadOnlySpan<char> rest = text;
    public ReadOnlySpan<char> Current { get; private set; }
    public Words GetEnumerator() => this;

    public bool MoveNext()
    {
        rest = rest.TrimStart(' ');
        if (rest.IsEmpty) return false;
        int end = rest.IndexOf(' ');
        if (end < 0) end = rest.Length;
        Current = rest[..end];
        rest = rest[end..];
        return true;
    }
}`),
      { ul: [
        "`foreach` needs `GetEnumerator`, `MoveNext` and `Current`, not an interface (D1.1). So a ref struct can be walked.",
        "`Words` holds a span, so it **must** be a `ref struct`.",
        "Give a ref struct a public `void Dispose()`, and `using` accepts it without `IDisposable`."
      ] },
      { h: "When it has to be stored: Memory<T>" },
      run("memory", "Memory is the slice you may keep in a class", C`var page = new Page("chapter one: spans".AsMemory(13));
Console.WriteLine(page.Title.ToString());
Console.WriteLine(page.FirstLetter);

class Page(ReadOnlyMemory<char> title)
{
    public ReadOnlyMemory<char> Title => title;
    public char FirstLetter => title.Span[0];
}`),
      { ul: [ "`Memory<T>` is an ordinary struct: it can be a field, sit in a list, and live across an `await`. It never points at the stack. Ask it for its `.Span` when you are ready to work." ] },
      page("Under the hood"),
      { ul: [ "A span is two fields: a **ref** to the first item, and a length. A field that is a `ref` is allowed only in a `ref struct`. Here is one written by hand." ] },
      run("byhand", "a span of ints, in a few lines", C`using System.Runtime.CompilerServices;

int[] xs = { 1, 2, 3, 4 };
var view = new View(ref xs[1], 2);
view[0] = 20;
view[1]++;
Console.WriteLine(string.Join(" ", xs));
try { view[2] = 0; }
catch (IndexOutOfRangeException) { Console.WriteLine("outside the view"); }

readonly ref struct View
{
    private readonly ref int first;
    private readonly int length;

    public View(ref int first, int length)
    {
        this.first = ref first;
        this.length = length;
    }

    public ref int this[int i]
    {
        get
        {
            if (i < 0 || i >= length) throw new IndexOutOfRangeException();
            return ref Unsafe.Add(ref first, i);
        }
    }
}`),
      { ul: [
        "The indexer returns a `ref` (D1.6), which is why `view[1]++` reaches the array.",
        "`Unsafe.Add` steps i items on from the first. It checks nothing, so the check above it is what keeps the view safe. The real `Span<T>` works like this, and the JIT leaves out checks it can prove are not needed.",
        "A `ref` into an array keeps the whole array alive. If the collector moves the array, the `ref` is updated too."
      ] },
      { table: { head: ["Work", "Copies", "New object"], rows: [
        ["`text.Substring(a, n)`", "n characters", "a string"],
        ["`xs[a..b]` on an array", "b − a items", "an array"],
        ["`span[a..b]`", "none", "none"],
        ["`text.Split(',')`", "all of them", "an array, and a string for each part"],
        ["`span.Split(',')`", "none", "none"],
        ["`span.ToString()`, `span.ToArray()`", "all of them", "one"]
      ] } },
      page("Pitfalls"),
      { h: "Returning your own stack — CS8352" },
      run("pit-return", "the buffer is gone when Digits returns", C`Console.WriteLine(Digits(255).Length);

static ReadOnlySpan<char> Digits(int n)
{
    Span<char> buffer = stackalloc char[12];
    n.TryFormat(buffer, out int used);
    return buffer[..used];
}`),
      "The message says that `buffer` *may expose referenced variables outside of their declaration scope*. Let the **caller** bring the buffer: `static int Digits(int n, Span<char> into)`. Or return a string.",
      { h: "A span in a class — CS8345" },
      run("pit-field", "an object lives on the heap; a span may not", C`var p = new Parser("3 + 4");
Console.WriteLine(p.Next());

class Parser(string text)
{
    private ReadOnlySpan<char> rest = text;
    public char Next() => rest[0];
}`),
      "Make `Parser` a `ref struct`, or keep a `ReadOnlyMemory<char>`, or keep the string and a position.",
      { h: "A span across await — CS4007" },
      cs("the state machine would have to store the span on the heap", C`static async Task Show()
{
    Span<int> marks = new int[] { 4, 7 };
    await Task.Delay(1);
    Console.WriteLine(marks[0]);
}`),
      txt("what dotnet build says", C`error CS4007: Instance of type 'System.Span<int>' cannot be preserved across 'await' or 'yield' boundary.`),
      "Finish with the span before the `await`, or keep the array, or a `Memory<int>`, and take a new span afterwards.",
      { h: "Comparing with ==" },
      run("pit-equal", "== asks: the same place? SequenceEqual asks: the same content?", C`ReadOnlySpan<char> a = "tea";
ReadOnlySpan<char> b = "tea time".AsSpan(0, 3);
Console.WriteLine($"{a == b} {a.SequenceEqual(b)} {b is "tea"}");`),
      { h: "A slice that does not fit — ArgumentOutOfRangeException" },
      run("pit-range", "the line is shorter than you thought", C`ReadOnlySpan<char> line = "2026-12";
Console.WriteLine(int.Parse(line[..4]));
Console.WriteLine(int.Parse(line.Slice(8, 2)));`),
      "Spans do not make bad input safe. Check `line.Length`, or look for the separator with `IndexOf`.",
      { h: "A span of a list that has grown" },
      run("pit-stale", "the list moved to a bigger array; the span did not", C`using System.Runtime.InteropServices;

var list = new List<int> { 1, 2, 3, 4 };
Span<int> view = CollectionsMarshal.AsSpan(list);
list.Add(5);
view[0] = 100;
Console.WriteLine($"view {view[0]}, list {list[0]}");`),
      "No crash and no warning: you write to an array that nobody uses any more. Take the span after the last `Add`.",
      page("Choosing"),
      { table: { head: ["You need", "Use"], rows: [
        ["to read part of a text or array, inside a method", "`ReadOnlySpan<T>`"],
        ["to change part of an array in place", "`Span<T>`"],
        ["to keep the slice in an object, or across an `await`", "`Memory<T>` or `ReadOnlyMemory<T>`"],
        ["a small working buffer", "`stackalloc` into a `Span<T>`"],
        ["to keep the text itself for later", "a `string`: call `ToString()` once"],
        ["a line of code that runs a few times", "`Substring` and `Split`. They are easier to read"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 5.1 `Substring`; 5.2 `Split`; D1.1 `foreach` without an interface; D1.6 `ref`; D1.7 counting allocations.",
        "**Next:** D1.10 more constraints; D1.14 a CSV reader that allocates nothing; 11.1 streams read into a `Span<byte>`.",
        "**AQA:** 4.2.1.2 arrays: items side by side in memory, which is why a start and a length are enough."
      ] },
      page("Good practice"),
      { ul: [
        "Take a `ReadOnlySpan<T>` as the parameter of a method that only reads. Callers can pass an array, a string, a slice or a stack buffer.",
        "Let the caller own the memory: `TryFormat(Span<char> into, out int written)` is the shape to copy.",
        "Use spans where a measurement shows allocations that matter. Elsewhere the plain version is easier to read.",
        "Turn a slice into a `string` once, at the point where you keep it."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Add up a line*, *Turn a sentence round*, *Any base, no strings* and *Settings, pair by pair*." ] },
      page("Quick reference"),
      run("qr", "look, cut, parse, write", C`ReadOnlySpan<char> line = "width=120";
int eq = line.IndexOf('=');
ReadOnlySpan<char> key = line[..eq];
int value = int.Parse(line[(eq + 1)..]);
Console.WriteLine($"{key} {value}");

Span<int> xs = stackalloc int[4];
xs.Fill(2);
xs[1..3].Clear();
Console.WriteLine(string.Join(" ", xs.ToArray()));`),
      { ul: [
        "`xs.AsSpan(a..b)` views. `xs[a..b]` on an array copies.",
        "`text.AsSpan(start, length)` · `IndexOf` · `[..i]` · `[(i + 1)..]` · `int.Parse(span)`.",
        "A ref struct: locals, parameters, results, fields of ref structs. Never the heap.",
        "`Memory<T>` to keep it; `.Span` to use it."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS8352", "a span would outlive the memory it points at", "Pitfalls"],
        ["CS8345", "a span as a field of a class or ordinary struct", "Pitfalls"],
        ["CS4007", "a span kept across `await` or `yield return`", "Pitfalls"],
        ["CS8175, CS9108", "a span from outside used in a lambda or local function", "Rules"],
        ["ArgumentOutOfRangeException", "a slice outside the span", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`int[] xs = { 5, 6, 7, 8 };
Span<int> tail = xs.AsSpan(1);
Span<int> last = tail[^2..];
int[] kept = last.ToArray();
last[0] = 0;
tail[0] = 1;
Console.WriteLine($"{string.Join(" ", xs)} | {string.Join(" ", kept)}");`, why: "tail and last look into the same array, so both changes land in xs. ToArray made a copy before them.", concepts: ["spans"] },
        { id: "p2", src: C`ReadOnlySpan<char> s = "id=42;x";
int a = s.IndexOf('='), b = s.IndexOf(';');
var piece = s[(a + 1)..b];
Console.WriteLine($"{piece.Length} {int.Parse(piece) + 1} {s[b..].Length}");`, why: "The piece is 42. s[b..] starts at the semicolon itself, so it holds two characters.", concepts: ["span-text"] },
        { id: "p3", src: C`Span<char> room = stackalloc char[5];
bool one = 123.TryFormat(room, out int n);
bool two = 456.TryFormat(room[n..], out int m);
Console.WriteLine($"{one} {n} {two} {m} {room[..n]}");`, why: "After 123 only two places are left, so 456 does not fit: TryFormat answers false and has written 0.", concepts: ["stack-buffers"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that the change reaches the array.", src: C`int[] xs = { 1, 2, 3 };
var part = xs.@@(1, 2);
part[0] = 9;
Console.WriteLine(string.Join(" ", xs));`, out: "1 9 3", answer: "AsSpan", concepts: ["spans"] },
        { id: "f2", q: "Fill the gap so that `Cursor` may hold a span.", src: C`var c = new Cursor("abc");
c.Skip();
Console.WriteLine(c.Left);

@@ struct Cursor(ReadOnlySpan<char> text)
{
    private ReadOnlySpan<char> rest = text;
    public void Skip() => rest = rest[1..];
    public int Left => rest.Length;
}`, out: "2", answer: "ref", concepts: ["ref-structs"] }
      ],
      bug: [
        { id: "b1", q: "Two slices with the same letters should count as equal: it should print same.", src: C`string text = "go go";
ReadOnlySpan<char> a = text.AsSpan(0, 2), b = text.AsSpan(3, 2);
Console.WriteLine(a == b ? "same" : "different");`, out: "same", fixedText: "prints same", why: "== on spans asks whether they are the same piece of memory. Use a.SequenceEqual(b) to compare the content.", concepts: ["spans"] },
        { id: "b2", q: "It should print the number that was written: 95.", src: C`Span<char> buffer = stackalloc char[6];
buffer.Fill('-');
95.TryFormat(buffer, out int written);
Console.WriteLine(buffer.ToString());`, out: "95", fixedText: "prints 95", why: "The buffer is longer than the number. Only the first `written` characters belong to it: buffer[..written].ToString().", concepts: ["stack-buffers"] }
      ]
    },
    flashcards: [
      ["What is a Span<T>?", "A view of items that lie side by side in memory: a reference to the first one, and a length."],
      ["What is the difference between xs[1..3] and xs.AsSpan(1..3) on an array?", "The range makes a new array with copies. The span looks at the same items."],
      ["What does a string's AsSpan return?", "A ReadOnlySpan<char>: a view of its characters that cannot be written to."],
      ["What is a ref struct?", "A struct that can never be on the heap: no class field, no boxing, no lambda capture, no life across await."],
      ["Why may a method not return a span of its own stackalloc?", "The memory is gone when the method returns, so the span would point at nothing."],
      ["What does `==` compare on two spans?", "Whether they are the same memory and length. SequenceEqual compares the content."],
      ["Which type do you use to keep a slice in a class?", "Memory<T> or ReadOnlyMemory<T>; take its Span when you work with it."],
      ["What is in a buffer just after stackalloc?", "Nothing you can rely on: write before you read."],
      ["What does TryFormat do when the buffer is too small?", "It returns false, and no exception is thrown."],
      ["What does Split on a ReadOnlySpan<char> give you?", "Ranges, one for each part. Use line[range] to see the text."]
    ],
    quiz: [
      { q: "You take a slice of 1,000 items from a span of 1,000,000. What is copied?", opts: ["1,000 items", "1,000,000 items", "no items at all", "one item, the first"], ans: 2, why: "A slice is a new start and a new length over the same memory." },
      { q: "Why does `class Reader { Span<byte> data; }` not compile?", opts: ["Span<byte> needs a constructor", "a span may point into the stack", "a class may not hold a struct", "byte is not allowed in a span"], ans: 1, why: "Spans are ref structs and never go to the heap, where every object of a class lives." },
      { q: "A method needs an async read into a buffer it keeps in a field. Which type fits?", opts: ["Memory<byte>", "Span<byte>", "ref byte", "ReadOnlySpan<byte>"], ans: 0, why: "Memory<T> is an ordinary struct, so it may be a field and live across an await." },
      { q: "`Span<int> xs = stackalloc int[n];` where the user types n. What is the danger?", opts: ["the numbers start at zero", "the collector frees it too early", "it is slower than a new array", "a large n overflows the stack"], ans: 3, why: "The stack is small, and running out of it ends the program with no chance to catch it. Cap n, and use an array above the cap." },
      { q: "Which call still allocates?", opts: ["int.Parse(line.AsSpan(0, 4))", "line.AsSpan().Trim().ToString()", "line.AsSpan().IndexOf(';')", "line.AsSpan()[2..6].Length"], ans: 1, why: "ToString builds a new string from the slice. The other three only look at the characters." }
    ]
  });
  K.add({ tasks: {
    "D1.9-sum": { lesson: "D1.9", title: "Add up a line", tier: "core", minutes: 20, concepts: ["span-text"],
      statement: ["Write `static int Sum(ReadOnlySpan<char> line)`. The line holds whole numbers separated by semicolons, with spaces around some of them. A piece that is not a number counts as 0. It must allocate **nothing**.", "The starter reads the line, prints the sum and says whether a call allocated."],
      starter: C`string line = Console.ReadLine() ?? "";
int sum = 0;
long used = Bytes(() => { sum = Sum(line); });
Console.WriteLine($"{sum}, {(used == 0 ? "allocates nothing" : "allocates")}");

static int Sum(ReadOnlySpan<char> line) =>
    line.ToString().Split(';').Sum(p => int.TryParse(p, out int n) ? n : 0);
${BYTES}
`,
      examples: [{ stdin: "12; 7 ;x;-4", out: "15, allocates nothing" }],
      hidden: [{ stdin: "", out: "0, allocates nothing" }, { stdin: "5", out: "5, allocates nothing" }, { stdin: ";;8;", out: "8, allocates nothing" }, { stdin: "1000000;1;1", out: "1000002, allocates nothing" }],
      rules: [uses(/int\s+Sum\s*\(\s*ReadOnlySpan<\s*char\s*>/, "Keep Sum(ReadOnlySpan<char> line)."), uses(/GetAllocatedBytesForCurrentThread/, "Keep the measuring method as it is.", "measure"), noUse(/\.ToString\s*\(\s*\)\s*\.|Substring|\.ToArray\s*\(/, "No new strings or arrays: slice the span.")],
      hints: ["Keep a span called rest. While it is not empty, find the next ';' with rest.IndexOf(';').", "field = at < 0 ? rest : rest[..at]; then rest = at < 0 ? default : rest[(at + 1)..];", "int.TryParse(field, out int n) takes the span as it is, and ignores spaces around the number. Or: foreach (Range r in line.Split(';')) and line[r]."],
      answer: C`string line = Console.ReadLine() ?? "";
int sum = 0;
long used = Bytes(() => { sum = Sum(line); });
Console.WriteLine($"{sum}, {(used == 0 ? "allocates nothing" : "allocates")}");

static int Sum(ReadOnlySpan<char> line)
{
    int total = 0;
    ReadOnlySpan<char> rest = line;
    while (!rest.IsEmpty)
    {
        int at = rest.IndexOf(';');
        ReadOnlySpan<char> field = at < 0 ? rest : rest[..at];
        rest = at < 0 ? default : rest[(at + 1)..];
        if (int.TryParse(field, out int n)) total += n;
    }
    return total;
}
${BYTES}` },
    "D1.9-round": { lesson: "D1.9", title: "Turn a sentence round", tier: "core", minutes: 20, concepts: ["spans"],
      statement: ["Write `static void TurnRound(Span<char> text)`, which puts the **words** of a sentence in the opposite order **in place**: `one two three` becomes `three two one`. Words are separated by single spaces. Make no new array and no new string.", "There is a neat way: reverse all the characters, and then reverse each word. The starter reads a line into a `char[]`, calls `TurnRound` and prints the result; then it turns only the part after the first space, as `head | tail`, or `-` when there is no space."],
      starter: C`char[] text = (Console.ReadLine() ?? "").ToCharArray();
TurnRound(text);
Console.WriteLine(new string(text));

int space = Array.IndexOf(text, ' ');
if (space < 0) Console.WriteLine("-");
else
{
    TurnRound(text.AsSpan(space + 1));
    Console.WriteLine($"{new string(text, 0, space)} | {new string(text, space + 1, text.Length - space - 1)}");
}

static void TurnRound(Span<char> text)
{
}
`,
      examples: [{ stdin: "one two three", out: "three two one\nthree | one two" }],
      hidden: [{ stdin: "word", out: "word\n-" }, { stdin: "", out: "\n-" }, { stdin: "a bc def g", out: "g def bc a\ng | a bc def" }],
      rules: [uses(/void\s+TurnRound\s*\(\s*Span<\s*char\s*>/, "Keep TurnRound(Span<char> text)."), noUse(/\.Split\s*\(|\.ToArray\s*\(|new\s+char\s*\[|string\.Join|\.ToString\s*\(/, "In place: no Split, no new array, no new string.")],
      hints: ["text.Reverse(); on a Span<char> reverses it in place. Now every word is in the right place, but backwards.", "Walk with a start: find the next space from start on: int end = text[start..].IndexOf(' ');", "The word is text[start..(start + end)], or text[start..] when end is -1. Reverse it, and move start past the space."],
      answer: C`char[] text = (Console.ReadLine() ?? "").ToCharArray();
TurnRound(text);
Console.WriteLine(new string(text));

int space = Array.IndexOf(text, ' ');
if (space < 0) Console.WriteLine("-");
else
{
    TurnRound(text.AsSpan(space + 1));
    Console.WriteLine($"{new string(text, 0, space)} | {new string(text, space + 1, text.Length - space - 1)}");
}

static void TurnRound(Span<char> text)
{
    text.Reverse();
    Span<char> rest = text;
    while (!rest.IsEmpty)
    {
        int end = rest.IndexOf(' ');
        if (end < 0)
        {
            rest.Reverse();
            return;
        }
        rest[..end].Reverse();
        rest = rest[(end + 1)..];
    }
}` },
    "D1.9-base": { lesson: "D1.9", title: "Any base, no strings", tier: "core", minutes: 25, concepts: ["stack-buffers"],
      statement: ["Write `static bool TryWrite(int n, int radix, Span<char> into, out int written)`. It writes n (0 or more) in base `radix` (2 to 16, digits `0`–`9` then `A`–`F`) at the start of `into` and says how many characters it used. Work out the digits yourself, in the buffer: no strings on the way. When there is not enough room it returns false, with `written` 0.", "Read lines `N RADIX ROOM` up to an empty line. For each, make a buffer of ROOM characters (at most 32) with `stackalloc`, and print the digits, or `no room`."],
      starter: C`Span<char> buffer = stackalloc char[32];
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    Span<char> room = buffer[..int.Parse(p[2])];
}
`,
      examples: [{ stdin: "10 2 8\n255 16 2\n255 2 7\n0 2 1", out: "1010\nFF\nno room\n0" }],
      hidden: [{ stdin: "2147483647 2 32\n2147483647 16 7", out: "1111111111111111111111111111111\nno room" }, { stdin: "7 8 1\n8 8 1\n8 8 2\n0 10 0", out: "7\nno room\n10\nno room" }],
      rules: [uses(/bool\s+TryWrite\s*\(\s*int\s+\w+\s*,\s*int\s+\w+\s*,\s*Span<\s*char\s*>\s+\w+\s*,\s*out\s+int/, "Write TryWrite(int n, int radix, Span<char> into, out int written)."), uses(/stackalloc/, "Keep the buffer on the stack.", "stackalloc"), noUse(/Convert\.ToString|\.Insert\s*\(|\+=\s*"|new\s+char\s*\[|StringBuilder/, "Work out the digits yourself, in the buffer.")],
      hints: ["The last digit is n % radix, and n / radix is the rest. A do … while loop gives 0 its one digit.", "The digits come out backwards. Fill into[used++] and, at the end, into[..used].Reverse();", "Before each digit: if (used == into.Length) { written = 0; return false; }. A digit is \"0123456789ABCDEF\"[n % radix]."],
      answer: C`Span<char> buffer = stackalloc char[32];
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    Span<char> room = buffer[..int.Parse(p[2])];
    if (TryWrite(int.Parse(p[0]), int.Parse(p[1]), room, out int written))
        Console.WriteLine(room[..written].ToString());
    else
        Console.WriteLine("no room");
}

static bool TryWrite(int n, int radix, Span<char> into, out int written)
{
    written = 0;
    int used = 0;
    do
    {
        if (used == into.Length) return false;
        into[used++] = "0123456789ABCDEF"[n % radix];
        n /= radix;
    }
    while (n > 0);
    into[..used].Reverse();
    written = used;
    return true;
}` },
    "D1.9-pairs": { lesson: "D1.9", title: "Settings, pair by pair", tier: "stretch", minutes: 30, concepts: ["ref-structs", "span-text"],
      statement: ["Write a `ref struct Pairs` that walks settings such as `width=120&dark&name=Ada` with `foreach`, allocating **nothing**. After each `MoveNext`, `Current` is a `Pair`: a `readonly ref struct` of your own with two `ReadOnlySpan<char>` properties, `Key` and `Value`. A part without `=` has an empty value; empty parts are skipped; only the first `=` counts.", "The starter prints each pair as `KEY: VALUE` (`-` for an empty value), then `N pairs`, and whether counting them allocated."],
      starter: C`string text = Console.ReadLine() ?? "";
foreach (Pair p in new Pairs(text))
    Console.WriteLine($"{p.Key}: {(p.Value.IsEmpty ? "-" : p.Value)}");

int count = 0;
long used = Bytes(() =>
{
    count = 0;
    foreach (Pair p in new Pairs(text)) count++;
});
Console.WriteLine($"{count} pairs, {(used == 0 ? "allocates nothing" : "allocates")}");
${BYTES}
`,
      examples: [{ stdin: "width=120&dark&name=Ada", out: "width: 120\ndark: -\nname: Ada\n3 pairs, allocates nothing" }],
      hidden: [{ stdin: "", out: "0 pairs, allocates nothing" }, { stdin: "&&a=1&&b=&", out: "a: 1\nb: -\n2 pairs, allocates nothing" }, { stdin: "sum=1+1=2", out: "sum: 1+1=2\n1 pairs, allocates nothing" }],
      rules: [uses(/ref\s+struct\s+Pairs\b/, "Pairs is a ref struct."), uses(/readonly\s+ref\s+struct\s+Pair\b/, "Pair is a readonly ref struct.", "pair"), uses(/GetAllocatedBytesForCurrentThread/, "Keep the measuring method as it is.", "measure"), noUse(/Substring|\.ToString\s*\(/, "No new strings: Key and Value are slices.")],
      hints: ["readonly ref struct Pair(ReadOnlySpan<char> key, ReadOnlySpan<char> value) { public ReadOnlySpan<char> Key { get; } = key; public ReadOnlySpan<char> Value { get; } = value; }", "Pairs keeps rest, has GetEnumerator() => this, and Current as a property of type Pair. A ref struct may hold another ref struct.", "MoveNext: while rest is not empty, cut off the part before the next '&'; skip it if it is empty; otherwise look for '=' in it, set Current and return true. After the loop, return false."],
      answer: C`string text = Console.ReadLine() ?? "";
foreach (Pair p in new Pairs(text))
    Console.WriteLine($"{p.Key}: {(p.Value.IsEmpty ? "-" : p.Value)}");

int count = 0;
long used = Bytes(() =>
{
    count = 0;
    foreach (Pair p in new Pairs(text)) count++;
});
Console.WriteLine($"{count} pairs, {(used == 0 ? "allocates nothing" : "allocates")}");
${BYTES}

readonly ref struct Pair(ReadOnlySpan<char> key, ReadOnlySpan<char> value)
{
    public ReadOnlySpan<char> Key { get; } = key;
    public ReadOnlySpan<char> Value { get; } = value;
}

ref struct Pairs(ReadOnlySpan<char> text)
{
    private ReadOnlySpan<char> rest = text;
    public Pair Current { get; private set; }
    public Pairs GetEnumerator() => this;

    public bool MoveNext()
    {
        while (!rest.IsEmpty)
        {
            int and = rest.IndexOf('&');
            ReadOnlySpan<char> part = and < 0 ? rest : rest[..and];
            rest = and < 0 ? default : rest[(and + 1)..];
            if (part.IsEmpty) continue;
            int eq = part.IndexOf('=');
            Current = eq < 0 ? new Pair(part, default) : new Pair(part[..eq], part[(eq + 1)..]);
            return true;
        }
        return false;
    }
}` }
  }, cards: {
    "uD19-view": { title: "View or copy of the array?", lesson: "D1.9", concepts: ["spans"], kind: "predict",
      vary: function (r, n) {
        var xs = [1 + r(9), 1 + r(9), 1 + r(9), 1 + r(9), 1 + r(9)], a = r(3), b = a + 2, v = 10 + r(80);
        var how = [["a range of the array", "int[] part = xs[" + a + ".." + b + "];"], ["a span", "Span<int> part = xs.AsSpan(" + a + ".." + b + ");"], ["a slice of a span", "Span<int> all = xs;\nSpan<int> part = all.Slice(" + a + ", 2);"]][n % 3];
        return { prompt: "What does this print?", label: how[0], params: [],
          src: "int[] xs = { " + xs.join(", ") + " };\n" + how[1] + "\npart[1] = " + v + ";\nxs[" + a + "] = 0;\nConsole.WriteLine($\"{string.Join(\" \", xs)} | {part[0]} {part[1]}\");",
          hint: "A range of an array is a new array. A span looks at the old one, so changes show on both sides." };
      } },
    "uD19-text": { title: "Read it without cutting it", lesson: "D1.9", concepts: ["span-text"], kind: "write",
      vary: function (r, n) {
        var sep = pick(r, [",", ";", "/", "|"]), job = [["Total", "the sum"], ["Largest", "the largest"], ["Count", "how many there are above " + (5 + r(10))]][n % 3], lim = parseInt((/\d+/.exec(job[1]) || [0])[0], 10);
        var go = function (xs) { return n % 3 === 0 ? xs.reduce(function (a, b) { return a + b; }, 0) : n % 3 === 1 ? Math.max.apply(Math, xs) : xs.filter(function (x) { return x > lim; }).length; };
        var lists = [[3 + r(9), 20 + r(9), 1 + r(5)], [7 + r(20)], [15 + r(9), 2, 40, 8 + r(9), 1]];
        var starter = "string line = Console.ReadLine() ?? \"\";\nint answer = 0;\nlong used = Bytes(() => { answer = " + job[0] + "(line); });\nConsole.WriteLine($\"{answer} {(used == 0 ? \"nothing\" : \"allocates\")}\");\n" + BYTES + "\n";
        var each = ["result += n;", "result = Math.Max(result, n);", "if (n > " + lim + ") result++;"][n % 3];
        return { prompt: "Write `static int " + job[0] + "(ReadOnlySpan<char> line)`. The line holds positive whole numbers separated by `" + sep + "`; return " + job[1] + ". It must allocate nothing.", label: job[0] + ", separated by " + sep, params: [job[0], sep], starter: starter,
          cases: lists.map(function (xs) { return { stdin: xs.join(sep), out: go(xs) + " nothing" }; }),
          rules: [{ id: "span", test: function (s) { return /\(\s*ReadOnlySpan<\s*char\s*>/.test(s); }, msg: "Take the line as a ReadOnlySpan<char>." }],
          hint: "foreach (Range r in line.Split('" + sep + "')) and int.Parse(line[r]). Or walk with IndexOf and a rest that gets shorter.",
          answer: starter + "\nstatic int " + job[0] + "(ReadOnlySpan<char> line)\n{\n    int result = 0;\n    foreach (Range r in line.Split('" + sep + "'))\n    {\n        int n = int.Parse(line[r]);\n        " + each + "\n    }\n    return result;\n}" };
      } },
    "uD19-buffer": { title: "How much was written?", lesson: "D1.9", concepts: ["stack-buffers"], kind: "predict",
      vary: function (r, n) {
        var a = pick(r, [7, 42, 150, 2027]), b = pick(r, [5, 88, 316, 4096]), size = 4 + r(4);
        return { prompt: "What does this print?", label: "two numbers in " + size + " places", params: [],
          src: "Span<char> room = stackalloc char[" + size + "];\nroom.Fill('.');\nint at = 0;\nforeach (int n in new[] { " + a + ", " + b + " })\n{\n    if (n.TryFormat(room[at..], out int written)) at += written;\n    else Console.WriteLine($\"{n} does not fit\");\n}\nConsole.WriteLine($\"{at} {room[..at]}\");",
          hint: "TryFormat writes only when the whole number fits in the slice it is given. room[at..] is what is left." };
      } },
    "uD19-refstruct": { title: "Follow the reader", lesson: "D1.9", concepts: ["ref-structs"], kind: "predict",
      vary: function (r, n) {
        var words = pick(r, [["red", "green", "blue"], ["one", "two", "three"], ["north", "east", "south"]]), sep = pick(r, ["-", ":", "+"]), copy = n % 2 === 0;
        return { prompt: "What does this print?", label: copy ? "a second reader is a copy" : "one reader, by ref", params: [],
          src: "var a = new Reader(\"" + words.join(sep) + "\");\nConsole.WriteLine(a.Next().ToString());\n" + (copy ? "var b = a;\n" : "ref Reader b = ref a;\n") + "Console.WriteLine(b.Next().ToString());\nConsole.WriteLine(a.Next().ToString());\n\nref struct Reader(ReadOnlySpan<char> text)\n{\n    private ReadOnlySpan<char> rest = text;\n    public ReadOnlySpan<char> Next()\n    {\n        int at = rest.IndexOf('" + sep + "');\n        var part = at < 0 ? rest : rest[..at];\n        rest = at < 0 ? default : rest[(at + 1)..];\n        return part;\n    }\n}",
          hint: "A ref struct is still a struct: assigning it copies its place in the text. A ref local is a second name for the same one." };
      } }
  } });

})();

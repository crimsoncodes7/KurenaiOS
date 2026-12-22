/* Kurenai OS — data/content/code-d1c.js
   Code · deepening module D1, Advanced C# and the runtime · Part C ·
   Types and metadata, D1.10–D1.14 (docs/code-plan.md §3.2), in the app on
   the FULL runtime (where: "sandbox", invariant 105).

   Constraints and variance (D1.10), reflection and attributes (D1.11),
   expression trees (D1.12), source generators (D1.13), and the module's
   project, done in the app as three tasks (D1.14). A source generator runs
   inside the compiler, which the in-app runtime cannot do: a generator and
   what it wrote are {code} blocks from a real build, and a program shows
   the generated half written by hand. Programs that count bytes warm up
   first and print only zero or not zero. Sources are String.raw templates;
   every program agrees with .NET (tools/cs_diff.mjs).                    */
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
  /* The measuring method, the same in every program here that counts bytes.
     The smallest of ten runs, not one run after a warm-up: the runtime in the
     app sometimes adds 24 or 48 bytes of its own to an early run while it
     improves hot code. What the code itself allocates is in every run. */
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

  /* ================================================================
     D1.10 Constraints and variance
     ================================================================ */
  K.add({ concepts: {
    "constraint-choice": { name: "Choosing a constraint", lesson: "D1.10", about: "ask for exactly what the body uses, and nothing more" },
    "static-abstract": { name: "Static members through T", lesson: "D1.10", about: "T.Zero and T.Parse: members of the type, not of a value" },
    "covariance": { name: "Covariance: out", lesson: "D1.10", about: "a source of cats is a source of animals" },
    "contravariance": { name: "Contravariance: in", lesson: "D1.10", about: "what accepts any animal also accepts a cat" }
  } });
  lesson("D1.10", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "9.2 wrote `where T : IComparable<T>` so that `Max` could call `CompareTo`. But a method that **adds up** needs `+`, and a zero to start from. Neither is a method you can call on a value.",
        "A second puzzle: a `Cat` is an `Animal`. Why is a `List<Cat>` refused where a `List<Animal>` is wanted, while an `IEnumerable<Cat>` is accepted where an `IEnumerable<Animal>` is wanted?",
        "Both are about what the compiler may assume of `T`. A **constraint** tells it more about `T`. **Variance** tells it when one generic type can stand in for another."
      ] },
      page("Core idea"),
      run("sum", "one Sum for every kind of number", C`using System.Numerics;

Console.WriteLine(Sum(new[] { 3, 4, 5 }));
Console.WriteLine(Sum(new[] { 1.5m, 2.25m }));
Console.WriteLine(Sum(Array.Empty<double>()));

static T Sum<T>(IEnumerable<T> xs) where T : INumber<T>
{
    T total = T.Zero;
    foreach (T x in xs) total += x;
    return total;
}`),
      { ul: [
        "`INumber<T>` is an interface that every built-in number type implements. It promises `+`, `-`, `*`, `/`, comparisons, and more.",
        "`T.Zero` is a **static** member, read from the type itself. For `int` it is `0`, for `decimal` it is `0m`.",
        "`total += x` compiles because the constraint promises a `+` for two values of type `T`."
      ] },
      run("cats", "a list of cats, used as a sequence of animals", C`var cats = new List<Cat> { new("Miso"), new("Taro") };
IEnumerable<Animal> animals = cats;
CallAll(cats);
Console.WriteLine(ReferenceEquals(cats, animals));

static void CallAll(IEnumerable<Animal> animals)
{
    foreach (Animal a in animals) Console.WriteLine($"Come here, {a.Name}!");
}

record Animal(string Name);
record Cat(string Name) : Animal(Name);`),
      { ul: [
        "An `IEnumerable<Animal>` only hands animals **out**. Every cat in the list is an animal, so nothing can go wrong.",
        "Nothing was copied or converted: it is the same list, seen through another type.",
        "A `List<Animal>` also takes animals **in**. If the list of cats passed for one, somebody could add a dog. So that is refused."
      ] },
      page("Rules"),
      { h: "The constraints 9.2 left out" },
      { table: { head: ["Constraint", "T must…"], rows: [
        ["`where T : INumber<T>`", "be a number type (from `System.Numerics`)"],
        ["`where T : IParsable<T>`", "have `T.Parse` and `T.TryParse`"],
        ["`where T : struct, Enum`", "be an enum"],
        ["`where T : Delegate`", "be a delegate type"],
        ["`where T : unmanaged`", "be a value type with no reference anywhere inside it"],
        ["`where T : TOther`", "be the other type parameter, or derive from it"],
        ["`where T : class?`", "be a reference type that may be null"],
        ["`allows ref struct`", "the opposite of a constraint: T may **also** be a ref struct (D1.9)"]
      ] } },
      { ul: [
        "The order is fixed: `class`, `struct`, `notnull` or `unmanaged` first, then a base class, then interfaces, then `new()`. Only `allows ref struct` may follow `new()`.",
        "Each type parameter has its own `where`.",
        "A type argument that breaks a constraint is an error. Where only `null` is at stake, as with `notnull`, it is a warning (CS8714)."
      ] },
      { h: "Variance" },
      { table: { head: ["Written", "Called", "T may appear", "So this is allowed"], rows: [
        ["`ISource<out T>`", "**covariant**", "only as a result", "`ISource<Cat>` as `ISource<Animal>`"],
        ["`ISink<in T>`", "**contravariant**", "only as a parameter", "`ISink<Animal>` as `ISink<Cat>`"],
        ["`IBox<T>`", "**invariant**", "anywhere", "neither"]
      ] } },
      run("sink", "a log of animals is good enough for cats", C`var log = new Log<Animal>();
ISink<Cat> cats = log;
cats.Put(new Cat("Miso"));
log.Put(new Dog("Rex"));
Console.WriteLine(log.Count);

interface ISink<in T> { void Put(T item); }

class Log<T> : ISink<T>
{
    public int Count { get; private set; }
    public void Put(T item) => Count++;
}

record Animal(string Name);
record Cat(string Name) : Animal(Name);
record Dog(string Name) : Animal(Name);`),
      { ul: [
        "Contravariance runs the other way: from **more general to more particular**. Whatever accepts any animal will accept a cat.",
        "Only **interfaces** and **delegates** can have `in` or `out`. Classes and structs are always invariant (CS1960).",
        "It works for **reference types** only. A `List<int>` is not an `IEnumerable<object>`: an `int` would first have to be boxed (8.8), and that is a new object for every item."
      ] },
      page("Variations"),
      { h: "Read any type from text" },
      run("parse", "T.TryParse, for whatever T is", C`Console.WriteLine(string.Join(" ", ReadAll<int>("3 x 5")));
Console.WriteLine(string.Join(" ", ReadAll<DateOnly>("2026-12-22 2027-02-30").Select(d => d.DayOfWeek)));
Console.WriteLine(ReadAll<double>("0.5 2").Sum());

static List<T> ReadAll<T>(string line) where T : IParsable<T>
{
    var found = new List<T>();
    foreach (string part in line.Split(' '))
        if (T.TryParse(part, null, out T? value)) found.Add(value);
    return found;
}`),
      { ul: [ "`null` is the format provider: null means the current culture. For a data file pass `CultureInfo.InvariantCulture` (5.6)." ] },
      { h: "A static promise of your own" },
      run("own", "static abstract: every unit must say its name and its size", C`var run = new Length<Km>(3);
Console.WriteLine(run);
Console.WriteLine(run.To<Mile>());

interface IUnit
{
    static abstract string Symbol { get; }
    static abstract decimal Metres { get; }
}

class Km : IUnit
{
    public static string Symbol => "km";
    public static decimal Metres => 1000m;
}

class Mile : IUnit
{
    public static string Symbol => "mi";
    public static decimal Metres => 1609.344m;
}

readonly record struct Length<TUnit>(decimal Value) where TUnit : IUnit
{
    public Length<TOther> To<TOther>() where TOther : IUnit =>
        new(Value * TUnit.Metres / TOther.Metres);
    public override string ToString() => $"{Value:F2} {TUnit.Symbol}";
}`),
      { ul: [
        "`static abstract` in an interface means: every type that implements me has this **static** member.",
        "No `Km` object is ever made. The type is only a label, and `Length<Km>` and `Length<Mile>` cannot be mixed up: `run + run.To<Mile>()` would not compile even if `Length` had a `+`.",
        "When a member must return the type itself, the interface names it: `interface IRead<TSelf> where TSelf : IRead<TSelf> { static abstract TSelf Read(string s); }`. That is how `INumber<T>` and `IParsable<T>` are written."
      ] },
      { h: "One comparer for the whole family" },
      run("comparer", "IComparer<in T>: a comparer of animals sorts cats", C`IComparer<Animal> byName = Comparer<Animal>.Create((a, b) => string.CompareOrdinal(a.Name, b.Name));
var cats = new List<Cat> { new("Taro"), new("Miso") };
cats.Sort(byName);
Console.WriteLine(string.Join(" ", cats.Select(c => c.Name)));

Action<Animal> greet = a => Console.WriteLine($"hello {a.Name}");
cats.ForEach(greet);

record Animal(string Name);
record Cat(string Name) : Animal(Name);`),
      { ul: [ "`cats.Sort` wants an `IComparer<Cat>`, and `ForEach` wants an `Action<Cat>`. Both get the more general one." ] },
      { h: "One class, two views" },
      run("views", "split the interface, and each half can vary", C`var kennel = new Shelf<Dog>();
kennel.Put(new Dog("Rex"));
Console.WriteLine(Describe(kennel));

var home = new Shelf<Animal>();
Move(kennel, home);
Console.WriteLine($"{kennel.Count} left, {home.Count} moved");

static string Describe(ISource<Animal> from) => $"{from.Count} animal(s)";

static void Move(ISource<Dog> from, ISink<Dog> to)
{
    while (from.Count > 0) to.Put(from.Take());
}

interface ISource<out T> { int Count { get; } T Take(); }
interface ISink<in T> { void Put(T item); }

class Shelf<T> : ISource<T>, ISink<T>
{
    private readonly Stack<T> items = new();
    public int Count => items.Count;
    public T Take() => items.Pop();
    public void Put(T item) => items.Push(item);
}

record Animal(string Name);
record Dog(string Name) : Animal(Name);`),
      { ul: [
        "`Shelf<T>` itself is invariant, since it both gives and takes.",
        "Each method asks only for the half it uses. `Move` puts dogs on a shelf for **any** animal, because `ISink<Animal>` counts as an `ISink<Dog>`."
      ] },
      { h: "Every value of an enum" },
      run("enum", "struct, Enum opens the generic Enum methods", C`Console.WriteLine(Next(Light.Red));
Console.WriteLine(Next(Light.Green));

static T Next<T>(T value) where T : struct, Enum
{
    T[] all = Enum.GetValues<T>();
    return all[(Array.IndexOf(all, value) + 1) % all.Length];
}

enum Light { Red, Amber, Green }`),
      { h: "A narrower result when you override" },
      run("override", "an override may return a more particular class", C`CatShelter cats = new();
Console.WriteLine(cats.Adopt().Purr());
Shelter any = cats;
Console.WriteLine(any.Adopt().GetType().Name);

class Animal;
class Cat : Animal { public string Purr() => "prrr"; }
class Shelter { public virtual Animal Adopt() => new(); }
class CatShelter : Shelter { public override Cat Adopt() => new(); }`),
      { ul: [ "This is a **covariant return type**. It is the same idea, results may be narrower, applied to a class. It works only when both are reference types." ] },
      page("Under the hood"),
      { h: "What the library chose" },
      run("library", "ask each type for its in and out", C`using System.Reflection;

foreach (Type t in new[] { typeof(IEnumerable<>), typeof(IReadOnlyList<>), typeof(IList<>), typeof(IReadOnlyDictionary<,>), typeof(IComparer<>), typeof(Action<>), typeof(Func<,>) })
    Console.WriteLine($"{t.Name[..t.Name.IndexOf('\u0060')]}<{string.Join(", ", t.GetGenericArguments().Select(Show))}>");

static string Show(Type p) => (p.GenericParameterAttributes & GenericParameterAttributes.VarianceMask) switch
{
    GenericParameterAttributes.Covariant => $"out {p.Name}",
    GenericParameterAttributes.Contravariant => $"in {p.Name}",
    _ => p.Name
};`),
      { ul: [
        "`Func<in T, out TResult>` has one of each. So a `Func<Animal, Cat>` can be used as a `Func<Cat, Animal>`: it accepts more than it must, and returns something better than it must.",
        "The `in` or `out` is written into the compiled type, and the runtime knows it too: `is` and casts follow the same rules. D1.11 is about asking types such questions."
      ] },
      { h: "A constraint also saves the box" },
      run("nobox", "the same struct, through an interface and through T", C`var die = new Die(6);
int sum = 0;
Console.WriteLine($"interface: {(Bytes(() => { sum += Plain(die); }) == 0 ? "nothing" : "allocates")}");
Console.WriteLine($"constraint: {(Bytes(() => { sum += Generic(die); }) == 0 ? "nothing" : "allocates")}");

static int Plain(ISided x) => x.Sides;
static int Generic<T>(T x) where T : ISided => x.Sides;
${BYTES}

interface ISided { int Sides { get; } }
readonly struct Die(int sides) : ISided { public int Sides => sides; }`),
      { ul: [
        "`Plain` takes an interface, so the struct is boxed on the way in. `Generic` receives the struct itself.",
        "To do that, .NET today compiles a generic method **once for each value type** it is used with, and **once for all reference types** together. The version for `Die` works on a `Die` directly."
      ] },
      page("Pitfalls"),
      { h: "A list of cats is not a list of animals — CS0029" },
      run("pit-list", "List<T> takes items in, so it cannot be covariant", C`List<Animal> animals = new List<Cat>();
animals.Add(new Dog());

class Animal;
class Cat : Animal;
class Dog : Animal;`),
      "If line 1 compiled, line 2 would put a dog among the cats. Ask for an `IEnumerable<Animal>` or an `IReadOnlyList<Animal>`, or make a new list: `cats.ToList<Animal>()`.",
      { h: "Arrays allow it, and pay at run time — ArrayTypeMismatchException" },
      run("pit-array", "an old rule, kept for compatibility", C`Animal[] animals = new Cat[2];
animals[0] = new Cat();
Console.WriteLine("a cat is fine");
animals[1] = new Dog();

class Animal;
class Cat : Animal;
class Dog : Animal;`),
      "Array covariance is older than generics. It compiles, and each write is checked while the program runs. Do not build on it.",
      { h: "out in the wrong place — CS1961" },
      run("pit-out", "T is promised to come out only, but Put takes it in", C`Console.WriteLine("never built");

interface IBox<out T>
{
    T Get();
    void Put(T item);
}`),
      "The message calls the needed direction *contravariantly valid*. Drop the `out`, or split the interface into a source and a sink.",
      { h: "Numbers are not objects here — CS0266" },
      run("pit-int", "variance never boxes", C`IEnumerable<object> things = new List<int> { 1, 2 };
Console.WriteLine(things.Count());`),
      "The message suggests a cast. Do not follow it: a cast here compiles and then throws an InvalidCastException. Use `numbers.Cast<object>()`, which boxes one item at a time.",
      { h: "== on a T that is a class" },
      run("pit-equal", "where T : class allows ==, but it compares references", C`string typed = new string('a', 3);
Console.WriteLine(Same("aaa", typed));
Console.WriteLine(EqualityComparer<string>.Default.Equals("aaa", typed));

static bool Same<T>(T a, T b) where T : class => a == b;`),
      "Inside `Same` the compiler knows only that `T` is a class, so it does not find the `==` of `string`. For equality in generic code use `EqualityComparer<T>.Default.Equals(a, b)`. It needs no constraint.",
      { h: "Adding delegates of different types — ArgumentException" },
      run("pit-delegate", "an Action<object> passes for an Action<string>, until you combine them", C`Action<object> log = o => Console.WriteLine($"log {o}");
Action<string> both = log;
both("alone it works");
both += s => Console.WriteLine($"{s.Length} letters");`),
      "`both` still holds an `Action<object>`, and only delegates of exactly one type can be combined. Wrap it: `Action<string> both = s => log(s);`.",
      page("Choosing"),
      { table: { head: ["Your method…", "Take"], rows: [
        ["only reads a sequence of animals", "`IEnumerable<Animal>`. No type parameter is needed"],
        ["must return the caller's own type", "`T Biggest<T>(…) where T : Shape` (9.2)"],
        ["compares two values", "`IComparable<T>`; for equality only, no constraint"],
        ["does sums", "`INumber<T>`"],
        ["makes a new T", "`new()`, or better a `Func<T>` parameter, which also allows constructor arguments"],
        ["keeps items for later and changes them", "an invariant `T`: a `List<T>`"]
      ] } },
      { ul: [
        "`in` and `out` belong in interfaces that you publish for others. Add one when `T` really only goes one way.",
        "Taking the `out` away later breaks callers. Adding it later is nearly always safe."
      ] },
      page("Connections"),
      { ul: [
        "**Back:** 9.1 and 9.2 generics; 9.3 delegates; 8.4 interfaces; 8.8 boxing; D1.3 a generic extension block.",
        "**Next:** D1.11 reads generic types while the program runs; D1.14 `Where<T>` and `GroupBy<TKey, T>` of your own.",
        "**AQA:** 4.1.2.3 inheritance and polymorphism: a `Cat` may stand in for an `Animal`. Variance asks when a **container** of cats may."
      ] },
      page("Good practice"),
      { ul: [
        "Constrain `T` by what the body **uses**. Every extra constraint shuts out callers for no gain.",
        "If `T` appears once in the signature and never in the result, you may not need it: take the interface instead. (A struct you must not box is a reason to keep it.)",
        "Accept the widest type that works, `IEnumerable<T>` or `IReadOnlyList<T>`. That is what lets variance help your callers.",
        "Remember the direction by the word: **out** comes out as a result, **in** goes in as a parameter."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Statistics for any number*, *A depot that gives and takes* and *Speeds in any unit*." ] },
      page("Quick reference"),
      run("qr", "a number, a source, a sink", C`using System.Numerics;

Console.WriteLine(Twice(21) + " " + Twice(0.5m));
Func<string> text = () => "any object";
Func<object> source = text;
Action<object> print = Console.WriteLine;
Action<string> sink = print;
sink((string)source());

static T Twice<T>(T x) where T : INumber<T> => x + x;`),
      { ul: [
        "`where T : INumber<T>` · `IParsable<T>` · `struct, Enum` · `unmanaged` · `class?` · `new()` last.",
        "`static abstract` in an interface; use it as `T.Name`.",
        "`out T`: results only, `Cat` → `Animal`. `in T`: parameters only, `Animal` → `Cat`.",
        "Interfaces and delegates only. Reference types only."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0029", "`List<Cat>` given for `List<Animal>`", "Pitfalls"],
        ["CS1961", "`T` used in the direction that `in` or `out` forbids", "Pitfalls"],
        ["CS0266", "variance tried with a value type", "Pitfalls"],
        ["CS1960", "`in` or `out` on a class", "Rules"],
        ["ArrayTypeMismatchException", "a wrong item written to a covariant array", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`object cats = new List<Cat>();
object ages = new List<int>();
Console.WriteLine($"{cats is IEnumerable<Animal>} {cats is IList<Animal>} {ages is IEnumerable<object>}");

class Animal;
class Cat : Animal;`, why: "IEnumerable is covariant, IList is not, and variance never applies to a value type such as int.", concepts: ["covariance"] },
        { id: "p2", src: C`object show = new Action<Animal>(a => Console.WriteLine(a.GetType().Name));
Console.WriteLine(show is Action<object>);
if (show is Action<Cat> forCats) forCats(new Cat());

class Animal;
class Cat : Animal;`, why: "What accepts any Animal accepts a Cat, but not any object at all. The action prints the real type.", concepts: ["contravariance"] },
        { id: "p3", src: C`using System.Numerics;

Console.WriteLine($"{Half(7)} {Half(7m)} {Half(7.0)}");

static T Half<T>(T x) where T : INumber<T> => x / (T.One + T.One);`, why: "The division is T's own. For int it drops the remainder; for decimal and double it does not.", concepts: ["static-abstract"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that a box of cats can be used as a box of animals.", src: C`IReader<Animal> r = new Box<Cat>(new Cat());
Console.WriteLine(r.Get().GetType().Name);

interface IReader<@@ T> { T Get(); }
class Box<T>(T item) : IReader<T> { public T Get() => item; }
class Animal;
class Cat : Animal;`, out: "Cat", answer: "out", concepts: ["covariance"] },
        { id: "f2", q: "Fill the gap with the constraint that lets the method list an enum's names.", src: C`Console.WriteLine(Names<Size>());

static string Names<T>() where T : @@ => string.Join("/", Enum.GetNames<T>());

enum Size { S, M, L }`, out: "S/M/L", answer: "struct, Enum", concepts: ["constraint-choice"] }
      ],
      bug: [
        { id: "b1", q: "It should count how often the word occurs: 2.", src: C`var words = new List<string> { "tea", new string("tea"), "milk" };
Console.WriteLine(Count(words, "te" + "a"));

static int Count<T>(List<T> xs, T wanted) where T : class
{
    int n = 0;
    foreach (T x in xs) if (x == wanted) n++;
    return n;
}`, out: "2", fixedText: "prints 2", why: "On a T that is only known to be a class, == compares references, and the second tea is another object. Use EqualityComparer<T>.Default.Equals(x, wanted), and drop the constraint.", concepts: ["constraint-choice"] },
        { id: "b2", q: "The sorter should sort dogs by age with the comparer for all animals. It does not compile.", src: C`IOrder<Dog> order = new ByAge();
Console.WriteLine(order.First(new Dog(9), new Dog(4)) ? "first" : "second");

interface IOrder<T> { bool First(T a, T b); }
class ByAge : IOrder<Animal> { public bool First(Animal a, Animal b) => a.Age < b.Age; }
record Animal(int Age);
record Dog(int Age) : Animal(Age);`, out: "second", fixedText: "prints second", why: "IOrder only takes T in, so it can say so: interface IOrder<in T>. Then an IOrder<Animal> passes for an IOrder<Dog>.", concepts: ["contravariance"] }
      ]
    },
    flashcards: [
      ["What does `where T : INumber<T>` allow in the body?", "Arithmetic and comparisons on T, and static members such as `T.Zero` and `T.One`."],
      ["What does `static abstract` in an interface demand?", "That every type implementing it has that static member. Generic code reads it as `T.Name`."],
      ["What does `out T` promise about an interface?", "T only comes out, as a result. So an `ISource<Cat>` can be used as an `ISource<Animal>`."],
      ["What does `in T` promise about an interface?", "T only goes in, as a parameter. So an `ISink<Animal>` can be used as an `ISink<Cat>`."],
      ["Why is `List<Cat>` not a `List<Animal>`?", "A `List<Animal>` accepts any animal, so a dog could be added to the cats."],
      ["Which kinds of type can have `in` and `out`?", "Interfaces and delegates only."],
      ["Why is `List<int>` not an `IEnumerable<object>`?", "Variance works for reference types only. An int would have to be boxed."],
      ["How do you compare two values of an unconstrained T for equality?", "`EqualityComparer<T>.Default.Equals(a, b)`"],
      ["Which constraint makes T an enum?", "`where T : struct, Enum`"],
      ["What is wrong with array covariance?", "It compiles, and a write of the wrong type throws ArrayTypeMismatchException at run time."]
    ],
    quiz: [
      { q: "`interface IFeed<T> { T Next(); void Skip(int n); }`. Which change lets an `IFeed<Cat>` be used as an `IFeed<Animal>`?", opts: ["`IFeed<in T>`", "`IFeed<out T>`", "`where T : class`", "`where T : Animal`"], ans: 1, why: "T appears only as a result, so it can be marked out. The int parameter has nothing to do with T." },
      { q: "A method needs a `Func<Cat, Animal>`. Which of these can it be given?", opts: ["a `Func<Animal, Cat>`", "a `Func<Cat, object>`", "a `Func<object, object>`", "a `Func<Kitten, Cat>`"], ans: 0, why: "It accepts every animal, so cats too, and returns a cat, which is an animal. The others return too little or accept too little." },
      { q: "`static T Mean<T>(List<T> xs) where T : INumber<T>` divides by the count. How does it turn `xs.Count` into a T?", opts: ["`(T)(decimal)xs.Count`", "`xs.Count as T`", "`new T(xs.Count)`", "`T.CreateChecked(xs.Count)`"], ans: 3, why: "INumber has static conversion methods. A cast from int or decimal to an unknown T does not compile." },
      { q: "`IEnumerable<object> xs = new List<int>();` is refused. What should you write?", opts: ["`(IEnumerable<object>)list`", "`list.AsEnumerable()`", "`list.Cast<object>()`", "`list.ToList<int>()`"], ans: 2, why: "Cast boxes the items one at a time. The plain cast compiles, and then throws when it runs." },
      { q: "`static void Print<T>(T x) where T : IShape` and `static void Print(IShape x)` do the same. When is the first worth having?", opts: ["when T is a class", "for structs, to avoid the box", "when the method is static", "always, since it is generic"], ans: 1, why: "With the interface parameter a struct is boxed. With a class there is nothing to gain, so take the simpler one." }
    ]
  });
  K.add({ tasks: {
    "D1.10-stats": { lesson: "D1.10", title: "Statistics for any number", tier: "core", minutes: 20, concepts: ["static-abstract", "constraint-choice"],
      statement: ["Each line starts with a type, `int`, `long` or `decimal`, and then has one or more numbers of it. Stop at an empty line.", "Write **one** generic method `static string Report<T>(string[] parts)` that reads the numbers with `T.Parse` and returns `sum S, mean M, spread R`. The spread is the largest minus the smallest. The mean is worked out in `T`, so it is a whole number for `int` and `long`.", "The starter chooses the type. Print each report. No `double`, and no second copy of the sums."],
      starter: C`using System.Globalization;
using System.Numerics;

string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] parts = line.Split(' ');
    Console.WriteLine(parts[0] switch
    {
        "int" => Report<int>(parts[1..]),
        "long" => Report<long>(parts[1..]),
        _ => Report<decimal>(parts[1..])
    });
}

static string Report<T>(string[] parts)
{
    return "";
}
`,
      examples: [{ stdin: "int 3 4 9\ndecimal 1.5 2.5", out: "sum 16, mean 5, spread 6\nsum 4.0, mean 2.0, spread 1.0" }],
      hidden: [{ stdin: "int -5", out: "sum -5, mean -5, spread 0" }, { stdin: "long 3000000000 3000000000 1", out: "sum 6000000001, mean 2000000000, spread 2999999999" }, { stdin: "decimal -1 -2.5\nint 0 0 7", out: "sum -3.5, mean -1.75, spread 1.5\nsum 7, mean 2, spread 7" }],
      rules: [uses(/Report<\s*T\s*>\s*\([^)]*\)\s*where\s+T\s*:[^{=]*INumber<\s*T\s*>/, "Constrain T with INumber<T>."), uses(/\bT\s*\.\s*(Try)?Parse\s*\(/, "Read the numbers with T.Parse.", "parse"), noUse(/\bdouble\b|\bdynamic\b|(int|long|decimal)\s*\.\s*Parse/, "Work in T: no double, no dynamic, no int.Parse.")],
      hints: ["static string Report<T>(string[] parts) where T : INumber<T>. It brings T.Parse, T.Zero and the operators.", "T x = T.Parse(part, CultureInfo.InvariantCulture); keep a sum, a smallest and a largest. T.Min(a, b) and T.Max(a, b) exist.", "The count is an int. Turn it into a T with T.CreateChecked(parts.Length)."],
      answer: C`using System.Globalization;
using System.Numerics;

string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] parts = line.Split(' ');
    Console.WriteLine(parts[0] switch
    {
        "int" => Report<int>(parts[1..]),
        "long" => Report<long>(parts[1..]),
        _ => Report<decimal>(parts[1..])
    });
}

static string Report<T>(string[] parts) where T : INumber<T>
{
    T first = T.Parse(parts[0], CultureInfo.InvariantCulture);
    T sum = T.Zero, smallest = first, largest = first;
    foreach (string part in parts)
    {
        T x = T.Parse(part, CultureInfo.InvariantCulture);
        sum += x;
        smallest = T.Min(smallest, x);
        largest = T.Max(largest, x);
    }
    return $"sum {sum}, mean {sum / T.CreateChecked(parts.Length)}, spread {largest - smallest}";
}` },
    "D1.10-depot": { lesson: "D1.10", title: "A depot that gives and takes", tier: "core", minutes: 20, concepts: ["covariance", "contravariance"],
      statement: ["A depot of vans should pass for a **source** of vehicles, and a depot of vehicles for a **sink** for vans. The starter's main program relies on both, so it does not compile yet.", "Write `ISource<T>` (`int Count`, and `T Take()`, the item that has waited longest), `ISink<T>` (`void Put(T item)`) and the class `Depot<T>`, which implements both. Give each interface the right `in` or `out`. Do not change the main program or the vehicles."],
      starter: C`var vans = new Depot<Van>();
var bikes = new Depot<Bike>();
var road = new Depot<Vehicle>();
ISink<Van> roadForVans = road;

string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    if (p[0] == "van") vans.Put(new Van(p[1], int.Parse(p[2])));
    else if (p[0] == "bike") bikes.Put(new Bike(p[1]));
    else if (p[0] == "send") { if (vans.Count > 0) roadForVans.Put(vans.Take()); }
    else if (p[0] == "next") Next(p[1] == "vans" ? vans : p[1] == "bikes" ? bikes : road);
}
Console.WriteLine($"vans {vans.Count}, bikes {bikes.Count}, road {road.Count}");

static void Next(ISource<Vehicle> from) =>
    Console.WriteLine(from.Count == 0 ? "empty" : from.Take().Label);

abstract record Vehicle(string Name) { public abstract string Label { get; } }
record Van(string Name, int Kg) : Vehicle(Name) { public override string Label => $"van {Name}, {Kg} kg"; }
record Bike(string Name) : Vehicle(Name) { public override string Label => $"bike {Name}"; }
`,
      examples: [{ stdin: "van V1 900\nvan V2 750\nbike B1\nsend\nnext vans\nnext road\nnext bikes", out: "van V2, 750 kg\nvan V1, 900 kg\nbike B1\nvans 0, bikes 0, road 0" }],
      hidden: [{ stdin: "send\nnext road\nnext bikes", out: "empty\nempty\nvans 0, bikes 0, road 0" }, { stdin: "van a 1\nvan b 2\nvan c 3\nsend\nsend\nnext road\nbike x\nbike y\nnext bikes", out: "van a, 1 kg\nbike x\nvans 1, bikes 1, road 1" }],
      rules: [uses(/interface\s+ISource\s*<\s*out\s+\w+\s*>/, "A source only gives items out: mark its type parameter."), uses(/interface\s+ISink\s*<\s*in\s+\w+\s*>/, "A sink only takes items in: mark its type parameter.", "in"), uses(/class\s+Depot\s*<\s*(\w+)\s*>[^{]*ISource<\s*\1\s*>\s*,\s*ISink<\s*\1\s*>|class\s+Depot\s*<\s*(\w+)\s*>[^{]*ISink<\s*\2\s*>\s*,\s*ISource<\s*\2\s*>/, "Depot<T> implements both interfaces.", "both"), noUse(/\bobject\b|\bdynamic\b|\bCast\s*</, "No casts: let variance do it.")],
      hints: ["interface ISource<out T> { int Count { get; } T Take(); }", "interface ISink<in T> { void Put(T item); }", "class Depot<T> : ISource<T>, ISink<T> keeps a Queue<T>: Put is Enqueue and Take is Dequeue."],
      answer: C`var vans = new Depot<Van>();
var bikes = new Depot<Bike>();
var road = new Depot<Vehicle>();
ISink<Van> roadForVans = road;

string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    if (p[0] == "van") vans.Put(new Van(p[1], int.Parse(p[2])));
    else if (p[0] == "bike") bikes.Put(new Bike(p[1]));
    else if (p[0] == "send") { if (vans.Count > 0) roadForVans.Put(vans.Take()); }
    else if (p[0] == "next") Next(p[1] == "vans" ? vans : p[1] == "bikes" ? bikes : road);
}
Console.WriteLine($"vans {vans.Count}, bikes {bikes.Count}, road {road.Count}");

static void Next(ISource<Vehicle> from) =>
    Console.WriteLine(from.Count == 0 ? "empty" : from.Take().Label);

interface ISource<out T> { int Count { get; } T Take(); }
interface ISink<in T> { void Put(T item); }

class Depot<T> : ISource<T>, ISink<T>
{
    private readonly Queue<T> items = new();
    public int Count => items.Count;
    public T Take() => items.Dequeue();
    public void Put(T item) => items.Enqueue(item);
}

abstract record Vehicle(string Name) { public abstract string Label { get; } }
record Van(string Name, int Kg) : Vehicle(Name) { public override string Label => $"van {Name}, {Kg} kg"; }
record Bike(string Name) : Vehicle(Name) { public override string Label => $"bike {Name}"; }` },
    "D1.10-speed": { lesson: "D1.10", title: "Speeds in any unit", tier: "stretch", minutes: 30, concepts: ["static-abstract", "constraint-choice"],
      statement: ["Make speeds that cannot be mixed up. Write an interface `ISpeedUnit` with two `static abstract` properties: `string Symbol` and `decimal MetresPerSecond` (one of the unit, in metres per second). Three classes implement it: `Kmh` (`km/h`, 1000 ÷ 3600), `Mph` (`mph`, 0.44704) and `Knot` (`kn`, 1852 ÷ 3600).", "Then write `readonly record struct Speed<TUnit>(decimal Value)` with a method `To<TOther>()` and a `+` for two speeds in the **same** unit.", "Each line is `A + B FROM in TO`, such as `30 + 20 mph in km/h`: add the two in FROM, then convert. Print `50.00 mph = 80.47 km/h`, with two decimals. Stop at an empty line."],
      starter: C`string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    decimal a = decimal.Parse(p[0]), b = decimal.Parse(p[2]);
}
`,
      examples: [{ stdin: "30 + 20 mph in km/h\n10 + 0 kn in mph", out: "50.00 mph = 80.47 km/h\n10.00 kn = 11.51 mph" }],
      hidden: [{ stdin: "36 + 0 km/h in kn\n0 + 0 kn in km/h", out: "36.00 km/h = 19.44 kn\n0.00 kn = 0.00 km/h" }, { stdin: "1.5 + 1.25 mph in mph\n100 + 10 km/h in mph\n7 + 7 kn in km/h", out: "2.75 mph = 2.75 mph\n110.00 km/h = 68.35 mph\n14.00 kn = 25.93 km/h" }],
      rules: [uses(/static\s+abstract\s+string\s+Symbol/, "Declare Symbol as static abstract in the interface."), uses(/struct\s+Speed\s*<\s*(\w+)\s*>\s*\([^)]*\)\s*where\s+\1\s*:/, "Constrain the type parameter of Speed.", "constraint"), uses(/operator\s*\+/, "Give Speed its own + operator.", "plus"), uses(/\bTo\s*<\s*(\w+)\s*>\s*\(\s*\)\s*where\s+\1\s*:/, "Write To<TOther>() with a constraint on TOther.", "to")],
      hints: ["interface ISpeedUnit { static abstract string Symbol { get; } static abstract decimal MetresPerSecond { get; } } and class Mph : ISpeedUnit { public static string Symbol => \"mph\"; … }", "To<TOther>() => new(Value * TUnit.MetresPerSecond / TOther.MetresPerSecond); and ToString() => $\"{Value:F2} {TUnit.Symbol}\";", "The text has to choose a type, twice. One generic method per step does it: static string From<T>(…) where T : ISpeedUnit does the sum, and then a switch on the target calls sum.To<Kmh>(), sum.To<Mph>() or sum.To<Knot>()."],
      answer: C`string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    decimal a = decimal.Parse(p[0]), b = decimal.Parse(p[2]);
    Console.WriteLine(p[3] switch
    {
        "km/h" => Work<Kmh>(a, b, p[5]),
        "mph" => Work<Mph>(a, b, p[5]),
        _ => Work<Knot>(a, b, p[5])
    });
}

static string Work<TFrom>(decimal a, decimal b, string to) where TFrom : ISpeedUnit
{
    var sum = new Speed<TFrom>(a) + new Speed<TFrom>(b);
    string answer = to switch
    {
        "km/h" => sum.To<Kmh>().ToString(),
        "mph" => sum.To<Mph>().ToString(),
        _ => sum.To<Knot>().ToString()
    };
    return $"{sum} = {answer}";
}

interface ISpeedUnit
{
    static abstract string Symbol { get; }
    static abstract decimal MetresPerSecond { get; }
}

class Kmh : ISpeedUnit
{
    public static string Symbol => "km/h";
    public static decimal MetresPerSecond => 1000m / 3600m;
}

class Mph : ISpeedUnit
{
    public static string Symbol => "mph";
    public static decimal MetresPerSecond => 0.44704m;
}

class Knot : ISpeedUnit
{
    public static string Symbol => "kn";
    public static decimal MetresPerSecond => 1852m / 3600m;
}

readonly record struct Speed<TUnit>(decimal Value) where TUnit : ISpeedUnit
{
    public Speed<TOther> To<TOther>() where TOther : ISpeedUnit =>
        new(Value * TUnit.MetresPerSecond / TOther.MetresPerSecond);
    public static Speed<TUnit> operator +(Speed<TUnit> a, Speed<TUnit> b) => new(a.Value + b.Value);
    public override string ToString() => $"{Value:F2} {TUnit.Symbol}";
}` }
  }, cards: {
    "uD110-number": { title: "Arithmetic on T", lesson: "D1.10", concepts: ["static-abstract"], kind: "write",
      vary: function (r, n) {
        var j = [
          ["Product", "the product of the numbers (1 for none)", "T.One", "result *= x;", function (xs) { return xs.reduce(function (a, b) { return a * b; }, 1); }],
          ["Squares", "the sum of the squares of the numbers", "T.Zero", "result += x * x;", function (xs) { return xs.reduce(function (a, b) { return a + b * b; }, 0); }],
          ["Positives", "the sum of the numbers above zero", "T.Zero", "if (x > T.Zero) result += x;", function (xs) { return xs.reduce(function (a, b) { return b > 0 ? a + b : a; }, 0); }]
        ][n % 3];
        var lists = [[2 + r(5), 1 + r(4), -(1 + r(3))], [3 + r(6)], [1 + r(9), 2 + r(3), 2]];
        var starter = "using System.Numerics;\n\nstring[] parts = (Console.ReadLine() ?? \"\").Split(' ');\nConsole.WriteLine(" + j[0] + "(parts.Select(int.Parse)));\nConsole.WriteLine(" + j[0] + "(parts.Select(long.Parse)));\n";
        return { prompt: "Write ONE generic method `static T " + j[0] + "<T>(IEnumerable<T> xs)` that returns " + j[1] + ". The starter calls it for `int` and for `long`.", label: j[0], params: [j[0]], starter: starter,
          cases: lists.map(function (xs) { return { stdin: xs.join(" "), out: j[4](xs) + "\n" + j[4](xs) }; }),
          rules: [{ id: "number", test: function (s) { return /where\s+T\s*:[^{=]*INumber<\s*T\s*>/.test(s); }, msg: "Constrain T with INumber<T>." }],
          hint: "The constraint is INumber<T>. Start from " + j[2] + ", and use the operators on T.",
          answer: starter + "\nstatic T " + j[0] + "<T>(IEnumerable<T> xs) where T : INumber<T>\n{\n    T result = " + j[2] + ";\n    foreach (T x in xs) " + j[3] + "\n    return result;\n}" };
      } },
    "uD110-enum": { title: "Constrain T to an enum", lesson: "D1.10", concepts: ["constraint-choice"], kind: "write",
      vary: function (r, n) {
        var e = [["Light", ["Red", "Amber", "Green"]], ["Season", ["Spring", "Summer", "Autumn", "Winter"]], ["Size", ["S", "M", "L", "XL"]]][n % 3], back = r(2) === 1, name = back ? "Previous" : "Next", vs = e[1], k = vs.length;
        var starter = "string word = Console.ReadLine() ?? \"\";\nConsole.WriteLine(" + name + "(Enum.Parse<" + e[0] + ">(word)));\n";
        var decl = "\n\nenum " + e[0] + " { " + vs.join(", ") + " }\n";
        return { prompt: "Write `static T " + name + "<T>(T value)` for **any** enum. It returns the value " + (back ? "before" : "after") + " `value`; the " + (back ? "one before the first is the last" : "one after the last is the first") + ".", label: name + " " + e[0], params: [name, e[0]], starter: starter + decl.slice(1),
          cases: [0, k - 1, 1].map(function (i) { return { stdin: vs[i], out: vs[(i + (back ? k - 1 : 1)) % k] }; }),
          rules: [{ id: "enum", test: function (s) { return /where\s+T\s*:\s*struct\s*,\s*(System\s*\.\s*)?Enum\b/.test(s); }, msg: "Say that T is an enum: where T : struct, Enum." }],
          hint: "T[] all = Enum.GetValues<T>(); needs both struct and Enum in the constraint. Then Array.IndexOf and %.",
          answer: starter + "\nstatic T " + name + "<T>(T value) where T : struct, Enum\n{\n    T[] all = Enum.GetValues<T>();\n    return all[(Array.IndexOf(all, value) + " + (back ? "all.Length - 1" : "1") + ") % all.Length];\n}" + decl };
      } },
    "uD110-out": { title: "Which source will do?", lesson: "D1.10", concepts: ["covariance"], kind: "predict",
      vary: function (r, n) {
        var fam = pick(r, [["Animal", "Cat"], ["Shape", "Square"], ["Vehicle", "Van"]]), b = fam[0], d = fam[1];
        var up = pick(r, ["IEnumerable", "IReadOnlyList", "IReadOnlyCollection"]), flat = pick(r, ["IList", "List", "ICollection"]);
        var tests = [["xs is " + up + "<" + b + ">"], ["xs is " + flat + "<" + b + ">"], ["f is Func<" + b + ">"], ["n is " + up + "<object>"]];
        var k = r(4), show = tests.slice(k).concat(tests.slice(0, k)).slice(0, 3).map(function (t) { return "{" + t[0] + "}"; }).join(" ");
        return { prompt: "What does this print?", label: up + " and " + flat, params: [],
          src: "object xs = new List<" + d + ">(), n = new List<int>();\nobject f = new Func<" + d + ">(() => new " + d + "());\nConsole.WriteLine($\"" + show + "\");\n\nclass " + b + ";\nclass " + d + " : " + b + ";",
          hint: "Read-only interfaces and results are out. A type that also takes items in is invariant. An int is never boxed for you." };
      } },
    "uD110-in": { title: "Which sink will do?", lesson: "D1.10", concepts: ["contravariance"], kind: "predict",
      vary: function (r, n) {
        var fam = pick(r, [["Animal", "Cat"], ["Shape", "Square"], ["Vehicle", "Van"]]), b = fam[0], d = fam[1], of = n % 2 ? b : d;
        var s = [["IComparer", "Comparer<" + of + ">.Default"], ["Action", "new Action<" + of + ">(x => { })"], ["IEqualityComparer", "EqualityComparer<" + of + ">.Default"]][r(3)];
        return { prompt: "What does this print?", label: s[0] + "<" + of + ">", params: [],
          src: "object sink = " + s[1] + ";\nConsole.WriteLine(sink is " + s[0] + "<" + b + ">);\nConsole.WriteLine(sink is " + s[0] + "<" + d + ">);\nConsole.WriteLine(sink is " + s[0] + "<object>);\n\nclass " + b + ";\nclass " + d + " : " + b + ";",
          hint: "What accepts a type also accepts everything derived from it. It never accepts something more general." };
      } }
  } });

  /* ================================================================
     D1.11 Reflection and attributes
     ================================================================ */
  K.add({ concepts: {
    "reflection-read": { name: "Reading a type while it runs", lesson: "D1.11", about: "GetType, its properties, and their values" },
    "reflection-call": { name: "Making and calling by name", lesson: "D1.11", about: "find a type or method, create an object, invoke it" },
    "own-attributes": { name: "Attributes of your own", lesson: "D1.11", about: "a class that derives from Attribute, and where it may stand" },
    "attribute-reading": { name: "Acting on attributes", lesson: "D1.11", about: "a label does nothing until some code looks for it" }
  } });
  lesson("D1.11", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "`JsonSerializer.Serialize(book)` writes every property of a `Book`. It was compiled years before you wrote `Book`. How does it know them?",
        "xUnit runs every method with `[Fact]` above it (10.2). Nobody calls those methods by name. How does it find them?",
        "The compiler keeps a description of every type in the finished program: names, properties, methods, attributes. This is **metadata**. **Reflection** is reading it while the program runs. An **attribute** is a label of your own in it."
      ] },
      page("Core idea"),
      run("describe", "one method that can print any object", C`Console.WriteLine(Describe(new Book("Dune", 412)));
Console.WriteLine(Describe(new { Name = "Ada", Mark = 91 }));

static string Describe(object thing)
{
    Type type = thing.GetType();
    var parts = type.GetProperties().Select(p => $"{p.Name} = {p.GetValue(thing)}");
    return string.Join(", ", parts);
}

class Book(string title, int pages)
{
    public string Title { get; } = title;
    public int Pages { get; } = pages;
}`),
      { ul: [
        "`thing.GetType()` gives a `Type`: an object that describes the class `thing` was made from.",
        "`GetProperties()` gives a `PropertyInfo` for each public property. It knows the property's `Name` and its type.",
        "`p.GetValue(thing)` reads that property **from** `thing`. The `PropertyInfo` belongs to the type, so it needs to be told which object."
      ] },
      run("attribute", "a label on a property, and code that reads it", C`using System.Reflection;

foreach (PropertyInfo p in typeof(Student).GetProperties())
{
    RangeAttribute? range = p.GetCustomAttribute<RangeAttribute>();
    Console.WriteLine(range is null ? $"{p.Name}: anything" : $"{p.Name}: {range.Min} to {range.Max}");
}

class RangeAttribute(int min, int max) : Attribute
{
    public int Min { get; } = min;
    public int Max { get; } = max;
}

class Student
{
    public string Name { get; set; } = "";
    [Range(0, 100)] public int Mark { get; set; }
}`),
      { ul: [
        "An attribute is a class that derives from `Attribute`. In the square brackets you may leave off the ending: `[Range(0, 100)]` means `RangeAttribute`.",
        "`[Range(0, 100)]` **checks nothing**. `Mark = 500` still works. It is a note in the metadata, and it matters only when some code reads it."
      ] },
      page("Rules"),
      { table: { head: ["You have", "Write", "You get"], rows: [
        ["the name of a type, in the code", "`typeof(Book)`", "its `Type`, decided when you compile"],
        ["an object", "`thing.GetType()`", "the `Type` it was really made from"],
        ["a type parameter", "`typeof(T)`", "the type argument"],
        ["a name in a string", "`type.GetProperty(\"Pages\")`", "a `PropertyInfo?`: **null** when there is none"],
        ["a method", "`type.GetMethod(\"Add\")`", "a `MethodInfo?`"]
      ] } },
      run("types", "the variable's type, the object's type", C`Item x = new Book();
Console.WriteLine($"{x.GetType().Name} {typeof(Item).Name}");
Console.WriteLine(x.GetType() == typeof(Item));
Console.WriteLine(x is Item);
Console.WriteLine(typeof(Item).IsAssignableFrom(typeof(Book)));

class Item;
class Book : Item;`),
      { ul: [
        "`==` on two `Type` objects asks for **exactly** the same type. `is` and `IsAssignableFrom` accept derived types too.",
        "Without arguments, `GetProperties`, `GetMethods` and the rest give the **public** members, inherited ones included; `p.DeclaringType` says which class one comes from. For anything else, pass `BindingFlags`: at least one of `Instance` and `Static`, together with at least one of `Public` and `NonPublic`.",
        "Order: since .NET 7 it is always the same, and follows the order in the compiled file. In practice that is the order you wrote. If the order **matters**, say it in an attribute, and sort by it."
      ] },
      { h: "Rules for attributes" },
      { ul: [
        "The arguments must be constants, `typeof(…)`, or arrays of those (CS0182). A parameter may be a number type, `bool`, `char`, `string`, an enum, `Type` or `object`, but not a `decimal` or a `DateTime` (CS0181).",
        "Constructor arguments come first. Properties with a setter can follow by name: `[Range(0, 100, Why = \"a mark\")]`.",
        "`[AttributeUsage(…)]` on your attribute class says where it may stand, whether it may stand twice (`AllowMultiple`), and whether a derived class inherits it (`Inherited`, true unless you say otherwise)."
      ] },
      run("usage", "allowed on classes, more than once, not inherited", C`using System.Reflection;

foreach (Type t in new[] { typeof(Phone), typeof(Folding) })
{
    var tags = t.GetCustomAttributes<TagAttribute>().Select(a => a.Text);
    Console.WriteLine($"{t.Name}: {string.Join(", ", tags)}");
}

[AttributeUsage(AttributeTargets.Class, AllowMultiple = true, Inherited = false)]
class TagAttribute(string text) : Attribute { public string Text => text; }

[Tag("small"), Tag("cheap")] class Phone;
class Folding : Phone;`),
      page("Variations"),
      { h: "A validator in ten lines" },
      run("validate", "each rule is an attribute that can check a value", C`using System.Reflection;

var form = new SignUp { Name = "", Age = 12 };
foreach (string problem in Check(form)) Console.WriteLine(problem);

static IEnumerable<string> Check(object thing)
{
    foreach (PropertyInfo p in thing.GetType().GetProperties())
        foreach (RuleAttribute rule in p.GetCustomAttributes<RuleAttribute>())
            if (!rule.Holds(p.GetValue(thing))) yield return $"{p.Name} {rule.Problem}";
}

abstract class RuleAttribute : Attribute
{
    public abstract bool Holds(object? value);
    public abstract string Problem { get; }
}

class FilledAttribute : RuleAttribute
{
    public override bool Holds(object? value) => value is string { Length: > 0 };
    public override string Problem => "must not be empty";
}

class AtLeastAttribute(int least) : RuleAttribute
{
    public override bool Holds(object? value) => value is int n && n >= least;
    public override string Problem => $"must be at least {least}";
}

class SignUp
{
    [Filled] public string Name { get; set; } = "";
    [AtLeast(13)] public int Age { get; set; }
}`),
      { ul: [ "`GetCustomAttributes<RuleAttribute>()` finds every attribute **derived** from `RuleAttribute`. A new rule is a new class, and `Check` stays as it is. ASP.NET Core checks its models in this way." ] },
      { h: "Fill an object from text" },
      run("fill", "find the property by name, convert, set", C`using System.Globalization;
using System.Reflection;

Settings s = Load<Settings>("Volume=7;Name=Study;Nope=1;Muted=true");
Console.WriteLine($"{s.Name}, {s.Volume}, {s.Muted}");

static T Load<T>(string text) where T : new()
{
    var made = new T();
    foreach (string pair in text.Split(';'))
    {
        string[] kv = pair.Split('=');
        PropertyInfo? p = typeof(T).GetProperty(kv[0]);
        if (p is null) { Console.WriteLine($"no setting called {kv[0]}"); continue; }
        p.SetValue(made, Convert.ChangeType(kv[1], p.PropertyType, CultureInfo.InvariantCulture));
    }
    return made;
}

class Settings
{
    public string Name { get; set; } = "";
    public int Volume { get; set; }
    public bool Muted { get; set; }
}`),
      { ul: [
        "`Convert.ChangeType(text, type)` turns text into a number, a `bool`, a `DateTime`… It does not do enums or nullable types: use `Enum.Parse(type, text)`, and `Nullable.GetUnderlyingType(type)` to find the `int` in an `int?`.",
        "`SetValue` also gets past `init`: that is a rule of the compiler. A property with no setter at all throws an ArgumentException."
      ] },
      { h: "Find every class of a kind" },
      run("scan", "a new command needs no list to be added to", C`using System.Reflection;

var commands = Assembly.GetExecutingAssembly().GetTypes()
    .Where(t => typeof(ICommand).IsAssignableFrom(t) && t is { IsAbstract: false })
    .OrderBy(t => t.Name, StringComparer.Ordinal)
    .Select(t => (ICommand)Activator.CreateInstance(t)!);

foreach (ICommand c in commands) c.Run();

interface ICommand { void Run(); }
class Hello : ICommand { public void Run() => Console.WriteLine("hello"); }
class Bye : ICommand { public void Run() => Console.WriteLine("bye"); }`),
      { ul: [
        "An **assembly** is one compiled project: a `.dll`. `GetTypes()` lists every type in it. An interface counts as abstract, so `ICommand` itself drops out.",
        "`Activator.CreateInstance(t)` makes an object with the parameterless constructor. `CreateInstance(t, a, b)` passes arguments. With no matching constructor it throws a MissingMethodException."
      ] },
      { h: "Call a method by its name" },
      run("invoke", "GetMethod, then Invoke with the object and the arguments", C`using System.Reflection;

var till = new Till();
MethodInfo add = typeof(Till).GetMethod("Add")!;
foreach (ParameterInfo p in add.GetParameters())
    Console.WriteLine($"{p.ParameterType.Name} {p.Name}");

object? total = add.Invoke(till, [3, 25]);
Console.WriteLine(total);

class Till
{
    private int pence;
    public int Add(int count, int each) => pence += count * each;
}`),
      { ul: [ "Arguments travel as an `object[]`, so numbers are boxed. Nothing is checked before the call runs: a wrong number of them throws a TargetParameterCountException, a wrong type an ArgumentException." ] },
      { h: "Build a generic type" },
      run("generic", "typeof(List<>) is the pattern; MakeGenericType fills it in", C`using System.Collections;

Type item = Type.GetType("System.Int32")!;
var list = (IList)Activator.CreateInstance(typeof(List<>).MakeGenericType(item))!;
list.Add(5);
list.Add(6);
Console.WriteLine($"{list.Count} items, each {list.GetType().GetGenericArguments()[0].Name}");
Console.WriteLine(list is List<int>);`),
      { h: "Attributes that the compiler reads" },
      run("compiler", "the compiler fills in the text of the argument", C`using System.Runtime.CompilerServices;

int mark = 120;
Check(mark <= 100);
Check(mark > 0);

static void Check(bool ok, [CallerArgumentExpression(nameof(ok))] string what = "")
{
    if (!ok) Console.WriteLine($"not true: {what}");
}`),
      { ul: [
        "A few attributes are instructions to the compiler. `[Obsolete(\"Use New.\")]` gives a warning at each use (CS0618). `[Conditional(\"DEBUG\")]` leaves the calls out of a build without that symbol.",
        "Others are for a tool or a library: `[Fact]`, `[JsonPropertyName(\"id\")]`, and `[GeneratedRegex(…)]`, which D1.13 looks at."
      ] },
      page("Under the hood"),
      { h: "An attribute is built when you ask" },
      run("when", "no constructor runs until GetCustomAttribute, and then it runs each time", C`using System.Reflection;

Console.WriteLine("start");
var x = new Thing();
Console.WriteLine("made a Thing");
typeof(Thing).GetCustomAttribute<LoudAttribute>();
typeof(Thing).GetCustomAttribute<LoudAttribute>();

class LoudAttribute : Attribute
{
    public LoudAttribute() => Console.WriteLine("attribute built");
}

[Loud] class Thing;`),
      { ul: [ "The compiled file holds only the attribute's name and its constant arguments. That is why the arguments must be constants." ] },
      { h: "What it costs" },
      run("cost", "GetValue boxes; a delegate made once does not", C`using System.Reflection;

var book = new Book { Pages = 412 };
PropertyInfo pages = typeof(Book).GetProperty("Pages")!;
Func<Book, int> read = pages.GetMethod!.CreateDelegate<Func<Book, int>>();
int sum = 0;

Report("book.Pages", () => { sum += book.Pages; });
Report("GetValue", () => { sum += (int)pages.GetValue(book)!; });
Report("a delegate", () => { sum += read(book); });

static void Report(string how, Action work) =>
    Console.WriteLine($"{how}: {(Bytes(work) == 0 ? "nothing" : "allocates")}");
${BYTES}

class Book { public int Pages { get; set; } }`),
      { ul: [
        "Looking a member up by name and calling through it is much slower than ordinary code. For a form or a settings file nobody notices. For a million rows it matters.",
        "The cure is to look **once**. Keep the `PropertyInfo`, or better a delegate made from it, in a `static` field or a dictionary keyed by `Type`.",
        "A program published **trimmed** or as **Native AOT** leaves out members that nothing seems to use. A name in a string does not count as a use, so reflection may find nothing there. The build warns with codes that start `IL2` and `IL3`. D1.13 shows the way round."
      ] },
      page("Pitfalls"),
      { h: "An argument that is not constant — CS0182" },
      run("pit-const", "the value has to be known when you compile", C`Console.WriteLine("never built");

class SinceAttribute(string date) : Attribute { public string Date => date; }

[Since(DateTime.Now.ToString("yyyy-MM-dd"))]
class Report;`),
      "Write the constant itself: `[Since(\"2026-12-22\")]`. `nameof(…)` is a constant too, and so are constants joined with `+`.",
      { h: "A name that is not there — NullReferenceException" },
      run("pit-name", "Page was renamed Pages; the string was not", C`var p = typeof(Book).GetProperty("Page")!;
Console.WriteLine(p.PropertyType.Name);

class Book { public int Pages { get; set; } }`),
      "`GetProperty` answers null. The `!` only silenced the warning. Use `nameof(Book.Pages)` when you know the class, and check for null when the name comes from outside.",
      { h: "The error is inside another error" },
      run("pit-wrapped", "a catch for the real type is never reached", C`var till = new Till();
var pay = typeof(Till).GetMethod("Pay")!;
try { pay.Invoke(till, [-5]); }
catch (ArgumentOutOfRangeException) { Console.WriteLine("never here"); }
catch (System.Reflection.TargetInvocationException e)
{
    Console.WriteLine($"{e.GetType().Name} around {e.InnerException!.GetType().Name}");
}

class Till
{
    public void Pay(int pence) => ArgumentOutOfRangeException.ThrowIfNegative(pence);
}`),
      "`Invoke` wraps what the method threw. Read `InnerException`, or pass `BindingFlags.DoNotWrapExceptions`.",
      { h: "Two methods with one name — AmbiguousMatchException" },
      run("pit-two", "which Add?", C`var add = typeof(Sums).GetMethod("Add")!;
Console.WriteLine(add.Name);

static class Sums
{
    public static int Add(int a, int b) => a + b;
    public static double Add(double a, double b) => a + b;
}`),
      "Say which one, by its parameter types: `GetMethod(\"Add\", [typeof(int), typeof(int)])`.",
      { h: "An attribute on a record's parameter" },
      run("pit-record", "it landed on the parameter, not on the property", C`using System.Reflection;

foreach (Type t in new[] { typeof(A), typeof(B) })
    Console.WriteLine($"{t.Name}: {(t.GetProperty("Mark")!.GetCustomAttribute<KeyAttribute>() is null ? "nothing found" : "found")}");

class KeyAttribute : Attribute;
record A([Key] int Mark);
record B([property: Key] int Mark);`),
      "In a positional record write `[property: Key]`. A `field:` or `return:` in front chooses other targets in the same way.",
      { h: "private is not a lock" },
      run("pit-private", "reflection reads and writes private fields", C`using System.Reflection;

var safe = new Safe();
typeof(Safe).GetField("code", BindingFlags.NonPublic | BindingFlags.Instance)!.SetValue(safe, 1);
Console.WriteLine(safe.Opens(1));

class Safe
{
    private int code = 7294;
    public bool Opens(int tried) => tried == code;
}`),
      "`private` protects your design from mistakes, not a secret from other code. And do not use this on a library's types: private names change without notice.",
      page("Choosing"),
      { table: { head: ["You want", "Use"], rows: [
        ["different behaviour for each type", "an interface or a virtual method (8.2, 8.4)"],
        ["the same code for many types", "generics (9.2, D1.10)"],
        ["facts about a **member**, for some other code to read", "an attribute"],
        ["to handle types that did not exist when you wrote the code", "reflection"],
        ["the same, but fast, or in a trimmed app", "a source generator (D1.13)"]
      ] } },
      { ul: [ "A question to ask first: could each class just **say** it, through an interface? `IShape.Area` needs no reflection, and the compiler checks it." ] },
      page("Connections"),
      { ul: [
        "**Back:** 7.3 properties; 8.6 polymorphism; D1.3 what an extension property is really called; D1.5 `init`; D1.10 `typeof` on generic types.",
        "**Next:** D1.12 builds fast getters; D1.13 writes the code in advance; 10.2 `[Fact]` and `[InlineData]`; 11.2 JSON.",
        "**AQA:** 4.1.2.3 classes and objects. Mind the word: in AQA's language an *attribute* of a class is what C# calls a field or a property. A C# attribute is a different thing."
      ] },
      page("Good practice"),
      { ul: [
        "Keep reflection at the **edges**: loading, saving, starting up. Keep it out of the logic.",
        "Do it once and remember the answer.",
        "Give an attribute class an `[AttributeUsage]`, so that a wrong place is an error (CS0592) and not a silent nothing.",
        "Test it with a type that has none of the attributes, and with one that has several."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *What changed?*, *Rules on a form* and *A command line from methods*." ] },
      page("Quick reference"),
      run("qr", "read, change, make, label", C`using System.Reflection;

object cup = Activator.CreateInstance(typeof(Cup))!;
PropertyInfo ml = cup.GetType().GetProperty("Ml")!;
ml.SetValue(cup, 250);
Console.WriteLine($"{ml.Name} = {ml.GetValue(cup)} {ml.GetCustomAttribute<UnitAttribute>()?.Name}");

[AttributeUsage(AttributeTargets.Property)]
class UnitAttribute(string name) : Attribute { public string Name => name; }
class Cup { [Unit("millilitres")] public int Ml { get; set; } }`),
      { ul: [
        "`typeof(T)` · `x.GetType()` · `GetProperties()` · `GetProperty(name)` · `GetValue(x)` · `SetValue(x, v)`.",
        "`GetMethod(name)` · `Invoke(x, [a, b])` · `Activator.CreateInstance(type)` · `assembly.GetTypes()`.",
        "`class NameAttribute(…) : Attribute` · `[Name(…)]` · `member.GetCustomAttribute<NameAttribute>()`.",
        "Constants only in the brackets. Nothing happens until someone reads it."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0182", "an attribute argument that is not a constant", "Pitfalls"],
        ["CS0592", "an attribute in a place its usage forbids", "Good practice"],
        ["NullReferenceException", "no member of that name", "Pitfalls"],
        ["TargetInvocationException", "the invoked method threw: see InnerException", "Pitfalls"],
        ["AmbiguousMatchException", "several overloads fit the name", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`object x = new Van { Seats = 3 };
foreach (var p in x.GetType().GetProperties().OrderBy(p => p.Name, StringComparer.Ordinal))
    Console.Write($"{p.Name}:{p.CanWrite} ");

class Vehicle { public int Wheels => 4; }
class Van : Vehicle { public int Seats { get; set; } private int Dents { get; set; } }`, why: "Public properties only, but inherited ones too. Wheels has no setter.", concepts: ["reflection-read"] },
        { id: "p2", src: C`using System.Reflection;

var m = typeof(Maths).GetMethod("Power")!;
Console.WriteLine(m.Invoke(null, [2, m.GetParameters().Length]));

static class Maths
{
    public static int Power(int a, int b) { int r = 1; while (b-- > 0) r *= a; return r; }
}`, why: "The method has two parameters, so this calls Power(2, 2). A static method takes null for the object.", concepts: ["reflection-call"] },
        { id: "p3", src: C`using System.Reflection;

var t = new Task { Title = "" };
Console.WriteLine($"[{t.Title}]");
Console.WriteLine(typeof(Task).GetProperty("Title")!.GetCustomAttribute<DefaultAttribute>()!.Text);

class DefaultAttribute(string text) : Attribute { public string Text => text; }
class Task { [Default("untitled")] public string Title { get; set; } = "new"; }`, why: "The attribute is only a label. Nobody reads it when the object is made, so Title is the empty text it was given.", concepts: ["attribute-reading"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that the attribute is only allowed on properties.", src: C`using System.Reflection;

Console.WriteLine(typeof(UnitAttribute).GetCustomAttribute<AttributeUsageAttribute>()!.ValidOn);

[AttributeUsage(@@)]
class UnitAttribute : Attribute;`, out: "Property", answer: "AttributeTargets.Property", concepts: ["own-attributes"] },
        { id: "f2", q: "Fill the gap so that the property is read from the object.", src: C`object pot = new Pot { Litres = 3 };
var p = pot.GetType().GetProperty("Litres")!;
Console.WriteLine(p.@@);

class Pot { public int Litres { get; set; } }`, out: "3", answer: "GetValue(pot)", concepts: ["reflection-read"] }
      ],
      bug: [
        { id: "b1", q: "Both columns have a label: it should print Full name, Mark (%).", src: C`using System.Reflection;

var labels = typeof(Row).GetProperties()
    .Select(p => p.GetCustomAttribute<LabelAttribute>()?.Text ?? p.Name);
Console.WriteLine(string.Join(", ", labels));

class LabelAttribute(string text) : Attribute { public string Text => text; }
record Row([Label("Full name")] string Name, [Label("Mark (%)")] int Mark);`, out: "Full name, Mark (%)", fixedText: "prints Full name, Mark (%)", why: "In a positional record the attribute goes to the constructor's parameter. Write [property: Label(\"Full name\")].", concepts: ["attribute-reading", "own-attributes"] },
        { id: "b2", q: "It should list the names of the public methods the class itself declares: Open Shut.", src: C`var names = typeof(Door).GetMethods().Select(m => m.Name);
Console.WriteLine(string.Join(" ", names));

class Door
{
    public void Open() { }
    public void Shut() { }
    private void Creak() { }
}`, out: "Open Shut", fixedText: "prints Open Shut", why: "GetMethods() includes what comes from object, such as ToString. Pass BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly.", concepts: ["reflection-read"] }
      ]
    },
    flashcards: [
      ["What is reflection?", "Reading a program's own metadata while it runs: its types, their members and their attributes."],
      ["What is the difference between typeof(X) and x.GetType()?", "typeof takes the name of a type, at compile time. GetType asks an object what it was really made from."],
      ["How do you read a property's value by reflection?", "`property.GetValue(thing)`: the PropertyInfo, given the object."],
      ["What does GetProperty return for a name that does not exist?", "null. No exception is thrown until you use it."],
      ["What does an attribute do by itself?", "Nothing. It is a label in the metadata, and some code has to look for it."],
      ["How do you write an attribute called [Range]?", "A class `RangeAttribute` that derives from `Attribute`."],
      ["What may be an argument of an attribute?", "A constant, a typeof expression, or an array of those."],
      ["What does Invoke throw when the called method fails?", "TargetInvocationException. The real one is in InnerException."],
      ["Where does an attribute on a positional record's parameter go?", "To the constructor parameter. `[property: …]` puts it on the property."],
      ["How do you keep reflection from being slow?", "Look the member up once and keep it, best as a delegate."]
    ],
    quiz: [
      { q: "You put `[Range(0, 100)]`, your own attribute, on `Mark` and then set `Mark = 500`. What happens?", opts: ["the setter throws", "the value becomes 100", "the compiler gives a warning", "Mark is 500"], ans: 3, why: "An attribute is a label. Something has to read it and check the value." },
      { q: "`Item x = new Book();`, where Book derives from Item. What is `x.GetType() == typeof(Item)`?", opts: ["true: x is an Item", "false: it is a Book", "a compile error", "true only inside Item"], ans: 1, why: "GetType gives the exact type of the object, and == on types does not look at base classes." },
      { q: "`method.Invoke(shop, args)` calls a method that throws a FormatException. Which catch gets it?", opts: ["`catch (TargetInvocationException)`", "`catch (FormatException)`", "`catch (InvalidCastException)`", "no catch can get it"], ans: 0, why: "Invoke wraps the exception. The FormatException is in its InnerException." },
      { q: "Which of these is allowed as an attribute's argument?", opts: ["`DateTime.Today`", "`new Range(1, 5)`", "`typeof(Book)`", "`2.5m`"], ans: 2, why: "Constants, typeof and arrays of them are allowed. A decimal is not a type that attributes can store." },
      { q: "A program writes a million objects to CSV with `GetProperties` and `GetValue` for each one. What helps most?", opts: ["marking the class sealed", "looking the properties up once", "making the properties static", "using fields in place of properties"], ans: 1, why: "The members of a type never change while it runs, so find them once, and turn them into delegates." }
    ]
  });
  K.add({ tasks: {
    "D1.11-changes": { lesson: "D1.11", title: "What changed?", tier: "core", minutes: 20, concepts: ["reflection-read"],
      statement: ["Write `static List<string> Changes(object before, object after)`. The two objects are of the same type, which may be **any** type. It returns one line for each public property whose value differs, such as `Pages: 412 -> 420`, in the order the properties are declared. A null value is shown as `nothing`.", "The starter reads lines like `book Dune 412 - | Dune 420 lent` and prints the changes, or `no change`. Do not mention any property by name in `Changes`."],
      starter: C`string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string kind = line[..line.IndexOf(' ')];
    string[] sides = line[(kind.Length + 1)..].Split(" | ");
    var changes = Changes(Make(kind, sides[0].Split(' ')), Make(kind, sides[1].Split(' ')));
    if (changes.Count == 0) Console.WriteLine("no change");
    foreach (string c in changes) Console.WriteLine(c);
}

static object Make(string kind, string[] f) => kind == "book"
    ? new Book(f[0], int.Parse(f[1]), f[2] == "-" ? null : f[2])
    : new Mug(f[0], int.Parse(f[1]), f[2] == "full");

static List<string> Changes(object before, object after)
{
    return [];
}

record Book(string Title, int Pages, string? Note);
record Mug(string Colour, int Ml, bool Full);
`,
      examples: [{ stdin: "book Dune 412 - | Dune 420 lent\nmug red 300 full | red 300 full", out: "Pages: 412 -> 420\nNote: nothing -> lent\nno change" }],
      hidden: [{ stdin: "mug red 300 full | blue 250 empty", out: "Colour: red -> blue\nMl: 300 -> 250\nFull: True -> False" }, { stdin: "book A 1 x | A 1 -\nbook A 1 - | A 1 -", out: "Note: x -> nothing\nno change" }],
      rules: [uses(/GetProperties\s*\(/, "Ask the type for its properties."), uses(/\.GetValue\s*\(/, "Read each value with GetValue.", "value"), noUse(/\.(Title|Pages|Note|Colour|Ml|Full)\b|nameof/, "Changes must not know the properties of any one type.")],
      hints: ["foreach (var p in before.GetType().GetProperties()) gives each property once. Read it from both objects.", "Use Equals(a, b) to compare: the values are objects, so == would compare references.", "In the text: a ?? \"nothing\" shows a null."],
      answer: C`string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string kind = line[..line.IndexOf(' ')];
    string[] sides = line[(kind.Length + 1)..].Split(" | ");
    var changes = Changes(Make(kind, sides[0].Split(' ')), Make(kind, sides[1].Split(' ')));
    if (changes.Count == 0) Console.WriteLine("no change");
    foreach (string c in changes) Console.WriteLine(c);
}

static object Make(string kind, string[] f) => kind == "book"
    ? new Book(f[0], int.Parse(f[1]), f[2] == "-" ? null : f[2])
    : new Mug(f[0], int.Parse(f[1]), f[2] == "full");

static List<string> Changes(object before, object after)
{
    var found = new List<string>();
    foreach (var p in before.GetType().GetProperties())
    {
        object? a = p.GetValue(before), b = p.GetValue(after);
        if (!Equals(a, b)) found.Add($"{p.Name}: {a ?? "nothing"} -> {b ?? "nothing"}");
    }
    return found;
}

record Book(string Title, int Pages, string? Note);
record Mug(string Colour, int Ml, bool Full);` },
    "D1.11-rules": { lesson: "D1.11", title: "Rules on a form", tier: "core", minutes: 25, concepts: ["own-attributes", "attribute-reading"],
      statement: ["The starter's class `SignUp` carries three attributes that do not exist yet, so it does not compile. Write them: `[Length(min, max)]` for a text's length, `[OneOf(\"A\", \"B\")]` for a list of allowed texts, and `[Between(min, max)]` for an `int`. Allow them on properties only.", "Then write `static List<string> Problems(object thing)`, for an object of any type. It returns the problems in the order of the properties: `Name must have 2 to 10 letters`, `Year must be one of 12, 13`, `Hours must be 1 to 40`. Do not change `SignUp`.", "The starter reads `NAME YEAR HOURS` lines up to an empty line, and prints the problems or `fine`."],
      starter: C`string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    var problems = Problems(new SignUp { Name = p[0], Year = p[1], Hours = int.Parse(p[2]) });
    Console.WriteLine(problems.Count == 0 ? "fine" : string.Join("; ", problems));
}

class SignUp
{
    [Length(2, 10)] public string Name { get; set; } = "";
    [OneOf("12", "13")] public string Year { get; set; } = "";
    [Between(1, 40)] public int Hours { get; set; }
}
`,
      examples: [{ stdin: "Ada 12 5\nX 11 41", out: "fine\nName must have 2 to 10 letters; Year must be one of 12, 13; Hours must be 1 to 40" }],
      hidden: [{ stdin: "Bartholomew 13 40\nKai 13 0", out: "Name must have 2 to 10 letters\nHours must be 1 to 40" }, { stdin: "Al 12 1\nAbcdefghij 13 40\nLin 14 7", out: "fine\nfine\nYear must be one of 12, 13" }],
      rules: [uses(/class\s+LengthAttribute\b/, "Write a class LengthAttribute."), uses(/class\s+OneOfAttribute\b/, "Write a class OneOfAttribute.", "oneof"), uses(/AttributeUsage\s*\(\s*AttributeTargets\s*\.\s*Property/, "Say with AttributeUsage that they belong on properties.", "usage"), uses(/GetCustomAttributes?\b/, "Read the attributes with GetCustomAttribute(s).", "read")],
      hints: ["An abstract class RuleAttribute : Attribute with public abstract string? Problem(object? value); lets one loop deal with all three. Put [AttributeUsage(AttributeTargets.Property)] on it.", "class OneOfAttribute(params string[] allowed) : RuleAttribute takes any number of texts.", "In Problems: for each property, for each p.GetCustomAttributes<RuleAttribute>(), if (rule.Problem(p.GetValue(thing)) is string text) add $\"{p.Name} {text}\". GetCustomAttributes<T> is an extension method in System.Reflection."],
      answer: C`using System.Reflection;

string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    var problems = Problems(new SignUp { Name = p[0], Year = p[1], Hours = int.Parse(p[2]) });
    Console.WriteLine(problems.Count == 0 ? "fine" : string.Join("; ", problems));
}

static List<string> Problems(object thing)
{
    var found = new List<string>();
    foreach (PropertyInfo p in thing.GetType().GetProperties())
        foreach (RuleAttribute rule in p.GetCustomAttributes<RuleAttribute>())
            if (rule.Problem(p.GetValue(thing)) is string text) found.Add($"{p.Name} {text}");
    return found;
}

[AttributeUsage(AttributeTargets.Property)]
abstract class RuleAttribute : Attribute
{
    public abstract string? Problem(object? value);
}

class LengthAttribute(int min, int max) : RuleAttribute
{
    public override string? Problem(object? value) =>
        value is string s && s.Length >= min && s.Length <= max ? null : $"must have {min} to {max} letters";
}

class OneOfAttribute(params string[] allowed) : RuleAttribute
{
    public override string? Problem(object? value) =>
        allowed.Contains(value as string) ? null : $"must be one of {string.Join(", ", allowed)}";
}

class BetweenAttribute(int min, int max) : RuleAttribute
{
    public override string? Problem(object? value) =>
        value is int n && n >= min && n <= max ? null : $"must be {min} to {max}";
}

class SignUp
{
    [Length(2, 10)] public string Name { get; set; } = "";
    [OneOf("12", "13")] public string Year { get; set; } = "";
    [Between(1, 40)] public int Hours { get; set; }
}` },
    "D1.11-commands": { lesson: "D1.11", title: "A command line from methods", tier: "stretch", minutes: 35, concepts: ["reflection-call", "attribute-reading"],
      statement: ["In the starter, each method of `Kitchen` with a `[Command(\"name\")]` is a command. Write the loop that runs them, so that a new method with the attribute works with no other change.", "Each line is a command and its arguments, up to an empty line. Find the method whose attribute has that name, turn each word into its parameter's type (`int`, `decimal` or `string`), call it on **one** `Kitchen` and print the result.", "Print `unknown: NAME` for a name that is not there, `NAME needs N` when the number of words is wrong, and `NAME failed: MESSAGE` when the method throws, with the method's own message. `help` prints each command's name and parameter names, in alphabetical order: `boil litres`."],
      starter: C`using System.Globalization;
using System.Reflection;

var kitchen = new Kitchen();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] words = line.Split(' ');
}

[AttributeUsage(AttributeTargets.Method)]
class CommandAttribute(string name) : Attribute { public string Name => name; }

class Kitchen
{
    private int eggs = 2;

    [Command("boil")] public string Boil(decimal litres) => $"{litres * 4} minutes";
    [Command("buy")] public int Buy(int count, string what) => what == "eggs" ? eggs += count : count;
    [Command("fry")] public string Fry(int count)
    {
        if (count > eggs) throw new InvalidOperationException($"only {eggs} eggs");
        eggs -= count;
        return $"{count} fried, {eggs} left";
    }
    public string Secret() => "not a command";
}
`,
      examples: [{ stdin: "help\nboil 1.5\nfry 3\nbuy 4 eggs\nfry 3\nfry\nSecret", out: "boil litres\nbuy count what\nfry count\n6.0 minutes\nfry failed: only 2 eggs\n6\n3 fried, 3 left\nfry needs 1\nunknown: Secret" }],
      hidden: [{ stdin: "Boil 1\nboil 0.5\nbuy 3 milk\nbuy 3", out: "unknown: Boil\n2.0 minutes\n3\nbuy needs 2" }, { stdin: "fry 2\nfry 1\nbuy 1 eggs\nfry 1\nboil 1 2", out: "2 fried, 0 left\nfry failed: only 0 eggs\n1\n1 fried, 0 left\nboil needs 1" }],
      rules: [uses(/GetCustomAttribute/, "Find the methods by their attribute."), uses(/\.Invoke\s*\(/, "Call the method with Invoke.", "invoke"), noUse(/"(boil|fry|buy)"(?!\s*\)\s*\])|kitchen\s*\.\s*(Boil|Fry|Buy)|\.\s*(Boil|Fry|Buy)\s*\(/, "The loop must not know the commands by name.")],
      hints: ["Once, before the loop: a Dictionary<string, MethodInfo>. For each method of typeof(Kitchen).GetMethods(), if m.GetCustomAttribute<CommandAttribute>() is { } c, add c.Name.", "The arguments: method.GetParameters() gives each ParameterType; Convert.ChangeType(words[i + 1], type, CultureInfo.InvariantCulture) turns the word into it.", "catch (TargetInvocationException e) and print e.InnerException!.Message. For help, order the names with StringComparer.Ordinal and join the name and the parameter names with spaces."],
      answer: C`using System.Globalization;
using System.Reflection;

var kitchen = new Kitchen();
var commands = new Dictionary<string, MethodInfo>();
foreach (MethodInfo m in typeof(Kitchen).GetMethods())
    if (m.GetCustomAttribute<CommandAttribute>() is { } c) commands[c.Name] = m;

string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] words = line.Split(' ');
    if (words[0] == "help")
        foreach (string name in commands.Keys.Order(StringComparer.Ordinal))
            Console.WriteLine(string.Join(" ", commands[name].GetParameters().Select(p => p.Name).Prepend(name)));
    else if (!commands.TryGetValue(words[0], out MethodInfo? method))
        Console.WriteLine($"unknown: {words[0]}");
    else if (method.GetParameters().Length != words.Length - 1)
        Console.WriteLine($"{words[0]} needs {method.GetParameters().Length}");
    else
    {
        object?[] values = method.GetParameters()
            .Select((p, i) => Convert.ChangeType(words[i + 1], p.ParameterType, CultureInfo.InvariantCulture)).ToArray();
        try { Console.WriteLine(method.Invoke(kitchen, values)); }
        catch (TargetInvocationException e) { Console.WriteLine($"{words[0]} failed: {e.InnerException!.Message}"); }
    }
}

[AttributeUsage(AttributeTargets.Method)]
class CommandAttribute(string name) : Attribute { public string Name => name; }

class Kitchen
{
    private int eggs = 2;

    [Command("boil")] public string Boil(decimal litres) => $"{litres * 4} minutes";
    [Command("buy")] public int Buy(int count, string what) => what == "eggs" ? eggs += count : count;
    [Command("fry")] public string Fry(int count)
    {
        if (count > eggs) throw new InvalidOperationException($"only {eggs} eggs");
        eggs -= count;
        return $"{count} fried, {eggs} left";
    }
    public string Secret() => "not a command";
}` }
  }, cards: {
    "uD111-read": { title: "What does the type say?", lesson: "D1.11", concepts: ["reflection-read"], kind: "predict",
      vary: function (r, n) {
        var k = 1 + r(50), q = [["CanWrite", "p.CanWrite"], ["the value", "p.GetValue(x)"], ["the type's name", "p.PropertyType.Name"], ["who declares it", "p.DeclaringType!.Name"]][n % 4];
        var mid = pick(r, ["private int Hidden { get; set; }", "internal int Hidden { get; set; }", "protected int Hidden { get; set; }"]);
        return { prompt: "What does this print?", label: q[0], params: [],
          src: "Item x = new Lamp { Watts = " + k + " };\nforeach (var p in x.GetType().GetProperties().OrderBy(p => p.Name, StringComparer.Ordinal))\n    Console.WriteLine($\"{p.Name} {" + q[1] + "}\");\n\nclass Item { public string Code => \"i" + k + "\"; }\nclass Lamp : Item\n{\n    public int Watts { get; set; }\n    " + mid + "\n    public bool On => Watts > " + (r(2) ? k : k - 1) + ";\n}",
          hint: "GetType gives the class the object was made from. Its public properties include the inherited ones." };
      } },
    "uD111-call": { title: "Call it by name", lesson: "D1.11", concepts: ["reflection-call"], kind: "write",
      vary: function (r, n) {
        var a = 2 + r(8), b = 1 + r(6), own = n % 2 === 0, cls = own ? "Robot" : "Sums";
        var ops = [["Add", "a + b", function (x, y) { return x + y; }], ["Times", "a * b", function (x, y) { return x * y; }], ["Less", "a - b", function (x, y) { return x - y; }]], by = 1 + r(5);
        var head = "string[] p = (Console.ReadLine() ?? \"\").Split(' ');\n" + (own ? "var robot = new Robot();\n" : "");
        var decl = "\n" + (own ? "class Robot" : "static class Sums") + "\n{\n" + ops.map(function (o) { return "    public " + (own ? "" : "static ") + "int " + o[0] + "(int a, int b) => " + o[1] + (own ? " + " + by : "") + ";"; }).join("\n") + "\n}";
        var out = function (o, x, y) { return String(o[2](x, y) + (own ? by : 0)); };
        return { prompt: "The input is a method's name and two whole numbers. Find that method of `" + cls + "` by its name, call it " + (own ? "on `robot`" : "(it is static)") + ", and print the result. If there is no such method, print `no method`.", label: own ? "a method of an object" : "a static method", params: [cls], starter: head + decl,
          cases: [{ stdin: "Add " + a + " " + b, out: out(ops[0], a, b) }, { stdin: "Times " + b + " " + a, out: out(ops[1], b, a) }, { stdin: "Halve 4 2", out: "no method" }],
          rules: [{ id: "invoke", test: function (s) { return /GetMethods?\s*\(/.test(s) && /\.Invoke\s*\(/.test(s) && !/"(Add|Times|Less)"/.test(s); }, msg: "Use GetMethod and Invoke, and do not write the names yourself." }],
          hint: "typeof(" + cls + ").GetMethod(p[0]) is null when there is none. Invoke takes the object" + (own ? "" : " (null for a static method)") + " and an object[] of arguments.",
          answer: head + "var m = typeof(" + cls + ").GetMethod(p[0]);\nConsole.WriteLine(m is null ? \"no method\" : m.Invoke(" + (own ? "robot" : "null") + ", [int.Parse(p[1]), int.Parse(p[2])]));\n" + decl };
      } },
    "uD111-own": { title: "Write the attribute", lesson: "D1.11", concepts: ["own-attributes"], kind: "write",
      vary: function (r, n) {
        var a = [["Unit", "string", "Name", ["\"cm\"", "\"kg\""], ["cm", "kg"]], ["Column", "int", "Index", [String(2 + r(5)), String(8 + r(5))], null], ["Weight", "int", "Points", [String(10 + r(9)), String(40 + r(9))], null]][n % 3];
        var shown = a[4] || a[3], target = r(2) ? "Property" : "Property | AttributeTargets.Field", simple = target === "Property";
        var starter = "using System.Reflection;\n\nforeach (var p in typeof(Row).GetProperties())\n    Console.WriteLine($\"{p.Name}: {p.GetCustomAttribute<" + a[0] + "Attribute>()!." + a[2] + "}\");\nConsole.WriteLine(typeof(" + a[0] + "Attribute).GetCustomAttribute<AttributeUsageAttribute>()?.ValidOn);\n\nclass Row\n{\n    [" + a[0] + "(" + a[3][0] + ")] public int First { get; set; }\n    [" + a[0] + "(" + a[3][1] + ")] public int Second { get; set; }\n}\n";
        return { prompt: "The starter uses an attribute `[" + a[0] + "(…)]` that does not exist. Write its class. It has a readable property `" + a[1] + " " + a[2] + "`, and it is allowed on " + (simple ? "properties only" : "properties and fields") + ".", label: "[" + a[0] + "(…)]", params: [a[0], a[2]], starter: starter,
          cases: [{ stdin: "", out: "First: " + shown[0] + "\nSecond: " + shown[1] + "\n" + (simple ? "Property" : "Property, Field") }],
          rules: [{ id: "attribute", test: function (s) { return new RegExp("class\\s+" + a[0] + "Attribute\\b").test(s) && /\[\s*AttributeUsage\s*\(/.test(s); }, msg: "Write class " + a[0] + "Attribute, with an [AttributeUsage]." }],
          hint: "The class derives from Attribute, and its name ends in Attribute. [AttributeUsage(…)] above it takes AttributeTargets values, joined with |.",
          answer: starter + "\n[AttributeUsage(AttributeTargets." + target + ")]\nclass " + a[0] + "Attribute(" + a[1] + " value) : Attribute { public " + a[1] + " " + a[2] + " => value; }" };
      } },
    "uD111-found": { title: "Is the attribute found?", lesson: "D1.11", concepts: ["attribute-reading"], kind: "predict",
      vary: function (r, n) {
        var v = pick(r, ["kg", "cm", "ml"]), read = "GetCustomAttribute<UnitAttribute>()?.Name ?? \"none\"", att = "\nclass UnitAttribute(string name) : Attribute { public string Name => name; }\n";
        var c = [
          ["on a record's parameter", "Console.WriteLine(typeof(Box).GetProperty(\"Size\")!." + read + ");\nConsole.WriteLine(typeof(Box).GetConstructors()[0].GetParameters()[0]." + read + ");\n" + att + "record Box([Unit(\"" + v + "\")] int Size);"],
          ["aimed at the property", "Console.WriteLine(typeof(Box).GetProperty(\"Size\")!." + read + ");\nConsole.WriteLine(typeof(Box).GetConstructors()[0].GetParameters()[0]." + read + ");\n" + att + "record Box([property: Unit(\"" + v + "\")] int Size);"],
          ["on a base class", "Console.WriteLine(typeof(Box)." + read + ");\nConsole.WriteLine(typeof(Crate)." + read + ");\n" + att + "[Unit(\"" + v + "\")] class Box;\nclass Crate : Box;"],
          ["on a base class, not inherited", "Console.WriteLine(typeof(Box)." + read + ");\nConsole.WriteLine(typeof(Crate)." + read + ");\n\n[AttributeUsage(AttributeTargets.Class, Inherited = false)]" + att + "[Unit(\"" + v + "\")] class Box;\nclass Crate : Box;"]
        ][n % 4];
        return { prompt: "What does this print?", label: c[0], params: [], src: "using System.Reflection;\n\n" + c[1],
          hint: "In a positional record a plain attribute goes to the parameter. A derived class inherits attributes unless the usage says no." };
      } }
  } });

  /* ================================================================
     D1.12 Expression trees, a taste
     ================================================================ */
  K.add({ concepts: {
    "expression-read": { name: "A lambda as data", lesson: "D1.12", about: "Expression<Func<…>>: a tree of nodes that code can walk" },
    "expression-translate": { name: "Turning a lambda into text", lesson: "D1.12", about: "one switch, one call for each side: how LINQ becomes SQL" },
    "expression-build": { name: "Building a tree and compiling it", lesson: "D1.12", about: "parameter, body, lambda, Compile" },
    "expression-visitor": { name: "Changing a tree", lesson: "D1.12", about: "ExpressionVisitor copies the parts that differ and keeps the rest" }
  } });
  lesson("D1.12", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "In T1.13 you write `db.Books.Where(b => b.Pages > 300)`, and the database receives `WHERE Pages > 300`. The lambda was never run. Somebody **read** it.",
        "A `Func<Book, bool>` cannot be read. It is compiled code: you can call it, and that is all.",
        "An **expression tree** is the same lambda kept as data: objects that say \"a comparison, with a property on the left and 300 on the right\". Code can look at them, translate them, change them, or compile them into a `Func` after all."
      ] },
      page("Core idea"),
      run("two", "the same lambda, as code and as data", C`using System.Linq.Expressions;

Func<int, bool> code = n => n > 5;
Expression<Func<int, bool>> data = n => n > 5;

Console.WriteLine(code(8));
Console.WriteLine(data);

var body = (BinaryExpression)data.Body;
Console.WriteLine($"{body.NodeType}: {body.Left} and {body.Right}");

Func<int, bool> made = data.Compile();
Console.WriteLine(made(8));`),
      { ul: [
        "The **type of the variable** decides. For a `Func` the compiler writes a method. For an `Expression<Func<…>>` it writes code that builds the tree.",
        "`data.Body` is what stands after the arrow. `data.Parameters` holds what stands before it.",
        "`Compile()` turns the tree into a real delegate. `data(8)` does not compile: data cannot be called."
      ] },
      txt("n => (n + 1) * 3 as a tree", C`Multiply
├─ Add
│  ├─ Parameter n
│  └─ Constant 1
└─ Constant 3`),
      page("Rules"),
      { table: { head: ["In the lambda", "The node's class", "What it holds"], rows: [
        ["`n`", "`ParameterExpression`", "`Name`"],
        ["`3`, `\"D\"`, `null`", "`ConstantExpression`", "`Value`"],
        ["`a + b`, `a > b`, `a && b`", "`BinaryExpression`", "`Left`, `Right`, `NodeType`"],
        ["`!a`, `-a`, a conversion", "`UnaryExpression`", "`Operand`, `NodeType`"],
        ["`b.Pages`", "`MemberExpression`", "`Expression` (the `b`), `Member` (the property)"],
        ["`b.Title.StartsWith(\"D\")`", "`MethodCallExpression`", "`Object`, `Method`, `Arguments`"],
        ["`c ? x : y`", "`ConditionalExpression`", "`Test`, `IfTrue`, `IfFalse`"]
      ] } },
      { ul: [
        "All of them derive from `Expression`, which has `NodeType` (an enum: `Add`, `GreaterThan`, `AndAlso`…) and `Type`, the type of the value.",
        "`&&` is called `AndAlso` and `||` is called `OrElse`. `And` and `Or` are the bitwise operators.",
        "A tree **never changes** (D1.5). To change one, build another."
      ] },
      run("walk", "a switch on the class of the node, calling itself for the parts", C`using System.Linq.Expressions;

Expression<Func<Book, bool>> e = b => !b.Lent && b.Pages > 300;
Show(e.Body, 0);

static void Show(Expression node, int depth)
{
    Console.WriteLine($"{new string(' ', depth * 2)}{node.NodeType} {node switch
    {
        MemberExpression m => m.Member.Name,
        ConstantExpression c => c.Value,
        ParameterExpression p => p.Name,
        _ => ""
    }}".TrimEnd());
    if (node is BinaryExpression two) { Show(two.Left, depth + 1); Show(two.Right, depth + 1); }
    if (node is UnaryExpression one) Show(one.Operand, depth + 1);
    if (node is MemberExpression { Expression: { } owner }) Show(owner, depth + 1);
}

record Book(string Title, int Pages, bool Lent);`),
      { h: "What may stand in one" },
      { ul: [
        "Only a lambda with a single expression: no `{ … }` body (CS0834), no assignment (CS0832).",
        "The language of trees was fixed long ago. Much that came later is refused: `?.` (CS8072), `is` patterns (CS8122), `switch` expressions (CS8514), tuples (CS8143), and calls to local functions (CS8110)."
      ] },
      page("Variations"),
      { h: "The name of a property, checked by the compiler" },
      run("name", "the lambda is never called; only its body is read", C`using System.Linq.Expressions;

Console.WriteLine(NameOf<Book>(b => b.Title));
Console.WriteLine(NameOf<Book>(b => b.Pages));

static string NameOf<T>(Expression<Func<T, object>> pick) => pick.Body switch
{
    MemberExpression m => m.Member.Name,
    UnaryExpression { Operand: MemberExpression m } => m.Member.Name,
    _ => throw new ArgumentException("Give a property: b => b.Title")
};

record Book(string Title, int Pages);`),
      { ul: [ "`Pages` is an `int`, and the lambda must return an `object`. So the compiler added a conversion, and the property sits **inside** it, as its `Operand`." ] },
      { h: "A filter as SQL" },
      run("sql", "the heart of every LINQ to SQL library", C`using System.Linq.Expressions;

Console.WriteLine(Where<Book>(b => b.Pages > 300 && b.Lent == false));
Console.WriteLine(Where<Book>(b => b.Title == "Dune" || b.Pages < 50));

static string Where<T>(Expression<Func<T, bool>> filter) => "WHERE " + Sql(filter.Body);

static string Sql(Expression e) => e switch
{
    BinaryExpression b => $"({Sql(b.Left)} {Word(b.NodeType)} {Sql(b.Right)})",
    MemberExpression m => m.Member.Name,
    ConstantExpression { Value: string s } => $"'{s.Replace("'", "''")}'",
    ConstantExpression { Value: bool on } => on ? "1" : "0",
    ConstantExpression c => $"{c.Value}",
    _ => throw new NotSupportedException($"cannot translate {e.NodeType}")
};

static string Word(ExpressionType t) => t switch
{
    ExpressionType.AndAlso => "AND",
    ExpressionType.OrElse => "OR",
    ExpressionType.Equal => "=",
    ExpressionType.GreaterThan => ">",
    ExpressionType.LessThan => "<",
    _ => throw new NotSupportedException($"cannot translate {t}")
};

record Book(string Title, int Pages, bool Lent);`),
      { ul: [
        "The last arm matters: what the translator does not know, it must **refuse**. This is the error you meet in EF Core when it says that a query could not be translated.",
        "A real library sends the values as parameters, never inside the text (T1.10)."
      ] },
      { h: "A value from outside the lambda" },
      run("captured", "limit is not a constant in the tree: it is a field", C`using System.Linq.Expressions;

int limit = 300;
Expression<Func<int, bool>> e = pages => pages > limit;

var right = (MemberExpression)((BinaryExpression)e.Body).Right;
Console.WriteLine($"{right.Member.Name}, a field of a {right.Expression!.NodeType}");

limit = 500;
object? now = Expression.Lambda(right).Compile().DynamicInvoke();
Console.WriteLine(now);`),
      { ul: [
        "A captured variable lives in an object that the compiler makes (9.4). The tree holds that object, and reads the field `limit` from it.",
        "To find its value, wrap that part in a lambda of its own and run it. It is read **then**, not when the tree was made: hence 500.",
        "So a translator meets two kinds of `MemberExpression`: `b.Pages`, whose owner is the parameter, and `limit`, whose owner is a constant."
      ] },
      { h: "Build one by hand" },
      run("build", "a filter whose property is only known while the program runs", C`using System.Linq.Expressions;

var over = Over<Book>("Pages", 300);
Console.WriteLine(over);

Func<Book, bool> test = over.Compile();
Console.WriteLine($"{test(new Book("Dune", 412))} {test(new Book("Emma", 250))}");

static Expression<Func<T, bool>> Over<T>(string property, int limit)
{
    ParameterExpression x = Expression.Parameter(typeof(T), "x");
    Expression body = Expression.GreaterThan(Expression.Property(x, property), Expression.Constant(limit));
    return Expression.Lambda<Func<T, bool>>(body, x);
}

record Book(string Title, int Pages);`),
      { ul: [
        "Work from the leaves up: parameter, property, constant, comparison, lambda.",
        "The two sides of an operator must have the **same type**. C# would convert an `int` to a `double` for you. A tree does not: write `Expression.Convert(x, typeof(double))`."
      ] },
      { h: "A fast getter for any property" },
      run("getter", "reflection once, then a delegate that boxes only the result", C`using System.Linq.Expressions;

var getters = typeof(Book).GetProperties().ToDictionary(p => p.Name, p => Getter<Book>(p.Name));
var book = new Book("Dune", 412);
foreach (var (name, read) in getters) Console.WriteLine($"{name}: {read(book)}");

static Func<T, object?> Getter<T>(string property)
{
    ParameterExpression x = Expression.Parameter(typeof(T), "x");
    Expression body = Expression.Convert(Expression.Property(x, property), typeof(object));
    return Expression.Lambda<Func<T, object?>>(body, x).Compile();
}

record Book(string Title, int Pages);`),
      { ul: [ "This is the third way to read a property by name, after `GetValue` and `CreateDelegate` (D1.11). It can do more than either: the body may be any expression, such as a whole line of CSV." ] },
      { h: "Join two filters" },
      run("join", "both bodies must use the same parameter object", C`using System.Linq.Expressions;

Expression<Func<int, bool>> big = x => x > 3;
Expression<Func<int, bool>> small = y => y < 9;

Expression second = new Swap(small.Parameters[0], big.Parameters[0]).Visit(small.Body);
var both = Expression.Lambda<Func<int, bool>>(Expression.AndAlso(big.Body, second), big.Parameters);
Console.WriteLine(both);
Console.WriteLine($"{both.Compile()(5)} {both.Compile()(9)}");

class Swap(ParameterExpression from, ParameterExpression to) : ExpressionVisitor
{
    protected override Expression VisitParameter(ParameterExpression node) => node == from ? to : node;
}`),
      { ul: [
        "`ExpressionVisitor` walks any tree. You override the method for the nodes you care about: `VisitParameter`, `VisitConstant`, `VisitBinary`, `VisitMember`…",
        "What the method returns takes the node's place. Every parent above it is copied with the new child, and the untouched parts are shared.",
        "When you override a node that has children, call `base.VisitBinary(node)` first, or the walk stops there."
      ] },
      page("Under the hood"),
      { h: "What the compiler writes" },
      cs("Expression<Func<int, bool>> data = n => n > 5; becomes roughly this", C`ParameterExpression n = Expression.Parameter(typeof(int), "n");
Expression<Func<int, bool>> data = Expression.Lambda<Func<int, bool>>(
    Expression.GreaterThan(n, Expression.Constant(5)), n);`),
      { ul: [ "So a tree is built from new objects **each time** the line runs. A `Func` that captures nothing is made once and kept." ] },
      { h: "Two kinds of Where" },
      { ul: [
        "`Enumerable.Where` takes a `Func`. It is LINQ to objects: it calls your lambda for each item.",
        "`Queryable.Where` takes an `Expression<Func<…>>`. It calls nothing. It adds itself to a bigger tree, which a **provider** such as EF Core translates when you enumerate.",
        "`IQueryable<T>` is the interface that carries that tree. A `DbSet<T>` is one. The app's runtime leaves this library out, so here is a run on a computer."
      ] },
      cs("the whole query is one tree", C`var query = new List<int> { 1, 5, 9 }.AsQueryable().Where(n => n > 3).Select(n => n * 2);
Console.WriteLine(query.Expression);
Console.WriteLine(string.Join(" ", query));`),
      txt("what it prints with .NET 10", "System.Collections.Generic.List`1[System.Int32].Where(n => (n > 3)).Select(n => (n * 2))\n10 18"),
      { h: "What Compile costs" },
      run("keep", "compile once, call many times", C`using System.Linq.Expressions;

Expression<Func<int, int>> e = n => n * n + 1;
int sum = 0;
Console.WriteLine(Bytes(() => { sum += e.Compile()(4); }) == 0 ? "nothing" : "Compile allocates, every time");

var square = e.Compile();
for (int i = 1; i <= 1000; i++) sum += square(i);
Console.WriteLine(sum);
${BYTES}`),
      { ul: [
        "On a computer `Compile` writes new machine code while the program runs. That takes far longer than one call. Keep the delegate.",
        "Where a program may not write code, as in a Native AOT build or in this app, `Compile` still works, but the tree is **interpreted** node by node. The answers are the same, only slower."
      ] },
      page("Pitfalls"),
      { h: "A body with braces — CS0834" },
      run("pit-body", "statements have no place in a tree", C`using System.Linq.Expressions;

Expression<Func<int, int>> e = n =>
{
    int twice = n * 2;
    return twice + 1;
};
Console.WriteLine(e);`),
      "Write it as one expression: `n => n * 2 + 1`. Trees with statements exist (`Expression.Block`), but you must build them by hand.",
      { h: "Newer C# in the lambda — CS8072" },
      run("pit-new", "?. came to C# after expression trees did", C`using System.Linq.Expressions;

Expression<Func<string?, bool>> e = s => s?.Length > 3;
Console.WriteLine(e);`),
      "Use the older form: `s => s != null && s.Length > 3`. You will meet this in EF Core queries.",
      { h: "Two parameters with the same name — InvalidOperationException" },
      run("pit-param", "a parameter is known by its object, not by its name", C`using System.Linq.Expressions;

var body = Expression.Add(Expression.Parameter(typeof(int), "x"), Expression.Constant(1));
var f = Expression.Lambda<Func<int, int>>(body, Expression.Parameter(typeof(int), "x"));
Console.WriteLine(f);
Console.WriteLine(f.Compile()(1));`),
      "It prints well and still fails. Make the parameter **once**, in a variable, and use it in both places. The same mistake waits when you join two filters.",
      { h: "Sides of different types — InvalidOperationException" },
      run("pit-types", "no automatic conversion", C`using System.Linq.Expressions;

var n = Expression.Parameter(typeof(int), "n");
Console.WriteLine(Expression.Add(n, Expression.Constant(1)));
Console.WriteLine(Expression.Multiply(n, Expression.Constant(2.5)));`),
      "Convert one side: `Expression.Convert(n, typeof(double))`.",
      { h: "The hidden Convert — InvalidCastException" },
      run("pit-convert", "an int returned as object is wrapped", C`using System.Linq.Expressions;

Expression<Func<Book, object>> title = b => b.Title, pages = b => b.Pages;
Console.WriteLine(((MemberExpression)title.Body).Member.Name);
Console.WriteLine(((MemberExpression)pages.Body).Member.Name);

record Book(string Title, int Pages);`),
      "Look with a pattern, not a cast, and allow for the `UnaryExpression` around it. An enum in a comparison is wrapped in the same way.",
      page("Choosing"),
      { table: { head: ["You want", "Use"], rows: [
        ["to run the lambda", "a `Func` or an `Action`. Nearly always"],
        ["to translate it: SQL, a web query, a formula on screen", "`Expression<Func<…>>`"],
        ["a filter put together while the program runs", "a tree you build, compiled once. For two or three choices, plain `if`s and `Func`s are simpler"],
        ["the name of a member", "`nameof(Book.Pages)`; a tree only when it must be tied to a lambda"],
        ["fast access to members of unknown types", "a compiled tree, or `CreateDelegate`; a generator when the types are yours (D1.13)"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 9.4 lambdas and captured variables; D1.4 a tree taken apart with patterns; D1.5 data that never changes; D1.11 reflection.",
        "**Next:** D1.13 code made before the program runs; T1.13 what EF Core can and cannot translate; 12.11 trees in general.",
        "**AQA:** 4.2.5.1 trees; 4.3.2.1 tree traversal, where post-order gives Reverse Polish; 4.12.1.2 functions as first-class objects."
      ] },
      page("Good practice"),
      { ul: [
        "Take an `Expression<Func<…>>` as a parameter only when you **read** it. If you would call `Compile` at once, take a `Func`.",
        "Refuse what you do not know, with the node's name in the message.",
        "Print a tree while you work: `Console.WriteLine(e)` shows its shape, every bracket included.",
        "Keep every compiled delegate in a `static` field or a dictionary."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Formulas in postfix*, *Your own LINQ to SQL* and *A filter typed by the user*." ] },
      page("Quick reference"),
      run("qr", "read it, build it, run it", C`using System.Linq.Expressions;

Expression<Func<int, int>> e = n => n + 2;
var sum = (BinaryExpression)e.Body;
Console.WriteLine($"{sum.NodeType} {((ConstantExpression)sum.Right).Value}");

var x = Expression.Parameter(typeof(int), "x");
var twice = Expression.Lambda<Func<int, int>>(Expression.Multiply(x, Expression.Constant(2)), x);
Console.WriteLine($"{twice} gives {twice.Compile()(21)}");`),
      { ul: [
        "`using System.Linq.Expressions;` · `Expression<Func<T, R>>` · `.Body` · `.Parameters` · `.Compile()`.",
        "Read: `node switch { BinaryExpression b => …, MemberExpression m => … }`.",
        "Build: `Expression.Parameter`, `Constant`, `Property`, `Add`, `GreaterThan`, `AndAlso`, `Call`, `Convert`, `Lambda<…>(body, x)`.",
        "Change: a class that derives from `ExpressionVisitor`."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0834", "a lambda with a `{ … }` body", "Pitfalls"],
        ["CS8072", "`?.` in the lambda; see also CS8122 and CS8514", "Pitfalls"],
        ["CS0029", "a `Func` variable given where a tree is wanted", "Core idea"],
        ["InvalidOperationException", "an unknown parameter, or two sides of different types", "Pitfalls"],
        ["InvalidCastException", "a node of another class than you thought", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`using System.Linq.Expressions;

Expression<Func<int, int>> e = n => n * 2 + 5;
var top = (BinaryExpression)e.Body;
Console.WriteLine($"{top.NodeType} {top.Left.NodeType} {top.Right.NodeType}");`, why: "The addition happens last, so it is the root. Its left side is the multiplication.", concepts: ["expression-read"] },
        { id: "p2", src: C`using System.Linq.Expressions;

int k = 10;
Expression<Func<int, int>> e = n => n + k;
Func<int, int> f = e.Compile();
k = 20;
Console.WriteLine($"{f(1)} {e.Compile()(1)}");`, why: "Both delegates read the captured variable k when they are called, and by then it is 20.", concepts: ["expression-build"] },
        { id: "p3", src: C`using System.Linq.Expressions;

Expression<Func<int, int>> e = n => (n + 1) * (n + 2);
Expression changed = new Grow().Visit(e.Body);
Console.WriteLine($"{e.Body} | {changed}");

class Grow : ExpressionVisitor
{
    protected override Expression VisitConstant(ConstantExpression node) => Expression.Constant((int)node.Value! * 10);
}`, why: "The visitor builds a new tree with other constants. The old one stays as it was.", concepts: ["expression-visitor"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap to turn the tree into something you can call.", src: C`using System.Linq.Expressions;

Expression<Func<int, int>> e = n => n * n;
Console.WriteLine(e.@@(7));`, out: "49", answer: "Compile()", concepts: ["expression-build"] },
        { id: "f2", q: "Fill the gap with the class of the node for b.Pages.", src: C`using System.Linq.Expressions;

Expression<Func<Book, int>> e = b => b.Pages;
if (e.Body is @@ m) Console.WriteLine(m.Member.Name);

record Book(string Title, int Pages);`, out: "Pages", answer: "MemberExpression", concepts: ["expression-read"] }
      ],
      bug: [
        { id: "b1", q: "The translator should give (Age > 17 AND Age < 65).", src: C`using System.Linq.Expressions;

Expression<Func<Person, bool>> e = p => p.Age > 17 && p.Age < 65;
Console.WriteLine(Text(e.Body));

static string Text(Expression e) => e switch
{
    BinaryExpression { NodeType: ExpressionType.And } b => $"({Text(b.Left)} AND {Text(b.Right)})",
    BinaryExpression { NodeType: ExpressionType.GreaterThan } b => $"{Text(b.Left)} > {Text(b.Right)}",
    BinaryExpression { NodeType: ExpressionType.LessThan } b => $"{Text(b.Left)} < {Text(b.Right)}",
    MemberExpression m => m.Member.Name,
    ConstantExpression c => $"{c.Value}",
    _ => $"?{e.NodeType}?"
};

record Person(string Name, int Age);`, out: "(Age > 17 AND Age < 65)", fixedText: "prints (Age > 17 AND Age < 65)", why: "&& is ExpressionType.AndAlso. And is the bitwise &.", concepts: ["expression-translate"] },
        { id: "b2", q: "It should print 8: the tree for x => x + x, called with 4.", src: C`using System.Linq.Expressions;

Expression X() => Expression.Parameter(typeof(int), "x");
var f = Expression.Lambda<Func<int, int>>(Expression.Add(X(), X()), (ParameterExpression)X());
Console.WriteLine(f.Compile()(4));`, out: "8", fixedText: "prints 8", why: "Each call to X() makes a different parameter. Make one, keep it in a variable and use it three times.", concepts: ["expression-build"] }
      ]
    },
    flashcards: [
      ["What is an expression tree?", "A lambda kept as data: a tree of objects that describe it, which code can read, change or compile."],
      ["What decides whether a lambda becomes code or a tree?", "The type it is assigned to: `Func<…>` gives code, `Expression<Func<…>>` gives a tree."],
      ["What are the Left and Right of `n * 2 + 5`?", "`n * 2` and `5`: the last operation to happen is the root."],
      ["Which NodeType does `&&` have?", "`ExpressionType.AndAlso`. `And` is the bitwise `&`."],
      ["How do you run an expression tree?", "Call `Compile()` once, keep the delegate, and call that."],
      ["Why can EF Core turn your Where into SQL?", "`Queryable.Where` takes an expression tree, so EF can read the lambda and never has to run it."],
      ["What does a captured variable look like in a tree?", "A field of a constant object. Its value is read when that part is run."],
      ["How do you change an expression tree?", "You do not: a visitor builds a new one and reuses the parts that stay the same."],
      ["Why does a tree with two parameters called x fail?", "Parameters are matched by object, not by name. Use one ParameterExpression throughout."],
      ["Why is `b => b.Pages` as an `Expression<Func<Book, object>>` not a MemberExpression at the top?", "The int must become an object, so the property is wrapped in a Convert node."]
    ],
    quiz: [
      { q: "A method takes `Func<Book, bool> test`. Can it turn the test into SQL?", opts: ["yes, with test.Body", "yes, with reflection", "no, it can only call it", "only if test is static"], ans: 2, why: "A Func is compiled code. To be read, the lambda must arrive as an Expression." },
      { q: "`Expression<Func<int, int>> e = n => n + 1;`. What does `e(4)` do?", opts: ["it does not compile", "it returns 5", "it throws when run", "it returns another tree"], ans: 0, why: "The tree is an object, not a delegate. Call e.Compile()(4), or keep the compiled delegate." },
      { q: "Which lambda can be an expression tree?", opts: ["`s => s?.Length`", "`s => { return s.Length; }`", "`s => s is string t`", "`s => s.Length > 3 ? 1 : 0`"], ans: 3, why: "?: has been in the language of trees from the start. The null-conditional operator, statements and patterns are refused." },
      { q: "A web page builds and compiles the same filter tree for every request. What is the first thing to change?", opts: ["make the lambda static", "keep the compiled delegate", "use fewer parameters", "call Compile twice"], ans: 1, why: "Compiling costs far more than calling. Do it once for each different filter and store the result." },
      { q: "In a visitor you override `VisitBinary` and return the node without calling the base. What is the effect?", opts: ["the node is removed", "the children are visited twice", "the parts below it are never visited", "the tree is changed in place"], ans: 2, why: "The base method is what visits Left and Right. Without it, the walk stops at this node." }
    ]
  });
  K.add({ tasks: {
    "D1.12-postfix": { lesson: "D1.12", title: "Formulas in postfix", tier: "core", minutes: 20, concepts: ["expression-read"],
      statement: ["Write `static string Postfix(Expression e)`. It turns the body of a formula into Reverse Polish: first the operands, then the operator, separated by spaces. `(a + b) * 2` becomes `a b + 2 *`. The operators are `+ - * /`, and a minus sign in front of something is written `neg`.", "The starter holds the formulas. Each line is a formula's name and the values of `a` and `b`. Print the postfix form, then ` = ` and the result of running the tree. Stop at an empty line."],
      starter: C`using System.Linq.Expressions;

var formulas = new Dictionary<string, Expression<Func<int, int, int>>>
{
    ["area"] = (a, b) => a * b,
    ["edge"] = (a, b) => (a + b) * 2,
    ["gap"] = (a, b) => -(a - b) * 3,
    ["mean"] = (a, b) => (a + b) / 2,
    ["odd"] = (a, b) => a - (b - (a - 1)) * -b
};

string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    var formula = formulas[p[0]];
}
`,
      examples: [{ stdin: "edge 3 4\ngap 9 2", out: "a b + 2 * = 14\na b - neg 3 * = -21" }],
      hidden: [{ stdin: "area 6 7\nmean 3 4", out: "a b * = 42\na b + 2 / = 3" }, { stdin: "odd 5 2", out: "a b a 1 - - b neg * - = 1" }],
      rules: [uses(/string\s+Postfix\s*\(\s*Expression\b/, "Write Postfix(Expression e)."), uses(/\.Compile\s*\(/, "Get the result by running the tree.", "compile"), noUse(/case\s+"(area|edge|gap|mean|odd)"|"(area|edge|gap|mean|odd)"\s*=>/, "One method for every formula: read the tree.")],
      hints: ["Postfix calls itself: for a BinaryExpression b it returns $\"{Postfix(b.Left)} {Postfix(b.Right)} {sign}\".", "The sign comes from b.NodeType: ExpressionType.Add, Subtract, Multiply or Divide. The minus in front is a UnaryExpression.", "The leaves: ParameterExpression p => p.Name!, and ConstantExpression c => $\"{c.Value}\". Start with formula.Body."],
      answer: C`using System.Linq.Expressions;

var formulas = new Dictionary<string, Expression<Func<int, int, int>>>
{
    ["area"] = (a, b) => a * b,
    ["edge"] = (a, b) => (a + b) * 2,
    ["gap"] = (a, b) => -(a - b) * 3,
    ["mean"] = (a, b) => (a + b) / 2,
    ["odd"] = (a, b) => a - (b - (a - 1)) * -b
};

string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    var formula = formulas[p[0]];
    Console.WriteLine($"{Postfix(formula.Body)} = {formula.Compile()(int.Parse(p[1]), int.Parse(p[2]))}");
}

static string Postfix(Expression e) => e switch
{
    BinaryExpression b => $"{Postfix(b.Left)} {Postfix(b.Right)} {Sign(b.NodeType)}",
    UnaryExpression u => $"{Postfix(u.Operand)} neg",
    ParameterExpression p => p.Name!,
    ConstantExpression c => $"{c.Value}",
    _ => throw new NotSupportedException($"cannot write {e.NodeType}")
};

static string Sign(ExpressionType t) => t switch
{
    ExpressionType.Add => "+",
    ExpressionType.Subtract => "-",
    ExpressionType.Multiply => "*",
    ExpressionType.Divide => "/",
    _ => throw new NotSupportedException($"cannot write {t}")
};` },
    "D1.12-sql": { lesson: "D1.12", title: "Your own LINQ to SQL", tier: "core", minutes: 30, concepts: ["expression-translate"],
      statement: ["Write `static string Where(Expression<Func<Book, bool>> filter)`, which translates the filters in the starter to SQL conditions.", "`&&` and `||` become `(… AND …)` and `(… OR …)`, `!` becomes `NOT …`, and `== > <` become `= > <`. A property becomes its name, and a text goes in single quotes. `StartsWith(\"D\")` becomes `Title LIKE 'D%'`. The captured variable `limit` becomes its **value**. For any other node throw a `NotSupportedException` whose message is `cannot translate` and the `NodeType`.", "Each line is the number of a filter and a limit. Print the condition, or the message. Stop at an empty line."],
      starter: C`using System.Linq.Expressions;

int limit = 0;
var filters = new Expression<Func<Book, bool>>[]
{
    b => b.Pages > limit,
    b => b.Title.StartsWith("D") && b.Pages < 500,
    b => !b.Lent && (b.Pages > limit || b.Title == "Emma"),
    b => b.Pages % 2 == 0,
    b => !(b.Pages == limit) || b.Lent
};

string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    limit = int.Parse(p[1]);
    try { Console.WriteLine(Where(filters[int.Parse(p[0])])); }
    catch (NotSupportedException e) { Console.WriteLine(e.Message); }
}

static string Where(Expression<Func<Book, bool>> filter) => "";

record Book(string Title, int Pages, bool Lent);
`,
      examples: [{ stdin: "0 300\n1 0\n3 0", out: "Pages > 300\n(Title LIKE 'D%' AND Pages < 500)\ncannot translate Modulo" }],
      hidden: [{ stdin: "2 150\n0 7", out: "(NOT Lent AND (Pages > 150 OR Title = 'Emma'))\nPages > 7" }, { stdin: "4 99", out: "(NOT Pages = 99 OR Lent)" }],
      rules: [uses(/MethodCallExpression/, "Read the call to StartsWith from its node."), uses(/MemberExpression/, "Read properties and the captured variable from their nodes.", "member"), noUse(/\.ToString\s*\(\s*\)\s*\.\s*Replace|Regex/, "Walk the tree. Do not edit its text.")],
      hints: ["One method Sql(Expression e) with a switch. AndAlso and OrElse add brackets; the comparisons do not.", "Two MemberExpressions: { Expression: ParameterExpression } is a property, so give m.Member.Name. Any other is a value from outside: Expression.Lambda(m).Compile().DynamicInvoke().", "MethodCallExpression { Method.Name: \"StartsWith\" } c => $\"{Sql(c.Object!)} LIKE '{((ConstantExpression)c.Arguments[0]).Value}%'\". The last arm throws."],
      answer: C`using System.Linq.Expressions;

int limit = 0;
var filters = new Expression<Func<Book, bool>>[]
{
    b => b.Pages > limit,
    b => b.Title.StartsWith("D") && b.Pages < 500,
    b => !b.Lent && (b.Pages > limit || b.Title == "Emma"),
    b => b.Pages % 2 == 0,
    b => !(b.Pages == limit) || b.Lent
};

string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    limit = int.Parse(p[1]);
    try { Console.WriteLine(Where(filters[int.Parse(p[0])])); }
    catch (NotSupportedException e) { Console.WriteLine(e.Message); }
}

static string Where(Expression<Func<Book, bool>> filter) => Sql(filter.Body);

static string Sql(Expression e) => e switch
{
    BinaryExpression { NodeType: ExpressionType.AndAlso } b => $"({Sql(b.Left)} AND {Sql(b.Right)})",
    BinaryExpression { NodeType: ExpressionType.OrElse } b => $"({Sql(b.Left)} OR {Sql(b.Right)})",
    BinaryExpression { NodeType: ExpressionType.Equal } b => $"{Sql(b.Left)} = {Sql(b.Right)}",
    BinaryExpression { NodeType: ExpressionType.GreaterThan } b => $"{Sql(b.Left)} > {Sql(b.Right)}",
    BinaryExpression { NodeType: ExpressionType.LessThan } b => $"{Sql(b.Left)} < {Sql(b.Right)}",
    UnaryExpression { NodeType: ExpressionType.Not } u => $"NOT {Sql(u.Operand)}",
    MemberExpression { Expression: ParameterExpression } m => m.Member.Name,
    MemberExpression m => Literal(Expression.Lambda(m).Compile().DynamicInvoke()),
    MethodCallExpression { Method.Name: "StartsWith" } c => $"{Sql(c.Object!)} LIKE '{((ConstantExpression)c.Arguments[0]).Value}%'",
    ConstantExpression c => Literal(c.Value),
    _ => throw new NotSupportedException($"cannot translate {e.NodeType}")
};

static string Literal(object? value) => value is string s ? $"'{s}'" : $"{value}";

record Book(string Title, int Pages, bool Lent);` },
    "D1.12-filter": { lesson: "D1.12", title: "A filter typed by the user", tier: "stretch", minutes: 35, concepts: ["expression-build"],
      statement: ["Write `static Expression<Func<T, bool>> Parse<T>(string text)`. The text is one or more conditions joined by ` and `, such as `Pages > 300 and Price < 9.5`. Each is a property, one of `> < =`, and a value, which must be turned into the property's own type.", "Build the tree with `Expression` methods: join the conditions with `&&`, from left to right. The parameter is called `x`.", "Each line is a filter on the starter's books, up to an empty line. Print the tree, and then the titles that pass, separated by commas (or `none`). Compile each filter once. If a property does not exist, print `no property NAME`."],
      starter: C`using System.Globalization;
using System.Linq.Expressions;

var books = new List<Book> { new("Dune", 412, 9.99m), new("Emma", 474, 5m), new("Ubik", 224, 8.5m), new("Heidi", 224, 4m) };

string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
}

record Book(string Title, int Pages, decimal Price);
`,
      examples: [{ stdin: "Pages > 300\nPages < 300 and Price < 5\nYear = 1965", out: "x => (x.Pages > 300)\nDune, Emma\nx => ((x.Pages < 300) AndAlso (x.Price < 5))\nHeidi\nno property Year" }],
      hidden: [{ stdin: "Title = Ubik\nPages > 9000", out: "x => (x.Title == \"Ubik\")\nUbik\nx => (x.Pages > 9000)\nnone" }, { stdin: "Pages > 1 and Pages < 475 and Price > 4.5\nPages = 224 and Cost < 1", out: "x => (((x.Pages > 1) AndAlso (x.Pages < 475)) AndAlso (x.Price > 4.5))\nDune, Emma, Ubik\nno property Cost" }],
      rules: [uses(/Expression\s*\.\s*Parameter\s*\(/, "Make the parameter with Expression.Parameter."), uses(/Expression\s*\.\s*Lambda\s*[<(]/, "Finish with Expression.Lambda.", "lambda"), uses(/Parse\s*<\s*T\s*>\s*\(\s*string/, "Write Parse<T>(string text), for any type.", "generic")],
      hints: ["One parameter for the whole filter: var x = Expression.Parameter(typeof(T), \"x\"); then a loop over text.Split(\" and \").", "typeof(T).GetProperty(name) is null when there is none. Its PropertyType goes to Convert.ChangeType(value, type, CultureInfo.InvariantCulture), and the result into Expression.Constant.", "Choose Expression.GreaterThan, LessThan or Equal by the sign. Keep Expression? all: all = all is null ? one : Expression.AndAlso(all, one);"],
      answer: C`using System.Globalization;
using System.Linq.Expressions;

var books = new List<Book> { new("Dune", 412, 9.99m), new("Emma", 474, 5m), new("Ubik", 224, 8.5m), new("Heidi", 224, 4m) };

string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    try
    {
        var filter = Parse<Book>(line);
        Console.WriteLine(filter);
        var found = books.Where(filter.Compile()).Select(b => b.Title).ToList();
        Console.WriteLine(found.Count == 0 ? "none" : string.Join(", ", found));
    }
    catch (ArgumentException e) { Console.WriteLine(e.Message); }
}

static Expression<Func<T, bool>> Parse<T>(string text)
{
    ParameterExpression x = Expression.Parameter(typeof(T), "x");
    Expression? all = null;
    foreach (string condition in text.Split(" and "))
    {
        string[] p = condition.Split(' ', 3);
        var property = typeof(T).GetProperty(p[0]) ?? throw new ArgumentException($"no property {p[0]}");
        Expression left = Expression.Property(x, property);
        Expression right = Expression.Constant(Convert.ChangeType(p[2], property.PropertyType, CultureInfo.InvariantCulture));
        Expression one = p[1] switch
        {
            ">" => Expression.GreaterThan(left, right),
            "<" => Expression.LessThan(left, right),
            _ => Expression.Equal(left, right)
        };
        all = all is null ? one : Expression.AndAlso(all, one);
    }
    return Expression.Lambda<Func<T, bool>>(all!, x);
}

record Book(string Title, int Pages, decimal Price);` }
  }, cards: {
    "uD112-read": { title: "Read the tree", lesson: "D1.12", concepts: ["expression-read"], kind: "predict",
      vary: function (r, n) {
        var a = 1 + r(9), b = 2 + r(8);
        var f = pick(r, ["n * " + a + " + " + b, "n + " + a + " * n", "(n + " + a + ") * " + b, "(n - " + a + ") / " + b, "n * n - " + b]);
        var q = [["NodeType", "top.NodeType"], ["Left", "top.Left"], ["Right", "top.Right"]], i = n % 3, j = (i + 1) % 3;
        return { prompt: "What does this print?", label: q[i][0] + " and " + q[j][0], params: [],
          src: "using System.Linq.Expressions;\n\nExpression<Func<int, int>> e = n => " + f + ";\nvar top = (BinaryExpression)e.Body;\nConsole.WriteLine(" + q[i][1] + ");\nConsole.WriteLine(" + q[j][1] + ");",
          hint: "The operation that happens last is at the top. A tree prints every bracket." };
      } },
    "uD112-translate": { title: "What does the translator say?", lesson: "D1.12", concepts: ["expression-translate"], kind: "predict",
      vary: function (r, n) {
        var a = 10 + r(50), b = 60 + r(40), prop = pick(r, ["Age", "Mark", "Hours"]);
        var body = pick(r, ["p." + prop + " > " + a + " && p." + prop + " < " + b, "p." + prop + " < " + a + " || p." + prop + " > " + b, "p." + prop + " > " + a + " && (p.On || p." + prop + " < " + b + ")", "p.On && p." + prop + " < " + b]);
        var odd = n % 3 === 0 ? "[" : "(", end = odd === "[" ? "]" : ")", word = n % 2 ? "and" : "AND", or = n % 2 ? "or" : "OR";
        return { prompt: "What does this print?", label: "brackets " + odd + end + ", " + word, params: [],
          src: "using System.Linq.Expressions;\n\nExpression<Func<P, bool>> e = p => " + body + ";\nConsole.WriteLine(Text(e.Body));\n\nstatic string Text(Expression e) => e switch\n{\n    BinaryExpression { NodeType: ExpressionType.AndAlso } b => $\"" + odd + "{Text(b.Left)} " + word + " {Text(b.Right)}" + end + "\",\n    BinaryExpression { NodeType: ExpressionType.OrElse } b => $\"" + odd + "{Text(b.Left)} " + or + " {Text(b.Right)}" + end + "\",\n    BinaryExpression { NodeType: ExpressionType.GreaterThan } b => $\"{Text(b.Left)} over {Text(b.Right)}\",\n    BinaryExpression b => $\"{Text(b.Left)} under {Text(b.Right)}\",\n    MemberExpression m => m.Member.Name.ToLowerInvariant(),\n    ConstantExpression c => $\"{c.Value}\",\n    _ => \"?\"\n};\n\nrecord P(int " + prop + ", bool On);",
          hint: "Start at the operator that happens last, and put the text of each side in its place." };
      } },
    "uD112-build": { title: "Build it by hand", lesson: "D1.12", concepts: ["expression-build"], kind: "write",
      vary: function (r, n) {
        var a = 1 + r(9), b = 2 + r(8), v = "xyzn"[r(4)];
        var j = [["(" + v + " + " + a + ") * " + b, "((" + v + " + " + a + ") * " + b + ")", "Expression.Multiply(Expression.Add(p, Expression.Constant(" + a + ")), Expression.Constant(" + b + "))", function (x) { return (x + a) * b; }],
          [v + " * " + v + " - " + a, "((" + v + " * " + v + ") - " + a + ")", "Expression.Subtract(Expression.Multiply(p, p), Expression.Constant(" + a + "))", function (x) { return x * x - a; }],
          [a + " - " + v + " * " + b, "(" + a + " - (" + v + " * " + b + "))", "Expression.Subtract(Expression.Constant(" + a + "), Expression.Multiply(p, Expression.Constant(" + b + ")))", function (x) { return a - x * b; }]][n % 3];
        var starter = "using System.Linq.Expressions;\n\nExpression<Func<int, int>> f = Build();\nConsole.WriteLine(f);\nConsole.WriteLine(f.Compile()(int.Parse(Console.ReadLine() ?? \"0\")));\n";
        return { prompt: "Write `static Expression<Func<int, int>> Build()`. It returns the tree for `" + v + " => " + j[0] + "`, made with the methods of `Expression`. Do not write that lambda.", label: v + " => " + j[0], params: [v, String(a)], starter: starter,
          cases: [2 + r(5), 0, -1].map(function (x) { return { stdin: String(x), out: v + " => " + j[1] + "\n" + j[3](x) }; }),
          rules: [{ id: "build", test: function (s) { return /Expression\s*\.\s*Parameter\s*\(/.test(s) && !new RegExp("=>\\s*" + v + "\\s*=>|return\\s+\\(?" + v + "\\)?\\s*=>").test(s); }, msg: "Start from Expression.Parameter, and write no lambda." }],
          hint: "One Expression.Parameter(typeof(int), \"" + v + "\") in a variable. Then the operations from the inside out, and Expression.Lambda<Func<int, int>>(body, parameter).",
          answer: starter + "\nstatic Expression<Func<int, int>> Build()\n{\n    ParameterExpression p = Expression.Parameter(typeof(int), \"" + v + "\");\n    return Expression.Lambda<Func<int, int>>(" + j[2] + ", p);\n}" };
      } },
    "uD112-visitor": { title: "Change the tree", lesson: "D1.12", concepts: ["expression-visitor"], kind: "write",
      vary: function (r, n) {
        var k = 2 + r(8), a = 1 + r(9), b = 1 + r(9), v = [["Scale", "each constant is multiplied by " + k, "(int)node.Value! * " + k, function (c) { return c * k; }], ["Shift", "each constant has " + k + " added to it", "(int)node.Value! + " + k, function (c) { return c + k; }], ["Set", "each constant is replaced by " + k, k, function () { return k; }]][n % 3];
        var t = pick(r, [["n => n * " + a + " + " + b, function (c) { return "((n * " + c(a) + ") + " + c(b) + ")"; }], ["n => (n + " + a + ") * (n - " + b + ")", function (c) { return "((n + " + c(a) + ") * (n - " + c(b) + "))"; }]]);
        var same = function (c) { return c; };
        var starter = "using System.Linq.Expressions;\n\nExpression<Func<int, int>> e = " + t[0] + ";\nConsole.WriteLine(new " + v[0] + "().Visit(e.Body));\nConsole.WriteLine(e.Body);\n";
        return { prompt: "Write a class `" + v[0] + "`, an `ExpressionVisitor`, that makes a new tree in which " + v[1] + ". The constants are all `int`.", label: v[0] + " by a visitor", params: [v[0], String(k)], starter: starter,
          cases: [{ stdin: "", out: t[1](v[3]) + "\n" + t[1](same) }],
          rules: [{ id: "visitor", test: function (s) { return /class\s+\w+\s*(\([^)]*\))?\s*:\s*ExpressionVisitor/.test(s) && /override\s+Expression\s+Visit/.test(s); }, msg: "Derive from ExpressionVisitor and override one of its Visit methods." }],
          hint: "protected override Expression VisitConstant(ConstantExpression node) returns the node that takes its place: Expression.Constant(…).",
          answer: starter + "\nclass " + v[0] + " : ExpressionVisitor\n{\n    protected override Expression VisitConstant(ConstantExpression node) => Expression.Constant(" + v[2] + ");\n}" };
      } }
  } });

  /* ================================================================
     D1.13 Source generators, a taste
     ================================================================ */
  K.add({ concepts: {
    "generated-half": { name: "Your half and the generated half", lesson: "D1.13", about: "partial classes, methods and properties: one type in two files" },
    "generator-output": { name: "Writing code as text", lesson: "D1.13", about: "facts about a type go in, a C# file comes out" },
    "generator-steps": { name: "When a generator runs again", lesson: "D1.13", about: "only when the facts it took from your code have changed" },
    "generated-or-reflected": { name: "Generator or reflection?", lesson: "D1.13", about: "work done once in the build, or each time the program runs" }
  } });
  lesson("D1.13", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "`Describe` in D1.11 prints any object. It pays for that while the program runs: it looks properties up by name and boxes their values, and in a trimmed app it may find nothing.",
        "Written by hand, `$\"Title = {Title}, Pages = {Pages}\"` is fast and checked by the compiler. But forty classes need forty of them, and one is always out of date.",
        "A **source generator** writes them for you. It is a small program that the **compiler** runs during the build. It reads your code and adds more C# files to it."
      ] },
      page("Core idea"),
      { ul: [
        "This is `Program.cs` in a project that uses a generator. `Describe` is not written anywhere in it."
      ] },
      cs("Program.cs: what you write", C`var book = new Book { Title = "Dune", Pages = 412 };
Console.WriteLine(book.Describe());

[Describe]
partial class Book
{
    public string Title { get; init; } = "";
    public int Pages { get; init; }
}`),
      cs("Book.g.cs: what the generator wrote, in a real build", C`partial class Book
{
    public string Describe() => $"Title = {Title}, Pages = {Pages}";
}`),
      { ul: [
        "`partial` means: this class may have more parts, in other files. The compiler joins them into **one** class. That is how generated code gets inside yours.",
        "The generated file is ordinary C#. You can read it, and step into it with the debugger. It ends in `.g.cs` by custom.",
        "A generator cannot run in this app, since it lives inside the compiler of a real build. In this lesson the programs you can run have the generated half **written by hand**, below the line that names its file."
      ] },
      run("halves", "the same two halves in one file", C`var book = new Book { Title = "Dune", Pages = 412 };
Console.WriteLine(book.Describe());

partial class Book
{
    public string Title { get; init; } = "";
    public int Pages { get; init; }
}

// ---- Book.g.cs ----
partial class Book
{
    public string Describe() => $"Title = {Title}, Pages = {Pages}";
}`),
      page("Rules"),
      { table: { head: ["A source generator", ""], rows: [
        ["can read your code, with the types worked out", "names, members, attributes, constants"],
        ["can read other files that the project hands it", "a list of colours in JSON, for instance"],
        ["can **add** C# files", "the only thing it produces"],
        ["cannot change or remove your code", "which is why your class must say `partial`"],
        ["cannot see what another generator wrote", "each gets the same code, in no fixed order"],
        ["cannot know a value from the running program", "it has finished before the program starts"]
      ] } },
      { h: "Partial members" },
      run("partial", "one half says what it is, the other says what it does", C`var song = new Song();
song.Changed += name => Console.WriteLine($"{name} changed");
song.Title = "Theme";
song.Title = "Theme";
song.Rename("Outro");

partial class Song
{
    public event Action<string>? Changed;
    public partial string Title { get; set; }

    public void Rename(string title)
    {
        OnRenaming(title);
        Title = title;
    }
    partial void OnRenaming(string title);
}

// ---- Song.g.cs ----
partial class Song
{
    public partial string Title
    {
        get => field ?? "";
        set
        {
            if (field == value) return;
            field = value;
            Changed?.Invoke(nameof(Title));
        }
    }
}`),
      { ul: [
        "A **partial property** (C# 13) or a partial method with an access word such as `public` **must** be written in the other half. If it is not, the error is CS8795 for a method and CS9248 for a property.",
        "A partial method that is `void`, with no access word, **may** be left out. Then the call disappears too: `OnRenaming` was never written, and nothing happens. Generators leave such hooks for you to fill in.",
        "`field` is the hidden field of the property (C# 14). The halves of a member must agree in types and access words."
      ] },
      page("Variations"),
      { h: "The whole generator" },
      { ul: [ "This is all of it: the one that wrote `Book.g.cs`. It was built with .NET 10 and the package `Microsoft.CodeAnalysis.CSharp` 5.0.0." ] },
      cs("DescribeGenerator.cs", C`using System.Linq;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp.Syntax;

[Generator]
public sealed class DescribeGenerator : IIncrementalGenerator
{
    public void Initialize(IncrementalGeneratorInitializationContext context)
    {
        // 1. add the attribute itself, so that [Describe] exists
        context.RegisterPostInitializationOutput(c =>
            c.AddSource("DescribeAttribute.g.cs", "class DescribeAttribute : System.Attribute { }"));

        // 2. find the classes that carry it, and keep the facts we need
        var models = context.SyntaxProvider.ForAttributeWithMetadataName(
            "DescribeAttribute",
            predicate: (node, _) => node is ClassDeclarationSyntax,
            transform: (found, _) => Read((INamedTypeSymbol)found.TargetSymbol));

        // 3. write one file for each
        context.RegisterSourceOutput(models, (c, m) => c.AddSource($"{m.Type}.g.cs", Write(m)));
    }

    static Model Read(INamedTypeSymbol type) =>
        new(type.Name, string.Join(" ", type.GetMembers().OfType<IPropertySymbol>().Select(p => p.Name)));

    static string Write(Model m)
    {
        var parts = m.Properties.Split(' ').Select(p => $"{p} = {{{p}}}");
        return $$"""
            partial class {{m.Type}}
            {
                public string Describe() => $"{{string.Join(", ", parts)}}";
            }
            """;
    }
}

record struct Model(string Type, string Properties);`),
      { ul: [
        "`Initialize` generates nothing. It describes **steps**: find, read, write. The compiler runs the steps it needs.",
        "`INamedTypeSymbol` is the compiler's own description of a type: `GetMembers`, `Name`, attributes. It is much like `Type` in reflection, but the program does not exist yet.",
        "`Read` keeps two strings and lets go of the symbol. *Under the hood* says why."
      ] },
      cs("how the app's project refers to it", C`<ItemGroup>
  <ProjectReference Include="../Gen/Gen.csproj"
                    OutputItemType="Analyzer" ReferenceOutputAssembly="false" />
</ItemGroup>`),
      { ul: [ "A generator is a project of its own, built for `netstandard2.0`. It runs in the build and is not part of the finished app. A NuGet package can bring one too." ] },
      { h: "Writing code with raw strings" },
      run("write", "the Write step alone, as an ordinary program", C`Console.WriteLine(Write("Mug", "Colour", "Ml"));

static string Write(string type, params string[] properties)
{
    var parts = properties.Select(p => $"{p} = {{{p}}}");
    return $$"""
        partial class {{type}}
        {
            public string Describe() => $"{{string.Join(", ", parts)}}";
        }
        """;
}`),
      { ul: [
        "In a `$$\"\"\"…\"\"\"` string a value goes in **two** braces. Single braces are plain text, which C# code is full of.",
        "The spaces in front of the closing `\"\"\"` are taken off every line, so the text can be indented with your code.",
        "In `$\"{p} = {{{p}}}\"` the outer `{{` and `}}` each write one brace, and the middle `{p}` is the value."
      ] },
      { h: "A switch in place of a lookup" },
      run("enum", "an enum's name, as a generator would write it", C`var light = Light.Amber;
string text = "";
Console.WriteLine($"ToString: {(Bytes(() => { text = light.ToString(); }) == 0 ? "nothing" : "allocates")}");
Console.WriteLine($"ToText: {(Bytes(() => { text = light.ToText(); }) == 0 ? "nothing" : "allocates")}");
Console.WriteLine($"{text} {((Light)9).ToText()}");
${BYTES}

enum Light { Red, Amber, Green }

// ---- LightText.g.cs ----
static class LightText
{
    public static string ToText(this Light value) => value switch
    {
        Light.Red => "Red",
        Light.Amber => "Amber",
        Light.Green => "Green",
        _ => value.ToString()
    };
}`),
      { ul: [ "An extension class can be generated for a type that is **not** partial. An enum cannot be." ] },
      { h: "A table of commands" },
      run("table", "D1.11 searched the assembly; here the list is already there", C`foreach (var (name, make) in Commands.All)
{
    Console.Write($"{name}: ");
    make().Run();
}

interface ICommand { void Run(); }
class Bye : ICommand { public void Run() => Console.WriteLine("so long"); }
class Hello : ICommand { public void Run() => Console.WriteLine("good day"); }

// ---- Commands.g.cs ----
static class Commands
{
    public static readonly (string Name, Func<ICommand> Make)[] All =
    [
        ("Bye", () => new Bye()),
        ("Hello", () => new Hello())
    ];
}`),
      { ul: [ "Nothing is searched at start-up. And `new Hello()` is a real use of the class, so a trimmed app keeps it." ] },
      { h: "Generators you already have" },
      cs("two that come with .NET", C`Console.WriteLine(Codes.Room().IsMatch("B12"));
Console.WriteLine(JsonSerializer.Serialize(new Book("Dune", 412), BookJson.Default.Book));

record Book(string Title, int Pages);

static partial class Codes
{
    [GeneratedRegex("^[A-Z][0-9]{2}$")]
    public static partial Regex Room();
}

[JsonSerializable(typeof(Book))]
partial class BookJson : JsonSerializerContext;`),
      cs("from the file that [GeneratedRegex] wrote", C`if ((uint)slice.Length < 3 ||
    !char.IsAsciiLetterUpper(slice[0]) || // Match a character in the set [A-Z].
    !char.IsAsciiDigit(slice[1]) || // Match a character in the set [0-9] exactly 2 times.
    !char.IsAsciiDigit(slice[2]))
{
    return false; // The input didn't match.
}`),
      { ul: [
        "`new Regex(…)` reads its pattern while the program runs. `[GeneratedRegex]` reads it in the build, and a mistake in the pattern becomes a build error.",
        "`BookJson` holds generated code that reads and writes a `Book`, so `System.Text.Json` needs no reflection for it (11.2).",
        "Your editor can open the generated file: go to the implementation of `Room`."
      ] },
      page("Under the hood"),
      { h: "Where it fits in the build" },
      txt("one build, from left to right", C`your files ──> compiler reads them ──> generators ──> extra .g.cs files
     │                                                   │
     └──────────────────> compiled together <────────────┘ ──> App.dll`),
      { ul: [
        "The editor runs generators as well, as you type or save. That is how `book.Describe()` can be suggested before you have built anything. It is also why a generator must be quick.",
        "By default the files stay in memory. `<EmitCompilerGeneratedFiles>true</EmitCompilerGeneratedFiles>` in the project also saves them under `obj/…/generated/`."
      ] },
      { h: "Only when the facts have changed" },
      run("model", "a new model after each edit; most of them equal the last", C`Model last = new("", "");
int written = 0;
foreach (Model now in new Model[] { new("Book", "Title Pages"), new("Book", "Title Pages"), new("Book", "Title Pages Price") })
{
    if (now == last) { Console.WriteLine("same facts: keep the file"); continue; }
    last = now;
    written++;
    Console.WriteLine($"write {now.Type}.g.cs with {now.Properties}");
}
Console.WriteLine($"{written} written");

record struct Model(string Type, string Properties);`),
      { ul: [
        "**Incremental** means: after a change the compiler runs `Read` again only where it might matter, and compares the new model with the last one by `Equals`. If they are equal, it keeps the old file.",
        "So a model must be small and compare **by value**: a record of strings and numbers. A symbol or a piece of syntax would be different each time.",
        "The older interface `ISourceGenerator` is deprecated. New generators implement `IIncrementalGenerator`."
      ] },
      page("Pitfalls"),
      { h: "The class is not partial — CS0260" },
      run("pit-partial", "two classes called Book, and only one is willing to share", C`Console.WriteLine(new Book().Describe());

class Book { public string Title => "Dune"; }

// ---- Book.g.cs ----
partial class Book { public string Describe() => $"Title = {Title}"; }`),
      "Write `partial class Book`. If the class sits inside another one, the outer class must be partial too.",
      { h: "Nobody wrote the other half — CS8795" },
      run("pit-missing", "a promise with nothing behind it", C`Console.WriteLine(Codes.Rule());

static partial class Codes
{
    public static partial string Rule();
}`),
      "With `[GeneratedRegex]` this means that the generator did not run or refused: the attribute is missing, the generator is not referenced, or there is another error further up. Read the **first** error, not this one.",
      { h: "You wrote it as well — CS0111" },
      run("pit-twice", "the generated member meets one of the same name", C`Console.WriteLine("never built");

partial class Book { public string Describe() => "mine"; }

// ---- Book.g.cs ----
partial class Book { public string Describe() => "generated"; }`),
      "A generator can only add, so it cannot step aside by itself. A good one looks first, and leaves out what you have written.",
      { h: "A model that is never equal" },
      run("pit-array", "an array compares by reference, even inside a record", C`var before = new Model("Book", ["Title", "Pages"]);
var after = new Model("Book", ["Title", "Pages"]);
Console.WriteLine(before == after ? "keep the file" : "write it again");

record Model(string Type, string[] Properties);`),
      "It works, and it is slow: the file is written again after every edit. Join the names into one string, or compare the items yourself (D1.5, *Same items, not equal*).",
      { h: "A value that the generator never saw — SwitchExpressionException" },
      run("pit-value", "the switch was complete when it was written", C`Console.WriteLine(Light.Red.ToText());
Console.WriteLine(((Light)7).ToText());

enum Light { Red, Green }

// ---- LightText.g.cs ----
static class LightText
{
    public static string ToText(this Light value) => value switch
    {
        Light.Red => "Red",
        Light.Green => "Green"
    };
}`),
      "Generated code still meets values from the running program. An enum may hold any number, so the last arm should be `_ => value.ToString()`.",
      page("Choosing"),
      { table: { head: ["", "Reflection", "Compiled tree (D1.12)", "Source generator"], rows: [
        ["Works out the members", "each time, or once if you keep them", "once, while running", "in the build"],
        ["Cost of a call", "high, and boxes", "close to normal code", "normal code"],
        ["Types from a plug-in or a file", "yes", "yes", "no: only what is compiled with it"],
        ["Trimmed and Native AOT apps", "needs care", "interpreted, needs care", "yes"],
        ["A mistake shows", "while running", "while running", "in the build"],
        ["Work to write one", "a few lines", "a page", "a project of its own"]
      ] } },
      { ul: [
        "First **use** the generators that exist: regex, JSON, logging, and the MVVM one of T2.9.",
        "Write one when many types need the same dull code, and it must be fast or trimmed. For three classes, write the code by hand."
      ] },
      page("Connections"),
      { ul: [
        "**Back:** 7.5 one type, one file, which `partial` relaxes; D1.5 value equality; D1.11 reflection; D1.12 compiled getters; 5.8 regular expressions.",
        "**Next:** 11.2 JSON; T2.9 `[ObservableProperty]`, which writes a property like *Song.Title* above.",
        "**AQA:** 4.6.3.1 types of program translator: a compiler translates source code before the program runs. A generator is a step inside it."
      ] },
      page("Good practice"),
      { ul: [
        "Read the generated file once. It is part of your program, and it is the best way to learn what a generator does.",
        "Do not edit a `.g.cs` file: the next build writes it again.",
        "Start a generator from the code you want. Write it by hand for one class, test that, and only then turn it into text.",
        "Keep `Read` and `Write` apart. `Write` takes facts and returns a string, so it can be tested with no compiler at all."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Write the generated half*, *A generator's Write step* and *Has anything changed?*." ] },
      page("Quick reference"),
      run("qr", "your half, the generated half", C`Console.WriteLine($"{new Point { X = 3 }} {Point.Members}");

partial class Point
{
    public int X { get; init; }
    public static partial string Members { get; }
}

// ---- Point.g.cs ----
partial class Point
{
    public static partial string Members => "X";
    public override string ToString() => $"X = {X}";
}`),
      { ul: [
        "Your half: `[Attribute] partial class X`. The generated half: `X.g.cs`.",
        "`[GeneratedRegex(\"…\")] static partial Regex Name();` · `[JsonSerializable(typeof(X))] partial class C : JsonSerializerContext;`",
        "A generator: `[Generator] class G : IIncrementalGenerator`, with find, read, write.",
        "It only adds. It runs in the build. Its model compares by value."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0260", "your class does not say `partial`", "Pitfalls"],
        ["CS8795, or CS9248 for a property", "the generated half is missing", "Pitfalls"],
        ["CS0111", "both halves wrote the same member", "Pitfalls"],
        ["SwitchExpressionException", "generated code met a value it has no arm for", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var d = new Door();
d.Open();
Console.WriteLine(d.Log);

partial class Door
{
    public string Log { get; private set; } = "";
    public void Open() { BeforeOpen(); Log += "open"; AfterOpen(); }
    partial void BeforeOpen();
    partial void AfterOpen();
}

partial class Door
{
    partial void AfterOpen() => Log += "!";
}`, why: "BeforeOpen was never written, so the compiler leaves its call out. AfterOpen was, and it runs.", concepts: ["generated-half"] },
        { id: "p2", src: C`var a = new Facts("Book", "Title Pages");
var b = new Facts("Book", "Title " + "Pages");
var c = new Listed("Book", ["Title"]);
var d = c with { };
var e = new Listed("Book", ["Title"]);
Console.WriteLine($"{a == b} {c == d} {c == e}");

record Facts(string Type, string Names);
record Listed(string Type, string[] Names);`, why: "Strings compare by content. An array compares by reference: d shares c's array, and e has another one.", concepts: ["generator-steps"] },
        { id: "p3", src: C`string name = "Size";
Console.WriteLine($$"""
    if ({{name}} > 0) { Show($"{{{name}}}"); }
    """);`, why: "Two braces hold a value. With three, the outermost one on each side is ordinary text.", concepts: ["generator-output"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that the class accepts its generated half.", src: C`Console.WriteLine(new Mug { Ml = 300 }.Describe());

@@ class Mug { public int Ml { get; init; } }

// ---- Mug.g.cs ----
partial class Mug { public string Describe() => $"Ml = {Ml}"; }`, out: "Ml = 300", answer: "partial", concepts: ["generated-half"] },
        { id: "f2", q: "Fill the gap so that the text is a line of C#: case Red: return 1;", src: C`string name = "Red";
int points = 1;
Console.WriteLine($$"""case @@: return {{points}};""");`, out: "case Red: return 1;", answer: "{{name}}", concepts: ["generator-output"] }
      ],
      bug: [
        { id: "b1", q: "The facts are the same twice, so it should write the file once: 1.", src: C`Model? last = null;
int written = 0;
foreach (string source in new[] { "Title Pages", "Title Pages" })
{
    var now = new Model("Book", source.Split(' '));
    if (now != last) written++;
    last = now;
}
Console.WriteLine(written);

record Model(string Type, string[] Names);`, out: "1", fixedText: "prints 1", why: "Each Split gives another array, and arrays compare by reference. Keep the names in one string: Model(string Type, string Names).", concepts: ["generator-steps"] },
        { id: "b2", q: "The class was renamed from Cup to Mug, and the text in the generated half was not. A generator would have kept up. It should print Mug: 300.", src: C`Console.WriteLine(new Mug(300).Describe());

partial class Mug(int ml) { public int Ml => ml; }

// ---- written by hand, long ago ----
partial class Mug { public string Describe() => $"Cup: {Ml}"; }`, out: "Mug: 300", fixedText: "prints Mug: 300", why: "Write nameof(Mug), so that a rename reaches it. Generated code is made again from the real name in each build.", concepts: ["generated-or-reflected"] }
      ]
    },
    flashcards: [
      ["What is a source generator?", "A program that the compiler runs during the build. It reads your code and adds C# files to it."],
      ["Can a source generator change a method you wrote?", "No. It can only add files."],
      ["What does `partial` do for a class?", "It lets one class be written in several parts, which the compiler joins into one."],
      ["What happens to the call of a partial void method that nobody wrote?", "The compiler leaves the call out. This works only without an access word such as public."],
      ["The compiler says your `[GeneratedRegex]` partial method has no body. What is the usual cause?", "The generator did not write its half: look for the first error, or for a missing reference."],
      ["Why must a generator's model compare by value?", "The compiler compares it with the last one. If they are equal, the old file is kept and no work is done."],
      ["What does a source generator know about values in the running program?", "Nothing. It has finished before the program starts."],
      ["When is reflection still the right choice?", "For types that are not known when you build, such as those of a plug-in."],
      ["How do you write a value inside a `$$\"\"\"` string?", "In two braces: `{{name}}`. Single braces are plain text."],
      ["What is `BookJson.Default.Book` for?", "It hands System.Text.Json generated code for Book, so that no reflection is needed."]
    ],
    quiz: [
      { q: "When does the code of a source generator run?", opts: ["when the app starts", "in the build and the editor", "at the first call", "when a type is loaded"], ans: 1, why: "The compiler runs it, also while you type. The finished app holds only what it wrote." },
      { q: "A generator should add a method to `class Order`, which is not partial. What can it do?", opts: ["add the word partial to it", "write a second class Order", "generate an extension method", "replace the file"], ans: 2, why: "It can only add files. An extension method lives in a class of its own, so Order need not be partial." },
      { q: "Your app loads plug-ins from a folder and lists their commands. Which tool finds the commands?", opts: ["a source generator", "a partial class", "a generic constraint", "reflection"], ans: 3, why: "The plug-ins do not exist when the app is built, so only code that looks while running can find them." },
      { q: "`record Model(string Name, string[] Members)` is a generator's model. What is wrong with it?", opts: ["it is never equal to the last one", "a record cannot hold an array", "it must be a struct", "it has no attribute"], ans: 0, why: "The array compares by reference, so each change in the editor looks like new facts and the file is written again." },
      { q: "What is the main reason that generated JSON code suits a trimmed app?", opts: ["it is shorter than reflection", "it needs no attributes at all", "it names each member in real code", "it is loaded from another file"], ans: 2, why: "The trimmer keeps what the code visibly uses. A property found only by a name in a string looks unused." }
    ]
  });
  K.add({ tasks: {
    "D1.13-half": { lesson: "D1.13", title: "Write the generated half", tier: "core", minutes: 20, concepts: ["generated-half", "generated-or-reflected"],
      statement: ["Be the generator. `Book` and `Mug` in the starter each promise a static property `Header` and a method `ToCsv()`. Below the line, write the other half of each class.", "`Header` is the property names, joined by commas. `ToCsv()` gives the values in the same order: a text in double quotes, a number as it is, a `bool` as `1` or `0`. The code must be plain and direct: no reflection and no loop.", "The starter compares your work with a version that uses reflection, and says whether they agree."],
      starter: C`string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    if (p[0] == "book") Show(new Book { Title = p[1], Pages = int.Parse(p[2]) }, Book.Header, b => b.ToCsv());
    else Show(new Mug { Colour = p[1], Ml = int.Parse(p[2]), Full = p[3] == "full" }, Mug.Header, m => m.ToCsv());
}

static void Show<T>(T thing, string header, Func<T, string> toCsv)
{
    var values = typeof(T).GetProperties().Where(p => p.GetMethod!.IsStatic == false).ToList();
    string slowHeader = string.Join(",", values.Select(p => p.Name));
    string slow = string.Join(",", values.Select(p => p.GetValue(thing) switch { string s => $"\"{s}\"", bool on => on ? "1" : "0", var v => $"{v}" }));
    Console.WriteLine($"{header} | {toCsv(thing)} | {(header == slowHeader && toCsv(thing) == slow ? "agrees" : "differs")}");
}

partial class Book
{
    public string Title { get; init; } = "";
    public int Pages { get; init; }
    public static partial string Header { get; }
    public partial string ToCsv();
}

partial class Mug
{
    public string Colour { get; init; } = "";
    public int Ml { get; init; }
    public bool Full { get; init; }
    public static partial string Header { get; }
    public partial string ToCsv();
}

// ---- generated ----
`,
      examples: [{ stdin: "book Dune 412\nmug red 300 full", out: "Title,Pages | \"Dune\",412 | agrees\nColour,Ml,Full | \"red\",300,1 | agrees" }],
      hidden: [{ stdin: "mug blue 0 empty", out: "Colour,Ml,Full | \"blue\",0,0 | agrees" }, { stdin: "book A -1\nbook B 2", out: "Title,Pages | \"A\",-1 | agrees\nTitle,Pages | \"B\",2 | agrees" }],
      rules: [{ id: "direct", test: function (s) { var g = s.split("// ---- generated ----")[1]; return g != null && !/GetProperties|GetProperty|GetValue|GetType|foreach|\bfor\s*\(|\bSelect\s*\(/.test(g); }, msg: "Keep the line // ---- generated ----, and below it write plain code: no reflection, no loop." }, uses(/partial\s+string\s+ToCsv\s*\(\s*\)\s*(=>|\{)/, "Write ToCsv in the second half.", "half")],
      hints: ["The second half starts with partial class Book { … } and repeats each promise, now with a body.", "public static partial string Header => \"Title,Pages\";", "public partial string ToCsv() => $\"\\\"{Title}\\\",{Pages}\"; and for the bool {(Full ? 1 : 0)}."],
      answer: C`string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    if (p[0] == "book") Show(new Book { Title = p[1], Pages = int.Parse(p[2]) }, Book.Header, b => b.ToCsv());
    else Show(new Mug { Colour = p[1], Ml = int.Parse(p[2]), Full = p[3] == "full" }, Mug.Header, m => m.ToCsv());
}

static void Show<T>(T thing, string header, Func<T, string> toCsv)
{
    var values = typeof(T).GetProperties().Where(p => p.GetMethod!.IsStatic == false).ToList();
    string slowHeader = string.Join(",", values.Select(p => p.Name));
    string slow = string.Join(",", values.Select(p => p.GetValue(thing) switch { string s => $"\"{s}\"", bool on => on ? "1" : "0", var v => $"{v}" }));
    Console.WriteLine($"{header} | {toCsv(thing)} | {(header == slowHeader && toCsv(thing) == slow ? "agrees" : "differs")}");
}

partial class Book
{
    public string Title { get; init; } = "";
    public int Pages { get; init; }
    public static partial string Header { get; }
    public partial string ToCsv();
}

partial class Mug
{
    public string Colour { get; init; } = "";
    public int Ml { get; init; }
    public bool Full { get; init; }
    public static partial string Header { get; }
    public partial string ToCsv();
}

// ---- generated ----
partial class Book
{
    public static partial string Header => "Title,Pages";
    public partial string ToCsv() => $"\"{Title}\",{Pages}";
}

partial class Mug
{
    public static partial string Header => "Colour,Ml,Full";
    public partial string ToCsv() => $"\"{Colour}\",{Ml},{(Full ? 1 : 0)}";
}` },
    "D1.13-write": { lesson: "D1.13", title: "A generator's Write step", tier: "core", minutes: 25, concepts: ["generator-output"],
      statement: ["Each line describes an enum or a class, and your program prints the C# that a generator would write for it.", "For `enum Light Red Green` print a class `LightText` with an extension method `ToText`, as in the first example: one arm for each name, and a last arm that falls back to `ToString()`.", "For `class Book Title Pages` print the half with `Describe()`, as in the second example. Print an empty line **between** two results. Stop at an empty line. Indent with four spaces."],
      starter: C`string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    string kind = p[0], type = p[1];
    string[] names = p[2..];
}
`,
      examples: [
        { stdin: "enum Light Red Green", out: "static class LightText\n{\n    public static string ToText(this Light value) => value switch\n    {\n        Light.Red => \"Red\",\n        Light.Green => \"Green\",\n        _ => value.ToString()\n    };\n}" },
        { stdin: "class Book Title Pages", out: "partial class Book\n{\n    public string Describe() => $\"Title = {Title}, Pages = {Pages}\";\n}" }
      ],
      hidden: [{ stdin: "class Mug Ml\nenum Size S", out: "partial class Mug\n{\n    public string Describe() => $\"Ml = {Ml}\";\n}\n\nstatic class SizeText\n{\n    public static string ToText(this Size value) => value switch\n    {\n        Size.S => \"S\",\n        _ => value.ToString()\n    };\n}" }],
      hints: ["Give each kind its own method that returns the whole text. Join the results with \"\\n\\n\", or print an empty line before every result but the first.", "Class: return $$\"\"\" … \"\"\" with {{type}}, and {{string.Join(\", \", names.Select(n => $\"{n} = {{{n}}}\"))}} inside the quotes.", "Enum: make the arms first: string.Join(\"\\n\", names.Select(n => $\"        {type}.{n} => \\\"{n}\\\",\")). Put them into the raw string at the start of a line of their own; or use a StringBuilder and AppendLine."],
      answer: C`bool first = true;
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    string kind = p[0], type = p[1];
    string[] names = p[2..];
    if (!first) Console.WriteLine();
    first = false;
    Console.WriteLine(kind == "enum" ? EnumText(type, names) : ClassText(type, names));
}

static string EnumText(string type, string[] names)
{
    string arms = string.Join("\n", names.Select(n => $"        {type}.{n} => \"{n}\","));
    return $$"""
        static class {{type}}Text
        {
            public static string ToText(this {{type}} value) => value switch
            {
        {{arms}}
                _ => value.ToString()
            };
        }
        """;
}

static string ClassText(string type, string[] names) => $$"""
    partial class {{type}}
    {
        public string Describe() => $"{{string.Join(", ", names.Select(n => $"{n} = {{{n}}}"))}}";
    }
    """;` },
    "D1.13-steps": { lesson: "D1.13", title: "Has anything changed?", tier: "stretch", minutes: 25, concepts: ["generator-steps"],
      statement: ["Play the compiler's part. Each line is a class as it stands after one more edit, such as `[Describe] Book: Title, Pages // the main one`. Go through a generator's three steps.", "**Find:** only a class that starts with `[Describe]` counts. **Read:** make a model, a record of the name and the properties, that ignores spaces and everything from `//` on. **Write:** compare it with the last model of the same class.", "Print `write NAME.g.cs` when there is none yet or it differs, `keep NAME.g.cs` when it is equal, `remove NAME.g.cs` when a class that has a file has lost its attribute, and `skip NAME` when there is no attribute and no file. The order of the properties matters. Stop at an empty line, and print `N written`."],
      starter: C`string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
}
`,
      examples: [{ stdin: "[Describe] Book: Title, Pages\n[Describe] Book:  Title,Pages // the main one\n[Describe] Book: Title, Pages, Price\nMug: Ml\nBook: Title", out: "write Book.g.cs\nkeep Book.g.cs\nwrite Book.g.cs\nskip Mug\nremove Book.g.cs\n2 written" }],
      hidden: [{ stdin: "[Describe] A: X, Y\n[Describe] A: Y, X\n[Describe] B: X, Y\n[Describe] A: Y, X", out: "write A.g.cs\nwrite A.g.cs\nwrite B.g.cs\nkeep A.g.cs\n3 written" }, { stdin: "[Describe] A: X\nA: X\nA: X\n[Describe] A: X", out: "write A.g.cs\nremove A.g.cs\nskip A\nwrite A.g.cs\n2 written" }],
      rules: [uses(/\brecord\b/, "Make the model a record, so that it compares by value.")],
      hints: ["Cut the comment off first: line.Split(\"//\")[0]. Then the attribute, then Split(':').", "record Model(string Type, string Properties); with the names joined into one string: string.Join(\" \", list.Split(',', StringSplitOptions.TrimEntries)).", "A Dictionary<string, Model> holds the last model of each class. files.TryGetValue(name, out var last) && last == now means keep. Remove the entry when the attribute has gone."],
      answer: C`const string Mark = "[Describe]";
var files = new Dictionary<string, Model>();
int written = 0;
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string code = line.Split("//")[0].Trim();
    bool marked = code.StartsWith(Mark);
    if (marked) code = code[Mark.Length..];
    string[] halves = code.Split(':', StringSplitOptions.TrimEntries);
    string name = halves[0];

    if (!marked)
    {
        Console.WriteLine(files.Remove(name) ? $"remove {name}.g.cs" : $"skip {name}");
        continue;
    }
    var now = new Model(name, string.Join(" ", halves[1].Split(',', StringSplitOptions.TrimEntries)));
    if (files.TryGetValue(name, out Model? last) && last == now)
    {
        Console.WriteLine($"keep {name}.g.cs");
        continue;
    }
    files[name] = now;
    written++;
    Console.WriteLine($"write {name}.g.cs");
}
Console.WriteLine($"{written} written");

record Model(string Type, string Properties);` }
  }, cards: {
    "uD113-half": { title: "Write the missing half", lesson: "D1.13", concepts: ["generated-half"], kind: "write",
      vary: function (r, n) {
        var c = pick(r, ["Lamp", "Tent", "Kite"]), k = 2 + r(8), j = n % 3;
        var v = [["a partial method", "public partial int Twice(int n);", "`Twice` returns n times " + k, "public partial int Twice(int n) => n * " + k + ";", "x.Twice(int.Parse(Console.ReadLine() ?? \"0\"))", function (x) { return x * k; }],
          ["a partial property", "public partial int Size { get; }", "`Size` is always " + k + " more than `Base`", "public partial int Size => Base + " + k + ";", "x.Size", function (x) { return x + k; }],
          ["a static partial method", "public static partial string Name(int n);", "`Name` returns the class's name, a hyphen and n + " + k + ", such as `" + c + "-" + (k + 1) + "`", "public static partial string Name(int n) => $\"" + c + "-{n + " + k + "}\";", c + ".Name(int.Parse(Console.ReadLine() ?? \"0\"))", function (x) { return c + "-" + (x + k); }]][j];
        var starter = (j === 2 ? "" : "var x = new " + c + "();\n") + (j === 1 ? "x.Base = int.Parse(Console.ReadLine() ?? \"0\");\n" : "") + "Console.WriteLine(" + v[4] + ");\n\npartial class " + c + "\n{\n" + (j === 1 ? "    public int Base { get; set; }\n" : "") + "    " + v[1] + "\n}\n";
        return { prompt: "Be the generator: write the other half of `" + c + "`. " + v[2] + ". Leave the first half as it is.", label: v[0], params: [c, String(k)], starter: starter,
          cases: [1, 0, 5 + r(9)].map(function (x) { return { stdin: String(x), out: String(v[5](x)) }; }),
          rules: [{ id: "half", test: function (s) { return (s.match(new RegExp("partial\\s+class\\s+" + c + "\\b", "g")) || []).length === 2; }, msg: "Keep the first partial class, and write a second one." }],
          hint: "partial class " + c + " { … } with the same line as in the first half, and a body in place of the semicolon.",
          answer: starter + "\n// ---- " + c + ".g.cs ----\npartial class " + c + "\n{\n    " + v[3] + "\n}" };
      } },
    "uD113-output": { title: "What code does it write?", lesson: "D1.13", concepts: ["generator-output"], kind: "predict",
      vary: function (r, n) {
        var t = pick(r, ["Book", "Mug", "Tent"]), a = pick(r, ["Size", "Name", "Price"]), b = pick(r, ["Colour", "Weight", "Year"]);
        var f = [["one line for each name", "foreach (string n in names)\n    Console.WriteLine($$\"\"\"public int {{n}} { get; set; } // {{type}}\"\"\");"],
          ["text that is itself interpolated", "Console.WriteLine($$\"\"\"\n    string Show() => $\"{{type}}: {{{names[0]}}}\";\n    \"\"\");"],
          ["arms joined with a comma", "string arms = string.Join(\", \", names.Select(n => $\"{type}.{n} => {n.Length}\"));\nConsole.WriteLine($$\"\"\"int Length({{type}} x) => x switch { {{arms}} };\"\"\");"],
          ["escaped braces", "Console.WriteLine(string.Join(\" \", names.Select(n => $\"{n} = {{{n}}}\")));"]][n % 4];
        return { prompt: "What does this print?", label: f[0], params: [],
          src: "string type = \"" + t + "\";\nstring[] names = [\"" + a + "\", \"" + b + "\"];\n" + f[1],
          hint: "After $$, two braces hold a value and one brace is text. After a single $, one brace holds a value and two make a brace." };
      } },
    "uD113-steps": { title: "How many files are written?", lesson: "D1.13", concepts: ["generator-steps"], kind: "predict",
      vary: function (r, n) {
        var arr = n % 2 === 0, x = ["Title", "Pages", "Price"], e = [x[0]], list = [];
        for (var i = 0; i < 4; i++) { if (i && r(2)) e = e.length > 2 ? [x[r(3)]] : e.concat([x[e.length]]); list.push("\"" + e.join(" ") + "\""); }
        return { prompt: "What does this print?", label: arr ? "names in an array" : "names in one string", params: [],
          src: "Model? last = null;\nint written = 0, kept = 0;\nforeach (string names in new[] { " + list.join(", ") + " })\n{\n    var now = new Model(\"Book\", names" + (arr ? ".Split(' ')" : "") + ");\n    if (now == last) kept++; else written++;\n    last = now;\n}\nConsole.WriteLine($\"{written} written, {kept} kept\");\n\nrecord Model(string Type, string" + (arr ? "[]" : "") + " Names);",
          hint: "A record compares its members. Two strings with the same text are equal. Two arrays are equal only if they are the same array." };
      } },
    "uD113-cost": { title: "Which way allocates?", lesson: "D1.13", concepts: ["generated-or-reflected"], kind: "predict",
      vary: function (r, n) {
        var k = 100 + r(400), ways = [["written out", "sum += mug.Ml;"], ["GetValue", "sum += (int)ml.GetValue(mug)!;"], ["the enum's ToString", "text = size.ToString();"], ["a generated switch", "text = size.ToText();"]];
        var a = n % 4, b = (a + 1 + r(3)) % 4, go = function (w) { return "Console.WriteLine($\"" + w[0] + ": {(Bytes(() => { " + w[1] + " }) == 0 ? \"nothing\" : \"allocates\")}\");"; };
        return { prompt: "What does this print?", label: ways[a][0] + "; " + ways[b][0], params: [],
          src: "var mug = new Mug { Ml = " + k + " };\nvar ml = typeof(Mug).GetProperty(\"Ml\")!;\nvar size = Size.L;\nint sum = 0;\nstring text = \"\";\n" + go(ways[a]) + "\n" + go(ways[b]) + "\nConsole.WriteLine($\"{sum > 0} {text}\");\n" + BYTES + "\n\nclass Mug { public int Ml { get; set; } }\nenum Size { S, M, L }\nstatic class SizeText\n{\n    public static string ToText(this Size s) => s switch { Size.S => \"S\", Size.M => \"M\", Size.L => \"L\", _ => s.ToString() };\n}",
          hint: "GetValue puts an int in a box. Code that names the member, or returns a constant text, has nothing to make." };
      } }
  } });

  /* ================================================================
     D1.14 Project: MiniLinq and a zero-allocation reader
     ================================================================ */
  /* a source that counts what it is asked for; the endless numbers */
  var COUNTED = C`class Counted<T>(IEnumerable<T> items) : IEnumerable<T>
{
    public int Asked { get; private set; }
    public IEnumerator<T> GetEnumerator()
    {
        foreach (T item in items) { Asked++; yield return item; }
    }
    System.Collections.IEnumerator System.Collections.IEnumerable.GetEnumerator() => GetEnumerator();
}`;
  var NUMBERS = C`static IEnumerable<int> Numbers()
{
    for (int n = 1; ; n++) yield return n;
}`;
  K.add({ concepts: {
    "own-linq": { name: "LINQ operators of your own", lesson: "D1.14", about: "an extension method that checks, and an iterator that works" },
    "proving-lazy": { name: "Proving that code is lazy", lesson: "D1.14", about: "a source that counts what it is asked for" },
    "own-groupby": { name: "Grouping by hand", lesson: "D1.14", about: "read everything, keep the order in which keys appeared" },
    "csv-spans": { name: "A reader that allocates nothing", lesson: "D1.14", about: "fields as slices of the line, and a measurement to prove it" }
  } });
  lesson("D1.14", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "You have used `Where`, `Select`, `Take` and `GroupBy` since unit 9. In the first half of this project you write them. Then nothing in LINQ is a mystery.",
        "In the second half you read CSV text and make **no** new object: not one string, not one array.",
        "The two halves are opposites. LINQ is short and general, and pays with a few objects. Spans are longer and exact, and pay nothing. A good programmer can do both, and knows when."
      ] },
      page("Core idea"),
      { ul: [
        "Work in this order: **write** the operator, **prove** what it does with a count, and only then go on.",
        "To prove that something is lazy you need a source that can tell you how much it was asked for. This one counts."
      ] },
      run("counted", "ask for two results, and see how far the source was read", C`var source = new Counted<int>(Numbers());
var query = source.Where(n => n % 3 == 0).Take(2);
Console.WriteLine($"built the query: asked {source.Asked}");
Console.WriteLine($"{string.Join(" ", query)}: asked {source.Asked}");
Console.WriteLine($"{string.Join(" ", query)}: asked {source.Asked}");

${NUMBERS}

${COUNTED}`),
      { ul: [
        "`Numbers()` never ends. So a program that finishes has already shown that nobody tried to read it all.",
        "Building the query asks for **nothing** (D1.2). Two results need the numbers 1 to 6. Walking the query a second time reads six more.",
        "This is .NET's own LINQ. Yours must give the same counts."
      ] },
      page("Rules"),
      { h: "What each operator promises" },
      { table: { head: ["Operator", "Asks the source", "Keeps", "Stops"], rows: [
        ["`Where`", "until one item passes", "nothing", "when the source ends"],
        ["`Select`", "once for each result", "nothing", "when the source ends"],
        ["`Take(n)`", "at most n times. For 0, never", "a counter", "after n items, **without** asking for one more"],
        ["`GroupBy`", "for everything, at the first `MoveNext`", "all items", "when the source ends"]
      ] } },
      { ul: [
        "All four do nothing until they are walked, and start again at each walk.",
        "All four refuse a null source or function **at once**, in the call itself. So each is two methods: a plain one that checks, and an iterator that works (D1.1).",
        "`GroupBy` gives the groups in the order in which their keys **first appeared**, and the items of a group in the order of the source."
      ] },
      run("promises", "how much each one asks for, before the first result comes out", C`Try("Where", s => s.Where(n => n > 2));
Try("Select", s => s.Select(n => n * 10));
Try("Take(0)", s => s.Take(0));
Try("GroupBy", s => s.GroupBy(n => n % 2).Select(g => g.Key));

static void Try(string name, Func<IEnumerable<int>, IEnumerable<int>> build)
{
    var source = new Counted<int>([1, 2, 3, 4, 5]);
    using IEnumerator<int> walk = build(source).GetEnumerator();
    string first = walk.MoveNext() ? $"{walk.Current}" : "none";
    Console.WriteLine($"{name}: first result {first}, asked {source.Asked}");
}

${COUNTED}`),
      { h: "What the CSV reader promises" },
      { ul: [
        "A field ends at a comma or at the end of the line. A comma at the very end means that one more, **empty** field follows.",
        "A field in double quotes may hold commas. The quotes are not part of the field.",
        "Each field is a `ReadOnlySpan<char>` into the text. Once warmed up, reading allocates zero bytes."
      ] },
      page("Variations"),
      { h: "An operator that LINQ does not have" },
      run("every", "check at once, then hand over to a local iterator", C`var source = new Counted<int>(Numbers());
Console.WriteLine($"{string.Join(" ", source.Every(4).Take(3))}: asked {source.Asked}");
try { source.Every(0); }
catch (ArgumentOutOfRangeException) { Console.WriteLine("refused before any walk"); }

${NUMBERS}

static class MoreLinq
{
    public static IEnumerable<T> Every<T>(this IEnumerable<T> source, int step)
    {
        ArgumentNullException.ThrowIfNull(source);
        ArgumentOutOfRangeException.ThrowIfLessThan(step, 1);
        return Walk();

        IEnumerable<T> Walk()
        {
            int n = 0;
            foreach (T item in source)
                if (++n % step == 0) yield return item;
        }
    }
}

${COUNTED}`),
      { ul: [
        "This is the shape of every operator you will write. `this IEnumerable<T> source` makes it an extension method (9.6).",
        "`foreach` inside the iterator gives you the rest: it asks for one item at a time, and when your caller stops early it disposes the source's enumerator."
      ] },
      { h: "Your name against LINQ's" },
      run("query", "a Where of your own is used even by the query syntax", C`var words = new List<string> { "tea", "milk", "bun" };
var shorts = from w in words where w.Length == 3 select w;
Console.WriteLine(string.Join(" ", shorts));

static class MiniLinq
{
    public static IEnumerable<T> Where<T>(this IEnumerable<T> source, Func<T, bool> test)
    {
        Console.WriteLine("(my Where)");
        foreach (T item in source) if (test(item)) yield return item;
    }
}`),
      { ul: [
        "`where w.Length == 3` is only another way to write `.Where(w => w.Length == 3)`. The compiler looks for a method of that name.",
        "It searches your own namespace first, and only then the ones you are `using`. So here your `Where` wins over `System.Linq`. If both came from a `using`, the call would be ambiguous (CS0121).",
        "In the tasks the starter says `MiniLinq.Where(…)`, so that there is no doubt whose method runs."
      ] },
      { h: "Count for each key, in order of appearance" },
      run("tally", "a dictionary to find, a list to remember the order", C`foreach (var (key, count) in Tally("banana split".Where(char.IsLetter)))
    Console.Write($"{key}{count} ");
Console.WriteLine();

static List<(T Key, int Count)> Tally<T>(IEnumerable<T> source) where T : notnull
{
    var place = new Dictionary<T, int>();
    var order = new List<(T Key, int Count)>();
    foreach (T item in source)
    {
        if (!place.TryGetValue(item, out int at))
        {
            at = place[item] = order.Count;
            order.Add((item, 0));
        }
        order[at] = (item, order[at].Count + 1);
    }
    return order;
}`),
      { ul: [
        "The order in which a `Dictionary` lists its keys is **not** promised (4.3). The list keeps the promise.",
        "`GroupBy` is the same with a list of items in place of a count. A group must be an `IGrouping<TKey, T>`: a sequence that also has a `Key`."
      ] },
      { h: "The fields of a plain line" },
      run("fields", "a ref struct for foreach, as in D1.9, that gets the last field right", C`foreach (string line in new[] { "maths,2,90", "it,,", "" })
{
    foreach (ReadOnlySpan<char> field in new Fields(line)) Console.Write($"[{field}]");
    Console.WriteLine();
}

ref struct Fields(ReadOnlySpan<char> line)
{
    private ReadOnlySpan<char> rest = line;
    private bool done;
    public ReadOnlySpan<char> Current { get; private set; }
    public Fields GetEnumerator() => this;

    public bool MoveNext()
    {
        if (done) return false;
        int comma = rest.IndexOf(',');
        Current = comma < 0 ? rest : rest[..comma];
        if (comma < 0) done = true;
        else rest = rest[(comma + 1)..];
        return true;
    }
}`),
      { ul: [
        "\"Is `rest` empty?\" is the wrong question: after `it,,` it is empty, and one more field is due. The flag `done` says it plainly.",
        "Your reader also needs the quotes: when a field **starts** with `\"`, look for the closing one, and only then for the comma."
      ] },
      { h: "Find the column, then add it up" },
      run("measure", "the same total with Split and with spans", C`string text = string.Join("\n", Enumerable.Range(1, 200).Select(i => $"row {i},{i % 7},x"));
int split = 0, spans = 0;
long splitBytes = Bytes(() => { split = WithSplit(text); });
long spanBytes = Bytes(() => { spans = WithSpans(text); });
Console.WriteLine($"Split: {split}, {(splitBytes == 0 ? "nothing" : "allocates")}");
Console.WriteLine($"spans: {spans}, {(spanBytes == 0 ? "nothing" : "allocates")}");
Console.WriteLine($"Split needs over 20 bytes for each row: {splitBytes > 200 * 20}");

static int WithSplit(string text) => text.Split('\n').Sum(line => int.Parse(line.Split(',')[1]));

static int WithSpans(ReadOnlySpan<char> text)
{
    int total = 0;
    foreach (Range line in text.Split('\n'))
    {
        ReadOnlySpan<char> rest = text[line];
        rest = rest[(rest.IndexOf(',') + 1)..];
        total += int.Parse(rest[..rest.IndexOf(',')]);
    }
    return total;
}
${BYTES}`),
      { h: "Totals for each name, still with no string" },
      run("lookup", "a dictionary of strings that can be asked with a span", C`var hours = new Dictionary<string, int> { ["maths"] = 0, ["it"] = 0 };
string text = "maths,2\nit,1\nmaths,3";

void AddUp()
{
    var bySpan = hours.GetAlternateLookup<ReadOnlySpan<char>>();
    ReadOnlySpan<char> all = text;
    foreach (Range r in all.Split('\n'))
    {
        ReadOnlySpan<char> line = all[r];
        int comma = line.IndexOf(',');
        bySpan[line[..comma]] += int.Parse(line[(comma + 1)..]);
    }
}

AddUp();
Console.WriteLine($"maths {hours["maths"]}, it {hours["it"]}");
Console.WriteLine(Bytes(AddUp) == 0 ? "nothing" : "allocates");
${BYTES}`),
      { ul: [ "`GetAlternateLookup` (.NET 9) finds a `string` key from a span. Only a key that is **new** has to become a string, once." ] },
      page("Under the hood"),
      { h: "What your LINQ costs" },
      run("cost", "the operators cost the same for 10 items and for 1,000", C`int[] few = new int[10], many = new int[1000];
int seen = 0;
long a = Bytes(() => { foreach (int x in Keep(few, x => x == 0)) seen++; });
long b = Bytes(() => { foreach (int x in Keep(many, x => x == 0)) seen++; });
Console.WriteLine($"{(a == 0 ? "nothing" : "something")}, and {(a == b ? "the same" : "more")} for the longer one");

static IEnumerable<T> Keep<T>(IEnumerable<T> source, Func<T, bool> test)
{
    foreach (T item in source) if (test(item)) yield return item;
}
${BYTES}`),
      { ul: [
        "Each operator makes one iterator object for a walk, and `foreach` over an array through `IEnumerable<T>` makes an enumerator. The **items** cost nothing extra. That is the good side of being lazy.",
        "`Split` is different: its cost grows with the text, since every field becomes a string.",
        "`GroupBy` keeps every item, so it grows with the source. It has no other choice: the last item may belong to the first group.",
        ".NET's own operators do the same work, with short cuts for arrays, lists and pairs such as `Where(…).Select(…)`."
      ] },
      page("Pitfalls"),
      { h: "A Take that asks for one too many" },
      run("pit-take", "right answer, wrong count", C`var source = new Counted<int>(Numbers());
Console.WriteLine($"{string.Join(" ", TakeSome(source, 3))}: asked {source.Asked}");

static IEnumerable<T> TakeSome<T>(IEnumerable<T> source, int count)
{
    foreach (T item in source)
    {
        if (count-- == 0) yield break;
        yield return item;
    }
}

${NUMBERS}

${COUNTED}`),
      "It fetches the fourth item only to find that it is not wanted. If the source is a keyboard or a network, the program waits for something it does not need. Stop **after** the last item, before the loop asks again.",
      { h: "Two Wheres from two usings — CS0121" },
      run("pit-ambiguous", "MiniLinq is in a namespace, so it no longer comes first", C`using MiniLinq;

var xs = new List<int> { 1, 2, 3 };
Console.WriteLine(xs.Where(x => x > 1).Count());

namespace MiniLinq
{
    static class Operators
    {
        public static IEnumerable<T> Where<T>(this IEnumerable<T> source, Func<T, bool> test)
        {
            foreach (T item in source) if (test(item)) yield return item;
        }
    }
}`),
      "Call it by its class, `Operators.Where(xs, …)`, or give your operator a name that LINQ does not have.",
      { h: "Measuring with a span — CS8175" },
      run("pit-lambda", "a span may not be captured by the lambda you measure", C`ReadOnlySpan<char> line = "4,5";
int comma = 0;
Console.WriteLine(Bytes(() => { comma = line.IndexOf(','); }));
${BYTES}`),
      "Capture the **string**, and make the span inside the lambda, or pass the string to a method that takes a span.",
      { h: "A quote that never closes — ArgumentOutOfRangeException" },
      run("pit-quote", "IndexOf says -1, and the slice believes it", C`ReadOnlySpan<char> line = "\"Smith, Ada,91";
int close = line[1..].IndexOf('"');
Console.WriteLine($"closing quote at {close}");
ReadOnlySpan<char> name = line.Slice(1, close);
Console.WriteLine(name.ToString());`),
      "Test for -1. Then decide: a FormatException that names the line, or the rest of the line as the field.",
      { h: "The first run is not free" },
      run("pit-warm", "one measurement, taken at the first call", C`string[]? names = null;
int length = 0;
Action work = () =>
{
    names ??= ["Mon", "Tue", "Wed"];
    length = names[1].Length;
};

for (int i = 1; i <= 3; i++)
{
    long before = GC.GetAllocatedBytesForCurrentThread();
    work();
    long used = GC.GetAllocatedBytesForCurrentThread() - before;
    Console.WriteLine($"run {i}: {(used == 0 ? "nothing" : "allocates")}");
}`),
      { ul: [
        "The first run prepares things that are kept: here an array, elsewhere a table inside the library.",
        "The runtime may also add a few bytes of its own to an **early** run, while it improves the code. So one run to warm up is not always enough.",
        "`Bytes` in this lesson therefore runs the work ten times and takes the **smallest** answer. What your code allocates itself is in every run, so it cannot hide."
      ] },
      page("Choosing"),
      { table: { head: ["The job", "Use"], rows: [
        ["most code, most days", "LINQ from .NET. It is tested, and quick enough"],
        ["a step that LINQ lacks, used in several places", "an operator of your own"],
        ["text read once, or a small file", "`Split`. Everybody can read it"],
        ["millions of lines, or a loop that must not disturb the collector", "spans, with a measurement beside them"],
        ["CSV from other people", "a tested CSV library. Doubled quotes and line breaks inside a field are waiting for you"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 9.8 and 9.9 LINQ; 9.11 and D1.1 `yield`; D1.2 deferred execution; D1.7 counting allocations; D1.9 spans; D1.10 `where TKey : notnull`.",
        "**Next:** 11.1 reads the text from a file; module D3 measures time as well as memory.",
        "**AQA:** 4.12.2.1 map, filter and reduce as higher-order functions: `Select` is map and `Where` is filter; 4.2.1.2 arrays."
      ] },
      page("Good practice"),
      { ul: [
        "Compare your operator with the library's: same input, same output, same count.",
        "Test the edges: an empty source, `Take(0)`, a walk that stops early, a second walk.",
        "Keep the slow and clear version beside the fast one, in a test. It tells you when the fast one is wrong.",
        "Say in a comment that a method allocates nothing, and keep the measurement that proves it. Remember that the work it measures runs ten times."
      ] },
      page("Practise"),
      { ul: [ "**Tasks, in order:** *MiniLinq: Where, Select and Take*, *MiniLinq: GroupBy*, then *A CSV reader that allocates nothing*." ] },
      page("Quick reference"),
      run("qr", "an operator, in its two halves", C`Console.WriteLine(string.Join(" ", new[] { 5, 6, 7 }.WithPlace()));

static class MoreLinq
{
    public static IEnumerable<string> WithPlace<T>(this IEnumerable<T> source)
    {
        ArgumentNullException.ThrowIfNull(source);
        return Walk(source);

        static IEnumerable<string> Walk(IEnumerable<T> source)
        {
            int n = 0;
            foreach (T item in source) yield return $"{++n}:{item}";
        }
    }
}`),
      { ul: [
        "Check in the plain method. `yield` in the inner one.",
        "`Take`: nothing for 0, and stop before asking again.",
        "`GroupBy`: a dictionary to find a group, a list for the order, `IGrouping<TKey, T>` for the type.",
        "A CSV line: `rest`, `IndexOf(',')`, a `done` flag. Quotes first, comma second."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0121", "your operator and LINQ's both come from a `using`", "Pitfalls"],
        ["CS8175", "a span captured by a lambda", "Pitfalls"],
        ["ArgumentOutOfRangeException", "a slice made from an IndexOf of -1", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var source = new Counted<int>(Numbers());
var q = source.Select(n => n * n).Where(n => n % 2 == 0).Take(2);
Console.WriteLine($"{source.Asked}, {string.Join(" ", q)}, {source.Asked}");

${NUMBERS}

${COUNTED}`, why: "The even squares are 4 and 16, from 2 and 4. So the source is asked for 1, 2, 3 and 4, and only when the query is walked.", concepts: ["proving-lazy"] },
        { id: "p2", src: C`foreach (var g in "to be or not to be".Split(' ').GroupBy(w => w[0]))
    Console.Write($"{g.Key}:{string.Join("+", g)} ");
Console.WriteLine();`, why: "Groups come in the order in which their keys first appear, not in alphabetical order.", concepts: ["own-groupby"] },
        { id: "p3", src: C`ReadOnlySpan<char> line = "a,,c,";
int fields = 1;
foreach (char ch in line) if (ch == ',') fields++;
int last = line.LastIndexOf(',');
Console.WriteLine($"{fields} fields, the last has {line[(last + 1)..].Length} characters");`, why: "Three commas separate four fields. After the last comma there is still a field, and it is empty.", concepts: ["csv-spans"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that the check happens in the call and the work happens later.", src: C`var q = Repeat("la", 3);
Console.WriteLine(string.Join(" ", q));

static IEnumerable<string> Repeat(string text, int times)
{
    ArgumentOutOfRangeException.ThrowIfNegative(times);
    @@ Walk();

    IEnumerable<string> Walk()
    {
        for (int i = 0; i < times; i++) yield return text;
    }
}`, out: "la la la", answer: "return", concepts: ["own-linq"] },
        { id: "f2", q: "Fill the gap so that the rest of the line starts after the comma.", src: C`ReadOnlySpan<char> rest = "tea,120";
int comma = rest.IndexOf(',');
rest = rest[@@..];
Console.WriteLine(int.Parse(rest));`, out: "120", answer: "(comma + 1)", concepts: ["csv-spans"] }
      ],
      bug: [
        { id: "b1", q: "Until should stop at the first word that passes the test and ask for no more: it should print asked 2.", src: C`var source = new Counted<string>(["go", "stop", "go", "go"]);
foreach (string w in Until(source, w => w == "stop")) { }
Console.WriteLine($"asked {source.Asked}");

static IEnumerable<T> Until<T>(IEnumerable<T> source, Func<T, bool> test)
{
    bool found = false;
    foreach (T item in source)
    {
        if (test(item)) found = true;
        if (!found) yield return item;
    }
}

${COUNTED}`, out: "asked 2", fixedText: "prints asked 2", why: "The loop goes on to the end of the source and only hides what it reads. Write if (test(item)) yield break;.", concepts: ["proving-lazy", "own-linq"] },
        { id: "b2", q: "The line has three fields, and the last is empty: it should print 3.", src: C`ReadOnlySpan<char> rest = "it,2,";
int fields = 0;
while (!rest.IsEmpty)
{
    int comma = rest.IndexOf(',');
    fields++;
    rest = comma < 0 ? default : rest[(comma + 1)..];
}
Console.WriteLine(fields);`, out: "3", fixedText: "prints 3", why: "After the last comma rest is empty, but a field is still to come. Keep a flag that is set when no comma was found.", concepts: ["csv-spans"] }
      ]
    },
    flashcards: [
      ["How do you prove that a query is lazy?", "Give it a source that counts how often it is asked, and look before and after the walk."],
      ["Why is a LINQ operator written as two methods?", "The plain one checks its arguments at once. The iterator inside it runs only when walked."],
      ["What must Take(n) not do after the n-th item?", "Ask the source for another one."],
      ["In what order does GroupBy give its groups?", "In the order in which each key first appears in the source."],
      ["Why must GroupBy read the whole source before the first group?", "The last item may still belong to the first group."],
      ["Which interface is a group?", "`IGrouping<TKey, T>`: a sequence of items with a `Key`."],
      ["Why does your own Where win over System.Linq in the same namespace?", "The compiler looks in the enclosing namespaces before it looks at the usings."],
      ["How many fields has the CSV line `a,b,`?", "Three. The last one is empty."],
      ["Does a lazy Where allocate more for a longer source?", "No. It makes its iterator once for each walk, whatever the length."],
      ["Why keep the simple Split version of a fast reader?", "As a test: it shows when the fast one gives a wrong answer."]
    ],
    quiz: [
      { q: "`source.Where(n => n > 10).Take(1)` is walked, and the source counts 1, 2, 3… How often is it asked?", opts: ["1", "10", "11", "12"], ans: 2, why: "The first number over 10 is 11. Take stops as soon as it has handed that on." },
      { q: "A `GroupBy` of your own works through the source inside the call and returns a finished list. What is different from LINQ's?", opts: ["the groups come out unsorted", "the source is read too early", "the items lose their order", "each key appears twice"], ans: 1, why: "LINQ waits for the first MoveNext. An early reading misses items added later, and costs time even if nobody walks the result." },
      { q: "Your `Take` checks `count < 1` inside the iterator and throws there. When does the caller see the exception?", opts: ["at the first MoveNext", "when calling Take", "when compiling", "when the walk ends"], ans: 0, why: "Code in an iterator runs only when it is walked. A check belongs in the plain method around it." },
      { q: "A reader made of spans still allocates. Which line is the likely cause?", opts: ["`rest = rest[(at + 1)..];`", "`if (field.IsEmpty) continue;`", "`total += int.Parse(field);`", "`names.Add(field.ToString());`"], ans: 3, why: "ToString makes a new string for each field. Slicing, testing and parsing a span make nothing." },
      { q: "`\"Smith, Ada\",91` is cut with `Split(',')`. How many parts come out?", opts: ["2, without quotes", "2, with quotes", "3", "1"], ans: 2, why: "Split knows nothing about quotes, so it also cuts at the comma inside the name." }
    ]
  });
  K.add({ tasks: {
    "D1.14-lazy": { lesson: "D1.14", title: "MiniLinq: Where, Select and Take", tier: "core", minutes: 30, concepts: ["own-linq", "proving-lazy"],
      statement: ["Write a static class `MiniLinq` with your own `Where`, `Select` and `Take`, as extension methods on `IEnumerable<T>`, with `yield return`. They must refuse a null source or function with an `ArgumentNullException` **in the call**, and do nothing else until they are walked.", "The starter builds a query from each line, over a source that never ends. `div 3 take 2` means: keep the multiples of 3, then take two. `times 10` multiplies each by 10. It prints the results and how often the source had been asked: before the walk, after one walk, and after two.", "`Take` must ask for nothing when the count is 0 or less, and never for one item too many. Stop at an empty line."],
      starter: C`Console.WriteLine($"checked at once:{Refuses("Where", () => MiniLinq.Where<int>(null!, n => true))}"
    + Refuses("Select", () => MiniLinq.Select<int, int>(Numbers(), null!))
    + Refuses("Take", () => MiniLinq.Take<int>(null!, 1)));

string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    var source = new Counted<int>(Numbers());
    IEnumerable<int> query = source;
    string[] p = line.Split(' ');
    for (int i = 0; i < p.Length; i += 2)
    {
        int k = int.Parse(p[i + 1]);
        query = p[i] switch
        {
            "div" => MiniLinq.Where(query, n => n % k == 0),
            "times" => MiniLinq.Select(query, n => n * k),
            _ => MiniLinq.Take(query, k)
        };
    }
    int before = source.Asked;
    string results = string.Join(" ", query);
    int once = source.Asked;
    foreach (int n in query) { }
    Console.WriteLine($"[{results}] asked {before}, {once}, {source.Asked}");
}

static string Refuses(string name, Action call)
{
    try { call(); return ""; }
    catch (ArgumentNullException) { return " " + name; }
}

${NUMBERS}

${COUNTED}
`,
      examples: [{ stdin: "div 3 take 2\ntake 3 times 10", out: "checked at once: Where Select Take\n[3 6] asked 0, 6, 12\n[10 20 30] asked 0, 3, 6" }],
      hidden: [{ stdin: "take 0\ntake -1 times 2", out: "checked at once: Where Select Take\n[] asked 0, 0, 0\n[] asked 0, 0, 0" }, { stdin: "take 7 div 2\ntimes 3 div 2 take 2 times 5\ntake 5 take 2", out: "checked at once: Where Select Take\n[2 4 6] asked 0, 7, 14\n[30 60] asked 0, 4, 8\n[1 2] asked 0, 2, 4" }],
      rules: [uses(/static\s+class\s+MiniLinq\b/, "Write a static class MiniLinq."), uses(/yield\s+return[\s\S]*yield\s+return[\s\S]*yield\s+return[\s\S]*yield\s+return/, "Write each of the three with yield return.", "yield"), uses(/this\s+IEnumerable</, "Make them extension methods.", "this"), noUse(/\bEnumerable\s*\.|\bLinq\s*\.\s*Enumerable|\.ToList\s*\(|\.ToArray\s*\(/, "Write them yourself: no Enumerable, and no list in between.")],
      hints: ["Each one is a pair: the public method checks with ArgumentNullException.ThrowIfNull and returns Walk(); a local function Walk() has the foreach and the yield return.", "Select has two type parameters: IEnumerable<TResult> Select<T, TResult>(this IEnumerable<T> source, Func<T, TResult> change).", "Take: if (count <= 0) yield break; before the loop. In it, yield return item; and then if (--left == 0) yield break;. Use a local variable for left, set in Walk, or a second walk starts at 0."],
      answer: C`Console.WriteLine($"checked at once:{Refuses("Where", () => MiniLinq.Where<int>(null!, n => true))}"
    + Refuses("Select", () => MiniLinq.Select<int, int>(Numbers(), null!))
    + Refuses("Take", () => MiniLinq.Take<int>(null!, 1)));

string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    var source = new Counted<int>(Numbers());
    IEnumerable<int> query = source;
    string[] p = line.Split(' ');
    for (int i = 0; i < p.Length; i += 2)
    {
        int k = int.Parse(p[i + 1]);
        query = p[i] switch
        {
            "div" => MiniLinq.Where(query, n => n % k == 0),
            "times" => MiniLinq.Select(query, n => n * k),
            _ => MiniLinq.Take(query, k)
        };
    }
    int before = source.Asked;
    string results = string.Join(" ", query);
    int once = source.Asked;
    foreach (int n in query) { }
    Console.WriteLine($"[{results}] asked {before}, {once}, {source.Asked}");
}

static string Refuses(string name, Action call)
{
    try { call(); return ""; }
    catch (ArgumentNullException) { return " " + name; }
}

${NUMBERS}

${COUNTED}

static class MiniLinq
{
    public static IEnumerable<T> Where<T>(this IEnumerable<T> source, Func<T, bool> test)
    {
        ArgumentNullException.ThrowIfNull(source);
        ArgumentNullException.ThrowIfNull(test);
        return Walk();

        IEnumerable<T> Walk()
        {
            foreach (T item in source)
                if (test(item)) yield return item;
        }
    }

    public static IEnumerable<TResult> Select<T, TResult>(this IEnumerable<T> source, Func<T, TResult> change)
    {
        ArgumentNullException.ThrowIfNull(source);
        ArgumentNullException.ThrowIfNull(change);
        return Walk();

        IEnumerable<TResult> Walk()
        {
            foreach (T item in source) yield return change(item);
        }
    }

    public static IEnumerable<T> Take<T>(this IEnumerable<T> source, int count)
    {
        ArgumentNullException.ThrowIfNull(source);
        return Walk();

        IEnumerable<T> Walk()
        {
            if (count <= 0) yield break;
            int left = count;
            foreach (T item in source)
            {
                yield return item;
                if (--left == 0) yield break;
            }
        }
    }
}` },
    "D1.14-group": { lesson: "D1.14", title: "MiniLinq: GroupBy", tier: "core", minutes: 30, concepts: ["own-groupby", "proving-lazy", "own-linq"],
      statement: ["Add the operator that cannot stream. Write `MiniLinq.GroupBy(source, key)`, which returns an `IEnumerable<IGrouping<TKey, T>>`, and a class of your own that is the `IGrouping<TKey, T>`.", "The groups come in the order in which their keys first appear, and the items in the order of the source. Nothing is read until the first group is asked for; then everything is.", "The first line is `letter`, `length` or `last`: what to group by. Then come words, one per line, up to an empty line. The starter prints each group, with how often the source has been asked."],
      starter: C`string by = Console.ReadLine() ?? "";
var words = new List<string>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "") words.Add(line);

if (by == "length") Show(words, w => w.Length);
else if (by == "last") Show(words, w => w[^1]);
else Show(words, w => w[0]);

static void Show<TKey>(List<string> words, Func<string, TKey> key) where TKey : notnull
{
    var source = new Counted<string>(words);
    IEnumerable<IGrouping<TKey, string>> groups = MiniLinq.GroupBy(source, key);
    Console.WriteLine($"asked {source.Asked}");
    foreach (IGrouping<TKey, string> g in groups)
        Console.WriteLine($"{g.Key}: {string.Join(" ", g)} ({g.Count()}), asked {source.Asked}");
}

${COUNTED}
`,
      examples: [{ stdin: "letter\npear\nfig\nplum\napple\nfennel", out: "asked 0\np: pear plum (2), asked 5\nf: fig fennel (2), asked 5\na: apple (1), asked 5" }],
      hidden: [{ stdin: "length\nto\nbe\nor\nnot\nto\nbee", out: "asked 0\n2: to be or to (4), asked 6\n3: not bee (2), asked 6" }, { stdin: "letter", out: "asked 0" }, { stdin: "last\ntea\nbun\nsoda\ntea", out: "asked 0\na: tea soda tea (3), asked 4\nn: bun (1), asked 4" }],
      rules: [uses(/class\s+\w+\s*<[^>]+>\s*(\([^)]*\))?\s*:[^{;]*\bIGrouping\s*</, "Write a class that implements IGrouping."), uses(/yield\s+return[\s\S]*yield\s+return/, "Hand the groups out with yield return.", "yield"), noUse(/\bEnumerable\s*\.|\.ToLookup\s*\(|[^q\s]\s*\.\s*GroupBy\s*[<(]/, "Write it yourself: no Enumerable, ToLookup or LINQ's GroupBy.")],
      hints: ["class Group<TKey, T>(TKey key) : IGrouping<TKey, T> has a Key, a List<T> to fill, and GetEnumerator, which returns the list's own. The old IEnumerable.GetEnumerator is needed too, as in Counted.", "public static IEnumerable<IGrouping<TKey, T>> GroupBy<T, TKey>(this IEnumerable<T> source, Func<T, TKey> key) where TKey : notnull", "In the iterator: a Dictionary<TKey, Group<TKey, T>> to find a group, and a List of the groups for the order. After the loop over the source: foreach (var g in order) yield return g;"],
      answer: C`string by = Console.ReadLine() ?? "";
var words = new List<string>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "") words.Add(line);

if (by == "length") Show(words, w => w.Length);
else if (by == "last") Show(words, w => w[^1]);
else Show(words, w => w[0]);

static void Show<TKey>(List<string> words, Func<string, TKey> key) where TKey : notnull
{
    var source = new Counted<string>(words);
    IEnumerable<IGrouping<TKey, string>> groups = MiniLinq.GroupBy(source, key);
    Console.WriteLine($"asked {source.Asked}");
    foreach (IGrouping<TKey, string> g in groups)
        Console.WriteLine($"{g.Key}: {string.Join(" ", g)} ({g.Count()}), asked {source.Asked}");
}

${COUNTED}

static class MiniLinq
{
    public static IEnumerable<IGrouping<TKey, T>> GroupBy<T, TKey>(this IEnumerable<T> source, Func<T, TKey> key) where TKey : notnull
    {
        ArgumentNullException.ThrowIfNull(source);
        ArgumentNullException.ThrowIfNull(key);
        return Walk();

        IEnumerable<IGrouping<TKey, T>> Walk()
        {
            var found = new Dictionary<TKey, Group<TKey, T>>();
            var order = new List<Group<TKey, T>>();
            foreach (T item in source)
            {
                TKey k = key(item);
                if (!found.TryGetValue(k, out Group<TKey, T>? group))
                {
                    found[k] = group = new Group<TKey, T>(k);
                    order.Add(group);
                }
                group.Items.Add(item);
            }
            foreach (Group<TKey, T> group in order) yield return group;
        }
    }
}

class Group<TKey, T>(TKey key) : IGrouping<TKey, T>
{
    public TKey Key => key;
    public List<T> Items { get; } = [];
    public IEnumerator<T> GetEnumerator() => Items.GetEnumerator();
    System.Collections.IEnumerator System.Collections.IEnumerable.GetEnumerator() => GetEnumerator();
}` },
    "D1.14-csv": { lesson: "D1.14", title: "A CSV reader that allocates nothing", tier: "stretch", minutes: 40, concepts: ["csv-spans"],
      statement: ["Write a `ref struct CsvFields` that walks the fields of one line with `foreach`. A field may stand in double quotes, and may then hold commas; `Current` leaves the quotes out. (No field holds a quote of its own, and every quote is closed.) A comma at the end means one more, empty field.", "Then write `static decimal Total(ReadOnlySpan<char> text, int column)`. The text is a whole CSV file: a header, then rows, with `\\n` between them. Add up one column, counted from 0. A field that is not a number counts as 0. Both must allocate **nothing**.", "The first line of the input is the column; the rest, up to an empty line, is the CSV. The starter shows the fields of the first row, and compares your total with one made by `Split`, which goes wrong at a comma inside quotes."],
      starter: C`using System.Globalization;

int column = int.Parse(Console.ReadLine() ?? "0");
var lines = new List<string>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "") lines.Add(line);
string text = string.Join('\n', lines);

foreach (ReadOnlySpan<char> field in new CsvFields(lines[1])) Console.Write($"[{field}]");
Console.WriteLine();

decimal fast = 0, slow = 0;
long fastBytes = Bytes(() => { fast = Total(text, column); });
long slowBytes = Bytes(() => { slow = SplitTotal(text, column); });
Console.WriteLine($"spans: {fast}, {(fastBytes == 0 ? "allocates nothing" : "allocates")}");
Console.WriteLine($"Split: {slow}, {(slowBytes == 0 ? "allocates nothing" : "allocates")}");

static decimal SplitTotal(string text, int column) =>
    text.Split('\n').Skip(1).Sum(row => row.Split(',') is var p && column < p.Length
        && decimal.TryParse(p[column], NumberStyles.Number, CultureInfo.InvariantCulture, out decimal n) ? n : 0);
${BYTES}
`,
      examples: [{ stdin: "1\nname,hours,room\n\"Smith, Ada\",2.5,B1\nKai,4,", out: "[Smith, Ada][2.5][B1]\nspans: 6.5, allocates nothing\nSplit: 4, allocates" }],
      hidden: [{ stdin: "2\na,b,c\n1,,3\n4,5,\n7,8,x\n1,1,\"2\"", out: "[1][][3]\nspans: 5, allocates nothing\nSplit: 3, allocates" }, { stdin: "0\nn\n12", out: "[12]\nspans: 12, allocates nothing\nSplit: 12, allocates" }, { stdin: "3\na,b,c,d\n\"x,y\",\"\",\"p,q,r\",\"10.25\"\n,,,\n1,2,3,4", out: "[x,y][][p,q,r][10.25]\nspans: 14.25, allocates nothing\nSplit: 4, allocates" }],
      rules: [uses(/ref\s+struct\s+CsvFields\b/, "CsvFields is a ref struct."), uses(/decimal\s+Total\s*\(\s*ReadOnlySpan<\s*char\s*>/, "Write Total(ReadOnlySpan<char> text, int column).", "total"), uses(/GetAllocatedBytesForCurrentThread/, "Keep the measuring method as it is.", "measure"), noUse(/\.ToString\s*\(|Substring|\.ToArray\s*\(|new\s+string\s*\(|Regex/, "No new strings or arrays: slice the text.")],
      hints: ["Start from the ref struct Fields in the notes: rest, done, Current, GetEnumerator() => this, MoveNext().", "In MoveNext, when rest starts with '\"': int close = rest[1..].IndexOf('\"'); Current is rest.Slice(1, close), and rest goes on at close + 2. Then look for the comma in what is left: if there is none, done = true.", "Total: a loop over text.Split('\\n') gives the range of each line; skip the first. Count the fields with an int, and parse the one at column with decimal.TryParse(field, NumberStyles.Number, CultureInfo.InvariantCulture, out decimal n)."],
      answer: C`using System.Globalization;

int column = int.Parse(Console.ReadLine() ?? "0");
var lines = new List<string>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "") lines.Add(line);
string text = string.Join('\n', lines);

foreach (ReadOnlySpan<char> field in new CsvFields(lines[1])) Console.Write($"[{field}]");
Console.WriteLine();

decimal fast = 0, slow = 0;
long fastBytes = Bytes(() => { fast = Total(text, column); });
long slowBytes = Bytes(() => { slow = SplitTotal(text, column); });
Console.WriteLine($"spans: {fast}, {(fastBytes == 0 ? "allocates nothing" : "allocates")}");
Console.WriteLine($"Split: {slow}, {(slowBytes == 0 ? "allocates nothing" : "allocates")}");

static decimal SplitTotal(string text, int column) =>
    text.Split('\n').Skip(1).Sum(row => row.Split(',') is var p && column < p.Length
        && decimal.TryParse(p[column], NumberStyles.Number, CultureInfo.InvariantCulture, out decimal n) ? n : 0);
${BYTES}

static decimal Total(ReadOnlySpan<char> text, int column)
{
    decimal total = 0;
    bool header = true;
    foreach (Range row in text.Split('\n'))
    {
        if (header) { header = false; continue; }
        int at = 0;
        foreach (ReadOnlySpan<char> field in new CsvFields(text[row]))
        {
            if (at++ != column) continue;
            if (decimal.TryParse(field, NumberStyles.Number, CultureInfo.InvariantCulture, out decimal n)) total += n;
            break;
        }
    }
    return total;
}

ref struct CsvFields(ReadOnlySpan<char> line)
{
    private ReadOnlySpan<char> rest = line;
    private bool done;
    public ReadOnlySpan<char> Current { get; private set; }
    public CsvFields GetEnumerator() => this;

    public bool MoveNext()
    {
        if (done) return false;
        int comma;
        if (rest is ['"', ..])
        {
            int close = rest[1..].IndexOf('"');
            Current = rest.Slice(1, close);
            rest = rest[(close + 2)..];
            comma = rest.IndexOf(',');
        }
        else
        {
            comma = rest.IndexOf(',');
            Current = comma < 0 ? rest : rest[..comma];
        }
        if (comma < 0) done = true;
        else rest = rest[(comma + 1)..];
        return true;
    }
}` }
  }, cards: {
    "uD114-operator": { title: "One operator of your own", lesson: "D1.14", concepts: ["own-linq"], kind: "write",
      vary: function (r, n) {
        var k = 2 + r(3), v = [
          ["Drop", "int count", "leaves out the first `count` items and gives the rest", ".Drop(" + k + ")", function (xs) { return xs.slice(k); }, "int seen = 0;\n        foreach (T item in source)\n            if (++seen > count) yield return item;"],
          ["Until", "Func<T, bool> test", "gives items up to the first one that passes `test`. That one is left out, and nothing after it is asked for", ".Until(x => x > " + (20 + k) + ")", function (xs) { var i = xs.findIndex(function (x) { return x > 20 + k; }); return i < 0 ? xs : xs.slice(0, i); }, "foreach (T item in source)\n        {\n            if (test(item)) yield break;\n            yield return item;\n        }"],
          ["Doubled", "int times", "gives every item `times` times in a row", ".Doubled(" + k + ")", function (xs) { return [].concat.apply([], xs.map(function (x) { return Array(k).fill(x); })); }, "foreach (T item in source)\n            for (int i = 0; i < times; i++) yield return item;"]
        ][n % 3];
        var lists = [[4 + r(9), 30 + r(9), 1 + r(9), 40 + r(9), 2], [7 + r(9)], [50, 3, 8, 9]];
        var starter = "int[] xs = (Console.ReadLine() ?? \"\").Split(' ').Select(int.Parse).ToArray();\nConsole.WriteLine(string.Join(\" \", xs" + v[3] + "));\n";
        return { prompt: "Write an extension method `" + v[0] + "<T>(this IEnumerable<T> source, " + v[1] + ")` with `yield return`. It " + v[2] + ".", label: v[0], params: [v[0], String(k)], starter: starter,
          cases: lists.map(function (xs) { return { stdin: xs.join(" "), out: v[4](xs).join(" ") }; }),
          rules: [{ id: "yield", test: function (s) { return /yield\s+return/.test(s) && /this\s+IEnumerable</.test(s) && !/\.(Skip|TakeWhile|SelectMany|ToList)\s*\(/.test(s); }, msg: "Write an extension method with yield return, and no LINQ inside it." }],
          hint: "public static IEnumerable<T> " + v[0] + "<T>(this IEnumerable<T> source, …) in a static class, with a foreach over source.",
          answer: starter + "\nstatic class Mine\n{\n    public static IEnumerable<T> " + v[0] + "<T>(this IEnumerable<T> source, " + v[1] + ")\n    {\n        " + v[5] + "\n    }\n}" };
      } },
    "uD114-asked": { title: "How far is the source read?", lesson: "D1.14", concepts: ["proving-lazy"], kind: "predict",
      vary: function (r, n) {
        var k = 2 + r(3), t = 2 + r(2), q = [["filter, then take", ".Where(n => n % " + k + " == 0).Take(" + t + ")"], ["take, then filter", ".Take(" + (k * t + 1) + ").Where(n => n % " + k + " == 0)"], ["take, then sort", ".Take(" + (3 + k) + ").OrderByDescending(n => n).Take(" + t + ")"], ["skip, then take", ".Skip(" + k + ").Take(" + t + ")"]][n % 4];
        return { prompt: "What does this print?", label: q[0], params: [],
          src: "var source = new Counted<int>(Numbers());\nvar query = source" + q[1] + ";\nConsole.WriteLine(source.Asked);\nConsole.WriteLine(string.Join(\" \", query));\nConsole.WriteLine(source.Asked);\n\n" + NUMBERS + "\n\n" + COUNTED,
          hint: "Nothing is asked for until the query is walked. Take stops the walk when it has enough. A sort reads all it can get." };
      } },
    "uD114-group": { title: "Group in order of appearance", lesson: "D1.14", concepts: ["own-groupby"], kind: "write",
      vary: function (r, n) {
        var v = [["Sums", "the sum of its numbers", function (ys) { return ys.reduce(function (a, b) { return a + b; }, 0); }, "total + number", "0"], ["Counts", "how many numbers it has", function (ys) { return ys.length; }, "total + 1", "0"], ["Tops", "its largest number", function (ys) { return Math.max.apply(Math, ys); }, "Math.Max(total, number)", "int.MinValue"]][n % 3];
        var pool = pick(r, [["tea", "bun", "pie"], ["red", "blue", "green"], ["maths", "it", "art"]]);
        var mk = function (order) { return order.map(function (i) { return [pool[i], 1 + r(9)]; }); };
        var sets = [mk([2, 0, 2, 1, 0]), mk([1]), mk([1, 2, 1, 1])];
        var out = function (rows) { var keys = []; rows.forEach(function (x) { if (keys.indexOf(x[0]) < 0) keys.push(x[0]); }); return keys.map(function (q) { return q + " " + v[2](rows.filter(function (x) { return x[0] === q; }).map(function (x) { return x[1]; })); }).join("\n"); };
        var starter = "var rows = new List<(string Key, int Number)>();\nstring? line;\nwhile ((line = Console.ReadLine()) is not null && line != \"\")\n    rows.Add((line.Split(' ')[0], int.Parse(line.Split(' ')[1])));\nforeach (var (key, value) in " + v[0] + "(rows)) Console.WriteLine($\"{key} {value}\");\n";
        return { prompt: "Write `static List<(string Key, int Value)> " + v[0] + "(List<(string Key, int Number)> rows)`. For each key it gives " + v[1] + ". The keys come in the order in which they first appear. Do it without `GroupBy`.", label: v[0], params: [v[0]], starter: starter,
          cases: sets.map(function (rows) { return { stdin: rows.map(function (x) { return x.join(" "); }).join("\n"), out: out(rows) }; }),
          rules: [{ id: "byhand", test: function (s) { return !/GroupBy|ToLookup|AggregateBy|CountBy/.test(s); }, msg: "Group by hand: no GroupBy, ToLookup, CountBy or AggregateBy." }],
          hint: "A Dictionary<string, int> says where a key stands in the result list. A key that is not in it yet goes to the end of the list.",
          answer: starter + "\nstatic List<(string Key, int Value)> " + v[0] + "(List<(string Key, int Number)> rows)\n{\n    var place = new Dictionary<string, int>();\n    var result = new List<(string Key, int Value)>();\n    foreach (var (key, number) in rows)\n    {\n        if (!place.TryGetValue(key, out int at))\n        {\n            at = place[key] = result.Count;\n            result.Add((key, " + v[4] + "));\n        }\n        int total = result[at].Value;\n        result[at] = (key, " + v[3] + ");\n    }\n    return result;\n}" };
      } },
    "uD114-field": { title: "One field, no strings", lesson: "D1.14", concepts: ["csv-spans"], kind: "write",
      vary: function (r, n) {
        var sep = pick(r, [",", ";", "|", "\\t"]), real = sep === "\\t" ? "\t" : sep, last = n % 2 === 0, name = last ? "LastNumber" : "Number";
        var a = 1 + r(90), b = 1 + r(90), c = 1 + r(90), at = 1 + r(2);
        var rows = [["row", a, b, c], [b, c, a], ["x", "y", "z", c, a]];
        var starter = "string line = Console.ReadLine() ?? \"\";\nint answer = 0;\nlong used = Bytes(() => { answer = " + name + "(line" + (last ? "" : ", " + at) + "); });\nConsole.WriteLine($\"{answer} {(used == 0 ? \"nothing\" : \"allocates\")}\");\n" + BYTES + "\n";
        var val = function (row) { var x = last ? row[row.length - 1] : row[at]; return typeof x === "number" ? x : 0; };
        return { prompt: "Write `static int " + name + "(ReadOnlySpan<char> line" + (last ? "" : ", int column") + ")`. The fields are separated by `" + sep + "`. Return the " + (last ? "last field" : "field at `column`, counted from 0,") + " as a number, or 0 when it is not one. It must allocate nothing.", label: name + ", separated by " + (sep === "\\t" ? "a tab" : sep), params: [name, sep], starter: starter,
          cases: rows.map(function (row) { return { stdin: row.join(real), out: val(row) + " nothing" }; }),
          rules: [{ id: "span", test: function (s) { return new RegExp("int\\s+" + name + "\\s*\\(\\s*ReadOnlySpan<\\s*char\\s*>").test(s); }, msg: "Take the line as a ReadOnlySpan<char>." }],
          hint: last ? "LastIndexOf finds the last separator, and gives -1 when there is none: -1 + 1 is the start of the line. int.TryParse takes a span." : "foreach (Range r in line.Split('" + sep + "')) counts the fields. int.TryParse takes the slice line[r].",
          answer: starter + (last
            ? "\nstatic int LastNumber(ReadOnlySpan<char> line) =>\n    int.TryParse(line[(line.LastIndexOf('" + sep + "') + 1)..], out int n) ? n : 0;"
            : "\nstatic int Number(ReadOnlySpan<char> line, int column)\n{\n    int at = 0;\n    foreach (Range r in line.Split('" + sep + "'))\n        if (at++ == column) return int.TryParse(line[r], out int n) ? n : 0;\n    return 0;\n}") };
      } }
  } });

})();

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
  /* the measuring method of D1.7, the same in every program that counts bytes */
  var BYTES = C`
static long Bytes(Action work)
{
    work();
    long before = GC.GetAllocatedBytesForCurrentThread();
    work();
    return GC.GetAllocatedBytesForCurrentThread() - before;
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
      { ul: [ "`null` is the format provider: null means the current culture. For a data file pass `CultureInfo.InvariantCulture` (5.5)." ] },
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
        "**Back:** 9.1 and 9.2 generics; 9.3 delegates; 8.3 and 8.4 interfaces; 8.8 boxing; D1.3 a generic extension block.",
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

})();

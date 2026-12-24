/* Kurenai OS — data/content/code-d4a.js
   Code · deepening module D4, Software design and architecture · Part A ·
   Patterns that earn their place, D4.1–D4.6 (docs/code-plan.md §3.2), in the
   app on the FULL runtime (where: "sandbox", invariant 105).

   Strategy (D4.1), factories (D4.2), adapter and facade (D4.3), decorator
   (D4.4), observer (D4.5), command and undo (D4.6). Each starts from code
   that hurts without the pattern, says what the pattern costs, names a case
   where plain code is better and shows the .NET type that already is it.
   8.12 (composition), 9.7 (events) and 10.5–10.9 (test doubles, SOLID) are
   linked, not repeated. Sources are String.raw templates, so C# reads as C#;
   every program agrees with .NET (tools/cs_diff.mjs).                       */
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
  function page(t) { return { page: t }; }
  function lesson(ref, o) { K.lesson(ref, o); }
  function pick(r, list) { return list[r(list.length)]; }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(s); }, msg: msg }; }
  function noUse(re, msg, id) { return { id: id || "avoid", test: function (s) { return !re.test(s); }, msg: msg }; }
  /* n classes that take or keep a <type> and have a base: written with a
     primary constructor, a field and a constructor, or a shared base class */
  function wraps(type, n, msg, id) {
    var holds = new RegExp("\\b" + type + "\\s+\\w+\\s*[,);=]");
    return { id: id, msg: msg, test: function (s) {
      return s.split(/\bclass\s+(?=\w)/).slice(1).filter(function (c) {
        return holds.test(c) && /^\w+\s*:/.test(c.replace(/\([^)]*\)/, ""));
      }).length >= n;
    } };
  }

  /* ================================================================
     D4.1 Strategy: swapping a rule
     ================================================================ */
  K.add({ concepts: {
    "strategy": { name: "Strategy", lesson: "D4.1", about: "a rule behind an interface, handed to the code that uses it" },
    "strategy-lambda": { name: "A delegate as the strategy", lesson: "D4.1", about: "when one small function is the whole rule" },
    "strategy-registry": { name: "Choosing a strategy by name", lesson: "D4.1", about: "one table from a name to a rule, and a clear answer for a name it lacks" },
    "strategy-comparers": { name: "Comparers are strategies", lesson: "D4.1", about: "IComparer<T> and IEqualityComparer<T>, handed to Sort and Dictionary" }
  } });
  lesson("D4.1", {
    aqa: "4.1.2.3",
    notes: [
      page("The problem it solves"),
      { ul: [
        "A shop sends parcels in several ways. Each way has a price and a number of days.",
        "Written as `if` chains, one idea (\"courier\") is spread over every method that asks about it."
      ] },
      run("chain", "bike was added to one method and forgotten in the other", C`foreach (string how in new[] { "post", "courier", "bike" })
    Console.WriteLine($"{how}: {Price(how, 4)}p, {Days(how)} days");

static int Price(string how, int kg)
{
    if (how == "post") return 300 + 50 * kg;
    if (how == "courier") return 900;
    if (how == "bike") return 500;
    return 0;
}

static int Days(string how)
{
    if (how == "post") return 3;
    if (how == "courier") return 1;
    return 0;
}`),
      { ul: [
        "\"0 days\" is wrong, and nothing complained. The compiler cannot know the two chains belong together.",
        "Every new way of sending means finding every chain. That is the open/closed problem of 10.8.",
        "A **design pattern** is a named answer to a problem that keeps coming back. This part has six of them. A pattern is worth using only where its problem really is."
      ] },
      page("Core idea"),
      run("carriers", "each way of sending is one class; the compiler asks for both answers", C`var ways = new ICarrier[] { new Post(), new Courier(), new Bike() };
foreach (ICarrier way in ways)
    Console.WriteLine(new Quote(way).For(4));

interface ICarrier
{
    string Name { get; }
    int Price(int kg);
    int Days { get; }
}

class Post : ICarrier
{
    public string Name => "post";
    public int Price(int kg) => 300 + 50 * kg;
    public int Days => 3;
}
class Courier : ICarrier
{
    public string Name => "courier";
    public int Price(int kg) => 900;
    public int Days => 1;
}
class Bike : ICarrier
{
    public string Name => "bike";
    public int Price(int kg) => 500;
    public int Days => 2;
}

class Quote(ICarrier carrier)
{
    public string For(int kg) => $"{carrier.Name}: {carrier.Price(kg)}p, {carrier.Days} days";
}`),
      { callout: { t: "def", h: "Strategy", body: ["One interface for a rule, one class for each version of it, and a **context**: the code that is handed a version and uses it without knowing which."] } },
      { ul: [
        "Here `ICarrier` is the strategy, `Post`, `Courier` and `Bike` are its versions, and `Quote` is the context.",
        "All that is true of a bike now stands in one place. Leave out `Days` and the program does not build.",
        "8.12 passed parts to an object in this way. This lesson asks the next questions: where is the version chosen, when is a class too much, and what if a rule remembers something?"
      ] },
      page("Rules"),
      { ul: [
        "The interface holds what **every** version can answer. A member that only one version needs does not belong there.",
        "The context calls the interface and nothing else. It never asks *which* version it has.",
        "Pass a strategy what it needs as arguments. Its own settings, such as a percentage, go in its constructor.",
        "Somebody still chooses. Do it **once**, near the edge of the program where the user's choice is read.",
        "A strategy with no fields can be shared freely. One that remembers something belongs to one context."
      ] },
      page("Variations"),
      { h: "One small function: pass a lambda" },
      run("lambda", "the rule is one sum, so it needs no class", C`int[] prices = { 1200, 450, 350 };
Console.WriteLine(Total(prices, sum => sum));
Console.WriteLine(Total(prices, sum => sum * 90 / 100));
Console.WriteLine(Total(prices, Over(1500, 200)));

static int Total(int[] prices, Func<int, int> discount) => discount(prices.Sum());

static Func<int, int> Over(int least, int off) => sum => sum >= least ? sum - off : sum;`),
      { ul: [
        "A `Func<int, int>` is already \"something that answers this question\" (9.3). It is a strategy with one nameless method.",
        "`Over` returns a rule with settings: the lambda remembers `least` and `off` (closures, 9.4).",
        "Move to an interface when the rule needs a **second** method, a name to show, or a test of its own."
      ] },
      { h: "Choose by name, in one table" },
      run("registry", "the table is the only place that lists the versions", C`var rounding = new Dictionary<string, Func<decimal, decimal>>(StringComparer.OrdinalIgnoreCase)
{
    ["down"] = x => Math.Floor(x),
    ["up"] = x => Math.Ceiling(x),
    ["nearest"] = x => Math.Round(x, MidpointRounding.AwayFromZero)
};

foreach (string name in new[] { "down", "UP", "nearest", "sideways" })
{
    if (rounding.TryGetValue(name, out var rule))
        Console.WriteLine($"{name}: {rule(2.5m)}");
    else
        Console.WriteLine($"no rule called {name}; try {string.Join(", ", rounding.Keys.Order())}");
}`),
      { ul: [
        "Adding a rule is one new line in the table. `TryGetValue` gives the unknown name a proper answer.",
        "The same table can fill a menu, or let a test run **every** rule."
      ] },
      { h: "A strategy that remembers" },
      run("state", "taking turns needs a memory, so each user gets its own", C`string[] team = { "Ada", "Kai", "Mo" };
IPicker first = new InTurn();
IPicker second = new InTurn();
Console.WriteLine($"{first.Pick(team)} {first.Pick(team)} {first.Pick(team)} {first.Pick(team)}");
Console.WriteLine(second.Pick(team));

interface IPicker { string Pick(IReadOnlyList<string> names); }

class InTurn : IPicker
{
    private int next;
    public string Pick(IReadOnlyList<string> names) => names[next++ % names.Count];
}`),
      { h: "A strategy made of strategies" },
      run("combine", "the cheapest of several is itself a carrier", C`ICarrier best = new Cheapest(new Post(), new Courier());
foreach (int kg in new[] { 2, 11, 12, 20 })
    Console.WriteLine($"{kg} kg: {best.Price(kg)}p");

interface ICarrier { int Price(int kg); }
class Post : ICarrier { public int Price(int kg) => 300 + 50 * kg; }
class Courier : ICarrier { public int Price(int kg) => 900; }

class Cheapest(params ICarrier[] all) : ICarrier
{
    public int Price(int kg) => all.Min(c => c.Price(kg));
}`),
      { ul: [ "The context cannot tell one rule from a group of rules. A thing that holds several of its own kind and answers as one is called a **composite**." ] },
      { h: "The .NET types that already are it" },
      run("comparers", "Sort and Dictionary are contexts; comparers are their strategies", C`var names = new List<string> { "pear", "Fig", "apple", "Kiwi" };

names.Sort(StringComparer.Ordinal);
Console.WriteLine(string.Join(" ", names));
names.Sort(StringComparer.OrdinalIgnoreCase);
Console.WriteLine(string.Join(" ", names));
names.Sort(new ByLength());
Console.WriteLine(string.Join(" ", names));

var stock = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase) { ["Fig"] = 3 };
Console.WriteLine(stock["FIG"]);

class ByLength : IComparer<string>
{
    public int Compare(string? a, string? b)
    {
        int byLength = (a?.Length ?? 0).CompareTo(b?.Length ?? 0);
        return byLength != 0 ? byLength : string.CompareOrdinal(a, b);
    }
}`),
      { ul: [
        "`List<T>.Sort` knows **how to sort**. The `IComparer<T>` you hand it knows **what comes first**.",
        "`Compare(a, b)` gives a negative number when a comes first, a positive one when b does, and 0 when neither does.",
        "`IEqualityComparer<T>` is the same idea for \"are these the same key?\". `StringComparer` is both.",
        "In `Ordinal` order, capitals come before small letters."
      ] },
      page("Under the hood"),
      { ul: [
        "`carrier.Price(kg)` is compiled as \"call `Price` on whatever object this is\". Which code runs is found when the program runs, from the object's own class (8.6).",
        "A delegate is an object too: a method to call and, for a lambda that captures, the object that holds the captured variables. So an interface with one method and a `Func` can be turned into each other."
      ] },
      run("both", "a lambda dressed as an IComparer, and an IComparer used as a lambda", C`IComparer<int> backwards = Comparer<int>.Create((a, b) => b.CompareTo(a));
Comparison<int> asFunction = backwards.Compare;

int[] xs = { 3, 1, 2 };
Array.Sort(xs, backwards);
Console.WriteLine(string.Join(" ", xs));
Console.WriteLine(asFunction(1, 2) > 0);`),
      page("Pitfalls"),
      { h: "A version that leaves something out — CS0535" },
      run("pit-missing", "this is the error you want: the if chain never gave it", C`ICarrier way = new Drone();
Console.WriteLine(way.Price(1));

interface ICarrier { int Price(int kg); int Days { get; } }
class Drone : ICarrier
{
    public int Price(int kg) => 700;
}`),
      { h: "A context that asks which version it has" },
      run("pit-ask", "the student rule is ignored: Till only knows Sale", C`Console.WriteLine(Till.Total(1000, new Sale()));
Console.WriteLine(Till.Total(1000, new Student()));

interface IDiscount { int Apply(int p); }
class Sale : IDiscount { public int Apply(int p) => p * 80 / 100; }
class Student : IDiscount { public int Apply(int p) => p * 90 / 100; }

static class Till
{
    public static int Total(int p, IDiscount rule) => rule is Sale ? rule.Apply(p) : p;
}`),
      "The `if` chain has come back inside the pattern. When the context needs to know something, make it a member of the interface.",
      { h: "A comparer that subtracts" },
      run("pit-subtract", "the smaller number should come first", C`int[] xs = { int.MaxValue, -1 };
Array.Sort(xs, (a, b) => a - b);
Console.WriteLine(string.Join(" ", xs));
Array.Sort(xs, (a, b) => a.CompareTo(b));
Console.WriteLine(string.Join(" ", xs));`),
      "`int.MaxValue - (-1)` does not fit in an `int` and wraps round to a negative number, which says \"already in order\". Use `CompareTo`.",
      { h: "One strategy with a memory, shared by two users" },
      run("pit-shared", "each table should start with Ada", C`var turns = new InTurn();
string[] team = { "Ada", "Kai", "Mo" };
Console.WriteLine($"table 1: {turns.Pick(team)} {turns.Pick(team)}");
Console.WriteLine($"table 2: {turns.Pick(team)} {turns.Pick(team)}");

class InTurn
{
    private int next;
    public string Pick(string[] names) => names[next++ % names.Length];
}`),
      "Give each user its own object, or pass in a function that makes one: that is a factory, D4.2.",
      { h: "A name that is not in the table — KeyNotFoundException" },
      run("pit-key", "the indexer throws; the user only made a typing mistake", C`var rules = new Dictionary<string, Func<int, int>> { ["half"] = p => p / 2 };
Console.WriteLine(rules["quarter"](100));`),
      page("Choosing"),
      { table: { head: ["Use", "When"], rows: [
        ["a plain `if` or `switch`", "the rule is used in **one** place and the cases rarely change"],
        ["a `Func` or `Action`", "the rule is one small function, chosen by the caller"],
        ["an interface and classes", "the rule has several members, settings, a memory, or tests of its own"],
        ["an abstract class (8.3)", "the versions share most of their steps and differ in one or two"]
      ] } },
      run("plain", "two cases, one place: this needs no pattern", C`Console.WriteLine(Fare(8));
Console.WriteLine(Fare(30));

static int Fare(int age) => age < 16 ? 90 : 180;`),
      { ul: [
        "**What it costs:** more types to name and to open, and at `rule.Apply(p)` you can no longer see which code will run.",
        "An interface with one implementation, made \"in case\", is all cost. Wait for the second version: turning an `if` into a strategy later is a small, safe refactoring (10.6)."
      ] },
      page("Connections"),
      { ul: [
        "**Back:** 8.12 composition, where the idea first appeared; 9.3 a table of functions; 10.8 open/closed.",
        "**Next:** D4.2 factories build the version that was chosen; D4.4 wraps one version in another; D4.11 lets a container hand it over.",
        "**Elsewhere:** 10.5's test doubles are strategies chosen by a test. D1.10 explains why a comparer of animals can sort cats.",
        "**AQA:** 4.1.2.3 *encapsulate what varies* and *program to interfaces, not implementation*."
      ] },
      page("Good practice"),
      { ul: [
        "Name the interface after the question (`ICarrier`, `IDiscount`), not after the pattern: `IStrategy` says nothing.",
        "Name a version after its rule: `CheapestFirst`, not `Strategy2`.",
        "Test each version on its own, and the context with a tiny one written for the test.",
        "Read the user's choice once, turn it into an object, and pass the object on. Do not pass the string around."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Car park tariffs*, *Share out the jobs* and *Sort by anything*." ] },
      page("Quick reference"),
      run("qr", "an interface, two versions, one table, one use", C`var greetings = new Dictionary<string, IGreeting> { ["en"] = new English(), ["fr"] = new French() };
IGreeting chosen = greetings.TryGetValue("fr", out var g) ? g : new English();
Console.WriteLine(chosen.To("Ada"));

interface IGreeting { string To(string name); }
class English : IGreeting { public string To(string name) => $"Hello, {name}"; }
class French : IGreeting { public string To(string name) => $"Bonjour, {name}"; }`),
      { ul: [
        "One question → an interface. One answer → a class. The user of the answer is **handed** one.",
        "One small function → `Func<…>`.",
        "Choose once, in a table; answer an unknown name clearly.",
        "Already in .NET: `IComparer<T>`, `IEqualityComparer<T>`, `StringComparer`."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0535", "a version does not answer every member", "Pitfalls"],
        ["KeyNotFoundException", "the table has no rule of that name", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var game = new Round(new Double());
Console.Write(game.Score(5) + " ");
game = new Round(new Capped(8));
Console.Write(game.Score(5) + " ");
Console.WriteLine(game.Score(20));

interface IBonus { int Apply(int points); }
class Double : IBonus { public int Apply(int points) => points * 2; }
class Capped(int most) : IBonus { public int Apply(int points) => Math.Min(points, most); }
class Round(IBonus bonus) { public int Score(int points) => bonus.Apply(points) + 1; }`, why: "Double gives 10, Capped(8) gives 5 and then 8; Round adds 1 to each.", concepts: ["strategy"] },
        { id: "p2", src: C`var rule = Limit(3);
Console.WriteLine($"{Count("abcd", rule)} {Count("ab", rule)} {Count("abcd", s => s.Length > 0)}");

static int Count(string text, Func<string, bool> ok) => ok(text) ? 1 : 0;
static Func<string, bool> Limit(int most) => s => s.Length <= most;`, why: "abcd is longer than 3, ab is not, and the last rule accepts any text that is not empty.", concepts: ["strategy-lambda"] },
        { id: "p3", src: C`var words = new List<string> { "bb", "a", "ccc", "aa" };
words.Sort(new Longest());
Console.WriteLine(string.Join(" ", words));

class Longest : IComparer<string>
{
    public int Compare(string? a, string? b)
    {
        int n = b!.Length.CompareTo(a!.Length);
        return n != 0 ? n : string.CompareOrdinal(a, b);
    }
}`, why: "b is compared with a, so longer words come first; the tie of aa and bb goes to ordinal order.", concepts: ["strategy-comparers"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that Report uses the rule it was given.", src: C`Console.WriteLine(new Report(new Stars()).Line("done"));

interface IFrame { string Around(string text); }
class Stars : IFrame { public string Around(string text) => $"* {text} *"; }
class Report(IFrame frame)
{
    public string Line(string text) => @@;
}`, out: "* done *", answer: "frame.Around(text)", concepts: ["strategy"] },
        { id: "f2", q: "Fill the gap so an unknown name gets the last line instead of an exception.", src: C`var units = new Dictionary<string, Func<double, double>> { ["km"] = m => m / 1000, ["cm"] = m => m * 100 };
foreach (string unit in new[] { "km", "cm", "mile" })
{
    if (units.@@(unit, out var convert)) Console.WriteLine($"{unit}: {convert(250)}");
    else Console.WriteLine($"{unit}: not known");
}`, out: "km: 0.25\ncm: 25000\nmile: not known", answer: "TryGetValue", concepts: ["strategy-registry"] }
      ],
      bug: [
        { id: "b1", q: "Each queue takes turns on its own, so both lines should read: A B.", src: C`var rule = new Turns();
var desk = new Queue(rule);
var phone = new Queue(rule);
Console.WriteLine($"{desk.Next()} {desk.Next()}");
Console.WriteLine($"{phone.Next()} {phone.Next()}");

class Turns { private int n; public string Pick() => "ABC"[n++ % 3].ToString(); }
class Queue(Turns turns) { public string Next() => turns.Pick(); }`, out: "A B\nA B", fixedText: "prints A B twice", why: "Turns remembers where it is, and both queues hold the same object. A rule with a memory belongs to one user: make a new Turns for each.", concepts: ["strategy"] },
        { id: "b2", q: "It should print the marks from highest to lowest: 91 70 55.", src: C`var marks = new List<int> { 70, 91, 55 };
marks.Sort(Comparer<int>.Create((a, b) => a > b ? 1 : -1));
Console.WriteLine(string.Join(" ", marks));`, out: "91 70 55", fixedText: "prints 91 70 55", why: "A positive answer means b comes first, so the bigger number went last. Write b.CompareTo(a): it also gives 0 for equal marks, which a comparer must.", concepts: ["strategy-comparers"] }
      ]
    },
    flashcards: [
      ["What are the three parts of the strategy pattern?", "An interface for the rule, a class for each version, and a context that is handed one and uses it."],
      ["In the strategy pattern, what must the context never ask?", "Which version it was given. It only calls the interface."],
      ["When is a Func enough as a strategy?", "When the rule is one small function with no name to show, no second method and no test of its own."],
      ["Where should the choice of strategy be made?", "Once, near the edge of the program, where the user's choice is read."],
      ["How do you add a rule when the rules sit in a dictionary?", "Write the rule and add one line to the table. Nothing that uses the rules changes."],
      ["Which .NET interface is a strategy for sorting?", "IComparer<T>: Sort knows how to sort, the comparer knows what comes first."],
      ["What does Compare(a, b) return when a comes first?", "A negative number. Positive means b comes first, and 0 means neither does."],
      ["Why must a comparer not return a - b?", "The subtraction can overflow and change its sign. Use a.CompareTo(b)."],
      ["When may one strategy object be shared by several users?", "When it has no fields that change. A rule that remembers needs one object for each user."],
      ["What does a strategy cost?", "More types to name and open, and the call no longer shows which code will run."]
    ],
    quiz: [
      { q: "A pricing rule is needed in one method, and it has two cases that have not changed for years. What fits best?", opts: ["an interface with two classes", "a dictionary of functions", "a plain conditional expression", "an abstract class with one override"], ans: 2, why: "Nothing varies and nothing is repeated, so the pattern would only add types to read." },
      { q: "Which change shows that a `Func<int, int>` has become too small for a rule?", opts: ["the rule must also give a name to show on the bill", "the rule is now used by two different methods", "the rule needs a number that is known at run time", "the rule is chosen from a table by its name"], ans: 0, why: "A second member needs an interface. A lambda can capture a number, be used twice and sit in a table." },
      { q: "`names.Sort(comparer)`: which object is the context, and which the strategy?", opts: ["the comparer is the context, the list is the strategy", "the list is the context, the comparer is the strategy", "each string is a strategy, Sort is the interface", "both are contexts, because both have methods"], ans: 1, why: "The list does the sorting and asks the comparer which of two items comes first." },
      { q: "Inside `Checkout` you find `if (discount is StudentDiscount)`. What is wrong with that?", opts: ["type tests are not allowed on interfaces", "it is slower than a virtual method call", "StudentDiscount should have been a struct", "each new discount may now need a change here"], ans: 3, why: "The context knows the versions by name again, which is what the pattern was meant to remove." },
      { q: "`Cheapest` holds several `ICarrier` objects and is an `ICarrier` itself. What does that give you?", opts: ["it is faster than asking each carrier in turn", "it can be used wherever a single carrier can", "it makes the other carriers impossible to use", "it lets the caller see which carrier was chosen"], ans: 1, why: "Code that takes an ICarrier cannot tell a group from a single one, so nothing else changes." }
    ]
  });
  K.add({ tasks: {
    "D4.1-tariffs": { lesson: "D4.1", title: "Car park tariffs", tier: "core", minutes: 25, concepts: ["strategy", "strategy-registry"],
      statement: ["A car park has three tariffs. Give each one its own class that implements the starter's `ITariff`, and keep them in **one** table, a `Dictionary<string, ITariff>`: `hourly` charges 120 for every hour that has started (60 minutes is one hour, 61 is two); `day` charges 900 however long; `evening` is free up to and including 30 minutes, then 250.", "Read lines until the input ends. `hourly 90` prints that tariff's charge. `best 90` asks **every** tariff and prints the cheapest one's name and charge; when two are equal, the name that comes first in the alphabet wins. A tariff that is not in the table prints `no tariff called <name>`."],
      starter: C`while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    int minutes = int.Parse(p[1]);
}

interface ITariff { int Charge(int minutes); }
`,
      examples: [{ stdin: "hourly 90\nday 90\nevening 90\nbest 90\nweekly 10", out: "240\n900\n250\nhourly 240\nno tariff called weekly" }],
      hidden: [{ stdin: "hourly 60\nhourly 61\nevening 30\nevening 31\nbest 30\nbest 121", out: "120\n240\n0\n250\nevening 0\nevening 250" }, { stdin: "best 0\nhourly 0\nbest 480", out: "evening 0\n0\nevening 250" }],
      rules: [uses(/Dictionary<\s*string\s*,\s*ITariff\s*>/, "Keep the tariffs in a Dictionary<string, ITariff>.", "table"), uses(/(:\s*ITariff\b[\s\S]*){3}/, "Write three classes that implement ITariff.", "three"), noUse(/(==|case)\s*"(hourly|day|evening)"/, "No if or switch on a tariff's name: look it up in the table.")],
      hints: ["Hours started: (minutes + 59) / 60, with whole-number division.", "best: tariffs.OrderBy(t => t.Value.Charge(minutes)).ThenBy(t => t.Key, StringComparer.Ordinal).First() gives a pair with a Key and a Value.", "Test for the word best first; everything else goes through tariffs.TryGetValue(p[0], out var tariff)."],
      answer: C`var tariffs = new Dictionary<string, ITariff>
{
    ["hourly"] = new Hourly(120),
    ["day"] = new Flat(900),
    ["evening"] = new Evening(30, 250)
};

while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    int minutes = int.Parse(p[1]);
    if (p[0] == "best")
    {
        var best = tariffs.OrderBy(t => t.Value.Charge(minutes)).ThenBy(t => t.Key, StringComparer.Ordinal).First();
        Console.WriteLine($"{best.Key} {best.Value.Charge(minutes)}");
    }
    else if (tariffs.TryGetValue(p[0], out var tariff)) Console.WriteLine(tariff.Charge(minutes));
    else Console.WriteLine($"no tariff called {p[0]}");
}

interface ITariff { int Charge(int minutes); }
class Hourly(int perHour) : ITariff { public int Charge(int minutes) => (minutes + 59) / 60 * perHour; }
class Flat(int price) : ITariff { public int Charge(int minutes) => price; }
class Evening(int free, int price) : ITariff { public int Charge(int minutes) => minutes <= free ? 0 : price; }` },
    "D4.1-share-out": { lesson: "D4.1", title: "Share out the jobs", tier: "stretch", minutes: 30, concepts: ["strategy"],
      statement: ["Jobs are shared between workers numbered from 0. **How** is a rule, and there are two: `turns` gives worker 0 the first job, worker 1 the next, and starts again after the last; `least` gives a job to the worker with the fewest minutes so far, and the lowest number when several are equal.", "The starter's `Share` is finished: it shares out the jobs with any `IShare`. Read the number of workers, then a line of jobs in minutes. For each rule, `turns` first, print the rule's name, a colon, the worker of each job in order, a `|`, and each worker's total. `Share` is called with a fresh rule each time, and must not be changed."],
      starter: C`int workers = int.Parse(Console.ReadLine() ?? "1");
int[] jobs = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();

static string Share(IShare rule, int workers, int[] jobs)
{
    var totals = new int[workers];
    var given = new List<int>();
    foreach (int minutes in jobs)
    {
        int worker = rule.Next(totals);
        totals[worker] += minutes;
        given.Add(worker);
    }
    return $"{string.Join(" ", given)} | {string.Join(" ", totals)}";
}

// Which worker gets the next job? totals holds each worker's minutes so far.
interface IShare { int Next(IReadOnlyList<int> totals); }
`,
      examples: [{ stdin: "2\n30 10 10 10 20", out: "turns: 0 1 0 1 0 | 60 20\nleast: 0 1 1 1 0 | 50 30" }],
      hidden: [{ stdin: "3\n5 5 5 9 1", out: "turns: 0 1 2 0 1 | 14 6 5\nleast: 0 1 2 0 1 | 14 6 5" }, { stdin: "1\n4 4", out: "turns: 0 0 | 8\nleast: 0 0 | 8" }, { stdin: "3\n50 1 1 1 1", out: "turns: 0 1 2 0 1 | 51 2 1\nleast: 0 1 2 1 2 | 50 2 2" }],
      rules: [uses(/(:\s*IShare\b[\s\S]*){2}/, "Write two classes that implement IShare.", "two"), uses(/rule\.Next\s*\(\s*totals\s*\)/, "Leave Share as it was.", "share"), noUse(/\bstatic\s+int\s+\w+\s*(;|=)/, "Keep the turn in the object, not in a static field.")],
      hints: ["The rule for turns remembers a number: return next++ % totals.Count.", "The rule for least looks through totals and keeps the index of the smallest; use < and not <=, so the first one wins.", "Console.WriteLine($\"turns: {Share(new Turns(), workers, jobs)}\"); and the same for the other rule."],
      answer: C`int workers = int.Parse(Console.ReadLine() ?? "1");
int[] jobs = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();
Console.WriteLine($"turns: {Share(new Turns(), workers, jobs)}");
Console.WriteLine($"least: {Share(new LeastBusy(), workers, jobs)}");

static string Share(IShare rule, int workers, int[] jobs)
{
    var totals = new int[workers];
    var given = new List<int>();
    foreach (int minutes in jobs)
    {
        int worker = rule.Next(totals);
        totals[worker] += minutes;
        given.Add(worker);
    }
    return $"{string.Join(" ", given)} | {string.Join(" ", totals)}";
}

// Which worker gets the next job? totals holds each worker's minutes so far.
interface IShare { int Next(IReadOnlyList<int> totals); }

class Turns : IShare
{
    private int next;
    public int Next(IReadOnlyList<int> totals) => next++ % totals.Count;
}

class LeastBusy : IShare
{
    public int Next(IReadOnlyList<int> totals)
    {
        int best = 0;
        for (int i = 1; i < totals.Count; i++)
            if (totals[i] < totals[best]) best = i;
        return best;
    }
}` },
    "D4.1-sort-by": { lesson: "D4.1", title: "Sort by anything", tier: "stretch", minutes: 35, concepts: ["strategy-comparers", "strategy-lambda"],
      statement: ["The first line names how to sort, in order of importance: `name` (ordinal), `mark` (lowest first) or `length` (of the name, shortest first). A `-` in front turns a key round. So `-mark name` puts the highest mark first, and people with the same mark in name order.", "Read that line, then lines of a name and a mark until the input ends. Build **one** `IComparer<Row>` from the keys, call `Sort` once with it, and print the names on one line. When every key says two rows are equal, go by name, ordinal. A key that is not known prints only `cannot sort by <key>`, without its `-`."],
      starter: C`string[] keys = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
var rows = new List<Row>();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    rows.Add(new Row(p[0], int.Parse(p[1])));
}

record Row(string Name, int Mark);
`,
      examples: [{ stdin: "-mark name\nMo 71\nAda 90\nKai 71\nLin 55", out: "Ada Kai Mo Lin" }, { stdin: "size\nMo 71", out: "cannot sort by size" }],
      hidden: [{ stdin: "length -name\nMo 1\nAda 2\nKai 3\nJo 4", out: "Mo Jo Kai Ada" }, { stdin: "mark\nZed 5\nAnn 5\nBob 4", out: "Bob Ann Zed" }, { stdin: "-length\nBo 1\nAl 2\nCara 3", out: "Cara Al Bo" }, { stdin: "name -age\nBo 1", out: "cannot sort by age" }],
      rules: [uses(/IComparer<\s*Row\s*>|Comparer<\s*Row\s*>/, "Build an IComparer<Row>.", "comparer"), uses(/\.Sort\s*\(/, "Sort with rows.Sort(comparer).", "sort"), noUse(/OrderBy|ThenBy|\.Order\s*\(|\.Reverse\s*\(/, "One Sort with one comparer: no OrderBy, and no Reverse of the list.")],
      hints: ["A table: Dictionary<string, IComparer<Row>>, each made with Comparer<Row>.Create((a, b) => a.Mark.CompareTo(b.Mark)) and so on.", "Turned round: Comparer<Row>.Create((a, b) => rule.Compare(b, a)). The arguments swap places.", "All together: go through the list of comparers and return the first answer that is not 0; at the end return string.CompareOrdinal(a.Name, b.Name)."],
      answer: C`string[] keys = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
var rows = new List<Row>();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    rows.Add(new Row(p[0], int.Parse(p[1])));
}

var byName = Comparer<Row>.Create((a, b) => string.CompareOrdinal(a.Name, b.Name));
var known = new Dictionary<string, IComparer<Row>>
{
    ["name"] = byName,
    ["mark"] = Comparer<Row>.Create((a, b) => a.Mark.CompareTo(b.Mark)),
    ["length"] = Comparer<Row>.Create((a, b) => a.Name.Length.CompareTo(b.Name.Length))
};

var chosen = new List<IComparer<Row>>();
foreach (string key in keys)
{
    string name = key.TrimStart('-');
    if (!known.TryGetValue(name, out var rule))
    {
        Console.WriteLine($"cannot sort by {name}");
        return;
    }
    chosen.Add(key.StartsWith('-') ? Comparer<Row>.Create((a, b) => rule.Compare(b, a)) : rule);
}
chosen.Add(byName);
rows.Sort(new InOrder(chosen));
Console.WriteLine(string.Join(" ", rows.Select(r => r.Name)));

record Row(string Name, int Mark);

class InOrder(IReadOnlyList<IComparer<Row>> rules) : IComparer<Row>
{
    public int Compare(Row? a, Row? b)
    {
        foreach (var rule in rules)
        {
            int answer = rule.Compare(a, b);
            if (answer != 0) return answer;
        }
        return 0;
    }
}` }
  }, cards: {
    "uD41-version": { title: "Write one more version", lesson: "D4.1", concepts: ["strategy"], kind: "write",
      vary: function (r, n) {
        var k = [["AddFee", "PercentOff", "AtMost"][n % 3]];
        var m = [50 + 10 * r(9), 10 + 5 * r(6), 500 + 100 * r(6)][n % 3];
        var f = function (p) { return n % 3 === 0 ? p + m : n % 3 === 1 ? p - Math.floor(p * m / 100) : Math.min(p, m); };
        var body = n % 3 === 0 ? "price + by" : n % 3 === 1 ? "price - price * by / 100" : "Math.Min(price, by)";
        var say = n % 3 === 0 ? "adds a number to the price" : n % 3 === 1 ? "takes that many per cent off the price (work out `price * by / 100` in whole numbers and subtract it)" : "never lets the price go above that number";
        var top = "int price = int.Parse(Console.ReadLine() ?? \"0\");\nIPriceRule rule = new " + k[0] + "(" + m + ");\nConsole.WriteLine(rule.Apply(price));\n\ninterface IPriceRule { int Apply(int price); }\n";
        var a = 200 + 100 * r(5), b = 1000 + 100 * r(5);
        return { prompt: "Write the class `" + k[0] + "`, an `IPriceRule` that is made with one number and " + say + ". The starter uses it.",
          label: k[0] + "(" + m + ")", params: [k[0], String(m)], starter: top,
          cases: [{ stdin: String(a), out: String(f(a)) }, { stdin: String(b), out: String(f(b)) }],
          hint: "class Name(int by) : IPriceRule, with one public method Apply.",
          answer: top + "\nclass " + k[0] + "(int by) : IPriceRule\n{\n    public int Apply(int price) => " + body + ";\n}" };
      } },
    "uD41-lambda": { title: "A rule as a lambda", lesson: "D4.1", concepts: ["strategy-lambda"], kind: "predict",
      vary: function (r, n) {
        var a = 2 + r(4), b = 1 + r(5), x = 3 + r(6), made = n % 2 === 0;
        return { prompt: "What does this print?", label: made ? "a method that makes rules" : "two rules, one user", params: [],
          src: made
            ? "var small = Above(" + a + ");\nvar big = Above(" + (a + x) + ");\nConsole.WriteLine($\"{Keep(small)} {Keep(big)}\");\n\nstatic int Keep(Func<int, bool> rule)\n{\n    int kept = 0;\n    for (int i = 1; i <= " + (a + x + 2) + "; i++) if (rule(i)) kept++;\n    return kept;\n}\n\nstatic Func<int, bool> Above(int least) => n => n > least;"
            : "Console.WriteLine($\"{Use(n => n * " + a + ")} {Use(n => n + " + b + ")}\");\n\nstatic int Use(Func<int, int> rule) => rule(rule(" + x + "));",
          hint: made ? "Each rule remembers the number it was made with." : "Use calls the rule twice: the second call gets the first answer." };
      } },
    "uD41-table": { title: "Choose by name", lesson: "D4.1", concepts: ["strategy-registry"], kind: "write",
      vary: function (r, n) {
        var sets = [["double", "n => n * 2", function (x) { return x * 2; }, "square", "n => n * n", function (x) { return x * x; }], ["half", "n => n / 2", function (x) { return Math.trunc(x / 2); }, "next", "n => n + 1", function (x) { return x + 1; }], ["negate", "n => -n", function (x) { return -x; }, "triple", "n => n * 3", function (x) { return x * 3; }]];
        var s = pick(r, sets), x = 4 + r(9), bad = pick(r, ["cube", "zero", "root"]);
        var top = "string name = Console.ReadLine() ?? \"\";\nint number = int.Parse(Console.ReadLine() ?? \"0\");\nvar rules = new Dictionary<string, Func<int, int>>\n{\n    [\"" + s[0] + "\"] = " + s[1] + ",\n    [\"" + s[3] + "\"] = " + s[4] + "\n};\n";
        return { prompt: "Look the name up in `rules` once. Print the rule's answer for the number, or `no rule called ` and the name when the table does not have it.",
          label: s[0] + " and " + s[3], params: [s[0], s[3]], starter: top,
          cases: [{ stdin: s[0] + "\n" + x, out: String(s[2](x)) }, { stdin: s[3] + "\n" + (x + 1), out: String(s[5](x + 1)) }, { stdin: bad + "\n1", out: "no rule called " + bad }],
          rules: [{ id: "avoid", test: function (t) { return !/(==|case)\s*"/.test(t); }, msg: "Use the table: no if or switch on the name." }],
          hint: "TryGetValue(name, out var rule) answers true and hands you the function.",
          answer: top + "if (rules.TryGetValue(name, out var rule)) Console.WriteLine(rule(number));\nelse Console.WriteLine($\"no rule called {name}\");" };
      } },
    "uD41-compare": { title: "What comes first?", lesson: "D4.1", concepts: ["strategy-comparers"], kind: "predict",
      vary: function (r, n) {
        var sets = [["fig", "apple", "kiwi", "yam"], ["tea", "cocoa", "milk", "ale"], ["sun", "cloud", "rain", "fog"]];
        var w = pick(r, sets), rev = r(2), byLen = n % 2 === 0;
        var l = rev ? "b" : "a", m = rev ? "a" : "b";
        return { prompt: "What does this print?", label: byLen ? "by length, then by letter" : "one ordinal comparison", params: [],
          src: "var words = new List<string> { \"" + w.join("\", \"") + "\" };\nwords.Sort(Comparer<string>.Create((a, b) =>\n{\n" + (byLen
            ? "    int first = " + l + ".Length.CompareTo(" + m + ".Length);\n    return first != 0 ? first : string.CompareOrdinal(a, b);\n"
            : "    return string.CompareOrdinal(" + l + ", " + m + ");\n") + "}));\nConsole.WriteLine(string.Join(\" \", words));",
          hint: "A comparison written with b before a runs the order backwards. A tie goes to the next line." };
      } }
  } });

  /* ================================================================
     D4.2 Factories: one place that builds things
     ================================================================ */
  K.add({ concepts: {
    "factory": { name: "One place that chooses the class", lesson: "D4.2", about: "a method that decides what to build and gives back the interface" },
    "factory-named": { name: "Named ways to build", lesson: "D4.2", about: "static methods such as FromMinutes, with the constructor private" },
    "factory-func": { name: "Handing over a maker", lesson: "D4.2", about: "a Func<T> for code that needs many objects, or needs one later" },
    "factory-family": { name: "Parts that belong together", lesson: "D4.2", about: "one object that builds a whole matching set" }
  } });
  lesson("D4.2", {
    aqa: "4.1.2.3",
    notes: [
      page("The problem it solves"),
      { ul: [
        "`new Comma()` names a class. A line that names a class is tied to it.",
        "One such line is fine. The trouble starts when the line also **chooses** (\"if the user said csv, build this, otherwise that\") and the choice is written out in several places."
      ] },
      run("copies", "the same choice, twice; the second copy is out of date", C`string[] row = { "Ada", "91" };
foreach (string kind in new[] { "csv", "bars" })
{
    Console.WriteLine($"on screen: {Preview(kind, row)}");
    Console.WriteLine($"in the file: {Save(kind, row)}");
}

static string Preview(string kind, string[] row)
{
    IRowStyle style = kind == "csv" ? new Joined(",") : kind == "bars" ? new Joined(" | ") : new Joined(" ");
    return style.Write(row);
}

static string Save(string kind, string[] row)
{
    IRowStyle style = kind == "csv" ? new Joined(",") : new Joined(" ");
    return style.Write(row);
}

interface IRowStyle { string Write(string[] cells); }
class Joined(string between) : IRowStyle { public string Write(string[] cells) => string.Join(between, cells); }`),
      { ul: [
        "The screen shows bars and the file does not. `Save` is right for every kind it knows; it never heard of the new one.",
        "D4.1 took the rule out of the `if`. The `if` that **picks** the rule is still there, and it wants one home too."
      ] },
      page("Core idea"),
      run("home", "every caller asks the same method", C`string[] row = { "Ada", "91" };
foreach (string kind in new[] { "csv", "bars", "wide" })
    Console.WriteLine($"{kind}: {RowStyles.For(kind).Write(row)}");

static class RowStyles
{
    public static IRowStyle For(string kind) => kind switch
    {
        "csv" => new Joined(","),
        "bars" => new Joined(" | "),
        "wide" => new Padded(8),
        _ => throw new ArgumentException($"no row style called {kind}", nameof(kind))
    };
}

interface IRowStyle { string Write(string[] cells); }
class Joined(string between) : IRowStyle { public string Write(string[] cells) => string.Join(between, cells); }
class Padded(int width) : IRowStyle { public string Write(string[] cells) => string.Concat(cells.Select(c => c.PadRight(width))).TrimEnd(); }`),
      { callout: { t: "def", h: "Factory", body: ["A method or an object whose job is to **build** other objects. The caller says what it needs, and gets back an interface. It does not learn which class it was given, or what that class needed."] } },
      { ul: [
        "`RowStyles.For` is the only place that names `Joined` and `Padded`. A new style is one new line there.",
        "The return type is `IRowStyle`, so a caller **cannot** depend on the class by accident.",
        "An unknown kind is refused in the same place, with one message."
      ] },
      "The word covers five things, from smallest to largest:",
      { table: { head: ["Name", "What it is"], rows: [
        ["static factory method", "a static method on the type itself: `TimeSpan.FromMinutes(90)`"],
        ["simple factory", "one method that picks a class: `RowStyles.For(kind)`"],
        ["a maker", "a `Func<T>` passed to code that will need objects later"],
        ["factory method", "a virtual method that a derived class overrides to choose the part"],
        ["abstract factory", "an interface that builds a **set** of parts that match"]
      ] } },
      page("Rules"),
      { ul: [
        "Return the interface (or the base class) that callers need, and nothing narrower.",
        "Decide what happens when the request makes no sense: throw, or offer a `Try…` form as `int.TryParse` does. Never build something else quietly.",
        "Say in the name whether each call gives a **new** object. In .NET `Create…` nearly always builds one. `Get…` may hand you one that is shared, and so may some `From…` methods: `StringComparer.FromComparison` does.",
        "A factory builds, and stops there. It does not print, save or start anything."
      ] },
      page("Variations"),
      { h: "Named ways to build one type" },
      run("named", "two doubles cannot be two constructors, but they can be two names", C`Console.WriteLine(Angle.FromDegrees(180));
Console.WriteLine(Angle.FromTurns(0.25));
Console.WriteLine(TimeSpan.FromMinutes(90) == TimeSpan.FromHours(1.5));

class Angle
{
    private readonly double degrees;
    private Angle(double degrees) => this.degrees = degrees;

    public static Angle FromDegrees(double d) => new Angle(d);
    public static Angle FromTurns(double t) => new Angle(t * 360);

    public override string ToString() => $"{degrees} degrees";
}`),
      { ul: [
        "`new Angle(0.25)` would leave the reader guessing: a quarter of what?",
        "The constructor is private, so these are the only ways in. 7.4 used the same trick for `Parse`."
      ] },
      { h: "Hand over a maker" },
      run("maker", "the wave needs many enemies, and must not know which kind", C`var wave = new Wave(() => new Bat());
wave.Start(3);
wave.Hit(0);
Console.WriteLine(wave);

interface IEnemy { int Health { get; } void Hurt(); }
class Bat : IEnemy
{
    public int Health { get; private set; } = 2;
    public void Hurt() => Health--;
}

class Wave(Func<IEnemy> make)
{
    private readonly List<IEnemy> all = new();
    public void Start(int count) { for (int i = 0; i < count; i++) all.Add(make()); }
    public void Hit(int i) => all[i].Hurt();
    public override string ToString() => string.Join(" ", all.Select(e => e.Health));
}`),
      { ul: [
        "`Func<IEnemy>` means \"call me and you get an enemy\". `Wave` decides **when** and **how many**; the caller decides **what**.",
        "Pass an object when one is enough. Pass a maker when the code needs several, or may need none."
      ] },
      { h: "A factory with a memory" },
      run("numbers", "one object gives every invoice its number", C`var invoices = new InvoiceFactory("INV", 41);
Console.WriteLine(invoices.For("Ada", 1200));
Console.WriteLine(invoices.For("Kai", 450));

record Invoice(string Number, string Customer, int Pence);

class InvoiceFactory(string prefix, int last)
{
    public Invoice For(string customer, int pence) => new($"{prefix}-{++last}", customer, pence);
}`),
      { ul: [ "The customer's code gives what it knows. The factory adds what it should not have to know: here, the next number." ] },
      { h: "A set of parts that match" },
      run("family", "choose the kit once and every part agrees", C`foreach (IKit kit in new IKit[] { new PlainKit(), new FancyKit() })
{
    Console.WriteLine(kit.Title("Marks"));
    Console.WriteLine(kit.Line("Ada", 91));
}

interface IKit { string Title(string text); string Line(string name, int mark); }

class PlainKit : IKit
{
    public string Title(string text) => text.ToUpper();
    public string Line(string name, int mark) => $"{name}: {mark}";
}
class FancyKit : IKit
{
    public string Title(string text) => $"~ {text} ~";
    public string Line(string name, int mark) => $"~ {name} got {mark} ~";
}`),
      { ul: [
        "This is an **abstract factory**: several `make` methods behind one interface. Its parts are strings here; in a window they would be buttons and menus.",
        "You cannot end up with a plain title over fancy lines, because nobody chooses the parts one by one."
      ] },
      { h: "A derived class chooses the part" },
      run("method", "the base class writes the steps and leaves one new to its children", C`Console.WriteLine(new DayReport().Text(3));
Console.WriteLine(new WeekReport().Text(3));

abstract class Report
{
    protected abstract IUnit MakeUnit();
    public string Text(int n) => $"last {n * MakeUnit().Days} days";
}
class DayReport : Report { protected override IUnit MakeUnit() => new Day(); }
class WeekReport : Report { protected override IUnit MakeUnit() => new Week(); }

interface IUnit { int Days { get; } }
class Day : IUnit { public int Days => 1; }
class Week : IUnit { public int Days => 7; }`),
      { ul: [ "This one is the **factory method** pattern. It needs inheritance, so reach for it only when the class hierarchy is there already. Otherwise hand over a maker." ] },
      { h: "Building that has to wait" },
      run("async", "a constructor cannot be async, but a static method can", C`Settings s = await Settings.LoadAsync("night");
Console.WriteLine(s.Theme);

class Settings
{
    public string Theme { get; }
    private Settings(string theme) => Theme = theme;

    public static async Task<Settings> LoadAsync(string profile)
    {
        string theme = await ReadAsync(profile);
        return new Settings(theme);
    }

    private static async Task<string> ReadAsync(string profile)
    {
        await Task.Delay(1);
        return profile == "night" ? "dark" : "light";
    }
}`),
      { ul: [ "Nobody can hold a `Settings` that is only half loaded: the object is made after the waiting is over (11.5)." ] },
      page("Under the hood"),
      { h: "The .NET types that already are it" },
      run("dotnet", "GetEnumerator makes a walker; Lazy and GetOrAdd call your maker", C`using System.Collections.Concurrent;

IEnumerable<int> numbers = new[] { 7, 8, 9 };
using var one = numbers.GetEnumerator();
using var two = numbers.GetEnumerator();
one.MoveNext(); one.MoveNext(); two.MoveNext();
Console.WriteLine($"{one.Current} {two.Current}");

var list = new Lazy<string>(() => { Console.WriteLine("(building)"); return "the word list"; });
Console.WriteLine("nothing built yet");
Console.WriteLine(list.Value);
Console.WriteLine(list.Value);

var sizes = new ConcurrentDictionary<string, int>();
Console.WriteLine(sizes.GetOrAdd("apple", word => word.Length));
Console.WriteLine(sizes.GetOrAdd("apple", word => -1));`),
      { ul: [
        "`IEnumerable<T>.GetEnumerator()` is a factory method: a list, an array and a tree each build their own kind of walker, and `foreach` does not care which.",
        "`Lazy<T>` takes a maker and calls it the first time `Value` is read. After that it hands back the same object.",
        "`GetOrAdd` calls the maker only for a key it lacks. With several threads it may call it more than once and keep one answer, so the maker should do nothing but build.",
        "`Task.FromResult`, `Encoding.GetEncoding` and `StringComparer.FromComparison` are static factory methods."
      ] },
      page("Pitfalls"),
      { h: "Building the interface itself — CS0144" },
      run("pit-new", "somebody has to name a class; let it be the factory", C`IRowStyle style = new IRowStyle();

interface IRowStyle { string Write(string[] cells); }`),
      { h: "Going round the factory — CS0122" },
      run("pit-private", "the private constructor sends everybody to the named methods", C`var a = new Angle(90);

class Angle
{
    private Angle(double degrees) { }
    public static Angle FromDegrees(double d) => new Angle(d);
}`),
      { h: "A maker that hands out the same object" },
      run("pit-same", "one light was switched on, and all three are on", C`var lamp = new Lamp();
Func<Lamp> make = () => lamp;

Lamp[] street = { make(), make(), make() };
street[0].On = true;
Console.WriteLine(string.Join(" ", street.Select(l => l.On)));

class Lamp { public bool On; }`),
      "The lambda captured one lamp. The `new` belongs **inside** it: `() => new Lamp()`.",
      { h: "A default that hides a typing mistake" },
      run("pit-default", "cvs is not csv, and nobody is told", C`Console.WriteLine(Separator("cvs"));

static string Separator(string kind) => kind switch
{
    "csv" => "comma",
    "tsv" => "tab",
    _ => "space"
};`),
      "Throw, or answer false from a `Try…` method. A wrong object found three screens later costs far more than an exception here.",
      { h: "Casting the answer back — InvalidCastException" },
      run("pit-cast", "the caller guessed the class, and guessed wrong", C`IPet pet = Pets.For("fish");
Console.WriteLine(((Dog)pet).Walk());

interface IPet { string Name { get; } }
class Dog : IPet { public string Name => "dog"; public string Walk() => "out we go"; }
class Fish : IPet { public string Name => "fish"; }
static class Pets { public static IPet For(string kind) => kind == "dog" ? new Dog() : new Fish(); }`),
      "If callers cast what a factory returns, the interface is missing something they need. Fix the interface.",
      page("Choosing"),
      { table: { head: ["Use", "When"], rows: [
        ["plain `new`", "there is one class, and the code that needs it knows what it needs"],
        ["a static factory method", "there are several ways to build one type, or building can fail or must wait"],
        ["one choosing method", "a name, a setting or a line of a file decides the class"],
        ["a `Func<T>`", "the code needs objects later, or an unknown number of them"],
        ["an abstract factory", "several parts must come from the same set"]
      ] } },
      run("plain", "nothing varies here, so nothing is gained by hiding new", C`var basket = new List<string> { "tea", "milk" };
var total = new Money(350);
Console.WriteLine($"{basket.Count} things, {total.Pence}p");

record Money(int Pence);`),
      { ul: [
        "**What it costs:** one more stop on the way to the code. \"Go to definition\" lands on an interface and a method, not on the class that runs.",
        "A `CustomerFactory` whose one method is `new Customer(name)` hides nothing and helps nobody. Delete it."
      ] },
      page("Connections"),
      { ul: [
        "**Back:** 7.4 `Parse` and `TryParse`, the first factories you wrote; 9.4 closures; D4.1 the rules that get built here.",
        "**Next:** D4.4 a factory is where decorators are stacked; D4.11 the container is one large factory, filled in once.",
        "**Elsewhere:** 11.6 `Task.FromResult`. T1's `IHttpClientFactory` is a factory that decides when connections are used again.",
        "**AQA:** 4.1.2.3 *program to interfaces, not implementation*: a factory is what lets the caller do it."
      ] },
      page("Good practice"),
      { ul: [
        "Keep the choice next to the edge where the name comes in: a menu, a setting, a file.",
        "Test the factory with one line per kind, and one for a kind that does not exist.",
        "Do not let a factory grow settings that only one of its products needs.",
        "Prefer `Func<IEnemy>` to an `IEnemyFactory` with one method. It says the same with one type fewer."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Questions from lines*, *A maker for every monster* and *Three writing kits*." ] },
      page("Quick reference"),
      run("qr", "a name, a choice and a maker", C`Console.WriteLine(Shapes.For("square", 3).Area);
Func<IShape> make = () => Shapes.For("circle", 1);
Console.WriteLine(make().Area.ToString("F2"));

interface IShape { double Area { get; } }
record Square(double Side) : IShape { public double Area => Side * Side; }
record Circle(double Radius) : IShape { public double Area => Math.PI * Radius * Radius; }

static class Shapes
{
    public static IShape For(string kind, double size) => kind switch
    {
        "square" => new Square(size),
        "circle" => new Circle(size),
        _ => throw new ArgumentException($"no shape called {kind}")
    };
}`),
      { ul: [
        "Return the interface; refuse what you do not know.",
        "`From…` methods and a private constructor: named ways to build.",
        "`Func<T>`: a maker for \"later\" or \"many\". Put `new` inside the lambda.",
        "Already in .NET: `GetEnumerator`, `Lazy<T>`, `TimeSpan.FromMinutes`, `GetOrAdd`."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0144", "an interface or abstract class cannot be built with new", "Pitfalls"],
        ["CS0122", "the constructor is private: use the factory method", "Pitfalls"],
        ["InvalidCastException", "the caller guessed which class it had", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`int made = 0;
Func<string> tag = () => $"T{++made}";
string first = tag();
string second = tag();
Console.WriteLine($"{first} {second} {first} {tag()}");`, why: "Each call runs the maker again; the variables keep the strings they were given.", concepts: ["factory-func"] },
        { id: "p2", src: C`Console.WriteLine($"{Length.FromMetres(2)} {Length.FromCentimetres(250)}");

class Length
{
    private readonly double m;
    private Length(double m) => this.m = m;
    public static Length FromMetres(double x) => new(x);
    public static Length FromCentimetres(double x) => new(x / 100);
    public override string ToString() => $"{m}m";
}`, why: "Both methods store metres, so 250 centimetres become 2.5m.", concepts: ["factory-named"] },
        { id: "p3", src: C`IKit kit = Kits.For(night: true);
Console.WriteLine($"{kit.Paper()} {kit.Ink()}");

interface IKit { string Paper(); string Ink(); }
class DayKit : IKit { public string Paper() => "white"; public string Ink() => "black"; }
class NightKit : IKit { public string Paper() => "navy"; public string Ink() => "cream"; }
static class Kits { public static IKit For(bool night) => night ? new NightKit() : new DayKit(); }`, why: "The kit is chosen once, and both parts come from it.", concepts: ["factory-family"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap with the type of a maker of doors.", src: C`Console.WriteLine(Build(() => new Door("oak"), 2));

static string Build(@@ make, int n)
{
    var doors = new List<Door>();
    for (int i = 0; i < n; i++) doors.Add(make());
    return string.Join(" ", doors.Select(d => d.Wood));
}

record Door(string Wood);`, out: "oak oak", answer: "Func<Door>", concepts: ["factory-func"] },
        { id: "f2", q: "Fill the gap so nobody can build a Token except through Fresh.", src: C`Console.WriteLine(Token.Fresh().Id);

class Token
{
    private static int last = 100;
    public int Id { get; }
    @@ Token(int id) => Id = id;
    public static Token Fresh() => new Token(++last);
}`, out: "101", answer: "private", concepts: ["factory-named"] }
      ],
      bug: [
        { id: "b1", q: "A kind that is not known must be refused. It should print: tea, then no drink called juice.", src: C`foreach (string kind in new[] { "tea", "juice" })
{
    try { Console.WriteLine(Drinks.For(kind).Name); }
    catch (ArgumentException e) { Console.WriteLine(e.Message); }
}

interface IDrink { string Name { get; } }
class Tea : IDrink { public string Name => "tea"; }
class Coffee : IDrink { public string Name => "coffee"; }
static class Drinks
{
    public static IDrink For(string kind) => kind switch { "coffee" => new Coffee(), _ => new Tea() };
}`, out: "tea\nno drink called juice", fixedText: "refuses juice", why: "The discard arm answers every unknown name with tea. Give tea its own arm, and let _ throw new ArgumentException($\"no drink called {kind}\").", concepts: ["factory"] },
        { id: "b2", q: "Each player has a bag of their own. It should print: 1 0.", src: C`var players = Join(2, new List<string>());
players[0].Add("map");
Console.WriteLine($"{players[0].Count} {players[1].Count}");

static List<List<string>> Join(int n, List<string> bag)
{
    var all = new List<List<string>>();
    for (int i = 0; i < n; i++) all.Add(bag);
    return all;
}`, out: "1 0", fixedText: "prints 1 0", why: "Join was handed one bag and gave it to everybody. Hand it a maker, Func<List<string>>, and call it once for each player.", concepts: ["factory-func"] }
      ]
    },
    flashcards: [
      ["What is a factory?", "A method or object whose job is to build other objects and hand them back behind an interface."],
      ["Which problem does one choosing method solve?", "The same choice of class written in several places, where one copy goes out of date."],
      ["What should a factory return: the class or the interface?", "The interface callers need, so they cannot depend on the class by accident."],
      ["What should a factory do with a kind it does not know?", "Throw, or answer false from a Try method. Never quietly build something else."],
      ["Why use static methods such as FromMinutes instead of constructors?", "They have names, so two ways to build from the same types can exist, and each says what its number means."],
      ["When do you pass Func<T> instead of a T?", "When the code needs several objects, or may need one later, or perhaps none."],
      ["What is an abstract factory?", "An interface with several build methods whose parts belong to one matching set."],
      ["What is the factory method pattern?", "A base class calls a virtual method to get a part, and derived classes override it to choose the part."],
      ["How do you build an object that must await something first?", "A static async method that waits, then calls a private constructor. A constructor cannot be async."],
      ["When does Lazy<T> call its maker?", "The first time Value is read. After that it gives back the same object."],
      ["When is a factory a waste?", "When there is one class and no choice: plain new says it better."]
    ],
    quiz: [
      { q: "Three methods each contain the same `switch` that builds an exporter from a name. What is the first thing to do?", opts: ["give every exporter a public name property", "move the switch into one method that returns the interface", "replace the exporters with one class full of flags", "make the three methods static so they can share"], ans: 1, why: "The repeated choice is the problem, and one method gives it one home." },
      { q: "`new Temperature(20)` could mean Celsius or Fahrenheit. Which design removes the doubt?", opts: ["a second constructor that also takes a double", "a comment above the constructor of the class", "a public setter for the scale, called afterwards", "static methods FromCelsius and FromFahrenheit"], ans: 3, why: "Two constructors with one double cannot both exist, while two method names can." },
      { q: "A game level takes a `Func<IMonster>`. What can it do that it could not do with an `IMonster`?", opts: ["make as many separate monsters as it needs", "find out which class the monsters belong to", "change the interface while the game runs", "stop the caller from choosing the monster"], ans: 0, why: "One object is one monster; a maker can be called again for each new one." },
      { q: "`var x = new Lazy<Report>(Build);` and `Value` is never read. How often did `Build` run?", opts: ["once, when the Lazy was made", "once, at the end of the program", "never", "it depends on the garbage collector"], ans: 2, why: "Lazy keeps the maker and calls it only when Value is first read." },
      { q: "Which is the best reason to delete a factory class?", opts: ["it returns an interface instead of a class", "its only method calls one constructor, and always has", "it throws an exception for an unknown name", "it is called from more than one place"], ans: 1, why: "With no choice, no name and no wait to hide, it is only an extra stop for the reader." }
    ]
  });
  K.add({ tasks: {
    "D4.2-questions": { lesson: "D4.2", title: "Questions from lines", tier: "core", minutes: 30, concepts: ["factory"],
      statement: ["A quiz file holds one question a line, its parts separated by `|`. Three kinds: `choice|Which is a gas?|iron,neon,salt|neon`, `truth|A byte is 8 bits.|true` and `number|Pi to one place?|3.1|0.05`, where the last part is how far off an answer may be.", "Write `Questions.From(string line)`, which returns the right `IQuestion` and throws `ArgumentException` for a kind it does not know. It is the only place that names your question classes. `Ask` gives the text; a choice adds its options as ` (iron, neon, salt)` and a truth adds ` (true or false)`. `Check` ignores capitals, and a number answer that is not a number is wrong.", "Read lines in pairs, a question and then an answer, until the input ends. Print the question, then `right` or `wrong`. When the kind is not known, print `cannot read: <kind>` instead of both. Every question that is known is well formed."],
      starter: C`while (Console.ReadLine() is string line && line != "")
{
    string answer = Console.ReadLine() ?? "";
}

interface IQuestion
{
    string Ask();
    bool Check(string answer);
}
`,
      examples: [{ stdin: "choice|Which is a gas?|iron,neon,salt|neon\nNeon\ntruth|A byte is 8 bits.|true\nfalse\nnumber|Pi to one place?|3.1|0.05\n3.14\nmatch|a|b\nb", out: "Which is a gas? (iron, neon, salt)\nright\nA byte is 8 bits. (true or false)\nwrong\nPi to one place?\nright\ncannot read: match" }],
      hidden: [{ stdin: "number|How many?|12|0\ntwelve\nnumber|How many?|12|0\n12", out: "How many?\nwrong\nHow many?\nright" }, { stdin: "truth|0 is even.|true\nTRUE\nchoice|First?|a,b|a\nb", out: "0 is even. (true or false)\nright\nFirst? (a, b)\nwrong" }, { stdin: "essay|Why?\nbecause\nnumber|Half?|0.5|0.1\n0.7", out: "cannot read: essay\nHalf?\nwrong" }],
      rules: [uses(/IQuestion\s+From\s*\(\s*string/, "Write IQuestion From(string line) in a class called Questions.", "from"), uses(/Questions\s*\.\s*From\s*\(/, "Call Questions.From from the loop.", "call"), uses(/ArgumentException/, "Refuse an unknown kind with ArgumentException.", "throw"), noUse(/\bis\s+(not\s+)?(?!IQuestion)[A-Z]\w*Question\b|\(\s*(Choice|Truth|Number)(Question)?\s*\)\s*\w/, "The loop must not ask which class it was given.")],
      hints: ["string[] p = line.Split('|'); return p[0] switch { \"choice\" => new Choice(p[1], p[2].Split(','), p[3]), … };", "In the loop: try { IQuestion q = Questions.From(line); … } catch (ArgumentException e) { Console.WriteLine(e.Message); }", "Numbers: double.TryParse(answer, CultureInfo.InvariantCulture, out double x) && Math.Abs(x - value) <= within."],
      answer: C`using System.Globalization;

while (Console.ReadLine() is string line && line != "")
{
    string answer = Console.ReadLine() ?? "";
    try
    {
        IQuestion question = Questions.From(line);
        Console.WriteLine(question.Ask());
        Console.WriteLine(question.Check(answer) ? "right" : "wrong");
    }
    catch (ArgumentException e) { Console.WriteLine(e.Message); }
}

static class Questions
{
    public static IQuestion From(string line)
    {
        string[] p = line.Split('|');
        return p[0] switch
        {
            "choice" => new Choice(p[1], p[2].Split(','), p[3]),
            "truth" => new Truth(p[1], p[2]),
            "number" => new Number(p[1], Read(p[2]), Read(p[3])),
            _ => throw new ArgumentException($"cannot read: {p[0]}")
        };
    }

    private static double Read(string text) => double.Parse(text, CultureInfo.InvariantCulture);
}

interface IQuestion
{
    string Ask();
    bool Check(string answer);
}

class Choice(string text, string[] options, string right) : IQuestion
{
    public string Ask() => $"{text} ({string.Join(", ", options)})";
    public bool Check(string answer) => answer.Equals(right, StringComparison.OrdinalIgnoreCase);
}

class Truth(string text, string right) : IQuestion
{
    public string Ask() => $"{text} (true or false)";
    public bool Check(string answer) => answer.Equals(right, StringComparison.OrdinalIgnoreCase);
}

class Number(string text, double value, double within) : IQuestion
{
    public string Ask() => text;
    public bool Check(string answer) =>
        double.TryParse(answer, CultureInfo.InvariantCulture, out double x) && Math.Abs(x - value) <= within;
}` },
    "D4.2-monsters": { lesson: "D4.2", title: "A maker for every monster", tier: "core", minutes: 25, concepts: ["factory-func", "factory"],
      statement: ["The starter's `Level` is finished: it takes a **maker**, builds as many monsters as it is told, and lets you hit one of them. It must not be changed.", "Write `Makers.For(string kind)`, which returns a `Func<IMonster>`. A `slime` starts with 10 health and loses exactly the damage. A `golem` starts with 30 and its armour takes 5 off every hit, never below 0. Health never goes below 0. For any other kind `For` itself throws `ArgumentException`.", "The first line is a kind and a number of monsters. Then come lines of a monster's index and the damage. After the last, print every monster's health on one line. An unknown kind prints only `no monster called <kind>`."],
      starter: C`string[] first = (Console.ReadLine() ?? "").Split(' ');
int count = int.Parse(first[1]);

class Level
{
    private readonly List<IMonster> monsters = new();
    public Level(Func<IMonster> make, int count)
    {
        for (int i = 0; i < count; i++) monsters.Add(make());
    }
    public void Hit(int index, int damage) => monsters[index].Hurt(damage);
    public override string ToString() => string.Join(" ", monsters.Select(m => m.Health));
}

interface IMonster
{
    int Health { get; }
    void Hurt(int damage);
}
`,
      examples: [{ stdin: "slime 3\n0 4\n2 12", out: "6 10 0" }, { stdin: "ghost 2\n0 1", out: "no monster called ghost" }],
      hidden: [{ stdin: "golem 2\n0 4\n0 12\n1 40", out: "23 0" }, { stdin: "slime 2", out: "10 10" }, { stdin: "golem 1\n0 5\n0 6", out: "29" }],
      rules: [uses(/Func<\s*IMonster\s*>\s+For\s*\(/, "Makers.For returns a Func<IMonster>.", "maker"), uses(/monsters\.Add\s*\(\s*make\s*\(\s*\)\s*\)/, "Leave Level as it was.", "level")],
      hints: ["public static Func<IMonster> For(string kind) => kind switch { \"slime\" => () => new Slime(), … };", "Both monsters can share one class: Monster(int health, int armour), whose Hurt takes off Math.Max(0, damage - armour).", "Call Makers.For inside a try before you build the Level; the catch prints the message and returns."],
      answer: C`string[] first = (Console.ReadLine() ?? "").Split(' ');
int count = int.Parse(first[1]);
Func<IMonster> maker;
try { maker = Makers.For(first[0]); }
catch (ArgumentException e)
{
    Console.WriteLine(e.Message);
    return;
}

var level = new Level(maker, count);
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    level.Hit(int.Parse(p[0]), int.Parse(p[1]));
}
Console.WriteLine(level);

static class Makers
{
    public static Func<IMonster> For(string kind) => kind switch
    {
        "slime" => () => new Monster(10, 0),
        "golem" => () => new Monster(30, 5),
        _ => throw new ArgumentException($"no monster called {kind}")
    };
}

class Monster(int health, int armour) : IMonster
{
    public int Health { get; private set; } = health;
    public void Hurt(int damage) => Health = Math.Max(0, Health - Math.Max(0, damage - armour));
}

class Level
{
    private readonly List<IMonster> monsters = new();
    public Level(Func<IMonster> make, int count)
    {
        for (int i = 0; i < count; i++) monsters.Add(make());
    }
    public void Hit(int index, int damage) => monsters[index].Hurt(damage);
    public override string ToString() => string.Join(" ", monsters.Select(m => m.Health));
}

interface IMonster
{
    int Health { get; }
    void Hurt(int damage);
}` },
    "D4.2-kits": { lesson: "D4.2", title: "Three writing kits", tier: "stretch", minutes: 30, concepts: ["factory-family", "factory"],
      statement: ["A page is written with a **kit**: a title, a list item and a closing line that belong together. `markdown` writes `# Marks`, `- Ada` and `---`. `wiki` writes `== Marks ==`, `* Ada` and `----`. `loud` writes `MARKS`, `> Ada` and as many `=` as the last title it wrote had characters.", "Read lines until the input ends. `use wiki` changes the kit; `title Marks` and `item Ada` write a part; `end` writes the closing line. The page starts with `markdown`. An unknown kit prints `no kit called <name>` and the old kit stays. The loop that reads the lines must not contain the name of any kit except the first."],
      starter: C`while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ', 2);
}
`,
      examples: [{ stdin: "title Marks\nitem Ada\nend\nuse loud\ntitle Late\nitem Kai\nend", out: "# Marks\n- Ada\n---\nLATE\n> Kai\n====" }],
      hidden: [{ stdin: "use wiki\ntitle My week\nitem Mon\nuse paper\nitem Tue\nend", out: "== My week ==\n* Mon\nno kit called paper\n* Tue\n----" }, { stdin: "use loud\ntitle A bc\ntitle Hello\nend\nuse markdown\nitem x", out: "A BC\nHELLO\n=====\n- x" }],
      rules: [uses(/interface\s+\w+/, "Put the three parts behind one interface.", "interface"), noUse(/"(wiki|loud)"[\s\S]*"\1"/, "Name each kit in one place only.")],
      hints: ["interface IKit { string Title(string text); string Item(string text); string End(); } and one class for each kit.", "loud remembers: its Title keeps text.Length in a field, and End gives new string('=', length).", "One method: static IKit? Find(string name) => name switch { \"markdown\" => new Markdown(), …, _ => null }; the loop keeps the old kit when the answer is null."],
      answer: C`IKit kit = Kits.Find("markdown")!;
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ', 2);
    if (p[0] == "title") Console.WriteLine(kit.Title(p[1]));
    else if (p[0] == "item") Console.WriteLine(kit.Item(p[1]));
    else if (p[0] == "end") Console.WriteLine(kit.End());
    else if (Kits.Find(p[1]) is IKit found) kit = found;
    else Console.WriteLine($"no kit called {p[1]}");
}

static class Kits
{
    public static IKit? Find(string name) => name switch
    {
        "markdown" => new Markdown(),
        "wiki" => new Wiki(),
        "loud" => new Loud(),
        _ => null
    };
}

interface IKit
{
    string Title(string text);
    string Item(string text);
    string End();
}

class Markdown : IKit
{
    public string Title(string text) => $"# {text}";
    public string Item(string text) => $"- {text}";
    public string End() => "---";
}

class Wiki : IKit
{
    public string Title(string text) => $"== {text} ==";
    public string Item(string text) => $"* {text}";
    public string End() => "----";
}

class Loud : IKit
{
    private int letters;
    public string Title(string text)
    {
        letters = text.Length;
        return text.ToUpper();
    }
    public string Item(string text) => $"> {text}";
    public string End() => new string('=', letters);
}` }
  }, cards: {
    "uD42-choice": { title: "One method that chooses", lesson: "D4.2", concepts: ["factory"], kind: "write",
      vary: function (r, n) {
        var sets = [["Animals", "IAnimal", "Sound", "Cow", "moo", "Duck", "quack"], ["Greetings", "IGreeting", "Text", "Formal", "Good day", "Short", "Hi"], ["Signals", "ISignal", "Shape", "Stop", "octagon", "Yield", "triangle"]];
        var s = sets[n % 3], a = s[3].toLowerCase(), b = s[5].toLowerCase(), bad = pick(r, ["other", "none", "extra"]);
        if (r(2)) { var t = a; a = b; b = t; }
        var top = "try { Console.WriteLine(" + s[0] + ".For(Console.ReadLine() ?? \"\")." + s[2] + "); }\ncatch (ArgumentException) { Console.WriteLine(\"refused\"); }\n\ninterface " + s[1] + " { string " + s[2] + " { get; } }\nclass " + s[3] + " : " + s[1] + " { public string " + s[2] + " => \"" + s[4] + "\"; }\nclass " + s[5] + " : " + s[1] + " { public string " + s[2] + " => \"" + s[6] + "\"; }\n";
        var of = function (k) { return k === s[3].toLowerCase() ? s[4] : s[6]; };
        return { prompt: "Write the static class `" + s[0] + "` with one method `For`. It returns the `" + s[1] + "` for `" + a + "` or `" + b + "`, and throws `ArgumentException` for anything else.",
          label: s[0] + ".For", params: [s[0], a, b], starter: top,
          cases: [{ stdin: a, out: of(a) }, { stdin: b, out: of(b) }, { stdin: bad, out: "refused" }],
          hint: "public static " + s[1] + " For(string kind) => kind switch { … }; the _ arm throws.",
          answer: top + "\nstatic class " + s[0] + "\n{\n    public static " + s[1] + " For(string kind) => kind switch\n    {\n        \"" + s[3].toLowerCase() + "\" => new " + s[3] + "(),\n        \"" + s[5].toLowerCase() + "\" => new " + s[5] + "(),\n        _ => throw new ArgumentException(kind)\n    };\n}" };
      } },
    "uD42-named": { title: "Add a named way to build", lesson: "D4.2", concepts: ["factory-named"], kind: "write",
      vary: function (r, n) {
        var sets = [["Weight", "FromKilos", "FromGrams", "grams", 1000, "kg"], ["Distance", "FromKilometres", "FromMetres", "metres", 1000, "km"], ["Span", "FromMinutes", "FromSeconds", "seconds", 60, "min"]];
        var s = sets[n % 3], k = 2 + r(8), j = 1 + r(4);
        var body = "    public int Value { get; }\n    private " + s[0] + "(int value) => Value = value;\n    public static " + s[0] + " " + s[2] + "(int n) => new " + s[0] + "(n);\n";
        var top = "int n = int.Parse(Console.ReadLine() ?? \"0\");\nConsole.WriteLine(" + s[0] + "." + s[1] + "(n).Value);\n\n";
        return { prompt: "`" + s[0] + "` keeps its value in " + s[3] + ". Add the static method `" + s[1] + "(int n)`, so that the first line works. The constructor stays private.",
          label: s[0] + "." + s[1], params: [s[0], s[1]], starter: top + "class " + s[0] + "\n{\n" + body + "}",
          cases: [{ stdin: String(k), out: String(k * s[4]) }, { stdin: String(j), out: String(j * s[4]) }, { stdin: "0", out: "0" }],
          rules: [{ id: "private", test: function (t) { return /private\s+(Weight|Distance|Span)\s*\(/.test(t); }, msg: "Keep the constructor private." }],
          hint: "It is static, returns the type itself, and does the conversion before it calls the constructor.",
          answer: top + "class " + s[0] + "\n{\n" + body + "    public static " + s[0] + " " + s[1] + "(int n) => new " + s[0] + "(n * " + s[4] + ");\n}" };
      } },
    "uD42-maker": { title: "New each time, or the same one?", lesson: "D4.2", concepts: ["factory-func"], kind: "predict",
      vary: function (r, n) {
        var a = 2 + r(5), b = 1 + r(5), c = 2 + r(2), same = n % 2 === 0;
        return { prompt: "What does this print?", label: same ? "the new stands outside the lambda" : "the new stands inside the lambda", params: [],
          src: (same ? "var jar = new Jar();\nFunc<Jar> make = () => jar;\n" : "Func<Jar> make = () => new Jar();\n") + "var shelf = new List<Jar>();\nfor (int i = 0; i < " + c + "; i++) shelf.Add(make());\nshelf[0].Coins += " + a + ";\nshelf[1].Coins += " + b + ";\nConsole.WriteLine(string.Join(\" \", shelf.Select(j => j.Coins)));\n\nclass Jar { public int Coins; }",
          hint: "Ask how many jars were ever built. Count the times new runs." };
      } },
    "uD42-family": { title: "Which kit did it come from?", lesson: "D4.2", concepts: ["factory-family"], kind: "predict",
      vary: function (r, n) {
        var sets = [["Winter", "coat", "boots", "Summer", "shirt", "sandals"], ["Wood", "oak table", "oak chair", "Metal", "steel table", "steel chair"], ["Sea", "blue roof", "white wall", "Forest", "green roof", "brown wall"]];
        var s = pick(r, sets), first = r(2), swap = n % 2 === 0;
        return { prompt: "What does this print?", label: swap ? "the kit is changed halfway" : "one kit, two parts", params: [],
          src: "IKit kit = Pick(" + (first ? "true" : "false") + ");\nConsole.Write(kit.Top() + \", \");\n" + (swap ? "kit = Pick(" + (first ? "false" : "true") + ");\n" : "") + "Console.WriteLine(kit.Bottom());\n\nstatic IKit Pick(bool " + s[0].toLowerCase() + ") => " + s[0].toLowerCase() + " ? new " + s[0] + "Kit() : new " + s[3] + "Kit();\n\ninterface IKit { string Top(); string Bottom(); }\nclass " + s[0] + "Kit : IKit { public string Top() => \"" + s[1] + "\"; public string Bottom() => \"" + s[2] + "\"; }\nclass " + s[3] + "Kit : IKit { public string Top() => \"" + s[4] + "\"; public string Bottom() => \"" + s[5] + "\"; }",
          hint: "Each call goes to the kit the variable holds at that moment." };
      } }
  } });

  /* ================================================================
     D4.3 Adapter and facade
     ================================================================ */
  K.add({ concepts: {
    "adapter": { name: "Adapter", lesson: "D4.3", about: "a small class that gives an object the interface your code wants" },
    "adapter-edge": { name: "Translating at the edge", lesson: "D4.3", about: "units, odd values and foreign errors turned into yours in one place" },
    "adapter-seam": { name: "A place to swap the outsider", lesson: "D4.3", about: "two suppliers or a fake behind the same interface" },
    "facade": { name: "Facade", lesson: "D4.3", about: "one small door in front of several classes" }
  } });
  lesson("D4.3", {
    aqa: "4.1.2.3",
    notes: [
      page("The problem it solves"),
      { ul: [
        "You use classes you did not write: a package, an old part of the program, another team's code. You cannot change them, and they never fit exactly.",
        "In this lesson `OldSensor` stands for such a class. It answers in **tenths of a degree Fahrenheit**, and says `-9999` when it is broken."
      ] },
      run("spread", "every user of the sensor must know its habits; the alarm does not", C`var sensor = new OldSensor();
Console.WriteLine(Screen(sensor, 1));
Console.WriteLine(Screen(sensor, 2));
Console.WriteLine(Alarm(sensor, 1));
Console.WriteLine(Alarm(sensor, 2));

static string Screen(OldSensor s, int channel)
{
    int raw = s.ReadTenthsF(channel);
    return raw == -9999 ? "no reading" : $"{(raw - 320) / 18.0:F1} C";
}

static string Alarm(OldSensor s, int channel)
{
    double celsius = (s.ReadTenthsF(channel) - 320) / 18.0;
    return celsius < 0 ? "FROST!" : "all well";
}

// From a package: we cannot change it.
class OldSensor
{
    public int ReadTenthsF(int channel) => channel == 1 ? 680 : -9999;
}`),
      { ul: [
        "A broken sensor sets off the frost alarm. The rule \"-9999 means broken\" was written once and needed twice.",
        "Every new user of `OldSensor` can make the same mistake again."
      ] },
      page("Core idea"),
      run("adapter", "one class knows the sensor; everything else sees a thermometer", C`IThermometer kitchen = new SensorThermometer(new OldSensor(), 1);
IThermometer shed = new SensorThermometer(new OldSensor(), 2);
foreach (IThermometer t in new[] { kitchen, shed })
    Console.WriteLine($"{Screen(t)}, {Alarm(t)}");

static string Screen(IThermometer t) => t.Celsius is double c ? $"{c:F1} C" : "no reading";
static string Alarm(IThermometer t) => t.Celsius < 0 ? "FROST!" : "all well";

interface IThermometer { double? Celsius { get; } }

class SensorThermometer(OldSensor sensor, int channel) : IThermometer
{
    public double? Celsius
    {
        get
        {
            int raw = sensor.ReadTenthsF(channel);
            return raw == -9999 ? null : (raw - 320) / 18.0;
        }
    }
}

// From a package: we cannot change it.
class OldSensor
{
    public int ReadTenthsF(int channel) => channel == 1 ? 680 : -9999;
}`),
      { callout: { t: "def", h: "Adapter", body: ["A class that **implements the interface your code wants** and **holds the object you were given**. Each call is translated and passed on. Like a travel plug: it changes the shape, not the electricity."] } },
      { ul: [
        "`IThermometer` was written for *us*: one property, in Celsius, empty when there is no reading (7.8).",
        "`SensorThermometer` is the only class that knows about tenths, Fahrenheit and `-9999`.",
        "`null < 0` is false, so the alarm is right without a word about broken sensors."
      ] },
      { callout: { t: "def", h: "Facade", body: ["A class with **a few simple methods** in front of **several** classes. It knows which ones to call, and in what order. An adapter changes the shape of one thing; a facade hides the number of things."] } },
      page("Rules"),
      { ul: [
        "Design the interface from what **your** code asks. If it copies the package's members one for one, it hides nothing.",
        "The foreign type may appear in the adapter and in the line that builds it. Nowhere else.",
        "Translate everything that is foreign: names, units, odd values such as `-1` or `\"\"`, and exceptions.",
        "Add no rules of your own. \"Below zero is frost\" belongs to the alarm.",
        "Prefer an adapter that **holds** the other object. One that inherits from it drags every foreign member along, and cannot adapt a sealed class at all."
      ] },
      page("Variations"),
      { h: "Two suppliers, one interface" },
      run("two", "the average does not know that the two speak different languages", C`using System.Globalization;

var all = new List<IThermometer>
{
    new TenthsThermometer(() => 680),
    new TextThermometer(() => "T=21.5;ok"),
    new TextThermometer(() => "T=;fault")
};
double[] known = all.Select(t => t.Celsius).OfType<double>().ToArray();
Console.WriteLine($"{known.Length} readings, average {known.Average():F2}");

interface IThermometer { double? Celsius { get; } }

class TenthsThermometer(Func<int> read) : IThermometer
{
    public double? Celsius => read() is int raw and not -9999 ? (raw - 320) / 18.0 : null;
}

class TextThermometer(Func<string> read) : IThermometer
{
    public double? Celsius
    {
        get
        {
            string[] parts = read().Split(';');
            return parts[1] == "ok" ? double.Parse(parts[0][2..], CultureInfo.InvariantCulture) : null;
        }
    }
}`),
      { ul: [
        "Changing supplier is now one new class and one changed line.",
        "`OfType<double>()` keeps the values that are there and drops the empty ones."
      ] },
      { h: "Translate the errors too" },
      run("errors", "callers handle one exception, and it is ours", C`foreach (string key in new[] { "en", "xx" })
{
    try { Console.WriteLine(new VendorWords().Hello(key)); }
    catch (WordsException e) { Console.WriteLine($"{e.Message} (because: {e.InnerException!.Message})"); }
}

interface IWords { string Hello(string language); }

class WordsException(string message, Exception inner) : Exception(message, inner);

class VendorWords : IWords
{
    private readonly VendorClient client = new();
    public string Hello(string language)
    {
        try { return client.FETCH_STR(language + "/hello"); }
        catch (VendorFault e) { throw new WordsException($"no words for {language}", e); }
    }
}

// From a package.
class VendorFault(string m) : Exception(m);
class VendorClient
{
    public string FETCH_STR(string path) => path == "en/hello" ? "Hello" : throw new VendorFault("E404");
}`),
      { ul: [
        "Without this, every caller would `catch (VendorFault)`, and the package would be everywhere again.",
        "Pass the original as the **inner exception**, so its message and its stack trace are not lost (6.4)."
      ] },
      { h: "A stand-in for a test" },
      run("fake", "an interface of your own is easy to pretend", C`Console.WriteLine(Heating.ShouldRun(new Fixed(14.0), 18));
Console.WriteLine(Heating.ShouldRun(new Fixed(21.0), 18));
Console.WriteLine(Heating.ShouldRun(new Fixed(null), 18));

interface IThermometer { double? Celsius { get; } }
class Fixed(double? value) : IThermometer { public double? Celsius => value; }

static class Heating
{
    public static bool ShouldRun(IThermometer t, double wanted) => t.Celsius is double c && c < wanted;
}`),
      { ul: [ "`Heating` is tested without a sensor, at any temperature, broken or not. That is 10.5's stub: an adapter with nothing behind it." ] },
      { h: "A facade over several classes" },
      run("facade", "the caller has one question; the desk knows who to ask, and in what order", C`var desk = new TicketDesk();
Console.WriteLine(desk.Buy("Ada", 12, 2));
Console.WriteLine(desk.Buy("Kai", 30, 9));

class TicketDesk
{
    private readonly Seats seats = new();
    private readonly Prices prices = new();
    private readonly Printer printer = new();

    public string Buy(string name, int age, int count)
    {
        if (!seats.Free(count)) return $"sorry {name}, not enough seats";
        int first = seats.Take(count);
        int pence = prices.For(age) * count;
        return printer.Ticket(name, first, count, pence);
    }
}

class Seats
{
    private int next = 5;
    public bool Free(int n) => next + n <= 10;
    public int Take(int n) { int at = next; next += n; return at; }
}
class Prices { public int For(int age) => age < 16 ? 450 : 900; }
class Printer
{
    public string Ticket(string who, int first, int n, int p) => $"{who}: seats {first} to {first + n - 1}, {p}p";
}`),
      { ul: [
        "Without the desk, every screen that sells tickets repeats four steps, and one day takes the seats before it checks them.",
        "The three classes are still there and still small. Somebody with an unusual need may use them directly."
      ] },
      page("Under the hood"),
      { h: "The .NET types that already are it" },
      run("dotnet", "readers are adapters; File.ReadAllText is a facade", C`using System.Text;

Console.WriteLine(Longest(new StringReader("one\nthree\ntwo")));

byte[] bytes = Encoding.UTF8.GetBytes("red\norange");
Console.WriteLine(Longest(new StreamReader(new MemoryStream(bytes))));

File.WriteAllText("words.txt", "a\nabcd");
Console.WriteLine(Longest(new StringReader(File.ReadAllText("words.txt"))));

static string Longest(TextReader reader)
{
    string best = "";
    while (reader.ReadLine() is string line)
        if (line.Length > best.Length) best = line;
    return best;
}`),
      { ul: [
        "`StringReader` gives a **string** the shape of a `TextReader`. `StreamReader` gives a stream of **bytes** the same shape, and translates bytes into letters on the way (11.1).",
        "`Comparer<T>.Create` (D4.1) adapts a lambda to `IComparer<T>`.",
        "`File.ReadAllText` is a facade: open the file, read it through a decoder, and close it even after an error. `JsonSerializer.Serialize` is one too."
      ] },
      { h: "When the fit is not perfect" },
      run("nofit", "an array is offered as an IList, and cannot do all an IList can", C`IList<int> xs = new int[] { 1, 2 };
Console.WriteLine(xs.IsReadOnly);
xs[0] = 5;
try { xs.Add(3); }
catch (NotSupportedException) { Console.WriteLine($"cannot grow: {string.Join(" ", xs)}"); }`),
      { ul: [ "`IList<T>` promises `Add`, and an array has a fixed size. When an adapter must refuse a member it promised, the interface is too wide for it: make a smaller one (10.9)." ] },
      page("Pitfalls"),
      { h: "Handing over the outsider itself — CS1503" },
      run("pit-type", "having the right data is not having the right type", C`Show(new OldSensor());

static void Show(IThermometer t) => Console.WriteLine(t.Celsius);

interface IThermometer { double? Celsius { get; } }
class OldSensor { public int ReadTenthsF(int channel) => 680; }`),
      { h: "The odd value slips through" },
      run("pit-odd", "the shape was adapted, the meaning was not", C`IStock stock = new ShopStock(new OldShop());
Console.WriteLine($"{stock.Count("tea") + stock.Count("milk")} things to pack");

interface IStock { int Count(string item); }
class ShopStock(OldShop shop) : IStock { public int Count(string item) => shop.QTY(item); }

// From a package: -1 means "we do not sell that".
class OldShop { public int QTY(string code) => code == "tea" ? 5 : -1; }`),
      "Five teas and \"we do not sell milk\" make four. Read what the outsider's special values mean, and turn each into something your own type can say.",
      { h: "An error turned into a normal answer" },
      run("pit-swallow", "a failure looks exactly like a price of 0", C`IPrices prices = new WebPrices();
Console.WriteLine($"that is {prices.Of("tea")}p, thank you");

interface IPrices { int Of(string item); }
class WebPrices : IPrices
{
    public int Of(string item)
    {
        try { return Fetch(item); }
        catch (Exception) { return 0; }
    }
    private static int Fetch(string item) => throw new TimeoutException();
}`),
      "Translate an error into **your** exception, or into an answer that says \"not known\". Never into a value that could be true.",
      { h: "The foreign type in your interface" },
      "`interface IThermometer { OldSensor Raw { get; } }` gives the whole secret away. The first caller who uses `Raw` is tied to the package, and the next supplier cannot implement the interface at all.",
      { h: "A facade that swallows the program" },
      "A `Manager` with forty methods is not a small door; it is the old mess in one file. A facade answers a few questions. When it grows, split it by **who asks** (10.8).",
      page("Choosing"),
      { table: { head: ["Use", "When"], rows: [
        ["change the class", "it is yours: rename the method and be done"],
        ["one converting line", "you call the outsider in **one** place"],
        ["an extension method (9.6)", "the type is fine and only one handy method is missing"],
        ["an adapter", "several places need it, or a supplier or a test must be able to swap it"],
        ["a facade", "a common job needs several classes in the right order"]
      ] } },
      run("plain", "used once: the conversion is one line, and it reads well", C`var sensor = new OldSensor();
double celsius = (sensor.ReadTenthsF(1) - 320) / 18.0;
Console.WriteLine($"{celsius:F1} C");

class OldSensor { public int ReadTenthsF(int channel) => 680; }`),
      { ul: [
        "**What it costs:** an adapter is code to keep in step with a package that changes, and it offers only the part you asked for. When you want a new feature you must widen it first.",
        "Do not wrap what is steady and well known. An `IMyList` round `List<T>` protects you from nothing."
      ] },
      page("Connections"),
      { ul: [
        "**Back:** 8.11 has-a; 10.9 interface segregation and dependency inversion; 6.4 wrapping an exception.",
        "**Next:** D4.4 a decorator also holds an object, but keeps the **same** interface; D4.8 a repository is an adapter round a store.",
        "**Elsewhere:** 11.9 downloads from a fake server through an interface of its own; T3.1 puts one small interface in front of an AI service.",
        "**AQA:** 4.1.2.3 *program to interfaces, not implementation*; abstraction, 4.4.1."
      ] },
      page("Good practice"),
      { ul: [
        "Name an adapter after both sides: `SensorThermometer`, `SqliteBookStore`.",
        "Keep it thin and dull. If it has an interesting `if`, that rule may belong in your own code.",
        "Write a few tests that run the adapter against the **real** outsider. Everything else can use a fake.",
        "In the review, search for the package's name. It should be found in one file."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Two weather stations*, *An adapter for the old bank* and *One door to the library*." ] },
      page("Quick reference"),
      run("qr", "implement yours, hold theirs, translate", C`IClockFace face = new RadioFace(new RadioClock());
Console.WriteLine(face.Text);

interface IClockFace { string Text { get; } }
class RadioFace(RadioClock radio) : IClockFace
{
    public string Text => radio.SecondsToday() is int s and >= 0 ? $"{s / 3600:00}:{s / 60 % 60:00}" : "--:--";
}

// From a package: -1 when there is no signal.
class RadioClock { public int SecondsToday() => 47100; }`),
      { ul: [
        "**Adapter:** your interface outside, their object inside. One thing, new shape.",
        "**Facade:** a few methods in front of several classes. Many things, one door.",
        "Translate names, units, odd values and errors.",
        "Already in .NET: `StringReader`, `StreamReader`, `Comparer<T>.Create`; `File.ReadAllText`."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS1503", "the object does not implement the interface: wrap it", "Pitfalls"],
        ["NotSupportedException", "an adapter was asked for something the thing inside cannot do", "Under the hood"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`IScore s = new StarsScore(new Review());
Console.WriteLine($"{s.OutOfTen} {s.OutOfTen > 5}");

interface IScore { double OutOfTen { get; } }
class StarsScore(Review r) : IScore { public double OutOfTen => r.HalfStars(); }
class Review { public int HalfStars() => 7; }`, why: "Ten half stars are five stars, so half stars are already out of ten: 7, which is more than 5.", concepts: ["adapter"] },
        { id: "p2", src: C`var feeds = new IFeed[] { new OldFeed(() => -1), new OldFeed(() => 0), new OldFeed(() => 4) };
Console.WriteLine(string.Join(" ", feeds.Select(f => f.Unread?.ToString() ?? "?")));

interface IFeed { int? Unread { get; } }
class OldFeed(Func<int> count) : IFeed { public int? Unread => count() is int n and >= 0 ? n : null; }`, why: "-1 becomes null and shows as a question mark; 0 is a real count and stays.", concepts: ["adapter-edge"] },
        { id: "p3", src: C`Console.WriteLine(new Kitchen().Toast(2));
Console.WriteLine(new Kitchen().Toast(9));

class Kitchen
{
    private readonly Bread bread = new();
    private readonly Toaster toaster = new();
    public string Toast(int n) => bread.Take(n) ? toaster.Run(n) : "no bread";
}
class Bread { private int left = 6; public bool Take(int n) { if (n > left) return false; left -= n; return true; } }
class Toaster { public string Run(int n) => $"{n} slices, {(n + 1) / 2} rounds"; }`, why: "Two slices are one round. Nine is more than the bread, so the toaster is never asked.", concepts: ["facade"] }
      ],
      fill: [
        { id: "f1", q: "The old player counts from 0. Fill the gap so that our track numbers count from 1.", src: C`IPlayer p = new DeckPlayer(new OldDeck());
Console.WriteLine(p.Track(1) + " " + p.Track(3));

interface IPlayer { string Track(int number); }
class DeckPlayer(OldDeck deck) : IPlayer
{
    public string Track(int number) => deck.AT(@@);
}
class OldDeck { public string AT(int i) => new[] { "Intro", "Theme", "End" }[i]; }`, out: "Intro End", answer: "number - 1", concepts: ["adapter"] },
        { id: "f2", q: "Fill the gap so that Clock can be tested with a time that never changes.", src: C`Console.WriteLine(new Greeter(new FixedHour(9)).Hello());
Console.WriteLine(new Greeter(new FixedHour(20)).Hello());

interface IHour { int Now { get; } }
class FixedHour(int h) : @@ { public int Now => h; }
class Greeter(IHour hour) { public string Hello() => hour.Now < 12 ? "Good morning" : "Good evening"; }`, out: "Good morning\nGood evening", answer: "IHour", concepts: ["adapter-seam"] }
      ],
      bug: [
        { id: "b1", q: "The old scales weigh in grams. Two parcels of 500 g and 1500 g are 2 kg: it should print 2.", src: C`IScale scale = new OldScale(new Grams());
Console.WriteLine(scale.Kilos("a") + scale.Kilos("b"));

interface IScale { double Kilos(string parcel); }
class OldScale(Grams g) : IScale { public double Kilos(string parcel) => g.Weigh(parcel) / 1000; }
class Grams { public int Weigh(string p) => p == "a" ? 500 : 1500; }`, out: "2", fixedText: "prints 2", why: "int divided by int drops the fraction, so 500 g became 0 kg and 1500 g became 1. Divide by 1000.0: units are translated in the adapter, and must be translated exactly.", concepts: ["adapter-edge"] },
        { id: "b2", q: "A member who is not known must not lose a copy. It should print: no such member, then 3 left.", src: C`var desk = new Desk();
Console.WriteLine(desk.Borrow("Zed"));
Console.WriteLine($"{desk.Left} left");

class Desk
{
    private readonly Members members = new();
    private readonly Copies copies = new();
    public int Left => copies.Left;
    public string Borrow(string name)
    {
        copies.Take();
        if (!members.Known(name)) return "no such member";
        return $"enjoy it, {name}";
    }
}
class Members { public bool Known(string n) => n is "Ada" or "Kai"; }
class Copies { public int Left { get; private set; } = 3; public void Take() => Left--; }`, out: "no such member\n3 left", fixedText: "leaves 3 copies", why: "The facade is the place that knows the right order: ask everything first, change something last.", concepts: ["facade"] }
      ]
    },
    flashcards: [
      ["What does an adapter do?", "It implements the interface your code wants, holds an object of another shape, and translates each call."],
      ["What is a facade?", "A class with a few simple methods in front of several classes, which knows whom to call and in what order."],
      ["How do an adapter and a facade differ?", "An adapter changes the shape of one thing. A facade hides that there are many things."],
      ["Who decides what an adapter's interface looks like?", "Your own code: it lists what your code asks for, not what the package offers."],
      ["What must an adapter translate besides method names?", "Units, special values such as -1, and exceptions."],
      ["Why hold the foreign object instead of inheriting from it?", "Inheriting brings all its members along, and a sealed class cannot be inherited."],
      ["What should an adapter do with the package's exceptions?", "Wrap them in one of your own, with the original as the inner exception."],
      ["Which .NET class makes a string look like a TextReader?", "StringReader. StreamReader does the same for a stream of bytes."],
      ["Which kind of pattern is File.ReadAllText?", "A facade: it opens, decodes, reads and closes for you."],
      ["When is no adapter needed?", "When the class is yours to change, or you call it in one place only."],
      ["How does an adapter help with tests?", "A test can give the code a fake that implements the same small interface."]
    ],
    quiz: [
      { q: "A package's `Track` class has 40 members, and your code needs 2 of them. What should your interface have?", opts: ["all 40, so that nothing is lost", "the 2 your code needs, in your words", "one member that returns the Track itself", "none: use the Track directly everywhere"], ans: 1, why: "The interface describes what your code asks for, so the next supplier can answer it too." },
      { q: "The old service answers `\"\"` when a user does not exist. What should the adapter return?", opts: ["the same empty string, to be faithful", "the word \"unknown\", ready for the screen", "something that says missing, such as null", "a user that has an empty name"], ans: 2, why: "The empty string is the service's private habit; your type should say plainly that nobody was found." },
      { q: "Four classes must be called in a fixed order to print a label, and five screens do it. Which pattern fits?", opts: ["a facade", "an adapter", "a strategy", "a factory"], ans: 0, why: "The trouble is the number of classes and their order, which one small door hides." },
      { q: "Which line shows that a package has leaked through your adapter?", opts: ["the adapter's constructor takes the package's client", "a test creates a fake that implements your interface", "the program builds the adapter in one line at the start", "a screen has `catch (VendorFault)` around your interface"], ans: 3, why: "Only the adapter should know the package's exception; the screen should see one of yours." },
      { q: "You own `Report`, and its method has a bad name used in three places. What do you do?", opts: ["write an adapter with the better name", "rename the method with the IDE", "put a facade in front of Report", "add an extension method that calls it"], ans: 1, why: "A class you can change needs no wrapper; a rename fixes every use at once." }
    ]
  });
  K.add({ tasks: {
    "D4.3-stations": { lesson: "D4.3", title: "Two weather stations", tier: "core", minutes: 25, concepts: ["adapter", "adapter-edge"],
      statement: ["Two makers sell weather stations, and the starter holds a class from each. Neither class may be changed. `TenthsSensor` answers in tenths of a degree Fahrenheit, and `-9999` means broken; Celsius is `(tenths - 320) / 18.0`. `TextFeed` answers a text such as `T=21.5;ok` in Celsius, or one that does not end in `;ok` when it is broken.", "Write one adapter for each, both implementing the starter's `IThermometer`. Read lines until the input ends: a name, the maker (`tenths` or `text`) and what the station will say. For each print the name and its temperature with one decimal (`:F1`), or `no reading`. At the end print `warmest: ` and the name of the warmest station (the first of equals), or `warmest: nobody` when none has a reading."],
      starter: C`using System.Globalization;

var stations = new List<IThermometer>();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
}

interface IThermometer { string Name { get; } double? Celsius { get; } }

// From two packages: do not change these.
class TenthsSensor(int raw) { public int ReadTenthsF() => raw; }
class TextFeed(string text) { public string Latest() => text; }
`,
      examples: [{ stdin: "roof tenths 680\nyard text T=21.5;ok\nshed text T=;fault", out: "roof 20.0\nyard 21.5\nshed no reading\nwarmest: yard" }],
      hidden: [{ stdin: "attic tenths -9999", out: "attic no reading\nwarmest: nobody" }, { stdin: "a text T=-3.2;ok\nb tenths 230\nc tenths 320", out: "a -3.2\nb -5.0\nc 0.0\nwarmest: c" }, { stdin: "x tenths 500\ny text T=10;ok", out: "x 10.0\ny 10.0\nwarmest: x" }],
      rules: [uses(/(:\s*IThermometer\b[\s\S]*){2}/, "Write two classes that implement IThermometer.", "two"), uses(/\.ReadTenthsF\s*\(\s*\)/, "Read the first station through its ReadTenthsF().", "tenths"), uses(/\.Latest\s*\(\s*\)/, "Read the second station through its Latest().", "feed"), uses(/class\s+TenthsSensor\s*\(int raw\)\s*\{\s*public int ReadTenthsF\(\) => raw;/, "Leave the two packages' classes as they were.", "package")],
      hints: ["class SensorThermometer(string name, TenthsSensor sensor) : IThermometer, with public string Name => name; and Celsius null for -9999.", "The text: if (!text.EndsWith(\";ok\")) return null; otherwise parse text[2..^3] with CultureInfo.InvariantCulture.", "Warmest: stations.Where(s => s.Celsius != null).MaxBy(s => s.Celsius), which is null when nothing is left. MaxBy keeps the first of equals."],
      answer: C`using System.Globalization;

var stations = new List<IThermometer>();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    stations.Add(p[1] == "tenths"
        ? new SensorThermometer(p[0], new TenthsSensor(int.Parse(p[2])))
        : new FeedThermometer(p[0], new TextFeed(p[2])));
}

foreach (IThermometer s in stations)
    Console.WriteLine(s.Celsius is double c ? $"{s.Name} {c.ToString("F1", CultureInfo.InvariantCulture)}" : $"{s.Name} no reading");
var warmest = stations.Where(s => s.Celsius != null).MaxBy(s => s.Celsius);
Console.WriteLine($"warmest: {warmest?.Name ?? "nobody"}");

class SensorThermometer(string name, TenthsSensor sensor) : IThermometer
{
    public string Name => name;
    public double? Celsius
    {
        get
        {
            int raw = sensor.ReadTenthsF();
            return raw == -9999 ? null : (raw - 320) / 18.0;
        }
    }
}

class FeedThermometer(string name, TextFeed feed) : IThermometer
{
    public string Name => name;
    public double? Celsius
    {
        get
        {
            string text = feed.Latest();
            return text.EndsWith(";ok") ? double.Parse(text[2..^3], CultureInfo.InvariantCulture) : null;
        }
    }
}

interface IThermometer { string Name { get; } double? Celsius { get; } }

// From two packages: do not change these.
class TenthsSensor(int raw) { public int ReadTenthsF() => raw; }
class TextFeed(string text) { public string Latest() => text; }` },
    "D4.3-bank": { lesson: "D4.3", title: "An adapter for the old bank", tier: "core", minutes: 25, concepts: ["adapter-edge", "adapter-seam"],
      statement: ["The starter's `Shop` is finished. It pays through `IPayments`, which speaks in whole pence and four plain answers. `OldBank` comes from a package: it wants pounds and pence apart, answers with a code (`0` paid, `1` not enough money, `2` no such account), and throws `TimeoutException` when its line is down. Change neither.", "Write the adapter and the last lines. Read lines of an account and an amount in pence until the input ends, let the shop sell each time, and print what it says. An amount of 0 or less is `Refused` and never reaches the bank. The bank's `TimeoutException` must not reach the shop; catch that one, not every `Exception`."],
      starter: C`while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    int pence = int.Parse(p[1]);
}

enum Payment { Paid, Refused, NoAccount, TryLater }
interface IPayments { Payment Pay(string account, int pence); }

class Shop(IPayments payments)
{
    public string Sell(string account, int pence) => payments.Pay(account, pence) switch
    {
        Payment.Paid => $"{account}: thank you",
        Payment.Refused => $"{account}: card refused",
        Payment.NoAccount => $"{account}: who are you?",
        _ => $"{account}: please try later"
    };
}

// From a package: do not change it.
class OldBank
{
    private readonly Dictionary<string, int> money = new() { ["ada"] = 1000, ["kai"] = 250, ["down"] = 1 };
    public int DO_PAY(int pounds, int pence, string acct)
    {
        if (acct == "down") throw new TimeoutException("line down");
        if (!money.ContainsKey(acct)) return 2;
        if (pence is < 0 or > 99) throw new ArgumentException("bad pence");
        int all = pounds * 100 + pence;
        if (money[acct] < all) return 1;
        money[acct] -= all;
        return 0;
    }
}
`,
      examples: [{ stdin: "ada 650\nada 650\nzed 10\ndown 5", out: "ada: thank you\nada: card refused\nzed: who are you?\ndown: please try later" }],
      hidden: [{ stdin: "kai 250\nkai 1", out: "kai: thank you\nkai: card refused" }, { stdin: "ada 0\nada -200\nada 999\nada 1", out: "ada: card refused\nada: card refused\nada: thank you\nada: thank you" }],
      rules: [uses(/class\s+\w+[^{]*:\s*IPayments/, "Write a class that implements IPayments.", "adapter"), noUse(/catch\s*(\(\s*Exception\b[^)]*\)(?!\s*when)|\{)/, "Catch the TimeoutException you know about, not every Exception.")],
      hints: ["class BankPayments(OldBank bank) : IPayments. Build one bank, one adapter and one shop, before the loop.", "bank.DO_PAY(pence / 100, pence % 100, account) switch { 0 => Payment.Paid, 1 => Payment.Refused, _ => Payment.NoAccount }", "Put that in a try, with catch (TimeoutException) { return Payment.TryLater; }, and check pence <= 0 before it."],
      answer: C`var shop = new Shop(new BankPayments(new OldBank()));
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    int pence = int.Parse(p[1]);
    Console.WriteLine(shop.Sell(p[0], pence));
}

class BankPayments(OldBank bank) : IPayments
{
    public Payment Pay(string account, int pence)
    {
        if (pence <= 0) return Payment.Refused;
        try
        {
            return bank.DO_PAY(pence / 100, pence % 100, account) switch
            {
                0 => Payment.Paid,
                1 => Payment.Refused,
                _ => Payment.NoAccount
            };
        }
        catch (TimeoutException) { return Payment.TryLater; }
    }
}

enum Payment { Paid, Refused, NoAccount, TryLater }
interface IPayments { Payment Pay(string account, int pence); }

class Shop(IPayments payments)
{
    public string Sell(string account, int pence) => payments.Pay(account, pence) switch
    {
        Payment.Paid => $"{account}: thank you",
        Payment.Refused => $"{account}: card refused",
        Payment.NoAccount => $"{account}: who are you?",
        _ => $"{account}: please try later"
    };
}

// From a package: do not change it.
class OldBank
{
    private readonly Dictionary<string, int> money = new() { ["ada"] = 1000, ["kai"] = 250, ["down"] = 1 };
    public int DO_PAY(int pounds, int pence, string acct)
    {
        if (acct == "down") throw new TimeoutException("line down");
        if (!money.ContainsKey(acct)) return 2;
        if (pence is < 0 or > 99) throw new ArgumentException("bad pence");
        int all = pounds * 100 + pence;
        if (money[acct] < all) return 1;
        money[acct] -= all;
        return 0;
    }
}` },
    "D4.3-library": { lesson: "D4.3", title: "One door to the library", tier: "stretch", minutes: 35, concepts: ["facade"],
      statement: ["The starter has three small classes: `Members`, `Shelf` and `Loans`. Lending a book needs all three, in the right order. Write a facade `LendingDesk` with `string Borrow(string member, string title)` and `string Return(string title)`; the loop talks to the desk and to nothing else.", "`Borrow` answers with the **first** of these that is true: `no member <name>`; `no book <title>`; `<title> is out`; `<name> has 2 books already`; otherwise it lends the book and answers `<name> takes <title>`. `Return` answers `<title> was not out`, or brings it back and answers `<title> is back`. A refusal changes nothing.", "Read lines `borrow <name> <title>` and `return <title>` until the input ends, and print each answer. A title is one word."],
      starter: C`while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
}

class Members
{
    public bool Has(string name) => name is "Ada" or "Kai" or "Mo";
}
class Shelf
{
    public bool Has(string title) => title is "Dune" or "Emma" or "Ivanhoe" or "Kim";
}
class Loans
{
    private readonly Dictionary<string, string> whoHas = new();
    public bool IsOut(string title) => whoHas.ContainsKey(title);
    public int CountFor(string name) => whoHas.Values.Count(n => n == name);
    public void Add(string title, string name) => whoHas.Add(title, name);
    public void Remove(string title) => whoHas.Remove(title);
}
`,
      examples: [{ stdin: "borrow Ada Dune\nborrow Kai Dune\nreturn Dune\nborrow Kai Dune\nborrow Zed Emma", out: "Ada takes Dune\nDune is out\nDune is back\nKai takes Dune\nno member Zed" }],
      hidden: [{ stdin: "borrow Mo Dune\nborrow Mo Emma\nborrow Mo Kim\nreturn Emma\nborrow Mo Kim\nborrow Mo Dune", out: "Mo takes Dune\nMo takes Emma\nMo has 2 books already\nEmma is back\nMo takes Kim\nDune is out" }, { stdin: "return Kim\nborrow Zed Nope\nborrow Ada Nope", out: "Kim was not out\nno member Zed\nno book Nope" }],
      rules: [uses(/class\s+LendingDesk/, "Write the class LendingDesk.", "desk"), uses(/string\s+Borrow\s*\(\s*string\s+\w+\s*,\s*string\s+\w+\s*\)/, "Give it string Borrow(string member, string title).", "borrow"), uses(/string\s+Return\s*\(\s*string/, "Give it string Return(string title).", "return")],
      hints: ["The desk owns one Members, one Shelf and one Loans in private readonly fields. Make the desk once, before the loop.", "Borrow is four if lines that each return, then loans.Add(title, member), then the last return. The order of the ifs is the order in the statement.", "In the loop: Console.WriteLine(p[0] == \"borrow\" ? desk.Borrow(p[1], p[2]) : desk.Return(p[1]));"],
      answer: C`var desk = new LendingDesk();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    Console.WriteLine(p[0] == "borrow" ? desk.Borrow(p[1], p[2]) : desk.Return(p[1]));
}

class LendingDesk
{
    private const int Most = 2;
    private readonly Members members = new();
    private readonly Shelf shelf = new();
    private readonly Loans loans = new();

    public string Borrow(string member, string title)
    {
        if (!members.Has(member)) return $"no member {member}";
        if (!shelf.Has(title)) return $"no book {title}";
        if (loans.IsOut(title)) return $"{title} is out";
        if (loans.CountFor(member) >= Most) return $"{member} has {Most} books already";
        loans.Add(title, member);
        return $"{member} takes {title}";
    }

    public string Return(string title)
    {
        if (!loans.IsOut(title)) return $"{title} was not out";
        loans.Remove(title);
        return $"{title} is back";
    }
}

class Members
{
    public bool Has(string name) => name is "Ada" or "Kai" or "Mo";
}
class Shelf
{
    public bool Has(string title) => title is "Dune" or "Emma" or "Ivanhoe" or "Kim";
}
class Loans
{
    private readonly Dictionary<string, string> whoHas = new();
    public bool IsOut(string title) => whoHas.ContainsKey(title);
    public int CountFor(string name) => whoHas.Values.Count(n => n == name);
    public void Add(string title, string name) => whoHas.Add(title, name);
    public void Remove(string title) => whoHas.Remove(title);
}` }
  }, cards: {
    "uD43-adapter": { title: "Write the adapter", lesson: "D4.3", concepts: ["adapter"], kind: "write",
      vary: function (r, n) {
        var sets = [
          ["IDistance", "double Kilometres", "OldMeter", "ReadMetres", "RoadDistance", "double", "/ 1000.0", function (x) { return x / 1000; }, [500, 2500, 1200, 4000]],
          ["ITimer", "int Minutes", "OldTimer", "ReadSeconds", "KitchenTimer", "int", "/ 60", function (x) { return Math.floor(x / 60); }, [120, 300, 60, 660]],
          ["IPrice", "int Pence", "PoundTag", "ReadPounds", "ShelfPrice", "int", "* 100", function (x) { return x * 100; }, [3, 12, 7, 20]]
        ];
        var s = sets[n % 3], a = pick(r, s[8]), b = pick(r, s[8]) + (n % 3 === 1 ? 60 : n % 3 === 0 ? 500 : 1), old = s[2];
        var prop = s[1].split(" ")[1];
        var top = "int raw = int.Parse(Console.ReadLine() ?? \"0\");\n" + s[0] + " x = new " + s[4] + "(new " + old + "(raw));\nConsole.WriteLine(x." + prop + ");\n\ninterface " + s[0] + " { " + s[1] + " { get; } }\n\n// From a package.\nclass " + old + "(int raw) { public int " + s[3] + "() => raw; }\n";
        return { prompt: "Write the adapter `" + s[4] + "`. It is given the package's `" + old + "` and implements `" + s[0] + "`. The old class answers through `" + s[3] + "()`; your property gives `" + prop + "`.",
          label: old + " → " + s[0], params: [old, s[0]], starter: top,
          cases: [{ stdin: String(a), out: String(s[7](a)) }, { stdin: String(b), out: String(s[7](b)) }],
          hint: "class " + s[4] + "(" + old + " inside) : " + s[0] + ", with one property that calls the old method and converts.",
          answer: top + "\nclass " + s[4] + "(" + old + " inside) : " + s[0] + "\n{\n    public " + s[1] + " => inside." + s[3] + "() " + s[6] + ";\n}" };
      } },
    "uD43-edge": { title: "What does the odd value become?", lesson: "D4.3", concepts: ["adapter-edge"], kind: "predict",
      vary: function (r, n) {
        var a = 2 + r(6), b = 1 + r(5), odd = pick(r, [-1, -99, 999]), clean = n % 2 === 0;
        return { prompt: "What does this print?", label: clean ? "the adapter translates the odd value" : "the odd value slips through", params: [],
          src: "// " + odd + " means \"not known\"\nint[] raw = { " + a + ", " + odd + ", " + b + " };\nint?[] seen = raw.Select(Read).ToArray();\nConsole.WriteLine($\"{seen.Count(x => x != null)} known, sum {seen.Sum()}\");\n\nstatic int? Read(int x) => " + (clean ? "x == " + odd + " ? null : x" : "x") + ";",
          hint: "Sum leaves out the empty ones. Does Read ever give an empty one?" };
      } },
    "uD43-seam": { title: "A stand-in for the outsider", lesson: "D4.3", concepts: ["adapter-seam"], kind: "write",
      vary: function (r, n) {
        var sets = [["IWeather", "int", "Degrees", "Coat", "w.Degrees < ", "coat", "no coat"], ["IBattery", "int", "Percent", "Lamp", "w.Percent < ", "charge me", "fine"], ["IStock", "int", "Count", "Order", "w.Count < ", "order more", "enough"]];
        var s = sets[n % 3], lim = 5 + r(20), cls = pick(r, ["Fixed", "Pretend", "Always"]);
        var top = "int value = int.Parse(Console.ReadLine() ?? \"0\");\nConsole.WriteLine(" + s[3] + ".Say(new " + cls + "(value)));\n\ninterface " + s[0] + " { " + s[1] + " " + s[2] + " { get; } }\nstatic class " + s[3] + "\n{\n    public static string Say(" + s[0] + " w) => " + s[4] + lim + " ? \"" + s[5] + "\" : \"" + s[6] + "\";\n}\n";
        return { prompt: "Write the stand-in `" + cls + "`: an `" + s[0] + "` that always gives the number it was made with. The starter uses it to try `" + s[3] + ".Say`.",
          label: cls + " for " + s[0], params: [cls, s[0]], starter: top,
          cases: [{ stdin: String(lim - 1), out: s[5] }, { stdin: String(lim), out: s[6] }],
          hint: "class " + cls + "(int value) : " + s[0] + ", and one property that returns value.",
          answer: top + "\nclass " + cls + "(int value) : " + s[0] + "\n{\n    public int " + s[2] + " => value;\n}" };
      } },
    "uD43-facade": { title: "What does the desk do?", lesson: "D4.3", concepts: ["facade"], kind: "predict",
      vary: function (r, n) {
        var have = 3 + r(4), a = 1 + r(3), b = Math.max(1, have - a + r(3)), price = pick(r, [5, 10, 20]);
        return { prompt: "What does this print?", label: "one door, two classes behind it", params: [],
          src: "var desk = new Desk();\nConsole.WriteLine(desk.Sell(" + a + "));\nConsole.WriteLine(desk.Sell(" + b + "));\nConsole.WriteLine(desk.Takings);\n\nclass Desk\n{\n    private readonly Store store = new();\n    private readonly Till till = new();\n    public int Takings => till.Total;\n    public string Sell(int n)\n    {\n        if (!store.Take(n)) return \"sold out\";\n        till.Add(n * " + price + ");\n        return $\"{n} sold\";\n    }\n}\nclass Store\n{\n    private int left = " + have + ";\n    public bool Take(int n) { if (n > left) return false; left -= n; return true; }\n}\nclass Till { public int Total { get; private set; } public void Add(int p) => Total += p; }",
          hint: "Follow left in the store first. The till only hears about a sale that worked." };
      } }
  } });

  /* ================================================================
     D4.4 Decorator
     ================================================================ */
  K.add({ concepts: {
    "decorator": { name: "Decorator", lesson: "D4.4", about: "a wrapper with the same interface as the thing it holds" },
    "decorator-order": { name: "Which wrapper goes outside", lesson: "D4.4", about: "the outermost runs first, and the order changes the answer" },
    "decorator-forward": { name: "Passing on every member", lesson: "D4.4", about: "a wrapper answers for the whole interface, not only the part it changes" },
    "decorator-streams": { name: "Stream wrappers", lesson: "D4.4", about: "buffers, compression and writers stacked round one stream" }
  } });
  lesson("D4.4", {
    aqa: "4.1.2.3",
    notes: [
      page("The problem it solves"),
      { ul: [
        "A class looks up prices. Then somebody wants a log. Then the answers should be remembered, because looking up is slow.",
        "Each wish becomes a flag and another `if` in the same method."
      ] },
      run("flags", "one line of real work, inside four lines about something else", C`var prices = new Prices(log: true, remember: true);
Console.WriteLine(prices.Of("tea"));
Console.WriteLine(prices.Of("tea"));

class Prices(bool log, bool remember)
{
    private readonly Dictionary<string, int> seen = new();
    public int Of(string item)
    {
        if (log) Console.WriteLine($"asked for {item}");
        if (remember && seen.TryGetValue(item, out int old)) return old;
        int price = item.Length * 100;      // the real work
        if (remember) seen[item] = price;
        return price;
    }
}`),
      { ul: [
        "Two flags make four versions of one method, and a third makes eight. Most are never tried.",
        "To test the price you must first switch everything else off.",
        "And next week the log and the memory are wanted for exchange rates too. They are stuck inside `Prices`."
      ] },
      page("Core idea"),
      run("stack", "three small classes, each with one job, stacked", C`IPrices prices = new Logged(new Remembering(new ShopPrices()));
Console.WriteLine(prices.Of("tea"));
Console.WriteLine(prices.Of("tea"));

interface IPrices { int Of(string item); }

class ShopPrices : IPrices
{
    public int Of(string item)
    {
        Console.WriteLine("  (looking it up)");
        return item.Length * 100;
    }
}

class Logged(IPrices inner) : IPrices
{
    public int Of(string item)
    {
        Console.WriteLine($"asked for {item}");
        return inner.Of(item);
    }
}

class Remembering(IPrices inner) : IPrices
{
    private readonly Dictionary<string, int> seen = new();
    public int Of(string item)
    {
        if (!seen.TryGetValue(item, out int price)) seen[item] = price = inner.Of(item);
        return price;
    }
}`),
      { callout: { t: "def", h: "Decorator", body: ["A class that **implements** an interface and also **holds** an object with that same interface. It does something before or after passing the call on. From outside, the wrapped thing looks like the thing itself."] } },
      { ul: [
        "`ShopPrices` knows prices and nothing else. It was not changed, and need not know that it is wrapped.",
        "The two wrappers know nothing about shops. Give them any `IPrices`.",
        "8.12 wrapped a logger once, in passing. This lesson asks what makes a wrapper **correct**, and what order means."
      ] },
      page("Rules"),
      { ul: [
        "Hold the **interface**, not the class. Otherwise one wrapper cannot hold another.",
        "Keep the promise of the interface. A user must not have to know whether the object is wrapped (substitution, 10.9).",
        "Implement **every** member, and pass on those you do not change.",
        "Take the inner object in the constructor and never offer it to others.",
        "The caller builds the stack, once, in one place. Read it from the outside in: the outermost runs first."
      ] },
      { table: { head: ["A wrapper may call the inner object", "Example"], rows: [
        ["once, and add something round it", "a log, a timer, a changed argument or answer"],
        ["sometimes not at all", "a memory of old answers, a check that refuses"],
        ["several times", "trying again after a failure"]
      ] } },
      page("Variations"),
      { h: "The order changes the answer" },
      run("order", "ten per cent off, and 300 for delivery: which comes first?", C`IBill a = new Delivery(new TenOff(new Basket(2000)));
IBill b = new TenOff(new Delivery(new Basket(2000)));
Console.WriteLine($"{a.Total()} {b.Total()}");

interface IBill { int Total(); }
class Basket(int pence) : IBill { public int Total() => pence; }
class TenOff(IBill inner) : IBill { public int Total() => inner.Total() * 90 / 100; }
class Delivery(IBill inner) : IBill { public int Total() => inner.Total() + 300; }`),
      { ul: [
        "`a` takes ten per cent off the basket and then adds delivery. `b` takes ten per cent off the delivery too.",
        "The outermost is **called** first, but the inner answer comes back first, so the outermost changes the number **last**.",
        "Neither is wrong for a computer. Write the order down where the stack is built, and test it."
      ] },
      { h: "The same two wrappers, the other way round" },
      run("order2", "a log inside the memory sees only the questions that get through", C`Ask(new Logged(new Remembering(new Length())), "log outside");
Ask(new Remembering(new Logged(new Length())), "log inside");

static void Ask(ISize size, string title)
{
    Console.WriteLine(title);
    foreach (string w in new[] { "sky", "sky", "sky" }) size.Of(w);
}

interface ISize { int Of(string w); }
class Length : ISize { public int Of(string w) => w.Length; }
class Logged(ISize inner) : ISize
{
    public int Of(string w) { Console.WriteLine($"  asked {w}"); return inner.Of(w); }
}
class Remembering(ISize inner) : ISize
{
    private readonly Dictionary<string, int> seen = new();
    public int Of(string w) => seen.TryGetValue(w, out int n) ? n : seen[w] = inner.Of(w);
}`),
      { h: "Try again" },
      run("retry", "the caller sees one answer; the wrapper saw two failures", C`IFeed feed = new Retrying(new ShakyFeed(), times: 3);
Console.WriteLine(feed.Read());

interface IFeed { string Read(); }

class ShakyFeed : IFeed
{
    private int calls;
    public string Read()
    {
        calls++;
        Console.WriteLine($"  call {calls}");
        return calls < 3 ? throw new IOException("line lost") : "the news";
    }
}

class Retrying(IFeed inner, int times) : IFeed
{
    public string Read()
    {
        for (int attempt = 1; ; attempt++)
        {
            try { return inner.Read(); }
            catch (IOException) when (attempt < times) { }
        }
    }
}`),
      { ul: [
        "`when (attempt < times)` catches all failures but the last one, and that one goes on to the caller.",
        "Only repeat what is safe to repeat. Reading twice is harmless; paying twice is not."
      ] },
      { h: "Decorating a function" },
      run("function", "a function in, a function of the same shape out", C`int calls = 0;
Func<int, int> square = n => { calls++; return n * n; };
Func<int, int> quick = Remember(square);
Console.WriteLine($"{quick(12)} {quick(12)} {quick(5)} after {calls} calls");

static Func<int, int> Remember(Func<int, int> inner)
{
    var seen = new Dictionary<int, int>();
    return n => seen.TryGetValue(n, out int old) ? old : seen[n] = inner(n);
}`),
      { ul: [ "With one method, a class is not needed. `Remember` keeps its table in a closure (9.4). ASP.NET Core's middleware is stacked in the same way: each piece calls the next." ] },
      { h: "Several members: pass them all on" },
      run("members", "Loud changes Say, and still answers for Name and Rest", C`IPet pet = new Loud(new Cat());
pet.Rest();
Console.WriteLine($"{pet.Name}: {pet.Say()}");

interface IPet { string Name { get; } string Say(); void Rest(); }
class Cat : IPet
{
    private string mood = "mew";
    public string Name => "Tom";
    public string Say() => mood;
    public void Rest() => mood = "purr";
}
class Loud(IPet inner) : IPet
{
    public string Name => inner.Name;
    public string Say() => inner.Say().ToUpper() + "!";
    public void Rest() => inner.Rest();
}`),
      { ul: [ "Two of `Loud`'s three members are only there to pass a call on. This is the price of the pattern, and a good reason for **small** interfaces." ] },
      page("Under the hood"),
      { h: "In through every layer, and out again" },
      run("layers", "calls nest like brackets", C`IWork work = new Layer("outer", new Layer("inner", new Core()));
work.Do();

interface IWork { void Do(); }
class Core : IWork { public void Do() => Console.WriteLine("    work"); }
class Layer(string name, IWork next) : IWork
{
    public void Do()
    {
        Console.WriteLine($"in {name}");
        next.Do();
        Console.WriteLine($"out {name}");
    }
}`),
      { h: "The .NET type that already is it: Stream" },
      run("streams", "text → letters to bytes → smaller bytes → memory", C`using System.IO.Compression;

var memory = new MemoryStream();
using (var zip = new GZipStream(memory, CompressionMode.Compress, leaveOpen: true))
using (var writer = new StreamWriter(zip))
{
    for (int i = 0; i < 1000; i++) writer.Write("tea ");
}
Console.WriteLine($"4000 letters fit in under 200 bytes: {memory.Length < 200}");

memory.Position = 0;
using var reader = new StreamReader(new GZipStream(memory, CompressionMode.Decompress));
Console.WriteLine(reader.ReadToEnd().Length);`),
      { ul: [
        "`GZipStream` **is** a `Stream` and **holds** a `Stream`: what you write to it is squeezed and passed on. `BufferedStream` and `CryptoStream` are built the same way.",
        "`StreamWriter` at the end is an adapter (D4.3): it is not a stream, it turns letters into bytes for one.",
        "Closing the outer one flushes it and then closes the inner one. `GZipStream` and `StreamWriter` leave it open if you say `leaveOpen: true`; `BufferedStream` has no such choice.",
        "LINQ does it with sequences: `xs.Where(…)` holds a sequence and is one."
      ] },
      page("Pitfalls"),
      { h: "Holding the class instead of the interface — CS1503" },
      run("pit-class", "Logged can wrap a Shop, but not a wrapped Shop", C`IPrices p = new Logged(new Doubled(new Shop()));
Console.WriteLine(p.Of("tea"));

interface IPrices { int Of(string item); }
class Shop : IPrices { public int Of(string item) => 300; }
class Doubled(IPrices inner) : IPrices { public int Of(string item) => inner.Of(item) * 2; }
class Logged(Shop inner) : IPrices { public int Of(string item) => inner.Of(item); }`),
      { h: "Wrapped, but still using the old one" },
      run("pit-old", "the safe counter exists, and nobody calls it", C`ICounter counter = new Counter();
ICounter safe = new AtMost(counter, 2);
for (int i = 0; i < 5; i++) counter.Add();
Console.WriteLine(safe.Count);

interface ICounter { int Count { get; } void Add(); }
class Counter : ICounter { public int Count { get; private set; } public void Add() => Count++; }
class AtMost(ICounter inner, int most) : ICounter
{
    public int Count => inner.Count;
    public void Add() { if (inner.Count < most) inner.Add(); }
}`),
      "A wrapper guards only the calls that go through it. Build the stack in one expression, so that no name is left for the inside.",
      { h: "A member that was not passed on" },
      run("pit-default", "the interface has a default Name, so the compiler says nothing", C`IShop plain = new TeaShop();
IShop wrapped = new Logged(plain);
Console.WriteLine($"{plain.Name}, {wrapped.Name}");

interface IShop { string Name => "a shop"; int Price(); }
class TeaShop : IShop { public string Name => "Tea and more"; public int Price() => 300; }
class Logged(IShop inner) : IShop
{
    public int Price() { Console.WriteLine("asked"); return inner.Price(); }
}`),
      "A default member (8.4) is used when a class leaves it out. Normally a forgotten member is CS0535. Here you must notice it yourself: write `public string Name => inner.Name;`.",
      { h: "Asking what is inside" },
      run("pit-is", "a test for the class fails as soon as somebody wraps it", C`Report(new Shop());
Report(new Logged(new Shop()));

static void Report(IPrices p) => Console.WriteLine(p is Shop ? "our own shop" : "somebody else's");

interface IPrices { int Of(string item); }
class Shop : IPrices { public int Of(string item) => 300; }
class Logged(IPrices inner) : IPrices { public int Of(string item) => inner.Of(item); }`),
      { h: "Remembering something that changes" },
      run("pit-stale", "the price went up; the memory did not hear of it", C`var shop = new Shop();
IPrices prices = new Remembering(shop);
Console.Write(prices.Of("tea") + " ");
shop.Tea = 350;
Console.WriteLine(prices.Of("tea"));

interface IPrices { int Of(string item); }
class Shop : IPrices { public int Tea = 300; public int Of(string item) => Tea; }
class Remembering(IPrices inner) : IPrices
{
    private readonly Dictionary<string, int> seen = new();
    public int Of(string item) => seen.TryGetValue(item, out int p) ? p : seen[item] = inner.Of(item);
}`),
      "A memory needs a rule for forgetting: after some time, or when told. Without one it breaks the promise of the interface.",
      { h: "Calling yourself" },
      "`public int Of(string item) => Of(item);` where you meant `inner.Of(item)` calls itself for ever. The program usually ends with a stack overflow (3.7), which no `catch` can stop.",
      page("Choosing"),
      { table: { head: ["Use", "When"], rows: [
        ["one more line in the class", "the extra belongs to its job, and every user wants it"],
        ["a flag or a parameter", "there are two versions, and it will stay at two"],
        ["a function that wraps a function", "there is one method"],
        ["a decorator", "the extra has its own reason to change, or comes and goes, or suits several classes"],
        ["inheritance (8.2)", "you must change something **inside** the class, which a wrapper cannot see"]
      ] } },
      run("plain", "a count that every user wants belongs in the class", C`var till = new Till();
till.Sell(300);
till.Sell(150);
Console.WriteLine($"{till.Total}p in {till.Sales} sales");

class Till
{
    public int Total { get; private set; }
    public int Sales { get; private set; }
    public void Sell(int pence) { Total += pence; Sales++; }
}`),
      { ul: [
        "**What it costs:** many small objects, a step through every layer when you debug, and an order that somebody must get right.",
        "With a wide interface most of a decorator is passing on. When you write the tenth such line, ask whether the interface is too big."
      ] },
      page("Connections"),
      { ul: [
        "**Back:** 8.12 composition; 10.9 substitution; 11.1 streams; D4.3 an adapter also holds an object, but **changes** the interface.",
        "**Next:** D4.2's factories are a good home for the stacking; D4.11 a container can do it for you.",
        "**Elsewhere:** T1.20's retries and T3.8's approval step stand round a call in the same way. D1.8 explains who closes what.",
        "**AQA:** 4.1.2.3 *favour composition over inheritance*."
      ] },
      page("Good practice"),
      { ul: [
        "Name a wrapper after what it adds: `Logged`, `Remembering`, `Retrying`.",
        "One wrapper, one extra. If its name needs an \"and\", make it two.",
        "Test a wrapper with a tiny inner object that counts its calls.",
        "Write the stack in one place, with a comment that says why the order is what it is."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *A polite dictionary*, *Extras on a coffee* and *Try again, and log it*." ] },
      page("Quick reference"),
      run("qr", "implement it, hold it, add something, pass it on", C`IText text = new Framed(new Shouting(new Plain("hello")));
Console.WriteLine(text.Get());

interface IText { string Get(); }
class Plain(string s) : IText { public string Get() => s; }
class Shouting(IText inner) : IText { public string Get() => inner.Get().ToUpper(); }
class Framed(IText inner) : IText { public string Get() => $"[{inner.Get()}]"; }`),
      { ul: [
        "`class Extra(IThing inner) : IThing` — is one, holds one.",
        "The outermost runs first. Order matters; say why.",
        "Pass on every member, also those with a default.",
        "Already in .NET: `GZipStream`, `BufferedStream`, LINQ's `Where`."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS1503", "the wrapper wants a class, and was given another wrapper", "Pitfalls"],
        ["CS0535", "a member was not passed on", "Pitfalls"],
        ["stack overflow", "the wrapper calls itself instead of `inner`", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`IText t = new Star(new Twice(new Word("go")));
Console.Write(t.Get() + " ");
t = new Twice(new Star(new Word("go")));
Console.WriteLine(t.Get());

interface IText { string Get(); }
class Word(string s) : IText { public string Get() => s; }
class Star(IText inner) : IText { public string Get() => "*" + inner.Get(); }
class Twice(IText inner) : IText { public string Get() => inner.Get() + inner.Get(); }`, why: "A star on the doubled word gives one star; doubling the starred word gives two.", concepts: ["decorator-order"] },
        { id: "p2", src: C`var core = new Counting();
IFind find = new Remembering(core);
find.Get("a"); find.Get("b"); find.Get("a"); find.Get("a");
Console.WriteLine(core.Calls);

interface IFind { string Get(string key); }
class Counting : IFind { public int Calls; public string Get(string key) { Calls++; return key; } }
class Remembering(IFind inner) : IFind
{
    private readonly Dictionary<string, string> seen = new();
    public string Get(string key) => seen.TryGetValue(key, out var v) ? v : seen[key] = inner.Get(key);
}`, why: "Only the first a and the first b get through to the inner object.", concepts: ["decorator"] },
        { id: "p3", src: C`var memory = new MemoryStream();
var buffer = new BufferedStream(memory);
buffer.Write(new byte[] { 1, 2, 3 });
Console.Write(memory.Length + " ");
buffer.Flush();
Console.WriteLine(memory.Length);`, why: "Three bytes wait in the buffer, and Flush passes them on to the stream inside.", concepts: ["decorator-streams"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that any IGate can be wrapped, also one that is wrapped already.", src: C`IGate gate = new Not(new Not(new Open()));
Console.WriteLine(gate.Lets(5));

interface IGate { bool Lets(int n); }
class Open : IGate { public bool Lets(int n) => true; }
class Not(@@ inner) : IGate { public bool Lets(int n) => !inner.Lets(n); }`, out: "True", answer: "IGate", concepts: ["decorator"] },
        { id: "f2", q: "Fill the gap so that the wrapped lamp still reports its own Watts.", src: C`ILamp lamp = new Dimmed(new Desk());
Console.WriteLine($"{lamp.Light} of light from {lamp.Watts} watts");

interface ILamp { int Light { get; } int Watts { get; } }
class Desk : ILamp { public int Light => 800; public int Watts => 9; }
class Dimmed(ILamp inner) : ILamp
{
    public int Light => inner.Light / 2;
    public int Watts => @@;
}`, out: "400 of light from 9 watts", answer: "inner.Watts", concepts: ["decorator-forward"] }
      ],
      bug: [
        { id: "b1", q: "A voucher takes 500 off, and tax of 20% goes on what is left: (2500 - 500) and 20% is 2400. It prints 2500.", src: C`IBill bill = new Voucher(new Taxed(new Basket(2500)));
Console.WriteLine(bill.Total());

interface IBill { int Total(); }
class Basket(int pence) : IBill { public int Total() => pence; }
class Voucher(IBill inner) : IBill { public int Total() => inner.Total() - 500; }
class Taxed(IBill inner) : IBill { public int Total() => inner.Total() * 120 / 100; }`, out: "2400", fixedText: "prints 2400", why: "The outermost wrapper works last on the answer. Tax must see the bill after the voucher: new Taxed(new Voucher(new Basket(2500))).", concepts: ["decorator-order"] },
        { id: "b2", q: "Wrapping a door in a counter must not stop it from closing. It should print: closed, 1.", src: C`IDoor door = new Counted(new Door());
door.Open();
door.Close();
Console.WriteLine(door.State);

interface IDoor { string State { get; } void Open(); void Close(); }
class Door : IDoor
{
    public string State { get; private set; } = "closed";
    public void Open() => State = "open";
    public void Close() => State = "closed";
}
class Counted(IDoor inner) : IDoor
{
    private int opened;
    public string State => $"{inner.State}, {opened}";
    public void Open() { opened++; inner.Open(); }
    public void Close() { }
}`, out: "closed, 1", fixedText: "prints closed, 1", why: "Close was left empty to satisfy the compiler. A wrapper passes on every member it does not change: inner.Close().", concepts: ["decorator-forward"] }
      ]
    },
    flashcards: [
      ["What is a decorator?", "A class that implements an interface and holds an object with the same interface, adding something round its calls."],
      ["How does a decorator differ from an adapter?", "A decorator keeps the interface and adds behaviour. An adapter changes the interface."],
      ["Why must a decorator hold the interface and not a class?", "So that it can wrap anything, including another decorator."],
      ["In `new A(new B(core))`, which one runs first when a method is called?", "A, the outermost. It then calls B, which calls core."],
      ["A log and a cache are stacked. Where must the log stand to see every question?", "Outside the cache. Inside, it sees only the questions the cache cannot answer."],
      ["What must a decorator do with members it does not change?", "Pass each one on to the inner object, also members that have a default."],
      ["How do you decorate a single function?", "Write a function that takes a Func and returns a Func of the same shape, which calls the first."],
      ["Which .NET streams are decorators?", "GZipStream, BufferedStream and CryptoStream: each is a Stream and holds a Stream."],
      ["What does closing an outer stream do to the inner one?", "It flushes and then closes it too, unless the outer one was made with leaveOpen: true."],
      ["When is it unsafe to wrap something in a retry?", "When doing it twice has an effect twice, such as a payment."],
      ["What does a stack of decorators cost?", "Many small objects, more steps when debugging, and an order somebody must get right."]
    ],
    quiz: [
      { q: "`Slow` takes a second to answer. You stack `new Timed(new Remembering(slow))`, and ask the same question twice. What does `Timed` measure?", opts: ["about a second, both times", "about a second, then almost nothing", "almost nothing, both times", "nothing: the memory hides Timed"], ans: 1, why: "Timed is outside, so it measures the memory's quick answer the second time." },
      { q: "You add a `Reset` method to an interface that has five decorators. What must happen?", opts: ["nothing, because the inner object has it", "only the outermost decorator needs a Reset", "each of the five must pass Reset on", "the five must now inherit from one class"], ans: 2, why: "Every wrapper stands between the caller and the inner object, so one that ignores Reset breaks the chain." },
      { q: "A class has a private step that you want to change for one customer. Will a decorator do?", opts: ["no: a wrapper sees only the public calls", "yes: a wrapper replaces any method it likes", "yes, if the wrapper is built first", "no: decorators only work with streams"], ans: 0, why: "A decorator works round the interface; it cannot reach a step inside the class." },
      { q: "Which code is a decorator of `IStore`?", opts: ["`class Backup : IStore` with a file inside", "`class Store2(OldStore old) : IStore`", "`class StoreList` with a `List<IStore>` inside", "`class Checked(IStore inner) : IStore`"], ans: 3, why: "It is an IStore and holds an IStore. The second one, round another type, is an adapter." },
      { q: "`GZipStream` is made round a `FileStream`. Which sentence is true?", opts: ["the file stream must be told that it is wrapped", "the file stream receives fewer bytes than you write", "the file stream turns the letters into bytes", "the file stream must be closed before the outer one"], ans: 1, why: "The wrapper squeezes the bytes (for text that repeats) and passes them on; the inner stream only stores what it is given." }
    ]
  });
  K.add({ tasks: {
    "D4.4-polite": { lesson: "D4.4", title: "A polite dictionary", tier: "core", minutes: 25, concepts: ["decorator", "decorator-order"],
      statement: ["The starter's `SlowBook` finds the meaning of a word, says when it is really asked, and must not be changed. It knows only small letters without spaces round them, and answers `null` for a word it does not have.", "Write two decorators of `IBook`. One **tidies** the question: it trims it and puts it in small letters. One **remembers** every answer, also a `null`, so that no word is looked up twice. Stack them so that `Tea`, `tea` and ` TEA ` are looked up **once** between them.", "Read lines until the input ends. For each, print the meaning or `not found`."],
      starter: C`while (Console.ReadLine() is string line)
{
}

interface IBook { string? Find(string word); }

class SlowBook : IBook
{
    public string? Find(string word)
    {
        Console.WriteLine($"(looking up '{word}')");
        return word switch { "tea" => "a hot drink", "kelp" => "a large seaweed", _ => null };
    }
}
`,
      examples: [{ stdin: "Tea\ntea\n TEA \nKelp", out: "(looking up 'tea')\na hot drink\na hot drink\na hot drink\n(looking up 'kelp')\na large seaweed" }],
      hidden: [{ stdin: "zzz\nZzz\nkelp\nzzz", out: "(looking up 'zzz')\nnot found\nnot found\n(looking up 'kelp')\na large seaweed\nnot found" }, { stdin: "KELP\ntea\nkelp\nTea", out: "(looking up 'kelp')\na large seaweed\n(looking up 'tea')\na hot drink\na large seaweed\na hot drink" }],
      rules: [wraps("IBook", 2, "Write two classes that are an IBook and hold an IBook.", "two"), noUse(/switch\s*\{[^}]*"Tea"/, "Leave SlowBook as it was.", "book")],
      hints: ["class Tidy(IBook inner) : IBook with Find(word) => inner.Find(word.Trim().ToLowerInvariant()).", "The memory is a Dictionary<string, string?>. TryGetValue tells \"seen, and it was null\" from \"never seen\".", "The tidying must happen before the memory is asked, so it stands outside: new Tidy(new Remembering(new SlowBook()))."],
      answer: C`IBook book = new Tidy(new Remembering(new SlowBook()));
while (Console.ReadLine() is string line)
{
    Console.WriteLine(book.Find(line) ?? "not found");
}

class Tidy(IBook inner) : IBook
{
    public string? Find(string word) => inner.Find(word.Trim().ToLowerInvariant());
}

class Remembering(IBook inner) : IBook
{
    private readonly Dictionary<string, string?> seen = new();
    public string? Find(string word)
    {
        if (!seen.TryGetValue(word, out string? meaning))
        {
            meaning = inner.Find(word);
            seen[word] = meaning;
        }
        return meaning;
    }
}

interface IBook { string? Find(string word); }

class SlowBook : IBook
{
    public string? Find(string word)
    {
        Console.WriteLine($"(looking up '{word}')");
        return word switch { "tea" => "a hot drink", "kelp" => "a large seaweed", _ => null };
    }
}` },
    "D4.4-coffee": { lesson: "D4.4", title: "Extras on a coffee", tier: "core", minutes: 25, concepts: ["decorator", "decorator-forward", "decorator-order"],
      statement: ["A drink has a `Text` and a price in `Pence`. The first line is the drink and its price, such as `coffee 250`. Each line after it wraps the drink you have so far in one more decorator:", "`extra milk 40` adds `, milk` to the text and 40 to the price. `offer 10` takes 10 per cent off the price **so far**, in whole pence (`price * 10 / 100`, subtracted), and adds ` (10% off)`. `large` adds half of the price so far (`price / 2`) and puts `large ` in front of the text.", "At the end of the input print the text and the price: `large coffee, milk: 435p`. Work with the starter's `IDrink`; every line that is read becomes one wrapped object."],
      starter: C`string[] first = (Console.ReadLine() ?? "").Split(' ');
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
}

interface IDrink { string Text { get; } int Pence { get; } }
`,
      examples: [{ stdin: "coffee 250\nextra milk 40\nlarge", out: "large coffee, milk: 435p" }, { stdin: "coffee 250\nlarge\nextra milk 40", out: "large coffee, milk: 415p" }],
      hidden: [{ stdin: "tea 200", out: "tea: 200p" }, { stdin: "tea 200\noffer 10\nextra lemon 25", out: "tea (10% off), lemon: 205p" }, { stdin: "tea 200\nextra lemon 25\noffer 10\noffer 50", out: "tea, lemon (10% off) (50% off): 102p" }],
      rules: [wraps("IDrink", 3, "Write three classes that hold an IDrink and are an IDrink.", "three")],
      hints: ["class Extra(IDrink inner, string what, int pence) : IDrink, with Text => $\"{inner.Text}, {what}\" and Pence => inner.Pence + pence.", "In the loop: drink = p[0] switch { \"extra\" => new Extra(drink, p[1], int.Parse(p[2])), \"offer\" => …, _ => new Large(drink) };", "Large: Pence => inner.Pence + inner.Pence / 2, and Text => \"large \" + inner.Text."],
      answer: C`string[] first = (Console.ReadLine() ?? "").Split(' ');
IDrink drink = new Plain(first[0], int.Parse(first[1]));
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    drink = p[0] switch
    {
        "extra" => new Extra(drink, p[1], int.Parse(p[2])),
        "offer" => new Offer(drink, int.Parse(p[1])),
        _ => new Large(drink)
    };
}
Console.WriteLine($"{drink.Text}: {drink.Pence}p");

interface IDrink { string Text { get; } int Pence { get; } }

class Plain(string name, int pence) : IDrink
{
    public string Text => name;
    public int Pence => pence;
}

class Extra(IDrink inner, string what, int pence) : IDrink
{
    public string Text => $"{inner.Text}, {what}";
    public int Pence => inner.Pence + pence;
}

class Offer(IDrink inner, int percent) : IDrink
{
    public string Text => $"{inner.Text} ({percent}% off)";
    public int Pence => inner.Pence - inner.Pence * percent / 100;
}

class Large(IDrink inner) : IDrink
{
    public string Text => $"large {inner.Text}";
    public int Pence => inner.Pence + inner.Pence / 2;
}` },
    "D4.4-retry": { lesson: "D4.4", title: "Try again, and log it", tier: "stretch", minutes: 35, concepts: ["decorator", "decorator-order"],
      statement: ["The starter's `Line` plays a script: each `Read()` takes the next item, answers with it, and throws `IOException` when it is `x` or when the script is over. It must not be changed.", "Write a decorator that **tries again**, up to a given number of tries for each read, and lets the last `IOException` through. Write one that **logs** every try as `  try: <answer>` or `  try: failed`, and lets the exception go on with `throw;`. Stack them so that the log shows **every** try.", "Read the number of tries allowed, then the script, then how many reads to make. For each read print `got <answer>` or `gave up`."],
      starter: C`int tries = int.Parse(Console.ReadLine() ?? "1");
string[] script = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
int reads = int.Parse(Console.ReadLine() ?? "1");

interface ISource { string Read(); }

class Line(string[] script) : ISource
{
    private int at;
    public string Read()
    {
        string item = at < script.Length ? script[at] : "x";
        at++;
        return item == "x" ? throw new IOException("line lost") : item;
    }
}
`,
      examples: [{ stdin: "3\nx x 7 8 x x x\n3", out: "  try: failed\n  try: failed\n  try: 7\ngot 7\n  try: 8\ngot 8\n  try: failed\n  try: failed\n  try: failed\ngave up" }],
      hidden: [{ stdin: "1\nx 5\n2", out: "  try: failed\ngave up\n  try: 5\ngot 5" }, { stdin: "2\nx x x 9\n2", out: "  try: failed\n  try: failed\ngave up\n  try: failed\n  try: 9\ngot 9" }],
      rules: [wraps("ISource", 2, "Write two classes that are an ISource and hold an ISource.", "two"), noUse(/throw\s+(e|ex|error)\s*;/, "Let the exception go on with throw; on its own, which keeps its stack trace.", "rethrow")],
      hints: ["Retrying: for (int i = 1; ; i++) { try { return inner.Read(); } catch (IOException) when (i < tries) { } }", "Logged: in the try, string answer = inner.Read(); print it and return it. In the catch, print failed and then throw;", "Every try must pass the log, so the log is inside: new Retrying(new Logged(new Line(script)), tries). The gave up is printed by your loop."],
      answer: C`int tries = int.Parse(Console.ReadLine() ?? "1");
string[] script = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
int reads = int.Parse(Console.ReadLine() ?? "1");

ISource source = new Retrying(new Logged(new Line(script)), tries);
for (int i = 0; i < reads; i++)
{
    try { Console.WriteLine($"got {source.Read()}"); }
    catch (IOException) { Console.WriteLine("gave up"); }
}

class Retrying(ISource inner, int tries) : ISource
{
    public string Read()
    {
        for (int i = 1; ; i++)
        {
            try { return inner.Read(); }
            catch (IOException) when (i < tries) { }
        }
    }
}

class Logged(ISource inner) : ISource
{
    public string Read()
    {
        try
        {
            string answer = inner.Read();
            Console.WriteLine($"  try: {answer}");
            return answer;
        }
        catch (IOException)
        {
            Console.WriteLine("  try: failed");
            throw;
        }
    }
}

interface ISource { string Read(); }

class Line(string[] script) : ISource
{
    private int at;
    public string Read()
    {
        string item = at < script.Length ? script[at] : "x";
        at++;
        return item == "x" ? throw new IOException("line lost") : item;
    }
}` }
  }, cards: {
    "uD44-wrap": { title: "Write the wrapper", lesson: "D4.4", concepts: ["decorator"], kind: "write",
      vary: function (r, n) {
        var ch = pick(r, ["!", "?", "."]), a = pick(r, ["tea", "go", "sun"]), b = pick(r, ["rain", "map", "yes"]);
        var sets = [["Framed", "puts `[` in front of the text and `]` after it", function (x) { return "[" + x + "]"; }, "$\"[{inner.Get()}]\""], ["Ended", "adds `" + ch + "` at the end of the text", function (x) { return x + ch; }, "inner.Get() + \"" + ch + "\""], ["Doubled", "gives the text twice, with a space between", function (x) { return x + " " + x; }, "$\"{inner.Get()} {inner.Get()}\""]];
        var s = sets[n % 3];
        var top = "string word = Console.ReadLine() ?? \"\";\nIText text = new " + s[0] + "(new " + s[0] + "(new Plain(word)));\nConsole.WriteLine(text.Get());\n\ninterface IText { string Get(); }\nclass Plain(string s) : IText { public string Get() => s; }\n";
        return { prompt: "Write the decorator `" + s[0] + "`, which " + s[1] + ". The starter wraps a text in it **twice**.",
          label: s[0] + ", twice", params: [s[0]], starter: top,
          cases: [{ stdin: a, out: s[2](s[2](a)) }, { stdin: b, out: s[2](s[2](b)) }],
          hint: "class " + s[0] + "(IText inner) : IText. It is one, and it holds one.",
          answer: top + "\nclass " + s[0] + "(IText inner) : IText\n{\n    public string Get() => " + s[3] + ";\n}" };
      } },
    "uD44-order": { title: "Which wrapper works first?", lesson: "D4.4", concepts: ["decorator-order"], kind: "predict",
      vary: function (r, n) {
        var add = 1 + r(5), x = 2 + r(6), times = 2 + r(3), outerAdd = n % 2 === 0;
        return { prompt: "What does this print?", label: outerAdd ? "the sum stands outside" : "the product stands outside", params: [],
          src: "INumber n = new " + (outerAdd ? "Plus(new Times(new Plain(" + x + ")))" : "Times(new Plus(new Plain(" + x + ")))") + ";\nConsole.WriteLine(n.Get());\n\ninterface INumber { int Get(); }\nclass Plain(int x) : INumber { public int Get() => x; }\nclass Plus(INumber inner) : INumber { public int Get() => inner.Get() + " + add + "; }\nclass Times(INumber inner) : INumber { public int Get() => inner.Get() * " + times + "; }",
          hint: "The innermost answer comes back first. The outermost wrapper changes it last." };
      } },
    "uD44-forward": { title: "Did the wrapper pass it on?", lesson: "D4.4", concepts: ["decorator-forward"], kind: "predict",
      vary: function (r, n) {
        var name = pick(r, ["Ada", "Kai", "Mo"]), def = pick(r, ["nobody", "a guest", "unknown"]), passes = n % 2 === 0, k = 2 + r(5);
        return { prompt: "What does this print?", label: passes ? "every member is passed on" : "a member with a default is left out", params: [],
          src: "IUser user = new Bonus(new Member());\nConsole.WriteLine($\"{user.Name} {user.Points()}\");\n\ninterface IUser { string Name => \"" + def + "\"; int Points(); }\nclass Member : IUser { public string Name => \"" + name + "\"; public int Points() => " + k + "; }\nclass Bonus(IUser inner) : IUser\n{\n" + (passes ? "    public string Name => inner.Name;\n" : "") + "    public int Points() => inner.Points() + 10;\n}",
          hint: "When a class says nothing about a member that has a default, the default answers." };
      } },
    "uD44-streams": { title: "Has it reached the inner stream?", lesson: "D4.4", concepts: ["decorator-streams"], kind: "predict",
      vary: function (r, n) {
        var k = 2 + r(6), m = n % 3;
        var mid = m === 0 ? "" : m === 1 ? "outer.Flush();\n" : "outer.Dispose();\n";
        var end = m === 2 ? "Console.WriteLine(memory.CanWrite);" : "Console.WriteLine(memory.Length);";
        return { prompt: "What does this print?", label: m === 0 ? "written, and nothing more" : m === 1 ? "written, then flushed" : "the outer stream is closed", params: [],
          src: "var memory = new MemoryStream();\nvar outer = new BufferedStream(memory);\nouter.Write(new byte[" + k + "]);\n" + mid + end,
          hint: "A BufferedStream keeps small writes until it is full, flushed or closed. Closing it closes the stream inside." };
      } }
  } });

  /* ================================================================
     D4.5 Observer
     ================================================================ */
  K.add({ concepts: {
    "observer": { name: "Observer", lesson: "D4.5", about: "a source that tells everybody on a list, without knowing who they are" },
    "observer-leave": { name: "Leaving the list", lesson: "D4.5", about: "Subscribe hands back a token; disposing it ends the subscription" },
    "observer-notify": { name: "Telling everybody safely", lesson: "D4.5", about: "change first, then walk a copy of the list, and survive a listener that fails" },
    "observer-iobservable": { name: "IObservable<T> and IObserver<T>", lesson: "D4.5", about: "values that arrive one by one, then an end or an error" }
  } });
  lesson("D4.5", {
    aqa: "4.1.2.3",
    notes: [
      page("The problem it solves"),
      { ul: [
        "When a mark is saved, the screen should refresh, the chart should redraw and a parent may get a message.",
        "If the mark book calls them all by name, it has to know them all."
      ] },
      run("knows", "a mark book that knows the whole program", C`var book = new MarkBook(new Screen(), new Chart());
book.Add("Ada", 91);

class MarkBook(Screen screen, Chart chart)
{
    private readonly Dictionary<string, int> marks = new();
    public void Add(string name, int mark)
    {
        marks[name] = mark;
        screen.Show(name, mark);
        chart.Redraw();
        // next week: tell the parents, write the log, …
    }
}
class Screen { public void Show(string name, int mark) => Console.WriteLine($"screen: {name} {mark}"); }
class Chart { public void Redraw() => Console.WriteLine("chart: redrawn"); }`),
      { ul: [
        "Every new part that cares about marks changes `MarkBook`, a class about marks.",
        "You cannot use or test `MarkBook` without a screen and a chart.",
        "The arrows point the wrong way. The parts need the marks; the marks do not need the parts."
      ] },
      page("Core idea"),
      run("subscribe", "the book keeps a list of whoever asked, and tells them all", C`var book = new MarkBook();
using IDisposable screen = book.Subscribe((name, mark) => Console.WriteLine($"screen: {name} {mark}"));
IDisposable chart = book.Subscribe((name, mark) => Console.WriteLine("chart: redrawn"));

book.Add("Ada", 91);
chart.Dispose();
book.Add("Kai", 74);

class MarkBook
{
    private readonly Dictionary<string, int> marks = new();
    private readonly List<Action<string, int>> listeners = new();

    public IDisposable Subscribe(Action<string, int> listener)
    {
        listeners.Add(listener);
        return new Subscription(() => listeners.Remove(listener));
    }

    public void Add(string name, int mark)
    {
        marks[name] = mark;
        foreach (var tell in listeners.ToArray()) tell(name, mark);
    }
}

class Subscription(Action leave) : IDisposable
{
    private Action? leave = leave;
    public void Dispose() { leave?.Invoke(); leave = null; }
}`),
      { callout: { t: "def", h: "Observer", body: ["A **source** keeps a list of **observers** (listeners) and tells each one when something happens. The source knows only that they want to be told, not who they are or what they will do."] } },
      { ul: [
        "`MarkBook` names no screen and no chart. It would work with no listener at all.",
        "`Subscribe` puts a listener on the list and hands back a **subscription**. Disposing it takes the listener off again.",
        "A C# `event` (9.7) **is** this pattern, built into the language. This lesson is about the parts that `event` leaves to you: leaving, failing, order and the end."
      ] },
      page("Rules"),
      { ul: [
        "Change your own state **first**, then tell. A listener may ask you questions at once.",
        "Tell facts that have happened (`MarkAdded`), not orders (`RedrawChart`).",
        "Walk a **copy** of the list: a listener may leave, or somebody may join, while you are telling.",
        "Listeners run on your thread, one after another. `Add` does not return until they have all finished.",
        "Do not promise an order. If B must run after A, let A call B.",
        "Whoever subscribes is the one who must leave."
      ] },
      page("Variations"),
      { h: "The smallest form: an event" },
      run("event", "the same pattern in one line, when leaving with -= is easy", C`var book = new MarkBook();
book.MarkAdded += OnScreen;
book.Add("Ada", 91);
book.MarkAdded -= OnScreen;
book.Add("Kai", 74);
Console.WriteLine($"{book.Count} marks");

static void OnScreen(string name, int mark) => Console.WriteLine($"screen: {name} {mark}");

class MarkBook
{
    private readonly Dictionary<string, int> marks = new();
    public event Action<string, int>? MarkAdded;
    public int Count => marks.Count;
    public void Add(string name, int mark)
    {
        marks[name] = mark;
        MarkAdded?.Invoke(name, mark);
    }
}`),
      { h: "Send the news, or only say that there is some" },
      run("pushpull", "push carries the value; pull says \"changed\" and lets them ask", C`var tank = new Tank();
tank.LevelChanged += level => Console.WriteLine($"push: now {level}");
tank.Changed += () => Console.WriteLine($"pull: {tank.Level} of {tank.Size}, {(tank.IsLow ? "low" : "fine")}");
tank.Use(70);

class Tank
{
    public int Size => 100;
    public int Level { get; private set; } = 100;
    public bool IsLow => Level < 40;
    public event Action<int>? LevelChanged;
    public event Action? Changed;
    public void Use(int litres)
    {
        Level -= litres;
        LevelChanged?.Invoke(Level);
        Changed?.Invoke();
    }
}`),
      { ul: [ "**Push** is best when the listener needs just that value. **Pull** is best when different listeners need different things; it only works if the state is already up to date." ] },
      { h: "One listener fails, the others still hear" },
      run("failing", "tell everybody, then report what went wrong", C`var bell = new Bell();
bell.Subscribe(() => Console.WriteLine("lights on"));
bell.Subscribe(() => throw new InvalidOperationException("speaker broken"));
bell.Subscribe(() => Console.WriteLine("doors open"));

try { bell.Ring(); }
catch (AggregateException e) { Console.WriteLine($"{e.InnerExceptions.Count} failed: {e.InnerExceptions[0].Message}"); }

class Bell
{
    private readonly List<Action> listeners = new();
    public void Subscribe(Action listener) => listeners.Add(listener);
    public void Ring()
    {
        var errors = new List<Exception>();
        foreach (Action tell in listeners.ToArray())
        {
            try { tell(); }
            catch (Exception e) { errors.Add(e); }
        }
        if (errors.Count > 0) throw new AggregateException(errors);
    }
}`),
      { ul: [
        "A plain event stops at the first exception, and later listeners never hear.",
        "An `AggregateException` carries several exceptions at once (11.6). Never swallow them quietly."
      ] },
      { h: "Values, then an end: IObservable<T>" },
      run("observable", "an observer hears three things: a value, the end, or an error", C`var feed = new Numbers(3, 5, 4);
feed.Subscribe(new Sum());

class Sum : IObserver<int>
{
    private int total;
    public void OnNext(int value) { total += value; Console.WriteLine($"+{value}"); }
    public void OnCompleted() => Console.WriteLine($"total {total}");
    public void OnError(Exception e) => Console.WriteLine($"broken: {e.Message}");
}

class Numbers(params int[] values) : IObservable<int>
{
    public IDisposable Subscribe(IObserver<int> observer)
    {
        foreach (int v in values) observer.OnNext(v);
        observer.OnCompleted();
        return new Nothing();
    }
    private class Nothing : IDisposable { public void Dispose() { } }
}`),
      { ul: [
        "`IObservable<T>` is the source, with one method, `Subscribe`. `IObserver<T>` is the listener, with three: `OnNext`, `OnCompleted`, `OnError`.",
        "The agreement: any number of `OnNext`, then **at most one** of the other two, then silence.",
        "An event has no end, so a listener who needs a total never knows when to print it. That is what this pair adds.",
        "It is `IEnumerable<T>` turned round. There you **pull** the next item; here it is **pushed** to you."
      ] },
      page("Under the hood"),
      { h: "An event's list never changes; it is replaced" },
      run("immutable", "a listener leaves while it is being told, and nobody is skipped", C`var door = new Door();
Action? once = null;
once = () => { Console.WriteLine("once"); door.Opened -= once; };
door.Opened += once;
door.Opened += () => Console.WriteLine("always");
door.Open();
door.Open();

class Door
{
    public event Action? Opened;
    public void Open() => Opened?.Invoke();
}`),
      { ul: [
        "`+=` and `-=` build a **new** delegate that holds the new list, and put it in the field (9.3). A call that is under way keeps walking the old one.",
        "Your own `List` has no such magic. This is why the source walks `listeners.ToArray()`."
      ] },
      { h: "The .NET types that already are it" },
      run("dotnet", "a list that announces its changes, and a token that tells you when to stop", C`using System.Collections.ObjectModel;

var basket = new ObservableCollection<string>();
basket.CollectionChanged += (_, e) => Console.WriteLine($"{e.Action}: {basket.Count} things");
basket.Add("tea");
basket.Remove("tea");

using var stop = new CancellationTokenSource();
CancellationTokenRegistration first = stop.Token.Register(() => Console.WriteLine("first heard"));
stop.Token.Register(() => Console.WriteLine("second heard"));
first.Dispose();
stop.Cancel();`),
      { ul: [
        "`CancellationToken.Register` hands back something to dispose, just like `Subscribe` above.",
        "`INotifyPropertyChanged` is the event a window listens to (T2.7). `IProgress<T>` reports how far a job has got."
      ] },
      page("Pitfalls"),
      { h: "Half an observer — CS0535" },
      run("pit-half", "an observer must have an answer for the end and for an error", C`IObserver<int> o = new Printer();
o.OnNext(4);

class Printer : IObserver<int>
{
    public void OnNext(int value) => Console.WriteLine(value);
}`),
      { h: "Somebody leaves during the walk — InvalidOperationException" },
      run("pit-walk", "the list changed under the foreach", C`var listeners = new List<Action>();
Action? once = null;
once = () => { Console.WriteLine("once"); listeners.Remove(once!); };
listeners.Add(once);
listeners.Add(() => Console.WriteLine("always"));
foreach (Action tell in listeners) tell();`),
      "Walk `listeners.ToArray()`.",
      { h: "Telling too early" },
      run("pit-early", "the listener asks, and hears the old total", C`var till = new Till();
till.Sold += () => Console.WriteLine($"the total is {till.Total}");
till.Sell(300);

class Till
{
    public int Total { get; private set; }
    public event Action? Sold;
    public void Sell(int pence)
    {
        Sold?.Invoke();
        Total += pence;
    }
}`),
      { h: "A listener that changes the source" },
      run("pit-nested", "the second listener hears 2 before 1", C`var number = new Number();
number.Changed += n => { if (n == 1) number.Set(2); };
number.Changed += n => Console.WriteLine($"now {n}");
number.Set(1);

class Number
{
    public event Action<int>? Changed;
    public void Set(int n) => Changed?.Invoke(n);
}`),
      "`Set(2)` tells everybody before `Set(1)` has finished telling. The last thing the second listener hears is the **old** value. Two sources that answer each other may never stop. Let listeners watch, and make changes from outside.",
      { h: "Nobody ever leaves" },
      run("pit-leak", "three windows were opened and closed; the clock still tells all three", C`var clock = new Clock();
for (int i = 1; i <= 3; i++) new Window(i, clock).Close();
clock.Tick();

class Clock { public event Action? Ticked; public void Tick() => Ticked?.Invoke(); }
class Window
{
    private readonly int id;
    public Window(int id, Clock clock)
    {
        this.id = id;
        clock.Ticked += Redraw;
    }
    private void Redraw() => Console.WriteLine($"window {id} redraws");
    public void Close() { }
}`),
      "`Redraw` belongs to one window, so the clock's list holds that window: it stays in memory and keeps working. `Close` must take it off the list, with `clock.Ticked -= Redraw`, or by disposing a subscription kept in a field.",
      page("Choosing"),
      { table: { head: ["Use", "When"], rows: [
        ["a plain method call", "there is one listener, you know it, or you need its **answer**"],
        ["an `event`", "several may listen, and the listener lives as long as the source or can use `-=`"],
        ["`Subscribe` with a token", "listeners come and go, or are lambdas"],
        ["`IObservable<T>`", "values arrive over time and the end or an error matters"],
        ["a channel (D2.8)", "the listener is slow and should work on its own, later"]
      ] } },
      run("plain", "one listener, and an answer is needed: call it", C`var order = new Order(new Stock());
Console.WriteLine(order.Place(3));
Console.WriteLine(order.Place(9));

class Stock { private int left = 10; public bool Take(int n) { if (n > left) return false; left -= n; return true; } }
class Order(Stock stock) { public string Place(int n) => stock.Take(n) ? "placed" : "not enough"; }`),
      { ul: [
        "**What it costs:** reading `book.Add(…)` no longer tells you what happens. You have to search for everybody who subscribed.",
        "Do not use it for steps that **must** happen. If a sale must reduce the stock, call the stock."
      ] },
      page("Connections"),
      { ul: [
        "**Back:** 9.7 events; 9.3 a delegate that holds several methods; 9.11 `IEnumerable<T>`, the pulling twin.",
        "**Next:** D4.6 commands can announce that they ran; D4.10 an inner layer may not name the outer one, and this pattern lets it speak all the same.",
        "**Elsewhere:** D1.8 tokens that put something back; D1.7 why a held listener is never collected; T2.7 change notification in a window.",
        "**AQA:** 4.1.2.3 *encapsulate what varies*: here, who is interested."
      ] },
      page("Good practice"),
      { ul: [
        "Keep listeners short. Slow work goes to a queue.",
        "Write the subscription and the leaving next to each other, as with `using`.",
        "Send everything a listener needs in one small record, so that adding a field later breaks nobody.",
        "In a test, subscribe a lambda that adds to a list, act, and check the list."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *A club you can leave*, *Nobody is skipped* and *Readings with an end*." ] },
      page("Quick reference"),
      run("qr", "join, tell, leave", C`var radio = new Radio();
using (radio.Subscribe(song => Console.WriteLine($"playing {song}")))
    radio.Play("Intro");
radio.Play("Theme");
Console.WriteLine("nobody heard the second");

class Radio
{
    private readonly List<Action<string>> listeners = new();
    public IDisposable Subscribe(Action<string> listener)
    {
        listeners.Add(listener);
        return new Leaving(() => listeners.Remove(listener));
    }
    public void Play(string song) { foreach (var tell in listeners.ToArray()) tell(song); }
    private class Leaving(Action leave) : IDisposable { public void Dispose() => leave(); }
}`),
      { ul: [
        "Change, then tell. Walk a copy. Say what happened.",
        "`Subscribe` returns an `IDisposable`; the one who joins must leave.",
        "`OnNext` any number of times, then `OnCompleted` **or** `OnError`, then nothing.",
        "Already in .NET: `event`, `ObservableCollection<T>`, `INotifyPropertyChanged`, `IObservable<T>`."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0535", "an `IObserver<T>` needs all three methods", "Pitfalls"],
        ["InvalidOperationException", "the list changed while it was being walked", "Pitfalls"],
        ["AggregateException", "one or more listeners failed", "Variations"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var shop = new Shop();
int calls = 0;
using (shop.Listen(() => calls++))
{
    shop.Open();
    using (shop.Listen(() => calls += 10)) shop.Open();
}
shop.Open();
Console.WriteLine(calls);

class Shop
{
    private readonly List<Action> all = new();
    public IDisposable Listen(Action a) { all.Add(a); return new Off(() => all.Remove(a)); }
    public void Open() { foreach (var a in all.ToArray()) a(); }
    class Off(Action undo) : IDisposable { public void Dispose() => undo(); }
}`, why: "The first Open adds 1. The second reaches both and adds 11. By the third, both have left.", concepts: ["observer-leave"] },
        { id: "p2", src: C`var cup = new Cup();
cup.Filled += () => Console.Write($"{cup.Level} ");
cup.Fill(3);
cup.Fill(2);
Console.WriteLine(cup.Level);

class Cup
{
    public int Level { get; private set; }
    public event Action? Filled;
    public void Fill(int n) { Filled?.Invoke(); Level += n; }
}`, why: "The cup tells before it changes, so the listener hears 0 and then 3; the real level is 5.", concepts: ["observer-notify"] },
        { id: "p3", src: C`IObserver<string> o = new Lines();
o.OnNext("a");
o.OnNext("b");
o.OnCompleted();

class Lines : IObserver<string>
{
    private readonly List<string> seen = new();
    public void OnNext(string value) => seen.Add(value);
    public void OnError(Exception e) => Console.WriteLine("error");
    public void OnCompleted() => Console.WriteLine($"{seen.Count}: {string.Join("+", seen)}");
}`, why: "Two values are collected in silence, and the end prints them.", concepts: ["observer-iobservable"] }
      ],
      fill: [
        { id: "f1", q: "A listener may leave while it is told. Fill the gap so the walk goes over a copy.", src: C`var all = new List<Action>();
Action? once = null;
once = () => { Console.Write("once "); all.Remove(once!); };
all.Add(once);
all.Add(() => Console.Write("always "));
for (int i = 0; i < 2; i++)
    foreach (Action tell in all.@@) tell();
Console.WriteLine();`, out: "once always always", answer: "ToArray()", concepts: ["observer-notify"] },
        { id: "f2", q: "Fill the gap so that the observer hears that no more values will come.", src: C`Send(new[] { 4, 6 }, new Mean());

static void Send(int[] xs, IObserver<int> o)
{
    foreach (int x in xs) o.OnNext(x);
    o.@@();
}

class Mean : IObserver<int>
{
    private int sum, n;
    public void OnNext(int x) { sum += x; n++; }
    public void OnError(Exception e) { }
    public void OnCompleted() => Console.WriteLine($"mean {(double)sum / n}");
}`, out: "mean 5", answer: "OnCompleted", concepts: ["observer-iobservable"] }
      ],
      bug: [
        { id: "b1", q: "The badge should show the new count: 1 unread, then 2 unread.", src: C`var box = new Inbox();
box.Arrived += () => Console.WriteLine($"{box.Unread} unread");
box.Receive();
box.Receive();

class Inbox
{
    public int Unread { get; private set; }
    public event Action? Arrived;
    public void Receive()
    {
        Arrived?.Invoke();
        Unread++;
    }
}`, out: "1 unread\n2 unread", fixedText: "shows 1 and then 2", why: "The inbox told its listeners before it counted the message. Finish your own change first, then tell.", concepts: ["observer-notify"] },
        { id: "b2", q: "After Dispose the listener must be gone. It should print hello once.", src: C`var chat = new Chat();
IDisposable seat = chat.Join(t => Console.WriteLine(t));
chat.Say("hello");
seat.Dispose();
chat.Say("hello");

class Chat
{
    private readonly List<Action<string>> all = new();
    public IDisposable Join(Action<string> hear)
    {
        all.Add(t => hear(t));
        return new Seat(() => all.Remove(t => hear(t)));
    }
    public void Say(string t) { foreach (var hear in all.ToArray()) hear(t); }
    class Seat(Action leave) : IDisposable { public void Dispose() => leave(); }
}`, out: "hello", fixedText: "prints hello once", why: "Each lambda is a new object, so the one that is removed was never on the list. Add and remove the same variable: hear.", concepts: ["observer-leave"] }
      ]
    },
    flashcards: [
      ["What does the source know about its observers?", "Only that they want to be told. Not who they are or what they do."],
      ["Which C# feature is the observer pattern built in?", "The event: a list of delegates that only its own class can raise."],
      ["Why change your state before you tell the listeners?", "A listener may ask you questions at once, and must hear the new answer."],
      ["Why walk a copy of the list of listeners?", "A listener may leave or join while it is being told, and changing the list breaks the foreach."],
      ["What should Subscribe return?", "An IDisposable. Disposing it takes the listener off the list, even when it was a lambda."],
      ["Who must end a subscription?", "Whoever made it, when it no longer wants to listen."],
      ["What are the three methods of IObserver<T>?", "OnNext for a value, OnCompleted for the end, OnError for a failure."],
      ["What may follow OnCompleted?", "Nothing. After the end or an error, an observer hears no more."],
      ["What is the difference between push and pull?", "Push sends the new value. Pull only says that something changed, and the listener asks."],
      ["What happens to later listeners of an event when one throws?", "They are not told. To reach everybody, catch each failure and report them together at the end."],
      ["When is a plain call better than an observer?", "When there is one known receiver, you need its answer, or the step must happen."]
    ],
    quiz: [
      { q: "Saving an order **must** also reduce the stock. How should the order code reach the stock?", opts: ["raise an event and hope the stock listens", "call the stock directly", "give the stock an IObservable to watch", "let the screen pass the news on"], ans: 1, why: "A step that must happen should be visible in the code and able to say that it failed." },
      { q: "A window subscribes to a clock that lives as long as the program. The window is closed. What is the danger?", opts: ["the clock stops when the window closes", "the window's handler becomes null", "the clock still holds the window and calls it", "the event can no longer be raised"], ans: 2, why: "The source's list keeps the listener alive until somebody takes it off." },
      { q: "During a raise of an `event`, a handler removes itself with `-=`. What do the other handlers notice?", opts: ["nothing: this raise walks the old list", "the next handler in line is skipped", "the raise stops with an exception", "they are all called a second time"], ans: 0, why: "Removing builds a new list; the raise under way goes on with the one it started with." },
      { q: "Which need does an `event` **not** meet, and `IObservable<T>` does?", opts: ["telling several listeners about one change", "sending a value along with the news", "letting a listener leave the list again", "saying that no more values will come"], ans: 3, why: "OnCompleted and OnError are part of the agreement; an event has no word for the end." },
      { q: "Listener B only works if listener A ran before it. What is the best fix?", opts: ["subscribe A first and write a comment", "raise the event twice, once for each", "make A and B one listener that calls both in order", "sort the listeners by name before telling them"], ans: 2, why: "An order that matters should be written as code in one place, not left to the order of subscribing." }
    ]
  });
  K.add({ tasks: {
    "D4.5-club": { lesson: "D4.5", title: "A club you can leave", tier: "core", minutes: 25, concepts: ["observer", "observer-leave"],
      statement: ["Write a class `Club` with `IDisposable Join(Action<string> hear)` and `void Post(string text)`. `Post` tells every member who is there, in the order they joined. Disposing what `Join` gave back takes that member off, and disposing it twice does no harm.", "Read lines until the input ends. `join Ada` adds a member who prints `Ada: <text>` for each post, or prints `Ada is here already`. `leave Ada` ends the membership, or prints `Ada is not here`. `post <text>` posts; the text may have spaces. `Club` itself must not know any names and must not write to the console."],
      starter: C`while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ', 2);
}
`,
      examples: [{ stdin: "join Ada\njoin Kai\npost hello all\nleave Ada\npost bye\nleave Ada", out: "Ada: hello all\nKai: hello all\nKai: bye\nAda is not here" }],
      hidden: [{ stdin: "post nobody\njoin Mo\njoin Mo\npost once\nleave Mo\njoin Mo\npost again", out: "Mo is here already\nMo: once\nMo: again" }, { stdin: "join A\njoin B\njoin C\nleave B\njoin B\npost x", out: "A: x\nC: x\nB: x" }],
      rules: [uses(/IDisposable\s+Join\s*\(\s*Action<\s*string\s*>/, "Write IDisposable Join(Action<string> hear).", "join"), uses(/\.Dispose\s*\(\s*\)/, "End a membership with Dispose().", "dispose"), noUse(/class\s+Club[^{]*\{(?:(?!\bclass\b)[\s\S])*Console\./, "Club must not write to the console: its members do.", "quiet")],
      hints: ["Club has a private List<Action<string>>. Join adds hear, and returns an object whose Dispose removes the same hear.", "The loop keeps a Dictionary<string, IDisposable> from a name to what Join gave back.", "leave: if (seats.Remove(name, out var seat)) seat.Dispose(); else print that the name is not here."],
      answer: C`var club = new Club();
var seats = new Dictionary<string, IDisposable>();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ', 2);
    string rest = p[1];
    if (p[0] == "post") club.Post(rest);
    else if (p[0] == "join")
    {
        if (seats.ContainsKey(rest)) Console.WriteLine($"{rest} is here already");
        else seats[rest] = club.Join(text => Console.WriteLine($"{rest}: {text}"));
    }
    else if (seats.Remove(rest, out var seat)) seat.Dispose();
    else Console.WriteLine($"{rest} is not here");
}

class Club
{
    private readonly List<Action<string>> members = new();

    public IDisposable Join(Action<string> hear)
    {
        members.Add(hear);
        return new Seat(() => members.Remove(hear));
    }

    public void Post(string text)
    {
        foreach (var hear in members.ToArray()) hear(text);
    }
}

class Seat(Action leave) : IDisposable
{
    private Action? leave = leave;
    public void Dispose()
    {
        leave?.Invoke();
        leave = null;
    }
}` },
    "D4.5-everyone": { lesson: "D4.5", title: "Nobody is skipped", tier: "core", minutes: 25, concepts: ["observer-notify"],
      statement: ["The starter's program is finished except for `Topic.Publish`, and its listeners are difficult: `once` leaves the topic while it is being told, `guest` brings a friend while it is being told, and `fragile` throws when the text is `boom`.", "Write `int Publish(string text)`: it tells every listener who was on the list **when the call began**, in order, each exactly once, and returns how many of them threw. One that throws does not stop the others. Change nothing else."],
      starter: C`var topic = new Topic();
topic.Add(t => Console.WriteLine($"steady: {t}"));
Action<string>? once = null;
once = t => { Console.WriteLine($"once: {t}"); topic.Remove(once!); };
topic.Add(once);
bool brought = false;
topic.Add(t =>
{
    Console.WriteLine($"guest: {t}");
    if (!brought) { brought = true; topic.Add(x => Console.WriteLine($"friend: {x}")); }
});
topic.Add(t => { if (t == "boom") throw new InvalidOperationException(t); Console.WriteLine($"fragile: {t}"); });
topic.Add(t => Console.WriteLine($"last: {t}"));

while (Console.ReadLine() is string line && line != "")
    Console.WriteLine($"{topic.Publish(line)} failed");

class Topic
{
    private readonly List<Action<string>> listeners = new();
    public void Add(Action<string> listener) => listeners.Add(listener);
    public void Remove(Action<string> listener) => listeners.Remove(listener);
    public int Publish(string text)
    {
        return 0;
    }
}
`,
      examples: [{ stdin: "hi\nboom", out: "steady: hi\nonce: hi\nguest: hi\nfragile: hi\nlast: hi\n0 failed\nsteady: boom\nguest: boom\nlast: boom\nfriend: boom\n1 failed" }],
      hidden: [{ stdin: "boom\nboom", out: "steady: boom\nonce: boom\nguest: boom\nlast: boom\n1 failed\nsteady: boom\nguest: boom\nlast: boom\nfriend: boom\n1 failed" }, { stdin: "a", out: "steady: a\nonce: a\nguest: a\nfragile: a\nlast: a\n0 failed" }],
      rules: [uses(/topic\.Remove\s*\(\s*once!?\s*\)/, "Leave the listeners as they were.", "listeners")],
      hints: ["foreach over listeners itself throws as soon as once leaves. Walk listeners.ToArray(): that is the list as it was when the call began.", "Inside the loop: try { tell(text); } catch (Exception) { failed++; }", "The friend joins the real list and not your copy, so it is first told by the next Publish."],
      answer: C`var topic = new Topic();
topic.Add(t => Console.WriteLine($"steady: {t}"));
Action<string>? once = null;
once = t => { Console.WriteLine($"once: {t}"); topic.Remove(once!); };
topic.Add(once);
bool brought = false;
topic.Add(t =>
{
    Console.WriteLine($"guest: {t}");
    if (!brought) { brought = true; topic.Add(x => Console.WriteLine($"friend: {x}")); }
});
topic.Add(t => { if (t == "boom") throw new InvalidOperationException(t); Console.WriteLine($"fragile: {t}"); });
topic.Add(t => Console.WriteLine($"last: {t}"));

while (Console.ReadLine() is string line && line != "")
    Console.WriteLine($"{topic.Publish(line)} failed");

class Topic
{
    private readonly List<Action<string>> listeners = new();
    public void Add(Action<string> listener) => listeners.Add(listener);
    public void Remove(Action<string> listener) => listeners.Remove(listener);
    public int Publish(string text)
    {
        int failed = 0;
        foreach (var tell in listeners.ToArray())
        {
            try { tell(text); }
            catch (Exception) { failed++; }
        }
        return failed;
    }
}` },
    "D4.5-readings": { lesson: "D4.5", title: "Readings with an end", tier: "stretch", minutes: 40, concepts: ["observer-iobservable", "observer-leave"],
      statement: ["Write a class `Readings` that implements `IObservable<int>` and also has `void Send(int value)`, `void Finish()` and `void Fail(string why)`. `Send` tells every observer; `Finish` tells them the end; `Fail` tells them an exception whose message is `why`. After `Finish` or `Fail`, all three do nothing. Somebody who subscribes **after** the end is told the end (or the same error) at once.", "Write one observer that says nothing until the end and then prints `<name>: <how many> readings, highest <value>`, or `<name>: no readings`; for an error it prints `<name>: stopped, <why>`.", "Read lines until the input ends: `join <name>` subscribes such an observer, `leave <name>` ends its subscription (the name is one that joined), a whole number is sent, `end` finishes and `fail <why>` fails."],
      starter: C`while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ', 2);
}
`,
      examples: [{ stdin: "join A\n5\njoin B\n9\n7\nend\njoin C", out: "A: 3 readings, highest 9\nB: 2 readings, highest 9\nC: no readings" }],
      hidden: [{ stdin: "join A\njoin B\n4\nleave A\nfail no power\n8\nend\njoin C", out: "B: stopped, no power\nC: stopped, no power" }, { stdin: "join A\n-5\n-9\nend\nend\nfail late", out: "A: 2 readings, highest -5" }],
      rules: [uses(/:\s*IObservable<\s*int\s*>/, "Readings implements IObservable<int>.", "source"), uses(/:\s*IObserver<\s*int\s*>/, "The listener implements IObserver<int>.", "observer"), uses(/\.OnCompleted\s*\(\s*\)/, "Say the end with OnCompleted().", "end"), uses(/\.OnError\s*\(/, "Report the failure with OnError(…).", "error")],
      hints: ["Readings keeps a List<IObserver<int>>, a bool for \"it is over\" and an Exception? that is null after a good end.", "Subscribe: when it is over, call OnError(error) or OnCompleted() at once and return a subscription that does nothing. Otherwise add the observer and return one that removes it.", "The observer: int count, and int highest set by highest = count == 0 ? value : Math.Max(highest, value). Starting highest at 0 is wrong for readings below zero."],
      answer: C`var readings = new Readings();
var joined = new Dictionary<string, IDisposable>();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ', 2);
    if (p[0] == "join") joined[p[1]] = readings.Subscribe(new Highest(p[1]));
    else if (p[0] == "leave") joined[p[1]].Dispose();
    else if (p[0] == "end") readings.Finish();
    else if (p[0] == "fail") readings.Fail(p[1]);
    else readings.Send(int.Parse(p[0]));
}

class Readings : IObservable<int>
{
    private readonly List<IObserver<int>> observers = new();
    private bool over;
    private Exception? error;

    public IDisposable Subscribe(IObserver<int> observer)
    {
        if (over)
        {
            Close(observer);
            return new Subscription(() => { });
        }
        observers.Add(observer);
        return new Subscription(() => observers.Remove(observer));
    }

    public void Send(int value)
    {
        if (over) return;
        foreach (var o in observers.ToArray()) o.OnNext(value);
    }

    public void Finish() => End(null);
    public void Fail(string why) => End(new InvalidOperationException(why));

    private void End(Exception? why)
    {
        if (over) return;
        over = true;
        error = why;
        foreach (var o in observers.ToArray()) Close(o);
        observers.Clear();
    }

    private void Close(IObserver<int> o)
    {
        if (error is null) o.OnCompleted();
        else o.OnError(error);
    }
}

class Subscription(Action leave) : IDisposable
{
    public void Dispose() => leave();
}

class Highest(string name) : IObserver<int>
{
    private int count, highest;
    public void OnNext(int value)
    {
        highest = count == 0 ? value : Math.Max(highest, value);
        count++;
    }
    public void OnCompleted() =>
        Console.WriteLine(count == 0 ? $"{name}: no readings" : $"{name}: {count} readings, highest {highest}");
    public void OnError(Exception e) => Console.WriteLine($"{name}: stopped, {e.Message}");
}` }
  }, cards: {
    "uD45-tell": { title: "Tell everybody", lesson: "D4.5", concepts: ["observer"], kind: "write",
      vary: function (r, n) {
        var sets = [["Kettle", "Boiled", "Heat", "degrees", 100], ["Counter", "Passed", "Set", "count", 10 + 5 * r(5)], ["Tank", "Low", "Fill", "litres", 20 + 10 * r(4)]];
        var s = sets[n % 3], low = n % 3 === 2, lim = s[4], op = low ? "<" : ">=";
        var top = "var x = new " + s[0] + "();\nx." + s[1] + " += v => Console.WriteLine($\"first heard {v}\");\nx." + s[1] + " += v => Console.WriteLine($\"second heard {v}\");\nx." + s[2] + "(int.Parse(Console.ReadLine() ?? \"0\"));\nConsole.WriteLine(\"done\");\n";
        var on = low ? lim - 1 : lim, off = low ? lim : lim - 1;
        return { prompt: "Write the class `" + s[0] + "` with an event `" + s[1] + "` that carries an `int`, and a method `" + s[2] + "(int " + s[3] + ")`. The method raises the event with the number when it is " + (low ? "below " : "at least ") + lim + ", and must also work when nobody listens.",
          label: s[0] + "." + s[1], params: [s[0], s[1], String(lim)], starter: top,
          cases: [{ stdin: String(on), out: "first heard " + on + "\nsecond heard " + on + "\ndone" }, { stdin: String(off), out: "done" }],
          rules: [{ id: "event", test: function (t) { return /\bevent\s+(Action|EventHandler)</.test(t); }, msg: "Declare it as an event." }, { id: "null", test: function (t) { return /\?\.\s*Invoke|!=\s*null|is\s+not\s+null/.test(t); }, msg: "Nobody may be listening: raise it with ?.Invoke." }],
          hint: "public event Action<int>? Name; and Name?.Invoke(value);",
          answer: top + "\nclass " + s[0] + "\n{\n    public event Action<int>? " + s[1] + ";\n    public void " + s[2] + "(int " + s[3] + ")\n    {\n        if (" + s[3] + " " + op + " " + lim + ") " + s[1] + "?.Invoke(" + s[3] + ");\n    }\n}" };
      } },
    "uD45-leave": { title: "Hand back a way to leave", lesson: "D4.5", concepts: ["observer-leave"], kind: "write",
      vary: function (r, n) {
        var s = pick(r, [["Radio", "Listen", "Play"], ["Alarm", "Watch", "Ring"], ["News", "Follow", "Send"]]), a = pick(r, ["one", "red", "sun"]), b = pick(r, ["two", "blue", "rain"]);
        var top = "string first = Console.ReadLine() ?? \"\";\nstring second = Console.ReadLine() ?? \"\";\nvar x = new " + s[0] + "();\nIDisposable seat = x." + s[1] + "(t => Console.WriteLine($\"heard {t}\"));\nx." + s[2] + "(first);\nseat.Dispose();\nx." + s[2] + "(second);\nConsole.WriteLine(\"end\");\n\nclass Leaving(Action leave) : IDisposable { public void Dispose() => leave(); }\n\nclass " + s[0] + "\n{\n    private readonly List<Action<string>> all = new();\n    public void " + s[2] + "(string text) { foreach (var tell in all.ToArray()) tell(text); }\n";
        return { prompt: "Give `" + s[0] + "` the method `" + s[1] + "`: it puts an `Action<string>` on the list and gives back an `IDisposable` that takes it off again. `Leaving` is there to help.",
          label: s[0] + "." + s[1], params: [s[0], s[1]], starter: top + "}",
          cases: [{ stdin: a + "\n" + b, out: "heard " + a + "\nend" }, { stdin: b + "\n" + a, out: "heard " + b + "\nend" }],
          hint: "Add the listener, then return new Leaving(…) with a lambda that removes the same listener.",
          answer: top + "    public IDisposable " + s[1] + "(Action<string> listener)\n    {\n        all.Add(listener);\n        return new Leaving(() => all.Remove(listener));\n    }\n}" };
      } },
    "uD45-when": { title: "What does the listener see?", lesson: "D4.5", concepts: ["observer-notify"], kind: "predict",
      vary: function (r, n) {
        var a = 1 + r(6), b = 1 + r(6), start = 10 * r(4), early = n % 2 === 0;
        return { prompt: "What does this print?", label: early ? "told before the change" : "told after the change", params: [],
          src: "var box = new Box();\nbox.Changed += () => Console.Write(box.Count + \" \");\nbox.Add(" + a + ");\nbox.Add(" + b + ");\nConsole.WriteLine(\"| \" + box.Count);\n\nclass Box\n{\n    public int Count { get; private set; } = " + start + ";\n    public event Action? Changed;\n    public void Add(int n)\n    {\n" + (early ? "        Changed?.Invoke();\n        Count += n;\n" : "        Count += n;\n        Changed?.Invoke();\n") + "    }\n}",
          hint: "The listener reads Count at the moment it is called. Look at which line comes first in Add." };
      } },
    "uD45-end": { title: "Values, then the end", lesson: "D4.5", concepts: ["observer-iobservable"], kind: "predict",
      vary: function (r, n) {
        var a = 1 + r(9), b = 1 + r(9), c = 1 + r(9), bad = n % 2 === 0;
        return { prompt: "What does this print?", label: bad ? "the source breaks halfway" : "the source comes to its end", params: [],
          src: "Run(new Total(), " + a + ", " + b + ", " + (bad ? "0, " : "") + c + ");\n\nstatic void Run(IObserver<int> o, params int[] xs)\n{\n    foreach (int x in xs)\n    {\n        if (x == 0) { o.OnError(new Exception(\"zero\")); return; }\n        o.OnNext(x);\n    }\n    o.OnCompleted();\n}\n\nclass Total : IObserver<int>\n{\n    private int sum;\n    public void OnNext(int x) => sum += x;\n    public void OnCompleted() => Console.WriteLine($\"total {sum}\");\n    public void OnError(Exception e) => Console.WriteLine($\"{e.Message} after {sum}\");\n}",
          hint: "An observer hears the end or an error, never both, and nothing after it." };
      } }
  } });

  /* ================================================================
     D4.6 Command, and undo
     ================================================================ */
  K.add({ concepts: {
    "command-object": { name: "An action as an object", lesson: "D4.6", about: "what to do, and on what, kept together so it can wait, be listed or be repeated" },
    "command-undo": { name: "A command that can be taken back", lesson: "D4.6", about: "Do remembers what Undo will need" },
    "command-history": { name: "Undo and redo", lesson: "D4.6", about: "two stacks, and a new change empties the second" },
    "command-group": { name: "Several commands as one", lesson: "D4.6", about: "done in order, undone in reverse, all or nothing" }
  } });
  lesson("D4.6", {
    aqa: "4.1.2.3",
    notes: [
      page("The problem it solves"),
      { ul: [
        "A user presses undo and expects the last change to go away.",
        "A method call cannot do that. It runs, it returns, and nothing is left that knows what happened."
      ] },
      run("lost", "undo remembers the kind of change, but not what it destroyed", C`var list = new List<string> { "tea", "milk" };
string last = "";

Add("jam"); Undo();
Clear(); Undo();
Console.WriteLine($"[{string.Join(", ", list)}]");

void Add(string item) { list.Add(item); last = "add"; }
void Clear() { list.Clear(); last = "clear"; }
void Undo()
{
    if (last == "add") list.RemoveAt(list.Count - 1);
    if (last == "clear") Console.WriteLine("the items are gone; nothing to put back");
}`),
      { ul: [
        "`Undo` needs a branch for every kind of change, far from the method that makes it.",
        "And it needs what the change **destroyed**. By then it is too late to ask.",
        "The one who makes the change is the one who can take it back. So keep that somebody: as an object."
      ] },
      page("Core idea"),
      run("undo", "each change is an object that knows both directions", C`var list = new List<string> { "tea", "milk" };
var done = new Stack<ICommand>();

Run(new Add(list, "jam"));
Run(new Clear(list));
Show();
done.Pop().Undo();
Show();
done.Pop().Undo();
Show();

void Run(ICommand c) { c.Do(); done.Push(c); }
void Show() => Console.WriteLine($"[{string.Join(", ", list)}]");

interface ICommand { void Do(); void Undo(); }

class Add(List<string> list, string item) : ICommand
{
    public void Do() => list.Add(item);
    public void Undo() => list.RemoveAt(list.Count - 1);
}

class Clear(List<string> list) : ICommand
{
    private string[] before = [];
    public void Do() { before = list.ToArray(); list.Clear(); }
    public void Undo() => list.AddRange(before);
}`),
      { callout: { t: "def", h: "Command", body: ["An object that stands for **one action**: what to do, on which object, with which values. Because it is an object, it can be kept, put in a queue, written to a log, repeated and, if it knows how, **taken back**."] } },
      { ul: [
        "`Clear` copies the items just before it throws them away. Nobody else has to know that.",
        "Undoing always takes the **newest** command first: that is a stack (4.5).",
        "A new kind of change is one new class. The code that undoes stays as it is."
      ] },
      page("Rules"),
      { ul: [
        "A command holds everything it needs: the target and the values. `Do` takes no arguments, so anybody can run it at any time.",
        "What `Undo` will need is recorded **in `Do`**, not in the constructor. Between the two, the world may change.",
        "`Undo` puts the state back **exactly**, on the understanding that every later command has been undone already.",
        "Doing it again must give the same result. A random number or the time is chosen once and kept.",
        "Every change goes through the history. One change behind its back, and the undos no longer fit.",
        "A command that failed changed nothing, and does not go into the history."
      ] },
      page("Variations"),
      { h: "Undo and redo" },
      run("history", "what is undone goes to a second stack; a new change empties it", C`int x = 0;
var history = new History();
void Step(int by) => history.Run(new Change(() => x += by, () => x -= by));

Step(5); Step(3);
history.Undo(); Console.Write(x + " ");
history.Redo(); Console.Write(x + " ");
history.Undo(); Step(10); Console.Write(x + " ");
Console.WriteLine(history.Redo() ? "redone" : "nothing to redo");

record Change(Action Do, Action Undo);

class History
{
    private readonly Stack<Change> done = new(), undone = new();

    public void Run(Change c) { c.Do(); done.Push(c); undone.Clear(); }

    public bool Undo()
    {
        if (!done.TryPop(out var c)) return false;
        c.Undo();
        undone.Push(c);
        return true;
    }

    public bool Redo()
    {
        if (!undone.TryPop(out var c)) return false;
        c.Do();
        done.Push(c);
        return true;
    }
}`),
      { ul: [
        "After `Undo` and then a **new** step, the old future no longer fits. So `Run` empties the second stack.",
        "Here a command is a pair of lambdas. This is enough when both directions are short and nothing must be shown or saved."
      ] },
      { h: "Several commands as one" },
      run("group", "one press of undo takes back the whole group", C`var text = new List<string> { "b", "a" };
var both = new Together(new Append(text, "c"), new Swap(text, 0, 1));
both.Do();
Console.WriteLine(string.Join("", text));
both.Undo();
Console.WriteLine(string.Join("", text));

interface ICommand { void Do(); void Undo(); }

class Together(params ICommand[] steps) : ICommand
{
    public void Do() { foreach (var s in steps) s.Do(); }
    public void Undo() { foreach (var s in steps.Reverse()) s.Undo(); }
}

class Append(List<string> list, string item) : ICommand
{
    public void Do() => list.Add(item);
    public void Undo() => list.RemoveAt(list.Count - 1);
}
class Swap(List<string> list, int i, int j) : ICommand
{
    public void Do() => (list[i], list[j]) = (list[j], list[i]);
    public void Undo() => Do();
}`),
      { ul: [
        "A group of commands is a command: a composite, as in D4.1.",
        "Undo runs **backwards**. You take your shoes off before your socks.",
        "`Swap` is its own opposite.",
        "`Together` trusts its steps. If the second one threw, the first would stay done, and nobody would take it back."
      ] },
      { h: "All or nothing" },
      run("rollback", "the second step fails, so the first is taken back", C`var money = new Dictionary<string, int> { ["Ada"] = 100, ["Kai"] = 20 };
Console.WriteLine(TryAll(Take("Ada", 50), Take("Kai", 50)));
Console.WriteLine($"{money["Ada"]} {money["Kai"]}");

(Action Do, Action Undo) Take(string who, int n) =>
(
    () => { if (money[who] < n) throw new InvalidOperationException($"{who} has too little"); money[who] -= n; },
    () => money[who] += n
);

static string TryAll(params (Action Do, Action Undo)[] steps)
{
    var done = new Stack<Action>();
    try
    {
        foreach (var step in steps) { step.Do(); done.Push(step.Undo); }
        return "all done";
    }
    catch (InvalidOperationException e)
    {
        while (done.TryPop(out var undo)) undo();
        return $"nothing done: {e.Message}";
    }
}`),
      { ul: [
        "Only the steps that **worked** are on the stack. The one that failed has nothing to take back, because `Take` checks **before** it changes anything.",
        "This `catch` knows one refusal. After any other exception the steps would stay done: a general version undoes them in `catch`, and then says `throw;`.",
        "A database transaction does this job for data on disk (T1.8)."
      ] },
      { h: "Commands that wait" },
      run("queue", "decided now, done later, in the order they came", C`var jobs = new Queue<IJob>();
jobs.Enqueue(new Print("report", 2));
jobs.Enqueue(new Print("poster", 1));
Console.WriteLine($"{jobs.Count} waiting, next: {jobs.Peek()}");
while (jobs.TryDequeue(out var job)) job.Run();

interface IJob { void Run(); }
record Print(string What, int Copies) : IJob
{
    public void Run() => Console.WriteLine($"printing {Copies} x {What}");
}`),
      { ul: [
        "The code that decides and the code that runs need not meet. One screen adds jobs; one loop does them.",
        "A record shows itself (`Print { What = report, Copies = 2 }`), so a list of commands is also a **log** of what was asked.",
        "Commands made of plain data can be saved as JSON (11.2) and run again later: start from the same state, and you arrive at the same state."
      ] },
      { h: "Small steps that belong together" },
      run("merge", "five letters, one undo", C`var page = new Page();
foreach (char c in "hello") page.Type(c.ToString());
page.EndOfWord();
page.Type("!");
Console.Write($"{page.Text} ");
page.Undo(); Console.Write($"{page.Text} ");
page.Undo(); Console.WriteLine($"[{page.Text}]");

class Page
{
    private readonly Stack<int> lengths = new();
    private bool typing;
    public string Text { get; private set; } = "";
    public void Type(string s)
    {
        if (!typing) lengths.Push(Text.Length);
        typing = true;
        Text += s;
    }
    public void EndOfWord() => typing = false;
    public void Undo()
    {
        typing = false;
        if (lengths.TryPop(out int n)) Text = Text[..n];
    }
}`),
      { ul: [ "Nobody wants to press undo five times for one word. A real editor **merges** a new command into the last one when both are typing." ] },
      page("Under the hood"),
      { h: "The .NET types that already are it" },
      run("dotnet", "an Action is a command with no way back; a button takes an ICommand", C`using System.Windows.Input;

string name = "";
var greet = new Greet(() => name);
greet.CanExecuteChanged += (_, _) => Console.WriteLine("(the button asks again)");
Press(greet);
name = "Ada";
greet.NameChanged();
Press(greet);

static void Press(ICommand c)
{
    if (c.CanExecute(null)) c.Execute(null);
    else Console.WriteLine("(the button is grey)");
}

class Greet(Func<string> name) : ICommand
{
    public event EventHandler? CanExecuteChanged;
    public bool CanExecute(object? parameter) => name() != "";
    public void Execute(object? parameter) => Console.WriteLine($"Hello, {name()}");
    public void NameChanged() => CanExecuteChanged?.Invoke(this, EventArgs.Empty);
}`),
      { ul: [
        "`System.Windows.Input.ICommand` is what a button or a menu item is given in a desktop app (T2.8). It has no undo; it adds \"can this run now?\", and an event that tells the button to ask again.",
        "`Action` is the smallest command. `Task.Run(…)` takes one and runs it elsewhere.",
        "A delegate holds a method and the object it works on: the same two things a command class holds."
      ] },
      { h: "The other way to undo: keep the old versions" },
      { table: { head: ["", "Commands", "Snapshots (D1.5)"], rows: [
        ["You keep", "each change, both ways", "each whole version"],
        ["Fits", "large state, small changes", "small or immutable state"],
        ["You write", "an `Undo` for each command", "nothing: put the old version back"],
        ["Danger", "an `Undo` that is not exact", "memory, when versions share nothing"],
        ["Also gives", "names, a log, repeating", "any version at once"]
      ] } },
      page("Pitfalls"),
      { h: "Running it instead of handing it over — CS1503" },
      run("pit-call", "Save() is a call and gives void; Save, or () => Save(), is the action", C`var waiting = new Queue<Action>();
waiting.Enqueue(Save());
waiting.Dequeue()();

static void Save() => Console.WriteLine("saved");`),
      { h: "Remembering too early" },
      run("pit-early", "the old name was read when the command was made, not when it ran", C`var pet = new Pet { Name = "Rex" };
var first = new Rename(pet, "Max");
var second = new Rename(pet, "Leo");
first.Do(); second.Do();
second.Undo();
Console.WriteLine($"{pet.Name}, and it should be Max");

class Pet { public string Name = ""; }
class Rename(Pet pet, string to)
{
    private readonly string old = pet.Name;
    public void Do() => pet.Name = to;
    public void Undo() => pet.Name = old;
}`),
      "Write `old = pet.Name;` as the first line of `Do`.",
      { h: "Undo with nothing done — InvalidOperationException" },
      run("pit-empty", "a user will press undo once too often", C`var done = new Stack<Action>();
done.Push(() => Console.WriteLine("undone"));
done.Pop()();
done.Pop()();`),
      "Use `TryPop`, and let the button go grey when the stack is empty.",
      { h: "Undoing a group forwards" },
      run("pit-order", "the list should be back to a, b", C`var xs = new List<string> { "a", "b" };
var undo = new List<Action>();
xs.Insert(0, "x"); undo.Add(() => xs.RemoveAt(0));
xs[0] = "y";       undo.Add(() => xs[0] = "x");
foreach (Action u in undo) u();
Console.WriteLine(string.Join(", ", xs));`),
      "The first undo took `y` away, and the second then wrote over `a`. Each undo expects the state just after its own step, so go backwards.",
      { h: "A change behind the history's back" },
      run("pit-around", "somebody cleared the list directly", C`var list = new List<string>();
var done = new Stack<Action>();
list.Add("tea"); done.Push(() => list.RemoveAt(list.Count - 1));
list.Clear();
done.Pop()();`),
      "Give out a read-only view (`IReadOnlyList<string>`), and let commands be the only ones that can change the list.",
      page("Choosing"),
      { table: { head: ["Use", "When"], rows: [
        ["a plain method call", "do it now, once, and never take it back"],
        ["an `Action`", "do it later, or let somebody else choose when"],
        ["a command object", "it must be undone, named, listed, saved or repeated"],
        ["snapshots", "the state is small or immutable: keep the old one"]
      ] } },
      run("plain", "nobody undoes a greeting", C`Greet("Ada");

static void Greet(string name) => Console.WriteLine($"Hello, {name}");`),
      { ul: [
        "**What it costs:** a class for every action, and an `Undo` that must be tested as carefully as the `Do`.",
        "Some things cannot be taken back: a sent message, a paid bill. Offer a second action that makes up for the first (a refund), and never call it undo."
      ] },
      page("Connections"),
      { ul: [
        "**Back:** 4.5 stacks and queues; 9.3 `Action`; 9.4 closures; D4.1, whose strategies answer *how* where a command says *what*.",
        "**Next:** D4.10 gives each thing a program can do its own class, such as `HoldPlaces`: a command that has no undo.",
        "**Elsewhere:** T2.8 commands on buttons; T1.8 and T1.11 transactions; D1.5 undo by keeping versions; D3.9 backtracking, which is do and undo in a search.",
        "**AQA:** 4.2.3 stacks, whose textbook use is undo."
      ] },
      page("Good practice"),
      { ul: [
        "Test every command with one rule: do it, undo it, and compare the whole state with the start.",
        "Then the second rule: do, undo, redo gives the same as do.",
        "Give each command a `Name`, so the menu can say *Undo rename*.",
        "Limit how many you keep, or a day's work stays in memory."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *A playlist with undo and redo*, *Every payment or none* and *One undo for a word*." ] },
      page("Quick reference"),
      run("qr", "do, keep, take back", C`var light = new Light();
var done = new Stack<Dim>();
foreach (int level in new[] { 60, 20 })
{
    var c = new Dim(light, level);
    c.Do();
    done.Push(c);
}
while (done.TryPop(out var last)) { last.Undo(); Console.Write(light.Level + " "); }
Console.WriteLine();

class Light { public int Level = 100; }
class Dim(Light light, int to)
{
    private int before;
    public void Do() { before = light.Level; light.Level = to; }
    public void Undo() => light.Level = before;
}`),
      { ul: [
        "A command: target + values + `Do()`, and `Undo()` when it can be taken back.",
        "Record the old state in `Do`. Undo newest first.",
        "Two stacks: undo moves a command across, redo moves it back, a new change empties the second.",
        "Already in .NET: `Action`, and `ICommand` for buttons."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS1503", "you passed the result of a call, not the action", "Pitfalls"],
        ["InvalidOperationException", "`Pop` on an empty history: use `TryPop`", "Pitfalls"],
        ["ArgumentOutOfRangeException", "an undo no longer fits the state", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var later = new List<Action>();
int n = 1;
later.Add(() => n += 2);
later.Add(() => n *= 5);
Console.Write(n + " ");
foreach (Action a in later) a();
Console.Write(n + " ");
later[0]();
Console.WriteLine(n);`, why: "Adding an action runs nothing, so n is still 1. Then 3, then 15; running the first again gives 17.", concepts: ["command-object"] },
        { id: "p2", src: C`int x = 10;
var done = new Stack<Action>();
Set(20); Set(50); Set(5);
done.Pop()();
done.Pop()();
Console.WriteLine($"{x} {done.Count}");

void Set(int to) { int old = x; x = to; done.Push(() => x = old); }`, why: "The values were 10, 20, 50, 5. Two undos go back to 50 and then 20, and one is left.", concepts: ["command-undo", "command-history"] },
        { id: "p3", src: C`string s = "";
(string Name, Action Undo)[] steps = { ("A", () => s += "a"), ("B", () => s += "b"), ("C", () => s += "c") };
foreach (var step in steps.Reverse()) step.Undo();
Console.WriteLine(s);`, why: "A group is undone from its last step to its first.", concepts: ["command-group"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that Undo can put the old volume back.", src: C`var radio = new Radio { Volume = 7 };
var quiet = new SetVolume(radio, 1);
quiet.Do();
quiet.Undo();
Console.WriteLine(radio.Volume);

class Radio { public int Volume; }
class SetVolume(Radio radio, int to)
{
    private int before;
    public void Do() { @@; radio.Volume = to; }
    public void Undo() => radio.Volume = before;
}`, out: "7", answer: "before = radio.Volume", concepts: ["command-undo"] },
        { id: "f2", q: "Fill the gap so that undo on an empty history does nothing.", src: C`int x = 1;
var done = new Stack<Action>();
x = 8; done.Push(() => x = 1);
Undo(); Undo();
Console.WriteLine(x);

void Undo() { if (done.@@(out var back)) back(); }`, out: "1", answer: "TryPop", concepts: ["command-history"] }
      ],
      bug: [
        { id: "b1", q: "After an undo and a new change there is nothing to redo. It should print 9 and then 9.", src: C`int x = 0;
var done = new Stack<(int Old, int New)>();
var undone = new Stack<(int Old, int New)>();
Set(4); Undo(); Set(9);
Console.WriteLine(x);
Redo();
Console.WriteLine(x);

void Set(int to) { done.Push((x, to)); x = to; }
void Undo() { if (done.TryPop(out var c)) { x = c.Old; undone.Push(c); } }
void Redo() { if (undone.TryPop(out var c)) { x = c.New; done.Push(c); } }`, out: "9\n9", fixedText: "prints 9 twice", why: "The 4 belongs to a future that was given up. A new change must empty the second stack: undone.Clear() in Set.", concepts: ["command-history"] },
        { id: "b2", q: "Undoing the whole group should give the start again: 10.", src: C`int x = 10;
var undo = new List<Action>();
x *= 2; undo.Add(() => x /= 2);
x += 6; undo.Add(() => x -= 6);
foreach (Action u in undo) u();
Console.WriteLine(x);`, out: "10", fixedText: "prints 10", why: "26 / 2 - 6 is 7. The last step must be undone first: walk the list backwards, or keep it as a stack.", concepts: ["command-group"] }
      ]
    },
    flashcards: [
      ["What is a command object?", "One action kept as an object: what to do, on what, with which values."],
      ["What can you do with a command that you cannot do with a method call?", "Keep it, queue it, log it, repeat it and take it back."],
      ["When should a command record what Undo will need?", "In Do, just before the change. Earlier, the state may still be different."],
      ["In which order are commands undone?", "Newest first, so the history is a stack."],
      ["What happens to the redo stack when the user makes a new change?", "It is emptied: those commands belong to a future that no longer fits."],
      ["How is a group of commands undone?", "From its last step to its first, as one step for the user."],
      ["One step of a group fails. What must happen?", "The steps that had worked are undone in reverse, and the group is not put into the history."],
      ["What is the smallest command in .NET?", "An Action: it can be kept and run later, but it has no undo."],
      ["What does System.Windows.Input.ICommand add to an action?", "CanExecute, which says whether it may run now, and an event for when that changes."],
      ["When are snapshots simpler than commands for undo?", "When the state is small or immutable: keep the old version and put it back."],
      ["What two rules test an undoable command?", "Do then undo gives the start again; do, undo, redo gives the same as do."],
      ["Why must a random choice inside a command be made only once?", "Redo runs it again, and must give the same result as the first time."]
    ],
    quiz: [
      { q: "A `Delete` command removes a line from a page. What must it remember for its undo?", opts: ["the line's text and its place", "the time when it was deleted", "how many lines the page had", "the name of the next command"], ans: 0, why: "Undo has to put the same text back in the same position." },
      { q: "The user does A, B and C, presses undo twice, then does D. What does redo do now?", opts: ["it does B again", "it does C again", "it does D again", "nothing"], ans: 3, why: "A new change empties the redo stack, so B and C are gone." },
      { q: "`queue.Enqueue(Print());` does not build, and `Print` is a void method. What was meant?", opts: ["`queue.Enqueue(new Print());`", "`queue.Enqueue(Print);`", "`queue.Enqueue(await Print());`", "`queue.Enqueue(Print() as Action);`"], ans: 1, why: "Without the brackets the method itself is handed over as an Action, to be called later." },
      { q: "An image of 50 megapixels gets a small red dot. Which way of undoing suits it?", opts: ["a copy of the whole image for each dot", "no undo, because images are too large", "a command that keeps the few pixels it covers", "a snapshot, made after the dot is drawn"], ans: 2, why: "The change is tiny beside the state, so keeping the difference costs almost nothing." },
      { q: "Sending an e-mail is a command in your app. What should its undo be?", opts: ["a method that marks the message as unsent", "none: hold it back for a while, or send a correction", "removing it from the history stack only", "sending the same message a second time"], ans: 1, why: "What has left the program cannot be taken back, so do not promise that it can." }
    ]
  });
  K.add({ tasks: {
    "D4.6-playlist": { lesson: "D4.6", title: "A playlist with undo and redo", tier: "core", minutes: 35, concepts: ["command-undo", "command-history"],
      statement: ["Keep a playlist in **one** `List<string>`, and make every change an object with a way to do it and a way to take it back. Keep the changes in stacks. No copies of the whole list: each change keeps only what it needs.", "Read lines until the input ends. `add <song>` puts a song at the end; `remove <n>` takes out song n, counted from 1; `move <a> <b>` takes out song a and puts it in so that it becomes song b. `undo` and `redo` do what users expect: a new change throws away what could be redone.", "After each line print the songs with commas between them, or `(empty)`. When a number is not a song's place, or there is nothing to undo or redo, print `no` instead, and nothing changes. A song is one word."],
      starter: C`var list = new List<string>();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
}
`,
      examples: [{ stdin: "add Sun\nadd Rain\nadd Fog\nmove 3 1\nremove 2\nundo\nundo\nredo\nadd Ice\nredo", out: "Sun\nSun,Rain\nSun,Rain,Fog\nFog,Sun,Rain\nFog,Rain\nFog,Sun,Rain\nSun,Rain,Fog\nFog,Sun,Rain\nFog,Sun,Rain,Ice\nno" }],
      hidden: [{ stdin: "undo\nadd A\nundo\nundo\nredo\nremove 2\nremove 0\nremove 1\nundo", out: "no\nA\n(empty)\nno\nA\nno\nno\n(empty)\nA" }, { stdin: "add A\nadd B\nadd C\nmove 1 3\nundo\nmove 2 4\nredo", out: "A\nA,B\nA,B,C\nB,C,A\nA,B,C\nno\nB,C,A" }],
      rules: [noUse(/ImmutableList|ToList\s*\(|ToArray\s*\(|new\s+List<string>\s*\(\s*\w|\[\.\.\s*list/, "No copies of the list: each change keeps only what it needs.", "copy"), uses(/Stack</, "Keep the changes in stacks.", "stack")],
      hints: ["An interface with Do and Undo, or a record Change(Action Do, Action Undo). Remove remembers the song it took out, in Do.", "Moving is two steps on the list: string song = list[a]; list.RemoveAt(a); list.Insert(b, song); its undo is the same with a and b swapped.", "Check the numbers before you make the command. A refused line must not empty the redo stack."],
      answer: C`var list = new List<string>();
var history = new History();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    bool ok = p[0] switch
    {
        "undo" => history.Undo(),
        "redo" => history.Redo(),
        "add" => Try(true, () => new Add(list, p[1])),
        "remove" => Try(Has(p[1]), () => new Remove(list, int.Parse(p[1]) - 1)),
        _ => Try(Has(p[1]) && Has(p[2]), () => new Move(list, int.Parse(p[1]) - 1, int.Parse(p[2]) - 1))
    };
    Console.WriteLine(!ok ? "no" : list.Count == 0 ? "(empty)" : string.Join(",", list));
}

bool Has(string number) => int.Parse(number) >= 1 && int.Parse(number) <= list.Count;
bool Try(bool allowed, Func<IChange> make)
{
    if (allowed) history.Run(make());
    return allowed;
}

interface IChange { void Do(); void Undo(); }

class Add(List<string> list, string song) : IChange
{
    public void Do() => list.Add(song);
    public void Undo() => list.RemoveAt(list.Count - 1);
}

class Remove(List<string> list, int at) : IChange
{
    private string song = "";
    public void Do() { song = list[at]; list.RemoveAt(at); }
    public void Undo() => list.Insert(at, song);
}

class Move(List<string> list, int from, int to) : IChange
{
    public void Do() => Shift(from, to);
    public void Undo() => Shift(to, from);
    private void Shift(int a, int b)
    {
        string song = list[a];
        list.RemoveAt(a);
        list.Insert(b, song);
    }
}

class History
{
    private readonly Stack<IChange> done = new(), undone = new();
    public void Run(IChange c) { c.Do(); done.Push(c); undone.Clear(); }
    public bool Undo()
    {
        if (!done.TryPop(out var c)) return false;
        c.Undo();
        undone.Push(c);
        return true;
    }
    public bool Redo()
    {
        if (!undone.TryPop(out var c)) return false;
        c.Do();
        done.Push(c);
        return true;
    }
}` },
    "D4.6-payments": { lesson: "D4.6", title: "Every payment or none", tier: "core", minutes: 30, concepts: ["command-group", "command-object"],
      statement: ["The first line gives the accounts, such as `Ada=100 Kai=20 Mo=0`. Each line after it is a **group** of payments with `;` between them: `Ada Kai 50;Kai Mo 60` moves 50 from Ada to Kai and then 60 from Kai to Mo.", "The payments of a group are done in order. When one asks for more than the payer has at that moment, everything the group has already done is taken back, by undoing those payments, newest first. Do not copy the accounts, and do not work out in advance whether the group will succeed.", "For each group print `done`, or `refused: <payer> has only <amount>` with what the payer had at that moment. Then print every account as `Ada=50 Kai=10 Mo=60`, in the order of the first line."],
      starter: C`string[] accounts = (Console.ReadLine() ?? "").Split(' ');
var names = accounts.Select(a => a.Split('=')[0]).ToArray();
var money = accounts.ToDictionary(a => a.Split('=')[0], a => int.Parse(a.Split('=')[1]));

while (Console.ReadLine() is string line && line != "")
{
    foreach (string payment in line.Split(';'))
    {
        string[] p = payment.Split(' ');
    }
}
`,
      examples: [{ stdin: "Ada=100 Kai=20 Mo=0\nAda Kai 50;Kai Mo 60\nMo Ada 10;Kai Ada 99", out: "done\nAda=50 Kai=10 Mo=60\nrefused: Kai has only 10\nAda=50 Kai=10 Mo=60" }],
      hidden: [{ stdin: "A=10 B=0\nA B 10;B A 4;A B 5\nB A 10", out: "refused: A has only 4\nA=10 B=0\nrefused: B has only 0\nA=10 B=0" }, { stdin: "A=5 B=5 C=5\nA B 5;B C 10;C A 15\nB A 1\nA C 15", out: "done\nA=15 B=0 C=0\nrefused: B has only 0\nA=15 B=0 C=0\ndone\nA=0 B=0 C=15" }],
      rules: [noUse(/new\s+Dictionary<\s*string\s*,\s*int\s*>\s*\(\s*\w|money\.ToDictionary|money\.ToArray|money\.ToList|ToImmutable/, "Do not copy the accounts: undo the payments that were done.", "copy"), uses(/Stack<|Reverse\s*\(|--|\[\^1\]/, "Undo newest first: keep what was done in a stack.", "reverse")],
      hints: ["A payment is an object: from, to and amount, with Do (which refuses when there is too little) and Undo.", "For each group: a new Stack of the payments that worked. Push a payment after its Do, never before.", "When Do throws, note the message, then while (done.TryPop(out var c)) c.Undo(); and print the accounts in both cases."],
      answer: C`string[] accounts = (Console.ReadLine() ?? "").Split(' ');
var names = accounts.Select(a => a.Split('=')[0]).ToArray();
var money = accounts.ToDictionary(a => a.Split('=')[0], a => int.Parse(a.Split('=')[1]));

while (Console.ReadLine() is string line && line != "")
{
    var group = line.Split(';').Select(payment => payment.Split(' '))
        .Select(p => new Payment(money, p[0], p[1], int.Parse(p[2])));
    Console.WriteLine(RunAll(group));
    Console.WriteLine(string.Join(" ", names.Select(n => $"{n}={money[n]}")));
}

static string RunAll(IEnumerable<Payment> group)
{
    var done = new Stack<Payment>();
    try
    {
        foreach (Payment p in group)
        {
            p.Do();
            done.Push(p);
        }
        return "done";
    }
    catch (InvalidOperationException e)
    {
        while (done.TryPop(out var p)) p.Undo();
        return $"refused: {e.Message}";
    }
}

class Payment(Dictionary<string, int> money, string from, string to, int amount)
{
    public void Do()
    {
        if (money[from] < amount) throw new InvalidOperationException($"{from} has only {money[from]}");
        money[from] -= amount;
        money[to] += amount;
    }
    public void Undo()
    {
        money[to] -= amount;
        money[from] += amount;
    }
}` },
    "D4.6-typing": { lesson: "D4.6", title: "One undo for a word", tier: "stretch", minutes: 35, concepts: ["command-history", "command-undo"],
      statement: ["A small editor holds one line of text. Read lines until the input ends. `type <letters>` adds letters at the end; `back <n>` takes off the last n letters, or all of them when there are fewer; `undo` takes back one step; `redo` does it again. Keep the steps in stacks.", "Letters typed **directly after** other typing join the same step, so one `undo` takes back the whole run. Any other line ends the run: after `back`, `undo` or `redo`, typing starts a new step. A new change throws away what could be redone, and `back` on an empty text is no change at all, though it still ends the run.", "After every `undo` and `redo` print the text between square brackets, or `nothing to undo` / `nothing to redo`. At the end print the text between square brackets."],
      starter: C`string text = "";
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
}
Console.WriteLine($"[{text}]");
`,
      examples: [{ stdin: "type he\ntype llo\nback 1\ntype p\ntype s\nundo\nundo\nundo\nundo\nredo", out: "[hell]\n[hello]\n[]\nnothing to undo\n[hello]\n[hello]" }],
      hidden: [{ stdin: "type a\nundo\ntype b\nredo\nundo", out: "[]\nnothing to redo\n[]\n[]" }, { stdin: "type ab\nredo\ntype cd\nundo\nback 5\nundo\nredo\nredo", out: "nothing to redo\n[ab]\n[ab]\n[]\nnothing to redo\n[]" }, { stdin: "back 2\nundo\ntype xy\nundo\nback 1\nredo", out: "nothing to undo\n[]\n[xy]\n[xy]" }],
      rules: [uses(/Stack</, "Keep the steps in stacks.", "stack")],
      hints: ["A step can hold two things: how many letters it took off, and which letters it put on. Undo and redo follow from them.", "Keep bool typing. A type line: when typing is true, change the newest step so that it holds the letters of both; otherwise run a new one. Every other line sets typing to false.", "back takes Math.Min(n, text.Length) letters and must remember them. When that is 0, make no step, and leave the redo stack alone."],
      answer: C`string text = "";
bool typing = false;
var done = new Stack<Step>();
var undone = new Stack<Step>();

while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    if (p[0] == "type")
    {
        text += p[1];
        undone.Clear();
        done.Push(typing ? new Step("", done.Pop().On + p[1]) : new Step("", p[1]));
        typing = true;
        continue;
    }

    typing = false;
    if (p[0] == "back")
    {
        int n = Math.Min(int.Parse(p[1]), text.Length);
        if (n == 0) continue;
        done.Push(new Step(text[^n..], ""));
        undone.Clear();
        text = text[..^n];
    }
    else if (p[0] == "undo") Console.WriteLine(Shift(done, undone, s => (s.On, s.Off)) ? $"[{text}]" : "nothing to undo");
    else Console.WriteLine(Shift(undone, done, s => (s.Off, s.On)) ? $"[{text}]" : "nothing to redo");
}
Console.WriteLine($"[{text}]");

bool Shift(Stack<Step> from, Stack<Step> to, Func<Step, (string Drop, string Add)> read)
{
    if (!from.TryPop(out var step)) return false;
    var (drop, add) = read(step);
    text = text[..^drop.Length] + add;
    to.Push(step);
    return true;
}

record Step(string Off, string On);` }
  }, cards: {
    "uD46-later": { title: "Kept now, run later", lesson: "D4.6", concepts: ["command-object"], kind: "predict",
      vary: function (r, n) {
        var x = 1 + r(5), a = 2 + r(4), b = 2 + r(3), stack = n % 2 === 0, T = stack ? "Stack" : "Queue", put = stack ? "Push" : "Enqueue", take = stack ? "TryPop" : "TryDequeue";
        return { prompt: "What does this print?", label: stack ? "actions on a stack" : "actions in a queue", params: [],
          src: "int x = " + x + ";\nvar waiting = new " + T + "<Action>();\nwaiting." + put + "(() => x += " + a + ");\nwaiting." + put + "(() => x *= " + b + ");\nConsole.Write(x + \" \");\nwhile (waiting." + take + "(out var act)) act();\nConsole.WriteLine(x);",
          hint: "Putting an action away runs nothing. A queue gives back the oldest first, a stack the newest." };
      } },
    "uD46-undo": { title: "Write the way back", lesson: "D4.6", concepts: ["command-undo"], kind: "write",
      vary: function (r, n) {
        var sets = [["Rename", "Pet", "Name", "string", "\"Rex\"", ["Max", "Leo", "Tom"], "Rex"], ["Dim", "Lamp", "Level", "int", "100", ["60", "20", "5"], "100"], ["Reprice", "Item", "Pence", "int", "250", ["199", "300", "180"], "250"]];
        var s = sets[n % 3], i = r(3), a = s[5][i], b = s[5][(i + 1) % 3], num = s[3] === "int";
        var read = function (v) { return num ? v + " = int.Parse(Console.ReadLine() ?? \"0\");" : v + " = Console.ReadLine() ?? \"\";"; };
        var top = "var x = new " + s[1] + "();\n" + s[3] + " " + read("a") + "\n" + s[3] + " " + read("b") + "\nvar first = new " + s[0] + "(x, a);\nvar second = new " + s[0] + "(x, b);\nfirst.Do();\nsecond.Do();\nsecond.Undo();\nConsole.WriteLine(x." + s[2] + ");\nfirst.Undo();\nConsole.WriteLine(x." + s[2] + ");\n\nclass " + s[1] + " { public " + s[3] + " " + s[2] + " = " + s[4] + "; }\n";
        return { prompt: "Write the command `" + s[0] + "`: it is made with a `" + s[1] + "` and the new `" + s[2] + "`. `Do` sets it and `Undo` puts back what was there before. The starter makes **both** commands first and runs them afterwards.",
          label: s[0] + " and back", params: [s[0], s[1]], starter: top,
          cases: [{ stdin: a + "\n" + b, out: a + "\n" + s[6] }, { stdin: b + "\n" + a, out: b + "\n" + s[6] }],
          hint: "Read the old value inside Do, just before you change it, and keep it in a field.",
          answer: top + "\nclass " + s[0] + "(" + s[1] + " target, " + s[3] + " to)\n{\n    private " + s[3] + " old = " + (num ? "0" : "\"\"") + ";\n    public void Do() { old = target." + s[2] + "; target." + s[2] + " = to; }\n    public void Undo() => target." + s[2] + " = old;\n}" };
      } },
    "uD46-history": { title: "Undo, redo, or gone?", lesson: "D4.6", concepts: ["command-history"], kind: "predict",
      vary: function (r, n) {
        var a = 1 + r(9), b = a + 1 + r(9), c = b + 1 + r(9);
        var plays = [["Undo(); Undo(); Redo();", "two back, one forward"], ["Undo(); Set(" + (c + 5) + "); Redo();", "a new change after an undo"], ["Undo(); Undo(); Undo(); Undo(); Redo();", "one undo too many"]];
        var p = plays[n % 3];
        return { prompt: "What does this print?", label: p[1], params: [],
          src: "int x = 0;\nvar done = new Stack<(int Old, int New)>();\nvar undone = new Stack<(int Old, int New)>();\nSet(" + a + "); Set(" + b + "); Set(" + c + ");\n" + p[0] + "\nConsole.WriteLine($\"{x} {done.Count} {undone.Count}\");\n\nvoid Set(int to) { done.Push((x, to)); x = to; undone.Clear(); }\nvoid Undo() { if (done.TryPop(out var c)) { x = c.Old; undone.Push(c); } }\nvoid Redo() { if (undone.TryPop(out var c)) { x = c.New; done.Push(c); } }",
          hint: "Draw the two stacks. Undo moves one across, Redo moves it back, Set empties the second." };
      } },
    "uD46-group": { title: "Undo a whole group", lesson: "D4.6", concepts: ["command-group"], kind: "write",
      vary: function (r, n) {
        var x = 2 + r(5), m = 2 + r(3), a = 1 + r(6), name = pick(r, ["Together", "Group", "All"]);
        var top = "int x = int.Parse(Console.ReadLine() ?? \"0\");\nIStep both = new " + name + "(new Step(() => x *= " + m + ", () => x /= " + m + "), new Step(() => x += " + a + ", () => x -= " + a + "));\nboth.Do();\nConsole.WriteLine(x);\nboth.Undo();\nConsole.WriteLine(x);\n\ninterface IStep { void Do(); void Undo(); }\nclass Step(Action run, Action back) : IStep { public void Do() => run(); public void Undo() => back(); }\n";
        return { prompt: "Write `" + name + "`, an `IStep` made of any number of steps (`params IStep[]`). `Do` does them in order, and `Undo` takes them all back so that the number is what it was.",
          label: name + ": × " + m + ", + " + a, params: [name], starter: top,
          cases: [{ stdin: String(x), out: (x * m + a) + "\n" + x }, { stdin: String(x + 7), out: ((x + 7) * m + a) + "\n" + (x + 7) }],
          hint: "The last step must be undone first.",
          answer: top + "\nclass " + name + "(params IStep[] steps) : IStep\n{\n    public void Do() { foreach (var s in steps) s.Do(); }\n    public void Undo() { for (int i = steps.Length - 1; i >= 0; i--) steps[i].Undo(); }\n}" };
      } }
  } });
})();

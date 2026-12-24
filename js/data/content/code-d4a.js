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
static Func<string, bool> Limit(int most) => s => s.Length <= most;`, why: "abcd is longer than 3, ab is not, and the last rule accepts any text with a letter in it.", concepts: ["strategy-lambda"] },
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
      statement: ["The first line names how to sort, in order of importance: `name` (ordinal), `mark` (lowest first) or `length` (of the name, shortest first). A `-` in front turns a key round. So `-mark name` puts the highest mark first, and people with the same mark in name order.", "Read that line, then lines of a name and a mark until the input ends. Build **one** `IComparer<Row>` from the keys, call `Sort` once with it, and print the names on one line. When every key says two rows are equal, go by name, ordinal. A key that is not known prints only `cannot sort by <key>`."],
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
        return { prompt: "What does this print?", label: byLen ? "by length, then by letter" : "one comparison turned round", params: [],
          src: "var words = new List<string> { \"" + w.join("\", \"") + "\" };\nwords.Sort(Comparer<string>.Create((a, b) =>\n{\n" + (byLen
            ? "    int first = " + l + ".Length.CompareTo(" + m + ".Length);\n    return first != 0 ? first : string.CompareOrdinal(a, b);\n"
            : "    return string.CompareOrdinal(" + l + ", " + m + ");\n") + "}));\nConsole.WriteLine(string.Join(\" \", words));",
          hint: "A comparison written with b before a runs the order backwards. A tie goes to the next line." };
      } }
  } });
})();

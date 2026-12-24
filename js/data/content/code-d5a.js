/* Kurenai OS — data/content/code-d5a.js
   Code · deepening module D5, Testing in depth · Part A · Tests that find bugs, D5.1–D5.4
   (docs/code-plan.md §3.2), in the app on the FULL runtime (where: "sandbox",
   invariant 105).

   Which test for which risk (D5.1), property-based testing (D5.2), coverage
   and what it misses (D5.3) and mutation testing (D5.4). Goes on from unit
   10. The tools are built small, in plain C#: a check runner, a seeded
   generator with a shrinker, a line counter, mutants made by hand. The
   terminal blocks come from a real xUnit project with coverlet. Every
   program agrees with .NET (tools/cs_diff.mjs).                    */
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
  function cs(cap, src) { return { code: { lang: "csharp", src: src, cap: cap } }; }
  function txt(cap, src) { return { code: { lang: "text", src: src, cap: cap } }; }
  function page(t) { return { page: t }; }
  function lesson(ref, o) { K.lesson(ref, o); }
  function pick(r, list) { return list[r(list.length)]; }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(s); }, msg: msg }; }
  function noUse(re, msg, id) { return { id: id || "avoid", test: function (s) { return !re.test(s); }, msg: msg }; }

  /* a test runner of one method: what Assert.Equal does, on a line */
  var CHECK = C`

static void Check<T>(string name, T expected, T actual) =>
    Console.WriteLine(object.Equals(expected, actual)
        ? $"ok    {name}"
        : $"FAIL  {name}: expected {expected}, got {actual}");`;

  /* ================================================================
     D5.1 Which test for which risk
     ================================================================ */
  var DESK = C`

record Booking(string Name, int Tickets);

static class Price
{
    public static int Of(int tickets) => tickets >= 5 ? tickets * 700 : tickets * 800;
}

static class Ledger
{
    public static string Save(Booking b) => $"{b.Tickets}|{b.Name}";

    public static Booking Load(string line)
    {
        string[] parts = line.Split('|', 2);
        return new Booking(parts[1], int.Parse(parts[0]));
    }
}

static class Desk
{
    public static void Run(TextReader input, TextWriter output)
    {
        while (input.ReadLine() is string line)
        {
            string[] words = line.Split(' ');
            var kept = Ledger.Load(Ledger.Save(new Booking(words[0], int.Parse(words[1]))));
            output.WriteLine($"{kept.Name}: {Price.Of(kept.Tickets)}p");
        }
    }
}`;
  /* the program as a line of boxes, and how much of it each test runs */
  var SIZES = { fig: { w: 560, h: 190, items: [
    { node: "R", at: [50, 32], t: "read", shape: "box", w: 78, h: 36, c: "muted" },
    { node: "S", at: [165, 32], t: "save", shape: "box", w: 78, h: 36, c: "muted" },
    { node: "L", at: [280, 32], t: "load", shape: "box", w: 78, h: 36, c: "muted" },
    { node: "P", at: [395, 32], t: "price", shape: "box", w: 78, h: 36, c: "muted" },
    { node: "W", at: [510, 32], t: "reply", shape: "box", w: 78, h: 36, c: "muted" },
    { edge: ["R", "S"], dir: true }, { edge: ["S", "L"], dir: true }, { edge: ["L", "P"], dir: true }, { edge: ["P", "W"], dir: true },
    { line: [[358, 72], [432, 72]], c: "accent3", w: 4 }, { text: [395, 90], t: "unit: one piece", c: "accent3" },
    { line: [[128, 116], [317, 116]], c: "accent2", w: 4 }, { text: [222, 134], t: "integration: a join", c: "accent2" },
    { line: [[12, 160], [548, 160]], c: "good", w: 4 }, { text: [280, 178], t: "end-to-end: from the front door to the answer", c: "good" }
  ], cap: "One program, three sizes of test. Each bar shows what really runs." } };
  K.add({ concepts: {
    "test-levels": { name: "Three sizes of test", lesson: "D5.1", about: "unit, integration and end-to-end: how much of the program really runs" },
    "risk-first": { name: "Start from the risk", lesson: "D5.1", about: "name what could go wrong, then pick the smallest test that would notice" },
    "seam-tests": { name: "Testing a join", lesson: "D5.1", about: "two pieces that must agree on a format, a unit or an order" },
    "front-door": { name: "A front door you can test", lesson: "D5.1", about: "the whole program as a method: a reader in, a writer out" }
  } });
  lesson("D5.1", {
    aqa: "4.13.1.4",
    notes: [
      page("The problem it solves"),
      { ul: [
        "10.1 named three kinds of test: unit, integration and end-to-end. It said most should be unit tests.",
        "It did not say how to **choose**. Here is a program where every unit test is green, and the answer is a hundred times too big."
      ] },
      run("joined", "both pieces pass their own tests", C`// the till, tested alone
Check("the till writes a line", "popcorn,300", Till.Line("popcorn", 300));

// the report, tested alone
Check("the report adds up", 700, Report.TotalPence(new[] { "popcorn,3", "drink,4" }));

// the two together
string[] day = { Till.Line("popcorn", 300), Till.Line("drink", 400) };
Check("a day's total", 700, Report.TotalPence(day));` + CHECK + C`

static class Till
{
    public static string Line(string item, int pence) => $"{item},{pence}";
}

static class Report
{
    // expects each price in POUNDS
    public static int TotalPence(string[] lines) =>
        lines.Sum(line => int.Parse(line.Split(',')[1]) * 100);
}`),
      { ul: [
        "The till writes pence. The report expects pounds. Each does exactly what its own tests ask.",
        "The bug is not in either piece. It is in the **join** between them, and no unit test looks there.",
        "More unit tests would not have found it. A different **size** of test does, at the first try."
      ] },
      page("Core idea"),
      { callout: { t: "def", h: "Three sizes of test", body: ["**Unit**: one method or class, with stand-ins (10.5) for anything slow or outside.", "**Integration**: two or more real parts joined: your code and your code, or your code and a real file, database or library.", "**End-to-end**: the whole program, from its front door to its answer."] } },
      SIZES,
      run("three", "the same program, tested at three sizes", C`// unit: one rule
Check("5 tickets get the group price", 3500, Price.Of(5));

// integration: save and load, joined
var ada = new Booking("Ada", 3);
Check("a booking comes back", ada, Ledger.Load(Ledger.Save(ada)));

// end-to-end: requests in, replies out
var screen = new StringWriter();
Desk.Run(new StringReader("Ada 3\nTom 5"), screen);
Check("two customers", "Ada: 2400p|Tom: 3500p|", screen.ToString().ReplaceLineEndings("|"));` + CHECK + DESK),
      { ul: [
        "`Check` is a test runner in one method. In a real project each of these is a `[Fact]` with `Assert.Equal` (10.2).",
        "`StringReader` gives out a string's lines as if someone typed them. `StringWriter` keeps what is written, so the test can read it.",
        "To choose, ask two things, in this order: **what could go wrong here?** and **what is the smallest test that would notice?**"
      ] },
      page("Rules"),
      { table: { head: ["What could go wrong", "Smallest test that notices"], rows: [
        ["a sum, a boundary, a rule", "unit"],
        ["bad input to one method", "unit"],
        ["two of your pieces disagree about a format, a unit or an order", "integration: the two together"],
        ["the outside is not as you think: SQL, file names, JSON fields", "integration, with the **real** thing"],
        ["the pieces are right, but joined up wrongly or not at all", "end-to-end: one per journey"],
        ["it works, and people cannot use it", "a person"]
      ] } },
      { ul: [
        "**Start small.** Go up a size only when the smaller test cannot see the fault.",
        "**A stand-in cannot test the thing it stands in for.** A fake database says nothing about your SQL.",
        "**One fault, one smallest test.** When a big test finds a bug, write the small test that fails for the same reason, then fix it. The small one stays.",
        "Many unit tests, fewer integration tests, very few end-to-end: drawn as layers, that is the **test pyramid**. It comes from what each size costs; it is not a law. A program with few rules and many joins wants more integration tests.",
        "The names are not a standard. Teams draw the lines in different places. What matters is knowing **what was real** when a test passed."
      ] },
      page("Variations"),
      { h: "Test a join: there and back" },
      run("roundtrip", "write it, read it, compare", C`var samples = new[]
{
    new Booking("Ada", 3),
    new Booking("Ada, and Tom", 12),
    new Booking("", 1),
    new Booking("A|B", 2)
};
foreach (var b in samples)
    Check($"[{b.Name}] x{b.Tickets}", b, Ledger.Load(Ledger.Save(b)));` + CHECK + DESK.replace(/\n\nstatic class Desk[\s\S]*$/, "")),
      { ul: [
        "One test covers both pieces, and it does not care what the line looks like.",
        "Choose samples that strain the format: an empty name, the separator inside a name, a number with two digits.",
        "It compares with `==`'s idea of equal, which a **record** gives you (8.7)."
      ] },
      { h: "Read the failure: how far is it from the fault?" },
      run("distance", "the group price is planted at six tickets, not five", C`static int Wrong(int tickets) => tickets >= 6 ? tickets * 700 : tickets * 800;

Check("price of 5 tickets", 3500, Wrong(5));
Check("a morning's replies", "Ada 2400p, Tom 3500p, Mia 1600p", Morning(Wrong));

static string Morning(Func<int, int> price)
{
    var people = new[] { ("Ada", 3), ("Tom", 5), ("Mia", 2) };
    return string.Join(", ", people.Select(p => $"{p.Item1} {price(p.Item2)}p"));
}` + CHECK),
      { ul: [
        "Both tests notice. Only the first says **where**: one method, one number.",
        "The second leaves you to search everything between the front door and the answer. That is the price of size."
      ] },
      { h: "Count the cases" },
      run("count", "all mixtures through the front door, or each rule alone", C`int[] ages = { 4, 5, 15, 16, 65 };
int[] groups = { 1, 4, 5, 20 };
string[] days = { "Mon", "Tue", "Sat" };

int journeys = 0;
foreach (int age in ages)
    foreach (int group in groups)
        foreach (string day in days)
            journeys++;

int alone = ages.Length + groups.Length + days.Length;
Console.WriteLine($"end-to-end, every mixture: {journeys}");
Console.WriteLine($"unit, each rule alone:     {alone}");
Console.WriteLine($"with one more rule of 4:   {journeys * 4} against {alone + 4}");`),
      { ul: [
        "Mixtures **multiply**. Separate rules **add**.",
        "So check every boundary in unit tests, and send only a few whole journeys through the front door to prove the rules are connected."
      ] },
      { h: "In a real project: label the sizes" },
      cs("[Trait] puts a label on a test class, or on one test", C`[Trait("Size", "Integration")]
public class BookingFileTests
{
    [Fact]
    public void A_name_comes_back_from_a_real_file()
    {
        string path = Path.GetTempFileName();
        var file = new BookingFile(path);
        file.Add("Ada, and Tom", 3);
        Assert.Equal(["Ada, and Tom"], file.Names());
        File.Delete(path);
    }
}`),
      txt("run the fast ones as you type, and all of them before you push", `$ dotnet test --filter "Size!=Integration"
Passed!  - Failed:     0, Passed:     2, Skipped:     0, Total:     2, Duration: 7 ms - Cinema.Tests.dll (net10.0)

$ dotnet test
Passed!  - Failed:     0, Passed:     3, Skipped:     0, Total:     3, Duration: 7 ms - Cinema.Tests.dll (net10.0)`),
      page("Under the hood"),
      { ul: [ "A test runner sees no difference between the sizes: each test is a method that throws or does not. The difference is how much code runs inside. Here every method writes its name down as it starts." ] },
      run("inside", "the same check, at three sizes: what ran?", C`Show("unit", () => App.Price(5));
Show("integration", () => App.Load(App.Save("Ada", 5)));
Show("end-to-end", () => App.Reply("Ada 5"));

static void Show(string size, Action test)
{
    App.Ran.Clear();
    test();
    Console.WriteLine($"{size}: {App.Ran.Count} ({string.Join(" ", App.Ran)})");
}

static class App
{
    public static readonly List<string> Ran = new();

    public static int Price(int n) { Ran.Add("Price"); return n >= 5 ? n * 700 : n * 800; }
    public static string Save(string name, int n) { Ran.Add("Save"); return $"{n}|{name}"; }
    public static (int N, string Name) Load(string line)
    {
        Ran.Add("Load");
        string[] p = line.Split('|', 2);
        return (ToNumber(p[0]), p[1]);
    }
    static int ToNumber(string s) { Ran.Add("ToNumber"); return int.Parse(s); }
    public static string Reply(string request)
    {
        Ran.Add("Reply");
        string[] w = request.Split(' ');
        var kept = Load(Save(w[0], ToNumber(w[1])));
        return $"{kept.Name}: {Price(kept.N)}p";
    }
}`),
      { ul: [
        "Every name in the list is a place the fault could be when that test goes red.",
        "In a real program the long list also holds a database, a disk and a network. Those make big tests slower, and give them ways to fail that are not your bug."
      ] },
      page("Pitfalls"),
      { h: "Reaching inside to test a private method — CS0122" },
      run("pit-private", "the test wants a method the class keeps to itself", C`var desk = new Desk();
Console.WriteLine(desk.Round(1234));

class Desk
{
    public string Reply(int pence) => $"{Round(pence)}p";
    private int Round(int pence) => pence / 10 * 10;
}`),
      "*'Desk.Round(int)' is inaccessible due to its protection level.* Test it through `Reply`, which is what callers use. If the rule is big enough to need its own tests, it is big enough for its own class (10.8).",
      { h: "A stand-in that is kinder than the real thing" },
      run("pit-kind", "the fake passes; the real store shows the bug", C`Test("fake store", new FakeStore());
Test("real store", new TextStore());

static void Test(string name, IStore store)
{
    store.Save(new Booking { Name = "Ada", Tickets = 3 });
    AddOne(store, "Ada");
    int now = store.Find("Ada").Tickets;
    Console.WriteLine(now == 4 ? $"ok    {name}" : $"FAIL  {name}: expected 4, got {now}");
}

static void AddOne(IStore store, string name)
{
    var booking = store.Find(name);
    booking.Tickets++;
    // the bug: nobody calls store.Save(booking)
}

class Booking { public string Name = ""; public int Tickets; }

interface IStore { void Save(Booking b); Booking Find(string name); }

class FakeStore : IStore
{
    private readonly Dictionary<string, Booking> all = new();
    public void Save(Booking b) => all[b.Name] = b;
    public Booking Find(string name) => all[name];          // the very same object
}

class TextStore : IStore
{
    private readonly Dictionary<string, string> lines = new();   // text, as a file would hold
    public void Save(Booking b) => lines[b.Name] = b.Tickets.ToString();
    public Booking Find(string name) => new() { Name = name, Tickets = int.Parse(lines[name]) };
}`),
      "The fake hands back the **same object**, so a change needs no `Save`. A real store builds a new one each time. Run one set of checks against both (D4.8 calls it a contract test).",
      { h: "Tests that share something" },
      run("pit-shared", "the same two tests, in two orders", C`Run("first, then second", First, Second);
Bookings.All.Clear();
Run("second, then first", Second, First);

static void Run(string title, params Func<bool>[] tests) =>
    Console.WriteLine($"{title}: {string.Join(" ", tests.Select(t => t() ? "ok" : "FAIL"))}");

static bool First() { Bookings.All.Add("Ada"); return Bookings.All.Count == 1; }
static bool Second() { Bookings.All.Add("Tom"); return Bookings.All.Contains("Ada"); }

static class Bookings { public static readonly List<string> All = new(); }`),
      "`Second` passes only after `First`; the other way round, both fail. xUnit does not promise an order. Each test makes what it needs, and shares nothing that changes: no static lists, no file left over from the last test.",
      { h: "One test that throws hides the rest — FormatException" },
      run("pit-throws", "the third check never runs", C`Check("Ada", 2400, Reply("Ada 3"));
Check("Tom", 3500, Reply("Tom five"));
Check("Mia", 1600, Reply("Mia 2"));

static int Reply(string request) => int.Parse(request.Split(' ')[1]) * 800;` + CHECK),
      "A real test runner catches what each test throws, marks it red and goes on. If you write your own little runner, give each test its own `try`.",
      { h: "Checking the whole screen in every test" },
      "If ten end-to-end tests compare every character, one new heading breaks ten tests. Let one test hold the full layout. The others look for the one line they are about.",
      page("Choosing"),
      { table: { head: ["", "Unit", "Integration", "End-to-end"], rows: [
        ["What is real", "one piece", "a join, or one outside thing", "everything you can manage"],
        ["Good at", "rules, boundaries, bad input", "formats, SQL, settings", "is it all connected?"],
        ["When it is red", "you know the method", "you know the join", "you know the journey"],
        ["Cost", "tiny", "some setting up", "slow; can fail for outside reasons"],
        ["How many", "one per rule and edge", "one or a few per join", "one per thing people come to do"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 10.1 kinds of test; 10.5 stand-ins; 8.7 records, which compare by value; D4.8 one contract for a fake and a real store.",
        "**Next:** D5.2 lets the computer choose the samples; D5.6 runs a whole web API inside a test; D5.7 tests against a real database. T1.28 and T2.11 do it for an API and a window.",
        "**AQA:** 4.13.1.4 testing with normal, boundary and erroneous data: that is choosing the **input**. This lesson is about choosing how much of the program to run."
      ] },
      page("Good practice"),
      { ul: [
        "Before writing a test, say the risk in one sentence. If you cannot, you do not need the test yet.",
        "Give the program a front door: `Run(TextReader input, TextWriter output)`. `Program.cs` is then one line: `Desk.Run(Console.In, Console.Out);`.",
        "Every bug that reached a user: find the smallest test that would have stopped it, and add that one."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Does the reader undo the writer?*, *A front door you can test* and *The smallest test that notices*." ] },
      page("Quick reference"),
      run("qr", "the three sizes, as small as they go", C`Console.WriteLine(Double(4) == 8);                       // unit: a rule
Console.WriteLine(Read(Write(12)) == 12);                // integration: a join
var screen = new StringWriter();
Run(new StringReader("3\n5"), screen);                   // end-to-end: the front door
Console.WriteLine(screen.ToString().ReplaceLineEndings(" ") == "6 10 ");

static int Double(int n) => n * 2;
static string Write(int n) => $"n={n}";
static int Read(string s) => int.Parse(s[2..]);
static void Run(TextReader input, TextWriter output)
{
    while (input.ReadLine() is string line)
        output.WriteLine(Double(Read(Write(int.Parse(line)))));
}`),
      { ul: [
        "First the risk, then the smallest test that would notice it.",
        "Rules: unit. Joins and outside things: integration. Is it connected: end-to-end.",
        "A stand-in tells you nothing about what it replaces.",
        "Mixtures multiply; separate rules add."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0122", "the test reaches for a private member", "Pitfalls"],
        ["green units, wrong answer", "nobody tests the join", "The problem it solves"],
        ["passes alone, fails with others", "tests share something that changes", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`Func<int, int> price = n => n > 5 ? n * 7 : n * 8;      // should be n >= 5

Console.WriteLine(price(4) == 32 ? "ok" : "FAIL");
Console.WriteLine(price(5) == 35 ? "ok" : "FAIL");
Console.WriteLine(price(6) == 42 ? "ok" : "FAIL");`, why: "The fault is at the boundary only. The tests either side of it pass, so a unit test must use the boundary value itself.", concepts: ["test-levels"] },
        { id: "p2", src: C`var screen = new StringWriter();
Greet(new StringReader("Ada\nTom"), screen);
Console.WriteLine(screen.ToString().ReplaceLineEndings("/"));

static void Greet(TextReader input, TextWriter output)
{
    while (input.ReadLine() is string name)
        output.WriteLine(name.Length);
}`, why: "The reader hands out one line at a time and null at the end. The writer keeps both lines, each with its line ending, which becomes a /.", concepts: ["front-door"] },
        { id: "p3", src: C`string Write(string name, int n) => $"{name}-{n}";
string ReadName(string line) => line.Split('-')[0];

foreach (string name in new[] { "Ada", "Anne-Marie", "" })
    Console.WriteLine(ReadName(Write(name, 2)) == name ? "ok" : "FAIL");`, why: "Only the name with the separator inside it breaks the join: Split cuts it early. The empty name comes back empty.", concepts: ["seam-tests"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so the whole program can be run on two typed lines.", src: C`var screen = new StringWriter();
Run(new @@("4\n10"), screen);
Console.Write(screen);

static void Run(TextReader input, TextWriter output)
{
    while (input.ReadLine() is string line) output.WriteLine(int.Parse(line) / 2);
}`, out: "2\n5", answer: "StringReader", concepts: ["front-door"] },
        { id: "f2", q: "Fill the gap to finish the round-trip test of the join.", src: C`var b = new Booking("A;B", 7);
Console.WriteLine(Load(@@(b)) == b);

static string Save(Booking b) => $"{b.Seat};{b.Name}";
static Booking Load(string s) => new(s.Split(';', 2)[1], int.Parse(s.Split(';', 2)[0]));

record Booking(string Name, int Seat);`, out: "True", answer: "Save", concepts: ["seam-tests"] }
      ],
      bug: [
        { id: "b1", q: "The round trip should print True for both bookings.", src: C`foreach (var b in new[] { new Booking("Ada", 3), new Booking("Tom,Ada", 2) })
    Console.WriteLine(Load(Save(b)) == b);

static string Save(Booking b) => $"{b.Tickets},{b.Name}";
static Booking Load(string s)
{
    string[] p = s.Split(',');
    return new Booking(p[1], int.Parse(p[0]));
}

record Booking(string Name, int Tickets);`, out: "True\nTrue", fixedText: "prints True twice", why: "A name may hold a comma, and Split cuts at every one. Split(',', 2) cuts only at the first, because the number comes first.", concepts: ["seam-tests"] },
        { id: "b2", q: "Both tests must pass, in this order: ok ok.", src: C`Console.WriteLine($"{(TestAdd() ? "ok" : "FAIL")} {(TestEmpty() ? "ok" : "FAIL")}");

static bool TestAdd()
{
    var plan = SeatPlan.Shared;
    plan.Taken.Add("B7");
    return plan.Taken.Count == 1;
}

static bool TestEmpty()
{
    var plan = SeatPlan.Shared;
    return plan.Taken.Count == 0;
}

class SeatPlan
{
    public static SeatPlan Shared { get; } = new();
    public List<string> Taken { get; } = new();
}`, out: "ok ok", fixedText: "prints ok ok", why: "The tests share one seat plan, so the first leaves a seat behind. Give each test its own: new SeatPlan().", concepts: ["test-levels"] }
      ]
    },
    flashcards: [
      ["What does an integration test join that a unit test does not?", "Two or more real parts: your own pieces, or your code and a real file, database or library."],
      ["Which two questions choose a test?", "What could go wrong here? What is the smallest test that would notice?"],
      ["All unit tests are green and the answer is wrong. Where do you look first?", "At the joins: a format, a unit or an order that two pieces disagree about."],
      ["What can a test with a fake database never tell you?", "Whether your SQL, your tables or your connection work: the fake replaced them."],
      ["Why check boundaries in unit tests, not end-to-end?", "Mixtures of cases multiply through the whole program; cases of separate rules only add."],
      ["What is a round-trip test?", "Write a value, read it back, and check you have the value you started with."],
      ["How do you run a console program inside a test?", "Give it Run(TextReader, TextWriter), and pass a StringReader and a StringWriter."],
      ["An end-to-end test finds a bug. What do you write before the fix?", "The smallest test that fails for the same reason. It stays to guard the fix."],
      ["What is the test pyramid?", "Many unit tests, fewer integration tests, very few end-to-end, because bigger tests cost more and point less exactly."],
      ["A test passes alone and fails with the others. What is the likely cause?", "It shares something that changes with another test, such as a static list or a file."]
    ],
    quiz: [
      { q: "The risk: *our SQL sorts the bookings the wrong way.* What is the smallest test that would notice?", opts: ["a unit test with a fake store", "a unit test of the price rule", "a test with the real database", "an end-to-end test of all pages"], ans: 2, why: "The SQL only runs in a real database. A fake store would never see the query, and the whole program is more than you need." },
      { q: "There are 6 age bands, 5 group sizes and 4 days, each a separate rule. How many unit tests cover every case of each rule alone?", opts: ["15", "120", "3", "30"], ans: 0, why: "Rules tested alone add: 6 + 5 + 4 = 15. Every mixture through the front door would be 6 × 5 × 4 = 120." },
      { q: "A fake store passes a test that the real store fails, and the code forgot to call `Save`. Why did the fake pass?", opts: ["fakes always pass, as they hold no data", "it returned the same object that was changed", "it called Save on its own when asked to find", "the test compared two references to null"], ans: 1, why: "The change was made to the very object the fake keeps. A real store builds a new object each time it is asked." },
      { q: "An end-to-end test goes red because of a wrong price. What should you do first?", opts: ["add more end-to-end tests of prices", "fix the price and go on: it is covered", "delete it, as it points at no method", "write a unit test of the price that fails too"], ans: 3, why: "The small test says exactly where the fault is, runs fast, and guards that rule from now on." },
      { q: "Which of these does a pile of green unit tests **not** show?", opts: ["that each boundary gives the right answer", "that the pieces are connected correctly", "that bad input to a method is refused", "that a rule still works after a change"], ans: 1, why: "Each unit test runs one piece alone. Whether they are joined up properly needs a test that runs them together." }
    ]
  });
  K.add({ tasks: {
    "D5.1-join": { lesson: "D5.1", title: "Does the reader undo the writer?", tier: "core", minutes: 20, concepts: ["seam-tests"],
      statement: ["A shop keeps each sale as one line of text. The starter holds one right writer-and-reader pair, called `right`, and several faulty ones. The program reads some pair names and prints what **your test** says about each.", "Write `Agree(write, read)`: it answers true when every sale you try comes back the same. The promise is: **any** price in pence (a refund is negative), any count from 1, and any text as the item's name, even an empty one. If `read` throws, the starter counts that as *disagree* for you.", "Your test must pass the right pair and catch every faulty one. Change only `Agree`."],
      starter: C`foreach (string name in (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries))
{
    var (write, read) = Pairs.All[name];
    bool agree;
    try { agree = Agree(write, read); }
    catch (Exception) { agree = false; }
    Console.WriteLine($"{name}: {(agree ? "agree" : "disagree")}");
}

static bool Agree(Func<Sale, string> write, Func<string, Sale> read)
{
    var sale = new Sale(100, 1, "tea");
    return read(write(sale)) == sale;
}

record Sale(int Pence, int Count, string Item);

static class Pairs
{
    static string Write(Sale s) => $"{s.Pence}|{s.Count}|{s.Item}";
    static Sale Read(string line)
    {
        string[] p = line.Split('|', 3);
        return new Sale(int.Parse(p[0]), int.Parse(p[1]), p[2]);
    }

    public static readonly Dictionary<string, (Func<Sale, string> Write, Func<string, Sale> Read)> All = new()
    {
        ["right"] = (Write, Read),
        ["swap"] = (Write, line => { var s = Read(line); return new Sale(s.Count, s.Pence, s.Item); }),
        ["pounds"] = (s => Write(s with { Pence = s.Pence / 100 * 100 }), Read),
        ["refund"] = (s => Write(s with { Pence = Math.Abs(s.Pence) }), Read),
        ["bar"] = (Write, line => { string[] p = line.Split('|'); return new Sale(int.Parse(p[0]), int.Parse(p[1]), p[2]); }),
        ["comma"] = (s => $"{s.Item},{s.Pence},{s.Count}", line => { string[] p = line.Split(','); return new Sale(int.Parse(p[1]), int.Parse(p[2]), p[0]); }),
        ["lower"] = (Write, line => { var s = Read(line); return s with { Item = s.Item.ToLowerInvariant() }; }),
        ["blank"] = (Write, line => { string[] p = line.Split('|', 3, StringSplitOptions.RemoveEmptyEntries); return new Sale(int.Parse(p[0]), int.Parse(p[1]), p[2]); })
    };
}`,
      examples: [{ stdin: "right swap", out: "right: agree\nswap: disagree" }],
      hidden: [{ stdin: "pounds refund right", out: "pounds: disagree\nrefund: disagree\nright: agree" }, { stdin: "comma bar", out: "comma: disagree\nbar: disagree" }, { stdin: "lower blank swap right", out: "lower: disagree\nblank: disagree\nswap: disagree\nright: agree" }],
      rules: [uses(/read\s*\(\s*write\s*\(|write\s*\([\s\S]*read\s*\(/, "Send each sale there and back: read(write(sale)).", "trip"), uses(/new\s+Sale\s*\([\s\S]*new\s*(Sale)?\s*\([\s\S]*static class Pairs/, "Try several different sales.", "several")],
      hints: ["Put several sales in an array, and answer true only if every one comes back equal: sales.All(s => read(write(s)) == s).", "For each part of a sale, ask which value would strain it. A price that is not whole pounds? A price below zero? A count that differs from the price?", "Names to try: one with a capital letter, one with a comma, one with a | in it, and the empty name."],
      answer: C`foreach (string name in (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries))
{
    var (write, read) = Pairs.All[name];
    bool agree;
    try { agree = Agree(write, read); }
    catch (Exception) { agree = false; }
    Console.WriteLine($"{name}: {(agree ? "agree" : "disagree")}");
}

static bool Agree(Func<Sale, string> write, Func<string, Sale> read)
{
    var sales = new[]
    {
        new Sale(350, 2, "Tea"),
        new Sale(-125, 1, "refund, damaged"),
        new Sale(99, 12, "a|b"),
        new Sale(0, 1, "")
    };
    return sales.All(s => read(write(s)) == s);
}

record Sale(int Pence, int Count, string Item);

static class Pairs
{
    static string Write(Sale s) => $"{s.Pence}|{s.Count}|{s.Item}";
    static Sale Read(string line)
    {
        string[] p = line.Split('|', 3);
        return new Sale(int.Parse(p[0]), int.Parse(p[1]), p[2]);
    }

    public static readonly Dictionary<string, (Func<Sale, string> Write, Func<string, Sale> Read)> All = new()
    {
        ["right"] = (Write, Read),
        ["swap"] = (Write, line => { var s = Read(line); return new Sale(s.Count, s.Pence, s.Item); }),
        ["pounds"] = (s => Write(s with { Pence = s.Pence / 100 * 100 }), Read),
        ["refund"] = (s => Write(s with { Pence = Math.Abs(s.Pence) }), Read),
        ["bar"] = (Write, line => { string[] p = line.Split('|'); return new Sale(int.Parse(p[0]), int.Parse(p[1]), p[2]); }),
        ["comma"] = (s => $"{s.Item},{s.Pence},{s.Count}", line => { string[] p = line.Split(','); return new Sale(int.Parse(p[1]), int.Parse(p[2]), p[0]); }),
        ["lower"] = (Write, line => { var s = Read(line); return s with { Item = s.Item.ToLowerInvariant() }; }),
        ["blank"] = (Write, line => { string[] p = line.Split('|', 3, StringSplitOptions.RemoveEmptyEntries); return new Sale(int.Parse(p[0]), int.Parse(p[1]), p[2]); })
    };
}` },
    "D5.1-door": { lesson: "D5.1", title: "A front door you can test", tier: "core", minutes: 15, concepts: ["front-door"],
      statement: ["This little shop talks to the keyboard and the screen directly, so no test can drive it. Change `Shop.Run` to use the reader and the writer it is given. Its rules stay as they are.", "The code above `Shop` is the test: it types the whole input into your shop through a `StringReader`, and prints each line the shop wrote with `> ` in front. Any line without `> ` went round the side."],
      starter: C`var screen = new StringWriter();
Shop.Run(new StringReader(Console.In.ReadToEnd()), screen);
string[] lines = screen.ToString().ReplaceLineEndings("\n").Split('\n', StringSplitOptions.RemoveEmptyEntries);
Console.WriteLine($"lines: {lines.Length}");
foreach (string line in lines) Console.WriteLine($"> {line}");

static class Shop
{
    // each line is a price in pence; "done" or the end of the input finishes
    public static void Run(TextReader input, TextWriter output)
    {
        int total = 0;
        while (true)
        {
            string? line = Console.ReadLine();
            if (line is null or "done") break;
            if (!int.TryParse(line, out int pence)) { Console.WriteLine($"not a price: {line}"); continue; }
            total += pence;
            Console.WriteLine($"so far {total}p");
        }
        Console.WriteLine($"to pay {total}p");
    }
}`,
      examples: [{ stdin: "120\ntea\n80\ndone\n999", out: "lines: 4\n> so far 120p\n> not a price: tea\n> so far 200p\n> to pay 200p" }],
      hidden: [{ stdin: "", out: "lines: 1\n> to pay 0p" }, { stdin: "5\n5", out: "lines: 3\n> so far 5p\n> so far 10p\n> to pay 10p" }, { stdin: "done\n7", out: "lines: 1\n> to pay 0p" }],
      rules: [uses(/input\.ReadLine\s*\(/, "Read from input, the reader you are given.", "reader"), uses(/output\.WriteLine\s*\(/, "Write to output, the writer you are given.", "writer")],
      hints: ["A TextReader has a ReadLine that works like Console's: a line, or null at the end.", "A TextWriter has a WriteLine that works like Console's.", "One ReadLine and three WriteLines change. Nothing else does."],
      answer: C`var screen = new StringWriter();
Shop.Run(new StringReader(Console.In.ReadToEnd()), screen);
string[] lines = screen.ToString().ReplaceLineEndings("\n").Split('\n', StringSplitOptions.RemoveEmptyEntries);
Console.WriteLine($"lines: {lines.Length}");
foreach (string line in lines) Console.WriteLine($"> {line}");

static class Shop
{
    // each line is a price in pence; "done" or the end of the input finishes
    public static void Run(TextReader input, TextWriter output)
    {
        int total = 0;
        while (true)
        {
            string? line = input.ReadLine();
            if (line is null or "done") break;
            if (!int.TryParse(line, out int pence)) { output.WriteLine($"not a price: {line}"); continue; }
            total += pence;
            output.WriteLine($"so far {total}p");
        }
        output.WriteLine($"to pay {total}p");
    }
}` },
    "D5.1-levels": { lesson: "D5.1", title: "The smallest test that notices", tier: "stretch", minutes: 30, concepts: ["test-levels", "risk-first"],
      statement: ["Here is a booking program with a switch that plants one fault. The program reads fault names and prints the size of the **first** of your tests to go red: `unit`, `integration`, `end-to-end` or `nothing`.", "Write the three test methods. Each answers true when all is well. `UnitTests` checks `Price` alone. `IntegrationTests` checks that `Load` undoes `Save`. `EndToEndTests` sends a request through `Run`.", "The rules: a ticket is 800p, or 700p each for five or more. Names may hold capitals. A booking may have as many as 20 tickets. `Run(\"Ada 3\")` answers `Ada: 2400p`. An exception counts as red. Change only the three methods."],
      starter: C`foreach (string fault in (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries))
{
    var app = App.With(fault);
    string smallest =
        !Green(() => UnitTests(app)) ? "unit" :
        !Green(() => IntegrationTests(app)) ? "integration" :
        !Green(() => EndToEndTests(app)) ? "end-to-end" : "nothing";
    Console.WriteLine($"{fault}: {smallest}");
}

static bool Green(Func<bool> tests)
{
    try { return tests(); }
    catch (Exception) { return false; }
}

static bool UnitTests(App app) => true;
static bool IntegrationTests(App app) => true;
static bool EndToEndTests(App app) => true;

record Booking(string Name, int Tickets);

class App
{
    public Func<int, int> Price = n => n >= 5 ? n * 700 : n * 800;
    public Func<Booking, string> Save = b => $"{b.Tickets}|{b.Name}";
    public Func<string, Booking> Load = line => new Booking(line.Split('|', 2)[1], int.Parse(line.Split('|', 2)[0]));
    private Func<App, Booking, string> reply = (app, b) => $"{b.Name}: {app.Price(b.Tickets)}p";

    public string Run(string request)
    {
        string[] words = request.Split(' ');
        return reply(this, Load(Save(new Booking(words[0], int.Parse(words[1])))));
    }

    public static App With(string fault)
    {
        var app = new App();
        switch (fault)
        {
            case "edge": app.Price = n => n > 5 ? n * 700 : n * 800; break;
            case "flat": app.Price = n => n * 800; break;
            case "rate": app.Price = n => n >= 5 ? n * 700 : n * 750; break;
            case "swap": app.Save = b => $"{b.Name}|{b.Tickets}"; break;
            case "digit": app.Save = b => $"{b.Tickets % 10}|{b.Name}"; break;
            case "capital": app.Load = line => new Booking(line.Split('|', 2)[1].ToLowerInvariant(), int.Parse(line.Split('|', 2)[0])); break;
            case "wire": app.reply = (a, b) => $"{b.Name}: {a.Price(1)}p"; break;
            case "count": app.reply = (a, b) => $"{b.Name}: {b.Tickets}p"; break;
        }
        return app;
    }
}`,
      examples: [{ stdin: "none edge swap wire", out: "none: nothing\nedge: unit\nswap: integration\nwire: end-to-end" }],
      hidden: [{ stdin: "rate flat none", out: "rate: unit\nflat: unit\nnone: nothing" }, { stdin: "capital digit", out: "capital: integration\ndigit: integration" }, { stdin: "count wire edge", out: "count: end-to-end\nwire: end-to-end\nedge: unit" }],
      rules: [uses(/app\.Price\s*\(/, "UnitTests calls app.Price.", "unit"), uses(/app\.Load\s*\(\s*app\.Save\s*\(|app\.Save\s*\([\s\S]*app\.Load\s*\(/, "IntegrationTests sends a booking through app.Save and app.Load.", "join"), uses(/app\.Run\s*\(/, "EndToEndTests calls app.Run.", "whole")],
      hints: ["UnitTests: the two sides of the boundary. app.Price(4) == 3200 && app.Price(5) == 3500.", "IntegrationTests: there and back. A name with a capital, and a booking of more than nine tickets.", "EndToEndTests: app.Run(\"Ada 3\") == \"Ada: 2400p\". One ticket would not show a price that ignores the number."],
      answer: C`foreach (string fault in (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries))
{
    var app = App.With(fault);
    string smallest =
        !Green(() => UnitTests(app)) ? "unit" :
        !Green(() => IntegrationTests(app)) ? "integration" :
        !Green(() => EndToEndTests(app)) ? "end-to-end" : "nothing";
    Console.WriteLine($"{fault}: {smallest}");
}

static bool Green(Func<bool> tests)
{
    try { return tests(); }
    catch (Exception) { return false; }
}

static bool UnitTests(App app) => app.Price(4) == 3200 && app.Price(5) == 3500;

static bool IntegrationTests(App app) =>
    new[] { new Booking("Ada", 3), new Booking("Tom", 12) }.All(b => app.Load(app.Save(b)) == b);

static bool EndToEndTests(App app) => app.Run("Ada 3") == "Ada: 2400p";

record Booking(string Name, int Tickets);

class App
{
    public Func<int, int> Price = n => n >= 5 ? n * 700 : n * 800;
    public Func<Booking, string> Save = b => $"{b.Tickets}|{b.Name}";
    public Func<string, Booking> Load = line => new Booking(line.Split('|', 2)[1], int.Parse(line.Split('|', 2)[0]));
    private Func<App, Booking, string> reply = (app, b) => $"{b.Name}: {app.Price(b.Tickets)}p";

    public string Run(string request)
    {
        string[] words = request.Split(' ');
        return reply(this, Load(Save(new Booking(words[0], int.Parse(words[1])))));
    }

    public static App With(string fault)
    {
        var app = new App();
        switch (fault)
        {
            case "edge": app.Price = n => n > 5 ? n * 700 : n * 800; break;
            case "flat": app.Price = n => n * 800; break;
            case "rate": app.Price = n => n >= 5 ? n * 700 : n * 750; break;
            case "swap": app.Save = b => $"{b.Name}|{b.Tickets}"; break;
            case "digit": app.Save = b => $"{b.Tickets % 10}|{b.Name}"; break;
            case "capital": app.Load = line => new Booking(line.Split('|', 2)[1].ToLowerInvariant(), int.Parse(line.Split('|', 2)[0])); break;
            case "wire": app.reply = (a, b) => $"{b.Name}: {a.Price(1)}p"; break;
            case "count": app.reply = (a, b) => $"{b.Name}: {b.Tickets}p"; break;
        }
        return app;
    }
}` }
  }, cards: {
    "uD51-size": { title: "Which tests go red?", lesson: "D5.1", concepts: ["test-levels"], kind: "predict",
      vary: function (r, n) {
        var edge = 4 + r(4), low = 6 + r(3), high = low - 1 - r(2), at = n % 3, k = edge + 2 + r(3);
        var price = at === 0 ? "n > " + edge : "n >= " + edge;
        var save = at === 1 ? "$\"{n % 5}\"" : "$\"{n}\"";
        var reply = at === 2 ? "Price(1)" : "Price(Load(Save(n)))";
        return { prompt: "The group price starts at " + edge + " tickets. One fault is planted in the program. What do its three tests print?",
          label: ["a fault in the rule", "a fault in the join", "a fault in the wiring"][at], params: [],
          src: "Console.WriteLine(Price(" + edge + ") == " + edge * high + " ? \"unit ok\" : \"unit FAIL\");\nConsole.WriteLine(Load(Save(" + k + ")) == " + k + " ? \"join ok\" : \"join FAIL\");\nConsole.WriteLine(Reply(" + k + ") == " + k * high + " ? \"whole ok\" : \"whole FAIL\");\n\nstatic int Price(int n) => " + price + " ? n * " + high + " : n * " + low + ";\nstatic string Save(int n) => " + save + ";\nstatic int Load(string s) => int.Parse(s);\nstatic int Reply(int n) => " + reply + ";",
          hint: "Follow each test on its own, with its own number. A test is red only if the fault changes the answer for that number." };
      } },
    "uD51-risk": { title: "Name the smallest test", lesson: "D5.1", concepts: ["risk-first"], kind: "command",
      vary: function (r, n) {
        var u = ["^unit( tests?)?$"], i = ["^integration( tests?)?$"], e = ["^(end[- ]to[- ]end|e2e)( tests?)?$"];
        var Q = [
          ["free delivery starts at £40 exactly, and the code says more than £40", "unit", u],
          ["the SQL that lists late loans leaves out loans due today", "integration", i],
          ["every part works, but the menu never calls the new search", "end-to-end", e],
          ["one class writes dates as day/month and another reads month/day", "integration", i],
          ["a method that averages marks divides by zero for an empty list", "unit", u],
          ["the settings file calls it ApiUrl and the code asks for ApiAddress", "integration", i],
          ["a customer can fill a basket and pay, but the order never reaches the kitchen screen", "end-to-end", e],
          ["a password of eight characters is refused, and the rule is eight or more", "unit", u],
          ["the JSON the server sends says firstName and our record expects forename", "integration", i],
          ["the app starts, but someone forgot to add the login page to it", "end-to-end", e]
        ];
        var q = Q[(n + r(2) * 5) % Q.length];
        return { prompt: "The risk: " + q[0] + ". What is the smallest size of test that would notice? Type unit, integration or end-to-end.",
          label: "risk " + (Q.indexOf(q) + 1), params: [], answer: q[1], accept: q[2], ci: true,
          hint: "A rule in one method? A disagreement at one join, or with something outside? Or good parts that were never connected?" };
      } },
    "uD51-join": { title: "Write the reader for a writer", lesson: "D5.1", concepts: ["seam-tests"], kind: "write",
      vary: function (r, n) {
        var sep = pick(r, ["|", ";", "/", ":"]), T = pick(r, [["Loan", "Title", "Days"], ["Seat", "Guest", "Row"], ["Score", "Player", "Points"]]);
        var a = 2 + r(30), b = 2 + r(30);
        var head = "string name = Console.ReadLine() ?? \"\";\nint number = int.Parse(Console.ReadLine() ?? \"0\");\nvar before = new " + T[0] + "(name, number);\nvar after = Load(Save(before));\nConsole.WriteLine(after == before ? $\"same: {after." + T[1] + "}\" : \"different\");\n\nstatic string Save(" + T[0] + " x) => $\"{x." + T[2] + "}" + sep + "{x." + T[1] + "}\";\n";
        var tail = "\nrecord " + T[0] + "(string " + T[1] + ", int " + T[2] + ");";
        return { prompt: "`Save` writes a " + T[0].toLowerCase() + " as one line. Write `Load`, which undoes it. A name may hold a `" + sep + "` too.",
          label: T[0] + " with " + sep, params: [T[0], sep],
          starter: head + "static " + T[0] + " Load(string line) => new(\"\", 0);\n" + tail,
          cases: [{ stdin: "Ada\n" + a, out: "same: Ada" }, { stdin: "one" + sep + "two\n" + b, out: "same: one" + sep + "two" }, { stdin: "\n-1", out: "same:" }],
          rules: [{ id: "load", test: function (s) { return /Save\(before\)/.test(s) && /record/.test(s); }, msg: "Change only Load." }],
          hint: "The number comes first, so cut once only: line.Split('" + sep + "', 2).",
          answer: head + "static " + T[0] + " Load(string line)\n{\n    string[] p = line.Split('" + sep + "', 2);\n    return new " + T[0] + "(p[1], int.Parse(p[0]));\n}\n" + tail };
      } },
    "uD51-door": { title: "Drive a program from a string", lesson: "D5.1", concepts: ["front-door"], kind: "predict",
      vary: function (r, n) {
        var xs = [1 + r(9), 1 + r(9), 1 + r(9)], stop = n % 2 === 0, side = n % 3 === 0;
        return { prompt: "What does this print?", label: side ? "one line goes round the side" : stop ? "it stops at a word" : "it reads to the end", params: [],
          src: "var screen = new StringWriter();\nRun(new StringReader(\"" + xs[0] + "\\n" + xs[1] + (stop ? "\\nstop" : "") + "\\n" + xs[2] + "\"), screen);\nConsole.WriteLine(\"[\" + screen.ToString().ReplaceLineEndings(\";\") + \"]\");\n\nstatic void Run(TextReader input, TextWriter output)\n{\n    int total = 0;\n    while (input.ReadLine() is string line && line != \"stop\")\n    {\n        total += int.Parse(line);\n        output.WriteLine(total);\n    }\n    " + (side ? "Console" : "output") + ".WriteLine(\"end\");\n}",
          hint: "What goes to output is kept by the StringWriter until the last line. What goes to Console is on the screen at once." };
      } }
  } });
})();

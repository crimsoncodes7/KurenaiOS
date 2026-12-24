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
        "One test covers both pieces, and it does not care what the line looks like. So it cannot see a mistake that both pieces share.",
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
      rules: [uses(/read\s*\(\s*write\s*\(|write\s*\([\s\S]*read\s*\(/, "Send each sale there and back: read(write(sale)).", "trip")],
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

  /* ================================================================
     D5.2 Property-based testing
     ================================================================ */
  /* a small generator of our own: the same numbers on every machine */
  var GEN = C`

class Gen(uint seed)
{
    private uint state = seed == 0 ? 1 : seed;      // zero would stay zero

    public uint Next()
    {
        state ^= state << 13;
        state ^= state >> 17;
        state ^= state << 5;
        return state;
    }

    // both ends included
    public int Int(int from, int to) => from + (int)(Next() % (uint)(to - from + 1));

    public string Text(int maxLength, string letters)
    {
        string s = "";
        for (int n = Int(0, maxLength); n > 0; n--) s += letters[Int(0, letters.Length - 1)];
        return s;
    }

    public List<int> List(int maxLength, int from, int to)
    {
        var xs = new List<int>();
        for (int n = Int(0, maxLength); n > 0; n--) xs.Add(Int(from, to));
        return xs;
    }
}`;
  var RUNS = C`

static string Encode(string s)
{
    string code = "";
    for (int i = 0; i < s.Length; )
    {
        int start = i;
        while (i < s.Length && s[i] == s[start]) i++;
        code += $"{i - start}{s[start]}";
    }
    return code;
}

static string Decode(string code)
{
    string s = "";
    for (int i = 0; i + 1 < code.Length; i += 2)
        s += new string(code[i + 1], code[i] - '0');
    return s;
}`;
  var HUNT = { fig: { w: 560, h: 150, items: [
    { node: "G", at: [60, 40], t: "generator", shape: "box", w: 100, h: 40, c: "accent3" },
    { node: "P", at: [240, 40], t: "property holds?", shape: "box", w: 128, h: 40, c: "accent2" },
    { node: "S", at: [430, 40], t: "shrink", shape: "box", w: 90, h: 40, c: "accent2" },
    { node: "E", at: [430, 125], t: "smallest failure", shape: "round", w: 140, h: 38, c: "danger" },
    { edge: ["G", "P"], dir: true, label: "input" },
    { edge: ["P", "G"], dir: true, bend: 46, label: "yes: next", loff: 14 },
    { edge: ["P", "S"], dir: true, label: "no" },
    { edge: ["S", "E"], dir: true }
  ], cap: "Generate and check until an input breaks the rule. Then make that input smaller." } };
  K.add({ concepts: {
    "test-properties": { name: "Properties of code", lesson: "D5.2", about: "a rule that is true for every input, checked on hundreds of generated ones" },
    "property-shapes": { name: "Where properties come from", lesson: "D5.2", about: "there and back, nothing lost, twice is once, a slow twin, a known change" },
    "generators": { name: "Generators and seeds", lesson: "D5.2", about: "inputs made from a seed, so the same run can be had again" },
    "shrinking": { name: "Shrinking", lesson: "D5.2", about: "from a messy failing input to the smallest one that still fails" }
  } });
  lesson("D5.2", {
    aqa: "4.13.1.4",
    notes: [
      page("The problem it solves"),
      { ul: [
        "A test you write by hand holds an input **you thought of**. The bug is in the one you did not.",
        "Here is run-length encoding: `aaab` becomes `3a1b`. Four honest tests pass. A user's file still comes back wrong."
      ] },
      run("examples", "four examples pass, and there is a bug", C`Test("aaab");
Test("abab");
Test("a");
Test("");

static void Test(string s) => Console.WriteLine($"{(Decode(Encode(s)) == s ? "ok" : "FAIL")} [{s}]");` + RUNS),
      { ul: [
        "You could stare at the code for the bug. Or you could write down one rule that must **always** hold (*decoding undoes encoding*) and let the computer hunt for a text that breaks it.",
        "That is **property-based testing**."
      ] },
      page("Core idea"),
      { callout: { t: "def", h: "Property-based testing", body: ["A **property** is a rule that is true for every input. A **generator** makes hundreds of inputs. The test checks the rule on each one, and **shrinks** the first input that breaks it to the smallest that still does."] } },
      HUNT,
      run("found", "500 texts of a and b: the rule breaks", C`var gen = new Gen(1);
for (int test = 1; test <= 500; test++)
{
    string text = gen.Text(40, "ab");
    if (Decode(Encode(text)) == text) continue;
    Console.WriteLine($"broken at test {test}:");
    Console.WriteLine(text);
    break;
}` + RUNS + GEN),
      { ul: [
        "`Gen` makes numbers that look random from a start value, its **seed**. The three lines in `Next` shift and mix the bits of a number (12.2 explains those signs). All you need here is that the same seed gives the same numbers.",
        "The input it found is real, and hard to read. What about it matters? Take parts away for as long as it still fails."
      ] },
      run("shrunk", "drop a letter, and keep the change if the rule is still broken", C`string bad = "bbabbbbbbbbbbbbbbabbabb";
Console.WriteLine($"{bad.Length} letters");
bad = Shrink(bad, s => Decode(Encode(s)) == s);
Console.WriteLine($"{bad.Length} letters: {bad}");
Console.WriteLine($"encoded: {Encode(bad)}");

static string Shrink(string bad, Func<string, bool> holds)
{
    for (int i = 0; i < bad.Length; i++)
    {
        string next = bad.Remove(i, 1);
        if (!holds(next)) return Shrink(next, holds);
    }
    return bad;     // no text one letter shorter fails
}` + RUNS),
      { ul: [
        "**Ten** letters the same, and nothing else. The answer is now plain: ten needs two digits, and `Decode` reads one.",
        "No example held a run of ten, because nobody thought of it. The rule did not need anybody to."
      ] },
      page("Rules"),
      { ul: [
        "A property is a method that takes an input and answers **true or false**. It must be true for **every** input the generator can make. One counterexample ends it.",
        "Passing 500 tests is strong evidence, **not a proof**.",
        "Print the **seed** and the shrunk input when it fails. The same seed gives the same run.",
        "Once found, copy the small input into an ordinary example test. It guards that bug for ever, whatever the generator does later.",
        "Do not build a repeatable test on `new Random(5)`. Microsoft says its sequence for a seed may change between versions of .NET. The generator here is ours, so it cannot."
      ] },
      run("runner", "a runner for any property", C`var gen = new Gen(1);
ForAll("a negative twice is itself", () => gen.Int(-50, 50), n => -(-n) == n);
ForAll("a square is bigger than its number", () => gen.Int(-50, 50), n => n * n > n);
ForAll("joined length is the sum", () => (A: gen.Text(9, "xy"), B: gen.Text(9, "xy")), p => (p.A + p.B).Length == p.A.Length + p.B.Length);

static void ForAll<T>(string name, Func<T> make, Func<T, bool> holds, int tests = 300)
{
    for (int i = 1; i <= tests; i++)
    {
        T input = make();
        if (holds(input)) continue;
        Console.WriteLine($"BROKEN  {name}: test {i}, {input}");
        return;
    }
    Console.WriteLine($"ok      {name} ({tests} tests)");
}` + GEN),
      { ul: [ "`ForAll` is generic (9.2). `make` builds one input, and `holds` is the property. The second rule sounds right. It is false for 0 and 1." ] },
      page("Variations"),
      { h: "Where do properties come from?" },
      { table: { head: ["Shape", "The rule", "Example"], rows: [
        ["There and back", "undoing gives the start", "`Load(Save(x)) == x`"],
        ["Nothing lost", "something stays the same", "a sort keeps the same items"],
        ["Twice is once", "doing it again changes nothing", "`Tidy(Tidy(s)) == Tidy(s)`"],
        ["A slow twin", "a simple method gives the same answer", "binary search against a plain loop"],
        ["A known change", "change the input, know what happens to the output", "every price doubled doubles the total"]
      ] } },
      { h: "Nothing lost: one property is seldom enough" },
      run("lost", "it is always in order, and it loses things", C`var gen = new Gen(3);
int order = 0, items = 0;
for (int i = 0; i < 300; i++)
{
    var before = gen.List(8, 0, 9);
    var after = Sorted(before);
    if (!after.Zip(after.Skip(1)).All(p => p.First <= p.Second)) order++;
    if (after.Count != before.Count) items++;
}
Console.WriteLine($"in order: broken {order} times");
Console.WriteLine($"same number of items: broken {items} times");

// a set keeps each value once (4.4)
static List<int> Sorted(List<int> xs) => new SortedSet<int>(xs).ToList();` + GEN),
      { ul: [
        "*In order* is true of a method that returns an empty list. *Same items* is true of a method that does nothing.",
        "**Together** they say what sorting is. For each property ask: which silly method would pass this?"
      ] },
      { h: "Twice is once" },
      run("tidy", "tidying a tidy text must change nothing", C`var gen = new Gen(1);
string? worst = null;
for (int i = 0; i < 300; i++)
{
    string s = gen.Text(12, "a ");
    if (Tidy(Tidy(s)) != Tidy(s) && (worst is null || s.Length < worst.Length)) worst = s;
}
Console.WriteLine(worst is null ? "ok" : $"broken by [{worst}]: [{Tidy(worst)}], then [{Tidy(Tidy(worst))}]");

// two spaces become one
static string Tidy(string s) => s.Replace("  ", " ");` + GEN),
      { ul: [
        "Three spaces become two, not one. `Replace` goes along the text once, and does not look at its own result.",
        "This test does not shrink. It keeps the **shortest** failure of many, which is often good enough."
      ] },
      { h: "A slow twin" },
      run("twin", "a fast search against a loop nobody can get wrong", C`var gen = new Gen(1);
for (int test = 1; test <= 500; test++)
{
    int[] xs = gen.List(6, 0, 9).Order().ToArray();
    int want = gen.Int(0, 9);
    bool slow = false;
    foreach (int x in xs) if (x == want) slow = true;
    if (Fast(xs, want) == slow) continue;
    Console.WriteLine($"test {test}: look for {want} in [{string.Join(" ", xs)}]: fast says {Fast(xs, want)}");
    break;
}

static bool Fast(int[] xs, int want)
{
    int low = 0, high = xs.Length - 1;
    while (low < high)
    {
        int mid = (low + high) / 2;
        if (xs[mid] == want) return true;
        if (xs[mid] < want) low = mid + 1; else high = mid - 1;
    }
    return false;
}` + GEN),
      { ul: [
        "`Fast` looks at the middle of a sorted array and throws half of it away each time. That is binary search; 12.3 is all about it.",
        "`low < high` gives up with one item left to look at. It should be `low <= high`.",
        "The twin may be slow, wasteful and short. That is why you can trust it."
      ] },
      { h: "Can your generator make the input that matters?" },
      run("reach", "how many of 1,000 texts hold a run of ten?", C`foreach (string letters in new[] { "abcdefghijklmnopqrstuvwxyz", "abc", "ab" })
{
    var gen = new Gen(1);
    int hits = 0;
    for (int i = 0; i < 1000; i++)
        if (LongestRun(gen.Text(40, letters)) >= 10) hits++;
    Console.WriteLine($"{letters.Length,2} letters: {hits}");
}

static int LongestRun(string s)
{
    int best = 0, run = 0;
    for (int i = 0; i < s.Length; i++)
    {
        run = i > 0 && s[i] == s[i - 1] ? run + 1 : 1;
        best = Math.Max(best, run);
    }
    return best;
}` + GEN),
      { ul: [
        "With the whole alphabet the bug would have stayed hidden, and the test would have been green.",
        "**Small ranges collide.** Few letters, short lists and numbers from 0 to 9 give you repeats, ties and empties, and bugs live there.",
        "Mix in the edges on purpose: 0, 1, -1, `int.MaxValue`, the empty list. A generator that picks evenly from all ints will almost never give you one of them."
      ] },
      run("edges", "one test in four takes an edge on purpose", C`Console.WriteLine(Hunt(new Gen(1), edges: false));
Console.WriteLine(Hunt(new Gen(1), edges: true));

static string Hunt(Gen gen, bool edges)
{
    int[] special = { 0, 1, int.MaxValue - 1, int.MaxValue };
    int One() => edges && gen.Int(1, 4) == 1 ? special[gen.Int(0, 3)] : gen.Int(0, 1000);
    for (int i = 1; i <= 500; i++)
    {
        int a = One(), b = One();
        int mid = (a + b) / 2;
        if (mid < Math.Min(a, b) || mid > Math.Max(a, b)) return $"test {i}: the middle of {a} and {b} is {mid}";
    }
    return "ok (500 tests)";
}` + GEN),
      { ul: [ "`a + b` overflows and wraps round to a negative number (1.7). For numbers from 0 up, `a + (b - a) / 2` does not." ] },
      { h: "In a real project" },
      cs("the property as a [Fact]: Gen, Holds and Shrink sit in the test project", C`[Fact]
public void Decode_undoes_encode()
{
    const uint Seed = 1;
    var gen = new Gen(Seed);
    for (int i = 1; i <= 500; i++)
    {
        string text = gen.Text(40, "ab");
        Assert.True(Holds(text), $"seed {Seed}, test {i}: \"{Shrink(text)}\"");
    }
}`),
      txt("dotnet test says how to get it back, and the smallest text that fails", `  Failed RunsTests.Decode_undoes_encode [5 ms]
  Error Message:
   seed 1, test 29: "bbbbbbbbbb"`),
      { ul: [ "Libraries such as **FsCheck** and **CsCheck** bring generators for most types and a shrinker, so you write only the property. The ideas are the ones you see here." ] },
      page("Under the hood"),
      { h: "How a shrinker chooses what to try" },
      run("path", "a number: try 0, then half, then one less", C`int bad = 7345;
Func<int, bool> holds = n => n < 100;      // the property somebody claimed
int tried = 0;
Console.Write(bad);
while (true)
{
    int? next = null;
    foreach (int smaller in new[] { 0, bad / 2, bad - 1 })
    {
        tried++;
        if (smaller != bad && !holds(smaller)) { next = smaller; break; }
    }
    if (next is null) break;
    bad = next.Value;
    Console.Write($" {bad}");
}
Console.WriteLine($"\nthe smallest is {bad}, after {tried} tries");`),
      { ul: [
        "Big steps first, then small ones. It stops when **none** of the smaller inputs fails, so 100 is exactly the edge of the bug.",
        "Half steps reach 114 in six moves. Taking one away each time would need over seven thousand."
      ] },
      run("chunks", "a list: throw away big pieces before single items", C`var bad = Enumerable.Range(0, 1000).ToList();
Func<List<int>, bool> holds = xs => !(xs.Contains(700) && xs.Contains(31));

Console.WriteLine(Shrink(bad, holds, bad.Count / 2));
Console.WriteLine(Shrink(bad, holds, 1));

static string Shrink(List<int> bad, Func<List<int>, bool> holds, int size)
{
    int tried = 0;
    while (size > 0)
    {
        for (int at = 0; at < bad.Count; )
        {
            var next = bad.Take(at).Concat(bad.Skip(at + size)).ToList();
            tried++;
            if (!holds(next)) bad = next;       // still broken without that piece
            else at += size;
        }
        size /= 2;
    }
    return $"[{string.Join(" ", bad)}] after {tried} tries";
}`),
      { ul: [
        "Both end at the two items that matter. Pieces that halve each time get there with far fewer tries.",
        "A shrinker only ever keeps an input that **still fails**, so its answer is always a real counterexample. It may not be the smallest one in the world: it is where the shrinker's own steps ran out."
      ] },
      page("Pitfalls"),
      { h: "uint is not int — CS0266" },
      run("pit-uint", "a dice roll from the generator's bits", C`uint bits = 270369;
int roll = bits % 6 + 1;
Console.WriteLine(roll);`),
      "*Cannot implicitly convert type 'uint' to 'int'.* Take the remainder first, then convert: `(int)(bits % 6) + 1`. The other way round, `(int)bits % 6` can be **negative**, because a big `uint` becomes a negative `int`.",
      { h: "Picking from an empty list — DivideByZeroException" },
      run("pit-empty", "the generated list may be empty: from 0 to -1 is no numbers at all", C`var gen = new Gen(8);
for (int i = 1; i <= 100; i++)
{
    var xs = gen.List(5, 0, 9);
    int chosen = xs[gen.Int(0, xs.Count - 1)];
}
Console.WriteLine("all chosen");` + GEN),
      "`to - from + 1` is 0, and `% 0` throws. This is the generator doing its job: the empty list is an input too. Decide what your code should do with it, or generate at least one item.",
      { h: "The property repeats the code" },
      run("pit-same", "300 green tests of a wrong price", C`var gen = new Gen(1);
bool ok = true;
for (int i = 0; i < 300; i++)
{
    int n = gen.Int(1, 20);
    if (Price(n) != (n > 5 ? n * 700 : n * 800)) ok = false;     // the same formula, the same mistake
}
Console.WriteLine(ok ? "ok" : "broken");

static int Price(int n) => n > 5 ? n * 700 : n * 800;            // should be n >= 5` + GEN),
      "Both sides share the mistake, so the test can never see it. Say something **else** that must be true, or use an example: `Price(5)` is 3500. Some code has no good property.",
      { h: "A filter that throws nearly everything away" },
      run("pit-filter", "how many inputs really reached the check?", C`var gen = new Gen(1);
int ran = 0;
for (int i = 0; i < 500; i++)
{
    int[] xs = { gen.Int(0, 99), gen.Int(0, 99), gen.Int(0, 99), gen.Int(0, 99), gen.Int(0, 99) };
    if (!xs.SequenceEqual(xs.Order())) continue;     // only sorted lists, please
    ran++;
}
Console.WriteLine($"checked {ran} of 500");` + GEN),
      "Five random numbers are in order about once in 120. **Build** what you need instead: generate any list, then sort it. And print how many tests really ran.",
      { h: "A new seed every run, and nobody wrote it down" },
      "The test fails on Tuesday and passes on Wednesday. If you want new inputs each run, choose the seed from the clock and **print it** when the test fails. For the tests everyone runs, a fixed seed is calmer.",
      page("Choosing"),
      { table: { head: ["Use", "When"], rows: [
        ["examples (`[Theory]`)", "the right answer is a decision: prices, wording, a law"],
        ["a property", "there is a rule for all inputs: parsers, formats, sorting, sums, sets"],
        ["both", "usually: examples show what it does, the property finds what you forgot"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 10.2 `[Theory]` with rows you chose; 9.3 passing a rule as a `Func`; D5.1's round trip, now with samples from a machine.",
        "**Next:** 12.2 what `<<`, `>>` and `^` do; D5.3 and D5.4 ask the other question: how good are the tests you have?",
        "**AQA:** 4.13.1.4: a generator is a tireless source of normal, boundary and erroneous data."
      ] },
      page("Good practice"),
      { ul: [
        "Start with *there and back* wherever you have two methods that undo each other.",
        "Name the property as a sentence: `Decode_undoes_encode`.",
        "A found bug becomes an example test, with the shrunk input."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Write the shrinker*, *What is true of every sort?* and *Hunt with a slow twin*." ] },
      page("Quick reference"),
      run("qr", "generate, check, shrink", C`uint state = 1;
int Next(int max) { state ^= state << 13; state ^= state >> 17; state ^= state << 5; return (int)(state % (uint)(max + 1)); }

Func<int, bool> holds = n => n / 2 * 2 == n;       // "halving and doubling gives it back"
for (int i = 1; i <= 100; i++)
{
    int n = Next(1000);
    if (holds(n)) continue;
    while (n > 1 && !holds(n - 2)) n -= 2;          // shrink
    Console.WriteLine($"broken: {n}");
    break;
}`),
      { ul: [
        "Property: true for every input. Generator: from a seed. Shrink: keep any smaller input that still fails.",
        "Shapes: there and back · nothing lost · twice is once · a slow twin · a known change.",
        "Small ranges, plus the edges on purpose.",
        "Print the seed. Turn each find into an example."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0266", "a `uint` put into an `int` with no cast", "Pitfalls"],
        ["DivideByZeroException", "a range with no numbers in it", "Pitfalls"],
        ["always green", "the property repeats the code, or no input reaches it", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`int[] inputs = { 4, 0, 7, -3, 1 };
int tests = 0;
foreach (int n in inputs)
{
    tests++;
    if (Math.Abs(n) == n) continue;
    Console.WriteLine($"broken by {n} at test {tests}");
    return;
}
Console.WriteLine("ok");`, why: "The rule holds for 4, 0 and 7. The first input to break it is -3, the fourth, and the run stops there.", concepts: ["test-properties"] },
        { id: "p2", src: C`Func<string, string> tidy = s => s.Replace("aa", "a");
foreach (string s in new[] { "aa", "aba", "aaa" })
    Console.WriteLine(tidy(tidy(s)) == tidy(s) ? "same" : $"{tidy(s)} then {tidy(tidy(s))}");`, why: "Replace goes through once: the first two letters of aaa become a, and the third stays, so aaa gives aa. A second go gives a.", concepts: ["property-shapes"] },
        { id: "p3", src: C`Func<List<int>, bool> holds = xs => xs.Sum() < 10;
var bad = new List<int> { 2, 9, 1, 8 };
for (int i = 0; i < bad.Count; )
{
    var next = new List<int>(bad);
    next.RemoveAt(i);
    if (holds(next)) i++;
    else bad = next;
}
Console.WriteLine(string.Join(" ", bad));`, why: "Without 2 the sum is 18, still broken, so 2 goes. Without 9 it is 9, which holds, so 9 stays. 1 goes. Without 8 it is 9 again, so 8 stays.", concepts: ["shrinking"] }
      ],
      fill: [
        { id: "f1", q: "`from` and `to` are both included. Fill the gap so a roll goes from 1 to 6.", src: C`uint[] raw = { 6, 11, 29 };
foreach (uint bits in raw) Console.Write(Int(bits, 1, 6) + " ");
Console.WriteLine();

static int Int(uint bits, int from, int to) => from + (int)(bits % (uint)(to - from @@));`, out: "1 6 6", answer: "+ 1", concepts: ["generators"] },
        { id: "f2", q: "Fill the gap: keep the smaller text only when it is still a counterexample.", src: C`Func<string, bool> holds = s => !s.Contains('x');
string bad = "abxcd";
for (int i = 0; i < bad.Length; )
{
    string next = bad.Remove(i, 1);
    if (@@holds(next)) bad = next;
    else i++;
}
Console.WriteLine(bad);`, out: "x", answer: "!", concepts: ["shrinking"] }
      ],
      bug: [
        { id: "b1", q: "`Biggest` is wrong, but the test says ok. Make the test catch it, so it prints broken.", src: C`int[][] inputs = { new[] { 3, 1 }, new[] { 2, 9, 4 }, new[] { 5 } };
bool ok = inputs.All(xs => xs.All(x => x <= Biggest(xs)));
Console.WriteLine(ok ? "ok" : "broken");

static int Biggest(int[] xs) => 1000;`, out: "broken", fixedText: "prints broken", why: "\"Nothing is bigger than the answer\" is only half the rule: a huge number passes. The answer must also be one of the items: && xs.Contains(Biggest(xs)).", concepts: ["property-shapes"] },
        { id: "b2", q: "Two runs from one seed should print the same three numbers.", src: C`uint state = 1;
Console.WriteLine(Three(5));
Console.WriteLine(Three(5));

string Three(uint seed)
{
    string s = "";
    for (int i = 0; i < 3; i++) s += Next() % 10 + " ";
    return s;
}

uint Next() { state ^= state << 13; state ^= state >> 17; state ^= state << 5; return state; }`, out: "6 0 3\n6 0 3", fixedText: "prints the same three numbers twice", why: "The seed is never used, so the second run carries on where the first stopped. Start each run with state = seed.", concepts: ["generators"] }
      ]
    },
    flashcards: [
      ["In testing, what is a property?", "A rule that must be true for every input, such as: decoding undoes encoding."],
      ["Which three parts does a property-based test have?", "A generator that makes inputs, the property, and a shrinker for the first input that breaks it."],
      ["What does shrinking do?", "Makes a failing input smaller, step by step, keeping only inputs that still fail."],
      ["Why print the seed when a property fails?", "The same seed makes the same inputs, so anyone can run the failure again."],
      ["What does \"there and back\" check?", "That one method undoes another: Load(Save(x)) equals x."],
      ["What is a \"slow twin\" in testing?", "A simple, obviously right version of the method, used to check the fast one's answers."],
      ["Which two properties together say a list was sorted?", "It is in order, and it holds the same items as before."],
      ["Why generate from few letters and short lists?", "Small ranges give repeats, ties and empties, where many bugs live."],
      ["Why not use new Random(5) for a test that must repeat?", "Its sequence for a seed may change between versions of .NET. Your own generator's does not."],
      ["A property has found a bug. What do you keep?", "The shrunk input, as an ordinary example test that guards the fix."],
      ["500 generated tests pass. Is the property proved?", "No. It is strong evidence for the inputs the generator can make, and nothing more."]
    ],
    quiz: [
      { q: "Which is a property of `Reverse` that a method doing **nothing** would fail?", opts: ["reversing twice gives the start", "the length stays the same", "the first item becomes the last", "every item is still in the list"], ans: 2, why: "A method that returns its input unchanged keeps the length and the items, and doing it twice gives the start. Only a check of position sees it." },
      { q: "A shrinker tries a smaller input and the property **holds** for it. What does it do?", opts: ["keeps it, as it is smaller", "throws it away and tries another", "stops, as the bug has gone", "adds it to the list of examples"], ans: 1, why: "An input for which the property holds is not a counterexample. Only a smaller input that still fails is kept." },
      { q: "Your text generator uses 26 letters and finds nothing. The code goes wrong for ten equal letters in a row. What is the best change?", opts: ["generate from two letters", "run it with another seed", "check the length as well", "make the texts far shorter"], ans: 0, why: "With two letters long runs are common; with 26 a run of ten is almost impossible, whatever the seed. Short texts cannot hold one at all." },
      { q: "Which code is a poor fit for a property?", opts: ["a parser and its formatter", "a method that merges two sorted lists", "a table of ticket prices by age", "a method that removes duplicates"], ans: 2, why: "The prices are decisions, with no rule behind them. A property would only repeat the table, so use examples." },
      { q: "What does shrinking the failing text `abbbbbbbbbbbba` to `bbbbbbbbbb` tell you?", opts: ["the letter b is handled wrongly", "a run of ten is enough to break it", "texts longer than ten letters fail", "the generator only makes the letter b"], ans: 1, why: "Nothing smaller fails, so ten in a row is the edge of the bug. Nothing here says that b differs from a." },
      { q: "A property test says ok, but only 4 of its 500 inputs passed the filter in front of the check. What should you do?", opts: ["raise 500 to 50,000 and go on", "trust it: four is more than one", "take the filter out of the test", "build inputs that fit in the first place"], ans: 3, why: "Making valid inputs directly gives 500 real tests. More runs only waste more work, and without the filter the property is checked on inputs it does not claim to cover." }
    ]
  });
  K.add({ tasks: {
    "D5.2-shrink": { lesson: "D5.2", title: "Write the shrinker", tier: "core", minutes: 25, concepts: ["shrinking"],
      statement: ["Write `Shrink(bad, holds)`: `bad` is a list that breaks a property, and `holds` tests any list. Return the smallest list your steps can reach that **still breaks** it.", "Try these smaller lists, and move to the first that still fails: the list without one of its items (from the first to the last); then the list with one item divided by 2; then the list with one item a step nearer 0. Start again from the new list. Stop when no try fails.", "The program reads the name of a property and a line of numbers, and prints `holds` or your shrunk list."],
      starter: C`string name = Console.ReadLine() ?? "";
var start = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToList();
Func<List<int>, bool> holds = name switch
{
    "short" => xs => xs.Count < 3,                 // "a list never has three items"
    "small" => xs => xs.All(x => x < 10),          // "no item reaches ten"
    "positive" => xs => xs.All(x => x >= 0),       // "no item is below zero"
    /* both */ _ => xs => !(xs.Any(x => x >= 7) && xs.Any(x => x <= -4))
};
Console.WriteLine(holds(start) ? "holds" : string.Join(" ", Shrink(start, holds)));

static List<int> Shrink(List<int> bad, Func<List<int>, bool> holds)
{
    return bad;
}
`,
      examples: [{ stdin: "small\n3 48 7 12", out: "10" }, { stdin: "short\n5 6", out: "holds" }],
      hidden: [{ stdin: "short\n9 -8 7 60 5", out: "0 0 0" }, { stdin: "positive\n4 -77 12 -3", out: "-1" }, { stdin: "both\n1 90 2 -65 30", out: "-4 7" }, { stdin: "both\n60 -9", out: "7 -4" }, { stdin: "small\n1000003", out: "10" }],
      rules: [uses(/\/\s*2|\/=\s*2/, "Try an item divided by 2 before single steps.", "half"), uses(/Shrink\s*\([\s\S]*holds\s*\(/, "Ask holds about every smaller list.", "ask")],
      hints: ["An iterator Smaller(xs) that yields every smaller list keeps this tidy. Copy the list each time: var next = new List<int>(xs);", "A step nearer 0 is x - Math.Sign(x). Half of an item is x / 2, which goes towards 0 for negatives too. Skip an item that is already 0.", "Shrink: foreach (var next in Smaller(bad)) if (!holds(next)) return Shrink(next, holds); and after the loop, return bad."],
      answer: C`string name = Console.ReadLine() ?? "";
var start = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToList();
Func<List<int>, bool> holds = name switch
{
    "short" => xs => xs.Count < 3,                 // "a list never has three items"
    "small" => xs => xs.All(x => x < 10),          // "no item reaches ten"
    "positive" => xs => xs.All(x => x >= 0),       // "no item is below zero"
    /* both */ _ => xs => !(xs.Any(x => x >= 7) && xs.Any(x => x <= -4))
};
Console.WriteLine(holds(start) ? "holds" : string.Join(" ", Shrink(start, holds)));

static List<int> Shrink(List<int> bad, Func<List<int>, bool> holds)
{
    foreach (var next in Smaller(bad))
        if (!holds(next)) return Shrink(next, holds);
    return bad;
}

static IEnumerable<List<int>> Smaller(List<int> xs)
{
    for (int i = 0; i < xs.Count; i++)
    {
        var next = new List<int>(xs);
        next.RemoveAt(i);
        yield return next;
    }
    for (int i = 0; i < xs.Count; i++)
    {
        if (xs[i] == 0) continue;
        yield return With(xs, i, xs[i] / 2);
    }
    for (int i = 0; i < xs.Count; i++)
    {
        if (xs[i] == 0) continue;
        yield return With(xs, i, xs[i] - Math.Sign(xs[i]));
    }
}

static List<int> With(List<int> xs, int at, int value)
{
    var next = new List<int>(xs);
    next[at] = value;
    return next;
}` },
    "D5.2-sort": { lesson: "D5.2", title: "What is true of every sort?", tier: "core", minutes: 20, concepts: ["test-properties", "property-shapes"],
      statement: ["Write `Holds(before, after)`: is `after` a right sort, smallest first, of `before`? The program runs your property on 400 generated lists for each sort it is asked about, and prints `ok` or `broken`.", "Your property must pass the right sort and break every faulty one. Do not sort anything yourself: say what is **true** of the result. Change only `Holds`."],
      starter: C`foreach (string name in (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries))
{
    var gen = new Gen(7);
    bool ok = true;
    for (int i = 0; i < 400 && ok; i++)
    {
        var before = gen.List(6, -9, 9);
        ok = Holds(before, Sorts.Run(name, new List<int>(before)));
    }
    Console.WriteLine($"{name}: {(ok ? "ok" : "broken")}");
}

static bool Holds(List<int> before, List<int> after)
{
    return after.Count == before.Count;
}

static class Sorts
{
    public static List<int> Run(string name, List<int> xs)
    {
        var right = xs.Order().ToList();
        return name switch
        {
            "nothing" => xs,
            "backwards" => xs.OrderDescending().ToList(),
            "once" => xs.Distinct().Order().ToList(),
            "zeros" => xs.Select(_ => 0).ToList(),
            "size" => xs.OrderBy(Math.Abs).ToList(),
            "swap" => right.Select((x, i) => i > 0 && i == right.Count - 1 ? right[i - 1] : x).ToList(),
            "fill" => xs.Distinct().Order().Concat(Enumerable.Repeat(99, xs.Count - xs.Distinct().Count())).ToList(),
            "double" => right.Select((x, i) => i > 0 && i < right.Count - 1 && right[i - 1] == x ? right[i + 1] : x).ToList(),
            "level" => right.Count < 2 || right[^1] - right[0] < 2 ? right : right.Select((x, i) => i == 0 ? x + 1 : i == right.Count - 1 ? x - 1 : x).Order().ToList(),
            _ => right
        };
    }
}` + GEN,
      examples: [{ stdin: "right nothing", out: "right: ok\nnothing: broken" }],
      hidden: [{ stdin: "backwards once right", out: "backwards: broken\nonce: broken\nright: ok" }, { stdin: "zeros size", out: "zeros: broken\nsize: broken" }, { stdin: "swap fill right", out: "swap: broken\nfill: broken\nright: ok" }, { stdin: "double level right", out: "double: broken\nlevel: broken\nright: ok" }],
      rules: [{ id: "nosort", test: function (s) { var m = /static bool Holds[\s\S]*?static class Sorts/.exec(s); return !m || !/\.Order|\.Sort\s*\(|SortedSet|SortedDictionary/.test(m[0]); }, msg: "No sorting in Holds: check that it is in order, and that it holds the same items." }],
      hints: ["Two parts: after is in order, and after has the same items as before.", "In order: no item is bigger than the next. Look at after[i - 1] and after[i] for i from 1.", "Same items: the same Count, and for each x in before, before.Count(y => y == x) equals after.Count(y => y == x)."],
      answer: C`foreach (string name in (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries))
{
    var gen = new Gen(7);
    bool ok = true;
    for (int i = 0; i < 400 && ok; i++)
    {
        var before = gen.List(6, -9, 9);
        ok = Holds(before, Sorts.Run(name, new List<int>(before)));
    }
    Console.WriteLine($"{name}: {(ok ? "ok" : "broken")}");
}

static bool Holds(List<int> before, List<int> after)
{
    if (after.Count != before.Count) return false;
    for (int i = 1; i < after.Count; i++)
        if (after[i - 1] > after[i]) return false;
    return before.All(x => before.Count(y => y == x) == after.Count(y => y == x));
}

static class Sorts
{
    public static List<int> Run(string name, List<int> xs)
    {
        var right = xs.Order().ToList();
        return name switch
        {
            "nothing" => xs,
            "backwards" => xs.OrderDescending().ToList(),
            "once" => xs.Distinct().Order().ToList(),
            "zeros" => xs.Select(_ => 0).ToList(),
            "size" => xs.OrderBy(Math.Abs).ToList(),
            "swap" => right.Select((x, i) => i > 0 && i == right.Count - 1 ? right[i - 1] : x).ToList(),
            "fill" => xs.Distinct().Order().Concat(Enumerable.Repeat(99, xs.Count - xs.Distinct().Count())).ToList(),
            "double" => right.Select((x, i) => i > 0 && i < right.Count - 1 && right[i - 1] == x ? right[i + 1] : x).ToList(),
            "level" => right.Count < 2 || right[^1] - right[0] < 2 ? right : right.Select((x, i) => i == 0 ? x + 1 : i == right.Count - 1 ? x - 1 : x).Order().ToList(),
            _ => right
        };
    }
}` + GEN },
    "D5.2-twin": { lesson: "D5.2", title: "Hunt with a slow twin", tier: "stretch", minutes: 30, concepts: ["generators", "property-shapes"],
      statement: ["`FirstAtLeast(xs, want)` takes a **sorted** array and answers the index of the first item that is `want` or more, or `xs.Length` if there is none. The program holds one right version and several faulty ones, all of them fast searches by halves.", "Write `Hunt(fast)`. Generate at least 300 sorted arrays with the `Gen` you are given, each with something to look for. Compare `fast` with a plain loop of your own. Return `holds` or `broken`. A version that throws is broken too.", "Choose the ranges so that empty arrays, repeats, and values below, between and above the items all turn up."],
      starter: C`foreach (string name in (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries))
    Console.WriteLine($"{name}: {Hunt((xs, want) => Searches.Run(name, xs, want))}");

static string Hunt(Func<int[], int, int> fast)
{
    var gen = new Gen(1);
    return "holds";
}

static class Searches
{
    public static int Run(string name, int[] xs, int want)
    {
        if (name == "any")                                    // any equal item, not the first
        {
            int at = Array.IndexOf(xs, want);
            if (at >= 0) return Array.LastIndexOf(xs, want);
        }
        if (name == "first" && xs[0] >= want) return 0;       // looks at xs[0] too soon
        int low = 0, high = name == "last" ? xs.Length - 1 : xs.Length;
        while (low < high)
        {
            int mid = (low + high) / 2;
            bool right = name == "above" ? xs[mid] <= want : xs[mid] < want;
            if (right) low = mid + 1; else high = mid;
        }
        return name == "missing" && (low == xs.Length || xs[low] != want) ? xs.Length : low;
    }
}` + GEN,
      examples: [{ stdin: "right above", out: "right: holds\nabove: broken" }],
      hidden: [{ stdin: "any right", out: "any: broken\nright: holds" }, { stdin: "first last", out: "first: broken\nlast: broken" }, { stdin: "missing right above", out: "missing: broken\nright: holds\nabove: broken" }],
      rules: [uses(/gen\.(List|Int)\s*\(/, "Make the inputs with gen.", "gen"), uses(/fast\s*\(/, "Call fast on each input.", "fast"), uses(/try[\s\S]*catch/, "Catch what a faulty version throws: it counts as broken.", "catch"), { id: "loop", test: function (s) { var m = /static string Hunt[\s\S]*?static class Searches/.exec(s); return !m || !/BinarySearch|Searches\./.test(m[0]); }, msg: "The twin is a plain loop of your own." }],
      hints: ["Inputs: int[] xs = gen.List(6, 0, 9).Order().ToArray(); int want = gen.Int(-1, 11); That reaches below and above everything.", "The twin: int slow = 0; while (slow < xs.Length && xs[slow] < want) slow++;", "Put the call inside try { if (fast(xs, want) != slow) return \"broken\"; } catch (Exception) { return \"broken\"; } and return \"holds\" after the loop."],
      answer: C`foreach (string name in (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries))
    Console.WriteLine($"{name}: {Hunt((xs, want) => Searches.Run(name, xs, want))}");

static string Hunt(Func<int[], int, int> fast)
{
    var gen = new Gen(1);
    for (int i = 0; i < 400; i++)
    {
        int[] xs = gen.List(6, 0, 9).Order().ToArray();
        int want = gen.Int(-1, 11);
        int slow = 0;
        while (slow < xs.Length && xs[slow] < want) slow++;
        try
        {
            if (fast(xs, want) != slow) return "broken";
        }
        catch (Exception) { return "broken"; }
    }
    return "holds";
}

static class Searches
{
    public static int Run(string name, int[] xs, int want)
    {
        if (name == "any")                                    // any equal item, not the first
        {
            int at = Array.IndexOf(xs, want);
            if (at >= 0) return Array.LastIndexOf(xs, want);
        }
        if (name == "first" && xs[0] >= want) return 0;       // looks at xs[0] too soon
        int low = 0, high = name == "last" ? xs.Length - 1 : xs.Length;
        while (low < high)
        {
            int mid = (low + high) / 2;
            bool right = name == "above" ? xs[mid] <= want : xs[mid] < want;
            if (right) low = mid + 1; else high = mid;
        }
        return name == "missing" && (low == xs.Length || xs[low] != want) ? xs.Length : low;
    }
}` + GEN }
  }, cards: {
    "uD52-holds": { title: "Which input breaks the rule?", lesson: "D5.2", concepts: ["test-properties"], kind: "predict",
      vary: function (r, n) {
        var m = 3 + r(4), k = n % 3;
        var P = [
          ["n % " + m + " < " + (m - 1), function (x) { return x % m < m - 1; }],
          ["n * n >= " + m + " * n", function (x) { return x * x >= m * x; }],
          ["n / " + m + " * " + m + " == n", function (x) { return Math.floor(x / m) * m === x; }]
        ][k];
        var good = [], bad = [];
        for (var x = 0; x < 40; x++) (P[1](x) ? good : bad).push(x);
        var xs = [pick(r, good), pick(r, good), pick(r, bad), pick(r, bad)];
        if (r(2)) xs = [xs[0], xs[2], xs[1], xs[3]];
        return { prompt: "What does this print?", label: ["a remainder", "a square", "divide and multiply back"][k], params: [],
          src: "int test = 0;\nforeach (int n in new[] { " + xs.join(", ") + " })\n{\n    test++;\n    if (" + P[0] + ") continue;\n    Console.WriteLine($\"broken by {n} at test {test}\");\n    break;\n}",
          hint: "Work out the rule for each number in turn. continue means it holds. The run stops at the first that breaks it." };
      } },
    "uD52-shape": { title: "A property that a silly method fails", lesson: "D5.2", concepts: ["property-shapes"], kind: "write",
      vary: function (r, n) {
        var big = n % 2 === 0, name = big ? "Biggest" : "Smallest", op = big ? "<=" : ">=", wild = big ? 999 : -999;
        var a = 2 + r(6), b = a + 1 + r(6), c = b + 1 + r(6);
        var head = "string version = Console.ReadLine() ?? \"\";\nint[][] inputs = { new[] { " + b + ", " + a + ", " + c + " }, new[] { " + a + ", " + c + ", " + b + " }, new[] { " + c + " } };\nFunc<int[], int> find = version switch\n{\n    \"first\" => xs => xs[0],\n    \"wild\" => xs => " + wild + ",\n    \"last\" => xs => xs[^1],\n    _ => xs => xs." + (big ? "Max" : "Min") + "()\n};\nConsole.WriteLine(inputs.All(xs => Holds(xs, find(xs))) ? \"ok\" : \"broken\");\n\n";
        return { prompt: "Write `static bool Holds(int[] xs, int answer)`: is `answer` the " + (big ? "biggest" : "smallest") + " item of `xs`? Say it as two rules, without `Max`, `Min` or sorting. It must pass the right version and break the others.",
          label: name, params: [name],
          starter: head + "static bool Holds(int[] xs, int answer) => true;\n",
          cases: [{ stdin: "right", out: "ok" }, { stdin: "first", out: "broken" }, { stdin: "wild", out: "broken" }, { stdin: "last", out: "broken" }],
          rules: [{ id: "own", test: function (s) { var m = /static bool Holds[\s\S]*$/.exec(s); return !!m && !/Max|Min|Order|Sort/.test(m[0]); }, msg: "Two rules, and no Max, Min or sorting in Holds." }],
          hint: "No item is " + (big ? "bigger" : "smaller") + " than the answer, and the answer is one of the items.",
          answer: head + "static bool Holds(int[] xs, int answer) => xs.Contains(answer) && xs.All(x => x " + op + " answer);\n" };
      } },
    "uD52-gen": { title: "From raw bits to a range", lesson: "D5.2", concepts: ["generators"], kind: "predict",
      vary: function (r, n) {
        var from = r(6) - 2, size = 3 + r(6), raw = [r(40), size * (1 + r(5)), r(40)], off = n % 3 === 0;
        return { prompt: "What does this print?", label: off ? "one end is never reached" : "from " + from + " to " + (from + size - 1), params: [],
          src: "foreach (uint bits in new uint[] { " + raw.join(", ") + " })\n    Console.Write(Int(bits, " + from + ", " + (from + size - 1) + ") + \" \");\nConsole.WriteLine();\n\nstatic int Int(uint bits, int from, int to) => from + (int)(bits % (uint)(to - from" + (off ? "" : " + 1") + "));",
          hint: "First work out what the remainder is taken by: to - from" + (off ? "" : " + 1") + ". The remainder is how many steps to go up from " + from + "." };
      } },
    "uD52-shrink": { title: "Follow the shrinker", lesson: "D5.2", concepts: ["shrinking"], kind: "predict",
      vary: function (r, n) {
        var edge = 5 + r(12), start = edge * (2 + r(3)) + r(edge), even = n % 3 === 0;
        return { prompt: "The rule breaks for " + (even ? "even numbers from " : "every number from ") + edge + " up. What does this print?", label: even ? "a rule that only even numbers break" : "a plain limit", params: [],
          src: "Func<int, bool> holds = n => n < " + edge + (even ? " || n % 2 != 0" : "") + ";\nint bad = " + (even ? start + (start % 2) : start) + ";\nwhile (true)\n{\n    Console.Write(bad + \" \");\n    if (!holds(bad / 2)) bad /= 2;\n    else if (!holds(bad - 1)) bad--;\n    else break;\n}\nConsole.WriteLine(\"end\");",
          hint: "Try half first. Move there only if the rule is broken for it. Otherwise try one less. When neither breaks the rule, it stops." };
      } }
  } });

  /* ================================================================
     D5.3 Coverage, and what it misses
     ================================================================ */
  /* two ifs in a row: the mixture nobody tried */
  var WAYS = { fig: { w: 560, h: 170, items: [
    { node: "A", at: [40, 60], t: "fee = 0", shape: "box", w: 74, h: 34, c: "muted" },
    { node: "D", at: [160, 60], t: "days > 7", shape: "diamond", w: 108, h: 56, c: "accent2" },
    { node: "F", at: [270, 130], t: "fee = 500", shape: "box", w: 86, h: 34, c: "muted" },
    { node: "M", at: [370, 60], t: "member", shape: "diamond", w: 100, h: 56, c: "accent2" },
    { node: "G", at: [470, 130], t: "fee -= 100", shape: "box", w: 92, h: 34, c: "muted" },
    { node: "R", at: [525, 60], t: "return", shape: "box", w: 66, h: 34, c: "muted" },
    { edge: ["A", "D"], dir: true, c: "danger" },
    { edge: ["D", "F"], dir: true, label: "true" },
    { edge: ["F", "M"], dir: true },
    { edge: ["D", "M"], dir: true, label: "false", c: "danger" },
    { edge: ["M", "G"], dir: true, label: "true", c: "danger" },
    { edge: ["M", "R"], dir: true, label: "false" },
    { edge: ["G", "R"], dir: true, c: "danger" }
  ], cap: "Hiding place 4. One test took true, true and another false, false: every arrow is covered. The red way through gives -100, and no test went that way." } };
  K.add({ concepts: {
    "line-coverage": { name: "Line coverage", lesson: "D5.3", about: "which lines ran while the tests ran, counted by a mark on every line" },
    "branch-coverage": { name: "Branch coverage", lesson: "D5.3", about: "did each condition come out true, and also false?" },
    "coverage-blind": { name: "Bugs under full coverage", lesson: "D5.3", about: "no check, a missing line, a value, a mixture: four ways to hide at 100%" },
    "coverage-report": { name: "Reading a coverage report", lesson: "D5.3", about: "the list of lines nothing ran, and which of them matter" }
  } });
  lesson("D5.3", {
    aqa: "4.13.1.4",
    notes: [
      page("The problem it solves"),
      { ul: [
        "You have forty green tests. Which parts of the program did they never touch?",
        "You cannot see it by reading. The computer can: let it mark every line as it runs, then list the lines with no mark. That is **coverage**.",
        "It is a good way to find what is **not** tested. It is a poor way to prove that something **is**. This lesson shows both."
      ] },
      run("unseen", "every check is green, and one line has never run", C`Console.WriteLine(Late(3, false) == 0 ? "ok" : "FAIL");
Console.WriteLine(Late(10, false) == 500 ? "ok" : "FAIL");

// a member should pay 400
static int Late(int days, bool member)
{
    if (days <= 7) return 0;
    if (member) return 40;
    return 500;
}`),
      { ul: [ "The member's line is wrong by a factor of ten. No test goes there, so no test can say so." ] },
      page("Core idea"),
      { callout: { t: "def", h: "Coverage", body: ["The share of the code that ran while the tests ran. **Line coverage** counts lines. **Branch coverage** counts the ways out of each condition: true and false."] } },
      run("counter", "a line counter, with the marks put in by hand", C`string[] code =
{
    "if (days <= 7)",
    "    return 0;",
    "if (member)",
    "    return 400;",
    "return 500;"
};
int[] hits = new int[code.Length + 1];

Late(3, false);
Late(10, false);

for (int n = 1; n <= code.Length; n++)
    Console.WriteLine($"{(hits[n] == 0 ? "MISSED" : hits[n] + "x"),-7}{n}  {code[n - 1]}");
int ran = hits.Skip(1).Count(h => h > 0);
Console.WriteLine($"line coverage {ran} of {code.Length}: {100 * ran / code.Length}%");

void Hit(int line) => hits[line]++;

int Late(int days, bool member)
{
    Hit(1);
    if (days <= 7)
    {
        Hit(2);
        return 0;
    }
    Hit(3);
    if (member)
    {
        Hit(4);
        return 400;
    }
    Hit(5);
    return 500;
}`),
      { ul: [
        "`Hit(4)` never ran, so line 4 is **missed**. That is the useful part of the report: a place to look, and a test to write.",
        "`80%` alone tells you nothing you can act on.",
        "A real tool puts the marks in for you. Your own code stays clean."
      ] },
      page("Rules"),
      { table: { head: ["The report says", "It means", "It does not mean"], rows: [
        ["a line is missed", "no test ran it: a bug there is invisible", "the line is wrong"],
        ["a line is covered", "a test ran it at least once", "anything checked its result"],
        ["100% of lines", "every line ran", "every case was tried"],
        ["100% of branches", "each condition was true once and false once", "every **mixture** was tried"]
      ] } },
      run("onelesson", "one test, every line, half the branches", C`var seen = new HashSet<(int Condition, bool Outcome)>();
var lines = new HashSet<int>();

Console.WriteLine(Late(10, true) == 400 ? "ok" : "FAIL");
Console.WriteLine($"lines {lines.Count} of 5, branches {seen.Count} of 4");
foreach (int c in new[] { 1, 2 })
    foreach (bool outcome in new[] { true, false })
        if (!seen.Contains((c, outcome))) Console.WriteLine($"condition {c} was never {outcome}");

bool Branch(int condition, bool outcome) { seen.Add((condition, outcome)); return outcome; }

int Late(int days, bool member)
{
    lines.Add(1); int fee = 0;
    lines.Add(2); if (Branch(1, days > 7)) { lines.Add(3); fee = 500; }
    lines.Add(4); if (Branch(2, member)) fee -= 100;
    lines.Add(5); return fee;
}`),
      { ul: [
        "An `if` with no `else` has two ways out and only one body. One test through the body covers every **line**. The way round it is a branch nobody tried.",
        "So read **branch** coverage when your tool has it. It asks for at least two tests per condition.",
        "Loops, `?:`, `??`, `&&`, `||` and each arm of a `switch` make branches as well."
      ] },
      page("Variations"),
      { h: "Full coverage, four hiding places" },
      run("hide", "every method below is fully covered by its test, and wrong", C`// 1. the test runs the line and checks nothing
Total(new[] { 2, 3 });
Console.WriteLine($"1. the test passes; Total of 2 and 3 is {Total(new[] { 2, 3 })}");

// 2. the missing line: a rule nobody wrote has no line to miss
Console.WriteLine($"2. {Ticket(12)} and {Ticket(30)} are tested; under-fives should be free: {Ticket(3)}");

// 3. the line is right for the value tried, and wrong for another
Console.WriteLine($"3. Middle(2, 8) is {Middle(2, 8)}; at the top of int: {Middle(int.MaxValue, int.MaxValue)}");

// 4. each branch was taken, but not this mixture
Console.WriteLine($"4. {Late(10, true)} and {Late(3, false)} are tested; a member on time pays {Late(3, true)}");

static int Total(int[] xs) { int sum = 1; foreach (int x in xs) sum += x; return sum; }
static int Ticket(int age) => age < 16 ? 500 : 900;
static int Middle(int a, int b) => (a + b) / 2;
static int Late(int days, bool member)
{
    int fee = 0;
    if (days > 7) fee = 500;
    if (member) fee -= 100;
    return fee;
}`),
      WAYS,
      { ul: [
        "**No check.** Coverage counts what ran, not what was looked at.",
        "**A missing line.** No tool can mark a line that is not there. Only the specification tells you about it.",
        "**A value.** One number went through the line. The bad one did not.",
        "**A mixture.** Both conditions went both ways, in two tests. The bad pair was never together."
      ] },
      { h: "Mixtures grow fast" },
      run("paths", "ways out of each if, and ways through all of them", C`foreach (int ifs in new[] { 1, 2, 3, 5, 10, 20 })
    Console.WriteLine($"{ifs,2} ifs in a row: {2 * ifs,2} branches, {Math.Pow(2, ifs),7} paths");`),
      { ul: [
        "Two well-chosen tests can cover every branch of ten `if`s. There are 1,024 ways through them.",
        "Nobody tests every path. Test the mixtures where two conditions touch the **same thing**, like `fee` above. Better still, split the method so they do not meet (10.8)."
      ] },
      { h: "Inside a condition: && and || stop early" },
      run("inside", "true once and false once, and one half was never the reason", C`var asked = new List<string>();

Console.WriteLine($"{Free(4, false)}, {Free(30, false)}");
Console.WriteLine(string.Join(", ", asked));

bool Free(int age, bool helper) => Ask("age", age < 5) || Ask("helper", helper);
bool Ask(string what, bool answer) { asked.Add($"{what}: {answer}"); return answer; }`),
      { ul: [
        "The whole condition came out both ways: branch coverage may look complete. Nobody ever got in **because they help**.",
        "`||` skips its right side when the left is true (2.3). For a condition with two parts, write a test in which **each part decides**."
      ] },
      { h: "Which test brought what?" },
      run("add", "coverage of all the tests is the union of each", C`var tests = new Dictionary<string, int[]>
{
    ["free under a week"] = new[] { 1, 2 },
    ["full price"] = new[] { 1, 3, 5 },
    ["full price again"] = new[] { 1, 3, 5 },
    ["a member"] = new[] { 1, 3, 4 }
};
var covered = new HashSet<int>();
foreach (var (name, lines) in tests)
{
    int before = covered.Count;
    covered.UnionWith(lines);
    Console.WriteLine($"{name}: +{covered.Count - before}, now {covered.Count} of 5");
}`),
      { ul: [
        "*Full price again* adds nothing here. That does **not** make it useless: it may hold the boundary, 8 days against 40.",
        "Never delete a test because it adds no coverage."
      ] },
      { h: "The real tool: coverlet" },
      cs("the code, and its only test", C`public static class Fees
{
    public static int Late(int days, bool member)
    {
        if (days <= 7) return 0;                  // line 7
        return member ? 400 : 500;                // line 8
    }

    public static string Label(int pence) =>
        pence == 0 ? "free" : $"{pence}p";        // line 12
}

public class FeesTests
{
    [Fact]
    public void A_member_ten_days_late_pays_four_pounds() =>
        Assert.Equal(400, Fees.Late(10, member: true));
}`),
      txt("the xUnit template brings coverlet; its report is an XML file (shortened)", `$ dotnet test --collect:"XPlat Code Coverage"
Passed!  - Failed:     0, Passed:     1, Skipped:     0, Total:     1, Duration: 3 ms - Cinema.Tests.dll (net10.0)

Attachments:
  tests/Cinema.Tests/TestResults/…/coverage.cobertura.xml

<coverage line-rate="0.8" branch-rate="0.3333" lines-covered="4" lines-valid="5" branches-covered="2" branches-valid="6">
  <line number="6" hits="1" branch="False" />
  <line number="7" hits="1" branch="True" condition-coverage="50% (1/2)" />
  <line number="8" hits="1" branch="True" condition-coverage="50% (1/2)" />
  <line number="9" hits="1" branch="False" />
  <line number="12" hits="0" branch="True" condition-coverage="0% (0/2)" />`),
      { ul: [
        "`line-rate` is a share: 4 of 5 lines, 0.8. The braces of the method count as lines 6 and 9. `branch-rate` is 2 of 6.",
        "Lines 7 and 8 **ran**, so line coverage is content. Branch coverage says half of each is missing: no test under a week, none for a non-member.",
        "`hits=\"0\"` on line 12: nobody tests `Label`. An IDE's coverage window shows the same thing as coloured marks beside the code.",
        "Tools differ in how they count. For the version with two `if`s and no `else`, coverlet 6.0.4 gave 100% of branches after **one** test that never skipped either body. Trust the list of missed lines more than the figure."
      ] },
      page("Under the hood"),
      { ul: [ "A coverage tool works on a **copy** of your program. It puts a mark before each statement, runs the tests, and adds up the marks. coverlet does this to the built assembly; here it is done to the text." ] },
      run("probe", "put the marks in by program", C`string[] source =
{
    "int fee = 0;",
    "if (days > 7)",
    "{",
    "    fee = 500;",
    "}",
    "return fee;"
};
int n = 0;
foreach (string line in source)
{
    string code = line.TrimStart();
    string indent = line[..(line.Length - code.Length)];
    bool statement = code is not ("{" or "}");
    Console.WriteLine(statement ? $"{indent}Hit({++n}); {code}" : line);
}
Console.WriteLine($"// {n} places to cover");`),
      { ul: [
        "Braces have no mark here; coverlet did count two. What counts as **a line** is the tool's choice, so two tools can give two figures for the same tests.",
        "The marks cost time. Collect coverage when you want the report, not on every run."
      ] },
      page("Pitfalls"),
      { h: "The compiler checks paths too — CS0161" },
      run("pit-paths", "one way through returns nothing", C`Console.WriteLine(Fee(3, true));

static int Fee(int days, bool member)
{
    if (days > 7) return 500;
    if (member) return 0;
}`),
      "*'Fee(int, bool)': not all code paths return a value.* The compiler proves that every path returns **something**. That is all it proves: whether each path is right, or was ever tried, is your tests' job.",
      { h: "Covered, and it still throws — DivideByZeroException" },
      run("pit-average", "one test covers every line of Average", C`Console.WriteLine(Average(new[] { 4, 6 }) == 5 ? "ok, and 100% covered" : "FAIL");
Console.WriteLine(Average(Array.Empty<int>()));

static int Average(int[] marks)
{
    int sum = 0;
    foreach (int m in marks) sum += m;
    return sum / marks.Length;
}`),
      "The empty array is a **value**, not a line. Ask of each covered line: which input would hurt it? D5.2's generator asks it for you.",
      { h: "Tests written for the number" },
      run("pit-visit", "it visits everything, so the figure is 100%", C`Console.WriteLine(Runs(() => { Late(1, false); Late(9, true); Late(9, false); }) ? "ok" : "FAIL");
Console.WriteLine($"a member pays {Late(9, true)}, and should pay 400");

static bool Runs(Action test)
{
    try { test(); return true; }
    catch (Exception) { return false; }
}

static int Late(int days, bool member)
{
    if (days <= 7) return 0;
    return member ? 40 : 500;
}`),
      "All a test like this can notice is a crash. If a rule says *90% or the build fails*, somebody will write these. Now the figure is high **and** says nothing.",
      { h: "Squeezing code to please the counter" },
      run("pit-squeeze", "the same logic on three lines and on one", C`var three = new HashSet<int>();
var one = new HashSet<int>();
A(10);
B(10);
Console.WriteLine($"on three lines: {three.Count} of 3");
Console.WriteLine($"on one line:    {one.Count} of 1");

int A(int days)
{
    three.Add(1); if (days <= 7)
    { three.Add(2); return 0; }
    three.Add(3); return 500;
}
int B(int days) { one.Add(1); return days <= 7 ? 0 : 500; }`),
      "Nothing is better tested. Line coverage depends on where you press Enter; branch coverage does not.",
      { h: "Reading the total, not the gaps" },
      "*95% covered* sounds safe. If the other 5% is the code that gives money back, it is not. Open the report, read the missed lines, and ask of each: what would a bug here cost?",
      page("Choosing"),
      { table: { head: ["You want to know", "Look at"], rows: [
        ["what did nobody test?", "missed lines and missed branches"],
        ["did my new code get tests?", "coverage of the lines you **changed**"],
        ["do the tests notice a wrong answer?", "mutation testing (D5.4)"],
        ["are there inputs I forgot?", "a property and a generator (D5.2)"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 10.10 one test for each path of old code; 2.3 `&&` and `||` stop early; D5.2 values you did not think of.",
        "**Next:** D5.4 asks whether a covered line is really **checked**.",
        "**AQA:** 4.13.1.4: normal, boundary and erroneous data say which **values** to try. Coverage says which **lines** they reached. You need both."
      ] },
      page("Good practice"),
      { ul: [
        "Write tests from the rules first. Then look at coverage, to find what you forgot.",
        "For a missed line, either write a test with a real check, or delete the line if nothing can reach it.",
        "If a team wants a number, let it be *no lower than last week*, not a target to hit."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Read the hits*, *A branch counter* and *The bugs under 100%*." ] },
      page("Quick reference"),
      run("qr", "count lines and branches with two sets", C`var lines = new HashSet<int>();
var ways = new HashSet<(int, bool)>();
int Fee(int days)
{
    lines.Add(1); if (Way(1, days > 7)) { lines.Add(2); return 500; }
    lines.Add(3); return 0;
}
bool Way(int id, bool outcome) { ways.Add((id, outcome)); return outcome; }

Fee(10);
Console.WriteLine($"{lines.Count} of 3 lines, {ways.Count} of 2 branches");
Fee(1);
Console.WriteLine($"{lines.Count} of 3 lines, {ways.Count} of 2 branches");`),
      { ul: [
        "Missed: surely untested. Covered: only visited.",
        "Branches ask more than lines: each condition true **and** false.",
        "At 100% a bug can still hide in: no check · a missing line · a value · a mixture.",
        "`dotnet test --collect:\"XPlat Code Coverage\"` writes a Cobertura XML report."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0161", "a way through the method returns nothing", "Pitfalls"],
        ["DivideByZeroException at 100%", "a value nobody tried", "Pitfalls"],
        ["100% and a wrong answer", "the lines ran and nothing checked them", "Variations"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var lines = new HashSet<int>();
Grade(75);
Grade(20);
Console.WriteLine($"{lines.Count} of 5");

string Grade(int mark)
{
    lines.Add(1); if (mark >= 70)
    { lines.Add(2); return "A"; }
    lines.Add(3); if (mark >= 40)
    { lines.Add(4); return "pass"; }
    lines.Add(5); return "fail";
}`, why: "75 runs lines 1 and 2. 20 runs 1, 3 and 5. Only line 4, a pass, is missed.", concepts: ["line-coverage"] },
        { id: "p2", src: C`var ways = new HashSet<(int, bool)>();
Fee(10, true);
Fee(12, true);
Console.WriteLine($"{ways.Count} of 4");
Fee(1, false);
Console.WriteLine($"{ways.Count} of 4");

int Fee(int days, bool member)
{
    int fee = 0;
    if (Way(1, days > 7)) fee = 500;
    if (Way(2, member)) fee -= 100;
    return fee;
}
bool Way(int id, bool outcome) { ways.Add((id, outcome)); return outcome; }`, why: "The first two tests take the same ways: both conditions true. The third makes both false, which completes the four.", concepts: ["branch-coverage"] },
        { id: "p3", src: C`int[] hits = { 3, 3, 0, 1, 0, 0, 3 };
for (int i = 0; i < hits.Length; i++)
    if (hits[i] == 0) Console.Write($"{i + 1} ");
Console.WriteLine($"{100 * hits.Count(h => h > 0) / hits.Length}%");`, why: "Lines 3, 5 and 6 have no hits. Four of seven lines ran: 400 / 7 is 57 in whole numbers.", concepts: ["coverage-report"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so the marks from both tests are added together.", src: C`var covered = new HashSet<int> { 1, 2, 5 };
int[] second = { 1, 3, 5 };
covered.@@(second);
Console.WriteLine($"{covered.Count} of 6");`, out: "4 of 6", answer: "UnionWith", concepts: ["coverage-report"] },
        { id: "f2", q: "One test covers every line of this method. Fill in an age that shows the bug anyway: a child of five pays, and only under-fives are free.", src: C`int age = @@;
int wanted = age < 5 ? 0 : 400;
Console.WriteLine(Ticket(age) == wanted ? "ok" : "caught");

static int Ticket(int age) => age <= 5 ? 0 : 400;`, out: "caught", answer: "5", concepts: ["coverage-blind"] }
      ],
      bug: [
        { id: "b1", q: "The counter must count each branch **outcome** once. After two tests with both outcomes it should print 2 of 2.", src: C`var ways = new HashSet<int>();
Fee(10);
Fee(2);
Console.WriteLine($"{ways.Count} of 2");

int Fee(int days) => Way(1, days > 7) ? 500 : 0;
bool Way(int id, bool outcome) { ways.Add(id); return outcome; }`, out: "2 of 2", fixedText: "prints 2 of 2", why: "It keeps only the condition's number, so true and false look the same. Keep the pair: a HashSet<(int, bool)> with (id, outcome).", concepts: ["branch-coverage"] },
        { id: "b2", q: "This test covers all of `Off` and always says ok, though `Off` is wrong: ten per cent off 200 is 180. Make it print FAIL while `Off` is wrong.", src: C`Console.WriteLine(Test() ? "ok" : "FAIL");

static bool Test()
{
    int price = Off(200);
    return true;
}

static int Off(int pence) => pence - 10;`, out: "FAIL", fixedText: "prints FAIL", why: "The test runs the line and never looks at the answer. It must compare: return Off(200) == 180.", concepts: ["coverage-blind"] }
      ]
    },
    flashcards: [
      ["What does line coverage measure?", "The share of lines that ran at least once while the tests ran."],
      ["What does branch coverage ask of each condition?", "That it came out true in some test, and false in some test."],
      ["A line is covered. What do you know?", "Only that a test ran it. Nothing says its result was checked."],
      ["What is the most useful part of a coverage report?", "The list of missed lines: each is a place where a bug would go unseen."],
      ["How can one test cover every line and half the branches?", "An if with no else: the test goes through the body, and nobody goes round it."],
      ["Name four places a bug can hide at 100% coverage.", "In a line nothing checks, a line that was never written, a value not tried, or a mixture of branches not tried."],
      ["Twenty ifs in a row: how many paths, roughly?", "About a million (2 to the power 20), but only 40 branches."],
      ["Why test each side of `a || b` on its own?", "If a is true, b is never looked at. A test where only b is true proves that b works."],
      ["How do you collect coverage with the xUnit template?", "dotnet test --collect:\"XPlat Code Coverage\", which writes a Cobertura XML report."],
      ["Should you delete a test that adds no coverage?", "No. It may hold a boundary or a value that another test does not."]
    ],
    quiz: [
      { q: "A project reports 100% line coverage. Which of these is **certain**?", opts: ["every line gave the right result", "every line ran at least once", "every condition was once false", "every test checks something"], ans: 1, why: "Line coverage counts visits. It cannot see checks, and an `if` with no `else` can be covered without ever being false." },
      { q: "The specification says members over 65 pay nothing. The programmer forgot it. What does the coverage report show?", opts: ["a missed branch for that rule", "a missed line for that rule", "nothing at all about the rule", "a warning in the XML file"], ans: 2, why: "A rule that was never written has no lines and no branches. Only a test that comes from the specification finds it." },
      { q: "Which tests give full **branch** coverage of `if (a) x(); if (b) y();` in the fewest runs?", opts: ["one: a and b both true", "two: both true, then both false", "three: each alone, then both", "four: every mixture of a and b"], ans: 1, why: "Both conditions must come out each way, and two runs do that. It still leaves two of the four mixtures untried." },
      { q: "Your report says 92%. What is the best next step?", opts: ["read which lines make up the other 8%", "add tests until the figure is 100%", "stop, as 92% is well above average", "merge lines so that fewer are missed"], ans: 0, why: "The gaps are the information. They may be a harmless message, or the code that gives money back." },
      { q: "`age < 5 || helper` was tested with ages 4 and 30, and `helper` false both times. What is still untested?", opts: ["the whole condition being true", "the whole condition being false", "getting in for being a helper", "nothing: both outcomes were seen"], ans: 2, why: "Both outcomes came from the age. If `helper` were wired up wrongly, both tests would still pass." }
    ]
  });
  K.add({ tasks: {
    "D5.3-hits": { lesson: "D5.3", title: "Read the hits", tier: "core", minutes: 20, concepts: ["line-coverage", "coverage-report"],
      statement: ["The first line holds how many lines the program under test has. Each line after it is one test: its name, then the numbers of the lines it ran.", "For each test print its name and how many **new** lines it covered. Then print the total with a whole-number percentage, and the missed lines. Lines next to each other become a range: `3, 8-10`. If none is missed, print `missed: none`."],
      starter: C`int total = int.Parse(Console.ReadLine() ?? "0");
while (Console.ReadLine() is string line)
{
    string[] parts = line.Split(' ', StringSplitOptions.RemoveEmptyEntries);
}
`,
      examples: [{ stdin: "10\nfree 1 2\nfull 1 3 5 6 7\nagain 1 3 5 6", out: "free: +2\nfull: +4\nagain: +0\ncovered 6 of 10: 60%\nmissed: 4, 8-10" }],
      hidden: [{ stdin: "3\nall 1 2 3 2 1", out: "all: +3\ncovered 3 of 3: 100%\nmissed: none" }, { stdin: "7\na 4", out: "a: +1\ncovered 1 of 7: 14%\nmissed: 1-3, 5-7" }, { stdin: "5", out: "covered 0 of 5: 0%\nmissed: 1-5" }, { stdin: "6\nx 1 3 5", out: "x: +3\ncovered 3 of 6: 50%\nmissed: 2, 4, 6" }],
      rules: [uses(/HashSet|SortedSet|bool\s*\[|int\s*\[/, "Keep the covered lines in a set, or a mark for each line.", "set")],
      hints: ["Keep var covered = new HashSet<int>(). covered.Add(n) answers true only when n is new, so count those.", "Percentage in whole numbers: 100 * covered.Count / total.", "For the ranges, walk n from 1 to total. When n is missed, remember it as the start, move on while the next line is missed too, then write start or start-end."],
      answer: C`int total = int.Parse(Console.ReadLine() ?? "0");
var covered = new HashSet<int>();
while (Console.ReadLine() is string line)
{
    string[] parts = line.Split(' ', StringSplitOptions.RemoveEmptyEntries);
    if (parts.Length == 0) continue;
    int added = parts.Skip(1).Count(p => covered.Add(int.Parse(p)));
    Console.WriteLine($"{parts[0]}: +{added}");
}
Console.WriteLine($"covered {covered.Count} of {total}: {100 * covered.Count / total}%");

var missed = new List<string>();
for (int n = 1; n <= total; n++)
{
    if (covered.Contains(n)) continue;
    int start = n;
    while (n < total && !covered.Contains(n + 1)) n++;
    missed.Add(start == n ? $"{n}" : $"{start}-{n}");
}
Console.WriteLine($"missed: {(missed.Count == 0 ? "none" : string.Join(", ", missed))}");` },
    "D5.3-branches": { lesson: "D5.3", title: "A branch counter", tier: "core", minutes: 20, concepts: ["branch-coverage"],
      statement: ["`Fee` is the code under test. Each of its four conditions goes through `cover.Branch(name, outcome)`. Write the class `Cover`.", "`Branch` notes that the condition came out that way, and **returns the outcome**, so `Fee` works as before. `Report(names)` prints `n of m branches`, then one line for each way that no test took, in the order of the names, true before false: `member: never true`.", "Each line of input is one test: days, then `member` or `guest`, then `damaged` or `fine`."],
      starter: C`var cover = new Cover();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    Fee(int.Parse(p[0]), p[1] == "member", p[2] == "damaged");
}
cover.Report(new[] { "late", "month", "member", "damaged" });

int Fee(int days, bool member, bool damaged)
{
    int fee = 0;
    if (cover.Branch("late", days > 7))
        fee = cover.Branch("month", days > 30) ? 1500 : 500;
    if (cover.Branch("member", member)) fee /= 2;
    if (cover.Branch("damaged", damaged)) fee += 800;
    return fee;
}

class Cover
{
    public bool Branch(string name, bool outcome) => outcome;

    public void Report(string[] names)
    {
    }
}`,
      examples: [{ stdin: "3 guest fine\n10 guest damaged", out: "6 of 8 branches\nmonth: never true\nmember: never true" }],
      hidden: [{ stdin: "", out: "0 of 8 branches\nlate: never true\nlate: never false\nmonth: never true\nmonth: never false\nmember: never true\nmember: never false\ndamaged: never true\ndamaged: never false" }, { stdin: "2 member fine", out: "3 of 8 branches\nlate: never true\nmonth: never true\nmonth: never false\nmember: never false\ndamaged: never true" }, { stdin: "40 member damaged\n9 guest fine\n1 guest fine", out: "8 of 8 branches" }],
      rules: [uses(/class Cover[\s\S]*(HashSet|Dictionary|List)\s*</, "Cover keeps the ways it has seen.", "keep"), uses(/cover\.Branch\("late",\s*days > 7\)/, "Leave Fee as it is.", "fee")],
      hints: ["A field in Cover: private readonly HashSet<(string, bool)> seen = new();", "Branch adds (name, outcome) to the set, then returns outcome. The count for the report is seen.Count of names.Length * 2.", "Report: foreach name, foreach outcome in new[] { true, false }: if seen does not hold the pair, print it. true prints as True, so write the word yourself."],
      answer: C`var cover = new Cover();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    Fee(int.Parse(p[0]), p[1] == "member", p[2] == "damaged");
}
cover.Report(new[] { "late", "month", "member", "damaged" });

int Fee(int days, bool member, bool damaged)
{
    int fee = 0;
    if (cover.Branch("late", days > 7))
        fee = cover.Branch("month", days > 30) ? 1500 : 500;
    if (cover.Branch("member", member)) fee /= 2;
    if (cover.Branch("damaged", damaged)) fee += 800;
    return fee;
}

class Cover
{
    private readonly HashSet<(string Name, bool Outcome)> seen = new();

    public bool Branch(string name, bool outcome)
    {
        seen.Add((name, outcome));
        return outcome;
    }

    public void Report(string[] names)
    {
        Console.WriteLine($"{seen.Count} of {names.Length * 2} branches");
        foreach (string name in names)
            foreach (bool outcome in new[] { true, false })
                if (!seen.Contains((name, outcome)))
                    Console.WriteLine($"{name}: never {(outcome ? "true" : "false")}");
    }
}` },
    "D5.3-hidden": { lesson: "D5.3", title: "The bugs under 100%", tier: "stretch", minutes: 25, concepts: ["coverage-blind"],
      statement: ["The two tests in the starter cover **every line and every branch** of `Fee`. Even so, every faulty version passes them.", "The rules: more than 7 days late costs 500p. A member pays 100p less, but nobody ever pays less than 0. Damage adds 800p, for everyone, and no discount touches it. No fee is ever more than 1200p.", "Add tests to `Tests` until the right version is `ok` and every faulty one is `caught`. Each test is `fee(days, member, damaged) == pence`. Change only `Tests`."],
      starter: C`foreach (string name in (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries))
    Console.WriteLine($"{name}: {(Tests((d, m, x) => Fee(name, d, m, x)) ? "ok" : "caught")}");

static bool Tests(Func<int, bool, bool, int> fee) =>
    fee(10, true, true) == 1200 &&
    fee(3, false, false) == 0;

static int Fee(string version, int days, bool member, bool damaged)
{
    int limit = version == "edge" ? 6 : version == "later" ? 8 : 7;
    int fee = 0;
    if (days > limit) fee = 500;
    if (member) fee -= version == "small" && days < 10 ? 50 : 100;
    if (version != "below" && fee < 0) fee = 0;
    if (damaged) fee += version == "kind" && days <= limit ? 0 : 800;
    if (version == "together" && member && damaged && days <= limit) fee -= 100;
    if (version != "nocap" && fee > 1200) fee = 1200;
    return fee;
}`,
      examples: [{ stdin: "right below", out: "right: ok\nbelow: caught" }],
      hidden: [{ stdin: "edge later right", out: "edge: caught\nlater: caught\nright: ok" }, { stdin: "nocap kind", out: "nocap: caught\nkind: caught" }, { stdin: "small together right", out: "small: caught\ntogether: caught\nright: ok" }],
      rules: [uses(/static bool Tests[\s\S]*?fee\s*\(/, "Each test calls fee and looks at the answer.", "fee")],
      hints: ["The boundary: 7 days late and 8 days late, with nothing else going on.", "Mixtures: a member who is on time. A member on time with a damaged book. A guest who is late with a damaged book: 500 + 800 is over the limit.", "One faulty version gives a member the wrong discount only when the book is 8 or 9 days late. fee(8, true, false) should be 400."],
      answer: C`foreach (string name in (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries))
    Console.WriteLine($"{name}: {(Tests((d, m, x) => Fee(name, d, m, x)) ? "ok" : "caught")}");

static bool Tests(Func<int, bool, bool, int> fee) =>
    fee(10, true, true) == 1200 &&
    fee(3, false, false) == 0 &&
    fee(7, false, false) == 0 &&
    fee(8, false, false) == 500 &&
    fee(8, true, false) == 400 &&
    fee(3, true, false) == 0 &&
    fee(3, false, true) == 800 &&
    fee(3, true, true) == 800 &&
    fee(10, false, true) == 1200;

static int Fee(string version, int days, bool member, bool damaged)
{
    int limit = version == "edge" ? 6 : version == "later" ? 8 : 7;
    int fee = 0;
    if (days > limit) fee = 500;
    if (member) fee -= version == "small" && days < 10 ? 50 : 100;
    if (version != "below" && fee < 0) fee = 0;
    if (damaged) fee += version == "kind" && days <= limit ? 0 : 800;
    if (version == "together" && member && damaged && days <= limit) fee -= 100;
    if (version != "nocap" && fee > 1200) fee = 1200;
    return fee;
}` }
  }, cards: {
    "uD53-lines": { title: "How many lines ran?", lesson: "D5.3", concepts: ["line-coverage"], kind: "predict",
      vary: function (r, n) {
        var hi = 60 + r(20), lo = 30 + r(20), m = [hi + r(15), lo + r(hi - lo), r(lo)], k = n % 3;
        var a = m[k], b = r(2) ? m[(k + 1) % 3] : m[k] === 0 ? 0 : a;
        return { prompt: "Each `lines.Add` marks a line. What does this print?", label: a === b ? "the same test twice" : "two tests", params: [],
          src: "var lines = new HashSet<int>();\nGrade(" + a + ");\nGrade(" + b + ");\nConsole.WriteLine($\"{lines.Count} of 5\");\nforeach (int n in Enumerable.Range(1, 5))\n    if (!lines.Contains(n)) Console.Write($\"missed {n} \");\n\nstring Grade(int mark)\n{\n    lines.Add(1); if (mark >= " + hi + ")\n    { lines.Add(2); return \"A\"; }\n    lines.Add(3); if (mark >= " + lo + ")\n    { lines.Add(4); return \"pass\"; }\n    lines.Add(5); return \"fail\";\n}",
          hint: "Follow each mark through the method. A return ends the walk. A set holds each line once, however often it ran." };
      } },
    "uD53-branch": { title: "Which ways were taken?", lesson: "D5.3", concepts: ["branch-coverage"], kind: "predict",
      vary: function (r, n) {
        var lim = 5 + r(6), d = [lim + 1 + r(5), lim - r(4)], T = ["true", "false"];
        var one = [d[r(2)], T[r(2)]], two = [n % 2 ? d[0] : d[1], T[r(2)]];
        return { prompt: "What does this print?", label: "two conditions, two tests", params: [],
          src: "var ways = new HashSet<(int, bool)>();\nFee(" + one.join(", ") + ");\nFee(" + two.join(", ") + ");\nConsole.WriteLine($\"{ways.Count} of 4\");\n\nint Fee(int days, bool member)\n{\n    int fee = 0;\n    if (Way(1, days > " + lim + ")) fee = 500;\n    if (Way(2, member)) fee -= 100;\n    return fee;\n}\nbool Way(int id, bool outcome) { ways.Add((id, outcome)); return outcome; }",
          hint: "Each test takes one way out of condition 1 and one way out of condition 2. Count the different ones." };
      } },
    "uD53-hide": { title: "Catch the bug that full coverage missed", lesson: "D5.3", concepts: ["coverage-blind"], kind: "write",
      vary: function (r, n) {
        var lim = 5 + r(6), full = (4 + r(5)) * 100, off = 100 + 50 * r(3), hi = lim + 4 + r(4);
        var head = "string version = Console.ReadLine() ?? \"\";\nConsole.WriteLine(Tests((days, member) => Fee(version, days, member)) ? \"ok\" : \"caught\");\n\n";
        var tail = "\nstatic int Fee(string version, int days, bool member)\n{\n    int fee = 0;\n    if (version == \"edge\" ? days >= " + lim + " : days > " + lim + ") fee = " + full + ";\n    if (member) fee -= " + off + ";\n    return version == \"below\" ? fee : Math.Max(fee, 0);\n}";
        var base = "static bool Tests(Func<int, bool, int> fee) =>\n    fee(" + hi + ", true) == " + (full - off) + " &&\n    fee(1, false) == 0";
        return { prompt: "More than " + lim + " days late costs " + full + "p. A member pays " + off + "p less, and nobody pays less than 0. The two tests cover every branch, and two faulty versions pass. Add tests until both are caught.",
          label: full + "p after " + lim + " days", params: [String(lim), String(full), String(off)],
          starter: head + base + ";\n" + tail,
          cases: [{ stdin: "right", out: "ok" }, { stdin: "below", out: "caught" }, { stdin: "edge", out: "caught" }],
          rules: [{ id: "fee", test: function (s) { return !/version/.test((/static bool Tests[\s\S]*?static int Fee/.exec(s) || [""])[0]); }, msg: "Only the answers may decide, not the version's name." }],
          hint: "One mixture: a member who is on time. One boundary: exactly " + lim + " days.",
          answer: head + base + " &&\n    fee(1, true) == 0 &&\n    fee(" + lim + ", false) == 0;\n" + tail };
      } },
    "uD53-report": { title: "Add up a coverage report", lesson: "D5.3", concepts: ["coverage-report"], kind: "predict",
      vary: function (r, n) {
        var N = pick(r, [4, 5, 10]), sets = [[], []];
        for (var i = 1; i <= N; i++) { if (r(2)) sets[0].push(i); if (r(3) === 0) sets[1].push(i); }
        if (!sets[0].length) sets[0].push(1);
        if (!sets[1].length) sets[1].push(N);
        return { prompt: "What does this print?", label: N + " lines", params: [],
          src: "int[] first = { " + sets[0].join(", ") + " };\nint[] second = { " + sets[1].join(", ") + " };\nvar covered = new HashSet<int>(first);\ncovered.UnionWith(second);\nConsole.WriteLine($\"+{covered.Count - first.Length}\");\nConsole.WriteLine($\"{100 * covered.Count / " + N + "}%\");",
          hint: "The union holds each line once. The second test adds only the lines the first did not run." };
      } }
  } });

  /* ================================================================
     D5.4 Mutation testing
     ================================================================ */
  /* the method under test in most listings, and five mutants made by hand */
  var MUTANTS = C`
var mutants = new Dictionary<string, Func<int, int, int>>
{
    ["age <= 16"] = (age, n) => { int each = age <= 16 ? 500 : 900; if (n >= 5) each -= 100; return each * n; },
    ["n > 5"] = (age, n) => { int each = age < 16 ? 500 : 900; if (n > 5) each -= 100; return each * n; },
    ["each += 100"] = (age, n) => { int each = age < 16 ? 500 : 900; if (n >= 5) each += 100; return each * n; },
    ["no discount"] = (age, n) => { int each = age < 16 ? 500 : 900; return each * n; },
    ["each / n"] = (age, n) => { int each = age < 16 ? 500 : 900; if (n >= 5) each -= 100; return each / n; }
};`;
  var PRICE = C`

static int Price(int age, int n)
{
    int each = age < 16 ? 500 : 900;
    if (n >= 5) each -= 100;
    return each * n;
}`;
  var BAIT = { fig: { w: 560, h: 150, items: [
    { node: "C", at: [56, 45], t: "your code", shape: "box", w: 92, h: 38, c: "muted" },
    { node: "M", at: [216, 45], t: "mutant", shape: "box", w: 84, h: 38, c: "accent2" },
    { node: "T", at: [360, 45], t: "all tests", shape: "box", w: 88, h: 38, c: "muted" },
    { node: "K", at: [495, 25], t: "killed", shape: "round", w: 90, h: 34, c: "good" },
    { node: "S", at: [495, 105], t: "survived", shape: "round", w: 90, h: 34, c: "danger" },
    { edge: ["C", "M"], dir: true, label: "one change" },
    { edge: ["M", "T"], dir: true },
    { edge: ["T", "K"], dir: true, label: "red" },
    { edge: ["T", "S"], dir: true, label: "green" }
  ], cap: "A red test is good news here. A mutant that all the tests let through shows what they do not check." } };
  K.add({ concepts: {
    "mutants": { name: "Mutants", lesson: "D5.4", about: "a copy of the code with one small mistake, made to see if a test notices" },
    "killing-mutants": { name: "Killing a survivor", lesson: "D5.4", about: "find an input where the two answers differ, and write that test" },
    "equivalent-mutants": { name: "Equivalent mutants", lesson: "D5.4", about: "a change that changes no answer, so no test can see it" },
    "mutation-score": { name: "The mutation score", lesson: "D5.4", about: "detected of valid: what counts, and how to read it" }
  } });
  lesson("D5.4", {
    aqa: "4.13.1.4",
    notes: [
      page("The problem it solves"),
      { ul: [
        "D5.3 ended with a worry: a covered line may not be **checked**. How would you know?",
        "Break the line on purpose and run the tests. If they go red, somebody was watching. If they stay green, nobody was.",
        "10.10 did this by hand with five planted bugs. This lesson does it step by step, and shows how a tool does it to a whole project."
      ] },
      run("green", "full branch coverage, and a changed rule goes by", C`Console.WriteLine($"today's code: {(Tests(Price) ? "green" : "red")}");
Console.WriteLine($"with n > 5:   {(Tests(Changed) ? "green" : "red")}");

static bool Tests(Func<int, int, int> price) => price(10, 1) == 500 && price(30, 6) == 4800;

// under 16s pay 500p, others 900p; five tickets or more are 100p off each
static int Price(int age, int n)
{
    int each = age < 16 ? 500 : 900;
    if (n >= 5) each -= 100;
    return each * n;
}

static int Changed(int age, int n)
{
    int each = age < 16 ? 500 : 900;
    if (n > 5) each -= 100;             // somebody "tidied" this
    return each * n;
}`),
      page("Core idea"),
      { callout: { t: "def", h: "Mutation testing", body: ["A **mutant** is a copy of your code with **one** small change. Run all your tests against it. If at least one fails, the mutant is **killed**. If all pass, it **survived**, and it shows a gap in your tests."] } },
      BAIT,
      run("hand", "five mutants, two tests", MUTANTS.replace(/^\n/, "") + C`

Console.WriteLine($"the original: {(Tests(Price) ? "green" : "RED: fix this first")}");
foreach (var (change, mutant) in mutants)
    Console.WriteLine($"{(Tests(mutant) ? "SURVIVED" : "killed  ")} {change}");

static bool Tests(Func<int, int, int> price) => price(10, 1) == 500 && price(30, 6) == 4800;` + PRICE),
      { ul: [
        "Turn your usual thinking round. Here a **red** test is good news.",
        "Two mutants survived, both at a **boundary**: age 16 and five tickets. The tests stay away from the edges.",
        "Mutation testing tests your **tests**. The code under test is the bait."
      ] },
      page("Rules"),
      { ul: [
        "The tests must be **green on the original** first. A test that is always red kills everything and proves nothing.",
        "**One change per mutant.** With two, one may hide the other.",
        "One failing test is enough to kill. So is an exception, or a mutant that never finishes: a tool stops it and counts a **timeout**.",
        "A mutant that does not compile is not counted.",
        "To kill a survivor, find an input for which the original and the mutant give **different answers**. That input, with the right answer, is the missing test."
      ] },
      run("differ", "look for an input that tells them apart", C`Console.WriteLine(FirstDifference(Price, (age, n) => (age <= 16 ? 500 : 900) * n - (n >= 5 ? 100 * n : 0)));
Console.WriteLine(FirstDifference(Price, (age, n) => (age < 16 ? 500 : 900) * n - (n > 5 ? 100 * n : 0)));

static string FirstDifference(Func<int, int, int> original, Func<int, int, int> mutant)
{
    for (int age = 0; age <= 20; age++)
        for (int n = 1; n <= 10; n++)
            if (original(age, n) != mutant(age, n))
                return $"age {age}, {n} tickets: {original(age, n)}, and the mutant says {mutant(age, n)}";
    return "no difference found";
}` + PRICE),
      { ul: [ "The first line is a test, nearly word for word: `price(16, 1) == 900`. But check the 900 against the **rules**, not against the code. The code may be wrong too." ] },
      page("Variations"),
      { h: "What changes does a tool make?" },
      { table: { head: ["Kind", "Before", "After", "A survivor means"], rows: [
        ["comparison", "`n >= 5`", "`n > 5`, `n < 5`", "no test at the boundary"],
        ["arithmetic", "`a + b`", "`a - b`", "the sum is not checked, or `b` was 0"],
        ["logic", "`a && b`", "`a || b`", "no test where only one is true"],
        ["condition", "`if (late)`", "`if (!late)`", "the branch makes no difference to a test"],
        ["removal", "`list.Clear();`", "nothing", "no test looks at what that line does"],
        ["text", "`\"free\"`", "`\"\"`", "nobody checks the message"]
      ] } },
      { ul: [ "These are among the changes **Stryker.NET** makes, a mutation tool for .NET." ] },
      run("make", "make the mutants of one line by program", C`string line = "if ( days > 7 && ! member ) fee = days * 50 ;";
var swaps = new Dictionary<string, string>
{
    [">"] = ">=", ["<"] = "<=", ["&&"] = "||", ["||"] = "&&", ["*"] = "/", ["+"] = "-", ["!"] = ""
};
string[] tokens = line.Split(' ');
for (int i = 0; i < tokens.Length; i++)
{
    if (!swaps.TryGetValue(tokens[i], out string? other)) continue;
    string[] copy = (string[])tokens.Clone();
    copy[i] = other;                                  // one change, in a fresh copy
    Console.WriteLine(string.Join(" ", copy));
}`),
      { h: "Which test kills which?" },
      run("matrix", "a table of tests and mutants", MUTANTS.replace(/^\n/, "") + C`
var tests = new (string Name, Func<Func<int, int, int>, bool> Test)[]
{
    ("one child", p => p(10, 1) == 500),
    ("six adults", p => p(30, 6) == 4800),
    ("aged 16", p => p(16, 1) == 900),
    ("five adults", p => p(30, 5) == 4000)
};
foreach (var (name, test) in tests)
    Console.WriteLine($"{name,-12}{string.Join(" ", mutants.Values.Select(m => test(m) ? "." : "X"))}");
foreach (var (change, mutant) in mutants)
    if (tests.All(t => t.Test(mutant))) Console.WriteLine($"survived: {change}");
Console.WriteLine("end");`),
      { ul: [
        "Each column is a mutant, in the order of the list above. Every column has an X, so every mutant is killed.",
        "*One child* kills nothing. Ask why. It is the only test of the children's price, and no mutant touched that `500`. The set of mutants has gaps as well."
      ] },
      { h: "Mutants nobody can kill" },
      run("equal", "a real change, and the same answer every time", C`Console.WriteLine(Differ((a, b) => a > b ? a : b, (a, b) => a >= b ? a : b));
Console.WriteLine(Differ((a, b) => a > b ? a : b, (a, b) => a > b ? b : a));

static string Differ(Func<int, int, int> original, Func<int, int, int> mutant)
{
    for (int a = -20; a <= 20; a++)
        for (int b = -20; b <= 20; b++)
            if (original(a, b) != mutant(a, b)) return $"differ at ({a}, {b})";
    return "the same for every pair tried";
}`),
      { ul: [
        "When `a == b`, both arms give the same number, so `>` and `>=` cannot be told apart. That is an **equivalent mutant**: no test can kill it, because nothing is wrong.",
        "Trying many inputs is a hint, not a proof. Here you can see why it holds. No program can decide it for **every** pair of programs.",
        "Mark it as ignored, with a word on why, and go on. A strange test written to kill it would be worse than leaving it."
      ] },
      { h: "Mutants that never stop" },
      run("timeout", "the loop runs the wrong way, so the test needs a limit", C`Console.WriteLine(Try(Boxes));
Console.WriteLine(Try((eggs, step) => { int n = 0; while (eggs > 0) { step(); n++; eggs += 6; } return n; }));

static string Try(Func<int, Action, int> boxes)
{
    int steps = 0;
    try { return boxes(20, () => { if (++steps > 1000) throw new TimeoutException(); }) == 4 ? "green" : "killed"; }
    catch (TimeoutException) { return "timed out: counts as killed"; }
}

static int Boxes(int eggs, Action step)
{
    int n = 0;
    while (eggs > 0) { step(); n++; eggs -= 6; }
    return n;
}`),
      { ul: [ "`-=` became `+=`, and the eggs never run out. A tool measures how long your tests normally take and stops a mutant that goes far beyond it. Here a count of steps does the job." ] },
      { h: "The score" },
      run("score", "detected of valid", C`Print(killed: 41, timeout: 3, survived: 6, noCoverage: 5, compileError: 4);

static void Print(int killed, int timeout, int survived, int noCoverage, int compileError)
{
    int detected = killed + timeout;
    int valid = detected + survived + noCoverage;        // compile errors are left out
    Console.WriteLine($"score: {detected} of {valid} = {100.0 * detected / valid:F1}%");
    Console.WriteLine($"of the code the tests reach: {detected} of {detected + survived} = {100.0 * detected / (detected + survived):F1}%");
}`),
      { ul: [
        "**No coverage** means no test even reaches the changed line. It counts against you, like a survivor.",
        "The second figure leaves those out. The gap between the two tells you what to do first: reach more code, or check more carefully."
      ] },
      { h: "In a real project" },
      txt("Stryker.NET is a command-line tool; run it in the test project's folder", `dotnet new tool-manifest
dotnet tool install dotnet-stryker
dotnet stryker`),
      { ul: [
        "It makes the mutants, runs your tests against them, and lists every survivor with its line.",
        "Start with **one** important class, not the whole program. D5B's project is a good place."
      ] },
      page("Under the hood"),
      { ul: [ "A tool does not swap text. It reads the code as a **tree**: an operation has a left part and a right part, and each part may be an operation too (12.11). It changes one place in the tree at a time, so a `>` inside a string is safe. Here is a small one, built from records (8.7) and patterns (8.10)." ] },
      run("tree", "every mutant of (n * 2 + 1) > 7", C`Expr rule = new Op(">", new Op("+", new Op("*", new N(), new Num(2)), new Num(1)), new Num(7));
Console.WriteLine($"original: {Show(rule)}");
foreach (Expr m in Mutants(rule))
{
    int kills = Enumerable.Range(0, 10).Count(n => Eval(m, n) != Eval(rule, n));
    Console.WriteLine($"{Show(m)}: {kills} of 10 inputs kill it");
}

// change this node, or change something on the left, or on the right: one thing each time
static IEnumerable<Expr> Mutants(Expr e)
{
    if (e is not Op op) yield break;
    string? other = op.Sign switch { "+" => "-", "*" => "+", ">" => ">=", _ => null };
    if (other is not null) yield return op with { Sign = other };
    foreach (Expr left in Mutants(op.Left)) yield return op with { Left = left };
    foreach (Expr right in Mutants(op.Right)) yield return op with { Right = right };
}

static int Eval(Expr e, int n) => e switch
{
    N => n,
    Num x => x.Value,
    Op { Sign: "+" } o => Eval(o.Left, n) + Eval(o.Right, n),
    Op { Sign: "-" } o => Eval(o.Left, n) - Eval(o.Right, n),
    Op { Sign: "*" } o => Eval(o.Left, n) * Eval(o.Right, n),
    Op { Sign: ">" } o => Eval(o.Left, n) > Eval(o.Right, n) ? 1 : 0,
    Op { Sign: ">=" } o => Eval(o.Left, n) >= Eval(o.Right, n) ? 1 : 0,
    _ => throw new InvalidOperationException()
};

static string Show(Expr e) => e switch
{
    N => "n",
    Num x => $"{x.Value}",
    Op o => $"({Show(o.Left)} {o.Sign} {Show(o.Right)})",
    _ => "?"
};

record Expr;
record N : Expr;
record Num(int Value) : Expr;
record Op(string Sign, Expr Left, Expr Right) : Expr;`),
      { ul: [
        "`with` copies a record with one part changed, so the original tree is never touched.",
        "Each mutant is killed by **one** input in ten: 3 for the first, 4 for the others. All sit right at the boundary, where the answer changes. A number chosen without thought would most likely miss them.",
        "Cost: 200 mutants and 300 tests are 60,000 test runs. A tool cuts this down by running only the tests that **reach** the changed line, which it knows from coverage."
      ] },
      page("Pitfalls"),
      { h: "A mutant that does not compile — CS0019" },
      run("pit-compile", "&& changed to +", C`Console.WriteLine(Free(3, true));

static bool Free(int age, bool helper) => age < 5 + helper;`),
      "*Operator '+' cannot be applied to operands of type 'int' and 'bool'.* The compiler killed it, not your tests, so it is left out of the score. A change must make code that is **wrong but legal**.",
      { h: "Killed by a crash, not by a check — IndexOutOfRangeException" },
      run("pit-crash", "< became <=, and this test checks nothing", C`Test();
Console.WriteLine("green");

static void Test() => Total(new[] { 1, 2, 3 });      // no check at all

static int Total(int[] xs)
{
    int sum = 0;
    for (int i = 0; i <= xs.Length; i++) sum += xs[i];     // was i < xs.Length
    return sum;
}`),
      "The mutant dies, and it looks like a point for the test. Change `+=` to `-=` instead, and the same test stays green. Look at **which** mutants survive in a method, not only at how many die.",
      { h: "Tests that are red already" },
      run("pit-red", "a broken test scores 100%", C`Func<int, bool> tests(Func<int, int> twice) => n => twice(n) == n * 3;     // the test is wrong
Func<int, int> original = n => n * 2;
var mutants = new Func<int, int>[] { n => n + 2, n => n / 2, n => 0 };

Console.WriteLine($"killed {mutants.Count(m => !tests(m)(4))} of {mutants.Length}");
Console.WriteLine($"the original: {(tests(original)(4) ? "green" : "red")}");`),
      "Check the original **first**. A real tool starts with a run on the unchanged code for the same reason. Read what it says about that run before you read the score.",
      { h: "Copying the code's answer to kill a mutant" },
      "The mutant gives 4,000p and the code gives 4,500p, so you write `4500`. But was 4,500 **right**? Look it up in the rules. If it is not, you have found a bug in the code, and the mutant led you to it.",
      { h: "Chasing 100%" },
      "The last few survivors are often equivalent, or change a log message nobody depends on. Read them, decide, and stop. The list of survivors is the point; the score is only its length.",
      page("Choosing"),
      { table: { head: ["", "Coverage", "Mutation testing"], rows: [
        ["Asks", "did a test go there?", "would a test notice?"],
        ["Cost", "one run of the tests", "many runs"],
        ["When", "often", "now and then, on code that matters"],
        ["Blind to", "missing checks", "rules nobody wrote"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 10.10 planted bugs; D5.3 coverage finds the lines nobody reached; D5.2 a generator finds inputs that kill.",
        "**Next:** D5.5 stand-ins in one line; D5B's project, where the tests are yours and the tool is real.",
        "**AQA:** 4.13.1.4: boundary data. Now you can prove that a boundary test earns its place. 4.4.4.6 the halting problem is why a tool needs a time limit, and why it cannot spot every equivalent mutant."
      ] },
      page("Good practice"),
      { ul: [
        "Before you trust a test you have just written, break the code and see it fail. That is mutation testing with one mutant.",
        "Survivor at a comparison: test both sides of the boundary, and the value itself.",
        "If removing a line fails no test, either write the test or remove the line."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *A mutation runner*, *Kill every mutant* and *Make the mutants yourself*." ] },
      page("Quick reference"),
      run("qr", "one method, three mutants, one line each", C`Func<Func<int, bool>, bool> tests = adult => adult(18) && !adult(17);
var versions = new Dictionary<string, Func<int, bool>>
{
    ["age >= 18"] = age => age >= 18,          // the original
    ["age > 18"] = age => age > 18,
    ["age < 18"] = age => age < 18,
    ["true"] = age => true
};
foreach (var (name, version) in versions)
    Console.WriteLine($"{name}: {(tests(version) ? "green" : "red")}");`),
      { ul: [
        "Green on the original, red on every mutant.",
        "A survivor is a missing test: find an input where the answers differ.",
        "Score = (killed + timeout) of (killed + timeout + survived + no coverage).",
        "Equivalent mutant: same answers everywhere. Ignore it, and say why."
      ] },
      { table: { head: ["You see", "Means", "Page"], rows: [
        ["CS0019", "the change made code that is not legal", "Pitfalls"],
        ["everything killed at once", "the tests are red on the original", "Pitfalls"],
        ["a survivor at `>` or `>=`", "no test on the boundary", "Core idea"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`Func<Func<int, bool>, bool> tests = late => late(10) && !late(2);
Console.WriteLine(tests(d => d > 7) ? "green" : "red");
Console.WriteLine(tests(d => d >= 7) ? "green" : "red");
Console.WriteLine(tests(d => d < 7) ? "green" : "red");`, why: "10 and 2 are both far from the boundary, so > and >= agree on them. Turning the comparison round changes both answers.", concepts: ["mutants"] },
        { id: "p2", src: C`Func<int, int> original = n => n > 0 ? n : -n;
Func<int, int> mutant = n => n >= 0 ? n : -n;
int differ = 0;
for (int n = -5; n <= 5; n++)
    if (original(n) != mutant(n)) differ++;
Console.WriteLine(differ == 0 ? "no input tells them apart" : $"{differ} inputs kill it");`, why: "They choose different arms only for 0, and 0 and -0 are the same number. The mutant is equivalent.", concepts: ["equivalent-mutants"] },
        { id: "p3", src: C`int killed = 6, timeout = 1, survived = 2, noCoverage = 1, compileError = 5;
int detected = killed + timeout;
int valid = detected + survived + noCoverage;
Console.WriteLine($"{100 * detected / valid}%");`, why: "Seven detected of ten valid. The five that did not compile are left out.", concepts: ["mutation-score"] }
      ],
      fill: [
        { id: "f1", q: "The mutant is `age > 65`. Fill in the age whose test kills it.", src: C`Func<int, bool> original = age => age >= 65;
Func<int, bool> mutant = age => age > 65;
int age = @@;
Console.WriteLine(original(age) != mutant(age) ? "killed" : "survived");`, out: "killed", answer: "65", concepts: ["killing-mutants"] },
        { id: "f2", q: "Two tests, and the mutant `a || b` survives. Fill the gap with a third test that kills it: the right rule needs **both**.", src: C`Console.WriteLine(Tests((a, b) => a && b) ? "green" : "red");
Console.WriteLine(Tests((a, b) => a || b) ? "green" : "red");

static bool Tests(Func<bool, bool, bool> rule) =>
    rule(true, true) && !rule(false, false) && !rule(@@);`, out: "green\nred", answer: "true, false", concepts: ["killing-mutants"] }
      ],
      bug: [
        { id: "b1", q: "Every mutant must have **one** change. It should print a-b*c, then a+b/c.", src: C`string[] tokens = { "a", "+", "b", "*", "c" };
for (int i = 0; i < tokens.Length; i++)
{
    string other = tokens[i] switch { "+" => "-", "*" => "/", _ => "" };
    if (other == "") continue;
    tokens[i] = other;
    Console.WriteLine(string.Concat(tokens));
}`, out: "a-b*c\na+b/c", fixedText: "prints a-b*c then a+b/c", why: "The change is made in the one array and never undone, so the second mutant has both. Clone the tokens and change the copy.", concepts: ["mutants"] },
        { id: "b2", q: "Nine mutants were killed and three survived. The score should be 75%.", src: C`int killed = 9, survived = 3;
Console.WriteLine($"{killed / (killed + survived) * 100}%");`, out: "75%", fixedText: "prints 75%", why: "9 / 12 in whole numbers is 0. Multiply first: 100 * killed / (killed + survived).", concepts: ["mutation-score"] }
      ]
    },
    flashcards: [
      ["What is a mutant?", "A copy of the code with one small change, made to see whether a test notices."],
      ["A mutant is killed. What happened?", "At least one test failed while the change was in place."],
      ["A mutant survived. What does that show?", "All tests passed on wrong code: a behaviour that nobody checks, or an equivalent mutant."],
      ["How do you find the test that kills a survivor?", "Look for an input where the original and the mutant give different answers, then take the right answer from the rules."],
      ["What is an equivalent mutant?", "A change that gives the same answer for every input. No test can kill it."],
      ["What must be true before you test the mutants?", "All tests pass on the original. A test that is already red kills everything."],
      ["`>=` changed to `>` survives. Which test is missing?", "The one exactly on the boundary: only that value tells the two apart."],
      ["Why does a mutant that never finishes count as killed?", "The tests did notice: they no longer end in the usual time. Tools call it a timeout."],
      ["How is the mutation score worked out?", "Killed plus timeouts, divided by those plus survivors and mutants no test reached."],
      ["Coverage or mutation testing: which finds a test that checks nothing?", "Mutation testing. Coverage only knows that the line ran."],
      ["Which gap can mutation testing not show?", "A rule that was never written: there is no code to change."]
    ],
    quiz: [
      { q: "The mutant `total -= price` (it was `+=`) survives, and the line is covered. What is the likeliest reason?", opts: ["the mutant is an equivalent one", "no test looks at the total", "the tests are red already", "the price is never negative"], ans: 1, why: "The line runs, so the total is wrong in some test. Nothing went red, so nobody compares it with the right answer." },
      { q: "All 40 mutants of a method were killed at the first try. What do you check first?", opts: ["that the tests pass on the original", "that the method has a loop in it", "that the coverage is above 90%", "that each mutant has two changes"], ans: 0, why: "A test that fails on the unchanged code fails on every mutant as well. That gives a perfect score and means nothing." },
      { q: "`for (int i = 0; i < n; i++)` becomes `i != n`, with `n` never negative. Why can no test kill it?", opts: ["loops are not covered by tests", "it throws before any check runs", "i counts up by one and meets n", "the compiler refuses the change"], ans: 2, why: "Starting at 0 and going up in ones, `i` always reaches `n` exactly, so both loops stop at the same moment. The mutant is equivalent." },
      { q: "30 killed, 0 timeouts, 10 survived, 20 with no coverage. What is the mutation score?", opts: ["75%", "50%", "60%", "30%"], ans: 1, why: "30 detected of 60 valid. The 20 that no test reaches count against you; of the reached code alone it would be 30 of 40." },
      { q: "To kill the mutant that gives 4,000, you add a check for the original's answer, 4,500. What have you forgotten?", opts: ["to run the mutant a second time", "to name the test after the mutant", "to delete the mutant afterwards", "to ask the rules what is right"], ans: 3, why: "The original may be the one that is wrong. A test copied from the code only freezes what the code does today." }
    ]
  });
  K.add({ tasks: {
    "D5.4-runner": { lesson: "D5.4", title: "A mutation runner", tier: "core", minutes: 25, concepts: ["mutants", "mutation-score"],
      statement: ["`Mutants.All` holds changed copies of `Grade`. Each line of input is one test: a mark and the word it should give. Write the runner.", "First run the tests on `Mutants.Original`. If any fails, print `red on the original` and stop. Otherwise print each mutant's name with `killed` or `survived`, in the order given, then `score: d of v`.", "A mutant is killed when a test gives another word **or throws**."],
      starter: C`var tests = new List<(int Mark, string Want)>();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    tests.Add((int.Parse(p[0]), p[1]));
}

static class Mutants
{
    public static string Original(int mark) => mark >= 70 ? "high" : mark >= 40 ? "pass" : "fail";

    public static readonly Dictionary<string, Func<int, string>> All = new()
    {
        ["mark > 70"] = mark => mark > 70 ? "high" : mark >= 40 ? "pass" : "fail",
        ["mark > 40"] = mark => mark >= 70 ? "high" : mark > 40 ? "pass" : "fail",
        ["mark < 40"] = mark => mark >= 70 ? "high" : mark < 40 ? "pass" : "fail",
        ["no word"] = mark => mark >= 70 ? "high" : mark >= 40 ? "pass" : throw new InvalidOperationException()
    };
}`,
      examples: [{ stdin: "80 high\n55 pass", out: "mark > 70: survived\nmark > 40: survived\nmark < 40: killed\nno word: survived\nscore: 1 of 4" }, { stdin: "80 pass", out: "red on the original" }],
      hidden: [{ stdin: "70 high\n40 pass\n39 fail", out: "mark > 70: killed\nmark > 40: killed\nmark < 40: killed\nno word: killed\nscore: 4 of 4" }, { stdin: "", out: "mark > 70: survived\nmark > 40: survived\nmark < 40: survived\nno word: survived\nscore: 0 of 4" }, { stdin: "10 fail\n70 high", out: "mark > 70: killed\nmark > 40: survived\nmark < 40: killed\nno word: killed\nscore: 3 of 4" }, { stdin: "70 high\n40 fail", out: "red on the original" }],
      rules: [uses(/try[\s\S]*catch/, "A mutant that throws is killed: catch it.", "catch"), uses(/Mutants\.All[\s\S]*static class Mutants/, "Go through Mutants.All.", "all"), uses(/Original[\s\S]*static class Mutants/, "Run the tests on the original first.", "first")],
      hints: ["Write bool Green(Func<int, string> grade): true when every test gives the word it wants. Put a try round it, and answer false in the catch.", "if (!Green(Mutants.Original)) { Console.WriteLine(\"red on the original\"); return; }", "Then foreach (var (name, mutant) in Mutants.All): Green(mutant) means survived. Count the others."],
      answer: C`var tests = new List<(int Mark, string Want)>();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    tests.Add((int.Parse(p[0]), p[1]));
}

if (!Green(Mutants.Original))
{
    Console.WriteLine("red on the original");
    return;
}
int killed = 0;
foreach (var (name, mutant) in Mutants.All)
{
    bool survived = Green(mutant);
    if (!survived) killed++;
    Console.WriteLine($"{name}: {(survived ? "survived" : "killed")}");
}
Console.WriteLine($"score: {killed} of {Mutants.All.Count}");

bool Green(Func<int, string> grade)
{
    try { return tests.All(t => grade(t.Mark) == t.Want); }
    catch (Exception) { return false; }
}

static class Mutants
{
    public static string Original(int mark) => mark >= 70 ? "high" : mark >= 40 ? "pass" : "fail";

    public static readonly Dictionary<string, Func<int, string>> All = new()
    {
        ["mark > 70"] = mark => mark > 70 ? "high" : mark >= 40 ? "pass" : "fail",
        ["mark > 40"] = mark => mark >= 70 ? "high" : mark > 40 ? "pass" : "fail",
        ["mark < 40"] = mark => mark >= 70 ? "high" : mark < 40 ? "pass" : "fail",
        ["no word"] = mark => mark >= 70 ? "high" : mark >= 40 ? "pass" : throw new InvalidOperationException()
    };
}` },
    "D5.4-kill": { lesson: "D5.4", title: "Kill every mutant", tier: "core", minutes: 25, concepts: ["killing-mutants"],
      statement: ["A password is good when it has **8 to 20** characters, holds at least one digit and at least one capital letter, and has no space.", "Write `Tests(good)`: it must be green for the right version and red for each mutant. The program reads version names and prints what your tests say. The names tell you nothing about the change: read `Good`, and think about what each part of it needs.", "Every check calls `good` with a password of yours. Change only `Tests`."],
      starter: C`foreach (string name in (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries))
    Console.WriteLine($"{name}: {(Tests(s => Good(name, s)) ? "green" : "red")}");

static bool Tests(Func<string, bool> good) =>
    good("Secret42pw") &&
    !good("cat");

static bool Good(string version, string s)
{
    bool shortest = version == "m1" ? s.Length > 8 : version == "m2" ? s.Length >= 7 : s.Length >= 8;
    bool longest = version == "m3" ? s.Length < 20 : version == "m4" || s.Length <= 20;
    bool digit = version == "m5" || s.Any(char.IsDigit);
    bool capital = version == "m6" || (version == "m7" ? s.Any(char.IsLetter) : s.Any(char.IsUpper));
    bool space = version != "m8" && s.Contains(' ');
    if (version == "m9") return shortest && longest && (digit || capital) && !space;
    return shortest && longest && digit && capital && !space;
}`,
      examples: [{ stdin: "right m9", out: "right: green\nm9: red" }],
      hidden: [{ stdin: "m1 m2 right", out: "m1: red\nm2: red\nright: green" }, { stdin: "m3 m4", out: "m3: red\nm4: red" }, { stdin: "m5 m6 m7 right", out: "m5: red\nm6: red\nm7: red\nright: green" }, { stdin: "m8", out: "m8: red" }],
      rules: [{ id: "good", test: function (s) { var m = /static bool Tests[\s\S]*?static bool Good/.exec(s); return !!m && /good\s*\(|\(\s*good\s*\)/.test(m[0]) && !/Good\s*\(\s*"/.test(m[0]); }, msg: "Tests may only ask good(…) about passwords." }],
      hints: ["Four lengths matter: 7 and 8, 20 and 21. All four passwords should be fine in every other way.", "For each other part, take a good password and break only that part: no digit; no capital; one space.", "\"Abcdef12\" has 8 characters. \"Abcdefghijklmnopqr12\" has 20."],
      answer: C`foreach (string name in (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries))
    Console.WriteLine($"{name}: {(Tests(s => Good(name, s)) ? "green" : "red")}");

static bool Tests(Func<string, bool> good) =>
    good("Abcdef12") &&
    !good("Abcde12") &&
    good("Abcdefghijklmnopqr12") &&
    !good("Abcdefghijklmnopqrs12") &&
    !good("Abcdefgh") &&
    !good("abcdef12") &&
    !good("Abcde 12");

static bool Good(string version, string s)
{
    bool shortest = version == "m1" ? s.Length > 8 : version == "m2" ? s.Length >= 7 : s.Length >= 8;
    bool longest = version == "m3" ? s.Length < 20 : version == "m4" || s.Length <= 20;
    bool digit = version == "m5" || s.Any(char.IsDigit);
    bool capital = version == "m6" || (version == "m7" ? s.Any(char.IsLetter) : s.Any(char.IsUpper));
    bool space = version != "m8" && s.Contains(' ');
    if (version == "m9") return shortest && longest && (digit || capital) && !space;
    return shortest && longest && digit && capital && !space;
}` },
    "D5.4-make": { lesson: "D5.4", title: "Make the mutants yourself", tier: "stretch", minutes: 30, concepts: ["mutants", "killing-mutants", "equivalent-mutants"],
      statement: ["The input is a rule about `n`, its tokens separated by spaces: `n > 5 && n < 9`. The starter's `Eval` works out whether it is true for a number.", "Make every mutant, left to right, by changing **one** operator: `>` and `>=` swap, `<` and `<=` swap, `==` and `!=` swap, `&&` and `||` swap.", "For each, print the mutant and the smallest `n` from 0 to 20 that kills it: `n >= 5 && n < 9: killed by 5`. If none does, print `: nothing from 0 to 20 kills it`."],
      starter: C`string[] rule = (Console.ReadLine() ?? "").Split(' ');

// a rule is comparisons joined by && and ||; && binds first
static bool Eval(string[] rule, int n) =>
    string.Join(" ", rule).Split(" || ").Any(part => part.Split(" && ").All(c => Compare(c.Split(' '), n)));

static bool Compare(string[] c, int n)
{
    int x = int.Parse(c[2]);
    return c[1] switch
    {
        ">" => n > x, ">=" => n >= x, "<" => n < x, "<=" => n <= x, "==" => n == x, "!=" => n != x,
        _ => throw new FormatException(c[1])
    };
}`,
      examples: [{ stdin: "n > 5 && n < 9", out: "n >= 5 && n < 9: killed by 5\nn > 5 || n < 9: killed by 0\nn > 5 && n <= 9: killed by 9" }],
      hidden: [{ stdin: "n > 5 && n > 3", out: "n >= 5 && n > 3: killed by 5\nn > 5 || n > 3: killed by 4\nn > 5 && n >= 3: nothing from 0 to 20 kills it" }, { stdin: "n == 30", out: "n != 30: killed by 0" }, { stdin: "n <= 4 || n >= 10 && n != 12", out: "n < 4 || n >= 10 && n != 12: killed by 4\nn <= 4 && n >= 10 && n != 12: killed by 0\nn <= 4 || n > 10 && n != 12: killed by 10\nn <= 4 || n >= 10 || n != 12: killed by 5\nn <= 4 || n >= 10 && n == 12: killed by 10" }, { stdin: "n >= 25", out: "n > 25: nothing from 0 to 20 kills it" }],
      rules: [uses(/Eval\s*\([\s\S]*Eval\s*\([\s\S]*static bool Eval/, "Compare Eval of the rule with Eval of the mutant.", "eval")],
      hints: ["A Dictionary<string, string> holds the swaps, both ways round. A token that is not in it is left alone.", "For each token in the dictionary: copy the array, var mutant = (string[])rule.Clone(); and change that one place.", "Then for n from 0 to 20: the first n where Eval(rule, n) != Eval(mutant, n) kills it."],
      answer: C`string[] rule = (Console.ReadLine() ?? "").Split(' ');
var swaps = new Dictionary<string, string>
{
    [">"] = ">=", [">="] = ">", ["<"] = "<=", ["<="] = "<", ["=="] = "!=", ["!="] = "==", ["&&"] = "||", ["||"] = "&&"
};
for (int i = 0; i < rule.Length; i++)
{
    if (!swaps.TryGetValue(rule[i], out string? other)) continue;
    var mutant = (string[])rule.Clone();
    mutant[i] = other;
    int killer = Enumerable.Range(0, 21).FirstOrDefault(n => Eval(rule, n) != Eval(mutant, n), -1);
    Console.WriteLine($"{string.Join(" ", mutant)}: {(killer < 0 ? "nothing from 0 to 20 kills it" : $"killed by {killer}")}");
}

// a rule is comparisons joined by && and ||; && binds first
static bool Eval(string[] rule, int n) =>
    string.Join(" ", rule).Split(" || ").Any(part => part.Split(" && ").All(c => Compare(c.Split(' '), n)));

static bool Compare(string[] c, int n)
{
    int x = int.Parse(c[2]);
    return c[1] switch
    {
        ">" => n > x, ">=" => n >= x, "<" => n < x, "<=" => n <= x, "==" => n == x, "!=" => n != x,
        _ => throw new FormatException(c[1])
    };
}` }
  }, cards: {
    "uD54-mutant": { title: "Killed or survived?", lesson: "D5.4", concepts: ["mutants"], kind: "predict",
      vary: function (r, n) {
        var e = 5 + r(30), on = n % 2 === 0, up = r(2) === 0;
        var t = on ? [e, e - 1 - r(3)] : [e + 1 + r(5), e - 1 - r(3)];
        return { prompt: "The first rule is the original. What does this print?", label: on ? "a test on the boundary" : "tests either side of it", params: [],
          src: "Func<Func<int, bool>, bool> tests = rule => rule(" + t[0] + ") && !rule(" + t[1] + ");\nvar versions = new Func<int, bool>[] { n => n >= " + e + ", n => n > " + e + ", n => " + (up ? "n < " + e : "true") + " };\nforeach (var v in versions) Console.Write(tests(v) ? \"green \" : \"red \");\nConsole.WriteLine();",
          hint: "Put both numbers into each rule. It is green only when the first gives true and the second gives false." };
      } },
    "uD54-kill": { title: "Kill four mutants", lesson: "D5.4", concepts: ["killing-mutants"], kind: "write",
      vary: function (r, n) {
        var lo = 3 + r(10), hi = lo + 5 + r(20), what = pick(r, ["a team's size", "a room's guests", "a child's age"]);
        var head = "string version = Console.ReadLine() ?? \"\";\nConsole.WriteLine(Tests(n => Rule(version, n)) ? \"green\" : \"red\");\n\n";
        var tail = "\nstatic bool Rule(string version, int n) => version switch\n{\n    \"m1\" => n > " + lo + " && n <= " + hi + ",\n    \"m2\" => n >= " + lo + " && n < " + hi + ",\n    \"m3\" => n >= " + lo + " || n <= " + hi + ",\n    \"m4\" => n >= " + (lo - 1) + " && n <= " + (hi + 1) + ",\n    _ => n >= " + lo + " && n <= " + hi + "\n};";
        return { prompt: "The rule: " + what + " is from " + lo + " to " + hi + ", both included. Write `Tests(rule)`: green for the right version, red for all four mutants.",
          label: lo + " to " + hi, params: [String(lo), String(hi)],
          starter: head + "static bool Tests(Func<int, bool> rule) => rule(" + (lo + 2) + ");\n" + tail,
          cases: [{ stdin: "right", out: "green" }, { stdin: "m1", out: "red" }, { stdin: "m2", out: "red" }, { stdin: "m3", out: "red" }, { stdin: "m4", out: "red" }],
          rules: [{ id: "rule", test: function (s) { return !/version|Rule\s*\(/.test((/static bool Tests[\s\S]*?(?=static bool Rule)/.exec(s) || [""])[0]); }, msg: "Tests may only ask rule(…) about numbers." }],
          hint: "Both ends, and the number just outside each end.",
          answer: head + "static bool Tests(Func<int, bool> rule) =>\n    rule(" + lo + ") && rule(" + hi + ") && !rule(" + (lo - 1) + ") && !rule(" + (hi + 1) + ");\n" + tail };
      } },
    "uD54-equal": { title: "Can any test kill it?", lesson: "D5.4", concepts: ["equivalent-mutants"], kind: "predict",
      vary: function (r, n) {
        var k = 2 + r(6), P = [
          ["Math.Max(n, " + k + ")", "n >= " + k + " ? n : " + k, "a maximum"],
          ["n > " + k + " ? 1 : 0", "n >= " + k + " ? 1 : 0", "a boundary"],
          ["n < " + k + " ? " + k + " : n", "n <= " + k + " ? " + k + " : n", "a lower limit"],
          ["n % " + k + " == 0 ? 1 : 0", "n % " + k + " <= 0 ? 1 : 0", "a remainder"],
          ["n * " + k, "n + " + k, "times and plus"]
        ][n % 5];
        return { prompt: "What does this print?", label: P[2], params: [],
          src: "Func<int, int> original = n => " + P[0] + ";\nFunc<int, int> mutant = n => " + P[1] + ";\nstring answer = \"equivalent from 0 to 9\";\nfor (int n = 9; n >= 0; n--)\n    if (original(n) != mutant(n)) answer = $\"killed by {n}\";\nConsole.WriteLine(answer);",
          hint: "The loop goes down, so the smallest killer is kept. Try the value where the two choose different arms: do the arms give different answers there?" };
      } },
    "uD54-score": { title: "Work out the score", lesson: "D5.4", concepts: ["mutation-score"], kind: "predict",
      vary: function (r, n) {
        var valid = pick(r, [10, 20, 50]), det = Math.floor(valid * (4 + r(5)) / 10), t = 1 + r(2), un = valid - det, none = n % 2 ? 0 : 1 + r(un - 1 || 1), err = 1 + r(6);
        if (none > un) none = un;
        return { prompt: "What does this print?", label: none ? "some code no test reaches" : "every mutant was reached", params: [],
          src: "int killed = " + (det - t) + ", timeout = " + t + ", survived = " + (un - none) + ", noCoverage = " + none + ", compileError = " + err + ";\nint detected = killed + timeout;\nint valid = detected + survived + noCoverage;\nConsole.WriteLine($\"{detected} of {valid}: {100 * detected / valid}%\");",
          hint: "Timeouts count as detected. Survivors and mutants no test reached count against you. Those that did not compile are left out." };
      } }
  } });
})();

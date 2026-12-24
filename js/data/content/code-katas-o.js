/* Kurenai OS — data/content/code-katas-o.js
   Code · the katas bank, units 7–9, 11 and 12 (24 December 2026).
   Registered through KOS_CODE.add({ katas: … }) (js/data/code.js); loads with
   content-code and never in the boot index. The answers run on the full C#
   runtime (.NET WebAssembly) and agree with .NET byte for byte
   (tools/cs_diff.mjs). The same shape and rules as code-katas.js. */
(function () {
  "use strict";
  var K = window.KOS_CODE;

  /* ---- source rules (the helpers of code-katas.js): the learner's code with
     comments, plain strings and char literals blanked, so a word in a message
     never counts (an interpolated string keeps its holes: they are code) ---- */
  function bare(s) {
    return String(s || "").replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, " ")
      .replace(/(\$@|@\$|\$|@)?"(?:[^"\\\n]|\\.)*"/g, function (m, p) { return p && p.indexOf("$") >= 0 ? m : '""'; })
      .replace(/'(?:[^'\\\n]|\\.)'/g, "' '");
  }
  function count(s, re) { return (bare(s).match(re) || []).length; }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(bare(s)); }, msg: msg }; }
  function bans(re, msg, id) { return { id: id || "bans", test: function (s) { return !re.test(bare(s)); }, msg: msg }; }
  function atMost(re, n, msg, id) { return { id: id || "at-most", test: function (s) { return count(s, re) <= n; }, msg: msg }; }
  /* loops written: for, foreach, while (a do…while counts once, by its while) */
  function loops(n, msg) { return atMost(/\b(for|foreach|while)\s*\(/g, n, msg || "Use no more than " + n + " loop" + (n === 1 ? "" : "s") + ".", "loops"); }
  /* a public field, or a property anyone may set ({ get; private set; } and { get; init; } are fine) */
  var OPEN = /\bpublic\s+(?!class\b|record\b|enum\b|struct\b|interface\b|const\b|static\b|readonly\b|event\b)[\w<>?\[\],.]+\s+\w+\s*(?:;|=(?!>)|\{\s*(?:get\s*(?:;|=>[^;]*;)\s*)?set\b)/;
  function closed(msg) { return bans(OPEN, msg, "closed"); }

  K.add({ katas: {

    /* ================================================================
       Unit 7 · Classes and objects
       ================================================================ */
    "k-u7-meter": { unit: "U7", lesson: "7.3", kind: "refactor", title: "Let the meter say no", tier: "core", minutes: 25,
      concepts: ["encapsulation", "properties"], requires: ["fields-methods", "class-object"],
      statement: ["A shared house pays for its electricity with a prepay meter. `pay A` puts £A on it and `use A` takes £A off. An amount of zero or less is refused, and so is any use that would take the credit below −£5.00, the most the meter will lend. The starter works, but the class only holds numbers: all the rules sit in the program, where the next program to use a `Meter` would have to copy them. Refactor it:", { ol: [
        "Keep the output exactly the same.",
        "Everyone may read `Credit`, `Paid` and `Used`, but only the `Meter` itself may change them.",
        "Move the rules into two methods of `Meter`, `bool TryPay(decimal amount)` and `bool TryUse(decimal amount)`. Each changes the meter and returns true, or changes nothing and returns false.",
        "Give `Meter` a computed `bool OnLoan`, true while the credit is below zero, and use it for the last line."
      ] }],
      starter: `var meter = new Meter();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    decimal amount = decimal.Parse(p[1]);
    if (p[0] == "pay")
    {
        if (amount > 0)
        {
            meter.Credit += amount;
            meter.Paid += amount;
            Console.WriteLine($"credit {meter.Credit:F2}");
        }
        else Console.WriteLine("refused");
    }
    else
    {
        if (amount > 0 && meter.Credit - amount >= -5m)
        {
            meter.Credit -= amount;
            meter.Used += amount;
            Console.WriteLine($"credit {meter.Credit:F2}");
        }
        else Console.WriteLine("refused");
    }
}
Console.WriteLine($"paid {meter.Paid:F2}, used {meter.Used:F2}, credit {meter.Credit:F2}");
Console.WriteLine(meter.Credit < 0 ? "on loan" : "in credit");

class Meter
{
    public decimal Credit;
    public decimal Paid;
    public decimal Used;
}
`,
      examples: [{ stdin: "pay 10\nuse 12.50\nuse 3\npay 5", out: "credit 10.00\ncredit -2.50\nrefused\ncredit 2.50\npaid 15.00, used 12.50, credit 2.50\nin credit" }, { stdin: "use 1.20\npay 0", out: "credit -1.20\nrefused\npaid 0.00, used 1.20, credit -1.20\non loan" }],
      hidden: [{ stdin: "", out: "paid 0.00, used 0.00, credit 0.00\nin credit" }, { stdin: "use 5\nuse 0.01\npay 5\nuse 5.01", out: "credit -5.00\nrefused\ncredit 0.00\nrefused\npaid 5.00, used 5.00, credit 0.00\nin credit" }, { stdin: "pay -3\nuse -3\nuse 0\npay 0.05", out: "refused\nrefused\nrefused\ncredit 0.05\npaid 0.05, used 0.00, credit 0.05\nin credit" }, { stdin: "pay 20\nuse 7.35\nuse 7.35\nuse 7.35\nuse 7.35", out: "credit 20.00\ncredit 12.65\ncredit 5.30\ncredit -2.05\nrefused\npaid 20.00, used 22.05, credit -2.05\non loan" }],
      rules: [closed("Only Meter may change its numbers: no public field and no public set."),
        uses(/\bbool\s+TryPay\s*\(/, "Give Meter a method bool TryPay(decimal amount).", "try-pay"),
        uses(/\bbool\s+TryUse\s*\(/, "Give Meter a method bool TryUse(decimal amount).", "try-use"),
        uses(/\bbool\s+OnLoan\b/, "Give Meter a computed property bool OnLoan.", "on-loan")],
      hints: ["Start in the class: turn each field into a property such as { get; private set; }. The compiler then points at every line of the program that breaks the new rule.",
        "Each Try method tests first and leaves early: if the amount is not allowed, return false before anything changes. Then change both numbers and return true.",
        "public bool TryUse(decimal amount) { if (amount <= 0 || Credit - amount < -5m) return false; Credit -= amount; Used += amount; return true; } — and the program only picks a method: bool ok = p[0] == \"pay\" ? meter.TryPay(amount) : meter.TryUse(amount);"],
      answer: `var meter = new Meter();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    decimal amount = decimal.Parse(p[1]);
    bool ok = p[0] == "pay" ? meter.TryPay(amount) : meter.TryUse(amount);
    Console.WriteLine(ok ? $"credit {meter.Credit:F2}" : "refused");
}
Console.WriteLine($"paid {meter.Paid:F2}, used {meter.Used:F2}, credit {meter.Credit:F2}");
Console.WriteLine(meter.OnLoan ? "on loan" : "in credit");

class Meter
{
    private const decimal Loan = 5m;
    public decimal Credit { get; private set; }
    public decimal Paid { get; private set; }
    public decimal Used { get; private set; }
    public bool OnLoan => Credit < 0;

    public bool TryPay(decimal amount)
    {
        if (amount <= 0) return false;
        Credit += amount;
        Paid += amount;
        return true;
    }

    public bool TryUse(decimal amount)
    {
        if (amount <= 0 || Credit - amount < -Loan) return false;
        Credit -= amount;
        Used += amount;
        return true;
    }
}` },

    "k-u7-cloakroom": { unit: "U7", lesson: "7.8", kind: "algorithm", title: "The cloakroom", tier: "core", minutes: 25,
      concepts: ["nullable-ops", "nullable-why"], requires: ["class-object", "ctor", "encapsulation"],
      statement: ["A village hall has a row of numbered pegs for coats. The first line is the number of pegs (1 or more). Then comes one command a line until the end. Write a class `Cloakroom` whose pegs are a private array of `string?`, where null means an empty peg:", { ol: [
        "`in NAME` hangs the coat on the empty peg with the lowest number (pegs count from 1). Print `NAME: peg P`, or `NAME: full` when no peg is empty.",
        "`out P` gives back the coat on peg P and leaves the peg empty. Print `peg P: NAME`, or `peg P: empty` when nothing hangs there, or `no peg P` when the row has no peg of that number.",
        "At the end print the coats still hanging, in peg order, as `left: 1 Ada, 3 Kai`, or `left: none`."
      ] }],
      starter: `int size = int.Parse(Console.ReadLine() ?? "0");
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
}

class Cloakroom
{
}
`,
      examples: [{ stdin: "3\nin Ada\nin Bea\nout 1\nin Kai\nin Lin", out: "Ada: peg 1\nBea: peg 2\npeg 1: Ada\nKai: peg 1\nLin: peg 3\nleft: 1 Kai, 2 Bea, 3 Lin" }, { stdin: "1\nin Ada\nin Bea\nout 2\nout 1\nout 1", out: "Ada: peg 1\nBea: full\nno peg 2\npeg 1: Ada\npeg 1: empty\nleft: none" }],
      hidden: [{ stdin: "4", out: "left: none" }, { stdin: "2\nout 0\nout -1\nout 2\nout 3\nin Sam\nin Sam\nin Sam", out: "no peg 0\nno peg -1\npeg 2: empty\nno peg 3\nSam: peg 1\nSam: peg 2\nSam: full\nleft: 1 Sam, 2 Sam" }, { stdin: "3\nin A\nin B\nin C\nout 2\nout 3\nin D", out: "A: peg 1\nB: peg 2\nC: peg 3\npeg 2: B\npeg 3: C\nD: peg 2\nleft: 1 A, 2 D" }, { stdin: "3\nin A\nin B\nin C\nin D\nout 1\nout 2\nin D\nout 1\nin E\nout 3", out: "A: peg 1\nB: peg 2\nC: peg 3\nD: full\npeg 1: A\npeg 2: B\nD: peg 1\npeg 1: D\nE: peg 1\npeg 3: C\nleft: 1 E" }],
      rules: [uses(/\bstring\s*\?\s*\[/, "Keep the pegs in an array of string?.", "nullable-array"), closed("Keep the pegs private: no public field and no public set.")],
      hints: ["new string?[size] starts with every place null: a row of empty pegs. Peg P is place P - 1.",
        "Hang walks the pegs and stops at the first null; if the walk ends, the row is full. A result such as int? says peg or no peg.",
        "TakeBack(int peg) { string? name = pegs[peg - 1]; pegs[peg - 1] = null; return name; } — and the program prints cloaks.TakeBack(n) ?? \"empty\", after asking whether the row has that peg."],
      answer: `var cloaks = new Cloakroom(int.Parse(Console.ReadLine() ?? "0"));
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    if (p[0] == "in")
    {
        int? peg = cloaks.Hang(p[1]);
        Console.WriteLine(peg is null ? $"{p[1]}: full" : $"{p[1]}: peg {peg}");
    }
    else
    {
        int peg = int.Parse(p[1]);
        if (!cloaks.HasPeg(peg)) Console.WriteLine($"no peg {peg}");
        else Console.WriteLine($"peg {peg}: {cloaks.TakeBack(peg) ?? "empty"}");
    }
}
Console.WriteLine($"left: {cloaks.Left()}");

class Cloakroom
{
    private readonly string?[] pegs;
    public Cloakroom(int size) => pegs = new string?[size];

    public bool HasPeg(int peg) => peg >= 1 && peg <= pegs.Length;

    public int? Hang(string name)
    {
        for (int i = 0; i < pegs.Length; i++)
        {
            if (pegs[i] is not null) continue;
            pegs[i] = name;
            return i + 1;
        }
        return null;
    }

    public string? TakeBack(int peg)
    {
        string? name = pegs[peg - 1];
        pegs[peg - 1] = null;
        return name;
    }

    public string Left()
    {
        var left = new List<string>();
        for (int i = 0; i < pegs.Length; i++)
        {
            if (pegs[i] is not null) left.Add($"{i + 1} {pegs[i]}");
        }
        return left.Count == 0 ? "none" : string.Join(", ", left);
    }
}` },

    "k-u7-rota": { unit: "U7", lesson: "7.9", kind: "algorithm", title: "The charity shop rota", tier: "stretch", minutes: 30,
      concepts: ["flags", "enums"], requires: ["class-object", "ctor", "properties"],
      statement: ["Volunteers at a charity shop say which days they can come in. Each line until the end is `NAME DAY DAY …`, where a day is one of `Mon Tue Wed Thu Fri Sat Sun`, or `Weekend` for Sat and Sun together, in capitals or small letters. Keep each person's days in ONE value of a `[Flags]` enum:", { ol: [
        "A name that comes again adds its days to those already given. A word that is not a day prints `unknown day WORD`, with the word as typed, and is skipped. Such a word is always made of letters and is never `none`.",
        "After the last line print seven lines, `Mon` to `Sun`, each with the people who can come that day in the order their names first appeared: `Mon: Ada, Bea`, or `Mon: nobody`.",
        "Last print `whole weekend: ` and the people who can come on BOTH Sat and Sun, in the same order, or `whole weekend: nobody`."
      ] }],
      starter: `string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
}

[Flags]
enum Days { None = 0 }
`,
      examples: [{ stdin: "Ada Mon Wed\nBea weekend mon\nKai Sat", out: "Mon: Ada, Bea\nTue: nobody\nWed: Ada\nThu: nobody\nFri: nobody\nSat: Bea, Kai\nSun: Bea\nwhole weekend: Bea" }, { stdin: "Ada Tues Fri\nBea fri\nAda FRI Sun", out: "unknown day Tues\nMon: nobody\nTue: nobody\nWed: nobody\nThu: nobody\nFri: Ada, Bea\nSat: nobody\nSun: Ada\nwhole weekend: nobody" }],
      hidden: [{ stdin: "", out: "Mon: nobody\nTue: nobody\nWed: nobody\nThu: nobody\nFri: nobody\nSat: nobody\nSun: nobody\nwhole weekend: nobody" }, { stdin: "Zed Sun\nAda Sat\nZed Thu Sat\nBo Weekend Weekend Sat", out: "Mon: nobody\nTue: nobody\nWed: nobody\nThu: Zed\nFri: nobody\nSat: Zed, Ada, Bo\nSun: Zed, Bo\nwhole weekend: Zed, Bo" }, { stdin: "Ada\nBea Mon Tue Wed Thu Fri Sat Sun\nCy never\nCy Tue", out: "unknown day never\nMon: Bea\nTue: Bea, Cy\nWed: Bea\nThu: Bea\nFri: Bea\nSat: Bea\nSun: Bea\nwhole weekend: Bea" }, { stdin: "Ed Mon Mon Tue\nFi Wed Wed\nEd Mon", out: "Mon: Ed\nTue: Ed\nWed: Fi\nThu: nobody\nFri: nobody\nSat: nobody\nSun: nobody\nwhole weekend: nobody" }],
      rules: [uses(/\[\s*Flags\s*\]/, "Declare the days as a [Flags] enum.", "flags"), uses(/\|/, "Put days together with |.", "or")],
      hints: ["Each day needs a bit of its own: Mon = 1, Tue = 2, Wed = 4, up to Sun = 64. Weekend is not a new bit: Weekend = Sat | Sun.",
        "Enum.TryParse<Days>(word, true, out var d) reads a day in any case and says when the word is none of them. Add it to a person with |=, which is harmless if they have it already.",
        "HasFlag(Days.Weekend) is true only when both bits are set, so the last line is the same test as the other seven. Loop over your own array of the seven days: Enum.GetValues would also give None and Weekend."],
      answer: `var people = new List<Volunteer>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    Volunteer? who = people.Find(v => v.Name == p[0]);
    if (who is null)
    {
        who = new Volunteer(p[0]);
        people.Add(who);
    }
    for (int i = 1; i < p.Length; i++)
    {
        if (Enum.TryParse<Days>(p[i], true, out var d)) who.CanCome(d);
        else Console.WriteLine($"unknown day {p[i]}");
    }
}
var week = new[] { Days.Mon, Days.Tue, Days.Wed, Days.Thu, Days.Fri, Days.Sat, Days.Sun };
foreach (var day in week) Console.WriteLine($"{day}: {Who(day)}");
Console.WriteLine($"whole weekend: {Who(Days.Weekend)}");

string Who(Days days)
{
    var names = new List<string>();
    foreach (var v in people)
    {
        if (v.Free.HasFlag(days)) names.Add(v.Name);
    }
    return names.Count == 0 ? "nobody" : string.Join(", ", names);
}

class Volunteer
{
    public string Name { get; }
    public Days Free { get; private set; }
    public Volunteer(string name) => Name = name;
    public void CanCome(Days days) => Free |= days;
}

[Flags]
enum Days
{
    None = 0, Mon = 1, Tue = 2, Wed = 4, Thu = 8, Fri = 16, Sat = 32, Sun = 64,
    Weekend = Sat | Sun
}` },

    "k-u7-lift": { unit: "U7", lesson: "7.10", kind: "algorithm", title: "The car park lift", tier: "core", minutes: 25,
      concepts: ["model-state", "enums"], requires: ["encapsulation", "ctor", "properties"],
      statement: ["Model the lift of a car park with floors 0 to T. The first line is T (1 or more). Then comes one command a line until the end. The lift starts at floor 0 with its doors closed:", { ol: [
        "Write a class `Lift` that holds the floor, the doors (an `enum Doors { Closed, Open }`) and the number of floors travelled. The program may read them, but only the lift's own methods change them.",
        "`open` prints `doors open`, or `already open`. `close` prints `doors closed`, or `already closed`.",
        "`go F` prints the first of these that is true: `close the doors first` when the doors are open; `no floor F` when F is not from 0 to T; `already at F`; otherwise the lift moves and it prints `up to F` or `down to F`.",
        "At the end print `floor F, doors open, N travelled` (or `doors closed`), where N counts every floor moved, up and down."
      ] }],
      starter: `int top = int.Parse(Console.ReadLine() ?? "1");
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
}

class Lift
{
}

enum Doors { Closed, Open }
`,
      examples: [{ stdin: "5\ngo 3\nopen\ngo 1\nclose\ngo 1", out: "up to 3\ndoors open\nclose the doors first\ndoors closed\ndown to 1\nfloor 1, doors closed, 5 travelled" }, { stdin: "2\ngo 3\ngo 0\nclose\nopen\nopen", out: "no floor 3\nalready at 0\nalready closed\ndoors open\nalready open\nfloor 0, doors open, 0 travelled" }],
      hidden: [{ stdin: "1", out: "floor 0, doors closed, 0 travelled" }, { stdin: "4\ngo 4\ngo -1\ngo 4\ngo 0\ngo 2", out: "up to 4\nno floor -1\nalready at 4\ndown to 0\nup to 2\nfloor 2, doors closed, 10 travelled" }, { stdin: "3\nopen\ngo 9\ngo 0\nclose\ngo 9", out: "doors open\nclose the doors first\nclose the doors first\ndoors closed\nno floor 9\nfloor 0, doors closed, 0 travelled" }, { stdin: "10\ngo 10\ngo 11\nopen\nclose\ngo 9\ngo 10", out: "up to 10\nno floor 11\ndoors open\ndoors closed\ndown to 9\nup to 10\nfloor 10, doors closed, 12 travelled" }],
      rules: [uses(/\benum\s+Doors\b/, "Declare enum Doors for the doors.", "enum"), closed("Only the lift's own methods may change it: no public field and no public set.")],
      hints: ["The lift needs T from its constructor, and three properties with a private set: Floor, Doors and Travelled.",
        "Write one method per command that tests, changes the lift and returns the text to print. In Go, the tests come in the order of the statement, and each one returns at once.",
        "string Go(int f) { if (Doors == Doors.Open) return \"close the doors first\"; if (f < 0 || f > top) return $\"no floor {f}\"; if (f == Floor) return $\"already at {f}\"; … } — then add Math.Abs(f - Floor) to Travelled BEFORE you change Floor."],
      answer: `var lift = new Lift(int.Parse(Console.ReadLine() ?? "1"));
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    Console.WriteLine(p[0] switch
    {
        "open" => lift.Open(),
        "close" => lift.Close(),
        _ => lift.Go(int.Parse(p[1]))
    });
}
string doors = lift.Doors == Doors.Open ? "open" : "closed";
Console.WriteLine($"floor {lift.Floor}, doors {doors}, {lift.Travelled} travelled");

class Lift
{
    private readonly int top;
    public int Floor { get; private set; }
    public Doors Doors { get; private set; } = Doors.Closed;
    public int Travelled { get; private set; }
    public Lift(int top) => this.top = top;

    public string Open()
    {
        if (Doors == Doors.Open) return "already open";
        Doors = Doors.Open;
        return "doors open";
    }

    public string Close()
    {
        if (Doors == Doors.Closed) return "already closed";
        Doors = Doors.Closed;
        return "doors closed";
    }

    public string Go(int floor)
    {
        if (Doors == Doors.Open) return "close the doors first";
        if (floor < 0 || floor > top) return $"no floor {floor}";
        if (floor == Floor) return $"already at {floor}";
        string way = floor > Floor ? "up" : "down";
        Travelled += Math.Abs(floor - Floor);
        Floor = floor;
        return $"{way} to {floor}";
    }
}

enum Doors { Closed, Open }` },

    /* ================================================================
       Unit 8 · Interfaces and inheritance
       ================================================================ */
    "k-u8-boats": { unit: "U8", lesson: "8.6", kind: "refactor", title: "A class for each boat", tier: "core", minutes: 25,
      concepts: ["polymorphism", "abstract-class"], requires: ["virtual-override", "inheritance"],
      statement: ["A park hires out boats on its lake. Each line is `KIND HOURS` (whole hours, 1 or more), and the starter prints the price, the seats and any advice. It works, but `Price`, `Seats` and `Advice` each ask again what kind of boat it is, so a new kind of boat means finding and changing three methods. Refactor it:", { ol: [
        "Keep the output exactly the same, including the line for a kind the park does not have.",
        "Write one base type for a boat (an abstract class or an interface) and one class for each kind. Each class holds its own price, seats and advice.",
        "Decide what kind of boat it is in ONE place, where the object is made. Each kind's word, such as `\"canoe\"`, may appear at most twice in the program."
      ] }],
      starter: `decimal total = 0;
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    string kind = p[0];
    int hours = int.Parse(p[1]);
    if (Seats(kind) == 0)
    {
        Console.WriteLine($"no boat called {kind}");
        continue;
    }
    decimal price = Price(kind, hours);
    total += price;
    Console.WriteLine($"{kind} for {hours} h: £{price:F2}, seats {Seats(kind)}{Advice(kind)}");
}
Console.WriteLine($"total £{total:F2}");

static decimal Price(string kind, int hours)
{
    if (kind == "rowing") return 8m * hours;
    else if (kind == "pedalo") return 12m + 9m * (hours - 1);
    else if (kind == "canoe")
    {
        decimal price = 6.50m * hours;
        return price > 25m ? 25m : price;
    }
    else return 0m;
}

static int Seats(string kind)
{
    if (kind == "rowing") return 3;
    else if (kind == "pedalo") return 4;
    else if (kind == "canoe") return 2;
    else return 0;
}

static string Advice(string kind)
{
    if (kind == "canoe") return ", wear a buoyancy aid";
    else if (kind == "pedalo") return ", stay inside the buoys";
    else return "";
}
`,
      examples: [{ stdin: "rowing 2\npedalo 3\ncanoe 1", out: "rowing for 2 h: £16.00, seats 3\npedalo for 3 h: £30.00, seats 4, stay inside the buoys\ncanoe for 1 h: £6.50, seats 2, wear a buoyancy aid\ntotal £52.50" }, { stdin: "kayak 2\ncanoe 4", out: "no boat called kayak\ncanoe for 4 h: £25.00, seats 2, wear a buoyancy aid\ntotal £25.00" }],
      hidden: [{ stdin: "", out: "total £0.00" }, { stdin: "canoe 3\ncanoe 5\npedalo 1", out: "canoe for 3 h: £19.50, seats 2, wear a buoyancy aid\ncanoe for 5 h: £25.00, seats 2, wear a buoyancy aid\npedalo for 1 h: £12.00, seats 4, stay inside the buoys\ntotal £56.50" }, { stdin: "Rowing 1\nrowing 1\nyacht 9\nrowing 6", out: "no boat called Rowing\nrowing for 1 h: £8.00, seats 3\nno boat called yacht\nrowing for 6 h: £48.00, seats 3\ntotal £56.00" }],
      rules: [uses(/\babstract\s+(?:class|record)\b|\binterface\s+\w+/, "Write a base type for a boat: an abstract class or an interface.", "base"),
        { id: "one-place", test: function (s) { var b = String(s || "").replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, " "); return ["rowing", "pedalo", "canoe"].every(function (k) { return b.split("\"" + k + "\"").length <= 3; }); }, msg: "Ask what kind of boat it is in one place only: each kind's word at most twice in the program." }],
      hints: ["Everything the three methods answer becomes a member of the base type: a Price for a number of hours, Seats, and Advice. Most boats give no advice, so that one can be virtual with an empty answer.",
        "class Canoe : Boat then overrides them: its own price rule with the £25 limit, 2 seats and its own advice. The program never asks for the kind again.",
        "Boat? boat = p[0] switch { \"rowing\" => new Rowing(), \"pedalo\" => new Pedalo(), \"canoe\" => new Canoe(), _ => null }; — null is the kind the park does not have."],
      answer: `decimal total = 0;
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    int hours = int.Parse(p[1]);
    Boat? boat = p[0] switch
    {
        "rowing" => new Rowing(),
        "pedalo" => new Pedalo(),
        "canoe" => new Canoe(),
        _ => null
    };
    if (boat is null)
    {
        Console.WriteLine($"no boat called {p[0]}");
        continue;
    }
    decimal price = boat.Price(hours);
    total += price;
    Console.WriteLine($"{p[0]} for {hours} h: £{price:F2}, seats {boat.Seats}{boat.Advice}");
}
Console.WriteLine($"total £{total:F2}");

abstract class Boat
{
    public abstract int Seats { get; }
    public abstract decimal Price(int hours);
    public virtual string Advice => "";
}

class Rowing : Boat
{
    public override int Seats => 3;
    public override decimal Price(int hours) => 8m * hours;
}

class Pedalo : Boat
{
    public override int Seats => 4;
    public override decimal Price(int hours) => 12m + 9m * (hours - 1);
    public override string Advice => ", stay inside the buoys";
}

class Canoe : Boat
{
    public override int Seats => 2;
    public override decimal Price(int hours) => Math.Min(6.50m * hours, 25m);
    public override string Advice => ", wear a buoyancy aid";
}` },

    "k-u8-vet": { unit: "U8", lesson: "8.4", kind: "algorithm", title: "The vet's waiting room", tier: "core", minutes: 25,
      concepts: ["icomparable", "interfaces"], requires: ["ctor", "properties"],
      statement: ["A vet sees the most urgent animal first, whoever came in first. Urgency is a whole number from 1 (the most urgent) to 5. Animals of equal urgency are seen in the order they ARRIVED. Read one command a line until the end:", { ol: [
        "Write `Patient : IComparable<Patient>`. Its `CompareTo` alone decides the order, so the program never compares two patients itself.",
        "`arrive NAME U` adds an animal (every name is different) and prints nothing. `worse NAME U` gives an animal that is waiting a new urgency, and it keeps its place in the order of arrival.",
        "`next` prints `now seeing NAME` and that animal leaves the room, or `nobody waiting`.",
        "At the end print `still waiting: A, B`, in the order they would be seen, or `still waiting: none`."
      ] }],
      starter: `var room = new List<Patient>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
}

class Patient
{
}
`,
      examples: [{ stdin: "arrive Rex 3\narrive Tibbles 1\narrive Bun 3\nnext\nnext", out: "now seeing Tibbles\nnow seeing Rex\nstill waiting: Bun" }, { stdin: "arrive Rex 4\narrive Bun 2\nworse Rex 2\nnext\nnext\nnext", out: "now seeing Rex\nnow seeing Bun\nnobody waiting\nstill waiting: none" }],
      hidden: [{ stdin: "", out: "still waiting: none" }, { stdin: "next\narrive Zed 5\narrive Ada 5\narrive Moss 5\nnext\nnext\narrive Bo 2", out: "nobody waiting\nnow seeing Zed\nnow seeing Ada\nstill waiting: Bo, Moss" }, { stdin: "arrive a 2\narrive b 1\narrive c 3\nnext\nworse c 1\nworse a 1\narrive d 1", out: "now seeing b\nstill waiting: a, c, d" }, { stdin: "arrive t 3\narrive s 2\narrive r 3\narrive q 2\narrive p 3\narrive o 2\narrive n 3\narrive m 2\narrive l 3\narrive k 2\narrive j 3\narrive i 2\narrive h 3\narrive g 2\narrive f 3\narrive e 2\narrive d 3\narrive c 2\narrive b 3\narrive a 2\nnext", out: "now seeing s\nstill waiting: q, o, m, k, i, g, e, c, a, t, r, p, n, l, j, h, f, d, b" }],
      rules: [uses(/:\s*IComparable\s*<\s*Patient\s*>/, "Let Patient implement IComparable<Patient>.", "icomparable"),
        bans(/\b(?:OrderBy|OrderByDescending|PriorityQueue)\b/, "Let CompareTo decide the order: no OrderBy and no PriorityQueue.", "no-orderby")],
      hints: ["The name and the urgency are not enough to put two equal animals in order. Give each patient one more number when it is made: how many arrived before it.",
        "CompareTo compares the urgency first, and only when that comes out as 0 compares the arrival numbers. A smaller number comes first in both.",
        "int c = Urgency.CompareTo(other.Urgency); return c != 0 ? c : Arrived.CompareTo(other.Arrived); — call room.Sort() before you take room[0], and once more before the last line."],
      answer: `var room = new List<Patient>();
int arrivals = 0;
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    if (p[0] == "arrive")
    {
        room.Add(new Patient(p[1], int.Parse(p[2]), arrivals));
        arrivals++;
    }
    else if (p[0] == "worse")
    {
        foreach (var a in room)
        {
            if (a.Name == p[1]) a.Urgency = int.Parse(p[2]);
        }
    }
    else if (room.Count == 0) Console.WriteLine("nobody waiting");
    else
    {
        room.Sort();
        Console.WriteLine($"now seeing {room[0].Name}");
        room.RemoveAt(0);
    }
}
room.Sort();
var names = new List<string>();
foreach (var a in room) names.Add(a.Name);
Console.WriteLine($"still waiting: {(names.Count == 0 ? "none" : string.Join(", ", names))}");

class Patient : IComparable<Patient>
{
    public string Name { get; }
    public int Urgency { get; set; }
    public int Arrived { get; }

    public Patient(string name, int urgency, int arrived)
    {
        Name = name;
        Urgency = urgency;
        Arrived = arrived;
    }

    public int CompareTo(Patient? other)
    {
        if (other is null) return -1;
        int c = Urgency.CompareTo(other.Urgency);
        return c != 0 ? c : Arrived.CompareTo(other.Arrived);
    }
}` },

    "k-u8-recipe": { unit: "U8", lesson: "8.9", kind: "algorithm", title: "Half as much again", tier: "stretch", minutes: 35,
      concepts: ["operators", "structs"], requires: ["ctor", "properties"],
      statement: ["A recipe measured in cups has to feed more people, or fewer. Decimals would lose the thirds, so work in exact fractions. The first line is the scale, `2` or `3/2`. Then each line until the end is `INGREDIENT AMOUNT`: one word and an amount of cups written `2`, `3/4` or `1 3/4`. Every number is above zero, and a top may be larger than its bottom, as in `6/4`:", { ol: [
        "Write a struct `Fraction` that is always in its lowest terms, with the operators `+` and `*`. Use no `double`, `float` or `decimal`.",
        "Its `ToString` writes a whole number as `2`, a fraction below one as `3/4` and anything else as `1 3/4`.",
        "Print each ingredient once, in the order they first appeared, as `flour 2 5/8`: the sum of all its amounts, times the scale.",
        "Last print `total: T cups`, the sum of the scaled amounts, or `total: 0 cups` when there were no ingredients."
      ] }],
      starter: `string scale = Console.ReadLine() ?? "1";
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
}

struct Fraction
{
}
`,
      examples: [{ stdin: "3/2\nflour 1 3/4\nsugar 3/4\noats 2", out: "flour 2 5/8\nsugar 1 1/8\noats 3\ntotal: 6 3/4 cups" }, { stdin: "1/2\nflour 1 1/3\nmilk 2/3\nflour 1/3", out: "flour 5/6\nmilk 1/3\ntotal: 1 1/6 cups" }],
      hidden: [{ stdin: "4", out: "total: 0 cups" }, { stdin: "1\nrice 6/4\nstock 10/5\npeas 2/8", out: "rice 1 1/2\nstock 2\npeas 1/4\ntotal: 3 3/4 cups" }, { stdin: "2/3\noil 3/4\noil 3/4\nsalt 1/16\noil 1 1/2", out: "oil 2\nsalt 1/24\ntotal: 2 1/24 cups" }, { stdin: "7/3\nb 1/7\na 2/7\nb 1/7\na 1 1/7", out: "b 2/3\na 3 1/3\ntotal: 4 cups" }],
      rules: [uses(/\boperator\s*\+/, "Write operator + for Fraction.", "plus"), uses(/\boperator\s*\*/, "Write operator * for Fraction.", "times"), uses(/\bstruct\s+Fraction\b/, "Make Fraction a struct.", "struct"), bans(/\b(?:double|float|decimal)\b/, "Exact fractions only: no double, float or decimal.", "exact")],
      hints: ["Put the reducing in the constructor and nowhere else: divide the top and the bottom by their greatest common divisor. Then every Fraction is in lowest terms, whichever operator made it.",
        "a/b + c/d is (a × d + c × b) / (b × d), and a/b × c/d is (a × c) / (b × d). An amount such as 1 3/4 is just new Fraction(1, 1) + new Fraction(3, 4).",
        "In ToString: if (Bottom == 1) return $\"{Top}\"; if (Top < Bottom) return $\"{Top}/{Bottom}\"; return $\"{Top / Bottom} {Top % Bottom}/{Bottom}\"; — start the total at new Fraction(0, 1), whose divisor comes out as 1."],
      answer: `Fraction scale = Fraction.Read(Console.ReadLine() ?? "1");
var names = new List<string>();
var amounts = new Dictionary<string, Fraction>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    Fraction amount = Fraction.Read(p[1]);
    if (p.Length == 3) amount += Fraction.Read(p[2]);
    if (amounts.ContainsKey(p[0])) amounts[p[0]] += amount;
    else
    {
        names.Add(p[0]);
        amounts[p[0]] = amount;
    }
}
var total = new Fraction(0, 1);
foreach (string name in names)
{
    Fraction scaled = amounts[name] * scale;
    total += scaled;
    Console.WriteLine($"{name} {scaled}");
}
Console.WriteLine($"total: {total} cups");

readonly struct Fraction
{
    public int Top { get; }
    public int Bottom { get; }

    public Fraction(int top, int bottom)
    {
        int a = top, b = bottom;
        while (b != 0) (a, b) = (b, a % b);
        Top = top / a;
        Bottom = bottom / a;
    }

    public static Fraction Read(string text)
    {
        string[] p = text.Split('/');
        return new Fraction(int.Parse(p[0]), p.Length == 2 ? int.Parse(p[1]) : 1);
    }

    public static Fraction operator +(Fraction x, Fraction y) =>
        new(x.Top * y.Bottom + y.Top * x.Bottom, x.Bottom * y.Bottom);

    public static Fraction operator *(Fraction x, Fraction y) =>
        new(x.Top * y.Top, x.Bottom * y.Bottom);

    public override string ToString()
    {
        if (Bottom == 1) return $"{Top}";
        if (Top < Bottom) return $"{Top}/{Bottom}";
        return $"{Top / Bottom} {Top % Bottom}/{Bottom}";
    }
}` },

    "k-u8-departures": { unit: "U8", lesson: "8.10", kind: "algorithm", title: "The departures board", tier: "core", minutes: 30,
      concepts: ["patterns", "records"], requires: ["nullable-ops"],
      statement: ["Print a station's departures board. Each line until the end is `HH:MM PLACE PLATFORM NEWS`. PLACE is one word. PLATFORM is a number, or `-` while nobody knows it. NEWS is `cancelled`, or `delayed` when nobody knows how long, or a whole number of minutes late (0 for on time). Read each line into a `record`:", { ol: [
        "Choose the news to print with ONE switch expression over the record: `cancelled`; `delayed`; `on time` for 0 minutes; `expected HH:MM` for 1 to 29 minutes; `expected HH:MM, claim for the delay` for 30 or more. The time is the one on the timetable plus the minutes late, and after 23:59 comes 00:00.",
        "Print each train as `HH:MM PLACE, platform P: NEWS`, or `HH:MM PLACE, platform not known: NEWS`. A cancelled train has no platform, even if one was given: `HH:MM PLACE: cancelled`.",
        "Last print `T trains, C cancelled, L late`. A train is late when its news is `delayed` or 1 minute or more."
      ] }],
      starter: `string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
}

record Train(string Time, string Place);
`,
      examples: [{ stdin: "10:05 Leeds 4 0\n10:12 York - 7\n10:20 Hull 2 cancelled\n10:31 Crewe 1 delayed", out: "10:05 Leeds, platform 4: on time\n10:12 York, platform not known: expected 10:19\n10:20 Hull: cancelled\n10:31 Crewe, platform 1: delayed\n4 trains, 1 cancelled, 2 late" }, { stdin: "23:45 Derby 3 40", out: "23:45 Derby, platform 3: expected 00:25, claim for the delay\n1 trains, 0 cancelled, 1 late" }],
      hidden: [{ stdin: "", out: "0 trains, 0 cancelled, 0 late" }, { stdin: "09:31 Bath 5 29\n09:30 Truro 5 30\n09:59 Diss 12 1", out: "09:31 Bath, platform 5: expected 10:00\n09:30 Truro, platform 5: expected 10:00, claim for the delay\n09:59 Diss, platform 12: expected 10:00\n3 trains, 0 cancelled, 3 late" }, { stdin: "06:00 Ely - cancelled\n06:10 Ely - delayed\n06:20 Ely - 0", out: "06:00 Ely: cancelled\n06:10 Ely, platform not known: delayed\n06:20 Ely, platform not known: on time\n3 trains, 1 cancelled, 1 late" }, { stdin: "23:59 Oban 1 1\n00:00 Fort-William 1 0\n22:10 Wick 2 130", out: "23:59 Oban, platform 1: expected 00:00\n00:00 Fort-William, platform 1: on time\n22:10 Wick, platform 2: expected 00:20, claim for the delay\n3 trains, 0 cancelled, 2 late" }],
      rules: [uses(/\brecord\b/, "Read each line into a record.", "record"), uses(/\bswitch\s*\{/, "Choose the news with a switch expression.", "switch")],
      hints: ["Give the record what the board needs to know: the time in minutes since midnight, the place, an int? for the platform, and the news. The news can stay as text beside an int? for the minutes late, which is null when it is not a number.",
        "The arms run from top to bottom, so put cancelled and delayed first, then { Late: 0 }, then { Late: < 30 }, and let the last arm take the rest.",
        "Expected time: int t = (train.Time + minutes) % (24 * 60); then $\"{t / 60:D2}:{t % 60:D2}\". Work out the platform part apart from the news, because a cancelled train leaves it out."],
      answer: `int trains = 0, cancelled = 0, late = 0;
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    int? minutes = int.TryParse(p[3], out int m) ? m : null;
    int? platform = int.TryParse(p[2], out int n) ? n : null;
    var train = new Train(int.Parse(p[0][..2]) * 60 + int.Parse(p[0][3..]), p[1], platform, p[3], minutes);

    string news = train switch
    {
        { News: "cancelled" } => "cancelled",
        { News: "delayed" } => "delayed",
        { Late: 0 } => "on time",
        { Late: < 30 } => $"expected {Clock(train.Time + (train.Late ?? 0))}",
        _ => $"expected {Clock(train.Time + (train.Late ?? 0))}, claim for the delay"
    };
    string where = train switch
    {
        { News: "cancelled" } => "",
        { Platform: null } => ", platform not known",
        _ => $", platform {train.Platform}"
    };
    Console.WriteLine($"{Clock(train.Time)} {train.Place}{where}: {news}");

    trains++;
    if (train is { News: "cancelled" }) cancelled++;
    if (train is { News: "delayed" } or { Late: > 0 }) late++;
}
Console.WriteLine($"{trains} trains, {cancelled} cancelled, {late} late");

static string Clock(int t) => $"{t / 60 % 24:D2}:{t % 60:D2}";

record Train(int Time, string Place, int? Platform, string News, int? Late);` },

    "k-u8-offers": { unit: "U8", lesson: "8.12", kind: "algorithm", title: "Offers that change by the hour", tier: "stretch", minutes: 35,
      concepts: ["composition", "interfaces"], requires: ["polymorphism", "encapsulation"],
      statement: ["A greengrocer changes the offers through the day, so an offer has to be a part that a product HOLDS and can swap, not a kind of product. Write an interface `IOffer` that works out the price of a quantity from the shelf price, and a class for each offer. Read one command a line until the end:", { ol: [
        "`price ITEM P` puts an item on the shelf at £P each, with no offer. For an item already there it changes the price and keeps the offer.",
        "`offer ITEM KIND` swaps the item's offer. KIND is `none`; `3for2` (of every three, one is free); `half` (every second one is half price, rounded DOWN to a whole penny); or `deal N P` (every full group of N costs £P, and the ones left over cost the shelf price).",
        "`buy ITEM Q` (Q is 1 or more) prints `ITEM x Q: £C` with the offer of that moment. An `offer` or a `buy` for an item that is not on the shelf prints `no ITEM here`.",
        "At the end print `to pay £T`."
      ] }],
      starter: `string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
}

interface IOffer
{
    decimal Cost(int quantity, decimal each);
}
`,
      examples: [{ stdin: "price apples 0.40\nbuy apples 4\noffer apples 3for2\nbuy apples 4\nbuy pears 1", out: "apples x 4: £1.60\napples x 4: £1.20\nno pears here\nto pay £2.80" }, { stdin: "price melon 1.75\noffer melon half\nbuy melon 2\nbuy melon 3\noffer melon deal 2 3.00\nbuy melon 5", out: "melon x 2: £2.62\nmelon x 3: £4.37\nmelon x 5: £7.75\nto pay £14.74" }],
      hidden: [{ stdin: "", out: "to pay £0.00" }, { stdin: "offer figs half\nprice figs 0.35\noffer figs half\nbuy figs 1\nbuy figs 5\noffer figs none\nbuy figs 2", out: "no figs here\nfigs x 1: £0.35\nfigs x 5: £1.39\nfigs x 2: £0.70\nto pay £2.44" }, { stdin: "price leeks 1.00\noffer leeks 3for2\nbuy leeks 2\nbuy leeks 3\nprice leeks 1.20\nbuy leeks 7", out: "leeks x 2: £2.00\nleeks x 3: £2.00\nleeks x 7: £6.00\nto pay £10.00" }, { stdin: "price a 0.50\nprice b 0.50\noffer a deal 3 1.00\nbuy a 2\nbuy a 3\nbuy a 8\nbuy b 3\nbuy A 1", out: "a x 2: £1.00\na x 3: £1.00\na x 8: £3.00\nb x 3: £1.50\nno A here\nto pay £6.50" }],
      rules: [uses(/\binterface\s+IOffer\b/, "Write the interface IOffer.", "interface"), uses(/(?::|,)\s*IOffer\b/, "Write a class for each offer that implements IOffer.", "implements")],
      hints: ["Four small classes, one interface. Only Deal needs a constructor, because it has its own N and P.",
        "A Product has a Price and an Offer, both of which can change, and its Cost(q) only asks the part it holds: Offer.Cost(q, Price). The words 3for2 and half appear once, where the new offer is made.",
        "3for2 charges for q - q / 3. Half price charges q - q / 2 at the full price and q / 2 at Math.Floor(each * 50) / 100. Deal is q / n * price + q % n * each."],
      answer: `var shelf = new Dictionary<string, Product>();
decimal total = 0;
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    shelf.TryGetValue(p[1], out Product? product);
    if (p[0] == "price")
    {
        decimal price = decimal.Parse(p[2]);
        if (product is null) shelf[p[1]] = new Product(price);
        else product.Price = price;
    }
    else if (product is null) Console.WriteLine($"no {p[1]} here");
    else if (p[0] == "offer")
    {
        product.Offer = p[2] switch
        {
            "3for2" => new ThreeForTwo(),
            "half" => new SecondHalfPrice(),
            "deal" => new Deal(int.Parse(p[3]), decimal.Parse(p[4])),
            _ => new NoOffer()
        };
    }
    else
    {
        int quantity = int.Parse(p[2]);
        decimal cost = product.Cost(quantity);
        total += cost;
        Console.WriteLine($"{p[1]} x {quantity}: £{cost:F2}");
    }
}
Console.WriteLine($"to pay £{total:F2}");

interface IOffer
{
    decimal Cost(int quantity, decimal each);
}

class NoOffer : IOffer
{
    public decimal Cost(int quantity, decimal each) => quantity * each;
}

class ThreeForTwo : IOffer
{
    public decimal Cost(int quantity, decimal each) => (quantity - quantity / 3) * each;
}

class SecondHalfPrice : IOffer
{
    public decimal Cost(int quantity, decimal each)
    {
        int halves = quantity / 2;
        return (quantity - halves) * each + halves * (Math.Floor(each * 50) / 100);
    }
}

class Deal : IOffer
{
    private readonly int size;
    private readonly decimal price;
    public Deal(int size, decimal price)
    {
        this.size = size;
        this.price = price;
    }
    public decimal Cost(int quantity, decimal each) => quantity / size * price + quantity % size * each;
}

class Product
{
    public decimal Price { get; set; }
    public IOffer Offer { get; set; } = new NoOffer();
    public Product(decimal price) => Price = price;
    public decimal Cost(int quantity) => Offer.Cost(quantity, Price);
}` }

  } });
})();

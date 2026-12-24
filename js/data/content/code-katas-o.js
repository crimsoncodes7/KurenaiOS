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
  function atLeast(re, n, msg, id) { return { id: id || "at-least", test: function (s) { return count(s, re) >= n; }, msg: msg }; }
  function atMost(re, n, msg, id) { return { id: id || "at-most", test: function (s) { return count(s, re) <= n; }, msg: msg }; }
  /* loops written: for, foreach, while (a do…while counts once, by its while) */
  function loops(n, msg) { return atMost(/\b(for|foreach|while)\s*\(/g, n, msg || "Use no more than " + n + " loop" + (n === 1 ? "" : "s") + ".", "loops"); }
  /* a public or internal field, or a property anyone may set ({ get; private set; } and { get; init; } are fine) */
  var OPEN = /\b(?:public|internal)\s+(?!class\b|record\b|enum\b|struct\b|interface\b|const\b|static\b|readonly\b|event\b)[\w<>?\[\],.]*[\w>?\]]\s+\w+\s*(?:;|,|=(?!>)|\{\s*(?:get\s*(?:;|=>[^;]*;)\s*)?set\b)/;
  function closed(msg) { return bans(OPEN, msg, "closed"); }
  /* at least n types that name a base or an interface: one for each kind */
  function kinds(n, msg) { return atLeast(/\b(?:class|record|struct)\s+\w+\s*(?:\([^)]*\)\s*)?:/g, n, msg, "kinds"); }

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
      rules: [closed("Only Meter may change its numbers: no public or internal field, and no set that is open to all."),
        uses(/\bbool\s+TryPay\s*\(/, "Give Meter a method bool TryPay(decimal amount).", "try-pay"),
        uses(/\bbool\s+TryUse\s*\(/, "Give Meter a method bool TryUse(decimal amount).", "try-use"),
        uses(/\bbool\s+OnLoan\s*(?:=>|\{\s*get\s*(?:=>|\{))/, "Give Meter a computed property bool OnLoan: worked out from Credit, never stored, and not a method.", "on-loan")],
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
      rules: [uses(/\bclass\s+Cloakroom\b[\s\S]*\bstring\s*\?\s*\[/, "Keep the pegs in an array of string? inside the class Cloakroom.", "nullable-array"),
        bans(/\b(?:public|internal)\s+(?:readonly\s+)?string\s*\?\s*\[\s*\]\s*\w+\b(?!\s*\()/, "Make the array of pegs private.", "private-pegs"),
        closed("Only Cloakroom may change what it holds: no public or internal field, and no set that is open to all.")],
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
      hidden: [{ stdin: "", out: "Mon: nobody\nTue: nobody\nWed: nobody\nThu: nobody\nFri: nobody\nSat: nobody\nSun: nobody\nwhole weekend: nobody" }, { stdin: "Zed Sun\nAda Sat\nZed Thu Sat\nBo Weekend Weekend Sat", out: "Mon: nobody\nTue: nobody\nWed: nobody\nThu: Zed\nFri: nobody\nSat: Zed, Ada, Bo\nSun: Zed, Bo\nwhole weekend: Zed, Bo" }, { stdin: "Ada\nCy never\nBea Mon Tue Wed Thu Fri Sat Sun\nCy Tue", out: "unknown day never\nMon: Bea\nTue: Cy, Bea\nWed: Bea\nThu: Bea\nFri: Bea\nSat: Bea\nSun: Bea\nwhole weekend: Bea" }, { stdin: "Ed Mon Mon Tue\nFi Wed Wed\nEd Mon", out: "Mon: Ed\nTue: Ed\nWed: Fi\nThu: nobody\nFri: nobody\nSat: nobody\nSun: nobody\nwhole weekend: nobody" }],
      rules: [uses(/\[\s*(?:System\.)?Flags(?:Attribute)?\b/, "Declare the days as a [Flags] enum.", "flags"), uses(/(?:^|[^|])\|(?!\|)/, "Put days together with a single |, or |=.", "or")],
      hints: ["Each day needs a bit of its own: Mon = 1, Tue = 2, Wed = 4, up to Sun = 64. Weekend is not a new bit: Weekend = Sat | Sun.",
        "Enum.TryParse<Days>(word, true, out var d) reads a day in any case and says when the word is none of them. Add it to a person with |=, which is harmless if they have it already.",
        "HasFlag(Days.Weekend) is true only when both bits are set, so the last line is the same test as the other seven. Loop over your own array of the seven days: Enum.GetValues would also give None and Weekend."],
      answer: `var people = new List<Volunteer>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    Volunteer? who = null;
    foreach (var v in people)
    {
        if (v.Name == p[0]) who = v;
    }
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
      rules: [uses(/\benum\s+Doors\b/, "Declare enum Doors for the doors.", "enum"),
        uses(/\bclass\s+Lift\b[\s\S]*\bDoors\s*\.\s*(?:Open|Closed)\b/, "Let the class Lift hold its doors as a Doors value: Doors.Open or Doors.Closed.", "doors"),
        closed("Only the lift's own methods may change it: no public or internal field, and no set that is open to all.")],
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
    "k-u8-tools": { unit: "U8", lesson: "8.6", kind: "refactor", title: "A class for each tool", tier: "core", minutes: 25,
      concepts: ["polymorphism", "abstract-class"], requires: ["virtual-override", "inheritance"],
      statement: ["A shop hires out tools. Each line is `KIND DAYS` (whole days, 1 or more), and the starter prints the price, the deposit and any advice. It works, but `Price`, `Deposit` and `Advice` each ask again what kind of tool it is, so a new kind of tool means finding and changing three methods. Refactor it:", { ol: [
        "Keep the output exactly the same, including the line for a kind the shop does not have.",
        "Write one base type for a tool (an abstract class or an interface) and one class for each kind. Each class holds its own price, deposit and advice.",
        "Decide what kind of tool it is in ONE place, where the object is made. Each kind's word, such as `\"sander\"`, may appear at most twice in the program."
      ] }],
      starter: `decimal total = 0;
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    string kind = p[0];
    int days = int.Parse(p[1]);
    if (Deposit(kind) == 0)
    {
        Console.WriteLine($"no tool called {kind}");
        continue;
    }
    decimal price = Price(kind, days);
    total += price;
    Console.WriteLine($"{kind}, days {days}: £{price:F2}, deposit £{Deposit(kind)}{Advice(kind)}");
}
Console.WriteLine($"total £{total:F2}");

static decimal Price(string kind, int days)
{
    if (kind == "drill") return 8m * days;
    else if (kind == "mower") return 12m + 9m * (days - 1);
    else if (kind == "sander")
    {
        decimal price = 6.50m * days;
        return price > 25m ? 25m : price;
    }
    else return 0m;
}

static int Deposit(string kind)
{
    if (kind == "drill") return 30;
    else if (kind == "mower") return 40;
    else if (kind == "sander") return 20;
    else return 0;
}

static string Advice(string kind)
{
    if (kind == "sander") return ", wear a mask";
    else if (kind == "mower") return ", bring it back without petrol";
    else return "";
}
`,
      examples: [{ stdin: "drill 2\nmower 3\nsander 1", out: "drill, days 2: £16.00, deposit £30\nmower, days 3: £30.00, deposit £40, bring it back without petrol\nsander, days 1: £6.50, deposit £20, wear a mask\ntotal £52.50" }, { stdin: "ladder 2\nsander 4", out: "no tool called ladder\nsander, days 4: £25.00, deposit £20, wear a mask\ntotal £25.00" }],
      hidden: [{ stdin: "", out: "total £0.00" }, { stdin: "sander 3\nsander 5\nmower 1", out: "sander, days 3: £19.50, deposit £20, wear a mask\nsander, days 5: £25.00, deposit £20, wear a mask\nmower, days 1: £12.00, deposit £40, bring it back without petrol\ntotal £56.50" }, { stdin: "Drill 1\ndrill 1\ncrane 9\ndrill 6", out: "no tool called Drill\ndrill, days 1: £8.00, deposit £30\nno tool called crane\ndrill, days 6: £48.00, deposit £30\ntotal £56.00" }],
      rules: [uses(/\babstract\s+(?:class|record)\b|\binterface\s+\w+/, "Write a base type for a tool: an abstract class or an interface.", "base"),
        kinds(3, "Write one class for each kind of tool, built on the base type."),
        { id: "one-place", test: function (s) { var b = String(s || "").replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, " "); return ["drill", "mower", "sander"].every(function (k) { return b.split("\"" + k + "\"").length <= 3; }); }, msg: "Ask what kind of tool it is in one place only: each kind's word at most twice in the program." }],
      hints: ["Everything the three methods answer becomes a member of the base type: a Price for a number of days, Deposit, and Advice. Not every tool comes with advice, so that one can be virtual with an empty answer.",
        "class Sander : Tool then overrides them: its own price rule with the £25 limit, a deposit of £20 and its own advice. The program never asks for the kind again.",
        "Tool? tool = p[0] switch { \"drill\" => new Drill(), \"mower\" => new Mower(), \"sander\" => new Sander(), _ => null }; — null is the kind the shop does not have."],
      answer: `decimal total = 0;
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    int days = int.Parse(p[1]);
    Tool? tool = p[0] switch
    {
        "drill" => new Drill(),
        "mower" => new Mower(),
        "sander" => new Sander(),
        _ => null
    };
    if (tool is null)
    {
        Console.WriteLine($"no tool called {p[0]}");
        continue;
    }
    decimal price = tool.Price(days);
    total += price;
    Console.WriteLine($"{p[0]}, days {days}: £{price:F2}, deposit £{tool.Deposit}{tool.Advice}");
}
Console.WriteLine($"total £{total:F2}");

abstract class Tool
{
    public abstract int Deposit { get; }
    public abstract decimal Price(int days);
    public virtual string Advice => "";
}

class Drill : Tool
{
    public override int Deposit => 30;
    public override decimal Price(int days) => 8m * days;
}

class Mower : Tool
{
    public override int Deposit => 40;
    public override decimal Price(int days) => 12m + 9m * (days - 1);
    public override string Advice => ", bring it back without petrol";
}

class Sander : Tool
{
    public override int Deposit => 20;
    public override decimal Price(int days) => Math.Min(6.50m * days, 25m);
    public override string Advice => ", wear a mask";
}` },

    "k-u8-vet": { unit: "U8", lesson: "8.4", kind: "algorithm", title: "The vet's waiting room", tier: "core", minutes: 25,
      concepts: ["icomparable", "interfaces"], requires: ["ctor", "properties"],
      statement: ["A vet sees the most urgent animal first, whoever came in first. Urgency is a whole number from 1 (the most urgent) to 5. Animals of equal urgency are seen in the order they ARRIVED. Read one command a line until the end:", { ol: [
        "Write `Patient : IComparable<Patient>`. Its `CompareTo` alone decides the order, so the program never compares two patients itself: no `OrderBy`, no `MinBy`, no `PriorityQueue`, and nothing in the brackets of `Sort()`.",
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
      rules: [uses(/\b(?:class|record|struct)\s+Patient\b[^{]*:[^{]*\bIComparable\s*<\s*Patient\s*>/, "Let Patient implement IComparable<Patient>.", "icomparable"),
        bans(/\b(?:OrderBy|OrderByDescending|MinBy|PriorityQueue)\b/, "Let CompareTo decide the order: no OrderBy, no MinBy and no PriorityQueue.", "no-orderby"),
        bans(/\b(?!Array\b)\w+\s*\.\s*Sort\s*\(\s*[^)\s]/, "Call Sort() with nothing in the brackets, so that CompareTo decides.", "bare-sort")],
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
        if (other is null) return 1;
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
        "`offer ITEM KIND` swaps the item's offer. KIND is `none`; `3for2` (of every three, one is free); `half` (every second one is half price, and EACH of those half prices is rounded DOWN to a whole penny); or `deal N P` (every full group of N costs £P, and the ones left over cost the shelf price).",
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
      rules: [uses(/\binterface\s+IOffer\b/, "Write the interface IOffer.", "interface"), uses(/(?::|,)\s*IOffer\b/, "Write a class for each offer that implements IOffer.", "implements"),
        kinds(3, "Write one class for each kind of offer, not one class that asks which kind it is.")],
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
}` },

    /* ================================================================
       Unit 9 · LINQ and generics
       ================================================================ */
    "k-u9-walks": { unit: "U9", lesson: "9.5", kind: "refactor", title: "The same loop, six times", tier: "core", minutes: 25,
      concepts: ["higher-order", "lambdas"], requires: ["delegates", "records"],
      statement: ["A walking group keeps its routes as `NAME MILES CLIMB DOGS`: a word, a number of miles, the metres climbed as a whole number, and `yes` or `no` for dogs. The starter answers six questions about them with six methods, and each method is the same loop with one line changed. Refactor it:", { ol: [
        "Keep the output exactly the same.",
        "Write ONE method that counts the walks passing a test, and ONE that adds up a number taken from each walk. Each takes the part that changes as a `Func`, given as a lambda when the method is called.",
        "Use no more than three loops in the whole program, the one that reads the input included.",
        "Write the two loops yourself: no LINQ methods such as `Where`, `Count(…)` or `Sum`."
      ] }],
      starter: `var walks = new List<Walk>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    walks.Add(new Walk(p[0], decimal.Parse(p[1]), int.Parse(p[2]), p[3] == "yes"));
}
Console.WriteLine($"10 miles or more: {CountLong(walks)}");
Console.WriteLine($"climbs over 500 m: {CountHilly(walks)}");
Console.WriteLine($"dogs allowed: {CountDogs(walks)}");
Console.WriteLine($"miles in all: {AddMiles(walks):F1}");
Console.WriteLine($"metres climbed: {AddClimb(walks)}");
Console.WriteLine($"miles with a dog: {AddDogMiles(walks):F1}");

static int CountLong(List<Walk> walks)
{
    int n = 0;
    foreach (var w in walks)
    {
        if (w.Miles >= 10) n++;
    }
    return n;
}

static int CountHilly(List<Walk> walks)
{
    int n = 0;
    foreach (var w in walks)
    {
        if (w.Climb > 500) n++;
    }
    return n;
}

static int CountDogs(List<Walk> walks)
{
    int n = 0;
    foreach (var w in walks)
    {
        if (w.Dogs) n++;
    }
    return n;
}

static decimal AddMiles(List<Walk> walks)
{
    decimal total = 0;
    foreach (var w in walks) total += w.Miles;
    return total;
}

static int AddClimb(List<Walk> walks)
{
    int total = 0;
    foreach (var w in walks) total += w.Climb;
    return total;
}

static decimal AddDogMiles(List<Walk> walks)
{
    decimal total = 0;
    foreach (var w in walks)
    {
        if (w.Dogs) total += w.Miles;
    }
    return total;
}

record Walk(string Name, decimal Miles, int Climb, bool Dogs);
`,
      examples: [{ stdin: "Edale 10.0 610 yes\nMalham 4.5 230 no\nKeswick 12.5 500 yes", out: "10 miles or more: 2\nclimbs over 500 m: 1\ndogs allowed: 2\nmiles in all: 27.0\nmetres climbed: 1340\nmiles with a dog: 22.5" }, { stdin: "Rye 3.2 15 no", out: "10 miles or more: 0\nclimbs over 500 m: 0\ndogs allowed: 0\nmiles in all: 3.2\nmetres climbed: 15\nmiles with a dog: 0.0" }],
      hidden: [{ stdin: "", out: "10 miles or more: 0\nclimbs over 500 m: 0\ndogs allowed: 0\nmiles in all: 0.0\nmetres climbed: 0\nmiles with a dog: 0.0" }, { stdin: "Snowdon 9.9 1085 no\nBrecon 10.1 501 yes\nDover 10 0 yes\nLeith 0.4 499 no", out: "10 miles or more: 2\nclimbs over 500 m: 2\ndogs allowed: 2\nmiles in all: 30.4\nmetres climbed: 2085\nmiles with a dog: 20.1" }, { stdin: "a 5.5 100 yes\nb 5.5 100 yes\nc 20.2 700 no", out: "10 miles or more: 1\nclimbs over 500 m: 1\ndogs allowed: 2\nmiles in all: 31.2\nmetres climbed: 900\nmiles with a dog: 11.0" }],
      rules: [loops(3, "Use no more than three loops: one to read, one to count and one to add up."),
        uses(/\bFunc\s*<|\bPredicate\s*</, "Pass the part that changes as a Func.", "func"),
        uses(/=>/, "Give each test or number as a lambda.", "lambda"),
        bans(/\.\s*(?:Where|Select|Sum|Count|Any|All|Aggregate|FindAll|ForEach|TrueForAll)\s*\(/, "Write the loops yourself: no LINQ methods.", "no-linq")],
      hints: ["Put CountLong and CountHilly side by side and mark what differs: only the test inside the if. That test is a function from a Walk to a bool.",
        "static int CountIf(List<Walk> walks, Func<Walk, bool> test) holds the one loop, and CountIf(walks, w => w.Climb > 500) asks one of the questions.",
        "Adding up works the same way with Func<Walk, decimal>. The last question needs no method of its own, because a walk without dogs can add nothing: AddUp(walks, w => w.Dogs ? w.Miles : 0)."],
      answer: `var walks = new List<Walk>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    walks.Add(new Walk(p[0], decimal.Parse(p[1]), int.Parse(p[2]), p[3] == "yes"));
}
Console.WriteLine($"10 miles or more: {CountIf(walks, w => w.Miles >= 10)}");
Console.WriteLine($"climbs over 500 m: {CountIf(walks, w => w.Climb > 500)}");
Console.WriteLine($"dogs allowed: {CountIf(walks, w => w.Dogs)}");
Console.WriteLine($"miles in all: {AddUp(walks, w => w.Miles):F1}");
Console.WriteLine($"metres climbed: {AddUp(walks, w => w.Climb)}");
Console.WriteLine($"miles with a dog: {AddUp(walks, w => w.Dogs ? w.Miles : 0):F1}");

static int CountIf(List<Walk> walks, Func<Walk, bool> test)
{
    int n = 0;
    foreach (var w in walks)
    {
        if (test(w)) n++;
    }
    return n;
}

static decimal AddUp(List<Walk> walks, Func<Walk, decimal> number)
{
    decimal total = 0;
    foreach (var w in walks) total += number(w);
    return total;
}

record Walk(string Name, decimal Miles, int Climb, bool Dogs);` },

    "k-u9-trip-money": { unit: "U9", lesson: "9.9", kind: "refactor", title: "Who still owes for the trip?", tier: "stretch", minutes: 30,
      concepts: ["linq-group", "linq-basics"], requires: ["records", "lambdas"],
      statement: ["A school trip costs £24.00 a pupil, and most families pay in parts. Each line is one payment, `NAME FORM AMOUNT`. No two pupils share a name, and nobody pays more than the trip costs. The starter adds up each pupil and each form with dictionaries, lists and loops, and it is hard to see what it reports. Refactor it:", { ol: [
        "Keep the output exactly the same: the forms in ordinal order, then the pupils who still owe, the largest debt first and equal debts by name in ordinal order.",
        "Let LINQ do the grouping, adding and sorting. The program needs no `Dictionary` and no call to `Sort`.",
        "Use no more than two loops: one to read the payments and one to print the forms."
      ] }],
      starter: `const decimal Cost = 24m;
var forms = new List<string>();
var names = new List<string>();
var formOf = new Dictionary<string, string>();
var paidBy = new Dictionary<string, decimal>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    if (!paidBy.ContainsKey(p[0]))
    {
        paidBy[p[0]] = 0;
        formOf[p[0]] = p[1];
        names.Add(p[0]);
    }
    paidBy[p[0]] += decimal.Parse(p[2]);
    if (!forms.Contains(p[1])) forms.Add(p[1]);
}
forms.Sort(string.CompareOrdinal);
foreach (string form in forms)
{
    int pupils = 0, settled = 0;
    decimal money = 0;
    foreach (string name in names)
    {
        if (formOf[name] != form) continue;
        pupils++;
        money += paidBy[name];
        if (paidBy[name] == Cost) settled++;
    }
    Console.WriteLine($"{form}: £{money:F2} from {pupils}, {settled} settled");
}
var owing = new List<string>();
foreach (string name in names)
{
    if (paidBy[name] < Cost) owing.Add(name);
}
owing.Sort((a, b) =>
{
    int c = paidBy[a].CompareTo(paidBy[b]);
    return c != 0 ? c : string.CompareOrdinal(a, b);
});
string text = "";
foreach (string name in owing)
{
    if (text != "") text += ", ";
    text += $"{name} £{Cost - paidBy[name]:F2}";
}
Console.WriteLine(text == "" ? "nobody owes" : $"owing: {text}");
`,
      examples: [{ stdin: "Ada 9B 10.00\nKai 9A 24.00\nAda 9B 14.00\nLin 9A 12.50", out: "9A: £36.50 from 2, 1 settled\n9B: £24.00 from 1, 1 settled\nowing: Lin £11.50" }, { stdin: "Zed 8C 4\nBo 8C 20\nAnn 8C 4", out: "8C: £28.00 from 3, 0 settled\nowing: Ann £20.00, Zed £20.00, Bo £4.00" }],
      hidden: [{ stdin: "", out: "nobody owes" }, { stdin: "Ada 9B 24\nBen 9A 12\nBen 9A 6\nBen 9A 6", out: "9A: £24.00 from 1, 1 settled\n9B: £24.00 from 1, 1 settled\nnobody owes" }, { stdin: "amy 9A 5\nZoe 10B 5\nBen 9A 0\nZoe 10B 0.01\nCal 10B 23.99", out: "10B: £29.00 from 2, 0 settled\n9A: £5.00 from 2, 0 settled\nowing: Ben £24.00, amy £19.00, Zoe £18.99, Cal £0.01" }, { stdin: "b 7a 10\nB 7A 10\na 7a 10\nA 7A 10\na 7a 2", out: "7A: £20.00 from 2, 0 settled\n7a: £22.00 from 2, 0 settled\nowing: A £14.00, B £14.00, b £14.00, a £12.00" }],
      rules: [loops(2, "Use no more than two loops: one to read the payments and one to print the forms."),
        uses(/\bGroupBy\s*\(|\bToLookup\s*\(|\bgroup\b[^;]*\bby\b/, "Group with LINQ: GroupBy, or group … by.", "group"),
        bans(/\bDictionary\s*<|\bToDictionary\b/, "No Dictionary: let the query hold the groups.", "no-dictionary"),
        bans(/\.\s*(?:Sort|ForEach)\s*\(/, "Sort with OrderBy, and no ForEach.", "no-sort")],
      hints: ["Work in two steps. The first query turns payments into pupils: one group for each name, and from it the name, the form and the sum of the amounts.",
        "Everything the program prints then comes from that list of pupils: grouped by form for the first lines, and filtered and sorted for the last one. A second sort key is ThenBy.",
        "var pupils = payments.GroupBy(p => p.Name).Select(g => new Pupil(g.Key, g.First().Form, g.Sum(p => p.Amount))).ToList(); — then pupils.Where(p => p.Paid < Cost).OrderBy(p => p.Paid).ThenBy(p => p.Name, StringComparer.Ordinal), and string.Join puts the commas in."],
      answer: `const decimal Cost = 24m;
var payments = new List<Payment>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    payments.Add(new Payment(p[0], p[1], decimal.Parse(p[2])));
}

var pupils = payments
    .GroupBy(p => p.Name)
    .Select(g => new Pupil(g.Key, g.First().Form, g.Sum(p => p.Amount)))
    .ToList();

foreach (var form in pupils.GroupBy(p => p.Form).OrderBy(g => g.Key, StringComparer.Ordinal))
    Console.WriteLine($"{form.Key}: £{form.Sum(p => p.Paid):F2} from {form.Count()}, {form.Count(p => p.Paid == Cost)} settled");

var owing = pupils
    .Where(p => p.Paid < Cost)
    .OrderBy(p => p.Paid)
    .ThenBy(p => p.Name, StringComparer.Ordinal)
    .Select(p => $"{p.Name} £{Cost - p.Paid:F2}")
    .ToList();
Console.WriteLine(owing.Any() ? $"owing: {string.Join(", ", owing)}" : "nobody owes");

record Payment(string Name, string Form, decimal Amount);
record Pupil(string Name, string Form, decimal Paid);` },

    "k-u9-auction": { unit: "U9", lesson: "9.7", kind: "algorithm", title: "The village auction", tier: "core", minutes: 30,
      concepts: ["events", "closures"], requires: ["delegates", "encapsulation"],
      statement: ["A village sells one painting by auction, and people can follow the bidding on their phones. Write a class `Auction` that raises an event each time a bid is accepted and knows nothing about who is listening. Read one command a line until the end:", { ol: [
        "`bid NAME A` offers £A. The first bid must be £1.00 or more, and every later one at least £1.00 above the top bid. A bid that is too small prints `too low, bid £X or more`, where X is the least that would do. A bid that is accepted prints nothing itself.",
        "`watch NAME` starts following and `unwatch NAME` stops, and neither prints anything if it works. After each accepted bid every watcher prints `NAME hears £A from BIDDER`, in the order they started watching. Nobody hears about their own bid.",
        "Someone who watches twice hears once: the second `watch` prints `NAME is already watching`. An `unwatch` for someone not watching prints `NAME is not watching`. Someone who stops and starts again goes to the end of the order.",
        "At the end print `sold to NAME for £A, N bids`, where N counts the accepted bids, or `no bids`."
      ] }],
      starter: `string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
}

class Auction
{
}
`,
      examples: [{ stdin: "watch Ada\nbid Kai 10\nwatch Lin\nbid Ada 10.50\nbid Ada 12\nunwatch Lin\nbid Kai 13", out: "Ada hears £10.00 from Kai\ntoo low, bid £11.00 or more\nLin hears £12.00 from Ada\nAda hears £13.00 from Kai\nsold to Kai for £13.00, 3 bids" }, { stdin: "unwatch Bo\nbid Bo 0.50", out: "Bo is not watching\ntoo low, bid £1.00 or more\nno bids" }],
      hidden: [{ stdin: "", out: "no bids" }, { stdin: "watch Ada\nwatch Bea\nwatch Ada\nunwatch Ada\nwatch Ada\nbid Cy 1", out: "Ada is already watching\nBea hears £1.00 from Cy\nAda hears £1.00 from Cy\nsold to Cy for £1.00, 1 bids" }, { stdin: "watch Ada\nunwatch Ada\nunwatch Ada\nbid Cy 5\nbid Cy 6\nbid Dee 6.99", out: "Ada is not watching\ntoo low, bid £7.00 or more\nsold to Cy for £6.00, 2 bids" }, { stdin: "watch Cy\nwatch Ada\nwatch Bea\nbid Cy 2.50\nunwatch Ada\nbid Bea 3.50\nbid Ada 3.50\nbid Ada 4.50", out: "Ada hears £2.50 from Cy\nBea hears £2.50 from Cy\nCy hears £3.50 from Bea\ntoo low, bid £4.50 or more\nCy hears £4.50 from Ada\nBea hears £4.50 from Ada\nsold to Ada for £4.50, 3 bids" }],
      rules: [uses(/\bevent\s+(?:Action|EventHandler|[A-Z]\w*)\b/, "Let Auction raise an event when it accepts a bid.", "event"),
        uses(/\+=/, "Subscribe a watcher with +=.", "subscribe"), uses(/-=/, "Stop a watcher with -=.", "unsubscribe")],
      hints: ["The event can be public event Action<string, decimal>? BidAccepted; raised with the bidder and the amount. The auction itself holds only the top bid, the top bidder and the number of bids.",
        "Each watcher needs a handler of its own that remembers whose it is. A lambda made inside watch remembers the name: that is a closure.",
        "-= only works with the SAME delegate you added, so keep it: Action<string, decimal> hear = (who, a) => { if (who != name) Console.WriteLine(…); }; watchers[name] = hear; auction.BidAccepted += hear; and later auction.BidAccepted -= watchers[name];"],
      answer: `var auction = new Auction();
var watchers = new Dictionary<string, Action<string, decimal>>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    string name = p[1];
    if (p[0] == "bid")
    {
        if (!auction.TryBid(name, decimal.Parse(p[2])))
            Console.WriteLine($"too low, bid £{auction.Least:F2} or more");
    }
    else if (p[0] == "watch")
    {
        if (watchers.ContainsKey(name))
        {
            Console.WriteLine($"{name} is already watching");
            continue;
        }
        Action<string, decimal> hear = (bidder, amount) =>
        {
            if (bidder != name) Console.WriteLine($"{name} hears £{amount:F2} from {bidder}");
        };
        watchers[name] = hear;
        auction.BidAccepted += hear;
    }
    else if (watchers.Remove(name, out var handler)) auction.BidAccepted -= handler;
    else Console.WriteLine($"{name} is not watching");
}
Console.WriteLine(auction.Bids == 0 ? "no bids" : $"sold to {auction.Bidder} for £{auction.Top:F2}, {auction.Bids} bids");

class Auction
{
    public event Action<string, decimal>? BidAccepted;
    public string Bidder { get; private set; } = "";
    public decimal Top { get; private set; }
    public int Bids { get; private set; }
    public decimal Least => Top + 1m;

    public bool TryBid(string bidder, decimal amount)
    {
        if (amount < Least) return false;
        Bidder = bidder;
        Top = amount;
        Bids++;
        BidAccepted?.Invoke(bidder, amount);
        return true;
    }
}` },

    "k-u9-river": { unit: "U9", lesson: "9.11", kind: "algorithm", title: "Watch the river rise", tier: "stretch", minutes: 30,
      concepts: ["yield", "extension-methods"], requires: ["generic-methods", "linq-basics"],
      statement: ["A gauge on the River Ouse measures the water level in whole centimetres. One reading says little, so look at several neighbours at a time. The first line is N (2 or more), the size of a window. Then comes one reading a line until the end; a level may be below zero:", { ol: [
        "Write the iterator `static IEnumerable<T[]> Windows<T>(this IEnumerable<T> items, int size)`. It yields every run of `size` neighbouring items, first to last: for 4, 7, 9, 8 and size 3 that is 4, 7, 9 and then 7, 9, 8. Each window is an array of its own.",
        "Print `highest average A from reading R`: the largest average of any window, to one decimal place, and the number of that window's first reading (the first line of readings is reading 1). When two windows tie, give the earlier one.",
        "Then print `rising from reading R` for the first window in which every reading is higher than the one before it, or `never rising`.",
        "With fewer than N readings, print only `not enough readings`."
      ] }],
      starter: `int size = int.Parse(Console.ReadLine() ?? "2");
var levels = new List<int>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "") levels.Add(int.Parse(line));

static class Sequences
{
}
`,
      examples: [{ stdin: "3\n120\n118\n119\n125\n131\n130", out: "highest average 128.7 from reading 4\nrising from reading 2" }, { stdin: "4\n80\n81\n82", out: "not enough readings" }],
      hidden: [{ stdin: "2", out: "not enough readings" }, { stdin: "3\n10\n20\n30", out: "highest average 20.0 from reading 1\nrising from reading 1" }, { stdin: "2\n50\n50\n50\n49", out: "highest average 50.0 from reading 1\nnever rising" }, { stdin: "2\n-30\n-10\n-15\n-12", out: "highest average -12.5 from reading 2\nrising from reading 1" }, { stdin: "4\n5\n6\n7\n7\n8\n9\n10\n1", out: "highest average 8.5 from reading 4\nrising from reading 4" }, { stdin: "5\n9\n8\n7\n6\n5\n4\n14", out: "highest average 7.2 from reading 3\nnever rising" }],
      rules: [uses(/\byield\s+return\b/, "Produce the windows with yield return.", "yield"),
        uses(/\bWindows\s*<\s*T\s*>\s*\(\s*this\s+IEnumerable\s*<\s*T\s*>/, "Write Windows<T> as an extension method on IEnumerable<T>.", "extension")],
      hints: ["Inside Windows keep a List<T> or a Queue<T> of the last few items. Add each new item, drop the oldest when there is one too many, and yield a copy whenever exactly size of them are held.",
        "Yield recent.ToArray(), never the list itself. Every window would otherwise be the same list, which goes on changing after you have handed it out.",
        "var windows = levels.Windows(size).ToList(); then walk it with an index i, whose reading number is i + 1. For the highest, start from windows[0] and change only for a LARGER sum. Rising is w.Windows(2).All(pair => pair[1] > pair[0])."],
      answer: `int size = int.Parse(Console.ReadLine() ?? "2");
var levels = new List<int>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "") levels.Add(int.Parse(line));

var windows = levels.Windows(size).ToList();
if (windows.Count == 0)
{
    Console.WriteLine("not enough readings");
    return;
}
int best = 0;
for (int i = 1; i < windows.Count; i++)
{
    if (windows[i].Sum() > windows[best].Sum()) best = i;
}
Console.WriteLine($"highest average {windows[best].Average():F1} from reading {best + 1}");
int rising = windows.FindIndex(w => w.Windows(2).All(pair => pair[1] > pair[0]));
Console.WriteLine(rising < 0 ? "never rising" : $"rising from reading {rising + 1}");

static class Sequences
{
    public static IEnumerable<T[]> Windows<T>(this IEnumerable<T> items, int size)
    {
        var recent = new Queue<T>();
        foreach (T item in items)
        {
            recent.Enqueue(item);
            if (recent.Count > size) recent.Dequeue();
            if (recent.Count == size) yield return recent.ToArray();
        }
    }
}` },

    /* ================================================================
       Unit 11 · Async, events and I/O (delays differ by 100 ms or more
       wherever the order of finishing shows)
       ================================================================ */
    "k-u11-ring": { unit: "U11", lesson: "11.1", kind: "algorithm", title: "A log that never fills up", tier: "stretch", minutes: 35,
      concepts: ["binary-files", "streams"], requires: ["modulo", "using-dispose"],
      statement: ["A weather station on a hill has room for only a small file, so once the file holds N readings each new one is written over the oldest. The first line is N (1 or more). Then comes one reading a line until the end, a whole number that may be below zero:", { ol: [
        "Make the binary file `log.bin` with a `BinaryWriter`. It starts with an `int`, the number of readings EVER logged, and after it come the slots, one `int` each. The first reading goes into slot 0, the next into slot 1, and after slot N - 1 comes slot 0 again.",
        "Log the readings one at a time: move to the reading's slot and write it, then move to the start and write the new count. Do not write the whole file again.",
        "Then read the file back with a `BinaryReader`. Print `kept K of T: …`, the readings still in the file from the oldest to the newest, separated by spaces. T is the number ever logged.",
        "Print `slots: …`, the same readings in the order they lie in the file, and `file B bytes`. When nothing was logged, both lists are the word `none`, and the file holds only its count."
      ] }],
      starter: `int size = int.Parse(Console.ReadLine() ?? "1");
using (var file = File.Create("log.bin"))
{
    using var writer = new BinaryWriter(file);
}
`,
      examples: [{ stdin: "4\n11\n12\n13\n14\n15\n16", out: "kept 4 of 6: 13 14 15 16\nslots: 15 16 13 14\nfile 20 bytes" }, { stdin: "5\n8\n-2\n0", out: "kept 3 of 3: 8 -2 0\nslots: 8 -2 0\nfile 16 bytes" }],
      hidden: [{ stdin: "3", out: "kept 0 of 0: none\nslots: none\nfile 4 bytes" }, { stdin: "1\n7\n9\n4", out: "kept 1 of 3: 4\nslots: 4\nfile 8 bytes" }, { stdin: "3\n5\n6\n7", out: "kept 3 of 3: 5 6 7\nslots: 5 6 7\nfile 16 bytes" }, { stdin: "3\n1\n2\n3\n4", out: "kept 3 of 4: 2 3 4\nslots: 4 2 3\nfile 16 bytes" }, { stdin: "2\n300\n-300\n70000\n-70000\n5\n6\n7", out: "kept 2 of 7: 6 7\nslots: 7 6\nfile 12 bytes" }],
      rules: [uses(/\bBinaryWriter\b/, "Write the file with a BinaryWriter.", "writer"), uses(/\bBinaryReader\b/, "Read it back with a BinaryReader.", "reader"), uses(/\.\s*Position\s*[+-]?=(?!=|\s*0L?\s*;)|\.\s*Seek\s*\((?!\s*0L?\s*,)/, "Write each reading in place: move to its slot with Position or Seek first.", "position")],
      hints: ["An int is 4 bytes, so slot s starts at byte 4 + 4 * s: the count comes first. Reading number k, counting from 0, goes into slot k % N.",
        "Setting file.Position before writer.Write(x) decides where the 4 bytes land. While the file is still filling, writing at its end makes it longer; after that it stays the same length.",
        "The file holds kept = Math.Min(count, N) readings, and the oldest is number count - kept. So go i = count - kept up to count - 1 and read slot i % N each time: file.Position = 4 + 4 * (i % size); reader.ReadInt32()."],
      answer: `int size = int.Parse(Console.ReadLine() ?? "1");
using (var file = File.Create("log.bin"))
using (var writer = new BinaryWriter(file))
{
    int logged = 0;
    writer.Write(logged);
    string? line;
    while ((line = Console.ReadLine()) is not null && line != "")
    {
        file.Position = 4 + 4 * (logged % size);
        writer.Write(int.Parse(line));
        logged++;
        file.Position = 0;
        writer.Write(logged);
    }
}

using (var file = File.OpenRead("log.bin"))
using (var reader = new BinaryReader(file))
{
    int count = reader.ReadInt32();
    int kept = Math.Min(count, size);
    var inFile = new List<int>();
    for (int slot = 0; slot < kept; slot++) inFile.Add(reader.ReadInt32());
    var oldestFirst = new List<int>();
    for (int i = count - kept; i < count; i++)
    {
        file.Position = 4 + 4 * (i % size);
        oldestFirst.Add(reader.ReadInt32());
    }
    Console.WriteLine($"kept {kept} of {count}: {Show(oldestFirst)}");
    Console.WriteLine($"slots: {Show(inFile)}");
    Console.WriteLine($"file {file.Length} bytes");
}

static string Show(List<int> xs) => xs.Count == 0 ? "none" : string.Join(" ", xs);` },

    "k-u11-two-phones": { unit: "U11", lesson: "11.2", kind: "algorithm", title: "Two phones, one shopping list", tier: "core", minutes: 30,
      concepts: ["json", "linq-group"], requires: ["records", "try-catch", "read-file"],
      fs: { "phone-a.json": "[{\"Item\":\"milk\",\"Quantity\":2,\"Edited\":10},{\"Item\":\"eggs\",\"Quantity\":6,\"Edited\":12}]", "phone-b.json": "[{\"Item\":\"milk\",\"Quantity\":0,\"Edited\":15},{\"Item\":\"bread\",\"Quantity\":1,\"Edited\":3}]" },
      statement: ["Two people keep the same shopping list, each on a phone, and both change it while they are out of signal. `phone-a.json` and `phone-b.json` each hold a list of `record Entry(string Item, int Quantity, int Edited)`, where Edited is the minute of the last change and a Quantity of 0 means the item is ticked off. An item is on one phone's list at most once. Merge the lists:", { ol: [
        "Read both files, phone-a first. For a file that is not there print `FILE: missing`, and for one that is not valid JSON print `FILE: not JSON`. Either way, go on as if that phone's list were empty. The files shown belong to the first example; in the second, `phone-a.json` holds only tea and there is no `phone-b.json`.",
        "For an item on both phones keep the entry edited LAST. If both were edited in the same minute, keep the larger quantity.",
        "Save every merged entry, the ones ticked off too, to `list.json`, with the items in ordinal order. Use the default options, so the file is one line. Then read the file back and print its text.",
        "Print `to buy: bread x 1, eggs x 6`, leaving out what is ticked off, or `to buy: nothing`."
      ] }],
      starter: `using System.Text.Json;

var merged = new List<Entry>();

record Entry(string Item, int Quantity, int Edited);
`,
      examples: [{ stdin: "", out: "[{\"Item\":\"bread\",\"Quantity\":1,\"Edited\":3},{\"Item\":\"eggs\",\"Quantity\":6,\"Edited\":12},{\"Item\":\"milk\",\"Quantity\":0,\"Edited\":15}]\nto buy: bread x 1, eggs x 6" }, { stdin: "", fs: { "phone-a.json": "[{\"Item\":\"tea\",\"Quantity\":1,\"Edited\":5}]" }, out: "phone-b.json: missing\n[{\"Item\":\"tea\",\"Quantity\":1,\"Edited\":5}]\nto buy: tea x 1" }],
      hidden: [{ stdin: "", fs: {}, out: "phone-a.json: missing\nphone-b.json: missing\n[]\nto buy: nothing" }, { stdin: "", fs: { "phone-a.json": "[{\"Item\":\"rice\",\"Quantity\":1,", "phone-b.json": "[{\"Item\":\"rice\",\"Quantity\":3,\"Edited\":1},{\"Item\":\"Tea\",\"Quantity\":1,\"Edited\":1}]" }, out: "phone-a.json: not JSON\n[{\"Item\":\"Tea\",\"Quantity\":1,\"Edited\":1},{\"Item\":\"rice\",\"Quantity\":3,\"Edited\":1}]\nto buy: Tea x 1, rice x 3" }, { stdin: "", fs: { "phone-a.json": "[{\"Item\":\"jam\",\"Quantity\":2,\"Edited\":7},{\"Item\":\"figs\",\"Quantity\":0,\"Edited\":7},{\"Item\":\"soap\",\"Quantity\":5,\"Edited\":2}]", "phone-b.json": "[{\"Item\":\"soap\",\"Quantity\":1,\"Edited\":9},{\"Item\":\"figs\",\"Quantity\":4,\"Edited\":7},{\"Item\":\"jam\",\"Quantity\":1,\"Edited\":7}]" }, out: "[{\"Item\":\"figs\",\"Quantity\":4,\"Edited\":7},{\"Item\":\"jam\",\"Quantity\":2,\"Edited\":7},{\"Item\":\"soap\",\"Quantity\":1,\"Edited\":9}]\nto buy: figs x 4, jam x 2, soap x 1" }, { stdin: "", fs: { "phone-a.json": "[]", "phone-b.json": "[{\"Item\":\"salt\",\"Quantity\":0,\"Edited\":30}]" }, out: "[{\"Item\":\"salt\",\"Quantity\":0,\"Edited\":30}]\nto buy: nothing" }, { stdin: "", fs: { "phone-a.json": "[{\"Item\":\"peas\",\"Quantity\":2,\"Edited\":40}]", "phone-b.json": "[{\"Item\":\"peas\",\"Quantity\":0,\"Edited\":39}]" }, out: "[{\"Item\":\"peas\",\"Quantity\":2,\"Edited\":40}]\nto buy: peas x 2" }],
      rules: [uses(/\bJsonSerializer\s*\.\s*Deserialize\b/, "Read the lists with JsonSerializer.Deserialize.", "deserialize"), uses(/\bJsonSerializer\s*\.\s*Serialize\b/, "Write the merged list with JsonSerializer.Serialize.", "serialize")],
      hints: ["Write one method that reads a phone's file and returns a List<Entry>. The two things that can go wrong are two different exceptions, FileNotFoundException and JsonException, and after either one the method returns an empty list.",
        "Put the two lists after each other with Concat and group them by Item. A group holds one entry or two, and you keep one of them.",
        "The entry to keep is g.OrderByDescending(e => e.Edited).ThenByDescending(e => e.Quantity).First(). Then .OrderBy(e => e.Item, StringComparer.Ordinal).ToList() is what you serialise."],
      answer: `using System.Text.Json;

var merged = Read("phone-a.json").Concat(Read("phone-b.json"))
    .GroupBy(e => e.Item)
    .Select(g => g.OrderByDescending(e => e.Edited).ThenByDescending(e => e.Quantity).First())
    .OrderBy(e => e.Item, StringComparer.Ordinal)
    .ToList();
File.WriteAllText("list.json", JsonSerializer.Serialize(merged));
Console.WriteLine(File.ReadAllText("list.json"));

var toBuy = merged.Where(e => e.Quantity > 0).Select(e => $"{e.Item} x {e.Quantity}").ToList();
Console.WriteLine($"to buy: {(toBuy.Count == 0 ? "nothing" : string.Join(", ", toBuy))}");

static List<Entry> Read(string path)
{
    try
    {
        return JsonSerializer.Deserialize<List<Entry>>(File.ReadAllText(path)) ?? new List<Entry>();
    }
    catch (FileNotFoundException) { Console.WriteLine($"{path}: missing"); }
    catch (JsonException) { Console.WriteLine($"{path}: not JSON"); }
    return new List<Entry>();
}

record Entry(string Item, int Quantity, int Edited);` },

    "k-u11-table": { unit: "U11", lesson: "11.7", kind: "algorithm", title: "A table for tonight", tier: "stretch", minutes: 35,
      concepts: ["cancellation", "when-all"], requires: ["async-await"],
      statement: ["You want a table for tonight and ask every restaurant at once. As soon as ONE says yes you stop asking the others, or you would end up with two tables. Each line until the end is `NAME MS ANSWER`: the answer, `yes` or `no`, comes after MS milliseconds. Every name is one word, and no two times are closer than 100:", { ol: [
        "Write `static async Task<bool> AskAsync(int ms, bool free, CancellationToken token)`, which waits with `Task.Delay(ms, token)` and returns the answer. Start one for every restaurant before you wait for any of them.",
        "Wait for the answers as they arrive, with `Task.WhenAny` and no `.Wait()` or `.GetResult()`. A `no` is not the end, but at the first `yes` cancel all the questions still open.",
        "Then print one line for each restaurant, in the order of the input: `NAME: booked` for the first yes, `NAME: full` for a no that arrived before it, and `NAME: cancelled` for a question that was stopped.",
        "Last print `table at NAME`, or `no table tonight` when nobody said yes."
      ] }],
      starter: `var asked = new List<(string Name, int Ms, bool Free)>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    var p = line.Split(' ');
    asked.Add((p[0], int.Parse(p[1]), p[2] == "yes"));
}
`,
      examples: [{ stdin: "Olive 350 yes\nSpice 50 no\nHarbour 200 yes", out: "Olive: cancelled\nSpice: full\nHarbour: booked\ntable at Harbour" }, { stdin: "Olive 150 no\nSpice 20 no", out: "Olive: full\nSpice: full\nno table tonight" }],
      hidden: [{ stdin: "", out: "no table tonight" }, { stdin: "Nonna 40 yes", out: "Nonna: booked\ntable at Nonna" }, { stdin: "A 300 no\nB 30 yes\nC 160 yes", out: "A: cancelled\nB: booked\nC: cancelled\ntable at B" }, { stdin: "A 30 no\nB 160 no\nC 290 yes\nD 420 no", out: "A: full\nB: full\nC: booked\nD: cancelled\ntable at C" }],
      rules: [uses(/\bTask\s*\.\s*WhenAny\b/, "Wait for the next answer with Task.WhenAny.", "when-any"), uses(/\.\s*Cancel(?:Async)?\s*\(/, "Stop the open questions with Cancel().", "cancel"), uses(/\bTask\s*\.\s*Delay\s*\([^;]*,\s*\w[^;]*\)/, "Pass the token to Task.Delay.", "token"), bans(/\.\s*(?:Wait|GetResult)\s*\(/, "Do not block: no Wait() and no GetResult().", "no-block")],
      hints: ["Keep the tasks twice: an array in the order of the input for the last lines, and a List of those still open. Task.WhenAny(open) gives the next one to finish; take it out of the list.",
        "One CancellationTokenSource is enough: every AskAsync gets its Token. When a task's answer is true, remember that task, call Cancel() and leave the loop.",
        "At the end tasks[i] == winner is booked, a cancelled task has IsCanceled true, and the rest are full. First let the cancelled ones finish: try { await Task.WhenAll(tasks); } catch (OperationCanceledException) { }"],
      answer: `var asked = new List<(string Name, int Ms, bool Free)>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    var p = line.Split(' ');
    asked.Add((p[0], int.Parse(p[1]), p[2] == "yes"));
}

using var cts = new CancellationTokenSource();
Task<bool>[] tasks = asked.Select(a => AskAsync(a.Ms, a.Free, cts.Token)).ToArray();
var open = tasks.ToList();
Task<bool>? winner = null;
while (open.Count > 0 && winner is null)
{
    var answered = await Task.WhenAny(open);
    open.Remove(answered);
    if (await answered)
    {
        winner = answered;
        cts.Cancel();
    }
}
try { await Task.WhenAll(tasks); }
catch (OperationCanceledException) { }

string table = "no table tonight";
for (int i = 0; i < tasks.Length; i++)
{
    if (tasks[i] == winner)
    {
        table = $"table at {asked[i].Name}";
        Console.WriteLine($"{asked[i].Name}: booked");
    }
    else Console.WriteLine($"{asked[i].Name}: {(tasks[i].IsCanceled ? "cancelled" : "full")}");
}
Console.WriteLine(table);

static async Task<bool> AskAsync(int ms, bool free, CancellationToken token)
{
    await Task.Delay(ms, token);
    return free;
}` },

    "k-u11-stations": { unit: "U11", lesson: "11.8", kind: "refactor", title: "Do not queue for the weather", tier: "core", minutes: 25,
      concepts: ["async-pitfalls", "when-all"], requires: ["async-await", "records"],
      statement: ["A page shows the temperature at several weather stations. Each line is `STATION MS READING`: the station answers after MS milliseconds, with a whole number of degrees or with `down`, which makes the request fail. The starter prints the right page, but it asks one station, waits for it, and only then asks the next, so ten slow stations take ten times as long. Refactor it:", { ol: [
        "Keep the output exactly the same: the stations in the order of the input, whichever answers first, and the FIRST of the warmest ones on a tie.",
        "Start every request before you wait for any of them, and wait for them all together with `Task.WhenAll`.",
        "One station that is down must not lose the others. Catch its exception in an async method of your own that handles one station.",
        "No `async void`, no `.Wait()` and no `.Result`."
      ] }],
      starter: `var stations = new List<string[]>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "") stations.Add(line.Split(' '));

int answered = 0, down = 0, highest = 0;
string warmest = "";
foreach (string[] s in stations)
{
    try
    {
        int degrees = await FetchAsync(int.Parse(s[1]), s[2]);
        Console.WriteLine($"{s[0]}: {degrees} degrees");
        if (answered == 0 || degrees > highest)
        {
            highest = degrees;
            warmest = s[0];
        }
        answered++;
    }
    catch (HttpRequestException)
    {
        Console.WriteLine($"{s[0]}: no answer");
        down++;
    }
}
Console.WriteLine(answered == 0 ? "no readings" : $"warmest {warmest}, {highest} degrees");
Console.WriteLine($"{answered} answered, {down} down");

static async Task<int> FetchAsync(int ms, string reading)
{
    await Task.Delay(ms);
    if (reading == "down") throw new HttpRequestException("503");
    return int.Parse(reading);
}
`,
      examples: [{ stdin: "Leeds 240 11\nHull 20 down\nYork 130 14", out: "Leeds: 11 degrees\nHull: no answer\nYork: 14 degrees\nwarmest York, 14 degrees\n2 answered, 1 down" }, { stdin: "Wick 30 -4\nOban 150 -4", out: "Wick: -4 degrees\nOban: -4 degrees\nwarmest Wick, -4 degrees\n2 answered, 0 down" }],
      hidden: [{ stdin: "", out: "no readings\n0 answered, 0 down" }, { stdin: "Ayr 120 down\nEly 10 down", out: "Ayr: no answer\nEly: no answer\nno readings\n0 answered, 2 down" }, { stdin: "Bath 330 9\nDeal 220 12\nLooe 110 12\nRhyl 5 3", out: "Bath: 9 degrees\nDeal: 12 degrees\nLooe: 12 degrees\nRhyl: 3 degrees\nwarmest Deal, 12 degrees\n4 answered, 0 down" }, { stdin: "Alness 10 down\nKeld 120 -9\nTain 230 -7", out: "Alness: no answer\nKeld: -9 degrees\nTain: -7 degrees\nwarmest Tain, -7 degrees\n2 answered, 1 down" }],
      rules: [uses(/\bTask\s*\.\s*WhenAll\b/, "Wait for every request together with Task.WhenAll.", "when-all"), atLeast(/\basync\s+(?:Task|ValueTask)\b/g, 2, "Handle one station, its exception too, in an async method of your own beside FetchAsync.", "own-method"), bans(/\basync\s+void\b/, "async Task, never async void.", "no-async-void"), bans(/\.\s*Result\b|\.\s*(?:Wait|GetResult)\s*\(/, "No .Result and no .Wait(): use what await gives back.", "no-block")],
      hints: ["Give the outcome of one station a shape of its own, such as record Reading(string Station, int? Degrees), where null means no answer.",
        "AskAsync(string[] s) awaits FetchAsync inside its own try and returns a Reading either way, so none of the tasks that WhenAll waits for ever fails.",
        "Reading[] readings = await Task.WhenAll(stations.Select(AskAsync)); — the array is in the order of the input. Printing, counting and finding the warmest are then an ordinary loop with no await in it."],
      answer: `var stations = new List<string[]>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "") stations.Add(line.Split(' '));

Reading[] readings = await Task.WhenAll(stations.Select(AskAsync));
foreach (var r in readings)
    Console.WriteLine($"{r.Station}: {(r.Degrees is null ? "no answer" : $"{r.Degrees} degrees")}");

var answered = readings.Where(r => r.Degrees is not null).ToList();
var warmest = answered.MaxBy(r => r.Degrees);
Console.WriteLine(warmest is null ? "no readings" : $"warmest {warmest.Station}, {warmest.Degrees} degrees");
Console.WriteLine($"{answered.Count} answered, {readings.Length - answered.Count} down");

static async Task<Reading> AskAsync(string[] s)
{
    try { return new Reading(s[0], await FetchAsync(int.Parse(s[1]), s[2])); }
    catch (HttpRequestException) { return new Reading(s[0], null); }
}

static async Task<int> FetchAsync(int ms, string reading)
{
    await Task.Delay(ms);
    if (reading == "down") throw new HttpRequestException("503");
    return int.Parse(reading);
}

record Reading(string Station, int? Degrees);` },

    /* ================================================================
       Unit 12 · Data structures and algorithms (written by hand)
       ================================================================ */
    "k-u12-price-band": { unit: "U12", lesson: "12.3", kind: "refactor", title: "Sold for between", tier: "core", minutes: 25,
      concepts: ["binary-search", "big-o"], requires: ["int-division"],
      statement: ["An estate agent has the prices of every house sold in the county, in thousands of pounds, already sorted from low to high. The first line holds them all (it may be empty). Then each line until the end is a question, `LOW HIGH`, with LOW never above HIGH: how many houses sold for at least LOW and at most HIGH, and what was the cheapest of them? The starter reads every price for every question, which is O(n) each time, although the prices are sorted. Refactor it:", { ol: [
        "Keep the output exactly the same.",
        "Write `int FirstAtLeast(int[] prices, int target)`: a binary search for the index of the FIRST price that is `target` or more, or `prices.Length` when every price is lower. Several houses may have sold for the same price.",
        "Answer each question from that method alone, in O(log n), with no loop over the prices. The program needs only two loops: one reads the questions and one halves.",
        "Write the search by hand: no `BinarySearch` from the library, and no `Where` or `Count(…)`."
      ] }],
      starter: `int[] prices = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    int low = int.Parse(p[0]), high = int.Parse(p[1]);
    int sold = 0, cheapest = 0;
    foreach (int price in prices)
    {
        if (price < low || price > high) continue;
        if (sold == 0) cheapest = price;
        sold++;
    }
    Console.WriteLine(sold == 0 ? $"{low} to {high}: 0 sold" : $"{low} to {high}: {sold} sold, cheapest {cheapest}");
}
`,
      examples: [{ stdin: "140 155 155 155 180 210 330\n150 200\n155 155\n215 300", out: "150 to 200: 4 sold, cheapest 155\n155 to 155: 3 sold, cheapest 155\n215 to 300: 0 sold" }, { stdin: "95\n0 94\n95 95\n96 500", out: "0 to 94: 0 sold\n95 to 95: 1 sold, cheapest 95\n96 to 500: 0 sold" }],
      hidden: [{ stdin: "\n100 200", out: "100 to 200: 0 sold" }, { stdin: "120 120 120 120\n120 120\n0 119\n121 130\n0 999", out: "120 to 120: 4 sold, cheapest 120\n0 to 119: 0 sold\n121 to 130: 0 sold\n0 to 999: 4 sold, cheapest 120" }, { stdin: "100 200 300 400 500 600 700 800\n100 800\n101 799\n800 900\n0 100\n350 350\n400 500", out: "100 to 800: 8 sold, cheapest 100\n101 to 799: 6 sold, cheapest 200\n800 to 900: 1 sold, cheapest 800\n0 to 100: 1 sold, cheapest 100\n350 to 350: 0 sold\n400 to 500: 2 sold, cheapest 400" }, { stdin: "100 100 200 200 200 300 300\n100 200\n200 300\n150 299", out: "100 to 200: 5 sold, cheapest 100\n200 to 300: 5 sold, cheapest 200\n150 to 299: 3 sold, cheapest 200" }],
      rules: [uses(/\bint\s+FirstAtLeast\s*\(/, "Write int FirstAtLeast(int[] prices, int target).", "method"),
        uses(/\/\s*2\b|>>>?\s*1\b/, "Halve the part still to search at every step.", "halve"),
        loops(2, "Use no more than two loops: one to read the questions and one to search by halving."),
        bans(/\bBinarySearch\s*\(\s*prices\b|\bArray\s*\.\s*(?:BinarySearch|FindIndex|FindAll|IndexOf)\b|\.\s*(?:Where|Count|TakeWhile|SkipWhile|First|FirstOrDefault|Any)\s*\(|\bforeach\b/, "Search by hand: no BinarySearch, no LINQ and no foreach over the prices.", "by-hand")],
      hints: ["Keep two indexes: every price before lo is known to be too low, and every price from hi on is known to be high enough. Start with lo = 0 and hi = prices.Length, and stop when they meet.",
        "Look at the middle price. If it is below target, the answer lies after it: lo = mid + 1. Otherwise mid may itself be the answer: hi = mid.",
        "The band starts at from = FirstAtLeast(prices, low) and ends just before to = FirstAtLeast(prices, high + 1). So to - from houses sold, and when that is not 0 the cheapest is prices[from]."],
      answer: `int[] prices = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    int low = int.Parse(p[0]), high = int.Parse(p[1]);
    int from = FirstAtLeast(prices, low);
    int sold = FirstAtLeast(prices, high + 1) - from;
    Console.WriteLine(sold == 0 ? $"{low} to {high}: 0 sold" : $"{low} to {high}: {sold} sold, cheapest {prices[from]}");
}

static int FirstAtLeast(int[] prices, int target)
{
    int lo = 0, hi = prices.Length;
    while (lo < hi)
    {
        int mid = lo + (hi - lo) / 2;
        if (prices[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}` },

    "k-u12-recent": { unit: "U12", lesson: "12.7", kind: "algorithm", title: "Recently opened", tier: "stretch", minutes: 35,
      concepts: ["linked-list", "big-o"], requires: ["dictionary", "class-object"],
      statement: ["An editor remembers the last N files you opened. Moving a file to the front of a `List` shifts all the others, which is O(n). With a doubly linked list of your own, and a `Dictionary` from each name to its node, every command is O(1). The first line is N (1 or more), then one command a line until the end:", { ol: [
        "`open F` puts F at the front, or moves it there if it is already in the list. When that makes more than N files, the one opened longest ago drops out and the program prints `forgot G`, where G is its name.",
        "`remove F` takes F out of the list and prints nothing, or prints `no F` when it is not there.",
        "Each node knows the next node and the one before it. `open` and `remove` change those links and never walk the list, so the program needs only three loops: one to read and two to print.",
        "At the end print `newest first: C, B, A` by following the links one way, and `oldest first: A, B, C` by following them the other way. For an empty list each prints `none`. Build the text as you follow the links: apart from the `Dictionary`, use no library collection, not even a `List` to print from."
      ] }],
      starter: `int size = int.Parse(Console.ReadLine() ?? "1");
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
}

class Node
{
    public string Name { get; }
    public Node? Next, Previous;
    public Node(string name) => Name = name;
}
`,
      examples: [{ stdin: "3\nopen a.cs\nopen b.cs\nopen c.cs\nopen a.cs\nopen d.cs", out: "forgot b.cs\nnewest first: d.cs, a.cs, c.cs\noldest first: c.cs, a.cs, d.cs" }, { stdin: "2\nopen a.cs\nopen b.cs\nremove a.cs\nremove a.cs\nopen c.cs", out: "no a.cs\nnewest first: c.cs, b.cs\noldest first: b.cs, c.cs" }],
      hidden: [{ stdin: "4", out: "newest first: none\noldest first: none" }, { stdin: "1\nopen a\nopen a\nopen b\nremove b\nopen c", out: "forgot a\nnewest first: c\noldest first: c" }, { stdin: "3\nopen a\nopen b\nopen c\nremove b\nopen a\nopen d\nopen e", out: "forgot c\nnewest first: e, d, a\noldest first: a, d, e" }, { stdin: "3\nopen a\nopen b\nremove a\nremove b\nremove b\nopen z\nopen z", out: "no b\nnewest first: z\noldest first: z" }, { stdin: "2\nopen a\nopen b\nopen a\nremove a\nopen c\nopen b\nopen a", out: "forgot c\nnewest first: a, b\noldest first: b, a" }],
      rules: [bans(/\b(?:LinkedList|List|Queue|Stack|HashSet|SortedSet|OrderedDictionary)\s*</, "Your own nodes hold the list: no library List, LinkedList, Queue, Stack or HashSet.", "own-list"),
        uses(/\bDictionary\s*<\s*string\s*,/, "Find a node by its name with a Dictionary.", "dictionary"),
        loops(3, "Use no more than three loops: one to read and two to print. Nothing walks the list to find a node.")],
      hints: ["Write two small methods and build everything from them: Unlink(node) takes a node out wherever it is, and PutFirst(node) links it in at the front. Opening a known file is one and then the other.",
        "Unlink has four links to think about: the neighbour before (or first, when there is none) must point past the node, and so must the neighbour after (or last, when there is none).",
        "void Unlink(Node n) { if (n.Previous is null) first = n.Next; else n.Previous.Next = n.Next; if (n.Next is null) last = n.Previous; else n.Next.Previous = n.Previous; } — when the dictionary grows past N, the file to forget is last: unlink it AND take its name out of the dictionary."],
      answer: `var recent = new RecentFiles(int.Parse(Console.ReadLine() ?? "1"));
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    if (p[0] == "open")
    {
        string? forgotten = recent.Open(p[1]);
        if (forgotten is not null) Console.WriteLine($"forgot {forgotten}");
    }
    else if (!recent.Remove(p[1])) Console.WriteLine($"no {p[1]}");
}
Console.WriteLine($"newest first: {recent.NewestFirst()}");
Console.WriteLine($"oldest first: {recent.OldestFirst()}");

class Node
{
    public string Name { get; }
    public Node? Next, Previous;
    public Node(string name) => Name = name;
}

class RecentFiles
{
    private readonly int size;
    private readonly Dictionary<string, Node> nodes = new();
    private Node? first, last;
    public RecentFiles(int size) => this.size = size;

    public string? Open(string name)
    {
        if (nodes.TryGetValue(name, out var node)) Unlink(node);
        else
        {
            node = new Node(name);
            nodes[name] = node;
        }
        PutFirst(node);
        if (nodes.Count <= size || last is null) return null;
        string forgotten = last.Name;
        Remove(forgotten);
        return forgotten;
    }

    public bool Remove(string name)
    {
        if (!nodes.Remove(name, out var node)) return false;
        Unlink(node);
        return true;
    }

    private void PutFirst(Node node)
    {
        node.Previous = null;
        node.Next = first;
        if (first is null) last = node;
        else first.Previous = node;
        first = node;
    }

    private void Unlink(Node node)
    {
        if (node.Previous is null) first = node.Next;
        else node.Previous.Next = node.Next;
        if (node.Next is null) last = node.Previous;
        else node.Next.Previous = node.Previous;
    }

    public string NewestFirst()
    {
        string text = "";
        for (var n = first; n is not null; n = n.Next) text += text == "" ? n.Name : $", {n.Name}";
        return text == "" ? "none" : text;
    }

    public string OldestFirst()
    {
        string text = "";
        for (var n = last; n is not null; n = n.Previous) text += text == "" ? n.Name : $", {n.Name}";
        return text == "" ? "none" : text;
    }
}` },

    "k-u12-bird-count": { unit: "U12", lesson: "12.10", kind: "algorithm", title: "Count the garden birds", tier: "core", minutes: 35,
      concepts: ["hash-table", "big-o"], requires: ["class-object"],
      statement: ["For one hour a year people count the birds in their garden. Each line until the end is `BIRD N`: one word in small letters and how many were seen. Keep the counts in a hash table of your own that grows as it fills, so that finding a bird stays O(1):", { ol: [
        "The table starts with 4 slots, and each slot holds a chain. The hash of a word starts at `int h = 0` and does `h = h * 31 + c` for each letter; the slot is `(h & 0x7FFFFFFF) % slots`. A new bird goes at the end of its chain, and a bird already in the table has N added to its count.",
        "Before a NEW bird goes in, check the load: if the kinds of bird, the new one included, would be more than three quarters of the slots, first double the slots and print `grow to S slots`. Growing moves every bird to its new slot, taking the old slots from 0 upwards and each chain from its start.",
        "At the end print each slot that is not empty, from slot 0 upwards, as `2: robin=3, wren=1`.",
        "Last print `K kinds, B birds, longest chain L`, which is `0 kinds, 0 birds, longest chain 0` for an empty garden."
      ] }],
      starter: `string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
}

class BirdTable
{
}
`,
      examples: [{ stdin: "robin 2\nwren 1\nrobin 1\njay 1", out: "0: wren=1\n2: robin=3, jay=1\n3 kinds, 5 birds, longest chain 2" }, { stdin: "robin 1\nwren 2\njay 1\nrook 3", out: "grow to 8 slots\n1: rook=3\n2: robin=1, jay=1\n4: wren=2\n4 kinds, 7 birds, longest chain 2" }],
      hidden: [{ stdin: "", out: "0 kinds, 0 birds, longest chain 0" }, { stdin: "wren 1\nrobin 2\njay 1\nrobin 4\nwren 1\njay 1", out: "0: wren=2\n2: robin=6, jay=2\n3 kinds, 10 birds, longest chain 2" }, { stdin: "robin 1\njay 1\nrook 1\nwren 2", out: "grow to 8 slots\n1: rook=1\n2: robin=1, jay=1\n4: wren=2\n4 kinds, 5 birds, longest chain 2" }, { stdin: "starling 9\npheasant 1\nblackbird 2\ngoldfinch 5\nstarling 3", out: "grow to 8 slots\n0: starling=12, pheasant=1, blackbird=2, goldfinch=5\n4 kinds, 20 birds, longest chain 4" }, { stdin: "robin 1\nmagpie 2\nrook 6\nwren 1\nblackbird 1\ntit 4\nmagpie 1\ncrow 2\nstarling 7\nsparrow 12", out: "grow to 8 slots\ngrow to 16 slots\n4: wren=1\n7: crow=2\n8: blackbird=1, starling=7\n9: magpie=3, rook=6\n10: robin=1\n12: sparrow=12\n15: tit=4\n9 kinds, 37 birds, longest chain 2" }, { stdin: "collareddove 2\ngreattit 1\nchaffinch 3\nwoodpigeon 5\ndunnock 1\nsiskin 2\nnuthatch 1\ncrow 1\ntit 2\nrook 1\nmagpie 2\ngoldfinch 1\nrobin 1\ngoldfinch 4\nwoodpigeon 1", out: "grow to 8 slots\ngrow to 16 slots\ngrow to 32 slots\n3: woodpigeon=6\n6: chaffinch=3, dunnock=1\n10: robin=1\n16: goldfinch=5\n18: greattit=1\n19: siskin=2, nuthatch=1\n22: collareddove=2\n23: crow=1\n25: rook=1, magpie=2\n31: tit=2\n13 kinds, 28 birds, longest chain 2" }],
      rules: [bans(/\b(?:Dictionary|HashSet|SortedDictionary|SortedSet|SortedList|Hashtable|OrderedDictionary)\b|\bToDictionary\b|\bGroupBy\b|\bToLookup\b/, "Build the table yourself: no Dictionary, HashSet or GroupBy.", "own-table"), bans(/\bGetHashCode\b/, "Use the hash in the statement: GetHashCode gives different numbers on every run.", "own-hash")],
      hints: ["The table is an array of lists: List<(string Bird, int Count)>[]. A tuple in a list cannot be changed in place, so replace it with a new one, or let each entry be a small class.",
        "Adding has three steps in this order: look along the chain for the bird and add to its count if it is there; if it is not, grow when (kinds + 1) * 4 > slots.Length * 3; then work out the slot AGAIN, because growing changed it, and put the bird at the end of that chain.",
        "Grow: var old = slots; slots = Empty(old.Length * 2); foreach (var chain in old) foreach (var e in chain) slots[Slot(e.Bird)].Add(e); — Slot must use the new length, so change the array first."],
      answer: `var table = new BirdTable();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    table.Add(p[0], int.Parse(p[1]));
}
table.Show();

class BirdTable
{
    private class Entry
    {
        public string Bird { get; }
        public int Count { get; set; }
        public Entry(string bird, int count)
        {
            Bird = bird;
            Count = count;
        }
    }

    private List<Entry>[] slots = Empty(4);
    private int kinds;

    private static List<Entry>[] Empty(int size)
    {
        var chains = new List<Entry>[size];
        for (int i = 0; i < size; i++) chains[i] = new List<Entry>();
        return chains;
    }

    private int Slot(string word)
    {
        int h = 0;
        foreach (char c in word) h = h * 31 + c;
        return (h & 0x7FFFFFFF) % slots.Length;
    }

    public void Add(string bird, int count)
    {
        foreach (var e in slots[Slot(bird)])
        {
            if (e.Bird != bird) continue;
            e.Count += count;
            return;
        }
        if ((kinds + 1) * 4 > slots.Length * 3) Grow();
        slots[Slot(bird)].Add(new Entry(bird, count));
        kinds++;
    }

    private void Grow()
    {
        var old = slots;
        slots = Empty(old.Length * 2);
        foreach (var chain in old)
        {
            foreach (var e in chain) slots[Slot(e.Bird)].Add(e);
        }
        Console.WriteLine($"grow to {slots.Length} slots");
    }

    public void Show()
    {
        int birds = 0, longest = 0;
        for (int i = 0; i < slots.Length; i++)
        {
            if (slots[i].Count == 0) continue;
            Console.WriteLine($"{i}: {string.Join(", ", slots[i].Select(e => $"{e.Bird}={e.Count}"))}");
            birds += slots[i].Sum(e => e.Count);
            longest = Math.Max(longest, slots[i].Count);
        }
        Console.WriteLine($"{kinds} kinds, {birds} birds, longest chain {longest}");
    }
}` },

    "k-u12-dentist": { unit: "U12", lesson: "12.11", kind: "algorithm", title: "The dentist's diary", tier: "stretch", minutes: 35,
      concepts: ["bst", "stack-frames"], requires: ["class-object", "string-methods"],
      statement: ["Every appointment at a dentist's takes 30 minutes. Keep the bookings in a binary search tree of your own, ordered by start time, so that a booking near a given time is found by walking down one path. Times are `HH:MM`, all on one day. Read one command a line until the end:", { ol: [
        "`book HH:MM NAME` fits when no booking starts LESS than 30 minutes before or after it. Then it goes into the tree, as a new leaf, and the program prints `booked HH:MM NAME`. Otherwise print `HH:MM clashes with HH:MM NAME`, naming the booking in the way, or the earlier one when there are two.",
        "`next HH:MM` prints `next: HH:MM NAME`, the first booking that starts at that time or later, or `nothing from HH:MM`. Both commands go down from the root, left or right at each node; neither lists the whole tree first.",
        "At the end print `diary: 09:00 Ada, 09:30 Kai`, every booking in time order from one recursive walk, or `diary: empty`.",
        "Last print `height H`: the number of nodes on the longest path from the root down, found by recursion. An empty tree has height 0."
      ] }],
      starter: `string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
}

class Node
{
    public int Start { get; }
    public string Name { get; }
    public Node? Left, Right;
    public Node(int start, string name)
    {
        Start = start;
        Name = name;
    }
}
`,
      examples: [{ stdin: "book 10:00 Ada\nbook 09:30 Kai\nbook 10:15 Lin\nbook 11:00 Moe\nnext 09:31\nnext 11:01", out: "booked 10:00 Ada\nbooked 09:30 Kai\n10:15 clashes with 10:00 Ada\nbooked 11:00 Moe\nnext: 10:00 Ada\nnothing from 11:01\ndiary: 09:30 Kai, 10:00 Ada, 11:00 Moe\nheight 2" }, { stdin: "next 09:00", out: "nothing from 09:00\ndiary: empty\nheight 0" }],
      hidden: [{ stdin: "book 09:00 A\nbook 09:50 B\nbook 09:25 C\nbook 09:21 D\nbook 08:31 E\nbook 08:30 F", out: "booked 09:00 A\nbooked 09:50 B\n09:25 clashes with 09:00 A\n09:21 clashes with 09:00 A\n08:31 clashes with 09:00 A\nbooked 08:30 F\ndiary: 08:30 F, 09:00 A, 09:50 B\nheight 2" }, { stdin: "book 09:50 B\nbook 09:00 A\nbook 09:21 D", out: "booked 09:50 B\nbooked 09:00 A\n09:21 clashes with 09:00 A\ndiary: 09:00 A, 09:50 B\nheight 2" }, { stdin: "book 12:00 a\nbook 09:00 b\nbook 15:00 c\nbook 10:00 d\nbook 11:00 e\nbook 10:30 f\nnext 10:01\nnext 11:00\nnext 11:01\nnext 12:01\nnext 00:00\nbook 11:40 g", out: "booked 12:00 a\nbooked 09:00 b\nbooked 15:00 c\nbooked 10:00 d\nbooked 11:00 e\nbooked 10:30 f\nnext: 10:30 f\nnext: 11:00 e\nnext: 12:00 a\nnext: 15:00 c\nnext: 09:00 b\n11:40 clashes with 12:00 a\ndiary: 09:00 b, 10:00 d, 10:30 f, 11:00 e, 12:00 a, 15:00 c\nheight 5" }, { stdin: "book 08:00 a\nbook 08:30 b\nbook 09:00 c\nbook 09:30 d\nbook 08:30 e", out: "booked 08:00 a\nbooked 08:30 b\nbooked 09:00 c\nbooked 09:30 d\n08:30 clashes with 08:30 b\ndiary: 08:00 a, 08:30 b, 09:00 c, 09:30 d\nheight 4" }],
      rules: [bans(/\b(?:SortedSet|SortedDictionary|SortedList|PriorityQueue)\b|\.\s*(?:Sort|Order|OrderBy|MinBy)\s*\(|(?:[)\]]|\b(?!Math\b)\w+)\s*\.\s*Min\s*\(|\bBinarySearch\s*\(/, "Let your tree keep the order: no sorted collection, no Sort, OrderBy or Min over the bookings.", "own-tree")],
      hints: ["Both commands need the same search: the first booking that starts at time t or later. Walk down from the root. A node that starts too early sends you right; any other node is the best so far, and you go left to look for an earlier one.",
        "A booking at t clashes with every start from t - 29 to t + 29. So find the first booking from t - 29 on: if it starts at t + 29 or before, it is the earlier of the clashes, and if not there is none.",
        "Node? First(int t) { Node? best = null; for (var n = root; n is not null; n = n.Start >= t ? n.Left : n.Right) if (n.Start >= t) best = n; return best; } — and the height is n is null ? 0 : 1 + Math.Max(Height(n.Left), Height(n.Right))."],
      answer: `var diary = new Diary();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    int start = int.Parse(p[1][..2]) * 60 + int.Parse(p[1][3..]);
    if (p[0] == "book")
    {
        Node? clash = diary.First(start - 29);
        if (clash is not null && clash.Start <= start + 29) Console.WriteLine($"{p[1]} clashes with {clash}");
        else
        {
            diary.Add(start, p[2]);
            Console.WriteLine($"booked {p[1]} {p[2]}");
        }
    }
    else
    {
        Node? next = diary.First(start);
        Console.WriteLine(next is null ? $"nothing from {p[1]}" : $"next: {next}");
    }
}
var all = diary.InOrder();
Console.WriteLine($"diary: {(all.Count == 0 ? "empty" : string.Join(", ", all))}");
Console.WriteLine($"height {diary.Height()}");

class Node
{
    public int Start { get; }
    public string Name { get; }
    public Node? Left, Right;
    public Node(int start, string name)
    {
        Start = start;
        Name = name;
    }
    public override string ToString() => $"{Start / 60:D2}:{Start % 60:D2} {Name}";
}

class Diary
{
    private Node? root;

    public void Add(int start, string name) => root = Add(root, start, name);

    private static Node Add(Node? n, int start, string name)
    {
        if (n is null) return new Node(start, name);
        if (start < n.Start) n.Left = Add(n.Left, start, name);
        else n.Right = Add(n.Right, start, name);
        return n;
    }

    public Node? First(int from)
    {
        Node? best = null;
        var n = root;
        while (n is not null)
        {
            if (n.Start >= from)
            {
                best = n;
                n = n.Left;
            }
            else n = n.Right;
        }
        return best;
    }

    public List<Node> InOrder()
    {
        var found = new List<Node>();
        Walk(root, found);
        return found;
    }

    private static void Walk(Node? n, List<Node> found)
    {
        if (n is null) return;
        Walk(n.Left, found);
        found.Add(n);
        Walk(n.Right, found);
    }

    public int Height() => Height(root);

    private static int Height(Node? n) => n is null ? 0 : 1 + Math.Max(Height(n.Left), Height(n.Right));
}` }

  } });
})();

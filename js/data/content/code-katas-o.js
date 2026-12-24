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

enum Doors { Closed, Open }` }

  } });
})();

/* Kurenai OS — data/content/code-d4b.js
   Code · deepening module D4, Software design and architecture · Part B ·
   The shape of an application, D4.7–D4.10 (docs/code-plan.md §3.2), in the
   app on the FULL runtime (where: "sandbox", invariant 105).
   One small domain runs through all four: the booking desk of a small
   ferry. Its types (D4.7), where they are kept (D4.8), how a "no" travels
   (D4.9) and which part may know which (D4.10). Everything is wired by
   hand: the in-app runtime has no Microsoft.Extensions packages, and D4C
   uses the real ones. Sources are String.raw templates; every program
   agrees with .NET (tools/cs_diff.mjs).                                 */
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
  /* boxes and arrows: nodes { name: [x, y] }, arrows "from>to" or "from>to:label" */
  function boxes(nodes, links, cap, o) {
    o = o || {};
    var items = Object.keys(nodes).map(function (k) { return { node: k, t: k, at: nodes[k], shape: "pill", w: o.w || 84, h: 30, c: (o.hot || []).indexOf(k) >= 0 ? "danger" : null }; });
    links.forEach(function (l) { var m = l.split(":"), e = { edge: m[0].split(">"), dir: true }; if (m[1]) e.label = m[1]; items.push(e); });
    return { fig: { w: o.width || 460, h: o.height || 130, items: items, cap: cap } };
  }

  /* ================================================================
     D4.7 Modelling the domain
     ================================================================ */
  K.add({ concepts: {
    "domain-values": { name: "Values with a name", lesson: "D4.7", about: "Money and Places in place of int; equal when their parts are equal" },
    "checked-creation": { name: "Checked on the way in", lesson: "D4.7", about: "a private constructor and one way to make the type, so every one is right" },
    "state-types": { name: "A type for each state", lesson: "D4.7", about: "Held, Paid and Cancelled hold only what is true of them" },
    "rule-owner": { name: "One object keeps the rule", lesson: "D4.7", about: "every change goes through the object that can see enough to refuse" }
  } });
  lesson("D4.7", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "D4.1 to D4.6 arranged **behaviour**. This part is about the shape of a whole program, and it follows one example: the booking desk of a small ferry.",
        "The **domain** is the part of the world the program is about. Here: sailings, places, fares and bookings.",
        "Most first versions write the domain in `int`, `string` and `bool`. The compiler then has nothing to say when the values make no sense."
      ] },
      run("loose", "two lines of nonsense, and no complaint", C`Console.WriteLine(Fare(4, 2, 850));      // sailing 4, for 2 people
Console.WriteLine(Fare(2, 4, 850));      // the same call, two arguments swapped

var odd = new Booking { Name = "Ada", Places = -3, Paid = true, Cancelled = true };
Console.WriteLine($"{odd.Name}: {odd.Places} places, paid {odd.Paid}, cancelled {odd.Cancelled}");

static string Fare(int sailing, int places, int pence) =>
    $"sailing {sailing}: {places * pence} pence";

class Booking
{
    public string Name = "";
    public int Places;
    public bool Paid;
    public bool Cancelled;
}`),
      { callout: { t: "def", h: "Primitive obsession", body: ["Using `int`, `string` and `bool` for ideas that have rules of their own. Each rule then has to be remembered at every place the value is used."] } },
      page("Core idea"),
      { ul: [
        "Give each idea its own **type**, and put its rules inside. A value that breaks a rule then cannot be made.",
        "That moves a mistake from a customer's booking to the line that made it, and often to the compiler."
      ] },
      run("values", "Money and Places know their own rules", C`var fare = new Money(850);
Places party = Places.Of(4);
Console.WriteLine($"{party} at {fare} is {fare * party.Count}");

foreach (string typed in new[] { "2", "0", "twelve" })
    Console.WriteLine(Places.Read(typed) is { } p ? $"{typed}: {p}" : $"{typed}: not a party we can take");

readonly record struct Money(int Pence)
{
    public static Money operator *(Money m, int times) => new(m.Pence * times);
    public static Money operator +(Money a, Money b) => new(a.Pence + b.Pence);
    public override string ToString() => $"£{Pence / 100m:F2}";
}

sealed record Places
{
    public const int Most = 9;
    public int Count { get; }
    private Places(int count) => Count = count;

    public static Places? Read(string? text) =>
        int.TryParse(text, out int n) && n is >= 1 and <= Most ? new(n) : null;

    public static Places Of(int count) =>
        count is >= 1 and <= Most ? new(count) : throw new ArgumentOutOfRangeException(nameof(count));

    public override string ToString() => Count == 1 ? "1 place" : $"{Count} places";
}`),
      { ul: [
        "`Money` allows any number of pence, so an open constructor is fine. The type is worth having for its **name** and its operators (D1.3): money times money does not compile.",
        "`Places` has a rule, 1 to 9. Its constructor is **private**. `Read` and `Of` are the only ways in, and both check.",
        "`Read` is for text from a person: a wrong number is ordinary, and the answer is `null`. `Of` is for a number the program chose: a wrong one is a bug, and it throws (6.5). D4.9 says more about that choice.",
        "After this, **no other code checks the number**. If you hold a `Places`, it is 1 to 9."
      ] },
      page("Rules"),
      { h: "Values and entities" },
      { table: { head: ["", "Value", "Entity"], rows: [
        ["What it is", "a measurement or a description", "a thing you follow over time"],
        ["Same when", "all its parts are equal", "its **identity** is equal, whatever else changed"],
        ["Changes", "never: you make another one", "yes, and it is still the same thing"],
        ["Here", "`Money`, `Places`, a date", "a booking, a sailing"],
        ["In C#", "a record, or a readonly record struct", "a class with an id, or a record you compare by its id"]
      ] } },
      run("identity", "£8.50 is £8.50, but two bookings for Ada are two bookings", C`Console.WriteLine(new Money(850) == new Money(850));

var first = new Booking("K7", "Ada");
var other = new Booking("K8", "Ada");
Console.WriteLine($"same booking? {first.Ref == other.Ref}");

Booking atTheDesk = first;
first.Rename("Ada Lin");
Console.WriteLine($"{atTheDesk.Ref} is now {atTheDesk.Name}, and is still booking {first.Ref}");

readonly record struct Money(int Pence);

class Booking(string reference, string name)
{
    public string Ref { get; } = reference;
    public string Name { get; private set; } = name;

    public void Rename(string next)
    {
        if (string.IsNullOrWhiteSpace(next)) throw new ArgumentException("a booking needs a name", nameof(next));
        Name = next.Trim();
    }
}`),
      { h: "Four habits" },
      { ul: [
        "**Use the desk's words.** If the staff say *sailing*, *hold* and *board*, so does the code. A name that needs translating is where mistakes start.",
        "**Check once, at the door.** Turn text into domain types as it comes in. The inside then works only with good values.",
        "**Offer actions, not setters.** `Rename(…)` and `Cancel(…)` can refuse. `Name = \"\"` cannot.",
        "**Hold only what is true.** A date of payment belongs to a paid booking. On a held one it can only be null or wrong."
      ] },
      page("Variations"),
      { h: "A type for each state" },
      "Two bools give four combinations. *Paid and cancelled*: did the money go back, or not? Nobody can tell. With a type for each state, a method can ask for **the state it needs**.",
      boxes({ Held: [70, 40], Paid: [235, 40], Boarded: [395, 40], Cancelled: [152, 108] }, ["Held>Paid:pay", "Paid>Boarded:board", "Held>Cancelled:cancel", "Paid>Cancelled:refund"], "Each arrow is a method on the state it leaves. There is no arrow from Held to Boarded, so there is no such method.", { height: 135 }),
      run("states", "Pay exists only on a held booking, Board only on a paid one", C`var held = new Held("K7", 3);
Paid paid = held.Pay(new DateOnly(2026, 6, 1));
Boarded aboard = paid.Board("14:02");
Cancelled gone = new Held("K8", 2).Cancel("storm");

foreach (Booking b in new Booking[] { held, paid, aboard, gone }) Console.WriteLine(Show(b));

static string Show(Booking b) => b switch
{
    Held(var id, var n) => $"{id}: {n} places, not paid",
    Paid(var id, var n, var on) => $"{id}: {n} places, paid {on:yyyy-MM-dd}",
    Boarded(var id, var n, var at) => $"{id}: {n} on board at {at}",
    Cancelled(var id, var why) => $"{id}: cancelled ({why})",
    _ => throw new ArgumentException($"no words for {b.GetType().Name}")
};

abstract record Booking(string Ref);
sealed record Held(string Ref, int Places) : Booking(Ref)
{
    public Paid Pay(DateOnly on) => new(Ref, Places, on);
    public Cancelled Cancel(string why) => new(Ref, why);
}
sealed record Paid(string Ref, int Places, DateOnly On) : Booking(Ref)
{
    public Boarded Board(string at) => new(Ref, Places, at);
}
sealed record Boarded(string Ref, int Places, string At) : Booking(Ref);
sealed record Cancelled(string Ref, string Why) : Booking(Ref);`),
      { ul: [
        "`held.Board(…)` does not compile: there is no such method. No `if (!paid) throw` is needed, and no test for it.",
        "`Paid` always has a date and `Held` never does. No property is null \"for now\".",
        "The cost: three small types in place of two bools, and a `switch` wherever you must treat them together. It pays when the states hold different data or allow different actions."
      ] },
      { h: "One object keeps the rule" },
      "Some rules are about several things at once. *A sailing is never oversold* cannot be checked by one booking: it takes the sailing and all its bookings.",
      run("owner", "every hold goes through the sailing, which can count", C`var sailing = new Sailing("N0915", capacity: 10);
Console.WriteLine(sailing.Hold("K1", 6));
Console.WriteLine(sailing.Hold("K2", 5));
Console.WriteLine(sailing.Hold("K3", 4));
Console.WriteLine(sailing.Release("K1"));
Console.WriteLine(sailing.Hold("K2", 5));
Console.WriteLine($"{sailing.Code}: {sailing.Free} free, {string.Join(" ", sailing.Refs)}");

class Sailing(string code, int capacity)
{
    private readonly SortedDictionary<string, int> held = new(StringComparer.Ordinal);

    public string Code { get; } = code;
    public int Free => capacity - held.Values.Sum();
    public IEnumerable<string> Refs => held.Keys.ToArray();

    public bool Hold(string reference, int places)
    {
        if (places > Free || held.ContainsKey(reference)) return false;
        held.Add(reference, places);
        return true;
    }

    public bool Release(string reference) => held.Remove(reference);
}`),
      { callout: { t: "def", h: "Aggregate", body: ["A small group of objects that changes **as one**, through one of them, its **root**. Here the sailing is the root. Nobody outside can add a booking behind its back, so the rule is written once."] } },
      { ul: [
        "`Free` is **worked out** from the bookings. A stored count would be a second truth, and one day the two would differ.",
        "`Refs` hands out a copy (D1.5). Handing out the dictionary would open a second door.",
        "Keep a root small. It is loaded and saved whole (D4.8), so *the whole ferry company* is a poor root."
      ] },
      { h: "Text that has a shape" },
      run("code", "a sailing code, read once and then trusted", C`foreach (string typed in new[] { "n0915", " S1830 ", "N2460", "915" })
    Console.WriteLine(SailingCode.Read(typed) is { } c ? $"[{typed}] {c}: {c.Way}, leaves {c.Leaves:HH:mm}" : $"[{typed}] not a sailing");

sealed record SailingCode
{
    public string Way { get; }
    public TimeOnly Leaves { get; }
    private SailingCode(string way, TimeOnly leaves) => (Way, Leaves) = (way, leaves);

    public static SailingCode? Read(string? text)
    {
        string t = (text ?? "").Trim().ToUpperInvariant();
        string? way = t is ['N' or 'S', _, _, _, _] ? (t[0] == 'N' ? "north" : "south") : null;
        return way is not null && TimeOnly.TryParseExact(t[1..], "HHmm", out TimeOnly time) ? new(way, time) : null;
    }

    public override string ToString() => $"{(Way == "north" ? 'N' : 'S')}{Leaves:HHmm}";
}`),
      { ul: [
        "This is **parsing**, not checking: the text goes in, and what comes out is a value whose parts have types. A method that only said *valid* would leave everybody cutting the string up again.",
        "`n0915` and `N0915` become equal here, so nothing further in has to think about capitals."
      ] },
      page("Under the hood"),
      { ul: [
        "A wrapper round one int costs nothing to store. Here `Money` is a struct with one field, and it takes the same four bytes as the int.",
        "A record **class** such as `Places` is an object on the heap (8.8): one small allocation each. For a booking desk that does not matter."
      ] },
      run("size", "the name is for the compiler, not for memory", C`using System.Runtime.CompilerServices;

Console.WriteLine($"int {Unsafe.SizeOf<int>()}, Money {Unsafe.SizeOf<Money>()}");
Console.WriteLine($"{typeof(Money).IsValueType} {typeof(Places).IsValueType}");

readonly record struct Money(int Pence);
sealed record Places(int Count);`),
      { ul: [
        "Can anyone add a fifth state from outside? `abstract record Booking` may be inherited wherever it can be seen, and C# 14 has no word for *these four and no more*. That is why `Show` keeps a throwing last arm.",
        "A **private** constructor, with the states nested inside, closes an abstract **class**. A record keeps one gap: its copy constructor is `protected`, and another record can call it. Keep the throwing arm."
      ] },
      page("Pitfalls"),
      { h: "An int where a Places is wanted — CS1503" },
      run("pit-int", "this error is the point of the type", C`Console.WriteLine(Fare(new Money(850), 4));

static Money Fare(Money each, Places party) => new(each.Pence * party.Count);

readonly record struct Money(int Pence);
sealed record Places(int Count);`),
      "*Argument 2: cannot convert from 'int' to 'Places'*. Do not add an implicit conversion to make it go away. It would let every loose int back in.",
      { h: "A struct has a way round its constructor" },
      run("pit-default", "nobody called Of, and here are no places", C`var row = new Places[2];
Console.WriteLine(row[0].Count);
Places none = default;
Console.WriteLine(none.Count);
Console.WriteLine(Places.Of(0).Count);

readonly record struct Places
{
    public int Count { get; }
    private Places(int count) => Count = count;
    public static Places Of(int count) => count >= 1 ? new(count) : throw new ArgumentOutOfRangeException(nameof(count));
}`),
      "`default` and a new array fill a struct with zeros and run no code of yours. When zero breaks the rule, use a **sealed record class**: its default is null, and the nullable warnings see that.",
      { h: "A state nobody listed — SwitchExpressionException" },
      run("pit-switch", "Boarded was added later, and this switch was forgotten", C`Booking b = new Boarded("K7");
Console.WriteLine(b switch
{
    Held => "waiting",
    Paid => "ready"
});

abstract record Booking(string Ref);
record Held(string Ref) : Booking(Ref);
record Paid(string Ref) : Booking(Ref);
record Boarded(string Ref) : Booking(Ref);`),
      "The compiler warned (CS8509). Read that warning, and end the switch with an arm that throws your own message.",
      { h: "The door is locked, the window is open" },
      run("pit-list", "the rule is in Hold, and the list is public", C`var sailing = new Sailing(10);
sailing.Hold(8);
sailing.Parties.Add(50);
Console.WriteLine($"{sailing.Parties.Sum()} people on a boat for 10");

class Sailing(int capacity)
{
    public List<int> Parties { get; } = new();
    public bool Hold(int places)
    {
        if (Parties.Sum() + places > capacity) return false;
        Parties.Add(places);
        return true;
    }
}`),
      "Keep the collection private and hand out a copy or a read-only view (D1.5).",
      { h: "A type for everything" },
      "`FirstName`, `LastName` and `Notes`, each wrapping a string with no rule, are three types that say nothing. Wrap a value when it has a **rule**, a **unit**, or a **twin** it could be swapped with.",
      page("Choosing"),
      { table: { head: ["The idea", "Use"], rows: [
        ["no rule, and nothing to mix it up with", "the plain `int` or `string`"],
        ["a unit, and any number is allowed", "`readonly record struct Money(int Pence)`"],
        ["a rule that zero would break", "a `sealed record` with a private constructor"],
        ["a few fixed names and nothing more to store", "an `enum` (7.9)"],
        ["states that hold different data or allow different actions", "a type for each state"],
        ["a rule over several objects", "one owner that all changes go through"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 7.10 an account that cannot go wrong; 8.7 records; D1.4 patterns; D1.5 `with` skips a constructor, which is why `Places` has `get` and not `init`.",
        "**Next:** D4.8 keeps these objects somewhere; D4.9 gives a refusal its reason; D4.10 puts this code at the centre.",
        "**Elsewhere:** T1.7 makes the same choices for tables, with keys for identity and constraints for rules. The database cannot see a rule that lives only in C#, so important ones are often in both."
      ] },
      page("Good practice"),
      { ul: [
        "Begin with the words. List the nouns, the verbs and the *never*s of the domain before the classes.",
        "Look for two parameters of the same primitive type side by side. That is the cheapest mistake to design away.",
        "Give a value type a `ToString` that a person can read. It will turn up in messages and logs.",
        "A small script that adds up a file needs none of this. The more places use a value, and the longer the code lives, the more its type is worth."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *A booking reference you can trust*, *Held, paid or gone* and *A waiting list for the ferry*." ] },
      page("Quick reference"),
      run("qr", "a checked value, and a state that knows its next step", C`Console.WriteLine(Places.Read("3") is { } n ? new Held("K7", n).Pay() : "no");
Console.WriteLine(Places.Read("0") is null);

sealed record Places
{
    public int Count { get; }
    private Places(int count) => Count = count;
    public static Places? Read(string? s) => int.TryParse(s, out int n) && n is >= 1 and <= 9 ? new(n) : null;
    public override string ToString() => $"{Count} places";
}
sealed record Held(string Ref, Places For) { public Paid Pay() => new(Ref, For); }
sealed record Paid(string Ref, Places For);`),
      { ul: [
        "**Value:** equal by its parts, never changes. **Entity:** followed by its id.",
        "Private constructor and one checked way in: every object that exists is right.",
        "A type for each state: an illegal step has no method.",
        "A rule over many objects belongs to the one that can see them all."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS1503", "a plain int where a domain type is wanted", "Pitfalls"],
        ["CS0122", "calling a private constructor", "Core idea"],
        ["CS8509", "a switch that misses a case", "Pitfalls"],
        ["SwitchExpressionException", "that case arrived", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var a = new Money(500);
var b = a;
b = b + new Money(50);
Console.WriteLine($"{a.Pence} {b.Pence} {a == new Money(500)}");

readonly record struct Money(int Pence)
{
    public static Money operator +(Money x, Money y) => new(x.Pence + y.Pence);
}`, why: "A value never changes: + made a new Money and b now holds that one. Two Moneys are equal when their pence are.", concepts: ["domain-values"] },
        { id: "p2", src: C`Booking b = new Held("K7", 2);
if (b is Held h) b = h.Pay(1700);
if (b is Held again) b = again.Pay(9);
Console.WriteLine(b);

abstract record Booking(string Ref);
record Held(string Ref, int Places) : Booking(Ref) { public Paid Pay(int pence) => new(Ref, pence); }
record Paid(string Ref, int Pence) : Booking(Ref);`, why: "After the first line that pays, b is a Paid, so the second test is false. A paid booking cannot be paid twice.", concepts: ["state-types"] },
        { id: "p3", src: C`var s = new Sailing(6);
Console.WriteLine($"{s.Hold(4)} {s.Hold(3)} {s.Hold(2)} {s.Hold(1)} {s.Free}");

class Sailing(int capacity)
{
    private readonly List<int> parties = new();
    public int Free => capacity - parties.Sum();
    public bool Hold(int places)
    {
        if (places > Free) return false;
        parties.Add(places);
        return true;
    }
}`, why: "4 fits and leaves 2. 3 does not fit and changes nothing. 2 fits exactly, and then there is no room for 1.", concepts: ["rule-owner"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that Percent can be made only through Read.", src: C`Console.WriteLine($"{Percent.Read("40")?.Value} {Percent.Read("140") is null}");

sealed record Percent
{
    public int Value { get; }
    @@ Percent(int value) => Value = value;
    public static Percent? Read(string s) => int.TryParse(s, out int n) && n is >= 0 and <= 100 ? new(n) : null;
}`, out: "40 True", answer: "private", concepts: ["checked-creation"] },
        { id: "f2", q: "Only a booking that has been paid for can be refunded. Fill the gap with the type the method asks for.", src: C`Console.WriteLine(Refund(new Held("K7").Pay(1700)));

static string Refund(@@ booking) => $"{booking.Ref}: {booking.Pence} pence back";

record Held(string Ref) { public Paid Pay(int pence) => new(Ref, pence); }
record Paid(string Ref, int Pence);`, out: "K7: 1700 pence back", answer: "Paid", concepts: ["state-types"] }
      ],
      bug: [
        { id: "b1", q: "Three codes for one sailing are typed in different ways. It should count 1 sailing.", src: C`var seen = new HashSet<SailingCode>();
foreach (string typed in new[] { "N0915", "n0915", " N0915" }) seen.Add(SailingCode.Read(typed));
Console.WriteLine(seen.Count);

sealed record SailingCode
{
    public string Text { get; }
    private SailingCode(string text) => Text = text;
    public static SailingCode Read(string typed) => new(typed);
}`, out: "1", fixedText: "prints 1", why: "Equal values must be stored the same way. Tidy the text as it comes in: new(typed.Trim().ToUpperInvariant()).", concepts: ["checked-creation"] },
        { id: "b2", q: "Free must always follow from the bookings: it should print 7.", src: C`var s = new Sailing(10);
s.Hold("K1", 6);
s.Hold("K2", 3);
s.Release("K1");
Console.WriteLine(s.Free);

class Sailing(int capacity)
{
    private readonly Dictionary<string, int> held = new();
    public int Free { get; private set; } = capacity;
    public void Hold(string id, int n) { held[id] = n; Free -= n; }
    public void Release(string id) => held.Remove(id);
}`, out: "7", fixedText: "prints 7", why: "Free is a second copy of the truth, and Release forgot to update it. Work it out: public int Free => capacity - held.Values.Sum();", concepts: ["rule-owner"] }
      ]
    },
    flashcards: [
      ["What is a program's domain?", "The part of the world it is about, with its own words and rules, such as sailings and bookings."],
      ["What is primitive obsession?", "Using int, string and bool for ideas that have rules, so every user of the value must remember them."],
      ["How do a value and an entity differ?", "A value is equal by its parts and never changes. An entity has an identity and is followed as it changes."],
      ["Why make a value type's constructor private?", "So the checked methods are the only way in, and every object that exists obeys the rule."],
      ["Why can a struct break a rule its constructor checks?", "default and new arrays fill it with zeros and run no constructor of yours."],
      ["What do you gain from a type for each state?", "Each holds only what is true of it, and an illegal step has no method, so it does not compile."],
      ["What is an aggregate's root?", "The one object all changes go through, so a rule over the whole group is kept in one place."],
      ["When is wrapping a string in its own type a waste?", "When it has no rule, no unit and nothing it could be swapped with."],
      ["Parsing or validating: which leaves you better off?", "Parsing. It gives a typed value that carries the proof; a yes or no leaves the text as it was."]
    ],
    quiz: [
      { q: "`void Move(int from, int to, int places)` is called with two arguments swapped now and then. Which change lets the compiler find it?", opts: ["Rename the parameters", "Give places its own type, and use a SailingId for the other two", "Give from and to types of their own", "Add a check that from != to"], ans: 2, why: "Only different types make a swap of from and to an error. With one shared SailingId type they can still be swapped." },
      { q: "Which of these is an entity on the booking desk?", opts: ["a fare of £8.50", "booking K7", "a party of four", "1 June 2026"], ans: 1, why: "K7 can be renamed, paid and cancelled and is still K7. The others are described completely by their parts." },
      { q: "`Places` is a readonly record struct whose factory refuses 0. How can a `Places` of 0 still appear?", opts: ["by calling the factory twice", "through ToString", "by comparing two of them", "as an item of a new array"], ans: 3, why: "A new array of structs is filled with zeros, and no factory or constructor of yours is run." },
      { q: "Where should the rule *never more than 40 people on a sailing* live?", opts: ["in the sailing, which owns its bookings", "in each booking, checked as it is made", "in the page that shows the form", "in every method that adds people"], ans: 0, why: "Only the sailing sees all its bookings. One place keeps the rule, and every change goes through it." },
      { q: "A booking has `bool Paid`, `DateOnly? PaidOn` and `bool Cancelled`. What is the best reason to make three state types?", opts: ["records use less memory than bools", "a switch over types runs faster", "nonsense combinations cannot be built", "bools are awkward to save in a file"], ans: 2, why: "Paid with no date, or cancelled and ready to board, simply cannot be written down any more." }
    ]
  });
  K.add({ tasks: {
    "D4.7-ref": { lesson: "D4.7", title: "A booking reference you can trust", tier: "core", minutes: 20, concepts: ["checked-creation", "domain-values"],
      statement: ["A booking reference is three letters and a digit, such as `KEM4`. The digit is a check: add the places of the letters in the alphabet (A is 1, Z is 26) and take the remainder after dividing by 10. For KEM that is 11 + 5 + 13 = 29, so the digit should be 9 and `KEM4` is a typing mistake.", "Write a `sealed record BookingRef` with a **private** constructor and `static BookingRef? Read(string? text)`. Spaces at the ends, a `-` in the middle and small letters are all forgiven: `kem-9` is KEM9. Print each line as the tidy reference, or `no`. End with how many **different** references there were."],
      starter: C`var seen = new HashSet<BookingRef>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
}
Console.WriteLine($"{seen.Count} different");

sealed record BookingRef(string Text);
`,
      examples: [{ stdin: "KEM9\nkem-9\nKEM4\nABC6\nAB6", out: "KEM9\nKEM9\nno\nABC6\nno\n2 different" }],
      hidden: [{ stdin: " zzz8 \nZZZ-8\nZZZ9\nA-BC6\n1BC6\nABCD", out: "ZZZ8\nZZZ8\nno\nABC6\nno\nno\n2 different" }, { stdin: "hello\n-", out: "no\nno\n0 different" }],
      rules: [uses(/private\s+BookingRef\s*\(/, "Make the constructor private."), uses(/static\s+BookingRef\?\s+Read\s*\(/, "Write static BookingRef? Read(string? text).", "read")],
      hints: ["Tidy first: string t = (text ?? \"\").Trim().Replace(\"-\", \"\").ToUpperInvariant(); then test the shape.", "The shape as a list pattern (D1.4): t is [>= 'A' and <= 'Z', >= 'A' and <= 'Z', >= 'A' and <= 'Z', >= '0' and <= '9'].", "The sum: t[..3].Sum(c => c - 'A' + 1) % 10 must equal t[3] - '0'. A record compares by its Text, so the HashSet counts for you. Override ToString to print it."],
      answer: C`var seen = new HashSet<BookingRef>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    BookingRef? found = BookingRef.Read(line);
    if (found is not null) seen.Add(found);
    Console.WriteLine(found?.ToString() ?? "no");
}
Console.WriteLine($"{seen.Count} different");

sealed record BookingRef
{
    public string Text { get; }
    private BookingRef(string text) => Text = text;

    public static BookingRef? Read(string? text)
    {
        string t = (text ?? "").Trim().Replace("-", "").ToUpperInvariant();
        if (t is not [>= 'A' and <= 'Z', >= 'A' and <= 'Z', >= 'A' and <= 'Z', >= '0' and <= '9']) return null;
        return t[..3].Sum(c => c - 'A' + 1) % 10 == t[3] - '0' ? new(t) : null;
    }

    public override string ToString() => Text;
}` },
    "D4.7-states": { lesson: "D4.7", title: "Held, paid or gone", tier: "core", minutes: 25, concepts: ["state-types"],
      statement: ["The starter keeps a booking as a set of flags, and its checks have a hole: it will take money for a cancelled booking. Replace the class with a type for each state: `Held`, `Paid` (which knows the pence) and `Cancelled` (which knows the refund), all of them a `Booking`. `Pay` is a method of `Held` only. Both `Held` and `Paid` can `Cancel`.", "Each line is `hold REF`, `pay REF PENCE` or `cancel REF`. After each, print the booking: `K7 held`, `K7 paid 1700`, `K7 cancelled, 0 back`. Cancelling gives back what was paid. A step the booking's state does not allow, or a reference nobody holds, prints `no` and changes nothing. So does holding a reference that is already known."],
      starter: C`var all = new Dictionary<string, Booking>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    if (p[0] == "hold") all[p[1]] = new Booking { Ref = p[1] };
    else if (!all.ContainsKey(p[1])) { Console.WriteLine("no"); continue; }
    else if (p[0] == "pay") { all[p[1]].Paid = true; all[p[1]].Pence = int.Parse(p[2]); }
    else all[p[1]].Cancelled = true;
    Console.WriteLine(all[p[1]].Show());
}

class Booking
{
    public string Ref = "";
    public bool Paid, Cancelled;
    public int Pence;
    public string Show() => Cancelled ? $"{Ref} cancelled, {Pence} back" : Paid ? $"{Ref} paid {Pence}" : $"{Ref} held";
}
`,
      examples: [{ stdin: "hold K7\npay K7 1700\npay K7 1700\ncancel K7\npay K7 5\ncancel K9", out: "K7 held\nK7 paid 1700\nno\nK7 cancelled, 1700 back\nno\nno" }],
      hidden: [{ stdin: "hold A\ncancel A\ncancel A\nhold A\nhold B\nhold B\npay B 850", out: "A held\nA cancelled, 0 back\nno\nno\nB held\nno\nB paid 850" }, { stdin: "pay Z 1", out: "no" }],
      rules: [uses(/abstract\s+(record|class)\s+Booking/, "Booking is the abstract parent of the states."), uses(/(record|class)\s+Held[^;{]*:\s*Booking/, "Held is a Booking.", "held"), uses(/(record|class)\s+Paid[^;{]*:\s*Booking/, "Paid is a Booking.", "paid"), uses(/(record|class)\s+Cancelled[^;{]*:\s*Booking/, "Cancelled is a Booking.", "cancelled"), noUse(/\bbool\s+(Is)?(Paid|Cancelled|Held)\b/, "No flags: the type says which state it is.", "flags")],
      hints: ["abstract record Booking(string Ref); sealed record Held(string Ref) : Booking(Ref) { public Paid Pay(int pence) => new(Ref, pence); public Cancelled Cancel() => new(Ref, 0); }", "Work out the next booking with one switch on (word, state): (\"pay\", Held h) => h.Pay(…), (\"cancel\", Paid x) => x.Cancel(), and _ => null.", "The state is null when nobody has the reference: all.GetValueOrDefault(p[1]). So (\"hold\", null) => new Held(p[1]). When next is null, print no; otherwise store it and print it."],
      answer: C`var all = new Dictionary<string, Booking>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    Booking? next = (p[0], all.GetValueOrDefault(p[1])) switch
    {
        ("hold", null) => new Held(p[1]),
        ("pay", Held h) => h.Pay(int.Parse(p[2])),
        ("cancel", Held h) => h.Cancel(),
        ("cancel", Paid x) => x.Cancel(),
        _ => null
    };
    if (next is not null) all[p[1]] = next;
    Console.WriteLine(next is null ? "no" : Show(next));
}

static string Show(Booking b) => b switch
{
    Held => $"{b.Ref} held",
    Paid x => $"{b.Ref} paid {x.Pence}",
    Cancelled c => $"{b.Ref} cancelled, {c.Back} back",
    _ => throw new ArgumentException($"no words for {b.GetType().Name}")
};

abstract record Booking(string Ref);
sealed record Held(string Ref) : Booking(Ref)
{
    public Paid Pay(int pence) => new(Ref, pence);
    public Cancelled Cancel() => new(Ref, 0);
}
sealed record Paid(string Ref, int Pence) : Booking(Ref)
{
    public Cancelled Cancel() => new(Ref, Pence);
}
sealed record Cancelled(string Ref, int Back) : Booking(Ref);` },
    "D4.7-waiting": { lesson: "D4.7", title: "A waiting list for the ferry", tier: "stretch", minutes: 30, concepts: ["rule-owner"],
      statement: ["Write the aggregate root `Sailing(int capacity)`. Every change goes through it, and it is never oversold.", "`Ask(string id, int places)`: when the party fits **and nobody is waiting**, it is on board; otherwise it joins the end of the waiting list. A party larger than the ferry is refused for good. `Leave(string id)` takes a party off the boat or off the waiting list. Then the waiting list is served **in order**: the first party goes on while it fits, and the serving stops at the first one that does not.", "The first line is the capacity. Then `ask ID N` prints `on`, `waiting` or `refused`; `leave ID` prints the parties that came aboard because of it, separated by spaces, `nobody`, or `unknown`. Finish with `aboard: …, F free` and `waiting: …`, ids in the order they came, `-` when empty. No id is used twice."],
      starter: C`var sailing = new Sailing(int.Parse(Console.ReadLine() ?? "0"));
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
}

class Sailing(int capacity)
{
}
`,
      examples: [{ stdin: "10\nask A 6\nask B 5\nask C 2\nask D 11\nleave A\nleave Z", out: "on\nwaiting\nwaiting\nrefused\nB C\nunknown\naboard: B C, 3 free\nwaiting: -" }],
      hidden: [{ stdin: "4\nask A 3\nask B 4\nask C 1\nleave C\nleave B\nask D 1", out: "on\nwaiting\nwaiting\nnobody\nnobody\non\naboard: A D, 0 free\nwaiting: -" }, { stdin: "5\nask A 5\nask B 4\nask C 1\nask D 1\nleave B\nleave A", out: "on\nwaiting\nwaiting\nwaiting\nnobody\nC D\naboard: C D, 3 free\nwaiting: -" }, { stdin: "3\nask A 2\nask B 2\nask C 1\nleave B", out: "on\nwaiting\nwaiting\nC\naboard: A C, 0 free\nwaiting: -" }],
      rules: [uses(/class\s+Sailing\s*\(/, "Sailing is the root."), noUse(/public\s+(readonly\s+)?(List|Queue|Dictionary)</, "Keep the collections private: a public one is a second door.", "private")],
      hints: ["Two private lists of (string Id, int Places): aboard and waiting. Free => capacity - aboard.Sum(p => p.Places).", "Serve() is private: while (waiting.Count > 0 && waiting[0].Places <= Free) move the first across and note its id. Leave calls it and returns the ids.", "Leaving the waiting list can also let someone on: if B blocked the queue, C may fit once B gives up. So call Serve after either kind of leaving."],
      answer: C`var sailing = new Sailing(int.Parse(Console.ReadLine() ?? "0"));
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    if (p[0] == "ask") Console.WriteLine(sailing.Ask(p[1], int.Parse(p[2])));
    else if (sailing.Leave(p[1]) is { } served) Console.WriteLine(served.Count == 0 ? "nobody" : string.Join(" ", served));
    else Console.WriteLine("unknown");
}
Console.WriteLine($"aboard: {List(sailing.Aboard)}, {sailing.Free} free");
Console.WriteLine($"waiting: {List(sailing.Waiting)}");

static string List(IReadOnlyList<string> ids) => ids.Count == 0 ? "-" : string.Join(" ", ids);

class Sailing(int capacity)
{
    private readonly List<(string Id, int Places)> aboard = new();
    private readonly List<(string Id, int Places)> waiting = new();

    public int Free => capacity - aboard.Sum(p => p.Places);
    public IReadOnlyList<string> Aboard => aboard.Select(p => p.Id).ToArray();
    public IReadOnlyList<string> Waiting => waiting.Select(p => p.Id).ToArray();

    public string Ask(string id, int places)
    {
        if (places > capacity) return "refused";
        bool on = waiting.Count == 0 && places <= Free;
        (on ? aboard : waiting).Add((id, places));
        return on ? "on" : "waiting";
    }

    public IReadOnlyList<string>? Leave(string id)
    {
        if (aboard.RemoveAll(p => p.Id == id) + waiting.RemoveAll(p => p.Id == id) == 0) return null;
        return Serve();
    }

    private List<string> Serve()
    {
        var served = new List<string>();
        while (waiting.Count > 0 && waiting[0].Places <= Free)
        {
            aboard.Add(waiting[0]);
            served.Add(waiting[0].Id);
            waiting.RemoveAt(0);
        }
        return served;
    }
}` }
  }, cards: {
    "uD47-values": { title: "Equal, or the same?", lesson: "D4.7", concepts: ["domain-values"], kind: "predict",
      vary: function (r, n) {
        var a = 100 * (1 + r(9)), b = r(2) ? a : a + 50, by = 2 + r(3), names = pick(r, [["Ada", "Kai"], ["Mei", "Sam"], ["Noor", "Leo"]]);
        return { prompt: "What does this print?", label: n % 2 ? "values" : "values and an entity", params: [],
          src: n % 2
            ? "var x = new Money(" + a + ");\nvar y = new Money(" + b + ");\nvar z = x * " + by + ";\nConsole.WriteLine($\"{x == y} {z.Pence} {x.Pence} {z == new Money(" + a * by + ")}\");\n\nreadonly record struct Money(int Pence)\n{\n    public static Money operator *(Money m, int n) => new(m.Pence * n);\n}"
            : "var a = new Booking(\"K" + by + "\", new Money(" + a + ")) { Name = \"" + names[0] + "\" };\nvar b = new Booking(\"K" + by + "\", new Money(" + b + ")) { Name = \"" + names[0] + "\" };\nvar same = a;\nsame.Name = \"" + names[1] + "\";\nConsole.WriteLine($\"{a.Fare == b.Fare} {a == b} {a.Ref == b.Ref} {a.Name} {b.Name}\");\n\nreadonly record struct Money(int Pence);\nclass Booking(string id, Money fare)\n{\n    public string Ref { get; } = id;\n    public Money Fare { get; } = fare;\n    public string Name { get; set; } = \"\";\n}",
          hint: n % 2 ? "Money is a record struct: == compares the pence. x * n makes a new Money and leaves x alone." : "A record struct compares its parts. A class compares references, so two objects differ even with equal parts." };
      } },
    "uD47-checked": { title: "One checked way in", lesson: "D4.7", concepts: ["checked-creation"], kind: "write",
      vary: function (r, n) {
        var v = [["Age", 0, 120], ["Row", 1, 26], ["Volume", 0, 100], ["Dice", 1, 6], ["Hour", 0, 23], ["Mark", 0, 80]][n % 6];
        var lo = v[1], hi = v[2] + r(5);
        var starter = "foreach (string typed in (Console.ReadLine() ?? \"\").Split(' '))\n    Console.Write(" + v[0] + ".Read(typed) is { } x ? $\"{x.Value} \" : \"no \");\nConsole.WriteLine(typeof(" + v[0] + ").GetConstructors().Length);\n";
        var made = "\nsealed record " + v[0] + "\n{\n    public int Value { get; }\n    private " + v[0] + "(int value) => Value = value;\n    public static " + v[0] + "? Read(string s) => int.TryParse(s, out int n) && n is >= " + lo + " and <= " + hi + " ? new(n) : null;\n}\n";
        return { prompt: "Write `sealed record " + v[0] + "` with an int `Value` that is always " + lo + " to " + hi + ". Its constructor is private, and `static " + v[0] + "? Read(string)` gives null for anything else. The starter tries it and then counts the public constructors, which must be 0.", label: v[0] + " " + lo + " to " + hi, params: [String(lo), String(hi)], starter: starter,
          cases: [[lo, hi, hi + 1], [lo - 1, lo, "x"]].map(function (c) { return { stdin: c.join(" "), out: c.map(function (x) { return typeof x === "number" && x >= lo && x <= hi ? x : "no"; }).join(" ") + " 0" }; }),
          rules: [{ id: "private", test: function (s) { return new RegExp("private\\s+" + v[0] + "\\s*\\(").test(s); }, msg: "Make the constructor private." }],
          hint: "int.TryParse(s, out int n) && n is >= … and <= … ? new(n) : null",
          answer: starter + made };
      } },
    "uD47-states": { title: "Which state is it in?", lesson: "D4.7", concepts: ["state-types"], kind: "predict",
      vary: function (r, n) {
        var id = "K" + (1 + r(9)), pence = 100 * (1 + r(20)), steps = [], words = ["pay", "cancel", "board"];
        var len = 3 + r(2);
        for (var i = 0; i < len; i++) steps.push(i === 0 && n % 2 ? "pay" : words[r(3)]);
        return { prompt: "What does this print?", label: steps.join(", "), params: [],
          src: "Booking b = new Held(\"" + id + "\");\nforeach (string step in new[] { " + steps.map(function (s) { return "\"" + s + "\""; }).join(", ") + " })\n    b = (step, b) switch\n    {\n        (\"pay\", Held h) => new Paid(h.Ref, " + pence + "),\n        (\"cancel\", Held h) => new Cancelled(h.Ref, 0),\n        (\"cancel\", Paid p) => new Cancelled(p.Ref, p.Pence),\n        (\"board\", Paid p) => new Boarded(p.Ref),\n        _ => b\n    };\nConsole.WriteLine(b);\n\nabstract record Booking(string Ref);\nrecord Held(string Ref) : Booking(Ref);\nrecord Paid(string Ref, int Pence) : Booking(Ref);\nrecord Cancelled(string Ref, int Back) : Booking(Ref);\nrecord Boarded(string Ref) : Booking(Ref);",
          hint: "Take one step at a time. A step the state does not allow leaves b as it is." };
      } },
    "uD47-owner": { title: "What did the sailing let in?", lesson: "D4.7", concepts: ["rule-owner"], kind: "predict",
      vary: function (r, n) {
        var cap = 8 + r(5), a = 3 + r(4), b = 3 + r(4), c = 1 + r(4), d = 1 + r(5);
        return { prompt: "What does this print?", label: "a boat for " + cap, params: [],
          src: "var s = new Sailing(" + cap + ");\nConsole.Write($\"{s.Hold(\"A\", " + a + ")} {s.Hold(\"B\", " + b + ")} {s.Hold(\"C\", " + c + ")} \");\ns.Release(\"" + (n % 2 ? "A" : "B") + "\");\nConsole.WriteLine($\"{s.Hold(\"D\", " + d + ")} {s.Free}\");\n\nclass Sailing(int capacity)\n{\n    private readonly Dictionary<string, int> held = new();\n    public int Free => capacity - held.Values.Sum();\n    public bool Hold(string id, int places)\n    {\n        if (places > Free) return false;\n        held[id] = places;\n        return true;\n    }\n    public bool Release(string id) => held.Remove(id);\n}",
          hint: "A refused party is not in the dictionary, so releasing it frees nothing." };
      } }
  } });

  /* ================================================================
     D4.8 Repositories: where data lives
     ================================================================ */
  /* the sailing the stores keep: the same one in every listing of D4.8 */
  var SAILING = C`class Sailing(string code, int capacity, IEnumerable<int>? held = null)
{
    private readonly List<int> parties = [.. held ?? []];
    public string Code { get; } = code;
    public int Capacity { get; } = capacity;
    public IReadOnlyList<int> Parties => [.. parties];
    public int Free => Capacity - parties.Sum();

    public bool Hold(int places)
    {
        if (places > Free) return false;
        parties.Add(places);
        return true;
    }
}`;
  K.add({ concepts: {
    "store-interface": { name: "Storage behind an interface", lesson: "D4.8", about: "find, change, save, in the domain's own words" },
    "store-mapping": { name: "Rows and objects", lesson: "D4.8", about: "a plain row for the file, checked as it becomes a domain object again" },
    "store-fakes": { name: "A stand-in that behaves", lesson: "D4.8", about: "it keeps copies and passes the same checks as the real store" },
    "save-conflicts": { name: "Two people, one record", lesson: "D4.8", about: "a version number refuses a save made from an old copy" }
  } });
  lesson("D4.8", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "D4.7's sailing knows its rule. It also has to be there tomorrow, so somebody must write it down.",
        "The first version usually does both jobs in one method. Look for the ferry's rule in here."
      ] },
      run("mixed", "one line is the rule; the rest is about a text file", C`File.WriteAllText("sailings.txt", "N0915 10 6\nS1830 4 0\n");
Console.WriteLine(Hold("N0915", 3));
Console.WriteLine(Hold("N0915", 3));
Console.Write(File.ReadAllText("sailings.txt"));

static bool Hold(string code, int places)
{
    string[] lines = File.ReadAllLines("sailings.txt");
    for (int i = 0; i < lines.Length; i++)
    {
        string[] p = lines[i].Split(' ');
        if (p[0] != code) continue;
        int capacity = int.Parse(p[1]), taken = int.Parse(p[2]);
        if (taken + places > capacity) return false;
        lines[i] = $"{code} {capacity} {taken + places}";
        File.WriteAllLines("sailings.txt", lines);
        return true;
    }
    return false;
}`),
      { ul: [
        "To test the rule you need a file. To move to a database you must rewrite the rule. To add *cancel* you copy the whole loop.",
        "T1.11 put SQL behind an interface, and 10.5 used a stand-in for a test. This lesson is about doing that **well**: what belongs in the interface, how rows become objects, and what a stand-in must get right."
      ] },
      page("Core idea"),
      { callout: { t: "def", h: "Repository", body: ["An object that acts like a **collection of domain objects**. You ask it for one, change it, and give it back. How and where it is kept is its own business."] } },
      run("desk", "find it, ask it, save it", C`var sailings = new SailingsInMemory();
sailings.Save(new Sailing("N0915", 10));
var desk = new Desk(sailings);
Console.WriteLine(desk.Hold("N0915", 6));
Console.WriteLine(desk.Hold("N0915", 5));
Console.WriteLine(desk.Hold("N0800", 1));

class Desk(ISailings sailings)
{
    public string Hold(string code, int places)
    {
        if (sailings.Find(code) is not { } sailing) return "no such sailing";
        if (!sailing.Hold(places)) return $"only {sailing.Free} left";
        sailings.Save(sailing);
        return $"held, {sailing.Free} left";
    }
}

interface ISailings
{
    Sailing? Find(string code);
    void Save(Sailing sailing);
}

class SailingsInMemory : ISailings
{
    private readonly Dictionary<string, Sailing> all = new();
    public Sailing? Find(string code) => all.GetValueOrDefault(code);
    public void Save(Sailing sailing) => all[sailing.Code] = sailing;
}

${SAILING}`),
      { ul: [
        "`Desk` reads like the job: **find** the sailing, **ask** it, **save** it. The rule stayed in `Sailing`.",
        "`ISailings` speaks of sailings. It has no path, no line and no SQL, so any kind of storage can stand behind it.",
        "`Find` returns null for *there is none*, because that is ordinary. The `?` says so, and the caller must deal with it."
      ] },
      run("swap", "the same desk over a file; not one line of Desk changed", C`File.WriteAllText("sailings.txt", "N0915|10|6\nS1830|4|\n");
var sailings = new SailingsInFile("sailings.txt");
Console.WriteLine(new Desk(sailings).Hold("N0915", 3));
Console.WriteLine(new Desk(sailings).Hold("S1830", 4));
Console.Write(File.ReadAllText("sailings.txt"));

class Desk(ISailings sailings)
{
    public string Hold(string code, int places)
    {
        if (sailings.Find(code) is not { } sailing) return "no such sailing";
        if (!sailing.Hold(places)) return $"only {sailing.Free} left";
        sailings.Save(sailing);
        return $"held, {sailing.Free} left";
    }
}

interface ISailings { Sailing? Find(string code); void Save(Sailing sailing); }

class SailingsInFile(string path) : ISailings
{
    public Sailing? Find(string code) => Load().Find(s => s.Code == code);

    public void Save(Sailing sailing)
    {
        var all = Load();
        all.RemoveAll(s => s.Code == sailing.Code);
        all.Add(sailing);
        File.WriteAllLines(path, all.OrderBy(s => s.Code, StringComparer.Ordinal)
            .Select(s => $"{s.Code}|{s.Capacity}|{string.Join(",", s.Parties)}"));
    }

    private List<Sailing> Load() => File.ReadAllLines(path).Select(line =>
    {
        string[] p = line.Split('|');
        return new Sailing(p[0], int.Parse(p[1]), p[2].Split(',', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse));
    }).ToList();
}

${SAILING}`),
      page("Rules"),
      { h: "What belongs in the interface" },
      { table: { head: ["Write", "Not", "Because"], rows: [
        ["`Sailing? Find(string code)`", "`Sailing? Find(string sql)`", "SQL is how, and the desk should not know it"],
        ["`WithRoomFor(int places)`", "`IQueryable<Sailing> All()`", "a query handed out lets every caller depend on what this store can translate"],
        ["`Save(Sailing sailing)`", "`UpdateTaken(string code, int n)`", "a change made in the store goes round the sailing's rule"],
        ["one store for each **root** (D4.7)", "a store for parties too", "a party is saved with its sailing, or the rule has a second door"]
      ] } },
      { h: "Rows are not domain objects" },
      "A file wants something flat with everything public. The domain wants private constructors and rules. Do not bend one to suit the other: use a plain **row** type, and translate at the border.",
      run("rows", "a row out, a row in, and a check on the way back", C`using System.Text.Json;

var before = new Sailing("N0915", 10, [4, 3]);
string json = JsonSerializer.Serialize(Row.From(before));
Console.WriteLine(json);
Console.WriteLine($"{JsonSerializer.Deserialize<Row>(json)!.ToSailing().Free} free");

try { JsonSerializer.Deserialize<Row>("{\"Code\":\"S1830\",\"Capacity\":4,\"Parties\":[3,3]}")!.ToSailing(); }
catch (InvalidDataException e) { Console.WriteLine(e.Message); }

record Row(string Code, int Capacity, int[] Parties)
{
    public static Row From(Sailing s) => new(s.Code, s.Capacity, [.. s.Parties]);

    public Sailing ToSailing() => Parties.Sum() <= Capacity
        ? new Sailing(Code, Capacity, Parties)
        : throw new InvalidDataException($"{Code}: {Parties.Sum()} people stored for {Capacity} places");
}

${SAILING}`),
      { ul: [
        "`Row` has no behaviour. When the file's format must change, `Row` and its two methods change, and `Sailing` does not.",
        "Files get edited by hand and written by older versions. A stored row that breaks a rule is **damaged data**: say which row, and stop."
      ] },
      page("Variations"),
      { h: "Ask the store a question" },
      "The store can often answer without waking every object. So the **question** belongs in the interface, not a loop outside it.",
      run("questions", "both answers are right; count the objects made", C`var store = new Sailings(["N0915|10|9", "N1200|10|2", "S1000|40|40", "S1830|4|4"]);

var slow = store.All().Where(s => s.Free >= 5).Select(s => s.Code).ToList();
Console.WriteLine($"{string.Join(" ", slow)}: {store.Made} sailings made");

store.Made = 0;
var quick = store.WithRoomFor(5).Select(s => s.Code).ToList();
Console.WriteLine($"{string.Join(" ", quick)}: {store.Made} sailing made");

class Sailings(string[] rows)
{
    public int Made;
    public List<Sailing> All() => rows.Select(Make).ToList();
    public List<Sailing> WithRoomFor(int places) =>
        rows.Where(r => r.Split('|') is [_, var cap, var taken] && int.Parse(cap) - int.Parse(taken) >= places).Select(Make).ToList();

    private Sailing Make(string row)
    {
        Made++;
        string[] p = row.Split('|');
        return new Sailing(p[0], int.Parse(p[1]), int.Parse(p[2]));
    }
}
record Sailing(string Code, int Capacity, int Taken) { public int Free => Capacity - Taken; }`),
      { ul: [ "Over a database, `WithRoomFor` becomes a `WHERE`, and four thousand rows never leave the disk (T1.17). The price: the test for *room* now stands in two places, so give it a test of its own." ] },
      { h: "A stand-in that behaves" },
      "The in-memory store above has a flaw. It hands out **its own object**, so a change shows up even if nobody saves. A test over it passes, and the real program loses bookings.",
      run("copies", "this desk forgets to save; only the second store notices", C`foreach (ISailings store in new ISailings[] { new Sharing(), new Copying() })
{
    store.Save(new Sailing("N0915", 10));
    store.Find("N0915")!.Hold(6);                 // no Save
    Console.WriteLine($"{store.GetType().Name}: {store.Find("N0915")!.Free} free");
}

interface ISailings { Sailing? Find(string code); void Save(Sailing sailing); }

class Sharing : ISailings
{
    private readonly Dictionary<string, Sailing> all = new();
    public Sailing? Find(string code) => all.GetValueOrDefault(code);
    public void Save(Sailing sailing) => all[sailing.Code] = sailing;
}

class Copying : ISailings
{
    private readonly Dictionary<string, Sailing> all = new();
    public Sailing? Find(string code) => all.TryGetValue(code, out var s) ? Copy(s) : null;
    public void Save(Sailing sailing) => all[sailing.Code] = Copy(sailing);
    private static Sailing Copy(Sailing s) => new(s.Code, s.Capacity, s.Parties);
}

${SAILING}`),
      { h: "One contract for every store" },
      "How do you know that a stand-in and the real store agree? Write the promises down once, as checks that take **any** store, and run them on each.",
      run("contract", "two stores, the same four promises", C`(string Promise, Func<ISailings, bool> Holds)[] contract =
[
    ("an unknown code gives null", s => s.Find("X") is null),
    ("what was saved is found", s => { s.Save(new("A", 5)); return s.Find("A")?.Free == 5; }),
    ("saving again replaces", s => { s.Save(new("A", 5)); s.Save(new("A", 7)); return s.Find("A")?.Free == 7; }),
    ("a change waits for Save", s => { s.Save(new("A", 5)); s.Find("A")!.Hold(2); return s.Find("A")?.Free == 5; })
];

foreach (var (name, make) in new (string, Func<ISailings>)[] { ("Sharing", () => new Sharing()), ("Copying", () => new Copying()) })
    foreach (var (promise, holds) in contract)
        Console.WriteLine($"{name}: {(holds(make()) ? "kept  " : "BROKEN")} {promise}");

interface ISailings { Sailing? Find(string code); void Save(Sailing sailing); }

class Sharing : ISailings
{
    private readonly Dictionary<string, Sailing> all = new();
    public Sailing? Find(string code) => all.GetValueOrDefault(code);
    public void Save(Sailing sailing) => all[sailing.Code] = sailing;
}

class Copying : ISailings
{
    private readonly Dictionary<string, Sailing> all = new();
    public Sailing? Find(string code) => all.TryGetValue(code, out var s) ? Copy(s) : null;
    public void Save(Sailing sailing) => all[sailing.Code] = Copy(sailing);
    private static Sailing Copy(Sailing s) => new(s.Code, s.Capacity, s.Parties);
}

${SAILING}`),
      "In xUnit (10.2) the promises go in an abstract class, and each store gets a class of one line. xUnit runs the inherited facts once for each.",
      cs("one set of tests, one small class for each store", C`public abstract class SailingsContract
{
    protected abstract ISailings Make();

    [Fact]
    public void An_unknown_code_gives_null() => Assert.Null(Make().Find("X"));

    [Fact]
    public void A_change_waits_for_Save()
    {
        ISailings store = Make();
        store.Save(new Sailing("A", 5));
        store.Find("A")!.Hold(2);
        Assert.Equal(5, store.Find("A")!.Free);
    }
}

public class InMemoryStore : SailingsContract { protected override ISailings Make() => new Copying(); }
public class FileStore : SailingsContract { protected override ISailings Make() => new SailingsInFile(Path.GetTempFileName()); }`),
      txt("the same tests with Sharing added: it is caught (times left out)", C`  Passed InMemoryStore.An_unknown_code_gives_null
  Passed InMemoryStore.A_change_waits_for_Save
  Passed FileStore.An_unknown_code_gives_null
  Passed FileStore.A_change_waits_for_Save
  Passed SharingStore.An_unknown_code_gives_null
  Failed SharingStore.A_change_waits_for_Save
  Error Message:
   Assert.Equal() Failure: Values differ
Expected: 5
Actual:   3`),
      { h: "Two people, one record" },
      "Ada and Kai open the same sailing. Both see 10 places free. Ada saves 6 and Kai saves 7. If the last save simply wins, Ada's party has vanished: this is a **lost update**.",
      run("versions", "the second save was made from an old copy, so it is refused", C`var store = new Sailings();
store.Save(new Sailing("N0915", 10, 0, 0));

var ada = store.Find("N0915");
var kai = store.Find("N0915");
Console.WriteLine($"Ada: {store.Save(ada with { Taken = ada.Taken + 6 })}");
Console.WriteLine($"Kai: {store.Save(kai with { Taken = kai.Taken + 7 })}");

var fresh = store.Find("N0915");
Console.WriteLine($"Kai looks again: {fresh.Capacity - fresh.Taken} free (version {fresh.Version})");

record Sailing(string Code, int Capacity, int Taken, int Version);

class Sailings
{
    private readonly Dictionary<string, Sailing> all = new();
    public Sailing Find(string code) => all[code];

    public bool Save(Sailing s)
    {
        int now = all.TryGetValue(s.Code, out var kept) ? kept.Version : 0;
        if (s.Version != now) return false;            // somebody saved since you looked
        all[s.Code] = s with { Version = now + 1 };
        return true;
    }
}`),
      { ul: [
        "Each save raises the **version**. A save must bring the version it read, and an old one is refused.",
        "This is **optimistic concurrency**: nobody waits, and a clash is found at the end. Then look again, decide again, and save again.",
        "In a database the test and the change are one statement: `UPDATE … SET version = 5 WHERE code = 'N0915' AND version = 4`. No row changed means a clash. EF Core can do this for you, and throws `DbUpdateConcurrencyException`."
      ] },
      page("Under the hood"),
      { ul: [
        "If the program stops halfway through writing the file, you are left with half a file. So write a **new** file, then rename it over the old one. On the usual file systems a rename on the same disk is one step, so a reader finds the old file or the new one, never half of one. (That is the file system's doing; .NET does not promise it.)",
        "That care belongs inside the store. The desk calls `Save` and never hears of it."
      ] },
      run("safe", "the old file stays whole until the new one is ready", C`File.WriteAllText("sailings.txt", "N0915|10|6\n");
Save("sailings.txt", ["N0915|10|9", "S1830|4|0"]);
Console.Write(File.ReadAllText("sailings.txt"));
Console.WriteLine(File.Exists("sailings.txt.new") ? "left behind" : "nothing left behind");

static void Save(string path, string[] rows)
{
    File.WriteAllLines(path + ".new", rows);
    File.Move(path + ".new", path, overwrite: true);
}`),
      page("Pitfalls"),
      { h: "The interface grew, a store did not — CS0535" },
      run("pit-member", "every store must keep every promise", C`ISailings store = new InMemory();
Console.WriteLine(store.WithRoomFor(2).Count);

interface ISailings
{
    string? Find(string code);
    List<string> WithRoomFor(int places);
}
class InMemory : ISailings
{
    public string? Find(string code) => null;
}`),
      "*'InMemory' does not implement interface member 'ISailings.WithRoomFor(int)'*. Each method you add is work for every store, stand-ins included. That is a good reason to keep the interface small.",
      { h: "Null was promised, an exception came — KeyNotFoundException" },
      run("pit-key", "the signature says string?, the indexer throws", C`ISailings store = new InMemory();
Console.WriteLine(store.Find("X") ?? "none");

interface ISailings { string? Find(string code); }
class InMemory : ISailings
{
    private readonly Dictionary<string, string> all = new();
    public string? Find(string code) => all[code];
}`),
      "The types fit and the promise is broken (10.9, the L of SOLID). A contract test finds it at once. Use `GetValueOrDefault`.",
      { h: "Reading straight into the domain type — NotSupportedException" },
      run("pit-json", "a private constructor keeps the serializer out too", C`using System.Text.Json;

Console.WriteLine(JsonSerializer.Deserialize<Places>("{\"Count\":4}"));

sealed record Places
{
    public int Count { get; }
    private Places(int count) => Count = count;
    public static Places Of(int count) => new(count);
}`),
      "Do not make the constructor public to please the serializer. Read a row, and turn it into a `Places` through `Of`.",
      { h: "Two saves, and a failure in between" },
      run("pit-two", "a party moved off one ferry and never onto the other", C`var store = new Store { ["N0915"] = 6, ["S1830"] = 0 };
try
{
    store.Save("N0915", store["N0915"] - 6);
    store.Save("S1830", store["S1830"] + 6);
}
catch (IOException) { Console.WriteLine("the disk is full"); }
Console.WriteLine($"N0915 has {store["N0915"]}, S1830 has {store["S1830"]}");

class Store : Dictionary<string, int>
{
    private int saves;
    public void Save(string code, int taken)
    {
        if (++saves == 2) throw new IOException();
        this[code] = taken;
    }
}`),
      "Changes that belong together need **one** save: a method that takes both sailings and writes them in one transaction (T1.11). A thing that collects changes and writes them all at once is called a **unit of work**. EF's `DbContext` is one.",
      page("Choosing"),
      { table: { head: ["Situation", "Do"], rows: [
        ["a script that reads one file and prints an answer", "read the file. No interface"],
        ["rules worth testing, and storage of your own", "a repository for each root"],
        ["EF Core, in a small app", "use the `DbContext` directly. A `DbSet` already acts like a collection, and `SaveChanges` is one save"],
        ["EF Core, and rules you want to test without it", "a small interface in the domain's words, with EF behind it"],
        ["an `IRepository<T>` with the same five methods for everything", "seldom. It promises a delete that a ticket office must never do, and has no room for real questions"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 10.5 fakes; 10.9 the desk owns the interface it needs; T1.11 and T1.16 the same over SQL and EF Core.",
        "**Next:** D4.10 shows which side of the border the interface belongs to; D5.7 runs a contract against a real database.",
        "**Patterns:** a store that remembers its last answers is a decorator (D4.4) round another store."
      ] },
      page("Good practice"),
      { ul: [
        "Start with `Find` and `Save`. Add a question when a feature asks it.",
        "Load a root, change it, save it: one root for each action if you can.",
        "Make a stand-in as strict as the real store. A kind one hides bugs.",
        "Keep the translation in one place, with a test that goes out and back."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *A store for the ferry's log book*, *A desk that works on copies* and *Two clerks at one desk*." ] },
      page("Quick reference"),
      run("qr", "the interface, a strict stand-in, and its use", C`IPrices prices = new PricesInMemory();
prices.Save(new Price("car", 2400));
if (prices.Find("car") is { } p) prices.Save(p with { Pence = p.Pence + 100 });
Console.WriteLine($"{prices.Find("car")?.Pence} {prices.Find("bus") is null}");

interface IPrices { Price? Find(string what); void Save(Price price); }
record Price(string What, int Pence);
class PricesInMemory : IPrices
{
    private readonly Dictionary<string, Price> all = new();
    public Price? Find(string what) => all.GetValueOrDefault(what);
    public void Save(Price price) => all[price.What] = price;
}`),
      { ul: [
        "Find, change, save. The rule stays in the object.",
        "The interface speaks the domain's words: no path, no SQL, no `IQueryable`.",
        "Row out, row in, checked on the way back.",
        "Stand-ins keep **copies**, unless the object can never change, as here.",
        "A version number turns a lost update into a refusal."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0535", "a store lacks a method of its interface", "Pitfalls"],
        ["KeyNotFoundException", "a `Find` that throws where it promised null", "Pitfalls"],
        ["NotSupportedException", "the serializer cannot build a domain type", "Pitfalls"],
        ["InvalidDataException", "a stored row breaks a rule", "Rules"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var store = new Store();
store.Save(new Box { Id = 1, Count = 5 });
var box = store.Find(1)!;
box.Count = 8;
Console.Write(store.Find(1)!.Count + " ");
store.Save(box);
box.Count = 9;
Console.WriteLine(store.Find(1)!.Count);

class Box { public int Id; public int Count; }
class Store
{
    private readonly Dictionary<int, Box> all = new();
    public Box? Find(int id) => all.TryGetValue(id, out var b) ? new Box { Id = b.Id, Count = b.Count } : null;
    public void Save(Box b) => all[b.Id] = new Box { Id = b.Id, Count = b.Count };
}`, why: "The store copies on the way in and on the way out. The 8 counts only after Save, and the 9 is never saved.", concepts: ["store-fakes"] },
        { id: "p2", src: C`var store = new Store();
var a = store.Find();
var b = store.Find();
Console.Write(store.Save(a with { Text = "red" }) + " ");
Console.Write(store.Save(b with { Text = "blue" }) + " ");
b = store.Find();
Console.Write(store.Save(b with { Text = "green" }) + " ");
Console.WriteLine($"{store.Find().Text} {store.Find().Version}");

record Page(string Text, int Version);
class Store
{
    private Page kept = new("white", 1);
    public Page Find() => kept;
    public bool Save(Page p)
    {
        if (p.Version != kept.Version) return false;
        kept = p with { Version = p.Version + 1 };
        return true;
    }
}`, why: "blue brings version 1, but red made it 2, so blue is refused. After looking again, green brings 2 and is saved as 3.", concepts: ["save-conflicts"] },
        { id: "p3", src: C`Console.WriteLine(Row.Read("S1830|4|3,1"));
Console.WriteLine(Row.Read("S1830|4|"));

record Row(string Code, int Capacity, int Taken)
{
    public static Row Read(string line)
    {
        string[] p = line.Split('|');
        return new(p[0], int.Parse(p[1]), p[2].Split(',', StringSplitOptions.RemoveEmptyEntries).Sum(int.Parse));
    }
}`, why: "The parties 3 and 1 add up to 4. An empty last part has no entries, and their sum is 0.", concepts: ["store-mapping"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that Desk works with any store.", src: C`Console.WriteLine(new Desk(new OneFerry()).Room("N0915"));

class Desk(@@ sailings) { public string Room(string code) => sailings.Free(code)?.ToString() ?? "unknown"; }
interface ISailings { int? Free(string code); }
class OneFerry : ISailings { public int? Free(string code) => code == "N0915" ? 4 : null; }`, out: "4", answer: "ISailings", concepts: ["store-interface"] },
        { id: "f2", q: "Fill the gap so that a save made from an old copy is refused.", src: C`var store = new Store();
var mine = store.Now;
Console.Write(store.Save(new("first", mine.Version)));
Console.WriteLine(" " + store.Save(new("second", mine.Version)));

record Note(string Text, int Version);
class Store
{
    public Note Now { get; private set; } = new("", 0);
    public bool Save(Note n)
    {
        if (@@) return false;
        Now = n with { Version = n.Version + 1 };
        return true;
    }
}`, out: "True False", answer: "n.Version != Now.Version", concepts: ["save-conflicts"] }
      ],
      bug: [
        { id: "b1", q: "Find promises null when there is no such sailing. It should print: none.", src: C`IStore store = new InMemory();
Console.WriteLine(store.Find("N0800") ?? "none");

interface IStore { string? Find(string code); }
class InMemory : IStore
{
    private readonly List<string> codes = ["N0915", "S1830"];
    public string? Find(string code) => codes.First(c => c == code);
}`, out: "none", fixedText: "prints none", why: "First throws when nothing matches. FirstOrDefault gives null, which is what the interface promises.", concepts: ["store-interface", "store-fakes"] },
        { id: "b2", q: "A name with the separator in it must survive the trip: it should print Smith|Lee 4.", src: C`string line = Write("Smith|Lee", 4);
var (name, places) = Read(line);
Console.WriteLine($"{name} {places}");

static string Write(string name, int places) => $"{name}|{places}";
static (string, int) Read(string line)
{
    string[] p = line.Split('|');
    return (p[0], int.Parse(p[1]));
}`, out: "Smith|Lee 4", fixedText: "prints Smith|Lee 4", why: "The name brings its own separator. Escape it, cut at the last | (LastIndexOf), or use a real format such as JSON.", concepts: ["store-mapping"] }
      ]
    },
    flashcards: [
      ["What is a repository?", "An object that acts like a collection of domain objects and hides how and where they are kept."],
      ["What are the three steps of an action over a repository?", "Find the root, ask it to change, save it. The rule stays in the root."],
      ["Why should a repository not return IQueryable?", "Every caller could then depend on what this particular store can translate, and storage leaks out."],
      ["Which objects get a repository?", "One for each aggregate root. The parts are loaded and saved with it."],
      ["Why use a separate row type for storage?", "The file's format and the domain's rules can change apart, and a row is checked as it comes back."],
      ["What is wrong with a fake store that hands out its own object?", "A change shows without a save, so a forgotten Save passes the tests."],
      ["What is a contract test for a store?", "One set of checks run against every implementation, so the fake and the real one keep the same promises."],
      ["What is a lost update?", "Two people read the same record, both save, and the second save silently wipes out the first."],
      ["How does optimistic concurrency find a clash?", "Each save brings the version it read. If the stored version has moved on, the save is refused."],
      ["What is a unit of work?", "Something that collects changes and saves them all together or not at all, such as EF's DbContext."]
    ],
    quiz: [
      { q: "Which method belongs in `ISailings`?", opts: ["`Sailing? Find(string code)`", "`void Execute(string sql)`", "`string Path { get; }`", "`IQueryable<Sailing> All()`"], ans: 0, why: "It asks for a sailing in the domain's words. The others tell the desk how sailings are stored." },
      { q: "All tests pass over the in-memory store, yet the real program forgets bookings. What is the likeliest cause?", opts: ["the memory store is quicker than a disk", "the memory store hands out its own objects", "the real store writes its rows as JSON", "the tests run in parallel, one per core"], ans: 1, why: "A change to a shared object looks saved. The real store reads a fresh copy, so a missing Save shows only there." },
      { q: "Two clerks load version 4 of a sailing. The first saves. What happens to the second clerk's save?", opts: ["it wins, because it is later", "it waits for the first clerk", "both changes are added together", "it is refused, and she must look again"], ans: 3, why: "The stored version is now 5, and her save still says 4. She reads the new state and decides again." },
      { q: "A stored row says 6 people on a boat for 4. What should the store do as it reads the row?", opts: ["quietly set the number to 4", "skip the row and carry on", "refuse it and name the row", "load it, since it was saved"], ans: 2, why: "Damaged data must be seen by somebody. Fixing or skipping it hides the damage and may lose real bookings." },
      { q: "A small app uses EF Core and has hardly any rules. Should you wrap the DbContext in repositories?", opts: ["Yes, EF cannot be used without them", "Usually not: DbSet and SaveChanges do that job", "Yes, it makes the queries run faster", "Only when the database is SQLite"], ans: 1, why: "A wrapper would repeat what EF already offers. It earns its place when there are rules to test apart from EF." }
    ]
  });
  K.add({ tasks: {
    "D4.8-log": { lesson: "D4.8", title: "A store for the ferry's log book", tier: "core", minutes: 30, concepts: ["store-interface", "store-mapping"],
      statement: ["Write `LogStore`, an `ITrips` over the text in the starter's `book` list. Each row is `CODE;CREW;N,N,N`: a trip, its crew and the size of each party. A trip may have no parties.", "`Find` gives a `Trip` or null. `Save` replaces the row of a trip that is there, in its place, or adds a new row at the end. A row that does not have three parts, or whose crew is less than 1, is damaged: `Find` throws `InvalidDataException` with the message `row N is damaged`, N counting from 1, but only when it has to read that row. It reads from the top and stops when it finds the code.", "The starter has the rows, up to `--`, and then the commands `add CODE N` (add a party and save) and `new CODE CREW`. It prints the outcomes and then the book."],
      starter: C`var book = new List<string>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "--") book.Add(line);
ITrips trips = new LogStore(book);
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    try
    {
        if (p[0] == "new") { trips.Save(new Trip(p[1], int.Parse(p[2]), [])); Console.WriteLine("saved"); }
        else if (trips.Find(p[1]) is { } trip)
        {
            trips.Save(trip with { Parties = [.. trip.Parties, int.Parse(p[2])] });
            Console.WriteLine($"{trips.Find(p[1])!.Parties.Sum()} people");
        }
        else Console.WriteLine("no such trip");
    }
    catch (InvalidDataException e) { Console.WriteLine(e.Message); }
}
foreach (string row in book) Console.WriteLine(row);

interface ITrips { Trip? Find(string code); void Save(Trip trip); }
record Trip(string Code, int Crew, int[] Parties);

class LogStore(List<string> rows) : ITrips
{
    public Trip? Find(string code) => null;
    public void Save(Trip trip) => rows.Add(trip.Code);
}
`,
      examples: [{ stdin: "N0915;3;4,2\nS1830;2;\n--\nadd N0915 5\nadd S1830 1\nadd N0800 1\nnew N1200 2", out: "11 people\n1 people\nno such trip\nsaved\nN0915;3;4,2,5\nS1830;2;1\nN1200;2;" }],
      hidden: [{ stdin: "A;1;2\nB;0;3\nC;2;4\n--\nadd A 1\nadd B 1\nadd C 1", out: "3 people\nrow 2 is damaged\nrow 2 is damaged\nA;1;2,1\nB;0;3\nC;2;4" }, { stdin: "A;1\n--\nadd A 1", out: "row 1 is damaged\nA;1" }, { stdin: "--\nnew Q 1\nadd Q 9\nnew Q 4", out: "saved\n9 people\nsaved\nQ;4;" }],
      rules: [uses(/class\s+LogStore[^{]*:\s*ITrips/, "LogStore is an ITrips."), uses(/InvalidDataException\s*\(/, "Throw InvalidDataException for a damaged row.", "damaged")],
      hints: ["Two private translators: Trip Read(int i), which checks row i and throws, and string Write(Trip t) => $\"{t.Code};{t.Crew};{string.Join(\",\", t.Parties)}\".", "Read with a list pattern: rows[i].Split(';') is [var code, var crew, var parties] && int.TryParse(crew, out int n) && n >= 1. Split the parties with RemoveEmptyEntries.", "Save must not trip over a damaged row that is not its own: find its place by the first part of the row only, rows.FindIndex(r => r.Split(';')[0] == trip.Code)."],
      answer: C`var book = new List<string>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "--") book.Add(line);
ITrips trips = new LogStore(book);
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    try
    {
        if (p[0] == "new") { trips.Save(new Trip(p[1], int.Parse(p[2]), [])); Console.WriteLine("saved"); }
        else if (trips.Find(p[1]) is { } trip)
        {
            trips.Save(trip with { Parties = [.. trip.Parties, int.Parse(p[2])] });
            Console.WriteLine($"{trips.Find(p[1])!.Parties.Sum()} people");
        }
        else Console.WriteLine("no such trip");
    }
    catch (InvalidDataException e) { Console.WriteLine(e.Message); }
}
foreach (string row in book) Console.WriteLine(row);

interface ITrips { Trip? Find(string code); void Save(Trip trip); }
record Trip(string Code, int Crew, int[] Parties);

class LogStore(List<string> rows) : ITrips
{
    public Trip? Find(string code)
    {
        for (int i = 0; i < rows.Count; i++)
            if (Read(i) is var trip && trip.Code == code) return trip;
        return null;
    }

    public void Save(Trip trip)
    {
        int at = rows.FindIndex(r => r.Split(';')[0] == trip.Code);
        if (at < 0) rows.Add(Write(trip));
        else rows[at] = Write(trip);
    }

    private Trip Read(int i) =>
        rows[i].Split(';') is [var code, var crew, var parties] && int.TryParse(crew, out int n) && n >= 1
            ? new Trip(code, n, parties.Split(',', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray())
            : throw new InvalidDataException($"row {i + 1} is damaged");

    private static string Write(Trip t) => $"{t.Code};{t.Crew};{string.Join(",", t.Parties)}";
}` },
    "D4.8-copies": { lesson: "D4.8", title: "A desk that works on copies", tier: "core", minutes: 20, concepts: ["store-fakes", "store-interface"],
      statement: ["The starter's stand-in store shares its objects, and a forgotten `Save` in the desk has slipped past every test. First make `InMemory` as strict as a real store: it keeps **its own copy** of what it is given and hands out a **new copy** each time. The desk's bug then shows. Mend that too: a booking that is cancelled must be saved.", "Do not change the lines above the interface or the `Sailing` class. Commands: `hold CODE ID N`, `cancel CODE ID`, `free CODE`."],
      starter: C`IStore store = new InMemory();
store.Save(new Sailing("N", 10));
store.Save(new Sailing("S", 4));
var desk = new Desk(store);
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    Console.WriteLine(p[0] switch
    {
        "hold" => desk.Hold(p[1], p[2], int.Parse(p[3])) ? "held" : "full",
        "cancel" => desk.Cancel(p[1], p[2]) ? "cancelled" : "unknown",
        _ => store.Find(p[1])!.Free.ToString()
    });
}
var look = store.Find("N")!;
look.Held["thief"] = 1;
Console.WriteLine(store.Find("N")!.Held.ContainsKey("thief") ? "the store shares" : "the store copies");
var given = new Sailing("X", 5);
store.Save(given);
given.Held["late"] = 5;
Console.WriteLine($"X has {store.Find("X")!.Free} free");

interface IStore { Sailing? Find(string code); void Save(Sailing sailing); }

class Desk(IStore store)
{
    public bool Hold(string code, string id, int places)
    {
        var s = store.Find(code)!;
        if (places > s.Free) return false;
        s.Held[id] = places;
        store.Save(s);
        return true;
    }

    public bool Cancel(string code, string id)
    {
        var s = store.Find(code)!;
        return s.Held.Remove(id);
    }
}

class InMemory : IStore
{
    private readonly Dictionary<string, Sailing> all = new();
    public Sailing? Find(string code) => all.GetValueOrDefault(code);
    public void Save(Sailing sailing) => all[sailing.Code] = sailing;
}

class Sailing(string code, int capacity)
{
    public string Code { get; } = code;
    public int Capacity { get; } = capacity;
    public Dictionary<string, int> Held { get; init; } = new();
    public int Free => Capacity - Held.Values.Sum();
}
`,
      examples: [{ stdin: "hold N K1 6\nhold N K2 6\ncancel N K1\nfree N\nhold N K2 6\ncancel S K9", out: "held\nfull\ncancelled\n10\nheld\nunknown\nthe store copies\nX has 5 free" }],
      hidden: [{ stdin: "free S\nhold S A 4\nfree S\ncancel S A\ncancel S A\nfree S", out: "4\nheld\n0\ncancelled\nunknown\n4\nthe store copies\nX has 5 free" }, { stdin: "", out: "the store copies\nX has 5 free" }],
      rules: [uses(/class\s+InMemory\s*:\s*IStore/, "Keep InMemory behind IStore."), uses(/bool\s+Cancel[\s\S]{0,400}?store\.Save\s*\(/, "Cancel saves the sailing it changed.", "save")],
      hints: ["A private helper in InMemory: static Sailing Copy(Sailing s) => new(s.Code, s.Capacity) { Held = new(s.Held) };", "new Dictionary<string, int>(s.Held) copies the entries. Sharing the dictionary would still share the bookings.", "Copy in both directions: Save keeps Copy(sailing), Find returns Copy(kept). In Cancel, save only when something was removed."],
      answer: C`IStore store = new InMemory();
store.Save(new Sailing("N", 10));
store.Save(new Sailing("S", 4));
var desk = new Desk(store);
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    Console.WriteLine(p[0] switch
    {
        "hold" => desk.Hold(p[1], p[2], int.Parse(p[3])) ? "held" : "full",
        "cancel" => desk.Cancel(p[1], p[2]) ? "cancelled" : "unknown",
        _ => store.Find(p[1])!.Free.ToString()
    });
}
var look = store.Find("N")!;
look.Held["thief"] = 1;
Console.WriteLine(store.Find("N")!.Held.ContainsKey("thief") ? "the store shares" : "the store copies");
var given = new Sailing("X", 5);
store.Save(given);
given.Held["late"] = 5;
Console.WriteLine($"X has {store.Find("X")!.Free} free");

interface IStore { Sailing? Find(string code); void Save(Sailing sailing); }

class Desk(IStore store)
{
    public bool Hold(string code, string id, int places)
    {
        var s = store.Find(code)!;
        if (places > s.Free) return false;
        s.Held[id] = places;
        store.Save(s);
        return true;
    }

    public bool Cancel(string code, string id)
    {
        var s = store.Find(code)!;
        if (!s.Held.Remove(id)) return false;
        store.Save(s);
        return true;
    }
}

class InMemory : IStore
{
    private readonly Dictionary<string, Sailing> all = new();
    public Sailing? Find(string code) => all.TryGetValue(code, out var kept) ? Copy(kept) : null;
    public void Save(Sailing sailing) => all[sailing.Code] = Copy(sailing);
    private static Sailing Copy(Sailing s) => new(s.Code, s.Capacity) { Held = new(s.Held) };
}

class Sailing(string code, int capacity)
{
    public string Code { get; } = code;
    public int Capacity { get; } = capacity;
    public Dictionary<string, int> Held { get; init; } = new();
    public int Free => Capacity - Held.Values.Sum();
}` },
    "D4.8-clerks": { lesson: "D4.8", title: "Two clerks at one desk", tier: "stretch", minutes: 30, concepts: ["save-conflicts"],
      statement: ["Several clerks work on one sailing at once. Each has a copy of it on a screen. Write `Store` and `Clerk` so that no booking is ever lost and the ferry is never oversold.", "The first line is the capacity. `look A` gives clerk A a fresh copy and prints `A sees F free`. `hold A N` saves N places from the copy A is looking at. It prints `saved, F free`, or `full` when they do not fit on that copy. When someone else has saved since A looked, print `clash`, take a fresh copy, and try once more on that, printing `saved, F free` or `full` for the second try. After a save or a `full` that came from a fresh copy, A's screen shows the store's latest state.", "`hold` by a clerk who has never looked prints `look first`. End with `taken T, version V`; the version starts at 1 and each save adds 1."],
      starter: C`int capacity = int.Parse(Console.ReadLine() ?? "0");
var store = new Store(new Sailing(capacity, 0, 1));
var screens = new Dictionary<string, Sailing>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
}
Console.WriteLine($"taken {store.Find().Taken}, version {store.Find().Version}");

record Sailing(int Capacity, int Taken, int Version) { public int Free => Capacity - Taken; }

class Store(Sailing kept)
{
    public Sailing Find() => kept;
    public bool Save(Sailing changed)
    {
        kept = changed;
        return true;
    }
}
`,
      examples: [{ stdin: "10\nlook A\nlook B\nhold A 6\nhold B 3\nhold A 2\nhold C 1", out: "A sees 10 free\nB sees 10 free\nsaved, 4 free\nclash\nsaved, 1 free\nclash\nfull\nlook first\ntaken 9, version 3" }],
      hidden: [{ stdin: "4\nlook A\nhold A 5\nhold A 4\nhold A 1", out: "A sees 4 free\nfull\nsaved, 0 free\nfull\ntaken 4, version 2" }, { stdin: "8\nlook A\nlook B\nhold A 8\nhold B 1\nhold B 1\nlook B", out: "A sees 8 free\nB sees 8 free\nsaved, 0 free\nclash\nfull\nfull\nB sees 0 free\ntaken 8, version 2" }, { stdin: "6\nlook A\nlook B\nhold A 5\nhold B 7\nhold B 1", out: "A sees 6 free\nB sees 6 free\nsaved, 1 free\nfull\nclash\nsaved, 0 free\ntaken 6, version 3" }],
      rules: [uses(/Version\s*(!=|==)\s*\w+/, "Compare versions in Save."), uses(/bool\s+Save\s*\(/, "Save says whether it saved.", "save")],
      hints: ["Store.Save: if (changed.Version != kept.Version) return false; kept = changed with { Version = kept.Version + 1 }; return true;", "One try, as a local function that returns the text or null for a clash: if (n > s.Free) return \"full\"; return store.Save(s with { Taken = s.Taken + n }) ? $\"saved, {store.Find().Free} free\" : null;", "Hold: string? said = Try(screens[id], n); if (said is null) { print clash; screens[id] = store.Find(); said = Try(screens[id], n); } Print it, and after a save put store.Find() on the screen."],
      answer: C`int capacity = int.Parse(Console.ReadLine() ?? "0");
var store = new Store(new Sailing(capacity, 0, 1));
var screens = new Dictionary<string, Sailing>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    if (p[0] == "look")
    {
        screens[p[1]] = store.Find();
        Console.WriteLine($"{p[1]} sees {store.Find().Free} free");
        continue;
    }
    if (!screens.ContainsKey(p[1])) { Console.WriteLine("look first"); continue; }
    string? said = Try(p[1], int.Parse(p[2]));
    if (said is null)
    {
        Console.WriteLine("clash");
        screens[p[1]] = store.Find();
        said = Try(p[1], int.Parse(p[2]));
    }
    Console.WriteLine(said);
}
Console.WriteLine($"taken {store.Find().Taken}, version {store.Find().Version}");

string? Try(string clerk, int places)
{
    Sailing s = screens[clerk];
    if (places > s.Free) return "full";
    if (!store.Save(s with { Taken = s.Taken + places })) return null;
    screens[clerk] = store.Find();
    return $"saved, {store.Find().Free} free";
}

record Sailing(int Capacity, int Taken, int Version) { public int Free => Capacity - Taken; }

class Store(Sailing kept)
{
    public Sailing Find() => kept;
    public bool Save(Sailing changed)
    {
        if (changed.Version != kept.Version) return false;
        kept = changed with { Version = kept.Version + 1 };
        return true;
    }
}` }
  }, cards: {
    "uD48-desk": { title: "Find, ask, save", lesson: "D4.8", concepts: ["store-interface"], kind: "write",
      vary: function (r, n) {
        var v = [["Shelf", "IShelves", "Take", "Stock"], ["Purse", "IPurses", "Spend", "Coins"], ["Tank", "ITanks", "Drain", "Litres"]][n % 3];
        var a = 3 + r(6), b = 1 + r(3), least = r(3);
        var starter = "I" + v[1].slice(1) + " store = new InMemory();\nstore.Save(new " + v[0] + "(\"a\", " + a + "));\nstring[] p = (Console.ReadLine() ?? \"\").Split(' ');\nConsole.WriteLine(new Work(store)." + v[2] + "(p[0], int.Parse(p[1])));\nConsole.WriteLine(store.Find(\"a\")!." + v[3] + ");\n\ninterface " + v[1] + " { " + v[0] + "? Find(string id); void Save(" + v[0] + " x); }\nrecord " + v[0] + "(string Id, int " + v[3] + ");\nclass InMemory : " + v[1] + "\n{\n    private readonly Dictionary<string, " + v[0] + "> all = new();\n    public " + v[0] + "? Find(string id) => all.GetValueOrDefault(id);\n    public void Save(" + v[0] + " x) => all[x.Id] = x;\n}\n";
        var made = "class Work(" + v[1] + " store)\n{\n    public string " + v[2] + "(string id, int n)\n    {\n        if (store.Find(id) is not { } x) return \"none\";\n        if (x." + v[3] + " - n < " + least + ") return \"no\";\n        store.Save(x with { " + v[3] + " = x." + v[3] + " - n });\n        return \"ok\";\n    }\n}\n";
        return { prompt: "Write `class Work` over the interface, with `string " + v[2] + "(string id, int n)`. It takes n away from " + v[3] + " and saves. Answer `none` for an unknown id, `no` when fewer than " + least + " would be left, and `ok` otherwise.", label: v[2] + ", at least " + least + " left", params: [v[2], String(least)], starter: starter,
          cases: [["a " + b, a - b < least ? "no\n" + a : "ok\n" + (a - b)], ["a " + (a - least + 1), "no\n" + a], ["b 1", "none\n" + a]].map(function (c) { return { stdin: c[0], out: c[1] }; }),
          rules: [{ id: "iface", test: function (s) { return new RegExp("class\\s+Work\\s*\\(\\s*" + v[1] + "|Work\\s*\\(\\s*" + v[1]).test(s); }, msg: "Work takes the interface, not InMemory." }],
          hint: "if (store.Find(id) is not { } x) return \"none\"; … store.Save(x with { … });",
          answer: starter + made };
      } },
    "uD48-rows": { title: "What does the row become?", lesson: "D4.8", concepts: ["store-mapping"], kind: "predict",
      vary: function (r, n) {
        var cap = 4 + r(5), ps = [], k = 1 + r(3);
        for (var i = 0; i < k; i++) ps.push(1 + r(4));
        var row = pick(r, ["N0915", "S1830", "N1200"]) + "|" + cap + "|" + (n % 4 === 0 ? "" : ps.join(","));
        return { prompt: "What does this print?", label: row, params: [],
          src: "try { Console.WriteLine(Read(\"" + row + "\")); }\ncatch (InvalidDataException e) { Console.WriteLine(\"damaged: \" + e.Message); }\n\nstatic string Read(string line)\n{\n    string[] p = line.Split('|');\n    int room = int.Parse(p[1]);\n    int[] parties = p[2].Split(',', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();\n    if (parties.Sum() > room) throw new InvalidDataException($\"{parties.Sum()} of {room}\");\n    return $\"{p[0]}: {parties.Length} parties, {room - parties.Sum()} free\";\n}",
          hint: "Add up the parties first. More than the capacity means the row is damaged." };
      } },
    "uD48-copies": { title: "Was it saved?", lesson: "D4.8", concepts: ["store-fakes"], kind: "predict",
      vary: function (r, n) {
        var a = 1 + r(9), b = 10 + r(9), c = 20 + r(9), copy = n % 2 === 0, save = r(2) === 1;
        return { prompt: "What does this print?", label: (copy ? "a store of copies" : "a store that shares") + (save ? ", saved" : ", not saved"), params: [],
          src: "var store = new Store();\nstore.Save(new Box(" + a + "));\nvar box = store.Find();\nbox.Count = " + b + ";\n" + (save ? "store.Save(box);\n" : "") + "Console.Write(store.Find().Count + \" \");\nbox.Count = " + c + ";\nConsole.WriteLine(store.Find().Count);\n\nclass Box(int count) { public int Count = count; }\nclass Store\n{\n    private Box kept = new(0);\n    public Box Find() => " + (copy ? "new Box(kept.Count)" : "kept") + ";\n    public void Save(Box b) => kept = " + (copy ? "new Box(b.Count)" : "b") + ";\n}",
          hint: copy ? "The store has its own object. Only Save can change it." : "box and the store's kept are one object, so every change shows at once." };
      } },
    "uD48-versions": { title: "Which saves are refused?", lesson: "D4.8", concepts: ["save-conflicts"], kind: "predict",
      vary: function (r, n) {
        var x = 1 + r(5), y = 1 + r(5), z = 1 + r(5), again = r(2) === 1, first = n % 2 ? ["a", "b"] : ["b", "a"];
        return { prompt: "What does this print?", label: first[0] + " saves first" + (again ? ", " + first[1] + " looks again" : ""), params: [],
          src: "var store = new Store();\nvar a = store.Find();\nvar b = store.Find();\nConsole.Write(store.Save(" + first[0] + " with { Taken = " + first[0] + ".Taken + " + x + " }) + \" \");\n" + (again ? first[1] + " = store.Find();\n" : "") + "Console.Write(store.Save(" + first[1] + " with { Taken = " + first[1] + ".Taken + " + y + " }) + \" \");\nConsole.Write(store.Save(" + first[0] + " with { Taken = " + z + " }) + \" \");\nConsole.WriteLine($\"{store.Find().Taken} v{store.Find().Version}\");\n\nrecord Trip(int Taken, int Version);\nclass Store\n{\n    private Trip kept = new(0, 1);\n    public Trip Find() => kept;\n    public bool Save(Trip t)\n    {\n        if (t.Version != kept.Version) return false;\n        kept = t with { Version = t.Version + 1 };\n        return true;\n    }\n}",
          hint: "Each saved change moves the version on. Whoever still holds the old number is refused, even the one who saved first." };
      } }
  } });
})();

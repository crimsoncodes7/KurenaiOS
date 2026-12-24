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
})();

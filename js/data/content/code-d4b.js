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
      boxes({ Held: [70, 36], Paid: [235, 36], Boarded: [395, 36], Cancelled: [152, 136] }, ["Held>Paid:pay", "Paid>Boarded:board", "Held>Cancelled:cancel", "Paid>Cancelled:refund"], "Each arrow is a method on the state it leaves. There is no arrow from Held to Boarded, so there is no such method.", { height: 170 }),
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
    public Cancelled Refund(string why) => new(Ref, why);
}
sealed record Boarded(string Ref, int Places, string At) : Booking(Ref);
sealed record Cancelled(string Ref, string Why) : Booking(Ref);`),
      { ul: [
        "`held.Board(…)` does not compile: there is no such method. No `if (!paid) throw` is needed, and no test for it.",
        "`Paid` always has a date and `Held` never does. No property is null \"for now\".",
        "The old `held` is still there after `Pay`, and could be paid again. So keep one current state for each booking, and put the new one in its place.",
        "The cost: four small types in place of a few bools, and a `switch` wherever you must treat them together. It pays when the states hold different data or allow different actions."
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
        if (places < 1 || places > Free || held.ContainsKey(reference)) return false;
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
      "`default` and a new array fill a struct with zeros and run no code of yours. When zero breaks the rule, use a **sealed record class**. Its default is null: the compiler warns about `Places none = default`, and a null that slips through (an item of a new array) throws when it is used, instead of going on as 0 places.",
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
        { id: "f1", q: "Fill the gap so that Percent can be made only through Read.", src: C`Console.WriteLine($"{Percent.Read("40")?.Value} {Percent.Read("140") is null}, {typeof(Percent).GetConstructors().Length} public constructors");

sealed record Percent
{
    public int Value { get; }
    @@ Percent(int value) => Value = value;
    public static Percent? Read(string s) => int.TryParse(s, out int n) && n is >= 0 and <= 100 ? new(n) : null;
}`, out: "40 True, 0 public constructors", answer: "private", concepts: ["checked-creation"] },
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
      statement: ["A booking reference is three letters and a digit, such as `KEM4`. The digit is a check: add the places of the letters in the alphabet (A is 1, Z is 26) and take the remainder after dividing by 10. For KEM that is 11 + 5 + 13 = 29, so the digit should be 9 and `KEM4` is a typing mistake.", "Write a `sealed record BookingRef` with a **private** constructor and `static BookingRef? Read(string? text)`. Spaces at the ends, a `-` anywhere and small letters are all forgiven: `kem-9` and `K-EM9` are KEM9. Print each line as the tidy reference, or `no`. End with how many **different** references there were."],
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
      statement: ["The starter keeps a booking as a set of flags, and its checks have a hole: it will take money for a cancelled booking. Replace the class with a type for each state: `Held`, `Paid` (which knows the pence) and `Cancelled` (which knows the refund), all of them children of an **abstract** `Booking`. `Pay` is a method of `Held` only. Both `Held` and `Paid` can `Cancel`.", "Each line is `hold REF`, `pay REF PENCE` or `cancel REF`. After each, print the booking: `K7 held`, `K7 paid 1700`, `K7 cancelled, 0 back`. Cancelling gives back what was paid. A step the booking's state does not allow, or a reference nobody holds, prints `no` and changes nothing. So does holding a reference that is already known."],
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
      statement: ["Write the aggregate root `Sailing(int capacity)`. Every change goes through it, it is never oversold, and its lists stay **private**.", "`Ask(string id, int places)`: when the party fits **and nobody is waiting**, it is on board; otherwise it joins the end of the waiting list. A party larger than the ferry is refused for good. `Leave(string id)` takes a party off the boat or off the waiting list. Then the waiting list is served **in order**: the first party goes on while it fits, and the serving stops at the first one that does not.", "The first line is the capacity. Then `ask ID N` prints `on`, `waiting` or `refused`; `leave ID` prints the parties that came aboard because of it, separated by spaces, `nobody`, or `unknown`. Finish with `aboard: …, F free` and `waiting: …`, ids in the order they came, `-` when empty. No id is used twice."],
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
      rules: [uses(/class\s+Sailing\b/, "Sailing is the root."), noUse(/public\s+(readonly\s+)?(List|Queue|Dictionary)<[^;={]*>\s+\w+\s*([;{]|=(?!>)|=>\s*\w+\s*;)/, "Keep the collections private: a public one is a second door.", "private")],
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
        if (places < 1 || places > Free) return false;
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
        "`Row` is only the shape of the file, and the way there and back. When the file's format must change, `Row` and its two methods change, and `Sailing` does not.",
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
        { id: "f1", q: "Fill the gap so that Desk works with any store.", src: C`Console.WriteLine($"{new Desk(new OneFerry()).Room("N0915")} {new Desk(new Closed()).Room("N0915")}");

class Desk(@@ sailings) { public string Room(string code) => sailings.Free(code)?.ToString() ?? "unknown"; }
interface ISailings { int? Free(string code); }
class OneFerry : ISailings { public int? Free(string code) => code == "N0915" ? 4 : null; }
class Closed : ISailings { public int? Free(string code) => null; }`, out: "4 unknown", answer: "ISailings", concepts: ["store-interface"] },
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
      statement: ["Write `LogStore`, an `ITrips` over the text in the starter's `book` list. Each row is `CODE;CREW;N,N,N`: a trip, its crew and the size of each party. A trip may have no parties.", "`Find` gives a `Trip` or null. `Save` replaces the row of a trip that is there, in its place, or adds a new row at the end. A row that does not have three parts, or whose crew is less than 1, is damaged: `Find` throws `InvalidDataException` with the message `row N is damaged`, N counting from 1, but only when it has to read that row. It reads from the top and stops when it finds the code. `Save` never complains about a damaged row.", "The starter has the rows, up to `--`, and then the commands `add CODE N` (add a party and save) and `new CODE CREW`. It prints the outcomes and then the book."],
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
      hidden: [{ stdin: "A;1;2\nB;0;3\nC;2;4\n--\nadd A 1\nadd B 1\nadd C 1", out: "3 people\nrow 2 is damaged\nrow 2 is damaged\nA;1;2,1\nB;0;3\nC;2;4" }, { stdin: "A;1\n--\nadd A 1", out: "row 1 is damaged\nA;1" }, { stdin: "--\nnew Q 1\nadd Q 9\nnew Q 4", out: "saved\n9 people\nsaved\nQ;4;" }, { stdin: "A;1;2\nB;0;3\n--\nnew D 2\nadd D 1\nnew B 4\nadd D 1", out: "saved\nrow 2 is damaged\nsaved\n1 people\nA;1;2\nB;4;\nD;2;1" }],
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
      statement: ["Several clerks work on one sailing at once. Each has a copy of it on a screen. Finish `Store` and the loop so that no booking is ever lost and the ferry is never oversold.", "The first line is the capacity. `look A` gives clerk A a fresh copy and prints `A sees F free`. `hold A N` saves N places from the copy A is looking at. It prints `saved, F free`, or `full` when they do not fit on that copy. When someone else has saved since A looked, print `clash`, take a fresh copy, and try once more on that, printing `saved, F free` or `full` for the second try. After a save or a `full` that came from a fresh copy, A's screen shows the store's latest state.", "`hold` by a clerk who has never looked prints `look first`. End with `taken T, version V`; the version starts at 1 and each save adds 1."],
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
      rules: [uses(/Version\s*(!=|==|<|>)|(!=|==|<|>)\s*[\w.]*Version\b/, "Compare versions in Save."), uses(/bool\s+Save\s*\(/, "Save says whether it saved.", "save")],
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

  /* ================================================================
     D4.9 Exceptions or results
     ================================================================ */
  /* the result type the lesson writes, and the two methods that chain it */
  var RESULT = C`abstract record Result<T>;
sealed record Ok<T>(T Value) : Result<T>;
sealed record No<T>(string Why) : Result<T>;`;
  var CHAIN = C`static class Results
{
    public static Result<R> Then<T, R>(this Result<T> r, Func<T, Result<R>> next) => r switch
    {
        Ok<T>(var value) => next(value),
        No<T>(var why) => new No<R>(why),
        _ => throw new ArgumentException("not a result")
    };

    public static Result<R> Map<T, R>(this Result<T> r, Func<T, R> change) =>
        r.Then<T, R>(value => new Ok<R>(change(value)));
}`;
  K.add({ concepts: {
    "failure-kinds": { name: "Bug, ordinary no, broken world", lesson: "D4.9", about: "who can act on it decides whether to throw or to return" },
    "result-type": { name: "A Result type", lesson: "D4.9", about: "Ok with a value or No with a reason, and the signature says so" },
    "result-chains": { name: "Steps that stop at the first no", lesson: "D4.9", about: "Then runs the next step only on Ok; Map changes the value" },
    "error-borders": { name: "Where failures change form", lesson: "D4.9", about: "catch the few exceptions you know at the border, and the rest once at the top" }
  } });
  lesson("D4.9", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "6.4 and 6.5 taught you to catch and to throw. 5.4 taught `TryParse`. This lesson is about choosing, across a whole program.",
        "The ferry is full. How should `Hold` tell the desk? Here are the three usual ways, and what each one loses."
      ] },
      run("signals", "a silent no, a no that looks like a number, and a no in no signature", C`Console.WriteLine(HoldA(free: 4, places: 6));

int left = HoldB(free: 4, places: 6);
Console.WriteLine($"please give {left * 850} pence of tickets back");

try { Console.WriteLine(HoldC(free: 4, places: 6)); }
catch (InvalidOperationException e) { Console.WriteLine(e.Message); }

static bool HoldA(int free, int places) => places <= free;                     // no: but why?
static int HoldB(int free, int places) => places <= free ? free - places : -1; // -1 is an int like any other
static int HoldC(int free, int places) =>                                      // "int" does not mention this
    places <= free ? free - places : throw new InvalidOperationException($"only {free} left");`),
      { ul: [
        "`HoldA` drops the reason. `HoldB` lets a failure be used as an answer. `HoldC` keeps the reason, but a caller learns of it from its comments or its body, or in front of a customer.",
        "A full ferry is not a fault. It happens every sunny Saturday. It deserves a place in the **signature**."
      ] },
      page("Core idea"),
      { h: "Three kinds of failure" },
      { table: { head: ["Kind", "Example", "Who can act on it", "So"], rows: [
        ["**a bug**", "`Places.Of(0)`; an index past the end", "a programmer", "**throw**, and let it reach the top"],
        ["**an ordinary no**", "the ferry is full; no such booking", "the caller, now", "**return** it, with the reason"],
        ["**a broken world**", "the disk is full; the network is down", "perhaps nobody here", "it arrives as an exception; **catch it at the border**, if you can do something"]
      ] } },
      { h: "A type for *yes, or no and why*" },
      run("result", "the signature now says that there may be a no", C`foreach (int places in new[] { 3, 6 })
    Console.WriteLine(Hold(free: 4, places) switch
    {
        Ok<int>(var left) => $"held {places}, {left} left",
        No<int>(var why) => $"sorry, {why}",
        _ => throw new InvalidOperationException()
    });

static Result<int> Hold(int free, int places) =>
    places <= free ? new Ok<int>(free - places) : new No<int>($"only {free} left");

${RESULT}`),
      { callout: { t: "def", h: "Result", body: ["A value that is **either** a success with its answer **or** a refusal with its reason. .NET 10 has no such type for general use, so you write one. Three lines do."] } },
      { ul: [
        "It is D4.7's idea again, a type for each state: `Ok` has a value and no reason, `No` has a reason and no value.",
        "The caller cannot reach `Value` without asking which one it has.",
        "The last arm is there because C# cannot know that these two are all there are (D4.7)."
      ] },
      page("Rules"),
      run("three", "one action, and each kind of failure takes its own road", C`foreach (string typed in new[] { "3", "9", "many" })
    Console.WriteLine($"{typed}: {Answer(typed)}");

try { Console.WriteLine(Hold(free: -2, places: 1)); }
catch (ArgumentOutOfRangeException e) { Console.WriteLine($"bug: {e.ParamName}"); }

static string Answer(string typed)
{
    if (!int.TryParse(typed, out int places) || places < 1) return "please type a number from 1 up";
    return Hold(free: 4, places) is No<int>(var why) ? why : "held";
}

static Result<int> Hold(int free, int places)
{
    ArgumentOutOfRangeException.ThrowIfNegative(free);              // no caller may ever do this
    return places <= free ? new Ok<int>(free - places) : new No<int>($"only {free} left");
}

${RESULT}`),
      { ul: [
        "**Throw** when the program itself is wrong. Do not return a `No` for a bug: somebody would show it to a customer, and carry on with broken data.",
        "**Return** when a caller who did everything right may still hear no.",
        "Ask: *would I write a test for this no, with a sentence for the user?* Then it is a result. *Would I open the debugger?* Then it is an exception.",
        "One action uses one way for one thing. Never return a `No` and throw for the same refusal.",
        "The plainest result is `T?`. When there is only one possible no, null says it well (`Find` in D4.8)."
      ] },
      page("Variations"),
      { h: "Reasons a program can act on" },
      "A string is for people. If the caller must **do** something different for each reason, give the reasons types.",
      run("reasons", "the desk offers a smaller party, or the next ferry", C`foreach (var (code, places) in new[] { ("N0915", 2), ("N0915", 6), ("N1200", 1), ("N9999", 1) })
    Console.WriteLine(Hold(code, places) switch
    {
        null => "held",
        Full { Left: > 0 } f => $"no room for {places}. Shall I hold {f.Left}?",
        Full => "full. Shall I look at the next one?",
        NoSuchSailing s => $"there is no {s.Code}",
        var other => throw new InvalidOperationException($"no answer for {other}")
    });

static Refusal? Hold(string code, int places) => code switch
{
    "N0915" => places <= 4 ? null : new Full(4),
    "N1200" => new Full(0),
    _ => new NoSuchSailing(code)
};

abstract record Refusal;
record Full(int Left) : Refusal;
record NoSuchSailing(string Code) : Refusal;`),
      { ul: [
        "Here success has nothing to hand back, so *the reason, or null* is result enough.",
        "The desk chooses the words. The domain says only **what** is wrong. That also makes a second language or a web page easy."
      ] },
      { h: "Several steps, stop at the first no" },
      "Read the code, find the sailing, hold the places: any step may refuse. Written with `if` after `if`, the steps drown. Two small methods keep the line of steps in sight.",
      boxes({ Read: [60, 36], Find: [175, 36], Hold: [290, 36], Reply: [400, 36], No: [232, 104] }, ["Read>Find:ok", "Find>Hold:ok", "Hold>Reply:ok", "Read>No", "Find>No", "Hold>No"], "Each step runs only if the one before said Ok. A No goes straight to the end, with its reason.", { height: 130 }),
      run("chain", "Then is the only place that looks at Ok or No", C`foreach (string typed in new[] { "N0915 3", "N0915 7", "N0800 1", "N0915" })
    Console.WriteLine($"{typed,-8} {Book(typed) switch { Ok<string>(var said) => said, No<string>(var why) => "no: " + why, _ => "?" }}");

static Result<string> Book(string typed) =>
    Read(typed)
        .Then(ask => Find(ask.Code).Then(free => Hold(free, ask.Places)))
        .Map(left => $"held, {left} left");

static Result<(string Code, int Places)> Read(string s) =>
    s.Split(' ') is [var code, var n] && int.TryParse(n, out int places) && places > 0
        ? new Ok<(string, int)>((code, places))
        : new No<(string, int)>("write CODE PLACES");

static Result<int> Find(string code) => code == "N0915" ? new Ok<int>(5) : new No<int>($"no sailing {code}");
static Result<int> Hold(int free, int places) => places <= free ? new Ok<int>(free - places) : new No<int>($"only {free} left");

${RESULT}

${CHAIN}`),
      { ul: [
        "`Then` takes a step that may refuse. `Map` takes a step that cannot. LINQ has the same pair: `SelectMany` and `Select` (9.8).",
        "The steps are **not** run after a No. No exception is thrown, and nothing is caught.",
        "Use it for three steps or more. For two, a plain `if (r is No<int> no) return …` is easier to read and to debug."
      ] },
      { h: "Every fault at once" },
      "A chain stops at the first no. A form should not: nobody wants to mend one field, press Send, and be told about the next. So **collect**.",
      run("form", "three things wrong, one answer", C`Show(Check("Ada", "3", "N0915"));
Show(Check(" ", "0", "9:15"));

static void Show(List<string> faults) =>
    Console.WriteLine(faults.Count == 0 ? "fine" : string.Join("; ", faults));

static List<string> Check(string name, string places, string sailing)
{
    var faults = new List<string>();
    if (string.IsNullOrWhiteSpace(name)) faults.Add("a name is needed");
    if (!int.TryParse(places, out int n) || n is < 1 or > 9) faults.Add("1 to 9 places");
    if (sailing is not ['N' or 'S', _, _, _, _]) faults.Add("a sailing looks like N0915");
    return faults;
}`),
      { h: "At the border: an exception becomes a no" },
      run("border", "one known failure is translated; the rest pass through", C`File.WriteAllText("fares.txt", "850");
File.WriteAllText("odd.txt", "8,50 or so");
foreach (string path in new[] { "fares.txt", "missing.txt", "odd.txt" })
{
    try { Console.WriteLine($"{path}: {Fare(path)}"); }
    catch (FormatException) { Console.WriteLine($"{path}: this one went on to the caller"); }
}

static Result<int> Fare(string path)
{
    string text;
    try { text = File.ReadAllText(path); }
    catch (FileNotFoundException) { return new No<int>("no fares for today yet"); }
    return new Ok<int>(int.Parse(text));
}

${RESULT}`),
      { ul: [
        "The `try` is round **one** call, and the `catch` names **one** exception: the one that has an ordinary meaning here.",
        "A file that is there and makes no sense is damage. Nobody at the desk can answer it, so it stays an exception."
      ] },
      { h: "At the top: one last catch" },
      run("top", "the bug is written down, the customer is told little, the next one is served", C`foreach (string code in new[] { "N0915", "N1200", "S1830" })
{
    try
    {
        Console.WriteLine(Hold(code) is No<int>(var why) ? $"{code}: sorry, {why}" : $"{code}: held");
    }
    catch (Exception e)
    {
        Console.WriteLine($"{code}: something went wrong here. We have made a note.");
        Console.WriteLine($"  [log] {e.GetType().Name}: {e.Message}");
    }
}

static Result<int> Hold(string code) => code switch
{
    "N0915" => new Ok<int>(3),
    "N1200" => new No<int>("the ferry is full"),
    _ => throw new InvalidOperationException("a sailing with no capacity")
};

${RESULT}`),
      { ul: [
        "`catch (Exception)` is right in **this** place and almost nowhere else: round one request, one command or one click, and with a log.",
        "ASP.NET Core does this for each request and answers 500 (T1.26). D4.12 is about the log."
      ] },
      page("Under the hood"),
      { ul: [
        "A `return` goes to the caller. A `throw` first looks for a matching `catch`, frame by frame, and only then leaves the frames between, running each `finally` on the way (6.4)."
      ] },
      run("unwind", "one throw, two frames left behind, one catch", C`try { Desk(); }
catch (InvalidOperationException e) { Console.WriteLine($"caught: {e.Message}"); }

static void Desk()
{
    try { Sailing(); Console.WriteLine("the desk goes on"); }
    finally { Console.WriteLine("leaving Desk"); }
}

static void Sailing()
{
    try { throw new InvalidOperationException("no engine"); }
    finally { Console.WriteLine("leaving Sailing"); }
}`),
      { ul: [
        "That is the strength of an exception: the code between needs no line about it, and **nobody can forget it** (unless it sits in a task that nobody awaits, 11.8). A result can be forgotten.",
        "It is also why throwing costs far more than returning: there is a stack trace to record and a handler to find. One a click does not matter. One for each line of a large file does. D5.10 shows how to measure it."
      ] },
      page("Pitfalls"),
      { h: "The value without its wrapper — CS0029" },
      run("pit-wrap", "an int is not a Result<int>", C`Console.WriteLine(Hold(4, 2));

static Result<int> Hold(int free, int places) => free - places;

${RESULT}`),
      "*Cannot implicitly convert type 'int' to 'Result<int>'*. Write `new Ok<int>(free - places)`.",
      { h: "A no that nobody read" },
      run("pit-ignored", "the hold was refused and the ticket printed", C`Hold(free: 4, places: 6);
Console.WriteLine("Here is your ticket");

static Result<int> Hold(int free, int places) =>
    places <= free ? new Ok<int>(free - places) : new No<int>($"only {free} left");

${RESULT}`),
      "Nothing warns you: a method's answer may be ignored in C#. The analyser rule IDE0058 can flag it (D6.7). This is the real price of results, so keep them for refusals that a caller will want.",
      { h: "Taking it for granted — InvalidCastException" },
      run("pit-cast", "a cast is a promise that it went well", C`var answer = Hold(free: 4, places: 6);
Console.WriteLine(((Ok<int>)answer).Value);

static Result<int> Hold(int free, int places) =>
    places <= free ? new Ok<int>(free - places) : new No<int>($"only {free} left");

${RESULT}`),
      "Ask with `is` or `switch`. If a No is truly impossible here, throw your own exception that says why you thought so.",
      { h: "Catching too much" },
      run("pit-catch", "a bug, dressed up as a full ferry", C`Console.WriteLine(Hold(null, 2));

static string Hold(int[]? parties, int places)
{
    try { return parties!.Sum() + places <= 10 ? "held" : "the ferry is full"; }
    catch (Exception) { return "the ferry is full"; }
}`),
      "The ferry is empty, and the desk turns people away. Catch the narrowest type you can answer, round the smallest piece of code.",
      { h: "Results all the way down" },
      "If a private method can only fail through a bug, let it throw. A program in which every method returns a `Result` has lost the difference between *full* and *broken*.",
      { ul: [ "A public library for strangers keeps to .NET's own guidelines: failures are thrown, with a `Try…` method beside the ones that fail often. `Result` is a choice for the inside of your own application." ] },
      page("Choosing"),
      { table: { head: ["Situation", "Use"], rows: [
        ["an argument no caller should ever send", "throw: `ThrowIfNull`, `ThrowIfNegative` (6.5)"],
        ["*there is none*, and nothing more to say", "`T?`, or a `TryGet…` method"],
        ["a rule of the domain says no", "a result with a reason"],
        ["the caller must act differently for each reason", "a type for each reason"],
        ["a form", "a list of every fault"],
        ["the disk, the network, a database", "let it throw; translate what you can answer at the border"],
        ["a small script", "let it throw, and read the message"]
      ] } },
      { ul: [ ".NET offers both where only the caller can know: `int.Parse` and `int.TryParse`, `dict[key]` and `TryGetValue`. *I know it is there* throws; *is it there?* returns." ] },
      page("Connections"),
      { ul: [
        "**Back:** 6.4 catch what you can answer; 6.5 which exception; D1.4 the patterns that take a result apart; D4.7 a type for each state.",
        "**Next:** D4.10 puts the translation in the outer layer; D4.12 logs what reached the top.",
        "**Elsewhere:** in a web API the outer edge turns *no such sailing* into 404, *full* into 409 and a bug into 500 (T1.21). Haskell's `Maybe` and `Either` are close relatives of `T?` and `Result`."
      ] },
      page("Good practice"),
      { ul: [
        "Settle it for the whole program, and write it down: *bugs throw, domain refusals return, the edge translates.*",
        "Name the reason after the rule (`Full`, `AlreadyPaid`), not after the screen.",
        "Never put a stack trace or a file path in a message a customer sees.",
        "Packages with a ready-made result type exist. Write the three lines first. You will know what you want from a package later."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *The desk says why*, *A fare in four steps* and *A shaky harbour office*." ] },
      page("Quick reference"),
      run("qr", "return the no, take it apart, throw for the bug", C`Console.WriteLine(Half(10) is Ok<int>(var h) ? h : -1);
Console.WriteLine(Half(7) is No<int>(var why) ? why : "fine");
try { Half(-2); } catch (ArgumentOutOfRangeException e) { Console.WriteLine(e.GetType().Name); }

static Result<int> Half(int n)
{
    ArgumentOutOfRangeException.ThrowIfNegative(n);
    return n % 2 == 0 ? new Ok<int>(n / 2) : new No<int>("odd");
}

${RESULT}`),
      { ul: [
        "Bug: throw. Ordinary no: return it. Broken world: catch it at the border.",
        "`Ok(value)` or `No(why)`; ask with `is` or `switch`.",
        "`Then`: the next step may refuse. `Map`: it cannot.",
        "One `catch (Exception)`, at the top, with a log."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0029", "a bare value returned where a Result is promised", "Pitfalls"],
        ["InvalidCastException", "a No treated as an Ok", "Pitfalls"],
        ["ArgumentOutOfRangeException", "a bug in the caller. Do not catch it to answer", "Rules"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`foreach (int n in new[] { 8, 3, 12 })
    Console.Write(Step(n) switch { Ok<int>(var v) => $"{v} ", No<int>(var why) => $"({why}) ", _ => "?" });
Console.WriteLine();

static Result<int> Step(int n) =>
    n % 2 == 0 ? new Ok<int>(n / 2) : new No<int>($"{n} is odd");

abstract record Result<T>;
sealed record Ok<T>(T Value) : Result<T>;
sealed record No<T>(string Why) : Result<T>;`, why: "8 and 12 are even and come back halved in an Ok. 3 comes back as a No with its reason, and the loop goes on.", concepts: ["result-type"] },
        { id: "p2", src: C`Console.WriteLine(First(6).Then(Second).Then(First));

static Result<int> First(int n) { Console.Write("F"); return n > 5 ? new Ok<int>(n - 5) : new No<int>("small"); }
static Result<int> Second(int n) { Console.Write("S"); return n > 5 ? new Ok<int>(n) : new No<int>("still small"); }

static class Results
{
    public static Result<R> Then<T, R>(this Result<T> r, Func<T, Result<R>> next) =>
        r is Ok<T>(var v) ? next(v) : new No<R>(((No<T>)r).Why);
}
abstract record Result<T>;
sealed record Ok<T>(T Value) : Result<T>;
sealed record No<T>(string Why) : Result<T>;`, why: "First gives 1, Second refuses it, and the last First is never called: only F and S are written before the No.", concepts: ["result-chains"] },
        { id: "p3", src: C`foreach (string s in new[] { "4", "x", "0" })
{
    try { Console.Write(Share(s) + " "); }
    catch (DivideByZeroException) { Console.Write("top "); }
}
Console.WriteLine();

static string Share(string s)
{
    try { return (12 / int.Parse(s)).ToString(); }
    catch (FormatException) { return "border"; }
}`, why: "The FormatException is caught inside and becomes an answer. The DivideByZeroException is not one that Share knows, so it goes on to the caller.", concepts: ["error-borders"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that the caller gets the reason.", src: C`Console.WriteLine(Pay(purse: 5, price: 8) is No<int>(var why) ? why : "paid");

static Result<int> Pay(int purse, int price) =>
    price <= purse ? new Ok<int>(purse - price) : @@;

abstract record Result<T>;
sealed record Ok<T>(T Value) : Result<T>;
sealed record No<T>(string Why) : Result<T>;`, out: "3 short", answer: "new No<int>($\"{price - purse} short\")", concepts: ["result-type"] },
        { id: "f2", q: "A missing file has an ordinary answer here; no other failure does. Fill the gap.", src: C`Console.WriteLine(Read("notes.txt"));
try { Console.WriteLine(Read("nowhere/notes.txt")); }
catch (DirectoryNotFoundException) { Console.WriteLine("no such folder: passed on"); }

static string Read(string path)
{
    try { return File.ReadAllText(path); }
    catch (@@) { return "no notes yet"; }
}`, out: "no notes yet\nno such folder: passed on", answer: "FileNotFoundException", concepts: ["error-borders", "failure-kinds"] }
      ],
      bug: [
        { id: "b1", q: "No purse at all (null) is a bug in the caller, and must not be reported as a price that is too high. It should print: bug.", src: C`try { Console.WriteLine(Pay(null, 5)); }
catch (ArgumentNullException) { Console.WriteLine("bug"); }

static string Pay(List<int>? coins, int price)
{
    try { return coins.Sum() >= price ? "paid" : "too dear"; }
    catch (Exception) { return "too dear"; }
}`, out: "bug", fixedText: "prints bug", why: "The wide catch answers for a bug. Take the try away: Sum throws ArgumentNullException for a null list, and the caller sees it.", concepts: ["failure-kinds", "error-borders"] },
        { id: "b2", q: "Two faults should both be reported: it should print name, places.", src: C`Console.WriteLine(string.Join(", ", Check("", 0)));

static List<string> Check(string name, int places)
{
    var faults = new List<string>();
    if (name == "") { faults.Add("name"); return faults; }
    if (places < 1) { faults.Add("places"); return faults; }
    return faults;
}`, out: "name, places", fixedText: "prints name, places", why: "The early returns stop at the first fault. For a form, add to the list and go on, and return once at the end.", concepts: ["failure-kinds"] }
      ]
    },
    flashcards: [
      ["What are the three kinds of failure?", "A bug (throw), an ordinary no (return it), and a broken world such as a full disk (catch at the border)."],
      ["What question separates a bug from an ordinary no?", "Can a caller who did everything right still hear it? If so it is an ordinary no: return it."],
      ["What does a Result type hold?", "Either a success with its value or a refusal with its reason, never both."],
      ["What does a Result put into a method's signature?", "That it may refuse. An exception is not visible there in C#."],
      ["What is the main danger of returning results?", "The caller can ignore one, and nothing stops the program. An exception cannot be ignored by accident."],
      ["How do Then and Map differ?", "Then takes a next step that may refuse and returns a Result. Map takes a plain function of the value."],
      ["When should you collect faults instead of stopping?", "When a person will mend them all together, as on a form."],
      ["Where is catch (Exception) the right thing?", "At the top, round one request or command, with a log. Hardly anywhere else."],
      ["When is T? a good enough result?", "When there is only one possible no, such as not found, so no reason is needed."],
      ["Why must you not turn a bug into a No?", "It would be shown as an ordinary refusal, the program would go on with bad data, and nobody would mend it."]
    ],
    quiz: [
      { q: "A customer asks for a sailing that is full. What should `Hold` do?", opts: ["return -1", "throw an Exception", "return a refusal that says so", "write to the log and return"], ans: 2, why: "It is ordinary, and the caller can act on it now. The signature should show that a no is possible." },
      { q: "`Places.Of(0)` is called with a number the program worked out itself. Why should it throw?", opts: ["The program is wrong, and a programmer should hear of it", "Exceptions are quicker than returning a value", "A record cannot return null from a method", "The customer needs to see the stack trace"], ans: 0, why: "No user typed the 0. Going on would hide the mistake that made it." },
      { q: "`Read(x).Then(Find).Then(Hold)`: Find gives a No. What happens to Hold?", opts: ["it is called with null", "it is called and its answer dropped", "it throws an exception", "it is never called"], ans: 3, why: "Then calls the next step only for an Ok. A No is passed on, with its reason." },
      { q: "Which `catch` is sensible inside a method that reads today's fares from a file?", opts: ["catch (Exception) { return 0; }", "catch (FileNotFoundException) { return new No<int>(\"no fares yet\"); }", "catch { }", "catch (NullReferenceException) { return new No<int>(\"no fares yet\"); }"], ans: 1, why: "It names one failure with an ordinary meaning. The others hide bugs or damage, or answer with a false fare." },
      { q: "Which is a real advantage of an exception over a result?", opts: ["it shows in the method's signature", "it costs less when it happens", "nobody between can forget to pass it on", "the caller is made to handle it at once"], ans: 2, why: "It travels by itself, through code that says nothing about it. A result has to be read at every step." }
    ]
  });
  K.add({ tasks: {
    "D4.9-why": { lesson: "D4.9", title: "The desk says why", tier: "core", minutes: 25, concepts: ["result-type", "failure-kinds"],
      statement: ["The starter's `Hold` answers with a bool, and the desk can only say `no`. Write a `Result<T>` with `Ok` and `No`, and let `Hold` return a `Result<int>`: the places left, or the reason.", "Lines are `CODE PLACES`. Print `held, F left`, or one of `no: no sailing CODE`, `no: 1 to 9 places` and `no: only F left`, checked in that order. The places are always a whole number. One more thing: a sailing whose capacity in the first line is negative is a **bug** in our own data. For it `Hold` throws `InvalidOperationException` with the message `CODE is broken`, before it looks at the places. Only the loop catches that, and it prints `bug: ` and the message."],
      starter: C`/* first line: CODE=CAPACITY, separated by spaces */
var free = (Console.ReadLine() ?? "").Split(' ').Select(s => s.Split('=')).ToDictionary(p => p[0], p => int.Parse(p[1]));
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    Console.WriteLine(Hold(p[0], int.Parse(p[1])) ? $"held, {free[p[0]]} left" : "no");
}

bool Hold(string code, int places)
{
    if (!free.ContainsKey(code) || places is < 1 or > 9 || places > free[code]) return false;
    free[code] -= places;
    return true;
}
`,
      examples: [{ stdin: "N0915=10 S1830=-1\nN0915 6\nN0915 6\nN0915 0\nN0800 0\nS1830 0\nN0915 4", out: "held, 4 left\nno: only 4 left\nno: 1 to 9 places\nno: no sailing N0800\nbug: S1830 is broken\nheld, 0 left" }],
      hidden: [{ stdin: "A=0\nA 1\nA 10", out: "no: only 0 left\nno: 1 to 9 places" }, { stdin: "A=-5 B=9\nA 2\nB 9\nB 1\nC 3", out: "bug: A is broken\nheld, 0 left\nno: only 0 left\nno: no sailing C" }],
      rules: [uses(/Result<\s*int\s*>\s+Hold\s*\(/, "Hold returns a Result<int>."), uses(/InvalidOperationException\s*\(/, "Throw for the broken sailing.", "throw"), noUse(/catch\s*(\(\s*Exception\b|\{)/, "Catch only InvalidOperationException, in the loop.", "narrow")],
      hints: ["abstract record Result<T>; sealed record Ok<T>(T Value) : Result<T>; sealed record No<T>(string Why) : Result<T>;", "In Hold: if (!free.TryGetValue(code, out int left)) return new No<int>($\"no sailing {code}\"); if (left < 0) throw …; then the two other refusals.", "In the loop: try { Console.WriteLine(Hold(…) switch { Ok<int>(var left) => …, No<int>(var why) => \"no: \" + why, _ => \"?\" }); } catch (InvalidOperationException e) { … }"],
      answer: C`/* first line: CODE=CAPACITY, separated by spaces */
var free = (Console.ReadLine() ?? "").Split(' ').Select(s => s.Split('=')).ToDictionary(p => p[0], p => int.Parse(p[1]));
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    try
    {
        Console.WriteLine(Hold(p[0], int.Parse(p[1])) switch
        {
            Ok<int>(var left) => $"held, {left} left",
            No<int>(var why) => $"no: {why}",
            var other => throw new ArgumentException($"no words for {other}")
        });
    }
    catch (InvalidOperationException e) { Console.WriteLine($"bug: {e.Message}"); }
}

Result<int> Hold(string code, int places)
{
    if (!free.TryGetValue(code, out int left)) return new No<int>($"no sailing {code}");
    if (left < 0) throw new InvalidOperationException($"{code} is broken");
    if (places is < 1 or > 9) return new No<int>("1 to 9 places");
    if (places > left) return new No<int>($"only {left} left");
    return new Ok<int>(free[code] = left - places);
}

abstract record Result<T>;
sealed record Ok<T>(T Value) : Result<T>;
sealed record No<T>(string Why) : Result<T>;` },
    "D4.9-chain": { lesson: "D4.9", title: "A fare in four steps", tier: "stretch", minutes: 35, concepts: ["result-chains"],
      statement: ["Each line asks for a fare: `ADULTS CHILDREN CODE`, such as `2 1 SUMMER`. The code may be missing. Work it out in steps, most of which may refuse, and join them with your own `Then` and `Map`:", "**read**: two whole numbers, not negative, with or without one word after them, else `write ADULTS CHILDREN [CODE]`. **party**: 1 to 9 people, else `1 to 9 people, not N`; a party with no adult is refused with `an adult must come too`, after the first check. **price**: 850 pence for an adult, 400 for a child. **discount**: no code leaves the price; `SUMMER` takes 10% off; `CREW` makes it 0; any other word gives `no offer called WORD`.", "Print `£F.FF` or `no: ` and the first reason. Every no here is ordinary, so nothing is thrown and there is no `catch`. After the last line print how often each step ran: `read R, party P, price Q, discount D`."],
      starter: C`int read = 0, party = 0, price = 0, discount = 0;
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
}
Console.WriteLine($"read {read}, party {party}, price {price}, discount {discount}");

abstract record Result<T>;
sealed record Ok<T>(T Value) : Result<T>;
sealed record No<T>(string Why) : Result<T>;
`,
      examples: [{ stdin: "2 1 SUMMER\n2\n0 3\n5 5\n1 0 WINTER", out: "£18.90\nno: write ADULTS CHILDREN [CODE]\nno: an adult must come too\nno: 1 to 9 people, not 10\nno: no offer called WINTER\nread 5, party 4, price 2, discount 2" }],
      hidden: [{ stdin: "0 0\n4 5 CREW\n1 1", out: "no: 1 to 9 people, not 0\n£0.00\n£12.50\nread 3, party 3, price 2, discount 2" }, { stdin: "-1 4\n1 x\n1 1 A B", out: "no: write ADULTS CHILDREN [CODE]\nno: write ADULTS CHILDREN [CODE]\nno: write ADULTS CHILDREN [CODE]\nread 3, party 0, price 0, discount 0" }],
      rules: [uses(/\bThen\s*<\s*\w+\s*(,\s*\w+\s*)?>\s*\(/, "Write your own generic Then."), uses(/\bMap\s*<\s*\w+\s*(,\s*\w+\s*)?>\s*\(/, "Write your own generic Map.", "map"), uses(/\.Then\s*\([\s\S]*?\.Then\s*\(|\.Then\s*\([\s\S]*?\.Map\s*\(/, "Join the steps in a chain.", "chain"), noUse(/\bcatch\b/, "No exceptions here: every no is ordinary.")],
      hints: ["A record carries what the later steps need: record Ask(int Adults, int Children, string? Offer). Read gives a Result<Ask>.", "Read with patterns: line.Split(' ') is [var a, var c, ..] and { Length: <= 3 } parts && int.TryParse(a, out int adults) && adults >= 0 && …; the offer is parts.ElementAtOrDefault(2).", "The chain: Read(line).Then(Party).Then(ask => Price(ask).Then(pence => Discount(pence, ask.Offer))).Map(pence => $\"£{pence / 100m:F2}\"). Price cannot refuse, but it is a counted step, so it may return an Ok."],
      answer: C`int read = 0, party = 0, price = 0, discount = 0;
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    var answer = Read(line)
        .Then(Party)
        .Then(ask => Discount(Price(ask), ask.Offer))
        .Map(pence => $"£{pence / 100m:F2}");
    Console.WriteLine(answer is No<string>(var why) ? $"no: {why}" : ((Ok<string>)answer).Value);
}
Console.WriteLine($"read {read}, party {party}, price {price}, discount {discount}");

Result<Ask> Read(string text)
{
    read++;
    string[] parts = text.Split(' ');
    return parts.Length is 2 or 3 && int.TryParse(parts[0], out int a) && a >= 0 && int.TryParse(parts[1], out int c) && c >= 0
        ? new Ok<Ask>(new Ask(a, c, parts.ElementAtOrDefault(2)))
        : new No<Ask>("write ADULTS CHILDREN [CODE]");
}

Result<Ask> Party(Ask ask)
{
    party++;
    int people = ask.Adults + ask.Children;
    if (people is < 1 or > 9) return new No<Ask>($"1 to 9 people, not {people}");
    return ask.Adults == 0 ? new No<Ask>("an adult must come too") : new Ok<Ask>(ask);
}

int Price(Ask ask)
{
    price++;
    return ask.Adults * 850 + ask.Children * 400;
}

Result<int> Discount(int pence, string? offer)
{
    discount++;
    return offer switch
    {
        null => new Ok<int>(pence),
        "SUMMER" => new Ok<int>(pence * 90 / 100),
        "CREW" => new Ok<int>(0),
        _ => new No<int>($"no offer called {offer}")
    };
}

record Ask(int Adults, int Children, string? Offer);

static class Results
{
    public static Result<R> Then<T, R>(this Result<T> r, Func<T, Result<R>> next) => r switch
    {
        Ok<T>(var value) => next(value),
        No<T>(var why) => new No<R>(why),
        _ => throw new ArgumentException("not a result")
    };

    public static Result<R> Map<T, R>(this Result<T> r, Func<T, R> change) =>
        r.Then<T, R>(value => new Ok<R>(change(value)));
}

abstract record Result<T>;
sealed record Ok<T>(T Value) : Result<T>;
sealed record No<T>(string Why) : Result<T>;` },
    "D4.9-office": { lesson: "D4.9", title: "A shaky harbour office", tier: "core", minutes: 25, concepts: ["error-borders", "failure-kinds"],
      statement: ["`Office` in the starter stands for a far-away service that you cannot change. `Tide(code)` gives a height in centimetres, and throws in three ways: `TimeoutException` when the line is slow, `KeyNotFoundException` for a harbour it does not know, and `InvalidDataException` when its answer is damaged.", "Write `Tides(Office office)` with `Result<int> Height(string code)`, the border. A timeout is tried **once** more; a second one gives `the office does not answer`. An unknown harbour gives `no harbour CODE`. A damaged answer is not ours to explain, so it passes through.", "For each line print `CODE N cm`, `CODE: ` and the reason, or, from one catch in the loop, `CODE: something went wrong` followed by a line `[log] ` and the exception's type name. End with how many calls the office received."],
      starter: C`var office = new Office();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    try { Console.WriteLine($"{line} {office.Tide(line)} cm"); }
    catch (Exception) { Console.WriteLine($"{line}: the office does not answer"); }
}
Console.WriteLine($"{office.Calls} calls");

abstract record Result<T>;
sealed record Ok<T>(T Value) : Result<T>;
sealed record No<T>(string Why) : Result<T>;

/* do not change the office */
class Office
{
    private readonly Dictionary<string, int> asked = new();
    public int Calls { get; private set; }

    public int Tide(string code)
    {
        Calls++;
        int before = asked.GetValueOrDefault(code);
        asked[code] = before + 1;
        return code switch
        {
            "Slow" when before == 0 => throw new TimeoutException(),
            "Dead" => throw new TimeoutException(),
            "Torn" => throw new InvalidDataException("half an answer"),
            "Oban" => 385,
            "Slow" => 240,
            "Mull" => 410,
            _ => throw new KeyNotFoundException()
        };
    }
}
`,
      examples: [{ stdin: "Oban\nSlow\nDead\nAtlantis\nTorn\nMull", out: "Oban 385 cm\nSlow 240 cm\nDead: the office does not answer\nAtlantis: no harbour Atlantis\nTorn: something went wrong\n[log] InvalidDataException\nMull 410 cm\n8 calls" }],
      hidden: [{ stdin: "Slow\nSlow", out: "Slow 240 cm\nSlow 240 cm\n3 calls" }, { stdin: "Torn\nDead\nX", out: "Torn: something went wrong\n[log] InvalidDataException\nDead: the office does not answer\nX: no harbour X\n4 calls" }],
      rules: [uses(/\bTides\s*\(\s*Office\b/, "Write class Tides(Office office)."), uses(/catch\s*\(\s*TimeoutException/, "Catch TimeoutException at the border.", "timeout"), uses(/catch\s*\(\s*KeyNotFoundException/, "Catch KeyNotFoundException at the border.", "unknown"), { id: "one", test: function (s) { return (s.match(/catch\s*\(\s*Exception\b/g) || []).length === 1 && !/catch\s*\(\s*InvalidDataException/.test(s); }, msg: "One catch (Exception), in the loop; InvalidDataException is not named anywhere." }],
      hints: ["Height is a loop of two tries: for (int go = 1; ; go++) { try { return new Ok<int>(office.Tide(code)); } catch … }", "catch (TimeoutException) when (go < 2) { } lets the loop go round again; a second catch (TimeoutException) returns the No.", "In the loop: try { … tides.Height(line) switch … } catch (Exception e) { two lines }. The damaged answer needs no line in Tides at all."],
      answer: C`var office = new Office();
var tides = new Tides(office);
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    try
    {
        Console.WriteLine(tides.Height(line) switch
        {
            Ok<int>(var cm) => $"{line} {cm} cm",
            No<int>(var why) => $"{line}: {why}",
            _ => throw new InvalidOperationException()
        });
    }
    catch (Exception e)
    {
        Console.WriteLine($"{line}: something went wrong");
        Console.WriteLine($"[log] {e.GetType().Name}");
    }
}
Console.WriteLine($"{office.Calls} calls");

class Tides(Office office)
{
    public Result<int> Height(string code)
    {
        for (int go = 1; ; go++)
        {
            try { return new Ok<int>(office.Tide(code)); }
            catch (TimeoutException) when (go < 2) { }
            catch (TimeoutException) { return new No<int>("the office does not answer"); }
            catch (KeyNotFoundException) { return new No<int>($"no harbour {code}"); }
        }
    }
}

abstract record Result<T>;
sealed record Ok<T>(T Value) : Result<T>;
sealed record No<T>(string Why) : Result<T>;

/* do not change the office */
class Office
{
    private readonly Dictionary<string, int> asked = new();
    public int Calls { get; private set; }

    public int Tide(string code)
    {
        Calls++;
        int before = asked.GetValueOrDefault(code);
        asked[code] = before + 1;
        return code switch
        {
            "Slow" when before == 0 => throw new TimeoutException(),
            "Dead" => throw new TimeoutException(),
            "Torn" => throw new InvalidDataException("half an answer"),
            "Oban" => 385,
            "Slow" => 240,
            "Mull" => 410,
            _ => throw new KeyNotFoundException()
        };
    }
}` }
  }, cards: {
    "uD49-kinds": { title: "Thrown or returned?", lesson: "D4.9", concepts: ["failure-kinds"], kind: "predict",
      vary: function (r, n) {
        var free = 2 + r(6), asks = [1 + r(3), free + 1 + r(3), -(1 + r(3))], o = n % 3;
        asks = [asks[o], asks[(o + 1) % 3], asks[(o + 2) % 3]];
        return { prompt: "What does this print?", label: asks.join(", ") + " of " + free, params: [],
          src: "foreach (int n in new[] { " + asks.join(", ") + " })\n{\n    try { Console.Write((Hold(" + free + ", n) ?? \"held\") + \"; \"); }\n    catch (ArgumentOutOfRangeException) { Console.Write(\"bug; \"); }\n}\nConsole.WriteLine(\"done\");\n\nstatic string? Hold(int free, int places)\n{\n    ArgumentOutOfRangeException.ThrowIfNegative(places);\n    return places <= free ? null : $\"only {free} left\";\n}",
          hint: "A negative number is a bug and is thrown. Too many places is an ordinary no and is returned. Either way the loop goes on." };
      } },
    "uD49-result": { title: "Yes, or no and why", lesson: "D4.9", concepts: ["result-type"], kind: "write",
      vary: function (r, n) {
        var v = [["Spend", "purse", "price", "short by"], ["Pour", "jug", "cup", "missing"], ["Lend", "shelf", "copies", "lacking"]][n % 3], least = r(4);
        var starter = "string[] p = (Console.ReadLine() ?? \"\").Split(' ');\nConsole.WriteLine(" + v[0] + "(int.Parse(p[0]), int.Parse(p[1])) switch\n{\n    Ok<int>(var left) => $\"ok {left}\",\n    No<int>(var why) => $\"no: {why}\",\n    _ => \"?\"\n});\n\nabstract record Result<T>;\nsealed record Ok<T>(T Value) : Result<T>;\nsealed record No<T>(string Why) : Result<T>;\n";
        var body = "static Result<int> " + v[0] + "(int " + v[1] + ", int " + v[2] + ") =>\n    " + v[1] + " - " + v[2] + " >= " + least + " ? new Ok<int>(" + v[1] + " - " + v[2] + ") : new No<int>($\"" + v[3] + " {" + v[2] + " + " + least + " - " + v[1] + "}\");\n";
        var out = function (a, b) { return a - b >= least ? "ok " + (a - b) : "no: " + v[3] + " " + (b + least - a); };
        return { prompt: "Write `static Result<int> " + v[0] + "(int " + v[1] + ", int " + v[2] + ")`. It takes " + v[2] + " from " + v[1] + " and gives what is left, which must be at least " + least + ". Otherwise the reason is `" + v[3] + " K`, where K is how many more " + v[1] + " would need.", label: v[0] + ", at least " + least + " left", params: [v[0], String(least)], starter: starter,
          cases: [[10, 3], [4, 9], [5, 5]].map(function (c) { return { stdin: c.join(" "), out: out(c[0], c[1]) }; }),
          rules: [{ id: "sig", test: function (s) { return new RegExp("Result<\\s*int\\s*>\\s+" + v[0] + "\\s*\\(").test(s); }, msg: "Return a Result<int>." }],
          hint: "… ? new Ok<int>(…) : new No<int>($\"" + v[3] + " {…}\")",
          answer: starter.replace("\nabstract record", "\n" + body + "\nabstract record") };
      } },
    "uD49-chain": { title: "Which steps ran?", lesson: "D4.9", concepts: ["result-chains"], kind: "predict",
      vary: function (r, n) {
        var start = 4 + r(20), names = ["A", "B", "C"], ops = [0, 1, 2].map(function () { return pick(r, [["n % 2 == 0", "n / 2"], ["n > 6", "n - 3"], ["n < 12", "n + 5"]]); });
        return { prompt: "What does this print?", label: "starting at " + start, params: [],
          src: "var r = A(" + start + ").Then(B).Then(C);\nConsole.WriteLine(r is Ok<int>(var v) ? $\" {v}\" : $\" no from {((No<int>)r).Why}\");\n\n" +
            names.map(function (m, i) { return "static Result<int> " + m + "(int n) { Console.Write(\"" + m + "\"); return " + ops[i][0] + " ? new Ok<int>(" + ops[i][1] + ") : new No<int>(\"" + m + "\"); }"; }).join("\n") +
            "\n\nstatic class Results\n{\n    public static Result<R> Then<T, R>(this Result<T> r, Func<T, Result<R>> next) =>\n        r is Ok<T>(var v) ? next(v) : new No<R>(((No<T>)r).Why);\n}\nabstract record Result<T>;\nsealed record Ok<T>(T Value) : Result<T>;\nsealed record No<T>(string Why) : Result<T>;",
          hint: "Each step writes its letter as it starts. After a No, no further step is called." };
      } },
    "uD49-borders": { title: "Who caught it?", lesson: "D4.9", concepts: ["error-borders"], kind: "predict",
      vary: function (r, n) {
        var kinds = ["FileNotFoundException", "FormatException", "TimeoutException"], a = kinds[n % 3], b = kinds[(n + 1 + r(2)) % 3], ok = 1 + r(9);
        return { prompt: "What does this print?", label: "the border knows " + a.replace("Exception", ""), params: [],
          src: "foreach (Exception? trouble in new Exception?[] { null, new " + a + "(), new " + b + "() })\n{\n    try { Console.Write(Border(trouble) + \" \"); }\n    catch (Exception e) { Console.Write($\"[{e.GetType().Name}] \"); }\n}\nConsole.WriteLine();\n\nstatic string Border(Exception? trouble)\n{\n    try { return Office(trouble); }\n    catch (" + a + ") { return \"no answer today\"; }\n}\n\nstatic string Office(Exception? trouble) => trouble is null ? \"" + ok + "\" : throw trouble;",
          hint: "The border answers for one type of exception. Any other type passes it and is caught at the top." };
      } }
  } });

  /* ================================================================
     D4.10 Layers and clean architecture
     ================================================================ */
  /* the two inner layers, the same in every listing of D4.10 */
  var DOMAIN = C`namespace Domain
{
    class Sailing(string code, int capacity, int taken = 0)
    {
        public string Code { get; } = code;
        public int Capacity { get; } = capacity;
        public int Taken { get; private set; } = taken;
        public int Free => Capacity - Taken;

        public bool Hold(int places)
        {
            ArgumentOutOfRangeException.ThrowIfNegativeOrZero(places);      // a bug outside (D4.9)
            if (places > Free) return false;
            Taken += places;
            return true;
        }
    }
}`;
  var APP = C`namespace Application
{
    using Domain;

    interface ISailings { Sailing? Find(string code); void Save(Sailing sailing); }

    class HoldPlaces(ISailings sailings)
    {
        public Refusal? Run(string code, int places)
        {
            if (sailings.Find(code) is not { } sailing) return new NoSuchSailing(code);
            if (!sailing.Hold(places)) return new Full(sailing.Free);
            sailings.Save(sailing);
            return null;
        }
    }

    abstract record Refusal;
    record NoSuchSailing(string Code) : Refusal;
    record Full(int Left) : Refusal;
}`;
  var MEMORY = C`namespace Memory
{
    using Application;
    using Domain;

    class SailingsInMemory : ISailings
    {
        private readonly Dictionary<string, Sailing> all = new();
        public Sailing? Find(string code) =>
            all.TryGetValue(code, out var s) ? new Sailing(s.Code, s.Capacity, s.Taken) : null;
        public void Save(Sailing s) => all[s.Code] = new Sailing(s.Code, s.Capacity, s.Taken);
    }
}`;
  /* the text of one block-scoped namespace, or null (for a task's rules) */
  function block(s, name) {
    var i = s.search(new RegExp("namespace\\s+" + name + "\\b"));
    if (i < 0) return null;
    var j = s.indexOf("{", i), d = 0;
    if (j < 0 || s.slice(i, j).indexOf(";") >= 0) return null;
    for (var k = j; k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}" && --d === 0) return s.slice(j, k + 1); }
    return null;
  }
  function clean(name, never, msg) { return { id: "clean-" + name.toLowerCase(), test: function (s) { var b = block(s, name); return b !== null && !never.test(b); }, msg: msg }; }

  K.add({ concepts: {
    "inward-arrows": { name: "Dependencies point inwards", lesson: "D4.10", about: "the rules know nothing of files, screens or the web" },
    "use-cases": { name: "A use case", lesson: "D4.10", about: "one thing a user can do: find, ask, save, answer" },
    "ports-adapters": { name: "Ports and adapters", lesson: "D4.10", about: "the inside owns the interface; the outside fits itself to it" },
    "wiring-by-hand": { name: "Wiring by hand", lesson: "D4.10", about: "one place makes the real objects and passes them in" }
  } });
  lesson("D4.10", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "You now have types that hold the rules (D4.7), a store behind an interface (D4.8) and refusals with reasons (D4.9). One question is left: **which part may know which?**",
        "Without an answer, everything ends up knowing everything. Here is the ferry's desk in one method."
      ] },
      run("tangle", "screen, file and rule, all in one place", C`File.WriteAllText("sailings.txt", "N0915 10 6");
Hold(3);
Hold(3);

static void Hold(int places)
{
    string[] p = File.ReadAllText("sailings.txt").Split(' ');
    int free = int.Parse(p[1]) - int.Parse(p[2]);
    if (places > free)
    {
        Console.WriteLine($"*** FULL! {free} left ***");
        return;
    }
    File.WriteAllText("sailings.txt", $"{p[0]} {p[1]} {int.Parse(p[2]) + places}");
    Console.WriteLine($"ok, {free - places} left");
}`),
      { ul: [
        "A web page needs the same rule, and cannot call this: the answer is not returned, it is written on a console.",
        "A test needs a file. A database means rewriting the rule. Each change touches a method that is really about something else."
      ] },
      page("Core idea"),
      { callout: { t: "def", h: "The dependency rule", body: ["Put the rules in the middle, and what they are used **with** (files, screens, the web) outside. Code may know what is **further in**. It never knows what is further out."] } },
      boxes({ Console: [70, 36], Files: [70, 100], Application: [235, 68], Domain: [395, 68] }, ["Console>Application", "Files>Application", "Application>Domain"], "An arrow means \"knows about\". Every arrow points to the right, towards the rules. Nothing leaves Domain.", { height: 136, w: 100 }),
      { table: { head: ["Layer", "Holds", "Here"], rows: [
        ["**Domain**", "the rules, and the types that keep them", "`Sailing`, `Places`"],
        ["**Application**", "what a user can do, and the interfaces that this needs", "`HoldPlaces`, `ISailings`"],
        ["**the outside**", "everything that touches a real thing: files, a database, the console, HTTP", "`SailingsInFile`, `Program`"]
      ] } },
      run("layers", "the same desk, in layers", C`using Application;
using Files;

File.WriteAllText("sailings.txt", "N0915 10 6");
var hold = new HoldPlaces(new SailingsInFile("sailings.txt"));      // the wiring

foreach (var (code, places) in new[] { ("N0915", 3), ("N0915", 3), ("N0800", 1) })
    Console.WriteLine(hold.Run(code, places) switch
    {
        null => "held",
        Full f => $"only {f.Left} left",
        NoSuchSailing n => $"no sailing {n.Code}",
        var other => throw new InvalidOperationException($"{other}")
    });

${DOMAIN}

${APP}

namespace Files
{
    using Application;
    using Domain;

    class SailingsInFile(string path) : ISailings
    {
        public Sailing? Find(string code) =>
            File.ReadAllText(path).Split(' ') is [var c, var cap, var taken] && c == code
                ? new Sailing(c, int.Parse(cap), int.Parse(taken))
                : null;
        public void Save(Sailing s) => File.WriteAllText(path, $"{s.Code} {s.Capacity} {s.Taken}");
    }
}`),
      { ul: [
        "Read the `using` lines. `Domain` has none. `Application` has `Domain`. `Files` has both. That is the whole architecture.",
        "`HoldPlaces` is a **use case**: one thing a user can do. It finds, asks, saves and answers. It holds no rule of its own.",
        "This idea goes by several names: **clean**, **onion** or **hexagonal** architecture, and **ports and adapters**. They draw it differently. The rule about the arrows is the same."
      ] },
      page("Rules"),
      { ul: [
        "**The inside owns the interface.** `ISailings` stands in `Application`, because `HoldPlaces` is the one that needs it. This is 10.9's dependency inversion, applied to a whole program. (Many programs keep a store's interface in `Domain`. That works too: the arrows still point inwards.)",
        "An interface owned by the inside is called a **port**. The class outside that fits a real thing to it is an **adapter** (D4.3).",
        "**Plain data crosses the border.** In come a code and a number, out goes an answer. No `HttpRequest`, no console colour, no database row.",
        "**The outside decides how things look.** A refusal is a type inside. Words, colours and status codes are chosen at the edge.",
        "**One place knows everybody**: the start of the program, where the objects are made. It is called the **composition root**."
      ] },
      { h: "The call goes out, the reference points in" },
      run("directions", "at run time the use case talks to the store in memory; in the code it has never heard of it", C`using Application;
using Memory;

ISailings store = new SailingsInMemory();
var hold = new HoldPlaces(store);
Console.WriteLine(hold.Run("N0915", 1));

Type asked = typeof(HoldPlaces).GetConstructors()[0].GetParameters()[0].ParameterType;
Console.WriteLine($"the code asks for {asked.Namespace}.{asked.Name}");
Console.WriteLine($"the program gave it {store.GetType().FullName}");

${DOMAIN}

${APP}

${MEMORY}`),
      page("Variations"),
      { h: "Two front ends, one use case" },
      run("doors", "the desk speaks, the web page answers with a number", C`using Application;
using Domain;
using Memory;

var sailings = new SailingsInMemory();
sailings.Save(new Sailing("N0915", 10));
var hold = new HoldPlaces(sailings);

Console.WriteLine(Desk(hold.Run("N0915", 8)));
Console.WriteLine(Desk(hold.Run("N0915", 8)));
Console.WriteLine(Web(hold.Run("N0915", 8)));
Console.WriteLine(Web(hold.Run("X", 1)));
Console.WriteLine(Web(hold.Run("N0915", 2)));

static string Desk(Refusal? no) => no switch
{
    null => "All done!",
    Full f => $"Sorry, there is room for {f.Left}.",
    _ => "I can't find that one."
};

static string Web(Refusal? no) => no switch
{
    null => "200 OK",
    Full => "409 Conflict",
    NoSuchSailing => "404 Not Found",
    _ => "500 Internal Server Error"
};

${DOMAIN}

${APP}

${MEMORY}`),
      { ul: [ "Neither front end knows the rule, and the rule knows neither of them. A third one, such as a window (T2), costs one more small mapping." ] },
      { h: "Another port, for something that is not storage" },
      "The clock, the post and a printer are outside things too. Give the use case a port for each one it needs, and only those.",
      run("ports", "nothing can be held once the sailing has left", C`using Application;
using Outside;

var clock = new SetClock { Now = new TimeOnly(9, 0) };
var post = new Letters();
var hold = new HoldUntilDeparture(clock, post);
Console.WriteLine(hold.Run("ada", new TimeOnly(9, 15)));
clock.Now = new TimeOnly(9, 20);
Console.WriteLine(hold.Run("kai", new TimeOnly(9, 15)));
Console.WriteLine($"sent: {string.Join(", ", post.Sent)}");

namespace Application
{
    interface IClock { TimeOnly Now { get; } }
    interface IPost { void Send(string to, string text); }

    class HoldUntilDeparture(IClock clock, IPost post)
    {
        public bool Run(string who, TimeOnly leaves)
        {
            if (clock.Now >= leaves) return false;
            post.Send(who, $"see you at {leaves:HH:mm}");
            return true;
        }
    }
}

namespace Outside
{
    using Application;

    class SetClock : IClock { public TimeOnly Now { get; set; } }
    class Letters : IPost
    {
        public List<string> Sent { get; } = new();
        public void Send(string to, string text) => Sent.Add($"{to}: {text}");
    }
}`),
      { ul: [ "That program is also its own test: a clock you can set, and a post box you can read (10.5). .NET has a ready-made clock port, `TimeProvider` (D2.6)." ] },
      { h: "Projects, so that the compiler guards the arrows" },
      "In one project, nothing stops `Domain` from using `Files`. In a real solution each layer is a **project**. A project sees only the ones it refers to, and the ones those refer to: `Files` sees `Domain` through `Application`.",
      txt("who refers to whom", C`src/Ferry.Domain/           refers to nothing
src/Ferry.Application/      Ferry.Domain
src/Ferry.Files/            Ferry.Application
src/Ferry.Cli/              Ferry.Application, Ferry.Files     (the composition root)`),
      txt("a class in Ferry.Domain writes: using Ferry.Files;", C`Report.cs(1,13): error CS0234: The type or namespace name 'Files' does not exist in the namespace 'Ferry' (are you missing an assembly reference?)
Report.cs(6,22): error CS0246: The type or namespace name 'SailingsInFile' could not be found (are you missing a using directive or an assembly reference?)`),
      txt("so somebody adds the reference: dotnet add src/Ferry.Domain reference src/Ferry.Files", C`error MSB4006: There is a circular dependency in the target dependency graph involving target "_GenerateRestoreProjectPathWalk". [src/Ferry.Application/Ferry.Application.csproj]`),
      { ul: [ "Domain would need Files, which needs Application, which needs Domain. The build cannot even begin. A mistake that reviews miss has become an error." ] },
      { h: "The same guard as a test" },
      run("guard", "ask every type what it knows, and name the ones that look outwards", C`using System.Reflection;

string[] rings = ["Domain", "Application", "Files"];
var types = Assembly.GetExecutingAssembly().GetTypes()
    .Where(t => rings.Contains(t.Namespace)).OrderBy(t => t.FullName, StringComparer.Ordinal);

foreach (Type t in types)
{
    var outward = Knows(t).Where(n => Array.IndexOf(rings, n) > Array.IndexOf(rings, t.Namespace)).Distinct().ToList();
    Console.WriteLine($"{t.FullName}: {(outward.Count == 0 ? "ok" : "must not know " + string.Join(", ", outward))}");
}

static IEnumerable<string?> Knows(Type t)
{
    const BindingFlags all = BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Instance | BindingFlags.Static | BindingFlags.DeclaredOnly;
    return t.GetFields(all).Select(f => f.FieldType)
        .Concat(t.GetConstructors(all).SelectMany(c => c.GetParameters()).Select(p => p.ParameterType))
        .Concat(t.GetMethods(all).SelectMany(m => m.GetParameters().Select(p => p.ParameterType).Append(m.ReturnType)))
        .Concat(t.GetInterfaces())
        .Select(x => x.Namespace);
}

namespace Domain
{
    class Sailing { public void SaveTo(Files.TextStore store) { } }
    class Booking { public string Ref = ""; }
}
namespace Application { interface IStore { void Save(Domain.Sailing s); } }
namespace Files { class TextStore : Application.IStore { public void Save(Domain.Sailing s) { } } }`),
      { ul: [ "Useful when the layers are only folders in one project. It reads fields, parameters and answers (D1.11). It does **not** see a type used only inside a method body, or one inside a `List<…>`. With separate projects the compiler sees everything." ] },
      { h: "Another way to cut: by feature" },
      txt("each folder is one thing a user can do, from the door to the store", C`Bookings/Hold.cs        the request, the use case and its answer
Bookings/Cancel.cs
Sailings/Open.cs
Domain/Sailing.cs       the rules they share`),
      { ul: [ "These are **vertical slices**. A change to *cancel* touches one file. The arrow rule can hold inside a slice as well. Many programs use slices for the use cases and one shared domain." ] },
      { h: "What a change now touches" },
      { table: { head: ["The change", "Touches"], rows: [
        ["the biggest party becomes 12", "one line in the domain"],
        ["keep sailings in SQLite", "one new adapter, and one line of wiring"],
        ["a web page beside the desk", "a new front end"],
        ["no holding after departure", "one use case, a new port and its adapter"],
        ["a phone number on each booking, on every screen", "**all of them**. Layers do not help when the change itself runs through everything"]
      ] } },
      page("Under the hood"),
      { h: "The wiring is the only magic, and it is a few lines of new" },
      run("wiring", "from the inside out: the store, what wraps it, and who uses it", C`using Application;
using Domain;
using Memory;

ISailings store = new Counted(new SailingsInMemory());        // a decorator (D4.4) slips in here
var open = new OpenSailing(store);                             // both use cases get the same store
var hold = new HoldPlaces(store);

open.Run("N0915", 10);
Console.WriteLine(hold.Run("N0915", 4) is null ? "held" : "refused");
Console.WriteLine($"{((Counted)store).Saves} saves");

class OpenSailing(ISailings sailings)
{
    public void Run(string code, int capacity) => sailings.Save(new Sailing(code, capacity));
}

class Counted(ISailings inner) : ISailings
{
    public int Saves { get; private set; }
    public Sailing? Find(string code) => inner.Find(code);
    public void Save(Sailing sailing) { Saves++; inner.Save(sailing); }
}

${DOMAIN}

${APP}

${MEMORY}`),
      { ul: [
        "`new` for a class with **outside** things in it appears only here. Everywhere else, objects are handed what they need.",
        "By hand, a missing part is a compile error: the constructor asks for it. A **container** does the same work from a list of registrations, which pays off when there are dozens (D4.11).",
        "The methods here are not async, to keep them short. A real store or post would return a `Task`, and so would the use case (11.5)."
      ] },
      page("Pitfalls"),
      { h: "A name from a layer you did not open — CS0246" },
      run("pit-using", "the use case mentions Sailing with no using Domain", C`Console.WriteLine("ready");

namespace Domain { class Sailing { } }
namespace Application
{
    interface ISailings { Sailing? Find(string code); }
}`),
      "Add `using Domain;`. When the missing name lies further **out**, do not add the `using`: the design is telling you that a port is missing.",
      { h: "Two stores by accident" },
      run("pit-twice", "opened in one store, looked for in another", C`using Application;
using Domain;
using Memory;

new OpenSailing(new SailingsInMemory()).Run("N0915", 10);
Console.WriteLine(new HoldPlaces(new SailingsInMemory()).Run("N0915", 1));

class OpenSailing(ISailings sailings) { public void Run(string code, int n) => sailings.Save(new Sailing(code, n)); }

${DOMAIN}

${APP}

${MEMORY}`),
      "Make the shared thing once, name it, and pass that name to everyone. D4.11 calls this choice a **lifetime**.",
      { h: "Fetching parts from a bag — KeyNotFoundException" },
      run("pit-locator", "nothing in the signature says what it needs", C`Parts.Bag["store"] = new List<string>();
new HoldPlaces().Run("N0915");

static class Parts { public static readonly Dictionary<string, object> Bag = new(); }
class HoldPlaces
{
    public void Run(string code)
    {
        ((List<string>)Parts.Bag["store"]).Add(code);
        ((Action<string>)Parts.Bag["post"])($"held on {code}");
    }
}`),
      "This is a **service locator**. The missing part shows up when a customer presses the button, and after the booking was stored. A constructor parameter would have refused to compile.",
      { h: "A domain with no rules in it" },
      run("pit-anaemic", "every use case must remember the rule, and one forgot", C`var sailing = new Sailing { Capacity = 10 };
Hold(sailing, 8);
Swap(sailing, from: 2, to: 6);
Console.WriteLine($"{sailing.Taken} people, {sailing.Capacity} places");

static void Hold(Sailing s, int n) { if (s.Taken + n <= s.Capacity) s.Taken += n; }
static void Swap(Sailing s, int from, int to) => s.Taken += to - from;

class Sailing { public int Capacity { get; set; } public int Taken { get; set; } }`),
      "Folders called Domain and Application do not help if the domain is only data. Rules about a sailing belong **in** `Sailing`. A use case asks; it does not decide.",
      { h: "Layers that only pass things on" },
      "`Controller.Get` calls `Service.Get`, which calls `Repository.Get`, and each has one line. Such a layer costs a file and gives nothing. Let the outside call what it needs directly, as long as the arrow still points inwards.",
      { h: "When layers are too much" },
      { ul: [
        "Say it plainly: **most small programs should not have them.** The first program of this lesson does its job in fifteen lines. The layered one needs about four times as many, and does the same job.",
        "Layers are paid for in files, names and jumps between them. They pay back when **rules** are many, when the outside **changes**, or when the program must live for years.",
        "You can start flat and still keep the door open: write the rule as a method with no `Console` and no `File` in it (T2.3). That one habit gives you most of the benefit, and moving it into a layer later is cut and paste."
      ] },
      page("Choosing"),
      { table: { head: ["The program", "Its shape"], rows: [
        ["a script, a one-off report", "one file"],
        ["a small tool with one or two real rules", "one project; the rules in a class of their own, with tests"],
        ["mostly forms over tables, hardly any rules", "a web framework and EF Core, used directly"],
        ["real rules, more than one way in, or storage that may change", "domain, application, outside, as projects"],
        ["a large program with several teams", "slices or modules first, and layers inside each"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 10.8 one reason to change; 10.9 dependency inversion; D4.3 adapters; D4.7 to D4.9 the three parts of the inside.",
        "**Next:** D4.11 lets a container do the wiring; D4.12 logs, settings and a note on why you chose this; the project re-builds the Revision Planner this way.",
        "**Elsewhere:** T1.26 to T1.28, where a web API's endpoints are the front end; T2.9 MVVM, the same rule for a window: the model never knows the view."
      ] },
      page("Good practice"),
      { ul: [
        "Name a use case after the user's words: `HoldPlaces`, `CancelBooking`. A list of them is a list of what the program does.",
        "Test the domain and the use cases with no outside at all. Test each adapter against its real thing (D5.7).",
        "Make an interface when something **outside** stands behind it. An `ISailing` over your own `Sailing` gives nothing.",
        "Check the arrows by looking at the `using` lines in the inner folders. It takes a minute.",
        "Choose the lightest shape that fits today, and write down why (D4.12)."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Turn the arrow round*, *What does a change touch?* and *The booking desk, put together*." ] },
      page("Quick reference"),
      run("qr", "the three layers at their smallest", C`using Application;
Console.WriteLine(new Greet(new Outside.English()).Run("Ada"));

namespace Domain { record Name(string Text) { public string Short => Text[..1] + "."; } }
namespace Application
{
    using Domain;
    interface IWords { string Hello(string who); }                               // the port
    class Greet(IWords words) { public string Run(string who) => words.Hello(new Name(who).Short); }
}
namespace Outside
{
    class English : Application.IWords { public string Hello(string who) => $"Hello, {who}"; }   // the adapter
}`),
      { ul: [
        "Domain: the rules. Application: use cases and ports. Outside: adapters and front ends.",
        "Know what is further in, never what is further out.",
        "The inside owns the interface; plain data crosses the border.",
        "`new` for outside things in one place only.",
        "Small program: one file, with the rule in a method of its own."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0246", "a type from a layer with no `using` or reference", "Pitfalls"],
        ["CS0234", "a namespace the project does not refer to", "Variations"],
        ["MSB4006", "projects that refer to each other in a circle", "Variations"],
        ["KeyNotFoundException", "a part fetched from a bag that nobody filled", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var store = new Store();
Console.Write(new Open(store).Run("A") + " ");
Console.Write(new Open(store).Run("A") + " ");
Console.WriteLine(new Open(new Store()).Run("A"));

interface IStore { bool Add(string code); }
class Open(IStore store) { public string Run(string code) => store.Add(code) ? "new" : "known"; }
class Store : IStore
{
    private readonly HashSet<string> codes = new();
    public bool Add(string code) => codes.Add(code);
}`, why: "The first two use cases share a store, so the second finds A known. The third was wired to a fresh store.", concepts: ["wiring-by-hand"] },
        { id: "p2", src: C`var work = new Work(new Loud(new Plain()));
Console.WriteLine(work.Run("hi"));

interface ISay { string Say(string s); }
class Work(ISay say) { public string Run(string s) => $"[{say.Say(s)}]"; }
class Plain : ISay { public string Say(string s) => s + "."; }
class Loud(ISay inner) : ISay { public string Say(string s) => inner.Say(s.ToUpper()) + "!"; }`, why: "Work knows only the port. Behind it Loud changes the text, passes it to Plain, which adds a full stop, and then adds its own mark.", concepts: ["ports-adapters"] },
        { id: "p3", src: C`var hold = new Hold(new Fake { Free = 3 });
foreach (int n in new[] { 2, 2, 1 })
    Console.Write(hold.Run(n) + " ");
Console.WriteLine();

interface IBoat { int Free { get; set; } }
class Fake : IBoat { public int Free { get; set; } }
class Hold(IBoat boat)
{
    public string Run(int places)
    {
        if (places > boat.Free) return $"no:{boat.Free}";
        boat.Free -= places;
        return "yes";
    }
}`, why: "2 leaves 1. The next 2 is refused and changes nothing, so the last 1 still fits.", concepts: ["use-cases"] }
      ],
      fill: [
        { id: "f1", q: "The use case must not know the printer. Fill the gap with what it should ask for.", src: C`new Application.Sell(new Outside.Printer()).Run(3);
new Application.Sell(new Outside.Phone()).Run(2);

namespace Application
{
    interface ITickets { void Print(int places); }
    class Sell(@@ tickets) { public void Run(int places) => tickets.Print(places); }
}
namespace Outside
{
    class Printer : Application.ITickets { public void Print(int places) => Console.WriteLine($"{places} tickets"); }
    class Phone : Application.ITickets { public void Print(int places) => Console.WriteLine($"{places} on a phone"); }
}`, out: "3 tickets\n2 on a phone", answer: "ITickets", concepts: ["ports-adapters", "inward-arrows"] },
        { id: "f2", q: "Both use cases must see the same bookings. Fill the gap.", src: C`var book = new List<string>();
var add = new Add(book);
var count = new Count(@@);
add.Run("K7");
Console.WriteLine(count.Run());

class Add(List<string> book) { public void Run(string id) => book.Add(id); }
class Count(List<string> book) { public int Run() => book.Count; }`, out: "1", answer: "book", concepts: ["wiring-by-hand"] }
      ],
      bug: [
        { id: "b1", q: "The test sets the clock to 8 o'clock, and the gate should be open. It should print: open.", src: C`Console.WriteLine(new Gate(new SetClock(8)).Run());

interface IClock { int Hour { get; } }
class SetClock(int hour) : IClock { public int Hour => hour; }
class Gate(IClock clock)
{
    private static readonly IClock mine = new SetClock(23);
    public string Run() => mine.Hour is >= 7 and < 20 ? "open" : "shut";
}`, out: "open", fixedText: "prints open", why: "The use case makes a clock of its own and ignores the one it is given. Use clock.Hour, and delete the field.", concepts: ["ports-adapters", "wiring-by-hand"] },
        { id: "b2", q: "No more than 5 may board. It should print 5.", src: C`var boat = new Boat { Most = 5 };
new Board(boat).Run(3);
new BoardLate(boat).Run(4);
Console.WriteLine(boat.On);

class Boat { public int Most; public int On; }
class Board(Boat boat) { public void Run(int n) => boat.On = Math.Min(boat.Most, boat.On + n); }
class BoardLate(Boat boat) { public void Run(int n) => boat.On += n; }`, out: "5", fixedText: "prints 5", why: "The rule is copied into one use case and missing from the other. Move it into Boat, as void Add(int n), and let both call it.", concepts: ["use-cases", "inward-arrows"] }
      ]
    },
    flashcards: [
      ["What is the dependency rule?", "Code may know what is further in, never what is further out. The rules in the middle know nothing of files or screens."],
      ["What does the domain layer hold?", "The rules and the types that keep them. It uses no other layer."],
      ["What is a use case?", "One thing a user can do. It finds, asks the domain, saves and answers, and holds no rule itself."],
      ["What is a port?", "An interface that the inside owns because it needs something from outside, such as storage or a clock."],
      ["What does an adapter do in this design?", "It fits a real outside thing, such as a file or an email service, to a port."],
      ["What is the composition root?", "The one place, at the program's start, that makes the real objects and passes them to each other."],
      ["What should cross the border between layers?", "Plain data and answers. No web request, no console, no database row."],
      ["How can the compiler enforce the layers?", "Make each layer a project. Without a reference to the outside, no name from it compiles, and a circle of references does not build."],
      ["What is wrong with a service locator?", "It hides what a class needs, so a missing part shows up while running instead of when compiling."],
      ["When are layers too much?", "In a small program with few rules. Keep one file, with the rules in methods that touch no screen or file."],
      ["What is an anaemic domain?", "Classes that hold data and no rules, so every use case has to remember the rules itself."]
    ],
    quiz: [
      { q: "`HoldPlaces` needs to send an email. Where should the interface `IPost` be declared?", opts: ["next to the class that talks to the mail server", "in the same layer as HoldPlaces", "in the domain, beside Sailing", "in the console program"], ans: 1, why: "The one that needs it owns it. The mail class outside then depends inwards, and the use case knows no server." },
      { q: "Which line may stand in the domain layer?", opts: ["Console.WriteLine(\"FULL\");", "File.AppendAllText(\"log.txt\", code);", "if (places > Free) return false;", "using Application;"], ans: 2, why: "It is a rule in the domain's own words. The others reach for a screen, a file or a layer further out." },
      { q: "A project reference from Domain to Files gives error MSB4006. What does that tell you?", opts: ["the references now form a circle", "the Files project has a syntax error", "a NuGet package is missing", "Domain needs a newer .NET"], ans: 0, why: "Files already reaches Domain through Application. The new arrow closes the loop, and the build cannot find an order." },
      { q: "You write a 40-line script that renames photos. How should you lay it out?", opts: ["three projects, so it can grow", "one project with a folder for each layer", "ports for the disk and the clock", "one file, and the naming rule in its own method"], ans: 3, why: "It has one rule and one way in. A method with no File in it is easy to test, and that is all it needs." },
      { q: "The ferry company moves from a text file to a database. In a well-layered program, what changes?", opts: ["the rules, which must learn SQL", "each use case, a little", "a new adapter and the wiring", "every screen that shows a sailing"], ans: 2, why: "The new class fits the database to the same port, and the composition root makes it in place of the old one." }
    ]
  });
  K.add({ tasks: {
    "D4.10-arrow": { lesson: "D4.10", title: "Turn the arrow round", tier: "core", minutes: 25, concepts: ["ports-adapters", "inward-arrows", "wiring-by-hand"],
      statement: ["`HoldPlaces` makes its own `Outside.Printer`, so the application layer knows the outside. Turn that arrow round. Declare a port `IReceipts` in `Application`, let `HoldPlaces` be given one, and let the outside fit itself to it.", "The first line chooses the adapter: `print` writes each receipt at once, as now. `quiet` keeps them, and the program ends with one more line, `kept: ` and the receipts separated by `; ` (or `none`). The capacity is on the second line, and then each line is a name and a number of places. `Application` may not mention `Outside` or `Console`."],
      starter: C`using Application;

string mode = Console.ReadLine() ?? "";
var hold = new HoldPlaces(int.Parse(Console.ReadLine() ?? "0"));
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    Console.WriteLine(hold.Run(p[0], int.Parse(p[1])) ? "held" : "full");
}

namespace Application
{
    class HoldPlaces(int capacity)
    {
        private readonly Outside.Printer printer = new();
        private int taken;

        public bool Run(string name, int places)
        {
            if (taken + places > capacity) return false;
            taken += places;
            printer.Print($"{name} x{places}");
            return true;
        }
    }
}

namespace Outside
{
    class Printer { public void Print(string text) => Console.WriteLine($"[receipt] {text}"); }
}
`,
      examples: [{ stdin: "print\n5\nAda 3\nKai 3\nMei 2", out: "[receipt] Ada x3\nheld\nfull\n[receipt] Mei x2\nheld" }, { stdin: "quiet\n5\nAda 3\nKai 3\nMei 2", out: "held\nfull\nheld\nkept: Ada x3; Mei x2" }],
      hidden: [{ stdin: "quiet\n1\nAda 2", out: "full\nkept: none" }, { stdin: "print\n2\nNoor 2", out: "[receipt] Noor x2\nheld" }],
      rules: [clean("Application", /\bOutside\b|\bConsole\b/, "The Application namespace mentions neither Outside nor Console."), { id: "port", test: function (s) { return /interface\s+IReceipts\b/.test(block(s, "Application") || ""); }, msg: "Declare interface IReceipts inside namespace Application." }, uses(/\bHoldPlaces\s*\([^)]*\bIReceipts\b/, "HoldPlaces is given an IReceipts.", "given")],
      hints: ["In Application: interface IReceipts { void Print(string text); } and class HoldPlaces(int capacity, IReceipts receipts).", "In Outside: class Printer : Application.IReceipts, and class Drawer : Application.IReceipts with a public List<string> Kept.", "The wiring, at the top: var drawer = new Outside.Drawer(); IReceipts receipts = mode == \"quiet\" ? drawer : new Outside.Printer(); After the loop print drawer.Kept when the mode is quiet."],
      answer: C`using Application;

string mode = Console.ReadLine() ?? "";
var drawer = new Outside.Drawer();
IReceipts receipts = mode == "quiet" ? drawer : new Outside.Printer();
var hold = new HoldPlaces(int.Parse(Console.ReadLine() ?? "0"), receipts);
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    Console.WriteLine(hold.Run(p[0], int.Parse(p[1])) ? "held" : "full");
}
if (mode == "quiet") Console.WriteLine("kept: " + (drawer.Kept.Count == 0 ? "none" : string.Join("; ", drawer.Kept)));

namespace Application
{
    interface IReceipts { void Print(string text); }

    class HoldPlaces(int capacity, IReceipts receipts)
    {
        private int taken;

        public bool Run(string name, int places)
        {
            if (taken + places > capacity) return false;
            taken += places;
            receipts.Print($"{name} x{places}");
            return true;
        }
    }
}

namespace Outside
{
    using Application;

    class Printer : IReceipts { public void Print(string text) => Console.WriteLine($"[receipt] {text}"); }
    class Drawer : IReceipts
    {
        public List<string> Kept { get; } = new();
        public void Print(string text) => Kept.Add(text);
    }
}` },
    "D4.10-touch": { lesson: "D4.10", title: "What does a change touch?", tier: "core", minutes: 30, concepts: ["inward-arrows"],
      statement: ["Write a small guard for a solution. The first line gives the rings from the inside out, separated by ` / `; a ring may hold several projects: `Domain / Application / Files Cli`. Then come arrows, `A > B`, meaning *A knows B*, up to a line `--`.", "For each arrow that points **outwards**, in the order given, print `A must not know B`. An arrow inside one ring is allowed. If there is none, print `every arrow points inwards`.", "Then each line is a project that is about to change. Print the others that may feel it: every project that knows it, directly or through others, in alphabetical order (ordinal), as `X: A B`, or `X: nobody`. The arrows may form a circle, so do not walk round for ever, and never list X itself."],
      starter: C`string[][] rings = (Console.ReadLine() ?? "").Split(" / ").Select(r => r.Split(' ')).ToArray();
var arrows = new List<(string From, string To)>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "--")
{
    string[] p = line.Split(" > ");
    arrows.Add((p[0], p[1]));
}
while ((line = Console.ReadLine()) is not null && line != "")
{
}
`,
      examples: [{ stdin: "Domain / Application / Files Cli\nApplication > Domain\nFiles > Application\nCli > Application\nCli > Files\n--\nFiles\nDomain\nCli", out: "every arrow points inwards\nFiles: Cli\nDomain: Application Cli Files\nCli: nobody" }],
      hidden: [{ stdin: "D / A / F\nA > D\nF > A\nD > F\nA > F\n--\nD\nF", out: "D must not know F\nA must not know F\nD: A F\nF: A D" }, { stdin: "D / A B\nA > B\nB > D\n--\nD\nB\nA", out: "every arrow points inwards\nD: A B\nB: A\nA: nobody" }],
      rules: [],
      hints: ["int Ring(string name) => Array.FindIndex(rings, r => r.Contains(name)); an arrow points outwards when Ring(To) > Ring(From).", "Who feels a change in X: start a HashSet and a queue with X. For each project taken out, look at the arrows whose To is that project, and add their From if it is new.", "Remove X from the set, sort with StringComparer.Ordinal, and print nobody when it is empty."],
      answer: C`string[][] rings = (Console.ReadLine() ?? "").Split(" / ").Select(r => r.Split(' ')).ToArray();
var arrows = new List<(string From, string To)>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "--")
{
    string[] p = line.Split(" > ");
    arrows.Add((p[0], p[1]));
}

int Ring(string name) => Array.FindIndex(rings, r => r.Contains(name));
var outward = arrows.Where(a => Ring(a.To) > Ring(a.From)).ToList();
foreach (var (from, to) in outward) Console.WriteLine($"{from} must not know {to}");
if (outward.Count == 0) Console.WriteLine("every arrow points inwards");

while ((line = Console.ReadLine()) is not null && line != "")
{
    var felt = new HashSet<string> { line };
    var next = new Queue<string>([line]);
    while (next.TryDequeue(out string? now))
        foreach (var (from, to) in arrows)
            if (to == now && felt.Add(from)) next.Enqueue(from);
    felt.Remove(line);
    Console.WriteLine($"{line}: {(felt.Count == 0 ? "nobody" : string.Join(" ", felt.Order(StringComparer.Ordinal)))}");
}` },
    "D4.10-desk": { lesson: "D4.10", title: "The booking desk, put together", tier: "stretch", minutes: 50, concepts: ["use-cases", "ports-adapters", "inward-arrows", "wiring-by-hand"],
      statement: ["Build the ferry's desk from D4.7 to D4.10, in three block-scoped namespaces: `Domain` (a `Sailing` that keeps its own rules), `Application` (a port `ISailings` and a use case class for each command) and `Infrastructure` (an in-memory store). The top of the file wires them, reads the commands and chooses the words.", "`open CODE N` prints `CODE open, N places` or `no: CODE is open already`. `hold CODE ID N` prints `ID held, F left`. `cancel CODE ID` prints `ID cancelled, F left`. The refusals are `no: no sailing CODE`, `no: ID is used already`, `no: only F left` and `no: no booking ID`, checked in that order where they apply. An id belongs to its sailing: two sailings may both have a `K1`.", "`Domain` may not mention `Console`, `Application` or `Infrastructure`. `Application` may not mention `Console` or `Infrastructure`."],
      starter: C`string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
}

namespace Domain
{
}

namespace Application
{
}

namespace Infrastructure
{
}
`,
      examples: [{ stdin: "open N0915 5\nopen N0915 9\nhold N0915 K1 3\nhold N0915 K1 1\nhold N0915 K2 3\ncancel N0915 K1\nhold N0915 K2 5\ncancel N0915 K9\nhold S1830 K3 1", out: "N0915 open, 5 places\nno: N0915 is open already\nK1 held, 2 left\nno: K1 is used already\nno: only 2 left\nK1 cancelled, 5 left\nK2 held, 0 left\nno: no booking K9\nno: no sailing S1830" }],
      hidden: [{ stdin: "cancel A X\nopen A 1\nopen B 2\nhold B X 2\nhold A X 1\ncancel B X\ncancel B X", out: "no: no sailing A\nA open, 1 places\nB open, 2 places\nX held, 0 left\nX held, 0 left\nX cancelled, 2 left\nno: no booking X" }, { stdin: "open A 0\nhold A K 1", out: "A open, 0 places\nno: only 0 left" }],
      rules: [clean("Domain", /\b(Console|Application|Infrastructure)\b/, "Domain mentions no Console, Application or Infrastructure."), clean("Application", /\b(Console|Infrastructure)\b/, "Application mentions no Console and no Infrastructure."), { id: "port", test: function (s) { return /interface\s+ISailings\b/.test(block(s, "Application") || ""); }, msg: "The port ISailings is declared in Application." }, { id: "adapter", test: function (s) { return /class\s+\w+[^{;]*:[^{;]*\bISailings\b/.test(block(s, "Infrastructure") || ""); }, msg: "The store in Infrastructure implements ISailings." }, { id: "cases", test: function (s) { return ((block(s, "Application") || "").match(/\w\s*\(\s*ISailings\s+\w+/g) || []).length >= 3; }, msg: "Three use case classes, each given an ISailings." }],
      hints: ["Domain: class Sailing(string code, int capacity) with a private Dictionary<string, int>, Free, Has(id), bool Hold(id, n) and bool Cancel(id). A Result<T> (D4.9) may live there too.", "Each use case has one method Run that returns a Result<int> with the places left, or a No with the reason. The words `no: ` and `held` stay at the top of the file.", "The wiring: ISailings store = new SailingsInMemory(); var open = new OpenSailing(store); and so on, one store for all three. Then a switch on p[0] picks the use case and the words."],
      answer: C`using Application;
using Domain;
using Infrastructure;

ISailings store = new SailingsInMemory();
var open = new OpenSailing(store);
var hold = new HoldPlaces(store);
var cancel = new CancelBooking(store);

string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    Console.WriteLine(p[0] switch
    {
        "open" => Say(open.Run(p[1], int.Parse(p[2])), n => $"{p[1]} open, {n} places"),
        "hold" => Say(hold.Run(p[1], p[2], int.Parse(p[3])), left => $"{p[2]} held, {left} left"),
        "cancel" => Say(cancel.Run(p[1], p[2]), left => $"{p[2]} cancelled, {left} left"),
        _ => "open, hold or cancel"
    });
}

static string Say(Result<int> answer, Func<int, string> words) => answer switch
{
    Ok<int>(var n) => words(n),
    No<int>(var why) => $"no: {why}",
    _ => throw new ArgumentException("not a result")
};

namespace Domain
{
    class Sailing(string code, int capacity, Dictionary<string, int>? before = null)
    {
        private readonly Dictionary<string, int> held = new(before ?? []);
        public string Code { get; } = code;
        public int Free => capacity - held.Values.Sum();
        public Sailing Copy() => new(Code, capacity, held);

        public Result<int> Hold(string id, int places)
        {
            if (held.ContainsKey(id)) return new No<int>($"{id} is used already");
            if (places > Free) return new No<int>($"only {Free} left");
            held.Add(id, places);
            return new Ok<int>(Free);
        }

        public Result<int> Cancel(string id) =>
            held.Remove(id) ? new Ok<int>(Free) : new No<int>($"no booking {id}");
    }

    abstract record Result<T>;
    sealed record Ok<T>(T Value) : Result<T>;
    sealed record No<T>(string Why) : Result<T>;
}

namespace Application
{
    using Domain;

    interface ISailings { Sailing? Find(string code); void Save(Sailing sailing); }

    class OpenSailing(ISailings sailings)
    {
        public Result<int> Run(string code, int capacity)
        {
            if (sailings.Find(code) is not null) return new No<int>($"{code} is open already");
            sailings.Save(new Sailing(code, capacity));
            return new Ok<int>(capacity);
        }
    }

    class HoldPlaces(ISailings sailings)
    {
        public Result<int> Run(string code, string id, int places)
        {
            if (sailings.Find(code) is not { } sailing) return new No<int>($"no sailing {code}");
            var answer = sailing.Hold(id, places);
            if (answer is Ok<int>) sailings.Save(sailing);
            return answer;
        }
    }

    class CancelBooking(ISailings sailings)
    {
        public Result<int> Run(string code, string id)
        {
            if (sailings.Find(code) is not { } sailing) return new No<int>($"no sailing {code}");
            var answer = sailing.Cancel(id);
            if (answer is Ok<int>) sailings.Save(sailing);
            return answer;
        }
    }
}

namespace Infrastructure
{
    using Application;
    using Domain;

    class SailingsInMemory : ISailings
    {
        private readonly Dictionary<string, Sailing> all = new();
        public Sailing? Find(string code) => all.GetValueOrDefault(code)?.Copy();      // copies, as in D4.8
        public void Save(Sailing sailing) => all[sailing.Code] = sailing.Copy();
    }
}` }
  }, cards: {
    "uD410-arrows": { title: "Which arrows are wrong?", lesson: "D4.10", concepts: ["inward-arrows"], kind: "predict",
      vary: function (r, n) {
        var all = [["Domain", "Files"], ["Files", "Domain"], ["Application", "Domain"], ["Application", "Files"], ["Cli", "Files"], ["Cli", "Domain"], ["Domain", "Application"], ["Files", "Application"]], from = all.slice(), out = [];
        while (out.length < 3) out.push(from.splice(r(from.length), 1)[0]);
        return { prompt: "What does this print?", label: out.map(function (a) { return a.join(" > "); }).join(", "), params: [],
          src: "string[] rings = [\"Domain\", \"Application\", \"Files\", \"Cli\"];\nvar arrows = new[] { " + out.map(function (a) { return "(\"" + a[0] + "\", \"" + a[1] + "\")"; }).join(", ") + " };\nint wrong = 0;\nforeach (var (from, to) in arrows)\n    if (Array.IndexOf(rings, to) > Array.IndexOf(rings, from))\n    {\n        wrong++;\n        Console.Write($\"{from} must not know {to}; \");\n    }\nConsole.WriteLine($\"{wrong} wrong\");",
          hint: "The rings run from the inside out. An arrow is wrong when it points to a name further along the list." };
      } },
    "uD410-usecase": { title: "Write the use case", lesson: "D4.10", concepts: ["use-cases"], kind: "write",
      vary: function (r, n) {
        var v = [["Lend", "IShelf", "book", "lent"], ["Rent", "IBikes", "bike", "rented"], ["Seat", "ITables", "table", "seated"]][n % 3], most = 1 + r(3);
        var starter = "string[] p = (Console.ReadLine() ?? \"\").Split(' ', StringSplitOptions.RemoveEmptyEntries);\nvar store = new InMemory();\nvar work = new " + v[0] + "(store);\nforeach (string who in p) Console.Write(work.Run(who) + \" \");\nConsole.WriteLine(store.Saves);\n\ninterface " + v[1] + " { int Count(string who); void Save(string who, int count); }\nclass InMemory : " + v[1] + "\n{\n    private readonly Dictionary<string, int> all = new();\n    public int Saves { get; private set; }\n    public int Count(string who) => all.GetValueOrDefault(who);\n    public void Save(string who, int count) { Saves++; all[who] = count; }\n}\n";
        var made = "class " + v[0] + "(" + v[1] + " store)\n{\n    public string Run(string who)\n    {\n        int count = store.Count(who);\n        if (count >= " + most + ") return \"enough\";\n        store.Save(who, count + 1);\n        return \"" + v[3] + "\";\n    }\n}\n";
        var play = function (list) { var c = {}, saves = 0, o = []; list.forEach(function (w) { c[w] = c[w] || 0; if (c[w] >= most) o.push("enough"); else { c[w]++; saves++; o.push(v[3]); } }); return { stdin: list.join(" "), out: o.concat(saves).join(" ") }; };
        return { prompt: "Write the use case `class " + v[0] + "`, given an `" + v[1] + "`, with `string Run(string who)`. A person may have " + most + " " + v[2] + (most === 1 ? "" : "s") + " at most: answer `enough` and save nothing, or save one more and answer `" + v[3] + "`.", label: v[0] + ", at most " + most, params: [v[0], String(most)], starter: starter,
          cases: [play(["ada", "ada", "ada", "ada"]), play(["ada", "kai", "ada"]), play(["mei"])],
          rules: [{ id: "port", test: function (s) { return new RegExp("class\\s+" + v[0] + "\\s*\\(\\s*" + v[1] + "|" + v[0] + "\\s*\\(\\s*" + v[1]).test(s); }, msg: "Give it the interface, not InMemory." }],
          hint: "Read the count, refuse or save count + 1, and answer. No Console in it.",
          answer: starter + made };
      } },
    "uD410-ports": { title: "What stands behind the port?", lesson: "D4.10", concepts: ["ports-adapters"], kind: "predict",
      vary: function (r, n) {
        var free = 2 + r(5), a = 1 + r(4), b = 1 + r(4), kept = n % 2 === 0, who = pick(r, [["ada", "kai"], ["mei", "leo"], ["noor", "sam"]]);
        return { prompt: "What does this print?", label: kept ? "the adapter keeps the notes" : "the adapter prints", params: [],
          src: "var notes = new " + (kept ? "Drawer" : "Screen") + "();\nvar hold = new Hold(" + free + ", notes);\nhold.Run(\"" + who[0] + "\", " + a + ");\nhold.Run(\"" + who[1] + "\", " + b + ");\nConsole.WriteLine(notes.Count);\n\ninterface INotes { void Add(string text); }\nclass Hold(int free, INotes notes)\n{\n    public void Run(string who, int n)\n    {\n        if (n > free) { notes.Add($\"{who} no\"); return; }\n        free -= n;\n        notes.Add($\"{who} yes\");\n    }\n}\nclass Drawer : INotes\n{\n    private readonly List<string> kept = new();\n    public string Count => $\"{kept.Count} kept, last: {kept[^1]}\";\n    public void Add(string text) => kept.Add(text);\n}\nclass Screen : INotes\n{\n    public int Count { get; private set; }\n    public void Add(string text) { Count++; Console.Write(text + \"; \"); }\n}",
          hint: "Hold decides yes or no the same way each time. Only the adapter decides what becomes of the note." };
      } },
    "uD410-wiring": { title: "One store, or two?", lesson: "D4.10", concepts: ["wiring-by-hand"], kind: "predict",
      vary: function (r, n) {
        var shared = n % 2 === 0, k = 2 + r(3), code = pick(r, ["N0915", "S1830", "N1200"]), other = r(2) === 1;
        return { prompt: "What does this print?", label: (shared ? "one store" : "a store each") + ", " + k + " sailings", params: [],
          src: "var first = new Store();\nvar second = " + (shared ? "first" : "new Store()") + ";\nvar open = new Open(first);\nvar find = new Find(second);\nfor (int i = 1; i <= " + k + "; i++) open.Run(\"" + code + "-\" + i);\nConsole.WriteLine($\"{find.Run(\"" + code + "-" + (other ? k + 1 : k) + "\")} {find.Seen} {first.All.Count}\");\n\nclass Store { public List<string> All { get; } = new(); }\nclass Open(Store store) { public void Run(string code) => store.All.Add(code); }\nclass Find(Store store)\n{\n    public int Seen => store.All.Count;\n    public bool Run(string code) => store.All.Contains(code);\n}",
          hint: "Look at what second refers to. Two names for one object see the same list." };
      } }
  } });
})();

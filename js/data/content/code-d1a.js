/* Kurenai OS — data/content/code-d1a.js
   Code · deepening module D1, Advanced C# and the runtime · Part A ·
   The language, further, D1.1–D1.5 (docs/code-plan.md §3.2), in the app on the FULL
   runtime (where: "sandbox", invariant 105).

   Iterators from the inside (D1.1), when a query runs and what it costs
   (D1.2), extension members, operators and indexers (D1.3), patterns in
   depth (D1.4) and immutability (D1.5). Each goes on from units 7–9 and
   links back to them. Work is shown by counting, never by a clock. Sources
   are String.raw templates, so C# reads as C#; every program agrees with
   .NET (tools/cs_diff.mjs).                                              */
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
  function call(t, h, body) { return { callout: { t: t, h: h, body: body } }; }
  function page(t) { return { page: t }; }
  function lesson(ref, o) { K.lesson(ref, o); }
  function pick(r, list) { return list[r(list.length)]; }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(s); }, msg: msg }; }
  function noUse(re, msg, id) { return { id: id || "avoid", test: function (s) { return !re.test(s); }, msg: msg }; }

  /* ================================================================
     D1.1 Iterators and yield
     ================================================================ */
  K.add({ concepts: {
    "walkers": { name: "Enumerators by hand", lesson: "D1.1", about: "GetEnumerator, MoveNext, Current and Dispose" },
    "iterator-cleanup": { name: "Clean-up in an iterator", lesson: "D1.1", about: "finally runs when the walk ends, even early" },
    "iterator-guards": { name: "Checking arguments at once", lesson: "D1.1", about: "a plain method that checks, then a local iterator" },
    "iterator-machine": { name: "The iterator state machine", lesson: "D1.1", about: "the class the compiler writes from yield" }
  } });
  lesson("D1.1", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "9.11 used `yield return` to hand out items on demand, and `foreach` to receive them. That covers most days.",
        "Some jobs need more: walk **two** sequences side by side, look at the **next** item before deciding, close a file when the caller stops early, or refuse a bad argument **now** rather than ten lines later.",
        "For those you need to know what `foreach` does for you, and what the compiler turns a `yield` method into."
      ] },
      page("Core idea"),
      run("walk", "foreach, written out by hand", C`IEnumerable<string> songs = Playlist();
using (IEnumerator<string> walk = songs.GetEnumerator())
{
    Console.WriteLine("(the body has not started)");
    while (walk.MoveNext())
        Console.WriteLine($"got {walk.Current}");
}

static IEnumerable<string> Playlist()
{
    Console.WriteLine("(body starts)");
    yield return "Intro";
    Console.WriteLine("(body goes on)");
    yield return "Theme";
    Console.WriteLine("(body ends)");
}`),
      { ul: [
        "`songs` is an `IEnumerable<string>`: something that **can be** walked. It has one method, `GetEnumerator()`.",
        "`walk` is an `IEnumerator<string>`: **one walk** in progress. It remembers where it is.",
        "`MoveNext()` runs the body to the next `yield return` and answers true, or to the end and answers false.",
        "`Current` is the item the last `MoveNext` stopped at.",
        "`using` calls `Dispose()` at the end. A `foreach` loop is this whole pattern: enumerator, `while`, `using`."
      ] },
      run("two", "two walks over one sequence, each with its own place", C`var letters = Letters();
using var slow = letters.GetEnumerator();
using var fast = letters.GetEnumerator();

slow.MoveNext();
fast.MoveNext();
fast.MoveNext();
fast.MoveNext();
Console.WriteLine($"slow is at {slow.Current}, fast is at {fast.Current}");

static IEnumerable<char> Letters()
{
    for (char c = 'a'; c <= 'e'; c++) yield return c;
}`),
      page("Rules"),
      { table: { head: ["You call", "The iterator does"], rows: [
        ["the method itself", "nothing yet: it returns a sequence"],
        ["`GetEnumerator()`", "nothing yet: it returns a new walk, at the start"],
        ["`MoveNext()`", "runs to the next `yield return` (true) or to the end (false)"],
        ["`Current`", "gives the last item yielded; it does not move"],
        ["`Dispose()`", "runs the `finally` blocks the walk is inside, then ends it"],
        ["`Reset()`", "throws `NotSupportedException`: ask for a new enumerator instead"]
      ] } },
      run("rules", "Dispose runs finally; after that the walk is over", C`var walk = Lines().GetEnumerator();
walk.MoveNext();
Console.WriteLine(walk.Current);
walk.Dispose();
Console.WriteLine($"another line? {walk.MoveNext()}");
try { walk.Reset(); }
catch (NotSupportedException) { Console.WriteLine("Reset is not supported"); }

static IEnumerable<string> Lines()
{
    Console.WriteLine("open the file");
    try
    {
        yield return "line 1";
        yield return "line 2";
    }
    finally
    {
        Console.WriteLine("close the file");
    }
}`),
      { ul: [
        "`Current` is only meaningful after a `MoveNext` that returned true. Before the first, or after the last, its value is not defined.",
        "`yield return` may stand in a `try` that has only a `finally`. It may not stand in a `try` with a `catch` (CS1626), in a `catch` (CS1631) or in a `finally` (CS1625).",
        "`yield` may not be used in a lambda (CS1621). A **local function** may be an iterator.",
        "Parameters and local variables live as long as the walk, so they keep their values between items.",
        "An exception inside the body comes out of `MoveNext()`. The walk is then finished: the next `MoveNext()` answers false."
      ] },
      page("Variations"),
      { h: "Refuse a bad argument at once" },
      run("guard", "a plain method checks; a local iterator does the walking", C`Console.WriteLine(string.Join(" ", EveryNth(new[] { 10, 20, 30, 40, 50 }, 2)));
try
{
    var bad = EveryNth(new[] { 1, 2 }, 0);
    Console.WriteLine("this line is never reached");
}
catch (ArgumentOutOfRangeException e)
{
    Console.WriteLine($"refused at the call: {e.ParamName}");
}

static IEnumerable<int> EveryNth(IEnumerable<int> xs, int step)
{
    ArgumentOutOfRangeException.ThrowIfLessThan(step, 1);
    return Walk();

    IEnumerable<int> Walk()
    {
        int i = 0;
        foreach (int x in xs)
            if (i++ % step == 0) yield return x;
    }
}`),
      { ul: [
        "`EveryNth` holds no `yield` itself, so it is an ordinary method and its check runs when it is called.",
        "`Walk` is a local function that captures `xs` and `step` (9.4) and does the yielding."
      ] },
      { h: "Close up when the caller stops early" },
      run("cleanup", "break still closes the file: foreach disposes the walk", C`foreach (string line in ReadLines("log.txt", "start", "ERROR disk", "never read"))
{
    Console.WriteLine(line);
    if (line.StartsWith("ERROR")) break;
}

static IEnumerable<string> ReadLines(string name, params string[] lines)
{
    Console.WriteLine($"open {name}");
    try
    {
        foreach (string line in lines) yield return line;
    }
    finally
    {
        Console.WriteLine($"close {name}");
    }
}`),
      { ul: [ "A `using` inside the iterator does the same: it is a `try`/`finally`. `File.ReadLines` closes its file at the same moment: when the walk is disposed." ] },
      { h: "Two sequences side by side" },
      run("weave", "weave two sequences until both run out", C`Console.WriteLine(string.Join(" ", Weave(new[] { 1, 3, 5, 7 }, new[] { 2, 4 })));

static IEnumerable<int> Weave(IEnumerable<int> first, IEnumerable<int> second)
{
    using var a = first.GetEnumerator();
    using var b = second.GetEnumerator();
    bool moreA = a.MoveNext(), moreB = b.MoveNext();
    while (moreA || moreB)
    {
        if (moreA) { yield return a.Current; moreA = a.MoveNext(); }
        if (moreB) { yield return b.Current; moreB = b.MoveNext(); }
    }
}`),
      { ul: [ "A `foreach` can only drive one walk. With two enumerators you decide which one moves." ] },
      { h: "foreach over your own idea of a sequence" },
      run("range", "foreach only needs a GetEnumerator, and an extension will do", C`foreach (int i in 3..7) Console.Write(i + " ");
Console.WriteLine();

static class RangeWalk
{
    public static IEnumerator<int> GetEnumerator(this Range r)
    {
        for (int i = r.Start.Value; i < r.End.Value; i++) yield return i;
    }
}`),
      { ul: [
        "`3..7` is a `Range`, a small struct with a `Start` and an `End`. It implements no interface.",
        "`foreach` looks for a method called `GetEnumerator`, on the type or as an extension (9.6). `IEnumerable<T>` is one way to have it, not the only way.",
        "This iterator returns `IEnumerator<int>`: it is a single walk, so it cannot be passed to LINQ."
      ] },
      page("Under the hood"),
      { ul: [
        "The runtime knows nothing about `yield`. The compiler rewrites the method as a **class** with a **state** field, a `MoveNext` that jumps to where it stopped, and one field per local variable.",
        "That is a **state machine**: an object that is always in one of a few numbered states. `async` methods (11.5) are rewritten the same way.",
        "Here is one written by hand. The compiler's version has odd names, but it does this job."
      ] },
      run("machine", "a countdown twice: with yield, and as the class it becomes", C`foreach (int n in Countdown(3)) Console.Write(n + " ");
Console.WriteLine();

using var walk = new CountdownWalk(3);
while (walk.MoveNext()) Console.Write($"{walk.Current} ");
Console.WriteLine();

static IEnumerable<int> Countdown(int from)
{
    for (int i = from; i > 0; i--) yield return i;
}

class CountdownWalk(int from) : IEnumerator<int>
{
    private int state;   // 0 not started, 1 paused at the yield, 2 finished
    private int i;       // the local variable, now a field

    public int Current { get; private set; }
    object System.Collections.IEnumerator.Current => Current;

    public bool MoveNext()
    {
        switch (state)
        {
            case 0: i = from; break;    // int i = from
            case 1: i--; break;         // back after the yield: i--
            default: return false;
        }
        if (i > 0) { Current = i; state = 1; return true; }
        state = 2;
        return false;
    }

    public void Reset() => throw new NotSupportedException();
    public void Dispose() => state = 2;
}`),
      { ul: [ "The `for` loop has gone. Its three parts are spread over the states, which is why the compiler should be the one writing this." ] },
      { h: "Each level of nesting hands the item on" },
      run("nesting", "a recursive iterator passes each item up through every level", C`int handedOn = 0;
Console.WriteLine($"{Down(10).Count()} items, handed on {handedOn} times");
handedOn = 0;
Console.WriteLine($"{Down(100).Count()} items, handed on {handedOn} times");

IEnumerable<int> Down(int n)
{
    if (n == 0) yield break;
    yield return n;
    foreach (int x in Down(n - 1))
    {
        handedOn++;
        yield return x;
    }
}`),
      { ul: [
        "Ten times the items, over a hundred times the handing on: `n` levels deep costs O(n²).",
        "A balanced tree is only log n deep, so walking one recursively is fine. For a deep structure, keep your own `Stack<T>` (4.5) in one iterator."
      ] },
      page("Pitfalls"),
      { h: "yield inside try and catch — CS1626" },
      run("pit-try", "an iterator cannot pause inside a try that catches", C`foreach (int n in Parse("1", "x", "3")) Console.WriteLine(n);

static IEnumerable<int> Parse(params string[] words)
{
    foreach (string w in words)
    {
        try { yield return int.Parse(w); }
        catch (FormatException) { Console.WriteLine($"skipped {w}"); }
    }
}`),
      "The compiler says *Cannot yield a value in the body of a try block with a catch clause*. Do the risky work in the `try`, keep the result in a variable, and `yield` after it.",
      { h: "A check that fires too late — ArgumentOutOfRangeException" },
      run("pit-late", "the check is in the iterator's body, so the call succeeds", C`var batch = FirstOnes(new[] { 1, 2, 3 }, -1);
Console.WriteLine("the bad call went through");
foreach (int n in batch) Console.WriteLine(n);

static IEnumerable<int> FirstOnes(int[] xs, int count)
{
    if (count < 0) throw new ArgumentOutOfRangeException(nameof(count));
    for (int i = 0; i < count && i < xs.Length; i++) yield return xs[i];
}`),
      "The error appears at the `foreach`, far from the line that was wrong. Split the method, as in *Refuse a bad argument at once*.",
      { h: "A walk by hand that is never disposed" },
      run("pit-dispose", "close is never printed", C`var walk = Lines().GetEnumerator();
walk.MoveNext();
Console.WriteLine(walk.Current);
Console.WriteLine("end of program");

static IEnumerable<string> Lines()
{
    Console.WriteLine("open");
    try { yield return "line 1"; yield return "line 2"; }
    finally { Console.WriteLine("close"); }
}`),
      "Nothing else runs that `finally`: the garbage collector does not. Write `using var walk = …`, or use `foreach`.",
      { h: "The wrong return type — CS1624" },
      run("pit-type", "an iterator returns an interface, not a list", C`foreach (int n in Small()) Console.WriteLine(n);

static List<int> Small()
{
    yield return 1;
    yield return 2;
}`),
      page("Choosing"),
      { table: { head: ["Return", "When"], rows: [
        ["a `List<T>` (or array)", "the items are few, or the caller will count, index or reread them"],
        ["an iterator", "there may be many, the caller may stop early, or they arrive slowly"],
        ["your own enumerator type", "almost never: when a measurement shows the iterator's object matters (D1.6 is about such structs)"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 9.11 yield, step by step; 6.4 `try` and `finally`; 9.4 closures.",
        "**Next:** D1.2 what happens when iterators are chained; D1.8 `Dispose` in full; D1.14 your own `Where` and `Select`.",
        "**AQA:** 4.1.1.15 stack frames: a call's variables normally vanish with its frame. A paused iterator keeps them in an object instead."
      ] },
      page("Good practice"),
      { ul: [
        "Prefer `foreach`. Take the enumerator yourself only when you must look ahead or drive two walks.",
        "A public method with arguments to check: check in a plain method, yield in a local function.",
        "Put clean-up in `finally` or `using`, never after the last `yield return`: a caller who stops early never gets there."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Runs of letters*, *Merge two sorted lists* and *Batches, checked at once*." ] },
      page("Quick reference"),
      run("qr", "walk by hand, look ahead, dispose", C`using var walk = Letters().GetEnumerator();
bool more = walk.MoveNext();
while (more)
{
    char c = walk.Current;
    more = walk.MoveNext();
    Console.Write(more ? $"{c}, " : $"{c}.");
}
Console.WriteLine();

static IEnumerable<char> Letters() { yield return 'x'; yield return 'y'; yield return 'z'; }`),
      { ul: [
        "`GetEnumerator()` starts a walk · `MoveNext()` advances · `Current` reads · `Dispose()` runs `finally`.",
        "Nothing in the body runs until the first `MoveNext()`.",
        "Check first, then `return Walk();` with a local iterator.",
        "`yield` inside `try`/`finally`: yes. Inside `try`/`catch`: no."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS1626", "`yield return` inside a `try` that has a `catch`", "Pitfalls"],
        ["CS1624", "the return type is not an iterator type", "Pitfalls"],
        ["CS1621", "`yield` inside a lambda", "Rules"],
        ["NotSupportedException", "`Reset()` on an iterator", "Rules"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`foreach (int n in Steps().Take(2)) Console.Write(n + " ");

static IEnumerable<int> Steps()
{
    try
    {
        yield return 1;
        yield return 2;
        Console.Write("after two ");
        yield return 3;
    }
    finally { Console.Write("closed"); }
}`, why: "Take(2) never asks for a third item, so the line after `yield return 2` does not run; Dispose still runs the finally.", concepts: ["iterator-cleanup"] },
        { id: "p2", src: C`var odd = Odd();
using var a = odd.GetEnumerator();
using var b = odd.GetEnumerator();
a.MoveNext(); a.MoveNext(); a.MoveNext();
b.MoveNext();
Console.WriteLine($"{a.Current} {b.Current}");

static IEnumerable<int> Odd() { for (int i = 1; ; i += 2) yield return i; }`, why: "Each enumerator is its own walk: a has moved three times, b once.", concepts: ["walkers"] },
        { id: "p3", src: C`try
{
    var xs = Take(-1);
    Console.Write("called ");
    foreach (int x in xs) Console.Write(x);
}
catch (ArgumentException) { Console.WriteLine("refused"); }

static IEnumerable<int> Take(int n)
{
    if (n < 0) throw new ArgumentException("negative");
    for (int i = 0; i < n; i++) yield return i;
}`, why: "The method holds a yield, so its check waits for the first MoveNext: the call itself succeeds.", concepts: ["iterator-guards"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so the loop moves the walk on and stops at the end.", src: C`using var walk = Enumerable.Range(1, 3).GetEnumerator();
while (walk.@@()) Console.Write(walk.Current + " ");
Console.WriteLine();`, out: "1 2 3", answer: "MoveNext", concepts: ["walkers"] },
        { id: "f2", q: "This hand-written walk counts 1, 2, 3. Fill the gap with the state that means \"paused after an item\".", src: C`var w = new ThreeWalk();
while (w.MoveNext()) Console.Write(w.Current + " ");
Console.WriteLine();

class ThreeWalk
{
    private int state;
    public int Current { get; private set; }
    public bool MoveNext()
    {
        if (state == 0) { Current = 1; state = @@; return true; }
        if (state == 1 && Current < 3) { Current++; return true; }
        return false;
    }
}`, out: "1 2 3", answer: "1", concepts: ["iterator-machine"] }
      ],
      bug: [
        { id: "b1", q: "It should print every word: a b c d.", src: C`using var walk = new List<string> { "a", "b", "c", "d" }.GetEnumerator();
while (walk.MoveNext())
{
    Console.Write(walk.Current + " ");
    walk.MoveNext();
}
Console.WriteLine();`, out: "a b c d", fixedText: "prints a b c d", why: "The body moves on a second time, so every other word is skipped. The while condition already moves.", concepts: ["walkers"] },
        { id: "b2", q: "The file must always be closed, even when the reader stops early: open, one, close.", src: C`foreach (string s in Lines())
{
    Console.WriteLine(s);
    break;
}

static IEnumerable<string> Lines()
{
    Console.WriteLine("open");
    yield return "one";
    yield return "two";
    Console.WriteLine("close");
}`, out: "open\none\nclose", fixedText: "prints close", why: "Code after the last yield is only reached by a full walk. In a finally block it runs whenever the walk is disposed, and foreach disposes on break.", concepts: ["iterator-cleanup"] }
      ]
    },
    flashcards: [
      ["What is the difference between IEnumerable<T> and IEnumerator<T>?", "IEnumerable<T> can be walked; IEnumerator<T> is one walk in progress, with its own place."],
      ["What does MoveNext() do on an iterator?", "Runs the body to the next yield return (true) or to the end (false)."],
      ["Which three things does foreach do for you?", "Gets an enumerator, loops while MoveNext is true reading Current, and disposes it."],
      ["When does the finally block of an iterator run, if the caller breaks out of foreach?", "At once: foreach disposes the enumerator, and Dispose runs the finally."],
      ["Why does an argument check inside an iterator fire late?", "None of the body runs until the first MoveNext, so the call itself never throws."],
      ["How do you make an iterator method check its arguments at once?", "Check in a plain method, then return a local function that does the yielding."],
      ["What does the compiler turn a yield method into?", "A class with a state field, a field per local variable, and a MoveNext that carries on from the state."],
      ["Where may `yield return` not stand?", "In a try with a catch, in a catch, in a finally, or in a lambda."],
      ["What does a deep recursive iterator cost for n nested levels?", "O(n²): each item is handed up through every level above it."]
    ],
    quiz: [
      { q: "`var xs = Numbers();` where Numbers is an iterator. How much of its body has run?", opts: ["all of it", "up to the first yield return", "none of it", "everything before the loop"], ans: 2, why: "Calling an iterator only creates the sequence; the first MoveNext starts the body." },
      { q: "You wrote `using var e = xs.GetEnumerator();`. What does the `using` protect?", opts: ["the list from being changed while it is walked", "clean-up in the iterator when you stop early", "the current item from being garbage collected", "nothing: enumerators have no Dispose"], ans: 1, why: "Dispose runs the finally blocks that the paused walk is inside." },
      { q: "Which of these may contain `yield return`?", opts: ["a lambda passed to Select", "the body of a catch block", "a try that also has a catch", "a try with only a finally"], ans: 3, why: "A try with a finally is allowed, because Dispose can run the finally if the walk stops there." },
      { q: "After an exception came out of `MoveNext()`, you call `MoveNext()` again on the same walk. What happens?", opts: ["it carries on after the line that threw", "it starts the body again from the top", "it answers false: the walk is finished", "it throws the same exception again"], ans: 2, why: "An exception ends the walk for good; start a new one with GetEnumerator." },
      { q: "Where do an iterator's local variables live between two items?", opts: ["in fields of an object the compiler's class makes", "on the stack, in a frame that stays there", "in the caller's local variables", "nowhere: they are worked out again"], ans: 0, why: "The method has returned to its caller, so its variables are kept in the state machine object." }
    ]
  });
  K.add({ tasks: {
    "D1.1-runs": { lesson: "D1.1", title: "Runs of letters", tier: "core", minutes: 20, concepts: ["walkers"],
      statement: ["A **run** is the same character several times in a row. Write an iterator `Runs` that takes an `IEnumerable<char>` and yields a `(char Letter, int Length)` tuple for each run, walking the characters once with its own enumerator.", "Read one line and print each run as the letter and its length, separated by spaces. An empty line prints `nothing`."],
      starter: C`string text = Console.ReadLine() ?? "";
`,
      examples: [{ stdin: "aaabccdd", out: "a3 b1 c2 d2" }],
      hidden: [{ stdin: "zzzzzzzzzzzz", out: "z12" }, { stdin: "", out: "nothing" }, { stdin: "abba", out: "a1 b2 a1" }],
      rules: [uses(/yield\s+return/, "Runs is an iterator: use yield return.", "yield"), uses(/\.GetEnumerator\s*\(\s*\)/, "Walk with GetEnumerator().", "walk"), uses(/using\s*(var|\()|using\s+IEnumerator/, "Dispose the enumerator with using.", "using"), noUse(/GroupBy|\.Length\s*-\s*1|text\s*\[/, "No GroupBy and no indexing: use MoveNext and Current.")],
      hints: ["using var walk = text.GetEnumerator(); if (!walk.MoveNext()) yield break;", "Keep char letter = walk.Current and int length = 1. While MoveNext: same letter, length++; otherwise yield the run and start a new one.", "After the loop, yield the last run: it has not been handed out yet."],
      answer: C`string text = Console.ReadLine() ?? "";
var runs = Runs(text).Select(r => $"{r.Letter}{r.Length}").ToList();
Console.WriteLine(runs.Count == 0 ? "nothing" : string.Join(" ", runs));

static IEnumerable<(char Letter, int Length)> Runs(IEnumerable<char> xs)
{
    using var walk = xs.GetEnumerator();
    if (!walk.MoveNext()) yield break;
    char letter = walk.Current;
    int length = 1;
    while (walk.MoveNext())
    {
        if (walk.Current == letter) { length++; continue; }
        yield return (letter, length);
        letter = walk.Current;
        length = 1;
    }
    yield return (letter, length);
}` },
    "D1.1-merge": { lesson: "D1.1", title: "Merge two sorted lists", tier: "stretch", minutes: 25, concepts: ["walkers", "iterator-cleanup"],
      statement: ["Write an iterator `Merge(IEnumerable<int> a, IEnumerable<int> b)` for two sequences that are already in ascending order. It yields all the items of both in ascending order, taking one item at a time from whichever is smaller.", "Read two lines of sorted numbers (a line may be empty) and a number n. Print the first n merged items separated by spaces, or `none`. The starter's `Watched` prints `closed` when a walk over it is disposed: both must be closed, even when fewer items are taken than there are."],
      starter: C`var a = Watched(Numbers(Console.ReadLine()));
var b = Watched(Numbers(Console.ReadLine()));
int n = int.Parse(Console.ReadLine() ?? "0");

static int[] Numbers(string? line) =>
    (line ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();

static IEnumerable<int> Watched(int[] xs)
{
    try { foreach (int x in xs) yield return x; }
    finally { Console.WriteLine("closed"); }
}
`,
      examples: [{ stdin: "1 4 9\n2 3 10\n4", out: "closed\nclosed\n1 2 3 4" }],
      hidden: [{ stdin: "5 6\n\n9", out: "closed\nclosed\n5 6" }, { stdin: "1 1\n1\n3", out: "closed\nclosed\n1 1 1" }, { stdin: "\n\n2", out: "closed\nclosed\nnone" }],
      rules: [uses(/IEnumerable<\s*int\s*>\s+Merge\s*\(/, "Write IEnumerable<int> Merge(…)."), uses(/yield\s+return/, "Merge is an iterator: use yield return.", "yield"), uses(/using[\s\S]*using/, "Dispose both enumerators with using.", "using"), noUse(/OrderBy|\.Sort\s*\(|\.Order\s*\(/, "They are already sorted: compare the two current items, do not sort.")],
      hints: ["using var x = a.GetEnumerator(); using var y = b.GetEnumerator(); bool moreX = x.MoveNext(), moreY = y.MoveNext();", "while (moreX || moreY): take from x when !moreY, or when moreX and x.Current <= y.Current; otherwise from y. Then move the one you took.", "var first = Merge(a, b).Take(n).ToList(); then print first. Take disposes the walk, and that disposes both enumerators."],
      answer: C`var a = Watched(Numbers(Console.ReadLine()));
var b = Watched(Numbers(Console.ReadLine()));
int n = int.Parse(Console.ReadLine() ?? "0");
var first = Merge(a, b).Take(n).ToList();
Console.WriteLine(first.Count == 0 ? "none" : string.Join(" ", first));

static IEnumerable<int> Merge(IEnumerable<int> a, IEnumerable<int> b)
{
    using var x = a.GetEnumerator();
    using var y = b.GetEnumerator();
    bool moreX = x.MoveNext(), moreY = y.MoveNext();
    while (moreX || moreY)
    {
        if (!moreY || (moreX && x.Current <= y.Current))
        {
            yield return x.Current;
            moreX = x.MoveNext();
        }
        else
        {
            yield return y.Current;
            moreY = y.MoveNext();
        }
    }
}

static int[] Numbers(string? line) =>
    (line ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();

static IEnumerable<int> Watched(int[] xs)
{
    try { foreach (int x in xs) yield return x; }
    finally { Console.WriteLine("closed"); }
}` },
    "D1.1-batches": { lesson: "D1.1", title: "Batches, checked at once", tier: "core", minutes: 20, concepts: ["iterator-guards"],
      statement: ["Write `InBatches(IEnumerable<string> xs, int size)`, which yields `List<string>` batches of `size` items; the last may be shorter. A size below 1 throws `ArgumentOutOfRangeException` **at the call**, before anything is walked.", "Read a size, then a line of words. Call `InBatches` inside a `try`, print `ready`, then print each batch on its own line, its words joined by `+`. If the call is refused print only `refused`."],
      starter: C`int size = int.Parse(Console.ReadLine() ?? "1");
string[] words = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
`,
      examples: [{ stdin: "2\na b c d e", out: "ready\na+b\nc+d\ne" }, { stdin: "0\na b", out: "refused" }],
      hidden: [{ stdin: "3\none two three", out: "ready\none+two+three" }, { stdin: "4\n", out: "ready" }, { stdin: "-2\nx", out: "refused" }],
      rules: [uses(/yield\s+return/, "Yield each batch with yield return.", "yield"), uses(/ArgumentOutOfRangeException/, "Refuse a bad size with ArgumentOutOfRangeException.", "throw"), noUse(/\.Chunk\s*\(/, "Build the batches yourself: no Chunk.")],
      hints: ["InBatches has no yield of its own: it checks the size, then returns Walk(), a local function.", "In Walk: var batch = new List<string>(); add each word; when batch.Count == size, yield it and start a new List.", "After the loop, yield the last batch if it holds anything."],
      answer: C`int size = int.Parse(Console.ReadLine() ?? "1");
string[] words = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
try
{
    var batches = InBatches(words, size);
    Console.WriteLine("ready");
    foreach (var batch in batches) Console.WriteLine(string.Join("+", batch));
}
catch (ArgumentOutOfRangeException) { Console.WriteLine("refused"); }

static IEnumerable<List<string>> InBatches(IEnumerable<string> xs, int size)
{
    ArgumentOutOfRangeException.ThrowIfLessThan(size, 1);
    return Walk();

    IEnumerable<List<string>> Walk()
    {
        var batch = new List<string>();
        foreach (string x in xs)
        {
            batch.Add(x);
            if (batch.Count < size) continue;
            yield return batch;
            batch = new List<string>();
        }
        if (batch.Count > 0) yield return batch;
    }
}` }
  }, cards: {
    "uD11-walk": { title: "Where is each walk?", lesson: "D1.1", concepts: ["walkers"], kind: "predict",
      vary: function (r, n) {
        var start = 1 + r(5), step = 2 + r(4), a = 1 + r(3), b = 1 + r(3);
        if (b === a) b = a + 1;
        var same = n % 3 === 0;
        return { prompt: "What does this print?", label: same ? "one walk, two names" : "two walks over one sequence", params: [],
          src: "var xs = Count(" + start + ", " + step + ");\nvar a = xs.GetEnumerator();\nvar b = " + (same ? "a" : "xs.GetEnumerator()") + ";\nfor (int i = 0; i < " + a + "; i++) a.MoveNext();\nfor (int i = 0; i < " + b + "; i++) b.MoveNext();\nConsole.WriteLine($\"{a.Current} {b.Current}\");\n\nstatic IEnumerable<int> Count(int from, int step)\n{\n    for (int n = from; ; n += step) yield return n;\n}",
          hint: "Each call to GetEnumerator starts a new walk at the beginning. Copying the variable does not." };
      } },
    "uD11-cleanup": { title: "Which lines run when the walk stops?", lesson: "D1.1", concepts: ["iterator-cleanup"], kind: "predict",
      vary: function (r, n) {
        var stop = 1 + r(3), f = n % 2 === 0;
        return { prompt: "What does this print?", label: f ? "clean-up in a finally" : "clean-up after the last yield", params: [],
          src: "foreach (int n in Items())\n{\n    Console.Write(n + \" \");\n    if (n == " + stop + ") break;\n}\nConsole.WriteLine(\"end\");\n\nstatic IEnumerable<int> Items()\n{\n    Console.Write(\"open \");\n" + (f
            ? "    try\n    {\n        for (int i = 1; i <= 3; i++) yield return i;\n        Console.Write(\"all \");\n    }\n    finally { Console.Write(\"close \"); }\n}"
            : "    for (int i = 1; i <= 3; i++) yield return i;\n    Console.Write(\"close \");\n}"),
          hint: "break disposes the walk where it is paused. Dispose runs finally blocks and nothing else." };
      } },
    "uD11-guard": { title: "Refuse at the call", lesson: "D1.1", concepts: ["iterator-guards"], kind: "write",
      vary: function (r, n) {
        var name = pick(r, ["Repeat", "Echo", "Copies"]), min = r(2), k = min + 1 + r(3), w = pick(r, ["tea", "la", "go"]);
        var many = function (x, c) { var o = []; for (var i = 0; i < c; i++) o.push(x); return o.join(" "); };
        return { prompt: "Write `static IEnumerable<string> " + name + "(string word, int times)`, which yields the word that many times. When times is below " + min + " it throws `ArgumentOutOfRangeException` at the call, not at the loop. The starter calls it.",
          label: name + ", at least " + min, params: [name, String(min)],
          starter: "string word = Console.ReadLine() ?? \"\";\nint times = int.Parse(Console.ReadLine() ?? \"0\");\ntry\n{\n    var xs = " + name + "(word, times);\n    Console.WriteLine(\"accepted\");\n    Console.WriteLine(string.Join(\" \", xs));\n}\ncatch (ArgumentOutOfRangeException) { Console.WriteLine(\"refused\"); }\n",
          cases: [{ stdin: w + "\n" + k, out: "accepted\n" + many(w, k) }, { stdin: w + "\n" + (min - 1), out: "refused" }, { stdin: "x\n" + (min + 1), out: "accepted\n" + many("x", min + 1) }],
          rules: [{ id: "yield", test: function (s) { return /yield\s+return/.test(s) && !/Enumerable\.Repeat/.test(s); }, msg: "Yield the words yourself with yield return." }],
          hint: "The method that checks holds no yield: it returns a local iterator function.",
          answer: "string word = Console.ReadLine() ?? \"\";\nint times = int.Parse(Console.ReadLine() ?? \"0\");\ntry\n{\n    var xs = " + name + "(word, times);\n    Console.WriteLine(\"accepted\");\n    Console.WriteLine(string.Join(\" \", xs));\n}\ncatch (ArgumentOutOfRangeException) { Console.WriteLine(\"refused\"); }\n\nstatic IEnumerable<string> " + name + "(string word, int times)\n{\n    ArgumentOutOfRangeException.ThrowIfLessThan(times, " + min + ");\n    return Walk();\n\n    IEnumerable<string> Walk()\n    {\n        for (int i = 0; i < times; i++) yield return word;\n    }\n}" };
      } },
    "uD11-machine": { title: "Read a state machine", lesson: "D1.1", concepts: ["iterator-machine"], kind: "predict",
      vary: function (r, n) {
        var a = 1 + r(9), d = 2 + r(4), last = 2 + r(3), extra = n % 2 === 0;
        return { prompt: "What does this print?", label: extra ? "MoveNext once more at the end" : "a walk written by hand", params: [],
          src: "var w = new Walk();\nwhile (w.MoveNext()) Console.Write(w.Current + \" \");\nConsole.WriteLine(" + (extra ? "w.MoveNext()" : "\"done\"") + ");\n\nclass Walk\n{\n    private int state, i;\n    public int Current { get; private set; }\n    public bool MoveNext()\n    {\n        switch (state)\n        {\n            case 0: Current = " + a + "; i = 1; state = 1; return true;\n            case 1 when i < " + last + ": Current += " + d + "; i++; return true;\n            default: state = 2; return false;\n        }\n    }\n}",
          hint: "Follow state and i from call to call. State 2 is the end: it never leaves it." };
      } }
  } });
})();

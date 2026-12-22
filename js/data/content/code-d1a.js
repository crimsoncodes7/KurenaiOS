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
      statement: ["A **run** is the same character several times in a row. Write an iterator `Runs` that takes an `IEnumerable<char>` and yields a `(char Letter, int Length)` tuple for each run, walking the characters once with its own enumerator, held in a `using`: `MoveNext` and `Current` only, no indexing and no `GroupBy`.", "Read one line and print each run as the letter and its length, separated by spaces. An empty line prints `nothing`."],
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
      statement: ["Write an iterator `Merge(IEnumerable<int> a, IEnumerable<int> b)` for two sequences that are already in ascending order. It yields all the items of both in ascending order, taking one item at a time from whichever is smaller. Hold both enumerators with `using`.", "Read two lines of sorted numbers (a line may be empty) and a number n. Print the first n merged items separated by spaces, or `none`. The starter's `Watched` prints `closed` when a walk over it is disposed: both must be closed, even when fewer items are taken than there are."],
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

  /* ================================================================
     D1.2 Deferred execution
     ================================================================ */
  /* a source that counts: walks begun and items read */
  var METER = C`

class Meter(int count)
{
    public int Walks, Read;
    public IEnumerable<int> Items()
    {
        Walks++;
        for (int i = 1; i <= count; i++) { Read++; yield return i; }
    }
}`;
  K.add({ concepts: {
    "streaming-buffering": { name: "Streaming and buffering", lesson: "D1.2", about: "which operators read one item, and which read them all first" },
    "re-enumeration": { name: "Counting the walks", lesson: "D1.2", about: "every use of a query walks the source again" },
    "deferred-lifetime": { name: "Queries and their source", lesson: "D1.2", about: "errors and closed files show up when the query runs" },
    "one-shot": { name: "Sequences you can walk once", lesson: "D1.2", about: "a reader or a queue is empty the second time" }
  } });
  lesson("D1.2", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "9.10 gave the rule: a query is a recipe, and it runs when something enumerates it. `ToList()` runs it now.",
        "That leaves questions which decide whether real code is right and quick. In what **order** do the steps run? How much of the source is **read** before the first answer? How many times is it **walked**? What if the file behind it is already **closed**?",
        "This lesson answers each one by counting, so you can check any query yourself."
      ] },
      page("Core idea"),
      run("trace", "one item travels the whole chain before the next one starts", C`var marks = new[] { 40, 85, 62 };

var streamed = marks
    .Where(m => { Console.Write($"test {m} · "); return m >= 60; })
    .Select(m => { Console.Write($"grade {m} · "); return m + "%"; });
foreach (string s in streamed) Console.WriteLine($"got {s}");

Console.WriteLine("-- now sorted --");
foreach (string s in streamed.OrderBy(s => s)) Console.WriteLine($"got {s}");`),
      { ul: [
        "First loop: 40 is tested and dropped, then 85 is tested, graded and **handed out** before 62 is touched. `Where` and `Select` **stream**.",
        "Second loop: every item is tested and graded before the first one comes out. `OrderBy` **buffers**: it cannot know the smallest until it has seen them all."
      ] },
      run("meter", "how much of a thousand items does each ending read?", C`Show("First()", xs => xs.First());
Show("Any(x > 5)", xs => xs.Any(x => x > 5));
Show("Take(3)", xs => xs.Take(3).Count());
Show("Max()", xs => xs.Max());
Show("OrderBy, First()", xs => xs.OrderBy(x => -x).First());

void Show(string name, Func<IEnumerable<int>, object> ending)
{
    var meter = new Meter(1000);
    object answer = ending(meter.Items());
    Console.WriteLine($"{name,-17} -> {answer,-5} read {meter.Read}");
}` + METER),
      { ul: [
        "`Meter` is a source that counts. `Walks` goes up when a walk starts; `Read` goes up for each item handed out.",
        "Use one like it whenever you wonder what a query costs."
      ] },
      page("Rules"),
      { table: { head: ["Kind", "Before its first item it reads", "Operators"], rows: [
        ["**streaming**", "only what it needs", "`Where`, `Select`, `SelectMany`, `Take`, `Skip`, `Concat`, `Zip`, `Distinct`, `Chunk`"],
        ["**buffering**", "the whole source", "`OrderBy`, `ThenBy`, `Reverse`, `GroupBy`, `TakeLast`"],
        ["**two inputs**", "all of the second, one at a time from the first", "`Except`, `Intersect`, `Join`"],
        ["**immediate**", "(it is not deferred at all)", "`ToList`, `ToDictionary`, `ToLookup`, `Count`, `Sum`, `First`, `Any`"]
      ] } },
      run("reads", "items read before the first one comes out", C`Show("Where", xs => xs.Where(x => x > 0));
Show("Skip(3)", xs => xs.Skip(3));
Show("Distinct", xs => xs.Distinct());
Show("Chunk(4)", xs => xs.Chunk(4));
Show("Reverse", xs => xs.Reverse());
Show("GroupBy", xs => xs.GroupBy(x => x % 2));
Show("Except, first input", xs => xs.Except(new[] { 1 }));
Show("Except, second input", xs => new[] { 11 }.Except(xs));

void Show<T>(string name, Func<IEnumerable<int>, IEnumerable<T>> op)
{
    var meter = new Meter(10);
    using var walk = op(meter.Items()).GetEnumerator();
    walk.MoveNext();
    Console.WriteLine($"{name,-21} {meter.Read}");
}` + METER),
      { ul: [
        "`Distinct` streams, but it remembers every item it has seen: it reads little and still uses memory.",
        "A buffering operator over an **endless** source never gives its first item.",
        "Every enumeration starts again at the source. Nothing is remembered between two walks.",
        "An exception in a lambda, or in the source, appears where the query is **enumerated**, not where it is written.",
        "How often a lambda is called is **not promised**. Never put work that must happen inside one (see *Under the hood*)."
      ] },
      page("Variations"),
      { h: "A parameter that is walked twice" },
      run("twice", "two endings are two walks; one ToList makes it one", C`var a = new Meter(4);
Console.WriteLine($"{SpreadTwice(a.Items())} after {a.Walks} walks, {a.Read} read");
var b = new Meter(4);
Console.WriteLine($"{SpreadOnce(b.Items())} after {b.Walks} walk, {b.Read} read");

static int SpreadTwice(IEnumerable<int> xs) => xs.Max() - xs.Min();

static int SpreadOnce(IEnumerable<int> xs)
{
    var held = xs.ToList();
    return held.Max() - held.Min();
}` + METER),
      { ul: [
        "A method given an `IEnumerable<T>` cannot tell a list from a slow query. If it needs the items twice, it should hold them once.",
        "Rider marks the first version \"Possible multiple enumeration\"."
      ] },
      { h: "The size, only if it is free" },
      run("count", "TryGetNonEnumeratedCount never walks the source", C`var list = new List<int> { 5, 8, 13 };
var query = list.Where(x => x > 6);

Console.WriteLine(list.TryGetNonEnumeratedCount(out int n) ? $"list: {n}" : "list: unknown");
Console.WriteLine(query.TryGetNonEnumeratedCount(out n) ? $"query: {n}" : "query: unknown without walking it");`),
      { h: "Filter before you sort" },
      run("order", "the same answer, with fewer sort keys worked out", C`var words = new[] { "fig", "banana", "kiwi", "apple", "plum", "pear", "cherry", "date" };
int keys = 0;
string Key(string w) { keys++; return w; }

var late = words.OrderBy(Key).Where(w => w.Length == 4).ToList();
Console.WriteLine($"{string.Join(" ", late)}: {keys} keys");
keys = 0;
var early = words.Where(w => w.Length == 4).OrderBy(Key).ToList();
Console.WriteLine($"{string.Join(" ", early)}: {keys} keys");`),
      { h: "Read once, use many times, and still be lazy" },
      run("replay", "Replay keeps what it has read and only goes further when asked", C`var meter = new Meter(1000);
var items = new Replay<int>(meter.Items());

Console.WriteLine($"{items.Take(3).Sum()} · read {meter.Read}");
Console.WriteLine($"{items.Take(3).Max()} · read {meter.Read}");
Console.WriteLine($"{items.First(x => x > 4)} · read {meter.Read}");
Console.WriteLine($"walks of the source: {meter.Walks}");

class Replay<T>(IEnumerable<T> source) : IEnumerable<T>
{
    private readonly List<T> held = new();
    private readonly IEnumerator<T> walk = source.GetEnumerator();

    public IEnumerator<T> GetEnumerator()
    {
        for (int i = 0; ; i++)
        {
            if (i == held.Count)
            {
                if (!walk.MoveNext()) yield break;
                held.Add(walk.Current);
            }
            yield return held[i];
        }
    }
    System.Collections.IEnumerator System.Collections.IEnumerable.GetEnumerator() => GetEnumerator();
}` + METER),
      { ul: [
        "`ToList()` reads everything at once. `Replay` reads as far as the furthest caller has gone.",
        "It keeps one walk of the source open, so a finished version would dispose it. It is also not safe for two threads."
      ] },
      { h: "The same idea for one value: Lazy<T>" },
      run("lazy", "worked out on first use, then kept", C`var report = new Lazy<string>(() =>
{
    Console.WriteLine("(building the report)");
    return "42 pages";
});
Console.WriteLine($"built yet? {report.IsValueCreated}");
Console.WriteLine(report.Value);
Console.WriteLine(report.Value);`),
      page("Under the hood"),
      { ul: [ "Each operator is an iterator (D1.1) that holds the one before it. Asking the last for an item makes it ask the one inside, and so on down to the source." ] },
      run("pull", "a request goes in, an item comes out, one at a time", C`IEnumerable<int> source = new[] { 1, 2 };
var chain = Stage("outer", Stage("inner", source));
foreach (int x in chain) Console.WriteLine($"   the loop gets {x}");

static IEnumerable<int> Stage(string name, IEnumerable<int> before)
{
    Console.WriteLine($"{name}: asked");
    foreach (int x in before)
    {
        Console.WriteLine($"{name}: passing on {x}");
        yield return x;
        Console.WriteLine($"{name}: asked again");
    }
    Console.WriteLine($"{name}: no more");
}`),
      { h: "The library takes short cuts" },
      run("shortcuts", "sometimes your lambda is not called at all", C`var list = new List<int> { 5, 3, 9, 1 };
int calls = 0;

int size = list.OrderBy(x => { calls++; return x; }).Count();
Console.WriteLine($"OrderBy then Count: {size}, {calls} keys");

calls = 0;
int fourth = list.Select(x => { calls++; return x * 2; }).Skip(3).First();
Console.WriteLine($"Select then Skip(3): {fourth}, {calls} call(s)");`),
      { ul: [
        "Sorting does not change how many there are, so `Count()` asks the list. `Skip(3)` on a list goes straight to index 3.",
        "This is how .NET 10 behaves. It has changed between versions and may change again: the **answer** is promised, the number of calls is not."
      ] },
      page("Pitfalls"),
      { h: "A query has no index — CS0021" },
      run("pit-index", "an IEnumerable<int> can only be walked", C`var big = new[] { 5, 12, 30 }.Where(x => x > 10);
Console.WriteLine(big[0]);`),
      "Use `First()` or `ElementAt(0)` for one item, and `ToList()` first if you need several. For the same reason `List<int> big = …Where(…);` is CS0266: a query is not a list.",
      { h: "The file is closed before the query runs — ObjectDisposedException" },
      run("pit-closed", "the using ends when the method returns; the query has not started", C`foreach (string line in LongLines("ox\nzebra\nhorse")) Console.WriteLine(line);

static IEnumerable<string> LongLines(string text)
{
    using var reader = new StringReader(text);
    return Lines(reader).Where(l => l.Length > 3);
}

static IEnumerable<string> Lines(TextReader reader)
{
    while (reader.ReadLine() is string line) yield return line;
}`),
      "Two ways out. End with `.ToList()` inside the `using`, or make `LongLines` an iterator itself (`foreach … yield return`), so that the `using` stays open until the walk ends.",
      { h: "New objects on every walk" },
      run("pit-objects", "the marks were given to players nobody kept", C`var players = new[] { "Ada", "Kai" }.Select(name => new Player(name));
foreach (var p in players) p.Score = 10;
Console.WriteLine(players.Sum(p => p.Score));

class Player(string name)
{
    public string Name => name;
    public int Score;
}`),
      "`Select` makes two new players for the loop and two more for `Sum`. A query that creates objects should end in `ToList()`.",
      { h: "try around the wrong line — DivideByZeroException" },
      run("pit-try", "nothing goes wrong inside this try", C`IEnumerable<int> shares = new int[0];
try
{
    shares = new[] { 4, 0 }.Select(people => 100 / people);
}
catch (DivideByZeroException)
{
    Console.WriteLine("handled");
}
foreach (int s in shares) Console.WriteLine(s);`),
      "The division happens in the `foreach`. Put the `try` around the enumeration, or force the query inside it with `ToList()`.",
      page("Choosing"),
      { table: { head: ["You need", "Use"], rows: [
        ["one pass over the items", "the query as it is"],
        ["several passes, a count or an index", "`ToList()` once, then the list"],
        ["to look someone up many times", "`ToDictionary()` or `ToLookup()` once"],
        ["several passes over something slow, and maybe not all of it", "a caching sequence such as `Replay`"],
        ["one expensive value that may not be needed", "`Lazy<T>`"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 9.10 deferred execution; D1.1 what `MoveNext` and `Dispose` do; 6.4 `using` and `finally`.",
        "**Next:** D1.14 builds these operators; T1.13 a database query is deferred too, and each walk is another trip to the database.",
        "**AQA:** 4.12 functional programming: `map` and `filter`, with the order of evaluation made visible."
      ] },
      page("Good practice"),
      { ul: [
        "Return `IReadOnlyList<T>` when the work is done, and `IEnumerable<T>` when it is still to do. The type then tells the caller.",
        "Filter first, sort late, `Take` before anything costly.",
        "Keep lambdas free of side effects. The ones here count only so that you can see."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Three answers, one walk*, *Label only what is shown* and *Your own replay*." ] },
      page("Quick reference"),
      run("qr", "streaming, buffering, and a snapshot", C`var meter = new Meter(100);
var query = meter.Items().Where(x => x % 2 == 0);
Console.WriteLine($"{query.First()} read {meter.Read}");
var held = query.ToList();
Console.WriteLine($"{held.Count} {held[^1]} walks {meter.Walks}");` + METER),
      { ul: [
        "Streams: `Where`, `Select`, `Take`, `Skip`, `Distinct`. Buffers: `OrderBy`, `GroupBy`, `Reverse`.",
        "Every ending (`Count`, `foreach`, `First`) is another walk.",
        "Errors and closed files show up at the walk.",
        "`ToList()` keeps the items · `Lazy<T>` keeps one value · `TryGetNonEnumeratedCount` never walks."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0021", "`[ ]` used on a query", "Pitfalls"],
        ["CS0266", "a query assigned to a `List<T>`: add `.ToList()`", "Pitfalls"],
        ["ObjectDisposedException", "the source was closed before the query ran", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var q = new[] { 1, 2, 3, 4 }
    .Where(x => { Console.Write($"w{x} "); return x % 2 == 0; })
    .Select(x => { Console.Write($"s{x} "); return x * 10; });
Console.WriteLine(q.First());`, why: "1 is tested and dropped; 2 is tested, selected and handed out, and First stops there.", concepts: ["streaming-buffering"] },
        { id: "p2", src: C`int walks = 0;
var q = Source().Where(x => x > 1);
if (q.Any()) Console.Write(q.Count() + " ");
foreach (int x in q) Console.Write(x + " ");
Console.WriteLine($"walks {walks}");

IEnumerable<int> Source() { walks++; yield return 1; yield return 2; yield return 3; }`, why: "Any, Count and the foreach each start the source again: three walks.", concepts: ["re-enumeration"] },
        { id: "p3", src: C`var queue = new Queue<int>(new[] { 7, 8, 9 });
var q = Drain(queue);
Console.WriteLine($"{q.Take(1).Sum()} {q.Count()} {q.Count()}");

static IEnumerable<int> Drain(Queue<int> q) { while (q.Count > 0) yield return q.Dequeue(); }`, why: "Each walk uses up the queue: the first takes 7, the second the other two, and nothing is left for the third.", concepts: ["one-shot"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so the source is walked only once.", src: C`int walks = 0;
var held = Source().Select(x => x * 2).@@;
int total = held.Sum() + held.Max();
Console.WriteLine($"{total} after {walks} walk");

IEnumerable<int> Source() { walks++; yield return 3; yield return 4; }`, out: "22 after 1 walk", answer: "ToList()", concepts: ["re-enumeration"] },
        { id: "f2", q: "Fill the gap so the lines are read before the reader closes.", src: C`foreach (string s in Shout("hey\nyou")) Console.WriteLine(s);

static IEnumerable<string> Shout(string text)
{
    using var reader = new StringReader(text);
    return Lines(reader).Select(l => l.ToUpper()).@@;
}

static IEnumerable<string> Lines(TextReader r) { while (r.ReadLine() is string s) yield return s; }`, out: "HEY\nYOU", answer: "ToList()", concepts: ["deferred-lifetime"] }
      ],
      bug: [
        { id: "b1", q: "Every account gets 5, so the total should be 15.", src: C`var accounts = Enumerable.Range(1, 3).Select(id => new Account(id));
foreach (var a in accounts) a.Balance += 5;
Console.WriteLine(accounts.Sum(a => a.Balance));

class Account(int id) { public int Id => id; public int Balance; }`, out: "15", fixedText: "prints 15", why: "The query makes new accounts on each walk. Add .ToList() so that the loop and the sum see the same three.", concepts: ["re-enumeration"] },
        { id: "b2", q: "It should count the lines and then print them: 2, tea, milk.", src: C`var lines = ReadLines(new StringReader("tea\nmilk"));
Console.WriteLine(lines.Count());
foreach (string l in lines) Console.WriteLine(l);

static IEnumerable<string> ReadLines(TextReader r) { while (r.ReadLine() is string s) yield return s; }`, out: "2\ntea\nmilk", fixedText: "prints tea and milk", why: "Count reads the reader to its end and it does not go back. Hold the lines once: ReadLines(…).ToList().", concepts: ["one-shot"] }
      ]
    },
    flashcards: [
      ["What is a streaming operator?", "One that hands out items as it reads them, such as Where, Select and Take."],
      ["Which common LINQ operators must read the whole source before their first item?", "OrderBy, ThenBy, Reverse and GroupBy: they buffer."],
      ["In Where(…).Select(…), is everything filtered before anything is projected?", "No: each item goes through the whole chain before the next is read."],
      ["`q.Any()`, then `q.Count()`, then a foreach over q: how many walks of the source?", "Three. Nothing is remembered between walks."],
      ["When does an exception inside a Select lambda appear?", "When the query is enumerated, so the try must be around that."],
      ["Why can a query returned from inside a `using` block fail?", "The source is disposed when the method returns, before the query has run."],
      ["What is wrong with changing objects made by a deferred Select?", "Each walk makes new objects, so the changes are lost. Use ToList first."],
      ["What does TryGetNonEnumeratedCount do?", "Gives the count if it can be had without walking the source; otherwise answers false."],
      ["What does Lazy<T> do?", "Runs its function the first time Value is read, then keeps the result."]
    ],
    quiz: [
      { q: "A source has 1,000 items. How many does `source.OrderBy(x => x).Take(1).ToList()` read?", opts: ["1", "2", "about 10", "1,000"], ans: 3, why: "OrderBy buffers: it must see every item before it can hand out the smallest." },
      { q: "`source.Where(Test).Take(2)`. Which statement is right?", opts: ["Test runs on every item, then two are taken", "Test runs until two items have passed", "Test runs on exactly two items", "Test never runs, because Take skips it"], ans: 1, why: "Both stream, so testing stops as soon as the second match has been handed out." },
      { q: "A method takes `IEnumerable<int> xs` and needs the maximum and the average. What is safest?", opts: ["call xs.Max() and then xs.Average()", "cast xs to List<int> and use the list", "hold xs.ToList() and use the list", "sort xs with OrderBy and use it twice"], ans: 2, why: "The caller may have passed a slow or one-shot query; ToList walks it once. A cast fails unless it really is a List." },
      { q: "`endless.Reverse().First()` on a sequence that never ends…", opts: ["gives the last item", "never returns", "gives the first item", "is a compile error"], ans: 1, why: "Reverse must read to the end before it has a first item, and there is no end." },
      { q: "Which of these is part of the contract, whatever the .NET version?", opts: ["how many times a selector is called", "that Count() always calls the selector", "which items the query gives, and in what order", "that Last() reads every item"], ans: 2, why: "The results are promised; the library may skip calls it does not need." }
    ]
  });
  K.add({ tasks: {
    "D1.2-once": { lesson: "D1.2", title: "Three answers, one walk", tier: "core", minutes: 15, concepts: ["re-enumeration"],
      statement: ["Write `Summary(IEnumerable<int> xs)`, which returns a tuple `(int Min, int Max, double Average)` and walks `xs` **once**. The starter's `Watched` source counts its walks: call `Summary(Watched())`.", "Read one line of whole numbers (at least one). Print `MIN MAX AVERAGE`, the average with one decimal place, then `walks W`."],
      starter: C`int walks = 0;
int[] numbers = (Console.ReadLine() ?? "0").Split(' ').Select(int.Parse).ToArray();

IEnumerable<int> Watched()
{
    walks++;
    foreach (int n in numbers) yield return n;
}
`,
      examples: [{ stdin: "4 9 2 5", out: "2 9 5.0\nwalks 1" }],
      hidden: [{ stdin: "7", out: "7 7 7.0\nwalks 1" }, { stdin: "-3 0 -8 1", out: "-8 1 -2.5\nwalks 1" }],
      rules: [uses(/Summary\s*\(\s*IEnumerable<\s*int\s*>/, "Write Summary(IEnumerable<int> xs)."), uses(/Summary\s*\(\s*Watched\s*\(\s*\)/, "Call it as Summary(Watched()).", "watched")],
      hints: ["The simple way: var held = xs.ToList(); then held.Min(), held.Max() and held.Average().", "The other way: one foreach that keeps a smallest, a largest, a total and a count.", "var (min, max, average) = Summary(Watched()); Console.WriteLine($\"{min} {max} {average:F1}\");"],
      answer: C`int walks = 0;
int[] numbers = (Console.ReadLine() ?? "0").Split(' ').Select(int.Parse).ToArray();
var (min, max, average) = Summary(Watched());
Console.WriteLine($"{min} {max} {average:F1}");
Console.WriteLine($"walks {walks}");

IEnumerable<int> Watched()
{
    walks++;
    foreach (int n in numbers) yield return n;
}

static (int Min, int Max, double Average) Summary(IEnumerable<int> xs)
{
    var held = xs.ToList();
    return (held.Min(), held.Max(), held.Average());
}` },
    "D1.2-labels": { lesson: "D1.2", title: "Label only what is shown", tier: "core", minutes: 15, concepts: ["streaming-buffering"],
      statement: ["Each line is `NAME PRICE STOCK`. Making a label is expensive: the starter's `Label` counts how often it is called.", "With one LINQ chain, print the labels of the three cheapest items that are in stock (STOCK above 0), cheapest first. Then print `labels made: N`. Call `Label` only for the lines you print."],
      starter: C`int made = 0;
string Label(string name, int price) { made++; return $"{name.ToUpper()} at {price}p"; }

var items = new List<(string Name, int Price, int Stock)>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    items.Add((p[0], int.Parse(p[1]), int.Parse(p[2])));
}
`,
      examples: [{ stdin: "tea 120 4\ncake 250 1\nmilk 80 0\nscone 150 9\njuice 180 2", out: "TEA at 120p\nSCONE at 150p\nJUICE at 180p\nlabels made: 3" }],
      hidden: [{ stdin: "tea 120 0\ncake 90 2", out: "CAKE at 90p\nlabels made: 1" }, { stdin: "a 1 0", out: "labels made: 0" }],
      rules: [uses(/\.Where\s*\([\s\S]*\.OrderBy\s*\([\s\S]*\.Take\s*\(\s*3\s*\)[\s\S]*Label\s*\(/, "Filter, sort, take three, and only then call Label."), uses(/\.Select\s*\(/, "Make the labels with Select.", "select")],
      hints: ["Order the steps by what they save: Where first, then OrderBy, then Take(3).", "Select comes last, so that Label sees at most three items.", "Walk the query once: one foreach, or string.Join. A second walk would make the labels again."],
      answer: C`int made = 0;
string Label(string name, int price) { made++; return $"{name.ToUpper()} at {price}p"; }

var items = new List<(string Name, int Price, int Stock)>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    items.Add((p[0], int.Parse(p[1]), int.Parse(p[2])));
}
var labels = items
    .Where(i => i.Stock > 0)
    .OrderBy(i => i.Price)
    .Take(3)
    .Select(i => Label(i.Name, i.Price));
foreach (string label in labels) Console.WriteLine(label);
Console.WriteLine($"labels made: {made}");` },
    "D1.2-replay": { lesson: "D1.2", title: "Your own replay", tier: "stretch", minutes: 30, concepts: ["one-shot", "re-enumeration"],
      statement: ["The starter's `Lines` reads its reader once and cannot go back. Write a class `Replay<T>` that implements `IEnumerable<T>`: it takes a sequence, walks it **once**, keeps each item it has read, and lets callers walk it as often as they like. It must read no further than it has been asked to, so it moves the source's enumerator itself.", "The first line is a list of counts. For each count n print the first n of the remaining lines, joined by commas (`-` when there are none), then ` | read R`, where R is how many lines have been read so far."],
      starter: C`int read = 0;
int[] counts = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();

IEnumerable<string> Lines()
{
    while (Console.ReadLine() is string line && line != "") { read++; yield return line; }
}
`,
      examples: [{ stdin: "2 1 3\nred\ngreen\nblue\nblack", out: "red,green | read 2\nred | read 2\nred,green,blue | read 3" }],
      hidden: [{ stdin: "5 5\na\nb", out: "a,b | read 2\na,b | read 2" }, { stdin: "0 1\nx\ny", out: "- | read 0\nx | read 1" }, { stdin: "3", out: "- | read 0" }],
      rules: [uses(/class\s+Replay\s*<\s*T\s*>/, "Write class Replay<T>."), uses(/IEnumerable<\s*T\s*>\s*(\r?\n|\{|where)/, "Replay<T> implements IEnumerable<T>.", "iface"), uses(/MoveNext\s*\(/, "Move the source's enumerator yourself, one item at a time.", "move")],
      hints: ["Fields: a List<T> held, and an IEnumerator<T> walk = source.GetEnumerator().", "GetEnumerator is an iterator: for (int i = 0; ; i++) { if (i == held.Count) { if (!walk.MoveNext()) yield break; held.Add(walk.Current); } yield return held[i]; }", "It also needs System.Collections.IEnumerator System.Collections.IEnumerable.GetEnumerator() => GetEnumerator(); then: string text = string.Join(\",\", replay.Take(n));"],
      answer: C`int read = 0;
int[] counts = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();
var replay = new Replay<string>(Lines());
foreach (int n in counts)
{
    string text = string.Join(",", replay.Take(n));
    Console.WriteLine($"{(text == "" ? "-" : text)} | read {read}");
}

IEnumerable<string> Lines()
{
    while (Console.ReadLine() is string line && line != "") { read++; yield return line; }
}

class Replay<T>(IEnumerable<T> source) : IEnumerable<T>
{
    private readonly List<T> held = new();
    private readonly IEnumerator<T> walk = source.GetEnumerator();

    public IEnumerator<T> GetEnumerator()
    {
        for (int i = 0; ; i++)
        {
            if (i == held.Count)
            {
                if (!walk.MoveNext()) yield break;
                held.Add(walk.Current);
            }
            yield return held[i];
        }
    }

    System.Collections.IEnumerator System.Collections.IEnumerable.GetEnumerator() => GetEnumerator();
}` }
  }, cards: {
    "uD12-trace": { title: "In what order do the steps run?", lesson: "D1.2", concepts: ["streaming-buffering"], kind: "predict",
      vary: function (r, n) {
        var xs = [1 + r(9), 1 + r(9), 1 + r(9)], k = 1 + r(5), op = ["", ".OrderBy(x => x)", ".Reverse()"][n % 3], take = 1 + r(2);
        return { prompt: "What does this print?", label: op ? "a buffering step in the middle" : "streaming steps only", params: [],
          src: "IEnumerable<int> xs = new[] { " + xs.join(", ") + " };\nvar q = xs\n    .Select(x => { Console.Write($\"a{x} \"); return x + " + k + "; })" + (op ? "\n    " + op : "") + "\n    .Select(x => { Console.Write($\"b{x} \"); return x; });\nforeach (int x in q.Take(" + take + ")) Console.Write($\"[{x}] \");\nConsole.WriteLine();",
          hint: "Streaming steps pass one item along at a time. OrderBy and Reverse read everything before them first." };
      } },
    "uD12-walks": { title: "How many walks?", lesson: "D1.2", concepts: ["re-enumeration"], kind: "predict",
      vary: function (r, n) {
        var hold = n % 2 === 0, uses = [];
        var pool = ["total += q.Count();", "total += q.First();", "total += q.Max();", "foreach (int x in q) total += x;", "if (q.Any()) total++;"];
        var c = 2 + r(2);
        while (uses.length < c) { var u = pool[r(pool.length)]; if (uses.indexOf(u) < 0) uses.push(u); }
        var a = 1 + r(5), b = 6 + r(4);
        return { prompt: "What does this print?", label: hold ? "a query held with ToList" : "a query used " + c + " times", params: [],
          src: "int walks = 0, total = 0;\nvar q = Source().Where(x => x > 0)" + (hold ? ".ToList()" : "") + ";\n" + uses.join("\n") + "\nConsole.WriteLine($\"{total} walks {walks}\");\n\nIEnumerable<int> Source() { walks++; yield return " + a + "; yield return " + b + "; }",
          hint: "Each ending of a deferred query starts the source again. A list is walked instead of the source." };
      } },
    "uD12-lifetime": { title: "Is the source still open?", lesson: "D1.2", concepts: ["deferred-lifetime"], kind: "predict",
      vary: function (r, n) {
        var w = [pick(r, ["ant", "bee", "cat"]), pick(r, ["dog", "eel", "fox"])], hold = n % 2 === 0;
        return { prompt: "What does this print?", label: hold ? "read inside the using" : "returned from inside the using", params: [],
          src: "try\n{\n    var lines = Load(\"" + w.join("\\n") + "\");\n    Console.Write(\"loaded \");\n    foreach (string s in lines) Console.Write(s + \" \");\n}\ncatch (ObjectDisposedException) { Console.Write(\"closed\"); }\nConsole.WriteLine();\n\nstatic IEnumerable<string> Load(string text)\n{\n    using var reader = new StringReader(text);\n    return Lines(reader)" + (hold ? ".ToList()" : "") + ";\n}\n\nstatic IEnumerable<string> Lines(TextReader r) { while (r.ReadLine() is string s) yield return s; }",
          hint: "using closes the reader when Load returns. Has anything been read by then?" };
      } },
    "uD12-oneshot": { title: "The second walk", lesson: "D1.2", concepts: ["one-shot"], kind: "predict",
      vary: function (r, n) {
        var c = 3 + r(4), t = 1 + r(2), one = n % 2 === 1;
        return { prompt: "What does this print?", label: one ? "a queue that is used up" : "a list that is not", params: [],
          src: "var queue = new Queue<int>(Enumerable.Range(1, " + c + "));\nvar xs = " + (one ? "Drain(queue)" : "Drain(queue).ToList()") + ";\nConsole.Write(xs.Take(" + t + ").Count() + \" \");\nConsole.Write(xs.Count() + \" \");\nConsole.WriteLine(queue.Count);\n\nstatic IEnumerable<int> Drain(Queue<int> q) { while (q.Count > 0) yield return q.Dequeue(); }",
          hint: "Each walk of Drain takes items out of the queue for good. When does ToList do its walking?" };
      } }
  } });

  /* ================================================================
     D1.3 Extension members, operators and indexers
     ================================================================ */
  K.add({ concepts: {
    "extension-blocks": { name: "Extension blocks", lesson: "D1.3", about: "extension(T x) { … }: properties, methods, static members and operators" },
    "compound-assignment": { name: "+= of your own", lesson: "D1.3", about: "an operator that changes the object instead of making a new one" },
    "conversion-operators": { name: "Conversion operators", lesson: "D1.3", about: "implicit when nothing is lost, explicit when something may be" },
    "indexers": { name: "Indexers", lesson: "D1.3", about: "this[…]: your own square brackets, ^ and .. included" }
  } });
  lesson("D1.3", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "9.6 added **methods** to types you do not own. But `text.WordCount()` wants to be a property, and `string.Rule(20)` wants to be a static method. The `this string s` form can do neither.",
        "8.9 gave a vector its `+`. A type that holds things also wants `basket += item` and `basket[\"tea\"]`, and a temperature wants to be written as `20.5`.",
        "These are all ways to make a type read like a built-in one. **Extension blocks** (new in C# 14), **conversion operators**, **compound operators** and **indexers** do it."
      ] },
      page("Core idea"),
      run("block", "an extension block adds a property, a method and a static method to string", C`string title = "the quiet earth";
Console.WriteLine(title.WordCount);
Console.WriteLine(title.Shorten(9));
Console.WriteLine(string.Rule(9));

static class TextExtensions
{
    extension(string text)
    {
        public int WordCount => text.Split(' ', StringSplitOptions.RemoveEmptyEntries).Length;
        public string Shorten(int max) => text.Length <= max ? text : text[..(max - 1)] + "…";
    }

    extension(string)
    {
        public static string Rule(int width) => new('-', width);
    }
}`),
      { ul: [
        "`extension(string text) { … }` sits in a static class. Everything inside it is added to `string`, and `text` is the value before the dot. It is called the **receiver**.",
        "`WordCount` is a property: no brackets when you read it.",
        "**Static** members are called on the type: `string.Rule(9)`. They have no value to use, so their block can leave out the name: `extension(string)`.",
        "The older `this string s` form still works and means the same thing for methods."
      ] },
      run("indexer", "an indexer is a property called this, with a parameter", C`var week = new Rainfall();
week[0] = 4.5;
week["Wed"] = 12;
week[0] += 1;
Console.WriteLine($"{week["Mon"]} {week[1]} {week["Wed"]}");

class Rainfall
{
    private static readonly string[] Days = { "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun" };
    private readonly double[] mm = new double[7];

    public double this[int day]
    {
        get => mm[day];
        set => mm[day] = value >= 0 ? value : throw new ArgumentOutOfRangeException(nameof(value));
    }

    public double this[string name]
    {
        get => this[Array.IndexOf(Days, name)];
        set => this[Array.IndexOf(Days, name)] = value;
    }
}`),
      { ul: [
        "`public double this[int day] { get …; set …; }` gives the type its square brackets.",
        "A type may have several, told apart by their parameters. This one takes a number or a name.",
        "The setter can check, as any property's can (7.3). `week[0] += 1` is one get and one set."
      ] },
      page("Rules"),
      { table: { head: ["In an extension block", "Allowed?"], rows: [
        ["methods, and properties worked out on the spot", "yes"],
        ["static methods and properties", "yes"],
        ["operators", "yes"],
        ["fields and `{ get; set; }` properties", "no: CS9282. There is nowhere to store the value"],
        ["indexers", "not in C# 14"]
      ] } },
      run("rules", "the type's own members win, and an extension can still be called by its class", C`Console.WriteLine("abc".Length);
Console.WriteLine("abc".Middle);
Console.WriteLine(Extra.get_Middle("abcde"));

static class Extra
{
    extension(string s)
    {
        public int Length => -1;             // never chosen: string has its own
        public char Middle => s[s.Length / 2];
    }
}`),
      { ul: [
        "An extension block goes in a top-level, non-generic, **static** class (CS9283), and only its namespace needs a `using`.",
        "It sees only what any other class would see. It cannot reach private members (CS0122).",
        "**Conversions** are `public static implicit operator B(A a)` or `explicit`. One of the two types must be the one you are writing, and neither may be an interface (CS0552).",
        "**Implicit** runs by itself, so it must never throw or lose anything. **Explicit** needs a cast.",
        "**`+=`** comes free once `+` exists (8.9). From C# 14 a type can also define it directly: `public void operator +=(T x)`, an instance method that **changes** the object.",
        "An indexer may take several parameters of any type. Without a `set` it is read-only (CS0200)."
      ] },
      page("Variations"),
      { h: "A generic block, and one with a constraint" },
      run("generic", "one block for every sequence, one for sequences of numbers", C`using System.Numerics;

Console.WriteLine(new List<string>().IsEmpty);
Console.WriteLine(new[] { 4, 9, 2 }.Spread);
Console.WriteLine(new[] { 0.5, 2.0 }.Spread);

static class SequenceExtensions
{
    extension<T>(IEnumerable<T> xs)
    {
        public bool IsEmpty => !xs.Any();
    }

    extension<T>(IEnumerable<T> xs) where T : INumber<T>
    {
        public T Spread => xs.Max()! - xs.Min()!;
    }
}`),
      { ul: [ "`INumber<T>` is the interface every number type implements. It is what lets the block subtract two values of type `T`." ] },
      { h: "Operators for a type you do not own" },
      run("ext-op", "+ joins two lists; += adds one item", C`var a = new List<int> { 1, 2 };
var both = a + new List<int> { 8, 9 };
a += 3;
Console.WriteLine(string.Join(" ", both));
Console.WriteLine(string.Join(" ", a));

static class ListOperators
{
    extension<T>(List<T> list)
    {
        public static List<T> operator +(List<T> x, List<T> y) => x.Concat(y).ToList();
        public void operator +=(T item) => list.Add(item);
    }
}`),
      { ul: [
        "`+` is static and makes a **new** list. `+=` is an instance operator and changes **this** one.",
        "Possible is not the same as wise. Your readers know what `Add` does; few expect `+=` on a list."
      ] },
      { h: "Conversions: implicit when safe, explicit when not" },
      run("convert", "any fraction can become a Percent; a Percent is not always a whole number", C`Percent half = 0.5;
Percent more = half + 0.25;
int rounded = (int)more;
Console.WriteLine($"{half} {more} {rounded}");

readonly record struct Percent(double Fraction)
{
    public static implicit operator Percent(double fraction) => new(fraction);
    public static explicit operator int(Percent p) => (int)Math.Round(p.Fraction * 100);
    public static Percent operator +(Percent a, Percent b) => new(a.Fraction + b.Fraction);
    public override string ToString() => $"{Fraction * 100:0.#}%";
}`),
      { ul: [ "`half + 0.25` has no `+` for a `Percent` and a `double`. The compiler converts the 0.25 first, because that conversion is implicit." ] },
      { h: "Several parameters: a grid" },
      run("grid", "[column, row], and [\"B2\"] as in a spreadsheet", C`var sheet = new Grid(4, 2) { [0, 0] = '#', ["C2"] = '@' };
Console.WriteLine(sheet);
Console.WriteLine($"C2 holds {sheet[2, 1]}");

class Grid(int width, int height)
{
    private readonly char[] cells = Enumerable.Repeat('.', width * height).ToArray();

    public char this[int x, int y]
    {
        get => cells[y * width + x];
        set => cells[y * width + x] = value;
    }

    public char this[string name]
    {
        get => this[name[0] - 'A', name[1] - '1'];
        set => this[name[0] - 'A', name[1] - '1'] = value;
    }

    public override string ToString() =>
        string.Join("\n", cells.Chunk(width).Select(row => new string(row)));
}`),
      { ul: [ "`new Grid(4, 2) { [0, 0] = '#' }` sets cells while creating, as a `Dictionary` does." ] },
      { h: "Counting from the end, and slices" },
      run("ends", "^1 and 1..3 work once the type has Count, this[int] and Slice", C`var track = new Lap(61, 58, 57, 60);
Console.WriteLine($"last {track[^1]}, first {track[0]}");
Console.WriteLine($"middle {string.Join(" ", track[1..3])}");

class Lap(params int[] seconds)
{
    public int Count => seconds.Length;
    public int this[int i] => seconds[i];
    public int[] Slice(int start, int length) => seconds.AsSpan(start, length).ToArray();
}`),
      { ul: [
        "The compiler turns `track[^1]` into `track[track.Count - 1]`. It needs a `Count` or `Length` and an `int` indexer.",
        "It turns `track[1..3]` into `track.Slice(1, 2)`: a start and a **length**. No interface is involved; the names are enough."
      ] },
      page("Under the hood"),
      { ul: [ "None of this is new to the runtime. The compiler writes ordinary methods with special names, and calls them for you." ] },
      run("names", "what the members are really called", C`using System.Reflection;

foreach (Type t in new[] { typeof(Money), typeof(Extra) })
    foreach (string name in t.GetMethods(BindingFlags.Public | BindingFlags.Static | BindingFlags.Instance | BindingFlags.DeclaredOnly)
                             .Select(m => m.Name).Where(n => n.Contains('_')).Order(StringComparer.Ordinal))
        Console.WriteLine($"{t.Name}: {name}");

class Money(int pence)
{
    public int Pence => pence;
    public static Money operator +(Money a, Money b) => new(a.Pence + b.Pence);
    public static implicit operator Money(int pence) => new(pence);
    public int this[int coin] => pence / coin;
}

static class Extra
{
    extension(Money m) { public bool IsFree => m.Pence == 0; }
}`),
      { ul: [
        "`+` is a static method `op_Addition`, a conversion is `op_Implicit`, and an indexer is a property called `Item`.",
        "An extension property is a static method that takes the receiver. That is why `Extra.get_Middle(\"abcde\")` worked, and why nothing was added to `string`.",
        "So these cost what a method call costs."
      ] },
      page("Pitfalls"),
      { h: "State in an extension — CS9282" },
      run("pit-state", "there is no room in a string for your value", C`Console.WriteLine("tea".Seen);

static class Extra
{
    extension(string s)
    {
        public int Seen { get; set; }
    }
}`),
      "The compiler says *This member is not allowed in an extension block*. Keep the values in a `Dictionary`, or write a type of your own that holds the string.",
      { h: "+= that everyone can see" },
      run("pit-shared", "two names for one basket, and both changed", C`var mine = new Basket();
mine += "tea";
var saved = mine;
mine += "cake";
Console.WriteLine($"mine {mine.Count}, saved {saved.Count}");

string word = "te";
string kept = word;
word += "a";
Console.WriteLine($"word {word}, kept {kept}");

class Basket
{
    private readonly List<string> items = new();
    public int Count => items.Count;
    public void operator +=(string item) => items.Add(item);
}`),
      "With a string or a number, `x += y` gives `x` a new value and leaves every copy alone. An instance `+=` changes the shared object. Use it only for types that people already expect to change.",
      { h: "Changing a struct through an indexer — CS1612" },
      run("pit-copy", "the indexer hands back a copy", C`var path = new Route();
path[0].X = 5;
Console.WriteLine(path[0].X);

struct Point { public int X, Y; }
class Route
{
    private readonly Point[] points = new Point[3];
    public Point this[int i] => points[i];
}`),
      "The compiler refuses to change a copy that is about to be thrown away. Give the indexer a `set` and assign a whole new `Point`, or return a reference: `public ref Point this[int i] => ref points[i];`.",
      { h: "An implicit conversion that loses something" },
      run("pit-lossy", "a wrong total, and no warning", C`Pounds a = 2.60m, b = 2.60m;
Console.WriteLine($"{(a + b).Whole} pounds");

readonly record struct Pounds(int Whole)
{
    public static implicit operator Pounds(decimal exact) => new((int)Math.Round(exact));
    public static Pounds operator +(Pounds a, Pounds b) => new(a.Whole + b.Whole);
}`),
      "£5.20 became 6. The conversion should be `explicit`, so that whoever loses the pence has to ask for it.",
      page("Choosing"),
      { table: { head: ["Write", "When"], rows: [
        ["a normal member", "the type is yours. Extensions are for types you cannot edit"],
        ["an extension property", "it is quick, has no side effects and reads as a fact: `list.IsEmpty`"],
        ["an operator", "the symbol already has that meaning in the subject: money, vectors, dates"],
        ["an indexer", "the type is a collection, or a table with an obvious key"],
        ["a named method", "everything else. `basket.Add(item)` needs no explaining"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 9.6 extension methods; 8.9 operators on a struct; 7.3 properties; 4.6 grids.",
        "**Next:** D1.6 `ref` returns and copies of structs; D1.10 `INumber<T>` and other constraints; D1.11 reading member names by reflection.",
        "**AQA:** 4.2.1.2 arrays: a two-dimensional table kept in one row of cells, `y * width + x`."
      ] },
      page("Good practice"),
      { ul: [
        "One static class for each extended type, named after it: `StringExtensions`.",
        "Make a conversion implicit only if it can neither fail nor lose anything. If in doubt, make it explicit.",
        "An indexer should be quick and should throw `ArgumentOutOfRangeException` or `KeyNotFoundException` for a bad key, never return a made-up value."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Properties for text*, *A basket with brackets* and *Degrees that wrap round*." ] },
      page("Quick reference"),
      run("qr", "an extension block, an indexer and a conversion", C`Shelf shelf = new[] { "Dune", "Emma" };
Console.WriteLine($"{shelf[^1]} {shelf.Count} {5.Squared}");

class Shelf(string[] books)
{
    public int Count => books.Length;
    public string this[int i] => books[i];
    public static implicit operator Shelf(string[] books) => new(books);
}

static class IntExtensions { extension(int n) { public int Squared => n * n; } }`),
      { ul: [
        "`extension(T x) { public R Name => …; }` · `extension(T) { public static R Make() => …; }`",
        "`public R this[K key] { get => …; set => …; }`",
        "`public static implicit operator B(A a) => …;` · `explicit` needs a cast.",
        "`public void operator +=(T x)` changes the object; `+` makes a new one."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS9282", "a field, stored property or indexer in an extension block", "Pitfalls"],
        ["CS1612", "changing a struct that an indexer returned", "Pitfalls"],
        ["CS0200", "assigning through an indexer that has no `set`", "Rules"],
        ["CS0266", "an explicit conversion used without its cast", "Rules"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var a = new Score();
var b = a;
a += 10;
b += 5;
Console.WriteLine($"{a.Points} {b.Points}");

class Score
{
    public int Points { get; private set; }
    public void operator +=(int n) => Points += n;
}`, why: "a and b are the same object, and this += changes it in place: 10 and then 5 more.", concepts: ["compound-assignment"] },
        { id: "p2", src: C`var w = new Word("planet");
Console.WriteLine($"{w[^1]}{w[0]} {w[1..4]}");

class Word(string s)
{
    public int Length => s.Length;
    public char this[int i] => s[i];
    public string Slice(int start, int length) => s.Substring(start, length);
}`, why: "^1 is the last letter, t. 1..4 is Slice(1, 3): three letters from index 1.", concepts: ["indexers"] },
        { id: "p3", src: C`Metres a = 1.5;
Metres b = a + 2;
Console.WriteLine((int)b);

readonly record struct Metres(double V)
{
    public static implicit operator Metres(double v) => new(v);
    public static explicit operator int(Metres m) => (int)m.V;
    public static Metres operator +(Metres a, Metres b) => new(a.V + b.V);
}`, why: "The 2 becomes a Metres by the implicit conversion; the explicit one cuts 3.5 to 3.", concepts: ["conversion-operators"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that every int gets an IsEven property.", src: C`Console.WriteLine($"{6.IsEven} {7.IsEven}");

static class IntExtensions
{
    @@
    {
        public bool IsEven => n % 2 == 0;
    }
}`, out: "True False", answer: "extension(int n)", concepts: ["extension-blocks"] },
        { id: "f2", q: "Fill the gap so the seats can be read with square brackets.", src: C`var cinema = new Cinema();
Console.WriteLine(cinema['B', 7]);

class Cinema
{
    public string @@[char row, int number] => $"row {row}, seat {number}";
}`, out: "row B, seat 7", answer: "this", concepts: ["indexers"] }
      ],
      bug: [
        { id: "b1", q: "Seat names run from A1. The program should print X at B1: .X. on the first row.", src: C`var row = new Row(3);
row["B1"] = 'X';
Console.WriteLine(row);

class Row(int width)
{
    private readonly char[] cells = new string('.', width).ToCharArray();
    public char this[string name]
    {
        get => cells[name[1] - '1'];
        set => cells[name[1] - '1'] = value;
    }
    public override string ToString() => new(cells);
}`, out: ".X.", fixedText: "prints .X.", why: "The column is the letter. Use name[0] - 'A'; name[1] is the row number.", concepts: ["indexers"] },
        { id: "b2", q: "Adding to a copy must not change the original: it should print 1 2.", src: C`var first = new Bag(1);
var second = first;
second += 1;
Console.WriteLine($"{first.Count} {second.Count}");

record Bag(int Start)
{
    public int Count { get; private set; } = Start;
    public void operator +=(int n) => Count += n;
}`, out: "1 2", fixedText: "prints 1 2", why: "The instance += changes the one object both names share. Write public static Bag operator +(Bag b, int n) => new(b.Count + n) instead; += then makes a new Bag.", concepts: ["compound-assignment"] }
      ]
    },
    flashcards: [
      ["What can an extension block add that a `this` method cannot?", "Properties, static members and operators."],
      ["In `extension(string text) { … }`, what is `text`?", "The receiver: the value before the dot."],
      ["How do you add a static method to `string`?", "Put it in an extension block. The receiver needs no name: extension(string) { public static … }."],
      ["Why can an extension not have a field or an auto-property?", "Nothing is added to the object, so there is nowhere to store a value (CS9282)."],
      ["When may a conversion be implicit?", "When it can never throw and never loses anything. Otherwise make it explicit."],
      ["How is an indexer declared?", "`public R this[K key] { get => …; set => …; }`"],
      ["What must a type have before `x[^1]` works?", "A Count or Length property and an indexer that takes an int."],
      ["What does `x[1..3]` call on a type of your own?", "Slice(1, 2): a start and a length."],
      ["How does an instance `operator +=` differ from the += that comes with `+`?", "It changes the object itself, so every variable that refers to it sees the change."]
    ],
    quiz: [
      { q: "You want `DateTime.NextFriday()`, called on the type. Which form can do it?", opts: ["a method with this DateTime d", "an extension block without a receiver name", "a class derived from DateTime", "a partial struct DateTime in your project"], ans: 1, why: "A static extension member goes in extension(DateTime) { … }; the older form only extends values." },
      { q: "A type of yours defines only `operator +`. What does `x += y` do?", opts: ["it is a compile error", "it changes the object x refers to", "it stores the result of x + y in x", "it calls + twice"], ans: 2, why: "Without an operator += the compiler writes x = x + y, so x refers to a new value." },
      { q: "Which conversion should be **explicit**?", opts: ["int to a BigNumber type", "double to a Celsius type", "Celsius to a whole number", "string to a Name wrapper that accepts any text"], ans: 2, why: "Going to a whole number loses the fraction, so the caller should have to write the cast." },
      { q: "`grid[2, 3] = 'x';` gives CS0200. What is missing?", opts: ["a set in the indexer", "a second indexer", "a Count property", "the ref keyword"], ans: 0, why: "An indexer with only a get is read-only." },
      { q: "Both `string` and your extension block have a `Length`. What does `text.Length` use?", opts: ["the extension, because it is closer", "it is ambiguous, so it does not compile", "string's own", "whichever using comes last"], ans: 2, why: "A type's own members are always tried first; extensions only fill gaps." }
    ]
  });
  K.add({ tasks: {
    "D1.3-text": { lesson: "D1.3", title: "Properties for text", tier: "core", minutes: 15, concepts: ["extension-blocks"],
      statement: ["Write one static class with extension blocks that give `string` a property `Vowels` (how many of a, e, i, o, u it has, in either case), a property `Backwards` (the text reversed), and a **static** method `string.Banner(string text)` that returns the text between two stars: `*text*`.", "Read lines until a blank line or the end. For each, print the banner of the line, its vowels and the line backwards, separated by spaces."],
      starter: C`string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
}
`,
      examples: [{ stdin: "Oasis\nrhythm", out: "*Oasis* 3 sisaO\n*rhythm* 0 mhtyhr" }],
      hidden: [{ stdin: "AEIOU x", out: "*AEIOU x* 5 x UOIEA" }, { stdin: "a", out: "*a* 1 a" }],
      rules: [uses(/extension\s*\(\s*string\s+\w+\s*\)/, "Use a block with a receiver: extension(string s)."), uses(/\.Vowels\b(?!\s*\()/, "Vowels is a property: no brackets.", "property"), uses(/string\.Banner\s*\(/, "Call it on the type: string.Banner(line).", "banner")],
      hints: ["static class TextExtensions { extension(string s) { public int Vowels => … } extension(string) { public static string Banner(string text) => $\"*{text}*\"; } }", "Vowels: s.Count(c => \"aeiouAEIOU\".Contains(c)).", "Backwards: new string(s.Reverse().ToArray())."],
      answer: C`string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    Console.WriteLine($"{string.Banner(line)} {line.Vowels} {line.Backwards}");
}

static class TextExtensions
{
    extension(string s)
    {
        public int Vowels => s.Count(c => "aeiouAEIOU".Contains(c));
        public string Backwards => new(s.Reverse().ToArray());
    }

    extension(string)
    {
        public static string Banner(string text) => $"*{text}*";
    }
}` },
    "D1.3-basket": { lesson: "D1.3", title: "A basket with brackets", tier: "core", minutes: 20, concepts: ["indexers", "compound-assignment"],
      statement: ["Write a class `Basket`. `basket += \"tea\"` adds one tea to **that** basket (an instance `operator +=`). `basket[\"tea\"]` reads how many there are (0 for a name never added). `basket[\"tea\"] = 5` sets the number, 0 removes the item, and a negative number throws `ArgumentOutOfRangeException`. `Count` is the number of **different** items.", "Read commands until the end: `add NAME`, `set NAME N` (print `refused` if it throws) and `show NAME` (print `NAME: N, different D`)."],
      starter: C`var basket = new Basket();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
}

class Basket
{
}
`,
      examples: [{ stdin: "add tea\nadd tea\nadd milk\nshow tea\nset milk 0\nshow milk\nset tea -1\nshow tea", out: "tea: 2, different 2\nmilk: 0, different 1\nrefused\ntea: 2, different 1" }],
      hidden: [{ stdin: "show cake\nset cake 7\nadd cake\nshow cake", out: "cake: 0, different 0\ncake: 8, different 1" }, { stdin: "set a 0\nshow a", out: "a: 0, different 0" }],
      rules: [uses(/operator\s*\+=\s*\(\s*string/, "Define public void operator +=(string item)."), uses(/int\s+this\s*\[\s*string/, "Define an indexer: public int this[string name].", "indexer"), uses(/basket\s*\+=/, "Add with basket += …", "plus")],
      hints: ["Keep a private Dictionary<string, int>. The getter: counts.GetValueOrDefault(name).", "The setter: throw if value < 0; if value == 0, counts.Remove(name); otherwise counts[name] = value.", "public void operator +=(string item) => this[item]++; uses the indexer's own get and set."],
      answer: C`var basket = new Basket();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    if (p[0] == "add") basket += p[1];
    else if (p[0] == "show") Console.WriteLine($"{p[1]}: {basket[p[1]]}, different {basket.Count}");
    else
    {
        try { basket[p[1]] = int.Parse(p[2]); }
        catch (ArgumentOutOfRangeException) { Console.WriteLine("refused"); }
    }
}

class Basket
{
    private readonly Dictionary<string, int> counts = new();

    public int Count => counts.Count;

    public int this[string name]
    {
        get => counts.GetValueOrDefault(name);
        set
        {
            ArgumentOutOfRangeException.ThrowIfNegative(value);
            if (value == 0) counts.Remove(name);
            else counts[name] = value;
        }
    }

    public void operator +=(string item) => this[item]++;
}` },
    "D1.3-angle": { lesson: "D1.3", title: "Degrees that wrap round", tier: "core", minutes: 20, concepts: ["conversion-operators"],
      statement: ["Write `readonly record struct Angle` that always holds 0 to 359 degrees. Any whole number becomes an `Angle` **implicitly**, wrapped round: 370 is 10, and -90 is 270. An `Angle` becomes an `int` only with a cast. `+` and `-` work on angles, and so on an angle and a number.", "Read a starting heading, then one line of turns (whole numbers, negative for left). Print the heading after each turn, separated by spaces, then `facing N`, `E`, `S` or `W`: the nearest of 0, 90, 180 and 270 (45 counts as E, 135 as S, 225 as W, 315 as N)."],
      starter: C`Angle heading = int.Parse(Console.ReadLine() ?? "0");
int[] turns = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();
`,
      examples: [{ stdin: "350\n20 -30 180", out: "10 340 160\nfacing S" }],
      hidden: [{ stdin: "-90\n0", out: "270\nfacing W" }, { stdin: "0\n45 270", out: "45 315\nfacing N" }, { stdin: "0\n-1000", out: "80\nfacing E" }],
      rules: [uses(/implicit\s+operator\s+Angle\s*\(\s*int/, "Define implicit operator Angle(int …)."), uses(/explicit\s+operator\s+int\s*\(\s*Angle/, "Define explicit operator int(Angle …).", "explicit"), uses(/operator\s*\+\s*\(\s*Angle/, "Define + for two angles.", "plus"), uses(/operator\s*-\s*\(\s*Angle/, "Define - for two angles.", "minus")],
      hints: ["Wrapping: ((d % 360) + 360) % 360. In C# -90 % 360 is -90, so the + 360 is needed.", "public static implicit operator Angle(int d) => new(((d % 360) + 360) % 360); then + can be (Angle)(a.Degrees + b.Degrees).", "Facing: \"NESW\"[(int)(heading + 45) / 90]. Adding 45 first makes each quarter start at its boundary."],
      answer: C`Angle heading = int.Parse(Console.ReadLine() ?? "0");
int[] turns = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();
var seen = new List<int>();
foreach (int turn in turns)
{
    heading += turn;
    seen.Add((int)heading);
}
Console.WriteLine(string.Join(" ", seen));
Console.WriteLine($"facing {"NESW"[(int)(heading + 45) / 90]}");

readonly record struct Angle
{
    public int Degrees { get; }
    private Angle(int degrees) => Degrees = ((degrees % 360) + 360) % 360;

    public static implicit operator Angle(int degrees) => new(degrees);
    public static explicit operator int(Angle a) => a.Degrees;
    public static Angle operator +(Angle a, Angle b) => new(a.Degrees + b.Degrees);
    public static Angle operator -(Angle a, Angle b) => new(a.Degrees - b.Degrees);
}` }
  }, cards: {
    "uD13-block": { title: "Write an extension property", lesson: "D1.3", concepts: ["extension-blocks"], kind: "write",
      vary: function (r, n) {
        var v = [
          { t: "int", name: "Digits", say: "how many digits it has (the numbers read are 0 or more)", body: "n.ToString().Length", f: function (x) { return String(x).length; } },
          { t: "int", name: "Halved", say: "half of it, rounded down (the numbers read are 0 or more)", body: "n / 2", f: function (x) { return Math.floor(x / 2); } },
          { t: "int", name: "LastDigit", say: "its last digit (the numbers read are 0 or more)", body: "n % 10", f: function (x) { return x % 10; } }
        ][n % 3];
        var xs = [r(9), 10 + r(90), 100 + r(9000)];
        var starter = "int n = int.Parse(Console.ReadLine() ?? \"0\");\nConsole.WriteLine(n." + v.name + ");\n";
        return { prompt: "Give every `int` a property `" + v.name + "`: " + v.say + ". Use an extension block. The starter prints it.", label: "int." + v.name, params: [v.name], starter: starter,
          cases: xs.map(function (x) { return { stdin: String(x), out: String(v.f(x)) }; }),
          rules: [{ id: "block", test: function (s) { return /extension\s*\(\s*int\s+\w+\s*\)/.test(s); }, msg: "Use an extension block: extension(int n) { … }." }],
          hint: "static class E { extension(int n) { public int " + v.name + " => …; } }",
          answer: starter + "\nstatic class IntExtensions\n{\n    extension(int n)\n    {\n        public int " + v.name + " => " + v.body + ";\n    }\n}" };
      } },
    "uD13-compound": { title: "New object or the same one?", lesson: "D1.3", concepts: ["compound-assignment"], kind: "predict",
      vary: function (r, n) {
        var a = 1 + r(9), d = 1 + r(9), e = 1 + r(9), inst = n % 2 === 0;
        return { prompt: "What does this print?", label: inst ? "an instance +=" : "+= made from +", params: [],
          src: "var a = new Pot(" + a + ");\nvar b = a;\na += " + d + ";\nb += " + e + ";\nConsole.WriteLine($\"{a.Coins} {b.Coins} {ReferenceEquals(a, b)}\");\n\nclass Pot(int coins)\n{\n    public int Coins { get; private set; } = coins;\n" + (inst ? "    public void operator +=(int n) => Coins += n;" : "    public static Pot operator +(Pot p, int n) => new(p.Coins + n);") + "\n}",
          hint: "Does += change the object, or make a new one and point the variable at it?" };
      } },
    "uD13-convert": { title: "Which conversions run?", lesson: "D1.3", concepts: ["conversion-operators"], kind: "predict",
      vary: function (r, n) {
        var a = 10 + r(80), b = 1 + r(30), k = 10;
        var last = n % 2 === 0 ? "(int)c" : "c";
        return { prompt: "What does this print?", label: n % 2 === 0 ? "in by itself, out by a cast" : "printed as itself", params: [],
          src: "Mm a = " + a + ";\nMm c = a + " + b + ";\nConsole.WriteLine(" + last + ");\n\nreadonly record struct Mm(int V)\n{\n    public static implicit operator Mm(int v) => new(v);\n    public static explicit operator int(Mm m) => m.V / " + k + ";\n    public static Mm operator +(Mm a, Mm b) => new(a.V + b.V);\n    public override string ToString() => $\"{V} mm\";\n}",
          hint: "The plain number is converted before the +. The explicit operator runs only where there is a cast." };
      } },
    "uD13-index": { title: "Read the brackets", lesson: "D1.3", concepts: ["indexers"], kind: "predict",
      vary: function (r, n) {
        var w = pick(r, ["keyboard", "notebook", "sandwich", "triangle"]), s = r(3), e = s + 2 + r(3), h = 1 + r(3);
        return { prompt: "What does this print?", label: "^" + h + " and " + s + ".." + e, params: [],
          src: "var w = new Word(\"" + w + "\");\nConsole.WriteLine($\"{w[^" + h + "]} {w[" + s + ".." + e + "]} {w['" + w[1] + "']}\");\n\nclass Word(string text)\n{\n    public int Length => text.Length;\n    public char this[int i] => text[i];\n    public int this[char c] => text.IndexOf(c);\n    public string Slice(int start, int length) => text.Substring(start, length);\n}",
          hint: "^1 is the last. a..b starts at a and stops before b. A char in the brackets picks the other indexer." };
      } }
  } });

  /* ================================================================
     D1.4 Patterns in depth
     ================================================================ */
  K.add({ concepts: {
    "list-patterns": { name: "List patterns", lesson: "D1.4", about: "match a sequence by its items, and name the rest with .." },
    "nested-patterns": { name: "Patterns inside patterns", lesson: "D1.4", about: "property paths and records within records" },
    "pattern-logic": { name: "and, or and not in patterns", lesson: "D1.4", about: "which binds first, and where brackets are needed" },
    "exhaustive-switch": { name: "Covering every case", lesson: "D1.4", about: "leave out the catch-all, so the compiler names what is missing" }
  } });
  lesson("D1.4", {
    aqa: "4.12.3.1",
    notes: [
      page("The problem it solves"),
      { ul: [
        "8.10 matched one value against one pattern at a time: a type, a range, a property, a short list.",
        "Real data is nested. A command is a list of words, some of them numbers. An order has a customer, who has an address. A formula is a tree.",
        "Patterns **nest** as well. One pattern can describe the whole shape and name the parts you need. And if you leave out the catch-all arm, the compiler tells you which case you forgot."
      ] },
      page("Core idea"),
      run("commands", "each arm is the shape of one command", C`foreach (string line in new[] { "add tea 2", "add milk", "add tea lots", "say good morning all", "quit", "fly home" })
    Console.WriteLine(Reply(line.Split(' ')));

static string Reply(string[] words) => words switch
{
    ["add", var item, var n] when int.TryParse(n, out int count) => $"{count} of {item}",
    ["add", var item] => $"1 of {item}",
    ["add", ..] => "add NAME [NUMBER]",
    ["say", .. var rest] => $"({rest.Length} words) {string.Join(" ", rest)}",
    ["quit"] => "goodbye",
    [var other, ..] => $"I do not know '{other}'",
    [] => "say something"
};`),
      { ul: [
        "`[\"add\", var item]` matches an array of **exactly two** items, the first of them `\"add\"`. It names the second.",
        "`..` is the **slice**: any number of items, none included. `.. var rest` names them.",
        "`when` adds a test that no pattern can make. If it fails, the next arm is tried: that is how `add tea lots` reaches the help line."
      ] },
      run("nested", "property patterns go as deep as the data", C`var orders = new[]
{
    new Order(new Customer("Ada", new Address("Leeds", "UK")), new[] { 12, 80 }),
    new Order(new Customer("Kai", new Address("Lyon", "FR")), new[] { 5 }),
    new Order(new Customer("Lin", null), new[] { 9, 9, 9 })
};
foreach (var order in orders)
    Console.WriteLine(order switch
    {
        { Customer: { Name: var who, Address: null } } => $"{who}: where to?",
        { Customer.Address.Country: "UK", Lines: [.., > 50] } => "UK, ends with a big item",
        { Customer.Address: { Country: not "UK", City: var city } } => $"abroad, to {city}",
        _ => "ordinary"
    });

record Order(Customer Customer, int[] Lines);
record Customer(string Name, Address? Address);
record Address(string City, string Country);`),
      { ul: [
        "`{ Customer.Address.Country: \"UK\" }` is short for three nested braces. If anything on the way is null, the pattern does not match. Nothing crashes.",
        "Any pattern may stand after a colon: here a constant, a list pattern, `not \"UK\"` and `var city`."
      ] },
      page("Rules"),
      { table: { head: ["Write", "Matches"], rows: [
        ["`[1, 2]`", "exactly those two items"],
        ["`[1, .., 9]`", "at least two: starts with 1, ends with 9"],
        ["`{ }`", "anything that is not null"],
        ["`var x`", "anything, null included"],
        ["`string s`", "a string, never null"],
        ["`> 0 and < 10`", "both"],
        ["`not (1 or 2)`", "neither"]
      ] } },
      run("logic", "not binds tightest, then and, then or", C`Console.WriteLine("n   not 1 or 2   not (1 or 2)");
foreach (int n in new[] { 1, 2, 3 })
    Console.WriteLine($"{n}   {n is not 1 or 2,-10}   {n is not (1 or 2)}");

int age = 15;
Console.WriteLine(age is >= 13 and < 18 or > 64);
Console.WriteLine(age is >= 13 and (< 14 or > 64));`),
      { ul: [
        "`not 1 or 2` means `(not 1) or 2`, which is true for 2. The SDK's compiler warns about it: CS9336, *The pattern is redundant*.",
        "The values in a pattern are **constants**: `> limit` with a variable is CS9135. Use `when n > limit`.",
        "A variable may not be declared under `or`, or under a `not` inside a larger pattern or a switch arm (CS8780): the compiler could not say whether it was set. A whole test may start with `not`: after `if (o is not string s) return;` you can use `s`.",
        "A list pattern needs a `Count` or `Length` and an indexer. An `IEnumerable<T>` has neither (CS8985).",
        "There may be one `..` in each list pattern (CS8980).",
        "A constant matches only its own type. An `object` that holds the int 5 is not `5L`."
      ] },
      page("Variations"),
      { h: "Head and tail" },
      run("head", "the first item, and the rest, which is a shorter list", C`Console.WriteLine(Sum(new[] { 3, 4, 5 }));
Console.WriteLine(Describe(new[] { "tea", "milk", "jam" }));

static int Sum(int[] xs) => xs switch
{
    [] => 0,
    [var head, .. var tail] => head + Sum(tail)
};

static string Describe(string[] xs) => xs switch
{
    [] => "nothing",
    [var only] => only,
    [.. var most, var last] => $"{string.Join(", ", most)} and {last}"
};`),
      { ul: [ "Naming a slice of an array **copies** it, so `Sum` copies the array once for each item. It is a clear way to think and a costly way to add up. `..` with no name copies nothing." ] },
      { h: "Text is a list of characters" },
      run("text", "strip the quotes, spot a comment, read a hex colour", C`foreach (string s in new[] { "\"hello\"", "# a note", "#ff8800", "plain" })
    Console.WriteLine(s switch
    {
        ['"', .. var inner, '"'] => $"quoted: {inner}",
        ['#', ' ', .. var note] => $"comment: {note}",
        ['#', .. { Length: 6 } hex] => $"colour: {hex}",
        _ => $"text: {s}"
    });`),
      { ul: [ "`.. { Length: 6 } hex` puts a pattern **on the slice**: six characters are left, and they are called hex." ] },
      { h: "A state machine as a table" },
      run("states", "two enums at once: where it is, and what happens", C`var door = Door.Closed;
foreach (var action in new[] { Act.Open, Act.Lock, Act.Close, Act.Lock, Act.Open })
{
    var next = Next(door, action);
    Console.WriteLine($"{door} + {action} = {(next == door ? "no change" : next)}");
    door = next;
}

static Door Next(Door door, Act act) => (door, act) switch
{
    (Door.Closed, Act.Open) => Door.Open,
    (Door.Open, Act.Close) => Door.Closed,
    (Door.Closed, Act.Lock) => Door.Locked,
    (Door.Locked, Act.Unlock) => Door.Closed,
    _ => door
};

enum Door { Open, Closed, Locked }
enum Act { Open, Close, Lock, Unlock }`),
      { h: "A tree taken apart" },
      run("tree", "simplify a formula: the patterns are the rules of algebra", C`Expr formula = new Add(new Mul(new Num(1), new Var("x")), new Mul(new Num(0), new Var("y")));
Console.WriteLine(Show(formula));
Console.WriteLine(Show(Simplify(formula)));

static Expr Simplify(Expr e) => e switch
{
    Add(var a, var b) => (Simplify(a), Simplify(b)) switch
    {
        (Num(0), var x) => x,
        (var x, Num(0)) => x,
        (Num(var m), Num(var n)) => new Num(m + n),
        var (x, y) => new Add(x, y)
    },
    Mul(var a, var b) => (Simplify(a), Simplify(b)) switch
    {
        (Num(0), _) or (_, Num(0)) => new Num(0),
        (Num(1), var x) => x,
        (var x, Num(1)) => x,
        var (x, y) => new Mul(x, y)
    },
    _ => e
};

static string Show(Expr e) => e switch
{
    Num(var value) => value.ToString(),
    Var(var name) => name,
    Add(var a, var b) => $"({Show(a)} + {Show(b)})",
    Mul(var a, var b) => $"{Show(a)}*{Show(b)}",
    _ => throw new ArgumentException($"not an expression: {e}")
};

abstract record Expr;
record Num(int Value) : Expr;
record Var(string Name) : Expr;
record Add(Expr Left, Expr Right) : Expr;
record Mul(Expr Left, Expr Right) : Expr;`),
      { ul: [
        "`Mul(var a, var b)` is a **positional** pattern: is it a `Mul`, and if so, deconstruct it. Records come with that (8.7); for a class of your own, write a `Deconstruct` method.",
        "`(Num(0), var x) => x` reads as the rule it is: 0 + x = x."
      ] },
      { h: "Let the compiler find the case you forgot" },
      run("exhaustive", "every combination is covered, so no catch-all is needed", C`foreach (var kind in Enum.GetValues<Ticket>())
    Console.WriteLine($"{kind}: {Price(kind, false)} / {Price(kind, true)}");

static int Price(Ticket kind, bool weekend) => (kind, weekend) switch
{
    (Ticket.Child, _) => 4,
    (Ticket.Student or Ticket.Senior, false) => 6,
    (Ticket.Student or Ticket.Senior, true) => 8,
    (Ticket.Adult, false) => 9,
    (Ticket.Adult, true) => 11
};

enum Ticket { Child, Student, Adult, Senior }`),
      { ul: [
        "This is **exhaustive**: every named value has an arm. Add `Family` to the enum, and the compiler names the hole at once: warning CS8509, *For example, the pattern '(Ticket.Family, _)' is not covered*.",
        "Had you written `_ => 11`, it would have stayed silent, and families would have paid 11.",
        "For an enum one milder warning remains, CS8524, because `(Ticket)99` is possible. A common choice is to switch CS8524 off and turn CS8509 into an **error** in the project file. That suits a switch on one enum. With a tuple the message gives only one example, so a missing pair can hide behind CS8524.",
        "For a class hierarchy the compiler cannot know every derived type, so a catch-all is needed. Make it `throw`, as `Show` does."
      ] },
      page("Under the hood"),
      { ul: [
        "A switch need not be a list of tests run from top to bottom. The compiler merges the arms into a **decision tree**, so that one answer can serve several arms.",
        "The **result** is always that of the first arm that matches. The tests on the way are its own business."
      ] },
      run("dag", "three arms ask for Temperature; it is read once", C`var probe = new Probe(35);
string word = probe switch
{
    { Temperature: < 0 } => "ice",
    { Temperature: < 30 } => "mild",
    { Temperature: >= 30 } => "hot",
    _ => "no reading"
};
Console.WriteLine($"{word}, read {probe.Reads} time(s)");

class Probe(int temperature)
{
    public int Reads { get; private set; }
    public int Temperature { get { Reads++; return temperature; } }
}`),
      { ul: [
        "How often a property is read, and in what order, is **not promised**. A property used in a pattern must give the same answer each time and have no side effects.",
        "A list pattern costs what the `if` you would have written costs: a look at the length, then reads by index."
      ] },
      page("Pitfalls"),
      { h: "An arm already covered — CS8510" },
      run("pit-order", "[_, ..] takes every list that has an item", C`Console.WriteLine(Name(new[] { 7 }));

static string Name(int[] xs) => xs switch
{
    [] => "none",
    [_, ..] => "some",
    [var only] => $"just {only}"
};`),
      "The special case goes above the general one.",
      { h: "A case nobody covered — SwitchExpressionException" },
      run("pit-missing", "warning CS8509 when it is built, a crash when it is run", C`foreach (int mark in new[] { 80, 50, 20 })
    Console.WriteLine(mark switch { > 50 => "pass", < 50 => "retake" });`),
      "The warning gives the missing value: *For example, the pattern '50' is not covered*.",
      { h: "A variable is not a constant — CS9135" },
      run("pit-constant", "patterns are fixed when the program is built", C`int limit = 10;
Console.WriteLine(12 is > limit);`),
      "Write `n > limit`, or an arm with `when n > limit`. A `const int limit` would do.",
      { h: "null on the way" },
      run("pit-null", "there is no To, so a pattern that looks inside it answers False", C`var parcel = new Parcel(null);
Console.WriteLine(parcel is { To.Name: "Ada" });
Console.WriteLine(parcel is { To.Name: null });
Console.WriteLine(parcel is { To: null } or { To.Name: null });

record Parcel(Person? To);
record Person(string? Name);`),
      "`{ To.Name: null }` first needs a `To`. To say \"no name, for whatever reason\", cover both, or write `parcel.To?.Name is null`.",
      page("Choosing"),
      { table: { head: ["Use", "When"], rows: [
        ["`is` with a pattern", "one shape matters: `if (order is { Customer.Address: { } a })`"],
        ["a switch expression", "each shape gives a value"],
        ["`when`", "the test needs a variable, a method call or two parts compared"],
        ["virtual methods (8.6)", "the types are yours, and new types will be added more often than new operations"],
        ["a dictionary", "it is a plain lookup from one constant to one value, perhaps read from a file"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 8.10 the kinds of pattern; 8.7 records deconstruct; 7.9 enums; 4.7 tuples.",
        "**Next:** D1.9 matching a `ReadOnlySpan<char>`, where a slice copies nothing; D1.12 expression trees are taken apart in this way; 12.9 evaluating a formula with a stack.",
        "**AQA:** 4.12.3.1 head and tail of a list; 4.4.2.1 finite state machines: a transition table in code."
      ] },
      page("Good practice"),
      { ul: [
        "On an enum leave out `_`, and let CS8509 tell you when it grows.",
        "Put brackets round `or` after `not` or `and`. Nobody should have to remember which binds first.",
        "If a pattern no longer fits on a line, name part of it or move the arm's work into a method."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Orders for a robot*, *Every ticket has a price* and *Simplify a formula*." ] },
      page("Quick reference"),
      run("qr", "list, property, logical and positional patterns together", C`object[] things = { new[] { 1, 2, 3 }, "hey", new Point(0, 4), 7, 'x' };
foreach (object o in things)
    Console.WriteLine(o switch
    {
        int[] and [var first, .., var last] => $"{first} to {last}",
        string { Length: > 2 } s => s,
        Point(0, var y) => $"on the axis at {y}",
        int and (< 5 or > 6) => "a number, but not 5 or 6",
        _ => "?"
    });

record Point(int X, int Y);`),
      { ul: [
        "`[a, b]` exactly two · `[a, ..]` at least one · `[.. var most, var last]`",
        "`{ A.B: pattern }` · `{ }` not null · `Type(p1, p2)` · `Type { P: … } name`",
        "`not`, then `and`, then `or`. Use brackets.",
        "Constants only. Variables go in `when`."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS8510", "an earlier arm already covers this one", "Pitfalls"],
        ["CS9135", "a variable where a constant is needed", "Pitfalls"],
        ["CS8780", "a variable declared under `or`, or under `not` in a switch arm", "Rules"],
        ["CS8985", "a list pattern on something with no length", "Rules"],
        ["CS8509 (warning)", "a case is missing, and the message names one", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`foreach (string s in new[] { "GET /home", "GET", "PUT /a b", "" })
    Console.Write(s.Split(' ') switch
    {
        ["GET", var path] => path,
        [_, _] => "two",
        [_, .. var rest] => rest.Length.ToString(),
        [] => "none"
    } + " ");
Console.WriteLine();`, why: "GET alone has a rest of 0. \"PUT /a b\" is three words, so its rest is 2. Splitting \"\" gives one empty string, so its rest is 0, not none.", concepts: ["list-patterns"] },
        { id: "p2", src: C`foreach (int n in new[] { 0, 5, 12 })
    Console.Write($"{n is not 0 and < 10} {n is not (0 or < 10)} | ");
Console.WriteLine();`, why: "Left: not 0, and also below 10. Right: neither 0 nor below 10.", concepts: ["pattern-logic"] },
        { id: "p3", src: C`var a = new Trip(new Stop("York", 3), new Stop("Leeds", 9));
Console.WriteLine(a switch
{
    { From.Name: "York", To.Platform: < 5 } => "one",
    { To: { Name: ['L', ..], Platform: var p } } => $"two {p}",
    _ => "three"
});

record Trip(Stop From, Stop To);
record Stop(string Name, int Platform);`, why: "The first arm needs a To platform below 5; it is 9. The second matches Leeds by its first letter and names the platform.", concepts: ["nested-patterns"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that rest holds every word after the first.", src: C`if ("tell Ada the kettle is on".Split(' ') is ["tell", var who, @@])
    Console.WriteLine($"{who}: {string.Join(" ", rest)}");`, out: "Ada: the kettle is on", answer: ".. var rest", concepts: ["list-patterns"] },
        { id: "f2", q: "Fill the gap with a pattern for the case that is not covered. Do not use _.", src: C`Console.WriteLine(Wear(false, true));

static string Wear(bool sun, bool wind) => (sun, wind) switch
{
    (true, _) => "hat",
    (false, false) => "nothing",
    @@ => "coat"
};`, out: "coat", answer: "(false, true)", concepts: ["exhaustive-switch"] }
      ],
      bug: [
        { id: "b1", q: "Only 1, 6 and 7 are free days. The program should print free for 1, 6 and 7 and work for the rest: free work work work work free free.", src: C`for (int day = 1; day <= 7; day++)
    Console.Write((day is not 1 or 6 or 7 ? "work" : "free") + " ");
Console.WriteLine();`, out: "free work work work work free free", fixedText: "prints free for 6 and 7 too", why: "not binds first: (not 1) or 6 or 7. Write day is not (1 or 6 or 7).", concepts: ["pattern-logic"] },
        { id: "b2", q: "A parcel with no address should say ask, and one going abroad should say post.", src: C`foreach (var p in new[] { new Parcel(null), new Parcel(new Address("FR")), new Parcel(new Address("UK")) })
    Console.WriteLine(p switch
    {
        { To.Country: "UK" } => "van",
        { To.Country: null } => "ask",
        _ => "post"
    });

record Parcel(Address? To);
record Address(string Country);`, out: "ask\npost\nvan", fixedText: "prints ask first", why: "{ To.Country: null } needs a To to look inside. The missing address is { To: null }.", concepts: ["nested-patterns"] }
      ]
    },
    flashcards: [
      ["What does `[\"add\", var item]` match?", "A list of exactly two items whose first is \"add\"; item names the second."],
      ["What does `..` mean in a list pattern?", "Any number of items, none included. `.. var rest` names them."],
      ["In what order do not, and, or bind in a pattern?", "not first, then and, then or."],
      ["What does `n is not 1 or 2` really test?", "(not 1) or 2, which is true for 2. Write `not (1 or 2)`."],
      ["What does the pattern `{ }` match?", "Any value that is not null."],
      ["In `{ Customer.Address.City: \"Leeds\" }`, what happens if Address is null?", "The pattern does not match. There is no exception."],
      ["Why leave `_` out of a switch over an enum?", "So that warning CS8509 names any value you forgot, now or when the enum grows."],
      ["Where can a variable be compared inside a switch?", "In a when clause; patterns take only constants (CS9135)."],
      ["Does naming a slice of an array copy it?", "Yes: `.. var rest` makes a new array. A bare `..` copies nothing."]
    ],
    quiz: [
      { q: "Which pattern matches a list with **at least one** item?", opts: ["[_, _]", "[..]", "[_, ..]", "[{ }]"], ans: 2, why: "The _ takes one item and the slice takes whatever is left, even nothing." },
      { q: "`x is { }` is true when…", opts: ["x has no properties", "x is an empty list", "x is not null", "x is a record"], ans: 2, why: "A property pattern with nothing in it only checks for null." },
      { q: "A colleague adds `Family` to an enum. Your switch over it has no `_` arm. What happens at the next build?", opts: ["warning CS8509 names the missing value", "the build fails with a type error", "nothing: it is only found at run time", "the compiler adds an arm that returns null"], ans: 0, why: "The switch is no longer exhaustive, and the message gives Ticket.Family as an example." },
      { q: "`case int n or long n:` does not compile. Why?", opts: ["long and int are the same type", "a variable may not be declared under or", "or works only with numbers, not types", "n is declared twice, so rename one"], ans: 1, why: "CS8780: only one side matches, so the other variable would have no value." },
      { q: "A property that counts its own reads is used in a switch. How many reads may you rely on?", opts: ["one for each arm", "exactly one", "two", "no particular number"], ans: 3, why: "The compiler decides how to test; only which arm wins is promised." }
    ]
  });
  K.add({ tasks: {
    "D1.4-robot": { lesson: "D1.4", title: "Orders for a robot", tier: "core", minutes: 20, concepts: ["list-patterns"],
      statement: ["A robot starts at 0, 0. Read commands, one per line, until a blank line or the end, and answer each with **one** switch expression on `line.Split(' ')`:", "`go north`, `go south`, `go east`, `go west` move it one step (north is y + 1, east is x + 1). `go DIRECTION N` moves N steps. `where` prints `X, Y`. `say …` prints the words after `say`, in capitals. `go` with anything else prints `go where?`. Any other line prints `unknown: FIRST-WORD`. Moves print `ok`."],
      starter: C`int x = 0, y = 0;
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] words = line.Split(' ');
}
`,
      examples: [{ stdin: "go north\ngo east 5\nwhere\nsay beep beep\ngo up\ndance now", out: "ok\nok\n5, 1\nBEEP BEEP\ngo where?\nunknown: dance" }],
      hidden: [{ stdin: "go west 3\ngo south 2\nwhere\nsay", out: "ok\nok\n-3, -2\n" }, { stdin: "go\ngo north two\nwhere", out: "go where?\ngo where?\n0, 0" }],
      rules: [uses(/(words|\.Split\s*\([^)]*\))\s+switch/, "Use one switch expression: words switch { … }."), uses(/\[\s*"say"\s*,\s*\.\.\s*(var|string\[\])\s+\w+\s*\]/, "Match say with a named slice: [\"say\", .. var rest].", "slice"), uses(/\[\s*"go"\s*,\s*\.\.\s*\]/, "Catch the other go lines with [\"go\", ..].", "go")],
      hints: ["A helper does the moving: string Move(string way, int n) changes x or y and returns \"ok\", or returns \"go where?\" for another word.", "[\"go\", var way] => Move(way, 1), [\"go\", var way, var n] when int.TryParse(n, out int steps) => Move(way, steps), [\"go\", ..] => \"go where?\"", "[\"say\", .. var rest] => string.Join(\" \", rest).ToUpper(), [var first, ..] => $\"unknown: {first}\""],
      answer: C`int x = 0, y = 0;
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] words = line.Split(' ');
    Console.WriteLine(words switch
    {
        ["where"] => $"{x}, {y}",
        ["go", var way] => Move(way, 1),
        ["go", var way, var n] when int.TryParse(n, out int steps) => Move(way, steps),
        ["go", ..] => "go where?",
        ["say", .. var rest] => string.Join(" ", rest).ToUpper(),
        [var first, ..] => $"unknown: {first}",
        [] => ""
    });
}

string Move(string way, int n)
{
    (int dx, int dy) = way switch
    {
        "north" => (0, 1),
        "south" => (0, -1),
        "east" => (1, 0),
        "west" => (-1, 0),
        _ => (0, 0)
    };
    if ((dx, dy) is (0, 0)) return "go where?";
    x += dx * n;
    y += dy * n;
    return "ok";
}` },
    "D1.4-tickets": { lesson: "D1.4", title: "Every ticket has a price", tier: "core", minutes: 15, concepts: ["exhaustive-switch", "pattern-logic"],
      statement: ["Write `Price(Ticket kind, int hour)` as **one** switch expression over the tuple `(kind, hour)`, with no catch-all arm, so that the compiler can check it. Write the busy hours, 10 to 18, as one pattern with `and`.", "Children pay 3 at any hour. Before 10 and from 19 on, students pay 5 and adults 8. From 10 to 18, students pay 7 and adults 12. Members pay 0, except from 10 to 18, when they pay 2. Each line is `KIND HOUR`; print the price."],
      starter: C`string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    var kind = Enum.Parse<Ticket>(p[0]);
    int hour = int.Parse(p[1]);
}

enum Ticket { Child, Student, Adult, Member }
`,
      examples: [{ stdin: "Child 12\nStudent 9\nStudent 10\nAdult 18\nAdult 19\nMember 12", out: "3\n5\n7\n12\n8\n2" }],
      hidden: [{ stdin: "Member 9\nMember 19\nChild 23\nStudent 18\nAdult 10", out: "0\n0\n3\n7\n12" }],
      rules: [uses(/\(\s*kind\s*,\s*hour\s*\)\s*switch/, "Switch on (kind, hour)."), noUse(/[,{]\s*(_|var\s+\w+)\s*=>/, "No catch-all arm: name every case.", "discard"), uses(/(>=\s*10|>\s*9)\s+and\s+(<\s*19|<=\s*18)|(<\s*19|<=\s*18)\s+and\s+(>=\s*10|>\s*9)/, "Write the busy hours as one pattern: >= 10 and < 19.", "and")],
      hints: ["(Ticket.Child, _) => 3 covers every hour for a child.", "The quiet hours are < 10 or >= 19; the busy ones are >= 10 and < 19.", "(Ticket.Student, < 10 or >= 19) => 5, (Ticket.Student, >= 10 and < 19) => 7, and the same two arms for Adult and Member."],
      answer: C`string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    var kind = Enum.Parse<Ticket>(p[0]);
    int hour = int.Parse(p[1]);
    Console.WriteLine(Price(kind, hour));
}

static int Price(Ticket kind, int hour) => (kind, hour) switch
{
    (Ticket.Child, _) => 3,
    (Ticket.Student, < 10 or >= 19) => 5,
    (Ticket.Student, >= 10 and < 19) => 7,
    (Ticket.Adult, < 10 or >= 19) => 8,
    (Ticket.Adult, >= 10 and < 19) => 12,
    (Ticket.Member, < 10 or >= 19) => 0,
    (Ticket.Member, >= 10 and < 19) => 2
};

enum Ticket { Child, Student, Adult, Member }` },
    "D1.4-derive": { lesson: "D1.4", title: "Simplify a formula", tier: "stretch", minutes: 30, concepts: ["nested-patterns"],
      statement: ["Each line is a formula in postfix form (12.9): operands first, then the operator. `x 1 * 0 +` is `x*1 + 0`. The starter reads it into a tree of records.", "Write `Simplify`, which works from the leaves up and applies these rules: `0 + e` and `e + 0` are e; `1 * e` and `e * 1` are e; `0 * e` and `e * 0` are 0; two numbers are worked out; `e + e` for two equal parts is `2 * e`. Print each simplified formula with the starter's `Show`."],
      starter: C`string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    Console.WriteLine(Show(Simplify(Read(line))));
}

static Expr Simplify(Expr e) => e;

static Expr Read(string line)
{
    var stack = new Stack<Expr>();
    foreach (string w in line.Split(' '))
    {
        if (w is "+" or "*")
        {
            Expr right = stack.Pop(), left = stack.Pop();
            stack.Push(w == "+" ? new Add(left, right) : new Mul(left, right));
        }
        else stack.Push(int.TryParse(w, out int n) ? new Num(n) : new Var(w));
    }
    return stack.Pop();
}

static string Show(Expr e) => e switch
{
    Num(var value) => value.ToString(),
    Var(var name) => name,
    Add(var a, var b) => $"({Show(a)} + {Show(b)})",
    Mul(var a, var b) => $"{Show(a)}*{Show(b)}",
    _ => throw new ArgumentException($"not an expression: {e}")
};

abstract record Expr;
record Num(int Value) : Expr;
record Var(string Name) : Expr;
record Add(Expr Left, Expr Right) : Expr;
record Mul(Expr Left, Expr Right) : Expr;
`,
      examples: [{ stdin: "x 1 * 0 +\nx x +\n2 3 + y *", out: "x\n2*x\n5*y" }],
      hidden: [{ stdin: "0 a b + * c +", out: "c" }, { stdin: "a b + a b + +", out: "2*(a + b)" }, { stdin: "4\n1 1 * z +", out: "4\n(1 + z)" }],
      rules: [uses(/Num\s*(\(\s*0\s*\)|\{\s*Value\s*:\s*0\s*\})/, "Match zero with a nested pattern: Num(0)."), uses(/Simplify\s*\(\s*\w+(\.\w+)?\s*\)[\s\S]*Simplify\s*\(/, "Simplify both sides first.", "recursive"), noUse(/\.Value\s*==|is\s+Num\s*&&/, "Let the patterns look inside: no .Value ==.")],
      hints: ["Outer switch: Add(var a, var b) => (Simplify(a), Simplify(b)) switch { … }, the same for Mul, and _ => e.", "Records compare by value, so equal parts are (var p, var q) when p == q => new Mul(new Num(2), p). Put it after the arm for two numbers.", "The last arm of each inner switch builds the node again from the simplified parts: var (p, q) => new Add(p, q)."],
      answer: C`string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    Console.WriteLine(Show(Simplify(Read(line))));
}

static Expr Simplify(Expr e) => e switch
{
    Add(var a, var b) => (Simplify(a), Simplify(b)) switch
    {
        (Num(0), var x) => x,
        (var x, Num(0)) => x,
        (Num(var m), Num(var n)) => new Num(m + n),
        (var p, var q) when p == q => new Mul(new Num(2), p),
        var (p, q) => new Add(p, q)
    },
    Mul(var a, var b) => (Simplify(a), Simplify(b)) switch
    {
        (Num(0), _) or (_, Num(0)) => new Num(0),
        (Num(1), var x) => x,
        (var x, Num(1)) => x,
        (Num(var m), Num(var n)) => new Num(m * n),
        var (p, q) => new Mul(p, q)
    },
    _ => e
};

static Expr Read(string line)
{
    var stack = new Stack<Expr>();
    foreach (string w in line.Split(' '))
    {
        if (w is "+" or "*")
        {
            Expr right = stack.Pop(), left = stack.Pop();
            stack.Push(w == "+" ? new Add(left, right) : new Mul(left, right));
        }
        else stack.Push(int.TryParse(w, out int n) ? new Num(n) : new Var(w));
    }
    return stack.Pop();
}

static string Show(Expr e) => e switch
{
    Num(var value) => value.ToString(),
    Var(var name) => name,
    Add(var a, var b) => $"({Show(a)} + {Show(b)})",
    Mul(var a, var b) => $"{Show(a)}*{Show(b)}",
    _ => throw new ArgumentException($"not an expression: {e}")
};

abstract record Expr;
record Num(int Value) : Expr;
record Var(string Name) : Expr;
record Add(Expr Left, Expr Right) : Expr;
record Mul(Expr Left, Expr Right) : Expr;` }
  }, cards: {
    "uD14-list": { title: "Which shape matches?", lesson: "D1.4", concepts: ["list-patterns"], kind: "predict",
      vary: function (r, n) {
        var a = 1 + r(4), len = [1, 2, 3, 4], lists = [];
        len.forEach(function (k) { var x = []; for (var i = 0; i < k; i++) x.push(i === 0 && r(2) ? a : 1 + r(9)); lists.push("new[] { " + x.join(", ") + " }"); });
        var i = r(4), j = (i + 1 + r(3)) % 4;
        return { prompt: "What does this print?", label: "lists of " + len[i] + " and " + len[j], params: [],
          src: "foreach (int[] xs in new[] { " + lists[i] + ", " + lists[j] + ", new int[0] })\n    Console.Write(xs switch\n    {\n        [] => \"none\",\n        [" + a + ", .. var rest] => $\"rest {rest.Length}\",\n        [var x, var y] => $\"sum {x + y}\",\n        [.., var last] => $\"last {last}\"\n    } + \" | \");\nConsole.WriteLine();",
          hint: "Take the arms in order. Without .. the length must be exact; .. stands for any number of items, even none." };
      } },
    "uD14-logic": { title: "Where do the brackets go?", lesson: "D1.4", concepts: ["pattern-logic"], kind: "predict",
      vary: function (r, n) {
        var a = 1 + r(3), b = a + 1 + r(3), c = b + 2 + r(3);
        var pats = ["not " + a + " or " + b, "not (" + a + " or " + b + ")", "> " + a + " and < " + c + " or 0", "> " + a + " and (< " + b + " or > " + c + ")"];
        var p = pats[n % 4];
        return { prompt: "What does this print?", label: "is " + p, params: [],
          src: "foreach (int n in new[] { 0, " + a + ", " + b + ", " + (c + 1) + " })\n    Console.Write((n is " + p + ") + \" \");\nConsole.WriteLine();",
          hint: "not binds first, then and, then or. Brackets change that." };
      } },
    "uD14-nested": { title: "Look inside the record", lesson: "D1.4", concepts: ["nested-patterns"], kind: "predict",
      vary: function (r, n) {
        var city = pick(r, ["Leeds", "York", "Bath"]), age = 10 + r(20), k = n % 3;
        var made = k === 0 ? "new Home(\"" + city + "\")" : k === 1 ? "null" : "new Home(\"Oslo\")";
        return { prompt: "What does this print?", label: k === 1 ? "no home at all" : "a home in " + (k === 0 ? city : "Oslo"), params: [],
          src: "var p = new Person(\"Ada\", " + age + ", " + made + ");\nConsole.WriteLine(p switch\n{\n    { Home.City: \"" + city + "\", Age: >= 18 } => \"adult here\",\n    { Home.City: { Length: <= 5 } c } => $\"in {c}\",\n    { Home: null, Name: var who } => $\"{who} has no home\",\n    _ => \"other\"\n});\n\nrecord Person(string Name, int Age, Home? Home);\nrecord Home(string City);",
          hint: "A path through a null does not match, and does not crash. Every part inside one pair of braces must hold." };
      } },
    "uD14-exhaustive": { title: "Cover every case", lesson: "D1.4", concepts: ["exhaustive-switch"], kind: "write",
      vary: function (r, n) {
        var on = 1 + r(5), dim = 6 + r(5), off = 12 + r(5);
        var f = function (m, s) { return m === "Off" ? off : m === "Dim" ? dim : s ? on : on + 20; };
        var modes = ["Off", "Dim", "On"];
        var cases = [0, 1, 2].map(function (i) { return modes.map(function (m, j) { return m + " " + ((i + j) % 2 === 0); }); });
        var starter = "string? line;\nwhile ((line = Console.ReadLine()) is not null && line != \"\")\n{\n    string[] p = line.Split(' ');\n    Console.WriteLine(Code(Enum.Parse<Mode>(p[0]), bool.Parse(p[1])));\n}\n\nenum Mode { Off, Dim, On }\n";
        return { prompt: "Write `static int Code(Mode mode, bool saving)` as one switch expression over `(mode, saving)` with no catch-all arm: Off gives " + off + " and Dim gives " + dim + ", saving or not; On gives " + on + " when saving and " + (on + 20) + " when not.", label: "Off " + off + ", Dim " + dim + ", On " + on, params: [String(off), String(dim), String(on)], starter: starter,
          cases: cases.map(function (ls) { return { stdin: ls.join("\n"), out: ls.map(function (l) { var p = l.split(" "); return f(p[0], p[1] === "true"); }).join("\n") }; }),
          rules: [{ id: "all", test: function (s) { return /switch\s*\{/.test(s) && !/[,{]\s*(_|var\s+\w+)\s*=>/.test(s); }, msg: "One switch expression, every case named, no catch-all arm." }],
          hint: "(Mode.Off, _) covers both values of saving. On needs two arms.",
          answer: starter.replace("\nenum Mode", "\nstatic int Code(Mode mode, bool saving) => (mode, saving) switch\n{\n    (Mode.Off, _) => " + off + ",\n    (Mode.Dim, _) => " + dim + ",\n    (Mode.On, true) => " + on + ",\n    (Mode.On, false) => " + (on + 20) + "\n};\n\nenum Mode") };
      } }
  } });

  /* ================================================================
     D1.5 Immutability
     ================================================================ */
  K.add({ concepts: {
    "readonly-depth": { name: "What readonly really stops", lesson: "D1.5", about: "the variable is fixed; the object it refers to is not" },
    "defensive-copies": { name: "Views and copies", lesson: "D1.5", about: "a read-only view still changes underneath; a copy does not" },
    "immutable-collections": { name: "Immutable collections", lesson: "D1.5", about: "Add returns a new list and leaves the old one alone" },
    "with-updates": { name: "Changing by copying", lesson: "D1.5", about: "nested with, and checks that with cannot skip" }
  } });
  lesson("D1.5", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "Two parts of a program hold the same list (7.6). One of them sorts it, and the other's results change for no reason it can see.",
        "An **immutable** object never changes once it is made. It can be shared, kept as a dictionary key or handed to another thread, and nobody has to ask who else has it.",
        "C# has many words for this: `readonly`, `init`, `record`, `IReadOnlyList<T>`, `ImmutableList<T>`. Each stops something **different**, and most stop less than their names suggest."
      ] },
      page("Core idea"),
      run("levels", "readonly fixes the variable, not the list it refers to", C`var team = new Team("Red", new List<string> { "Ada" });
team.Names.Add("Kai");
Console.WriteLine($"{team.Colour}: {string.Join(", ", team.Names)}");

var copy = team with { Colour = "Blue" };
copy.Names.Add("Lin");
Console.WriteLine($"{team.Colour}: {string.Join(", ", team.Names)}");

record Team(string Colour, List<string> Names);`),
      { ul: [
        "`team.Names = …` would not compile: the property is `init`. But `team.Names.Add(…)` changes the **list**, and nothing objects.",
        "This is **shallow** immutability: the object's own values are fixed, and what they refer to is not.",
        "`with` copies the reference, so both records share one list. Lin joined the red team too."
      ] },
      run("immutable", "an immutable list answers a change with a new list", C`using System.Collections.Immutable;

ImmutableList<string> before = ["Ada", "Kai"];
ImmutableList<string> after = before.Add("Lin").Remove("Ada");
Console.WriteLine($"before: {string.Join(", ", before)}");
Console.WriteLine($"after:  {string.Join(", ", after)}");`),
      { ul: [
        "`Add` and `Remove` leave `before` alone and **return** a new list, as string methods do (5.1).",
        "A record whose members are all immutable is immutable all the way down. That is **deep** immutability."
      ] },
      page("Rules"),
      { table: { head: ["You write", "It stops", "It does not stop"], rows: [
        ["`readonly` field", "assigning the field after the constructor (CS0191)", "changing the object it refers to"],
        ["`{ get; }`", "assigning the property outside the constructor (CS0200)", "the same"],
        ["`{ get; init; }`", "assigning after the object is created (CS8852)", "the same"],
        ["`required`", "forgetting to set it (CS9035)", "anything later"],
        ["`readonly struct`", "a property with a `set` (CS8341), or a method changing a field", "changing an object it refers to"],
        ["`IReadOnlyList<T>`", "`Add` through **this** variable", "the owner changing the list"],
        ["`ImmutableList<T>`", "any change, by anyone", "changing the items, if they can change"]
      ] } },
      run("views", "one source, three ways to hand it out", C`var marks = new List<int> { 50, 60 };
IReadOnlyList<int> view = marks;
IReadOnlyList<int> wrapper = marks.AsReadOnly();
IReadOnlyList<int> copy = [.. marks];
marks.Add(70);
Console.WriteLine($"view {view.Count}, wrapper {wrapper.Count}, copy {copy.Count}");

((List<int>)view).Add(80);
Console.WriteLine($"after a cast: {marks.Count}");
Console.WriteLine($"can the wrapper be cast? {(object)wrapper is List<int>}");`),
      { ul: [
        "A **view** shows the original, changes and all. If it is really the list, a cast gets the list back.",
        "`AsReadOnly()` is a view that cannot be cast back. The owner's changes still show.",
        "`[.. marks]` copies the items as they are now. Only the copy stands still."
      ] },
      page("Variations"),
      { h: "Copy on the way in, view on the way out" },
      run("defend", "the quiz cannot be changed from outside, whatever the caller keeps", C`var source = new List<string> { "2 + 2", "3 * 3" };
var quiz = new Quiz(source);
source.Clear();
Console.WriteLine($"{quiz.Questions.Count} questions");
Console.WriteLine(quiz.Questions is List<string> ? "can be cast and changed" : "cannot be cast to List");

class Quiz(IEnumerable<string> questions)
{
    private readonly List<string> mine = [.. questions];
    public IReadOnlyList<string> Questions => mine.AsReadOnly();
}`),
      { ul: [ "This is a **defensive copy**. Taking an `ImmutableArray<string>` instead needs no copy at all: nobody can change it." ] },
      { h: "Change one thing deep inside" },
      run("nested", "a new school, a new room, and everything else shared", C`using System.Collections.Immutable;

var before = new School("Hill", [new Room("A", 30), new Room("B", 24)]);
var after = before with
{
    Rooms = before.Rooms.SetItem(1, before.Rooms[1] with { Seats = 28 })
};
Console.WriteLine($"{before.Rooms[1].Seats} -> {after.Rooms[1].Seats}");
Console.WriteLine($"room A is the same object: {ReferenceEquals(before.Rooms[0], after.Rooms[0])}");

record School(string Name, ImmutableList<Room> Rooms);
record Room(string Name, int Seats);`),
      { ul: [
        "Only the path to the change is made again: the room, the list and the school. Room A is **shared**, which is safe because it can never change.",
        "`SetItem(i, x)` returns a list with item i replaced."
      ] },
      { h: "Undo for free" },
      run("undo", "keep the old versions; they cannot have changed", C`using System.Collections.Immutable;

var history = new Stack<ImmutableList<string>>();
ImmutableList<string> page = [];
Do(page.Add("Dear Ada,"));
Do(page.Add("See you soon"));
Do(page.SetItem(1, "See you on Friday"));
Console.WriteLine(string.Join(" / ", page));
page = history.Pop();
Console.WriteLine(string.Join(" / ", page));
page = history.Pop();
Console.WriteLine(string.Join(" / ", page));

void Do(ImmutableList<string> next)
{
    history.Push(page);
    page = next;
}`),
      { h: "Many changes at once: a builder" },
      run("builder", "change freely, then freeze", C`using System.Collections.Immutable;

var builder = ImmutableArray.CreateBuilder<int>();
for (int i = 1; i <= 5; i++) builder.Add(i * i);
ImmutableArray<int> squares = builder.ToImmutable();
builder.Add(999);
Console.WriteLine($"{string.Join(" ", squares)} ({squares.Length} of {builder.Count})");`),
      { h: "A check that with cannot skip" },
      run("checked", "the setter and the constructor both go through Check", C`var volume = new Volume(40);
try { var loud = volume with { Level = 400 }; }
catch (ArgumentOutOfRangeException) { Console.WriteLine("with: refused"); }
try { var wrong = new Volume(-1); }
catch (ArgumentOutOfRangeException) { Console.WriteLine("new: refused"); }
Console.WriteLine(volume with { Level = 55 });

record Volume(int Level)
{
    public int Level { get; init => field = Check(value); } = Check(Level);

    private static int Check(int level) =>
        level is >= 0 and <= 100 ? level : throw new ArgumentOutOfRangeException(nameof(level));
}`),
      { ul: [
        "`with` copies the object and then runs the **init** accessors. It does not run your constructor, so a check that lives only there is skipped.",
        "`field` (C# 14) is the property's own hidden field, so a checking `init` needs no field of your own.",
        "The first value, `= Check(Level)`, goes straight into that field and does **not** pass through `init`. That is why it needs its own check."
      ] },
      page("Under the hood"),
      { ul: [
        "Making a new list for each change sounds slow. The trick is **structural sharing**: the new version points at the parts of the old one that did not change.",
        "A linked list shows it best. Here one new node goes in front, and the old list becomes the new one's tail."
      ] },
      run("sharing", "two lists, four nodes", C`Node? two = new Node("b", new Node("a", null));
var first = new Node("c", two);
var second = new Node("d", two);
Console.WriteLine($"{Show(first)} and {Show(second)}");
Console.WriteLine($"same tail: {ReferenceEquals(first.Rest, second.Rest)}");

static string Show(Node? n) => n is null ? "." : n.Value + " " + Show(n.Rest);

record Node(string Value, Node? Rest);`),
      { ul: [ "`ImmutableStack<T>` works like this. `ImmutableList<T>` keeps its items in a balanced **tree**, so a change makes only the nodes on one path from the root: about log n of them." ] },
      { table: { head: ["Type", "Read by index", "Add one", "Good for"], rows: [
        ["`List<T>`", "O(1)", "O(1), now and then O(n)", "private work inside a method"],
        ["`ImmutableArray<T>`", "O(1)", "O(n): copies them all", "read often, changed seldom"],
        ["`ImmutableList<T>`", "O(log n)", "O(log n)", "many versions of a long list"],
        ["`ImmutableDictionary<K, V>`", "O(log n) by key", "O(log n)", "many versions of a lookup"],
        ["`FrozenDictionary<K, V>`", "fast by key; slow to build", "not possible", "a lookup made once at the start"]
      ] } },
      page("Pitfalls"),
      { h: "Throwing the new list away" },
      run("pit-lost", "Add returned a list that nobody kept", C`using System.Collections.Immutable;

ImmutableList<int> xs = [1, 2];
xs.Add(3);
Console.WriteLine(xs.Count);`),
      "It compiles and does nothing. Write `xs = xs.Add(3);`.",
      { h: "Assigning an item — CS0200" },
      run("pit-assign", "the indexer has no set", C`using System.Collections.Immutable;

ImmutableList<int> xs = [1, 2];
xs[0] = 9;
Console.WriteLine(xs[0]);`),
      "The compiler says the indexer *cannot be assigned to -- it is read only*. Use `xs = xs.SetItem(0, 9);`.",
      { h: "An ImmutableArray nobody filled — NullReferenceException" },
      run("pit-default", "a struct with no array inside", C`using System.Collections.Immutable;

var card = new Card();
Console.WriteLine(card.Tags.Length);

class Card
{
    public ImmutableArray<string> Tags { get; init; }
}`),
      "`ImmutableArray<T>` is a **struct**, so its default value is not an empty array: it holds no array at all, and nullable warnings do not see it. Give it a start: `= [];`. `IsDefault` tells you which it is.",
      { h: "Same items, not equal" },
      run("pit-equal", "a record compares its members, and these compare by reference", C`using System.Collections.Immutable;

var a = new Tagged("Dune", ["sf", "classic"]);
var b = new Tagged("Dune", ["sf", "classic"]);
Console.WriteLine(a == b);
Console.WriteLine(a.Tags.SequenceEqual(b.Tags));

record Tagged(string Title, ImmutableArray<string> Tags);`),
      "8.7 showed this for a `List`. An immutable collection does not change it. When it matters, write the record's `Equals` with `SequenceEqual`, and a `GetHashCode` to go with it.",
      { h: "A value worked out once, then copied" },
      run("pit-stale", "Area was stored for the old width", C`var small = new Box(2, 3);
var wide = small with { Width = 10 };
Console.WriteLine($"{wide.Width} x {wide.Height} = {wide.Area}");

record Box(int Width, int Height)
{
    public int Area { get; } = Width * Height;
}`),
      "`with` copies the stored 6. Work it out when it is read: `public int Area => Width * Height;`.",
      page("Choosing"),
      { table: { head: ["Situation", "Use"], rows: [
        ["a local list inside one method", "`List<T>`. Nobody else can see it"],
        ["a small value", "`readonly record struct`, or a record"],
        ["a class that owns a list and shows it", "a private `List<T>`, handed out with `AsReadOnly()`"],
        ["data shared between threads, or kept as versions", "a record of immutable collections"],
        ["a table that never changes after the start", "`FrozenDictionary` or `FrozenSet`"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 7.6 references; 8.7 records and `with`; 8.8 value types; 5.1 strings are immutable.",
        "**Next:** D1.6 copies of structs; 11.6 work shared between tasks; 12.7 linked lists.",
        "**AQA:** 4.11.1 immutable data structures are one reason functional code is easier to spread over many machines."
      ] },
      page("Good practice"),
      { ul: [
        "Start immutable: `get` or `init`, records, `IReadOnlyList<T>` in signatures. Allow change where there is a reason.",
        "Decide who **owns** each collection. The owner copies what comes in and hands out a view.",
        "Do not use an immutable collection for a loop that builds a list. Use `List<T>` or a builder, and freeze it at the end."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *A playlist nobody else can change*, *Undo and redo* and *One mark changed*." ] },
      page("Quick reference"),
      run("qr", "change by copying, freeze a lookup", C`using System.Collections.Immutable;
using System.Collections.Frozen;

var v1 = new Note("Plan", ["draft"]);
var v2 = v1 with { Tags = v1.Tags.Add("urgent") };
Console.WriteLine($"{v1.Tags.Count} {v2.Tags.Count}");

FrozenDictionary<string, int> days = new Dictionary<string, int> { ["May"] = 31, ["June"] = 30 }.ToFrozenDictionary();
Console.WriteLine(days["June"]);

record Note(string Title, ImmutableList<string> Tags);`),
      { ul: [
        "`readonly`, `get`, `init`: the variable is fixed, its object is not.",
        "View: `AsReadOnly()`. Copy: `[.. xs]`. Never changes: `ImmutableList<T>`.",
        "`xs = xs.Add(x)` · `xs.SetItem(i, x)` · `ToBuilder()` … `ToImmutable()`.",
        "`with` copies, then runs `init`. It skips the constructor."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0200", "assigning a property or indexer that has no `set`", "Pitfalls"],
        ["CS0191", "assigning a `readonly` field after the constructor", "Rules"],
        ["CS8852", "assigning an `init` property after creation", "Rules"],
        ["CS9035", "a `required` member was not set", "Rules"],
        ["NullReferenceException", "a default `ImmutableArray<T>`", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var box = new Box(new[] { 1, 2, 3 });
var other = box with { };
other.Items[0] = 9;
Console.WriteLine($"{box.Items[0]} {ReferenceEquals(box, other)} {ReferenceEquals(box.Items, other.Items)}");

record Box(int[] Items);`, why: "with makes a new Box, but both refer to the same array: the change shows through either.", concepts: ["readonly-depth"] },
        { id: "p2", src: C`using System.Collections.Immutable;

ImmutableList<int> a = [1, 2];
var b = a.Add(3);
a.Add(4);
a = b.Remove(1);
Console.WriteLine($"{string.Join(" ", a)} | {string.Join(" ", b)}");`, why: "The Add(4) result is dropped. a becomes b without the 1, and b itself never changes.", concepts: ["immutable-collections"] },
        { id: "p3", src: C`var xs = new List<int> { 1 };
IReadOnlyList<int> seen = xs;
int[] kept = [.. xs];
xs[0] = 5;
xs.Add(6);
Console.WriteLine($"{seen[0]} {seen.Count} {kept[0]} {kept.Length}");`, why: "seen is the list itself under a smaller type, so it shows both changes. kept is a copy made before them.", concepts: ["defensive-copies"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that the first item becomes 9 in the new list only.", src: C`using System.Collections.Immutable;

ImmutableList<int> a = [1, 2];
var b = a.@@;
Console.WriteLine($"{a[0]} {b[0]}");`, out: "1 9", answer: "SetItem(0, 9)", concepts: ["immutable-collections"] },
        { id: "f2", q: "Fill the gap to make a copy of the order with a new postcode inside its address.", src: C`var order = new Order(7, new Address("Leeds", "LS1"));
var moved = order with { To = @@ { Postcode = "LS9" } };
Console.WriteLine($"{order.To.Postcode} {moved.To.City} {moved.To.Postcode}");

record Order(int Id, Address To);
record Address(string City, string Postcode);`, out: "LS1 Leeds LS9", answer: "order.To with", concepts: ["with-updates"] }
      ],
      bug: [
        { id: "b1", q: "Clearing the caller's list must not empty the menu: it should print 2.", src: C`var dishes = new List<string> { "soup", "pie" };
var menu = new Menu(dishes);
dishes.Clear();
Console.WriteLine(menu.Dishes.Count);

class Menu(List<string> dishes)
{
    public IReadOnlyList<string> Dishes { get; } = dishes;
}`, out: "2", fixedText: "prints 2", why: "IReadOnlyList is only a view of the caller's own list. Copy it on the way in: = [.. dishes];", concepts: ["defensive-copies"] },
        { id: "b2", q: "The total should follow the price: it should print 60.", src: C`var line = new Line(20, 2);
var dearer = line with { Price = 30 };
Console.WriteLine(dearer.Total);

record Line(int Price, int Quantity)
{
    public int Total { get; } = Price * Quantity;
}`, out: "60", fixedText: "prints 60", why: "Total was stored when the first line was made, and with copies it. Compute it on reading: public int Total => Price * Quantity;", concepts: ["with-updates"] }
      ]
    },
    flashcards: [
      ["What does a `readonly` field of type List<T> stop?", "Assigning a different list to it. The list itself can still change."],
      ["What is the difference between shallow and deep immutability?", "Shallow: the object's own values are fixed. Deep: everything they refer to is fixed too."],
      ["Is an IReadOnlyList<T> immutable?", "No. It is a view: you cannot change it through that variable, but the owner still can."],
      ["What is a defensive copy?", "A copy of a collection taken as it comes in, so the caller's later changes do not reach you."],
      ["What does ImmutableList<T>.Add do?", "Returns a new list with the item. The old list is unchanged, so keep the result."],
      ["What is structural sharing?", "A new version refers to the unchanged parts of the old one instead of copying them."],
      ["Does `with` run a record's constructor checks?", "No: it copies the object and runs the init accessors of the members you set."],
      ["What is the default value of an ImmutableArray<T>?", "One with no array inside: using it throws NullReferenceException. Start it with []."],
      ["When is a FrozenDictionary the right choice?", "For a lookup built once at the start and then only read."]
    ],
    quiz: [
      { q: "`private readonly List<int> scores = new();` Which line fails to compile in a method of that class?", opts: ["scores.AddRange([5, 6]);", "scores.Clear();", "scores = new List<int>();", "scores[0] = scores[1];"], ans: 2, why: "readonly protects the variable, so only giving it another list is refused (CS0191)." },
      { q: "A class returns its private `List<T>` as an `IReadOnlyList<T>`. What can a determined caller still do?", opts: ["nothing: the compiler prevents it", "cast it back to List<T> and change it", "add items through the interface", "change the type of the items"], ans: 1, why: "It is still the same list object. AsReadOnly() gives a wrapper that cannot be cast back." },
      { q: "You add 10,000 items one at a time to an `ImmutableArray<T>`. Why is that a poor idea?", opts: ["each Add copies the whole array", "it can hold only 16 items", "each Add changes the earlier versions", "it sorts itself after each Add"], ans: 0, why: "Add is O(n) for ImmutableArray, so the loop is O(n²). Use a builder and freeze it at the end." },
      { q: "`var b = a with { Name = \"x\" };` Record a has a `List<string> Tags`. How many lists of tags are there now?", opts: ["none", "one, shared by both", "two with the same items", "two, one of them empty"], ans: 1, why: "with copies the reference, so both records refer to the same list." },
      { q: "Which type is safe to share between threads with no further care?", opts: ["List<string>", "IReadOnlyList<string>", "ReadOnlyCollection<string>", "ImmutableList<string>"], ans: 3, why: "Nobody can change it. The others may be views of a list that someone else is changing." }
    ]
  });
  K.add({ tasks: {
    "D1.5-playlist": { lesson: "D1.5", title: "A playlist nobody else can change", tier: "core", minutes: 15, concepts: ["defensive-copies", "readonly-depth"],
      statement: ["Write a class `Playlist` made from an `IEnumerable<string>`. It keeps its own copy of the songs. `Songs` shows them as an `IReadOnlyList<string>` that cannot be cast to a list or an array and changed, and `Add(string)` is the only way in.", "The starter reads one line of songs, makes the playlist and then does its worst: it clears its own list, tries two casts, and calls `Add(\"encore\")`. It must print the songs that were read, followed by `encore`, and `blocked` twice."],
      starter: C`var songs = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).ToList();
var list = new Playlist(songs);
songs.Clear();
Console.WriteLine(list.Songs is List<string> or string[] ? "changed" : "blocked");
try { ((IList<string>)list.Songs).Add("intruder"); Console.WriteLine("changed"); }
catch (NotSupportedException) { Console.WriteLine("blocked"); }
list.Add("encore");
Console.WriteLine(string.Join(" ", list.Songs));

class Playlist(IEnumerable<string> songs)
{
    private readonly IEnumerable<string> mine = songs;
    public IReadOnlyList<string> Songs => (List<string>)mine;
    public void Add(string song) => ((List<string>)mine).Add(song);
}
`,
      examples: [{ stdin: "Intro Theme", out: "blocked\nblocked\nIntro Theme encore" }],
      hidden: [{ stdin: "", out: "blocked\nblocked\nencore" }, { stdin: "a b c", out: "blocked\nblocked\na b c encore" }],
      rules: [uses(/IReadOnlyList<\s*string\s*>\s+Songs/, "Songs is an IReadOnlyList<string>."), uses(/class\s+Playlist[\s\S]*(\[\s*\.\.|\.ToList\s*\(|new\s+List<\s*string\s*>\s*\(\s*\w|\.AddRange\s*\(|Immutable)/, "Playlist copies the songs it is given.", "copy")],
      hints: ["The copy: private readonly List<string> mine = [.. songs];", "The view: public IReadOnlyList<string> Songs => mine.AsReadOnly();", "Add then is simply mine.Add(song); no cast is needed, because mine is a List<string>."],
      answer: C`var songs = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).ToList();
var list = new Playlist(songs);
songs.Clear();
Console.WriteLine(list.Songs is List<string> or string[] ? "changed" : "blocked");
try { ((IList<string>)list.Songs).Add("intruder"); Console.WriteLine("changed"); }
catch (NotSupportedException) { Console.WriteLine("blocked"); }
list.Add("encore");
Console.WriteLine(string.Join(" ", list.Songs));

class Playlist(IEnumerable<string> songs)
{
    private readonly List<string> mine = [.. songs];
    public IReadOnlyList<string> Songs => mine.AsReadOnly();
    public void Add(string song) => mine.Add(song);
}` },
    "D1.5-undo": { lesson: "D1.5", title: "Undo and redo", tier: "stretch", minutes: 30, concepts: ["immutable-collections"],
      statement: ["Keep a to-do list as an `ImmutableList<string>`, and keep its earlier versions, in two stacks of such lists, so that changes can be undone and done again. A new change throws away whatever could be redone.", "Commands, one per line: `add WORD`, `drop N` (remove item N, counting from 1), `undo`, `redo`. After each, print the list joined by commas, or `(empty)`. When there is nothing to undo or redo, or no item N, print `no` and change nothing."],
      starter: C`using System.Collections.Immutable;

ImmutableList<string> list = [];
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
}
`,
      examples: [{ stdin: "add tea\nadd milk\ndrop 1\nundo\nundo\nredo\nadd jam\nredo", out: "tea\ntea,milk\nmilk\ntea,milk\ntea\ntea,milk\ntea,milk,jam\nno" }],
      hidden: [{ stdin: "undo\nadd a\nundo\nundo\nredo", out: "no\na\n(empty)\nno\na" }, { stdin: "add a\ndrop 2\ndrop 0\ndrop 1\nundo", out: "a\nno\nno\n(empty)\na" }],
      rules: [uses(/ImmutableList<\s*string\s*>/, "Keep the list as an ImmutableList<string>."), uses(/Stack<\s*ImmutableList<\s*string\s*>\s*>/, "Keep the versions in stacks of ImmutableList<string>.", "stacks"), noUse(/\.ToList\s*\(|new\s+List</, "No copying: the old versions cannot change.")],
      hints: ["Two stacks: past and future. A change does past.Push(list); future.Clear(); list = list.Add(…);", "undo: if past is empty print no; otherwise future.Push(list); list = past.Pop(). redo is the mirror image.", "A switch on p with list patterns (D1.4) keeps it short: [\"add\", var w], [\"drop\", var n], [\"undo\"], [\"redo\"]."],
      answer: C`using System.Collections.Immutable;

ImmutableList<string> list = [];
var past = new Stack<ImmutableList<string>>();
var future = new Stack<ImmutableList<string>>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    bool done = line.Split(' ') switch
    {
        ["add", var word] => Change(list.Add(word)),
        ["drop", var n] when int.Parse(n) >= 1 && int.Parse(n) <= list.Count => Change(list.RemoveAt(int.Parse(n) - 1)),
        ["undo"] => Step(past, future),
        ["redo"] => Step(future, past),
        _ => false
    };
    Console.WriteLine(!done ? "no" : list.IsEmpty ? "(empty)" : string.Join(",", list));
}

bool Change(ImmutableList<string> next)
{
    past.Push(list);
    future.Clear();
    list = next;
    return true;
}

bool Step(Stack<ImmutableList<string>> from, Stack<ImmutableList<string>> to)
{
    if (from.Count == 0) return false;
    to.Push(list);
    list = from.Pop();
    return true;
}` },
    "D1.5-mark": { lesson: "D1.5", title: "One mark changed", tier: "core", minutes: 20, concepts: ["with-updates", "immutable-collections"],
      statement: ["The starter builds a `Group` of `Pupil` records from lines `NAME MARK`, up to a line `--`. After it come changes in the same form.", "Write `Remark(Group g, string name, int mark)`, which returns a **new** group with that pupil's mark changed, or the **same** group when nobody has that name. Use `with`, and `SetItem` or `Replace` on the list. Every mark must be 0 to 100: make `Mark` refuse anything else with `ArgumentOutOfRangeException`, in `with` as well as in `new`. For each change print `NAME OLD -> NEW, K kept`, where K is how many pupil objects the two groups share; `no NAME`; or `refused`. Finish with the first group's average, one decimal place."],
      starter: C`using System.Collections.Immutable;

var pupils = ImmutableList.CreateBuilder<Pupil>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "--")
{
    string[] p = line.Split(' ');
    pupils.Add(new Pupil(p[0], int.Parse(p[1])));
}
var first = new Group(pupils.ToImmutable());
var group = first;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
}
Console.WriteLine($"average at the start {first.Pupils.Average(x => x.Mark):F1}");

record Group(ImmutableList<Pupil> Pupils);
record Pupil(string Name, int Mark);
`,
      examples: [{ stdin: "Ada 90\nKai 60\nLin 75\n--\nKai 68\nZoe 10\nAda 101\nKai 70", out: "Kai 60 -> 68, 2 kept\nno Zoe\nrefused\nKai 68 -> 70, 2 kept\naverage at the start 75.0" }],
      hidden: [{ stdin: "Ada 0\n--\nAda 100\nAda -1", out: "Ada 0 -> 100, 0 kept\nrefused\naverage at the start 0.0" }, { stdin: "A 1\nB 2\nC 4\nD 5\n--\nD 6", out: "D 5 -> 6, 3 kept\naverage at the start 3.0" }],
      rules: [uses(/Group\s+Remark\s*\(/, "Write Group Remark(…)."), uses(/\bwith\s*\{[\s\S]*\bwith\s*\{/, "Change the group and the pupil with `with`.", "with"), uses(/\.SetItem\s*\(|\.Replace\s*\(/, "Replace one item: SetItem or Replace.", "setitem"), uses(/init\s*(=>|\{)/, "Check the mark in an init accessor, which `with` runs.", "init")],
      hints: ["int i = g.Pupils.FindIndex(p => p.Name == name); when i < 0 return g; otherwise g with { Pupils = g.Pupils.SetItem(i, g.Pupils[i] with { Mark = mark }) }.", "record Pupil(string Name, int Mark) { public int Mark { get; init => field = Check(value); } = Check(Mark); private static int Check(int m) => … }", "Kept: next.Pupils.Count(p => group.Pupils.Any(q => ReferenceEquals(p, q))). A record's == would compare values instead."],
      answer: C`using System.Collections.Immutable;

var pupils = ImmutableList.CreateBuilder<Pupil>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "--")
{
    string[] p = line.Split(' ');
    pupils.Add(new Pupil(p[0], int.Parse(p[1])));
}
var first = new Group(pupils.ToImmutable());
var group = first;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    try
    {
        var next = Remark(group, p[0], int.Parse(p[1]));
        if (ReferenceEquals(next, group)) { Console.WriteLine($"no {p[0]}"); continue; }
        int kept = next.Pupils.Count(a => group.Pupils.Any(b => ReferenceEquals(a, b)));
        int old = group.Pupils.First(a => a.Name == p[0]).Mark;
        Console.WriteLine($"{p[0]} {old} -> {p[1]}, {kept} kept");
        group = next;
    }
    catch (ArgumentOutOfRangeException) { Console.WriteLine("refused"); }
}
Console.WriteLine($"average at the start {first.Pupils.Average(x => x.Mark):F1}");

static Group Remark(Group g, string name, int mark)
{
    int i = g.Pupils.FindIndex(p => p.Name == name);
    return i < 0 ? g : g with { Pupils = g.Pupils.SetItem(i, g.Pupils[i] with { Mark = mark }) };
}

record Group(ImmutableList<Pupil> Pupils);
record Pupil(string Name, int Mark)
{
    public int Mark { get; init => field = Check(value); } = Check(Mark);

    private static int Check(int mark) =>
        mark is >= 0 and <= 100 ? mark : throw new ArgumentOutOfRangeException(nameof(mark));
}` }
  }, cards: {
    "uD15-readonly": { title: "What did readonly stop?", lesson: "D1.5", concepts: ["readonly-depth"], kind: "predict",
      vary: function (r, n) {
        var a = 1 + r(9), b = 1 + r(9), c = 10 + r(9), arr = n % 2 === 0;
        return { prompt: "What does this print?", label: arr ? "an array in a record" : "a number in a record", params: [],
          src: arr
            ? "var x = new Pair(\"p\", new[] { " + a + ", " + b + " });\nvar y = x with { Name = \"q\" };\ny.Values[" + r(2) + "] = " + c + ";\nConsole.WriteLine($\"{x.Name} {x.Values[0]} {x.Values[1]} {y.Name}\");\n\nrecord Pair(string Name, int[] Values);"
            : "var x = new Pair(\"p\", " + a + ");\nvar y = x with { Value = " + c + " };\nx = x with { Name = \"r\" };\nConsole.WriteLine($\"{x.Name} {x.Value} {y.Name} {y.Value}\");\n\nrecord Pair(string Name, int Value);",
          hint: "with copies each member. For an array that is a copy of the reference, not of the items." };
      } },
    "uD15-views": { title: "View or copy?", lesson: "D1.5", concepts: ["defensive-copies"], kind: "predict",
      vary: function (r, n) {
        var how = [["a view", "xs"], ["a wrapper", "xs.AsReadOnly()"], ["a copy", "[.. xs]"]][n % 3];
        var a = 1 + r(9), b = 1 + r(9), c = 10 + r(9), add = 1 + r(2), adds = "";
        for (var i = 0; i < add; i++) adds += "xs.Add(" + r(9) + ");\n";
        return { prompt: "What does this print?", label: how[0] + ", then the owner changes the list", params: [],
          src: "var xs = new List<int> { " + a + ", " + b + " };\nIReadOnlyList<int> ys = " + how[1] + ";\nxs[0] = " + c + ";\n" + adds + "Console.WriteLine($\"{ys[0]} {ys.Count}\");",
          hint: "A view and a wrapper look through at the owner's list. A copy was made once." };
      } },
    "uD15-lists": { title: "Which version is it?", lesson: "D1.5", concepts: ["immutable-collections"], kind: "predict",
      vary: function (r, n) {
        var a = 1 + r(4), b = 5 + r(4), c = 10 + r(9), keep = n % 2 === 0;
        return { prompt: "What does this print?", label: keep ? "every result kept" : "one result dropped", params: [],
          src: "using System.Collections.Immutable;\n\nImmutableList<int> x = [" + a + ", " + b + "];\nvar y = x.Add(" + c + ");\n" + (keep ? "x = " : "") + "x.Insert(0, 0);\nvar z = y.SetItem(1, 7).Remove(" + a + ");\nConsole.WriteLine($\"{string.Join(\" \", x)} | {string.Join(\" \", y)} | {string.Join(\" \", z)}\");",
          hint: "Each method returns a new list. A list changes nothing in itself, so only an assignment moves a name." };
      } },
    "uD15-with": { title: "Change one thing deep inside", lesson: "D1.5", concepts: ["with-updates"], kind: "write",
      vary: function (r, n) {
        var v = [["Trip", "Hotel", "City", "Nights"], ["Order", "Address", "Street", "Number"], ["Car", "Engine", "Maker", "Power"]][n % 3];
        var d = 1 + r(9), s0 = pick(r, ["Oak", "Elm", "Ash"]), n0 = 2 + r(20);
        var starter = "string[] p = (Console.ReadLine() ?? \"\").Split(' ');\nvar a = new " + v[0] + "(1, new " + v[1] + "(p[0], int.Parse(p[1])));\nvar b = More(a);\nConsole.WriteLine($\"{a.Part." + v[3] + "} {b.Part." + v[3] + "} {b.Part." + v[2] + "} {b.Id}\");\n\nrecord " + v[0] + "(int Id, " + v[1] + " Part);\nrecord " + v[1] + "(string " + v[2] + ", int " + v[3] + ");\n";
        var body = "static " + v[0] + " More(" + v[0] + " x) => x with { Part = x.Part with { " + v[3] + " = x.Part." + v[3] + " + " + d + " } };\n";
        return { prompt: "Write `static " + v[0] + " More(" + v[0] + " x)`. It returns a new " + v[0] + " whose part has its " + v[3] + " raised by " + d + ", everything else the same and x unchanged. The starter calls it.", label: v[3] + " + " + d, params: [v[3], String(d)], starter: starter,
          cases: [[s0, n0], ["Fir", 0], ["Yew", 100]].map(function (c) { return { stdin: c[0] + " " + c[1], out: c[1] + " " + (c[1] + d) + " " + c[0] + " 1" }; }),
          rules: [{ id: "with", test: function (s) { return (s.match(/\bwith\s*\{/g) || []).length >= 2; }, msg: "Use with twice: once for the outer record, once for its part." }],
          hint: "x with { Part = x.Part with { … } }",
          answer: starter.replace("\nrecord " + v[0], "\n" + body + "\nrecord " + v[0]) };
      } }
  } });
})();

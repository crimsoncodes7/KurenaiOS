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
      statement: ["Write `Summary(IEnumerable<int> xs)`, which returns a tuple `(int Min, int Max, double Average)` and walks `xs` **once**. The starter's `Watched` source counts its walks.", "Read one line of whole numbers (at least one). Print `MIN MAX AVERAGE`, the average with one decimal place, then `walks W`."],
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
      statement: ["The starter's `Lines` reads its reader once and cannot go back. Write a class `Replay<T>` that implements `IEnumerable<T>`: it takes a sequence, walks it **once**, keeps each item it has read, and lets callers walk it as often as they like. It must read no further than it has been asked to.", "The first line is a list of counts. For each count n print the first n of the remaining lines, joined by commas (`-` when there are none), then ` | read R`, where R is how many lines have been read so far."],
      starter: C`int read = 0;
int[] counts = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();

IEnumerable<string> Lines()
{
    while (Console.ReadLine() is string line && line != "") { read++; yield return line; }
}
`,
      examples: [{ stdin: "2 1 3\nred\ngreen\nblue\nblack", out: "red,green | read 2\nred | read 2\nred,green,blue | read 3" }],
      hidden: [{ stdin: "5 5\na\nb", out: "a,b | read 2\na,b | read 2" }, { stdin: "0 1\nx\ny", out: "- | read 0\nx | read 1" }, { stdin: "3", out: "- | read 0" }],
      rules: [uses(/class\s+Replay\s*<\s*T\s*>/, "Write class Replay<T>."), uses(/IEnumerable<\s*T\s*>\s*(\r?\n|\{|where)/, "Replay<T> implements IEnumerable<T>.", "iface"), uses(/MoveNext\s*\(/, "Move the source's enumerator yourself, one item at a time.", "move"), noUse(/\.ToList\s*\(|AddRange/, "ToList would read everything at once.")],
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
})();

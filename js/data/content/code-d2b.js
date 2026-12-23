/* Kurenai OS — data/content/code-d2b.js
   Code · deepening module D2, Concurrency and parallelism · Part B ·
   Working in parallel, D2.6–D2.10 (docs/code-plan.md §3.2), in the app on
   the FULL runtime (where: "sandbox", invariant 105).

   Cancellation and time (D2.6), the smaller tools (D2.7), channels (D2.8),
   Parallel and PLINQ (D2.9), async streams (D2.10). The part's project, a
   parallel file indexer, is built in Rider (rp-d2b-indexer).

   The rules of code-d2a.js's header hold here: one thread in the app, so a
   program that needs two is a {code} block from a real run, or runs on the
   step scheduler (RUN). Nothing printed may depend on timing.

   THE CLOCK MOVED BY HAND (D2.6). Time in these programs is a TimeProvider
   whose clock stands still until Advance(seconds): the constant CLOCK. A
   delay that ends lets the waiting code run at once, inside Advance; after
   a cancel the waiting code may run a little later. So a program awaits its
   job before it prints what a cancel did.

   Sources are String.raw templates, so C# reads as C#; every program agrees
   with .NET (tools/cs_diff.mjs).                                          */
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

  /* the clock moved by hand, as the header says */
  var CLOCK = C`class HandClock : TimeProvider
{
    private readonly List<Alarm> alarms = [];
    public int Now { get; private set; }      // in seconds

    public void Advance(int seconds)
    {
        while (seconds-- > 0)
        {
            Now++;
            foreach (Alarm a in alarms.Where(a => a.At <= Now).ToList())
                if (alarms.Remove(a)) a.Ring();
        }
    }

    public override ITimer CreateTimer(TimerCallback ring, object? state, TimeSpan due, TimeSpan period)
    {
        var alarm = new Alarm(this, () => ring(state));
        alarm.Change(due, period);
        return alarm;
    }

    private class Alarm(HandClock clock, Action ring) : ITimer
    {
        public double At;
        public void Ring() => ring();
        public bool Change(TimeSpan due, TimeSpan period)
        {
            Dispose();
            if (due < TimeSpan.Zero) return true;
            At = clock.Now + due.TotalSeconds;
            clock.alarms.Add(this);
            return true;
        }
        public void Dispose() => clock.alarms.Remove(this);
        public ValueTask DisposeAsync() { Dispose(); return default; }
    }
}`;

  /* ================================================================
     D2.6 Cancellation, timeouts and time
     ================================================================ */
  K.add({ concepts: {
    "cancel-cause": { name: "Who stopped it?", lesson: "D2.6", about: "a linked source for user or limit, and a timeout reported as a TimeoutException" },
    "cancel-callback": { name: "Act on a cancel", lesson: "D2.6", about: "Register runs your code when the token is cancelled, so any wait can end" },
    "cancel-tidy": { name: "Stop tidily", lesson: "D2.6", about: "check between steps, undo the half-done one, and clean up with a token of its own" },
    "hand-clock": { name: "A clock you can move", lesson: "D2.6", about: "take a TimeProvider, and a 30-second limit is tested at once" }
  } });
  lesson("D2.6", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "11.7 gave you the parts: a **source** (`CancellationTokenSource`) that asks for a stop, and a **token** that the work looks at.",
        "In a real program the work is several methods deep. One method that forgets the token, and nothing below it ever stops."
      ] },
      run("problem", "the reader closes the report at page 2: with the token passed on, and without", C`foreach (bool passOn in new[] { false, true })
{
    using var cts = new CancellationTokenSource();
    int read = 0;
    try { await ReportAsync(cts.Token); }
    catch (OperationCanceledException) { }
    Console.WriteLine($"passed on: {passOn}, pages read: {read}");

    async Task ReportAsync(CancellationToken token)
    {
        for (int book = 1; book <= 2; book++)
            await BookAsync(passOn ? token : CancellationToken.None);
    }

    async Task BookAsync(CancellationToken token)
    {
        for (int p = 1; p <= 50; p++)
        {
            token.ThrowIfCancellationRequested();
            await Task.Yield();
            read++;
            if (read == 2) cts.Cancel();     // the reader closes it
        }
    }
}`),
      { ul: [
        "`CancellationToken.None` is a token that is never cancelled. It is also what `default` gives you.",
        "Passing the token on is the easy half. Three questions are left, and this lesson answers them:",
        "**Who** stopped it: the user, or a time limit?",
        "**What is left behind** when it stops half way?",
        "**How do you test** a limit of 30 seconds without waiting 30 seconds?"
      ] },
      page("Core idea"),
      { callout: { t: "def", h: "A linked source", body: ["A source that is cancelled as soon as **any** of the tokens it was made from is cancelled. The work gets one token; behind it stand the user **and** the limit."] } },
      run("core", "three downloads with a limit of 5 seconds each", C`foreach (var (name, needs, leaves) in new[] { ("logo", 3, 0), ("video", 9, 0), ("map", 9, 2) })
{
    var clock = new HandClock();
    using var user = new CancellationTokenSource();
    Task<string> download = DownloadAsync(name, needs, user.Token, clock);
    if (leaves == 0) clock.Advance(needs);
    else { clock.Advance(leaves); user.Cancel(); }

    try { Console.WriteLine(await download); }
    catch (TimeoutException e) { Console.WriteLine(e.Message); }
    catch (OperationCanceledException) { Console.WriteLine($"{name}: you stopped it"); }
}

static async Task<string> DownloadAsync(string name, int needs, CancellationToken user, TimeProvider clock)
{
    using var limit = new CancellationTokenSource(TimeSpan.FromSeconds(5), clock);
    using var either = CancellationTokenSource.CreateLinkedTokenSource(user, limit.Token);
    try
    {
        await Task.Delay(TimeSpan.FromSeconds(needs), clock, either.Token);
        return $"{name}: done";
    }
    catch (OperationCanceledException) when (!user.IsCancellationRequested)
    {
        throw new TimeoutException($"{name}: no answer in 5 s");
    }
}

${CLOCK}`),
      { ul: [
        "`limit` cancels itself after 5 seconds. `either` is cancelled by the user **or** by the limit.",
        "Both reasons arrive as the same `OperationCanceledException`. The filter `when` (6.4) tells them apart: if the user did not ask, it was the limit.",
        "So a limit leaves the method as a **`TimeoutException`**: something went wrong. A user's stop stays an `OperationCanceledException`: nothing went wrong."
      ] },
      { h: "The clock in these programs" },
      { ul: [
        "`HandClock` stands still until the program says `Advance(3)`. So nine seconds pass at once, and the output is the same every time.",
        "It is a **`TimeProvider`**: the class that .NET asks for the time and for timers. `Task.Delay` and `CancellationTokenSource` take one as an argument.",
        "You need not read `HandClock` now. *Under the hood* goes through it."
      ] },
      page("Rules"),
      { h: "What happens at Cancel()" },
      run("callbacks", "Register gives the token something to run", C`using var cts = new CancellationTokenSource();
CancellationToken token = cts.Token;

using var a = token.Register(() => Console.WriteLine("  close the file"));
using var b = token.Register(() => Console.WriteLine("  hang up"));
var c = token.Register(() => Console.WriteLine("  ring a bell"));
c.Dispose();

Console.WriteLine("cancel:");
cts.Cancel();
Console.WriteLine("cancel again:");
cts.Cancel();
Console.WriteLine("register now:");
using var late = token.Register(() => Console.WriteLine("  too late, so at once"));`),
      { ul: [
        "`Cancel()` runs the registered callbacks **before it returns**, the last one first. So keep them short.",
        "Each runs once. A second `Cancel()` does nothing.",
        "`Register` returns a registration. `Dispose` it and the callback is taken back.",
        "Register on a token that is already cancelled and your callback runs at once.",
        "There is no way back: a cancelled source stays cancelled. The next piece of work needs a new one."
      ] },
      { h: "How a cancelled task ends" },
      run("states", "four tasks that meet a cancelled token", C`using var cts = new CancellationTokenSource();
cts.Cancel();

var tasks = new List<(string Name, Task Task)>
{
    ("a delay with the token", Task.Delay(1000, cts.Token)),
    ("an async method that checks", CheckAsync(cts.Token)),
    ("Task.Run, given the token", Task.Run(() => Console.WriteLine("runs"), cts.Token)),
    ("Task.Run, not given it", Task.Run(() => cts.Token.ThrowIfCancellationRequested()))
};
foreach (var (name, task) in tasks)
{
    try { await task; } catch (OperationCanceledException) { }
    Console.WriteLine($"{name}: {task.Status}");
}

static async Task CheckAsync(CancellationToken token)
{
    await Task.Yield();
    token.ThrowIfCancellationRequested();
}`),
      { ul: [
        "`Canceled` is a third ending, beside `RanToCompletion` and `Faulted`. All four rethrow at the `await`.",
        "Give the token to `Task.Run` as well. Then a job still in the queue never starts, and the task ends as cancelled rather than failed.",
        "`Dispose` your sources, linked ones above all: a linked source stays registered with the tokens it came from until you do."
      ] },
      page("Variations"),
      { h: "End a wait that takes no token" },
      run("register", "an event has no token, so the callback finishes the task", C`var bell = new Doorbell();
using var cts = new CancellationTokenSource();

Task first = RingAsync(bell, cts.Token);
bell.Press();
await first;
Console.WriteLine($"somebody rang; listeners left: {bell.Listeners}");

Task second = RingAsync(bell, cts.Token);
cts.Cancel();
try { await second; }
catch (OperationCanceledException) { Console.WriteLine($"gave up; listeners left: {bell.Listeners}"); }

static async Task RingAsync(Doorbell bell, CancellationToken token)
{
    var rang = new TaskCompletionSource();
    void OnRang() => rang.TrySetResult();

    bell.Rang += OnRang;
    using var stop = token.Register(() => rang.TrySetCanceled(token));
    try { await rang.Task; }
    finally { bell.Rang -= OnRang; }
}

class Doorbell
{
    public event Action? Rang;
    public void Press() => Rang?.Invoke();
    public int Listeners => Rang?.GetInvocationList().Length ?? 0;
}`),
      { ul: [
        "This is D2.2's `TaskCompletionSource`, with two ways to end: the event, or the token.",
        "Both may happen at nearly the same moment, so use the `Try…` forms. The first one wins; the second returns `false` instead of throwing.",
        "`using` takes the registration back and `finally` takes the handler back. Whichever way it ended, nothing is left listening."
      ] },
      { h: "One budget for several steps" },
      run("budget", "4 s, 3 s and 4 s of work: a limit for each step, then one for all", C`foreach (bool shared in new[] { false, true })
{
    var clock = new HandClock();
    Task job = StepsAsync(clock, shared);
    clock.Advance(20);
    await job;
}

static async Task StepsAsync(HandClock clock, bool shared)
{
    using var budget = new CancellationTokenSource(TimeSpan.FromSeconds(8), clock);
    string done = "";
    try
    {
        foreach (var (step, needs) in new[] { ("find", 4), ("fetch", 3), ("show", 4) })
        {
            using var own = new CancellationTokenSource(TimeSpan.FromSeconds(5), clock);
            CancellationToken token = shared ? budget.Token : own.Token;
            await Task.Delay(TimeSpan.FromSeconds(needs), clock, token);
            done += $" {step} at {clock.Now} s;";
        }
    }
    catch (OperationCanceledException) { done += " out of time"; }
    Console.WriteLine((shared ? "8 s in all: " : "5 s each:   ") + done);
}

${CLOCK}`),
      { ul: [
        "A limit for each step says nothing about the whole: three steps of 5 seconds may take 15.",
        "Somebody who waits cares about the **whole**. Make one source at the start and hand its token to every step.",
        "You can have both: link the budget with each step's own limit."
      ] },
      { h: "Stop, and keep what you have" },
      run("partial", "a search that is stopped and still answers", C`using var cts = new CancellationTokenSource();
List<int> primes = Search(1000, cts.Token, found => { if (found == 6) cts.Cancel(); });
Console.WriteLine($"{primes.Count} found: {string.Join(" ", primes)}");

static List<int> Search(int max, CancellationToken token, Action<int> progress)
{
    var primes = new List<int>();
    for (int n = 2; n <= max && !token.IsCancellationRequested; n++)
    {
        if (primes.Any(p => n % p == 0)) continue;
        primes.Add(n);
        progress(primes.Count);
    }
    return primes;
}`),
      { ul: [
        "`IsCancellationRequested` asks without throwing. Use it when the part you have is **worth something**.",
        "Say so in the method's name or its answer. A caller must be able to tell a short list from a whole one.",
        "When half an answer is no answer, throw."
      ] },
      { h: "Leave nothing half done" },
      run("tidy", "write under a temporary name; the real name appears in one step", C`var disk = new List<string>();
using var cts = new CancellationTokenSource();
try
{
    await SaveAsync("essay", 2, cts.Token);
    await SaveAsync("photos", 4, cts.Token);
}
catch (OperationCanceledException) { Console.WriteLine("stopped"); }
Console.WriteLine($"on disk: {string.Join(", ", disk)}");

async Task SaveAsync(string name, int parts, CancellationToken token)
{
    string temp = name + ".part";
    disk.Add(temp);
    try
    {
        for (int p = 1; p <= parts; p++)
        {
            token.ThrowIfCancellationRequested();    // between two parts
            await Task.Yield();
            Console.WriteLine($"{name} {p}/{parts}");
            if (name == "photos" && p == 2) cts.Cancel();
        }
        disk[disk.IndexOf(temp)] = name;             // the rename
    }
    catch
    {
        disk.Remove(temp);
        throw;
    }
}`),
      { ul: [
        "The check stands **between** two parts, where the data is in order. Never put one between two changes that belong together.",
        "After the last part there is no check: the work is done, so finish the job.",
        "`throw;` passes the cancel on (6.4). The caller still has to know."
      ] },
      page("Under the hood"),
      { h: "A source is a flag and a list" },
      run("mini", "a source, a token and a link, in twenty lines", C`var user = new MiniSource();
var limit = new MiniSource();
var either = new MiniSource();
user.Token.Register(either.Cancel);        // this is all that "linked" means
limit.Token.Register(either.Cancel);

either.Token.Register(() => Console.WriteLine("the work stops"));
Console.WriteLine(either.Token.IsCancellationRequested);
limit.Cancel();
Console.WriteLine($"{either.Token.IsCancellationRequested}; the user: {user.Token.IsCancellationRequested}");

class MiniSource
{
    private readonly Stack<Action> callbacks = new();
    public bool Asked { get; private set; }
    public MiniToken Token => new(this);

    public void Add(Action callback)
    {
        if (Asked) callback();
        else callbacks.Push(callback);
    }

    public void Cancel()
    {
        Asked = true;
        while (callbacks.TryPop(out var callback)) callback();
    }
}

readonly struct MiniToken(MiniSource source)
{
    public bool IsCancellationRequested => source.Asked;
    public void Register(Action callback) => source.Add(callback);
}`),
      { ul: [
        "The token is a small struct that points at its source. Copying it down through ten methods costs next to nothing.",
        "The token can only look and register. Only the source can cancel. So a method that was given a token cannot stop its caller's other work.",
        "Nothing here stops a thread. If the work never looks at its token, it never stops.",
        "The real one is safe with many threads; this one is not."
      ] },
      { h: "Time from outside" },
      { ul: [
        "Code that calls `DateTime.UtcNow` or plain `Task.Delay` is tied to the real clock. A test of its 30-second limit takes 30 seconds, or guesses.",
        "Take a `TimeProvider` instead, as you take any other dependency (10.9). The app passes `TimeProvider.System`; a test passes a clock it can move.",
        "`HandClock` keeps a list of **alarms**. `CreateTimer` adds one: ring me at that second. `Advance` goes on a second at a time and rings those that are due.",
        "When a delay's alarm rings, the code that waited for it runs. After a **cancel** it may run a moment later, on another thread. So `await` the job before you look at what it did."
      ] },
      cs("in the app, and in a test", C`var app = new Downloader(TimeProvider.System);

// in the test project: the NuGet package Microsoft.Extensions.TimeProvider.Testing
var clock = new FakeTimeProvider();
var tested = new Downloader(clock);
clock.Advance(TimeSpan.FromSeconds(30));`),
      page("Pitfalls"),
      { h: "A token cannot cancel — CS1061" },
      run("pit-token", "the callee tries to stop everybody", C`using var cts = new CancellationTokenSource();
Load(cts.Token);

static void Load(CancellationToken token)
{
    if (token.IsCancellationRequested) return;
    token.Cancel();
}`),
      "The compiler says that `CancellationToken` has no `Cancel`. That is on purpose: only whoever holds the **source** may ask for a stop. To stop your own work early, `return`.",
      { h: "A using that ends too soon" },
      run("pit-using", "the limit is 5 seconds, the work takes 60, and it is never stopped", C`var clock = new HandClock();
Task<string> load = LoadAsync(clock);
clock.Advance(60);
Console.WriteLine(await load);

static Task<string> LoadAsync(HandClock clock)
{
    using var limit = new CancellationTokenSource(TimeSpan.FromSeconds(5), clock);
    return WorkAsync(clock, limit.Token);
}

static async Task<string> WorkAsync(HandClock clock, CancellationToken token)
{
    await Task.Delay(TimeSpan.FromSeconds(60), clock, token);
    return $"done at {clock.Now} s";
}

${CLOCK}`),
      "`LoadAsync` returns the task and leaves. Leaving disposes `limit`, and its alarm with it. Make the method `async` and write `return await WorkAsync(…)`: then the source lives as long as the work.",
      { h: "Cleaning up with the cancelled token" },
      run("pit-clean", "the clean-up is cancelled before it begins", C`var disk = new List<string> { "photos.part" };
using var cts = new CancellationTokenSource();
cts.Cancel();
try { await UploadAsync(cts.Token); }
catch (OperationCanceledException) { Console.WriteLine("stopped"); }
Console.WriteLine($"left behind: {string.Join(", ", disk)}");

async Task UploadAsync(CancellationToken token)
{
    try { await Task.Delay(1000, token); }
    finally { await DeleteAsync("photos.part", token); }
}

async Task DeleteAsync(string name, CancellationToken token)
{
    token.ThrowIfCancellationRequested();
    await Task.Yield();
    disk.Remove(name);
}`),
      "By the time you clean up, the token is cancelled, so every method you give it to stops at once. Give the clean-up `CancellationToken.None`, or a short limit of its own.",
      { h: "Retrying what the user stopped" },
      run("pit-catch", "catch (Exception) also catches the cancel", C`using var cts = new CancellationTokenSource();
cts.Cancel();
for (int attempt = 1; attempt <= 3; attempt++)
{
    try
    {
        await Task.Delay(1000, cts.Token);
        break;
    }
    catch (Exception) { Console.WriteLine($"attempt {attempt} failed, trying again"); }
}`),
      "A cancel is not a failure. Write `catch (Exception e) when (e is not OperationCanceledException)`, so that a cancel goes past the retry loop and out to the caller.",
      { h: "Uncaught, it ends the program" },
      run("pit-uncaught", "somebody has to catch it at the top", C`using var cts = new CancellationTokenSource();
cts.Cancel();
await Task.Delay(1000, cts.Token);
Console.WriteLine("finished");`),
      "The exception's type is `TaskCanceledException`, a kind of `OperationCanceledException`. Catch the wider one, in the place where you started the work.",
      page("Choosing"),
      { table: { head: ["You want…", "Use"], rows: [
        ["to stop when the user says so", "the token you were given, passed to every call"],
        ["a limit on one call as well", "a `limit` source, linked with the user's token"],
        ["a limit on several steps together", "one source for all of them"],
        ["to stop **waiting** for work that takes no token", "`WaitAsync(time, clock, token)`: the work itself goes on (11.7)"],
        ["to end a wait for an event", "`token.Register` and a `TaskCompletionSource`"],
        ["half an answer rather than none", "`IsCancellationRequested`, and say that it is half"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 11.7 the token and its source; D2.2 `TaskCompletionSource`; D1.8 `Dispose` and `finally`; 10.5 stand-ins in a test; 10.9 passing in what a class depends on.",
        "**Next:** D2.8 stopping a queue of work; D2.9 stopping a parallel loop; D2.10 a token for an async stream.",
        "**AQA:** 4.7.3.6 a processor looks for an interrupt at the end of each instruction cycle, never in the middle. A token works the same way: the work looks at safe points."
      ] },
      page("Good practice"),
      { ul: [
        "Take the token as the last parameter, and pass it to everything that will take it.",
        "Whoever makes a source disposes it, after the work has ended.",
        "Report a limit as a `TimeoutException`. Let a user's stop through as it is.",
        "Take a `TimeProvider`, and test limits without waiting.",
        "Decide what a stop leaves behind, and test that too: cancel in the middle and look."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Who stopped it?*, *A bell with a way out* and *Saved, or not there*." ] },
      page("Quick reference"),
      run("qr", "a user or a limit, told apart", C`var clock = new HandClock();
using var user = new CancellationTokenSource();
Task job = LoadAsync(user.Token, clock);
clock.Advance(30);
try { await job; }
catch (TimeoutException) { Console.WriteLine("too slow"); }
catch (OperationCanceledException) { Console.WriteLine("stopped by the user"); }

static async Task LoadAsync(CancellationToken user, TimeProvider clock)
{
    using var limit = new CancellationTokenSource(TimeSpan.FromSeconds(30), clock);
    using var either = CancellationTokenSource.CreateLinkedTokenSource(user, limit.Token);
    try { await Task.Delay(TimeSpan.FromMinutes(5), clock, either.Token); }
    catch (OperationCanceledException) when (!user.IsCancellationRequested) { throw new TimeoutException(); }
}

${CLOCK}`),
      { ul: [
        "`CreateLinkedTokenSource(a, b)`: cancelled when either is.",
        "`token.Register(() => …)`: runs at `Cancel()`, the last one first; `Dispose` takes it back.",
        "`ThrowIfCancellationRequested()` between steps · `IsCancellationRequested` to keep what you have.",
        "Clean up with `CancellationToken.None`, never with the cancelled token.",
        "`TimeProvider.System` in the app, a clock you move in a test."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS1061", "`token.Cancel()`: only the source can cancel", "Pitfalls"],
        ["TaskCanceledException", "a cancelled wait that nobody caught; catch `OperationCanceledException`", "Pitfalls"],
        ["ObjectDisposedException", "`Cancel()` or `Token` on a source after its `Dispose`", "Rules"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`using var cts = new CancellationTokenSource();
var a = cts.Token.Register(() => Console.Write("a "));
var b = cts.Token.Register(() => Console.Write("b "));
var c = cts.Token.Register(() => Console.Write("c "));
b.Dispose();
Console.Write("go ");
cts.Cancel();
cts.Cancel();
Console.WriteLine("end");`, why: "b was taken back. The rest run once, the last registered first, before Cancel returns.", concepts: ["cancel-callback"] },
        { id: "p2", src: C`using var user = new CancellationTokenSource();
using var limit = new CancellationTokenSource();
using var either = CancellationTokenSource.CreateLinkedTokenSource(user.Token, limit.Token);
limit.Cancel();
try { await Task.Delay(1000, either.Token); }
catch (OperationCanceledException) when (user.IsCancellationRequested) { Console.WriteLine("the user"); }
catch (OperationCanceledException) { Console.WriteLine("the limit"); }
Console.WriteLine($"{user.IsCancellationRequested} {either.IsCancellationRequested}");`, why: "The limit cancels the linked source, never the other way round, so the user's token is still False.", concepts: ["cancel-cause"] },
        { id: "p3", src: C`var clock = new HandClock();
using var limit = new CancellationTokenSource(TimeSpan.FromSeconds(7), clock);
Task job = WorkAsync();
clock.Advance(10);
await job;

async Task WorkAsync()
{
    int steps = 0;
    try
    {
        while (true)
        {
            await Task.Delay(TimeSpan.FromSeconds(2), clock, limit.Token);
            steps++;
        }
    }
    catch (OperationCanceledException) { Console.WriteLine($"{steps} steps"); }
}

${CLOCK}`, why: "Steps end at 2, 4 and 6 seconds. The next would end at 8, after the limit at 7.", concepts: ["hand-clock"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that a limit becomes a TimeoutException, and a user's stop does not.", src: C`using var user = new CancellationTokenSource();
using var limit = new CancellationTokenSource();
using var either = CancellationTokenSource.CreateLinkedTokenSource(user.Token, limit.Token);
limit.Cancel();
try
{
    try { await Task.Delay(1000, either.Token); }
    catch (OperationCanceledException) when (@@) { throw new TimeoutException(); }
}
catch (Exception e) { Console.WriteLine(e.GetType().Name); }`, out: "TimeoutException", answer: "!user.IsCancellationRequested", concepts: ["cancel-cause"] },
        { id: "f2", q: "The answer never comes. Fill the gap so that a cancel ends the wait.", src: C`var answer = new TaskCompletionSource<string>();
using var cts = new CancellationTokenSource();
using var stop = cts.Token.@@(() => answer.TrySetCanceled(cts.Token));
cts.Cancel();
try { Console.WriteLine(await answer.Task); }
catch (OperationCanceledException) { Console.WriteLine("no longer waiting"); }`, out: "no longer waiting", answer: "Register", concepts: ["cancel-callback"] }
      ],
      bug: [
        { id: "b1", q: "Whatever happens, the seat must be free again at the end: it should print stopped, then 0 taken.", src: C`int taken = 0;
using var cts = new CancellationTokenSource();
try { await BookAsync(cts.Token); }
catch (OperationCanceledException) { Console.WriteLine("stopped"); }
Console.WriteLine($"{taken} taken");

async Task BookAsync(CancellationToken token)
{
    taken++;
    try { cts.Cancel(); await Task.Delay(1000, token); }
    finally { await FreeAsync(token); }
}

async Task FreeAsync(CancellationToken token)
{
    token.ThrowIfCancellationRequested();
    await Task.Yield();
    taken--;
}`, out: "stopped\n0 taken", fixedText: "prints 0 taken", why: "The clean-up was given the token that is already cancelled, so it threw at once. Pass CancellationToken.None to FreeAsync.", concepts: ["cancel-tidy"] },
        { id: "b2", q: "Three steps of 4 seconds share a budget of 10 seconds, so only two can finish.", src: C`var clock = new HandClock();
Task job = StepsAsync();
clock.Advance(20);
await job;

async Task StepsAsync()
{
    int done = 0;
    try
    {
        for (int step = 1; step <= 3; step++)
        {
            using var budget = new CancellationTokenSource(TimeSpan.FromSeconds(10), clock);
            await Task.Delay(TimeSpan.FromSeconds(4), clock, budget.Token);
            done++;
        }
    }
    catch (OperationCanceledException) { }
    Console.WriteLine($"{done} done");
}

${CLOCK}`, out: "2 done", fixedText: "prints 2 done", why: "The source is made inside the loop, so every step starts with a new 10 seconds. Make it once, above the loop.", concepts: ["cancel-cause", "hand-clock"] }
      ]
    },
    flashcards: [
      ["What is a linked CancellationTokenSource?", "A source that is cancelled as soon as any of the tokens it was made from is cancelled."],
      ["A linked token was cancelled. How do you tell a limit from the user?", "Look at the user's own token: if it is not cancelled, it was the limit. Throw a TimeoutException then."],
      ["What does token.Register do?", "It keeps a callback that Cancel() runs, before it returns. On a token already cancelled it runs at once."],
      ["Two callbacks are registered on one token. Which runs first?", "The one registered last."],
      ["Why can a method that was given a token not cancel it?", "A token can only look and register. Only the source has Cancel()."],
      ["Which token should clean-up code get after a cancel?", "CancellationToken.None, or a new source with a short limit. The old token would stop it at once."],
      ["Where in a loop should the work look at its token?", "Between two complete steps, where the data is in order. Never between two changes that belong together."],
      ["Three steps have a limit of 5 seconds each. How long may the whole take?", "15 seconds. For a limit on the whole, make one source and share its token."],
      ["Why take a TimeProvider as a parameter?", "A test can pass a clock that it moves by hand, so a 30-second limit is tested at once."]
    ],
    quiz: [
      { q: "`Report` calls `Chart`, which calls `Read`. Only `Report` was given the token and uses it. After `Cancel()`, `Read`…", opts: ["stops at its next await", "carries on until it ends", "throws a TimeoutException", "stops when Report returns"], ans: 1, why: "Nothing tells Read about the cancel: a token only reaches the methods it is passed to." },
      { q: "A web page's request has 10 s in all: a lookup, then a download. What do you make?", opts: ["a source of 10 s for each step", "two sources of 5 s, one a step", "one source of 10 s for both", "a delay of 10 s before the first"], ans: 2, why: "One source, made at the start, counts the time of both steps together." },
      { q: "A method returns `WorkAsync(limit.Token)` without `await`, and `limit` is in a `using`. What goes wrong?", opts: ["the limit never fires", "the limit fires at once", "the work never begins", "the token is refused"], ans: 0, why: "The method ends at its return, which disposes the source and its timer while the work still runs." },
      { q: "Work that was stopped by its user should usually leave a method as…", opts: ["a TimeoutException, as for a limit", "a result of null, with a log line", "a normal return, as if it had ended", "an OperationCanceledException"], ans: 3, why: "Let the cancel through as it is, so that the caller can tell it from a failure." },
      { q: "`source.Cancel()` has just returned. What is certain?", opts: ["the work has stopped", "the callbacks have run", "the source is disposed", "the task is finished"], ans: 1, why: "Cancel runs the registered callbacks before it returns. The work itself stops when it next looks." }
    ]
  });
  K.add({ tasks: {
    "D2.6-cause": { lesson: "D2.6", title: "Who stopped it?", tier: "core", minutes: 25, concepts: ["cancel-cause", "hand-clock"],
      statement: ["The first line is a limit in seconds. Each further line is a job: `NAME NEEDS LEAVES`. It needs that many seconds; `LEAVES` is the second at which the user stops it, or 0 for never.", "The loop that moves the clock is written for you. Write `TryAsync`, which waits `needs` seconds on the given clock with `Task.Delay`, under the user's token **and** the limit.", "It returns `done`, `timed out` or `stopped`. No exception leaves it."],
      starter: C`int limit = int.Parse(Console.ReadLine() ?? "0");
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    int needs = int.Parse(w[1]), leaves = int.Parse(w[2]);
    var clock = new HandClock();
    using var user = new CancellationTokenSource();
    Task<string> job = TryAsync(needs, limit, user.Token, clock);
    if (leaves == 0) clock.Advance(needs);
    else { clock.Advance(leaves); user.Cancel(); }
    Console.WriteLine($"{w[0]}: {await job}");
}

static async Task<string> TryAsync(int needs, int limit, CancellationToken user, TimeProvider clock)
{
    await Task.Yield();
    return "?";
}

${CLOCK}
`,
      examples: [{ stdin: "5\nlogo 3 0\nvideo 9 0\nmap 9 2", out: "logo: done\nvideo: timed out\nmap: stopped" }],
      hidden: [{ stdin: "2\na 1 0\nb 60 1", out: "a: done\nb: stopped" }, { stdin: "10\nx 11 0\ny 9 0\nz 11 9", out: "x: timed out\ny: done\nz: stopped" }],
      rules: [uses(/new\s+CancellationTokenSource\s*\([^;]*,\s*clock\s*\)/, "Make the limit with new CancellationTokenSource(time, clock).", "limit"), uses(/CreateLinkedTokenSource\s*\(/, "Join the user's token and the limit with CreateLinkedTokenSource.", "linked"), uses(/Task\.Delay\s*\([^;]*,\s*clock\s*,/, "Wait with Task.Delay(time, clock, token).", "delay")],
      hints: ["Two sources, each with using: one of TimeSpan.FromSeconds(limit) on the clock, and one linked from user and the first one's Token.", "try { await Task.Delay(TimeSpan.FromSeconds(needs), clock, either.Token); return \"done\"; }", "catch (OperationCanceledException) { return user.IsCancellationRequested ? \"stopped\" : \"timed out\"; }"],
      answer: C`int limit = int.Parse(Console.ReadLine() ?? "0");
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    int needs = int.Parse(w[1]), leaves = int.Parse(w[2]);
    var clock = new HandClock();
    using var user = new CancellationTokenSource();
    Task<string> job = TryAsync(needs, limit, user.Token, clock);
    if (leaves == 0) clock.Advance(needs);
    else { clock.Advance(leaves); user.Cancel(); }
    Console.WriteLine($"{w[0]}: {await job}");
}

static async Task<string> TryAsync(int needs, int limit, CancellationToken user, TimeProvider clock)
{
    using var time = new CancellationTokenSource(TimeSpan.FromSeconds(limit), clock);
    using var either = CancellationTokenSource.CreateLinkedTokenSource(user, time.Token);
    try
    {
        await Task.Delay(TimeSpan.FromSeconds(needs), clock, either.Token);
        return "done";
    }
    catch (OperationCanceledException)
    {
        return user.IsCancellationRequested ? "stopped" : "timed out";
    }
}

${CLOCK}` },
    "D2.6-bell": { lesson: "D2.6", title: "A bell with a way out", tier: "core", minutes: 25, concepts: ["cancel-callback"],
      statement: ["A `Doorbell` has only an event. Write `RingAsync(bell, token)`: its task finishes at the next ring, or is cancelled when the token is.", "Each line is a command. `wait NAME` starts a wait, `press` rings the bell, `leave NAME` cancels that person's token. The commands are carried out for you.", "However a wait ends, it must take its handler off the event. The last line shows how many handlers are left."],
      starter: C`var bell = new Doorbell();
var waits = new List<(string Name, CancellationTokenSource Source, Task Task)>();
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    if (w[0] == "wait")
    {
        var source = new CancellationTokenSource();
        waits.Add((w[1], source, RingAsync(bell, source.Token)));
        continue;
    }
    if (w[0] == "press") bell.Press();
    foreach (var wait in waits.Where(x => w[0] == "press" || x.Name == w[1]).ToList())
    {
        if (w[0] == "leave") wait.Source.Cancel();
        try { await wait.Task; Console.WriteLine($"{wait.Name} heard it"); }
        catch (OperationCanceledException) { Console.WriteLine($"{wait.Name} left"); }
        waits.Remove(wait);
    }
}
Console.WriteLine($"{bell.Handlers} still listening");

static async Task RingAsync(Doorbell bell, CancellationToken token)
{
    await Task.Yield();
    throw new NotImplementedException();
}

class Doorbell
{
    public event Action? Rang;
    public void Press() => Rang?.Invoke();
    public int Handlers => Rang?.GetInvocationList().Length ?? 0;
}
`,
      examples: [{ stdin: "wait Ann\nwait Bo\nleave Ann\npress\nwait Cy", out: "Ann left\nBo heard it\n1 still listening" }],
      hidden: [{ stdin: "wait A\npress\nwait A\npress", out: "A heard it\nA heard it\n0 still listening" }, { stdin: "wait A\nwait B\nleave B\nleave A", out: "B left\nA left\n0 still listening" }],
      rules: [uses(/TaskCompletionSource/, "Make the task with a TaskCompletionSource.", "tcs"), uses(/\.Register\s*\(/, "End the wait with token.Register.", "register"), uses(/Rang\s*-=/, "Take the handler off again: bell.Rang -= …", "off")],
      hints: ["var rang = new TaskCompletionSource(); and a local function void OnRang() => rang.TrySetResult(); so that += and -= name the same handler.", "using var stop = token.Register(() => rang.TrySetCanceled(token));", "try { await rang.Task; } finally { bell.Rang -= OnRang; }"],
      answer: C`var bell = new Doorbell();
var waits = new List<(string Name, CancellationTokenSource Source, Task Task)>();
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    if (w[0] == "wait")
    {
        var source = new CancellationTokenSource();
        waits.Add((w[1], source, RingAsync(bell, source.Token)));
        continue;
    }
    if (w[0] == "press") bell.Press();
    foreach (var wait in waits.Where(x => w[0] == "press" || x.Name == w[1]).ToList())
    {
        if (w[0] == "leave") wait.Source.Cancel();
        try { await wait.Task; Console.WriteLine($"{wait.Name} heard it"); }
        catch (OperationCanceledException) { Console.WriteLine($"{wait.Name} left"); }
        waits.Remove(wait);
    }
}
Console.WriteLine($"{bell.Handlers} still listening");

static async Task RingAsync(Doorbell bell, CancellationToken token)
{
    var rang = new TaskCompletionSource();
    void OnRang() => rang.TrySetResult();
    bell.Rang += OnRang;
    using var stop = token.Register(() => rang.TrySetCanceled(token));
    try { await rang.Task; }
    finally { bell.Rang -= OnRang; }
}

class Doorbell
{
    public event Action? Rang;
    public void Press() => Rang?.Invoke();
    public int Handlers => Rang?.GetInvocationList().Length ?? 0;
}` },
    "D2.6-saved": { lesson: "D2.6", title: "Saved, or not there", tier: "stretch", minutes: 30, concepts: ["cancel-tidy"],
      statement: ["Files are saved in parts, and the user may stop at any moment. Write `SaveAsync(disk, name, parts, token)`. Every method of `Disk` takes a token, and throws if that token is cancelled.", "Call `WriteAsync` once for each part, always with the name `NAME.part`. After the last part call `RenameAsync` to give the file its real name. A file with **all** its parts written is finished: rename it even if the stop came with its last part.", "If the stop comes earlier, delete `NAME.part` and let the cancel through. The first line of the input is the number of writes after which the user stops; each further line is `NAME PARTS`."],
      starter: C`using var stop = new CancellationTokenSource();
var disk = new Disk(stop, int.Parse(Console.ReadLine() ?? "0"));
try
{
    while (Console.ReadLine() is string line)
    {
        string[] w = line.Split(' ');
        await SaveAsync(disk, w[0], int.Parse(w[1]), stop.Token);
        Console.WriteLine($"saved {w[0]}");
    }
}
catch (OperationCanceledException) { Console.WriteLine("stopped"); }
Console.WriteLine($"disk: {(disk.Names.Count == 0 ? "empty" : string.Join(", ", disk.Names))}");

static async Task SaveAsync(Disk disk, string name, int parts, CancellationToken token)
{
    await Task.Yield();
}

class Disk(CancellationTokenSource user, int writesBeforeStop)
{
    private int writes;
    public SortedSet<string> Names { get; } = [];

    public async Task WriteAsync(string name, CancellationToken token)
    {
        token.ThrowIfCancellationRequested();
        await Task.Yield();
        Names.Add(name);
        if (++writes == writesBeforeStop) user.Cancel();
    }

    public async Task RenameAsync(string from, string to, CancellationToken token)
    {
        token.ThrowIfCancellationRequested();
        await Task.Yield();
        if (Names.Remove(from)) Names.Add(to);
    }

    public async Task DeleteAsync(string name, CancellationToken token)
    {
        token.ThrowIfCancellationRequested();
        await Task.Yield();
        Names.Remove(name);
    }
}
`,
      examples: [{ stdin: "5\nessay 3\nphotos 4\nnotes 1", out: "saved essay\nstopped\ndisk: essay" }],
      hidden: [{ stdin: "3\nessay 3\nnotes 2", out: "saved essay\nstopped\ndisk: essay" }, { stdin: "1\nfilm 9", out: "stopped\ndisk: empty" }, { stdin: "99\nb 2\na 1", out: "saved b\nsaved a\ndisk: a, b" }],
      rules: [uses(/WriteAsync\s*\([^;]*,\s*token\s*\)/, "Give the user's token to WriteAsync.", "write"), uses(/DeleteAsync\s*\(/, "Delete the half-written file.", "delete")],
      hints: ["string temp = name + \".part\"; then a try with a for loop of await disk.WriteAsync(temp, token);", "catch (OperationCanceledException) { await disk.DeleteAsync(temp, CancellationToken.None); throw; }", "The rename comes after the try, with CancellationToken.None: from the last part on, there is no way back."],
      answer: C`using var stop = new CancellationTokenSource();
var disk = new Disk(stop, int.Parse(Console.ReadLine() ?? "0"));
try
{
    while (Console.ReadLine() is string line)
    {
        string[] w = line.Split(' ');
        await SaveAsync(disk, w[0], int.Parse(w[1]), stop.Token);
        Console.WriteLine($"saved {w[0]}");
    }
}
catch (OperationCanceledException) { Console.WriteLine("stopped"); }
Console.WriteLine($"disk: {(disk.Names.Count == 0 ? "empty" : string.Join(", ", disk.Names))}");

static async Task SaveAsync(Disk disk, string name, int parts, CancellationToken token)
{
    string temp = name + ".part";
    try
    {
        for (int p = 1; p <= parts; p++) await disk.WriteAsync(temp, token);
    }
    catch (OperationCanceledException)
    {
        await disk.DeleteAsync(temp, CancellationToken.None);
        throw;
    }
    await disk.RenameAsync(temp, name, CancellationToken.None);
}

class Disk(CancellationTokenSource user, int writesBeforeStop)
{
    private int writes;
    public SortedSet<string> Names { get; } = [];

    public async Task WriteAsync(string name, CancellationToken token)
    {
        token.ThrowIfCancellationRequested();
        await Task.Yield();
        Names.Add(name);
        if (++writes == writesBeforeStop) user.Cancel();
    }

    public async Task RenameAsync(string from, string to, CancellationToken token)
    {
        token.ThrowIfCancellationRequested();
        await Task.Yield();
        if (Names.Remove(from)) Names.Add(to);
    }

    public async Task DeleteAsync(string name, CancellationToken token)
    {
        token.ThrowIfCancellationRequested();
        await Task.Yield();
        Names.Remove(name);
    }
}` }
  }, cards: {
    "uD26-cause": { title: "The user, or the limit?", lesson: "D2.6", concepts: ["cancel-cause"], kind: "predict",
      vary: function (r, n) {
        var who = pick(r, ["user", "limit", "none"]), msg = pick(r, [["asked to stop", "too slow"], ["you left", "out of time"], ["closed", "no answer"]]);
        return { prompt: "What does this print?", label: "a linked source, version " + (n % 5 + 1), params: [],
          src: "using var user = new CancellationTokenSource();\nusing var limit = new CancellationTokenSource();\nusing var either = CancellationTokenSource.CreateLinkedTokenSource(user.Token, limit.Token);\n" + (who === "none" ? "" : who + ".Cancel();\n") + "try\n{\n    either.Token.ThrowIfCancellationRequested();\n    Console.WriteLine(\"done\");\n}\ncatch (OperationCanceledException) when (!user.IsCancellationRequested) { Console.WriteLine(\"" + msg[1] + "\"); }\ncatch (OperationCanceledException) { Console.WriteLine(\"" + msg[0] + "\"); }\nConsole.WriteLine($\"{user.IsCancellationRequested} {limit.IsCancellationRequested} {either.IsCancellationRequested}\");",
          hint: "Cancelling a parent cancels the linked source. Nothing flows back, or across to the other parent." };
      } },
    "uD26-callbacks": { title: "What runs at Cancel()?", lesson: "D2.6", concepts: ["cancel-callback"], kind: "predict",
      vary: function (r, n) {
        var names = pick(r, [["save", "close", "log"], ["red", "green", "blue"], ["one", "two", "three"]]), off = r(4), late = r(2) === 0;
        return { prompt: "What does this print?", label: "three callbacks on one token, version " + (n % 5 + 1), params: [],
          src: "using var cts = new CancellationTokenSource();\n" + names.map(function (w, i) { return "var r" + (i + 1) + " = cts.Token.Register(() => Console.Write(\"" + w + " \"));\n"; }).join("") + (off < 3 ? "r" + (off + 1) + ".Dispose();\n" : "") + "cts.Cancel();\nConsole.Write(\"| \");\n" + (late ? "cts.Token.Register(() => Console.Write(\"late \"));\n" : "cts.Cancel();\n") + "Console.WriteLine(\"end\");",
          hint: "The last one registered runs first, and each runs once. A callback that was disposed does not run; one that comes late runs at once." };
      } },
    "uD26-tidy": { title: "What is left behind?", lesson: "D2.6", concepts: ["cancel-tidy"], kind: "predict",
      vary: function (r, n) {
        var parts = 3 + r(3), at = 1 + r(parts), clean = pick(r, ["token", "CancellationToken.None"]);
        return { prompt: "What does this print?", label: parts + " parts, a stop at part " + at + ", clean-up with " + clean, params: [],
          src: "using var cts = new CancellationTokenSource();\nstring file = \"empty\";\ntry { await SaveAsync(cts.Token); }\ncatch (OperationCanceledException) { Console.WriteLine(\"stopped\"); }\nConsole.WriteLine(file);\n\nasync Task SaveAsync(CancellationToken token)\n{\n    try\n    {\n        for (int p = 1; p <= " + parts + "; p++)\n        {\n            token.ThrowIfCancellationRequested();\n            file = $\"{p} of " + parts + "\";\n            if (p == " + at + ") cts.Cancel();\n        }\n    }\n    catch (OperationCanceledException)\n    {\n        await ClearAsync(" + clean + ");\n        throw;\n    }\n}\n\nasync Task ClearAsync(CancellationToken token)\n{\n    token.ThrowIfCancellationRequested();\n    await Task.Yield();\n    file = \"empty\";\n}",
          hint: "The loop looks at the token before each part, not after the last one. Then ask which token the clean-up was given." };
      } },
    "uD26-clock": { title: "How far before the limit?", lesson: "D2.6", concepts: ["hand-clock"], kind: "predict",
      vary: function (r, n) {
        var step = 2 + r(3), limit = step * (2 + r(3)) + 1, own = r(3) === 0;
        return { prompt: "What does this print?", label: "steps of " + step + " s, a limit of " + limit + " s, " + (own ? "made in the loop" : "made once"), params: [],
          src: "var clock = new HandClock();\nTask job = WorkAsync();\nclock.Advance(60);\nawait job;\n\nasync Task WorkAsync()\n{\n    int done = 0;\n" + (own ? "" : "    using var limit = new CancellationTokenSource(TimeSpan.FromSeconds(" + limit + "), clock);\n") + "    try\n    {\n        while (done < 6)\n        {\n" + (own ? "            using var limit = new CancellationTokenSource(TimeSpan.FromSeconds(" + limit + "), clock);\n" : "") + "            await Task.Delay(TimeSpan.FromSeconds(" + step + "), clock, limit.Token);\n            done++;\n        }\n    }\n    catch (OperationCanceledException) { Console.Write(\"stopped: \"); }\n    Console.WriteLine($\"{done} done\");\n}\n\n" + CLOCK,
          hint: "Write down the second at which each step ends. Was the limit made once for all the steps, or anew for each?" };
      } },
    "uD26-wrap": { title: "A callback, with a way out", lesson: "D2.6", concepts: ["cancel-callback"], kind: "write",
      vary: function (r, n) {
        var f = pick(r, [["Scanner", "Scanned", "Scan", "code"], ["Radio", "Heard", "Send", "message"], ["Postbox", "Arrived", "Deliver", "letter"]]);
        var cls = "class " + f[0] + "\n{\n    public event Action<string>? " + f[1] + ";\n    public void " + f[2] + "(string " + f[3] + ") => " + f[1] + "?.Invoke(" + f[3] + ");\n}";
        var main = "var source = new " + f[0] + "();\nusing var cts = new CancellationTokenSource();\nTask<string> next = NextAsync(source, cts.Token);\nstring input = Console.ReadLine() ?? \"\";\nif (input == \"\") cts.Cancel();\nelse source." + f[2] + "(input);\ntry { Console.WriteLine($\"got {await next}\"); }\ncatch (OperationCanceledException) { Console.WriteLine(\"stopped\"); }\n\n";
        return { prompt: "Write `NextAsync(source, token)`: a task that finishes with the next " + f[3] + " from the event `" + f[1] + "`, or is cancelled when the token is. The rest is written.", label: "the next " + f[3] + ", or a cancel", params: [f[0]],
          starter: main + "static Task<string> NextAsync(" + f[0] + " source, CancellationToken token)\n{\n    throw new NotImplementedException();\n}\n\n" + cls + "\n",
          cases: [{ stdin: "A42", out: "got A42" }, { stdin: "", out: "stopped" }, { stdin: "hello there", out: "got hello there" }],
          rules: [uses(/TaskCompletionSource\s*<\s*string\s*>/, "Make the task with a TaskCompletionSource<string>.", "tcs"), uses(/\.Register\s*\(/, "End the wait with token.Register.", "register")],
          hint: "var next = new TaskCompletionSource<string>(); one handler calls TrySetResult, the token's callback calls TrySetCanceled(token).",
          answer: main + "static async Task<string> NextAsync(" + f[0] + " source, CancellationToken token)\n{\n    var next = new TaskCompletionSource<string>();\n    void OnNext(string x) => next.TrySetResult(x);\n    source." + f[1] + " += OnNext;\n    using var stop = token.Register(() => next.TrySetCanceled(token));\n    try { return await next.Task; }\n    finally { source." + f[1] + " -= OnNext; }\n}\n\n" + cls };
      } }
  } });

  /* ================================================================
     D2.7 Interlocked, semaphores and concurrent collections
     ================================================================ */
  /* the step scheduler of code-d2a.js, copied exactly */
  var RUN = C`static void Run(string order, params IEnumerator<string>[] threads)
{
    foreach (char who in order)
    {
        var thread = threads[who - 'A'];
        if (thread.MoveNext()) Console.WriteLine($"{who}: {thread.Current}");
    }
}`;

  K.add({ concepts: {
    "interlocked": { name: "Interlocked", lesson: "D2.7", about: "read, change and write one variable as a single step, and get the result back" },
    "cas-loop": { name: "Compare and swap", lesson: "D2.7", about: "write only if nobody changed it since you looked; if somebody did, try again" },
    "semaphore-limit": { name: "At most N at a time", lesson: "D2.7", about: "SemaphoreSlim: WaitAsync takes a place, Release in a finally gives it back" },
    "concurrent-dict": { name: "ConcurrentDictionary", lesson: "D2.7", about: "every call is safe and whole; two calls in a row are not" }
  } });
  lesson("D2.7", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "A `lock` (D2.4) can protect anything. But you must write it at **every** use of the data, and forgetting one brings the race back.",
        "Three needs come up so often that .NET has a ready tool for each:",
        "**one number** that many threads change;",
        "**at most N** jobs at the same moment, such as four downloads;",
        "**one collection** that many threads fill."
      ] },
      run("problem", "the lost update of D2.3 beside a one-step update", C`int plain = 10, safe = 10;
Run("ABAB", Plain(), Plain());
Run("AB", OneStep(), OneStep());
Console.WriteLine($"plain {plain}, safe {safe}");

IEnumerator<string> Plain()
{
    int seen = plain;
    yield return $"reads {seen}";
    plain = seen + 1;
    yield return $"writes {seen + 1}";
}

IEnumerator<string> OneStep()
{
    int now = Interlocked.Increment(ref safe);
    yield return $"makes it {now}";
}

${RUN}`),
      { ul: [
        "`plain++` is a read and then a write, and another thread fits between them.",
        "`Interlocked.Increment` reads, adds and writes as **one** step. There is no place for anybody to come between, so its \"thread\" has one `yield`."
      ] },
      page("Core idea"),
      { table: { head: ["Tool", "What it makes safe", "The usual call"], rows: [
        ["**`Interlocked`**", "one variable", "`Interlocked.Increment(ref hits)`"],
        ["**`SemaphoreSlim`**", "how many are inside at once", "`await gate.WaitAsync()`, `gate.Release()`"],
        ["**`ConcurrentDictionary`**", "each call on a dictionary", "`counts.AddOrUpdate(word, 1, (_, n) => n + 1)`"]
      ] } },
      run("core", "three tasks, one counter, one dictionary, and no lock of yours", C`using System.Collections.Concurrent;

string[] pages = { "red fish blue fish", "one fish", "old fish new fish" };
int words = 0;
var counts = new ConcurrentDictionary<string, int>();

await Task.WhenAll(pages.Select(page => Task.Run(() =>
{
    foreach (string word in page.Split(' '))
    {
        Interlocked.Increment(ref words);
        counts.AddOrUpdate(word, 1, (_, n) => n + 1);
    }
})));

Console.WriteLine($"{words} words, {counts.Count} different");
Console.WriteLine($"fish: {counts["fish"]}");`),
      { ul: [
        "`ref` hands over the variable itself, not a copy of its value (3.5). `Interlocked` has to change it in place.",
        "`AddOrUpdate(key, first, change)`: a new key gets `first`; an old one gets what `change` makes of its key and value.",
        "In this app the tasks take turns. On your computer they run on several cores, and the answer is the same."
      ] },
      { h: "On real threads" },
      cs("eight threads, 100,000 steps each", C`int hits = 0;
var threads = Enumerable.Range(0, 8).Select(_ => new Thread(() =>
{
    for (int i = 0; i < 100_000; i++) Interlocked.Increment(ref hits);
})).ToList();
foreach (var t in threads) t.Start();
foreach (var t in threads) t.Join();
Console.WriteLine(hits);`),
      txt("its output, every time", C`800000`),
      page("Rules"),
      { h: "What each call gives back" },
      run("returns", "some give the new value, some the old one", C`int n = 5;
Console.WriteLine($"Increment       {Interlocked.Increment(ref n)}  n is {n}");
Console.WriteLine($"Add 10          {Interlocked.Add(ref n, 10)} n is {n}");
Console.WriteLine($"Exchange 1      {Interlocked.Exchange(ref n, 1)} n is {n}");
Console.WriteLine($"1 becomes 9?    {Interlocked.CompareExchange(ref n, 9, 1)}  n is {n}");
Console.WriteLine($"1 becomes 7?    {Interlocked.CompareExchange(ref n, 7, 1)}  n is {n}");`),
      { table: { head: ["Call", "Does, in one step", "Returns"], rows: [
        ["`Increment(ref n)`, `Decrement(ref n)`", "adds or takes away 1", "the **new** value"],
        ["`Add(ref n, by)`", "adds `by`", "the **new** value"],
        ["`Exchange(ref n, value)`", "writes `value`", "the **old** value"],
        ["`CompareExchange(ref n, value, expected)`", "writes `value` only if `n` equals `expected`", "the **old** value, whether it wrote or not"]
      ] } },
      { ul: [
        "Use the value that comes back. Reading `n` again is a second step, and by then it may be different.",
        "`Increment` and `Add` are for `int`, `long` and their unsigned kinds. `Exchange` and `CompareExchange` also take `double`, `bool` and references.",
        "It works only if **everybody** who writes the variable uses `Interlocked`. One plain `n++` elsewhere, and updates are lost again.",
        "To read a counter while others write it: `Volatile.Read(ref n)`."
      ] },
      { h: "A semaphore is a count of free places" },
      run("places", "two places, and nobody owns them", C`using var gate = new SemaphoreSlim(2);
Console.WriteLine($"free: {gate.CurrentCount}");
await gate.WaitAsync();
await gate.WaitAsync();
Console.WriteLine($"free: {gate.CurrentCount}");

Task third = gate.WaitAsync();
Console.WriteLine($"the third is in: {third.IsCompleted}");
gate.Release();
await third;
Console.WriteLine($"now the third is in; free: {gate.CurrentCount}");`),
      { ul: [
        "`WaitAsync` takes a place. If none is free, its task finishes when somebody gives one back. No thread is blocked while it waits.",
        "`Release` gives a place back. **Anybody** may call it: unlike a `lock` (D2.4), a semaphore does not know who is inside.",
        "Nothing promises that those who wait get in the order they came."
      ] },
      { h: "What a concurrent collection promises" },
      { ul: [
        "Each single call is whole. Two threads may add at the same moment, and both items are there.",
        "**Two calls in a row are two steps.** Others may come between them.",
        "You may loop over it while others change it. The loop does not throw, but it may or may not show their changes."
      ] },
      page("Variations"),
      { h: "Only the first one" },
      run("once", "three callers want to close the shop; one does", C`bool closed = false;
foreach (string who in new[] { "Ann", "Bo", "Cy" }) Close(who);

void Close(string who)
{
    if (Interlocked.Exchange(ref closed, true)) return;     // it was closed already
    Console.WriteLine($"{who} locks the door");
}`),
      { ul: [ "`Exchange` writes `true` and tells you what was there. Only one caller can ever get `false` back. This is a safe \"check, then act\" in one step." ] },
      { h: "Your own one-step change: compare and swap" },
      run("cas", "B is quicker each time, and A has to look again", C`int best = 50;
Run("ABBA", Raise(70), Raise(80));
Console.WriteLine($"best: {best}");
Run("ABBAA", Raise(90), Raise(85));
Console.WriteLine($"best: {best}");

IEnumerator<string> Raise(int score)
{
    while (true)
    {
        int seen = best;
        if (score <= seen) { yield return $"{score} is no record, best is {seen}"; yield break; }
        yield return $"looks: best is {seen}, tries {score}";
        if (Interlocked.CompareExchange(ref best, score, seen) == seen) { yield return $"{score} is in"; yield break; }
    }
}

${RUN}`),
      { ul: [
        "A says: set `best` to 90, but only if it is still 80. B was quicker, so nothing is written, and A looks again.",
        "This loop is called **compare and swap** (CAS). It gives you any change of one variable in one step: a maximum, a `double` total, a multiplication.",
        "Keep the work between the look and the swap short, and without side effects: it may run several times.",
        "In the first run A finds 80 at its second look, and 70 is no record any more. A plain write would have put `best` back to 70."
      ] },
      { h: "Swap a whole object" },
      run("immutable", "the basket is replaced, never changed", C`using System.Collections.Immutable;

var basket = ImmutableList<string>.Empty;
await Task.WhenAll(Enumerable.Range(1, 20).Select(i => Task.Run(() =>
    ImmutableInterlocked.Update(ref basket, (old, x) => old.Add(x), $"item {i}"))));

var now = basket;            // one read: this list will never change
Console.WriteLine($"{now.Count} items, {now.Distinct().Count()} different");`),
      { ul: [ "`ImmutableInterlocked.Update` is that same loop, for an immutable collection (D1.5). Readers need nothing at all: whatever they pick up stays as it is." ] },
      { h: "At most N at a time" },
      run("limit", "six downloads, two at once", C`using var gate = new SemaphoreSlim(2, 2);
var network = new TaskCompletionSource();      // no data flows until this is set
int inside = 0;

string[] files = { "a", "b", "c", "d", "e", "f" };
Task<int[]> all = Task.WhenAll(files.Select(DownloadAsync));
Console.WriteLine($"started: {files.Length}, downloading: {inside}");

network.SetResult();
int[] sizes = await all;
Console.WriteLine($"{sizes.Sum()} MB, downloading: {inside}, free places: {gate.CurrentCount}");

async Task<int> DownloadAsync(string file)
{
    await gate.WaitAsync();
    try
    {
        Interlocked.Increment(ref inside);
        await network.Task;
        Interlocked.Decrement(ref inside);
        return 10;
    }
    finally { gate.Release(); }
}`),
      { ul: [
        "All six tasks are started, but only two get past `WaitAsync`. As one leaves, the next goes in.",
        "The `Release` is in a `finally`, so a failed download gives its place back too (D2.5).",
        "Keep the semaphore for the part that is scarce. Work that needs no place goes before it or after it."
      ] },
      { h: "Make it once for each key" },
      run("cache", "ten tasks ask for two pages; each page is loaded once", C`using System.Collections.Concurrent;

int loads = 0;
var cache = new ConcurrentDictionary<string, Lazy<string>>();

string[] seen = await Task.WhenAll(Enumerable.Range(0, 10).Select(i =>
    Task.Run(() => Get(i % 2 == 0 ? "home" : "news"))));
Console.WriteLine($"{seen.Length} answers, {loads} loads");

string Get(string page) => cache.GetOrAdd(page, key => new Lazy<string>(() => Load(key))).Value;

string Load(string page)
{
    Interlocked.Increment(ref loads);
    return $"<{page}>";
}`),
      { ul: [
        "`GetOrAdd` may call your lambda on two threads at once and keep only one result. For something slow that is a waste; for something with side effects, a bug.",
        "So the lambda makes only a `Lazy` (D2.4), which is cheap. One `Lazy` is kept, everybody gets that one, and its `Value` is made once."
      ] },
      page("Under the hood"),
      { ul: [
        "An `Interlocked` call becomes one special instruction, or a short loop of them. While it runs, no other core may touch that piece of memory.",
        "Each core keeps copies of memory in a **cache** of its own. A counter that all cores change has to travel from core to core at every step. That is far quicker than a thread waiting for a lock, but it is not free.",
        "So a hot loop should count in a **local** variable and add its total once at the end. D2.9 does this."
      ] },
      { h: "How a dictionary can serve many threads" },
      run("stripes", "several small dictionaries, each with a lock of its own", C`var counts = new Striped(4);
await Task.WhenAll(Enumerable.Range(0, 4).Select(t => Task.Run(() =>
{
    for (int i = 0; i < 1000; i++) counts.Add(i % 10);
})));
Console.WriteLine($"key 7: {counts.Get(7)}, all: {counts.Total()}");

class Striped(int stripes)
{
    private readonly Lock[] locks = Enumerable.Range(0, stripes).Select(_ => new Lock()).ToArray();
    private readonly Dictionary<int, int>[] parts = Enumerable.Range(0, stripes).Select(_ => new Dictionary<int, int>()).ToArray();

    public void Add(int key)
    {
        int s = key % stripes;           // the key decides which part
        lock (locks[s]) parts[s][key] = parts[s].GetValueOrDefault(key) + 1;
    }

    public int Get(int key)
    {
        int s = key % stripes;
        lock (locks[s]) return parts[s].GetValueOrDefault(key);
    }

    public int Total()
    {
        int sum = 0;
        for (int s = 0; s < stripes; s++) lock (locks[s]) sum += parts[s].Values.Sum();
        return sum;
    }
}`),
      { ul: [
        "Two threads wait for each other only if their keys fall into the same part.",
        "`ConcurrentDictionary` works on this idea, with the hash code of the key (12.10). Its reads take no lock at all.",
        "`Total` visits every part. In today's version `Count` takes **all** the locks, so do not ask for it in a loop: `IsEmpty` is cheaper."
      ] },
      page("Pitfalls"),
      { h: "A property is not a variable — CS0206" },
      run("pit-prop", "Interlocked needs the place where the number is kept", C`var page = new Page();
Interlocked.Increment(ref page.Hits);

class Page { public int Hits { get; set; } }`),
      "A property is a pair of methods, so there is nothing to pass by `ref`. Keep a private field `hits`, change that with `Interlocked`, and let the property return it.",
      { h: "Two safe calls are not one safe step" },
      run("pit-two", "every call is safe, and a like is lost", C`using System.Collections.Concurrent;

var likes = new ConcurrentDictionary<string, int> { ["cat"] = 5 };
Run("ABAB", Like(), Like());
Console.WriteLine($"likes: {likes["cat"]}");

IEnumerator<string> Like()
{
    int seen = likes["cat"];
    yield return $"reads {seen}";
    likes["cat"] = seen + 1;
    yield return $"writes {seen + 1}";
}

${RUN}`),
      "`likes[\"cat\"]++` does just this: a read, then a write. Say it in one call: `likes.AddOrUpdate(\"cat\", 1, (_, n) => n + 1)`. The same goes for `ContainsKey` followed by an add: use `TryAdd`.",
      { h: "Reading again after the step" },
      run("pit-again", "two jobs are left; the last one should say so, once", C`int left = 2;
Run("ABAB", Job(), Job());

IEnumerator<string> Job()
{
    Interlocked.Decrement(ref left);
    yield return "finishes its work";
    yield return left == 0 ? "was the last" : "was not the last";
}

${RUN}`),
      "Both look after both have finished, so both see 0. The step told each of them its own answer. Use it: `if (Interlocked.Decrement(ref left) == 0)`.",
      { h: "Giving back a place you never had" },
      run("pit-cancel", "the wait is cancelled, and the finally still releases", C`using var gate = new SemaphoreSlim(1);
using var cts = new CancellationTokenSource();
cts.Cancel();
try { await SaveAsync(cts.Token); }
catch (OperationCanceledException) { Console.WriteLine($"stopped; free places: {gate.CurrentCount}"); }

async Task SaveAsync(CancellationToken token)
{
    try
    {
        await gate.WaitAsync(token);
        await Task.Yield();
    }
    finally { gate.Release(); }
}`),
      "There was one place; now there are two, and two may write at once. Put `WaitAsync` **before** the `try`. If it throws, you hold nothing and there is nothing to give back.",
      { h: "One Release too many" },
      run("pit-full", "a semaphore that knows its limit complains", C`using var gate = new SemaphoreSlim(1, 1);
await gate.WaitAsync();
gate.Release();
gate.Release();`),
      "The second number is the **maximum**. With it, a surplus `Release` throws `SemaphoreFullException`. Without it, as above, the count grows and nobody notices. Always give it.",
      page("Choosing"),
      { table: { head: ["You have…", "Use"], rows: [
        ["one counter, or one flag", "`Interlocked`"],
        ["one variable with a rule of its own", "a compare-and-swap loop, or simply a `lock`"],
        ["two values that must change together", "a `lock` (D2.4): no tool here covers two"],
        ["a cache, or counts by key", "`ConcurrentDictionary`"],
        ["a limit on how many at once, with `await`", "`SemaphoreSlim`"],
        ["work handed from some tasks to others", "a channel (D2.8), rather than a `ConcurrentQueue` that you keep looking into"],
        ["data filled by one thread and then only read", "a plain `Dictionary`: reading together is safe"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** D2.3 the lost update and check-then-act; D2.4 locks; D2.5 `Release` in a `finally`; D1.5 immutable collections; 12.10 hash tables.",
        "**Next:** D2.8 a queue that tells you when something arrives; D2.9 a total for each thread, combined at the end.",
        "**AQA:** 4.7.3.7 names several cores and cache memory among the things that make a processor fast. Cores that keep changing one variable give away part of both."
      ] },
      page("Good practice"),
      { ul: [
        "First ask whether the data must be shared at all. A task that returns its answer needs none of this.",
        "Prefer a `lock` while you are unsure. These tools are for simple cases, and clever code without locks is hard to get right.",
        "One change, one call. If you need two calls, you need a lock.",
        "Write `new SemaphoreSlim(n, n)`, then wait, then `try`, then `Release` in the `finally`."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *The record*, *Two pans* and *Load it once*." ] },
      page("Quick reference"),
      run("qr", "a limit, a counter and a dictionary together", C`using System.Collections.Concurrent;

using var gate = new SemaphoreSlim(3, 3);
int done = 0;
var lengths = new ConcurrentDictionary<string, int>();

await Task.WhenAll(new[] { "tea", "milk", "sugar", "cups" }.Select(async item =>
{
    await gate.WaitAsync();
    try
    {
        await Task.Yield();
        lengths[item] = item.Length;
        Interlocked.Increment(ref done);
    }
    finally { gate.Release(); }
}));
Console.WriteLine($"{done} done, {lengths.Values.Sum()} letters");`),
      { ul: [
        "`Increment`, `Decrement`, `Add` return the new value; `Exchange`, `CompareExchange` the old one.",
        "`CompareExchange(ref x, wanted, seen) == seen` means: your write happened.",
        "`await gate.WaitAsync();` `try { … } finally { gate.Release(); }`",
        "`GetOrAdd(key, make)` · `AddOrUpdate(key, first, (k, old) => …)` · `TryAdd` · `TryRemove`.",
        "Each call is whole. Two calls are not."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0206", "`ref` to a property: `Interlocked` needs a field or a local variable", "Pitfalls"],
        ["CS1503", "`Interlocked.Add` on a `double`: write a compare-and-swap loop", "Variations"],
        ["SemaphoreFullException", "more `Release` than `WaitAsync`", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`int x = 3;
int a = Interlocked.Add(ref x, 4);
int b = Interlocked.Exchange(ref x, 20);
int c = Interlocked.CompareExchange(ref x, 50, 7);
int d = Interlocked.Decrement(ref x);
Console.WriteLine($"{a} {b} {c} {d}");`, why: "Add gives the new 7, Exchange the old 7. x is 20, not 7, so nothing is swapped and 20 comes back. Then 19.", concepts: ["interlocked"] },
        { id: "p2", src: C`int stock = 10;
Run("ABBAA", Double(), Double());
Console.WriteLine(stock);

IEnumerator<string> Double()
{
    while (true)
    {
        int seen = stock;
        yield return $"saw {seen}";
        if (Interlocked.CompareExchange(ref stock, seen * 2, seen) == seen) break;
    }
    yield return "done";
}

${RUN}`, why: "Both see 10. B swaps first: 20. A's swap finds 20 instead of 10, so A looks again and doubles 20.", concepts: ["cas-loop"] },
        { id: "p3", src: C`using System.Collections.Concurrent;
var d = new ConcurrentDictionary<string, int>();
Console.Write(d.GetOrAdd("a", 5) + " ");
Console.Write(d.GetOrAdd("a", 9) + " ");
Console.Write(d.AddOrUpdate("a", 1, (_, n) => n * 2) + " ");
Console.Write(d.TryAdd("a", 7) + " ");
Console.WriteLine(d["a"]);`, why: "The key is added once with 5. Asking again gives 5, the update doubles it, and TryAdd refuses a key that is there.", concepts: ["concurrent-dict"] }
      ],
      fill: [
        { id: "f1", q: "Each customer needs a ticket number of his own. Fill the gap.", src: C`int last = 0;
int[] tickets = await Task.WhenAll(Enumerable.Range(0, 100).Select(_ => Task.Run(() => @@)));
Console.WriteLine($"{tickets.Distinct().Count()} different, highest {tickets.Max()}");`, out: "100 different, highest 100", answer: "Interlocked.Increment(ref last)", concepts: ["interlocked"] },
        { id: "f2", q: "Fill the gap with the call that adds 1 for a new letter, and 1 to an old one, in one step.", src: C`using System.Collections.Concurrent;
var counts = new ConcurrentDictionary<char, int>();
foreach (char c in "banana") counts.@@(c, 1, (_, n) => n + 1);
Console.WriteLine($"a{counts['a']} b{counts['b']} n{counts['n']}");`, out: "a3 b1 n2", answer: "AddOrUpdate", concepts: ["concurrent-dict"] }
      ],
      bug: [
        { id: "b1", q: "Exactly one of the two jobs should print that everything is ready.", src: C`int left = 2;
Run("ABAB", Job("oven"), Job("table"));

IEnumerator<string> Job(string name)
{
    Interlocked.Decrement(ref left);
    yield return $"{name} done";
    if (left == 0) yield return "all ready";
}

${RUN}`, out: "A: oven done\nB: table done\nB: all ready", fixedText: "only B says all ready", why: "left is read again, after both have finished. Keep what the step returned: int now = Interlocked.Decrement(ref left); and test now.", concepts: ["interlocked"] },
        { id: "b2", q: "The wait was cancelled, so nobody ever got in. There should still be 1 free place.", src: C`using var gate = new SemaphoreSlim(1);
using var cts = new CancellationTokenSource();
cts.Cancel();
try
{
    try { await gate.WaitAsync(cts.Token); }
    finally { gate.Release(); }
}
catch (OperationCanceledException) { }
Console.WriteLine($"{gate.CurrentCount} free");`, out: "1 free", fixedText: "prints 1 free", why: "The finally gives back a place that was never taken. Wait before the try, so that the finally only runs once you are in.", concepts: ["semaphore-limit"] }
      ]
    },
    flashcards: [
      ["What does Interlocked.Increment do that n++ does not?", "It reads, adds and writes as one step, so no other thread can come between."],
      ["Which Interlocked calls return the old value?", "Exchange and CompareExchange. Increment, Decrement and Add return the new one."],
      ["When does CompareExchange(ref x, wanted, seen) write?", "Only if x still equals seen. Either way it returns what was there before."],
      ["What does a compare-and-swap loop do when its swap fails?", "It looks at the new value, works out its change again and tries again."],
      ["What does a SemaphoreSlim count?", "The free places. WaitAsync takes one, Release gives one back."],
      ["Why does WaitAsync go before the try and not inside it?", "If the wait is cancelled you hold no place, so the finally must not release one."],
      ["What does the second number in new SemaphoreSlim(1, 1) do?", "It is the maximum: a Release too many throws instead of quietly making an extra place."],
      ["What does a ConcurrentDictionary not make safe?", "Several calls together, such as a read followed by a write. Use one call: AddOrUpdate, GetOrAdd or TryAdd."],
      ["GetOrAdd's lambda is slow or has side effects. What do you store instead?", "A Lazy<T>. The lambda may run twice, but only one Lazy is kept, and its value is made once."]
    ],
    quiz: [
      { q: "Four threads each run `Interlocked.Increment(ref n)` 1,000 times, and a fifth runs `n++` 1,000 times. What is n at the end?", opts: ["always 5,000", "always 4,000", "5,000, or less", "5,000, or more"], ans: 2, why: "The plain n++ reads and writes in two steps, so it can wipe out updates that came between." },
      { q: "`if (!d.ContainsKey(k)) d[k] = Make();` on a ConcurrentDictionary, from two threads. What can happen?", opts: ["an exception from ContainsKey", "Make runs twice and one value is lost", "the dictionary's memory is damaged", "one thread waits for ever"], ans: 1, why: "Each call is safe, but both threads can pass the check before either of them writes." },
      { q: "A site allows 4 requests at a time and you have 100. Which fits best?", opts: ["a lock around each request", "an Interlocked counter of 4", "100 tasks and a random pause", "a SemaphoreSlim with 4 places"], ans: 3, why: "It lets four in and makes the others wait without a thread. A lock cannot hold an await." },
      { q: "Two totals, `sum` and `count`, must always match. What do you use?", opts: ["a lock around both changes", "Interlocked.Add on each one", "two semaphores in a fixed order", "volatile on both of the fields"], ans: 0, why: "Two one-step changes are still two steps: a reader can see the first without the second." },
      { q: "`CompareExchange(ref x, 8, 5)` returned 6. What happened?", opts: ["x was 5 and is 8 now", "x is still 6", "x was 6 and is 8 now", "x is 5 now"], ans: 1, why: "It returns the old value. That was 6 and not the expected 5, so nothing was written." }
    ]
  });
  K.add({ tasks: {
    "D2.7-record": { lesson: "D2.7", title: "The record", tier: "core", minutes: 25, concepts: ["cas-loop", "interlocked"],
      statement: ["`board.Best` holds the best score, and other players change it while you work. Write `Raise(board, score)`: it raises `Best` to `score` if that is higher, and never lowers it.", "Between your look at `Best` and your swap, call `board.Others()` once. It lets the other players move, as they would on a real computer.", "Return how many times you looked, and whether your score went in. If the score is not higher than what you saw, stop: it is no record. The first input line lists the others' scores, in the order they come; each further line is `NAME SCORE`."],
      starter: C`var board = new Board((Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse));
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    var (looks, isIn) = Raise(board, int.Parse(w[1]));
    Console.WriteLine($"{w[0]}: {(isIn ? "record" : "no record")}, looks: {looks}");
}
Console.WriteLine($"best {board.Best}");

static (int Looks, bool IsIn) Raise(Board board, int score)
{
    return (0, false);
}

class Board(IEnumerable<int> scores)
{
    private readonly Queue<int> coming = new(scores);
    public int Best;

    public void Others()
    {
        if (coming.TryDequeue(out int next) && next > Best) Best = next;
    }
}
`,
      examples: [{ stdin: "0 30 0 60\nAnn 20\nBo 40\nCy 50", out: "Ann: record, looks: 1\nBo: record, looks: 2\nCy: no record, looks: 2\nbest 60" }],
      hidden: [{ stdin: "\nA 5\nB 5\nC 6", out: "A: record, looks: 1\nB: no record, looks: 1\nC: record, looks: 1\nbest 6" }, { stdin: "1 2 3 4 5\nA 100", out: "A: record, looks: 6\nbest 100" }, { stdin: "7 8\nA 8\nB 9", out: "A: no record, looks: 3\nB: record, looks: 1\nbest 9" }],
      rules: [uses(/Interlocked\s*\.\s*CompareExchange\s*\(\s*ref\s+board\.Best/, "Write with Interlocked.CompareExchange(ref board.Best, …).", "cas"), uses(/board\.Others\s*\(\s*\)/, "Call board.Others() between the look and the swap.", "others")],
      hints: ["A loop: looks++; int seen = board.Best; if (score <= seen) return (looks, false);", "Then board.Others(); and the swap. CompareExchange(ref board.Best, score, seen) returns what was there.", "If it returned seen, your score is in: return (looks, true). Otherwise the loop goes round again."],
      answer: C`var board = new Board((Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse));
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    var (looks, isIn) = Raise(board, int.Parse(w[1]));
    Console.WriteLine($"{w[0]}: {(isIn ? "record" : "no record")}, looks: {looks}");
}
Console.WriteLine($"best {board.Best}");

static (int Looks, bool IsIn) Raise(Board board, int score)
{
    for (int looks = 1; ; looks++)
    {
        int seen = board.Best;
        if (score <= seen) return (looks, false);
        board.Others();
        if (Interlocked.CompareExchange(ref board.Best, score, seen) == seen) return (looks, true);
    }
}

class Board(IEnumerable<int> scores)
{
    private readonly Queue<int> coming = new(scores);
    public int Best;

    public void Others()
    {
        if (coming.TryDequeue(out int next) && next > Best) Best = next;
    }
}` },
    "D2.7-pans": { lesson: "D2.7", title: "Two pans", tier: "core", minutes: 25, concepts: ["semaphore-limit"],
      statement: ["The first line is the number of pans, the second the dishes. Write `CookAllAsync(kitchen, pans, dishes)`. It starts all the dishes, but never has more than `pans` of them inside `kitchen.CookAsync` at once.", "`CookAsync` returns the finished dish. It throws `InvalidOperationException` for a dish that burns, and `CookAllAsync` then answers `burnt` for that dish. Its pan must be free again.", "Return the answers in the order of the dishes. The fire is lit only after `CookAllAsync` has given back its task: the first line of the output shows how many dishes had got a pan by then."],
      starter: C`int pans = int.Parse(Console.ReadLine() ?? "1");
string[] dishes = (Console.ReadLine() ?? "").Split(' ');
var kitchen = new Kitchen(pans);
Task<string[]> all = CookAllAsync(kitchen, pans, dishes);
Console.WriteLine($"in the pans: {kitchen.Cooking}");
kitchen.LightTheFire();
Console.WriteLine(string.Join(", ", await all));

static async Task<string[]> CookAllAsync(Kitchen kitchen, int pans, string[] dishes)
{
    await Task.Yield();
    return [];
}

class Kitchen(int pans)
{
    private readonly TaskCompletionSource fire = new();
    private int cooking;
    public int Cooking => Volatile.Read(ref cooking);
    public void LightTheFire() => fire.SetResult();

    public async Task<string> CookAsync(string dish)
    {
        if (Interlocked.Increment(ref cooking) > pans) throw new Exception("not enough pans");
        await fire.Task;
        Interlocked.Decrement(ref cooking);
        if (dish.StartsWith("burnt-")) throw new InvalidOperationException(dish);
        return $"hot {dish}";
    }
}
`,
      examples: [{ stdin: "2\nsoup burnt-toast rice eggs", out: "in the pans: 2\nhot soup, burnt, hot rice, hot eggs" }],
      hidden: [{ stdin: "1\nburnt-a burnt-b c", out: "in the pans: 1\nburnt, burnt, hot c" }, { stdin: "5\na b c", out: "in the pans: 3\nhot a, hot b, hot c" }, { stdin: "3\na b c d e burnt-f g h", out: "in the pans: 3\nhot a, hot b, hot c, hot d, hot e, burnt, hot g, hot h" }],
      rules: [uses(/new\s+SemaphoreSlim\s*\(\s*pans/, "Make a SemaphoreSlim with as many places as there are pans.", "semaphore"), uses(/finally/, "Give the pan back in a finally.", "finally"), uses(/WhenAll/, "Start all the dishes and wait for them with Task.WhenAll.", "whenall")],
      hints: ["using var free = new SemaphoreSlim(pans, pans); then return await Task.WhenAll(dishes.Select(OneAsync)); with a local async function.", "In OneAsync: await free.WaitAsync(); and only then try { return await kitchen.CookAsync(dish); }", "catch (InvalidOperationException) { return \"burnt\"; } finally { free.Release(); }"],
      answer: C`int pans = int.Parse(Console.ReadLine() ?? "1");
string[] dishes = (Console.ReadLine() ?? "").Split(' ');
var kitchen = new Kitchen(pans);
Task<string[]> all = CookAllAsync(kitchen, pans, dishes);
Console.WriteLine($"in the pans: {kitchen.Cooking}");
kitchen.LightTheFire();
Console.WriteLine(string.Join(", ", await all));

static async Task<string[]> CookAllAsync(Kitchen kitchen, int pans, string[] dishes)
{
    using var free = new SemaphoreSlim(pans, pans);
    return await Task.WhenAll(dishes.Select(OneAsync));

    async Task<string> OneAsync(string dish)
    {
        await free.WaitAsync();
        try { return await kitchen.CookAsync(dish); }
        catch (InvalidOperationException) { return "burnt"; }
        finally { free.Release(); }
    }
}

class Kitchen(int pans)
{
    private readonly TaskCompletionSource fire = new();
    private int cooking;
    public int Cooking => Volatile.Read(ref cooking);
    public void LightTheFire() => fire.SetResult();

    public async Task<string> CookAsync(string dish)
    {
        if (Interlocked.Increment(ref cooking) > pans) throw new Exception("not enough pans");
        await fire.Task;
        Interlocked.Decrement(ref cooking);
        if (dish.StartsWith("burnt-")) throw new InvalidOperationException(dish);
        return $"hot {dish}";
    }
}` },
    "D2.7-load": { lesson: "D2.7", title: "Load it once", tier: "stretch", minutes: 35, concepts: ["concurrent-dict"],
      statement: ["Write `Cache.GetAsync(key)`. The first time a key is asked for it calls `load(key)`. Everybody who asks while that load is still running gets the **same** load, and so does everybody after it.", "A load that fails must not stay in the cache: all who waited for it see the exception, and the next call loads again.", "Each line of input is a group of keys that are asked for at the same moment. A key that begins with `!` fails the first time. The printing is done for you."],
      starter: C`using System.Collections.Concurrent;

var failed = new HashSet<string>();
var cache = new Cache(async key =>
{
    Console.WriteLine($"  loading {key}");
    await Task.Yield();
    if (key.StartsWith('!') && failed.Add(key)) throw new InvalidOperationException(key);
    return key.ToUpper();
});
while (Console.ReadLine() is string line)
{
    var asked = line.Split(' ').Select(cache.GetAsync).ToList();
    var answers = new List<string>();
    foreach (var task in asked)
    {
        try { answers.Add(await task); }
        catch (InvalidOperationException) { answers.Add("failed"); }
    }
    Console.WriteLine(string.Join(" ", answers));
}

class Cache(Func<string, Task<string>> load)
{
    private readonly ConcurrentDictionary<string, Lazy<Task<string>>> loads = new();

    public async Task<string> GetAsync(string key)
    {
        return await load(key);
    }
}
`,
      examples: [{ stdin: "tea tea milk\nmilk tea", out: "  loading tea\n  loading milk\nTEA TEA MILK\nMILK TEA" }, { stdin: "!jam !jam\n!jam\n!jam", out: "  loading !jam\nfailed failed\n  loading !jam\n!JAM\n!JAM" }],
      hidden: [{ stdin: "a\nb a\nb b b", out: "  loading a\nA\n  loading b\nB A\nB B B" }, { stdin: "!x a !x\na !x", out: "  loading !x\n  loading a\nfailed A failed\n  loading !x\nA !X" }],
      rules: [uses(/GetOrAdd\s*\(/, "Find or add the load with GetOrAdd.", "getoradd"), uses(/new\s+Lazy\s*</, "Store a Lazy<Task<string>>, so that a load that loses the race never starts.", "lazy"), uses(/TryRemove\s*\(/, "Take a failed load out with TryRemove.", "remove")],
      hints: ["var entry = loads.GetOrAdd(key, k => new Lazy<Task<string>>(() => load(k))); entry.Value starts the load, once.", "try { return await entry.Value; } catch { … throw; }", "In the catch remove only your own entry, not a newer one: loads.TryRemove(new KeyValuePair<string, Lazy<Task<string>>>(key, entry));"],
      answer: C`using System.Collections.Concurrent;

var failed = new HashSet<string>();
var cache = new Cache(async key =>
{
    Console.WriteLine($"  loading {key}");
    await Task.Yield();
    if (key.StartsWith('!') && failed.Add(key)) throw new InvalidOperationException(key);
    return key.ToUpper();
});
while (Console.ReadLine() is string line)
{
    var asked = line.Split(' ').Select(cache.GetAsync).ToList();
    var answers = new List<string>();
    foreach (var task in asked)
    {
        try { answers.Add(await task); }
        catch (InvalidOperationException) { answers.Add("failed"); }
    }
    Console.WriteLine(string.Join(" ", answers));
}

class Cache(Func<string, Task<string>> load)
{
    private readonly ConcurrentDictionary<string, Lazy<Task<string>>> loads = new();

    public async Task<string> GetAsync(string key)
    {
        var entry = loads.GetOrAdd(key, k => new Lazy<Task<string>>(() => load(k)));
        try { return await entry.Value; }
        catch
        {
            loads.TryRemove(new KeyValuePair<string, Lazy<Task<string>>>(key, entry));
            throw;
        }
    }
}` }
  }, cards: {
    "uD27-returns": { title: "Old value or new?", lesson: "D2.7", concepts: ["interlocked"], kind: "predict",
      vary: function (r, n) {
        var x = 2 + r(6), calls = [], vals = [["Increment", ""], ["Add", ", " + (3 + r(5))], ["Exchange", ", " + (20 + r(9))], ["Decrement", ""]];
        for (var i = 0; i < 3; i++) calls.push(vals.splice(r(vals.length), 1)[0]);
        return { prompt: "What does this print?", label: "n starts at " + x + ": " + calls.map(function (c) { return c[0]; }).join(", "), params: [],
          src: "int n = " + x + ";\n" + calls.map(function (c) { return "Console.Write(Interlocked." + c[0] + "(ref n" + c[1] + ") + \" \");\n"; }).join("") + "Console.WriteLine($\"n={n}\");",
          hint: "Increment, Decrement and Add return the new value. Exchange returns the old one." };
      } },
    "uD27-cas": { title: "Did the swap happen?", lesson: "D2.7", concepts: ["cas-loop"], kind: "predict",
      vary: function (r, n) {
        var x = 10 + r(5), a = 1 + r(5), b = 1 + r(5), order = pick(r, ["ABAB", "ABBA", "AABB", "BAAB"]);
        return { prompt: "What does this print? The order may stop a thread before its swap.", label: "+" + a + " and +" + b + " in the order " + order, params: [],
          src: "int x = " + x + ";\nRun(\"" + order + "\", Add(" + a + "), Add(" + b + "));\nConsole.WriteLine($\"x = {x}\");\n\nIEnumerator<string> Add(int by)\n{\n    int seen;\n    do\n    {\n        seen = x;\n        yield return $\"saw {seen}\";\n    } while (Interlocked.CompareExchange(ref x, seen + by, seen) != seen);\n    yield return \"added\";\n}\n\n" + RUN,
          hint: "The swap happens only if x is still what this thread saw. If not, the thread looks again: that is its next step." };
      } },
    "uD27-places": { title: "How many places are free?", lesson: "D2.7", concepts: ["semaphore-limit"], kind: "predict",
      vary: function (r, n) {
        var free = 1 + r(3), waits = free + 1 + r(2), back = 1 + r(waits);
        return { prompt: "What does this print?", label: free + (free === 1 ? " place, " : " places, ") + waits + " who want in, " + back + " given back", params: [],
          src: "using var gate = new SemaphoreSlim(" + free + ");\nvar tasks = new List<Task>();\nfor (int i = 0; i < " + waits + "; i++) tasks.Add(gate.WaitAsync());\nConsole.WriteLine($\"{tasks.Count(t => t.IsCompleted)} in, {gate.CurrentCount} free\");\ngate.Release(" + back + ");\nConsole.WriteLine($\"{gate.CurrentCount} free\");",
          hint: "A place that is given back goes to somebody who waits. Only what is left over is free." };
      } },
    "uD27-dict": { title: "One call at a time", lesson: "D2.7", concepts: ["concurrent-dict"], kind: "predict",
      vary: function (r, n) {
        var k = pick(r, ["ann", "tea", "red"]), a = 2 + r(5), by = 2 + r(3), two = r(2) === 0;
        return { prompt: "What does this print?", label: "a key asked for, updated and " + (two ? "added again" : "removed"), params: [],
          src: "using System.Collections.Concurrent;\nvar d = new ConcurrentDictionary<string, int>();\nConsole.Write(d.AddOrUpdate(\"" + k + "\", " + a + ", (_, n) => n * " + by + ") + \" \");\nConsole.Write(d.AddOrUpdate(\"" + k + "\", " + a + ", (_, n) => n * " + by + ") + \" \");\nConsole.Write(d.GetOrAdd(\"" + k + "\", 0) + \" \");\n" + (two ? "Console.Write(d.TryAdd(\"" + k + "\", 1) + \" \");\n" : "Console.Write(d.TryRemove(\"" + k + "\", out int old) + \" \");\nConsole.Write(old + \" \");\n") + "Console.WriteLine(d.Count);",
          hint: "AddOrUpdate writes the first value for a new key, and runs the lambda for one that is there. GetOrAdd never changes a key that is there." };
      } },
    "uD27-count": { title: "Count from many tasks", lesson: "D2.7", concepts: ["concurrent-dict"], kind: "write",
      vary: function (r, n) {
        var f = pick(r, [["first letter", "w[0].ToString()", function (w) { return w[0]; }], ["length", "w.Length.ToString()", function (w) { return String(w.length); }], ["last letter", "w[^1].ToString()", function (w) { return w[w.length - 1]; }]]);
        var texts = ["red rat\nblue bat big", "one\ntwo\nthree", "aa ab ba bb aa"];
        return { prompt: "Each line of input is a list of words. Start one `Task.Run` for each line, and count all the words by their " + f[0] + " in one `ConcurrentDictionary<string, int>`. Print `KEY COUNT` for each key, sorted by the key.",
          label: "words by " + f[0], params: [f[0]],
          starter: "using System.Collections.Concurrent;\nvar lines = new List<string>();\nwhile (Console.ReadLine() is string line) lines.Add(line);\nvar counts = new ConcurrentDictionary<string, int>();\n",
          cases: texts.map(function (t) { var m = {}; t.split(/\s/).forEach(function (w) { var k = f[2](w); m[k] = (m[k] || 0) + 1; }); return { stdin: t, out: Object.keys(m).sort().map(function (k) { return k + " " + m[k]; }).join("\n") }; }),
          rules: [uses(/Task\.Run\s*\(/, "Give each line to a Task.Run.", "run"), uses(/AddOrUpdate\s*\(/, "Count with one call: AddOrUpdate.", "aou")],
          hint: "await Task.WhenAll(lines.Select(l => Task.Run(() => { … })); inside: counts.AddOrUpdate(key, 1, (_, n) => n + 1);",
          answer: "using System.Collections.Concurrent;\nvar lines = new List<string>();\nwhile (Console.ReadLine() is string line) lines.Add(line);\nvar counts = new ConcurrentDictionary<string, int>();\nawait Task.WhenAll(lines.Select(l => Task.Run(() =>\n{\n    foreach (string w in l.Split(' ')) counts.AddOrUpdate(" + f[1] + ", 1, (_, n) => n + 1);\n})));\nforeach (var (key, count) in counts.OrderBy(p => p.Key, StringComparer.Ordinal)) Console.WriteLine($\"{key} {count}\");" };
      } }
  } });

  /* ================================================================
     D2.8 Channels: producers and consumers
     ================================================================ */
  K.add({ concepts: {
    "channel-basics": { name: "Channels", lesson: "D2.8", about: "WriteAsync at one end, ReadAllAsync at the other, Complete when nothing more comes" },
    "backpressure": { name: "A full channel pushes back", lesson: "D2.8", about: "bounded: the writer waits for room, or something is dropped, as you choose" },
    "channel-finish": { name: "Ending a channel", lesson: "D2.8", about: "Complete once, after the last writer; an error can go along, and the queue is still emptied" },
    "pipeline": { name: "Workers and pipelines", lesson: "D2.8", about: "several readers share one channel; one stage's output is the next one's input" }
  } });
  lesson("D2.8", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "Many programs have one part that **makes** work and another that **does** it: files found and files read, orders taken and orders packed. They are called the **producer** and the **consumer**.",
        "A `ConcurrentQueue` (D2.7) between them is safe. But the consumer has to keep asking whether something has come."
      ] },
      run("problem", "a consumer that looks into a queue again and again", C`using System.Collections.Concurrent;

var orders = new ConcurrentQueue<string>();
Run("BABBBAB", Producer(), Consumer());

IEnumerator<string> Producer()
{
    foreach (string order in new[] { "tea", "cake" })
    {
        orders.Enqueue(order);
        yield return $"puts in {order}";
    }
}

IEnumerator<string> Consumer()
{
    while (true)
        yield return orders.TryDequeue(out string? order) ? $"serves {order}" : "looks: nothing there";
}

${RUN}`),
      { ul: [
        "Three questions have no answer here:",
        "How does the consumer wait **without looking** all the time?",
        "How does it learn that **nothing more** will come?",
        "What if the producer is quicker? The queue grows until the memory is full."
      ] },
      page("Core idea"),
      { callout: { t: "def", h: "Channel", body: ["A queue with a **writer** end and a **reader** end. The reader waits when it is empty. A **bounded** channel also makes the writer wait when it is full. The writer can say that it has finished."] } },
      run("core", "a producer, a consumer, and room for two", C`using System.Threading.Channels;

var belt = Channel.CreateBounded<string>(2);
Task making = MakeAsync(belt.Writer);
await PackAsync(belt.Reader);
await making;

static async Task MakeAsync(ChannelWriter<string> writer)
{
    foreach (string cake in new[] { "lemon", "plum", "apple", "nut" })
        await writer.WriteAsync(cake);       // waits while the belt is full
    writer.Complete();                       // nothing more will come
}

static async Task PackAsync(ChannelReader<string> reader)
{
    int packed = 0;
    await foreach (string cake in reader.ReadAllAsync())   // waits while it is empty
        Console.WriteLine($"box {++packed}: {cake}");
    Console.WriteLine("the belt has stopped");
}`),
      { ul: [
        "Each side gets only the end that it needs: a `ChannelWriter` or a `ChannelReader`.",
        "`await foreach` takes one item after another as they arrive. It is `foreach` with a wait inside; D2.10 is about it.",
        "After `Complete()` the reader still gets everything that is on the belt. **Then** its loop ends.",
        "Both sides run at the same time. Neither knows the other, and neither needs a lock."
      ] },
      { h: "Why a limit" },
      run("backlog", "5 orders a second come in, 3 a second are done", C`foreach (int room in new[] { int.MaxValue, 10 })
{
    int waiting = 0, turnedAway = 0;
    for (int second = 1; second <= 60; second++)
    {
        for (int i = 0; i < 5; i++)
            if (waiting < room) waiting++; else turnedAway++;
        waiting -= Math.Min(3, waiting);
    }
    string limit = room == int.MaxValue ? "no limit" : $"room {room}";
    Console.WriteLine($"{limit}: {waiting} in the queue, {turnedAway} times \"full\"");
}`),
      { ul: [
        "If work comes in faster than it is done, no queue is long enough. It only hides the problem until the memory runs out.",
        "A limit makes the fast side **feel** the slow one. This is called **backpressure**: the full queue pushes back."
      ] },
      page("Rules"),
      { h: "Writing" },
      run("write", "a full channel refuses, or lets you wait", C`using System.Threading.Channels;

var box = Channel.CreateBounded<int>(2);
Console.WriteLine($"{box.Writer.TryWrite(1)} {box.Writer.TryWrite(2)} {box.Writer.TryWrite(3)}");

ValueTask third = box.Writer.WriteAsync(3);
Console.WriteLine($"3 is in: {third.IsCompleted}");
Console.WriteLine($"read {await box.Reader.ReadAsync()}");
await third;
Console.WriteLine($"now 3 is in: {box.Reader.Count} waiting to be read");`),
      { h: "Ending" },
      run("end", "after Complete: no more writing, but reading goes on", C`using System.Threading.Channels;

var box = Channel.CreateUnbounded<string>();
box.Writer.TryWrite("one");
box.Writer.TryWrite("two");
box.Writer.Complete();
Console.WriteLine($"write: {box.Writer.TryWrite("three")}");
Console.WriteLine($"all read: {box.Reader.Completion.IsCompleted}");

while (await box.Reader.WaitToReadAsync())
    while (box.Reader.TryRead(out string? item)) Console.WriteLine(item);
Console.WriteLine($"all read: {box.Reader.Completion.IsCompleted}");

try { await box.Writer.WriteAsync("four"); }
catch (ChannelClosedException) { Console.WriteLine("closed"); }`),
      { table: { head: ["Call", "Does"], rows: [
        ["`Channel.CreateBounded<T>(n)`", "room for `n` items"],
        ["`Channel.CreateUnbounded<T>()`", "no limit: only if something else limits the writer"],
        ["`writer.WriteAsync(x)`", "waits for room; throws `ChannelClosedException` after `Complete`"],
        ["`writer.TryWrite(x)`", "never waits: `false` if it is full or closed"],
        ["`writer.Complete()`", "ends it. A second call throws; `TryComplete()` returns `false` instead"],
        ["`reader.ReadAllAsync()`", "every item until the end, for `await foreach`"],
        ["`reader.WaitToReadAsync()`", "waits; `false` means that nothing more will come"],
        ["`reader.TryRead(out x)`", "never waits: `false` if nothing is there **now**"],
        ["`reader.Completion`", "a task that ends when the channel is closed **and** empty"]
      ] } },
      { ul: [
        "Items come out in the order they went in.",
        "Each item goes to **one** reader. A channel shares work out; it does not send copies to everybody.",
        "Any number of writers and readers may use it at once."
      ] },
      page("Variations"),
      { h: "Several workers" },
      run("workers", "three workers take from one channel", C`using System.Threading.Channels;

var files = Channel.CreateBounded<string>(4);
Task<int>[] workers = Enumerable.Range(1, 3).Select(_ => WorkAsync(files.Reader)).ToArray();

foreach (string name in new[] { "notes.txt", "map.png", "essay.docx", "song.mp3", "plan.txt" })
    await files.Writer.WriteAsync(name);
files.Writer.Complete();

int[] lengths = await Task.WhenAll(workers);
Console.WriteLine($"{lengths.Sum()} letters in all");

static async Task<int> WorkAsync(ChannelReader<string> reader)
{
    int letters = 0;
    await foreach (string name in reader.ReadAllAsync())
    {
        await Task.Yield();               // the work
        letters += name.Length;
    }
    return letters;
}`),
      { ul: [
        "The number of workers is the limit on how much runs at once. No semaphore is needed.",
        "Which worker gets which file differs from run to run. So each keeps its own total, and `WhenAll` brings them together.",
        "With several workers the items are **started** in order but may **finish** in any order. If the order matters, send a number along and sort at the end."
      ] },
      { h: "Several producers, one end" },
      run("producers", "Complete comes after the last of them", C`using System.Threading.Channels;

var news = Channel.CreateBounded<string>(1);
Task producers = Task.WhenAll(TellAsync("north", 3), TellAsync("south", 2));
Task closing = CloseAsync();

var heard = new List<string>();
await foreach (string item in news.Reader.ReadAllAsync()) heard.Add(item);
await closing;
Console.WriteLine($"{heard.Count} items: {string.Join(", ", heard.Order())}");

async Task TellAsync(string place, int items)
{
    for (int i = 1; i <= items; i++) await news.Writer.WriteAsync($"{place} {i}");
}

async Task CloseAsync()
{
    try { await producers; }
    finally { news.Writer.Complete(); }
}`),
      { ul: [ "No producer may close the channel: the others are still writing. Somebody who waits for **all** of them does it, in a `finally`." ] },
      { h: "A pipeline" },
      run("pipeline", "three stages, two channels", C`using System.Threading.Channels;

var lines = Channel.CreateBounded<string>(2);
var marks = Channel.CreateBounded<int>(2);
await Task.WhenAll(ReadAsync(lines.Writer), ParseAsync(lines.Reader, marks.Writer), SumAsync(marks.Reader));

static async Task ReadAsync(ChannelWriter<string> output)
{
    foreach (string line in new[] { "Ann 71", "Bo 64", "Cy 88" }) await output.WriteAsync(line);
    output.Complete();
}

static async Task ParseAsync(ChannelReader<string> input, ChannelWriter<int> output)
{
    await foreach (string line in input.ReadAllAsync())
        await output.WriteAsync(int.Parse(line.Split(' ')[1]));
    output.Complete();
}

static async Task SumAsync(ChannelReader<int> input)
{
    int sum = 0;
    await foreach (int mark in input.ReadAllAsync()) sum += mark;
    Console.WriteLine($"sum {sum}");
}`),
      { ul: [
        "Each stage reads from the channel before it, writes to the one after it, and closes its own output when its input has ended. So the end travels down the line by itself.",
        "If one stage is slow, give that stage more workers. The others need no change."
      ] },
      { h: "When it is full: wait, or drop" },
      run("modes", "room for two, four written, nobody reading", C`using System.Threading.Channels;

foreach (var mode in Enum.GetValues<BoundedChannelFullMode>())
{
    var lost = new List<int>();
    var options = new BoundedChannelOptions(2) { FullMode = mode };
    var box = Channel.CreateBounded<int>(options, lost.Add);

    var answers = new List<bool>();
    for (int i = 1; i <= 4; i++) answers.Add(box.Writer.TryWrite(i));

    var kept = new List<int>();
    while (box.Reader.TryRead(out int item)) kept.Add(item);
    Console.WriteLine($"{mode,-10} kept {string.Join(" ", kept)}  lost {string.Join(" ", lost),-4} {string.Join(" ", answers)}");
}`),
      { ul: [
        "`Wait` is the default: nothing is lost, and the writer has to wait.",
        "`DropOldest` suits a live picture or a temperature: only the latest counts. `DropWrite` throws the new one away, `DropNewest` the one that came just before it.",
        "In the drop modes `TryWrite` says `true` even for an item that is thrown away. The second argument is a method that is told what was lost."
      ] },
      { h: "An error goes down the line" },
      run("error", "the producer breaks, and the consumer hears of it", C`using System.Threading.Channels;

var data = Channel.CreateBounded<int>(5);
Task reading = ReadDiskAsync(data.Writer);
int got = 0;
try
{
    await foreach (int block in data.Reader.ReadAllAsync()) got++;
    Console.WriteLine("complete");
}
catch (IOException e) { Console.WriteLine($"{got} blocks, then: {e.Message}"); }
await reading;

static async Task ReadDiskAsync(ChannelWriter<int> writer)
{
    try
    {
        for (int block = 1; ; block++)
        {
            if (block == 4) throw new IOException("the disk was pulled out");
            await writer.WriteAsync(block);
        }
    }
    catch (Exception e) { writer.Complete(e); }
}`),
      { ul: [
        "`Complete(e)` closes the channel and sends the exception along. The reader gets every item that was written, and then the exception.",
        "Without it the consumer would wait for ever, or take half the data for all of it."
      ] },
      { h: "Two ways to stop" },
      run("stop", "five orders are waiting; finish them, or leave them", C`using System.Threading.Channels;

foreach (bool finish in new[] { true, false })
{
    var orders = Channel.CreateUnbounded<int>();
    for (int i = 1; i <= 5; i++) orders.Writer.TryWrite(i);
    using var cts = new CancellationTokenSource();
    int served = 0;
    try
    {
        await foreach (int order in orders.Reader.ReadAllAsync(cts.Token))
        {
            cts.Token.ThrowIfCancellationRequested();
            served++;
            if (order != 2) continue;
            if (finish) orders.Writer.Complete();     // closing time
            else cts.Cancel();                        // the fire alarm
        }
    }
    catch (OperationCanceledException) { }
    Console.WriteLine($"{(finish ? "Complete" : "Cancel  ")}: served {served}, left {orders.Reader.Count}");
}`),
      { ul: [
        "`Complete` stops the **writing**: what was accepted is still done. A server that shuts down does this first.",
        "A token stops the **reading**. Two orders are still in the channel, and order 3 was already taken out when the check threw. If that matters, write down what was not done.",
        "Many programs do both: complete, give the workers a limited time (D2.6), then cancel."
      ] },
      page("Under the hood"),
      { ul: [ "A bounded channel can be built from D2.7's parts: a queue, a lock, and **two** semaphores. One counts the free places, the other the items." ] },
      run("mini", "the classic bounded buffer", C`var box = new MiniChannel<string>(2);
Task writing = WriteAllAsync();
string line = "";
for (int i = 0; i < 5; i++) line += await box.ReadAsync() + " ";
await writing;
Console.WriteLine(line);

async Task WriteAllAsync()
{
    foreach (string letter in new[] { "a", "b", "c", "d", "e" }) await box.WriteAsync(letter);
}

class MiniChannel<T>(int room)
{
    private readonly Queue<T> queue = new();
    private readonly Lock gate = new();
    private readonly SemaphoreSlim free = new(room), items = new(0);

    public async Task WriteAsync(T item)
    {
        await free.WaitAsync();             // take a free place
        lock (gate) queue.Enqueue(item);
        items.Release();                    // there is one item more
    }

    public async Task<T> ReadAsync()
    {
        await items.WaitAsync();            // take an item
        try { lock (gate) return queue.Dequeue(); }
        finally { free.Release(); }         // there is one place more
    }
}`),
      { ul: [
        "What one side takes, the other gives. `items` starts at 0, so the first reader waits.",
        "Both waits are `await`s, so no thread is blocked while the channel is full or empty.",
        "The real one can also be closed, passes errors on and drops items, and makes few objects while it runs. Use the real one."
      ] },
      page("Pitfalls"),
      { h: "The reader is not a sequence — CS8411" },
      run("pit-foreach", "await foreach straight over the Reader", C`using System.Threading.Channels;

var box = Channel.CreateBounded<int>(2);
box.Writer.TryWrite(1);
box.Writer.Complete();
await foreach (int x in box.Reader) Console.WriteLine(x);`),
      "The compiler looks for `GetAsyncEnumerator` and does not find it. Ask for the sequence: `box.Reader.ReadAllAsync()`. And `foreach` without `await` over that one is CS8414.",
      { h: "Nobody said it was the end" },
      run("pit-open", "all items are read, and the consumer still waits", C`using System.Threading.Channels;

var box = Channel.CreateUnbounded<int>();
Task<int> sum = SumAsync();
for (int i = 1; i <= 3; i++) await box.Writer.WriteAsync(i);
await Task.Delay(50);
Console.WriteLine($"items left: {box.Reader.Count}, consumer finished: {sum.IsCompleted}");

async Task<int> SumAsync()
{
    int total = 0;
    await foreach (int x in box.Reader.ReadAllAsync()) total += x;
    return total;
}`),
      "`await sum` here would never come back. A consumer cannot know that nothing more will come; `Complete()` must tell it. Put it in a `finally`, so that a producer which fails says so too.",
      { h: "Closed too early" },
      run("pit-early", "the first producer closes the shop for both", C`using System.Threading.Channels;

var box = Channel.CreateUnbounded<string>();
await SendAsync("north");
await SendAsync("south");

async Task SendAsync(string place)
{
    await box.Writer.WriteAsync(place);
    box.Writer.Complete();
}`),
      "The second `WriteAsync` throws `ChannelClosedException`. With several producers, wait for all of them and complete **once**.",
      { h: "Filling it before anybody reads" },
      run("pit-fill", "room for two, three to write, and the reader comes later", C`using System.Threading.Channels;

var box = Channel.CreateBounded<int>(2);
await box.Writer.WriteAsync(1);
await box.Writer.WriteAsync(2);
Task third = box.Writer.WriteAsync(3).AsTask();
Console.WriteLine($"the third is in: {third.IsCompleted}");`),
      "`await` the third and the program stands still: the line that starts the reader is never reached. **Start the consumers first**, then write.",
      { h: "Cancelled, and still going" },
      run("pit-token", "the token stops the waiting, not the items that are there", C`using System.Threading.Channels;

var box = Channel.CreateUnbounded<int>();
for (int i = 1; i <= 5; i++) box.Writer.TryWrite(i);
using var cts = new CancellationTokenSource();
int done = 0;
try
{
    await foreach (int x in box.Reader.ReadAllAsync(cts.Token))
    {
        done++;
        if (x == 1) cts.Cancel();
    }
}
catch (OperationCanceledException) { }
Console.WriteLine($"done: {done}");`),
      "In today's version `ReadAllAsync` looks at its token only when it has to **wait**. Items that are already there still come out. If a cancel must stop at once, call `ThrowIfCancellationRequested()` first in the loop.",
      { h: "The consumer dies, the producer waits" },
      "If the only consumer throws, nobody empties a bounded channel, and `WriteAsync` waits for ever. Give both sides one token, and cancel it when either of them fails. The task *A line that stops well* does this.",
      page("Choosing"),
      { table: { head: ["You have…", "Use"], rows: [
        ["work that comes in while other work is done", "a bounded channel and some workers"],
        ["a fixed list, and each item needs an `await`", "`Parallel.ForEachAsync` (D2.9), or a semaphore (D2.7)"],
        ["one consumer, and one item made at a time", "an async stream (D2.10): simpler, with no queue"],
        ["only the newest value matters", "room for 1 and `DropOldest`"],
        ["the most urgent first", "`Channel.CreateUnboundedPrioritized<T>()`"],
        ["everybody must get every item", "not a channel: an event (9.7), or a channel for each reader"],
        ["threads that block, in older code", "`BlockingCollection<T>`: the same idea without `async`"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** D2.7 semaphores and concurrent queues; D2.6 stopping; 12.8 a circular queue; D2.2 waits that need no thread.",
        "**Next:** D2.10 `await foreach` and async streams; this part's project, a file indexer, is a pipeline.",
        "**AQA:** 4.2.2.1 queues: first in, first out, and the test for a full and an empty one. A bounded channel is such a queue that lets you wait instead."
      ] },
      page("Good practice"),
      { ul: [
        "Bounded, unless you can say what else limits the writer. Start with a small number, such as twice the number of workers.",
        "Pass a `ChannelWriter` or a `ChannelReader`, not the whole channel. Then nobody can use the wrong end.",
        "Whoever starts the producers completes the channel, once, in a `finally`.",
        "Keep the tasks of both sides and `await` them all. An error in a worker nobody awaits is lost."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *A counter with three clerks*, *When the shelf is full* and *A line that stops well*." ] },
      page("Quick reference"),
      run("qr", "start the readers, write, complete, wait", C`using System.Threading.Channels;

var work = Channel.CreateBounded<int>(4);
var workers = Enumerable.Range(0, 2).Select(_ => SquareAsync(work.Reader)).ToList();

try { for (int n = 1; n <= 6; n++) await work.Writer.WriteAsync(n); }
finally { work.Writer.Complete(); }

int[] sums = await Task.WhenAll(workers);
Console.WriteLine($"sum of squares: {sums.Sum()}");

static async Task<int> SquareAsync(ChannelReader<int> reader)
{
    int sum = 0;
    await foreach (int n in reader.ReadAllAsync()) sum += n * n;
    return sum;
}`),
      { ul: [
        "`CreateBounded<T>(n)` · `WriteAsync` waits for room · `ReadAllAsync` waits for items.",
        "`Complete()` once, after the last writer. `Complete(e)` sends an error along.",
        "What was written before `Complete` is still read.",
        "One item, one reader. Several readers share the work.",
        "`FullMode`: `Wait`, `DropOldest`, `DropNewest`, `DropWrite`."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS8411", "`await foreach` over the `Reader`: add `.ReadAllAsync()`", "Pitfalls"],
        ["ChannelClosedException", "a write after `Complete`, or a second `Complete`", "Pitfalls"],
        ["it never ends", "nobody called `Complete`, or nobody reads", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`using System.Threading.Channels;
var box = Channel.CreateBounded<char>(3);
foreach (char c in "abcd") Console.Write(box.Writer.TryWrite(c) ? "y" : "n");
box.Reader.TryRead(out char first);
Console.Write(box.Writer.TryWrite('e') ? "y" : "n");
Console.WriteLine($" {first} {box.Reader.Count}");`, why: "Three fit, d is refused. Reading a makes room for e, so three are waiting again.", concepts: ["backpressure"] },
        { id: "p2", src: C`using System.Threading.Channels;
var box = Channel.CreateUnbounded<int>();
box.Writer.TryWrite(4);
box.Writer.TryWrite(5);
box.Writer.Complete();
Console.Write(box.Writer.TryWrite(6) + " ");
int sum = 0;
await foreach (int x in box.Reader.ReadAllAsync()) sum += x;
Console.WriteLine($"{sum} {await box.Reader.WaitToReadAsync()}");`, why: "6 comes too late. The two items written before Complete are still read, and then there is nothing to wait for.", concepts: ["channel-finish"] },
        { id: "p3", src: C`using System.Threading.Channels;
var a = Channel.CreateBounded<int>(1);
var b = Channel.CreateBounded<int>(1);
Task first = Task.Run(async () =>
{
    foreach (int n in new[] { 1, 2, 3, 4 }) await a.Writer.WriteAsync(n);
    a.Writer.Complete();
});
Task second = Task.Run(async () =>
{
    await foreach (int n in a.Reader.ReadAllAsync())
        if (n % 2 == 0) await b.Writer.WriteAsync(n * 10);
    b.Writer.Complete();
});
await foreach (int n in b.Reader.ReadAllAsync()) Console.Write(n + " ");
Console.WriteLine("end");`, why: "The middle stage keeps the even numbers and makes them ten times as large. One worker keeps the order.", concepts: ["pipeline"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that the loop takes every item, waits for new ones, and stops at the end.", src: C`using System.Threading.Channels;
var box = Channel.CreateBounded<string>(1);
Task writing = Task.Run(async () =>
{
    foreach (string s in new[] { "x", "y", "z" }) await box.Writer.WriteAsync(s);
    box.Writer.Complete();
});
await foreach (string s in box.Reader.@@) Console.Write(s);
Console.WriteLine();`, out: "xyz", answer: "ReadAllAsync()", concepts: ["channel-basics"] },
        { id: "f2", q: "A slow screen should always show the latest reading. Fill the gap with the mode.", src: C`using System.Threading.Channels;
var latest = Channel.CreateBounded<int>(new BoundedChannelOptions(1) { FullMode = BoundedChannelFullMode.@@ });
foreach (int reading in new[] { 18, 19, 21 }) latest.Writer.TryWrite(reading);
Console.WriteLine(await latest.Reader.ReadAsync());`, out: "21", answer: "DropOldest", concepts: ["backpressure"] }
      ],
      bug: [
        { id: "b1", q: "The consumer starts first and should wait for the three numbers. It should print 60.", src: C`using System.Threading.Channels;
var box = Channel.CreateUnbounded<int>();
Task<int> sum = SumAsync();
foreach (int n in new[] { 10, 20, 30 }) await box.Writer.WriteAsync(n);
box.Writer.Complete();
Console.WriteLine(await sum);

async Task<int> SumAsync()
{
    int total = 0;
    while (box.Reader.TryRead(out int n)) total += n;
    await Task.Yield();
    return total;
}`, out: "60", fixedText: "prints 60", why: "TryRead never waits: false means nothing is there now, not that it is the end. Use await foreach over ReadAllAsync().", concepts: ["channel-basics"] },
        { id: "b2", q: "Two producers send two letters each. All four should arrive.", src: C`using System.Threading.Channels;
var box = Channel.CreateUnbounded<string>();
try { await SendAsync("a"); await SendAsync("b"); }
catch (ChannelClosedException) { }
string all = "";
await foreach (string s in box.Reader.ReadAllAsync()) all += s;
Console.WriteLine(all);

async Task SendAsync(string letter)
{
    await box.Writer.WriteAsync(letter);
    await box.Writer.WriteAsync(letter);
    box.Writer.Complete();
}`, out: "aabb", fixedText: "prints aabb", why: "The first producer closes the channel for the second. Take Complete out of SendAsync and call it once, after both.", concepts: ["channel-finish"] }
      ]
    },
    flashcards: [
      ["What is a channel?", "A queue with a writer end and a reader end. The reader waits while it is empty, and the writer can say that it has finished."],
      ["What does WriteAsync do when a bounded channel is full?", "It waits for room, without blocking a thread."],
      ["What is backpressure?", "A full queue makes the fast producer slow down to the consumer's speed, so the queue cannot grow without end."],
      ["Items are still in the channel when Complete() is called. What happens to them?", "They are still read. The reader's loop ends only when the channel is closed and empty."],
      ["Three producers share a channel. Who calls Complete?", "One piece of code that waits for all three, in a finally. Never one of the producers."],
      ["Three workers read one channel. Who gets an item?", "Exactly one of them. A channel shares work out; it does not make copies."],
      ["TryRead returned false. What do you know?", "Nothing is there now. More may still come: only WaitToReadAsync returning false means the end."],
      ["How does a producer tell the reader about an error?", "writer.Complete(exception). The reader gets the items first, then the exception."],
      ["Why start the consumers before you write to a bounded channel?", "The writer waits as soon as it is full. If nobody is reading yet, it waits for ever."]
    ],
    quiz: [
      { q: "Photos arrive faster than they can be resized, all day long. What does an unbounded channel do?", opts: ["makes the sender wait", "drops the oldest photos", "grows until memory runs out", "starts more workers"], ans: 2, why: "Nothing limits it, so the backlog grows for as long as work comes in faster than it is done." },
      { q: "A consumer's `await foreach` has handled every item, but the loop never ends. What is missing?", opts: ["a call of Complete", "a second consumer", "a larger capacity", "a TryRead at the end"], ans: 0, why: "Only Complete tells the reader that nothing more will come." },
      { q: "A log screen must never slow the program down, and only new lines matter. Which mode?", opts: ["Wait", "DropWrite", "DropNewest", "DropOldest"], ans: 3, why: "The writer never waits, and it is the oldest line that makes room for the new one." },
      { q: "Four workers read numbered items from one channel. What may differ from run to run?", opts: ["how many items are read", "the order in which they finish", "whether an item is read twice", "whether an item is left over"], ans: 1, why: "Each item goes to one worker, once. How long each takes decides who finishes first." },
      { q: "You call `cts.Cancel()` while 100 items wait in the channel, and the loop uses `ReadAllAsync(cts.Token)` alone. What is likely today?", opts: ["it stops before the next item", "the channel is completed", "the 100 items still come out", "the items are thrown away"], ans: 2, why: "The token is looked at when the reader has to wait. Check it yourself at the top of the loop." }
    ]
  });
  K.add({ tasks: {
    "D2.8-clerks": { lesson: "D2.8", title: "A counter with three clerks", tier: "core", minutes: 25, concepts: ["channel-basics", "pipeline"],
      statement: ["The first line is the number of clerks. Each further line is an order: `NAME POUNDS`. Write all the orders to a channel with room for 2, and let that many workers read it.", "Each worker keeps its own count and its own total, and returns both when the channel ends.", "Print `N orders, T pounds`, and then the largest single order as `largest: NAME POUNDS`. No two orders are of the same size."],
      starter: C`using System.Threading.Channels;

int clerks = int.Parse(Console.ReadLine() ?? "1");
var orders = Channel.CreateBounded<(string Name, int Pounds)>(2);
`,
      examples: [{ stdin: "3\nAnn 20\nBo 35\nCy 5\nDee 40\nEd 12", out: "5 orders, 112 pounds\nlargest: Dee 40" }],
      hidden: [{ stdin: "1\nA 1\nB 2\nC 3\nD 4", out: "4 orders, 10 pounds\nlargest: D 4" }, { stdin: "8\nZoe 99\nYan 100", out: "2 orders, 199 pounds\nlargest: Yan 100" }],
      rules: [uses(/WriteAsync\s*\(/, "Write the orders with WriteAsync, which waits for room.", "write"), uses(/ReadAllAsync\s*\(/, "Let each clerk read with await foreach over ReadAllAsync().", "read"), uses(/WhenAll\s*\(/, "Wait for all the clerks with Task.WhenAll.", "whenall")],
      hints: ["Start the clerks first: var work = Enumerable.Range(0, clerks).Select(_ => ServeAsync(orders.Reader)).ToList();", "Then the while loop that reads lines and awaits WriteAsync((w[0], int.Parse(w[1]))). After it, orders.Writer.Complete();", "Let ServeAsync return a tuple (int Count, int Total, (string Name, int Pounds) Best), and combine with Sum and MaxBy after WhenAll."],
      answer: C`using System.Threading.Channels;

int clerks = int.Parse(Console.ReadLine() ?? "1");
var orders = Channel.CreateBounded<(string Name, int Pounds)>(2);
var work = Enumerable.Range(0, clerks).Select(_ => ServeAsync(orders.Reader)).ToList();
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    await orders.Writer.WriteAsync((w[0], int.Parse(w[1])));
}
orders.Writer.Complete();
var done = await Task.WhenAll(work);
Console.WriteLine($"{done.Sum(d => d.Count)} orders, {done.Sum(d => d.Total)} pounds");
var best = done.Select(d => d.Best).MaxBy(b => b.Pounds);
Console.WriteLine($"largest: {best.Name} {best.Pounds}");

static async Task<(int Count, int Total, (string Name, int Pounds) Best)> ServeAsync(ChannelReader<(string Name, int Pounds)> reader)
{
    int count = 0, total = 0;
    (string Name, int Pounds) best = ("", 0);
    await foreach (var order in reader.ReadAllAsync())
    {
        count++;
        total += order.Pounds;
        if (order.Pounds > best.Pounds) best = order;
    }
    return (count, total, best);
}` },
    "D2.8-shelf": { lesson: "D2.8", title: "When the shelf is full", tier: "core", minutes: 25, concepts: ["backpressure", "channel-finish"],
      statement: ["The first line is `ROOM MODE`, where the mode is one of `Wait`, `DropOldest`, `DropNewest` and `DropWrite`. Make a bounded channel of strings with that room and that `FullMode`.", "Then carry out the commands. `put X` uses `TryWrite`: print `X: in` if it says true, and `X: refused` if it says false. If an item is dropped, print `lost X` at that moment.", "`take` uses `TryRead`: print the item, or `nothing`, or `closed` if the channel has ended and is empty. `close` completes the channel and prints nothing."],
      starter: C`using System.Threading.Channels;

string[] first = (Console.ReadLine() ?? "1 Wait").Split(' ');
int room = int.Parse(first[0]);
var mode = Enum.Parse<BoundedChannelFullMode>(first[1]);

while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
}
`,
      examples: [{ stdin: "2 Wait\nput a\nput b\nput c\ntake\nclose\nput d\ntake\ntake", out: "a: in\nb: in\nc: refused\na\nd: refused\nb\nclosed" }, { stdin: "2 DropOldest\nput a\nput b\nput c\ntake\ntake\ntake", out: "a: in\nb: in\nlost a\nc: in\nb\nc\nnothing" }],
      hidden: [{ stdin: "1 DropWrite\nput x\nput y\ntake\ntake", out: "x: in\nlost y\ny: in\nx\nnothing" }, { stdin: "2 DropNewest\nput 1\nput 2\nput 3\nclose\ntake\ntake\ntake", out: "1: in\n2: in\nlost 2\n3: in\n1\n3\nclosed" }, { stdin: "3 Wait\ntake\nclose\ntake\nput z", out: "nothing\nclosed\nz: refused" }],
      rules: [uses(/new\s+BoundedChannelOptions\s*\(/, "Set the mode with new BoundedChannelOptions(room) { FullMode = mode }.", "options"), uses(/TryWrite\s*\(/, "Use TryWrite for put.", "trywrite"), uses(/TryRead\s*\(/, "Use TryRead for take.", "tryread")],
      hints: ["CreateBounded has a second parameter: a method that is told what was dropped. Channel.CreateBounded<string>(options, lost => Console.WriteLine($\"lost {lost}\"))", "The lost line is printed during TryWrite, so call TryWrite first and build the other line from its answer.", "After a failed TryRead, shelf.Reader.Completion.IsCompleted tells you whether it is closed and empty."],
      answer: C`using System.Threading.Channels;

string[] first = (Console.ReadLine() ?? "1 Wait").Split(' ');
int room = int.Parse(first[0]);
var mode = Enum.Parse<BoundedChannelFullMode>(first[1]);
var shelf = Channel.CreateBounded<string>(new BoundedChannelOptions(room) { FullMode = mode },
    lost => Console.WriteLine($"lost {lost}"));

while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    switch (w[0])
    {
        case "put":
            bool isIn = shelf.Writer.TryWrite(w[1]);
            Console.WriteLine($"{w[1]}: {(isIn ? "in" : "refused")}");
            break;
        case "take":
            if (shelf.Reader.TryRead(out string? item)) Console.WriteLine(item);
            else Console.WriteLine(shelf.Reader.Completion.IsCompleted ? "closed" : "nothing");
            break;
        case "close":
            shelf.Writer.Complete();
            break;
    }
}` },
    "D2.8-line": { lesson: "D2.8", title: "A line that stops well", tier: "stretch", minutes: 40, concepts: ["pipeline", "channel-finish"],
      statement: ["Write `RunAsync(lines)`, a pipeline of three stages joined by **two** bounded channels with room for 1. The first stage writes the lines, the second turns each into a whole number, the third adds them up.", "If a line is not a number, the second stage stops. It completes its output with `new FormatException(\"bad line X\")`, so the numbers before it still reach the third stage.", "The first stage must stop too, instead of waiting for ever for room: give it a token and cancel it. When everything has ended, return `sum S`, or `sum S, then bad line X`."],
      starter: C`using System.Threading.Channels;

var lines = new List<string>();
while (Console.ReadLine() is string line) lines.Add(line);
Console.WriteLine(await RunAsync(lines));

static async Task<string> RunAsync(List<string> lines)
{
    await Task.Yield();
    return "";
}
`,
      examples: [{ stdin: "4\n5\n6", out: "sum 15" }, { stdin: "4\n5\nsix\n7\n8\n9\n10", out: "sum 9, then bad line six" }],
      hidden: [{ stdin: "x\n1\n2\n3\n4\n5", out: "sum 0, then bad line x" }, { stdin: "1\n1\n1\n1\n1\n1\n1\n1\n1\nend", out: "sum 9, then bad line end" }, { stdin: "42", out: "sum 42" }],
      rules: [uses(/CreateBounded\s*<\s*string\s*>\s*\(\s*1\s*\)/, "Join the first two stages with a Channel.CreateBounded<string>(1).", "first"), uses(/CreateBounded\s*<\s*int\s*>\s*\(\s*1\s*\)/, "Join the last two stages with a Channel.CreateBounded<int>(1).", "second"), uses(/Complete\s*\(\s*\w+\s*\)|Complete\s*\(\s*new/, "Send the error along: Complete(e).", "error"), uses(/\.Cancel(Async)?\s*\(\s*\)/, "Stop the first stage with a CancellationTokenSource.", "cancel")],
      hints: ["Stage 1: try { foreach (…) await raw.Writer.WriteAsync(line, stop.Token); } finally { raw.Writer.Complete(); }", "Stage 2: throw the FormatException inside its loop. After the loop, Complete(); in catch (FormatException e) { stop.Cancel(); numbers.Writer.Complete(e); }", "Stage 3 is the await foreach in RunAsync, with a catch (FormatException e). Then await the other two tasks, and let the OperationCanceledException of stage 1 pass quietly."],
      answer: C`using System.Threading.Channels;

var lines = new List<string>();
while (Console.ReadLine() is string line) lines.Add(line);
Console.WriteLine(await RunAsync(lines));

static async Task<string> RunAsync(List<string> lines)
{
    using var stop = new CancellationTokenSource();
    var raw = Channel.CreateBounded<string>(1);
    var numbers = Channel.CreateBounded<int>(1);
    Task reading = ReadAsync(), parsing = ParseAsync();

    int sum = 0;
    string end = "";
    try { await foreach (int n in numbers.Reader.ReadAllAsync()) sum += n; }
    catch (FormatException e) { end = $", then {e.Message}"; }

    try { await Task.WhenAll(reading, parsing); }
    catch (OperationCanceledException) { }
    return $"sum {sum}{end}";

    async Task ReadAsync()
    {
        try { foreach (string line in lines) await raw.Writer.WriteAsync(line, stop.Token); }
        finally { raw.Writer.Complete(); }
    }

    async Task ParseAsync()
    {
        try
        {
            await foreach (string line in raw.Reader.ReadAllAsync())
            {
                if (!int.TryParse(line, out int n)) throw new FormatException($"bad line {line}");
                await numbers.Writer.WriteAsync(n);
            }
            numbers.Writer.Complete();
        }
        catch (FormatException e)
        {
            stop.Cancel();
            numbers.Writer.Complete(e);
        }
    }
}` }
  }, cards: {
    "uD28-room": { title: "Is there room?", lesson: "D2.8", concepts: ["backpressure"], kind: "predict",
      vary: function (r, n) {
        var room = 1 + r(3), first = room + 1 + r(2), take = 1 + r(room), more = 1 + r(3);
        return { prompt: "What does this print?", label: "room " + room + ": write " + first + ", take " + take + ", write " + more, params: [],
          src: "using System.Threading.Channels;\nvar box = Channel.CreateBounded<int>(" + room + ");\nfor (int i = 1; i <= " + first + "; i++) Console.Write(box.Writer.TryWrite(i) ? \"in \" : \"full \");\nfor (int i = 0; i < " + take + "; i++) box.Reader.TryRead(out _);\nfor (int i = 1; i <= " + more + "; i++) Console.Write(box.Writer.TryWrite(i) ? \"in \" : \"full \");\nConsole.WriteLine(box.Reader.Count);",
          hint: "TryWrite never waits: it is refused when all the places are taken. Each read frees one place." };
      } },
    "uD28-drop": { title: "Which ones are kept?", lesson: "D2.8", concepts: ["backpressure"], kind: "predict",
      vary: function (r, n) {
        var mode = pick(r, ["DropOldest", "DropNewest", "DropWrite"]), room = 2 + r(2), many = room + 1 + r(3), a = 1 + r(5);
        return { prompt: "What does this print?", label: many + " items, room for " + room + ", " + mode, params: [],
          src: "using System.Threading.Channels;\nvar options = new BoundedChannelOptions(" + room + ") { FullMode = BoundedChannelFullMode." + mode + " };\nvar box = Channel.CreateBounded<int>(options);\nfor (int i = " + a + "; i < " + (a + many) + "; i++) box.Writer.TryWrite(i);\nwhile (box.Reader.TryRead(out int x)) Console.Write(x + \" \");\nConsole.WriteLine();",
          hint: "DropOldest removes the first in the queue, DropNewest the last one in it, DropWrite the item that is being written." };
      } },
    "uD28-end": { title: "After Complete", lesson: "D2.8", concepts: ["channel-finish"], kind: "predict",
      vary: function (r, n) {
        var a = 1 + r(9), b = 1 + r(9), read = r(2) === 0, err = r(3) === 0;
        return { prompt: "What does this print?", label: (err ? "an error at the end" : "a quiet end") + (read ? ", one item read before" : ""), params: [],
          src: "using System.Threading.Channels;\nvar box = Channel.CreateUnbounded<int>();\nbox.Writer.TryWrite(" + a + ");\nbox.Writer.TryWrite(" + b + ");\n" + (read ? "Console.Write($\"{await box.Reader.ReadAsync()} \");\n" : "") + "box.Writer.Complete(" + (err ? "new IOException(\"cable\")" : "") + ");\nConsole.Write($\"{box.Writer.TryWrite(0)} \");\ntry\n{\n    await foreach (int x in box.Reader.ReadAllAsync()) Console.Write($\"{x} \");\n    Console.WriteLine(\"end\");\n}\ncatch (IOException e) { Console.WriteLine(e.Message); }",
          hint: "Nothing more goes in, but what is inside still comes out. An error comes after the last item." };
      } },
    "uD28-write": { title: "Producer and consumer", lesson: "D2.8", concepts: ["channel-basics"], kind: "write",
      vary: function (r, n) {
        var room = 1 + r(3), f = pick(r, [["longest word", "", function (ws) { return ws.reduce(function (a, b) { return b.length > a.length ? b : a; }); }, "string best = \"\";", "if (w.Length > best.Length) best = w;", "best"], ["number of letters in all", "", function (ws) { return String(ws.join("").length); }, "int letters = 0;", "letters += w.Length;", "letters"], ["words in capitals, joined with -", "", function (ws) { return ws.join("-").toUpperCase(); }, "var caps = new List<string>();", "caps.Add(w.ToUpper());", "string.Join(\"-\", caps)"]]);
        var texts = ["red\ngreen\nblue\nyellow", "one", "a\nbb\nccc\ndddd\ne"];
        return { prompt: "Read words, one a line, and write them to a bounded channel with room for " + room + ". A consumer that runs at the same time reads the channel to its end. Print the " + f[0] + ".",
          label: f[0] + ", room for " + room, params: [room, f[0]],
          starter: "using System.Threading.Channels;\nvar words = Channel.CreateBounded<string>(" + room + ");\n",
          cases: texts.map(function (t) { return { stdin: t, out: f[2](t.split("\n")) }; }),
          rules: [uses(/WriteAsync\s*\(/, "Write with WriteAsync, which waits for room.", "write"), uses(/\.Complete\s*\(/, "Say when nothing more comes: Complete().", "complete"), uses(/ReadAllAsync\s*\(/, "Read with await foreach over ReadAllAsync().", "read")],
          hint: "Start the consumer first and keep its task. Then write all the words, call Complete, and await the consumer.",
          answer: "using System.Threading.Channels;\nvar words = Channel.CreateBounded<string>(" + room + ");\nTask reading = ReadAsync(words.Reader);\nwhile (Console.ReadLine() is string line) await words.Writer.WriteAsync(line);\nwords.Writer.Complete();\nawait reading;\n\nstatic async Task ReadAsync(ChannelReader<string> reader)\n{\n    " + f[3] + "\n    await foreach (string w in reader.ReadAllAsync()) " + f[4] + "\n    Console.WriteLine(" + f[5] + ");\n}" };
      } },
    "uD28-stage": { title: "The middle stage", lesson: "D2.8", concepts: ["pipeline"], kind: "write",
      vary: function (r, n) {
        var k = 2 + r(4), f = pick(r, [["passes on only the numbers above " + k * 5, "if (n > " + k * 5 + ") await output.WriteAsync(n);", function (x) { return x > k * 5 ? [x] : []; }], ["multiplies each number by " + k, "await output.WriteAsync(n * " + k + ");", function (x) { return [x * k]; }], ["passes on each number, followed by the number plus " + k, "{ await output.WriteAsync(n); await output.WriteAsync(n + " + k + "); }", function (x) { return [x, x + k]; }]]);
        var main = "using System.Threading.Channels;\nvar input = Channel.CreateBounded<int>(1);\nvar result = Channel.CreateBounded<int>(1);\nint[] numbers = (Console.ReadLine() ?? \"\").Split(' ').Select(int.Parse).ToArray();\nTask first = Task.Run(async () =>\n{\n    foreach (int n in numbers) await input.Writer.WriteAsync(n);\n    input.Writer.Complete();\n});\nTask middle = StageAsync(input.Reader, result.Writer);\nawait foreach (int n in result.Reader.ReadAllAsync()) Console.Write(n + \" \");\nawait Task.WhenAll(first, middle);\nConsole.WriteLine(\"end\");\n\nstatic async Task StageAsync(ChannelReader<int> input, ChannelWriter<int> output)\n{\n";
        var cases = [[3, 30, 12, 26], [1], [40, 8, 41, 9, 42]];
        return { prompt: "Write `StageAsync(input, output)`, the middle stage of a pipeline. It " + f[0] + ". The end of its input must become the end of its output.", label: "it " + f[0], params: [f[0]],
          starter: main + "    await foreach (int n in input.ReadAllAsync()) { }\n    output.Complete();\n}\n",
          cases: cases.map(function (c) { return { stdin: c.join(" "), out: [].concat.apply([], c.map(f[2])).concat("end").join(" ") }; }),
          rules: [uses(/output\.(Try)?Complete\s*\(/, "Close your own output when the input has ended.", "complete")],
          hint: "await foreach over input.ReadAllAsync(), WriteAsync to output, and output.Complete() after the loop.",
          answer: main + "    await foreach (int n in input.ReadAllAsync())\n        " + f[1] + "\n    output.Complete();\n}" };
      } }
  } });

})();

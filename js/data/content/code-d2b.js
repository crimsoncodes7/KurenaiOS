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

})();

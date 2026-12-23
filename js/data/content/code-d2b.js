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
      statement: ["The first line is a limit in seconds. Each further line is a job: `NAME NEEDS LEAVES`. It needs that many seconds; `LEAVES` is the second at which the user stops it, or 0 for never.", "The loop that moves the clock is written for you. Write `TryAsync`, which waits `needs` seconds on the given clock with `Task.Delay`, under the user's token **and** the limit. Make the limit with `new CancellationTokenSource(time, clock)`, and join it to the user's token with `CreateLinkedTokenSource`.", "It returns `done`, `timed out` or `stopped`. No exception leaves it."],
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
      rules: [uses(/new\s*(CancellationTokenSource)?\s*\([^;]*,\s*clock\s*\)/, "Make the limit with new CancellationTokenSource(time, clock).", "limit"), uses(/CreateLinkedTokenSource\s*\(/, "Join the user's token and the limit with CreateLinkedTokenSource.", "linked"), uses(/Task\.Delay\s*\([^;]*,\s*clock\s*,/, "Wait with Task.Delay(time, clock, token).", "delay")],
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
      statement: ["A `Doorbell` has only an event. Write `RingAsync(bell, token)`: its task finishes at the next ring, or is cancelled when the token is. Build it from a `TaskCompletionSource` and `token.Register`.", "Each line is a command. `wait NAME` starts a wait, `press` rings the bell, `leave NAME` cancels that person's token. The commands are carried out for you.", "However a wait ends, it must take its handler off the event. The last line shows how many handlers are left."],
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
        return { prompt: "Write `NextAsync(source, token)`: a task that finishes with the next " + f[3] + " from the event `" + f[1] + "`, or is cancelled when the token is. Build it from a `TaskCompletionSource` and a callback on the token. The rest is written.", label: "the next " + f[3] + ", or a cancel", params: [f[0]],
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
        "`AddOrUpdate(key, first, change)`: a new key gets `first`; an old one gets what `change` makes of its key and value. If another thread was quicker, `change` runs again, so it must do nothing but work out the value.",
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
        "So the lambda makes only a `Lazy` (D2.4), which is cheap. One `Lazy` is kept, everybody gets that one, and its `Value` is made once.",
        "If the load throws, the `Lazy` keeps the exception and gives it to all who come later. The task *Load it once* deals with that."
      ] },
      page("Under the hood"),
      { ul: [
        "An `Interlocked` call becomes one special instruction, or a short loop of them. No other core can change that piece of memory in the middle of it.",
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
        { id: "f1", q: "Each customer needs a ticket number of their own. Fill the gap.", src: C`int last = 0;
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
      ["GetOrAdd's lambda is slow or has side effects. What do you store instead?", "A Lazy<T>. The lambda may run more than once, but only one Lazy is kept, and its value is made once."]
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
      statement: ["`board.Best` holds the best score, and other players change it while you work. Write `Raise(board, score)`: it raises `Best` to `score` if that is higher, and never lowers it.", "Between your look at `Best` and your swap, call `board.Others()` once. It lets the other players move, as they would on a real computer. Swap with `Interlocked.CompareExchange(ref board.Best, …)`.", "Return how many times you looked, and whether your score went in. If the score is not higher than what you saw, stop: it is no record. The first input line lists the others' scores, in the order they come; each further line is `NAME SCORE`."],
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
      statement: ["The first line is the number of pans, the second the dishes. Write `CookAllAsync(kitchen, pans, dishes)`. It starts all the dishes, but never has more than `pans` of them inside `kitchen.CookAsync` at once. Limit them with a `SemaphoreSlim`, and wait for them all with `Task.WhenAll`.", "`CookAsync` returns the finished dish. It throws `InvalidOperationException` for a dish that burns, and `CookAllAsync` then answers `burnt` for that dish. Its pan must be free again: give it back in a `finally`.", "Return the answers in the order of the dishes. The fire is lit only after `CookAllAsync` has given back its task, so call your method for each dish directly, without `Task.Run`. The first line of the output shows how many dishes had got a pan by then."],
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
      statement: ["Write `Cache.GetAsync(key)`. The first time a key is asked for it calls `load(key)`. Everybody who asks while that load is still running gets the **same** load, and so does everybody after it.", "A load that fails must not stay in the cache: all who waited for it see the exception, and the next call loads again. Find or add the load with `GetOrAdd`, and take a failed one out with `TryRemove`.", "Each line of input is a group of keys that are asked for at the same moment. A key that begins with `!` fails the first time. The printing is done for you."],
      starter: C`using System.Collections.Concurrent;

var failed = new HashSet<string>();
var open = new TaskCompletionSource();
var cache = new Cache(async key =>
{
    Console.WriteLine($"  loading {key}");
    await open.Task;
    if (key.StartsWith('!') && failed.Add(key)) throw new InvalidOperationException(key);
    return key.ToUpper();
});
while (Console.ReadLine() is string line)
{
    open = new TaskCompletionSource();
    var asked = line.Split(' ').Select(cache.GetAsync).ToList();
    open.SetResult();                       // now the loads may finish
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
      rules: [uses(/GetOrAdd\s*\(/, "Find or add the load with GetOrAdd.", "getoradd"), uses(/new\s+Lazy\s*<|=>\s*new\s*\(/, "Store a Lazy<Task<string>>, so that a load that loses the race never starts.", "lazy"), uses(/TryRemove\s*\(/, "Take a failed load out with TryRemove.", "remove")],
      hints: ["var entry = loads.GetOrAdd(key, k => new Lazy<Task<string>>(() => load(k))); entry.Value starts the load, once.", "try { return await entry.Value; } catch { … throw; }", "In the catch remove only your own entry, not a newer one: loads.TryRemove(new KeyValuePair<string, Lazy<Task<string>>>(key, entry));"],
      answer: C`using System.Collections.Concurrent;

var failed = new HashSet<string>();
var open = new TaskCompletionSource();
var cache = new Cache(async key =>
{
    Console.WriteLine($"  loading {key}");
    await open.Task;
    if (key.StartsWith('!') && failed.Add(key)) throw new InvalidOperationException(key);
    return key.ToUpper();
});
while (Console.ReadLine() is string line)
{
    open = new TaskCompletionSource();
    var asked = line.Split(' ').Select(cache.GetAsync).ToList();
    open.SetResult();                       // now the loads may finish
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
        return { prompt: "Each line of input is a list of words. Start one `Task.Run` for each line, and count all the words by their " + f[0] + " in one `ConcurrentDictionary<string, int>`, with one call for each word. Print `KEY COUNT` for each key, sorted by the key.",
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
        "With several workers the items are **taken** in order but may **finish** in any order. If the order matters, send a number along and sort at the end."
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
        "`await foreach` throws your exception as it is. `ReadAsync` wraps it in a `ChannelClosedException`.",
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
        ["ChannelClosedException", "a write after `Complete`, a second `Complete`, or `ReadAsync` when nothing more will come", "Pitfalls"],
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
      statement: ["The first line is the number of clerks. Each further line is an order: `NAME POUNDS`. Write all the orders with `WriteAsync` to a channel with room for 2, and let one worker for each clerk read it with `await foreach` over `ReadAllAsync()`.", "Each worker keeps its own count and its own total, and returns both when the channel ends. Wait for them all with `Task.WhenAll`.", "Print `N orders, T pounds`, and then the largest single order as `largest: NAME POUNDS`. No two orders are of the same size."],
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
      rules: [uses(/new\s+BoundedChannelOptions\s*\(|new\s*\(\s*room\s*\)/, "Set the mode with new BoundedChannelOptions(room) { FullMode = mode }.", "options"), uses(/TryWrite\s*\(/, "Use TryWrite for put.", "trywrite"), uses(/TryRead\s*\(/, "Use TryRead for take.", "tryread")],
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
      rules: [uses(/CreateBounded\s*<\s*string\s*>\s*\(\s*(1\s*\)|new\b)/, "Join the first two stages with a Channel.CreateBounded<string>(1).", "first"), uses(/CreateBounded\s*<\s*int\s*>\s*\(\s*(1\s*\)|new\b)/, "Join the last two stages with a Channel.CreateBounded<int>(1).", "second"), uses(/Complete\s*\(\s*\w+\s*\)|Complete\s*\(\s*new/, "Send the error along: Complete(e).", "error"), uses(/\.Cancel(Async)?\s*\(\s*\)/, "Stop the first stage with a CancellationTokenSource.", "cancel")],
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
        return { prompt: "Read words, one a line, and write them to a bounded channel with room for " + room + ". A consumer that runs at the same time reads the channel to its end with `await foreach`. Print the " + f[0] + ".",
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

  /* ================================================================
     D2.9 Parallel, PLINQ and what they cost
     (Parallel and PLINQ are not in the app's runtime: their code is in
     {code} blocks from real runs, made to print the same every time)
     ================================================================ */
  K.add({ concepts: {
    "parallel-split": { name: "Split, own totals, combine", lesson: "D2.9", about: "each worker keeps its own result; they are joined once, at the end" },
    "foreach-async": { name: "Parallel.ForEachAsync", lesson: "D2.9", about: "a few workers take the next item each time they are free, and may await" },
    "keep-order": { name: "Order in parallel", lesson: "D2.9", about: "work finishes in any order: carry the index, or ask PLINQ for AsOrdered" },
    "amdahl": { name: "When it pays", lesson: "D2.9", about: "the part that cannot be split, and the cost of handing out, limit the speed-up" }
  } });
  lesson("D2.9", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "D2.1 split a list into equal parts by hand, one `Task.Run` for each. That works when all items cost the same. Often they do not."
      ] },
      run("problem", "eight photos, two workers, two ways to share them out", C`int[] seconds = { 9, 8, 7, 1, 1, 1, 1, 1 };       // the first three are large
Console.WriteLine($"one worker:         {seconds.Sum()} s");
Console.WriteLine($"half the list each: {Math.Max(seconds[..4].Sum(), seconds[4..].Sum())} s");

int[] busyUntil = new int[2];
foreach (int s in seconds)
{
    int free = busyUntil[0] <= busyUntil[1] ? 0 : 1;      // whoever is free first
    busyUntil[free] += s;                                 // takes the next one
}
Console.WriteLine($"take the next one:  {busyUntil.Max()} s");`),
      { ul: [
        "With fixed halves the second worker is done after 4 seconds and then watches the first.",
        "**Taking the next one** keeps both busy almost to the end. .NET has loops that share out work for you: `Parallel` and PLINQ.",
        "They answer *how*. The harder question is **whether**: splitting has a cost, and some work gets slower."
      ] },
      page("Core idea"),
      { callout: { t: "def", h: "Split, own totals, combine", body: ["Each worker works on its own items and keeps **its own** result. The results are joined once, at the end. While they work, the workers share nothing that anybody writes."] } },
      run("core", "100,000 additions: into one shared total, or into four own ones", C`int[] steps = Enumerable.Range(1, 100_000).Select(i => i % 10).ToArray();
int parts = 4;

long shared = 0;
long sharedWrites = 0;
await Task.WhenAll(Enumerable.Range(0, parts).Select(p => Task.Run(() =>
{
    for (int i = steps.Length * p / parts; i < steps.Length * (p + 1) / parts; i++)
    {
        Interlocked.Add(ref shared, steps[i]);          // everybody, every time
        Interlocked.Increment(ref sharedWrites);
    }
})));
Console.WriteLine($"shared: {shared}, {sharedWrites} writes to one variable");

long[] own = await Task.WhenAll(Enumerable.Range(0, parts).Select(p => Task.Run(() =>
{
    long mine = 0;
    for (int i = steps.Length * p / parts; i < steps.Length * (p + 1) / parts; i++) mine += steps[i];
    return mine;
})));
Console.WriteLine($"own:    {own.Sum()}, {own.Length} results joined");`),
      { ul: [
        "Both are right. But in the first the workers fight over one variable 100,000 times (D2.7).",
        "In the second each has a local variable, and nobody waits for anybody."
      ] },
      { h: "The same with Parallel.For" },
      { ul: [ "The C# in this app has no `Parallel` and no PLINQ, since it has only one thread. The blocks that use them were run on a computer." ] },
      cs("a loop that shares itself out", C`int[] marks = [71, 64, 88, 59, 93, 47];
int total = 0;
Parallel.For(0, marks.Length,
    () => 0,                                      // a new worker: its own total
    (i, _, mine) => mine + marks[i],              // one item: the new own total
    mine => Interlocked.Add(ref total, mine));    // a worker ends: join it in
Console.WriteLine($"total {total}");`),
      txt("its output", C`total 422`),
      { ul: [
        "`Parallel.For(from, to, body)` runs the body for each number, on several pool threads, and **returns when all are done**. It has no `await`: the thread that calls it works too.",
        "The shorter form, `Parallel.For(0, n, i => …)`, fits a body that writes only to its own place, such as `result[i] = f(i)`."
      ] },
      page("Rules"),
      { table: { head: ["Call", "For", "Worth knowing"], rows: [
        ["`Parallel.For(a, b, i => …)`", "a range of numbers, work for the processor", "blocks until all are done; `b` is not included"],
        ["`Parallel.ForEach(items, x => …)`", "a sequence, work for the processor", "the same"],
        ["`await Parallel.ForEachAsync(items, async (x, token) => …)`", "items that need an `await`", "at most one for each core, unless you set a limit"],
        ["`items.AsParallel()…`", "a LINQ query over much data", "PLINQ; the order is lost"]
      ] } },
      { ul: [
        "**No order.** Item 5 may run before item 2, and twice the program runs in two orders.",
        "**No sharing.** The body may read shared data, and write only to a place of its own.",
        "`ParallelOptions` holds `MaxDegreeOfParallelism` (at most so many at once) and a `CancellationToken`.",
        "If a body throws, the loop stops as soon as it can, but a few more items may still be started. Then `For`, `ForEach` and PLINQ throw an **`AggregateException`**, with the real ones in `InnerExceptions`. An `await` on `ForEachAsync` throws the first real one."
      ] },
      cs("errors, and a stop half way", C`try { Parallel.For(0, 4, i => { if (i == 2) throw new InvalidOperationException($"tile {i}"); }); }
catch (AggregateException e) { Console.WriteLine($"{e.GetType().Name}: {e.InnerException!.Message}"); }

using var cts = new CancellationTokenSource();
var options = new ParallelOptions { MaxDegreeOfParallelism = 4, CancellationToken = cts.Token };
int started = 0;
try
{
    await Parallel.ForEachAsync(Enumerable.Range(1, 1000), options, async (page, token) =>
    {
        if (Interlocked.Increment(ref started) == 20) cts.Cancel();
        await Task.Yield();
    });
}
catch (OperationCanceledException) { Console.WriteLine($"stopped before the end: {started < 1000}"); }`),
      txt("its output", C`AggregateException: tile 2
stopped before the end: True`),
      { h: "What may be split" },
      run("rules", "joining works only if the grouping does not matter", C`int[] xs = { 40, 6, 3, 10, 2, 5 };
Console.WriteLine($"sum:        {xs.Sum()} = {xs[..3].Sum() + xs[3..].Sum()}");
Console.WriteLine($"largest:    {xs.Max()} = {Math.Max(xs[..3].Max(), xs[3..].Max())}");
Console.WriteLine($"difference: {xs.Aggregate((a, b) => a - b)}, but {xs[..3].Aggregate((a, b) => a - b) - xs[3..].Aggregate((a, b) => a - b)}");`),
      { ul: [
        "Sums, counts, products, minimum, maximum, joining sets: any grouping gives the same answer.",
        "Subtraction does not. Nor does anything where item 5 needs the result of item 4, such as a running balance."
      ] },
      page("Variations"),
      { h: "Results that are more than a number" },
      run("merge", "each part counts into a dictionary of its own", C`string[] lines = { "to be or not to be", "to do is to be", "be do be do" };

Dictionary<string, int>[] parts = await Task.WhenAll(lines.Select(line => Task.Run(() =>
{
    var mine = new Dictionary<string, int>();
    foreach (string w in line.Split(' ')) mine[w] = mine.GetValueOrDefault(w) + 1;
    return mine;
})));

var all = new Dictionary<string, int>();
foreach (var part in parts)
    foreach (var (word, n) in part) all[word] = all.GetValueOrDefault(word) + n;
Console.WriteLine(string.Join(", ", all.OrderByDescending(p => p.Value).ThenBy(p => p.Key).Select(p => $"{p.Key} {p.Value}")));`),
      { ul: [
        "Plain dictionaries, no lock: each is touched by one task until it is finished.",
        "This is **map and reduce**: work out a part result for each piece (map), then join them (reduce). Big data systems do the same over many computers."
      ] },
      { h: "Items that wait: at most N at once" },
      cs("ForEachAsync with a limit", C`int inside = 0;
bool tooMany = false;
var options = new ParallelOptions { MaxDegreeOfParallelism = 3 };
await Parallel.ForEachAsync(Enumerable.Range(1, 50), options, async (page, token) =>
{
    if (Interlocked.Increment(ref inside) > 3) tooMany = true;
    await Task.Delay(1, token);                 // a download
    Interlocked.Decrement(ref inside);
});
Console.WriteLine($"more than 3 at once: {tooMany}");`),
      txt("its output", C`more than 3 at once: False`),
      { ul: [
        "Compare D2.7: `Task.WhenAll` with a semaphore starts all 50 tasks, and 47 of them wait. `ForEachAsync` has 3 workers, and each takes the next page when it is free. With a million items that matters.",
        "Pass the `token` on: it is cancelled when another item fails."
      ] },
      run("pull", "how the workers take items, step by step", C`var pages = new Queue<int>([1, 2, 3, 4]);
Run("ABAABABB", Worker(), Worker());

IEnumerator<string> Worker()
{
    while (pages.TryDequeue(out int page))
    {
        yield return $"starts page {page}";
        yield return $"finishes page {page}";
    }
}

${RUN}`),
      { h: "PLINQ: a query on all cores" },
      cs("the same LINQ, with AsParallel in front", C`string[] words = ["pear", "fig", "banana", "plum", "kiwi", "apple"];
Console.WriteLine(words.AsParallel().Count(w => w.Length == 4));

var kept = words.AsParallel().AsOrdered().Where(w => w.Length > 3).Select(w => w.ToUpper());
Console.WriteLine(string.Join(" ", kept));`),
      txt("its output", C`3
PEAR BANANA PLUM KIWI APPLE`),
      { ul: [
        "After `AsParallel()` the operators are parallel ones. Without `AsOrdered()` the second line could come out in any order.",
        "Keeping the order costs something: finished results have to wait for earlier ones. Ask for it only if you need it.",
        "PLINQ may decide that a query is not worth splitting, and run it on one thread."
      ] },
      { h: "Your own order" },
      run("order", "three workers finish as they like; the index puts it right", C`string[] words = { "one", "two", "three" };
var done = new List<(int At, string Text)>();
Run("CAB", Shout(0), Shout(1), Shout(2));

Console.WriteLine("as they finished: " + string.Join(" ", done.Select(d => d.Text)));
Console.WriteLine("in order:         " + string.Join(" ", done.OrderBy(d => d.At).Select(d => d.Text)));

IEnumerator<string> Shout(int at)
{
    done.Add((at, words[at].ToUpper()));
    yield return $"finishes {words[at]}";
}

${RUN}`),
      { ul: [ "Send the **index** along with each result and sort at the end. Or write to `results[i]`: an array has a place of its own for each item. `Task.WhenAll` keeps the order for you." ] },
      page("Under the hood"),
      { h: "The part that cannot be split" },
      run("amdahl", "ten seconds of work; first 1 s, then 5 s of it cannot be split", C`foreach (double serial in new[] { 1.0, 5.0 })
{
    Console.Write($"{serial} s alone: ");
    foreach (int cores in new[] { 1, 2, 4, 8, 1000 })
    {
        double time = serial + (10 - serial) / cores;
        Console.Write($"  {cores} -> x{10 / time:F2}");
    }
    Console.WriteLine();
}`),
      { ul: [
        "Reading the file, joining the results, a lock: while one worker does that, the others wait. That is the **serial** part.",
        "**Amdahl's law:** with `cores` workers the time is `serial + rest / cores`. However many you have, it never gets below `serial`.",
        "1 second in 10 is serial: never more than 10 times as fast. 5 in 10: never more than twice."
      ] },
      { h: "Handing out costs too" },
      run("chunks", "10,000 items of 1 unit each; every hand-out costs 20 units; 4 workers", C`foreach (int chunk in new[] { 1, 10, 100, 1000, 5000 })
{
    int chunks = 10_000 / chunk;
    int rounds = (chunks + 3) / 4;                 // 4 workers, rounded up
    Console.WriteLine($"chunks of {chunk,4}: {rounds * (chunk + 20),6} units");
}
Console.WriteLine($"one worker, no hand-outs: {10_000} units");`),
      { ul: [
        "One item at a time: the workers mostly queue for work, and it takes five times as long as **not** splitting.",
        "Pieces that are too large leave workers without any. The best size lies between.",
        "`Parallel` and PLINQ hand out ranges or growing chunks, so you seldom choose. But if your body is tiny, no choice helps."
      ] },
      { h: "Measured" },
      { table: { head: ["One busy laptop, 10 cores, five runs each", "Plain loop", "`Parallel.For`"], rows: [
        ["count the primes below 3,000,000", "1.3 to 1.7 s", "0.13 to 0.25 s"],
        ["fill an array of 1,000 numbers, 1,000 times over", "under 1 ms", "0.36 to 0.95 s"]
      ] } },
      { ul: [
        "The first body does real work. The second does one multiplication, and the hand-outs cost far more than the work.",
        "The numbers vary from run to run and will be different on your machine. The two directions will not be."
      ] },
      page("Pitfalls"),
      { h: "A ref cannot go into a lambda — CS1628" },
      run("pit-ref", "a helper that wants to add to its caller's total", C`int total = 0;
await AddAsync(ref total, new[] { 1, 2, 3 });
Console.WriteLine(total);

static Task AddAsync(ref int total, int[] part) => Task.Run(() => total += part.Sum());`),
      "The lambda may run after the method has returned, when the caller's variable could be gone. So it may not hold a `ref`. **Return** the part's sum as a `Task<int>` and add the results up.",
      { h: "More parts than items" },
      run("pit-empty", "three marks for four workers", C`int[] marks = { 71, 64, 88 };
int parts = 4;
int[] best = await Task.WhenAll(Enumerable.Range(0, parts).Select(p =>
    Task.Run(() => marks[(marks.Length * p / parts)..(marks.Length * (p + 1) / parts)].Max())));
Console.WriteLine(best.Max());`),
      "One part is empty, and `Max()` of nothing throws `InvalidOperationException`. Use `Math.Min(parts, marks.Length)` parts, or `DefaultIfEmpty(int.MinValue)`.",
      { h: "The average of averages" },
      run("pit-average", "one part has one item, the other three", C`double[] marks = { 100, 40, 40, 40 };
double first = marks[..1].Average(), second = marks[1..].Average();
Console.WriteLine($"average of the averages: {(first + second) / 2}");
Console.WriteLine($"the real average:        {marks.Average()}");`),
      "Let each part return what **can** be joined, a sum **and** a count, and divide once at the end.",
      { h: "The last digits of a double" },
      run("pit-double", "the same numbers, added up in 1, 2, 4 and 8 parts", C`double[] xs = Enumerable.Range(1, 1000).Select(i => 1.0 / i).ToArray();
foreach (int parts in new[] { 1, 2, 4, 8 })
{
    double sum = 0;
    for (int p = 0; p < parts; p++) sum += xs[(xs.Length * p / parts)..(xs.Length * (p + 1) / parts)].Sum();
    Console.WriteLine($"{parts}: {sum:R}");
}`),
      "Every addition of doubles is rounded, so the **grouping** changes the last digits. A parallel sum can differ from run to run. Compare with a tolerance, or use `decimal` or whole numbers.",
      { h: "An async lambda in Parallel.ForEach" },
      cs("the loop is over, and nothing has been saved", C`int saved = 0;
Parallel.ForEach(new[] { 1, 2, 3 }, async photo =>
{
    await Task.Delay(100);
    Interlocked.Increment(ref saved);
});
Console.WriteLine($"saved: {saved}");`),
      txt("its output", C`saved: 0`),
      "`Parallel.ForEach` takes an `Action`, so the lambda becomes `async void` (11.8): the loop does not wait for it and never sees its errors. For work that awaits, use `Parallel.ForEachAsync`.",
      { h: "Adding to a List from the body" },
      "`List<T>.Add` is not safe with several threads (D2.3): items get lost, or it throws, on some runs only. Write to `results[i]`, or return the results from PLINQ.",
      page("Choosing"),
      { table: { head: ["The work", "Use"], rows: [
        ["waits for the network, for many items", "`Parallel.ForEachAsync` with a limit"],
        ["waits, for a handful of items", "`Task.WhenAll` (11.6)"],
        ["keeps the processor busy, item by item", "`Parallel.For` or `ForEach`"],
        ["a LINQ query over much data in memory", "`AsParallel()`, after measuring"],
        ["keeps arriving while you work", "a channel and workers (D2.8)"],
        ["is over in a few milliseconds", "a plain loop"],
        ["each step needs the one before it", "a plain loop, or another algorithm"],
        ["inside a web server's request", "a plain loop: the other cores are busy with other requests"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** D2.1 parts and the pool; D2.7 why shared counters are slow; 9.5 `Aggregate`, a fold; 12.5 merge sort, whose halves can be sorted in parallel.",
        "**Next:** D2.10 values that arrive one at a time; the project, which limits its workers and has a race for you to find.",
        "**AQA:** 4.7.3.7 more cores help only if the work can be split; 4.11.1 Big Data is processed on many machines, and functions without side effects make that possible."
      ] },
      page("Good practice"),
      { ul: [
        "Write the plain loop first, and measure it. Often a better algorithm (12.1) gains more than ten cores.",
        "Split the **outer** loop. The inner one is too small.",
        "Measure in a Release build, several times, with data of a real size. Keep the parallel version only if it wins clearly.",
        "Never touch the user interface from a parallel body: that belongs to its one thread (D2.2)."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Letters in parts*, *Is it worth it?* and *Your own ForEachAsync*." ] },
      page("Quick reference"),
      run("qr", "a sum and a count from each part, joined once", C`int[] ages = { 16, 17, 16, 18, 17, 40 };
int parts = Math.Min(4, ages.Length);

var results = await Task.WhenAll(Enumerable.Range(0, parts).Select(p => Task.Run(() =>
{
    int[] mine = ages[(ages.Length * p / parts)..(ages.Length * (p + 1) / parts)];
    return (Sum: mine.Sum(), Count: mine.Length);
})));
Console.WriteLine($"average {(double)results.Sum(r => r.Sum) / results.Sum(r => r.Count):F2}");`),
      { ul: [
        "`Parallel.For(0, n, i => result[i] = f(i))`: work for the processor.",
        "`await Parallel.ForEachAsync(items, options, async (x, token) => …)`: work that waits.",
        "`items.AsParallel().AsOrdered()`: PLINQ that keeps the order.",
        "Own totals, joined once. No shared list, no shared counter in the body.",
        "Time = serial part + rest / cores + the cost of handing out."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS1628", "a `ref` parameter inside a lambda", "Pitfalls"],
        ["AggregateException", "one or more bodies threw; look in `InnerExceptions`", "Rules"],
        ["InvalidOperationException", "`Max()` or `Average()` of an empty part", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`int[] cost = { 6, 1, 1, 4, 2 };
int[] busy = new int[2];
foreach (int c in cost)
{
    int w = busy[0] <= busy[1] ? 0 : 1;
    busy[w] += c;
    Console.Write((char)('A' + w));
}
Console.WriteLine($" {busy.Max()}");`, why: "A takes the 6. B is free first after that and takes 1, 1 and 4: it is then at 6 too, so A takes the last one.", concepts: ["foreach-async"] },
        { id: "p2", src: C`double serial = 2, split = 12;
foreach (int cores in new[] { 1, 3, 6 }) Console.Write(serial + split / cores + " ");
Console.WriteLine((serial + split) / serial);`, why: "2 + 12, 2 + 4, 2 + 2. With endless cores only the 2 would be left: 14 / 2 = 7 times as fast at the very most.", concepts: ["amdahl"] },
        { id: "p3", src: C`var results = new List<(int At, char Letter)> { (2, 'G'), (0, 'D'), (1, 'O') };
Console.Write(string.Concat(results.Select(r => r.Letter)) + " ");
Console.WriteLine(string.Concat(results.OrderBy(r => r.At).Select(r => r.Letter)));`, why: "The list holds them as they finished. Sorted by the index they carry, they are back in order.", concepts: ["keep-order"] }
      ],
      fill: [
        { id: "f1", q: "Three workers share a queue. Fill the gap so that each takes the next job until none is left.", src: C`using System.Collections.Concurrent;
var jobs = new ConcurrentQueue<int>(Enumerable.Range(1, 10));
int[] sums = await Task.WhenAll(Enumerable.Range(0, 3).Select(_ => WorkAsync()));
Console.WriteLine(sums.Sum());

async Task<int> WorkAsync()
{
    int sum = 0;
    while (jobs.@@(out int job)) { await Task.Yield(); sum += job; }
    return sum;
}`, out: "55", answer: "TryDequeue", concepts: ["foreach-async"] },
        { id: "f2", q: "Each part returns the shortest word it has. Fill the gap to join them.", src: C`string[][] parts = { new[] { "plum", "fig" }, new[] { "banana", "ox" }, new[] { "kiwi" } };
string[] best = await Task.WhenAll(parts.Select(p => Task.Run(() => p.MinBy(w => w.Length)!)));
Console.WriteLine(best.@@(w => w.Length));`, out: "ox", answer: "MinBy", concepts: ["parallel-split"] }
      ],
      bug: [
        { id: "b1", q: "The average of the five marks is 60.", src: C`double[] marks = { 80, 70, 60, 50, 40 };
double[] parts = await Task.WhenAll(
    Task.Run(() => marks[..2].Average()),
    Task.Run(() => marks[2..].Average()));
Console.WriteLine($"{parts.Average():F1}");`, out: "60.0", fixedText: "prints 60.0", why: "The parts have different lengths, so their averages must not be averaged. Return each sum, add them and divide by marks.Length.", concepts: ["parallel-split"] },
        { id: "b2", q: "The letters should come out in the order of the word, whoever finishes first.", src: C`string word = "cab";
var done = new List<(int At, char Letter)>();
Run("BCA", Work(0), Work(1), Work(2));
Console.WriteLine(string.Concat(done.Select(d => d.Letter)));

IEnumerator<string> Work(int at)
{
    done.Add((at, char.ToUpper(word[at])));
    yield return "done";
}

${RUN}`, out: "B: done\nC: done\nA: done\nCAB", fixedText: "the last line is CAB", why: "The list is in finishing order. Each result carries its index: sort by d.At before you join them.", concepts: ["keep-order"] }
      ]
    },
    flashcards: [
      ["What are the three steps of a safe parallel loop?", "Split the items, let each worker keep its own result, and combine the results once at the end."],
      ["Why keep an own total for each worker instead of one Interlocked counter?", "A counter that all cores change must travel between them at every step. Own totals touch nothing shared."],
      ["Parallel.ForEach or Parallel.ForEachAsync for downloads?", "ForEachAsync: its workers wait without a thread. Parallel.ForEach would not wait for an async body at all."],
      ["What limits how many items run at once in a Parallel loop?", "MaxDegreeOfParallelism in ParallelOptions."],
      ["What does AsParallel() do to the order of a query's results?", "It is lost, unless you add AsOrdered(), which costs some time."],
      ["State Amdahl's law in words.", "The time never gets below the part that cannot be split, however many cores you add."],
      ["10% of a job cannot be split. What is the most you can gain?", "10 times as fast, even with endless cores."],
      ["Why can a parallel loop be slower than a plain one?", "Handing out the items costs more than the work, when each item is tiny."],
      ["Which exception leaves Parallel.For when a body throws?", "An AggregateException. The real ones are in its InnerExceptions."]
    ],
    quiz: [
      { q: "The body of a `Parallel.For` does `list.Add(i * i)`. What is wrong?", opts: ["the squares are worked out twice", "List is not safe with several threads", "the loop needs an await in front", "i is shared by all the workers"], ans: 1, why: "Two threads can add at the same moment, and items get lost. Write to results[i] instead." },
      { q: "A job takes 20 s, of which 4 s cannot be split. What is the shortest time with 8 cores?", opts: ["2.5 s", "4 s", "6 s", "8 s"], ans: 2, why: "4 s stay as they are, and the other 16 s divided by 8 take 2 s more." },
      { q: "Which of these can safely be worked out in parts and joined?", opts: ["a running bank balance", "the average of the parts' averages", "each number minus all before it", "the largest number"], ans: 3, why: "The largest of the parts' largest is the largest of all, however the items are grouped." },
      { q: "Two hundred web pages, at most six at a time. What is the plainest way?", opts: ["Parallel.ForEachAsync, limit 6", "Parallel.For with six threads", "200 tasks in one Task.WhenAll", "six threads that call .Result"], ans: 0, why: "It has workers that await, and starts the next page as soon as one is finished." },
      { q: "Adding up a million doubles in parallel gives a slightly different last digit now and then. Why?", opts: ["an update was lost", "the parts were joined in another grouping", "two workers added one item twice", "PLINQ rounds to fewer digits"], ans: 1, why: "Each addition of doubles is rounded, so a different grouping rounds differently." }
    ]
  });
  K.add({ tasks: {
    "D2.9-letters": { lesson: "D2.9", title: "Letters in parts", tier: "core", minutes: 25, concepts: ["parallel-split"],
      statement: ["Count the letters of a text in parts. Read lines until the end, and give each line to its own `Task.Run`. It returns a dictionary of its own with the count of every letter, in lower case. Skip everything that is not a letter.", "Wait for all the tasks with `Task.WhenAll`, and only then join the dictionaries. Use no lock, no `Interlocked` and no concurrent collection: nothing is shared while they work.", "Print the three commonest letters as `LETTER COUNT`, the commonest first. If two are equal, the earlier letter of the alphabet goes first."],
      starter: C`var lines = new List<string>();
while (Console.ReadLine() is string line) lines.Add(line);
`,
      examples: [{ stdin: "Banana bread\nand a bun", out: "a 6\nn 4\nb 3" }],
      hidden: [{ stdin: "zzz\n\nyy x!", out: "z 3\ny 2\nx 1" }, { stdin: "C, c; B b - A a", out: "a 2\nb 2\nc 2" }],
      rules: [uses(/Task\.Run\s*\(/, "Give each line to a Task.Run.", "run"), uses(/WhenAll\s*\(/, "Wait for all the parts with Task.WhenAll.", "whenall"), noUse(/\block\s*\(|Interlocked|Concurrent(Dictionary|Bag|Queue)/, "Nothing needs protecting here: let each task fill a dictionary of its own.", "shared")],
      hints: ["var parts = await Task.WhenAll(lines.Select(l => Task.Run(() => Count(l)))); with static Dictionary<char, int> Count(string line).", "Join: foreach part, foreach (var (c, n) in part) all[c] = all.GetValueOrDefault(c) + n;", "all.OrderByDescending(p => p.Value).ThenBy(p => p.Key).Take(3)"],
      answer: C`var lines = new List<string>();
while (Console.ReadLine() is string line) lines.Add(line);
var parts = await Task.WhenAll(lines.Select(l => Task.Run(() => Count(l))));
var all = new Dictionary<char, int>();
foreach (var part in parts)
    foreach (var (c, n) in part) all[c] = all.GetValueOrDefault(c) + n;
foreach (var (c, n) in all.OrderByDescending(p => p.Value).ThenBy(p => p.Key).Take(3))
    Console.WriteLine($"{c} {n}");

static Dictionary<char, int> Count(string line)
{
    var mine = new Dictionary<char, int>();
    foreach (char c in line.ToLowerInvariant())
        if (char.IsLetter(c)) mine[c] = mine.GetValueOrDefault(c) + 1;
    return mine;
}` },
    "D2.9-worth": { lesson: "D2.9", title: "Is it worth it?", tier: "core", minutes: 20, concepts: ["amdahl"],
      statement: ["One line holds four whole numbers: `SERIAL SPLIT COST CORES`. A job has `SERIAL` milliseconds that cannot be split, and `SPLIT` that can.", "With one core it takes `SERIAL + SPLIT`. With `n` cores, for `n` of 2 or more, it takes `SERIAL + SPLIT / n + COST * n`, since every worker has to be started and joined.", "Print `N: T ms` for each number of cores from 1 to `CORES`, with one decimal place. Then print `best: n = N, xS`, where `S` is how many times as fast that is as one core, with two decimal places. If two are equally fast, take fewer cores."],
      starter: C`int[] w = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
int serial = w[0], split = w[1], cost = w[2], cores = w[3];
`,
      examples: [{ stdin: "10 80 5 5", out: "1: 90.0 ms\n2: 60.0 ms\n3: 51.7 ms\n4: 50.0 ms\n5: 51.0 ms\nbest: n = 4, x1.80" }],
      hidden: [{ stdin: "0 6 10 4", out: "1: 6.0 ms\n2: 23.0 ms\n3: 32.0 ms\n4: 41.5 ms\nbest: n = 1, x1.00" }, { stdin: "100 900 0 3", out: "1: 1000.0 ms\n2: 550.0 ms\n3: 400.0 ms\nbest: n = 3, x2.50" }, { stdin: "0 36 3 6", out: "1: 36.0 ms\n2: 24.0 ms\n3: 21.0 ms\n4: 21.0 ms\n5: 22.2 ms\n6: 24.0 ms\nbest: n = 3, x1.71" }],
      rules: [],
      hints: ["double Time(int n) => n == 1 ? serial + split : serial + (double)split / n + cost * n;", "Print with $\"{n}: {Time(n):F1} ms\" in a loop from 1 to cores.", "Keep best = 1 and change it only when Time(n) < Time(best): then fewer cores win a tie."],
      answer: C`int[] w = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
int serial = w[0], split = w[1], cost = w[2], cores = w[3];
int best = 1;
for (int n = 1; n <= cores; n++)
{
    Console.WriteLine($"{n}: {Time(n):F1} ms");
    if (Time(n) < Time(best)) best = n;
}
Console.WriteLine($"best: n = {best}, x{Time(1) / Time(best):F2}");

double Time(int n) => n == 1 ? serial + split : serial + (double)split / n + cost * n;` },
    "D2.9-each": { lesson: "D2.9", title: "Your own ForEachAsync", tier: "stretch", minutes: 35, concepts: ["foreach-async"],
      statement: ["Write `ForEachAsync(items, most, body)`. It calls `body` once for every item, with at most `most` of them running at once, and its task finishes when all are done.", "Do **not** take an item before a worker is free for it: `items` may be endless or costly. So start `most` workers, each an async method you call directly, that share one enumerator. Only one worker at a time may move it, inside a `lock`. Wait for the workers with `Task.WhenAll`.", "If a body throws, the exception must come out at the `await`, and no new items are taken after it. The input is the limit and then the items; the test holds every body back until you have returned your task, and an item called `slow` a little longer."],
      starter: C`int most = int.Parse(Console.ReadLine() ?? "1");
string[] names = (Console.ReadLine() ?? "").Split(' ');
int taken = 0, inside = 0, done = 0;
TaskCompletionSource fire = new(), later = new();

Task all = ForEachAsync(Take(), most, async name =>
{
    Interlocked.Increment(ref inside);
    await (name == "slow" ? later : fire).Task;
    Interlocked.Decrement(ref inside);
    if (name == "bad") throw new InvalidOperationException(name);
    Interlocked.Increment(ref done);
});
Console.WriteLine($"taken {taken}, inside {inside}");
fire.SetResult();
await Task.Delay(100);        // a body that fails has failed by now
later.SetResult();
try { await all; Console.WriteLine($"all {done} done"); }
catch (InvalidOperationException e) { Console.WriteLine($"{e.Message} after {done}, taken {taken}"); }

IEnumerable<string> Take()
{
    foreach (string name in names) { taken++; yield return name; }
}

static async Task ForEachAsync<T>(IEnumerable<T> items, int most, Func<T, Task> body)
{
    await Task.Yield();
}
`,
      examples: [{ stdin: "2\na b c d e", out: "taken 2, inside 2\nall 5 done" }, { stdin: "1\na b bad c d", out: "taken 1, inside 1\nbad after 2, taken 3" }],
      hidden: [{ stdin: "4\na b", out: "taken 2, inside 2\nall 2 done" }, { stdin: "3\na b c d e f g h i j", out: "taken 3, inside 3\nall 10 done" }, { stdin: "1\nbad x y z", out: "taken 1, inside 1\nbad after 0, taken 1" }, { stdin: "2\nbad slow c d", out: "taken 2, inside 2\nbad after 1, taken 2" }],
      rules: [uses(/GetEnumerator\s*\(/, "Share one enumerator: items.GetEnumerator().", "enumerator"), uses(/\block\s*\(/, "Let one worker at a time move the enumerator, inside a lock.", "lock"), uses(/WhenAll\s*\(/, "Wait for the workers with Task.WhenAll.", "whenall")],
      hints: ["using var walk = items.GetEnumerator(); then await Task.WhenAll(Enumerable.Range(0, most).Select(_ => WorkAsync()));", "In WorkAsync: while (true) { T item; lock (gate) { if (failed || !walk.MoveNext()) return; item = walk.Current; } await body(item); }", "Put try { await body(item); } catch { failed = true; throw; } so that the other workers stop taking items."],
      answer: C`int most = int.Parse(Console.ReadLine() ?? "1");
string[] names = (Console.ReadLine() ?? "").Split(' ');
int taken = 0, inside = 0, done = 0;
TaskCompletionSource fire = new(), later = new();

Task all = ForEachAsync(Take(), most, async name =>
{
    Interlocked.Increment(ref inside);
    await (name == "slow" ? later : fire).Task;
    Interlocked.Decrement(ref inside);
    if (name == "bad") throw new InvalidOperationException(name);
    Interlocked.Increment(ref done);
});
Console.WriteLine($"taken {taken}, inside {inside}");
fire.SetResult();
await Task.Delay(100);        // a body that fails has failed by now
later.SetResult();
try { await all; Console.WriteLine($"all {done} done"); }
catch (InvalidOperationException e) { Console.WriteLine($"{e.Message} after {done}, taken {taken}"); }

IEnumerable<string> Take()
{
    foreach (string name in names) { taken++; yield return name; }
}

static async Task ForEachAsync<T>(IEnumerable<T> items, int most, Func<T, Task> body)
{
    using var walk = items.GetEnumerator();
    var gate = new Lock();
    bool failed = false;
    await Task.WhenAll(Enumerable.Range(0, most).Select(_ => WorkAsync()));

    async Task WorkAsync()
    {
        while (true)
        {
            T item;
            lock (gate)
            {
                if (failed || !walk.MoveNext()) return;
                item = walk.Current;
            }
            try { await body(item); }
            catch { lock (gate) failed = true; throw; }
        }
    }
}` }
  }, cards: {
    "uD29-parts": { title: "Each part's own result", lesson: "D2.9", concepts: ["parallel-split"], kind: "predict",
      vary: function (r, n) {
        var xs = [], i, parts = 2 + r(2), op = pick(r, ["Sum", "Max", "Count"]);
        for (i = 0; i < 7; i++) xs.push(1 + r(9));
        var call = op === "Count" ? "Count(x => x > 4)" : op + "()", join = op === "Max" ? "Max()" : "Sum()";
        return { prompt: "What does this print?", label: op + " in " + parts + " parts", params: [],
          src: "int[] xs = { " + xs.join(", ") + " };\nint parts = " + parts + ";\nint[] own = await Task.WhenAll(Enumerable.Range(0, parts).Select(p => Task.Run(() =>\n    xs[(xs.Length * p / parts)..(xs.Length * (p + 1) / parts)]." + call + ")));\nConsole.WriteLine($\"{string.Join(\" \", own)} -> {own." + join + "}\");",
          hint: "7 * p / parts is a whole-number division. Work out where each part begins; the end is not included." };
      } },
    "uD29-order": { title: "Finished, and in order", lesson: "D2.9", concepts: ["keep-order"], kind: "predict",
      vary: function (r, n) {
        var w = pick(r, [["ten", "six", "two"], ["sun", "moon", "star"], ["oak", "elm", "ash"]]), order = pick(r, ["CBA", "BCA", "CAB", "BAC"]), sorted = r(2) === 0;
        return { prompt: "What does this print?", label: "finishing order " + order + (sorted ? ", sorted by index" : ", as it is"), params: [],
          src: "string[] words = { \"" + w.join("\", \"") + "\" };\nvar done = new List<(int At, string Text)>();\nRun(\"" + order + "\", Work(0), Work(1), Work(2));\nConsole.WriteLine(string.Join(\" \", done" + (sorted ? ".OrderBy(d => d.At)" : "") + ".Select(d => d.Text)));\n\nIEnumerator<string> Work(int at)\n{\n    done.Add((at, words[at]));\n    yield return $\"finishes {at}\";\n}\n\n" + RUN,
          hint: "The list grows in the order in which they finish. Only sorting by the index brings the words' own order back." };
      } },
    "uD29-next": { title: "Who takes the next one?", lesson: "D2.9", concepts: ["foreach-async"], kind: "predict",
      vary: function (r, n) {
        var c = [], i; for (i = 0; i < 6; i++) c.push(1 + r(i < 2 ? 8 : 4));
        return { prompt: "What does this print?", label: "two workers, costs " + c.join(" "), params: [],
          src: "int[] cost = { " + c.join(", ") + " };\nint[] busyUntil = new int[2];\nforeach (int c in cost)\n{\n    int free = busyUntil[0] <= busyUntil[1] ? 0 : 1;\n    busyUntil[free] += c;\n    Console.Write((char)('A' + free));\n}\nConsole.WriteLine($\" {busyUntil[0]} {busyUntil[1]}\");",
          hint: "Keep two sums. The next item goes to the smaller one, and to A if they are equal." };
      } },
    "uD29-speed": { title: "How much faster?", lesson: "D2.9", concepts: ["amdahl"], kind: "predict",
      vary: function (r, n) {
        var cores = pick(r, [2, 4, 5]), serial = 1 + r(5), split = cores * (2 + r(6));
        return { prompt: "What does this print?", label: serial + " s serial, " + split + " s split over " + cores, params: [],
          src: "double serial = " + serial + ", split = " + split + ";\nint cores = " + cores + ";\ndouble one = serial + split;\ndouble many = serial + split / cores;\nConsole.WriteLine($\"{one} {many}\");\nConsole.WriteLine($\"{one / many:F1}\");\nConsole.WriteLine($\"{one / serial:F1}\");",
          hint: "Only the split part is divided by the cores. The last line is the limit that no number of cores can pass." };
      } },
    "uD29-join": { title: "Return what can be joined", lesson: "D2.9", concepts: ["parallel-split"], kind: "write",
      vary: function (r, n) {
        var k = 40 + 10 * r(3);
        var texts = ["80 60 40 20 100\n50\n70 30", "10", "55 65\n45 75 85 95"];
        var f = pick(r, [["average of all the marks, with two decimal places", "(Sum: xs.Sum(), Count: xs.Length)", function (a) { return (a.reduce(function (x, y) { return x + y; }, 0) / a.length).toFixed(2); }, "(double)parts.Sum(p => p.Sum) / parts.Sum(p => p.Count)", ":F2"],
          ["percentage of marks that are " + k + " or more, with one decimal place", "(Sum: xs.Count(x => x >= " + k + "), Count: xs.Length)", function (a) { return (100 * a.filter(function (x) { return x >= k; }).length / a.length).toFixed(1); }, "100.0 * parts.Sum(p => p.Sum) / parts.Sum(p => p.Count)", ":F1"]]);
        return { prompt: "Each line of input is one part: a list of whole-number marks. Work each line out in its own `Task.Run`, and print the " + f[0] + ". The lines are of different lengths, so let each part return a pair that can be joined after `Task.WhenAll`.", label: "the " + f[0], params: [f[0]],
          starter: "var lines = new List<string>();\nwhile (Console.ReadLine() is string line) lines.Add(line);\n",
          cases: texts.map(function (t) { return { stdin: t, out: f[2](t.split(/\s/).map(Number)) }; }),
          rules: [uses(/Task\.Run\s*\(/, "Give each line to a Task.Run.", "run"), uses(/WhenAll\s*\(/, "Wait for the parts with Task.WhenAll.", "whenall")],
          hint: "Return a tuple (Sum, Count) from each task. After WhenAll add up the sums and the counts, and divide once.",
          answer: "var lines = new List<string>();\nwhile (Console.ReadLine() is string line) lines.Add(line);\nvar parts = await Task.WhenAll(lines.Select(l => Task.Run(() =>\n{\n    int[] xs = l.Split(' ').Select(int.Parse).ToArray();\n    return " + f[1] + ";\n})));\nConsole.WriteLine($\"{" + f[3] + f[4] + "}\");" };
      } }
  } });

  /* ================================================================
     D2.10 Async streams
     (LINQ over IAsyncEnumerable is in .NET 10 but not in the app's
     runtime: shown in a {code} block; the programs write their own)
     ================================================================ */
  K.add({ concepts: {
    "async-stream": { name: "Async streams", lesson: "D2.10", about: "async, IAsyncEnumerable and yield return: a value when the reader asks, with waits between" },
    "stream-cancel": { name: "A token for a stream", lesson: "D2.10", about: "[EnumeratorCancellation] on the parameter, WithCancellation at the loop" },
    "stream-cleanup": { name: "When the reader leaves early", lesson: "D2.10", about: "break, return or an exception runs the stream's finally before the loop is left" },
    "stream-ops": { name: "Streams from streams", lesson: "D2.10", about: "filter, group or limit a stream with another async iterator, one item at a time" }
  } });
  lesson("D2.10", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "A method can return **one** value later: `Task<T>` (11.5). It can return **many** values now, one at a time: `IEnumerable<T>` with `yield` (9.11, D1.1).",
        "Often you need both: many values, and a wait before each. Pages from a server, lines from a slow disk, words from a language model.",
        "Collecting them in a list first makes the reader wait for the last one before seeing the first."
      ] },
      run("problem", "all pages first, or each page as it comes", C`foreach (string page in await AllPagesAsync()) Console.WriteLine($"  show {page}");
Console.WriteLine("---");
await foreach (string page in PagesAsync()) Console.WriteLine($"  show {page}");

static async Task<List<string>> AllPagesAsync()
{
    var pages = new List<string>();
    for (int i = 1; i <= 3; i++) pages.Add(await LoadAsync(i));
    return pages;
}

static async IAsyncEnumerable<string> PagesAsync()
{
    for (int i = 1; i <= 3; i++) yield return await LoadAsync(i);
}

static async Task<string> LoadAsync(int number)
{
    Console.WriteLine($"load {number}");
    await Task.Yield();
    return $"page {number}";
}`),
      page("Core idea"),
      { callout: { t: "def", h: "Async stream", body: ["A sequence whose next item may have to be waited for: **`IAsyncEnumerable<T>`**. You write one with `async` and `yield return`, and read it with **`await foreach`**."] } },
      run("core", "a countdown that waits between its numbers", C`await foreach (int n in CountDownAsync(3))
    Console.WriteLine($"{n}…");
Console.WriteLine("go");

static async IAsyncEnumerable<int> CountDownAsync(int from)
{
    for (int n = from; n > 0; n--)
    {
        yield return n;
        await Task.Delay(20);
    }
}`),
      { ul: [
        "`async` allows `await` in the body, `yield return` hands over one item. The return type is `IAsyncEnumerable<T>`, **not** wrapped in a `Task`.",
        "`await foreach` asks for the next item, waits for it without blocking a thread, and runs the body. Then it asks again.",
        "You have read such streams already: `ReadAllAsync()` of a channel (D2.8) returns one."
      ] },
      { table: { head: ["The method returns", "How many", "Waits", "Read with"], rows: [
        ["`T`", "one", "no", "`=`"],
        ["`Task<T>`", "one", "yes", "`await`"],
        ["`IEnumerable<T>`", "many", "no", "`foreach`"],
        ["`IAsyncEnumerable<T>`", "many", "yes", "`await foreach`"]
      ] } },
      page("Rules"),
      { h: "Nothing runs until somebody asks" },
      run("lazy", "the stream works only when its reader wants the next one", C`Console.WriteLine("call the method");
IAsyncEnumerable<int> squares = SquaresAsync();
Console.WriteLine("called; read it:");
int seen = 0;
await foreach (int s in squares)
{
    Console.WriteLine($"  got {s}");
    if (++seen == 2) break;
}
Console.WriteLine("read it again:");
await foreach (int s in squares) { Console.WriteLine($"  got {s}"); break; }

static async IAsyncEnumerable<int> SquaresAsync()
{
    Console.WriteLine("  (starts)");
    for (int i = 1; ; i++)
    {
        await Task.Yield();
        Console.WriteLine($"  (works out {i})");
        yield return i * i;
    }
}`),
      { ul: [
        "Calling the method runs none of its body, as with every iterator (D1.1).",
        "The reader sets the pace. The stream makes item 2 only after the body for item 1 has finished. So an endless stream is no problem.",
        "**One item at a time.** The stream and the loop body never run at the same moment: there is nothing to lock, and also nothing gained in parallel.",
        "Each `await foreach` starts the method afresh: the pages are loaded again."
      ] },
      { h: "Leaving early" },
      run("cleanup", "break, and the connection is still closed", C`await foreach (string row in RowsAsync())
{
    Console.WriteLine($"got {row}");
    if (row == "Bo") break;
}
Console.WriteLine("after the loop");

static async IAsyncEnumerable<string> RowsAsync()
{
    Console.WriteLine("open the connection");
    try
    {
        foreach (string name in new[] { "Ann", "Bo", "Cy", "Dee" })
        {
            await Task.Yield();
            yield return name;
        }
    }
    finally
    {
        await Task.Yield();                      // clean-up may await too
        Console.WriteLine("close the connection");
    }
}`),
      { ul: [
        "`break`, `return` or an exception in the loop: before it is left, the stream's `finally` runs, and the loop **waits** for it.",
        "The same goes for a `using` in the stream. If the thing has a `DisposeAsync`, write `await using`.",
        "`yield break;` ends a stream from the inside."
      ] },
      page("Variations"),
      { h: "Pages from a server, items for you" },
      run("pages", "the reader sees one long list; pages are loaded as they are needed", C`await foreach (string title in SearchAsync("cat"))
{
    Console.WriteLine(title);
    if (title.EndsWith("4")) break;              // that is the one
}

static async IAsyncEnumerable<string> SearchAsync(string word)
{
    int? next = 1;
    while (next is int page)
    {
        var (titles, after) = await GetPageAsync(word, page);
        foreach (string title in titles) yield return title;
        next = after;
    }
}

static async Task<(string[] Titles, int? Next)> GetPageAsync(string word, int page)
{
    Console.WriteLine($"[request: page {page}]");
    await Task.Yield();
    string[] titles = Enumerable.Range(3 * page - 2, 3).Select(i => $"{word} {i}").ToArray();
    return (titles, page < 10 ? page + 1 : null);
}`),
      { ul: [
        "Ten pages exist, and two were asked for. Whoever reads need not know that there are pages.",
        "Many web APIs work like this: each answer says where the next page is (T1D)."
      ] },
      { h: "A token for the stream" },
      run("cancel", "the reader's token reaches the delay inside the stream", C`using System.Runtime.CompilerServices;

using var cts = new CancellationTokenSource();
try
{
    await foreach (int t in TicksAsync().WithCancellation(cts.Token))
    {
        Console.WriteLine($"tick {t}");
        if (t == 2) cts.Cancel();
    }
}
catch (OperationCanceledException) { Console.WriteLine("stopped"); }

static async IAsyncEnumerable<int> TicksAsync([EnumeratorCancellation] CancellationToken token = default)
{
    for (int t = 1; ; t++)
    {
        await Task.Delay(10, token);
        yield return t;
    }
}`),
      { ul: [
        "If you call the method yourself, pass the token as an argument. Nothing more is needed.",
        "If you were only **handed** the stream, you cannot do that. Then `WithCancellation(token)` sends the token along with the loop.",
        "`[EnumeratorCancellation]` says which parameter receives it. If both are given, either one cancels."
      ] },
      { h: "Your own operators" },
      run("operators", "keep some, change them, take the first few", C`await foreach (string s in NumbersAsync().KeepAsync(n => n % 3 == 0).ChangeAsync(n => $"<{n}>").FirstAsync(3))
    Console.WriteLine(s);

static async IAsyncEnumerable<int> NumbersAsync()
{
    for (int n = 1; ; n++) { await Task.Yield(); yield return n; }
}

static class Streams
{
    public static async IAsyncEnumerable<T> KeepAsync<T>(this IAsyncEnumerable<T> source, Func<T, bool> test)
    {
        await foreach (T item in source)
            if (test(item)) yield return item;
    }

    public static async IAsyncEnumerable<R> ChangeAsync<T, R>(this IAsyncEnumerable<T> source, Func<T, R> change)
    {
        await foreach (T item in source) yield return change(item);
    }

    public static async IAsyncEnumerable<T> FirstAsync<T>(this IAsyncEnumerable<T> source, int count)
    {
        if (count <= 0) yield break;
        await foreach (T item in source)
        {
            yield return item;
            if (--count == 0) yield break;
        }
    }
}`),
      { ul: [
        "Each operator reads one stream and is another. No list is built anywhere.",
        "`FirstAsync` leaves **right after** the last item. Checking at the top of the loop would first wait for one item more."
      ] },
      { h: "Ready-made in .NET 10" },
      cs("LINQ works on async streams", C`var evens = NumbersAsync().Where(n => n % 2 == 0).Select(n => n * 10).Take(3);
await foreach (int n in evens) Console.WriteLine(n);
List<int> all = await NumbersAsync().Take(4).ToListAsync();
Console.WriteLine($"{string.Join(" ", all)}, sum {await NumbersAsync().Take(4).SumAsync()}");

static async IAsyncEnumerable<int> NumbersAsync()
{
    for (int n = 1; ; n++) { await Task.Yield(); yield return n; }
}`),
      txt("its output", C`20
40
60
1 2 3 4, sum 10`),
      { ul: [
        "Before .NET 10 these came from the NuGet package `System.Linq.Async`. The C# in this app does not have them.",
        "What gives one answer ends in `Async` and is awaited: `ToListAsync`, `SumAsync`, `FirstAsync`, `CountAsync`."
      ] },
      { h: "Groups of N" },
      run("batch", "save rows three at a time", C`await foreach (int[] group in GroupsAsync(RowsAsync(), 3))
    Console.WriteLine($"save {string.Join(", ", group)}");

static async IAsyncEnumerable<int> RowsAsync()
{
    for (int i = 1; i <= 7; i++) { await Task.Yield(); yield return i; }
}

static async IAsyncEnumerable<int[]> GroupsAsync(IAsyncEnumerable<int> rows, int size)
{
    var group = new List<int>();
    await foreach (int row in rows)
    {
        group.Add(row);
        if (group.Count < size) continue;
        yield return group.ToArray();
        group.Clear();
    }
    if (group.Count > 0) yield return group.ToArray();      // the rest
}`),
      { h: "Tasks as they finish" },
      run("wheneach", "Task.WhenEach is a stream of finished tasks", C`var north = new TaskCompletionSource<string>();
var south = new TaskCompletionSource<string>();
Task showing = ShowAsync(north.Task, south.Task);

south.SetResult("south: sunny");           // the second one is quicker
north.SetResult("north: rain");
await showing;

static async Task ShowAsync(params Task<string>[] reports)
{
    await foreach (Task<string> done in Task.WhenEach(reports))
        Console.WriteLine(await done);
}`),
      { ul: [ "`WhenAll` gives you everything at the end, in order. `WhenEach` (.NET 9) gives you each task as soon as it has finished. `await done` then brings its result, or its exception." ] },
      page("Under the hood"),
      run("by-hand", "what await foreach is short for", C`IAsyncEnumerator<string> walk = LettersAsync().GetAsyncEnumerator();
try
{
    while (await walk.MoveNextAsync())
        Console.WriteLine(walk.Current);
}
finally { await walk.DisposeAsync(); }

static async IAsyncEnumerable<string> LettersAsync()
{
    try { yield return "a"; await Task.Yield(); yield return "b"; }
    finally { Console.WriteLine("tidy"); }
}`),
      { ul: [
        "It is `foreach` (9.11) with two waits: `MoveNextAsync` and `DisposeAsync`.",
        "The compiler joins two machines that you know: the iterator of D1.1, which stops at `yield`, and the async method of D2.2, which stops at `await`.",
        "`MoveNextAsync` returns a **`ValueTask<bool>`**: a struct that needs no new object if the answer is there already. In a stream of a million items, most of which are ready, that counts.",
        "The price of a `ValueTask`: `await` it **once**, at once, and do not keep it."
      ] },
      { h: "Pull and push" },
      { ul: [
        "An async stream is **pulled**: nothing is made until the reader asks. A slow reader slows the source down.",
        "An event is **pushed**: it comes when it comes. To read pushed things as a stream you need a place to keep them: a channel (D2.8).",
        "The task *Watch a sensor* builds that bridge."
      ] },
      page("Pitfalls"),
      { h: "foreach without await — CS8414" },
      run("pit-foreach", "an ordinary loop cannot wait", C`foreach (string page in PagesAsync()) Console.WriteLine(page);

static async IAsyncEnumerable<string> PagesAsync()
{
    await Task.Yield();
    yield return "page 1";
}`),
      "The compiler even asks: *Did you mean 'await foreach' rather than 'foreach'?* Forget `async` on the stream itself, and you get CS8403.",
      { h: "A token that nobody gets" },
      run("pit-token", "WithCancellation, but no [EnumeratorCancellation]", C`using var cts = new CancellationTokenSource();
int ticks = 0;
await foreach (int t in TicksAsync().WithCancellation(cts.Token))
{
    ticks++;
    if (t == 1) cts.Cancel();
}
Console.WriteLine($"{ticks} ticks after all");

static async IAsyncEnumerable<int> TicksAsync(CancellationToken token = default)
{
    for (int t = 1; t <= 3; t++)
    {
        await Task.Delay(5, token);
        yield return t;
    }
}`),
      "The compiler warns with CS8425: the token from the loop is *unconsumed*. Put `[EnumeratorCancellation]` in front of the parameter; it lives in `System.Runtime.CompilerServices`.",
      { h: "The using has ended before you read" },
      run("pit-using", "the reader is closed, and only then is the stream read", C`await foreach (string line in LinesAsync("one\ntwo")) Console.WriteLine(line);

static IAsyncEnumerable<string> LinesAsync(string text)
{
    using var reader = new StringReader(text);
    return ReadAsync(reader);
}

static async IAsyncEnumerable<string> ReadAsync(StringReader reader)
{
    while (await reader.ReadLineAsync() is string line) yield return line;
}`),
      "`LinesAsync` only makes the stream, and its `using` closes the reader on the way out. The reading comes later: `ObjectDisposedException`. Put the `using` **inside** the method that has the `yield`.",
      { h: "yield inside a try with a catch — CS1626" },
      run("pit-yield", "skip the pages that fail", C`await foreach (int page in PagesAsync()) Console.WriteLine(page);

static async IAsyncEnumerable<int> PagesAsync()
{
    for (int i = 1; i <= 3; i++)
    {
        try { yield return await LoadAsync(i); }
        catch (InvalidOperationException) { }
    }
}

static async Task<int> LoadAsync(int i)
{
    await Task.Yield();
    return i == 2 ? throw new InvalidOperationException() : i * 10;
}`),
      "`yield return` may not stand in a `try` that has a `catch`. Load into a variable inside the `try`, and `yield` after it. A `try` with only a `finally` is allowed.",
      { h: "Reading it twice" },
      "`await foreach` over the same stream twice asks the server twice. If you need the items again, keep them in a list the first time.",
      { h: "Expecting speed" },
      "Ten downloads in a stream still come one after another. A stream is for **not waiting to begin**, not for doing more at once. For that: `Parallel.ForEachAsync` (D2.9), or a channel that is filled ahead (D2.8).",
      page("Choosing"),
      { table: { head: ["You have…", "Return"], rows: [
        ["a few items, all needed", "`Task<List<T>>`: simpler"],
        ["many items, each with a wait, and the reader may stop early", "`IAsyncEnumerable<T>`"],
        ["items that need no wait", "`IEnumerable<T>`"],
        ["items made ahead, or by several tasks", "a channel's `ReadAllAsync()`"],
        ["things that happen by themselves", "an event, or an event behind a channel"],
        ["tasks that are running already", "`Task.WhenEach(tasks)`"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** D1.1 iterators; D2.2 the async machine; D2.6 tokens; D2.8 `ReadAllAsync`; 11.1 streams of bytes, which are something else in spite of the name.",
        "**Next:** T3.2 the answer of a language model, word by word; the project of this part, where files are found as a stream.",
        "**AQA:** 4.12.3 a list seen as a head and a tail: here the tail is worked out only when somebody asks for it."
      ] },
      page("Good practice"),
      { ul: [
        "End the name in `Async`, and take a token marked `[EnumeratorCancellation]`.",
        "Open files and connections **inside** the stream, with `using`. Then they close when the reader leaves, whichever way that is.",
        "Check arguments in an ordinary method that then returns the stream. In the stream itself the check runs only at the first item (D1.1).",
        "Do not call `ToListAsync` at once. Then a `Task<List<T>>` would have been plainer."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Only the pages you need*, *Groups for the post* and *Watch a sensor*." ] },
      page("Quick reference"),
      run("qr", "write one, read it, stop it", C`using System.Runtime.CompilerServices;

using var cts = new CancellationTokenSource();
try
{
    await foreach (string line in LinesAsync("tea\nmilk\nsugar", cts.Token))
    {
        Console.WriteLine(line);
        if (line == "milk") cts.Cancel();
    }
}
catch (OperationCanceledException) { Console.WriteLine("stopped"); }

static async IAsyncEnumerable<string> LinesAsync(string text, [EnumeratorCancellation] CancellationToken token = default)
{
    using var reader = new StringReader(text);
    while (await reader.ReadLineAsync(token) is string line)
    {
        yield return line;
        token.ThrowIfCancellationRequested();
    }
}`),
      { ul: [
        "`async IAsyncEnumerable<T>` + `yield return` writes one; `await foreach` reads one.",
        "It runs only when asked, one item at a time, and afresh for each loop.",
        "`break` runs the stream's `finally`.",
        "`stream.WithCancellation(token)` needs `[EnumeratorCancellation]` on the parameter.",
        "`Task.WhenEach(tasks)`: tasks as they finish."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS8414", "`foreach` over an async stream: write `await foreach`", "Pitfalls"],
        ["CS8403", "a stream method without `async`", "Pitfalls"],
        ["CS1626", "`yield return` in a `try` with a `catch`", "Pitfalls"],
        ["CS8425 (warning)", "a token parameter without `[EnumeratorCancellation]`", "Pitfalls"],
        ["ObjectDisposedException", "the `using` ended before the stream was read", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`await foreach (int n in MakeAsync(3)) Console.Write($"use{n} ");
Console.WriteLine("end");

static async IAsyncEnumerable<int> MakeAsync(int count)
{
    for (int n = 1; n <= count; n++)
    {
        Console.Write($"make{n} ");
        await Task.Yield();
        yield return n;
    }
    Console.Write("done ");
}`, why: "The reader asks, one item is made and used, and only then the next. After the third the method runs to its end.", concepts: ["async-stream"] },
        { id: "p2", src: C`try
{
    await foreach (int n in NumbersAsync())
    {
        Console.Write(n + " ");
        if (n == 2) throw new InvalidOperationException("enough");
    }
}
catch (InvalidOperationException e) { Console.WriteLine(e.Message); }

static async IAsyncEnumerable<int> NumbersAsync()
{
    try { for (int n = 1; n <= 9; n++) { await Task.Yield(); yield return n; } }
    finally { Console.Write("tidy "); }
}`, why: "The exception leaves the loop. On the way out the stream's finally runs, and only then does the catch.", concepts: ["stream-cleanup"] },
        { id: "p3", src: C`await foreach (string s in JoinAsync(WordsAsync())) Console.Write(s + " ");
Console.WriteLine();

static async IAsyncEnumerable<string> WordsAsync()
{
    foreach (string w in new[] { "a", "b", "c", "d", "e" }) { await Task.Yield(); yield return w; }
}

static async IAsyncEnumerable<string> JoinAsync(IAsyncEnumerable<string> source)
{
    string? held = null;
    await foreach (string w in source)
    {
        if (held is null) { held = w; continue; }
        yield return held + w;
        held = null;
    }
    if (held is not null) yield return held;
}`, why: "Every second word lets a pair go. The fifth has no partner and comes out alone after the loop.", concepts: ["stream-ops"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap with the attribute that lets the loop's token reach the parameter.", src: C`using System.Runtime.CompilerServices;
using var cts = new CancellationTokenSource();
cts.Cancel();
try { await foreach (int x in WaitAsync().WithCancellation(cts.Token)) Console.WriteLine(x); }
catch (OperationCanceledException) { Console.WriteLine("cancelled"); }

static async IAsyncEnumerable<int> WaitAsync([@@] CancellationToken token = default)
{
    await Task.Delay(5, token);
    yield return 1;
}`, out: "cancelled", answer: "EnumeratorCancellation", concepts: ["stream-cancel"] },
        { id: "f2", q: "Fill the gap with the return type of the stream.", src: C`await foreach (char c in SpellAsync("hey")) Console.Write(c + ".");
Console.WriteLine();

static async @@ SpellAsync(string word)
{
    foreach (char c in word) { await Task.Yield(); yield return c; }
}`, out: "h.e.y.", answer: "IAsyncEnumerable<char>", concepts: ["async-stream"] }
      ],
      bug: [
        { id: "b1", q: "Only two pages are wanted, so only two may be loaded.", src: C`int loaded = 0;
int used = 0;
await foreach (int page in PagesAsync())
{
    if (used == 2) break;
    used++;
}
Console.WriteLine($"used {used}, loaded {loaded}");

async IAsyncEnumerable<int> PagesAsync()
{
    while (true) { await Task.Yield(); loaded++; yield return loaded; }
}`, out: "used 2, loaded 2", fixedText: "loads only 2", why: "The test stands at the top, so a third page is loaded before the loop notices. Use the page first, then: if (++used == 2) break;", concepts: ["stream-ops"] },
        { id: "b2", q: "The cash box must be locked even when the reader stops early.", src: C`await foreach (int coin in CoinsAsync())
    if (coin == 50) break;
Console.WriteLine("shop closed");

static async IAsyncEnumerable<int> CoinsAsync()
{
    foreach (int coin in new[] { 10, 50, 20 })
    {
        await Task.Yield();
        yield return coin;
    }
    Console.WriteLine("box locked");
}`, out: "box locked\nshop closed", fixedText: "prints box locked first", why: "After a break the rest of the method never runs, except a finally. Put the loop in a try and the line in its finally.", concepts: ["stream-cleanup"] }
      ]
    },
    flashcards: [
      ["What is an IAsyncEnumerable<T>?", "A sequence whose next item may have to be waited for. await foreach reads it."],
      ["How do you write an async stream?", "A method with async, the return type IAsyncEnumerable<T>, and yield return in its body."],
      ["When does the body of an async stream start to run?", "When a reader asks for the first item, not when the method is called."],
      ["Do the stream and the loop body run at the same time?", "No. The next item is made only when the body for the last one has finished."],
      ["What happens in the stream when its reader breaks out of the loop?", "Its finally blocks and usings run, and the loop waits for them."],
      ["What does [EnumeratorCancellation] do?", "It marks the parameter that receives the token from WithCancellation."],
      ["Why may a stream be better than a Task<List<T>>?", "The reader can start with the first item, and can stop before the rest is fetched."],
      ["What does Task.WhenEach give you?", "A stream of the tasks in the order in which they finish."],
      ["Why is there a channel between an event and a stream?", "Events come whether or not the reader is ready. The channel keeps them until the next one is asked for."]
    ],
    quiz: [
      { q: "A search returns 50 pages as an async stream. The reader breaks after the first item of page 2. How many pages are loaded?", opts: ["1", "2", "3", "50"], ans: 1, why: "A page is loaded only when an item from it is asked for, and the reader never asks for more." },
      { q: "Each item takes 2 s to fetch and 3 s to use. How long do 4 items take with a plain `await foreach`?", opts: ["8 s", "12 s", "14 s", "20 s"], ans: 3, why: "Fetching and using take turns: four times 5 seconds. A channel would let them overlap." },
      { q: "You are handed an `IAsyncEnumerable<Row>` and have a token. How do you pass it on?", opts: ["rows.WithCancellation(token)", "await foreach (row, token)", "rows.Cancel(token)", "token.Register(rows)"], ans: 0, why: "It gives the token to the loop, which hands it to the parameter marked for it." },
      { q: "Where should the `using` for a file stand, if its lines are to be streamed?", opts: ["in the code that has the await foreach", "around the call that makes the stream", "in the method that has the yield return", "in a static constructor of the class"], ans: 2, why: "There it stays open while the stream is read, and closes when the reader leaves." },
      { q: "`await foreach` runs twice over one stream from `PagesAsync()`. What happens the second time?", opts: ["the loop ends at once", "it throws, since it was read", "the kept items come again", "the method runs from the start"], ans: 3, why: "Each loop asks for a new enumerator, so the pages are loaded a second time." }
    ]
  });
  K.add({ tasks: {
    "D2.10-pages": { lesson: "D2.10", title: "Only the pages you need", tier: "core", minutes: 25, concepts: ["async-stream"],
      statement: ["`shop.GetPageAsync(cursor)` returns some products and the cursor of the next page, or `null` after the last. The first page has the cursor `\"start\"`. Each call prints a line, so you can see how often it is called.", "Write `ProductsAsync(shop)`, a stream of all the products of all the pages, in order. It must not ask for a page before one of its products is wanted.", "The input is a price limit, then one line of prices for each page. The loop that reads your stream stops at the first product that costs more than the limit."],
      starter: C`int limit = int.Parse(Console.ReadLine() ?? "0");
var pages = new List<int[]>();
while (Console.ReadLine() is string line) pages.Add(line.Split(' ').Select(int.Parse).ToArray());

int cheap = 0;
await foreach (int price in ProductsAsync(new Shop(pages)))
{
    if (price > limit) { Console.WriteLine($"{price} is too much"); break; }
    cheap++;
}
Console.WriteLine($"{cheap} within the limit");

static async IAsyncEnumerable<int> ProductsAsync(Shop shop)
{
    await Task.Yield();
    yield break;
}

class Shop(List<int[]> pages)
{
    public async Task<(int[] Prices, string? Next)> GetPageAsync(string cursor)
    {
        int page = cursor == "start" ? 0 : int.Parse(cursor[1..]);
        Console.WriteLine($"[page {page + 1}]");
        await Task.Yield();
        return (pages[page], page + 1 < pages.Count ? $"p{page + 1}" : null);
    }
}
`,
      examples: [{ stdin: "10\n3 5\n7 12 4\n1 2", out: "[page 1]\n[page 2]\n12 is too much\n3 within the limit" }, { stdin: "50\n3 5\n7", out: "[page 1]\n[page 2]\n3 within the limit" }],
      hidden: [{ stdin: "1\n2 1 1\n1", out: "[page 1]\n2 is too much\n0 within the limit" }, { stdin: "9\n1\n2\n3\n4", out: "[page 1]\n[page 2]\n[page 3]\n[page 4]\n4 within the limit" }],
      rules: [uses(/yield\s+return/, "Hand over each product with yield return.", "yield"), uses(/await\s+shop\.GetPageAsync\s*\(/, "Await shop.GetPageAsync for each page.", "page")],
      hints: ["Keep string? cursor = \"start\"; and loop while (cursor is not null).", "var (prices, next) = await shop.GetPageAsync(cursor); then a foreach with yield return.", "After the foreach: cursor = next; The next page is then asked for only when the reader comes back."],
      answer: C`int limit = int.Parse(Console.ReadLine() ?? "0");
var pages = new List<int[]>();
while (Console.ReadLine() is string line) pages.Add(line.Split(' ').Select(int.Parse).ToArray());

int cheap = 0;
await foreach (int price in ProductsAsync(new Shop(pages)))
{
    if (price > limit) { Console.WriteLine($"{price} is too much"); break; }
    cheap++;
}
Console.WriteLine($"{cheap} within the limit");

static async IAsyncEnumerable<int> ProductsAsync(Shop shop)
{
    string? cursor = "start";
    while (cursor is not null)
    {
        var (prices, next) = await shop.GetPageAsync(cursor);
        foreach (int price in prices) yield return price;
        cursor = next;
    }
}

class Shop(List<int[]> pages)
{
    public async Task<(int[] Prices, string? Next)> GetPageAsync(string cursor)
    {
        int page = cursor == "start" ? 0 : int.Parse(cursor[1..]);
        Console.WriteLine($"[page {page + 1}]");
        await Task.Yield();
        return (pages[page], page + 1 < pages.Count ? $"p{page + 1}" : null);
    }
}` },
    "D2.10-post": { lesson: "D2.10", title: "Groups for the post", tier: "core", minutes: 25, concepts: ["stream-ops"],
      statement: ["Parcels arrive as an async stream of weights. Write `VansAsync(parcels, most)`, a stream of arrays: each is the load of one van. Read the parcels with `await foreach`. A van takes parcels in their order while their weights add up to `most` or less.", "When the next parcel does not fit, the van leaves and the parcel goes into the next one. At the end a van with something in it leaves too.", "The input is `most` and then a line of weights, none larger than `most`. Print each load as it leaves: `van N: A + B = SUM`."],
      starter: C`int most = int.Parse(Console.ReadLine() ?? "1");
int[] weights = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();

int van = 0;
await foreach (int[] load in VansAsync(ArriveAsync(), most))
    Console.WriteLine($"van {++van}: {string.Join(" + ", load)} = {load.Sum()}");
Console.WriteLine($"{van} in all");

async IAsyncEnumerable<int> ArriveAsync()
{
    foreach (int w in weights) { await Task.Yield(); yield return w; }
}

static async IAsyncEnumerable<int[]> VansAsync(IAsyncEnumerable<int> parcels, int most)
{
    await Task.Yield();
    yield break;
}
`,
      examples: [{ stdin: "10\n4 5 3 7 2", out: "van 1: 4 + 5 = 9\nvan 2: 3 + 7 = 10\nvan 3: 2 = 2\n3 in all" }],
      hidden: [{ stdin: "5\n", out: "0 in all" }, { stdin: "5\n5 5 1 4 1", out: "van 1: 5 = 5\nvan 2: 5 = 5\nvan 3: 1 + 4 = 5\nvan 4: 1 = 1\n4 in all" }, { stdin: "100\n1 2 3", out: "van 1: 1 + 2 + 3 = 6\n1 in all" }],
      rules: [uses(/await\s+foreach\s*\(\s*(int|var)\s+\w+\s+in\s+parcels/, "Read the parcels with await foreach, one at a time.", "read"), uses(/yield\s+return/, "Send each load off with yield return.", "yield")],
      hints: ["Keep var load = new List<int>(); and look at each parcel w as it comes.", "If load.Sum() + w > most, first yield return load.ToArray(); and load.Clear(); Then add w in any case.", "After the loop: if (load.Count > 0) yield return load.ToArray();"],
      answer: C`int most = int.Parse(Console.ReadLine() ?? "1");
int[] weights = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();

int van = 0;
await foreach (int[] load in VansAsync(ArriveAsync(), most))
    Console.WriteLine($"van {++van}: {string.Join(" + ", load)} = {load.Sum()}");
Console.WriteLine($"{van} in all");

async IAsyncEnumerable<int> ArriveAsync()
{
    foreach (int w in weights) { await Task.Yield(); yield return w; }
}

static async IAsyncEnumerable<int[]> VansAsync(IAsyncEnumerable<int> parcels, int most)
{
    var load = new List<int>();
    await foreach (int w in parcels)
    {
        if (load.Sum() + w > most)
        {
            yield return load.ToArray();
            load.Clear();
        }
        load.Add(w);
    }
    if (load.Count > 0) yield return load.ToArray();
}` },
    "D2.10-sensor": { lesson: "D2.10", title: "Watch a sensor", tier: "stretch", minutes: 40, concepts: ["stream-cancel", "stream-cleanup"],
      statement: ["A `Sensor` has only an event, `Changed`. Write `WatchAsync(sensor, token)`, a stream of its readings. The handler writes each reading to a channel, and the stream reads from the channel. Put the handler on **before** the stream's first `await`, or the first reading is lost and the program waits for ever.", "Whichever way the reader leaves, by `break`, an exception or a cancel, the handler must be taken off the event: do it in a `finally`.", "The rest is written. Each line of input is a reading, or `stop`, which cancels the token. The reader leaves by itself after a reading above the limit in the first line."],
      starter: C`using System.Runtime.CompilerServices;
using System.Threading.Channels;

int limit = int.Parse(Console.ReadLine() ?? "0");
var sensor = new Sensor();
using var cts = new CancellationTokenSource();
using var seen = new SemaphoreSlim(0);
bool left = false;

Task reading = ReadAsync(WatchAsync(sensor));
while (!left && Console.ReadLine() is string line)
{
    if (line == "stop") { cts.Cancel(); break; }
    sensor.Report(int.Parse(line));
    await Task.WhenAny(seen.WaitAsync(), reading);     // until the reader has dealt with it
    if (reading.IsCompleted) break;
}
if (!left) cts.Cancel();
await reading;
Console.WriteLine($"{sensor.Handlers} still listening");

async Task ReadAsync(IAsyncEnumerable<int> readings)
{
    try
    {
        await foreach (int t in readings.WithCancellation(cts.Token))
        {
            Console.WriteLine($"{t} degrees");
            left = t > limit;
            seen.Release();
            if (left) break;
        }
        Console.WriteLine("too hot");
    }
    catch (OperationCanceledException) { Console.WriteLine("stopped"); }
}

static async IAsyncEnumerable<int> WatchAsync(Sensor sensor, [EnumeratorCancellation] CancellationToken token = default)
{
    await Task.Yield();
    yield break;
}

class Sensor
{
    public event Action<int>? Changed;
    public void Report(int value) => Changed?.Invoke(value);
    public int Handlers => Changed?.GetInvocationList().Length ?? 0;
}
`,
      examples: [{ stdin: "30\n18\n25\n31\n40", out: "18 degrees\n25 degrees\n31 degrees\ntoo hot\n0 still listening" }, { stdin: "30\n18\nstop\n99", out: "18 degrees\nstopped\n0 still listening" }],
      hidden: [{ stdin: "5\nstop", out: "stopped\n0 still listening" }, { stdin: "0\n7", out: "7 degrees\ntoo hot\n0 still listening" }, { stdin: "9\n1\n2\n3", out: "1 degrees\n2 degrees\n3 degrees\nstopped\n0 still listening" }],
      rules: [uses(/Channel\.Create(Un)?[Bb]ounded\s*</, "Keep the readings in a channel.", "channel"), uses(/finally/, "Take the handler off in a finally.", "finally"), uses(/Changed\s*-=/, "Take the handler off: sensor.Changed -= …", "off")],
      hints: ["var box = Channel.CreateUnbounded<int>(); void OnChanged(int value) => box.Writer.TryWrite(value); then sensor.Changed += OnChanged;", "try { await foreach (int value in box.Reader.ReadAllAsync(token)) yield return value; }", "finally { sensor.Changed -= OnChanged; } runs for a break and for a cancel alike."],
      answer: C`using System.Runtime.CompilerServices;
using System.Threading.Channels;

int limit = int.Parse(Console.ReadLine() ?? "0");
var sensor = new Sensor();
using var cts = new CancellationTokenSource();
using var seen = new SemaphoreSlim(0);
bool left = false;

Task reading = ReadAsync(WatchAsync(sensor));
while (!left && Console.ReadLine() is string line)
{
    if (line == "stop") { cts.Cancel(); break; }
    sensor.Report(int.Parse(line));
    await Task.WhenAny(seen.WaitAsync(), reading);     // until the reader has dealt with it
    if (reading.IsCompleted) break;
}
if (!left) cts.Cancel();
await reading;
Console.WriteLine($"{sensor.Handlers} still listening");

async Task ReadAsync(IAsyncEnumerable<int> readings)
{
    try
    {
        await foreach (int t in readings.WithCancellation(cts.Token))
        {
            Console.WriteLine($"{t} degrees");
            left = t > limit;
            seen.Release();
            if (left) break;
        }
        Console.WriteLine("too hot");
    }
    catch (OperationCanceledException) { Console.WriteLine("stopped"); }
}

static async IAsyncEnumerable<int> WatchAsync(Sensor sensor, [EnumeratorCancellation] CancellationToken token = default)
{
    var box = Channel.CreateUnbounded<int>();
    void OnChanged(int value) => box.Writer.TryWrite(value);
    sensor.Changed += OnChanged;
    try
    {
        await foreach (int value in box.Reader.ReadAllAsync(token)) yield return value;
    }
    finally { sensor.Changed -= OnChanged; }
}

class Sensor
{
    public event Action<int>? Changed;
    public void Report(int value) => Changed?.Invoke(value);
    public int Handlers => Changed?.GetInvocationList().Length ?? 0;
}` }
  }, cards: {
    "uD210-turns": { title: "Who prints when?", lesson: "D2.10", concepts: ["async-stream"], kind: "predict",
      vary: function (r, n) {
        var count = 2 + r(2), v = pick(r, [["cook", "eat"], ["load", "show"], ["write", "read"]]), list = r(2) === 0;
        return { prompt: "What does this print?", label: count + " items, " + (list ? "collected first" : "as a stream"), params: [],
          src: (list ? "var all = new List<int>();\nawait foreach (int i in MakeAsync()) all.Add(i);\nforeach (int i in all) Console.Write($\"" + v[1] + "{i} \");\n" : "await foreach (int i in MakeAsync()) Console.Write($\"" + v[1] + "{i} \");\n") + "Console.WriteLine(\"end\");\n\nstatic async IAsyncEnumerable<int> MakeAsync()\n{\n    for (int i = 1; i <= " + count + "; i++)\n    {\n        Console.Write($\"" + v[0] + "{i} \");\n        await Task.Yield();\n        yield return i;\n    }\n}",
          hint: "The stream and its reader take turns: one item is made, then used. A list has to be filled first." };
      } },
    "uD210-leave": { title: "Leaving early", lesson: "D2.10", concepts: ["stream-cleanup"], kind: "predict",
      vary: function (r, n) {
        var at = 1 + r(3), how = r(2) === 0, w = pick(r, ["close", "log out", "tidy"]);
        return { prompt: "What does this print?", label: "a break at item " + at + ", the last line " + (how ? "in a finally" : "after the loop"), params: [],
          src: "await foreach (int i in ItemsAsync())\n{\n    Console.Write($\"{i} \");\n    if (i == " + at + ") break;\n}\nConsole.WriteLine(\"end\");\n\nstatic async IAsyncEnumerable<int> ItemsAsync()\n{\n" + (how ? "    try\n    {\n        for (int i = 1; i <= 3; i++) { await Task.Yield(); yield return i; }\n    }\n    finally { Console.Write(\"" + w + " \"); }\n" : "    for (int i = 1; i <= 3; i++) { await Task.Yield(); yield return i; }\n    Console.Write(\"" + w + " \");\n") + "}",
          hint: "After a break the stream does not go on. Only its finally blocks still run, before the line after the loop." };
      } },
    "uD210-token": { title: "How far does it get?", lesson: "D2.10", concepts: ["stream-cancel"], kind: "predict",
      vary: function (r, n) {
        var at = 1 + r(3), last = at + 1 + r(2), order = r(2) === 0;
        return { prompt: "What does this print?", label: "a cancel at item " + at + ", the check " + (order ? "before" : "after") + " the yield", params: [],
          src: "using System.Runtime.CompilerServices;\nusing var cts = new CancellationTokenSource();\ntry\n{\n    await foreach (int i in ItemsAsync().WithCancellation(cts.Token))\n    {\n        Console.Write($\"{i} \");\n        if (i == " + at + ") cts.Cancel();\n    }\n    Console.WriteLine(\"all\");\n}\ncatch (OperationCanceledException) { Console.WriteLine(\"stopped\"); }\n\nstatic async IAsyncEnumerable<int> ItemsAsync([EnumeratorCancellation] CancellationToken token = default)\n{\n    for (int i = 1; i <= " + last + "; i++)\n    {\n        await Task.Yield();\n        " + (order ? "token.ThrowIfCancellationRequested();\n        Console.Write(\"+\");\n        yield return i;" : "Console.Write(\"+\");\n        yield return i;\n        token.ThrowIfCancellationRequested();") + "\n    }\n}",
          hint: "After the cancel the stream runs on to its next check. Is there a + before it?" };
      } },
    "uD210-op": { title: "One stream from another", lesson: "D2.10", concepts: ["stream-ops"], kind: "write",
      vary: function (r, n) {
        var k = 2 + r(3), f = pick(r, [["every item that differs from the one before it (the first always comes)", "int? last = null;\n    await foreach (int x in source)\n    {\n        if (x == last) continue;\n        yield return x;\n        last = x;\n    }", function (a) { return a.filter(function (x, i) { return i === 0 || x !== a[i - 1]; }); }],
          ["every " + (k === 2 ? "second" : k === 3 ? "third" : "fourth") + " item, starting with the first", "int i = 0;\n    await foreach (int x in source)\n        if (i++ % " + k + " == 0) yield return x;", function (a) { return a.filter(function (x, i) { return i % k === 0; }); }],
          ["the running total after each item", "int sum = 0;\n    await foreach (int x in source) yield return sum += x;", function (a) { var s = 0; return a.map(function (x) { return s += x; }); }]]);
        var main = "int[] numbers = (Console.ReadLine() ?? \"\").Split(' ').Select(int.Parse).ToArray();\nawait foreach (int x in ChangeAsync(SourceAsync())) Console.Write(x + \" \");\nConsole.WriteLine(\"end\");\n\nasync IAsyncEnumerable<int> SourceAsync()\n{\n    foreach (int n in numbers) { await Task.Yield(); yield return n; }\n}\n\nstatic async IAsyncEnumerable<int> ChangeAsync(IAsyncEnumerable<int> source)\n{\n    ";
        var cases = [[4, 4, 7, 7, 7, 4, 1], [5], [1, 2, 3, 4, 5, 6, 7, 8, 8]];
        return { prompt: "Write `ChangeAsync(source)`, a stream that gives " + f[0] + ". Read it with `await foreach`, and do not collect the items in a list.", label: f[0], params: [f[0]],
          starter: main + "await Task.Yield();\n    yield break;\n}\n",
          cases: cases.map(function (c) { return { stdin: c.join(" "), out: f[2](c).concat("end").join(" ") }; }),
          rules: [uses(/await\s+foreach\s*\([^)]*\bin\s+source/, "Read the source with await foreach.", "read"), noUse(/new\s+List\s*<|ToList/, "One item at a time: no list.", "nolist")],
          hint: "await foreach over source, with a variable outside the loop that remembers what you need, and yield return inside it.",
          answer: main + f[1] + "\n}" };
      } }
  } });

  /* ---------------- the part's project, built in Rider ---------------- */
  K.project("rp-d2b-indexer", {
    unit: "D2B", title: "A parallel file indexer", folder: "file-indexer", solution: "FileIndexer.sln",
    scaffoldVersion: 1, minValidator: "1.1.0", sdk: ".NET 10 SDK",
    summary: "An index of the words in a folder, built by several readers at a time over a bounded channel: progress, bad files, cancellation in the middle, and one race that is there for you to find. Built in Rider.",
    brief: [
      "`FileIndexer.RunAsync(progress, token)` reads the files of an `IFileSource` and puts their words into a `WordIndex`; `Find(\"tea\")` then names the files with that word. `src/Indexer/FileIndexer.cs` is yours to build. `src/Indexer.Cli` is the command line, with a small demo library inside it. `tests/Indexer.Tests` holds your tests, and Kurenai's acceptance tests (`tests/Indexer.Acceptance`) check milestones 1–4 with a fake source.",
      { ul: [
        "`WordIndex` is written, and it has a **race**: with several threads, files go missing without an error. Find it before you build on it.",
        "One producer, a bounded channel, `options.Workers` consumers. A bad file is noted, any other exception ends the run, and a cancelled run returns what it has.",
        "The tests hold reads at a gate and never sleep. Yours should do the same: then they pass thirty times in a row.",
        "`Directory.Build.props`, `tests/Indexer.Acceptance/` and `.kurenai/validate.cs` are **protected**."
      ] }
    ],
    milestones: [
      { id: "m1", title: "Find the race", lessons: ["D2.7"], about: "WordIndex.Add loses files when many threads add at once, though its dictionary is a concurrent one. Repair it.", checks: [{ type: "tests", class: "Milestone1" }] },
      { id: "m2", title: "A producer and workers", lessons: ["D2.8", "D2.10"], about: "Paths go through a bounded channel to options.Workers readers: never more reads at once, and a full queue holds the producer back.",
        checks: [{ type: "tests", class: "Milestone2" }, { type: "source", path: "src/Indexer", contains: ["Channel\\.CreateBounded"], forbids: ["Thread\\.Sleep"] }] },
      { id: "m3", title: "Progress and failures", lessons: ["D2.7", "D2.8"], about: "Report each file once; a file that cannot be read goes into Failures; any other exception ends the run without a hang.", checks: [{ type: "tests", class: "Milestone3" }] },
      { id: "m4", title: "Cancellation", lessons: ["D2.6"], about: "The token reaches the source, the channel and each read; a cancelled run returns what it has, and nothing of it still runs.", checks: [{ type: "tests", class: "Milestone4" }] },
      { id: "m5", title: "The command line, tested and committed", lessons: ["D2.6", "D2.10"], about: "Index a folder or the demo library, answer one word a line, stop cleanly on Ctrl+C; five or more of your own tests without sleeps; no warnings; committed.",
        checks: [
          { type: "source", path: "src/Indexer.Cli", contains: ["CancelKeyPress"] },
          { type: "source", path: "tests/Indexer.Tests", forbids: ["Thread\\.Sleep"] },
          { type: "run", project: "src/Indexer.Cli", stdin: "tea\nBiscuits\nunicorn\nquit\n", contains: ["Indexed 7 files, 1 failed.", "tea: kitchen.txt, letter.txt, shop.txt", "Biscuits: kitchen.txt", "unicorn: in no file", "Bye."] },
          { type: "owntests", prefix: "Indexer.Tests.", min: 5 }, { type: "warnings", max: 0 }, { type: "git" }
        ] }
    ],
    protected: ["Directory.Build.props", "tests/Indexer.Acceptance/Indexer.Acceptance.csproj", "tests/Indexer.Acceptance/FakeSource.cs", "tests/Indexer.Acceptance/Milestone1.cs", "tests/Indexer.Acceptance/Milestone2.cs", "tests/Indexer.Acceptance/Milestone3.cs", "tests/Indexer.Acceptance/Milestone4.cs", ".kurenai/validate.cs"],
    reward: { xp: 150, gold: 40, hp: 8 }
  });

})();

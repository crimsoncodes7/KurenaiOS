/* Kurenai OS — data/content/code-d2a.js
   Code · deepening module D2, Concurrency and parallelism · Part A ·
   Threads and shared data, D2.1–D2.5 (docs/code-plan.md §3.2), in the app
   on the FULL runtime (where: "sandbox", invariant 105).

   Threads and the pool (D2.1), await from the inside (D2.2), races (D2.3),
   locks (D2.4), deadlock and starvation (D2.5).

   The in-app runtime has ONE thread: the type Thread is not there at all
   (nor ThreadPool or Parallel), and blocking on an unfinished task throws
   PlatformNotSupportedException. So a program that needs two threads is
   either a {code} block from a real run on .NET 10, made so that its output
   is the same every time (a `cs` block, then a `txt` block "its output"), or
   it runs on the STEP SCHEDULER: a "thread" is an iterator that ends each
   machine step with a yield, and a string of letters chooses who moves next.
   Task.Run, async, lock, Monitor, Lock, Barrier and TaskCompletionSource do
   work in the app.

   THE STEP SCHEDULER (copy it exactly; D2B uses it too). The constant RUN:

     static void Run(string order, params IEnumerator<string>[] threads)
     {
         foreach (char who in order)
         {
             var thread = threads[who - 'A'];
             if (thread.MoveNext()) Console.WriteLine($"{who}: {thread.Current}");
         }
     }

   A thread does its step, then yields what it did. A turn given to a thread
   that has finished is skipped:

     int likes = 10;
     Run("ABAB", Like(), Like());
     Console.WriteLine($"likes: {likes}");

     IEnumerator<string> Like()
     {
         int seen = likes;
         yield return $"reads {seen}";
         likes = seen + 1;
         yield return $"writes {seen + 1}";
     }

   A thread that must wait yields a line that begins with "waits" and tries
   again on its next turn: while (taken) yield return "waits for the lock";

   RUN TO THE END (D2.5). The constant RUNALL: after the given order it
   deals turns round and round, until all have finished or a whole round
   passes in which nobody did anything but wait:

     static string RunAll(string order, params IEnumerator<string>[] threads)
     {
         var waiting = new SortedSet<char>();
         var over = new HashSet<char>();
         foreach (char who in order) Step(who);
         bool moved = true;
         while (moved)
         {
             moved = false;
             for (int i = 0; i < threads.Length; i++) moved |= Step((char)('A' + i));
         }
         return waiting.Count == 0 ? "all finished" : $"deadlock: {string.Join(" and ", waiting)}";

         bool Step(char who)
         {
             var thread = threads[who - 'A'];
             waiting.Remove(who);
             if (!thread.MoveNext()) return over.Add(who);
             Console.WriteLine($"{who}: {thread.Current}");
             if (!thread.Current.StartsWith("waits")) return true;
             waiting.Add(who);
             return false;
         }
     }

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

  /* true when some lock (gate) block, braces or one statement, holds what re finds */
  function inGate(s, re) {
    var g = /\block\s*\(\s*gate\s*\)/g, m;
    while ((m = g.exec(s))) {
      for (var i = g.lastIndex, deep = 0; i < s.length; i++) {
        if (s[i] === "{") deep++;
        else if (s[i] === "}") { if (--deep <= 0) break; }
        else if (s[i] === ";" && deep === 0) break;
      }
      if (re.test(s.slice(g.lastIndex, i + 1))) return true;
    }
    return false;
  }

  /* the step scheduler, as the header gives it */
  var RUN = C`static void Run(string order, params IEnumerator<string>[] threads)
{
    foreach (char who in order)
    {
        var thread = threads[who - 'A'];
        if (thread.MoveNext()) Console.WriteLine($"{who}: {thread.Current}");
    }
}`;

  /* ================================================================
     D2.1 Processes, threads and the thread pool
     ================================================================ */
  K.add({ concepts: {
    "thread-memory": { name: "What a thread owns", lesson: "D2.1", about: "its own stack and place in the code; everything else is shared" },
    "time-slices": { name: "Time slices", lesson: "D2.1", about: "more threads than cores: each runs for a moment, then the next" },
    "thread-pool": { name: "The thread pool", lesson: "D2.1", about: "a few threads kept ready, taking jobs from a queue" },
    "start-then-join": { name: "Start all, then wait", lesson: "D2.1", about: "Task.Run for each part, await them all, combine" }
  } });
  lesson("D2.1", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "11.4 dealt with **waiting**: a download needs no processor, so one thread can look after many of them.",
        "Now think of work that is **not** waiting: resizing 5,000 photos. One processor core is busy the whole time, and the other seven do nothing.",
        "To use them, the program must do several things **at the same moment**. That needs **threads**. It also brings the hardest bugs in programming, which the rest of this part is about."
      ] },
      { table: { head: ["Word", "Meaning"], rows: [
        ["**process**", "one running program, with memory of its own that other programs cannot touch"],
        ["**thread**", "one line of work inside a process: it runs statements one after another"],
        ["**core**", "a part of the processor that runs one thread at a time (some run two)"],
        ["**concurrent**", "several jobs are in progress; they may be taking turns on one core"],
        ["**parallel**", "several jobs are running at the same moment, on different cores"]
      ] } },
      page("Core idea"),
      { callout: { t: "def", h: "Own and shared", body: ["Each thread has **its own place in the code and its own local variables** (its own stack). Everything on the heap, and every `static` field, is **shared** by all the threads of the process."] } },
      cs("a real second thread", C`var cook = new Thread(() => Cook("soup"));
cook.Start();
cook.Join();
Console.WriteLine("main: the soup is ready");

static void Cook(string dish)
{
    Console.WriteLine($"cook: {dish} started");
    Console.WriteLine($"cook: {dish} done");
}`),
      txt("its output", C`cook: soup started
cook: soup done
main: the soup is ready`),
      { ul: [
        "`new Thread(…)` makes a thread and gives it a method. It does not run yet.",
        "`Start()` lets it go. From here **two** threads are running: `cook`, and the one that runs your main program.",
        "`Join()` makes the main thread wait until `cook` has finished.",
        "Blocks like this one were run on a computer. The C# in this app has **one** thread, and the type `Thread` is not there at all."
      ] },
      { h: "Threads you can run here: the step scheduler" },
      run("model", "two threads, one shared counter, and a string that says whose turn it is", C`int packed = 0;                   // shared: both threads use this one
Run("ABABABAB", Worker("ham"), Worker("egg"));
Console.WriteLine($"packed: {packed}");

IEnumerator<string> Worker(string filling)
{
    int made = 0;                 // each thread has its own
    while (made < 3)
    {
        made++;
        packed++;
        yield return $"{filling} number {made}, {packed} packed";
    }
}

${RUN}`),
      { ul: [
        "Here a \"thread\" is an iterator (9.11). `yield return` ends **one step**, and says what the step did.",
        "`IEnumerator<string>` is one walk through an iterator: `MoveNext()` runs it to the next `yield`, and `Current` is what it yielded.",
        "`Run` reads the order from left to right: `A` is a turn for the first thread, `B` for the second. A turn for a thread that has finished is skipped.",
        "On a real computer **you do not choose the order**. The operating system does, and it differs from run to run. Here you choose it, so you can see what each order does."
      ] },
      page("Rules"),
      { table: { head: ["Each thread has its own…", "All threads share…"], rows: [
        ["place in the code (which statement is next)", "objects, arrays, strings and boxes on the heap"],
        ["parameters and local variables", "`static` fields"],
        ["chain of calls: who called whom", "open files, sockets and the console"],
        ["", "a local variable that a lambda or local function has **captured** (9.4)"]
      ] } },
      run("shared", "a copied number is private; a list is one object with two names", C`var basket = new List<string>();
int budget = 10;
Run("ABAB", Shop("tea", 3, budget, basket), Shop("cake", 4, budget, basket));
Console.WriteLine($"budget is still {budget}; basket: {string.Join(", ", basket)}");

static IEnumerator<string> Shop(string item, int price, int money, List<string> into)
{
    money -= price;
    yield return $"has {money} left";
    into.Add(item);
    yield return $"sees {into.Count} in the basket";
}

${RUN}`),
      { ul: [
        "`money` is a parameter, so each thread changes its own copy (3.2).",
        "`into` is also copied, but it is a **reference**: both copies point at one list (7.6).",
        "Threads may only disturb each other through what they share. So the less they share, the less can go wrong."
      ] },
      { h: "What you may rely on" },
      { ul: [
        "Within one thread, statements have their effects in the order you wrote them.",
        "Between two threads there is **no** order, unless something makes one. `Join()` does: after it, everything that thread did has happened, and you can see it.",
        "A thread runs its method once. When the method returns the thread is over: `Start()` a second time throws `ThreadStateException`.",
        "A **foreground** thread keeps the process alive until it ends. A **background** thread does not. `new Thread` gives a foreground one; the pool's threads are background."
      ] },
      cs("the process waits for a foreground thread, not for a background one", C`var watcher = new Thread(() => Thread.Sleep(Timeout.Infinite)) { IsBackground = true };
watcher.Start();

var saver = new Thread(() => { Thread.Sleep(200); Console.WriteLine("saver: done"); });
saver.Start();
Console.WriteLine("main: end of the program");`),
      txt("its output", C`main: end of the program
saver: done`),
      page("Variations"),
      { h: "The everyday way: Task.Run" },
      run("taskrun", "two halves of a sum, each on a pool thread", C`Task<int> low = Task.Run(() => SumOf(1, 500));
Task<int> high = Task.Run(() => SumOf(501, 1000));
Console.WriteLine($"{await low} + {await high} = {await low + await high}");

static int SumOf(int from, int to)
{
    int sum = 0;
    for (int i = from; i <= to; i++) sum += i;
    return sum;
}`),
      { ul: [
        "`Task.Run` puts the work in the queue of the **thread pool**: a set of threads that .NET keeps ready. A free one takes it.",
        "You get a `Task<int>` at once. `await` waits for it and gives you the result, without blocking a thread.",
        "Both are started **before** the first `await`. That is what lets them overlap."
      ] },
      { h: "Split, run, combine" },
      run("parts", "each task returns its own answer; nothing is shared while they work", C`int[] steps = { 8200, 4100, 12900, 7600, 9900, 3050, 15000, 6700 };
int parts = 3;

var tasks = new List<Task<int>>();
for (int p = 0; p < parts; p++)
{
    int from = steps.Length * p / parts, to = steps.Length * (p + 1) / parts;
    tasks.Add(Task.Run(() => steps[from..to].Max()));
}
int[] best = await Task.WhenAll(tasks);
Console.WriteLine($"best of each part: {string.Join(", ", best)}");
Console.WriteLine($"best of all: {best.Max()}");`),
      { ul: [
        "The bounds `length * p / parts` cover every item exactly once, even when the parts cannot be equal.",
        "`from` and `to` are declared **inside** the loop, so each lambda captures its own pair.",
        "All the tasks **read** one array. Reading together is safe as long as nobody writes."
      ] },
      { h: "Many jobs, few threads" },
      run("pool", "a pool of two: whoever is free takes the next job", C`var jobs = new Queue<(string Name, int Steps)>();
jobs.Enqueue(("logo", 1));
jobs.Enqueue(("poster", 4));
jobs.Enqueue(("icon", 1));
jobs.Enqueue(("photo", 2));

Run("ABABABAB", Worker(), Worker());

IEnumerator<string> Worker()
{
    while (jobs.TryDequeue(out var job))
        for (int s = 1; s <= job.Steps; s++)
            yield return $"{job.Name} {s}/{job.Steps}";
}

${RUN}`),
      { ul: [
        "`B` is busy with the poster for four turns. Meanwhile `A` does the other three jobs.",
        "No job is tied to a thread, and no thread is made for a job. That is the whole idea of a pool."
      ] },
      { h: "More threads than cores" },
      run("slices", "three threads on one core, with a short slice and a long one", C`foreach (int slice in new[] { 1, 3 })
{
    var ready = new Queue<(char Name, int Left)>();
    ready.Enqueue(('A', 5));
    ready.Enqueue(('B', 3));
    ready.Enqueue(('C', 4));
    string line = "";
    int switches = -1;
    while (ready.TryDequeue(out var t))
    {
        int go = Math.Min(slice, t.Left);
        line += new string(t.Name, go) + " ";
        switches++;
        if (t.Left > go) ready.Enqueue((t.Name, t.Left - go));
    }
    Console.WriteLine($"slice {slice}: {line} ({switches} switches)");
}`),
      { ul: [
        "The operating system's **scheduler** lets a thread run for a short **time slice**, then gives the core to another one that is ready.",
        "Each change is a **context switch**: save one thread's registers, load another's. It does no useful work.",
        "This is the simplest rule, **round robin**. Real schedulers also weigh priorities, and they can stop a thread between any two machine instructions."
      ] },
      page("Under the hood"),
      { ul: [
        "Starting a thread asks the operating system for a new one: it needs a record of its own and room for a stack. When it ends, all of that is given back.",
        "Giving a job to the pool puts an object in a queue, and wakes a thread that already exists.",
        "Measured on one busy laptop, four times: 1,000 threads, each started and joined in turn, took between half a second and six seconds. 1,000 jobs through the pool took between 1 and 340 milliseconds. The times change a lot from run to run; the order between the two did not."
      ] },
      { h: "How big is the pool?" },
      { ul: [
        "It adds threads **on demand** up to a minimum, which by default is the number of processors (`Environment.ProcessorCount`).",
        "Past that, .NET decides: it may add another thread, or let jobs wait until one is free. It tries to finish as many jobs a second as it can.",
        "There is **one** pool for the whole process. `Task.Run`, timers and the ends of async waits all use it.",
        "Nothing promises which thread runs a job, or in which order queued jobs start."
      ] },
      cs("a thousand jobs, far fewer threads", C`var used = new HashSet<int>();
var tasks = new List<Task>();
for (int i = 0; i < 1000; i++)
    tasks.Add(Task.Run(() => { lock (used) used.Add(Environment.CurrentManagedThreadId); }));
await Task.WhenAll(tasks);
Console.WriteLine($"1000 jobs, fewer than 100 threads: {used.Count < 100}");`),
      txt("its output", C`1000 jobs, fewer than 100 threads: True`),
      { ul: [ "`CurrentManagedThreadId` is a number for the thread that is running now. `lock` lets one thread at a time into the set: that is D2.4." ] },
      page("Pitfalls"),
      { h: "A method that needs an argument — CS1503" },
      run("pit-args", "Task.Run takes a method with no parameters", C`await Task.Run(Resize);

static void Resize(int photo) => Console.WriteLine($"photo {photo}");`),
      "The compiler says *cannot convert from 'method group' to 'System.Action'*: an `Action` takes nothing. Pass the argument inside a lambda: `Task.Run(() => Resize(7))`. A `Thread` gives the same error.",
      { h: "The loop variable, captured" },
      run("pit-loop", "three jobs that all look at one i", C`var jobs = new List<Action>();
for (int i = 1; i <= 3; i++) jobs.Add(() => Console.Write($"photo {i}  "));
foreach (var job in jobs) await Task.Run(job);
Console.WriteLine();`),
      "A `for` loop has **one** `i`, and it is 4 by the time the jobs run. Started straight from the loop on a real pool, they would print whatever `i` was at that moment: different each time. Copy it first: `int n = i;`. A `foreach` variable is new in every turn, so it is safe.",
      { h: "The program ends first" },
      cs("nobody waits for the backup", C`_ = Task.Run(async () =>
{
    await Task.Delay(500);
    Console.WriteLine("backup finished");
});
Console.WriteLine("end of the program");`),
      txt("its output", C`end of the program`),
      "Pool threads are background threads, so the process does not wait for them. Keep the task and `await` it before you leave.",
      { h: "An exception on another thread" },
      run("pit-throw", "a task keeps the exception until somebody awaits it", C`Task<int> read = Task.Run(() => int.Parse("12 cm"));
Console.WriteLine("started");
int cm = await read;
Console.WriteLine(cm);`),
      "The `FormatException` happened on the pool thread. The task stored it, and `await` throws it where you can catch it. A `Thread` has nowhere to store it, so an exception that its own method does not catch ends the **whole program**:",
      cs("the try is on the wrong thread", C`var worker = new Thread(() => throw new InvalidOperationException("the disk is full"));
try
{
    worker.Start();
    worker.Join();
}
catch (InvalidOperationException) { Console.WriteLine("caught"); }
Console.WriteLine("still running");`),
      txt("its output (the first line; the program ends here)", C`Unhandled exception. System.InvalidOperationException: the disk is full`),
      page("Choosing"),
      { table: { head: ["The work", "Use"], rows: [
        ["waits for a network, a disk or a timer", "`async` and `await` (11.5): no thread is needed while it waits"],
        ["keeps a core busy, and ends soon", "`Task.Run`: the pool"],
        ["one long list to work through in parts", "`Parallel.ForEach` or PLINQ (D2.9), which do the splitting"],
        ["blocks a thread for the life of the program", "a `Thread` of its own with `IsBackground = true`, or `TaskCreationOptions.LongRunning`"],
        ["is over in microseconds", "nothing: handing it over costs more than doing it"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 11.4 waiting without blocking; 11.6 `Task.WhenAll` and `Task.Run`; 9.11 iterators; 8.8 the stack and the heap; D1.7 where a captured variable lives.",
        "**Next:** D2.3 what goes wrong when threads share; D2.5 a pool with no free thread; D2.9 when splitting pays.",
        "**AQA:** 4.6.1.4 the operating system schedules the processor; 4.7.3.7 several cores speed up a program only if its work can be split."
      ] },
      page("Good practice"),
      { ul: [
        "Reach for `Task.Run`. Make a `Thread` only for the rare job that needs one of its own.",
        "Let each task work on its own part and **return** its answer. Combine the answers after `WhenAll`.",
        "Never write code that depends on which thread is quicker. If the order matters, wait for it.",
        "Every task you start, somebody awaits."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Take turns on one core*, *Marks in parts* and *A pool of workers*." ] },
      page("Quick reference"),
      run("qr", "start all, wait for all, combine", C`string[] pages = { "one two three", "four five", "six" };
var tasks = new List<Task<int>>();
foreach (string page in pages)
    tasks.Add(Task.Run(() => page.Split(' ').Length));

int[] counts = await Task.WhenAll(tasks);
Console.WriteLine($"{string.Join(" + ", counts)} = {counts.Sum()} words");`),
      { ul: [
        "Own: place in the code, parameters, locals. Shared: the heap, `static` fields, captured variables.",
        "`Task.Run(() => …)` gives work to the pool · `await` waits and brings back the result or the exception.",
        "`new Thread(…)`, `Start()`, `Join()`: a thread of your own.",
        "Pool threads are background threads: the process does not wait for them.",
        "No order between threads, unless you wait for one."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS1503", "`Task.Run` or `Thread` was given a method with parameters", "Pitfalls"],
        ["ThreadStateException", "`Start()` on a thread that was started before", "Rules"],
        ["\"Unhandled exception\" and the program is gone", "a `Thread`'s own method threw", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`int total = 0;
Run("AABBB", Adder(5), Adder(1));
Console.WriteLine(total);

IEnumerator<string> Adder(int n)
{
    int mine = 0;
    while (mine < 3 * n)
    {
        mine += n;
        total += n;
        yield return $"{mine} of {total}";
    }
}

${RUN}`, why: "`mine` belongs to each thread, `total` to both. A moves twice (5, 10), then B three times (1, 2, 3).", concepts: ["thread-memory"] },
        { id: "p2", src: C`var ready = new Queue<(char Name, int Left)>();
ready.Enqueue(('P', 3));
ready.Enqueue(('Q', 2));
while (ready.TryDequeue(out var t))
{
    int go = Math.Min(2, t.Left);
    Console.Write(new string(t.Name, go));
    if (t.Left > go) ready.Enqueue((t.Name, t.Left - go));
}
Console.WriteLine();`, why: "A slice is 2: P uses two and goes to the back with one left, Q uses its two and is done, then P ends.", concepts: ["time-slices"] },
        { id: "p3", src: C`var jobs = new Queue<int>();
foreach (int steps in new[] { 3, 1, 1, 1 }) jobs.Enqueue(steps);
Run("ABABAB", Worker(), Worker());

IEnumerator<string> Worker()
{
    int done = 0;
    while (jobs.TryDequeue(out int steps))
    {
        for (int s = 0; s < steps; s++) yield return "works";
        done++;
        yield return $"finished {done}";
    }
}

${RUN}`, why: "A holds the job of three steps, so it only works. B takes a short job, reports it, and takes the next.", concepts: ["thread-pool"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that all three results are waited for and arrive as an array, in order.", src: C`var tasks = new List<Task<int>>();
foreach (int n in new[] { 4, 5, 6 }) tasks.Add(Task.Run(() => n * n));
int[] squares = await Task.@@(tasks);
Console.WriteLine(string.Join(" ", squares));`, out: "16 25 36", answer: "WhenAll", concepts: ["start-then-join"] },
        { id: "f2", q: "Fill the gap with the end of part p, so that the parts cover all the items once.", src: C`int[] xs = { 1, 2, 3, 4, 5, 6, 7 };
int parts = 3;
for (int p = 0; p < parts; p++)
{
    int from = xs.Length * p / parts, to = @@;
    Console.Write(string.Join("", xs[from..to]) + " ");
}
Console.WriteLine();`, out: "12 34 567", answer: "xs.Length * (p + 1) / parts", concepts: ["start-then-join"] }
      ],
      bug: [
        { id: "b1", q: "Each job should print its own seat: 1 2 3.", src: C`var jobs = new List<Action>();
for (int seat = 1; seat <= 3; seat++)
    jobs.Add(() => Console.Write(seat + " "));
foreach (var job in jobs) await Task.Run(job);
Console.WriteLine();`, out: "1 2 3", fixedText: "prints 1 2 3", why: "All three lambdas captured the loop's one variable, which ends at 4. Copy it inside the loop: int mine = seat; and use mine.", concepts: ["thread-memory"] },
        { id: "b2", q: "The report must come after the work: saved, then all saved.", src: C`var save = Task.Run(async () =>
{
    await Task.Delay(100);
    Console.WriteLine("saved");
});
Console.WriteLine("all saved");
await save;`, out: "saved\nall saved", fixedText: "waits for the task first", why: "Task.Run returns at once, so the message comes before the work is done. Move await save; above it.", concepts: ["start-then-join"] }
      ]
    },
    flashcards: [
      ["What is the difference between a process and a thread?", "A process is a running program with memory of its own. A thread is one line of work inside it, and shares that memory."],
      ["What does each thread have to itself?", "Its place in the code, its chain of calls, and its parameters and local variables: its own stack."],
      ["What do all the threads of a process share?", "Everything on the heap, static fields, open files, and local variables captured by lambdas."],
      ["Concurrent or parallel: which one needs more than one core?", "Parallel: at the same moment. Concurrent jobs may take turns on one core."],
      ["What is a context switch?", "The core stops one thread and carries on with another: registers are saved and loaded. It does no useful work itself."],
      ["Why is the thread pool cheaper than a new thread for each job?", "Its threads already exist and are used again. A job only goes into a queue."],
      ["What does Join() promise?", "That thread has finished, and everything it did has happened and can be seen."],
      ["Which threads keep a process alive?", "Foreground threads. Background threads, such as the pool's, are cut off when the program ends."],
      ["A Task.Run job throws. Where does the exception come out?", "At the await of its task. Until then the task keeps it."]
    ],
    quiz: [
      { q: "Two threads run the same method. Which of these does each have its own copy of?", opts: ["a static field the method uses", "a list that was passed to both", "a local variable of the method", "an object made before they started"], ans: 2, why: "Locals live in the thread's own stack frame; objects and static fields are shared." },
      { q: "A machine has 4 cores and 40 threads are ready to run. What happens?", opts: ["36 of them wait until the first 4 end", "they take turns, a time slice each", "all 40 run at the same moment", "the program stops with an exception"], ans: 1, why: "The scheduler gives each a short slice, so all of them make progress, but only four at any moment." },
      { q: "`var t = Task.Run(Work);` returned. What do you know about Work?", opts: ["it has finished without an error", "it has started on a brand new thread", "it runs only when t is awaited", "it is queued, and may have started"], ans: 3, why: "Task.Run hands the job to the pool and returns at once; a free pool thread takes it when there is one." },
      { q: "A server resizes photos, about 20 ms of processor work for each. How should it start one?", opts: ["Task.Run for each photo", "new Thread for each photo", "async with Task.Delay", "one static thread and a sleep"], ans: 0, why: "Short work that keeps a core busy is what the pool is for: its threads are used again." },
      { q: "The main program ends while a pool thread is still writing a file. What happens?", opts: ["the process waits for it to finish", "the file is finished by the system", "the thread is cut off half way", "the main program is started again"], ans: 2, why: "Pool threads are background threads, so the process ends without them. Await the task first." }
    ]
  });
  K.add({ tasks: {
    "D2.1-slices": { lesson: "D2.1", title: "Take turns on one core", tier: "core", minutes: 20, concepts: ["time-slices", "thread-memory"],
      statement: ["Write a round-robin scheduler. The first line is the slice; each further line is a job, `NAME STEPS`. The jobs are ready in the order given.", "Take the job at the front and run it for one slice, or less if it has fewer steps left. If it is not finished it goes to the back.", "Print the timeline: for each turn `NAMExSTEPS`, separated by spaces. Then print each job's name and the step at which it finished, in the order they finish, as `NAME ends at T`."],
      starter: C`int slice = int.Parse(Console.ReadLine() ?? "1");
var ready = new Queue<(string Name, int Left)>();
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    ready.Enqueue((w[0], int.Parse(w[1])));
}
`,
      examples: [{ stdin: "2\nedit 3\nscan 2\nplay 5", out: "editx2 scanx2 playx2 editx1 playx2 playx1\nscan ends at 4\nedit ends at 7\nplay ends at 10" }],
      hidden: [{ stdin: "4\na 4", out: "ax4\na ends at 4" }, { stdin: "1\na 2\nb 1", out: "ax1 bx1 ax1\nb ends at 2\na ends at 3" }, { stdin: "10\nx 3\ny 12", out: "xx3 yx10 yx2\nx ends at 3\ny ends at 15" }],
      rules: [uses(/Dequeue\s*\(/, "Take the next job from the front of the queue.", "dequeue")],
      hints: ["Keep int clock = 0, a list of turns and a list of endings. Loop while (ready.TryDequeue(out var job)).", "int go = Math.Min(slice, job.Left); clock += go; then add $\"{job.Name}x{go}\" to the turns.", "If job.Left > go, Enqueue((job.Name, job.Left - go)). Otherwise the job ends now, at clock."],
      answer: C`int slice = int.Parse(Console.ReadLine() ?? "1");
var ready = new Queue<(string Name, int Left)>();
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    ready.Enqueue((w[0], int.Parse(w[1])));
}
var turns = new List<string>();
var endings = new List<string>();
int clock = 0;
while (ready.TryDequeue(out var job))
{
    int go = Math.Min(slice, job.Left);
    clock += go;
    turns.Add($"{job.Name}x{go}");
    if (job.Left > go) ready.Enqueue((job.Name, job.Left - go));
    else endings.Add($"{job.Name} ends at {clock}");
}
Console.WriteLine(string.Join(" ", turns));
foreach (string e in endings) Console.WriteLine(e);` },
    "D2.1-parts": { lesson: "D2.1", title: "Marks in parts", tier: "core", minutes: 20, concepts: ["start-then-join"],
      statement: ["Read a number of parts, then a line of whole-number marks. Split the marks into that many parts, in order: part p runs from `length * p / parts` up to, not including, `length * (p + 1) / parts`.", "Give each part to its own `Task.Run`, which returns the part's sum and how many marks in it are 70 or more. Start them all, wait for them with `Task.WhenAll`, then combine.", "Print `part P: SUM` for each part, from 1. Then print `mean M`, with one decimal place, and `N passed`."],
      starter: C`int parts = int.Parse(Console.ReadLine() ?? "1");
int[] marks = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
`,
      examples: [{ stdin: "3\n60 70 80 90 50 75 40", out: "part 1: 130\npart 2: 170\npart 3: 165\nmean 66.4\n4 passed" }],
      hidden: [{ stdin: "1\n70", out: "part 1: 70\nmean 70.0\n1 passed" }, { stdin: "4\n1 2 3", out: "part 1: 0\npart 2: 1\npart 3: 2\npart 4: 3\nmean 2.0\n0 passed" }, { stdin: "2\n100 0 100 2", out: "part 1: 100\npart 2: 102\nmean 50.5\n2 passed" }],
      rules: [uses(/Task\.Run\s*\(/, "Start each part with Task.Run.", "run"), uses(/Task\.WhenAll\s*\(/, "Wait for all of them with Task.WhenAll.", "whenall")],
      hints: ["In a for loop, work out from and to inside the body, so each lambda has its own. Add Task.Run(() => …) to a list.", "A task can return a tuple: Task.Run(() => (Sum: marks[from..to].Sum(), Passed: marks[from..to].Count(m => m >= 70))).", "var done = await Task.WhenAll(tasks); the mean is (double)done.Sum(d => d.Sum) / marks.Length, printed with :F1."],
      answer: C`int parts = int.Parse(Console.ReadLine() ?? "1");
int[] marks = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
var tasks = new List<Task<(int Sum, int Passed)>>();
for (int p = 0; p < parts; p++)
{
    int from = marks.Length * p / parts, to = marks.Length * (p + 1) / parts;
    tasks.Add(Task.Run(() =>
    {
        int sum = 0, passed = 0;
        for (int i = from; i < to; i++)
        {
            sum += marks[i];
            if (marks[i] >= 70) passed++;
        }
        return (sum, passed);
    }));
}
var done = await Task.WhenAll(tasks);
for (int p = 0; p < parts; p++) Console.WriteLine($"part {p + 1}: {done[p].Sum}");
Console.WriteLine($"mean {(double)done.Sum(d => d.Sum) / marks.Length:F1}");
Console.WriteLine($"{done.Sum(d => d.Passed)} passed");` },
    "D2.1-pool": { lesson: "D2.1", title: "A pool of workers", tier: "stretch", minutes: 30, concepts: ["thread-pool", "thread-memory"],
      statement: ["Simulate a thread pool. The first line is the number of workers; each further line is a job, `NAME STEPS`, queued in that order.", "Time goes in rounds. In each round the workers move in order, 1 first. A worker with no job takes the next one from the queue and does its first step at once; a worker with a job does one step of it. A worker that finished its job takes the next one in the **next** round.", "Write a worker as an iterator with its own local variables, one `yield return` for each step. When a worker takes a job, print `round R: worker W takes NAME`. At the end print `R rounds`."],
      starter: C`int workers = int.Parse(Console.ReadLine() ?? "1");
var jobs = new Queue<(string Name, int Steps)>();
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    jobs.Enqueue((w[0], int.Parse(w[1])));
}
`,
      examples: [{ stdin: "2\nlogo 1\nposter 4\nicon 1\nphoto 2", out: "round 1: worker 1 takes logo\nround 1: worker 2 takes poster\nround 2: worker 1 takes icon\nround 3: worker 1 takes photo\n4 rounds" }],
      hidden: [{ stdin: "1\na 2\nb 3", out: "round 1: worker 1 takes a\nround 3: worker 1 takes b\n5 rounds" }, { stdin: "3\na 2\nb 2", out: "round 1: worker 1 takes a\nround 1: worker 2 takes b\n2 rounds" }, { stdin: "2\na 1\nb 1\nc 1", out: "round 1: worker 1 takes a\nround 1: worker 2 takes b\nround 2: worker 1 takes c\n2 rounds" }],
      rules: [uses(/yield\s+return/, "A worker is an iterator: end each step with yield return.", "yield"), uses(/MoveNext\s*\(/, "Give each worker its turn with MoveNext().", "turn")],
      hints: ["int round = 0; is shared by all the workers. IEnumerator<int> Worker(int id): while (jobs.TryDequeue(out var job)) print the line, then a for loop with yield return s; for each step.", "Make a list of walks: Enumerable.Range(1, workers).Select(Worker).ToList(). In each round call MoveNext() on every one of them.", "A round counts only if somebody moved: round++ first, moved = false, then moved |= walk.MoveNext() for each. When nobody moved, stop and print round - 1."],
      answer: C`int workers = int.Parse(Console.ReadLine() ?? "1");
var jobs = new Queue<(string Name, int Steps)>();
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    jobs.Enqueue((w[0], int.Parse(w[1])));
}
int round = 0;
var walks = Enumerable.Range(1, workers).Select(Worker).ToList();
bool moved = true;
while (moved)
{
    round++;
    moved = false;
    foreach (var walk in walks) moved |= walk.MoveNext();
}
Console.WriteLine($"{round - 1} rounds");

IEnumerator<int> Worker(int id)
{
    while (jobs.TryDequeue(out var job))
    {
        Console.WriteLine($"round {round}: worker {id} takes {job.Name}");
        for (int s = 1; s <= job.Steps; s++) yield return s;
    }
}` }
  }, cards: {
    "uD21-own": { title: "Own or shared?", lesson: "D2.1", concepts: ["thread-memory"], kind: "predict",
      vary: function (r, n) {
        var a = 1 + r(4), b = 5 + r(4), order = pick(r, ["ABAB", "AABB", "ABBA", "BAAB"]), shared = n % 2 === 0;
        return { prompt: "What does this print?", label: shared ? "one counter outside the threads" : "a counter inside each thread", params: [],
          src: (shared ? "int sum = 0;\n" : "") + "Run(\"" + order + "\", Add(" + a + "), Add(" + b + "));\n\nIEnumerator<string> Add(int n)\n{\n" + (shared ? "" : "    int sum = 0;\n") + "    for (int i = 0; i < 2; i++)\n    {\n        sum += n;\n        yield return $\"{sum}\";\n    }\n}\n\n" + RUN,
          hint: "A variable declared inside the iterator belongs to one thread. One declared outside is shared by both." };
      } },
    "uD21-slices": { title: "Round robin", lesson: "D2.1", concepts: ["time-slices"], kind: "predict",
      vary: function (r, n) {
        var s = 1 + r(3), a = 2 + r(4), b = 1 + r(5), c = 1 + r(3);
        return { prompt: "What does this print?", label: "slice " + s + ", steps " + a + ", " + b + ", " + c, params: [],
          src: "var ready = new Queue<(char Name, int Left)>();\nready.Enqueue(('A', " + a + "));\nready.Enqueue(('B', " + b + "));\nready.Enqueue(('C', " + c + "));\nwhile (ready.TryDequeue(out var t))\n{\n    int go = Math.Min(" + s + ", t.Left);\n    Console.Write(new string(t.Name, go));\n    if (t.Left > go) ready.Enqueue((t.Name, t.Left - go));\n}\nConsole.WriteLine();",
          hint: "The front job runs for one slice at most. If it has steps left it goes to the back, behind the others." };
      } },
    "uD21-pool": { title: "Who takes which job?", lesson: "D2.1", concepts: ["thread-pool"], kind: "predict",
      vary: function (r, n) {
        var names = pick(r, [["wash", "dry", "iron", "fold"], ["cut", "sew", "press", "pack"], ["scan", "crop", "print", "bind"]]), long = r(2), st = [1, 1, 1, 1];
        st[long] = 2 + r(2);
        return { prompt: "What does this print?", label: "two workers, one long job", params: [],
          src: "var jobs = new Queue<(string Name, int Steps)>();\n" + names.map(function (w, i) { return "jobs.Enqueue((\"" + w + "\", " + st[i] + "));\n"; }).join("") + "Run(\"ABABAB\", Worker(), Worker());\n\nIEnumerator<string> Worker()\n{\n    while (jobs.TryDequeue(out var job))\n        for (int s = 1; s <= job.Steps; s++) yield return $\"{job.Name} {s}\";\n}\n\n" + RUN,
          hint: "A worker takes a new job only when its last one is finished. The queue is shared." };
      } },
    "uD21-join": { title: "Start all, wait, combine", lesson: "D2.1", concepts: ["start-then-join"], kind: "write",
      vary: function (r, n) {
        var f = pick(r, [["longest word", "Max(w => w.Length)", function (l) { return Math.max.apply(null, l.split(" ").map(function (w) { return w.length; })); }],
          ["number of words", "Length", function (l) { return l.split(" ").length; }],
          ["number of words with more than 3 letters", "Count(w => w.Length > 3)", function (l) { return l.split(" ").filter(function (w) { return w.length > 3; }).length; }]]);
        var best = r(2) === 0;
        var texts = ["red green blue\none two", "a bee ceased\nold song\nx", "sixteen\nten"];
        return { prompt: "Read lines until the end. For each line start a `Task.Run` that returns its " + f[0] + ". Start them all before you wait, and wait for them with one call. Then print the answers in the order of the lines, separated by spaces, and on the next line the " + (best ? "largest" : "sum") + " of them.",
          label: f[0] + ", then the " + (best ? "largest" : "sum"), params: [f[0], best ? "largest" : "sum"],
          starter: "var lines = new List<string>();\nwhile (Console.ReadLine() is string line) lines.Add(line);\n",
          cases: texts.map(function (t) { var v = t.split("\n").map(f[2]); return { stdin: t, out: v.join(" ") + "\n" + (best ? Math.max.apply(null, v) : v.reduce(function (x, y) { return x + y; }, 0)) }; }),
          rules: [uses(/Task\.Run\s*\(/, "Start each line with Task.Run.", "run"), uses(/WhenAll\s*\(/, "Wait for all of them with Task.WhenAll.", "whenall")],
          hint: "A list of Task<int>, filled in a foreach; then int[] answers = await Task.WhenAll(tasks);",
          answer: "var lines = new List<string>();\nwhile (Console.ReadLine() is string line) lines.Add(line);\nvar tasks = new List<Task<int>>();\nforeach (string text in lines) tasks.Add(Task.Run(() => text.Split(' ')." + f[1] + "));\nint[] answers = await Task.WhenAll(tasks);\nConsole.WriteLine(string.Join(\" \", answers));\nConsole.WriteLine(answers." + (best ? "Max" : "Sum") + "());" };
      } }
  } });

  /* ================================================================
     D2.2 What await really does
     ================================================================ */
  /* a context that is a queue, as a window has one */
  var DESK = C`class Desk : SynchronizationContext
{
    private readonly Queue<Action> waiting = new();

    public override void Post(SendOrPostCallback work, object? state)
    {
        Console.WriteLine("(posted to the desk)");
        waiting.Enqueue(() => work(state));
    }

    public void Drain()
    {
        SetSynchronizationContext(this);
        while (waiting.TryDequeue(out var next)) next();
        SetSynchronizationContext(null);
    }
}`;
  K.add({ concepts: {
    "await-pause": { name: "When await pauses", lesson: "D2.2", about: "a finished task: carry straight on; an unfinished one: return to the caller" },
    "completion-source": { name: "A task you finish yourself", lesson: "D2.2", about: "TaskCompletionSource: SetResult runs what was waiting" },
    "async-machine": { name: "The async state machine", lesson: "D2.2", about: "the method cut into pieces at its awaits, with its locals in fields" },
    "await-context": { name: "Where the rest runs", lesson: "D2.2", about: "the captured context, Post, and ConfigureAwait(false)" }
  } });
  lesson("D2.2", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "11.5 gave you the rule: `await` pauses the method and gives the thread back. Usually that is all you need.",
        "Then a question comes up that the rule cannot answer. **Which** thread runs the line after the `await`? Why did two lines print in that order? Why does a window freeze for ever on `.Result`?",
        "The answers are all in what the compiler does with an `async` method. It is less than you may think: a class, a number and a callback."
      ] },
      page("Core idea"),
      run("pause", "a task finished by hand, so you can see each step", C`var kettle = new TaskCompletionSource<int>();

Task tea = MakeTeaAsync(kettle.Task);
Console.WriteLine($"main: back again; tea finished: {tea.IsCompleted}");
kettle.SetResult(98);
Console.WriteLine($"main: tea finished: {tea.IsCompleted}");

static async Task MakeTeaAsync(Task<int> boiling)
{
    Console.WriteLine("tea: fill the kettle");
    int degrees = await boiling;
    Console.WriteLine($"tea: pour at {degrees} degrees");
}`),
      { ul: [
        "A `TaskCompletionSource<int>` holds a task that **you** finish. Its `Task` is unfinished until you call `SetResult`. No clock is involved, so the order is always the same.",
        "The call `MakeTeaAsync(…)` runs like any method, up to the first `await` that has to wait.",
        "There the method **returns** to its caller. It hands back a `Task` that is not finished yet.",
        "`SetResult(98)` finishes the kettle's task. That runs whatever was waiting for it: the **rest** of `MakeTeaAsync`."
      ] },
      { callout: { t: "def", h: "Continuation", body: ["The **rest of a method after an `await`**, kept as something that can be called later. `await` on an unfinished task means: *when you are done, call this*."] } },
      { table: { head: ["`await task` meets…", "What it does"], rows: [
        ["a task that is **finished**", "takes the result and goes on at once. No pause, no return"],
        ["a task that is **not finished**", "hands over the continuation, and returns to the caller"],
        ["a task that **failed** or was cancelled", "throws the stored exception, right here"]
      ] } },
      page("Rules"),
      run("ready", "the same method, once with a finished task and once without", C`var slow = new TaskCompletionSource<string>();

Task first = PrintAsync("cached", Task.FromResult("page 1"));
Console.WriteLine("-- after the first call");
Task second = PrintAsync("network", slow.Task);
Console.WriteLine("-- after the second call");
slow.SetResult("page 2");
await Task.WhenAll(first, second);

static async Task PrintAsync(string from, Task<string> source)
{
    Console.WriteLine($"{from}: asking");
    string page = await source;
    Console.WriteLine($"{from}: {page}");
}`),
      { ul: [
        "`async` does not start a thread and does not make anything later. Only an `await` that **has to wait** does.",
        "So code after a call may run before **or** after the method's last lines. If you need one order, `await` the call.",
        "One `await` waits once. In a loop, each turn asks again: finished, or not?"
      ] },
      { h: "Exceptions go into the task" },
      run("throws", "the call never throws, even for a mistake on the first line", C`Task<int> ages = ReadAgeAsync("minus one");
Console.WriteLine($"the call came back: {ages.Status}");
try { Console.WriteLine(await ages); }
catch (FormatException) { Console.WriteLine("the await threw"); }

static async Task<int> ReadAgeAsync(string text)
{
    int age = int.Parse(text);
    await Task.CompletedTask;
    return age;
}`),
      { ul: [
        "The compiler wraps the body in a `try`. An exception that leaves the body is stored, and the task's status is `Faulted` (or `Canceled`, for an `OperationCanceledException`).",
        "To refuse a bad argument **at the call**, use the shape of 9.11's iterators: a plain method that checks, and then returns the task of an `async` one."
      ] },
      page("Variations"),
      { h: "await, written out by hand" },
      run("byhand", "the three calls behind one await", C`var price = new TaskCompletionSource<int>();

var awaiter = price.Task.GetAwaiter();
Console.WriteLine($"finished already: {awaiter.IsCompleted}");
awaiter.OnCompleted(() => Console.WriteLine($"the rest: {awaiter.GetResult()} pounds"));

Console.WriteLine("main goes on");
price.SetResult(12);`),
      { ul: [
        "`GetAwaiter()` gives the object that `await` talks to.",
        "`IsCompleted` answers \"do I have to wait?\". `OnCompleted(…)` takes the continuation. `GetResult()` gives the value, or throws.",
        "In your own code, write `await`. This is only to see what is inside it."
      ] },
      { h: "Several methods in progress, one thread" },
      run("interleave", "three methods at once, finished in the order the answers come", C`string[] towns = { "Leeds", "York", "Hull" };
var answers = towns.Select(t => new TaskCompletionSource<int>()).ToArray();
var reports = towns.Select((t, i) => ReportAsync(t, answers[i].Task)).ToArray();

answers[2].SetResult(9);
answers[0].SetResult(7);
answers[1].SetResult(8);
await Task.WhenAll(reports);

static async Task ReportAsync(string town, Task<int> degrees)
{
    Console.WriteLine($"asking {town}");
    Console.WriteLine($"{town}: {await degrees} degrees");
}`),
      { ul: [ "Three methods were half done at the same time, and no second thread existed. This is **concurrent** but not parallel (D2.1)." ] },
      { h: "Turn an event into a task" },
      run("event", "a question box with an event, wrapped so that it can be awaited", C`var box = new QuestionBox();
Task<string> name = AskAsync(box, "Your name?");
box.Type("Mina");
Console.WriteLine($"hello, {await name}");

static Task<string> AskAsync(QuestionBox box, string question)
{
    var done = new TaskCompletionSource<string>();
    void Answered(string text)
    {
        box.Answered -= Answered;
        done.SetResult(text);
    }
    box.Answered += Answered;
    Console.WriteLine(question);
    return done.Task;
}

class QuestionBox
{
    public event Action<string>? Answered;
    public void Type(string text) => Answered?.Invoke(text);
}`),
      { ul: [
        "This is the main use of `TaskCompletionSource` in real programs: something finishes by calling you back, and you want to `await` it.",
        "The handler takes itself off the event first, so a second answer does not try to finish the task again."
      ] },
      { h: "Where the rest runs: the context" },
      run("context", "a desk that collects the work, as a window does", C`var desk = new Desk();
await ShowAsync(goBack: true);
await ShowAsync(goBack: false);

async Task ShowAsync(bool goBack)
{
    var answer = new TaskCompletionSource<string>();
    SynchronizationContext.SetSynchronizationContext(desk);     // we are at the desk
    Task load = LoadAsync(answer.Task, goBack);
    SynchronizationContext.SetSynchronizationContext(null);     // now we are not

    answer.SetResult("photo");
    Console.WriteLine($"loaded: {load.IsCompleted}");
    desk.Drain();
    Console.WriteLine($"loaded: {load.IsCompleted}");
}

static async Task LoadAsync(Task<string> answer, bool goBack)
{
    string what = await answer.ConfigureAwait(goBack);
    bool atDesk = SynchronizationContext.Current is Desk;
    Console.WriteLine($"showing the {what}, at the desk: {atDesk}");
}

${DESK}`),
      { ul: [
        "A **`SynchronizationContext`** says where work should run. Its `Post` takes a piece of work and sees that it runs **there**.",
        "A desktop app installs one whose `Post` puts work in the window's queue. The one UI thread takes from that queue, for ever.",
        "`await` **captures** the current context before it pauses. Afterwards it posts the rest to that context. That is why you may touch the window after an `await`.",
        "`ConfigureAwait(false)` says: do not go back. The rest runs on the thread that finished the task, or on a pool thread. The second run shows it: nothing was posted.",
        "A console app and ASP.NET Core have no such context. There the rest usually runs on a pool thread, because timers and networks finish their tasks there. After your own `SetResult` it runs on the thread that called it."
      ] },
      page("Under the hood"),
      { ul: [ "The compiler cuts the method at each `await` that may pause, the way it cuts an iterator at each `yield` (D1.1). Here is a method with two cuts, and the same method written by hand:" ] },
      cs("what you write", C`static async Task<int> TotalAsync(Task<int> food, Task<int> drink)
{
    int a = await food;
    int b = await drink;
    return a + b;
}`),
      run("machine", "the same thing as a class: a state, the locals as fields, one Next method", C`var food = new TaskCompletionSource<int>();
var drink = new TaskCompletionSource<int>();

var machine = new TotalMachine(food.Task, drink.Task);
machine.Next();
Console.WriteLine("main: back again");
food.SetResult(12);
Console.WriteLine("main: food is in");
drink.SetResult(5);
Console.WriteLine($"total {await machine.Total}");

class TotalMachine(Task<int> food, Task<int> drink)
{
    private int state;                                   // which piece comes next
    private int a, b;                                    // the local variables
    private readonly TaskCompletionSource<int> total = new();
    public Task<int> Total => total.Task;                // what the caller gets

    public void Next()
    {
        Console.WriteLine($"  Next, state {state}");
        if (state == 0)
        {
            state = 1;
            if (Pause(food)) return;
        }
        if (state == 1)
        {
            a = food.GetAwaiter().GetResult();
            state = 2;
            if (Pause(drink)) return;
        }
        b = drink.GetAwaiter().GetResult();
        total.SetResult(a + b);
    }

    private bool Pause(Task<int> task)
    {
        var awaiter = task.GetAwaiter();
        if (awaiter.IsCompleted) return false;           // no wait: go straight on
        awaiter.OnCompleted(Next);                       // call me when it is done
        return true;
    }
}`),
      { ul: [
        "`state` remembers which piece comes next. `Next` is called once at the start, and once after each real wait.",
        "`a` has to survive while the method is away, so it is a **field**, not a local on the stack (D1.7).",
        "The compiler's version calls `Next` **MoveNext**, catches exceptions and puts them in the task, and captures the context. In a release build it is a struct that moves to the heap only at the first real wait. A method that never waits stays cheap."
      ] },
      { h: "Which thread, on a computer?" },
      cs("a console app has no context to go back to", C`Console.WriteLine($"start: pool thread {Thread.CurrentThread.IsThreadPoolThread}");
await Task.CompletedTask;
Console.WriteLine($"after a finished task: pool thread {Thread.CurrentThread.IsThreadPoolThread}");
await Task.Delay(50);
Console.WriteLine($"after a real wait: pool thread {Thread.CurrentThread.IsThreadPoolThread}");`),
      txt("its output", C`start: pool thread False
after a finished task: pool thread False
after a real wait: pool thread True`),
      { ul: [ "During the delay **no** thread was running this code. The timer finished the task, and a pool thread ran the rest. So one call can run on several threads, one after another, never two at once.", "The first thread does not come back. In a console app it stands in the hidden `Main`, blocked until the whole program is done. In a server or a window the thread is free for other work." ] },
      page("Pitfalls"),
      { h: "await in a method that is not async — CS4032" },
      run("pit-notasync", "only an async method can be cut into pieces", C`Console.WriteLine(Total());

static int Total()
{
    int food = await Task.FromResult(12);
    return food;
}`),
      "The message ends with the cure: mark it `async` and return `Task<int>`. Then its caller must `await` it too. In a method that returns nothing the code is CS4033.",
      { h: "Finishing a task twice — InvalidOperationException" },
      run("pit-twice", "a task finishes once", C`var done = new TaskCompletionSource<string>();
done.SetResult("saved");
Console.WriteLine(done.TrySetResult("saved again"));
done.SetException(new IOException("disk full"));`),
      "`SetResult`, `SetException` and `SetCanceled` throw if the task is already finished. When two things may finish it, such as an answer and a timeout, use the `Try…` versions. They answer false to the one that came second.",
      { h: "A task that nobody finishes" },
      run("pit-never", "the failure is printed, and the caller waits for ever", C`var loader = new Loader();
Task<string> text = LoadAsync(loader);
loader.Fail("no connection");
Console.WriteLine($"finished: {text.IsCompleted}");

static Task<string> LoadAsync(Loader loader)
{
    var done = new TaskCompletionSource<string>();
    loader.Loaded += t => done.TrySetResult(t);
    loader.Failed += why => Console.WriteLine($"error: {why}");
    return done.Task;
}

class Loader
{
    public event Action<string>? Loaded;
    public event Action<string>? Failed;
    public void Finish(string text) => Loaded?.Invoke(text);
    public void Fail(string why) => Failed?.Invoke(why);
}`),
      "No error and no result: an `await` here would never come back. Every way the work can end must finish the task. Here: `done.TrySetException(new IOException(why))`.",
      { h: "SetResult runs other people's code" },
      run("pit-inline", "the listener runs inside your method, half way through it", C`var door = new TaskCompletionSource<string>();
bool open = false;
Task guest = WaitAsync();

door.SetResult("open");
open = true;
Console.WriteLine("door: finished opening");
await guest;

async Task WaitAsync()
{
    string state = await door.Task;
    Console.WriteLine($"guest: told it is {state}; really open: {open}");
}`),
      "With no context in the way, `SetResult` normally runs the continuation **before it returns**. So call it last, when your own data is right, and never while you hold a lock (D2.4). Or make the source with `TaskCreationOptions.RunContinuationsAsynchronously`: then the continuation goes to the pool.",
      page("Choosing"),
      { table: { head: ["You are writing…", "After an `await`"], rows: [
        ["code of a window or a page", "a plain `await`: you need to come back to the UI"],
        ["a library that others will call", "`ConfigureAwait(false)` on every `await`: you do not know their context, and you do not need it"],
        ["a console app or an ASP.NET Core server", "a plain `await`: there is no context to go back to"],
        ["a wrapper for an event or a callback", "`TaskCompletionSource`, and finish it on every path"],
        ["a wrapper for something that has an `…Async` method", "that method: no source needed"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 11.5 `async` and `await`; 11.8 what `.Result` does; D1.1 the iterator's state machine; 9.7 events.",
        "**Next:** D2.5 the deadlock that the context and `.Result` make together; D2.6 a source that a token can cancel; D2.10 async streams.",
        "**AQA:** 4.1.1.15 a paused method has left the call stack: its frame is gone and its variables are on the heap."
      ] },
      page("Good practice"),
      { ul: [
        "Read an `async` method as several short methods with gaps between them. In a gap, anything can change.",
        "After an `await`, check again what you checked before it: the window may be closed, the list may be shorter.",
        "Do not rely on the thread. Rely on the context if there is one, and on nothing if there is not."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *The hatch*, *A desk of your own* and *The machine by hand*." ] },
      page("Quick reference"),
      run("qr", "a task finished by hand", C`var ready = new TaskCompletionSource<int>();
Task<int> doubled = DoubleAsync(ready.Task);
Console.WriteLine(doubled.IsCompleted);
ready.SetResult(21);
Console.WriteLine(await doubled);

static async Task<int> DoubleAsync(Task<int> source) => 2 * await source;`),
      { ul: [
        "Finished task: go straight on. Unfinished: hand over the rest, return to the caller.",
        "`TaskCompletionSource<T>`: `Task` to await, `SetResult`, `SetException`, `SetCanceled`, and a `Try…` of each.",
        "The locals of an `async` method live in fields of its state machine.",
        "The rest goes to the captured `SynchronizationContext`; with `ConfigureAwait(false)`, or with no context, it does not."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS4032, CS4033", "`await` in a method that is not `async`", "Pitfalls"],
        ["InvalidOperationException", "a `TaskCompletionSource` finished twice", "Pitfalls"],
        ["an `await` that never comes back", "a path that never finishes the source", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`Task t = StepAsync(Task.CompletedTask);
Console.Write("main ");
await t;
Console.WriteLine();

static async Task StepAsync(Task wait)
{
    Console.Write("one ");
    await wait;
    Console.Write("two ");
}`, why: "The task is finished already, so the await does not pause: the whole method runs before the call returns.", concepts: ["await-pause"] },
        { id: "p2", src: C`var a = new TaskCompletionSource();
var b = new TaskCompletionSource();
Task x = PrintAsync("x", a.Task), y = PrintAsync("y", b.Task);
b.SetResult();
Console.Write("main ");
a.SetResult();
Console.WriteLine();

static async Task PrintAsync(string name, Task wait)
{
    await wait;
    Console.Write(name + " ");
}`, why: "Each SetResult runs the rest of the method that was waiting for it, before it returns: y first, then x.", concepts: ["completion-source"] },
        { id: "p3", src: C`var m = new Machine();
m.Next();
m.Next();
Console.WriteLine(m.Note);

class Machine
{
    private int state, count = 1;
    public string Note = "";
    public void Next()
    {
        switch (state)
        {
            case 0: count += 4; Note += $"a{count} "; state = 1; break;
            case 1: count *= 2; Note += $"b{count} "; state = 2; break;
        }
    }
}`, why: "count is a field, so it keeps its 5 between the two pieces. The second piece doubles it.", concepts: ["async-machine"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that the waiting method gets its answer.", src: C`var answer = new TaskCompletionSource<string>();
Task greet = GreetAsync(answer.Task);
answer.@@("Priya");
await greet;

static async Task GreetAsync(Task<string> name) => Console.WriteLine($"hi {await name}");`, out: "hi Priya", answer: "SetResult", concepts: ["completion-source"] },
        { id: "f2", q: "The context should collect the work and not run it yet. Fill the gap with the method to override.", src: C`var shelf = new Shelf();
shelf.Post(_ => Console.WriteLine("run"), null);
Console.WriteLine($"{shelf.Work.Count} waiting");
shelf.Work.Dequeue()();

class Shelf : SynchronizationContext
{
    public Queue<Action> Work = new();
    public override void @@(SendOrPostCallback d, object? state) => Work.Enqueue(() => d(state));
}`, out: "1 waiting\nrun", answer: "Post", concepts: ["await-context"] }
      ],
      bug: [
        { id: "b1", q: "The guest should be told the truth: ready, 3 plates.", src: C`var ready = new TaskCompletionSource();
int plates = 0;
Task guest = GuestAsync();
ready.SetResult();
plates = 3;
await guest;

async Task GuestAsync()
{
    await ready.Task;
    Console.WriteLine($"ready, {plates} plates");
}`, out: "ready, 3 plates", fixedText: "says 3 plates", why: "SetResult runs the guest's rest at once, before plates is set. Change the data first and call SetResult last.", concepts: ["completion-source"] },
        { id: "b2", q: "The call should be refused where it is made: refused, and nothing else.", src: C`try
{
    Task<int> t = HalveAsync(7);
    Console.WriteLine("accepted");
    Console.WriteLine(await t);
}
catch (ArgumentException) { Console.WriteLine("refused"); }

static async Task<int> HalveAsync(int n)
{
    if (n % 2 != 0) throw new ArgumentException("odd");
    await Task.CompletedTask;
    return n / 2;
}`, out: "refused", fixedText: "prints refused only", why: "In an async method the exception goes into the task, so the call succeeds. Check in a plain method that then returns the task of a local async function.", concepts: ["await-pause"] }
      ]
    },
    flashcards: [
      ["What does await do with a task that is already finished?", "Takes its result and goes straight on. The method does not pause and does not return to its caller."],
      ["What is a continuation?", "The rest of a method after an await, kept as something that can be called when the task finishes."],
      ["What is a TaskCompletionSource for?", "It holds a task that your own code finishes: to turn an event or a callback into something you can await."],
      ["Where do an async method's local variables live while it is paused?", "In fields of its state machine object on the heap: its stack frame has gone."],
      ["What number does the state machine keep, and why?", "Its state: which piece of the method to run next time it is called."],
      ["What does await capture before it pauses, so that a UI method comes back to the UI?", "The current SynchronizationContext. The rest is posted to it."],
      ["What does ConfigureAwait(false) ask for?", "Not to go back to the captured context. The rest may run on any thread."],
      ["Does an async method that throws on its first line throw at the call?", "No. The exception is stored in the task and comes out at the await."],
      ["Why call SetResult as the last thing a method does?", "It may run the waiting code at once, before it returns, and that code would see half-changed data."]
    ],
    quiz: [
      { q: "An `async` method is called, and its first `await` meets a finished task. What has the caller got so far?", opts: ["nothing: the method is still running", "a task that is waiting to be started", "a task running on a second thread", "an exception, as nothing was awaited"], ans: 0, why: "There is no pause at a finished task, so control has not come back to the caller yet." },
      { q: "In a window's code: `string s = await LoadAsync(); label.Text = s;`. Why is the second line allowed to touch the label?", opts: ["LoadAsync ran on the UI thread throughout", "the rest was posted to the window's context", "labels may be changed from any thread", "await makes a copy of the label first"], ans: 1, why: "await captured the UI's SynchronizationContext, and Post put the rest in the window's own queue." },
      { q: "A method pauses at its second `await`. What keeps its local variable `total`?", opts: ["the stack of the thread that called it", "the result of the task it waits for", "a static field shared by all its calls", "a field of its state machine object"], ans: 3, why: "The stack frame is gone when the method returns, so the compiler moves the locals to fields." },
      { q: "A method on a server does `await Task.Delay(1000);`. What does its pool thread do during that second?", opts: ["it sleeps inside the await", "it counts the milliseconds", "it is free for other work", "it is ended and made again"], ans: 2, why: "The method has returned, so the thread goes back to the pool. A timer finishes the task, and a pool thread runs the rest." },
      { q: "Two callbacks may each finish the same `TaskCompletionSource`: an answer and a timeout. Which call fits both?", opts: ["SetResult for one, SetException for the other", "TrySetResult and TrySetException", "SetResult inside an if on IsCompleted", "Dispose, then a new source for the second"], ans: 1, why: "The Try versions answer false to whoever came second; the others throw, and a check first can be overtaken." }
    ]
  });
  K.add({ tasks: {
    "D2.2-hatch": { lesson: "D2.2", title: "The hatch", tier: "core", minutes: 20, concepts: ["completion-source", "await-pause"],
      statement: ["A kitchen hatch: guests ask for a dish, and dishes become ready. Write `static async Task ServeAsync(string guest, Task<string> dish)`. It prints `GUEST waits`, awaits the dish, and prints `GUEST gets DISH`. If the dish is ready already it prints only `GUEST gets DISH`.", "Read commands until the end. `ask GUEST` calls `ServeAsync` for that guest. `ready GUEST DISH` finishes that guest's task. Either may come first.", "At the end print `still waiting: ` and the guests whose dish never came, in alphabetical order separated by `, `, or `still waiting: nobody`. Use one `TaskCompletionSource<string>` for each guest, and no delays."],
      starter: C`while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
}
`,
      examples: [{ stdin: "ask Ann\nask Bo\nready Bo soup\nready Cy cake\nask Cy", out: "Ann waits\nBo waits\nBo gets soup\nCy gets cake\nstill waiting: Ann" }],
      hidden: [{ stdin: "ready Di tea\nask Di", out: "Di gets tea\nstill waiting: nobody" }, { stdin: "ask Zed\nask Al\nask Bo\nready Al pie", out: "Zed waits\nAl waits\nBo waits\nAl gets pie\nstill waiting: Bo, Zed" }],
      rules: [uses(/TaskCompletionSource\s*<\s*string\s*>/, "Use a TaskCompletionSource<string> for each guest.", "tcs"), uses(/async\s+Task\s+ServeAsync\s*\(/, "Write async Task ServeAsync(…).", "serve"), noUse(/Task\.Delay|Thread\.|Task\.Run/, "No delays and no other threads: SetResult is enough.")],
      hints: ["Keep a Dictionary<string, TaskCompletionSource<string>>. A local function Hatch(guest) finds the guest's source, or makes one: either command may be the first.", "In ServeAsync: if (!dish.IsCompleted) print that the guest waits. Then string d = await dish;", "At the end, a guest is still waiting if he asked and his source's Task.IsCompleted is false. Keep the guests who asked in a list."],
      answer: C`var hatch = new Dictionary<string, TaskCompletionSource<string>>();
var asked = new List<string>();
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    var source = Hatch(w[1]);
    if (w[0] == "ask")
    {
        asked.Add(w[1]);
        _ = ServeAsync(w[1], source.Task);
    }
    else source.SetResult(w[2]);
}
var left = asked.Where(g => !hatch[g].Task.IsCompleted).Order().ToList();
Console.WriteLine($"still waiting: {(left.Count == 0 ? "nobody" : string.Join(", ", left))}");

TaskCompletionSource<string> Hatch(string guest)
{
    if (!hatch.TryGetValue(guest, out var source))
        hatch[guest] = source = new TaskCompletionSource<string>();
    return source;
}

static async Task ServeAsync(string guest, Task<string> dish)
{
    if (!dish.IsCompleted) Console.WriteLine($"{guest} waits");
    string what = await dish;
    Console.WriteLine($"{guest} gets {what}");
}` },
    "D2.2-desk": { lesson: "D2.2", title: "A desk of your own", tier: "core", minutes: 25, concepts: ["await-context"],
      statement: ["Write the class `Desk`, a `SynchronizationContext` that keeps work in a queue. `Post` adds a piece of work. `Count` says how many are waiting. `Drain()` makes the desk the current context, runs the work in order until none is left, and puts `null` back as the context.", "The starter opens one window for each name while the desk is the current context. It then reads lines `NUMBER TEXT`: the answer for that window has arrived, from outside. It prints how much work is waiting, and drains the desk when a line says `run`."],
      starter: C`string[] names = (Console.ReadLine() ?? "").Split(' ');
var answers = names.Select(_ => new TaskCompletionSource<string>()).ToArray();
var desk = new Desk();

SynchronizationContext.SetSynchronizationContext(desk);
for (int i = 0; i < names.Length; i++) _ = ShowAsync(names[i], answers[i].Task);
SynchronizationContext.SetSynchronizationContext(null);

while (Console.ReadLine() is string line)
{
    if (line == "run") { desk.Drain(); continue; }
    string[] w = line.Split(' ', 2);
    answers[int.Parse(w[0]) - 1].SetResult(w[1]);
    Console.WriteLine($"{desk.Count} waiting");
}
Console.WriteLine($"end: context {(SynchronizationContext.Current is null ? "none" : "left behind")}");

static async Task ShowAsync(string name, Task<string> answer)
{
    string text = await answer;
    string where = SynchronizationContext.Current is Desk ? "at the desk" : "somewhere else";
    Console.WriteLine($"{name} shows {text} {where}");
}
`,
      examples: [{ stdin: "news map\n2 roads\n1 rain today\nrun", out: "1 waiting\n2 waiting\nmap shows roads at the desk\nnews shows rain today at the desk\nend: context none" }],
      hidden: [{ stdin: "a b c\n1 x\nrun\n3 z\nrun", out: "1 waiting\na shows x at the desk\n1 waiting\nc shows z at the desk\nend: context none" }, { stdin: "a\n1 x", out: "1 waiting\nend: context none" }, { stdin: "a\nrun\n1 y\nrun", out: "1 waiting\na shows y at the desk\nend: context none" }],
      rules: [uses(/class\s+Desk\s*:\s*SynchronizationContext/, "Desk inherits from SynchronizationContext.", "class"), uses(/override\s+void\s+Post\s*\(/, "Override Post.", "post")],
      hints: ["public override void Post(SendOrPostCallback work, object? state) adds () => work(state) to a Queue<Action>.", "public int Count => queue.Count; the class goes below the static method.", "Drain: SetSynchronizationContext(this); while (queue.TryDequeue(out var next)) next(); then SetSynchronizationContext(null);"],
      answer: C`string[] names = (Console.ReadLine() ?? "").Split(' ');
var answers = names.Select(_ => new TaskCompletionSource<string>()).ToArray();
var desk = new Desk();

SynchronizationContext.SetSynchronizationContext(desk);
for (int i = 0; i < names.Length; i++) _ = ShowAsync(names[i], answers[i].Task);
SynchronizationContext.SetSynchronizationContext(null);

while (Console.ReadLine() is string line)
{
    if (line == "run") { desk.Drain(); continue; }
    string[] w = line.Split(' ', 2);
    answers[int.Parse(w[0]) - 1].SetResult(w[1]);
    Console.WriteLine($"{desk.Count} waiting");
}
Console.WriteLine($"end: context {(SynchronizationContext.Current is null ? "none" : "left behind")}");

static async Task ShowAsync(string name, Task<string> answer)
{
    string text = await answer;
    string where = SynchronizationContext.Current is Desk ? "at the desk" : "somewhere else";
    Console.WriteLine($"{name} shows {text} {where}");
}

class Desk : SynchronizationContext
{
    private readonly Queue<Action> queue = new();
    public int Count => queue.Count;

    public override void Post(SendOrPostCallback work, object? state) => queue.Enqueue(() => work(state));

    public void Drain()
    {
        SetSynchronizationContext(this);
        while (queue.TryDequeue(out var next)) next();
        SetSynchronizationContext(null);
    }
}` },
    "D2.2-machine": { lesson: "D2.2", title: "The machine by hand", tier: "stretch", minutes: 35, concepts: ["async-machine", "completion-source"],
      statement: ["Here is an `async` method: `static async Task<string> OrderAsync(Task<int> count, Task<int> price) { int n = await count; int p = await price; return $\"{n} for {n * p}\"; }`", "Write it as a class `OrderMachine`, without the words `async` and `await`. It takes the two tasks. `Next()` runs one piece, and hands itself to `OnCompleted` when it must wait. `Result` is the `Task<string>` for the caller.", "Print `piece S` at the start of every call to `Next`, where S is the state: 0, 1 or 2. The starter reads the two numbers in either order, `count N` and `price P`. If the first line is `ready`, both arrive before the machine starts, and there is only one call."],
      starter: C`var count = new TaskCompletionSource<int>();
var price = new TaskCompletionSource<int>();
string first = Console.ReadLine() ?? "";
OrderMachine? order = null;
if (first != "ready") { order = Begin(); Answer(first); }
while (Console.ReadLine() is string line) Answer(line);
order ??= Begin();
Console.WriteLine(order.Result.IsCompleted ? order.Result.Result : "not finished");

OrderMachine Begin()
{
    var m = new OrderMachine(count.Task, price.Task);
    m.Next();
    return m;
}

void Answer(string line)
{
    string[] w = line.Split(' ');
    (w[0] == "count" ? count : price).SetResult(int.Parse(w[1]));
}
`,
      examples: [{ stdin: "count 3\nprice 4", out: "piece 0\npiece 1\npiece 2\n3 for 12" }, { stdin: "price 4\ncount 3", out: "piece 0\npiece 1\n3 for 12" }],
      hidden: [{ stdin: "ready\ncount 2\nprice 10", out: "piece 0\n2 for 20" }, { stdin: "count 5", out: "piece 0\npiece 1\nnot finished" }],
      rules: [uses(/class\s+OrderMachine/, "Write the class OrderMachine.", "class"), uses(/OnCompleted\s*\(/, "Hand Next to OnCompleted when the machine must wait.", "oncompleted"), noUse(/\b(async|await)\b/, "No async and no await: that is the point.")],
      hints: ["Fields: int state, int n, and a TaskCompletionSource<string>. Result is that source's Task.", "Pause(task): var awaiter = task.GetAwaiter(); if (awaiter.IsCompleted) return false; awaiter.OnCompleted(Next); return true;", "Piece 0: state = 1; if (Pause(count)) return; then fall into piece 1: n = count's result; state = 2; if (Pause(price)) return; then the last piece."],
      answer: C`var count = new TaskCompletionSource<int>();
var price = new TaskCompletionSource<int>();
string first = Console.ReadLine() ?? "";
OrderMachine? order = null;
if (first != "ready") { order = Begin(); Answer(first); }
while (Console.ReadLine() is string line) Answer(line);
order ??= Begin();
Console.WriteLine(order.Result.IsCompleted ? order.Result.Result : "not finished");

OrderMachine Begin()
{
    var m = new OrderMachine(count.Task, price.Task);
    m.Next();
    return m;
}

void Answer(string line)
{
    string[] w = line.Split(' ');
    (w[0] == "count" ? count : price).SetResult(int.Parse(w[1]));
}

class OrderMachine(Task<int> count, Task<int> price)
{
    private int state;
    private int n;
    private readonly TaskCompletionSource<string> result = new();
    public Task<string> Result => result.Task;

    public void Next()
    {
        Console.WriteLine($"piece {state}");
        if (state == 0)
        {
            state = 1;
            if (Pause(count)) return;
        }
        if (state == 1)
        {
            n = count.GetAwaiter().GetResult();
            state = 2;
            if (Pause(price)) return;
        }
        int p = price.GetAwaiter().GetResult();
        result.SetResult($"{n} for {n * p}");
    }

    private bool Pause(Task<int> task)
    {
        var awaiter = task.GetAwaiter();
        if (awaiter.IsCompleted) return false;
        awaiter.OnCompleted(Next);
        return true;
    }
}` }
  }, cards: {
    "uD22-pause": { title: "Does this await pause?", lesson: "D2.2", concepts: ["await-pause"], kind: "predict",
      vary: function (r, n) {
        var w = pick(r, [["mix", "bake"], ["load", "show"], ["ask", "greet"]]), ready = n % 2 === 0;
        return { prompt: "What does this print?", label: ready ? "a finished task" : "an unfinished task", params: [],
          src: "var gate = new TaskCompletionSource();\n" + (ready ? "gate.SetResult();\n" : "") + "Task job = JobAsync(gate.Task);\nConsole.Write(\"main \");\n" + (ready ? "" : "gate.SetResult();\n") + "Console.Write(\"end \");\nawait job;\nConsole.WriteLine();\n\nstatic async Task JobAsync(Task wait)\n{\n    Console.Write(\"" + w[0] + " \");\n    await wait;\n    Console.Write(\"" + w[1] + " \");\n}",
          hint: "At a finished task the method goes straight on. At an unfinished one it returns, and SetResult runs the rest." };
      } },
    "uD22-order": { title: "Who carries on first?", lesson: "D2.2", concepts: ["completion-source"], kind: "predict",
      vary: function (r, n) {
        var names = pick(r, [["red", "green", "blue"], ["tea", "milk", "cake"], ["one", "two", "three"]]), o = pick(r, [[2, 0, 1], [1, 2, 0], [2, 1, 0], [1, 0, 2]]), k = 1 + r(2);
        return { prompt: "What does this print?", label: "three waiting methods", params: [],
          src: "var gates = new TaskCompletionSource[3];\nfor (int i = 0; i < 3; i++) gates[i] = new TaskCompletionSource();\nstring[] names = { \"" + names.join("\", \"") + "\" };\nfor (int i = 0; i < 3; i++) _ = SayAsync(names[i], gates[i].Task);\n" + o.map(function (g, i) { return "gates[" + g + "].SetResult();\n" + (i + 1 === k ? "Console.Write(\"| \");\n" : ""); }).join("") + "Console.WriteLine();\n\nstatic async Task SayAsync(string name, Task gate)\n{\n    await gate;\n    Console.Write(name + \" \");\n}",
          hint: "Each SetResult runs the rest of the one method that waits for that gate, before the next line of main." };
      } },
    "uD22-machine": { title: "Read an async machine", lesson: "D2.2", concepts: ["async-machine"], kind: "predict",
      vary: function (r, n) {
        var a = 2 + r(5), b = 2 + r(6), early = n % 2 === 0;
        return { prompt: "What does this print?", label: early ? "the second task is ready early" : "two real waits", params: [],
          src: "var x = new TaskCompletionSource<int>();\nvar y = new TaskCompletionSource<int>();\nvar m = new Machine(x.Task, y.Task);\n" + (early ? "y.SetResult(" + b + ");\n" : "") + "m.Next();\nx.SetResult(" + a + ");\n" + (early ? "" : "y.SetResult(" + b + ");\n") + "Console.WriteLine($\"{m.Calls} calls, {m.Sum}\");\n\nclass Machine(Task<int> x, Task<int> y)\n{\n    private int state;\n    public int Calls, Sum;\n    public void Next()\n    {\n        Calls++;\n        if (state == 0) { state = 1; if (Pause(x)) return; }\n        if (state == 1) { Sum += x.GetAwaiter().GetResult(); state = 2; if (Pause(y)) return; }\n        Sum += y.GetAwaiter().GetResult();\n    }\n    private bool Pause(Task<int> t)\n    {\n        var w = t.GetAwaiter();\n        if (w.IsCompleted) return false;\n        w.OnCompleted(Next);\n        return true;\n    }\n}",
          hint: "One call to start, and one more after each real wait. A task that is finished causes no wait." };
      } },
    "uD22-context": { title: "Posted, or run at once?", lesson: "D2.2", concepts: ["await-context"], kind: "predict",
      vary: function (r, n) {
        var back = n % 2 === 0, what = pick(r, ["photo", "chart", "map"]);
        return { prompt: "What does this print?", label: back ? "back to the context" : "ConfigureAwait(false)", params: [],
          src: "var queue = new Box();\nvar answer = new TaskCompletionSource<string>();\nSynchronizationContext.SetSynchronizationContext(queue);\n_ = ShowAsync();\nSynchronizationContext.SetSynchronizationContext(null);\nanswer.SetResult(\"" + what + "\");\nConsole.WriteLine($\"{queue.Work.Count} in the queue\");\nwhile (queue.Work.TryDequeue(out var next)) next();\n\nasync Task ShowAsync() => Console.WriteLine($\"shows the {await answer.Task" + (back ? "" : ".ConfigureAwait(false)") + "}\");\n\nclass Box : SynchronizationContext\n{\n    public Queue<Action> Work = new();\n    public override void Post(SendOrPostCallback d, object? s) => Work.Enqueue(() => d(s));\n}",
          hint: "A plain await posts the rest to the context that was current when it paused. ConfigureAwait(false) does not." };
      } },
    "uD22-wrap": { title: "Wait for the event", lesson: "D2.2", concepts: ["completion-source"], kind: "write",
      vary: function (r, n) {
        var k = pick(r, [["Bell", "Rang", "Ring", "string", "at the door"], ["Printer", "Printed", "Print", "string", "page 3"], ["Scale", "Settled", "Settle", "string", "4 kg"]]);
        var two = r(2) === 0;
        return { prompt: "Write `static Task<string> NextAsync(" + k[0] + " source)`. It returns a task that is finished by the **next** `" + k[1] + "` event, with the event's text. Later events must do no harm.",
          label: k[0] + "." + k[1] + (two ? ", twice" : ""), params: [k[0], k[1]],
          starter: "var source = new " + k[0] + "();\nTask<string> next = NextAsync(source);\nConsole.WriteLine(next.IsCompleted);\nwhile (Console.ReadLine() is string line) source." + k[2] + "(line);\nConsole.WriteLine(await next);\n\nclass " + k[0] + "\n{\n    public event Action<string>? " + k[1] + ";\n    public void " + k[2] + "(string text) => " + k[1] + "?.Invoke(text);\n}\n",
          cases: [{ stdin: k[4], out: "False\n" + k[4] }, { stdin: k[4] + "\nagain", out: "False\n" + k[4] }].concat(two ? [{ stdin: "a\nb\nc", out: "False\na" }] : []),
          rules: [uses(/TaskCompletionSource\s*<\s*string\s*>/, "Use a TaskCompletionSource<string>.", "tcs")],
          hint: "Subscribe with a handler that calls TrySetResult, then return the source's Task.",
          answer: "var source = new " + k[0] + "();\nTask<string> next = NextAsync(source);\nConsole.WriteLine(next.IsCompleted);\nwhile (Console.ReadLine() is string line) source." + k[2] + "(line);\nConsole.WriteLine(await next);\n\nstatic Task<string> NextAsync(" + k[0] + " source)\n{\n    var done = new TaskCompletionSource<string>();\n    source." + k[1] + " += text => done.TrySetResult(text);\n    return done.Task;\n}\n\nclass " + k[0] + "\n{\n    public event Action<string>? " + k[1] + ";\n    public void " + k[2] + "(string text) => " + k[1] + "?.Invoke(text);\n}" };
      } }
  } });

  /* ================================================================
     D2.3 Races, seen step by step
     ================================================================ */
  /* every order of a turns for A and b turns for B */
  var ORDERS = C`static IEnumerable<string> Orders(int a, int b)
{
    if (a == 0 && b == 0) yield return "";
    if (a > 0) foreach (string rest in Orders(a - 1, b)) yield return "A" + rest;
    if (b > 0) foreach (string rest in Orders(a, b - 1)) yield return "B" + rest;
}`;
  K.add({ concepts: {
    "lost-update": { name: "The lost update", lesson: "D2.3", about: "two threads read the same old value, and the second write wipes out the first" },
    "every-order": { name: "Trying every order", lesson: "D2.3", about: "list all the interleavings and count the bad ones: proof, not luck" },
    "check-then-act": { name: "Check, then act", lesson: "D2.3", about: "what was true at the check may be false at the act, with threads or with await" },
    "torn-read": { name: "Half-changed data", lesson: "D2.3", about: "a reader in the middle of a change of several steps" }
  } });
  lesson("D2.3", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "Two people press **Like** at the same moment. The counter was 10. It should be 12, and it is 11.",
        "Nothing crashed and no line is wrong. Run the program again and it is right, a hundred times in a row. Then it goes wrong once, on somebody else's computer.",
        "This is a **race**. You cannot find one by running the program and hoping. You find it by asking which **orders** are possible, and this lesson lets you try them one at a time."
      ] },
      page("Core idea"),
      run("race", "the same two threads, in two orders", C`foreach (string order in new[] { "AABB", "ABAB" })
{
    int likes = 10;
    Console.WriteLine($"order {order}");
    Run(order, Like(), Like());
    Console.WriteLine($"   likes: {likes}");

    IEnumerator<string> Like()
    {
        int seen = likes;
        yield return $"reads {seen}";
        likes = seen + 1;
        yield return $"writes {seen + 1}";
    }
}

${RUN}`),
      { ul: [
        "`likes++` looks like one action. For the machine it is several: **read** the value, **add** one, **write** it back.",
        "In the order `ABAB`, both threads read 10 before either has written. Both write 11. One like is gone: a **lost update**.",
        "Neither thread did anything wrong on its own. The fault is in the **order**, and your code allowed it.",
        "`Run` is D2.1's step scheduler: a letter is a turn, and each `yield return` ends one step."
      ] },
      { callout: { t: "def", h: "Data race", body: ["Two threads use the same data, **at least one of them writes**, and nothing in the program decides which comes first."] } },
      txt("the bad order as a picture: time goes down", C`likes    A                  B
 10      reads 10
 10                         reads 10
 11      writes 11
 11                         writes 11   <- wipes out A's like`),
      page("Rules"),
      { h: "What is one step?" },
      { table: { head: ["One step: nobody can see it half done", "Several steps"], rows: [
        ["reading or writing a `bool`, `char` or `int`, and the smaller number types", "`n++`, `n += 5`, `n = n + 1`"],
        ["reading or writing a `float`", "reading or writing a `decimal`, or a struct of several fields"],
        ["reading or writing a reference", "`list.Add(x)`, `dictionary[key] = x`"],
        ["", "`if (n > 0) n--;`"]
      ] } },
      { ul: [
        "The left column is what C# promises. An action nobody can see half done is called **atomic**.",
        "For `long` and `double`, C# makes no promise. On a 64-bit computer they are one step in practice.",
        "A race needs **both** halves: shared, and written. Data that nobody changes is safe to read from any number of threads.",
        "`List<T>`, `Dictionary<K, V>` and most other classes are **not** made for two threads when one of them writes. Not only the numbers go wrong: the collection itself may be damaged."
      ] },
      { h: "Which orders are possible?" },
      { ul: [
        "All of them that keep each thread's own steps in order. With 2 steps each there are 6; with 3 each, 20; with 10 each, 184,756.",
        "So you do not have to guess. For a small piece of code you can try **every** order:"
      ] },
      run("every", "read, add and write as three steps: all 20 orders", C`int right = 0, lost = 0;
foreach (string order in Orders(3, 3))
{
    int likes = 10;
    var threads = new[] { Like(), Like() };
    foreach (char who in order) threads[who - 'A'].MoveNext();
    if (likes == 12) { right++; Console.WriteLine($"right: {order}"); }
    else lost++;

    IEnumerator<int> Like()
    {
        int register = likes;  yield return 1;     // read
        register++;            yield return 2;     // add
        likes = register;      yield return 3;     // write
    }
}
Console.WriteLine($"{right + lost} orders: {right} right, {lost} lose a like");

${ORDERS}`),
      { ul: [
        "Only the two orders where one thread **finishes before the other starts** are right.",
        "`Orders` puts an A or a B in front, and lets recursion do the rest (12.6).",
        "This counts orders. It does not say how likely each is. On a real machine most runs give a right order, and that is why races hide."
      ] },
      page("Variations"),
      { h: "Check, then act" },
      run("ticket", "one ticket left, and two buyers who both looked", C`int tickets = 1;
Run("ABAB", Buy("Ann"), Buy("Bo"));
Console.WriteLine($"tickets left: {tickets}");

IEnumerator<string> Buy(string who)
{
    bool free = tickets > 0;
    yield return $"{who} sees a free seat: {free}";
    if (free)
    {
        tickets--;
        yield return $"{who} buys it";
    }
}

${RUN}`),
      { ul: [
        "The check was true when Bo made it. It was no longer true when he acted on it.",
        "The same shape is everywhere: `if (!File.Exists(p)) File.Create(p)`, `if (!cache.ContainsKey(k)) cache.Add(k, …)`, `if (x is null) x = Make()`."
      ] },
      { h: "A reader in the middle of a change" },
      run("torn", "the money is moved in two steps, and a report is made between them", C`int savings = 80, wallet = 20;
Run("ABBA", Move(30), Report());

IEnumerator<string> Move(int amount)
{
    savings -= amount;
    yield return $"takes {amount} from savings";
    wallet += amount;
    yield return $"puts {amount} in the wallet";
}

IEnumerator<string> Report()
{
    int first = savings;
    yield return $"reads savings: {first}";
    yield return $"reads wallet: {wallet}, so the total is {first + wallet}";
}

${RUN}`),
      { ul: [
        "The report changes nothing, and it is still wrong: £70 of £100. **Readers need protection too.**",
        "`savings + wallet == 100` is an **invariant**: a rule about the data that holds before and after each change, but not in the middle of one. Other threads must never see the middle."
      ] },
      { h: "A race with one thread" },
      run("await", "no second thread anywhere, and the update is still lost", C`int balance = 100;
var rentAnswer = new TaskCompletionSource();
var foodAnswer = new TaskCompletionSource();

Task rent = PayAsync("rent", 60, rentAnswer.Task);
Task food = PayAsync("food", 25, foodAnswer.Task);
rentAnswer.SetResult();
foodAnswer.SetResult();
await Task.WhenAll(rent, food);
Console.WriteLine($"balance {balance}, should be 15");

async Task PayAsync(string what, int amount, Task bank)
{
    int before = balance;
    Console.WriteLine($"{what}: sees {before}");
    await bank;
    balance = before - amount;
    Console.WriteLine($"{what}: writes {balance}");
}`),
      { ul: [
        "An `await` is a gap (D2.2). While the method is away, others change `balance`, and `before` is out of date.",
        "This happens in windows and web pages, where all your code runs on one thread. Between two `await`s nobody interrupts you there; **across** one, anybody may.",
        "The cure here: read the balance **after** the `await`, `balance -= amount;`, with no gap between reading and writing."
      ] },
      { h: "Not sharing" },
      run("own", "each thread counts for itself; the counts are added at the end", C`string[] votes = "yes no yes yes no yes no yes yes".Split(' ');
var tasks = new List<Task<int>>();
for (int p = 0; p < 3; p++)
{
    int from = votes.Length * p / 3, to = votes.Length * (p + 1) / 3;
    tasks.Add(Task.Run(() =>
    {
        int mine = 0;                       // a local: nobody else has it
        for (int i = from; i < to; i++)
            if (votes[i] == "yes") mine++;
        return mine;
    }));
}
int[] counts = await Task.WhenAll(tasks);
Console.WriteLine($"{string.Join(" + ", counts)} = {counts.Sum()} yes");`),
      { ul: [ "No order of steps can hurt this program: while the tasks run, they share only an array that nobody writes to. The best cure for a race is to have nothing to race for." ] },
      page("Under the hood"),
      { h: "count++ in the compiled program" },
      txt("what the compiler makes of N++, where N is a static int (read from the built program)", C`ldsfld   N       read N
ldc.i4.1         the number 1
add              add them
stsfld   N       write N`),
      { ul: [ "A thread can be stopped between any two of these, and on another core a second thread does not even have to wait for that." ] },
      { h: "On a real computer" },
      cs("two real threads, made to meet between the read and the write", C`int likes = 10;
using var bothHaveRead = new Barrier(2);
var a = new Thread(Like);
var b = new Thread(Like);
a.Start();
b.Start();
a.Join();
b.Join();
Console.WriteLine($"likes: {likes}");

void Like()
{
    int seen = likes;
    bothHaveRead.SignalAndWait();      // wait here until two threads have come
    likes = seen + 1;
}`),
      txt("its output, every time", C`likes: 11`),
      { ul: [
        "A `Barrier(2)` holds every thread that arrives until there are two. So both have read before either writes. This is how you **prove** a race with real threads.",
        "Without the barrier it is luck. Four threads that each did `n++` a million times gave 4,000,000 in one run on a laptop, and 2,370,290 in the next."
      ] },
      { h: "Order inside one thread, seen from another" },
      { ul: [
        "There is a second trap. The compiler and the processor may keep a value in a register, or swap steps, as long as the thread **itself** cannot tell. Another thread can."
      ] },
      cs("may never end: one thread waits for a plain bool", C`class Player
{
    private bool stop;                       // shared, and nothing protects it
    public void Stop() => stop = true;       // called by one thread
    public void Play() { while (!stop) { } } // run by another
}`),
      { ul: [
        "Built for release on .NET 10, a loop like this one never saw the change: it had read `stop` once and kept the answer. In a debug build it ended at once.",
        "So a race is not only about unlucky timing. Without protection you may not even assume that a write is **seen**.",
        "Locks (D2.4), `Interlocked` (D2.7), `Join`, and an `await` on the other thread's task all settle this second trap: what one thread wrote before that point, the other sees after it."
      ] },
      page("Pitfalls"),
      { h: "volatile, as a cure for everything — CS0677" },
      run("pit-volatile", "a volatile field must be a type that is read in one step", C`var stats = new Stats();
Console.WriteLine(stats.Views);

class Stats { public volatile long Views = 0; }`),
      "A `volatile` field is read and written afresh each time, so the loop above would end. It is only for types with one-step reads: a `long` is refused. And it does **not** make `Views++` one step: with a `volatile int` the like is still lost. Use a lock or `Interlocked`.",
      { h: "Changing a list that another thread is walking — InvalidOperationException" },
      run("pit-walk", "A reads the guests out while B lets one more in", C`var guests = new List<string> { "Ann", "Bo", "Cy" };
Run("ABA", ReadOut(), LetIn("Di"));

IEnumerator<string> ReadOut()
{
    foreach (string g in guests) yield return $"reads out {g}";
}

IEnumerator<string> LetIn(string name)
{
    guests.Add(name);
    yield return $"lets in {name}";
}

${RUN}`),
      "*Collection was modified* is the lucky case: you are told. The list only **tries** to notice this. With real threads it may miss it, or fail in some other way.",
      { h: "Two threads add the same key — ArgumentException" },
      run("pit-cache", "both looked, neither found it, both add it", C`var cache = new Dictionary<string, int>();
Run("ABAB", Load("logo"), Load("logo"));

IEnumerator<string> Load(string key)
{
    bool there = cache.ContainsKey(key);
    yield return $"is {key} there? {there}";
    if (!there) cache.Add(key, key.Length);
    yield return $"added {key}";
}

${RUN}`),
      "Check, then act again. With `cache[key] = …` the exception goes away and the race stays. The dictionary needs a lock (D2.4), or must be a `ConcurrentDictionary` (D2.7).",
      { h: "Curing it with a pause" },
      run("pit-sleep", "a pause after the work moves the bad orders; it does not remove them", C`foreach (int pause in new[] { 0, 2, 6 })
{
    int bad = 0, all = 0;
    foreach (string order in Orders(2, 2 + pause))
    {
        int likes = 0;
        var threads = new[] { Like(0), Like(pause) };
        foreach (char who in order) threads[who - 'A'].MoveNext();
        all++;
        if (likes != 2) bad++;

        IEnumerator<int> Like(int wait)
        {
            for (int i = 0; i < wait; i++) yield return 0;
            int seen = likes;
            yield return 1;
            likes = seen + 1;
            yield return 2;
        }
    }
    Console.WriteLine($"pause {pause}: {bad} bad orders of {all}");
}

${ORDERS}`),
      "`Thread.Sleep` or `Task.Delay` before a step makes the bug **rarer**, and so harder to find. The bad orders are still allowed. Remove them, do not make them unlikely.",
      page("Choosing"),
      { table: { head: ["You see…", "Do"], rows: [
        ["each thread could have its own copy", "give it one, and combine at the end. First choice"],
        ["data that never changes after it is made", "share it freely: records, immutable collections (D1.5)"],
        ["one number that everybody adds to", "`Interlocked` (D2.7)"],
        ["several values that must change together, or check-then-act", "a lock (D2.4)"],
        ["a dictionary or queue that everybody uses", "a concurrent collection (D2.7), a channel (D2.8)"],
        ["a value from before an `await`", "read it again after the `await`, or change it before"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** D2.1 what threads share; D2.2 the gap at an `await`; 9.11 iterators; 12.6 recursion.",
        "**Next:** D2.4 removes the bad orders with a lock; D2.5 what locks do to each other; D2.7 one-step updates.",
        "**AQA:** 4.10.5 concurrent access to a database: two users read a record, both write it back, and one update is lost. Record locks, serialisation, timestamp ordering and commitment ordering are the cures."
      ] },
      page("Good practice"),
      { ul: [
        "For every field, ask: who writes it, and which threads read it? Write the answer beside the field.",
        "Look for the three shapes: read–change–write, check–then–act, and several values that belong together.",
        "Do not trust a test that passed. It shows that one order was right.",
        "Keep shared, changing data in **one** class with few methods. Then there is one place to protect."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Follow the order*, *How many orders oversell?* and *Approved, but too late*." ] },
      page("Quick reference"),
      run("qr", "find the bad orders of a small piece of code", C`var bad = new List<string>();
foreach (string order in Orders(2, 2))
{
    int stock = 1;
    var threads = new[] { Take(), Take() };
    foreach (char who in order) threads[who - 'A'].MoveNext();
    if (stock < 0) bad.Add(order);

    IEnumerator<int> Take()
    {
        bool some = stock > 0;  yield return 1;
        if (some) stock--;      yield return 2;
    }
}
Console.WriteLine($"oversold by: {string.Join(" ", bad)}");

${ORDERS}`),
      { ul: [
        "Data race: shared, at least one writes, and no order between them.",
        "One step: reading or writing an `int`, a `bool` or a reference. Not one step: `++`, `+=`, a check and then an act.",
        "Between two steps, any other thread may do anything.",
        "An `await` between reading and writing is the same gap, on one thread.",
        "`volatile`, `Sleep` and \"it worked here\" are not cures."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0677", "a `volatile` field of a type that is not read in one step", "Pitfalls"],
        ["InvalidOperationException", "the collection changed while it was being walked", "Pitfalls"],
        ["ArgumentException", "the key was added by somebody else after your check", "Pitfalls"],
        ["a wrong total, now and then", "a lost update", "Core idea"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`int stock = 50;
Run("ABBA", Change(-20), Change(5));
Console.WriteLine($"stock {stock}");

IEnumerator<string> Change(int by)
{
    int seen = stock;
    yield return $"reads {seen}";
    stock = seen + by;
    yield return $"writes {stock}";
}

${RUN}`, why: "Both read 50. B writes 55, then A writes 30 from its old 50, so the delivery of 5 is lost.", concepts: ["lost-update"] },
        { id: "p2", src: C`int bad = 0;
foreach (string order in new[] { "AABB", "ABAB", "ABBA", "BAAB", "BABA", "BBAA" })
{
    int seats = 1;
    var t = new[] { Book(), Book() };
    foreach (char who in order) t[who - 'A'].MoveNext();
    if (seats < 0) bad++;

    IEnumerator<int> Book()
    {
        bool free = seats > 0;
        yield return 1;
        if (free) seats--;
        yield return 2;
    }
}
Console.WriteLine($"{bad} of 6");`, why: "Only AABB and BBAA let one thread finish before the other looks. In the other four both saw a free seat.", concepts: ["every-order", "check-then-act"] },
        { id: "p3", src: C`(int Pounds, int Pence) price = (4, 99);
Run("ABA", Change(), Read());

IEnumerator<string> Change()
{
    price.Pounds = 5;
    yield return "sets the pounds";
    price.Pence = 20;
    yield return "sets the pence";
}

IEnumerator<string> Read()
{
    yield return $"reads {price.Pounds}.{price.Pence}";
}

${RUN}`, why: "The reader comes between the two writes and sees a price that never existed: new pounds, old pence.", concepts: ["torn-read"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap with an order in which one of the two updates is lost. A does its first step first, and its last step last.", src: C`int n = 0;
Run("@@", Add(), Add());
Console.WriteLine(n);

IEnumerator<string> Add()
{
    int seen = n;
    yield return "reads";
    n = seen + 1;
    yield return "writes";
}

${RUN}`, out: "A: reads\nB: reads\nB: writes\nA: writes\n1", answer: "ABBA", concepts: ["lost-update"] },
        { id: "f2", q: "Each worker must count in a variable of its own and hand it back. Fill the gap.", src: C`int[] xs = { 4, 9, 12, 7, 15, 3 };
var low = Task.Run(() => Big(xs[..3]));
var high = Task.Run(() => Big(xs[3..]));
Console.WriteLine(await low + await high);

static int Big(int[] part)
{
    int mine = 0;
    foreach (int x in part) if (x > 8) mine++;
    @@
}`, out: "3", answer: "return mine;", concepts: ["lost-update"] }
      ],
      bug: [
        { id: "b1", q: "Two payments of 30 and 20 from 100 leave 50. Each waits for its own signal.", src: C`int balance = 100;
var first = new TaskCompletionSource();
var second = new TaskCompletionSource();
Task a = PayAsync(30, first.Task), b = PayAsync(20, second.Task);
first.SetResult();
second.SetResult();
await Task.WhenAll(a, b);
Console.WriteLine(balance == 50 ? "50 left" : "a payment is lost");

async Task PayAsync(int amount, Task go)
{
    int left = balance - amount;
    await go;
    balance = left;
}`, out: "50 left", fixedText: "prints 50 left", why: "`left` was worked out before the gap, so both start from 100. After the await, write balance -= amount; with nothing in between.", concepts: ["check-then-act", "lost-update"] },
        { id: "b2", q: "The report should never show a total other than 100, whatever the order. Make A do its work in one step that says takes and puts. Here the order is ABBA.", src: C`var money = new Pots(70, 30);
Run("ABBA", Move(10), Report());

IEnumerator<string> Move(int amount)
{
    money = money with { Savings = money.Savings - amount };
    yield return "takes";
    money = money with { Wallet = money.Wallet + amount };
    yield return "puts";
}

IEnumerator<string> Report()
{
    Pots now = money;
    yield return $"total {now.Savings + now.Wallet}";
}

${RUN}

record Pots(int Savings, int Wallet);`, out: "A: takes and puts\nB: total 100", fixedText: "A: takes and puts, then B: total 100", why: "Make the change in one write: money = new Pots(money.Savings - amount, money.Wallet + amount); and one yield, \"takes and puts\". The reader takes one reference, so it sees the old pair or the new one.", concepts: ["torn-read"] }
      ]
    },
    flashcards: [
      ["What makes a data race?", "Two threads use the same data, at least one writes, and nothing decides which comes first."],
      ["Which steps hide inside n++?", "Read n, add one, write n back. Another thread can come in between."],
      ["What is a lost update?", "Two threads read the same old value. The second write is based on it, and wipes out the first."],
      ["What does atomic mean?", "Nobody can see it half done. Reading or writing one int is atomic; n++ is not."],
      ["What goes wrong in `if (stock > 0) stock--;`?", "Another thread can take the last item between the check and the act."],
      ["Can a thread that only reads get a wrong answer?", "Yes. It may read in the middle of a change of several steps, when the data does not add up."],
      ["How can one thread have a race with itself?", "Across an await: another method changes the value during the gap, and the old copy is written back."],
      ["Why does Sleep not cure a race?", "The bad orders are still allowed. They only become rarer and harder to find."],
      ["What does volatile not do?", "It does not make n++ one step. It only makes each read and each write fresh."]
    ],
    quiz: [
      { q: "Two threads each run `total += 10;` once. total was 0. What may it be afterwards?", opts: ["20 only", "10 or 20", "0 or 20", "0, 10 or 20"], ans: 1, why: "Either one write is lost or none is. Each thread writes at least 10, so 0 is not possible at the end." },
      { q: "Ten threads read the same `Dictionary`, and nobody has written to it since they started. Is that safe?", opts: ["no: every shared object needs a lock", "only if each thread reads another key", "yes: with no writer there is no race", "only when it has fewer than ten keys"], ans: 2, why: "A race needs at least one writer. Reading together is fine, provided it was filled before they started." },
      { q: "A test with two threads passed 10,000 times. What does that show?", opts: ["that those runs had harmless orders", "that the code has no race in it", "that the machine has only one core", "that the threads ran one by one"], ans: 0, why: "A run tries one order. The bad one may need a timing that this machine rarely has." },
      { q: "In a window app, one method does `var n = items.Count; await SaveAsync(); label.Text = $\"{n} items\";`. What can go wrong?", opts: ["n is lost, as locals die at an await", "the label is changed on a pool thread", "Count is read by two threads at once", "n may be out of date after the await"], ans: 3, why: "While the method is away, the user can add an item. All on one thread, and still a stale value." },
      { q: "Three steps in A and three in B give 20 orders. Why are only two of them right for a counter?", opts: ["the scheduler favours those two", "one must finish before the other reads", "the others are against C#'s rules", "the others contain a pause"], ans: 1, why: "The second thread has to read what the first one wrote, so the first must have finished: AAABBB or BBBAAA." }
    ]
  });
  K.add({ tasks: {
    "D2.3-trace": { lesson: "D2.3", title: "Follow the order", tier: "core", minutes: 20, concepts: ["lost-update"],
      statement: ["Several tills change one stock number. The first line is the stock. The second line holds the change each till makes, such as `-3 10 -1`; till A makes the first, B the second, and so on. The third line is the order of their steps.", "A till has **three** steps: it reads the stock, adds its change in a variable of its own, and writes the result. Write it as an iterator, and give the turns in the order asked. A turn for a till that has finished does nothing.", "Print only the writes, as `A writes 7`, and then `stock S, should be T`. T is the stock with every change made. If the two are equal print only `stock S`."],
      starter: C`int stock = int.Parse(Console.ReadLine() ?? "0");
int[] changes = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
string order = Console.ReadLine() ?? "";
`,
      examples: [{ stdin: "10\n-3 5\nABABAB", out: "A writes 7\nB writes 15\nstock 15, should be 12" }, { stdin: "10\n-3 5\nBBBAAA", out: "B writes 15\nA writes 12\nstock 12" }],
      hidden: [{ stdin: "0\n1 1 1\nABCABCCBA", out: "C writes 1\nB writes 1\nA writes 1\nstock 1, should be 3" }, { stdin: "4\n6\nAAAAA", out: "A writes 10\nstock 10" }, { stdin: "5\n1 -1\nAABBAB", out: "A writes 6\nB writes 4\nstock 4, should be 5" }],
      rules: [uses(/yield\s+return/, "Write a till as an iterator: one yield return for each step.", "yield"), uses(/MoveNext\s*\(/, "Give a till its turn with MoveNext().", "turn")],
      hints: ["int stock is shared by all; IEnumerator<string> Till(int change) is a local function with its own int mine.", "Steps: int mine = stock; yield return \"\"; mine += change; yield return \"\"; stock = mine; yield return $\"writes {mine}\";", "int target = stock + changes.Sum(); before you start. In the loop, print only when MoveNext() is true and Current is not empty."],
      answer: C`int stock = int.Parse(Console.ReadLine() ?? "0");
int[] changes = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
string order = Console.ReadLine() ?? "";
int target = stock + changes.Sum();
var tills = changes.Select(Till).ToArray();
foreach (char who in order)
{
    var till = tills[who - 'A'];
    if (till.MoveNext() && till.Current != "") Console.WriteLine($"{who} {till.Current}");
}
Console.WriteLine(stock == target ? $"stock {stock}" : $"stock {stock}, should be {target}");

IEnumerator<string> Till(int change)
{
    int mine = stock;
    yield return "";
    mine += change;
    yield return "";
    stock = mine;
    yield return $"writes {mine}";
}` },
    "D2.3-orders": { lesson: "D2.3", title: "How many orders oversell?", tier: "stretch", minutes: 35, concepts: ["every-order", "check-then-act"],
      statement: ["A shop has T tickets and N buyers (N is at most 3), and no lock. A buyer has two steps: look whether `tickets > 0`, then, if it was so, take one.", "Read T and N on one line. Try **every** order of the buyers' steps, with a fresh shop for each. The letters are A, B, C, and every buyer has exactly two turns. Write a buyer as an iterator, one `yield return` for each step.", "Print how many orders there are, and how many of them oversell (the tickets go below 0). Then print the first bad order in alphabetical order, or `safe` if there is none."],
      starter: C`string[] w = (Console.ReadLine() ?? "").Split(' ');
int start = int.Parse(w[0]), buyers = int.Parse(w[1]);
`,
      examples: [{ stdin: "1 2", out: "6 orders, 4 oversell\nfirst: ABAB" }, { stdin: "2 2", out: "6 orders, 0 oversell\nsafe" }],
      hidden: [{ stdin: "1 3", out: "90 orders, 72 oversell\nfirst: ABABCC" }, { stdin: "2 3", out: "90 orders, 72 oversell\nfirst: AABCBC" }, { stdin: "1 1", out: "1 orders, 0 oversell\nsafe" }],
      rules: [uses(/yield\s+return/, "A buyer is an iterator with two steps.", "yield"), uses(/MoveNext\s*\(/, "Give the turns with MoveNext().", "turn")],
      hints: ["Orders(int[] left): when every number is 0, yield \"\". Otherwise, for each i with left[i] > 0: left[i]--, then for each rest in Orders(left) yield (char)('A' + i) + rest, then left[i]++.", "For each order: int tickets = start; make the buyers' iterators; give the turns. Declare tickets and the buyer's local function inside the loop, so each order starts fresh.", "Orders built this way come out in alphabetical order, so the first bad one you meet is the one to print."],
      answer: C`string[] w = (Console.ReadLine() ?? "").Split(' ');
int start = int.Parse(w[0]), buyers = int.Parse(w[1]);
int all = 0, bad = 0;
string first = "";
foreach (string order in Orders(Enumerable.Repeat(2, buyers).ToArray()))
{
    int tickets = start;
    var walks = Enumerable.Range(0, buyers).Select(_ => Buy()).ToArray();
    foreach (char who in order) walks[who - 'A'].MoveNext();
    all++;
    if (tickets < 0)
    {
        bad++;
        if (first == "") first = order;
    }

    IEnumerator<int> Buy()
    {
        bool free = tickets > 0;
        yield return 1;
        if (free) tickets--;
        yield return 2;
    }
}
Console.WriteLine($"{all} orders, {bad} oversell");
Console.WriteLine(bad == 0 ? "safe" : $"first: {first}");

static IEnumerable<string> Orders(int[] left)
{
    if (left.All(n => n == 0)) { yield return ""; yield break; }
    for (int i = 0; i < left.Length; i++)
    {
        if (left[i] == 0) continue;
        left[i]--;
        foreach (string rest in Orders(left)) yield return (char)('A' + i) + rest;
        left[i]++;
    }
}` },
    "D2.3-approve": { lesson: "D2.3", title: "Approved, but too late", tier: "core", minutes: 25, concepts: ["check-then-act"],
      statement: ["The starter pays out from one budget. `PayAsync` checks the budget, then awaits the manager's yes or no, then takes the money. Two requests can both pass the check, and the budget goes below 0.", "Repair `PayAsync` so that there is no gap between the check and the taking: take the money **before** the `await`, and put it back if the answer is no. Change nothing else.", "Commands: `ask NAME AMOUNT`, `yes NAME`, `no NAME`. A request that does not fit is refused at once."],
      starter: C`int budget = int.Parse(Console.ReadLine() ?? "0");
var answers = new Dictionary<string, TaskCompletionSource<bool>>();
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    if (w[0] == "ask")
    {
        answers[w[1]] = new TaskCompletionSource<bool>();
        _ = PayAsync(w[1], int.Parse(w[2]), answers[w[1]].Task);
    }
    else answers[w[1]].TrySetResult(w[0] == "yes");
}
Console.WriteLine($"budget {budget}");

async Task PayAsync(string name, int amount, Task<bool> manager)
{
    if (amount > budget) { Console.WriteLine($"{name}: refused"); return; }
    if (await manager)
    {
        budget -= amount;
        Console.WriteLine($"{name}: paid {amount}");
    }
    else Console.WriteLine($"{name}: not approved");
}
`,
      examples: [{ stdin: "100\nask Ann 70\nask Bo 60\nyes Ann\nyes Bo", out: "Bo: refused\nAnn: paid 70\nbudget 30" }],
      hidden: [{ stdin: "100\nask Ann 70\nno Ann\nask Bo 60\nyes Bo", out: "Ann: not approved\nBo: paid 60\nbudget 40" }, { stdin: "50\nask A 20\nask B 30\nask C 1\nno A\nask D 20\nyes D\nyes B", out: "C: refused\nA: not approved\nD: paid 20\nB: paid 30\nbudget 0" }],
      rules: [uses(/await\s+manager/, "Keep the await for the manager's answer.", "await"), noUse(/Task\.Delay|Task\.Run/, "No delays and no other threads.")],
      hints: ["The gap is the await. Which line must move so that the check and the act stand next to each other?", "if (amount > budget) refuse; then budget -= amount; at once. The money is now reserved.", "After the await: yes, print paid. No, budget += amount; and print not approved."],
      answer: C`int budget = int.Parse(Console.ReadLine() ?? "0");
var answers = new Dictionary<string, TaskCompletionSource<bool>>();
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    if (w[0] == "ask")
    {
        answers[w[1]] = new TaskCompletionSource<bool>();
        _ = PayAsync(w[1], int.Parse(w[2]), answers[w[1]].Task);
    }
    else answers[w[1]].TrySetResult(w[0] == "yes");
}
Console.WriteLine($"budget {budget}");

async Task PayAsync(string name, int amount, Task<bool> manager)
{
    if (amount > budget) { Console.WriteLine($"{name}: refused"); return; }
    budget -= amount;
    if (await manager) Console.WriteLine($"{name}: paid {amount}");
    else
    {
        budget += amount;
        Console.WriteLine($"{name}: not approved");
    }
}` }
  }, cards: {
    "uD23-lost": { title: "Is an update lost?", lesson: "D2.3", concepts: ["lost-update"], kind: "predict",
      vary: function (r, n) {
        var s = 10 * (1 + r(5)), a = 1 + r(9), b = 1 + r(9), order = ["AABB", "ABAB", "ABBA", "BABA", "BBAA", "BAAB"][n % 6];
        return { prompt: "What does this print?", label: "start " + s + ", order " + order, params: [],
          src: "int score = " + s + ";\nRun(\"" + order + "\", Add(" + a + "), Add(" + b + "));\nConsole.WriteLine(score);\n\nIEnumerator<string> Add(int n)\n{\n    int seen = score;\n    yield return $\"reads {seen}\";\n    score = seen + n;\n    yield return $\"writes {score}\";\n}\n\n" + RUN,
          hint: "The last write decides. What had that thread read?" };
      } },
    "uD23-check": { title: "Who gets the last one?", lesson: "D2.3", concepts: ["check-then-act"], kind: "predict",
      vary: function (r, n) {
        var left = 1 + r(2), three = n % 2 === 0, order = three ? pick(r, ["ABCABC", "AABCBC", "ABACBC", "ABBACC"]) : pick(r, ["AABB", "ABAB", "ABBA"]);
        return { prompt: "What does this print?", label: left + " left, order " + order, params: [],
          src: "int left = " + left + ";\nvar buyers = new[] { Buy()" + (three ? ", Buy(), Buy()" : ", Buy()") + " };\nforeach (char who in \"" + order + "\") buyers[who - 'A'].MoveNext();\nConsole.WriteLine(left);\n\nIEnumerator<int> Buy()\n{\n    bool some = left > 0;\n    yield return 1;\n    if (some) left--;\n    yield return 2;\n}",
          hint: "A buyer's first turn only looks. Its second turn acts on what it saw then, not on what is true now." };
      } },
    "uD23-orders": { title: "Count the orders that fail", lesson: "D2.3", concepts: ["every-order"], kind: "write",
      vary: function (r, n) {
        var k = pick(r, [["doubles x", "x * 2", "seen * 2"], ["adds 3 to x", "x + 3", "seen + 3"], ["takes 1 from x", "x - 1", "seen - 1"]]);
        var f = { "seen * 2": function (v) { return v * 2; }, "seen + 3": function (v) { return v + 3; }, "seen - 1": function (v) { return v - 1; } }[k[2]];
        var starts = [1, 5, 8];
        return { prompt: "Two threads each do one thing: it " + k[0] + ". A thread's first step reads x, its second writes the result. Read the start value of x. Try all the orders that `Orders(2, 2)` gives, with a fresh x each time, and print how many of them give the wrong end value, as `W wrong of N`.",
          label: "each thread " + k[0], params: [k[0]],
          starter: "int start = int.Parse(Console.ReadLine() ?? \"0\");\n\n" + ORDERS + "\n",
          cases: starts.map(function (s) { var good = f(f(s)), once = f(s); return { stdin: String(s), out: (good === once ? 0 : 4) + " wrong of 6" }; }),
          rules: [uses(/Orders\s*\(\s*2\s*,\s*2\s*\)[\s\S]*Orders|foreach[\s\S]*Orders\s*\(\s*2\s*,\s*2\s*\)/, "Loop over Orders(2, 2).", "orders"), uses(/MoveNext\s*\(/, "Give the turns with MoveNext().", "turn")],
          hint: "Inside the loop: int x = start; two iterators; one MoveNext for each letter. The right end value is the one you get when a thread finishes before the other starts.",
          answer: "int start = int.Parse(Console.ReadLine() ?? \"0\");\nint wrong = 0, all = 0, good = 0;\nforeach (string order in Orders(2, 2))\n{\n    int x = start;\n    var threads = new[] { Work(), Work() };\n    foreach (char who in order) threads[who - 'A'].MoveNext();\n    if (all++ == 0) good = x;\n    if (x != good) wrong++;\n\n    IEnumerator<int> Work()\n    {\n        int seen = x;\n        yield return 1;\n        x = " + k[2] + ";\n        yield return 2;\n    }\n}\nConsole.WriteLine($\"{wrong} wrong of {all}\");\n\n" + ORDERS };
      } },
    "uD23-torn": { title: "What does the reader see?", lesson: "D2.3", concepts: ["torn-read"], kind: "predict",
      vary: function (r, n) {
        var k = pick(r, [["home", "away"], ["width", "height"], ["left", "right"]]), a = 1 + r(5), b = 6 + r(4), order = ["ABA", "AAB", "BAA"][n % 3];
        return { prompt: "What does this print?", label: k[0] + " and " + k[1] + ", order " + order, params: [],
          src: "int " + k[0] + " = " + a + ", " + k[1] + " = " + b + ";\nRun(\"" + order + "\", Swap(), Read());\n\nIEnumerator<string> Swap()\n{\n    int old = " + k[0] + ";\n    " + k[0] + " = " + k[1] + ";\n    yield return \"sets " + k[0] + "\";\n    " + k[1] + " = old;\n    yield return \"sets " + k[1] + "\";\n}\n\nIEnumerator<string> Read()\n{\n    yield return $\"sees {" + k[0] + "} and {" + k[1] + "}\";\n}\n\n" + RUN,
          hint: "Between the two writes, one variable has its new value and the other still has its old one." };
      } }
  } });

  /* ================================================================
     D2.4 Locks
     ================================================================ */
  K.add({ concepts: {
    "critical-section": { name: "One at a time", lesson: "D2.4", about: "lock turns several steps into one, for everybody who uses the same lock" },
    "lock-choice": { name: "What to lock on", lesson: "D2.4", about: "one private, readonly Lock for each piece of data" },
    "short-locks": { name: "Hold it briefly", lesson: "D2.4", about: "copy inside, work outside; no await and no foreign code while holding" },
    "lock-owner": { name: "Who holds the lock", lesson: "D2.4", about: "the thread owns it: it may enter again, and only it may leave" }
  } });
  lesson("D2.4", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "D2.3 found the bad orders: a like is lost, a seat is sold twice, a report sees half a change.",
        "All of them need one thing: another thread comes **between** two steps that belong together.",
        "A **lock** closes that gap. While one thread is inside, every other thread that wants the same lock waits at the door."
      ] },
      page("Core idea"),
      run("lock", "four tasks, one counter, and no like is lost", C`var likes = new LikeCounter();
var tasks = new List<Task>();
for (int t = 0; t < 4; t++)
    tasks.Add(Task.Run(() =>
    {
        for (int i = 0; i < 1000; i++) likes.Add();
    }));
await Task.WhenAll(tasks);
Console.WriteLine($"{likes.Count} likes");

class LikeCounter
{
    private readonly Lock gate = new();
    private int count;

    public void Add()
    {
        lock (gate) { count++; }
    }

    public int Count { get { lock (gate) { return count; } } }
}`),
      { ul: [
        "`Lock` is a type made for this (.NET 9 and later). One object guards one piece of data.",
        "`lock (gate) { … }` means: wait until the lock is free, take it, run the block, give it back.",
        "The block is called a **critical section**. Only one thread at a time is in it, for each lock.",
        "On a computer these four tasks run on several cores, and the answer is 4000 **every** time."
      ] },
      { h: "The same thing, one step at a time" },
      run("steps", "B arrives while A is inside, and has to wait", C`int likes = 10;
bool taken = false;
Run("ABABABBB", Like(), Like());
Console.WriteLine($"likes: {likes}");

IEnumerator<string> Like()
{
    while (taken) yield return "waits for the lock";
    taken = true;
    int seen = likes;
    yield return $"takes the lock, reads {seen}";
    likes = seen + 1;
    yield return $"writes {seen + 1}";
    taken = false;
    yield return "gives the lock back";
}

${RUN}`),
      { ul: [
        "This is D2.3's counter with a model of a lock around it. B's turns are not lost work: it asks again until the lock is free.",
        "In the model, *is it free?* and *take it* are **one** step. The processor has special instructions that promise exactly that. A plain `bool` in real code does not: see Pitfalls."
      ] },
      page("Rules"),
      run("every", "with the lock, every one of 252 orders is right", C`int all = 0, wrong = 0;
foreach (string order in Orders(5, 5))
{
    int likes = 10;
    bool taken = false;
    var threads = new[] { Like(), Like() };
    foreach (char who in order + "ABABABABAB") threads[who - 'A'].MoveNext();
    all++;
    if (likes != 12) wrong++;

    IEnumerator<int> Like()
    {
        while (taken) yield return 0;
        taken = true;
        int seen = likes;
        yield return 1;
        likes = seen + 1;
        yield return 2;
        taken = false;
        yield return 3;
    }
}
Console.WriteLine($"{all} orders, {wrong} wrong");

${ORDERS}`),
      { ul: [
        "A lock does not choose who comes first. It makes sure that **whoever comes first finishes** before the next one starts.",
        "Those who wait are not promised a turn in the order they came.",
        "It works only if **everybody** who touches the data uses the **same** lock. That includes code that only reads: it could see half a change (D2.3).",
        "Taking a lock also makes everything visible that was written before the last thread gave it back.",
        "Nothing is guarded by itself. The link between `gate` and `count` is only in your head, so put them side by side and make both `private`."
      ] },
      { h: "It always opens again" },
      run("release", "an exception leaves the block, and the lock with it", C`var gate = new Lock();
try
{
    lock (gate)
    {
        Console.WriteLine($"inside: {gate.IsHeldByCurrentThread}");
        throw new InvalidOperationException("no paper");
    }
}
catch (InvalidOperationException e) { Console.WriteLine($"caught: {e.Message}"); }
Console.WriteLine($"outside: {gate.IsHeldByCurrentThread}");`),
      { ul: [ "`lock` is a `try`/`finally`: `return`, `break` and an exception all give it back. The data may still be half changed, though. Do what can fail **before** you change anything." ] },
      { h: "A lock belongs to a thread" },
      { table: { head: ["The rule", "What follows"], rows: [
        ["the thread that took it owns it", "only that thread can give it back"],
        ["the owner may take it again", "a locked method may call another one that uses the same lock"],
        ["it is free when the owner has left as often as it entered", "a nested `lock` does not open the door early"],
        ["everybody else waits, blocked", "a waiting thread does nothing at all: keep the wait short"]
      ] } },
      run("again", "one thread enters twice", C`var score = new Score();
score.AddTwice(5);
Console.WriteLine(score.Total);

class Score
{
    private readonly Lock gate = new();
    private int total;
    public int Total { get { lock (gate) return total; } }

    public void Add(int n) { lock (gate) total += n; }

    public void AddTwice(int n)
    {
        lock (gate)        // enters
        {
            Add(n);        // enters again: the same thread, so it need not wait
            Add(n);
        }
    }
}`),
      page("Variations"),
      { h: "Check and act in one block" },
      run("tickets", "100 buyers and 30 seats", C`var office = new BoxOffice(30);
var tasks = new List<Task<bool>>();
for (int i = 0; i < 100; i++) tasks.Add(Task.Run(office.TryBuy));
bool[] got = await Task.WhenAll(tasks);
Console.WriteLine($"{got.Count(g => g)} sold, {office.Left} left");

class BoxOffice(int seats)
{
    private readonly Lock gate = new();
    private int left = seats;
    public int Left { get { lock (gate) return left; } }

    public bool TryBuy()
    {
        lock (gate)
        {
            if (left == 0) return false;
            left--;
            return true;
        }
    }
}`),
      { ul: [
        "The check and the act are in **one** `lock`. Two locks, one for each, would leave the gap open.",
        "So the class offers one method, `TryBuy`. With a public `Left` and a separate `Buy()`, the **caller** would have the gap: `if (office.Left > 0) office.Buy();`."
      ] },
      { h: "Copy inside, work outside" },
      run("copy", "the lock is held for the copy, not for the slow part", C`var chat = new Chat();
chat.Join("Ann");
chat.Join("Bo");
chat.Send("hello");

class Chat
{
    private readonly Lock gate = new();
    private readonly List<string> members = new();

    public void Join(string name) { lock (gate) members.Add(name); }

    public void Send(string text)
    {
        string[] now;
        lock (gate) now = members.ToArray();       // quick
        foreach (string name in now)                // slow, and the lock is free
            Console.WriteLine($"to {name}: {text} (holding: {gate.IsHeldByCurrentThread})");
    }
}`),
      { ul: [
        "While `Send` talks to a slow network, others can still join.",
        "Return a **copy** from a property too. `return members;` hands out the list itself, and the caller walks it with no lock at all."
      ] },
      { h: "Make something once" },
      run("lazy", "twenty tasks ask for the settings; they are loaded once", C`int loads = 0;
var settings = new Lazy<string>(() =>
{
    loads++;
    return "dark theme";
});
var tasks = Enumerable.Range(0, 20).Select(_ => Task.Run(() => settings.Value));
string[] seen = await Task.WhenAll(tasks);
Console.WriteLine($"loaded {loads} time, everybody saw the same: {seen.All(s => s == "dark theme")}");`),
      { ul: [ "`Lazy<T>` holds the lock and the check for you: the first caller makes the value, the others wait for it. Write this rather than your own `if (x is null) x = …`." ] },
      { h: "An await in the middle" },
      run("async", "a SemaphoreSlim with one place is a lock that you may hold across an await", C`var gate = new SemaphoreSlim(1, 1);
int saved = 0;
var disk = new TaskCompletionSource();

Task a = SaveAsync("A", disk.Task);
Task b = SaveAsync("B", Task.CompletedTask);
disk.SetResult();
await Task.WhenAll(a, b);
Console.WriteLine($"saved {saved}");

async Task SaveAsync(string who, Task writing)
{
    await gate.WaitAsync();
    try
    {
        int seen = saved;
        Console.WriteLine($"{who} is in, sees {seen}");
        await writing;
        saved = seen + 1;
    }
    finally { gate.Release(); }
}`),
      { ul: [
        "`lock` refuses an `await` in its block. `WaitAsync` waits **without** blocking a thread, and `Release` in a `finally` gives the place back.",
        "It has no owner. So it cannot be entered twice: a method that holds it and waits for it again waits for ever. More in D2.7."
      ] },
      { h: "Do not wait for ever" },
      cs("TryEnter: take it if you can, or give up after a time", C`var gate = new Lock();
using var held = new ManualResetEventSlim();
using var tried = new ManualResetEventSlim();
var holder = new Thread(() =>
{
    lock (gate) { held.Set(); tried.Wait(); }
});
holder.Start();
held.Wait();
Console.WriteLine($"at once: {gate.TryEnter()}");
Console.WriteLine($"within 50 ms: {gate.TryEnter(50)}");
tried.Set();
holder.Join();
Console.WriteLine($"after the holder left: {gate.TryEnter()}");
gate.Exit();`),
      txt("its output", C`at once: False
within 50 ms: False
after the holder left: True`),
      { ul: [
        "`ManualResetEventSlim` is a gate that starts shut: `Wait()` blocks until somebody calls `Set()`. Here it makes sure that the holder really is inside.",
        "After a `TryEnter` that said true, **you** must call `Exit()`, in a `finally`."
      ] },
      page("Under the hood"),
      run("monitor", "what lock stands for, with a Lock and with a plain object", C`int n = 0;

var gate = new Lock();
using (gate.EnterScope())          // lock (gate) with a Lock
{
    n++;
}

object old = new();                // lock (old) with any other object
bool taken = false;
try
{
    Monitor.Enter(old, ref taken);
    n++;
}
finally { if (taken) Monitor.Exit(old); }

Console.WriteLine($"{n}, free again: {!gate.IsHeldByCurrentThread && !Monitor.IsEntered(old)}");`),
      { ul: [
        "Before .NET 9 every lock was the second kind: `Monitor` can use **any** object as a lock. You will see `private readonly object _lock = new();` in most existing code. It is still right.",
        "Keep a `Lock` in a variable of type `Lock`. As an `object` it would be locked the old way, which does not meet the new one: warning CS9216.",
        "A free lock costs very little: a few machine instructions, and no call to the operating system.",
        "A **taken** lock is dear. The thread tries again for a moment, then the system puts it to sleep and wakes it later: two context switches (D2.1).",
        "So what costs is not locking but **waiting**. One lock around everything makes ten threads as slow as one."
      ] },
      page("Pitfalls"),
      { h: "await inside a lock — CS1996" },
      run("pit-await", "the rest might run on another thread, which does not own the lock", C`var gate = new Lock();
int total = 0;
lock (gate)
{
    total += await Task.FromResult(5);
}
Console.WriteLine(total);`),
      "Do the `await` first and lock afterwards, or use a `SemaphoreSlim`. Calling `Monitor.Enter` and `Exit` yourself gets past the compiler, and shows why it is right:",
      cs("the lock was taken by one thread, and another tries to give it back", C`var gate = new object();
Monitor.Enter(gate);
Console.WriteLine($"mine: {Monitor.IsEntered(gate)}");
await Task.Delay(50);
Console.WriteLine($"mine after the await: {Monitor.IsEntered(gate)}");
try { Monitor.Exit(gate); }
catch (SynchronizationLockException) { Console.WriteLine("not yours to give back"); }`),
      txt("its output", C`mine: True
mine after the await: False
not yours to give back`),
      { h: "Locking on a number — CS0185" },
      run("pit-int", "a lock needs an object that everybody shares", C`int count = 0;
lock (count) { Console.WriteLine("inside"); }`),
      "An `int` is not a reference type. Boxing it by hand, `lock ((object)count)`, compiles and protects nothing: each time makes a **new** box, so nobody ever meets.",
      { h: "Two locks for one piece of data" },
      run("pit-two", "both hold a lock, and the like is lost all the same", C`int likes = 10;
bool homeLock = false, phoneLock = false;
Run("AABBABAB", LikeAtHome(), LikeOnPhone());
Console.WriteLine($"likes: {likes}");

IEnumerator<string> LikeAtHome()
{
    while (homeLock) yield return "waits";
    homeLock = true;
    yield return "takes the home lock";
    int seen = likes;
    yield return $"reads {seen}";
    likes = seen + 1;
    homeLock = false;
    yield return $"writes {seen + 1}";
}

IEnumerator<string> LikeOnPhone()
{
    while (phoneLock) yield return "waits";
    phoneLock = true;
    yield return "takes the phone lock";
    int seen = likes;
    yield return $"reads {seen}";
    likes = seen + 1;
    phoneLock = false;
    yield return $"writes {seen + 1}";
}

${RUN}`),
      "A lock only keeps out those who use the **same** one. `lock (new object())` is the extreme case: a new door for each visitor. So is an instance lock around a `static` field: each object has its own door to one shared room.",
      { h: "A lock that others can use too" },
      run("pit-string", "two classes, two string constants, one object", C`Console.WriteLine(ReferenceEquals(Mailer.Gate, Printer.Gate));

class Mailer { public const string Gate = "lock"; }
class Printer { public const string Gate = "lock"; }`),
      "Equal string constants are **one** object in .NET, so the mailer and the printer would block each other without knowing it. `lock (this)` and `lock (typeof(Order))` have the same fault: anybody can lock on them. Use a `private readonly` object made for the job.",
      { h: "Giving back a lock you do not hold — SynchronizationLockException" },
      run("pit-exit", "Exit without Enter", C`var gate = new Lock();
if (gate.TryEnter())
{
    try { Console.WriteLine("inside"); }
    finally { gate.Exit(); }
}
gate.Exit();`),
      "One `Exit` for each successful `Enter`, on the same thread. The `lock` statement never gets this wrong: use it unless you need `TryEnter`.",
      { h: "A bool is not a lock" },
      run("pit-bool", "looking and taking as two steps: both get in", C`bool taken = false;
Run("ABAB", Enter(), Enter());

IEnumerator<string> Enter()
{
    while (taken) yield return "waits";
    yield return "sees that it is free";
    taken = true;
    yield return "is inside";
}

${RUN}`),
      "This is check-then-act once more. Building a lock needs a step that looks **and** takes at once, such as `Interlocked.CompareExchange` (D2.7). Use the ones that exist.",
      page("Choosing"),
      { table: { head: ["You need…", "Use"], rows: [
        ["several steps on shared data, no `await` inside", "`lock` on a `Lock` (or on an `object`, before .NET 9)"],
        ["to give up if it is busy", "`TryEnter`, with a time"],
        ["the same across an `await`", "`SemaphoreSlim(1, 1)` and `WaitAsync` (D2.7)"],
        ["one number to add to, and nothing else", "`Interlocked` (D2.7)"],
        ["many readers, rare writers, and long reads", "`ReaderWriterLockSlim`, after measuring; or an immutable value that is replaced whole (D1.5)"],
        ["a value that is made once", "`Lazy<T>`"],
        ["no sharing at all", "nothing. Still the best (D2.3)"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** D2.3 the orders that a lock removes; D1.8 `try` and `finally`; 7.3 encapsulation: a private field is a field you can protect; T1.25 many clients of one server.",
        "**Next:** D2.5 two locks and two threads that wait for each other; D2.7 smaller tools; D2.9 why too much locking ends all speed-up.",
        "**AQA:** 4.10.5 a **record lock** is the same idea in a database: while one user edits the record, others cannot change it."
      ] },
      page("Good practice"),
      { ul: [
        "One `private readonly Lock` for each group of fields that belong together, declared right above them.",
        "Inside: only reading and changing those fields. No files, no network, no events, no calls to code you do not know.",
        "Lock in **every** method that touches the fields, readers too.",
        "Offer whole actions (`TryBuy`, `Move`), so that callers need no lock of their own."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *A safe purse*, *Tell them outside* and *A lock, from the inside*." ] },
      page("Quick reference"),
      run("qr", "a class that is safe for many threads", C`var shelf = new Shelf();
await Task.WhenAll(Enumerable.Range(1, 50).Select(i => Task.Run(() => shelf.Add($"book {i}"))));
Console.WriteLine($"{shelf.Titles().Length} books");

class Shelf
{
    private readonly Lock gate = new();
    private readonly List<string> titles = new();     // guarded by gate

    public void Add(string title) { lock (gate) titles.Add(title); }
    public string[] Titles() { lock (gate) return titles.ToArray(); }
}`),
      { ul: [
        "`lock (gate) { … }`: wait, enter, run, leave, whatever happens.",
        "Same data, same lock, everywhere, reads included.",
        "The owner is a thread: it may enter again; nobody else may leave for it.",
        "Copy inside, work outside. No `await` in a `lock`.",
        "Never lock on a string, `this`, a `Type` or anything public."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS1996", "`await` inside a `lock`", "Pitfalls"],
        ["CS0185", "`lock` on a value type", "Pitfalls"],
        ["CS9216 (warning)", "a `Lock` was turned into an `object`; `lock` on that uses the old way, and does not meet the new one", "Under the hood"],
        ["SynchronizationLockException", "`Exit` by a thread that does not hold the lock", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`bool taken = false;
Run("ABBAB", Visit(), Visit());

IEnumerator<string> Visit()
{
    while (taken) yield return "waits";
    taken = true;
    yield return "goes in";
    taken = false;
    yield return "goes out";
}

${RUN}`, why: "B asks twice while A is inside. A goes out on its second turn, and B's next turn finds the lock free.", concepts: ["critical-section"] },
        { id: "p2", src: C`var gate = new object();
lock (gate)
{
    lock (gate) { Console.Write(Monitor.IsEntered(gate) + " "); }
    Console.Write(Monitor.IsEntered(gate) + " ");
}
Console.WriteLine(Monitor.IsEntered(gate));`, why: "The same thread entered twice. Leaving the inner block takes one entry off, so it still holds the lock until it leaves the outer one.", concepts: ["lock-owner"] },
        { id: "p3", src: C`object a = 7, b = 7;
string c = "gate", d = "gate";
Console.WriteLine($"{ReferenceEquals(a, b)} {ReferenceEquals(c, d)}");`, why: "Each boxing makes a new object, so two threads would never meet at a. Equal string constants are one object, so strangers would meet at c.", concepts: ["lock-choice"] }
      ],
      fill: [
        { id: "f1", q: "The lock should be held only for the copy. Fill the gap.", src: C`var gate = new Lock();
var names = new List<string> { "Ann", "Bo" };
string[] now;
lock (gate) now = names.@@;
foreach (string n in now) Console.WriteLine($"{n} {gate.IsHeldByCurrentThread}");`, out: "Ann False\nBo False", answer: "ToArray()", concepts: ["short-locks"] },
        { id: "f2", q: "An async method needs a lock that it may hold across its await. Fill the gap with the call that waits for a place.", src: C`var gate = new SemaphoreSlim(1, 1);
await gate.@@();
try { await Task.CompletedTask; Console.WriteLine($"places left: {gate.CurrentCount}"); }
finally { gate.Release(); }
Console.WriteLine($"places left: {gate.CurrentCount}");`, out: "places left: 0\nplaces left: 1", answer: "WaitAsync", concepts: ["short-locks"] }
      ],
      bug: [
        { id: "b1", q: "The listener should be told outside the lock: news, held: False.", src: C`var feed = new Feed();
feed.Posted += t => Console.WriteLine($"{t}, held: {feed.Held}");
feed.Post("news");

class Feed
{
    private readonly Lock gate = new();
    private readonly List<string> items = new();
    public event Action<string>? Posted;
    public bool Held => gate.IsHeldByCurrentThread;

    public void Post(string text)
    {
        lock (gate)
        {
            items.Add(text);
            Posted?.Invoke(text);
        }
    }
}`, out: "news, held: False", fixedText: "says held: False", why: "Raise the event after the lock block. A listener is foreign code: it may be slow, or want a lock of its own.", concepts: ["short-locks"] },
        { id: "b2", q: "Both tills must use one lock. In this order B should have to wait, and the total should be 30.", src: C`int total = 0;
bool lockA = false, lockB = false;
Run("ABABABAB", Till(10, () => lockA, v => lockA = v), Till(20, () => lockB, v => lockB = v));
Console.WriteLine(total);

IEnumerator<string> Till(int amount, Func<bool> taken, Action<bool> set)
{
    while (taken()) yield return "waits";
    set(true);
    int seen = total;
    yield return $"in, reads {seen}";
    total = seen + amount;
    set(false);
    yield return "out";
}

${RUN}`, out: "A: in, reads 0\nB: waits\nA: out\nB: in, reads 10\nB: out\n30", fixedText: "B waits, total 30", why: "Each till has a lock of its own, so neither keeps the other out. Give both tills lockA.", concepts: ["lock-choice"] }
      ]
    },
    flashcards: [
      ["What does lock promise?", "While one thread is in the block, no other thread is in any block that locks on the same object."],
      ["What is a critical section?", "The steps that must not be interrupted by others who use the same data: the block inside the lock."],
      ["Why must a method that only reads the data lock too?", "Without the lock it can read in the middle of somebody else's change."],
      ["What should you lock on?", "A private readonly Lock (or object) made only for that, one for each group of fields that belong together."],
      ["Why never lock on a string or on this?", "Other code can lock on the same object, and you would block each other without knowing."],
      ["What happens to the lock if the block throws?", "It is given back: lock is a try with a finally. The data may be left half changed."],
      ["May a thread enter a lock that it already holds?", "Yes. It must then leave as often as it entered before the lock is free."],
      ["Why does the compiler refuse an await in a lock?", "The rest could run on another thread, and only the thread that took a lock can give it back."],
      ["What belongs inside a lock, and what does not?", "Inside: a few steps on the guarded fields. Outside: files, network, events and other people's code."]
    ],
    quiz: [
      { q: "`Add()` locks on `gate`. `Count` returns the field without a lock. What can happen?", opts: ["nothing: reading alone is always safe", "Count waits until every Add is done", "Count may see an old or unfinished state", "the compiler refuses the property"], ans: 2, why: "A lock keeps out only those who ask for it; a reader who does not ask may come in the middle." },
      { q: "A cache holds one lock while it downloads a missing page. What is the effect?", opts: ["everybody else waits for the download", "the download is done by all threads", "the page may be downloaded twice", "the lock is lost when the page comes"], ans: 0, why: "All who want the cache queue behind one slow network call. Download outside, lock to store the result." },
      { q: "A method that holds `gate` calls another method that also says `lock (gate)`. What happens?", opts: ["it waits for itself for ever", "it goes straight in, and counts to two", "the inner lock frees the outer one", "a SynchronizationLockException"], ans: 1, why: "The owner may enter again. The lock is free only when it has left as often as it entered." },
      { q: "Which is the best object to lock on in a class `Basket`?", opts: ["the basket itself, with lock (this)", "the string \"basket\", shared by all", "a new object made at each lock", "a private readonly Lock field"], ans: 3, why: "It is shared by all the methods of this basket and by nobody else." },
      { q: "Ten threads use one lock and are inside it nearly all the time. How fast is the program?", opts: ["about as fast as one thread", "about ten times one thread", "as fast as the number of cores", "it stops, as locks run out"], ans: 0, why: "Only one can be inside at a time, so the others wait. Hold the lock briefly to win anything." }
    ]
  });
  K.add({ tasks: {
    "D2.4-purse": { lesson: "D2.4", title: "A safe purse", tier: "core", minutes: 20, concepts: ["critical-section", "lock-choice"],
      statement: ["Write a class `Purse` that many tasks may use at once. It starts with an amount of coins. `bool TrySpend(int coins)` takes them if there are enough, and otherwise changes nothing and answers false. `void Add(int coins)` puts coins in. `int Coins` reads the amount.", "Guard the field with one `private readonly` lock, in every member. The starter sends in the tasks: first line the coins, then `spend N TIMES` or `add N TIMES`. It prints how many of each line's tasks succeeded."],
      starter: C`var purse = new Purse(int.Parse(Console.ReadLine() ?? "0"));
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    int coins = int.Parse(w[1]), times = int.Parse(w[2]);
    var tasks = Enumerable.Range(0, times).Select(_ => Task.Run(() =>
    {
        if (w[0] == "spend") return purse.TrySpend(coins);
        purse.Add(coins);
        return true;
    }));
    bool[] done = await Task.WhenAll(tasks);
    Console.WriteLine($"{line}: {done.Count(d => d)} of {times}, {purse.Coins} left");
}
`,
      examples: [{ stdin: "100\nspend 7 20\nadd 5 10\nspend 50 3", out: "spend 7 20: 14 of 20, 2 left\nadd 5 10: 10 of 10, 52 left\nspend 50 3: 1 of 3, 2 left" }],
      hidden: [{ stdin: "0\nspend 1 5\nadd 1 200\nspend 2 150", out: "spend 1 5: 0 of 5, 0 left\nadd 1 200: 200 of 200, 200 left\nspend 2 150: 100 of 150, 0 left" }, { stdin: "10\nspend 10 2", out: "spend 10 2: 1 of 2, 0 left" }],
      rules: [uses(/private\s+readonly\s+(Lock|object)\s+\w+/, "Lock on a private readonly field made for it.", "gate"), uses(/lock\s*\([\s\S]*lock\s*\([\s\S]*lock\s*\(/, "All three members need the lock: TrySpend, Add and Coins.", "all"), noUse(/lock\s*\(\s*(this|"|typeof)/, "Do not lock on this, a string or a type.")],
      hints: ["class Purse(int start) { private readonly Lock gate = new(); private int coins = start; … }", "In TrySpend the check and the change go in one lock block: if (coins < n) return false; coins -= n; return true;", "public int Coins { get { lock (gate) return coins; } }"],
      answer: C`var purse = new Purse(int.Parse(Console.ReadLine() ?? "0"));
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    int coins = int.Parse(w[1]), times = int.Parse(w[2]);
    var tasks = Enumerable.Range(0, times).Select(_ => Task.Run(() =>
    {
        if (w[0] == "spend") return purse.TrySpend(coins);
        purse.Add(coins);
        return true;
    }));
    bool[] done = await Task.WhenAll(tasks);
    Console.WriteLine($"{line}: {done.Count(d => d)} of {times}, {purse.Coins} left");
}

class Purse(int start)
{
    private readonly Lock gate = new();
    private int coins = start;

    public int Coins { get { lock (gate) return coins; } }

    public bool TrySpend(int n)
    {
        lock (gate)
        {
            if (coins < n) return false;
            coins -= n;
            return true;
        }
    }

    public void Add(int n) { lock (gate) coins += n; }
}` },
    "D2.4-outside": { lesson: "D2.4", title: "Tell them outside", tier: "core", minutes: 20, concepts: ["short-locks"],
      statement: ["`Auction` keeps the best bid. `Bid` is safe, but it holds its lock while it tells the watchers, and a watcher may be slow. Repair `Bid`: decide and change **inside** the lock, copy what you need, and call the watchers **outside** it.", "A bid counts only if it is higher than the best so far. A bid that is too low tells nobody. Each watcher prints whether the lock is held at that moment. A watcher named `late` joins during the first message: it must not be told that one, and must not disturb the loop."],
      starter: C`var auction = new Auction();
foreach (string name in (Console.ReadLine() ?? "").Split(' ')) auction.Watch(name);
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    Console.WriteLine($"{line}: {(auction.Bid(w[0], int.Parse(w[1])) ? "best" : "too low")}");
}

class Auction
{
    private readonly Lock gate = new();
    private readonly List<string> watchers = new();
    private int best;

    public void Watch(string name) { lock (gate) watchers.Add(name); }

    public bool Bid(string who, int amount)
    {
        lock (gate)
        {
            if (amount <= best) return false;
            best = amount;
            foreach (string name in watchers) Tell(name, $"{who} bids {amount}");
            return true;
        }
    }

    private void Tell(string name, string text)
    {
        Console.WriteLine($"  {name}: {text} (lock held: {gate.IsHeldByCurrentThread})");
        if (name == "first") { lock (gate) if (!watchers.Contains("late")) watchers.Add("late"); }
    }
}
`,
      examples: [{ stdin: "ann bo\nCy 10\nDi 8\nDi 12", out: "  ann: Cy bids 10 (lock held: False)\n  bo: Cy bids 10 (lock held: False)\nCy 10: best\nDi 8: too low\n  ann: Di bids 12 (lock held: False)\n  bo: Di bids 12 (lock held: False)\nDi 12: best" }],
      hidden: [{ stdin: "first ann\nX 5\nY 6", out: "  first: X bids 5 (lock held: False)\n  ann: X bids 5 (lock held: False)\nX 5: best\n  first: Y bids 6 (lock held: False)\n  ann: Y bids 6 (lock held: False)\n  late: Y bids 6 (lock held: False)\nY 6: best" }, { stdin: "ann\nX 5\nX 5", out: "  ann: X bids 5 (lock held: False)\nX 5: best\nX 5: too low" }],
      rules: [{ id: "inside", test: function (s) { return inGate(s, /\bbest\s*=\s*amount/); }, msg: "Change best inside the lock." }, { id: "copy", test: function (s) { return inGate(s, /\bwatchers\b[^;{}]*\.\s*To(Array|List|ImmutableArray|ImmutableList)\s*\(|\bwatchers\s*\.\s*(CopyTo|GetRange)\s*\(|\[\s*\.\.\s*watchers\s*\]|\bnew\b[^;(]*\(\s*watchers\s*\)|\.AddRange\s*\(\s*watchers\s*\)/); }, msg: "Copy the watchers inside the lock." }],
      hints: ["Declare string[] now; before the lock, and fill it inside, after best = amount;.", "return false; inside the lock is fine: it gives the lock back.", "After the block: foreach (string name in now) Tell(…); return true;"],
      answer: C`var auction = new Auction();
foreach (string name in (Console.ReadLine() ?? "").Split(' ')) auction.Watch(name);
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    Console.WriteLine($"{line}: {(auction.Bid(w[0], int.Parse(w[1])) ? "best" : "too low")}");
}

class Auction
{
    private readonly Lock gate = new();
    private readonly List<string> watchers = new();
    private int best;

    public void Watch(string name) { lock (gate) watchers.Add(name); }

    public bool Bid(string who, int amount)
    {
        string[] now;
        lock (gate)
        {
            if (amount <= best) return false;
            best = amount;
            now = watchers.ToArray();
        }
        foreach (string name in now) Tell(name, $"{who} bids {amount}");
        return true;
    }

    private void Tell(string name, string text)
    {
        Console.WriteLine($"  {name}: {text} (lock held: {gate.IsHeldByCurrentThread})");
        if (name == "first") { lock (gate) if (!watchers.Contains("late")) watchers.Add("late"); }
    }
}` },
    "D2.4-inside": { lesson: "D2.4", title: "A lock, from the inside", tier: "stretch", minutes: 30, concepts: ["lock-owner"],
      statement: ["Write a class `ModelLock` that keeps the books of one lock: its **owner**, how many times the owner has entered, and a queue of those who wait. Nothing here blocks: the threads are names. (A real lock does not promise to serve the first in the queue; this one does.)", "Read commands until the end. `enter NAME`: if the lock is free, or NAME owns it, print `NAME is in (N)`, where N is how often he has entered. Otherwise he joins the queue: `NAME waits`. `exit NAME`: if NAME is not the owner print `NAME does not hold it`. Otherwise print `NAME is in (N)` if entries are left, or `NAME is out`; then the first in the queue gets the lock, with `NAME is in (1)`.", "At the end print `owner: NAME` or `owner: nobody`, and `waiting: ` with the names in the queue, separated by spaces, or `nobody`."],
      starter: C`while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
}
`,
      examples: [{ stdin: "enter A\nenter B\nenter A\nexit A\nexit B\nexit A", out: "A is in (1)\nB waits\nA is in (2)\nA is in (1)\nB does not hold it\nA is out\nB is in (1)\nowner: B\nwaiting: nobody" }],
      hidden: [{ stdin: "exit X", out: "X does not hold it\nowner: nobody\nwaiting: nobody" }, { stdin: "enter A\nenter B\nenter C\nenter D\nexit A\nexit B", out: "A is in (1)\nB waits\nC waits\nD waits\nA is out\nB is in (1)\nB is out\nC is in (1)\nowner: C\nwaiting: D" }, { stdin: "enter A\nexit A\nenter B", out: "A is in (1)\nA is out\nB is in (1)\nowner: B\nwaiting: nobody" }],
      rules: [uses(/class\s+ModelLock/, "Write the class ModelLock.", "class"), uses(/Queue\s*<\s*string\s*>/, "Those who wait stand in a Queue<string>.", "queue")],
      hints: ["Fields: string? owner; int entries; Queue<string> waiting.", "Enter: if (owner is null || owner == name) { owner = name; entries++; print } else enqueue.", "Exit: after the last entry, if (waiting.TryDequeue(out var next)) { owner = next; entries = 1; print } else owner = null."],
      answer: C`var model = new ModelLock();
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    if (w[0] == "enter") model.Enter(w[1]);
    else model.Exit(w[1]);
}
model.Report();

class ModelLock
{
    private string? owner;
    private int entries;
    private readonly Queue<string> waiting = new();

    public void Enter(string name)
    {
        if (owner is not null && owner != name)
        {
            waiting.Enqueue(name);
            Console.WriteLine($"{name} waits");
            return;
        }
        owner = name;
        entries++;
        Console.WriteLine($"{name} is in ({entries})");
    }

    public void Exit(string name)
    {
        if (owner != name) { Console.WriteLine($"{name} does not hold it"); return; }
        entries--;
        if (entries > 0) { Console.WriteLine($"{name} is in ({entries})"); return; }
        Console.WriteLine($"{name} is out");
        owner = null;
        if (waiting.TryDequeue(out var next)) Enter(next);
    }

    public void Report()
    {
        Console.WriteLine($"owner: {owner ?? "nobody"}");
        Console.WriteLine($"waiting: {(waiting.Count == 0 ? "nobody" : string.Join(" ", waiting))}");
    }
}` }
  }, cards: {
    "uD24-wait": { title: "Who waits, and when?", lesson: "D2.4", concepts: ["critical-section"], kind: "predict",
      vary: function (r, n) {
        var a = 1 + r(9), b = 1 + r(9), order = ["ABABAB", "BABABA", "ABBAAB", "AABBAB"][n % 4];
        return { prompt: "What does this print?", label: "order " + order, params: [],
          src: "int sum = 0;\nbool taken = false;\nRun(\"" + order + "\", Add(" + a + "), Add(" + b + "));\nConsole.WriteLine(sum);\n\nIEnumerator<string> Add(int n)\n{\n    while (taken) yield return \"waits\";\n    taken = true;\n    int seen = sum;\n    yield return $\"in, reads {seen}\";\n    sum = seen + n;\n    taken = false;\n    yield return \"out\";\n}\n\n" + RUN,
          hint: "A turn while the lock is taken is a wait: nothing changes. The next turn asks again. Some threads may not be finished when the order ends." };
      } },
    "uD24-owner": { title: "Is it still held?", lesson: "D2.4", concepts: ["lock-owner"], kind: "predict",
      vary: function (r, n) {
        var k = n % 3, body = ["lock (gate) { Say(\"inner\"); }", "Inner();", "try { lock (gate) { Say(\"inner\"); throw new Exception(); } }\n    catch (Exception) { Say(\"catch\"); }"][k];
        var who = pick(r, ["gate", "door", "key"]);
        return { prompt: "What does this print?", label: ["nested locks", "a locked method calls another", "an exception in the inner lock"][k], params: [],
          src: ("var gate = new object();\nlock (gate)\n{\n    " + body + "\n    Say(\"outer\");\n}\nSay(\"after\");\n\n" + (k === 1 ? "void Inner() { lock (gate) Say(\"inner\"); }\n" : "") + "void Say(string where) => Console.WriteLine($\"{where} {Monitor.IsEntered(gate)}\");").replace(/\bgate\b/g, who),
          hint: "The thread leaves as often as it entered. It holds the lock until the outermost block ends." };
      } },
    "uD24-safe": { title: "Make the class safe", lesson: "D2.4", concepts: ["critical-section", "lock-choice"], kind: "write",
      vary: function (r, n) {
        var k = pick(r, [["Tally", "Hit", "Score", "keeps the sum of all hits", function (xs) { return xs.reduce(function (p, q) { return p + q; }, 0); }, "value += n;"], ["Highest", "Offer", "Best", "keeps the largest number offered, and starts at 0", function (xs) { return Math.max.apply(null, [0].concat(xs)); }, "if (n > value) value = n;"], ["Counter", "Seen", "Even", "counts the even numbers it is given", function (xs) { return xs.filter(function (x) { return x % 2 === 0; }).length; }, "if (n % 2 == 0) value++;"]]);
        var a = 1 + r(20), sets = [[a, a + 3, 8], [5], [2, 4, 6, 7, 9]];
        var starter = "int[] xs = (Console.ReadLine() ?? \"\").Split(' ').Select(int.Parse).ToArray();\nvar shared = new " + k[0] + "();\nawait Task.WhenAll(xs.Select(x => Task.Run(() => shared." + k[1] + "(x))));\nConsole.WriteLine(shared." + k[2] + ");\n";
        return { prompt: "Write the class `" + k[0] + "`, safe for many threads. `void " + k[1] + "(int n)` and `int " + k[2] + "`: it " + k[3] + ". Use one private readonly lock in both members. The starter calls it from many tasks.",
          label: k[0] + "." + k[1], params: [k[0]], starter: starter,
          cases: sets.map(function (s) { return { stdin: s.join(" "), out: String(k[4](s)) }; }),
          rules: [uses(/private\s+readonly\s+(Lock|object)\s+\w+/, "Lock on a private readonly field.", "gate"), uses(/lock\s*\([\s\S]*lock\s*\(/, "Both members need the lock, the one that reads too.", "both")],
          hint: "private readonly Lock gate = new(); private int value; and lock (gate) in the method and in the property.",
          answer: starter + "\nclass " + k[0] + "\n{\n    private readonly Lock gate = new();\n    private int value;\n    public void " + k[1] + "(int n) { lock (gate) { " + k[5] + " } }\n    public int " + k[2] + " { get { lock (gate) return value; } }\n}" };
      } },
    "uD24-copy": { title: "Inside or outside the lock?", lesson: "D2.4", concepts: ["short-locks"], kind: "predict",
      vary: function (r, n) {
        var copy = n % 2 === 0, names = pick(r, [["Ann", "Bo"], ["Cy", "Di"], ["Ed", "Fay"]]);
        return { prompt: "What does this print?", label: copy ? "copied, then told" : "told inside the lock", params: [],
          src: "var gate = new Lock();\nvar people = new List<string> { \"" + names.join("\", \"") + "\" };\n" + (copy ? "string[] now;\nlock (gate) now = people.ToArray();\nforeach (string p in now) Tell(p);\n" : "lock (gate)\n{\n    foreach (string p in people) Tell(p);\n}\n") + "Console.WriteLine($\"end {gate.IsHeldByCurrentThread}\");\n\nvoid Tell(string who) => Console.WriteLine($\"{who} {gate.IsHeldByCurrentThread}\");",
          hint: "IsHeldByCurrentThread is true only between entering the block and leaving it." };
      } }
  } });

  /* ================================================================
     D2.5 Deadlock and starvation
     ================================================================ */
  /* run to the end, as the header gives it */
  var RUNALL = C`static string RunAll(string order, params IEnumerator<string>[] threads)
{
    var waiting = new SortedSet<char>();
    var over = new HashSet<char>();
    foreach (char who in order) Step(who);
    bool moved = true;
    while (moved)
    {
        moved = false;
        for (int i = 0; i < threads.Length; i++) moved |= Step((char)('A' + i));
    }
    return waiting.Count == 0 ? "all finished" : $"deadlock: {string.Join(" and ", waiting)}";

    bool Step(char who)
    {
        var thread = threads[who - 'A'];
        waiting.Remove(who);
        if (!thread.MoveNext()) return over.Add(who);
        Console.WriteLine($"{who}: {thread.Current}");
        if (!thread.Current.StartsWith("waits")) return true;
        waiting.Add(who);
        return false;
    }
}`;
  /* the circle of waits, drawn */
  var CIRCLE = { fig: { w: 520, h: 230, items: [
    { node: "A", at: [80, 115], t: "thread A", shape: "round", w: 96, h: 44, c: "accent" },
    { node: "S", at: [260, 45], t: "savings", shape: "box", w: 96, h: 40, c: "muted" },
    { node: "B", at: [440, 115], t: "thread B", shape: "round", w: 96, h: 44, c: "accent" },
    { node: "W", at: [260, 185], t: "wallet", shape: "box", w: 96, h: 40, c: "muted" },
    { edge: ["A", "S"], dir: true, label: "holds" },
    { edge: ["B", "S"], dir: true, dash: true, label: "wants", loff: 18, c: "danger" },
    { edge: ["B", "W"], dir: true, label: "holds", loff: 18 },
    { edge: ["A", "W"], dir: true, dash: true, label: "wants", c: "danger" }
  ], cap: "Each thread holds one lock and wants the other's. Neither can move, and neither will let go." } };
  K.add({ concepts: {
    "deadlock": { name: "Deadlock", lesson: "D2.5", about: "a circle of threads, each waiting for what the next one holds" },
    "lock-order": { name: "One order for all locks", lesson: "D2.5", about: "take several locks in the same order everywhere, and no circle can form" },
    "blocked-context": { name: "Blocking on your own work", lesson: "D2.5", about: ".Result on the thread that the task needs to finish" },
    "pool-starvation": { name: "A starved pool", lesson: "D2.5", about: "all pool threads wait for jobs that wait in the pool's queue" }
  } });
  lesson("D2.5", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "D2.4 cured races with locks. Now the program sometimes **stops**: no error, no crash, no work. The window does not answer, and the processor has nothing to do.",
        "Two threads wait for each other, and both will wait for ever. That is a **deadlock**.",
        "Its cousin is slower to see: the threads are all busy **waiting**, so new work finds nobody free. That is **starvation**.",
        "Both can be designed out. You need one rule for locks and one for `async`."
      ] },
      page("Core idea"),
      run("dead", "two transfers in opposite directions, at the same moment", C`var locked = new HashSet<string>();
Console.WriteLine(RunAll("AB", Move("savings", "wallet"), Move("wallet", "savings")));

IEnumerator<string> Move(string from, string to)
{
    while (!locked.Add(from)) yield return $"waits for {from}";
    yield return $"locks {from}";
    while (!locked.Add(to)) yield return $"waits for {to}";
    yield return $"locks {to}";
    locked.Remove(to);
    locked.Remove(from);
    yield return "has moved the money";
}

${RUNALL}`),
      CIRCLE,
      { ul: [
        "`locked.Add(x)` answers false if `x` is in the set already. So it looks and takes in **one** step, as a real lock does (D2.4).",
        "`RunAll` follows the order you give, then deals turns round and round. It stops when all have finished, or when a whole round passes with nothing but waiting: a deadlock.",
        "Each thread is right on its own. In the order `AAABBB` all goes well. In `AB…` it never ends."
      ] },
      cs("the same with real threads and real locks", C`object savings = new(), wallet = new();
using var bothHoldOne = new Barrier(2);
var a = new Thread(() => Move(savings, wallet)) { IsBackground = true };
var b = new Thread(() => Move(wallet, savings)) { IsBackground = true };
a.Start();
b.Start();
Console.WriteLine($"A finished within a second: {a.Join(1000)}");
Console.WriteLine($"B finished within a second: {b.Join(1000)}");

void Move(object from, object to)
{
    lock (from)
    {
        bothHoldOne.SignalAndWait();      // both are holding one lock now
        lock (to) { Console.WriteLine("moved"); }
    }
}`),
      txt("its output", C`A finished within a second: False
B finished within a second: False`),
      page("Rules"),
      { ul: [ "A deadlock needs **four** things at the same time. Take away any one, and it cannot happen." ] },
      { table: { head: ["It needs…", "Which means", "Take it away by"], rows: [
        ["**one at a time**", "only one thread can have the lock", "not sharing, or sharing only what never changes"],
        ["**hold and wait**", "a thread keeps one lock while it waits for another", "never holding two; or taking all at once"],
        ["**no taking away**", "nobody can pull a lock out of a thread's hands", "`TryEnter` with a time, then letting go of everything"],
        ["**a circle**", "A waits for B, who waits for … A", "**one order for all locks**: the usual cure"]
      ] } },
      run("every", "all 20 orders of two threads that each need x and y", C`Console.WriteLine($"opposite orders: {Stuck("y", "x")} of 20 stick");
Console.WriteLine($"the same order:  {Stuck("x", "y")} of 20 stick");

static int Stuck(string first, string second)
{
    int stuck = 0;
    foreach (string order in Orders(3, 3))
    {
        var locked = new HashSet<string>();
        int finished = 0;
        var threads = new[] { Use("x", "y"), Use(first, second) };
        foreach (char who in order + "ABABABABAB") threads[who - 'A'].MoveNext();
        if (finished < 2) stuck++;

        IEnumerator<int> Use(string one, string two)
        {
            while (!locked.Add(one)) yield return 0;
            yield return 1;
            while (!locked.Add(two)) yield return 0;
            yield return 2;
            locked.Clear();
            finished++;
        }
    }
    return stuck;
}

${ORDERS}`),
      { ul: [
        "Why one order is enough: look at the thread that holds the **highest** lock in the order. It never waits for a lower one. So it can go on, and then the next one can.",
        "The order must be the same **everywhere** in the program, for every pair of locks that are ever held together. Write it down beside the locks.",
        "One `lock`, with nothing else to wait for, cannot make a circle: its owner can always finish."
      ] },
      page("Variations"),
      { h: "Order by something that never changes" },
      run("ordered", "a hundred transfers each way; every one takes the lower id first", C`var ann = new Account(1, 500);
var bo = new Account(2, 500);
var tasks = new List<Task>();
for (int i = 0; i < 100; i++)
{
    tasks.Add(Task.Run(() => Transfer(ann, bo, 3)));
    tasks.Add(Task.Run(() => Transfer(bo, ann, 1)));
}
await Task.WhenAll(tasks);
Console.WriteLine($"ann {ann.Pounds}, bo {bo.Pounds}, together {ann.Pounds + bo.Pounds}");

static void Transfer(Account from, Account to, int amount)
{
    var (first, second) = from.Id < to.Id ? (from, to) : (to, from);
    lock (first.Gate)
        lock (second.Gate)
        {
            from.Pounds -= amount;
            to.Pounds += amount;
        }
}

class Account(int id, int pounds)
{
    public int Id => id;
    public int Pounds = pounds;
    public readonly Lock Gate = new();
}`),
      { ul: [ "`from` and `to` say which way the money goes. `first` and `second` say which lock comes first. Keep the two apart." ] },
      { h: "Give up, let go, try again" },
      cs("A does not wait for ever, so B can finish", C`object savings = new(), wallet = new();
using var bothHoldOne = new Barrier(2);
var a = new Thread(() =>
{
    lock (savings)
    {
        bothHoldOne.SignalAndWait();
        if (!Monitor.TryEnter(wallet, 100)) { Console.WriteLine("A: gives up and lets go"); return; }
        Monitor.Exit(wallet);
    }
});
var b = new Thread(() =>
{
    lock (wallet)
    {
        bothHoldOne.SignalAndWait();
        lock (savings) { Console.WriteLine("B: has both"); }
    }
});
a.Start();
b.Start();
a.Join();
b.Join();`),
      txt("its output", C`A: gives up and lets go
B: has both`),
      { ul: [ "Use this when you cannot fix an order, because the locks are chosen by others. A must then try again later, or report that it failed." ] },
      { h: "Both give up, for ever: a livelock" },
      run("livelock", "two polite threads, always in step", C`var locked = new HashSet<string>();
Run("ABABABABABAB", Take("left", "right"), Take("right", "left"));

IEnumerator<string> Take(string first, string second)
{
    while (true)
    {
        while (!locked.Add(first)) yield return $"waits for {first}";
        yield return $"has {first}";
        bool free = !locked.Contains(second);
        yield return $"{second} free: {free}";
        if (free) { locked.Add(second); yield break; }
        locked.Remove(first);
        yield return $"puts {first} back";
    }
}

${RUN}`),
      { ul: [
        "Nobody is blocked, and nobody gets anywhere: a **livelock**. You see a busy processor and no progress.",
        "The cure is to break the step: wait a **random** short time before trying again. An order for the locks needs no luck."
      ] },
      { h: "A deadlock without a lock: .Result" },
      cs("a thread waits for a task, and the task waits for that thread", C`var desk = new Desk();
SynchronizationContext.SetSynchronizationContext(desk);
Task<string> load = LoadAsync();
Console.WriteLine($"blocked for a second, and it came: {load.Wait(1000)}");
Console.WriteLine($"waiting at the desk: {desk.Work.Count}");
desk.Work.Dequeue()();
Console.WriteLine($"after the desk did its work: {load.Result}");

static async Task<string> LoadAsync()
{
    await Task.Delay(50);
    return "page";
}

class Desk : SynchronizationContext
{
    public readonly Queue<Action> Work = new();
    public override void Post(SendOrPostCallback work, object? state) => Work.Enqueue(() => work(state));
}`),
      txt("its output", C`blocked for a second, and it came: False
waiting at the desk: 1
after the desk did its work: page`),
      { ul: [
        "This is a window's thread in small (D2.2). After the delay, the rest of `LoadAsync` is **posted** to the desk.",
        "The only thread that empties the desk is standing in `Wait`. With `.Result` in place of `Wait(1000)` it would stand there for ever.",
        "The circle has two members: the thread waits for the task, the task waits for the thread. The cure is `await`: it gives the thread back.",
        "`ConfigureAwait(false)` inside `LoadAsync` would also open the circle. Do that in libraries, and do not count on it in others' code."
      ] },
      { h: "A pool where everybody waits" },
      run("pool", "two reports each need a chart, and the charts are in the queue", C`foreach (int workers in new[] { 2, 3 })
{
    Console.WriteLine($"-- {workers} workers");
    var queue = new Queue<string>(["report 1", "report 2"]);
    var done = new HashSet<string>();
    var pool = Enumerable.Range(0, workers).Select(_ => Worker()).ToArray();
    Console.WriteLine(RunAll("", pool));

    IEnumerator<string> Worker()
    {
        while (queue.TryDequeue(out var job))
        {
            if (job.StartsWith("report"))
            {
                string chart = job.Replace("report", "chart");
                queue.Enqueue(chart);
                yield return $"starts {job}, queues {chart}";
                while (!done.Contains(chart)) yield return $"waits for {chart}";
            }
            done.Add(job);
            yield return $"finishes {job}";
        }
    }
}

${RUNALL}`),
      { ul: [
        "With two workers, both hold a report and wait. The charts are ready to be made, and nobody is free to make them.",
        "This is `MakeChartAsync().Result` inside a `Task.Run`. The job **blocks** its pool thread, and the rest of `MakeChartAsync`, after its `await`, needs a pool thread too.",
        "`Task.Run(MakeChart).Result` often gets away with it: if nobody has started the chart yet, the waiting thread may take it back and make it itself. Do not count on that.",
        "A third worker saves the day here. With three reports it would not."
      ] },
      run("await", "with await, one worker is enough", C`var queue = new Queue<string>(["report 1", "report 2"]);
Console.WriteLine(RunAll("", Worker()));

IEnumerator<string> Worker()
{
    while (queue.TryDequeue(out var job))
    {
        if (job.StartsWith("report")) queue.Enqueue(job.Replace("report", "chart"));
        if (job.StartsWith("chart")) queue.Enqueue(job.Replace("chart", "rest of report"));
        yield return $"does {job}";
    }
}

${RUNALL}`),
      { ul: [ "At its `await` the report **leaves** the worker. When its chart is done, the rest of the report goes into the queue as a new job. Nobody ever stands and waits." ] },
      page("Under the hood"),
      { ul: [
        "The real pool does notice that it is stuck, and adds threads beyond its minimum. After the first few it does so slowly, on purpose: more threads are usually the wrong answer.",
        "So a starved server does not stop. It becomes **slow**, with an idle processor. On a laptop with 10 cores, 40 jobs that each slept on a thread for one second took 4 seconds. The same 40 with `await Task.Delay(1000)` took one.",
        "`ThreadPool.SetMinThreads` hides the problem until there are more users. Find the blocking call and `await` it."
      ] },
      { h: "Finding one in a program that hangs" },
      { ul: [
        "Pause it in Rider's debugger and look at **every** thread's stack. Two that stand at a `lock` are your pair: the lines above them say which locks they hold.",
        "For a program that is already running, the tool `dotnet-stack` prints the stacks: `dotnet-stack report -p <process id>`.",
        "`dotnet-counters` shows the pool's thread count and the length of its queue. Both growing while the processor idles means starvation."
      ] },
      page("Pitfalls"),
      { h: "The cure that causes it — CS0029" },
      run("pit-result", "the compiler wants a string and gets a promise of one", C`string page = LoadAsync();
Console.WriteLine(page);

static async Task<string> LoadAsync()
{
    await Task.Delay(10);
    return "page";
}`),
      "*Cannot implicitly convert type 'Task<string>' to 'string'*. Adding `.Result` makes the error go away, and in a window it builds the circle you saw under Variations. The right cure is `await LoadAsync()`, and `async` on the method around it, all the way up.",
      { h: "Waiting with no limit — TimeoutException" },
      run("pit-timeout", "WaitAsync turns a silent hang into an error you can see", C`var answer = new TaskCompletionSource<string>();   // nobody will ever finish it
string text = await answer.Task.WaitAsync(TimeSpan.FromMilliseconds(100));
Console.WriteLine(text);`),
      "Without `WaitAsync` this program would stand still, and tell nobody why. Give every wait on something outside your control a limit. The limit does not **cure** a deadlock; it shows you where it is.",
      { h: "An order that changes" },
      run("pit-order", "ordering by a value that others change", C`var ann = new Account("Ann", 50);
var bo = new Account("Bo", 80);
Console.WriteLine($"first lock: {First(ann, bo).Name}");
ann.Pounds += 100;
Console.WriteLine($"first lock: {First(ann, bo).Name}");

static Account First(Account a, Account b) => a.Pounds < b.Pounds ? a : b;

class Account(string name, int pounds)
{
    public string Name => name;
    public int Pounds = pounds;
}`),
      "One thread took Ann first, and a moment later another takes Bo first: the circle is back. Order by an id that never changes and that no two share.",
      { h: "A place that is never given back" },
      run("pit-release", "the first save fails, and nobody can save again", C`var gate = new SemaphoreSlim(1, 1);
try { await SaveAsync("bad:name"); }
catch (ArgumentException) { Console.WriteLine("the first save failed"); }

Task second = SaveAsync("notes");
Console.WriteLine($"the second got in: {second.IsCompleted}");

async Task SaveAsync(string name)
{
    await gate.WaitAsync();
    if (name.Contains(':')) throw new ArgumentException("name");
    gate.Release();
}`),
      "A `lock` opens itself when an exception leaves it. A semaphore does not: put `Release()` in a `finally`. The second save waits for a place that nobody will ever give back.",
      { h: "Calling out while holding a lock" },
      "An event raised inside a `lock` runs code you have not seen. If that code takes a lock of its own, you hold two, in an order nobody chose. Copy, leave, then call (D2.4). It is the commonest hidden circle in real programs.",
      page("Choosing"),
      { table: { head: ["What you see", "Likely cause", "Do"], rows: [
        ["the program stands still; the processor idles", "a deadlock", "find the two locks; give them one order"],
        ["it stands still with a busy processor", "a livelock, or a loop that never ends", "a random pause, or an order"],
        ["a window freezes at one click", "`.Result` or `.Wait()` on the UI thread", "`await`"],
        ["a server gets slow under load; the processor idles", "a starved pool", "find the blocking call; `await` it"],
        ["one thread hardly ever gets the lock", "others hold it nearly all the time", "hold it for less time (D2.4)"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** D2.4 locks and who owns them; D2.2 the context; D2.1 the pool; 12.12 graphs: a deadlock is a cycle in the graph of who waits for whom; 11.8 `.Result`.",
        "**Next:** D2.6 limits and cancellation; D2.7 semaphores; D2.8 a channel, which needs no lock of yours.",
        "**AQA:** 4.10.5 two users who each hold a lock on one record and want the other's are deadlocked too. A database chooses one of them, cancels its work and lets it start again."
      ] },
      page("Good practice"),
      { ul: [
        "Hold one lock at a time if you can. If you need two, write their order beside them.",
        "Never wait for anything while you hold a lock: no `.Result`, no file, no network, no event.",
        "`async` all the way up. One `.Result` in the middle is enough to freeze a window or starve a server.",
        "Give waits a limit, and log it when the limit is reached."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Lower number first*, *Async all the way* and *Find the circle*." ] },
      page("Quick reference"),
      run("qr", "two locks, always in the same order", C`var a = new Box(1, 5);
var b = new Box(2, 9);
await Task.WhenAll(Task.Run(() => Swap(a, b)), Task.Run(() => Swap(b, a)), Task.Run(() => Swap(a, b)));
Console.WriteLine($"{a.Value} {b.Value}");

static void Swap(Box x, Box y)
{
    var (first, second) = x.Id < y.Id ? (x, y) : (y, x);
    lock (first.Gate)
        lock (second.Gate)
            (x.Value, y.Value) = (y.Value, x.Value);
}

class Box(int id, int value)
{
    public int Id => id;
    public int Value = value;
    public readonly Lock Gate = new();
}`),
      { ul: [
        "Deadlock: one at a time + hold and wait + no taking away + a circle. Remove one.",
        "Several locks: one fixed order, by an id that never changes.",
        "No order possible: `TryEnter` with a time, let go of everything, wait a random moment, try again.",
        "Never `.Result` or `.Wait()` on a thread that the task may need: `await`.",
        "Starvation: every pool thread waits. The cure is `await`, not more threads."
      ] },
      { table: { head: ["What you see", "Means", "Page"], rows: [
        ["CS0029 on a `Task<T>`", "`await` is missing; do not add `.Result`", "Pitfalls"],
        ["TimeoutException from `WaitAsync`", "the task did not finish in time", "Pitfalls"],
        ["nothing at all, and an idle processor", "a deadlock", "Core idea"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var locked = new HashSet<string>();
Console.WriteLine(RunAll("AB", Use("pen", "ink"), Use("pen", "ink")));

IEnumerator<string> Use(string one, string two)
{
    while (!locked.Add(one)) yield return $"waits for {one}";
    yield return $"has {one}";
    while (!locked.Add(two)) yield return $"waits for {two}";
    locked.Clear();
    yield return "done";
}

${RUNALL}`, why: "Both want the pen first, so B waits before it holds anything. A can always finish, and then B can.", concepts: ["lock-order", "deadlock"] },
        { id: "p2", src: C`var queue = new Queue<string>(["outer"]);
var done = new HashSet<string>();
Console.WriteLine(RunAll("", Worker()));

IEnumerator<string> Worker()
{
    while (queue.TryDequeue(out var job))
    {
        if (job == "outer")
        {
            queue.Enqueue("inner");
            yield return "outer queues inner";
            while (!done.Contains("inner")) yield return "waits for inner";
        }
        done.Add(job);
        yield return $"{job} done";
    }
}

${RUNALL}`, why: "The only worker waits for a job that only it could do. One thread is enough for this kind of deadlock.", concepts: ["pool-starvation"] },
        { id: "p3", src: C`var box = new Box();
var gate = new TaskCompletionSource();
SynchronizationContext.SetSynchronizationContext(box);
Task job = WorkAsync();
SynchronizationContext.SetSynchronizationContext(null);
gate.SetResult();
Console.WriteLine($"{job.IsCompleted} {box.Work.Count}");
box.Work.Dequeue()();
Console.WriteLine($"{job.IsCompleted} {box.Work.Count}");

async Task WorkAsync() { await gate.Task; }

class Box : SynchronizationContext
{
    public Queue<Action> Work = new();
    public override void Post(SendOrPostCallback d, object? s) => Work.Enqueue(() => d(s));
}`, why: "The wait is over, yet the job is not: its last part stands in the box's queue. A thread that blocked here before emptying the box would wait for ever.", concepts: ["blocked-context"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that every call takes the lower number first, whichever way round the arguments come.", src: C`Console.WriteLine($"{Order(4, 9)} {Order(9, 4)}");

static (int First, int Second) Order(int a, int b) => @@ ? (a, b) : (b, a);`, out: "(4, 9) (4, 9)", answer: "a < b", concepts: ["lock-order"] },
        { id: "f2", q: "The place must be given back even when the work throws. Fill the gap with the word that starts that block.", src: C`var gate = new SemaphoreSlim(1, 1);
try { await WorkAsync(); } catch (IOException) { Console.WriteLine("failed"); }
Console.WriteLine($"free places: {gate.CurrentCount}");

async Task WorkAsync()
{
    await gate.WaitAsync();
    try { throw new IOException(); }
    @@ { gate.Release(); }
}`, out: "failed\nfree places: 1", answer: "finally", concepts: ["deadlock"] }
      ],
      bug: [
        { id: "b1", q: "Three friends sit round a table and each needs two forks. Nobody should get stuck: the last line should be all finished.", src: C`var taken = new HashSet<int>();
string result = RunAll("ABC", Eat(1, 2), Eat(2, 3), Eat(3, 1));
Console.WriteLine(result);

IEnumerator<string> Eat(int left, int right)
{
    while (!taken.Add(left)) yield return $"waits for fork {left}";
    yield return $"has fork {left}";
    while (!taken.Add(right)) yield return $"waits for fork {right}";
    taken.Remove(left);
    taken.Remove(right);
    yield return "has eaten";
}

${RUNALL}`, out: "A: has fork 1\nB: has fork 2\nC: waits for fork 1\nA: waits for fork 2\nB: has eaten\nC: waits for fork 1\nA: has eaten\nC: has fork 1\nC: has eaten\nall finished", fixedText: "ends with all finished", why: "Each takes the left fork and waits for the right: a circle of three. Give the forks one order: C must take fork 1 before fork 3, so Eat(1, 3).", concepts: ["lock-order", "deadlock"] },
        { id: "b2", q: "One worker should be able to do this: outer starts, inner done, outer done.", src: C`var queue = new Queue<string>(["outer"]);
var done = new HashSet<string>();
RunAll("", Worker());

IEnumerator<string> Worker()
{
    while (queue.TryDequeue(out var job))
    {
        if (job == "outer")
        {
            queue.Enqueue("inner");
            yield return "outer starts";
            while (!done.Contains("inner")) yield return "waits for inner";
            yield return "outer done";
        }
        else { done.Add(job); yield return $"{job} done"; }
    }
}

${RUNALL}`, out: "A: outer starts\nA: inner done\nA: outer done", fixedText: "outer starts, inner done, outer done", why: "The outer job blocks its worker. Do as await does: queue the rest of the job, queue.Enqueue(\"rest\"), and leave. When the worker meets \"rest\", it prints outer done.", concepts: ["pool-starvation"] }
      ]
    },
    flashcards: [
      ["What is a deadlock?", "Threads wait for each other in a circle, so none of them can ever go on."],
      ["Which four conditions does a deadlock need?", "One at a time, hold and wait, no taking away, and a circle of waits. Without any one of them it cannot happen."],
      ["What is the usual cure when code needs two locks?", "Take them in the same order everywhere, for example by an id that never changes."],
      ["Why can no circle form if all threads take locks in one order?", "The thread that holds the highest lock never waits for a lower one, so it can always go on."],
      ["Why does `.Result` freeze a window?", "It blocks the UI thread, and the rest of the task was posted to that same thread."],
      ["What is thread pool starvation?", "Every pool thread is blocked, so queued jobs, perhaps the very ones waited for, find no thread."],
      ["How does a livelock differ from a deadlock?", "The threads are busy: they keep giving up and trying again in step, and still get nowhere."],
      ["What do you do when you cannot give the locks an order?", "TryEnter with a time. On failure let go of everything, wait a random moment and try again."],
      ["A server is slow and its processor is idle. What do you look for?", "A blocking call on pool threads: .Result, .Wait() or Thread.Sleep. Replace it with await."]
    ],
    quiz: [
      { q: "Thread A locks x then y. Thread B locks y then x. Which change is enough to rule out a deadlock?", opts: ["B waits a moment before it starts", "B also locks x first, then y", "both of them use Monitor.Enter", "x and y become static fields"], ans: 1, why: "With one order, nobody holds y while waiting for x, so no circle can form." },
      { q: "A click handler in a window runs `var t = LoadAsync().Result;` and the window freezes. What is LoadAsync waiting for?", opts: ["the network, which has lost the answer", "a pool thread, as all of them are busy", "a lock that the window took earlier", "the UI thread, to run its last part"], ans: 3, why: "The continuation was posted to the window's queue, and the thread that empties it is blocked in .Result." },
      { q: "All eight pool threads stand in `LoadPartAsync().Result`. The downloads arrive. What happens to the lines after the `await` in LoadPartAsync?", opts: ["they wait until the pool adds threads", "they run first, as they are so short", "they run on the threads that wait", "they are thrown away after a second"], ans: 0, why: "They need a pool thread, and every one is blocked. The pool adds threads bit by bit, so the program crawls rather than stops." },
      { q: "Accounts are locked in order of their **balance**, lowest first. Why is that no good?", opts: ["sorting takes too long inside a lock", "balances are often equal to the penny", "the balance changes, and so the order", "a lock needs a reference, not a number"], ans: 2, why: "Two threads can see two different orders, and then a circle is possible. Order by something fixed." },
      { q: "Which of these can deadlock even though the program has only one lock in it?", opts: ["a method that locks it and calls itself", "a SemaphoreSlim(1) waited for twice in a row", "two threads that lock it one after another", "a thread that locks it and throws"], ans: 1, why: "A semaphore has no owner, so the second wait stands behind the first, which will never be released." }
    ]
  });
  K.add({ tasks: {
    "D2.5-transfer": { lesson: "D2.5", title: "Lower number first", tier: "core", minutes: 25, concepts: ["lock-order"],
      statement: ["Write `static void Transfer(Account from, Account to, int amount)`. It locks **both** accounts, always the one with the lower `Id` first. When it has a lock it prints `locks ID`. Then it moves the money and prints `moved AMOUNT`, or prints `not enough` and moves nothing.", "A transfer from an account to itself prints `same account` and locks nothing. The starter reads the accounts, `ID AMOUNT`, up to an empty line, then the transfers, `FROM TO AMOUNT`, and prints the accounts at the end."],
      starter: C`var accounts = new SortedDictionary<int, Account>();
while (Console.ReadLine() is string line && line != "")
{
    int[] n = line.Split(' ').Select(int.Parse).ToArray();
    accounts[n[0]] = new Account(n[0], n[1]);
}
while (Console.ReadLine() is string line)
{
    int[] n = line.Split(' ').Select(int.Parse).ToArray();
    await Task.Run(() => Transfer(accounts[n[0]], accounts[n[1]], n[2]));
}
foreach (var a in accounts.Values) Console.WriteLine($"{a.Id}: {a.Pounds}");

static void Transfer(Account from, Account to, int amount)
{
}

class Account(int id, int pounds)
{
    public int Id => id;
    public int Pounds = pounds;
    public readonly Lock Gate = new();
}
`,
      examples: [{ stdin: "1 100\n4 50\n\n1 4 30\n4 1 80\n4 4 5\n4 1 1", out: "locks 1\nlocks 4\nmoved 30\nlocks 1\nlocks 4\nmoved 80\nsame account\nlocks 1\nlocks 4\nnot enough\n1: 150\n4: 0" }],
      hidden: [{ stdin: "7 5\n3 5\n\n7 3 5\n7 3 5\n3 7 10", out: "locks 3\nlocks 7\nmoved 5\nlocks 3\nlocks 7\nnot enough\nlocks 3\nlocks 7\nmoved 10\n3: 0\n7: 10" }, { stdin: "1 1\n2 2\n3 3\n\n3 1 3\n2 3 2", out: "locks 1\nlocks 3\nmoved 3\nlocks 2\nlocks 3\nmoved 2\n1: 4\n2: 0\n3: 2" }],
      rules: [uses(/lock\s*\([\s\S]*?\.Gate\s*\)[\s\S]*lock\s*\([\s\S]*?\.Gate\s*\)/, "Hold both gates: one lock inside the other.", "both"), noUse(/Task\.Delay|Thread\.Sleep/, "No pauses: the order of the locks is the cure.")],
      hints: ["Compare the two Ids first. If they are equal, say so and return.", "var (first, second) = from.Id < to.Id ? (from, to) : (to, from); then lock (first.Gate) { … lock (second.Gate) { … } }", "Check from.Pounds >= amount only when you hold both locks: before that, it may still change."],
      answer: C`var accounts = new SortedDictionary<int, Account>();
while (Console.ReadLine() is string line && line != "")
{
    int[] n = line.Split(' ').Select(int.Parse).ToArray();
    accounts[n[0]] = new Account(n[0], n[1]);
}
while (Console.ReadLine() is string line)
{
    int[] n = line.Split(' ').Select(int.Parse).ToArray();
    await Task.Run(() => Transfer(accounts[n[0]], accounts[n[1]], n[2]));
}
foreach (var a in accounts.Values) Console.WriteLine($"{a.Id}: {a.Pounds}");

static void Transfer(Account from, Account to, int amount)
{
    if (from.Id == to.Id) { Console.WriteLine("same account"); return; }
    var (first, second) = from.Id < to.Id ? (from, to) : (to, from);
    lock (first.Gate)
    {
        Console.WriteLine($"locks {first.Id}");
        lock (second.Gate)
        {
            Console.WriteLine($"locks {second.Id}");
            if (from.Pounds < amount) { Console.WriteLine("not enough"); return; }
            from.Pounds -= amount;
            to.Pounds += amount;
            Console.WriteLine($"moved {amount}");
        }
    }
}

class Account(int id, int pounds)
{
    public int Id => id;
    public int Pounds = pounds;
    public readonly Lock Gate = new();
}` },
    "D2.5-allway": { lesson: "D2.5", title: "Async all the way", tier: "core", minutes: 20, concepts: ["blocked-context"],
      statement: ["The starter compiles, and it blocks a thread in three places: `.Result` twice, and `.Wait()` once. On a computer it works in a console and freezes in a window; in this app a blocked thread is refused at once.", "Make it `async` all the way up, with no `.Result`, no `.Wait()` and no `GetAwaiter()`. Keep the methods and what they print. Give the name of each method you make async the ending `Async`."],
      starter: C`while (Console.ReadLine() is string town) Show(town);
Save();

static void Show(string town)
{
    string report = Report(town);
    Console.WriteLine(report);
}

static string Report(string town)
{
    int degrees = MeasureAsync(town).Result;
    string sky = SkyAsync(degrees).Result;
    return $"{town}: {degrees} degrees, {sky}";
}

static void Save()
{
    Task.Delay(20).Wait();
    Console.WriteLine("saved");
}

static async Task<int> MeasureAsync(string town)
{
    await Task.Delay(20);
    return town.Length * 3;
}

static async Task<string> SkyAsync(int degrees)
{
    await Task.Delay(20);
    return degrees > 14 ? "sun" : "cloud";
}
`,
      examples: [{ stdin: "Leeds\nYork", out: "Leeds: 15 degrees, sun\nYork: 12 degrees, cloud\nsaved" }],
      hidden: [{ stdin: "Bath", out: "Bath: 12 degrees, cloud\nsaved" }, { stdin: "", out: "saved" }],
      rules: [noUse(/\.Result\b|\.Wait\s*\(|GetAwaiter/, "No .Result, no .Wait() and no GetAwaiter(): await.", "noblock"), noUse(/async\s+void/, "Return Task, not void: a caller must be able to await it.", "novoid"), uses(/^(?=[\s\S]*\bShowAsync\b)(?=[\s\S]*\bReportAsync\b)(?=[\s\S]*\bSaveAsync\b)/, "Rename the methods you change: ShowAsync, ReportAsync, SaveAsync.", "names")],
      hints: ["Start at the bottom: Report becomes async Task<string> ReportAsync, and its two .Result become awaits.", "Its caller Show must then await it, so Show becomes async Task ShowAsync. The same for Save.", "The top-level program may use await: await ShowAsync(town); and await SaveAsync();"],
      answer: C`while (Console.ReadLine() is string town) await ShowAsync(town);
await SaveAsync();

static async Task ShowAsync(string town)
{
    string report = await ReportAsync(town);
    Console.WriteLine(report);
}

static async Task<string> ReportAsync(string town)
{
    int degrees = await MeasureAsync(town);
    string sky = await SkyAsync(degrees);
    return $"{town}: {degrees} degrees, {sky}";
}

static async Task SaveAsync()
{
    await Task.Delay(20);
    Console.WriteLine("saved");
}

static async Task<int> MeasureAsync(string town)
{
    await Task.Delay(20);
    return town.Length * 3;
}

static async Task<string> SkyAsync(int degrees)
{
    await Task.Delay(20);
    return degrees > 14 ? "sun" : "cloud";
}` },
    "D2.5-circle": { lesson: "D2.5", title: "Find the circle", tier: "stretch", minutes: 30, concepts: ["deadlock"],
      statement: ["A program hangs, and you have its list of locks. Each line is `THREAD holds LOCK` or `THREAD wants LOCK`. A lock is held by at most one thread, and a thread wants at most one lock; it may hold several.", "Find out whether there is a deadlock. If there is, print the circle as `A -> x -> B -> y -> A`: thread, the lock it wants, the thread that holds it, and so on. Start with the thread in the circle that comes first in alphabetical order, and end with the same one.", "If no circle exists print `no deadlock`. There is never more than one circle."],
      starter: C`var holder = new Dictionary<string, string>();   // lock -> thread
var wants = new SortedDictionary<string, string>(StringComparer.Ordinal);   // thread -> lock
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    if (w[1] == "holds") holder[w[2]] = w[0];
    else wants[w[0]] = w[2];
}
`,
      examples: [{ stdin: "B holds y\nA holds x\nA wants y\nB wants x", out: "A -> y -> B -> x -> A" }, { stdin: "A holds x\nB wants x\nC wants x", out: "no deadlock" }],
      hidden: [{ stdin: "A wants x\nB holds x\nB wants y\nC holds y\nC wants z\nB holds z", out: "B -> y -> C -> z -> B" }, { stdin: "D holds p\nC holds q\nE holds r\nD wants q\nC wants r\nE wants p\nA wants p", out: "C -> r -> E -> p -> D -> q -> C" }, { stdin: "A holds x\nB holds y\nA wants y\nC wants x\nB wants z", out: "no deadlock" }],
      rules: [noUse(/"B -> |"C -> r/, "Work the circle out: do not type it in.")],
      hints: ["From a thread there is only one way on: the lock it wants, and the thread that holds that lock. Follow it until the way ends or you are back at the start.", "Try each thread in alphabetical order as the start. Limit the walk to wants.Count steps, so that it cannot run round a circle that the start is not in.", "string at = start; repeat: if at wants nothing, or its lock has no holder, stop. Add the lock and the holder to the path. If the holder is the start, print the path."],
      answer: C`var holder = new Dictionary<string, string>();   // lock -> thread
var wants = new SortedDictionary<string, string>(StringComparer.Ordinal);   // thread -> lock
while (Console.ReadLine() is string line)
{
    string[] w = line.Split(' ');
    if (w[1] == "holds") holder[w[2]] = w[0];
    else wants[w[0]] = w[2];
}
string found = "no deadlock";
foreach (string start in wants.Keys)
{
    var path = Follow(start);
    if (path is null) continue;
    found = string.Join(" -> ", path);
    break;
}
Console.WriteLine(found);

List<string>? Follow(string start)
{
    var path = new List<string> { start };
    string at = start;
    for (int i = 0; i < wants.Count; i++)
    {
        if (!wants.TryGetValue(at, out var gate) || !holder.TryGetValue(gate, out var next)) return null;
        path.Add(gate);
        path.Add(next);
        if (next == start) return path;
        at = next;
    }
    return null;
}` }
  }, cards: {
    "uD25-stuck": { title: "Do they get stuck?", lesson: "D2.5", concepts: ["deadlock"], kind: "predict",
      vary: function (r, n) {
        var k = pick(r, [["cup", "tea"], ["bat", "ball"], ["map", "torch"]]), same = n % 2 === 0, order = same ? pick(r, ["AB", "BA", "AAB"]) : pick(r, ["AB", "BA", "AAB", "BBA"]);
        return { prompt: "What does this print?", label: (same ? "the same order" : "opposite orders") + ", start " + order, params: [],
          src: "var locked = new HashSet<string>();\nConsole.WriteLine(RunAll(\"" + order + "\", Use(\"" + k[0] + "\", \"" + k[1] + "\"), Use(\"" + (same ? k[0] + "\", \"" + k[1] : k[1] + "\", \"" + k[0]) + "\")));\n\nIEnumerator<string> Use(string one, string two)\n{\n    while (!locked.Add(one)) yield return $\"waits for {one}\";\n    yield return $\"has {one}\";\n    while (!locked.Add(two)) yield return $\"waits for {two}\";\n    yield return $\"has {two}\";\n    locked.Remove(one);\n    locked.Remove(two);\n}\n\n" + RUNALL,
          hint: "After the given order, A and B take turns. It ends when both have finished, or when a whole round is only waiting." };
      } },
    "uD25-order": { title: "Two locks, one order", lesson: "D2.5", concepts: ["lock-order"], kind: "write",
      vary: function (r, n) {
        var k = pick(r, [["Shelf", "Books", "move"], ["Tank", "Litres", "pour"], ["Team", "Players", "send"]]), by = r(2) === 0;
        var M = k[2].charAt(0).toUpperCase() + k[2].slice(1), a = 2 + r(5), b = 8 + r(5);
        var starter = "int[] n = (Console.ReadLine() ?? \"\").Split(' ').Select(int.Parse).ToArray();\nvar left = new " + k[0] + "(n[0], 100);\nvar right = new " + k[0] + "(n[1], 100);\nawait Task.WhenAll(Task.Run(() => " + M + "(left, right, 5)), Task.Run(() => " + M + "(right, left, 2)));\nConsole.WriteLine($\"{left." + k[1] + "} {right." + k[1] + "}\");\n";
        var cls = "\nclass " + k[0] + "(int id, int start)\n{\n    public int Id => id;\n    public int " + k[1] + " = start;\n    public readonly Lock Gate = new();\n}";
        return { prompt: "Write `static void " + M + "(" + k[0] + " from, " + k[0] + " to, int amount)`. It holds the gates of both, always the **" + (by ? "lower" : "higher") + "** `Id` first, and moves the amount from one to the other.",
          label: M + ", " + (by ? "lower" : "higher") + " first", params: [k[0], by ? "lower" : "higher"], starter: starter + cls + "\n",
          cases: [{ stdin: a + " " + b, out: "97 103" }, { stdin: b + " " + a, out: "97 103" }],
          rules: [uses(/\.Id\s*[<>]=?\s*\w+\.Id|\.Id\.CompareTo|Math\.(Min|Max)/, "Compare the two Ids to choose the first lock.", "order"), uses(/lock\s*\([\s\S]*lock\s*\(/, "Hold both gates.", "both")],
          hint: "Choose first and second with a comparison of the Ids; from and to keep their meaning for the amounts.",
          answer: starter + "\nstatic void " + M + "(" + k[0] + " from, " + k[0] + " to, int amount)\n{\n    var (first, second) = from.Id " + (by ? "<" : ">") + " to.Id ? (from, to) : (to, from);\n    lock (first.Gate)\n        lock (second.Gate)\n        {\n            from." + k[1] + " -= amount;\n            to." + k[1] + " += amount;\n        }\n}\n" + cls };
      } },
    "uD25-pool": { title: "Enough workers?", lesson: "D2.5", concepts: ["pool-starvation"], kind: "predict",
      vary: function (r, n) {
        var jobs = 1 + r(2), workers = n % 2 === 0 ? jobs : jobs + 1;
        return { prompt: "What does this print?", label: jobs + (jobs === 1 ? " job" : " jobs") + " with a part each, " + workers + (workers === 1 ? " worker" : " workers"), params: [],
          src: "var queue = new Queue<string>([" + (jobs === 1 ? "\"job1\"" : "\"job1\", \"job2\"") + "]);\nvar done = new HashSet<string>();\nConsole.WriteLine(RunAll(\"\"" + new Array(workers + 1).join(", Worker()") + "));\n\nIEnumerator<string> Worker()\n{\n    while (queue.TryDequeue(out var job))\n    {\n        if (job.StartsWith(\"job\"))\n        {\n            string part = \"part of \" + job;\n            queue.Enqueue(part);\n            yield return $\"starts {job}\";\n            while (!done.Contains(part)) yield return $\"waits for {part}\";\n        }\n        done.Add(job);\n        yield return $\"ends {job}\";\n    }\n}\n\n" + RUNALL,
          hint: "A worker that waits keeps its place. Is there one left to do the parts?" };
      } },
    "uD25-blocked": { title: "Who has to run the rest?", lesson: "D2.5", concepts: ["blocked-context"], kind: "predict",
      vary: function (r, n) {
        var back = n % 2 === 0, v = pick(r, ["photo", "score", "letter"]);
        return { prompt: "What does this print? The two lines tell you whether `load.Result` in their place would come back.", label: back ? "a plain await" : "ConfigureAwait(false)", params: [],
          src: "var ui = new Ui();\nvar net = new TaskCompletionSource<string>();\nSynchronizationContext.SetSynchronizationContext(ui);\nTask<string> load = LoadAsync();\nSynchronizationContext.SetSynchronizationContext(null);\nnet.SetResult(\"" + v + "\");\nConsole.WriteLine($\"finished: {load.IsCompleted}\");\nConsole.WriteLine($\"left for the UI thread: {ui.Work.Count}\");\n\nasync Task<string> LoadAsync()\n{\n    string s = await net.Task" + (back ? "" : ".ConfigureAwait(false)") + ";\n    return s.ToUpper();\n}\n\nclass Ui : SynchronizationContext\n{\n    public Queue<Action> Work = new();\n    public override void Post(SendOrPostCallback d, object? s) => Work.Enqueue(() => d(s));\n}",
          hint: "After a plain await the rest goes into the context's queue, and somebody has to empty it." };
      } }
  } });
})();

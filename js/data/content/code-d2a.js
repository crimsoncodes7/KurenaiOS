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

   RUN TO THE END (D2.4, D2.5). The constant RUNALL: after the given order it
   deals turns round and round, until all have finished or a whole round
   passes in which nobody did anything but wait:

     static string RunAll(string order, params IEnumerator<string>[] threads)
     {
         var waiting = new SortedSet<char>();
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
             if (!thread.MoveNext()) return false;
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
        "**AQA:** 4.6.1.4 the operating system schedules the processor; 4.7.3.6 several cores speed up a program only if its work can be split."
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
      statement: ["Read a number of parts, then a line of whole-number marks. Split the marks into that many parts, in order: part p runs from `length * p / parts` up to, not including, `length * (p + 1) / parts`.", "Give each part to its own `Task.Run`, which returns the part's sum and how many marks in it are 70 or more. Start them all, wait for them all, then combine.", "Print `part P: SUM` for each part, from 1. Then print `mean M`, with one decimal place, and `N passed`."],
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
        return { prompt: "Read lines until the end. For each line start a `Task.Run` that returns its " + f[0] + ". Start them all before you wait. Then print the answers in the order of the lines, separated by spaces, and on the next line the " + (best ? "largest" : "sum") + " of them.",
          label: f[0] + ", then the " + (best ? "largest" : "sum"), params: [f[0], best ? "largest" : "sum"],
          starter: "var lines = new List<string>();\nwhile (Console.ReadLine() is string line) lines.Add(line);\n",
          cases: texts.map(function (t) { var v = t.split("\n").map(f[2]); return { stdin: t, out: v.join(" ") + "\n" + (best ? Math.max.apply(null, v) : v.reduce(function (x, y) { return x + y; }, 0)) }; }),
          rules: [uses(/Task\.Run\s*\(/, "Start each line with Task.Run.", "run"), uses(/WhenAll\s*\(/, "Wait for all of them with Task.WhenAll.", "whenall")],
          hint: "A list of Task<int>, filled in a foreach; then int[] answers = await Task.WhenAll(tasks);",
          answer: "var lines = new List<string>();\nwhile (Console.ReadLine() is string line) lines.Add(line);\nvar tasks = new List<Task<int>>();\nforeach (string text in lines) tasks.Add(Task.Run(() => text.Split(' ')." + f[1] + "));\nint[] answers = await Task.WhenAll(tasks);\nConsole.WriteLine(string.Join(\" \", answers));\nConsole.WriteLine(answers." + (best ? "Max" : "Sum") + "());" };
      } }
  } });
})();

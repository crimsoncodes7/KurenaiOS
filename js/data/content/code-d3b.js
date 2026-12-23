/* Kurenai OS — data/content/code-d3b.js
   Code · deepening module D3, Algorithms and problem solving · Part B ·
   Graphs, greed and backtracking, D3.6–D3.10 (docs/code-plan.md §3.2), in the
   app on the FULL runtime (where: "sandbox", invariant 105).

   Topological sort (D3.6), minimum spanning trees (D3.7), greedy methods and
   the problems that break them (D3.8), backtracking (D3.9) and a set in one
   integer (D3.10). Each greedy method has its exchange argument in plain words
   and a near miss where the same greed fails; backtracking shows its pruned
   tree by counts. Work is shown by counting, never by a clock. A large case is
   made from a seed (GEN), as in code-d3a.js. Sources are String.raw templates;
   every program agrees with .NET (tools/cs_diff.mjs).                      */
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
  function shuffled(r, list) { var a = list.slice(), out = []; while (a.length) out.push(a.splice(r(a.length), 1)[0]); return out; }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(s); }, msg: msg }; }
  function noUse(re, msg, id) { return { id: id || "avoid", test: function (s) { return !re.test(s); }, msg: msg }; }
  /* made-up numbers from a seed: the same seed gives the same numbers on
     every machine, so a large case needs one short line of input */
  var GEN = C`
static int[] Made(int n, long seed, int low, int high)
{
    var xs = new int[n];
    for (int i = 0; i < n; i++)
    {
        seed = seed * 48271 % 2147483647;
        xs[i] = low + (int)(seed % (high - low + 1));
    }
    return xs;
}
`;

  /* ================================================================
     D3.6 Topological sort
     ================================================================ */
  /* a small directed graph: nodes { name: [x, y] }, arrows "from>to" */
  function arrows(nodes, links, cap, o) {
    o = o || {};
    var items = Object.keys(nodes).map(function (k) { return { node: k, t: k, at: nodes[k], shape: "pill", w: o.w || 62, h: 28, c: (o.hot || []).indexOf(k) >= 0 ? "danger" : null }; });
    links.forEach(function (l) { var p = l.split(">"); items.push({ edge: p, dir: true, c: (o.hotLinks || []).indexOf(l) >= 0 ? "danger" : null }); });
    return { fig: { items: items, cap: cap } };
  }
  var ORDERED = C`
/* jobs 0 to n - 1; a link (a, b) says a comes before b */
static List<int> Order(int n, (int First, int Then)[] links)
{
    var after = Enumerable.Range(0, n).Select(_ => new List<int>()).ToArray();
    var waits = new int[n];
    foreach (var (first, then) in links)
    {
        after[first].Add(then);
        waits[then]++;
    }
    var ready = new Queue<int>(Enumerable.Range(0, n).Where(v => waits[v] == 0));
    var order = new List<int>();
    while (ready.TryDequeue(out int v))
    {
        order.Add(v);
        foreach (int next in after[v])
            if (--waits[next] == 0) ready.Enqueue(next);
    }
    return order;                          // shorter than n: there is a circle
}`;
  K.add({ concepts: {
    "topological-order": { name: "An order that respects every need", lesson: "D3.6", about: "count what each job waits for, and take the ones that wait for nothing" },
    "circle-check": { name: "The circle that makes it impossible", lesson: "D3.6", about: "jobs left over, and walking back to name the circle" },
    "finish-order": { name: "Depth first, last one done", lesson: "D3.6", about: "a job is written down after everything that follows it" },
    "longest-chain": { name: "How soon can it finish?", lesson: "D3.6", about: "the longest chain of jobs, worked out in the order" }
  } });
  lesson("D3.6", {
    aqa: "4.2.4.1",
    notes: [
      page("The problem it solves"),
      { ul: [
        "Some jobs need other jobs done first: a package needs the packages it uses, a cell in a spreadsheet needs the cells in its formula, a topic needs the topics before it.",
        "You want **one order for all the jobs** in which nothing comes before what it needs. Or you want to be told that there is none.",
        "The plain way: look through the list for a job that can be done now, do it, and start again from the top."
      ] },
      run("scan", "looking again from the top, with the list in the worst order", C`foreach (int n in new[] { 100, 200, 400 })
{
    var done = new bool[n];                    // job i needs job i + 1; the last needs nothing
    int looks = 0;
    for (int finished = 0; finished < n; finished++)
        for (int i = 0; i < n; i++)
        {
            looks++;
            bool ready = i == n - 1 || done[i + 1];
            if (done[i] || !ready) continue;
            done[i] = true;
            break;                             // start again from the top
        }
    Console.WriteLine($"{n} jobs: {looks,6:N0} looks");
}`),
      { ul: [ "Twice the jobs, four times the looks: O(n²). Most of them ask a job a question that was answered a moment ago, and the answer has not changed." ] },
      page("Core idea"),
      { ul: [
        "Draw each job as a vertex, and draw an **arrow from a job to every job that needs it**. That is a directed graph (12.12).",
        "An order in which every arrow points forwards is called a **topological order**. Finding one is a **topological sort**.",
        "Write beside each job **how many arrows come in**: the jobs it still waits for. This number is its **in-degree**.",
        "A job with 0 can be done now. Do it, take 1 away from every job it points to, and any that reach 0 are ready too."
      ] },
      arrows({ plan: [44, 60], code: [150, 24], art: [150, 96], test: [256, 24], trailer: [256, 96], release: [366, 60] },
        ["plan>code", "plan>art", "code>test", "art>trailer", "test>release", "trailer>release"],
        "An arrow means \"comes before\". plan waits for nothing. release waits for two."),
      run("core", "who is ready after each job", C`string[] jobs = { "release", "test", "trailer", "code", "art", "plan" };
var links = new[] { ("plan", "code"), ("plan", "art"), ("code", "test"), ("art", "trailer"), ("test", "release"), ("trailer", "release") };

var after = jobs.ToDictionary(j => j, _ => new List<string>());
var waits = jobs.ToDictionary(j => j, _ => 0);
foreach (var (first, then) in links)
{
    after[first].Add(then);
    waits[then]++;
}

var ready = new Queue<string>(jobs.Where(j => waits[j] == 0));
while (ready.TryDequeue(out string? job))
{
    foreach (string next in after[job])
        if (--waits[next] == 0) ready.Enqueue(next);      // that was the last thing it waited for
    Console.WriteLine($"{job,-8} then ready: {string.Join(", ", ready)}");
}`),
      { ul: [
        "`--waits[next] == 0` takes 1 away first and then compares. It is true once for each job: at the moment its last need is done.",
        "This is **Kahn's algorithm**. No job is ever asked \"are you ready yet?\": it is told."
      ] },
      page("Rules"),
      { table: { head: ["Rule", "Why"], rows: [
        ["an arrow runs from the **need** to the job that needs it", "then doing a job tells you whom to look at next"],
        ["start with **every** job whose count is 0", "there may be several, and some may have no arrows at all"],
        ["a job joins the queue when its count **reaches** 0", "so it joins once"],
        ["compare `order.Count` with n at the end", "fewer means that a circle of needs exists"],
        ["several orders can be right", "unless you add a rule for ties, do not expect a certain one"]
      ] } },
      { h: "A circle has no order" },
      run("circle", "one link too many, and the order comes out short", C`var links = new[] { (0, 1), (1, 2), (2, 3), (3, 4) };
Show(links);
Show([.. links, (3, 1)]);                 // and now 1 needs 3 as well

void Show((int, int)[] links)
{
    var order = Order(5, links);
    Console.WriteLine($"{string.Join(" ", order)}: {(order.Count == 5 ? "all of them" : $"{5 - order.Count} left over")}");
}
` + ORDERED),
      { ul: [
        "1, 2 and 3 wait for each other, so none of them ever reaches 0. 4 is left over too, although it is not on the circle: it needs 3.",
        "Nothing is thrown and nothing hangs. The short order is the **only** sign. A directed graph without circles is called **acyclic**, or a **DAG**: a directed acyclic graph."
      ] },
      page("Variations"),
      { h: "One order that everybody agrees on" },
      run("ties", "of those ready, the first in the alphabet", C`var needs = new Dictionary<string, string[]> { ["ui"] = ["core", "icons"], ["core"] = [], ["app"] = ["ui", "net"], ["net"] = ["core"], ["icons"] = [] };
var after = needs.Keys.ToDictionary(k => k, _ => new List<string>());
var waits = needs.ToDictionary(p => p.Key, p => p.Value.Length);
foreach (var (job, list) in needs)
    foreach (string need in list) after[need].Add(job);

var ready = new PriorityQueue<string, string>(StringComparer.Ordinal);
foreach (string job in needs.Keys) if (waits[job] == 0) ready.Enqueue(job, job);
var order = new List<string>();
while (ready.TryDequeue(out string? job, out _))
{
    order.Add(job);
    foreach (string next in after[job]) if (--waits[next] == 0) ready.Enqueue(next, next);
}
Console.WriteLine(string.Join(" ", order));`),
      { ul: [ "Only the waiting room changed: a heap (D3.2) in place of the queue. Now the same needs always give the same order, whatever order they were typed in." ] },
      { h: "In rounds: what can be done side by side?" },
      run("rounds", "everything ready now is one round", C`var after = new List<int>[] { [2, 3], [3], [4], [4, 5], [], [] };
int[] waits = { 0, 0, 1, 2, 2, 1 };
var round = Enumerable.Range(0, 6).Where(v => waits[v] == 0).ToList();
for (int day = 1; round.Count > 0; day++)
{
    Console.WriteLine($"day {day}: {string.Join(" and ", round)}");
    var tomorrow = new List<int>();
    foreach (int v in round)
        foreach (int next in after[v])
            if (--waits[next] == 0) tomorrow.Add(next);
    round = tomorrow;
}`),
      { h: "How soon can it all be finished?" },
      run("chain", "each job starts when the last of its needs is finished", C`string[] name = { "plan", "code", "art", "test", "trailer", "release" };
int[] days = { 2, 5, 3, 2, 3, 1 };
var links = new[] { (0, 1), (0, 2), (1, 3), (2, 4), (3, 5), (4, 5) };
var start = new int[6];
foreach (int v in Order(6, links))
{
    int end = start[v] + days[v];
    Console.WriteLine($"{name[v],-8} day {start[v]} to {end}");
    foreach (var (first, then) in links)
        if (first == v) start[then] = Math.Max(start[then], end);
}
` + ORDERED),
      { ul: [
        "When a job's turn comes, all its needs have had theirs. So `start[v]` is **final**, and each job is worked out once. That is what the order is for.",
        "The end of the last job is the length of the **longest chain**: plan, code, test, release takes 2 + 5 + 2 + 1 = 10 days. A delay in any of those four delays the release. plan, art, trailer, release takes only 9, so art and trailer have a day to spare.",
        "In a graph with circles, no fast way to find the longest route without repeats is known. Here it costs one walk along the order."
      ] },
      page("Under the hood"),
      { h: "Why somebody is always ready" },
      { ul: [
        "Suppose nobody is ready: every job left waits for another one that is left. Stand on any of them and **step back** to something it waits for. Then step back again.",
        "You can always take another step, but there are only n jobs. So after at most n steps you stand on a job for the **second time**: you have walked round a circle.",
        "Turn it over: if there is no circle, somebody is ready, always. So Kahn's algorithm never stops early without a reason, and the walk back **names** the reason."
      ] },
      run("walk", "from a job that is left over, back to the circle", C`string names = "abcdef";
var needs = new string[] { "", "ad", "b", "c", "d", "" };          // b needs a and d, c needs b, …
string left = "bcde";                                              // what Kahn's algorithm could not place
var path = new List<char>();
char at = 'e';
while (!path.Contains(at))
{
    path.Add(at);
    at = needs[names.IndexOf(at)].First(left.Contains);            // any need that is left over too
}
Console.WriteLine($"walked back {string.Join(" ", path)}, and met {at} again");
var circle = path.Skip(path.IndexOf(at)).Reverse().ToList();
Console.WriteLine($"{string.Join(" > ", circle)} > {circle[0]}");`),
      { ul: [ "`e` is on the walk and not on the circle. Cut the path where the repeated job was first met. The walk goes against the arrows, so turn it round to print them." ] },
      { h: "The cost" },
      run("cost", "each job is taken once and each link is looked at once", C`foreach (int n in new[] { 100, 200, 400 })
{
    var after = Enumerable.Range(0, n).Select(_ => new List<int>()).ToArray();
    var waits = new int[n];
    for (int i = 0; i + 1 < n; i++) { after[i + 1].Add(i); waits[i]++; }     // the chain from the first page
    int looks = 0;
    var ready = new Queue<int>(Enumerable.Range(0, n).Where(v => waits[v] == 0));
    while (ready.TryDequeue(out int v))
    {
        looks++;
        foreach (int next in after[v]) { looks++; if (--waits[next] == 0) ready.Enqueue(next); }
    }
    Console.WriteLine($"{n} jobs: {looks} looks");
}`),
      { ul: [ "O(V + E), as for a breadth-first search. It **is** nearly that search: the difference is that a job joins the queue at its **last** arrow in, not at its first." ] },
      { h: "The other way: depth first" },
      run("dfs", "write a job down when everything after it is written, then turn the list round", C`var after = new int[][] { [2, 3], [3], [4], [4, 5], [], [] };
var state = new int[6];                      // 0 not met, 1 on the path now, 2 finished
var order = new List<int>();
bool fine = true;
for (int v = 0; v < 6; v++) if (state[v] == 0) Visit(v);
order.Reverse();
Console.WriteLine(fine ? string.Join(" ", order) : "a circle");

void Visit(int v)
{
    state[v] = 1;
    foreach (int next in after[v])
    {
        if (state[next] == 1) fine = false;  // we are standing on it: a circle
        if (state[next] == 0) Visit(next);
    }
    state[v] = 2;
    order.Add(v);
}`),
      { ul: [
        "A different order from Kahn's, and just as right.",
        "Three states are needed, not two. Meeting a **finished** job is normal: two roads lead to it. Meeting one that is **on the path now** is a circle.",
        "A chain of 100,000 jobs is 100,000 calls deep, and may overflow the stack (12.6). Kahn's algorithm has no such limit."
      ] },
      page("Pitfalls"),
      { h: "A lambda that calls itself — CS0165" },
      run("pit-lambda", "visit is used inside itself before it has a value", C`var after = new int[][] { [1], [] };
Action<int> visit = v => { foreach (int next in after[v]) visit(next); Console.WriteLine(v); };
visit(0);`),
      "Use a local function, `void Visit(int v)`: it may call itself.",
      { h: "Changing the queue inside a foreach — InvalidOperationException" },
      run("pit-foreach", "the queue grows while foreach walks along it", C`var ready = new Queue<string>(["plan"]);
foreach (string job in ready)
{
    Console.WriteLine(job);
    if (job == "plan") ready.Enqueue("code");
}`),
      "Take jobs out with `while (ready.TryDequeue(out …))`. Then adding is allowed.",
      { h: "The arrow the wrong way round" },
      run("pit-way", "\"tea needs water\" stored as tea before water", C`var needs = new[] { ("tea", "water"), ("water", "kettle") };       // (job, what it needs)
string[] all = { "tea", "water", "kettle" };
var links = needs.Select(p => (Array.IndexOf(all, p.Item1), Array.IndexOf(all, p.Item2))).ToArray();
Console.WriteLine(string.Join(", ", Order(3, links).Select(v => all[v])));
` + ORDERED),
      "The order is exactly backwards. Data usually says \"job: its needs\"; the arrow must go **from the need**. Check one line by hand.",
      { h: "Not looking for the circle" },
      run("pit-silent", "three jobs asked for, one printed, and no complaint", C`var order = Order(3, [(0, 1), (1, 2), (2, 1)]);
Console.WriteLine($"Do them in this order: {string.Join(" ", order)}");
` + ORDERED),
      { h: "Counting a link twice and storing it once" },
      run("pit-twice", "the same need was typed twice", C`var after = new HashSet<string>[] { [], [] };
var waits = new int[2];
foreach (var (first, then) in new[] { (0, 1), (0, 1) })
{
    after[first].Add($"job {then}");          // a set keeps one
    waits[then]++;                            // and this counts two
}
waits[1] -= after[0].Count;                   // job 0 is done
Console.WriteLine($"job 1 still waits for {waits[1]}");`),
      "Count only when the set says that the link is new: `if (after[first].Add(then)) waits[then]++;`. Or keep a list and count both.",
      page("Choosing"),
      { table: { head: ["You need", "Use"], rows: [
        ["one order, or \"impossible\"", "Kahn's algorithm: the left-over jobs come free"],
        ["the order nearest to the alphabet, or to a priority", "Kahn's with a heap"],
        ["what can be done side by side", "Kahn's, a whole round at a time"],
        ["you are already searching depth first", "the finishing order, turned round"],
        ["two jobs that must not be done **at once**, with no \"before\"", "not this: that is colouring (D3.16)"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 12.12 directed graphs and both searches; D3.2 the heap; 12.6 why deep recursion is a risk.",
        "**Next:** D3.11 fills tables, and a table's cells also need an order; D3.16 the timetable begins with this lesson.",
        "**In real life:** build tools compile projects in this order, and `dotnet restore` refuses packages that need each other in a circle.",
        "**AQA:** 4.2.4.1 directed graphs. The sort itself goes beyond the specification."
      ] },
      page("Good practice"),
      { ul: [
        "Write one sentence at the top: \"an arrow means …\". Arrows drawn the other way still give an order: the wrong one.",
        "Collect **every** name first, also those that appear only as somebody's need.",
        "A message that names the circle (`a > b > a`) can be acted on. \"Circular dependency\" alone cannot.",
        "In a test, do not compare with one order when several are right. Check that each job comes after its needs."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Install in order*, *Name the circle*, *How soon?* and *A strange alphabet*." ] },
      page("Quick reference"),
      run("qr", "Kahn's algorithm", C`var after = new List<int>[] { [1, 2], [3], [3], [] };
int[] waits = new int[4];
foreach (var list in after) foreach (int v in list) waits[v]++;
var ready = new Queue<int>(Enumerable.Range(0, 4).Where(v => waits[v] == 0));
var order = new List<int>();
while (ready.TryDequeue(out int v))
{
    order.Add(v);
    foreach (int next in after[v]) if (--waits[next] == 0) ready.Enqueue(next);
}
Console.WriteLine(order.Count == 4 ? string.Join(" ", order) : "a circle");`),
      { ul: [
        "Arrow: from the need to the job. Count the arrows **in**.",
        "Ready = 0. Do it, take 1 from each it points to.",
        "Fewer than n done = a circle. Walk back along left-over needs to name it.",
        "`PriorityQueue` for a fixed order; whole rounds for \"side by side\".",
        "In the order, each value is final when its turn comes. O(V + E)."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0165", "a lambda cannot call itself before it is assigned", "Pitfalls"],
        ["InvalidOperationException", "the queue was changed inside `foreach`", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var after = new int[][] { [3], [0, 2], [3], [] };
int[] waits = { 1, 0, 1, 2 };
var ready = new Queue<int>([1]);
while (ready.TryDequeue(out int v))
{
    Console.Write($"{v} ");
    foreach (int next in after[v]) if (--waits[next] == 0) ready.Enqueue(next);
}
Console.WriteLine();`, why: "1 lets 0 and 2 go, in that order. 0 takes 3 from 2 to 1, and only 2 takes it to 0.", concepts: ["topological-order"] },
        { id: "p2", src: C`var after = new int[][] { [1], [2], [1], [] };
int[] waits = { 0, 2, 1, 0 };
var ready = new Queue<int>([0, 3]);
int done = 0;
while (ready.TryDequeue(out int v))
{
    done++;
    foreach (int next in after[v]) if (--waits[next] == 0) ready.Enqueue(next);
}
Console.WriteLine($"{done} done, waits {string.Join(" ", waits)}");`, why: "0 takes 1 from two to one. 1 and 2 still wait for each other, so only 0 and 3 are done.", concepts: ["circle-check"] },
        { id: "p3", src: C`var after = new int[][] { [2], [2], [3], [] };
var met = new bool[4];
string written = "";
for (int v = 0; v < 4; v++) if (!met[v]) Visit(v);
Console.WriteLine(written);

void Visit(int v)
{
    met[v] = true;
    foreach (int next in after[v]) if (!met[next]) Visit(next);
    written = v + written;
}`, why: "3 is finished first, then 2 and 0, each put at the front: 023. 1 starts later and goes in front of them all.", concepts: ["finish-order"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap: a job joins the queue when the last thing it waits for is done.", src: C`var after = new int[][] { [1, 2], [2], [] };
int[] waits = { 0, 1, 2 };
var ready = new Queue<int>([0]);
while (ready.TryDequeue(out int v))
{
    Console.Write(v);
    foreach (int next in after[v]) if (@@) ready.Enqueue(next);
}
Console.WriteLine();`, out: "012", answer: "--waits[next] == 0", concepts: ["topological-order"] },
        { id: "f2", q: "The jobs are in order already. Fill the gap so that a job starts when the last of its needs is finished.", src: C`int[] days = { 3, 1, 2 };
var after = new int[][] { [1, 2], [2], [] };
var start = new int[3];
for (int v = 0; v < 3; v++)
    foreach (int next in after[v]) start[next] = @@;
Console.WriteLine(string.Join(" ", start));`, out: "0 3 4", answer: "Math.Max(start[next], start[v] + days[v])", concepts: ["longest-chain"] }
      ],
      bug: [
        { id: "b1", q: "Boots need socks, and socks need clean feet. It should print feet socks boots.", src: C`string[] names = { "boots", "socks", "feet" };
var needs = new int[][] { [1], [2], [] };                 // boots need socks, …
var after = new List<int>[] { [], [], [] };
var waits = new int[3];
for (int job = 0; job < 3; job++)
    foreach (int need in needs[job]) { after[job].Add(need); waits[need]++; }
var ready = new Queue<int>(Enumerable.Range(0, 3).Where(v => waits[v] == 0));
var order = new List<string>();
while (ready.TryDequeue(out int v))
{
    order.Add(names[v]);
    foreach (int next in after[v]) if (--waits[next] == 0) ready.Enqueue(next);
}
Console.WriteLine(string.Join(" ", order));`, out: "feet socks boots", fixedText: "prints feet socks boots", why: "The arrows run from the job to its need. They must run from the need: after[need].Add(job) and waits[job]++.", concepts: ["topological-order"] },
        { id: "b2", q: "Two roads lead to job 3, and there is no circle: it should print fine.", src: C`var after = new int[][] { [1, 2], [3], [3], [] };
var met = new bool[4];
bool circle = false;
Visit(0);
Console.WriteLine(circle ? "circle" : "fine");

void Visit(int v)
{
    met[v] = true;
    foreach (int next in after[v])
        if (met[next]) circle = true;
        else Visit(next);
}`, out: "fine", fixedText: "prints fine", why: "Job 3 was met before, and it is finished: that is not a circle. Only a job that is on the path at this moment closes one, so three states are needed.", concepts: ["finish-order", "circle-check"] }
      ]
    },
    flashcards: [
      ["What is a topological order?", "An order of the vertices of a directed graph in which every arrow points forwards: nothing comes before what it needs."],
      ["When does a directed graph have no topological order?", "Exactly when it has a circle (a directed cycle)."],
      ["What does Kahn's algorithm keep for each job?", "How many jobs it still waits for: the number of arrows into it, its in-degree."],
      ["When does a job join the queue in Kahn's algorithm?", "When its count of unmet needs falls to 0, and so exactly once."],
      ["How does Kahn's algorithm show you a circle?", "It stops with fewer than n jobs done. Those left are on a circle, or need something that is."],
      ["How do you find the circle itself?", "Start at a left-over job and keep stepping back to a left-over need. The first job you meet twice is on the circle."],
      ["How do you get a topological order from a depth-first search?", "Write each vertex down when its call finishes, then turn the list round."],
      ["Why does a depth-first circle check need three states?", "A finished vertex may be met again without harm. Only one still on the current path closes a circle."],
      ["What does a topological sort cost?", "O(V + E): each vertex is taken once and each arrow is followed once."],
      ["Why is the longest chain easy to find in topological order?", "When a job's turn comes, all its needs are finished, so its own start time is final."]
    ],
    quiz: [
      { q: "Job A must come before B and C, and both must come before D. How many right orders are there?", opts: ["1", "2", "4", "24"], ans: 1, why: "A is first and D is last. Only B and C can change places." },
      { q: "Kahn's algorithm on 10 jobs ends with 7 done. What is certain?", opts: ["the 3 left form one circle", "the queue was filled in a bad order", "at least one circle exists among the 3 left", "3 jobs had no needs at all"], ans: 2, why: "A circle exists, but one of the three may only be waiting for it from outside." },
      { q: "Which change makes the answer independent of the order in which the jobs were typed?", opts: ["a heap in place of the queue", "a stack in place of the queue", "a list in place of the queue", "a second queue for ties"], ans: 0, why: "The heap always gives the smallest job that is ready, by a rule of the job itself." },
      { q: "What must an arrow mean, so that doing a job tells you which counts to lower?", opts: ["it points from a job to what it needs", "it points from the later to the earlier", "it joins jobs that can share a day", "it points from a need to the job"], ans: 3, why: "Then the arrows out of a finished job lead to exactly those that waited for it." },
      { q: "In a depth-first search you meet a vertex that is already finished. That means…", opts: ["there is a circle through it", "a second road leads to it", "the graph has no order", "the search began in the wrong place"], ans: 1, why: "Everything after it is done. Only a vertex on the current path would close a circle." }
    ]
  });
  K.add({ tasks: {
    "D3.6-install": { lesson: "D3.6", title: "Install in order", tier: "core", minutes: 25, concepts: ["topological-order"],
      statement: ["Each line is a package and the packages it needs, as `app: ui net`. A package that needs nothing has nothing after its colon. A package may appear **only** as somebody's need: it must be installed too, and needs nothing itself.", "Print the packages in an order that respects every need, separated by spaces. Whenever several are ready, take the first in the alphabet (`StringComparer.Ordinal`), with a `PriorityQueue`. If there is no order, print `stuck: ` and the packages that cannot be installed, in alphabetical order."],
      starter: C`while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(':');
    string job = p[0];
    string[] needs = p[1].Split(' ', StringSplitOptions.RemoveEmptyEntries);
}
`,
      examples: [{ stdin: "app: ui net\nui: core icons\nnet: core", out: "core icons net ui app" }],
      hidden: [{ stdin: "a: b\nb: c\nc: b\nd:", out: "stuck: a b c" }, { stdin: "z:\ny:\nx: z", out: "y z x" }, { stdin: "solo:", out: "solo" }, { stdin: "b: a\nc: a\nd: b c\na: e\nf: d", out: "e a b c d f" }],
      rules: [uses(/PriorityQueue</, "Keep the packages that are ready in a PriorityQueue.")],
      hints: ["Two dictionaries: after (name to a list of names) and waits (name to a number). A small local function that adds a name to both, if it is new, deals with packages that are only needs.", "For each need: after[need].Add(job); waits[job]++. Then put every name with 0 into the heap, with itself as the priority.", "At the end: if the order holds fewer names than waits has, print those whose count is still above 0."],
      answer: C`var after = new Dictionary<string, List<string>>();
var waits = new Dictionary<string, int>();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(':');
    string job = p[0];
    Know(job);
    foreach (string need in p[1].Split(' ', StringSplitOptions.RemoveEmptyEntries))
    {
        Know(need);
        after[need].Add(job);
        waits[job]++;
    }
}

var ready = new PriorityQueue<string, string>(StringComparer.Ordinal);
foreach (var (name, count) in waits) if (count == 0) ready.Enqueue(name, name);
var order = new List<string>();
while (ready.TryDequeue(out string? name, out _))
{
    order.Add(name);
    foreach (string next in after[name]) if (--waits[next] == 0) ready.Enqueue(next, next);
}
Console.WriteLine(order.Count == waits.Count
    ? string.Join(" ", order)
    : "stuck: " + string.Join(" ", waits.Where(w => w.Value > 0).Select(w => w.Key).Order(StringComparer.Ordinal)));

void Know(string name)
{
    if (waits.TryAdd(name, 0)) after[name] = [];
}` },
    "D3.6-circle": { lesson: "D3.6", title: "Name the circle", tier: "core", minutes: 25, concepts: ["circle-check"],
      statement: ["Each line is `cell: cells`, a spreadsheet cell and the cells its formula reads. Every cell has a line of its own. If all of them can be worked out, print `fine`.", "Otherwise name one circle. Among the cells that can **not** be worked out, start from the first in the alphabet, and keep stepping to the first in the alphabet of the cells it reads that cannot be worked out either. Stop at the cell you meet for the second time. Print the circle from that cell, in the order you **walked** it, as `b2 reads c1 reads b2`."],
      starter: C`var reads = new Dictionary<string, string[]>();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(':');
    reads[p[0]] = p[1].Split(' ', StringSplitOptions.RemoveEmptyEntries);
}
`,
      examples: [{ stdin: "a1: b2\nb2: c1\nc1: b2 d4\nd4:", out: "b2 reads c1 reads b2" }],
      hidden: [{ stdin: "a1: b1 c1\nb1: c1\nc1:", out: "fine" }, { stdin: "a1: a1", out: "a1 reads a1" }, { stdin: "e5: d4\nd4: c3 a1\nc3: e5\na1:\nb2: e5", out: "e5 reads d4 reads c3 reads e5" }, { stdin: "a1: d4 c3\nb2: a1\nc3: b2\nd4: d4", out: "a1 reads c3 reads b2 reads a1" }],
      rules: [],
      hints: ["First find what can be worked out: Kahn's algorithm. An arrow runs from the cell that is read to the cell that reads it, and a cell's count begins at reads[cell].Length.", "The cells whose count stays above 0 are the left-over ones. Put them in a set.", "path is a list. While it does not contain the current cell: add it, then step to reads[cell].Where(left.Contains).Order(StringComparer.Ordinal).First(). Then skip to path.IndexOf(cell)."],
      answer: C`var reads = new Dictionary<string, string[]>();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(':');
    reads[p[0]] = p[1].Split(' ', StringSplitOptions.RemoveEmptyEntries);
}

var readers = reads.Keys.ToDictionary(k => k, _ => new List<string>());
var waits = reads.ToDictionary(r => r.Key, r => r.Value.Length);
foreach (var (cell, list) in reads)
    foreach (string source in list) readers[source].Add(cell);
var ready = new Queue<string>(waits.Where(w => w.Value == 0).Select(w => w.Key));
var left = reads.Keys.ToHashSet();
while (ready.TryDequeue(out string? cell))
{
    left.Remove(cell);
    foreach (string next in readers[cell]) if (--waits[next] == 0) ready.Enqueue(next);
}

if (left.Count == 0) { Console.WriteLine("fine"); return; }
var path = new List<string>();
string at = left.Order(StringComparer.Ordinal).First();
while (!path.Contains(at))
{
    path.Add(at);
    at = reads[at].Where(left.Contains).Order(StringComparer.Ordinal).First();
}
Console.WriteLine(string.Join(" reads ", path.Skip(path.IndexOf(at)).Append(at)));` },
    "D3.6-soon": { lesson: "D3.6", title: "How soon?", tier: "core", minutes: 30, concepts: ["longest-chain", "topological-order"],
      statement: ["`days[i]` is how long job i takes, and a link (a, b) says that a must be finished before b starts. Any number of jobs can go on at once. There is never a circle, but the jobs are **not** numbered in a good order.", "Set `total` to the day on which everything is finished (work starts on day 0), and `waiting` to the number of jobs that cannot start on day 0. The hidden case has 4,000 jobs and 20,000 links. A method that walks every chain cannot finish, and neither can one that reads through all the links again for each job."],
      starter: C`var (days, links) = Read();
int total = 0, waiting = 0;

// your code here

Console.WriteLine($"{total} days, {waiting} must wait");

/* the days of each job on one line, then one link a line;
   or: made JOBS LINKS SEED */
static (int[] Days, (int First, int Then)[] Links) Read()
{
    string[] first = (Console.ReadLine() ?? "").Split(' ');
    if (first[0] == "made")
    {
        int n = int.Parse(first[1]), m = int.Parse(first[2]), seed = int.Parse(first[3]);
        int[] ends = Made(2 * m, seed, 0, n - 1);
        return (Made(n, seed + 1, 1, 9), Enumerable.Range(0, m)
            .Select(i => (Low: Math.Min(ends[2 * i], ends[2 * i + 1]), High: Math.Max(ends[2 * i], ends[2 * i + 1])))
            .Where(p => p.Low < p.High)
            .Select(p => (n - 1 - p.Low, n - 1 - p.High)).ToArray());
    }
    var list = new List<(int, int)>();
    while (Console.ReadLine() is string line && line != "")
    {
        string[] p = line.Split(' ');
        list.Add((int.Parse(p[0]), int.Parse(p[1])));
    }
    return (first.Select(int.Parse).ToArray(), list.ToArray());
}
` + GEN,
      examples: [{ stdin: "1 2 5 3\n1 0\n2 0\n1 3", out: "6 days, 2 must wait" }],
      hidden: [{ stdin: "4 9 2", out: "9 days, 0 must wait" }, { stdin: "1 1 1 1\n3 2\n2 1\n1 0", out: "4 days, 3 must wait" }, { stdin: "2 8 3 1\n2 1\n0 2\n2 1\n0 3", out: "13 days, 3 must wait" }, { stdin: "made 4000 20000 31", out: "132 days, 3593 must wait" }],
      rules: [],
      hints: ["Build after[] as lists and count waits[]. The jobs that must wait are those whose count is above 0 at the start: count them before you begin.", "When a job leaves the queue, its start[] is final. Its end is start[v] + days[v]; total is the largest end.", "For each next: start[next] = Math.Max(start[next], end); then lower its count, and queue it at 0."],
      answer: C`var (days, links) = Read();
int total = 0, waiting = 0;

int n = days.Length;
var after = Enumerable.Range(0, n).Select(_ => new List<int>()).ToArray();
int[] waits = new int[n], start = new int[n];
foreach (var (first, then) in links)
{
    after[first].Add(then);
    waits[then]++;
}
waiting = waits.Count(w => w > 0);
var ready = new Queue<int>(Enumerable.Range(0, n).Where(v => waits[v] == 0));
while (ready.TryDequeue(out int v))
{
    int end = start[v] + days[v];
    total = Math.Max(total, end);
    foreach (int next in after[v])
    {
        start[next] = Math.Max(start[next], end);
        if (--waits[next] == 0) ready.Enqueue(next);
    }
}

Console.WriteLine($"{total} days, {waiting} must wait");

static (int[] Days, (int First, int Then)[] Links) Read()
{
    string[] first = (Console.ReadLine() ?? "").Split(' ');
    if (first[0] == "made")
    {
        int n = int.Parse(first[1]), m = int.Parse(first[2]), seed = int.Parse(first[3]);
        int[] ends = Made(2 * m, seed, 0, n - 1);
        return (Made(n, seed + 1, 1, 9), Enumerable.Range(0, m)
            .Select(i => (Low: Math.Min(ends[2 * i], ends[2 * i + 1]), High: Math.Max(ends[2 * i], ends[2 * i + 1])))
            .Where(p => p.Low < p.High)
            .Select(p => (n - 1 - p.Low, n - 1 - p.High)).ToArray());
    }
    var list = new List<(int, int)>();
    while (Console.ReadLine() is string line && line != "")
    {
        string[] p = line.Split(' ');
        list.Add((int.Parse(p[0]), int.Parse(p[1])));
    }
    return (first.Select(int.Parse).ToArray(), list.ToArray());
}
` + GEN },
    "D3.6-letters": { lesson: "D3.6", title: "A strange alphabet", tier: "stretch", minutes: 35, concepts: ["topological-order", "circle-check"],
      statement: ["A dictionary from a far country, one word a line, is sorted by **its** alphabet, which uses our letters in another order. Print every letter that occurs, in an order that fits the list. Whenever several letters could come next, take the one that is first in **our** alphabet.", "Two neighbours in the list tell you one thing: at the first place where they differ, the letter of the upper word comes first. If a word comes straight after a longer one that begins with it (`abc`, then `ab`), or if the clues go round in a circle, print `not sorted`."],
      starter: C`var words = new List<string>();
while (Console.ReadLine() is string line && line != "") words.Add(line);
`,
      examples: [{ stdin: "ba\nbc\nac\ncab", out: "bac" }],
      hidden: [{ stdin: "abc\nab", out: "not sorted" }, { stdin: "x\ny\nx", out: "not sorted" }, { stdin: "dog", out: "dgo" }, { stdin: "za\nzb\nca\ncb", out: "abzc" }, { stdin: "ab\nab\nabc", out: "abc" }, { stdin: "hot\nhat\nth\nto\nao", out: "hota" }],
      rules: [],
      hints: ["Jobs are letters. Collect every letter first, each with an empty set of later letters and a count of 0.", "For each pair of neighbours find the first i where they differ. None, and the upper word is longer: not sorted. Otherwise it gives one arrow; the same arrow can come twice, so add to the count only when the set did not hold it.", "Then Kahn's algorithm with a PriorityQueue<char, char>. Fewer letters out than in: a circle."],
      answer: C`var words = new List<string>();
while (Console.ReadLine() is string line && line != "") words.Add(line);

var after = words.SelectMany(w => w).Distinct().ToDictionary(c => c, _ => new HashSet<char>());
var waits = after.Keys.ToDictionary(c => c, _ => 0);
bool sorted = true;
for (int k = 1; k < words.Count; k++)
{
    string upper = words[k - 1], lower = words[k];
    int i = 0;
    while (i < upper.Length && i < lower.Length && upper[i] == lower[i]) i++;
    if (i == upper.Length) continue;                      // the same word, or a beginning of the next
    if (i == lower.Length) { sorted = false; break; }
    if (after[upper[i]].Add(lower[i])) waits[lower[i]]++;
}

var ready = new PriorityQueue<char, char>();
foreach (var (c, count) in waits) if (count == 0) ready.Enqueue(c, c);
string order = "";
while (ready.TryDequeue(out char c, out _))
{
    order += c;
    foreach (char next in after[c]) if (--waits[next] == 0) ready.Enqueue(next, next);
}
Console.WriteLine(sorted && order.Length == waits.Count ? order : "not sorted");` }
  }, cards: {
    "uD36-order": { title: "The next one that is ready", lesson: "D3.6", concepts: ["topological-order"], kind: "predict",
      vary: function (r, n) {
        var p = shuffled(r, [0, 1, 2, 3, 4]), links = [], after = [[], [], [], [], []];
        while (links.length < 5) { var i = r(4), j = i + 1 + r(4 - i), key = p[i] + ">" + p[j]; if (links.indexOf(key) < 0) { links.push(key); after[p[i]].push(p[j]); } }
        return { prompt: "What does this print?", label: "links " + links.join(", "), params: [],
          src: "var after = new int[][] { " + after.map(function (a) { return "[" + a.join(", ") + "]"; }).join(", ") + " };\nvar waits = new int[5];\nforeach (int[] list in after) foreach (int v in list) waits[v]++;\nvar ready = new Queue<int>(Enumerable.Range(0, 5).Where(v => waits[v] == 0));\nwhile (ready.TryDequeue(out int v))\n{\n    Console.Write($\"{v} \");\n    foreach (int next in after[v]) if (--waits[next] == 0) ready.Enqueue(next);\n}\nConsole.WriteLine();",
          hint: "First write how many arrows come into each number. Those with 0 start, from the smallest." };
      } },
    "uD36-kahn": { title: "Order, or a circle", lesson: "D3.6", concepts: ["topological-order", "circle-check"], kind: "write",
      vary: function (r, n) {
        var what = pick(r, [["job", "jobs"], ["topic", "topics"], ["package", "packages"], ["step", "steps"]]), bad = pick(r, ["circle", "impossible", "stuck"]);
        var f = function (m, ls) { var w = [], q = [], o = []; for (var i = 0; i < m; i++) w.push(ls.filter(function (l) { return l[1] === i; }).length); for (i = 0; i < m; i++) if (!w[i]) q.push(i); while (q.length) { var v = q.shift(); o.push(v); ls.forEach(function (l) { if (l[0] === v && --w[l[1]] === 0) q.push(l[1]); }); } return o.length === m ? String(m) + " done" : bad + ": " + (m - o.length) + " left"; };
        var mk = function (m, ls) { return { stdin: m + "\n" + ls.map(function (l) { return l.join(" "); }).join("\n"), out: f(m, ls) }; };
        var p = shuffled(r, [0, 1, 2, 3, 4]), chain = [[p[0], p[1]], [p[1], p[2]], [p[0], p[3]], [p[3], p[2]], [p[2], p[4]]];
        var head = "int n = int.Parse(Console.ReadLine() ?? \"0\");\n";
        return { prompt: "The first line is n, the number of " + what[1] + ", numbered from 0. Each other line, `A B`, says that " + what[0] + " A comes **before** B. Use Kahn's algorithm. Print `n done` with the number if all of them can be put in order, or `" + bad + ": K left` with how many could not be.",
          label: what[1] + ", or " + bad, params: [what[1], bad],
          starter: head,
          cases: [mk(5, chain), mk(5, chain.concat([[p[4], p[1]]])), mk(3, [[0, 1], [0, 1]]), mk(2, [[0, 1], [1, 0]])],
          rules: [{ id: "queue", test: function (s) { return /Queue<|Stack<|List</.test(s); }, msg: "Keep the ones that are ready in a queue." }],
          hint: "after[A].Add(B) and waits[B]++. Start with the zeros, and count how many leave the queue.",
          answer: head + "var after = Enumerable.Range(0, n).Select(_ => new List<int>()).ToArray();\nvar waits = new int[n];\nwhile (Console.ReadLine() is string line && line != \"\")\n{\n    int[] p = line.Split(' ').Select(int.Parse).ToArray();\n    after[p[0]].Add(p[1]);\n    waits[p[1]]++;\n}\nvar ready = new Queue<int>(Enumerable.Range(0, n).Where(v => waits[v] == 0));\nint done = 0;\nwhile (ready.TryDequeue(out int v))\n{\n    done++;\n    foreach (int next in after[v]) if (--waits[next] == 0) ready.Enqueue(next);\n}\nConsole.WriteLine(done == n ? $\"{n} done\" : $\"" + bad + ": {n - done} left\");" };
      } },
    "uD36-finish": { title: "Written down last", lesson: "D3.6", concepts: ["finish-order"], kind: "predict",
      vary: function (r, n) {
        var p = shuffled(r, [0, 1, 2, 3, 4]), after = [[], [], [], [], []], links = [];
        while (links.length < 4) { var i = r(4), j = i + 1 + r(4 - i), key = p[i] + ">" + p[j]; if (links.indexOf(key) < 0) { links.push(key); after[p[i]].push(p[j]); } }
        return { prompt: "What does this print?", label: "depth first over " + links.join(", "), params: [],
          src: "var after = new int[][] { " + after.map(function (a) { return "[" + a.join(", ") + "]"; }).join(", ") + " };\nvar met = new bool[5];\nvar order = new List<int>();\nfor (int v = 0; v < 5; v++) if (!met[v]) Visit(v);\n" + (n % 2 ? "" : "order.Reverse();\n") + "Console.WriteLine(string.Join(\" \", order));\n\nvoid Visit(int v)\n{\n    met[v] = true;\n    foreach (int next in after[v]) if (!met[next]) Visit(next);\n    order.Add(v);\n}",
          hint: "A number is added when its call ends, so everything after it is there already." };
      } },
    "uD36-chain": { title: "Days along the chain", lesson: "D3.6", concepts: ["longest-chain"], kind: "write",
      vary: function (r, n) {
        var ask = pick(r, [["total", "the day on which everything is finished"], ["start of the last job", "the day on which the **last** job, n - 1, can start"]]), unit = pick(r, ["days", "hours", "minutes"]);
        var f = function (d, ls) { var s = d.map(function () { return 0; }), t = 0; for (var v = 0; v < d.length; v++) { t = Math.max(t, s[v] + d[v]); ls.forEach(function (l) { if (l[0] === v) s[l[1]] = Math.max(s[l[1]], s[v] + d[v]); }); } return String(ask[0] === "total" ? t : s[d.length - 1]); };
        var mk = function (d, ls) { return { stdin: d.join(" ") + "\n" + ls.map(function (l) { return l.join(" "); }).join("\n"), out: f(d, ls) }; };
        var d = []; for (var i = 0; i < 6; i++) d.push(1 + r(9));
        var head = "int[] time = (Console.ReadLine() ?? \"\").Split(' ').Select(int.Parse).ToArray();\nvar start = new int[time.Length];\nvar links = new List<(int A, int B)>();\nwhile (Console.ReadLine() is string line && line != \"\")\n{\n    int[] p = line.Split(' ').Select(int.Parse).ToArray();\n    links.Add((p[0], p[1]));\n}\n";
        var what = ask[0] === "total" ? "day everything is finished" : ask[0];
        return { prompt: "The first line gives the " + unit + " each job takes. Each other line, `A B`, says that A must be finished before B starts, and A is always the **smaller** number, so 0, 1, 2 … is a topological order. Any number of jobs can go on at once, from time 0. Print " + ask[1].replace("the day on which", "the time at which") + ".",
          label: unit + ": " + (ask[0] === "total" ? "the end" : ask[0]), params: [unit, ask[0]],
          starter: head,
          cases: [mk(d, [[0, 2], [1, 2], [2, 4], [1, 3], [3, 5], [0, 5]]), mk([4], []), mk([3, 1, 2, 7], [[0, 1], [1, 2]])],
          rules: [{ id: "loop", test: function (s) { return /Math\.Max|>/.test(s); }, msg: "Keep the latest of the ends." }],
          hint: "Go through the jobs in order. For every link out of a job, the other end starts no sooner than this one's end.",
          answer: head + "int total = 0;\nfor (int v = 0; v < time.Length; v++)\n{\n    int end = start[v] + time[v];\n    total = Math.Max(total, end);\n    foreach (var (a, b) in links) if (a == v) start[b] = Math.Max(start[b], end);\n}\nConsole.WriteLine(" + (ask[0] === "total" ? "total" : "start[^1]") + ");" };
      } }
  } });
})();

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
        "Three states are needed, not two. Meeting a **finished** job is normal: another road led to it, or the search began there. Meeting one that is **on the path now** is a circle.",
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
Console.WriteLine($"{done} done, waits {string.Join(" ", waits)}");`, why: "0 lowers the count of 1 from two to one. 1 and 2 still wait for each other, so only 0 and 3 are done.", concepts: ["circle-check"] },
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
      { q: "In a depth-first search you meet a vertex that is already finished. That means…", opts: ["there is a circle through it", "it was explored earlier", "the graph has no order", "the search began in the wrong place"], ans: 1, why: "Everything after it is done. Only a vertex on the current path would close a circle." }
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

  /* ================================================================
     D3.7 Minimum spanning trees
     ================================================================ */
  /* the lesson's map: six towns, nine links; the links in `on` are the tree */
  var TOWNS = { A: [40, 90], B: [140, 30], C: [140, 150], D: [270, 30], E: [270, 150], F: [370, 90] };
  var ROADS = [["A", "B", 4], ["A", "C", 2], ["B", "C", 1], ["B", "D", 5], ["C", "D", 8], ["C", "E", 10], ["D", "E", 2], ["D", "F", 6], ["E", "F", 3]];
  function map(on, cap) {
    var items = Object.keys(TOWNS).map(function (k) { return { node: k, t: k, at: TOWNS[k], r: 16 }; });
    ROADS.forEach(function (l) {
      var taken = on.indexOf(l[0] + l[1]) >= 0;
      items.push({ edge: [l[0], l[1]], label: String(l[2]), c: taken ? "good" : "muted", w: taken ? 3 : 1, dash: taken ? null : "4 4" });
    });
    return { fig: { items: items, cap: cap } };
  }
  var LINKS = C`(string A, string B, int Cost)[] links =
[
    ("A", "B", 4), ("A", "C", 2), ("B", "C", 1), ("B", "D", 5), ("C", "D", 8),
    ("C", "E", 10), ("D", "E", 2), ("D", "F", 6), ("E", "F", 3)
];
`;
  var KRUSKAL = C`
/* the total cost, or -1 when the links cannot join all n towns */
static int Kruskal(int n, IEnumerable<(int A, int B, int Cost)> links)
{
    int[] parent = Enumerable.Range(0, n).ToArray();
    int total = 0, taken = 0;
    foreach (var (a, b, cost) in links.OrderBy(l => l.Cost))
    {
        int rootA = Find(a), rootB = Find(b);
        if (rootA == rootB) continue;               // joined already: it would close a loop
        parent[rootB] = rootA;
        total += cost;
        taken++;
    }
    return taken == n - 1 ? total : -1;

    int Find(int x)
    {
        while (parent[x] != x) x = parent[x] = parent[parent[x]];
        return x;
    }
}`;
  K.add({ concepts: {
    "spanning-trees": { name: "Everything joined, nothing spare", lesson: "D3.7", about: "n − 1 links, no loop, and what the cheapest tree does not promise" },
    "kruskal": { name: "Kruskal: the cheapest link that joins two groups", lesson: "D3.7", about: "a sort and a union-find" },
    "prim": { name: "Prim: grow one tree", lesson: "D3.7", about: "always the cheapest link out of what is joined so far" },
    "cut-rule": { name: "Why the cheapest crossing is safe", lesson: "D3.7", about: "swap it in, and the tree gets no dearer" }
  } });
  lesson("D3.7", {
    aqa: "4.2.4.1",
    notes: [
      page("The problem it solves"),
      { ul: [
        "Six towns want fast internet. Nine cables are possible, each with a price. Every town must be able to reach every other, perhaps **through** other towns.",
        "Which cables do you lay so that the **total** price is the least?",
        "A choice that joins everybody without a spare cable has n − 1 cables (D3.4): here 5 of the 9. The slow answer tries every such choice."
      ] },
      map([], "Six towns, nine possible cables and their prices."),
      run("brute", "every way to choose five cables of nine", LINKS + C`int tried = 0, joined = 0, best = int.MaxValue;
Choose(0, []);
Console.WriteLine($"{tried} choices of 5, {joined} join everybody, the cheapest costs {best}");

void Choose(int from, List<(string A, string B, int Cost)> chosen)
{
    if (chosen.Count == 5)
    {
        tried++;
        var group = "ABCDEF".ToDictionary(c => c.ToString(), c => c);
        foreach (var (a, b, _) in chosen)
        {
            char keep = group[a], drop = group[b];
            foreach (string t in group.Keys) if (group[t] == drop) group[t] = keep;
        }
        if (group.Values.Distinct().Count() > 1) return;
        joined++;
        best = Math.Min(best, chosen.Sum(l => l.Cost));
        return;
    }
    for (int i = from; i < links.Length; i++) Choose(i + 1, [.. chosen, links[i]]);
}`),
      { ul: [ "Fine for six towns. Ten towns with a cable possible between every two have 45 cables, and 886,163,135 ways to choose 9 of them." ] },
      page("Core idea"),
      { ul: [
        "A **spanning tree** is a set of links that joins every vertex and has no loop. *Spanning* means that it reaches everybody.",
        "The one with the least total is the **minimum spanning tree**, or **MST**.",
        "There is a simple way to it. Go through the links from the **cheapest** to the dearest. Take a link when it joins two separate groups. Leave it when its ends are together already.",
        "This is **Kruskal's algorithm**. It is a sort (12.5) and a union-find (D3.4), nothing more."
      ] },
      run("kruskal", "each link once, cheapest first", LINKS + C`var parent = "ABCDEF".ToDictionary(c => c.ToString(), c => c.ToString());
int total = 0;
foreach (var (a, b, cost) in links.OrderBy(l => l.Cost))
{
    string rootA = Find(a), rootB = Find(b);
    if (rootA == rootB) { Console.WriteLine($"{a}-{b} {cost,2} closes a loop"); continue; }
    parent[rootB] = rootA;
    total += cost;
    Console.WriteLine($"{a}-{b} {cost,2} taken");
}
Console.WriteLine($"total {total}");

string Find(string x)
{
    while (parent[x] != x) x = parent[x];
    return x;
}`),
      map(["BC", "AC", "DE", "EF", "BD"], "The five cables taken, in green: 1 + 2 + 2 + 3 + 5 = 13."),
      { ul: [
        "A method that takes what looks best now and never changes its mind is called **greedy**. Most greedy ideas are wrong (D3.8). This one is right, and *Under the hood* shows why.",
        "After five links are taken you could stop: with six towns there is nothing left to join."
      ] },
      page("Rules"),
      { table: { head: ["Fact", "Because"], rows: [
        ["a spanning tree of n vertices has n − 1 links", "each link turns two groups into one, from n groups down to 1"],
        ["links have **no direction**", "for one-way links neither method here is right"],
        ["with equal costs there may be several best trees", "they all have the same **total**"],
        ["with all costs different there is exactly one", "every choice in the proof is forced"],
        ["if the links cannot join everybody, there is no spanning tree", "you get one cheapest tree for each separate part: a **forest**"],
        ["negative costs are allowed", "only the order of the costs matters"]
      ] } },
      { h: "Prim's algorithm: grow one tree" },
      { ul: [
        "Begin at any town. Of all the links that lead **from a joined town to one that is not**, take the cheapest. Repeat until all are joined.",
        "The links that lead out wait in a **heap** (D3.2). A link whose far end has been joined in the meantime is thrown away when it comes out."
      ] },
      run("prim", "from A, always the cheapest way out", LINKS + C`var next = "ABCDEF".ToDictionary(c => c.ToString(), _ => new List<(string To, int Cost)>());
foreach (var (a, b, cost) in links) { next[a].Add((b, cost)); next[b].Add((a, cost)); }

var joined = new HashSet<string>();
var ways = new PriorityQueue<(string From, string To), int>();
ways.Enqueue(("start", "A"), 0);
int total = 0;
while (joined.Count < 6 && ways.TryDequeue(out var way, out int cost))
{
    if (!joined.Add(way.To)) continue;            // it was joined by a cheaper link
    total += cost;
    Console.WriteLine($"{way.To} from {way.From}, {cost}");
    foreach (var (to, price) in next[way.To])
        if (!joined.Contains(to)) ways.Enqueue((way.To, to), price);
}
Console.WriteLine($"total {total}");`),
      { ul: [ "The same tree in another order. The loop is Dijkstra's (12.13) with **one** change: the priority is the cost of the link alone, not the distance from the start." ] },
      page("Variations"),
      { h: "Prim's without a heap" },
      run("dense", "for each town outside: the cheapest link into the tree so far", C`int[] x = { 0, 4, 1, 6, 5 }, y = { 0, 1, 3, 4, 0 };      // houses on a map, cable along the streets
int n = x.Length, total = 0, looks = 0;
int[] near = Enumerable.Repeat(int.MaxValue, n).ToArray();
var joined = new bool[n];
near[0] = 0;
for (int round = 0; round < n; round++)
{
    int v = -1;
    for (int i = 0; i < n; i++)
    {
        looks++;
        if (!joined[i] && (v < 0 || near[i] < near[v])) v = i;
    }
    joined[v] = true;
    total += near[v];
    for (int i = 0; i < n; i++)
        if (!joined[i]) near[i] = Math.Min(near[i], Math.Abs(x[v] - x[i]) + Math.Abs(y[v] - y[i]));
}
Console.WriteLine($"total {total}, {looks} looks");`),
      { ul: [ "When every place can be linked to every other, there are about n²/2 links. This form never stores them: n rounds, each O(n). Two loops, two arrays, no heap." ] },
      { h: "Some links are there already" },
      run("free", "an old cable costs nothing", KRUSKAL.replace("\n/*", C`(int, int, int)[] prices = [(0, 1, 6), (1, 2, 5), (2, 3, 4), (3, 0, 7), (0, 2, 9)];
(int, int, int)[] old = [(0, 2, 0)];
Console.WriteLine($"from nothing: {Kruskal(4, prices)}");
Console.WriteLine($"with the old cable 0-2: {Kruskal(4, old.Concat(prices))}");
Console.WriteLine($"five towns, same links: {Kruskal(5, prices)}");

/*`)),
      { h: "The widest road" },
      run("widest", "the dearest first: a tree of the widest roads", C`(string A, string B, int Width)[] roads = [("A", "B", 7), ("B", "C", 4), ("A", "C", 5), ("C", "D", 6), ("B", "D", 3)];
var parent = "ABCD".ToDictionary(c => c.ToString(), c => c.ToString());
foreach (var (a, b, width) in roads.OrderByDescending(r => r.Width))
{
    if (Find(a) == Find(b)) continue;
    parent[Find(b)] = Find(a);
    Console.Write($"{a}-{b} {width}  ");
    if (Find("A") == Find("D")) { Console.WriteLine($"→ a lorry {width} wide gets from A to D"); break; }
}

string Find(string s)
{
    while (parent[s] != s) s = parent[s];
    return s;
}`),
      { ul: [
        "Turn the order round and you get the **maximum** spanning tree.",
        "The moment A and D come together, every road used is at least as wide as the last one taken. Without that road the wider ones do not join them. So its width is the best narrowest point any route can have."
      ] },
      { h: "Near miss: short routes" },
      run("routes", "the cheapest network is not the one with the shortest ways", C`(int A, int B, int Cost)[] links = [(0, 1, 1), (1, 2, 1), (2, 3, 1), (3, 4, 1), (0, 4, 2)];
Console.WriteLine($"cheapest network: {links.OrderBy(l => l.Cost).Take(4).Sum(l => l.Cost)}");
Console.WriteLine($"0 to 4 inside it: {1 + 1 + 1 + 1}, by the link left out: 2");`),
      { ul: [ "An MST keeps the **sum of the links** small. It promises nothing about the way between two towns. For that, use Dijkstra." ] },
      { h: "Near miss: places that need not be joined" },
      run("hub", "three towns must be joined; a hut on the hill may be used or not", KRUSKAL.replace("\n/*", C`foreach (int hut in new[] { 3, 4 })                  // the price from the hut to each town
{
    (int, int, int)[] direct = [(0, 1, 5), (1, 2, 5), (0, 2, 5)];
    (int, int, int)[] toHut = [(3, 0, hut), (3, 1, hut), (3, 2, hut)];
    Console.WriteLine($"hut at {hut}: towns only {Kruskal(3, direct)}, everything {Kruskal(4, direct.Concat(toHut))}");
}

/*`)),
      { ul: [
        "At 3 the hut saves money, at 4 it wastes it. Kruskal's cannot decide this: it joins **everything** it is given.",
        "\"Join these, and use the others if they help\" is the **Steiner tree** problem. One extra word in the question, and no fast method that is always right is known. With a few huts, try every set of them, and run Kruskal's for each."
      ] },
      page("Under the hood"),
      { h: "Why greed is safe here: the exchange" },
      { ol: [
        "Split the towns into two sides, in any way you like. Look at the links that **cross** from one side to the other, and call the cheapest one *c*.",
        "Suppose a friend has a best tree **without** c. Add c to it. There is now a loop, and it goes over c to the other side. So it must come back by another crossing link, *d*.",
        "Take d away. The loop is open again and everybody is still joined: it is a spanning tree.",
        "c costs no more than d. So the new tree is **no dearer** than the best one, and it contains c."
      ] },
      { ul: [
        "So taking c can never spoil the answer. This is the **cut rule**, and the step from d to c is an **exchange argument**. D3.8 uses the same step again and again.",
        "**Kruskal's** takes the cheapest link that joins two groups. Let one side be the group at one end: no cheaper link crosses, or it would have been taken before.",
        "**Prim's** takes the cheapest link out of its tree. The tree is one side, and the rest is the other.",
        "In both, none of the links taken **earlier** crosses the split. So d is never one of them: an exchange undoes nothing, and one best tree holds all the choices together."
      ] },
      run("swap", "start from a poor tree, and exchange until nothing gets cheaper", LINKS + C`var tree = links.Where(l => "AB CD CE BD DF".Contains(l.A + l.B)).ToList();
Console.WriteLine($"start {tree.Sum(l => l.Cost)}: {Text()}");
foreach (var c in links.OrderBy(l => l.Cost))
{
    if (tree.Contains(c)) continue;
    var loop = Path(c.A, c.B, "")!;                          // the way round without c
    var d = loop.MaxBy(l => l.Cost);
    if (d.Cost <= c.Cost) continue;
    tree.Remove(d);
    tree.Add(c);
    Console.WriteLine($"{c.A}-{c.B} for {d.A}-{d.B}: {tree.Sum(l => l.Cost)}");
}
Console.WriteLine($"end: {Text()}");

string Text() => string.Join(" ", tree.Select(l => l.A + l.B).Order());

List<(string A, string B, int Cost)>? Path(string at, string goal, string from)
{
    if (at == goal) return [];
    foreach (var l in tree)
    {
        string to = l.A == at ? l.B : l.B == at ? l.A : "";
        if (to == "" || to == from) continue;
        if (Path(to, goal, at) is { } rest) return [l, .. rest];
    }
    return null;
}`),
      { h: "The cost" },
      { table: { head: ["Method", "Cost", "Good when"], rows: [
        ["Kruskal", "O(E log E): the sort is the work", "the links come as a list"],
        ["Prim with a heap", "O(E log E)", "the graph is stored as neighbours"],
        ["Prim with an array", "O(V²)", "nearly every two are linked: maps, points"]
      ] } },
      { ul: [ "E is at most about V²/2, so log E is less than 2 log V. That is why you also see O(E log V): it is the same class." ] },
      page("Pitfalls"),
      { h: "Sort wants a number, not a yes or no — CS0029" },
      run("pit-compare", "a comparison must say before, equal or after", C`var links = new List<(string Name, int Cost)> { ("A-B", 4), ("B-C", 1) };
links.Sort((p, q) => p.Cost < q.Cost);
Console.WriteLine(links[0].Name);`),
      "`links.Sort((p, q) => p.Cost.CompareTo(q.Cost))`, or `OrderBy(l => l.Cost)`.",
      { h: "Links kept under their cost — ArgumentException" },
      run("pit-key", "two links cost 2, and a dictionary holds a key once", C`(string Name, int Cost)[] links = [("B-C", 1), ("A-C", 2), ("D-E", 2)];
var byCost = new SortedDictionary<int, string>();
foreach (var (name, cost) in links) byCost.Add(cost, name);
Console.WriteLine(string.Join(" ", byCost.Values));`),
      "Costs repeat. Sort a list, or use a `PriorityQueue`, which allows equal priorities.",
      { h: "Prim with Dijkstra's priority" },
      run("pit-distance", "adding up the way from the start grows the wrong tree", C`var next = new (int To, int Cost)[][] { [(1, 3), (2, 3)], [(0, 3), (2, 1)], [(0, 3), (1, 1)] };
foreach (bool addUp in new[] { false, true })
{
    var joined = new HashSet<int>();
    var ways = new PriorityQueue<(int To, int Cost), int>();
    ways.Enqueue((0, 0), 0);
    int total = 0;
    while (ways.TryDequeue(out var way, out int key))
    {
        if (!joined.Add(way.To)) continue;
        total += way.Cost;
        foreach (var (to, cost) in next[way.To]) ways.Enqueue((to, cost), addUp ? key + cost : cost);
    }
    Console.WriteLine($"priority {(addUp ? "distance from the start" : "cost of the link")}: total {total}");
}`),
      { h: "Not noticing that the network is in two parts" },
      run("pit-parts", "0-1 and 2-3 have no link between them", C`(int A, int B, int Cost)[] links = [(0, 1, 5), (2, 3, 4)];
int[] parent = { 0, 1, 2, 3 };
int total = 0;
foreach (var (a, b, cost) in links.OrderBy(l => l.Cost))
{
    if (Find(a) == Find(b)) continue;
    parent[Find(b)] = Find(a);
    total += cost;
}
Console.WriteLine($"everybody is joined for {total}");

int Find(int x) { while (parent[x] != x) x = parent[x]; return x; }`),
      "Count the links you take. Fewer than n − 1 means that somebody is cut off.",
      page("Choosing"),
      { table: { head: ["You need", "Use"], rows: [
        ["everything joined, least total", "Kruskal's or Prim's"],
        ["the shortest way from one place", "Dijkstra (12.13)"],
        ["are they joined at all?", "union-find or a search, no sorting"],
        ["things split into k groups, far apart", "Kruskal's, stopped early (a task below)"],
        ["one round trip through every town", "not this: the **travelling salesman**, where greed fails (D3.8)"],
        ["only some of the places joined", "try the sets of extra places; there is no fast rule"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** D3.4 union-find; D3.2 the heap; 12.13 Dijkstra; 12.5 sorting.",
        "**Next:** D3.8 asks which other greedy ideas have an exchange argument.",
        "**AQA:** 4.2.4.1 weighted graphs and 4.2.5.1 trees. The two algorithms go beyond the specification. In Further Maths they are part of the decision and discrete options."
      ] },
      page("Good practice"),
      { ul: [
        "Learn Kruskal's first: with a `UnionFind` class at hand it is six lines.",
        "Return the links as well as the total. A total alone cannot be checked by eye.",
        "Read the question for the words *one-way*, *some of the towns* and *shortest route*. Each of them means another problem.",
        "Check on a small case against every choice (D3.1). It costs ten minutes and finds the missing test for a second part."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Wire the villages*, *Houses on a map*, *A gap between the groups* and *Wells and pipes*." ] },
      page("Quick reference"),
      run("qr", "Kruskal's algorithm", KRUSKAL.replace("\n/*", C`Console.WriteLine(Kruskal(4, [(0, 1, 4), (1, 2, 1), (0, 2, 2), (2, 3, 7), (1, 3, 5)]));

/*`)),
      { ul: [
        "Spanning tree: all joined, no loop, n − 1 links.",
        "Kruskal: cheapest first; take it if its ends are in two groups.",
        "Prim: from the joined towns, the cheapest link out.",
        "Safe because of the exchange: the cheapest crossing can replace any other.",
        "It says nothing about shortest routes, one-way links, or places you may leave out."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0029", "the comparison gives a `bool` where an `int` is needed", "Pitfalls"],
        ["ArgumentException", "two links with one cost under one key", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`(int A, int B, int Cost)[] links = [(0, 1, 3), (1, 2, 2), (0, 2, 1), (2, 3, 6), (1, 3, 5)];
int[] group = { 0, 1, 2, 3 };
foreach (var (a, b, cost) in links.OrderBy(l => l.Cost))
{
    int keep = group[a], drop = group[b];
    if (keep == drop) continue;
    for (int i = 0; i < 4; i++) if (group[i] == drop) group[i] = keep;
    Console.Write($"{cost} ");
}
Console.WriteLine();`, why: "1 joins 0 and 2, and 2 joins 1 to them. 3 would close a loop. 5 brings in town 3, so 6 is not needed.", concepts: ["kruskal"] },
        { id: "p2", src: C`int[,] cost = { { 0, 4, 9, 7 }, { 4, 0, 2, 8 }, { 9, 2, 0, 3 }, { 7, 8, 3, 0 } };
var joined = new List<int> { 0 };
while (joined.Count < 4)
{
    int next = Enumerable.Range(0, 4).Except(joined).MinBy(t => joined.Min(j => cost[j, t]));
    joined.Add(next);
}
Console.WriteLine(string.Join(" ", joined));`, why: "From 0 the cheapest link goes to 1 (4). From 0 and 1 it goes to 2 (2), and then from 2 to 3 (3).", concepts: ["prim"] },
        { id: "p3", src: C`(string Name, int Cost)[] links = [("a-c", 6), ("b-c", 4), ("b-d", 5), ("a-b", 1), ("c-d", 2)];
string left = "ab";                          // the towns are split into a, b and c, d
var crossing = links.Where(l => left.Contains(l.Name[0]) != left.Contains(l.Name[2]));
Console.WriteLine(crossing.MinBy(l => l.Cost).Name);`, why: "a-b and c-d stay on one side. Of the three that cross, b-c is the cheapest, so some best tree contains it.", concepts: ["cut-rule"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap with the test that this link is worth taking.", src: C`(int A, int B, int Cost)[] links = [(0, 1, 2), (1, 2, 2), (0, 2, 3)];
int[] parent = { 0, 1, 2 };
int total = 0;
foreach (var (a, b, cost) in links.OrderBy(l => l.Cost))
    if (@@)
    {
        parent[Find(b)] = Find(a);
        total += cost;
    }
Console.WriteLine(total);

int Find(int x) { while (parent[x] != x) x = parent[x]; return x; }`, out: "4", answer: "Find(a) != Find(b)", concepts: ["kruskal", "spanning-trees"] },
        { id: "f2", q: "This is Prim's algorithm. Fill the gap with the priority of a link that leads out.", src: C`var next = new (int To, int Cost)[][] { [(1, 3), (2, 3)], [(0, 3), (2, 1)], [(0, 3), (1, 1)] };
var joined = new HashSet<int>();
var ways = new PriorityQueue<int, int>();
ways.Enqueue(0, 0);
int total = 0;
while (ways.TryDequeue(out int town, out int price))
{
    if (!joined.Add(town)) continue;
    total += price;
    foreach (var (to, cost) in next[town]) ways.Enqueue(to, @@);
}
Console.WriteLine(total);`, out: "4", answer: "cost", concepts: ["prim"] }
      ],
      bug: [
        { id: "b1", q: "It should print the least total that joins all four towns: 8.", src: C`(int A, int B, int Cost)[] links = [(0, 1, 1), (1, 2, 2), (0, 2, 3), (2, 3, 5)];
int total = 0, taken = 0;
foreach (var (a, b, cost) in links.OrderBy(l => l.Cost))
{
    if (taken == 3) break;               // four towns need three links
    total += cost;
    taken++;
}
Console.WriteLine(total);`, out: "8", fixedText: "prints 8", why: "The three cheapest links are 0-1, 1-2 and 0-2: a loop, and town 3 is left alone. Three links are enough only when none closes a loop, so each must join two groups.", concepts: ["spanning-trees", "kruskal"] },
        { id: "b2", q: "Prim's algorithm from town 0. The least total is 4.", src: C`var next = new (int To, int Cost)[][] { [(1, 2), (2, 9)], [(0, 2), (2, 2)], [(0, 9), (1, 2)] };
var joined = new HashSet<int>();
var ways = new PriorityQueue<int, int>();
ways.Enqueue(0, 0);
int total = 0;
while (ways.TryDequeue(out int town, out int price))
{
    total += price;
    joined.Add(town);
    foreach (var (to, cost) in next[town])
        if (!joined.Contains(to)) ways.Enqueue(to, cost);
}
Console.WriteLine(total);`, out: "4", fixedText: "prints 4", why: "Town 2 went into the heap twice, at 9 and at 2. When it comes out the second time it is joined already, and must be thrown away: if (!joined.Add(town)) continue;", concepts: ["prim"] }
      ]
    },
    flashcards: [
      ["What is a spanning tree of a graph?", "A set of its links that joins every vertex and has no loop. With n vertices it has n − 1 links."],
      ["What is a minimum spanning tree?", "A spanning tree with the least total cost."],
      ["What does Kruskal's algorithm do?", "Goes through the links from cheapest to dearest, and takes each one that joins two separate groups."],
      ["Which data structure tells Kruskal's algorithm to leave a link out?", "Union-find: both ends have the same root, so the link would close a loop."],
      ["What does Prim's algorithm do?", "Grows one tree: again and again it takes the cheapest link from a joined vertex to one that is not joined."],
      ["How does Prim's heap priority differ from Dijkstra's?", "Prim's uses the cost of the link alone. Dijkstra's uses the whole distance from the start."],
      ["What does the cut rule say?", "Split the vertices into two sides in any way: the cheapest link that crosses is in some minimum spanning tree."],
      ["How does the exchange argument for the cut rule go?", "Add the cheapest crossing link to a best tree. A loop forms, which crosses back elsewhere. Remove that dearer link: still joined, and no dearer."],
      ["Does a minimum spanning tree give shortest routes?", "No. It makes the sum of all links least; the way between two vertices may be long."],
      ["How do you notice that no spanning tree exists?", "Fewer than n − 1 links could be taken."]
    ],
    quiz: [
      { q: "A network of 20 towns is joined at the least cost. How many links does it have?", opts: ["10", "19", "20", "190"], ans: 1, why: "A spanning tree has one link fewer than it has towns." },
      { q: "Kruskal's algorithm meets a link that is cheaper than all those still to come, and leaves it out. Why?", opts: ["its two ends are joined already", "it would make some town too busy", "it does not touch the starting town", "another link has the same cost"], ans: 0, why: "It would close a loop: money for nothing new." },
      { q: "All costs in the graph are doubled. What happens to the minimum spanning tree?", opts: ["nothing can be said without the graph", "it changes when the costs are odd", "the same links, at twice the total", "it may use more links than before"], ans: 2, why: "Both algorithms only compare costs, and doubling keeps their order." },
      { q: "For 2,000 points on a map, where any two may be linked, which method needs the least memory?", opts: ["Kruskal's with a sorted list", "Prim's with a heap", "Kruskal's with a heap", "Prim's with an array"], ans: 3, why: "The array keeps one number for each point. The others store up to two million links." },
      { q: "Which question does a minimum spanning tree answer?", opts: ["the quickest way from the school to the station", "the least pipe that reaches every house", "the shortest round for a postman", "the least cable that joins three offices of ten"], ans: 1, why: "Every house, least total. The others ask for a route, a round trip, or only some of the places." }
    ]
  });
  K.add({ tasks: {
    "D3.7-wire": { lesson: "D3.7", title: "Wire the villages", tier: "core", minutes: 25, concepts: ["kruskal", "spanning-trees"],
      statement: ["The first line names the villages, separated by spaces. Each line after it is a possible cable, `A B cost`. Use Kruskal's algorithm. Among cables of equal cost, look first at the one that comes first in the input.", "Print each cable you lay as `A-B cost`, in the order you lay them and with its ends as they were typed. Then print `total T`. If the villages cannot all be joined, print `N parts` on a last line, where N is the number of separate groups left."],
      starter: C`string[] villages = (Console.ReadLine() ?? "").Split(' ');
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
}
`,
      examples: [{ stdin: "ash bay cam dun\nash bay 4\nbay cam 1\nash cam 2\ncam dun 7\nbay dun 5", out: "bay-cam 1\nash-cam 2\nbay-dun 5\ntotal 8" }],
      hidden: [{ stdin: "a b c d\na b 3\nc d 3\nb a 1", out: "b-a 1\nc-d 3\ntotal 4\n2 parts" }, { stdin: "a b c\na b 2\nb c 2\nc a 2", out: "a-b 2\nb-c 2\ntotal 4" }, { stdin: "solo", out: "total 0" }, { stdin: "x y", out: "total 0\n2 parts" }],
      rules: [],
      hints: ["Read the cables into a list of tuples. OrderBy keeps the input order among equal costs; List.Sort does not promise that.", "A Dictionary<string, string> of parents, and a Find that climbs to the root.", "parts starts at villages.Length and goes down by one for each cable you lay."],
      answer: C`string[] villages = (Console.ReadLine() ?? "").Split(' ');
var cables = new List<(string A, string B, int Cost)>();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    cables.Add((p[0], p[1], int.Parse(p[2])));
}

var parent = villages.ToDictionary(v => v, v => v);
int total = 0, parts = villages.Length;
foreach (var (a, b, cost) in cables.OrderBy(c => c.Cost))
{
    string rootA = Find(a), rootB = Find(b);
    if (rootA == rootB) continue;
    parent[rootB] = rootA;
    total += cost;
    parts--;
    Console.WriteLine($"{a}-{b} {cost}");
}
Console.WriteLine($"total {total}");
if (parts > 1) Console.WriteLine($"{parts} parts");

string Find(string x)
{
    while (parent[x] != x) x = parent[x] = parent[parent[x]];
    return x;
}` },
    "D3.7-map": { lesson: "D3.7", title: "Houses on a map", tier: "core", minutes: 30, concepts: ["prim", "cut-rule"],
      statement: ["Each house stands at a point (x, y) of a town with a square grid of streets. A cable between two houses follows the streets, so its length is |x₁ − x₂| + |y₁ − y₂|. Any two houses may be linked.", "Set `total` to the least length of cable that joins all houses, and `longest` to the longest single cable in it. The hidden case has 600 houses, and so 179,700 possible cables. A method that looks through all of them again for each new house cannot finish."],
      starter: C`var houses = Read();
int total = 0, longest = 0;

// your code here

Console.WriteLine($"total {total}, longest {longest}");

/* one house a line, x y; or: made HOUSES SEED */
static (int X, int Y)[] Read()
{
    var list = new List<(int, int)>();
    while (Console.ReadLine() is string line && line != "")
    {
        string[] p = line.Split(' ');
        if (p[0] == "made")
        {
            int[] at = Made(2 * int.Parse(p[1]), int.Parse(p[2]), 0, 9999);
            return at.Chunk(2).Select(c => (c[0], c[1])).ToArray();
        }
        list.Add((int.Parse(p[0]), int.Parse(p[1])));
    }
    return list.ToArray();
}
` + GEN,
      examples: [{ stdin: "0 0\n4 1\n1 3\n6 4\n5 0", out: "total 16, longest 5" }],
      hidden: [{ stdin: "7 7", out: "total 0, longest 0" }, { stdin: "0 0\n0 0\n3 -4", out: "total 7, longest 7" }, { stdin: "0 0\n10 0\n1 0\n9 0\n2 0", out: "total 10, longest 7" }, { stdin: "made 600 5", out: "total 200005, longest 793" }],
      rules: [],
      hints: ["Prim's with an array suits this. near[i] is the length of the shortest cable from house i to any house that is joined already.", "At the start near[0] is 0 and the others are int.MaxValue. Each round: find the house outside with the smallest near, join it, add its near to total, and compare it with longest.", "Then only the new house can make things better: near[i] = Math.Min(near[i], distance from the new house to i)."],
      answer: C`var houses = Read();
int total = 0, longest = 0;

int n = houses.Length;
int[] near = Enumerable.Repeat(int.MaxValue, n).ToArray();
var joined = new bool[n];
near[0] = 0;
for (int round = 0; round < n; round++)
{
    int v = -1;
    for (int i = 0; i < n; i++)
        if (!joined[i] && (v < 0 || near[i] < near[v])) v = i;
    joined[v] = true;
    total += near[v];
    longest = Math.Max(longest, near[v]);
    var (x, y) = houses[v];
    for (int i = 0; i < n; i++)
        if (!joined[i]) near[i] = Math.Min(near[i], Math.Abs(x - houses[i].X) + Math.Abs(y - houses[i].Y));
}

Console.WriteLine($"total {total}, longest {longest}");

static (int X, int Y)[] Read()
{
    var list = new List<(int, int)>();
    while (Console.ReadLine() is string line && line != "")
    {
        string[] p = line.Split(' ');
        if (p[0] == "made")
        {
            int[] at = Made(2 * int.Parse(p[1]), int.Parse(p[2]), 0, 9999);
            return at.Chunk(2).Select(c => (c[0], c[1])).ToArray();
        }
        list.Add((int.Parse(p[0]), int.Parse(p[1])));
    }
    return list.ToArray();
}
` + GEN },
    "D3.7-gap": { lesson: "D3.7", title: "A gap between the groups", tier: "core", minutes: 25, concepts: ["kruskal", "cut-rule"],
      statement: ["Players stand on a line, at the whole numbers in the first line of input. The second line is k. Split the players into **k teams** (each with at least one player) so that players of different teams are as far apart as possible: the **gap** is the smallest distance between two players of different teams, and it should be as large as it can be.", "Print `gap G`, and then the teams, one a line, each from left to right, and the team furthest left first. When k is 1 there is no gap: print `one team` and the team. No two neighbours on the line are equally far apart."],
      starter: C`int[] at = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
int k = int.Parse(Console.ReadLine() ?? "1");
`,
      examples: [{ stdin: "1 2 9 12 30 34\n3", out: "gap 7\n1 2\n9 12\n30 34" }],
      hidden: [{ stdin: "5 1 20\n1", out: "one team\n1 5 20" }, { stdin: "8 3 1\n3", out: "gap 2\n1\n3\n8" }, { stdin: "0 10 11 19 40 47 50\n2", out: "gap 21\n0 10 11 19\n40 47 50" }, { stdin: "-9 -2 4 0\n3", out: "gap 4\n-9\n-2 0\n4" }],
      rules: [],
      hints: ["Kruskal's joins the closest two groups again and again. Begin with every player alone, and stop when k groups are left.", "On a line only neighbours matter. Sort the players: joining all but k − 1 of the links between neighbours means cutting the k − 1 widest.", "The gap is the smallest of the links you cut: the next one Kruskal's would have taken."],
      answer: C`int[] at = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
int k = int.Parse(Console.ReadLine() ?? "1");

Array.Sort(at);
int n = at.Length;
int[] parent = Enumerable.Range(0, n).ToArray();
int groups = n, gap = 0;
foreach (int i in Enumerable.Range(0, n - 1).OrderBy(i => at[i + 1] - at[i]))
{
    if (groups == k) { gap = at[i + 1] - at[i]; break; }
    parent[Find(i + 1)] = Find(i);
    groups--;
}
Console.WriteLine(k == 1 ? "one team" : $"gap {gap}");
foreach (var team in Enumerable.Range(0, n).GroupBy(Find))
    Console.WriteLine(string.Join(" ", team.Select(i => at[i])));

int Find(int x)
{
    while (parent[x] != x) x = parent[x];
    return x;
}` },
    "D3.7-wells": { lesson: "D3.7", title: "Wells and pipes", tier: "stretch", minutes: 35, concepts: ["spanning-trees", "kruskal"],
      statement: ["Every village needs water. It has water if it has a **well** of its own, or a pipe to a village that has water. The first line gives the price of a well in each village, numbered from 0. Each line after it is a possible pipe, `A B price`. No two prices are equal.", "Print `total T`, the least money that gives water to everybody, then `wells:` and the villages that dig one, from the smallest number."],
      starter: C`int[] well = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
while (Console.ReadLine() is string line && line != "")
{
    int[] p = line.Split(' ').Select(int.Parse).ToArray();
}
`,
      examples: [{ stdin: "10 4 20 6\n0 1 3\n1 2 7\n2 3 5\n0 3 9", out: "total 18\nwells: 1 3" }],
      hidden: [{ stdin: "5", out: "total 5\nwells: 0" }, { stdin: "3 1 2\n0 1 8\n1 2 9", out: "total 6\nwells: 0 1 2" }, { stdin: "50 60 9 70\n0 1 1\n1 2 2\n2 3 3\n3 0 4", out: "total 15\nwells: 2" }, { stdin: "12 11 30\n0 1 5\n1 0 4", out: "total 45\nwells: 1 2" }],
      rules: [],
      hints: ["What if the water under the ground were a village too? A well is then a pipe to it.", "Give the water the number n. Add a link (n, i, well[i]) for every village i. Now everybody, the water included, must be joined for the least total.", "Run Kruskal's on n + 1 vertices. The wells are the links you take that have the end n."],
      answer: C`int[] well = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
int n = well.Length;                                   // the water under the ground is number n
var links = well.Select((price, i) => (A: n, B: i, Cost: price)).ToList();
while (Console.ReadLine() is string line && line != "")
{
    int[] p = line.Split(' ').Select(int.Parse).ToArray();
    links.Add((p[0], p[1], p[2]));
}

int[] parent = Enumerable.Range(0, n + 1).ToArray();
int total = 0;
var wells = new List<int>();
foreach (var (a, b, cost) in links.OrderBy(l => l.Cost))
{
    int rootA = Find(a), rootB = Find(b);
    if (rootA == rootB) continue;
    parent[rootB] = rootA;
    total += cost;
    if (a == n) wells.Add(b);
}
Console.WriteLine($"total {total}");
Console.WriteLine($"wells: {string.Join(" ", wells.Order())}");

int Find(int x)
{
    while (parent[x] != x) x = parent[x] = parent[parent[x]];
    return x;
}` }
  }, cards: {
    "uD37-kruskal": { title: "Taken or left out?", lesson: "D3.7", concepts: ["kruskal"], kind: "predict",
      vary: function (r, n) {
        var all = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], ps = shuffled(r, all).slice(0, 5), cs = shuffled(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
        var ls = ps.map(function (p, i) { return "(" + p[0] + ", " + p[1] + ", " + cs[i] + ")"; });
        return { prompt: "What does this print?", label: "Kruskal's over " + ls.join(" "), params: [],
          src: "(int A, int B, int Cost)[] links = [" + ls.join(", ") + "];\nint[] parent = { 0, 1, 2, 3 };\nint total = 0;\nforeach (var (a, b, cost) in links.OrderBy(l => l.Cost))\n{\n    bool take = Find(a) != Find(b);\n    Console.Write(take ? $\"+{cost} \" : $\"({cost}) \");\n    if (take) total += cost;\n    parent[Find(b)] = Find(a);\n}\nConsole.WriteLine($\"= {total}\");\n\nint Find(int x) { while (parent[x] != x) x = parent[x]; return x; }",
          hint: "Write the costs in order. For each, are the two ends together already?" };
      } },
    "uD37-least": { title: "The least that joins all", lesson: "D3.7", concepts: ["spanning-trees", "kruskal"], kind: "write",
      vary: function (r, n) {
        var what = pick(r, [["villages", "pipe"], ["computers", "cable"], ["islands", "bridge"], ["huts", "path"]]), most = r(3) === 0, none = pick(r, ["impossible", "not joined"]);
        var f = function (m, ls) { var p = [], t = 0, k = 0; for (var i = 0; i < m; i++) p.push(i); var find = function (x) { while (p[x] !== x) x = p[x]; return x; }; ls.slice().sort(function (a, b) { return most ? b[2] - a[2] : a[2] - b[2]; }).forEach(function (l) { var a = find(l[0]), b = find(l[1]); if (a !== b) { p[b] = a; t += l[2]; k++; } }); return k === m - 1 ? String(t) : none; };
        var mk = function (m, ls) { return { stdin: m + "\n" + ls.map(function (l) { return l.join(" "); }).join("\n"), out: f(m, ls) }; };
        var c = function () { return 1 + r(20); };
        var ring = [[0, 1, c()], [1, 2, c()], [2, 3, c()], [3, 4, c()], [4, 0, c()], [1, 3, c()], [0, 2, c()]];
        var head = "int n = int.Parse(Console.ReadLine() ?? \"0\");\n";
        return { prompt: "The first line is the number of " + what[0] + ", numbered from 0. Each other line, `A B cost`, is a possible " + what[1] + ". Print the **" + (most ? "greatest" : "least") + "** total cost of a spanning tree, or `" + none + "` if the " + what[0] + " cannot all be joined. Take the links in the order of their cost, the " + (most ? "dearest" : "cheapest") + " first.",
          label: (most ? "greatest" : "least") + " " + what[1], params: [what[0], most ? "most" : "least", none],
          starter: head,
          cases: [mk(5, ring), mk(3, [[0, 1, 4]]), mk(3, [[0, 1, 2], [1, 0, 1], [2, 1, 2]])],
          rules: [{ id: "find", test: function (s) { return /Order|Sort|PriorityQueue|Min/.test(s); }, msg: "Take the links in the order of their cost." }],
          hint: "Sort by cost, and take a link when its ends have different roots. Count how many you take.",
          answer: head + "var links = new List<(int A, int B, int Cost)>();\nwhile (Console.ReadLine() is string line && line != \"\")\n{\n    int[] p = line.Split(' ').Select(int.Parse).ToArray();\n    links.Add((p[0], p[1], p[2]));\n}\nint[] parent = Enumerable.Range(0, n).ToArray();\nint total = 0, taken = 0;\nforeach (var (a, b, cost) in links.OrderBy" + (most ? "Descending" : "") + "(l => l.Cost))\n{\n    int x = Find(a), y = Find(b);\n    if (x == y) continue;\n    parent[y] = x;\n    total += cost;\n    taken++;\n}\nConsole.WriteLine(taken == n - 1 ? $\"{total}\" : \"" + none + "\");\n\nint Find(int x)\n{\n    while (parent[x] != x) x = parent[x];\n    return x;\n}" };
      } },
    "uD37-prim": { title: "Who joins next?", lesson: "D3.7", concepts: ["prim"], kind: "predict",
      vary: function (r, n) {
        var cs = shuffled(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]), m = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], k = 0;
        for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) m[i][j] = m[j][i] = cs[k++];
        var from = r(4);
        return { prompt: "What does this print?", label: "Prim's from " + from + ", costs " + cs.slice(0, 6).join(" "), params: [],
          src: "int[,] cost = { " + m.map(function (row) { return "{ " + row.join(", ") + " }"; }).join(", ") + " };\nvar joined = new List<int> { " + from + " };\nint total = 0;\nwhile (joined.Count < 4)\n{\n    var (price, town) = (from a in joined\n                         from b in Enumerable.Range(0, 4)\n                         where !joined.Contains(b)\n                         select (cost[a, b], b)).Min();\n    joined.Add(town);\n    total += price;\n}\nConsole.WriteLine($\"{string.Join(\" \", joined)}, total {total}\");",
          hint: "Of all the costs from a joined town to one that is not joined, the smallest decides who is next." };
      } },
    "uD37-cut": { title: "The link you may take now", lesson: "D3.7", concepts: ["cut-rule"], kind: "command",
      vary: function (r) {
        var t = ["A", "B", "C", "D", "E"], side = shuffled(r, t), k = 2 + r(2), one = side.slice(0, k).sort(), two = side.slice(k).sort(), cs = shuffled(r, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), all = [];
        for (var i = 0; i < 5; i++) for (var j = i + 1; j < 5; j++) all.push([t[i], t[j]]);
        var ls = shuffled(r, all).slice(0, 7).map(function (p, x) { return [p[0], p[1], cs[x]]; }).sort();
        var cross = ls.filter(function (l) { return (one.indexOf(l[0]) >= 0) !== (one.indexOf(l[1]) >= 0); }).sort(function (a, b) { return a[2] - b[2]; });
        if (!cross.length) { cross = [[one[0], two[0], 11]]; ls.push(cross[0]); }
        var c = cross[0], a = [c[0], c[1]].sort();
        return { prompt: "Five towns have these links: " + ls.map(function (l) { return l[0] + "-" + l[1] + " " + l[2]; }).join(", ") + ". Split them into " + one.join(", ") + " on one side and " + two.join(", ") + " on the other. Which **one** link does the cut rule say is in a minimum spanning tree? Write it as `A-B`.",
          label: one.join("") + " | " + two.join("") + ": " + ls.map(function (l) { return l.join(""); }).join(" "), params: [], answer: a.join("-"), accept: ["^" + a[0] + "\\s*-?\\s*" + a[1] + "$", "^" + a[1] + "\\s*-?\\s*" + a[0] + "$"], ci: true,
          hint: "Cross out the links that stay on one side. Of the rest, the cheapest." };
      } }
  } });

  /* ================================================================
     D3.8 Greedy, and when it fails
     ================================================================ */
  /* the lesson's day of talks, one bar each; the names in `on` are taken */
  var DAY = [["keynote", 9, 13], ["tests", 9, 10], ["maps", 10, 12], ["puzzles", 11, 14], ["games", 12, 13], ["design", 13, 16], ["music", 14, 15], ["robots", 15, 17]];
  function day(on, cap) {
    var items = [], X = function (h) { return 78 + (h - 9) * 48; };
    for (var h = 9; h <= 17; h++) { items.push({ line: [[X(h), 16], [X(h), 24 + DAY.length * 20]], c: "muted", w: 0.5, dash: "2 4" }); items.push({ text: [X(h), 8], t: String(h), size: 11, c: "muted" }); }
    DAY.forEach(function (t, i) {
      var y = 32 + i * 20, taken = on.indexOf(t[0]) >= 0;
      items.push({ line: [[X(t[1]) + 2, y], [X(t[2]) - 2, y]], w: taken ? 9 : 5, c: taken ? "good" : "muted" });
      items.push({ text: [36, y], t: t[0], size: 12, c: taken ? "good" : "text" });
    });
    return { fig: { w: 490, h: 40 + DAY.length * 20, items: items, cap: cap } };
  }
  var TALKS = C`(string Name, int Start, int End)[] talks =
[
    ("keynote", 9, 13), ("tests", 9, 10), ("maps", 10, 12), ("puzzles", 11, 14),
    ("games", 12, 13), ("design", 13, 16), ("music", 14, 15), ("robots", 15, 17)
];
`;
  K.add({ concepts: {
    "safe-choice": { name: "Take the best next step, and keep it", lesson: "D3.8", about: "one sort, one pass, and a rule that never needs undoing" },
    "exchange-argument": { name: "The exchange argument", lesson: "D3.8", about: "put my choice into your best plan, and it gets no worse" },
    "greedy-breaks": { name: "The case that breaks the rule", lesson: "D3.8", about: "one small counterexample, found by hand or by a slow check" },
    "shortest-first": { name: "Shortest first", lesson: "D3.8", about: "the order that makes the total waiting least, and its near miss" },
    "smallest-merge": { name: "Always join the two smallest", lesson: "D3.8", about: "a heap, Huffman's code, and what happens when only neighbours may join" }
  } });
  lesson("D3.8", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "One room, one day, and more talks than fit. Two talks clash if they overlap. **How many talks can you hear at most?**",
        "Trying every set of talks is certain, and slow: n talks have 2ⁿ sets. Thirty talks have more than a thousand million.",
        "It would be good to walk through the talks once, take or leave each one, and never look back. That is a **greedy** method: at each step it takes what looks best **now**.",
        "But best by which rule? Here are three that sound right."
      ] },
      day([], "Eight talks between 9 and 17 o'clock."),
      run("rules", "three rules on three small days", C`(string Rule, Func<(int Start, int End), int> Key)[] rules =
[
    ("starts first", t => t.Start), ("shortest", t => t.End - t.Start), ("ends first", t => t.End)
];
(int Start, int End)[][] days =
[
    [(9, 10), (10, 12), (12, 13)],
    [(9, 17), (10, 11), (12, 13)],
    [(9, 12), (11, 13), (12, 16)]
];
foreach (var (rule, key) in rules)
{
    Console.Write($"{rule,-12}");
    foreach (var day in days)
    {
        var taken = new List<(int Start, int End)>();
        foreach (var t in day.OrderBy(key))
            if (taken.All(o => t.Start >= o.End || t.End <= o.Start)) taken.Add(t);
        Console.Write($"  {taken.Count}");
    }
    Console.WriteLine();
}`),
      { ul: [
        "On the first day all three rules hear 3 talks. On the second, one long early talk ruins *starts first*. On the third, a short talk in the middle ruins *shortest*.",
        "Only *ends first* is never beaten here. Three days are not a proof, though. This lesson is about telling a rule that **is** right from one that only **looks** right."
      ] },
      page("Core idea"),
      { ul: [
        "Sort the talks by their **end**. Go through them once. Take a talk if it starts when the last one you took is over, or later.",
        "Why the end? Hearing a talk costs you nothing but time. The one that ends first leaves the **most day** for all the others."
      ] },
      run("core", "one sort, one pass", TALKS + C`int free = 0;                                    // from when are we free?
foreach (var (name, start, end) in talks.OrderBy(t => t.End))
{
    bool take = start >= free;
    Console.WriteLine($"{name,-8} {start,2} to {end}  {(take ? "take" : "")}".TrimEnd());
    if (take) free = end;
}`),
      day(["tests", "maps", "games", "music", "robots"], "Five talks, in green. No choice of talks holds six."),
      { ul: [
        "One number, `free`, is all it remembers. The talks already taken do not matter any more, only when the last of them ends.",
        "The cost is the sort: O(n log n). The pass itself is O(n)."
      ] },
      page("Rules"),
      { ul: [ "A greedy method is right when two things hold. Check both, every time." ] },
      { table: { head: ["What must hold", "For the talks"], rows: [
        ["**The first choice is safe:** some best plan contains it", "some best day begins with the talk that ends first"],
        ["**What is left is the same problem, only smaller**", "the talks that start later, with the same question"]
      ] } },
      { h: "The exchange argument" },
      { ol: [
        "Take **any** best plan, made by somebody else. Look at the first place where it differs from yours.",
        "**Exchange** its choice there for yours.",
        "Show that the plan is still allowed.",
        "Show that it is no worse. Then a best plan with your choice exists, so your choice was safe."
      ] },
      { ul: [
        "**For the talks:** your friend's best day begins with some talk f. Yours begins with e, which ends first of all, so not later than f. Put e in the place of f. All your friend's other talks start after f ends, so after e ends too: nothing clashes. The number of talks is the same.",
        "To show that a rule is **wrong**, no argument is needed. One case where it loses is enough: a **counterexample**."
      ] },
      { h: "Hunt for the counterexample" },
      run("hunt", "four rules against every choice, on 400 small days made from a seed", C`(string Rule, Func<(int Start, int End), (int Start, int End)[], int> Key)[] rules =
[
    ("starts first", (t, all) => t.Start), ("shortest", (t, all) => t.End - t.Start),
    ("fewest clashes", (t, all) => all.Count(o => o.Start < t.End && t.Start < o.End)), ("ends first", (t, all) => t.End)
];
var days = new List<(int Start, int End)[]>();
for (int d = 0; d < 400; d++)
{
    int[] made = Made(16, 1000 + d, 1, 8);
    days.Add(Enumerable.Range(0, 8).Select(i => (made[i], made[i] + 1 + made[8 + i] / 2)).ToArray());
}
foreach (var (rule, key) in rules)
{
    int beaten = 0;
    foreach (var day in days)
    {
        var taken = new List<(int Start, int End)>();
        foreach (var t in day.OrderBy(t => key(t, day)))
            if (taken.All(o => t.Start >= o.End || t.End <= o.Start)) taken.Add(t);
        if (taken.Count < Best(day.OrderBy(t => t.Start).ToArray(), 0, 0)) beaten++;
    }
    Console.WriteLine($"{rule,-14} is beaten on {beaten} of 400 days");
}

static int Best((int Start, int End)[] day, int i, int free)      // leave talk i, or take it if we can
{
    if (i == day.Length) return 0;
    int leave = Best(day, i + 1, free);
    return day[i].Start < free ? leave : Math.Max(leave, 1 + Best(day, i + 1, day[i].End));
}
` + GEN),
      { ul: [
        "This is D3.1's slow oracle. It throws out two rules at once, and leaves two that were never beaten. **One of those two is wrong.**"
      ] },
      run("eleven", "a day of eleven talks against the third rule", C`(int Start, int End)[] day =
[
    (0, 4), (5, 9), (10, 14), (15, 19),               // these four fit together
    (3, 6), (3, 6), (3, 6), (13, 16), (13, 16), (13, 16), (8, 11)
];
var taken = new List<(int Start, int End)>();
foreach (var t in day.OrderBy(t => day.Count(o => o.Start < t.End && t.Start < o.End)))
    if (taken.All(o => t.Start >= o.End || t.End <= o.Start)) taken.Add(t);
Console.WriteLine($"fewest clashes: {taken.Count}, first {taken[0]}");

int free = 0, count = 0;
foreach (var (start, end) in day.OrderBy(t => t.End))
    if (start >= free) { free = end; count++; }
Console.WriteLine($"ends first: {count}");`),
      { ul: [
        "The talk in the middle clashes with only two others, and those two belong to the best day.",
        "Small random days hardly ever look like this. So 0 of 400 is a good sign and **not** a proof. *Ends first* is right because of its exchange argument, not because of its tests."
      ] },
      page("Variations"),
      { h: "Shortest first: the least waiting" },
      run("waiting", "four people at one till: the sum of all their waits", C`int[] minutes = { 9, 2, 6, 1 };
Console.WriteLine($"as they came:   {Waiting(minutes)}");
Console.WriteLine($"longest first:  {Waiting(minutes.OrderDescending())}");
Console.WriteLine($"shortest first: {Waiting(minutes.Order())}");

static int Waiting(IEnumerable<int> order)
{
    int clock = 0, sum = 0;
    foreach (int m in order)
    {
        sum += clock;             // this one waited for everybody before
        clock += m;
    }
    return sum;
}`),
      { ul: [
        "**Exchange:** suppose that somewhere a longer one, L, stands right before a shorter one, S. Let the two change places. S now waits L minutes less, L waits S minutes more, and nobody else notices. That saves L − S.",
        "So any order that is not shortest first can be made better. Only shortest first cannot."
      ] },
      { h: "Near miss: some people matter more" },
      run("weights", "now each minute of a wait costs something, for some more than for others", C`(string Name, int Minutes, int Cost)[] queue = [("Ada", 3, 1), ("Ben", 4, 6), ("Cy", 10, 11)];
Show("shortest first", queue.OrderBy(p => p.Minutes));
Show("dearest first", queue.OrderByDescending(p => p.Cost));
Show("by cost a minute", queue.OrderByDescending(p => (double)p.Cost / p.Minutes));

static void Show(string rule, IEnumerable<(string Name, int Minutes, int Cost)> order)
{
    int clock = 0, sum = 0;
    foreach (var (_, minutes, cost) in order) { sum += clock * cost; clock += minutes; }
    Console.WriteLine($"{rule,-16} {string.Join(" ", order.Select(p => p.Name)),-10} costs {sum}");
}`),
      { ul: [
        "The old rule breaks, and *dearest first* is not right either. Do the exchange again and it **tells you the new rule**. Swap neighbours A and B: B saves A's minutes × B's cost, and A loses B's minutes × A's cost. So B should come first when cost ÷ minutes is greater for B.",
        "A changed problem needs a new argument. The old rule does not come along by itself."
      ] },
      { h: "As far as you can: the fewest stops" },
      run("stops", "a full battery lasts 100 km", C`int[] chargers = { 40, 90, 130, 180, 230, 260 };
int goal = 300, at = 0, stops = 0;
while (at + 100 < goal)
{
    int next = chargers.Where(c => c > at && c <= at + 100).Max();   // the furthest one in reach
    Console.Write($"{next} ");
    at = next;
    stops++;
}
Console.WriteLine($"→ {stops} stops");`),
      { ul: [
        "**Exchange:** your friend's best journey stops first at some other charger, nearer than yours. Move that stop forward to yours. From there the next stop is nearer than before, so it is still in reach. The number of stops is the same.",
        "**Near miss:** let every stop have a price, and ask for the cheapest journey. Chargers at 30 (£1), 90 (£9) and 120 (£1), goal 200. The furthest first costs 9 + 1. Stopping at 30 and 120 costs 1 + 1. Moving the stop forward is still allowed, but it is no longer **no worse**. That needs a table (D3.11)."
      ] },
      { h: "Join the two smallest: Huffman's code" },
      { ul: [
        "A computer usually spends the same number of bits on every letter. A text gets shorter if **frequent** letters get short codes and rare ones long codes.",
        "Put every letter in a heap with its count. Take the two smallest out, join them under a new node with the sum of the counts, and put that back. Repeat until one tree is left.",
        "The way down to a letter is its code: 0 for left, 1 for right. No code is the beginning of another, because letters are only at the ends of branches. So no gaps between codes are needed."
      ] },
      run("huffman", "a code for abracadabra", C`string text = "abracadabra";
var heap = new PriorityQueue<Node, (int, int)>();
int number = 0;                                     // settles ties: the older node first
foreach (var g in text.GroupBy(c => c).OrderBy(g => g.Key)) Add(new Node(g.Count(), g.Key, null, null));
while (heap.Count > 1)
{
    Node small = heap.Dequeue(), next = heap.Dequeue();
    Add(new Node(small.Count + next.Count, ' ', small, next));
}
int bits = 0;
Walk(heap.Dequeue(), "");
Console.WriteLine($"{bits} bits; with 3 bits a letter {3 * text.Length}");

void Add(Node n) => heap.Enqueue(n, (n.Count, number++));
void Walk(Node n, string code)
{
    if (n.Zero is null || n.One is null)
    {
        Console.WriteLine($"{n.Letter} {n.Count} times: {code}");
        bits += n.Count * code.Length;
        return;
    }
    Walk(n.Zero, code + "0");
    Walk(n.One, code + "1");
}

record Node(int Count, char Letter, Node? Zero, Node? One);`),
      { fig: { items: [{ tree: ["11", "a 5", ["6", ["2", "c 1", "d 1"], ["4", "b 2", "r 2"]]], at: [0, 0], dx: 42, dy: 56, r: 19, edges: "01" }], cap: "Huffman's tree for abracadabra. Left is 0 and right is 1, so c is 100 and r is 111. The numbers are the counts." } },
      { ul: [
        "**Exchange:** in any best tree, look at two letters at the very bottom, side by side. Let the two **rarest** letters change places with them. Rare letters go down and frequent ones come up, so the text gets no longer. So some best tree joins the two rarest first. Then treat that pair as one letter, and argue again.",
        "The same loop joins sorted files at the least cost, if joining two costs their lengths together."
      ] },
      { h: "Near miss: only neighbours may be joined" },
      run("piles", "four piles in a row: join the cheapest two neighbours, or do better", C`int[] piles = { 5, 4, 4, 5 };
var row = piles.ToList();
int greedy = 0;
while (row.Count > 1)
{
    int i = Enumerable.Range(0, row.Count - 1).MinBy(i => row[i] + row[i + 1]);
    row[i] += row[i + 1];
    row.RemoveAt(i + 1);
    greedy += row[i];
}
Console.WriteLine($"the smallest pair each time: {greedy}");
Console.WriteLine($"the best of every order:     {Best(0, 3)}");

int Best(int from, int to)                          // the least cost to make one pile of from … to
{
    if (from == to) return 0;
    int sum = piles[from..(to + 1)].Sum();
    return sum + Enumerable.Range(from, to - from).Min(cut => Best(from, cut) + Best(cut + 1, to));
}`),
      { ul: [ "4 + 4 looks best, and leaves two 5s with no partner but the big pile. 5 + 4 on each side costs a little more now and less later. The exchange fails: in a row you may **not** put any two piles side by side." ] },
      page("Under the hood"),
      { h: "Why one near miss breaks it" },
      { ul: [
        "Greedy works when a choice **uses up** nothing but what you compared. A talk uses time, and you compared its end.",
        "In a near miss, a choice has a **second** effect that the rule does not see: an audience, a price, a place in a row.",
        "So ask of every rule: *what does this choice take away from the later ones, and is it what I sort by?*"
      ] },
      run("audience", "the same talks, but now the number of listeners counts", C`(string Name, int Start, int End, int People)[] talks = [("tests", 9, 11, 20), ("keynote", 10, 14, 90), ("music", 13, 15, 30)];
int free = 0, people = 0;
foreach (var t in talks.OrderBy(t => t.End))
    if (t.Start >= free) { free = t.End; people += t.People; }
Console.WriteLine($"ends first: {people} listeners");
Console.WriteLine($"best: {Best(0, 0)} listeners");

int Best(int i, int free)
{
    if (i == talks.Length) return 0;
    int leave = Best(i + 1, free);
    return talks[i].Start < free ? leave : Math.Max(leave, talks[i].People + Best(i + 1, talks[i].End));
}`),
      { h: "The greedy methods you know already" },
      { table: { head: ["Method", "It always takes", "It breaks when"], rows: [
        ["Kruskal and Prim (D3.7)", "the cheapest link that crosses", "some places need not be joined"],
        ["Dijkstra (12.13)", "the nearest place not yet settled", "an edge is negative"],
        ["Fewest rooms (D3.2)", "the room that is free first", "rooms differ in size"],
        ["Huffman", "the two smallest", "only neighbours may join"],
        ["Largest coin first", "the largest coin that fits", "the coins are 1, 3, 4 and the sum is 6 (D3.13)"]
      ] } },
      page("Pitfalls"),
      { h: "OrderBy does not give a list — CS0266" },
      run("pit-list", "sorted, but still a sequence", C`var ends = new List<int> { 13, 10, 12 };
List<int> sorted = ends.OrderBy(e => e);
Console.WriteLine(sorted[0]);`),
      "Add `.ToList()`, or use `foreach` on the sequence.",
      { h: "Nothing fits any more — InvalidOperationException" },
      run("pit-empty", "no charger in reach, and Max has nothing to choose from", C`int[] chargers = { 40, 90, 230 };
int at = 90;
int next = chargers.Where(c => c > at && c <= at + 100).Max();
Console.WriteLine(next);`),
      "Ask first with `Any()`, or use `DefaultIfEmpty(-1).Max()`. \"It cannot be done\" is an answer your program must be able to give.",
      { h: "Sorting by the wrong end" },
      run("pit-start", "the pass is right, the key is not", TALKS + C`int free = 0, count = 0;
foreach (var t in talks.OrderBy(t => t.Start))
    if (t.Start >= free) { free = t.End; count++; }
Console.WriteLine($"{count} talks (5 are possible)");`),
      { h: "Sorting once when the values change" },
      run("pit-once", "a joined file must go back among the others", C`int[] files = { 1, 2, 3, 4, 5 };
int once = 0, soFar = files[0];
foreach (int f in files.Skip(1)) { soFar += f; once += soFar; }       // one growing file

var heap = new PriorityQueue<int, int>(files.Select(f => (f, f)));
int right = 0;
while (heap.Count > 1)
{
    int joined = heap.Dequeue() + heap.Dequeue();
    right += joined;
    heap.Enqueue(joined, joined);
}
Console.WriteLine($"sorted once: {once}, with a heap: {right}");`),
      "If a step makes new values, a sorted list is out of date. Use a heap.",
      { h: "\"It passed my five tests\"" },
      "The five tests came from the same head as the rule. Let a slow, certain method check a few hundred small random cases before you believe it, and then look for the exchange.",
      page("Choosing"),
      { table: { head: ["What you find", "Then"], rows: [
        ["an exchange argument", "greedy: a sort or a heap, and one pass"],
        ["a counterexample, and small limits", "a table (D3.11 to D3.13)"],
        ["a counterexample, and no table fits", "backtracking (D3.9), or bits for n up to about 20 (D3.10)"],
        ["neither, after ten minutes", "write the slow method and hunt"],
        ["a good answer is enough, not the best", "greedy, and **say** that it is not always the best"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** D3.1 the slow oracle; D3.2 the heap; D3.7 the same exchange, on a graph.",
        "**Next:** D3.9 takes choices back; D3.13 the knapsack, where greedy by value a kilo is right for flour and wrong for whole things; D3.16 begins with a greedy timetable.",
        "**In real life:** Huffman's code is part of ZIP, PNG and JPEG files."
      ] },
      page("Good practice"),
      { ul: [
        "Write the rule and its reason as a comment above the sort: `// ends first: leaves the most day (exchange)`.",
        "Say what happens with ties. If the total is the same either way, any order will do. If you print the choice, fix one.",
        "When the statement changes (\"now each talk has a price\"), do not mend the old rule. Begin again with the two questions.",
        "Keep the slow method in the tests. It is the only one you are sure of."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *A full day*, *Three rules for a queue*, *The fewest stops*, *Join the files* and *Homework and fines*." ] },
      page("Quick reference"),
      run("qr", "the most talks without a clash", C`(int Start, int End)[] talks = [(9, 13), (9, 10), (10, 12), (12, 13), (11, 14)];
int free = 0, count = 0;
foreach (var (start, end) in talks.OrderBy(t => t.End))
    if (start >= free) { free = end; count++; }
Console.WriteLine(count);`),
      { ul: [
        "Greedy: take the best next step and never undo it.",
        "Right if some best plan contains the first choice, and the rest is the same problem.",
        "Exchange: put my choice into your best plan; still allowed, and no worse.",
        "Wrong: one counterexample. Hunt with a slow method on small cases.",
        "Most talks: ends first. Least waiting: shortest first. Fewest stops: the furthest. Joining: the two smallest."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0266", "`OrderBy` gives a sequence, not a list", "Pitfalls"],
        ["InvalidOperationException", "`Max` or `Min` of nothing: no choice fits", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`(char Name, int Start, int End)[] talks = [('a', 1, 5), ('b', 2, 3), ('c', 3, 4), ('d', 4, 8), ('e', 5, 7)];
int free = 0;
foreach (var (name, start, end) in talks.OrderBy(t => t.End))
    if (start >= free) { Console.Write(name); free = end; }
Console.WriteLine();`, why: "By their ends: b 3, c 4, a 5, e 7, d 8. b and c are taken. a starts at 1, too early. e starts at 5 and fits, and then d is too early.", concepts: ["safe-choice"] },
        { id: "p2", src: C`var heap = new PriorityQueue<int, int>();
foreach (int f in new[] { 6, 2, 3, 4 }) heap.Enqueue(f, f);
int cost = 0;
while (heap.Count > 1)
{
    int joined = heap.Dequeue() + heap.Dequeue();
    cost += joined;
    heap.Enqueue(joined, joined);
}
Console.WriteLine(cost);`, why: "2 + 3 = 5, then 4 + 5 = 9, then 6 + 9 = 15. Together 29.", concepts: ["smallest-merge"] },
        { id: "p3", src: C`int[] coins = { 4, 3, 1 };
int left = 6, used = 0;
foreach (int coin in coins)
    while (left >= coin) { left -= coin; used++; }
Console.WriteLine($"{used}, but 3 + 3 = {3 + 3}");`, why: "The largest first takes 4, 1 and 1: three coins. Two coins of 3 do it: a counterexample to the rule.", concepts: ["greedy-breaks"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap with the key that makes the total waiting least.", src: C`(string Name, int Minutes)[] jobs = [("scan", 7), ("mail", 1), ("print", 4)];
int clock = 0, waited = 0;
foreach (var (name, minutes) in jobs.OrderBy(j => @@))
{
    waited += clock;
    clock += minutes;
}
Console.WriteLine(waited);`, out: "6", answer: "j.Minutes", concepts: ["shortest-first"] },
        { id: "f2", q: "Two neighbours in a queue: does it pay to let them change places? B would save A's minutes at B's cost, and A would lose B's minutes at A's cost. Fill the gap.", src: C`var a = (Minutes: 5, Cost: 2);
var b = (Minutes: 3, Cost: 4);
int saved = a.Minutes * b.Cost, lost = @@;
Console.WriteLine(saved > lost ? $"swap, and save {saved - lost}" : "leave them");`, out: "swap, and save 14", answer: "b.Minutes * a.Cost", concepts: ["exchange-argument", "shortest-first"] }
      ],
      bug: [
        { id: "b1", q: "Talks may follow each other without a break. Three fit: it should print 3.", src: C`(int Start, int End)[] talks = [(9, 10), (10, 11), (11, 12)];
int free = 0, count = 0;
foreach (var (start, end) in talks.OrderBy(t => t.End))
    if (start > free) { free = end; count++; }
Console.WriteLine(count);`, out: "3", fixedText: "prints 3", why: "A talk that starts at 10 fits after one that ends at 10. The test must be start >= free.", concepts: ["safe-choice"] },
        { id: "b2", q: "A code for the counts 8, 1, 1, 1: the total should be 8 × 1 + 1 × 2 + 1 × 3 + 1 × 3 = 16 bits.", src: C`var counts = new List<int> { 8, 1, 1, 1 };
int bits = 0;
while (counts.Count > 1)
{
    int joined = counts[0] + counts[1];
    counts.RemoveRange(0, 2);
    counts.Add(joined);
    bits += joined;
}
Console.WriteLine(bits);`, out: "16", fixedText: "prints 16", why: "It joins the first two in the list, not the two smallest. Sort the list before each step, or keep the counts in a heap.", concepts: ["smallest-merge"] }
      ]
    },
    flashcards: [
      ["What makes a method greedy?", "At each step it takes the choice that looks best now, and it never takes one back."],
      ["What two things must hold for a greedy method to be right?", "Some best plan contains the first choice, and what is left is the same problem, only smaller."],
      ["What are the steps of an exchange argument?", "Take any best plan, put your choice in place of its choice, and show that it is still allowed and no worse."],
      ["Which rule gives the most talks without a clash?", "Take the one that ends first among those that still fit."],
      ["Why does taking the talk that ends first work?", "It can replace the first talk of any best day: it ends no later, so nothing after it clashes."],
      ["In which order should jobs run so that the total waiting is least?", "Shortest first. Swapping a longer job behind a shorter neighbour saves the difference."],
      ["Waits have different costs a minute. Which job goes first?", "The one with the greatest cost ÷ minutes."],
      ["What does Huffman's algorithm do at each step?", "Joins the two nodes with the smallest counts, and puts the joined node back with the sum."],
      ["How do you prove that a greedy rule is wrong?", "With one counterexample: a case in which another choice does better."],
      ["What is the largest-coin-first rule's smallest failure with coins 1, 3 and 4?", "The sum 6: it uses 4 + 1 + 1, while 3 + 3 needs two coins."]
    ],
    quiz: [
      { q: "A rule passes 1,000 random small tests against a method that tries everything. What do you know?", opts: ["the rule is right for every input", "it is probably right, not certainly", "nothing at all about large inputs", "the rule is as fast as the other"], ans: 1, why: "A counterexample may need a rarer shape. Only an argument covers every input." },
      { q: "In an exchange argument, whose plan do you change?", opts: ["your own, until it gets better", "the worst one you can find", "any best plan of somebody else", "a plan with no choices yet"], ans: 2, why: "If any best plan can take your choice and stay best, your choice is safe." },
      { q: "Talks now have prizes, and you want the greatest total prize. Why does \"ends first\" break?", opts: ["the rule does not look at what a talk is worth", "sorting by the end takes longer with prizes", "two talks may end at the same time", "the first talk may start too late"], ans: 0, why: "An early talk with a tiny prize may block a great one. The exchange is allowed, but it can be worse." },
      { q: "Letters occur 10, 3, 2 and 1 times. How many bits does Huffman's code use for the text?", opts: ["16", "32", "22", "25"], ans: 3, why: "1 + 2 = 3, then 3 + 3 = 6, then 6 + 10 = 16. The sum of the joins is 25." },
      { q: "Which problem has a right greedy rule?", opts: ["fill a bag of 10 kg with whole things of the greatest value", "pay a sum with the fewest coins of any set", "one charge lasts 100 km: stop as rarely as possible", "visit ten towns and come home by the shortest way"], ans: 2, why: "Driving to the furthest charger in reach can replace anybody's first stop. The other three have small counterexamples." }
    ]
  });
  K.add({ tasks: {
    "D3.8-day": { lesson: "D3.8", title: "A full day", tier: "core", minutes: 20, concepts: ["safe-choice"],
      statement: ["Each line is a talk, `name start end`, with times as `HH:mm`. A talk may start at the very minute in which another ends. Choose as many talks as possible without a clash, always taking the one that **ends first** among those that still fit. If two end together, take the one that comes first in the input.", "Print a line `HH:mm name` for each talk you hear, in the order of the day, and then `N of M talks`."],
      starter: C`while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
}
`,
      examples: [{ stdin: "maps 09:30 11:00\nkeynote 09:00 12:00\ntests 11:00 11:45\nmusic 11:30 12:30\ngames 11:45 13:00", out: "09:30 maps\n11:00 tests\n11:45 games\n3 of 5 talks" }],
      hidden: [{ stdin: "a 10:00 12:00\nb 09:00 12:00\nc 12:00 12:30", out: "10:00 a\n12:00 c\n2 of 3 talks" }, { stdin: "one 08:00 20:00", out: "08:00 one\n1 of 1 talks" }, { stdin: "x 13:00 14:10\ny 14:09 15:00\nz 09:59 13:01\nw 08:00 09:59", out: "08:00 w\n09:59 z\n14:09 y\n3 of 4 talks" }],
      rules: [],
      hints: ["TimeOnly.Parse(p[1]) gives a time that can be compared. In this form the text itself sorts correctly too.", "OrderBy(t => t.End) keeps the input order among equal ends.", "free starts at midnight. Take a talk when start >= free, and then free = end."],
      answer: C`var talks = new List<(string Name, TimeOnly Start, TimeOnly End)>();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    talks.Add((p[0], TimeOnly.ParseExact(p[1], "HH:mm"), TimeOnly.ParseExact(p[2], "HH:mm")));
}

TimeOnly free = TimeOnly.MinValue;
int heard = 0;
foreach (var (name, start, end) in talks.OrderBy(t => t.End))      // ends first: leaves the most day
{
    if (start < free) continue;
    Console.WriteLine($"{start:HH\\:mm} {name}");
    free = end;
    heard++;
}
Console.WriteLine($"{heard} of {talks.Count} talks");` },
    "D3.8-rules": { lesson: "D3.8", title: "Three rules for a queue", tier: "core", minutes: 25, concepts: ["shortest-first", "greedy-breaks", "exchange-argument"],
      statement: ["Each line is a queue at one till: the people as `minutes*cost`, separated by spaces. Somebody who waits w minutes before their turn costs w × cost. Work out the total cost of the queue in three orders: **shortest** first, **dearest** first (the greatest cost), and by **rate** (the greatest cost ÷ minutes first). Equal ones keep the order of the input.", "For each line print `shortest S, dearest D, rate R`. After the last line print `never beaten: ` and the rules that had the lowest of the three totals on **every** line, separated by spaces, or `never beaten: none`."],
      starter: C`while (Console.ReadLine() is string line && line != "")
{
    var queue = line.Split(' ').Select(p => p.Split('*').Select(int.Parse).ToArray())
        .Select(p => (Minutes: p[0], Cost: p[1])).ToArray();
}
`,
      examples: [{ stdin: "3*1 4*6 10*11\n2*2 5*5", out: "shortest 95, dearest 74, rate 58\nshortest 10, dearest 10, rate 10\nnever beaten: rate" }],
      hidden: [{ stdin: "5*1 2*1 9*1", out: "shortest 9, dearest 12, rate 9\nnever beaten: shortest rate" }, { stdin: "7*3", out: "shortest 0, dearest 0, rate 0\nnever beaten: shortest dearest rate" }, { stdin: "8*9 1*2\n1*1 6*12 3*2", out: "shortest 9, dearest 16, rate 9\nshortest 50, dearest 21, rate 20\nnever beaten: rate" }],
      rules: [],
      hints: ["One function does the sum: int Total(IEnumerable<(int Minutes, int Cost)> order), with a clock that starts at 0.", "Three calls: OrderBy(p => p.Minutes), OrderByDescending(p => p.Cost), OrderByDescending(p => (double)p.Cost / p.Minutes).", "Begin with a list of all three names. After each line, remove every rule whose total is above the smallest of the three."],
      answer: C`var unbeaten = new List<string> { "shortest", "dearest", "rate" };
while (Console.ReadLine() is string line && line != "")
{
    var queue = line.Split(' ').Select(p => p.Split('*').Select(int.Parse).ToArray())
        .Select(p => (Minutes: p[0], Cost: p[1])).ToArray();
    var totals = new Dictionary<string, int>
    {
        ["shortest"] = Total(queue.OrderBy(p => p.Minutes)),
        ["dearest"] = Total(queue.OrderByDescending(p => p.Cost)),
        ["rate"] = Total(queue.OrderByDescending(p => (double)p.Cost / p.Minutes))
    };
    Console.WriteLine($"shortest {totals["shortest"]}, dearest {totals["dearest"]}, rate {totals["rate"]}");
    int best = totals.Values.Min();
    unbeaten.RemoveAll(rule => totals[rule] > best);
}
Console.WriteLine($"never beaten: {(unbeaten.Count == 0 ? "none" : string.Join(" ", unbeaten))}");

static int Total(IEnumerable<(int Minutes, int Cost)> order)
{
    int clock = 0, sum = 0;
    foreach (var (minutes, cost) in order)
    {
        sum += clock * cost;
        clock += minutes;
    }
    return sum;
}` },
    "D3.8-stops": { lesson: "D3.8", title: "The fewest stops", tier: "core", minutes: 25, concepts: ["safe-choice", "exchange-argument"],
      statement: ["The first line is `range goal`: how far a full battery goes, and how far away the goal is. You start at 0 with a full battery. The second line gives the places of the chargers, in no special order. At every stop you charge fully.", "Print the stops of a journey with the fewest of them, always driving to the **furthest** charger you can reach, and then `N stops`. If you can reach the goal without one, print `0 stops` alone. If the journey cannot be made, print only `stuck at P`, where P is the furthest place you can get to that has a charger, or 0."],
      starter: C`string[] first = (Console.ReadLine() ?? "").Split(' ');
int range = int.Parse(first[0]), goal = int.Parse(first[1]);
int[] chargers = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();
`,
      examples: [{ stdin: "100 300\n130 40 90 260 180 230", out: "90 180 260\n3 stops" }],
      hidden: [{ stdin: "100 100\n50", out: "0 stops" }, { stdin: "100 101\n1 100", out: "100\n1 stops" }, { stdin: "50 300\n40 90 145 80", out: "stuck at 90" }, { stdin: "10 20\n", out: "stuck at 0" }, { stdin: "60 200\n60 120 180 119 61", out: "60 120 180\n3 stops" }, { stdin: "30 100\n25 200 55 85 86", out: "25 55 85\n3 stops" }],
      rules: [],
      hints: ["Sort the chargers. Keep at, the place where you stand, and a list of stops.", "While at + range < goal: find the furthest charger with at < c <= at + range. None? Then you are stuck at the place where you stand.", "For the whole pass one index into the sorted chargers is enough: move it on while the next charger is still in reach."],
      answer: C`string[] first = (Console.ReadLine() ?? "").Split(' ');
int range = int.Parse(first[0]), goal = int.Parse(first[1]);
int[] chargers = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();

Array.Sort(chargers);
var stops = new List<int>();
int at = 0, i = 0;
while (at + range < goal)
{
    int next = at;
    while (i < chargers.Length && chargers[i] <= at + range) next = Math.Max(next, chargers[i++]);
    if (next == at) { Console.WriteLine($"stuck at {at}"); return; }
    stops.Add(next);
    at = next;
}
if (stops.Count > 0) Console.WriteLine(string.Join(" ", stops));
Console.WriteLine($"{stops.Count} stops");` },
    "D3.8-files": { lesson: "D3.8", title: "Join the files", tier: "core", minutes: 20, concepts: ["smallest-merge"],
      statement: ["Two sorted files of a and b lines can be joined into one of a + b lines, and that takes a + b steps. Any two files may be joined, also files that were joined before. Set `least` to the fewest steps in which `files` become a single file, and `firstSix` to the sizes of the first six files that you make (or all, if there are fewer), in order.", "The hidden case has 30,000 files: sorting them again after every join cannot finish."],
      starter: C`int[] files = Read();
long least = 0;
var firstSix = new List<int>();

// your code here

Console.WriteLine($"{least} steps: {string.Join(" ", firstSix)}".TrimEnd());

/* the sizes on one line; or: made FILES SEED */
static int[] Read()
{
    string[] p = (Console.ReadLine() ?? "").Split(' ');
    return p[0] == "made" ? Made(int.Parse(p[1]), int.Parse(p[2]), 1, 9000) : p.Select(int.Parse).ToArray();
}
` + GEN,
      examples: [{ stdin: "4 1 5 2 3", out: "33 steps: 3 6 9 15" }],
      hidden: [{ stdin: "12", out: "0 steps:" }, { stdin: "7 7", out: "14 steps: 14" }, { stdin: "1 1 1 1 1 1 1 1", out: "24 steps: 2 2 2 2 4 4" }, { stdin: "100 1 50 2 25 4 12", out: "361 steps: 3 7 19 44 94 194" }, { stdin: "made 30000 9", out: "1980565189 steps: 4 6 7 8 8 8" }],
      rules: [],
      hints: ["The two smallest go together, always. The joined file goes back in with its new size.", "new PriorityQueue<int, int>(files.Select(f => (f, f))) puts them all in at once.", "While the heap holds more than one: take two out, add the sum to least, note it if firstSix has fewer than six, and put it back."],
      answer: C`int[] files = Read();
long least = 0;
var firstSix = new List<int>();

var heap = new PriorityQueue<int, int>(files.Select(f => (f, f)));
while (heap.Count > 1)
{
    int joined = heap.Dequeue() + heap.Dequeue();
    least += joined;
    if (firstSix.Count < 6) firstSix.Add(joined);
    heap.Enqueue(joined, joined);
}

Console.WriteLine($"{least} steps: {string.Join(" ", firstSix)}".TrimEnd());

static int[] Read()
{
    string[] p = (Console.ReadLine() ?? "").Split(' ');
    return p[0] == "made" ? Made(int.Parse(p[1]), int.Parse(p[2]), 1, 9000) : p.Select(int.Parse).ToArray();
}
` + GEN },
    "D3.8-fines": { lesson: "D3.8", title: "Homework and fines", tier: "stretch", minutes: 40, concepts: ["exchange-argument", "safe-choice"],
      statement: ["Each piece of homework takes one whole day, and you do one a day: day 1, day 2 and so on. A piece handed in after its last day costs its fine, whether it is a day late or a month. Set `fines` to the least you can be made to pay, and `inTime` to the number of pieces you hand in on time in a plan that pays the least. Every fine is above 0.", "The hidden case has 5,000 pieces with last days up to 4,000. Looking through the days one by one for each piece cannot finish: think of D3.2 or D3.4."],
      starter: C`(int LastDay, int Fine)[] work = Read();
long fines = 0;
int inTime = 0;

// your code here

Console.WriteLine($"{fines} to pay, {inTime} in time");

/* one piece a line, lastDay fine; or: made PIECES DAYS SEED */
static (int LastDay, int Fine)[] Read()
{
    var list = new List<(int, int)>();
    while (Console.ReadLine() is string line && line != "")
    {
        string[] p = line.Split(' ');
        if (p[0] == "made")
        {
            int n = int.Parse(p[1]), seed = int.Parse(p[3]);
            return Made(n, seed, int.Parse(p[2]) / 2, int.Parse(p[2])).Zip(Made(n, seed + 1, 1, 100000)).ToArray();
        }
        list.Add((int.Parse(p[0]), int.Parse(p[1])));
    }
    return list.ToArray();
}
` + GEN,
      examples: [{ stdin: "2 10\n1 5\n2 20\n1 15\n4 1", out: "15 to pay, 3 in time" }],
      hidden: [{ stdin: "1 7", out: "0 to pay, 1 in time" }, { stdin: "1 1\n1 9\n1 5", out: "6 to pay, 1 in time" }, { stdin: "3 4\n3 5\n3 6\n3 7\n9 1", out: "4 to pay, 4 in time" }, { stdin: "2 3\n3 8\n3 9\n1 2\n3 1", out: "3 to pay, 3 in time" }, { stdin: "made 5000 4000 13", out: "9286014 to pay, 4000 in time" }],
      rules: [],
      hints: ["Exchange: the dearest piece can always be done in time in some best plan. So take the pieces by their fine, the greatest first.", "Do each one as **late** as it may be: on the last free day up to its last day. That leaves the early days to pieces that need them. No free day left: pay.", "Union-find gives the free day at once: parent[d] = d while day d is free, and parent[d] = d - 1 once it is taken. Find(lastDay) is the last free day, and 0 means there is none. (Or: by last day, with a heap of the fines taken; when there are more pieces than days, drop the cheapest.)"],
      answer: C`(int LastDay, int Fine)[] work = Read();
long fines = 0;
int inTime = 0;

int[] parent = Enumerable.Range(0, work.Max(w => w.LastDay) + 1).ToArray();     // day 0 stands for "no day"
foreach (var (lastDay, fine) in work.OrderByDescending(w => w.Fine))            // the dearest is safe to take first
{
    int day = Find(lastDay);                          // the last free day that is not too late
    if (day == 0) { fines += fine; continue; }
    parent[day] = day - 1;
    inTime++;
}

Console.WriteLine($"{fines} to pay, {inTime} in time");

int Find(int d)
{
    while (parent[d] != d) d = parent[d] = parent[parent[d]];
    return d;
}

static (int LastDay, int Fine)[] Read()
{
    var list = new List<(int, int)>();
    while (Console.ReadLine() is string line && line != "")
    {
        string[] p = line.Split(' ');
        if (p[0] == "made")
        {
            int n = int.Parse(p[1]), seed = int.Parse(p[3]);
            return Made(n, seed, int.Parse(p[2]) / 2, int.Parse(p[2])).Zip(Made(n, seed + 1, 1, 100000)).ToArray();
        }
        list.Add((int.Parse(p[0]), int.Parse(p[1])));
    }
    return list.ToArray();
}
` + GEN }
  }, cards: {
    "uD38-most": { title: "As many as fit", lesson: "D3.8", concepts: ["safe-choice"], kind: "write",
      vary: function (r, n) {
        var what = pick(r, [["films", "film"], ["matches", "match"], ["lessons", "lesson"], ["bookings", "booking"]]), gap = r(3);
        var f = function (ts) { var free = -1e9, k = 0; ts.slice().sort(function (a, b) { return a[1] - b[1]; }).forEach(function (t) { if (t[0] >= free) { k++; free = t[1] + gap; } }); return String(k); };
        var mk = function (ts) { return { stdin: ts.map(function (t) { return t.join(" "); }).join("\n"), out: f(ts) }; };
        var ts = []; for (var i = 0; i < 9; i++) { var s = r(25); ts.push([s, s + 1 + r(7)]); }
        var head = "var list = new List<(int Start, int End)>();\nwhile (Console.ReadLine() is string line && line != \"\")\n{\n    string[] p = line.Split(' ');\n    list.Add((int.Parse(p[0]), int.Parse(p[1])));\n}\n";
        return { prompt: "Each line is one of the " + what[0] + ", `start end`, with whole numbers from 0. Print the greatest number of " + what[0] + " you can fit in without a clash. " + (gap ? "Between the end of one and the start of the next there must be **at least " + gap + "**." : "One may start at the very moment another ends."),
          label: what[0] + (gap ? ", " + gap + " between" : ""), params: [what[0], gap],
          starter: head,
          cases: [mk(ts), mk([[0, 9], [1, 2], [2 + gap, 4 + gap], [4 + 2 * gap, 6 + 2 * gap]]), mk([[3, 7], [6 + gap, 8 + gap], [7 + gap, 12 + gap]])],
          rules: [{ id: "order", test: function (s) { return /Order|Sort|MinBy|PriorityQueue/.test(s); }, msg: "Sort first, then pass over them once." }],
          hint: "Which one leaves the most time for the rest?",
          answer: head + "int free = 0, count = 0;\nforeach (var (start, end) in list.OrderBy(t => t.End))\n    if (start >= free) { count++; free = end" + (gap ? " + " + gap : "") + "; }\nConsole.WriteLine(count);" };
      } },
    "uD38-swap": { title: "Does the swap pay?", lesson: "D3.8", concepts: ["exchange-argument", "shortest-first"], kind: "predict",
      vary: function (r, n) {
        var xs = []; for (var i = 0; i < 4; i++) xs.push([1 + r(9), 1 + r(5)]);
        var plain = n % 2 === 0;
        var items = plain ? xs.map(function (x) { return "(" + x[0] + ", 1)"; }) : xs.map(function (x) { return "(" + x[0] + ", " + x[1] + ")"; });
        return { prompt: "What does this print?", label: "neighbours change places: " + items.join(" "), params: [],
          src: "(int Minutes, int Cost)[] q = [" + items.join(", ") + "];\nint saved = 0;\nfor (int i = 0; i + 1 < q.Length; i++)\n{\n    int gain = q[i].Minutes * q[i + 1].Cost - q[i + 1].Minutes * q[i].Cost;\n    if (gain <= 0) continue;\n    (q[i], q[i + 1]) = (q[i + 1], q[i]);\n    saved += gain;\n}\nConsole.WriteLine($\"{string.Join(\" \", q.Select(p => p.Minutes))}, saved {saved}\");",
          hint: "The one behind saves the minutes in front of it, times its own cost. The one in front loses the other way round. Then look at the next two." };
      } },
    "uD38-join": { title: "The two smallest", lesson: "D3.8", concepts: ["smallest-merge"], kind: "write",
      vary: function (r, n) {
        var ask = pick(r, ["bits", "joins"]), what = pick(r, ["files", "piles", "ropes", "letters"]);
        var f = function (xs) { var t = 0, big = 0; xs = xs.slice(); while (xs.length > 1) { xs.sort(function (a, b) { return a - b; }); var s = xs.shift() + xs.shift(); t += s; big = s; xs.push(s); } return ask === "bits" ? String(t) : (t + " " + Math.max(0, f.n - 1)); };
        var mk = function (xs) { f.n = xs.length; return { stdin: xs.join(" "), out: f(xs) }; };
        var xs = []; for (var i = 0; i < 6; i++) xs.push(1 + r(30));
        var head = "int[] sizes = (Console.ReadLine() ?? \"\").Split(' ').Select(int.Parse).ToArray();\n";
        return { prompt: (what === "letters" ? "The line gives how often each letter of a text occurs. Joining the two rarest again and again gives Huffman's tree, and the sum of all the joined counts is the length of the text in bits." : "The line gives the sizes of some " + what + ". Joining any two costs their sizes together, and makes one of that size.") + " Print the " + (what === "letters" ? "**length**" : "**least cost**") + (ask === "bits" ? "." : ", a space, and how many joins it took."),
          label: what + ": " + (ask === "bits" ? "the total" : "total and joins"), params: [what, ask],
          starter: head,
          cases: [mk(xs), mk([5]), mk([1, 2, 3, 4, 5]), mk([4, 4, 4])],
          rules: [{ id: "heap", test: function (s) { return /PriorityQueue|Sort|Order/.test(s); }, msg: "The joined one must go back among the others, in its place." }],
          hint: "A heap: take two out, add them, put the sum back, until one is left.",
          answer: head + "var heap = new PriorityQueue<int, int>(sizes.Select(s => (s, s)));\nint total = 0, joins = 0;\nwhile (heap.Count > 1)\n{\n    int sum = heap.Dequeue() + heap.Dequeue();\n    total += sum;\n    joins++;\n    heap.Enqueue(sum, sum);\n}\nConsole.WriteLine(" + (ask === "bits" ? "total" : "$\"{total} {joins}\"") + ");" };
      } },
    "uD38-breaks": { title: "Does the largest coin lose?", lesson: "D3.8", concepts: ["greedy-breaks"], kind: "predict",
      vary: function (r, n) {
        var sets = [[1, 3, 4], [1, 4, 6], [1, 5, 8], [1, 6, 10], [1, 4, 5], [1, 7, 10], [1, 5, 7], [1, 6, 9], [1, 3, 5], [1, 2, 5]], c = pick(r, sets), sum = 2 * c[1] + c[2] * r(3) + r(2);
        return { prompt: "What does this print?", label: "coins " + c.join(", ") + " for " + sum, params: [],
          src: "int[] coins = { " + c.slice().reverse().join(", ") + " };\nint left = " + sum + ";\nvar largestFirst = new List<int>();\nforeach (int coin in coins)\n    while (left >= coin) { left -= coin; largestFirst.Add(coin); }\nConsole.Write($\"{string.Join(\"+\", largestFirst)}: {largestFirst.Count} coins, \");\n\nint fewest = int.MaxValue;\nfor (int big = 0; big * coins[0] <= " + sum + "; big++)\n    for (int middle = 0; big * coins[0] + middle * coins[1] <= " + sum + "; middle++)\n        fewest = Math.Min(fewest, big + middle + " + sum + " - big * coins[0] - middle * coins[1]);\nConsole.WriteLine($\"the fewest is {fewest}\");",
          hint: "First take the largest coin while it fits. Then try fewer of the largest coin, and more of the middle one." };
      } }
  } });

  /* ================================================================
     D3.9 Backtracking
     ================================================================ */
  K.add({ concepts: {
    "try-undo": { name: "Try, go deeper, undo", lesson: "D3.9", about: "one step of a choice at a time, taken back exactly" },
    "each-set-once": { name: "Each set once", lesson: "D3.9", about: "a start index, and no equal choice twice in one place" },
    "cut-branches": { name: "Cut a branch early", lesson: "D3.9", about: "turn back as soon as this beginning cannot work" },
    "tightest-first": { name: "The tightest choice first", lesson: "D3.9", about: "decide first where the fewest options are left" }
  } });
  lesson("D3.9", {
    aqa: "4.4.4.4",
    notes: [
      page("The problem it solves"),
      { ul: [
        "Four queens go on a 4 × 4 board. A queen attacks along its row, its column and both diagonals. Place all four so that **none attacks another**.",
        "There is no rule for the best next step, so greedy does not help (D3.8). You have to **try**.",
        "The plain way makes every complete board and then checks it. It finds out very late that the first two queens attack each other."
      ] },
      run("brute", "one queen in each row, every way, checked at the end", C`foreach (int n in new[] { 4, 5, 6 })
{
    var col = new int[n];                         // col[r] is the column of the queen in row r
    int boards = 0, good = 0;
    Fill(0);
    Console.WriteLine($"{n} queens: {boards,6:N0} boards, {good} good");

    void Fill(int row)
    {
        if (row == n)
        {
            boards++;
            bool fine = true;
            for (int a = 0; a < n; a++)
                for (int b = a + 1; b < n; b++)
                    if (col[a] == col[b] || Math.Abs(col[a] - col[b]) == b - a) { fine = false; a = n; break; }
            if (fine) good++;
            return;
        }
        for (int c = 0; c < n; c++) { col[row] = c; Fill(row + 1); }
    }
}`),
      { ul: [ "nⁿ boards. For eight queens that is 16,777,216, and nearly all of them were lost after two or three queens." ] },
      page("Core idea"),
      { ul: [
        "**Backtracking** builds an answer **one step at a time**. It checks each step as it is made. When a step cannot work, or everything after it has been tried, it **takes the step back** and tries the next.",
        "Three lines do it, in this order: **do** it, **go deeper**, **undo** it."
      ] },
      run("core", "each step tried, and each step taken back", C`string letters = "abc";
var order = new List<char>();
Go();

void Go()
{
    if (order.Count == letters.Length)
    {
        Console.WriteLine($"{new string(' ', 2 * order.Count)}found {string.Concat(order)}");
        return;
    }
    foreach (char c in letters)
    {
        if (order.Contains(c)) continue;                     // it is used already
        order.Add(c);                                        // do
        Console.WriteLine($"{new string(' ', 2 * order.Count - 2)}{c}");
        Go();                                                // go deeper
        order.RemoveAt(order.Count - 1);                     // undo
    }
}`),
      { ul: [
        "Read the output as a **tree**, lying on its side. Each line further in is one step deeper. Each `found` is a leaf.",
        "There is only **one** list. It grows on the way down and shrinks on the way up. After the undo it is exactly as it was, so the next letter starts from a clean place.",
        "It is a depth-first search (12.12) in a graph that nobody has drawn: the vertices are the half-made answers."
      ] },
      page("Rules"),
      { h: "Four questions before you write" },
      { table: { head: ["Question", "Orders of letters", "Queens"], rows: [
        ["What is **one step**?", "the next letter", "the column of the queen in the next row"],
        ["Which **options** does it have?", "every letter not used yet", "every column"],
        ["When is an answer **complete**?", "all letters are used", "every row has its queen"],
        ["When can I **see** that it cannot work?", "never: every order counts", "the new queen is attacked by one above it"]
      ] } },
      { h: "With the check at every step" },
      run("queens", "the first good board, and how many there are", C`foreach (int n in new[] { 4, 6, 8 })
{
    var col = new int[n];
    int good = 0, placed = 0;
    string first = "";
    Place(0);
    Console.WriteLine($"{n} queens: {good} ways, {placed} queens placed, first {first}");

    void Place(int row)
    {
        if (row == n)
        {
            good++;
            if (first == "") first = string.Join(" ", col.Select(c => c + 1));
            return;
        }
        for (int c = 0; c < n; c++)
        {
            if (Attacked(row, c)) continue;            // cut: nothing below this can be good
            col[row] = c;
            placed++;
            Place(row + 1);
        }
    }

    bool Attacked(int row, int c)
    {
        for (int r = 0; r < row; r++)
            if (col[r] == c || Math.Abs(col[r] - c) == row - r) return true;
        return false;
    }
}`),
      { ul: [
        "2,056 queens placed instead of more than sixteen million boards, for the same 92 answers.",
        "Where is the undo? `col[row] = c` writes over the old value, and rows below are never read. **Overwriting** is an undo as well. If you keep a set of taken columns, you must remove the column again."
      ] },
      { table: { head: ["Rule", "Why"], rows: [
        ["undo **exactly** what you did, in the opposite order", "the next option must start from the same place"],
        ["a cut may only remove branches that **cannot** hold an answer", "otherwise answers are lost, and nothing tells you"],
        ["copy an answer when you save it", "the list you are holding goes on changing"],
        ["\"nothing found\" is a proof only if every option was tried", "D3.16 calls it the difference between *none* and *I stopped*"]
      ] } },
      page("Variations"),
      { h: "Each set once: a start index" },
      run("choose", "every team of 3 from 5", C`string people = "abcde";
var team = new List<char>();
var found = new List<string>();
Choose(0);
Console.WriteLine($"{found.Count}: {string.Join(" ", found)}");

void Choose(int from)
{
    if (team.Count == 3) { found.Add(string.Concat(team)); return; }
    for (int i = from; i < people.Length; i++)
    {
        team.Add(people[i]);
        Choose(i + 1);                              // only people further on
        team.RemoveAt(team.Count - 1);
    }
}`),
      { ul: [ "In a team, the order does not matter: `ab` and `ba` are the same. `from` lets you pick only **further on**, so each team is made once, in the order of the alphabet. Without it you get each team six times." ] },
      { h: "Spend exactly: sort, and stop early" },
      run("spend", "all ways to spend exactly 9; two things cost 2", C`int[] price = { 2, 2, 3, 4, 5, 7 };                // sorted
var chosen = new List<int>();
Spend(0, 9);

void Spend(int from, int left)
{
    if (left == 0) { Console.WriteLine(string.Join(" + ", chosen)); return; }
    for (int i = from; i < price.Length; i++)
    {
        if (price[i] > left) break;                          // and all after it are dearer still
        if (i > from && price[i] == price[i - 1]) continue;  // the same choice, in the same place
        chosen.Add(price[i]);
        Spend(i + 1, left - price[i]);
        chosen.RemoveAt(chosen.Count - 1);
    }
}`),
      { ul: [
        "`break`, not `continue`: the prices are sorted, so one that is too dear ends the whole loop.",
        "The second test skips an equal price **in the same place**. `2 + 2 + 5` still comes, because there the second 2 is one step deeper, where `i == from`."
      ] },
      { h: "One answer is enough" },
      run("first", "true travels all the way up, and nothing is undone", C`string text = "catsanddog";
string[] words = ["cat", "cats", "and", "sand", "dogs", "dog", "an"];
var parts = new List<string>();
Console.WriteLine(Split(0) ? string.Join(" ", parts) : "no");

bool Split(int at)
{
    if (at == text.Length) return true;
    foreach (string w in words)
    {
        if (string.CompareOrdinal(text, at, w, 0, w.Length) != 0) continue;
        parts.Add(w);
        if (Split(at + w.Length)) return true;     // keep the parts, and stop looking
        parts.RemoveAt(parts.Count - 1);
    }
    return false;
}`),
      { h: "Mark a square, and free it again" },
      run("paths", "every way from corner to corner that enters no square twice", C`foreach (int n in new[] { 2, 3, 4 })
{
    var used = new bool[n, n];
    Console.WriteLine($"{n} x {n}: {Ways(0, 0)}");

    int Ways(int r, int c)
    {
        if (r < 0 || c < 0 || r == n || c == n || used[r, c]) return 0;
        if (r == n - 1 && c == n - 1) return 1;
        used[r, c] = true;
        int ways = Ways(r + 1, c) + Ways(r - 1, c) + Ways(r, c + 1) + Ways(r, c - 1);
        used[r, c] = false;                       // another way may come through here
        return ways;
    }
}`),
      { ul: [ "In 12.12 a visited square **stayed** visited: the question was *can I get there?* Here the question is about whole ways, so each way needs its own marks. That one line is the difference, and it is the difference between O(n²) and an enormous number." ] },
      page("Under the hood"),
      { h: "The pruned tree, counted" },
      { fig: { items: [{ tree: ["start", ["1", ["3"], ["4", ["2"]]], ["2", ["4", ["1", ["3*"]]]], ["3", ["1", ["4", ["2*"]]]], ["4", ["1", ["3"]], ["2"]]], at: [0, 0], dx: 46, dy: 50, r: 15 }], cap: "Four queens: the column of each row's queen. A branch that ends above the last level was cut. Stars mark the two answers." } },
      run("count", "how many half-made boards at each depth, for six queens", C`const int n = 6;
var col = new int[n];
long[] all = new long[n + 1], pruned = new long[n + 1];
Go(0, all, check: false);
Go(0, pruned, check: true);
Console.WriteLine("queens   all boards   with the check");
for (int d = 0; d <= n; d++) Console.WriteLine($"{d,4} {all[d],14:N0} {pruned[d],12}");
Console.WriteLine($"sum {all.Sum(),15:N0} {pruned.Sum(),12}");

void Go(int row, long[] at, bool check)
{
    at[row]++;
    if (row == n) return;
    for (int c = 0; c < n; c++)
    {
        if (check && Enumerable.Range(0, row).Any(r => col[r] == c || Math.Abs(col[r] - c) == row - r)) continue;
        col[row] = c;
        Go(row + 1, at, check);
    }
}`),
      { ul: [
        "Without the check, each level is six times the one before. With it, the tree grows for four levels and then gets **thinner**: 153 half-made boards in place of 55,987.",
        "**Early cuts are worth the most.** Refusing one queen in row 2 removes that queen and the 6 + 36 + 216 + 1,296 boards below it: 1,555 in one test.",
        "It is still exponential. Backtracking does not change that; good cuts move the wall further out."
      ] },
      { h: "Decide where there is least choice" },
      run("tight", "eight jobs for eight people; only two can do job 7, and only one job 8", C`string everybody = "abcdefgh";
string[] canDo = [everybody, everybody, everybody, everybody, everybody, everybody, "ab", "a"];
Try("in the order given", canDo);
Try("fewest people first", canDo.OrderBy(who => who.Length).ToArray());

void Try(string how, string[] jobs)
{
    var busy = new HashSet<char>();
    int steps = 0;
    bool found = Give(0);
    Console.WriteLine($"{how}: {(found ? "found" : "none")} after {steps:N0} steps");

    bool Give(int job)
    {
        if (job == jobs.Length) return true;
        foreach (char p in jobs[job])
        {
            steps++;
            if (!busy.Add(p)) continue;
            if (Give(job + 1)) return true;
            busy.Remove(p);
        }
        return false;
    }
}`),
      { ul: [
        "In the order given, a and b are handed out to jobs that anybody could do. The trouble shows up only at the bottom, seven levels later, again and again.",
        "**Tightest first** (books say *fail first*): decide where the fewest options are left. A dead end then shows up near the top, where it cuts most.",
        "In a sudoku, count the options of every empty cell again **before each step**, and take the cell with the fewest. A cell with none sends you back at once."
      ] },
      { h: "What it costs" },
      { table: { head: ["Shape", "Leaves without cuts", "n = 10", "n = 20"], rows: [
        ["each thing in or out", "2ⁿ", "1,024", "about a million"],
        ["every order", "n!", "3,628,800", "2.4 × 10¹⁸"],
        ["n places, n options each", "nⁿ", "10¹⁰", "1.0 × 10²⁶"]
      ] } },
      { ul: [ "**Memory is small:** one path, not the tree. The stack is as deep as the number of steps (12.6), and that is rarely more than a hundred." ] },
      page("Pitfalls"),
      { h: "Saving a method, not its result — CS1503" },
      run("pit-group", "ToArray without its brackets", C`var chosen = new List<int> { 1, 2 };
var found = new List<int[]>();
found.Add(chosen.ToArray);
Console.WriteLine(found.Count);`),
      { h: "Every saved answer is the same, and empty" },
      run("pit-same", "the list itself was saved, and it went on changing", C`var chosen = new List<int>();
var found = new List<List<int>>();
Go(1);
Console.WriteLine($"{found.Count} answers: {string.Join(" | ", found.Select(f => string.Join(" ", f)))}");

void Go(int from)
{
    if (chosen.Count == 2) { found.Add(chosen); return; }        // three times the same list
    for (int i = from; i <= 3; i++) { chosen.Add(i); Go(i + 1); chosen.RemoveAt(chosen.Count - 1); }
}`),
      "Save a copy: `found.Add([.. chosen])`.",
      { h: "Changing the list you are walking along — InvalidOperationException" },
      run("pit-modify", "take a name out, go deeper, put it back", C`var left = new List<string> { "ann", "ben" };
Go("");

void Go(string row)
{
    if (left.Count == 0) { Console.WriteLine(row); return; }
    foreach (string name in left)
    {
        left.Remove(name);
        Go($"{row} {name}");
        left.Add(name);
    }
}`),
      "Even where the list ends with the same names, it has changed. Loop over `left.ToList()`, or keep the list as it is and mark who is used.",
      { h: "Forgetting the undo" },
      run("pit-undo", "a used letter stays used for ever", C`string letters = "abc", row = "";
var used = new HashSet<char>();
int found = 0;
Go();
Console.WriteLine($"{found} order (6 are possible)");

void Go()
{
    if (row.Length == 3) { found++; return; }
    foreach (char c in letters)
    {
        if (!used.Add(c)) continue;
        row += c;
        Go();
        row = row[..^1];                  // the row is put right, the set is not
    }
}`),
      "Write do and undo **at the same time**, one above and one below, and then the call between them.",
      { h: "A cut that is too eager" },
      run("pit-cut", "\"too much already\" is wrong when a number can be negative", C`int[] change = { 6, 5, -4 };              // which of these add up to 7?
Console.WriteLine($"with the cut: {Ways(0, 0, true)}, without: {Ways(0, 0, false)}");

int Ways(int i, int sum, bool cut)
{
    if (cut && sum > 7) return 0;
    if (i == change.Length) return sum == 7 ? 1 : 0;
    return Ways(i + 1, sum + change[i], cut) + Ways(i + 1, sum, cut);
}`),
      "Say why nothing below can work. Here that needs \"what comes only adds\". Test every cut against the search without it.",
      page("Choosing"),
      { table: { head: ["The question", "Use"], rows: [
        ["**every** answer, or whether there is one, with rules that can fail early", "backtracking"],
        ["the best next step is provably safe", "greedy (D3.8)"],
        ["only a **count** or a best value, and half-made answers repeat", "a table (D3.11)"],
        ["the fewest moves", "breadth-first search (12.12)"],
        ["every subset of about 20 things, no cuts", "a loop over bits (D3.10)"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 12.6 stack frames; 12.12 depth-first search; D3.3 the trie, which tells a word search at once that no word goes on like this.",
        "**Next:** D3.10 keeps \"who is used\" in one integer; D3.11 remembers half-made answers that come back; D3.16 puts a whole timetable together this way.",
        "**AQA:** 4.4.4.4 calls a problem **intractable** when no algorithm solves it in polynomial time. Searches like this one, with a good rule of thumb for the order, are how such problems are attacked in practice."
      ] },
      page("Good practice"),
      { ul: [
        "Get the plain search right first. Then add **one** cut at a time, and check that the answers stay the same.",
        "Count the steps. A cut that does not lower the count is only extra code.",
        "Check **before** you go deeper, not at the top of the next call. It saves a call for each refusal.",
        "Give it a limit of steps when the input is not yours, and say \"I stopped\" when it is reached."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Spend it exactly*, *A row of friends*, *Find the word* and *Sudoku*." ] },
      page("Quick reference"),
      run("qr", "do, go deeper, undo", C`var row = new List<int>();
int[] items = { 1, 2, 3 };
Go(0);

void Go(int from)
{
    Console.Write($"[{string.Join(",", row)}] ");
    for (int i = from; i < items.Length; i++)
    {
        row.Add(items[i]);
        Go(i + 1);
        row.RemoveAt(row.Count - 1);
    }
}`),
      { ul: [
        "One step, its options, when complete, when hopeless.",
        "Do, go deeper, undo exactly.",
        "Sets: go on from i + 1. Equal values: skip them in the same place.",
        "Cut early, and only what cannot work. Tightest choice first.",
        "Save a copy. Exponential in time, small in memory."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS1503", "a method was passed without its `()`", "Pitfalls"],
        ["InvalidOperationException", "the list changed under its own `foreach`", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`string row = "";
Go(1);
Console.WriteLine();

void Go(int from)
{
    if (row.Length == 2) { Console.Write($"{row} "); return; }
    for (int i = from; i <= 4; i += 1)
    {
        row += i;
        Go(i + 1);
        row = row[..^1];
    }
}`, why: "Every pair with the smaller number first: from 1 come 12, 13 and 14, from 2 come 23 and 24, and from 3 comes 34.", concepts: ["each-set-once", "try-undo"] },
        { id: "p2", src: C`int calls = 0;
Go(0, 5);
Console.WriteLine(calls);

void Go(int from, int left)
{
    calls++;
    int[] price = { 2, 3, 4 };
    for (int i = from; i < price.Length; i++)
    {
        if (price[i] > left) break;
        Go(i + 1, left - price[i]);
    }
}`, why: "The start, then 2, 3 and 4, and under 2 the 3. Under 3 only 2 is left, and 4 is too dear. That makes five calls.", concepts: ["cut-branches"] },
        { id: "p3", src: C`string[] canDo = ["abc", "a", "ab"];
foreach (string jobs in canDo.OrderBy(j => j.Length)) Console.Write($"{jobs} ");
var busy = new HashSet<char>();
int tries = 0;
foreach (string job in canDo.OrderBy(j => j.Length))
    foreach (char p in job)
    {
        tries++;
        if (busy.Add(p)) break;
    }
Console.WriteLine($"{tries} {string.Concat(busy)}");`, why: "Tightest first: a takes the first job in 1 try. For ab, a is busy and b is free: 2 tries. For abc, the third try finds c. 1 + 2 + 3 = 6, and nothing had to be taken back.", concepts: ["tightest-first"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap with the undo.", src: C`var used = new bool[3];
string row = "";
Go();
Console.WriteLine();

void Go()
{
    if (row.Length == 3) { Console.Write($"{row} "); return; }
    for (int i = 0; i < 3; i++)
    {
        if (used[i]) continue;
        used[i] = true;
        row += i;
        Go();
        row = row[..^1];
        @@;
    }
}`, out: "012 021 102 120 201 210", answer: "used[i] = false", concepts: ["try-undo"] },
        { id: "f2", q: "The numbers are sorted. Fill the gap so that each different pair with the sum 6 is printed once.", src: C`int[] xs = { 1, 3, 3, 3, 5 };
var pair = new List<int>();
Go(0, 6);

void Go(int from, int left)
{
    if (pair.Count == 2) { if (left == 0) Console.WriteLine(string.Join(" ", pair)); return; }
    for (int i = from; i < xs.Length; i++)
    {
        if (@@ && xs[i] == xs[i - 1]) continue;
        pair.Add(xs[i]);
        Go(i + 1, left - xs[i]);
        pair.RemoveAt(pair.Count - 1);
    }
}`, out: "1 5\n3 3", answer: "i > from", concepts: ["each-set-once"] }
      ],
      bug: [
        { id: "b1", q: "It should count the ways to seat 3 people in a row: 6.", src: C`string[] names = { "ann", "ben", "cy" };
var row = new List<string>();
int ways = 0;
Go();
Console.WriteLine(ways);

void Go()
{
    if (row.Count == 3) { ways++; return; }
    foreach (string n in names)
    {
        if (row.Contains(n)) continue;
        row.Add(n);
        Go();
    }
}`, out: "6", fixedText: "prints 6", why: "Nobody ever stands up again. After Go() the last name must leave the row: row.RemoveAt(row.Count - 1).", concepts: ["try-undo"] },
        { id: "b2", q: "The prices are not sorted. It should print 2: 5 + 1 and 4 + 2.", src: C`int[] price = { 5, 4, 1, 2 };
Console.WriteLine(Ways(0, 6));

int Ways(int from, int left)
{
    if (left == 0) return 1;
    int ways = 0;
    for (int i = from; i < price.Length; i++)
    {
        if (price[i] > left) break;
        ways += Ways(i + 1, left - price[i]);
    }
    return ways;
}`, out: "2", fixedText: "prints 2", why: "break says that everything after a dear price is dearer still. That is true only when the prices are sorted. Sort them first, or write continue.", concepts: ["cut-branches"] }
      ]
    },
    flashcards: [
      ["What are the three steps of backtracking for each option?", "Do it, go deeper, undo it."],
      ["Why must the undo be exact?", "The next option must start from the same place. Whatever is left behind spoils every later branch."],
      ["How do you make each set only once, whatever the order?", "Pass a start index, and choose only from items further on."],
      ["Equal items give equal answers. How do you skip them?", "Sort, and in one loop skip an item equal to the one before it: i > from and x[i] == x[i − 1]."],
      ["When may you cut a branch?", "When you can say why nothing below it can be an answer."],
      ["Why are early cuts worth the most?", "The whole subtree under the cut disappears, and near the top a subtree is huge."],
      ["What does \"tightest choice first\" mean?", "Decide next where the fewest options are left, so that dead ends show up near the top."],
      ["How much memory does backtracking need?", "Only the current path: as much as the depth of the tree, not its size."],
      ["Why save a copy of an answer?", "The one list goes on changing. A saved reference would show its last state."],
      ["How do counting all paths and asking \"can I get there?\" differ?", "For paths, a square is freed again on the way back. For reaching, a visited square stays visited."]
    ],
    quiz: [
      { q: "A search places people in 6 seats and undoes nothing. What will you see?", opts: ["the right answers, only slower", "every answer printed twice", "the first answer, then none", "a stack overflow at once"], ans: 2, why: "After the first full row everybody is still seated, so no other row can be made." },
      { q: "In a search for sets with the sum 50, all numbers are above 0. Which cut is safe?", opts: ["stop when the sum is above 50", "stop when the set has five numbers", "stop when the sum is below 25", "stop when a number comes twice"], ans: 0, why: "What is added later only makes the sum larger, so it can never come back to 50." },
      { q: "Each step has 3 options and there are 10 steps. The check refuses one option at the very first step. How much of the tree goes?", opts: ["one branch of the last level", "one step in ten", "half of the tree", "a third of the tree"], ans: 3, why: "Everything under that option disappears: one of three equal parts." },
      { q: "Why does a sudoku solver look for the empty cell with the fewest options?", opts: ["such a cell is always right", "wrong choices show up sooner", "it uses less memory", "the cells must be filled in order"], ans: 1, why: "With two options you are wrong at most once there, and a cell with none turns you back immediately." },
      { q: "Which of these does NOT need backtracking?", opts: ["all ways to seat eight people with quarrels", "the first solution of a sudoku", "the smallest number in a long list", "all words hidden in a grid of letters"], ans: 2, why: "One pass finds the smallest. The others build an answer in steps that can fail." }
    ]
  });
  K.add({ tasks: {
    "D3.9-spend": { lesson: "D3.9", title: "Spend it exactly", tier: "core", minutes: 25, concepts: ["each-set-once", "cut-branches"],
      statement: ["The first line gives the prices of the things on a shelf, all above 0. Each thing can be bought once, and two things may have the same price. The second line is a sum. Print every way to spend **exactly** that sum.", "Write each way as its prices from the smallest up, separated by spaces, one way a line. Ways that would read the same are printed **once**. The order of the lines: the way with the smaller price in the first place where two differ comes first. Then print `N ways`. The hidden case has 40 things: a search that makes every set cannot finish."],
      starter: C`int[] price = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
int sum = int.Parse(Console.ReadLine() ?? "0");
`,
      examples: [{ stdin: "5 2 3 2 7\n7", out: "2 2 3\n2 5\n7\n3 ways" }],
      hidden: [{ stdin: "4 4 4\n8", out: "4 4\n1 ways" }, { stdin: "5 6\n3", out: "0 ways" }, { stdin: "1 1 1 2 2 3\n4", out: "1 1 2\n1 3\n2 2\n3 ways" }, { stdin: "58 41 23 35 21 32 15 35 28 9 18 66 65 10 55 57 64 29 60 35 38 34 57 24 49 64 66 8 64 30 60 37 49 21 33 51 32 66 10 56\n38", out: "8 9 21\n8 30\n9 29\n10 10 18\n10 28\n15 23\n38\n7 ways" }],
      rules: [],
      hints: ["Sort first. Then one method, Spend(int from, int left), with a loop that starts at from.", "If price[i] > left, break: everything after it is dearer. If i > from and the price is the same as the one before, continue.", "left == 0: print the list and count it. Then return, since every price is above 0."],
      answer: C`int[] price = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
int sum = int.Parse(Console.ReadLine() ?? "0");

Array.Sort(price);
var chosen = new List<int>();
int ways = 0;
Spend(0, sum);
Console.WriteLine($"{ways} ways");

void Spend(int from, int left)
{
    if (left == 0)
    {
        Console.WriteLine(string.Join(" ", chosen));
        ways++;
        return;
    }
    for (int i = from; i < price.Length; i++)
    {
        if (price[i] > left) break;
        if (i > from && price[i] == price[i - 1]) continue;
        chosen.Add(price[i]);
        Spend(i + 1, left - price[i]);
        chosen.RemoveAt(chosen.Count - 1);
    }
}` },
    "D3.9-row": { lesson: "D3.9", title: "A row of friends", tier: "core", minutes: 25, concepts: ["try-undo", "cut-branches"],
      statement: ["The first line names the guests, separated by spaces. Each line after it is a pair, `A B`, who get on. All guests sit in one row, and any two who sit **side by side** must get on.", "Print the first such row in alphabetical order (compare the first seats, then the second, and so on, with `StringComparer.Ordinal`), and then `N rows`, how many there are. A row and the same row read from the other end count as two. If there is none, print `none`. The hidden case has 13 guests: 13! rows are too many to make and check."],
      starter: C`string[] guests = (Console.ReadLine() ?? "").Split(' ');
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
}
`,
      examples: [{ stdin: "dot cal ben ann\nann ben\nben cal\ncal dot\nann cal", out: "ann ben cal dot\n4 rows" }],
      hidden: [{ stdin: "ann ben cal\nann ben", out: "none" }, { stdin: "zed amy\nzed amy", out: "amy zed\n2 rows" }, { stdin: "solo", out: "solo\n1 rows" }, { stdin: "a b c d e\nc a\nc b\nc d\nd e\nb a", out: "a b c d e\n4 rows" }, { stdin: "ada bo cy dee eli fay gus hal ivy jo kit lou max\ncy lou\nbo kit\nivy jo\neli jo\nfay hal\ncy kit\ncy gus\neli fay\neli gus\nada jo\nada max\nkit lou\ndee max\nhal lou\ngus hal\ndee lou\nivy kit", out: "ada max dee lou cy gus hal fay eli jo ivy kit bo\n10 rows" }],
      rules: [],
      hints: ["Sort the guests, so that the first row you complete is the first in the alphabet. Keep the pairs in a HashSet<(string, string)>, both ways round.", "Go(): if the row is full, count it (and keep a copy of the first). Otherwise, for each guest who is not seated and gets on with the last one in the row: seat, Go(), take away.", "The very first seat has no neighbour: anybody may sit there."],
      answer: C`string[] guests = (Console.ReadLine() ?? "").Split(' ');
var friends = new HashSet<(string, string)>();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    friends.Add((p[0], p[1]));
    friends.Add((p[1], p[0]));
}

Array.Sort(guests, StringComparer.Ordinal);
var row = new List<string>();
string? first = null;
int rows = 0;
Go();
Console.WriteLine(first is null ? "none" : $"{first}\n{rows} rows");

void Go()
{
    if (row.Count == guests.Length)
    {
        rows++;
        first ??= string.Join(" ", row);
        return;
    }
    foreach (string g in guests)
    {
        if (row.Contains(g)) continue;
        if (row.Count > 0 && !friends.Contains((row[^1], g))) continue;
        row.Add(g);
        Go();
        row.RemoveAt(row.Count - 1);
    }
}` },
    "D3.9-word": { lesson: "D3.9", title: "Find the word", tier: "core", minutes: 30, concepts: ["try-undo", "cut-branches"],
      statement: ["First come the rows of a grid of letters, all of the same length, and then an empty line. After it comes one word a line. A word is in the grid if you can read it by moving up, down, left or right from letter to letter, using **no square twice** for one word.", "For each word print `word yes row,col`, where row and col say in which square the word can begin, counted from 1. If it can begin in several, take the highest row, and in that row the one furthest left. Otherwise print `word no`."],
      starter: C`var grid = new List<string>();
while (Console.ReadLine() is string line && line != "") grid.Add(line);
while (Console.ReadLine() is string word && word != "")
{
}
`,
      examples: [{ stdin: "tacs\nroeh\ngapt\n\ncat\ngrape\ncoat\nshoe\ntact", out: "cat yes 1,3\ngrape no\ncoat no\nshoe no\ntact no" }],
      hidden: [{ stdin: "ab\ncd\n\nabdc\nabca\nd", out: "abdc yes 1,1\nabca no\nd yes 2,2" }, { stdin: "aab\naaa\n\naaaaab\naaaaaa\nbaaaaa", out: "aaaaab yes 1,2\naaaaaa no\nbaaaaa yes 1,3" }, { stdin: "xyx\n\nxyx\nyxy", out: "xyx yes 1,1\nyxy no" }],
      rules: [],
      hints: ["bool From(int r, int c, int i): can the word from its letter i on be read, starting in square (r, c)?", "Outside the grid, a used square, or the wrong letter: false. The last letter fits: true.", "Mark the square, ask the four neighbours for letter i + 1, and free the square again, whether they answered true or false."],
      answer: C`var grid = new List<string>();
while (Console.ReadLine() is string line && line != "") grid.Add(line);
int rows = grid.Count, cols = grid[0].Length;
var used = new bool[rows, cols];
while (Console.ReadLine() is string word && word != "")
{
    string where = "no";
    for (int r = 0; r < rows && where == "no"; r++)
        for (int c = 0; c < cols && where == "no"; c++)
            if (From(word, r, c, 0)) where = $"yes {r + 1},{c + 1}";
    Console.WriteLine($"{word} {where}");
}

bool From(string word, int r, int c, int i)
{
    if (r < 0 || c < 0 || r == rows || c == cols || used[r, c] || grid[r][c] != word[i]) return false;
    if (i == word.Length - 1) return true;
    used[r, c] = true;
    bool found = From(word, r + 1, c, i + 1) || From(word, r - 1, c, i + 1)
        || From(word, r, c + 1, i + 1) || From(word, r, c - 1, i + 1);
    used[r, c] = false;
    return found;
}` },
    "D3.9-sudoku": { lesson: "D3.9", title: "Sudoku", tier: "stretch", minutes: 45, concepts: ["tightest-first", "try-undo"],
      statement: ["The input is a sudoku: nine lines of nine characters, a digit or `.` for an empty cell. Fill it so that every row, every column and every 3 × 3 box holds each digit from 1 to 9 once. No sudoku here has more than one solution. Print the nine finished lines, or `no solution`.", "Always go on with the empty cell that has the **fewest** possible digits. One hidden sudoku is chosen so that filling the cells row by row cannot finish."],
      starter: C`var cell = new int[9, 9];
for (int r = 0; r < 9; r++)
{
    string line = Console.ReadLine() ?? ".........";
    for (int c = 0; c < 9; c++) cell[r, c] = line[c] == '.' ? 0 : line[c] - '0';
}
`,
      examples: [{ stdin: "3....1..9\n.2.89...3\n91.3.268.\n....67.42\n.....53..\n4.2..3...\n1..7..9..\n289...43.\n53.42...6", out: "348651279\n726894153\n915372684\n893167542\n671245398\n452983761\n164738925\n289516437\n537429816" }],
      hidden: [{ stdin: "3....1..9\n.2.89...3\n91.3.268.\n....67.42\n.....53..\n4.2..9...\n1..7..9..\n289...43.\n53.42...6", out: "no solution" }, { stdin: "742861359\n153249687\n869735124\n687352491\n924618735\n315497862\n536974218\n498126573\n271583946", out: "742861359\n153249687\n869735124\n687352491\n924618735\n315497862\n536974218\n498126573\n271583946" }, { stdin: "..2......\n1........\n8...3....\n...3....1\n.24.1...5\n3...9.8.2\n..6.742..\n.98..65.3\n.......4.", out: "742861359\n153249687\n869735124\n687352491\n924618735\n315497862\n536974218\n498126573\n271583946" }],
      rules: [],
      hints: ["Three tables of bools say what is taken: row[r, d], col[c, d] and box[b, d], with b = r / 3 * 3 + c / 3. Fill them from the digits that are given.", "bool Solve(): look at every empty cell and count its free digits. Remember the cell with the fewest. No empty cell: true. A cell with no digit: false, at once.", "For each free digit of that cell: write it and mark the three tables; if Solve() is true, return true; else clear the cell and the marks. After the loop, false."],
      answer: C`var cell = new int[9, 9];
bool[,] row = new bool[9, 10], col = new bool[9, 10], box = new bool[9, 10];
for (int r = 0; r < 9; r++)
{
    string line = Console.ReadLine() ?? ".........";
    for (int c = 0; c < 9; c++)
        if (line[c] != '.') Set(r, c, line[c] - '0', true);
}

if (!Solve()) { Console.WriteLine("no solution"); return; }
for (int r = 0; r < 9; r++)
    Console.WriteLine(string.Concat(Enumerable.Range(0, 9).Select(c => cell[r, c])));

void Set(int r, int c, int d, bool on)
{
    cell[r, c] = on ? d : 0;
    row[r, d] = col[c, d] = box[r / 3 * 3 + c / 3, d] = on;
}

bool Free(int r, int c, int d) => !row[r, d] && !col[c, d] && !box[r / 3 * 3 + c / 3, d];

bool Solve()
{
    int bestR = -1, bestC = -1, fewest = 10;
    for (int r = 0; r < 9; r++)
        for (int c = 0; c < 9; c++)
        {
            if (cell[r, c] != 0) continue;
            int options = 0;
            for (int d = 1; d <= 9; d++) if (Free(r, c, d)) options++;
            if (options < fewest) (fewest, bestR, bestC) = (options, r, c);
        }
    if (bestR < 0) return true;                       // every cell is full
    for (int d = 1; d <= 9; d++)
    {
        if (!Free(bestR, bestC, d)) continue;
        Set(bestR, bestC, d, true);
        if (Solve()) return true;
        Set(bestR, bestC, d, false);
    }
    return false;
}` }
  }, cards: {
    "uD39-tree": { title: "In which order do they come?", lesson: "D3.9", concepts: ["try-undo", "each-set-once"], kind: "predict",
      vary: function (r, n) {
        var ls = shuffled(r, ["a", "b", "c", "d"]).slice(0, 3 + (n % 2)).join(""), set = r(2) === 0, size = 2;
        return { prompt: "What does this print?", label: (set ? "pairs" : "orders of two") + " from " + ls, params: [],
          src: "string letters = \"" + ls + "\", row = \"\";\nGo(0);\nConsole.WriteLine();\n\nvoid Go(int from)\n{\n    if (row.Length == " + size + ") { Console.Write($\"{row} \"); return; }\n    for (int i = " + (set ? "from" : "0") + "; i < letters.Length; i++)\n    {\n        if (row.Contains(letters[i])) continue;\n        row += letters[i];\n        Go(i + 1);\n        row = row[..^1];\n    }\n}",
          hint: set ? "Only letters further on may follow." : "Any letter that is not in the row yet may follow." };
      } },
    "uD39-row": { title: "Do, go deeper, undo", lesson: "D3.9", concepts: ["try-undo"], kind: "write",
      vary: function (r, n) {
        var rule = pick(r, [["differ by more than 1", "Math.Abs(a - b) > 1", function (a, b) { return Math.abs(a - b) > 1; }], ["add up to an odd number", "(a + b) % 2 == 1", function (a, b) { return (a + b) % 2 === 1; }], ["differ by at most 2", "Math.Abs(a - b) <= 2", function (a, b) { return Math.abs(a - b) <= 2; }], ["do not add up to a multiple of 3", "(a + b) % 3 != 0", function (a, b) { return (a + b) % 3 !== 0; }]]);
        var what = pick(r, ["count", "first"]);
        var f = function (m) { var row = [], k = 0, first = null; var go = function () { if (row.length === m) { k++; first = first || row.join(" "); return; } for (var i = 1; i <= m; i++) { if (row.indexOf(i) >= 0 || (row.length && !rule[2](row[row.length - 1], i))) continue; row.push(i); go(); row.pop(); } }; go(); return what === "count" ? String(k) : (first || "none"); };
        var head = "int n = int.Parse(Console.ReadLine() ?? \"0\");\n";
        return { prompt: "Put the numbers 1 to n in a row, each once, so that any two neighbours **" + rule[0] + "**. Print " + (what === "count" ? "how many such rows there are." : "the first such row in the order of a search that tries the smaller number first, separated by spaces, or `none`."),
          label: "neighbours " + rule[0] + ": " + what, params: [rule[0], what],
          starter: head,
          cases: [4, 5, 6, 1].map(function (m) { return { stdin: String(m), out: f(m) }; }),
          rules: [{ id: "undo", test: function (s) { return /RemoveAt|Remove\(|= false|\[\.\.\^1\]|Pop\(|= 0/.test(s); }, msg: "Take each step back after the deeper call." }],
          hint: "The row is a list. Try each number that is not in it and suits the last one; add it, go deeper, remove it.",
          answer: head + "var row = new List<int>();\nint count = 0;\nstring first = \"none\";\nGo();\nConsole.WriteLine(" + what + ");\n\nvoid Go()\n{\n    if (row.Count == n)\n    {\n        if (count++ == 0) first = string.Join(\" \", row);\n        return;\n    }\n    for (int x = 1; x <= n; x++)\n    {\n        if (row.Contains(x) || (row.Count > 0 && !Fits(row[^1], x))) continue;\n        row.Add(x);\n        Go();\n        row.RemoveAt(row.Count - 1);\n    }\n}\n\nstatic bool Fits(int a, int b) => " + rule[1] + ";" };
      } },
    "uD39-cut": { title: "Calls with the cut", lesson: "D3.9", concepts: ["cut-branches"], kind: "predict",
      vary: function (r, n) {
        var xs = shuffled(r, [1, 2, 3, 4, 5, 6, 7]).slice(0, 4).sort(function (a, b) { return a - b; }), sum = xs[0] + xs[1] + r(4);
        return { prompt: "What does this print?", label: xs.join(" ") + ", at most " + sum, params: [],
          src: "int[] price = { " + xs.join(", ") + " };                    // sorted\nint calls = 0, exact = 0;\nGo(0, " + sum + ");\nConsole.WriteLine($\"{calls} calls, {exact} exact\");\n\nvoid Go(int from, int left)\n{\n    calls++;\n    if (left == 0) { exact++; return; }\n    for (int i = from; i < price.Length; i++)\n    {\n        if (price[i] > left) break;\n        Go(i + 1, left - price[i]);\n    }\n}",
          hint: "Draw the tree. Each call is one choice of prices that is not above " + sum + ", the empty one included." };
      } },
    "uD39-tight": { title: "Where do you decide next?", lesson: "D3.9", concepts: ["tightest-first"], kind: "command",
      vary: function (r) {
        var rooms = ["red", "blue", "green", "gold"], who = shuffled(r, ["Ann", "Ben", "Cy", "Dee", "Eli"]).slice(0, 4), taken = pick(r, rooms), least = r(4), opts;
        do {
          opts = who.map(function (w, i) { return shuffled(r, rooms).slice(0, i === least ? 2 : 3 + r(2)).sort(); });
          if (opts[least].indexOf(taken) < 0) opts[least][0] = taken;
        } while (opts[least][0] === opts[least][1]);
        return { prompt: "Each person needs a room of their own. " + who.map(function (w, i) { return w + ": " + opts[i].join(", "); }).join("; ") + ". The **" + taken + "** room has just been given to somebody else. For whom should the search choose next? Write the name.",
          label: who.map(function (w, i) { return w + " " + opts[i].map(function (o) { return o.slice(0, 2); }).join("/"); }).join(", ") + ", without " + taken, params: [], answer: who[least], accept: ["^" + who[least] + "$"], ci: true,
          hint: "Cross out the room that is gone, and count what each person has left. The fewest options come first." };
      } }
  } });

  /* ================================================================
     D3.10 Bit manipulation
     ================================================================ */
  /* eight boxes, bit 7 on the left; the ones in `set` are filled */
  function bits(rows, cap) {
    var items = [];
    for (var b = 0; b < 8; b++) items.push({ text: [118 + (7 - b) * 40, 12], t: String(b), size: 12, c: "muted" });
    rows.forEach(function (row, k) {
      var y = 26 + k * 44;
      items.push({ text: [46, y + 17], t: row[0], size: 13, c: "text" });
      for (var b = 0; b < 8; b++) {
        var on = (row[1] >> b) & 1, x = 100 + (7 - b) * 40;
        items.push({ poly: [[x, y], [x + 36, y], [x + 36, y + 34], [x, y + 34]], close: true, c: on ? "good" : "muted", fill: on ? "good" : null, alpha: 0.18 });
        items.push({ text: [x + 18, y + 17], t: String(on), size: 14, b: !!on, c: on ? "good" : "muted" });
      }
    });
    return { fig: { w: 430, h: 34 + rows.length * 44, items: items, cap: cap } };
  }
  K.add({ concepts: {
    "integer-sets": { name: "A set in one integer", lesson: "D3.10", about: "bit i is 1 when i is a member: join, meet and take away in one step" },
    "walk-bits": { name: "Walk the members", lesson: "D3.10", about: "the lowest 1, its place, and taking it off" },
    "every-subset": { name: "Every subset by counting", lesson: "D3.10", about: "the numbers 0 to 2ⁿ − 1 are all the sets" },
    "xor-cancels": { name: "Pairs cancel", lesson: "D3.10", about: "x ^ x is 0, in any order" }
  } });
  lesson("D3.10", {
    aqa: "4.5.4.1",
    notes: [
      page("The problem it solves"),
      { ul: [
        "Which hours is everybody free? Which of these words share no letter? Which people together know all six languages?",
        "All three ask about **small sets**, thousands of times over. With `HashSet` each question walks through the members of a set, one by one.",
        "If the members are whole numbers from 0 to 31, a set fits into **one `int`**. Then one machine step answers for all members at once."
      ] },
      run("problem", "when are both free? as sets, and as two numbers", C`var ana = new HashSet<int> { 9, 10, 11, 14, 15 };
var ben = new HashSet<int> { 10, 11, 12, 15, 16 };
int looks = 0;
var both = new List<int>();
foreach (int hour in ana)
{
    looks++;
    if (ben.Contains(hour)) both.Add(hour);
}
Console.WriteLine($"{string.Join(" ", both)}, after {looks} lookups");

int a = 0, b = 0;
foreach (int hour in ana) a |= 1 << hour;
foreach (int hour in ben) b |= 1 << hour;
int common = a & b;                                      // one step, however many hours
Console.WriteLine(string.Join(" ", Enumerable.Range(0, 24).Where(h => (common >> h & 1) == 1)));`),
      { ul: [ "12.2 taught the operators and how to set, clear and test one bit. Here a whole integer **is** a set. It is often called a **bitmask**, or a mask." ] },
      page("Core idea"),
      { ul: [
        "Bit i is 1 when i is a member. The empty set is 0. The set { 0, 2, 3, 6 } is 1 + 4 + 8 + 64 = 77.",
        "`1 << i` is the set with the single member i. Everything else is made from it."
      ] },
      bits([["a", 77], ["b", 25], ["a & b", 77 & 25], ["a | b", 77 | 25]], "a is { 0, 2, 3, 6 } and b is { 0, 3, 4 }. & keeps what is in both, | what is in either."),
      run("core", "the work of a HashSet, with operators", C`int a = 0, b = 0;
foreach (int i in new[] { 0, 2, 3, 6 }) a |= 1 << i;             // add
foreach (int i in new[] { 0, 3, 4 }) b |= 1 << i;
Console.WriteLine($"a = {a}: {Show(a)}, b = {b}: {Show(b)}");
Console.WriteLine($"in both:       {Show(a & b)}");
Console.WriteLine($"in either:     {Show(a | b)}");
Console.WriteLine($"in a, not b:   {Show(a & ~b)}");
Console.WriteLine($"in just one:   {Show(a ^ b)}");
a &= ~(1 << 6);                                                  // remove 6
Console.WriteLine($"without 6:     {Show(a)}");
Console.WriteLine($"2 in a: {(a & 1 << 2) != 0}, 5 in a: {(a & 1 << 5) != 0}");
Console.WriteLine($"both of 0 and 3 in b: {(b & 0b1001) == 0b1001}");

static string Show(int set) => "{ " + string.Join(", ", Enumerable.Range(0, 32).Where(i => (set >> i & 1) == 1)) + " }";`),
      page("Rules"),
      { table: { head: ["You want", "HashSet", "Integer"], rows: [
        ["add i", "`s.Add(i)`", "`s |= 1 << i`"],
        ["remove i", "`s.Remove(i)`", "`s &= ~(1 << i)`"],
        ["is i in it?", "`s.Contains(i)`", "`(s & 1 << i) != 0`"],
        ["in both", "`IntersectWith`", "`a & b`"],
        ["in either", "`UnionWith`", "`a | b`"],
        ["in a, not in b", "`ExceptWith`", "`a & ~b`"],
        ["is a inside b?", "`a.IsSubsetOf(b)`", "`(a & b) == a`"],
        ["how many?", "`s.Count`", "`BitOperations.PopCount((uint)s)`"],
        ["all of 0 … n − 1", "a loop", "`(1 << n) - 1`, for n up to 31"]
      ] } },
      { ul: [
        "`BitOperations` is in the namespace `System.Numerics`. Its methods want a `uint` or a `ulong`, so write the cast.",
        "An `int` or `uint` holds members 0 to 31, and a `long` or `ulong` 0 to 63. For those begin with `1L << i` or `1UL << i`."
      ] },
      { h: "Walk the members" },
      run("walk", "only the members, from the smallest, and not one empty place", C`using System.Numerics;

string[] day = { "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun" };
uint open = 0b1101010;                                  // Tue, Thu, Sat, Sun
int turns = 0;
for (uint left = open; left != 0; left &= left - 1)     // take the lowest 1 off
{
    turns++;
    int i = BitOperations.TrailingZeroCount(left);      // how many 0s below it: its place
    Console.Write($"{day[i]} ");
}
Console.WriteLine($"in {turns} turns, {BitOperations.PopCount(open)} members");
Console.WriteLine($"last: {day[BitOperations.Log2(open)]}");`),
      { ul: [
        "`left & (left - 1)` takes away the **lowest 1**. The loop turns once for each member.",
        "`TrailingZeroCount` counts the 0s at the right end, so it gives the smallest member. `Log2` gives the largest."
      ] },
      page("Variations"),
      { h: "Every subset, by counting" },
      run("subsets", "the numbers 0 to 7 are the eight sets of three things", C`string[] things = { "tent", "rope", "map" };
int[] kg = { 4, 2, 1 };
for (int set = 0; set < 1 << things.Length; set++)
{
    int weight = 0;
    var names = new List<string>();
    for (int i = 0; i < things.Length; i++)
        if ((set >> i & 1) == 1) { weight += kg[i]; names.Add(things[i]); }
    Console.WriteLine($"{set:b3} {weight} kg {string.Join(" ", names)}".TrimEnd());
}`),
      { ul: [
        "Counting in binary visits every pattern of 0s and 1s, and each pattern is one set. No recursion, no undo.",
        "2ⁿ sets: 20 things give about a million, 30 more than a thousand million. There is no cutting here either. For that you need D3.9."
      ] },
      { h: "Every subset of a set" },
      run("submasks", "only the sets inside { 0, 2, 3 }", C`int mask = 0b1101, seen = 0;
for (int sub = mask; ; sub = (sub - 1) & mask)
{
    seen++;
    Console.Write($"{sub:b4} ");
    if (sub == 0) break;
}
Console.WriteLine($"→ {seen}");`),
      { ul: [ "Taking 1 away flips the lowest 1 and every 0 below it. `& mask` then throws out the places that are not in the set. What is left is the next smaller set inside it." ] },
      { h: "Which letters does a word use?" },
      run("letters", "one integer for each word", C`string[] words = { "dusty", "climb", "music", "worth", "zebra" };
int[] letters = words.Select(w => w.Aggregate(0, (set, c) => set | 1 << (c - 'a'))).ToArray();
for (int i = 0; i < words.Length; i++)
    for (int j = i + 1; j < words.Length; j++)
        if ((letters[i] & letters[j]) == 0) Console.WriteLine($"{words[i]} and {words[j]} share no letter");`),
      { h: "Pairs cancel" },
      run("xor", "everybody signed in and out again, but one", C`int[] log = { 17, 42, 8, 17, 23, 8, 42 };
int left = 0;
foreach (int badge in log)
{
    left ^= badge;
    Console.Write($"{left} ");
}
Console.WriteLine($"→ badge {left} is still inside");`),
      { ul: [
        "`x ^ x` is 0 and `x ^ 0` is x, and the order does not matter. So everything that comes **twice** disappears, however far apart, and what is left came an odd number of times.",
        "One variable, no dictionary. The numbers in between mean nothing."
      ] },
      { h: "The fewest people who know everything" },
      run("cover", "skills as bits in a person, people as bits in a team", C`using System.Numerics;

string[] who = { "Ada", "Ben", "Cy", "Dee" };
int[] knows = { 0b00011, 0b01110, 0b10001, 0b11100 };           // five skills
int all = (1 << 5) - 1, best = -1;
for (int team = 0; team < 1 << who.Length; team++)
{
    int known = 0;
    for (int i = 0; i < who.Length; i++)
        if ((team >> i & 1) == 1) known |= knows[i];
    if (known != all) continue;
    if (best < 0 || BitOperations.PopCount((uint)team) < BitOperations.PopCount((uint)best)) best = team;
}
Console.WriteLine(string.Join(" and ", Enumerable.Range(0, who.Length).Where(i => (best >> i & 1) == 1).Select(i => who[i])));`),
      { ul: [ "`known |= knows[i]` puts together all that one person knows, in one step. Ada and Dee would do as well: `<` keeps the first of the smallest teams that the loop meets." ] },
      page("Under the hood"),
      { h: "Why −x finds the lowest 1" },
      run("lowest", "x, its negative, and what both have", C`int x = 0b0101_1000;
Console.WriteLine($"x           {x & 0xFF:b8}");
Console.WriteLine($"~x          {~x & 0xFF:b8}");
Console.WriteLine($"-x = ~x + 1 {-x & 0xFF:b8}");
Console.WriteLine($"x & -x      {x & -x:b8}");
Console.WriteLine($"x - 1       {x - 1:b8}");
Console.WriteLine($"x & (x - 1) {x & (x - 1):b8}");`),
      { ul: [
        "A negative number is stored in **two's complement**: flip every bit and add 1 (AQA 4.5.4.3).",
        "After the flip, the 0s at the right end are 1s. Adding 1 runs through them and stops at the old lowest 1. To the left of it every bit is the opposite of x, and to the right there are only 0s. So the two numbers share **exactly one** 1.",
        "`x & -x` keeps the lowest 1. `x & (x - 1)` keeps all the others."
      ] },
      { h: "Queens again, with three integers" },
      run("queens", "columns and both diagonals as sets: the search of D3.9", C`using System.Numerics;

foreach (int n in new[] { 6, 8 })
{
    int all = (1 << n) - 1, calls = 0;
    Console.WriteLine($"{n} queens: {Place(0, 0, 0)} ways, {calls} calls");

    int Place(int cols, int left, int right)                // what is attacked in this row
    {
        calls++;
        if (cols == all) return 1;                          // a queen in every column
        int ways = 0;
        for (int free = all & ~(cols | left | right); free != 0; free &= free - 1)
        {
            int q = free & -free;                           // the lowest free square
            ways += Place(cols | q, (left | q) << 1, (right | q) >> 1);
        }
        return ways;
    }
}`),
      { ul: [
        "The same tree: 2,057 calls are the start and the 2,056 queens of D3.9. But no call looks at the queens above it any more. One line gives **all** the free squares of a row.",
        "One row further down, a diagonal has moved by one column. That is a shift.",
        "There is no undo: each call gets its own three numbers. Copying an `int` costs nothing worth counting."
      ] },
      { h: "Counting the 1s" },
      { ul: [
        "`PopCount` is a single instruction on most of today's processors, and .NET uses it where it can. Otherwise it works the number out with shifts and masks. The answer is the same.",
        "For many numbers you can fill a table: `ones[i] = ones[i >> 1] + (i & 1)`. Without its last bit, i is a smaller number whose count is known."
      ] },
      run("table", "each answer from a smaller one", C`int[] ones = new int[16];
for (int i = 1; i < ones.Length; i++) ones[i] = ones[i >> 1] + (i & 1);
Console.WriteLine(string.Join(" ", ones));`),
      page("Pitfalls"),
      { h: "PopCount wants a uint — CS1503" },
      run("pit-uint", "an int is not turned into a uint by itself", C`using System.Numerics;

int set = 0b1011;
Console.WriteLine(BitOperations.PopCount(set));`),
      "`PopCount((uint)set)`. The bits stay the same; only their reading changes.",
      { h: "The lowest member of an empty set — IndexOutOfRangeException" },
      run("pit-empty", "no 1 at all: 32 zeros", C`using System.Numerics;

string[] names = { "ann", "ben", "cy" };
uint free = 0;
Console.WriteLine(BitOperations.TrailingZeroCount(free));
Console.WriteLine(names[BitOperations.TrailingZeroCount(free)]);`),
      "Test `free != 0` first.",
      { h: "Member 35 in an int" },
      run("pit-wide", "for an int, 1 << 35 is the same as 1 << 3", C`long seats = 0;
seats |= 1 << 35;
Console.WriteLine($"seat 35 taken: {(seats >> 35 & 1) == 1}, seat 3 taken: {(seats >> 3 & 1) == 1}");
seats = 1L << 35;
Console.WriteLine($"seat 35 taken: {(seats >> 35 & 1) == 1}, seat 3 taken: {(seats >> 3 & 1) == 1}");`),
      "The left side decides the width of a shift (12.2), not the variable that receives it. Write `1L`.",
      { h: "While it is greater than 0" },
      run("pit-sign", "bit 31 is the sign: the set is negative", C`int set = 1 << 31 | 1 << 4 | 1;
int found = 0;
for (int left = set; left > 0; left &= left - 1) found++;
Console.WriteLine($"{found} members in {set}");
found = 0;
for (int left = set; left != 0; left &= left - 1) found++;
Console.WriteLine($"{found} members");`),
      "Compare with `!= 0`, or use `uint` for sets.",
      { h: "Minus is not \"take away\"" },
      run("pit-minus", "a − b borrows from the neighbours", C`int a = 0b0110, b = 0b0011;                      // { 1, 2 } without { 0, 1 }
Console.WriteLine($"a - b  = {a - b:b4}");
Console.WriteLine($"a & ~b = {a & ~b:b4}");`),
      "The two agree only when all of b is inside a.",
      page("Choosing"),
      { table: { head: ["Your set", "Use"], rows: [
        ["members 0 to 31 or 63, millions of questions", "`uint` or `ulong`"],
        ["named yes-or-no options", "a `[Flags]` enum (7.9): the same bits, with names"],
        ["numbers up to thousands, one question at a time", "`bool[]`, or `BitArray` for an eighth of the memory"],
        ["strings, large numbers, anything", "`HashSet<T>`"],
        ["every subset, up to about 20 things", "count from 0 to 2ⁿ − 1"],
        ["subsets with rules that fail early", "backtracking (D3.9), perhaps **with** bits"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 12.2 the operators and single bits; 7.9 `[Flags]`; D3.9 the search that a mask makes lighter.",
        "**Next:** D3.13 shifts a whole set of totals at once; D3.16 can keep \"who is busy in this slot\" as a mask.",
        "**In real life:** file permissions, network masks and chess programs (64 squares, one `ulong`) all hold sets this way.",
        "**AQA:** 4.5.4.1 binary numbers, 4.5.4.3 two's complement, and 4.7.3.5 AND, OR, NOT, XOR and shifts in assembly language."
      ] },
      page("Good practice"),
      { ul: [
        "Write a comment for the meaning of a bit: `// bit h: free at h o'clock`. Without it nobody can read the rest.",
        "Give the operations names when they come often: `bool Has(uint set, int i) => (set >> i & 1) == 1;`.",
        "Print with `:b8` while you look for a mistake. 77 says nothing, `01001101` does.",
        "Do not use bits to look clever. Use them when sets are small and questions are many, or when every subset is wanted."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *An hour for everybody*, *No letter in common*, *The smallest team* and *Two that came once*." ] },
      page("Quick reference"),
      run("qr", "make, ask, walk", C`using System.Numerics;

uint set = 1u << 2 | 1u << 5 | 1u << 7;
set &= ~(1u << 5);
Console.WriteLine($"{set:b8}, {BitOperations.PopCount(set)} members, 2 in it: {(set >> 2 & 1) == 1}");
for (uint left = set; left != 0; left &= left - 1)
    Console.Write($"{BitOperations.TrailingZeroCount(left)} ");
Console.WriteLine();`),
      { ul: [
        "Add `|= 1 << i`, remove `&= ~(1 << i)`, test `(s >> i & 1) == 1`.",
        "Both `&`, either `|`, a without b `a & ~b`, just one `^`.",
        "`x & -x` is the lowest 1; `x & (x - 1)` is all but the lowest.",
        "Every subset: `for (int s = 0; s < 1 << n; s++)`.",
        "`x ^ x` is 0: pairs cancel. From member 32 on: `1L`."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS1503", "`BitOperations` needs a `uint` or `ulong`", "Pitfalls"],
        ["IndexOutOfRangeException", "the place of the lowest 1 in an empty set is 32", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`int a = 0b1110, b = 0b0110;
Console.WriteLine($"{a & ~b:b4} {(a & b) == b} {(a & b) == a}");`, why: "Taking 1 and 2 out of { 1, 2, 3 } leaves 3: 1000. All of b is in a, but not all of a is in b.", concepts: ["integer-sets"] },
        { id: "p2", src: C`int x = 0b10110, steps = 0;
while (x != 0)
{
    Console.Write($"{x & -x} ");
    x &= x - 1;
    steps++;
}
Console.WriteLine($"/ {steps}");`, why: "The 1s stand for 2, 4 and 16. Each turn shows the lowest one and takes it off.", concepts: ["walk-bits"] },
        { id: "p3", src: C`int[] kg = { 5, 3, 2 };
int count = 0;
for (int set = 0; set < 1 << 3; set++)
{
    int sum = 0;
    for (int i = 0; i < 3; i++) if ((set >> i & 1) == 1) sum += kg[i];
    if (sum == 5) count++;
}
Console.WriteLine(count);`, why: "Of the eight sets, { 5 } and { 3, 2 } weigh 5.", concepts: ["every-subset"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that the loop turns once for each member, and not for each place.", src: C`uint left = 0b1000_0001;
int turns = 0;
while (left != 0)
{
    @@;
    turns++;
}
Console.WriteLine(turns);`, out: "2", answer: "left &= left - 1", concepts: ["walk-bits"] },
        { id: "f2", q: "Every number comes twice except one. Fill the gap.", src: C`int single = 0;
foreach (int n in new[] { 9, 4, 7, 4, 9 })
    single @@ n;
Console.WriteLine(single);`, out: "7", answer: "^=", concepts: ["xor-cancels"] }
      ],
      bug: [
        { id: "b1", q: "There are 3 things, so 8 sets, the empty one included. It should print 8.", src: C`int n = 3, sets = 0;
for (int set = 1; set < 2 * n; set++) sets++;
Console.WriteLine(sets);`, out: "8", fixedText: "prints 8", why: "The sets are the numbers from 0 (the empty set) to 2ⁿ − 1. The loop is for (int set = 0; set < 1 << n; set++).", concepts: ["every-subset"] },
        { id: "b2", q: "Remove member 1 from { 0, 2 }. It is not in there, so the set should stay 101.", src: C`int set = 0b101;
set ^= 1 << 1;
Console.WriteLine($"{set:b3}");`, out: "101", fixedText: "prints 101", why: "^ flips the bit, so it adds a member that was missing. To remove, write set &= ~(1 << 1).", concepts: ["integer-sets"] }
      ]
    },
    flashcards: [
      ["How does an integer hold a set of small numbers?", "Bit i is 1 when i is a member. The empty set is 0."],
      ["What is a without b, for sets held in integers?", "`a & ~b`. A minus sign would borrow from neighbouring bits."],
      ["How do you test that every member of a is in b?", "`(a & b) == a`"],
      ["What does `x & (x - 1)` give?", "x without its lowest 1. A loop over it turns once for each member."],
      ["What does `x & -x` give?", "Only the lowest 1 of x, as a number."],
      ["What does `BitOperations.TrailingZeroCount` tell you about a set?", "Its smallest member: the number of 0s below the lowest 1. For an empty `uint` set it gives 32."],
      ["How do you loop over every subset of n things?", "`for (int s = 0; s < 1 << n; s++)`: each number is one set. Good for n up to about 20."],
      ["Every number comes twice but one. How do you find it in one variable?", "XOR them all. Equal pairs cancel, in any order."],
      ["Why must you write `1L << 35`?", "The shift is done in the type of its left side. For an int, 35 counts as 3."],
      ["Why test `left != 0` and not `left > 0`?", "Bit 31 of an int is the sign, so a set with that member is negative."]
    ],
    quiz: [
      { q: "a is the set { 1, 3 }. What number holds it?", opts: ["4", "8", "10", "13"], ans: 2, why: "Member 1 is worth 2 and member 3 is worth 8, and 2 + 8 = 10." },
      { q: "Which expression is 0 exactly when two sets have no common member?", opts: ["a ^ b", "a & b", "a | b", "a & ~b"], ans: 1, why: "& keeps only the common members. ^ is 0 when the sets are equal." },
      { q: "A loop goes through every subset of 25 things. About how many turns is that?", opts: ["625", "33 thousand", "a thousand million", "34 million"], ans: 3, why: "Each thing is in or out, so there are 2²⁵ = 33,554,432 sets." },
      { q: "x is 0b101000. What is x & (x - 1)?", opts: ["0b100000", "0b001000", "0b101000", "0b100111"], ans: 0, why: "x − 1 is 100111. What it has in common with x is everything but the lowest 1." },
      { q: "You need the set of all users who are online, with ids up to ten million. What do you use?", opts: ["one ulong", "a [Flags] enum", "a HashSet or a BitArray", "every subset, by counting"], ans: 2, why: "One integer holds at most 64 members. For large ids use a collection." }
    ]
  });
  K.add({ tasks: {
    "D3.10-hour": { lesson: "D3.10", title: "An hour for everybody", tier: "core", minutes: 25, concepts: ["integer-sets", "walk-bits"],
      statement: ["The first line is how long a meeting lasts, in whole hours. Each line after it is a person and the hours at which they are free, as `ana 9 10 11 15`: free at 9 means from 9 to 10. Hours go from 0 to 23. Somebody may have no free hour at all.", "Keep each person's hours in **one integer**. Print `all free: ` and the hours at which everybody is free, or `all free: none`. Then print `start: H` with the earliest hour at which the whole meeting fits, or `start: none`. The meeting must end by midnight."],
      starter: C`int length = int.Parse(Console.ReadLine() ?? "1");
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
}
`,
      examples: [{ stdin: "2\nana 9 10 11 14 15 16\nben 10 14 15 16 20\ncy 8 10 13 14 15", out: "all free: 10 14 15\nstart: 14" }],
      hidden: [{ stdin: "1\nana 9 10\nben 11", out: "all free: none\nstart: none" }, { stdin: "3\nana 21 22 23 0 1", out: "all free: 0 1 21 22 23\nstart: 21" }, { stdin: "2\nana 22 23 0 5 7\nben 0 23 5 7", out: "all free: 0 5 7 23\nstart: none" }, { stdin: "1\nana 5\nben", out: "all free: none\nstart: none" }],
      rules: [uses(/<<|>>/, "Hold the hours as bits: 1 << hour.")],
      hints: ["common begins as all 24 hours: (1 << 24) - 1. For each person build their hours with |= 1 << h, and then common &= hours.", "common & (common >> 1) has bit h exactly when h and h + 1 are both free. Do that length - 1 times.", "BitOperations.TrailingZeroCount gives the smallest member. Ask first whether there is one."],
      answer: C`int length = int.Parse(Console.ReadLine() ?? "1");
int common = (1 << 24) - 1;                          // bit h: everybody is free at h
while (Console.ReadLine() is string line && line != "")
{
    int hours = 0;
    foreach (string h in line.Split(' ').Skip(1)) hours |= 1 << int.Parse(h);
    common &= hours;
}

int starts = common;                                 // bit h: free from h for the whole meeting
for (int k = 1; k < length; k++) starts &= common >> k;
Console.WriteLine($"all free: {(common == 0 ? "none" : string.Join(" ", Enumerable.Range(0, 24).Where(h => (common >> h & 1) == 1)))}");
Console.WriteLine($"start: {(starts == 0 ? "none" : System.Numerics.BitOperations.TrailingZeroCount(starts))}");` },
    "D3.10-letters": { lesson: "D3.10", title: "No letter in common", tier: "core", minutes: 25, concepts: ["integer-sets"],
      statement: ["`words` holds words of small letters. Set `pairs` to the number of pairs of words that share **no letter**, and `longest` to the most letters that such a pair has together (0 if there is no pair). Two places in the list make a pair even if both hold the same word.", "The hidden case has 1,100 words and so 604,450 pairs. So keep the letters of each word in **one integer**, made once: then a pair costs a single `&`."],
      starter: C`string[] words = Read();
int pairs = 0, longest = 0;

// your code here

Console.WriteLine($"{pairs} pairs, longest {longest}");

/* words on one line; or: made WORDS SEED */
static string[] Read()
{
    string[] p = (Console.ReadLine() ?? "").Split(' ');
    if (p[0] != "made") return p;
    int n = int.Parse(p[1]), seed = int.Parse(p[2]);
    int[] length = Made(n, seed, 3, 30), letter = Made(30 * n, seed + 1, 0, 25), kinds = Made(n, seed + 2, 1, 7);
    return Enumerable.Range(0, n)
        .Select(i => string.Concat(Enumerable.Range(30 * i, length[i]).Select(k => (char)('a' + (letter[30 * i + letter[k] % kinds[i]] + i) % 26))))
        .ToArray();
}
` + GEN,
      examples: [{ stdin: "dusty climb music worth zebra", out: "5 pairs, longest 10" }],
      hidden: [{ stdin: "aa aa b", out: "2 pairs, longest 3" }, { stdin: "one", out: "0 pairs, longest 0" }, { stdin: "abc cde eab", out: "0 pairs, longest 0" }, { stdin: "made 1100 21", out: "380821 pairs, longest 60" }],
      rules: [uses(/<</, "Hold the letters of a word as bits: 1 << (c - 'a')."), uses(/[^&]&[^&]/, "Compare two words with one &.", "and")],
      hints: ["Before the double loop, make one integer for each word: bit 0 for a, bit 1 for b, and so on.", "int set = 0; foreach (char c in word) set |= 1 << (c - 'a');", "Two words share nothing when (sets[i] & sets[j]) == 0. Only then look at the lengths."],
      answer: C`string[] words = Read();
int pairs = 0, longest = 0;

int[] sets = words.Select(w => w.Aggregate(0, (set, c) => set | 1 << (c - 'a'))).ToArray();
for (int i = 0; i < words.Length; i++)
    for (int j = i + 1; j < words.Length; j++)
        if ((sets[i] & sets[j]) == 0)
        {
            pairs++;
            longest = Math.Max(longest, words[i].Length + words[j].Length);
        }

Console.WriteLine($"{pairs} pairs, longest {longest}");

static string[] Read()
{
    string[] p = (Console.ReadLine() ?? "").Split(' ');
    if (p[0] != "made") return p;
    int n = int.Parse(p[1]), seed = int.Parse(p[2]);
    int[] length = Made(n, seed, 3, 30), letter = Made(30 * n, seed + 1, 0, 25), kinds = Made(n, seed + 2, 1, 7);
    return Enumerable.Range(0, n)
        .Select(i => string.Concat(Enumerable.Range(30 * i, length[i]).Select(k => (char)('a' + (letter[30 * i + letter[k] % kinds[i]] + i) % 26))))
        .ToArray();
}
` + GEN },
    "D3.10-team": { lesson: "D3.10", title: "The smallest team", tier: "core", minutes: 30, concepts: ["every-subset", "integer-sets"],
      statement: ["The first line names the skills a project needs, separated by spaces, at most 20. Each line after it is a person and their skills, `ada sql css`; a person may also have skills the project does not need. There are at most 14 people.", "Find the smallest teams that have every skill between them. Print `teams of N`, and then each such team on a line: its names in the order of the input, separated by spaces. Sort the lines with `StringComparer.Ordinal`. If even all together lack a skill, print `not possible`."],
      starter: C`string[] skills = (Console.ReadLine() ?? "").Split(' ');
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
}
`,
      examples: [{ stdin: "sql css test design\nada sql css\nben css test design\ncy sql design\ndee test", out: "teams of 2\nada ben\nben cy" }],
      hidden: [{ stdin: "sql\nada css\nben", out: "not possible" }, { stdin: "sql css\nzoe sql css\nada css sql java\nmax sql", out: "teams of 1\nada\nzoe" }, { stdin: "a b c\nx a\ny b\nz c", out: "teams of 3\nx y z" }, { stdin: "a b c d e f\np1 a b\np2 c d\np3 e f\np4 a c e\np5 b d f\np6 a\np7 f\np8 b c\np9 d e", out: "teams of 2\np4 p5" }],
      rules: [],
      hints: ["Each person becomes an integer: bit k is 1 when they have skills[k]. Array.IndexOf gives k, or -1 for a skill that is not needed.", "For each team from 0 to (1 << people) - 1: join with | the skills of its members, and compare with (1 << skills.Length) - 1.", "PopCount is the size of a team. A smaller size than the best so far: empty the list and begin again. The same size: add the line."],
      answer: C`using System.Numerics;

string[] skills = (Console.ReadLine() ?? "").Split(' ');
var names = new List<string>();
var knows = new List<int>();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    int set = 0;
    foreach (string s in p.Skip(1))
        if (Array.IndexOf(skills, s) is int k and >= 0) set |= 1 << k;
    names.Add(p[0]);
    knows.Add(set);
}

int all = (1 << skills.Length) - 1, smallest = int.MaxValue;
var teams = new List<string>();
for (int team = 0; team < 1 << names.Count; team++)
{
    int size = BitOperations.PopCount((uint)team);
    if (size > smallest) continue;
    int known = 0;
    for (int left = team; left != 0; left &= left - 1) known |= knows[BitOperations.TrailingZeroCount(left)];
    if (known != all) continue;
    if (size < smallest) { smallest = size; teams.Clear(); }
    teams.Add(string.Join(" ", names.Where((_, i) => (team >> i & 1) == 1)));
}
Console.WriteLine(teams.Count == 0 ? "not possible" : $"teams of {smallest}");
foreach (string t in teams.Order(StringComparer.Ordinal)) Console.WriteLine(t);` },
    "D3.10-two": { lesson: "D3.10", title: "Two that came once", tier: "stretch", minutes: 30, concepts: ["xor-cancels", "walk-bits"],
      statement: ["Whole numbers, one a line; some are negative. Every number comes exactly **twice**, except two different numbers that come once each. Print those two, the smaller first, separated by a space.", "Imagine that the list is far too long to keep all its **different** numbers in memory: use no `HashSet`, no `Dictionary`, no sorting, no `GroupBy`, and no searching the list for a number. An array of the input to go through twice is allowed."],
      starter: C`var numbers = new List<int>();
while (Console.ReadLine() is string line && line != "") numbers.Add(int.Parse(line));
`,
      examples: [{ stdin: "5\n12\n9\n5\n7\n9", out: "7 12" }],
      hidden: [{ stdin: "-3\n8", out: "-3 8" }, { stdin: "0\n6\n6\n1000000", out: "0 1000000" }, { stdin: "-1\n-2\n-2\n4\n4\n-9", out: "-9 -1" }, { stdin: "-2147483648\n7\n0\n7", out: "-2147483648 0" }],
      rules: [noUse(/HashSet|Dictionary|GroupBy|OrderBy|\.Order\(|\.Sort\(|\.Distinct|\.Count\(|CountBy|\.Except|IndexOf|Contains|\.Remove/, "No sets, no dictionaries, no sorting and no searching: XOR is enough."), uses(/\^/, "Let the pairs cancel with ^.", "xor")],
      hints: ["XOR everything. The pairs cancel, and you are left with a ^ b. It is not 0, because a and b differ.", "Any 1 in a ^ b is a place where a and b differ. Take the lowest: bit = both & -both.", "Go through the numbers again, and XOR only those that have this bit. Each pair falls on one side together, and so do a and b, but on different sides. That gives a, and b is both ^ a."],
      answer: C`var numbers = new List<int>();
while (Console.ReadLine() is string line && line != "") numbers.Add(int.Parse(line));

int both = 0;
foreach (int n in numbers) both ^= n;          // a ^ b: the pairs are gone
int bit = both & -both;                        // one place where a and b differ
int a = 0;
foreach (int n in numbers)
    if ((n & bit) != 0) a ^= n;                // only one of the two is on this side
int b = both ^ a;
Console.WriteLine($"{Math.Min(a, b)} {Math.Max(a, b)}");` }
  }, cards: {
    "uD310-sets": { title: "Which members are left?", lesson: "D3.10", concepts: ["integer-sets"], kind: "predict",
      vary: function (r, n) {
        var a = 1 + r(63), b = 1 + r(63), op = pick(r, ["a & b", "a | b", "a & ~b", "a ^ b", "b & ~a"]);
        var bin = function (x) { return "0b" + ("00000" + x.toString(2)).slice(-6); };
        return { prompt: "What does this print?", label: op + " for " + bin(a) + " and " + bin(b), params: [],
          src: "int a = " + bin(a) + ", b = " + bin(b) + ";\nint set = " + op + ";\nvar members = Enumerable.Range(0, 6).Where(i => (set >> i & 1) == 1);\nConsole.WriteLine($\"{set:b6}: {string.Join(\" \", members)}\");",
          hint: "Write one number under the other. Member 0 is on the far right." };
      } },
    "uD310-walk": { title: "Only the members", lesson: "D3.10", concepts: ["walk-bits"], kind: "write",
      vary: function (r, n) {
        var ask = pick(r, [["the members from the smallest up, separated by spaces, or `none` for 0", "list"], ["the sum of the members (0 for the empty set)", "sum"], ["how many members there are, a space, and the smallest one, or just `0` for the empty set", "count"]]), v = pick(r, ["set", "mask", "bits"]);
        var f = function (x) { var m = []; for (var i = 0; i < 32; i++) if (Math.floor(x / Math.pow(2, i)) % 2) m.push(i); return ask[1] === "list" ? (m.length ? m.join(" ") : "none") : ask[1] === "sum" ? String(m.reduce(function (a, b) { return a + b; }, 0)) : (m.length ? m.length + " " + m[0] : "0"); };
        var head = "using System.Numerics;\n\nuint " + v + " = uint.Parse(Console.ReadLine() ?? \"0\");\n";
        var body = { list: "var members = new List<int>();\nfor (uint left = " + v + "; left != 0; left &= left - 1)\n    members.Add(BitOperations.TrailingZeroCount(left));\nConsole.WriteLine(members.Count == 0 ? \"none\" : string.Join(\" \", members));", sum: "int sum = 0;\nfor (uint left = " + v + "; left != 0; left &= left - 1)\n    sum += BitOperations.TrailingZeroCount(left);\nConsole.WriteLine(sum);", count: "int count = 0;\nfor (uint left = " + v + "; left != 0; left &= left - 1) count++;\nConsole.WriteLine(count == 0 ? \"0\" : $\"{count} {BitOperations.TrailingZeroCount(" + v + ")}\");" }[ask[1]];
        var xs = [1 + r(1000), 1000 + r(1000000), 0, 2147483648 + r(500)];
        return { prompt: "The number read is a set: bit i is 1 when i is a member. Print " + ask[0] + ". Walk with a loop that turns **once for each member**, by taking off the lowest 1.",
          label: v + ": " + ask[1], params: [v, ask[1]],
          starter: head,
          cases: xs.map(function (x) { return { stdin: String(x), out: f(x) }; }),
          rules: [{ id: "lowest", test: function (s) { return /-\s*1\)?|&\s*-|&\s*\(?~|\^=/.test(s); }, msg: "Take off the lowest 1: left &= left - 1." }],
          hint: "left &= left - 1 removes the lowest 1. TrailingZeroCount(left) is its place.",
          answer: head + body };
      } },
    "uD310-subsets": { title: "Count the sets", lesson: "D3.10", concepts: ["every-subset"], kind: "write",
      vary: function (r, n) {
        var q = pick(r, [["add up to **exactly** the target", "sum == target", function (s, t) { return s === t; }], ["add up to **at most** the target", "sum <= target", function (s, t) { return s <= t; }], ["add up to **more than** the target", "sum > target", function (s, t) { return s > t; }]]), what = pick(r, ["weights", "prices", "scores"]);
        var f = function (xs, t) { var k = 0; for (var s = 0; s < 1 << xs.length; s++) { var sum = 0; for (var i = 0; i < xs.length; i++) if (s >> i & 1) sum += xs[i]; if (q[2](sum, t)) k++; } return String(k); };
        var xs = []; for (var i = 0; i < 6; i++) xs.push(1 + r(12)); var t = 8 + r(14);
        var head = "int[] " + what + " = (Console.ReadLine() ?? \"\").Split(' ').Select(int.Parse).ToArray();\nint target = int.Parse(Console.ReadLine() ?? \"0\");\n";
        return { prompt: "The first line gives some " + what + ", the second a target. Of all the sets you can choose, the **empty** one included, how many " + q[0] + "? Go through the sets as the numbers from 0 to 2ⁿ − 1.",
          label: what + " " + q[1], params: [what, q[1]],
          starter: head,
          cases: [{ stdin: xs.join(" ") + "\n" + t, out: f(xs, t) }, { stdin: "3\n0", out: f([3], 0) }, { stdin: "2 2 2 4\n4", out: f([2, 2, 2, 4], 4) }],
          rules: [{ id: "count", test: function (s) { return /<<|Pow\(/.test(s); }, msg: "Count from 0 to 1 << n." }],
          hint: "for (int set = 0; set < 1 << n; set++), and inside it one loop over the bits.",
          answer: head + "int count = 0;\nfor (int set = 0; set < 1 << " + what + ".Length; set++)\n{\n    int sum = 0;\n    for (int i = 0; i < " + what + ".Length; i++)\n        if ((set >> i & 1) == 1) sum += " + what + "[i];\n    if (" + q[1] + ") count++;\n}\nConsole.WriteLine(count);" };
      } },
    "uD310-xor": { title: "What is left over?", lesson: "D3.10", concepts: ["xor-cancels"], kind: "predict",
      vary: function (r, n) {
        var pool = shuffled(r, [3, 5, 6, 9, 10, 12, 17, 20, 24, 33]), pairs = pool.slice(0, 3), one = pool[3], thrice = r(2) === 0, list = pairs.concat(pairs);
        list.push(one); if (thrice) { list.push(one); list.push(one); }
        list = shuffled(r, list);
        return { prompt: "What does this print?", label: "^ over " + list.join(" "), params: [],
          src: "int x = 0;\nforeach (int n in new[] { " + list.join(", ") + " }) x ^= n;\nConsole.WriteLine($\"{x} {x ^ " + one + "}\");",
          hint: "Cross out equal numbers in pairs. The order does not matter." };
      } }
  } });
})();

/* Kurenai OS — data/content/code-d3c.js
   Code · deepening module D3, Algorithms and problem solving · Part C ·
   Dynamic programming and text, D3.11–D3.16 (docs/code-plan.md §3.2), in
   the app on the FULL runtime (where: "sandbox", invariant 105).

   Dynamic programming from the repeated call to the table (D3.11), over two
   sequences (D3.12) and under a limit (D3.13); searching text (D3.14); the
   interview ladder (D3.15) and the module's project, a timetable solver,
   as three tasks (D3.16). Work is shown by counting steps, never by a
   clock. Sources are String.raw templates, so C# reads as C#; every program
   agrees with .NET (tools/cs_diff.mjs).                                   */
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
  function times(s, n) { return new Array(n + 1).join(s); }

  /* ================================================================
     D3.11 From recursion to a table
     ================================================================ */
  /* the calls behind Best(n): a call seen before is grey and dashed */
  function callFig(n) {
    var items = [], seen = {}, col = 0, id = 0;
    function place(i, d) {
      var again = !!seen[i], name = "c" + (++id);
      seen[i] = true;
      var kids = [i - 1, i - 2].filter(function (k) { return k > 0; }).map(function (k) { return place(k, d + 1); });
      var x = kids.length ? (kids[0].x + kids[kids.length - 1].x) / 2 : 34 + 92 * col++;
      items.push({ node: name, t: "Best(" + i + ")", at: [x, 24 + d * 54], shape: "pill", w: 66, h: 28, c: again ? "muted" : "good", dash: again ? "4 4" : null });
      kids.forEach(function (k) { items.push({ edge: [name, k.name], c: k.again ? "muted" : "good", dash: k.again ? "4 4" : null }); });
      return { x: x, name: name, again: again };
    }
    place(n, 0);
    return { fig: { items: items, cap: "The calls behind Best(" + n + "); calls with 0 or less are left out. Green: worked out for the first time. Grey and dashed: the same question, worked out again." } };
  }
  K.add({ concepts: {
    "dp-repeats": { name: "Repeated subproblems", lesson: "D3.11", about: "the same smaller question, asked again and again" },
    "dp-recurrence": { name: "State and recurrence", lesson: "D3.11", about: "what one cell means, and how it is built from smaller cells" },
    "dp-table": { name: "Filling a table from the bottom", lesson: "D3.11", about: "base cases first, then every cell after the ones it reads" },
    "dp-rebuild": { name: "Rebuilding the choices", lesson: "D3.11", about: "walk back from the answer to see what was chosen" }
  } });
  lesson("D3.11", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "You are offered a shift every evening for a week, each with its own pay. You may not work two evenings in a row. What is the most you can earn?",
        "Taking the best-paid evening first can go wrong. Trying every choice is right, but the number of choices grows very fast.",
        "**Dynamic programming** (DP) keeps the honest search and drops its waste: each smaller question is answered **once**, and the answer is written down.",
        "12.6 did this for Fibonacci with a dictionary. Here you learn to find the smaller questions yourself, and then to do without the recursion."
      ] },
      page("Core idea"),
      { h: "Step 1: a slow answer that is right" },
      run("slow", "leave an evening out, or take it and skip the one before", C`int[] pay = { 6, 9, 7, 2, 8 };
int calls = 0;
Console.WriteLine($"best {Best(pay.Length)} in {calls} calls");

pay = new int[20];
calls = 0;
Best(pay.Length);
Console.WriteLine($"20 evenings: {calls} calls");

int Best(int i)   // the most you can earn from the first i evenings
{
    calls++;
    if (i <= 0) return 0;
    int leave = Best(i - 1);
    int take = Best(i - 2) + pay[i - 1];
    return Math.Max(leave, take);
}`),
      { ul: [
        "The sentence in the comment does the real work: **`Best(i)` is the most you can earn from the first i evenings.** Everything else follows from it.",
        "For evening i there are two choices. Leave it: the answer is `Best(i - 1)`. Take it: evening i − 1 is out, so it is `Best(i - 2)` plus the pay.",
        "9 + 8 = 17 looks good, but 6 + 7 + 8 = 21 is better."
      ] },
      { h: "Step 2: see the waste" },
      callFig(5),
      run("asked", "how often is each question worked out?", C`int[] pay = { 6, 9, 7, 2, 8 };
int[] asked = new int[pay.Length + 1];
Best(pay.Length);
for (int i = pay.Length; i >= 1; i--) Console.WriteLine($"Best({i}): {asked[i]}");

int Best(int i)
{
    if (i <= 0) return 0;
    asked[i]++;
    return Math.Max(Best(i - 1), Best(i - 2) + pay[i - 1]);
}`),
      { ul: [ "There are only **five** different questions. The recursion keeps asking the small ones again. These are **repeated subproblems**, and they are the sign that DP will help." ] },
      { h: "Step 3: remember the answers" },
      run("memo", "top-down: the same recursion, with a notebook", C`int[] pay = { 6, 9, 7, 2, 8 };
int?[] memo = new int?[pay.Length + 1];
int worked = 0;
Console.WriteLine($"best {Best(pay.Length)}, {worked} worked out");

int Best(int i)
{
    if (i <= 0) return 0;
    if (memo[i] is int known) return known;
    worked++;
    int answer = Math.Max(Best(i - 1), Best(i - 2) + pay[i - 1]);
    memo[i] = answer;
    return answer;
}`),
      { ul: [
        "This is **memoisation**, or **top-down** DP. The recursion stays as it was. Two lines are new: look the answer up first, and store it before you return.",
        "The questions are 1, 2, 3 …, so an array is enough. `int?` lets `null` mean \"not worked out yet\"."
      ] },
      { h: "Step 4: fill a table" },
      run("table", "bottom-up: the small answers first, no recursion", C`int[] pay = { 6, 9, 7, 2, 8 };
int[] best = new int[pay.Length + 1];   // best[i]: the most from the first i evenings
best[1] = pay[0];
for (int i = 2; i <= pay.Length; i++)
    best[i] = Math.Max(best[i - 1], best[i - 2] + pay[i - 1]);

Console.WriteLine("evening  0  1  2  3  4  5");
Console.WriteLine("best   " + string.Concat(best.Select(b => $"{b,3}")));`),
      { ul: [
        "`best[i]` has the same meaning as `Best(i)`. The loop goes upwards, so the two cells on the left are always ready.",
        "This is **bottom-up** DP. Read the last cell: 21.",
        "The name is no help. \"Programming\" here is an old word for planning."
      ] },

      page("Rules"),
      { h: "Five things to settle before you code" },
      { table: { head: ["Settle", "For the shifts"], rows: [
        ["**State**: what does one cell mean? Say it in a full sentence.", "`best[i]` is the most you can earn from the first i evenings"],
        ["**Recurrence**: how does a cell come from smaller cells?", "`best[i] = max(best[i-1], best[i-2] + pay of i)`"],
        ["**Base cases**: which cells need no rule?", "`best[0] = 0`, `best[1]` is the first pay"],
        ["**Order**: which cells must be ready first?", "i − 1 and i − 2, so go upwards"],
        ["**Answer**: where is it?", "in `best[n]`, the last cell"]
      ] } },
      { h: "When it works" },
      { ul: [
        "**The subproblems repeat.** If every smaller question is different, there is nothing to remember. Merge sort (12.5) is like that.",
        "**The best whole is made of best parts.** Once you take evening i, all that matters about the earlier ones is the most you can earn there. This is called **optimal substructure**.",
        "**The state holds everything that matters.** If the next choice depends on something the state does not say, the state is too small."
      ] },
      { h: "The cost" },
      "**Cost = number of states × work for one state.**",
      run("cost", "the work of the search and of the table, side by side", C`foreach (int n in new[] { 5, 10, 20, 30 })
{
    long search = CallsFor(n);
    Console.WriteLine($"{n,2} evenings: search {search,9:N0} calls, table {n,2} cells");
}

// the calls Best(n) makes: itself, plus those of n - 1 and n - 2
static long CallsFor(int n)
{
    long one = 1, two = 1;
    for (int i = 1; i <= n; i++) (two, one) = (one, 1 + one + two);
    return one;
}`),
      { ul: [
        "n states with two reads each: O(n). The search is O(1.62ⁿ): ten more evenings make it over a hundred times longer.",
        "`CallsFor` is bottom-up itself. It would be silly to count four million calls by making them."
      ] },
      { h: "One skeleton, three questions" },
      { table: { head: ["The question", "Join the choices with", "A base cell holds"], rows: [
        ["What is the **best** …?", "`Math.Max` or `Math.Min`", "0, or \"impossible\""],
        ["**How many** ways …?", "`+`", "1: one way to do nothing"],
        ["Is it **possible** …?", "`||`", "`true`"]
      ] } },

      page("Variations"),
      { h: "Which evenings? Walk back" },
      run("rebuild", "ask at each cell where its value came from", C`int[] pay = { 6, 9, 7, 2, 8 };
int[] best = new int[pay.Length + 1];
best[1] = pay[0];
for (int i = 2; i <= pay.Length; i++)
    best[i] = Math.Max(best[i - 1], best[i - 2] + pay[i - 1]);

var chosen = new List<int>();
int at = pay.Length;
while (at > 0)
{
    if (best[at] == best[at - 1]) at--;    // it was left out
    else { chosen.Add(at); at -= 2; }      // it was taken
}
chosen.Reverse();
Console.WriteLine($"evenings {string.Join(", ", chosen)} for {best[^1]}");`),
      { ul: [
        "The table says **how much**. The walk back says **which**. It repeats each decision, from the last cell to the first.",
        "The choices come out backwards, so reverse them at the end.",
        "Two answers may be equally good. The order of your tests decides which one you get: this one prefers to leave an evening out."
      ] },
      { h: "Keep only what you still read" },
      run("two", "the whole table is not needed for the total", C`int[] pay = { 6, 9, 7, 2, 8 };
int before = 0, last = 0;    // best[i - 2] and best[i - 1]
foreach (int p in pay)
    (before, last) = (last, Math.Max(last, before + p));
Console.WriteLine(last);`),
      { ul: [ "The memory falls from O(n) to O(1). The price: without the table you can no longer walk back." ] },
      { h: "A table with two directions" },
      run("grid", "the cheapest way from the top left to the bottom right, moving right or down", C`int[,] toll =
{
    { 1, 3, 1, 5 },
    { 2, 8, 1, 1 },
    { 4, 2, 6, 1 }
};
int rows = toll.GetLength(0), cols = toll.GetLength(1);
int[,] cost = new int[rows, cols];    // cost[r, c]: the cheapest way to reach that square
for (int r = 0; r < rows; r++)
{
    for (int c = 0; c < cols; c++)
    {
        int reach = (r, c) switch
        {
            (0, 0) => 0,
            (0, _) => cost[r, c - 1],
            (_, 0) => cost[r - 1, c],
            _ => Math.Min(cost[r - 1, c], cost[r, c - 1])
        };
        cost[r, c] = reach + toll[r, c];
        Console.Write($"{cost[r, c],3}");
    }
    Console.WriteLine();
}`),
      { ul: [
        "The state has two parts, a row and a column. Each square is reached from above or from the left.",
        "Row by row, left to right: both neighbours are ready when a square needs them.",
        "Dijkstra (12.13) finds this too. The table is simpler, because you can never come back to a square."
      ] },
      { h: "The best that ends here" },
      run("rising", "the longest run of rising marks, not necessarily next to each other", C`int[] marks = { 4, 1, 6, 2, 5, 8, 3 };
int[] length = new int[marks.Length];   // length[i]: the longest rising choice that ENDS with marks[i]
for (int i = 0; i < marks.Length; i++)
{
    length[i] = 1;
    for (int j = 0; j < i; j++)
        if (marks[j] < marks[i]) length[i] = Math.Max(length[i], length[j] + 1);
}
Console.WriteLine("marks  " + string.Join(" ", marks));
Console.WriteLine("length " + string.Join(" ", length));
Console.WriteLine($"longest {length.Max()}");`),
      { ul: [
        "\"The longest among the first i\" is too weak: to add a mark you must know what the last one was. \"**Ends with** mark i\" says it.",
        "So the answer is the **largest** cell, not the last one.",
        "n states with up to n reads each: O(n²)."
      ] },
      { h: "When the state is too small, add to it" },
      run("limit", "two evenings in a row are allowed now, three are not", C`int[] pay = { 6, 9, 7, 2, 8 };
// best[run]: the most so far, with the last run evenings all worked
int[] best = { 0, int.MinValue / 2, int.MinValue / 2 };
foreach (int p in pay)
{
    best = [best.Max(), best[0] + p, best[1] + p];
    Console.WriteLine($"rested {Show(best[0])}   one {Show(best[1])}   two {Show(best[2])}");
}
Console.WriteLine(best.Max());

static string Show(int value) => value < 0 ? " -" : $"{value,2}";`),
      { ul: [
        "\"The first i evenings\" no longer says enough: may you work tomorrow? That depends on how many evenings you have **just** worked. So that number joins the state.",
        "`int.MinValue / 2` stands for \"impossible\". Half, so that adding to it cannot wrap round."
      ] },

      page("Under the hood"),
      { h: "Top-down visits only what it needs" },
      run("visits", "climbing 60 with steps of 12, 18 and 30", C`int[] sizes = { 12, 18, 30 };
var memo = new Dictionary<int, long>();
long top = Ways(60);

long[] ways = new long[61];
ways[0] = 1;
for (int i = 1; i <= 60; i++)
    foreach (int s in sizes)
        if (i >= s) ways[i] += ways[i - s];

Console.WriteLine($"top-down  {top} ways, {memo.Count} answers kept");
Console.WriteLine($"bottom-up {ways[60]} ways, {ways.Length} cells filled");

long Ways(int n)
{
    if (n == 0) return 1;
    if (n < 0) return 0;
    if (memo.TryGetValue(n, out long known)) return known;
    long total = 0;
    foreach (int s in sizes) total += Ways(n - s);
    return memo[n] = total;
}`),
      { ul: [
        "Most cells of the table can never be reached. The recursion never goes there.",
        "Usually nearly all states are needed. Then the table wins: an array read is cheaper than a call and a dictionary look-up.",
        "The recursion also goes n calls **deep** before it stores anything. For a large n that overflows the stack (12.6), and that error cannot be caught. A loop has no such limit."
      ] },

      page("Pitfalls"),
      { h: "Half a fix for overflow — CS0266" },
      run("pit-long", "the table is long, and one variable is still int", C`long[] ways = new long[51];
ways[0] = ways[1] = 1;
for (int i = 2; i <= 50; i++)
{
    int sum = ways[i - 1] + ways[i - 2];
    ways[i] = sum;
}
Console.WriteLine(ways[50]);`),
      "Counts grow as fast as the slow search did. With `int` everywhere it compiles, and wraps to a wrong number in silence. Use `long` from the first cell to the last variable.",
      { h: "Reading before the first cell — IndexOutOfRangeException" },
      run("pit-base", "the rule is used where only a base case will do", C`int[] pay = { 6, 9, 7 };
int[] best = new int[pay.Length + 1];
for (int i = 1; i <= pay.Length; i++)
    best[i] = Math.Max(best[i - 1], best[i - 2] + pay[i - 1]);
Console.WriteLine(best[^1]);`),
      "At i = 1 the rule reads `best[-1]`. Every index the rule reaches back to needs a base case or a test.",
      { h: "0 used for \"not worked out yet\"" },
      run("pit-zero", "right answer, and the memo never helps", C`int[] pay = new int[18];    // the club pays nothing this month
int[] memo = new int[pay.Length + 1];
int worked = 0;
Console.WriteLine($"best {Best(pay.Length)}, {worked} worked out");

int Best(int i)
{
    if (i <= 0) return 0;
    if (memo[i] != 0) return memo[i];
    worked++;
    return memo[i] = Math.Max(Best(i - 1), Best(i - 2) + pay[i - 1]);
}`),
      "0 is a real answer here, so it looks as if nothing was stored. Mark an empty cell with a value that cannot be an answer: `null`, or −1.",
      { h: "Cells filled in the wrong order" },
      run("pit-order", "from the top down, the cells on the left are still 0", C`int[] pay = { 6, 9, 7, 2, 8 };
int[] best = new int[pay.Length + 1];
best[1] = pay[0];
for (int i = pay.Length; i >= 2; i--)
    best[i] = Math.Max(best[i - 1], best[i - 2] + pay[i - 1]);
Console.WriteLine(string.Join(" ", best));`),
      "Nothing throws: an unfilled cell holds 0 and looks like an answer. Ask of every read: was that cell written before this line?",

      page("Choosing"),
      { table: { head: ["Use", "When"], rows: [
        ["plain recursion", "the subproblems do not repeat, or n is tiny. It is also your first draft, and your check"],
        ["a memo (top-down)", "the order is hard to see, or few of the states are reached"],
        ["a table (bottom-up)", "most states are needed, n is large, or you want to save memory"],
        ["a greedy rule (D3.8)", "you can **prove** that the best next step is never a mistake"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 12.6 stack frames and memoisation; D3.8 greedy, and when it fails; D3.9 the search that DP speeds up.",
        "**Next:** D3.12 tables over two texts; D3.13 tables under a limit.",
        "**AQA:** 4.1.1.16 recursive techniques: base case, general case, and what repeated calls cost."
      ] },
      page("Good practice"),
      { ul: [
        "Write the state's sentence as a comment beside the table. If you cannot write it, you are not ready to code.",
        "Keep the slow recursion as a check: run both on a hundred small inputs and compare.",
        "Print the table for a small case, and fill three cells by hand first.",
        "First make it right with the full table. Save memory after that, and only if it matters."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Steps that are broken*, *Two evenings off* and *Words without spaces*." ] },
      page("Quick reference"),
      run("qr", "state, base, rule, order, answer", C`int[] pay = { 3, 10, 4, 5 };
int[] best = new int[pay.Length + 1];                // state: the most from the first i
best[1] = pay[0];                                    // base cases (best[0] is 0)
for (int i = 2; i <= pay.Length; i++)                // order: small to large
    best[i] = Math.Max(best[i - 1],                  // rule: leave i …
                       best[i - 2] + pay[i - 1]);    // … or take it
Console.WriteLine(best[^1]);                         // answer: the last cell`),
      { ul: [
        "The sign: the slow recursion asks the same question again.",
        "Cost = states × work for one state.",
        "Best: `Max` or `Min`. How many: `+`. Possible: `||`.",
        "Which choices? Walk back from the answer."
      ] },
      { table: { head: ["Problem", "Means", "Page"], rows: [
        ["CS0266", "a `long` put into an `int`", "Pitfalls"],
        ["IndexOutOfRangeException", "a base case is missing", "Pitfalls"],
        ["still slow with a memo", "never stored, or 0 taken for \"empty\"", "Pitfalls"],
        ["StackOverflowException", "top-down with a large n: use a table", "Under the hood"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`int calls = 0;
int?[] memo = new int?[7];
F(6);
Console.WriteLine(calls);

int F(int n)
{
    calls++;
    if (n < 2) return 1;
    if (memo[n] is int known) return known;
    int answer = F(n - 1) + F(n - 2);
    memo[n] = answer;
    return answer;
}`, why: "F(2) to F(6) are each worked out once and make two calls: 5 × 2, plus the first call, is 11.", concepts: ["dp-repeats"] },
        { id: "p2", src: C`int[] xs = { 3, 1, 4, 2, 5 };
int[] length = new int[xs.Length];
for (int i = 0; i < xs.Length; i++)
{
    length[i] = 1;
    for (int j = 0; j < i; j++)
        if (xs[j] < xs[i]) length[i] = Math.Max(length[i], length[j] + 1);
}
Console.WriteLine(string.Join(" ", length));`, why: "Each cell is one more than the best cell before it that holds a smaller number: 5 can follow 3 4, 1 4 or 1 2.", concepts: ["dp-table", "dp-recurrence"] },
        { id: "p3", src: C`int[] pay = { 5, 6, 5 };
int[] best = { 0, 5, 6, 10 };
int at = 3;
while (at > 0)
{
    if (best[at] == best[at - 1]) at--;
    else { Console.Write($"{at} "); at -= 2; }
}
Console.WriteLine();`, why: "best[3] differs from best[2], so evening 3 was taken; the walk jumps to 1, where 5 differs from 0, so evening 1 was taken too.", concepts: ["dp-rebuild"] }
      ],
      fill: [
        { id: "f1", q: "ways[i] is the number of ways to climb i steps, 1 or 2 at a time. Fill the gap with the rule.", src: C`long[] ways = new long[11];
ways[0] = ways[1] = 1;
for (int i = 2; i <= 10; i++) ways[i] = @@;
Console.WriteLine(ways[10]);`, out: "89", answer: "ways[i - 1] + ways[i - 2]", concepts: ["dp-recurrence"] },
        { id: "f2", q: "can[i] says whether i pence can be paid with 4p and 7p stamps. Fill the gap with the base cell's value.", src: C`bool[] can = new bool[19];
can[0] = @@;
for (int i = 1; i < can.Length; i++)
    can[i] = (i >= 4 && can[i - 4]) || (i >= 7 && can[i - 7]);
Console.WriteLine(string.Join(" ", Enumerable.Range(1, 18).Where(i => !can[i])));`, out: "1 2 3 5 6 9 10 13 17", answer: "true", concepts: ["dp-table"] }
      ],
      bug: [
        { id: "b1", q: "It should work out each number once and print 20 worked out.", src: C`long?[] memo = new long?[21];
int worked = 0;
F(20);
Console.WriteLine($"{worked} worked out");

long F(int n)
{
    if (n <= 0) return 1;
    if (memo[n] is long known) return known;
    worked++;
    return F(n - 1) + F(n - 2);
}`, out: "20 worked out", fixedText: "prints 20 worked out", why: "The memo is read but never written. Store the answer before returning it: return (memo[n] = …).Value, or two lines.", concepts: ["dp-repeats"] },
        { id: "b2", q: "The longest rising choice is 1 4 6, so it should print 3.", src: C`int[] xs = { 5, 1, 4, 6, 2 };
int[] length = new int[xs.Length];
for (int i = 0; i < xs.Length; i++)
{
    length[i] = 1;
    for (int j = 0; j < i; j++)
        if (xs[j] < xs[i]) length[i] = Math.Max(length[i], length[j] + 1);
}
Console.WriteLine(length[^1]);`, out: "3", fixedText: "prints 3", why: "A cell means \"ends with this number\", so the best may end anywhere. The answer is length.Max(), not the last cell.", concepts: ["dp-recurrence", "dp-table"] }
      ]
    },
    flashcards: [
      ["What is dynamic programming, in one sentence?", "Solve each smaller question once, store the answer, and build bigger answers from the stored ones."],
      ["Which sign in a slow recursion says that DP will help?", "Repeated subproblems: the same call, with the same arguments, is made again and again."],
      ["What is the difference between top-down and bottom-up DP?", "Top-down: the recursion with a memo. Bottom-up: a loop that fills a table, small cases first."],
      ["Which five things do you settle before writing a DP table?", "State, recurrence, base cases, order of filling, and where the answer is."],
      ["What does \"state\" mean in DP?", "What one cell stands for: a sentence such as \"the most you can earn from the first i evenings\"."],
      ["How do you estimate the cost of a DP solution?", "The number of states times the work for one state."],
      ["The table holds the best total. How do you find which choices made it?", "Walk back from the answer cell, asking at each cell which choice gave its value; then reverse."],
      ["Why may a memo that uses 0 for \"empty\" be slow?", "If 0 is a real answer it looks as if nothing was stored, so it is worked out again."],
      ["Counting ways: what does the base cell usually hold, and why?", "1: there is exactly one way to make nothing, which is to do nothing."],
      ["When is a memo better than a table?", "When few of the states are reached, or the right order of filling is hard to see."]
    ],
    quiz: [
      { q: "Which of these recursions gains **nothing** from a memo?", opts: ["Fibonacci from its two calls", "ways to climb stairs, 1 or 2 at a time", "the cheapest way across a grid", "merge sort on an array's two halves"], ans: 3, why: "The two halves of merge sort never overlap, so no smaller question is asked twice." },
      { q: "`length[i]` is the longest rising choice that **ends** at item i. Where is the final answer?", opts: ["in the last cell of the table", "in the largest cell of the table", "in the sum of all the cells", "in the cell of the largest item"], ans: 1, why: "The best choice may end at any item, so look at every cell." },
      { q: "A table has 200 × 300 states and each reads three cells. About how much work is that?", opts: ["500 reads", "60,000 reads", "180,000 reads", "300 to the power 200 reads"], ans: 2, why: "States times work for one state: 60,000 × 3 is 180,000." },
      { q: "You replace the whole table by two variables. What do you lose?", opts: ["the right total for a large n", "the base cases of the recurrence", "the speed: it is O(n²) again", "the way back to the choices"], ans: 3, why: "The walk back reads old cells, and they have been overwritten." },
      { q: "New rule: at most three shifts a week in all. What happens to the state \"the first i evenings\"?", opts: ["it needs one more part: shifts used so far", "it stays, and only the base cases change", "it stays, and the loop runs three times", "it must become a list of the evenings"], ans: 0, why: "Whether you may take an evening now depends on how many you have used, so the state must say it." }
    ]
  });
  K.add({ tasks: {
    "D3.11-steps": { lesson: "D3.11", title: "Steps that are broken", tier: "core", minutes: 20, concepts: ["dp-table", "dp-repeats"],
      statement: ["A staircase has n steps. You climb 1, 2 or 3 at a time, and you may not stand on a **broken** step. In how many ways can you reach step n?", "Read n, then a line with the numbers of the broken steps (it may be empty). Print the number of ways. The numbers get large: use `long`.", "Budget: count in `worked` every step whose answer you **work out** (looking an answer up does not count). Then print `within budget` when `worked` is at most n, and `over budget` when it is more. The last test has 70 steps, which a plain recursion cannot finish."],
      starter: C`int n = int.Parse(Console.ReadLine() ?? "0");
var broken = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToHashSet();
int worked = 0;

// your table or your memo

Console.WriteLine(worked <= n ? "within budget" : "over budget");
`,
      examples: [{ stdin: "4\n\n", out: "7\nwithin budget" }, { stdin: "4\n2", out: "3\nwithin budget" }],
      hidden: [{ stdin: "6\n3 4 5", out: "0\nwithin budget" }, { stdin: "1\n", out: "1\nwithin budget" }, { stdin: "10\n3 7", out: "34\nwithin budget" }, { stdin: "70\n9 30", out: "301871560377561548\nwithin budget" }],
      rules: [uses(/worked\s*(\+\+|\+=)|\+\+\s*worked/, "Count the steps you work out in worked."), uses(/\blong\b/, "Use long for the number of ways.", "long")],
      hints: ["State: ways[i] is the number of ways to stand on step i. Base case: ways[0] = 1, the ground.", "For i from 1 to n: worked++. A broken step has 0 ways; otherwise ways[i] is ways[i-1] + ways[i-2] + ways[i-3], leaving out indexes below 0.", "In the loop: if (broken.Contains(i)) continue; for (int s = 1; s <= 3 && s <= i; s++) ways[i] += ways[i - s];"],
      answer: C`int n = int.Parse(Console.ReadLine() ?? "0");
var broken = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToHashSet();
int worked = 0;

long[] ways = new long[n + 1];    // ways[i]: the ways to stand on step i
ways[0] = 1;
for (int i = 1; i <= n; i++)
{
    worked++;
    if (broken.Contains(i)) continue;
    for (int s = 1; s <= 3 && s <= i; s++) ways[i] += ways[i - s];
}
Console.WriteLine(ways[n]);

Console.WriteLine(worked <= n ? "within budget" : "over budget");` },
    "D3.11-shifts": { lesson: "D3.11", title: "Two evenings off", tier: "core", minutes: 25, concepts: ["dp-rebuild", "dp-recurrence"],
      statement: ["Shifts again, with a stricter rule: after an evening of work you need **two** evenings off. Read one line with the pay of each evening, whole numbers of 0 or more.", "Print the most you can earn, then a line with the evenings to work, counted from 1 and in order. Several choices may be equally good. Decide from the last evening back to the first: when leaving an evening out gives just as much as taking it, leave it out. If no evening is worked, print `none`."],
      starter: C`int[] pay = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();
`,
      examples: [{ stdin: "6 9 7 2 8", out: "17\n2 5" }, { stdin: "3 3", out: "3\n1" }],
      hidden: [{ stdin: "0 0 0", out: "0\nnone" }, { stdin: "5", out: "5\n1" }, { stdin: "1 2 3 4 5 6 7 8 9 10", out: "22\n1 4 7 10" }, { stdin: "10 1 1 9 9 1 10 8", out: "29\n1 4 7" }, { stdin: Array.from({ length: 120 }, function (_, i) { return (i * 37 + 11) % 23; }).join(" "), out: "586\n1 5 10 13 16 19 23 26 29 33 36 39 42 46 49 52 56 59 62 65 69 72 75 79 82 85 88 92 95 98 102 105 110 113 116 120" }],
      hints: ["best[i] is the most from the first i evenings. Leave evening i: best[i - 1]. Take it: best[i - 3] + pay[i - 1], where an index below 0 counts as 0.", "Math.Max(0, i - 3) is a neat way to say \"or nothing before that\": best[0] is 0.", "Walk back from at = n: if best[at] == best[at - 1], at--; otherwise add at to the list and at -= 3. Reverse the list."],
      answer: C`int[] pay = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();
int[] best = new int[pay.Length + 1];    // best[i]: the most from the first i evenings
for (int i = 1; i <= pay.Length; i++)
    best[i] = Math.Max(best[i - 1], best[Math.Max(0, i - 3)] + pay[i - 1]);

var chosen = new List<int>();
int at = pay.Length;
while (at > 0)
{
    if (best[at] == best[at - 1]) at--;
    else { chosen.Add(at); at -= 3; }
}
chosen.Reverse();
Console.WriteLine(best[^1]);
Console.WriteLine(chosen.Count == 0 ? "none" : string.Join(" ", chosen));` },
    "D3.11-words": { lesson: "D3.11", title: "Words without spaces", tier: "stretch", minutes: 30, concepts: ["dp-recurrence", "dp-repeats"],
      statement: ["A message has lost its spaces. Read a line of words you know, then the message. Print the **smallest number of words** that make up the whole message, or `cannot`. A word may be used again.", "With `tea team mate ate am` the message `teamate` is `tea` + `mate`: 2. The last test is 200 letters long and cannot be split, so a plain search never finishes."],
      starter: C`string[] words = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
string message = Console.ReadLine() ?? "";
`,
      examples: [{ stdin: "tea team mate ate am\nteamate", out: "2" }, { stdin: "tea milk\nteatoast", out: "cannot" }],
      hidden: [{ stdin: "a ab abc c bc\nabcabc", out: "2" }, { stdin: "aa aaa\naaaaaaa", out: "3" }, { stdin: "go\ngogogo", out: "3" }, { stdin: "a aa aaa aaaa\n" + times("a", 100) + "b" + times("a", 99), out: "cannot" }],
      hints: ["fewest[i] is the smallest number of words that make the first i letters. fewest[0] is 0. Mark \"impossible\" with null, or with a number larger than any answer.", "To fill fewest[i], try each word as the LAST word: it must end at i, and the letters before it must be possible.", "The test: w.Length <= i && fewest[i - w.Length] is possible && string.CompareOrdinal(message, i - w.Length, w, 0, w.Length) == 0. Then take the smaller of fewest[i] and that cell + 1."],
      answer: C`string[] words = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
string message = Console.ReadLine() ?? "";
int impossible = message.Length + 1;
int[] fewest = new int[message.Length + 1];    // fewest[i]: words needed for the first i letters
for (int i = 1; i <= message.Length; i++)
{
    fewest[i] = impossible;
    foreach (string w in words)
    {
        int start = i - w.Length;
        if (start < 0 || fewest[start] == impossible) continue;
        if (string.CompareOrdinal(message, start, w, 0, w.Length) == 0)
            fewest[i] = Math.Min(fewest[i], fewest[start] + 1);
    }
}
Console.WriteLine(fewest[^1] == impossible ? "cannot" : $"{fewest[^1]}");` }
  }, cards: {
    "uD311-repeats": { title: "How many calls?", lesson: "D3.11", concepts: ["dp-repeats"], kind: "predict",
      vary: function (r, n) {
        var size = 4 + r(3), back = 2 + r(2), memo = n % 2 === 0;
        return { prompt: "What does this print?", label: memo ? "the calls with a memo" : "the calls without a memo", params: [],
          src: "int calls = 0;\n" + (memo ? "var memo = new Dictionary<int, int>();\n" : "") + "F(" + size + ");\nConsole.WriteLine(calls);\n\nint F(int n)\n{\n    calls++;\n    if (n <= 1) return 1;\n" + (memo ? "    if (memo.TryGetValue(n, out int known)) return known;\n    return memo[n] = F(n - 1) + F(n - " + back + ");\n}" : "    return F(n - 1) + F(n - " + back + ");\n}"),
          hint: memo ? "Each n above 1 is worked out once and makes two calls. Add the first call." : "Write the number of calls for n = 1, 2, 3 …: one, plus the calls of the two smaller ones." };
      } },
    "uD311-table": { title: "Fill the table in your head", lesson: "D3.11", concepts: ["dp-table"], kind: "predict",
      vary: function (r, n) {
        var xs = []; for (var i = 0; i < 5; i++) xs.push(1 + r(9));
        var min = n % 2 === 0;
        return { prompt: "What does this print?", label: min ? "the cheapest way up, one or two at a time" : "the best with no two neighbours", params: [],
          src: "int[] x = { " + xs.join(", ") + " };\nint[] t = new int[6];\n" + (min
            ? "t[1] = x[0];\nfor (int i = 2; i <= 5; i++)\n    t[i] = Math.Min(t[i - 1], t[i - 2]) + x[i - 1];"
            : "t[1] = x[0];\nfor (int i = 2; i <= 5; i++)\n    t[i] = Math.Max(t[i - 1], t[i - 2] + x[i - 1]);") + "\nConsole.WriteLine(string.Join(\" \", t));",
          hint: "Go from left to right. Each cell needs only the two before it and one number of x." };
      } },
    "uD311-rule": { title: "Write the recurrence", lesson: "D3.11", concepts: ["dp-recurrence"], kind: "write",
      vary: function (r, n) {
        var a = 1 + r(3), b = a + 1 + r(3), thing = pick(r, ["steps of a staircase", "metres of fence", "minutes of music"]);
        var ways = function (m) { var t = [1]; for (var i = 1; i <= m; i++) t[i] = (i >= a ? t[i - a] : 0) + (i >= b ? t[i - b] : 0); return String(t[m]); };
        var head = "int n = int.Parse(Console.ReadLine() ?? \"0\");\nConsole.WriteLine(Ways(n));\n";
        return { prompt: "Write `static long Ways(int n)`: in how many ordered ways can you make exactly n " + thing + " from pieces of " + a + " and " + b + "? `Ways(0)` is 1. The starter calls it. n can be 60, so remember answers.",
          label: "pieces of " + a + " and " + b, params: [String(a), String(b)],
          starter: head,
          cases: [b, 0, b + 1, 2 * b + a, 60].map(function (m) { return { stdin: String(m), out: ways(m) }; }),
          rules: [{ id: "ways", test: function (s) { return /static\s+long\s+Ways\s*\(\s*int\s+\w+\s*\)/.test(s); }, msg: "Write static long Ways(int n)." }],
          hint: "ways[0] = 1. The last piece is " + a + " or " + b + ": add the ways to make what is left before it, when that is not below 0.",
          answer: head + "\nstatic long Ways(int n)\n{\n    long[] ways = new long[n + 1];\n    ways[0] = 1;\n    for (int i = 1; i <= n; i++)\n    {\n        if (i >= " + a + ") ways[i] += ways[i - " + a + "];\n        if (i >= " + b + ") ways[i] += ways[i - " + b + "];\n    }\n    return ways[n];\n}" };
      } },
    "uD311-back": { title: "Walk back to the choices", lesson: "D3.11", concepts: ["dp-rebuild"], kind: "predict",
      vary: function (r) {
        var xs = []; for (var i = 0; i < 5; i++) xs.push(1 + r(9));
        var t = [0, xs[0]]; for (i = 2; i <= 5; i++) t[i] = Math.max(t[i - 1], t[i - 2] + xs[i - 1]);
        return { prompt: "`best[i]` is the most from the first i evenings, never two in a row. What does this print?", label: "which evenings were worked", params: [],
          src: "int[] pay  = { " + xs.join(", ") + " };\nint[] best = { " + t.join(", ") + " };\nint at = 5;\nwhile (at > 0)\n{\n    if (best[at] == best[at - 1]) at--;\n    else { Console.Write($\"{at} \"); at -= 2; }\n}\nConsole.WriteLine();",
          hint: "Start at the right. Same value as the cell before: not worked, go one left. Different: worked, print it and go two left." };
      } }
  } });

  /* ================================================================
     D3.12 Two sequences
     ================================================================ */
  /* the LCS table of two words as a figure, its walk back shaded */
  function lcsFig(a, b, cap) {
    var t = [], i, j, S = 34, X = 70, Y = 26, items = [], on = {};
    for (i = 0; i <= a.length; i++) { t.push([]); for (j = 0; j <= b.length; j++) t[i][j] = !i || !j ? 0 : a[i - 1] === b[j - 1] ? t[i - 1][j - 1] + 1 : Math.max(t[i - 1][j], t[i][j - 1]); }
    i = a.length; j = b.length; on[i + "," + j] = 1;
    while (i > 0 && j > 0) {
      if (a[i - 1] === b[j - 1]) { on[i + "," + j] = 2; i--; j--; } else if (t[i - 1][j] >= t[i][j - 1]) i--; else j--;
      if (!on[i + "," + j]) on[i + "," + j] = 1;
    }
    for (i = 0; i <= a.length; i++) for (j = 0; j <= b.length; j++) {
      var x = X + j * S, y = Y + i * S, k = on[i + "," + j];
      items.push({ poly: [[x, y], [x + S, y], [x + S, y + S], [x, y + S]], close: true, c: "line", w: 1, fill: k === 2 ? "good" : k ? "muted" : "none", alpha: k === 2 ? 0.4 : k ? 0.22 : 0 });
    }
    for (i = 0; i <= a.length; i++) for (j = 0; j <= b.length; j++) items.push({ text: [X + j * S + S / 2, Y + i * S + S / 2 + 1], t: String(t[i][j]), pos: "c", size: 13, b: on[i + "," + j] === 2 });
    for (j = 0; j < b.length; j++) items.push({ text: [X + (j + 1) * S + S / 2, 14], t: b[j], pos: "c", b: true, size: 13 });
    for (i = 0; i < a.length; i++) items.push({ text: [X - 16, Y + (i + 1) * S + S / 2 + 1], t: a[i], pos: "c", b: true, size: 13 });
    return { fig: { w: X + (b.length + 1) * S + 30, h: Y + (a.length + 1) * S + 10, items: items, cap: cap } };
  }
  K.add({ concepts: {
    "lcs": { name: "Longest common subsequence", lesson: "D3.12", about: "the longest list of items both sequences hold in the same order" },
    "edit-distance": { name: "Edit distance", lesson: "D3.12", about: "the fewest inserts, deletes and replacements from one text to another" },
    "dp-diff": { name: "A diff from the table", lesson: "D3.12", about: "walk back from the last cell to see what was kept, added and removed" },
    "dp-one-row": { name: "Keeping one row", lesson: "D3.12", about: "a table that only reads the row above needs only that row" }
  } });
  lesson("D3.12", {
    notes: [
      page("The problem it solves"),
      run("shift", "one extra space, and nothing lines up any more", C`string a = "timetable", b = "time table";
int same = 0;
for (int i = 0; i < Math.Min(a.Length, b.Length); i++)
    if (a[i] == b[i]) same++;
Console.WriteLine($"{same} of {a.Length} letters are in the same place");`),
      { ul: [
        "The two texts are nearly the same, but comparing place by place says they are not. After one insertion everything has moved.",
        "What you want to know is: how much can be **lined up**, and what is the smallest change from one to the other?",
        "That is how a spelling checker finds the word you meant, and how Git shows which lines you changed.",
        "Both are one kind of table: a row for each letter of one text, a column for each letter of the other."
      ] },
      page("Core idea"),
      { h: "The longest common subsequence" },
      { ul: [
        "A **subsequence** is what is left when you cross out some letters and keep the order. `SLI` is a subsequence of `SPLIT` and of `SLIP`.",
        "The longest one that two texts share is their **longest common subsequence** (LCS). The letters need not be next to each other.",
        "**State:** `t[i, j]` is the length of the LCS of the **first i** letters of a and the **first j** letters of b."
      ] },
      run("lcs", "the whole table for SPLIT and SLIP", C`string a = "SPLIT", b = "SLIP";
int[,] t = new int[a.Length + 1, b.Length + 1];
Console.WriteLine("     " + string.Join(" ", b.ToCharArray()));
for (int i = 0; i <= a.Length; i++)
{
    Console.Write(i == 0 ? "  " : $"{a[i - 1]} ");
    for (int j = 0; j <= b.Length; j++)
    {
        if (i > 0 && j > 0)
            t[i, j] = a[i - 1] == b[j - 1]
                ? t[i - 1, j - 1] + 1                    // the last letters match: keep them
                : Math.Max(t[i - 1, j], t[i, j - 1]);    // drop one letter, from a or from b
        Console.Write($" {t[i, j]}");
    }
    Console.WriteLine();
}
Console.WriteLine($"LCS length {t[a.Length, b.Length]}");`),
      { ul: [
        "Look only at the **last** letters. If they are the same, use both: one more than the cell **diagonally** up and left.",
        "If they differ, at least one of them is not used. Drop it: the larger of the cell **above** and the cell to the **left**.",
        "Row 0 and column 0 stand for an empty text, which shares nothing: 0."
      ] },
      lcsFig("SPLIT", "SLIP", "The LCS table of SPLIT (down) and SLIP (across). Shaded: the walk back from the last cell. Green: the cells where a letter was kept: S, L, I."),
      { h: "The edit distance" },
      run("edit", "the fewest changes from one word to another", C`Console.WriteLine(Distance("march", "matches"));
Console.WriteLine(Distance("timetable", "time table"));
Console.WriteLine(Distance("tea", ""));

static int Distance(string a, string b)
{
    int[,] d = new int[a.Length + 1, b.Length + 1];   // d[i, j]: changes from a's first i letters to b's first j
    for (int i = 0; i <= a.Length; i++) d[i, 0] = i;  // delete them all
    for (int j = 0; j <= b.Length; j++) d[0, j] = j;  // insert them all
    for (int i = 1; i <= a.Length; i++)
        for (int j = 1; j <= b.Length; j++)
        {
            if (a[i - 1] == b[j - 1]) { d[i, j] = d[i - 1, j - 1]; continue; }
            int replace = d[i - 1, j - 1], delete = d[i - 1, j], insert = d[i, j - 1];
            d[i, j] = 1 + Math.Min(replace, Math.Min(delete, insert));
        }
    return d[a.Length, b.Length];
}`),
      { ul: [
        "One change is: **insert** a letter, **delete** a letter, or **replace** a letter by another. The fewest needed is the **edit distance**, also called the **Levenshtein distance**.",
        "Same last letters: nothing to pay, take the diagonal. Otherwise pay 1, and choose the cheapest of three neighbours.",
        "`march` → `match` → `matche` → `matches`: 3."
      ] },

      page("Rules"),
      { table: { head: ["", "LCS length", "Edit distance"], rows: [
        ["`t[i, j]` is", "the **most** letters in common", "the **fewest** changes"],
        ["Row 0, column 0", "0", "j, i: insert or delete them all"],
        ["Same letters", "diagonal + 1", "diagonal"],
        ["Different letters", "max(above, left)", "1 + min(diagonal, above, left)"],
        ["The neighbour above", "leave out a letter of a", "delete a letter of a"],
        ["The neighbour to the left", "leave out a letter of b", "insert a letter of b"],
        ["Answer", "the last cell", "the last cell"]
      ] } },
      { ul: [
        "`t[i, j]` is about the **first i** letters, so the letter it looks at is `a[i - 1]`. The table has one row and one column more than the texts have letters.",
        "Row by row, left to right: all three neighbours are ready.",
        "Cost: a cell for each pair, O(n × m)."
      ] },
      run("slow", "why it must be a table: two texts with no letter in common", C`foreach (int n in new[] { 2, 4, 6, 8 })
{
    int calls = 0;
    Lcs(n, n);
    Console.WriteLine($"{n,2} letters each: {calls,6:N0} calls, {n * n,2} cells");

    int Lcs(int i, int j)    // no letters match, so both choices are always tried
    {
        calls++;
        if (i == 0 || j == 0) return 0;
        return Math.Max(Lcs(i - 1, j), Lcs(i, j - 1));
    }
}`),
      { h: "How the two are related" },
      run("relation", "without replacements, every letter not shared costs one change", C`foreach (var (a, b) in new[] { ("SPLIT", "SLIP"), ("march", "matches"), ("tea", "coffee") })
{
    int shared = Lcs(a, b);
    Console.WriteLine($"{a} → {b}: shared {shared}, delete {a.Length - shared}, insert {b.Length - shared}");
}

static int Lcs(string a, string b)
{
    int[,] t = new int[a.Length + 1, b.Length + 1];
    for (int i = 1; i <= a.Length; i++)
        for (int j = 1; j <= b.Length; j++)
            t[i, j] = a[i - 1] == b[j - 1] ? t[i - 1, j - 1] + 1 : Math.Max(t[i - 1, j], t[i, j - 1]);
    return t[a.Length, b.Length];
}`),
      { ul: [ "With inserts and deletes only, the fewest changes are n + m − 2 × LCS. A replacement does a delete and an insert for the price of one, so the edit distance may be smaller." ] },

      page("Variations"),
      { h: "The letters themselves" },
      run("letters", "walk back from the last cell", C`string a = "SPLIT", b = "SLIP";
int[,] t = Table(a, b);
var kept = new Stack<char>();
int i = a.Length, j = b.Length;
while (i > 0 && j > 0)
{
    if (a[i - 1] == b[j - 1]) { kept.Push(a[i - 1]); i--; j--; }   // kept: go diagonally
    else if (t[i - 1, j] >= t[i, j - 1]) i--;                      // it came from above
    else j--;                                                      // it came from the left
}
Console.WriteLine(string.Concat(kept));

static int[,] Table(string a, string b)
{
    int[,] t = new int[a.Length + 1, b.Length + 1];
    for (int i = 1; i <= a.Length; i++)
        for (int j = 1; j <= b.Length; j++)
            t[i, j] = a[i - 1] == b[j - 1] ? t[i - 1, j - 1] + 1 : Math.Max(t[i - 1, j], t[i, j - 1]);
    return t;
}`),
      { ul: [ "The letters come out last one first. A `Stack<char>` hands them back in order.", "There may be several longest ones. `>=` decides which you get." ] },
      { h: "A diff of two versions" },
      run("diff", "the same walk over lines: kept, removed and added", C`string[] old = { "maths", "english", "physics", "art" };
string[] now = { "maths", "physics", "music", "art" };

int[,] t = new int[old.Length + 1, now.Length + 1];
for (int r = 1; r <= old.Length; r++)
    for (int c = 1; c <= now.Length; c++)
        t[r, c] = old[r - 1] == now[c - 1] ? t[r - 1, c - 1] + 1 : Math.Max(t[r - 1, c], t[r, c - 1]);

var lines = new Stack<string>();
int i = old.Length, j = now.Length;
while (i > 0 || j > 0)
{
    if (i > 0 && j > 0 && old[i - 1] == now[j - 1]) { lines.Push("  " + old[i - 1]); i--; j--; }
    else if (j > 0 && (i == 0 || t[i, j - 1] >= t[i - 1, j])) lines.Push("+ " + now[--j]);
    else lines.Push("- " + old[--i]);
}
foreach (string line in lines) Console.WriteLine(line);`),
      { ul: [
        "Nothing here is about letters. Any two sequences whose items can be compared with `==` will do.",
        "This walk goes on until **both** are at 0: what is left over at the start was added or removed too. The walk for the letters could stop earlier."
      ] },
      { h: "The word you meant" },
      run("suggest", "the nearest words in a list", C`string[] known = { "receive", "recipe", "relive", "review", "deceive" };
foreach (string typed in new[] { "recieve", "recipi" })
{
    var near = known.Select(w => (Word: w, Far: Distance(typed, w))).OrderBy(p => p.Far).ToList();
    Console.WriteLine($"{typed}: {string.Join(", ", near.Select(p => $"{p.Word} {p.Far}"))}");
}

static int Distance(string a, string b)
{
    int[] row = Enumerable.Range(0, b.Length + 1).ToArray();
    for (int i = 1; i <= a.Length; i++)
    {
        int diagonal = row[0];
        row[0] = i;
        for (int j = 1; j <= b.Length; j++)
        {
            int above = row[j];
            row[j] = a[i - 1] == b[j - 1] ? diagonal : 1 + Math.Min(diagonal, Math.Min(above, row[j - 1]));
            diagonal = above;
        }
    }
    return row[^1];
}`),
      { ul: [
        "Two letters the wrong way round (`ie` for `ei`) cost 2 here, so `receive` is no nearer than `recipe`. Some spelling checkers add a fourth change, a **swap** of neighbours, for the price of 1. Then `receive` wins.",
        "`Distance` keeps one row only. That is the next variation."
      ] },
      { h: "One row is enough" },
      run("row", "the LCS length with one array", C`string a = "SPLIT", b = "SLIP";
int[] row = new int[b.Length + 1];
foreach (char letter in a)
{
    int diagonal = 0;                 // the cell up and to the left
    for (int j = 1; j <= b.Length; j++)
    {
        int above = row[j];           // save it before it is overwritten
        row[j] = letter == b[j - 1] ? diagonal + 1 : Math.Max(above, row[j - 1]);
        diagonal = above;             // it is the diagonal of the next cell
    }
    Console.WriteLine($"{letter}: {string.Join(" ", row)}");
}`),
      { ul: [
        "Before cell j is written, `row[j]` still holds the row **above**. After it, `row[j]` belongs to the new row. So `row[j - 1]` is already the cell to the **left**.",
        "Only the diagonal has been lost by then, so one variable carries it along.",
        "Two arrays, `above` and `current`, that change places after each row do the same and are easier to read. Both need O(m) memory."
      ] },
      { h: "Next to each other after all" },
      run("substring", "the longest piece that both texts contain", C`string a = "unreadable", b = "rereading";
int[,] t = new int[a.Length + 1, b.Length + 1];   // the common piece that ENDS at both letters
int best = 0, end = 0;
for (int i = 1; i <= a.Length; i++)
    for (int j = 1; j <= b.Length; j++)
    {
        t[i, j] = a[i - 1] == b[j - 1] ? t[i - 1, j - 1] + 1 : 0;
        if (t[i, j] > best) (best, end) = (t[i, j], i);
    }
Console.WriteLine($"{a[(end - best)..end]} ({best})");`),
      { ul: [ "A **substring** has no gaps. So a mismatch ends the piece: the cell goes back to 0. The answer is the largest cell, as with *the best that ends here* (D3.11)." ] },

      page("Under the hood"),
      run("memory", "what the table costs in memory", C`foreach (int n in new[] { 100, 1_000, 10_000 })
{
    long table = (n + 1L) * (n + 1) * sizeof(int);
    long row = (n + 1L) * sizeof(int);
    Console.WriteLine($"{n,6:N0} letters each: table {table,11:N0} bytes, one row {row,6:N0}");
}`),
      { ul: [
        "`new int[n, m]` is one block, row after row. The 10,000 letters of two essays ask for 400 MB.",
        "One row solves the memory, not the time: there are still 100 million cells to work out.",
        "If you only care about small distances, work out only the cells near the diagonal. Cell (i, j) is at least |i − j|, so far from the diagonal nothing can be small.",
        "The diff in Git uses a faster method for texts that are nearly the same. It answers the same question."
      ] },

      page("Pitfalls"),
      { h: "Two kinds of table — CS0029" },
      run("pit-jagged", "a rectangular array is not an array of arrays", C`string a = "SPLIT", b = "SLIP";
int[][] t = new int[a.Length + 1, b.Length + 1];
Console.WriteLine(t.Length);`),
      "`int[,]` is one block and you read it as `t[i, j]`. `int[][]` is an array of rows, read as `t[i][j]`, and each row has to be made (4.6 shows both). For DP tables `int[,]` is simplest.",
      { h: "The letter for row i — IndexOutOfRangeException" },
      run("pit-index", "row 5 is about the first five letters: the last of them is a[4]", C`string a = "SPLIT", b = "SLIP";
int[,] t = new int[a.Length + 1, b.Length + 1];
for (int i = 1; i <= a.Length; i++)
    for (int j = 1; j <= b.Length; j++)
        t[i, j] = a[i] == b[j] ? t[i - 1, j - 1] + 1 : Math.Max(t[i - 1, j], t[i, j - 1]);
Console.WriteLine(t[a.Length, b.Length]);`),
      "The table is one longer than the text. In the cell (i, j) you compare `a[i - 1]` with `b[j - 1]`.",
      { h: "An edit distance with no first row" },
      run("pit-first", "from nothing to \"tea\" should cost 3", C`Console.WriteLine(Distance("", "tea"));
Console.WriteLine(Distance("art", "smart"));

static int Distance(string a, string b)
{
    int[,] d = new int[a.Length + 1, b.Length + 1];
    for (int i = 1; i <= a.Length; i++)
        for (int j = 1; j <= b.Length; j++)
            d[i, j] = a[i - 1] == b[j - 1]
                ? d[i - 1, j - 1]
                : 1 + Math.Min(d[i - 1, j - 1], Math.Min(d[i - 1, j], d[i, j - 1]));
    return d[a.Length, b.Length];
}`),
      "A new array holds zeros, so letters at the front are free. For the LCS those zeros are right; for the edit distance row 0 and column 0 must count up.",
      { h: "The diagonal, read too late" },
      run("pit-diagonal", "row[j - 1] has already been overwritten", C`string a = "AA", b = "AAAA";
int[] row = new int[b.Length + 1];
foreach (char letter in a)
    for (int j = 1; j <= b.Length; j++)
        row[j] = letter == b[j - 1] ? row[j - 1] + 1 : Math.Max(row[j], row[j - 1]);
Console.WriteLine(row[^1]);`),
      "The LCS cannot be longer than `AA`. Here one `A` matches again and again along the row. Keep the old value in a variable before you write over it.",

      page("Choosing"),
      { table: { head: ["You want", "Use"], rows: [
        ["the length of what they share, or a diff", "LCS"],
        ["how many typing mistakes apart", "edit distance"],
        ["the longest piece copied word for word", "longest common substring"],
        ["are they equal? where do they first differ?", "one loop. No table"],
        ["is a short text inside a long one?", "a text search (D3.14)"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** D3.11 state, base, rule, order, answer; 4.6 two-dimensional arrays; 5.1 strings.",
        "**Next:** D3.13 another table with two directions: items and weight.",
        "**AQA:** 4.2.1.2 two-dimensional arrays; 4.4.4.3 order of complexity: this is O(n × m)."
      ] },
      page("Good practice"),
      { ul: [
        "Say which text is **down** and which is **across**, and keep to it. Most mistakes here are a swapped pair.",
        "Test with an empty text, with two equal texts, and with two that share nothing.",
        "Write the full table first and print it. Fold it to one row only when it works.",
        "Decide case and spaces before you compare: `Tea` and `tea` are one replacement apart."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Did you mean …?*, *Two playlists* and *What changed?*" ] },
      page("Quick reference"),
      run("qr", "both rules, side by side", C`string a = "stone", b = "notes";
int n = a.Length, m = b.Length;
int[,] lcs = new int[n + 1, m + 1], edit = new int[n + 1, m + 1];
for (int i = 0; i <= n; i++) edit[i, 0] = i;
for (int j = 0; j <= m; j++) edit[0, j] = j;
for (int i = 1; i <= n; i++)
    for (int j = 1; j <= m; j++)
    {
        bool same = a[i - 1] == b[j - 1];
        lcs[i, j] = same ? lcs[i - 1, j - 1] + 1 : Math.Max(lcs[i - 1, j], lcs[i, j - 1]);
        edit[i, j] = same ? edit[i - 1, j - 1]
            : 1 + Math.Min(edit[i - 1, j - 1], Math.Min(edit[i - 1, j], edit[i, j - 1]));
    }
Console.WriteLine($"LCS {lcs[n, m]}, distance {edit[n, m]}");`),
      { ul: [
        "`t[i, j]` is about the first i and the first j. Its letters are `a[i - 1]` and `b[j - 1]`.",
        "Above: drop or delete from a. Left: drop from b, or insert. Diagonal: use both.",
        "Walk back from the last cell for the letters or the diff.",
        "Only the number? One row, and one variable for the diagonal."
      ] },
      { table: { head: ["Problem", "Means", "Page"], rows: [
        ["CS0029", "`int[,]` put into `int[][]`", "Pitfalls"],
        ["IndexOutOfRangeException", "`a[i]` in place of `a[i - 1]`", "Pitfalls"],
        ["distance too small", "row 0 or column 0 is not filled", "Pitfalls"],
        ["LCS too long with one row", "the diagonal was overwritten", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`string a = "CAT", b = "ACT";
int[,] t = new int[4, 4];
for (int i = 1; i <= 3; i++)
{
    for (int j = 1; j <= 3; j++)
    {
        t[i, j] = a[i - 1] == b[j - 1] ? t[i - 1, j - 1] + 1 : Math.Max(t[i - 1, j], t[i, j - 1]);
        Console.Write($"{t[i, j]} ");
    }
    Console.WriteLine();
}`, why: "C matches the second letter of ACT, A the first, T the third. AT and CT are both common, so the last cell is 2.", concepts: ["lcs"] },
        { id: "p2", src: C`Console.WriteLine($"{D("lead", "read")} {D("lead", "leaded")} {D("lead", "dale")}");

static int D(string a, string b)
{
    int[,] d = new int[a.Length + 1, b.Length + 1];
    for (int i = 0; i <= a.Length; i++) d[i, 0] = i;
    for (int j = 0; j <= b.Length; j++) d[0, j] = j;
    for (int i = 1; i <= a.Length; i++)
        for (int j = 1; j <= b.Length; j++)
            d[i, j] = a[i - 1] == b[j - 1] ? d[i - 1, j - 1]
                : 1 + Math.Min(d[i - 1, j - 1], Math.Min(d[i - 1, j], d[i, j - 1]));
    return d[a.Length, b.Length];
}`, why: "One replacement; two inserts; and lead to dale needs 4, although the letters are the same: order counts.", concepts: ["edit-distance"] },
        { id: "p3", src: C`int[] row = { 0, 0, 1, 1, 1 };    // the LCS row for "B" against "ABCA"
string b = "ABCA";
int diagonal = 0;
for (int j = 1; j <= 4; j++)
{
    int above = row[j];
    row[j] = 'A' == b[j - 1] ? diagonal + 1 : Math.Max(above, row[j - 1]);
    diagonal = above;
}
Console.WriteLine(string.Join(" ", row));`, why: "This is the row for BA. The first A gives 1; the last A adds one to the cell above and to the left of it, 1.", concepts: ["dp-one-row"] }
      ],
      fill: [
        { id: "f1", q: "Changing a letter is not allowed here: only inserts and deletes. Fill the gap for two different letters.", src: C`string a = "march", b = "match";
int[,] d = new int[6, 6];
for (int i = 0; i <= 5; i++) d[i, 0] = d[0, i] = i;
for (int i = 1; i <= 5; i++)
    for (int j = 1; j <= 5; j++)
        d[i, j] = a[i - 1] == b[j - 1] ? d[i - 1, j - 1] : @@;
Console.WriteLine(d[5, 5]);`, out: "2", answer: "1 + Math.Min(d[i - 1, j], d[i, j - 1])", concepts: ["edit-distance"] },
        { id: "f2", q: "The walk back collects the common letters. Fill the gap with the test that says a letter was kept.", src: C`string a = "TRAIN", b = "RAIL";
int[,] t = new int[6, 5];
for (int r = 1; r <= 5; r++)
    for (int c = 1; c <= 4; c++)
        t[r, c] = a[r - 1] == b[c - 1] ? t[r - 1, c - 1] + 1 : Math.Max(t[r - 1, c], t[r, c - 1]);
string kept = "";
int i = 5, j = 4;
while (i > 0 && j > 0)
{
    if (@@) { kept = a[i - 1] + kept; i--; j--; }
    else if (t[i - 1, j] >= t[i, j - 1]) i--;
    else j--;
}
Console.WriteLine(kept);`, out: "RAI", answer: "a[i - 1] == b[j - 1]", concepts: ["dp-diff"] }
      ],
      bug: [
        { id: "b1", q: "From bike to hike is one replacement: it should print 1.", src: C`string a = "bike", b = "hike";
int[,] d = new int[5, 5];
for (int i = 0; i <= 4; i++) d[i, 0] = d[0, i] = i;
for (int i = 1; i <= 4; i++)
    for (int j = 1; j <= 4; j++)
        d[i, j] = a[i - 1] == b[j - 1]
            ? d[i - 1, j - 1]
            : 1 + Math.Min(d[i - 1, j], d[i, j - 1]);
Console.WriteLine(d[4, 4]);`, out: "1", fixedText: "prints 1", why: "The diagonal is missing from the minimum, so a replacement costs a delete and an insert: 2.", concepts: ["edit-distance"] },
        { id: "b2", q: "The diff should show every change: + tea, bread, - milk.", src: C`string[] old = { "bread", "milk" }, now = { "tea", "bread" };
int[,] t = { { 0, 0, 0 }, { 0, 0, 1 }, { 0, 0, 1 } };
var lines = new Stack<string>();
int i = 2, j = 2;
while (i > 0 && j > 0)
{
    if (old[i - 1] == now[j - 1]) { lines.Push("  " + old[i - 1]); i--; j--; }
    else if (t[i, j - 1] >= t[i - 1, j]) lines.Push("+ " + now[--j]);
    else lines.Push("- " + old[--i]);
}
foreach (string line in lines) Console.WriteLine(line);`, out: "+ tea\n  bread\n- milk", fixedText: "shows + tea first", why: "The loop stops when either side reaches 0, and tea is still waiting. Go on while i > 0 || j > 0, and test each index before you use it.", concepts: ["dp-diff"] }
      ]
    },
    flashcards: [
      ["What is a subsequence?", "What is left after crossing out some items and keeping the order. The rest need not be next to each other."],
      ["In a table for two texts, what does cell (i, j) stand for?", "The answer for the first i letters of one text and the first j letters of the other."],
      ["LCS: the two last letters are the same. What is the cell's value?", "One more than the cell diagonally up and left."],
      ["LCS: the two last letters differ. What is the cell's value?", "The larger of the cell above and the cell to the left."],
      ["Which three changes does the edit distance count?", "Insert a letter, delete a letter, replace a letter: each costs 1."],
      ["Edit distance: what do row 0 and column 0 hold, and why?", "0, 1, 2, 3 …: from an empty text you insert every letter; to an empty text you delete every letter."],
      ["Why does the cell (i, j) compare a[i - 1] with b[j - 1]?", "Row i is about the first i letters, and the last of them has index i − 1."],
      ["What is the cost of comparing two texts of n and m letters with a table?", "O(n × m) time. Memory is the same, or O(m) if you keep one row."],
      ["How do you get a diff out of an LCS table?", "With the old text down the side, walk back from the last cell: diagonal is kept, up is removed, left is added; then reverse."],
      ["With one row, which old value must you save, and why?", "The diagonal: the cell to the left has already been overwritten when you need its old value."]
    ],
    quiz: [
      { q: "What is the LCS of `PLANE` and `PANEL`?", opts: ["`PANE`", "`PANEL`", "`PLNE`", "`PAN`"], ans: 0, why: "Crossing out L in PLANE and the last L in PANEL leaves PANE in both." },
      { q: "In an edit distance table, `d[i, j]` came from the cell to its **left**, plus 1. Which change was made?", opts: ["a letter of a was deleted", "a letter of b was inserted", "a letter was replaced", "two letters changed places"], ans: 1, why: "Moving along a row uses one more letter of b and none of a: it was put in." },
      { q: "Two texts have 9 and 6 letters and an LCS of 4. With inserts and deletes only, how many changes are needed?", opts: ["3", "5", "7", "11"], ans: 2, why: "Delete 9 − 4 = 5 and insert 6 − 4 = 2, which makes 7." },
      { q: "Which question can **not** be answered with one row in place of the table?", opts: ["How long is the longest common subsequence?", "How many changes apart are the two words?", "Which lines were added and which removed?", "Is the edit distance at most 2?"], ans: 2, why: "Showing the changes needs the walk back, and that reads the rows you threw away." },
      { q: "The longest common **substring** table puts 0 in a cell when the letters differ. Why not the larger neighbour?", opts: ["because 0 is quicker to work out", "because a gap ends the piece", "because the first row is 0 as well", "because the answer is in the last cell"], ans: 1, why: "A substring has no gaps, so a piece that ends here cannot go on after a mismatch." }
    ]
  });
  K.add({ tasks: {
    "D3.12-suggest": { lesson: "D3.12", title: "Did you mean …?", tier: "core", minutes: 20, concepts: ["edit-distance"],
      statement: ["Read one line of known words, then one typed word for each line until an empty line.", "For a word that is in the list print `<word>: ok`. For any other print the known words with the **smallest** edit distance, in the order of the list and separated by spaces, then the distance in brackets: `recipi: recipe (1)`. When the smallest distance is more than 2, print `<word>: no idea`."],
      starter: C`string[] known = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
string? typed;
while ((typed = Console.ReadLine()) is not null && typed != "")
{
}
`,
      examples: [{ stdin: "receive recipe relive\nrecipi\nrelive\nrelieve", out: "recipi: recipe (1)\nrelive: ok\nrelieve: relive (1)" }, { stdin: "cat cot cut dog\nct\nzebra", out: "ct: cat cot cut (1)\nzebra: no idea" }],
      hidden: [{ stdin: "a b\nabc\nabcd", out: "abc: a b (2)\nabcd: no idea" }, { stdin: "planet plane plant\nplanets\nplan\nplaent", out: "planets: planet (1)\nplan: plane plant (1)\nplaent: plant (1)" }],
      rules: [noUse(/Contains\s*\(\s*typed\s*\[/, "Compare with an edit distance table, not letter by letter.")],
      hints: ["Write static int Distance(string a, string b) first and try it on one pair.", "int[] far = known.Select(w => Distance(typed, w)).ToArray(); then int best = far.Min();", "best 0: ok. best > 2: no idea. Otherwise the words with far[k] == best: known.Where((w, k) => far[k] == best)."],
      answer: C`string[] known = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
string? typed;
while ((typed = Console.ReadLine()) is not null && typed != "")
{
    int[] far = known.Select(w => Distance(typed, w)).ToArray();
    int best = far.Min();
    string answer = best switch
    {
        0 => "ok",
        > 2 => "no idea",
        _ => $"{string.Join(" ", known.Where((_, k) => far[k] == best))} ({best})"
    };
    Console.WriteLine($"{typed}: {answer}");
}

static int Distance(string a, string b)
{
    int[,] d = new int[a.Length + 1, b.Length + 1];
    for (int i = 0; i <= a.Length; i++) d[i, 0] = i;
    for (int j = 0; j <= b.Length; j++) d[0, j] = j;
    for (int i = 1; i <= a.Length; i++)
        for (int j = 1; j <= b.Length; j++)
            d[i, j] = a[i - 1] == b[j - 1]
                ? d[i - 1, j - 1]
                : 1 + Math.Min(d[i - 1, j - 1], Math.Min(d[i - 1, j], d[i, j - 1]));
    return d[a.Length, b.Length];
}` },
    "D3.12-playlists": { lesson: "D3.12", title: "Two playlists", tier: "core", minutes: 25, concepts: ["lcs", "dp-one-row"],
      statement: ["Two friends each played some songs. Read two lines of song numbers, in the order played (a line may be empty).", "Print the length of the longest list of songs that **both** played in the same order, with other songs allowed in between. Then print how many songs must be removed from the first list and how many added to turn it into the second.", "Memory budget: no two-dimensional table. Keep one row, or two. The last test has 600 songs each."],
      starter: C`string[] a = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
string[] b = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
`,
      examples: [{ stdin: "5 1 9 2 7\n1 2 5 7 3", out: "3 in common\nremove 2, add 2" }],
      hidden: [{ stdin: "1 2 3\n\n", out: "0 in common\nremove 3, add 0" }, { stdin: "4 4\n4 4 4 4", out: "2 in common\nremove 0, add 2" }, { stdin: "1 2 3 4 5\n5 4 3 2 1", out: "1 in common\nremove 4, add 4" }, { stdin: Array.from({ length: 600 }, function (_, i) { return (i * 7) % 31; }).join(" ") + "\n" + Array.from({ length: 600 }, function (_, i) { return (i * 11) % 29; }).join(" "), out: "137 in common\nremove 463, add 463" }],
      rules: [noUse(/\[\s*,\s*\]|\]\s*\[\s*\]|new\s+\w+\s*\[(?:[^\](),]|\([^()]*\))*,/, "No two-dimensional table: keep one row or two.")],
      hints: ["row[j] is the LCS of the songs of a read so far and the first j songs of b. Its length is b.Length + 1.", "For each song of a: int diagonal = 0; for each j: int above = row[j]; then write row[j]; then diagonal = above.", "With L in common: remove a.Length - L, add b.Length - L."],
      answer: C`string[] a = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
string[] b = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
int[] row = new int[b.Length + 1];    // row[j]: in common with the first j songs of b
foreach (string song in a)
{
    int diagonal = 0;
    for (int j = 1; j <= b.Length; j++)
    {
        int above = row[j];
        row[j] = song == b[j - 1] ? diagonal + 1 : Math.Max(above, row[j - 1]);
        diagonal = above;
    }
}
int shared = row[^1];
Console.WriteLine($"{shared} in common");
Console.WriteLine($"remove {a.Length - shared}, add {b.Length - shared}");` },
    "D3.12-diff": { lesson: "D3.12", title: "What changed?", tier: "stretch", minutes: 30, concepts: ["dp-diff", "lcs"],
      statement: ["Read two lines: the old and the new version of a sentence. Print one line with the changes, word by word: a word that was kept as it is, a removed word as `[-word]`, an added word as `[+word]`.", "Keep as many words as possible. Walk back from the ends of both sentences: when the two words are the same, keep the word. When they differ, and stepping left and stepping up are equally good, step **left** (an added word). So a removed word is printed before the word that took its place. If both lines are empty print `nothing`."],
      starter: C`string[] old = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
string[] now = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
`,
      examples: [{ stdin: "the exam is on Monday\nthe short exam is on Friday", out: "the [+short] exam is on [-Monday] [+Friday]" }],
      hidden: [{ stdin: "\nnew words", out: "[+new] [+words]" }, { stdin: "all gone\n", out: "[-all] [-gone]" }, { stdin: "\n", out: "nothing" }, { stdin: "a b c d\na b c d", out: "a b c d" }, { stdin: "one two three four\nzero two four five", out: "[-one] [+zero] two [-three] four [+five]" }],
      hints: ["Fill the LCS table for the two arrays of words, exactly as for letters.", "Walk back while (i > 0 || j > 0). Kept: both words are the same. Added: j > 0 && (i == 0 || t[i, j - 1] >= t[i - 1, j]). Otherwise removed.", "Push each piece on a Stack<string> and join it at the end: string.Join(\" \", pieces)."],
      answer: C`string[] old = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
string[] now = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
int[,] t = new int[old.Length + 1, now.Length + 1];
for (int r = 1; r <= old.Length; r++)
    for (int c = 1; c <= now.Length; c++)
        t[r, c] = old[r - 1] == now[c - 1] ? t[r - 1, c - 1] + 1 : Math.Max(t[r - 1, c], t[r, c - 1]);

var pieces = new Stack<string>();
int i = old.Length, j = now.Length;
while (i > 0 || j > 0)
{
    if (i > 0 && j > 0 && old[i - 1] == now[j - 1]) { pieces.Push(old[i - 1]); i--; j--; }
    else if (j > 0 && (i == 0 || t[i, j - 1] >= t[i - 1, j])) pieces.Push($"[+{now[--j]}]");
    else pieces.Push($"[-{old[--i]}]");
}
Console.WriteLine(pieces.Count == 0 ? "nothing" : string.Join(" ", pieces));` }
  }, cards: {
    "uD312-lcs": { title: "The longest common subsequence", lesson: "D3.12", concepts: ["lcs"], kind: "predict",
      vary: function (r) {
        var w = pick(r, [["STONE", "NOTES"], ["PLANET", "PLENTY"], ["GARDEN", "DANGER"], ["CLOUD", "COULD"], ["BREAD", "BEARD"], ["SILENT", "LISTEN"], ["TIGER", "TRIED"]]);
        var a = r(2) ? w[0] : w[1], b = a === w[0] ? w[1] : w[0];
        return { prompt: "What does this print?", label: a + " and " + b, params: [],
          src: "string a = \"" + a + "\", b = \"" + b + "\";\nint[,] t = new int[a.Length + 1, b.Length + 1];\nfor (int i = 1; i <= a.Length; i++)\n    for (int j = 1; j <= b.Length; j++)\n        t[i, j] = a[i - 1] == b[j - 1]\n            ? t[i - 1, j - 1] + 1\n            : Math.Max(t[i - 1, j], t[i, j - 1]);\nConsole.WriteLine(t[a.Length, b.Length]);",
          hint: "Cross out letters in both words until the same word is left. How long can it be?" };
      } },
    "uD312-edit": { title: "Write the edit distance", lesson: "D3.12", concepts: ["edit-distance"], kind: "write",
      vary: function (r, n) {
        var cost = 1 + n % 2, words = pick(r, [["march", "matches"], ["planet", "plenty"], ["lead", "dale"], ["sunday", "monday"]]);
        var dist = function (a, b) {
          var d = []; for (var i = 0; i <= a.length; i++) { d.push([]); for (var j = 0; j <= b.length; j++) d[i][j] = !i ? j : !j ? i : a[i - 1] === b[j - 1] ? d[i - 1][j - 1] : Math.min(d[i - 1][j - 1] + cost, d[i - 1][j] + 1, d[i][j - 1] + 1); }
          return String(d[a.length][b.length]);
        };
        var head = "string a = Console.ReadLine() ?? \"\", b = Console.ReadLine() ?? \"\";\nConsole.WriteLine(Distance(a, b));\n";
        return { prompt: "Write `static int Distance(string a, string b)`: the least total cost to turn a into b. Inserting or deleting a letter costs 1; **replacing** one costs " + cost + ". The starter calls it.",
          label: "a replacement costs " + cost, params: [String(cost)],
          starter: head,
          cases: [[words[0], words[1]], ["", "tea"], ["bike", "hike"], ["abc", "abc"], [words[1], "me"]].map(function (p) { return { stdin: p[0] + "\n" + p[1], out: dist(p[0], p[1]) }; }),
          rules: [{ id: "sig", test: function (s) { return /static\s+int\s+Distance\s*\(\s*string/.test(s); }, msg: "Write static int Distance(string a, string b)." }],
          hint: "Row 0 and column 0 count up. Same letters: the diagonal. Otherwise the smallest of diagonal + " + cost + ", above + 1 and left + 1.",
          answer: head + "\nstatic int Distance(string a, string b)\n{\n    int[,] d = new int[a.Length + 1, b.Length + 1];\n    for (int i = 0; i <= a.Length; i++) d[i, 0] = i;\n    for (int j = 0; j <= b.Length; j++) d[0, j] = j;\n    for (int i = 1; i <= a.Length; i++)\n        for (int j = 1; j <= b.Length; j++)\n            d[i, j] = a[i - 1] == b[j - 1]\n                ? d[i - 1, j - 1]\n                : Math.Min(d[i - 1, j - 1] + " + cost + ", Math.Min(d[i - 1, j], d[i, j - 1]) + 1);\n    return d[a.Length, b.Length];\n}" };
      } },
    "uD312-diff": { title: "Read the diff", lesson: "D3.12", concepts: ["dp-diff"], kind: "predict",
      vary: function (r) {
        var pool = ["tea", "milk", "rice", "eggs", "jam", "oats"], start = r(6), w = function (k) { return pool[(start + k) % 6]; };
        var pair = pick(r, [[[0, 1, 2], [0, 2, 3]], [[0, 1], [2, 1]], [[0, 1, 2], [1, 2]], [[0, 1], [0, 2, 1]], [[1, 0, 2], [3, 0]]]);
        var q = function (l) { return "{ " + l.map(function (k) { return "\"" + w(k) + "\""; }).join(", ") + " }"; };
        return { prompt: "`t` is the LCS table. What does this print?", label: "a list, before and after", params: [],
          src: "string[] a = " + q(pair[0]) + ", b = " + q(pair[1]) + ";\nint[,] t = new int[a.Length + 1, b.Length + 1];\nfor (int r = 1; r <= a.Length; r++)\n    for (int c = 1; c <= b.Length; c++)\n        t[r, c] = a[r - 1] == b[c - 1] ? t[r - 1, c - 1] + 1 : Math.Max(t[r - 1, c], t[r, c - 1]);\nvar lines = new Stack<string>();\nint i = a.Length, j = b.Length;\nwhile (i > 0 || j > 0)\n{\n    if (i > 0 && j > 0 && a[i - 1] == b[j - 1]) { lines.Push(a[--i]); j--; }\n    else if (j > 0 && (i == 0 || t[i, j - 1] >= t[i - 1, j])) lines.Push(\"+\" + b[--j]);\n    else lines.Push(\"-\" + a[--i]);\n}\nConsole.WriteLine(string.Join(\" \", lines));",
          hint: "First find what both lists keep. A removed item is printed before the added one that stands in the same place." };
      } },
    "uD312-row": { title: "The next row", lesson: "D3.12", concepts: ["dp-one-row"], kind: "predict",
      vary: function (r, n) {
        var b = pick(r, ["ABCA", "BABC", "CAAB", "ACBA"]), first = pick(r, ["A", "B", "C"]), second = pick(r, ["A", "B", "C"]);
        var row = [0], i; for (i = 1; i <= 4; i++) row.push(b[i - 1] === first ? 1 : row[i - 1]);
        var saved = n % 3 !== 0;
        return { prompt: "`row` is the LCS row for \"" + first + "\" against \"" + b + "\". What does this print?" + (saved ? "" : " (Careful: is the diagonal saved?)"), label: saved ? "one row, with the diagonal saved" : "one row, no variable for the diagonal", params: [],
          src: "int[] row = { " + row.join(", ") + " };\nstring b = \"" + b + "\";\n" + (saved ? "int diagonal = 0;\n" : "") + "for (int j = 1; j <= 4; j++)\n{\n" + (saved
            ? "    int above = row[j];\n    row[j] = b[j - 1] == '" + second + "' ? diagonal + 1 : Math.Max(above, row[j - 1]);\n    diagonal = above;\n"
            : "    row[j] = b[j - 1] == '" + second + "' ? row[j - 1] + 1 : Math.Max(row[j], row[j - 1]);\n") + "}\nConsole.WriteLine(string.Join(\" \", row));",
          hint: saved ? "Same letter: the OLD value one place to the left, plus 1. Otherwise the larger of the old value here and the new one to the left." : "row[j - 1] is already the new value. Follow the code, not the idea." };
      } }
  } });

  /* ================================================================
     D3.13 Knapsacks and counting
     ================================================================ */
  K.add({ concepts: {
    "knapsack": { name: "The knapsack", lesson: "D3.13", about: "the best value that fits under a limit, each item taken or left" },
    "knapsack-order": { name: "Which way to fill the row", lesson: "D3.13", about: "downwards: each item once; upwards: as often as you like" },
    "counting-totals": { name: "Counting the ways", lesson: "D3.13", about: "items outside counts selections; totals outside counts orders" },
    "fewest-pieces": { name: "The fewest pieces", lesson: "D3.13", about: "the smallest number that makes a total, or impossible" }
  } });
  lesson("D3.13", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "You have 10 hours before an exam. Each topic takes some hours and is worth some marks. Which topics do you choose?",
        "The obvious rule is greedy: take the best marks per hour first. Try it."
      ] },
      run("greedy", "the best rate first, against every choice", C`(string Name, int Hours, int Marks)[] topics = { ("mocks", 6, 30), ("cards", 5, 20), ("notes", 5, 20) };
int left = 10, marks = 0;
foreach (var t in topics.OrderByDescending(t => (double)t.Marks / t.Hours))
    if (t.Hours <= left) { left -= t.Hours; marks += t.Marks; }
Console.WriteLine($"greedy: {marks} marks, {left} hours unused");

int best = 0;
for (int set = 0; set < 1 << topics.Length; set++)      // every subset, as bits (D3.10)
{
    var chosen = topics.Where((_, i) => (set >> i & 1) == 1).ToList();
    if (chosen.Sum(t => t.Hours) <= 10) best = Math.Max(best, chosen.Sum(t => t.Marks));
}
Console.WriteLine($"best:   {best} marks");`),
      { ul: [
        "Mocks have the best rate, but they leave 4 hours that nothing fits into.",
        "Trying every subset is right, but there are 2ⁿ of them. For 40 topics that is over a million million.",
        "This is the **knapsack problem**: a bag with a limit, items with a weight and a value. Budgets, disk space, time and loads are all the same problem.",
        "The same tables also **count**: in how many ways can you pay 50p? What is the fewest coins?"
      ] },
      page("Core idea"),
      { ul: [
        "Go through the topics one by one. For each there are two choices: leave it, or take it and have fewer hours for the others.",
        "What matters about the earlier choices is only **how many hours are left**. So the state has two parts.",
        "**State:** `best[i, h]` is the most marks from the first i topics in at most h hours.",
        "**Rule:** the larger of `best[i - 1, h]` (leave it) and `best[i - 1, h - hours] + marks` (take it, when it fits)."
      ] },
      run("table", "the whole table: a row for each topic, a column for each hour", C`(string Name, int Hours, int Marks)[] topics = { ("cards", 2, 3), ("essay", 3, 5), ("mock", 4, 6), ("maps", 6, 9) };
int limit = 7;
int[,] best = new int[topics.Length + 1, limit + 1];
Console.WriteLine("hours " + string.Concat(Enumerable.Range(0, limit + 1).Select(h => $"{h,3}")));
for (int i = 1; i <= topics.Length; i++)
{
    var t = topics[i - 1];
    Console.Write($"{t.Name,-6}");
    for (int h = 0; h <= limit; h++)
    {
        best[i, h] = best[i - 1, h];                                   // leave it
        if (h >= t.Hours)                                              // it fits: take it?
            best[i, h] = Math.Max(best[i, h], best[i - 1, h - t.Hours] + t.Marks);
        Console.Write($"{best[i, h],3}");
    }
    Console.WriteLine();
}
Console.WriteLine($"best in {limit} hours: {best[topics.Length, limit]}");`),
      { ul: [
        "Look at 7 hours in the row `mock`: leave it and you keep the 8 above. Take it, and 3 hours are left: the row above says 5 there. 5 + 6 = 11.",
        "In the last row, `maps` takes 6 of the 7 hours for 9 marks. Leaving it keeps 11.",
        "Every column is filled, although you asked for 7 only: later rows need the smaller ones."
      ] },

      page("Rules"),
      { h: "One row is enough, and its direction matters" },
      run("direction", "one topic, 2 hours for 3 marks: the row filled both ways", C`int[] down = new int[8], up = new int[8];
for (int h = 7; h >= 2; h--) down[h] = Math.Max(down[h], down[h - 2] + 3);
for (int h = 2; h <= 7; h++) up[h] = Math.Max(up[h], up[h - 2] + 3);
Console.WriteLine("hours      " + string.Join(" ", Enumerable.Range(0, 8)));
Console.WriteLine("downwards  " + string.Join(" ", down));
Console.WriteLine("upwards    " + string.Join(" ", up));`),
      { ul: [
        "Each row reads only the row above, so one array will do (D3.12).",
        "**Downwards:** `down[h - 2]` has not been touched yet. It is still the row above, **without** this topic. So the topic is taken at most once.",
        "**Upwards:** `up[h - 2]` has already been written in this round. It may hold the topic already. So the topic can be taken again and again.",
        "Neither is a mistake. They answer different questions."
      ] },
      { table: { head: ["Question", "Items", "Loop over the total", "Rule for `t[h]`"], rows: [
        ["best value, each item once (**0/1 knapsack**)", "outside", "downwards", "`max(t[h], t[h - w] + v)`"],
        ["best value, items may repeat", "outside", "upwards", "`max(t[h], t[h - w] + v)`"],
        ["how many **selections** make the total, items may repeat", "outside", "upwards", "`t[h] += t[h - w]`"],
        ["how many **orders** make the total", "**inside**", "upwards", "`t[h] += t[h - w]`"],
        ["fewest pieces, items may repeat", "either", "upwards", "`min(t[h], t[h - w] + 1)`"],
        ["is the total possible, each item once?", "outside", "downwards", "`t[h] = t[h] || t[h - w]`"]
      ] } },
      { h: "At most, or exactly?" },
      { ul: [
        "A row that starts with 0 everywhere means **at most** h: unused hours are fine.",
        "For **exactly** h, only cell 0 starts as possible. Every other cell starts as \"impossible\", and you must not build on such a cell."
      ] },
      "**Cost = number of items × the limit.** 40 topics and 100 hours are 4,000 steps.",

      page("Variations"),
      { h: "Which items? Walk back" },
      run("chosen", "a cell that differs from the one above was taken", C`(string Name, int Hours, int Marks)[] topics = { ("cards", 2, 3), ("essay", 3, 5), ("mock", 4, 6), ("maps", 6, 9) };
int limit = 7;
int[,] best = new int[topics.Length + 1, limit + 1];
for (int i = 1; i <= topics.Length; i++)
    for (int h = 0; h <= limit; h++)
    {
        best[i, h] = best[i - 1, h];
        if (h >= topics[i - 1].Hours)
            best[i, h] = Math.Max(best[i, h], best[i - 1, h - topics[i - 1].Hours] + topics[i - 1].Marks);
    }

var chosen = new Stack<string>();
int left = limit;
for (int i = topics.Length; i > 0; i--)
{
    if (best[i, left] == best[i - 1, left]) continue;    // it was left out
    chosen.Push(topics[i - 1].Name);
    left -= topics[i - 1].Hours;
}
Console.WriteLine($"{string.Join(", ", chosen)}: {best[topics.Length, limit]} marks");`),
      { ul: [ "This needs the whole table. With one row you know the best value, not the items." ] },
      { h: "As many as you like" },
      run("repeat", "cut a 9-metre board into the lengths that sell best", C`(int Length, int Price)[] sizes = { (1, 2), (2, 5), (3, 9), (4, 10) };
int[] best = new int[10];
foreach (var (length, price) in sizes)
    for (int m = length; m <= 9; m++)          // upwards: a size may be used again
        best[m] = Math.Max(best[m], best[m - length] + price);
Console.WriteLine(string.Join(" ", best));`),
      { h: "How many ways? Selections and orders" },
      run("ways", "5p from 1p, 2p and 5p coins: the loops change places", C`int[] coins = { 1, 2, 5 };

long[] selections = new long[6];
selections[0] = 1;                         // one way to pay nothing
foreach (int c in coins)                   // coins outside
    for (int t = c; t <= 5; t++) selections[t] += selections[t - c];

long[] orders = new long[6];
orders[0] = 1;
for (int t = 1; t <= 5; t++)               // totals outside
    foreach (int c in coins)
        if (t >= c) orders[t] += orders[t - c];

Console.WriteLine($"selections {selections[5]}, orders {orders[5]}");`),
      { ul: [
        "Coins **outside**: all the 1p coins are decided first, then the 2p coins, then the 5p. `1 + 2 + 2` can come up in that order only: 4 selections.",
        "Totals **outside**: the last coin may be any coin, every time. `1 + 2 + 2`, `2 + 1 + 2` and `2 + 2 + 1` are three ways: 9 orders.",
        "The staircase of D3.11 counts orders. Coins in a purse are a selection. Ask which one the question means."
      ] },
      { h: "The fewest coins, and which ones" },
      run("fewest", "remember the last coin, and you can walk back", C`int[] coins = { 1, 5, 8 };
const int None = 1_000_000;                    // larger than any real answer
int[] fewest = Enumerable.Repeat(None, 21).ToArray(), last = new int[21];
fewest[0] = 0;
for (int t = 1; t <= 20; t++)
    foreach (int c in coins)
        if (t >= c && fewest[t - c] + 1 < fewest[t])
            (fewest[t], last[t]) = (fewest[t - c] + 1, c);

foreach (int total in new[] { 10, 13, 18 })
{
    var used = new List<int>();
    for (int t = total; t > 0; t -= last[t]) used.Add(last[t]);
    Console.WriteLine($"{total}: {string.Join(" + ", used)}");
}`),
      { ul: [
        "Largest coin first gives 8 + 1 + 1 for 10. The table finds 5 + 5. For British coins the greedy way happens to be right; for other sets it may not be (D3.8).",
        "`last[t]` is the coin that made `fewest[t]`. Follow it down to 0."
      ] },
      { h: "Is it possible at all?" },
      run("split", "share bags between two cars as evenly as you can", C`int[] bags = { 9, 4, 7, 12, 5 };
int all = bags.Sum();
bool[] can = new bool[all / 2 + 1];            // can[w]: some of the bags weigh exactly w
can[0] = true;
foreach (int bag in bags)
    for (int w = all / 2; w >= bag; w--)       // downwards: each bag once
        can[w] = can[w] || can[w - bag];

int lighter = Array.LastIndexOf(can, true);
Console.WriteLine($"{lighter} and {all - lighter}");`),
      { ul: [ "The lighter car holds at most half. So the largest possible total up to the half is the fairest split. Here that is 18 of 37." ] },

      page("Under the hood"),
      { h: "The limit is a number, not a size" },
      run("cost", "the table against every subset", C`foreach (var (items, limit) in new[] { (30, 100L), (30, 1_000_000L), (12, 1_000_000_000L) })
{
    long table = items * limit, subsets = 1L << items;
    Console.WriteLine($"{items} items, limit {limit,13:N0}: table {table,14:N0}, subsets {subsets,13:N0} → {(table < subsets ? "table" : "subsets")}");
}`),
      { ul: [
        "One more digit in the limit makes the table **ten times** longer. So the table is fast for small limits only. Such a cost is called **pseudo-polynomial**.",
        "Nobody knows a method that is fast for every knapsack. The specification calls such problems **intractable**: no polynomial-time solution is known.",
        "Large limits in round numbers can be made smaller first: 3,000 g and 4,500 g are 6 and 9 units of 500 g."
      ] },
      { h: "Possible or not, 64 totals at a time" },
      run("bits", "a set of totals in one big integer", C`using System.Numerics;

int[] bags = { 9, 4, 7, 12, 5 };
BigInteger can = 1;                       // bit w is set when the total w is possible
foreach (int bag in bags) can |= can << bag;
Console.WriteLine(string.Join(" ", Enumerable.Range(0, 19).Where(w => (can >> w & 1) == 1)));`),
      { ul: [ "`can << bag` adds the bag to **every** total at once; `|` keeps the totals without it (D3.10). A shift works on whole machine words, not on single bits, so this is much less work than the `bool` loop." ] },

      page("Pitfalls"),
      { h: "Infinity plus one" },
      run("pit-wrap", "int.MaxValue looks like a good \"impossible\"", C`int[] coins = { 4, 6 };
int[] fewest = Enumerable.Repeat(int.MaxValue, 8).ToArray();
fewest[0] = 0;
for (int t = 1; t <= 7; t++)
    foreach (int c in coins)
        if (t >= c) fewest[t] = Math.Min(fewest[t], fewest[t - c] + 1);
Console.WriteLine($"7 needs {fewest[7]} coins");`),
      "`int.MaxValue + 1` wraps round to the smallest number there is, and `Min` is delighted. Test for impossible before you add, or use a value with room above it, such as 1,000,000.",
      { h: "The same mistake with a constant — CS0220" },
      run("pit-constant", "the compiler sees this one coming", C`const int Impossible = int.MaxValue;
int[] fewest = { 0, Impossible, Impossible };
fewest[1] = Math.Min(fewest[1], Impossible + 1);
Console.WriteLine(fewest[1]);`),
      "With constants only, the compiler works the sum out itself and refuses it. In the listing above it cannot know, so nothing warns you.",
      { h: "An item heavier than the total — IndexOutOfRangeException" },
      run("pit-fit", "the loop goes down to 0, past the weight of the item", C`int[] best = new int[8];
int hours = 3, marks = 5;
for (int h = 7; h >= 0; h--)
    best[h] = Math.Max(best[h], best[h - hours] + marks);
Console.WriteLine(best[7]);`),
      "At h = 2 it reads `best[-1]`. Stop at `h >= hours`: below that the item does not fit, and the cell keeps its value.",
      { h: "Counting from nothing" },
      run("pit-zero", "0 ways, whatever the coins", C`int[] coins = { 1, 2, 5 };
long[] ways = new long[11];
foreach (int c in coins)
    for (int t = c; t <= 10; t++) ways[t] += ways[t - c];
Console.WriteLine(ways[10]);`),
      "Every cell is a sum of other cells, so somebody has to start. `ways[0] = 1`: there is one way to pay nothing.",

      page("Choosing"),
      { table: { head: ["The question says", "Think of"], rows: [
        ["a limit, and each thing once", "0/1 knapsack, downwards"],
        ["a limit, and as many as you like", "the same row, upwards"],
        ["\"in how many ways\"", "`+`, and ask: selections or orders?"],
        ["\"exactly\", \"can it be done\"", "`bool`, with cell 0 true"],
        ["parts of an item may be taken (flour, time)", "greedy by rate is right (D3.8)"],
        ["a huge limit and few items", "every subset (D3.10), or backtracking (D3.9)"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** D3.8 greedy, and when it fails; D3.10 a set in one integer; D3.11 the five things to settle.",
        "**Next:** D3.14 leaves tables for text; D3.15 mixes all the patterns.",
        "**AQA:** 4.4.4.5 classification of algorithmic problems: tractable and intractable; heuristics."
      ] },
      page("Good practice"),
      { ul: [
        "Work in whole units: pence, grams, minutes. A cell needs a whole number as its index.",
        "Write \"once\" or \"repeat\" in a comment beside the loop. The two differ by a `--` and a `++`.",
        "Name the impossible value, and choose it so that adding to it is safe.",
        "Compare with every subset for up to 12 items and random numbers. This finds a wrong direction at once."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Ten hours before the exam*, *Change, two ways* and *Two fair teams*." ] },
      page("Quick reference"),
      run("qr", "four questions, one row each", C`int[] w = { 2, 3, 4 }, v = { 4, 5, 6 };
int limit = 7;
int[] once = new int[limit + 1], repeat = new int[limit + 1], fewest = new int[limit + 1];
long[] ways = new long[limit + 1];
ways[0] = 1;
Array.Fill(fewest, 1_000_000, 1, limit);
for (int i = 0; i < w.Length; i++)
{
    for (int h = limit; h >= w[i]; h--) once[h] = Math.Max(once[h], once[h - w[i]] + v[i]);
    for (int h = w[i]; h <= limit; h++)
    {
        repeat[h] = Math.Max(repeat[h], repeat[h - w[i]] + v[i]);
        ways[h] += ways[h - w[i]];
        fewest[h] = Math.Min(fewest[h], fewest[h - w[i]] + 1);
    }
}
Console.WriteLine($"once {once[limit]}, repeat {repeat[limit]}, ways {ways[limit]}, fewest {fewest[limit]}");`),
      { ul: [
        "Leave it: `t[h]`. Take it: `t[h - w]` and something.",
        "Down: once. Up: again and again.",
        "Items outside: selections. Totals outside: orders.",
        "Cost = items × limit."
      ] },
      { table: { head: ["Problem", "Means", "Page"], rows: [
        ["an item is used twice", "the row was filled upwards", "Rules"],
        ["a huge negative answer", "`int.MaxValue` + 1", "Pitfalls"],
        ["CS0220", "the same, with a constant", "Pitfalls"],
        ["0 ways for everything", "`ways[0]` is not 1", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`int[] hours = { 3, 2 }, marks = { 5, 4 };
int[] best = new int[6];
for (int i = 0; i < 2; i++)
{
    for (int h = 5; h >= hours[i]; h--)
        best[h] = Math.Max(best[h], best[h - hours[i]] + marks[i]);
    Console.WriteLine(string.Join(" ", best));
}`, why: "The first item is worth 5 from 3 hours on. The second gives 4 at 2 hours, and 9 at 5 hours, where both fit.", concepts: ["knapsack", "knapsack-order"] },
        { id: "p2", src: C`int[] coins = { 2, 3 };
long[] a = new long[8], b = new long[8];
a[0] = b[0] = 1;
foreach (int c in coins)
    for (int t = c; t <= 7; t++) a[t] += a[t - c];
for (int t = 1; t <= 7; t++)
    foreach (int c in coins)
        if (t >= c) b[t] += b[t - c];
Console.WriteLine($"{a[7]} {b[7]}");`, why: "Only 2 + 2 + 3 makes 7: one selection. The 3 can stand in three places: three orders.", concepts: ["counting-totals"] },
        { id: "p3", src: C`int[] fewest = new int[10];
Array.Fill(fewest, 99, 1, 9);
for (int t = 1; t < 10; t++)
    foreach (int c in new[] { 1, 4, 5 })
        if (t >= c) fewest[t] = Math.Min(fewest[t], fewest[t - c] + 1);
Console.WriteLine(string.Join(" ", fewest));`, why: "8 is 4 + 4, two coins, although 5 + 1 + 1 + 1 starts with the largest. 9 is 4 + 5.", concepts: ["fewest-pieces"] }
      ],
      fill: [
        { id: "f1", q: "Each parcel may go into the van once. Fill the gap with the loop's three parts.", src: C`int[] kg = { 5, 4, 3 }, price = { 9, 7, 4 };
int[] best = new int[11];
for (int i = 0; i < 3; i++)
    for (@@)
        best[w] = Math.Max(best[w], best[w - kg[i]] + price[i]);
Console.WriteLine(best[10]);`, out: "16", answer: "int w = 10; w >= kg[i]; w--", concepts: ["knapsack-order"] },
        { id: "f2", q: "Count the selections of 5p, 10p and 20p coins that make 50p. Fill the gap.", src: C`long[] ways = new long[51];
ways[0] = 1;
foreach (int c in new[] { 5, 10, 20 })
    for (int t = c; t <= 50; t++) @@;
Console.WriteLine(ways[50]);`, out: "12", answer: "ways[t] += ways[t - c]", concepts: ["counting-totals"] }
      ],
      bug: [
        { id: "b1", q: "There is one lamp (3 kg, 8 pounds) and one book (2 kg, 5 pounds). In 6 kg you can carry both: 13.", src: C`int[] kg = { 3, 2 }, pounds = { 8, 5 };
int[] best = new int[7];
for (int i = 0; i < 2; i++)
    for (int w = kg[i]; w <= 6; w++)
        best[w] = Math.Max(best[w], best[w - kg[i]] + pounds[i]);
Console.WriteLine(best[6]);`, out: "13", fixedText: "prints 13", why: "Going upwards, best[3] already holds the lamp when best[6] is filled: two lamps, 16. Go downwards for \"once\".", concepts: ["knapsack-order"] },
        { id: "b2", q: "Neither 1 nor 3 can be made from 2p and 5p coins, so it should print: 1 3.", src: C`int[] fewest = new int[10];
for (int t = 1; t < 10; t++)
    foreach (int c in new[] { 2, 5 })
        if (t >= c) fewest[t] = Math.Min(fewest[t], fewest[t - c] + 1);
Console.WriteLine(string.Join(" ", Enumerable.Range(1, 9).Where(t => fewest[t] >= 1000)));`, out: "1 3", fixedText: "prints 1 3", why: "A new array says every total needs 0 coins. Fill all but cell 0 with a large \"impossible\" value first.", concepts: ["fewest-pieces"] }
      ]
    },
    flashcards: [
      ["What is the knapsack problem?", "Choose items, each with a weight and a value, so that the value is largest and the weight stays within a limit."],
      ["What does best[i, h] stand for in a knapsack table?", "The largest value from the first i items with a limit of h."],
      ["Which two choices make a knapsack cell?", "Leave the item: the cell above. Take it: the row above, w columns to the left, plus its value."],
      ["One knapsack row, filled downwards: what does that ensure?", "Each item is used at most once, because the smaller cells do not hold this item yet."],
      ["One knapsack row, filled upwards: what does that allow?", "Items may repeat, because the smaller cells may hold this item already."],
      ["Counting ways to pay: how do you count selections and not orders?", "Put the coins in the outer loop and the totals in the inner loop."],
      ["What is ways[0], and why?", "1: there is one way to make nothing, and every other count grows from it."],
      ["Why is int.MaxValue a poor value for \"impossible\"?", "Adding 1 wraps round to a huge negative number, and Math.Min then picks it."],
      ["What does a knapsack table cost?", "Number of items × the limit. A larger number as limit means more work, even with the same items."],
      ["When is it safe to be greedy by value per kilogram?", "When you may take part of an item, as with flour. With whole items it can fail."]
    ],
    quiz: [
      { q: "Items: 4 kg for £9, 3 kg for £6, 3 kg for £6. The limit is 6 kg. What is the best value?", opts: ["£9", "£12", "£15", "£21"], ans: 1, why: "The two 3 kg items fill the bag for 12; the 4 kg item leaves 2 kg that nothing fits." },
      { q: "You fill one row upwards by mistake in a 0/1 knapsack. What goes wrong?", opts: ["the program throws at the first item", "small totals are left at zero", "some items are counted more than once", "the last item is never considered"], ans: 2, why: "The cell you build on may already contain the same item in this round." },
      { q: "How many **selections** of 1p and 2p coins make 6p?", opts: ["3", "4", "6", "13"], ans: 1, why: "Zero, one, two or three 2p coins, and the rest in pennies; 13 is the number of orders." },
      { q: "50 items, and a limit of 2,000,000,000 grams. What helps most?", opts: ["filling the row downwards, not upwards", "using long in place of int for the cells", "keeping a memo in place of a table", "measuring the weights in larger units"], ans: 3, why: "The cost is items × limit, so dividing every weight by a common unit shortens the table." },
      { q: "In a table for **exactly** h, what must an unreachable cell hold?", opts: ["a value that marks it as impossible", "0, the same as cell 0", "the value of the cell to its left", "the weight of the smallest item"], ans: 0, why: "With 0 it would look like a real answer, and later cells would build on it." }
    ]
  });
  K.add({ tasks: {
    "D3.13-evening": { lesson: "D3.13", title: "Ten hours before the exam", tier: "core", minutes: 25, concepts: ["knapsack"],
      statement: ["Read the number of hours you have. Then read topics, one on each line, until an empty line: `name hours marks`.", "Print the most marks you can gain, each topic at most once, and on the next line the topics to study, in the order they were given and separated by spaces. If nothing fits, print 0 and then `nothing` in place of the topics.", "Several choices may be equally good. Decide from the last topic back to the first: when leaving a topic out gives just as much, leave it out. The last test has 30 topics, too many to try every subset."],
      starter: C`int limit = int.Parse(Console.ReadLine() ?? "0");
var topics = new List<(string Name, int Hours, int Marks)>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    topics.Add((p[0], int.Parse(p[1]), int.Parse(p[2])));
}
`,
      examples: [{ stdin: "10\nmocks 6 30\ncards 5 20\nnotes 5 20", out: "40\ncards notes" }],
      hidden: [{ stdin: "2\nessay 3 9", out: "0\nnothing" }, { stdin: "7\ncards 2 3\nessay 3 5\nmock 4 6\nmaps 6 9", out: "11\nessay mock" }, { stdin: "5\na 5 7\nb 2 3\nc 3 4", out: "7\na" }, { stdin: "0\na 1 1", out: "0\nnothing" }, { stdin: "60\n" + Array.from({ length: 30 }, function (_, i) { return "t" + (i + 1) + " " + (3 + (i * 7) % 11) + " " + (5 + (i * 13) % 17); }).join("\n"), out: "176\nt3 t6 t9 t11 t12 t14 t19 t20 t23 t27 t28" }],
      hints: ["The whole table: int[,] best = new int[topics.Count + 1, limit + 1]. Row i is about the first i topics.", "best[i, h] = best[i - 1, h]; and if the topic fits, the larger of that and best[i - 1, h - hours] + marks.", "Walk back for i from topics.Count to 1 with left = limit: if best[i, left] differs from best[i - 1, left], push the name and take its hours off left."],
      answer: C`int limit = int.Parse(Console.ReadLine() ?? "0");
var topics = new List<(string Name, int Hours, int Marks)>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    topics.Add((p[0], int.Parse(p[1]), int.Parse(p[2])));
}

int[,] best = new int[topics.Count + 1, limit + 1];    // the first i topics, at most h hours
for (int i = 1; i <= topics.Count; i++)
{
    var (_, hours, marks) = topics[i - 1];
    for (int h = 0; h <= limit; h++)
    {
        best[i, h] = best[i - 1, h];
        if (h >= hours) best[i, h] = Math.Max(best[i, h], best[i - 1, h - hours] + marks);
    }
}

var chosen = new Stack<string>();
int left = limit;
for (int i = topics.Count; i > 0; i--)
{
    if (best[i, left] == best[i - 1, left]) continue;
    chosen.Push(topics[i - 1].Name);
    left -= topics[i - 1].Hours;
}
Console.WriteLine(best[topics.Count, limit]);
Console.WriteLine(chosen.Count == 0 ? "nothing" : string.Join(" ", chosen));` },
    "D3.13-change": { lesson: "D3.13", title: "Change, two ways", tier: "core", minutes: 20, concepts: ["fewest-pieces", "counting-totals"],
      statement: ["Read one line of coin values, then one amount for each line until an empty line. There are as many coins of each value as you like.", "For each amount print the fewest coins that make it exactly, and in how many ways it can be made when the order of the coins does **not** matter: `10: 2 coins, 4 ways`. Count the ways in a `long`. Write `coins` and `ways` even for 1. If it cannot be made print `7: impossible`."],
      starter: C`int[] coins = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    int total = int.Parse(line);
}
`,
      examples: [{ stdin: "1 5 8\n10\n8", out: "10: 2 coins, 4 ways\n8: 1 coins, 3 ways" }, { stdin: "4 6\n7\n12", out: "7: impossible\n12: 2 coins, 2 ways" }],
      hidden: [{ stdin: "3\n0\n3\n4", out: "0: 0 coins, 1 ways\n3: 1 coins, 1 ways\n4: impossible" }, { stdin: "1 2 5 10 20 50 100 200\n200", out: "200: 1 coins, 73682 ways" }, { stdin: "1 2 5 10 20 50 100 200\n1000", out: "1000: 5 coins, 321335886 ways" }],
      rules: [uses(/\blong\b/, "Count the ways in a long.", "long")],
      hints: ["Two rows of length total + 1: int[] fewest and long[] ways. fewest[0] = 0, ways[0] = 1, every other fewest a large \"impossible\" value.", "Coins in the outer loop, totals t from c upwards in the inner loop.", "Inside: ways[t] += ways[t - c]; and fewest[t] = Math.Min(fewest[t], fewest[t - c] + 1). At the end ways[total] == 0 means impossible."],
      answer: C`int[] coins = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    int total = int.Parse(line);
    int[] fewest = new int[total + 1];
    Array.Fill(fewest, 1_000_000);
    fewest[0] = 0;
    long[] ways = new long[total + 1];
    ways[0] = 1;
    foreach (int c in coins)
        for (int t = c; t <= total; t++)
        {
            ways[t] += ways[t - c];
            fewest[t] = Math.Min(fewest[t], fewest[t - c] + 1);
        }
    Console.WriteLine(ways[total] == 0 ? $"{total}: impossible" : $"{total}: {fewest[total]} coins, {ways[total]} ways");
}` },
    "D3.13-teams": { lesson: "D3.13", title: "Two fair teams", tier: "stretch", minutes: 25, concepts: ["knapsack-order", "knapsack"],
      statement: ["Every player has a strength. Split them into two teams (of any size) so that the total strengths are as close as possible.", "Read one line of strengths and print the two totals, the smaller first, and the difference: `18 and 19, difference 1`.", "Budget: add 1 to `steps` for every total you look at, and print a second line, `within budget`, when `steps` is at most the number of players × (half of all the strengths + 1); otherwise `over budget`. The last test has 40 players: over a million million ways to split them."],
      starter: C`int[] strengths = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();
int all = strengths.Sum();
long steps = 0;

// which totals are possible?

Console.WriteLine(steps <= (long)strengths.Length * (all / 2 + 1) ? "within budget" : "over budget");
`,
      examples: [{ stdin: "9 4 7 12 5", out: "18 and 19, difference 1\nwithin budget" }],
      hidden: [{ stdin: "10 1 1", out: "2 and 10, difference 8\nwithin budget" }, { stdin: "6", out: "0 and 6, difference 6\nwithin budget" }, { stdin: "8 8 8 8", out: "16 and 16, difference 0\nwithin budget" }, { stdin: "3 3 3 5 5 5 7 20", out: "25 and 26, difference 1\nwithin budget" }, { stdin: Array.from({ length: 40 }, function (_, i) { return 50 + (i * 29) % 97; }).join(" "), out: "1979 and 1980, difference 1\nwithin budget" }],
      rules: [uses(/steps\s*(\+\+|\+=)|\+\+\s*steps/, "Count the totals you look at in steps.")],
      hints: ["can[t] is true when some of the players add up to exactly t. can[0] is true. The array is all / 2 + 1 long.", "For each strength s, for t from all / 2 down to s: steps++; if can[t - s] then can[t] = true.", "The smaller team is the largest t with can[t]: Array.LastIndexOf(can, true). The other has the rest."],
      answer: C`int[] strengths = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();
int all = strengths.Sum();
long steps = 0;

bool[] can = new bool[all / 2 + 1];
can[0] = true;
foreach (int s in strengths)
    for (int t = all / 2; t >= s; t--)    // downwards: each player once
    {
        steps++;
        if (can[t - s]) can[t] = true;
    }
int smaller = Array.LastIndexOf(can, true);
Console.WriteLine($"{smaller} and {all - smaller}, difference {all - 2 * smaller}");

Console.WriteLine(steps <= (long)strengths.Length * (all / 2 + 1) ? "within budget" : "over budget");` }
  }, cards: {
    "uD313-best": { title: "The best that fits", lesson: "D3.13", concepts: ["knapsack"], kind: "predict",
      vary: function (r) {
        var w = [], v = []; for (var i = 0; i < 3; i++) { w.push(2 + r(4)); v.push(2 + r(8)); }
        var limit = Math.max(w[0] + w[1], w[1] + w[2]) - r(2);
        return { prompt: "What does this print?", label: "three items, limit " + limit, params: [],
          src: "int[] kg = { " + w.join(", ") + " }, pounds = { " + v.join(", ") + " };\nint limit = " + limit + ";\nint[,] best = new int[4, limit + 1];\nfor (int i = 1; i <= 3; i++)\n    for (int h = 0; h <= limit; h++)\n    {\n        best[i, h] = best[i - 1, h];\n        if (h >= kg[i - 1])\n            best[i, h] = Math.Max(best[i, h], best[i - 1, h - kg[i - 1]] + pounds[i - 1]);\n    }\nConsole.WriteLine(best[3, limit]);",
          hint: "You need not fill the table: try the choices of items that stay within the limit, each item once." };
      } },
    "uD313-once": { title: "Once, or again and again?", lesson: "D3.13", concepts: ["knapsack-order"], kind: "predict",
      vary: function (r, n) {
        var w = 2 + r(2), v = 3 + r(6), limit = 6 + r(2), down = n % 2 === 0;
        return { prompt: "What does this print?", label: down ? "the row filled downwards" : "the row filled upwards", params: [],
          src: "int[] best = new int[" + (limit + 1) + "];\n" + (down
            ? "for (int h = " + limit + "; h >= " + w + "; h--)"
            : "for (int h = " + w + "; h <= " + limit + "; h++)") + "\n    best[h] = Math.Max(best[h], best[h - " + w + "] + " + v + ");\nConsole.WriteLine(string.Join(\" \", best));",
          hint: "Has best[h - " + w + "] been changed yet, in this same loop, when you read it?" };
      } },
    "uD313-ways": { title: "Count the ways", lesson: "D3.13", concepts: ["counting-totals"], kind: "write",
      vary: function (r, n) {
        var coins = pick(r, [[1, 2, 5], [2, 3, 5], [1, 3, 4], [2, 5, 10]]), orders = n % 2 === 1;
        var ways = function (m) {
          var t = [1], i, k; for (i = 1; i <= m; i++) t[i] = 0;
          if (orders) for (i = 1; i <= m; i++) coins.forEach(function (c) { if (i >= c) t[i] += t[i - c]; });
          else for (k = 0; k < 3; k++) for (i = coins[k]; i <= m; i++) t[i] += t[i - coins[k]];
          return String(t[m]);
        };
        var head = "int total = int.Parse(Console.ReadLine() ?? \"0\");\nConsole.WriteLine(Ways(total));\n", set = coins.join(", ");
        return { prompt: "Write `static long Ways(int total)`: in how many ways can coins of " + coins[0] + ", " + coins[1] + " and " + coins[2] + " make the total? " + (orders ? "The **order** counts: a + b and b + a are two ways." : "The order does **not** count: a + b and b + a are the same way.") + " The starter calls it.",
          label: orders ? "orders" : "selections", params: [set],
          starter: head,
          cases: [coins[0] + coins[1], 0, 10, 12, 30].map(function (m) { return { stdin: String(m), out: ways(m) }; }),
          rules: [{ id: "sig", test: function (s) { return /static\s+long\s+Ways\s*\(\s*int/.test(s); }, msg: "Write static long Ways(int total)." }],
          hint: orders ? "Totals in the outer loop, coins in the inner one. ways[0] = 1." : "Coins in the outer loop, totals in the inner one, upwards. ways[0] = 1.",
          answer: head + "\nstatic long Ways(int total)\n{\n    long[] ways = new long[total + 1];\n    ways[0] = 1;\n" + (orders
            ? "    for (int t = 1; t <= total; t++)\n        foreach (int c in new[] { " + set + " })\n            if (t >= c) ways[t] += ways[t - c];\n"
            : "    foreach (int c in new[] { " + set + " })\n        for (int t = c; t <= total; t++) ways[t] += ways[t - c];\n") + "    return ways[total];\n}" };
      } },
    "uD313-fewest": { title: "The fewest coins", lesson: "D3.13", concepts: ["fewest-pieces"], kind: "write",
      vary: function (r) {
        var coins = pick(r, [[1, 4, 5], [1, 5, 8], [3, 5, 7], [4, 6, 9], [2, 7, 9]]), set = coins.join(", ");
        var few = function (m) { var t = [0]; for (var i = 1; i <= m; i++) { t[i] = Infinity; coins.forEach(function (c) { if (i >= c) t[i] = Math.min(t[i], t[i - c] + 1); }); } return t[m] === Infinity ? "-1" : String(t[m]); };
        var head = "int total = int.Parse(Console.ReadLine() ?? \"0\");\nConsole.WriteLine(Fewest(total));\n";
        return { prompt: "Write `static int Fewest(int total)`: the smallest number of coins of " + coins[0] + ", " + coins[1] + " and " + coins[2] + " that make the total exactly, or -1 if it cannot be done. The starter calls it.",
          label: "coins " + set, params: [set],
          starter: head,
          cases: [2 * coins[1], 1, 0, coins[0] + coins[2] + 1, 47].map(function (m) { return { stdin: String(m), out: few(m) }; }),
          rules: [{ id: "sig", test: function (s) { return /static\s+int\s+Fewest\s*\(\s*int/.test(s); }, msg: "Write static int Fewest(int total)." }],
          hint: "Cell 0 is 0, every other cell starts as a large \"impossible\" value. Then the smaller of t[i] and t[i - c] + 1.",
          answer: head + "\nstatic int Fewest(int total)\n{\n    const int Impossible = 1_000_000;\n    int[] fewest = new int[total + 1];\n    Array.Fill(fewest, Impossible);\n    fewest[0] = 0;\n    for (int t = 1; t <= total; t++)\n        foreach (int c in new[] { " + set + " })\n            if (t >= c) fewest[t] = Math.Min(fewest[t], fewest[t - c] + 1);\n    return fewest[total] >= Impossible ? -1 : fewest[total];\n}" };
      } }
  } });

  /* ================================================================
     D3.14 Finding text fast
     ================================================================ */
  /* a mismatch, and where the word goes next: the kept part is shaded */
  function shiftFig(text, word, at, matched, keep, cap) {
    var S = 30, X = 92, items = [];
    function row(y, label, s, from, tone) {
      items.push({ text: [X - 12, y + S / 2 + 1], t: label, pos: "w", size: 12 });
      s.split("").forEach(function (c, i) {
        var x = X + (from + i) * S, k = tone(i);
        items.push({ poly: [[x, y], [x + S, y], [x + S, y + S], [x, y + S]], close: true, c: "line", w: 1, fill: k || "none", alpha: k ? 0.35 : 0 });
        items.push({ text: [x + S / 2, y + S / 2 + 1], t: c, pos: "c", b: !!k, size: 13 });
      });
    }
    var bad = at + matched;
    row(10, "text", text, 0, function (i) { return i === bad ? "danger" : i >= bad - keep && i < bad ? "good" : null; });
    row(50, "word, now", word, at, function (i) { return i === matched ? "danger" : i >= matched - keep && i < matched ? "good" : null; });
    row(90, "word, next", word, at + matched - keep, function (i) { return i < keep ? "good" : null; });
    return { fig: { w: X + Math.max(text.length, at + matched - keep + word.length) * S + 14, h: 132, items: items, cap: cap } };
  }
  /* 3,000 letters that look random, then 1,000 of them again */
  var COMEBACK = (function () {
    var x = 7, o = "";
    for (var i = 0; i < 3000; i++) { x = (x * 1103 + 12345) % 65521; o += "abcd"[x % 4]; }
    return o + o.slice(1500, 2500);
  })();
  /* the prefix table, the way every listing here builds it */
  var PREFIX = C`static int[] PrefixTable(string word)
{
    int[] prefix = new int[word.Length];
    int k = 0;                                       // letters of the start matched so far
    for (int i = 1; i < word.Length; i++)
    {
        while (k > 0 && word[i] != word[k]) k = prefix[k - 1];
        if (word[i] == word[k]) k++;
        prefix[i] = k;
    }
    return prefix;
}`;
  K.add({ concepts: {
    "naive-search": { name: "Searching letter by letter", lesson: "D3.14", about: "try every start; what a mismatch throws away" },
    "prefix-table": { name: "The prefix table", lesson: "D3.14", about: "the longest start of the word that is also the end of each piece" },
    "kmp-search": { name: "Searching without going back", lesson: "D3.14", about: "after a mismatch, keep what the table says still fits" },
    "rolling-hash": { name: "Rolling hashes", lesson: "D3.14", about: "a number for each window, updated from the last one" }
  } });
  lesson("D3.14", {
    notes: [
      page("The problem it solves"),
      { ul: [ "To find a word in a text you try every start, and compare letter by letter. For ordinary text that is fine. For some text it is not." ] },
      run("naive", "the same method on two texts of 2,000 letters", C`string easy = string.Concat(Enumerable.Repeat("the cat sat on a mat ", 96))[..2000];
string hard = new string('a', 2000);
Console.WriteLine($"easy: {Compares(easy, "mattress"),7:N0} compares");
Console.WriteLine($"hard: {Compares(hard, new string('a', 99) + "b"),7:N0} compares");

static int Compares(string text, string word)
{
    int compares = 0;
    for (int start = 0; start + word.Length <= text.Length; start++)
    {
        int k = 0;
        while (k < word.Length)
        {
            compares++;
            if (text[start + k] != word[k]) break;
            k++;
        }
        if (k == word.Length) return compares;
    }
    return compares;
}`),
      { ul: [
        "In the easy text nearly every start fails at the first letter.",
        "In the hard one each start matches 99 letters and then fails. The next start reads **the same letters again**. The cost is O(n × m), for n letters of text and m of the word.",
        "Hard texts are real: DNA has four letters, a scanned page is mostly white, and a log file repeats itself.",
        "The **Knuth–Morris–Pratt** method (KMP) never goes back in the text."
      ] },
      page("Core idea"),
      { h: "What a mismatch already tells you" },
      shiftFig("ABABABC", "ABABC", 0, 4, 2, "Four letters match, then A is not C. The last two letters read, AB, are also the start of the word. So the word moves two places, and AB need not be read again."),
      { ul: [
        "After four matching letters you **know** the text there: it is `ABAB`, the start of your own word.",
        "So the question \"how far may I move the word?\" has nothing to do with the text. It is about the word: how long is the longest **start** of `ABAB` that is also its **end**? `AB`: 2.",
        "Work that out for every piece in advance. This is the **prefix table**."
      ] },
      run("prefix", "straight from the definition: slow, but clear", C`string word = "ABABC";
for (int length = 1; length <= word.Length; length++)
{
    string piece = word[..length];
    int keep = length - 1;                  // shorter than the piece itself
    while (!piece.EndsWith(word[..keep], StringComparison.Ordinal)) keep--;
    Console.WriteLine($"{piece,-5} {keep}  {(keep == 0 ? "-" : word[..keep])}");
}`),
      { h: "The search" },
      run("kmp", "the text index i only ever goes forwards", C`string text = "ABABABCABABC", word = "ABABC";
int[] prefix = PrefixTable(word);
Console.WriteLine($"table: {string.Join(" ", prefix)}");

int k = 0;                                           // letters of the word matched so far
for (int i = 0; i < text.Length; i++)
{
    while (k > 0 && text[i] != word[k]) k = prefix[k - 1];   // keep what still fits
    if (text[i] == word[k]) k++;
    if (k == word.Length)
    {
        Console.WriteLine($"found at {i - word.Length + 1}");
        k = prefix[k - 1];                           // go on: the next match may overlap
    }
}

${PREFIX}`),
      { ul: [
        "`k` is how many letters of the word match, ending at letter i of the text.",
        "Same letter: k grows. Different: k falls to `prefix[k - 1]`, and the **same** letter is tried again, perhaps several times, until something fits or k is 0.",
        "`PrefixTable` is the same loop. It searches for the word **in itself**, starting one letter later."
      ] },

      page("Rules"),
      { ul: [
        "`prefix[i]` is the length of the longest start of the word that is also an end of `word[0..i]` (letter i included), and is **shorter** than that piece.",
        "`prefix[0]` is always 0.",
        "After k matched letters, the entry you need is `prefix[k - 1]`: the piece of k letters ends at index k − 1.",
        "The table depends on the word only. One table serves any number of texts."
      ] },
      run("trace", "k after each letter of the text", C`string text = "AABAACAABAAB", word = "AABAAB";
int[] prefix = PrefixTable(word);
var ks = new List<int>();
int k = 0;
foreach (char c in text)
{
    if (k == word.Length) k = prefix[k - 1];
    while (k > 0 && c != word[k]) k = prefix[k - 1];
    if (c == word[k]) k++;
    ks.Add(k);
}
Console.WriteLine("text   " + string.Join(" ", text.ToCharArray()));
Console.WriteLine("k      " + string.Join(" ", ks));
Console.WriteLine("prefix " + string.Join(" ", prefix));

${PREFIX}`),
      { ul: [ "At `C` five letters had matched. k falls 5 → 2 → 1 → 0, all at one letter of the text. k reaches 6 at the end: a match." ] },
      { h: "Why it is linear" },
      { ul: [
        "k goes up by at most 1 for each letter of the text: at most n times in all.",
        "Every fallback makes k smaller. It cannot fall more often than it has risen.",
        "So there are at most n rises and n falls: **O(n)**, and O(m) for the table. O(n + m) together, whatever the text."
      ] },
      { table: { head: ["Method", "Worst case", "Extra memory", "Reads the text"], rows: [
        ["letter by letter", "O(n × m)", "none", "goes back after a mismatch"],
        ["KMP", "O(n + m)", "O(m), the table", "forwards only"],
        ["rolling hash", "O(n × m) if nearly every window has to be compared; usually O(n + m)", "O(1)", "each letter twice: in and out"]
      ] } },

      page("Variations"),
      { h: "A number for each window" },
      { ul: [
        "Another idea, by **Rabin and Karp**: give every window of m letters a number, its **hash** (12.10). Compare numbers, not letters.",
        "The trick is the **rolling hash**: get the next window's number from the last one, in one step."
      ] },
      run("digits", "with digits you can see it: drop the 3, move up, add the 2", C`string text = "3141592";
int hash = 314;
Console.WriteLine($"{text[..3]} {hash}");
for (int i = 3; i < text.Length; i++)
{
    int leaving = text[i - 3] - '0', coming = text[i] - '0';
    hash = (hash - leaving * 100) * 10 + coming;
    Console.WriteLine($"{text[(i - 2)..(i + 1)]} {hash}");
}`),
      run("hash", "letters are digits too, in a larger base and with a remainder", C`string text = "the cat sat on the mat", word = "the";
const long Base = 65536, M = 1_000_000_007;       // a char is below 65,536; M is a prime
int m = word.Length;
long power = 1;
for (int i = 1; i < m; i++) power = power * Base % M;

long target = 0, window = 0;
for (int i = 0; i < m; i++)
{
    target = (target * Base + word[i]) % M;
    window = (window * Base + text[i]) % M;
}
for (int start = 0; ; start++)
{
    if (window == target && string.CompareOrdinal(text, start, word, 0, m) == 0)
        Console.WriteLine($"found at {start}");
    if (start + m == text.Length) break;
    window = (window - text[start] * power % M + M) % M;        // the first letter leaves
    window = (window * Base + text[start + m]) % M;             // the next one comes in
}`),
      { ul: [
        "The numbers would get too long, so only the **remainder** by a large prime is kept.",
        "Different windows can have the same remainder: a **collision**. So equal numbers mean \"look closely\", and then the letters are compared.",
        "`+ M` before the last `%`: in C# the remainder of a negative number is negative."
      ] },
      { h: "Where hashes win: a piece that comes back" },
      run("repeat", "the first six letters in a row that occur twice", C`string text = "to be here, or not to be here";
const long Base = 65536, M = 1_000_000_007;
const int Size = 6;
long power = 1, hash = 0;
for (int i = 1; i < Size; i++) power = power * Base % M;
var seen = new Dictionary<long, List<int>>();
for (int i = 0; i < text.Length; i++)
{
    if (i >= Size) hash = (hash - text[i - Size] * power % M + M) % M;
    hash = (hash * Base + text[i]) % M;
    int start = i - Size + 1;
    if (start < 0) continue;
    if (!seen.TryGetValue(hash, out var starts)) seen[hash] = starts = new List<int>();
    foreach (int s in starts)
        if (string.CompareOrdinal(text, s, text, start, Size) == 0)
        {
            Console.WriteLine($"\"{text.Substring(start, Size)}\" at {s} and {start}");
            return;
        }
    starts.Add(start);
}
Console.WriteLine("nothing comes back");`),
      { ul: [ "KMP needs to know the word first. Here there are 24 possible words. A dictionary of hashes checks them all in one pass, and no strings are made for them. Tools that look for copied text work like this." ] },
      { h: "Text that arrives a letter at a time" },
      run("stream", "nothing is kept but k, so the text can be a stream", C`string word = "STOP";
int[] prefix = PrefixTable(word);
int k = 0, read = 0;
foreach (char c in Letters())
{
    read++;
    while (k > 0 && c != word[k]) k = prefix[k - 1];
    if (c == word[k]) k++;
    if (k == word.Length) break;
}
Console.WriteLine($"{word} after {read} letters");

static IEnumerable<char> Letters()      // stands for a network or a file
{
    while (true) foreach (char c in "SSTSTOSTOP") yield return c;
}

${PREFIX}`),
      { h: "What a word is made of" },
      run("unit", "the last entry of the table shows the repeat", C`foreach (string word in new[] { "abcabcabc", "aaaa", "abcab" })
{
    int[] prefix = PrefixTable(word);
    int unit = word.Length - prefix[^1];
    Console.WriteLine(word.Length % unit == 0 && unit < word.Length
        ? $"{word}: {word[..unit]} × {word.Length / unit}"
        : $"{word}: not a repeat");
}

${PREFIX}`),
      { ul: [ "`abcabcabc` starts and ends with the same 6 letters. Move it by the other 3 and it lies on itself, so those 3 letters are the unit." ] },
      { h: "What you will really write" },
      run("library", "IndexOf for one word, SearchValues for many", C`using System.Buffers;

string text = "the cat sat on the mat";
for (int at = text.IndexOf("at", StringComparison.Ordinal); at >= 0; at = text.IndexOf("at", at + 1, StringComparison.Ordinal))
    Console.Write($"{at} ");
Console.WriteLine();

SearchValues<string> words = SearchValues.Create(["dog", "mat", "sat"], StringComparison.Ordinal);
int first = text.AsSpan().IndexOfAny(words);
Console.WriteLine($"{first}: {text.Substring(first, 3)}");`),
      { ul: [
        "`text.IndexOf(word)` without a comparison uses the rules of the current **culture**, not plain letters. For a search say `StringComparison.Ordinal` (5.6).",
        "`SearchValues` prepares a set of words once and then looks for all of them together. Make it once, and keep it.",
        "For many words with the same beginnings, a trie (D3.3) does the job."
      ] },

      page("Under the hood"),
      run("measure", "compares with the text: letter by letter, and KMP", C`string repeats = string.Concat(Enumerable.Range(0, 3000).Select(i => "ACGT"[i * i % 7 % 4]));
foreach (var (name, text, word) in new[]
{
    ("repeats", repeats, repeats[2000..2040]),
    ("aaaa", new string('a', 3000), new string('a', 39) + "b")
})
    Console.WriteLine($"{name}: letter by letter {Naive(text, word),7:N0}, KMP {Kmp(text, word),5:N0}");

static int Naive(string text, string word)
{
    int compares = 0;
    for (int start = 0; start + word.Length <= text.Length; start++)
        for (int k = 0; k < word.Length; k++)
        {
            compares++;
            if (text[start + k] != word[k]) break;
        }
    return compares;
}

static int Kmp(string text, string word)
{
    int[] prefix = PrefixTable(word);
    int compares = 0, k = 0;
    foreach (char c in text)
    {
        while (true)
        {
            compares++;
            if (c == word[k]) { k++; break; }
            if (k == 0) break;
            k = prefix[k - 1];
        }
        if (k == word.Length) k = prefix[k - 1];
    }
    return compares;
}

${PREFIX}`),
      { ul: [
        "KMP stays below 2 compares a letter on any text. Letter by letter depends on the text.",
        "Even so, `IndexOf` is what you should call. Today's .NET tests many letters at once with **vector** instructions: one machine instruction for a block of letters. Ordinary text is searched faster than by any loop of yours.",
        "Write KMP when the text arrives letter by letter, when you need the table itself, or when somebody else chooses the text and could pick a hard one."
      ] },

      page("Pitfalls"),
      { h: "A letter against a text — CS0019" },
      run("pit-char", "text[i] is a char, \"b\" is a string", C`string text = "abc";
int found = -1;
for (int i = 0; i < text.Length; i++)
    if (text[i] == "b") found = i;
Console.WriteLine(found);`),
      "Single quotes for a letter: `'b'`. To compare a piece with a string use `text.AsSpan(i).StartsWith(\"b\")` or `string.CompareOrdinal`.",
      { h: "Starting too near the end — IndexOutOfRangeException" },
      run("pit-end", "the last starts have no room for the word", C`string text = "banana", word = "nab";
for (int start = 0; start < text.Length; start++)
{
    int k = 0;
    while (k < word.Length && text[start + k] == word[k]) k++;
    if (k == word.Length) Console.WriteLine($"found at {start}");
}`),
      "The last start with room is `text.Length - word.Length`. The loop runs while `start + word.Length <= text.Length`.",
      { h: "Matches that overlap" },
      run("pit-overlap", "ana is in banana twice", C`string text = "banana", word = "ana";
int count = 0, at = 0;
while ((at = text.IndexOf(word, at, StringComparison.Ordinal)) >= 0)
{
    count++;
    at += word.Length;
}
Console.WriteLine(count);`),
      "Jumping over the whole match loses the one that begins inside it. Go on from `at + 1`; in KMP, `k = prefix[k - 1]` and not `k = 0`. Decide which count you want: replacing text needs matches that do **not** overlap.",
      { h: "Equal numbers, different letters" },
      run("pit-collision", "a small remainder, and no second look", C`Console.WriteLine($"cat {Hash("cat")}, map {Hash("map")}, dog {Hash("dog")}");
string text = "a map of the town";
for (int i = 0; i + 3 <= text.Length; i++)
    if (Hash(text.Substring(i, 3)) == Hash("cat")) Console.WriteLine($"cat at {i}?");

static int Hash(string s)
{
    int h = 0;
    foreach (char c in s) h = (h * 10 + c) % 83;
    return h;
}`),
      "A large prime makes this rare, never impossible. Compare the letters whenever the numbers agree. And do not use `string.GetHashCode()` for this: it cannot be rolled, and it changes from one run of a program to the next.",

      page("Choosing"),
      { table: { head: ["You want to find", "Use"], rows: [
        ["one word in a text", "`IndexOf` with `Ordinal`, or `Contains`"],
        ["any of several words", "`SearchValues<string>`, or a trie (D3.3)"],
        ["a word in a stream, or in a text built to be hard", "KMP"],
        ["a piece that occurs twice, or in both of two texts", "a rolling hash and a dictionary"],
        ["a pattern: \"three digits and a dash\"", "a regular expression (5.8)"],
        ["a word that is nearly right", "edit distance (D3.12)"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 5.1 strings; 12.10 hashing and collisions; D3.3 tries; D3.5 windows that slide.",
        "**Next:** D3.15 asks you to spot when a problem is a text search.",
        "**AQA:** 4.2.6.1 hash tables; 4.4.4.3 order of complexity: O(n × m) against O(n + m)."
      ] },
      page("Good practice"),
      { ul: [
        "Call the library first. Write your own search only for a reason you can name.",
        "Test with: no match, a match at 0, a match at the very end, overlapping matches, a word longer than the text.",
        "Decide what an empty word means. `\"abc\".IndexOf(\"\")` answers 0; the KMP loop here needs at least one letter.",
        "Say `Ordinal`. Then the answer is the same on every computer."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Every place it occurs*, *The repeating unit* and *The phrase that comes back*." ] },
      page("Quick reference"),
      run("qr", "build the table, then search", C`string text = "xababab", word = "abab";
int[] p = new int[word.Length];
for (int i = 1, k = 0; i < word.Length; i++)
{
    while (k > 0 && word[i] != word[k]) k = p[k - 1];
    if (word[i] == word[k]) k++;
    p[i] = k;
}
for (int i = 0, k = 0; i < text.Length; i++)
{
    while (k > 0 && text[i] != word[k]) k = p[k - 1];
    if (text[i] == word[k]) k++;
    if (k < word.Length) continue;
    Console.Write($"{i - k + 1} ");
    k = p[k - 1];
}
Console.WriteLine();`),
      { ul: [
        "`p[i]`: the longest start that is also an end of the first i + 1 letters.",
        "Mismatch: `k = p[k - 1]`, and try the same letter again.",
        "Rolling hash: `(hash - leaving * power) * Base + coming`, all with `% M`, then compare the letters.",
        "Everyday work: `text.IndexOf(word, StringComparison.Ordinal)`."
      ] },
      { table: { head: ["Problem", "Means", "Page"], rows: [
        ["CS0019", "a `char` compared with a `string`", "Pitfalls"],
        ["IndexOutOfRangeException", "a start with no room for the word", "Pitfalls"],
        ["too few matches", "overlapping ones were jumped over", "Pitfalls"],
        ["a match that is not one", "hashes compared, letters not", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`string word = "ABACABA";
int[] p = new int[word.Length];
int k = 0;
for (int i = 1; i < word.Length; i++)
{
    while (k > 0 && word[i] != word[k]) k = p[k - 1];
    if (word[i] == word[k]) k++;
    p[i] = k;
}
Console.WriteLine(string.Join(" ", p));`, why: "ABA starts and ends with A; ABACAB starts and ends with AB; the whole word starts and ends with ABA.", concepts: ["prefix-table"] },
        { id: "p2", src: C`string text = "aabaab", word = "aaa";
int compares = 0;
for (int start = 0; start + word.Length <= text.Length; start++)
    for (int k = 0; k < word.Length; k++)
    {
        compares++;
        if (text[start + k] != word[k]) break;
    }
Console.WriteLine(compares);`, why: "The four starts compare 3, 2, 1 and 3 letters before they fail.", concepts: ["naive-search"] },
        { id: "p3", src: C`string text = "27182";
int hash = 27;
Console.Write($"{hash % 7} ");
for (int i = 2; i < text.Length; i++)
{
    hash = (hash - (text[i - 2] - '0') * 10) * 10 + (text[i] - '0');
    Console.Write($"{hash % 7} ");
}
Console.WriteLine();`, why: "The windows are 27, 71, 18 and 82; the remainders by 7 are 6, 1, 4 and 5.", concepts: ["rolling-hash"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that the search keeps as much of the word as still fits.", src: C`string text = "ACACACAGT", word = "ACACAG";
int[] prefix = { 0, 0, 1, 2, 3, 0 };
int k = 0;
for (int i = 0; i < text.Length; i++)
{
    while (k > 0 && text[i] != word[k]) k = @@;
    if (text[i] == word[k]) k++;
    if (k == word.Length) { Console.WriteLine(i - word.Length + 1); break; }
}`, out: "2", answer: "prefix[k - 1]", concepts: ["kmp-search"] },
        { id: "f2", q: "The window holds three digits. Fill the gap with the value the first digit had, so that it can leave.", src: C`string text = "90210";
int window = 902;
for (int i = 3; i < text.Length; i++)
{
    int leaving = text[i - 3] - '0', coming = text[i] - '0';
    window = (window - @@) * 10 + coming;
    Console.Write($"{window} ");
}
Console.WriteLine();`, out: "21 210", answer: "leaving * 100", concepts: ["rolling-hash"] }
      ],
      bug: [
        { id: "b1", q: "The word aa is in aaaa three times: at 0, 1 and 2.", src: C`string text = "aaaa", word = "aa";
int[] prefix = { 0, 1 };
int k = 0;
for (int i = 0; i < text.Length; i++)
{
    while (k > 0 && text[i] != word[k]) k = prefix[k - 1];
    if (text[i] == word[k]) k++;
    if (k < word.Length) continue;
    Console.Write($"{i - 1} ");
    k = 0;
}
Console.WriteLine();`, out: "0 1 2", fixedText: "prints 0 1 2", why: "k = 0 forgets the last a, which begins the next match. After a match go on with k = prefix[k - 1].", concepts: ["kmp-search"] },
        { id: "b2", q: "The table of abab is 0 0 1 2.", src: C`string word = "abab";
int[] p = new int[4];
int k = 0;
for (int i = 0; i < 4; i++)
{
    while (k > 0 && word[i] != word[k]) k = p[k - 1];
    if (word[i] == word[k]) k++;
    p[i] = k;
}
Console.WriteLine(string.Join(" ", p));`, out: "0 0 1 2", fixedText: "prints 0 0 1 2", why: "From i = 0 the word is compared with itself in the same place, so every letter matches. Start at i = 1: the piece must be shorter than the whole.", concepts: ["prefix-table"] }
      ]
    },
    flashcards: [
      ["Searching letter by letter: what is the worst case, and for which texts?", "O(n × m): when nearly every start matches many letters before it fails, as in aaaa…"],
      ["What does prefix[i] hold in the KMP method?", "The length of the longest start of the word that is also an end of its first i + 1 letters, and shorter than them."],
      ["KMP: k letters match, and the next one does not. What now?", "Set k = prefix[k − 1] and try the same text letter again, until it fits or k is 0."],
      ["Why is KMP O(n), although it has a loop within a loop?", "k rises at most n times, and each fallback lowers it. So there are at most n fallbacks in all."],
      ["Which part of a search does the prefix table depend on?", "Only on the word. One table can be used for any number of texts."],
      ["What is a rolling hash?", "A number for a window of text that is updated in one step: the leaving letter out, the coming letter in."],
      ["Two windows have the same hash. What must you do, and why?", "Compare the letters: different windows can have equal hashes, a collision."],
      ["How do you get every overlapping match with KMP?", "After a match set k = prefix[k − 1], not 0."],
      ["Which comparison do you pass to IndexOf for a plain letter-by-letter search?", "StringComparison.Ordinal. Without it, searching for a string uses the current culture's rules."],
      ["When is a rolling hash better than KMP?", "When the word is not known in advance: which piece of m letters occurs twice?"]
    ],
    quiz: [
      { q: "The word is `ABCABD`. Five letters matched and the sixth did not. How many stay matched?", opts: ["0", "2", "3", "5"], ans: 1, why: "The first five letters, ABCAB, start and end with AB, so two letters still fit." },
      { q: "Which text makes the letter-by-letter search for `aaab` do the most work?", opts: ["`bbbbbbbbbbbb`", "`abcdabcdabcd`", "`aaaaaaaaaaaa`", "`baabbaabbaab`"], ans: 2, why: "Every start matches three letters before the fourth one fails." },
      { q: "Why does a rolling hash keep a **remainder**?", opts: ["so that the number stays small", "so that no two windows are equal", "so that the order of letters is lost", "so that spaces are left out"], ans: 0, why: "The full number would grow with the length of the window and overflow a long." },
      { q: "In C#, what is `-3 % 7`?", opts: ["4", "3", "-3", "it throws"], ans: 2, why: "The remainder takes the sign of the left side; that is why a rolling hash adds M first." },
      { q: "A log is read from the network one letter at a time and is not stored. Which search fits?", opts: ["letter by letter, from every start", "KMP, with its count of matched letters", "IndexOf on each letter as it arrives", "sorting the letters, then a binary search"], ans: 1, why: "KMP never goes back in the text: it only needs the table and k." }
    ]
  });
  K.add({ tasks: {
    "D3.14-every": { lesson: "D3.14", title: "Every place it occurs", tier: "core", minutes: 25, concepts: ["kmp-search", "naive-search"],
      statement: ["Read a word, then a text, one line each. Print every index at which the word begins in the text, matches that overlap included, separated by spaces. Print `none` when there is no match. Write the search yourself, without `IndexOf` or another ready-made search.", "Budget: add 1 to `compares` each time you compare a letter **of the text** with a letter of the word. Building your table does not count. Then print `within budget` when that is at most 3 × the length of the text, otherwise `over budget`. In the last test the text has 6,000 letters and the word 1,000, all nearly the same."],
      starter: C`string word = Console.ReadLine() ?? "";
string text = Console.ReadLine() ?? "";
long compares = 0;

// the table of the word, then one walk through the text

Console.WriteLine(compares <= 3L * text.Length ? "within budget" : "over budget");
`,
      examples: [{ stdin: "ana\nbanana", out: "1 3\nwithin budget" }, { stdin: "dog\nthe cat", out: "none\nwithin budget" }],
      hidden: [{ stdin: "a\naaa", out: "0 1 2\nwithin budget" }, { stdin: "ABABC\nABABABCABABC", out: "2 7\nwithin budget" }, { stdin: "longword\nlong", out: "none\nwithin budget" }, { stdin: times("a", 999) + "b\n" + times("a", 5999) + "b", out: "5000\nwithin budget" }],
      rules: [uses(/compares\s*(\+\+|\+=)|\+\+\s*compares/, "Count the compares with the text in compares."), noUse(/IndexOf|Contains\s*\(|StartsWith|Regex|CompareOrdinal|SequenceEqual/, "Write the search yourself: no IndexOf, Contains or StartsWith.")],
      hints: ["int[] prefix: for i from 1, k falls to prefix[k - 1] while word[i] != word[k]; then k++ if they are equal; prefix[i] = k.", "The search is the same loop over the text from i = 0. Put compares++ before each comparison of text[i] with word[k].", "One way to count exactly: while (true) { compares++; if (text[i] == word[k]) { k++; break; } if (k == 0) break; k = prefix[k - 1]; }"],
      answer: C`string word = Console.ReadLine() ?? "";
string text = Console.ReadLine() ?? "";
long compares = 0;

int[] prefix = PrefixTable(word);
var found = new List<int>();
int k = 0;
for (int i = 0; i < text.Length; i++)
{
    while (true)
    {
        compares++;
        if (text[i] == word[k]) { k++; break; }
        if (k == 0) break;
        k = prefix[k - 1];
    }
    if (k < word.Length) continue;
    found.Add(i - word.Length + 1);
    k = prefix[k - 1];
}
Console.WriteLine(found.Count == 0 ? "none" : string.Join(" ", found));

Console.WriteLine(compares <= 3L * text.Length ? "within budget" : "over budget");

${PREFIX}` },
    "D3.14-unit": { lesson: "D3.14", title: "The repeating unit", tier: "core", minutes: 20, concepts: ["prefix-table"],
      statement: ["Read words, one on each line, until an empty line. For each print its prefix table, the numbers separated by spaces. Then, on the next line, say what it is made of: `abc x 3` when the whole word is one shorter unit repeated, otherwise `no repeat`. Use the shortest unit."],
      starter: C`string? word;
while ((word = Console.ReadLine()) is not null && word != "")
{
}
`,
      examples: [{ stdin: "abcabcabc\nabcab", out: "0 0 0 1 2 3 4 5 6\nabc x 3\n0 0 0 1 2\nno repeat" }],
      hidden: [{ stdin: "aaaa", out: "0 1 2 3\na x 4" }, { stdin: "z", out: "0\nno repeat" }, { stdin: "ababab\nabacabac", out: "0 0 1 2 3 4\nab x 3\n0 0 1 0 1 2 3 4\nabac x 2" }, { stdin: "aabaaab", out: "0 1 0 1 2 2 3\nno repeat" }],
      hints: ["Two steps: static int[] PrefixTable(string word), then the test for the unit.", "In the table loop: while (k > 0 && word[i] != word[k]) k = prefix[k - 1]; if equal, k++; prefix[i] = k. Start at i = 1.", "int unit = word.Length - prefix[^1]; it is a repeat when unit < word.Length and word.Length % unit == 0."],
      answer: C`string? word;
while ((word = Console.ReadLine()) is not null && word != "")
{
    int[] prefix = PrefixTable(word);
    int unit = word.Length - prefix[^1];
    Console.WriteLine(string.Join(" ", prefix));
    Console.WriteLine(unit < word.Length && word.Length % unit == 0
        ? $"{word[..unit]} x {word.Length / unit}"
        : "no repeat");
}

${PREFIX}` },
    "D3.14-back": { lesson: "D3.14", title: "The phrase that comes back", tier: "stretch", minutes: 35, concepts: ["rolling-hash"],
      statement: ["Read a size, then a text. Find the first piece of that many letters that has occurred **before** in the text (the two may overlap): go through the text from the left, and stop at the first window equal to an earlier one.", "Print the piece, and the starts of the earliest equal window and of this one: `to be at 0 and 13`. If no piece comes back print `none`.", "Do it with a **rolling hash**, using the `Base` and the remainder by `M` from the starter, and compare letters only when two hashes agree. One test holds two **different** windows with the same hash. Make no string for a window until you print it. The last test has 4,000 letters and windows of 1,000."],
      starter: C`int size = int.Parse(Console.ReadLine() ?? "1");
string text = Console.ReadLine() ?? "";
const long Base = 65536, M = 1_000_000_007;
`,
      examples: [{ stdin: "5\nto be or not to be", out: "to be at 0 and 13" }, { stdin: "3\nabcdef", out: "none" }],
      hidden: [{ stdin: "2\naaaa", out: "aa at 0 and 1" }, { stdin: "9\nshort", out: "none" }, { stdin: "1\nabcb", out: "b at 1 and 3" }, { stdin: "4\nmississippi", out: "issi at 1 and 4" }, { stdin: "5\nbzaay aaksa.aaksa", out: "aaksa at 6 and 12" }, { stdin: "1000\n" + COMEBACK, out: COMEBACK.slice(1497, 2497) + " at 1497 and 2997" }],
      rules: [uses(/%/, "Keep the hash as a remainder with %.", "roll"), noUse(/HashSet<\s*string|Dictionary<\s*string|GetHashCode/, "Remember hashes, not strings.")],
      hints: ["power is Base to the size − 1, with % M at each step. When i >= size the letter text[i - size] leaves: hash = (hash - text[i - size] * power % M + M) % M.", "Then the new letter comes in: hash = (hash * Base + text[i]) % M. The window starts at i - size + 1; go on only when that is at least 0.", "Dictionary<long, List<int>> seen. For a hash you know, compare the letters with string.CompareOrdinal(text, s, text, start, size) == 0 for each earlier start s, in order."],
      answer: C`int size = int.Parse(Console.ReadLine() ?? "1");
string text = Console.ReadLine() ?? "";
const long Base = 65536, M = 1_000_000_007;

long power = 1, hash = 0;
for (int i = 1; i < size; i++) power = power * Base % M;
var seen = new Dictionary<long, List<int>>();
for (int i = 0; i < text.Length; i++)
{
    if (i >= size) hash = (hash - text[i - size] * power % M + M) % M;
    hash = (hash * Base + text[i]) % M;
    int start = i - size + 1;
    if (start < 0) continue;
    if (!seen.TryGetValue(hash, out var starts)) seen[hash] = starts = new List<int>();
    foreach (int s in starts)
        if (string.CompareOrdinal(text, s, text, start, size) == 0)
        {
            Console.WriteLine($"{text.Substring(start, size)} at {s} and {start}");
            return;
        }
    starts.Add(start);
}
Console.WriteLine("none");` }
  }, cards: {
    "uD314-naive": { title: "How many compares?", lesson: "D3.14", concepts: ["naive-search"], kind: "predict",
      vary: function (r) {
        var text = pick(r, ["aabaaab", "abababb", "aaaabab", "abaabab", "bbabbab"]), word = pick(r, ["aab", "abb", "aaa", "bab"]);
        return { prompt: "What does this print?", label: word + " in " + text, params: [],
          src: "string text = \"" + text + "\", word = \"" + word + "\";\nint compares = 0;\nfor (int start = 0; start + word.Length <= text.Length; start++)\n    for (int k = 0; k < word.Length; k++)\n    {\n        compares++;\n        if (text[start + k] != word[k]) break;\n    }\nConsole.WriteLine(compares);",
          hint: "Five starts. For each count the letters compared, the one that fails included. The loop goes on after a match." };
      } },
    "uD314-prefix": { title: "Fill the prefix table", lesson: "D3.14", concepts: ["prefix-table"], kind: "predict",
      vary: function (r) {
        var word = pick(r, ["ababc", "aabaa", "abcabd", "aaab", "abacab", "abab", "aabaab", "abcab"]).split("");
        var m = pick(r, [["a", "b", "c", "d"], ["x", "y", "z", "w"], ["n", "o", "m", "e"]]);
        word = word.map(function (c) { return m["abcd".indexOf(c)]; }).join("");
        return { prompt: "What does this print?", label: "the prefix table of " + word, params: [],
          src: "string word = \"" + word + "\";\nint[] p = new int[word.Length];\nint k = 0;\nfor (int i = 1; i < word.Length; i++)\n{\n    while (k > 0 && word[i] != word[k]) k = p[k - 1];\n    if (word[i] == word[k]) k++;\n    p[i] = k;\n}\nConsole.WriteLine(string.Join(\" \", p));",
          hint: "For each piece from the front: the longest start of it that is also its end, but not the whole piece." };
      } },
    "uD314-kmp": { title: "Search without going back", lesson: "D3.14", concepts: ["kmp-search"], kind: "write",
      vary: function (r, n) {
        var first = n % 2 === 0, w = pick(r, ["aba", "aab", "abab", "aa"]);
        var t = pick(r, ["abababa", "aabaabaab", "ababcabab", "aaaabaa"]);
        var at = function (word, text) { var o = []; for (var i = 0; i + word.length <= text.length; i++) if (text.slice(i, i + word.length) === word) o.push(i); return first ? (o.length ? String(o[0]) : "-1") : String(o.length); };
        var name = first ? "First" : "Count";
        var head = "string word = Console.ReadLine() ?? \"\", text = Console.ReadLine() ?? \"\";\nConsole.WriteLine(" + name + "(word, text));\n";
        return { prompt: "Write `static int " + name + "(string word, string text)` with a prefix table, never going back in the text. It returns " + (first ? "the index of the first match, or -1" : "the number of matches, overlapping ones included") + ". The starter calls it; the word has at least one letter.",
          label: first ? "the first match" : "count the matches", params: [name],
          starter: head,
          cases: [[w, t], ["ana", "banana"], ["abc", "ab"], ["aab", "aaaaab"]].map(function (p) { return { stdin: p[0] + "\n" + p[1], out: at(p[0], p[1]) }; }),
          rules: [{ id: "own", test: function (s) { return !/IndexOf|Contains\s*\(|StartsWith|Substring|CompareOrdinal|Regex/.test(s); }, msg: "Compare letter by letter with a table: no library search." }],
          hint: "Build prefix with i from 1. Search with the same loop over text from 0. A match is k == word.Length" + (first ? ": return i - k + 1." : ": count it, then k = prefix[k - 1]."),
          answer: head + "\nstatic int " + name + "(string word, string text)\n{\n    int[] prefix = new int[word.Length];\n    for (int i = 1, k = 0; i < word.Length; i++)\n    {\n        while (k > 0 && word[i] != word[k]) k = prefix[k - 1];\n        if (word[i] == word[k]) k++;\n        prefix[i] = k;\n    }\n" + (first ? "" : "    int count = 0;\n") + "    for (int i = 0, k = 0; i < text.Length; i++)\n    {\n        while (k > 0 && text[i] != word[k]) k = prefix[k - 1];\n        if (text[i] == word[k]) k++;\n        if (k < word.Length) continue;\n" + (first ? "        return i - k + 1;\n    }\n    return -1;\n}" : "        count++;\n        k = prefix[k - 1];\n    }\n    return count;\n}") };
      } },
    "uD314-roll": { title: "Roll the window on", lesson: "D3.14", concepts: ["rolling-hash"], kind: "predict",
      vary: function (r) {
        var d = []; for (var i = 0; i < 5; i++) d.push(1 + r(9));
        var m = 3 + r(7);
        return { prompt: "What does this print?", label: "windows of two digits, remainder by " + m, params: [],
          src: "string text = \"" + d.join("") + "\";\nint window = " + (d[0] * 10 + d[1]) + ";\nfor (int i = 2; i < text.Length; i++)\n{\n    window = (window - (text[i - 2] - '0') * 10) * 10 + (text[i] - '0');\n    Console.Write($\"{window}:{window % " + m + "} \");\n}\nConsole.WriteLine();",
          hint: "The first digit leaves, the rest moves up one place, the next digit comes in. Then take the remainder." };
      } }
  } });

  /* ================================================================
     D3.15 Practise: the interview ladder
     ================================================================ */
  K.add({ concepts: {
    "pattern-clues": { name: "Naming the pattern", lesson: "D3.15", about: "which words of a problem point to which method" },
    "waiting-stack": { name: "A stack of open questions", lesson: "D3.15", about: "items wait on a stack until something answers them" },
    "event-sweep": { name: "Events in order", lesson: "D3.15", about: "sort starts and ends, then walk through time once" },
    "hidden-graph": { name: "A graph nobody drew", lesson: "D3.15", about: "situations are vertices, moves are edges, and fewest moves is BFS" }
  } });
  lesson("D3.15", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "In every lesson so far the title told you the method. In an exam, an interview or your own project nobody does.",
        "The same data can need four different methods. The **question** decides, not the data."
      ] },
      run("four", "one list of marks, four questions, four patterns", C`int[] marks = { 4, 9, 2, 7, 5, 8 };

int window = marks[0] + marks[1] + marks[2], best3 = window;
for (int i = 3; i < marks.Length; i++) best3 = Math.Max(best3, window += marks[i] - marks[i - 3]);
Console.WriteLine($"best three in a row: {best3}            sliding window");

var seen = new HashSet<int>();
bool pair = false;
foreach (int m in marks) { pair |= seen.Contains(12 - m); seen.Add(m); }
Console.WriteLine($"do two of them make 12? {pair}       a set of what was seen");

int before = 0, last = 0;
foreach (int m in marks) (before, last) = (last, Math.Max(last, before + m));
Console.WriteLine($"best with no two neighbours: {last}    a table (D3.11)");

var queue = new PriorityQueue<int, int>(marks.Select(m => (m, m)));
queue.Dequeue();
Console.WriteLine($"the second smallest: {queue.Dequeue()}             a heap");`),
      { ul: [
        "**The interview ladder** is thirty graded problems, ten for each part of D3, on the **Katas** page. No statement names its method.",
        "This lesson shows how to climb it: three problems worked aloud, from the first reading to the better answer. Each one also gives you a pattern that you have not met yet."
      ] },
      page("Core idea"),
      { ul: [
        "Here are the moves of D3.1 again, now with the pattern first. Say them **aloud**, or write them down, in this order." ] },
      { ol: [
        "**Pattern.** Which words are clues? Name a method before you type anything.",
        "**Slow answer.** The most obvious thing that is right.",
        "**Cost.** Count the steps of the slow answer.",
        "**Waste.** What is worked out twice, or looked at for nothing?",
        "**Better answer**, its cost, and a check against the slow one."
      ] },
      { h: "Problem 1 · How long until it is warmer?" },
      "*You have the temperature of each day. For every day, say how many days you wait until a **warmer** one, or 0 if none comes.*",
      { ul: [
        "**Pattern.** \"The **next** larger one\", for **every** item. Each day asks a question that a later day answers.",
        "**Slow.** From each day, look ahead until a warmer day comes."
      ] },
      run("warm-slow", "the slow answer, and what a cooling week costs", C`Console.WriteLine(string.Join(" ", Waits([13, 15, 14, 12, 16, 11, 17], out int looks)) + $"   {looks} looks");
foreach (int n in new[] { 100, 1000 })
{
    Waits(Enumerable.Range(0, n).Select(i => n - i).ToArray(), out looks);
    Console.WriteLine($"{n,4} days, each colder than the last: {looks,7:N0} looks");
}

static int[] Waits(int[] temps, out int looks)
{
    looks = 0;
    int[] wait = new int[temps.Length];
    for (int day = 0; day < temps.Length; day++)
        for (int later = day + 1; later < temps.Length; later++)
        {
            looks++;
            if (temps[later] > temps[day]) { wait[day] = later - day; break; }
        }
    return wait;
}`),
      { ul: [
        "**Cost.** O(n²) in the worst case.",
        "**Waste.** After 15, 14, 12 comes 16. It answers all three at once. But the slow answer walks up to the 16 three times.",
        "**Better.** Keep the days that are still waiting. When a day comes, it answers the **latest** waiting days first, as long as they are colder. Last in, first out: a **stack**."
      ] },
      run("warm", "each day goes on the stack once, and comes off at most once", C`int[] temps = { 13, 15, 14, 12, 16, 11, 17 };
int[] wait = new int[temps.Length];
var waiting = new Stack<int>();                  // days with no warmer day yet
for (int day = 0; day < temps.Length; day++)
{
    while (waiting.Count > 0 && temps[waiting.Peek()] < temps[day])
    {
        int answered = waiting.Pop();
        wait[answered] = day - answered;
    }
    waiting.Push(day);
    Console.WriteLine($"{temps[day]} waiting: {string.Join(" ", waiting.Reverse().Select(d => temps[d]))}");
}
Console.WriteLine(string.Join(" ", wait));`),
      { ul: [
        "The temperatures on the stack never rise from bottom to top: a day that is colder than the new one has just been answered. Such a stack is called **monotonic**.",
        "**Check.** Days left at the end keep the 0 they started with. The answers agree with the slow method."
      ] },

      page("Rules"),
      { h: "Clues" },
      { table: { head: ["The words", "The pattern", "Where"], rows: [
        ["\"longest / shortest **stretch** such that …\"", "sliding window, or running totals when numbers may be negative", "D3.5, D3.1"],
        ["\"**next** larger\", \"previous smaller\", \"until\"", "a stack of what waits", "this lesson"],
        ["\"at the **same time**\", \"overlap\", \"how many rooms\"", "events in order", "this lesson"],
        ["\"**fewest** moves / steps / changes\", each of equal cost", "a graph and BFS", "12.12, this lesson"],
        ["the same, but the moves have different costs", "Dijkstra", "12.13"],
        ["\"**before**\", \"needs\", \"depends on\"", "topological sort", "D3.6"],
        ["\"**connected**\", \"groups\", \"the same as\"", "union-find", "D3.4"],
        ["\"the k **largest**\", \"always the smallest next\"", "a heap", "D3.2"],
        ["\"**starts with**\"", "a trie", "D3.3"],
        ["\"**how many ways**\", \"the best total\", choices one by one", "a table", "D3.11 to D3.13"],
        ["\"**all** arrangements\", n below about 20", "backtracking, or bits", "D3.9, D3.10"],
        ["\"the smallest limit that is **enough**\"", "halve the range and test", "D3.1"]
      ] } },
      { ul: [
        "A clue is a guess. The slow answer and the examples tell you whether it was right.",
        "Check the size of the input too (D3.1): it says which cost you can afford."
      ] },
      { h: "How to climb" },
      { ul: [
        "Give a problem 25 minutes. Say the pattern first and write it down, even if you are unsure.",
        "Stuck for ten minutes? Take **one** hint. Then try again before you take the next.",
        "If you had to read the answer, close it and write it again from nothing. Do the same problem again a week later.",
        "Keep a list: the problem, the pattern, and **the words that should have told you**. This list is what you are really building."
      ] },
      run("habit", "a small check that is worth having beside every problem", C`var random = new Random(7);
int tried = 0;
for (; tried < 500; tried++)
{
    int[] xs = Enumerable.Range(0, random.Next(0, 7)).Select(_ => random.Next(0, 5)).ToArray();
    if (!Slow(xs).SequenceEqual(Fast(xs)))
    {
        Console.WriteLine($"different for: {string.Join(" ", xs)}");
        break;
    }
}
Console.WriteLine(tried == 500 ? "500 small lists agree" : "look at that list");

static int[] Slow(int[] xs) => xs.Select((x, i) =>
    Math.Max(0, Array.FindIndex(xs, i, y => y > x) - i)).ToArray();

static int[] Fast(int[] xs)
{
    int[] wait = new int[xs.Length];
    var waiting = new Stack<int>();
    for (int i = 0; i < xs.Length; i++)
    {
        while (waiting.TryPeek(out int d) && xs[d] < xs[i]) { waiting.Pop(); wait[d] = i - d; }
        waiting.Push(i);
    }
    return wait;
}`),
      { ul: [ "Small lists with small numbers are best: they are full of equal values, and that is where mistakes hide. Print only whether they agree, or the first list that fails." ] },

      page("Variations"),
      { h: "Problem 2 · How many rooms?" },
      "*Each lesson has a start and an end. A room is free again at the very moment a lesson ends. How many rooms are needed?*",
      { ul: [
        "**Pattern.** \"At the same time\": what counts is the moment with the most lessons on. **Events in order.**",
        "**Slow.** The number on can only go up when a lesson starts. So for each start, count the lessons on at that moment: O(n²).",
        "**Waste.** From one start to the next almost nothing changes, and yet everything is counted again.",
        "**Better.** Turn each lesson into two events: +1 at its start, −1 at its end. Sort them, walk through once, and keep the running count."
      ] },
      run("rooms", "slow and better, side by side", C`(int From, int To)[] lessons = { (9, 11), (10, 12), (11, 13), (9, 10), (12, 14), (10, 11) };

int slow = lessons.Max(a => lessons.Count(b => b.From <= a.From && a.From < b.To));

var events = lessons.SelectMany(l => new[] { (Time: l.From, Change: 1), (Time: l.To, Change: -1) }).Order();
int on = 0, most = 0;
foreach (var (time, change) in events)
{
    on += change;
    most = Math.Max(most, on);
    Console.Write($"{time}:{on} ");
}
Console.WriteLine();
Console.WriteLine($"slow {slow}, better {most}");`),
      { ul: [
        "**Cost.** O(n log n), for the sort.",
        "**The detail that decides.** At 10, one lesson ends and two begin. The end must come first, or you count a room too many. Tuples are sorted by time and then by change, and −1 is before +1.",
        "This is also called a **sweep**: a line sweeps over the time axis and stops at each event."
      ] },
      { h: "Problem 3 · One letter at a time" },
      "*Go from `cold` to `warm`. Each step changes one letter, and each word on the way must be in the list. What is the fewest number of steps?*",
      { ul: [
        "**Pattern.** \"**Fewest** steps\", and each step costs the same: a shortest path. Where is the graph? Nobody drew it. Each **word** is a vertex. An edge joins two words that differ in one letter.",
        "**Slow.** Try every path that repeats no word (D3.9), and keep the shortest."
      ] },
      run("ladder-slow", "every path without a repeat, and how that grows", C`foreach (var (first, second) in new[] { ("ab", "ab"), ("ab", "abc"), ("abc", "abc"), ("abc", "abcd") })
{
    // all two-letter words made of these letters: from "aa" to the last one
    string[] words = first.SelectMany(x => second.Select(y => $"{x}{y}")).ToArray();
    int calls = 0, best = int.MaxValue;
    Try(words[0], new HashSet<string> { words[0] });
    Console.WriteLine($"{words.Length,2} words: best {best}, {calls,7:N0} calls");

    void Try(string at, HashSet<string> used)
    {
        calls++;
        if (at == words[^1]) { best = Math.Min(best, used.Count - 1); return; }
        foreach (string next in words)
            if (Differ(at, next) == 1 && used.Add(next)) { Try(next, used); used.Remove(next); }
    }
}

static int Differ(string a, string b) => a.Zip(b).Count(p => p.First != p.Second);`),
      { ul: [
        "**Cost.** Exponential. **Waste.** It reaches the same word by thousands of different paths. Only the **first** arrival matters, if you go out step by step.",
        "**Better.** Breadth-first search (12.12): all words 1 step away, then 2, and so on. Each word is entered once."
      ] },
      run("ladder", "BFS over words; the previous word gives the way back", C`string[] words = { "cold", "cord", "card", "ward", "warm", "word", "wold", "gold", "corn" };
string start = "cold", goal = "warm";

var cameFrom = new Dictionary<string, string> { [start] = "" };
var queue = new Queue<string>([start]);
while (queue.TryDequeue(out string? word) && word != goal)
    foreach (string next in words)
        if (Differ(word, next) == 1 && cameFrom.TryAdd(next, word)) queue.Enqueue(next);

if (!cameFrom.ContainsKey(goal)) { Console.WriteLine("no way"); return; }
var path = new Stack<string>();
for (string at = goal; at != ""; at = cameFrom[at]) path.Push(at);
Console.WriteLine($"{path.Count - 1} steps: {string.Join(" → ", path)}");

static int Differ(string a, string b) => a.Zip(b).Count(p => p.First != p.Second);`),
      { ul: [
        "`TryAdd` does two jobs: it asks whether the word is new and marks it as seen, at the moment it joins the queue.",
        "**Cost.** For each of n words it looks at n others: O(n²) comparisons. Good for a few thousand words."
      ] },
      { h: "Problem 3, one rung higher" },
      run("buckets", "find the neighbours without comparing every pair", C`string[] words = { "cold", "cord", "card", "ward", "warm", "word", "wold", "gold", "corn" };
var buckets = new Dictionary<string, List<string>>();
foreach (string w in words)
    for (int i = 0; i < w.Length; i++)
    {
        string gap = w[..i] + "*" + w[(i + 1)..];           // cold → *old, c*ld, co*d, col*
        if (!buckets.TryGetValue(gap, out var list)) buckets[gap] = list = new List<string>();
        list.Add(w);
    }
foreach (var (gap, list) in buckets.Where(b => b.Value.Count > 1).OrderBy(b => b.Key, StringComparer.Ordinal))
    Console.WriteLine($"{gap}: {string.Join(" ", list)}");`),
      { ul: [ "Two words are neighbours exactly when they share a bucket. Now a word looks only into its own few buckets, and a list of 100,000 words is no problem. An interviewer who asks \"can you do better?\" is after a step like this." ] },

      page("Under the hood"),
      { h: "A loop in a loop that is not O(n²)" },
      run("once", "count the pushes and the pops", C`foreach (int n in new[] { 1000, 2000, 4000 })
{
    int[] temps = Enumerable.Range(0, n).Select(i => i * 37 % 101).ToArray();
    int pushes = 0, pops = 0;
    var waiting = new Stack<int>();
    for (int day = 0; day < n; day++)
    {
        while (waiting.Count > 0 && temps[waiting.Peek()] < temps[day]) { waiting.Pop(); pops++; }
        waiting.Push(day);
        pushes++;
    }
    Console.WriteLine($"{n} days: {pushes} pushes, {pops} pops");
}`),
      { ul: [
        "One day may pop a hundred others. But a day can only be popped if it was pushed, and it is pushed **once**. So all the pops together are at most n.",
        "Counting the whole run and not the worst single step is called **amortised** analysis. The sliding window (D3.5) and KMP (D3.14) are linear for the same reason.",
        "So do not read the cost off the number of nested loops. Ask how often the inner line can run **in all**."
      ] },

      page("Pitfalls"),
      { h: "A way out with no answer — CS0161" },
      run("pit-return", "the loop may end without finding anything", C`Console.WriteLine(FirstRepeat([3, 1, 4, 1]));

static int FirstRepeat(int[] xs)
{
    var seen = new HashSet<int>();
    foreach (int x in xs)
        if (!seen.Add(x)) return x;
}`),
      "The compiler is asking a question you should have asked: what is the answer when there is **none**? Decide it with the examples, before you code.",
      { h: "Looking at an empty stack — InvalidOperationException" },
      run("pit-empty", "the first day finds nobody waiting", C`int[] temps = { 13, 15 };
var waiting = new Stack<int>();
for (int day = 0; day < temps.Length; day++)
{
    while (temps[waiting.Peek()] < temps[day]) waiting.Pop();
    waiting.Push(day);
}
Console.WriteLine(waiting.Count);`),
      "Test `waiting.Count > 0` **first**: `&&` then never reaches `Peek`. Or use `TryPeek`, which does both.",
      { h: "Starts counted before ends" },
      run("pit-tie", "two lessons, one after the other, in two rooms?", C`(int From, int To)[] lessons = { (9, 10), (10, 11) };
var events = lessons.SelectMany(l => new[] { (Time: l.From, Change: 1), (Time: l.To, Change: -1) })
                    .OrderBy(e => e.Time).ThenByDescending(e => e.Change);
int on = 0, most = 0;
foreach (var (_, change) in events) most = Math.Max(most, on += change);
Console.WriteLine($"{most} rooms");`),
      "At 10 the new lesson is counted before the old one leaves. Which order is right is part of the **problem**: if a room needs cleaning first, starts would come first. Ask, or read again.",
      { h: "Marked as seen too late" },
      run("pit-late", "a 10 by 10 grid of streets: right answer, needless queue", C`Console.WriteLine($"marked when it joins the queue: {Joined(early: true),6:N0} joined");
Console.WriteLine($"marked when it leaves:          {Joined(early: false),6:N0} joined");

static int Joined(bool early)
{
    var seen = new HashSet<(int, int)>();
    var queue = new Queue<(int, int)>([(0, 0)]);
    int joined = 1;
    while (queue.TryDequeue(out var at))
    {
        if (!early && !seen.Add(at)) continue;
        var (x, y) = at;
        foreach (var next in new[] { (x + 1, y), (x, y + 1) })
        {
            if (next.Item1 > 9 || next.Item2 > 9 || seen.Contains(next)) continue;
            if (early) seen.Add(next);
            queue.Enqueue(next);
            joined++;
        }
    }
    return joined;
}`),
      "A place that waits in the queue but is not marked can join it again, once for each road that leads there. In a graph with many edges the queue grows with the number of **edges**, not of places. Mark it when you **enqueue** it.",

      page("Choosing"),
      { h: "Patterns that are easily confused" },
      { table: { head: ["This or that?", "The question to ask"], rows: [
        ["window or running totals", "Can the total go **down** when you take one more? Then a window fails: use running totals"],
        ["BFS or Dijkstra", "Do all moves cost the same? BFS. If not, Dijkstra"],
        ["greedy or a table", "Can you find **one** small case where the best next step is a mistake? Then a table"],
        ["backtracking or a table", "Do you need **every** solution, or only the best value or the count? A table never lists them all"],
        ["heap or sort", "Do new items keep arriving? A heap. All there from the start? Sort once"],
        ["substring or subsequence", "May there be gaps? No: a window or D3.14. Yes: a table (D3.12)"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** D3.1 the five moves; 12.8 stacks and queues; 12.12 BFS; every lesson of D3.",
        "**Next:** the thirty problems of the ladder, on the Katas page; D3.16 the project.",
        "**AQA:** 4.4.1.2 following and writing algorithms; 4.4.1.3 abstraction: a word list becomes a graph; 4.3.1.1 graph traversal."
      ] },
      page("Good practice"),
      { ul: [
        "Talk while you work, even alone. A silent mistake stays; a spoken one is heard.",
        "Give the slow answer first. In an interview it shows that you understood, and you have something that works.",
        "State the cost of every answer without being asked, time **and** memory.",
        "Name things after the problem: `waiting`, `cameFrom`, `on`. Not `s`, `d`, `x`.",
        "Say what you did not check: ties, an empty input, a huge number."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Who is taller, and in front?*, *The busiest moment* and *Two jugs*. None of them names its pattern. Then the ladder: Katas, D3." ] },
      page("Quick reference"),
      run("qr", "the three new patterns, as short as they get", C`int[] xs = { 3, 1, 4, 1, 5 };
var waiting = new Stack<int>();
for (int i = 0; i < xs.Length; i++)
{
    while (waiting.TryPeek(out int j) && xs[j] < xs[i]) Console.Write($"{xs[waiting.Pop()]}→{xs[i]} ");
    waiting.Push(i);
}
Console.WriteLine();

int on = 0, most = 0;
foreach (var (_, change) in new[] { (9, 1), (11, -1), (10, 1), (12, -1), (11, 1), (13, -1) }.Order())
    most = Math.Max(most, on += change);
Console.WriteLine($"at once: {most}");

var steps = new Dictionary<int, int> { [1] = 0 };
var queue = new Queue<int>([1]);
while (queue.TryDequeue(out int n) && n != 10)
    foreach (int next in new[] { n * 2, n + 1 })
        if (steps.TryAdd(next, steps[n] + 1)) queue.Enqueue(next);
Console.WriteLine($"1 to 10 in {steps[10]} steps");`),
      { ul: [
        "Pattern · slow answer · cost · waste · better answer · check.",
        "Next larger one: a stack. At the same time: sorted events. Fewest steps: BFS.",
        "BFS: mark when you enqueue. Sweep: decide what comes first at a tie.",
        "Nested loops may still be O(n): count the inner line over the whole run."
      ] },
      { table: { head: ["Problem", "Means", "Page"], rows: [
        ["CS0161", "no answer for \"there is none\"", "Pitfalls"],
        ["InvalidOperationException", "`Peek` or `Pop` on an empty stack", "Pitfalls"],
        ["one room too many", "starts before ends at a tie", "Pitfalls"],
        ["BFS is slow and eats memory", "marked when it leaves the queue", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`int[] xs = { 5, 3, 8, 6, 7 };
int[] wait = new int[5];
var open = new Stack<int>();
for (int i = 0; i < 5; i++)
{
    while (open.Count > 0 && xs[open.Peek()] < xs[i]) { int j = open.Pop(); wait[j] = i - j; }
    open.Push(i);
}
Console.WriteLine($"{string.Join(" ", wait)} | {open.Count} still open");`, why: "8 answers 3 and then 5; 7 answers 6. The 8 and the 7 never get an answer.", concepts: ["waiting-stack"] },
        { id: "p2", src: C`(int From, int To)[] calls = { (1, 4), (2, 6), (4, 5), (5, 8) };
int on = 0;
foreach (var (time, change) in calls.SelectMany(c => new[] { (c.From, 1), (c.To, -1) }).Order())
    Console.Write($"{on += change} ");
Console.WriteLine();`, why: "At 4 and at 5 the end (−1) sorts before the start (+1), so the count dips to 1 and rises to 2 again.", concepts: ["event-sweep"] },
        { id: "p3", src: C`var steps = new Dictionary<int, int> { [2] = 0 };
var queue = new Queue<int>([2]);
while (queue.TryDequeue(out int n) && n != 11)
    foreach (int next in new[] { n * 3, n - 1 })
        if (next is > 0 and < 50 && steps.TryAdd(next, steps[n] + 1)) queue.Enqueue(next);
Console.WriteLine(steps.TryGetValue(11, out int s) ? $"{s}" : "never");`, why: "2 → 6 → 5 → 4 → 12 → 11 takes five steps, and going out step by step finds nothing shorter.", concepts: ["hidden-graph"] }
      ],
      fill: [
        { id: "f1", q: "Print for every price the last LOWER price before it, or -. Fill the gap: which waiting prices can never be the answer again?", src: C`int[] prices = { 6, 8, 5, 7, 7, 9 };
var open = new Stack<int>();
foreach (int p in prices)
{
    while (open.Count > 0 && @@) open.Pop();
    Console.Write((open.Count == 0 ? "-" : $"{open.Peek()}") + " ");
    open.Push(p);
}
Console.WriteLine();`, out: "- 6 - 5 5 7", answer: "open.Peek() >= p", concepts: ["waiting-stack"] },
        { id: "f2", q: "The fewest moves of a chess knight from a1 (0, 0) to h8 (7, 7). Fill the gap so that each square joins the queue once.", src: C`var steps = new Dictionary<(int, int), int> { [(0, 0)] = 0 };
var queue = new Queue<(int, int)>([(0, 0)]);
while (queue.TryDequeue(out var at))
    foreach (var (dx, dy) in new[] { (1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2) })
    {
        var next = (at.Item1 + dx, at.Item2 + dy);
        if (next.Item1 is < 0 or > 7 || next.Item2 is < 0 or > 7) continue;
        if (@@) queue.Enqueue(next);
    }
Console.WriteLine($"{steps[(7, 7)]} moves, {steps.Count} squares");`, out: "6 moves, 64 squares", answer: "steps.TryAdd(next, steps[at] + 1)", concepts: ["hidden-graph"] }
      ],
      bug: [
        { id: "b1", q: "A bus stop: people come and go. The most at once is 2, because one leaves at 5, just as another arrives.", src: C`(int From, int To)[] people = { (5, 7), (1, 5), (3, 9) };
var events = people.SelectMany(p => new[] { (Time: p.From, Change: +1), (Time: p.To, Change: -1) })
                   .OrderBy(e => e.Time);
int on = 0, most = 0;
foreach (var e in events) most = Math.Max(most, on += e.Change);
Console.WriteLine(most);`, out: "2", fixedText: "prints 2", why: "For equal times OrderBy keeps the order of the list, and there the arrival at 5 stands first. Add ThenBy(e => e.Change): the −1 then comes before the +1.", concepts: ["event-sweep"] },
        { id: "b2", q: "The longest STRETCH of days in a row with more than 2 hours of work. In 3 4 1 5 6 7 0 it is 3.", src: C`int[] hours = { 3, 4, 1, 5, 6, 7, 0 };
int longest = hours.Count(h => h > 2);
Console.WriteLine(longest);`, out: "3", fixedText: "prints 3", why: "\"Stretch\" is the clue: in a row, no gaps. Count the days while they last, and go back to 0 when one fails.", concepts: ["pattern-clues"] }
      ]
    },
    flashcards: [
      ["Which five things do you say aloud when you attack a problem?", "The pattern you guess, the slow answer, its cost, where the waste is, and the better answer."],
      ["\"For every item, the next larger one\": which pattern?", "A stack of items still waiting; each new item answers the smaller ones on top."],
      ["\"How many at the same time?\": which pattern?", "Turn starts into +1 and ends into −1, sort by time, and keep a running count."],
      ["\"The fewest moves\", every move equal: which pattern?", "Breadth-first search, with situations as vertices and moves as edges."],
      ["Why is the stack method for \"next larger\" O(n), with a loop in a loop?", "Each item is pushed once and popped at most once, so the inner loop runs at most n times in all."],
      ["What is a monotonic stack?", "A stack whose values only go one way from bottom to top, because the ones that break the order are popped first."],
      ["In a sweep an end and a start fall at the same time. What must you decide?", "Which comes first: the problem says whether the place is free at that very moment."],
      ["When should BFS mark a vertex as seen?", "When it joins the queue. Marked on leaving, it can join many times."],
      ["What is amortised cost?", "The cost of a whole run shared over its steps, not the cost of the worst single step."],
      ["What do you write down after each problem of the ladder?", "The problem, its pattern, and the words that should have told you."]
    ],
    quiz: [
      { q: "\"For each student in a queue, how many people stand between them and the next **taller** person behind?\" Which pattern?", opts: ["a sliding window of fixed size", "a stack of people still waiting", "a topological sort of the queue", "a heap with the tallest on top"], ans: 1, why: "\"The next taller one\", for every item: each person waits until somebody taller answers." },
      { q: "\"A robot turns or steps, one second each. What is the shortest time to the door?\" What is a **vertex** here?", opts: ["each square of the floor alone", "each turn or step that it makes", "a square together with a direction", "each second that passes by"], ans: 2, why: "What the robot can do next depends on where it is and which way it faces, so the situation needs both." },
      { q: "Entries may be **negative**. You want the longest stretch with sum K. Why not a sliding window?", opts: ["the window would need too much memory", "a longer stretch may have a smaller sum", "windows need the input to be sorted", "the sum could overflow an int"], ans: 1, why: "The window relies on the sum growing with each new entry; negatives break that." },
      { q: "In a sweep of 1,000 lessons, what costs most?", opts: ["turning the lessons into events", "keeping the running count", "remembering the largest count", "sorting the 2,000 events"], ans: 3, why: "Sorting is O(n log n); the other parts take one step for each event." },
      { q: "An interviewer says: \"n is at most 18.\" What does that hint at?", opts: ["trying every subset", "sorting, then two pointers", "one pass with a dictionary", "a table with 18 rows and a huge limit"], ans: 0, why: "2 to the power 18 is about 262,000: trying everything is affordable." }
    ]
  });
  K.add({ tasks: {
    "D3.15-taller": { lesson: "D3.15", title: "Who is taller, and in front?", tier: "core", minutes: 20, concepts: ["waiting-stack", "pattern-clues"],
      statement: ["People stand in a queue. Read their heights in one line, the front of the queue first. For each person print the **height of the nearest person in front** who is taller, or `-` when nobody in front is. Separate the answers by spaces.", "Budget: add 1 to `looks` each time you compare two heights. Then print `within budget` when `looks` is at most 2 × the number of people, otherwise `over budget`. The last test is a queue of 4,000 in which each person is taller than the one in front.", "Say the pattern before you open the first hint."],
      starter: C`int[] heights = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();
long looks = 0;

// your walk through the queue

Console.WriteLine(looks <= 2L * heights.Length ? "within budget" : "over budget");
`,
      examples: [{ stdin: "170 165 180 160 175 158", out: "- 170 - 180 180 175\nwithin budget" }],
      hidden: [{ stdin: "150", out: "-\nwithin budget" }, { stdin: "170 170 165 170", out: "- - 170 -\nwithin budget" }, { stdin: "190 180 170 160", out: "- 190 180 170\nwithin budget" }, { stdin: Array.from({ length: 4000 }, function (_, i) { return i + 1; }).join(" "), out: Array.from({ length: 4000 }, function () { return "-"; }).join(" ") + "\nwithin budget" }],
      rules: [uses(/looks\s*(\+\+|\+=)|\+\+\s*looks/, "Count the comparisons in looks.")],
      hints: ["Who can still be an answer for people further back? Somebody shorter, or as tall, standing in front of a taller person cannot. Keep the others on a stack.", "For each height h: while the stack is not empty and its top is <= h, pop it. The top that is left is the answer, or - if the stack is empty. Then push h.", "Count one look for each comparison: while (waiting.Count > 0) { looks++; if (waiting.Peek() > h) break; waiting.Pop(); }"],
      answer: C`int[] heights = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();
long looks = 0;

var candidates = new Stack<int>();    // people who can still be the nearest taller one
var answers = new List<string>();
foreach (int h in heights)
{
    while (candidates.Count > 0)
    {
        looks++;
        if (candidates.Peek() > h) break;
        candidates.Pop();
    }
    answers.Add(candidates.Count == 0 ? "-" : $"{candidates.Peek()}");
    candidates.Push(h);
}
Console.WriteLine(string.Join(" ", answers));

Console.WriteLine(looks <= 2L * heights.Length ? "within budget" : "over budget");` },
    "D3.15-busiest": { lesson: "D3.15", title: "The busiest moment", tier: "core", minutes: 25, concepts: ["event-sweep", "pattern-clues"],
      statement: ["A museum notes when each visitor comes and goes. Read one visitor on each line, `hh:mm hh:mm`, until an empty line. Somebody who leaves at 10:20 is no longer there at 10:20.", "Print the largest number of visitors in the museum at once and from when to when it **first** had that many: `3 from 10:05 to 10:20`. When one visitor goes in the same minute as another comes, the number has not changed. If nobody came print `empty`. Everybody stays for at least a minute."],
      starter: C`var visits = new List<(int From, int To)>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    visits.Add((Minutes(p[0]), Minutes(p[1])));
}

static int Minutes(string hhmm) => int.Parse(hhmm[..2]) * 60 + int.Parse(hhmm[3..]);
static string Clock(int minutes) => $"{minutes / 60:D2}:{minutes % 60:D2}";
`,
      examples: [{ stdin: "09:30 10:20\n10:00 11:00\n10:05 10:45", out: "3 from 10:05 to 10:20" }],
      hidden: [{ stdin: "", out: "empty" }, { stdin: "09:00 10:00\n10:00 11:00", out: "1 from 09:00 to 11:00" }, { stdin: "09:00 10:00\n09:00 10:00\n10:00 10:30\n12:00 13:00\n12:30 12:45", out: "2 from 09:00 to 10:00" }, { stdin: "09:00 12:00\n09:30 10:00\n10:00 10:30\n11:00 11:30", out: "2 from 09:30 to 10:30" }, { stdin: "08:15 08:16", out: "1 from 08:15 to 08:16" }],
      hints: ["\"At once\": turn each visit into two events, +1 when somebody comes and -1 when somebody goes, and walk through them in order of time.", "Several events can share a minute. Add up all the changes of one minute first (a SortedDictionary<int, int> from minute to change does it), and only then look at the count.", "Going through the minutes in order: when the count rises above the most so far, remember the new most and its start, and that its end is not known yet. At the first later minute where the count is different from the most, that is the end."],
      answer: C`var visits = new List<(int From, int To)>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    visits.Add((Minutes(p[0]), Minutes(p[1])));
}

var changes = new SortedDictionary<int, int>();    // minute → how many more, or fewer
foreach (var (from, to) in visits)
{
    changes[from] = changes.GetValueOrDefault(from) + 1;
    changes[to] = changes.GetValueOrDefault(to) - 1;
}

int inside = 0, most = 0, start = 0, end = -1;
foreach (var (minute, change) in changes)
{
    inside += change;
    if (inside > most) (most, start, end) = (inside, minute, -1);
    else if (inside < most && end < 0) end = minute;
}
Console.WriteLine(most == 0 ? "empty" : $"{most} from {Clock(start)} to {Clock(end)}");

static int Minutes(string hhmm) => int.Parse(hhmm[..2]) * 60 + int.Parse(hhmm[3..]);
static string Clock(int minutes) => $"{minutes / 60:D2}:{minutes % 60:D2}";` },
    "D3.15-jugs": { lesson: "D3.15", title: "Two jugs", tier: "stretch", minutes: 35, concepts: ["hidden-graph", "pattern-clues"],
      statement: ["You have two empty jugs, a tap and a sink, and no marks on the jugs. In one move you may **fill** a jug to the top, **empty** a jug, or **pour** one jug into the other until the first is empty or the second is full.", "Read three whole numbers from one line: the sizes of the two jugs in litres, and a target. Print the fewest moves after which one of the jugs holds exactly the target, or `impossible`.", "Say what a vertex is before you code. The last tests have jugs of about 100 litres."],
      starter: C`int[] input = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
int sizeA = input[0], sizeB = input[1], target = input[2];
`,
      examples: [{ stdin: "3 5 4", out: "6" }, { stdin: "6 4 3", out: "impossible" }],
      hidden: [{ stdin: "3 5 0", out: "0" }, { stdin: "7 2 7", out: "1" }, { stdin: "3 5 1", out: "4" }, { stdin: "2 3 5", out: "impossible" }, { stdin: "97 89 48", out: "22" }, { stdin: "100 90 55", out: "impossible" }],
      hints: ["\"The fewest moves\", all alike: BFS. A vertex is a whole situation: how much is in A and how much is in B. The start is (0, 0).", "From (a, b) there are six moves: (sizeA, b), (a, sizeB), (0, b), (a, 0), and two for pouring.", "Pouring A into B moves int p = Math.Min(a, sizeB - b): the new situation is (a - p, b + p). Keep Dictionary<(int, int), int> moves and use TryAdd when you enqueue."],
      answer: C`int[] input = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
int sizeA = input[0], sizeB = input[1], target = input[2];

var moves = new Dictionary<(int A, int B), int> { [(0, 0)] = 0 };
var queue = new Queue<(int A, int B)>([(0, 0)]);
while (queue.TryDequeue(out var now))
{
    var (a, b) = now;
    if (a == target || b == target)
    {
        Console.WriteLine(moves[now]);
        return;
    }
    int toB = Math.Min(a, sizeB - b), toA = Math.Min(b, sizeA - a);
    foreach (var next in new[] { (sizeA, b), (a, sizeB), (0, b), (a, 0), (a - toB, b + toB), (a + toA, b - toA) })
        if (moves.TryAdd(next, moves[now] + 1)) queue.Enqueue(next);
}
Console.WriteLine("impossible");` }
  }, cards: {
    "uD315-name": { title: "Name the pattern", lesson: "D3.15", concepts: ["pattern-clues"], kind: "command",
      vary: function (r) {
        var q = pick(r, [
          ["The longest stretch of days in a row whose rain adds up to at most 50 mm. Rain is never negative. Which pattern?", "sliding window", ["^(a |the )?(sliding )?windows?$", "^two pointers$"], "rain in a stretch of days"],
          ["For every house, the next house along the street that is higher. Which structure holds the houses that wait?", "stack", ["^(a |the )?(monotonic )?stack$"], "the next higher house"],
          ["The fewest moves that solve a sliding puzzle. Every move counts as one. Which search?", "breadth-first search", ["^(bfs|breadth[ -]first([ -]search)?)$"], "the fewest moves in a puzzle"],
          ["An order for twelve jobs in which no job comes before one it needs. Which algorithm?", "topological sort", ["^(a |the )?topological (sort|order)(ing)?$"], "jobs that need other jobs"],
          ["Roads open one by one. After each, are towns A and B joined yet? Which structure?", "union-find", ["^union[ -]?find$", "^disjoint[ -]sets?$"], "roads that open one by one"],
          ["In how many ways can stamps of 3p, 5p and 9p make 40p? Which method?", "dynamic programming", ["^(dynamic programming|dp|(a |the )?(dp )?table|memoisation|memoization)$"], "stamps that make 40p"],
          ["Print jobs keep arriving, and the shortest one is always printed next. Which structure?", "heap", ["^(a |the )?((min[ -]?)?heap|priority queue)$"], "the shortest print job next"],
          ["All words of a dictionary that begin with the letters typed so far. Which structure?", "trie", ["^(a |the )?(trie|prefix tree)$"], "words for the letters typed so far"]
        ]);
        return { prompt: q[0], label: q[3], params: [], answer: q[1], accept: q[2], ci: true, hint: "Look for the word that decides: in a row, next, fewest, needs, joined, how many ways, always the shortest, begin with." };
      } },
    "uD315-stack": { title: "Who answers whom?", lesson: "D3.15", concepts: ["waiting-stack"], kind: "predict",
      vary: function (r, n) {
        var xs = [], up = n % 2 === 0; while (xs.length < 6) { var v = 1 + r(20); if (xs.indexOf(v) < 0) xs.push(v); }
        return { prompt: "What does this print?", label: up ? "days until a larger number" : "days until a smaller number", params: [],
          src: "int[] xs = { " + xs.join(", ") + " };\nint[] wait = new int[6];\nvar open = new Stack<int>();\nfor (int i = 0; i < 6; i++)\n{\n    while (open.Count > 0 && xs[open.Peek()] " + (up ? "<" : ">") + " xs[i])\n    {\n        int j = open.Pop();\n        wait[j] = i - j;\n    }\n    open.Push(i);\n}\nConsole.WriteLine(string.Join(\" \", wait));",
          hint: "For each number look right for the first " + (up ? "larger" : "smaller") + " one, and count the places. None: 0." };
      } },
    "uD315-most": { title: "The most at once", lesson: "D3.15", concepts: ["event-sweep"], kind: "write",
      vary: function (r, n) {
        var free = n % 2 === 0, what = pick(r, [["boats", "berths"], ["cars", "spaces"], ["calls", "lines"]]);
        var most = function (xs) { var m = 0; xs.forEach(function (a) { var c = xs.filter(function (b) { return b[0] <= a[0] && (free ? a[0] < b[1] : a[0] <= b[1]); }).length; if (c > m) m = c; }); return String(m); };
        var line = function (xs) { return xs.map(function (x) { return x[0] + "-" + x[1]; }).join(" "); };
        var rnd = []; for (var i = 0; i < 7; i++) { var a = 1 + r(12); rnd.push([a, a + 1 + r(5)]); }
        var head = "var times = (Console.ReadLine() ?? \"\").Split(' ', StringSplitOptions.RemoveEmptyEntries)\n    .Select(p => p.Split('-')).Select(p => (From: int.Parse(p[0]), To: int.Parse(p[1]))).ToList();\nConsole.WriteLine(Most(times));\n";
        return { prompt: "Write `static int Most(List<(int From, int To)> times)`: how many " + what[1] + " do these " + what[0] + " need at most at once? A place is " + (free ? "free again **at** the hour To." : "still taken at the hour To, and free after it.") + " Sort the events; do not compare every pair. The starter calls it.",
          label: what[0] + (free ? ", free at the end hour" : ", taken in the end hour"), params: [what[1]],
          starter: head,
          cases: [[[9, 11], [11, 12]], [[1, 5], [2, 3], [3, 4]], rnd, []].map(function (xs) { return { stdin: line(xs), out: most(xs) }; }),
          rules: [{ id: "sort", test: function (s) { return /Order|Sort/.test(s); }, msg: "Sort the starts and ends, then walk through them once." }],
          hint: "+1 at From, -1 at " + (free ? "To. At the same hour the -1 comes first: sorted tuples (time, change) do that." : "To + 1, the first hour it is free. Then sorted tuples (time, change) are right."),
          answer: head + "\nstatic int Most(List<(int From, int To)> times)\n{\n    var events = times.SelectMany(t => new[] { (t.From, 1), (t.To" + (free ? "" : " + 1") + ", -1) }).Order();\n    int on = 0, most = 0;\n    foreach (var (_, change) in events)\n    {\n        on += change;\n        most = Math.Max(most, on);\n    }\n    return most;\n}" };
      } },
    "uD315-graph": { title: "Fewest moves over numbers", lesson: "D3.15", concepts: ["hidden-graph"], kind: "write",
      vary: function (r) {
        var k = 2 + r(2), d = 1 + r(3), cap = 200;
        var bfs = function (a, b) { var s = {}, q = [a]; s[a] = 0; while (q.length) { var n = q.shift(); if (n === b) return String(s[n]); [n * k, n - d].forEach(function (m) { if (m >= 0 && m <= cap && !(m in s)) { s[m] = s[n] + 1; q.push(m); } }); } return "-1"; };
        var head = "int[] p = (Console.ReadLine() ?? \"\").Split(' ').Select(int.Parse).ToArray();\nConsole.WriteLine(Fewest(p[0], p[1]));\n";
        return { prompt: "One move turns the number n into n × " + k + " or into n − " + d + ". Write `static int Fewest(int from, int to)`: the fewest moves from one number to the other, or -1. Numbers must stay between 0 and " + cap + ". Explore them with a `Queue<int>`. The starter calls it.",
          label: "times " + k + " or minus " + d, params: [String(k), String(d)],
          starter: head,
          cases: [[3, 7], [5, 5], [0, 4], [4, 150], [10, 1]].map(function (c) { return { stdin: c[0] + " " + c[1], out: bfs(c[0], c[1]) }; }),
          rules: [{ id: "queue", test: function (s) { return /Queue\s*[<(]/.test(s); }, msg: "Explore the numbers step by step with a Queue<int>." }],
          hint: "Each number is a vertex. A Dictionary<int, int> from number to moves, and TryAdd when a new one joins the queue.",
          answer: head + "\nstatic int Fewest(int from, int to)\n{\n    var moves = new Dictionary<int, int> { [from] = 0 };\n    var queue = new Queue<int>([from]);\n    while (queue.TryDequeue(out int n))\n    {\n        if (n == to) return moves[n];\n        foreach (int next in new[] { n * " + k + ", n - " + d + " })\n            if (next is >= 0 and <= " + cap + " && moves.TryAdd(next, moves[n] + 1)) queue.Enqueue(next);\n    }\n    return -1;\n}" };
      } }
  } });

  /* ================================================================
     D3.16 Project: a timetable solver
     ================================================================ */
  /* the three tasks read the same lines: name teacher group needs */
  var READ = C`string[] first = (Console.ReadLine() ?? "").Split(' ');
int slots = int.Parse(first[0]), rooms = int.Parse(first[1]);
var all = new List<Session>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    all.Add(new Session(p[0], p[1], p[2], p[3] == "-" ? [] : p[3].Split(',')));
}
var slotOf = new Dictionary<string, int>();    // the timetable so far`;
  var SHOW = C`for (int k = 1; k <= slots; k++)
{
    var here = all.Where(s => slotOf.GetValueOrDefault(s.Name) == k).Select(s => s.Name).ToList();
    Console.WriteLine($"{k}: {(here.Count == 0 ? "-" : string.Join(" ", here))}");
}`;
  var FITS = C`bool Fits(Session s, int k)
{
    if (s.Needs.Any(n => !slotOf.TryGetValue(n, out int at) || at >= k)) return false;
    var here = all.Where(o => slotOf.GetValueOrDefault(o.Name) == k).ToList();
    return here.Count < rooms && here.All(o => o.Teacher != s.Teacher && o.Group != s.Group);
}`;
  var SESSION = C`record Session(string Name, string Teacher, string Group, string[] Needs);`;
  /* a chain of eight that must fill every slot, a session that takes its
     first place, and a free session between each two */
  var FAIR = (function () {
    var o = ["8 3", "opening tina hall -", "plan tina a1 -"], prev = "plan";
    ["build", "check", "mend", "paint", "pack", "ship", "sell"].forEach(function (n, i) {
      o.push("free" + (i + 1) + " s" + i + " f" + i + " -", n + " u" + i + " a1 " + prev); prev = n;
    });
    return o.join("\n");
  })();
  K.add({ concepts: {
    "timetable-order": { name: "The earliest slot", lesson: "D3.16", about: "an order that respects every need, and the first slot each can have" },
    "timetable-greedy": { name: "First slot that fits", lesson: "D3.16", about: "a quick first timetable, and the reason it can get stuck" },
    "timetable-search": { name: "Place, try, take back", lesson: "D3.16", about: "backtracking until nothing clashes, or proof that nothing works" },
    "search-cuts": { name: "Cutting the search", lesson: "D3.16", about: "see that a branch is hopeless before you walk down it" }
  } });
  lesson("D3.16", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "A coding club has a Saturday of short sessions. Each session has a teacher and a group. Some need another session **first**. There are only a few time slots, and only a few rooms.",
        "Put every session in a slot so that nothing clashes. By hand this takes an afternoon, and one late change ruins it.",
        "You will build the solver in three tasks: the **order**, a quick **greedy** timetable, and a **search** that does not give up.",
        "First the part that tells you whether a timetable is right. Write the checker before the solver: you will need it at every step."
      ] },
      run("check", "a timetable made by hand, and what is wrong with it", C`Session[] all =
[
    new("talk", "ana", "red", []), new("draw", "ana", "blue", []), new("code", "ben", "red", []),
    new("test", "ben", "blue", ["code"]), new("demo", "ana", "red", ["test"])
];
var byHand = new Dictionary<string, int> { ["talk"] = 1, ["draw"] = 1, ["code"] = 2, ["test"] = 2, ["demo"] = 3 };
foreach (string problem in Problems(byHand)) Console.WriteLine(problem);

IEnumerable<string> Problems(Dictionary<string, int> slotOf)
{
    foreach (var s in all)
        foreach (string need in s.Needs)
            if (slotOf[need] >= slotOf[s.Name]) yield return $"{s.Name} needs {need} first";
    for (int i = 0; i < all.Length; i++)
        for (int j = i + 1; j < all.Length; j++)
        {
            Session a = all[i], b = all[j];
            if (slotOf[a.Name] != slotOf[b.Name]) continue;
            if (a.Teacher == b.Teacher) yield return $"{a.Teacher} teaches {a.Name} and {b.Name} at once";
            if (a.Group == b.Group) yield return $"{a.Group} is in {a.Name} and {b.Name} at once";
        }
}

${SESSION}`),
      page("Core idea"),
      { ul: [
        "**Name the pattern** (D3.15), one part at a time.",
        "\"Needs … first\" is a **topological sort** (D3.6).",
        "\"Not in the same slot\" is a graph: sessions are vertices, and an edge joins two that **clash**. Giving slots so that joined sessions differ is called **graph colouring**. The slots are the colours.",
        "Colouring is hard in general: no fast method for every case is known. So: try greedy (D3.8), and if it fails, backtrack (D3.9)."
      ] },
      run("clashes", "from the facts to the graph", C`Session[] all =
[
    new("talk", "ana", "red", []), new("draw", "ana", "blue", []), new("code", "ben", "red", []),
    new("test", "ben", "blue", ["code"]), new("demo", "ana", "red", ["test"])
];
foreach (var a in all)
{
    var clash = all.Where(b => b != a && (a.Teacher == b.Teacher || a.Group == b.Group)).Select(b => b.Name);
    Console.WriteLine($"{a.Name}: {string.Join(" ", clash)}");
}

${SESSION}`),
      { ul: [
        "`talk`, `draw` and `demo` are joined to each other: ana teaches all three. So at least three slots are needed. Three is also the longest chain: `code`, `test`, `demo`.",
        "Such small facts are worth a minute. They tell you what is impossible **before** any search."
      ] },

      page("Rules"),
      { table: { head: ["A session s may go into slot k when", "Else"], rows: [
        ["every session it needs is placed in a slot **before** k", "it is too early"],
        ["fewer than `rooms` sessions are in k", "no room"],
        ["nobody in k has the same teacher", "the teacher clashes"],
        ["nobody in k has the same group", "the group clashes"]
      ] } },
      { h: "The earliest slot" },
      run("earliest", "the longest chain of needs that ends here", C`var needs = new Dictionary<string, string[]>
{
    ["talk"] = [], ["code"] = [], ["test"] = ["code"], ["demo"] = ["test", "talk"], ["prize"] = ["demo"]
};
var earliest = new Dictionary<string, int>();
foreach (string name in needs.Keys) Earliest(name);
Console.WriteLine(string.Join(", ", earliest.OrderBy(e => e.Value).ThenBy(e => e.Key, StringComparer.Ordinal).Select(e => $"{e.Key} {e.Value}")));

int Earliest(string name)          // one more than the latest of the sessions it needs
{
    if (earliest.TryGetValue(name, out int known)) return known;
    int slot = 1;
    foreach (string need in needs[name]) slot = Math.Max(slot, Earliest(need) + 1);
    return earliest[name] = slot;
}`),
      { ul: [
        "This is D3.11 on a graph: the state is a session, and the rule reads the sessions it needs.",
        "If two sessions need each other, even in a roundabout way, this recursion goes round until the stack overflows. Task 1 therefore works in the order of D3.6, which **finds** such a circle: at some point nothing is ready.",
        "If a chain is longer than the number of slots, there is no timetable. No search is needed to say so."
      ] },
      { h: "Three answers a solver may give" },
      { ul: [
        "**Here is a timetable.** The checker can prove it.",
        "**There is none.** Only a complete search, or a counting argument, may say this. A greedy pass may not.",
        "**I stopped.** The budget ran out. Say it honestly: it is not the same as \"none\"."
      ] },

      page("Variations"),
      { h: "Greedy, and why it gets stuck" },
      run("greedy", "each session takes the first slot that fits: two orders, two results", C`// a clashes with y and z, b with x and z, c with x and y
string[] clashes = { "ay", "az", "bx", "bz", "cx", "cy" };
Show("abcxyz");
Show("axbycz");

void Show(string order)
{
    var slotOf = new Dictionary<char, int>();
    foreach (char s in order)
    {
        int k = 1;
        while (slotOf.Any(o => o.Value == k && Clash(s, o.Key))) k++;
        slotOf[s] = k;
    }
    Console.WriteLine($"{order}: {string.Join(" ", slotOf.Select(o => $"{o.Key}{o.Value}"))} → {slotOf.Values.Max()} slots");
}

bool Clash(char a, char b) => clashes.Contains($"{a}{b}") || clashes.Contains($"{b}{a}");`),
      { ul: [
        "The same six sessions need two slots or three. Only the **order** is different.",
        "Greedy never takes a choice back. In the second order a and x share slot 1, which looks good and ruins the rest."
      ] },
      { h: "Backtracking: take it back" },
      run("search", "the bad order again, two slots only", C`string[] clashes = { "ay", "az", "bx", "bz", "cx", "cy" };
string order = "axbycz";
var slotOf = new Dictionary<char, int>();
int tries = 0;
bool found = Place(0);
Console.WriteLine(found ? string.Join(" ", slotOf.Select(o => $"{o.Key}{o.Value}")) : "none");
Console.WriteLine($"{tries} tries");

bool Place(int i)                            // can sessions i, i + 1, … be placed?
{
    if (i == order.Length) return true;      // everybody has a slot
    char s = order[i];
    for (int k = 1; k <= 2; k++)
    {
        tries++;
        if (slotOf.Any(o => o.Value == k && Clash(s, o.Key))) continue;
        slotOf[s] = k;                       // place it
        if (Place(i + 1)) return true;       // the rest worked out
        slotOf.Remove(s);                    // it did not: take it back
    }
    return false;                            // no slot works: the caller must change something
}

bool Clash(char a, char b) => clashes.Contains($"{a}{b}") || clashes.Contains($"{b}{a}");`),
      { ul: [
        "Three lines do it: place, go deeper, take back. `return true` stops everything as soon as the last session is placed.",
        "`return false` at the end is not a failure of the program. It tells the session before: *your* choice was wrong.",
        "Because every slot is tried for every session, `false` from `Place(0)` is a **proof** that there is no timetable."
      ] },
      { h: "Cut 1: leave room for what comes after" },
      run("window", "the latest slot, counted back from the end", C`string[] names = { "plan", "build", "check", "sell" };
int[] needs = { -1, 0, 1, 1 };                      // check and sell both need build
int slots = 4;
int[] earliest = new int[4], latest = new int[4];
for (int i = 0; i < 4; i++) earliest[i] = needs[i] < 0 ? 1 : earliest[needs[i]] + 1;
Array.Fill(latest, slots);
for (int i = 3; i >= 0; i--)
    if (needs[i] >= 0) latest[needs[i]] = Math.Min(latest[needs[i]], latest[i] - 1);
for (int i = 0; i < 4; i++) Console.WriteLine($"{names[i],-6} {earliest[i]} to {latest[i]}");`),
      { ul: [
        "`build` in slot 4 would leave no slot for `check`. So its **latest** slot is 3, and `plan` must be in 2 or earlier.",
        "Forwards for the earliest, **backwards** for the latest. The list must be in an order that respects the needs.",
        "A search that tries only slots inside the window sees the dead end at once, not ten sessions deeper."
      ] },
      run("cut", "a chain that must fill every slot, and two free sessions in between", C`foreach (int slots in new[] { 4, 5, 6 })
    Console.WriteLine($"{slots} slots: {Tries(slots, false),7:N0} tries, with the cut {Tries(slots, true),3}");

static int Tries(int slots, bool cut)
{
    // 0 and 1 have the same teacher; 1, 4, 5, 6 … are a chain as long as the day; 2 and 3 are free
    int n = slots + 3, tries = 0;
    int[] slotOf = new int[n], latest = new int[n];
    Array.Fill(latest, slots);
    if (cut) for (int i = n - 1, k = slots; i >= 4; i--) latest[i] = k--;
    if (cut) latest[1] = 1;
    Place(0);
    return tries;

    bool Place(int i)
    {
        if (i == n) return true;
        for (int k = 1; k <= latest[i]; k++)
        {
            tries++;
            if (i == 1 && slotOf[0] == k) continue;
            if (i >= 4 && k <= slotOf[i == 4 ? 1 : i - 1]) continue;
            slotOf[i] = k;
            if (Place(i + 1)) return true;
        }
        return false;
    }
}`),
      { h: "Cut 2: the hardest first" },
      run("fewest", "teachers who can come at few times go first", C`// one group, six sessions; the slots each teacher can do
int[][] can = { [1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 6], [1, 2, 3, 4], [1, 2, 3], [1, 2], [1] };
Console.WriteLine($"as given:            {Tries(can)} tries");
Console.WriteLine($"fewest slots first:  {Tries(can.OrderBy(c => c.Length).ToArray())} tries");

static int Tries(int[][] can)
{
    int tries = 0;
    var taken = new HashSet<int>();
    Place(0);
    return tries;

    bool Place(int i)
    {
        if (i == can.Length) return true;
        foreach (int k in can[i])
        {
            tries++;
            if (!taken.Add(k)) continue;
            if (Place(i + 1)) return true;
            taken.Remove(k);
        }
        return false;
    }
}`),
      { ul: [
        "A session with one possible slot is a fact, not a choice. Place it first, and everything else has to fit around it.",
        "The order changes **which** timetable you find and how long it takes. It never changes **whether** there is one."
      ] },
      { h: "Not only valid, but good" },
      run("best", "go on after the first timetable, and keep the one with the fewest gaps", C`int[][] can = { [1, 4, 5], [1, 2, 5], [3, 5] };       // three sessions of one group
var slotOf = new int[3];
int fewest = int.MaxValue;
string best = "";
int full = 0;
Place(0);
Console.WriteLine($"{full} timetables, best {best} with {fewest} gaps");

void Place(int i)
{
    if (i == can.Length)
    {
        full++;
        int gaps = slotOf.Max() - slotOf.Min() + 1 - slotOf.Length;
        if (gaps < fewest) (fewest, best) = (gaps, string.Join(" ", slotOf));
        return;
    }
    foreach (int k in can[i])
    {
        if (slotOf[..i].Contains(k)) continue;
        slotOf[i] = k;
        Place(i + 1);
    }
}`),
      { ul: [ "`Place` returns nothing here, since it never stops early. For larger problems leave a branch early. Careful: a later session can **fill** a gap. But the stretch from first to last slot never gets shorter, so stop when that stretch, less the number of **all** the sessions, is already as large as the best." ] },

      page("Under the hood"),
      run("growth", "one teacher, n sessions, n − 1 slots: hopeless, and slow to notice", C`for (int n = 4; n <= 8; n++)
{
    int tries = 0;
    var taken = new HashSet<int>();
    Place(0);
    Console.WriteLine($"{n} sessions: {tries,6:N0} tries to find out that {n} is more than {n - 1}");

    bool Place(int i)
    {
        if (i == n) return true;
        for (int k = 1; k < n; k++)
        {
            tries++;
            if (!taken.Add(k)) continue;
            if (Place(i + 1)) return true;
            taken.Remove(k);
        }
        return false;
    }
}`),
      { ul: [
        "One more session makes it five to eight times longer. The search sees slots one at a time. It has no idea of **counting**.",
        "You do: count the sessions of each teacher and each group first. More than the number of slots? Then there is no timetable, after no tries at all.",
        "This is typical. The search is a few lines that never change. All the speed comes from what you **know** about the problem and check early.",
        "In the worst case it is still exponential: up to slotsⁿ. That is why the solver has a budget."
      ] },

      page("Pitfalls"),
      { h: "Changing a copy — CS1612" },
      run("pit-copy", "a tuple in a list cannot be changed in place", C`var plan = new List<(string Name, int Slot)> { ("talk", 0), ("code", 0) };
plan[0].Slot = 1;
Console.WriteLine(plan[0].Slot);`),
      "The list's indexer hands you a **copy** (D1.6), so the change would be lost. Write the whole item, `plan[0] = (\"talk\", 1)`, or keep the slots in a dictionary or an array of their own.",
      { h: "A need that has no slot yet — KeyNotFoundException" },
      run("pit-missing", "sessions placed in the order of the file", C`var needs = new Dictionary<string, string[]> { ["test"] = ["code"], ["code"] = [] };
var slotOf = new Dictionary<string, int>();
foreach (var (name, before) in needs)
    slotOf[name] = before.Select(n => slotOf[n] + 1).DefaultIfEmpty(1).Max();
Console.WriteLine(slotOf["test"]);`),
      "`code` comes later in the list, so it has no slot when `test` asks. Sort by needs first, or use `TryGetValue` and say what a missing one means.",
      { h: "Placed, and never taken back" },
      run("pit-undo", "there is a timetable: x 2, y 1", C`int[][] can = { [1, 2], [1] };       // y can only come in slot 1
var taken = new HashSet<int>();
Console.WriteLine(Place(0) ? "found" : "no timetable");

bool Place(int i)
{
    if (i == can.Length) return true;
    foreach (int k in can[i])
        if (taken.Add(k) && Place(i + 1)) return true;
    return false;
}`),
      "x took slot 1, y failed, and slot 1 stayed taken. A search that forgets to undo does not crash. It says **no**, and people believe it. After every failed deeper call put everything back: `taken.Remove(k)`.",
      { h: "The answer from below is thrown away" },
      run("pit-ignored", "Place(i + 1) returns true, and nobody listens", C`var slotOf = new Dictionary<int, int>();
Console.WriteLine($"{Place(0)}, {slotOf.Count} placed");

bool Place(int i)
{
    if (i == 3) return true;
    for (int k = 1; k <= 3; k++)
    {
        if (slotOf.ContainsValue(k)) continue;
        slotOf[i] = k;
        Place(i + 1);
        slotOf.Remove(i);
    }
    return false;
}`),
      "It finds a timetable, takes it apart again and reports failure. The line must be `if (Place(i + 1)) return true;`.",

      page("Choosing"),
      { table: { head: ["The situation", "Use"], rows: [
        ["only needs, no clashes", "the order of D3.6: earliest slots are the answer"],
        ["a timetable now, a few left over is fine", "greedy, busiest sessions first"],
        ["all must be placed, up to a few dozen sessions", "backtracking with cuts"],
        ["you must **know** that there is none", "counting first, then a complete search"],
        ["hundreds of sessions, or many wishes", "a ready-made constraint solver, or improving a greedy timetable bit by bit"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** D3.6 topological sort; D3.8 greedy; D3.9 backtracking; D3.11 answers you keep; 12.12 graphs.",
        "**Next:** the harder half of the ladder on the Katas page. In a track, this solver behind a web page (T1) or a window (T2) is a good project of your own.",
        "**AQA:** 4.4.4.5 intractable problems and heuristics; 4.2.5.1 graphs; 4.4.1.1 problem-solving."
      ] },
      page("Good practice"),
      { ul: [
        "Work in this order: the checker, the order, greedy, the search, the cuts. Each one is tested before the next begins.",
        "Run the checker on every timetable your solver prints, for as long as you are changing it.",
        "Count tries, not seconds: the number is the same on every computer, and it shows at once whether a cut works.",
        "Say in one sentence why a cut never throws away a solution. If you cannot, it probably does."
      ] },
      page("Practise"),
      { ul: [
        "**Task 1, *The order*:** which session when at the earliest, or the circle that makes it impossible.",
        "**Task 2, *First come, first served*:** the greedy timetable, and who is left over.",
        "**Task 3, *Until nothing clashes*:** the search, inside a budget of 20,000 tries.",
        "All three read the same kind of line: name, teacher, group, and what it needs."
      ] },
      page("Quick reference"),
      run("qr", "the skeleton of every search like this", C`int[][] can = { [1, 2, 3], [1, 2], [1] };
var slotOf = new Dictionary<int, int>();
Console.WriteLine(Place(0) ? string.Join(" ", slotOf.Values) : "none");

bool Place(int i)
{
    if (i == can.Length) return true;             // done
    foreach (int k in can[i])                     // each choice
    {
        if (slotOf.ContainsValue(k)) continue;    // allowed?
        slotOf[i] = k;                            // place
        if (Place(i + 1)) return true;            // deeper
        slotOf.Remove(i);                         // take back
    }
    return false;                                 // nothing works here
}`),
      { ul: [
        "Earliest slot: 1 + the largest earliest of what it needs. Latest: 1 less than the smallest latest of what needs it.",
        "Greedy: the first slot that fits, and never look back.",
        "Search: place, go deeper, take back.",
        "Cuts: count first, stay inside the window, the hardest first."
      ] },
      { table: { head: ["Problem", "Means", "Page"], rows: [
        ["CS1612", "a struct or tuple in a list, changed in place", "Pitfalls"],
        ["KeyNotFoundException", "a needed session has no slot yet", "Pitfalls"],
        ["\"no timetable\", but there is one", "something was not taken back", "Pitfalls"],
        ["over budget", "dead ends are seen too late", "Variations"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var needs = new (string Name, string[] Needs)[]
    { ("a", []), ("b", ["a"]), ("c", []), ("d", ["b", "c"]), ("e", ["c"]) };
var slot = new Dictionary<string, int>();
foreach (var (name, before) in needs)
    slot[name] = before.Select(n => slot[n] + 1).DefaultIfEmpty(1).Max();
Console.WriteLine(string.Join(" ", slot.Values));`, why: "d waits for b (slot 2) and c (slot 1): the later one decides, so 3. e only waits for c.", concepts: ["timetable-order"] },
        { id: "p2", src: C`string[] teacher = { "ana", "ana", "ben", "ana", "ben" };
var slots = new List<List<string>>();
foreach (string t in teacher)
{
    var free = slots.FirstOrDefault(s => !s.Contains(t) && s.Count < 2);
    if (free is null) slots.Add(free = new List<string>());
    free.Add(t);
}
Console.WriteLine(string.Join(" | ", slots.Select(s => string.Join(" ", s))));`, why: "The third session goes back to slot 1, which has room and no ben. The last one finds slot 2 with ana alone.", concepts: ["timetable-greedy"] },
        { id: "p3", src: C`int[][] can = { [1, 2], [2, 3], [1] };
int[] slot = new int[3];
Place(0);

bool Place(int i)
{
    if (i == 3) return true;
    foreach (int k in can[i])
    {
        if (slot[..i].Contains(k)) continue;
        slot[i] = k;
        Console.Write($"{"abc"[i]}{k} ");
        if (Place(i + 1)) return true;
    }
    Console.Write("back ");
    return false;
}`, why: "c needs slot 1. With a in 1, both places for b fail; then a moves to 2, b to 3, and c fits.", concepts: ["timetable-search"] }
      ],
      fill: [
        { id: "f1", q: "Three slots; b needs a, c needs b. Fill the gap so that latest[i] is the last slot that still leaves room.", src: C`int[] needs = { -1, 0, 1 };
int[] latest = { 3, 3, 3 };
for (int i = 2; i >= 0; i--)
    if (needs[i] >= 0) latest[needs[i]] = Math.Min(latest[needs[i]], @@);
Console.WriteLine(string.Join(" ", latest));`, out: "1 2 3", answer: "latest[i] - 1", concepts: ["search-cuts"] },
        { id: "f2", q: "Fill the gap so that a failed choice is taken back.", src: C`int[][] can = { [1, 2, 3], [1, 3], [1], [3, 4] };
var taken = new HashSet<int>();
Console.WriteLine(Place(0) ? "found" : "none");

bool Place(int i)
{
    if (i == can.Length) return true;
    foreach (int k in can[i])
    {
        if (!taken.Add(k)) continue;
        if (Place(i + 1)) return true;
        @@;
    }
    return false;
}`, out: "found", answer: "taken.Remove(k)", concepts: ["timetable-search"] }
      ],
      bug: [
        { id: "b1", q: "Two rooms, and all three sessions have different teachers. The greedy pass should print 1 1 2.", src: C`string[] teacher = { "ana", "ben", "cem" };
int[] slot = new int[3];
for (int i = 0; i < 3; i++)
{
    int k = 1;
    while (Enumerable.Range(0, i).Any(j => slot[j] == k && teacher[j] == teacher[i])) k++;
    slot[i] = k;
}
Console.WriteLine(string.Join(" ", slot));`, out: "1 1 2", fixedText: "prints 1 1 2", why: "Only teachers are checked. A slot is also closed when it already holds as many sessions as there are rooms: test slot.Count(x => x == k) >= 2 as well.", concepts: ["timetable-greedy"] },
        { id: "b2", q: "Five sessions, one teacher, four slots. It should see this before the search, and print too many sessions, then 0 tries.", src: C`string[] teacher = { "ana", "ana", "ana", "ana", "ana" };
int slots = 4, tries = 0;
var taken = new HashSet<int>();
if (teacher.Length > slots * 2) Console.WriteLine("too many sessions");
else Place(0);
Console.WriteLine($"{tries} tries");

bool Place(int i)
{
    if (i == teacher.Length) return true;
    for (int k = 1; k <= slots; k++)
    {
        tries++;
        if (!taken.Add(k)) continue;
        if (Place(i + 1)) return true;
        taken.Remove(k);
    }
    return false;
}`, out: "too many sessions\n0 tries", fixedText: "it counts first, and prints 0 tries", why: "The test compares all sessions with slots times rooms. Count for each teacher: teacher.CountBy(t => t).Any(c => c.Value > slots) means that there is no timetable.", concepts: ["search-cuts"] }
      ]
    },
    flashcards: [
      ["Which known problem is \"give slots so that clashing sessions differ\"?", "Graph colouring: sessions are vertices, clashes are edges, slots are colours."],
      ["How do you work out the earliest slot of a session?", "One more than the largest earliest slot of the sessions it needs; 1 if it needs none."],
      ["How do you work out the latest slot of a session?", "One less than the smallest latest slot of the sessions that need it; otherwise the last slot."],
      ["Why may a greedy timetable leave a session over although a full timetable exists?", "It never takes a choice back, and an early choice can block a later session."],
      ["Which three steps does backtracking repeat for each choice?", "Place it, go deeper, and take it back if the deeper call fails."],
      ["When may a solver say \"there is no timetable\"?", "After a complete search, or after a counting argument. Never after a greedy pass."],
      ["What is a cut in a search?", "A test that shows early that a branch cannot lead to a solution, so it is not entered."],
      ["Why place the session with the fewest possible slots first?", "It leaves the least choice, so dead ends show near the top of the search."],
      ["What does a search do that forgets to take a choice back?", "It wrongly reports that nothing works; it does not crash."],
      ["Why write the checker before the solver?", "It tells you, independently of how a timetable was made, whether it is right."]
    ],
    quiz: [
      { q: "ana teaches 5 sessions and there are 4 slots. What should the solver do?", opts: ["search, since greedy may be wrong", "say at once that there is no timetable", "put the busiest session of ana first", "raise its budget and search longer"], ans: 1, why: "Five sessions of one teacher need five different slots; counting proves it without any search." },
      { q: "There are 6 slots. d needs c, c needs b, and nothing needs d. What is the latest slot of b?", opts: ["3", "4", "5", "6"], ans: 1, why: "d can be in 6, so c at the latest in 5 and b in 4." },
      { q: "A search with a cut finds **no** timetable, and without the cut it finds one. What do you know?", opts: ["the cut throws away real solutions", "the budget of the search was too small", "the sessions were in a different order", "the checker accepts a wrong timetable"], ans: 0, why: "A correct cut only skips branches without solutions, so both searches must agree on whether one exists." },
      { q: "You change the order in which sessions are placed. What can **not** change?", opts: ["which timetable is found first", "the number of tries it takes", "whether a timetable is found at all", "the slot that a session gets"], ans: 2, why: "The search tries every combination in any order, so the existence of a solution stays the same." },
      { q: "In `Place`, why is `return false` at the end not an error?", opts: ["the caller then tries its next slot", "it only happens when the input is empty", "the next call of Place overwrites it", "the search starts again from the top"], ans: 0, why: "False tells the session before that its choice left no way on, so it takes that choice back." }
    ]
  });
  K.add({ tasks: {
    "D3.16-order": { lesson: "D3.16", title: "The order", tier: "core", minutes: 30, concepts: ["timetable-order"],
      statement: ["Task 1 of 3. Read sessions, one on each line, until an empty line: `name teacher group needs`. `needs` is a list of names with commas and no spaces, or `-`.", "Put the sessions in an order in which each comes after everything it needs. Whenever several are ready, take the one that stands **first in the input**. Print each as its name and its **earliest** slot.", "End with `at least N slots`, N being the largest earliest slot. If some sessions can never be ready, print the ones that can, and then `cannot order:` and the others in the order of the input."],
      starter: C`var all = new List<Session>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    all.Add(new Session(p[0], p[1], p[2], p[3] == "-" ? [] : p[3].Split(',')));
}
var earliest = new Dictionary<string, int>();    // the sessions that are in the order already

${SESSION}
`,
      examples: [{ stdin: "show mia blue games,maps\nmaps tom red intro\ngames tom blue -\nintro mia red -\nquiz raj red maps", out: "games 1\nintro 1\nmaps 2\nshow 3\nquiz 3\nat least 3 slots" }, { stdin: "a ana red c\nb ben red -\nc ana blue d\nd cem red a,b", out: "b 1\ncannot order: a c d" }],
      hidden: [{ stdin: "solo ana red -", out: "solo 1\nat least 1 slots" }, { stdin: "x ana red x", out: "cannot order: x" }, { stdin: "talk ana red -\ndraw ana blue -\ncode ben red -\ntest ben blue code\ndemo ana red test", out: "talk 1\ndraw 1\ncode 1\ntest 2\ndemo 3\nat least 3 slots" }, { stdin: "e t g d\nd t g c\nc t g b\nb t g a\na t g -", out: "a 1\nb 2\nc 3\nd 4\ne 5\nat least 5 slots" }, { stdin: "late ana red first\nfirst ben blue -\nother cem green -", out: "first 1\nlate 2\nother 1\nat least 2 slots" }],
      hints: ["Ready means: not in earliest yet, and every name in Needs is. Look for the first ready session, again and again, until there is none.", "var next = all.FirstOrDefault(s => !earliest.ContainsKey(s.Name) && s.Needs.All(earliest.ContainsKey)); null means that you are finished or stuck.", "Its slot is next.Needs.Select(n => earliest[n] + 1).DefaultIfEmpty(1).Max(). At the end, the sessions that are not in earliest are the ones that cannot be ordered."],
      answer: C`var all = new List<Session>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] p = line.Split(' ');
    all.Add(new Session(p[0], p[1], p[2], p[3] == "-" ? [] : p[3].Split(',')));
}
var earliest = new Dictionary<string, int>();    // the sessions that are in the order already

while (all.FirstOrDefault(s => !earliest.ContainsKey(s.Name) && s.Needs.All(earliest.ContainsKey)) is Session next)
{
    int slot = next.Needs.Select(n => earliest[n] + 1).DefaultIfEmpty(1).Max();
    earliest[next.Name] = slot;
    Console.WriteLine($"{next.Name} {slot}");
}
var stuck = all.Where(s => !earliest.ContainsKey(s.Name)).Select(s => s.Name).ToList();
Console.WriteLine(stuck.Count > 0
    ? $"cannot order: {string.Join(" ", stuck)}"
    : $"at least {earliest.Values.Max()} slots");

${SESSION}` },
    "D3.16-greedy": { lesson: "D3.16", title: "First come, first served", tier: "core", minutes: 30, concepts: ["timetable-greedy"],
      statement: ["Task 2 of 3. The first line holds the number of slots and of rooms. Then come the sessions as in task 1, already in an order in which each comes after what it needs.", "Go through them once. Put each into the **first** slot that fits: later than every session it needs, fewer than `rooms` sessions in it, nobody with the same teacher, nobody with the same group. A session whose need was not placed cannot be placed either.", "Print each slot with its sessions in the order of the input, or `-` if it is empty. Then print `all placed`, or `not placed:` and the names. The starter reads the input."],
      starter: READ + C`

// place each session once

${SHOW}

${SESSION}
`,
      examples: [{ stdin: "3 2\nintro mia red -\nloops mia red intro\ngames tom blue -\nmaps tom red intro\nshow mia blue games", out: "1: intro games\n2: loops\n3: maps show\nall placed" }, { stdin: "3 2\ntalk ana red -\ndraw ana blue -\ncode ben red -\ntest ben blue code\ndemo ana red test", out: "1: talk\n2: draw code\n3: test\nnot placed: demo" }],
      hidden: [{ stdin: "2 1\na ana red -\nb ben blue -\nc cem green -\nd dan pink c", out: "1: a\n2: b\nnot placed: c d" }, { stdin: "4 3\na ana red -", out: "1: a\n2: -\n3: -\n4: -\nall placed" }, { stdin: "3 3\ntalk ana red -\ndraw ana blue -\ncode ben red -\ntest ben blue code\ndemo ana red test", out: "1: talk\n2: draw code\n3: test\nnot placed: demo" }],
      hints: ["Write bool Fits(Session s, int k) with the four rules, and use it in a loop over k from 1 to slots.", "The needs: s.Needs.All(n => slotOf.TryGetValue(n, out int at) && at < k). The sessions already in slot k: all.Where(o => slotOf.GetValueOrDefault(o.Name) == k); a session with no slot gives 0.", "for each s: int k = 1; while (k <= slots && !Fits(s, k)) k++; if (k <= slots) slotOf[s.Name] = k; else notPlaced.Add(s.Name);"],
      answer: READ + C`

var notPlaced = new List<string>();
foreach (var s in all)
{
    int k = 1;
    while (k <= slots && !Fits(s, k)) k++;
    if (k <= slots) slotOf[s.Name] = k;
    else notPlaced.Add(s.Name);
}

${SHOW}
Console.WriteLine(notPlaced.Count == 0 ? "all placed" : $"not placed: {string.Join(" ", notPlaced)}");

${FITS}

${SESSION}` },
    "D3.16-solve": { lesson: "D3.16", title: "Until nothing clashes", tier: "stretch", minutes: 45, concepts: ["timetable-search", "search-cuts"],
      statement: ["Task 3 of 3. The input is that of task 2, but now every session must be placed. Search with **backtracking**: take the sessions in the order of the input, and for each try the slots from the lowest up. So the answer is the first complete timetable in that order. Print its slots as in task 2, or `no timetable`.", "Budget: add 1 to `tries` for each session you test in a slot. Then print `within budget` when `tries` is at most 20,000, otherwise `over budget`. For the last test the plain search needs more than 30 million tries. Work out the **latest** slot of each session first, and never try a later one."],
      starter: READ + C`
int tries = 0;

bool found = false;    // your search

if (!found) Console.WriteLine("no timetable");
else
${SHOW}
Console.WriteLine(tries <= 20_000 ? "within budget" : "over budget");

${SESSION}
`,
      examples: [{ stdin: "3 2\ntalk ana red -\ndraw ana blue -\ncode ben red -\ntest ben blue code\ndemo ana red test", out: "1: draw code\n2: talk test\n3: demo\nwithin budget" }, { stdin: "2 2\na ana red -\nb ana blue -\nc ana green -", out: "no timetable\nwithin budget" }],
      hidden: [{ stdin: "4 2\na ana red -\nb ben blue a\nc ana red b\nd ben blue c\ne ana red d", out: "no timetable\nwithin budget" }, { stdin: "3 2\nintro mia red -\nloops mia red intro\ngames tom blue -\nmaps tom red intro\nshow mia blue games", out: "1: intro games\n2: loops\n3: maps show\nwithin budget" }, { stdin: "2 1\na ana red -\nb ben blue -", out: "1: a\n2: b\nwithin budget" }, { stdin: FAIR, out: "1: plan free1 free2\n2: opening build free3\n3: check free4 free5\n4: mend free6 free7\n5: paint\n6: pack\n7: ship\n8: sell\nwithin budget" }],
      rules: [uses(/tries\s*(\+\+|\+=)|\+\+\s*tries/, "Count each session tested in a slot in tries.")],
      hints: ["bool Place(int i): true when i == all.Count; for each slot k: tries++; if Fits(all[i], k), store the slot, and if (Place(i + 1)) return true; then slotOf.Remove(all[i].Name). After the loop return false. Fits is that of task 2.", "The latest slots: var latest = all.ToDictionary(s => s.Name, s => slots); then go through all from the last to the first, and for each need n: latest[n] = Math.Min(latest[n], latest[s.Name] - 1).", "In Place let k run from 1 to latest[all[i].Name], not to slots. If a chain is too long, some latest slot is 0 and the search ends at once."],
      answer: READ + C`
int tries = 0;

var latest = all.ToDictionary(s => s.Name, s => slots);
for (int i = all.Count - 1; i >= 0; i--)
    foreach (string need in all[i].Needs)
        latest[need] = Math.Min(latest[need], latest[all[i].Name] - 1);

bool found = Place(0);

if (!found) Console.WriteLine("no timetable");
else
${SHOW}
Console.WriteLine(tries <= 20_000 ? "within budget" : "over budget");

bool Place(int i)
{
    if (i == all.Count) return true;
    Session s = all[i];
    for (int k = 1; k <= latest[s.Name]; k++)
    {
        tries++;
        if (!Fits(s, k)) continue;
        slotOf[s.Name] = k;
        if (Place(i + 1)) return true;
        slotOf.Remove(s.Name);
    }
    return false;
}

${FITS}

${SESSION}` }
  }, cards: {
    "uD316-earliest": { title: "The earliest slot", lesson: "D3.16", concepts: ["timetable-order"], kind: "write",
      vary: function (r, n) {
        var zero = n % 2 === 1, what = pick(r, ["Lessons", "Jobs", "Courses"]), base = zero ? 0 : 1;
        var lev = function (l) { var m = {}; return l.split(" ").map(function (p) { var q = p.split(":"); m[q[0]] = q[1] ? 1 + Math.max.apply(null, q[1].split(",").map(function (x) { return m[x]; })) : base; return q[0] + m[q[0]]; }).join(" "); };
        var rnd = "a:"; "bcdef".split("").forEach(function (c, i) { var bs = "abcde".slice(0, i + 1).split("").filter(function () { return r(3) === 0; }); rnd += " " + c + ":" + bs.join(","); });
        var head = "var needs = (Console.ReadLine() ?? \"\").Split(' ').Select(p => p.Split(':'))\n    .Select(p => (Name: p[0], Needs: p[1].Split(',', StringSplitOptions.RemoveEmptyEntries))).ToList();\nvar slot = Earliest(needs);\nConsole.WriteLine(string.Join(\" \", needs.Select(n => $\"{n.Name}{slot[n.Name]}\")));\n";
        return { prompt: what + " come in an order in which each stands after what it needs. Write `static Dictionary<string, int> Earliest(List<(string Name, string[] Needs)> needs)`: the earliest slot of each, the first slot being number " + base + ". The starter reads `a: b:a c:a,b` and calls it.",
          label: what + ", first slot " + base, params: [String(base)],
          starter: head,
          cases: ["a: b:a c:a,b", "a: b: c:", rnd, "a: b:a c:b d:a e:d,c"].map(function (l) { return { stdin: l, out: lev(l) }; }),
          rules: [{ id: "sig", test: function (s) { return /static\s+Dictionary<\s*string\s*,\s*int\s*>\s+Earliest\s*\(/.test(s); }, msg: "Write static Dictionary<string, int> Earliest(…)." }],
          hint: "In the given order: " + base + " when nothing is needed, otherwise one more than the largest slot of its needs, which are done already.",
          answer: head + "\nstatic Dictionary<string, int> Earliest(List<(string Name, string[] Needs)> needs)\n{\n    var slot = new Dictionary<string, int>();\n    foreach (var (name, before) in needs)\n        slot[name] = before.Select(b => slot[b] + 1).DefaultIfEmpty(" + base + ").Max();\n    return slot;\n}" };
      } },
    "uD316-greedy": { title: "The first slot that fits", lesson: "D3.16", concepts: ["timetable-greedy"], kind: "predict",
      vary: function (r) {
        var t = []; for (var i = 0; i < 5; i++) t.push(pick(r, ["ana", "ben", "cem"]));
        var rooms = 2 + r(2);
        return { prompt: "What does this print?", label: "five sessions, " + rooms + " rooms", params: [],
          src: "string[] teacher = { \"" + t.join("\", \"") + "\" };\nint rooms = " + rooms + ";\nint[] slot = new int[5];\nfor (int i = 0; i < 5; i++)\n{\n    int k = 1;\n    while (slot.Count(x => x == k) >= rooms\n        || Enumerable.Range(0, i).Any(j => slot[j] == k && teacher[j] == teacher[i])) k++;\n    slot[i] = k;\n}\nConsole.WriteLine(string.Join(\" \", slot));",
          hint: "For each session start at slot 1. Skip a slot that is full or has the same teacher." };
      } },
    "uD316-search": { title: "Follow the search", lesson: "D3.16", concepts: ["timetable-search"], kind: "predict",
      vary: function (r) {
        var can = pick(r, [[[1, 2], [1, 3], [1]], [[1, 2, 3], [1, 2], [1]], [[2, 1], [2], [1, 3]], [[1, 2], [1], [2]], [[1, 3], [2, 3], [3, 1]], [[3, 2], [3], [1, 2]], [[1, 2], [2, 3], [2, 1]]]);
        var abc = pick(r, ["abc", "xyz", "pqr"]);
        return { prompt: "What does this print?", label: "three sessions, all in different slots", params: [],
          src: "int[][] can = { [" + can.map(function (c) { return c.join(", "); }).join("], [") + "] };\nint[] slot = new int[3];\nConsole.WriteLine(Place(0) ? \"found\" : \"none\");\n\nbool Place(int i)\n{\n    if (i == 3) return true;\n    foreach (int k in can[i])\n    {\n        if (slot[..i].Contains(k)) continue;\n        slot[i] = k;\n        Console.Write($\"{\"" + abc + "\"[i]}{k} \");\n        if (Place(i + 1)) return true;\n    }\n    Console.Write(\"back \");\n    return false;\n}",
          hint: "A slot taken by an earlier session is skipped and prints nothing. When no slot is left it prints back, and the session before goes on to its next slot." };
      } },
    "uD316-cuts": { title: "The latest slot", lesson: "D3.16", concepts: ["search-cuts"], kind: "predict",
      vary: function (r) {
        var slots = 4 + r(4), needs = [-1, r(2) - 1, 0, 0, 0]; needs[2] = r(2); needs[3] = r(3); needs[4] = r(4);
        return { prompt: "`needs[i]` is the session that i needs, or -1. What does this print?", label: "five sessions, " + slots + " slots", params: [],
          src: "int[] needs = { " + needs.join(", ") + " };\nint[] latest = new int[5];\nArray.Fill(latest, " + slots + ");\nfor (int i = 4; i >= 0; i--)\n    if (needs[i] >= 0)\n        latest[needs[i]] = Math.Min(latest[needs[i]], latest[i] - 1);\nConsole.WriteLine(string.Join(\" \", latest));",
          hint: "Go from the last session to the first. Each pushes the one it needs to at least one slot earlier than itself." };
      } }
  } });
})();

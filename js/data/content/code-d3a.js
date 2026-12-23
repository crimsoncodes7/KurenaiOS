/* Kurenai OS — data/content/code-d3a.js
   Code · deepening module D3, Algorithms and problem solving · Part A ·
   Structures and searches, D3.1–D3.5 (docs/code-plan.md §3.2), in the app on
   the FULL runtime (where: "sandbox", invariant 105).

   A way to attack a problem (D3.1), heaps (D3.2), tries (D3.3), union-find
   (D3.4) and two positions moving over one array (D3.5). Each goes on from
   unit 12 and links back to it. Work is shown by counting, never by a clock.
   A task about cost has a step budget the learner's own counter reports, and
   a hidden large case made from a seed (GEN) that a slow method cannot finish
   inside the runner's 5,000,000 statements. Sources are String.raw templates;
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
     D3.1 Attacking a problem
     ================================================================ */
  K.add({ concepts: {
    "small-examples": { name: "Examples before code", lesson: "D3.1", about: "worked by hand: ordinary, empty, single, equal, negative" },
    "affordable-cost": { name: "From input size to Big O", lesson: "D3.1", about: "which orders of growth fit a step budget" },
    "slow-oracle": { name: "A slow answer you trust", lesson: "D3.1", about: "check a fast method against a plain one on small inputs" },
    "running-totals": { name: "Running totals", lesson: "D3.1", about: "add up once, then any stretch is one subtraction" }
  } });
  lesson("D3.1", {
    aqa: "4.4.1.1",
    notes: [
      page("The problem it solves"),
      { ul: [
        "You read a problem, an idea arrives, you type it, and the example passes. Then a hidden test fails, and you do not know which part is wrong.",
        "Unit 12 gave you known algorithms. This lesson is about the step before: what to do when nobody tells you which one fits.",
        "The running problem: a café's till writes every change. Money in is positive, money out is negative. A **stretch** is one or more entries in a row. **How many stretches add up to exactly K?**"
      ] },
      run("clever", "a quick idea passes the first example and fails the second", C`Console.WriteLine($"1 2 3 make 3:   got {Quick(new[] { 1, 2, 3 }, 3)}, by hand 2");
Console.WriteLine($"2 -2 3 make 3:  got {Quick(new[] { 2, -2, 3 }, 3)}, by hand 2");

static int Quick(int[] till, int k)
{
    int found = 0, left = 0, total = 0;
    for (int right = 0; right < till.Length; right++)
    {
        total += till[right];
        while (total > k && left <= right) total -= till[left++];
        if (total == k) found++;
    }
    return found;
}`),
      { ul: [
        "In the first, `1 2` and `3` both make 3. In the second, `3` alone makes 3, and so does the whole of `2 -2 3`.",
        "The idea is not silly: it works when every entry is positive (D3.5). It was **used without checking** that this problem allows it."
      ] },
      page("Core idea"),
      "Five moves, in this order. Each one is short, and each makes the next one easier.",
      { ol: [
        "**Say it again** in your own words: what goes in, what comes out, what counts as the same.",
        "**Work small examples by hand**, the awkward ones included.",
        "**Write the slow answer**: the one that is obviously right.",
        "**Count its steps** and compare them with the size of the input.",
        "**Find the waste** and remove it, then **check** the fast answer against the slow one."
      ] },
      { h: "Moves 1 to 3: examples, then the obvious answer" },
      run("slow", "the examples come first, as data; the slow answer has to agree", C`var examples = new (int[] Till, int K, int Want)[]
{
    (new[] { 1, 2, 3 }, 3, 2),    // ordinary
    (new[] { 2, -2, 3 }, 3, 2),   // money out as well
    (new[] { 0, 0 }, 0, 3),       // equal entries: 0, 0 and 0 0
    (new[] { 4 }, 9, 0),          // one entry, no answer
    (new int[0], 5, 0)            // nothing at all
};
foreach (var (till, k, want) in examples)
    Console.WriteLine($"[{string.Join(" ", till)}] make {k}: got {Slow(till, k)}, want {want}");

static int Slow(int[] till, int k)
{
    int found = 0;
    for (int from = 0; from < till.Length; from++)
        for (int to = from; to < till.Length; to++)
        {
            int total = 0;
            for (int i = from; i <= to; i++) total += till[i];
            if (total == k) found++;
        }
    return found;
}`),
      { ul: [
        "The `0 0` example settles a question the wording left open: do two stretches count separately when they hold the same numbers? Yes, because they are in different places.",
        "The slow answer copies the question: every start, every end, add it up, compare."
      ] },
      { h: "Move 4: count" },
      run("count", "additions made by the slow answer", C`foreach (int n in new[] { 10, 20, 40, 80 })
{
    long adds = 0;
    for (int from = 0; from < n; from++)
        for (int to = from; to < n; to++)
            for (int i = from; i <= to; i++) adds++;
    Console.WriteLine($"{n,3} entries: {adds,6} additions");
}`),
      { ul: [
        "Twice the entries, close to **eight** times the additions: O(n³). For a year of a busy till, 100,000 entries, that is hopeless."
      ] },
      { h: "Move 5: find the waste" },
      { ul: [
        "Waste is work whose answer you already had. Adding up entries 3 to 9 begins by adding up entries 3 to 8 again.",
        "So keep the total as `to` moves on: one addition for each pair of ends, O(n²).",
        "Now look at what is left. For each end you try every start. What you really ask is: *how many starts leave exactly K?*",
        "Write `total` for the sum of everything so far. A stretch that ends here makes K when the total **before it began** was `total - K`. So count how often each total has been seen."
      ] },
      run("fast", "one pass: a dictionary of the totals seen so far", C`int[] till = { 2, -2, 3 };
int k = 3, total = 0, found = 0;
var seen = new Dictionary<int, int> { [0] = 1 };    // before the first entry the total is 0
Console.WriteLine($"{"entry",5} {"total",5} {"look for",8} {"found",5}");
foreach (int entry in till)
{
    total += entry;
    found += seen.GetValueOrDefault(total - k);
    seen[total] = seen.GetValueOrDefault(total) + 1;
    Console.WriteLine($"{entry,5} {total,5} {total - k,8} {found,5}");
}
Console.WriteLine($"{found} stretches");`),
      { ul: [
        "At the last entry the total is 3, so it looks for a total of 0. That was seen **twice**: before the first entry, and after `2 -2`. Two stretches, as by hand.",
        "One look-up and one update an entry: O(n)."
      ] },
      page("Rules"),
      { h: "Let the size tell you the cost" },
      run("afford", "the slowest order that fits five million steps", C`const double budget = 5_000_000;
foreach (double n in new double[] { 10, 20, 150, 2_000, 200_000, 4_000_000 })
{
    var orders = new (string Name, double Steps)[]
    {
        ("n!", Factorial(n)), ("2^n", Math.Pow(2, n)), ("n^3", n * n * n),
        ("n^2", n * n), ("n log n", n * Math.Log2(n)), ("n", n)
    };
    string slowest = orders.First(o => o.Steps <= budget).Name;
    Console.WriteLine($"n = {n,9:N0}: up to {slowest}");
}

static double Factorial(double n)
{
    double f = 1;
    for (int i = 2; i <= n && f <= budget; i++) f *= i;    // far enough once it is over
    return f;
}`),
      { ul: [
        "Five million is a real limit: this app stops a program after 5,000,000 statements or three seconds, whichever comes first.",
        "On a computer of your own the figure is far larger, very roughly a hundred million simple steps a second. The **table keeps its shape**: ten times the budget lets n² grow only about three times.",
        "One step of an algorithm is usually several statements, so leave room: aim for a tenth of the budget, not all of it."
      ] },
      { table: { head: ["The statement says", "It is hinting at"], rows: [
        ["n is at most 20", "trying every subset, O(2ⁿ)"],
        ["n is at most a few thousand", "a loop in a loop, O(n²)"],
        ["n is 100,000 or more", "O(n log n) or O(n)"],
        ["the input is sorted", "halving (12.3), or two positions (D3.5)"],
        ["many questions about the same data", "prepare once, then answer each quickly"],
        ["every number is positive", "a growing total never comes back down (D3.5)"]
      ] } },
      { h: "Which examples to write" },
      { ul: [
        "**Nothing**: an empty list. **One** item. **Two** items, in both orders.",
        "**Equal** items, all of them the same.",
        "**Zero and negatives**, if the statement allows them.",
        "The answer at the **very start**, at the **very end**, and **no answer** at all.",
        "The **largest** size, for its cost and for overflow."
      ] },
      page("Variations"),
      "Four ways to remove waste. Most fast answers are one of these, or two together.",
      { h: "Add up beforehand" },
      run("totals", "running totals: any stretch is one subtraction", C`int[] steps = { 4, 1, 7, 0, 5, 2 };
var totals = new long[steps.Length + 1];           // totals[i] is the sum of the first i
for (int i = 0; i < steps.Length; i++) totals[i + 1] = totals[i] + steps[i];
Console.WriteLine(string.Join(" ", totals));

foreach (var (from, to) in new[] { (0, 5), (1, 3), (2, 2) })
    Console.WriteLine($"days {from} to {to}: {totals[to + 1] - totals[from]}");`),
      { ul: [
        "`totals` has one more item than the data, and starts with 0. That spare 0 is what makes a stretch from day 0 need no special case.",
        "The sum of days `from` to `to` is everything up to `to`, less everything before `from`."
      ] },
      { h: "Remember what you have seen" },
      run("seen", "is there a pair that cancels out? every pair, or one look-up each", C`int[] till = { 5, -3, 8, 2, -7, 4, 9, 3 };
int compared = 0;
for (int i = 0; i < till.Length; i++)
    for (int j = i + 1; j < till.Length; j++)
    {
        compared++;
        if (till[i] + till[j] == 0) Console.WriteLine($"pairs: {till[i]} and {till[j]}");
    }

int looked = 0;
var before = new HashSet<int>();
foreach (int x in till)
{
    looked++;
    if (before.Contains(-x)) Console.WriteLine($"set:   {-x} and {x}");
    before.Add(x);
}
Console.WriteLine($"{compared} comparisons against {looked} look-ups");`),
      { h: "Sort first" },
      run("sort", "the closest two values: after sorting, only neighbours can win", C`int[] marks = { 62, 41, 90, 55, 73, 58 };
int[] sorted = marks.Order().ToArray();
int best = int.MaxValue, looked = 0;
for (int i = 1; i < sorted.Length; i++)
{
    looked++;
    best = Math.Min(best, sorted[i] - sorted[i - 1]);
}
Console.WriteLine($"closest two differ by {best}");
Console.WriteLine($"{looked} neighbours looked at, of {marks.Length * (marks.Length - 1) / 2} pairs");`),
      { h: "Guess the answer, and test the guess" },
      run("guess", "the fewest pages a day that finish the chapters in time", C`int[] chapters = { 12, 30, 9, 25, 18, 21 };
int days = 3;
int low = chapters.Max(), high = chapters.Sum(), tests = 0;
while (low < high)
{
    int guess = (low + high) / 2;
    tests++;
    bool ok = DaysNeeded(guess) <= days;
    Console.WriteLine($"{guess} a day: {(ok ? "in time" : "too few")}");
    if (ok) high = guess; else low = guess + 1;
}
Console.WriteLine($"{low} pages a day, after {tests} tests");

int DaysNeeded(int pages)            // whole chapters, in order
{
    int used = 1, today = 0;
    foreach (int c in chapters)
    {
        if (today + c > pages) { used++; today = 0; }
        today += c;
    }
    return used;
}`),
      { ul: [
        "Finding the best limit is hard. **Testing** one limit is easy: read chapters until the day is full.",
        "If 48 pages a day is enough, 49 is too. Whenever \"enough\" stays enough, you can halve the range, as in 12.3."
      ] },
      page("Under the hood"),
      { h: "The slow answer is a test you did not have to think of" },
      { ul: [
        "A slow method you trust is called an **oracle**: it tells you the right answer for any small input.",
        "Most mistakes show up on a tiny input, so you can try **every** tiny input. Shortest first, so the first failure is also the easiest to trace by hand."
      ] },
      run("oracle", "every till of up to 4 entries from −2 to 2, against the slow answer", C`Check("the quick idea", Quick);
Check("totals seen", Fast);

static void Check(string name, Func<int[], int, int> method)
{
    int tested = 0;
    for (int length = 0; length <= 4; length++)
        for (int code = 0; code < Math.Pow(5, length); code++)
        {
            var till = new int[length];
            for (int i = 0, rest = code; i < length; i++, rest /= 5) till[i] = rest % 5 - 2;
            tested++;
            int slow = Slow(till, 1), fast = method(till, 1);
            if (slow == fast) continue;
            Console.WriteLine($"{name}: wrong on [{string.Join(" ", till)}], {fast} not {slow}");
            return;
        }
    Console.WriteLine($"{name}: agrees on all {tested}");
}

static int Slow(int[] till, int k)
{
    int found = 0;
    for (int from = 0; from < till.Length; from++)
    {
        int total = 0;
        for (int to = from; to < till.Length; to++)
            if ((total += till[to]) == k) found++;
    }
    return found;
}

static int Quick(int[] till, int k)
{
    int found = 0, left = 0, total = 0;
    for (int right = 0; right < till.Length; right++)
    {
        total += till[right];
        while (total > k && left <= right) total -= till[left++];
        if (total == k) found++;
    }
    return found;
}

static int Fast(int[] till, int k)
{
    int found = 0, total = 0;
    var seen = new Dictionary<int, int> { [0] = 1 };
    foreach (int entry in till)
    {
        total += entry;
        found += seen.GetValueOrDefault(total - k);
        seen[total] = seen.GetValueOrDefault(total) + 1;
    }
    return found;
}`),
      { ul: [
        "`code` counts 0, 1, 2 …, and its base 5 digits are the entries. That reaches every combination once.",
        "Agreeing on 781 small tills is **not a proof**. It is strong evidence, and it took two minutes.",
        "The proof is a sentence that stays true each time round the loop, an **invariant**: *`seen` holds how often each total has occurred before this entry.* If you can say it, you usually have not made the mistake."
      ] },
      page("Pitfalls"),
      { h: "No starting value for the best so far — CS0165" },
      run("pit-best", "the compiler sees that an empty list would leave best with no value", C`int[] changes = { -4, -9, -2 };
int best;
foreach (int x in changes)
    if (x > best) best = x;
Console.WriteLine(best);`),
      { h: "The wrong starting value" },
      run("pit-zero", "0 beats every negative number, though it is not in the list", C`int[] changes = { -4, -9, -2 };
int best = 0;
foreach (int x in changes)
    if (x > best) best = x;
Console.WriteLine($"largest: {best}");`),
      "It compiles now, and it is wrong. Start from the first item, or from `int.MinValue`, and decide what an **empty** list should answer. An all-negative example finds this in seconds.",
      { h: "Counting something for the first time — KeyNotFoundException" },
      run("pit-key", "++ reads before it writes, and the key is not there yet", C`var seen = new Dictionary<int, int>();
seen[7]++;
Console.WriteLine(seen[7]);`),
      "Use `seen[x] = seen.GetValueOrDefault(x) + 1;`, as in *Core idea*.",
      { h: "A step counter that overflows" },
      run("pit-count", "50,000 squared does not fit an int", C`int n = 50_000;
int pairs = n * n;
Console.WriteLine($"int:  {pairs}");
Console.WriteLine($"long: {(long)n * n}");`),
      "No exception: by default C# lets an `int` wrap round. Count steps and add up totals in a `long`.",
      page("Choosing"),
      { table: { head: ["You notice", "Try", "Where"], rows: [
        ["the same stretch added up again and again", "running totals", "this lesson"],
        ["\"have I met this before?\"", "a `HashSet` or a `Dictionary`", "4.3, 4.4"],
        ["order does not matter to the answer", "sort first", "4.8, 12.5"],
        ["always wanting the smallest of a changing set", "a heap", "D3.2"],
        ["words that begin the same way", "a trie", "D3.3"],
        ["\"are these two connected yet?\"", "union-find", "D3.4"],
        ["a stretch that only grows and shrinks", "a sliding window", "D3.5"],
        ["the same smaller problem solved many times", "a table of answers", "D3.11"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 12.1 counting steps; 4.3 dictionaries; 4.4 sets; 12.3 halving a range.",
        "**Next:** every lesson of D3 begins with a slow answer and the waste in it. D3.15 climbs a ladder of thirty problems this way.",
        "**AQA:** 4.4.1.1 problem-solving; 4.4.4 the growth of an algorithm and what a computer can finish in time."
      ] },
      page("Good practice"),
      { ul: [
        "Write the examples **in the program**, with the answers you worked out by hand, before the method.",
        "If the slow answer already fits the input's size, **stop**. It is shorter, and it is right.",
        "Change one thing at a time, and run the oracle after each change.",
        "Stuck for more than ten minutes? Do a bigger example by hand, slowly, and watch what **you** do. People rarely add up the same stretch twice."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *What can it afford?*, *Totals on demand*, *Find the case that breaks it* and *The longest even spell*." ] },
      page("Quick reference"),
      run("qr", "running totals, and counting totals seen", C`int[] xs = { 3, -1, 4, -1 };
var totals = new long[xs.Length + 1];
for (int i = 0; i < xs.Length; i++) totals[i + 1] = totals[i] + xs[i];
Console.WriteLine($"items 1 to 3 make {totals[4] - totals[1]}");

int k = 3, total = 0, found = 0;
var seen = new Dictionary<int, int> { [0] = 1 };
foreach (int x in xs)
{
    total += x;
    found += seen.GetValueOrDefault(total - k);
    seen[total] = seen.GetValueOrDefault(total) + 1;
}
Console.WriteLine($"{found} stretches make {k}");`),
      { ul: [
        "Say it again · small examples · slow answer · count · find the waste · check.",
        "Five million steps: n² to about 2,000, n log n to about 200,000.",
        "Sum of `from` to `to` = `totals[to + 1] - totals[from]`.",
        "Compare the fast method with the slow one on every tiny input."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0165", "the best so far has no starting value", "Pitfalls"],
        ["KeyNotFoundException", "`seen[x]++` before `x` is in the dictionary", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`int[] xs = { 5, 1, 4, 2 };
var totals = new int[xs.Length + 1];
for (int i = 0; i < xs.Length; i++) totals[i + 1] = totals[i] + xs[i];
Console.WriteLine($"{totals[3]} {totals[3] - totals[1]}");`, why: "totals is 0 5 6 10 12. totals[3] is the first three items; taking away totals[1] leaves items 1 and 2: 1 + 4.", concepts: ["running-totals"] },
        { id: "p2", src: C`long budget = 5_000_000;
foreach (long n in new long[] { 1_000, 3_000 })
    Console.WriteLine(n * n <= budget ? $"{n}: n^2 fits" : $"{n}: too slow");`, why: "1,000² is one million; 3,000² is nine million, over the budget.", concepts: ["affordable-cost"] },
        { id: "p3", src: C`int agreed = 0;
foreach (string word in new[] { "noon", "a", "door", "", "nun" })
    if (Slow(word) == Fast(word)) agreed++;
Console.WriteLine($"{agreed} of 5 agree");

static bool Slow(string w) => w == new string(w.Reverse().ToArray());
static bool Fast(string w) => w.Length == 0 || w[0] == w[^1];`, why: "Fast compares only the two ends. Four of these are palindromes, and door has different ends, so both methods agree every time. The mistake is still there: \"noun\" would show it. Agreement is only as good as the examples.", concepts: ["slow-oracle", "small-examples"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so it prints the sum of days 1 to 3, both included.", src: C`int[] days = { 9, 2, 3, 4, 8 };
var totals = new int[days.Length + 1];
for (int i = 0; i < days.Length; i++) totals[i + 1] = totals[i] + days[i];
Console.WriteLine(totals[@@] - totals[1]);`, out: "9", answer: "4", concepts: ["running-totals"] },
        { id: "f2", q: "Every reading may be negative. Fill the gap with a safe starting value taken from the list.", src: C`int[] frost = { -6, -2, -9 };
int warmest = @@;
foreach (int t in frost) if (t > warmest) warmest = t;
Console.WriteLine(warmest);`, out: "-2", answer: "frost[0]", concepts: ["small-examples"] }
      ],
      bug: [
        { id: "b1", q: "It counts the stretches that make 5 in 5 1 4: there are two, 5 and 1 4.", src: C`int k = 5, total = 0, found = 0;
var seen = new Dictionary<int, int>();
foreach (int x in new[] { 5, 1, 4 })
{
    total += x;
    found += seen.GetValueOrDefault(total - k);
    seen[total] = seen.GetValueOrDefault(total) + 1;
}
Console.WriteLine(found);`, out: "2", fixedText: "prints 2", why: "A stretch that starts at the first entry needs the total before it, 0, to have been seen: begin with { [0] = 1 }.", concepts: ["running-totals"] },
        { id: "b2", q: "This is meant to be the slow, trusted answer: the largest total of any stretch. For 2 9 1 with a −20 at each end it should be 12, and for one entry of 7 it should be 7.", src: C`Console.WriteLine(Best(new[] { -20, 2, 9, 1, -20 }));
Console.WriteLine(Best(new[] { 7 }));

static int Best(int[] xs)
{
    int best = int.MinValue;
    for (int from = 0; from < xs.Length; from++)
        for (int to = from + 1; to < xs.Length; to++)
            best = Math.Max(best, xs[from..(to + 1)].Sum());
    return best;
}`, out: "12\n7", fixedText: "prints 7 for the single entry", why: "`to` must begin at `from`, or stretches of one entry are never tried. The one-item example finds it at once.", concepts: ["slow-oracle", "small-examples"] }
      ]
    },
    flashcards: [
      ["What are the five moves for attacking a problem?", "Say it again, work small examples, write the slow answer, count its steps, find the waste and check against the slow answer."],
      ["Which awkward examples should you try on almost any list problem?", "Empty, one item, all equal, zeros and negatives, the answer at either end, and no answer."],
      ["A problem allows n up to 100,000. Which orders of growth can you afford?", "O(n) or O(n log n). n² would be ten thousand million steps."],
      ["What is an oracle, when testing a fast method?", "A slow method you trust, which gives the right answer for any small input."],
      ["Why test a fast method on every tiny input, shortest first?", "Most mistakes show on tiny inputs, and the first failure is the easiest to trace by hand."],
      ["How do running totals give the sum of items from..to?", "totals[to + 1] − totals[from], where totals[i] is the sum of the first i items."],
      ["Why does an array of running totals start with an extra 0?", "So a stretch that begins at the first item needs no special case."],
      ["In \"how many stretches make K\", which earlier total do you look for?", "The current total minus K, counted in a dictionary of the totals seen so far."],
      ["When may you find a best limit by halving?", "When a limit that is enough stays enough as it grows, and testing one limit is easy."],
      ["What is a loop invariant?", "A sentence that is true every time round the loop, such as \"seen counts the totals before this entry\"."]
    ],
    quiz: [
      { q: "The slow answer needs n² steps and n is at most 500. What next?", opts: ["Look for an O(n log n) answer first", "Use the slow answer: it is cheap enough", "Rewrite it with a dictionary to be safe", "Sort the input and hope the cost falls"], ans: 1, why: "500² is 250,000 steps. A short answer that is right and cheap enough is finished." },
      { q: "A fast method agrees with the slow one on every input of up to four items. What do you know?", opts: ["It is proved correct for all sizes", "It is certain to be fast enough too", "It is probably right, though not proved", "Nothing, as four items are too few"], ans: 2, why: "Small inputs catch most mistakes, but a proof needs an argument, such as an invariant, for every size." },
      { q: "You must answer 50,000 questions of the form \"total of days a to b\" on 50,000 days. What helps most?", opts: ["running totals worked out once", "sorting the days by their value", "a hash set of the days asked for", "a separate loop for each question"], ans: 0, why: "Preparing costs n steps and then each question is one subtraction." },
      { q: "Doubling n made the count of steps eight times larger. Which order fits?", opts: ["O(n)", "O(n log n)", "O(n²)", "O(n³)"], ans: 3, why: "2³ = 8: three nested loops over n each double." },
      { q: "Why was the quick idea wrong for the till, though it passed an example?", opts: ["It counted the steps in an int", "It relied on totals that only grow", "It forgot the last entry of the till", "It used a loop inside another loop"], ans: 1, why: "It drops entries from the left when the total is too big, which is only safe when no entry is negative." }
    ]
  });
  K.add({ tasks: {
    "D3.1-afford": { lesson: "D3.1", title: "What can it afford?", tier: "warm-up", minutes: 15, concepts: ["affordable-cost"],
      statement: ["Each line holds a size n and a budget of steps, both at least 1. For each, print the first of these that needs no more steps than the budget: `2^n`, `n^2`, `n log n`, `n`. If none fits, print `none`.", "For `log n` use the number of times n can be halved (whole-number division) before it reaches 1. Both numbers can be as large as 9,000,000,000,000,000,000, so n × n may not fit a `long`: find a test that cannot overflow."],
      starter: C`while (Console.ReadLine() is string line && line != "")
{
    long[] parts = line.Split(' ').Select(long.Parse).ToArray();
    long n = parts[0], budget = parts[1];
}
`,
      examples: [{ stdin: "20 5000000\n2000 5000000\n100000 5000000", out: "2^n\nn^2\nn log n" }],
      hidden: [{ stdin: "4000000000 9000000000000000000\n70 9000000000000000000\n5000000 5000000\n5000001 5000000", out: "n log n\nn^2\nn\nnone" }, { stdin: "1 1\n22 4194304\n23 4194304\n64 100", out: "n^2\n2^n\nn^2\nn" }],
      rules: [noUse(/BigInteger|decimal|double|Math\.Pow/, "Stay with long: compare by dividing, n <= budget / n.")],
      hints: ["n * n <= budget says the same as n <= budget / n in whole numbers, and the division cannot overflow.", "For 2^n: start at 1 and double n times, and stop as soon as the value is more than budget / 2.", "int halvings = 0; for (long m = n; m > 1; m /= 2) halvings++; then halvings <= budget / n, because n is at least 1."],
      answer: C`while (Console.ReadLine() is string line && line != "")
{
    long[] parts = line.Split(' ').Select(long.Parse).ToArray();
    long n = parts[0], budget = parts[1];
    long halvings = 0;
    for (long m = n; m > 1; m /= 2) halvings++;
    Console.WriteLine(
        PowerFits(n, budget) ? "2^n" :
        n <= budget / n ? "n^2" :
        halvings <= budget / n && n <= budget ? "n log n" :
        n <= budget ? "n" : "none");
}

static bool PowerFits(long n, long budget)
{
    long value = 1;
    for (long i = 0; i < n; i++)
    {
        if (value > budget / 2) return false;
        value *= 2;
    }
    return true;
}` },
    "D3.1-ranges": { lesson: "D3.1", title: "Totals on demand", tier: "core", minutes: 20, concepts: ["running-totals", "affordable-cost"],
      statement: ["A step counter holds one number a day. The starter reads the days into `days` and the questions into `asks`: each asks for the total of the days `From` to `To`, both included, counted from 0. Put one answer a question into `answers`, in order.", "**The budget.** Add 1 to `reads` each time you read an item of `days` or of an array you made yourself. `Report` prints up to five answers, their sum, and whether you kept to 2 × days + 2 × questions reads. A hidden case has 20,000 days and 20,000 questions: adding up each stretch cannot finish it."],
      starter: C`var (days, asks) = Read();
long reads = 0;
var answers = new List<long>();

// your code here

Report();

void Report()
{
    foreach (long a in answers.Take(5)) Console.WriteLine(a);
    Console.WriteLine($"sum {answers.Sum()}");
    Console.WriteLine(reads <= 2L * days.Length + 2L * asks.Count ? "within budget" : $"over budget: {reads} reads");
}

/* the first line is the days, then one question a line;
   or: made DAYS QUESTIONS SEED */
static (int[] Days, List<(int From, int To)> Asks) Read()
{
    string[] first = (Console.ReadLine() ?? "").Split(' ');
    var asks = new List<(int, int)>();
    if (first[0] == "made")
    {
        int n = int.Parse(first[1]), q = int.Parse(first[2]), seed = int.Parse(first[3]);
        int[] ends = Made(2 * q, seed + 1, 0, n - 1);
        for (int i = 0; i < 2 * q; i += 2)
            asks.Add((Math.Min(ends[i], ends[i + 1]), Math.Max(ends[i], ends[i + 1])));
        return (Made(n, seed, 0, 20_000), asks);
    }
    while (Console.ReadLine() is string line && line != "")
    {
        string[] p = line.Split(' ');
        asks.Add((int.Parse(p[0]), int.Parse(p[1])));
    }
    return (first.Select(int.Parse).ToArray(), asks);
}
` + GEN,
      examples: [{ stdin: "4 1 7 0 5\n0 4\n1 2\n3 3", out: "17\n8\n0\nsum 25\nwithin budget" }],
      hidden: [{ stdin: "6\n0 0", out: "6\nsum 6\nwithin budget" }, { stdin: "made 20000 20000 11", out: "134776347\n19423775\n74841586\n5820361\n85527917\nsum 1350881394494\nwithin budget" }],
      rules: [noUse(/\.Skip\s*\(|\.\.|\.Sum\s*\(\s*\w+\s*=>/, "Work out running totals once: no Skip, no ranges, no Sum of a stretch.")],
      hints: ["Make long[] totals with one more item than days. totals[0] is 0.", "for each i: totals[i + 1] = totals[i] + days[i]; reads++. That is one pass over the days.", "Each answer is totals[to + 1] - totals[from], which is two reads."],
      answer: C`var (days, asks) = Read();
long reads = 0;
var answers = new List<long>();

var totals = new long[days.Length + 1];
long running = 0;
for (int i = 0; i < days.Length; i++)
{
    running += days[i];
    reads++;
    totals[i + 1] = running;
}
foreach (var (from, to) in asks)
{
    answers.Add(totals[to + 1] - totals[from]);
    reads += 2;
}

Report();

void Report()
{
    foreach (long a in answers.Take(5)) Console.WriteLine(a);
    Console.WriteLine($"sum {answers.Sum()}");
    Console.WriteLine(reads <= 2L * days.Length + 2L * asks.Count ? "within budget" : $"over budget: {reads} reads");
}

static (int[] Days, List<(int From, int To)> Asks) Read()
{
    string[] first = (Console.ReadLine() ?? "").Split(' ');
    var asks = new List<(int, int)>();
    if (first[0] == "made")
    {
        int n = int.Parse(first[1]), q = int.Parse(first[2]), seed = int.Parse(first[3]);
        int[] ends = Made(2 * q, seed + 1, 0, n - 1);
        for (int i = 0; i < 2 * q; i += 2)
            asks.Add((Math.Min(ends[i], ends[i + 1]), Math.Max(ends[i], ends[i + 1])));
        return (Made(n, seed, 0, 20_000), asks);
    }
    while (Console.ReadLine() is string line && line != "")
    {
        string[] p = line.Split(' ');
        asks.Add((int.Parse(p[0]), int.Parse(p[1])));
    }
    return (first.Select(int.Parse).ToArray(), asks);
}
` + GEN },
    "D3.1-breaks": { lesson: "D3.1", title: "Find the case that breaks it", tier: "core", minutes: 20, concepts: ["slow-oracle", "small-examples"],
      statement: ["The **largest rise** in a list of temperatures is the most that a **later** reading is above an **earlier** one, or 0 if it never rises. Somebody's `Fast` is in the starter, and it is wrong. Leave it as it is.", "Write `Slow`, which compares every earlier reading with every later one. Each line of input is a small test. For each, print `ok R` when the two agree, or `differs: slow R, fast S`. At the end print `broken by: ` and the first line they differed on, or `never broken`."],
      starter: C`static int Fast(int[] xs) => xs.Length == 0 ? 0 : xs.Max() - xs.Min();
`,
      examples: [{ stdin: "1 5 3\n6 2 4\n3", out: "ok 4\ndiffers: slow 2, fast 4\nok 0\nbroken by: 6 2 4" }],
      hidden: [{ stdin: "-3 0 4\n2 2 2", out: "ok 7\nok 0\nnever broken" }, { stdin: "9 1\n5 4 3\n8 1 7 0", out: "differs: slow 0, fast 8\ndiffers: slow 0, fast 2\ndiffers: slow 6, fast 8\nbroken by: 9 1" }],
      rules: [uses(/static\s+int\s+Slow\s*\(\s*int\[\]\s+\w+\s*\)/, "Write static int Slow(int[] xs)."), uses(/xs\.Max\(\)\s*-\s*xs\.Min\(\)/, "Leave Fast as it is: the point is to catch it.", "keep")],
      hints: ["Slow: best = 0; for each i, for each j from i + 1: best = Math.Max(best, xs[j] - xs[i]).", "Read lines until ReadLine gives null. Keep string? broken = null; and set it only the first time, with broken ??= line.", "Statements come before the methods in Program.cs: write the reading loop above Fast."],
      answer: C`string? broken = null;
while (Console.ReadLine() is string line && line != "")
{
    int[] xs = line.Split(' ').Select(int.Parse).ToArray();
    int slow = Slow(xs), fast = Fast(xs);
    if (slow == fast) { Console.WriteLine($"ok {slow}"); continue; }
    Console.WriteLine($"differs: slow {slow}, fast {fast}");
    broken ??= line;
}
Console.WriteLine(broken == null ? "never broken" : $"broken by: {broken}");

static int Slow(int[] xs)
{
    int best = 0;
    for (int i = 0; i < xs.Length; i++)
        for (int j = i + 1; j < xs.Length; j++)
            best = Math.Max(best, xs[j] - xs[i]);
    return best;
}

static int Fast(int[] xs) => xs.Length == 0 ? 0 : xs.Max() - xs.Min();` },
    "D3.1-even": { lesson: "D3.1", title: "The longest even spell", tier: "stretch", minutes: 30, concepts: ["running-totals", "affordable-cost"],
      statement: ["A season is a string of `W` and `L`, one letter a game. An **even spell** is a stretch with as many wins as losses. Print `longest N`, the length of the longest even spell, or `longest 0`.", "**The budget.** Add 1 to `steps` each time you read a letter. Then print `within budget` if `steps` is at most 2 × games, otherwise `over budget`. A hidden season has 40,000 games: trying every pair of ends cannot finish it. The starter reads a season, or makes one from a seed."],
      starter: C`string season = ReadSeason();
long steps = 0;

// your code here

static string ReadSeason()
{
    string[] p = (Console.ReadLine() ?? "").Split(' ');
    if (p[0] != "made") return p[0];
    return string.Concat(Made(int.Parse(p[1]), int.Parse(p[2]), 0, 1).Select(x => x == 1 ? 'W' : 'L'));
}
` + GEN,
      examples: [{ stdin: "WWLLW", out: "longest 4\nwithin budget" }],
      hidden: [{ stdin: "WWW", out: "longest 0\nwithin budget" }, { stdin: "LWWWLWL", out: "longest 4\nwithin budget" }, { stdin: "", out: "longest 0\nwithin budget" }, { stdin: "made 40000 5", out: "longest 22070\nwithin budget" }],
      rules: [uses(/Dictionary<\s*int\s*,\s*int\s*>|new\s+int\s*\[/, "Remember where each total was first seen.", "remember"), uses(/steps\s*(\+\+|\+=)|\+\+steps/, "Count your steps: steps++ for each letter you read.", "steps")],
      hints: ["Count a win as +1 and a loss as −1. A stretch is even when it adds up to 0.", "A stretch adds up to 0 when the running total is the same at both of its ends.", "Keep, for each total, the FIRST number of games after which it occurred, starting with first[0] = 0. When the same total comes back after i games, the spell is i − first[total] long. Never overwrite the first one."],
      answer: C`string season = ReadSeason();
long steps = 0;

var first = new Dictionary<int, int> { [0] = 0 };
int total = 0, longest = 0;
for (int played = 1; played <= season.Length; played++)
{
    total += season[played - 1] == 'W' ? 1 : -1;
    steps++;
    if (first.TryGetValue(total, out int before)) longest = Math.Max(longest, played - before);
    else first[total] = played;
}
Console.WriteLine($"longest {longest}");
Console.WriteLine(steps <= 2L * season.Length ? "within budget" : "over budget");

static string ReadSeason()
{
    string[] p = (Console.ReadLine() ?? "").Split(' ');
    if (p[0] != "made") return p[0];
    return string.Concat(Made(int.Parse(p[1]), int.Parse(p[2]), 0, 1).Select(x => x == 1 ? 'W' : 'L'));
}
` + GEN }
  }, cards: {
    "uD31-examples": { title: "Survive the awkward examples", lesson: "D3.1", concepts: ["small-examples"], kind: "write",
      vary: function (r, n) {
        var big = n % 2 === 0, name = big ? pick(r, ["Highest", "Largest"]) : pick(r, ["Lowest", "Smallest"]), op = big ? ">" : "<";
        var a = -(1 + r(9)), b = a - 1 - r(9), c = 1 + r(20), d = c + 1 + r(20);
        var f = function (xs) { return String(Math[big ? "max" : "min"].apply(null, xs)); };
        var head = "string line = Console.ReadLine() ?? \"\";\nint[] xs = line.Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();\nint? answer = " + name + "(xs);\nConsole.WriteLine(answer == null ? \"none\" : answer.ToString());\n";
        return { prompt: "Write `static int? " + name + "(int[] xs)`: the " + (big ? "largest" : "smallest") + " item, or `null` when there are none. Use a loop, not LINQ. The starter prints the answer.",
          label: name + ", with a loop", params: [name],
          starter: head,
          cases: [{ stdin: [d, c, d].join(" "), out: f([d, c]) }, { stdin: b + " " + a, out: f([a, b]) }, { stdin: "", out: "none" }, { stdin: String(big ? a : d), out: String(big ? a : d) }],
          rules: [{ id: "loop", test: function (s) { return !/\.(Max|Min|Order|OrderBy|OrderByDescending|First|Last|Aggregate|DefaultIfEmpty)\s*\(/.test(s); }, msg: "Use a loop, not LINQ." }],
          hint: "Decide the empty case first, then start from xs[0], never from 0.",
          answer: head + "\nstatic int? " + name + "(int[] xs)\n{\n    if (xs.Length == 0) return null;\n    int best = xs[0];\n    foreach (int x in xs) if (x " + op + " best) best = x;\n    return best;\n}" };
      } },
    "uD31-afford": { title: "Which order fits?", lesson: "D3.1", concepts: ["affordable-cost"], kind: "predict",
      vary: function (r, n) {
        var size = pick(r, [15, 20, 400, 900, 1500, 3000, 8000, 60000, 100000]), budget = pick(r, [1000000, 5000000]);
        return { prompt: "What does this print?", label: "n = " + size + ", a budget of " + (budget / 1000000) + " million", params: [],
          src: "long n = " + size + ", budget = " + budget + ";\nlong halvings = 0;\nfor (long m = n; m > 1; m /= 2) halvings++;\nstring order =\n    n < 63 && 1L << (int)n <= budget ? \"2^n\" :\n    n * n <= budget ? \"n^2\" :\n    n * halvings <= budget ? \"n log n\" : \"n\";\nConsole.WriteLine(order);",
          hint: "1L << 20 is 2^20, a little over a million. 1,000 squared is one million; 2,000 squared is four million." };
      } },
    "uD31-oracle": { title: "Which input finds the mistake?", lesson: "D3.1", concepts: ["slow-oracle"], kind: "predict",
      vary: function (r, n) {
        var a = 2 + r(5), b = a + 1 + r(4), c = b + 1 + r(4);
        var up = "{ " + a + ", " + b + ", " + c + " }", down = "{ " + c + ", " + a + " }", one = "{ " + b + " }", mid = "{ " + a + ", " + c + ", " + b + " }";
        var lists = n % 3 === 0 ? [one, up, mid, down] : n % 3 === 1 ? [up, down, mid] : [one, up, up];
        return { prompt: "`Fast` is meant to find the largest item. What does this print?", label: "a fast method under test, " + lists.length + " inputs", params: [],
          src: "int[][] tests = { " + lists.map(function (l) { return "new[] " + l; }).join(", ") + " };\nint tested = 0;\nforeach (int[] xs in tests)\n{\n    tested++;\n    if (Slow(xs) == Fast(xs)) continue;\n    Console.WriteLine($\"test {tested}: {Fast(xs)} not {Slow(xs)}\");\n    return;\n}\nConsole.WriteLine($\"all {tested} agree\");\n\nstatic int Slow(int[] xs) => xs.Max();\nstatic int Fast(int[] xs) => xs[^1];",
          hint: "Fast takes the last item. When is the last item not the largest?" };
      } },
    "uD31-totals": { title: "Running totals", lesson: "D3.1", concepts: ["running-totals"], kind: "write",
      vary: function (r, n) {
        var word = pick(r, ["goals", "pages", "coins", "steps"]), incl = n % 2 === 0;
        var xs = []; for (var i = 0; i < 6; i++) xs.push(r(12) - 2);
        var sum = function (ys, f, t) { var s = 0; for (var i = f; i < (incl ? t + 1 : t); i++) s += ys[i]; return s; };
        var head = "int[] " + word + " = (Console.ReadLine() ?? \"\").Split(' ').Select(int.Parse).ToArray();\n";
        var ys = [5, -1, 8, 3];
        return { prompt: "The first line is a list of whole numbers. Every other line is `from to`, counted from 0. For each, print the total of the items " + (incl ? "`from` to `to`, **both included**" : "`from` up to **but not including** `to`") + ". Add the items up only once, before the first question.",
          label: word + ", " + (incl ? "to included" : "to left out"), params: [word],
          starter: head,
          cases: [{ stdin: xs.join(" ") + "\n0 5\n2 3", out: sum(xs, 0, 5) + "\n" + sum(xs, 2, 3) }, { stdin: ys.join(" ") + "\n1 3\n0 1", out: sum(ys, 1, 3) + "\n" + sum(ys, 0, 1) }],
          rules: [{ id: "once", test: function (s) { return !/\.Skip\s*\(|\.\.|\.Sum\s*\(/.test(s); }, msg: "Make running totals: no Skip, no ranges and no Sum." }],
          hint: "totals has one more item than the list and starts at 0. An answer is one total minus another.",
          answer: head + "var totals = new int[" + word + ".Length + 1];\nfor (int i = 0; i < " + word + ".Length; i++) totals[i + 1] = totals[i] + " + word + "[i];\nwhile (Console.ReadLine() is string line && line != \"\")\n{\n    int[] p = line.Split(' ').Select(int.Parse).ToArray();\n    Console.WriteLine(totals[p[1]" + (incl ? " + 1" : "") + "] - totals[p[0]]);\n}" };
      } }
  } });

  /* ================================================================
     D3.2 Heaps and priority queues
     ================================================================ */
  K.add({ concepts: {
    "priority-queue": { name: "PriorityQueue in use", lesson: "D3.2", about: "the smallest priority next, ties, biggest first" },
    "binary-heap": { name: "The heap in an array", lesson: "D3.2", about: "parent and child places, sift up, sift down" },
    "heap-build": { name: "Heapify", lesson: "D3.2", about: "turn a whole array into a heap in O(n)" },
    "keep-best": { name: "Keep the best k", lesson: "D3.2", about: "a small heap whose top is the first to go" }
  } });
  lesson("D3.2", {
    aqa: "4.2.2.1",
    notes: [
      page("The problem it solves"),
      { ul: [
        "A repair desk always takes the **most urgent** job next, while new jobs keep arriving. A plain list has to be searched every time.",
        "Sorting the list once does not last: the next arrival spoils it.",
        "12.8 met the **priority queue**, and Dijkstra (12.13) leaned on one. This lesson opens it: what is inside, what it costs, and what else it can do."
      ] },
      run("scan", "taking the smallest from a list, again and again", C`foreach (int n in new[] { 100, 500, 1_000 })
{
    var waiting = Enumerable.Range(1, n).ToList();
    long looks = 0;
    while (waiting.Count > 0)
    {
        int smallest = 0;
        for (int i = 0; i < waiting.Count; i++)
        {
            looks++;
            if (waiting[i] < waiting[smallest]) smallest = i;
        }
        waiting[smallest] = waiting[^1];           // fill the hole with the last job
        waiting.RemoveAt(waiting.Count - 1);
    }
    Console.WriteLine($"{n,5} jobs: {looks,9:N0} looks");
}`),
      { ul: [ "Looking at every job to find one of them is O(n), and doing it n times is O(n²). A heap brings each one down to O(log n)." ] },
      page("Core idea"),
      { ul: [
        "A **heap** is a tree with one rule: **no parent is bigger than its children**. So the smallest item is always at the top, the **root**.",
        "It is only partly sorted. Brothers and sisters are in no order, and that is why it is cheap to keep.",
        "The tree fills level by level from the left, with no gaps. So it needs no nodes: the levels sit one after another **in an array**."
      ] },
      { fig: { items: [{ tree: ["1", ["4", "7", "5"], ["2", "9", null]], at: [0, 0], dx: 58, dy: 58 }], cap: "The heap 1 4 2 7 5 9. Reading the tree level by level, left to right, gives the array." } },
      { h: "Put one in: sift up" },
      run("push", "add at the end, then swap with the parent while it is smaller", C`var heap = new List<int>();
foreach (int x in new[] { 7, 4, 9, 2, 5, 1 })
{
    Push(heap, x);
    Console.WriteLine($"push {x}: {string.Join(" ", heap)}");
}

static void Push(List<int> heap, int x)
{
    heap.Add(x);
    int i = heap.Count - 1;
    while (i > 0)
    {
        int parent = (i - 1) / 2;
        if (heap[parent] <= heap[i]) break;                       // the rule holds: stop
        (heap[i], heap[parent]) = (heap[parent], heap[i]);
        i = parent;
    }
}`),
      { h: "Take the smallest: sift down" },
      run("pop", "the last item moves to the top, then sinks past its smaller child", C`var heap = new List<int> { 1, 4, 2, 7, 5, 9 };
while (heap.Count > 0)
{
    int x = Pop(heap);
    Console.WriteLine($"took {x}, left: {string.Join(" ", heap)}");
}

static int Pop(List<int> heap)
{
    int top = heap[0];
    heap[0] = heap[^1];
    heap.RemoveAt(heap.Count - 1);
    int i = 0;
    while (2 * i + 1 < heap.Count)                                // while it has a child
    {
        int child = 2 * i + 1;
        if (child + 1 < heap.Count && heap[child + 1] < heap[child]) child++;
        if (heap[i] <= heap[child]) break;
        (heap[i], heap[child]) = (heap[child], heap[i]);
        i = child;
    }
    return top;
}`),
      { ul: [
        "Moving the **last** item into the hole keeps the tree full. Only then is the order repaired.",
        "Sinking past the **smaller** child matters: the child that rises becomes the parent of the other one.",
        "Both moves follow one path between the root and the bottom. A heap of a million items is only 20 levels deep."
      ] },
      page("Rules"),
      { table: { head: ["For the item at place i", "It is at"], rows: [
        ["parent", "`(i - 1) / 2`, for i above 0"],
        ["left child", "`2 * i + 1`"],
        ["right child", "`2 * i + 2`"],
        ["the last parent, in a heap of n", "`n / 2 - 1`; everything after it is a leaf"]
      ] } },
      { table: { head: ["Work", "Cost", "Why"], rows: [
        ["see the smallest", "O(1)", "it is at place 0"],
        ["put one in", "O(log n)", "at most one swap a level"],
        ["take the smallest", "O(log n)", "at most two comparisons a level"],
        ["build from n items", "O(n)", "heapify, in *Under the hood*"],
        ["find any other item", "O(n)", "brothers are in no order, so nothing can be skipped"]
      ] } },
      { h: "PriorityQueue, rule by rule" },
      run("queue", "the same idea, ready made: an element and its priority", C`var desk = new PriorityQueue<string, int>();
desk.Enqueue("cracked screen", 3);
desk.Enqueue("no power", 1);
desk.Enqueue("slow start", 5);
Console.WriteLine($"{desk.Count} waiting, next: {desk.Peek()}");

Console.WriteLine(desk.EnqueueDequeue("lost data", 2));   // add one, then take the smallest
Console.WriteLine(desk.DequeueEnqueue("sticky key", 4));  // take the smallest, then add one
while (desk.TryDequeue(out string? job, out int urgency))
    Console.WriteLine($"{urgency} {job}");`),
      { ul: [
        "The **lowest** priority value comes out first.",
        "`Dequeue()` and `Peek()` throw when the queue is empty. `TryDequeue` and `TryPeek` answer false instead.",
        "`EnqueueDequeue` and `DequeueEnqueue` do two jobs in one trip through the heap.",
        "`Remove(element, out …)` exists, but it searches the whole array: O(n).",
        "Elements with **equal priorities come out in no promised order**. If the order matters, make the priorities differ (next page).",
        "`foreach` works only over `UnorderedItems`, and the name is honest: heap order, not sorted order."
      ] },
      page("Variations"),
      { h: "Equal priorities, first come first served" },
      run("ties", "a counter as the second half of the priority", C`var desk = new PriorityQueue<string, (int Urgency, int Arrived)>();
int arrived = 0;
foreach (var (job, urgency) in new[] { ("printer", 2), ("till down", 1), ("mouse", 2), ("cable", 2), ("alarm", 1) })
    desk.Enqueue(job, (urgency, arrived++));

while (desk.TryDequeue(out string? job, out var p))
    Console.WriteLine($"{p.Urgency} {job}");`),
      { ul: [ "Tuples compare the first part, then the second (4.7). No two jobs share an arrival number, so there are no ties left." ] },
      { h: "The biggest first" },
      run("biggest", "turn the comparison round", C`var byScore = new PriorityQueue<string, int>(Comparer<int>.Create((a, b) => b.CompareTo(a)));
byScore.Enqueue("Mina", 71);
byScore.Enqueue("Tom", 94);
byScore.Enqueue("Ade", 88);
while (byScore.TryDequeue(out string? name, out int score)) Console.WriteLine($"{score} {name}");`),
      { ul: [ "`Comparer<int>.Create` wraps a lambda as a comparer. Swapping `a` and `b` turns a smallest-first heap into a biggest-first one." ] },
      { h: "The best three of a long stream" },
      run("best", "a heap of three: its top is the first to be thrown out", C`int[] scores = { 52, 91, 47, 88, 60, 95, 73, 88, 12 };
var best = new PriorityQueue<int, int>();
foreach (int s in scores)
{
    if (best.Count < 3) best.Enqueue(s, s);
    else if (s > best.Peek()) best.DequeueEnqueue(s, s);
    else continue;
    Console.WriteLine($"{s} goes in; the one to beat is {best.Peek()}");
}
var top = new List<int>();
while (best.Count > 0) top.Add(best.Dequeue());
top.Reverse();
Console.WriteLine(string.Join(" ", top));`),
      { ul: [
        "To keep the **largest** k you need the **smallest** of them at hand: it is the one a newcomer must beat. So a smallest-first heap keeps the largest.",
        "n items cost O(n log k), and only k are ever stored. The stream may be longer than memory."
      ] },
      { h: "Several sorted lists into one" },
      run("merge", "one entry a list in the heap: the front of each", C`int[][] shelves = { new[] { 3, 8, 20 }, new[] { 1, 9 }, new[] { 4, 5, 6, 30 } };
var fronts = new PriorityQueue<(int Shelf, int Place), int>();
for (int s = 0; s < shelves.Length; s++) fronts.Enqueue((s, 0), shelves[s][0]);

while (fronts.TryDequeue(out var at, out int value))
{
    Console.Write(value + " ");
    int next = at.Place + 1;
    if (next < shelves[at.Shelf].Length) fronts.Enqueue((at.Shelf, next), shelves[at.Shelf][next]);
}
Console.WriteLine();`),
      { ul: [ "The smallest value left is always the front of some list. With k lists and n values in all: O(n log k)." ] },
      { h: "A priority that changes" },
      run("stale", "put it in again, and skip the old entry when it comes out", C`var urgency = new Dictionary<string, int>();
var desk = new PriorityQueue<string, int>();
Set("printer", 4);
Set("till", 3);
Set("printer", 1);      // somebody important complained
Set("alarm", 2);

while (desk.TryDequeue(out string? job, out int p))
{
    if (!urgency.TryGetValue(job, out int now) || now != p) { Console.WriteLine($"  skip old {job} at {p}"); continue; }
    urgency.Remove(job);
    Console.WriteLine($"{p} {job}");
}

void Set(string job, int p) { urgency[job] = p; desk.Enqueue(job, p); }`),
      { ul: [ "The dictionary holds the truth; the queue may hold old copies. Dijkstra's `if (d > dist[v]) continue;` was this trick." ] },
      page("Under the hood"),
      { h: "A heap for any type" },
      run("class", "MinHeap<T>, counting its comparisons", C`foreach (int n in new[] { 100, 500, 1_000 })
{
    var heap = new MinHeap<int>(Comparer<int>.Default);
    for (int i = 0; i < n; i++) heap.Push(i * 7919 % n);         // each of 0 to n-1 once, mixed up
    int expected = 0;
    while (heap.Count > 0)
        if (heap.Pop() != expected++) Console.WriteLine("out of order!");
    Console.WriteLine($"{n,5} in and out: {(heap.Compared < 25L * n ? "under" : "over")} 25 comparisons an item");
}

class MinHeap<T>
{
    private readonly List<T> items = new();
    private readonly IComparer<T> order;
    public long Compared { get; private set; }
    public int Count => items.Count;

    public MinHeap(IComparer<T> order) { this.order = order; }

    public void Push(T x)
    {
        items.Add(x);
        int i = items.Count - 1;
        while (i > 0 && Less(i, (i - 1) / 2))
        {
            Swap(i, (i - 1) / 2);
            i = (i - 1) / 2;
        }
    }

    public T Pop()
    {
        if (items.Count == 0) throw new InvalidOperationException("The heap is empty.");
        T top = items[0];
        Swap(0, items.Count - 1);
        items.RemoveAt(items.Count - 1);
        int i = 0;
        while (2 * i + 1 < items.Count)
        {
            int child = 2 * i + 1;
            if (child + 1 < items.Count && Less(child + 1, child)) child++;
            if (!Less(child, i)) break;
            Swap(i, child);
            i = child;
        }
        return top;
    }

    private bool Less(int a, int b) { Compared++; return order.Compare(items[a], items[b]) < 0; }
    private void Swap(int a, int b) => (items[a], items[b]) = (items[b], items[a]);
}`),
      { ul: [
        "1,000 jobs took half a million looks in the list. Here they take fewer than 25,000 comparisons.",
        "`PriorityQueue` keeps an array too, but gives each parent **four** children, not two: the documentation calls it a **quaternary** heap. Fewer levels, more comparisons a level; still O(log n)."
      ] },
      { h: "Build it all at once: heapify" },
      run("heapify", "n pushes against sifting down from the last parent", C`foreach (int n in new[] { 1_000, 2_000, 4_000 })
{
    int[] falling = Enumerable.Range(0, n).Select(i => n - i).ToArray();   // the worst order for pushing
    long pushes = 0, builds = 0;

    int[] a = (int[])falling.Clone();
    for (int end = 1; end < n; end++)                       // a[0..end-1] is a heap; add a[end]
        for (int i = end; i > 0; i = (i - 1) / 2)
        {
            pushes++;
            if (a[(i - 1) / 2] <= a[i]) break;
            (a[i], a[(i - 1) / 2]) = (a[(i - 1) / 2], a[i]);
        }

    int[] b = (int[])falling.Clone();
    for (int start = n / 2 - 1; start >= 0; start--)        // the leaves are heaps already
        for (int i = start; 2 * i + 1 < n;)
        {
            int child = 2 * i + 1;
            if (child + 1 < n) { builds++; if (b[child + 1] < b[child]) child++; }
            builds++;
            if (b[i] <= b[child]) break;
            (b[i], b[child]) = (b[child], b[i]);
            i = child;
        }
    Console.WriteLine($"{n}: {pushes,6:N0} by pushing, {builds,5:N0} by heapify");
}`),
      { ul: [
        "Heapify starts at the last parent and works back to the root, sinking each item into the heaps already below it.",
        "Half the items are leaves and do not move. A quarter can sink one level, an eighth two. Added up, that is fewer than n moves: **O(n)**.",
        "Pushing is the other way round: most items join at the bottom, with the longest climb ahead of them.",
        "`new PriorityQueue<T, P>(pairs)` heapifies. Use it when you have all the items at the start."
      ] },
      { h: "Heap sort" },
      run("heapsort", "a biggest-first heap in the array, then swap the top to the end", C`int[] a = { 5, 1, 8, 3, 9, 2 };
for (int i = a.Length / 2 - 1; i >= 0; i--) Sink(a, i, a.Length);
Console.WriteLine($"heap:   {string.Join(" ", a)}");
for (int end = a.Length - 1; end > 0; end--)
{
    (a[0], a[end]) = (a[end], a[0]);     // the biggest left goes to its final place
    Sink(a, 0, end);                     // the heap is now one shorter
}
Console.WriteLine($"sorted: {string.Join(" ", a)}");

static void Sink(int[] a, int i, int n)
{
    while (2 * i + 1 < n)
    {
        int child = 2 * i + 1;
        if (child + 1 < n && a[child + 1] > a[child]) child++;
        if (a[i] >= a[child]) break;
        (a[i], a[child]) = (a[child], a[i]);
        i = child;
    }
}`),
      { ul: [ "O(n log n) at worst and no second array. `Array.Sort` starts as quicksort and changes to heapsort when the splits go badly, which is what saves it from O(n²)." ] },
      page("Pitfalls"),
      { h: "Asking the queue to change a priority — CS1061" },
      run("pit-update", "a heap cannot find the printer quickly, so there is no such method", C`var desk = new PriorityQueue<string, int>();
desk.Enqueue("printer", 4);
desk.UpdatePriority("printer", 1);
Console.WriteLine(desk.Peek());`),
      "There is no quick \"is it in there?\" either. Keep a dictionary beside the queue, as in *A priority that changes*.",
      { h: "Taking from an empty queue — InvalidOperationException" },
      run("pit-empty", "Dequeue throws; TryDequeue answers false", C`var desk = new PriorityQueue<string, int>();
Console.WriteLine(desk.TryDequeue(out _, out _));
Console.WriteLine(desk.Dequeue());`),
      { h: "Expecting the array to be sorted" },
      run("pit-order", "heap order is not sorted order", C`int[] heap = { 1, 4, 2, 7, 5, 9 };
bool isHeap = true, isSorted = true;
for (int i = 1; i < heap.Length; i++)
{
    if (heap[(i - 1) / 2] > heap[i]) isHeap = false;
    if (heap[i - 1] > heap[i]) isSorted = false;
}
Console.WriteLine($"a heap: {isHeap}, sorted: {isSorted}");
Console.WriteLine($"the second smallest is {Math.Min(heap[1], heap[2])}, not {heap[1]}");`),
      "Only the root is certain. The second smallest is one of its children, and the third could be lower still.",
      { h: "Changing the variable, not the queue" },
      run("pit-change", "Enqueue copied the 5; changing p later does nothing", C`int p = 5;
var desk = new PriorityQueue<string, int>();
desk.Enqueue("printer", p);
desk.Enqueue("cable", 3);
p = 1;
Console.WriteLine(desk.Dequeue());`),
      { h: "Minus the priority, to get the biggest first" },
      run("pit-minus", "one int has no positive twin", C`int lowest = int.MinValue;
Console.WriteLine(-lowest);
Console.WriteLine(-lowest == lowest);`),
      "`-x` works for ordinary numbers and is common in quick code. A reversed comparer is right for all of them.",
      page("Choosing"),
      { table: { head: ["You need", "Use"], rows: [
        ["the smallest, over and over, while items arrive", "`PriorityQueue`"],
        ["everything in order, once", "sort it: simpler, and also O(n log n)"],
        ["the best k of many", "a heap of k; or sort, if they all fit in memory and it is done once"],
        ["the smallest **and** quick look-up, removal or walking in order", "`SortedSet` or `SortedDictionary`"],
        ["first come, first served", "`Queue<T>` (4.5)"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 12.8 queues and stacks; 12.13 Dijkstra; 12.4 and 12.5 sorting; 12.11 trees of nodes.",
        "**Next:** D3.7 Prim's algorithm grows a tree with a heap; D3.8 greedy methods often take the smallest next.",
        "**AQA:** 4.2.2.1 queues, the priority queue among them. The heap inside one goes beyond the specification."
      ] },
      page("Good practice"),
      { ul: [
        "Use `PriorityQueue`. Write your own heap to understand it, or when you must count or change what it does.",
        "Decide what happens on a tie **before** you meet one, and write it into the priority.",
        "Prefer `TryDequeue` in a `while`: the test and the taking are one step."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *A heap of your own*, *How many rooms?*, *The best of a long stream* and *The middle of what has arrived*." ] },
      page("Quick reference"),
      run("qr", "smallest first, and the best two kept", C`var pq = new PriorityQueue<string, int>(new[] { ("b", 2), ("c", 3), ("a", 1) });
while (pq.TryDequeue(out string? x, out int p)) Console.Write($"{x}{p} ");
Console.WriteLine();

var best = new PriorityQueue<int, int>();
foreach (int s in new[] { 4, 9, 1, 7 })
{
    best.Enqueue(s, s);
    if (best.Count > 2) best.Dequeue();
}
Console.WriteLine($"best two: {best.Dequeue()} {best.Dequeue()}");`),
      { ul: [
        "Parent `(i - 1) / 2`; children `2i + 1` and `2i + 2`.",
        "Push: add at the end, sift **up**. Pop: last to the top, sift **down** past the smaller child.",
        "Push and pop O(log n); peek O(1); heapify O(n).",
        "Keep the largest k with a **smallest-first** heap of k.",
        "Ties come out in no promised order: add an arrival number."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS1061", "`PriorityQueue` has no method to change a priority", "Pitfalls"],
        ["InvalidOperationException", "`Dequeue` or `Peek` on an empty queue", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var q = new PriorityQueue<string, int>();
q.Enqueue("tea", 4);
q.Enqueue("jam", 2);
Console.Write(q.EnqueueDequeue("egg", 1) + " ");
Console.Write(q.DequeueEnqueue("ham", 3) + " ");
Console.WriteLine(q.Peek());`, why: "EnqueueDequeue adds egg at 1 and takes the smallest: egg itself. DequeueEnqueue takes jam (2) first and then adds ham at 3, which is now the smallest.", concepts: ["priority-queue"] },
        { id: "p2", src: C`var heap = new List<int> { 2, 5, 3, 9, 6 };
heap.Add(1);
int i = 5;
while (i > 0 && heap[i] < heap[(i - 1) / 2])
{
    int p = (i - 1) / 2;
    (heap[i], heap[p]) = (heap[p], heap[i]);
    i = p;
}
Console.WriteLine(string.Join(" ", heap));`, why: "Place 5 has parent 2, holding 3: swap. Place 2 has parent 0, holding 2: swap. The other branch never moves.", concepts: ["binary-heap"] },
        { id: "p3", src: C`int n = 10, canSink = 0;
for (int i = n / 2 - 1; i >= 0; i--) canSink++;
Console.WriteLine($"{canSink} of {n}, last child of place {n / 2 - 1} is at {Math.Min(2 * (n / 2 - 1) + 2, n - 1)}");`, why: "Only places 0 to 4 have children. Place 4's children would be 9 and 10, and place 10 does not exist.", concepts: ["heap-build", "binary-heap"] }
      ],
      fill: [
        { id: "f1", q: "Keep the two largest. Fill the gap with the method that shows the one to beat, without taking it out.", src: C`var best = new PriorityQueue<int, int>();
foreach (int s in new[] { 3, 8, 5, 9 })
{
    if (best.Count < 2) best.Enqueue(s, s);
    else if (s > best.@@()) best.DequeueEnqueue(s, s);
}
Console.WriteLine($"{best.Dequeue()} {best.Dequeue()}");`, out: "8 9", answer: "Peek", concepts: ["keep-best"] },
        { id: "f2", q: "Fill the gap with the place of the left child.", src: C`int[] heap = { 1, 3, 2, 7, 4, 6 };
int i = 1;
Console.WriteLine(heap[@@]);`, out: "7", answer: "2 * i + 1", concepts: ["binary-heap"] }
      ],
      bug: [
        { id: "b1", q: "It should sink 9 to its proper place and leave a heap: 1 3 2 5 4 9.", src: C`int[] a = { 9, 3, 1, 5, 4, 2 };
int i = 0;
while (2 * i + 1 < a.Length)
{
    int child = 2 * i + 1;
    if (a[i] <= a[child]) break;
    (a[i], a[child]) = (a[child], a[i]);
    i = child;
}
Console.WriteLine(string.Join(" ", a));`, out: "1 3 2 5 4 9", fixedText: "prints 1 3 2 5 4 9", why: "It always takes the left child, so 3 became the parent of 1. Choose the smaller child first: if there is a right one and it is smaller, child++.", concepts: ["binary-heap", "heap-build"] },
        { id: "b2", q: "It should print the two LARGEST: 8 9.", src: C`var keep = new PriorityQueue<int, int>(Comparer<int>.Create((a, b) => b.CompareTo(a)));
foreach (int s in new[] { 3, 8, 5, 9 })
{
    keep.Enqueue(s, s);
    if (keep.Count > 2) keep.Dequeue();
}
Console.WriteLine(string.Join(" ", new[] { keep.Dequeue(), keep.Dequeue() }.Order()));`, out: "8 9", fixedText: "prints 8 9", why: "A biggest-first queue throws the biggest away. To keep the largest, the one that leaves must be the smallest: use the ordinary order.", concepts: ["keep-best", "priority-queue"] }
      ]
    },
    flashcards: [
      ["What is the one rule of a smallest-first heap?", "No parent is bigger than its children, so the smallest item is at the root."],
      ["Where are the parent and children of place i in a heap's array?", "Parent (i − 1) / 2; children 2i + 1 and 2i + 2."],
      ["How do you put an item into a heap?", "Add it at the end, then swap it with its parent while it is smaller: sift up."],
      ["How do you take the smallest item out of a heap?", "Move the last item to the root, then swap it with its smaller child while it is bigger: sift down."],
      ["Why must a sinking item swap with the smaller child?", "The child that rises becomes the parent of the other one, so it must not be the bigger."],
      ["What do push, pop and peek cost in a heap of n items?", "Push and pop O(log n); peek O(1)."],
      ["Why is heapify O(n) and not O(n log n)?", "Half the items are leaves and never move; most of the rest can only sink a level or two."],
      ["What does PriorityQueue promise about equal priorities?", "Nothing. Add an arrival number to the priority if the order matters."],
      ["Which kind of heap keeps the k LARGEST items of a stream?", "A smallest-first heap of size k: its root is the one a newcomer must beat."],
      ["A job's priority changes while it waits. What do you do?", "Enqueue it again with the new priority, and skip the old entry when it comes out."]
    ],
    quiz: [
      { q: "A heap holds 1 6 2 8 7. Which array is it after taking the smallest out?", opts: ["2 6 7 8", "2 6 8 7", "6 2 8 7", "2 7 6 8"], ans: 0, why: "7 moves to the root and sinks past the smaller child, 2, into place 2. The 6 and the 8 stay." },
      { q: "You need the 10 cheapest of five million prices, read one at a time. What fits best?", opts: ["sort all five million, then take ten", "a biggest-first heap of ten prices", "a smallest-first heap of ten prices", "a SortedDictionary of every price"], ans: 1, why: "The root must be the dearest of the ten kept, because that is the one a cheaper price replaces." },
      { q: "Two jobs have priority 3. Which does `Dequeue` give first?", opts: ["the one added first, always", "the one added last, always", "either: no order is promised", "neither: it throws an exception"], ans: 2, why: "The documentation says first-in-first-out is not guaranteed among equal priorities." },
      { q: "All n items are known at the start. What does heapify save over n pushes?", opts: ["memory: it needs no array at all", "nothing: they cost the same", "the need to compare items", "work: O(n) against O(n log n)"], ans: 3, why: "Sifting down from the last parent moves most items little or not at all." },
      { q: "In a heap of 1,000 items, how many places might hold the second smallest?", opts: ["one: place 1", "two: places 1 and 2", "half of them", "any place at all"], ans: 1, why: "Everything except the root's own children has a parent, other than the root, that is no bigger." }
    ]
  });
  K.add({ tasks: {
    "D3.2-heap": { lesson: "D3.2", title: "A heap of your own", tier: "core", minutes: 35, concepts: ["binary-heap"],
      statement: ["Finish `MinHeap`: `Push` adds at the end and sifts up; `Pop` moves the last item to the root and sifts it down past the smaller child (the left one if they are equal). Swap only when it is **strictly** smaller, so the array comes out as the tests expect.", "The starter runs the commands. `push x`, `pop`, `show`, and `made N SEED` then `drain`, which pushes N made-up numbers and takes them all out again. **The budget:** add 1 to `Compared` for each comparison of two items. `drain` allows 40 for each item. A hidden case has 4,000 items, too many for a list searched from end to end."],
      starter: C`var heap = new MinHeap();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    if (p[0] == "push") heap.Push(int.Parse(p[1]));
    else if (p[0] == "pop") Console.WriteLine(heap.Items.Count == 0 ? "empty" : heap.Pop().ToString());
    else if (p[0] == "show") Console.WriteLine(heap.Items.Count == 0 ? "empty" : string.Join(" ", heap.Items));
    else if (p[0] == "made") foreach (int x in Made(int.Parse(p[1]), int.Parse(p[2]), 1, 999)) heap.Push(x);
    else if (p[0] == "drain")
    {
        int n = heap.Items.Count, last = int.MinValue;
        bool inOrder = true;
        while (heap.Items.Count > 0)
        {
            int x = heap.Pop();
            if (x < last) inOrder = false;
            last = x;
        }
        Console.WriteLine($"{n} items, {(inOrder ? "in order" : "OUT OF ORDER")}, {(heap.Compared > 0 && heap.Compared <= 40L * n ? "within budget" : "budget missed")}");
    }
}
` + GEN + C`
class MinHeap
{
    public List<int> Items { get; } = new();
    public long Compared;

    public void Push(int x)
    {
    }

    public int Pop()
    {
        return 0;
    }
}`,
      examples: [{ stdin: "push 7\npush 4\npush 9\npush 2\nshow\npop\nshow", out: "2 4 9 7\n2\n4 7 9" }, { stdin: "pop\nmade 20 3\ndrain", out: "empty\n20 items, in order, within budget" }],
      hidden: [{ stdin: "push 5\npush 5\npush 1\npush 5\nshow\npop\npop\nshow\npop\npop\npop", out: "1 5 5 5\n1\n5\n5 5\n5\n5\nempty" }, { stdin: "push 1\npush 4\npush 2\npush 7\npush 5\npush 9\npop\nshow", out: "1\n2 4 9 7 5" }, { stdin: "made 4000 17\ndrain", out: "4000 items, in order, within budget" }],
      rules: [noUse(/PriorityQueue|SortedSet|SortedDictionary|SortedList|\.Sort\s*\(|\.Order(By)?\s*\(|\.Min\s*\(/, "Build the heap yourself: no ready-made queue, sort or Min.")],
      hints: ["Push: Items.Add(x); int i = Items.Count - 1; while i > 0, compare Items[i] with Items[(i - 1) / 2]; if it is not smaller, break; otherwise swap and set i to the parent.", "Pop: keep Items[0]; copy Items[^1] into place 0; RemoveAt the last place; then sink from place 0.", "Sinking: while (2 * i + 1 < Items.Count): child is the left one; if there is a right one and it is smaller, child++; if Items[child] is not smaller than Items[i], break; swap; i = child."],
      answer: C`var heap = new MinHeap();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    if (p[0] == "push") heap.Push(int.Parse(p[1]));
    else if (p[0] == "pop") Console.WriteLine(heap.Items.Count == 0 ? "empty" : heap.Pop().ToString());
    else if (p[0] == "show") Console.WriteLine(heap.Items.Count == 0 ? "empty" : string.Join(" ", heap.Items));
    else if (p[0] == "made") foreach (int x in Made(int.Parse(p[1]), int.Parse(p[2]), 1, 999)) heap.Push(x);
    else if (p[0] == "drain")
    {
        int n = heap.Items.Count, last = int.MinValue;
        bool inOrder = true;
        while (heap.Items.Count > 0)
        {
            int x = heap.Pop();
            if (x < last) inOrder = false;
            last = x;
        }
        Console.WriteLine($"{n} items, {(inOrder ? "in order" : "OUT OF ORDER")}, {(heap.Compared > 0 && heap.Compared <= 40L * n ? "within budget" : "budget missed")}");
    }
}
` + GEN + C`
class MinHeap
{
    public List<int> Items { get; } = new();
    public long Compared;

    public void Push(int x)
    {
        Items.Add(x);
        int i = Items.Count - 1;
        while (i > 0)
        {
            int parent = (i - 1) / 2;
            if (!Less(i, parent)) break;
            Swap(i, parent);
            i = parent;
        }
    }

    public int Pop()
    {
        int top = Items[0];
        Items[0] = Items[^1];
        Items.RemoveAt(Items.Count - 1);
        int i = 0;
        while (2 * i + 1 < Items.Count)
        {
            int child = 2 * i + 1;
            if (child + 1 < Items.Count && Less(child + 1, child)) child++;
            if (!Less(child, i)) break;
            Swap(i, child);
            i = child;
        }
        return top;
    }

    private bool Less(int a, int b) { Compared++; return Items[a] < Items[b]; }
    private void Swap(int a, int b) => (Items[a], Items[b]) = (Items[b], Items[a]);
}` },
    "D3.2-rooms": { lesson: "D3.2", title: "How many rooms?", tier: "core", minutes: 25, concepts: ["priority-queue"],
      statement: ["Each line is one lesson: a start and an end, in minutes after midnight. Lessons that overlap need different rooms, and a room is free again at the very minute its lesson ends. Print `N rooms`, the fewest that will do.", "Then print, for each lesson in order of its start (then of its end), `START-END` and `reuse` or `new`: `new` when every room opened so far is still busy. No lessons: print only `0 rooms`."],
      starter: C`var lessons = new List<(int Start, int End)>();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    lessons.Add((int.Parse(p[0]), int.Parse(p[1])));
}
lessons.Sort();          // by Start, then End
`,
      examples: [{ stdin: "540 600\n570 630\n600 660", out: "2 rooms\n540-600 new\n570-630 new\n600-660 reuse" }],
      hidden: [{ stdin: "", out: "0 rooms" }, { stdin: "600 700\n600 610\n605 615\n610 620\n612 640\n700 710", out: "4 rooms\n600-610 new\n600-700 new\n605-615 new\n610-620 reuse\n612-640 new\n700-710 reuse" }, { stdin: "10 20\n20 30\n30 40", out: "1 rooms\n10-20 new\n20-30 reuse\n30-40 reuse" }],
      rules: [uses(/PriorityQueue</, "Keep the busy rooms in a PriorityQueue.")],
      hints: ["The only room worth asking about is the one that is free soonest. Keep the END time of each busy room in a PriorityQueue<int, int>.", "For each lesson: if the queue is not empty and Peek() <= Start, that room is reused: Dequeue it. Otherwise it is a new room. Either way, Enqueue this lesson's End.", "The queue never loses a room without gaining one, so its Count at the end is the number of rooms. Collect the lines in a list and print them after it."],
      answer: C`var lessons = new List<(int Start, int End)>();
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    lessons.Add((int.Parse(p[0]), int.Parse(p[1])));
}
lessons.Sort();          // by Start, then End

var ends = new PriorityQueue<int, int>();
var report = new List<string>();
foreach (var (start, end) in lessons)
{
    bool reuse = ends.Count > 0 && ends.Peek() <= start;
    if (reuse) ends.Dequeue();
    ends.Enqueue(end, end);
    report.Add($"{start}-{end} {(reuse ? "reuse" : "new")}");
}
Console.WriteLine($"{ends.Count} rooms");
foreach (string r in report) Console.WriteLine(r);` },
    "D3.2-stream": { lesson: "D3.2", title: "The best of a long stream", tier: "core", minutes: 20, concepts: ["keep-best", "priority-queue"],
      statement: ["The starter reads k and gives you a stream of scores to walk **once**. Print the k highest, highest first, on one line (all of them if there are fewer than k).", "**The budget is memory.** Keep `held` as the largest number of scores you were holding at any moment, and print `held N` last. It may not pass k. A hidden stream has 30,000 scores."],
      starter: C`int k = int.Parse(Console.ReadLine() ?? "1");
int held = 0;
foreach (int score in Scores(Console.ReadLine() ?? ""))
{
}

static IEnumerable<int> Scores(string line)
{
    string[] p = line.Split(' ', StringSplitOptions.RemoveEmptyEntries);
    if (p.Length > 0 && p[0] == "made") return Made(int.Parse(p[1]), int.Parse(p[2]), 0, 1_000_000);
    return p.Select(int.Parse);
}
` + GEN,
      examples: [{ stdin: "3\n52 91 47 88 60 95", out: "95 91 88\nheld 3" }],
      hidden: [{ stdin: "4\n7 7", out: "7 7\nheld 2" }, { stdin: "2\n-5 -1 -9 -1", out: "-1 -1\nheld 2" }, { stdin: "5\nmade 30000 23", out: "999996 999995 999986 999982 999978\nheld 5" }],
      rules: [uses(/PriorityQueue</, "Hold the scores in a PriorityQueue."), noUse(/\.Order(By)?(Descending)?\s*\(|\.Sort\s*\(|\.ToList\s*\(|\.ToArray\s*\(\s*\)\s*;/, "Do not sort or copy the stream: walk it once.")],
      hints: ["Use a smallest-first queue: its Peek() is the lowest score you are keeping.", "While best.Count < k, Enqueue. After that, only a score above Peek() gets in, with DequeueEnqueue, so the count never passes k.", "They come out lowest first. Put each at the front of a list with Insert(0, …), or fill it and call Reverse()."],
      answer: C`int k = int.Parse(Console.ReadLine() ?? "1");
int held = 0;
var best = new PriorityQueue<int, int>();
foreach (int score in Scores(Console.ReadLine() ?? ""))
{
    if (best.Count < k) best.Enqueue(score, score);
    else if (score > best.Peek()) best.DequeueEnqueue(score, score);
    held = Math.Max(held, best.Count);
}
var top = new List<int>();
while (best.Count > 0) top.Add(best.Dequeue());
top.Reverse();
Console.WriteLine(string.Join(" ", top));
Console.WriteLine($"held {held}");

static IEnumerable<int> Scores(string line)
{
    string[] p = line.Split(' ', StringSplitOptions.RemoveEmptyEntries);
    if (p.Length > 0 && p[0] == "made") return Made(int.Parse(p[1]), int.Parse(p[2]), 0, 1_000_000);
    return p.Select(int.Parse);
}
` + GEN },
    "D3.2-middle": { lesson: "D3.2", title: "The middle of what has arrived", tier: "stretch", minutes: 35, concepts: ["priority-queue", "keep-best"],
      statement: ["After each new number, the **middle** is the one with as many below it as above it once everything so far is sorted; with an even count, take the **lower** of the two in the middle. Put the middle after each arrival into `middles`.", "`Report` prints the first ten and the sum of them all. A hidden case has 5,000 numbers, where sorting again after each arrival takes too long. Use two queues: the lower half and the upper half."],
      starter: C`int[] numbers = Read();
var middles = new List<int>();

// your code here

Console.WriteLine(string.Join(" ", middles.Take(10)));
Console.WriteLine($"sum {middles.Sum(x => (long)x)}");

static int[] Read()
{
    string[] p = (Console.ReadLine() ?? "").Split(' ');
    return p[0] == "made" ? Made(int.Parse(p[1]), int.Parse(p[2]), 0, 100_000) : p.Select(int.Parse).ToArray();
}
` + GEN,
      examples: [{ stdin: "5 9 1 7 3", out: "5 5 5 5 5\nsum 25" }, { stdin: "1 2 3 4 5", out: "1 1 2 2 3\nsum 9" }],
      hidden: [{ stdin: "9 8 7 -6 -6 -6", out: "9 8 8 7 7 -6\nsum 33" }, { stdin: "4", out: "4\nsum 4" }, { stdin: "made 5000 9", out: "34435 34435 34435 26888 34435 26888 34435 34435 34435 26888\nsum 240040016" }],
      rules: [{ id: "two", test: function (s) { return (s.match(/new\s+PriorityQueue\s*</g) || []).length >= 2 || /PriorityQueue<[\s\S]*PriorityQueue</.test(s); }, msg: "Use two PriorityQueues, one for each half." }, noUse(/\.Order(By)?(Descending)?\s*\(|\.Sort\s*\(|SortedSet|BinarySearch/, "No sorting: the two halves keep the order you need.")],
      hints: ["`low` holds the smaller half, biggest first (a reversed comparer). `high` holds the bigger half, smallest first. The middle is low.Peek().", "Keep low.Count equal to high.Count, or one more. That is what makes low.Peek() the lower middle.", "For each x: int moved = low.EnqueueDequeue(x, x); high.Enqueue(moved, moved); then, if high.Count > low.Count, move high's smallest back to low."],
      answer: C`int[] numbers = Read();
var middles = new List<int>();

var low = new PriorityQueue<int, int>(Comparer<int>.Create((a, b) => b.CompareTo(a)));   // biggest first
var high = new PriorityQueue<int, int>();                                               // smallest first
foreach (int x in numbers)
{
    int moved = low.EnqueueDequeue(x, x);
    high.Enqueue(moved, moved);
    if (high.Count > low.Count)
    {
        int back = high.Dequeue();
        low.Enqueue(back, back);
    }
    middles.Add(low.Peek());
}

Console.WriteLine(string.Join(" ", middles.Take(10)));
Console.WriteLine($"sum {middles.Sum(x => (long)x)}");

static int[] Read()
{
    string[] p = (Console.ReadLine() ?? "").Split(' ');
    return p[0] == "made" ? Made(int.Parse(p[1]), int.Parse(p[2]), 0, 100_000) : p.Select(int.Parse).ToArray();
}
` + GEN }
  }, cards: {
    "uD32-queue": { title: "Who is next?", lesson: "D3.2", concepts: ["priority-queue"], kind: "predict",
      vary: function (r, n) {
        var words = pick(r, [["bus", "tram", "ferry", "taxi"], ["red", "blue", "green", "gold"], ["ash", "oak", "elm", "yew"]]);
        var ps = [1 + r(3), 4 + r(3), 7 + r(3), 10 + r(3)], order = [2, 0, 3, 1].map(function (i) { return (i + r(4) * 0 + n) % 4; }), rev = n % 2 === 0;
        return { prompt: "What does this print?", label: rev ? "the biggest first" : "the smallest first", params: [],
          src: "var q = new PriorityQueue<string, int>(" + (rev ? "Comparer<int>.Create((a, b) => b.CompareTo(a))" : "") + ");\n" + order.slice(0, 3).map(function (i, at) { return "q.Enqueue(\"" + words[at] + "\", " + ps[i] + ");"; }).join("\n") + "\nConsole.Write(q.Dequeue() + \" \");\nq.Enqueue(\"" + words[3] + "\", " + ps[order[3]] + ");\nwhile (q.TryDequeue(out string? w, out int p)) Console.Write($\"{w}{p} \");\nConsole.WriteLine();",
          hint: "One leaves before the last arrives. b.CompareTo(a) turns the order round." };
      } },
    "uD32-heap": { title: "Sift one up", lesson: "D3.2", concepts: ["binary-heap"], kind: "predict",
      vary: function (r, n) {
        var a = 2 + r(3), b = a + 2 + r(3), c = a + 1 + r(5), d = b + 1 + r(5), e = b + 2 + r(4), heap = [a, b, c, d, e];
        var x = n % 3 === 0 ? 1 : n % 3 === 1 ? Math.max(1, c - 1) : c + 3;
        return { prompt: "A new item joins the heap. What does this print?", label: "pushing " + x + " onto a heap of five", params: [],
          src: "var heap = new List<int> { " + heap.join(", ") + " };\nheap.Add(" + x + ");\nint i = heap.Count - 1;\nwhile (i > 0 && heap[i] < heap[(i - 1) / 2])\n{\n    int parent = (i - 1) / 2;\n    (heap[i], heap[parent]) = (heap[parent], heap[i]);\n    i = parent;\n}\nConsole.WriteLine(string.Join(\" \", heap));",
          hint: "Place 5 has parent 2, and place 2 has parent 0. Stop when the parent is not bigger." };
      } },
    "uD32-build": { title: "Heapify a small array", lesson: "D3.2", concepts: ["heap-build"], kind: "predict",
      vary: function (r, n) {
        var pool = [1, 2, 3, 4, 5, 6, 7, 8, 9], a = [];
        while (a.length < 5) a.push(pool.splice(r(pool.length), 1)[0]);
        if (a[0] === Math.min.apply(null, a)) { var t = a[0]; a[0] = a[3]; a[3] = t; }
        return { prompt: "Heapify: sink each parent, from the last one back to the root. What does this print?", label: "heapify " + a.join(" "), params: [],
          src: "int[] a = { " + a.join(", ") + " };\nfor (int start = a.Length / 2 - 1; start >= 0; start--)\n{\n    int i = start;\n    while (2 * i + 1 < a.Length)\n    {\n        int child = 2 * i + 1;\n        if (child + 1 < a.Length && a[child + 1] < a[child]) child++;\n        if (a[i] <= a[child]) break;\n        (a[i], a[child]) = (a[child], a[i]);\n        i = child;\n    }\n}\nConsole.WriteLine(string.Join(\" \", a));",
          hint: "Five items: start is 1, then 0. Place 1 has children 3 and 4; place 0 has children 1 and 2. Always past the smaller child." };
      } },
    "uD32-best": { title: "Keep the best k", lesson: "D3.2", concepts: ["keep-best"], kind: "write",
      vary: function (r, n) {
        var big = n % 2 === 0, k = 2 + r(3), noun = pick(r, ["prices", "times", "scores", "weights"]);
        var a = [], b = []; for (var i = 0; i < 8; i++) { a.push(1 + r(90)); if (i < 5) b.push(r(20) - 10); }
        var ans = function (xs) { return xs.slice().sort(function (p, q) { return big ? p - q : q - p; }).slice(-k).join(" "); };
        var head = "int[] " + noun + " = (Console.ReadLine() ?? \"\").Split(' ').Select(int.Parse).ToArray();\n";
        return { prompt: "Print the " + k + " **" + (big ? "largest" : "smallest") + "** " + noun + ", from the first a newcomer would push out to the best: " + (big ? "smallest to largest" : "largest to smallest") + ". Hold them in a `PriorityQueue` that never keeps more than " + k + " after each number, and do not sort.",
          label: k + " " + (big ? "largest" : "smallest") + " " + noun, params: [noun, String(k)],
          starter: head,
          cases: [{ stdin: a.join(" "), out: ans(a) }, { stdin: b.join(" "), out: ans(b) }],
          rules: [{ id: "heap", test: function (s) { return /PriorityQueue</.test(s) && !/\.Order(By)?(Descending)?\s*\(|\.Sort\s*\(/.test(s); }, msg: "Use a PriorityQueue and no sorting." }],
          hint: "Enqueue each number, then Dequeue if there are more than " + k + ". Which end must leave: the smallest or the largest?",
          answer: head + "var keep = new PriorityQueue<int, int>(" + (big ? "" : "Comparer<int>.Create((a, b) => b.CompareTo(a))") + ");\nforeach (int x in " + noun + ")\n{\n    keep.Enqueue(x, x);\n    if (keep.Count > " + k + ") keep.Dequeue();\n}\nvar best = new List<int>();\nwhile (keep.Count > 0) best.Add(keep.Dequeue());\nConsole.WriteLine(string.Join(\" \", best));" };
      } }
  } });

  /* ================================================================
     D3.3 Tries
     ================================================================ */
  K.add({ concepts: {
    "trie": { name: "Nodes, letters and end marks", lesson: "D3.3", about: "one node a letter, shared beginnings, IsWord" },
    "trie-counts": { name: "Counts on the way down", lesson: "D3.3", about: "how many words pass through a node" },
    "trie-collect": { name: "Everything below a node", lesson: "D3.3", about: "walk down from a beginning and collect the words, in order" },
    "trie-longest": { name: "The longest stored beginning", lesson: "D3.3", about: "follow the text and remember the last end mark" }
  } });
  /* the seven words every small program of the lesson uses */
  var TRIE_WORDS = C`new[] { "car", "card", "care", "cat", "do", "dog", "we" }`;
  lesson("D3.3", {
    aqa: "4.2.5.1",
    notes: [
      page("The problem it solves"),
      { ul: [
        "You type `qui` into a search box, and it offers `quick`, `quiet`, `quiz`. It does this **after every letter**, over a whole dictionary.",
        "A `HashSet` cannot help: it answers \"is `quiet` here?\", but a hash says nothing about what a word **begins** with.",
        "Checking every word with `StartsWith` works, and looks at every word each time."
      ] },
      run("scan", "every three-letter word from aaa to zzz: which begin with qui?", C`var words = new List<string>();
for (char a = 'a'; a <= 'z'; a++)
    for (char b = 'a'; b <= 'z'; b++)
        for (char c = 'a'; c <= 'z'; c++) words.Add($"{a}{b}{c}");

string typed = "qui";
int compared = 0, found = 0;
foreach (string w in words)
{
    int same = 0;
    while (same < typed.Length)
    {
        compared++;
        if (w[same] != typed[same]) break;
        same++;
    }
    if (same == typed.Length) found++;
}
Console.WriteLine($"{words.Count:N0} words, {compared:N0} letters compared, {found} found");`),
      { ul: [
        "A **trie** answers in **three** steps here, one for each letter typed, however many words there are.",
        "The name comes from re**trie**val. Most people say it like *try*, to keep it apart from *tree*."
      ] },
      page("Core idea"),
      { ul: [
        "A trie is a tree of letters. Each **step down** is one letter, so a word is a path from the top.",
        "Words that begin the same way **share** the start of their path.",
        "A node does not store its word. The path spells it.",
        "Some nodes are marked: **a word ends here**. Without the mark you could not tell the word `car` from the beginning of `card`."
      ] },
      { fig: { items: [{ tree: ["top", ["c", ["a", ["r*", "d*", "e*"], ["t*"]]], ["d", ["o*", "g*"]], ["w", ["e*"]]], at: [0, 0], dx: 58, dy: 56 }], cap: "car, card, care, cat, do, dog and we. A star marks the end of a word." } },
      run("build", "add seven words, then ask", C`var top = new Node();
int letters = 0, nodes = 0;
foreach (string word in ` + TRIE_WORDS + C`) Add(word);
Console.WriteLine($"{letters} letters, {nodes} nodes");

foreach (string text in new[] { "care", "ca", "cow" })
{
    Node? end = Find(text);
    Console.WriteLine($"{text}: {(end == null ? "nothing begins so" : end.IsWord ? "a word" : "only a beginning")}");
}

void Add(string word)
{
    Node at = top;
    foreach (char c in word)
    {
        letters++;
        if (!at.Next.TryGetValue(c, out Node? next))
        {
            next = new Node();
            nodes++;
            at.Next[c] = next;
        }
        at = next;
    }
    at.IsWord = true;
}

Node? Find(string text)
{
    Node at = top;
    foreach (char c in text)
    {
        if (!at.Next.TryGetValue(c, out Node? next)) return null;
        at = next;
    }
    return at;
}

class Node
{
    public Dictionary<char, Node> Next { get; } = new();
    public bool IsWord { get; set; }
}`),
      { ul: [
        "`Add` follows the letters and makes a node only where there is none.",
        "`Find` follows the letters and gives up at the first one missing. `cow` stops at its second letter.",
        "Three answers, not two: a word, only a beginning, or nothing."
      ] },
      page("Rules"),
      { table: { head: ["Work", "Cost", "Grows with"], rows: [
        ["add a word of L letters", "O(L)", "the word"],
        ["is it a word? does anything begin so?", "O(L)", "what you typed"],
        ["list the words that begin so", "O(L + nodes below)", "how much there is to list"],
        ["memory", "at most one node a letter added", "letters **not** shared"]
      ] } },
      { ul: [
        "The number of words, n, is in **none** of the look-up costs.",
        "The **empty** beginning is the top node: every word begins with it.",
        "`C` and `c` are two different letters. Change the case once, going in **and** when asking (5.6).",
        "Adding a word twice changes nothing, unless you count.",
        "Compare text by `char`, not by culture. `text.StartsWith(\"ca\")` uses the computer's culture; `StartsWith(\"ca\", StringComparison.Ordinal)` compares the letters themselves, as a trie does."
      ] },
      run("rules", "the empty beginning, a word added twice, and a capital letter", C`var top = new Node();
foreach (string word in new[] { "tea", "tea", "Tea", "ten" }) Add(word);
Console.WriteLine($"words: {Words(top)}");
Console.WriteLine($"first letters: {string.Join(" ", top.Next.Keys.Order())}");

void Add(string word)
{
    Node at = top;
    foreach (char c in word)
    {
        if (!at.Next.ContainsKey(c)) at.Next[c] = new Node();
        at = at.Next[c];
    }
    at.IsWord = true;
}

static int Words(Node at) => (at.IsWord ? 1 : 0) + at.Next.Values.Sum(Words);

class Node
{
    public Dictionary<char, Node> Next { get; } = new();
    public bool IsWord { get; set; }
}`),
      page("Variations"),
      { h: "Finish the word: collect what is below" },
      run("collect", "walk to the beginning, then visit everything under it", C`var top = new Node();
foreach (string word in ` + TRIE_WORDS + C`)
{
    Node at = top;
    foreach (char c in word)
    {
        if (!at.Next.ContainsKey(c)) at.Next[c] = new Node();
        at = at.Next[c];
    }
    at.IsWord = true;
}

foreach (string typed in new[] { "ca", "do", "x" })
    Console.WriteLine($"{typed}: {string.Join(", ", Matches(typed))}");

List<string> Matches(string typed)
{
    var found = new List<string>();
    Node at = top;
    foreach (char c in typed)
    {
        if (!at.Next.TryGetValue(c, out Node? next)) return found;
        at = next;
    }
    Collect(at, typed, found);
    return found;
}

static void Collect(Node at, string soFar, List<string> found)
{
    if (at.IsWord) found.Add(soFar);
    foreach (var (letter, next) in at.Next) Collect(next, soFar + letter, found);
}

class Node
{
    public SortedDictionary<char, Node> Next { get; } = new();    // letters in order
    public bool IsWord { get; set; }
}`),
      { ul: [
        "`SortedDictionary` hands out its letters in order, so the words come out in **alphabetical order** with no sorting.",
        "A word is added **before** what is under it: `car` comes before `card`.",
        "`soFar + letter` makes a new string at each step, so nothing has to be undone on the way back up."
      ] },
      { h: "How many begin so? Count on the way in" },
      run("counts", "each node counts the words that pass through it", C`var top = new Node();
foreach (string word in ` + TRIE_WORDS + C`)
{
    Node at = top;
    at.Count++;
    foreach (char c in word)
    {
        if (!at.Next.ContainsKey(c)) at.Next[c] = new Node();
        at = at.Next[c];
        at.Count++;
    }
}
foreach (string typed in new[] { "", "c", "car", "cart" })
    Console.WriteLine($"\"{typed}\": {HowMany(typed)}");

int HowMany(string typed)
{
    Node at = top;
    foreach (char c in typed)
    {
        if (!at.Next.TryGetValue(c, out Node? next)) return 0;
        at = next;
    }
    return at.Count;
}

class Node
{
    public Dictionary<char, Node> Next { get; } = new();
    public int Count { get; set; }
}`),
      { ul: [ "No walk below the node: the answer was prepared on the way in. This is D3.1's *add up beforehand* again." ] },
      { h: "The longest beginning you know" },
      run("longest", "which shelf rule fits this book code best?", C`var top = new Node();
foreach (var (code, shelf) in new[] { ("B", "ground floor"), ("BK", "novels"), ("BK7", "crime"), ("M", "music") })
{
    Node at = top;
    foreach (char c in code)
    {
        if (!at.Next.ContainsKey(c)) at.Next[c] = new Node();
        at = at.Next[c];
    }
    at.Value = shelf;
}
foreach (string book in new[] { "BK72", "BK1", "BX9", "Z4" })
    Console.WriteLine($"{book}: {Best(book) ?? "no rule"}");

string? Best(string text)
{
    string? best = null;
    Node at = top;
    foreach (char c in text)
    {
        if (!at.Next.TryGetValue(c, out Node? next)) break;
        at = next;
        if (at.Value != null) best = at.Value;      // a longer match replaces a shorter one
    }
    return best;
}

class Node
{
    public Dictionary<char, Node> Next { get; } = new();
    public string? Value { get; set; }
}`),
      { ul: [
        "A node may hold a **value** in place of the mark: the trie is then a dictionary whose keys share their beginnings.",
        "One walk finds the best rule. Network routers choose where to send a packet by the same longest-match rule."
      ] },
      { h: "A dot for any letter" },
      run("dots", "at a dot, try every branch", C`var top = new Node();
foreach (string word in ` + TRIE_WORDS + C`)
{
    Node at = top;
    foreach (char c in word)
    {
        if (!at.Next.ContainsKey(c)) at.Next[c] = new Node();
        at = at.Next[c];
    }
    at.IsWord = true;
}
foreach (string pattern in new[] { "ca.", ".o", "c.r.", "..." })
    Console.WriteLine($"{pattern}: {Fits(top, pattern, 0)}");

static int Fits(Node at, string pattern, int i)
{
    if (i == pattern.Length) return at.IsWord ? 1 : 0;
    if (pattern[i] == '.') return at.Next.Values.Sum(next => Fits(next, pattern, i + 1));
    return at.Next.TryGetValue(pattern[i], out Node? one) ? Fits(one, pattern, i + 1) : 0;
}

class Node
{
    public Dictionary<char, Node> Next { get; } = new();
    public bool IsWord { get; set; }
}`),
      { ul: [ "A crossword helper. Each letter you know cuts away every other branch; a pattern of dots alone visits them all." ] },
      page("Under the hood"),
      { h: "An array of 26, or a dictionary" },
      run("array", "the same trie with a slot for every letter", C`var top = new Node();
int nodes = 1;
foreach (string word in ` + TRIE_WORDS + C`)
{
    Node at = top;
    foreach (char c in word)
    {
        int slot = c - 'a';                       // 'a' is 0, 'z' is 25
        if (at.Next[slot] == null) { at.Next[slot] = new Node(); nodes++; }
        at = at.Next[slot]!;
    }
    at.IsWord = true;
}
Console.WriteLine($"{nodes} nodes, {nodes * 26} slots, {nodes - 1} in use");
for (int i = 0; i < 26; i++)
    if (top.Next[i] != null) Console.Write((char)('a' + i) + " ");
Console.WriteLine();

class Node
{
    public Node?[] Next { get; } = new Node?[26];
    public bool IsWord { get; set; }
}`),
      { table: { head: ["Children in", "Good", "Bad"], rows: [
        ["`Node?[26]`", "the quickest step: one index, no hashing; letters in order", "most slots are empty, and only a to z fit"],
        ["`Dictionary<char, Node>`", "any character, and only the children there are", "an object with its own arrays in every node"],
        ["`SortedDictionary<char, Node>`", "any character, handed out in order", "a small tree in every node, and a slower step"]
      ] } },
      { ul: [
        "A trie of real words is mostly long thin tails. A **compressed** trie (also called a radix tree) joins a chain of single children into one node that holds several letters."
      ] },
      { h: "The rival: a sorted array" },
      run("sorted", "words that begin the same way sit side by side", C`string[] words = ` + TRIE_WORDS + C`;
Array.Sort(words, StringComparer.Ordinal);
foreach (string typed in new[] { "ca", "d", "x" })
{
    int at = Array.BinarySearch(words, typed, StringComparer.Ordinal);
    if (at < 0) at = ~at;                         // not there: where it would go
    var found = new List<string>();
    while (at < words.Length && words[at].StartsWith(typed, StringComparison.Ordinal)) found.Add(words[at++]);
    Console.WriteLine($"{typed}: {string.Join(", ", found)}");
}`),
      { ul: [
        "`BinarySearch` answers a negative number when the text is missing; `~` turns it into the place where it would go.",
        "About log₂ n comparisons, no nodes, and far less memory. When the words **never change**, this is often the better choice.",
        "The trie wins when words come and go, when you follow the typing letter by letter, or for longest match, counts and patterns."
      ] },
      page("Pitfalls"),
      { h: "From a slot back to a letter — CS0266" },
      run("pit-char", "'a' + i is an int, and an int does not fit a char by itself", C`for (int i = 0; i < 3; i++)
{
    char letter = 'a' + i;
    Console.Write(letter);
}`),
      "Cast it: `(char)('a' + i)`.",
      { h: "A capital letter in an array of 26 — IndexOutOfRangeException" },
      run("pit-slot", "'D' comes before 'a', so its slot is negative", C`int[] slots = new int[26];
foreach (char c in "aDa")
{
    int slot = c - 'a';
    Console.WriteLine($"{c} goes to {slot}");
    slots[slot]++;
}`),
      "Change the case first, and decide what to do with spaces, hyphens and é. Or use a dictionary, which takes any character.",
      { h: "Reaching the node and calling it a word" },
      run("pit-mark", "every beginning looks like a word", C`var top = new Node();
Node at = top;
foreach (char c in "card") { at.Next[c] = new Node(); at = at.Next[c]; }
at.IsWord = true;

foreach (string text in new[] { "card", "car" })
{
    Node? node = top;
    foreach (char c in text) node = node?.Next.GetValueOrDefault(c);
    Console.WriteLine($"{text}: reached {node != null}, a word {node?.IsWord ?? false}");
}

class Node
{
    public Dictionary<char, Node> Next { get; } = new();
    public bool IsWord { get; set; }
}`),
      { h: "A shared StringBuilder that is never undone" },
      run("pit-undo", "the letter added for one branch is still there in the next", C`var top = Build("car", "cat", "cow");
var soFar = new System.Text.StringBuilder();
Collect(top);

void Collect(Node at)
{
    if (at.IsWord) Console.WriteLine(soFar);
    foreach (var (letter, next) in at.Next)
    {
        soFar.Append(letter);
        Collect(next);
        // missing: soFar.Length--;
    }
}

static Node Build(params string[] words)
{
    var top = new Node();
    foreach (string word in words)
    {
        Node at = top;
        foreach (char c in word)
        {
            if (!at.Next.ContainsKey(c)) at.Next[c] = new Node();
            at = at.Next[c];
        }
        at.IsWord = true;
    }
    return top;
}

class Node
{
    public SortedDictionary<char, Node> Next { get; } = new();
    public bool IsWord { get; set; }
}`),
      "Take the letter off again after the call. Do, go on, undo: D3.9 builds a whole lesson on it.",
      page("Choosing"),
      { table: { head: ["You ask", "Use"], rows: [
        ["is this exact word here?", "`HashSet<string>`"],
        ["which words begin so? the words are fixed", "a sorted array and `BinarySearch`"],
        ["which words begin so? words come and go", "a trie"],
        ["what is the longest rule that fits this text?", "a trie"],
        ["which words contain these letters in the middle?", "neither: search the text (D3.14)"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 12.11 trees of nodes; 12.6 recursion; 4.3 dictionaries; 5.6 comparing text.",
        "**Next:** D3.9 cuts off a word search early with a trie; D3.14 searches inside a text.",
        "**AQA:** 4.2.5.1 trees: a rooted tree, though not a binary one. The trie itself goes beyond the specification."
      ] },
      page("Good practice"),
      { ul: [
        "Hide the nodes in a class of your own with `Add`, `Contains` and `StartingWith`. Callers need words, not nodes.",
        "Clean the text in **one** place: trim it, change its case, then add or ask.",
        "Stop collecting when you have enough. A search box shows ten words, not ten thousand.",
        "Measure memory before you pick a trie for a large fixed list."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *How many begin so?*, *Finish the word*, *The price of a call* and *The shortest nickname*." ] },
      page("Quick reference"),
      run("qr", "add, find, and the three answers", C`var top = new Node();
foreach (string word in new[] { "to", "tom" })
{
    Node at = top;
    foreach (char c in word)
    {
        if (!at.Next.ContainsKey(c)) at.Next[c] = new Node();
        at = at.Next[c];
    }
    at.IsWord = true;
}
foreach (string text in new[] { "to", "t", "ta" })
{
    Node? at = top;
    foreach (char c in text)
        if ((at = at.Next.GetValueOrDefault(c)) == null) break;
    Console.WriteLine($"{text}: {(at == null ? "nothing" : at.IsWord ? "word" : "beginning")}");
}

class Node
{
    public Dictionary<char, Node> Next { get; } = new();
    public bool IsWord { get; set; }
}`),
      { ul: [
        "One step a letter; shared beginnings share nodes; mark where a word ends.",
        "Add and find cost O(letters), whatever the number of words.",
        "Count on the way in for \"how many begin so?\".",
        "Remember the last mark you passed for the longest match.",
        "Children in a `SortedDictionary`, or an array of 26, come out in order."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0266", "`'a' + i` is an `int`: cast it to `char`", "Pitfalls"],
        ["IndexOutOfRangeException", "a character outside a to z in an array of 26", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var shared = new HashSet<string>();
int letters = 0;
foreach (string word in new[] { "sun", "sung", "sand" })
{
    letters += word.Length;
    for (int i = 1; i <= word.Length; i++) shared.Add(word[..i]);
}
Console.WriteLine($"{letters} letters, {shared.Count} nodes");`, why: "A trie has one node for each different beginning: s, su, sun, sung, sa, san, sand.", concepts: ["trie"] },
        { id: "p2", src: C`var top = new Node();
foreach (string w in new[] { "in", "inn", "ink", "on" })
{
    Node at = top;
    foreach (char c in w)
    {
        if (!at.Next.ContainsKey(c)) at.Next[c] = new Node();
        at = at.Next[c];
        at.Count++;
    }
}
Console.WriteLine($"{top.Count} {top.Next['i'].Count} {top.Next['i'].Next['n'].Next['n'].Count}");

class Node { public Dictionary<char, Node> Next = new(); public int Count; }`, why: "This version never counts at the top, so that is 0. Three words pass through i, and only inn reaches i-n-n.", concepts: ["trie-counts"] },
        { id: "p3", src: C`string[] rules = { "a", "ab", "abcd" };
string text = "abce", best = "none";
for (int i = 1; i <= text.Length; i++)
    if (rules.Contains(text[..i])) best = text[..i];
Console.WriteLine(best);`, why: "The beginnings of abce are a, ab, abc and abce. The rules hold a and then ab; abcd does not fit.", concepts: ["trie-longest"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that `ca` is not reported as a word.", src: C`var top = new Node();
Node at = top;
foreach (char c in "cab") { at.Next[c] = new Node(); at = at.Next[c]; }
at.IsWord = true;

Node ca = top.Next['c'].Next['a'];
Console.WriteLine($"{ca.@@} {ca.Next['b'].@@}");

class Node { public Dictionary<char, Node> Next = new(); public bool IsWord; }`, out: "False True", answer: ["IsWord", "IsWord"], concepts: ["trie"] },
        { id: "f2", q: "Fill the gap so the words come out in alphabetical order.", src: C`var top = new Node();
foreach (string w in new[] { "b", "ba", "a" })
{
    Node at = top;
    foreach (char c in w) { if (!at.Next.ContainsKey(c)) at.Next[c] = new Node(); at = at.Next[c]; }
    at.IsWord = true;
}
Show(top, "");
Console.WriteLine();

static void Show(Node at, string soFar)
{
    if (at.IsWord) Console.Write(soFar + " ");
    foreach (var (c, next) in at.Next) Show(next, @@);
}

class Node { public SortedDictionary<char, Node> Next = new(); public bool IsWord; }`, out: "a b ba", answer: "soFar + c", concepts: ["trie-collect"] }
      ],
      bug: [
        { id: "b1", q: "It should count the words that begin with `st`: 2.", src: C`var top = new Node();
foreach (string w in new[] { "star", "stop", "sun" })
{
    Node at = top;
    foreach (char c in w)
    {
        if (!at.Next.ContainsKey(c)) { at.Next[c] = new Node(); at.Next[c].Count++; }
        at = at.Next[c];
    }
}
Console.WriteLine(top.Next['s'].Next['t'].Count);

class Node { public Dictionary<char, Node> Next = new(); public int Count; }`, out: "2", fixedText: "prints 2", why: "The count goes up only when a node is new. Every word that passes must be counted: move on first, then at.Count++ outside the if.", concepts: ["trie-counts"] },
        { id: "b2", q: "It should print the longest rule that fits BK9: BK.", src: C`string text = "BK9";
var rules = new HashSet<string> { "B", "BK", "BK7" };
string best = "none";
for (int i = 1; i <= text.Length; i++)
{
    if (!rules.Contains(text[..i])) continue;
    best = text[..i];
    break;
}
Console.WriteLine(best);`, out: "BK", fixedText: "prints BK", why: "It stops at the first rule that fits, which is the shortest. Go on, and let each longer match replace the last.", concepts: ["trie-longest"] }
      ]
    },
    flashcards: [
      ["What is a trie?", "A tree of letters: each step down is one letter, so a word is a path from the top and shared beginnings share nodes."],
      ["Why does a trie's node need an end-of-word mark?", "To tell a stored word from the mere beginning of a longer one, such as car inside card."],
      ["What does it cost to look up a word of L letters in a trie of n words?", "O(L). The number of words does not matter."],
      ["Why can a HashSet not answer \"which words begin with ca\"?", "A hash of the whole word says nothing about how the word begins."],
      ["How do you answer \"how many words begin so?\" without walking below the node?", "Count at every node each word passes through while adding it."],
      ["How do you list a trie's words in alphabetical order?", "Visit the children in letter order, and report a node's own word before going below it."],
      ["How do you find the longest stored beginning of a text?", "Follow the text down and remember the last marked node you passed."],
      ["An array of 26 children or a dictionary: what is the trade?", "The array steps fastest but wastes slots and fits only a to z; the dictionary takes any character."],
      ["The words never change. What often beats a trie for \"begins with\"?", "A sorted array with binary search: words that begin alike sit side by side, with far less memory."]
    ],
    quiz: [
      { q: "A trie holds `sand` and `sang`. How many nodes lie below the top?", opts: ["8", "7", "5", "4"], ans: 2, why: "s, a and n are shared; d and g are two more. That makes five." },
      { q: "You typed four letters. A trie of a million words is asked if any word begins so. How many steps?", opts: ["at most 4", "about 20", "about 1,000", "a million"], ans: 0, why: "One step a letter, or fewer if a letter is missing on the way." },
      { q: "`Find(\"in\")` reaches a node whose IsWord is false. What do you know?", opts: ["`in` was stored, then taken out", "nothing stored begins with `in`", "the trie was built in the wrong order", "a longer word begins with `in`"], ans: 3, why: "The node exists because a word passed through it, but no word ended there." },
      { q: "A fixed list of 100,000 place names is searched by its first letters. Memory is tight. Which fits?", opts: ["a trie with an array of 26 a node", "a sorted array and binary search", "a HashSet holding every name", "a queue of names, oldest first"], ans: 1, why: "A sorted array needs no nodes, and names that begin alike sit together." },
      { q: "Which question suits a trie LEAST?", opts: ["which rule matches the most of this code?", "which words fit the pattern c.t?", "which words end in ing?", "how many words begin with un?"], ans: 2, why: "The path starts at the first letter, so an ending is spread over every branch. (A trie of reversed words would do it.)" }
    ]
  });
  /* words and beginnings, typed in or made from a seed */
  var WORDS = C`
/* the first line is the words, the second the beginnings;
   or: made WORDS QUESTIONS SEED */
static (string[] Words, string[] Typed) Read()
{
    string[] first = (Console.ReadLine() ?? "").Split(' ');
    if (first[0] != "made") return (first, (Console.ReadLine() ?? "").Split(' '));
    int n = int.Parse(first[1]), q = int.Parse(first[2]), seed = int.Parse(first[3]);
    return (Made(n, seed, 0, 26 * 26 * 26 * 26 - 1).Select(x => Spell(x, 4)).ToArray(),
            Made(q, seed + 1, 0, 26 * 26 - 1).Select(x => Spell(x, 2)).ToArray());
}

static string Spell(int number, int length)
{
    string s = "";
    for (int i = 0; i < length; i++, number /= 26) s = (char)('a' + number % 26) + s;
    return s;
}
` + GEN;
  K.add({ tasks: {
    "D3.3-count": { lesson: "D3.3", title: "How many begin so?", tier: "core", minutes: 25, concepts: ["trie-counts", "trie"],
      statement: ["The starter reads `words` and `typed`, a list of beginnings. For each beginning, add to `answers` how many of the words begin with it. A word given twice counts twice.", "**The budget.** Add 1 to `steps` for each letter you follow, going in and asking. `Report` prints up to five answers, their sum, and whether `steps` stayed within the number of letters you were given. A hidden case has 6,000 words and 6,000 questions, too many for a look at every word each time."],
      starter: C`var (words, typed) = Read();
long steps = 0;
var answers = new List<int>();

// your code here

Report();

void Report()
{
    foreach (int a in answers.Take(5)) Console.WriteLine(a);
    Console.WriteLine($"sum {answers.Sum()}");
    Console.WriteLine(steps <= words.Sum(w => w.Length) + typed.Sum(t => t.Length) ? "within budget" : $"over budget: {steps} steps");
}
` + WORDS,
      examples: [{ stdin: "car card care cat do dog\nca car dot d", out: "4\n3\n0\n2\nsum 9\nwithin budget" }],
      hidden: [{ stdin: "tea tea ten\ntea t x", out: "2\n3\n0\nsum 5\nwithin budget" }, { stdin: "made 6000 6000 31", out: "7\n9\n9\n10\n9\nsum 53192\nwithin budget" }],
      rules: [uses(/class\s+\w+/, "Write a Node class for the trie.", "node"), noUse(/StartsWith|IndexOf|GroupBy|\[\s*\.\.\s*\w+\s*\]/, "Follow letters from node to node: no StartsWith and no cutting up of words.")],
      hints: ["class Node { public Dictionary<char, Node> Next = new(); public int Count; } goes at the very end of the file.", "Adding: at = top; for each letter: steps++; make the child if it is missing; move to it; at.Count++.", "Asking: follow the letters, steps++ for each. If one is missing the answer is 0; otherwise it is at.Count."],
      answer: C`var (words, typed) = Read();
long steps = 0;
var answers = new List<int>();

var top = new Node();
foreach (string word in words)
{
    Node at = top;
    foreach (char c in word)
    {
        steps++;
        if (!at.Next.TryGetValue(c, out Node? next)) at.Next[c] = next = new Node();
        at = next;
        at.Count++;
    }
}
foreach (string t in typed)
{
    Node? at = top;
    foreach (char c in t)
    {
        steps++;
        if ((at = at.Next.GetValueOrDefault(c)) == null) break;
    }
    answers.Add(at?.Count ?? 0);
}

Report();

void Report()
{
    foreach (int a in answers.Take(5)) Console.WriteLine(a);
    Console.WriteLine($"sum {answers.Sum()}");
    Console.WriteLine(steps <= words.Sum(w => w.Length) + typed.Sum(t => t.Length) ? "within budget" : $"over budget: {steps} steps");
}
` + WORDS + C`
class Node
{
    public Dictionary<char, Node> Next = new();
    public int Count;
}` },
    "D3.3-finish": { lesson: "D3.3", title: "Finish the word", tier: "core", minutes: 25, concepts: ["trie", "trie-collect"],
      statement: ["The first line holds words in lower case, separated by spaces. Each line after it is what somebody has typed. For each, print the first **three** stored words that begin so, in alphabetical order, separated by spaces, or `nothing`.", "The typed word itself counts when it is stored. A word given twice is offered once. Keep the words in a trie, and stop collecting when you have three."],
      starter: C`string[] words = (Console.ReadLine() ?? "").Split(' ');
while (Console.ReadLine() is string typed && typed != "")
{
}
`,
      examples: [{ stdin: "quiz quiet quick quilt queen tea\nqui\nque\nteas", out: "quick quiet quilt\nqueen\nnothing" }],
      hidden: [{ stdin: "card car care car cart cat\ncar\nca\nc", out: "car card care\ncar card care\ncar card care" }, { stdin: "a ab b\nb\na\nba", out: "b\na ab\nnothing" }],
      rules: [uses(/class\s+\w+/, "Write a Node class for the trie.", "node"), noUse(/StartsWith|\.Order(By)?\s*\(|\.Sort\s*\(|SortedSet/, "Let the trie do it: no StartsWith and no sorting of words.")],
      hints: ["Keep the children in a SortedDictionary<char, Node>, so that foreach hands them out in letter order.", "Walk down the typed letters first. A missing letter means nothing.", "Collect(Node at, string soFar, List<string> found): return at once when found.Count == 3; add soFar if IsWord; then go into each child with soFar + letter."],
      answer: C`string[] words = (Console.ReadLine() ?? "").Split(' ');
var top = new Node();
foreach (string word in words)
{
    Node at = top;
    foreach (char c in word)
    {
        if (!at.Next.ContainsKey(c)) at.Next[c] = new Node();
        at = at.Next[c];
    }
    at.IsWord = true;
}
while (Console.ReadLine() is string typed && typed != "")
{
    var found = new List<string>();
    Node? at = top;
    foreach (char c in typed)
        if (!at.Next.TryGetValue(c, out at)) break;
    if (at != null) Collect(at, typed, found);
    Console.WriteLine(found.Count == 0 ? "nothing" : string.Join(" ", found));
}

static void Collect(Node at, string soFar, List<string> found)
{
    if (found.Count == 3) return;
    if (at.IsWord) found.Add(soFar);
    foreach (var (letter, next) in at.Next) Collect(next, soFar + letter, found);
}

class Node
{
    public SortedDictionary<char, Node> Next { get; } = new();
    public bool IsWord { get; set; }
}` },
    "D3.3-calls": { lesson: "D3.3", title: "The price of a call", tier: "core", minutes: 25, concepts: ["trie-longest"],
      statement: ["A phone company charges by the way a number begins, and the **longest** code that fits decides. Read lines `CODE PENCE` (pence a minute, a whole number) until a line that says `calls`. Then each line is `NUMBER MINUTES`.", "Print the cost of each call in pence, or `no code` when nothing fits. A code given twice takes the later price. All codes and prices here are made up."],
      starter: C`while (Console.ReadLine() is string line && line != "calls")
{
    string[] p = line.Split(' ');
}
while (Console.ReadLine() is string call && call != "")
{
    string[] p = call.Split(' ');
}
`,
      examples: [{ stdin: "7 10\n79 4\n7911 0\ncalls\n790055 3\n791100 60\n740000 2\n555 1", out: "12\n0\n20\nno code" }],
      hidden: [{ stdin: "12 5\n1234 9\ncalls\n12 2\n1235 2\n1234567 2\n1 2", out: "10\n10\n18\nno code" }, { stdin: "8 3\n8 6\ncalls\n88 5", out: "30" }],
      rules: [uses(/class\s+\w+/, "Write a Node class for the trie.", "node"), noUse(/StartsWith|OrderBy|\[\s*\.\.\s*\w+\s*\]|Substring/, "Follow the digits down the trie: no StartsWith and no cutting up of numbers.")],
      hints: ["Give Node an int? Pence: null means that no code ends here. A price of 0 is a real price.", "For a call, keep int? best = null. Follow the digits; after each step, if at.Pence != null, best = at.Pence. Stop when a digit is missing.", "best == null ? \"no code\" : (best * minutes).ToString()"],
      answer: C`var top = new Node();
while (Console.ReadLine() is string line && line != "calls")
{
    string[] p = line.Split(' ');
    Node at = top;
    foreach (char c in p[0])
    {
        if (!at.Next.ContainsKey(c)) at.Next[c] = new Node();
        at = at.Next[c];
    }
    at.Pence = int.Parse(p[1]);
}
while (Console.ReadLine() is string call && call != "")
{
    string[] p = call.Split(' ');
    int minutes = int.Parse(p[1]);
    int? best = null;
    Node at = top;
    foreach (char c in p[0])
    {
        if (!at.Next.TryGetValue(c, out Node? next)) break;
        at = next;
        if (at.Pence != null) best = at.Pence;
    }
    Console.WriteLine(best == null ? "no code" : (best * minutes).ToString());
}

class Node
{
    public Dictionary<char, Node> Next { get; } = new();
    public int? Pence { get; set; }
}` },
    "D3.3-nickname": { lesson: "D3.3", title: "The shortest nickname", tier: "stretch", minutes: 30, concepts: ["trie-counts"],
      statement: ["Every name on the line is different. For each, in the order given, print `NAME NICKNAME`: the shortest beginning of the name that **no other** name on the line shares. If even the whole name begins another one, print `NAME -`.", "Last, print `saved S of T letters`: T is the letters in all the names, and S is how many you save by writing nicknames. A name with `-` saves nothing. Build one trie and walk each name once more; do not compare names with each other."],
      starter: C`string[] names = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
`,
      examples: [{ stdin: "mina milo tom", out: "mina min\nmilo mil\ntom t\nsaved 4 of 11 letters" }],
      hidden: [{ stdin: "sam samir ada", out: "sam -\nsamir sami\nada a\nsaved 3 of 11 letters" }, { stdin: "zoe", out: "zoe z\nsaved 2 of 3 letters" }, { stdin: "abcd abce abdd", out: "abcd abcd\nabce abce\nabdd abd\nsaved 1 of 12 letters" }],
      rules: [uses(/class\s+\w+/, "Write a Node class for the trie.", "node"), noUse(/StartsWith|names\s*\.\s*(Count|Any|All|Where)\s*\(/, "Ask the trie, not the other names.")],
      hints: ["Count at every node how many names pass through it.", "Walk a name again: the first node with a count of 1 is one that only this name reaches. The letters so far are the nickname.", "If the walk ends and no count was 1, another name goes on from here: print -."],
      answer: C`string[] names = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
var top = new Node();
foreach (string name in names)
{
    Node at = top;
    foreach (char c in name)
    {
        if (!at.Next.ContainsKey(c)) at.Next[c] = new Node();
        at = at.Next[c];
        at.Count++;
    }
}
int saved = 0;
foreach (string name in names)
{
    Node at = top;
    int length = 0;
    bool alone = false;
    foreach (char c in name)
    {
        at = at.Next[c];
        length++;
        if (at.Count == 1) { alone = true; break; }
    }
    Console.WriteLine($"{name} {(alone ? name[..length] : "-")}");
    if (alone) saved += name.Length - length;
}
Console.WriteLine($"saved {saved} of {names.Sum(n => n.Length)} letters");

class Node
{
    public Dictionary<char, Node> Next { get; } = new();
    public int Count { get; set; }
}` }
  }, cards: (function () {
    var SETS = [["car", "card", "cow", "do"], ["pin", "pine", "pit", "so"], ["ten", "tent", "tea", "to"], ["bar", "barn", "bat", "by"], ["win", "wind", "wig", "we"], ["map", "maps", "mat", "my"]];
    var NODE = "class Node\n{\n    public SortedDictionary<char, Node> Next = new();\n    public bool IsWord;\n    public int Count;\n}";
    var BUILD = "var top = new Node();\nforeach (string word in (Console.ReadLine() ?? \"\").Split(' '))\n{\n    Node at = top;\n    foreach (char c in word)\n    {\n        if (!at.Next.ContainsKey(c)) at.Next[c] = new Node();\n        at = at.Next[c];\n        at.Count++;\n    }\n    at.IsWord = true;\n}\n";
    var rule = { id: "walk", test: function (s) { return !/StartsWith|Substring/.test(s); }, msg: "Follow the letters from node to node." };
    return {
      "uD33-trie": { title: "Word, beginning or nothing", lesson: "D3.3", concepts: ["trie"], kind: "predict",
        vary: function (r, n) {
          var w = pick(r, SETS), a = pick(r, [w[0].slice(0, 2), w[1], w[0]]), b = pick(r, [w[3], w[2].slice(0, 1), w[1].slice(0, 3)]), c = pick(r, [w[2] + "s", w[3].slice(0, 1) + "z", w[2]]);
          return { prompt: "What does this print?", label: "a trie of " + w.join(", "), params: [],
            src: "var top = new Node();\nforeach (string word in new[] { " + w.map(function (x) { return "\"" + x + "\""; }).join(", ") + " })\n{\n    Node at = top;\n    foreach (char c in word)\n    {\n        if (!at.Next.ContainsKey(c)) at.Next[c] = new Node();\n        at = at.Next[c];\n    }\n    at.IsWord = true;\n}\nforeach (string text in new[] { \"" + a + "\", \"" + b + "\", \"" + c + "\" })\n{\n    Node? at = top;\n    foreach (char ch in text) at = at?.Next.GetValueOrDefault(ch);\n    Console.Write(at == null ? \"nothing \" : at.IsWord ? \"word \" : \"beginning \");\n}\nConsole.WriteLine();\n\nclass Node { public Dictionary<char, Node> Next = new(); public bool IsWord; }",
            hint: "Can you follow the letters? If so, did a stored word end exactly there?" };
        } },
      "uD33-counts": { title: "How many pass here?", lesson: "D3.3", concepts: ["trie-counts"], kind: "write",
        vary: function (r, n) {
          var w = pick(r, SETS), v = pick(r, SETS), name = pick(r, ["HowMany", "Starting", "CountFrom"]), none = n % 2 === 0 ? 0 : -1;
          var f = function (ws, t) { var c = ws.filter(function (x) { return x.indexOf(t) === 0; }).length; return c || none; };
          var tail = "Console.WriteLine(" + name + "(top, Console.ReadLine() ?? \"\"));\n";
          var out = function (ws, t) { return { stdin: ws.join(" ") + "\n" + t, out: String(f(ws, t)) }; };
          return { prompt: "The starter builds a trie whose nodes count the words that pass through them. Write `static int " + name + "(Node top, string typed)`: how many words begin with `typed`, or " + none + " when none do. `typed` has at least one letter.",
            label: name + ", " + none + " when none do", params: [name, String(none)],
            starter: BUILD + tail + "\n" + NODE,
            cases: [out(w, w[0].slice(0, 2)), out(v, v[1]), out(w, "zz"), out(v, v[0])],
            rules: [rule],
            hint: "Follow the letters with TryGetValue. The last node's Count is the answer.",
            answer: BUILD + tail + "\nstatic int " + name + "(Node top, string typed)\n{\n    Node at = top;\n    foreach (char c in typed)\n    {\n        if (!at.Next.TryGetValue(c, out Node? next)) return " + none + ";\n        at = next;\n    }\n    return at.Count;\n}\n\n" + NODE };
        } },
      "uD33-collect": { title: "In what order?", lesson: "D3.3", concepts: ["trie-collect"], kind: "predict",
        vary: function (r, n) {
          var w = pick(r, SETS).slice(), after = n % 2 === 0;
          w.push(w.splice(r(3), 1)[0]);
          return { prompt: "What does this print?", label: (after ? "own word after its branches" : "own word before its branches") + ": " + w.join(", "), params: [],
            src: "var top = new Node();\nforeach (string word in new[] { " + w.map(function (x) { return "\"" + x + "\""; }).join(", ") + " })\n{\n    Node at = top;\n    foreach (char c in word)\n    {\n        if (!at.Next.ContainsKey(c)) at.Next[c] = new Node();\n        at = at.Next[c];\n    }\n    at.IsWord = true;\n}\nShow(top, \"\");\nConsole.WriteLine();\n\nstatic void Show(Node at, string soFar)\n{\n" + (after ? "" : "    if (at.IsWord) Console.Write(soFar + \" \");\n") + "    foreach (var (c, next) in at.Next) Show(next, soFar + c);\n" + (after ? "    if (at.IsWord) Console.Write(soFar + \" \");\n" : "") + "}\n\nclass Node { public SortedDictionary<char, Node> Next = new(); public bool IsWord; }",
            hint: "The order they were added does not matter. Children come in letter order; then ask when a node prints its own word." };
        } },
      "uD33-longest": { title: "The longest that fits", lesson: "D3.3", concepts: ["trie-longest"], kind: "write",
        vary: function (r, n) {
          var w = pick(r, SETS), v = pick(r, SETS), len = n % 2 === 0, name = pick(r, ["Longest", "BestStart", "Known"]);
          var f = function (ws, t) { var best = ""; ws.forEach(function (x) { if (t.indexOf(x) === 0 && x.length > best.length) best = x; }); return len ? String(best.length) : best || "none"; };
          var type = len ? "int" : "string", tail = "Console.WriteLine(" + name + "(top, Console.ReadLine() ?? \"\"));\n";
          var out = function (ws, t) { return { stdin: ws.join(" ") + "\n" + t, out: f(ws, t) }; };
          return { prompt: "The starter builds a trie. Write `static " + type + " " + name + "(Node top, string text)`: " + (len ? "the **length** of the longest stored word that `text` begins with, or 0." : "the longest stored word that `text` begins with, or `none`."),
            label: name + ", as " + (len ? "a length" : "a word"), params: [name, type],
            starter: BUILD + tail + "\n" + NODE,
            cases: [out(w, w[1] + "xyz"), out(w, w[0] + "q"), out(v, v[0].slice(0, 2)), out(v, v[1])],
            rules: [rule],
            hint: "Walk down the text and note every end mark you pass. The last one noted is the longest.",
            answer: BUILD + tail + "\nstatic " + type + " " + name + "(Node top, string text)\n{\n    Node at = top;\n    int best = 0;\n    for (int i = 0; i < text.Length; i++)\n    {\n        if (!at.Next.TryGetValue(text[i], out Node? next)) break;\n        at = next;\n        if (at.IsWord) best = i + 1;\n    }\n    return " + (len ? "best" : "best == 0 ? \"none\" : text[..best]") + ";\n}\n\n" + NODE };
        } }
    };
  })() });

  /* ================================================================
     D3.4 Union-find
     ================================================================ */
  K.add({ concepts: {
    "disjoint-sets": { name: "Groups by their root", lesson: "D3.4", about: "a parent array, Find and Union" },
    "union-by-size": { name: "Join the small under the big", lesson: "D3.4", about: "keeps every tree at most log2 n deep" },
    "path-compression": { name: "Shorten the path as you climb", lesson: "D3.4", about: "each Find leaves the next one less to do" },
    "spare-links": { name: "The link that closes a loop", lesson: "D3.4", about: "a join inside one group adds nothing" }
  } });
  lesson("D3.4", {
    aqa: "4.2.4.1",
    notes: [
      page("The problem it solves"),
      { ul: [
        "Cables are laid between computers, one at a time. After any cable you may be asked: **can these two reach each other yet?**",
        "Breadth-first search (12.12) answers it once. But each new cable means searching again, because the last answer may be out of date.",
        "You do not need the **route**, only whether there is one. Asking for less should cost less."
      ] },
      run("search", "a search after every cable: computers visited", C`foreach (int n in new[] { 100, 200, 400 })
{
    var next = new List<int>[n];
    for (int i = 0; i < n; i++) next[i] = new List<int>();
    long visited = 0;
    for (int i = 0; i + 1 < n; i++)
    {
        next[i].Add(i + 1);                        // the new cable
        next[i + 1].Add(i);
        var seen = new bool[n];                    // is 0 joined to i + 1 now?
        var queue = new Queue<int>();
        queue.Enqueue(0);
        seen[0] = true;
        while (queue.TryDequeue(out int at))
        {
            visited++;
            foreach (int to in next[at])
                if (!seen[to]) { seen[to] = true; queue.Enqueue(to); }
        }
    }
    Console.WriteLine($"{n} computers: {visited,6:N0} visits");
}`),
      { ul: [ "Twice the computers, four times the visits: O(n²). **Union-find** brings each question down to a step or two." ] },
      page("Core idea"),
      { ul: [
        "Every group picks one member to stand for it, its **root**. Two members are together exactly when they have the **same root**.",
        "Each member keeps one number: its **parent**, a step nearer the root. A root is its own parent.",
        "**Find** climbs from a member to its root. **Union** finds both roots and hangs one under the other.",
        "The books call it a **disjoint-set** structure: *disjoint* means that no member is in two groups."
      ] },
      { fig: { items: [{ tree: ["0", "1", ["2", "3", "6", "7"], "8"], at: [0, 0], dx: 54, dy: 56 }, { tree: ["4", "5"], at: [290, 0], dx: 54, dy: 56 }], cap: "Two groups. 3 climbs to 2 and then to 0; 1 climbs to 0. Same root, so 1 and 3 are together. 5 has root 4, so it is not with them." } },
      run("core", "one array is the whole structure", C`int[] parent = { 0, 1, 2, 3, 4, 5 };                 // six members, each its own root
foreach (var (a, b) in new[] { (0, 1), (2, 3), (1, 3), (0, 2), (4, 5) })
{
    bool joined = Union(a, b);
    Console.WriteLine($"{a}-{b} {(joined ? "joined " : "already")} parents {string.Join(" ", parent)}");
}
Console.WriteLine($"3 and 0 together: {Find(3) == Find(0)}");
Console.WriteLine($"3 and 4 together: {Find(3) == Find(4)}");

int Find(int x)
{
    while (parent[x] != x) x = parent[x];
    return x;
}

bool Union(int a, int b)
{
    int rootA = Find(a), rootB = Find(b);
    if (rootA == rootB) return false;                // nothing to do
    parent[rootB] = rootA;
    return true;
}`),
      { ul: [
        "`1-3` did not touch 1 or 3. It hung 3's root, 2, under 1's root, 0. That one change moved the whole of 2's group.",
        "`Union` answers whether it changed anything. You will use that answer often."
      ] },
      page("Rules"),
      { table: { head: ["Rule", "Why"], rows: [
        ["start with `parent[i] = i`", "everybody is alone, so everybody is a root"],
        ["compare **roots**, never parents", "two members of one group can have different parents"],
        ["join **roots**, never members", "moving a member leaves the rest of its group behind"],
        ["groups left = members − joins that answered true", "each real join turns two groups into one"],
        ["there is no way to split a group", "the array has forgotten which join did what"]
      ] } },
      { h: "Keep the trees low" },
      run("depth", "the same joins, three ways: the climb from each member to its root", C`const int n = 512;
foreach (string way in new[] { "any order", "by size", "halving" })
{
    int[] parent = Enumerable.Range(0, n).ToArray(), size = Enumerable.Repeat(1, n).ToArray();
    int steps = 0;
    for (int i = 1; i < n; i++) Union(i, 0);
    int longest = 0, total = 0;
    for (int i = 0; i < n; i++)
    {
        steps = 0;
        Find(i);
        longest = Math.Max(longest, steps);
        total += steps;
    }
    Console.WriteLine($"{way,-9}: longest climb {longest,3}, all of them {total,6}");

    int Find(int x)
    {
        while (parent[x] != x)
        {
            if (way == "halving") parent[x] = parent[parent[x]];
            x = parent[x];
            steps++;
        }
        return x;
    }
    void Union(int a, int b)
    {
        a = Find(a);
        b = Find(b);
        if (a == b) return;
        if (way == "by size" && size[a] < size[b]) (a, b) = (b, a);
        parent[b] = a;
        size[a] += size[b];
    }
}`),
      { ul: [
        "Joined carelessly, 512 members made one long chain. A climb is then as slow as a walk along a list.",
        "**Union by size**: hang the **smaller** group under the root of the bigger. `size` is only kept up to date at the roots.",
        "**Halving** the path as you climb (*Under the hood*) repairs a bad chain while you use it. Either rule helps, and they are used together: n operations then cost so close to O(n) that you may count a `Find` as a few steps."
      ] },
      page("Variations"),
      { h: "How many groups, and how big?" },
      run("sizes", "count down on each real join; ask the root for the size", C`var groups = new UnionFind(8);
foreach (var (a, b) in new[] { (0, 1), (1, 2), (2, 0), (5, 6), (4, 6), (6, 0) }) groups.Union(a, b);
Console.WriteLine($"{groups.Count} groups; 4 is in one of {groups.SizeOf(4)}, 7 in one of {groups.SizeOf(7)}");

class UnionFind
{
    private readonly int[] parent, size;
    public int Count { get; private set; }

    public UnionFind(int n)
    {
        parent = Enumerable.Range(0, n).ToArray();
        size = Enumerable.Repeat(1, n).ToArray();
        Count = n;
    }

    public int Find(int x)
    {
        while (parent[x] != x) x = parent[x] = parent[parent[x]];
        return x;
    }

    public bool Union(int a, int b)
    {
        a = Find(a);
        b = Find(b);
        if (a == b) return false;
        if (size[a] < size[b]) (a, b) = (b, a);
        parent[b] = a;
        size[a] += size[b];
        Count--;
        return true;
    }

    public int SizeOf(int x) => size[Find(x)];
}`),
      { ul: [ "This is the class to keep. Everything below uses it, or its two methods." ] },
      { h: "The cable that closes a loop" },
      run("loop", "Union answers false: the two ends were together already", C`int[] parent = Enumerable.Range(0, 5).ToArray();
foreach (var (a, b) in new[] { (0, 1), (1, 2), (3, 4), (2, 0), (2, 3), (4, 1) })
    if (!Union(a, b)) Console.WriteLine($"{a}-{b} closes a loop");

int Find(int x)
{
    while (parent[x] != x) x = parent[x];
    return x;
}
bool Union(int a, int b)
{
    a = Find(a);
    b = Find(b);
    parent[b] = a;
    return a != b;
}`),
      { ul: [
        "A link inside one group connects nothing new, so there are now two ways round. Kruskal's algorithm (D3.7) refuses exactly these links.",
        "A graph with n vertices that is connected and has no loop has n − 1 edges: a **tree** (AQA 4.2.5)."
      ] },
      { h: "Names in place of numbers" },
      run("names", "a dictionary holds the parents", C`var parent = new Dictionary<string, string>();
foreach (var (a, b) in new[] { ("Mina", "Tom"), ("Ade", "Kai"), ("Tom", "Zoe") }) parent[Find(b)] = Find(a);

foreach (var group in parent.Keys.ToList().GroupBy(Find))
    Console.WriteLine(string.Join(", ", group.Order()));

string Find(string x)
{
    parent.TryAdd(x, x);                       // a new name begins alone
    while (parent[x] != x) x = parent[x];
    return x;
}`),
      { h: "Land rising from the sea" },
      run("islands", "after each new square of land, how many islands?", C`const int rows = 3, cols = 4;
int[] parent = Enumerable.Range(0, rows * cols).ToArray();
var land = new bool[rows * cols];
int islands = 0;
foreach (var (r, c) in new[] { (0, 0), (0, 2), (2, 3), (0, 1), (1, 3), (1, 2) })
{
    int here = r * cols + c;                                  // number the squares row by row
    land[here] = true;
    islands++;                                                // an island of its own, at first
    foreach (var (nr, nc) in new[] { (r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1) })
    {
        if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
        int there = nr * cols + nc;
        if (!land[there] || Find(there) == Find(here)) continue;
        parent[Find(there)] = Find(here);
        islands--;
    }
    Console.WriteLine($"({r},{c}): {islands}");
}

int Find(int x)
{
    while (parent[x] != x) x = parent[x];
    return x;
}`),
      { ul: [ "12.12 counted the islands of a finished map with a search. Here the map **changes**, and each square costs only its four neighbours." ] },
      page("Under the hood"),
      { h: "Shorten the path as you climb" },
      run("halve", "each member on the way is hung from its grandparent", C`int[] parent = { 0, 0, 1, 2, 3, 4, 5, 6 };
for (int again = 1; again <= 3; again++)
{
    int steps = 0, x = 7;
    while (parent[x] != x)
    {
        parent[x] = parent[parent[x]];
        x = parent[x];
        steps++;
    }
    Console.WriteLine($"{steps} steps, then {string.Join(" ", parent)}");
}`),
      { ul: [
        "One extra assignment, and the path is half as long next time. It is called **path halving**, a kind of **path compression**.",
        "It never changes which group anybody is in: a grandparent has the same root.",
        "Compression can also be written as recursion that hangs everybody straight from the root. The loop needs no stack frames (12.6), so a long chain cannot overflow the stack."
      ] },
      { h: "Why the smaller group goes under" },
      run("double", "when does a member get one step deeper?", C`const int n = 64;
int[] parent = Enumerable.Range(0, n).ToArray(), size = Enumerable.Repeat(1, n).ToArray();
for (int gap = 1; gap < n; gap *= 2)
{
    for (int i = 0; i < n; i += 2 * gap) Union(i, i + gap);          // equal sizes: the worst case
    int deepest = Enumerable.Range(0, n).Max(Depth);
    Console.WriteLine($"groups of {size[Find(0)],2}: deepest {deepest}");
}

int Depth(int x) { int d = 0; while (parent[x] != x) { x = parent[x]; d++; } return d; }
int Find(int x) { while (parent[x] != x) x = parent[x]; return x; }
void Union(int a, int b)
{
    a = Find(a);
    b = Find(b);
    if (size[a] < size[b]) (a, b) = (b, a);
    parent[b] = a;
    size[a] += size[b];
}`),
      { ul: [
        "You sink one step only when your group hangs under one **at least as big**. So each step down at least **doubles** the group you are in.",
        "n members can double only log₂ n times. That is the greatest depth: 20 for a million."
      ] },
      { table: { head: ["Kept low by", "One Find, at worst", "Many, on average"], rows: [
        ["nothing", "O(n)", "O(n)"],
        ["size", "O(log n)", "O(log n)"],
        ["size and compression", "O(log n)", "almost constant: at most 4 or so for any n you could store"]
      ] } },
      { ul: [ "The exact bound is written α(n), the inverse of the Ackermann function. α grows so slowly that nobody meets a value above 4. It is **not** quite O(1), which is why the books are careful." ] },
      page("Pitfalls"),
      { h: "A Find with no answer — CS0161" },
      run("pit-return", "the loop ends at the root, and then nothing is returned", C`int[] parent = { 0, 0, 1 };
Console.WriteLine(Find(parent, 2));

static int Find(int[] parent, int x)
{
    while (parent[x] != x) x = parent[x];
}`),
      { h: "Joining the members, not the roots" },
      run("pit-members", "1 moves to 2's group and leaves 0 behind", C`int[] parent = { 0, 0, 2, 3 };          // 0 and 1 are together
parent[1] = 2;                          // meant to join both of them to 2
Console.WriteLine($"1 and 2: {Find(1) == Find(2)}");
Console.WriteLine($"0 and 2: {Find(0) == Find(2)}");

int Find(int x)
{
    while (parent[x] != x) x = parent[x];
    return x;
}`),
      { h: "An array that starts full of zeros" },
      run("pit-zeros", "everybody's parent is 0, so everybody is together", C`int[] parent = new int[5];
Console.WriteLine($"3 and 4 together: {Find(3) == Find(4)}");

int Find(int x)
{
    while (parent[x] != x) x = parent[x];
    return x;
}`),
      "Fill it first: `Enumerable.Range(0, n).ToArray()`.",
      { h: "Members numbered from 1 — IndexOutOfRangeException" },
      run("pit-range", "five computers called 1 to 5, and places 0 to 4", C`int[] parent = Enumerable.Range(0, 5).ToArray();
foreach (int computer in new[] { 1, 5 })
    Console.WriteLine($"computer {computer} has parent {parent[computer]}");`),
      "Take 1 away as you read, or make the array one longer. A spare place 0 then counts as a group of its own.",
      page("Choosing"),
      { table: { head: ["You need", "Use"], rows: [
        ["are these two connected, while links are **added**", "union-find"],
        ["the **route** between two", "BFS or Dijkstra (12.12, 12.13)"],
        ["one question about a graph that does not change", "BFS or DFS: nothing to build"],
        ["links that are **taken away**", "go through them backwards, adding (this lesson's last task)"],
        ["the cheapest way to connect everybody", "Kruskal, on top of union-find (D3.7)"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 12.12 graphs, BFS and islands; 12.6 stack frames; D3.1 asking only for what you need.",
        "**Next:** D3.7 Kruskal's minimum spanning tree is a sort and a union-find.",
        "**AQA:** 4.2.4.1 graphs and 4.2.5.1 trees (connected, no cycles) are the words it uses. The structure goes beyond the specification."
      ] },
      page("Good practice"),
      { ul: [
        "Write the class once, with both rules, and reuse it. Fifteen lines are not worth inventing again.",
        "Let `Union` return a `bool`: \"did that change anything?\" counts groups and finds loops.",
        "Keep `Find`'s habit of moving members to yourself: callers should not notice that asking changes the array.",
        "For names, turn each into a number once, or use a dictionary of parents for small data."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Who can reach whom?*, *Keep it low*, *Spare cables* and *Cut one at a time*." ] },
      page("Quick reference"),
      run("qr", "both rules, in full", C`int[] parent = Enumerable.Range(0, 6).ToArray(), size = Enumerable.Repeat(1, 6).ToArray();
Console.WriteLine($"{Union(0, 1)} {Union(2, 3)} {Union(1, 2)} {Union(3, 0)}");
Console.WriteLine($"0 with 3: {Find(0) == Find(3)}, 0 with 5: {Find(0) == Find(5)}, size {size[Find(0)]}");

int Find(int x)
{
    while (parent[x] != x) x = parent[x] = parent[parent[x]];
    return x;
}
bool Union(int a, int b)
{
    a = Find(a);
    b = Find(b);
    if (a == b) return false;
    if (size[a] < size[b]) (a, b) = (b, a);
    parent[b] = a;
    size[a] += size[b];
    return true;
}`),
      { ul: [
        "Same root = same group. A root is its own parent.",
        "Union joins **roots**: the smaller under the bigger.",
        "Find halves the path: `parent[x] = parent[parent[x]]`.",
        "Union answers false when the link closes a loop.",
        "Groups = members − joins that answered true. No splitting."
      ] },
      { table: { head: ["Error", "Means", "Page"], rows: [
        ["CS0161", "`Find` can end without returning the root", "Pitfalls"],
        ["IndexOutOfRangeException", "members numbered from 1 in an array from 0", "Pitfalls"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`int[] parent = { 1, 4, 2, 2, 4, 3 };
Console.WriteLine($"{Find(0)} {Find(5)} {Find(0) == Find(5)}");

int Find(int x) { while (parent[x] != x) x = parent[x]; return x; }`, why: "0 climbs to 1 and then 4. 5 climbs to 3 and then 2. The roots differ.", concepts: ["disjoint-sets"] },
        { id: "p2", src: C`int[] parent = { 0, 0, 1, 2, 3 };
int x = 4;
while (parent[x] != x)
{
    parent[x] = parent[parent[x]];
    x = parent[x];
}
Console.WriteLine(string.Join(" ", parent));`, why: "4 is hung from its grandparent 2, and the climb goes on from 2, which is hung from 0. 3 and 1 were stepped over.", concepts: ["path-compression"] },
        { id: "p3", src: C`int[] parent = { 0, 1, 2, 3, 4 }, size = { 1, 1, 1, 1, 1 };
foreach (var (a, b) in new[] { (0, 1), (2, 0), (3, 4), (4, 1) }) Union(a, b);
Console.WriteLine($"{string.Join(" ", parent)} | size {size[0]}");

int Find(int x) { while (parent[x] != x) x = parent[x]; return x; }
void Union(int a, int b)
{
    a = Find(a); b = Find(b);
    if (a == b) return;
    if (size[a] < size[b]) (a, b) = (b, a);
    parent[b] = a;
    size[a] += size[b];
}`, why: "2 is alone, so it goes under 0. The pair led by 3 is smaller than the three led by 0, so 3 goes under 0; 4 keeps its parent, 3.", concepts: ["union-by-size"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so the smaller group is hung under the bigger one.", src: C`int[] parent = { 0, 0, 0, 3, 3 }, size = { 3, 1, 1, 2, 1 };
int a = 3, b = 0;                       // the two roots
if (size[a] @@ size[b]) (a, b) = (b, a);
parent[b] = a;
size[a] += size[b];
Console.WriteLine($"{string.Join(" ", parent)}, size {size[a]}");`, out: "0 0 0 0 3, size 5", answer: "<", concepts: ["union-by-size"] },
        { id: "f2", q: "Count the spare cables. Fill the gap with the test for two ends that are together already.", src: C`int[] parent = { 0, 1, 2, 3 };
int spare = 0;
foreach (var (a, b) in new[] { (0, 1), (1, 2), (0, 2), (2, 3), (3, 1) })
{
    int x = Find(a), y = Find(b);
    if (@@) spare++;
    parent[y] = x;
}
Console.WriteLine(spare);

int Find(int x) { while (parent[x] != x) x = parent[x]; return x; }`, out: "2", answer: "x == y", concepts: ["spare-links"] }
      ],
      bug: [
        { id: "b1", q: "0, 1, 2 and 3 are joined in a line, so 0 and 3 are together: it should print True.", src: C`int[] parent = { 0, 1, 2, 3 };
foreach (var (a, b) in new[] { (1, 0), (2, 1), (3, 2) }) parent[Find(b)] = Find(a);
Console.WriteLine(parent[0] == parent[3]);

int Find(int x) { while (parent[x] != x) x = parent[x]; return x; }`, out: "True", fixedText: "prints True", why: "It compares parents. 0's parent is 1 and 3 is its own. Only the roots tell: Find(0) == Find(3).", concepts: ["disjoint-sets"] },
        { id: "b2", q: "It should print the number of groups left: 2.", src: C`int[] parent = { 0, 1, 2, 3 };
int groups = 4;
foreach (var (a, b) in new[] { (0, 1), (1, 2), (2, 0) })
{
    parent[Find(b)] = Find(a);
    groups--;
}
Console.WriteLine(groups);

int Find(int x) { while (parent[x] != x) x = parent[x]; return x; }`, out: "2", fixedText: "prints 2", why: "2-0 joins nothing: both ends are together already. Take one away only when the roots differ.", concepts: ["spare-links", "disjoint-sets"] }
      ]
    },
    flashcards: [
      ["What question does union-find answer?", "Are these two in the same group, while groups are being joined? It gives no route."],
      ["When are two members in the same group?", "When Find gives the same root for both. Different parents do not matter."],
      ["What does Union(a, b) change?", "One place in the array: the parent of one ROOT becomes the other root."],
      ["How must the parent array start?", "parent[i] = i: everybody is alone, and each is its own root."],
      ["What is union by size?", "Hang the smaller group's root under the bigger group's root."],
      ["Why does union by size keep trees at most log₂ n deep?", "A member sinks a step only when its group at least doubles, and n allows only log₂ n doublings."],
      ["What does path halving do during Find?", "Hangs each member it stops at from its grandparent, so the path is about half as long next time."],
      ["What does it mean when Union finds one root for both ends?", "They were together already: the new link closes a loop and is spare."],
      ["How do you count groups without looking at the array again?", "Start with n and take one away for each join that changed something."],
      ["Union-find cannot split a group. How can you handle links being cut?", "Work through the cuts backwards, so that each cut becomes a join."]
    ],
    quiz: [
      { q: "parent is 0 0 1 3 3. How many groups are there?", opts: ["2", "3", "4", "5"], ans: 0, why: "Only 0 and 3 are their own parents, so there are two roots." },
      { q: "With union by size alone, how deep can a tree of 1,000 members be?", opts: ["at most 1", "at most 9", "at most 100", "at most 999"], ans: 1, why: "Each step down doubles the group: 2⁹ = 512 fits in 1,000 and 2¹⁰ = 1,024 does not." },
      { q: "Which job is union-find the WRONG tool for?", opts: ["counting groups of friends as pairs meet", "spotting the cable that makes a loop", "finding the shortest way between two towns", "joining squares of land into islands"], ans: 2, why: "It knows only whether two members are together. A route needs a search." },
      { q: "Ten members, and nine calls of Union, one of which answered false. How many groups?", opts: ["9", "0", "1", "2"], ans: 3, why: "Eight joins changed something: 10 − 8 = 2." },
      { q: "Find with path halving changes the parent array. Why is that safe?", opts: ["the groups are worked out again later", "every member keeps the same root", "it only runs when a group is full", "the sizes are put right by the next Find"], ans: 1, why: "A grandparent lies on the same path, so climbing from it ends at the same root." }
    ]
  });
  K.add({ tasks: {
    "D3.4-reach": { lesson: "D3.4", title: "Who can reach whom?", tier: "core", minutes: 25, concepts: ["disjoint-sets"],
      statement: ["The first line is the number of computers, numbered from **1**. Then come commands. `join A B` lays a cable and prints nothing. `ask A B` prints `yes` or `no`. `groups` prints how many separate groups there are. `size A` prints how many computers are in A's group, A included.", "Use union-find. A cable may be laid twice, or run from a computer to itself."],
      starter: C`int n = int.Parse(Console.ReadLine() ?? "0");
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
}
`,
      examples: [{ stdin: "5\njoin 1 2\njoin 4 5\nask 1 5\njoin 2 5\nask 1 4\ngroups\nsize 5", out: "no\nyes\n2\n4" }],
      hidden: [{ stdin: "3\ngroups\nsize 3\njoin 1 1\njoin 1 2\njoin 2 1\ngroups\nsize 1\nask 3 3", out: "3\n1\n2\n2\nyes" }, { stdin: "6\njoin 6 5\njoin 4 3\njoin 2 1\njoin 5 4\nsize 3\njoin 1 6\nsize 2\ngroups\nask 2 3", out: "4\n6\n1\nyes" }],
      rules: [uses(/\bFind\s*\(/, "Write a Find method that climbs to the root.", "find"), noUse(/HashSet|Queue</, "One array of parents is enough: no sets and no search.")],
      hints: ["Make the arrays n + 1 long and use the numbers as they are. Keep the number of groups in a variable that starts at n, so place 0 never counts.", "Union: find both roots; if they are the same, return; otherwise join them, add the sizes and take one from the groups.", "ask compares Find(a) with Find(b); size prints size[Find(a)]."],
      answer: C`int n = int.Parse(Console.ReadLine() ?? "0");
int[] parent = Enumerable.Range(0, n + 1).ToArray(), size = Enumerable.Repeat(1, n + 1).ToArray();
int groups = n;
while (Console.ReadLine() is string line && line != "")
{
    string[] p = line.Split(' ');
    if (p[0] == "groups") { Console.WriteLine(groups); continue; }
    int a = Find(int.Parse(p[1]));
    if (p[0] == "size") { Console.WriteLine(size[a]); continue; }
    int b = Find(int.Parse(p[2]));
    if (p[0] == "ask") { Console.WriteLine(a == b ? "yes" : "no"); continue; }
    if (a == b) continue;
    if (size[a] < size[b]) (a, b) = (b, a);
    parent[b] = a;
    size[a] += size[b];
    groups--;
}

int Find(int x)
{
    while (parent[x] != x) x = parent[x] = parent[parent[x]];
    return x;
}` },
    "D3.4-low": { lesson: "D3.4", title: "Keep it low", tier: "core", minutes: 25, concepts: ["union-by-size", "path-compression"],
      statement: ["The `UnionFind` in the starter is correct and slow. Make it fast: join by size, and shorten the path in `Find`. Keep `Steps` honest: add 1 each time `Find` moves from a member to another one.", "The starter joins n members in two bad orders, then looks everybody up three times. **The budget** is 2 steps for each `Find`. As it stands, the first order makes a chain that a hidden case cannot climb in time, and size alone is not enough for the second."],
      starter: C`int n = int.Parse(Console.ReadLine() ?? "8");

var line = new UnionFind(n);                 // each newcomer first, then the whole crowd
for (int i = 1; i < n; i++) line.Union(i, 0);
Report("one by one", line);

var pairs = new UnionFind(n);                // pairs, then pairs of pairs, and so on
for (int gap = 1; gap < n; gap *= 2)
    for (int i = 0; i + gap < n; i += 2 * gap) pairs.Union(i, i + gap);
Report("in pairs", pairs);

void Report(string order, UnionFind groups)
{
    int root = groups.Find(0), together = 0;
    for (int round = 0; round < 3; round++)
        for (int i = 0; i < n; i++) if (groups.Find(i) == root) together++;
    Console.WriteLine($"{order}: {together / 3} together, {(groups.Steps <= 2 * groups.Finds ? "within budget" : "over budget")}");
}

class UnionFind
{
    private readonly int[] parent;
    public long Steps, Finds;

    public UnionFind(int n)
    {
        parent = Enumerable.Range(0, n).ToArray();
    }

    public int Find(int x)
    {
        Finds++;
        while (parent[x] != x)
        {
            x = parent[x];
            Steps++;
        }
        return x;
    }

    public bool Union(int a, int b)
    {
        a = Find(a);
        b = Find(b);
        if (a == b) return false;
        parent[b] = a;
        return true;
    }
}
`,
      examples: [{ stdin: "64", out: "one by one: 64 together, within budget\nin pairs: 64 together, within budget" }],
      hidden: [{ stdin: "1", out: "one by one: 1 together, within budget\nin pairs: 1 together, within budget" }, { stdin: "8192", out: "one by one: 8192 together, within budget\nin pairs: 8192 together, within budget" }],
      rules: [uses(/size\s*\[|sizes\s*\[|count\s*\[|rank\s*\[/i, "Keep the size of each group in an array.", "size"), uses(/parent\s*\[\s*parent\s*\[|parent\s*\[\s*\w+\s*\]\s*=\s*(root|Find\s*\()/, "Shorten the path inside Find.", "halve"), uses(/Steps\s*(\+\+|\+=)|\+\+Steps/, "Keep counting Steps in Find.", "steps")],
      hints: ["Add int[] size, all 1s. In Union, after the two Finds: if (size[a] < size[b]) swap a and b; then parent[b] = a; size[a] += size[b].", "In Find's loop, before moving: parent[x] = parent[parent[x]];", "Then x = parent[x]; Steps++; as before. Moving to the grandparent is one move, because that is where x's parent now points."],
      answer: C`int n = int.Parse(Console.ReadLine() ?? "8");

var line = new UnionFind(n);                 // each newcomer first, then the whole crowd
for (int i = 1; i < n; i++) line.Union(i, 0);
Report("one by one", line);

var pairs = new UnionFind(n);                // pairs, then pairs of pairs, and so on
for (int gap = 1; gap < n; gap *= 2)
    for (int i = 0; i + gap < n; i += 2 * gap) pairs.Union(i, i + gap);
Report("in pairs", pairs);

void Report(string order, UnionFind groups)
{
    int root = groups.Find(0), together = 0;
    for (int round = 0; round < 3; round++)
        for (int i = 0; i < n; i++) if (groups.Find(i) == root) together++;
    Console.WriteLine($"{order}: {together / 3} together, {(groups.Steps <= 2 * groups.Finds ? "within budget" : "over budget")}");
}

class UnionFind
{
    private readonly int[] parent, size;
    public long Steps, Finds;

    public UnionFind(int n)
    {
        parent = Enumerable.Range(0, n).ToArray();
        size = Enumerable.Repeat(1, n).ToArray();
    }

    public int Find(int x)
    {
        Finds++;
        while (parent[x] != x)
        {
            parent[x] = parent[parent[x]];
            x = parent[x];
            Steps++;
        }
        return x;
    }

    public bool Union(int a, int b)
    {
        a = Find(a);
        b = Find(b);
        if (a == b) return false;
        if (size[a] < size[b]) (a, b) = (b, a);
        parent[b] = a;
        size[a] += size[b];
        return true;
    }
}` },
    "D3.4-spare": { lesson: "D3.4", title: "Spare cables", tier: "core", minutes: 25, concepts: ["spare-links", "disjoint-sets"],
      statement: ["The first line is the number of computers, numbered from 0. Each line after it is a cable, `A B`, in the order they were laid. A cable is **spare** if its two ends could already reach each other when it was laid.", "Print `spare:` and the spare cables as `A-B`, separated by spaces, or `spare: none`. Then print `needs N`, the fewest cables that would connect everybody, and `move them` if there are enough spare ones to do it, `buy K` if K more are needed, or `connected` when N is 0."],
      starter: C`int n = int.Parse(Console.ReadLine() ?? "1");
while (Console.ReadLine() is string line && line != "")
{
    int[] p = line.Split(' ').Select(int.Parse).ToArray();
}
`,
      examples: [{ stdin: "6\n0 1\n1 2\n0 2\n3 4", out: "spare: 0-2\nneeds 2\nbuy 1" }],
      hidden: [{ stdin: "4\n0 1\n1 0\n2 2", out: "spare: 1-0 2-2\nneeds 2\nmove them" }, { stdin: "3\n2 1\n1 0", out: "spare: none\nneeds 0\nconnected" }, { stdin: "1", out: "spare: none\nneeds 0\nconnected" }, { stdin: "5", out: "spare: none\nneeds 4\nbuy 4" }],
      rules: [uses(/\bFind\s*\(/, "Write a Find method that climbs to the root.", "find")],
      hints: ["Union answers whether it joined two groups. When it answers false, the cable is spare.", "groups starts at n and goes down by one for each real join. Connecting everybody needs groups - 1 cables.", "needs == 0 → connected; spare count >= needs → move them; otherwise buy needs − spare count."],
      answer: C`int n = int.Parse(Console.ReadLine() ?? "1");
int[] parent = Enumerable.Range(0, n).ToArray(), size = Enumerable.Repeat(1, n).ToArray();
var spare = new List<string>();
int groups = n;
while (Console.ReadLine() is string line && line != "")
{
    int[] p = line.Split(' ').Select(int.Parse).ToArray();
    if (Union(p[0], p[1])) groups--;
    else spare.Add($"{p[0]}-{p[1]}");
}
int needs = groups - 1;
Console.WriteLine($"spare: {(spare.Count == 0 ? "none" : string.Join(" ", spare))}");
Console.WriteLine($"needs {needs}");
Console.WriteLine(needs == 0 ? "connected" : spare.Count >= needs ? "move them" : $"buy {needs - spare.Count}");

int Find(int x)
{
    while (parent[x] != x) x = parent[x] = parent[parent[x]];
    return x;
}

bool Union(int a, int b)
{
    a = Find(a);
    b = Find(b);
    if (a == b) return false;
    if (size[a] < size[b]) (a, b) = (b, a);
    parent[b] = a;
    size[a] += size[b];
    return true;
}` },
    "D3.4-cuts": { lesson: "D3.4", title: "Cut one at a time", tier: "stretch", minutes: 35, concepts: ["disjoint-sets", "spare-links"],
      statement: ["A network of `n` computers has the cables in `cables`. They are cut one at a time, **in the order of the list**, until none is left. After each cut, how many separate groups are there? Put the answers in `groupsAfter`, the first cut first.", "`Report` prints the first five and the sum. A hidden case has 3,000 computers and 4,000 cables: searching the network again after each cut cannot finish."],
      starter: C`var (n, cables) = Read();
var groupsAfter = new int[cables.Length];

// your code here

Report();

void Report()
{
    Console.WriteLine(string.Join(" ", groupsAfter.Take(5)));
    Console.WriteLine($"sum {groupsAfter.Sum()}");
}

/* the number of computers, then one cable a line;
   or: made COMPUTERS CABLES SEED */
static (int Computers, (int A, int B)[] Cables) Read()
{
    string[] first = (Console.ReadLine() ?? "").Split(' ');
    if (first[0] == "made")
    {
        int n = int.Parse(first[1]), m = int.Parse(first[2]);
        int[] ends = Made(2 * m, int.Parse(first[3]), 0, n - 1);
        return (n, Enumerable.Range(0, m).Select(i => (ends[2 * i], ends[2 * i + 1])).ToArray());
    }
    var list = new List<(int, int)>();
    while (Console.ReadLine() is string line && line != "")
    {
        string[] p = line.Split(' ');
        list.Add((int.Parse(p[0]), int.Parse(p[1])));
    }
    return (int.Parse(first[0]), list.ToArray());
}
` + GEN,
      examples: [{ stdin: "4\n0 1\n1 2\n2 0\n2 3", out: "1 2 3 4\nsum 10" }],
      hidden: [{ stdin: "3\n0 1", out: "3\nsum 3" }, { stdin: "5\n0 1\n0 1\n3 4\n1 3", out: "2 3 4 5\nsum 14" }, { stdin: "made 3000 4000 77", out: "246 246 246 246 246\nsum 5122264" }],
      rules: [uses(/\bFind\s*\(/, "Write a Find method that climbs to the root.", "find"), noUse(/HashSet|Queue</, "No searching: union-find is enough.")],
      hints: ["Union-find can join and cannot cut. Read the story from its end: the cables come back, last one first.", "After the LAST cut there are no cables, so there are n groups. That answer goes in the last place.", "for (int i = cables.Length - 1; i >= 0; i--) { groupsAfter[i] = groups; then join cable i, taking one from groups if it joined two. }"],
      answer: C`var (n, cables) = Read();
var groupsAfter = new int[cables.Length];

int[] parent = Enumerable.Range(0, n).ToArray(), size = Enumerable.Repeat(1, n).ToArray();
int groups = n;
for (int i = cables.Length - 1; i >= 0; i--)
{
    groupsAfter[i] = groups;              // cables i + 1 onwards are in place, i is cut
    if (Union(cables[i].A, cables[i].B)) groups--;
}

Report();

int Find(int x)
{
    while (parent[x] != x) x = parent[x] = parent[parent[x]];
    return x;
}

bool Union(int a, int b)
{
    a = Find(a);
    b = Find(b);
    if (a == b) return false;
    if (size[a] < size[b]) (a, b) = (b, a);
    parent[b] = a;
    size[a] += size[b];
    return true;
}

void Report()
{
    Console.WriteLine(string.Join(" ", groupsAfter.Take(5)));
    Console.WriteLine($"sum {groupsAfter.Sum()}");
}

static (int Computers, (int A, int B)[] Cables) Read()
{
    string[] first = (Console.ReadLine() ?? "").Split(' ');
    if (first[0] == "made")
    {
        int n = int.Parse(first[1]), m = int.Parse(first[2]);
        int[] ends = Made(2 * m, int.Parse(first[3]), 0, n - 1);
        return (n, Enumerable.Range(0, m).Select(i => (ends[2 * i], ends[2 * i + 1])).ToArray());
    }
    var list = new List<(int, int)>();
    while (Console.ReadLine() is string line && line != "")
    {
        string[] p = line.Split(' ');
        list.Add((int.Parse(p[0]), int.Parse(p[1])));
    }
    return (int.Parse(first[0]), list.ToArray());
}
` + GEN }
  }, cards: {
    "uD34-roots": { title: "Same root?", lesson: "D3.4", concepts: ["disjoint-sets"], kind: "predict",
      vary: function (r, n) {
        var names = [0, 1, 2, 3, 4, 5], pairs = [];
        while (pairs.length < 4) { var a = names[r(6)], b = names[r(6)]; if (a !== b) pairs.push([a, b]); }
        var show = n % 2 === 0;
        return { prompt: "What does this print?", label: "joins " + pairs.map(function (p) { return p.join("-"); }).join(", "), params: [],
          src: "int[] parent = { 0, 1, 2, 3, 4, 5 };\nforeach (var (a, b) in new[] { " + pairs.map(function (p) { return "(" + p.join(", ") + ")"; }).join(", ") + " })\n    parent[Find(b)] = Find(a);\n" + (show ? "Console.WriteLine(string.Join(\" \", parent));" : "Console.WriteLine($\"{Find(" + pairs[0][1] + ") == Find(" + pairs[2][0] + ")} {parent.Where((p, i) => p == i).Count()} groups\");") + "\n\nint Find(int x) { while (parent[x] != x) x = parent[x]; return x; }",
          hint: "The root of the second goes under the root of the first. If the roots are the same, nothing changes." };
      } },
    "uD34-size": { title: "Which root goes under?", lesson: "D3.4", concepts: ["union-by-size"], kind: "predict",
      vary: function (r, n) {
        var p = [0, 1, 2, 3, 4], perm = []; while (p.length) perm.push(p.splice(r(p.length), 1)[0]);
        var j = n % 2 === 0 ? [[perm[0], perm[1]], [perm[2], perm[0]], [perm[3], perm[4]], [perm[4], perm[2]]] : [[perm[0], perm[1]], [perm[2], perm[3]], [perm[4], perm[1]], [perm[3], perm[4]]];
        return { prompt: "What does this print?", label: "joining by size: " + j.map(function (q) { return q.join("-"); }).join(", "), params: [],
          src: "int[] parent = { 0, 1, 2, 3, 4 }, size = { 1, 1, 1, 1, 1 };\nforeach (var (a, b) in new[] { " + j.map(function (q) { return "(" + q.join(", ") + ")"; }).join(", ") + " }) Union(a, b);\nConsole.WriteLine(string.Join(\" \", parent));\n\nint Find(int x) { while (parent[x] != x) x = parent[x]; return x; }\nvoid Union(int a, int b)\n{\n    a = Find(a); b = Find(b);\n    if (a == b) return;\n    if (size[a] < size[b]) (a, b) = (b, a);\n    parent[b] = a;\n    size[a] += size[b];\n}",
          hint: "Write down the groups and their sizes. On equal sizes the first keeps its root." };
      } },
    "uD34-halve": { title: "Halve the path", lesson: "D3.4", concepts: ["path-compression"], kind: "write",
      vary: function (r, n) {
        var name = pick(r, ["Find", "Root", "Leader"]), arr = pick(r, ["parent", "above", "boss"]), len = 6 + r(3);
        var chain = []; for (var i = 0; i < len; i++) chain.push(Math.max(0, i - 1));
        var f = function (p, x) { p = p.slice(); while (p[x] !== x) { p[x] = p[p[x]]; x = p[x]; } return x + " | " + p.join(" "); };
        var two = [2, 2, 2, 0, 3, 4], head = "int[] " + arr + " = (Console.ReadLine() ?? \"\").Split(' ').Select(int.Parse).ToArray();\nint start = int.Parse(Console.ReadLine() ?? \"0\");\nint root = " + name + "(start);\nConsole.WriteLine($\"{root} | {string.Join(\" \", " + arr + ")}\");\n";
        return { prompt: "Write the local function `int " + name + "(int x)`: climb from x to its root, hanging **each member you stop at** from its grandparent on the way (path halving). The starter prints the root and the array afterwards.",
          label: name + " over " + arr, params: [name, arr],
          starter: head,
          cases: [{ stdin: chain.join(" ") + "\n" + (len - 1), out: f(chain, len - 1) }, { stdin: two.join(" ") + "\n5", out: f(two, 5) }, { stdin: "0 1 2\n1", out: f([0, 1, 2], 1) }],
          rules: [{ id: "loop", test: function (s) { return /while|for/.test(s); }, msg: "Climb with a loop." }],
          hint: "While x is not its own parent: give x its grandparent as parent, then move x there.",
          answer: head + "\nint " + name + "(int x)\n{\n    while (" + arr + "[x] != x)\n    {\n        " + arr + "[x] = " + arr + "[" + arr + "[x]];\n        x = " + arr + "[x];\n    }\n    return x;\n}" };
      } },
    "uD34-spare": { title: "Count the loops", lesson: "D3.4", concepts: ["spare-links"], kind: "write",
      vary: function (r, n) {
        var want = pick(r, ["spare", "groups"]), noun = pick(r, ["roads", "pipes", "cables"]);
        var f = function (m, ps) { var p = []; for (var i = 0; i < m; i++) p.push(i); var find = function (x) { while (p[x] !== x) x = p[x]; return x; }; var s = 0, g = m; ps.forEach(function (q) { var a = find(q[0]), b = find(q[1]); if (a === b) s++; else { p[b] = a; g--; } }); return String(want === "spare" ? s : g); };
        var mk = function (m, k) { var ps = []; for (var i = 0; i < k; i++) ps.push([r(m), r(m)]); return { stdin: m + "\n" + ps.map(function (q) { return q.join(" "); }).join("\n"), out: f(m, ps) }; };
        var ring = [[0, 1], [1, 2], [2, 3], [3, 0]];
        var head = "int n = int.Parse(Console.ReadLine() ?? \"0\");\n";
        return { prompt: "The first line is how many places there are, numbered from 0. Each other line, `A B`, is one of the " + noun + ". Print " + (want === "spare" ? "how many of the " + noun + " **closed a loop**: their two ends could already reach each other when they came." : "how many separate **groups** of places there are at the end."),
          label: noun + ": " + (want === "spare" ? "loops" : "groups"), params: [want],
          starter: head,
          cases: [{ stdin: "4\n" + ring.map(function (q) { return q.join(" "); }).join("\n"), out: f(4, ring) }, mk(6, 5), mk(5, 6)],
          rules: [{ id: "find", test: function (s) { return !/Queue<|HashSet/.test(s); }, msg: "Use a parent array, not a search." }],
          hint: "parent[i] = i to begin. For each line compare the two roots, and join them when they differ.",
          answer: head + "int[] parent = Enumerable.Range(0, n).ToArray();\nint spare = 0, groups = n;\nwhile (Console.ReadLine() is string line && line != \"\")\n{\n    int[] p = line.Split(' ').Select(int.Parse).ToArray();\n    int a = Find(p[0]), b = Find(p[1]);\n    if (a == b) { spare++; continue; }\n    parent[b] = a;\n    groups--;\n}\nConsole.WriteLine(" + want + ");\n\nint Find(int x)\n{\n    while (parent[x] != x) x = parent[x];\n    return x;\n}" };
      } }
  } });
})();

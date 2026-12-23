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
})();

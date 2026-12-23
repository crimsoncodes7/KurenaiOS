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
})();

/* Kurenai OS — data/content/code-katas-d3.js
   Code · the interview ladder: thirty katas for module D3, ten for each of
   its parts (docs/code-plan.md §3.2): three warm-ups, five middling, two
   hard. Registered like js/data/content/code-katas.js, whose header says
   what a kata is; D3.15 introduces the ladder.

   No statement names its method: naming it is half of the exercise. The
   first lines of every answer say which pattern it is and what it costs.
   Each kata has ordinary cases, edge cases and one large case that a slow
   method cannot finish inside the runner's 5,000,000 statements; the large
   input is made from a seed, so it is one short line and the same on every
   machine. Sources are String.raw templates; every answer agrees with .NET
   (tools/cs_diff.mjs --only D3).                                          */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var C = String.raw;
  /* made-up numbers from a seed, the same on every machine (as in D3.1) */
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
     D3A · Structures and searches
     ================================================================ */
  var A = {};

  (function () {
    var read = C`
// one line of watts, or: made LAMPS SEED
static int[] Read()
{
    string[] p = (Console.ReadLine() ?? "").Split(' ');
    return p[0] == "made" ? Made(int.Parse(p[1]), int.Parse(p[2]), 0, 100_000) : p.Select(int.Parse).ToArray();
}
` + GEN;
    A["k-d3a-plug"] = { unit: "D3A", lesson: "D3.1", kind: "algorithm", title: "One more plug", tier: "warm-up", minutes: 20,
      concepts: ["running-totals", "affordable-cost"], requires: ["small-examples", "array-loop"],
      statement: ["Lamps hang in a row on one long cable that gets too hot. You will cut it **once**, between two lamps, and give each half its own plug. The starter reads the watts of each lamp, from left to right.", { ol: [
        "Find the cut that makes the busier half as light as possible. Print `Cut after lamp N`, with lamps counted from 1. If several cuts are equally good, take the one furthest to the left.",
        "Then print `Left L, right R`: the watts of the two halves.",
        "With a single lamp there is nowhere to cut: print only `Nowhere to cut`."
      ] }, "The largest test has 100,000 lamps of up to 100,000 watts each."],
      starter: C`int[] watts = Read();

// your code here
` + read,
      examples: [{ stdin: "60 40 100 20 30", out: "Cut after lamp 2\nLeft 100, right 150" }, { stdin: "75", out: "Nowhere to cut" }],
      hidden: [{ stdin: "0 0 0", out: "Cut after lamp 1\nLeft 0, right 0" }, { stdin: "5 5 0 0 5 5", out: "Cut after lamp 2\nLeft 10, right 10" }, { stdin: "1 2 90", out: "Cut after lamp 2\nLeft 3, right 90" }, { stdin: "90 2 1", out: "Cut after lamp 1\nLeft 90, right 3" }, { stdin: "made 100000 21", out: "Cut after lamp 49971\nLeft 2498037371, right 2497982362" }],
      hints: ["Adding up both halves again for every cut reads the whole row n times: 10,000 million reads for the largest test. What changes when the cut moves one lamp to the right?",
        "Know the total first. Walk along with the watts on the left; the right half is the total minus that.",
        "100,000 × 100,000 does not fit in an int: keep the totals in long. Replace the best cut only when the new one is strictly better."],
      answer: C`// Pattern: a running total; the other half is one subtraction.
// Cost: O(n) time, O(1) extra space.
int[] watts = Read();

long total = 0;
foreach (int w in watts) total += w;

long left = 0, best = long.MaxValue, bestLeft = 0;
int cut = 0;
for (int i = 1; i < watts.Length; i++)
{
    left += watts[i - 1];
    long busier = Math.Max(left, total - left);
    if (busier < best) (best, bestLeft, cut) = (busier, left, i);
}
Console.WriteLine(cut == 0 ? "Nowhere to cut" : $"Cut after lamp {cut}\nLeft {bestLeft}, right {total - bestLeft}");
` + read };
  })();

  (function () {
    var read = C`
// the minutes of each phone on one line, or: made PHONES SEED
static int[] Read()
{
    string[] p = (Console.ReadLine() ?? "").Split(' ');
    return p[0] == "made" ? Made(int.Parse(p[1]), int.Parse(p[2]), 5, 120) : p.Select(int.Parse).ToArray();
}
` + GEN;
    A["k-d3a-sockets"] = { unit: "D3A", lesson: "D3.2", kind: "algorithm", title: "Every socket taken", tier: "warm-up", minutes: 20,
      concepts: ["priority-queue", "affordable-cost"], requires: ["tuple", "array-loop"],
      statement: ["A library has a row of sockets, numbered from 1, and a queue of phones. The first line says how many sockets there are; the second how many minutes each phone needs, in the order of the queue. Everything starts at minute 0. The next phone takes the socket that becomes free first; if several are free at the same minute, the one with the lowest number.", { ol: [
        "For each of the first five phones print `Phone P: socket S at M`, where M is the minute it starts.",
        "Print `Last phone: socket S at M` for the last phone in the queue.",
        "Print `All done at M`."
      ] }, "The largest test has 20,000 phones and 3,000 sockets."],
      starter: C`int sockets = int.Parse(Console.ReadLine() ?? "1");
int[] minutes = Read();

// your code here
` + read,
      examples: [{ stdin: "2\n30 10 25 5 40 10", out: "Phone 1: socket 1 at 0\nPhone 2: socket 2 at 0\nPhone 3: socket 2 at 10\nPhone 4: socket 1 at 30\nPhone 5: socket 1 at 35\nLast phone: socket 2 at 35\nAll done at 75" }, { stdin: "1\n5 6 7", out: "Phone 1: socket 1 at 0\nPhone 2: socket 1 at 5\nPhone 3: socket 1 at 11\nLast phone: socket 1 at 11\nAll done at 18" }],
      hidden: [{ stdin: "4\n9 8", out: "Phone 1: socket 1 at 0\nPhone 2: socket 2 at 0\nLast phone: socket 2 at 0\nAll done at 9" }, { stdin: "3\n10 10 10 1 1 1", out: "Phone 1: socket 1 at 0\nPhone 2: socket 2 at 0\nPhone 3: socket 3 at 0\nPhone 4: socket 1 at 10\nPhone 5: socket 2 at 10\nLast phone: socket 3 at 10\nAll done at 11" }, { stdin: "3000\nmade 20000 5", out: "Phone 1: socket 1 at 0\nPhone 2: socket 2 at 0\nPhone 3: socket 3 at 0\nPhone 4: socket 4 at 0\nPhone 5: socket 5 at 0\nLast phone: socket 2865 at 374\nAll done at 493" }],
      hints: ["For every phone you ask the same question: which socket is free first? Looking at all of them each time is phones × sockets steps.",
        "Something should always have that socket at hand, and take it back with a new time once the phone is plugged in.",
        "PriorityQueue<int, (long FreeAt, int Socket)>: the tuple settles equal times by the socket's number. The last phone to START need not be the last to finish."],
      answer: C`// Pattern: a priority queue of sockets, by the minute each is free.
// Cost: O((s + n) log s) time for n phones and s sockets, O(s) space.
int sockets = int.Parse(Console.ReadLine() ?? "1");
int[] minutes = Read();

var free = new PriorityQueue<int, (long FreeAt, int Socket)>();
for (int s = 1; s <= sockets; s++) free.Enqueue(s, (0, s));

long done = 0;
for (int i = 0; i < minutes.Length; i++)
{
    free.TryDequeue(out int socket, out var next);
    long start = next.FreeAt;
    if (i < 5) Console.WriteLine($"Phone {i + 1}: socket {socket} at {start}");
    if (i == minutes.Length - 1) Console.WriteLine($"Last phone: socket {socket} at {start}");
    done = Math.Max(done, start + minutes[i]);
    free.Enqueue(socket, (start + minutes[i], socket));
}
Console.WriteLine($"All done at {done}");
` + read };
  })();

  (function () {
    var read = C`
// one line of rising times (it may be empty), or: made FLASHES SEED
static int[] Read()
{
    string line = Console.ReadLine() ?? "";
    if (line == "") return [];
    string[] p = line.Split(' ');
    if (p[0] != "made") return p.Select(int.Parse).ToArray();
    int[] times = Made(int.Parse(p[1]), int.Parse(p[2]), 0, 9);
    for (int i = 1; i < times.Length; i++) times[i] += times[i - 1];
    return times;
}
` + GEN;
    A["k-d3a-flashes"] = { unit: "D3A", lesson: "D3.5", kind: "algorithm", title: "Seen from two hills", tier: "warm-up", minutes: 20,
      concepts: ["two-pointers", "affordable-cost"], requires: ["small-examples", "array-loop"],
      statement: ["Two people on two hills write down the second at which they see each flash of a storm. Their clocks differ a little, so two times belong to **one flash** if they are at most `apart` seconds apart. A time can be used for one flash only. The first line is `apart`, then the times of the west hill, then those of the east hill, both in rising order. A line is empty if that person saw nothing.", { ol: [
        "Print `Both: B`, the largest number of flashes that both can have seen.",
        "Print `West only: W` and `East only: E`, the times left over when that many are paired."
      ] }, "The largest test has 100,000 times for each hill."],
      starter: C`int apart = int.Parse(Console.ReadLine() ?? "0");
int[] west = Read(), east = Read();

// your code here
` + read,
      examples: [{ stdin: "2\n3 5 20\n5 7 11", out: "Both: 2\nWest only: 1\nEast only: 1" }, { stdin: "1\n\n4 9", out: "Both: 0\nWest only: 0\nEast only: 2" }],
      hidden: [{ stdin: "0\n1 1 2 8\n1 2 2 8 9", out: "Both: 3\nWest only: 1\nEast only: 2" }, { stdin: "3\n10\n1 4 7 13", out: "Both: 1\nWest only: 0\nEast only: 3" }, { stdin: "5\n1 2 3\n20 30", out: "Both: 0\nWest only: 3\nEast only: 2" }, { stdin: "0\n\n", out: "Both: 0\nWest only: 0\nEast only: 0" }, { stdin: "1\nmade 100000 31\nmade 100000 77", out: "Both: 44810\nWest only: 55190\nEast only: 55190" }],
      hints: ["Pairing each time with its NEAREST partner fails on the first example: 5 would take 5 and leave 3 with nobody.",
        "Look only at the earliest unused time of each hill. If they are too far apart, the earlier of the two can never be paired: every other time is later still.",
        "One place in each line. A pair moves both on; otherwise the earlier time moves on alone. Both places only go forward."],
      answer: C`// Pattern: two pointers, one in each sorted line. At each step one time
// is paired or ruled out for good.
// Cost: O(w + e) time, O(1) extra space.
int apart = int.Parse(Console.ReadLine() ?? "0");
int[] west = Read(), east = Read();

int w = 0, e = 0, both = 0;
while (w < west.Length && e < east.Length)
{
    if (Math.Abs(west[w] - east[e]) <= apart) { both++; w++; e++; }
    else if (west[w] < east[e]) w++;
    else e++;
}
Console.WriteLine($"Both: {both}");
Console.WriteLine($"West only: {west.Length - both}");
Console.WriteLine($"East only: {east.Length - both}");
` + read };
  })();

  (function () {
    var read = C`
// one line of letters, or: made ITEMS SEED
static string Read()
{
    string line = Console.ReadLine() ?? "";
    if (!line.StartsWith("made ")) return line;
    string[] p = line.Split(' ');
    return string.Concat(Made(int.Parse(p[1]), int.Parse(p[2]), 0, 2).Select(x => "GMP"[x]));
}
` + GEN;
    A["k-d3a-belt"] = { unit: "D3A", lesson: "D3.1", kind: "algorithm", title: "As many of each", tier: "core", minutes: 30,
      concepts: ["running-totals", "affordable-cost"], requires: ["dictionary", "tuple", "small-examples"],
      statement: ["Rubbish passes on a belt, one item at a time: `G` is glass, `M` is metal and `P` is plastic. A machine works best on a stretch of the belt that holds **as many G as M as P**. The starter reads the belt as one string.", { ol: [
        "Print `Longest: N`, the number of items in the longest such stretch.",
        "Print `Items A to B`, its first and last item, counted from 1. If several are equally long, the first of them.",
        "If there is no such stretch, print only `None`."
      ] }, "The largest test has 100,000 items."],
      starter: C`string belt = Read();

// your code here
` + read,
      examples: [{ stdin: "GGMPMPG", out: "Longest: 6\nItems 1 to 6" }, { stdin: "GGMMGG", out: "None" }],
      hidden: [{ stdin: "G", out: "None" }, { stdin: "", out: "None" }, { stdin: "PGM", out: "Longest: 3\nItems 1 to 3" }, { stdin: "PPPPGMPGGM", out: "Longest: 3\nItems 4 to 6" }, { stdin: "MMGPGPMMPGMM", out: "Longest: 9\nItems 2 to 10" }, { stdin: "made 100000 4", out: "Longest: 78354\nItems 5309 to 83662" }],
      hints: ["Take two kinds first. Add 1 for a G and take 1 away for an M: a stretch with as many of each starts and ends at the same running total.",
        "With three kinds one number is not enough. What two numbers are equal at both ends of a good stretch, and only then?",
        "The key is (g - m, m - p). Remember the FIRST place each key was seen, with (0, 0) at place 0 before any item."],
      answer: C`// Pattern: running totals with a dictionary. Two places with the same pair
// of differences have a fair stretch between them.
// Cost: O(n) time on average, O(n) space.
string belt = Read();

var firstSeen = new Dictionary<(int, int), int> { [(0, 0)] = 0 };
int g = 0, m = 0, p = 0, longest = 0, from = 0;
for (int i = 1; i <= belt.Length; i++)
{
    char c = belt[i - 1];
    if (c == 'G') g++;
    else if (c == 'M') m++;
    else p++;
    if (!firstSeen.TryGetValue((g - m, m - p), out int start)) firstSeen[(g - m, m - p)] = i;
    else if (i - start > longest) (longest, from) = (i - start, start + 1);
}
Console.WriteLine(longest == 0 ? "None" : $"Longest: {longest}\nItems {from} to {from + longest - 1}");
` + read };
  })();

  (function () {
    var read = C`
// one line of scores, or: made SCORES SEED
static int[] Read()
{
    string[] p = (Console.ReadLine() ?? "").Split(' ');
    return p[0] == "made" ? Made(int.Parse(p[1]), int.Parse(p[2]), -1_000, 1_000) : p.Select(int.Parse).ToArray();
}
` + GEN;
    A["k-d3a-trimmed"] = { unit: "D3A", lesson: "D3.2", kind: "algorithm", title: "Without the best and the worst", tier: "core", minutes: 30,
      concepts: ["keep-best", "priority-queue"], requires: ["array-loop", "affordable-cost"],
      statement: ["At a skating contest the audience votes one after another. A vote is a whole number, and an unhappy fan may vote below zero. After every vote the screen shows the **trimmed total**: all votes so far, without the `k` highest and without the `k` lowest. It shows `-` until there are more than 2 × k votes. The first line is k, the second the votes in order.", { ol: [
        "Print the screen after each of the first eight votes, on one line with spaces between them.",
        "Print `Final: T`, the screen after the last vote.",
        "Print `Peak: T at vote V`: the highest trimmed total the screen ever showed, and the first vote after which it did. If it only ever showed `-`, print `Peak: -`."
      ] }, "The largest test has 40,000 votes and k = 500."],
      starter: C`int k = int.Parse(Console.ReadLine() ?? "0");
int[] votes = Read();

// your code here
` + read,
      examples: [{ stdin: "1\n6 -9 2 7 -8 1", out: "- - 2 8 0 1\nFinal: 1\nPeak: 8 at vote 4" }, { stdin: "2\n5 5 5 5", out: "- - - -\nFinal: -\nPeak: -" }],
      hidden: [{ stdin: "0\n3 0 4", out: "3 3 7\nFinal: 7\nPeak: 7 at vote 3" }, { stdin: "1\n-5 -5 -5 -5", out: "- - -5 -10\nFinal: -10\nPeak: -5 at vote 3" }, { stdin: "1\n8", out: "-\nFinal: -\nPeak: -" }, { stdin: "1\n10 10 10 0 0 0 10 3 9 9 9", out: "- - 10 20 20 20 30 33\nFinal: 60\nPeak: 60 at vote 11" }, { stdin: "2\n1 2 3 4 5 0 0 0", out: "- - - - 3 5 6 6\nFinal: 6\nPeak: 6 at vote 7" }, { stdin: "500\nmade 40000 9", out: "- - - - - - - -\nFinal: 50641\nPeak: 114266 at vote 5832" }],
      hints: ["The trimmed total is one subtraction if you know three numbers: the sum of all votes, of the k highest and of the k lowest.",
        "To keep the k highest you need the LOWEST of them at hand: that is the one a new vote may push out. For the k lowest it is the other way round.",
        "Two priority queues with at most k votes each, one by vote and one by -vote, and a sum beside each. EnqueueDequeue(vote, …) gives back the one that leaves."],
      answer: C`// Pattern: keep the best k, twice: a small heap for the highest and one
// for the lowest, each with its running sum.
// Cost: O(n log k) time, O(k) space.
int k = int.Parse(Console.ReadLine() ?? "0");
int[] votes = Read();

var high = new PriorityQueue<int, int>();     // its top is the lowest of the k highest
var low = new PriorityQueue<int, int>();      // by -vote: its top is the highest of the k lowest
long all = 0, highSum = 0, lowSum = 0, peak = long.MinValue, trimmed = 0;
int peakAt = 0;
var screen = new List<string>();
for (int i = 0; i < votes.Length; i++)
{
    int v = votes[i];
    all += v;
    highSum += v;
    lowSum += v;
    if (i < k)
    {
        high.Enqueue(v, v);
        low.Enqueue(v, -v);
    }
    else
    {
        highSum -= high.EnqueueDequeue(v, v);
        lowSum -= low.EnqueueDequeue(v, -v);
    }
    bool shown = i + 1 > 2 * k;
    trimmed = all - highSum - lowSum;
    if (shown && trimmed > peak) (peak, peakAt) = (trimmed, i + 1);
    if (i < 8) screen.Add(shown ? $"{trimmed}" : "-");
}
Console.WriteLine(string.Join(" ", screen));
Console.WriteLine(votes.Length > 2 * k ? $"Final: {trimmed}" : "Final: -");
Console.WriteLine(peakAt == 0 ? "Peak: -" : $"Peak: {peak} at vote {peakAt}");
` + read };
  })();

  (function () {
    var read = C`
// lines "PATH SIZE", an empty line, then one folder a line;
// or: made FILES QUESTIONS SEED
static (List<(string Path, int Size)> Files, List<string> Asks) Read()
{
    var files = new List<(string, int)>();
    var asks = new List<string>();
    string line = Console.ReadLine() ?? "";
    if (line.StartsWith("made "))
    {
        int[] p = line.Split(' ').Skip(1).Select(int.Parse).ToArray();
        int[] a = Made(p[0] + p[1], p[2], 1, 40), b = Made(p[0] + p[1], p[2] + 1, 1, 40), size = Made(p[0], p[2] + 2, 1, 900);
        for (int i = 0; i < p[0]; i++) files.Add(($"d{(i % 3 == 0 ? a[i] : 7)}/d{b[i]}/f{i}", size[i]));
        for (int i = p[0]; i < p[0] + p[1]; i++) asks.Add($"d{a[i]}/d{b[i]}");
        return (files, asks);
    }
    for (; line != ""; line = Console.ReadLine() ?? "")
    {
        string[] p = line.Split(' ');
        files.Add((p[0], int.Parse(p[1])));
    }
    while (Console.ReadLine() is string ask && ask != "") asks.Add(ask);
    return (files, asks);
}
` + GEN;
    A["k-d3a-space"] = { unit: "D3A", lesson: "D3.3", kind: "algorithm", title: "Where did the space go?", tier: "core", minutes: 30,
      concepts: ["trie-counts", "trie"], requires: ["split", "dictionary", "class-object"],
      statement: ["A disk is nearly full. The starter reads its files, each with a path such as `photos/2026/cat.jpg` and a size in megabytes, and then a list of folders you ask about. A question never names a file.", { ol: [
        "For each of the first five questions print `FOLDER: S MB, files: N`, counting everything inside it at any depth, or `FOLDER: not there`. The folder `photo` is not a part of the folder `photos`.",
        "Print `In all: S MB`, the sizes of the answers to **all** the questions added up; a folder that is not there adds 0.",
        "Then follow the space. Start at the top of the disk. As long as one folder or file directly inside holds **more than half** of what is here, step into it. Print `Follow: PATH`, the path where you end, or `Follow: /` if you never leave the top."
      ] }, "The largest test has 12,000 files and 3,000 questions."],
      starter: C`var (files, asks) = Read();

// your code here
` + read,
      examples: [{ stdin: "photos/2026/cat.jpg 40\nphotos/2026/sea.jpg 30\nphotos/old/me.jpg 20\nnotes/todo.txt 1\n\nphotos\nphotos/2026\nphotos/2027", out: "photos: 90 MB, files: 3\nphotos/2026: 70 MB, files: 2\nphotos/2027: not there\nIn all: 160 MB\nFollow: photos/2026/cat.jpg" }, { stdin: "a 5\nb 5\n\nab", out: "ab: not there\nIn all: 0 MB\nFollow: /" }],
      hidden: [{ stdin: "one 3", out: "In all: 0 MB\nFollow: one" }, { stdin: "music/x 10\nmusical/y 90\nm/z/z/z 50\n\nmusic\nmusical\nmus\nm/z\nm/z/z\nm", out: "music: 10 MB, files: 1\nmusical: 90 MB, files: 1\nmus: not there\nm/z: 50 MB, files: 1\nm/z/z: 50 MB, files: 1\nIn all: 250 MB\nFollow: musical/y" }, { stdin: "a/b 10\na/c 10\nd 19\n\na", out: "a: 20 MB, files: 2\nIn all: 20 MB\nFollow: a" }, { stdin: "made 12000 3000 8", out: "d6/d34: 2173 MB, files: 6\nd14/d25: 1974 MB, files: 6\nd23/d11: not there\nd18/d11: 4415 MB, files: 9\nd15/d5: 1912 MB, files: 7\nIn all: 16686479 MB\nFollow: d7" }],
      hints: ["Reading every file for every question is 36 million looks. Many paths begin the same way: what if that shared beginning were stored once?",
        "A tree whose steps are folder names, not letters. Each place in it holds the number of files and the megabytes that pass through.",
        "class Node { public Dictionary<string, Node> Next = new(); public int Files; public long Size; }. Split the path at '/', and add to every node on the way, the top included."],
      answer: C`// Pattern: a trie whose steps are folder names, with a count and a sum at
// every node.
// Cost: O(total number of path parts) to build and O(depth) a question.
var (files, asks) = Read();

var top = new Node();
foreach (var (path, size) in files)
{
    Node at = top;
    at.Size += size;
    foreach (string part in path.Split('/'))
    {
        if (!at.Next.TryGetValue(part, out Node? next)) at.Next[part] = next = new Node();
        at = next;
        at.Files++;
        at.Size += size;
    }
}

long inAll = 0;
for (int i = 0; i < asks.Count; i++)
{
    Node? at = top;
    foreach (string part in asks[i].Split('/'))
        if (at != null && !at.Next.TryGetValue(part, out at)) at = null;
    inAll += at?.Size ?? 0;
    if (i < 5) Console.WriteLine(at == null ? $"{asks[i]}: not there" : $"{asks[i]}: {at.Size} MB, files: {at.Files}");
}
Console.WriteLine($"In all: {inAll} MB");

var steps = new List<string>();
for (Node? here = top; here != null;)
{
    Node? into = null;
    foreach (var (name, next) in here.Next)
        if (next.Size * 2 > here.Size) { into = next; steps.Add(name); }
    here = into;
}
Console.WriteLine("Follow: " + (steps.Count == 0 ? "/" : string.Join("/", steps)));
` + read + C`
class Node
{
    public Dictionary<string, Node> Next = new();
    public int Files;
    public long Size;
}` };
  })();

  (function () {
    var read = C`
// the litres of each tank on one line, then one action a line;
// or: made TANKS SEED
static (int[] Litres, List<string> Actions) Read()
{
    string line = Console.ReadLine() ?? "";
    var actions = new List<string>();
    if (line.StartsWith("made "))
    {
        int[] p = line.Split(' ').Skip(1).Select(int.Parse).ToArray();
        int n = p[0], third = n / 3;
        for (int i = 1; i < third; i++) actions.Add($"pipe 0 {i}");
        for (int i = third + 1; i < 2 * third; i++) actions.Add($"pipe {i} {third}");
        int[] ends = Made(2 * third, p[1] + 1, 2 * third, n - 1);
        for (int i = 0; i < ends.Length; i += 2) actions.Add($"pipe {ends[i]} {ends[i + 1]}");
        foreach (int i in new[] { 0, third, n - 1 }) actions.Add($"look {i}");
        actions.Add($"pour {third - 1} 5000");
        actions.Add("look 0");
        return (Made(n, p[1], 0, 500), actions);
    }
    while (Console.ReadLine() is string action && action != "") actions.Add(action);
    return (line.Split(' ').Select(int.Parse).ToArray(), actions);
}
` + GEN;
    A["k-d3a-tanks"] = { unit: "D3A", lesson: "D3.4", kind: "algorithm", title: "Tanks that level out", tier: "core", minutes: 30,
      concepts: ["disjoint-sets", "spare-links"], requires: ["union-by-size", "array-loop", "split"],
      statement: ["A row of equal tanks, numbered from 0, holds water. Once a pipe joins two tanks, their water settles at one level; the same goes for every tank that pipes link to them, directly or through others. No water is lost. The starter reads the litres of each tank and a list of actions: `pipe A B` fits a pipe, `pour A L` pours L litres into tank A, and `look A` asks about tank A.", { ol: [
        "For each `look A` print `Tank A: L litres, tanks: N`: all the water in the tanks linked to it, itself included, and how many tanks that is.",
        "At the end print `Groups: G, pipes to spare: P`. A pipe is to spare if its two tanks were already linked when it was fitted.",
        "Print `Highest: L litres, tanks: N` for the group whose water stands highest. If two stand equally high, take the one with more tanks."
      ] }, "The largest test has 30,000 tanks and as many pipes."],
      starter: C`var (litres, actions) = Read();

// your code here
` + read,
      examples: [{ stdin: "10 0 30 8\npipe 0 1\nlook 1\npour 1 6\npipe 3 2\nlook 2\npipe 1 0\nlook 0", out: "Tank 1: 10 litres, tanks: 2\nTank 2: 38 litres, tanks: 2\nTank 0: 16 litres, tanks: 2\nGroups: 2, pipes to spare: 1\nHighest: 38 litres, tanks: 2" }, { stdin: "7\nlook 0", out: "Tank 0: 7 litres, tanks: 1\nGroups: 1, pipes to spare: 0\nHighest: 7 litres, tanks: 1" }],
      hidden: [{ stdin: "5 5 5 5\npipe 0 0\npipe 2 3", out: "Groups: 3, pipes to spare: 1\nHighest: 10 litres, tanks: 2" }, { stdin: "1 2 3 4 9\npipe 0 1\npipe 2 3\npipe 3 0\npipe 1 2\nlook 2\npour 0 40\nlook 1", out: "Tank 2: 10 litres, tanks: 4\nTank 1: 50 litres, tanks: 4\nGroups: 2, pipes to spare: 1\nHighest: 50 litres, tanks: 4" }, { stdin: "0 0 0", out: "Groups: 3, pipes to spare: 0\nHighest: 0 litres, tanks: 1" }, { stdin: "made 30000 13", out: "Tank 0: 2471100 litres, tanks: 10000\nTank 10000: 2494681 litres, tanks: 10000\nTank 29999: 418 litres, tanks: 1\nTank 0: 2476100 litres, tanks: 10000\nGroups: 1654, pipes to spare: 1652\nHighest: 500 litres, tanks: 1" }],
      hints: ["You never need the level of a single tank, only two numbers for the whole group. Where can a group keep something of its own?",
        "Give every group one tank that speaks for it, and store the litres and the number of tanks there. A pipe joins two groups by joining those two tanks.",
        "Find(a) climbs to the root; hang the smaller group under the bigger one, and add its litres and its size. Compare two levels without dividing: L1 * N2 > L2 * N1, in long."],
      answer: C`// Pattern: union-find, with the litres of each group kept at its root.
// Cost: O((n + m) log n) at worst for m actions, O(n) space.
var (litres, actions) = Read();

int[] parent = Enumerable.Range(0, litres.Length).ToArray();
int[] size = Enumerable.Repeat(1, litres.Length).ToArray();
long[] water = litres.Select(l => (long)l).ToArray();
int groups = litres.Length, spare = 0;

foreach (string action in actions)
{
    string[] p = action.Split(' ');
    int a = Find(int.Parse(p[1]));
    if (p[0] == "look") Console.WriteLine($"Tank {p[1]}: {water[a]} litres, tanks: {size[a]}");
    else if (p[0] == "pour") water[a] += int.Parse(p[2]);
    else
    {
        int b = Find(int.Parse(p[2]));
        if (a == b) { spare++; continue; }
        if (size[a] < size[b]) (a, b) = (b, a);
        parent[b] = a;
        size[a] += size[b];
        water[a] += water[b];
        groups--;
    }
}

int best = Find(0);
for (int i = 0; i < parent.Length; i++)
{
    if (parent[i] != i) continue;
    long mine = water[i] * size[best], its = water[best] * size[i];
    if (mine > its || mine == its && size[i] > size[best]) best = i;
}
Console.WriteLine($"Groups: {groups}, pipes to spare: {spare}");
Console.WriteLine($"Highest: {water[best]} litres, tanks: {size[best]}");

int Find(int x)
{
    while (parent[x] != x) x = parent[x] = parent[parent[x]];
    return x;
}
` + read };
  })();

  (function () {
    var read = C`
// one line of names, or: made STATUES KINDS SEED
static string[] Read()
{
    string[] p = (Console.ReadLine() ?? "").Split(' ');
    return p[0] == "made" ? Made(int.Parse(p[1]), int.Parse(p[3]), 1, int.Parse(p[2])).Select(x => $"k{x}").ToArray() : p;
}
` + GEN;
    A["k-d3a-lake"] = { unit: "D3A", lesson: "D3.5", kind: "algorithm", title: "A short walk round the lake", tier: "core", minutes: 30,
      concepts: ["sliding-window", "affordable-cost"], requires: ["counting", "modulo", "trygetvalue"],
      statement: ["A path runs **in a ring** round a lake. Beside it stand statues of animals, numbered from 1 in the direction you walk; after the last one comes statue 1 again. A visitor with little time wants to see at least `want` different animals. The first line is `want`, the second the animal of each statue.", { ol: [
        "Print `Statues: N`, the smallest number of statues in a row that shows at least `want` different animals.",
        "Print `Start at S`, the statue where that walk begins. If several walks are equally short, the lowest number.",
        "If the whole ring does not have enough different animals, print only `Not enough animals`."
      ] }, "The largest test has 50,000 statues of 1,000 animals."],
      starter: C`int want = int.Parse(Console.ReadLine() ?? "1");
string[] statues = Read();

// your code here
` + read,
      examples: [{ stdin: "3\nowl fox owl owl owl elk", out: "Statues: 3\nStart at 6" }, { stdin: "4\nowl fox owl", out: "Not enough animals" }],
      hidden: [{ stdin: "1\ncat", out: "Statues: 1\nStart at 1" }, { stdin: "2\na a a b", out: "Statues: 2\nStart at 3" }, { stdin: "2\na b a b a", out: "Statues: 2\nStart at 1" }, { stdin: "3\na a b b c c", out: "Statues: 4\nStart at 2" }, { stdin: "4\nb c x x x a", out: "Statues: 4\nStart at 5" }, { stdin: "600\nmade 50000 1000 3", out: "Statues: 839\nStart at 36037" }],
      hints: ["Forget the ring at first: how would you do it on a straight path? Starting afresh at every statue looks at the same statues again and again.",
        "If the walk from here to there shows enough, a longer one from the same start is no use: move the start on. Neither end ever goes back.",
        "For the ring, walk twice round and use statues[i % n]. Keep a count for each animal in the window, and note a window only if its start is below n."],
      answer: C`// Pattern: a sliding window with a count for each animal; the ring is
// walked twice with %.
// Cost: O(n) time on average, O(animals) space.
int want = int.Parse(Console.ReadLine() ?? "1");
string[] statues = Read();

int n = statues.Length, left = 0, best = int.MaxValue, start = 0;
var seen = new Dictionary<string, int>();
for (int right = 0; right < 2 * n && left < n; right++)
{
    string enters = statues[right % n];
    seen[enters] = seen.GetValueOrDefault(enters) + 1;
    while (seen.Count >= want && left < n)
    {
        if (right - left + 1 < best) (best, start) = (right - left + 1, left);
        string leaves = statues[left++ % n];
        if (--seen[leaves] == 0) seen.Remove(leaves);
    }
}
Console.WriteLine(best == int.MaxValue ? "Not enough animals" : $"Statues: {best}\nStart at {start + 1}");
` + read };
  })();

  (function () {
    var read = C`
// the tides on one line, then the map, one row a line;
// or: made ROWS COLUMNS TIDES SEED
static (int[] Tides, int[][] Map) Read()
{
    string[] first = (Console.ReadLine() ?? "").Split(' ');
    if (first[0] == "made")
    {
        int[] p = first.Skip(1).Select(int.Parse).ToArray();
        return (Made(p[2], p[3] + 1, 0, 999), Made(p[0] * p[1], p[3], 1, 1_000).Chunk(p[1]).ToArray());
    }
    var map = new List<int[]>();
    while (Console.ReadLine() is string line && line != "") map.Add(line.Split(' ').Select(int.Parse).ToArray());
    return (first.Select(int.Parse).ToArray(), map.ToArray());
}
` + GEN;
    A["k-d3a-tide"] = { unit: "D3A", lesson: "D3.4", kind: "algorithm", title: "Islands at high tide", tier: "stretch", minutes: 35,
      concepts: ["disjoint-sets", "union-by-size"], requires: ["grid", "sorting", "affordable-cost"],
      statement: ["A map of a sandbank gives the height of every square. When the tide stands at T, the squares **higher than T** are dry. Dry squares that touch along a side belong to the same island. The starter reads the tides and the map.", { ol: [
        "For each of the first five tides, in the order given, print `Tide T: islands N, largest S`, where S is a number of squares. If all is under water, both are 0.",
        "Print `Most islands: N at tide T` over **all** the tides given. If several tides give as many, take the lowest of them."
      ] }, "The largest test has 10,000 squares and 200 tides: searching the whole map again for every tide is too slow."],
      starter: C`var (tides, map) = Read();

// your code here
` + read,
      examples: [{ stdin: "0 2 4 9\n5 1 5 5\n5 3 1 1\n1 1 7 2", out: "Tide 0: islands 1, largest 12\nTide 2: islands 3, largest 3\nTide 4: islands 3, largest 2\nTide 9: islands 0, largest 0\nMost islands: 3 at tide 2" }, { stdin: "3\n3", out: "Tide 3: islands 0, largest 0\nMost islands: 0 at tide 3" }],
      hidden: [{ stdin: "5 1 5\n9 1 9 1 9", out: "Tide 5: islands 3, largest 1\nTide 1: islands 3, largest 1\nTide 5: islands 3, largest 1\nMost islands: 3 at tide 1" }, { stdin: "1 0\n2 1\n1 2", out: "Tide 1: islands 2, largest 1\nTide 0: islands 1, largest 4\nMost islands: 2 at tide 1" }, { stdin: "4 3 2 1 0 6\n5 5 5\n5 1 5\n5 5 5", out: "Tide 4: islands 1, largest 8\nTide 3: islands 1, largest 8\nTide 2: islands 1, largest 8\nTide 1: islands 1, largest 8\nTide 0: islands 1, largest 9\nMost islands: 1 at tide 0" }, { stdin: "made 100 100 200 6", out: "Tide 897: islands 821, largest 5\nTide 558: islands 942, largest 89\nTide 614: islands 1124, largest 75\nTide 577: islands 1015, largest 89\nTide 405: islands 320, largest 4602\nMost islands: 1333 at tide 723" }],
      hints: ["You may answer the tides in any order you like, as long as you PRINT them in the order given. Which order makes one tide help with the next?",
        "As the water rises, islands break apart, and that is hard to follow. Let it fall instead: squares appear, and islands only ever grow and join.",
        "Sort the squares from high to low, and the tides too. Each new square is an island of one; join it to every neighbour that is already dry. Keep the number of islands and the largest size as you go."],
      answer: C`// Pattern: union-find, run backwards in time: let the tide FALL, so that
// squares only appear and islands only join.
// Cost: O(c log c + t log t) time for c squares and t tides, O(c + t) space.
var (tides, map) = Read();

int rows = map.Length, cols = map[0].Length, islands = 0, largest = 0, next = 0;
int[] high = map.SelectMany(row => row).ToArray();
int[] order = Enumerable.Range(0, high.Length).OrderByDescending(c => high[c]).ToArray();
int[] parent = new int[high.Length], size = new int[high.Length];      // size 0: still under water

var answers = new Dictionary<int, (int Islands, int Largest)>();
foreach (int tide in tides.Distinct().OrderDescending())
{
    for (; next < order.Length && high[order[next]] > tide; next++)
    {
        int c = order[next], col = c % cols;
        (parent[c], size[c]) = (c, 1);
        islands++;
        largest = Math.Max(largest, 1);
        if (col > 0) Join(c, c - 1);
        if (col < cols - 1) Join(c, c + 1);
        if (c >= cols) Join(c, c - cols);
        if (c < (rows - 1) * cols) Join(c, c + cols);
    }
    answers[tide] = (islands, largest);
}

foreach (int tide in tides.Take(5))
    Console.WriteLine($"Tide {tide}: islands {answers[tide].Islands}, largest {answers[tide].Largest}");
int most = answers.Values.Max(a => a.Islands);
Console.WriteLine($"Most islands: {most} at tide {answers.Where(a => a.Value.Islands == most).Min(a => a.Key)}");

void Join(int a, int b)
{
    if (size[b] == 0) return;
    (a, b) = (Find(a), Find(b));
    if (a == b) return;
    if (size[a] < size[b]) (a, b) = (b, a);
    parent[b] = a;
    size[a] += size[b];
    largest = Math.Max(largest, size[a]);
    islands--;
}

int Find(int x)
{
    while (parent[x] != x) x = parent[x] = parent[parent[x]];
    return x;
}
` + read };
  })();

  (function () {
    var read = C`
// one line of scores, or: made DAYS SEED
static int[] Read()
{
    string[] p = (Console.ReadLine() ?? "").Split(' ');
    return p[0] == "made" ? Made(int.Parse(p[1]), int.Parse(p[2]), -100, 100) : p.Select(int.Parse).ToArray();
}
` + GEN;
    A["k-d3a-block"] = { unit: "D3A", lesson: "D3.5", kind: "algorithm", title: "The training block", tier: "stretch", minutes: 35,
      concepts: ["window-extremes", "running-totals"], requires: ["affordable-cost", "slow-oracle"],
      statement: ["A coach gives every day of last year a score. A bad day scores below zero. She looks for the best **block**: days in a row, at least `low` and at most `high` of them, with the highest total. The first line holds `low` and `high`, the second the scores.", { ol: [
        "Print `Best: T`, the highest total a block can have. It may be negative.",
        "Print `Days A to B`, counted from 1. If several blocks have that total, take the one that ends first; if that still leaves several, the shortest.",
        "If there are fewer than `low` days, print only `Too few days`."
      ] }, "The largest test has 100,000 days, and blocks of 500 to 5,000 days."],
      starter: C`int[] limits = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
int low = limits[0], high = limits[1];
int[] scores = Read();

// your code here
` + read,
      examples: [{ stdin: "2 3\n4 -1 3 5 -9 6", out: "Best: 8\nDays 3 to 4" }, { stdin: "3 5\n4 4", out: "Too few days" }],
      hidden: [{ stdin: "1 1\n-3 -1 -2", out: "Best: -1\nDays 2 to 2" }, { stdin: "2 4\n-5 -4 -3 -2", out: "Best: -5\nDays 3 to 4" }, { stdin: "1 5\n0 0 7 0 0", out: "Best: 7\nDays 3 to 3" }, { stdin: "2 3\n10 -20 5 5 -1 6", out: "Best: 10\nDays 3 to 4" }, { stdin: "4 4\n1 2 3 4", out: "Best: 10\nDays 1 to 4" }, { stdin: "500 5000\nmade 100000 17", out: "Best: 7537\nDays 91982 to 94590" }],
      hints: ["Any block's total is one subtraction: totals[end] - totals[start]. That leaves up to 4,501 starts for each end, which is still 450 million.",
        "For a fixed end you want the SMALLEST totals[start] among the starts from end - high to end - low. When the end moves on, that range moves on by one as well.",
        "Keep a line of starts whose totals rise. A new start throws out every one at the back whose total is not smaller; the front leaves when it is too old. The front is then the best start."],
      answer: C`// Pattern: running totals, and the smallest of them in a moving window: a
// line of candidates in which a beaten one is thrown out.
// Cost: O(n) time, O(n) space. Every start enters and leaves the line once.
int[] limits = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
int low = limits[0], high = limits[1];
int[] scores = Read();

var totals = new long[scores.Length + 1];
for (int i = 0; i < scores.Length; i++) totals[i + 1] = totals[i] + scores[i];

var starts = new LinkedList<int>();        // their totals rise from front to back
long best = long.MinValue;
int from = 0, to = 0;
for (int end = low; end < totals.Length; end++)
{
    int start = end - low;                 // the start that has just become allowed
    while (starts.Last != null && totals[starts.Last.Value] >= totals[start]) starts.RemoveLast();
    starts.AddLast(start);
    if (starts.First!.Value < end - high) starts.RemoveFirst();
    long total = totals[end] - totals[starts.First!.Value];
    if (total > best) (best, from, to) = (total, starts.First.Value + 1, end);
}
Console.WriteLine(to == 0 ? "Too few days" : $"Best: {best}\nDays {from} to {to}");
` + read };
  })();

  K.add({ katas: A });
})();

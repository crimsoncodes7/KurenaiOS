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

  /* ================================================================
     D3C · Dynamic programming and text
     ================================================================ */
  var D = {};

  D["k-d3c-rhythms"] = { unit: "D3C", lesson: "D3.11", kind: "algorithm", title: "Rhythms of n beats", tier: "warm-up", minutes: 20,
    concepts: ["dp-recurrence", "dp-table"], requires: ["small-examples", "modulo"],
    statement: ["A drummer fills exactly `n` beats with three sounds: a **tap** lasts 1 beat, a **stroke** 2 beats and a **roll** 4 beats. Two rolls may never come one straight after the other. Two rhythms differ if their sounds differ or come in another order: tap stroke is not stroke tap.", { ol: [
      "Print `Rhythms: R`, the number of rhythms of exactly n beats.",
      "Print `Ending in a roll: E`, how many of them end in a roll."
    ] }, "Print both numbers as remainders after division by 1,000,000,007, because they grow fast. For 0 beats there is one rhythm, the empty one, and it does not end in a roll. The largest test has 100,000 beats."],
    starter: C`int n = int.Parse(Console.ReadLine() ?? "0");
const int Mod = 1_000_000_007;

// your code here
`,
    examples: [{ stdin: "4", out: "Rhythms: 6\nEnding in a roll: 1" }, { stdin: "8", out: "Rhythms: 54\nEnding in a roll: 5" }],
    hidden: [{ stdin: "0", out: "Rhythms: 1\nEnding in a roll: 0" }, { stdin: "1", out: "Rhythms: 1\nEnding in a roll: 0" }, { stdin: "3", out: "Rhythms: 3\nEnding in a roll: 0" }, { stdin: "5", out: "Rhythms: 10\nEnding in a roll: 1" }, { stdin: "40", out: "Rhythms: 878866941\nEnding in a roll: 281013634" }, { stdin: "100000", out: "Rhythms: 896011014\nEnding in a roll: 830456827" }],
    hints: ["Ask about the LAST sound of a rhythm. Before a tap there is any rhythm of n - 1 beats; before a stroke any of n - 2. What may stand before a roll?",
      "One number a cell is not enough: keep the rhythms that end in a roll apart from the others.",
      "other[i] = all(i - 1) + all(i - 2) and roll[i] = other[i - 4], where all(i) = other[i] + roll[i] and other[0] = 1. Take % Mod after every sum, in long."],
    answer: C`// Pattern: dynamic programming over the length, with the last sound as part
// of the state.
// Cost: O(n) time, O(n) space.
int n = int.Parse(Console.ReadLine() ?? "0");
const int Mod = 1_000_000_007;

long[] roll = new long[n + 1], other = new long[n + 1];
other[0] = 1;
for (int i = 1; i <= n; i++)
{
    long before1 = other[i - 1] + roll[i - 1];
    long before2 = i >= 2 ? other[i - 2] + roll[i - 2] : 0;
    other[i] = (before1 + before2) % Mod;
    roll[i] = i >= 4 ? other[i - 4] : 0;
}
Console.WriteLine($"Rhythms: {(other[n] + roll[n]) % Mod}");
Console.WriteLine($"Ending in a roll: {roll[n]}");` };

  D["k-d3c-packs"] = { unit: "D3C", lesson: "D3.13", kind: "algorithm", title: "Screws come in packs", tier: "warm-up", minutes: 20,
    concepts: ["fewest-pieces", "dp-table"], requires: ["small-examples", "array-loop"],
    statement: ["A shop sells screws only in full packs, in a few sizes, and has as many of each pack as you like. You need `need` screws and may buy more, but not fewer. The first line is `need`, the second the pack sizes.", { ol: [
      "Print `Buy B, left over L`: buy as few screws too many as possible.",
      "Print `Packs: P`, the fewest packs that hold exactly B screws."
    ] }, "If you need 0 screws, you buy nothing. The largest test needs 50,000 screws."],
    starter: C`int need = int.Parse(Console.ReadLine() ?? "0");
int[] packs = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();

// your code here
`,
    examples: [{ stdin: "11\n5 8", out: "Buy 13, left over 2\nPacks: 2" }, { stdin: "24\n1 12 20", out: "Buy 24, left over 0\nPacks: 2" }],
    hidden: [{ stdin: "0\n10 25", out: "Buy 0, left over 0\nPacks: 0" }, { stdin: "3\n50", out: "Buy 50, left over 47\nPacks: 1" }, { stdin: "31\n30 12 9", out: "Buy 33, left over 2\nPacks: 3" }, { stdin: "7\n6 10 14", out: "Buy 10, left over 3\nPacks: 1" }, { stdin: "50000\n997 411 1203 730 88", out: "Buy 50000, left over 0\nPacks: 45" }],
    hints: ["Taking the largest pack first fails on the second example: 20 and then four single screws are five packs.",
      "Which totals can be bought at all, and with how few packs? Ask it for every total from 0 up.",
      "fewest[t] is 1 + the smallest fewest[t - size] over the sizes that fit, or a large \"impossible\" value. The answer is the first possible total from need on; it is below need + the smallest size."],
    answer: C`// Pattern: the fewest pieces for every total, then the first total that is
// possible and large enough.
// Cost: O((n + p) × s) time for s sizes, the smallest of them p; O(n + p) space.
int need = int.Parse(Console.ReadLine() ?? "0");
int[] packs = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();

const int Impossible = 1_000_000_000;
int[] fewest = new int[need + packs.Min()];
Array.Fill(fewest, Impossible);
fewest[0] = 0;
for (int t = 1; t < fewest.Length; t++)
    foreach (int size in packs)
        if (size <= t) fewest[t] = Math.Min(fewest[t], fewest[t - size] + 1);

int buy = need;
while (fewest[buy] >= Impossible) buy++;
Console.WriteLine($"Buy {buy}, left over {buy - need}");
Console.WriteLine($"Packs: {fewest[buy]}");` };

  (function () {
    var read = C`
// one strip a line, or: made LETTERS A_COUNT, which builds a strip that
// repeats one letter
static string Read()
{
    string line = Console.ReadLine() ?? "";
    if (!line.StartsWith("made ")) return line;
    int[] p = line.Split(' ').Skip(1).Select(int.Parse).ToArray();
    return new string('A', p[1]) + new string('B', p[0] - p[1]);
}
`;
    D["k-d3c-strips"] = { unit: "D3C", lesson: "D3.14", kind: "algorithm", title: "Two torn strips", tier: "warm-up", minutes: 25,
      concepts: ["prefix-table", "kmp-search"], requires: ["naive-search", "string-methods"],
      statement: ["A printer was stopped and started again, so the **end** of the left strip may show the same letters as the **start** of the right strip. You want to glue the two together and lay the shared letters over each other. The starter reads the left strip and then the right one.", { ol: [
        "Print `Shared: N`, the largest number of letters that the end of the left strip and the start of the right strip have in common. It may be 0, or a whole strip.",
        "Print `Glued: TEXT`, the text with the shared letters printed once. If it is longer than 40 letters, print `Glued: N letters` instead."
      ] }, "The largest test has two strips of 100,000 letters."],
      starter: C`string left = Read(), right = Read();

// your code here
` + read,
      examples: [{ stdin: "THE LAST TRAIN\nTRAIN LEAVES AT NINE", out: "Shared: 5\nGlued: THE LAST TRAIN LEAVES AT NINE" }, { stdin: "ABAB\nABABC", out: "Shared: 4\nGlued: ABABC" }],
      hidden: [{ stdin: "CAT\nDOG", out: "Shared: 0\nGlued: CATDOG" }, { stdin: "AAA\nAA", out: "Shared: 2\nGlued: AAA" }, { stdin: "XABCABD\nABCABDY", out: "Shared: 6\nGlued: XABCABDY" }, { stdin: "ABABA\nBABAB", out: "Shared: 4\nGlued: ABABAB" }, { stdin: "BANANA\nNAN", out: "Shared: 2\nGlued: BANANAN" }, { stdin: "0123456789012345678901234567890\n12345678901234567890", out: "Shared: 20\nGlued: 0123456789012345678901234567890" }, { stdin: "made 100000 100000\nmade 100000 50000", out: "Shared: 50000\nGlued: 150000 letters" }],
      hints: ["Trying 100,000 letters, then 99,999, and so on compares the same letters again and again. After a mismatch you already know a lot about the end of the left strip.",
        "Read the left strip once, from left to right, and always know how many letters of the right strip you have just matched. What is that number when the left strip ends?",
        "Build the prefix table of the right strip and run a KMP search through the left one. If the whole right strip has matched and the left one goes on, fall back to prefix[k - 1] first. The last k is the answer."],
      answer: C`// Pattern: a KMP search for the right strip in the left one; the match that
// is still going on when the text ends is the overlap.
// Cost: O(l + r) time, O(r) space.
string left = Read(), right = Read();

int[] prefix = new int[right.Length];
for (int i = 1, m = 0; i < right.Length; i++)
{
    while (m > 0 && right[i] != right[m]) m = prefix[m - 1];
    if (right[i] == right[m]) m++;
    prefix[i] = m;
}

int k = 0;
foreach (char c in left)
{
    if (k == right.Length) k = prefix[k - 1];
    while (k > 0 && c != right[k]) k = prefix[k - 1];
    if (c == right[k]) k++;
}
string glued = left + right[k..];
Console.WriteLine($"Shared: {k}");
Console.WriteLine(glued.Length <= 40 ? $"Glued: {glued}" : $"Glued: {glued.Length} letters");
` + read };
  })();

  (function () {
    var read = C`
// one line of tolls (it may be empty), or: made STONES SEED
static int[] Read()
{
    string[] p = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
    return p.Length > 0 && p[0] == "made" ? Made(int.Parse(p[1]), int.Parse(p[2]), 1, 1_000_000) : p.Select(int.Parse).ToArray();
}
` + GEN;
    D["k-d3c-stones"] = { unit: "D3C", lesson: "D3.11", kind: "algorithm", title: "Stones across the river", tier: "core", minutes: 30,
      concepts: ["dp-recurrence", "dp-rebuild"], requires: ["dp-table", "small-examples"],
      statement: ["Stones 1 to n lie in a line between two banks of a river. A troll asks a toll for every stone you step on. You hop forwards by 1, 2 or 3 places: from the near bank a hop of 1 lands on stone 1, and the far bank is one place after stone n. After a hop of 3 you are out of breath, so the next hop must be a hop of 1. The starter reads the tolls.", { ol: [
        "Print `Toll: T`, the least you can pay to cross.",
        "Print `By way of: ` and the numbers of the stones you step on, with spaces between them: the first ten of them if there are more. Print `none` if you touch no stone."
      ] }, "In every test only one crossing is the cheapest. The largest has 50,000 stones with tolls of up to 1,000,000."],
      starter: C`int[] tolls = Read();       // tolls[0] belongs to stone 1

// your code here
` + read,
      examples: [{ stdin: "4 1 9 9 2 8", out: "Toll: 10\nBy way of: 2 4" }, { stdin: "7 5", out: "Toll: 0\nBy way of: none" }],
      hidden: [{ stdin: "", out: "Toll: 0\nBy way of: none" }, { stdin: "9 9 1", out: "Toll: 1\nBy way of: 3" }, { stdin: "50 60 3 40 5", out: "Toll: 43\nBy way of: 3 4" }, { stdin: "8 8 1 20 20 1 20 20 1 7", out: "Toll: 30\nBy way of: 3 4 6 9 10" }, { stdin: "made 50000 12", out: "Toll: 8510713992\nBy way of: 3 4 6 9 10 13 14 16 19 20" }],
      hints: ["The cheapest way to stone i depends on more than i: it matters whether you arrived there out of breath.",
        "Two costs for each place: fresh[i], after a hop of 1 or 2, and tired[i], after a hop of 3. Which of them may each hop start from?",
        "fresh[i] = toll + the least of fresh[i - 1], tired[i - 1] and fresh[i - 2]; tired[i] = toll + fresh[i - 3]. To find the stones, walk back from the far bank and ask at every place which of these it came from."],
      answer: C`// Pattern: dynamic programming with two states a place, and a walk back.
// Cost: O(n) time, O(n) space.
int[] tolls = Read();       // tolls[0] belongs to stone 1

const long Never = long.MaxValue / 4;
int bank = tolls.Length + 1;
long[] fresh = new long[bank + 1], tired = new long[bank + 1];
tired[0] = Never;
for (int i = 1; i <= bank; i++)
{
    long toll = i == bank ? 0 : tolls[i - 1];
    fresh[i] = toll + Math.Min(Math.Min(fresh[i - 1], tired[i - 1]), i >= 2 ? fresh[i - 2] : Never);
    tired[i] = i >= 3 ? toll + fresh[i - 3] : Never;
}

var stones = new List<int>();
int at = bank;
bool isTired = tired[bank] < fresh[bank];
while (at > 0)
{
    long before = (isTired ? tired[at] : fresh[at]) - (at == bank ? 0 : tolls[at - 1]);
    if (isTired) (at, isTired) = (at - 3, false);
    else if (fresh[at - 1] == before) at--;
    else if (tired[at - 1] == before) (at, isTired) = (at - 1, true);
    else at -= 2;
    if (at > 0) stones.Add(at);
}
stones.Reverse();
Console.WriteLine($"Toll: {Math.Min(fresh[bank], tired[bank])}");
Console.WriteLine("By way of: " + (stones.Count == 0 ? "none" : string.Join(" ", stones.Take(10))));
` + read };
  })();

  (function () {
    var read = C`
// one line of words, or: made WORDS LENGTH SEED
static string[] Read()
{
    string[] p = (Console.ReadLine() ?? "").Split(' ');
    if (p[0] != "made") return p;
    int length = int.Parse(p[2]);
    return Made(int.Parse(p[1]) * length, int.Parse(p[3]), 0, 25).Select(x => (char)('a' + x)).Chunk(length).Select(w => new string(w)).ToArray();
}
` + GEN;
    D["k-d3c-slips"] = { unit: "D3C", lesson: "D3.12", kind: "algorithm", title: "A slip of the finger", tier: "core", minutes: 30,
      concepts: ["edit-distance", "dp-one-row"], requires: ["string-methods", "affordable-cost"],
      statement: ["A phone guesses which word you meant. A finger that lands one key to the left or right is a small slip; anything else is a larger one. The cost of turning the typed word into a known word is the least total of these steps: change a letter into its **neighbour in the same row of the keyboard**, 1; change it into any other letter, 3; put in a missing letter, 2; take out an extra letter, 2. The starter reads the typed word and the known words, all in small letters.", { ol: [
        "Print `Meant: WORD, cost C` for the known word with the lowest cost. If several are equal, the first of them in the list.",
        "Print `Close: N`, the number of known words whose cost is at most C + 1, the best word included."
      ] }, "The largest test has 1,000 known words of 10 letters."],
      starter: C`string[] rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
string typed = Console.ReadLine() ?? "";
string[] known = Read();

// your code here
` + read,
      examples: [{ stdin: "gello\nyellow hello jelly", out: "Meant: hello, cost 1\nClose: 1" }, { stdin: "traib\ntrain trail tail", out: "Meant: train, cost 1\nClose: 1" }],
      hidden: [{ stdin: "a\nb q s", out: "Meant: s, cost 1\nClose: 1" }, { stdin: "word\nword wird sword", out: "Meant: word, cost 0\nClose: 2" }, { stdin: "ab\nba cd", out: "Meant: ba, cost 4\nClose: 1" }, { stdin: "post\npot pots lost", out: "Meant: pot, cost 2\nClose: 2" }, { stdin: "p\na", out: "Meant: a, cost 3\nClose: 1" }, { stdin: "qwertyuiop\nmade 1000 10 5", out: "Meant: ieteytgioa, cost 16\nClose: 3" }],
      hints: ["For two last letters there are three choices: turn one into the other, or treat one of them as extra or missing. Each choice leaves a smaller question of the same kind.",
        "d[i, j] is the cost of turning the first i typed letters into the first j letters of the word. The first row is 0 2 4 …, and so is the first column.",
        "Work out the price of a change in a method of its own: 0 for equal letters, 1 for neighbours, 3 otherwise. Two letters are neighbours if one of the three rows holds them side by side, in either order."],
      answer: C`// Pattern: edit distance with prices of its own, one row at a time.
// Cost: O(w × a × b) time for w words, with a and b the lengths; O(b) space.
string[] rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
string typed = Console.ReadLine() ?? "";
string[] known = Read();

int[] costs = known.Select(word => Cost(typed, word)).ToArray();
int best = costs.Min();
Console.WriteLine($"Meant: {known[Array.IndexOf(costs, best)]}, cost {best}");
Console.WriteLine($"Close: {costs.Count(c => c <= best + 1)}");

int Cost(string a, string b)
{
    int[] row = Enumerable.Range(0, b.Length + 1).Select(j => 2 * j).ToArray();
    for (int i = 1; i <= a.Length; i++)
    {
        int diagonal = row[0];
        row[0] = 2 * i;
        for (int j = 1; j <= b.Length; j++)
        {
            int above = row[j];
            row[j] = Math.Min(diagonal + Change(a[i - 1], b[j - 1]), 2 + Math.Min(above, row[j - 1]));
            diagonal = above;
        }
    }
    return row[^1];
}

int Change(char x, char y)
{
    if (x == y) return 0;
    foreach (string r in rows)
    {
        int at = r.IndexOf(x), to = r.IndexOf(y);
        if (at >= 0 && to >= 0) return Math.Abs(at - to) == 1 ? 1 : 3;
    }
    return 3;
}
` + read };
  })();

  D["k-d3c-stamps"] = { unit: "D3C", lesson: "D3.13", kind: "algorithm", title: "Room for so many stamps", tier: "core", minutes: 30,
    concepts: ["counting-totals", "fewest-pieces"], requires: ["dp-table", "knapsack-order"],
    statement: ["A parcel must carry stamps worth **exactly** `price` pence, and its label has room for at most `room` stamps. The post office sells a few values, all different, as many of each as you like. The first line holds `price` and `room`, the second the values.", { ol: [
      "Print `Ways: W`, the number of selections that fit. Only how many of each value you use counts, not the order in which you stick them on.",
      "Print `Fewest stamps: F`.",
      "If no selection fits, print only `No way`."
    ] }, "The largest test has a price of 1,000 and room for 40 stamps. W fits in a long."],
    starter: C`int[] first = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
int price = first[0], room = first[1];
int[] values = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();

// your code here
`,
    examples: [{ stdin: "10 4\n1 2 5", out: "Ways: 2\nFewest stamps: 2" }, { stdin: "10 1\n1 2 5", out: "No way" }],
    hidden: [{ stdin: "7 7\n1", out: "Ways: 1\nFewest stamps: 7" }, { stdin: "7 6\n1", out: "No way" }, { stdin: "3 100\n2 4", out: "No way" }, { stdin: "12 3\n6 4 3", out: "Ways: 3\nFewest stamps: 2" }, { stdin: "30 10\n1 10 25 5", out: "Ways: 9\nFewest stamps: 2" }, { stdin: "1000 40\n2 11 25 40 60 75 90 100", out: "Ways: 96196\nFewest stamps: 10" }],
    hints: ["The number of ways to make each total is a table you know. What has to be added to its question, so that the stamps are counted as well?",
      "ways[s, t]: the selections of exactly s stamps worth t. One more stamp of value v comes from ways[s - 1, t - v].",
      "Let the values be the OUTER loop, or every order is counted. W is the sum of ways[s, price] over s from 0 to room; the first s where it is not 0 is F."],
    answer: C`// Pattern: counting totals, with the number of pieces as a second index.
// Cost: O(v × r × p) time for v values, room r and price p; O(r × p) space.
int[] first = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
int price = first[0], room = first[1];
int[] values = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();

var ways = new long[room + 1, price + 1];
ways[0, 0] = 1;
foreach (int v in values)
    for (int s = 1; s <= room; s++)
        for (int t = v; t <= price; t++)
            ways[s, t] += ways[s - 1, t - v];

long all = 0;
int fewest = -1;
for (int s = 0; s <= room; s++)
{
    all += ways[s, price];
    if (fewest < 0 && all > 0) fewest = s;
}
Console.WriteLine(fewest < 0 ? "No way" : $"Ways: {all}\nFewest stamps: {fewest}");` };

  (function () {
    var read = C`
// one shift a line, "START END", until an empty line; or: made SHIFTS SEED
static List<(int Start, int End)> Read()
{
    var shifts = new List<(int, int)>();
    while (Console.ReadLine() is string line && line != "")
    {
        string[] p = line.Split(' ');
        if (p[0] != "made")
        {
            shifts.Add((int.Parse(p[0]), int.Parse(p[1])));
            continue;
        }
        int n = int.Parse(p[1]);
        int[] start = Made(n, int.Parse(p[2]), 0, 1_000_000_000), length = Made(n, int.Parse(p[2]) + 1, 1, 400_000);
        for (int i = 0; i < n; i++) shifts.Add((start[i], start[i] + length[i]));
    }
    return shifts;
}
` + GEN;
    D["k-d3c-lifeguards"] = { unit: "D3C", lesson: "D3.15", kind: "algorithm", title: "Enough eyes on the pool", tier: "core", minutes: 30,
      concepts: ["event-sweep", "pattern-clues"], requires: ["sorting", "tuple"],
      statement: ["A pool is open from second `open` to second `close` and needs at least `need` lifeguards at every moment. A shift `START END` covers every moment from START up to, but not including, END; it may begin before the pool opens or end after it closes. The first line holds `open`, `close` and `need`; the starter reads the shifts.", { ol: [
        "Print `Short for S seconds`: how long, while it is open, the pool has too few lifeguards.",
        "Print `Longest gap: A to B`, the longest time without a break in which there are too few. If several are equally long, the first of them.",
        "If there are always enough, print only `Never short`."
      ] }, "The largest test has 20,000 shifts and is open for a thousand million seconds, so you cannot walk through it second by second."],
      starter: C`int[] first = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
int open = first[0], close = first[1], need = first[2];
var shifts = Read();

// your code here
` + read,
      examples: [{ stdin: "0 100 2\n0 60\n20 100\n50 90", out: "Short for 30 seconds\nLongest gap: 0 to 20" }, { stdin: "10 20 1\n5 15\n15 25", out: "Never short" }],
      hidden: [{ stdin: "0 50 1", out: "Short for 50 seconds\nLongest gap: 0 to 50" }, { stdin: "10 40 1\n0 5\n45 60\n20 30", out: "Short for 20 seconds\nLongest gap: 10 to 20" }, { stdin: "0 30 2\n0 10\n5 20\n10 12\n20 30", out: "Short for 23 seconds\nLongest gap: 12 to 30" }, { stdin: "0 10 3\n0 10\n0 10\n4 6\n4 5", out: "Short for 8 seconds\nLongest gap: 0 to 4" }, { stdin: "0 1000000000 3\nmade 20000 41", out: "Short for 252015152 seconds\nLongest gap: 504389430 to 505356375" }],
      hints: ["The number of lifeguards changes only when a shift starts or ends. Nothing happens in between.",
        "Put every start and every end in one sorted list of (time, change). Between two times that follow each other the number stays the same.",
        "A gap may run on across a change: with 1 and then 0 of the 2 you need, it is still one gap. Note where the gap began, and close it only when there are enough again, or when the pool closes. Clip every time to the opening hours."],
      answer: C`// Pattern: an event sweep over the starts and ends of the shifts.
// Cost: O(n log n) time for the sort, O(n) space.
int[] first = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
int open = first[0], close = first[1], need = first[2];
var shifts = Read();

var events = new List<(int Time, int Change)> { (close, 0) };
foreach (var (start, end) in shifts)
{
    events.Add((Math.Clamp(start, open, close), 1));
    events.Add((Math.Clamp(end, open, close), -1));
}
events.Sort();

int here = 0, before = open, gapStart = -1, bestFrom = 0, bestTo = 0;
long total = 0;
foreach (var (time, change) in events)
{
    if (time > before)                       // nothing changed from before to time
    {
        if (here >= need) gapStart = -1;
        else
        {
            total += time - before;
            if (gapStart < 0) gapStart = before;
            if (time - gapStart > bestTo - bestFrom) (bestFrom, bestTo) = (gapStart, time);
        }
        before = time;
    }
    here += change;
}
Console.WriteLine(total == 0 ? "Never short" : $"Short for {total} seconds\nLongest gap: {bestFrom} to {bestTo}");
` + read };
  })();

  (function () {
    var read = C`
// the rows of the map; or: made ROWS COLUMNS SEED
static string[] Read()
{
    var map = new List<string>();
    while (Console.ReadLine() is string line && line != "") map.Add(line);
    if (!map[0].StartsWith("made ")) return map.ToArray();
    int[] p = map[0].Split(' ').Skip(1).Select(int.Parse).ToArray();
    char[] cells = Made(p[0] * p[1], p[2], 0, 99).Select(x => x < 27 ? '#' : '.').ToArray();
    (cells[0], cells[^1]) = ('S', 'G');
    return cells.Chunk(p[1]).Select(row => new string(row)).ToArray();
}
` + GEN;
    D["k-d3c-robot"] = { unit: "D3C", lesson: "D3.15", kind: "algorithm", title: "Turn, then go", tier: "core", minutes: 30,
      concepts: ["hidden-graph", "pattern-clues"], requires: ["queue", "grid", "tuple"],
      statement: ["A robot knows three commands: `F` moves it one square the way it faces, `L` turns it a quarter to the left on the spot and `R` a quarter to the right. It cannot leave the map or enter a `#`. It starts on `S`, **facing the top** of the map, and must reach `G`; which way it faces then does not matter. The starter reads the map.", { ol: [
        "Print `Commands: N`, the fewest commands that bring it to `G`, or `Commands: none` if it cannot get there.",
        "Print `Squares: M`, the number of squares it can visit at all, `S` included."
      ] }, "The largest test has 8,100 squares."],
      starter: C`string[] map = Read();

// your code here
` + read,
      examples: [{ stdin: ".G\nS.", out: "Commands: 3\nSquares: 4" }, { stdin: "S.#G\n..#.", out: "Commands: none\nSquares: 4" }],
      hidden: [{ stdin: "SG", out: "Commands: 2\nSquares: 2" }, { stdin: "S\nG", out: "Commands: 3\nSquares: 2" }, { stdin: "GS", out: "Commands: 2\nSquares: 2" }, { stdin: "....\n.##.\nS#G.", out: "Commands: 11\nSquares: 9" }, { stdin: "G...\n.#.#\n...S", out: "Commands: 7\nSquares: 10" }, { stdin: "made 90 90 2", out: "Commands: 219\nSquares: 5719" }],
      hints: ["The fewest squares do not give the fewest commands: a longer way with fewer turns can win. So the square alone does not say where you are.",
        "A situation is a square AND a direction. From each there are at most three moves, all costing one command.",
        "Number the directions 0 to 3 clockwise: R is (d + 1) % 4 and L is (d + 3) % 4. Go out step by step from (S, 0); the first time any direction stands on G gives N. Count squares, not situations, for M."],
      answer: C`// Pattern: a hidden graph: BFS over (square, direction).
// Cost: O(squares) time and space, with four situations a square.
string[] map = Read();

int rows = map.Length, cols = map[0].Length;
int[] down = [-1, 0, 1, 0], across = [0, 1, 0, -1];          // top, right, bottom, left
int startRow = Array.FindIndex(map, row => row.Contains('S'));

var steps = new Dictionary<(int Row, int Col, int Facing), int> { [(startRow, map[startRow].IndexOf('S'), 0)] = 0 };
var queue = new Queue<(int Row, int Col, int Facing)>(steps.Keys);
var squares = new HashSet<(int, int)>();
int commands = -1;
while (queue.TryDequeue(out var now))
{
    var (row, col, facing) = now;
    squares.Add((row, col));
    if (commands < 0 && map[row][col] == 'G') commands = steps[now];
    Visit((row, col, (facing + 1) % 4));
    Visit((row, col, (facing + 3) % 4));
    int r = row + down[facing], c = col + across[facing];
    if (r >= 0 && r < rows && c >= 0 && c < cols && map[r][c] != '#') Visit((r, c, facing));

    void Visit((int, int, int) next)
    {
        if (steps.TryAdd(next, steps[now] + 1)) queue.Enqueue(next);
    }
}
Console.WriteLine(commands < 0 ? "Commands: none" : $"Commands: {commands}");
Console.WriteLine($"Squares: {squares.Count}");
` + read };
  })();

  D["k-d3c-forbidden"] = { unit: "D3C", lesson: "D3.14", kind: "algorithm", title: "The forbidden code", tier: "stretch", minutes: 35,
    concepts: ["prefix-table", "kmp-search"], requires: ["dp-recurrence", "dp-table", "small-examples"],
    statement: ["A lock's passwords have exactly `n` digits, each from 0 to 9. After a break-in, no password may **contain** a certain code: its digits one straight after the other, anywhere in the password. The first line is n, the second the code.", { ol: [
      "Print `Allowed: A`, the number of passwords that do not contain the code.",
      "Print `Refused: R`, the number of those that do."
    ] }, "Print both as remainders after division by 1,000,000,007. The largest test has passwords of 2,000 digits and a code of 12."],
    starter: C`int n = int.Parse(Console.ReadLine() ?? "0");
string code = Console.ReadLine() ?? "";
const int Mod = 1_000_000_007;

// your code here
`,
    examples: [{ stdin: "2\n7", out: "Allowed: 81\nRefused: 19" }, { stdin: "3\n11", out: "Allowed: 981\nRefused: 19" }],
    hidden: [{ stdin: "3\n12", out: "Allowed: 980\nRefused: 20" }, { stdin: "2\n123", out: "Allowed: 100\nRefused: 0" }, { stdin: "4\n4444", out: "Allowed: 9999\nRefused: 1" }, { stdin: "4\n121", out: "Allowed: 9980\nRefused: 20" }, { stdin: "9\n5", out: "Allowed: 387420489\nRefused: 612579511" }, { stdin: "2000\n121121121121", out: "Allowed: 134699532\nRefused: 507651672" }],
    hints: ["11 and 12 give different answers for 3 digits, so counting places and powers of ten goes wrong: a code can overlap itself.",
      "Write a password digit by digit. The only thing worth remembering is how many digits of the code its end already matches. That is a number k from 0 to the code's length.",
      "count[k] is the number of passwords so far whose end matches k digits. For every k and every digit d the new k comes from the prefix table, as in a KMP search; reaching the full length means refused, so do not count it."],
    answer: C`// Pattern: dynamic programming over the states of a KMP search: how much of
// the code the password's end matches.
// Cost: O(10 × n × c) time for a code of c digits, O(c) space.
int n = int.Parse(Console.ReadLine() ?? "0");
string code = Console.ReadLine() ?? "";
const int Mod = 1_000_000_007;

int[] prefix = new int[code.Length];
for (int i = 1, m = 0; i < code.Length; i++)
{
    while (m > 0 && code[i] != code[m]) m = prefix[m - 1];
    if (code[i] == code[m]) m++;
    prefix[i] = m;
}

// after[k, d]: how much is matched when digit d follows a match of k
int[,] after = new int[code.Length, 10];
for (int k = 0; k < code.Length; k++)
    for (int d = 0; d < 10; d++)
        after[k, d] = code[k] == '0' + d ? k + 1 : k == 0 ? 0 : after[prefix[k - 1], d];

long[] count = new long[code.Length];
count[0] = 1;                                   // the empty password
long all = 1;
for (int length = 1; length <= n; length++)
{
    long[] next = new long[code.Length];
    for (int k = 0; k < code.Length; k++)
        for (int d = 0; d < 10; d++)
        {
            int to = after[k, d];
            if (to < code.Length) next[to] += count[k];
        }
    for (int k = 0; k < code.Length; k++) next[k] %= Mod;
    count = next;
    all = all * 10 % Mod;
}
long allowed = count.Sum() % Mod;
Console.WriteLine($"Allowed: {allowed}");
Console.WriteLine($"Refused: {(all - allowed + Mod) % Mod}");` };

  (function () {
    var read = C`
// one line of temperatures, or: made DAYS SEED
static int[] Read()
{
    string[] p = (Console.ReadLine() ?? "").Split(' ');
    return p[0] == "made" ? Made(int.Parse(p[1]), int.Parse(p[2]), -20, 20) : p.Select(int.Parse).ToArray();
}
` + GEN;
    D["k-d3c-average"] = { unit: "D3C", lesson: "D3.15", kind: "algorithm", title: "Warm enough on average", tier: "stretch", minutes: 35,
      concepts: ["waiting-stack", "pattern-clues"], requires: ["running-totals", "affordable-cost", "slow-oracle"],
      statement: ["A plant thrives over a stretch of days if the **average** temperature of the stretch is at least `mean` degrees. Single days may be colder. The first line is `mean`, a whole number; the second the temperature of each day.", { ol: [
        "Print `Longest: N`, the length of the longest stretch in which it thrives.",
        "Print `Days A to B`, counted from 1. If several stretches are equally long, the first of them.",
        "If there is no such stretch, print only `Too cold`."
      ] }, "The largest test has 100,000 days."],
      starter: C`int mean = int.Parse(Console.ReadLine() ?? "0");
int[] days = Read();

// your code here
` + read,
      examples: [{ stdin: "5\n1 9 4 2 6 3 8", out: "Longest: 6\nDays 2 to 7" }, { stdin: "10\n3 9 9", out: "Too cold" }],
      hidden: [{ stdin: "4\n4", out: "Longest: 1\nDays 1 to 1" }, { stdin: "0\n-1 -1 5 -1 -1 -1", out: "Longest: 6\nDays 1 to 6" }, { stdin: "-3\n-9 -2 -4 -9 -3 -3", out: "Longest: 2\nDays 2 to 3" }, { stdin: "2\n2 2 2 2", out: "Longest: 4\nDays 1 to 4" }, { stdin: "6\n5 7 0 0 7 5", out: "Longest: 2\nDays 1 to 2" }, { stdin: "1\nmade 100000 28", out: "Longest: 1643\nDays 46375 to 48017" }],
      hints: ["Take `mean` away from every day. The average is high enough exactly when what is left of the stretch adds up to 0 or more, and that is one subtraction of two running totals.",
        "So you look for start < end with totals[start] <= totals[end], as far apart as possible. A start is of no use if an earlier one has a total that is as low or lower.",
        "Put on a stack only the starts whose total is lower than every total before. Then walk the ends from the LAST day backwards: while the start on top fits this end, note the length and pop it. A popped start would only do worse with an earlier end."],
      answer: C`// Pattern: running totals, and a stack of the starts that are worth keeping;
// the ends are read from the back, and each start is answered once.
// Cost: O(n) time, O(n) space.
int mean = int.Parse(Console.ReadLine() ?? "0");
int[] days = Read();

long[] totals = new long[days.Length + 1];
for (int i = 0; i < days.Length; i++) totals[i + 1] = totals[i] + days[i] - mean;

var starts = new Stack<int>();
for (int i = 0; i < totals.Length; i++)
    if (starts.Count == 0 || totals[i] < totals[starts.Peek()]) starts.Push(i);

int longest = 0, from = 0;
for (int end = days.Length; end > 0; end--)
    while (starts.Count > 0 && totals[starts.Peek()] <= totals[end])
    {
        int start = starts.Pop();
        if (end - start > 0 && end - start >= longest) (longest, from) = (end - start, start + 1);
    }
Console.WriteLine(longest == 0 ? "Too cold" : $"Longest: {longest}\nDays {from} to {from + longest - 1}");
` + read };
  })();

  K.add({ katas: A });
  K.add({ katas: D });
})();

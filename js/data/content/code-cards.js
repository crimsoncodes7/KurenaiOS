/* Kurenai OS — data/content/code-cards.js
   Code · retrieval cards for the skills that had none (11 December 2026),
   so every proven skill enters spaced retrieval (KOS.code.prove schedules
   a skill's cards from its first proof). New ids only: the cards in the
   unit files are unchanged. Every variation's program is checked against
   .NET by tools/cs_diff.mjs (20 seeds a card). */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  function pick(r, list) { return list[r(list.length)]; }
  var NAMES = ["Ada", "Kai", "Mei", "Sam", "Noor", "Leo", "Iris", "Ravi", "Zoe", "Tom"];
  var WORDS = ["tea", "kiwi", "lamp", "river", "piano", "cloud", "mango", "orbit"];

  K.add({ cards: {
    /* ---------------- Unit 1 ---------------- */
    "u1-lines": { title: "Write or WriteLine?", lesson: "1.1", concepts: ["program", "writeline", "write"], kind: "predict",
      vary: function (r, n) {
        var a = pick(r, WORDS), b = pick(r, NAMES), c = String(1 + r(9));
        var srcs = [
          "Console.Write(\"" + a + "\");\nConsole.WriteLine(\"" + b + "\");\nConsole.Write(" + c + ");\nConsole.WriteLine();\nConsole.WriteLine(\"end\");",
          "Console.WriteLine(\"" + a + "\");\nConsole.Write(\"" + b + " \");\nConsole.Write(" + c + ");\nConsole.WriteLine(\"!\");",
          "Console.Write(" + c + ");\nConsole.Write(\"-\");\nConsole.WriteLine(" + c + ");\nConsole.WriteLine(\"" + a + "\");"
        ];
        return { prompt: "What does this print?", label: ["Write then WriteLine", "a line, then a joined line", "numbers on one line"][n % 3], params: [], src: srcs[n % 3],
          hint: "Write stays on the line; WriteLine ends it. The statements run top to bottom." };
      } },
    "u1-charstr": { title: "char and string", lesson: "1.2", concepts: ["char-string"], kind: "predict",
      vary: function (r) {
        var name = pick(r, NAMES), ch = name.charAt(0);
        return { prompt: "What does this print?", label: "a char beside a string", params: [],
          src: "char first = '" + ch + "';\nstring name = \"" + name + "\";\nConsole.WriteLine(name + first);\nConsole.WriteLine(name.Length);\nConsole.WriteLine(\"" + ch + "\" + \"!\");",
          hint: "A char is one character in single quotes; joined to a string it becomes text." };
      } },
    "u1-copy": { title: "A variable holds a copy", lesson: "1.3", concepts: ["variables"], kind: "predict",
      vary: function (r) {
        var a = 2 + r(20), y = 1 + r(9), m = 2 + r(3);
        return { prompt: "What does this print?", label: "two variables, then changes", params: [],
          src: "int a = " + a + ";\nint b = a;\na = a + " + y + ";\nb = b * " + m + ";\nConsole.WriteLine(a + \" \" + b);",
          hint: "b = a copies the value at that moment; later changes to a do not reach b." };
      } },
    "u1-var": { title: "What var infers", lesson: "1.3", concepts: ["var"], kind: "predict",
      vary: function (r) {
        var n = 3 + 2 * r(8), h = 1 + r(6);
        return { prompt: "What does this print?", label: "an int and a double, both var", params: [],
          src: "var count = " + n + ";\nvar half = " + h + ".5;\nConsole.WriteLine(count / 2);\nConsole.WriteLine(half * 2);",
          hint: "var takes the type of the value: " + n + " is an int, so / is integer division; " + h + ".5 is a double." };
      } },
    "u1-const": { title: "Using a const", lesson: "1.3", concepts: ["const"], kind: "predict",
      vary: function (r) {
        var per = 4 + r(5), items = per * (1 + r(5)) + r(per);
        return { prompt: "What does this print?", label: "boxes of " + per, params: [],
          src: "const int PerBox = " + per + ";\nint items = " + items + ";\nConsole.WriteLine(items / PerBox + \" boxes, \" + items % PerBox + \" left\");",
          hint: "A const reads like any value of its type; / and % on ints give the whole boxes and the rest." };
      } },
    "u1-prec": { title: "Which operator first?", lesson: "1.4", concepts: ["precedence"], kind: "predict",
      vary: function (r) {
        var a = 2 + r(8), b = 2 + r(6), c = 2 + r(4);
        return { prompt: "What does this print?", label: "the same numbers, three groupings", params: [],
          src: "int a = " + a + ", b = " + b + ", c = " + c + ";\nConsole.WriteLine(a + b * c);\nConsole.WriteLine((a + b) * c);\nConsole.WriteLine(a * b - c * 2 + a % c);",
          hint: "* / % before + -; brackets first; equal ranks go left to right." };
      } },
    "u1-esc": { title: "Escapes in a string", lesson: "1.5", concepts: ["escapes"], kind: "predict",
      vary: function (r, n) {
        var w = pick(r, WORDS), name = pick(r, NAMES);
        var srcs = [
          "Console.WriteLine(\"" + name + " said \\\"" + w + "\\\"\");\nConsole.WriteLine(\"one\\ntwo\");",
          "Console.WriteLine(\"C:\\\\" + w + "\\\\" + name + ".txt\");\nConsole.WriteLine(\"\\\"\" + \"" + w + "\" + \"\\\"\");",
          "Console.Write(\"" + w + "\\n\");\nConsole.WriteLine(\"" + name + "\\\\n\");"
        ];
        return { prompt: "What does this print?", label: ["a quote and a new line", "backslashes and quotes", "a real \\n and a printed one"][n % 3], params: [], src: srcs[n % 3],
          hint: "\\n is a new line, \\\" a quote, \\\\ one backslash." };
      } },
    "u1-double": { title: "double precision", lesson: "1.7", concepts: ["precision"], kind: "predict",
      vary: function (r) {
        var pairs = [["0.1", "0.2", "0.3"], ["0.5", "0.25", "0.75"], ["0.1", "0.7", "0.8"], ["1.5", "2.25", "3.75"]];
        var p = pairs[r(pairs.length)];
        return { prompt: "What does this print?", label: p[0] + " + " + p[1], params: [],
          src: "double a = " + p[0] + ", b = " + p[1] + ";\nConsole.WriteLine(a + b == " + p[2] + ");\nConsole.WriteLine(Math.Round(a + b, 2));",
          hint: "Halves and quarters are exact in binary; tenths are not, so == can fail. Round before comparing." };
      } },
    "u1-decimal": { title: "decimal for money", lesson: "1.7", concepts: ["decimal"], kind: "predict",
      vary: function (r) {
        var pence = 105 + r(890), qty = 2 + r(5);
        var price = Math.floor(pence / 100) + "." + ("0" + pence % 100).slice(-2);
        return { prompt: "What does this print?", label: "a price times " + qty, params: [],
          src: "decimal price = " + price + "m;\nint qty = " + qty + ";\nConsole.WriteLine(price * qty);\nConsole.WriteLine(0.1m + 0.2m == 0.3m);",
          hint: "decimal keeps exact tenths and hundredths, so money adds up as it does on paper." };
      } },
    "u1-ipo": { title: "Input, process, output", lesson: "1.8", concepts: ["ipo"], kind: "write",
      vary: function (r, n) {
        var unit = [["minutes", 60, "h", "m"], ["seconds", 60, "m", "s"], ["pence", 100, "£", "p"]][n % 3];
        var f = function (x) { return unit[0] === "pence" ? "£" + Math.floor(x / 100) + " " + (x % 100) + "p" : Math.floor(x / unit[1]) + unit[2] + " " + (x % unit[1]) + unit[3]; };
        var ins = [unit[1] * (1 + r(4)) + r(unit[1]), r(unit[1]), unit[1] * 3, 0];
        var body = unit[0] === "pence" ? "Console.WriteLine(\"£\" + x / 100 + \" \" + x % 100 + \"p\");" : "Console.WriteLine(x / " + unit[1] + " + \"" + unit[2] + " \" + x % " + unit[1] + " + \"" + unit[3] + "\");";
        return { prompt: "Read a whole number of " + unit[0] + ". Print it as " + (unit[0] === "pence" ? "£pounds and pence, like £3 5p" : "whole " + (unit[2] === "h" ? "hours" : "minutes") + " and the rest, like 2" + unit[2] + " 5" + unit[3]) + ".",
          label: unit[0], params: [unit[0]], starter: "int x = int.Parse(Console.ReadLine());\n",
          cases: ins.map(function (x) { return { stdin: String(x), out: f(x) }; }),
          hint: "Input: one int. Process: / and %. Output: one line.",
          answer: "int x = int.Parse(Console.ReadLine());\n" + body };
      } },

    /* ---------------- Unit 2 ---------------- */
    "u2-compare": { title: "Comparisons into bools", lesson: "2.1", concepts: ["compare", "bool-vars"], kind: "predict",
      vary: function (r) {
        var a = r(12), b = r(12);
        return { prompt: "What does this print?", label: "a = " + a + ", b = " + b, params: [],
          src: "int a = " + a + ", b = " + b + ";\nbool bigger = a > b;\nbool same = a == b;\nConsole.WriteLine(bigger + \" \" + same + \" \" + (a != b));\nConsole.WriteLine(a <= b);",
          hint: "Each comparison is a bool: True or False." };
      } },
    "u2-ifelse": { title: "Two paths", lesson: "2.2", concepts: ["if-else"], kind: "write",
      vary: function (r, n) {
        var t = 12 + r(10), words = [["warm", "cold"], ["pass", "retry"], ["open", "closed"]][n % 3];
        var ins = [t, t - 1, t + 7, 0];
        return { prompt: "Read a number. Print " + words[0] + " if it is at least " + t + ", otherwise " + words[1] + ".", label: words.join(" / ") + " at " + t,
          params: ["threshold " + t], starter: "int x = int.Parse(Console.ReadLine());\n",
          cases: ins.map(function (x) { return { stdin: String(x), out: x >= t ? words[0] : words[1] }; }),
          hint: "At least means >=; the boundary itself goes to the first word.",
          answer: "int x = int.Parse(Console.ReadLine());\nif (x >= " + t + ") Console.WriteLine(\"" + words[0] + "\");\nelse Console.WriteLine(\"" + words[1] + "\");" };
      } },
    "u2-short": { title: "The right side may not run", lesson: "2.3", concepts: ["short-circuit"], kind: "predict",
      vary: function (r) {
        var d = pick(r, [0, 0, 2, 5, 25]), t = 3 + r(10);
        return { prompt: "What does this print?", label: d === 0 ? "a zero divisor" : "a divisor of " + d, params: [],
          src: "int d = " + d + ";\nbool ok = d != 0 && 100 / d > " + t + ";\nbool any = d == 0 || 100 / d < " + t + ";\nConsole.WriteLine(ok + \" \" + any);",
          hint: "&& stops at the first false and || at the first true, so 100 / 0 is never worked out." };
      } },
    "u2-cases": { title: "Cases that share", lesson: "2.4", concepts: ["switch"], kind: "predict",
      vary: function (r) {
        var day = 1 + r(7);
        return { prompt: "What does this print?", label: "day " + day, params: [],
          src: "int day = " + day + ";\nswitch (day)\n{\n    case 6:\n    case 7:\n        Console.WriteLine(\"weekend\");\n        break;\n    case 1:\n        Console.WriteLine(\"start\");\n        break;\n    default:\n        Console.WriteLine(\"weekday \" + day);\n        break;\n}",
          hint: "Stacked case labels share one body; default catches the rest." };
      } },
    "u2-dowhile": { title: "Run once, then check", lesson: "2.5", concepts: ["do-while"], kind: "predict",
      vary: function (r) {
        var n = pick(r, [0, -3, 7, 10, 23]), s = 3 + r(4);
        return { prompt: "What does this print?", label: "start at " + n, params: [],
          src: "int n = " + n + ";\nint runs = 0;\ndo\n{\n    n -= " + s + ";\n    runs++;\n} while (n > 0);\nConsole.WriteLine(n + \" \" + runs);",
          hint: "The body runs before the first check, even when the condition is already false." };
      } },
    "u2-foreach": { title: "Every character in turn", lesson: "2.6", concepts: ["foreach"], kind: "predict",
      vary: function (r) {
        var w = pick(r, ["banana", "kiwi", "avocado", "plum", "orange", "fig"]);
        return { prompt: "What does this print?", label: "vowels in " + w, params: [],
          src: "int vowels = 0;\nstring seen = \"\";\nforeach (char c in \"" + w + "\")\n{\n    if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') vowels++;\n    else seen += c;\n}\nConsole.WriteLine(vowels + \" \" + seen);",
          hint: "foreach visits each char once, left to right." };
      } },
    "u2-readloop": { title: "Read until end", lesson: "2.9", concepts: ["input-loop"], kind: "write",
      vary: function (r, n) {
        var want = ["total", "largest", "count over 10"][n % 3];
        var sets = [[3 + r(9), 12, 5], [r(30)], [], [11, 40 + r(9), 2, 10]];
        var f = function (xs) {
          if (n % 3 === 0) return String(xs.reduce(function (a, b) { return a + b; }, 0));
          if (n % 3 === 1) return xs.length ? String(Math.max.apply(null, xs)) : "none";
          return String(xs.filter(function (x) { return x > 10; }).length);
        };
        var body = n % 3 === 0 ? "int total = 0;\nstring line = Console.ReadLine();\nwhile (line != \"end\")\n{\n    total += int.Parse(line);\n    line = Console.ReadLine();\n}\nConsole.WriteLine(total);"
          : n % 3 === 1 ? "int best = 0;\nbool any = false;\nstring line = Console.ReadLine();\nwhile (line != \"end\")\n{\n    int x = int.Parse(line);\n    if (!any || x > best) best = x;\n    any = true;\n    line = Console.ReadLine();\n}\nConsole.WriteLine(any ? best.ToString() : \"none\");"
          : "int count = 0;\nstring line = Console.ReadLine();\nwhile (line != \"end\")\n{\n    if (int.Parse(line) > 10) count++;\n    line = Console.ReadLine();\n}\nConsole.WriteLine(count);";
        return { prompt: "Read whole numbers, one a line, until the line end. Print the " + want + (n % 3 === 1 ? " (or none if there were none)" : "") + ".", label: want, params: [want],
          starter: "string line = Console.ReadLine();\n",
          cases: sets.map(function (xs) { return { stdin: xs.concat(["end"]).join("\n"), out: f(xs) }; }),
          hint: "Read once before the loop and again at the end of its body; stop at end.",
          answer: body };
      } },

    /* ---------------- Unit 3 ---------------- */
    "u3-methods": { title: "Calling your own methods", lesson: "3.1", concepts: ["methods", "void"], kind: "predict",
      vary: function (r) {
        var w = 2 + r(6), h = 2 + r(6), k = 2 + r(2);
        return { prompt: "What does this print?", label: w + " by " + h, params: [],
          src: "int Area(int w, int h)\n{\n    return w * h;\n}\nvoid Show(string label, int v)\n{\n    Console.WriteLine(label + \": \" + v);\n}\nShow(\"small\", Area(" + w + ", " + h + "));\nShow(\"big\", Area(" + w + " * " + k + ", " + h + "));",
          hint: "Area computes and returns a value; Show is void, so it only does something." };
      } },
    "u3-throw": { title: "Refusing a bad argument", lesson: "3.6", concepts: ["throw-arg"], kind: "predict",
      vary: function (r) {
        var whole = pick(r, [0, -4, 8, 20, 25]), part = 1 + r(8);
        return { prompt: "What does this print?", label: "whole = " + whole, params: [],
          src: "int Percent(int part, int whole)\n{\n    if (whole <= 0) throw new ArgumentOutOfRangeException(nameof(whole));\n    return part * 100 / whole;\n}\ntry\n{\n    Console.WriteLine(Percent(" + part + ", " + whole + "));\n}\ncatch (ArgumentOutOfRangeException)\n{\n    Console.WriteLine(\"bad whole\");\n}",
          hint: "The method checks its argument first and throws before any work is done." };
      } },
    "u3-decompose": { title: "One job per method", lesson: "3.8", concepts: ["decompose", "methods"], kind: "write",
      vary: function (r, n) {
        var pass = 40 + 5 * r(5);
        var sets = [[pass + 3, pass - 10, pass + 20], [pass, pass, pass], [r(30), r(30), r(30)], [100, 0, pass]];
        var f = function (m) { var avg = Math.floor((m[0] + m[1] + m[2]) / 3); return avg + " " + (avg >= pass ? "pass" : "fail"); };
        return { prompt: "Read three marks, one a line. Print their average (whole number) and pass if it is at least " + pass + ", else fail. Use one method for the average and one for the verdict.",
          label: "pass mark " + pass, params: ["pass at " + pass, "two methods"],
          starter: "int a = int.Parse(Console.ReadLine());\nint b = int.Parse(Console.ReadLine());\nint c = int.Parse(Console.ReadLine());\n",
          cases: sets.map(function (m) { return { stdin: m.join("\n"), out: f(m) }; }),
          rules: [{ id: "methods", test: function (s) { return (s.match(/\b(int|double|string|bool|void)\s+[A-Za-z_]\w*\s*\([^)]*\)\s*(\{|=>)/g) || []).length >= 2; }, msg: "Split it into two methods: the average, and the verdict." }],
          hint: "int Average(int a, int b, int c) and string Verdict(int avg); the main lines just call them.",
          answer: "int a = int.Parse(Console.ReadLine());\nint b = int.Parse(Console.ReadLine());\nint c = int.Parse(Console.ReadLine());\nint Average(int x, int y, int z)\n{\n    return (x + y + z) / 3;\n}\nstring Verdict(int avg)\n{\n    return avg >= " + pass + " ? \"pass\" : \"fail\";\n}\nint m = Average(a, b, c);\nConsole.WriteLine(m + \" \" + Verdict(m));" };
      } },

    /* ---------------- Unit 4 ---------------- */
    "u4-jagged": { title: "Rows of different lengths", lesson: "4.6", concepts: ["jagged"], kind: "predict",
      vary: function (r) {
        var lens = [1 + r(3), 1 + r(4), 2 + r(3)], v = 1, rows = [];
        lens.forEach(function (L) { var row = []; for (var i = 0; i < L; i++) row.push(v++); rows.push(row); });
        var ri = r(3), ci = r(lens[ri]);
        return { prompt: "What does this print?", label: "rows of " + lens.join(", "), params: [],
          src: "int[][] rows = new int[3][];\n" + rows.map(function (row, i) { return "rows[" + i + "] = new int[] { " + row.join(", ") + " };"; }).join("\n") +
            "\nint cells = 0;\nforeach (int[] row in rows) cells += row.Length;\nConsole.WriteLine(rows[" + ri + "][" + ci + "] + \" \" + cells + \" \" + rows[1].Length);",
          hint: "rows[i] is a whole array; rows[i][j] is one cell in it." };
      } },
    "u4-sort": { title: "Sorting in place", lesson: "4.8", concepts: ["sorting"], kind: "predict",
      vary: function (r) {
        var xs = [], k = 4 + r(3);
        for (var i = 0; i < k; i++) xs.push(r(50) - 10);
        return { prompt: "What does this print?", label: k + " numbers", params: [],
          src: "int[] xs = { " + xs.join(", ") + " };\nArray.Sort(xs);\nConsole.WriteLine(string.Join(\",\", xs));\nArray.Reverse(xs);\nConsole.WriteLine(xs[0] + \" \" + xs[xs.Length - 1]);",
          hint: "Array.Sort changes the array itself, smallest first; Reverse flips it." };
      } },
    "u4-search": { title: "Finding an item", lesson: "4.8", concepts: ["searching"], kind: "predict",
      vary: function (r) {
        var xs = [], v = 3 + r(4);
        for (var i = 0; i < 6; i++) { v += 1 + r(6); xs.push(v); }
        var hit = xs[r(6)], miss = xs[2] + 1 === xs[3] ? xs[0] - 1 : xs[2] + 1;
        return { prompt: "What does this print?", label: "a hit and a miss", params: [],
          src: "int[] xs = { " + xs.join(", ") + " };\nConsole.WriteLine(Array.IndexOf(xs, " + hit + "));\nConsole.WriteLine(Array.IndexOf(xs, " + miss + "));\nConsole.WriteLine(Array.BinarySearch(xs, " + hit + "));",
          hint: "IndexOf is a linear search giving -1 when missing; BinarySearch needs a sorted array (this one is)." };
      } },
    "u4-choose": { title: "A set for what's unique", lesson: "4.9", concepts: ["choose-collection"], kind: "predict",
      vary: function (r) {
        var ws = [];
        for (var i = 0; i < 6; i++) ws.push(pick(r, ["red", "blue", "green", "red", "blue"]));
        return { prompt: "What does this print?", label: "six words", params: [],
          src: "string[] words = { " + ws.map(function (w) { return "\"" + w + "\""; }).join(", ") + " };\nvar seen = new HashSet<string>();\nvar counts = new Dictionary<string, int>();\nint repeats = 0;\nforeach (string w in words)\n{\n    if (!seen.Add(w)) repeats++;\n    if (counts.ContainsKey(w)) counts[w]++;\n    else counts[w] = 1;\n}\nConsole.WriteLine(seen.Count + \" \" + repeats + \" \" + counts[\"" + ws[0] + "\"]);",
          hint: "A HashSet answers 'seen it?' (Add is false for a repeat); a Dictionary keeps a count per key." };
      } },
    "u4-stock": { title: "A small stock system", lesson: "4.11", concepts: ["inventory"], kind: "write",
      vary: function (r) {
        var items = ["apple", "pen", "cup", "lamp"];
        var mk = function () {
          var cmds = [], k = 3 + r(4);
          for (var i = 0; i < k; i++) cmds.push((i < 2 || r(3) ? "add " : "take ") + pick(r, items) + " " + (1 + r(5)));
          return cmds;
        };
        var run = function (cmds) {
          var order = [], c = {};
          cmds.forEach(function (l) { var p = l.split(" "); if (!(p[1] in c)) { c[p[1]] = 0; order.push(p[1]); } c[p[1]] += p[0] === "add" ? +p[2] : -Math.min(+p[2], c[p[1]]); });
          return order.map(function (k) { return k + " " + c[k]; }).join("\n");
        };
        var sets = [mk(), mk(), ["take cup 2", "add cup 1"], mk()];
        return { prompt: "Read commands until end: add <item> <n> or take <item> <n> (taking never goes below 0). Then print each item and its count, in the order each item first appeared.",
          label: "add and take", params: [],
          starter: "var stock = new Dictionary<string, int>();\nvar order = new List<string>();\nstring line = Console.ReadLine();\n",
          cases: sets.map(function (cmds) { return { stdin: cmds.concat(["end"]).join("\n"), out: run(cmds) }; }),
          hint: "A Dictionary for the counts and a List for the order the items first appeared.",
          answer: "var stock = new Dictionary<string, int>();\nvar order = new List<string>();\nstring line = Console.ReadLine();\nwhile (line != \"end\")\n{\n    string[] p = line.Split(' ');\n    int n = int.Parse(p[2]);\n    if (!stock.ContainsKey(p[1])) { stock[p[1]] = 0; order.Add(p[1]); }\n    if (p[0] == \"add\") stock[p[1]] += n;\n    else stock[p[1]] -= Math.Min(n, stock[p[1]]);\n    line = Console.ReadLine();\n}\nforeach (string item in order) Console.WriteLine(item + \" \" + stock[item]);" };
      } },

    /* ---------------- Unit 5 ---------------- */
    "u5-culture": { title: "1.5 or 1,5", lesson: "5.6", concepts: ["culture"], kind: "predict",
      vary: function (r) {
        var d = (10 + r(900)) + "." + (1 + r(9)), c = pick(r, ["de-DE", "fr-FR", "en-GB"]);
        return { prompt: "What does this print?", label: c, params: [],
          src: "using System.Globalization;\ndouble d = " + d + ";\nConsole.WriteLine(d.ToString(\"F1\", CultureInfo.InvariantCulture));\nConsole.WriteLine(d.ToString(\"F1\", new CultureInfo(\"" + c + "\")));\nConsole.WriteLine(double.Parse(\"2.5\", CultureInfo.InvariantCulture) * 2);",
          hint: "The invariant culture writes a point; German and French write a comma." };
      } },
    "u5-unicode": { title: "Characters and code points", lesson: "5.7", concepts: ["unicode"], kind: "predict",
      vary: function (r) {
        var w = pick(r, ["héllo", "Zoë", "naïve", "café", "😀ok", "a😀"]), c = pick(r, ["A", "a", "Z", "0"]);
        return { prompt: "What does this print?", label: "the length of " + w, params: [],
          src: "string s = \"" + w + "\";\nConsole.WriteLine(s.Length);\nConsole.WriteLine((int)'" + c + "' + \" \" + (char)('" + c + "' + 1));",
          hint: "A string's Length counts UTF-16 chars: an accented letter is one, an emoji is two (a surrogate pair)." };
      } },
    "u5-datefmt": { title: "Date format strings", lesson: "5.9", concepts: ["date-format"], kind: "predict",
      vary: function (r) {
        var y = 2020 + r(8), m = 1 + r(12), d = 1 + r(28), h = r(24), mi = r(60);
        var fmt = pick(r, ["yyyy-MM-dd HH:mm", "dd/MM/yyyy", "d MMM yyyy", "HH:mm:ss"]);
        return { prompt: "What does this print?", label: fmt, params: [],
          src: "using System.Globalization;\nvar d = new DateTime(" + y + ", " + m + ", " + d + ", " + h + ", " + mi + ", 0);\nConsole.WriteLine(d.ToString(\"" + fmt + "\", CultureInfo.InvariantCulture));\nConsole.WriteLine(d.ToString(\"dddd\", CultureInfo.InvariantCulture));",
          hint: "yyyy year, MM month, dd day, HH 24-hour, mm minutes, dddd the weekday's name." };
      } },

    /* ---------------- Unit 6 ---------------- */
    "u6-binary": { title: "Writing and reading binary", lesson: "6.10", concepts: ["binary-io"], kind: "predict",
      vary: function (r) {
        var name = pick(r, NAMES), score = 10 + r(90);
        return { prompt: "What does this print?", label: "a string and an int", params: [],
          src: "using (var w = new BinaryWriter(File.Create(\"s.bin\")))\n{\n    w.Write(\"" + name + "\");\n    w.Write(" + score + ");\n}\nConsole.WriteLine(new FileInfo(\"s.bin\").Length);\nusing var rd = new BinaryReader(File.OpenRead(\"s.bin\"));\nConsole.WriteLine(rd.ReadString() + \" \" + rd.ReadInt32());",
          hint: "A short string is one length byte then its characters; an int is always 4 bytes. Read back in the order written." };
      } },
    "u6-debug": { title: "Find the bug, then fix it", lesson: "6.7", concepts: ["debugging"], kind: "write",
      vary: function (r, n) {
        var bugs = [
          ["Read n. Print the sum of 1 to n. This starter is off by one: test it on 1 and 3, find the line, fix it.",
            "int n = int.Parse(Console.ReadLine());\nint total = 0;\nfor (int i = 1; i < n; i++) total += i;\nConsole.WriteLine(total);",
            "int n = int.Parse(Console.ReadLine());\nint total = 0;\nfor (int i = 1; i <= n; i++) total += i;\nConsole.WriteLine(total);",
            function (x) { return String(x * (x + 1) / 2); }],
          ["Read n. Print the largest digit of n (n ≥ 0). This starter is wrong for some inputs: test 7 and 19, find the line, fix it.",
            "int n = int.Parse(Console.ReadLine());\nint best = 0;\nwhile (n > 0)\n{\n    best = n % 10;\n    n /= 10;\n}\nConsole.WriteLine(best);",
            "int n = int.Parse(Console.ReadLine());\nint best = 0;\nwhile (n > 0)\n{\n    best = Math.Max(best, n % 10);\n    n /= 10;\n}\nConsole.WriteLine(best);",
            function (x) { return String(Math.max.apply(null, String(x).split("").map(Number))); }],
          ["Read n. Print how many times you can halve n (whole numbers) before it reaches 1. This starter never stops for one input: test 8, then 0, find the line, fix it.",
            "int n = int.Parse(Console.ReadLine());\nint steps = 0;\nwhile (n != 1)\n{\n    n /= 2;\n    steps++;\n}\nConsole.WriteLine(steps);",
            "int n = int.Parse(Console.ReadLine());\nint steps = 0;\nwhile (n > 1)\n{\n    n /= 2;\n    steps++;\n}\nConsole.WriteLine(steps);",
            function (x) { var s = 0; while (x > 1) { x = Math.floor(x / 2); s++; } return String(s); }]
        ];
        var b = bugs[n % 3];
        var ins = n % 3 === 1 ? [0, 19, 4071, 5 + r(4)] : n % 3 === 2 ? [1, 8, 13 + r(20), 0] : [1, 3, 10 + r(20), 0];
        return { prompt: b[0], label: ["an off-by-one", "a lost maximum", "a loop that never ends"][n % 3], params: [],
          starter: b[1], cases: ins.map(function (x) { return { stdin: String(x), out: b[3](x) }; }),
          hint: "Hypothesis, test, narrow: run the smallest input, trace each variable, and change one line.",
          answer: b[2] };
      } },
    "u6-trace": { title: "Where the exception went", lesson: "6.8", concepts: ["stack-trace"], kind: "predict",
      vary: function (r) {
        var n = 1 + r(9), lim = 4 + r(10);
        return { prompt: "What does this print?", label: "B calls C with " + (n * 2), params: [],
          src: "void C(int x)\n{\n    Console.Write(\"C \");\n    if (x > " + lim + ") throw new InvalidOperationException(\"too big\");\n    Console.Write(\"c \");\n}\nvoid B(int x)\n{\n    Console.Write(\"B \");\n    C(x * 2);\n    Console.Write(\"b \");\n}\ntry\n{\n    B(" + n + ");\n    Console.Write(\"done \");\n}\ncatch (InvalidOperationException e)\n{\n    Console.Write(e.Message);\n}\nConsole.WriteLine();",
          hint: "A throw leaves C, then B, then the try: the trace lists those frames, innermost first." };
      } },
    "u6-logs": { title: "Surviving a messy log", lesson: "6.9", concepts: ["log-analysis"], kind: "write",
      vary: function (r) {
        var lv = ["INFO", "WARN", "ERROR"];
        var mk = function () {
          var ls = [], k = 3 + r(5);
          for (var i = 0; i < k; i++) ls.push(r(5) === 0 ? pick(r, ["", "garbage", "ERROR"]) : pick(r, lv) + " " + pick(r, ["disk full", "login", "timeout", "saved", "retry"]));
          return ls;
        };
        var f = function (ls) {
          var e = 0, bad = 0, first = null;
          ls.forEach(function (l) { var sp = l.indexOf(" "); var lvl = sp > 0 ? l.slice(0, sp) : ""; if (lv.indexOf(lvl) < 0) { bad++; return; } if (lvl === "ERROR") { e++; if (first === null) first = l.slice(sp + 1); } });
          return e + " errors, " + bad + " skipped" + (first !== null ? "\nfirst: " + first : "");
        };
        var sets = [mk(), mk(), ["INFO saved", "WARN retry"], mk()];
        return { prompt: "Read app.log. A good line is LEVEL message (LEVEL is INFO, WARN or ERROR). Print `<n> errors, <m> skipped` (m = lines that are not good), then `first: <message>` of the first ERROR if there is one.",
          label: "count and skip", params: [],
          starter: "string[] lines = File.ReadAllLines(\"app.log\");\n",
          cases: sets.map(function (ls) { return { stdin: "", fs: { "app.log": ls.join("\n") + "\n" }, out: f(ls) }; }),
          hint: "Split each line at its first space; a line with no space or an unknown level is skipped, not a crash.",
          answer: "string[] lines = File.ReadAllLines(\"app.log\");\nint errors = 0, skipped = 0;\nstring first = null;\nforeach (string l in lines)\n{\n    int sp = l.IndexOf(' ');\n    string lvl = sp > 0 ? l.Substring(0, sp) : \"\";\n    if (lvl != \"INFO\" && lvl != \"WARN\" && lvl != \"ERROR\") { skipped++; continue; }\n    if (lvl == \"ERROR\")\n    {\n        errors++;\n        if (first == null) first = l.Substring(sp + 1);\n    }\n}\nConsole.WriteLine(errors + \" errors, \" + skipped + \" skipped\");\nif (first != null) Console.WriteLine(\"first: \" + first);" };
      } }
  } });
  /* units 7–12 and Track 1's SQL and HTTP parts (each source line is one
     string; L joins them) */
  function L(a) { return a.join("\n"); }
  K.add({ cards: {
    /* ---------------- Unit 7 ---------------- */
    "u7-objects": { title: "Each object's own fields", lesson: "7.2", concepts: ["instance-state", "fields-methods"], kind: "predict",
      vary: function (r) {
        var a = pick(r, NAMES), b = pick(r, NAMES.slice().reverse()), x = 1 + r(5), y = 2 + r(5);
        return { prompt: "What does this print?", label: "two counters", params: [],
          src: L(['var p = new Counter("' + a + '");', 'var q = new Counter("' + b + '");', "p.Tick(" + x + ");", "q.Tick(" + y + ");", "p.Tick(" + y + ");", "Console.WriteLine(p.Show());", "Console.WriteLine(q.Show());", "",
            "class Counter", "{", "    private int count;", "    private readonly string name;", "    public Counter(string name) { this.name = name; }", "    public void Tick(int by) { count += by; }", '    public string Show() => name + " " + count;', "}"]),
          hint: "Every object has its own copy of the fields; a method works on the object it was called on." };
      } },
    "u7-encap": { title: "Private data, public behaviour", lesson: "7.3", concepts: ["encapsulation"], kind: "predict",
      vary: function (r) {
        var start = 20 + r(30), w1 = 5 + r(20), w2 = 10 + r(30);
        return { prompt: "What does this print?", label: "a balance of " + start, params: [],
          src: L(["var acc = new Account(" + start + ");", "Console.WriteLine(acc.Withdraw(" + w1 + "));", "Console.WriteLine(acc.Withdraw(" + w2 + "));", "Console.WriteLine(acc.Balance);", "",
            "class Account", "{", "    private int balance;", "    public Account(int opening) { balance = opening; }", "    public int Balance => balance;",
            "    public bool Withdraw(int amount)", "    {", "        if (amount <= 0 || amount > balance) return false;", "        balance -= amount;", "        return true;", "    }", "}"]),
          hint: "Only Withdraw can change balance, and it refuses anything that would go below zero." };
      } },
    "u7-ns": { title: "A type's full name", lesson: "7.5", concepts: ["namespaces"], kind: "predict",
      vary: function (r) {
        var ns = pick(r, ["Shop", "School", "Garden"]), sub = pick(r, ["Stock", "Billing", "Data"]), t = pick(r, ["Item", "Record", "Entry"]);
        return { prompt: "What does this print?", label: ns + "." + sub, params: [],
          src: L(["using Alias = " + ns + "." + sub + ";", "", "Console.WriteLine(typeof(Alias." + t + ").FullName);", "Console.WriteLine(typeof(Alias." + t + ").Name);", "Console.WriteLine(typeof(Alias." + t + ").Namespace);", "",
            "namespace " + ns + "." + sub, "{", "    class " + t + " { }", "}"]),
          hint: "A namespace is part of the type's full name; a using alias is only a shorter way to write it." };
      } },
    "u7-nullable": { title: "string or string?", lesson: "7.7", concepts: ["nullable-why"], kind: "predict",
      vary: function (r, n) {
        var nick = n % 2 === 0 ? "null" : '"' + pick(r, ["Ace", "Bo", "Kit"]) + '"';
        return { prompt: "What does this print?", label: n % 2 === 0 ? "no nickname" : "a nickname", params: [],
          src: L(["string? nick = " + nick + ";", "Console.WriteLine(nick?.Length ?? -1);", 'Console.WriteLine((nick ?? "anon").ToUpper());', 'Console.WriteLine(nick is null ? "none" : nick[0].ToString());']),
          hint: "string? may be null: ?. stops at null and ?? supplies a fallback." };
      } },
    "u7-model": { title: "States a type cannot reach", lesson: "7.10", concepts: ["model-state"], kind: "predict",
      vary: function (r) {
        var ops = [];
        for (var i = 0; i < 4; i++) ops.push(pick(r, ["Pay", "Ship", "Cancel"]));
        return { prompt: "What does this print?", label: ops.join(", "), params: [],
          src: L(["var o = new Order();", 'foreach (var op in new[] { ' + ops.map(function (o) { return '"' + o + '"'; }).join(", ") + ' })', "{",
            '    bool ok = op == "Pay" ? o.Pay() : op == "Ship" ? o.Ship() : o.Cancel();', '    Console.WriteLine(op + " " + ok + " " + o.Status);', "}", "",
            "enum State { Open, Paid, Shipped, Cancelled }", "class Order", "{", "    public State Status { get; private set; } = State.Open;",
            "    public bool Pay() { if (Status != State.Open) return false; Status = State.Paid; return true; }",
            "    public bool Ship() { if (Status != State.Paid) return false; Status = State.Shipped; return true; }",
            "    public bool Cancel() { if (Status == State.Shipped || Status == State.Cancelled) return false; Status = State.Cancelled; return true; }", "}"]),
          hint: "Each method checks the state first, so an order can never be shipped unpaid or cancelled after shipping." };
      } },

    /* ---------------- Unit 8 ---------------- */
    "u8-base": { title: "Building the base first", lesson: "8.1", concepts: ["inheritance", "base-ctor"], kind: "predict",
      vary: function (r) {
        var name = pick(r, NAMES), sound = pick(r, ["woof", "yap", "growl"]);
        return { prompt: "What does this print?", label: "a Dog that is an Animal", params: [],
          src: L(['Animal a = new Dog("' + name + '");', "Console.WriteLine();", 'Console.WriteLine(a.Name + " says " + a.Sound());', "Console.WriteLine(a is Dog);", "",
            "class Animal", "{", "    public string Name { get; }", '    public Animal(string name) { Console.Write("animal "); Name = name; }', '    public virtual string Sound() => "...";', "}",
            "class Dog : Animal", "{", '    public Dog(string name) : base(name) { Console.Write("dog"); }', '    public override string Sound() => "' + sound + '";', "}"]),
          hint: ": base(name) runs the Animal constructor before Dog's own body; an override wins even through an Animal variable." };
      } },
    "u8-iface": { title: "A capability or a shared base", lesson: "8.5", concepts: ["iface-choice"], kind: "predict",
      vary: function (r) {
        var w = 2 + r(5), h = 2 + r(5), s = 1 + r(6);
        return { prompt: "What does this print?", label: "two shapes, one interface", params: [],
          src: L(["IShape[] shapes = { new Rect(" + w + ", " + h + "), new Square(" + s + ") };", "foreach (var sh in shapes) Console.WriteLine(sh.Name + \" \" + sh.Area());", "",
            "interface IShape { string Name { get; } int Area(); }",
            "abstract class Named : IShape", "{", "    public string Name => GetType().Name;", "    public abstract int Area();", "}",
            "class Rect : Named { readonly int w, h; public Rect(int w, int h) { this.w = w; this.h = h; } public override int Area() => w * h; }",
            "class Square : Rect { public Square(int s) : base(s, s) { } }"]),
          hint: "The interface says what a shape can do; the abstract base shares the Name code; Square reuses Rect." };
      } },
    "u8-ops": { title: "+ and * on your own type", lesson: "8.9", concepts: ["operators"], kind: "predict",
      vary: function (r) {
        var a = 50 + r(400), b = 50 + r(400), k = 2 + r(3);
        return { prompt: "What does this print?", label: "money in pence", params: [],
          src: L(["var a = new Money(" + a + ");", "var b = new Money(" + b + ");", "Console.WriteLine(a + b);", "Console.WriteLine(a * " + k + ");", "Console.WriteLine(a + b == new Money(" + (a + b) + "));", "",
            "readonly record struct Money(int Pence)", "{", "    public static Money operator +(Money x, Money y) => new Money(x.Pence + y.Pence);", "    public static Money operator *(Money x, int k) => new Money(x.Pence * k);",
            '    public override string ToString() => "£" + Pence / 100 + "." + (Pence % 100).ToString("D2");', "}"]),
          hint: "An operator is a static method with a symbol for a name; the record struct gives == by value." };
      } },
    "u8-hasa": { title: "Owned part or borrowed part", lesson: "8.11", concepts: ["has-a"], kind: "predict",
      vary: function (r) {
        var d = pick(r, NAMES), n1 = 1 + r(3), n2 = 1 + r(3);
        return { prompt: "What does this print?", label: "one driver, two cars", params: [],
          src: L(['var driver = new Driver("' + d + '");', "var a = new Car(driver);", "var b = new Car(driver);", "for (int i = 0; i < " + n1 + "; i++) a.Drive();", "for (int i = 0; i < " + n2 + "; i++) b.Drive();",
            'Console.WriteLine(a.Starts + " " + b.Starts + " " + driver.Trips);', "",
            "class Engine { public int Starts; public void Start() => Starts++; }",
            "class Driver { public string Name; public int Trips; public Driver(string n) { Name = n; } }",
            "class Car", "{", "    private readonly Engine engine = new Engine();", "    private readonly Driver driver;", "    public Car(Driver d) { driver = d; }",
            "    public int Starts => engine.Starts;", "    public void Drive() { engine.Start(); driver.Trips++; }", "}"]),
          hint: "Each Car makes its own Engine (composition); both Cars share one Driver passed in (aggregation)." };
      } },
    "u8-compose": { title: "Behaviour from parts", lesson: "8.12", concepts: ["composition"], kind: "predict",
      vary: function (r) {
        var f1 = pick(r, ["Wings", "Rocket"]), f2 = pick(r, ["Wings", "Rocket", "NoFly"]);
        return { prompt: "What does this print?", label: f1 + " then " + f2, params: [],
          src: L(["var duck = new Duck(new " + f1 + "());", "Console.WriteLine(duck.Fly());", "duck.Flyer = new " + f2 + "();", "Console.WriteLine(duck.Fly());", "",
            "interface IFly { string Fly(); }",
            'class Wings : IFly { public string Fly() => "flap"; }', 'class Rocket : IFly { public string Fly() => "whoosh"; }', 'class NoFly : IFly { public string Fly() => "stays put"; }',
            "class Duck", "{", "    public IFly Flyer { get; set; }", "    public Duck(IFly f) { Flyer = f; }", '    public string Fly() => "duck: " + Flyer.Fly();', "}"]),
          hint: "The Duck holds a part that does the flying; swapping the part changes the behaviour without a subclass." };
      } },
    "u8-library": { title: "One interface, two implementations", lesson: "8.13", concepts: ["library-design"], kind: "predict",
      vary: function (r) {
        var keys = [pick(r, ["a", "b"]), pick(r, ["b", "c"]), pick(r, ["a", "c"])];
        return { prompt: "What does this print?", label: "a store and a logging wrapper", params: [],
          src: L(["IStore s = new LoggingStore(new MemoryStore());", 's.Put("' + keys[0] + '", 1);', 's.Put("' + keys[1] + '", 2);', 's.Put("' + keys[2] + '", 3);', 'Console.WriteLine(s.Get("a") + " " + s.Count);', "",
            "interface IStore { void Put(string k, int v); int Get(string k); int Count { get; } }",
            "class MemoryStore : IStore", "{", "    private readonly Dictionary<string, int> d = new();", "    public void Put(string k, int v) => d[k] = v;", "    public int Get(string k) => d.TryGetValue(k, out var v) ? v : 0;", "    public int Count => d.Count;", "}",
            "class LoggingStore : IStore", "{", "    private readonly IStore inner;", "    public LoggingStore(IStore inner) { this.inner = inner; }",
            '    public void Put(string k, int v) { Console.WriteLine("put " + k); inner.Put(k, v); }', "    public int Get(string k) => inner.Get(k);", "    public int Count => inner.Count;", "}"]),
          hint: "Callers see only IStore; the wrapper adds logging and hands the real work to the store inside it." };
      } },

    /* ---------------- Unit 9 ---------------- */
    "u9-pair": { title: "One type for many", lesson: "9.1", concepts: ["generic-types"], kind: "predict",
      vary: function (r) {
        var a = 1 + r(20), b = 1 + r(20), w1 = pick(r, WORDS), w2 = pick(r, WORDS.slice().reverse());
        return { prompt: "What does this print?", label: "a Pair of ints and of strings", params: [],
          src: L(["var p = new Pair<int>(" + a + ", " + b + ");", 'var q = new Pair<string>("' + w1 + '", "' + w2 + '");', "Console.WriteLine(p.Swap());", "Console.WriteLine(q.Swap());", "Console.WriteLine(Max(" + a + ", " + b + ") + \" \" + Max(\"" + w1 + "\", \"" + w2 + "\"));", "",
            "static T Max<T>(T x, T y) where T : IComparable<T> => x.CompareTo(y) >= 0 ? x : y;", "",
            "class Pair<T>", "{", "    public T First { get; }", "    public T Second { get; }", "    public Pair(T a, T b) { First = a; Second = b; }",
            "    public Pair<T> Swap() => new Pair<T>(Second, First);", '    public override string ToString() => "(" + First + ", " + Second + ")";', "}"]),
          hint: "T is filled in where the type is used; the constraint lets Max compare any T that can compare itself." };
      } },
    "u9-delegates": { title: "A method as a value", lesson: "9.3", concepts: ["delegates"], kind: "predict",
      vary: function (r) {
        var k = 2 + r(4), x = 1 + r(9);
        return { prompt: "What does this print?", label: "Func and Action", params: [],
          src: L(["Func<int, int> times = n => n * " + k + ";", "Func<int, int> plusOne = n => n + 1;", "Action<string> say = s => Console.Write(\"[\" + s + \"]\");", "say += s => Console.WriteLine(s.Length);",
            "Console.WriteLine(times(plusOne(" + x + ")));", "Console.WriteLine(plusOne(times(" + x + ")));", 'say("hi" + ' + x + ");"]),
          hint: "Func returns a value, Action does not; += adds a second method that runs after the first." };
      } },
    "u9-fold": { title: "Map, filter, fold", lesson: "9.5", concepts: ["higher-order", "fold"], kind: "predict",
      vary: function (r) {
        var xs = [], k = 1 + r(4);
        for (var i = 0; i < 6; i++) xs.push(1 + r(12));
        return { prompt: "What does this print?", label: "six numbers", params: [],
          src: L(["int[] xs = { " + xs.join(", ") + " };", "Func<int, int> MakeAdder(int k) => n => n + k;", "var add = MakeAdder(" + k + ");",
            'Console.WriteLine(string.Join(",", xs.Select(add)));', 'Console.WriteLine(string.Join(",", xs.Where(n => n % 2 == 0)));', "Console.WriteLine(xs.Aggregate(0, (acc, n) => acc + n));"]),
          hint: "MakeAdder returns a function; Select maps, Where keeps, Aggregate folds the list into one value." };
      } },
    "u9-ext": { title: "A method added from outside", lesson: "9.6", concepts: ["extension-methods"], kind: "predict",
      vary: function (r) {
        var n = 2 + r(30), w = pick(r, WORDS);
        return { prompt: "What does this print?", label: "on int and string", params: [],
          src: L(["Console.WriteLine(" + n + ".Doubled());", 'Console.WriteLine("' + w + '".Shout());', 'Console.WriteLine("' + w + '".Shout().Length.Doubled());', "",
            "static class Ext", "{", "    public static int Doubled(this int x) => x * 2;", '    public static string Shout(this string s) => s.ToUpper() + "!";', "}"]),
          hint: "this before the first parameter lets you call the static method as if it were the type's own." };
      } },
    "u9-events": { title: "Announcing a change", lesson: "9.7", concepts: ["events"], kind: "predict",
      vary: function (r) {
        var vals = [];
        for (var i = 0; i < 4; i++) vals.push(15 + r(4));
        return { prompt: "What does this print?", label: "readings " + vals.join(", "), params: [],
          src: L(["var t = new Thermostat();", "int count = 0;", "Action<int> log = v => Console.WriteLine(\"now \" + v);", "t.Changed += log;", "t.Changed += v => count++;",
            "t.Set(" + vals[0] + ");", "t.Set(" + vals[1] + ");", "t.Changed -= log;", "t.Set(" + vals[2] + ");", "t.Set(" + vals[3] + ");", "Console.WriteLine(count);", "",
            "class Thermostat", "{", "    private int temp;", "    public event Action<int>? Changed;", "    public void Set(int v)", "    {", "        if (v == temp) return;", "        temp = v;", "        Changed?.Invoke(v);", "    }", "}"]),
          hint: "Set raises Changed only when the value really changes; -= unsubscribes the logger but not the counter." };
      } },
    "u9-yield": { title: "One item at a time", lesson: "9.11", concepts: ["yield"], kind: "predict",
      vary: function (r) {
        var step = 2 + r(3), take = 2 + r(2);
        return { prompt: "What does this print?", label: "take " + take, params: [],
          src: L(["IEnumerable<int> Multiples(int step)", "{", "    for (int i = step; ; i += step)", "    {", '        Console.Write("make " + i + " ");', "        yield return i;", "    }", "}",
            "foreach (int m in Multiples(" + step + ").Take(" + take + ")) Console.Write(\"got \" + m + \" \");", "Console.WriteLine();"]),
          hint: "yield return hands back one item and pauses; nothing more is made than Take asks for." };
      } },
    "u9-report": { title: "A report with LINQ", lesson: "9.12", concepts: ["linq-report"], kind: "write",
      vary: function (r) {
        var depts = ["maths", "art", "cs"];
        var mk = function () {
          var ls = [], k = 3 + r(5);
          for (var i = 0; i < k; i++) ls.push(pick(r, NAMES) + "," + pick(r, depts) + "," + (40 + r(60)));
          return ls;
        };
        var f = function (ls) {
          var g = {};
          ls.forEach(function (l) { var p = l.split(","); (g[p[1]] = g[p[1]] || []).push(+p[2]); });
          return Object.keys(g).sort().map(function (d) { var s = g[d].reduce(function (a, b) { return a + b; }, 0); return d + " " + g[d].length + " " + Math.max.apply(null, g[d]); }).join("\n");
        };
        var sets = [mk(), mk(), ["Ada,cs,90"], mk()];
        return { prompt: "Read lines name,dept,score until end. Print one line per dept, in alphabetical order: dept, how many, best score.",
          label: "group by dept", params: [],
          starter: "var rows = new List<string>();\nstring line;\nwhile ((line = Console.ReadLine()) != \"end\") rows.Add(line);\n",
          cases: sets.map(function (ls) { return { stdin: ls.concat(["end"]).join("\n"), out: f(ls) }; }),
          rules: [{ id: "linq", test: function (s) { return /GroupBy\s*\(/.test(s); }, msg: "Use GroupBy to make the groups." }],
          hint: "Split each row, GroupBy the dept, OrderBy the key, then Count() and Max().",
          answer: L(["var rows = new List<string>();", "string line;", 'while ((line = Console.ReadLine()) != "end") rows.Add(line);',
            "var report = rows.Select(l => l.Split(',')).GroupBy(p => p[1]).OrderBy(g => g.Key, StringComparer.Ordinal);",
            'foreach (var g in report) Console.WriteLine(g.Key + " " + g.Count() + " " + g.Max(p => int.Parse(p[2])));']) };
      } },

    /* ---------------- Unit 10 (the in-app interpreter) ---------------- */
    "u10-why": { title: "A test catches an edge", lesson: "10.1", concepts: ["why-test"], kind: "predict",
      vary: function (r) {
        var x = 2 + r(8);
        return { prompt: "What does this print?", label: "three checks", params: [],
          src: L(["int Half(int n) => n / 2;", "int AbsDiff(int a, int b) => a > b ? a - b : a - b;",
            "void Check(string name, bool ok) => Console.WriteLine((ok ? \"pass \" : \"FAIL \") + name);",
            'Check("half of ' + (2 * x) + '", Half(' + (2 * x) + ") == " + x + ");", 'Check("diff ' + (x + 3) + ' and 1", AbsDiff(' + (x + 3) + ", 1) == " + (x + 2) + ");", 'Check("diff 1 and ' + (x + 3) + '", AbsDiff(1, ' + (x + 3) + ") == " + (x + 2) + ");"]),
          hint: "The second branch of AbsDiff is wrong, and only the test with a < b reaches it: a test is a specification." };
      } },
    "u10-clean": { title: "Names that explain", lesson: "10.7", concepts: ["clean-code"], kind: "write",
      vary: function (r) {
        var rate = 10 + 5 * r(4), free = 20 + 10 * r(4);
        var f = function (p) { return p >= free * 100 ? p : p + rate * 10; };
        var ins = [free * 100, free * 100 - 1, 0, 1000 + r(5000)];
        return { prompt: "Read a basket total in pence. Print the total with delivery: " + (rate * 10) + "p is added unless the basket is at least £" + free + ". Same output as the starter, but give the two numbers names (const) and the rule a method with a clear name.",
          label: "delivery £" + free, params: ["delivery " + (rate * 10) + "p", "free from £" + free],
          starter: "int x = int.Parse(Console.ReadLine());\nif (x >= " + (free * 100) + ") Console.WriteLine(x);\nelse Console.WriteLine(x + " + (rate * 10) + ");\n",
          cases: ins.map(function (p) { return { stdin: String(p), out: String(f(p)) }; }),
          rules: [{ id: "const", test: function (s) { return (s.match(/\bconst\s+int\s+\w+/g) || []).length >= 2; }, msg: "Name both numbers with const." },
            { id: "method", test: function (s) { return /\bint\s+[A-Z]\w*\s*\(\s*int\s+\w+\s*\)/.test(s); }, msg: "Put the rule in a method that takes the basket total." }],
          hint: "const int DeliveryPence = …; const int FreeFromPence = …; int WithDelivery(int basket) …",
          answer: L(["const int DeliveryPence = " + (rate * 10) + ";", "const int FreeFromPence = " + (free * 100) + ";", "int WithDelivery(int basket) => basket >= FreeFromPence ? basket : basket + DeliveryPence;", "int basketPence = int.Parse(Console.ReadLine());", "Console.WriteLine(WithDelivery(basketPence));"]) };
      } },
    "u10-pin": { title: "Pin it down first", lesson: "10.10", concepts: ["legacy-tests"], kind: "predict",
      vary: function (r) {
        var ins = [0, 1 + r(4), 10 + r(10), -(1 + r(5))];
        return { prompt: "What does this print? (This is the code as it is: a characterisation test records what it does, odd parts included.)", label: "four inputs", params: [],
          src: L(["string Legacy(int n)", "{", '    if (n < 0) return "neg";', '    if (n == 0) return "";', '    return n > 9 ? "big" + n % 10 : "small" + n;', "}",
            "foreach (int n in new[] { " + ins.join(", ") + " }) Console.WriteLine(n + \" -> [\" + Legacy(n) + \"]\");"]),
          hint: "Record exactly what comes out for each input, even the empty string, before changing anything." };
      } },

    /* ---------------- Unit 11 ---------------- */
    "u11-streams": { title: "Bytes in order", lesson: "11.1", concepts: ["streams"], kind: "predict",
      vary: function (r) {
        var a = pick(r, WORDS), b = pick(r, NAMES);
        return { prompt: "What does this print?", label: "a memory stream", params: [],
          src: L(["using System.Text;", "var ms = new MemoryStream();", "var w = new StreamWriter(ms, new UTF8Encoding(false));", 'w.WriteLine("' + a + '");', 'w.Write("' + b + '");', "w.Flush();",
            "Console.WriteLine(ms.Length + \" \" + ms.Position);", "ms.Position = 0;", "var rd = new StreamReader(ms);", "Console.WriteLine(rd.ReadLine()!.ToUpper());", "Console.WriteLine(rd.ReadToEnd().Length);"]),
          hint: "A stream is bytes in order with a position: writing moves it to the end, so rewind to 0 before reading." };
      } },
    "u11-formats": { title: "JSON or plain text", lesson: "11.2", concepts: ["file-formats"], kind: "predict",
      vary: function (r) {
        var name = pick(r, ["Lee, Sam", "O'Neil", "Ada"]), n = 1 + r(99);
        return { prompt: "What does this print?", label: name.indexOf(",") >= 0 ? "a name with a comma" : "a plain name", params: [],
          src: L(["using System.Text.Json;", 'var json = JsonSerializer.Serialize(new { Name = "' + name + '", Score = ' + n + " });", "Console.WriteLine(json);",
            'string csv = "' + name + ',' + n + '";', "Console.WriteLine(csv.Split(',').Length);", "Console.WriteLine(JsonDocument.Parse(json).RootElement.GetProperty(\"Name\").GetString());"]),
          hint: "JSON quotes and escapes text, so a comma stays inside the value; a plain CSV split cannot tell." };
      } },
    "u11-config": { title: "Settings in layers", lesson: "11.3", concepts: ["config"], kind: "predict",
      vary: function (r) {
        var fileTheme = pick(r, ["dark", "light"]), envPort = r(2) ? '"' + (8000 + r(100)) + '"' : null;
        return { prompt: "What does this print?", label: envPort ? "an environment override" : "no environment value", params: [],
          src: L(['var defaults = new Dictionary<string, string> { ["Theme"] = "light", ["Port"] = "80", ["Lang"] = "en" };', 'var file = new Dictionary<string, string> { ["Theme"] = "' + fileTheme + '", ["Lang"] = "ja" };',
            "var env = new Dictionary<string, string>();", envPort ? 'env["Port"] = ' + envPort + ";" : "// no environment value set",
            "var config = new Dictionary<string, string>();", "foreach (var layer in new[] { defaults, file, env })", "    foreach (var kv in layer) config[kv.Key] = kv.Value;",
            'foreach (var key in new[] { "Theme", "Port", "Lang" }) Console.WriteLine(key + "=" + config[key]);']),
          hint: "Each layer overrides the one before it: defaults, then the file, then the environment." };
      } },
    "u11-await": { title: "The forgotten await", lesson: "11.8", concepts: ["async-pitfalls"], kind: "predict",
      vary: function (r) {
        var x = 2 + r(9);
        return { prompt: "What does this print?", label: "a task and its result", params: [],
          src: L(["async Task<int> Twice(int n)", "{", "    await Task.Yield();", "    return n * 2;", "}", "var t = Twice(" + x + ");", "Console.WriteLine(t is Task<int>);", "Console.WriteLine(await t);",
            "int[] all = await Task.WhenAll(Twice(1), Twice(" + x + "), Twice(3));", 'Console.WriteLine(string.Join(",", all));']),
          hint: "Without await you hold a Task, not its value; WhenAll keeps the order the tasks were given in." };
      } },
    "u11-retry": { title: "Retries with a limit", lesson: "11.9", concepts: ["async-practice"], kind: "predict",
      vary: function (r) {
        var fails = r(4), limit = 2 + r(2);
        return { prompt: "What does this print?", label: fails + " failures, " + limit + " tries", params: [],
          src: L(["int calls = 0;", "async Task<string> Fetch()", "{", "    await Task.Yield();", "    calls++;", "    if (calls <= " + fails + ") throw new HttpRequestException(\"busy\");", '    return "data";', "}",
            "async Task<string> WithRetry(int tries)", "{", "    for (int i = 1; ; i++)", "    {", "        try { return await Fetch(); }", "        catch (HttpRequestException) when (i < tries) { Console.WriteLine(\"retry \" + i); }", "    }", "}",
            "try { Console.WriteLine(await WithRetry(" + limit + ")); }", 'catch (HttpRequestException e) { Console.WriteLine("gave up: " + e.Message); }', "Console.WriteLine(calls);"]),
          hint: "The filter catches only while tries remain; on the last try the exception escapes to the caller." };
      } },

    /* ---------------- Unit 12 ---------------- */
    "u12-linear": { title: "Counting the looks", lesson: "12.3", concepts: ["linear-search"], kind: "predict",
      vary: function (r) {
        var xs = [];
        for (var i = 0; i < 7; i++) xs.push(1 + r(30));
        var hit = xs[r(7)], miss = 31 + r(9);
        return { prompt: "What does this print?", label: "a hit and a miss", params: [],
          src: L(["int[] xs = { " + xs.join(", ") + " };", "(int at, int looks) Find(int target)", "{", "    for (int i = 0; i < xs.Length; i++)", "        if (xs[i] == target) return (i, i + 1);", "    return (-1, xs.Length);", "}",
            "Console.WriteLine(Find(" + hit + "));", "Console.WriteLine(Find(" + miss + "));"]),
          hint: "It stops at the first match; a miss looks at every item: O(n)." };
      } },
    "u12-merge": { title: "Merge sort's merges", lesson: "12.5", concepts: ["merge-sort"], kind: "predict",
      vary: function (r) {
        var xs = [];
        for (var i = 0; i < 4; i++) xs.push(1 + r(40));
        return { prompt: "What does this print?", label: "four numbers", params: [],
          src: L(["List<int> Sort(List<int> a)", "{", "    if (a.Count <= 1) return a;", "    int mid = a.Count / 2;", "    var left = Sort(a.GetRange(0, mid));", "    var right = Sort(a.GetRange(mid, a.Count - mid));",
            "    var merged = new List<int>();", "    int i = 0, j = 0;", "    while (i < left.Count && j < right.Count) merged.Add(left[i] <= right[j] ? left[i++] : right[j++]);",
            "    merged.AddRange(left.Skip(i));", "    merged.AddRange(right.Skip(j));", '    Console.WriteLine(string.Join(" ", merged));', "    return merged;", "}",
            "Sort(new List<int> { " + xs.join(", ") + " });"]),
          hint: "Split down to single items; each merge prints a sorted run, the left half's first." };
      } },
    "u12-quick": { title: "One partition", lesson: "12.5", concepts: ["quicksort"], kind: "predict",
      vary: function (r) {
        var xs = [];
        for (var i = 0; i < 6; i++) xs.push(1 + r(30));
        return { prompt: "What does this print?", label: "pivot " + xs[5], params: [],
          src: L(["int[] a = { " + xs.join(", ") + " };", "int pivot = a[a.Length - 1], store = 0;", "for (int i = 0; i < a.Length - 1; i++)", "    if (a[i] < pivot) { (a[i], a[store]) = (a[store], a[i]); store++; }",
            "(a[store], a[a.Length - 1]) = (a[a.Length - 1], a[store]);", 'Console.WriteLine(string.Join(" ", a));', "Console.WriteLine(\"pivot at \" + store);"]),
          hint: "Lomuto: smaller items are swapped to the front in turn, then the pivot drops in just after them." };
      } },
    "u12-frames": { title: "One frame per call", lesson: "12.6", concepts: ["stack-frames"], kind: "predict",
      vary: function (r) {
        var n = 2 + r(3);
        return { prompt: "What does this print?", label: "depth " + n, params: [],
          src: L(["int Fact(int n, int depth)", "{", '    Console.WriteLine(new string(\' \', depth * 2) + "in " + n);', "    int result = n <= 1 ? 1 : n * Fact(n - 1, depth + 1);",
            '    Console.WriteLine(new string(\' \', depth * 2) + "out " + result);', "    return result;", "}", "Fact(" + n + ", 0);"]),
          hint: "Each call waits in its own frame until the one it called returns: in, in, in, then out in reverse." };
      } },
    "u12-linked": { title: "Nodes joined by references", lesson: "12.7", concepts: ["linked-list"], kind: "predict",
      vary: function (r) {
        var a = 1 + r(9), b = 10 + r(9), c = 20 + r(9), d = 30 + r(9);
        return { prompt: "What does this print?", label: "insert and remove", params: [],
          src: L(["Node? head = new Node(" + a + ", new Node(" + b + ", new Node(" + c + ", null)));", "head = new Node(" + d + ", head);", "head.Next!.Next = head.Next.Next!.Next;",
            "var parts = new List<int>();", "for (var p = head; p != null; p = p.Next) parts.Add(p.Value);", 'Console.WriteLine(string.Join(" -> ", parts));', "",
            "class Node", "{", "    public int Value;", "    public Node? Next;", "    public Node(int v, Node? next) { Value = v; Next = next; }", "}"]),
          hint: "Insert at the head by pointing a new node at the old head; remove a node by stepping its predecessor's Next past it." };
      } },
    "u12-ring": { title: "A circular queue", lesson: "12.8", concepts: ["stack-queue"], kind: "predict",
      vary: function (r) {
        var ops = [];
        for (var i = 0; i < 7; i++) ops.push(r(3) ? "e" + (1 + r(9)) : "d");
        return { prompt: "What does this print?", label: ops.join(" "), params: [],
          src: L(["int[] buf = new int[3];", "int head = 0, count = 0;", 'foreach (string op in "' + ops.join(" ") + '".Split(\' \'))', "{",
            "    if (op == \"d\")", "    {", '        if (count == 0) { Console.Write("empty "); continue; }', '        Console.Write(buf[head] + " ");', "        head = (head + 1) % buf.Length;", "        count--;", "    }",
            "    else if (count == buf.Length) Console.Write(\"full \");", "    else { buf[(head + count) % buf.Length] = int.Parse(op[1..]); count++; }", "}", 'Console.WriteLine("| " + count);']),
          hint: "First in, first out: items leave from head; new ones go count places after it, wrapping round the array." };
      } },
    "u12-hash": { title: "Buckets and chains", lesson: "12.10", concepts: ["hash-table"], kind: "predict",
      vary: function (r) {
        var m = pick(r, [5, 7]), ks = [];
        for (var i = 0; i < 6; i++) ks.push(1 + r(40));
        return { prompt: "What does this print?", label: m + " buckets", params: [],
          src: L(["var buckets = new List<int>[" + m + "];", "for (int i = 0; i < buckets.Length; i++) buckets[i] = new List<int>();", "foreach (int k in new[] { " + ks.join(", ") + " }) buckets[k % " + m + "].Add(k);",
            'for (int i = 0; i < buckets.Length; i++) Console.WriteLine(i + ": " + string.Join(",", buckets[i]));', "Console.WriteLine(buckets.Max(b => b.Count));"]),
          hint: "Each key goes to bucket key % " + m + "; keys that collide share the bucket's chain." };
      } },
    "u12-graphs": { title: "Breadth first, depth first", lesson: "12.12", concepts: ["graphs"], kind: "predict",
      vary: function (r) {
        var names = ["A", "B", "C", "D", "E"], edges = [];
        [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [1, 4], [2, 4]].forEach(function (e) { if (edges.length < 4 || r(2)) edges.push(e); });
        return { prompt: "What does this print?", label: edges.length + " edges", params: [],
          src: L(["var adj = new SortedDictionary<string, List<string>>();", 'void Edge(string a, string b) { foreach (var (x, y) in new[] { (a, b), (b, a) }) { if (!adj.ContainsKey(x)) adj[x] = new(); adj[x].Add(y); } }',
            edges.map(function (e) { return 'Edge("' + names[e[0]] + '", "' + names[e[1]] + '");'; }).join("\n"), "foreach (var l in adj.Values) l.Sort();",
            'var seen = new HashSet<string> { "A" };', 'var q = new Queue<string>();', 'q.Enqueue("A");', "var bfs = new List<string>();",
            "while (q.Count > 0) { var v = q.Dequeue(); bfs.Add(v); foreach (var w in adj[v]) if (seen.Add(w)) q.Enqueue(w); }",
            "var dfs = new List<string>();", "var done = new HashSet<string>();", "void Dfs(string v) { if (!done.Add(v)) return; dfs.Add(v); foreach (var w in adj[v]) Dfs(w); }", 'Dfs("A");',
            'Console.WriteLine("BFS " + string.Join(" ", bfs));', 'Console.WriteLine("DFS " + string.Join(" ", dfs));']),
          hint: "BFS uses a queue and visits by distance; DFS follows one path as deep as it goes first. Neighbours in alphabetical order." };
      } },
    "u12-dijkstra": { title: "Shortest distances", lesson: "12.13", concepts: ["shortest-path"], kind: "predict",
      vary: function (r) {
        var w = function () { return 1 + r(9); };
        var edges = [["A", "B", w()], ["A", "C", w()], ["B", "C", w()], ["B", "D", w()], ["C", "D", w()]];
        return { prompt: "What does this print?", label: "four places", params: [],
          src: L(["var g = new Dictionary<string, List<(string to, int w)>>();", 'foreach (var n in new[] { "A", "B", "C", "D" }) g[n] = new();',
            edges.map(function (e) { return 'g["' + e[0] + '"].Add(("' + e[1] + '", ' + e[2] + ')); g["' + e[1] + '"].Add(("' + e[0] + '", ' + e[2] + '));'; }).join("\n"),
            'var dist = g.Keys.ToDictionary(k => k, k => int.MaxValue);', 'dist["A"] = 0;', "var done = new HashSet<string>();",
            "while (done.Count < g.Count)", "{", "    var u = dist.Where(kv => !done.Contains(kv.Key)).OrderBy(kv => kv.Value).ThenBy(kv => kv.Key).First().Key;", "    done.Add(u);",
            "    foreach (var (to, wt) in g[u]) if (dist[u] + wt < dist[to]) dist[to] = dist[u] + wt;", "}",
            'Console.WriteLine(string.Join(" ", dist.OrderBy(kv => kv.Key).Select(kv => kv.Key + "=" + kv.Value)));']),
          hint: "Always settle the nearest unsettled place, then relax its edges: a longer route can still win if its parts are short." };
      } },
    "u12-route": { title: "A path back", lesson: "12.14", concepts: ["route-planner"], kind: "predict",
      vary: function (r) {
        var stops = ["Ash", "Bay", "Cove", "Dale", "Elm"], lines = [];
        [[0, 1], [1, 2], [2, 4], [0, 3], [3, 4], [1, 3]].forEach(function (e, i) { if (i < 3 || r(2)) lines.push(stops[e[0]] + "-" + stops[e[1]]); });
        return { prompt: "What does this print?", label: lines.length + " links", params: [],
          src: L(['string data = "' + lines.join(";") + '";', "var adj = new SortedDictionary<string, SortedSet<string>>();",
            "foreach (var link in data.Split(';'))", "{", "    var p = link.Split('-');", "    foreach (var (a, b) in new[] { (p[0], p[1]), (p[1], p[0]) })", "    {", "        if (!adj.ContainsKey(a)) adj[a] = new();", "        adj[a].Add(b);", "    }", "}",
            'var from = new Dictionary<string, string?> { ["Ash"] = null };', 'var q = new Queue<string>(new[] { "Ash" });',
            'while (q.Count > 0) { var v = q.Dequeue(); if (v == "Elm") break; foreach (var w in adj[v]) if (from.TryAdd(w, v)) q.Enqueue(w); }',
            "var path = new List<string>();", 'for (string? s = "Elm"; s != null; s = from[s]) path.Insert(0, s);', 'Console.WriteLine(string.Join(" > ", path) + " (" + (path.Count - 1) + " stops)");']),
          hint: "Build the graph from the data, search from the start keeping where each place was reached from, then walk that back." };
      } },

    /* ---------------- Track 1 · Databases (SQL) ---------------- */
    "t1-keys": { title: "Rows and a primary key", lesson: "T1.1", concepts: ["sql-tables"], kind: "predict",
      vary: function (r) {
        var a = pick(r, NAMES), b = pick(r, NAMES.slice().reverse()), id = 1 + r(3);
        return { prompt: "What does this return?", label: "an id that is taken", params: [],
          src: L(["CREATE TABLE pets (id INTEGER PRIMARY KEY, name TEXT NOT NULL);", "INSERT INTO pets (name) VALUES ('" + a + "'), ('" + b + "');", "INSERT OR IGNORE INTO pets (id, name) VALUES (" + id + ", 'Rex');", "SELECT id, name FROM pets ORDER BY id;"]),
          hint: "An INTEGER PRIMARY KEY numbers new rows 1, 2, …; a second row with a taken key is refused (here, ignored)." };
      } },
    "t1-expr": { title: "Computed values", lesson: "T1.3", concepts: ["sql-expr"], kind: "predict",
      vary: function (r) {
        var a = 5 + r(20), b = 2 + r(4), w = pick(r, WORDS);
        return { prompt: "What does this return?", label: a + " and " + b, params: [],
          src: "SELECT " + a + " / " + b + " AS whole, " + a + " % " + b + " AS rest, upper('" + w + "') AS loud, length('" + w + "') AS len, CASE WHEN " + a + " > 12 THEN 'big' ELSE 'small' END AS size;",
          hint: "Integer / integer is whole in SQLite; CASE picks the first true WHEN." };
      } },
    "t1-normal": { title: "One fact in one place", lesson: "T1.7", concepts: ["sql-normal"], kind: "predict",
      vary: function (r) {
        var rows = [];
        for (var i = 0; i < 5; i++) { var c = pick(r, ["Ada", "Kai", "Mei"]); rows.push("(" + (i + 1) + ", '" + c + "', '" + { Ada: "Leeds", Kai: "York", Mei: "Hull" }[c] + "')"); }
        return { prompt: "What does this return?", label: "orders with the customer's city", params: [],
          src: L(["CREATE TABLE orders_flat (id INTEGER PRIMARY KEY, customer TEXT, city TEXT);", "INSERT INTO orders_flat VALUES " + rows.join(", ") + ";",
            "SELECT count(*) AS copies, count(DISTINCT customer) AS facts FROM orders_flat;"]),
          hint: "The city is repeated on every order: copies of one fact. In 3NF it lives once, in a customers table." };
      } },
    "t1-constraints": { title: "Which rows get in?", lesson: "T1.7", concepts: ["sql-constraints"], kind: "predict",
      vary: function (r) {
        var vals = [];
        for (var i = 0; i < 5; i++) vals.push("('" + pick(r, ["pen", "cup", "lamp", "mug"]) + "', " + (r(4) - 1) + ")");
        return { prompt: "What does this return?", label: "five inserts", params: [],
          src: L(["CREATE TABLE stock (item TEXT NOT NULL UNIQUE, qty INTEGER CHECK (qty >= 0));", "INSERT OR IGNORE INTO stock VALUES " + vals.join(", ") + ";", "SELECT item, qty FROM stock ORDER BY item;"]),
          hint: "UNIQUE refuses a second row with the same item; CHECK refuses a negative qty; OR IGNORE skips those rows quietly." };
      } },
    "t1-index": { title: "Making an index", lesson: "T1.8", concepts: ["sql-index"], kind: "predict",
      vary: function (r) {
        var col = pick(r, ["city", "name"]), uniq = r(2) === 0;
        return { prompt: "What does this return?", label: "an index on " + col, params: [],
          src: L(["CREATE TABLE people (id INTEGER PRIMARY KEY, name TEXT, city TEXT);", "CREATE " + (uniq ? "UNIQUE " : "") + "INDEX idx_people_" + col + " ON people(" + col + ");",
            "SELECT name, tbl_name FROM sqlite_master WHERE type = 'index';"]),
          hint: "An index is its own sorted structure on the table; a query filtering on " + col + " can SEARCH it instead of SCANning every row." };
      } },

    /* ---------------- Track 1 · HTTP ---------------- */
    "t1d-json": { title: "A JSON body to a record", lesson: "T1.19", concepts: ["http-json"], kind: "predict",
      vary: function (r) {
        var city = pick(r, ["Leeds", "York", "Hull"]), t = r(30), w = 1 + r(40);
        return { prompt: "What does this print?", label: city, params: [],
          src: L(["using System.Text.Json;", 'string body = "{\\"city\\":\\"' + city + '\\",\\"tempC\\":' + t + ',\\"wind\\":' + w + '}";',
            "var opts = new JsonSerializerOptions(JsonSerializerDefaults.Web);", "var now = JsonSerializer.Deserialize<Weather>(body, opts)!;", 'Console.WriteLine(now.City + " " + now.TempC);',
            "Console.WriteLine(JsonSerializer.Serialize(now with { TempC = now.TempC + 1 }, opts));", "", "record Weather(string City, int TempC, int Wind);"]),
          hint: "The web defaults match camelCase JSON to PascalCase properties, both ways: what ReadFromJsonAsync does with a response." };
      } },
    "t1d-cancel": { title: "Cancelling with tokens", lesson: "T1.20", concepts: ["http-timeouts"], kind: "predict",
      vary: function (r) {
        var which = pick(r, ["user", "timeout", "none"]);
        return { prompt: "What does this print?", label: which === "none" ? "nothing cancelled" : "the " + which + " cancels", params: [],
          src: L(["var user = new CancellationTokenSource();", "var timeout = new CancellationTokenSource();", "using var linked = CancellationTokenSource.CreateLinkedTokenSource(user.Token, timeout.Token);",
            which === "none" ? "// nothing is cancelled" : which + ".Cancel();",
            'Console.WriteLine(user.IsCancellationRequested + " " + timeout.IsCancellationRequested + " " + linked.IsCancellationRequested);',
            'try { linked.Token.ThrowIfCancellationRequested(); Console.WriteLine("carry on"); }', 'catch (OperationCanceledException) { Console.WriteLine("stopped"); }']),
          hint: "A linked token is cancelled when any of its sources is: the user's button or the timeout." };
      } },
    "t1d-jwt": { title: "Inside a JWT", lesson: "T1.22", concepts: ["jwt"], kind: "predict",
      vary: function (r) {
        var sub = pick(r, NAMES).toLowerCase(), exp = 1700000000 + r(9000000), role = pick(r, ["admin", "reader"]);
        return { prompt: "What does this print?", label: "a token for " + sub, params: [],
          src: L(["using System.Text;", "using System.Text.Json;",
            'string B64(string s) => Convert.ToBase64String(Encoding.UTF8.GetBytes(s)).TrimEnd(\'=\').Replace(\'+\', \'-\').Replace(\'/\', \'_\');',
            'string token = B64("{\\"alg\\":\\"HS256\\"}") + "." + B64("{\\"sub\\":\\"' + sub + '\\",\\"role\\":\\"' + role + '\\",\\"exp\\":' + exp + '}") + ".sig";',
            "var parts = token.Split('.');", "string p = parts[1].Replace('-', '+').Replace('_', '/');", "p = p.PadRight(p.Length + (4 - p.Length % 4) % 4, '=');",
            "var claims = JsonDocument.Parse(Encoding.UTF8.GetString(Convert.FromBase64String(p))).RootElement;",
            'Console.WriteLine(parts.Length + " " + claims.GetProperty("sub").GetString() + " " + claims.GetProperty("role").GetString());',
            'Console.WriteLine(DateTimeOffset.FromUnixTimeSeconds(claims.GetProperty("exp").GetInt64()).UtcDateTime.ToString("yyyy-MM-dd"));']),
          hint: "header.payload.signature, each base64url: the payload is readable by anyone, so it holds claims, never secrets; exp is Unix seconds." };
      } }
  } });
})();

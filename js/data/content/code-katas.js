/* Kurenai OS — data/content/code-katas.js
   Code · The katas bank, units 1–6 and Bridge B (11 December 2026).
   Registered through KOS_CODE.add({ katas: … }) (js/data/code.js); loads
   with content-code and never in the boot index (tools/gen_lazy_index.mjs).

   A kata is a TASK of its own (bank "kata"), apart from a lesson's tasks
   and its practice: 20–35 minutes, two to four numbered parts the program
   meets together, and at least two skills it proves, so it interleaves.
     kind "algorithm"  a meatier problem from what the unit taught;
     kind "refactor"   a working but untidy starter, the same output with
                       a structural rule a `rules` test enforces.
   `unit` is the unit it belongs to ("U1" … "U6", "B"); `lesson` is the
   latest lesson any of its skills comes from (it opens only then), and
   `requires` holds only skills from that lesson or earlier. A kata pays
   nothing: its first pass without the answer opened proves its concepts
   (KOS.code.recordCheck, invariant 110). Every answer agrees with .NET
   byte for byte (tools/cs_diff.mjs); programs are template literals, so a
   C# backslash is written twice.                                          */
(function () {
  "use strict";
  var K = window.KOS_CODE;

  /* ---- source rules, read from the learner's code with comments, plain
     string literals and char literals blanked, so a word in a message never
     counts (an interpolated string keeps its holes: they are code) ---- */
  function bare(s) {
    return String(s || "").replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, " ")
      .replace(/(\$@|@\$|\$|@)?"(?:[^"\\\n]|\\.)*"/g, function (m, p) { return p && p.indexOf("$") >= 0 ? m : '""'; })
      .replace(/'(?:[^'\\\n]|\\.)'/g, "' '");
  }
  function count(s, re) { return (bare(s).match(re) || []).length; }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(bare(s)); }, msg: msg }; }
  function bans(re, msg, id) { return { id: id || "bans", test: function (s) { return !re.test(bare(s)); }, msg: msg }; }
  function atMost(re, n, msg, id) { return { id: id || "at-most", test: function (s) { return count(s, re) <= n; }, msg: msg }; }
  function atLeast(re, n, msg, id) { return { id: id || "at-least", test: function (s) { return count(s, re) >= n; }, msg: msg }; }
  /* loops written: for, foreach, while (a do…while counts once, by its while) */
  function loops(n, msg) { return atMost(/\b(for|foreach|while)\s*\(/g, n, msg || "Use no more than " + n + " loop" + (n === 1 ? "" : "s") + ".", "loops"); }
  /* methods of your own: a local function's header (a type, a Capitalised name, a parameter list) */
  var METHOD = /(^|\n)[ \t]*(?:static\s+)?(?:void|int|long|double|decimal|string|bool|char|byte|[A-Z]\w*(?:<[^>\n]*>)?|\([^)\n]*\))(?:\[\])?\??\s+[A-Z]\w*\s*\([^)\n]*\)\s*(?:\{|=>|\n\s*\{)/g;
  function methods(n, msg) { return atLeast(METHOD, n, msg || "Write at least " + n + " method" + (n === 1 ? "" : "s") + " of your own.", "methods"); }
  /* how deeply blocks headed by if or else nest */
  function ifDepth(s) {
    var b = bare(s).replace(/(\$@|@\$|\$)"(?:[^"\\\n]|\\.)*"/g, '""'), stack = [], depth = 0, max = 0, from = 0;
    for (var i = 0; i < b.length; i++) {
      var ch = b[i];
      if (ch === "{") {
        var isIf = /\b(if|else)\b/.test(b.slice(from, i));
        stack.push(isIf); if (isIf) depth++; if (depth > max) max = depth; from = i + 1;
      } else if (ch === "}") { if (stack.pop()) depth--; from = i + 1; }
      else if (ch === ";") from = i + 1;
    }
    return max;
  }
  function shallow(n, msg) { return { id: "nesting", test: function (s) { return ifDepth(s) <= n; }, msg: msg || "Nest if blocks no deeper than " + n + "." }; }

  K.add({ katas: {

    /* ================================================================
       Unit 1 · Values, types and variables (sequence only: no if, no loop)
       ================================================================ */
    "k-u1-clock": { unit: "U1", lesson: "1.6", kind: "algorithm", title: "Seconds on the clock", tier: "core", minutes: 20,
      concepts: ["int-division", "modulo"], requires: ["parse", "format"],
      statement: ["Read a number of seconds (0 or more) from one line. Print three lines:", { ol: [
        "`Clock: H:MM:SS` — hours as they come (they may pass 24), minutes and seconds always two digits.",
        "`Minutes: M` — the whole minutes in the total.",
        "`Hours: X.XX` — the total in hours, to two decimal places."
      ] }],
      starter: `int total = int.Parse(Console.ReadLine());
`,
      examples: [{ stdin: "3725", out: "Clock: 1:02:05\nMinutes: 62\nHours: 1.03" }, { stdin: "59", out: "Clock: 0:00:59\nMinutes: 0\nHours: 0.02" }],
      hidden: [{ stdin: "0", out: "Clock: 0:00:00\nMinutes: 0\nHours: 0.00" }, { stdin: "86399", out: "Clock: 23:59:59\nMinutes: 1439\nHours: 24.00" }, { stdin: "1000000", out: "Clock: 277:46:40\nMinutes: 16666\nHours: 277.78" }, { stdin: "5400", out: "Clock: 1:30:00\nMinutes: 90\nHours: 1.50" }],
      hints: ["An hour is 3600 seconds and a minute 60: work from the biggest unit down.",
        "Hours are total / 3600; the minutes are what is left of the hour (total % 3600) divided by 60; seconds are total % 60.",
        "{m:D2} pads to two digits; total / 3600.0 divides as a double, so {…:F2} gives the hours."],
      answer: `int total = int.Parse(Console.ReadLine());
int hours = total / 3600;
int minutes = total % 3600 / 60;
int seconds = total % 60;
Console.WriteLine($"Clock: {hours}:{minutes:D2}:{seconds:D2}");
Console.WriteLine($"Minutes: {total / 60}");
Console.WriteLine($"Hours: {total / 3600.0:F2}");` },

    "k-u1-digits": { unit: "U1", lesson: "1.6", kind: "algorithm", title: "Four digits", tier: "core", minutes: 20,
      concepts: ["modulo", "int-division"], requires: ["parse", "format", "compound"],
      statement: ["Read a whole number from 0 to 9999. Without strings, only arithmetic:", { ol: [
        "Print it as a four-digit code: `Code: 0042`.",
        "Print its four digits, thousands first, separated by spaces: `Digits: 0 0 4 2`.",
        "Print `Sum: S`, the sum of those digits, and `Reversed: R`, the digits read backwards as a number (`2400` reversed is `42`)."
      ] }],
      starter: `int n = int.Parse(Console.ReadLine());
`,
      examples: [{ stdin: "42", out: "Code: 0042\nDigits: 0 0 4 2\nSum: 6\nReversed: 2400" }, { stdin: "1975", out: "Code: 1975\nDigits: 1 9 7 5\nSum: 22\nReversed: 5791" }],
      hidden: [{ stdin: "0", out: "Code: 0000\nDigits: 0 0 0 0\nSum: 0\nReversed: 0" }, { stdin: "9999", out: "Code: 9999\nDigits: 9 9 9 9\nSum: 36\nReversed: 9999" }, { stdin: "2400", out: "Code: 2400\nDigits: 2 4 0 0\nSum: 6\nReversed: 42" }, { stdin: "7", out: "Code: 0007\nDigits: 0 0 0 7\nSum: 7\nReversed: 7000" }],
      hints: ["n % 10 is the last digit; n / 10 drops it.",
        "The thousands digit is n / 1000; the hundreds digit is n / 100 % 10; and so on down.",
        "Reversed = ones * 1000 + tens * 100 + hundreds * 10 + thousands — leading zeros vanish by themselves."],
      answer: `int n = int.Parse(Console.ReadLine());
int th = n / 1000;
int h = n / 100 % 10;
int t = n / 10 % 10;
int o = n % 10;
Console.WriteLine($"Code: {n:D4}");
Console.WriteLine($"Digits: {th} {h} {t} {o}");
Console.WriteLine($"Sum: {th + h + t + o}");
Console.WriteLine($"Reversed: {o * 1000 + t * 100 + h * 10 + th}");` },

    "k-u1-card": { unit: "U1", lesson: "1.6", kind: "algorithm", title: "Escape artist", tier: "core", minutes: 20,
      concepts: ["escapes", "interpolation"], requires: ["readline", "writeline"],
      statement: ["Read a user name from the first line and a motto from the second. Print:", { ol: [
        "`Name: \"NAME\"` — the name inside double quotes.",
        "`Folder: C:\\Users\\NAME\\notes.txt` — a Windows path with backslashes.",
        "`Motto:`, a tab, then the motto; and last a line `{NAME} = NAME` — the braces printed as they are, from an interpolated string."
      ] }],
      starter: `string name = Console.ReadLine();
string motto = Console.ReadLine();
`,
      examples: [{ stdin: "ada\nThink first", out: "Name: \"ada\"\nFolder: C:\\Users\\ada\\notes.txt\nMotto:\tThink first\n{NAME} = ada" }, { stdin: "Kai Lin\nShip it", out: "Name: \"Kai Lin\"\nFolder: C:\\Users\\Kai Lin\\notes.txt\nMotto:\tShip it\n{NAME} = Kai Lin" }],
      hidden: [{ stdin: "", out: "Name: \"\"\nFolder: C:\\Users\\\\notes.txt\nMotto:\n{NAME} =" }, { stdin: "o'neil\n\"Quoted\" \\ slashed", out: "Name: \"o'neil\"\nFolder: C:\\Users\\o'neil\\notes.txt\nMotto:\t\"Quoted\" \\ slashed\n{NAME} = o'neil" }, { stdin: "x\n", out: "Name: \"x\"\nFolder: C:\\Users\\x\\notes.txt\nMotto:\n{NAME} = x" }],
      rules: [uses(/\$@?"[^"\n]*\{\{/, "Print the braces from an interpolated string, with {{ and }}.", "braces")],
      hints: ["Inside a string, \\\" is a quote, \\\\ a backslash and \\t a tab.",
        "In an interpolated string, {{ and }} print a single brace.",
        "Console.WriteLine($\"{{NAME}} = {name}\"); — the doubled braces are text, the single ones a hole."],
      answer: `string name = Console.ReadLine();
string motto = Console.ReadLine();
Console.WriteLine($"Name: \\"{name}\\"");
Console.WriteLine($"Folder: C:\\\\Users\\\\{name}\\\\notes.txt");
Console.WriteLine($"Motto:\\t{motto}");
Console.WriteLine($"{{NAME}} = {name}");` },

    "k-u1-temperature": { unit: "U1", lesson: "1.7", kind: "algorithm", title: "Rounding the weather", tier: "core", minutes: 20,
      concepts: ["casting", "precision"], requires: ["parse", "precedence", "format"],
      statement: ["Read a temperature in Celsius (a decimal number, perhaps negative) as a `double`. Print:", { ol: [
        "`F: X.X` — Fahrenheit (C × 9 / 5 + 32) to one decimal place.",
        "`K: X.XX` — Kelvin (C + 273.15) to two decimal places.",
        "`Whole: T / R` — the Celsius value cast to an `int` (T, which cuts toward zero), and rounded with `Math.Round` then cast (R)."
      ] }],
      starter: `double c = double.Parse(Console.ReadLine());
`,
      examples: [{ stdin: "21.6", out: "F: 70.9\nK: 294.75\nWhole: 21 / 22" }, { stdin: "-3.7", out: "F: 25.3\nK: 269.45\nWhole: -3 / -4" }],
      hidden: [{ stdin: "0", out: "F: 32.0\nK: 273.15\nWhole: 0 / 0" }, { stdin: "-40", out: "F: -40.0\nK: 233.15\nWhole: -40 / -40" }, { stdin: "37.2", out: "F: 99.0\nK: 310.35\nWhole: 37 / 37" }, { stdin: "-0.4", out: "F: 31.3\nK: 272.75\nWhole: 0 / 0" }],
      hints: ["Watch the order: c * 9 / 5 + 32 — with a double, nothing is lost to whole-number division.",
        "(int)c throws away the fraction: -3.7 becomes -3, not -4.",
        "(int)Math.Round(c) rounds first, then casts: -3.7 becomes -4."],
      answer: `double c = double.Parse(Console.ReadLine());
double f = c * 9 / 5 + 32;
double k = c + 273.15;
Console.WriteLine($"F: {f:F1}");
Console.WriteLine($"K: {k:F2}");
Console.WriteLine($"Whole: {(int)c} / {(int)Math.Round(c)}");` },

    "k-u1-overflow": { unit: "U1", lesson: "1.7", kind: "algorithm", title: "Past the edge", tier: "stretch", minutes: 25, phone: false,
      concepts: ["overflow", "casting"], requires: ["parse", "types"],
      statement: ["Read two whole numbers `a` and `b`, one per line, as `int`s. Print:", { ol: [
        "`int: S P` — their sum and product worked out as `int` (they wrap round when too big).",
        "`long: S P` — the same sum and product worked out as `long`, so nothing wraps.",
        "`byte: X` — `a` cast to a `byte`, which keeps only its lowest 8 bits (300 becomes 44, -1 becomes 255)."
      ] }],
      starter: `int a = int.Parse(Console.ReadLine());
int b = int.Parse(Console.ReadLine());
`,
      examples: [{ stdin: "300\n7", out: "int: 307 2100\nlong: 307 2100\nbyte: 44" }, { stdin: "2147483647\n1", out: "int: -2147483648 2147483647\nlong: 2147483648 2147483647\nbyte: 255" }],
      hidden: [{ stdin: "0\n0", out: "int: 0 0\nlong: 0 0\nbyte: 0" }, { stdin: "-1\n-1", out: "int: -2 1\nlong: -2 1\nbyte: 255" }, { stdin: "65536\n65536", out: "int: 131072 0\nlong: 131072 4294967296\nbyte: 0" }, { stdin: "-2147483648\n-1", out: "int: 2147483647 -2147483648\nlong: -2147483649 2147483648\nbyte: 0" }],
      hints: ["An int sum that is too big wraps round to the negatives; it does not stop the program.",
        "Cast one side first: (long)a + b and (long)a * b are worked out as long.",
        "(byte)a keeps the remainder after 256 — and a negative number wraps from the top: (byte)-1 is 255."],
      answer: `int a = int.Parse(Console.ReadLine());
int b = int.Parse(Console.ReadLine());
Console.WriteLine($"int: {a + b} {a * b}");
Console.WriteLine($"long: {(long)a + b} {(long)a * b}");
Console.WriteLine($"byte: {(byte)a}");` },

    "k-u1-split-bill": { unit: "U1", lesson: "1.8", kind: "algorithm", title: "Split the bill", tier: "stretch", minutes: 25, phone: false,
      concepts: ["decimal", "ipo"], requires: ["parse", "casting", "modulo", "format"],
      statement: ["Read the bill (pounds, a `decimal`), the tip percentage (a whole number) and the number of people, one per line. Then:", { ol: [
        "Work out the tip, rounded to the penny with `Math.Round(…, 2)`, and print `Tip: £X.XX` and `Total: £X.XX`.",
        "Share the total in whole pence so everyone pays the same: `Each: £X.XX`.",
        "Print `Left over: Np` — the pence that do not share evenly (the organiser pays them)."
      ] }],
      starter: `decimal bill = decimal.Parse(Console.ReadLine());
int tipPercent = int.Parse(Console.ReadLine());
int people = int.Parse(Console.ReadLine());
`,
      examples: [{ stdin: "84.50\n12\n4", out: "Tip: £10.14\nTotal: £94.64\nEach: £23.66\nLeft over: 0p" }, { stdin: "10\n0\n3", out: "Tip: £0.00\nTotal: £10.00\nEach: £3.33\nLeft over: 1p" }],
      hidden: [{ stdin: "0\n15\n2", out: "Tip: £0.00\nTotal: £0.00\nEach: £0.00\nLeft over: 0p" }, { stdin: "57.99\n10\n1", out: "Tip: £5.80\nTotal: £63.79\nEach: £63.79\nLeft over: 0p" }, { stdin: "123.45\n18\n7", out: "Tip: £22.22\nTotal: £145.67\nEach: £20.81\nLeft over: 0p" }],
      hints: ["Input → process → output: read all three first, then work, then print.",
        "tip = Math.Round(bill * tipPercent / 100, 2); the total is bill + tip, still a decimal.",
        "In pence: int pence = (int)(total * 100); each is pence / people and the rest pence % people; show each as each / 100m."],
      answer: `decimal bill = decimal.Parse(Console.ReadLine());
int tipPercent = int.Parse(Console.ReadLine());
int people = int.Parse(Console.ReadLine());
decimal tip = Math.Round(bill * tipPercent / 100, 2);
decimal total = bill + tip;
int pence = (int)(total * 100);
int each = pence / people;
int left = pence % people;
Console.WriteLine($"Tip: £{tip:F2}");
Console.WriteLine($"Total: £{total:F2}");
Console.WriteLine($"Each: £{each / 100m:F2}");
Console.WriteLine($"Left over: {left}p");` },

    "k-u1-receipt-const": { unit: "U1", lesson: "1.8", kind: "refactor", title: "Name the magic numbers", tier: "core", minutes: 20,
      concepts: ["const", "ipo"], requires: ["decimal", "parse", "format"],
      statement: ["The starter prints the right receipt, but its rates are magic numbers written again and again. Refactor it:", { ol: [
        "Keep the output exactly the same for any three prices.",
        "Declare the VAT rate (20%) and the service rate (12.5%) once each, as `const decimal`.",
        "Write each rate's number only once — no `1.20m` or `1.125m` left: build them from the constants."
      ] }],
      starter: `decimal a = decimal.Parse(Console.ReadLine());
decimal b = decimal.Parse(Console.ReadLine());
decimal c = decimal.Parse(Console.ReadLine());
Console.WriteLine($"Item 1: £{a:F2} + VAT £{a * 0.20m:F2}");
Console.WriteLine($"Item 2: £{b:F2} + VAT £{b * 0.20m:F2}");
Console.WriteLine($"Item 3: £{c:F2} + VAT £{c * 0.20m:F2}");
Console.WriteLine($"With VAT: £{(a + b + c) * 1.20m:F2}");
Console.WriteLine($"Service: £{(a + b + c) * 1.20m * 0.125m:F2}");
Console.WriteLine($"Total: £{(a + b + c) * 1.20m * 1.125m:F2}");
`,
      examples: [{ stdin: "4.50\n2.00\n10.00", out: "Item 1: £4.50 + VAT £0.90\nItem 2: £2.00 + VAT £0.40\nItem 3: £10.00 + VAT £2.00\nWith VAT: £19.80\nService: £2.48\nTotal: £22.28" }, { stdin: "1\n1\n1", out: "Item 1: £1.00 + VAT £0.20\nItem 2: £1.00 + VAT £0.20\nItem 3: £1.00 + VAT £0.20\nWith VAT: £3.60\nService: £0.45\nTotal: £4.05" }],
      hidden: [{ stdin: "0\n0\n0", out: "Item 1: £0.00 + VAT £0.00\nItem 2: £0.00 + VAT £0.00\nItem 3: £0.00 + VAT £0.00\nWith VAT: £0.00\nService: £0.00\nTotal: £0.00" }, { stdin: "19.99\n0.01\n7.35", out: "Item 1: £19.99 + VAT £4.00\nItem 2: £0.01 + VAT £0.00\nItem 3: £7.35 + VAT £1.47\nWith VAT: £32.82\nService: £4.10\nTotal: £36.92" }, { stdin: "1000\n250.5\n0.99", out: "Item 1: £1000.00 + VAT £200.00\nItem 2: £250.50 + VAT £50.10\nItem 3: £0.99 + VAT £0.20\nWith VAT: £1501.79\nService: £187.72\nTotal: £1689.51" }],
      rules: [atLeast(/\bconst\s+decimal\b/g, 2, "Declare both rates as const decimal.", "consts"),
        bans(/\b1\.20?m\b|\b1\.125m\b/, "Build 1.20 and 1.125 from the constants (1 + VatRate).", "no-derived"),
        atMost(/\b0\.20?m\b/g, 1, "Write the VAT rate's number once.", "vat-once"),
        atMost(/\b0\.125m\b/g, 1, "Write the service rate's number once.", "service-once")],
      hints: ["Start at the top: const decimal VatRate = 0.20m; and const decimal ServiceRate = 0.125m;",
        "1.20m is 1 + VatRate; 1.125m is 1 + ServiceRate.",
        "A variable for the price with VAT (decimal withVat = (a + b + c) * (1 + VatRate);) makes the last three lines short."],
      answer: `const decimal VatRate = 0.20m;
const decimal ServiceRate = 0.125m;
decimal a = decimal.Parse(Console.ReadLine());
decimal b = decimal.Parse(Console.ReadLine());
decimal c = decimal.Parse(Console.ReadLine());
Console.WriteLine($"Item 1: £{a:F2} + VAT £{a * VatRate:F2}");
Console.WriteLine($"Item 2: £{b:F2} + VAT £{b * VatRate:F2}");
Console.WriteLine($"Item 3: £{c:F2} + VAT £{c * VatRate:F2}");
decimal withVat = (a + b + c) * (1 + VatRate);
Console.WriteLine($"With VAT: £{withVat:F2}");
Console.WriteLine($"Service: £{withVat * ServiceRate:F2}");
Console.WriteLine($"Total: £{withVat * (1 + ServiceRate):F2}");` },

    /* ================================================================
       Unit 2 · Decisions and loops
       ================================================================ */
    "k-u2-fizz-bang": { unit: "U2", lesson: "2.8", kind: "algorithm", title: "Fizz, Buzz, Bang", tier: "core", minutes: 20,
      concepts: ["for", "ternary"], requires: ["parse", "modulo", "if-else", "compound"],
      statement: ["Read two whole numbers, one per line — the ends of a range, in either order.", { ol: [
        "Count from the smaller to the larger, both included, one line each.",
        "A number divisible by 3 adds `Fizz`, by 5 adds `Buzz`, by 7 adds `Bang` — in that order, so 21 is `FizzBang` and 105 `FizzBuzzBang`. A number with no word prints itself.",
        "Last, print `words W, numbers N`: how many lines were words and how many were numbers."
      ] }],
      starter: `int a = int.Parse(Console.ReadLine());
int b = int.Parse(Console.ReadLine());
`,
      examples: [{ stdin: "1\n7", out: "1\n2\nFizz\n4\nBuzz\nFizz\nBang\nwords 4, numbers 3" }, { stdin: "22\n19", out: "19\nBuzz\nFizzBang\n22\nwords 2, numbers 2" }],
      hidden: [{ stdin: "105\n105", out: "FizzBuzzBang\nwords 1, numbers 0" }, { stdin: "0\n0", out: "FizzBuzzBang\nwords 1, numbers 0" }, { stdin: "-6\n-3", out: "Fizz\nBuzz\n-4\nFizz\nwords 3, numbers 1" }, { stdin: "34\n36", out: "34\nBuzzBang\nFizz\nwords 2, numbers 1" }],
      hints: ["Swap first so a is the smaller: if (a > b) { int t = a; a = b; b = t; }",
        "Build the word: string w = \"\"; if (n % 3 == 0) w += \"Fizz\"; and the same for 5 and 7.",
        "Console.WriteLine(w == \"\" ? n.ToString() : w); and count which kind it was."],
      answer: `int a = int.Parse(Console.ReadLine());
int b = int.Parse(Console.ReadLine());
if (a > b)
{
    int t = a;
    a = b;
    b = t;
}
int words = 0, numbers = 0;
for (int n = a; n <= b; n++)
{
    string w = "";
    if (n % 3 == 0) w += "Fizz";
    if (n % 5 == 0) w += "Buzz";
    if (n % 7 == 0) w += "Bang";
    Console.WriteLine(w == "" ? n.ToString() : w);
    if (w == "") numbers++;
    else words++;
}
Console.WriteLine($"words {words}, numbers {numbers}");` },

    "k-u2-diamond": { unit: "U2", lesson: "2.7", kind: "algorithm", title: "A diamond of stars", tier: "core", minutes: 20,
      concepts: ["nested-loops", "for"], requires: ["parse", "if-else", "logical"],
      statement: ["Read a size `n`.", { ol: [
        "If `n` is below 1 or above 20, print `bad size` and nothing else.",
        "Otherwise print a diamond: rows of 1, 3, 5 … up to 2n − 1 stars and back down to 1, each row centred with leading spaces (no spaces after the stars).",
        "Then print `stars: S`, how many stars you drew — counted as you draw them."
      ] }],
      starter: `int n = int.Parse(Console.ReadLine());
`,
      examples: [{ stdin: "3", out: "  *\n ***\n*****\n ***\n  *\nstars: 13" }, { stdin: "1", out: "*\nstars: 1" }],
      hidden: [{ stdin: "0", out: "bad size" }, { stdin: "21", out: "bad size" }, { stdin: "-4", out: "bad size" }, { stdin: "5", out: "    *\n   ***\n  *****\n *******\n*********\n *******\n  *****\n   ***\n    *\nstars: 41" }],
      hints: ["Draw the top half (rows 1 to n), then the bottom half (rows n − 1 down to 1).",
        "Row r has n − r leading spaces and 2r − 1 stars: one inner loop for each.",
        "Add each star to a counter inside the star loop; print the counter once at the end."],
      answer: `int n = int.Parse(Console.ReadLine());
if (n < 1 || n > 20)
{
    Console.WriteLine("bad size");
    return;
}
int stars = 0;
for (int r = 1; r <= 2 * n - 1; r++)
{
    int k = r <= n ? r : 2 * n - r;
    string row = "";
    for (int s = 0; s < n - k; s++) row += " ";
    for (int s = 0; s < 2 * k - 1; s++)
    {
        row += "*";
        stars++;
    }
    Console.WriteLine(row);
}
Console.WriteLine($"stars: {stars}");` },

    "k-u2-primes": { unit: "U2", lesson: "2.7", kind: "algorithm", title: "Primes and their gaps", tier: "stretch", minutes: 25, phone: false,
      concepts: ["break-continue", "nested-loops"], requires: ["parse", "for", "modulo", "bool-vars"],
      statement: ["Read a whole number `n`.", { ol: [
        "Print every prime from 2 to `n` on one line, separated by spaces. Test each candidate by trial division and `break` at its first divisor.",
        "Print `count C`.",
        "Print `widest gap A-B`: the two neighbouring primes furthest apart (the first such pair if there is a tie). With fewer than two primes print `widest gap none`. If there are no primes at all, print only `none`."
      ] }],
      starter: `int n = int.Parse(Console.ReadLine());
`,
      examples: [{ stdin: "30", out: "2 3 5 7 11 13 17 19 23 29\ncount 10\nwidest gap 23-29" }, { stdin: "1", out: "none" }],
      hidden: [{ stdin: "2", out: "2\ncount 1\nwidest gap none" }, { stdin: "-5", out: "none" }, { stdin: "3", out: "2 3\ncount 2\nwidest gap 2-3" }, { stdin: "100", out: "2 3 5 7 11 13 17 19 23 29 31 37 41 43 47 53 59 61 67 71 73 79 83 89 97\ncount 25\nwidest gap 89-97" }, { stdin: "24", out: "2 3 5 7 11 13 17 19 23\ncount 9\nwidest gap 7-11" }],
      rules: [uses(/\bbreak\s*;/, "Stop testing a candidate at its first divisor with break.", "break")],
      hints: ["For each candidate c from 2 to n, assume it is prime, then try divisors d from 2 while d * d <= c.",
        "When c % d == 0 it is not prime: set the flag and break — no need to try the rest.",
        "Keep the previous prime; when a new one's gap beats the widest so far (strictly), remember both ends."],
      answer: `int n = int.Parse(Console.ReadLine());
string line = "";
int count = 0, prev = 0, gapA = 0, gapB = 0;
for (int c = 2; c <= n; c++)
{
    bool prime = true;
    for (int d = 2; d * d <= c; d++)
    {
        if (c % d == 0)
        {
            prime = false;
            break;
        }
    }
    if (!prime) continue;
    line += count == 0 ? c.ToString() : " " + c;
    if (count > 0 && c - prev > gapB - gapA)
    {
        gapA = prev;
        gapB = c;
    }
    prev = c;
    count++;
}
if (count == 0)
{
    Console.WriteLine("none");
    return;
}
Console.WriteLine(line);
Console.WriteLine($"count {count}");
Console.WriteLine(count < 2 ? "widest gap none" : $"widest gap {gapA}-{gapB}");` },

    "k-u2-readings": { unit: "U2", lesson: "2.9", kind: "algorithm", title: "Sensor readings", tier: "core", minutes: 25,
      concepts: ["input-loop", "guard"], requires: ["parse", "compare", "format", "while"],
      statement: ["Read whole-number readings, one per line, until a line says `end` (or the input runs out).", { ol: [
        "A reading below 0 or above 100 is a fault: print `skip X` and leave it out.",
        "At the end print `count N`, then `min A max B`, then `mean X.X` (one decimal place) for the good readings.",
        "With no good readings print only `no readings`."
      ] }],
      starter: `string line = Console.ReadLine();
`,
      examples: [{ stdin: "40\n120\n55\n-3\n70\nend", out: "skip 120\nskip -3\ncount 3\nmin 40 max 70\nmean 55.0" }, { stdin: "end", out: "no readings" }],
      hidden: [{ stdin: "", out: "no readings" }, { stdin: "0\n100\nend", out: "count 2\nmin 0 max 100\nmean 50.0" }, { stdin: "101\n-1\nend", out: "skip 101\nskip -1\nno readings" }, { stdin: "7", out: "count 1\nmin 7 max 7\nmean 7.0" }, { stdin: "5\n5\n6\nend", out: "count 3\nmin 5 max 6\nmean 5.3" }],
      hints: ["Loop while the line is not null and not \"end\"; read the next line at the bottom of the loop.",
        "Guard first: if the reading is out of range, print skip and continue — the rest of the loop is only for good readings.",
        "Start min at int.MaxValue and max at int.MinValue; check count == 0 before dividing for the mean."],
      answer: `string line = Console.ReadLine();
int count = 0, total = 0, min = int.MaxValue, max = int.MinValue;
while (line != null && line != "end")
{
    int r = int.Parse(line);
    line = Console.ReadLine();
    if (r < 0 || r > 100)
    {
        Console.WriteLine($"skip {r}");
        continue;
    }
    count++;
    total += r;
    if (r < min) min = r;
    if (r > max) max = r;
}
if (count == 0)
{
    Console.WriteLine("no readings");
    return;
}
Console.WriteLine($"count {count}");
Console.WriteLine($"min {min} max {max}");
Console.WriteLine($"mean {(double)total / count:F1}");` },

    "k-u2-vending": { unit: "U2", lesson: "2.9", kind: "algorithm", title: "The vending machine", tier: "stretch", minutes: 25, phone: false,
      concepts: ["switch", "input-loop"], requires: ["parse", "compound", "else-if", "break-continue"],
      statement: ["A drink costs 120p. Read lines until the drink is paid for: each is a coin in pence, or `cancel`.", { ol: [
        "Accept only 10, 20, 50 and 100 (use a `switch`); any other number prints `rejected X`. After a good coin print `inserted T`, the running total.",
        "Once the total reaches 120p print `vend` and `change C`, and read nothing more.",
        "On `cancel`, or if the input runs out first, print `refund T` (even `refund 0`)."
      ] }],
      starter: `const int Price = 120;
int total = 0;
`,
      examples: [{ stdin: "50\n50\n5\n20", out: "inserted 50\ninserted 100\nrejected 5\ninserted 120\nvend\nchange 0" }, { stdin: "20\ncancel", out: "inserted 20\nrefund 20" }],
      hidden: [{ stdin: "", out: "refund 0" }, { stdin: "100\n100", out: "inserted 100\ninserted 200\nvend\nchange 80" }, { stdin: "cancel", out: "refund 0" }, { stdin: "1\n2\n200\n10", out: "rejected 1\nrejected 2\nrejected 200\ninserted 10\nrefund 10" }, { stdin: "10\n10\n100\n50", out: "inserted 10\ninserted 20\ninserted 120\nvend\nchange 0" }],
      rules: [uses(/\bswitch\b/, "Decide which coins are good with a switch.", "switch")],
      hints: ["Loop for ever (while (true)) and leave with break or return when the drink is paid for or cancelled.",
        "Check for null and \"cancel\" before int.Parse; a switch on the coin with case 10: case 20: case 50: case 100: groups the good ones.",
        "After adding a good coin, if (total >= Price) print vend and total - Price, then stop."],
      answer: `const int Price = 120;
int total = 0;
while (true)
{
    string line = Console.ReadLine();
    if (line == null || line == "cancel")
    {
        Console.WriteLine($"refund {total}");
        break;
    }
    int coin = int.Parse(line);
    switch (coin)
    {
        case 10:
        case 20:
        case 50:
        case 100:
            total += coin;
            Console.WriteLine($"inserted {total}");
            break;
        default:
            Console.WriteLine($"rejected {coin}");
            break;
    }
    if (total >= Price)
    {
        Console.WriteLine("vend");
        Console.WriteLine($"change {total - Price}");
        break;
    }
}` },

    "k-u2-pin": { unit: "U2", lesson: "2.9", kind: "algorithm", title: "Three tries", tier: "core", minutes: 20,
      concepts: ["do-while", "short-circuit"], requires: ["compare", "logical", "foreach", "break-continue", "input-loop"],
      statement: ["The PIN is `4096`. Read attempts, one per line, with a `do … while` loop.", { ol: [
        "An attempt that is not exactly four digits prints `must be 4 digits` and does not use up a try.",
        "A wrong four-digit attempt prints `wrong, N left`; after the third wrong try, or if the input runs out, print `locked`.",
        "The right PIN prints `unlocked after N` — N counting every attempt made, the badly formed ones too."
      ] }],
      starter: `const string Pin = "4096";
`,
      examples: [{ stdin: "1234\n40a6\n4096", out: "wrong, 2 left\nmust be 4 digits\nunlocked after 3" }, { stdin: "1111\n2222\n3333\n4096", out: "wrong, 2 left\nwrong, 1 left\nwrong, 0 left\nlocked" }],
      hidden: [{ stdin: "", out: "locked" }, { stdin: "4096", out: "unlocked after 1" }, { stdin: "12\n123456\n\n4096", out: "must be 4 digits\nmust be 4 digits\nmust be 4 digits\nunlocked after 4" }, { stdin: "0000\n9999", out: "wrong, 2 left\nwrong, 1 left\nlocked" }],
      rules: [uses(/\bdo\b[\s\S]*\bwhile\s*\(/, "Read the attempts with a do … while loop.", "do-while")],
      hints: ["Check line == null first: || stops there, so line.Length is never read on a null.",
        "A four-digit check: Length == 4, and every char between '0' and '9' (a foreach with a bool flag).",
        "Keep two counters — attempts made and wrong tries — and loop while the PIN is not found and wrong < 3."],
      answer: `const string Pin = "4096";
int attempts = 0, wrong = 0;
bool open = false;
do
{
    string line = Console.ReadLine();
    if (line == null) break;
    attempts++;
    bool digits = line.Length == 4;
    foreach (char c in line)
    {
        if (c < '0' || c > '9') digits = false;
    }
    if (!digits)
    {
        Console.WriteLine("must be 4 digits");
        continue;
    }
    if (line == Pin) open = true;
    else
    {
        wrong++;
        Console.WriteLine($"wrong, {3 - wrong} left");
    }
} while (!open && wrong < 3);
Console.WriteLine(open ? $"unlocked after {attempts}" : "locked");` },

    "k-u2-grade-switch": { unit: "U2", lesson: "2.9", kind: "refactor", title: "Flatten the grades", tier: "core", minutes: 20,
      concepts: ["switch-expr", "guard"], requires: ["else-if", "input-loop", "logical"],
      statement: ["The starter grades marks correctly, but its `if`s nest five deep. Refactor it:", { ol: [
        "Keep the output exactly the same: each mark as `M: G`, then `passes: P`.",
        "Choose the grade (or `invalid`) with one switch expression and relational patterns.",
        "Nest no `if` block inside another (rule: if-nesting depth at most 1)."
      ] }],
      starter: `string line = Console.ReadLine();
int passes = 0;
while (line != "done")
{
    int mark = int.Parse(line);
    if (mark >= 0)
    {
        if (mark <= 100)
        {
            if (mark >= 70)
            {
                Console.WriteLine(mark + ": A");
                passes++;
            }
            else
            {
                if (mark >= 60)
                {
                    Console.WriteLine(mark + ": B");
                    passes++;
                }
                else
                {
                    if (mark >= 50)
                    {
                        Console.WriteLine(mark + ": C");
                        passes++;
                    }
                    else
                    {
                        Console.WriteLine(mark + ": U");
                    }
                }
            }
        }
        else
        {
            Console.WriteLine(mark + ": invalid");
        }
    }
    else
    {
        Console.WriteLine(mark + ": invalid");
    }
    line = Console.ReadLine();
}
Console.WriteLine("passes: " + passes);
`,
      examples: [{ stdin: "72\n65\n49\ndone", out: "72: A\n65: B\n49: U\npasses: 2" }, { stdin: "done", out: "passes: 0" }],
      hidden: [{ stdin: "101\n-1\n100\n0\ndone", out: "101: invalid\n-1: invalid\n100: A\n0: U\npasses: 1" }, { stdin: "70\n60\n50\ndone", out: "70: A\n60: B\n50: C\npasses: 3" }, { stdin: "69\n59\ndone", out: "69: B\n59: C\npasses: 2" }],
      rules: [uses(/\bswitch\s*\{[\s\S]*=>/, "Choose the grade with a switch expression (value switch { … => … }).", "switch-expr"), shallow(1, "Nest no if block inside another — the switch does the deciding.")],
      hints: ["string grade = mark switch { … }; — the arms are tried top to bottom, so put the invalid one first.",
        "< 0 or > 100 => \"invalid\", then >= 70 => \"A\", >= 60 => \"B\", >= 50 => \"C\", _ => \"U\".",
        "One print for every mark, and one if to count a pass: if (grade is \"A\" or \"B\" or \"C\") passes++;"],
      answer: `string line = Console.ReadLine();
int passes = 0;
while (line != "done")
{
    int mark = int.Parse(line);
    string grade = mark switch
    {
        < 0 or > 100 => "invalid",
        >= 70 => "A",
        >= 60 => "B",
        >= 50 => "C",
        _ => "U"
    };
    if (grade == "A" || grade == "B" || grade == "C") passes++;
    Console.WriteLine($"{mark}: {grade}");
    line = Console.ReadLine();
}
Console.WriteLine($"passes: {passes}");` }
  } });
})();

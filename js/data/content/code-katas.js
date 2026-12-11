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
  /* a rule on the source as written (a regular expression's text lives in a string) */
  function raw(re, msg, id) { return { id: id || "raw", test: function (s) { return re.test(String(s || "")); }, msg: msg }; }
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
Console.WriteLine($"passes: {passes}");` },

    /* ================================================================
       Unit 3 · Methods and scope
       ================================================================ */
    "k-u3-receipt-method": { unit: "U3", lesson: "3.2", kind: "refactor", title: "One method, four lines", tier: "core", minutes: 20,
      concepts: ["methods", "params-args"], requires: ["decimal", "format", "for", "compound"],
      statement: ["The starter prints a receipt whose dotted lines are the same loop copied four times. Refactor it:", { ol: [
        "Keep the output exactly the same: each line 24 characters, the name, dots, then `£` and the price with two decimals (at least two dots).",
        "Write one method, `void PrintLine(string name, decimal price)`, that prints a dotted line, and call it for the three items and the total.",
        "Use only one loop in the whole program."
      ] }],
      starter: `string n1 = Console.ReadLine();
decimal p1 = decimal.Parse(Console.ReadLine());
string n2 = Console.ReadLine();
decimal p2 = decimal.Parse(Console.ReadLine());
string n3 = Console.ReadLine();
decimal p3 = decimal.Parse(Console.ReadLine());
string line = n1;
for (int i = 0; i < 24 - n1.Length - p1.ToString("F2").Length - 1 || i < 2; i++) line += ".";
Console.WriteLine(line + "£" + p1.ToString("F2"));
line = n2;
for (int i = 0; i < 24 - n2.Length - p2.ToString("F2").Length - 1 || i < 2; i++) line += ".";
Console.WriteLine(line + "£" + p2.ToString("F2"));
line = n3;
for (int i = 0; i < 24 - n3.Length - p3.ToString("F2").Length - 1 || i < 2; i++) line += ".";
Console.WriteLine(line + "£" + p3.ToString("F2"));
decimal total = p1 + p2 + p3;
line = "TOTAL";
for (int i = 0; i < 24 - 5 - total.ToString("F2").Length - 1 || i < 2; i++) line += ".";
Console.WriteLine(line + "£" + total.ToString("F2"));
`,
      examples: [{ stdin: "Tea\n1.2\nScone\n2.75\nJam\n0.5", out: "Tea................£1.20\nScone..............£2.75\nJam................£0.50\nTOTAL..............£4.45" }, { stdin: "A\n0\nB\n0\nC\n0", out: "A..................£0.00\nB..................£0.00\nC..................£0.00\nTOTAL..............£0.00" }],
      hidden: [{ stdin: "Extremely long item name here\n3.99\nPie\n4\nCake\n12.5", out: "Extremely long item name here..£3.99\nPie................£4.00\nCake..............£12.50\nTOTAL.............£20.49" }, { stdin: "Coffee\n999.99\nMilk\n0.45\nBun\n1.1", out: "Coffee...........£999.99\nMilk...............£0.45\nBun................£1.10\nTOTAL...........£1001.54" }, { stdin: "\n1\n\n2\n\n3", out: "...................£1.00\n...................£2.00\n...................£3.00\nTOTAL..............£6.00" }],
      rules: [uses(/\bvoid\s+PrintLine\s*\(\s*string\s+\w+\s*,\s*decimal\s+\w+\s*\)/, "Write void PrintLine(string name, decimal price).", "method"), loops(1, "Use only one loop: the one inside PrintLine.")],
      hints: ["Everything that changes between the four copies — the name and the price — becomes a parameter.",
        "Inside PrintLine: string text = price.ToString(\"F2\"); then add dots while the line is too short (and at least two).",
        "Call it four times: PrintLine(n1, p1); … PrintLine(\"TOTAL\", p1 + p2 + p3);"],
      answer: `string n1 = Console.ReadLine();
decimal p1 = decimal.Parse(Console.ReadLine());
string n2 = Console.ReadLine();
decimal p2 = decimal.Parse(Console.ReadLine());
string n3 = Console.ReadLine();
decimal p3 = decimal.Parse(Console.ReadLine());
PrintLine(n1, p1);
PrintLine(n2, p2);
PrintLine(n3, p3);
PrintLine("TOTAL", p1 + p2 + p3);

void PrintLine(string name, decimal price)
{
    string money = price.ToString("F2");
    string line = name;
    for (int i = 0; i < 24 - name.Length - money.Length - 1 || i < 2; i++) line += ".";
    Console.WriteLine(line + "£" + money);
}` },

    "k-u3-sort-three": { unit: "U3", lesson: "3.5", kind: "algorithm", title: "Sort three, twice", tier: "core", minutes: 25,
      concepts: ["ref-param", "overloads"], requires: ["parse", "if-else", "methods", "return"],
      statement: ["Read three whole numbers, then three decimal numbers (`double`), one per line.", { ol: [
        "In a `static class Sorter`, write `int Sort3(ref int a, ref int b, ref int c)`, which puts its three variables in ascending order by swapping neighbours and returns how many swaps it made, and an overload `Sort3(ref double a, ref double b, ref double c)`.",
        "Sort both groups and print `ints: a b c` and `doubles: x y z`.",
        "Print `swaps: N`, the swaps both calls made together."
      ] }],
      starter: `int a = int.Parse(Console.ReadLine());
int b = int.Parse(Console.ReadLine());
int c = int.Parse(Console.ReadLine());
double x = double.Parse(Console.ReadLine());
double y = double.Parse(Console.ReadLine());
double z = double.Parse(Console.ReadLine());
`,
      examples: [{ stdin: "3\n1\n2\n0.5\n-1.5\n2.25", out: "ints: 1 2 3\ndoubles: -1.5 0.5 2.25\nswaps: 3" }, { stdin: "1\n2\n3\n1\n2\n3", out: "ints: 1 2 3\ndoubles: 1 2 3\nswaps: 0" }],
      hidden: [{ stdin: "3\n2\n1\n3\n2\n1", out: "ints: 1 2 3\ndoubles: 1 2 3\nswaps: 6" }, { stdin: "5\n5\n5\n0\n0\n0", out: "ints: 5 5 5\ndoubles: 0 0 0\nswaps: 0" }, { stdin: "-2\n7\n-2\n1.1\n1.01\n1.001", out: "ints: -2 -2 7\ndoubles: 1.001 1.01 1.1\nswaps: 4" }],
      rules: [uses(/static\s+class\s+Sorter\b/, "Put the overloads in a static class Sorter.", "class"),
        uses(/static\s+int\s+Sort3\s*\(\s*ref\s+int\b/, "Write static int Sort3(ref int a, ref int b, ref int c).", "int"),
        uses(/static\s+int\s+Sort3\s*\(\s*ref\s+double\b/, "Overload it: Sort3(ref double a, ref double b, ref double c).", "double")],
      hints: ["Three compare-and-swaps sort three values: (a, b), then (b, c), then (a, b) again.",
        "A Swap(ref int p, ref int q) and a Swap(ref double p, ref double q) in the same class — the compiler picks by the types.",
        "In Sort3: int n = 0; if (a > b) { Swap(ref a, ref b); n++; } … return n; — and add up what the two calls return."],
      answer: `int a = int.Parse(Console.ReadLine());
int b = int.Parse(Console.ReadLine());
int c = int.Parse(Console.ReadLine());
double x = double.Parse(Console.ReadLine());
double y = double.Parse(Console.ReadLine());
double z = double.Parse(Console.ReadLine());
int swaps = Sorter.Sort3(ref a, ref b, ref c);
swaps += Sorter.Sort3(ref x, ref y, ref z);
Console.WriteLine($"ints: {a} {b} {c}");
Console.WriteLine($"doubles: {x} {y} {z}");
Console.WriteLine($"swaps: {swaps}");

static class Sorter
{
    public static int Sort3(ref int a, ref int b, ref int c)
    {
        int n = 0;
        if (a > b) { Swap(ref a, ref b); n++; }
        if (b > c) { Swap(ref b, ref c); n++; }
        if (a > b) { Swap(ref a, ref b); n++; }
        return n;
    }
    public static int Sort3(ref double a, ref double b, ref double c)
    {
        int n = 0;
        if (a > b) { Swap(ref a, ref b); n++; }
        if (b > c) { Swap(ref b, ref c); n++; }
        if (a > b) { Swap(ref a, ref b); n++; }
        return n;
    }
    static void Swap(ref int p, ref int q)
    {
        int t = p;
        p = q;
        q = t;
    }
    static void Swap(ref double p, ref double q)
    {
        double t = p;
        p = q;
        q = t;
    }
}` },

    "k-u3-banner": { unit: "U3", lesson: "3.4", kind: "refactor", title: "Banners with defaults", tier: "core", minutes: 20,
      concepts: ["optional-named", "methods"], requires: ["for", "void", "params-args"],
      statement: ["The starter draws three banners with the same loops pasted three times. Refactor it:", { ol: [
        "Keep the output exactly the same for any three lines of text.",
        "Write `void Banner(string text, char border = '*', int pad = 1)` — `pad` spaces either side of the text — and draw all three banners with it.",
        "Call it with named arguments where you change a default (for example `pad: 0`), and use no more than two loops in all."
      ] }],
      starter: `string title = Console.ReadLine();
string sub = Console.ReadLine();
string foot = Console.ReadLine();
string edge = "";
for (int i = 0; i < title.Length + 6; i++) edge += "#";
Console.WriteLine(edge);
Console.WriteLine("#  " + title + "  #");
Console.WriteLine(edge);
edge = "";
for (int i = 0; i < sub.Length + 4; i++) edge += "*";
Console.WriteLine(edge);
Console.WriteLine("* " + sub + " *");
Console.WriteLine(edge);
edge = "";
for (int i = 0; i < foot.Length + 2; i++) edge += "-";
Console.WriteLine(edge);
Console.WriteLine("-" + foot + "-");
Console.WriteLine(edge);
`,
      examples: [{ stdin: "MENU\nToday\nbye", out: "##########\n#  MENU  #\n##########\n*********\n* Today *\n*********\n-----\n-bye-\n-----" }, { stdin: "Kurenai Café\nOpen 9 to 5\nCash or card", out: "##################\n#  Kurenai Café  #\n##################\n***************\n* Open 9 to 5 *\n***************\n--------------\n-Cash or card-\n--------------" }],
      hidden: [{ stdin: "\n\n\n", out: "######\n#    #\n######\n****\n*  *\n****\n--\n--\n--" }, { stdin: "x\ny\nz", out: "#######\n#  x  #\n#######\n*****\n* y *\n*****\n---\n-z-\n---" }, { stdin: "A very long title for a banner indeed\nok\n-", out: "###########################################\n#  A very long title for a banner indeed  #\n###########################################\n******\n* ok *\n******\n---\n---\n---" }],
      rules: [uses(/void\s+Banner\s*\([^)]*=[^)]*\)/, "Give Banner optional parameters (border = '*', pad = 1).", "optional"),
        uses(/Banner\s*\([^;]*\b(pad|border)\s*:/, "Pass a changed default by name, as pad: 0 or border: '#'.", "named"), loops(2)],
      hints: ["The width of the edge is the text's length plus the padding on both sides plus the two border characters.",
        "Build the padding once: string gap = \"\"; for (…) gap += \" \"; — then the middle line is border + gap + text + gap + border.",
        "Banner(title, '#', pad: 2); Banner(sub); Banner(foot, '-', pad: 0);"],
      answer: `string title = Console.ReadLine();
string sub = Console.ReadLine();
string foot = Console.ReadLine();
Banner(title, '#', pad: 2);
Banner(sub);
Banner(foot, border: '-', pad: 0);

void Banner(string text, char border = '*', int pad = 1)
{
    string gap = "";
    for (int i = 0; i < pad; i++) gap += " ";
    string edge = "";
    for (int i = 0; i < text.Length + 2 * pad + 2; i++) edge += border;
    Console.WriteLine(edge);
    Console.WriteLine(border + gap + text + gap + border);
    Console.WriteLine(edge);
}` },

    "k-u3-times": { unit: "U3", lesson: "3.6", kind: "algorithm", title: "Check the times", tier: "stretch", minutes: 30, phone: false,
      concepts: ["out-param", "validation"], requires: ["char-string", "for", "guard", "return", "input-loop"],
      statement: ["Read times, one per line, until `end` (or the input runs out). Do not use `int.Parse` here: read the digits yourself.", { ol: [
        "Write `bool TryReadTime(string text, out int minutes)`: true only for exactly `HH:MM` — two digits, a colon, two digits — with hours 00–23 and minutes 00–59; `minutes` is then the minutes since midnight.",
        "For a good time print `HH:MM = N min`; for anything else print `bad: TEXT`.",
        "At the end print `span S min`, from the earliest good time to the latest, or `span none` if there were no good times."
      ] }],
      starter: `string line = Console.ReadLine();
`,
      examples: [{ stdin: "09:30\n7:45\n17:05\nend", out: "09:30 = 570 min\nbad: 7:45\n17:05 = 1025 min\nspan 455 min" }, { stdin: "end", out: "span none" }],
      hidden: [{ stdin: "", out: "span none" }, { stdin: "24:00\n23:60\n00:00\n23:59\nend", out: "bad: 24:00\nbad: 23:60\n00:00 = 0 min\n23:59 = 1439 min\nspan 1439 min" }, { stdin: "12-30\n1230\n12:3a\n 12:30\nend", out: "bad: 12-30\nbad: 1230\nbad: 12:3a\nbad:  12:30\nspan none" }, { stdin: "08:15", out: "08:15 = 495 min\nspan 0 min" }],
      rules: [uses(/bool\s+TryReadTime\s*\(\s*string\s+\w+\s*,\s*out\s+int\s+\w+\s*\)/, "Write bool TryReadTime(string text, out int minutes).", "out"), bans(/\bint\.Parse\b/, "Read the digits yourself, without int.Parse.", "no-parse")],
      hints: ["Guard clauses first: wrong length, no colon at index 2, a character that is not a digit — return false (and set minutes = 0, an out must be set).",
        "A digit's value is c - '0': the hours are (text[0] - '0') * 10 + (text[1] - '0').",
        "Keep earliest and latest as you go; the span is latest - earliest."],
      answer: `int earliest = 24 * 60, latest = -1;
string line = Console.ReadLine();
while (line != null && line != "end")
{
    if (TryReadTime(line, out int m))
    {
        Console.WriteLine($"{line} = {m} min");
        if (m < earliest) earliest = m;
        if (m > latest) latest = m;
    }
    else Console.WriteLine($"bad: {line}");
    line = Console.ReadLine();
}
Console.WriteLine(latest < 0 ? "span none" : $"span {latest - earliest} min");

bool TryReadTime(string text, out int minutes)
{
    minutes = 0;
    if (text.Length != 5 || text[2] != ':') return false;
    for (int i = 0; i < 5; i++)
    {
        if (i != 2 && (text[i] < '0' || text[i] > '9')) return false;
    }
    int h = (text[0] - '0') * 10 + (text[1] - '0');
    int mm = (text[3] - '0') * 10 + (text[4] - '0');
    if (h > 23 || mm > 59) return false;
    minutes = h * 60 + mm;
    return true;
}` },

    "k-u3-fractions": { unit: "U3", lesson: "3.7", kind: "algorithm", title: "Lowest terms", tier: "core", minutes: 25,
      concepts: ["recursion", "return"], requires: ["parse", "modulo", "logical", "input-loop", "methods"],
      statement: ["Read fractions as pairs of lines — a numerator, then a denominator — until a line says `end`.", { ol: [
        "Write a recursive `int Gcd(int a, int b)` (Euclid: the gcd of a and 0 is a; otherwise it is the gcd of b and a % b), used on the sizes of the numbers.",
        "For each fraction print `A/B = P/Q`, in lowest terms with any minus sign on P (0 is `0/1`).",
        "A denominator of 0 prints `A/0 undefined` instead."
      ] }],
      starter: `string line = Console.ReadLine();
`,
      examples: [{ stdin: "6\n8\n10\n5\nend", out: "6/8 = 3/4\n10/5 = 2/1" }, { stdin: "3\n0\nend", out: "3/0 undefined" }],
      hidden: [{ stdin: "end", out: "" }, { stdin: "0\n7\n-4\n6\n4\n-6\n-9\n-12\nend", out: "0/7 = 0/1\n-4/6 = -2/3\n4/-6 = -2/3\n-9/-12 = 3/4" }, { stdin: "1071\n462\n17\n1\nend", out: "1071/462 = 51/22\n17/1 = 17/1" }, { stdin: "0\n0\nend", out: "0/0 undefined" }],
      rules: [uses(/int\s+Gcd\s*\(\s*int\s+\w+\s*,\s*int\s+\w+\s*\)/, "Write int Gcd(int a, int b).", "gcd"), atLeast(/\bGcd\s*\(/g, 3, "Gcd calls itself (and the program calls Gcd).", "recursive")],
      hints: ["Base case first: if (b == 0) return a; then return Gcd(b, a % b);",
        "Work on Math.Abs of both, and decide the sign separately: negative when exactly one of them is below zero.",
        "Divide both sizes by the gcd; when the numerator is 0 the gcd is the denominator's size, so you get 0/1 by itself."],
      answer: `string line = Console.ReadLine();
while (line != "end")
{
    int a = int.Parse(line);
    int b = int.Parse(Console.ReadLine());
    line = Console.ReadLine();
    if (b == 0)
    {
        Console.WriteLine($"{a}/0 undefined");
        continue;
    }
    int g = Gcd(Math.Abs(a), Math.Abs(b));
    bool negative = a != 0 && (a < 0) != (b < 0);
    Console.WriteLine($"{a}/{b} = {(negative ? "-" : "")}{Math.Abs(a) / g}/{Math.Abs(b) / g}");
}

int Gcd(int a, int b)
{
    if (b == 0) return a;
    return Gcd(b, a % b);
}` },

    "k-u3-digital-root": { unit: "U3", lesson: "3.7", kind: "algorithm", title: "Digital roots", tier: "core", minutes: 20,
      concepts: ["recursion", "base-case"], requires: ["modulo", "int-division", "methods", "return", "input-loop"],
      statement: ["Read whole numbers (0 or more), one per line, until `end`. For each, print `N: sum S, root R, steps K` where:", { ol: [
        "`S` is the sum of its digits, from a recursive `int DigitSum(int n)` (base case: a single digit).",
        "`R` is its digital root: keep taking the digit sum until one digit is left — recursively too.",
        "`K` is how many digit sums that took (0 for a number that is already one digit)."
      ] }],
      starter: `string line = Console.ReadLine();
`,
      examples: [{ stdin: "9875\n7\nend", out: "9875: sum 29, root 2, steps 3\n7: sum 7, root 7, steps 0" }, { stdin: "199\nend", out: "199: sum 19, root 1, steps 3" }],
      hidden: [{ stdin: "end", out: "" }, { stdin: "0\n10\nend", out: "0: sum 0, root 0, steps 0\n10: sum 1, root 1, steps 1" }, { stdin: "2147483647\nend", out: "2147483647: sum 46, root 1, steps 3" }, { stdin: "999999999\n100000\nend", out: "999999999: sum 81, root 9, steps 2\n100000: sum 1, root 1, steps 1" }],
      rules: [uses(/int\s+DigitSum\s*\(\s*int\s+\w+\s*\)/, "Write int DigitSum(int n).", "sum"), atLeast(/\bDigitSum\s*\(/g, 3, "DigitSum calls itself.", "recursive")],
      hints: ["DigitSum: if (n < 10) return n; otherwise the last digit plus the digit sum of the rest: n % 10 + DigitSum(n / 10).",
        "Root(n): if (n < 10) return n; else return Root(DigitSum(n));",
        "Steps: Steps(n) is 0 for one digit, else 1 + Steps(DigitSum(n))."],
      answer: `string line = Console.ReadLine();
while (line != "end")
{
    int n = int.Parse(line);
    Console.WriteLine($"{n}: sum {DigitSum(n)}, root {Root(n)}, steps {Steps(n)}");
    line = Console.ReadLine();
}

int DigitSum(int n)
{
    if (n < 10) return n;
    return n % 10 + DigitSum(n / 10);
}
int Root(int n) => n < 10 ? n : Root(DigitSum(n));
int Steps(int n) => n < 10 ? 0 : 1 + Steps(DigitSum(n));` },

    "k-u3-change": { unit: "U3", lesson: "3.8", kind: "algorithm", title: "The change desk", tier: "stretch", minutes: 30, phone: false,
      concepts: ["decompose", "validation"], requires: ["methods", "return", "ref-param", "input-loop", "modulo", "int-division"],
      statement: ["Read sales as pairs of lines — the price, then the money paid, both in whole pence — until `end`. Split the work into at least three methods of your own.", { ol: [
        "A price of 0 or less, or a payment below 0, prints `invalid`; a payment below the price prints `short by Np`.",
        "Otherwise print `change Np:` and the coins, largest first, as `count×coin` separated by spaces (`£2 £1 50p 20p 10p 5p 2p 1p`; none at all prints `change 0p: none`).",
        "At the end print `given Np in C coins`, the totals over every sale."
      ] }],
      starter: `string line = Console.ReadLine();
`,
      examples: [{ stdin: "320\n500\n99\n100\nend", out: "change 180p: 1×£1 1×50p 1×20p 1×10p\nchange 1p: 1×1p\ngiven 181p in 5 coins" }, { stdin: "250\n200\n0\n50\nend", out: "short by 50p\ninvalid\ngiven 0p in 0 coins" }],
      hidden: [{ stdin: "end", out: "given 0p in 0 coins" }, { stdin: "100\n100\nend", out: "change 0p: none\ngiven 0p in 0 coins" }, { stdin: "1\n389\n5\n-1\nend", out: "change 388p: 1×£2 1×£1 1×50p 1×20p 1×10p 1×5p 1×2p 1×1p\ninvalid\ngiven 388p in 8 coins" }, { stdin: "1\n10000\nend", out: "change 9999p: 49×£2 1×£1 1×50p 2×20p 1×5p 2×2p\ngiven 9999p in 56 coins" }],
      rules: [methods(3, "Split it into at least three methods of your own.")],
      hints: ["A plan: string Check(int price, int paid) returns a problem or \"\"; string Coins(int change) builds the coin list; Take(ref int left, int coin, string name) does one coin.",
        "Take: int n = left / coin; left %= coin; return n > 0 ? $\"{n}×{name}\" : \"\"; — and add n to a coin counter.",
        "Join the non-empty pieces with spaces; keep the given and coin totals in variables the methods share."],
      answer: `int given = 0, coins = 0;
string line = Console.ReadLine();
while (line != "end")
{
    int price = int.Parse(line);
    int paid = int.Parse(Console.ReadLine());
    line = Console.ReadLine();
    string problem = Check(price, paid);
    if (problem != "")
    {
        Console.WriteLine(problem);
        continue;
    }
    int change = paid - price;
    given += change;
    Console.WriteLine($"change {change}p: {Coins(change)}");
}
Console.WriteLine($"given {given}p in {coins} coins");

string Check(int price, int paid)
{
    if (price <= 0 || paid < 0) return "invalid";
    if (paid < price) return $"short by {price - paid}p";
    return "";
}
string Coins(int change)
{
    int left = change;
    string text = "";
    text = Add(text, Take(ref left, 200, "£2"));
    text = Add(text, Take(ref left, 100, "£1"));
    text = Add(text, Take(ref left, 50, "50p"));
    text = Add(text, Take(ref left, 20, "20p"));
    text = Add(text, Take(ref left, 10, "10p"));
    text = Add(text, Take(ref left, 5, "5p"));
    text = Add(text, Take(ref left, 2, "2p"));
    text = Add(text, Take(ref left, 1, "1p"));
    return text == "" ? "none" : text;
}
string Take(ref int left, int coin, string name)
{
    int n = left / coin;
    left %= coin;
    coins += n;
    return n > 0 ? $"{n}×{name}" : "";
}
string Add(string text, string piece) => piece == "" ? text : text == "" ? piece : text + " " + piece;` },

    /* ================================================================
       Unit 4 · Collections: arrays, List, Dictionary
       ================================================================ */
    "k-u4-tag-sets": { unit: "U4", lesson: "4.4", kind: "algorithm", title: "Two lists of tags", tier: "core", minutes: 20,
      concepts: ["hashset", "set-ops"], requires: ["foreach", "list"],
      statement: ["Read two lines of lower-case tags separated by spaces (a tag may repeat; extra spaces make empty words — skip them). Print:", { ol: [
        "`both: …` — the tags on both lines, in the first line's order, each once, joined with `, ` (or `-` if none).",
        "`only first: …` and `only second: …` — the same way, each in its own line's order.",
        "`similarity: I/U` — how many different tags are shared out of how many different tags there are in all."
      ] }],
      starter: `string[] first = Console.ReadLine().Split(' ');
string[] second = Console.ReadLine().Split(' ');
`,
      examples: [{ stdin: "cats dogs fish cats\nfish birds cats", out: "both: cats, fish\nonly first: dogs\nonly second: birds\nsimilarity: 2/4" }, { stdin: "red green\nblue", out: "both: -\nonly first: red, green\nonly second: blue\nsimilarity: 0/3" }],
      hidden: [{ stdin: "\n\n", out: "both: -\nonly first: -\nonly second: -\nsimilarity: 0/0" }, { stdin: "a a a\na", out: "both: a\nonly first: -\nonly second: -\nsimilarity: 1/1" }, { stdin: "x  y\n y   z ", out: "both: y\nonly first: x\nonly second: z\nsimilarity: 1/3" }, { stdin: "one\n\n", out: "both: -\nonly first: one\nonly second: -\nsimilarity: 0/1" }],
      rules: [uses(/HashSet\s*</, "Use HashSet<string> for the sets.", "set")],
      hints: ["Make a set of each line's tags; a set ignores the repeats and the empty words you skip.",
        "Walk a line in order and keep a tag only if the other set Contains it (or does not) and you have not printed it yet — a third set remembers that.",
        "The union's Count is the U: new HashSet<string>(a) then UnionWith(b); the shared ones are I."],
      answer: `string[] first = Console.ReadLine().Split(' ');
string[] second = Console.ReadLine().Split(' ');
var a = new HashSet<string>();
var b = new HashSet<string>();
foreach (string t in first) if (t != "") a.Add(t);
foreach (string t in second) if (t != "") b.Add(t);
Console.WriteLine("both: " + Pick(first, b, true));
Console.WriteLine("only first: " + Pick(first, b, false));
Console.WriteLine("only second: " + Pick(second, a, false));
var shared = new HashSet<string>(a);
shared.IntersectWith(b);
var all = new HashSet<string>(a);
all.UnionWith(b);
Console.WriteLine($"similarity: {shared.Count}/{all.Count}");

string Pick(string[] words, HashSet<string> other, bool inOther)
{
    var done = new HashSet<string>();
    var keep = new List<string>();
    foreach (string w in words)
    {
        if (w != "" && other.Contains(w) == inOther && done.Add(w)) keep.Add(w);
    }
    return keep.Count == 0 ? "-" : string.Join(", ", keep);
}` },

    "k-u4-islands": { unit: "U4", lesson: "4.7", kind: "algorithm", title: "Count the islands", tier: "stretch", minutes: 35, phone: false,
      concepts: ["grid", "stack"], requires: ["nested-loops", "array", "tuple", "list"],
      statement: ["Read a map, one row per line, until `end`: `#` is land, `.` is water, and every row is the same length.", { ol: [
        "Store it in a two-dimensional array (`bool[,]` or `char[,]`).",
        "Count the islands: land squares joined up, down, left or right (not diagonally) belong to one island. Explore each with a `Stack<(int, int)>` of squares still to visit.",
        "Print `islands N, largest S` — S the number of squares in the biggest island (`islands 0, largest 0` for no land or no map)."
      ] }],
      starter: `var rows = new List<string>();
string line = Console.ReadLine();
while (line != "end")
{
    rows.Add(line);
    line = Console.ReadLine();
}
`,
      examples: [{ stdin: "##..#\n#...#\n..#..\nend", out: "islands 3, largest 3" }, { stdin: "...\n...\nend", out: "islands 0, largest 0" }],
      hidden: [{ stdin: "end", out: "islands 0, largest 0" }, { stdin: "#\nend", out: "islands 1, largest 1" }, { stdin: "#.#.#\n.#.#.\n#.#.#\nend", out: "islands 8, largest 1" }, { stdin: "#####\n#...#\n#.#.#\n#...#\n#####\nend", out: "islands 2, largest 16" }],
      rules: [uses(/\[\s*,\s*\]|\[\s*\w+\s*,\s*\w+\s*\]/, "Keep the map in a two-dimensional array (bool[,] or char[,]).", "grid"), uses(/Stack\s*<\s*\(/, "Explore an island with a Stack of (row, column) tuples.", "stack")],
      hints: ["The array is new bool[rows.Count, width]; a second bool[,] marks squares already counted.",
        "For each unvisited land square: a new island. Push it, then while the stack has squares, Pop one and push its unvisited land neighbours (check the edges first).",
        "Count the squares you pop for an island; mark a square seen when you push it, so none is pushed twice."],
      answer: `var rows = new List<string>();
string line = Console.ReadLine();
while (line != "end")
{
    rows.Add(line);
    line = Console.ReadLine();
}
int h = rows.Count, w = h == 0 ? 0 : rows[0].Length;
var land = new bool[h, w];
for (int r = 0; r < h; r++)
    for (int c = 0; c < w; c++) land[r, c] = rows[r][c] == '#';
var seen = new bool[h, w];
int islands = 0, largest = 0;
for (int r = 0; r < h; r++)
{
    for (int c = 0; c < w; c++)
    {
        if (!land[r, c] || seen[r, c]) continue;
        islands++;
        int size = 0;
        var todo = new Stack<(int, int)>();
        todo.Push((r, c));
        seen[r, c] = true;
        while (todo.Count > 0)
        {
            var (y, x) = todo.Pop();
            size++;
            int[] dy = { -1, 1, 0, 0 };
            int[] dx = { 0, 0, -1, 1 };
            for (int k = 0; k < 4; k++)
            {
                int ny = y + dy[k], nx = x + dx[k];
                if (ny < 0 || ny >= h || nx < 0 || nx >= w) continue;
                if (land[ny, nx] && !seen[ny, nx])
                {
                    seen[ny, nx] = true;
                    todo.Push((ny, nx));
                }
            }
        }
        if (size > largest) largest = size;
    }
}
Console.WriteLine($"islands {islands}, largest {largest}");` },

    "k-u4-brackets": { unit: "U4", lesson: "4.7", kind: "algorithm", title: "Where the brackets break", tier: "core", minutes: 25,
      concepts: ["stack", "tuple"], requires: ["foreach", "switch", "input-loop"],
      statement: ["Read lines until `end`. In each, `()`, `[]` and `{}` must close in order; every other character is ignored. Push each opening bracket with its position on a `Stack<(char, int)>`, and print one line per input:", { ol: [
        "`unexpected X at P` for the first closing bracket that does not match (positions count from 1).",
        "`unclosed X at P` if the line ends with brackets still open — the innermost one, the last opened.",
        "Otherwise `ok, depth D` — D the deepest nesting reached (0 for no brackets)."
      ] }],
      starter: `string line = Console.ReadLine();
`,
      examples: [{ stdin: "f(a[i]) { x }\n(]\nend", out: "ok, depth 2\nunexpected ] at 2" }, { stdin: "((a)\nend", out: "unclosed ( at 1" }],
      hidden: [{ stdin: "end", out: "" }, { stdin: "\nno brackets\nend", out: "ok, depth 0\nok, depth 0" }, { stdin: "{[()()]}\n)\n([)]\n{{{{}}}}\nend", out: "ok, depth 3\nunexpected ) at 1\nunexpected ) at 3\nok, depth 4" }, { stdin: "(()\n[{\nend", out: "unclosed ( at 1\nunclosed { at 2" }],
      rules: [uses(/Stack\s*<\s*\(\s*char\s*,\s*int\s*\)\s*>/, "Keep each open bracket with its position: Stack<(char, int)>.", "stack")],
      hints: ["Opening bracket: push (ch, i + 1). Closing bracket: if the stack is empty or the top is not its partner, that is the unexpected one.",
        "A switch expression gives the partner: ')' => '(', ']' => '[', '}' => '{'.",
        "Depth is the stack's Count just after a push; at the end, a stack with anything left means unclosed — Peek() is the innermost."],
      answer: `string line = Console.ReadLine();
while (line != "end")
{
    Console.WriteLine(Check(line));
    line = Console.ReadLine();
}

string Check(string text)
{
    var open = new Stack<(char, int)>();
    int depth = 0;
    for (int i = 0; i < text.Length; i++)
    {
        char ch = text[i];
        if (ch == '(' || ch == '[' || ch == '{')
        {
            open.Push((ch, i + 1));
            if (open.Count > depth) depth = open.Count;
            continue;
        }
        char partner = ch switch { ')' => '(', ']' => '[', '}' => '{', _ => ' ' };
        if (partner == ' ') continue;
        if (open.Count == 0 || open.Peek().Item1 != partner) return $"unexpected {ch} at {i + 1}";
        open.Pop();
    }
    if (open.Count > 0)
    {
        var (b, at) = open.Peek();
        return $"unclosed {b} at {at}";
    }
    return $"ok, depth {depth}";
}` },

    "k-u4-run-length": { unit: "U4", lesson: "4.7", kind: "algorithm", title: "Runs of numbers", tier: "core", minutes: 25,
      concepts: ["tuple", "list"], requires: ["array-loop", "parse", "deconstruct"],
      statement: ["Read one line of whole numbers separated by single spaces.", { ol: [
        "Squash each run of equal neighbours into a `(value, count)` tuple in a `List`.",
        "Print the runs as `v×n` separated by spaces.",
        "Print `longest v×n` (the first, if several tie) and `R runs from N numbers`. An empty line, or no input at all, prints only `empty`."
      ] }],
      starter: `string line = Console.ReadLine();
`,
      examples: [{ stdin: "4 4 4 1 1 7 4 4", out: "4×3 1×2 7×1 4×2\nlongest 4×3\n4 runs from 8 numbers" }, { stdin: "5", out: "5×1\nlongest 5×1\n1 runs from 1 numbers" }],
      hidden: [{ stdin: "", out: "empty" }, { stdin: "1 2 3", out: "1×1 2×1 3×1\nlongest 1×1\n3 runs from 3 numbers" }, { stdin: "-2 -2 0 0 -2 -2", out: "-2×2 0×2 -2×2\nlongest -2×2\n3 runs from 6 numbers" }, { stdin: "9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 3", out: "9×20 3×1\nlongest 9×20\n2 runs from 21 numbers" }],
      rules: [uses(/List\s*<\s*\(/, "Keep the runs in a List of tuples.", "tuples")],
      hints: ["Compare each number with the last run: the same value adds one to its count; a new value starts a run of 1.",
        "A tuple in a list cannot be changed in place: replace it, runs[^1] = (v, n + 1), or runs[runs.Count - 1] = …",
        "Deconstruct as you print: foreach (var (v, n) in runs) …; keep the best count strictly greater, so the first longest stays."],
      answer: `string line = Console.ReadLine();
if (line == null || line == "")
{
    Console.WriteLine("empty");
    return;
}
string[] parts = line.Split(' ');
var runs = new List<(int Value, int Count)>();
foreach (string p in parts)
{
    int v = int.Parse(p);
    if (runs.Count > 0 && runs[runs.Count - 1].Value == v) runs[runs.Count - 1] = (v, runs[runs.Count - 1].Count + 1);
    else runs.Add((v, 1));
}
string text = "";
int bestValue = 0, bestCount = 0;
foreach (var (v, n) in runs)
{
    text += (text == "" ? "" : " ") + $"{v}×{n}";
    if (n > bestCount)
    {
        bestValue = v;
        bestCount = n;
    }
}
Console.WriteLine(text);
Console.WriteLine($"longest {bestValue}×{bestCount}");
Console.WriteLine($"{runs.Count} runs from {parts.Length} numbers");` },

    "k-u4-anagrams": { unit: "U4", lesson: "4.8", kind: "algorithm", title: "Anagram families", tier: "core", minutes: 25,
      concepts: ["dictionary", "sorting"], requires: ["list", "array", "foreach"],
      statement: ["Read one line of lower-case words separated by single spaces.", { ol: [
        "Group the words that are anagrams of each other: the key is the word's letters sorted (`listen` and `silent` are both `eilnst`). A word repeated counts each time.",
        "Print every group of two or more words as `key: w1 w2 …`, in the order each group's first word appeared.",
        "Then print `singles N`, the words with no partner."
      ] }],
      starter: `string[] words = Console.ReadLine().Split(' ');
`,
      examples: [{ stdin: "listen stone silent notes tones enlist cat", out: "eilnst: listen silent enlist\nenost: stone notes tones\nsingles 1" }, { stdin: "abc def", out: "singles 2" }],
      hidden: [{ stdin: "a", out: "singles 1" }, { stdin: "loop loop pool polo", out: "loop: loop loop pool polo\nsingles 0" }, { stdin: "ab ba ab cd dc x", out: "ab: ab ba ab\ncd: cd dc\nsingles 1" }],
      rules: [uses(/Dictionary\s*<\s*string\s*,\s*List\s*<\s*string\s*>\s*>/, "Group with a Dictionary<string, List<string>>.", "groups")],
      hints: ["The key: char[] cs = w.ToCharArray(); Array.Sort(cs); string key = new string(cs);",
        "Dictionary<string, List<string>>: add a new list the first time a key is seen, and remember the key's order in a List<string>.",
        "Walk the key order: a list of Count ≥ 2 prints as a group; a list of 1 adds to singles."],
      answer: `string[] words = Console.ReadLine().Split(' ');
var groups = new Dictionary<string, List<string>>();
var order = new List<string>();
foreach (string w in words)
{
    char[] cs = w.ToCharArray();
    Array.Sort(cs);
    string key = new string(cs);
    if (!groups.ContainsKey(key))
    {
        groups[key] = new List<string>();
        order.Add(key);
    }
    groups[key].Add(w);
}
int singles = 0;
foreach (string key in order)
{
    if (groups[key].Count >= 2) Console.WriteLine($"{key}: {string.Join(" ", groups[key])}");
    else singles++;
}
Console.WriteLine($"singles {singles}");` },

    "k-u4-top-three": { unit: "U4", lesson: "4.8", kind: "algorithm", title: "The top three", tier: "stretch", minutes: 30, phone: false,
      concepts: ["sorting", "trygetvalue"], requires: ["dictionary", "list", "tuple", "input-loop", "methods"],
      statement: ["Read lines `name score` until `end`. Then:", { ol: [
        "Skip a bad line — not exactly two words, or a score that is not all digits — printing `skip: LINE`.",
        "A name seen again keeps its best score (use `TryGetValue`).",
        "Print the top three as `1. name score`, highest first, ties in name order (`string.CompareOrdinal`). Fewer names print what there is; none prints `no scores`."
      ] }],
      starter: `var best = new Dictionary<string, int>();
string line = Console.ReadLine();
`,
      examples: [{ stdin: "ada 72\nkai 91\nbo 72\nada 95\nend", out: "1. ada 95\n2. kai 91\n3. bo 72" }, { stdin: "end", out: "no scores" }],
      hidden: [{ stdin: "zed 10\nend", out: "1. zed 10" }, { stdin: "ann 5\nbob 5\ncy 5\ndee 5\nend", out: "1. ann 5\n2. bob 5\n3. cy 5" }, { stdin: "x 1 2\ny\nz -3\nw 7a\nv 40\nu \nend", out: "skip: x 1 2\nskip: y\nskip: z -3\nskip: w 7a\nskip: u\n1. v 40" }, { stdin: "eve 0\neve 3\neve 1\nend", out: "1. eve 3" }],
      rules: [uses(/TryGetValue/, "Look up a name's best score with TryGetValue.", "trygetvalue"), uses(/\.Sort\s*\(/, "Sort the list with Sort and a comparison.", "sort")],
      hints: ["A score is good when it is not empty and every char is between '0' and '9' — a small bool method.",
        "if (!best.TryGetValue(name, out int old) || score > old) best[name] = score;",
        "Copy to a List<(string Name, int Score)> and Sort((a, b) => a.Score != b.Score ? b.Score.CompareTo(a.Score) : string.CompareOrdinal(a.Name, b.Name)); then print the first Math.Min(3, Count)."],
      answer: `var best = new Dictionary<string, int>();
string line = Console.ReadLine();
while (line != "end")
{
    string[] parts = line.Split(' ');
    if (parts.Length != 2 || !AllDigits(parts[1]))
    {
        Console.WriteLine($"skip: {line}");
    }
    else
    {
        int score = int.Parse(parts[1]);
        if (!best.TryGetValue(parts[0], out int old) || score > old) best[parts[0]] = score;
    }
    line = Console.ReadLine();
}
var table = new List<(string Name, int Score)>();
foreach (var pair in best) table.Add((pair.Key, pair.Value));
if (table.Count == 0)
{
    Console.WriteLine("no scores");
    return;
}
table.Sort((a, b) => a.Score != b.Score ? b.Score.CompareTo(a.Score) : string.CompareOrdinal(a.Name, b.Name));
for (int i = 0; i < Math.Min(3, table.Count); i++) Console.WriteLine($"{i + 1}. {table[i].Name} {table[i].Score}");

bool AllDigits(string s)
{
    if (s == "") return false;
    foreach (char c in s)
    {
        if (c < '0' || c > '9') return false;
    }
    return true;
}` },

    "k-u4-stock-dict": { unit: "U4", lesson: "4.9", kind: "refactor", title: "Swap the parallel lists", tier: "core", minutes: 25,
      concepts: ["dictionary", "choose-collection"], requires: ["list", "trygetvalue", "input-loop", "else-if"],
      statement: ["The starter keeps stock in two parallel lists and searches them with a loop in every command. Refactor it:", { ol: [
        "Keep the output exactly the same for any commands (`add ITEM N`, `take ITEM N`, `count ITEM`, then `end`, which lists the stock in the order items were first added).",
        "Hold the stock in one `Dictionary<string, int>` — no parallel lists.",
        "Use at most two loops: the one reading commands and the one listing the stock."
      ] }],
      starter: `var names = new List<string>();
var counts = new List<int>();
string line = Console.ReadLine();
while (line != "end")
{
    string[] p = line.Split(' ');
    if (p[0] == "add")
    {
        int at = -1;
        for (int i = 0; i < names.Count; i++) if (names[i] == p[1]) at = i;
        if (at == -1)
        {
            names.Add(p[1]);
            counts.Add(0);
            at = names.Count - 1;
        }
        counts[at] += int.Parse(p[2]);
        Console.WriteLine($"{p[1]}: {counts[at]}");
    }
    else if (p[0] == "take")
    {
        int at = -1;
        for (int i = 0; i < names.Count; i++) if (names[i] == p[1]) at = i;
        if (at == -1) Console.WriteLine($"no {p[1]}");
        else if (counts[at] < int.Parse(p[2])) Console.WriteLine($"not enough {p[1]}");
        else
        {
            counts[at] -= int.Parse(p[2]);
            Console.WriteLine($"{p[1]}: {counts[at]}");
        }
    }
    else if (p[0] == "count")
    {
        int at = -1;
        for (int i = 0; i < names.Count; i++) if (names[i] == p[1]) at = i;
        if (at == -1) Console.WriteLine($"no {p[1]}");
        else Console.WriteLine($"{p[1]}: {counts[at]}");
    }
    line = Console.ReadLine();
}
for (int i = 0; i < names.Count; i++) Console.WriteLine($"{names[i]} {counts[i]}");
`,
      examples: [{ stdin: "add tea 5\nadd jam 2\ntake tea 3\ncount jam\nend", out: "tea: 5\njam: 2\ntea: 2\njam: 2\ntea 2\njam 2" }, { stdin: "take milk 1\nend", out: "no milk" }],
      hidden: [{ stdin: "end", out: "" }, { stdin: "add egg 6\ntake egg 7\ntake egg 6\ncount egg\nadd egg 0\nend", out: "egg: 6\nnot enough egg\negg: 0\negg: 0\negg: 0\negg 0" }, { stdin: "count x\nadd b 1\nadd a 1\nadd b 2\nend", out: "no x\nb: 1\na: 1\nb: 3\nb 3\na 1" }],
      rules: [uses(/Dictionary\s*<\s*string\s*,\s*int\s*>/, "Hold the stock in a Dictionary<string, int>.", "dict"), bans(/List\s*<\s*(string|int)\s*>/, "No parallel lists: the dictionary holds both.", "no-lists"), loops(2)],
      hints: ["The dictionary answers \"is it there, and how many?\" in one step: no search loop at all.",
        "add: stock[item] = stock.GetValueOrDefault(item) + n; take and count: if (!stock.TryGetValue(item, out int have)) …",
        "A dictionary you only add to lists its keys in the order they were added: foreach (var pair in stock) …"],
      answer: `var stock = new Dictionary<string, int>();
string line = Console.ReadLine();
while (line != "end")
{
    string[] p = line.Split(' ');
    string item = p[1];
    if (p[0] == "add")
    {
        stock[item] = stock.GetValueOrDefault(item) + int.Parse(p[2]);
        Console.WriteLine($"{item}: {stock[item]}");
    }
    else if (!stock.TryGetValue(item, out int have)) Console.WriteLine($"no {item}");
    else if (p[0] == "count") Console.WriteLine($"{item}: {have}");
    else if (have < int.Parse(p[2])) Console.WriteLine($"not enough {item}");
    else
    {
        stock[item] = have - int.Parse(p[2]);
        Console.WriteLine($"{item}: {stock[item]}");
    }
    line = Console.ReadLine();
}
foreach (var pair in stock) Console.WriteLine($"{pair.Key} {pair.Value}");` },

    /* ================================================================
       Unit 5 · Text: strings, parsing, formatting
       ================================================================ */
    "k-u5-ledger-format": { unit: "U5", lesson: "5.3", kind: "refactor", title: "Let the format do it", tier: "core", minutes: 20,
      concepts: ["align", "format-numbers"], requires: ["split", "decimal", "input-loop"],
      statement: ["The starter prints a ledger by padding with loops and grouping thousands by hand. Refactor it:", { ol: [
        "Keep the output exactly the same for any lines `name amount` (at most two decimal places) up to `end`: the name in 12 columns on the left, the amount in 14 on the right with thousands separators and two decimals, then a `TOTAL` line.",
        "Do the padding and grouping with alignment and a format specifier in an interpolated string — no `PadLeft`, no `PadRight`, no hand-made separators.",
        "Use only one loop: the one reading the lines."
      ] }],
      starter: `string line = Console.ReadLine();
decimal total = 0;
while (line != "end")
{
    string[] p = line.Split(' ');
    decimal amount = decimal.Parse(p[1]);
    total += amount;
    string name = p[0];
    while (name.Length < 12) name = name + " ";
    string money = Money(amount);
    while (money.Length < 14) money = " " + money;
    Console.WriteLine(name + money);
    line = Console.ReadLine();
}
string t = "TOTAL";
while (t.Length < 12) t = t + " ";
string tm = Money(total);
while (tm.Length < 14) tm = " " + tm;
Console.WriteLine(t + tm);

string Money(decimal d)
{
    decimal size = Math.Abs(d);
    string whole = ((long)size).ToString();
    string grouped = "";
    int k = 0;
    for (int i = whole.Length - 1; i >= 0; i--)
    {
        grouped = whole[i] + grouped;
        k++;
        if (k % 3 == 0 && i > 0) grouped = "," + grouped;
    }
    int pence = (int)Math.Round(size * 100 % 100);
    return (d < 0 ? "-" : "") + grouped + "." + pence.ToString("D2");
}
`,
      examples: [{ stdin: "rent 1250\nfood 312.4\nrefund -45.5\nend", out: "rent              1,250.00\nfood                312.40\nrefund              -45.50\nTOTAL             1,516.90" }, { stdin: "end", out: "TOTAL                 0.00" }],
      hidden: [{ stdin: "car 1234567.89\nend", out: "car           1,234,567.89\nTOTAL         1,234,567.89" }, { stdin: "averyveryverylongname 3\nx 0.07\nend", out: "averyveryverylongname          3.00\nx                     0.07\nTOTAL                 3.07" }, { stdin: "a -0.5\nb 999.99\nc 0.01\nend", out: "a                    -0.50\nb                   999.99\nc                     0.01\nTOTAL               999.50" }],
      rules: [bans(/\bPad(Left|Right)\b/, "No PadLeft or PadRight: alignment ({x,-12} and {x,14}) does the padding.", "no-pad"), uses(/:N2\}/, "Group the thousands with the N2 format.", "n2"), loops(1, "Use only the loop that reads the lines.")],
      hints: ["{value,14} pads on the left to 14 characters; {value,-12} pads on the right.",
        "N2 gives the separators and two decimals: {amount,14:N2}.",
        "The whole Money method goes: one Console.WriteLine($\"{p[0],-12}{amount,14:N2}\"); per line, and the same for TOTAL."],
      answer: `string line = Console.ReadLine();
decimal total = 0;
while (line != "end")
{
    string[] p = line.Split(' ');
    decimal amount = decimal.Parse(p[1]);
    total += amount;
    Console.WriteLine($"{p[0],-12}{amount,14:N2}");
    line = Console.ReadLine();
}
Console.WriteLine($"{"TOTAL",-12}{total,14:N2}");` },

    "k-u5-csv-table": { unit: "U5", lesson: "5.4", kind: "algorithm", title: "A table from CSV", tier: "core", minutes: 25,
      concepts: ["tryparse", "align"], requires: ["split", "format-numbers", "input-loop"],
      statement: ["Read CSV lines `item,qty,price` until `end`; the first line is a header to skip.", { ol: [
        "Skip a line that has not exactly three fields, or whose quantity is not a whole number or price not a decimal (`TryParse`), printing `line N skipped` (N counts from 1 at the header).",
        "Print each good line as `{item,-10}{qty,4}{qty × price,9:F2}`.",
        "Finish with a line of 23 dashes and `{\"TOTAL\",-14}{total,9:F2}`."
      ] }],
      starter: `Console.ReadLine();
string line = Console.ReadLine();
`,
      examples: [{ stdin: "item,qty,price\ntea,2,1.20\nscone,3,2.75\nend", out: "tea          2     2.40\nscone        3     8.25\n-----------------------\nTOTAL             10.65" }, { stdin: "item,qty,price\nend", out: "-----------------------\nTOTAL              0.00" }],
      hidden: [{ stdin: "item,qty,price\njam,x,1\nmilk,1\nbread,1,two\neggs,12,0.25\n,1,1\nend", out: "line 2 skipped\nline 3 skipped\nline 4 skipped\neggs        12     3.00\n             1     1.00\n-----------------------\nTOTAL              4.00" }, { stdin: "item,qty,price\ncake,1,1000.5,extra\nhoney,0,9.99\nend", out: "line 2 skipped\nhoney        0     0.00\n-----------------------\nTOTAL              0.00" }, { stdin: "item,qty,price\npie,-2,3.5\nend", out: "pie         -2    -7.00\n-----------------------\nTOTAL             -7.00" }],
      rules: [uses(/TryParse/, "Check the numbers with TryParse.", "tryparse")],
      hints: ["Keep a line counter: the header is line 1, so the first data line is 2.",
        "string[] f = line.Split(','); if (f.Length != 3 || !int.TryParse(f[1], out int q) || !decimal.TryParse(f[2], out decimal p)) …",
        "{item,-10} pads on the right, {qty,4} on the left; new string('-', 23) draws the rule."],
      answer: `Console.ReadLine();
int n = 1;
decimal total = 0;
string line = Console.ReadLine();
while (line != "end")
{
    n++;
    string[] f = line.Split(',');
    if (f.Length != 3 || !int.TryParse(f[1], out int qty) || !decimal.TryParse(f[2], out decimal price))
    {
        Console.WriteLine($"line {n} skipped");
    }
    else
    {
        decimal cost = qty * price;
        total += cost;
        Console.WriteLine($"{f[0],-10}{qty,4}{cost,9:F2}");
    }
    line = Console.ReadLine();
}
Console.WriteLine(new string('-', 23));
Console.WriteLine($"{"TOTAL",-14}{total,9:F2}");` },

    "k-u5-word-wrap": { unit: "U5", lesson: "5.5", kind: "algorithm", title: "Wrap the paragraph", tier: "stretch", minutes: 30, phone: false,
      concepts: ["stringbuilder", "split"], requires: ["string-methods", "list", "foreach", "tryparse"],
      statement: ["The first line is a width; the second a paragraph (perhaps with extra spaces).", { ol: [
        "A width that is not a whole number of at least 1 prints `bad width` and nothing else.",
        "Wrap the words greedily: as many as fit on a line of at most that width, one space between them. A word longer than the width sits on a line of its own. Build each line with a `StringBuilder`.",
        "Print the lines, then `lines N, longest L` (`lines 0, longest 0` for no words)."
      ] }],
      starter: `string widthText = Console.ReadLine();
string text = Console.ReadLine();
`,
      examples: [{ stdin: "16\nThe quick brown fox jumps over the lazy dog", out: "The quick brown\nfox jumps over\nthe lazy dog\nlines 3, longest 15" }, { stdin: "zero\nhello", out: "bad width" }],
      hidden: [{ stdin: "10\n", out: "lines 0, longest 0" }, { stdin: "5\nextraordinary  is   a long word", out: "extraordinary\nis a\nlong\nword\nlines 4, longest 13" }, { stdin: "1\na b c", out: "a\nb\nc\nlines 3, longest 1" }, { stdin: "80\nshort line", out: "short line\nlines 1, longest 10" }, { stdin: "0\nx", out: "bad width" }],
      rules: [uses(/StringBuilder/, "Build each line with a StringBuilder.", "sb")],
      hints: ["Split(' ', StringSplitOptions.RemoveEmptyEntries) drops the empty words that extra spaces make.",
        "Before adding a word: if the line is not empty and line.Length + 1 + word.Length > width, the line is full — keep it and Clear() the builder.",
        "Keep the finished lines in a List<string> so you can count them and find the longest after printing."],
      answer: `using System.Text;
string widthText = Console.ReadLine();
string text = Console.ReadLine() ?? "";
if (!int.TryParse(widthText, out int width) || width < 1)
{
    Console.WriteLine("bad width");
    return;
}
var lines = new List<string>();
var sb = new StringBuilder();
foreach (string word in text.Split(' ', StringSplitOptions.RemoveEmptyEntries))
{
    if (sb.Length > 0 && sb.Length + 1 + word.Length > width)
    {
        lines.Add(sb.ToString());
        sb.Clear();
    }
    if (sb.Length > 0) sb.Append(' ');
    sb.Append(word);
}
if (sb.Length > 0) lines.Add(sb.ToString());
int longest = 0;
foreach (string l in lines)
{
    Console.WriteLine(l);
    if (l.Length > longest) longest = l.Length;
}
Console.WriteLine($"lines {lines.Count}, longest {longest}");` },

    "k-u5-names": { unit: "U5", lesson: "5.7", kind: "algorithm", title: "Tidy the register", tier: "core", minutes: 25,
      concepts: ["char-methods", "comparison"], requires: ["string-methods", "split", "join", "list", "sorting", "stringbuilder"],
      statement: ["Read names, one per line, until `end`. Blank lines are skipped.", { ol: [
        "Tidy each name: trim it, squeeze runs of spaces to one, and capitalise the first letter of every part — after a space, a hyphen or an apostrophe — making the other letters lower case (`  o'NEIL-smith  ` is `O'Neil-Smith`).",
        "Drop a name already in the list, comparing without regard to case.",
        "Print the names sorted with `StringComparison.OrdinalIgnoreCase`, then `N names`."
      ] }],
      starter: `var names = new List<string>();
string line = Console.ReadLine();
`,
      examples: [{ stdin: "  ada   lovelace\nKAI\n o'NEIL-smith \nkai\nend", out: "Ada Lovelace\nKai\nO'Neil-Smith\n3 names" }, { stdin: "end", out: "0 names" }],
      hidden: [{ stdin: "\n   \nend", out: "0 names" }, { stdin: "zoë\nÉmile zola\nbob\nend", out: "Bob\nZoë\nÉmile Zola\n3 names" }, { stdin: "mary-jane o'hara\nMARY-JANE O'HARA\nanne\nend", out: "Anne\nMary-Jane O'Hara\n2 names" }],
      rules: [uses(/OrdinalIgnoreCase/, "Compare and sort with StringComparison.OrdinalIgnoreCase.", "ignore-case"), uses(/char\.To(Upper|Lower)/, "Change each letter's case with char.ToUpper and char.ToLower.", "char")],
      hints: ["Split(' ', StringSplitOptions.RemoveEmptyEntries) then string.Join(\" \", parts) squeezes the spaces.",
        "Walk the characters with a flag 'start of a part': set it after ' ', '-' or '\\''; char.ToUpper at a start, char.ToLower otherwise.",
        "Before adding, check every name already kept with string.Equals(a, b, StringComparison.OrdinalIgnoreCase); sort with string.Compare(a, b, StringComparison.OrdinalIgnoreCase)."],
      answer: `using System.Text;
var names = new List<string>();
string line = Console.ReadLine();
while (line != "end")
{
    string tidy = Tidy(line);
    if (tidy != "" && !Has(names, tidy)) names.Add(tidy);
    line = Console.ReadLine();
}
names.Sort((a, b) => string.Compare(a, b, StringComparison.OrdinalIgnoreCase));
foreach (string n in names) Console.WriteLine(n);
Console.WriteLine($"{names.Count} names");

string Tidy(string raw)
{
    string squeezed = string.Join(" ", raw.Split(' ', StringSplitOptions.RemoveEmptyEntries));
    var sb = new StringBuilder();
    bool start = true;
    foreach (char c in squeezed)
    {
        sb.Append(start ? char.ToUpper(c) : char.ToLower(c));
        start = c == ' ' || c == '-' || c == '\\'';
    }
    return sb.ToString();
}
bool Has(List<string> list, string name)
{
    foreach (string n in list)
    {
        if (string.Equals(n, name, StringComparison.OrdinalIgnoreCase)) return true;
    }
    return false;
}` },

    "k-u5-log-users": { unit: "U5", lesson: "5.8", kind: "algorithm", title: "Who did what", tier: "stretch", minutes: 30, phone: false,
      concepts: ["regex", "regex-groups"], requires: ["dictionary", "input-loop", "sorting", "join"],
      statement: ["Read log lines until `end`. A good line looks like `2026-12-11 09:15:02 user=ada action=login` — a date, a time, then `user=` and `action=` with letters and digits.", { ol: [
        "Match each line with one regular expression with named groups for the user and the action; a line that does not match counts as bad.",
        "Count each user's actions.",
        "Print the users in ordinal order as `user: action n, action n` (actions in the order that user first did them), then `bad N`."
      ] }],
      starter: `using System.Text.RegularExpressions;
string line = Console.ReadLine();
`,
      examples: [{ stdin: "2026-12-11 09:15:02 user=kai action=login\n2026-12-11 09:16:40 user=ada action=login\n2026-12-11 09:20:00 user=kai action=upload\nnot a log line\n2026-12-11 09:31:12 user=kai action=login\nend", out: "ada: login 1\nkai: login 2, upload 1\nbad 1" }, { stdin: "end", out: "bad 0" }],
      hidden: [{ stdin: "junk\n\nend", out: "bad 2" }, { stdin: "2026-12-11 10:00:00 user=bo action=x\n2026-12-11 10:00:00 user=Bo action=x\n2026-12-11 10:00:00 user=bo action=x extra\nend", out: "Bo: x 1\nbo: x 1\nbad 1" }, { stdin: "2026-1-11 10:00:00 user=a action=b\n2026-12-11 10:00 user=a action=b\n2026-12-11 23:59:59 user=z9 action=logout\nend", out: "z9: logout 1\nbad 2" }],
      rules: [raw(/\(\?<\w+>/, "Name the groups: (?<user>…) and (?<action>…).", "named")],
      hints: ["^\\d{4}-\\d{2}-\\d{2} \\d{2}:\\d{2}:\\d{2} user=(?<user>\\w+) action=(?<action>\\w+)$ — anchor both ends.",
        "m.Groups[\"user\"].Value reads a named group; a Dictionary<string, Dictionary<string, int>> holds each user's counts (it keeps first-seen order).",
        "Sort the user names with string.CompareOrdinal, then join each inner pair as $\"{action} {n}\" with \", \"."],
      answer: `using System.Text.RegularExpressions;
var log = new Regex(@"^\\d{4}-\\d{2}-\\d{2} \\d{2}:\\d{2}:\\d{2} user=(?<user>\\w+) action=(?<action>\\w+)$");
var counts = new Dictionary<string, Dictionary<string, int>>();
int bad = 0;
string line = Console.ReadLine();
while (line != "end")
{
    Match m = log.Match(line);
    if (!m.Success) bad++;
    else
    {
        string user = m.Groups["user"].Value, action = m.Groups["action"].Value;
        if (!counts.ContainsKey(user)) counts[user] = new Dictionary<string, int>();
        counts[user][action] = counts[user].GetValueOrDefault(action) + 1;
    }
    line = Console.ReadLine();
}
var users = new List<string>(counts.Keys);
users.Sort((a, b) => string.CompareOrdinal(a, b));
foreach (string u in users)
{
    var parts = new List<string>();
    foreach (var pair in counts[u]) parts.Add($"{pair.Key} {pair.Value}");
    Console.WriteLine($"{u}: {string.Join(", ", parts)}");
}
Console.WriteLine($"bad {bad}");` },

    "k-u5-durations": { unit: "U5", lesson: "5.9", kind: "algorithm", title: "Add up the durations", tier: "core", minutes: 25,
      concepts: ["timespan", "regex-groups"], requires: ["regex", "tryparse", "format-numbers", "input-loop"],
      statement: ["Read durations, one per line, until `end`, written like `1h30m`, `45m`, `2h`, `90s` or `1h5m30s` (hours, minutes, seconds, each part optional but in that order, at least one).", { ol: [
        "Read the parts with a regular expression; anything else prints `bad: TEXT`.",
        "Add the good ones up as a `TimeSpan`, printing each as `TEXT = H:MM:SS`.",
        "Print `total H:MM:SS` and `longest TEXT` (the first, if several tie), or only `total 0:00:00` if there were none."
      ] }],
      starter: `using System.Text.RegularExpressions;
string line = Console.ReadLine();
`,
      examples: [{ stdin: "1h30m\n45m\n90s\nend", out: "1h30m = 1:30:00\n45m = 0:45:00\n90s = 0:01:30\ntotal 2:16:30\nlongest 1h30m" }, { stdin: "end", out: "total 0:00:00" }],
      hidden: [{ stdin: "h\n30m1h\n\n1.5h\nend", out: "bad: h\nbad: 30m1h\nbad:\nbad: 1.5h\ntotal 0:00:00" }, { stdin: "25h\n59m59s\n1s\nend", out: "25h = 25:00:00\n59m59s = 0:59:59\n1s = 0:00:01\ntotal 26:00:00\nlongest 25h" }, { stdin: "2h\n120m\n7200s\nend", out: "2h = 2:00:00\n120m = 2:00:00\n7200s = 2:00:00\ntotal 6:00:00\nlongest 2h" }],
      rules: [uses(/TimeSpan/, "Keep the time as a TimeSpan.", "timespan")],
      hints: ["^(?:(\\d+)h)?(?:(\\d+)m)?(?:(\\d+)s)?$ — and reject the empty match: the line must not be \"\".",
        "An empty group's Value is \"\": read each with int.TryParse(…, out int h) and treat a failure as 0.",
        "new TimeSpan(h, m, s) builds one; print with (int)t.TotalHours and t.Minutes:D2 and t.Seconds:D2."],
      answer: `using System.Text.RegularExpressions;
var rx = new Regex(@"^(?:(\\d+)h)?(?:(\\d+)m)?(?:(\\d+)s)?$");
TimeSpan total = TimeSpan.Zero, longest = TimeSpan.Zero;
string longestText = "";
string line = Console.ReadLine();
while (line != "end")
{
    Match m = rx.Match(line);
    if (line == "" || !m.Success)
    {
        Console.WriteLine($"bad: {line}");
        line = Console.ReadLine();
        continue;
    }
    int.TryParse(m.Groups[1].Value, out int h);
    int.TryParse(m.Groups[2].Value, out int min);
    int.TryParse(m.Groups[3].Value, out int s);
    var t = new TimeSpan(h, min, s);
    Console.WriteLine($"{line} = {Show(t)}");
    total += t;
    if (longestText == "" || t > longest)
    {
        longest = t;
        longestText = line;
    }
    line = Console.ReadLine();
}
Console.WriteLine($"total {Show(total)}");
if (longestText != "") Console.WriteLine($"longest {longestText}");

string Show(TimeSpan t) => $"{(int)t.TotalHours}:{t.Minutes:D2}:{t.Seconds:D2}";` },

    "k-u5-birthdays": { unit: "U5", lesson: "5.9", kind: "algorithm", title: "Next birthdays", tier: "stretch", minutes: 30, phone: false,
      concepts: ["datetime", "date-format"], requires: ["tryparse", "timespan", "split", "input-loop", "culture"],
      statement: ["The first line is today's date as `yyyy-MM-dd`. Then lines `name yyyy-MM-dd` until `end`. Read every date with `DateTime.TryParseExact` and `CultureInfo.InvariantCulture`.", { ol: [
        "A date that does not parse prints `name: bad date`; one after today prints `name: not born yet`.",
        "Otherwise work out the age in whole years today, and the next birthday on or after today (`AddYears`: a 29 February birthday falls on 28 February in other years).",
        "Print `name: age A, next Ddd d MMM yyyy in D days` — the date in that format, invariant culture."
      ] }],
      starter: `using System.Globalization;
string todayText = Console.ReadLine();
`,
      examples: [{ stdin: "2026-12-11\nada 1990-03-15\nkai 2001-12-11\nend", out: "ada: age 36, next Mon 15 Mar 2027 in 94 days\nkai: age 25, next Fri 11 Dec 2026 in 0 days" }, { stdin: "2026-12-11\nend", out: "" }],
      hidden: [{ stdin: "2026-12-11\nleap 2004-02-29\nbad 2026-13-01\nsoon 2027-01-01\nnew 2026-12-12\nend", out: "leap: age 22, next Sun 28 Feb 2027 in 79 days\nbad: bad date\nsoon: not born yet\nnew: not born yet" }, { stdin: "2028-02-29\nleap 2004-02-29\nyday 2000-02-28\nend", out: "leap: age 24, next Tue 29 Feb 2028 in 0 days\nyday: age 28, next Wed 28 Feb 2029 in 365 days" }, { stdin: "2026-01-01\neve 1999-12-31\nend", out: "eve: age 26, next Thu 31 Dec 2026 in 364 days" }],
      rules: [uses(/TryParseExact/, "Read the dates with DateTime.TryParseExact.", "exact"), uses(/AddYears/, "Find the birthday with AddYears.", "addyears")],
      hints: ["DateTime.TryParseExact(text, \"yyyy-MM-dd\", CultureInfo.InvariantCulture, DateTimeStyles.None, out DateTime d)",
        "This year's birthday: born.AddYears(today.Year - born.Year). If it is before today the next one is a year later, and the age is one less.",
        "(next - today).Days is the gap; next.ToString(\"ddd d MMM yyyy\", CultureInfo.InvariantCulture) the date."],
      answer: `using System.Globalization;
DateTime today = DateTime.ParseExact(Console.ReadLine(), "yyyy-MM-dd", CultureInfo.InvariantCulture);
string line = Console.ReadLine();
while (line != "end")
{
    string[] p = line.Split(' ');
    line = Console.ReadLine();
    if (!DateTime.TryParseExact(p[1], "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out DateTime born))
    {
        Console.WriteLine($"{p[0]}: bad date");
        continue;
    }
    if (born > today)
    {
        Console.WriteLine($"{p[0]}: not born yet");
        continue;
    }
    int age = today.Year - born.Year;
    DateTime next = born.AddYears(age);
    if (next < today)
    {
        next = born.AddYears(age + 1);
    }
    else if (next > today) age--;
    Console.WriteLine($"{p[0]}: age {age}, next {next.ToString("ddd d MMM yyyy", CultureInfo.InvariantCulture)} in {(next - today).Days} days");
}` },

    /* ================================================================
       Unit 6 · Files, exceptions and debugging
       ================================================================ */
    "k-u6-tidy-copy": { unit: "U6", lesson: "6.4", kind: "refactor", title: "Close it once", tier: "core", minutes: 20,
      concepts: ["using-dispose", "try-catch"], requires: ["read-file", "write-file", "string-methods"],
      fs: { "in.txt": "buy milk\n\n  call kai \nship it\n" },
      statement: ["The starter copies `in.txt` to `out.txt` (blank lines dropped, each line trimmed, numbered and in capitals), but it closes the writer by hand in two places. Refactor it:", { ol: [
        "Keep the output exactly the same — with or without `in.txt`.",
        "Let a `using` close the writer, whatever happens.",
        "No `Close()` or `Dispose()` calls of your own."
      ] }],
      starter: `StreamWriter writer = new StreamWriter("out.txt");
try
{
    string[] lines = File.ReadAllLines("in.txt");
    int n = 0;
    foreach (string l in lines)
    {
        if (l.Trim() == "") continue;
        n++;
        writer.WriteLine($"{n}: {l.Trim().ToUpper()}");
    }
    writer.Close();
    Console.WriteLine($"wrote {n} lines");
}
catch (FileNotFoundException)
{
    writer.Close();
    Console.WriteLine("no in.txt");
}
Console.WriteLine(File.ReadAllText("out.txt"));
`,
      examples: [{ stdin: "", out: "wrote 3 lines\n1: BUY MILK\n2: CALL KAI\n3: SHIP IT" }, { stdin: "", fs: { "in.txt": "one\n" }, out: "wrote 1 lines\n1: ONE" }],
      hidden: [{ stdin: "", fs: {}, out: "no in.txt" }, { stdin: "", fs: { "in.txt": "" }, out: "wrote 0 lines" }, { stdin: "", fs: { "in.txt": "\n   \n\t\n" }, out: "wrote 0 lines" }],
      rules: [uses(/\busing\s*(\(|var\b|StreamWriter\b)/, "Open the writer with using.", "using"), bans(/\.(Close|Dispose)\s*\(/, "No Close() or Dispose() of your own: using does it.", "no-close")],
      hints: ["using (var writer = new StreamWriter(\"out.txt\")) { … } closes the file when the block ends — even when an exception leaves it.",
        "Put the using block inside the try: a missing in.txt still leaves an empty out.txt, as before.",
        "Keep the count outside the block so the message after it can use it."],
      answer: `try
{
    int n = 0;
    using (var writer = new StreamWriter("out.txt"))
    {
        foreach (string l in File.ReadAllLines("in.txt"))
        {
            if (l.Trim() == "") continue;
            n++;
            writer.WriteLine($"{n}: {l.Trim().ToUpper()}");
        }
    }
    Console.WriteLine($"wrote {n} lines");
}
catch (FileNotFoundException)
{
    Console.WriteLine("no in.txt");
}
Console.WriteLine(File.ReadAllText("out.txt"));` },

    "k-u6-safe-divide": { unit: "U6", lesson: "6.4", kind: "algorithm", title: "Divide, whatever comes", tier: "core", minutes: 20,
      concepts: ["try-catch", "exceptions"], requires: ["split", "input-loop", "int-division", "modulo"],
      statement: ["Read lines `a b` until `end`. Let the exceptions happen, and catch them:", { ol: [
        "For a good line print `a / b = q r m` (whole-number division and remainder).",
        "Catch each problem by its type: `FormatException` prints `bad number`, `OverflowException` `too big`, `DivideByZeroException` `divide by zero`, `IndexOutOfRangeException` `need two numbers`.",
        "In a `finally`, count the lines tried; at the end print `tried T, ok N`."
      ] }],
      starter: `string line = Console.ReadLine();
`,
      examples: [{ stdin: "17 5\n9 0\nend", out: "17 / 5 = 3 r 2\ndivide by zero\ntried 2, ok 1" }, { stdin: "end", out: "tried 0, ok 0" }],
      hidden: [{ stdin: "x 2\n7\n99999999999 1\n-7 2\n\nend", out: "bad number\nneed two numbers\ntoo big\n-7 / 2 = -3 r -1\nbad number\ntried 5, ok 1" }, { stdin: "0 -3\n2147483647 -1\n12 4 9\nend", out: "0 / -3 = 0 r 0\n2147483647 / -1 = -2147483647 r 0\n12 / 4 = 3 r 0\ntried 3, ok 3" }, { stdin: "1 1\nabc def\n-9 -4\n4 0\nend", out: "1 / 1 = 1 r 0\nbad number\n-9 / -4 = 2 r -1\ndivide by zero\ntried 4, ok 2" }],
      rules: [uses(/catch\s*\(\s*DivideByZeroException/, "Catch DivideByZeroException by name.", "divzero"), uses(/catch\s*\(\s*FormatException/, "Catch FormatException by name.", "format"), uses(/\bfinally\b/, "Count the lines in a finally block.", "finally")],
      hints: ["Inside the try: string[] p = line.Split(' '); then int.Parse both — and let each step throw.",
        "One try, then four catch blocks, one per exception type; a catch only runs for its own type.",
        "finally runs after the try or a catch, every time: tried++ there. A line with three numbers just uses the first two."],
      answer: `int tried = 0, ok = 0;
string line = Console.ReadLine();
while (line != "end")
{
    try
    {
        string[] p = line.Split(' ');
        int a = int.Parse(p[0]);
        int b = int.Parse(p[1]);
        Console.WriteLine($"{a} / {b} = {a / b} r {a % b}");
        ok++;
    }
    catch (FormatException) { Console.WriteLine("bad number"); }
    catch (OverflowException) { Console.WriteLine("too big"); }
    catch (DivideByZeroException) { Console.WriteLine("divide by zero"); }
    catch (IndexOutOfRangeException) { Console.WriteLine("need two numbers"); }
    finally { tried++; }
    line = Console.ReadLine();
}
Console.WriteLine($"tried {tried}, ok {ok}");` },

    "k-u6-marks-report": { unit: "U6", lesson: "6.4", kind: "algorithm", title: "Marks to a report", tier: "core", minutes: 25,
      concepts: ["read-file", "write-file"], requires: ["split", "tryparse", "using-dispose", "try-catch", "format-numbers"],
      fs: { "marks.csv": "ada,72\nkai,abc\nlin,95\nbo,101\nmo\nzed,49\n" },
      statement: ["`marks.csv` holds lines `name,mark`.", { ol: [
        "Read it line by line; skip a line without exactly two fields or whose mark is not a whole number from 0 to 100.",
        "Write `report.txt` with a `using` `StreamWriter`: a line `name: mark` for each good one, then `average X.X` (or `average -` with none).",
        "Print the report file back, then `skipped N`. If `marks.csv` is missing, print only `no marks.csv`."
      ] }],
      starter: ``,
      examples: [{ stdin: "", out: "ada: 72\nlin: 95\nzed: 49\naverage 72.0\nskipped 3" }, { stdin: "", fs: { "marks.csv": "solo,100\n" }, out: "solo: 100\naverage 100.0\nskipped 0" }],
      hidden: [{ stdin: "", fs: {}, out: "no marks.csv" }, { stdin: "", fs: { "marks.csv": "" }, out: "average -\nskipped 0" }, { stdin: "", fs: { "marks.csv": "a,-1\nb,0\nc, 5\nd,5,5\n" }, out: "b: 0\nc: 5\naverage 2.5\nskipped 2" }],
      rules: [uses(/StreamWriter/, "Write the report with a StreamWriter.", "writer"), uses(/\busing\b/, "Close the writer with using.", "using")],
      hints: ["File.ReadLines(\"marks.csv\") inside a try; catch (FileNotFoundException) prints the message.",
        "int.TryParse(f[1], out int m) && m >= 0 && m <= 100 — a space before the number makes it… try it.",
        "Close the writer (end the using block) before File.ReadAllText(\"report.txt\") reads it back."],
      answer: `try
{
    int skipped = 0, count = 0, total = 0;
    using (var w = new StreamWriter("report.txt"))
    {
        foreach (string line in File.ReadLines("marks.csv"))
        {
            string[] f = line.Split(',');
            if (f.Length != 2 || !int.TryParse(f[1], out int m) || m < 0 || m > 100)
            {
                skipped++;
                continue;
            }
            w.WriteLine($"{f[0]}: {m}");
            count++;
            total += m;
        }
        w.WriteLine(count == 0 ? "average -" : $"average {(double)total / count:F1}");
    }
    Console.Write(File.ReadAllText("report.txt"));
    Console.WriteLine($"skipped {skipped}");
}
catch (FileNotFoundException)
{
    Console.WriteLine("no marks.csv");
}` },

    "k-u6-settings": { unit: "U6", lesson: "6.6", kind: "algorithm", title: "A settings file", tier: "stretch", minutes: 30, phone: false,
      concepts: ["throw-own", "validate-data"], requires: ["read-file", "try-catch", "dictionary", "tryparse", "string-methods"],
      fs: { "app.ini": "# my app\nname = Kurenai\nwidth=120\n\ntheme\nwidth = 80\n = blank\nmode=dark\n" },
      statement: ["Read `app.ini`: lines `key = value` (spaces around either are trimmed); blank lines and lines starting with `#` are skipped.", { ol: [
        "Write `(string, string) ParseLine(string line, int n)`, which THROWS a `FormatException` with the message `line N: no '='` or `line N: empty key`; a key already set throws an `ArgumentException` with `line N: KEY set twice`. The loop catches them, prints `error: MESSAGE` and goes on.",
        "Print the good settings in file order as `key = value`, then `S settings, E errors`.",
        "Validate: print `missing name` if there is no `name`, and `bad width` unless `width` is a whole number from 1 to 200 (a missing width is bad too)."
      ] }],
      starter: ``,
      examples: [{ stdin: "", out: "error: line 5: no '='\nerror: line 6: width set twice\nerror: line 7: empty key\nname = Kurenai\nwidth = 120\nmode = dark\n3 settings, 3 errors" }, { stdin: "", fs: { "app.ini": "name=x\nwidth=200\n" }, out: "name = x\nwidth = 200\n2 settings, 0 errors" }],
      hidden: [{ stdin: "", fs: { "app.ini": "" }, out: "0 settings, 0 errors\nmissing name\nbad width" }, { stdin: "", fs: { "app.ini": "#only\nwidth=0\nname=\nname=y\n" }, out: "error: line 4: name set twice\nwidth = 0\nname =\n2 settings, 1 errors\nbad width" }, { stdin: "", fs: { "app.ini": "a=b=c\nwidth=wide\nname = Ada Lovelace \n" }, out: "a = b=c\nwidth = wide\nname = Ada Lovelace\n3 settings, 0 errors\nbad width" }],
      rules: [uses(/throw\s+new\s+FormatException/, "Throw a FormatException for a line without '=' or a key.", "format"), uses(/throw\s+new\s+ArgumentException/, "Throw an ArgumentException for a key set twice.", "twice")],
      hints: ["IndexOf('=') finds the first '='; Substring before and after it, each Trim()med, are the key and the value.",
        "ParseLine needs the settings read so far to spot a repeat: pass the dictionary in, or check it before adding.",
        "catch (FormatException e) { … e.Message … } and the same for ArgumentException; the validation reads the dictionary at the end."],
      answer: `var settings = new Dictionary<string, string>();
int errors = 0, n = 0;
foreach (string line in File.ReadLines("app.ini"))
{
    n++;
    if (line.Trim() == "" || line.StartsWith("#")) continue;
    try
    {
        var (key, value) = ParseLine(line, n);
        if (settings.ContainsKey(key)) throw new ArgumentException($"line {n}: {key} set twice");
        settings[key] = value;
    }
    catch (FormatException e) { Console.WriteLine($"error: {e.Message}"); errors++; }
    catch (ArgumentException e) { Console.WriteLine($"error: {e.Message}"); errors++; }
}
foreach (var pair in settings) Console.WriteLine($"{pair.Key} = {pair.Value}");
Console.WriteLine($"{settings.Count} settings, {errors} errors");
if (!settings.ContainsKey("name")) Console.WriteLine("missing name");
if (!settings.TryGetValue("width", out string w) || !int.TryParse(w, out int width) || width < 1 || width > 200) Console.WriteLine("bad width");

(string, string) ParseLine(string line, int n)
{
    int at = line.IndexOf('=');
    if (at < 0) throw new FormatException($"line {n}: no '='");
    string key = line.Substring(0, at).Trim();
    if (key == "") throw new FormatException($"line {n}: empty key");
    return (key, line.Substring(at + 1).Trim());
}` },

    "k-u6-fix-temps": { unit: "U6", lesson: "6.7", kind: "algorithm", title: "Three bugs in the weather", tier: "core", minutes: 25,
      concepts: ["debugging", "validate-data"], requires: ["read-file", "tryparse", "format-numbers"],
      fs: { "temps.txt": "4\n-2\nfog\n7\n\n3\n" },
      statement: ["The starter should report on `temps.txt` (one whole-number reading per line; any other line is skipped) but it is wrong in three places. Debug it — run it, compare, narrow down — and fix only what is wrong. It must print:", { ol: [
        "`readings N` — the good readings.",
        "`mean X.X` — their mean to one decimal place, worked out without losing the fraction.",
        "`max M on line L` — the highest reading and its line in the file, counted from 1 (the first, if it repeats). With no readings print only `readings 0`."
      ] }],
      starter: `string[] lines = File.ReadAllLines("temps.txt");
int count = 0, sum = 0, max = 0, maxLine = 0;
for (int i = 1; i < lines.Length; i++)
{
    if (!int.TryParse(lines[i], out int t)) continue;
    count++;
    sum += t;
    if (t > max)
    {
        max = t;
        maxLine = i + 1;
    }
}
Console.WriteLine($"readings {count}");
if (count == 0) return;
Console.WriteLine($"mean {sum / count:F1}");
Console.WriteLine($"max {max} on line {maxLine}");
`,
      examples: [{ stdin: "", out: "readings 4\nmean 3.0\nmax 7 on line 4" }, { stdin: "", fs: { "temps.txt": "10\n12\n" }, out: "readings 2\nmean 11.0\nmax 12 on line 2" }],
      hidden: [{ stdin: "", fs: { "temps.txt": "-5\n-1\n-9\n" }, out: "readings 3\nmean -5.0\nmax -1 on line 2" }, { stdin: "", fs: { "temps.txt": "x\n" }, out: "readings 0" }, { stdin: "", fs: { "temps.txt": "8\n8\n1\n" }, out: "readings 3\nmean 5.7\nmax 8 on line 1" }, { stdin: "", fs: { "temps.txt": "" }, out: "readings 0" }],
      rules: [raw(/File\.ReadAllLines\s*\(\s*"temps\.txt"\s*\)/, "Keep reading temps.txt with File.ReadAllLines.", "file")],
      hints: ["Try a file of one line: is that reading counted at all? Look at where the loop starts.",
        "sum / count with two ints throws the fraction away before :F1 ever sees it.",
        "Try a file of only negative readings: max starts at 0, so no reading ever beats it. Start from the first reading (or int.MinValue)."],
      answer: `string[] lines = File.ReadAllLines("temps.txt");
int count = 0, sum = 0, max = int.MinValue, maxLine = 0;
for (int i = 0; i < lines.Length; i++)
{
    if (!int.TryParse(lines[i], out int t)) continue;
    count++;
    sum += t;
    if (t > max)
    {
        max = t;
        maxLine = i + 1;
    }
}
Console.WriteLine($"readings {count}");
if (count == 0) return;
Console.WriteLine($"mean {(double)sum / count:F1}");
Console.WriteLine($"max {max} on line {maxLine}");` },

    "k-u6-crash-report": { unit: "U6", lesson: "6.8", kind: "algorithm", title: "Read the crash", tier: "stretch", minutes: 30, phone: false,
      concepts: ["stack-trace", "read-file"], requires: ["regex-groups", "string-methods", "try-catch"],
      fs: { "crash.txt": "Unhandled exception. System.FormatException: The input string 'abc' was not in a correct format.\n   at System.Number.ThrowFormatException[TChar](ReadOnlySpan`1 value)\n   at System.Int32.Parse(String s)\n   at Program.<<Main>$>g__ReadAge|0_0(String text) in /home/ada/app/Program.cs:line 12\n   at Program.<Main>$(String[] args) in /home/ada/app/Program.cs:line 5\n" },
      statement: ["`crash.txt` holds a .NET crash: a first line `Unhandled exception. System.TYPE: MESSAGE`, then frames `   at METHOD(…)`, your own code's frames ending `in FILE:line N`. Print:", { ol: [
        "`TYPE: MESSAGE` — the type without `System.` in front.",
        "`thrown in NAME line N`, the first frame with a line number — where your code went wrong — then `called from NAME line N` for each later one. NAME is the method's own name: `ReadAge` from `Program.<<Main>$>g__ReadAge|0_0`, `Main` from `Program.<Main>$`, `Average` from `Stats.Average`.",
        "`framework frames F`, the frames with no line number. A missing `crash.txt` prints `no crash.txt`; a first line in another shape prints `not a crash`."
      ] }],
      starter: `using System.Text.RegularExpressions;
`,
      examples: [{ stdin: "", out: "FormatException: The input string 'abc' was not in a correct format.\nthrown in ReadAge line 12\ncalled from Main line 5\nframework frames 2" }, { stdin: "", fs: { "crash.txt": "Unhandled exception. System.DivideByZeroException: Attempted to divide by zero.\n   at Stats.Average(List`1 xs) in /src/Stats.cs:line 9\n   at Program.<<Main>$>g__Report|0_1() in /src/Program.cs:line 20\n   at Program.<Main>$(String[] args) in /src/Program.cs:line 3\n" }, out: "DivideByZeroException: Attempted to divide by zero.\nthrown in Average line 9\ncalled from Report line 20\ncalled from Main line 3\nframework frames 0" }],
      hidden: [{ stdin: "", fs: {}, out: "no crash.txt" }, { stdin: "", fs: { "crash.txt": "all fine here\n" }, out: "not a crash" }, { stdin: "", fs: { "crash.txt": "Unhandled exception. System.IO.FileNotFoundException: Could not find file '/app/x.txt'.\n   at System.IO.FileStream..ctor(String path)\n   at System.IO.File.ReadAllLines(String path)\n" }, out: "IO.FileNotFoundException: Could not find file '/app/x.txt'.\nframework frames 2" }],
      rules: [uses(/Regex|Split|IndexOf/, "Take the lines apart with a Regex, Split or IndexOf.", "parse")],
      hints: ["The first line: after \"Unhandled exception. \" comes the full type up to \": \"; drop \"System.\" from its front.",
        "A frame with a line: ^\\s*at (?<m>.+?)\\(.*\\) in .+:line (?<n>\\d+)$ — anything else starting with at is a framework frame.",
        "The name: after \"g__\" up to \"|\" for a local function; \"Main\" if it contains \"<Main>$\"; otherwise the part after the last '.'."],
      answer: `using System.Text.RegularExpressions;
string[] lines;
try { lines = File.ReadAllLines("crash.txt"); }
catch (FileNotFoundException)
{
    Console.WriteLine("no crash.txt");
    return;
}
var head = Regex.Match(lines.Length > 0 ? lines[0] : "", @"^Unhandled exception\\. System\\.(?<type>[\\w.]+): (?<msg>.*)$");
if (!head.Success)
{
    Console.WriteLine("not a crash");
    return;
}
Console.WriteLine($"{head.Groups["type"].Value}: {head.Groups["msg"].Value}");
var frame = new Regex(@"^\\s*at (?<m>.+?)\\(.*\\) in .+:line (?<n>\\d+)$");
int framework = 0;
bool first = true;
for (int i = 1; i < lines.Length; i++)
{
    Match m = frame.Match(lines[i]);
    if (!m.Success)
    {
        if (lines[i].TrimStart().StartsWith("at ")) framework++;
        continue;
    }
    Console.WriteLine($"{(first ? "thrown in" : "called from")} {NameOf(m.Groups["m"].Value)} line {m.Groups["n"].Value}");
    first = false;
}
Console.WriteLine($"framework frames {framework}");

string NameOf(string method)
{
    int g = method.IndexOf("g__");
    if (g >= 0) return method.Substring(g + 3, method.IndexOf('|') - g - 3);
    if (method.Contains("<Main>$")) return "Main";
    return method.Substring(method.LastIndexOf('.') + 1);
}` },

    "k-u6-log-window": { unit: "U6", lesson: "6.9", kind: "algorithm", title: "The busiest minute", tier: "stretch", minutes: 35, phone: false,
      concepts: ["log-analysis", "read-file"], requires: ["datetime", "dictionary", "split", "try-catch"],
      fs: { "server.log": "2026-12-11 09:14:59 INFO start\n2026-12-11 09:15:02 INFO user ada login\n2026-12-11 09:15:30 ERROR disk slow\n2026-12-11 09:15:41 WARN retry\nbroken line\n2026-12-11 09:15:58 ERROR disk slow\n2026-12-11 09:16:20 ERROR disk full\n2026-12-11 09:20:00 INFO stop\n" },
      statement: ["`server.log` has lines `yyyy-MM-dd HH:mm:ss LEVEL message`. A line that does not split into at least four parts with a real date and time is bad.", { ol: [
        "Print `lines N, bad B`.",
        "Print `busiest HH:mm (N lines)` — the minute with the most good lines, the earliest if several tie (or `busiest none`).",
        "Print `burst at HH:mm:ss` — the time of the first ERROR that is the third within 60 seconds (counting itself; the first ERROR's time and the third's at most 60 seconds apart) — or `no burst`. A missing file prints only `no server.log`."
      ] }],
      starter: ``,
      examples: [{ stdin: "", out: "lines 8, bad 1\nbusiest 09:15 (4 lines)\nburst at 09:16:20" }, { stdin: "", fs: { "server.log": "2026-12-11 08:00:00 ERROR a\n2026-12-11 08:00:59 ERROR b\n2026-12-11 08:01:01 ERROR c\n" }, out: "lines 3, bad 0\nbusiest 08:00 (2 lines)\nno burst" }],
      hidden: [{ stdin: "", fs: {}, out: "no server.log" }, { stdin: "", fs: { "server.log": "" }, out: "lines 0, bad 0\nbusiest none\nno burst" }, { stdin: "", fs: { "server.log": "2026-12-11 23:59:30 ERROR a\n2026-12-12 00:00:10 ERROR b\n2026-12-12 00:00:30 ERROR c\n2026-02-30 10:00:00 INFO x\n2026-12-12 00:00\n" }, out: "lines 5, bad 2\nbusiest 00:00 (2 lines)\nburst at 00:00:30" }, { stdin: "", fs: { "server.log": "2026-12-11 10:00:00 ERROR a\n2026-12-11 10:01:00 ERROR b\n2026-12-11 10:01:00 INFO c\n2026-12-11 10:02:01 ERROR d\n" }, out: "lines 4, bad 0\nbusiest 10:01 (2 lines)\nno burst" }],
      rules: [raw(/"server\.log"/, "Read server.log.", "file")],
      hints: ["DateTime.TryParseExact(p[0] + \" \" + p[1], \"yyyy-MM-dd HH:mm:ss\", CultureInfo.InvariantCulture, DateTimeStyles.None, out DateTime t) checks the date and time together.",
        "Count lines per minute in a Dictionary<string, int> keyed by t.ToString(\"HH:mm\")… but a tie wants the earliest, so key by the full minute and compare.",
        "Keep the ERROR times in a List<DateTime>; with three or more, the newest minus the one two before it, if (…).TotalSeconds <= 60, is a burst."],
      answer: `using System.Globalization;
string[] lines;
try { lines = File.ReadAllLines("server.log"); }
catch (FileNotFoundException)
{
    Console.WriteLine("no server.log");
    return;
}
int bad = 0;
var perMinute = new Dictionary<DateTime, int>();
var errors = new List<DateTime>();
string burst = "";
foreach (string line in lines)
{
    string[] p = line.Split(' ', 4);
    if (p.Length < 4 || !DateTime.TryParseExact(p[0] + " " + p[1], "yyyy-MM-dd HH:mm:ss", CultureInfo.InvariantCulture, DateTimeStyles.None, out DateTime t))
    {
        bad++;
        continue;
    }
    var minute = new DateTime(t.Year, t.Month, t.Day, t.Hour, t.Minute, 0);
    perMinute[minute] = perMinute.GetValueOrDefault(minute) + 1;
    if (p[2] == "ERROR")
    {
        errors.Add(t);
        int k = errors.Count;
        if (burst == "" && k >= 3 && (errors[k - 1] - errors[k - 3]).TotalSeconds <= 60) burst = t.ToString("HH:mm:ss");
    }
}
Console.WriteLine($"lines {lines.Length}, bad {bad}");
DateTime best = DateTime.MinValue;
int most = 0;
foreach (var pair in perMinute)
{
    if (pair.Value > most || (pair.Value == most && pair.Key < best))
    {
        best = pair.Key;
        most = pair.Value;
    }
}
Console.WriteLine(most == 0 ? "busiest none" : $"busiest {best:HH:mm} ({most} lines)");
Console.WriteLine(burst == "" ? "no burst" : $"burst at {burst}");` },

    "k-u6-int-file": { unit: "U6", lesson: "6.10", kind: "algorithm", title: "A file of numbers", tier: "stretch", minutes: 30, phone: false,
      concepts: ["binary-io", "bytes"], requires: ["read-file", "using-dispose", "list", "sorting", "try-catch"],
      fs: { "data.bin": { hex: "05000000FDFFFFFFE80300007011010000000000" } },
      statement: ["`data.bin` holds whole numbers written by a `BinaryWriter` (`Write(int)`: four bytes each, lowest byte first).", { ol: [
        "Read them with a `BinaryReader` while at least four bytes are left; print `trailing N bytes` if one to three are left over.",
        "Print `count N, min A, max B, sum S` (`count 0` alone for none) — the sum as a `long`.",
        "Write the numbers sorted to `sorted.bin` with a `BinaryWriter`, then print `sorted.bin: N bytes, first X` — its size and its first byte in two hex digits (`first -` when empty). A missing `data.bin` prints `no data.bin`."
      ] }],
      starter: ``,
      examples: [{ stdin: "", out: "count 5, min -3, max 70000, sum 71002\nsorted.bin: 20 bytes, first FD" }, { stdin: "", fs: { "data.bin": { hex: "0100000002" } }, out: "trailing 1 bytes\ncount 1, min 1, max 1, sum 1\nsorted.bin: 4 bytes, first 01" }],
      hidden: [{ stdin: "", fs: {}, out: "no data.bin" }, { stdin: "", fs: { "data.bin": { hex: "" } }, out: "count 0\nsorted.bin: 0 bytes, first -" }, { stdin: "", fs: { "data.bin": { hex: "FFFFFF7FFFFFFF7FFFFFFF7F" } }, out: "count 3, min 2147483647, max 2147483647, sum 6442450941\nsorted.bin: 12 bytes, first FF" }, { stdin: "", fs: { "data.bin": { hex: "ABCDEF" } }, out: "trailing 3 bytes\ncount 0\nsorted.bin: 0 bytes, first -" }],
      rules: [uses(/BinaryReader/, "Read with a BinaryReader.", "reader"), uses(/BinaryWriter/, "Write with a BinaryWriter.", "writer")],
      hints: ["using var r = new BinaryReader(File.OpenRead(\"data.bin\")); — r.BaseStream.Length - r.BaseStream.Position is what is left.",
        "long sum = 0; adds without overflowing; three of int.MaxValue need it.",
        "After the writer's using block ends, File.ReadAllBytes(\"sorted.bin\") gives the size and bytes[0]:X2."],
      answer: `var nums = new List<int>();
int trailing = 0;
try
{
    using var r = new BinaryReader(File.OpenRead("data.bin"));
    while (r.BaseStream.Length - r.BaseStream.Position >= 4) nums.Add(r.ReadInt32());
    trailing = (int)(r.BaseStream.Length - r.BaseStream.Position);
}
catch (FileNotFoundException)
{
    Console.WriteLine("no data.bin");
    return;
}
if (trailing > 0) Console.WriteLine($"trailing {trailing} bytes");
if (nums.Count == 0) Console.WriteLine("count 0");
else
{
    long sum = 0;
    int min = nums[0], max = nums[0];
    foreach (int n in nums)
    {
        sum += n;
        if (n < min) min = n;
        if (n > max) max = n;
    }
    Console.WriteLine($"count {nums.Count}, min {min}, max {max}, sum {sum}");
}
nums.Sort();
using (var w = new BinaryWriter(File.Create("sorted.bin")))
{
    foreach (int n in nums) w.Write(n);
}
byte[] bytes = File.ReadAllBytes("sorted.bin");
Console.WriteLine($"sorted.bin: {bytes.Length} bytes, first {(bytes.Length > 0 ? bytes[0].ToString("X2") : "-")}");` },

    /* ================================================================
       Bridge B · Your real toolkit (the programs still run in the app)
       ================================================================ */
    "k-b-build-output": { unit: "B", lesson: "B.2", kind: "algorithm", title: "Read the build", tier: "stretch", minutes: 30, phone: false,
      concepts: ["dotnet-cli", "regex-groups"], requires: ["regex", "hashset", "sorting", "input-loop"],
      statement: ["Read the output of `dotnet build` until `end`. A diagnostic line looks like `/src/App/Program.cs(12,5): error CS0103: The name 'x' does not exist [/src/App/App.csproj]` (or `warning`); every other line is noise.", { ol: [
        "Parse each diagnostic with one regular expression. `dotnet build` prints each one twice: count a (file, line, column, code) only once.",
        "Print the errors, then the warnings, each as `File.cs:LINE:COL CODE message` (file name only, the message without the project in brackets), sorted by file name (ordinal) then line then column.",
        "End as `dotnet build` does: `Build succeeded.` or `Build FAILED.`, then `    N Warning(s)` and `    M Error(s)`."
      ] }],
      starter: `using System.Text.RegularExpressions;
string line = Console.ReadLine();
`,
      examples: [{ stdin: "  Determining projects to restore...\n/src/App/Program.cs(12,5): error CS0103: The name 'x' does not exist in the current context [/src/App/App.csproj]\n/src/App/Data.cs(3,13): warning CS0168: The variable 'e' is declared but never used [/src/App/App.csproj]\n/src/App/Program.cs(12,5): error CS0103: The name 'x' does not exist in the current context [/src/App/App.csproj]\nend", out: "Program.cs:12:5 CS0103 The name 'x' does not exist in the current context\nData.cs:3:13 CS0168 The variable 'e' is declared but never used\nBuild FAILED.\n    1 Warning(s)\n    1 Error(s)" },
        { stdin: "  App -> /src/App/bin/Debug/net10.0/App.dll\nend", out: "Build succeeded.\n    0 Warning(s)\n    0 Error(s)" }],
      hidden: [{ stdin: "end", out: "Build succeeded.\n    0 Warning(s)\n    0 Error(s)" }, { stdin: "/a/B.cs(9,1): warning CS8321: The local function 'F' is declared but never used [/a/A.csproj]\n/a/A.cs(20,2): warning CS0219: The variable 'y' is assigned but its value is never used [/a/A.csproj]\n/a/A.cs(4,10): warning CS0219: The variable 'z' is assigned but its value is never used [/a/A.csproj]\n/a/A.cs(4,2): warning CS0168: The variable 'q' is declared but never used [/a/A.csproj]\nend", out: "A.cs:4:2 CS0168 The variable 'q' is declared but never used\nA.cs:4:10 CS0219 The variable 'z' is assigned but its value is never used\nA.cs:20:2 CS0219 The variable 'y' is assigned but its value is never used\nB.cs:9:1 CS8321 The local function 'F' is declared but never used\nBuild succeeded.\n    4 Warning(s)\n    0 Error(s)" },
        { stdin: "Program.cs(1,1): error CS1002: ; expected [App.csproj]\nProgram.cs(1,1): error CS1002: ; expected [App.csproj]\nProgram.cs(1,1): error CS1513: } expected [App.csproj]\nnot (a diagnostic): error here\nend", out: "Program.cs:1:1 CS1002 ; expected\nProgram.cs:1:1 CS1513 } expected\nBuild FAILED.\n    0 Warning(s)\n    2 Error(s)" }],
      rules: [raw(/Regex/, "Parse the diagnostics with a regular expression.", "regex")],
      hints: ["^(?<file>.+)\\((?<line>\\d+),(?<col>\\d+)\\): (?<sev>error|warning) (?<code>CS\\d+): (?<msg>.*) \\[.*\\]$",
        "A HashSet<string> of file + line + col + code says whether a diagnostic is new; Path.GetFileName gives the file name alone.",
        "Keep (file, line, col, code, msg) tuples in two lists and Sort each with a comparison that tries file, then line, then column."],
      answer: `using System.Text.RegularExpressions;
var rx = new Regex(@"^(?<file>.+)\\((?<line>\\d+),(?<col>\\d+)\\): (?<sev>error|warning) (?<code>CS\\d+): (?<msg>.*) \\[.*\\]$");
var seen = new HashSet<string>();
var errors = new List<(string File, int Line, int Col, string Code, string Msg)>();
var warnings = new List<(string File, int Line, int Col, string Code, string Msg)>();
string line = Console.ReadLine();
while (line != "end")
{
    Match m = rx.Match(line);
    line = Console.ReadLine();
    if (!m.Success) continue;
    string key = m.Groups["file"].Value + "|" + m.Groups["line"].Value + "|" + m.Groups["col"].Value + "|" + m.Groups["code"].Value;
    if (!seen.Add(key)) continue;
    var d = (Path.GetFileName(m.Groups["file"].Value), int.Parse(m.Groups["line"].Value), int.Parse(m.Groups["col"].Value), m.Groups["code"].Value, m.Groups["msg"].Value);
    if (m.Groups["sev"].Value == "error") errors.Add(d);
    else warnings.Add(d);
}
Comparison<(string File, int Line, int Col, string Code, string Msg)> order = (a, b) =>
    a.File != b.File ? string.CompareOrdinal(a.File, b.File) : a.Line != b.Line ? a.Line.CompareTo(b.Line) : a.Col.CompareTo(b.Col);
errors.Sort(order);
warnings.Sort(order);
foreach (var d in errors) Console.WriteLine($"{d.File}:{d.Line}:{d.Col} {d.Code} {d.Msg}");
foreach (var d in warnings) Console.WriteLine($"{d.File}:{d.Line}:{d.Col} {d.Code} {d.Msg}");
Console.WriteLine(errors.Count == 0 ? "Build succeeded." : "Build FAILED.");
Console.WriteLine($"    {warnings.Count} Warning(s)");
Console.WriteLine($"    {errors.Count} Error(s)");` },

    "k-b-packages": { unit: "B", lesson: "B.3", kind: "algorithm", title: "Two projects, one solution", tier: "core", minutes: 25,
      concepts: ["nuget", "solutions"], requires: ["read-file", "regex-groups", "dictionary", "sorting", "try-catch"],
      fs: { "App/App.csproj": "<Project Sdk=\"Microsoft.NET.Sdk\">\n  <ItemGroup>\n    <PackageReference Include=\"Newtonsoft.Json\" Version=\"13.0.3\" />\n    <PackageReference Include=\"Humanizer\" Version=\"2.14.1\" />\n  </ItemGroup>\n</Project>\n",
        "App.Tests/App.Tests.csproj": "<Project Sdk=\"Microsoft.NET.Sdk\">\n  <ItemGroup>\n    <PackageReference Include=\"xunit\" Version=\"2.9.2\" />\n    <PackageReference Include=\"Newtonsoft.Json\" Version=\"12.0.1\" />\n  </ItemGroup>\n  <ItemGroup>\n    <ProjectReference Include=\"..\\App\\App.csproj\" />\n  </ItemGroup>\n</Project>\n" },
      statement: ["A solution holds two projects, `App/App.csproj` and `App.Tests/App.Tests.csproj`. Their NuGet packages are lines `<PackageReference Include=\"NAME\" Version=\"VERSION\" />`.", { ol: [
        "For each project, in that order, print `PROJECT: NAME VERSION, …` with its packages sorted by name (ordinal), or `PROJECT: none`; a missing file prints `PROJECT: missing`.",
        "Print `conflict NAME: V1 vs V2` for every package both projects reference at different versions (App's version first), in name order.",
        "Finish with `N packages, C conflicts` — N the different package names across the solution."
      ] }],
      starter: `using System.Text.RegularExpressions;
`,
      examples: [{ stdin: "", out: "App: Humanizer 2.14.1, Newtonsoft.Json 13.0.3\nApp.Tests: Newtonsoft.Json 12.0.1, xunit 2.9.2\nconflict Newtonsoft.Json: 13.0.3 vs 12.0.1\n3 packages, 1 conflicts" }, { stdin: "", fs: { "App/App.csproj": "<Project>\n</Project>\n" }, out: "App: none\nApp.Tests: missing\n0 packages, 0 conflicts" }],
      hidden: [{ stdin: "", fs: {}, out: "App: missing\nApp.Tests: missing\n0 packages, 0 conflicts" }, { stdin: "", fs: { "App/App.csproj": "<PackageReference Include=\"B\" Version=\"1.0.0\" />\n<PackageReference Include=\"A\" Version=\"2.0.0\" />\n", "App.Tests/App.Tests.csproj": "<PackageReference Include=\"A\" Version=\"2.0.0\" />\n<PackageReference Include=\"B\" Version=\"1.1.0\" />\n<PackageReference Include=\"a\" Version=\"9.0.0\" />\n" }, out: "App: A 2.0.0, B 1.0.0\nApp.Tests: A 2.0.0, B 1.1.0, a 9.0.0\nconflict B: 1.0.0 vs 1.1.0\n3 packages, 1 conflicts" },
        { stdin: "", fs: { "App.Tests/App.Tests.csproj": "  <PackageReference Include=\"Moq\" Version=\"4.20.72\" />\n" }, out: "App: missing\nApp.Tests: Moq 4.20.72\n1 packages, 0 conflicts" }],
      rules: [raw(/PackageReference/, "Find the PackageReference lines.", "ref")],
      hints: ["PackageReference Include=\"(?<name>[^\"]+)\" Version=\"(?<ver>[^\"]+)\" — written in C# as a verbatim string, each \" doubled.",
        "A method Dictionary<string, string> Packages(string file) returns name → version, or null when the file is missing (catch FileNotFoundException and, for a missing folder, DirectoryNotFoundException).",
        "Sort the keys with string.CompareOrdinal; the names of both dictionaries together, in a HashSet, give N."],
      answer: `using System.Text.RegularExpressions;
var app = Packages("App/App.csproj");
var tests = Packages("App.Tests/App.Tests.csproj");
Show("App", app);
Show("App.Tests", tests);
var all = new HashSet<string>();
if (app != null) all.UnionWith(app.Keys);
if (tests != null) all.UnionWith(tests.Keys);
int conflicts = 0;
if (app != null && tests != null)
{
    foreach (string name in Sorted(app))
    {
        if (tests.TryGetValue(name, out string v) && v != app[name])
        {
            Console.WriteLine($"conflict {name}: {app[name]} vs {v}");
            conflicts++;
        }
    }
}
Console.WriteLine($"{all.Count} packages, {conflicts} conflicts");

Dictionary<string, string> Packages(string file)
{
    try
    {
        var found = new Dictionary<string, string>();
        var rx = new Regex(@"<PackageReference Include=""(?<name>[^""]+)"" Version=""(?<ver>[^""]+)""");
        foreach (string line in File.ReadLines(file))
        {
            Match m = rx.Match(line);
            if (m.Success) found[m.Groups["name"].Value] = m.Groups["ver"].Value;
        }
        return found;
    }
    catch (FileNotFoundException) { return null; }
    catch (DirectoryNotFoundException) { return null; }
}
List<string> Sorted(Dictionary<string, string> d)
{
    var names = new List<string>(d.Keys);
    names.Sort((a, b) => string.CompareOrdinal(a, b));
    return names;
}
void Show(string project, Dictionary<string, string> d)
{
    if (d == null) { Console.WriteLine($"{project}: missing"); return; }
    var parts = new List<string>();
    foreach (string name in Sorted(d)) parts.Add($"{name} {d[name]}");
    Console.WriteLine($"{project}: {(parts.Count == 0 ? "none" : string.Join(", ", parts))}");
}` },

    "k-b-watch": { unit: "B", lesson: "B.4", kind: "algorithm", title: "What the Watch would show", tier: "core", minutes: 25,
      concepts: ["debugger", "debugging"], requires: ["input-loop", "tryparse", "guard"],
      statement: ["The starter keeps a bank balance (starting at £50) from lines of whole-pound amounts until `end` — but its answers are wrong. Do what the debugger does for you in Rider: watch the variables, step by step.", { ol: [
        "After each good amount, print a trace line `step N: amount A, balance B` — what a Watch on those variables would show. A line that is not a whole number prints `step N: skipped` (N counts every line).",
        "Use the trace to find and fix the two bugs.",
        "Finish with `balance B, lowest L at step S` — the lowest balance after any step and the first step it happened (with no good amounts, the starting balance at step 0)."
      ] }],
      starter: `int balance = 50, lowest = 0, lowestStep = 0, step = 0;
string line = Console.ReadLine();
while (line != "end")
{
    step++;
    if (int.TryParse(line, out int amount))
    {
        balance = amount;
        if (balance < lowest)
        {
            lowest = balance;
            lowestStep = step;
        }
    }
    line = Console.ReadLine();
}
Console.WriteLine($"balance {balance}, lowest {lowest} at step {lowestStep}");
`,
      examples: [{ stdin: "-20\n15\n-60\nend", out: "step 1: amount -20, balance 30\nstep 2: amount 15, balance 45\nstep 3: amount -60, balance -15\nbalance -15, lowest -15 at step 3" }, { stdin: "end", out: "balance 50, lowest 50 at step 0" }],
      hidden: [{ stdin: "ten\n5\nend", out: "step 1: skipped\nstep 2: amount 5, balance 55\nbalance 55, lowest 50 at step 0" }, { stdin: "-50\n-1\n1\n-1\nend", out: "step 1: amount -50, balance 0\nstep 2: amount -1, balance -1\nstep 3: amount 1, balance 0\nstep 4: amount -1, balance -1\nbalance -1, lowest -1 at step 2" }, { stdin: "10\n20\nend", out: "step 1: amount 10, balance 60\nstep 2: amount 20, balance 80\nbalance 80, lowest 50 at step 0" }],
      rules: [raw(/step \{/, "Print the trace line for each step.", "trace")],
      hints: ["Print the trace first, before fixing anything: after the first amount, is the balance what you expect?",
        "balance = amount replaces the balance; the amount should be added to it.",
        "lowest starts at 0, below any real balance here: start it at the starting balance (and its step at 0)."],
      answer: `int balance = 50, lowest = 50, lowestStep = 0, step = 0;
string line = Console.ReadLine();
while (line != "end")
{
    step++;
    if (int.TryParse(line, out int amount))
    {
        balance += amount;
        Console.WriteLine($"step {step}: amount {amount}, balance {balance}");
        if (balance < lowest)
        {
            lowest = balance;
            lowestStep = step;
        }
    }
    else Console.WriteLine($"step {step}: skipped");
    line = Console.ReadLine();
}
Console.WriteLine($"balance {balance}, lowest {lowest} at step {lowestStep}");` },

    "k-b-git-status": { unit: "B", lesson: "B.5", kind: "algorithm", title: "Make sense of git status", tier: "core", minutes: 25,
      concepts: ["git", "switch-expr"], requires: ["list", "string-methods", "join", "input-loop"],
      statement: ["Read the lines of `git status --short` until `end`. Each is two status letters `XY`, a space and a path: X for the staging area, Y for the working tree (a space means no change there; `??` is untracked; for a rename, `R  old -> new`, the path is the new one).", { ol: [
        "Name each letter with a switch expression: M modified, A added, D deleted, R renamed.",
        "Print the groups that are not empty, in this order: `staged:`, `not staged:`, `untracked:`, each followed by its files in input order as `  NAME path` (untracked files just `  path`). A file can be in both of the first two.",
        "Last, suggest the next command: `next: git add PATHS` for the not-staged and untracked paths (in that order, space-separated); else `next: git commit` if something is staged; else `nothing to commit`."
      ] }],
      starter: `string line = Console.ReadLine();
`,
      examples: [{ stdin: "M  src/App.cs\n M README.md\n?? notes.txt\nend", out: "staged:\n  modified src/App.cs\nnot staged:\n  modified README.md\nuntracked:\n  notes.txt\nnext: git add README.md notes.txt" }, { stdin: "end", out: "nothing to commit" }],
      hidden: [{ stdin: "MM Program.cs\nA  new.cs\nR  old.cs -> renamed.cs\nend", out: "staged:\n  modified Program.cs\n  added new.cs\n  renamed renamed.cs\nnot staged:\n  modified Program.cs\nnext: git add Program.cs" }, { stdin: "?? a\n?? b\nend", out: "untracked:\n  a\n  b\nnext: git add a b" }, { stdin: " D gone.txt\nD  removed.txt\nend", out: "staged:\n  deleted removed.txt\nnot staged:\n  deleted gone.txt\nnext: git add gone.txt" }],
      rules: [uses(/\bswitch\s*\{[\s\S]*=>/, "Name the letters with a switch expression.", "switch-expr")],
      hints: ["line[0] is X, line[1] is Y and line.Substring(3) the path; for a rename keep what follows \" -> \".",
        "string Name(char c) => c switch { 'M' => \"modified\", 'A' => \"added\", 'D' => \"deleted\", 'R' => \"renamed\", _ => \"changed\" };",
        "Three List<string> for the groups and one for the paths to add; print a group only when its Count > 0."],
      answer: `var staged = new List<string>();
var unstaged = new List<string>();
var untracked = new List<string>();
var toAdd = new List<string>();
string line = Console.ReadLine();
while (line != "end")
{
    char x = line[0], y = line[1];
    string path = line.Substring(3);
    int arrow = path.IndexOf(" -> ");
    if (arrow >= 0) path = path.Substring(arrow + 4);
    if (x == '?')
    {
        untracked.Add("  " + path);
    }
    else
    {
        if (x != ' ') staged.Add($"  {Name(x)} {path}");
        if (y != ' ')
        {
            unstaged.Add($"  {Name(y)} {path}");
            toAdd.Add(path);
        }
    }
    line = Console.ReadLine();
}
Show("staged:", staged);
Show("not staged:", unstaged);
Show("untracked:", untracked);
foreach (string u in untracked) toAdd.Add(u.Trim());
if (toAdd.Count > 0) Console.WriteLine("next: git add " + string.Join(" ", toAdd));
else if (staged.Count > 0) Console.WriteLine("next: git commit");
else Console.WriteLine("nothing to commit");

string Name(char c) => c switch
{
    'M' => "modified",
    'A' => "added",
    'D' => "deleted",
    'R' => "renamed",
    _ => "changed"
};
void Show(string title, List<string> items)
{
    if (items.Count == 0) return;
    Console.WriteLine(title);
    foreach (string i in items) Console.WriteLine(i);
}` },

    "k-b-rounding-docs": { unit: "B", lesson: "B.7", kind: "algorithm", title: "What the docs say about rounding", tier: "core", minutes: 20,
      concepts: ["docs", "format-numbers"], requires: ["tryparse", "decimal", "input-loop"],
      statement: ["Microsoft's documentation for `Math.Round` says it rounds a midpoint to the nearest EVEN number unless you pass a `MidpointRounding`. Read the page, then read decimal numbers until `end`:", { ol: [
        "For each, print `X: even E, away A, floor F, ceiling C, truncate T` — `Math.Round` with `MidpointRounding.ToEven` and with `MidpointRounding.AwayFromZero`, then `Math.Floor`, `Math.Ceiling` and `Math.Truncate`, all on the `decimal`.",
        "A line that is not a decimal prints `bad: TEXT`.",
        "Finish with `M midpoints` — how many numbers rounded differently the two ways."
      ] }],
      starter: `string line = Console.ReadLine();
`,
      examples: [{ stdin: "2.5\n-2.5\n2.7\nend", out: "2.5: even 2, away 3, floor 2, ceiling 3, truncate 2\n-2.5: even -2, away -3, floor -3, ceiling -2, truncate -2\n2.7: even 3, away 3, floor 2, ceiling 3, truncate 2\n2 midpoints" }, { stdin: "end", out: "0 midpoints" }],
      hidden: [{ stdin: "3.5\n0.5\n-0.5\nend", out: "3.5: even 4, away 4, floor 3, ceiling 4, truncate 3\n0.5: even 0, away 1, floor 0, ceiling 1, truncate 0\n-0.5: even 0, away -1, floor -1, ceiling 0, truncate 0\n2 midpoints" }, { stdin: "x\n\n1.2.3\n7\nend", out: "bad: x\nbad:\nbad: 1.2.3\n7: even 7, away 7, floor 7, ceiling 7, truncate 7\n0 midpoints" }, { stdin: "-1.49\n100.5\n-7.5\nend", out: "-1.49: even -1, away -1, floor -2, ceiling -1, truncate -1\n100.5: even 100, away 101, floor 100, ceiling 101, truncate 100\n-7.5: even -8, away -8, floor -8, ceiling -7, truncate -7\n1 midpoints" }],
      rules: [uses(/MidpointRounding\.AwayFromZero/, "Round away from zero with MidpointRounding.AwayFromZero.", "away"), uses(/Math\.Truncate/, "Use Math.Truncate as the docs describe it.", "truncate")],
      hints: ["Math.Round(x, MidpointRounding.ToEven) and Math.Round(x, MidpointRounding.AwayFromZero) only differ when x is exactly halfway.",
        "Floor goes down (toward minus infinity), Ceiling up, Truncate toward zero: they differ for negative numbers.",
        "decimal.TryParse(line, out decimal x) is false for text that is not a number; floor and truncate print with no decimals."],
      answer: `int midpoints = 0;
string line = Console.ReadLine();
while (line != "end")
{
    if (!decimal.TryParse(line, out decimal x))
    {
        Console.WriteLine($"bad: {line}");
    }
    else
    {
        decimal even = Math.Round(x, MidpointRounding.ToEven);
        decimal away = Math.Round(x, MidpointRounding.AwayFromZero);
        if (even != away) midpoints++;
        Console.WriteLine($"{x}: even {even}, away {away}, floor {Math.Floor(x)}, ceiling {Math.Ceiling(x)}, truncate {Math.Truncate(x)}");
    }
    line = Console.ReadLine();
}
Console.WriteLine($"{midpoints} midpoints");` },

    "k-b-report": { unit: "B", lesson: "B.8", kind: "algorithm", title: "Summarise a validation run", tier: "stretch", minutes: 30, phone: false,
      concepts: ["validation-reports", "regex-groups"], requires: ["read-file", "list", "format-numbers", "try-catch", "tryparse"],
      fs: { "run.txt": "project rp-bridge-hello\nM1 build pass 2.40s\nM2 run pass 0.85s\nM3 tests fail 1.10s 3 of 5 passed\nM4 git skip\n" },
      statement: ["`run.txt` is a validator's run, one milestone a line after a `project NAME` line: `Mn name STATUS [time]s [detail]` with STATUS `pass`, `fail` or `skip` (a skipped step has no time). Other lines are ignored.", { ol: [
        "Print `NAME: P of N passed` (N the milestones found) and the total time of the steps that ran, `time X.XXs`.",
        "List each milestone that did not pass, in order, as `  Mn name: fail (detail)` or `  Mn name: skip` (`fail` alone if no detail).",
        "Finish with the verdict: `accepted` when every milestone passed, `not yet: Mn name` for the first that did not, or `not yet: no milestones`. A missing file prints only `no run.txt`; a run with no `project` line is `unknown`."
      ] }],
      starter: `using System.Text.RegularExpressions;
`,
      examples: [{ stdin: "", out: "rp-bridge-hello: 2 of 4 passed\ntime 4.35s\n  M3 tests: fail (3 of 5 passed)\n  M4 git: skip\nnot yet: M3 tests" }, { stdin: "", fs: { "run.txt": "project demo\nM1 build pass 1.00s\nM2 run pass 0.50s\n" }, out: "demo: 2 of 2 passed\ntime 1.50s\naccepted" }],
      hidden: [{ stdin: "", fs: {}, out: "no run.txt" }, { stdin: "", fs: { "run.txt": "" }, out: "unknown: 0 of 0 passed\ntime 0.00s\nnot yet: no milestones" }, { stdin: "", fs: { "run.txt": "M1 build fail 3.25s\nnoise here\nM2 tests skip\nproject late\n" }, out: "late: 0 of 2 passed\ntime 3.25s\n  M1 build: fail\n  M2 tests: skip\nnot yet: M1 build" }],
      rules: [raw(/Regex/, "Read the milestone lines with a regular expression.", "regex")],
      hints: ["^(?<id>M\\d+) (?<name>\\S+) (?<st>pass|fail|skip)(?: (?<t>[\\d.]+)s)?(?: (?<detail>.+))?$",
        "Collect the lines that did not pass in a List<string> as you go, and remember the first one's id and name.",
        "An optional group that did not match has Success false; double.Parse its value with CultureInfo.InvariantCulture, or keep it as decimal."],
      answer: `using System.Text.RegularExpressions;
string[] lines;
try { lines = File.ReadAllLines("run.txt"); }
catch (FileNotFoundException)
{
    Console.WriteLine("no run.txt");
    return;
}
var rx = new Regex(@"^(?<id>M\\d+) (?<name>\\S+) (?<st>pass|fail|skip)(?: (?<t>[\\d.]+)s)?(?: (?<detail>.+))?$");
string project = "unknown", first = "";
int n = 0, passed = 0;
decimal time = 0;
var notPassed = new List<string>();
foreach (string line in lines)
{
    if (line.StartsWith("project ")) { project = line.Substring(8); continue; }
    Match m = rx.Match(line);
    if (!m.Success) continue;
    n++;
    if (m.Groups["t"].Success) time += decimal.Parse(m.Groups["t"].Value);
    string st = m.Groups["st"].Value;
    if (st == "pass") { passed++; continue; }
    string label = m.Groups["id"].Value + " " + m.Groups["name"].Value;
    if (first == "") first = label;
    notPassed.Add($"  {label}: {st}" + (m.Groups["detail"].Success ? $" ({m.Groups["detail"].Value})" : ""));
}
Console.WriteLine($"{project}: {passed} of {n} passed");
Console.WriteLine($"time {time:F2}s");
foreach (string s in notPassed) Console.WriteLine(s);
Console.WriteLine(n > 0 && passed == n ? "accepted" : first == "" ? "not yet: no milestones" : $"not yet: {first}");` }
  } });
})();

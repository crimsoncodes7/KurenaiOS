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

  } });
})();

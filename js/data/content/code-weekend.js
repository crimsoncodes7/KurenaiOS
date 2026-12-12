/* Kurenai OS — data/content/code-weekend.js
   Code · Weekend projects, units 1–6 and Bridge B (11 December 2026).
   Registered through KOS_CODE.add({ weekend: … }) (js/data/code.js); loads
   with content-code and never in the boot index (tools/gen_lazy_index.mjs).

   One project for each stretch of the core path: a brief, three to five
   staged steps that build ONE small program (step n's starter is step
   n−1's model answer with a note of what comes next), hints on every
   step and a reflection at the end. The steps are tasks of bank "weekend":
   they run in the in-app interpreter, prove their skills on a first pass
   and pay nothing; the project pays its `reward` once, when its last step
   passes (KOS.code.award, kind "weekend"). Every answer agrees with .NET
   byte for byte (tools/cs_diff.mjs). */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  /* a C# program, one line per argument */
  function src() { return [].slice.call(arguments).join("\n"); }
  /* the next step's starter: the last answer and a note of what to add */
  function next(prev, note) { return prev + "\n\n// Next: " + note + "\n"; }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(s); }, msg: msg }; }
  var W = {};

  /* ================================================================
     Unit 1 · the café till: input, decimal, formatting, int division
     ================================================================ */
  var u1a = src(
    'string item = Console.ReadLine();',
    'decimal price = decimal.Parse(Console.ReadLine());',
    'int qty = int.Parse(Console.ReadLine());',
    'decimal line = price * qty;',
    'Console.WriteLine($"{qty} x {item} @ £{price:F2} = £{line:F2}");');
  var u1b = src(
    'string item1 = Console.ReadLine();',
    'decimal price1 = decimal.Parse(Console.ReadLine());',
    'int qty1 = int.Parse(Console.ReadLine());',
    'decimal line1 = price1 * qty1;',
    'Console.WriteLine($"{qty1} x {item1} @ £{price1:F2} = £{line1:F2}");',
    '',
    'string item2 = Console.ReadLine();',
    'decimal price2 = decimal.Parse(Console.ReadLine());',
    'int qty2 = int.Parse(Console.ReadLine());',
    'decimal line2 = price2 * qty2;',
    'Console.WriteLine($"{qty2} x {item2} @ £{price2:F2} = £{line2:F2}");',
    '',
    'string item3 = Console.ReadLine();',
    'decimal price3 = decimal.Parse(Console.ReadLine());',
    'int qty3 = int.Parse(Console.ReadLine());',
    'decimal line3 = price3 * qty3;',
    'Console.WriteLine($"{qty3} x {item3} @ £{price3:F2} = £{line3:F2}");',
    '',
    'decimal subtotal = line1 + line2 + line3;',
    'Console.WriteLine($"Subtotal: £{subtotal:F2}");');
  var u1c = src(u1b,
    '',
    'const int ServicePercent = 10;',
    'int subtotalPence = (int)(subtotal * 100);',
    'int servicePence = subtotalPence * ServicePercent / 100;',
    'int totalPence = subtotalPence + servicePence;',
    'Console.WriteLine($"Service {ServicePercent}%: £{servicePence / 100m:F2}");',
    'Console.WriteLine($"Total: £{totalPence / 100m:F2}");');
  var u1d = src(u1c,
    '',
    'int people = int.Parse(Console.ReadLine());',
    'int eachPence = totalPence / people;',
    'int tipPence = totalPence % people;',
    'Console.WriteLine($"Each of {people} pays £{eachPence / 100m:F2}");',
    'Console.WriteLine($"Tip jar: {tipPence}p");');
  var ORDER1 = "Tea\n1.50\n2\nScone\n2.25\n1\nFlat white\n3.20\n1";
  var ORDER2 = "Toastie\n4.95\n2\nCrisps\n0.90\n2\nJuice\n1.80\n2";
  var ORDER0 = "Coffee\n2.60\n0\nTea\n1.50\n0\nWater\n0.80\n0";
  var ORDER3 = "Cake\n3\n4\nTea\n1.5\n4\nMilk\n0.35\n1";
  var ORDER4 = "Platter\n24.99\n3\nLemonade\n2.49\n6\nBrownie\n2.95\n5";
  var LINES1 = "2 x Tea @ £1.50 = £3.00\n1 x Scone @ £2.25 = £2.25\n1 x Flat white @ £3.20 = £3.20\nSubtotal: £8.45";
  var LINES2 = "2 x Toastie @ £4.95 = £9.90\n2 x Crisps @ £0.90 = £1.80\n2 x Juice @ £1.80 = £3.60\nSubtotal: £15.30";
  var LINES0 = "0 x Coffee @ £2.60 = £0.00\n0 x Tea @ £1.50 = £0.00\n0 x Water @ £0.80 = £0.00\nSubtotal: £0.00";
  var LINES3 = "4 x Cake @ £3.00 = £12.00\n4 x Tea @ £1.50 = £6.00\n1 x Milk @ £0.35 = £0.35\nSubtotal: £18.35";
  var LINES4 = "3 x Platter @ £24.99 = £74.97\n6 x Lemonade @ £2.49 = £14.94\n5 x Brownie @ £2.95 = £14.75\nSubtotal: £104.66";
  W["wp-u1-cafe-till"] = { unit: "U1", lesson: "1.8", title: "The café till", hours: "1–2 hours",
    brief: [
      "Kurenai's favourite café still adds up orders on a paper pad. You are going to replace the pad with a till program: the server types each item, its price and how many, and the program prints a receipt a customer could check.",
      "When it is done the till rings up a three-item order, adds a 10% service charge without ever losing a penny to rounding, and splits the bill between friends, with the odd pence going in the tip jar. Everything it needs is in unit 1: input, decimal money, formatting and integer division."
    ],
    skills: ["readline", "parse", "decimal", "interpolation", "format", "const", "casting", "int-division", "modulo", "ipo"],
    reward: { xp: 60, gold: 8, hp: 0 },
    reflect: ["Which step was hardest, and what made it click?", "Why does the service charge work in whole pence instead of a decimal with three places?", "With another hour, what would you add to the till, and what would you need from unit 2 to do it?"],
    steps: [
      { id: "wp-u1-cafe-till-1", title: "Ring up one item", tier: "warm-up", minutes: 15, concepts: ["readline", "parse", "decimal"], requires: ["interpolation", "format"],
        statement: ["Read three lines: an item's name, its price in pounds and the quantity ordered.", "Print one receipt line in exactly this shape, both amounts with two decimal places:", { code: { lang: "", src: "2 x Tea @ £1.50 = £3.00" } }],
        starter: "string item = Console.ReadLine();\n// Read the price (a decimal) and the quantity (an int).\n\n// Work out the line total.\n\n// Print the receipt line.\n",
        examples: [{ stdin: "Tea\n1.50\n2", out: "2 x Tea @ £1.50 = £3.00" }, { stdin: "Flat white\n3.20\n1", out: "1 x Flat white @ £3.20 = £3.20" }],
        hidden: [{ stdin: "Bacon roll\n3.75\n2", out: "2 x Bacon roll @ £3.75 = £7.50" }, { stdin: "Water\n0\n3", out: "3 x Water @ £0.00 = £0.00" }, { stdin: "Cookie\n0.85\n12", out: "12 x Cookie @ £0.85 = £10.20" }, { stdin: "Soup\n4\n0", out: "0 x Soup @ £4.00 = £0.00" }],
        hints: ["Three Console.ReadLine() calls: keep the name as a string, parse the price with decimal.Parse and the quantity with int.Parse.", "A decimal times an int is a decimal: decimal line = price * qty;", "Inside $\"…\" write {price:F2} so £4 prints as £4.00."],
        answer: u1a },
      { id: "wp-u1-cafe-till-2", title: "The whole order", tier: "core", minutes: 20, concepts: ["variables", "ipo"], requires: ["parse", "decimal", "format"],
        statement: ["An order is always three items: nine lines, three for each item in the same order as before.", "Print a receipt line for each item, then the subtotal:", { code: { lang: "", src: "2 x Tea @ £1.50 = £3.00\n1 x Scone @ £2.25 = £2.25\n1 x Flat white @ £3.20 = £3.20\nSubtotal: £8.45" } }],
        starter: next(u1a, "read the second and third items the same way (new names: item2, price2 …), then print the subtotal."),
        examples: [{ stdin: ORDER1, out: LINES1 }, { stdin: ORDER2, out: LINES2 }],
        hidden: [{ stdin: ORDER0, out: LINES0 }, { stdin: ORDER3, out: LINES3 }, { stdin: ORDER4, out: LINES4 }],
        hints: ["Copy your step 1 code twice and give each copy its own names: item1, price1, qty1, line1, then item2 …", "Keep each line total in its own variable so you can add them at the end.", "decimal subtotal = line1 + line2 + line3; then print it with :F2."],
        answer: u1b },
      { id: "wp-u1-cafe-till-3", title: "Service and total", tier: "core", minutes: 20, concepts: ["const", "casting", "int-division"], requires: ["decimal", "format"],
        statement: ["Add a 10% service charge, ROUNDED DOWN to the whole penny, and the total. Keep the 10 in a `const`.", "Work in whole pence: turn the subtotal into pence, take 10% with integer arithmetic, and turn pence back into pounds only to print.", "After the subtotal print:", { code: { lang: "", src: "Service 10%: £0.84\nTotal: £9.29" } }, "(£8.45 is 845p; 10% is 84.5p, which rounds down to 84p.)"],
        starter: next(u1b, "a 10% service charge in whole pence (rounded down) and the total."),
        examples: [{ stdin: ORDER1, out: LINES1 + "\nService 10%: £0.84\nTotal: £9.29" }, { stdin: ORDER2, out: LINES2 + "\nService 10%: £1.53\nTotal: £16.83" }],
        hidden: [{ stdin: ORDER0, out: LINES0 + "\nService 10%: £0.00\nTotal: £0.00" }, { stdin: ORDER3, out: LINES3 + "\nService 10%: £1.83\nTotal: £20.18" }, { stdin: ORDER4, out: LINES4 + "\nService 10%: £10.46\nTotal: £115.12" }],
        rules: [uses(/\bconst\s+[A-Za-z_][\w.]*\s+[A-Za-z_]\w*\s*=/, "Keep the service percentage in a const, for example: const int ServicePercent = 10;", "const")],
        hints: ["(int)(subtotal * 100) is the subtotal in pence; the price never has more than two decimal places, so nothing is lost.", "Multiply before you divide: pence * 10 / 100. Integer division throws the fraction away, which is the rounding down you want.", "To print pence as pounds, divide by 100m (a decimal) and format with :F2: {servicePence / 100m:F2}."],
        answer: u1c },
      { id: "wp-u1-cafe-till-4", title: "Split the bill", tier: "stretch", minutes: 20, concepts: ["modulo", "int-division", "ipo"], requires: ["casting", "const"],
        statement: ["A tenth line says how many people are sharing the bill (at least 1).", "Each person pays the total divided equally, rounded down to the penny; the pence left over go in the tip jar. After the total print:", { code: { lang: "", src: "Each of 3 pays £3.09\nTip jar: 2p" } }],
        starter: next(u1c, "read how many people share the bill, then print what each pays and what is left for the tip jar."),
        examples: [{ stdin: ORDER1 + "\n3", out: LINES1 + "\nService 10%: £0.84\nTotal: £9.29\nEach of 3 pays £3.09\nTip jar: 2p" }, { stdin: ORDER2 + "\n4", out: LINES2 + "\nService 10%: £1.53\nTotal: £16.83\nEach of 4 pays £4.20\nTip jar: 3p" }],
        hidden: [{ stdin: ORDER0 + "\n2", out: LINES0 + "\nService 10%: £0.00\nTotal: £0.00\nEach of 2 pays £0.00\nTip jar: 0p" }, { stdin: ORDER3 + "\n1", out: LINES3 + "\nService 10%: £1.83\nTotal: £20.18\nEach of 1 pays £20.18\nTip jar: 0p" }, { stdin: ORDER4 + "\n7", out: LINES4 + "\nService 10%: £10.46\nTotal: £115.12\nEach of 7 pays £16.44\nTip jar: 4p" }],
        rules: [uses(/%\s*\w+/, "Use % to find the pence left over.", "modulo")],
        hints: ["You already have the total in pence. Dividing an int by an int gives a whole number of pence each.", "What is left after sharing is the remainder: totalPence % people.", "Print each share the same way as the total: {eachPence / 100m:F2}."],
        answer: u1d }
    ] };

  /* ================================================================
     Unit 2 · the step log: decisions, an input loop, a running best
     ================================================================ */
  var u2label = [
    '    string label;',
    '    if (steps < 2000) label = "Resting";',
    '    else if (steps < 7500) label = "Light";',
    '    else if (steps < 12000) label = "Active";',
    '    else label = "Very active";'];
  var u2a = src(
    'int steps = int.Parse(Console.ReadLine());',
    'string label;',
    'if (steps < 2000) label = "Resting";',
    'else if (steps < 7500) label = "Light";',
    'else if (steps < 12000) label = "Active";',
    'else label = "Very active";',
    'Console.WriteLine($"{steps} steps: {label}");');
  var u2b = src.apply(null, [
    'int day = 0;',
    'string line = Console.ReadLine();',
    'while (line != "end")',
    '{',
    '    int steps = int.Parse(line);',
    '    day++;'].concat(u2label, [
    '    Console.WriteLine($"Day {day}: {steps} steps, {label}");',
    '    line = Console.ReadLine();',
    '}',
    'if (day == 0) Console.WriteLine("No days logged");']));
  var u2c = src.apply(null, [
    'int day = 0, total = 0, best = -1, bestDay = 0;',
    'string line = Console.ReadLine();',
    'while (line != "end")',
    '{',
    '    int steps = int.Parse(line);',
    '    day++;',
    '    total += steps;',
    '    if (steps > best)',
    '    {',
    '        best = steps;',
    '        bestDay = day;',
    '    }'].concat(u2label, [
    '    Console.WriteLine($"Day {day}: {steps} steps, {label}");',
    '    line = Console.ReadLine();',
    '}',
    'if (day == 0)',
    '{',
    '    Console.WriteLine("No days logged");',
    '    return;',
    '}',
    'Console.WriteLine($"Total: {total}");',
    'Console.WriteLine($"Average: {total / day}");',
    'Console.WriteLine($"Best: Day {bestDay} ({best} steps)");']));
  var u2d = src.apply(null, [
    'const int Goal = 10000;',
    'int day = 0, total = 0, best = -1, bestDay = 0;',
    'int goalDays = 0, run = 0, longest = 0;',
    'string line = Console.ReadLine();',
    'while (line != "end")',
    '{',
    '    int steps = int.Parse(line);',
    '    day++;',
    '    total += steps;',
    '    if (steps > best)',
    '    {',
    '        best = steps;',
    '        bestDay = day;',
    '    }',
    '    if (steps >= Goal)',
    '    {',
    '        goalDays++;',
    '        run++;',
    '        if (run > longest) longest = run;',
    '    }',
    '    else run = 0;'].concat(u2label, [
    '    Console.WriteLine($"Day {day}: {steps} steps, {label}");',
    '    line = Console.ReadLine();',
    '}',
    'if (day == 0)',
    '{',
    '    Console.WriteLine("No days logged");',
    '    return;',
    '}',
    'Console.WriteLine($"Total: {total}");',
    'Console.WriteLine($"Average: {total / day}");',
    'Console.WriteLine($"Best: Day {bestDay} ({best} steps)");',
    'Console.WriteLine($"Goal days: {goalDays}");',
    'Console.WriteLine($"Longest streak: {longest} {(longest == 1 ? "day" : "days")}");']));
  var LOG2A = "8000\n1500\n12500\nend", LOG2B = "3200\n9100\n11999\n12000\n0\n6400\n15230\nend", LOG2C = "5000\n9000\n9000\nend", LOG2D = "10000\n10000\n10000\n9999\n10500\nend";
  var DAYS2A = "Day 1: 8000 steps, Active\nDay 2: 1500 steps, Resting\nDay 3: 12500 steps, Very active";
  var DAYS2B = "Day 1: 3200 steps, Light\nDay 2: 9100 steps, Active\nDay 3: 11999 steps, Active\nDay 4: 12000 steps, Very active\nDay 5: 0 steps, Resting\nDay 6: 6400 steps, Light\nDay 7: 15230 steps, Very active";
  var DAYS2C = "Day 1: 5000 steps, Light\nDay 2: 9000 steps, Active\nDay 3: 9000 steps, Active";
  var DAYS2D = "Day 1: 10000 steps, Active\nDay 2: 10000 steps, Active\nDay 3: 10000 steps, Active\nDay 4: 9999 steps, Active\nDay 5: 10500 steps, Active";
  var SUM2A = "\nTotal: 22000\nAverage: 7333\nBest: Day 3 (12500 steps)", SUM2B = "\nTotal: 57929\nAverage: 8275\nBest: Day 7 (15230 steps)";
  var SUM2C = "\nTotal: 23000\nAverage: 7666\nBest: Day 2 (9000 steps)", SUM2D = "\nTotal: 50499\nAverage: 10099\nBest: Day 5 (10500 steps)";
  W["wp-u2-step-log"] = { unit: "U2", lesson: "2.9", title: "The step log", hours: "1–2 hours",
    brief: [
      "A phone counts your steps but only shows today. You are going to write the program that reads a whole log of days, labels each one, and tells you how the stretch went: the total, the average, the best day and your longest run of days at the 10,000-step goal.",
      "It is built in four steps, each one a little more of the same program: one decision, then a loop that reads until the log says `end`, then running totals, then a streak that has to reset at the right moment. Everything comes from units 1 and 2."
    ],
    skills: ["else-if", "compare", "input-loop", "while", "guard", "compound", "ternary", "const"],
    reward: { xp: 70, gold: 9, hp: 0 },
    reflect: ["Where did the streak first go wrong, and how did you find out?", "Why does the best day start at -1 rather than 0?", "What would you add next: a weekly chart, a goal you type in, or something else?"],
    steps: [
      { id: "wp-u2-step-log-1", title: "Label a day", tier: "warm-up", minutes: 15, concepts: ["else-if", "compare"], requires: ["parse", "interpolation"],
        statement: ["Read one day's step count and label it:", { ul: ["below 2,000: `Resting`", "below 7,500: `Light`", "below 12,000: `Active`", "12,000 or more: `Very active`"] }, "Print `8000 steps: Active`."],
        starter: "int steps = int.Parse(Console.ReadLine());\n\n// Choose the label, then print it.\n",
        examples: [{ stdin: "8000", out: "8000 steps: Active" }, { stdin: "1500", out: "1500 steps: Resting" }],
        hidden: [{ stdin: "2000", out: "2000 steps: Light" }, { stdin: "7499", out: "7499 steps: Light" }, { stdin: "7500", out: "7500 steps: Active" }, { stdin: "12000", out: "12000 steps: Very active" }, { stdin: "0", out: "0 steps: Resting" }],
        hints: ["Check from the smallest band up: if (steps < 2000) … else if (steps < 7500) …", "Each else if only runs when every test above it was false, so you never need a lower bound.", "Declare string label; before the chain, set it in every branch, and print once at the end."],
        answer: u2a },
      { id: "wp-u2-step-log-2", title: "Read the whole log", tier: "core", minutes: 20, concepts: ["input-loop", "while"], requires: ["else-if"],
        statement: ["The log is one step count per line, then a line `end`.", "Label every day: `Day 1: 8000 steps, Active`.", "If the log is empty (just `end`), print `No days logged`."],
        starter: next(u2a, "read lines until `end`, numbering the days and labelling each."),
        examples: [{ stdin: LOG2A, out: DAYS2A }, { stdin: "end", out: "No days logged" }],
        hidden: [{ stdin: "7500\nend", out: "Day 1: 7500 steps, Active" }, { stdin: LOG2B, out: DAYS2B }, { stdin: "1999\n2000\nend", out: "Day 1: 1999 steps, Resting\nDay 2: 2000 steps, Light" }],
        hints: ["Read the first line before the loop; read the next one at the very end of the loop body.", "while (line != \"end\") { … line = Console.ReadLine(); }", "Count the days with day++ inside the loop; after it, day == 0 means the log was empty."],
        answer: u2b },
      { id: "wp-u2-step-log-3", title: "The stretch in numbers", tier: "core", minutes: 20, concepts: ["compound", "guard"], requires: ["input-loop", "compare"],
        statement: ["After the day lines, print the total, the average (a whole number, rounded down) and the best day. On a tie the earlier day is the best:", { code: { lang: "", src: "Total: 22000\nAverage: 7333\nBest: Day 3 (12500 steps)" } }, "An empty log still prints only `No days logged`."],
        starter: next(u2b, "keep a running total and the best day so far, then print the summary (but not for an empty log)."),
        examples: [{ stdin: LOG2A, out: DAYS2A + SUM2A }, { stdin: "end", out: "No days logged" }],
        hidden: [{ stdin: "7500\nend", out: "Day 1: 7500 steps, Active\nTotal: 7500\nAverage: 7500\nBest: Day 1 (7500 steps)" }, { stdin: LOG2B, out: DAYS2B + SUM2B }, { stdin: LOG2C, out: DAYS2C + SUM2C }, { stdin: "0\n0\nend", out: "Day 1: 0 steps, Resting\nDay 2: 0 steps, Resting\nTotal: 0\nAverage: 0\nBest: Day 1 (0 steps)" }],
        hints: ["total += steps; inside the loop. An int divided by an int is already rounded down.", "Start best at -1 so even a day of 0 steps beats it; use > (not >=) so a tie keeps the earlier day.", "Guard the empty log first: if (day == 0) { …; return; } and the summary below can trust there is a day."],
        answer: u2c },
      { id: "wp-u2-step-log-4", title: "Goal streaks", tier: "stretch", minutes: 25, concepts: ["ternary", "const"], requires: ["compound", "guard"],
        statement: ["The goal is 10,000 steps a day; keep it in a `const`.", "After the best day print how many days reached the goal and the longest run of goal days in a row, with `day` for 1 and `days` otherwise:", { code: { lang: "", src: "Goal days: 3\nLongest streak: 2 days" } }],
        starter: next(u2c, "count the goal days and the longest streak of them in a row."),
        examples: [{ stdin: LOG2A, out: DAYS2A + SUM2A + "\nGoal days: 1\nLongest streak: 1 day" }, { stdin: LOG2B, out: DAYS2B + SUM2B + "\nGoal days: 3\nLongest streak: 2 days" }],
        hidden: [{ stdin: "end", out: "No days logged" }, { stdin: "7500\nend", out: "Day 1: 7500 steps, Active\nTotal: 7500\nAverage: 7500\nBest: Day 1 (7500 steps)\nGoal days: 0\nLongest streak: 0 days" }, { stdin: LOG2C, out: DAYS2C + SUM2C + "\nGoal days: 0\nLongest streak: 0 days" }, { stdin: LOG2D, out: DAYS2D + SUM2D + "\nGoal days: 4\nLongest streak: 3 days" }],
        rules: [uses(/\bconst\s+int\b/, "Keep the goal in a const int.", "const"), uses(/\?[^;:]*:/, "Choose “day” or “days” with ?:.", "ternary")],
        hints: ["Two counters: run (the streak now) and longest (the best streak so far).", "A goal day adds one to run and maybe raises longest; any other day sets run back to 0.", "{(longest == 1 ? \"day\" : \"days\")} inside the $\"…\" — the brackets keep the : of ?: apart from a format."],
        answer: u2d }
    ] };

  /* ================================================================
     Unit 3 · the ticket machine: methods, optional parameters, out, guards
     ================================================================ */
  var u3fare = [
    'string Money(int pence) => $"£{pence / 100m:F2}";',
    'string Stops(int stops) => stops == 1 ? "1 stop" : $"{stops} stops";'];
  var u3age = [
    'int Fare(int stops, int age = 30)',
    '{',
    '    int full = 180 + 40 * stops;',
    '    if (age < 5) return 0;',
    '    if (age < 16) return full / 2;',
    '    if (age >= 60) return full - full / 3;',
    '    return full;',
    '}'];
  var u3quote = [
    'bool TryQuote(int stops, int age, out int pence)',
    '{',
    '    pence = 0;',
    '    if (stops < 1 || stops > 40) return false;',
    '    if (age < 0 || age > 120) return false;',
    '    pence = Fare(stops, age);',
    '    return true;',
    '}'];
  var u3a = src.apply(null, [
    'int stops = int.Parse(Console.ReadLine());',
    'Console.WriteLine($"{Stops(stops)}: {Money(Fare(stops))}");',
    '',
    'int Fare(int stops) => 180 + 40 * stops;'].concat(u3fare));
  var u3b = src.apply(null, [
    'int stops = int.Parse(Console.ReadLine());',
    'int age = int.Parse(Console.ReadLine());',
    'Console.WriteLine($"{Stops(stops)}, age {age}: {Money(Fare(stops, age))}");',
    ''].concat(u3fare, u3age));
  var u3c = src.apply(null, [
    'int stops = int.Parse(Console.ReadLine());',
    'int age = int.Parse(Console.ReadLine());',
    'if (TryQuote(stops, age, out int pence)) Console.WriteLine($"{Stops(stops)}, age {age}: {Money(pence)}");',
    'else Console.WriteLine("Invalid journey");',
    ''].concat(u3fare, u3age, u3quote));
  var u3d = src.apply(null, [
    'int stops = int.Parse(Console.ReadLine());',
    'int count = int.Parse(Console.ReadLine());',
    'if (stops < 1 || stops > 40)',
    '{',
    '    Console.WriteLine("Invalid journey");',
    '    return;',
    '}',
    'int subtotal = 0, travellers = 0;',
    'for (int i = 0; i < count; i++)',
    '{',
    '    int age = int.Parse(Console.ReadLine());',
    '    if (TryQuote(stops, age, out int pence))',
    '    {',
    '        Console.WriteLine($"Age {age}: {Money(pence)}");',
    '        subtotal += pence;',
    '        travellers++;',
    '    }',
    '    else Console.WriteLine($"Age {age}: invalid");',
    '}',
    'PrintTotals(subtotal, travellers);',
    ''].concat(u3fare, u3age, u3quote, [
    'void PrintTotals(int sum, int people)',
    '{',
    '    Console.WriteLine($"Travellers: {people}");',
    '    Console.WriteLine($"Subtotal: {Money(sum)}");',
    '    int discount = people >= 4 ? sum / 10 : 0;',
    '    if (discount > 0) Console.WriteLine($"Group discount: -{Money(discount)}");',
    '    Console.WriteLine($"Total: {Money(sum - discount)}");',
    '}']));
  var methodRule = function (name, msg) { return uses(new RegExp("\\b(int|string|bool|void)\\s+" + name + "\\s*\\("), msg, name.toLowerCase()); };
  W["wp-u3-ticket-machine"] = { unit: "U3", lesson: "3.8", title: "The ticket machine", hours: "1–2 hours",
    brief: [
      "The tram line needs a new ticket machine. A fare is £1.80 plus 40p a stop; children travel at half price, the over-60s get a third off and the under-5s ride free. A group of four or more takes 10% off the whole ticket.",
      "You will build it the way unit 3 teaches: one small method at a time, each with one job — the fare, the money as text, the price for an age, a quote that refuses a bad journey — so that the last step, a whole group ticket, is mostly calls to methods you have already tested."
    ],
    skills: ["methods", "return", "params-args", "optional-named", "out-param", "validation", "scope", "decompose"],
    reward: { xp: 80, gold: 10, hp: 0 },
    reflect: ["Which method did you change the most as the steps went on, and why?", "Where did a guard clause save you from writing a deeper if?", "If the fares changed tomorrow, how many places in your program would you have to edit?"],
    steps: [
      { id: "wp-u3-ticket-machine-1", title: "An adult fare", tier: "warm-up", minutes: 15, concepts: ["methods", "return"], requires: ["parse", "ternary"],
        statement: ["A fare is 180p plus 40p for every stop. Read the number of stops and print the adult fare: `3 stops: £3.00` (and `1 stop: £2.20` for one).", "Write three methods: `int Fare(int stops)` returns the fare in pence, `string Money(int pence)` turns pence into `£3.00`, and `string Stops(int stops)` gives `1 stop` or `3 stops`."],
        starter: "int stops = int.Parse(Console.ReadLine());\n\n// Print using Stops, Money and Fare.\n\n// int Fare(int stops) …\n// string Money(int pence) …\n// string Stops(int stops) …\n",
        examples: [{ stdin: "3", out: "3 stops: £3.00" }, { stdin: "1", out: "1 stop: £2.20" }],
        hidden: [{ stdin: "0", out: "0 stops: £1.80" }, { stdin: "12", out: "12 stops: £6.60" }, { stdin: "40", out: "40 stops: £17.80" }],
        rules: [methodRule("Fare", "Write int Fare(int stops)."), methodRule("Money", "Write string Money(int pence).")],
        hints: ["A method that returns one expression can use =>: int Fare(int stops) => 180 + 40 * stops;", "Money divides by 100m so the result is a decimal you can format: $\"£{pence / 100m:F2}\".", "Stops chooses with ?: — stops == 1 ? \"1 stop\" : $\"{stops} stops\"."],
        answer: u3a },
      { id: "wp-u3-ticket-machine-2", title: "Fares by age", tier: "core", minutes: 20, concepts: ["optional-named", "params-args"], requires: ["methods", "else-if"],
        statement: ["Now read the stops and then the traveller's age, and print `3 stops, age 12: £1.50`.", "Give `Fare` a second, OPTIONAL parameter: `int Fare(int stops, int age = 30)`, so a call without an age is still an adult fare. It applies the first rule that fits:", { ul: ["under 5: free", "under 16: half price, rounded down to the penny", "60 or over: a third off (take away fare / 3)", "anyone else: the adult fare"] }],
        starter: next(u3a, "read the age too, and give Fare an optional age parameter (default 30, an adult)."),
        examples: [{ stdin: "3\n12", out: "3 stops, age 12: £1.50" }, { stdin: "3\n34", out: "3 stops, age 34: £3.00" }],
        hidden: [{ stdin: "5\n4", out: "5 stops, age 4: £0.00" }, { stdin: "5\n5", out: "5 stops, age 5: £1.90" }, { stdin: "1\n60", out: "1 stop, age 60: £1.47" }, { stdin: "7\n15", out: "7 stops, age 15: £2.30" }, { stdin: "7\n16", out: "7 stops, age 16: £4.60" }, { stdin: "2\n59", out: "2 stops, age 59: £2.60" }],
        rules: [uses(/\bint\s+Fare\s*\(\s*int\s+\w+\s*,\s*int\s+\w+\s*=/, "Give Fare an optional parameter: int Fare(int stops, int age = 30).", "optional")],
        hints: ["An optional parameter has a default after =; a caller may leave it out: Fare(3) is the same as Fare(3, 30).", "Work out the adult fare first: int full = 180 + 40 * stops;", "Return early for each rule in order: if (age < 5) return 0; if (age < 16) return full / 2; …"],
        answer: u3b },
      { id: "wp-u3-ticket-machine-3", title: "Turn away bad journeys", tier: "core", minutes: 20, concepts: ["out-param", "validation"], requires: ["optional-named", "logical"],
        statement: ["The machine must refuse a journey it cannot price: stops outside 1–40, or an age outside 0–120.", "Write `bool TryQuote(int stops, int age, out int pence)`: guard clauses at the top return false for a bad journey; otherwise it sets pence and returns true.", "Print the quote as in step 2, or `Invalid journey`."],
        starter: next(u3b, "write bool TryQuote(int stops, int age, out int pence) and use it to print the quote or Invalid journey."),
        examples: [{ stdin: "3\n12", out: "3 stops, age 12: £1.50" }, { stdin: "0\n30", out: "Invalid journey" }],
        hidden: [{ stdin: "41\n30", out: "Invalid journey" }, { stdin: "40\n120", out: "40 stops, age 120: £11.87" }, { stdin: "5\n-1", out: "Invalid journey" }, { stdin: "1\n0", out: "1 stop, age 0: £0.00" }, { stdin: "10\n121", out: "Invalid journey" }],
        rules: [uses(/bool\s+TryQuote\s*\([^)]*\bout\s+int\b/, "Write bool TryQuote(int stops, int age, out int pence).", "tryquote")],
        hints: ["An out parameter must be set before every return, so start the method with pence = 0;", "One guard per rule: if (stops < 1 || stops > 40) return false;", "At the call: if (TryQuote(stops, age, out int pence)) … else Console.WriteLine(\"Invalid journey\");"],
        answer: u3c },
      { id: "wp-u3-ticket-machine-4", title: "A group ticket", tier: "stretch", minutes: 30, concepts: ["decompose", "scope"], requires: ["out-param", "for"],
        statement: ["Line 1 is the stops, line 2 how many travellers, then one age per line.", "If the stops are not 1–40, print only `Invalid journey`.", "Otherwise print each traveller as `Age 34: £3.00` (or `Age 130: invalid`, which is not charged), then:", { code: { lang: "", src: "Travellers: 4\nSubtotal: £6.50\nGroup discount: -£0.65\nTotal: £5.85" } }, "Only valid travellers count. The discount, 10% of the subtotal rounded down, applies to 4 or more travellers and its line is left out when there is none. Print the last lines from a method `void PrintTotals(…)`."],
        starter: next(u3c, "a whole group: stops, a count, then ages; print each traveller and the totals from void PrintTotals(…)."),
        examples: [{ stdin: "3\n4\n34\n12\n70\n3", out: "Age 34: £3.00\nAge 12: £1.50\nAge 70: £2.00\nAge 3: £0.00\nTravellers: 4\nSubtotal: £6.50\nGroup discount: -£0.65\nTotal: £5.85" }, { stdin: "6\n2\n41\n40", out: "Age 41: £4.20\nAge 40: £4.20\nTravellers: 2\nSubtotal: £8.40\nTotal: £8.40" }],
        hidden: [{ stdin: "0\n1\n30", out: "Invalid journey" }, { stdin: "10\n5\n25\n130\n8\n61\n17", out: "Age 25: £5.80\nAge 130: invalid\nAge 8: £2.90\nAge 61: £3.87\nAge 17: £5.80\nTravellers: 4\nSubtotal: £18.37\nGroup discount: -£1.83\nTotal: £16.54" }, { stdin: "2\n0", out: "Travellers: 0\nSubtotal: £0.00\nTotal: £0.00" }, { stdin: "40\n4\n-2\n200\n121\n50", out: "Age -2: invalid\nAge 200: invalid\nAge 121: invalid\nAge 50: £17.80\nTravellers: 1\nSubtotal: £17.80\nTotal: £17.80" }],
        rules: [methodRule("PrintTotals", "Print the totals from void PrintTotals(…).")],
        hints: ["Plan it first: read, guard the stops, loop over the ages calling TryQuote, then PrintTotals(subtotal, travellers).", "A free under-5 is still a valid traveller: count the traveller whenever TryQuote returns true, whatever the price.", "Give PrintTotals's parameters their own names (sum, people): a method's parameters are a new scope, separate from the variables at the top."],
        answer: u3d }
    ] };

  /* ================================================================
     Unit 4 · the cinema box office: a 2-D grid, a dictionary, tuples
     ================================================================ */
  var u4plan = [
    'void PrintPlan()',
    '{',
    '    Console.WriteLine("  12345678");',
    '    for (int r = 0; r < taken.GetLength(0); r++)',
    '    {',
    '        string text = (char)(\'A\' + r) + " ";',
    '        for (int c = 0; c < taken.GetLength(1); c++) text += taken[r, c] ? "X" : ".";',
    '        Console.WriteLine(text);',
    '    }',
    '}'];
  var u4seat = [
    'bool TryParseSeat(string text, out int row, out int seat)',
    '{',
    '    row = 0;',
    '    seat = 0;',
    '    if (text.Length < 2) return false;',
    '    row = text[0] - \'A\';',
    '    if (row < 0 || row >= taken.GetLength(0)) return false;',
    '    if (!int.TryParse(text.Substring(1), out seat)) return false;',
    '    seat--;',
    '    return seat >= 0 && seat < taken.GetLength(1);',
    '}'];
  var u4book = [
    '    else if (!TryParseSeat(line, out int row, out int seat)) Console.WriteLine($"{line} is not a seat");',
    '    else if (taken[row, seat]) Console.WriteLine($"{line} is already taken");',
    '    else',
    '    {',
    '        taken[row, seat] = true;',
    '        Console.WriteLine($"{line} booked");',
    '    }',
    '    line = Console.ReadLine();',
    '}'];
  var u4group = [
    'void SeatGroup(int n)',
    '{',
    '    for (int r = 0; r < taken.GetLength(0); r++)',
    '    {',
    '        int run = 0;',
    '        for (int c = 0; c < taken.GetLength(1); c++)',
    '        {',
    '            run = taken[r, c] ? 0 : run + 1;',
    '            if (run == n)',
    '            {',
    '                int first = c - n + 1;',
    '                for (int k = first; k <= c; k++) taken[r, k] = true;',
    '                char row = (char)(\'A\' + r);',
    '                Console.WriteLine(n == 1 ? $"Group of 1: {row}{c + 1}" : $"Group of {n}: {row}{first + 1}-{row}{c + 1}");',
    '                return;',
    '            }',
    '        }',
    '    }',
    '    Console.WriteLine($"No room for {n} together");',
    '}'];
  var u4a = src.apply(null, [
    'bool[,] taken = new bool[5, 8];',
    'string line = Console.ReadLine();',
    'while (line != "done")',
    '{',
    '    int row = line[0] - \'A\';',
    '    int seat = int.Parse(line.Substring(1)) - 1;',
    '    taken[row, seat] = true;',
    '    line = Console.ReadLine();',
    '}',
    'PrintPlan();',
    ''].concat(u4plan));
  var u4b = src.apply(null, [
    'bool[,] taken = new bool[5, 8];',
    'string line = Console.ReadLine();',
    'while (line != "done")',
    '{',
    '    if (!TryParseSeat(line, out int row, out int seat)) Console.WriteLine($"{line} is not a seat");'].concat(u4book.slice(1), [
    'PrintPlan();',
    ''], u4plan, u4seat));
  var u4c = src.apply(null, [
    'bool[,] taken = new bool[5, 8];',
    'string line = Console.ReadLine();',
    'while (line != "done")',
    '{',
    '    if (line.StartsWith("group ")) SeatGroup(int.Parse(line.Substring(6)));'].concat(u4book, [
    'PrintPlan();',
    ''], u4plan, u4seat, u4group));
  var u4d = src.apply(null, [
    'bool[,] taken = new bool[5, 8];',
    'var price = new Dictionary<char, int> { { \'A\', 12 }, { \'B\', 12 }, { \'C\', 9 }, { \'D\', 9 }, { \'E\', 9 } };',
    'string line = Console.ReadLine();',
    'while (line != "done")',
    '{',
    '    if (line.StartsWith("group ")) SeatGroup(int.Parse(line.Substring(6)));'].concat(u4book, [
    'PrintPlan();',
    'PrintTakings();',
    ''], u4plan, u4seat, u4group, [
    '(char row, int sold) FullestRow()',
    '{',
    '    char bestRow = \' \';',
    '    int best = 0;',
    '    for (int r = 0; r < taken.GetLength(0); r++)',
    '    {',
    '        int n = 0;',
    '        for (int c = 0; c < taken.GetLength(1); c++) if (taken[r, c]) n++;',
    '        if (n > best)',
    '        {',
    '            best = n;',
    '            bestRow = (char)(\'A\' + r);',
    '        }',
    '    }',
    '    return (bestRow, best);',
    '}',
    'void PrintTakings()',
    '{',
    '    int sold = 0, takings = 0;',
    '    for (int r = 0; r < taken.GetLength(0); r++)',
    '        for (int c = 0; c < taken.GetLength(1); c++)',
    '            if (taken[r, c])',
    '            {',
    '                sold++;',
    '                takings += price[(char)(\'A\' + r)];',
    '            }',
    '    Console.WriteLine($"Sold: {sold} of {taken.Length}");',
    '    Console.WriteLine($"Takings: £{takings}");',
    '    var (row, n) = FullestRow();',
    '    Console.WriteLine(n == 0 ? "Fullest row: none" : $"Fullest row: {row} ({n} {(n == 1 ? "seat" : "seats")})");',
    '}']));
  var G8 = "group 8\ngroup 8\ngroup 8\ngroup 8\ngroup 8\n";
  W["wp-u4-box-office"] = { unit: "U4", lesson: "4.11", title: "The cinema box office", hours: "1–2 hours",
    brief: [
      "The little cinema on the high street sells tickets from a hand-drawn seating plan, and twice last month it sold the same seat to two people. Its hall has five rows, A to E, of eight seats each. You are going to write the box office that keeps the plan for it.",
      "By the end it books single seats and refuses ones that are taken or do not exist, finds a group seats side by side, draws the plan, and reports the takings and the fullest row. The plan is a two-dimensional array; the prices are a dictionary; one method hands back two values at once as a tuple."
    ],
    skills: ["grid", "array-loop", "nested-loops", "out-param", "searching", "dictionary", "tuple", "deconstruct"],
    reward: { xp: 90, gold: 12, hp: 0 },
    reflect: ["Why is the plan a bool[,] rather than a list of booked seat names? What would change if it were a list?", "What did the off-by-one between seat 1 and index 0 cost you, and where?", "If the hall grew to 12 rows, which lines of your program would have to change?"],
    steps: [
      { id: "wp-u4-box-office-1", title: "The seating plan", tier: "warm-up", minutes: 20, concepts: ["grid", "array-loop"], requires: ["input-loop", "nested-loops"],
        statement: ["The hall has rows A–E with seats 1–8. Keep it as a `bool[,]` grid: true is booked.", "Read bookings like `B3`, one per line, until `done` (every booking in this step is a real, free seat).", "Then print the plan, `X` for booked and `.` for free:", { code: { lang: "", src: "  12345678\nA ........\nB ..X.....\nC ...XX...\nD ........\nE ........" } }],
        starter: "bool[,] taken = new bool[5, 8];\nstring line = Console.ReadLine();\n\n// Book each seat until done, then print the plan from a method.\n",
        examples: [{ stdin: "B3\nC4\nC5\ndone", out: "  12345678\nA ........\nB ..X.....\nC ...XX...\nD ........\nE ........" }, { stdin: "done", out: "  12345678\nA ........\nB ........\nC ........\nD ........\nE ........" }],
        hidden: [{ stdin: "A1\nE8\ndone", out: "  12345678\nA X.......\nB ........\nC ........\nD ........\nE .......X" }, { stdin: "D2\nD2\ndone", out: "  12345678\nA ........\nB ........\nC ........\nD .X......\nE ........" }, { stdin: "C1\nC2\nC3\nC4\nC5\nC6\nC7\nC8\ndone", out: "  12345678\nA ........\nB ........\nC XXXXXXXX\nD ........\nE ........" }],
        rules: [uses(/bool\s*\[\s*,\s*\]/, "Keep the hall in a bool[,].", "grid")],
        hints: ["The row's index is the letter minus 'A' (a char is a number); the seat's index is the number minus 1.", "line.Substring(1) is everything after the letter: \"B3\" gives \"3\".", "Two loops: rows outside, seats inside, using taken.GetLength(0) and taken.GetLength(1); build each row's text, then print it."],
        answer: u4a },
      { id: "wp-u4-box-office-2", title: "Refuse what cannot be sold", tier: "core", minutes: 25, concepts: ["out-param", "array"], requires: ["grid", "validation"],
        statement: ["Now each line gets a reply, then the plan is printed as before:", { ul: ["`B3 booked` for a free seat,", "`B3 is already taken` when it is booked,", "`F1 is not a seat` for anything else: a row other than A–E (capital letters), a seat other than 1–8, or text that is not a seat at all."] }, "Write `bool TryParseSeat(string text, out int row, out int seat)` to turn the text into indexes."],
        starter: next(u4a, "reply to every line (booked, already taken, not a seat) using bool TryParseSeat(string text, out int row, out int seat)."),
        examples: [{ stdin: "B3\nB3\nF1\nA9\ndone", out: "B3 booked\nB3 is already taken\nF1 is not a seat\nA9 is not a seat\n  12345678\nA ........\nB ..X.....\nC ........\nD ........\nE ........" }, { stdin: "C4\nC5\ndone", out: "C4 booked\nC5 booked\n  12345678\nA ........\nB ........\nC ...XX...\nD ........\nE ........" }],
        hidden: [{ stdin: "A0\nB\nE8\ne8\ndone", out: "A0 is not a seat\nB is not a seat\nE8 booked\ne8 is not a seat\n  12345678\nA ........\nB ........\nC ........\nD ........\nE .......X" }, { stdin: "A1\nAx\nA1\ndone", out: "A1 booked\nAx is not a seat\nA1 is already taken\n  12345678\nA X.......\nB ........\nC ........\nD ........\nE ........" }, { stdin: "done", out: "  12345678\nA ........\nB ........\nC ........\nD ........\nE ........" }, { stdin: "C10\ndone", out: "C10 is not a seat\n  12345678\nA ........\nB ........\nC ........\nD ........\nE ........" }],
        rules: [uses(/bool\s+TryParseSeat\s*\([^)]*\bout\s+int\b[^)]*\bout\s+int\b/, "Write bool TryParseSeat(string text, out int row, out int seat).", "tryparseseat")],
        hints: ["Guard the shape first: fewer than 2 characters is never a seat.", "int.TryParse(text.Substring(1), out seat) refuses \"x\"; then check the indexes against GetLength.", "Lower-case e is not 'A'–'E': e - 'A' is 36, so the range check already refuses it."],
        answer: u4b },
      { id: "wp-u4-box-office-3", title: "Seat a group together", tier: "core", minutes: 25, concepts: ["searching", "nested-loops"], requires: ["grid", "out-param"],
        statement: ["A line `group N` (N at least 1) books N free seats side by side: in the first row from A that has room, at the lowest seat numbers.", "Print `Group of 3: B1-B3` (or `Group of 1: A4` for one), or `No room for 4 together` and book nothing."],
        starter: next(u4b, "handle `group N` lines with a method that searches row by row for N free seats in a row."),
        examples: [{ stdin: "A3\ngroup 4\ngroup 3\ndone", out: "A3 booked\nGroup of 4: A4-A7\nGroup of 3: B1-B3\n  12345678\nA ..XXXXX.\nB XXX.....\nC ........\nD ........\nE ........" }, { stdin: "group 8\ngroup 8\ndone", out: "Group of 8: A1-A8\nGroup of 8: B1-B8\n  12345678\nA XXXXXXXX\nB XXXXXXXX\nC ........\nD ........\nE ........" }],
        hidden: [{ stdin: "group 9\nB2\ndone", out: "No room for 9 together\nB2 booked\n  12345678\nA ........\nB .X......\nC ........\nD ........\nE ........" }, { stdin: "group 1\ngroup 1\nA3\nA1\ndone", out: "Group of 1: A1\nGroup of 1: A2\nA3 booked\nA1 is already taken\n  12345678\nA XXX.....\nB ........\nC ........\nD ........\nE ........" }, { stdin: G8 + "group 2\nA1\ndone", out: "Group of 8: A1-A8\nGroup of 8: B1-B8\nGroup of 8: C1-C8\nGroup of 8: D1-D8\nGroup of 8: E1-E8\nNo room for 2 together\nA1 is already taken\n  12345678\nA XXXXXXXX\nB XXXXXXXX\nC XXXXXXXX\nD XXXXXXXX\nE XXXXXXXX" }, { stdin: "A2\nA7\ngroup 4\ngroup 2\ndone", out: "A2 booked\nA7 booked\nGroup of 4: A3-A6\nGroup of 2: B1-B2\n  12345678\nA .XXXXXX.\nB XX......\nC ........\nD ........\nE ........" }],
        hints: ["Walk each row keeping run, the number of free seats in a row so far: a booked seat sets it back to 0.", "When run reaches n, the group ends at this seat and starts at c - n + 1: book those and return.", "Check \"group \" before TryParseSeat, so it is never read as a seat."],
        answer: u4c },
      { id: "wp-u4-box-office-4", title: "The night's takings", tier: "stretch", minutes: 25, concepts: ["dictionary", "tuple", "deconstruct"], requires: ["grid", "nested-loops"],
        statement: ["Rows A and B cost £12, rows C to E £9: keep the prices in a `Dictionary<char, int>`.", "After the plan print the seats sold, the takings and the fullest row (the first on a tie):", { code: { lang: "", src: "Sold: 8 of 40\nTakings: £96\nFullest row: A (5 seats)" } }, "With nothing sold the last line is `Fullest row: none`. Find the fullest row with a method that returns a tuple `(char row, int sold)`."],
        starter: next(u4c, "prices in a Dictionary<char, int>, then Sold, Takings and the fullest row from a method returning (char row, int sold)."),
        examples: [{ stdin: "A3\ngroup 4\ngroup 3\ndone", out: "A3 booked\nGroup of 4: A4-A7\nGroup of 3: B1-B3\n  12345678\nA ..XXXXX.\nB XXX.....\nC ........\nD ........\nE ........\nSold: 8 of 40\nTakings: £96\nFullest row: A (5 seats)" }, { stdin: "done", out: "  12345678\nA ........\nB ........\nC ........\nD ........\nE ........\nSold: 0 of 40\nTakings: £0\nFullest row: none" }],
        hidden: [{ stdin: "A1\nC1\ndone", out: "A1 booked\nC1 booked\n  12345678\nA X.......\nB ........\nC X.......\nD ........\nE ........\nSold: 2 of 40\nTakings: £21\nFullest row: A (1 seat)" }, { stdin: G8 + "group 2\ndone", out: "Group of 8: A1-A8\nGroup of 8: B1-B8\nGroup of 8: C1-C8\nGroup of 8: D1-D8\nGroup of 8: E1-E8\nNo room for 2 together\n  12345678\nA XXXXXXXX\nB XXXXXXXX\nC XXXXXXXX\nD XXXXXXXX\nE XXXXXXXX\nSold: 40 of 40\nTakings: £408\nFullest row: A (8 seats)" }, { stdin: "E8\nE7\nB1\nZ1\ndone", out: "E8 booked\nE7 booked\nB1 booked\nZ1 is not a seat\n  12345678\nA ........\nB X.......\nC ........\nD ........\nE ......XX\nSold: 3 of 40\nTakings: £30\nFullest row: E (2 seats)" }],
        rules: [uses(/Dictionary\s*<\s*char\s*,\s*int\s*>/, "Keep the prices in a Dictionary<char, int>.", "prices"), uses(/\(\s*char\s+\w+\s*,\s*int\s+\w+\s*\)\s*\w+\s*\(/, "Return the fullest row as a tuple (char row, int sold).", "tuple")],
        hints: ["price[(char)('A' + r)] is the price of a seat in row r.", "taken.Length is every seat in the grid: 40.", "var (row, n) = FullestRow(); takes the tuple apart into two variables."],
        answer: u4d }
    ] };

  /* ================================================================
     Unit 5 · the bank statement: Split, TryParse, alignment, dates,
     case-insensitive keys and a StringBuilder
     ================================================================ */
  var u5try = [
    'bool TryReadPayment(string text, out DateTime date, out string category, out decimal amount)',
    '{',
    '    date = DateTime.MinValue;',
    '    category = "";',
    '    amount = 0;',
    '    string[] p = text.Split(\',\');',
    '    if (p.Length != 3) return false;',
    '    category = p[1].Trim();',
    '    if (category == "") return false;',
    '    if (!DateTime.TryParseExact(p[0].Trim(), "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out date)) return false;',
    '    return decimal.TryParse(p[2].Trim(), NumberStyles.Number, CultureInfo.InvariantCulture, out amount) && amount > 0;',
    '}'];
  var u5skip = 'if (skipped.Count > 0) Console.WriteLine($"Skipped {skipped.Count} {(skipped.Count == 1 ? "line" : "lines")}: {string.Join(", ", skipped)}");';
  var u5cats = [
    'void PrintCategories()',
    '{',
    '    var names = new List<string>(byCategory.Keys);',
    '    names.Sort((a, b) => byCategory[a] != byCategory[b] ? byCategory[b].CompareTo(byCategory[a]) : string.Compare(a, b, StringComparison.OrdinalIgnoreCase));',
    '    Console.WriteLine("By category:");',
    '    foreach (string name in names) Console.WriteLine($"  {name,-17}{byCategory[name],9:F2}");',
    '}'];
  var u5a = src(
    'using System.Globalization;',
    '',
    'decimal total = 0;',
    'string line = Console.ReadLine();',
    'while (line != "end")',
    '{',
    '    string[] p = line.Split(\',\');',
    '    DateTime date = DateTime.ParseExact(p[0], "yyyy-MM-dd", CultureInfo.InvariantCulture);',
    '    decimal amount = decimal.Parse(p[2], CultureInfo.InvariantCulture);',
    '    Console.WriteLine($"{date:dd/MM}  {p[1],-12}{amount,9:F2}");',
    '    total += amount;',
    '    line = Console.ReadLine();',
    '}',
    'Console.WriteLine($"{"Total",-19}{total,9:F2}");');
  var u5b = src.apply(null, [
    'using System.Globalization;',
    '',
    'decimal total = 0;',
    'int number = 0;',
    'var skipped = new List<int>();',
    'string line = Console.ReadLine();',
    'while (line != "end")',
    '{',
    '    number++;',
    '    if (TryReadPayment(line, out DateTime date, out string category, out decimal amount))',
    '    {',
    '        Console.WriteLine($"{date:dd/MM}  {category,-12}{amount,9:F2}");',
    '        total += amount;',
    '    }',
    '    else skipped.Add(number);',
    '    line = Console.ReadLine();',
    '}',
    'Console.WriteLine($"{"Total",-19}{total,9:F2}");',
    u5skip,
    ''].concat(u5try));
  var u5c = src.apply(null, [
    'using System.Globalization;',
    '',
    'decimal total = 0;',
    'int number = 0;',
    'var skipped = new List<int>();',
    'var byCategory = new Dictionary<string, decimal>(StringComparer.OrdinalIgnoreCase);',
    'string line = Console.ReadLine();',
    'while (line != "end")',
    '{',
    '    number++;',
    '    if (TryReadPayment(line, out DateTime date, out string category, out decimal amount))',
    '    {',
    '        Console.WriteLine($"{date:dd/MM}  {category,-12}{amount,9:F2}");',
    '        total += amount;',
    '        byCategory[category] = byCategory.GetValueOrDefault(category) + amount;',
    '    }',
    '    else skipped.Add(number);',
    '    line = Console.ReadLine();',
    '}',
    'Console.WriteLine($"{"Total",-19}{total,9:F2}");',
    u5skip,
    'if (byCategory.Count > 0) PrintCategories();',
    ''].concat(u5try, u5cats));
  var u5d = src.apply(null, [
    'using System.Globalization;',
    'using System.Text;',
    '',
    'decimal total = 0, biggest = 0;',
    'int number = 0, payments = 0;',
    'DateTime first = DateTime.MaxValue, last = DateTime.MinValue, biggestDate = DateTime.MinValue;',
    'string biggestCategory = "";',
    'var skipped = new List<int>();',
    'var byCategory = new Dictionary<string, decimal>(StringComparer.OrdinalIgnoreCase);',
    'var rows = new StringBuilder();',
    'string line = Console.ReadLine();',
    'while (line != "end")',
    '{',
    '    number++;',
    '    if (TryReadPayment(line, out DateTime date, out string category, out decimal amount))',
    '    {',
    '        rows.AppendLine($"{date:dd/MM}  {category,-12}{amount,9:F2}");',
    '        payments++;',
    '        total += amount;',
    '        byCategory[category] = byCategory.GetValueOrDefault(category) + amount;',
    '        if (date < first) first = date;',
    '        if (date > last) last = date;',
    '        if (amount > biggest)',
    '        {',
    '            biggest = amount;',
    '            biggestDate = date;',
    '            biggestCategory = category;',
    '        }',
    '    }',
    '    else skipped.Add(number);',
    '    line = Console.ReadLine();',
    '}',
    'if (payments == 0)',
    '{',
    '    Console.WriteLine("No payments");',
    '    ' + u5skip,
    '    return;',
    '}',
    'Console.WriteLine($"Statement {first:dd/MM/yyyy} to {last:dd/MM/yyyy} ({(last - first).Days + 1} days)");',
    'Console.Write(rows.ToString());',
    'Console.WriteLine($"{"Total",-19}{total,9:F2}");',
    u5skip,
    'PrintCategories();',
    'Console.WriteLine($"Biggest: {biggest:F2} on {biggestDate.DayOfWeek} {biggestDate:dd/MM} ({biggestCategory})");',
    ''].concat(u5try, u5cats));
  var NOV = "2026-11-03,Groceries,23.45\n2026-11-03,Travel,4.20\n2026-11-07,Rent,450.00\n2026-11-10,groceries,37.00\n2026-11-14,Eating out,18.50\n2026-11-21,Travel,12.80\n2026-11-28,Groceries,41.15";
  var NOV_BAD = "2026-11-03,Groceries,23.45\n2026-11-31,Travel,3.00\n2026-11-07,Rent,450.00\n2026-11-12,Coffee\n2026-11-12,Coffee,three\n 2026-11-14 , Eating out , 18.50 \n2026-11-15,Refund,-5.00\n\n2026-11-28,groceries,41.15";
  var DEC = "2026-12-24,Gifts,60.00\n2026-12-01,Rent,450.00\n2026-12-24,FOOD,12.25\n2026-12-31,Food,7.75\n2026-12-02,Gifts,15.00";
  W["wp-u5-statement"] = { unit: "U5", lesson: "5.9", title: "The bank statement", hours: "1–2 hours",
    brief: [
      "Your bank lets you download a month of payments as plain text: one payment a line, `date,category,amount`. Opened as it is, it tells you nothing. You are going to write the program that turns it into a statement you would actually read.",
      "It lines the payments up in columns, survives the lines a download always gets wrong, totals each category however it was spelled, and opens with the dates it covers and closes with the biggest payment and the day of the week it fell on. It uses most of unit 5: Split, TryParse, format strings and alignment, case-insensitive comparison, dates and a StringBuilder."
    ],
    skills: ["split", "tryparse", "format-numbers", "align", "string-methods", "comparison", "datetime", "timespan", "date-format", "stringbuilder"],
    reward: { xp: 100, gold: 13, hp: 0 },
    reflect: ["Which bad line surprised you, and how did your program first react to it?", "Why compare categories with StringComparer.OrdinalIgnoreCase rather than calling ToLower on every name?", "What would you need to change to read a statement whose amounts use a comma for the decimal point?"],
    steps: [
      { id: "wp-u5-statement-1", title: "Line it up", tier: "warm-up", minutes: 20, concepts: ["split", "align", "format-numbers"], requires: ["input-loop", "datetime"],
        statement: ["Read payments until `end`, one per line: `2026-11-03,Groceries,23.45` (the date is yyyy-MM-dd; every line in this step is well formed).", "Print each as the day and month, two spaces, the category left-aligned in 12 characters and the amount right-aligned in 9 with two decimals; then the total, lined up under the amounts:", { code: { lang: "", src: "03/11  Groceries       23.45\n03/11  Travel           4.20\nTotal                  27.65" } }],
        starter: "using System.Globalization;\n\nstring line = Console.ReadLine();\n\n// Split each line at the commas, parse the date and the amount, print a lined-up row.\n",
        examples: [{ stdin: "2026-11-03,Groceries,23.45\n2026-11-03,Travel,4.20\nend", out: "03/11  Groceries       23.45\n03/11  Travel           4.20\nTotal                  27.65" }, { stdin: NOV + "\nend", out: "03/11  Groceries       23.45\n03/11  Travel           4.20\n07/11  Rent           450.00\n10/11  groceries       37.00\n14/11  Eating out      18.50\n21/11  Travel          12.80\n28/11  Groceries       41.15\nTotal                 587.10" }],
        hidden: [{ stdin: "end", out: "Total                   0.00" }, { stdin: "2026-02-28,Rent,1200\nend", out: "28/02  Rent          1200.00\nTotal                1200.00" }, { stdin: "2027-01-01,Fireworks,0.99\n2027-01-01,Taxi,32.10\nend", out: "01/01  Fireworks        0.99\n01/01  Taxi            32.10\nTotal                  33.09" }],
        hints: ["line.Split(',') gives the three parts; DateTime.ParseExact(p[0], \"yyyy-MM-dd\", CultureInfo.InvariantCulture) reads the date.", "In $\"…\", {p[1],-12} pads to 12 on the right and {amount,9:F2} pads to 9 on the left.", "The date and two spaces take 7 characters and the category 12, so \"Total\" is padded to 19: {\"Total\",-19}."],
        answer: u5a },
      { id: "wp-u5-statement-2", title: "Survive a bad download", tier: "core", minutes: 25, concepts: ["tryparse", "string-methods"], requires: ["split", "out-param"],
        statement: ["Real downloads have bad lines. Skip a line unless it has exactly three fields, a real yyyy-MM-dd date, a category that is not blank and an amount that is a number above 0. Spaces around a field are fine: trim them.", "After the total, if any lines were skipped, print their line numbers (counting every line before `end` from 1):", { code: { lang: "", src: "Skipped 2 lines: 2, 4" } }, "(`Skipped 1 line: …` for one.) Write `bool TryReadPayment(string text, out DateTime date, out string category, out decimal amount)`."],
        starter: next(u5a, "skip bad lines with bool TryReadPayment(…) and list their numbers after the total."),
        examples: [{ stdin: NOV_BAD + "\nend", out: "03/11  Groceries       23.45\n07/11  Rent           450.00\n14/11  Eating out      18.50\n28/11  groceries       41.15\nTotal                 533.10\nSkipped 5 lines: 2, 4, 5, 7, 8" }, { stdin: "2026-11-03,Groceries,23.45\n2026-11-03,Travel,4.20\nend", out: "03/11  Groceries       23.45\n03/11  Travel           4.20\nTotal                  27.65" }],
        hidden: [{ stdin: "garbage\nend", out: "Total                   0.00\nSkipped 1 line: 1" }, { stdin: "2026-13-01,Travel,2.00\n2026-12-01,,2.00\n2026-12-01,Travel,0\n2026-12-01,Travel,2.5\nend", out: "01/12  Travel           2.50\nTotal                   2.50\nSkipped 3 lines: 1, 2, 3" }, { stdin: "end", out: "Total                   0.00" }, { stdin: "2026-11-03,Groceries,23.45,extra\n2026-11-03;Travel;4.20\n2026-11-04,Travel,4.20\nend", out: "04/11  Travel           4.20\nTotal                   4.20\nSkipped 2 lines: 1, 2" }],
        rules: [uses(/bool\s+TryReadPayment\s*\(/, "Write bool TryReadPayment(…) with out parameters.", "tryread"), uses(/TryParse/, "Use TryParse, so a bad line never throws.", "tryparse")],
        hints: ["Check the cheapest things first: the number of fields, then the blank category, then the date, then the amount.", "DateTime.TryParseExact(text, \"yyyy-MM-dd\", CultureInfo.InvariantCulture, DateTimeStyles.None, out date) is false for 2026-11-31.", "Keep the bad line numbers in a List<int>; string.Join(\", \", skipped) prints them."],
        answer: u5b },
      { id: "wp-u5-statement-3", title: "By category", tier: "core", minutes: 25, concepts: ["comparison", "dictionary"], requires: ["tryparse", "sorting"],
        statement: ["Total each category. `Groceries` and `groceries` are the same category, shown as it was first spelled.", "After the total (and the skipped line), list the categories from the most spent to the least, ties in alphabetical order, lined up with the total:", { code: { lang: "", src: "By category:\n  Rent                450.00\n  Groceries           101.60" } }, "Print nothing for the categories when there are no payments."],
        starter: next(u5b, "total each category in a dictionary that ignores case, then print them from most to least."),
        examples: [{ stdin: NOV + "\nend", out: "03/11  Groceries       23.45\n03/11  Travel           4.20\n07/11  Rent           450.00\n10/11  groceries       37.00\n14/11  Eating out      18.50\n21/11  Travel          12.80\n28/11  Groceries       41.15\nTotal                 587.10\nBy category:\n  Rent                450.00\n  Groceries           101.60\n  Eating out           18.50\n  Travel               17.00" }, { stdin: NOV_BAD + "\nend", out: "03/11  Groceries       23.45\n07/11  Rent           450.00\n14/11  Eating out      18.50\n28/11  groceries       41.15\nTotal                 533.10\nSkipped 5 lines: 2, 4, 5, 7, 8\nBy category:\n  Rent                450.00\n  Groceries            64.60\n  Eating out           18.50" }],
        hidden: [{ stdin: "end", out: "Total                   0.00" }, { stdin: DEC + "\nend", out: "24/12  Gifts           60.00\n01/12  Rent           450.00\n24/12  FOOD            12.25\n31/12  Food             7.75\n02/12  Gifts           15.00\nTotal                 545.00\nBy category:\n  Rent                450.00\n  Gifts                75.00\n  FOOD                 20.00" }, { stdin: "2026-12-01,b,5\n2026-12-01,a,5\n2026-12-01,B,1\n2026-12-01,c,6\nend", out: "01/12  b                5.00\n01/12  a                5.00\n01/12  B                1.00\n01/12  c                6.00\nTotal                  17.00\nBy category:\n  b                     6.00\n  c                     6.00\n  a                     5.00" }],
        rules: [uses(/StringComparer\.(Ordinal|InvariantCulture|CurrentCulture)IgnoreCase/, "Make the dictionary ignore case with a StringComparer.", "comparer")],
        hints: ["new Dictionary<string, decimal>(StringComparer.OrdinalIgnoreCase) treats Groceries and groceries as one key, and keeps the spelling it saw first.", "byCategory[category] = byCategory.GetValueOrDefault(category) + amount;", "Copy the keys into a List<string> and sort with a comparison: by total, largest first, then by name."],
        answer: u5c },
      { id: "wp-u5-statement-4", title: "The finished statement", tier: "stretch", minutes: 30, concepts: ["stringbuilder", "timespan", "date-format"], requires: ["datetime", "comparison"],
        statement: ["The statement now opens with the dates it covers, counting both ends, though the payments may not be in date order:", { code: { lang: "", src: "Statement 03/11/2026 to 28/11/2026 (26 days)" } }, "You only know those dates at the end, so build the payment rows in a `StringBuilder` and print the header first.", "Then the rows, the total, the skipped line, the categories, and last the biggest payment (the first on a tie) with its day of the week:", { code: { lang: "", src: "Biggest: 450.00 on Saturday 07/11 (Rent)" } }, "With no good payments print `No payments` instead, then the skipped line if any."],
        starter: next(u5c, "a header with the first and last dates (rows kept in a StringBuilder until then) and the biggest payment with its weekday."),
        examples: [{ stdin: NOV + "\nend", out: "Statement 03/11/2026 to 28/11/2026 (26 days)\n03/11  Groceries       23.45\n03/11  Travel           4.20\n07/11  Rent           450.00\n10/11  groceries       37.00\n14/11  Eating out      18.50\n21/11  Travel          12.80\n28/11  Groceries       41.15\nTotal                 587.10\nBy category:\n  Rent                450.00\n  Groceries           101.60\n  Eating out           18.50\n  Travel               17.00\nBiggest: 450.00 on Saturday 07/11 (Rent)" }, { stdin: "end", out: "No payments" }],
        hidden: [{ stdin: NOV_BAD + "\nend", out: "Statement 03/11/2026 to 28/11/2026 (26 days)\n03/11  Groceries       23.45\n07/11  Rent           450.00\n14/11  Eating out      18.50\n28/11  groceries       41.15\nTotal                 533.10\nSkipped 5 lines: 2, 4, 5, 7, 8\nBy category:\n  Rent                450.00\n  Groceries            64.60\n  Eating out           18.50\nBiggest: 450.00 on Saturday 07/11 (Rent)" }, { stdin: DEC + "\nend", out: "Statement 01/12/2026 to 31/12/2026 (31 days)\n24/12  Gifts           60.00\n01/12  Rent           450.00\n24/12  FOOD            12.25\n31/12  Food             7.75\n02/12  Gifts           15.00\nTotal                 545.00\nBy category:\n  Rent                450.00\n  Gifts                75.00\n  FOOD                 20.00\nBiggest: 450.00 on Tuesday 01/12 (Rent)" }, { stdin: "bad\n2026-02-30,Rent,5\nend", out: "No payments\nSkipped 2 lines: 1, 2" }, { stdin: "2028-02-28,Rent,700\n2028-03-01,Rent,700\nend", out: "Statement 28/02/2028 to 01/03/2028 (3 days)\n28/02  Rent           700.00\n01/03  Rent           700.00\nTotal                1400.00\nBy category:\n  Rent               1400.00\nBiggest: 700.00 on Monday 28/02 (Rent)" }],
        rules: [uses(/StringBuilder/, "Keep the rows in a StringBuilder until the header is known.", "stringbuilder")],
        hints: ["Track first and last as you go: start first at DateTime.MaxValue and last at DateTime.MinValue.", "(last - first) is a TimeSpan; its .Days plus 1 counts both ends.", "date.DayOfWeek prints as Saturday; rows.AppendLine(…) in the loop, Console.Write(rows.ToString()) after the header."],
        answer: u5d }
    ] };

  /* ================================================================
     Unit 6 · the arcade high scores: files, exceptions, binary
     ================================================================ */
  var u6sort = [
    'void SortScores() => scores.Sort((a, b) => a.score != b.score ? b.score.CompareTo(a.score) : string.CompareOrdinal(a.name, b.name));'];
  var u6table = [
    'void PrintTable()',
    '{',
    '    if (scores.Count == 0)',
    '    {',
    '        Console.WriteLine("No scores yet");',
    '        return;',
    '    }',
    '    SortScores();',
    '    for (int i = 0; i < scores.Count && i < 5; i++) Console.WriteLine($"{i + 1}. {scores[i].name} {scores[i].score,6}");',
    '}'];
  var u6load = [
    'var scores = new List<(string name, int score)>();',
    'if (File.Exists("scores.txt"))',
    '{',
    '    int number = 0;',
    '    foreach (string line in File.ReadLines("scores.txt"))',
    '    {',
    '        number++;',
    '        if (line.Trim() == "") continue;',
    '        string[] p = line.Trim().Split(\' \');',
    '        if (p.Length != 2)',
    '        {',
    '            Console.WriteLine($"Line {number} skipped: expected NAME SCORE");',
    '            continue;',
    '        }',
    '        try',
    '        {',
    '            scores.Add((p[0], int.Parse(p[1])));',
    '        }',
    '        catch (FormatException)',
    '        {',
    '            Console.WriteLine($"Line {number} skipped: score is not a number");',
    '        }',
    '        catch (OverflowException)',
    '        {',
    '            Console.WriteLine($"Line {number} skipped: score is too big");',
    '        }',
    '    }',
    '}'];
  var u6entries = [
    'string entry = Console.ReadLine();',
    'while (entry != "end")',
    '{',
    '    try',
    '    {',
    '        var e = ParseEntry(entry);',
    '        scores.Add(e);',
    '        Console.WriteLine($"Added {e.name} {e.score}");',
    '    }',
    '    catch (ArgumentException ex)',
    '    {',
    '        Console.WriteLine($"Rejected \\"{entry}\\": {ex.Message}");',
    '    }',
    '    entry = Console.ReadLine();',
    '}',
    'Save();'];
  var u6parse = [
    '(string name, int score) ParseEntry(string text)',
    '{',
    '    string[] p = text.Trim().Split(\' \');',
    '    if (p.Length != 2) throw new ArgumentException("expected NAME SCORE");',
    '    if (!IsName(p[0])) throw new ArgumentException("name must be 3 capital letters");',
    '    if (!int.TryParse(p[1], out int score) || score < 0 || score > 999999) throw new ArgumentException("score must be a whole number from 0 to 999999");',
    '    return (p[0], score);',
    '}',
    'bool IsName(string s)',
    '{',
    '    if (s.Length != 3) return false;',
    '    foreach (char c in s) if (c < \'A\' || c > \'Z\') return false;',
    '    return true;',
    '}',
    'void Save()',
    '{',
    '    SortScores();',
    '    while (scores.Count > 10) scores.RemoveAt(scores.Count - 1);',
    '    using (var writer = new StreamWriter("scores.txt"))',
    '    {',
    '        foreach (var (name, score) in scores) writer.WriteLine($"{name} {score}");',
    '    }',
    '    Console.WriteLine($"Saved {scores.Count} {(scores.Count == 1 ? "score" : "scores")}");',
    '}'];
  var u6a = src.apply(null, [
    'var scores = new List<(string name, int score)>();',
    'if (File.Exists("scores.txt"))',
    '{',
    '    foreach (string line in File.ReadLines("scores.txt"))',
    '    {',
    '        string[] p = line.Split(\' \');',
    '        scores.Add((p[0], int.Parse(p[1])));',
    '    }',
    '}',
    'PrintTable();',
    ''].concat(u6table, u6sort));
  var u6b = src.apply(null, u6load.concat(['PrintTable();', ''], u6table, u6sort));
  var u6c = src.apply(null, u6load.concat(u6entries, ['PrintTable();', ''], u6table, u6sort, u6parse));
  var u6d = src.apply(null, u6load.concat(u6entries, [
    'SaveBinary();',
    'scores = LoadBinary();',
    'Console.WriteLine($"scores.bin: {new FileInfo("scores.bin").Length} bytes");',
    'PrintTable();',
    ''], u6table, u6sort, u6parse, [
    'void SaveBinary()',
    '{',
    '    using (var writer = new BinaryWriter(File.Create("scores.bin")))',
    '    {',
    '        writer.Write(scores.Count);',
    '        foreach (var (name, score) in scores)',
    '        {',
    '            writer.Write(name);',
    '            writer.Write(score);',
    '        }',
    '    }',
    '}',
    'List<(string name, int score)> LoadBinary()',
    '{',
    '    var back = new List<(string name, int score)>();',
    '    using (var reader = new BinaryReader(File.OpenRead("scores.bin")))',
    '    {',
    '        int n = reader.ReadInt32();',
    '        for (int i = 0; i < n; i++) back.Add((reader.ReadString(), reader.ReadInt32()));',
    '    }',
    '    return back;',
    '}']));
  var SC = { "scores.txt": "ADA 9200\nKAI 4100\nLIN 8800\nBOB 4100\nZED 150\nMAX 7600\nEVE 6100\n" };
  var SC_BAD = { "scores.txt": "ADA 9200\nKAI 4100\nLIN eight\n\nBOB 4100 extra\nZED 150\nMAX 99999999999\nEVE 6100\n" };
  var SC9 = { "scores.txt": "AAA 900\nBBB 800\nCCC 700\nDDD 600\nEEE 500\nFFF 400\nGGG 300\nHHH 200\nIII 100\n" };
  W["wp-u6-high-scores"] = { unit: "U6", lesson: "6.10", title: "The arcade high scores", hours: "1–2 hours",
    brief: [
      "The arcade cabinet in the corner keeps its high-score table in a text file, `scores.txt`, one `NAME SCORE` a line. Somebody edited it by hand, the power went off once mid-save, and now the cabinet crashes at start-up. You are going to write the program that reads, repairs and saves the table.",
      "It loads the file and shows the top five, survives the damaged lines instead of crashing, takes new scores and refuses bad ones with exceptions of its own, saves the best ten back with a writer that is always closed, and keeps a compact binary copy that it reads back to prove it. That is unit 6 from first lesson to last."
    ],
    skills: ["read-file", "exceptions", "try-catch", "throw-own", "write-file", "using-dispose", "validate-data", "binary-io", "bytes"],
    reward: { xp: 110, gold: 14, hp: 0 },
    reflect: ["Which damaged line would have crashed your step 1 program, and what exception would it have thrown?", "When is it right to throw your own exception instead of returning false, as TryParse does?", "Why is the binary copy smaller than the text file, and what would you lose by keeping only the binary one?"],
    steps: [
      { id: "wp-u6-high-scores-1", title: "Load the table", tier: "warm-up", minutes: 20, concepts: ["read-file"], requires: ["list", "tuple", "sorting"],
        statement: ["`scores.txt` holds one `NAME SCORE` a line (in this step every line is good).", "Print the top five, highest first, ties in alphabetical order by name, the score right-aligned in 6:", { code: { lang: "", src: "1. ADA   9200\n2. LIN   8800\n3. MAX   7600\n4. EVE   6100\n5. BOB   4100" } }, "If the file is missing or has no scores, print `No scores yet`."],
        starter: "var scores = new List<(string name, int score)>();\n\n// If scores.txt exists, read each line into the list. Then print the table from a method.\n",
        fs: SC,
        examples: [{ stdin: "", out: "1. ADA   9200\n2. LIN   8800\n3. MAX   7600\n4. EVE   6100\n5. BOB   4100" }, { stdin: "", fs: {}, out: "No scores yet" }],
        hidden: [{ stdin: "", fs: { "scores.txt": "ZOE 10\nAMY 10\nJIN 5\n" }, out: "1. AMY     10\n2. ZOE     10\n3. JIN      5" }, { stdin: "", fs: { "scores.txt": "" }, out: "No scores yet" }, { stdin: "", fs: { "scores.txt": "LEO 999999\nMIA 0\nNED 12\nOLA 12345\nPIA 12\nQUE 7\n" }, out: "1. LEO 999999\n2. OLA  12345\n3. NED     12\n4. PIA     12\n5. QUE      7" }],
        rules: [uses(/File\.Exists/, "Check File.Exists before reading.", "exists")],
        hints: ["File.ReadLines(\"scores.txt\") gives the lines one at a time; Split(' ') each into the name and the score.", "Sort with a comparison: by score, largest first, and by name when the scores tie (string.CompareOrdinal).", "Stop at five or at the end of the list, whichever comes first: i < scores.Count && i < 5."],
        answer: u6a },
      { id: "wp-u6-high-scores-2", title: "Survive a damaged file", tier: "core", minutes: 25, concepts: ["try-catch", "exceptions"], requires: ["read-file"],
        statement: ["The real file is damaged. Ignore blank lines. Report any other bad line, numbering lines from 1, then carry on:", { ul: ["not exactly two parts: `Line 5 skipped: expected NAME SCORE`", "a score that is not a whole number: `Line 3 skipped: score is not a number`", "a score too big for an int: `Line 7 skipped: score is too big`"] }, "Catch the exceptions int.Parse throws (FormatException and OverflowException); do not use TryParse here. Then print the table as before."],
        starter: next(u6a, "number the lines, skip blank ones, and catch what int.Parse throws for a bad score."),
        fs: SC_BAD,
        examples: [{ stdin: "", out: "Line 3 skipped: score is not a number\nLine 5 skipped: expected NAME SCORE\nLine 7 skipped: score is too big\n1. ADA   9200\n2. EVE   6100\n3. KAI   4100\n4. ZED    150" }, { stdin: "", fs: SC, out: "1. ADA   9200\n2. LIN   8800\n3. MAX   7600\n4. EVE   6100\n5. BOB   4100" }],
        hidden: [{ stdin: "", fs: {}, out: "No scores yet" }, { stdin: "", fs: { "scores.txt": "x\nYOU 1.5\n\n" }, out: "Line 1 skipped: expected NAME SCORE\nLine 2 skipped: score is not a number\nNo scores yet" }, { stdin: "", fs: { "scores.txt": "ANN -5\nBEA 2147483648\nCAT 2147483647\n" }, out: "Line 2 skipped: score is too big\n1. CAT 2147483647\n2. ANN     -5" }],
        rules: [uses(/catch\s*\(\s*FormatException/, "Catch FormatException from int.Parse.", "format"), uses(/catch\s*\(\s*OverflowException/, "Catch OverflowException too.", "overflow")],
        hints: ["Keep a line number that goes up for every line, blank or not.", "Put only the int.Parse (and the Add) inside try; the catch prints the message and the loop carries on.", "Two catch blocks under one try: catch (FormatException) { … } catch (OverflowException) { … }."],
        answer: u6b },
      { id: "wp-u6-high-scores-3", title: "New scores, checked and saved", tier: "core", minutes: 30, concepts: ["throw-own", "write-file", "using-dispose"], requires: ["try-catch", "validate-data"],
        statement: ["After loading, read new entries from the input, one `NAME SCORE` a line, until `end`.", "Write `(string name, int score) ParseEntry(string text)` that THROWS an `ArgumentException` with one of these messages:", { ul: ["`expected NAME SCORE` (not two parts)", "`name must be 3 capital letters` (exactly three of A–Z)", "`score must be a whole number from 0 to 999999`"] }, "Print `Added KAI 9900`, or `Rejected \"jo 50\": name must be 3 capital letters` from the catch.", "Then keep the best ten, write them back to `scores.txt` (one `NAME SCORE` a line, best first) with a `StreamWriter` inside `using`, print `Saved 9 scores` (`1 score` for one), and print the table once, at the end."],
        starter: next(u6b, "read entries until end, check each with a ParseEntry that throws ArgumentException, save the best ten, then print the table."),
        fs: SC,
        examples: [{ stdin: "KAI 9900\njo 50\nend", out: "Added KAI 9900\nRejected \"jo 50\": name must be 3 capital letters\nSaved 8 scores\n1. KAI   9900\n2. ADA   9200\n3. LIN   8800\n4. MAX   7600\n5. EVE   6100" }, { stdin: "end", fs: {}, out: "Saved 0 scores\nNo scores yet" }],
        hidden: [{ stdin: "KAI 9900\njo 50\nSAM\nTOM 1000000\nRYU 8800\nADA abc\nend", out: "Added KAI 9900\nRejected \"jo 50\": name must be 3 capital letters\nRejected \"SAM\": expected NAME SCORE\nRejected \"TOM 1000000\": score must be a whole number from 0 to 999999\nAdded RYU 8800\nRejected \"ADA abc\": score must be a whole number from 0 to 999999\nSaved 9 scores\n1. KAI   9900\n2. ADA   9200\n3. LIN   8800\n4. RYU   8800\n5. MAX   7600" }, { stdin: "AYA 300\nend", fs: {}, out: "Added AYA 300\nSaved 1 score\n1. AYA    300" }, { stdin: "JJJ 950\nKKK 50\nLLL 450\nend", fs: SC9, out: "Added JJJ 950\nAdded KKK 50\nAdded LLL 450\nSaved 10 scores\n1. JJJ    950\n2. AAA    900\n3. BBB    800\n4. CCC    700\n5. DDD    600" }, { stdin: "ABCD 10\nAB1 10\nZED -1\nZED 0\nend", fs: SC_BAD, out: "Line 3 skipped: score is not a number\nLine 5 skipped: expected NAME SCORE\nLine 7 skipped: score is too big\nRejected \"ABCD 10\": name must be 3 capital letters\nRejected \"AB1 10\": name must be 3 capital letters\nRejected \"ZED -1\": score must be a whole number from 0 to 999999\nAdded ZED 0\nSaved 5 scores\n1. ADA   9200\n2. EVE   6100\n3. KAI   4100\n4. ZED    150\n5. ZED      0" }],
        rules: [uses(/throw\s+new\s+ArgumentException\s*\(/, "Throw an ArgumentException from ParseEntry.", "throw"), uses(/using\s*\(\s*var\s+\w+\s*=\s*new\s+StreamWriter|using\s+var\s+\w+\s*=\s*new\s+StreamWriter/, "Write the file with a StreamWriter inside using.", "using")],
        hints: ["ParseEntry is guard clauses that throw: if (p.Length != 2) throw new ArgumentException(\"expected NAME SCORE\");", "The loop calls it inside try; catch (ArgumentException ex) prints ex.Message.", "Sort, then while (scores.Count > 10) scores.RemoveAt(scores.Count - 1); using (var writer = new StreamWriter(\"scores.txt\")) { … writer.WriteLine(…) … }."],
        answer: u6c },
      { id: "wp-u6-high-scores-4", title: "A compact copy", tier: "stretch", minutes: 25, concepts: ["binary-io", "bytes"], requires: ["write-file", "using-dispose"],
        statement: ["After saving the text file, also write `scores.bin` with a `BinaryWriter`: the number of scores as an int, then each name (Write(string)) and score (Write(int)).", "Then read it back with a `BinaryReader` into a fresh list, print its size and print the table FROM THE COPY READ BACK:", { code: { lang: "", src: "Saved 8 scores\nscores.bin: 68 bytes\n1. KAI   9900\n…" } }],
        starter: next(u6c, "write scores.bin with a BinaryWriter, read it back with a BinaryReader, print its size and the table from what was read."),
        fs: SC,
        examples: [{ stdin: "KAI 9900\njo 50\nend", out: "Added KAI 9900\nRejected \"jo 50\": name must be 3 capital letters\nSaved 8 scores\nscores.bin: 68 bytes\n1. KAI   9900\n2. ADA   9200\n3. LIN   8800\n4. MAX   7600\n5. EVE   6100" }, { stdin: "end", fs: {}, out: "Saved 0 scores\nscores.bin: 4 bytes\nNo scores yet" }],
        hidden: [{ stdin: "AYA 300\nend", fs: {}, out: "Added AYA 300\nSaved 1 score\nscores.bin: 12 bytes\n1. AYA    300" }, { stdin: "JJJ 950\nKKK 50\nLLL 450\nend", fs: SC9, out: "Added JJJ 950\nAdded KKK 50\nAdded LLL 450\nSaved 10 scores\nscores.bin: 84 bytes\n1. JJJ    950\n2. AAA    900\n3. BBB    800\n4. CCC    700\n5. DDD    600" }, { stdin: "ABCD 10\nZED 0\nend", fs: SC_BAD, out: "Line 3 skipped: score is not a number\nLine 5 skipped: expected NAME SCORE\nLine 7 skipped: score is too big\nRejected \"ABCD 10\": name must be 3 capital letters\nAdded ZED 0\nSaved 5 scores\nscores.bin: 44 bytes\n1. ADA   9200\n2. EVE   6100\n3. KAI   4100\n4. ZED    150\n5. ZED      0" }],
        rules: [uses(/BinaryWriter/, "Write scores.bin with a BinaryWriter.", "writer"), uses(/BinaryReader/, "Read it back with a BinaryReader.", "reader")],
        hints: ["using (var writer = new BinaryWriter(File.Create(\"scores.bin\"))) { writer.Write(scores.Count); … }", "Read in the same order you wrote: ReadInt32 for the count, then ReadString and ReadInt32 for each score.", "new FileInfo(\"scores.bin\").Length is its size: 4 bytes for the count, then 1 + 3 + 4 for each three-letter name and score."],
        answer: u6d }
    ] };

  /* ================================================================
     Bridge B · the release helper: a commit log read, sorted and
     turned into release notes and the next version (in the app)
     ================================================================ */
  var ubread = [
    'var commits = new List<string>();',
    'string line;',
    'while ((line = Console.ReadLine()) != null)',
    '{',
    '    if (line.Trim() != "") commits.Add(line.Trim());',
    '}',
    'if (commits.Count == 0)',
    '{',
    '    Console.WriteLine("No commits");',
    '    return;',
    '}',
    'Console.WriteLine(commits.Count == 1 ? "1 commit" : $"{commits.Count} commits");',
    'Console.WriteLine($"Newest: {commits[0]}");',
    'Console.WriteLine($"Oldest: {commits[commits.Count - 1]}");'];
  var ubtypes = [
    '',
    'var types = new Dictionary<string, int>();',
    'foreach (string c in commits)',
    '{',
    '    var (type, scope, breaking, subject) = Parse(c);',
    '    types[type] = types.GetValueOrDefault(type) + 1;',
    '}',
    'var names = new List<string>(types.Keys);',
    'names.Sort((a, b) => types[a] != types[b] ? types[b].CompareTo(types[a]) : string.CompareOrdinal(a, b));',
    'Console.WriteLine("By type:");',
    'foreach (string n in names) Console.WriteLine($"  {n} {types[n]}");'];
  var ubparse = [
    '(string type, string scope, bool breaking, string subject) Parse(string commit)',
    '{',
    '    int space = commit.IndexOf(\' \');',
    '    string message = space < 0 ? "" : commit.Substring(space + 1);',
    '    Match m = Regex.Match(message, @"^(?<type>[a-z]+)(\\((?<scope>[^)]*)\\))?(?<bang>!)?: (?<subject>.+)$");',
    '    if (!m.Success) return ("other", "", false, message);',
    '    return (m.Groups["type"].Value, m.Groups["scope"].Value, m.Groups["bang"].Success, m.Groups["subject"].Value);',
    '}'];
  var ubnotes = [
    '',
    'var breakingItems = new List<string>();',
    'var features = new List<string>();',
    'var fixes = new List<string>();',
    'foreach (string c in commits)',
    '{',
    '    var (type, scope, breaking, subject) = Parse(c);',
    '    string item = scope == "" ? $"- {subject}" : $"- {subject} ({scope})";',
    '    if (breaking) breakingItems.Add(item);',
    '    else if (type == "feat") features.Add(item);',
    '    else if (type == "fix") fixes.Add(item);',
    '}',
    'var notes = new StringBuilder();',
    'Section(notes, "Breaking", breakingItems);',
    'Section(notes, "Features", features);',
    'Section(notes, "Fixes", fixes);',
    'if (notes.Length == 0) Console.WriteLine("Nothing to release");',
    'else Console.Write(notes.ToString());'];
  var ubsection = [
    'void Section(StringBuilder sb, string title, List<string> items)',
    '{',
    '    if (items.Count == 0) return;',
    '    sb.AppendLine($"## {title}");',
    '    foreach (string item in items) sb.AppendLine(item);',
    '}'];
  var uba = src.apply(null, ubread);
  var ubb = src.apply(null, ['using System.Text.RegularExpressions;', ''].concat(ubread, ubtypes, [''], ubparse));
  var ubc = src.apply(null, ['using System.Text;', 'using System.Text.RegularExpressions;', ''].concat(ubread, ubtypes, ubnotes, [''], ubparse, ubsection));
  var ubd = src.apply(null, ['using System.Text;', 'using System.Text.RegularExpressions;', '',
    'string version = Console.ReadLine();',
    'if (!TryVersion(version, out int major, out int minor, out int patch))',
    '{',
    '    Console.WriteLine($"Bad version: {version}");',
    '    return;',
    '}'].concat(ubread, ubtypes, ubnotes, [
    'if (breakingItems.Count > 0) Console.WriteLine($"Next version: {major + 1}.0.0 (breaking)");',
    'else if (features.Count > 0) Console.WriteLine($"Next version: {major}.{minor + 1}.0 (features)");',
    'else if (fixes.Count > 0) Console.WriteLine($"Next version: {major}.{minor}.{patch + 1} (fixes)");',
    'else Console.WriteLine("No release needed");',
    ''], ubparse, ubsection, [
    'bool TryVersion(string text, out int major, out int minor, out int patch)',
    '{',
    '    major = 0;',
    '    minor = 0;',
    '    patch = 0;',
    '    if (text == null) return false;',
    '    string[] p = text.Split(\'.\');',
    '    if (p.Length != 3) return false;',
    '    if (!int.TryParse(p[0], out major) || !int.TryParse(p[1], out minor) || !int.TryParse(p[2], out patch)) return false;',
    '    return major >= 0 && minor >= 0 && patch >= 0;',
    '}']));
  var GL = "9f8e7d6 feat(code)!: store drafts per device\na1b2c3d fix(sync): keep the newest copy on a tie\n4e5f6a7 docs: explain the release steps\nb8c9d0e feat(code): weekend projects page\nc1d2e3f chore: bump the service worker\nd4e5f6a fix: a typo on the desk\ne7f8a9b Merge branch 'main' into code/weekend\nf0a1b2c feat(ui): a quieter toast";
  var GL_FIX = "0aa11bb fix(files): open a PDF twice\n\n2cc33dd test: cover the viewer\n4ee55ff fix: the share sheet on iPad";
  var GL_QUIET = "1a2b3c4 docs: README\n5d6e7f8 chore(deps): update jsdom\n9a8b7c6 Feat: shouting is not a type\n5f4e3d2 fix:no space after the colon";
  var GL_ONE = "7c0ffee feat(): an empty scope";
  W["wp-ub-release-helper"] = { unit: "B", lesson: "B.8", title: "The release helper", hours: "1–2 hours",
    brief: [
      "Your projects now live in Git and go to GitHub. Before each release somebody has to read the commit log, work out what changed and pick the next version number. You are going to write the small tool that does it for you, here in the app, from the text that `git log --oneline` prints.",
      "It counts the commits, sorts them by their Conventional Commit type (`feat`, `fix`, `docs` …), writes release notes you could paste into a GitHub release, and picks the next Semantic Version, the scheme NuGet packages use: a breaking change bumps the major number, a feature the minor, a fix the patch. It runs on everything from units 1 to 6, aimed at the tools of Bridge B."
    ],
    skills: ["git", "github", "nuget", "input-loop", "dictionary", "tuple", "regex-groups", "stringbuilder", "tryparse"],
    reward: { xp: 100, gold: 12, hp: 0 },
    reflect: ["Run `git log --oneline` on one of your own repositories: would your messages sort well? What would you change about how you write them?", "Which commits did the regular expression put under `other`, and was it right to?", "What would you add before trusting this tool with a real release?"],
    steps: [
      { id: "wp-ub-release-helper-1", title: "Count the commits", tier: "warm-up", minutes: 15, concepts: ["git"], requires: ["input-loop", "list"],
        statement: ["The input is what `git log --oneline` prints: newest first, one commit a line, a short hash, a space and the message. Read until the input ends (`Console.ReadLine()` returns `null`), ignoring blank lines.", "Print the number of commits and the newest and oldest lines:", { code: { lang: "", src: "8 commits\nNewest: 9f8e7d6 feat(code)!: store drafts per device\nOldest: f0a1b2c feat(ui): a quieter toast" } }, "For one commit print `1 commit`; for none, only `No commits`."],
        starter: "var commits = new List<string>();\nstring line;\n\n// Read until ReadLine returns null, keeping the non-blank lines.\n",
        examples: [{ stdin: GL, out: "8 commits\nNewest: 9f8e7d6 feat(code)!: store drafts per device\nOldest: f0a1b2c feat(ui): a quieter toast" }, { stdin: "", out: "No commits" }],
        hidden: [{ stdin: GL_ONE, out: "1 commit\nNewest: 7c0ffee feat(): an empty scope\nOldest: 7c0ffee feat(): an empty scope" }, { stdin: GL_FIX, out: "3 commits\nNewest: 0aa11bb fix(files): open a PDF twice\nOldest: 4ee55ff fix: the share sheet on iPad" }, { stdin: "\n\n", out: "No commits" }],
        hints: ["while ((line = Console.ReadLine()) != null) { … } reads to the end: the assignment happens, then its value is compared with null.", "Keep a line only when line.Trim() != \"\".", "The log is newest first, so the newest is commits[0] and the oldest commits[commits.Count - 1]."],
        answer: uba },
      { id: "wp-ub-release-helper-2", title: "Sort them by type", tier: "core", minutes: 25, concepts: ["git", "regex-groups"], requires: ["dictionary", "tuple"],
        statement: ["A Conventional Commit message is `type(scope)!: subject`, where the scope and the `!` (a breaking change) are optional and the type is lower-case letters. Anything else is type `other`.", "Write `(string type, string scope, bool breaking, string subject) Parse(string commit)` using a regular expression with named groups. Then, after the newest and oldest lines, count the types, most first, ties in alphabetical order:", { code: { lang: "", src: "By type:\n  feat 3\n  fix 2\n  chore 1\n  docs 1\n  other 1" } }],
        starter: next(uba, "parse each message with a Regex (named groups type, scope, bang, subject) and count the types."),
        examples: [{ stdin: GL, out: "8 commits\nNewest: 9f8e7d6 feat(code)!: store drafts per device\nOldest: f0a1b2c feat(ui): a quieter toast\nBy type:\n  feat 3\n  fix 2\n  chore 1\n  docs 1\n  other 1" }, { stdin: GL_FIX, out: "3 commits\nNewest: 0aa11bb fix(files): open a PDF twice\nOldest: 4ee55ff fix: the share sheet on iPad\nBy type:\n  fix 2\n  test 1" }],
        hidden: [{ stdin: "", out: "No commits" }, { stdin: GL_QUIET, out: "4 commits\nNewest: 1a2b3c4 docs: README\nOldest: 5f4e3d2 fix:no space after the colon\nBy type:\n  other 2\n  chore 1\n  docs 1" }, { stdin: GL_ONE, out: "1 commit\nNewest: 7c0ffee feat(): an empty scope\nOldest: 7c0ffee feat(): an empty scope\nBy type:\n  feat 1" }],
        rules: [uses(/Regex\.Match|new\s+Regex/, "Match each message with a regular expression.", "regex"), uses(/\(\?<\w+>/, "Use named groups in the pattern.", "groups")],
        hints: ["The message is everything after the first space: commit.Substring(commit.IndexOf(' ') + 1).", "@\"^(?<type>[a-z]+)(\\((?<scope>[^)]*)\\))?(?<bang>!)?: (?<subject>.+)$\" — the scope and the bang are optional groups.", "m.Groups[\"bang\"].Success says whether the ! was there; an optional group that did not match has Value \"\"."],
        answer: ubb },
      { id: "wp-ub-release-helper-3", title: "Write the release notes", tier: "core", minutes: 25, concepts: ["github"], requires: ["stringbuilder", "regex-groups"],
        statement: ["After the types, print notes you could paste into a GitHub release, built in a `StringBuilder`:", { code: { lang: "", src: "## Breaking\n- store drafts per device (code)\n## Features\n- weekend projects page (code)\n- a quieter toast (ui)\n## Fixes\n- keep the newest copy on a tie (sync)\n- a typo on the desk" } }, "A breaking commit goes under Breaking only; other `feat`s under Features and `fix`es under Fixes, in log order; every other type is left out. Show the scope in brackets when there is one, and leave out a section with nothing in it. With nothing at all print `Nothing to release`."],
        starter: next(ubb, "sort the commits into Breaking, Features and Fixes and build the notes in a StringBuilder."),
        examples: [{ stdin: GL, out: "8 commits\nNewest: 9f8e7d6 feat(code)!: store drafts per device\nOldest: f0a1b2c feat(ui): a quieter toast\nBy type:\n  feat 3\n  fix 2\n  chore 1\n  docs 1\n  other 1\n## Breaking\n- store drafts per device (code)\n## Features\n- weekend projects page (code)\n- a quieter toast (ui)\n## Fixes\n- keep the newest copy on a tie (sync)\n- a typo on the desk" }, { stdin: GL_QUIET, out: "4 commits\nNewest: 1a2b3c4 docs: README\nOldest: 5f4e3d2 fix:no space after the colon\nBy type:\n  other 2\n  chore 1\n  docs 1\nNothing to release" }],
        hidden: [{ stdin: GL_FIX, out: "3 commits\nNewest: 0aa11bb fix(files): open a PDF twice\nOldest: 4ee55ff fix: the share sheet on iPad\nBy type:\n  fix 2\n  test 1\n## Fixes\n- open a PDF twice (files)\n- the share sheet on iPad" }, { stdin: GL_ONE, out: "1 commit\nNewest: 7c0ffee feat(): an empty scope\nOldest: 7c0ffee feat(): an empty scope\nBy type:\n  feat 1\n## Features\n- an empty scope" }, { stdin: "", out: "No commits" }],
        rules: [uses(/StringBuilder/, "Build the notes in a StringBuilder.", "stringbuilder")],
        hints: ["Three lists, filled in one pass over the commits: breaking first, then else if feat, else if fix.", "A small method Section(StringBuilder sb, string title, List<string> items) adds a heading and its items, or nothing when the list is empty.", "notes.Length == 0 after the three sections means there was nothing to release."],
        answer: ubc },
      { id: "wp-ub-release-helper-4", title: "Choose the next version", tier: "stretch", minutes: 25, concepts: ["nuget"], requires: ["tryparse", "out-param"],
        statement: ["The first line of the input is now the current version, `MAJOR.MINOR.PATCH` (each a whole number, 0 or more), as a NuGet package has it; the log follows.", "If it is not a valid version print only `Bad version: 1.4`.", "Otherwise, after the notes, print the next Semantic Version:", { ul: ["any breaking change: `Next version: 2.0.0 (breaking)`", "else any feature: `Next version: 1.5.0 (features)`", "else any fix: `Next version: 1.4.3 (fixes)`", "else `No release needed`"] }, "Write `bool TryVersion(string text, out int major, out int minor, out int patch)`."],
        starter: next(ubc, "read the version first with bool TryVersion(…), then print the next version after the notes."),
        examples: [{ stdin: "1.4.2\n" + GL, out: "8 commits\nNewest: 9f8e7d6 feat(code)!: store drafts per device\nOldest: f0a1b2c feat(ui): a quieter toast\nBy type:\n  feat 3\n  fix 2\n  chore 1\n  docs 1\n  other 1\n## Breaking\n- store drafts per device (code)\n## Features\n- weekend projects page (code)\n- a quieter toast (ui)\n## Fixes\n- keep the newest copy on a tie (sync)\n- a typo on the desk\nNext version: 2.0.0 (breaking)" }, { stdin: "1.4", out: "Bad version: 1.4" }],
        hidden: [{ stdin: "0.9.12\n" + GL_FIX, out: "3 commits\nNewest: 0aa11bb fix(files): open a PDF twice\nOldest: 4ee55ff fix: the share sheet on iPad\nBy type:\n  fix 2\n  test 1\n## Fixes\n- open a PDF twice (files)\n- the share sheet on iPad\nNext version: 0.9.13 (fixes)" }, { stdin: "2.0.0\n" + GL_QUIET, out: "4 commits\nNewest: 1a2b3c4 docs: README\nOldest: 5f4e3d2 fix:no space after the colon\nBy type:\n  other 2\n  chore 1\n  docs 1\nNothing to release\nNo release needed" }, { stdin: "v1.0.0\n" + GL, out: "Bad version: v1.0.0" }, { stdin: "1.2.3\n" + GL_ONE, out: "1 commit\nNewest: 7c0ffee feat(): an empty scope\nOldest: 7c0ffee feat(): an empty scope\nBy type:\n  feat 1\n## Features\n- an empty scope\nNext version: 1.3.0 (features)" }, { stdin: "3.1.-1\n" + GL_ONE, out: "Bad version: 3.1.-1" }, { stdin: "1.0.0", out: "No commits" }],
        rules: [uses(/bool\s+TryVersion\s*\(/, "Write bool TryVersion(string text, out int major, out int minor, out int patch).", "tryversion")],
        hints: ["Split the version on '.': exactly three parts, each passing int.TryParse and not below 0.", "Set all three out parameters to 0 at the top so every return path has them set.", "Bump from the largest change down: a breaking change resets minor and patch to 0, a feature resets patch."],
        answer: ubd }
    ] };

  K.add({ weekend: W });
})();

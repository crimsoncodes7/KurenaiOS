/* Kurenai OS — data/content/code-weekend-a.js
   Code · mid-unit Weekend projects, units 1–3 (12 December 2026).
   Registered through KOS_CODE.add({ weekend: … }) (js/data/code.js); loads
   with content-code and never in the boot index.

   The same shape as code-weekend.js (whose seven projects are the
   end-of-unit ones): a brief, three or four staged steps that build ONE
   small program (step n's starter is step n−1's model answer with a note
   of what comes next), hints on every step and a reflection. A project
   opens on its SKILLS (KOS.code.weekendView): once its lesson and every
   skill its steps use come from covered lessons — mid-unit, not only at a
   unit's end. Every answer agrees with .NET byte for byte
   (tools/cs_diff.mjs). */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  /* a C# program, one line per argument */
  function src() { return [].slice.call(arguments).join("\n"); }
  /* the next step's starter: the last answer and a note of what to add */
  function next(prev, note) { return prev + "\n\n// Next: " + note + "\n"; }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(s); }, msg: msg }; }
  var W = {};
  /* the cases' inputs, one line per value */
  function lines() { return [].slice.call(arguments).join("\n"); }

  /* ================================================================
     Unit 1 (lesson 1.4) · the bake sale tin: const, whole pence, / and %
     Input reading comes from lesson 1.6, so the starter supplies it.
     ================================================================ */
  var bakeHead = [
    'const int CupcakePrice = 75;',
    'const int BrowniePrice = 120;',
    'const int FlapjackPrice = 90;',
    '',
    '// The input: how many of each were sold. The starter gave you these',
    '// three lines; lesson 1.6 explains them.',
    'int cupcakes = int.Parse(Console.ReadLine());',
    'int brownies = int.Parse(Console.ReadLine());',
    'int flapjacks = int.Parse(Console.ReadLine());',
    ''];
  var u1a = src.apply(null, bakeHead.concat([
    'int cupcakePence = cupcakes * CupcakePrice;',
    'int browniePence = brownies * BrowniePrice;',
    'int flapjackPence = flapjacks * FlapjackPrice;',
    'int total = cupcakePence + browniePence + flapjackPence;',
    '',
    'Console.WriteLine("Cupcakes: " + cupcakes + " x " + CupcakePrice + "p = " + cupcakePence + "p");',
    'Console.WriteLine("Brownies: " + brownies + " x " + BrowniePrice + "p = " + browniePence + "p");',
    'Console.WriteLine("Flapjacks: " + flapjacks + " x " + FlapjackPrice + "p = " + flapjackPence + "p");',
    'Console.WriteLine("Takings: " + total + "p");']));
  var u1b = src(u1a,
    'Console.WriteLine("That is £" + total / 100 + " and " + total % 100 + "p");');
  var u1c = src(u1b,
    '',
    'const int Causes = 3;',
    'int costs = int.Parse(Console.ReadLine());',
    'int profit = total - costs;',
    'int share = profit / Causes;',
    'int spare = profit % Causes;',
    'Console.WriteLine("Ingredients: " + costs + "p");',
    'Console.WriteLine("Profit: " + profit + "p");',
    'Console.WriteLine("Each of " + Causes + " causes gets £" + share / 100 + " and " + share % 100 + "p");',
    'Console.WriteLine("Left in the tin: " + spare + "p");');
  var u1d = src(u1c,
    '',
    'int rest = profit;',
    'int coins = rest / 200;',
    'rest %= 200;',
    'Console.WriteLine("£2 coins: " + coins);',
    'coins = rest / 100;',
    'rest %= 100;',
    'Console.WriteLine("£1 coins: " + coins);',
    'coins = rest / 50;',
    'rest %= 50;',
    'Console.WriteLine("50p coins: " + coins);',
    'coins = rest / 20;',
    'rest %= 20;',
    'Console.WriteLine("20p coins: " + coins);',
    'coins = rest / 10;',
    'rest %= 10;',
    'Console.WriteLine("10p coins: " + coins);',
    'coins = rest / 5;',
    'rest %= 5;',
    'Console.WriteLine("5p coins: " + coins);',
    'coins = rest / 2;',
    'rest %= 2;',
    'Console.WriteLine("2p coins: " + coins);',
    'Console.WriteLine("1p coins: " + rest);');
  /* the expected output for c cupcakes, b brownies, f flapjacks and the
     ingredients' cost, up to step n */
  function bake(c, b, f, costs, n) {
    var t = c * 75 + b * 120 + f * 90, out = [
      "Cupcakes: " + c + " x 75p = " + c * 75 + "p",
      "Brownies: " + b + " x 120p = " + b * 120 + "p",
      "Flapjacks: " + f + " x 90p = " + f * 90 + "p",
      "Takings: " + t + "p"];
    if (n >= 2) out.push("That is £" + Math.floor(t / 100) + " and " + t % 100 + "p");
    if (n >= 3) {
      var p = t - costs, s = Math.floor(p / 3);
      out.push("Ingredients: " + costs + "p", "Profit: " + p + "p", "Each of 3 causes gets £" + Math.floor(s / 100) + " and " + s % 100 + "p", "Left in the tin: " + p % 3 + "p");
      if (n >= 4) [[200, "£2"], [100, "£1"], [50, "50p"], [20, "20p"], [10, "10p"], [5, "5p"], [2, "2p"], [1, "1p"]].forEach(function (d) {
        out.push(d[1] + " coins: " + Math.floor(p / d[0])); p %= d[0];
      });
    }
    return out.join("\n");
  }
  function bakeCase(c, b, f, costs, n) { return { stdin: n >= 3 ? lines(c, b, f, costs) : lines(c, b, f), out: bake(c, b, f, costs, n) }; }
  var bakeEx = [[6, 4, 5, 600], [12, 7, 9, 1150]];
  var bakeHid = [[0, 0, 0, 0], [1, 1, 1, 0], [3, 0, 2, 100], [40, 25, 30, 2999], [2, 1, 0, 13]];
  function bakeCases(list, n) { return list.map(function (x) { return bakeCase(x[0], x[1], x[2], x[3], n); }); }
  W["wp-u1-bake-sale"] = { unit: "U1", lesson: "1.4", title: "The bake sale tin", hours: "1–2 hours",
    brief: [
      "The school bake sale sells cupcakes at 75p, brownies at £1.20 and flapjacks at 90p, and someone has to count the tin at the end. You are going to write the program that does the counting: what each kind took, the takings in pounds and pence, the profit shared between three good causes, and how to bag the coins for the bank.",
      "Everything works in whole pence, so there is never a rounding worry: `/` and `%` do all the sharing out. Reading the input is lesson 1.6, so the starter already has those lines for you; the rest comes from lessons 1.1 to 1.4."
    ],
    skills: ["const", "variables", "assign", "int-division", "modulo", "precedence", "compound"],
    reward: { xp: 50, gold: 6, hp: 0 },
    reflect: ["Which step was hardest, and what made it click?", "Why is it easier to work in whole pence than in pounds with a decimal point?", "The coin step repeats the same three lines eight times. What would you like the language to give you so you could write them once?"],
    steps: [
      { id: "wp-u1-bake-sale-1", title: "Count the tin", tier: "warm-up", minutes: 15, concepts: ["const", "variables"], requires: ["writeline", "assign"],
        statement: ["The starter reads three numbers for you: how many cupcakes, brownies and flapjacks were sold.", "Keep the three prices (75p, 120p and 90p) in `const` ints. Print a line for each kind and the takings, in whole pence:", { code: { lang: "", src: "Cupcakes: 6 x 75p = 450p\nBrownies: 4 x 120p = 480p\nFlapjacks: 5 x 90p = 450p\nTakings: 1380p" } }, "Join text and numbers with `+`."],
        starter: src.apply(null, ['// Keep the three prices in const ints here.', ''].concat(bakeHead.slice(4), ['// Work out what each kind took and the takings.', '', '// Print the four lines.', ''])),
        examples: bakeCases(bakeEx, 1),
        hidden: bakeCases(bakeHid, 1),
        rules: [uses(/\bconst\s+int\b/, "Keep the prices in const ints.", "const")],
        hints: ["A const is written once at the top: const int CupcakePrice = 75;", "A line's pence is the count times the price: int cupcakePence = cupcakes * CupcakePrice;", "\"Takings: \" + total + \"p\" joins the text, the number and the p into one string."],
        answer: u1a },
      { id: "wp-u1-bake-sale-2", title: "Pounds and pence", tier: "core", minutes: 15, concepts: ["int-division", "modulo", "precedence"], requires: ["variables"],
        statement: ["After the takings, say the same amount in pounds and pence:", { code: { lang: "", src: "That is £13 and 80p" } }, "1380p is 13 whole pounds (1380 / 100) with 80p over (1380 % 100)."],
        starter: next(u1a, "print the takings as pounds and pence, using / and %."),
        examples: bakeCases(bakeEx, 2),
        hidden: bakeCases(bakeHid, 2),
        rules: [uses(/%\s*100\b/, "Use % 100 to find the pence left over.", "modulo")],
        hints: ["Between two ints, / throws the fraction away: 1380 / 100 is 13.", "% gives what is left over: 1380 % 100 is 80.", "In \"That is £\" + total / 100 + …, the / is worked out before the +, so the sum happens first. Precedence does it for you."],
        answer: u1b },
      { id: "wp-u1-bake-sale-3", title: "Share the profit", tier: "core", minutes: 20, concepts: ["const", "modulo"], requires: ["int-division", "assign"],
        statement: ["A fourth line is what the ingredients cost, in pence (never more than the takings). Read it the same way as the counts.", "The profit is the takings minus the ingredients. It is shared equally between 3 good causes (keep the 3 in a `const`); whole pence only, and what cannot be shared stays in the tin. After the pounds and pence print:", { code: { lang: "", src: "Ingredients: 600p\nProfit: 780p\nEach of 3 causes gets £2 and 60p\nLeft in the tin: 0p" } }],
        starter: next(u1b, "read what the ingredients cost, then share the profit between three causes."),
        examples: bakeCases(bakeEx, 3),
        hidden: bakeCases(bakeHid, 3),
        rules: [uses(/\bconst\s+int\s+\w+\s*=\s*3\b/, "Keep the number of causes in a const int.", "const")],
        hints: ["Copy one of the starter's input lines for the cost: int costs = int.Parse(Console.ReadLine());", "Each cause's share is profit / Causes; what is left over is profit % Causes.", "Print the share the way step 2 printed the takings: share / 100 pounds and share % 100 pence."],
        answer: u1c },
      { id: "wp-u1-bake-sale-4", title: "Bag the coins", tier: "stretch", minutes: 25, concepts: ["compound", "modulo"], requires: ["int-division", "assign"],
        statement: ["The profit goes to the bank in the fewest coins: as many £2 coins as fit, then £1, 50p, 20p, 10p, 5p, 2p and 1p.", "After the tin line print one line for each coin, biggest first:", { code: { lang: "", src: "£2 coins: 3\n£1 coins: 1\n50p coins: 1\n20p coins: 1\n10p coins: 1\n5p coins: 0\n2p coins: 0\n1p coins: 0" } }],
        starter: next(u1c, "bag the profit in the fewest coins, from £2 down to 1p."),
        examples: bakeCases(bakeEx, 4),
        hidden: bakeCases(bakeHid, 4),
        rules: [uses(/%=/, "Use %= to keep what is left after each coin.", "compound")],
        hints: ["Keep the pence still to bag in a variable: int rest = profit;", "For each coin: how many fit is rest / 200; what is left is rest % 200, so write rest %= 200;", "Reuse one variable for the count (coins = rest / 100;) — declare it once, assign it many times. Whatever is left at the end is the 1p coins."],
        answer: u1d }
    ] };

  /* ================================================================
     Unit 1 (lesson 1.6) · the parkrun card: input, parsing, casts, formats
     ================================================================ */
  var u1e = src(
    'string name = Console.ReadLine();',
    'int seconds = int.Parse(Console.ReadLine());',
    'int minutes = seconds / 60;',
    'int secs = seconds % 60;',
    'Console.WriteLine($"{name} finished in {minutes}:{secs:D2}");');
  var u1f = src(u1e,
    '',
    'double km = double.Parse(Console.ReadLine());',
    'int pace = (int)(seconds / km);',
    'Console.WriteLine($"Pace: {pace / 60}:{pace % 60:D2} per km");',
    'double speed = km / (seconds / 3600.0);',
    'Console.WriteLine($"Speed: {speed:F1} km/h");');
  var u1g = src(u1f,
    '',
    'int position = int.Parse(Console.ReadLine());',
    'int finishers = int.Parse(Console.ReadLine());',
    'int ahead = finishers - position;',
    'double percent = (double)ahead / finishers * 100;',
    'Console.WriteLine($"Finish token: P{position:D4}");',
    'Console.WriteLine($"Ahead of {ahead} of {finishers} runners ({percent:F1}%)");');
  var u1h = src(u1g,
    '',
    'const int FasterPerKm = 5;',
    'int target = seconds - (int)(FasterPerKm * km);',
    'int targetPace = (int)(target / km);',
    'Console.WriteLine($"Next week: {target / 60}:{target % 60:D2} ({targetPace / 60}:{targetPace % 60:D2} per km)");');
  function mmss(s) { return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }
  /* the expected card for one runner, up to step n */
  function park(name, s, km, pos, fin, n) {
    var out = [name + " finished in " + mmss(s)];
    if (n >= 2) out.push("Pace: " + mmss(Math.trunc(s / km)) + " per km", "Speed: " + (km / (s / 3600)).toFixed(1) + " km/h");
    if (n >= 3) out.push("Finish token: P" + ("000" + pos).slice(-4), "Ahead of " + (fin - pos) + " of " + fin + " runners (" + ((fin - pos) / fin * 100).toFixed(1) + "%)");
    if (n >= 4) { var t = s - Math.trunc(5 * km); out.push("Next week: " + mmss(t) + " (" + mmss(Math.trunc(t / km)) + " per km)"); }
    return out.join("\n");
  }
  function parkCases(list, n) {
    return list.map(function (x) {
      var input = [x[0], x[1]];
      if (n >= 2) input.push(x[2]);
      if (n >= 3) input.push(x[3], x[4]);
      return { stdin: input.join("\n"), out: park(x[0], x[1], x[2], x[3], x[4], n) };
    });
  }
  var parkEx = [["Ada", 1625, 5, 57, 312], ["Sam", 600, 2, 3, 88]];
  var parkHid = [["Priya", 1059, 5, 1, 420], ["Tom", 3725, 5, 300, 300], ["Kai", 1200, 5, 9, 150], ["Mo", 547, 2, 40, 61]];
  W["wp-u1-parkrun"] = { unit: "U1", lesson: "1.6", title: "The parkrun card", hours: "1–2 hours",
    brief: [
      "Every Saturday morning hundreds of people run 5 km round the park, and the volunteers type each finish into a laptop. You are going to write the program that turns one runner's finish into the card they get afterwards: their time, their pace and speed, their finish token and a target for next week.",
      "The laptop gives you everything as typed lines, so the whole project is reading and converting: `int.Parse`, `double.Parse`, casts that cut a double down to whole seconds, and formats such as `:D2` and `:F1`. Junior parkrun is 2 km, so nothing may assume the distance is 5."
    ],
    skills: ["readline", "parse", "casting", "interpolation", "format", "int-division", "modulo", "const"],
    reward: { xp: 50, gold: 6, hp: 0 },
    reflect: ["Where did a cast change the answer, and how did you notice?", "Why does `seconds / 3600.0` need the .0, and what happens without it?", "If a runner typed their time as 27:05 instead of 1625 seconds, what would you need to learn to read it?"],
    steps: [
      { id: "wp-u1-parkrun-1", title: "The finish time", tier: "warm-up", minutes: 15, concepts: ["readline", "parse"], requires: ["interpolation", "int-division", "modulo"],
        statement: ["Read the runner's name, then their time in whole seconds.", "Print the time as minutes and seconds, the seconds always with two digits:", { code: { lang: "", src: "Ada finished in 27:05" } }, "A slow walker can take over an hour; that is fine: `62:05`."],
        starter: "string name = Console.ReadLine();\n// Read the time in seconds as an int.\n\n// Split it into minutes and seconds, then print the line.\n",
        examples: parkCases(parkEx, 1),
        hidden: parkCases(parkHid, 1),
        hints: ["int.Parse(Console.ReadLine()) turns the typed line into an int.", "Minutes are seconds / 60; the seconds left over are seconds % 60.", "{secs:D2} pads a number to two digits, so 5 prints as 05."],
        answer: u1e },
      { id: "wp-u1-parkrun-2", title: "Pace and speed", tier: "core", minutes: 20, concepts: ["casting", "parse"], requires: ["format", "int-division"],
        statement: ["A third line is the distance in km (5, or 2 at junior parkrun). Read it as a `double`.", "The pace is the time for each km, cut down to whole seconds with a cast. The speed is km per hour, to one decimal place. Print:", { code: { lang: "", src: "Pace: 5:25 per km\nSpeed: 11.1 km/h" } }],
        starter: next(u1e, "read the distance, then print the pace (whole seconds a km) and the speed in km/h."),
        examples: parkCases(parkEx, 2),
        hidden: parkCases(parkHid, 2),
        rules: [uses(/\(\s*int\s*\)/, "Cut the pace down to whole seconds with a cast: (int)(…).", "cast")],
        hints: ["double.Parse reads a number that may have a decimal point.", "seconds / km is a double (an int divided by a double); (int)( … ) cuts off the fraction.", "The hours are seconds / 3600.0 (the .0 keeps it a double), so the speed is km / (seconds / 3600.0); print it with :F1."],
        answer: u1f },
      { id: "wp-u1-parkrun-3", title: "The finish token", tier: "core", minutes: 20, concepts: ["casting", "format"], requires: ["parse", "interpolation"],
        statement: ["Two more lines: the runner's finishing position and how many finished.", "The finish token is the position with four digits after a P. Then say how many runners finished behind, and what percentage of the field that is, to one decimal place:", { code: { lang: "", src: "Finish token: P0057\nAhead of 255 of 312 runners (81.7%)" } }],
        starter: next(u1f, "read the position and the number of finishers; print the token and how many were behind."),
        examples: parkCases(parkEx, 3),
        hidden: parkCases(parkHid, 3),
        rules: [uses(/:D4\b/, "Pad the token to four digits with :D4.", "d4")],
        hints: ["{position:D4} prints 57 as 0057.", "255 / 312 between two ints is 0. Cast one of them first: (double)ahead / finishers.", "Multiply by 100 after the division and print with :F1. The % sign after it is just text."],
        answer: u1g },
      { id: "wp-u1-parkrun-4", title: "Next week's target", tier: "stretch", minutes: 20, concepts: ["const", "casting"], requires: ["format", "modulo"],
        statement: ["Next week's target is 5 seconds a km faster; keep the 5 in a `const`.", "Take 5 seconds for every km off the time (as whole seconds), then work out that target's pace the same way as before. Print:", { code: { lang: "", src: "Next week: 26:40 (5:20 per km)" } }],
        starter: next(u1g, "a target 5 seconds a km faster, with its pace."),
        examples: parkCases(parkEx, 4),
        hidden: parkCases(parkHid, 4),
        rules: [uses(/\bconst\s+int\b/, "Keep the 5 seconds a km in a const int.", "const")],
        hints: ["FasterPerKm * km is a double (25.0 for 5 km); cast it before taking it off an int.", "int target = seconds - (int)(FasterPerKm * km);", "The target's pace is (int)(target / km), printed like the pace in step 2."],
        answer: u1h }
    ] };

  /* ================================================================
     Unit 2 (lesson 2.3) · the tennis court: bools, else if, && || !
     ================================================================ */
  var u2a = src(
    'string day = Console.ReadLine();',
    'int hour = int.Parse(Console.ReadLine());',
    'bool open = hour >= 7 && hour <= 21;',
    'if (open) Console.WriteLine($"{day} {hour:D2}:00: open");',
    'else Console.WriteLine($"{day} {hour:D2}:00: closed");');
  var u2b = src(
    'const decimal PeakPrice = 12.00m;',
    'const decimal OffPeakPrice = 8.00m;',
    '',
    'string day = Console.ReadLine();',
    'int hour = int.Parse(Console.ReadLine());',
    'bool open = hour >= 7 && hour <= 21;',
    'bool weekend = day == "Sat" || day == "Sun";',
    'bool peak = weekend || hour >= 17;',
    'string when = $"{day} {hour:D2}:00";',
    'if (!open) Console.WriteLine($"{when}: closed");',
    'else if (peak) Console.WriteLine($"{when}: peak, £{PeakPrice:F2}");',
    'else Console.WriteLine($"{when}: off-peak, £{OffPeakPrice:F2}");');
  var u2cTop = [
    'const decimal PeakPrice = 12.00m;',
    'const decimal OffPeakPrice = 8.00m;',
    'const decimal LightsPrice = 3.00m;',
    '',
    'string day = Console.ReadLine();',
    'int hour = int.Parse(Console.ReadLine());',
    'string member = Console.ReadLine();',
    'bool open = hour >= 7 && hour <= 21;',
    'bool weekend = day == "Sat" || day == "Sun";',
    'bool peak = weekend || hour >= 17;',
    'string when = $"{day} {hour:D2}:00";',
    '',
    'string band = "off-peak";',
    'decimal price = OffPeakPrice;',
    'if (peak)',
    '{',
    '    band = "peak";',
    '    price = PeakPrice;',
    '}',
    'if (hour >= 19)',
    '{',
    '    band = band + " with lights";',
    '    price = price + LightsPrice;',
    '}',
    'string who = "guest";',
    'if (member == "yes")',
    '{',
    '    who = "member";',
    '    price = price * 0.75m;',
    '}',
    ''];
  var u2c = src.apply(null, u2cTop.concat([
    'if (!open) Console.WriteLine($"{when}: closed");',
    'else Console.WriteLine($"{when}: {band}, {who}, £{price:F2}");']));
  var u2d = src.apply(null, u2cTop.concat([
    'string code = Console.ReadLine();',
    'if (!open) Console.WriteLine($"{when}: closed");',
    'else',
    '{',
    '    Console.WriteLine($"{when}: {band}, {who}, £{price:F2}");',
    '    bool valid = code.Length == 6 && code[0] == \'K\' && code[4] == \'2\' && code[5] == \'6\';',
    '    if (valid)',
    '    {',
    '        Console.WriteLine($"Code {code}: -£2.00");',
    '        price -= 2.00m;',
    '    }',
    '    else if (code != "none") Console.WriteLine($"Code {code}: not valid");',
    '    Console.WriteLine($"To pay: £{price:F2}");',
    '}']));
  /* the expected answer for one booking, up to step n */
  function court(day, hour, member, code, n) {
    var when = day + " " + ("0" + hour).slice(-2) + ":00", open = hour >= 7 && hour <= 21;
    if (n === 1) return when + ": " + (open ? "open" : "closed");
    if (!open) return when + ": closed";
    var peak = day === "Sat" || day === "Sun" || hour >= 17;
    if (n === 2) return when + ": " + (peak ? "peak, £12.00" : "off-peak, £8.00");
    var pence = peak ? 1200 : 800, band = peak ? "peak" : "off-peak";
    if (hour >= 19) { band += " with lights"; pence += 300; }
    if (member === "yes") pence = pence * 3 / 4;
    var out = [when + ": " + band + ", " + (member === "yes" ? "member" : "guest") + ", £" + (pence / 100).toFixed(2)];
    if (n >= 4) {
      if (code !== "none" && /^K...26$/.test(code)) { out.push("Code " + code + ": -£2.00"); pence -= 200; }
      else if (code !== "none") out.push("Code " + code + ": not valid");
      out.push("To pay: £" + (pence / 100).toFixed(2));
    }
    return out.join("\n");
  }
  function courtCases(list, n) {
    return list.map(function (x) { return { stdin: x.slice(0, n >= 3 ? n : 2).join("\n"), out: court(x[0], x[1], x[2], x[3], n) }; });
  }
  var courtEx = [["Sat", 10, "no", "none"], ["Thu", 19, "yes", "KSUN26"]];
  var courtHid = [["Mon", 6, "no", "none"], ["Tue", 16, "yes", "KTEN26"], ["Wed", 17, "no", "K26"], ["Sun", 21, "no", "KSUN25"], ["Fri", 22, "yes", "KSUN26"], ["Mon", 7, "no", "kSUN26"], ["Sat", 18, "yes", "none"]];
  W["wp-u2-tennis-court"] = { unit: "U2", lesson: "2.3", title: "The tennis court", hours: "1–2 hours",
    brief: [
      "The park's tennis courts take bookings by the hour, and the price depends on the day, the time, whether the floodlights are on and whether you are a club member. The sign by the gate explains it in a paragraph nobody reads. You are going to write the booking desk that works it out instead.",
      "It is a project about decisions: `bool` variables with names that read like questions, `if` and `else if`, and the logical operators `&&`, `||` and `!` from lesson 2.3. The last step checks a discount code, where the ORDER of an `&&` is what stops the program crashing."
    ],
    skills: ["bool-vars", "compare", "if-else", "else-if", "logical", "short-circuit", "decimal", "format"],
    reward: { xp: 50, gold: 6, hp: 0 },
    reflect: ["Which condition took you more than one try, and what was wrong with the first one?", "Why does `code.Length == 6` have to come before `code[5]` in the same `&&`?", "The prices live in `const`s at the top. What else in your program would you move there if the club changed its rules?"],
    steps: [
      { id: "wp-u2-tennis-court-1", title: "Is it open?", tier: "warm-up", minutes: 15, concepts: ["bool-vars", "logical", "compare"], requires: ["if-else", "format"],
        statement: ["Read a day (`Mon` to `Sun`) and a start hour on the 24-hour clock.", "The courts can be booked from 07:00, with the last booking at 21:00. Keep the answer in a `bool` called `open`, then print:", { code: { lang: "", src: "Sat 10:00: open\nMon 06:00: closed" } }],
        starter: "string day = Console.ReadLine();\nint hour = int.Parse(Console.ReadLine());\n\n// bool open = …\n\n// Print the open or closed line.\n",
        examples: courtCases(courtEx, 1),
        hidden: courtCases(courtHid, 1),
        rules: [uses(/\bbool\s+open\s*=/, "Keep the answer in a bool called open.", "bool"), uses(/&&/, "Join the two tests with &&.", "and")],
        hints: ["Open means two things are both true: the hour is at least 7 AND at most 21.", "bool open = hour >= 7 && hour <= 21;", "{hour:D2} prints 6 as 06."],
        answer: u2a },
      { id: "wp-u2-tennis-court-2", title: "Peak or off-peak", tier: "core", minutes: 20, concepts: ["else-if", "logical"], requires: ["bool-vars", "decimal"],
        statement: ["Peak time is all weekend (`Sat` and `Sun`) and from 17:00 on weekdays. Peak costs £12.00 an hour and off-peak £8.00; keep both in `const decimal`s.", "Print `closed` as before, or the band and the price:", { code: { lang: "", src: "Sat 10:00: peak, £12.00\nTue 16:00: off-peak, £8.00" } }],
        starter: next(u2a, "decide peak or off-peak and print the price instead of open."),
        examples: courtCases(courtEx, 2),
        hidden: courtCases(courtHid, 2),
        rules: [uses(/\|\|/, "Use || for \"weekend or after five\".", "or")],
        hints: ["bool weekend = day == \"Sat\" || day == \"Sun\";", "Peak is weekend OR an hour of 17 or later: bool peak = weekend || hour >= 17;", "One chain: if (!open) … else if (peak) … else …"],
        answer: u2b },
      { id: "wp-u2-tennis-court-3", title: "Lights and members", tier: "core", minutes: 25, concepts: ["if-else", "compare"], requires: ["logical", "decimal"],
        statement: ["A third line is `yes` for a club member and `no` for a guest.", "From 19:00 the floodlights are on and add £3.00. A member then takes 25% off the whole price. Print:", { code: { lang: "", src: "Thu 19:00: peak with lights, member, £11.25\nTue 16:00: off-peak, guest, £8.00" } }, "A closed court still prints only its `closed` line."],
        starter: next(u2b, "read yes or no for a member; add the lights after 19:00 and take 25% off for members."),
        examples: courtCases(courtEx, 3),
        hidden: courtCases(courtHid, 3),
        hints: ["Start with the off-peak band and price, then let each if change them: if (peak) { … }", "The lights are their own if, not an else if: a peak hour can have lights too.", "25% off is the price times 0.75m (the m keeps it a decimal)."],
        answer: u2c },
      { id: "wp-u2-tennis-court-4", title: "A discount code", tier: "stretch", minutes: 25, concepts: ["short-circuit", "logical"], requires: ["char-string", "else-if"],
        statement: ["A fourth line is a discount code, or `none`.", "This year's codes have 6 characters, start with a capital `K` and end in `26` (`KSUN26`). A valid code takes £2.00 off the price. After the booking line print the code's line (no line for `none`), then what is left to pay:", { code: { lang: "", src: "Code KSUN26: -£2.00\nTo pay: £9.25" } }, "Any other code prints `Code K26: not valid` and the price stays as it was. A closed court prints only its `closed` line."],
        starter: next(u2c, "read the code; check it, take £2.00 off a valid one and print To pay."),
        examples: courtCases(courtEx, 4),
        hidden: courtCases(courtHid, 4),
        rules: [uses(/Length\s*==\s*6\s*&&/, "Test the length first: code.Length == 6 && …", "length-first")],
        hints: ["code[0] is the first character, a char: compare it with 'K' in single quotes.", "code[5] does not exist in \"K26\". Put code.Length == 6 FIRST: && stops at the first false, so the later tests never run.", "\"none\" is not a valid code, so: if (valid) { … } else if (code != \"none\") … prints nothing for none."],
        answer: u2d }
    ] };

  /* ================================================================
     Unit 2 (lesson 2.6) · the bus timetable: for, switch, while
     ================================================================ */
  var u2e = src(
    'int hour = int.Parse(Console.ReadLine());',
    'int minute = int.Parse(Console.ReadLine());',
    'int gap = int.Parse(Console.ReadLine());',
    'int count = int.Parse(Console.ReadLine());',
    'int first = hour * 60 + minute;',
    'for (int i = 0; i < count; i++)',
    '{',
    '    int t = first + i * gap;',
    '    Console.WriteLine($"Bus {i + 1}: {t / 60:D2}:{t % 60:D2}");',
    '}');
  var u2gap = [
    'int gap = day switch',
    '{',
    '    "weekday" => 12,',
    '    "saturday" => 15,',
    '    "sunday" => 30,',
    '    _ => 60',
    '};',
    'Console.WriteLine($"{day}: every {gap} minutes");'];
  var u2f = src.apply(null, [
    'string day = Console.ReadLine();',
    'int hour = int.Parse(Console.ReadLine());',
    'int minute = int.Parse(Console.ReadLine());',
    'int count = int.Parse(Console.ReadLine());'].concat(u2gap, [
    'int first = hour * 60 + minute;',
    'for (int i = 0; i < count; i++)',
    '{',
    '    int t = first + i * gap;',
    '    Console.WriteLine($"Bus {i + 1}: {t / 60:D2}:{t % 60:D2}");',
    '}']));
  var u2g = src.apply(null, [
    'const int LastBus = 23 * 60 + 30;',
    '',
    'string day = Console.ReadLine();',
    'int hour = int.Parse(Console.ReadLine());',
    'int minute = int.Parse(Console.ReadLine());'].concat(u2gap, [
    'int t = hour * 60 + minute;',
    'int bus = 0;',
    'while (t <= LastBus)',
    '{',
    '    bus++;',
    '    Console.WriteLine($"Bus {bus}: {t / 60:D2}:{t % 60:D2}");',
    '    t += gap;',
    '}',
    'if (bus == 1) Console.WriteLine("1 bus");',
    'else Console.WriteLine($"{bus} buses");']));
  var u2h = src.apply(null, [
    'const int LastBus = 23 * 60 + 30;',
    'const int MinutesInDay = 24 * 60;',
    '',
    'string day = Console.ReadLine();',
    'int hour = int.Parse(Console.ReadLine());',
    'int minute = int.Parse(Console.ReadLine());',
    'int journey = int.Parse(Console.ReadLine());'].concat(u2gap, [
    'int t = hour * 60 + minute;',
    'int bus = 0;',
    'while (t <= LastBus)',
    '{',
    '    bus++;',
    '    int arrive = (t + journey) % MinutesInDay;',
    '    Console.WriteLine($"Bus {bus}: {t / 60:D2}:{t % 60:D2}, arrives {arrive / 60:D2}:{arrive % 60:D2}");',
    '    t += gap;',
    '}',
    'if (bus == 1) Console.WriteLine("1 bus");',
    'else Console.WriteLine($"{bus} buses");']));
  function hhmm(t) { return ("0" + Math.floor(t / 60)).slice(-2) + ":" + ("0" + t % 60).slice(-2); }
  function gapOf(day) { return { weekday: 12, saturday: 15, sunday: 30 }[day] || 60; }
  /* step 1: hour, minute, gap, count · step 2: day, hour, minute, count */
  function busFixed(day, h, m, gap, count) {
    var out = day ? [day + ": every " + gap + " minutes"] : [];
    for (var i = 0; i < count; i++) out.push("Bus " + (i + 1) + ": " + hhmm(h * 60 + m + i * gap));
    return out.join("\n");
  }
  /* steps 3 and 4: day, hour, minute (and the journey) to the last bus */
  function busRun(day, h, m, journey) {
    var gap = gapOf(day), out = [day + ": every " + gap + " minutes"], bus = 0;
    for (var t = h * 60 + m; t <= 23 * 60 + 30; t += gap) {
      bus++;
      out.push("Bus " + bus + ": " + hhmm(t) + (journey == null ? "" : ", arrives " + hhmm((t + journey) % 1440)));
    }
    out.push(bus === 1 ? "1 bus" : bus + " buses");
    return out.join("\n");
  }
  function busCases1(list) { return list.map(function (x) { return { stdin: lines(x[0], x[1], x[2], x[3]), out: busFixed(null, x[0], x[1], x[2], x[3]) }; }); }
  function busCases2(list) { return list.map(function (x) { return { stdin: lines(x[0], x[1], x[2], x[3]), out: busFixed(x[0], x[1], x[2], gapOf(x[0]), x[3]) }; }); }
  function busCases3(list) { return list.map(function (x) { return { stdin: lines(x[0], x[1], x[2]), out: busRun(x[0], x[1], x[2]) }; }); }
  function busCases4(list) { return list.map(function (x) { return { stdin: lines(x[0], x[1], x[2], x[3]), out: busRun(x[0], x[1], x[2], x[3]) }; }); }
  var runEx = [["sunday", 21, 0, 25], ["weekday", 22, 5, 40]];
  var runHid = [["saturday", 23, 30, 45], ["weekday", 23, 45, 10], ["holiday", 19, 10, 0], ["saturday", 22, 0, 95]];
  W["wp-u2-bus-timetable"] = { unit: "U2", lesson: "2.6", title: "The bus timetable", hours: "1–2 hours",
    brief: [
      "The number 4 bus runs every 12 minutes on weekdays, every 15 on Saturdays and every half hour on Sundays, and the timetable at the stop is printed by hand. You are going to write the program that prints it: every departure from the first bus to the last, and when each one gets into town.",
      "It is a project about repeating: a `for` loop when you know how many buses, a `switch` expression to pick the gap from the day, and a `while` loop when you only know where to stop. Times are kept as minutes after midnight, so `/` and `%` turn them back into hours and minutes."
    ],
    skills: ["for", "switch-expr", "while", "compare", "modulo", "int-division", "format", "const"],
    reward: { xp: 50, gold: 6, hp: 0 },
    reflect: ["Why is a time easier to work with as minutes after midnight than as an hour and a minute?", "When did you choose `for` and when `while`? What told you which to use?", "What would you need to print the timetable for a whole week, one day after another?"],
    steps: [
      { id: "wp-u2-bus-timetable-1", title: "A run of buses", tier: "warm-up", minutes: 15, concepts: ["for"], requires: ["int-division", "modulo", "format"],
        statement: ["Read four lines: the first bus's hour and minute, the gap between buses in minutes, and how many buses to print (at least 1). Every bus leaves before midnight.", "Print each departure with two-digit hours and minutes:", { code: { lang: "", src: "Bus 1: 07:15\nBus 2: 07:35\nBus 3: 07:55\nBus 4: 08:15" } }],
        starter: "int hour = int.Parse(Console.ReadLine());\nint minute = int.Parse(Console.ReadLine());\nint gap = int.Parse(Console.ReadLine());\nint count = int.Parse(Console.ReadLine());\n\n// Turn the first bus into minutes after midnight, then loop.\n",
        examples: busCases1([[7, 15, 20, 4], [16, 50, 12, 5]]),
        hidden: busCases1([[6, 0, 30, 1], [9, 5, 15, 3], [22, 45, 10, 6], [0, 5, 60, 3]]),
        rules: [uses(/\bfor\s*\(/, "Count the buses with a for loop.", "for")],
        hints: ["07:15 is 7 * 60 + 15 = 435 minutes after midnight.", "for (int i = 0; i < count; i++) — bus i leaves at first + i * gap.", "Back to a clock: t / 60 is the hour and t % 60 the minute; {x:D2} gives two digits."],
        answer: u2e },
      { id: "wp-u2-bus-timetable-2", title: "The gap from the day", tier: "core", minutes: 20, concepts: ["switch-expr"], requires: ["for", "compare"],
        statement: ["The first line is now the kind of day, and the gap comes from it: `weekday` every 12 minutes, `saturday` every 15, `sunday` every 30, and any other day (a `holiday`) every 60. The lines after it are the hour, the minute and the count.", "Choose the gap with a `switch` expression and print a heading first:", { code: { lang: "", src: "saturday: every 15 minutes\nBus 1: 07:15\nBus 2: 07:30" } }],
        starter: next(u2e, "read the kind of day first and choose the gap with a switch expression instead of reading it."),
        examples: busCases2([["saturday", 7, 15, 4], ["weekday", 16, 50, 5]]),
        hidden: busCases2([["sunday", 9, 0, 3], ["holiday", 10, 30, 2], ["weekday", 23, 0, 1], ["saturday", 0, 0, 5]]),
        rules: [uses(/\bswitch\s*\{/, "Choose the gap with a switch expression: day switch { … }.", "switch")],
        hints: ["A switch expression gives a value: int gap = day switch { \"weekday\" => 12, … };", "The discard _ catches every other day: _ => 60.", "End the switch expression with }; — it is one statement."],
        answer: u2f },
      { id: "wp-u2-bus-timetable-3", title: "To the last bus", tier: "core", minutes: 20, concepts: ["while", "const"], requires: ["switch-expr", "compare"],
        statement: ["There is no count any more: the input is the day, the hour and the minute, and buses run until the last one at 23:30 (keep it in a `const`, in minutes).", "Print every bus that leaves at or before 23:30, then how many there were:", { code: { lang: "", src: "sunday: every 30 minutes\nBus 1: 21:00\n…\nBus 6: 23:30\n6 buses" } }, "Write `1 bus` for one, and `0 buses` if the first bus is already too late."],
        starter: next(u2f, "drop the count; loop with while until the last bus at 23:30, then print how many buses."),
        examples: busCases3(runEx),
        hidden: busCases3(runHid),
        rules: [uses(/\bwhile\s*\(/, "Run until the last bus with a while loop.", "while")],
        hints: ["You do not know how many buses there will be, only when to stop: that is a while loop.", "while (t <= LastBus) { … t += gap; } — the loop must move t on, or it never ends.", "Count the buses inside the loop; if the first is after 23:30, the loop never runs and the count stays 0."],
        answer: u2g },
      { id: "wp-u2-bus-timetable-4", title: "Into town", tier: "stretch", minutes: 20, concepts: ["modulo", "const"], requires: ["while", "format"],
        statement: ["A fourth line is how many minutes the journey into town takes.", "Add the arrival to every bus. A late bus can arrive after midnight, and the clock goes back to 00:", { code: { lang: "", src: "Bus 1: 23:30, arrives 00:15" } }],
        starter: next(u2g, "read the journey time and print when each bus arrives, wrapping past midnight."),
        examples: busCases4(runEx),
        hidden: busCases4(runHid),
        rules: [uses(/%\s*(MinutesInDay|1440|\(\s*24\s*\*\s*60\s*\))/, "Wrap past midnight with % and the minutes in a day.", "wrap")],
        hints: ["The arrival is t + journey minutes after midnight, which can be 1440 or more.", "There are 24 * 60 = 1440 minutes in a day; % 1440 brings 1455 back to 15, which is 00:15.", "Keep 24 * 60 in a const next to the last bus, and print the arrival the same way as the departure."],
        answer: u2h }
    ] };

  /* ================================================================
     Unit 3 (lesson 3.3) · the water butt: methods, parameters, scope
     ================================================================ */
  var u3describe = [
    'string Describe(int mm)',
    '{',
    '    if (mm == 0) return "dry";',
    '    if (mm < 5) return "light rain";',
    '    if (mm < 15) return "steady rain";',
    '    return "downpour";',
    '}'];
  var u3a = src.apply(null, [
    'const int RoofArea = 6;',
    '',
    'int mm = int.Parse(Console.ReadLine());',
    'Console.WriteLine($"{mm} mm, {Describe(mm)}: {Collected(mm)} litres in");',
    '',
    'int Collected(int mm) => mm * RoofArea;',
    ''].concat(u3describe));
  var u3b = src.apply(null, [
    'const int RoofArea = 6;',
    '',
    'int day = 0;',
    'string line = Console.ReadLine();',
    'while (line != "end")',
    '{',
    '    day++;',
    '    Report(day, int.Parse(line));',
    '    line = Console.ReadLine();',
    '}',
    'if (day == 0) Console.WriteLine("No days logged");',
    '',
    'void Report(int number, int mm)',
    '{',
    '    Console.WriteLine($"Day {number}: {mm} mm, {Describe(mm)}, {Collected(mm)} litres in");',
    '}',
    '',
    'int Collected(int mm) => mm * RoofArea;',
    ''].concat(u3describe));
  var u3fill = [
    'int Collected(int mm) => mm * RoofArea;',
    '',
    'int Fill(int level, int litres)',
    '{',
    '    level += litres;',
    '    if (level > Capacity) level = Capacity;',
    '    return level;',
    '}',
    '',
    'int Water(int level) => level >= WaterUse ? level - WaterUse : 0;',
    ''];
  var u3c = src.apply(null, [
    'const int RoofArea = 6;',
    'const int Capacity = 200;',
    'const int WaterUse = 25;',
    '',
    'int level = int.Parse(Console.ReadLine());',
    'int day = 0;',
    'string line = Console.ReadLine();',
    'while (line != "end")',
    '{',
    '    int mm = int.Parse(line);',
    '    day++;',
    '    level = Fill(level, Collected(mm));',
    '    if (mm == 0) level = Water(level);',
    '    Report(day, mm, level);',
    '    line = Console.ReadLine();',
    '}',
    'if (day == 0) Console.WriteLine("No days logged");',
    '',
    'void Report(int number, int mm, int litres)',
    '{',
    '    Console.WriteLine($"Day {number}: {mm} mm, {Describe(mm)}, butt at {litres} litres");',
    '}',
    ''].concat(u3fill, u3describe));
  var u3d = src.apply(null, [
    'const int RoofArea = 6;',
    'const int Capacity = 200;',
    'const int WaterUse = 25;',
    '',
    'int level = int.Parse(Console.ReadLine());',
    'int day = 0, rain = 0, spilt = 0, shortDays = 0;',
    'string line = Console.ReadLine();',
    'while (line != "end")',
    '{',
    '    int mm = int.Parse(line);',
    '    day++;',
    '    rain += mm;',
    '    spilt += Spill(level, Collected(mm));',
    '    level = Fill(level, Collected(mm));',
    '    if (mm == 0)',
    '    {',
    '        if (level < WaterUse) shortDays++;',
    '        level = Water(level);',
    '    }',
    '    Report(day, mm, level);',
    '    line = Console.ReadLine();',
    '}',
    'if (day == 0)',
    '{',
    '    Console.WriteLine("No days logged");',
    '    return;',
    '}',
    'Console.WriteLine($"Rain: {rain} mm over {Days(day)}");',
    'Console.WriteLine($"Overflowed: {spilt} litres");',
    'Console.WriteLine($"Short of water: {Days(shortDays)}");',
    '',
    'void Report(int number, int mm, int litres)',
    '{',
    '    Console.WriteLine($"Day {number}: {mm} mm, {Describe(mm)}, butt at {litres} litres");',
    '}',
    '',
    'string Days(int n) => n == 1 ? "1 day" : $"{n} days";',
    '',
    'int Spill(int level, int litres) => level + litres > Capacity ? level + litres - Capacity : 0;',
    ''].concat(u3fill, u3describe));
  function rainWord(mm) { return mm === 0 ? "dry" : mm < 5 ? "light rain" : mm < 15 ? "steady rain" : "downpour"; }
  function daysWord(n) { return n === 1 ? "1 day" : n + " days"; }
  /* steps 3 and 4: the starting level, then a day's rain a line */
  function butt(start, days, n) {
    if (!days.length) return "No days logged";
    var level = start, rain = 0, spilt = 0, short = 0, out = [];
    days.forEach(function (mm, i) {
      var inL = mm * 6;
      rain += mm;
      spilt += Math.max(0, level + inL - 200);
      level = Math.min(200, level + inL);
      if (mm === 0) { if (level < 25) short++; level = Math.max(0, level - 25); }
      out.push("Day " + (i + 1) + ": " + mm + " mm, " + rainWord(mm) + ", butt at " + level + " litres");
    });
    if (n >= 4) out.push("Rain: " + rain + " mm over " + daysWord(days.length), "Overflowed: " + spilt + " litres", "Short of water: " + daysWord(short));
    return out.join("\n");
  }
  function buttCases(list, n) {
    return list.map(function (x) {
      if (n === 1) return { stdin: String(x), out: x + " mm, " + rainWord(x) + ": " + x * 6 + " litres in" };
      if (n === 2) return { stdin: x.concat(["end"]).join("\n"), out: x.length ? x.map(function (mm, i) { return "Day " + (i + 1) + ": " + mm + " mm, " + rainWord(mm) + ", " + mm * 6 + " litres in"; }).join("\n") : "No days logged" };
      return { stdin: [x[0]].concat(x[1], ["end"]).join("\n"), out: butt(x[0], x[1], n) };
    });
  }
  var buttEx = [[50, [12, 0, 0, 30, 3]], [0, []]];
  var buttHid = [[30, [0, 0, 1, 0]], [200, [20]], [0, [5, 15, 4]], [25, [0]], [24, [0]], [180, [0, 2, 0, 0, 0, 0, 0, 0, 16]]];
  W["wp-u3-water-butt"] = { unit: "U3", lesson: "3.3", title: "The water butt", hours: "1–2 hours",
    brief: [
      "Kurenai's allotment has a 200-litre water butt under the shed roof. Every millimetre of rain on the 6 m² roof puts 6 litres in, a dry day takes 25 litres out for the beans, and in a storm the butt overflows. You are going to write the logbook that tracks it, a day at a time.",
      "Build it from small methods, each with one job: describe the rain, work out the litres collected, fill the butt without going over the top. The main loop then reads like a diary. Watch where each variable lives: the level has to outlive the loop, and a method only ever changes its own copy of a parameter."
    ],
    skills: ["methods", "return", "void", "params-args", "scope", "lifetime", "input-loop", "ternary"],
    reward: { xp: 50, gold: 6, hp: 0 },
    reflect: ["Which method did you write first, and which one changed most as the steps went on?", "`Fill` changes `level` inside itself, yet the caller still has to write `level = Fill(…)`. Why?", "If the allotment got a second butt, which methods could you reuse without a change?"],
    steps: [
      { id: "wp-u3-water-butt-1", title: "One day's rain", tier: "warm-up", minutes: 15, concepts: ["methods", "return"], requires: ["parse", "else-if"],
        statement: ["Read one day's rainfall in whole millimetres.", "Write two methods. `string Describe(int mm)` gives `dry` for 0, `light rain` below 5, `steady rain` below 15 and `downpour` otherwise. `int Collected(int mm)` gives the litres collected: 6 for every millimetre (keep the 6 in a `const`). Print:", { code: { lang: "", src: "12 mm, steady rain: 72 litres in" } }],
        starter: "const int RoofArea = 6;\n\nint mm = int.Parse(Console.ReadLine());\n// Print the line using Describe(mm) and Collected(mm).\n\n// int Collected(int mm) …\n// string Describe(int mm) …\n",
        examples: buttCases([12, 0], 1),
        hidden: buttCases([4, 5, 15, 40], 1),
        rules: [uses(/\bstring\s+Describe\s*\(\s*int\b/, "Write string Describe(int mm).", "describe"), uses(/\bint\s+Collected\s*\(\s*int\b/, "Write int Collected(int mm).", "collected")],
        hints: ["A method can return as soon as it knows: if (mm == 0) return \"dry\"; then the next test.", "A method that is one expression can use =>: int Collected(int mm) => mm * RoofArea;", "Call the methods inside the $\"…\": {Describe(mm)} and {Collected(mm)}."],
        answer: u3a },
      { id: "wp-u3-water-butt-2", title: "The rain diary", tier: "core", minutes: 20, concepts: ["void", "params-args"], requires: ["input-loop", "methods"],
        statement: ["Now read one day's rain per line until a line `end`.", "Print each day from a method `void Report(int number, int mm)`:", { code: { lang: "", src: "Day 1: 12 mm, steady rain, 72 litres in\nDay 2: 0 mm, dry, 0 litres in" } }, "An empty diary (just `end`) prints `No days logged`."],
        starter: next(u3a, "read days until end and print each one from void Report(int number, int mm)."),
        examples: buttCases([[12, 0, 0, 30, 3], []], 2),
        hidden: buttCases([[0, 0, 1, 0], [20], [5, 15, 4]], 2),
        rules: [uses(/\bvoid\s+Report\s*\(/, "Print each day from void Report(…).", "report")],
        hints: ["Read the first line before the loop and the next at the end of it: while (line != \"end\") { … }", "Report does a job and gives nothing back, so it is void; it calls Describe and Collected itself.", "Give Report's parameters their own names (number, mm): they are new variables, separate from the loop's."],
        answer: u3b },
      { id: "wp-u3-water-butt-3", title: "Fill the butt", tier: "core", minutes: 25, concepts: ["scope", "lifetime", "params-args"], requires: ["return", "ternary"],
        statement: ["The first line is now how full the butt is at the start, in litres; the days follow as before.", "Each day the rain goes in, but the butt holds at most 200 litres. On a dry day you then take 25 litres out for the beans, or whatever is left if there is less. Keep 200 and 25 in `const`s.", "Write `int Fill(int level, int litres)`, which returns the new level, and `int Water(int level)`. Report the level instead of the litres:", { code: { lang: "", src: "Day 1: 12 mm, steady rain, butt at 122 litres\nDay 2: 0 mm, dry, butt at 97 litres" } }],
        starter: next(u3b, "read the starting level first; fill the butt (never over 200) and water on dry days; report the level."),
        examples: buttCases(buttEx, 3),
        hidden: buttCases(buttHid, 3),
        rules: [uses(/\bint\s+Fill\s*\(\s*int\s+\w+\s*,\s*int\b/, "Write int Fill(int level, int litres).", "fill")],
        hints: ["The level must last from one day to the next, so declare it BEFORE the loop, not inside it.", "Inside Fill, level += litres changes only Fill's own copy. Return it, and store the answer: level = Fill(level, Collected(mm));", "Water can be one line with ?: — level >= WaterUse ? level - WaterUse : 0."],
        answer: u3c },
      { id: "wp-u3-water-butt-4", title: "The month in numbers", tier: "stretch", minutes: 25, concepts: ["return", "scope"], requires: ["ternary", "compound"],
        statement: ["After the days, print the total rain, how many litres overflowed, and how many dry days the butt held less than 25 litres before watering. Use `day` for 1 and `days` otherwise, from a method:", { code: { lang: "", src: "Rain: 45 mm over 5 days\nOverflowed: 70 litres\nShort of water: 0 days" } }, "An empty diary still prints only `No days logged`."],
        starter: next(u3c, "total the rain, the overflow and the short days, then print the summary."),
        examples: buttCases(buttEx, 4),
        hidden: buttCases(buttHid, 4),
        rules: [uses(/\bstring\s+Days\s*\(\s*int\b/, "Choose day or days in a method: string Days(int n).", "days")],
        hints: ["Work out the overflow BEFORE filling: what would go over 200 is level + litres - 200, or 0.", "Test for a short day before watering: if (level < WaterUse) shortDays++;", "string Days(int n) => n == 1 ? \"1 day\" : $\"{n} days\"; — then guard the empty diary with return before the summary."],
        answer: u3d }
    ] };

  /* ================================================================
     Unit 3 (lesson 3.6) · the post office counter: out, ref, optional
     and named arguments, validation
     ================================================================ */
  var u3post = [
    'int Postage(string kind, int grams)',
    '{',
    '    if (kind == "letter") return 85;',
    '    if (kind == "large") return grams <= 250 ? 155 : 255;',
    '    return grams <= 2000 ? 349 : 599;',
    '}',
    '',
    'string Money(int pence) => $"£{pence / 100m:F2}";'];
  var u3check = [
    'int MaxGrams(string kind) => kind switch',
    '{',
    '    "letter" => 100,',
    '    "large" => 750,',
    '    "parcel" => 20000,',
    '    _ => 0',
    '};',
    '',
    'string Name(string kind) => kind switch',
    '{',
    '    "letter" => "a letter",',
    '    "large" => "a large letter",',
    '    _ => "a parcel"',
    '};',
    ''];
  function tryPostage(head, extra) {
    return [
      'bool TryPostage(string kind, int grams, out int pence, out string reason' + head + ')',
      '{',
      '    pence = 0;',
      '    reason = "";',
      '    int max = MaxGrams(kind);',
      '    if (max == 0)',
      '    {',
      '        reason = "no such service";',
      '        return false;',
      '    }',
      '    if (grams < 1)',
      '    {',
      '        reason = "weight must be at least 1 g";',
      '        return false;',
      '    }',
      '    if (grams > max)',
      '    {',
      '        reason = $"too heavy for {Name(kind)}";',
      '        return false;',
      '    }',
      '    pence = Postage(kind, grams);'].concat(extra, [
      '    return true;',
      '}',
      '']);
  }
  var u3e = src.apply(null, [
    'string kind = Console.ReadLine();',
    'int grams = int.Parse(Console.ReadLine());',
    'Console.WriteLine($"{kind}, {grams} g: {Money(Postage(kind, grams))}");',
    ''].concat(u3post));
  var u3f = src.apply(null, [
    'string kind = Console.ReadLine();',
    'int grams = int.Parse(Console.ReadLine());',
    'if (TryPostage(kind, grams, out int pence, out string reason)) Console.WriteLine($"{kind}, {grams} g: {Money(pence)}");',
    'else Console.WriteLine($"{kind}, {grams} g: refused, {reason}");',
    ''].concat(tryPostage("", []), u3check, u3post));
  var u3basket = [
    'void AddToBasket(ref int sum, ref int count, int pence)',
    '{',
    '    sum += pence;',
    '    count++;',
    '}',
    ''];
  var u3g = src.apply(null, [
    'int total = 0, items = 0;',
    'string kind = Console.ReadLine();',
    'while (kind != "end")',
    '{',
    '    int grams = int.Parse(Console.ReadLine());',
    '    if (TryPostage(kind, grams, out int pence, out string reason))',
    '    {',
    '        Console.WriteLine($"{kind}, {grams} g: {Money(pence)}");',
    '        AddToBasket(ref total, ref items, pence);',
    '    }',
    '    else Console.WriteLine($"{kind}, {grams} g: refused, {reason}");',
    '    kind = Console.ReadLine();',
    '}',
    'Console.WriteLine($"Items: {items}");',
    'Console.WriteLine($"Total: {Money(total)}");',
    ''].concat(u3basket, tryPostage("", []), u3check, u3post));
  var u3h = src.apply(null, [
    'const int SignedFee = 175;',
    '',
    'int total = 0, items = 0;',
    'string kind = Console.ReadLine();',
    'while (kind != "end")',
    '{',
    '    int grams = int.Parse(Console.ReadLine());',
    '    bool signed = Console.ReadLine() == "yes";',
    '    string label = signed ? $"{kind}, {grams} g, signed" : $"{kind}, {grams} g";',
    '    if (TryPostage(kind, grams, out int pence, out string reason, signedFor: signed))',
    '    {',
    '        Console.WriteLine($"{label}: {Money(pence)}");',
    '        AddToBasket(ref total, ref items, pence);',
    '    }',
    '    else Console.WriteLine($"{label}: refused, {reason}");',
    '    kind = Console.ReadLine();',
    '}',
    'Console.WriteLine($"Items: {items}");',
    'Console.WriteLine($"Total: {Money(total)}");',
    ''].concat(u3basket, tryPostage(", bool signedFor = false", ['    if (signedFor) pence += SignedFee;']), u3check, u3post));
  /* the counter's answer for one item: [line, pence or -1] */
  function postItem(kind, grams, signed) {
    var label = kind + ", " + grams + " g" + (signed === "yes" ? ", signed" : ""), max = { letter: 100, large: 750, parcel: 20000 }[kind] || 0;
    if (!max) return [label + ": refused, no such service", -1];
    if (grams < 1) return [label + ": refused, weight must be at least 1 g", -1];
    if (grams > max) return [label + ": refused, too heavy for " + { letter: "a letter", large: "a large letter", parcel: "a parcel" }[kind], -1];
    var p = kind === "letter" ? 85 : kind === "large" ? (grams <= 250 ? 155 : 255) : (grams <= 2000 ? 349 : 599);
    if (signed === "yes") p += 175;
    return [label + ": £" + (p / 100).toFixed(2), p];
  }
  function postOne(list) { return list.map(function (x) { return { stdin: lines(x[0], x[1]), out: postItem(x[0], x[1])[0] }; }); }
  function postSession(list, n) {
    return list.map(function (items) {
      var out = [], total = 0, count = 0, input = [];
      items.forEach(function (x) {
        input.push.apply(input, n >= 4 ? x : x.slice(0, 2));
        var r = postItem(x[0], x[1], n >= 4 ? x[2] : "no");
        out.push(r[0]);
        if (r[1] >= 0) { total += r[1]; count++; }
      });
      input.push("end");
      out.push("Items: " + count, "Total: £" + (total / 100).toFixed(2));
      return { stdin: input.join("\n"), out: out.join("\n") };
    });
  }
  var postEx = [[["letter", 60, "yes"], ["parcel", 2500, "no"], ["large", 800, "yes"]], []];
  var postHid = [[["large", 100, "no"], ["large", 300, "yes"]], [["box", 500, "yes"], ["letter", 0, "no"]], [["parcel", 20000, "yes"], ["letter", 1, "yes"], ["letter", 100, "no"]], [["large", 250, "no"], ["large", 251, "no"], ["parcel", 20001, "yes"]]];
  W["wp-u3-post-office"] = { unit: "U3", lesson: "3.6", title: "The post office counter", hours: "1–2 hours",
    brief: [
      "The village post office prices everything from a laminated chart: letters, large letters and parcels, each with a weight limit, and Signed For costs extra. You are going to write the counter program that prices a queue of items, turns away anything it cannot send with a reason the customer will understand, and adds up the basket.",
      "It is a project about methods that do more than return one value: `out` parameters that hand back a price AND a reason, `ref` parameters that update the caller's running total, and an optional parameter called by name. Guard clauses at the top of the checking method keep the rest of it simple."
    ],
    skills: ["params-args", "return", "validation", "out-param", "ref-param", "optional-named", "input-loop", "switch-expr"],
    reward: { xp: 50, gold: 6, hp: 0 },
    reflect: ["Why does `TryPostage` give back its reason through an `out` parameter rather than printing it?", "`AddToBasket` uses `ref`. What would go wrong if you took the `ref`s away, and how would you notice?", "The chart will change next April. How many places in your program hold a price or a weight limit?"],
    steps: [
      { id: "wp-u3-post-office-1", title: "Price one item", tier: "warm-up", minutes: 15, concepts: ["params-args", "return"], requires: ["decimal", "ternary"],
        statement: ["Read a kind of item (`letter`, `large` or `parcel`) and its weight in grams. For now every item is valid.", "Write `int Postage(string kind, int grams)`, which returns the price in pence from the chart, and `string Money(int pence)`, which gives `£2.55`:", { ul: ["letter: 85p", "large letter: 155p up to 250 g, 255p above", "parcel: 349p up to 2,000 g, 599p above"] }, "Print `large, 300 g: £2.55`."],
        starter: "string kind = Console.ReadLine();\nint grams = int.Parse(Console.ReadLine());\n// Print the line using Money(Postage(kind, grams)).\n\n// int Postage(string kind, int grams) …\n// string Money(int pence) …\n",
        examples: postOne([["letter", 60], ["large", 300]]),
        hidden: postOne([["large", 250], ["large", 251], ["parcel", 2000], ["parcel", 2001], ["letter", 100]]),
        rules: [uses(/\bint\s+Postage\s*\(\s*string\s+\w+\s*,\s*int\b/, "Write int Postage(string kind, int grams).", "postage")],
        hints: ["Return as soon as you know the kind: if (kind == \"letter\") return 85;", "The weight only matters within a kind: grams <= 250 ? 155 : 255.", "Money divides by 100m so the answer is a decimal: $\"£{pence / 100m:F2}\"."],
        answer: u3e },
      { id: "wp-u3-post-office-2", title: "Turn it away, and say why", tier: "core", minutes: 25, concepts: ["out-param", "validation"], requires: ["switch-expr", "return"],
        statement: ["Now the counter must refuse what it cannot send. Each kind has a weight limit: a letter 100 g, a large letter 750 g, a parcel 20,000 g.", "Write `bool TryPostage(string kind, int grams, out int pence, out string reason)`. Guard clauses, in this order, return false with a reason:", { ul: ["any other kind: `no such service`", "under 1 g: `weight must be at least 1 g`", "over the limit: `too heavy for a large letter` (or `a letter`, `a parcel`)"] }, "Print the price as before, or `large, 800 g: refused, too heavy for a large letter`."],
        starter: next(u3e, "write bool TryPostage(…, out int pence, out string reason) with guard clauses, and print the price or the refusal."),
        examples: postOne([["large", 300], ["large", 800]]),
        hidden: postOne([["letter", 101], ["parcel", 0], ["postcard", 10], ["postcard", 0], ["parcel", 20000], ["parcel", 20001], ["letter", -5]]),
        rules: [uses(/bool\s+TryPostage\s*\([^)]*\bout\s+int\s+\w+\s*,\s*out\s+string\b/, "Write bool TryPostage(string kind, int grams, out int pence, out string reason).", "trypostage")],
        hints: ["Both out parameters must be set before every return: start with pence = 0; reason = \"\";", "A switch expression can give each kind's limit, with _ => 0 for an unknown kind: then max == 0 means no such service.", "At the call: if (TryPostage(kind, grams, out int pence, out string reason)) … else … {reason}."],
        answer: u3f },
      { id: "wp-u3-post-office-3", title: "The basket", tier: "core", minutes: 20, concepts: ["ref-param", "params-args"], requires: ["out-param", "input-loop"],
        statement: ["A customer brings several items: a kind and a weight for each, until a line `end`.", "Price each item as in step 2. Add each one that can be sent to the basket with `void AddToBasket(ref int sum, ref int count, int pence)`, then print:", { code: { lang: "", src: "Items: 2\nTotal: £6.84" } }, "Refused items are not counted. An empty queue prints `Items: 0` and `Total: £0.00`."],
        starter: next(u3f, "read items until end; add each one sent with void AddToBasket(ref int sum, ref int count, int pence); print the items and total."),
        examples: postSession(postEx, 3),
        hidden: postSession(postHid, 3),
        rules: [uses(/void\s+AddToBasket\s*\(\s*ref\s+int\s+\w+\s*,\s*ref\s+int\b/, "Write void AddToBasket(ref int sum, ref int count, int pence).", "basket"), uses(/AddToBasket\s*\(\s*ref\b/, "Pass the total and count with ref.", "ref")],
        hints: ["The loop reads the kind; when it is not end, read the weight next.", "ref is written twice: in the method's parameters AND at the call, AddToBasket(ref total, ref items, pence).", "Without ref the method would change its own copies and the total would stay 0."],
        answer: u3g },
      { id: "wp-u3-post-office-4", title: "Signed For", tier: "stretch", minutes: 25, concepts: ["optional-named"], requires: ["ref-param", "ternary"],
        statement: ["Each item now has a third line: `yes` for Signed For, which adds 175p (keep it in a `const`), or `no`.", "Give `TryPostage` an optional last parameter, `bool signedFor = false`, and call it with a NAMED argument: `signedFor: signed`. A signed item says so:", { code: { lang: "", src: "letter, 60 g, signed: £2.60\nlarge, 800 g, signed: refused, too heavy for a large letter" } }],
        starter: next(u3g, "read yes or no for Signed For; give TryPostage an optional bool signedFor = false and call it by name."),
        examples: postSession(postEx, 4),
        hidden: postSession(postHid, 4),
        rules: [uses(/bool\s+signedFor\s*=\s*false/, "Give TryPostage an optional parameter: bool signedFor = false.", "optional"), uses(/signedFor\s*:/, "Call it with a named argument: signedFor: …", "named")],
        hints: ["Optional parameters come last, after the out parameters: …, out string reason, bool signedFor = false)", "Add the fee only after every guard has passed: if (signedFor) pence += SignedFee;", "bool signed = Console.ReadLine() == \"yes\"; and build the label with ?: so both kinds of line share it."],
        answer: u3h }
    ] };

  K.add({ weekend: W });
})();

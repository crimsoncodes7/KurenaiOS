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

  K.add({ weekend: W });
})();

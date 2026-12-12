/* Kurenai OS — data/content/code-weekend-b.js
   Code · mid-unit Weekend projects, units 4–6 and Bridge B (12 December 2026).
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

  /* ================================================================
     Unit 4 (4.4) · the coach register: a HashSet, set operations
     ================================================================ */
  var u4ra = src(
    'var onBoard = new HashSet<string>();',
    'string name = Console.ReadLine();',
    'while (name != "done")',
    '{',
    '    if (onBoard.Add(name)) Console.WriteLine($"{name} on board");',
    '    else Console.WriteLine($"{name} is already on board");',
    '    name = Console.ReadLine();',
    '}',
    'Console.WriteLine($"On board: {onBoard.Count}");');
  var u4rslips = [
    'var slips = new HashSet<string>();',
    'var slipOrder = new List<string>();',
    'string name = Console.ReadLine();',
    'while (name != "board")',
    '{',
    '    if (slips.Add(name)) slipOrder.Add(name);',
    '    name = Console.ReadLine();',
    '}',
    'var onBoard = new HashSet<string>();',
    'name = Console.ReadLine();',
    'while (name != "done")',
    '{',
    '    if (!slips.Contains(name)) Console.WriteLine($"{name} has no slip");',
    '    else if (onBoard.Add(name)) Console.WriteLine($"{name} on board");',
    '    else Console.WriteLine($"{name} is already on board");',
    '    name = Console.ReadLine();',
    '}',
    'Console.WriteLine($"On board: {onBoard.Count} of {slips.Count}");',
    'var missing = new HashSet<string>(slips);',
    'missing.ExceptWith(onBoard);'];
  var u4rb = src.apply(null, u4rslips.concat([
    'var still = new List<string>();',
    'foreach (string s in slipOrder)',
    '    if (missing.Contains(s)) still.Add(s);',
    'Console.WriteLine(still.Count == 0 ? "Everyone is here" : "Still to come: " + string.Join(", ", still));']));
  var u4rc = src.apply(null, u4rslips.concat([
    'Console.WriteLine(missing.Count == 0 ? "Everyone is here" : "Still to come: " + InSlipOrder(missing));',
    '',
    'var back = new HashSet<string>();',
    'name = Console.ReadLine();',
    'while (name != "home")',
    '{',
    '    if (!onBoard.Contains(name)) Console.WriteLine($"{name} did not come with us");',
    '    else if (back.Add(name)) Console.WriteLine($"{name} back on");',
    '    else Console.WriteLine($"{name} is already back on");',
    '    name = Console.ReadLine();',
    '}',
    'Console.WriteLine($"Home: {back.Count} of {onBoard.Count}");',
    'var left = new HashSet<string>(onBoard);',
    'left.ExceptWith(back);',
    'Console.WriteLine(left.Count == 0 ? "Nobody left behind" : "Left behind: " + InSlipOrder(left));',
    '',
    'string InSlipOrder(HashSet<string> set)',
    '{',
    '    var names = new List<string>();',
    '    foreach (string s in slipOrder)',
    '        if (set.Contains(s)) names.Add(s);',
    '    return string.Join(", ", names);',
    '}']));
  var SLIPS = "Ali\nBen\nCara\nDev\nEve\nboard\n", OUT_R = "Ben\nAli\nZed\nBen\nEve\ndone\n";
  var OUT_R_TEXT = "Ben on board\nAli on board\nZed has no slip\nBen is already on board\nEve on board\nOn board: 3 of 5\nStill to come: Cara, Dev";
  W["wp-u4-coach-register"] = { unit: "U4", lesson: "4.4", title: "The coach register", hours: "1–2 hours",
    brief: [
      "Year 9 are off to the Science Museum, and Mr Okafor has to count them onto the coach, check every child brought a permission slip, and count them all back on again for the journey home. Last year he counted one boy twice and left another in the gift shop.",
      "You are going to write the register on his phone. It lets each child on once, turns away anyone without a slip, says who is still to come, and at the end of the day says who has been left behind. Every question it answers is \"is this name in the set?\", which is what a `HashSet` is for."
    ],
    skills: ["hashset", "set-ops", "list", "input-loop", "methods"],
    reward: { xp: 40, gold: 5, hp: 0 },
    reflect: ["Why does `onBoard.Add(name)` do two jobs at once, and what would the same check cost with a `List<string>`?", "A set has no order, so where did the order of the names you printed come from?", "Which other trip problem is a set operation in disguise: who went to both museums, or who has been on any trip this year?"],
    steps: [
      { id: "wp-u4-coach-register-1", title: "Count them on", tier: "warm-up", minutes: 15, concepts: ["hashset"], requires: ["input-loop"],
        statement: ["Read names, one per line, until `done`. Names match exactly as typed.", "The first time a name comes print `Ali on board`; if it comes again print `Ali is already on board` and do not count it twice.", "At the end print the head count: `On board: 2`."],
        starter: "var onBoard = new HashSet<string>();\nstring name = Console.ReadLine();\n\n// Until done: let each name on once, and say so. Then print the head count.\n",
        examples: [{ stdin: "Ali\nBen\nAli\ndone", out: "Ali on board\nBen on board\nAli is already on board\nOn board: 2" }, { stdin: "done", out: "On board: 0" }],
        hidden: [{ stdin: "Cara\ndone", out: "Cara on board\nOn board: 1" }, { stdin: "Dev\ndev\nDev\nDev\ndone", out: "Dev on board\ndev on board\nDev is already on board\nDev is already on board\nOn board: 2" }, { stdin: "Ali\nBen\nCara\nDev\nEve\ndone", out: "Ali on board\nBen on board\nCara on board\nDev on board\nEve on board\nOn board: 5" }],
        rules: [uses(/HashSet\s*</, "Keep the names in a HashSet<string>.", "hashset")],
        hints: ["Read the first name before the loop and the next one at the end of the loop body.", "onBoard.Add(name) returns true when the name was new and false when it was already there.", "onBoard.Count is how many different names are on board."],
        answer: u4ra },
      { id: "wp-u4-coach-register-2", title: "Check the slips", tier: "core", minutes: 25, concepts: ["set-ops", "list"], requires: ["hashset"],
        statement: ["The input now starts with the names on the permission slips, one per line, until `board`. A slip handed in twice counts once.", "Then the children get on, as before, until `done`. A name with no slip is turned away: `Zed has no slip`.", "After the head count, now `On board: 3 of 5`, say who has a slip but is not on board, in the order the slips came in:", { code: { lang: "", src: "Still to come: Cara, Dev" } }, "If nobody is missing print `Everyone is here`."],
        starter: next(u4ra, "read the slips until `board` first, turn away anyone without one, then say who is still to come."),
        examples: [{ stdin: SLIPS + OUT_R, out: OUT_R_TEXT }, { stdin: "Ali\nBen\nboard\nAli\nBen\ndone", out: "Ali on board\nBen on board\nOn board: 2 of 2\nEveryone is here" }],
        hidden: [{ stdin: "board\ndone", out: "On board: 0 of 0\nEveryone is here" }, { stdin: "Ali\nBen\nAli\nboard\ndone", out: "On board: 0 of 2\nStill to come: Ali, Ben" }, { stdin: "Fay\nGus\nHal\nboard\nHal\nIvy\nfay\nGus\ndone", out: "Hal on board\nIvy has no slip\nfay has no slip\nGus on board\nOn board: 2 of 3\nStill to come: Fay" }],
        rules: [uses(/ExceptWith|IntersectWith|UnionWith/, "Work out who is missing with a set operation.", "setops")],
        hints: ["Keep the slips twice: a HashSet<string> to check against, and a List<string> that remembers the order. Add to the list only when slips.Add(name) is true.", "Copy the slips into a new set, then missing.ExceptWith(onBoard) leaves exactly the children not on board.", "A set has no order to rely on, so walk slipOrder and keep the names that missing contains; string.Join(\", \", still) prints them."],
        answer: u4rb },
      { id: "wp-u4-coach-register-3", title: "The journey home", tier: "stretch", minutes: 25, concepts: ["set-ops", "methods"], requires: ["hashset", "list"],
        statement: ["After `done` the children get back on for the journey home, one name per line, until `home`:", { ul: ["`Eve back on` the first time,", "`Eve is already back on` after that,", "`Cara did not come with us` for anyone who was not on board this morning."] }, "Then print `Home: 2 of 3` and who is left behind, in slip order, or `Nobody left behind`:", { code: { lang: "", src: "Home: 2 of 3\nLeft behind: Ben" } }, "Both lists of names now come from ONE method, `string InSlipOrder(HashSet<string> set)`, that returns the set's names in slip order, joined with `, `."],
        starter: next(u4rb, "count them back on until `home`, then say who is left behind; move the slip-order list into a method you call twice."),
        examples: [{ stdin: SLIPS + OUT_R + "Eve\nAli\nCara\nEve\nhome", out: OUT_R_TEXT + "\nEve back on\nAli back on\nCara did not come with us\nEve is already back on\nHome: 2 of 3\nLeft behind: Ben" }, { stdin: "Ali\nBen\nboard\nAli\nBen\ndone\nBen\nAli\nhome", out: "Ali on board\nBen on board\nOn board: 2 of 2\nEveryone is here\nBen back on\nAli back on\nHome: 2 of 2\nNobody left behind" }],
        hidden: [{ stdin: SLIPS + OUT_R + "Eve\nCara\nhome", out: OUT_R_TEXT + "\nEve back on\nCara did not come with us\nHome: 1 of 3\nLeft behind: Ali, Ben" }, { stdin: "board\ndone\nhome", out: "On board: 0 of 0\nEveryone is here\nHome: 0 of 0\nNobody left behind" }, { stdin: SLIPS + OUT_R + "home", out: OUT_R_TEXT + "\nHome: 0 of 3\nLeft behind: Ali, Ben, Eve" }, { stdin: "Fay\nGus\nboard\nGus\ndone\nFay\ngus\nGus\nGus\nhome", out: "Gus on board\nOn board: 1 of 2\nStill to come: Fay\nFay did not come with us\ngus did not come with us\nGus back on\nGus is already back on\nHome: 1 of 1\nNobody left behind" }],
        rules: [uses(/string\s+\w+\s*\(\s*HashSet\s*<\s*string\s*>\s*\w+\s*\)/, "Write string InSlipOrder(HashSet<string> set) and use it for both lists.", "method")],
        hints: ["Check the morning set first: if (!onBoard.Contains(name)) … else if (back.Add(name)) … else ….", "Who is left behind is the morning set except the evening one: copy onBoard into a new set and call ExceptWith(back).", "The method can read slipOrder from the main program, the way box-office methods read the seating plan: walk it, keep the names the set contains, and return string.Join(\", \", names)."],
        answer: u4rc }
    ] };

  /* ================================================================
     Unit 4 (4.8) · the pumpkin weigh-in: tuples sorted and searched
     ================================================================ */
  var u4pread = [
    'var entries = new List<(string name, int grams)>();',
    'string line = Console.ReadLine();',
    'while (line != "done")',
    '{',
    '    string[] p = line.Split(\' \');',
    '    entries.Add((p[0], int.Parse(p[1])));',
    '    line = Console.ReadLine();',
    '}',
    'entries.Sort((a, b) => a.grams != b.grams ? b.grams.CompareTo(a.grams) : string.CompareOrdinal(a.name, b.name));',
    'if (entries.Count == 0) Console.WriteLine("No entries");'];
  var u4pplace = [
    'string Place(int i)',
    '{',
    '    int first = FirstWith(entries[i].grams);',
    '    bool shared = first + 1 < entries.Count && entries[first + 1].grams == entries[i].grams;',
    '    return shared ? $"{first + 1}=" : $"{first + 1}";',
    '}',
    'int FirstWith(int grams)',
    '{',
    '    for (int i = 0; i < entries.Count; i++)',
    '        if (entries[i].grams == grams) return i;',
    '    return -1;',
    '}'];
  var u4pfind = [
    'int Find(string name)',
    '{',
    '    for (int i = 0; i < entries.Count; i++)',
    '        if (entries[i].name == name) return i;',
    '    return -1;',
    '}'];
  var u4pa = src.apply(null, u4pread.concat([
    'for (int i = 0; i < entries.Count; i++) Console.WriteLine($"{i + 1} {entries[i].name} {entries[i].grams / 1000m:F3} kg");']));
  var u4pb = src.apply(null, u4pread.concat([
    'for (int i = 0; i < entries.Count; i++) Console.WriteLine($"{Place(i)} {entries[i].name} {entries[i].grams / 1000m:F3} kg");',
    ''], u4pplace));
  var u4pc = src.apply(null, u4pread.concat([
    'for (int i = 0; i < entries.Count; i++) Console.WriteLine($"{Place(i)} {entries[i].name} {entries[i].grams / 1000m:F3} kg");',
    '',
    'line = Console.ReadLine();',
    'while (line != "end")',
    '{',
    '    int at = Find(line);',
    '    if (at < 0) Console.WriteLine($"{line} did not enter");',
    '    else Console.WriteLine($"{line}: {Place(at)} with {entries[at].grams / 1000m:F3} kg");',
    '    line = Console.ReadLine();',
    '}',
    ''], u4pplace, u4pfind));
  var u4pd = src.apply(null, u4pread.concat([
    'for (int i = 0; i < entries.Count; i++) Console.WriteLine($"{Place(i)} {entries[i].name} {entries[i].grams / 1000m:F3} kg");',
    '',
    'line = Console.ReadLine();',
    'while (line != "end")',
    '{',
    '    if (line.StartsWith("weigh "))',
    '    {',
    '        int grams = int.Parse(line.Substring(6));',
    '        int at = FirstAtMost(grams);',
    '        bool tie = at < entries.Count && entries[at].grams == grams;',
    '        Console.WriteLine($"{grams / 1000m:F3} kg would come {at + 1}{(tie ? "=" : "")}");',
    '    }',
    '    else',
    '    {',
    '        int at = Find(line);',
    '        if (at < 0) Console.WriteLine($"{line} did not enter");',
    '        else Console.WriteLine($"{line}: {Place(at)} with {entries[at].grams / 1000m:F3} kg");',
    '    }',
    '    line = Console.ReadLine();',
    '}',
    ''], u4pplace, u4pfind, [
    'int FirstAtMost(int grams)',
    '{',
    '    int lo = 0, hi = entries.Count;',
    '    while (lo < hi)',
    '    {',
    '        int mid = (lo + hi) / 2;',
    '        if (entries[mid].grams > grams) lo = mid + 1;',
    '        else hi = mid;',
    '    }',
    '    return lo;',
    '}']));
  var PK = "Pat 41250\nSam 30100\nKit 12000\nAnn 30100\ndone\n";
  var PK_A = "1 Pat 41.250 kg\n2 Ann 30.100 kg\n3 Sam 30.100 kg\n4 Kit 12.000 kg";
  var PK_B = "1 Pat 41.250 kg\n2= Ann 30.100 kg\n2= Sam 30.100 kg\n4 Kit 12.000 kg";
  var PK3 = "Bea 500\nAl 500\nCy 500\ndone\n", PK3_B = "1= Al 0.500 kg\n1= Bea 0.500 kg\n1= Cy 0.500 kg";
  var PK4 = "Max 100000\nLiz 99999\nRon 100001\nTed 7\ndone\n", PK4_T = "1 Ron 100.001 kg\n2 Max 100.000 kg\n3 Liz 99.999 kg\n4 Ted 0.007 kg";
  W["wp-u4-pumpkin-weigh-in"] = { unit: "U4", lesson: "4.8", title: "The pumpkin weigh-in", hours: "1–2 hours",
    brief: [
      "Every October the allotment society weighs its giant pumpkins on the scales outside the shed. The secretary writes the weights on a clipboard, and every year somebody argues about who came where, especially when two pumpkins weigh exactly the same.",
      "You are going to write the results program. It sorts the entries heaviest first, gives tied pumpkins a shared place, looks up any grower, and tells a latecomer where their pumpkin would have come, with a binary search that halves the table each time. The entries are a list of tuples; the rest is sorting and searching from lesson 4.8."
    ],
    skills: ["sorting", "searching", "tuple", "list", "methods"],
    reward: { xp: 50, gold: 6, hp: 0 },
    reflect: ["Why must the table be sorted before the binary search in step 4 can work, and what would it answer if it were not?", "Your step 3 search looks at every entry. When would that be too slow, and what would you change?", "Two pumpkins tie on weight. Is a shared place fairer than sorting by name, and how would you change the program if the society chose the other rule?"],
    steps: [
      { id: "wp-u4-pumpkin-weigh-in-1", title: "The results table", tier: "warm-up", minutes: 20, concepts: ["sorting", "tuple"], requires: ["list", "input-loop"],
        statement: ["Read entries until `done`, one per line: a grower's name (one word) and the weight in grams, `Pat 41250`.", "Keep them in a `List<(string name, int grams)>`, sort them heaviest first (on a tie, by name in alphabetical order) and print the table with the weight in kilograms to three places:", { code: { lang: "", src: "1 Pat 41.250 kg\n2 Ann 30.100 kg\n3 Sam 30.100 kg\n4 Kit 12.000 kg" } }, "With no entries print `No entries`."],
        starter: "var entries = new List<(string name, int grams)>();\nstring line = Console.ReadLine();\n\n// Read every entry until done, sort heaviest first, then print the table.\n",
        examples: [{ stdin: PK, out: PK_A }, { stdin: "done", out: "No entries" }],
        hidden: [{ stdin: "Jo 8750\ndone", out: "1 Jo 8.750 kg" }, { stdin: PK3, out: "1 Al 0.500 kg\n2 Bea 0.500 kg\n3 Cy 0.500 kg" }, { stdin: PK4, out: PK4_T }],
        rules: [uses(/\.Sort\s*\(/, "Sort the list with a comparison.", "sort")],
        hints: ["line.Split(' ') gives the name and the grams; add them to the list as one tuple: entries.Add((p[0], int.Parse(p[1])));", "entries.Sort((a, b) => …) with b.grams.CompareTo(a.grams) puts the heaviest first; when the grams are equal, compare the names instead (string.CompareOrdinal(a.name, b.name)).", "grams / 1000m is the weight in kilograms as a decimal; :F3 shows three places."],
        answer: u4pa },
      { id: "wp-u4-pumpkin-weigh-in-2", title: "Shared places", tier: "core", minutes: 25, concepts: ["searching"], requires: ["sorting", "methods"],
        statement: ["Pumpkins of the same weight share a place, and the place after them is skipped, so the table above becomes:", { code: { lang: "", src: "1 Pat 41.250 kg\n2= Ann 30.100 kg\n2= Sam 30.100 kg\n4 Kit 12.000 kg" } }, "A shared place gets an `=`. Keep the tied names in alphabetical order.", "Write `int FirstWith(int grams)`, a linear search for the first entry of that weight, and `string Place(int i)` that uses it."],
        starter: next(u4pa, "print each place with a method Place(i) that finds the first entry of the same weight with FirstWith(grams)."),
        examples: [{ stdin: PK, out: PK_B }, { stdin: PK3, out: PK3_B }],
        hidden: [{ stdin: "done", out: "No entries" }, { stdin: "Uma 2000\nVic 1000\nWes 1000\ndone", out: "1 Uma 2.000 kg\n2= Vic 1.000 kg\n2= Wes 1.000 kg" }, { stdin: PK4, out: PK4_T }, { stdin: "Jo 8750\ndone", out: "1 Jo 8.750 kg" }],
        rules: [uses(/int\s+FirstWith\s*\(\s*int\s+\w+\s*\)/, "Write int FirstWith(int grams), a linear search.", "firstwith")],
        hints: ["The list is sorted, so every pumpkin of the same weight sits together; the first one's index plus 1 is their place.", "FirstWith walks the list from 0 and returns the first i whose grams match (and -1 if none does, though here one always will).", "The place is shared when the entry just after the first one has the same weight: first + 1 < entries.Count && entries[first + 1].grams == grams."],
        answer: u4pb },
      { id: "wp-u4-pumpkin-weigh-in-3", title: "Look up a grower", tier: "core", minutes: 20, concepts: ["searching", "return"], requires: ["tuple", "while"],
        statement: ["After the table, read growers' names until `end` and answer each one:", { code: { lang: "", src: "Sam: 2= with 30.100 kg\nZed did not enter" } }, "Names match exactly. Write `int Find(string name)`, which returns the entry's index or -1."],
        starter: next(u4pb, "read names until `end` and look each one up with int Find(string name), which returns -1 when there is no such grower."),
        examples: [{ stdin: PK + "Sam\nPat\nZed\nend", out: PK_B + "\nSam: 2= with 30.100 kg\nPat: 1 with 41.250 kg\nZed did not enter" }, { stdin: "done\nPat\nend", out: "No entries\nPat did not enter" }],
        hidden: [{ stdin: PK + "kit\nKit\nend", out: PK_B + "\nkit did not enter\nKit: 4 with 12.000 kg" }, { stdin: PK3 + "Cy\nend", out: PK3_B + "\nCy: 1= with 0.500 kg" }, { stdin: PK + "end", out: PK_B }],
        rules: [uses(/int\s+Find\s*\(\s*string\s+\w+\s*\)/, "Write int Find(string name).", "find")],
        hints: ["The line after done is the first name: read it before the loop, as you did for the entries.", "Find is FirstWith again, comparing names instead of weights; -1 means not found, because no index is ever -1.", "Reuse Place(at) so a grower's place matches the table exactly."],
        answer: u4pc },
      { id: "wp-u4-pumpkin-weigh-in-4", title: "Where would it come?", tier: "stretch", minutes: 25, concepts: ["searching", "sorting"], requires: ["int-division", "while"],
        statement: ["A latecomer types `weigh 35000`. Say where a pumpkin of that weight would have come, without adding it:", { code: { lang: "", src: "35.000 kg would come 2\n30.100 kg would come 2=" } }, "It comes just after every heavier pumpkin, and shares the place (`=`) if one already weighs exactly the same.", "Find the spot with a binary search of your own, `int FirstAtMost(int grams)`: the index of the first entry that weighs no more than `grams` (`entries.Count` if every one is heavier)."],
        starter: next(u4pc, "answer `weigh N` lines with a binary search, int FirstAtMost(int grams), that halves the range each time."),
        examples: [{ stdin: PK + "weigh 35000\nweigh 30100\nweigh 50000\nend", out: PK_B + "\n35.000 kg would come 2\n30.100 kg would come 2=\n50.000 kg would come 1" }, { stdin: "done\nweigh 5000\nend", out: "No entries\n5.000 kg would come 1" }],
        hidden: [{ stdin: PK + "weigh 100\nweigh 12000\nAnn\nend", out: PK_B + "\n0.100 kg would come 5\n12.000 kg would come 4=\nAnn: 2= with 30.100 kg" }, { stdin: PK3 + "weigh 500\nweigh 501\nweigh 499\nend", out: PK3_B + "\n0.500 kg would come 1=\n0.501 kg would come 1\n0.499 kg would come 4" }, { stdin: PK4 + "weigh 100000\nweigh 99998\nTed\nend", out: PK4_T + "\n100.000 kg would come 2=\n99.998 kg would come 4\nTed: 4 with 0.007 kg" }],
        rules: [uses(/\bmid\b/, "Halve the range with a binary search of your own (lo, hi and mid).", "binary")],
        hints: ["Keep a range lo to hi, starting at 0 and entries.Count; the answer is always somewhere inside it.", "Look at mid = (lo + hi) / 2: if that pumpkin is heavier than grams, the answer is after it (lo = mid + 1); otherwise it is mid or before it (hi = mid).", "Stop when lo == hi: that is the index. The place is lo + 1, shared when lo < entries.Count and entries[lo].grams == grams."],
        answer: u4pd }
    ] };

  /* ================================================================
     Unit 5 (5.3) · the quiz night scoreboard: Split, alignment, formats
     ================================================================ */
  var u5qread = [
    'var teams = new List<(string name, int[] scores, int total)>();',
    'string line = Console.ReadLine();',
    'while (line != "end")',
    '{',
    '    string[] f = line.Split(\',\');',
    '    int[] scores = new int[f.Length - 1];',
    '    int total = 0;',
    '    for (int i = 0; i < scores.Length; i++)',
    '    {',
    '        scores[i] = int.Parse(f[i + 1]);',
    '        total += scores[i];',
    '    }',
    '    teams.Add((f[0].Trim(), scores, total));',
    '    line = Console.ReadLine();',
    '}',
    'if (teams.Count == 0)',
    '{',
    '    Console.WriteLine("No teams");',
    '    return;',
    '}'];
  var u5qtable = [
    'int rounds = teams[0].scores.Length;',
    'string head = $"{"Team",-24}";',
    'for (int r = 1; r <= rounds; r++) head += $"{"R" + r,4}";',
    'Console.WriteLine(head + $"{"Total",7}");',
    'foreach (var (name, scores, total) in teams)',
    '{',
    '    string row = $"{name,-24}";',
    '    foreach (int s in scores) row += $"{s,4}";',
    '    Console.WriteLine(row + $"{total,7}");',
    '}'];
  var u5qsort = 'teams.Sort((a, b) => a.total != b.total ? b.total.CompareTo(a.total) : string.CompareOrdinal(a.name, b.name));';
  var u5qwin = [
    'var winners = new List<string>();',
    'foreach (var t in teams)',
    '    if (t.total == teams[0].total) winners.Add(t.name);',
    'int most = rounds * 10;',
    'decimal share = (decimal)teams[0].total / most;',
    'Console.WriteLine($"{(winners.Count == 1 ? "Winners" : "Joint winners")}: {string.Join(" and ", winners)}, {teams[0].total} out of {most} ({share:P0})");'];
  var u5qa = src(
    'string line = Console.ReadLine();',
    'int teams = 0;',
    'while (line != "end")',
    '{',
    '    string[] f = line.Split(\',\');',
    '    string team = f[0].Trim();',
    '    int total = 0;',
    '    for (int i = 1; i < f.Length; i++) total += int.Parse(f[i]);',
    '    Console.WriteLine($"{team}: {total}");',
    '    teams++;',
    '    line = Console.ReadLine();',
    '}',
    'Console.WriteLine(teams == 1 ? "1 team" : $"{teams} teams");');
  var u5qb = src.apply(null, u5qread.concat(u5qtable));
  var u5qc = src.apply(null, u5qread.concat([u5qsort], u5qtable, u5qwin));
  var u5qd = src.apply(null, u5qread.concat([u5qsort], u5qtable, [
    'string avgRow = $"{"Average",-24}";',
    'int hardest = 0;',
    'decimal hardestAvg = 0;',
    'for (int r = 0; r < rounds; r++)',
    '{',
    '    int sum = 0;',
    '    foreach (var t in teams) sum += t.scores[r];',
    '    decimal avg = (decimal)sum / teams.Count;',
    '    avgRow += $"{avg,4:F1}";',
    '    if (r == 0 || avg < hardestAvg)',
    '    {',
    '        hardest = r;',
    '        hardestAvg = avg;',
    '    }',
    '}',
    'int all = 0;',
    'foreach (var t in teams) all += t.total;',
    'Console.WriteLine(avgRow + $"{(decimal)all / teams.Count,7:F1}");'], u5qwin, [
    'Console.WriteLine($"Hardest round: R{hardest + 1} (average {hardestAvg:F1})");']));
  var QZ = "Quiz Team Aguilera,6,5,8,6\nThe Quizzly Bears,8,7,9,8\nUniversally Challenged,9,8,6,7\nend";
  var QZ2 = "Les Quizerables, 7, 9, 10\nAgatha Quiztie,10,8,8\nend";
  var QZ5 = "Tequila Mockingbird,0,4\nThe Brainy Bunch,5,5\nPop Quiz Hotshots,10,0\nTrivia Newton John,3,6\nNorfolk Enchants,2,7\nend";
  var QZ_T = "Team                      R1  R2  R3  R4  Total\nThe Quizzly Bears          8   7   9   8     32\nUniversally Challenged     9   8   6   7     30\nQuiz Team Aguilera         6   5   8   6     25";
  var QZ2_T = "Team                      R1  R2  R3  Total\nAgatha Quiztie            10   8   8     26\nLes Quizerables            7   9  10     26";
  var QZ5_T = "Team                      R1  R2  Total\nPop Quiz Hotshots         10   0     10\nThe Brainy Bunch           5   5     10\nNorfolk Enchants           2   7      9\nTrivia Newton John         3   6      9\nTequila Mockingbird        0   4      4";
  var QZ_W = "Winners: The Quizzly Bears, 32 out of 40 (80%)", QZ2_W = "Joint winners: Agatha Quiztie and Les Quizerables, 26 out of 30 (87%)", QZ5_W = "Joint winners: Pop Quiz Hotshots and The Brainy Bunch, 10 out of 20 (50%)";
  W["wp-u5-quiz-night"] = { unit: "U5", lesson: "5.3", title: "The quiz night scoreboard", hours: "1–2 hours",
    brief: [
      "The Red Lion runs a quiz every Thursday. The quizmaster types each team's round scores into his phone as `Team name,8,7,9,6`, and at the end of the night he squints at the list and tries to add them up in his head while everyone waits.",
      "You are going to write the scoreboard. It splits each line into the team and its scores, prints a table whose columns line up however long the team names are, announces the winners with their share of the marks, and adds a row of averages that shows which round floored everybody. It is unit 5's first three lessons: string methods, `Split` and `Join`, and number formats with alignment."
    ],
    skills: ["split", "string-methods", "align", "format-numbers", "join", "sorting"],
    reward: { xp: 50, gold: 6, hp: 0 },
    reflect: ["What went wrong the first time a column did not line up, and how did the width in `{name,-24}` fix it?", "Why is the share worked out as a decimal before the `P0` format, and what would `32 / 40` give with two ints?", "The quizmaster wants a joker round that scores double. Which lines of your program would change?"],
    steps: [
      { id: "wp-u5-quiz-night-1", title: "Add up each team", tier: "warm-up", minutes: 15, concepts: ["split", "string-methods"], requires: ["input-loop", "parse"],
        statement: ["Read lines until `end`. Each is a team's name, then its score for each round, all separated by commas: `The Quizzly Bears,8,7,9,8`. There may be spaces after a comma.", "Print each team's name and total, then how many teams played:", { code: { lang: "", src: "The Quizzly Bears: 32\nUniversally Challenged: 30\n2 teams" } }, "Use `1 team` for one."],
        starter: "string line = Console.ReadLine();\nint teams = 0;\n\n// Until end: split the line at the commas, add up the scores, print the team's total.\n",
        examples: [{ stdin: QZ, out: "Quiz Team Aguilera: 25\nThe Quizzly Bears: 32\nUniversally Challenged: 30\n3 teams" }, { stdin: "end", out: "0 teams" }],
        hidden: [{ stdin: "Solo,10\nend", out: "Solo: 10\n1 team" }, { stdin: QZ2, out: "Les Quizerables: 26\nAgatha Quiztie: 26\n2 teams" }, { stdin: QZ5, out: "Tequila Mockingbird: 4\nThe Brainy Bunch: 10\nPop Quiz Hotshots: 10\nTrivia Newton John: 9\nNorfolk Enchants: 9\n5 teams" }],
        rules: [uses(/\.Split\s*\(/, "Split each line at the commas.", "split")],
        hints: ["string[] f = line.Split(','); the name is f[0] and the scores are f[1] onwards.", "A for loop from 1 to f.Length - 1 adds the scores: total += int.Parse(f[i]);", "int.Parse(\" 7\") is happy with a space in front, so only the name needs Trim()."],
        answer: u5qa },
      { id: "wp-u5-quiz-night-2", title: "The scoreboard", tier: "core", minutes: 25, concepts: ["align", "format-numbers"], requires: ["split", "list"],
        statement: ["Keep the teams in a `List<(string name, int[] scores, int total)>` and print them as a table, in the order they were typed. Every team played the same number of rounds; names are at most 22 characters.", "The name is left-aligned in 24 characters, each round's score right-aligned in 4, and the total right-aligned in 7. The heading row uses the same widths, with `R1`, `R2` … for the rounds:", { code: { lang: "", src: "Team                      R1  R2  R3  R4  Total\nThe Quizzly Bears          8   7   9   8     32\nUniversally Challenged     9   8   6   7     30" } }, "With no teams print only `No teams`."],
        starter: next(u5qa, "keep the teams in a list of tuples, then print a heading row and one lined-up row for each team."),
        examples: [{ stdin: QZ, out: "Team                      R1  R2  R3  R4  Total\nQuiz Team Aguilera         6   5   8   6     25\nThe Quizzly Bears          8   7   9   8     32\nUniversally Challenged     9   8   6   7     30" }, { stdin: "end", out: "No teams" }],
        hidden: [{ stdin: "Solo,10\nend", out: "Team                      R1  Total\nSolo                      10     10" }, { stdin: QZ2, out: "Team                      R1  R2  R3  Total\nLes Quizerables            7   9  10     26\nAgatha Quiztie            10   8   8     26" }, { stdin: QZ5, out: "Team                      R1  R2  Total\nTequila Mockingbird        0   4      4\nThe Brainy Bunch           5   5     10\nPop Quiz Hotshots         10   0     10\nTrivia Newton John         3   6      9\nNorfolk Enchants           2   7      9" }],
        rules: [uses(/\{\s*\w+\s*,\s*-\s*24\s*\}/, "Left-align the name in the braces: {name,-24}.", "align")],
        hints: ["In $\"…\" a width goes after a comma: {name,-24} pads on the right to 24, {s,4} pads on the left to 4.", "Build each row as a string: start with the name, add $\"{s,4}\" for every score, then the total.", "The heading is the same widths: $\"{\"Team\",-24}\", then $\"{\"R\" + r,4}\" for r from 1, then $\"{\"Total\",7}\"."],
        answer: u5qb },
      { id: "wp-u5-quiz-night-3", title: "And the winners are", tier: "core", minutes: 25, concepts: ["format-numbers", "join"], requires: ["sorting", "tuple"],
        statement: ["Sort the table by total, highest first; teams on the same total go in alphabetical order.", "Under the table announce the winners, their total, the most anyone could score (10 a round) and their share as a whole percentage:", { code: { lang: "", src: "Winners: The Quizzly Bears, 32 out of 40 (80%)" } }, "If several teams share the top total, name them all, joined with ` and `: `Joint winners: Agatha Quiztie and Les Quizerables, 26 out of 30 (87%)`."],
        starter: next(u5qb, "sort the teams by total, then print the winners with their share as a percentage."),
        examples: [{ stdin: QZ, out: QZ_T + "\n" + QZ_W }, { stdin: QZ2, out: QZ2_T + "\n" + QZ2_W }],
        hidden: [{ stdin: "end", out: "No teams" }, { stdin: "Solo,10\nend", out: "Team                      R1  Total\nSolo                      10     10\nWinners: Solo, 10 out of 10 (100%)" }, { stdin: QZ5, out: QZ5_T + "\n" + QZ5_W }],
        rules: [uses(/:P0/, "Format the share with P0.", "percent"), uses(/string\.Join\s*\(/, "Join the winners' names with string.Join.", "join")],
        hints: ["teams.Sort((a, b) => …): compare b.total with a.total first, and the names (string.CompareOrdinal) when the totals are equal.", "After sorting, the winners are every team whose total equals teams[0].total; collect their names in a List<string>.", "P0 multiplies by 100 for you, so give it the fraction: (decimal)teams[0].total / most, never 32 / 40 with two ints."],
        answer: u5qc },
      { id: "wp-u5-quiz-night-4", title: "Which round was hardest?", tier: "stretch", minutes: 25, concepts: ["format-numbers", "align"], requires: ["decimal", "casting"],
        statement: ["Straight after the team rows, add a row of averages: `Average` in 24, each round's average score in 4 with one decimal place, and the average total in 7 with one place.", "After the winners, name the round with the lowest average (the first on a tie):", { code: { lang: "", src: "Average                  7.7 6.7 7.7 7.7   29.0\nWinners: The Quizzly Bears, 32 out of 40 (80%)\nHardest round: R2 (average 6.7)" } }],
        starter: next(u5qc, "a row of averages under the table, and the hardest round after the winners."),
        examples: [{ stdin: QZ, out: QZ_T + "\nAverage                  7.7 6.7 7.7 7.0   29.0\n" + QZ_W + "\nHardest round: R2 (average 6.7)" }, { stdin: QZ2, out: QZ2_T + "\nAverage                  8.5 8.5 9.0   26.0\n" + QZ2_W + "\nHardest round: R1 (average 8.5)" }],
        hidden: [{ stdin: "end", out: "No teams" }, { stdin: "Solo,10\nend", out: "Team                      R1  Total\nSolo                      10     10\nAverage                 10.0   10.0\nWinners: Solo, 10 out of 10 (100%)\nHardest round: R1 (average 10.0)" }, { stdin: QZ5, out: QZ5_T + "\nAverage                  4.0 4.4    8.4\n" + QZ5_W + "\nHardest round: R1 (average 4.0)" }],
        rules: [uses(/:F1/, "Show the averages with one decimal place (F1).", "f1")],
        hints: ["Round r's average is the sum of t.scores[r] over every team, divided by teams.Count. Make it a decimal first, or 23 / 3 is 7.", "Width and format go together in one hole: {avg,4:F1} is one decimal place, right-aligned in 4.", "Track the lowest average as you go: take round 0 first, then any round whose average is strictly lower."],
        answer: u5qd }
    ] };

  /* ================================================================
     Unit 5 (5.6) · the record shop: TryParse, cultures, comparison
     ================================================================ */
  var u5rhead = [
    'using System.Globalization;',
    '',
    'var records = new List<(string artist, string title, decimal price)>();',
    'int number = 0;',
    'string line = Console.ReadLine();',
    'while (line != "end")',
    '{',
    '    number++;'];
  var u5rparse = [
    '    string[] f = line.Split(\'|\');',
    '    if (f.Length != 3) Console.WriteLine($"Line {number} skipped: expected Artist|Title|Price");',
    '    else if (!decimal.TryParse(f[2], NumberStyles.AllowDecimalPoint, culture, out decimal price) || price <= 0) Console.WriteLine($"Line {number} skipped: bad price \\"{f[2]}\\"");',
    '    else records.Add((f[0].Trim(), f[1].Trim(), price));',
    '    line = Console.ReadLine();',
    '}',
    'decimal worth = 0;',
    'foreach (var r in records) worth += r.price;',
    'Console.WriteLine($"{records.Count} {(records.Count == 1 ? "record" : "records")} worth £{worth:F2}");'];
  var u5rde = [
    '    bool german = line.StartsWith("de:");',
    '    if (german) line = line.Substring(3);',
    '    CultureInfo culture = german ? new CultureInfo("de-DE") : CultureInfo.InvariantCulture;'];
  var u5rfind = [
    '    if (line.StartsWith("find "))',
    '    {',
    '        string who = line.Substring(5).Trim();',
    '        int found = 0;',
    '        foreach (var r in records)',
    '        {',
    '            if (string.Equals(r.artist, who, StringComparison.OrdinalIgnoreCase))',
    '            {',
    '                Console.WriteLine($"{r.artist}: {r.title} £{r.price:F2}");',
    '                found++;',
    '            }',
    '        }',
    '        if (found == 0) Console.WriteLine($"No records by {who}");',
    '    }'];
  var u5ra = src.apply(null, u5rhead.concat(['    CultureInfo culture = CultureInfo.InvariantCulture;'], u5rparse));
  var u5rb = src.apply(null, u5rhead.concat(u5rde, u5rparse));
  var u5rc = src.apply(null, u5rhead.concat(u5rde, u5rparse, [
    '',
    'line = Console.ReadLine();',
    'while (line != "done")',
    '{'], u5rfind, [
    '    line = Console.ReadLine();',
    '}']));
  var u5rd = src.apply(null, u5rhead.concat(u5rde, u5rparse, [
    '',
    'line = Console.ReadLine();',
    'while (line != "done")',
    '{'], u5rfind, [
    '    else if (line == "racks") PrintRacks();',
    '    line = Console.ReadLine();',
    '}',
    '',
    'void PrintRacks()',
    '{',
    '    if (records.Count == 0)',
    '    {',
    '        Console.WriteLine("The racks are empty");',
    '        return;',
    '    }',
    '    var sorted = new List<(string artist, string title, decimal price)>(records);',
    '    sorted.Sort((a, b) =>',
    '    {',
    '        int byArtist = string.Compare(FilingName(a.artist), FilingName(b.artist), StringComparison.OrdinalIgnoreCase);',
    '        return byArtist != 0 ? byArtist : string.Compare(a.title, b.title, StringComparison.OrdinalIgnoreCase);',
    '    });',
    '    foreach (var r in sorted) Console.WriteLine($"{FilingName(r.artist).Substring(0, 1).ToUpperInvariant()}  {r.artist} - {r.title}");',
    '}',
    'string FilingName(string artist) => artist.StartsWith("The ", StringComparison.OrdinalIgnoreCase) ? artist.Substring(4) : artist;']));
  var RS1 = "Blur|Parklife|12.50\nThe Beatles|Abbey Road|20\nblur|The Great Escape|9.99\nRadiohead|OK Computer|twelve\nPulp|Different Class\nthe Cure|Disintegration|15.00";
  var RS1_OUT = "Line 4 skipped: bad price \"twelve\"\nLine 5 skipped: expected Artist|Title|Price\n4 records worth £57.49";
  var RS2 = RS1 + "\nde:Kraftwerk|Autobahn|18,99\nde:Can|Tago Mago|zwanzig\nPortishead|Dummy|18,99";
  var RS2_OUT = "Line 4 skipped: bad price \"twelve\"\nLine 5 skipped: expected Artist|Title|Price\nLine 8 skipped: bad price \"zwanzig\"\nLine 9 skipped: bad price \"18,99\"\n5 records worth £76.48";
  W["wp-u5-record-shop"] = { unit: "U5", lesson: "5.6", title: "The record shop", hours: "1–2 hours",
    brief: [
      "Spin City Records, down a side street off the market square, has bought two crates of second-hand vinyl: one from a house clearance in Leeds and one from a dealer in Cologne. The owner has typed both stock lists into one file, and it is a mess of capital letters, missing prices and German commas.",
      "You are going to write the program that reads it. It refuses the lines it cannot trust and says why, reads the German prices the German way, finds an artist however their name was typed, and prints the order the records go in the racks, where The Beatles are filed under B. It is unit 5 up to 5.6: `TryParse`, cultures and comparing text the way people expect."
    ],
    skills: ["tryparse", "culture", "comparison", "split", "string-methods", "sorting"],
    reward: { xp: 50, gold: 6, hp: 0 },
    reflect: ["`18,99` was refused from Leeds but read as £18.99 from Cologne. What would `decimal.Parse(\"18,99\")` have given with no culture at all, and why is that worse than an error?", "Why compare artists with `StringComparison.OrdinalIgnoreCase` rather than `==` on `ToLower()` copies?", "Where else does a shop file things under a name that is not quite the name printed, and how would `FilingName` grow to handle it?"],
    steps: [
      { id: "wp-u5-record-shop-1", title: "Read the crate", tier: "warm-up", minutes: 20, concepts: ["tryparse", "culture"], requires: ["split", "list"],
        statement: ["Read the stock list until `end`, one record a line: `Artist|Title|Price`, the price in pounds with a dot for the decimal point and no thousands separator.", "Skip a bad line and say why, numbering lines from 1:", { ul: ["not exactly three fields: `Line 5 skipped: expected Artist|Title|Price`", "a price that is not a number above 0: `Line 4 skipped: bad price \"twelve\"`"] }, "Keep the good records in a list (artist and title trimmed) and finish with `4 records worth £57.49` (`1 record` for one).", "Read the price with `decimal.TryParse`, `NumberStyles.AllowDecimalPoint` and `CultureInfo.InvariantCulture`."],
        starter: "using System.Globalization;\n\nvar records = new List<(string artist, string title, decimal price)>();\nstring line = Console.ReadLine();\n\n// Until end: split at '|', check the fields and the price, keep the good records.\n",
        examples: [{ stdin: RS1 + "\nend", out: RS1_OUT }, { stdin: "end", out: "0 records worth £0.00" }],
        hidden: [{ stdin: "Oasis|Definitely Maybe|11.5\nend", out: "1 record worth £11.50" }, { stdin: "Suede|Suede|0\nElbow|Seldom Seen Kid|-4.00\nMuse|Absolution|£9.00\nend", out: "Line 1 skipped: bad price \"0\"\nLine 2 skipped: bad price \"-4.00\"\nLine 3 skipped: bad price \"£9.00\"\n0 records worth £0.00" }, { stdin: "Blur|Parklife|12.50|signed\n|\nKeane|Hopes and Fears|7.25\nend", out: "Line 1 skipped: expected Artist|Title|Price\nLine 2 skipped: expected Artist|Title|Price\n1 record worth £7.25" }],
        rules: [uses(/TryParse/, "Use TryParse, so a bad price never throws.", "tryparse"), uses(/InvariantCulture/, "Read the price with CultureInfo.InvariantCulture.", "invariant")],
        hints: ["line.Split('|') must give exactly three parts; check that before you touch f[2].", "decimal.TryParse(f[2], NumberStyles.AllowDecimalPoint, CultureInfo.InvariantCulture, out decimal price) is false for \"twelve\", \"-4.00\" and \"£9.00\".", "Count every line, good or bad, before you test it, so the numbers match the file."],
        answer: u5ra },
      { id: "wp-u5-record-shop-2", title: "The German crate", tier: "core", minutes: 20, concepts: ["culture"], requires: ["tryparse", "string-methods"],
        statement: ["The Cologne dealer's lines start with `de:` and write prices the German way, with a comma for the decimal point: `de:Kraftwerk|Autobahn|18,99` is £18.99.", "Take the `de:` off and read that line's price with the `de-DE` culture; read every other line with the invariant culture, as before.", "`18,99` on an ordinary line is still a bad price."],
        starter: next(u5ra, "lines starting `de:` lose the prefix and have their price read with new CultureInfo(\"de-DE\")."),
        examples: [{ stdin: RS2 + "\nend", out: RS2_OUT }, { stdin: "de:Can|Tago Mago|21,00\nde:Neu!|Neu!|0,00\nend", out: "Line 2 skipped: bad price \"0,00\"\n1 record worth £21.00" }],
        hidden: [{ stdin: RS1 + "\nend", out: RS1_OUT }, { stdin: "end", out: "0 records worth £0.00" }, { stdin: "de:Nena|99 Luftballons|7\nde:Faust|IV\nde:Harmonia|Musik von Harmonia|0,99\nend", out: "Line 2 skipped: expected Artist|Title|Price\n2 records worth £7.99" }],
        rules: [uses(/de-DE/, "Read the German prices with the de-DE culture.", "german")],
        hints: ["line.StartsWith(\"de:\") tells you whose line it is; line.Substring(3) is the rest.", "Choose the culture once per line: CultureInfo culture = german ? new CultureInfo(\"de-DE\") : CultureInfo.InvariantCulture;", "Pass that culture to the same TryParse. In de-DE the comma is the decimal point, so \"18,99\" is 18.99, while the invariant culture refuses it."],
        answer: u5rb },
      { id: "wp-u5-record-shop-3", title: "Find an artist", tier: "core", minutes: 20, concepts: ["comparison"], requires: ["tuple", "foreach"],
        statement: ["After the summary, read commands until `done`. `find blur` lists every record whose artist is `blur` ignoring case, in stock-list order, spelled as it was typed:", { code: { lang: "", src: "Blur: Parklife £12.50\nblur: The Great Escape £9.99" } }, "If there are none print `No records by Oasis`. Compare with `StringComparison.OrdinalIgnoreCase`."],
        starter: next(u5rb, "read commands until `done`; `find NAME` lists that artist's records, ignoring case."),
        examples: [{ stdin: RS2 + "\nend\nfind BLUR\nfind Oasis\ndone", out: RS2_OUT + "\nBlur: Parklife £12.50\nblur: The Great Escape £9.99\nNo records by Oasis" }, { stdin: "end\nfind Blur\ndone", out: "0 records worth £0.00\nNo records by Blur" }],
        hidden: [{ stdin: RS2 + "\nend\nfind the beatles\nfind kraftwerk\nfind Beatles\ndone", out: RS2_OUT + "\nThe Beatles: Abbey Road £20.00\nKraftwerk: Autobahn £18.99\nNo records by Beatles" }, { stdin: RS1 + "\nend\ndone", out: RS1_OUT }, { stdin: "Bjork|Debut|8.00\nend\nfind BJORK\nfind bjor\ndone", out: "1 record worth £8.00\nBjork: Debut £8.00\nNo records by bjor" }],
        rules: [uses(/OrdinalIgnoreCase/, "Compare the artist with StringComparison.OrdinalIgnoreCase.", "ignorecase")],
        hints: ["The line after end is the first command; read it before the loop.", "line.Substring(5).Trim() is the artist asked for.", "string.Equals(r.artist, who, StringComparison.OrdinalIgnoreCase) is true for Blur and BLUR; count the matches so you know when there were none."],
        answer: u5rc },
      { id: "wp-u5-record-shop-4", title: "File them for the racks", tier: "stretch", minutes: 25, concepts: ["comparison", "sorting"], requires: ["methods", "string-methods"],
        statement: ["The command `racks` prints every record in rack order: by artist A–Z ignoring case and ignoring a leading `The ` (so The Beatles file under B), then by title, also ignoring case. Each line starts with the rack's letter in capitals and two spaces:", { code: { lang: "", src: "B  The Beatles - Abbey Road\nB  Blur - Parklife\nB  blur - The Great Escape\nC  the Cure - Disintegration\nK  Kraftwerk - Autobahn" } }, "With no records print `The racks are empty`. Write `string FilingName(string artist)` and sort a copy, so `find` still lists in stock-list order."],
        starter: next(u5rc, "a `racks` command that sorts a copy of the records with string FilingName(string artist), ignoring case and a leading \"The \"."),
        examples: [{ stdin: RS2 + "\nend\nracks\ndone", out: RS2_OUT + "\nB  The Beatles - Abbey Road\nB  Blur - Parklife\nB  blur - The Great Escape\nC  the Cure - Disintegration\nK  Kraftwerk - Autobahn" }, { stdin: "end\nracks\ndone", out: "0 records worth £0.00\nThe racks are empty" }],
        hidden: [{ stdin: "The The|Soul Mining|14.00\nTheatre of Hate|Westworld|6.00\nthe Smiths|The Queen Is Dead|16.00\nSlowdive|Souvlaki|13.00\nslowdive|Just for a Day|9.00\nend\nracks\nfind THE THE\ndone", out: "5 records worth £58.00\nS  slowdive - Just for a Day\nS  Slowdive - Souvlaki\nS  the Smiths - The Queen Is Dead\nT  The The - Soul Mining\nT  Theatre of Hate - Westworld\nThe The: Soul Mining £14.00" }, { stdin: RS1 + "\nend\nfind blur\nracks\ndone", out: RS1_OUT + "\nBlur: Parklife £12.50\nblur: The Great Escape £9.99\nB  The Beatles - Abbey Road\nB  Blur - Parklife\nB  blur - The Great Escape\nC  the Cure - Disintegration" }, { stdin: "de:Kraftwerk|Autobahn|18,99\nend\nracks\nracks\ndone", out: "1 record worth £18.99\nK  Kraftwerk - Autobahn\nK  Kraftwerk - Autobahn" }],
        rules: [uses(/string\s+FilingName\s*\(\s*string\s+\w+\s*\)/, "Write string FilingName(string artist).", "filing"), uses(/string\.Compare\s*\([^;]*StringComparison\.\w*IgnoreCase/, "Sort with string.Compare and a StringComparison that ignores case.", "compare")],
        hints: ["FilingName: if artist.StartsWith(\"The \", StringComparison.OrdinalIgnoreCase) return artist.Substring(4); otherwise the artist as it is.", "Sort a copy, new List<…>(records), comparing FilingName(a.artist) with FilingName(b.artist) by string.Compare(…, StringComparison.OrdinalIgnoreCase); when that is 0, compare the titles the same way.", "The rack letter is FilingName(r.artist).Substring(0, 1).ToUpperInvariant()."],
        answer: u5rd }
    ] };

  /* ================================================================
     Unit 6 (6.3) · the fridge list: a file read, changed and written
     ================================================================ */
  var u6fload = [
    'var items = new List<string>();',
    'if (File.Exists("shopping.txt"))',
    '{',
    '    foreach (string line in File.ReadAllLines("shopping.txt"))',
    '        if (line.Trim() != "") items.Add(line.Trim());',
    '}',
    'PrintList(items);'];
  var u6fprint = [
    'void PrintList(List<string> list)',
    '{',
    '    if (list.Count == 0) Console.WriteLine("The list is empty");',
    '    for (int i = 0; i < list.Count; i++) Console.WriteLine($"{i + 1}. {list[i]}");',
    '}'];
  var u6findex = [
    'int IndexOf(string item)',
    '{',
    '    for (int i = 0; i < items.Count; i++)',
    '        if (string.Equals(items[i], item, StringComparison.OrdinalIgnoreCase)) return i;',
    '    return -1;',
    '}'];
  /* the command loop; `got` gets extra lines in steps 3 and 4 */
  function u6fcmds(gotExtra) {
    return [
      'string command = Console.ReadLine();',
      'while (command != "done")',
      '{',
      '    if (command.StartsWith("add "))',
      '    {',
      '        string item = command.Substring(4).Trim();',
      '        if (IndexOf(item) >= 0) Console.WriteLine($"{item} is already on the list");',
      '        else',
      '        {',
      '            items.Add(item);',
      '            Console.WriteLine($"Added {item}");',
      '        }',
      '    }',
      '    else if (command.StartsWith("got "))',
      '    {',
      '        string item = command.Substring(4).Trim();',
      '        int at = IndexOf(item);',
      '        if (at < 0) Console.WriteLine($"{item} is not on the list");',
      '        else',
      '        {',
      '            Console.WriteLine($"Ticked off {items[at]}");'].concat(gotExtra, [
      '            items.RemoveAt(at);',
      '        }',
      '    }',
      '    command = Console.ReadLine();',
      '}',
      'File.WriteAllLines("shopping.txt", items);',
      'Console.WriteLine($"Saved {items.Count} {(items.Count == 1 ? "item" : "items")}");',
      'PrintList(new List<string>(File.ReadAllLines("shopping.txt")));']);
  }
  var u6fbought = [
    'if (File.Exists("bought.txt")) Console.WriteLine("Bought so far: " + string.Join(", ", File.ReadAllLines("bought.txt")));',
    'else Console.WriteLine("Nothing bought yet");'];
  var u6fa = src.apply(null, u6fload.concat([''], u6fprint));
  var u6fb = src.apply(null, u6fload.concat(u6fcmds([]), [''], u6fprint, u6findex));
  var u6fc = src.apply(null, u6fload.concat(u6fcmds(['            File.AppendAllText("bought.txt", items[at] + "\\n");']), u6fbought, [''], u6fprint, u6findex));
  var u6fd = src.apply(null, ['var gotToday = new List<string>();'].concat(u6fload, u6fcmds(['            File.AppendAllText("bought.txt", items[at] + "\\n");', '            gotToday.Add(items[at]);']), u6fbought, [
    'using (var writer = new StreamWriter("fridge.txt"))',
    '{',
    '    writer.WriteLine($"SHOPPING ({items.Count})");',
    '    foreach (string item in items) writer.WriteLine($"[ ] {item}");',
    '    if (gotToday.Count > 0) writer.WriteLine("Got today: " + string.Join(", ", gotToday));',
    '}',
    'Console.Write(File.ReadAllText("fridge.txt"));',
    ''], u6fprint, u6findex));
  var FL = { "shopping.txt": "milk\nbread\n\neggs\n" };
  var FL_B = { "shopping.txt": "milk\nbread\n\neggs\n", "bought.txt": "tea\ncoffee\n" };
  var FL_LIST = "1. milk\n2. bread\n3. eggs";
  var FL_CMDS = "add Cheese\nadd BREAD\ngot Milk\ngot jam\ndone";
  var FL_OUT = FL_LIST + "\nAdded Cheese\nBREAD is already on the list\nTicked off milk\njam is not on the list\nSaved 3 items\n1. bread\n2. eggs\n3. Cheese";
  W["wp-u6-fridge-list"] = { unit: "U6", lesson: "6.3", title: "The fridge list", hours: "1–2 hours",
    brief: [
      "Five students share a house in Sheffield, and the shopping list is a scrap of paper on the fridge that nobody can read. They have agreed to keep it in a text file instead, `shopping.txt`, one item a line, and you are going to write the program that looks after it.",
      "It shows the list, takes `add` and `got` commands, saves the list back to the file, keeps a running record of everything bought, and writes a tidy copy to print and stick on the fridge door. It is the first three lessons of unit 6: reading a file, writing one, and closing a writer properly with `using`."
    ],
    skills: ["read-file", "exceptions", "write-file", "using-dispose", "list-edit", "comparison"],
    reward: { xp: 50, gold: 6, hp: 0 },
    reflect: ["The program reads `shopping.txt` back after saving it. What does that prove that printing the list from memory would not?", "`bought.txt` is appended to and `shopping.txt` is written over. Why does each file get the one it does?", "What would happen to `fridge.txt` if the `using` block were left out, and how would you notice?"],
    steps: [
      { id: "wp-u6-fridge-list-1", title: "What is on the list?", tier: "warm-up", minutes: 15, concepts: ["read-file", "exceptions"], requires: ["list", "foreach"],
        statement: ["`shopping.txt` holds one item a line. Read it into a `List<string>`, trimming each line and leaving out blank ones, and print it numbered:", { code: { lang: "", src: "1. milk\n2. bread\n3. eggs" } }, "Reading a file that is not there throws a `FileNotFoundException`, so check `File.Exists` first. With no file, or nothing in it, print `The list is empty`.", "Print it from a method, `void PrintList(List<string> list)`: you will use it again."],
        starter: "var items = new List<string>();\n\n// If shopping.txt exists, read its lines into the list. Then print it from a method.\n",
        fs: FL,
        examples: [{ stdin: "", out: FL_LIST }, { stdin: "", fs: {}, out: "The list is empty" }],
        hidden: [{ stdin: "", fs: { "shopping.txt": "" }, out: "The list is empty" }, { stdin: "", fs: { "shopping.txt": "  \n\n" }, out: "The list is empty" }, { stdin: "", fs: { "shopping.txt": " tea bags  \nwashing-up liquid\n" }, out: "1. tea bags\n2. washing-up liquid" }],
        rules: [uses(/File\.Exists/, "Check File.Exists before reading.", "exists")],
        hints: ["File.ReadAllLines(\"shopping.txt\") gives every line as a string[]; walk it with foreach.", "line.Trim() != \"\" keeps a line only if it has something besides spaces; add the trimmed copy.", "PrintList prints \"The list is empty\" when list.Count == 0, otherwise each item with i + 1 in front."],
        answer: u6fa },
      { id: "wp-u6-fridge-list-2", title: "Add, tick off and save", tier: "core", minutes: 25, concepts: ["write-file", "list-edit"], requires: ["read-file", "comparison"],
        statement: ["After printing the list, read commands until `done`:", { ul: ["`add Cheese` adds it (`Added Cheese`), unless it is on the list already, ignoring case (`BREAD is already on the list`);", "`got Milk` removes it, ignoring case, and names it as it was on the list (`Ticked off milk`), or says `jam is not on the list`."] }, "Then write the list back to `shopping.txt`, one item a line, print `Saved 3 items` (`1 item` for one), and print the list again, READ BACK FROM THE FILE."],
        starter: next(u6fa, "read add and got commands until done, write the list back with File.WriteAllLines, then print it from the file."),
        fs: FL,
        examples: [{ stdin: FL_CMDS, out: FL_OUT }, { stdin: "add tea\ndone", fs: {}, out: "The list is empty\nAdded tea\nSaved 1 item\n1. tea" }],
        hidden: [{ stdin: "got milk\ngot bread\ngot EGGS\ndone", out: FL_LIST + "\nTicked off milk\nTicked off bread\nTicked off eggs\nSaved 0 items\nThe list is empty" }, { stdin: "done", out: FL_LIST + "\nSaved 3 items\n" + FL_LIST }, { stdin: "add Oat Milk\nadd oat milk\ngot oat MILK\ngot oat milk\nadd  rice \ndone", fs: { "shopping.txt": "pasta\n" }, out: "1. pasta\nAdded Oat Milk\noat milk is already on the list\nTicked off Oat Milk\noat milk is not on the list\nAdded rice\nSaved 2 items\n1. pasta\n2. rice" }],
        rules: [uses(/File\.WriteAllLines|File\.WriteAllText|StreamWriter/, "Write the list back to shopping.txt.", "write")],
        hints: ["command.StartsWith(\"add \") and command.Substring(4).Trim() give the item.", "A small int IndexOf(string item) that compares with string.Equals(…, StringComparison.OrdinalIgnoreCase) finds it ignoring case; -1 means not there. Then items.RemoveAt(at).", "File.WriteAllLines(\"shopping.txt\", items) writes over the old file; File.ReadAllLines reads it back for the last print."],
        answer: u6fb },
      { id: "wp-u6-fridge-list-3", title: "Keep a record", tier: "core", minutes: 20, concepts: ["write-file"], requires: ["list-edit", "join"],
        statement: ["Every time something is ticked off, ADD it to the end of `bought.txt`, one item a line, as it happens. The file may already hold earlier shops.", "After the list has been printed back, print everything in `bought.txt`:", { code: { lang: "", src: "Bought so far: tea, coffee, milk" } }, "If there is no `bought.txt` print `Nothing bought yet`."],
        starter: next(u6fb, "append each ticked-off item to bought.txt, then print what it holds."),
        fs: FL_B,
        examples: [{ stdin: FL_CMDS, out: FL_OUT + "\nBought so far: tea, coffee, milk" }, { stdin: "done", fs: FL, out: FL_LIST + "\nSaved 3 items\n" + FL_LIST + "\nNothing bought yet" }],
        hidden: [{ stdin: "got eggs\ngot milk\ndone", fs: FL, out: FL_LIST + "\nTicked off eggs\nTicked off milk\nSaved 1 item\n1. bread\nBought so far: eggs, milk" }, { stdin: "done", out: FL_LIST + "\nSaved 3 items\n" + FL_LIST + "\nBought so far: tea, coffee" }, { stdin: "add Jam\ngot JAM\ngot jam\ndone", fs: {}, out: "The list is empty\nAdded Jam\nTicked off Jam\njam is not on the list\nSaved 0 items\nThe list is empty\nBought so far: Jam" }],
        rules: [uses(/File\.AppendAllText|File\.AppendAllLines|StreamWriter\s*\([^)]*,\s*true\s*\)/, "Add to the end of bought.txt instead of writing over it.", "append")],
        hints: ["File.AppendAllText(\"bought.txt\", item + \"\\n\") makes the file if it is not there and adds to the end if it is.", "Append it in the got branch, before RemoveAt, while items[at] still holds the name.", "string.Join(\", \", File.ReadAllLines(\"bought.txt\")) gives the whole record on one line."],
        answer: u6fc },
      { id: "wp-u6-fridge-list-4", title: "Print it for the fridge door", tier: "stretch", minutes: 20, concepts: ["using-dispose", "write-file"], requires: ["list"],
        statement: ["Last, write `fridge.txt` with a `StreamWriter` inside `using`: a heading with the number of items, each item with a box to tick, and, if anything was ticked off this time, what was:", { code: { lang: "", src: "SHOPPING (3)\n[ ] bread\n[ ] eggs\n[ ] Cheese\nGot today: milk" } }, "Then print the file's text, read back with `File.ReadAllText`."],
        starter: next(u6fc, "write fridge.txt with a StreamWriter inside using (a heading, a box per item, what was got today), then print it back."),
        fs: FL_B,
        examples: [{ stdin: FL_CMDS, out: FL_OUT + "\nBought so far: tea, coffee, milk\nSHOPPING (3)\n[ ] bread\n[ ] eggs\n[ ] Cheese\nGot today: milk" }, { stdin: "done", fs: {}, out: "The list is empty\nSaved 0 items\nThe list is empty\nNothing bought yet\nSHOPPING (0)" }],
        hidden: [{ stdin: "got eggs\ngot milk\ndone", fs: FL, out: FL_LIST + "\nTicked off eggs\nTicked off milk\nSaved 1 item\n1. bread\nBought so far: eggs, milk\nSHOPPING (1)\n[ ] bread\nGot today: eggs, milk" }, { stdin: "done", out: FL_LIST + "\nSaved 3 items\n" + FL_LIST + "\nBought so far: tea, coffee\nSHOPPING (3)\n[ ] milk\n[ ] bread\n[ ] eggs" }, { stdin: "add Jam\ngot JAM\nadd jam\ndone", fs: { "shopping.txt": "foil\n", "fridge.txt": "old copy\nold copy\n" }, out: "1. foil\nAdded Jam\nTicked off Jam\nAdded jam\nSaved 2 items\n1. foil\n2. jam\nBought so far: Jam\nSHOPPING (2)\n[ ] foil\n[ ] jam\nGot today: Jam" }],
        rules: [uses(/using\s*\(\s*var\s+\w+\s*=\s*new\s+StreamWriter|using\s+var\s+\w+\s*=\s*new\s+StreamWriter/, "Write fridge.txt with a StreamWriter inside using.", "using")],
        hints: ["Keep a List<string> gotToday and add to it in the got branch, next to the append.", "using (var writer = new StreamWriter(\"fridge.txt\")) { writer.WriteLine(…); … } closes the file at the brace, so everything is in it before you read it back.", "Console.Write(File.ReadAllText(\"fridge.txt\")) prints it with the line breaks it already has."],
        answer: u6fd }
    ] };

  /* ================================================================
     Unit 6 (6.7) · the meter readings: exceptions, validation, a trace
     ================================================================ */
  var u6mhead = ['using System.Globalization;', '', 'const int PencePerKwh = 27;'];
  var u6mreport = [
    'if (readings.Count < 2)',
    '{',
    '    Console.WriteLine("Not enough readings");',
    '    return;',
    '}',
    'for (int i = 1; i < readings.Count; i++)',
    '{',
    '    int used = readings[i].kwh - readings[i - 1].kwh;',
    '    int days = (readings[i].date - readings[i - 1].date).Days;',
    '    Console.WriteLine($"{readings[i - 1].date:dd/MM} to {readings[i].date:dd/MM}: {used} kWh in {days} {(days == 1 ? "day" : "days")}");',
    '}',
    'int total = readings[readings.Count - 1].kwh - readings[0].kwh;',
    'int allDays = (readings[readings.Count - 1].date - readings[0].date).Days;',
    'Console.WriteLine($"Total: {total} kWh in {allDays} {(allDays == 1 ? "day" : "days")}, about {total / allDays} a day");',
    'Console.WriteLine($"Cost at {PencePerKwh}p a kWh: £{total * PencePerKwh / 100m:F2}");'];
  var u6mopen = [
    'string[] lines;',
    'try',
    '{',
    '    lines = File.ReadAllLines("meter.txt");',
    '}',
    'catch (FileNotFoundException)',
    '{',
    '    Console.WriteLine("No meter.txt");',
    '    return;',
    '}'];
  var u6mparse = [
    '(DateTime date, int kwh) ParseReading(string line)',
    '{',
    '    string[] p = line.Split(\',\');',
    '    if (p.Length != 2) throw new FormatException("expected date,reading");',
    '    string day = p[0].Trim(), meter = p[1].Trim();',
    '    if (!DateTime.TryParseExact(day, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out DateTime date)) throw new FormatException($"\\"{day}\\" is not a date");',
    '    if (!int.TryParse(meter, out int kwh) || kwh < 0) throw new FormatException($"\\"{meter}\\" is not a reading");',
    '    if (readings.Count > 0)',
    '    {',
    '        var last = readings[readings.Count - 1];',
    '        if (date <= last.date) throw new ArgumentException($"{date:dd/MM} is not after {last.date:dd/MM}");',
    '        if (kwh < last.kwh) throw new ArgumentException($"the reading went down from {last.kwh} to {kwh}");',
    '    }',
    '    return (date, kwh);',
    '}'];
  var u6ma = src.apply(null, u6mhead.concat([
    'var readings = new List<(DateTime date, int kwh)>();',
    'foreach (string line in File.ReadAllLines("meter.txt"))',
    '{',
    '    string[] p = line.Split(\',\');',
    '    readings.Add((DateTime.ParseExact(p[0], "yyyy-MM-dd", CultureInfo.InvariantCulture), int.Parse(p[1])));',
    '}'], u6mreport));
  var u6mb = src.apply(null, u6mhead.concat(['var readings = new List<(DateTime date, int kwh)>();'], u6mopen, [
    'for (int n = 0; n < lines.Length; n++)',
    '{',
    '    if (lines[n].Trim() == "") continue;',
    '    string[] p = lines[n].Split(\',\');',
    '    if (p.Length != 2)',
    '    {',
    '        Console.WriteLine($"Line {n + 1} skipped: expected date,reading");',
    '        continue;',
    '    }',
    '    try',
    '    {',
    '        readings.Add((DateTime.ParseExact(p[0].Trim(), "yyyy-MM-dd", CultureInfo.InvariantCulture), int.Parse(p[1])));',
    '    }',
    '    catch (FormatException)',
    '    {',
    '        Console.WriteLine($"Line {n + 1} skipped: not a date and a reading");',
    '    }',
    '}'], u6mreport));
  var u6mc = src.apply(null, u6mhead.concat(['var readings = new List<(DateTime date, int kwh)>();'], u6mopen, [
    'for (int n = 0; n < lines.Length; n++)',
    '{',
    '    if (lines[n].Trim() == "") continue;',
    '    try',
    '    {',
    '        readings.Add(ParseReading(lines[n]));',
    '    }',
    '    catch (FormatException e)',
    '    {',
    '        Console.WriteLine($"Line {n + 1} skipped: {e.Message}");',
    '    }',
    '    catch (ArgumentException e)',
    '    {',
    '        Console.WriteLine($"Line {n + 1} skipped: {e.Message}");',
    '    }',
    '}'], u6mreport, [''], u6mparse));
  var u6md = src.apply(null, u6mhead.concat([
    'bool trace = Console.ReadLine() == "trace";',
    'var readings = new List<(DateTime date, int kwh)>();'], u6mopen, [
    'for (int n = 0; n < lines.Length; n++)',
    '{',
    '    if (lines[n].Trim() == "")',
    '    {',
    '        if (trace) Console.WriteLine($"  trace line {n + 1}: blank");',
    '        continue;',
    '    }',
    '    try',
    '    {',
    '        var r = ParseReading(lines[n]);',
    '        readings.Add(r);',
    '        if (trace) Console.WriteLine($"  trace line {n + 1}: kept {r.date:dd/MM} {r.kwh}");',
    '    }',
    '    catch (FormatException e)',
    '    {',
    '        Console.WriteLine($"Line {n + 1} skipped: {e.Message}");',
    '    }',
    '    catch (ArgumentException e)',
    '    {',
    '        Console.WriteLine($"Line {n + 1} skipped: {e.Message}");',
    '    }',
    '}',
    'if (trace) Console.WriteLine($"  trace: kept {readings.Count} of {lines.Length} lines");'], u6mreport, [''], u6mparse));
  var MT = { "meter.txt": "2026-11-01,4512\n2026-11-08,4608\n2026-11-15,4701\n2026-11-22,4722\n" };
  var MT_REP = "01/11 to 08/11: 96 kWh in 7 days\n08/11 to 15/11: 93 kWh in 7 days\n15/11 to 22/11: 21 kWh in 7 days\nTotal: 210 kWh in 21 days, about 10 a day\nCost at 27p a kWh: £56.70";
  var MT_GAP = { "meter.txt": "2026-12-30,100\n2027-01-02,130\n2027-01-03,131\n" };
  var MT_GAP_REP = "30/12 to 02/01: 30 kWh in 3 days\n02/01 to 03/01: 1 kWh in 1 day\nTotal: 31 kWh in 4 days, about 7 a day\nCost at 27p a kWh: £8.37";
  var MT_BAD = { "meter.txt": "2026-11-01,4512\n\n2026-11-08,46O8\n2026-11-08 4608\n2026-11-15, 4701\n2026-13-01,4800\n2026-11-22,4722\n" };
  var MT_BAD_REP = "01/11 to 15/11: 189 kWh in 14 days\n15/11 to 22/11: 21 kWh in 7 days\nTotal: 210 kWh in 21 days, about 10 a day\nCost at 27p a kWh: £56.70";
  var MT_WRONG = { "meter.txt": "2026-11-01,4512\n2026-11-08,4608\n2026-11-08,4650\n2026-11-15,4590\n2026-11-15,4701\n2026-11-01,4710\n2026-11-22,4722\n,\n2026-11-29,-3\n" };
  var MT_WRONG_SKIP = "Line 3 skipped: 08/11 is not after 08/11\nLine 4 skipped: the reading went down from 4608 to 4590\nLine 6 skipped: 01/11 is not after 15/11\nLine 8 skipped: \"\" is not a date\nLine 9 skipped: \"-3\" is not a reading";
  var MT_BAD_SKIP3 = "Line 3 skipped: \"46O8\" is not a reading\nLine 4 skipped: expected date,reading\nLine 6 skipped: \"2026-13-01\" is not a date";
  W["wp-u6-meter-readings"] = { unit: "U6", lesson: "6.7", title: "The meter readings", hours: "1–2 hours",
    brief: [
      "Your gran reads her electricity meter every Sunday and keeps the numbers in a file, `meter.txt`, one `date,reading` a line, so she can check the bill. The file has picked up some mistakes: a letter O for a zero, a missing comma, a week typed twice and a reading copied down wrongly.",
      "You are going to write the program that works out what she used and what it cost. It survives the damaged lines, refuses the ones that cannot be right with exceptions of your own that say exactly why, and has a trace switch you can leave in, so the next time a number looks wrong you can watch it read the file line by line."
    ],
    skills: ["read-file", "exceptions", "try-catch", "throw-own", "validate-data", "debugging", "timespan"],
    reward: { xp: 50, gold: 6, hp: 0 },
    reflect: ["In step 2 one message covered every bad number; in step 3 each line says what is wrong. Which would your gran rather read, and which was easier to debug?", "Why does `ParseReading` throw instead of returning false, when `TryParse` returns false?", "Run the trace on the damaged file. Which line would you have guessed wrong without it?"],
    steps: [
      { id: "wp-u6-meter-readings-1", title: "What did she use?", tier: "warm-up", minutes: 20, concepts: ["read-file"], requires: ["split", "timespan", "tuple"],
        statement: ["`meter.txt` holds one reading a line: the date (yyyy-MM-dd), a comma and the meter in kWh. In this step every line is good and in date order.", "Print the use between each reading and the next, then the total, the average a day (a whole number, rounded down) and the cost at 27p a kWh, kept in a `const`:", { code: { lang: "", src: "01/11 to 08/11: 96 kWh in 7 days\n08/11 to 15/11: 93 kWh in 7 days\n15/11 to 22/11: 21 kWh in 7 days\nTotal: 210 kWh in 21 days, about 10 a day\nCost at 27p a kWh: £56.70" } }, "Write `1 day` for one day, in both places. With fewer than two readings print only `Not enough readings`."],
        starter: "using System.Globalization;\n\nconst int PencePerKwh = 27;\nvar readings = new List<(DateTime date, int kwh)>();\n\n// Read meter.txt into the list, then print each period, the total and the cost.\n",
        fs: MT,
        examples: [{ stdin: "", out: MT_REP }, { stdin: "", fs: { "meter.txt": "2026-12-01,5000\n" }, out: "Not enough readings" }],
        hidden: [{ stdin: "", fs: MT_GAP, out: MT_GAP_REP }, { stdin: "", fs: { "meter.txt": "" }, out: "Not enough readings" }, { stdin: "", fs: { "meter.txt": "2027-02-01,99990\n2027-03-01,100550\n" }, out: "01/02 to 01/03: 560 kWh in 28 days\nTotal: 560 kWh in 28 days, about 20 a day\nCost at 27p a kWh: £151.20" }],
        rules: [uses(/const\s+int\s+\w+\s*=\s*27\b/, "Keep the 27p in a const.", "const")],
        hints: ["DateTime.ParseExact(p[0], \"yyyy-MM-dd\", CultureInfo.InvariantCulture) reads the date; int.Parse(p[1]) the meter.", "Subtracting two dates gives a TimeSpan; its .Days is the whole number of days between them.", "The cost in pence is total * PencePerKwh, a whole number; divide by 100m only to print it with :F2."],
        answer: u6ma },
      { id: "wp-u6-meter-readings-2", title: "Survive the damage", tier: "core", minutes: 20, concepts: ["try-catch", "exceptions"], requires: ["read-file", "split"],
        statement: ["The real file is damaged. Skip blank lines quietly. For any other bad line say so, numbering lines from 1, and carry on:", { ul: ["not two parts either side of one comma: `Line 4 skipped: expected date,reading`", "a date or a number that will not parse: `Line 3 skipped: not a date and a reading`"] }, "Catch the `FormatException` that `ParseExact` and `int.Parse` throw; do not use TryParse here. If there is no `meter.txt` at all, catch the `FileNotFoundException` and print only `No meter.txt`."],
        starter: next(u6ma, "number the lines, skip blank ones and catch what a bad line throws; catch a missing file too."),
        fs: MT_BAD,
        examples: [{ stdin: "", out: "Line 3 skipped: not a date and a reading\nLine 4 skipped: expected date,reading\nLine 6 skipped: not a date and a reading\n" + MT_BAD_REP }, { stdin: "", fs: {}, out: "No meter.txt" }],
        hidden: [{ stdin: "", fs: MT, out: MT_REP }, { stdin: "", fs: { "meter.txt": "1 Nov,4512\n\n2026-11-08,\n" }, out: "Line 1 skipped: not a date and a reading\nLine 3 skipped: not a date and a reading\nNot enough readings" }, { stdin: "", fs: { "meter.txt": "2026-12-30,100,5\n2026-12-30,100\n2027-01-02,130\n2027-01-03,131\n" }, out: "Line 1 skipped: expected date,reading\n" + MT_GAP_REP }],
        rules: [uses(/catch\s*\(\s*FormatException/, "Catch FormatException from the parsing.", "format"), uses(/catch\s*\(\s*FileNotFoundException/, "Catch FileNotFoundException for a missing file.", "notfound")],
        hints: ["Use a for loop over File.ReadAllLines so you have the line number: n + 1.", "Check the number of parts first with an if: that is not an exception, just a wrong shape. Put only the parsing and the Add inside try.", "string[] lines; try { lines = File.ReadAllLines(\"meter.txt\"); } catch (FileNotFoundException) { …; return; }"],
        answer: u6mb },
      { id: "wp-u6-meter-readings-3", title: "Readings that cannot be right", tier: "core", minutes: 25, concepts: ["throw-own", "validate-data"], requires: ["try-catch", "datetime"],
        statement: ["Some lines parse but cannot be right. Move the checks into `(DateTime date, int kwh) ParseReading(string line)`, which returns the reading or THROWS with a message that says exactly what is wrong:", { ul: ["`FormatException`: `expected date,reading`, `\"2026-13-01\" is not a date`, `\"46O8\" is not a reading` (a meter is a whole number, 0 or more)", "`ArgumentException`: `08/11 is not after 08/11` (each date must come after the last one kept), `the reading went down from 4608 to 4590`"] }, "Trim spaces round both parts. The loop catches both exceptions and prints `Line 4 skipped: ` and the message."],
        starter: next(u6mb, "a ParseReading method that throws FormatException or ArgumentException with its own message; print the message for each skipped line."),
        fs: MT_WRONG,
        examples: [{ stdin: "", out: MT_WRONG_SKIP + "\n" + MT_REP }, { stdin: "", fs: MT_BAD, out: MT_BAD_SKIP3 + "\n" + MT_BAD_REP }],
        hidden: [{ stdin: "", fs: {}, out: "No meter.txt" }, { stdin: "", fs: MT_GAP, out: MT_GAP_REP }, { stdin: "", fs: { "meter.txt": "2026-11-01,500\n2026-11-02,499\n2026-10-31,600\n2026-11-02,500\n" }, out: "Line 2 skipped: the reading went down from 500 to 499\nLine 3 skipped: 31/10 is not after 01/11\n01/11 to 02/11: 0 kWh in 1 day\nTotal: 0 kWh in 1 day, about 0 a day\nCost at 27p a kWh: £0.00" }],
        rules: [uses(/throw\s+new\s+ArgumentException\s*\(/, "Throw an ArgumentException for a reading that cannot be right.", "argument"), uses(/throw\s+new\s+FormatException\s*\(/, "Throw a FormatException for a line that does not parse.", "format")],
        hints: ["ParseReading can read the list of readings kept so far, as the box office's methods read the seating plan; the last one kept is readings[readings.Count - 1].", "Use TryParseExact and TryParse inside it, and throw your own FormatException when they say no, so the message is yours.", "Two catch blocks under one try: catch (FormatException e) and catch (ArgumentException e), each printing e.Message."],
        answer: u6mc },
      { id: "wp-u6-meter-readings-4", title: "A trace you can leave in", tier: "stretch", minutes: 20, concepts: ["debugging"], requires: ["try-catch", "validate-data"],
        statement: ["The input now has one line. If it is `trace`, print a probe line for every blank line and every reading kept, as the file is read, and a count at the end of the reading:", { code: { lang: "", src: "  trace line 1: kept 01/11 4512\n  trace line 2: blank\nLine 3 skipped: \"46O8\" is not a reading\n…\n  trace: kept 3 of 7 lines" } }, "Anything else, or no input at all, prints exactly what step 3 printed."],
        starter: next(u6mc, "read one input line first; if it is `trace`, print a probe line for each blank line and each reading kept, and the count kept."),
        fs: MT_BAD,
        examples: [{ stdin: "trace", out: "  trace line 1: kept 01/11 4512\n  trace line 2: blank\n" + "Line 3 skipped: \"46O8\" is not a reading\nLine 4 skipped: expected date,reading\n  trace line 5: kept 15/11 4701\nLine 6 skipped: \"2026-13-01\" is not a date\n  trace line 7: kept 22/11 4722\n  trace: kept 3 of 7 lines\n" + MT_BAD_REP }, { stdin: "", out: MT_BAD_SKIP3 + "\n" + MT_BAD_REP }],
        hidden: [{ stdin: "trace", fs: MT, out: "  trace line 1: kept 01/11 4512\n  trace line 2: kept 08/11 4608\n  trace line 3: kept 15/11 4701\n  trace line 4: kept 22/11 4722\n  trace: kept 4 of 4 lines\n" + MT_REP }, { stdin: "trace", fs: {}, out: "No meter.txt" }, { stdin: "TRACE", fs: MT_WRONG, out: MT_WRONG_SKIP + "\n" + MT_REP }, { stdin: "trace", fs: { "meter.txt": "\n2026-12-01,5000\n" }, out: "  trace line 1: blank\n  trace line 2: kept 01/12 5000\n  trace: kept 1 of 2 lines\nNot enough readings" }],
        rules: [uses(/==\s*"trace"|"trace"\s*==|Equals\s*\(\s*"trace"/, "Turn the trace on only when the input line is trace.", "switch")],
        hints: ["bool trace = Console.ReadLine() == \"trace\"; is false for any other line, and for no input at all (ReadLine gives null).", "Each probe is one if (trace) Console.WriteLine(…); beside the code it reports on: in the blank-line branch, and after readings.Add.", "Indent the probes with two spaces so they stand out from the program's real output, and print the count straight after the loop."],
        answer: u6md }
    ] };

  /* ================================================================
     Bridge B (B.3) · the package audit: .csproj text, NuGet versions
     ================================================================ */
  var ubpre = [
    '    Match tf = Regex.Match(line, @"<TargetFramework>(?<tf>[^<]+)</TargetFramework>");',
    '    Match ot = Regex.Match(line, @"<OutputType>(?<ot>[^<]+)</OutputType>");',
    '    Match pr = Regex.Match(line, @"<PackageReference\\s+Include=""(?<id>[^""]+)""(\\s+Version=""(?<v>[^""]*)"")?");'];
  var ubpshow = 'Console.WriteLine(version == "" ? $"  {id} (no version)" : $"  {id} {version}");';
  var ubpread = [
    'using System.Text.RegularExpressions;',
    '',
    'var paths = new List<string>();',
    'var targets = new List<string>();',
    'var kinds = new List<string>();',
    'var refs = new List<List<(string id, string version)>>();'];
  function ubploop(latestPart) {
    return [
      'string line;',
      'while ((line = Console.ReadLine()) != null)',
      '{',
      '    Match head = Regex.Match(line, @"^== (?<path>.+) ==$");'].concat(latestPart ? [
      '    if (head.Success && head.Groups["path"].Value == "latest")',
      '    {',
      '        inLatest = true;',
      '        continue;',
      '    }',
      '    if (inLatest)',
      '    {',
      '        string[] p = line.Trim().Split(\' \');',
      '        if (p.Length == 2) latest[p[0]] = p[1];',
      '        continue;',
      '    }'] : [], [
      '    if (head.Success)',
      '    {',
      '        paths.Add(head.Groups["path"].Value);',
      '        targets.Add("not set");',
      '        kinds.Add("Library");',
      '        refs.Add(new List<(string id, string version)>());',
      '        continue;',
      '    }',
      '    if (paths.Count == 0) continue;',
      '    int at = paths.Count - 1;'], ubpre, [
      '    if (tf.Success) targets[at] = tf.Groups["tf"].Value;',
      '    if (ot.Success) kinds[at] = ot.Groups["ot"].Value;',
      '    if (pr.Success) refs[at].Add((pr.Groups["id"].Value, pr.Groups["v"].Value));',
      '}',
      'if (paths.Count == 0)',
      '{',
      '    Console.WriteLine("No projects");',
      '    return;',
      '}',
      'for (int i = 0; i < paths.Count; i++)',
      '{',
      '    Console.WriteLine($"{NameOf(paths[i])} ({targets[i]}, {kinds[i]})");',
      '    if (refs[i].Count == 0) Console.WriteLine("  no packages");',
      '    foreach (var (id, version) in refs[i]) ' + ubpshow,
      '}',
      'var seenIn = new Dictionary<string, List<string>>(StringComparer.OrdinalIgnoreCase);',
      'var versions = new Dictionary<string, HashSet<string>>(StringComparer.OrdinalIgnoreCase);',
      'var order = new List<string>();',
      'for (int i = 0; i < paths.Count; i++)',
      '{',
      '    foreach (var (id, version) in refs[i])',
      '    {',
      '        if (version == "") continue;',
      '        if (!seenIn.ContainsKey(id))',
      '        {',
      '            seenIn[id] = new List<string>();',
      '            versions[id] = new HashSet<string>();',
      '            order.Add(id);',
      '        }',
      '        seenIn[id].Add($"{version} in {NameOf(paths[i])}");',
      '        versions[id].Add(version);',
      '    }',
      '}',
      'var clashes = new List<string>();',
      'foreach (string id in order)',
      '    if (versions[id].Count > 1) clashes.Add($"  {id}: {string.Join(", ", seenIn[id])}");',
      'if (clashes.Count == 0) Console.WriteLine("No version clashes");',
      'else',
      '{',
      '    Console.WriteLine("Version clashes:");',
      '    foreach (string c in clashes) Console.WriteLine(c);',
      '}']);
  }
  var ubpname = [
    'string NameOf(string path)',
    '{',
    '    string file = path.Substring(path.LastIndexOf(\'/\') + 1);',
    '    return file.EndsWith(".csproj") ? file.Substring(0, file.Length - 7) : file;',
    '}'];
  var ubpa = src.apply(null, ['using System.Text.RegularExpressions;', '',
    'string target = "not set", kind = "Library";',
    'var packages = new List<(string id, string version)>();',
    'string line;',
    'while ((line = Console.ReadLine()) != null)',
    '{'].concat(ubpre, [
    '    if (tf.Success) target = tf.Groups["tf"].Value;',
    '    if (ot.Success) kind = ot.Groups["ot"].Value;',
    '    if (pr.Success) packages.Add((pr.Groups["id"].Value, pr.Groups["v"].Value));',
    '}',
    'Console.WriteLine($"Target: {target} ({kind})");',
    'if (packages.Count == 0) Console.WriteLine("Packages: none");',
    'else',
    '{',
    '    Console.WriteLine($"Packages: {packages.Count}");',
    '    foreach (var (id, version) in packages) ' + ubpshow,
    '}']));
  var ubpb = src.apply(null, ubpread.concat(ubploop(false), [''], ubpname));
  var ubpc = src.apply(null, ubpread.concat([
    'var latest = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);',
    'bool inLatest = false;'], ubploop(true), [
    'if (latest.Count == 0)',
    '{',
    '    Console.WriteLine("No latest versions to compare");',
    '    return;',
    '}',
    'var commands = new List<string>();',
    'int majors = 0;',
    'for (int i = 0; i < paths.Count; i++)',
    '{',
    '    foreach (var (id, version) in refs[i])',
    '    {',
    '        if (version == "" || !latest.TryGetValue(id, out string newest)) continue;',
    '        string bump = Bump(version, newest);',
    '        if (bump == "") continue;',
    '        commands.Add($"  dotnet add {paths[i]} package {id} --version {newest}   # {bump}");',
    '        if (bump == "major") majors++;',
    '    }',
    '}',
    'if (commands.Count == 0) Console.WriteLine("Everything is up to date");',
    'else',
    '{',
    '    Console.WriteLine("Updates:");',
    '    foreach (string c in commands) Console.WriteLine(c);',
    '    Console.WriteLine($"{commands.Count} {(commands.Count == 1 ? "update" : "updates")}, {majors} major");',
    '}',
    ''], ubpname, [
    'string Bump(string from, string to)',
    '{',
    '    int[] a = Parts(from), b = Parts(to);',
    '    if (b[0] != a[0]) return b[0] > a[0] ? "major" : "";',
    '    if (b[1] != a[1]) return b[1] > a[1] ? "minor" : "";',
    '    return b[2] > a[2] ? "patch" : "";',
    '}',
    'int[] Parts(string version)',
    '{',
    '    string[] p = version.Split(\'.\');',
    '    int[] n = new int[3];',
    '    for (int i = 0; i < 3 && i < p.Length; i++)',
    '        if (int.TryParse(p[i], out int x)) n[i] = x;',
    '    return n;',
    '}']));
  var CS_CLI = "<Project Sdk=\"Microsoft.NET.Sdk\">\n  <PropertyGroup>\n    <OutputType>Exe</OutputType>\n    <TargetFramework>net10.0</TargetFramework>\n  </PropertyGroup>\n  <ItemGroup>\n    <PackageReference Include=\"Spectre.Console\" Version=\"0.49.1\" />\n    <PackageReference Include=\"Humanizer\" Version=\"2.14.1\" />\n    <ProjectReference Include=\"..\\Kurenai.Core\\Kurenai.Core.csproj\" />\n  </ItemGroup>\n</Project>";
  var CS_CORE = "<Project Sdk=\"Microsoft.NET.Sdk\">\n  <PropertyGroup>\n    <TargetFramework>net10.0</TargetFramework>\n    <Nullable>enable</Nullable>\n  </PropertyGroup>\n  <ItemGroup>\n    <PackageReference Include=\"humanizer\" Version=\"2.11.10\" />\n    <PackageReference Include=\"Microsoft.Data.Sqlite\" Version=\"10.0.0\" />\n  </ItemGroup>\n</Project>";
  var CS_TESTS = "<Project Sdk=\"Microsoft.NET.Sdk\">\n  <PropertyGroup>\n    <TargetFramework>net10.0</TargetFramework>\n    <IsPackable>false</IsPackable>\n  </PropertyGroup>\n  <ItemGroup>\n    <PackageReference Include=\"xunit\" Version=\"2.9.2\" />\n    <PackageReference Include=\"Microsoft.NET.Test.Sdk\" Version=\"17.12.0\" />\n    <PackageReference Include=\"xunit.runner.visualstudio\" />\n  </ItemGroup>\n</Project>";
  var CS_BARE = "<Project Sdk=\"Microsoft.NET.Sdk\">\n  <PropertyGroup>\n    <TargetFramework>net8.0</TargetFramework>\n  </PropertyGroup>\n</Project>";
  var SLN = "== src/Kurenai.Cli/Kurenai.Cli.csproj ==\n" + CS_CLI + "\n== src/Kurenai.Core/Kurenai.Core.csproj ==\n" + CS_CORE + "\n== tests/Kurenai.Tests/Kurenai.Tests.csproj ==\n" + CS_TESTS;
  var SLN_OUT = "Kurenai.Cli (net10.0, Exe)\n  Spectre.Console 0.49.1\n  Humanizer 2.14.1\nKurenai.Core (net10.0, Library)\n  humanizer 2.11.10\n  Microsoft.Data.Sqlite 10.0.0\nKurenai.Tests (net10.0, Library)\n  xunit 2.9.2\n  Microsoft.NET.Test.Sdk 17.12.0\n  xunit.runner.visualstudio (no version)\nVersion clashes:\n  Humanizer: 2.14.1 in Kurenai.Cli, 2.11.10 in Kurenai.Core";
  var SLN2 = "== Notes/Notes.csproj ==\n" + CS_BARE + "\n== Notes.Tests/Notes.Tests.csproj ==\n" + CS_TESTS.replace("17.12.0", "17.11.1");
  var SLN2_OUT = "Notes (net8.0, Library)\n  no packages\nNotes.Tests (net10.0, Library)\n  xunit 2.9.2\n  Microsoft.NET.Test.Sdk 17.11.1\n  xunit.runner.visualstudio (no version)\nNo version clashes";
  var LATEST = "\n== latest ==\nSpectre.Console 0.50.0\nHumanizer 2.14.1\nMicrosoft.Data.Sqlite 10.0.1\nxunit 2.9.3\nMicrosoft.NET.Test.Sdk 18.0.0";
  W["wp-ub-package-audit"] = { unit: "B", lesson: "B.3", title: "The package audit", hours: "1–2 hours",
    brief: [
      "A solution is a folder of projects, and every project's `.csproj` file names the NuGet packages it uses and the version of each. With three projects it is easy for one to drift behind: the command-line app on one version of a package, the library under it on an older one.",
      "You are going to write an audit tool, here in the app, that reads the text of the `.csproj` files. It names each project's target and packages, spots a package used at two different versions, and writes the `dotnet add package` commands that would bring everything up to date, marking the major updates that need a careful look. It runs on units 1 to 6, aimed at the files of lesson B.3."
    ],
    skills: ["nuget", "solutions", "dotnet-cli", "regex-groups", "dictionary", "comparison"],
    reward: { xp: 40, gold: 5, hp: 0 },
    reflect: ["Open a `.csproj` of your own. Which lines would your audit find, and which would it miss?", "Why does the audit treat `Humanizer` and `humanizer` as one package, and where else in .NET does case not matter?", "A major update can break your code. What would you do before running the commands your tool printed?"],
    steps: [
      { id: "wp-ub-package-audit-1", title: "Read one project file", tier: "warm-up", minutes: 20, concepts: ["nuget"], requires: ["regex-groups", "input-loop"],
        statement: ["The input is the text of one `.csproj` file. Read every line until the input ends (`Console.ReadLine()` returns `null`).", "Find its `<TargetFramework>`, its `<OutputType>` (a project without one is a `Library`) and every `<PackageReference Include=\"…\" Version=\"…\" />` (Include always comes first). Print:", { code: { lang: "", src: "Target: net10.0 (Exe)\nPackages: 2\n  Spectre.Console 0.49.1\n  Humanizer 2.14.1" } }, "A reference with no Version prints `  xunit.runner.visualstudio (no version)`. With no packages print `Packages: none`; with no target, `Target: not set`. A `ProjectReference` is not a package."],
        starter: "using System.Text.RegularExpressions;\n\nstring target = \"not set\", kind = \"Library\";\nvar packages = new List<(string id, string version)>();\nstring line;\n\n// Read to the end; match the target, the output type and each PackageReference.\n",
        examples: [{ stdin: CS_CLI, out: "Target: net10.0 (Exe)\nPackages: 2\n  Spectre.Console 0.49.1\n  Humanizer 2.14.1" }, { stdin: CS_BARE, out: "Target: net8.0 (Library)\nPackages: none" }],
        hidden: [{ stdin: CS_TESTS, out: "Target: net10.0 (Library)\nPackages: 3\n  xunit 2.9.2\n  Microsoft.NET.Test.Sdk 17.12.0\n  xunit.runner.visualstudio (no version)" }, { stdin: "", out: "Target: not set (Library)\nPackages: none" }, { stdin: "<Project Sdk=\"Microsoft.NET.Sdk.Web\">\n<PropertyGroup><TargetFramework>net9.0</TargetFramework><OutputType>Exe</OutputType></PropertyGroup>\n<ItemGroup><PackageReference Include=\"Serilog\" Version=\"4.1.0\"/></ItemGroup>\n</Project>", out: "Target: net9.0 (Exe)\nPackages: 1\n  Serilog 4.1.0" }],
        rules: [uses(/\(\?<\w+>/, "Use named groups in your patterns.", "groups")],
        hints: ["while ((line = Console.ReadLine()) != null) reads to the end of the input.", "@\"<TargetFramework>(?<tf>[^<]+)</TargetFramework>\" captures the text between the tags; m.Groups[\"tf\"].Value reads it.", "In a verbatim string a quote is written twice: @\"<PackageReference\\s+Include=\"\"(?<id>[^\"\"]+)\"\"(\\s+Version=\"\"(?<v>[^\"\"]*)\"\")?\" makes the Version part optional; its group's Value is \"\" when it is missing."],
        answer: ubpa },
      { id: "wp-ub-package-audit-2", title: "The whole solution", tier: "core", minutes: 30, concepts: ["solutions", "nuget"], requires: ["dictionary", "comparison"],
        statement: ["The input is now every project in a solution, each one after a heading line with its path: `== src/Kurenai.Core/Kurenai.Core.csproj ==`. Lines before the first heading are ignored.", "Print each project by its name (the file name without `.csproj`), its target and kind, and its packages, or `  no packages`:", { code: { lang: "", src: "Kurenai.Cli (net10.0, Exe)\n  Spectre.Console 0.49.1\n  Humanizer 2.14.1\nKurenai.Core (net10.0, Library)\n  humanizer 2.11.10" } }, "Then list every package used at more than one version (NuGet package ids ignore case), in the order the packages first appear, or print `No version clashes`:", { code: { lang: "", src: "Version clashes:\n  Humanizer: 2.14.1 in Kurenai.Cli, 2.11.10 in Kurenai.Core" } }, "References with no version take no part in clashes. With no headings at all print `No projects`."],
        starter: next(ubpa, "read several projects, each after an `== path ==` heading; print each, then the packages used at more than one version."),
        examples: [{ stdin: SLN, out: SLN_OUT }, { stdin: SLN2, out: SLN2_OUT }],
        hidden: [{ stdin: CS_CLI, out: "No projects" }, { stdin: "== A/A.csproj ==\n<PackageReference Include=\"Dapper\" Version=\"2.1.35\" />\n== B/B.csproj ==\n<PackageReference Include=\"dapper\" Version=\"2.1.35\" />\n<PackageReference Include=\"Polly\" Version=\"8.4.2\" />\n== C/C.csproj ==\n<PackageReference Include=\"POLLY\" Version=\"8.5.0\" />\n<PackageReference Include=\"DAPPER\" Version=\"2.1.28\" />", out: "A (not set, Library)\n  Dapper 2.1.35\nB (not set, Library)\n  dapper 2.1.35\n  Polly 8.4.2\nC (not set, Library)\n  POLLY 8.5.0\n  DAPPER 2.1.28\nVersion clashes:\n  Dapper: 2.1.35 in A, 2.1.35 in B, 2.1.28 in C\n  Polly: 8.4.2 in B, 8.5.0 in C" }, { stdin: "== Tool.csproj ==\n" + CS_CLI, out: "Tool (net10.0, Exe)\n  Spectre.Console 0.49.1\n  Humanizer 2.14.1\nNo version clashes" }, { stdin: "", out: "No projects" }],
        rules: [uses(/StringComparer\.OrdinalIgnoreCase/, "Key the packages with StringComparer.OrdinalIgnoreCase: NuGet ids ignore case.", "ignorecase")],
        hints: ["Keep one entry per project in parallel lists (paths, targets, kinds, and a List of package tuples); a heading adds a new entry, and every other line belongs to the last one.", "The name is the text after the last '/' with \".csproj\" cut off: path.Substring(path.LastIndexOf('/') + 1).", "For the clashes, a Dictionary<string, HashSet<string>> of each package's versions, made with StringComparer.OrdinalIgnoreCase, plus a List<string> for the order; a set with more than one version is a clash."],
        answer: ubpb },
      { id: "wp-ub-package-audit-3", title: "Plan the updates", tier: "stretch", minutes: 30, concepts: ["dotnet-cli", "nuget"], requires: ["split", "tryparse"],
        statement: ["After the projects comes a heading `== latest ==` and the newest version of each package on NuGet, one `Id version` a line. (Ids still ignore case.)", "After the clashes, print the command that brings each out-of-date reference up to the newest version, project by project, and whether it is a major, minor or patch update:", { code: { lang: "", src: "Updates:\n  dotnet add src/Kurenai.Cli/Kurenai.Cli.csproj package Spectre.Console --version 0.50.0   # minor\n…\n5 updates, 1 major" } }, "Versions are numbers separated by dots (a missing part counts as 0). Skip references with no version, packages not in the latest list and anything already as new or newer. If none need updating print `Everything is up to date`; with no `latest` section at all, `No latest versions to compare`."],
        starter: next(ubpb, "read the `== latest ==` section into a dictionary, then print a dotnet add package command for each reference that is behind."),
        examples: [{ stdin: SLN + LATEST, out: SLN_OUT + "\nUpdates:\n  dotnet add src/Kurenai.Cli/Kurenai.Cli.csproj package Spectre.Console --version 0.50.0   # minor\n  dotnet add src/Kurenai.Core/Kurenai.Core.csproj package humanizer --version 2.14.1   # minor\n  dotnet add src/Kurenai.Core/Kurenai.Core.csproj package Microsoft.Data.Sqlite --version 10.0.1   # patch\n  dotnet add tests/Kurenai.Tests/Kurenai.Tests.csproj package xunit --version 2.9.3   # patch\n  dotnet add tests/Kurenai.Tests/Kurenai.Tests.csproj package Microsoft.NET.Test.Sdk --version 18.0.0   # major\n5 updates, 1 major" }, { stdin: SLN, out: SLN_OUT + "\nNo latest versions to compare" }],
        hidden: [{ stdin: SLN2 + "\n== latest ==\nxunit 2.9.2\nmicrosoft.net.test.sdk 17.11.1", out: SLN2_OUT + "\nEverything is up to date" }, { stdin: "== Old/Old.csproj ==\n<PackageReference Include=\"Polly\" Version=\"7.2\" />\n<PackageReference Include=\"Dapper\" Version=\"2.1.35\" />\n<PackageReference Include=\"Serilog\" Version=\"3.1.1\" />\n== latest ==\nPOLLY 8.5.0\nDapper 2.1.28\nSerilog 3.1.10", out: "Old (not set, Library)\n  Polly 7.2\n  Dapper 2.1.35\n  Serilog 3.1.1\nNo version clashes\nUpdates:\n  dotnet add Old/Old.csproj package Polly --version 8.5.0   # major\n  dotnet add Old/Old.csproj package Serilog --version 3.1.10   # patch\n2 updates, 1 major" }, { stdin: "== latest ==\nxunit 2.9.3", out: "No projects" }, { stdin: "== App/App.csproj ==\n<PackageReference Include=\"Humanizer\" Version=\"2.11.10\" />\n== latest ==\nHumanizer 2.14.1", out: "App (not set, Library)\n  Humanizer 2.11.10\nNo version clashes\nUpdates:\n  dotnet add App/App.csproj package Humanizer --version 2.14.1   # minor\n1 update, 0 major" }],
        rules: [uses(/dotnet add/, "Print dotnet add … package … --version … commands.", "command"), uses(/TryParse/, "Read the version numbers with TryParse.", "tryparse")],
        hints: ["Watch for the latest heading before the project one: once you have seen it, every line is Split(' ') into an id and a version for a Dictionary<string, string> made with StringComparer.OrdinalIgnoreCase.", "Turn a version into three ints: Split('.') and int.TryParse each of the first three parts, leaving 0 where a part is missing.", "Compare the major numbers first, then the minor, then the patch; the first one that differs decides, and only an increase is an update. 2.1.35 to 2.1.28 is not."],
        answer: ubpc }
    ] };

  /* ================================================================
     Bridge B (B.6) · the push check: git's own output, read back
     ================================================================ */
  function ubgread(lists) {
    var out = ['using System.Text.RegularExpressions;', '', 'var remotes = new List<string>();'];
    if (lists > 1) out.push('var branches = new List<string>();');
    if (lists > 2) out.push('var status = new List<string>();');
    out = out.concat([
      'string section = "", line;',
      'while ((line = Console.ReadLine()) != null)',
      '{',
      '    if (line.StartsWith("$ ")) section = line.Substring(2).Trim();',
      '    else if (section == "git remote -v") remotes.Add(line);']);
    if (lists > 1) out.push('    else if (section == "git branch -vv") branches.Add(line);');
    if (lists > 2) out.push('    else if (section == "git status --short") status.Add(line);');
    return out.concat(['}']);
  }
  function ubgremotes(origin) {
    return (origin ? ['string originWeb = "";'] : []).concat([
      'int shown = 0;',
      'foreach (string r in remotes)',
      '{',
      '    Match m = Regex.Match(r, @"^(?<name>\\S+)\\s+(?<url>\\S+) \\(fetch\\)$");',
      '    if (!m.Success) continue;',
      '    string name = m.Groups["name"].Value, web = WebAddress(m.Groups["url"].Value);',
      '    Console.WriteLine(web == "" ? $"{name}: not on GitHub" : $"{name}: {web}");'], origin ? ['    if (name == "origin") originWeb = web;'] : [], [
      '    shown++;',
      '}',
      'if (shown == 0) Console.WriteLine("No remotes");']);
  }
  function ubgbranches(prs) {
    return (prs ? ['var toOpen = new List<string>();'] : []).concat([
      'foreach (string b in branches)',
      '{',
      '    Match m = Regex.Match(b, @"^(?<cur>[* ]) (?<name>\\S+)\\s+[0-9a-f]+ (\\[(?<up>[^\\]:]+)(: (?<state>[^\\]]+))?\\])?");',
      '    if (!m.Success) continue;',
      '    string name = m.Groups["name"].Value, state = m.Groups["state"].Value;',
      '    bool tracked = m.Groups["up"].Success;',
      '    int ahead = Count(state, "ahead"), behind = Count(state, "behind");',
      '    string advice;',
      '    if (!tracked) advice = $"not on GitHub yet: git push -u origin {name}";',
      '    else if (state == "gone") advice = "its branch on GitHub was deleted";',
      '    else if (ahead == 0 && behind == 0) advice = "up to date";',
      '    else if (behind == 0) advice = $"{ahead} to push";',
      '    else if (ahead == 0) advice = $"{behind} to pull";',
      '    else advice = $"{ahead} to push, {behind} to pull: pull first";',
      '    Console.WriteLine($"{(m.Groups["cur"].Value == "*" ? name + " (current)" : name)}: {advice}");'], prs ? ['    if (tracked && state != "gone" && ahead > 0 && name != "main") toOpen.Add(name);'] : [], ['}']);
  }
  var ubgstatus = [
    'var counts = new Dictionary<string, int>();',
    'foreach (string s in status)',
    '{',
    '    if (s.Length < 4) continue;',
    '    string code = s.Substring(0, 2);',
    '    string kind = code == "??" ? "untracked" : code.Contains("A") ? "new" : code.Contains("D") ? "deleted" : code.Contains("M") ? "modified" : "";',
    '    if (kind != "") counts[kind] = counts.GetValueOrDefault(kind) + 1;',
    '}',
    'var parts = new List<string>();',
    'foreach (string kind in new[] { "modified", "new", "deleted", "untracked" })',
    '    if (counts.ContainsKey(kind)) parts.Add($"{counts[kind]} {kind}");',
    'Console.WriteLine(parts.Count == 0 ? "Working tree clean" : "Not committed: " + string.Join(", ", parts));'];
  var ubgweb = [
    'string WebAddress(string url)',
    '{',
    '    Match m = Regex.Match(url, @"^(git@github\\.com:|https://github\\.com/)(?<repo>[\\w.-]+/[\\w.-]+?)(\\.git)?/?$");',
    '    return m.Success ? "https://github.com/" + m.Groups["repo"].Value : "";',
    '}'];
  var ubgcount = [
    'int Count(string state, string word)',
    '{',
    '    Match m = Regex.Match(state, word + @" (?<n>\\d+)");',
    '    return m.Success ? int.Parse(m.Groups["n"].Value) : 0;',
    '}'];
  var ubga = src.apply(null, ubgread(1).concat(ubgremotes(false), [''], ubgweb));
  var ubgb = src.apply(null, ubgread(2).concat(ubgremotes(false), ubgbranches(false), [''], ubgweb, ubgcount));
  var ubgc = src.apply(null, ubgread(3).concat(ubgremotes(false), ubgbranches(false), ubgstatus, [''], ubgweb, ubgcount));
  var ubgd = src.apply(null, ubgread(3).concat(ubgremotes(true), ubgbranches(true), ubgstatus, [
    'if (toOpen.Count == 0) Console.WriteLine("No pull requests to open");',
    'else if (originWeb == "") Console.WriteLine("No GitHub origin for pull requests");',
    'else foreach (string b in toOpen) Console.WriteLine($"Push {b}, then open {originWeb}/compare/main...{b}");',
    ''], ubgweb, ubgcount));
  var GT = "$ git remote -v\norigin\tgit@github.com:kurenai-dev/kos-web.git (fetch)\norigin\tgit@github.com:kurenai-dev/kos-web.git (push)\nbackup\thttps://gitlab.com/kurenai-dev/kos-web.git (fetch)\nbackup\thttps://gitlab.com/kurenai-dev/kos-web.git (push)\n$ git branch -vv\n  docs/readme  1a2b3c4 [origin/docs/readme] docs: a clearer README\n* feat/weekend 5d6e7f8 [origin/feat/weekend: ahead 3] feat: weekend projects\n  fix/toast    9a8b7c6 [origin/fix/toast: ahead 1, behind 2] fix: a quieter toast\n  main         0f1e2d3 [origin/main: behind 4] Merge pull request #41\n  old/spike    4c5d6e7 [origin/old/spike: gone] wip\n  try/regex    8b9a0c1 wip: regex experiments\n$ git status --short\n M js/data/code.js\nM  css/code.css\n?? notes.txt\n D old.txt\nA  new.cs";
  var GT_R = "origin: https://github.com/kurenai-dev/kos-web\nbackup: not on GitHub";
  var GT_B = GT_R + "\ndocs/readme: up to date\nfeat/weekend (current): 3 to push\nfix/toast: 1 to push, 2 to pull: pull first\nmain: 4 to pull\nold/spike: its branch on GitHub was deleted\ntry/regex: not on GitHub yet: git push -u origin try/regex";
  var GT_S = GT_B + "\nNot committed: 2 modified, 1 new, 1 deleted, 1 untracked";
  var GH = "$ git status --short\n$ git remote -v\norigin\thttps://github.com/ada-l/notes (fetch)\norigin\thttps://github.com/ada-l/notes (push)\n$ git branch -vv\n* main 3e4f5a6 [origin/main] chore: tidy";
  var GN = "$ git remote -v\n$ git branch -vv\n* main 1234567 first commit\n$ git status --short\n?? Program.cs\n?? Notes.csproj";
  var GL2 = "$ git remote -v\norigin\tgit@gitlab.com:kurenai/kos.git (fetch)\norigin\tgit@gitlab.com:kurenai/kos.git (push)\nupstream\thttps://github.com/dotnet/runtime.git (fetch)\nupstream\thttps://github.com/dotnet/runtime.git (push)\n$ git branch -vv\n* feat/x abc1234 [origin/feat/x: ahead 2] feat: x\n  main   def5678 [origin/main: ahead 1] fix: straight on main\n$ git status --short\nMM both.cs\nAM added.cs\nR  a.cs -> b.cs";
  W["wp-ub-push-check"] = { unit: "B", lesson: "B.6", title: "The push check", hours: "1–2 hours",
    brief: [
      "Before you shut the laptop on a Friday, three git commands tell you whether your work is safe: `git remote -v` says where GitHub is, `git branch -vv` says which branches have commits GitHub has not seen, and `git status --short` says what you have not even committed. Reading all three every time is the bit people skip.",
      "You are going to write the tool that reads them for you, here in the app, from the text the commands print. It turns each remote into its GitHub web address, gives every branch one line of advice, counts what is not committed, and builds the link to open a pull request for each branch you are about to push. It runs on units 1 to 6, aimed at lessons B.5 and B.6."
    ],
    skills: ["git", "github", "regex-groups", "dictionary", "methods"],
    reward: { xp: 50, gold: 6, hp: 0 },
    reflect: ["Run the three commands on one of your own repositories and paste the output in. What did your tool tell you that you had not noticed?", "A branch that is ahead AND behind is told to pull first. Why is that the safe order?", "Which part of git's output was hardest to match with a regular expression, and how would `git branch --format` have made it easier?"],
    steps: [
      { id: "wp-ub-push-check-1", title: "Where is GitHub?", tier: "warm-up", minutes: 20, concepts: ["github", "git"], requires: ["regex-groups", "input-loop"],
        statement: ["The input is a terminal transcript, read until it ends: a line starting `$ ` is a command, and the lines after it are what it printed. In this step use only the lines after `$ git remote -v`, which look like this (a tab after the name):", { code: { lang: "", src: "origin\tgit@github.com:kurenai-dev/kos-web.git (fetch)\norigin\tgit@github.com:kurenai-dev/kos-web.git (push)" } }, "For each `(fetch)` line print the remote and its GitHub web address, from either an SSH address (`git@github.com:owner/repo.git`) or an HTTPS one (`https://github.com/owner/repo`, `.git` optional):", { code: { lang: "", src: "origin: https://github.com/kurenai-dev/kos-web\nbackup: not on GitHub" } }, "If there are none print `No remotes`. Write `string WebAddress(string url)`, which returns `\"\"` for an address that is not GitHub's."],
        starter: "using System.Text.RegularExpressions;\n\nvar remotes = new List<string>();\nstring section = \"\", line;\n\n// Read to the end, keeping the lines that follow \"$ git remote -v\"; then print each (fetch) remote.\n",
        examples: [{ stdin: GT, out: GT_R }, { stdin: GN, out: "No remotes" }],
        hidden: [{ stdin: GH, out: "origin: https://github.com/ada-l/notes" }, { stdin: GL2, out: "origin: not on GitHub\nupstream: https://github.com/dotnet/runtime" }, { stdin: "", out: "No remotes" }],
        rules: [uses(/string\s+WebAddress\s*\(\s*string\s+\w+\s*\)/, "Write string WebAddress(string url).", "web"), uses(/\(\?<\w+>/, "Use named groups in your patterns.", "groups")],
        hints: ["Keep a section variable: a line starting \"$ \" sets it to the command; any other line belongs to the current section.", "@\"^(?<name>\\S+)\\s+(?<url>\\S+) \\(fetch\\)$\" matches a fetch line; \\s+ covers the tab.", "One pattern can take both forms: @\"^(git@github\\.com:|https://github\\.com/)(?<repo>[\\w.-]+/[\\w.-]+?)(\\.git)?/?$\". The lazy +? leaves .git for the optional group."],
        answer: ubga },
      { id: "wp-ub-push-check-2", title: "What needs pushing?", tier: "core", minutes: 30, concepts: ["git"], requires: ["regex-groups", "methods"],
        statement: ["Also read the lines after `$ git branch -vv`. Each is a `*` (the branch you are on) or a space, a space, the branch name, a short hash, then its upstream in square brackets if it has one, `[origin/main: ahead 1, behind 2]`, then the last commit's message.", "After the remotes, give every branch one line of advice, `(current)` after the one you are on:", { ul: ["no brackets: `try/regex: not on GitHub yet: git push -u origin try/regex`", "`: gone`: `old/spike: its branch on GitHub was deleted`", "nothing after the upstream: `docs/readme: up to date`", "only ahead: `feat/weekend (current): 3 to push`; only behind: `main: 4 to pull`", "both: `fix/toast: 1 to push, 2 to pull: pull first`"] }, "Write `int Count(string state, string word)`, which reads the number after `ahead` or `behind` (0 if it is not there)."],
        starter: next(ubga, "keep the `git branch -vv` lines too, and print one line of advice for each branch."),
        examples: [{ stdin: GT, out: GT_B }, { stdin: GN, out: "No remotes\nmain (current): not on GitHub yet: git push -u origin main" }],
        hidden: [{ stdin: GH, out: "origin: https://github.com/ada-l/notes\nmain (current): up to date" }, { stdin: GL2, out: "origin: not on GitHub\nupstream: https://github.com/dotnet/runtime\nfeat/x (current): 2 to push\nmain: 1 to push" }, { stdin: "$ git branch -vv\n  a 1111111 [origin/a: behind 12] x\n* b 2222222 [origin/b: ahead 10, behind 1] y", out: "No remotes\na: 12 to pull\nb (current): 10 to push, 1 to pull: pull first" }],
        rules: [uses(/int\s+Count\s*\(\s*string\s+\w+\s*,\s*string\s+\w+\s*\)/, "Write int Count(string state, string word).", "count")],
        hints: ["One pattern takes the line apart: @\"^(?<cur>[* ]) (?<name>\\S+)\\s+[0-9a-f]+ (\\[(?<up>[^\\]:]+)(: (?<state>[^\\]]+))?\\])?\". The bracket part is optional.", "m.Groups[\"up\"].Success says whether there was an upstream at all; m.Groups[\"state\"].Value is \"\", \"gone\", or the ahead and behind counts.", "Count matches word + @\" (?<n>\\d+)\" in the state and returns int.Parse of n, or 0 when it does not match. Decide the advice from the most serious case down."],
        answer: ubgb },
      { id: "wp-ub-push-check-3", title: "Not even committed", tier: "core", minutes: 20, concepts: ["git"], requires: ["dictionary", "counting"],
        statement: ["Also read the lines after `$ git status --short`. Each starts with a two-character code, then a space and a path: `??` is untracked, and otherwise an `A` in either column is new, a `D` deleted, an `M` modified (in that order of priority). Ignore any other code.", "After the branches, count them in this order, leaving out a kind with none:", { code: { lang: "", src: "Not committed: 2 modified, 1 new, 1 deleted, 1 untracked" } }, "With nothing to count print `Working tree clean`."],
        starter: next(ubgb, "keep the `git status --short` lines too, and count the changes by kind with a dictionary."),
        examples: [{ stdin: GT, out: GT_S }, { stdin: GN, out: "No remotes\nmain (current): not on GitHub yet: git push -u origin main\nNot committed: 2 untracked" }],
        hidden: [{ stdin: GH, out: "origin: https://github.com/ada-l/notes\nmain (current): up to date\nWorking tree clean" }, { stdin: GL2, out: "origin: not on GitHub\nupstream: https://github.com/dotnet/runtime\nfeat/x (current): 2 to push\nmain: 1 to push\nNot committed: 1 modified, 1 new" }, { stdin: "", out: "No remotes\nWorking tree clean" }],
        rules: [uses(/Dictionary\s*<\s*string\s*,\s*int\s*>/, "Count the kinds in a Dictionary<string, int>.", "dictionary")],
        hints: ["s.Substring(0, 2) is the code; skip a line too short to have one.", "Check \"??\" first, then whether the code contains \"A\", then \"D\", then \"M\": MM is one modified file, AM one new one.", "counts[kind] = counts.GetValueOrDefault(kind) + 1; then walk the four kinds in order and keep those the dictionary has."],
        answer: ubgc },
      { id: "wp-ub-push-check-4", title: "Open a pull request", tier: "stretch", minutes: 20, concepts: ["github"], requires: ["list", "string-methods"],
        statement: ["Last, for each branch with commits to push (it has an upstream that is not gone, and is ahead), other than `main`, print the GitHub link that compares it with `main`, using `origin`'s web address:", { code: { lang: "", src: "Push feat/weekend, then open https://github.com/kurenai-dev/kos-web/compare/main...feat/weekend" } }, "With no such branch print `No pull requests to open`; if there are some but `origin` is not on GitHub, `No GitHub origin for pull requests`."],
        starter: next(ubgc, "remember origin's web address and the branches with commits to push, then print a compare link for each."),
        examples: [{ stdin: GT, out: GT_S + "\nPush feat/weekend, then open https://github.com/kurenai-dev/kos-web/compare/main...feat/weekend\nPush fix/toast, then open https://github.com/kurenai-dev/kos-web/compare/main...fix/toast" }, { stdin: GH, out: "origin: https://github.com/ada-l/notes\nmain (current): up to date\nWorking tree clean\nNo pull requests to open" }],
        hidden: [{ stdin: GL2, out: "origin: not on GitHub\nupstream: https://github.com/dotnet/runtime\nfeat/x (current): 2 to push\nmain: 1 to push\nNot committed: 1 modified, 1 new\nNo GitHub origin for pull requests" }, { stdin: GN, out: "No remotes\nmain (current): not on GitHub yet: git push -u origin main\nNot committed: 2 untracked\nNo pull requests to open" }, { stdin: "$ git branch -vv\n* main 1a1a1a1 [origin/main: ahead 2] a\n  ui 2b2b2b2 [origin/ui: ahead 1, behind 1] b\n$ git remote -v\norigin\thttps://github.com/ada-l/notes.git (fetch)", out: "origin: https://github.com/ada-l/notes\nmain (current): 2 to push\nui: 1 to push, 1 to pull: pull first\nWorking tree clean\nPush ui, then open https://github.com/ada-l/notes/compare/main...ui" }],
        rules: [uses(/compare\/main\.\.\./, "Build the link as …/compare/main...branch.", "compare")],
        hints: ["Set a string originWeb = \"\" before the remotes loop and fill it in when the remote's name is origin.", "In the branches loop, add the name to a List<string> when it is tracked, not gone, ahead > 0 and not main.", "Check the list first, then originWeb, so a repository with nothing to push never complains about its remote."],
        answer: ubgd }
    ] };

  K.add({ weekend: W });
})();

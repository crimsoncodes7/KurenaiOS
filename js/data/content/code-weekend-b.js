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

  K.add({ weekend: W });
})();

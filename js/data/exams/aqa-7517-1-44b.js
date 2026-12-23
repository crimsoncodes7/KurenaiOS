/* Kurenai OS — js/data/exams/aqa-7517-1-44b.js
   AQA 7517 Paper 1, the full Companion (roadmap 5.8; invariant 130):
   4.4.3.1, 4.4.4.1–4, 4.4.4.6 and 4.4.5.1 (BNF, complexity, computability, Turing machines).
   AUTHORED, original (see aqa-7517-2-45.js for the shape and the rules): every
   question and worked answer is written by KurenaiOS in the board's style;
   real questions are referenced by series and number only (from the index),
   and a trap that cites a series paraphrases our own examiner's-report notes
   (tools/exam-index/reports/aqa-7517-1.md). Every trace, output, count and
   number was produced by running a program before it was written.          */
(function () {
  var X = window.KOS_EXAMS = window.KOS_EXAMS || {};
  var D = X.deep = X.deep || {};
  var P = D["aqa-7517-1"] = D["aqa-7517-1"] || { leaves: {} };
  P.leaves = P.leaves || {};
  var L = P.leaves;

  /* ---- figures: a syntax diagram (box = non-terminal, rounded = terminal)
     and a state transition diagram (label: read | write, move) ---- */
  function nonT(id, x, y, t, w) { return { node: id, at: [x, y], shape: "box", w: w || 78, h: 28, t: t, c: "accent" }; }
  function ter(id, x, y, t, w) { return { node: id, at: [x, y], shape: "pill", w: w || 34, h: 28, t: t, c: "accent2" }; }
  function path(pts) {
    var n = pts.length, tip = { line: [pts[n - 2], pts[n - 1]], arrow: true, c: "text2", w: 1.6 };
    return n > 2 ? [{ poly: pts, close: false, c: "text2", w: 1.6 }, tip] : [tip];
  }
  function draw(w, h, parts, cap) { return { w: w, h: h, items: [].concat.apply([], parts), cap: cap }; }

  /* ================= 4.4.3 Context-free languages: BNF ================= */
  var TEMP_FIG = draw(590, 140, [
    ter("minus", 72, 70, "-"), nonT("d1", 185, 70, "<digit>"), ter("dot", 292, 70, "."), nonT("d2", 372, 70, "<digit>"), ter("C", 500, 70, "C"), ter("F", 500, 118, "F"),
    path([[8, 70], [54, 70]]), path([[90, 70], [145, 70]]), path([[225, 70], [274, 70]]), path([[310, 70], [332, 70]]), path([[412, 70], [482, 70]]), path([[518, 70], [580, 70]]),
    path([[28, 70], [28, 118], [112, 118], [112, 72]]), path([[238, 70], [238, 24], [130, 24], [130, 68]]),
    path([[254, 70], [254, 118], [428, 118], [428, 72]]), path([[448, 70], [448, 118], [482, 118]]), path([[518, 118], [545, 118], [545, 72]])
  ], "A syntax diagram for <temperature>. Follow the arrows from left to right: a box is replaced by its own rule, a rounded symbol is typed exactly.");
  var ARRAY_FIG = draw(420, 170, [
    { text: [8, 14], t: "<array>", b: true, size: 12, pos: "e" }, ter("lb", 80, 44, "["), nonT("items", 185, 44, "<items>"), ter("rb", 290, 44, "]"),
    path([[20, 44], [62, 44]]), path([[98, 44], [146, 44]]), path([[224, 44], [272, 44]]), path([[308, 44], [360, 44]]),
    { text: [8, 82], t: "<items>", b: true, size: 12, pos: "e" }, nonT("item", 185, 108, "<item>"), ter("comma", 185, 150, ","),
    path([[20, 108], [146, 108]]), path([[224, 108], [360, 108]]), path([[262, 108], [262, 150], [203, 150]]), path([[167, 150], [108, 150], [108, 110]])
  ], "Syntax diagrams for <array> and <items>.");
  var TICKET_FIG = draw(520, 130, [
    nonT("L", 85, 40, "<letter>"), nonT("D", 225, 40, "<digit>"), ter("X", 355, 40, "X"),
    path([[8, 40], [45, 40]]), path([[125, 40], [185, 40]]), path([[265, 40], [337, 40]]), path([[373, 40], [440, 40]]),
    path([[285, 40], [285, 84], [165, 84], [165, 42]]), path([[305, 40], [305, 112], [405, 112], [405, 42]])
  ], "A syntax diagram for <ticket>. <letter> is A, B or C; <digit> is 0 to 9.");

  L["4.4.3.1"] = {
    archetypes: [
      { id: "cs.bnf",
        rules: ["`<name>` is a non-terminal: keep replacing it. Anything outside `< >` is a terminal: it must appear in the string exactly as written.",
          "To check a string, start at the top rule and account for EVERY symbol, left to right. One symbol left over makes it invalid.",
          "In a syntax diagram, any route along the arrows from entry to exit gives a valid string. A bypass means optional; a loop back means repeat.",
          "To say why a string is invalid, name the rule or the part that breaks it (\"there is no unit after the number\").",
          "To count strings, multiply along a sequence and add across each `|`. A recursive rule defines infinitely many."],
        traps: [{ text: "Judging by meaning instead of by the rules. `A0` or `-0F` may look silly, but if the rules can produce it, it is valid." },
          { text: "Adding where you should multiply when counting. 3 sizes AND 4 drinks is 3 × 4; a drink on its own OR a drink with an extra is a sum." }],
        variations: [
          { v: "A", t: "Check strings against a set of rules", m: 4,
            ctx: "A warehouse labels its storage bays using these BNF rules.",
            code: ["<bay>    ::= <zone><number> | <zone><number>-<zone>", "<zone>   ::= A | B | C", "<number> ::= <digit> | <digit><number>", "<digit>  ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9"],
            q: "For each of these strings, state Yes or No for whether it is a valid `<bay>`: `B407`, `C-12`, `A5-C`, `BB3`.",
            steps: [["`B407`: Yes. `<zone>` gives B and `<number>` gives 407 by using its second alternative twice.", "MP1", "<digit><number> repeats, so any length of number is allowed"],
              ["`C-12`: No. A `<number>` must follow the first `<zone>` before any hyphen.", "MP2", "A hyphen is only ever followed by a zone, and preceded by a number"],
              ["`A5-C`: Yes, by the second alternative of `<bay>`.", "MP3", "A, then 5, then -, then C"],
              ["`BB3`: No. A `<zone>` is one letter and must be followed by a digit.", "MP4", "Only one zone can come before the number"]],
            trap: "One mark a string: write Yes or No for every one, even when you are unsure." },
          { v: "B", t: "Show that a string is valid", m: 3,
            ctx: "Simple expressions are defined by these BNF rules.",
            code: ["<expr>   ::= <term> | <term>+<expr>", "<term>   ::= <factor> | <factor>*<term>", "<factor> ::= <var> | (<expr>)", "<var>    ::= x | y | z"],
            q: "Show how the rules can be used to produce the string `x*(y+x)`.",
            steps: [["`<expr>` → `<term>` → `<factor>*<term>`, and the first `<factor>` → `<var>` → `x`. This gives `x*<term>`.", "MP1", "Choose the alternative of <term> that contains *"],
              ["The remaining `<term>` → `<factor>` → `(<expr>)`. This gives `x*(<expr>)`.", "MP2", "Brackets only come from <factor>, and they restart <expr>"],
              ["Inside the brackets, `<expr>` → `<term>+<expr>`, and each side goes to `<factor>` → `<var>`: `y` and `x`. Result: `x*(y+x)`.", "MP3", "Every non-terminal has been replaced by terminals"]],
            trap: "Writing \"it is valid because it looks like normal algebra\" scores nothing. Name the rule used at each replacement." },
          { v: "C", t: "Follow a syntax diagram", m: 5, fig: TEMP_FIG,
            q: "The figure is a syntax diagram for `<temperature>`, where `<digit>` is one of 0 to 9. For each of these strings, state whether it is a valid temperature: `-4.5C`, `21`, `100F`, `7.25C`, `-0F`.",
            steps: [["`-4.5C`: valid. It takes the minus sign, one digit, the point and a digit, then C.", "MP1", "Both optional parts are used"],
              ["`21`: not valid. Every route ends with C or F.", "MP2", "There is no bypass around the unit"],
              ["`100F`: valid. It bypasses the minus sign, loops for three digits, bypasses the point, then takes F.", "MP3", "The loop gives more digits"],
              ["`7.25C`: not valid. After the point there is exactly one digit, with no loop.", "MP4", "Only the first digit box can repeat"],
              ["`-0F`: valid. The rules check the form of the string, not whether it is sensible.", "MP5", "Syntax, not meaning"]] },
          { v: "D", t: "Count the strings a rule defines", m: 4,
            ctx: "A café's voice system accepts orders defined by these BNF rules. (Spaces between words are ignored.)",
            code: ["<order> ::= <size><drink> | <size><drink> with <extra>", "<size>  ::= small | medium | large", "<drink> ::= tea | coffee | cocoa | milk", "<extra> ::= sugar | cream"],
            q: "(i) Calculate the number of different orders that the rules define. Show your working. (ii) The first rule is replaced by `<order> ::= <size><drink> | <size><drink> and <order>`. State how many orders are now defined, and explain why.",
            steps: [["(i) Without an extra: 3 × 4 = 12. With an extra: 3 × 4 × 2 = 24.", "MP1", "Multiply along each sequence"],
              ["12 + 24 = 36 orders.", "MP2", "The two alternatives are joined by |, so add"],
              ["(ii) Infinitely many.", "MP3", "Not \"a lot\": the number has no limit"],
              ["Because the rule is recursive: `<order>` appears in its own definition, so orders can be joined with \"and\" without limit.", "MP4", "The reason is the recursion"]] }
        ] },
      { id: "cs.bnf-write", title: "Write, combine or change a BNF rule", match: "write a bnf|combine two|modify a bnf",
        rules: ["Set out every rule as `<name> ::= alternative | alternative`. One `::=`, and `|` between alternatives, never a comma.",
          "\"One or more\" is recursion: a base case, then the same thing followed by the rule itself: `<x> ::= <item> | <item><x>`.",
          "A separator (a comma, a full stop) goes only in the recursive alternative, so it can never come last.",
          "\"Exactly two\" or \"up to three\" needs no recursion: write each length out as its own alternative.",
          "If the question says ONE rule or ONE change, two rules score nothing. Test your rule on the shortest string and on a longer one."],
        traps: [{ text: "Leaving out the non-recursive alternative. `<items> ::= <item>,<items>` can never finish, so it defines no strings at all." },
          { text: "Using regular expression symbols in BNF. `<digit>+` and `<sign>?` are not BNF: use recursion for repeats and a second alternative for an optional part." }],
        variations: [
          { v: "A", t: "A rule with a limited length", m: 2,
            q: "A locker label is two letters followed by a number of one, two or three digits, for example `KT7` or `KT708`. The rules for `<letter>` and `<digit>` are already defined. Write BNF rules for `<label>` and `<number>`.",
            steps: [["`<label> ::= <letter><letter><number>`", "MP1", "Exactly two letters, so write it twice"],
              ["`<number> ::= <digit> | <digit><digit> | <digit><digit><digit>`", "MP2", "Up to three digits: one alternative for each length"]],
            trap: "A recursive `<number>` loses the second mark: it would allow `KT7081`, which has four digits." },
          { v: "B", t: "Turn a syntax diagram into BNF", m: 3, fig: ARRAY_FIG,
            q: "The figure shows syntax diagrams for `<array>` and `<items>`, for example `[4]` or `[4,7,7]`. `<item>` is already defined. Write the BNF production rules for `<array>` and `<items>`.",
            steps: [["`<array> ::= [<items>]`", "MP1", "The square brackets are terminals, typed once at each end"],
              ["`<items> ::= <item>` as the non-recursive case …", "MP2", "The straight route through the diagram"],
              ["… `| <item>,<items>` as the recursive case.", "MP3", "The loop back passes a comma, so the comma goes with the recursion. A. <items>,<item>"]],
            trap: "`<items> ::= <item> | <item>,` looks like the loop but stops after one comma. The loop must go back to `<items>`." },
          { v: "C", t: "Combine two rules", m: 1,
            ctx: "A toy robot's commands are defined by these BNF rules.",
            code: ["<command> ::= <dir><steps>", "<command> ::= turn <dir>", "<dir>     ::= left | right", "<steps>   ::= <digit> | <digit><steps>"],
            q: "Write ONE rule that could replace the two rules with `<command>` on the left-hand side, without changing which commands are valid.",
            steps: [["`<command> ::= <dir><steps> | turn <dir>`", "MP1", "The two right-hand sides become alternatives. A. either order. R. more than one rule"]] },
          { v: "D", t: "Change one rule to allow a new form", m: 2,
            ctx: "A file of messages is defined by these BNF rules. `<word>` is already defined as one or more letters.",
            code: ["<message> ::= <name>:<text>", "<name>    ::= <word>", "<text>    ::= <word> | <word> <text>"],
            q: "At present the only valid message has a name, a colon and some text, such as `Ada: see you soon`. (i) Change ONE rule so that a message may also have no name and no colon, such as `see you soon`. (ii) Change ONE rule so that a name may instead be two words, such as `Ada Byron`, but never three.",
            steps: [["(i) `<message> ::= <name>:<text> | <text>`", "MP1", "Keep the old form and add an alternative; the old messages must stay valid"],
              ["(ii) `<name> ::= <word> | <word> <word>`", "MP2", "Not recursive: a recursive rule would allow three words or more"]],
            trap: "Using `<text>` as the new alternative for `<name>` would allow a name of any length." },
          { v: "E", t: "Write the whole set of rules", m: 4,
            q: "An unsigned fixed point binary value is one or more bits, a binary point, and one or more bits, for example `101.1` or `0.01`. It may have a minus sign in front. Write a set of BNF rules that defines `<fixed>`.",
            steps: [["`<bit> ::= 0 | 1`", "MP1", "The terminals"],
              ["`<bits> ::= <bit> | <bit><bits>`", "MP2", "One or more bits: base case and recursive case"],
              ["`<fixed> ::= <bits>.<bits>` …", "MP3", "At least one bit on each side, because <bits> is never empty"],
              ["… `| -<bits>.<bits>`", "MP4", "The optional sign is a second alternative. A. a separate rule for the unsigned part, used twice"]] }
        ] },
      { id: "cs.bnf-power", title: "Why BNF can define what a regular expression cannot", match: "regular languages|languages are regular",
        rules: ["The key word is RECURSION: a BNF rule can contain itself with symbols on BOTH sides, so every opening symbol brings its own closing one.",
          "A regular expression is equivalent to a finite state machine. It has a fixed number of states, so it cannot count without limit.",
          "Not regular: matching or nested brackets to any depth, n of one thing followed by n of another, palindromes of any length.",
          "Still regular: anything with a fixed limit, repeats that need no matching, and any finite list of strings.",
          "BNF can define every regular language as well, so \"defined in BNF\" does not mean \"not regular\"."],
        traps: [{ text: "Saying a regular expression \"cannot repeat\". It can, with `*` and `+`. What it cannot do is make one repeat MATCH the length of another." },
          { text: "Saying BNF is \"easier to read\" or \"shorter\". The question is about which languages can be defined at all." }],
        variations: [
          { v: "A", t: "Explain the difference for a real language", m: 2,
            q: "A compiler's writer defines statements in BNF. In the language, an `IF` block may contain another `IF` block, to any depth, and each `IF` must have its own `ENDIF`. Explain why this could not be defined by a regular expression.",
            steps: [["The nesting can be of any depth, so checking it means counting how many `IF`s are still open; a regular expression (a finite state machine) has only a fixed number of states and cannot count without limit.", "MP1", "What a regular expression lacks"],
              ["BNF rules can be recursive, so a block's rule can contain a block between its own `IF` and `ENDIF`.", "MP2", "What BNF has. Name recursion"]] },
          { v: "B", t: "Decide which languages are regular", m: 3,
            q: "For each language, state whether it can be defined by a regular expression, and give a reason. (i) Strings of 0s and 1s with an even number of 1s. (ii) Some 0s followed by the same number of 1s. (iii) Strings of brackets, at most two deep, in which every bracket is matched.",
            steps: [["(i) Yes. A machine needs only two states, \"even so far\" and \"odd so far\".", "MP1", "Remembering odd or even is not counting without limit"],
              ["(ii) No. It would have to remember how many 0s there were, and there is no limit to that number.", "MP2", "Two lengths that must match"],
              ["(iii) Yes. The depth is limited to 0, 1 or 2, so three states are enough.", "MP3", "A fixed limit makes it regular"]],
            trap: "Brackets are not an automatic \"no\". It is brackets nested to ANY depth that need BNF." },
          { v: "C", t: "Write a rule that matches both ends", m: 3,
            q: "A valid `<nest>` is one or more opening braces followed by the same number of closing braces, for example `{}` or `{{{}}}`. (i) Write a BNF rule for `<nest>`. (ii) Explain how the rule makes sure that the numbers of opening and closing braces are equal.",
            steps: [["(i) `<nest> ::= {}` …", "MP1", "The base case: the shortest valid string"],
              ["… `| {<nest>}`", "MP2", "The recursion is in the MIDDLE, between the two braces"],
              ["(ii) Each use of the rule adds one opening brace and one closing brace together, so there can never be more of one than the other.", "MP3", "This is what no regular expression can do"]],
            trap: "`<nest> ::= {<nest> | <nest>}` puts the braces in separate alternatives, so they no longer come in pairs (and it never ends)." },
          { v: "D", t: "Write a BNF language as a regular expression", m: 2,
            ctx: "A language of strings is defined by this BNF rule.",
            code: ["<w> ::= a | b<w>"],
            q: "(i) Write a regular expression that defines the same language. (ii) State what this shows about recursion and regular expressions.",
            steps: [["(i) `b*a`: the shortest strings are a, ba, bba, bbba.", "MP1", "Any number of b's, then one a"],
              ["(ii) A recursive BNF rule can still define a regular language: here the recursion is only at the END of the rule, so it is simple repetition.", "MP2", "Recursion alone is not the test; matching both ends is"]] }
        ] }
    ],
    practice: [
      [1, 2, "In the BNF rule `<pet> ::= cat | <colour> cat`, state one terminal and one non-terminal.", ["Terminal: `cat` (1)", "Non-terminal: `<colour>` // `<pet>` (1)"], { arch: "cs.bnf" }],
      [1, 1, "The rule `<colour> ::= red | blue` must be changed so that green is also allowed. Write the changed rule.", ["`<colour> ::= red | blue | green` (1)"], { arch: "cs.bnf-write" }],
      [1, 1, "State the feature of BNF rules that lets them define brackets nested to any depth.", ["Recursion // a rule can refer to itself (1)"], { arch: "cs.bnf-power" }],
      [2, 3, "The figure is a syntax diagram for `<ticket>`. For each of these strings, state Yes or No for whether it is a valid ticket: `B52X`, `C9`, `A4X7`.", ["`B52X`: Yes (1)", "`C9`: Yes, the X can be bypassed (1)", "`A4X7`: No, nothing can follow the X (1)"], { arch: "cs.bnf", fig: TICKET_FIG }],
      [2, 3, "A software version is defined by the BNF rules shown, where `<nat>` is a natural number. For each of these strings, state whether it is a valid `<version>`, and for each one that is not, say why: `v2-beta`, `v10.04`, `v1.2.3`.", ["`v2-beta`: not valid, `-beta` can only follow the form with a full stop and a second number (1)", "`v10.04`: valid (1)", "`v1.2.3`: not valid, there can be at most one full stop (1)"], { arch: "cs.bnf", code: ["<version> ::= v<nat> | v<nat>.<nat> | v<nat>.<nat>-beta", "<nat>     ::= <digit> | <digit><nat>", "<digit>   ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9"] }],
      [2, 2, "Calculate the number of different messages defined by the BNF rules shown. Show your working.", ["3 × 2 × 4 = 24 with a thing and 3 × 2 = 6 without (1)", "24 + 6 = 30 (1)"], { arch: "cs.bnf", code: ["<message> ::= <who><verb><thing> | <who><verb>", "<who>     ::= Mia | Tom | Zed", "<verb>    ::= sees | hears", "<thing>   ::= rain | wind | thunder | snow"] }],
      [2, 2, "A route is one or more station names separated by `>`, for example `Hexham>Leeds>York`. `<station>` is already defined. Write a BNF rule for `<route>`.", ["Non-recursive case: `<route> ::= <station>` … (1)", "Recursive case with the separator: … `| <station>><route>` (1)", "A. `<route>><station>`. Max 1 if any error, such as a missing |"], { arch: "cs.bnf-write" }],
      [3, 3, "A string of 0s and 1s is a palindrome if it reads the same in both directions. Write a BNF rule for `<pal>`, a palindrome with an odd number of bits, for example `1`, `010` or `11011`.", ["`<pal> ::= 0 | 1` as the non-recursive cases (1)", "… `| 0<pal>0` (1)", "… `| 1<pal>1` (1)"], { arch: "cs.bnf-power" }],
      [3, 3, "A student writes `<list> ::= () | (<list>) | <list><list>` and claims that `(()())` is valid but `())(` is not. State whether the student is right about each string, and explain why no regular expression could define this language.", ["`(()())` is valid: `(<list>)` with `<list><list>` inside it, each `()` (1)", "`())(` is not valid: every rule puts an opening bracket before the bracket that closes it (1)", "The brackets can be nested to any depth, and a regular expression / FSM has a fixed number of states so cannot count them (1)"], { arch: "cs.bnf-power" }]
    ]
  };

  /* ================= 4.4.4.1 Comparing algorithms ================= */
  L["4.4.4.1"] = {
    archetypes: [
      { id: "cs.big-o",
        rules: ["Learn the list cold: stack push or pop, array access O(1); binary search and balanced tree search O(log n); linear search and any tree traversal O(n); merge sort O(n log n); bubble sort O(n²).",
          "The reason is a separate mark. Say how the work GROWS as n grows, not \"it is quick\".",
          "Halving the data at each step gives log n. Visiting every item gives n. A pass of n items, done n times, gives n².",
          "Big-O describes the worst case unless the question says best or average.",
          "Write the whole thing: O(n log n), not \"n log n\" or \"O(log n)\" for a merge sort."],
        traps: [{ text: "Giving a tree traversal as O(log n) because trees are \"halving\". A SEARCH follows one path; a TRAVERSAL visits every node, so it is O(n)." },
          { text: "Giving merge sort as O(log n). The splitting makes about log n levels, but n items are merged at every level: O(n log n)." }],
        variations: [
          { v: "A", t: "Complete a table of standard algorithms", m: 4,
            q: "Copy and complete the table to show the time complexity of each algorithm, in Big-O notation, where n is the number of items.\n\n| Algorithm | Time complexity |\n|---|---|\n| Pop an item from a stack |  |\n| Post-order traversal of a binary tree |  |\n| Merge sort |  |\n| Search of a balanced binary search tree |  |",
            steps: [["Pop an item from a stack: O(1).", "MP1", "Only the top item is touched, however many are below it"],
              ["Post-order traversal: O(n).", "MP2", "Every node is visited once"],
              ["Merge sort: O(n log n).", "MP3", "About log n levels, n items merged at each"],
              ["Search of a balanced binary search tree: O(log n).", "MP4", "One path from the root; each comparison discards about half the nodes"]] },
          { v: "B", t: "Match the counts to the algorithm", m: 4,
            ctx: "Four algorithms, P, Q, R and S, were each run on lists of different sizes. The table shows the number of comparisons each one made in its worst case. The algorithms are, in some order, a linear search, a binary search, a merge sort, and a bubble sort in which each pass is one comparison shorter than the last.\n\n| Items | P | Q | R | S |\n|---|---|---|---|---|\n| 64 | 2,016 | 7 | 321 | 64 |\n| 128 | 8,128 | 8 | 769 | 128 |\n| 256 | 32,640 | 9 | 1,793 | 256 |",
            q: "Identify which algorithm is which, giving the time complexity of each.",
            steps: [["P is the bubble sort, O(n²): each time n doubles, the count is about 4 times as big.", "MP1", "2,016 → 8,128 → 32,640"],
              ["Q is the binary search, O(log n): each time n doubles, the count goes up by 1.", "MP2", "Adding a constant when n doubles is the sign of a logarithm"],
              ["R is the merge sort, O(n log n): each doubling gives a little more than twice as many.", "MP3", "321 → 769 → 1,793"],
              ["S is the linear search, O(n): the count doubles when n doubles.", "MP4", "Same rate as n"]],
            trap: "Look at what happens when n DOUBLES, not at the size of one number. At 64 items R could look like anything." },
          { v: "C", t: "Same tree, two complexities", m: 4,
            q: "A balanced binary search tree holds the n products that a shop sells, ordered by product code. (i) State the time complexity of finding one product by its code, and explain your answer. (ii) State the time complexity of printing every product in order of code, and explain your answer.",
            steps: [["(i) O(log n).", "MP1", "A search of a balanced tree"],
              ["Each comparison moves down one level, so about half of the products still possible are discarded each time.", "MP2", "A. doubling the number of products adds only one more comparison"],
              ["(ii) O(n).", "MP3", "An in-order traversal"],
              ["Every product must be visited once to be printed, so twice as many products take twice as long.", "MP4", "A. the number of steps grows at the same rate as n"]] },
          { v: "D", t: "Put the orders in order", m: 3,
            q: "(i) Write these in order from the most time-efficient to the least time-efficient for large n: O(n²), O(1), O(2ⁿ), O(n), O(n log n), O(log n). (ii) State which of them describes a bubble sort and which describes a linear search.",
            steps: [["(i) O(1), O(log n), O(n) …", "MP1", "The first three"],
              ["… O(n log n), O(n²), O(2ⁿ).", "MP2", "n log n sits between n and n², because log n is bigger than 1 but far smaller than n"],
              ["(ii) Bubble sort O(n²); linear search O(n).", "MP3", "Both needed for the mark"]] }
        ] },
      { id: "cs.compare-algorithms", title: "Compare two algorithms: problem size, time and space", match: "compar(e|ing) (two |the )?algorithm|space[- ]efficien|memory (use|requirement)",
        rules: ["Compare how the work GROWS with the size of the problem. The size of the problem is the key issue.",
          "Say what n is: the number of items in the list, of nodes in the tree, of towns on the map.",
          "There are two resources: time (number of steps) and space (amount of memory). An algorithm can win on one and lose on the other.",
          "To find where two algorithms swap places, set their step counts equal and test a value of n on each side.",
          "Finish with a decision tied to the situation: how big n is, how often it runs, how much memory there is."],
        traps: [{ text: "Comparing by seconds. A time in seconds depends on the processor, the language and what else is running; the number of steps as a function of n does not." },
          { text: "\"Algorithm A is better\" with no size given. The answer can be A for a small n and B for a large one." }],
        variations: [
          { v: "A", t: "Find where the better choice changes", m: 4,
            q: "For a problem of size n, algorithm P takes 40n + 200 steps and algorithm Q takes 2n² steps. (i) Calculate the number of steps each takes when n = 10 and when n = 100. (ii) Find the smallest whole number n for which P takes fewer steps than Q. (iii) State which algorithm has the better order of time complexity.",
            steps: [["(i) n = 10: P takes 600 steps, Q takes 200. n = 100: P takes 4,200, Q takes 20,000.", "MP1", "All four values"],
              ["(ii) Try values near where they are equal. n = 24: P = 1,160, Q = 1,152, so Q still takes fewer.", "MP2", "2n² = 40n + 200 gives n ≈ 24.1. A. solving the equation"],
              ["n = 25: P = 1,200, Q = 1,250. The smallest n is 25.", "MP3", "Test the whole number on each side"],
              ["(iii) P: it is O(n) and Q is O(n²).", "MP4", "The constants 40 and 200 do not affect the order", { x: [0, 45], y: [0, 4000], w: 440, h: 250, pad: { l: 52 }, axes: { x: "n", y: "steps" }, items: [{ fn: "40*x+200", label: "P: 40n + 200", at: 34, pos: "s", c: "accent" }, { fn: "2*x^2", label: "Q: 2n²", at: 40, pos: "w", c: "accent2" }, { vline: 24.14 }], cap: "Q is cheaper on the left of the dashed line, P on the right of it for every larger n." }]] },
          { v: "B", t: "Trade memory for time", m: 4,
            ctx: "A program must decide whether a list of n ID numbers contains any duplicate. Method 1 compares every ID with every ID after it in the list. Method 2 goes through the list once, looking each ID up in a hash table of the IDs seen so far and then adding it.",
            q: "Compare the two methods for time and for space, and calculate the number of comparisons that Method 1 makes for 20,000 IDs with no duplicates.",
            steps: [["Method 1 is O(n²): the number of pairs is n(n − 1) ÷ 2.", "MP1", "A loop inside a loop"],
              ["For 20,000 IDs that is 20,000 × 19,999 ÷ 2 = 199,990,000 comparisons.", "MP2", "Show the working"],
              ["Method 2 is O(n) on average: 20,000 look-ups, each taking roughly constant time.", "MP3", "A hash table look-up does not depend on n when collisions are few"],
              ["Method 2 needs extra memory for the hash table, which grows with n; Method 1 needs almost none.", "MP4", "The trade: more space for less time"]],
            trap: "Leaving out the memory. \"Compare\" wants both sides: what is gained and what is paid for it." },
          { v: "C", t: "Why not use a stopwatch?", m: 3,
            q: "Two students each write a program for the same task. Ravi's takes 0.8 seconds on his computer; Mei's takes 1.1 seconds on hers. Ravi says that this proves his algorithm is more efficient. Explain why he may be wrong, and describe a better way to compare the two algorithms.",
            steps: [["The times depend on the hardware, the programming language and the other programs running, not just on the algorithm.", "MP1", "The two computers are different"],
              ["They were timed once, perhaps on different inputs; the result could be the other way round for a larger input.", "MP2", "One size of problem tells you nothing about growth"],
              ["Better: express the number of steps (or the memory) each needs as a function of the size of the problem, n, and compare how those functions grow.", "MP3", "This is what time complexity does"]] },
          { v: "D", t: "Two ways to get the same answer", m: 4,
            ctx: "Both of these C# methods return the sum of the whole numbers from 1 to n.",
            code: ["static long SumA(int n)", "{", "    long total = 0;", "    for (int i = 1; i <= n; i++)", "    {", "        total = total + i;", "    }", "    return total;", "}", "", "static long SumB(int n)", "{", "    return (long)n * (n + 1) / 2;", "}"],
            q: "(i) State the time complexity of each method. (ii) Explain why one is more time-efficient than the other when n is large. (iii) State the value that both return when n = 1000.",
            steps: [["(i) SumA is O(n) …", "MP1", "One loop that runs n times"],
              ["… and SumB is O(1).", "MP2", "One addition, one multiplication and one division, whatever n is"],
              ["(ii) SumA performs n additions, so its time grows with n; SumB performs the same three operations for every n.", "MP3", "Compare the growth, not the number of lines"],
              ["(iii) 500500.", "MP4", "1000 × 1001 ÷ 2"]] },
          { v: "E", t: "Choose an algorithm for a device", m: 4,
            q: "A weather sensor with very little RAM sorts its last 24 temperature readings each time a new one arrives. The other 23 are already in order. A designer must choose between a merge sort and a bubble sort that stops when a pass makes no swaps. Discuss which is the better choice.",
            steps: [["For large lists the merge sort is more time-efficient, O(n log n) against O(n²), but here n is only 24, so the difference in time is tiny.", "MP1", "The size of the problem decides"],
              ["The merge sort needs extra memory for the lists it merges; the bubble sort works in place.", "MP2", "The device has very little RAM"],
              ["The data is nearly sorted, so the bubble sort may stop after very few passes.", "MP3", "If the new reading is placed first and is moved up, one pass puts it right"],
              ["So the bubble sort is the better choice for this device.", "MP4", "A clear decision that follows from the points made"]],
            trap: "Choosing the merge sort \"because O(n log n) is better\" ignores everything the question told you about the device." }
        ] }
    ],
    practice: [
      [1, 1, "An algorithm finds the longest name in a list. State what n, the size of the problem, stands for.", ["The number of names in the list (1)"], { arch: "cs.compare-algorithms" }],
      [1, 2, "State the two resources that are considered when the efficiency of algorithms is compared.", ["Time / the number of steps (1)", "Space / the amount of memory (1)"], { arch: "cs.compare-algorithms" }],
      [1, 1, "State the time complexity of looking at (peeking at) the top item of a stack that holds n items.", ["O(1) // constant (1)"], { arch: "cs.big-o" }],
      [2, 2, "State the time complexity of an in-order traversal of a binary tree with n nodes, and explain why it has that complexity.", ["O(n) (1)", "Every node is visited once, so the number of steps grows at the same rate as n (1)"], { arch: "cs.big-o" }],
      [2, 2, "A sorting algorithm with time complexity O(n²) takes 3 seconds to sort 500 records. Estimate how long it takes to sort 2,000 records. Show your working.", ["n is 4 times as big, so the time is 4² = 16 times as long (1)", "About 48 seconds (1)"], { arch: "cs.big-o" }],
      [2, 3, "Algorithm X takes 6n steps and algorithm Y takes n × log₂ n steps. Calculate the number of steps each takes for n = 16 and for n = 256, and state the value of n for which they take the same number.", ["n = 16: X takes 96, Y takes 64 (1)", "n = 256: X takes 1,536, Y takes 2,048 (1)", "They are equal when log₂ n = 6, so n = 64 (1)"], { arch: "cs.compare-algorithms" }],
      [2, 2, "Recursive and iterative versions of a routine that adds up a list of n numbers both have time complexity O(n). Explain why the recursive version is less space-efficient.", ["Each recursive call puts another stack frame on the call stack (1)", "So the memory it uses grows with n, while the iterative version uses the same few variables whatever n is (1)"], { arch: "cs.compare-algorithms" }],
      [3, 4, "A phone app must find whether any two of 10,000 contacts have the same number. Plan A compares every pair of contacts. Plan B sorts the contacts by number with a merge sort, and then compares each contact with the next one. Compare the number of comparisons the plans need, and state which is better for this task. (log₂ 10,000 ≈ 13.3)", ["Plan A: 10,000 × 9,999 ÷ 2 = 49,995,000 comparisons, O(n²) (1)", "Plan B: about 10,000 × 13.3 = 133,000 comparisons to sort (1)", "plus 9,999 to compare neighbours, so it is O(n log n) overall (1)", "Plan B is better, although it needs extra memory for the merge sort (1)"], { arch: "cs.compare-algorithms" }],
      [3, 3, "\"Algorithm S is O(n) and algorithm T is O(n²), so S is faster than T for every list.\" Explain why this statement is wrong, and what the two complexities do tell you.", ["Big-O leaves out constants, so S may do far more work for each item than T does (1)", "For a small n, T can therefore take fewer steps than S (1)", "They tell you how the time grows: once n is large enough S will always be faster (1)"], { arch: "cs.compare-algorithms" }]
    ]
  };

  /* ================= 4.4.4.2 Maths for understanding Big-O ================= */
  var CURVES_FIG = { x: [0, 8.4], y: [0, 42], w: 460, h: 280, axes: { x: "n", y: "f(n)", xt: [2, 4, 6, 8], yt: [10, 20, 30, 40] }, items: [
    { fn: "2^x", to: 5.3, label: "P", at: 5.1, pos: "w", c: "accent" }, { fn: "x^2", to: 6.4, label: "Q", at: 6.2, pos: "e", c: "accent2" },
    { fn: "3*x", label: "R", at: 7.8, pos: "n", c: "good" }, { fn: "ln(x)/ln(2)", from: 1, label: "S", at: 7.8, pos: "n", c: "text2" }],
    cap: "Four functions of n, labelled P, Q, R and S." };

  L["4.4.4.2"] = {
    archetypes: [
      { id: "cs.permutations",
        rules: ["n DIFFERENT objects can be put in order in n! ways: n × (n − 1) × … × 2 × 1.",
          "Show the product as well as the answer: 5! = 5 × 4 × 3 × 2 × 1 = 120.",
          "If only some places are filled, stop early: 3 places from 8 people is 8 × 7 × 6.",
          "If objects repeat, divide by the factorial of each repeat count, because swapping two equal objects changes nothing.",
          "Adding one more object multiplies the number of orders by the new n, which is why trying every order soon becomes impossible."],
        traps: [{ text: "Using n! when a value may be used again. A 4-digit code that may repeat digits has 10 × 10 × 10 × 10 possibilities, not 10 × 9 × 8 × 7." },
          { text: "\"There are fewer because some letters are the same length\" or \"the same type\". The point is that the same CHARACTER occurs more than once, so some orders give identical strings." }],
        variations: [
          { v: "A", t: "Orders of n different things", m: 3,
            q: "A playlist holds 7 different songs. (i) Calculate how many different orders the songs can be played in, if each is played once. (ii) One more song is added. State how many times larger the number of orders becomes. (iii) State the number of orders for n different songs.",
            steps: [["(i) 7! = 7 × 6 × 5 × 4 × 3 × 2 × 1 = 5,040.", "MP1", "7 choices for the first song, 6 for the next, and so on. A. 7!"],
              ["(ii) 8 times larger (40,320 orders).", "MP2", "8! = 8 × 7!"],
              ["(iii) n!", "MP3", "A. \"n factorial\" or 1 × 2 × … × n"]] },
          { v: "B", t: "When some of the objects are the same", m: 4,
            q: "(i) Calculate the number of different strings that can be made by rearranging all the letters of TOOT. (ii) List them. (iii) Explain why the answer is not 4!.",
            steps: [["(i) T appears twice and O appears twice: 4! ÷ (2! × 2!) = 24 ÷ 4 …", "MP1", "Divide once for each repeated letter"],
              ["… = 6.", "MP2", "The original string counts as one of them"],
              ["(ii) OOTT, OTOT, OTTO, TOOT, TOTO, TTOO.", "MP3", "All six, no repeats"],
              ["(iii) The four letters are not all distinct, so swapping the two Ts (or the two Os) gives the same string: each string is counted 4 times in 4!.", "MP4", "A. some of the 24 orders are duplicates"]] },
          { v: "C", t: "Fill only some of the places", m: 3,
            q: "A bike lock's code is four digits, each from 0 to 9. (i) Calculate how many codes there are if no digit may be used twice. (ii) Calculate how many there are if digits may be repeated. (iii) State which part counts permutations.",
            steps: [["(i) 10 × 9 × 8 × 7 = 5,040.", "MP1", "One fewer choice for each place"],
              ["(ii) 10 × 10 × 10 × 10 = 10,000.", "MP2", "All ten digits are available every time"],
              ["(iii) Part (i): each code is an ordering of four distinct digits chosen from the ten.", "MP3", "In a permutation each object is used at most once"]] },
          { v: "D", t: "How long would every order take?", m: 4,
            q: "A van must deliver 12 parcels. A program finds the best order by checking every possible order, at 10 million orders a second. (i) Calculate how long it takes, in seconds. (ii) Calculate how long 15 parcels would take, in hours. (iii) State what this shows. (12! = 479,001,600 and 15! = 1,307,674,368,000)",
            steps: [["(i) 479,001,600 ÷ 10,000,000 = 47.9 seconds.", "MP1", "Every order once: 12! of them"],
              ["(ii) 1,307,674,368,000 ÷ 10,000,000 = 130,767 seconds …", "MP2", "Orders ÷ orders a second"],
              ["… ÷ 3,600 = 36.3 hours.", "MP3", "Seconds to hours"],
              ["(iii) Three more parcels turned under a minute into a day and a half: factorial growth makes checking every order impractical as n increases.", "MP4", "Link the numbers to the growth of n!"]] }
        ] },
      { id: "cs.growth-functions", title: "Linear, polynomial, exponential and logarithmic functions", match: "mapping|domain|(linear|polynomial|exponential|logarithmic) function|growth of",
        rules: ["A function maps each value in its domain to exactly one value in its co-domain. ℕ → ℕ means natural numbers in, natural numbers out.",
          "Look at where the variable is. x multiplied by a number: linear. x raised to a fixed power: polynomial. A number raised to the power x: exponential.",
          "A logarithm undoes an exponential: log₂ 32 = 5 because 2⁵ = 32.",
          "Test by doubling n: linear doubles, n² goes up 4 times, log₂ n goes up by 1, 2ⁿ is squared.",
          "For large n the order is always log n, then n, then n², then 2ⁿ, then n!."],
        traps: [{ text: "Mixing up n² and 2ⁿ. In n² the variable is the base (polynomial); in 2ⁿ it is the power (exponential). At n = 16 they are 256 and 65,536." },
          { text: "Judging growth from one small value. At n = 4, n² and 2ⁿ are both 16; only a larger n shows the difference." }],
        variations: [
          { v: "A", t: "Name the kind of function", m: 4,
            q: "State whether each function is linear, polynomial, exponential or logarithmic. (i) y = 5x (ii) y = 3ˣ (iii) y = 4x³ (iv) y = log₂ x",
            steps: [["(i) Linear.", "MP1", "x multiplied by a constant: a straight line"],
              ["(ii) Exponential.", "MP2", "The variable is the power"],
              ["(iii) Polynomial.", "MP3", "The variable is raised to a fixed power, 3"],
              ["(iv) Logarithmic.", "MP4", "The power to which 2 must be raised to give x"]] },
          { v: "B", t: "Domain and co-domain", m: 4,
            q: "The function f : ℕ → ℕ is defined by f(n) = 2n + 1. (i) State the domain and the co-domain of f. (ii) List the values that f gives for n = 0, 1, 2 and 3. (iii) A student defines g : ℕ → ℕ by g(n) = n − 5. Explain why this is not correct, and give a co-domain that would be.",
            steps: [["(i) The domain is ℕ and the co-domain is ℕ.", "MP1", "Before the arrow, then after it"],
              ["(ii) 1, 3, 5, 7.", "MP2", "The outputs do not have to use every value in the co-domain"],
              ["(iii) g(2) = −3, which is not a natural number, so some outputs fall outside ℕ.", "MP3", "One counter-example is enough: any n less than 5"],
              ["The co-domain should be ℤ, the integers.", "MP4", "A. ℝ or ℚ"]] },
          { v: "C", t: "Complete a table of values", m: 4,
            q: "Copy and complete the table, then state which function grows fastest and which grows most slowly.\n\n| n | log₂ n | 2n | n² | 2ⁿ |\n|---|---|---|---|---|\n| 4 | 2 | 8 | 16 | 16 |\n| 8 |  |  |  |  |\n| 16 |  |  |  |  |",
            steps: [["n = 8: log₂ n = 3, 2n = 16, n² = 64, 2ⁿ = 256.", "MP1", "2³ = 8, so the logarithm is 3"],
              ["n = 16: log₂ n = 4, 2n = 32, n² = 256, 2ⁿ = 65,536.", "MP2", "2⁴ = 16, so the logarithm is 4"],
              ["2ⁿ grows fastest.", "MP3", "Doubling n squares it: 16, 256, 65,536"],
              ["log₂ n grows most slowly.", "MP4", "Doubling n only adds 1"]] },
          { v: "D", t: "Recognise the curves", m: 4, fig: CURVES_FIG,
            q: "The graph shows the functions 3n, n², log₂ n and 2ⁿ. State which of the curves P, Q, R and S is which, and the kind of function each one is.",
            steps: [["P is 2ⁿ, exponential.", "MP1", "It crosses Q at n = 4, then climbs away from everything"],
              ["Q is n², polynomial.", "MP2", "It gets steadily steeper but falls behind P after n = 4"],
              ["R is 3n, linear.", "MP3", "A straight line"],
              ["S is log₂ n, logarithmic.", "MP4", "It rises, but by less and less"]] }
        ] }
    ],
    practice: [
      [1, 1, "Calculate 9!.", ["362,880 (1)"], { arch: "cs.permutations" }],
      [1, 1, "State the value of log₂ 64.", ["6 (1)"], { arch: "cs.growth-functions" }],
      [1, 2, "State whether each function is linear, polynomial, exponential or logarithmic: (i) y = 7ˣ (ii) y = x⁷", ["(i) exponential (1)", "(ii) polynomial (1)"], { arch: "cs.growth-functions" }],
      [2, 2, "Eight people enter a competition with a first, a second and a third prize, and nobody can win twice. Calculate the number of different ways the prizes can be awarded. Show your working.", ["8 × 7 × 6 (1)", "= 336 (1)"], { arch: "cs.permutations" }],
      [2, 2, "Calculate the number of different strings that can be made by rearranging all the letters of COFFEE. Show your working.", ["6! ÷ (2! × 2!) // 720 ÷ 4 (1)", "180 (1)"], { arch: "cs.permutations" }],
      [2, 3, "The function h : ℕ → ℝ is defined by h(n) = n ÷ 4. State the domain of h, the value of h(10), and explain why ℕ could not be used as the co-domain.", ["Domain: ℕ, the natural numbers (1)", "h(10) = 2.5 (1)", "Some outputs, such as 2.5, are not natural numbers (1)"], { arch: "cs.growth-functions" }],
      [3, 3, "The number of steps an algorithm takes is measured for four sizes of input. Decide whether the growth is linear, polynomial or exponential, justify your answer, and predict the number of steps for n = 12.\n\n| n | 4 | 6 | 8 | 10 |\n|---|---|---|---|---|\n| Steps | 48 | 192 | 768 | 3,072 |", ["Exponential (1)", "Each time 2 is ADDED to n, the number of steps is MULTIPLIED by 4 (1)", "12,288 (1)"], { arch: "cs.growth-functions" }],
      [3, 3, "A puzzle is solved by trying every order of its n different pieces. With 10 pieces the program takes 2 seconds. Estimate how long it takes with 12 pieces, showing your working, and explain what would change if two of the 12 pieces were identical.", ["12! ÷ 10! = 12 × 11 = 132 times as many orders (1)", "2 × 132 = 264 seconds (1)", "Only half as many different orders to try, because swapping the identical pieces changes nothing (1)"], { arch: "cs.permutations" }]
    ]
  };

  /* ================= 4.4.4.4 Tractability and the limits of computation ================= */
  var TOWNS_FIG = { items: [
    { node: "D", at: [40, 130], r: 18, fill: "accent" }, { node: "P", at: [150, 40], r: 18 }, { node: "Q", at: [300, 40], r: 18 }, { node: "R", at: [370, 150], r: 18 }, { node: "S", at: [200, 230], r: 18 },
    { edge: ["D", "P"], label: "3" }, { edge: ["D", "Q"], label: "6", lpos: 0.35 }, { edge: ["D", "R"], label: "8", lpos: 0.42 }, { edge: ["D", "S"], label: "14" },
    { edge: ["P", "Q"], label: "4" }, { edge: ["P", "R"], label: "7", lpos: 0.62 }, { edge: ["P", "S"], label: "9", lpos: 0.72 }, { edge: ["Q", "R"], label: "2" }, { edge: ["Q", "S"], label: "8", lpos: 0.7 }, { edge: ["R", "S"], label: "7" }],
    cap: "The depot D and four customers, with the distance in km between each pair." };

  L["4.4.4.4"] = {
    archetypes: [
      { id: "cs.tractability",
        rules: ["Tractable: the problem HAS a polynomial (or better) time solution. O(1), O(log n), O(n), O(n log n), O(n²), O(n³) are all tractable.",
          "Intractable: the problem can be solved, but there is no polynomial (or less) time solution. O(2ⁿ) and O(n!) are the usual signs.",
          "For two marks on \"intractable\" say both halves: it CAN be solved, but not in a reasonable time as the size of the problem increases.",
          "It is a property of the PROBLEM, set by the best algorithm for it. It does not change with the size of the input or the speed of the computer.",
          "\"It takes a long time\" or \"it can be solved in a reasonable time\" is not enough on its own: name polynomial time, or link the time to n increasing."],
        traps: [{ text: "Saying an intractable problem cannot be solved. That is a non-computable problem. An intractable one has an algorithm; it is just too slow for all but small inputs." },
          { text: "Calling O(n¹⁰) intractable because it looks huge. The power is fixed, so it is polynomial, and the problem is tractable." }],
        variations: [
          { v: "A", t: "Explain the difference", m: 3,
            q: "Finding a word in a sorted dictionary is a tractable problem. Finding the shortest route that visits every one of n castles and returns to the start is an intractable problem. Explain the difference between a tractable and an intractable problem.",
            steps: [["A tractable problem has a polynomial (or less) time solution: searching a sorted list is O(log n).", "MP1", "Name polynomial time"],
              ["An intractable problem can be solved: checking every route would find the answer …", "MP2", "It is solvable; do not leave this out"],
              ["… but it has no polynomial time solution, so it cannot be solved in a reasonable time as n increases.", "MP3", "A. its best solution takes exponential (or worse) time"]] },
          { v: "B", t: "Classify by time complexity", m: 4,
            q: "The table shows the time complexity of the best possible algorithm for each of four problems. State whether each problem is tractable or intractable.\n\n| Problem | Time complexity |\n|---|---|\n| W | O(n³) |\n| X | O(3ⁿ) |\n| Y | O(n log n) |\n| Z | O(n!) |",
            steps: [["W: tractable.", "MP1", "n³ is a polynomial"],
              ["X: intractable.", "MP2", "3ⁿ is exponential: the variable is the power"],
              ["Y: tractable.", "MP3", "n log n is less than n², which is a polynomial"],
              ["Z: intractable.", "MP4", "n! grows even faster than an exponential"]] },
          { v: "C", t: "What is wrong with the statement?", m: 2,
            q: "\"My program found the best timetable for 5 classes in under a second, by trying every possibility. So timetabling is a tractable problem as long as there are only a few classes.\" Explain why this statement is wrong.",
            steps: [["A problem is tractable only if it has a polynomial (or better) time solution; trying every possibility is exponential (or worse).", "MP1", "The definition is about growth, not about one run"],
              ["Whether a problem is tractable does not depend on the size of one input: it stays intractable even though small cases finish quickly.", "MP2", "The same idea in the other direction from \"large lists make sorting intractable\""]],
            trap: "Replying only that \"it would be slow for more classes\" repeats the example. Say what tractability depends on." },
          { v: "D", t: "What would change the classification?", m: 3,
            q: "A problem has always been solved by an O(2ⁿ) algorithm. (i) A company buys a computer that is a million times as fast. State whether the problem is now tractable, and explain why. (ii) A mathematician then finds an O(n⁴) algorithm that always solves it. State what this shows about the problem.",
            steps: [["(i) No.", "MP1", "The algorithm still takes exponential time"],
              ["Faster hardware divides the time by a constant; the number of steps still doubles each time n goes up by 1.", "MP2", "A million is about 2²⁰, so it buys only about 20 more on n"],
              ["(ii) It is a tractable problem, because a polynomial time solution exists.", "MP3", "The class is set by the best algorithm, not the first one found"]] }
        ] },
      { id: "cs.heuristics", title: "Heuristics and other ways to tackle an intractable problem", match: "heuristic|approaches",
        rules: ["A heuristic uses knowledge or experience of the problem (a rule of thumb) to find a solution in a reasonable time.",
          "The second mark is the price: the answer is good or approximate, and probably not the best possible.",
          "Other approaches: relax a constraint, solve a simpler version, reduce the search space, accept an answer that works only in some cases.",
          "In an applied question, state the actual rule (\"always visit the nearest unvisited customer next\"), then what it saves and what it risks.",
          "Heuristics do not make the problem tractable. They answer an easier question."],
        traps: [{ text: "\"A heuristic is a quicker algorithm that finds the best answer.\" It gives up the guarantee of the best answer: that is what makes it quick." },
          { text: "\"It uses previous knowledge\" with nothing after it. Say knowledge of WHAT (the problem) and what it is used for (finding a good enough solution)." }],
        variations: [
          { v: "A", t: "Explain a heuristic in context", m: 3,
            q: "A warehouse robot must collect 40 items in one trip. Finding the shortest possible path is an intractable problem, so the robot always goes to the nearest item it has not yet collected. Explain why this is a heuristic, and give one advantage and one disadvantage of using it.",
            steps: [["It is a rule of thumb, based on knowledge of the problem (near items are usually a sensible next step), that finds a good but not necessarily the shortest path.", "MP1", "Both halves: a rule from the problem, and an approximate answer"],
              ["Advantage: it gives a path in a reasonable time, because at each step only the remaining items are checked, not every order.", "MP2", "It is polynomial"],
              ["Disadvantage: the path may be longer than the shortest one, for example if a far-away item is left until last.", "MP3", "No guarantee of the best answer"]] },
          { v: "B", t: "Apply the nearest-neighbour rule", m: 4, fig: TOWNS_FIG,
            q: "A van starts at the depot D, visits P, Q, R and S once each, and returns to D. The figure shows the distances. (i) Use the rule \"go to the nearest unvisited customer next\" to find a route, and state its length. (ii) The route D, P, S, R, Q, D is also possible. Calculate its length, and state what the comparison shows about the rule.",
            steps: [["(i) From D the nearest is P (3), then Q (4), then R (2), leaving S (7).", "MP1", "At each stage look only at customers not yet visited"],
              ["Back to D is 14: the route D, P, Q, R, S, D is 3 + 4 + 2 + 7 + 14 = 30 km.", "MP2", "Include the journey home"],
              ["(ii) 3 + 9 + 7 + 2 + 6 = 27 km.", "MP3", "D–P, P–S, S–R, R–Q, Q–D"],
              ["The rule gave a reasonable route quickly, but not the shortest one: a heuristic does not guarantee the best solution.", "MP4", "The short early steps left a long last one"]],
            trap: "Forgetting the last leg back to D gives 16, and hides exactly what went wrong." },
          { v: "C", t: "Suggest approaches", m: 3,
            q: "A school has 180 exams to fit into two weeks. Finding a timetable with the smallest possible number of clashes is intractable. Suggest three different approaches that a programmer could take to produce a usable timetable.",
            steps: [["Use a heuristic: for example place the exams with the most candidates (or the most possible clashes) first.", "MP1", "A definite rule from knowledge of the problem"],
              ["Accept a good solution instead of the best one: stop when the number of clashes is below an agreed limit.", "MP2", "A near-optimal answer"],
              ["Relax a constraint or make the problem smaller: for example allow a third week, or timetable each year group separately.", "MP3", "A. any sensible way of simplifying the problem or reducing the search space"]],
            trap: "\"Use a faster computer\" scores nothing. It does not change the growth of an exponential algorithm." },
          { v: "D", t: "When the rule of thumb misses", m: 4,
            ctx: "A suitcase can hold 10 kg. Each item has a mass and a value, and an item is either packed whole or left behind.\n\n| Item | Mass (kg) | Value (£) |\n|---|---|---|\n| A | 9 | 10 |\n| B | 6 | 7 |\n| C | 5 | 6 |\n| D | 4 | 4 |",
            q: "(i) A heuristic packs the most valuable item that still fits, and repeats. State what it packs and the total value. (ii) State the best possible selection and its value. (iii) With 4 items there are 16 possible selections. State how many there are for 80 items, and explain why the heuristic is still useful.",
            steps: [["(i) A only (9 kg), worth £10: nothing else fits in the last 1 kg.", "MP1", "Take the largest value first, then see what still fits"],
              ["(ii) B and D: 10 kg, worth £11.", "MP2", "B and C is 11 kg, which is too heavy"],
              ["(iii) 2⁸⁰ selections: each item is either in or out.", "MP3", "2⁴ = 16 for four items"],
              ["Checking them all (more than 10²⁴ of them) is not possible in a reasonable time, while the heuristic gives a good selection almost at once.", "MP4", "Speed in return for losing the guarantee"]] }
        ] },
      { id: "cs.computation-limits", title: "What limits a computation: complexity and hardware", match: "hardware|faster computer|limits? (of|on) comput",
        rules: ["Two limits: the algorithm (its number of steps grows too fast) and the hardware (finite processor speed, finite memory).",
          "Faster hardware multiplies the steps you can do. For O(n²) that raises n usefully; for O(2ⁿ) it only ADDS a little to n.",
          "To find the gain for O(2ⁿ), write the speed-up as a power of 2: 64 times as fast is 2⁶, so n goes up by 6.",
          "Space can be the limit even when time is not: a table of every pair needs n² entries.",
          "Show units: steps ÷ steps a second gives seconds; then convert."],
        traps: [{ text: "\"A computer twice as fast solves a problem twice as big.\" That is true only for O(n). For O(2ⁿ), twice as fast means n goes up by 1." }],
        variations: [
          { v: "A", t: "What does a faster computer buy?", m: 4,
            q: "A research centre's new computer does 64 times as many steps a second as its old one. In one hour the old computer could solve a problem of size n = 1,000 with an O(n²) algorithm, or of size n = 30 with an O(2ⁿ) algorithm. Calculate the size that the new computer can solve in one hour with each algorithm, and state what this shows.",
            steps: [["O(n²): 64 times the steps allows √64 = 8 times the size …", "MP1", "(8n)² = 64n²"],
              ["… so n = 8,000.", "MP2", "A large gain"],
              ["O(2ⁿ): 64 = 2⁶, and 2³⁰ × 2⁶ = 2³⁶, so n = 36.", "MP3", "The speed-up only adds to n"],
              ["Better hardware greatly increases the size of problem that a polynomial algorithm can solve, but makes very little difference to an exponential one.", "MP4", "Complexity is the limit, not the processor"]] },
          { v: "B", t: "Limited by time", m: 4,
            q: "A program finds an encryption key by trying every possible key, at 10⁹ keys a second. (i) Calculate the longest it could take for a 40-bit key, in minutes. (ii) Calculate the longest it could take for a 64-bit key, in years (take a year as 3.16 × 10⁷ seconds). (iii) State the order of time complexity of the method for an n-bit key.",
            steps: [["(i) 2⁴⁰ ÷ 10⁹ ≈ 1,100 seconds …", "MP1", "An n-bit key has 2ⁿ possible values"],
              ["… ≈ 18 minutes.", "MP2", "÷ 60"],
              ["(ii) 2⁶⁴ ÷ 10⁹ ≈ 1.84 × 10¹⁰ seconds ≈ 580 years.", "MP3", "24 more bits is 2²⁴ ≈ 17 million times as long"],
              ["(iii) O(2ⁿ).", "MP4", "Exponential: each extra bit doubles the time. This is why the method fails and the cipher is safe in practice"]] },
          { v: "C", t: "Limited by memory", m: 3,
            q: "A route planner stores the distance between every pair of n towns in a two-dimensional array with n rows and n columns. Each distance takes 4 bytes. The computer has 8 GB of RAM. (i) Calculate the memory needed for 50,000 towns, in GB. (ii) State what limits the size of this problem, and explain why doubling the RAM would not allow twice as many towns.",
            steps: [["(i) 50,000 × 50,000 × 4 = 10,000,000,000 bytes = 10 GB, which does not fit.", "MP1", "1 GB = 10⁹ bytes"],
              ["(ii) The limit is the hardware: the finite amount of memory.", "MP2", "Not the time taken"],
              ["The space needed grows as n², so twice the memory allows only about 1.4 times as many towns.", "MP3", "√2 ≈ 1.41"]] }
        ] }
    ],
    practice: [
      [1, 1, "State what must be true of a problem's solution for the problem to be described as tractable.", ["It has a polynomial (or less) time solution (1)", "NE. it can be solved quickly"], { arch: "cs.tractability" }],
      [1, 1, "Which two of these time complexities show that an algorithm would be impractical for large inputs: O(n²), O(4ⁿ), O(log n), O(n!), O(n⁵)?", ["O(4ⁿ) and O(n!): both needed (1)"], { arch: "cs.tractability" }],
      [1, 2, "State two features of real hardware that limit what can be computed.", ["The speed of the processor is finite (1)", "The amount of memory / storage is finite (1)"], { arch: "cs.computation-limits" }],
      [2, 2, "A chess program cannot look at every possible game, so it looks only a few moves ahead and gives each position a score based on the pieces left. Explain why this scoring is described as a heuristic.", ["It is a rule based on knowledge / experience of chess (1)", "It gives a good estimate, not a certain answer, in a reasonable time (1)"], { arch: "cs.heuristics" }],
      [2, 3, "Problem G has a best algorithm that is O(n²) and problem H has a best algorithm that is O(2ⁿ). A computer 16 times as fast is bought. State how the largest size that can be solved in one day changes for each problem, and which problem is intractable.", ["G: 4 times as large (√16) (1)", "H: only 4 larger, since 16 = 2⁴ (1)", "H is intractable (1)"], { arch: "cs.computation-limits" }],
      [2, 2, "A games company needs the best way to divide 60 players into fair teams, an intractable problem. Suggest one way of simplifying the problem, and state one drawback of doing so.", ["e.g. only compare players of the same rank / limit the number of divisions tried / accept teams whose totals differ by less than an agreed amount (1)", "e.g. the teams produced may not be the fairest possible (1)"], { arch: "cs.heuristics" }],
      [3, 3, "\"Every problem that a computer can solve is tractable, because one day computers will be fast enough.\" Explain what is wrong with this statement.", ["Some problems that can be solved have no polynomial time solution: they are intractable (1)", "A faster computer divides the time by a constant, but the time of an exponential algorithm multiplies each time n goes up (1)", "So the class of a problem depends on its best algorithm, not on the hardware (1)"], { arch: "cs.tractability" }],
      [3, 4, "Every possible selection from n items must be checked, at 10⁹ selections a second. Calculate the time needed for n = 60, in years (take a year as 3.16 × 10⁷ seconds), and explain how using a heuristic would change both the time taken and the answer found.", ["2⁶⁰ ÷ 10⁹ ≈ 1.15 × 10⁹ seconds (1)", "≈ 36 years (1)", "The heuristic considers only a small part of the possible selections, so it finishes in a reasonable time (1)", "but the selection it finds may not be the best one (1)"], { arch: "cs.heuristics" }]
    ]
  };
})();

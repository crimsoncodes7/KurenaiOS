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
})();

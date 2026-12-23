/* Kurenai OS — js/data/exams/aqa-7517-1-41b.js
   AQA 7517 Paper 1, the full Companion (roadmap 5.8; invariant 130):
   4.1.1.10–15 and 4.1.2.1–2 (subroutines, parameters, scope, stack frames, paradigms).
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

  /* ---- figures: a call stack (newest frame at the top) and a hierarchy
     chart (a box is a subroutine, a line is a call) ---- */
  function stackFig(frames, cap) {
    var items = [], w = 380, x0 = 90, x1 = 290;
    frames.forEach(function (f, i) {
      var y = 10 + i * 42;
      items.push({ poly: [[x0, y], [x1, y], [x1, y + 38], [x0, y + 38]], fill: i ? "accent2" : "accent", alpha: 0.12, c: i ? "accent2" : "accent", w: 1.4 });
      items.push({ text: [190, y + (f[1] ? 13 : 19)], t: f[0], size: 12.5, c: "text", pos: "c", b: true });
      if (f[1]) items.push({ text: [190, y + 28], t: f[1], size: 11, c: "text2", pos: "c" });
    });
    items.push({ text: [46, 29], t: "top →", size: 11.5, c: "muted", pos: "c" });
    return { w: w, h: 20 + frames.length * 42, items: items, cap: cap };
  }
  function chartFig(w, h, boxes, lines, cap) {
    var items = boxes.map(function (b) { return { node: b[0], t: b[3] || b[0], at: [b[1], b[2]], shape: "box", w: b[4] || 104, h: 28, size: 11.5 }; });
    return { w: w, h: h, items: items.concat(lines.map(function (l) { return { edge: l }; })), cap: cap };
  }

  /* ================= 4.1.1.10 Subroutines ================= */
  L["4.1.1.10"] = {
    archetypes: [
      { id: "cs.subroutines",
        rules: ["Define it in full: a NAMED, out-of-line block of code that is executed (called) by writing its name in a statement. \"A block of code\" is not enough.",
          "A function returns a value, so its call stands inside an expression or a condition. A procedure returns nothing, so its call is a statement on its own.",
          "\"Explain an advantage\" needs two halves: the advantage AND how subroutines give it (\"easier to test, because each one can be run on its own\").",
          "Three advantages means three different ideas: testing and debugging, reuse, maintenance in one place, team working, readability. \"Easier to test\" and \"easier to debug\" are one idea.",
          "Given a program? Use its names and its numbers in the answer."],
        traps: [{ text: "\"Subroutines make the program run faster\" does not score: a call takes a little extra time and memory. They save the PROGRAMMER's time." },
          { text: "\"A procedure cannot have parameters\" is wrong. Procedures and functions both can; the only difference is whether a value is returned." }],
        variations: [
          { v: "A", t: "Define a subroutine; tell a procedure from a function", m: 3,
            q: "A school's bell controller contains the statements `RingBell(5)` and `IF IsHoliday(Today) THEN`. State what is meant by a subroutine, and explain why the call to `RingBell` is a statement on its own but the call to `IsHoliday` is part of a condition.",
            steps: [["A subroutine is a named, out-of-line block of code that is executed (called) by writing its name in a statement.", "MP1", "NE. \"a section of code\": it must be named / callable"],
              ["`RingBell` is a procedure: it carries out a task and returns no value, so there is nothing for an expression to use.", "MP2", "No returned value → a statement"],
              ["`IsHoliday` is a function: it returns a value (True or False), and that value takes the place of the call in the condition.", "MP3", "A returned value → used in an expression"]] },
          { v: "B", t: "Three advantages, each explained for one program", m: 3,
            q: "A ferry company's booking program is one block of 4,000 lines. The lines that work out a fare appear in seven different places. Explain three ways in which the program would be improved by rewriting it with subroutines.",
            steps: [["Easier to maintain: when the fares change, the code is changed once, in the fare subroutine, instead of in seven places (where one could be missed).", "MP1", "Advantage + how. A. less code, as the fare calculation is written only once"],
              ["Easier to test and debug: the fare subroutine can be run on its own with test data, so an error can be traced to one subroutine.", "MP2", "The \"how\": tested independently"],
              ["Easier for a team: different programmers can write different subroutines at the same time.", "MP3", "A. easier to understand, because each task has a meaningful name. Three DIFFERENT ideas"]],
            trap: "\"It would be easier to test, and easier to debug, and easier to find errors\" is one idea written three times: one mark." },
          { v: "C", t: "Which answers earn the mark?", m: 3,
            q: "Asked to explain an advantage of using subroutines, three students wrote:\n\n(i) \"They make the program easier.\"\n(ii) \"The code is easy to reuse, because a subroutine can be called as many times as it is needed without writing it again.\"\n(iii) \"They are easier to test.\"\n\nState which answer earns the mark, and improve each of the other two so that it would.",
            steps: [["Only (ii): it gives an advantage and how subroutines achieve it.", "MP1", ""],
              ["(i) Say what is easier and why, for example: the program is easier to UNDERSTAND, because each subroutine's name says what that part does.", "MP2", "\"Easier\" alone is too vague"],
              ["(iii) Add the how: BECAUSE each subroutine can be tested separately, with its own test data.", "MP3", "The advantage was right; the explanation was missing"]] },
          { v: "D", t: "Name the subroutines in a program", m: 4,
            code: ["SUBROUTINE ShowSeat(Row, Number)", "  OUTPUT \"Seat \" + Row + INT_TO_STRING(Number)", "ENDSUBROUTINE", "", "SUBROUTINE SeatPrice(Row)", "  IF Row = \"A\" OR Row = \"B\" THEN", "    RETURN 32", "  ENDIF", "  RETURN 18", "ENDSUBROUTINE", "", "Total ← SeatPrice(\"B\") + SeatPrice(\"F\")", "ShowSeat(\"B\", 7)", "OUTPUT Total"],
            q: "For this program, state the identifier of (i) a user-defined procedure, (ii) a user-defined function and (iii) a built-in subroutine. (iv) State the value output by the last line.",
            steps: [["(i) `ShowSeat`", "MP1", "It returns nothing and is called as a statement"],
              ["(ii) `SeatPrice`", "MP2", "It has RETURN statements, and is called inside an expression"],
              ["(iii) `INT_TO_STRING`", "MP3", "Provided by the language, not written in this program"],
              ["(iv) 50", "MP4", "32 for row B + 18 for row F"]],
            trap: "Asked for an identifier, write only the identifier, spelt exactly as it is in the program: `ShowSeat`, not `ShowSeat(\"B\", 7)`." }
        ] },
      { id: "cs.subroutine-flow", title: "Follow the flow of control through subroutine calls", match: "flow of control|order .*(called|executed)",
        rules: ["Start at the first statement of the MAIN program, not at the first subroutine in the listing. A definition does nothing until it is called.",
          "A call jumps to the subroutine. When it ends, control goes back to the statement after the call (or to the middle of the expression that called it).",
          "Called again? It runs again from its first line, with the new arguments.",
          "Keep your place: write the line you must go back to before you follow a call inside a call."],
        traps: [{ text: "Reading the listing from top to bottom and writing out the subroutines' output first. Nothing in a subroutine runs until a call reaches it." }],
        variations: [
          { v: "A", t: "State the output of nested calls", m: 3,
            code: ["SUBROUTINE Beep()", "  OUTPUT \"beep\"", "ENDSUBROUTINE", "", "SUBROUTINE Launch()", "  OUTPUT \"rotors on\"", "  Beep()", "  OUTPUT \"up\"", "ENDSUBROUTINE", "", "SUBROUTINE Land()", "  OUTPUT \"down\"", "  Beep()", "ENDSUBROUTINE", "", "OUTPUT \"ready\"", "Launch()", "OUTPUT \"hover\"", "Land()"],
            q: "State the output of this drone-control program, in order.",
            steps: [["`ready`, `rotors on`, `beep`", "MP1", "The main program runs first; `Launch` calls `Beep`"],
              ["`up`, `hover`", "MP2", "`Beep` ends and `Launch` carries on; then back to the main program"],
              ["`down`, `beep`", "MP3", "The same `Beep`, called from a different place"]] },
          { v: "B", t: "Count the calls", m: 3,
            code: ["SUBROUTINE Stamp(Tray)", "  OUTPUT Tray", "ENDSUBROUTINE", "", "SUBROUTINE Oven(Batches)", "  FOR b ← 1 TO Batches", "    Stamp(b)", "    IF b MOD 2 = 0 THEN", "      Stamp(b * 10)", "    ENDIF", "  ENDFOR", "ENDSUBROUTINE", "", "Oven(3)", "Oven(2)"],
            q: "State what is output by the call `Oven(3)`, what is output by the call `Oven(2)`, and how many times `Stamp` is called altogether.",
            steps: [["`Oven(3)`: 1, 2, 20, 3", "MP1", "The extra call happens only when b is even"],
              ["`Oven(2)`: 1, 2, 20", "MP2", "b starts at 1 again: a new call"],
              ["4 + 3 = 7 calls.", "MP3", "One for each value output"]] },
          { v: "C", t: "Say which line runs next", m: 3,
            code: ["1  SUBROUTINE Check(Level)", "2    IF Level < 20 THEN", "3      OUTPUT \"refill\"", "4    ENDIF", "5  ENDSUBROUTINE", "6", "7  OUTPUT \"start\"", "8  Check(55)", "9  Check(12)", "10 OUTPUT \"end\""],
            q: "State the number of the line that is executed first, the number of times that line 3 is executed, and the number of the line that is executed next when the first call to `Check` has ended.",
            steps: [["Line 7", "MP1", "Lines 1 to 5 only define `Check`. R. line 1"],
              ["Once", "MP2", "55 < 20 is False; 12 < 20 is True"],
              ["Line 9", "MP3", "Control returns to the statement after the call on line 8"]] }
        ] },
      { id: "cs.subroutine-refactor", title: "Replace repeated code with a subroutine", match: "refactor|repeated code",
        rules: ["What is the SAME in every copy becomes the body. What is DIFFERENT becomes a parameter.",
          "If the main program uses a result afterwards, return it; if the copies only output something, a procedure will do.",
          "Declare the working variables inside the subroutine.",
          "Finish the job: replace EVERY copy with a call, giving the arguments in the right order."],
        traps: [{ text: "Leaving one of the old values in the body. If a parameter is never used inside the subroutine, something from the first copy is still there." }],
        variations: [
          { v: "A", t: "Write the subroutine and the calls", m: 4,
            code: ["double dayTotal = 3 * 2.40;", "if (dayTotal > 12) dayTotal = 12;", "Console.WriteLine($\"Day: {dayTotal:F2}\");", "", "double nightTotal = 5 * 0.80;", "if (nightTotal > 3) nightTotal = 3;", "Console.WriteLine($\"Night: {nightTotal:F2}\");", "", "double eventTotal = 4 * 4.50;", "if (eventTotal > 15) eventTotal = 15;", "Console.WriteLine($\"Event: {eventTotal:F2}\");"],
            q: "This part of a car park's program works out three charges, each with a maximum. Write a C# function that calculates one charge, and rewrite the three output statements so that they use it.",
            steps: [["`static double Charge(int hours, double rate, double cap)`", "MP1", "The three values that differ are the parameters; it returns a real number"],
              ["The shared body: `double total = hours * rate;` then `if (total > cap) total = cap;`", "MP2", "The lines that all three copies have in common, with a local variable"],
              ["`return total;`", "MP3", "R. outputting it inside the function: the three labels are different"],
              ["`Console.WriteLine($\"Day: {Charge(3, 2.40, 12):F2}\");` and the same with `Charge(5, 0.80, 3)` and `Charge(4, 4.50, 15)`.", "MP4", "All three replaced. The output is still 7.20, 3.00 and 15.00"]] },
          { v: "B", t: "Find the parameters", m: 3,
            code: ["FOR i ← 1 TO 12", "  OUTPUT \"=\"", "ENDFOR", "OUTPUT Title", "FOR i ← 1 TO 30", "  OUTPUT \"-\"", "ENDFOR"],
            q: "The two loops in this program are to be replaced by one procedure, `DrawLine`. State the two parameters it needs, write the procedure in pseudo-code, and write the three statements that replace the program.",
            steps: [["The number of characters and the character to output, for example `Length` and `Symbol`.", "MP1", "The two things that differ between the loops"],
              ["`SUBROUTINE DrawLine(Length, Symbol)`, with the body `FOR i ← 1 TO Length`, `OUTPUT Symbol`, `ENDFOR`, then `ENDSUBROUTINE`", "MP2", "Both parameters are used in the body"],
              ["`DrawLine(12, \"=\")`, `OUTPUT Title`, `DrawLine(30, \"-\")`", "MP3", "Arguments in the same order as the parameters"]] },
          { v: "C", t: "Correct a subroutine made from copied code", m: 3,
            code: ["static void PrintLabel(string item, int grams)", "{", "    Console.WriteLine(item + \": \" + 250 + \" g\");", "}", "", "PrintLabel(\"Flour\", 250);", "PrintLabel(\"Sugar\", 100);"],
            q: "A baker's program printed each label with its own output statement. A programmer has replaced them with the procedure below. State the output, explain what is wrong, and write the corrected line.",
            steps: [["`Flour: 250 g` and `Sugar: 250 g`", "MP1", "The second label is wrong"],
              ["The value 250 from the first copy was left in the body, so the parameter `grams` is never used.", "MP2", "The first test passes by luck: always test with a second set of arguments"],
              ["`Console.WriteLine(item + \": \" + grams + \" g\");`", "MP3", ""]] }
        ] }
    ],
    practice: [
      [1, 1, "A program contains the statement `LockDoors()`. Describe what happens when this statement is executed.", ["The code in the subroutine named `LockDoors` is executed, and then the program continues with the statement after the call (1)"], { arch: "cs.subroutines" }],
      [1, 1, "`Console.WriteLine` and `Math.Round` are both built-in subroutines in C#. State which one is a function and give the reason.", ["`Math.Round`, because it returns a value (1)"], { arch: "cs.subroutines" }],
      [1, 2, "State the output of this laundry program after `dry red`, and state how many times `Rinse` is called.", ["`rinse 1` (once only) (1)", "2 (once from `Wash` and once from the main program) (1)"], { arch: "cs.subroutine-flow", code: ["SUBROUTINE Rinse(n)", "  FOR i ← 1 TO n", "    OUTPUT \"rinse \" + INT_TO_STRING(i)", "  ENDFOR", "ENDSUBROUTINE", "", "SUBROUTINE Wash(Colour)", "  OUTPUT \"wash \" + Colour", "  Rinse(2)", "ENDSUBROUTINE", "", "Wash(\"red\")", "OUTPUT \"dry red\"", "Rinse(1)"] }],
      [2, 2, "Five programmers are writing a hospital's rota system together. Explain two ways in which dividing the program into subroutines helps them.", ["Different programmers can write different subroutines at the same time, so the work is finished sooner (1)", "To use a subroutine that someone else wrote, a programmer needs only its interface (name, parameters, return value), not its code // each subroutine can be tested on its own before the parts are joined // a subroutine that one of them has written can be reused by the others (1)"], { arch: "cs.subroutines" }],
      [2, 2, "A student says, \"Using subroutines always makes a program shorter.\" Explain why this is not always true, and give one reason for using a subroutine that is called only once.", ["It is shorter only if the subroutine is called more than once; the heading and the call add lines (1)", "The program is easier to read because the task has a name // the task can be tested on its own // its variables can be local, so they cannot affect the rest of the program (1)"], { arch: "cs.subroutines" }],
      [2, 3, "The lines that check whether a membership number is valid are written out in nine places in a leisure centre's program. The rule for a valid number is about to change. Explain why this is a problem, and describe how the program should be rewritten.", ["All nine copies must be found and changed; if one is missed, the program is inconsistent (1)", "Write the check once, as a function that takes the membership number as a parameter and returns True or False (1)", "Replace each of the nine copies with a call to it, so that the new rule needs only one change (1)"], { arch: "cs.subroutine-refactor" }],
      [3, 3, "State the output of this program, one value on each line in the order they appear.", ["3 first (1)", "then 1, then 2: the inner `Twice(1)` must finish before the outer call can start (1)", "then 10, output by the main program (6 + 4) (1)"], { arch: "cs.subroutine-flow", code: ["SUBROUTINE Twice(n)", "  OUTPUT n", "  RETURN n * 2", "ENDSUBROUTINE", "", "Answer ← Twice(3) + Twice(Twice(1))", "OUTPUT Answer"] }],
      [3, 4, "A quiz program contains these two fragments of code. Write a C# procedure that can replace both of them, and write the two calls.", ["Heading with parameters for the player's name and for the array of scores, e.g. `static void ShowTotal(string player, int[] scores)` (1)", "A local total, set to 0, and a loop that adds every element of the parameter `scores` (1)", "Outputs the player's name and the total after the loop, using the parameters (1)", "`ShowTotal(\"Mina\", mina);` and `ShowTotal(\"Joel\", joel);` (1)"], { arch: "cs.subroutine-refactor", code: ["int total1 = 0;", "foreach (int s in mina) total1 += s;", "Console.WriteLine(\"Mina: \" + total1);", "", "int total2 = 0;", "foreach (int s in joel) total2 += s;", "Console.WriteLine(\"Joel: \" + total2);"] }]
    ]
  };

  /* ================= 4.1.1.11 Parameters of subroutines ================= */
  L["4.1.1.11"] = {
    archetypes: [
      { id: "cs.value-reference", title: "By value or by reference: trace a call and choose", match: "by (value|reference)",
        rules: ["By value: the parameter is a COPY. Whatever the subroutine does to it is lost when the subroutine ends.",
          "By reference: the ADDRESS of the caller's variable is passed, so the parameter is another name for that variable. Changes stay.",
          "In a trace, give a by-value parameter its own column. Write a by-reference parameter's changes in the caller's variable's column.",
          "In C#, `ref` is written in the heading AND in the call, and the argument must be a variable, never `10` or `x + 1`.",
          "A C# array variable holds a reference: even without `ref`, a subroutine can change the array's elements."],
        traps: [{ text: "Writing the changed value of a by-value parameter back into the caller's variable. After the call, go back to the value the variable had before it." },
          { text: "Matching by name. A parameter called `y` has nothing to do with a variable called `y` in the caller: arguments are matched to parameters by POSITION." }],
        variations: [
          { v: "A", t: "The same program both ways", m: 3,
            code: ["SUBROUTINE Drain(Level, Rate)", "  WHILE Level > Rate", "    Level ← Level - Rate", "  ENDWHILE", "  OUTPUT Level", "ENDSUBROUTINE", "", "Tank ← 50", "Drain(Tank, 15)", "OUTPUT Tank"],
            q: "State the values output by this program (i) when `Level` is passed by value and (ii) when `Level` is passed by reference. Show how you found the value of `Level`.",
            steps: [["In the subroutine `Level` is 50, 35, 20, 5; the loop stops because 5 > 15 is False.", "MP1", "The same working in both cases"],
              ["(i) By value: 5, then 50.", "MP2", "Only the copy was changed"],
              ["(ii) By reference: 5, then 5.", "MP3", "`Level` and `Tank` are the same location in memory"]] },
          { v: "B", t: "One parameter of each kind", m: 4,
            code: ["static void Move(ref int a, int b)", "{", "    a = a + b;", "    b = b * 2;", "    a = a + b;", "}", "", "int x = 4, y = 3;", "Move(ref x, y);", "Console.WriteLine(x + \" \" + y);", "Move(ref y, x);", "Console.WriteLine(x + \" \" + y);"],
            q: "Trace this C# program. Show the values of `a` and `b` in each call, and state the two lines of output.",
            steps: [["First call: a = 4, b = 3; then a = 7, b = 6, a = 13.", "MP1", "a is x itself; b is a copy of y"],
              ["Output: `13 3`", "MP2", "x was changed; y was not"],
              ["Second call: a is now y (3) and b is a copy of x (13); then a = 16, b = 26, a = 42.", "MP3", "The arguments are the other way round"],
              ["Output: `13 42`", "MP4", "y was changed; x keeps 13"]] },
          { v: "C", t: "An array and a number", m: 3,
            code: ["static void Discount(double[] prices, double percent)", "{", "    for (int i = 0; i < prices.Length; i++)", "        prices[i] = prices[i] * (100 - percent) / 100;", "    percent = 0;", "}", "", "double[] shoes = { 40, 65, 90 };", "double cut = 20;", "Discount(shoes, cut);"],
            q: "State the contents of `shoes` and the value of `cut` after the call. Explain why one of them has changed and the other has not, although neither was passed with `ref`.",
            steps: [["`shoes` holds 32, 52, 72 and `cut` is 20.", "MP1", "80% of each price"],
              ["`shoes` holds a reference to the array. The reference is copied, so `prices` refers to the SAME array and changes to its elements are seen by the caller.", "MP2", "One array, two references to it"],
              ["`percent` is a copy of the number in `cut`, so setting it to 0 changes only the copy.", "MP3", ""]] },
          { v: "D", t: "Choose how to pass each parameter", m: 3,
            q: "For each parameter, state whether it should be passed by value or by reference and give the reason: (i) the radius given to a function that returns a circle's area; (ii) two parameters through which a procedure gives the caller the name and age it has read from the keyboard; (iii) a record of 60 MB that a function only reads, on a device with little free memory.",
            steps: [["(i) By value: the function only needs to read it, and the caller's variable is protected from accidental changes.", "MP1", "The default choice"],
              ["(ii) By reference: the procedure must change the caller's own variables.", "MP2", "The results come back through the parameters"],
              ["(iii) By reference: only an address is passed, so 60 MB is not copied.", "MP3", "Saves memory and time. The cost: the function could change the record by mistake"]] }
        ] },
      { id: "cs.parameter-use", title: "Use parameters and interfaces: why, and is this call right?", match: "interface of a subroutine|why parameters",
        rules: ["The parameter is in the heading; the argument is the value in the call. Match them by position.",
          "A subroutine's interface is its name, its parameters (number, order and types) and its return type: everything a caller needs, and nothing about how it works.",
          "Why parameters: no global variables needed, so the subroutine is self-contained; it works with different values; it can be tested alone; its inputs are listed in the heading.",
          "Check a call in this order: how many arguments, in what order, of what types, and is the returned value used as its own type?"],
        traps: [{ text: "Calling the value in the call \"the parameter\". In `Scale(Miles, 1.6)` the argument is 1.6; the parameter is the variable in the heading that receives it." }],
        variations: [
          { v: "A", t: "Check calls against an interface", m: 4,
            ctx: "A C# function has the heading `static double Postage(int grams, bool express, string zone)`.",
            q: "State whether each of these statements is a valid use of `Postage`. If it is not, give the reason.\n\n(i) `double a = Postage(350, true, \"EU\");`\n(ii) `double b = Postage(\"EU\", 350, true);`\n(iii) `double c = Postage(350, true);`\n(iv) `string d = Postage(90, false, \"UK\");`",
            steps: [["(i) Valid: three arguments of the right types in the right order, and the result is stored in a `double`.", "MP1", ""],
              ["(ii) Not valid: the arguments are in the wrong order, so their types do not match the parameters.", "MP2", "Matched by position, not by type"],
              ["(iii) Not valid: there is no argument for `zone`.", "MP3", "The number of arguments"],
              ["(iv) Not valid: the function returns a `double`, which cannot be stored in a `string`.", "MP4", "The return type is part of the interface"]] },
          { v: "B", t: "Make a subroutine general", m: 3,
            code: ["static void DrawFence()", "{", "    for (int i = 0; i < 8; i++)", "        Console.Write(\"| \");", "    Console.WriteLine();", "}"],
            q: "This procedure always outputs a fence of eight posts. Rewrite its heading and the lines that must change so that the number of posts and the character for a post can be different each time, and write a call that outputs five posts using `#`.",
            steps: [["`static void DrawFence(int posts, string post)`", "MP1", "A. `char post`, with a `char` in the call"],
              ["`for (int i = 0; i < posts; i++)` and `Console.Write(post + \" \");`", "MP2", "Both fixed values replaced by the parameters"],
              ["`DrawFence(5, \"#\");`", "MP3", "Arguments in the order of the parameters"]] },
          { v: "C", t: "Design an interface from a description", m: 3,
            q: "A subroutine is needed that takes the lengths, in kilometres, of all the journeys a van has made and the cost of one kilometre, and gives back the total cost. The number of journeys is not known in advance. Write the subroutine's heading in C#, and explain why another programmer needs only this line in order to use it.",
            steps: [["`static double` … : it returns a value, and a cost is a real number.", "MP1", "A. `decimal`. R. `void`"],
              ["`TripCost(double[] km, double rate)`: a meaningful name, an array of reals, and a real.", "MP2", "The array carries its own length, so no third parameter is needed. A. `List<double>`. A. the parameters in either order"],
              ["The heading is the interface: it gives the name, the parameters and the return type. How the body works does not affect a call.", "MP3", ""]] },
          { v: "D", t: "Explain what a parameter improves", m: 2,
            code: ["SUBROUTINE ShowTime()", "  OUTPUT INT_TO_STRING(Mins DIV 60) + \"h \" + INT_TO_STRING(Mins MOD 60) + \"m\"", "ENDSUBROUTINE"],
            q: "`Mins` is a global variable. Explain two ways in which this subroutine would be improved if it were rewritten as `ShowTime(Mins)`, with `Mins` as a parameter.",
            steps: [["It can be called with any value or variable, for example `ShowTime(200)` or `ShowTime(FilmLength)`, not only with the contents of one global variable.", "MP1", "Used with different values"],
              ["It no longer depends on a global variable, so it is self-contained: it can be tested on its own or copied into another program.", "MP2", "A. its heading now shows exactly what it uses"]] }
        ] }
    ],
    practice: [
      [1, 1, "State what is passed to a subroutine when a parameter is passed by reference.", ["The address / memory location of the argument (a reference to the caller's variable) (1)"], { arch: "cs.value-reference" }],
      [1, 2, "A subroutine is defined as `SUBROUTINE Scale(Value, Factor)` and called with `Scale(Miles, 1.609)`. State the parameter that receives 1.609, and the argument that is passed to `Value`.", ["`Factor` (1)", "`Miles` (1)"], { arch: "cs.parameter-use" }],
      [2, 2, "A C# procedure has the heading `static void Raise(ref int level)`. Explain why the call `Raise(ref 10);` is not allowed.", ["The subroutine is given the address of a variable so that it can change the variable's value (1)", "10 is a literal, not a variable: there is no caller's variable to change (1)"], { arch: "cs.value-reference" }],
      [2, 4, "Trace this C# program and state its two lines of output.", ["First call: p = 7, then q = 6 (1)", "`2 6` (1)", "Second call: p is a copy of `b` (6) and q is `a` (2), so p = 8 and q = 7 (1)", "`7 6` (1)"], { arch: "cs.value-reference", code: ["static void Blend(int p, ref int q)", "{", "    p = p + q;", "    q = p - 1;", "}", "", "int a = 2, b = 5;", "Blend(a, ref b);", "Console.WriteLine(a + \" \" + b);", "Blend(b, ref a);", "Console.WriteLine(a + \" \" + b);"] }],
      [2, 3, "A C# function has the heading `static double Hire(string item, int days, bool insured)`. For each statement, say whether it is valid and, if not, why: (i) `double h = Hire(\"kayak\", 3, false);` (ii) `double h = Hire(\"tent\", 2.5, true);` (iii) `int h = Hire(\"tent\", 2, true);`", ["(i) Valid (1)", "(ii) Not valid: `days` is an integer, and 2.5 is a real number (1)", "(iii) Not valid: the function returns a `double`, which cannot be stored in an `int` without a conversion (1)"], { arch: "cs.parameter-use" }],
      [2, 2, "A language copies a whole array when it is passed by value. A program passes an array of 5 million sensor readings to a subroutine that finds the highest one. Give one advantage and one disadvantage of passing the array by reference instead.", ["Advantage: only an address is passed, so memory and time are not used copying the array (1)", "Disadvantage: the subroutine could change the caller's readings by mistake (a side-effect) (1)"], { arch: "cs.value-reference" }],
      [3, 4, "Write a C# procedure `Tidy` that is given a number of minutes and a number of seconds and changes the caller's variables so that the seconds are less than 60 but the total time is the same. For example, 3 minutes and 135 seconds becomes 5 minutes and 15 seconds. Include a call to your procedure.", ["Both parameters are passed by reference: `static void Tidy(ref int minutes, ref int seconds)` (1)", "`minutes = minutes + seconds / 60;` before the seconds are changed // a loop that adds 1 to `minutes` while `seconds >= 60` (1)", "`seconds = seconds % 60;` // the same loop takes 60 from `seconds` each time (1)", "A call with `ref` and two variables, e.g. `Tidy(ref m, ref s);` (1)"], { arch: "cs.value-reference" }],
      [3, 4, "This procedure exchanges the values of two integer variables without using a third. State the output of the program, and explain the last value.", ["`11 6` (1)", "In the second call, `a` and `b` are both references to the same variable, `r` (1)", "a = a + b makes r 12, then b = a - b makes r 12 - 12 = 0, and the last line leaves it at 0 (1)", "`0` (1)"], { arch: "cs.value-reference", code: ["static void Mix(ref int a, ref int b)", "{", "    a = a + b;", "    b = a - b;", "    a = a - b;", "}", "", "int p = 6, q = 11;", "Mix(ref p, ref q);", "Console.WriteLine(p + \" \" + q);", "int r = 6;", "Mix(ref r, ref r);", "Console.WriteLine(r);"] }]
    ]
  };

  /* ================= 4.1.1.12 Returning a value from a subroutine ================= */
  L["4.1.1.12"] = {
    archetypes: [
      { id: "cs.return-trace", title: "Trace an algorithm that calls a function", match: "trace .*(function|returned)",
        rules: ["Work out the function's value first, then write that value where the call stood.",
          "RETURN ends the subroutine at once, even in the middle of a loop. Nothing after it in that call is executed.",
          "A call inside a call: do the inner one first. Its value is the outer one's argument.",
          "Every call starts afresh: the function's own variables begin again.",
          "Returning is not outputting. The output column changes only when an OUTPUT statement is executed."],
        traps: [{ text: "Carrying on with the loop after RETURN has been executed. A search that returns on the first match never looks at the rest of the array." }],
        variations: [
          { v: "A", t: "Complete a trace table", m: 4,
            code: ["SUBROUTINE Points(Steps)", "  IF Steps ≥ 10000 THEN", "    RETURN 5", "  ENDIF", "  IF Steps ≥ 6000 THEN", "    RETURN 2", "  ENDIF", "  RETURN 0", "ENDSUBROUTINE", "", "Total ← 0", "FOR d ← 0 TO 4", "  P ← Points(Walk[d])", "  IF P = 0 THEN", "    Total ← Total - 1", "  ELSE", "    Total ← Total + P", "  ENDIF", "ENDFOR", "OUTPUT Total"],
            q: "The array `Walk` holds [6200, 11050, 5999, 10000, 3100], indexed from 0. Trace the main program, showing the values of `d`, `P` and `Total`, and state the output.",
            try: [{ "trace": { "code": "SUBROUTINE Points(Steps)\n  IF Steps ≥ 10000 THEN\n    RETURN 5\n  ENDIF\n  IF Steps ≥ 6000 THEN\n    RETURN 2\n  ENDIF\n  RETURN 0\nENDSUBROUTINE\n\nTotal ← 0\nFOR d ← 0 TO 3\n  P ← Points(Walk[d])\n  IF P = 0 THEN\n    Total ← Total - 1\n  ELSE\n    Total ← Total + P\n  ENDIF\nENDFOR", "lang": "pseudo", "cols": ["d", "P", "Total"], "rows": [["", "", "0"], ["0", "0", "-1"], ["1", "2", "1"], ["2", "5", "6"], ["3", "0", "5"]], "given": [[0, 2]], "cap": "Another week: Walk = [5000, 6000, 12000, 900]. Each row is one pass of the loop." } }],
            steps: [["`d` runs 0, 1, 2, 3, 4.", "MP1", ""],
              ["`P` is 2, 5, 0, 5, 0.", "MP2", "11050 returns 5 and never reaches the second test; 10000 ≥ 10000 is True"],
              ["`Total` is 0, then 2, 7, 6, 11, 10.", "MP3", "The 0 is its starting value, before the first pass. `Total` goes down by 1 for every 0 returned"],
              ["The output is 10.", "MP4", "Output once, after the loop"]] },
          { v: "B", t: "A return inside a loop", m: 3,
            code: ["SUBROUTINE FirstOver(T)", "  FOR i ← 0 TO 5", "    IF Rain[i] > T THEN", "      RETURN i", "    ENDIF", "  ENDFOR", "  RETURN -1", "ENDSUBROUTINE"],
            q: "`Rain` holds [3, 8, 2, 14, 8, 20], indexed from 0. For each of the calls `FirstOver(7)`, `FirstOver(13)` and `FirstOver(25)`, state the value returned and the number of elements that are compared with `T`.",
            steps: [["`FirstOver(7)` returns 1, after 2 comparisons.", "MP1", "8 > 7 at index 1: the loop is abandoned"],
              ["`FirstOver(13)` returns 3, after 4 comparisons.", "MP2", "It returns the index, not the value 14"],
              ["`FirstOver(25)` returns −1, after 6 comparisons.", "MP3", "The loop finishes, so the last line is reached"]] },
          { v: "C", t: "Calls inside calls", m: 3,
            code: ["SUBROUTINE Gap(a, b)", "  IF a > b THEN", "    RETURN a - b", "  ENDIF", "  RETURN b - a", "ENDSUBROUTINE", "", "OUTPUT Gap(20, Gap(Gap(3, 10), Gap(8, 2)))"],
            q: "State the value returned by each call of `Gap`, in the order in which the calls finish, and the value output.",
            steps: [["`Gap(3, 10)` returns 7 and `Gap(8, 2)` returns 6.", "MP1", "The innermost calls, from left to right"],
              ["`Gap(7, 6)` returns 1.", "MP2", "Its arguments are the two values just returned"],
              ["`Gap(20, 1)` returns 19, which is output.", "MP3", "Four calls altogether, one output"]] },
          { v: "D", t: "A function in the condition of a loop", m: 4,
            code: ["SUBROUTINE HasSeven(N)", "  WHILE N > 0", "    IF N MOD 10 = 7 THEN", "      RETURN True", "    ENDIF", "    N ← N DIV 10", "  ENDWHILE", "  RETURN False", "ENDSUBROUTINE", "", "x ← 268", "WHILE NOT HasSeven(x)", "  x ← x + 1", "ENDWHILE", "OUTPUT x"],
            q: "`N` is passed by value. State the value returned each time `HasSeven` is called and the value output by the program. Explain why `x` is not changed by the statement `N ← N DIV 10`.",
            steps: [["`HasSeven(268)` and `HasSeven(269)` both return False.", "MP1", "No digit is 7"],
              ["`HasSeven(270)` returns True.", "MP2", "N becomes 27, and 27 MOD 10 = 7"],
              ["The output is 270.", "MP3", "The loop stops, so x is not increased again"],
              ["`N` is a copy of `x`, because it is passed by value. Dividing `N` down to 0 leaves `x` alone.", "MP4", "Passed by reference, `x` would be 0 after the first call"]] }
        ] },
      { id: "cs.return-write", title: "Write or correct a subroutine that returns a value or several", match: "(write|correct).*(function|returns)",
        rules: ["Every route through the function must reach a `return`, and the value must be of the type in the heading.",
          "Searching or checking a list? Return early when the answer is certain; return the other answer AFTER the loop, never in an `else` inside it.",
          "Asked to RETURN a value? Do not output it. The caller decides what to do with it.",
          "Several results: return them together as a tuple, record or array, or give them to the caller through by-reference parameters (`out` in C#).",
          "In the caller, use the value: store it, output it or test it. A function called as a lone statement throws its value away."],
        traps: [{ text: "`if (found) return true; else return false;` inside the loop: the function always ends on its first pass, so only the first element is ever checked." }],
        variations: [
          { v: "A", t: "Write a function that counts", m: 4,
            q: "Write a C# function `CountDoubles` that takes a word and returns the number of places where two letters next to each other are the same. For example, \"bookkeeper\" returns 3 and \"a\" returns 0.",
            steps: [["`static int CountDoubles(string word)`", "MP1", "The parameter's type and the return type"],
              ["`int count = 0;` and `for (int i = 0; i < word.Length - 1; i++)`", "MP2", "Stop one before the end, because each pass looks at i + 1. A. start at 1 and compare with i - 1"],
              ["`if (word[i] == word[i + 1]) count++;`", "MP3", "oo, kk, ee"],
              ["`return count;` after the loop", "MP4", "R. `Console.WriteLine(count)`"]] },
          { v: "B", t: "Find the return that comes too soon", m: 3,
            code: ["static bool AllPaid(bool[] paid)", "{", "    foreach (bool p in paid)", "    {", "        if (p) return true;", "        else return false;", "    }", "    return true;", "}"],
            q: "This function should return true only if every element of `paid` is true. State the value it returns for the array { true, false, true }, explain the error, and correct the body of the loop.",
            steps: [["It returns true.", "MP1", "It should be false"],
              ["Both branches return, so the function always ends on the first pass: only `paid[0]` is ever checked.", "MP2", "One true element cannot prove that all are true"],
              ["`if (!p) return false;` with no `else`. The `return true;` after the loop then means that no false element was found.", "MP3", "Return early only when the answer is certain"]] },
          { v: "C", t: "Return two results", m: 3,
            q: "Write a C# subroutine `SplitTime` that is given a number of minutes, such as 500, and gives the caller both the whole hours and the minutes left over (8 and 20). Include a call to it.",
            steps: [["A heading with two results, for example `static (int Hours, int Minutes) SplitTime(int total)`.", "MP1", "One tuple holding two integers"],
              ["`return (total / 60, total % 60);`", "MP2", "Integer division, then the remainder"],
              ["`var (h, m) = SplitTime(500);`", "MP3", "The caller stores both"]],
            methods: [{ name: "Return a tuple", rec: true, when: "The two results belong together and are both wanted. The heading shows them clearly.", lines: [["`static (int Hours, int Minutes) SplitTime(int total)`", "MP1"], ["`return (total / 60, total % 60);`", "MP2"], ["`var (h, m) = SplitTime(500);`", "MP3"]] },
              { name: "Use by-reference parameters", when: "The returned value is needed for something else, such as whether it worked. This is how `int.TryParse` does it.", lines: [["`static void SplitTime(int total, out int hours, out int minutes)`", "MP1"], ["`hours = total / 60; minutes = total % 60;`", "MP2"], ["`SplitTime(500, out int h, out int m);`", "MP3"]], slip: "`out` must be written in the call as well as in the heading." }] },
          { v: "D", t: "Output is not return", m: 3,
            code: ["static void Tax(double pay)", "{", "    Console.WriteLine(pay * 0.2);", "}", "", "double net = 1500 - Tax(1500);"],
            q: "Explain why the last line of this C# program will not compile, and rewrite the subroutine so that `net` is given the value 1200.",
            steps: [["`Tax` is a procedure (`void`): it displays the tax but returns nothing, so there is no value to subtract from 1500.", "MP1", "A call in an expression needs a returned value"],
              ["`static double Tax(double pay)`", "MP2", "The return type is changed"],
              ["`return pay * 0.2;` in place of the output statement.", "MP3", "1500 − 300 = 1200"]] }
        ] }
    ],
    practice: [
      [1, 1, "`Distance(3, 8)` returns 5. State the value of the expression `Distance(3, 8) * 2 + 1`.", ["11 (1)"], { arch: "cs.return-trace" }],
      [1, 1, "State what happens to the remaining statements of a subroutine when a RETURN statement is executed.", ["They are not executed: the subroutine ends and control goes back to the calling routine (1)"], { arch: "cs.return-trace" }],
      [2, 2, "A student expects this C# program to display `ZOE`, but it displays `zoe`. Explain why, and correct the second line.", ["`ToUpper` returns a new string, and the program does not use the returned value; `name` itself is not changed (1)", "`name = name.ToUpper();` (1)"], { arch: "cs.return-write", code: ["string name = \"zoe\";", "name.ToUpper();", "Console.WriteLine(name);"] }],
      [2, 4, "`Trip` holds [2, 5, 1, 3], indexed from 0. Trace the main program, showing the value returned by each call of `Fare` and the value of `Total` after each pass, and state the output.", ["Fares returned: 190 for 2 zones and 300 for 5 zones (1)", "150 for 1 zone and 230 for 3 zones (1)", "`Total`: 190, 490, 640, 870 (1)", "Output: 870 (once) (1)"], { arch: "cs.return-trace", code: ["SUBROUTINE Fare(Zones)", "  Cost ← 150", "  IF Zones = 1 THEN", "    RETURN Cost", "  ENDIF", "  Cost ← Cost + 40 * (Zones - 1)", "  IF Cost > 300 THEN", "    RETURN 300", "  ENDIF", "  RETURN Cost", "ENDSUBROUTINE", "", "Total ← 0", "FOR k ← 0 TO 3", "  Total ← Total + Fare(Trip[k])", "ENDFOR", "OUTPUT Total"] }],
      [2, 2, "A function `SeatOf(Name)` searches an array of passengers, indexed from 0, and returns the index at which the name was found. If the name is not in the array, it returns −1. Explain why 0 would be a poor choice instead of −1, and state what the calling routine must do with the returned value.", ["0 is a real index: the caller could not tell \"found at index 0\" from \"not found\" (1)", "Check whether it is −1 before using it as an index (1)"], { arch: "cs.return-write" }],
      [2, 3, "State the values returned by the three calls of `Next`, in the order in which the calls finish, when `Next(Next(Next(6)))` is evaluated.", ["`Next(6)` returns 3 (1)", "`Next(3)` returns 10 (1)", "`Next(10)` returns 5 (1)"], { arch: "cs.return-trace", code: ["SUBROUTINE Next(n)", "  IF n MOD 2 = 0 THEN", "    RETURN n DIV 2", "  ENDIF", "  RETURN 3 * n + 1", "ENDSUBROUTINE"] }],
      [3, 5, "Write a C# function `LongestRun` that takes a string and returns the length of its longest run of the same character. For example, \"aabbbbc\" returns 4, \"abc\" returns 1 and the empty string returns 0.", ["Heading `static int LongestRun(string s)`, and 0 returned for an empty string (1)", "Loops through the characters, comparing each with the one before it, without going outside the string (1)", "Adds 1 to the current run when they are the same, and sets it back to 1 when they differ (1)", "Keeps the longest run found so far, including a run at the very end of the string (1)", "Returns the longest run after the loop (1)"], { arch: "cs.return-write" }],
      [3, 3, "A card reader's subroutine must give the calling routine both a Boolean, which says whether a payment was accepted, and the card's new balance. Write C# for a subroutine `Pay` that takes the balance and the price. A payment is accepted only if the balance is at least the price; otherwise the balance stays the same.", ["Interface with two results, e.g. `static (bool Ok, double Balance) Pay(double balance, double price)` // `static bool Pay(double balance, double price, out double newBalance)` (1)", "`if (balance >= price)` gives back true and `balance - price` (1)", "Otherwise gives back false and the unchanged balance (1)"], { arch: "cs.return-write" }]
    ]
  };

  /* ================= 4.1.1.13 Local variables in subroutines ================= */
  L["4.1.1.13"] = {
    archetypes: [
      { id: "cs.local-variables", title: "Explain local variables and why they are good practice", match: "local variables? in",
        rules: ["A definition has two halves: a local variable is accessible only within its subroutine (scope), and exists only while the subroutine is executing (lifetime).",
          "Reasons to use them: the subroutine is self-contained, so it can be tested alone and reused; no other code can change the value by accident; memory is freed for reuse when the subroutine ends; identifiers can be used again elsewhere.",
          "Two reasons means two different ideas, each with its \"because\".",
          "The same identifier in two subroutines is two separate variables: both are local, with different scopes.",
          "Asked to name a local variable? Choose one DECLARED in the body, not a parameter and not a field of the class."],
        traps: [{ text: "\"A local variable keeps its value for the next call.\" It does not: it is created again at every call. A value that must last has to be returned, or kept in the calling routine or an object." }],
        variations: [
          { v: "A", t: "The two properties, applied to one variable", m: 2,
            code: ["SUBROUTINE SeedCost(Beds)", "  Weight ← Beds * 0.4", "  RETURN Weight * 12.50", "ENDSUBROUTINE"],
            q: "`Weight` is a local variable. Explain what this means for a main program that calls `SeedCost(6)` and then tries to output `Weight`.",
            steps: [["`Weight` is accessible only within `SeedCost`, so the main program cannot use it.", "MP1", "Scope"],
              ["It exists only while `SeedCost` is executing: when the subroutine returned, the variable's memory was released and its value was lost.", "MP2", "Lifetime. A. its stack frame was popped"]] },
          { v: "B", t: "Two programmers, one identifier", m: 3,
            q: "Asif writes a subroutine `ReadLog` and Beth writes a subroutine `DrawChart` for the same program. Both of them use a variable called `count`. Explain why this causes no problem if both variables are local, and describe what could go wrong if both subroutines used one global variable called `count`.",
            steps: [["Each `count` is accessible only in the subroutine that declares it, so they are two separate variables with different scopes.", "MP1", "A. they are held in different stack frames"],
              ["With one global variable, both subroutines would read and change the same location in memory.", "MP2", ""],
              ["So if `ReadLog` called `DrawChart` while it was still counting, its count would be overwritten and its result would be wrong.", "MP3", "A side-effect, described for this program"]] },
          { v: "C", t: "Local variable, parameter or field", m: 3,
            code: ["class Kennel", "{", "    private int spaces = 12;", "", "    public bool Book(int dogs)", "    {", "        int left = spaces - dogs;", "        if (left < 0) return false;", "        spaces = left;", "        return true;", "    }", "}"],
            q: "State the identifier of (i) a local variable declared in `Book`, (ii) a parameter of `Book` and (iii) the variable that still has its value after `Book` has returned.",
            steps: [["(i) `left`", "MP1", "Declared inside the method"],
              ["(ii) `dogs`", "MP2", "Declared in the heading"],
              ["(iii) `spaces`", "MP3", "A field of the object: it lasts as long as the object does"]] },
          { v: "D", t: "Why does the count never go up?", m: 4,
            code: ["static void Enter()", "{", "    int count = 0;", "    count = count + 1;", "    Console.WriteLine(\"Entries: \" + count);", "}", "", "Enter();", "Enter();", "Enter();"],
            q: "State the output of this museum's entry counter, explain it, and describe how to correct the program without using a global variable.",
            steps: [["`Entries: 1` three times.", "MP1", ""],
              ["`count` is local, so it is created and set to 0 at every call and destroyed when the call ends.", "MP2", "Lifetime: one execution of the subroutine"],
              ["Keep the count in a variable of the calling routine and pass it to `Enter` as a parameter.", "MP3", "The caller's variable lasts between the calls"],
              ["Return the new value and store it: `count = Enter(count);`", "MP4", "A. pass it by reference (`ref`) in place of returning it. A. for both marks: make it a private field of an object that has `Enter` as a method"]] }
        ] },
      { id: "cs.scope-trace", title: "Work out which variable a statement uses", match: "scope",
        rules: ["To find the variable that a name refers to, look in the subroutine first (its locals and parameters), then outside it.",
          "A local variable with the same name as a global one hides it: the subroutine changes the local, and the global keeps its value.",
          "No declaration in the subroutine? Then an assignment changes the global variable.",
          "In C#, a variable declared inside a block { } can be used only in that block; a `for` loop's variable only in the loop.",
          "Tracing? Give each variable its own column, headed with the subroutine as well as the name: `Outer k`, `Inner k`."],
        traps: [{ text: "Using one column for two variables that share a name. The inner subroutine's `k` then seems to overwrite the outer one's." }],
        variations: [
          { v: "A", t: "A local that hides a global", m: 4,
            code: ["class Kiln", "{", "    static int temp = 20;", "", "    static void Fire(int by)", "    {", "        int temp = 100;", "        temp = temp + by;", "        Console.WriteLine(temp);", "    }", "", "    static void Cool(int by)", "    {", "        temp = temp - by;", "        Console.WriteLine(temp);", "    }", "", "    static void Main()", "    {", "        Fire(50);", "        Cool(5);", "        Fire(10);", "        Console.WriteLine(temp);", "    }", "}"],
            q: "In this C# program the static field `temp` can be used by every method of the class. State the four values output, giving a reason for the last one.",
            steps: [["150", "MP1", "`Fire` declares its own `temp`, starting at 100"],
              ["15", "MP2", "`Cool` declares none, so it changes the field: 20 − 5"],
              ["110", "MP3", "A new local `temp`, 100 again"],
              ["15, because neither call of `Fire` changed the field: they changed a local variable with the same name.", "MP4", "The reason is needed"]] },
          { v: "B", t: "The same name in the caller and the called", m: 3,
            code: ["SUBROUTINE Inner(n)", "  k ← n * 2", "  RETURN k", "ENDSUBROUTINE", "", "SUBROUTINE Outer(n)", "  k ← n + 1", "  r ← Inner(k)", "  RETURN k + r", "ENDSUBROUTINE", "", "OUTPUT Outer(4)"],
            q: "All the variables in the two subroutines are local, and parameters are passed by value. State the value of `k` in `Outer` and of `k` in `Inner` when `Inner` returns, and the value output.",
            steps: [["In `Outer`, k = 5.", "MP1", "4 + 1"],
              ["In `Inner`, k = 10, and 10 is returned to become `r`.", "MP2", "Its n is 5"],
              ["The output is 15.", "MP3", "5 + 10: `Outer`'s own `k` is still 5. R. 20"]] },
          { v: "C", t: "Where can each variable be used?", m: 3,
            code: ["static void Report(int[] waits)", "{", "    int longest = 0;", "    for (int i = 0; i < waits.Length; i++)", "    {", "        int minutes = waits[i] / 60;", "        if (minutes > longest) longest = minutes;", "    }", "    // line A", "}"],
            q: "A programmer wants to add one more output statement at line A. For each of the variables `longest`, `i` and `minutes`, state whether it could be output there, and give the reason.",
            steps: [["`longest`: yes. It is declared in the subroutine's outer block, so it can be used anywhere after that in the subroutine.", "MP1", ""],
              ["`i`: no. It is declared in the heading of the `for` loop, so its scope is the loop.", "MP2", "The program will not compile"],
              ["`minutes`: no. It is declared inside the loop's block, and a new one is created on each pass.", "MP3", ""]] }
        ] }
    ],
    practice: [
      [1, 1, "State when the memory used by a local variable is released.", ["When the subroutine (or block) in which it is declared ends (1)"], { arch: "cs.local-variables" }],
      [1, 2, "State the identifier of a parameter and the identifier of a local variable in this subroutine.", ["Parameter: `Litres` (1)", "Local variable: `Cost` (1)"], { arch: "cs.local-variables", code: ["SUBROUTINE FuelBill(Litres)", "  Cost ← Litres * 1.45", "  OUTPUT Cost", "ENDSUBROUTINE"] }],
      [2, 2, "A subroutine for a weather station uses only parameters and local variables. Explain why this makes it easy to use the same subroutine in a different program.", ["It is self-contained: everything it needs is passed to it or declared inside it (1)", "It does not depend on any global variables that the other program would also have to declare // its names cannot clash with names in the other program (1)"], { arch: "cs.local-variables" }],
      [2, 2, "The static field `floor` is 3 at the start. State the two values output by this C# program.", ["5: `Up(2)` changes the field, and `Test(9)` changes only its own local variable (1)", "6 (1)"], { arch: "cs.scope-trace", code: ["static void Up(int n)", "{", "    floor = floor + n;", "}", "", "static void Test(int n)", "{", "    int floor = 0;", "    floor = floor + n;", "}", "", "Up(2);", "Test(9);", "Console.WriteLine(floor);", "Up(1);", "Console.WriteLine(floor);"] }],
      [2, 2, "A subroutine that is called once, when a photo-editing program starts, declares a local array of 2 million integers. Explain what happens to the memory used by the array's variable and its data after the call, and why a global array would be a poorer choice.", ["The local variable no longer exists after the subroutine ends, so the memory can be reused (1)", "A global array would hold its memory for the whole time the program runs, although it is not needed again (1)"], { arch: "cs.local-variables" }],
      [2, 3, "A student writes, \"I made my loop counter global so that every subroutine can use the same one. It saves declaring it again.\" Explain why this is bad practice, and state what the student should do instead.", ["A subroutine that uses the counter in its own loop changes the value for any other loop that is still running (1)", "so a loop in the calling routine may repeat too many or too few times, and the error is hard to find (1)", "Declare a separate local loop counter in each subroutine (1)"], { arch: "cs.local-variables" }],
      [3, 4, "All the variables in these subroutines are local, and parameters are passed by value. State the value of `y` in `StepA` after the first statement, the value of `x` in `StepA` at that point, the value returned by the second call of `StepB`, and the value output.", ["y = 14 (1)", "x = 3: `StepB` changed only its own copy (1)", "`StepB(1)` returns 10 (1)", "Output: 27 (1)"], { arch: "cs.scope-trace", code: ["SUBROUTINE StepB(x)", "  y ← x + 4", "  x ← y * 2", "  RETURN x", "ENDSUBROUTINE", "", "SUBROUTINE StepA(x)", "  y ← StepB(x)", "  RETURN x + y + StepB(1)", "ENDSUBROUTINE", "", "OUTPUT StepA(3)"] }],
      [3, 3, "Explain why a recursive subroutine that needs to remember a different value at every level of the recursion must keep that value in a local variable and not in a global one.", ["Each call creates its own copy of a local variable (in its own stack frame) (1)", "so the value belonging to an earlier call is still there when control returns to that call (1)", "There is only one copy of a global variable, so each deeper call would overwrite the value (1)"], { arch: "cs.local-variables" }]
    ]
  };

  /* ================= 4.1.1.14 Global variables ================= */
  L["4.1.1.14"] = {
    archetypes: [
      { id: "cs.local-global",
        rules: ["Three things to contrast: where it can be USED (scope), how long it EXISTS (lifetime, memory), and where it is DECLARED.",
          "Give both sides of the same thing: \"a global variable … ; a local variable …\".",
          "Two differences means two of the three. \"Usable anywhere\" and \"not usable outside its subroutine\" are the two halves of ONE difference.",
          "Applied to a program? Name the variables, and say which subroutines can use each.",
          "In C#, the nearest thing to a global variable is a static field of a class."],
        traps: [{ text: "Giving one side only: \"a global variable can be used anywhere\". The question asked for a difference, so say what is true of the local variable too." },
          { text: "\"Global variables are declared at the top of the program.\" Position on the page is not the point: they are declared outside every subroutine." }],
        variations: [
          { v: "A", t: "Two differences, applied to a program", m: 4,
            code: ["Alarm ← False          # global", "", "SUBROUTINE ReadSensor(Port)", "  Reading ← GetVoltage(Port) * 20", "  IF Reading > 35 THEN", "    Alarm ← True", "  ENDIF", "ENDSUBROUTINE"],
            q: "In this greenhouse program `Alarm` is a global variable and `Reading` is a local variable. Describe two differences between them.",
            steps: [["`Alarm` can be used by any part of the program, …", "MP1", "Scope: the global side"],
              ["… but `Reading` can be used only within `ReadSensor`.", "MP2", "Scope: the local side"],
              ["`Alarm` exists for the whole time the program runs, …", "MP3", "Lifetime: the global side"],
              ["… but `Reading` exists only while `ReadSensor` is executing.", "MP4", "Lifetime: the local side. A. where each is declared, as one of the two differences"]] },
          { v: "B", t: "Global, local or both?", m: 4,
            try: [{ "grid": { "cols": ["Statement", "Global", "Local"], "rows": [["It is declared inside a subroutine", "N", "Y"], ["It can hold a string", "Y", "Y"], ["It is stored in a stack frame", "N", "Y"], ["Any subroutine can change it", "Y", "N"], ["Its memory is reused after the call", "N", "Y"]], "given": [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], "cap": "Y or N in every box." } }],
            q: "State whether each statement is true of global variables, local variables or both.\n\n(i) Two of them in one program can have the same identifier without referring to the same value.\n(ii) Their values can be changed while the program is running.\n(iii) They keep their value after the subroutine that changed them has ended.\n(iv) A new one is created each time the subroutine is called.",
            steps: [["(i) Local", "MP1", "Two subroutines can each declare one, with different scopes"],
              ["(ii) Both", "MP2", "Both are variables; a constant's value cannot be changed"],
              ["(iii) Global", "MP3", "A local variable is destroyed on return"],
              ["(iv) Local", "MP4", ""]] },
          { v: "C", t: "A global constant is acceptable", m: 2,
            q: "A coding standard says, \"Do not use global variables, but global constants such as `MAX_PLAYERS` are allowed.\" Explain why the two are treated differently.",
            steps: [["Any subroutine can change a global variable, so one subroutine can affect another unexpectedly, and the cause is hard to find.", "MP1", "The danger is the CHANGE"],
              ["A constant's value cannot change while the program is running, so it can be read anywhere without this risk.", "MP2", "Reading a value has no side-effect; changing it does"]] },
          { v: "D", t: "Compare how they use memory", m: 2,
            q: "A program has 40 subroutines. Each needs about 1 MB of working data, no subroutine calls another, and only one runs at a time. Compare the memory needed for the working data if it is all held in local variables with the memory needed if it is all held in global variables.",
            steps: [["Local: about 1 MB at any time, because each subroutine's memory is released when it ends and reused by the next one.", "MP1", "Exists only during the call"],
              ["Global: about 40 MB for the whole time that the program runs.", "MP2", "40 × 1 MB, whether it is in use or not"]] }
        ] },
      { id: "cs.side-effects", title: "Find the side-effect of a global variable and remove it", match: "side.?effect",
        rules: ["A side-effect: a subroutine changes something outside itself, such as a global variable. The call does not show it.",
          "In a trace, a global variable has ONE column for the whole program. Every subroutine writes in it.",
          "To remove a global: pass its value in as a parameter, work on the parameter or a local, return the new value, and store it in the caller.",
          "Why it is better: the subroutine can be tested alone, reused, and cannot change anything the call does not show."],
        traps: [{ text: "Making the variable a parameter but forgetting to return and store the result. By value, the caller's variable never changes: write `Fuel ← Burn(Fuel, 5)`, not `Burn(Fuel, 5)`." }],
        variations: [
          { v: "A", t: "Two identical calls, two answers", m: 4,
            code: ["Fuel ← 40              # global", "", "SUBROUTINE Range()", "  Fuel ← Fuel - 2      # keep 2 litres in reserve", "  RETURN Fuel * 12", "ENDSUBROUTINE", "", "OUTPUT Range()", "OUTPUT Range()"],
            q: "State the two values output. Explain why the same call gives two different answers, and rewrite the subroutine to correct it.",
            steps: [["456 and 432", "MP1", "38 × 12, then 36 × 12"],
              ["The function changes the global variable `Fuel` as a side-effect: it takes off 2 litres at every call.", "MP2", "The call is only meant to work out a distance"],
              ["So the second call starts from 38, not 40.", "MP3", "One copy, shared by both calls"],
              ["Work out the result without assigning to `Fuel`: the body becomes the one statement `RETURN (Fuel - 2) * 12`.", "MP4", "Both calls then give 456. A. a local variable for the usable fuel"]] },
          { v: "B", t: "A shared loop counter", m: 4,
            code: ["class Pattern", "{", "    static int i;", "", "    static void Stars(int n)", "    {", "        i = 1;", "        while (i <= n)", "        {", "            Console.Write(\"*\");", "            i = i + 1;", "        }", "        Console.WriteLine();", "    }", "", "    static void Main()", "    {", "        i = 0;", "        while (i < 4)", "        {", "            Stars(2);", "            i = i + 1;", "        }", "    }", "}"],
            q: "This program should output four rows of two stars. State what it outputs, explain why, and state the change that corrects it.",
            steps: [["One row of two stars.", "MP1", ""],
              ["Both loops use the same static (global) variable `i`, and `Stars(2)` leaves it holding 3.", "MP2", "1, 2, 3: the loop stops at 3"],
              ["Back in `Main`, i becomes 4, so i < 4 is False and the loop stops after one pass.", "MP3", ""],
              ["Declare a local variable in `Stars`: `int i = 1;`. The two counters are then separate variables.", "MP4", "A. a local variable in both methods"]] },
          { v: "C", t: "Rewrite without the global", m: 4,
            code: ["static int stock = 25;", "", "static void Sell(int n)", "{", "    if (n <= stock) stock = stock - n;", "}", "", "Sell(10);", "Sell(20);"],
            q: "Rewrite this C# program so that `Sell` does not use a variable declared outside it. State the final value of `stock`.",
            steps: [["`static int Sell(int stock, int n)`", "MP1", "The value goes in as a parameter, and the method now returns an integer"],
              ["`if (n <= stock) stock = stock - n;`\n\n`return stock;`", "MP2", "The changed copy is returned"],
              ["`int stock = 25;`\n\n`stock = Sell(stock, 10);`\n\n`stock = Sell(stock, 20);`", "MP3", "Each result is stored by the caller"],
              ["15", "MP4", "The second sale is refused: 20 is more than 15"]] }
        ] }
    ],
    practice: [
      [1, 1, "State where a global variable is declared.", ["Outside all of the subroutines / in the main program block (in C#, as a static field of a class) (1)"], { arch: "cs.local-global" }],
      [1, 1, "State what is meant by a side-effect of a subroutine.", ["It changes something outside itself, such as the value of a global variable, as well as (or instead of) returning a value (1)"], { arch: "cs.side-effects" }],
      [2, 2, "In a taxi firm's program, `BaseFare` is a global variable and `Miles` is a local variable of `JourneyCost`. Describe one difference between the lifetimes of the two variables.", ["`BaseFare` exists (uses memory) for the whole time the program is running (1)", "`Miles` exists only while `JourneyCost` is executing (1)"], { arch: "cs.local-global" }],
      [2, 4, "`Temp` is a global variable that holds an oven's temperature. State the four values output.", ["20 (1)", "200 (1)", "22 (1)", "220 (1)"], { arch: "cs.side-effects", code: ["Temp ← 180", "", "SUBROUTINE Recipe(Minutes)", "  Temp ← Temp + 20", "  RETURN (Minutes * Temp) DIV 100", "ENDSUBROUTINE", "", "OUTPUT Recipe(10)", "OUTPUT Temp", "OUTPUT Recipe(10)", "OUTPUT Temp"] }],
      [2, 2, "A program has 60 subroutines and a global variable `Balance`. One day `Balance` holds a wrong value. Explain why the error may be hard to find, and how using parameters and return values would have made it easier.", ["Any of the 60 subroutines could have changed the variable, so all of them have to be checked (1)", "Only the statements that store a returned value in `Balance` can change it, so there are few places to look (1)"], { arch: "cs.side-effects" }],
      [2, 3, "Explain why it is harder to test a subroutine that uses three global variables than one that has three parameters.", ["The three global variables must be given suitable values before each test (1)", "and they must be checked afterwards, in case the subroutine changed them (1)", "With parameters, the test data are simply the arguments in the call, and the subroutine can be tested on its own (1)"], { arch: "cs.side-effects" }],
      [3, 3, "`Lives` is a global variable. Expressions are evaluated from left to right. State the value output by the last statement, state the final value of `Lives`, and explain why the two calls of `Gain(1)` do not return the same value.", ["9 (1)", "5 (1)", "Each call adds 1 to the same global variable, so the second call starts from the value the first one left: 4, then 5 (1)"], { arch: "cs.side-effects", code: ["Lives ← 3", "", "SUBROUTINE Gain(n)", "  Lives ← Lives + n", "  RETURN Lives", "ENDSUBROUTINE", "", "OUTPUT Gain(1) + Gain(1)"] }],
      [3, 4, "`Total` and `Count` are global variables in this program. Rewrite the subroutine and the last two lines in pseudo-code so that no global variables are used, only parameters, local variables and a returned value.", ["The array is a parameter: `SUBROUTINE Mean(Marks)` (1)", "`Total` and `Count` are set to 0 inside the subroutine, so they are local (1)", "`RETURN Total / Count` after the loop (1)", "The main program uses the returned value: `OUTPUT Mean(Marks)` (1)"], { arch: "cs.side-effects", code: ["Total ← 0", "Count ← 0", "", "SUBROUTINE AddUp()", "  FOR EACH m IN Marks", "    Total ← Total + m", "    Count ← Count + 1", "  ENDFOR", "ENDSUBROUTINE", "", "AddUp()", "OUTPUT Total / Count"] }]
    ]
  };

  /* ================= 4.1.1.15 The role of stack frames ================= */
  L["4.1.1.15"] = {
    archetypes: [
      { id: "cs.call-stack", title: "Show the call stack while subroutines are running", match: "call stack",
        rules: ["A call pushes one frame. A return pops one frame. Nothing else changes the number of frames.",
          "Only ACTIVE calls have a frame: a subroutine that has returned has none.",
          "The top frame belongs to the subroutine that is running now; the one under it is its caller, waiting.",
          "Recursion: one frame for each call, each with its own value of the parameter. Write the values down as the calls go in, then the results as they come out.",
          "Asked for the greatest number of frames? Find the longest chain of calls inside calls. Do not add up every call."],
        traps: [{ text: "Leaving the frame of a finished subroutine on the stack. If A calls B, B returns, and A then calls C, the stack holds A and C; B has gone." }],
        variations: [
          { v: "A", t: "Which frames are on the stack?", m: 3,
            code: ["SUBROUTINE Main()", "  PlanRoute(\"Leeds\")", "ENDSUBROUTINE", "", "SUBROUTINE PlanRoute(Town)", "  Km ← Distance(Town)", "  OUTPUT Km", "ENDSUBROUTINE", "", "SUBROUTINE Distance(Town)", "  Angle ← ToRadians(53.8)", "  RETURN Angle * 6371", "ENDSUBROUTINE", "", "SUBROUTINE ToRadians(Degrees)", "  RETURN Degrees * 0.01745", "ENDSUBROUTINE"],
            q: "`Main` is called to start the program. List the frames on the call stack while the RETURN statement in `ToRadians` is being executed, starting with the top of the stack. State which frame is removed first and why.",
            steps: [["`ToRadians` is at the top, with `Distance` below it.", "MP1", "The latest call is at the top"],
              ["Then `PlanRoute`, with `Main` at the bottom.", "MP2", "Four active calls, four frames", stackFig([["ToRadians", "Degrees"], ["Distance", "Town, Angle"], ["PlanRoute", "Town, Km"], ["Main", ""]], "While ToRadians is running. Each frame also holds a return address.")],
              ["The frame for `ToRadians`, because the most recently called subroutine is the first to finish (last in, first out).", "MP3", ""]] },
          { v: "B", t: "The stack after every call and return", m: 4,
            code: ["SUBROUTINE Main()", "  Code ← ReadBarcode()", "  OUTPUT FindPrice(Code)", "ENDSUBROUTINE", "", "SUBROUTINE FindPrice(Code)", "  RETURN ApplyOffer(Price[Code])", "ENDSUBROUTINE"],
            q: "Neither `ReadBarcode` nor `ApplyOffer` calls another subroutine. Starting with only the frame for `Main` on the stack, state what the stack holds after each call and after each return, until control is back in `Main` for the last time.",
            try: [{ "grid": { "cols": ["After", "Stack (bottom first)", "Frames"], "rows": [["ReadBarcode is called", "Main, ReadBarcode", "2"], ["ReadBarcode returns", "Main", "1"], ["FindPrice is called", "Main, FindPrice", "2"], ["ApplyOffer is called", "Main, FindPrice, ApplyOffer", "3"], ["ApplyOffer returns", "Main, FindPrice", "2"], ["FindPrice returns", "Main", "1"]], "given": [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [0, 1]], "cap": "One push for each call, one pop for each return." } }],
            steps: [["Call `ReadBarcode`: Main, ReadBarcode. It returns: Main.", "MP1", "Its frame is popped before the next call"],
              ["Call `FindPrice`: Main, FindPrice.", "MP2", "R. a stack that still holds ReadBarcode"],
              ["Call `ApplyOffer`: Main, FindPrice, ApplyOffer.", "MP3", "`FindPrice` has not finished: it is waiting for a value"],
              ["`ApplyOffer` returns: Main, FindPrice. `FindPrice` returns: Main.", "MP4", "Popped in the reverse order of the calls"]] },
          { v: "C", t: "A recursive call, frame by frame", m: 4,
            code: ["SUBROUTINE Slide(Height)", "  Drop ← Height DIV 4", "  IF Height < 20 THEN", "    RETURN Drop", "  ENDIF", "  RETURN Slide(Height - 2 * Drop) + Drop", "ENDSUBROUTINE"],
            q: "The main program calls `Slide(100)`. State the values of `Height` and `Drop` in each frame for `Slide` when the stack is at its deepest, and the value returned as each of these frames is popped.",
            steps: [["`Height` is 100, 50, 26 and 14, from the first frame pushed to the last.", "MP1", "Four calls, four frames"],
              ["`Drop` is 25, 12, 6 and 3 in the same order.", "MP2", "Each frame has its own `Drop`", stackFig([["Slide", "Height = 14, Drop = 3"], ["Slide", "Height = 26, Drop = 6"], ["Slide", "Height = 50, Drop = 12"], ["Slide", "Height = 100, Drop = 25"], ["Main program", ""]], "The deepest point of Slide(100).")],
              ["The first two frames popped return 3 and 3 + 6 = 9.", "MP3", "The base case is popped first"],
              ["The next two return 9 + 12 = 21 and 21 + 25 = 46.", "MP4", "`Drop` is still there when control comes back"]] },
          { v: "D", t: "Frames pushed, and frames at once", m: 3,
            code: ["SUBROUTINE Main()", "  Wall()", "  Tint()", "ENDSUBROUTINE", "", "SUBROUTINE Wall()", "  FOR c ← 1 TO 3", "    Tile(c)", "  ENDFOR", "ENDSUBROUTINE", "", "SUBROUTINE Tile(c)", "  Tint()", "  Tint()", "ENDSUBROUTINE"],
            q: "`Tint` calls no other subroutine. Including the frame for `Main`, state the total number of frames that are pushed while the program runs and the greatest number that are on the stack at one time. Explain why the two numbers are different.",
            steps: [["12 frames are pushed: `Main` 1, `Wall` 1, `Tile` 3, `Tint` 7.", "MP1", "Tint: 2 for each of 3 tiles, and 1 from Main"],
              ["The greatest number at one time is 4: `Main`, `Wall`, `Tile`, `Tint`.", "MP2", "The longest chain of calls"],
              ["Each frame is popped when its subroutine returns, so the memory is used again by the next call.", "MP3", "Repeated calls in a loop do not make the stack deeper"]] }
        ] },
      { id: "cs.frame-contents", title: "Say what this call's stack frame holds and what it is for", match: "components of a stack frame|contents of a stack frame",
        rules: ["A frame holds the return address, the parameters and the local variables of one call (and saved register values).",
          "Given a subroutine? Go to its heading for the parameters and to its body for the local variables, and NAME them.",
          "Return address: the address of the instruction to be executed next in the CALLER when the subroutine ends.",
          "Not in the frame: the subroutine's code, global variables, and the caller's own variables.",
          "On a return: the frame is popped, and execution continues at the return address that was in it."],
        traps: [{ sitting: "2022-06", q: "Q08.2", text: "Asked about the frame of one subroutine in the Skeleton Program, the general list was not enough. Name the parameters and the local variables of THAT subroutine." },
          { text: "\"The return address is where the subroutine is stored.\" It is an address in the calling routine: where to carry on afterwards." }],
        variations: [
          { v: "A", t: "This subroutine's frame", m: 3,
            code: ["static int CountInRange(int[] data, int low, int high)", "{", "    int count = 0;", "    for (int i = 0; i < data.Length; i++)", "    {", "        if (data[i] >= low && data[i] <= high) count++;", "    }", "    return count;", "}"],
            q: "This C# function is called by the statement `int warm = CountInRange(temps, 10, 30);` in `Main`. State what is stored in the stack frame for this call.",
            steps: [["The parameters `data` (a reference to the array), `low` (10) and `high` (30).", "MP1", "Named from the heading"],
              ["The local variables `count` and `i`.", "MP2", "Named from the body"],
              ["The return address: where to continue in `Main`, so that the returned value can be stored in `warm`.", "MP3", "A. register values. R. `warm` or `temps`: they belong to `Main`"]] },
          { v: "B", t: "What belongs in the frame?", m: 4,
            code: ["Rate ← 1.15             # global", "", "SUBROUTINE Quote(Hours)", "  Cost ← Hours * 30", "  RETURN Cost * Rate", "ENDSUBROUTINE", "", "Job ← 6", "OUTPUT Quote(Job)"],
            q: "For each of `Rate`, `Hours`, `Cost` and the statements of `Quote`, state whether it is stored in the stack frame created by the call `Quote(Job)`, and give the reason.",
            steps: [["`Rate`: no. It is a global variable, which exists for the whole run and belongs to no call.", "MP1", ""],
              ["`Hours`: yes. It is a parameter (it holds 6, the value of `Job`).", "MP2", ""],
              ["`Cost`: yes. It is a local variable of `Quote`.", "MP3", ""],
              ["The statements: no. The code is stored once, elsewhere in memory; the frame holds the data of one call.", "MP4", ""]] },
          { v: "C", t: "One subroutine, two return addresses", m: 3,
            code: ["1  SUBROUTINE Log(Text)", "2    OUTPUT \"> \" + Text", "3  ENDSUBROUTINE", "4", "5  Log(\"start\")", "6  x ← 5 * 5", "7  Log(\"square done\")", "8  OUTPUT x"],
            q: "Explain why the address to return to must be stored each time `Log` is called, rather than being fixed as part of the subroutine. Refer to line numbers.",
            steps: [["`Log` is called from two places, so control must go back to a different place each time.", "MP1", ""],
              ["After the call on line 5, execution continues at line 6.", "MP2", ""],
              ["After the call on line 7, execution continues at line 8, so each call's frame holds its own return address.", "MP3", ""]] },
          { v: "D", t: "Describe a call and a return", m: 4,
            q: "While a subroutine `DrawMap` is running, it calls the subroutine `DrawRiver(Width)`, which has one local variable, `Bend`. Describe how the call stack is used when `DrawRiver` is called and when it ends.",
            steps: [["A stack frame for `DrawRiver` is pushed onto the call stack, on top of the frame for `DrawMap`.", "MP1", "The caller's frame stays where it is"],
              ["It holds the return address (the next instruction in `DrawMap`), the parameter `Width` and the local variable `Bend`.", "MP2", "Named for this subroutine"],
              ["When `DrawRiver` ends, its frame is popped, so `Width` and `Bend` no longer exist.", "MP3", ""],
              ["Execution continues at the return address, and the frame for `DrawMap` is at the top again, with its variables unchanged.", "MP4", ""]] }
        ] }
    ],
    practice: [
      [1, 1, "State what happens to the call stack when a subroutine ends.", ["Its stack frame is popped / removed from the top of the stack (1)"], { arch: "cs.frame-contents" }],
      [1, 1, "State what is meant by the return address in a stack frame.", ["The address of the instruction at which execution will continue in the calling routine when the subroutine ends (1)"], { arch: "cs.frame-contents" }],
      [2, 3, "State the contents of the stack frame for the call `Swatch(4, \"red\")`.", ["The return address (the instruction in the calling routine after the call) (1)", "The parameters `Rows` (4) and `Colour` (\"red\") (1)", "The local variables `r` and `Line` (1)"], { arch: "cs.frame-contents", code: ["SUBROUTINE Swatch(Rows, Colour)", "  FOR r ← 1 TO Rows", "    Line ← Colour + INT_TO_STRING(r)", "    OUTPUT Line", "  ENDFOR", "ENDSUBROUTINE"] }],
      [2, 3, "The figure shows the call stack at one moment while a program is running. State which subroutine is being executed, which subroutine called it, and where execution will continue when the running subroutine ends.", ["`CheckSum` (1)", "`ReadPacket` (1)", "In `ReadPacket`, at the return address held in the frame for `CheckSum` (1)"], { arch: "cs.call-stack", fig: stackFig([["CheckSum", ""], ["ReadPacket", ""], ["Receive", ""], ["Main", ""]], "The call stack of a messaging program.") }],
      [2, 2, "A subroutine is called 1,000 times by a loop in the main program, and the stack never holds more than two frames. A recursive subroutine that is called 1,000 times, each call made by the one before it, needs 1,001. Explain the difference.", ["In the loop, each call returns and its frame is popped before the next call is made (1)", "In the recursion, no call has finished when the next one is made, so every frame stays on the stack (1)"], { arch: "cs.call-stack" }],
      [2, 2, "When a parameter is passed by reference, its entry in the stack frame does not hold a copy of the argument's value. State what it holds instead, and explain why a change to the parameter is still there after the frame has been popped.", ["The address of the caller's variable (1)", "The change was made to the caller's variable, which is not part of the frame that is popped (1)"], { arch: "cs.frame-contents" }],
      [3, 4, "The main program calls `Boxes(20, 3)`. State the values of `Items` and `Size` in each frame for `Boxes` when the stack is at its deepest, starting with the first frame pushed. State the value returned as each frame is popped.", ["20, 3 and then 17, 5 (1)", "12, 7 and then 5, 9 (1)", "The last frame pushed is popped first and returns 1 (1)", "The other three return 2, 3 and 4, in that order (1)"], { arch: "cs.call-stack", code: ["SUBROUTINE Boxes(Items, Size)", "  IF Items ≤ Size THEN", "    RETURN 1", "  ENDIF", "  RETURN Boxes(Items - Size, Size + 2) + 1", "ENDSUBROUTINE"] }],
      [3, 3, "The designers of a very simple processor keep each subroutine's return address in one fixed memory location that belongs to that subroutine, instead of on a stack. Explain why this works when `A` calls `B`, but fails when a subroutine calls itself.", ["`A` and `B` have different locations, so both return addresses are kept (1)", "When a subroutine calls itself, the second call writes its return address over the first one in the same location (1)", "The address needed to return to the original caller is lost; a stack keeps one for each call and gives them back in reverse order (1)"], { arch: "cs.frame-contents" }]
    ]
  };

  /* ================= 4.1.2.1 Programming paradigms ================= */
  var DIM_CODE = ["static int Brighten(int level, int by)", "{", "    level = level + by;", "    if (level > 100) level = 100;", "    return level;", "}", "", "static int Dim(int level, int by)", "{", "    level = level - by;", "    if (level < 0) level = 0;", "    return level;", "}", "", "int stage = 60;", "int hall = 60;", "stage = Brighten(stage, 50);", "hall = Dim(hall, 45);", "hall = hall - 30;"];
  L["4.1.2.1"] = {
    archetypes: [
      { id: "cs.paradigm-compare", title: "Compare the procedural and object-oriented paradigms, or choose one", match: "paradigm",
        rules: ["A paradigm is a style or approach to programming, not a language. C# can be used for both of these.",
          "Procedural: the program is a sequence of instructions grouped into subroutines. The data are held separately and passed to the subroutines.",
          "Object-oriented: the program is a set of objects. Each object holds its data (attributes) together with the subroutines (methods) that use them.",
          "Contrast the same thing on both sides: where the data are, how the program is broken up, how code is reused.",
          "Choosing one? Name a feature of the paradigm AND the part of the scenario that needs it."],
        traps: [{ text: "\"Object-oriented programs do not use sequence, selection and iteration.\" They do, inside every method. The paradigm changes how code and data are grouped." },
          { text: "\"Object-oriented programming is better because it is more modern.\" Name a feature, such as inheritance or private attributes, and say what it gives this program." }],
        variations: [
          { v: "A", t: "Compare the two for one system", m: 4,
            q: "A vet's surgery needs a program that stores details of animals and their owners and works out bills. Compare how the program would be organised if it were written using the procedural paradigm with how it would be organised using the object-oriented paradigm.",
            steps: [["Procedural: the task is broken down into subroutines, such as `FindOwner`, `AddVisit` and `PrintBill`, that are called in order.", "MP1", "Organised around what the program DOES"],
              ["The data about animals and owners are held separately, for example in arrays of records, and passed to the subroutines as parameters.", "MP2", "Data separate from code"],
              ["Object-oriented: the program is organised around classes such as `Animal` and `Owner`, and an object is created for each animal and owner.", "MP3", "Organised around the THINGS in the problem"],
              ["Each object holds its own data together with the methods that use them, for example an `Animal` with a method `AddVisit`.", "MP4", "Data and code together. A. the attributes are private"]] },
          { v: "B", t: "Choose a paradigm and justify it", m: 4,
            q: "For each program, state which of the two paradigms is more suitable and justify your choice.\n\n(i) A short program that is run once, to read a text file of temperatures in °F and write them to another file in °C.\n(ii) A strategy game with 30 kinds of unit. All of them can move and be damaged, but each kind attacks in its own way.",
            steps: [["(i) Procedural …", "MP1", ""],
              ["… because it is one short sequence of steps on simple data; classes would add code without any benefit.", "MP2", "The scenario's word is \"short\""],
              ["(ii) Object-oriented …", "MP3", ""],
              ["… because the shared behaviour can be written once in a base class `Unit` and inherited, and each kind can override the attack method.", "MP4", "Inheritance and polymorphism, tied to this game"]] },
          { v: "C", t: "Match the characteristics", m: 3,
            q: "State whether each characteristic describes the procedural paradigm, the object-oriented paradigm or both: (i) attributes can be declared as private; (ii) the program contains selection and iteration; (iii) the design is usually shown as a hierarchy chart; (iv) a new kind of item can be made by inheriting from an existing one; (v) code is written in subroutines that can have parameters; (vi) the data are normally kept apart from the subroutines that process them.",
            steps: [["(i) and (iv): object-oriented.", "MP1", "Encapsulation; inheritance"],
              ["(iii) and (vi): procedural.", "MP2", "Top-down design; separate data"],
              ["(ii) and (v): both.", "MP3", "A method is a subroutine too"]] },
          { v: "D", t: "What happens when the data change?", m: 3,
            q: "A program stores a concert hall's seats in a two-dimensional array, and 14 procedures use the array directly. The seats must now be stored in a dictionary. Explain what must be changed in this program, and why less would have to change if the array had been a private attribute of a class `Hall`.",
            steps: [["All 14 procedures must be rewritten, because each one contains code that depends on the array.", "MP1", "A change to the data spreads through the program"],
              ["With a class, only the methods of `Hall` could use the array directly, because it is private.", "MP2", "Encapsulation"],
              ["So only the code inside `Hall` changes. As long as its public methods keep the same interfaces, the rest of the program stays as it is.", "MP3", "NE. \"no code has to be changed\""]] }
        ] },
      { id: "cs.paradigm-code", title: "Recognise a paradigm in code, or rewrite code in the other one", match: "rewrite .* (class|object)",
        rules: ["Signs of object-oriented code: `class`, `new`, private attributes, a dot before a method call (`hall.Dim(45)`).",
          "Signs of procedural code: the data are in variables or arrays, are passed to subroutines, and come back as returned values.",
          "To turn procedures into a class: the variable they share becomes a private attribute, the starting value goes into the constructor, and each procedure becomes a public method.",
          "The shared variable then disappears from the parameter lists: the object already has it."],
        traps: [{ text: "Keeping the shared value as a parameter of every method, as well as making it an attribute. The method should use the object's own attribute." }],
        variations: [
          { v: "A", t: "Recognise the paradigm from its features", m: 3,
            code: DIM_CODE,
            q: "This program controls the lights in a theatre. State which paradigm it uses, giving a reason. State the final values of `stage` and `hall`, and explain what the value of `hall` shows about this design.",
            steps: [["Procedural: the light levels are held in variables outside the subroutines, and are passed as parameters and returned.", "MP1", "The reason is needed. A. there are no classes or objects"],
              ["`stage` is 100 and `hall` is −15.", "MP2", "60 + 50 is limited to 100; 60 − 45 = 15, then 15 − 30"],
              ["Any statement can change the variable without using `Dim`, so its check can be missed and the data can become invalid.", "MP3", "An attribute could be private"]] },
          { v: "B", t: "Rewrite procedures as a class", m: 5,
            code: DIM_CODE,
            q: "Write a C# class `Dimmer` to replace this program's two subroutines. A `Dimmer` object is created with a starting level, must never have a level outside the range 0 to 100 as a result of `Brighten` or `Dim`, and has a method that returns the level.",
            steps: [["`private int level;`", "MP1", "The shared data become a private attribute"],
              ["`public Dimmer(int start) { level = start; }`", "MP2", "The constructor sets the starting value"],
              ["`public void Brighten(int by) { level = level + by; if (level > 100) level = 100; }`", "MP3", "Only `by` is a parameter: the method uses the object's own `level`"],
              ["`public void Dim(int by) { level = level - by; if (level < 0) level = 0; }`", "MP4", "The same, with a limit of 0"],
              ["`public int GetLevel() { return level; }`, with all of these inside `class Dimmer { … }`", "MP5", "The statement that made `hall` negative can no longer be written"]] },
          { v: "C", t: "The same step in two styles", m: 2,
            code: ["Program 1:", "    lengths = AddLengths(lengths, 12);", "", "Program 2:", "    log.AddLengths(12);"],
            q: "Both statements add 12 lengths to a swimmer's record. Explain, for each program, where the number of lengths is stored and how the subroutine gets it.",
            steps: [["Program 1 (procedural): in the variable `lengths` in the calling code. It is passed to `AddLengths` as a parameter, and the new value is returned and stored.", "MP1", ""],
              ["Program 2 (object-oriented): inside the object `log`, as an attribute. The method changes the attribute of the object it is called on, so only the 12 is passed.", "MP2", ""]] }
        ] }
    ],
    practice: [
      [1, 1, "State what is meant by a programming paradigm.", ["A style of / approach to programming: a way of organising a program (1)"], { arch: "cs.paradigm-compare" }],
      [1, 1, "In the object-oriented paradigm, state the two kinds of thing that are combined in an object.", ["Its data (attributes) and the subroutines that use them (methods) (1)"], { arch: "cs.paradigm-compare" }],
      [1, 2, "Give two features of this program that show it uses the object-oriented paradigm.", ["One feature, for example: it defines a class // it creates an object with `new` // it has a private attribute // data and the methods that use them are kept together // it has a constructor (1)", "A second, different feature from the list (1)"], { arch: "cs.paradigm-code", code: ["class Parcel", "{", "    private double kg;", "    public Parcel(double weight) { kg = weight; }", "    public double Price() { return 2.5 + kg * 1.2; }", "}", "", "Parcel p = new Parcel(3.5);", "Console.WriteLine(p.Price());"] }],
      [2, 2, "A student says, \"My C# program must be object-oriented, because C# is an object-oriented language.\" Explain why the student may be wrong.", ["A paradigm is how the program is organised, and C# supports more than one (1)", "The program could consist only of static subroutines that pass data to each other as parameters, which is procedural (1)"], { arch: "cs.paradigm-compare" }],
      [2, 2, "State which paradigm is more suitable for a drawing program in which hundreds of shapes on the screen each have a position, a colour and a way of drawing themselves. Justify your answer.", ["Object-oriented (1)", "Each shape can be an object that holds its own data and has its own draw method // common data and methods can be inherited from a base class (1)"], { arch: "cs.paradigm-compare" }],
      [2, 3, "A large company has written its payroll program using the procedural paradigm, with the staff records in global arrays. Explain three problems that the object-oriented paradigm could help with.", ["Any subroutine can change the records; private attributes can only be changed through methods that check the new value (1)", "A change to the structure of the records affects every subroutine that uses them; with a class, only its own methods change (1)", "Code for similar kinds of staff is repeated; common data and methods can be inherited from a base class (1)"], { arch: "cs.paradigm-compare" }],
      [3, 5, "A procedural program keeps the number of litres in a water tank in a variable, `litres`, and its size in another, `capacity`. A function `Add(litres, capacity, n)` adds n litres if there is room. Write a C# class `WaterTank` to replace them. A new tank is empty, and its size is given when it is created. The method `Add` must return whether the water was added.", ["`litres` and `capacity` are private integer attributes (1)", "A public constructor takes the size, stores it in `capacity`, and sets `litres` to 0 (1)", "`public bool Add(int n)`, with only n as a parameter (1)", "Returns false and leaves `litres` the same if `litres + n > capacity` (1)", "Otherwise adds n to `litres` and returns true (1)"], { arch: "cs.paradigm-code" }],
      [3, 3, "\"The object-oriented paradigm still depends on ideas from the procedural paradigm.\" Explain this statement by giving one idea that the two paradigms share. Then give two ideas that only the object-oriented paradigm adds.", ["Shared: methods are subroutines, built from sequence, selection and iteration, with parameters and local variables (1)", "Added: data and methods are encapsulated in objects, so attributes can be private (1)", "Added: a class can inherit from another and override its methods (inheritance / polymorphism) (1)"], { arch: "cs.paradigm-compare" }]
    ]
  };

  /* ================= 4.1.2.2 Procedural-oriented programming ================= */
  var TOUR_CHART = chartFig(610, 262, [
    ["Main", 330, 24], ["a", 140, 94, "(a)"], ["PlayTour", 380, 94], ["SayGoodbye", 540, 94],
    ["AskMinutes", 80, 166], ["b", 200, 166, "(b)"], ["ShowMap", 320, 166], ["c", 440, 166, "(c)"], ["d", 440, 238, "(d)"]
  ], [["Main", "a"], ["Main", "PlayTour"], ["Main", "SayGoodbye"], ["a", "AskMinutes"], ["a", "b"], ["PlayTour", "ShowMap"], ["PlayTour", "c"], ["c", "d"]], "The incomplete hierarchy chart for the audio tour.");
  var LOCKER_CHART = chartFig(580, 262, [
    ["OpenLocker", 300, 24], ["CheckCode", 130, 94], ["UnlockDoor", 340, 94], ["SendText", 500, 94],
    ["ReadKeypad", 70, 166], ["FindParcel", 190, 166], ["DriveMotor", 340, 166], ["W1", 190, 238, "WriteLog"], ["W2", 340, 238, "WriteLog"]
  ], [["OpenLocker", "CheckCode"], ["OpenLocker", "UnlockDoor"], ["OpenLocker", "SendText"], ["CheckCode", "ReadKeypad"], ["CheckCode", "FindParcel"], ["UnlockDoor", "DriveMotor"], ["FindParcel", "W1"], ["DriveMotor", "W2"]], "The hierarchy chart for the parcel locker.");
  var RACE_CHART = chartFig(620, 190, [
    ["RunRace", 310, 24], ["Register", 70, 94], ["TimeRunners", 240, 94], ["Publish", 480, 94],
    ["ReadChip", 180, 166], ["S1", 300, 166, "SortTimes"], ["S2", 420, 166, "SortTimes"], ["MakeTable", 540, 166]
  ], [["RunRace", "Register"], ["RunRace", "TimeRunners"], ["RunRace", "Publish"], ["TimeRunners", "ReadChip"], ["TimeRunners", "S1"], ["Publish", "S2"], ["Publish", "MakeTable"]], "The hierarchy chart for a race-timing program.");
  var LOAF_CHART = chartFig(640, 190, [
    ["BakeLoaf", 310, 24], ["MixDough", 110, 94], ["Prove", 340, 94], ["Bake", 560, 94],
    ["G1", 55, 166, "Weigh", 90], ["G2", 160, 166, "Weigh", 90], ["Knead", 270, 166, "Knead", 90], ["Height", 370, 166, "Height", 90], ["Wait", 470, 166, "Wait", 90], ["SetOven", 580, 166, "SetOven", 90]
  ], [["BakeLoaf", "MixDough"], ["BakeLoaf", "Prove"], ["BakeLoaf", "Bake"], ["MixDough", "G1"], ["MixDough", "G2"], ["Prove", "Knead"], ["Prove", "Height"], ["Prove", "Wait"], ["Bake", "SetOven"]], "The student's hierarchy chart.");
  var LIB_CHART = chartFig(520, 190, [
    ["ReturnBook", 260, 24], ["ScanBook", 90, 94], ["CheckDue", 260, 94], ["UpdateStock", 430, 94],
    ["DaysLate", 200, 166], ["AddFine", 330, 166]
  ], [["ReturnBook", "ScanBook"], ["ReturnBook", "CheckDue"], ["ReturnBook", "UpdateStock"], ["CheckDue", "DaysLate"], ["CheckDue", "AddFine"]], "A hierarchy chart for returning a library book.");
  var BOOTH_CHART = chartFig(600, 262, [
    ["StartSession", 300, 24], ["TakeCoins", 70, 94], ["TakePhotos", 270, 94], ["PrintStrip", 470, 94],
    ["Countdown", 200, 166], ["CapturePhoto", 320, 166], ["AddBorder", 430, 166, "AddBorder", 90], ["SendToPrinter", 540, 166], ["FireFlash", 320, 238]
  ], [["StartSession", "TakeCoins"], ["StartSession", "TakePhotos"], ["StartSession", "PrintStrip"], ["TakePhotos", "Countdown"], ["TakePhotos", "CapturePhoto"], ["PrintStrip", "AddBorder"], ["PrintStrip", "SendToPrinter"], ["CapturePhoto", "FireFlash"]], "The completed hierarchy chart.");
  L["4.1.2.2"] = {
    archetypes: [
      { id: "cs.structured-approach", title: "Explain the structured approach and its advantages", match: "structured (approach|programming)|top.down design",
        rules: ["The approach: decompose the problem top-down into sub-problems, each solved by its own subroutine, using only sequence, selection and iteration.",
          "Each subroutine does one task, has a clear interface (parameters in, returned value out) and uses local variables.",
          "Advantages: an overview of the program that is easier to understand; subroutines can be reused, shared among a team, tested independently and changed in one place.",
          "\"Explain\" needs the reason with each advantage, and three marks need three different ones.",
          "Criticising a program? Quote the fault you can see, then say what the structured approach would do instead."],
        traps: [{ text: "\"Structured means object-oriented.\" The structured approach organises a PROCEDURAL program into subroutines. Classes belong to a different paradigm." }],
        variations: [
          { v: "A", t: "Describe the approach for a given problem", m: 3,
            q: "A programmer is to write a program that plans a week of meals and prints a shopping list. Describe how the structured approach would be used to design and write it.",
            steps: [["The problem is broken down, top-down, into sub-problems such as choosing the meals, working out the ingredients and printing the list; each is broken down again until it is a single task.", "MP1", "Decomposition, with examples from THIS problem"],
              ["Each task is written as a subroutine with its own interface: data go in through parameters and results are returned.", "MP2", "A. it uses local variables rather than global ones"],
              ["The code inside each subroutine uses only sequence, selection and iteration.", "MP3", "A. a hierarchy chart shows how the subroutines are related"]] },
          { v: "B", t: "Explain advantages for one project", m: 3,
            q: "Four programmers are given ten weeks to write a program that runs a youth hostel. Explain three advantages of using the structured approach for this project.",
            steps: [["The subroutines can be shared out among the four programmers, who can work at the same time, so the program is finished sooner.", "MP1", "Uses the scenario: a team and a deadline"],
              ["Each subroutine can be tested independently, before the others are ready, so errors are found early and are easier to locate.", "MP2", ""],
              ["Subroutines that carry out a common task, such as checking a date, are written once and reused wherever they are needed.", "MP3", "A. easier to maintain: a change is confined to one subroutine. Three different ideas"]] },
          { v: "C", t: "Criticise an unstructured program", m: 4,
            q: "A program that controls a car wash is one main program of 900 lines. It uses 35 global variables, and jumps between parts of the code with GOTO statements. Identify two faults in this design. For each one, describe what the structured approach would do instead and why that is better.",
            steps: [["Fault: one block of 900 lines. // Fault: GOTO statements make it hard to follow the order of execution. // Fault: any part can change any of the 35 global variables.", "MP1", "One fault, taken from the program"],
              ["The matching improvement and why: split it into subroutines, each with one task, so that each can be understood and tested on its own. // Use only sequence, selection and iteration, so that each block has one entry and one exit. // Use local variables and parameters, so that a subroutine cannot change another's data.", "MP2", "It must match the fault given"],
              ["A second, different fault from the list.", "MP3", ""],
              ["The improvement that matches it, with its reason.", "MP4", "A general advantage that is not linked to the fault does not score"]] },
          { v: "D", t: "Refine a task step by step", m: 4,
            q: "The task \"mark a multiple-choice test and report the grade\" is to be developed by stepwise refinement. The test has 20 questions. The student's answers will be held in the array `Answer` and the right answers in the array `Correct`, both indexed from 0. Write a first level of three sub-tasks, then refine the sub-task that works out the score into pseudo-code.",
            steps: [["For example: 1. get the answers; 2. mark the answers; 3. report the grade.", "MP1", "Three identifiable tasks, in order"],
              ["`Score ← 0`, then a loop over the 20 questions, `FOR i ← 0 TO 19` … `ENDFOR`", "MP2", "More detail for one sub-task only"],
              ["`IF Answer[i] = Correct[i] THEN`", "MP3", "Inside the loop"],
              ["`Score ← Score + 1`, inside the selection.", "MP4", "Detailed enough to code: stop refining"]] }
        ] },
      { id: "cs.hierarchy-chart", title: "Draw, complete or read a hierarchy chart", match: "hierarchy chart|structure chart",
        rules: ["A box is a subroutine. A line joins a subroutine to one that it calls, which is drawn below it.",
          "Completing a chart from code: find the subroutine named in the box ABOVE, and list the user-defined subroutines that are called in its body.",
          "One box for each different subroutine that is called, however many times the call is repeated.",
          "Called by two different subroutines? Show it below each of them.",
          "The chart does not show selection, iteration or the values of data. It is normally drawn at the design stage."],
        traps: [{ text: "Adding boxes for built-in subroutines such as `Console.WriteLine`, or for statements such as a loop. Only the program's own subroutines have a box." },
          { text: "Putting a subroutine below the one that was called just before it. The line means \"calls\", not \"comes next\"." }],
        variations: [
          { v: "A", t: "Complete a chart from code", m: 4,
            fig: TOUR_CHART,
            code: ["static void Main()", "{", "    string[] route = ChooseRoute();", "    PlayTour(route);", "    SayGoodbye();", "}", "", "static string[] ChooseRoute()", "{", "    int minutes = AskMinutes();", "    return BuildRoute(minutes);", "}", "", "static void PlayTour(string[] route)", "{", "    foreach (string room in route)", "    {", "        ShowMap(room);", "        PlayClip(room);", "    }", "}", "", "static void PlayClip(string room)", "{", "    SetVolume(6);", "    Console.WriteLine(\"Playing \" + room);", "}"],
            q: "The figure is an incomplete hierarchy chart for this part of a museum's audio-tour program. The other subroutines call no user-defined subroutines. State what should be written in boxes (a), (b), (c) and (d).",
            steps: [["(a) `ChooseRoute`", "MP1", "The first call in `Main`"],
              ["(b) `BuildRoute`", "MP2", "Called in the body of `ChooseRoute`, with `AskMinutes`"],
              ["(c) `PlayClip`", "MP3", "Called by `PlayTour`, with `ShowMap`"],
              ["(d) `SetVolume`", "MP4", "R. Console.WriteLine: it is a built-in subroutine"]] },
          { v: "B", t: "Draw a chart from a description", m: 4,
            q: "In a parcel-locker program, `OpenLocker` calls `CheckCode`, `UnlockDoor` and `SendText`. `CheckCode` calls `ReadKeypad` and `FindParcel`. `UnlockDoor` calls `DriveMotor`. Both `FindParcel` and `DriveMotor` call `WriteLog`. Draw a hierarchy chart for the program.",
            steps: [["`OpenLocker` is in a box at the top.", "MP1", "The one subroutine that no other calls"],
              ["`CheckCode`, `UnlockDoor` and `SendText` are on the next level, each joined to `OpenLocker`.", "MP2", ""],
              ["`ReadKeypad` and `FindParcel` are below `CheckCode`, and `DriveMotor` is below `UnlockDoor`.", "MP3", ""],
              ["`WriteLog` is joined to both `FindParcel` and `DriveMotor`.", "MP4", "A. one box with two lines, if it is clear that both call it", LOCKER_CHART]] },
          { v: "C", t: "Read a chart, and know its limits", m: 4,
            fig: RACE_CHART,
            q: "The figure shows the hierarchy chart for a program that times a race. State (i) the number of different subroutines in the program, (ii) the identifier of the subroutine that is called by two others, and (iii) the subroutines that `Publish` calls. (iv) Explain whether the chart shows that `ReadChip` is called once for each runner.",
            steps: [["(i) 7", "MP1", "Eight boxes, but `SortTimes` has two of them"],
              ["(ii) `SortTimes`", "MP2", "It is reused"],
              ["(iii) `SortTimes` and `MakeTable`", "MP3", ""],
              ["(iv) No. It shows only that `TimeRunners` calls `ReadChip`; a hierarchy chart does not show iteration.", "MP4", "The reason is needed"]] },
          { v: "D", t: "Check a chart against the code", m: 3,
            fig: LOAF_CHART,
            code: ["SUBROUTINE BakeLoaf()", "  MixDough()", "  Prove()", "  Bake()", "ENDSUBROUTINE", "", "SUBROUTINE MixDough()", "  Weigh(\"flour\")", "  Weigh(\"water\")", "  Knead()", "ENDSUBROUTINE", "", "SUBROUTINE Prove()", "  WHILE Height() < 12", "    Wait(5)", "  ENDWHILE", "ENDSUBROUTINE", "", "SUBROUTINE Bake()", "  SetOven(220)", "  Wait(35)", "ENDSUBROUTINE"],
            q: "A student has drawn the hierarchy chart in the figure for this breadmaker program. Describe three mistakes in the chart.",
            steps: [["`Weigh` has two boxes below `MixDough`. It should have one, although it is called twice.", "MP1", "A box is a subroutine, not a call"],
              ["`Knead` is below `Prove`. It should be below `MixDough`, which calls it.", "MP2", ""],
              ["`Wait` is missing below `Bake`. `Bake` calls it, as well as `Prove`.", "MP3", "Show it below each of its callers"]] }
        ] }
    ],
    practice: [
      [1, 1, "In a hierarchy chart, a line joins box `P` to box `Q`, which is below it. State what this shows.", ["Subroutine `P` calls subroutine `Q` (1)"], { arch: "cs.hierarchy-chart" }],
      [1, 1, "State the three control structures from which a structured program is built.", ["Sequence, selection and iteration (1)"], { arch: "cs.structured-approach" }],
      [2, 3, "The figure shows the hierarchy chart for part of a library's program. State the number of subroutines that `ReturnBook` calls directly, the identifier of the subroutine that calls `AddFine`, and one thing about when `AddFine` is called that the chart cannot show.", ["3 (1)", "`CheckDue` (1)", "That it is called only if the book is late / a hierarchy chart does not show selection (1)"], { arch: "cs.hierarchy-chart", fig: LIB_CHART }],
      [2, 2, "Give two things about how a program works that a flowchart can show but a hierarchy chart does not.", ["One of: selection (the conditions that decide which steps are carried out) // iteration (which steps are repeated) // the order in which the steps are carried out // the inputs and outputs (1)", "A second, different one from the list (1)"], { arch: "cs.hierarchy-chart" }],
      [2, 2, "A programmer has used the structured approach for a program that sells theatre tickets. The rule for a student discount changes a year later. Explain how the structured approach makes this change easier.", ["The discount is worked out in one subroutine, so only that code has to be found and changed (1)", "As long as its interface stays the same, the other subroutines are not affected, and the changed subroutine can be tested on its own (1)"], { arch: "cs.structured-approach" }],
      [2, 4, "In a photo booth's program, `StartSession` calls `TakeCoins`, `TakePhotos` and `PrintStrip`. `TakePhotos` calls `Countdown` and `CapturePhoto`. `CapturePhoto` calls `FireFlash`. `PrintStrip` calls `AddBorder` and `SendToPrinter`. Draw the hierarchy chart.", ["`StartSession` at the top, joined to `TakeCoins`, `TakePhotos` and `PrintStrip` on the next level (1)", "`Countdown` and `CapturePhoto` below `TakePhotos` (1)", "`AddBorder` and `SendToPrinter` below `PrintStrip` (1)", "`FireFlash` below `CapturePhoto` (1)"], { arch: "cs.hierarchy-chart", msFig: BOOTH_CHART }],
      [3, 4, "A hierarchy chart has `RunPoll` at the top, with `ReadVotes`, `CountVotes` and `ShowResult` below it. `ReadVotes` returns an array of names. `CountVotes` takes the array and one candidate's name and returns that candidate's number of votes. `ShowResult` takes the two totals and displays the result. The candidates are \"Amir\" and \"Bo\". Write the subroutine `RunPoll` in pseudo-code.", ["`Votes ← ReadVotes()`: the returned array is stored (1)", "`CountVotes` is called with the array and \"Amir\", and the result is stored (1)", "`CountVotes` is called again with \"Bo\", and the result is stored in a different variable (1)", "`ShowResult` is called with the two totals, all inside `SUBROUTINE RunPoll()` … `ENDSUBROUTINE` (1)"], { arch: "cs.hierarchy-chart" }],
      [3, 4, "\"Splitting a program into subroutines is enough to make it structured.\" Explain two further things that a structured program needs, giving a reason for each.", ["Clear interfaces: data are passed as parameters and results are returned, with local variables rather than global ones (1)", "so each subroutine is self-contained, and can be tested and reused independently (1)", "Only sequence, selection and iteration inside each subroutine, with no jumps (GOTO) // the problem is broken down top-down, until each subroutine carries out one task (1)", "so each block has one entry and one exit, and the order of execution is easy to follow // so each subroutine is simple to understand, write and test (1)"], { arch: "cs.structured-approach" }]
    ]
  };
})();

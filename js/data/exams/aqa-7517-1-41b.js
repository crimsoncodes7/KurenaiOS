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
            q: "For the program below, state the identifier of (i) a user-defined procedure, (ii) a user-defined function and (iii) a built-in subroutine. (iv) State the value output by the last line.",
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
              ["`double total = hours * rate;`\n`if (total > cap) total = cap;`", "MP2", "The shared body, with a local variable"],
              ["`return total;`", "MP3", "R. outputting it inside the function: the three labels are different"],
              ["`Console.WriteLine($\"Day: {Charge(3, 2.40, 12):F2}\");` and the same with `Charge(5, 0.80, 3)` and `Charge(4, 4.50, 15)`.", "MP4", "All three replaced. The output is still 7.20, 3.00 and 15.00"]] },
          { v: "B", t: "Find the parameters", m: 3,
            code: ["FOR i ← 1 TO 12", "  OUTPUT \"=\"", "ENDFOR", "OUTPUT Title", "FOR i ← 1 TO 30", "  OUTPUT \"-\"", "ENDFOR"],
            q: "The two loops in this program are to be replaced by one procedure, `DrawLine`. State the two parameters it needs, write the procedure in pseudo-code, and write the three statements that replace the program.",
            steps: [["The number of characters and the character to output, for example `Length` and `Symbol`.", "MP1", "The two things that differ between the loops"],
              ["`SUBROUTINE DrawLine(Length, Symbol)`\n`  FOR i ← 1 TO Length`\n`    OUTPUT Symbol`\n`  ENDFOR`\n`ENDSUBROUTINE`", "MP2", "Both parameters are used in the body"],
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
      [2, 2, "Five programmers are writing a hospital's rota system together. Explain two ways in which dividing the program into subroutines helps them.", ["Different programmers can write and test different subroutines at the same time (1)", "To use a subroutine that someone else wrote, a programmer needs only its interface (name, parameters, return value), not its code (1)"], { arch: "cs.subroutines" }],
      [2, 2, "A student says, \"Using subroutines always makes a program shorter.\" Explain why this is not always true, and give one reason for using a subroutine that is called only once.", ["It is shorter only if the subroutine is called more than once; the heading and the call add lines (1)", "The program is easier to read because the task has a name / the task can be tested on its own (1)"], { arch: "cs.subroutines" }],
      [2, 3, "The lines that check whether a membership number is valid are written out in nine places in a leisure centre's program. The rule for a valid number is about to change. Explain why this is a problem, and describe how the program should be rewritten.", ["All nine copies must be found and changed; if one is missed, the program is inconsistent (1)", "Write the check once, as a function that takes the membership number as a parameter and returns True or False (1)", "Replace each of the nine copies with a call to it, so that the new rule needs only one change (1)"], { arch: "cs.subroutine-refactor" }],
      [3, 3, "State the output of this program, one value on each line in the order they appear.", ["3 first (1)", "then 1, then 2: the inner `Twice(1)` must finish before the outer call can start (1)", "then 10, output by the main program (6 + 4) (1)"], { arch: "cs.subroutine-flow", code: ["SUBROUTINE Twice(n)", "  OUTPUT n", "  RETURN n * 2", "ENDSUBROUTINE", "", "Answer ← Twice(3) + Twice(Twice(1))", "OUTPUT Answer"] }],
      [3, 4, "A quiz program contains the two fragments below. Write a C# procedure that can replace both of them, and write the two calls.", ["Heading with parameters for the player's name and for the array of scores, e.g. `static void ShowTotal(string player, int[] scores)` (1)", "A local total, set to 0, and a loop that adds every element of the parameter `scores` (1)", "Outputs the player's name and the total after the loop, using the parameters (1)", "`ShowTotal(\"Mina\", mina);` and `ShowTotal(\"Joel\", joel);` (1)"], { arch: "cs.subroutine-refactor", code: ["int total1 = 0;", "foreach (int s in mina) total1 += s;", "Console.WriteLine(\"Mina: \" + total1);", "", "int total2 = 0;", "foreach (int s in joel) total2 += s;", "Console.WriteLine(\"Joel: \" + total2);"] }]
    ]
  };
})();

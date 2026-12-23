/* Kurenai OS — js/data/exams/aqa-7517-1-42.js
   AQA 7517 Paper 1, the full Companion (roadmap 5.8; invariant 130):
   4.2.1, 4.2.6.1, 4.2.7.1, 4.2.8.1, 4.3.3.1 and 4.3.6.1 (data structures, hash tables, dictionaries, vectors, RPN, Dijkstra).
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

  /* a completed table (trace, queue, stack) drawn as a step's figure:
     header row, then one row a line; ws are the column widths in pixels */
  function T(cols, rows, ws, cap) {
    var it = [], H = 24, y = 4, w = ws.reduce(function (s, x) { return s + x; }, 0);
    [cols].concat(rows).forEach(function (r, i) {
      var x = 4;
      r.forEach(function (c, j) {
        it.push({ poly: [[x, y], [x + ws[j], y], [x + ws[j], y + H], [x, y + H]], c: "muted", w: 1, fill: i ? "muted" : "accent", alpha: i ? 0.02 : 0.12 });
        if (c !== "") it.push({ text: [x + ws[j] / 2, y + H / 2], t: String(c), size: 11, c: "text", pos: "c", b: !i });
        x += ws[j];
      });
      y += H;
    });
    return { w: w + 8, h: y + 4, items: it, cap: cap };
  }
  /* an array or hash table as a strip of cells with its indices under it */
  function strip(vals, cw, cap, hot) {
    var it = [];
    vals.forEach(function (v, i) {
      var x = 4 + i * cw, on = hot && hot.indexOf(i) !== -1;
      it.push({ poly: [[x, 4], [x + cw, 4], [x + cw, 34], [x, 34]], c: on ? "accent2" : "accent", w: 1.4, fill: on ? "accent2" : "accent", alpha: v === "" ? 0.02 : 0.14 });
      if (v !== "") it.push({ text: [x + cw / 2, 19], t: String(v), size: 11.5, c: "text", pos: "c", b: true });
      it.push({ text: [x + cw / 2, 46], t: String(i), size: 10.5, c: "muted", pos: "c" });
    });
    return { w: vals.length * cw + 8, h: 58, items: it, cap: cap };
  }

  /* ================= 4.2.1.1 Data structures ================= */
  L["4.2.1.1"] = {
    archetypes: [
      { id: "cs.static-dynamic",
        rules: ["Pair every point: what is true of the STATIC structure, then what is true of the DYNAMIC one. Half a pair is not a difference.",
          "Size: static is fixed at compile time / before the program runs; dynamic grows and shrinks at run time.",
          "Memory: static can waste space when few items are stored; dynamic takes only what the data needs, but needs extra MEMORY for pointers to the next item.",
          "Access: static data sits in consecutive locations, so any item is reached from its index; a dynamic structure may have to follow pointers from the start.",
          "Asked which suits a program? Say what is known about the number of items, then draw the consequence."],
        traps: [{ sitting: "2022-06", q: "Q02.2", text: "Few candidates gave three differences: most stopped at the fixed size. Go on to when the memory is allocated (compile time or run time), wasted space against the memory pointers need, and the use of the heap." },
          { text: "\"Dynamic structures use pointers\" is not enough. The mark is for the cost: extra memory is needed to store the pointers." }],
        variations: [
          { v: "A", t: "Why dynamic suits this program", m: 3,
            ctx: "A wildlife camera's program keeps a record for each photograph taken since the camera was last emptied. Some weeks there are none; in others there are several thousand.",
            q: "Explain why a dynamic data structure is more suitable than a static data structure for holding the records.",
            steps: [["The number of photographs is not known in advance, and a dynamic structure can grow (and shrink) while the program runs.", "MP1", "The feature of the DATA, matched to the feature of the structure"],
              ["A static structure would have to be declared large enough for the busiest week, so in a quiet week most of its memory would be wasted; a dynamic one takes only the memory the records need.", "MP2", "Wasted memory, in this context"],
              ["If more photographs were taken than the size chosen, the static structure would be full and records would be lost (or the program would have to be changed).", "MP3", "The other risk of a fixed size"]] },
          { v: "B", t: "Why static suits this program", m: 3,
            ctx: "A greenhouse controller stores the temperature at the start of each hour of one day, then writes the day to a file and reuses the same memory for the next day.",
            q: "Explain why a static data structure, such as an array, is a suitable choice for holding one day's temperatures.",
            steps: [["There are always exactly 24 readings, so the size is known before the program runs and no memory is wasted.", "MP1", "Fixed size is a strength when the number is known"],
              ["No additional memory is needed for pointers, as it would be in a dynamic structure.", "MP2", "The memory cost it avoids"],
              ["The readings are in consecutive memory locations, so the reading for any hour is accessed directly from its index, without following pointers.", "MP3", "Direct access"]] },
          { v: "C", t: "Compare the memory used", m: 3,
            try: [{ "grid": { "cols": ["Items stored", "Array (bytes)", "Linked list (bytes)", "Which uses less?"], "rows": [["50", "2000", "600", "list"], ["150", "2000", "1800", "list"], ["200", "2000", "2400", "array"], ["500", "2000", "6000", "array"]], "given": [[0, 0], [1, 0], [2, 0], [3, 0]], "cap": "The same array of 500 four-byte integers, and the same 12-byte nodes." } }],
            ctx: "A program can hold integers of 4 bytes each in a static array of 500 elements, or in a linked list in which each node holds one integer and one pointer of 8 bytes.",
            q: "120 integers are to be stored. Calculate the number of bytes used by each structure, and the smallest number of integers for which the linked list would use more memory than the array.",
            steps: [["Array: $500 \\times 4 = 2000$ bytes, however many elements are in use.", "MP1", "The whole array is allocated"],
              ["Linked list: each node is $4 + 8 = 12$ bytes, so $120 \\times 12 = 1440$ bytes.", "MP2", "The pointer is counted with the data"],
              ["$2000 \\div 12 = 166.7$, so from 167 integers the linked list uses more.", "MP3", "Rounded UP: 166 nodes take 1992 bytes, 167 take 2004"]],
            trap: "Leaving the pointers out gives 480 bytes for the list, and makes it look better than it ever is." },
          { v: "D", t: "Static, dynamic or both", m: 2,
            q: "For each statement, say whether it is true of static data structures, dynamic data structures, or both: (i) memory is taken from the heap as items are added; (ii) unused elements still occupy memory; (iii) a pointer is stored with each item; (iv) items can be searched for.",
            steps: [["(i) dynamic and (ii) static.", "MP1", "Heap allocation at run time; the whole static block is allocated in advance"],
              ["(iii) dynamic and (iv) both.", "MP2", "Any structure can be searched; only the speed differs"]] },
          { v: "E", t: "Correct a claim", m: 2,
            q: "A student writes: \"A dynamic data structure can never run out of memory and has no memory overhead, so it is always the better choice.\" Explain two mistakes in this statement.",
            steps: [["It can run out: it can only grow while there is free memory (on the heap) to allocate, so the hardware is still a limit.", "MP1", "\"No fixed size\" is not \"no limit\""],
              ["It does have an overhead: each item needs extra memory for its pointer(s). When the number of items is known and fixed, a static structure can use less memory and give direct access to any item.", "MP2", "Overhead, and so not always better"]] }
        ] },
      { id: "cs.choose-structure", title: "Choose or name the data structure for a job", match: "name the data structure|suitable data structure|choose a data structure",
        rules: ["A data structure is a collection of related data items organised so that they can be used efficiently.",
          "Decide what ORDER items come out in: first in, first out → queue; last in, first out → stack.",
          "Decide how items are RELATED: a hierarchy → tree; anything can link to anything → graph; row and column → two-dimensional array.",
          "Decide how an item is FOUND: by position → array; by a key → hash table or dictionary.",
          "Name the structure AND give the feature of the job that needs it: the name alone is usually half the marks."],
        traps: [{ text: "Naming the scenario instead of the structure (\"a list of calls\") scores nothing. Use the specification's names: array, record, queue, stack, graph, tree, hash table, dictionary, vector." }],
        variations: [
          { v: "A", t: "Four jobs, four structures", m: 4,
            q: "State the most suitable data structure for each job, with a reason. (i) The pages visited in a web browser, for its Back button. (ii) Calls waiting for a helpline that are answered in the order they arrive. (iii) Which users of a social network are friends with which. (iv) The folders on a disk, each of which can hold other folders.",
            steps: [["(i) Stack: the last page visited is the first to go back to (LIFO).", "MP1", ""],
              ["(ii) Queue: the first call in is the first answered (FIFO).", "MP2", ""],
              ["(iii) Graph: each user is a node and each friendship an edge; any user can be linked to any other.", "MP3", "Not a tree: friendships form cycles"],
              ["(iv) Tree: a hierarchy in which each folder has exactly one parent.", "MP4", ""]] },
          { v: "B", t: "Name the structure in the code", m: 2,
            code: ["SUBROUTINE One(Item)", "  B ← (B + 1) MOD 20", "  Data[B] ← Item", "  N ← N + 1", "ENDSUBROUTINE", "", "SUBROUTINE Two()", "  Item ← Data[A]", "  A ← (A + 1) MOD 20", "  N ← N - 1", "  RETURN Item", "ENDSUBROUTINE"],
            q: "State, as precisely as you can, the data structure implemented by these subroutines, and explain how you can tell.",
            steps: [["A circular queue.", "MP1", "\"Queue\" is right; \"circular\" is the precise answer"],
              ["Items are added at one end (`B`, the rear) and removed from the other (`A`, the front), and `MOD 20` makes both pointers wrap round to the start of the array.", "MP2", "Two pointers → queue; MOD → circular"]] },
          { v: "C", t: "Two structures in one program", m: 4,
            ctx: "A theatre has 12 rows of 20 seats. Its booking program must show who has booked a given seat, and must find a booking from its six-character reference, such as K7P2XM.",
            q: "State a suitable data structure for each of the two tasks and justify each choice.",
            steps: [["Seats: a two-dimensional array.", "MP1", "12 × 20 = 240 elements"],
              ["A seat is identified by its row and its number, which are used directly as the two indices, and the size is fixed.", "MP2", "Why it fits"],
              ["References: a hash table (or dictionary).", "MP3", "Look-up by key"],
              ["The reference is the key; hashing it gives the booking's location directly, without searching through the bookings.", "MP4", "The reference is not a number that could be an index"]] },
          { v: "D", t: "Why the choice matters", m: 2,
            ctx: "A leisure centre has 90,000 members. Its door system stores their card numbers in an unsorted array and searches it each time a card is tapped.",
            q: "Explain why this data structure is a poor choice, and suggest a better one.",
            steps: [["An unsorted array needs a linear search: up to 90,000 comparisons for one card, so the time grows with the number of members.", "MP1", "O(n), said about this system"],
              ["A hash table keyed on the card number: the location is calculated from the card number, so few or no comparisons with other records are needed.", "MP2", "A. a sorted array with a binary search, at most 17 comparisons"]] }
        ] }
    ],
    practice: [
      [1, 1, "State what is meant by a data structure.", ["A collection of related data items organised so that they can be stored and used efficiently (1)"], { arch: "cs.choose-structure" }],
      [1, 1, "A static array has been declared with 80 elements of 8 bytes. It currently holds 15 items. Calculate how many bytes are allocated but not in use.", ["$(80 - 15) \\times 8 = 520$ bytes (1)"], { arch: "cs.static-dynamic" }],
      [2, 2, "A genealogy program stores a person, their two parents, their four grandparents and so on. State a suitable data structure and explain why it is suitable.", ["(Binary) tree (1)", "The data are hierarchical: each person has at most two links to the generation before, starting from one root (1)"], { arch: "cs.choose-structure" }],
      [2, 3, "A static array can hold 1,000 real numbers of 8 bytes each. In a linked list, each number is stored with a pointer of 8 bytes. Calculate the memory used by each structure when 300 numbers are stored, and state how many numbers can be stored before the linked list uses more memory than the array.", ["Array: $1000 \\times 8 = 8000$ bytes (1)", "Linked list: $300 \\times 16 = 4800$ bytes (1)", "$8000 \\div 16 = 500$ numbers; the list uses more from the 501st (1)"], { arch: "cs.static-dynamic" }],
      [2, 2, "An event organiser's program holds the guest list in a linked list instead of an array. State one advantage and one disadvantage of this choice.", ["Advantage: the list can grow as guests are added / no memory is wasted on guests who never sign up / a guest is removed by changing a pointer, with no shuffling (1)", "Disadvantage: extra memory is needed for the pointers / reaching a given guest means following the pointers from the start (1)"], { arch: "cs.static-dynamic" }],
      [3, 4, "In a music app, some playlists hold three songs and others five thousand. Songs are often inserted, moved and deleted, and the app often jumps straight to song number n. Discuss whether a playlist should be stored in a static or a dynamic data structure.", ["Dynamic: the playlist can grow and shrink as songs are added and deleted, with no fixed maximum (1)", "Dynamic: short playlists do not waste memory / inserting or moving a song changes pointers instead of shuffling later songs (1)", "Static: jumping to song n is direct from its index; in a linked structure the pointers must be followed from the start (1)", "A justified conclusion, e.g. dynamic, because sizes vary so much and edits are frequent (1)"], { arch: "cs.static-dynamic" }],
      [3, 3, "A program that uses a dynamic data structure has been running for three weeks. The number of items in the structure stays at about 200, but the memory used by the program rises every day. Name this problem, explain its cause and state how it should be corrected.", ["A memory leak (1)", "Items are deleted from the structure but their memory is not returned to the heap, so it cannot be used again (1)", "Release (deallocate) the memory of each node when it is deleted (1)"], { arch: "cs.static-dynamic" }]
    ]
  };

  /* ================= 4.2.1.2 Arrays ================= */
  var ROTATE = ["Temp ← A[0]", "FOR i ← 0 TO LEN(A) - 2", "  A[i] ← A[i + 1]", "ENDFOR", "A[LEN(A) - 1] ← Temp"];
  L["4.2.1.2"] = {
    archetypes: [
      { id: "cs.array-trace", title: "Trace an algorithm that works on an array", match: "trace.*array|over arrays|duplicate-removal",
        rules: ["Give each element its own column (or write the whole array on each row) and enter a value only when it CHANGES.",
          "Check where the indices start. With indices from 0, an array of n elements ends at index n − 1.",
          "Work through every pass of the loop, including the ones that change nothing: the loop variable still takes its value.",
          "`Count[Score]` uses one array's value as another's index: look the inner value up first.",
          "Purpose questions want the effect on the whole array (\"finds the position of the largest value\"), not a reading of the code line by line."],
        traps: [{ text: "In a two-dimensional array the first index is whatever the question says it is (usually the row). Swapping row and column gives totals of the wrong things with every sum correct." }],
        variations: [
          { v: "A", t: "Every element moves one place", m: 4,
            code: ROTATE,
            try: [{ "trace": { "code": "Temp ← A[0]\nFOR i ← 0 TO LEN(A) - 2\n  A[i] ← A[i + 1]\nENDFOR\nA[LEN(A) - 1] ← Temp", "lang": "pseudo", "cols": ["Temp", "i", "A[0]", "A[1]", "A[2]", "A[3]"], "rows": [["3", "", "3", "8", "1", "5"], ["", "0", "8", "", "", ""], ["", "1", "", "1", "", ""], ["", "2", "", "", "5", ""], ["", "", "", "", "", "3"]], "given": [[0, 2], [0, 3], [0, 4], [0, 5]], "cap": "The same algorithm on A = [3, 8, 1, 5]. Write a value only when it is set." } }],
            q: "The array `A` holds [9, 4, 7, 2, 6], with indices starting at 0. Complete a trace table with columns `Temp`, `i` and one column for each element of `A`, and state the purpose of the algorithm.",
            steps: [["`Temp` is set to 9 and does not change again.", "MP1", "It saves the value that the first pass overwrites"],
              ["`i` takes the values 0, 1, 2, 3 only.", "MP2", "LEN(A) − 2 = 3"],
              ["`A[0]` to `A[3]` become 4, 7, 2, 6 in turn, then `A[4]` becomes 9.", "MP3", "One change a row", T(["Temp", "i", "A[0]", "A[1]", "A[2]", "A[3]", "A[4]"], [["9", "", "9", "4", "7", "2", "6"], ["", "0", "4", "", "", "", ""], ["", "1", "", "7", "", "", ""], ["", "2", "", "", "2", "", ""], ["", "3", "", "", "", "6", ""], ["", "", "", "", "", "", "9"]], [64, 44, 60, 60, 60, 60, 60], "The completed trace table: a cell is filled only when a value is set.")],
              ["Purpose: to move every item one place towards the start of the array, with the first item moving to the end (rotate left).", "MP4", "What happens to the array as a whole"]],
            trap: "Without `Temp`, the 9 is lost on the first pass, and the array would end with two 6s." },
          { v: "B", t: "Totals from a two-dimensional array", m: 3,
            ctx: "`Rain[r][c]` holds the rainfall in mm at weather station r on day c.\n\n| | c = 0 | c = 1 | c = 2 | c = 3 |\n|---|---|---|---|---|\n| r = 0 | 4 | 0 | 3 | 5 |\n| r = 1 | 2 | 6 | 1 | 0 |\n| r = 2 | 0 | 0 | 8 | 2 |",
            code: ["FOR c ← 0 TO 3", "  Total[c] ← 0", "  FOR r ← 0 TO 2", "    Total[c] ← Total[c] + Rain[r][c]", "  ENDFOR", "ENDFOR"],
            q: "State the final contents of `Total`, and what each element of `Total` represents.",
            steps: [["`Total[0]` = 4 + 2 + 0 = 6 and `Total[1]` = 0 + 6 + 0 = 6.", "MP1", "c is fixed while r runs: down a column"],
              ["`Total[2]` = 3 + 1 + 8 = 12 and `Total[3]` = 5 + 0 + 2 = 7, so `Total` is [6, 6, 12, 7].", "MP2", "Four totals, one for each day"],
              ["Each element is the total rainfall on one day over all three stations.", "MP3", "In the context, not \"the column totals\" alone"]],
            trap: "Adding along the rows gives three totals (12, 9, 10), one for each station: the wrong loop is on the outside." },
          { v: "C", t: "Trace a search for the largest", m: 4,
            code: ["Pos ← 0", "FOR i ← 1 TO LEN(H) - 1", "  IF H[i] > H[Pos] THEN", "    Pos ← i", "  ENDIF", "ENDFOR", "OUTPUT Pos"],
            q: "`H` holds [14, 8, 21, 17, 21, 5], indexed from 0. State the values taken by `i` and by `Pos`, and the output. Then state how the output would differ if `>` were changed to `>=`.",
            steps: [["`i` takes the values 1, 2, 3, 4, 5.", "MP1", "The first element is the starting best, so the loop starts at 1"],
              ["`Pos` is 0, then changes to 2, and does not change again.", "MP2", "At i = 4, 21 > 21 is false"],
              ["The output is 2: the POSITION of the largest value, not the value 21.", "MP3", "Index, not contents"],
              ["With `>=`, `Pos` would change again at i = 4, so the output would be 4: the last position of the largest value instead of the first.", "MP4", "The equal case decides which one is kept"]] },
          { v: "D", t: "One array's value indexes another", m: 4,
            code: ["FOR i ← 0 TO 3", "  Count[i] ← 0", "ENDFOR", "FOR i ← 0 TO 5", "  Count[Score[i]] ← Count[Score[i]] + 1", "ENDFOR"],
            q: "`Score` holds [2, 0, 3, 2, 2, 1], each entry the number of goals in one match. Trace the second loop by giving the contents of `Count` after each pass, and state what `Count[2]` represents at the end.",
            steps: [["After `i` = 0 and `i` = 1: [0, 0, 1, 0], then [1, 0, 1, 0].", "MP1", "`Score[0]` is 2, so it is `Count[2]` that changes"],
              ["After `i` = 2 and `i` = 3: [1, 0, 1, 1], then [1, 0, 2, 1].", "MP2", ""],
              ["After `i` = 4 and `i` = 5: [1, 0, 3, 1], then [1, 1, 3, 1].", "MP3", "", T(["i", "Score[i]", "Count[0]", "Count[1]", "Count[2]", "Count[3]"], [["0", "2", "0", "0", "1", "0"], ["1", "0", "1", "0", "1", "0"], ["2", "3", "1", "0", "1", "1"], ["3", "2", "1", "0", "2", "1"], ["4", "2", "1", "0", "3", "1"], ["5", "1", "1", "1", "3", "1"]], [44, 80, 80, 80, 80, 80], "The whole of Count after each pass: exactly one element goes up by 1.")],
              ["`Count[2]` is the number of matches in which exactly 2 goals were scored (3 matches).", "MP4", "The index is the score; the value is how often it occurred"]] }
        ] },
      { id: "cs.array-design", title: "Use an array in a solution: declare, index, loop", match: "two-dimensional array|write.*array",
        rules: ["State the number of dimensions and what each index means before you write any code.",
          "Loop limits: 0 to length − 1. In C#, `Length` for one dimension; `GetLength(0)` rows and `GetLength(1)` columns for two.",
          "Every element has the SAME data type. Mixed data about one thing is a record; many such things are an array of records.",
          "Moving items along: work from the end that will not overwrite a value you still need.",
          "An n-dimensional array is indexed by n integers; its size is the product of the lengths."],
        traps: [{ text: "Using the length as the last index: `A[A.Length]` is one past the end, and C# throws an IndexOutOfRangeException." }],
        variations: [
          { v: "A", t: "Declare and index a grid", m: 3,
            q: "A ferry's car deck has 4 lanes, each with space for 6 cars. `string[,] deck = new string[4, 6];` holds the registration number of the car in each space. State (i) the number of elements, (ii) the C# expression for the fifth space of the third lane, (iii) the expression that gives the number of spaces in a lane.",
            steps: [["(i) 4 × 6 = 24.", "MP1", ""],
              ["(ii) `deck[2, 4]`.", "MP2", "Third and fifth, counting from 0"],
              ["(iii) `deck.GetLength(1)`.", "MP3", "Dimension 1 is the second index: 6. `deck.Length` is 24"]] },
          { v: "B", t: "Write a subroutine over one column", m: 4,
            q: "The two-dimensional array `sales` holds the number of items sold: one row for each shop, one column for each product. Write a C# subroutine that takes `sales` and a product number, and returns the total number of that product sold by all the shops.",
            steps: [["`static int ColumnTotal(int[,] sales, int product)` with `int total = 0;` as its first line.", "MP1", "Parameters and return type; the total starts at 0"],
              ["`for (int shop = 0; shop < sales.GetLength(0); shop++)`", "MP2", "Loops over every ROW, whatever the number of shops"],
              ["`total += sales[shop, product];`", "MP3", "The column stays fixed"],
              ["`return total;` after the loop.", "MP4", "R. output instead of return"]],
            methods: [{ name: "Method 1", rec: true, when: "A `for` loop over the rows. Works for any array and every mark is visible.", lines: [["`int total = 0;`", "MP1"], ["`for (int shop = 0; shop < sales.GetLength(0); shop++)`", "MP2"], ["`total += sales[shop, product];`", "MP3"], ["`return total;`", "MP4"]] },
              { name: "Method 2", when: "A `while` loop with your own counter. Accepted in full; remember to increase the counter.", slip: "Leaving out `shop++` makes the loop infinite.", lines: [["`int total = 0, shop = 0;`", "MP1"], ["`while (shop < sales.GetLength(0))`", "MP2"], ["`{ total += sales[shop, product]; shop++; }`", "MP3"], ["`return total;`", "MP4"]] }] },
          { v: "C", t: "Delete an item and close the gap", m: 4,
            q: "`Name` is an array indexed from 0 in which the first `N` elements are in use. Write a pseudo-code algorithm that deletes the item at position `P`, keeping the other items in order with no gap.",
            steps: [["Check that the position is in use: `IF P >= 0 AND P < N THEN`.", "MP1", "Nothing is deleted for an invalid position"],
              ["`FOR i ← P TO N - 2`", "MP2", "Starts at the gap and stops one before the last used element"],
              ["`Name[i] ← Name[i + 1]`", "MP3", "Each later item moves one place towards the start"],
              ["`N ← N - 1`", "MP4", "One fewer element is in use"]],
            trap: "Running the loop to N − 1 copies `Name[N]`, which is not in use (or does not exist)." },
          { v: "D", t: "Three dimensions", m: 4,
            ctx: "A multi-storey car park has 4 floors. Each floor has 10 rows of 25 bays. The array `taken[floor, row, bay]` holds `true` for each bay that is occupied.",
            q: "State the number of elements in the array, and write C# statements that count the free bays on the floor held in the variable `f`.",
            steps: [["4 × 10 × 25 = 1000 elements.", "MP1", "Indexed by a tuple of three integers"],
              ["`int free = 0;` then `for (int r = 0; r < 10; r++)` with `for (int b = 0; b < 25; b++)` inside it.", "MP2", "Two nested loops: the floor is fixed"],
              ["`if (!taken[f, r, b])`", "MP3", "All three indices, in the declared order"],
              ["`free++;`", "MP4", "Only inside the selection"]] },
          { v: "E", t: "A grid stored in one dimension", m: 3,
            q: "A game's map has 5 rows and 8 columns. It is stored row by row in a one-dimensional array `Map` with 40 elements, indexed from 0. State the index of row 3, column 6, write a general expression for row r, column c, and state the row and column stored at index 21.",
            steps: [["$3 \\times 8 + 6 = 30$.", "MP1", "Three full rows come before row 3"],
              ["Index = `r * 8 + c`.", "MP2", "Multiply by the number of COLUMNS"],
              ["21 DIV 8 = 2 and 21 MOD 8 = 5, so row 2, column 5.", "MP3", "DIV gives the row, MOD the column"]] }
        ] }
    ],
    practice: [
      [1, 1, "An array is declared with the index ranges [0..6][0..3]. State how many elements it has.", ["7 × 4 = 28 (1)"], { arch: "cs.array-design" }],
      [1, 1, "The array `T` holds [3, 0, 1, 4, 2], indexed from 0. State the value of `T[T[2]]`.", ["`T[2]` is 1, and `T[1]` is 0 (1)"], { arch: "cs.array-trace" }],
      [2, 3, "`A` holds [5, 1, 8, 3, 9, 6], indexed from 0. Give the contents of `A` after each pass of the loop, and state the purpose of the algorithm.", ["After i = 0: [6, 1, 8, 3, 9, 5]; after i = 1: [6, 9, 8, 3, 1, 5] (1)", "After i = 2: [6, 9, 3, 8, 1, 5] (1)", "It reverses the order of the items in the array (1)"], { arch: "cs.array-trace", code: ["FOR i ← 0 TO 2", "  Temp ← A[i]", "  A[i] ← A[5 - i]", "  A[5 - i] ← Temp", "ENDFOR"] }],
      [2, 2, "The program below is meant to count how many readings are higher than the reading before. It stops with an error on its last pass. Explain why, and state the correction.", ["When i = Length − 1, `r[i + 1]` is `r[Length]`, which is past the end of the array (1)", "Stop one earlier: `i < r.Length - 1` (1)"], { arch: "cs.array-design", code: ["int rises = 0;", "for (int i = 0; i < r.Length; i++)", "{", "    if (r[i + 1] > r[i]) rises++;", "}"] }],
      [2, 2, "A club wants to store each member's name, age and whether they have paid. Explain why a single two-dimensional array is not suitable, and suggest a better structure.", ["All the elements of an array must have the same data type, but these are a string, an integer and a Boolean (1)", "An array (or list) of records, one record for each member (1)"], { arch: "cs.array-design" }],
      [2, 2, "`A` holds [2, 7, 1, 8], indexed from 0. State the final contents of `A` and what each element then represents.", ["[2, 9, 10, 18] (1)", "Each element is the sum of all the original values up to and including its position (a running total) (1)"], { arch: "cs.array-trace", code: ["FOR i ← 1 TO 3", "  A[i] ← A[i] + A[i - 1]", "ENDFOR"] }],
      [3, 4, "A square two-dimensional array of integers holds the distances between towns. Write a C# subroutine that takes the array and returns true if the distance from town a to town b is the same as from b to a for every pair of towns, and false otherwise.", ["Subroutine takes an `int[,]` and returns a `bool` (1)", "Nested loops over the rows and the columns, using `GetLength(0)` / `GetLength(1)` (1)", "`if (d[r, c] != d[c, r]) return false;` (1)", "`return true;` only after both loops have finished (1)"], { arch: "cs.array-design" }],
      [3, 3, "A seating plan with 9 seats in each row is stored row by row in a one-dimensional array `S`, indexed from 0. State the row and column (counted from 0) stored at index 43, and write the pseudo-code that swaps the people in row 4, column 7 and row 0, column 2.", ["43 DIV 9 = 4 and 43 MOD 9 = 7: row 4, column 7 (1)", "Row 0, column 2 is index 2 (1)", "`Temp ← S[43]`, `S[43] ← S[2]`, `S[2] ← Temp` (1)"], { arch: "cs.array-design" }]
    ]
  };

  /* ================= 4.2.1.3 Fields, records and files ================= */
  L["4.2.1.3"] = {
    archetypes: [
      { id: "cs.record-fields", title: "Define a record and work with its fields", match: "record structure|define a record|fields? of a record",
        rules: ["A field is one item of data with a name and a type; a record groups the related fields of ONE thing; a file stores records after the program ends.",
          "Give every field a sensible type: String for codes, phone numbers and anything with leading zeros; Boolean for yes/no; Real for money or measurements; Integer for counts.",
          "Reach a field with a dot: `Pet[3].Weight` is the Weight field of the record at index 3.",
          "Fixed-length records: record n (counting from 0) starts at n × record length, so it can be read without reading the ones before it."],
        traps: [{ text: "Storing a telephone number as an integer loses its leading zero, and no arithmetic is ever done on it. It is a string." }],
        variations: [
          { v: "A", t: "Define a record", m: 4,
            q: "A vet's appointment system stores, for each appointment, the pet's name, the owner's telephone number, the pet's weight in kilograms and whether the pet has been seen. Define a record for one appointment, giving each field a suitable name and data type.",
            steps: [["`PetName`: String.", "MP1", "Clear identifiers, one field for each item"],
              ["`OwnerPhone`: String.", "MP2", "R. Integer: the leading 0 would be lost"],
              ["`Weight`: Real.", "MP3", "A measurement: not always a whole number"],
              ["`Seen`: Boolean.", "MP4", "Only two possible values"]] },
          { v: "B", t: "Fixed-length records", m: 3,
            q: "Each record in a binary file holds a product code of 20 one-byte characters, a stock level as a 4-byte integer, a price as an 8-byte real number and a 1-byte Boolean. Calculate the length of one record, the size of a file of 2,500 records, and the byte at which record 120 starts, counting both records and bytes from 0.",
            steps: [["$20 + 4 + 8 + 1 = 33$ bytes.", "MP1", "The sum of the field lengths"],
              ["$2500 \\times 33 = 82\\,500$ bytes.", "MP2", ""],
              ["$120 \\times 33 = 3960$: the program can move straight to byte 3960 without reading the first 120 records.", "MP3", "Records 0 to 119 come before it"]] },
          { v: "C", t: "Records or parallel arrays", m: 2,
            q: "A program stores 60 runners' names in one array, their ages in a second and their finishing times in a third, so that index 5 in each array is about the same runner. Explain two advantages of using one array of records instead.",
            steps: [["All the data about one runner is held together under one identifier, so it can be passed to a subroutine or copied as a single unit.", "MP1", "One parameter instead of three"],
              ["The data cannot get out of step: when the runners are sorted by time, whole records are swapped, instead of having to make the same swap in three arrays.", "MP2", "A forgotten swap would give a runner someone else's time"]] },
          { v: "D", t: "Trace an update to an array of records", m: 3,
            code: ["Index  Item    Stock  MinStock", "-----  ------  -----  --------", "0      Pens    40     50", "1      Rulers  75     30", "2      Glue    12     12", "3      Paper   5      20"],
            ctx: "This algorithm works on the array of records `Store`, whose contents are shown under it.\n\n```pseudo\nOrders ← 0\nFOR i ← 0 TO 3\n  IF Store[i].Stock < Store[i].MinStock THEN\n    Store[i].Stock ← Store[i].MinStock * 2\n    Orders ← Orders + 1\n  ENDIF\nENDFOR\n```",
            q: "State which records are changed, their new `Stock` values, and the final value of `Orders`.",
            steps: [["Pens (index 0): 40 < 50, so `Stock` becomes 100.", "MP1", ""],
              ["Paper (index 3): 5 < 20, so `Stock` becomes 40.", "MP2", ""],
              ["Rulers and Glue do not change (12 < 12 is false), so `Orders` is 2.", "MP3", "The equal case is the one the question is testing"]] }
        ] },
      { id: "cs.text-binary-files", title: "Text files and binary files: how they differ, which to choose", match: "binary file|text file",
        rules: ["Text file: everything is stored as characters (ASCII / Unicode codes); a number is stored as its digits.",
          "Binary file: each value is stored as it is held in memory, in its own data type, so it is only understood by a program that knows the layout.",
          "\"A binary file cannot be read\" is not enough. It cannot easily be read BY A PERSON in a text editor.",
          "Say \"no conversion between strings and numbers is needed\", not just \"it is faster\".",
          "Match the choice to who uses the file: people and other programs → text; only this program → binary."],
        traps: [{ text: "\"A text file is not stored in binary\" is wrong: every file is made of bits. The difference is what the bytes stand for." }],
        variations: [
          { v: "A", t: "One number, two files", m: 3,
            q: "A sensor's reading is the integer 21507. Describe how it is stored in a text file that uses ASCII and in a binary file that holds 4-byte integers, and state the number of bytes used by each.",
            steps: [["Text file: as the ASCII codes of its five digit characters \"2\", \"1\", \"5\", \"0\", \"7\".", "MP1", "Characters, not a number"],
              ["Binary file: as the 4-byte binary integer that the program holds in memory.", "MP2", "The value in its own data type"],
              ["5 bytes in the text file (plus a delimiter to separate it from the next value) and 4 bytes in the binary file.", "MP3", "Every integer takes 4 bytes in the binary file, whatever its number of digits"]] },
          { v: "B", t: "Why a binary file here", m: 2,
            q: "A quiz app saves each player's coins and unlocked levels in a binary file. Explain two reasons why a binary file is more suitable than a text file for this purpose.",
            steps: [["A player cannot easily read or change the values in a text editor, so cheating is harder.", "MP1", "NE. \"it cannot be read\""],
              ["The values are written and read in their own data types, so no code is needed to convert between strings and numbers.", "MP2", "A. the file is likely to be smaller"]] },
          { v: "C", t: "Why a text file here", m: 2,
            q: "A college system exports its exam timetable to a file. Staff open it in many different programs and sometimes correct a room by hand. Explain two reasons why the file should be a text file.",
            steps: [["A text file holds only characters, so it can be read and corrected by a person in any text editor.", "MP1", "Readable and editable"],
              ["Almost any program can import it (for example as comma-separated values): the other program does not need to know how this system lays out its data in memory.", "MP2", "Portable between programs"]] },
          { v: "D", t: "Text, binary or both", m: 3,
            q: "For each statement, state whether it applies to a text file, a binary file or both: (i) its contents are a sequence of bits; (ii) an integer must be converted to a string before it is written; (iii) an image from a camera is normally stored in this type of file; (iv) records are normally separated by line breaks; (v) the fields must be read back with the same data types and in the same order as they were written; (vi) data are kept when the program ends.",
            steps: [["(i) both and (vi) both.", "MP1", "What any file in secondary storage does"],
              ["(ii) text and (iv) text.", "MP2", "Characters, in lines"],
              ["(iii) binary and (v) binary.", "MP3", "No labels in the file: the program must know the layout"]] }
        ] },
      { id: "cs.file-code", title: "Write or correct code that reads and writes a file", match: "(read|write|append|save|load).*file",
        rules: ["Four stages, each worth marks: open, loop, process, close. In C#, `using` closes the file for you.",
          "Text files give you strings: `Split` the line, then convert with `int.Parse` before doing arithmetic.",
          "Stop at the END of the file: `ReadLine()` returns null, or loop `while (!sr.EndOfStream)`.",
          "Opening to write replaces what was there; opening to append adds to the end.",
          "Binary files: read back exactly the types you wrote, in exactly the order you wrote them."],
        traps: [{ text: "Comparing `fields[1] > 100` compares a string with a number, and the program will not compile. Convert the field first." }],
        variations: [
          { v: "A", t: "Read a text file and count", m: 5,
            ctx: "Each line of the text file `members.txt` holds a member's name and their number of loyalty points, separated by a comma, for example `Imran,240`.",
            q: "Write C# statements that output how many members have at least 200 points.",
            steps: [["`int count = 0;` and `using (var sr = new StreamReader(\"members.txt\"))`", "MP1", "The file is opened for reading; the counter starts at 0"],
              ["`while (!sr.EndOfStream)`", "MP2", "Works for any number of lines, including none"],
              ["`string[] fields = sr.ReadLine().Split(',');`", "MP3", "One line, split into its fields"],
              ["`if (int.Parse(fields[1]) >= 200) count++;`", "MP4", "Converted, and \"at least\" is >="],
              ["`Console.WriteLine(count);` after the loop; `using` closes the file.", "MP5", "Output once, not on every pass"]],
            methods: [{ name: "Method 1", rec: true, when: "A `StreamReader` and a loop to the end of the stream: the four stages are visible, and it works for a file of any size.", lines: [["`using (var sr = new StreamReader(\"members.txt\"))`", "MP1"], ["`while (!sr.EndOfStream)`", "MP2"], ["`string[] fields = sr.ReadLine().Split(',');`", "MP3"], ["`if (int.Parse(fields[1]) >= 200) count++;`", "MP4"], ["`Console.WriteLine(count);`", "MP5"]] },
              { name: "Method 2", when: "`File.ReadAllLines` opens, reads and closes the file in one call. Shorter; it holds the whole file in memory.", lines: [["`string[] lines = File.ReadAllLines(\"members.txt\");`", "MP1"], ["`foreach (string line in lines)`", "MP2"], ["`string[] fields = line.Split(',');`", "MP3"], ["`if (int.Parse(fields[1]) >= 200) count++;`", "MP4"], ["`Console.WriteLine(count);`", "MP5"]] }] },
          { v: "B", t: "Find the error in reading a binary file", m: 2,
            code: ["// writing", "bw.Write(playerName);   // string", "bw.Write(level);        // int", "bw.Write(health);       // double", "", "// reading", "playerName = br.ReadString();", "health = br.ReadDouble();", "level = br.ReadInt32();"],
            q: "When a saved game is loaded, the player's name is correct but the health and the level are nonsense. Explain why, and state how to correct the code.",
            steps: [["The values are read in a different order from the one they were written in. A binary file has no names or types in it, so `ReadDouble` takes the 4 bytes of the level and the first 4 bytes of the health as if they were one real number.", "MP1", "Bytes interpreted as the wrong type"],
              ["Read them in the order they were written: `ReadString`, then `ReadInt32` for the level, then `ReadDouble` for the health.", "MP2", "Same types, same order"]] },
          { v: "C", t: "Add to an existing file", m: 3,
            q: "A door-entry system must add one line, holding the card number `card` and the time `t`, to the end of the text file `log.txt` each time a card is used. Write C# to do this, and explain what would happen if the file were opened with `new StreamWriter(\"log.txt\")` instead.",
            steps: [["`using (var sw = new StreamWriter(\"log.txt\", true))`", "MP1", "true means append. A. File.AppendAllText"],
              ["`sw.WriteLine(card + \",\" + t);`", "MP2", "One record on one line, with a delimiter"],
              ["Without `true`, the file is overwritten each time it is opened, so only the most recent entry would be kept.", "MP3", "Write mode replaces the contents"]] },
          { v: "D", t: "A pseudo-code loop to the end of the file", m: 4,
            q: "The text file `rain.txt` holds one whole number on each line, the rainfall in millimetres for one day. There may be any number of lines. Write a pseudo-code algorithm that outputs the mean daily rainfall.",
            steps: [["Open `rain.txt` for reading, with `Total ← 0` and `Days ← 0`.", "MP1", "Both variables set before the loop"],
              ["`WHILE NOT EndOfFile(rain.txt)` … `ENDWHILE`", "MP2", "The test comes before the read, so an empty file is safe"],
              ["In the loop: `Total ← Total + STRING_TO_INT(READLINE())` and `Days ← Days + 1`.", "MP3", "Converted from text, and counted"],
              ["After the loop, close the file; `IF Days > 0 THEN OUTPUT Total / Days`.", "MP4", "An empty file must not cause a division by zero"]] }
        ] }
    ],
    practice: [
      [1, 1, "State what is meant by a field.", ["One item of data within a record, with its own name and data type (1)"], { arch: "cs.record-fields" }],
      [1, 1, "A library record includes an ISBN such as 0-19-853453-1. State a suitable data type for this field.", ["String (1)"], { arch: "cs.record-fields" }],
      [1, 1, "Give one reason why a photograph is stored in a binary file rather than in a text file.", ["Its data are pixel values, not characters / it would be far larger if each value were written as digits / it is not meant to be read by a person in a text editor (1)"], { arch: "cs.text-binary-files" }],
      [2, 3, "The integer 7 and the integer 1,250,000 are each written to a text file that uses ASCII, and to a binary file that uses 4-byte integers. State the number of bytes each number takes in each file (ignore delimiters), and explain what this shows.", ["Text: 1 byte and 7 bytes (1)", "Binary: 4 bytes each (1)", "A binary file is not always smaller: it depends on the values. Its integers all have the same length, whatever their size (1)"], { arch: "cs.text-binary-files" }],
      [2, 2, "A program opens a text file to save today's scores and finds afterwards that all of last week's scores have gone. Explain what the programmer did wrong and how to correct it.", ["The file was opened for writing, which overwrites the existing contents (1)", "Open it for appending, so that new lines are added at the end (1)"], { arch: "cs.file-code" }],
      [2, 3, "`Trip` is an array of 50 records with the fields `Driver` (String), `Km` (Real) and `Paid` (Boolean). Write pseudo-code that outputs the total distance of the trips that have not been paid.", ["`Total ← 0` before a loop `FOR i ← 0 TO 49` (1)", "`IF NOT Trip[i].Paid THEN` (1)", "`Total ← Total + Trip[i].Km` inside the selection, with `OUTPUT Total` after the loop (1)"], { arch: "cs.record-fields" }],
      [3, 4, "Write C# statements that save the integer array `best`, which can be of any length, to the binary file `best.bin`, so that another program can read it back without knowing the length in advance.", ["`using (var bw = new BinaryWriter(File.Open(\"best.bin\", FileMode.Create)))` (1)", "`bw.Write(best.Length);` first, so the reader knows how many follow (1)", "`foreach (int b in best)` (1)", "`bw.Write(b);` inside the loop (1)"], { arch: "cs.file-code" }],
      [3, 4, "The records in a binary file are 64 bytes long. Those in a text file have the same fields, separated by commas. Explain how a program would read record 900 (counting from 0) from each file, and why one is much quicker.", ["Binary: the record starts at byte $900 \\times 64 = 57\\,600$ (1)", "so the program moves straight to that position and reads 64 bytes (1)", "Text: the lines have different lengths, so the position of line 900 cannot be calculated (1)", "and the 900 lines before it must be read first, which takes much longer (1)"], { arch: "cs.record-fields" }]
    ]
  };

  /* ================= 4.2.1.4 Abstract data types ================= */
  var PLANTS = ["Index  Data   Next", "-----  -----  ----", "0      Moss   4", "1      Aster  3", "2      Rose   -1", "3      Fern   0", "4      Poppy  2", "5             6", "6             7", "7             -1"];
  L["4.2.1.4"] = {
    archetypes: [
      { id: "cs.adt-define", title: "Abstract data types: behaviour, set-up and implementation", match: "abstract data type",
        rules: ["An abstract data type is defined by its operations and how they behave; how the data are actually stored is hidden.",
          "Keep the two levels apart: \"push, pop, last in first out\" is the abstract level; \"add 1 to Top, store at S[Top]\" is the array level. Answer at the level the question is asked at.",
          "Creating a structure means giving its storage AND its pointers their starting values.",
          "No built-in type? Build it: a stack or queue from an array and pointers; a graph from a matrix or lists; a tree from three arrays or from nodes with pointers.",
          "Because the implementation is hidden, it can be changed without changing the code that uses it."],
        traps: [{ text: "\"A stack is an array with a pointer\" describes one IMPLEMENTATION. The abstract data type is the last in, first out behaviour and its operations." }],
        variations: [
          { v: "A", t: "Change the implementation, keep the program", m: 2,
            q: "A program uses a queue only through the subroutines `Enqueue`, `Dequeue` and `IsEmpty`, which were written using an array. The programmer rewrites the three subroutines to use a linked list. Explain why the rest of the program still works without being changed.",
            steps: [["A queue is an abstract data type: the rest of the program depends only on what the operations do, not on how the data are stored.", "MP1", "The representation is hidden"],
              ["The three subroutines keep the same names and parameters and still behave as first in, first out, so every call to them has the same effect as before.", "MP2", "Same interface, same behaviour"]] },
          { v: "B", t: "Match the abstract data type", m: 4,
            q: "Name the abstract data type described. (i) Items are linked in a hierarchy from a single root, with no cycles. (ii) Values are looked up using unique keys. (iii) Nodes can be joined to any other nodes by edges, which may have weights. (iv) An ordered set of numbers that can be drawn as an arrow, scaled, and added to another of the same length.",
            steps: [["(i) Tree.", "MP1", "\"Hierarchy\", \"root\""], ["(ii) Dictionary.", "MP2", "A. hash table"], ["(iii) Graph.", "MP3", ""], ["(iv) Vector.", "MP4", "\"Scaled\", \"added\", \"arrow\""]] },
          { v: "C", t: "Create each structure, empty", m: 3,
            q: "A programming language has arrays but no other built-in data structures. Describe how a program would create, ready for use and empty, (i) a stack, (ii) a circular queue and (iii) a hash table.",
            steps: [["(i) Declare an array of the maximum size, and set the top pointer to −1 (no item is on the stack).", "MP1", "Array and pointer"],
              ["(ii) Declare an array of the maximum size, and set the front pointer to 0, the rear pointer to −1 and the count of items to 0.", "MP2", "The first add moves the rear to 0"],
              ["(iii) Declare an array with more elements than the records expected, and set every element to a value meaning \"empty\" (such as null).", "MP3", "An empty marker, so that a free location can be recognised"]] },
          { v: "D", t: "A queue made from two stacks", m: 4,
            ctx: "A language provides stacks but no queue. A programmer builds a queue from two stacks, `In` and `Out`. `Add(x)` pushes x onto `In`. `Remove()` first checks `Out`: if it is empty, every item is popped from `In` and pushed onto `Out`; then the top item of `Out` is popped and returned.",
            q: "Starting empty, the operations Add(P), Add(Q), Add(R), Remove(), Add(S), Remove() are carried out. State the items returned and the final contents of both stacks, and explain why this behaves as a queue.",
            steps: [["The first `Remove()` moves R, Q, P onto `Out`, leaving P on top, and returns P.", "MP1", "The order is reversed by the move", T(["Operation", "In (bottom → top)", "Out (bottom → top)", "Returned"], [["Add(P)", "P", "", ""], ["Add(Q)", "PQ", "", ""], ["Add(R)", "PQR", "", ""], ["Remove()", "", "RQ", "P"], ["Add(S)", "S", "RQ", ""], ["Remove()", "S", "R", "Q"]], [90, 130, 130, 80], "Both stacks after each operation.")],
              ["S is pushed onto `In`; the second `Remove()` finds `Out` is not empty, so it returns Q.", "MP2", "Nothing is moved this time"],
              ["Finally `In` holds S and `Out` holds R.", "MP3", ""],
              ["Moving the items from one stack to the other reverses them, so the item added first is on top of `Out` and is removed first: first in, first out.", "MP4", "The behaviour defines the type, not the way it is built"]] }
        ] },
      { id: "cs.linked-list", title: "A dynamic structure from data and pointers: the linked list", match: "linked list",
        rules: ["Each node holds a data item and a pointer to the next node; a start pointer finds the first; a null pointer (often −1) marks the end.",
          "The order of the list comes from the POINTERS, never from the positions in the array.",
          "Insert: point the new node at the node that follows it FIRST, then point the node before at the new one.",
          "Delete: make the node before point to the node after the deleted one, and return the freed node to the free list (the heap).",
          "Against an array: no shuffling to insert or delete, but the pointers take memory and there is no direct access to item n."],
        traps: [{ sitting: "2022-06", q: "Q02.2", text: "Differences between static and dynamic structures were often cut short at \"fixed size\". In a linked list you can point at the others: memory is allocated from the heap at run time, and each node carries the overhead of a pointer." },
          { text: "Changing the previous node's pointer first loses the rest of the list: nothing points to it any more." }],
        variations: [
          { v: "A", t: "Follow the pointers", m: 2, code: PLANTS,
            q: "A linked list of plant names is stored in the array of records shown. `Start` is 1 and −1 is a null pointer. Unused records are linked together from `Free`, which is 5. List the plants in the order in which they appear in the list, and state what that order is.",
            steps: [["Aster, Fern, Moss, Poppy, Rose (records 1 → 3 → 0 → 4 → 2).", "MP1", "Begin at `Start`, not at index 0"],
              ["Alphabetical order.", "MP2", "Kept by the pointers: in the array the names are in no order"]] },
          { v: "B", t: "Insert in order", m: 4, code: PLANTS,
            q: "The linked list shown is kept in alphabetical order. `Start` is 1 and `Free` is 5. Describe the changes made to insert Holly.",
            steps: [["Take the first free record, 5, and store Holly in its `Data` field; `Free` becomes 6.", "MP1", "The next record in the free list"],
              ["Follow the pointers to find the place: Holly comes after Fern (record 3) and before Moss (record 0).", "MP2", "The search goes along the list"],
              ["Set the `Next` of record 5 to 0, so that Holly points to Moss.", "MP3", "The new node's pointer first"],
              ["Set the `Next` of record 3 to 5, so that Fern points to Holly.", "MP4", "No other record changes", strip(["Aster", "Fern", "Holly", "Moss", "Poppy", "Rose"], 74, "The list in pointer order after the insertion (the numbers count positions in the list, not array indices).", [2])]],
            trap: "Moving Moss, Poppy and Rose down the array is what an array needs. Here only two pointers and `Free` change." },
          { v: "C", t: "Delete and return the memory", m: 3, code: PLANTS,
            q: "Poppy is deleted from the linked list shown (`Start` = 1, `Free` = 5). Describe the changes to the pointers, including those that make the record available again.",
            steps: [["Set the `Next` of record 0 (Moss) to 2, so that Moss points to Rose and Poppy is bypassed.", "MP1", "previous.Next ← deleted.Next"],
              ["Set the `Next` of record 4 to 5, the old value of `Free`.", "MP2", "The freed record joins the front of the free list"],
              ["Set `Free` to 4.", "MP3", "Without these last two steps the record could never be used again: a memory leak"]] },
          { v: "D", t: "Count the nodes in C#", m: 4,
            code: ["class Node", "{", "    public string Data;", "    public Node Next;    // null at the end", "}"],
            q: "Write a C# subroutine that takes the first node of a linked list and returns the number of nodes in the list. It must work for an empty list.",
            steps: [["`static int CountNodes(Node start)`, with `int count = 0;`", "MP1", ""],
              ["`Node current = start;` then `while (current != null)`", "MP2", "Tested before the body, so an empty list gives 0"],
              ["`count++; current = current.Next;`", "MP3", "Counts the node AND moves on"],
              ["`return count;` after the loop.", "MP4", ""]],
            methods: [{ name: "Iterative", rec: true, when: "A loop with a `current` pointer. Safe for a list of any length.", slip: "Testing `current.Next != null` misses the last node, and crashes on an empty list.", lines: [["`int count = 0;`", "MP1"], ["`Node current = start; while (current != null)`", "MP2"], ["`{ count++; current = current.Next; }`", "MP3"], ["`return count;`", "MP4"]] },
              { name: "Recursive", when: "Short, because a list is a node followed by a smaller list. Each node adds a stack frame, so a very long list could overflow the stack.", lines: [["`static int CountNodes(Node start)`", "MP1"], ["`if (start == null) return 0;`", "MP2"], ["`return 1 + CountNodes(start.Next);`", "MP3 MP4"]] }] },
          { v: "E", t: "Linked list or array for this job", m: 3,
            ctx: "A news site keeps its 10,000 most recent headlines in order, newest first. A new headline is added at the front every few seconds. Readers normally see only the first 20.",
            q: "Compare the work done to add a headline when the headlines are stored in an array and in a linked list, and state which is more suitable.",
            steps: [["Array: all 10,000 headlines must move along one place before the new one can be stored at index 0.", "MP1", "O(n) moves for each new headline"],
              ["Linked list: the new node is pointed at the current first node and the start pointer is changed to the new node, whatever the length of the list.", "MP2", "Two pointer changes, O(1)"],
              ["The linked list: headlines are added often, and its weakness, slow access to an item far down the list, hardly matters when only the first 20 are read.", "MP3", "A conclusion that uses the context"]] }
        ] }
    ],
    practice: [
      [1, 1, "State one way in which a graph can be represented in a language that has no built-in graph type.", ["An adjacency matrix in a two-dimensional array / an adjacency list, e.g. an array of lists (1)"], { arch: "cs.adt-define" }],
      [1, 1, "State what a null pointer is used for in a linked list.", ["It marks the end of the list: there is no next node (1)"], { arch: "cs.linked-list" }],
      [2, 3, "A program needs to store a binary tree of integers, but the language has only one-dimensional arrays. Describe how the tree could be stored.", ["Use three arrays (or an array of records): one for the data, one for the index of the left child and one for the index of the right child (1)", "Elements with the same index describe the same node (1)", "A null value such as −1 shows that there is no child, and a variable holds the index of the root (1)"], { arch: "cs.adt-define" }],
      [2, 3, "The array of records shows a linked list. `Start` is 4 and −1 is a null pointer. List the items in order, and state the new values of the two pointers that change when the unused record 5 is used to insert \"Kiwi\" at the front of the list.", ["Lime, Date, Plum, Fig, Pear (1)", "Record 5's `Next` becomes 4 (1)", "`Start` becomes 5 (1)"], { arch: "cs.linked-list", code: ["Index  Data  Next", "-----  ----  ----", "0      Fig   3", "1      Plum  0", "2      Date  1", "3      Pear  -1", "4      Lime  2", "5"] }],
      [2, 2, "Explain why a linked list has no \"full\" state in the way that a stack stored in an array does, and state what does limit its size.", ["Memory for each new node is allocated while the program runs, so no maximum size is fixed in advance (1)", "It is limited by the amount of free memory (on the heap) (1)"], { arch: "cs.linked-list" }],
      [2, 2, "A hash table, a stack and a queue can each be implemented using an array. Explain why they are nevertheless three different abstract data types.", ["An abstract data type is defined by its operations and behaviour, not by its storage (1)", "Their behaviour differs: the stack removes the last item added, the queue the first, and the hash table finds an item from its key (1)"], { arch: "cs.adt-define" }],
      [3, 4, "Using the `Node` class shown, write a C# subroutine that returns true if a linked list contains the name `target`, and false if it does not. The list is in alphabetical order, and the search should stop as soon as the name cannot be found.", ["Subroutine with parameters for the first node and `target`, returning a `bool` (1)", "`while (current != null)` with `current = current.Next;` in the loop (1)", "`if (current.Data == target) return true;` (1)", "Stops early when `string.Compare(current.Data, target) > 0`, and returns false there and after the loop (1)"], { arch: "cs.linked-list", code: ["class Node", "{", "    public string Data;", "    public Node Next;    // null at the end", "}"] }],
      [3, 4, "A delivery firm holds today's parcels in the order of their stops. During the day, parcels are added and removed at any point in the order. Compare storing them in a static array and in a linked list.", ["Array: an insertion or deletion means moving all the later parcels one place (1)", "Linked list: only pointers change, once the place has been found (1)", "Array: a fixed maximum, which may be reached or may waste memory; the linked list grows and shrinks with the number of parcels (1)", "Linked list: extra memory for each pointer / stop number n is reached only by following the pointers, where an array gives direct access (1)"], { arch: "cs.linked-list" }]
    ]
  };

  /* ================= 4.2.6.1 Hash tables ================= */
  L["4.2.6.1"] = {
    archetypes: [
      { id: "cs.hash-table",
        rules: ["ADD, in order: apply the hashing algorithm → to the KEY (name the field) → the result is the location → store the record there → if it is occupied, handle the collision.",
          "\"Hash the data\" or \"hash the record\" is not enough: it is the key field that is hashed.",
          "FIND: hash the key, compare the key stored there; if it is a different record, follow the SAME collision method until the key or an empty location is met.",
          "Speed: the location is calculated, so there is no search. With many collisions, records are not at their calculated location and a search is needed after all.",
          "A collision is two different KEYS giving the same hash value. Nothing is overwritten."],
        traps: [{ sitting: "2022-06", q: "Q07.3", text: "Asked how a card would be added to a hash table, most said that the hash gives the storage location. Fewer said what is hashed (the card number, because it is unique) or how a collision is dealt with." },
          { text: "\"More collisions happen\" does not finish the answer to why a full table is slow. Say what follows: fewer records are at their calculated location, so more locations must be examined." }],
        variations: [
          { v: "A", t: "Describe adding a record", m: 5,
            q: "A vet stores a record for each pet in a hash table. Each pet has a microchip with a unique 15-digit number. Describe the steps involved in adding a new pet's record to the hash table.",
            steps: [["A hashing algorithm is applied…", "MP1", ""],
              ["…to the microchip number, the key.", "MP2", "NE. \"to the record\" or \"to the data\""],
              ["The result is the location (index) in the table where the record should be stored.", "MP3", ""],
              ["If that location is empty, the record is stored there. If it already holds a record, a collision has occurred.", "MP4", "The check on the location"],
              ["The collision is handled, for example by storing the record in the next free location.", "MP5", "A. any workable method: rehash with a different function, a linked list at the location"]] },
          { v: "B", t: "Describe finding a record", m: 4,
            q: "The vet's hash table deals with collisions by using the next free location. Describe how the record for a given microchip number is found, including what happens if there is no record for that number.",
            steps: [["Apply the same hashing algorithm to the microchip number to calculate the location to look in.", "MP1", "The same function as when the record was added"],
              ["Compare the microchip number of the record at that location with the one wanted; if they match, the record has been found.", "MP2", "The key is stored with the record so that this is possible"],
              ["If they are different, look in the next location, and the next (wrapping round to the start of the table), comparing each time.", "MP3", "The same route a collision took when adding"],
              ["If an empty location is reached, the record is not in the table.", "MP4", "It would have been stored there or earlier"]] },
          { v: "C", t: "Why a deleted record leaves a marker", m: 3,
            try: [{ "grid": { "cols": ["Key", "Key MOD 10", "Stored at"], "rows": [["26", "6", "6"], ["36", "6", "7"], ["7", "7", "8"], ["46", "6", "9"]], "given": [[0, 0], [1, 0], [2, 0], [3, 0]], "cap": "A fresh table of 10 locations, next free location used. Then ask yourself: if 36 were deleted without a marker, which of the other keys could no longer be found?" } }],
            q: "A hash table has 10 locations, indexed from 0. The hash function is `Key MOD 10` and a collision is handled by using the next free location, wrapping round to 0. The keys 18, 28 and 38 are added in that order, then 28 is deleted by making its location empty. Explain why 38 can no longer be found, and how this problem is avoided.",
            steps: [["18 is stored at 8, 28 at 9 and 38 at 0, because 8 and 9 are occupied.", "MP1", "The probe for 38 visits 8, 9, 0", strip(["38", "", "", "", "", "", "", "", "18", "28"], 46, "The table before the deletion. All three keys hash to 8.", [8])],
              ["A search for 38 begins at 8, moves to 9, finds it empty and stops: 38 is reported as not in the table.", "MP2", "An empty location ends a search"],
              ["Instead of emptying the location, mark it as \"deleted\": a search carries on past it, and a new record may be stored in it.", "MP3", "Different from \"never used\""]] },
          { v: "D", t: "Hash table against binary search", m: 3,
            q: "A streaming service holds 1,000,000 user records. Compare the number of records that must be examined to find one user when the records are held in an array sorted by user name and searched with a binary search, and when they are held in a hash table. Explain the difference.",
            steps: [["Binary search: each comparison halves the records left, so up to 20 records are examined ($2^{20} = 1\\,048\\,576$).", "MP1", "O(log n)"],
              ["Hash table: normally 1, or a few if there have been collisions.", "MP2", "About O(1), however many records there are"],
              ["The hashing algorithm calculates the location from the user name, so there is no need to search through the records.", "MP3", "The reason, not just \"it is faster\""]] },
          { v: "E", t: "A nearly full table: cause and cure", m: 4,
            q: "A hash table with 1,000 locations now holds 940 records, and finding a record has become noticeably slower. Explain why, and describe how the table should be enlarged.",
            steps: [["There are few empty locations, so most new keys collide and are stored away from their calculated location…", "MP1", ""],
              ["…so a search must often examine many records after the calculated location, instead of going directly to the one wanted.", "MP2", "The effect on the SEARCH"],
              ["Create a larger table, with a hash function that produces locations over the whole of the new size.", "MP3", "For example MOD the new size"],
              ["Rehash every existing record: apply the new hash function to its key and store it in the new table. The records cannot simply be copied across, because their locations depend on the size of the table.", "MP4", "The step most often left out"]] }
        ] },
      { id: "cs.hash-apply", title: "Work the hash: positions, collisions and rehashing", match: "apply a hash|calculate the hash|trace a hash",
        rules: ["Show the arithmetic for every key: 97 MOD 13 = 6, because 97 = 7 × 13 + 6.",
          "Add the keys in the order given: the order decides which ones are moved.",
          "Next free location: +1 at a time, wrapping from the last index to 0.",
          "Rehashing with a step uses the rule given, for example (location + 3) MOD 10, as many times as it takes.",
          "When the table changes size, work out every key's position again from the key."],
        traps: [{ text: "Restarting a probe from location 0 instead of from the calculated location puts the record where a search will not find it." }],
        variations: [
          { v: "A", t: "Add seven keys, next free location", m: 4,
            try: [{ "grid": { "cols": ["Key", "Key MOD 9", "Stored at"], "rows": [["40", "4", "4"], ["22", "4", "5"], ["13", "4", "6"], ["31", "4", "7"], ["67", "4", "8"]], "given": [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], "cap": "A table of 9 locations, hash function Key MOD 9, next free location. What does this set of keys show about the hash function?" } }],
            q: "A hash table has 13 locations, indexed from 0. The hash function is `Key MOD 13`; a collision is handled by using the next free location, wrapping round if necessary. The table is empty. State where each key is stored when these are added in order: 58, 97, 72, 44, 31, 90, 103.",
            steps: [["58 MOD 13 = 6 → location 6. 97 MOD 13 = 6, a collision → location 7.", "MP1", ""],
              ["72 MOD 13 = 7, already taken → location 8. 44 MOD 13 = 5 → location 5.", "MP2", "72 collides with a key that hashed to a DIFFERENT location: a cluster is forming"],
              ["31 MOD 13 = 5: 5, 6, 7 and 8 are taken → location 9.", "MP3", "Five locations examined"],
              ["90 MOD 13 = 12 → location 12. 103 MOD 13 = 12, a collision → wraps round to location 0.", "MP4", "After 12 comes 0", strip(["103", "", "", "", "", "44", "58", "97", "72", "31", "", "", "90"], 42, "The finished table. Amber: keys that are not at their calculated location.", [0, 7, 8, 9])]] },
          { v: "B", t: "How many locations are examined?", m: 3,
            fig: strip(["103", "", "", "", "", "44", "58", "97", "72", "31", "", "", "90"], 42, "The hash table (blank: empty location)."),
            q: "The hash table shown was made with the hash function `Key MOD 13` and next free location. State the locations examined, in order, when searching for (i) 31, (ii) 103 and (iii) 45, which is not in the table.",
            steps: [["(i) 31 MOD 13 = 5: locations 5, 6, 7, 8, 9.", "MP1", "Found at the fifth"],
              ["(ii) 103 MOD 13 = 12: locations 12, 0.", "MP2", "Wraps round"],
              ["(iii) 45 MOD 13 = 6: locations 6, 7, 8, 9, 10. Location 10 is empty, so 45 is not in the table.", "MP3", "The empty location is examined too; the search does not go on to the end"]] },
          { v: "C", t: "Rehash with a step", m: 4,
            try: [{ "grid": { "cols": ["Key", "Locations tried", "Stored at"], "rows": [["35", "5", "5"], ["75", "5, 8", "8"], ["19", "9", "9"], ["49", "9, 2", "2"]], "given": [[0, 0], [1, 0], [2, 0], [3, 0]], "cap": "The same table size and the same rehash rule, starting empty." } }],
            q: "A hash table has 10 locations, indexed from 0, and is empty. The hash function is `Key MOD 10`. When a collision occurs, the location is rehashed with `Location ← (Location + 3) MOD 10`, repeatedly if necessary. State the locations tried for each key when 24, 64, 37, 87 and 14 are added in order.",
            steps: [["24: location 4. 64: 4, then 7.", "MP1", "(4 + 3) MOD 10 = 7"],
              ["37: 7, then 0.", "MP2", "(7 + 3) MOD 10 = 0"],
              ["87: 7, 0, then 3.", "MP3", "The rehash rule is applied to the location, not to the key"],
              ["14: 4, 7, 0, 3, then 6.", "MP4", "Four collisions before a free location", strip(["37", "", "", "87", "24", "", "14", "64", "", ""], 46, "The finished table. The keys are spread out, not in one block.", [0, 3, 6, 7])]] },
          { v: "D", t: "Hash a string, then judge the function", m: 5,
            q: "Product names are hashed as follows, where A = 1, B = 2, … Z = 26: multiply the value of the first letter by 3, add the value of the last letter, add the number of letters, then take the result MOD 10. Calculate the hash value of KITE, LAMP, DRUM and FROG, and explain why this is a better hash function than using only the first letter.",
            steps: [["KITE: $3 \\times 11 + 5 + 4 = 42$, so 2.", "MP1", "K = 11, E = 5"],
              ["LAMP: $3 \\times 12 + 16 + 4 = 56$, so 6.", "MP2", "L = 12, P = 16"],
              ["DRUM: $3 \\times 4 + 13 + 4 = 29$, so 9.", "MP3", "D = 4, M = 13"],
              ["FROG: $3 \\times 6 + 7 + 4 = 29$, so 9: it collides with DRUM.", "MP4", "F = 6, G = 7"],
              ["It uses more of the key, so names that begin with the same letter usually get different values: the keys are spread more evenly and there are fewer collisions. (Collisions are still possible, as DRUM and FROG show.)", "MP5", "What makes a hash function good"]] },
          { v: "E", t: "Move to a larger table", m: 4,
            try: [{ "grid": { "cols": ["Key", "Location in the table of 7", "Location in the table of 11"], "rows": [["10", "3", "10"], ["17", "4", "6"], ["24", "5", "2"], ["5", "6", "5"]], "given": [[0, 0], [1, 0], [2, 0], [3, 0]], "cap": "Another four keys: MOD 7 with next free location, then rehashed with MOD 11." } }],
            q: "The keys 15, 22, 36 and 8 are added, in that order, to an empty hash table with 7 locations, using `Key MOD 7` and next free location. The table is then replaced by one with 11 locations, using `Key MOD 11`. State where each key is stored in each table, and explain what has been gained.",
            steps: [["Table of 7: all four keys hash to 1, so they are stored at 1, 2, 3 and 4.", "MP1", "15, 22, 36 and 8 all leave remainder 1"],
              ["Table of 11: 15 → 4 and 22 → 0.", "MP2", "Worked out again from the key"],
              ["36 → 3 and 8 → 8.", "MP3", "No collisions"],
              ["Every key is now at its calculated location, so each is found by examining one location; before, finding 8 meant examining four.", "MP4", "The gain is in the searches"]] },
          { v: "F", t: "Collisions kept in linked lists", m: 3,
            q: "A hash table has 5 locations and the hash function `Key MOD 5`. Each location holds a linked list of the records that hash to it, and new records are added to the end of the list. The keys 12, 7, 30, 22, 18 and 45 are added in order. State the contents of the table, and one disadvantage of this method when the lists become long.",
            steps: [["Location 0: 30, 45. Location 1: empty.", "MP1", ""],
              ["Location 2: 12, 7, 22. Location 3: 18. Location 4: empty.", "MP2", "Three keys leave remainder 2"],
              ["Finding a record becomes a linear search along its list, so the advantage of going directly to the record is lost (and memory is needed for the pointers).", "MP3", "One disadvantage is enough"]] }
        ] }
    ],
    practice: [
      [1, 1, "State what is meant by a collision in a hash table.", ["Two different keys produce the same hash value / the same location (1)"], { arch: "cs.hash-table" }],
      [1, 1, "A hash table has 23 locations and the hash function `Key MOD 23`. Calculate the location for the key 200.", ["$200 = 8 \\times 23 + 16$, so 16 (1)"], { arch: "cs.hash-apply" }],
      [1, 1, "A gym stores a record for each member, with the fields MemberNumber, Surname, Postcode and JoinDate. State which field should be hashed, and why.", ["MemberNumber, because it is unique to each record (1)"], { arch: "cs.hash-table" }],
      [2, 4, "A hash table has 9 locations, indexed from 0, and is empty. The hash function is `Key MOD 9` and collisions are handled by using the next free location, wrapping round if necessary. The keys 26, 50, 14 and 35 are added in that order. State where each is stored.", ["26 MOD 9 = 8 → location 8 (1)", "50 MOD 9 = 5 → location 5 (1)", "14 MOD 9 = 5, collision → location 6 (1)", "35 MOD 9 = 8, collision → wraps round to location 0 (1)"], { arch: "cs.hash-apply" }],
      [2, 3, "The function shown calculates a hash value for a code. `ORD` returns a character's ASCII code: \"B\" is 66 and \"7\" is 55. Trace the call `Hash(\"B7\")` by stating the values taken by `Total` and the value returned.", ["`Total` is 0, then $(0 \\times 5 + 66)$ MOD 17 = 15 (1)", "then $(15 \\times 5 + 55)$ MOD 17 = 130 MOD 17 = 11 (1)", "11 is returned (1)"], { arch: "cs.hash-apply", code: ["FUNCTION Hash(Code)", "  Total ← 0", "  FOR i ← 0 TO LEN(Code) - 1", "    Total ← (Total * 5 + ORD(Code[i])) MOD 17", "  ENDFOR", "  RETURN Total", "ENDFUNCTION"] }],
      [2, 2, "A shop's product codes are 20, 30, 40, 60 and 80. Explain why `Code MOD 10` is a poor hash function for these codes, and show that `Code MOD 11` is better.", ["Every code hashes to 0, so every record after the first causes a collision (1)", "MOD 11 gives 9, 8, 7, 5 and 3: all different, so no collisions (1)"], { arch: "cs.hash-apply" }],
      [2, 2, "Each location of a hash table stores the key as well as the rest of the record. Explain why the key must be stored.", ["Two keys can hash to the same location (or a record may have been moved by a collision), so the record found there might not be the one wanted (1)", "The stored key is compared with the key being looked for to check (1)"], { arch: "cs.hash-table" }],
      [3, 5, "`Table` is an array of `Size` integers, in which −1 means that a location is empty. Write a pseudo-code algorithm that adds the integer `Key` to this hash table, using `Key MOD Size` and the next free location. The table is never full.", ["`Pos ← Key MOD Size` (1)", "`WHILE Table[Pos] <> -1` (1)", "`Pos ← Pos + 1` inside the loop (1)", "wrapping round, e.g. `Pos ← (Pos + 1) MOD Size` (1)", "`Table[Pos] ← Key` after the loop (1)"], { arch: "cs.hash-apply" }],
      [3, 4, "A postal service must (i) find a parcel from its tracking number thousands of times a minute, and (ii) print all the parcels in order of tracking number once a day. Explain how suitable a hash table is for each task, and what other structure would make the second task easier.", ["(i) Very suitable: the tracking number is hashed to give the parcel's location directly, without a search (1)", "(ii) Not suitable: records are placed by hash value, so they are in no useful order (1)", "and would have to be collected and sorted each day (1)", "A sorted array / binary search tree (read with an in-order traversal) gives them in order (1)"], { arch: "cs.hash-table" }]
    ]
  };

  /* ================= 4.2.7.1 Dictionaries ================= */
  L["4.2.7.1"] = {
    archetypes: [
      { id: "cs.dictionary-adt", title: "Dictionaries: key–value pairs and what they are used for", match: "key-value|key–value|dictionary data (structure|type)",
        rules: ["A dictionary is a collection of key–value pairs in which a value is accessed by its KEY, not by its position.",
          "Say what the key is and what the value is in THIS scenario: that is where the marks are.",
          "Keys are unique; values can repeat, and can themselves be lists.",
          "Information retrieval: word → number of times it appears, or word → list of the documents that contain it.",
          "Usually implemented as a hash table: the key is hashed to give direct access to the value."],
        traps: [{ text: "This is not dictionary-based compression (Paper 2). There, a dictionary replaces repeated patterns with codes; here it is a general data type for looking values up by key." }],
        variations: [
          { v: "A", t: "What the pairs are here", m: 3,
            q: "A swimming pool's program records which member is using each locker. Members ask staff \"Whose locker is C14?\" many times a day. Explain how a dictionary could store this data, and why it suits the task.",
            steps: [["Each entry is a key–value pair: the key is the locker number, for example \"C14\".", "MP1", "The key is what you look things up BY; each locker is unique"],
              ["The value is the member using that locker, such as their name or member number.", "MP2", ""],
              ["Given a locker number, the member is accessed directly through the key, without searching through all the lockers.", "MP3", "Tied to the question that staff ask"]],
            trap: "Making the member the key would answer the opposite question (\"Which locker does Ada have?\")." },
          { v: "B", t: "A document as a dictionary", m: 2,
            try: [{ "grid": { "cols": ["Key", "Value"], "rows": [["one", "1"], ["potato", "3"], ["two", "1"], ["three", "1"], ["four", "1"]], "given": [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], "cap": "\"One potato, two potato, three potato, four\", ignoring case and punctuation." } }],
            q: "Show the dictionary that represents the document \"The bee sees the tree; the tree sees the bee\" for information retrieval. Ignore letter case and punctuation.",
            steps: [["The keys are the four different words: the, bee, sees, tree.", "MP1", "Each word once, however often it appears"],
              ["{'bee': 2, 'sees': 2, 'the': 4, 'tree': 2}", "MP2", "All four counts correct. The order of the pairs does not matter"]],
            trap: "Listing 'The' and 'the' separately ignores the instruction about letter case." },
          { v: "C", t: "An index for a search", m: 3,
            ctx: "Three recipes contain these words. Recipe 1: tomato basil pasta. Recipe 2: tomato onion soup. Recipe 3: basil onion tomato.",
            q: "Describe a dictionary that lets a program find quickly all the recipes containing a given word, giving its contents for the words tomato, basil and onion. Then explain how it is used to find the recipes that contain both basil and onion.",
            steps: [["The key is a word and the value is the list of the recipes that contain it.", "MP1", "The values are lists"],
              ["tomato → [1, 2, 3], basil → [1, 3], onion → [2, 3].", "MP2", "One entry for each word"],
              ["Look up basil and onion, and keep the recipes that are in both lists: only recipe 3. The text of the recipes is not searched.", "MP3", "Two look-ups and an intersection"]] },
          { v: "D", t: "Choose a suitable key", m: 2,
            q: "A school wants a dictionary whose values are students' records. A developer suggests using the student's surname as the key. Explain why this is unsuitable and suggest a better key.",
            steps: [["Keys must be unique, but two students can share a surname; adding the second would replace the record of the first.", "MP1", "What actually goes wrong"],
              ["The student's admission number (or any identifier that is different for every student).", "MP2", "A. email address, unique candidate number"]] },
          { v: "E", t: "Dictionary or array", m: 3,
            q: "A currency app stores the exchange rate for each of 160 three-letter codes such as GBP and JPY. Compare finding a rate in a dictionary with finding it in an unsorted array of records, each holding a code and a rate.",
            steps: [["In the array, the codes are compared one after another, a linear search of up to 160 records.", "MP1", "The code is not an index"],
              ["In the dictionary, the code is the key and the rate is the value, so the rate is accessed from the code directly.", "MP2", ""],
              ["With a hash table behind the dictionary, the time hardly changes as more currencies are added, but the time for the linear search grows with the number of records.", "MP3", "O(1) on average against O(n)"]] }
        ] },
      { id: "cs.dictionary-code", title: "Trace or write a program that uses a dictionary", match: "(trace|write|amend|build).*dictionary",
        rules: ["Assigning to a key that exists REPLACES its value; assigning to a new key adds a pair.",
          "Test that a key exists before you read it: in C#, `d.ContainsKey(k)`. Reading a missing key throws a KeyNotFoundException.",
          "The counting pattern: key already there → add 1 to its value; not there → add it with the value 1.",
          "Finding a key from a VALUE means searching every pair: the dictionary only works quickly in one direction."],
        traps: [{ text: "Writing a second pair for a key that is already there (red: 2, red: 6) when tracing. A key appears once, with its latest value." }],
        variations: [
          { v: "A", t: "Trace the operations", m: 3,
            code: ["D ← {\"red\": 2, \"blue\": 5}", "D[\"green\"] ← 4", "D[\"red\"] ← D[\"red\"] + D[\"green\"]", "DELETE D[\"blue\"]", "D[\"green\"] ← D[\"green\"] - 1"],
            q: "State the contents of the dictionary `D` after the third line and after the last line.",
            steps: [["After line 2, green is added with the value 4.", "MP1", "A new key adds a pair"],
              ["After line 3: {red: 6, blue: 5, green: 4}.", "MP2", "2 + 4 replaces the 2"],
              ["At the end: {red: 6, green: 3}.", "MP3", "The whole blue pair has gone; red is not worked out again when green changes"]] },
          { v: "B", t: "Count with a dictionary in C#", m: 4,
            q: "The string array `votes` holds the name of the candidate chosen by each voter. The candidates' names are not known in advance. Write C# statements that create a dictionary holding the number of votes for each candidate.",
            steps: [["`var tally = new Dictionary<string, int>();`", "MP1", "Key type string, value type int"],
              ["`foreach (string name in votes)`", "MP2", "Every vote once"],
              ["`if (tally.ContainsKey(name)) tally[name]++;`", "MP3", "A candidate already met"],
              ["`else tally[name] = 1;`", "MP4", "The first vote for a new candidate counts as 1, not 0"]],
            methods: [{ name: "ContainsKey, then add", rec: true, when: "The pattern as you would describe it in words, and a mark for each branch.", lines: [["`var tally = new Dictionary<string, int>();`", "MP1"], ["`foreach (string name in votes)`", "MP2"], ["`if (tally.ContainsKey(name)) tally[name]++;`", "MP3"], ["`else tally[name] = 1;`", "MP4"]] },
              { name: "Start at 0, then always add", when: "One update line that every vote uses.", slip: "Setting the new key to 1 here and then adding 1 counts the first vote twice.", lines: [["`var tally = new Dictionary<string, int>();`", "MP1"], ["`foreach (string name in votes)`", "MP2"], ["`if (!tally.ContainsKey(name)) tally[name] = 0;`", "MP3"], ["`tally[name] = tally[name] + 1;`", "MP4"]] }] },
          { v: "C", t: "What happens to a missing key", m: 3,
            code: ["var price = new Dictionary<string, int>", "    { [\"tea\"] = 3, [\"milk\"] = 2, [\"bread\"] = 1 };", "string[] basket = { \"tea\", \"milk\", \"jam\", \"tea\" };", "int total = 0, unknown = 0;", "foreach (string item in basket)", "{", "    if (price.ContainsKey(item)) total += price[item];", "    else unknown++;", "}", "Console.WriteLine(total + \" \" + unknown);"],
            q: "State the output of this C# program, and explain what would happen if the loop contained only `total += price[item];`.",
            steps: [["The total is 3 + 2 + 3 = 8.", "MP1", "Tea is in the basket twice; bread is never bought"],
              ["The output is `8 1`: jam is not a key, so it is counted as unknown.", "MP2", ""],
              ["The program would throw an exception (KeyNotFoundException) when it reached jam, because there is no value to return for that key.", "MP3", "A. \"it would crash\", with the reason"]] },
          { v: "D", t: "Look-up in the other direction", m: 3,
            ctx: "A substitution cipher is held in a dictionary in which each plaintext letter is a key and its ciphertext letter is the value, for example {'A': 'Q', 'B': 'M', 'C': 'Z', …}.",
            q: "Explain why this dictionary is good for encrypting a message but poor for decrypting one, and describe how a program could make decryption just as quick.",
            steps: [["To encrypt, each plaintext letter is a key, so its ciphertext letter is accessed directly.", "MP1", ""],
              ["To decrypt, the ciphertext letter is a value, so the pairs must be searched one after another to find the key it belongs to.", "MP2", "A dictionary is indexed by key only"],
              ["Build a second dictionary with the pairs reversed, {'Q': 'A', 'M': 'B', 'Z': 'C', …}, by looping once through the first. This works because no two letters share the same ciphertext letter.", "MP3", "Unique values can become keys"]] }
        ] }
    ],
    practice: [
      [1, 1, "State how a value is accessed in a dictionary.", ["By using its associated key (1)"], { arch: "cs.dictionary-adt" }],
      [1, 1, "The dictionary {'Leeds': 'A', 'York': 'B', 'Hull': 'A'} is valid even though 'A' appears twice. Explain why.", ["'A' is a value, and values can repeat; only the keys must be unique (1)"], { arch: "cs.dictionary-adt" }],
      [1, 2, "Show the dictionary that represents the text \"No news is good news\" as word counts, ignoring letter case.", ["Four keys: no, news, is, good (1)", "{'good': 1, 'is': 1, 'news': 2, 'no': 1} (1)"], { arch: "cs.dictionary-adt" }],
      [2, 2, "A dictionary `Seats` holds {\"stalls\": 40, \"circle\": 12}. State its contents after the three statements are carried out in order.", ["stalls becomes 37 (1)", "{\"stalls\": 37, \"circle\": 0, \"box\": 6}: circle is still there, with the value 0 (1)"], { arch: "cs.dictionary-code", code: ["Seats[\"stalls\"] ← Seats[\"stalls\"] - 3", "Seats[\"box\"] ← 6", "Seats[\"circle\"] ← 0"] }],
      [2, 3, "A weather app must show the forecast for a town as soon as its name is typed. Explain how a dictionary implemented as a hash table makes this possible.", ["The town's name is the key and its forecast is the value (1)", "The name is hashed to give the location of the forecast (1)", "so it is accessed directly, without searching through the other towns (1)"], { arch: "cs.dictionary-adt" }],
      [3, 4, "The dictionary `stock` (`Dictionary<string, int>`) holds the number of each product in a shop. Write a C# subroutine that takes `stock`, a product name and a quantity. If the product exists and there is enough of it, the subroutine reduces the stock and returns true; otherwise it changes nothing and returns false.", ["Subroutine with the three parameters, returning a `bool` (1)", "`if (stock.ContainsKey(product) && stock[product] >= quantity)`: the key is tested first (1)", "`stock[product] -= quantity; return true;` inside the selection (1)", "`return false;` otherwise, with nothing changed (1)"], { arch: "cs.dictionary-code" }],
      [3, 3, "A search engine holds a dictionary for each web page, giving the number of times each word appears on it. A user searches for \"solar\". Explain how the dictionaries can be used to rank the pages, and why the search engine would in practice also hold a single dictionary from words to pages.", ["Look up \"solar\" in each page's dictionary; a page without the key does not contain the word (1)", "Pages with a higher count are ranked higher (1)", "The single dictionary has the word as its key and a list of pages as its value, so only one look-up is needed instead of one for every page (1)"], { arch: "cs.dictionary-adt" }]
    ]
  };
})();

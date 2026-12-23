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
})();

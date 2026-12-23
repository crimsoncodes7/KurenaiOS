/* Kurenai OS — js/data/exams/aqa-7517-1-41a.js
   AQA 7517 Paper 1, the full Companion (roadmap 5.8; invariant 130):
   4.1.1 Programming, part A: 4.1.1.1–3 and 4.1.1.6–9 (types, constructs, operations, constants, strings, random numbers, exceptions).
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

  /* ================= 4.1.1.1 Data types ================= */
  L["4.1.1.1"] = {
    archetypes: [
      { id: "cs.data-type-choice", title: "Choose the most appropriate data type, with a reason", match: "appropriate data type",
        rules: ["Use a name from the specification: integer, real/float, Boolean, character, string, date/time, pointer/reference, record, array. The C# names (`int`, `double`, `bool`) score too.",
          "Ask what the program will DO with the value. No arithmetic (a code, a reference number)? Then it is a string, even if it is all digits.",
          "Counted, so always whole: integer. Measured, so it can have a fractional part: real. Two states only: Boolean. One symbol: character.",
          "Give a reason that comes from the data: \"a mass can have a fractional part\". \"Because it is a number\" does not choose between integer and real."],
        traps: [{ text: "\"Number\" and \"decimal number\" as data types. A mark scheme wants integer or real/float." },
          { text: "Choosing integer for a code made of digits. Leading zeros are lost: 0042 is stored as 42." }],
        variations: [
          { v: "A", t: "One type for each value", m: 5,
            q: "A blood-donation service stores these values about each donor. State the most appropriate data type for each.\n\n(i) the number of times the donor has given blood\n(ii) the volume given at the last visit in litres, for example 0.47\n(iii) whether the donor is allowed to give blood today\n(iv) the donor number, for example `0048213`\n(v) when the next appointment starts",
            steps: [["(i) Integer", "MP1", "Counted: always whole"],
              ["(ii) Real / float", "MP2", "Measured: it has a fractional part. A. double, decimal"],
              ["(iii) Boolean", "MP3", "Exactly two states"],
              ["(iv) String", "MP4", "No arithmetic, and the leading zeros must be kept. R. integer"],
              ["(v) Date/time", "MP5", "It can then be compared with the time now. NE. string"]] },
          { v: "B", t: "Explain why a chosen type does not work", m: 3,
            q: "A bicycle lock has a four-digit code from 0000 to 9999. A programmer stores the code as an integer. State what is output if the code 0042 is stored and then displayed, explain why, and state a more appropriate data type.",
            steps: [["42 is output.", "MP1", ""],
              ["An integer stores only the value; zeros at the front do not change the value, so they are not stored.", "MP2", "The reason, not only \"it goes wrong\""],
              ["String (or an array of four characters).", "MP3", "A code is never added or multiplied"]] },
          { v: "C", t: "Correct the declarations", m: 4,
            code: ["int length = 12.5;", "char berth = \"K7\";", "bool paid = \"true\";", "string flag = 'M';"],
            q: "None of these four C# declarations from a marina's program will compile. The values are correct. For each one, state what must be changed.",
            steps: [["`length` must be a real type: `double length = 12.5;`", "MP1", "12.5 has a fractional part. A. float / decimal with the right suffix"],
              ["`berth` must be a string: `string berth = \"K7\";`", "MP2", "Two characters do not fit in a `char`"],
              ["The quotation marks must go: `bool paid = true;`", "MP3", "`\"true\"` is a string of four characters; `true` is a Boolean value"],
              ["Double quotation marks are needed: `string flag = \"M\";`", "MP4", "A. `char flag = 'M';` Single quotation marks make a character"]] },
          { v: "D", t: "Real numbers and money", m: 3,
            code: ["double sticker = 0.7;", "double pen = 0.1;", "Console.WriteLine(sticker + pen == 0.8);"],
            q: "The prices in this till program are in pounds. State what is output, explain why, and state one change to the data type that would give the expected result.",
            steps: [["`False`", "MP1", ""],
              ["0.7 and 0.1 cannot be represented exactly in binary floating point, so the total is very slightly different from 0.8 (a rounding error).", "MP2", "The program holds 0.7999999999999999"],
              ["Use `decimal` for all of the values // store whole pence in an integer.", "MP3", "0.7m + 0.1m == 0.8m is `True`"]],
            trap: "Changing `double` to `float` does not solve it: `float` is binary floating point as well." }
        ] },
      { id: "cs.data-type-meaning", title: "Explain what a data type or a pointer is", match: "data type|pointer",
        rules: ["A data type fixes three things: the values that can be stored, the memory used and the operations allowed.",
          "A pointer (reference) stores the memory ADDRESS of an object, not the object.",
          "Objects made with `new` are created while the program runs (dynamically). Count the `new`s to count the objects.",
          "Copy a reference and there are two names for ONE object. Copy an integer and there are two separate values."],
        traps: [{ text: "\"A pointer stores an object.\" It stores the object's address: that is why two pointers can lead to the same object." }],
        variations: [
          { v: "A", t: "The same bits, two types", m: 3,
            q: "One byte in memory contains 01001011. In one program it is output as `75` and in another it is output as `K`. Explain how this is possible, and state one other thing that the data type of a variable determines.",
            steps: [["The bit pattern has no meaning of its own: the data type decides how it is interpreted.", "MP1", ""],
              ["As an integer it is 64 + 8 + 2 + 1 = 75; as a character it is the one with character code 75, which is `K`.", "MP2", "Applies the idea to both outputs"],
              ["The amount of memory used // the operations that can be carried out // the range of values.", "MP3", "Any one"]] },
          { v: "B", t: "Trace two references", m: 4,
            ctx: "`Buoy` is a class with one public integer attribute, `Depth`.",
            code: ["Buoy a = new Buoy();", "a.Depth = 12;", "Buoy b = a;", "b.Depth = 20;", "int x = a.Depth;", "int y = x;", "y = 5;", "b = new Buoy();", "b.Depth = 7;"],
            q: "State the values of `a.Depth`, `b.Depth`, `x` and `y` after this C# code has been executed.",
            steps: [["`a.Depth` is 20", "MP1", "`b = a` copied the address, so `b.Depth = 20` changed the one object that both names refer to"],
              ["`b.Depth` is 7", "MP2", "The second `new` made another object, and only `b` refers to it"],
              ["`x` is 20", "MP3", "A copy of the value at that moment"],
              ["`y` is 5", "MP4", "Integers are copied, so changing `y` did not change `x`"]],
            trap: "Answering 12 for `a.Depth` treats `Buoy b = a;` as a copy of the object. Only one object exists until the last `new`." },
          { v: "C", t: "Why a structure needs pointers", m: 3,
            q: "A program models a goods train. Each truck is an object with two attributes, `Cargo` and `Next`. Trucks are added while the program is running. State what is stored in `Next`, explain why a pointer/reference data type is suitable for it, and state what `Next` holds for the last truck.",
            steps: [["The memory address of the next truck object.", "MP1", "NE. \"the next truck\""],
              ["Trucks are created while the program runs (dynamically), so their addresses are not known in advance; a pointer can be given the address when the object is made.", "MP2", ""],
              ["A null value: it points to no object.", "MP3", "A. None / nil"]] }
        ] },
      { id: "cs.user-defined-type", title: "Define and use a user-defined data type", match: "user-defined|record definition",
        rules: ["A user-defined type is built by the PROGRAMMER from types that the language already has.",
          "Record: several fields of different types under one name. Enumerated type: a short list of named values.",
          "Defining a type stores nothing. You must then declare a variable of that type.",
          "Reach one field with a dot. In an array of records the index comes first: `hives[2].Number`."],
        traps: [{ text: "Writing `Hive.Number = 14` after `struct Hive { … }`. `Hive` is the type; the value goes into a variable of that type, such as `h.Number`." }],
        variations: [
          { v: "A", t: "Define the record, then use it", m: 5,
            q: "A beekeeper records four things about each hive: its number, the honey taken from it in kilograms, whether it has a queen, and the date it was last checked.\n\nWrite C# code that defines a user-defined type called `Hive` for this data, declares an array called `hives` that can hold 30 of them, and stores the number 14 in the first one.",
            steps: [["The type is defined with the correct name: `public struct Hive { … }`", "MP1", "A. `class` or `record`"],
              ["Fields for the number (`int`) and the honey (`double`).", "MP2", ""],
              ["Fields for the queen (`bool`) and the date (`DateTime`).", "MP3", ""],
              ["`Hive[] hives = new Hive[30];`", "MP4", "An array whose elements are records"],
              ["`hives[0].Number = 14;` The finished code:\n\n```cs\npublic struct Hive\n{\n    public int Number;\n    public double HoneyKg;\n    public bool HasQueen;\n    public DateTime LastChecked;\n}\n\nHive[] hives = new Hive[30];\nhives[0].Number = 14;\n```", "MP5", "Index, then dot, then field. If `Hive` is a class, `hives[0] = new Hive();` is needed first"]] },
          { v: "B", t: "Loop through an array of records", m: 4,
            q: "`hives` is an array of `Hive` records. Each record has a Boolean field `HasQueen` and a real field `HoneyKg`. Write C# code that outputs the total honey taken from the hives that have a queen.",
            steps: [["A real total is set to 0 before the loop: `double total = 0;`", "MP1", "R. `int`"],
              ["A loop that visits every element: `for (int i = 0; i < hives.Length; i++)`", "MP2", "A. `foreach (Hive h in hives)`"],
              ["`if (hives[i].HasQueen)`", "MP3", "Index and field in the right order. A. `== true`"],
              ["`total += hives[i].HoneyKg;` inside the selection, and `Console.WriteLine(total);` after the loop.", "MP4", ""]] },
          { v: "C", t: "Why an enumerated type?", m: 3,
            code: ["enum Tide { Low, Rising, High, Falling }", "", "Tide now = Tide.High;", "Console.WriteLine(now);"],
            q: "A harbour program used the integers 0 to 3 for the state of the tide. It now uses the type `Tide`. State what the program outputs, explain why `Tide` is a user-defined type, and give one advantage of using it instead of the integers.",
            steps: [["`High`", "MP1", ""],
              ["It was defined by the programmer; it is not one of the types that the language provides.", "MP2", ""],
              ["The code is easier to read, because `Tide.High` says what 2 does not // the compiler will not accept a value such as 9 by accident.", "MP3", "One advantage"]] },
          { v: "D", t: "A record or an array?", m: 3,
            q: "A program stores the name (text), the age (a whole number) and the finishing time (in seconds, with a fractional part) of one marathon runner. Explain why one array is not suitable for these three values but a record is, and describe how the program could store 500 runners.",
            steps: [["All the elements of an array have the same data type, but these three values have different types.", "MP1", ""],
              ["A record groups fields of different types under one name.", "MP2", "Also: each field has a name instead of an index number"],
              ["An array of 500 runner records.", "MP3", "A. list of records. Each element is one whole record"]] }
        ] }
    ],
    practice: [
      [1, 1, "State the most appropriate data type for a variable that holds the number of people on a fairground ride.", ["Integer (1)"], { arch: "cs.data-type-choice" }],
      [1, 2, "An aquarium's program stores the temperature of a tank as an integer. State a more appropriate data type and explain why.", ["Real / float (1)", "A temperature is measured, so it can have a fractional part, such as 24.6, which an integer cannot store (1)"], { arch: "cs.data-type-choice" }],
      [1, 1, "State what is stored in a variable of a pointer (reference) data type.", ["The memory address of a data item / object (1)"], { arch: "cs.data-type-meaning" }],
      [2, 3, "State what each of these C# statements outputs. All three contain a 7 and a 1, but the data types are different.", ["56 (1)", "71 (1)", "8 (1)"], { arch: "cs.data-type-meaning", ctx: "The character code of `'7'` is 55. In C#, a `char` that is added to an integer is treated as its character code.", code: ["Console.WriteLine('7' + 1);", "Console.WriteLine(\"7\" + 1);", "Console.WriteLine(7 + 1);"] }],
      [2, 3, "In C#, a variable of an array type holds a reference to the array. State the values of `m[0]`, `n[0]` and `k` after this code has been executed.", ["`m[0]` is 50 (1)", "`n[0]` is 50: `m` and `n` refer to the same array (1)", "`k` is 1: an integer is copied, so `m[0]` does not change (1)"], { arch: "cs.data-type-meaning", code: ["int[] m = { 3, 8 };", "int[] n = m;", "n[0] = 50;", "int k = m[0];", "k = 1;"] }],
      [2, 3, "A programmer needs a type for one entry in a bakery's order book: the customer's name, the number of loaves and whether the order has been collected. Write a C# definition of a suitable user-defined type called `Order`.", ["A `struct`, `class` or `record` with the name `Order` (1)", "A string field for the name and an integer field for the loaves (1)", "A Boolean field for collected (1)"], { arch: "cs.user-defined-type" }],
      [3, 3, "`orders` is an array of `Order` records, each with an integer field `Loaves` and a Boolean field `Collected`. The code should output the number of loaves still waiting to be collected. Describe the two errors and write the corrected loop body.", ["The fields belong to an element, not to the type / the array: `orders[i]` is needed in place of `Order` (1)", "The condition is the wrong way round: it adds the loaves that HAVE been collected (1)", "`if (!orders[i].Collected) waiting += orders[i].Loaves;` (1)"], { arch: "cs.user-defined-type", code: ["int waiting = 0;", "for (int i = 0; i < orders.Length; i++)", "{", "    if (Order.Collected) waiting += Order.Loaves;", "}", "Console.WriteLine(waiting);"] }],
      [3, 4, "`Truck` is a class with the attributes `Cargo` (a string) and `Next` (a reference to a `Truck`). State the output of this code, state how many `Truck` objects it creates, and explain the first value that is output.", ["First line `salt` (1)", "Second line `True` (1)", "2 objects: one for each `new` (1)", "`r` refers to the same object as `p`, so `r.Next` is the object that `q` refers to, and changing its cargo changes `q.Cargo` (1)"], { arch: "cs.data-type-meaning", code: ["Truck p = new Truck();", "p.Cargo = \"coal\";", "Truck q = new Truck();", "q.Cargo = \"grain\";", "p.Next = q;", "Truck r = p;", "r.Next.Cargo = \"salt\";", "Console.WriteLine(q.Cargo);", "Console.WriteLine(q.Next == null);"] }]
    ]
  };
})();

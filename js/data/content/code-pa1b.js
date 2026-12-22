/* Kurenai OS — data/content/code-pa1b.js
   Code · the data-analysis track, PA1.5–1.8 "Working with data in pandas"
   (docs/code-plan.md, docs/python-plan.md).

   pandas runs in the app's Python. Every table here is made up for the
   lesson. Print small tables and rounded numbers only.                    */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var P = function (s) { return String.raw(s).replace(/^\n/, "").replace(/\s+$/, ""); };
  function run(id, cap, src, stdin, fs) { var r = { id: id, cap: cap, src: src, stdin: stdin || "" }; if (fs) r.fs = fs; return { run: r }; }
  function page(t) { return { page: t }; }
  function pick(r, list) { return list[r(list.length)]; }
  function some(r, n, lo, hi) { var o = []; for (var i = 0; i < n; i++) o.push(lo + r(hi - lo + 1)); return o; }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(s); }, msg: msg }; }
  function avoid(re, msg, id) { return { id: id || "avoid", test: function (s) { return !re.test(s); }, msg: msg }; }

  /* ================================================================
     PA1.5 Cleaning a messy table
     ================================================================ */
  var SALES = "order,day,item,qty,price\n101,2026-03-02,apple,2,0.40\n102,2026-03-02, Apple ,1,0.40\n103,2026-03-03,juice,,0.90\n104,2026-03-03,juice,two,0.90\n104,2026-03-03,juice,two,0.90\n105,2026-03-32,flapjack,3,0.75\n106,2026-03-04,FLAPJACK,-1,0.75\n107,2026-03-05,apple,400,0.40\n108,2026-03-05,juice,1,n/a\n";
  var T = { "sales.csv": SALES };

  K.add({ concepts: {
    "pd-missing": { name: "Missing values", lesson: "PA1.5", about: "count them, then drop or fill" },
    "pd-dups": { name: "Repeated rows", lesson: "PA1.5", about: "duplicated and drop_duplicates" },
    "pd-coerce": { name: "Fixing types and values", lesson: "PA1.5", about: "to_numeric, to_datetime, impossible values" }
  } });

  K.lesson("PA1.5", {
    notes: [
      page("The problem it solves"),
      { ul: [ "Real files are untidy: gaps, repeated lines, words where numbers should be, values that cannot be true.", "Sums and means run anyway, and give wrong answers without complaint.", "**Cleaning** means finding each fault, deciding what to do, and writing the decision down." ] },
      page("Core idea"),
      { ul: [
        "Look first: `dtypes`, `isna`, `duplicated`, and the odd values.",
        "Then fix one kind of fault at a time.",
        "`sales.csv` is a made-up tuck shop's order log, with faults put in on purpose."
      ] },
      run("look", "what did the load make of it?", P`
import pandas as pd

df = pd.read_csv("sales.csv")
print(df.dtypes)
print(df.to_string(index=False))`, "", T),
      { ul: [ "`qty` is `str`, so one value in it is not a number.", "`day` is `str` too. `price` loaded as numbers, and `n/a` became `NaN`." ] },
      page("Rules"),
      { ul: [
        "`df.isna()` is True where a value is missing. `.sum()` counts them by column.",
        "`NaN` (\"not a number\") is pandas's usual mark for a gap. `NaN == NaN` is False, so never test with `==`.",
        "`df.duplicated()` is True for a row that repeats an **earlier** row in every column.",
        "`errors=\"coerce\"` turns what cannot be converted into a gap, instead of raising an error.",
        "These methods return a new table or column. Keep the result: `df = df.drop_duplicates()`."
      ] },
      run("counts", "where are the gaps?", P`
import pandas as pd

df = pd.read_csv("sales.csv")
print(df.isna().sum().to_dict())
print(df[df.isna().any(axis=1)].to_string(index=False))`, "", T),
      { ul: [ "`any(axis=1)` asks, row by row, whether any column is True." ] },
      run("dups", "repeated rows", P`
import pandas as pd

df = pd.read_csv("sales.csv")
print(df.duplicated().sum())
print(df[df.duplicated(keep=False)].to_string(index=False))
df = df.drop_duplicates()
print(len(df))`, "", T),
      { ul: [ "`keep=False` marks every copy, so you can see them all.", "Without it, the first copy counts as the original." ] },
      run("subset", "repeated in one column", P`
import pandas as pd

df = pd.read_csv("sales.csv")
print(df.duplicated(subset=["day", "item"]).sum())
print(df.drop_duplicates(subset="order", keep="last").shape)`, "", T),
      { ul: [ "`subset` says which columns must match.", "Choose with care: two orders of juice on one day are not a mistake." ] },
      page("Variations"),
      { h: "Numbers from text" },
      run("numeric", "coerce, then see what was lost", P`
import pandas as pd

df = pd.read_csv("sales.csv")
qty = pd.to_numeric(df["qty"], errors="coerce")
lost = df["qty"].notna() & qty.isna()
print(df.loc[lost, ["order", "qty"]].to_string(index=False))
print(qty.tolist())`, "", T),
      { ul: [ "A gap made by `coerce` looks like any other. Compare with the original to see what you lost." ] },
      { h: "Dates from text" },
      run("dates", "an impossible date becomes NaT", P`
import pandas as pd

df = pd.read_csv("sales.csv")
day = pd.to_datetime(df["day"], format="%Y-%m-%d", errors="coerce")
print(df.loc[day.isna(), ["order", "day"]].to_string(index=False))`, "", T),
      { ul: [ "`NaT` (\"not a time\") is the gap in a date column.", "Give `format` so that no date is guessed at." ] },
      { h: "A type for whole numbers with gaps" },
      run("astype", "int cannot hold a gap; Int64 can", P`
import pandas as pd

s = pd.Series([2.0, 1.0, None, 3.0])
print(s.dtype)
whole = s.astype("Int64")
print(whole.dtype)
print(whole.tolist())
print(whole.sum(), s.fillna(0).astype("int64").tolist())`),
      { ul: [ "`Int64`, with a capital I, is pandas's whole-number type that allows gaps, shown as `<NA>`." ] },
      { h: "Drop or fill" },
      run("drop", "dropna can look at chosen columns", P`
import pandas as pd

df = pd.read_csv("sales.csv")
print(len(df))
print(len(df.dropna()))
print(len(df.dropna(subset=["price"])))`, "", T),
      run("fill", "fill with a value you can defend", P`
import pandas as pd

price = pd.Series([0.40, None, 0.90, 0.90])
print(price.mean().round(2))
print(price.fillna(price.median()).tolist())
print(price.fillna(0).mean().round(2))`),
      { ul: [ "`mean` skips gaps. Filling with 0 lowers it, so 0 must mean something real." ] },
      { h: "Tidy text" },
      run("text", "one item, several spellings", P`
import pandas as pd

df = pd.read_csv("sales.csv")
print(df["item"].value_counts().to_dict())
item = df["item"].str.strip().str.lower()
print(item.value_counts().to_dict())`, "", T),
      { h: "Impossible values" },
      run("range", "a rule about the real world", P`
import pandas as pd

df = pd.read_csv("sales.csv")
qty = pd.to_numeric(df["qty"], errors="coerce")
bad = qty.notna() & ~qty.between(1, 20)
print(df.loc[bad, ["order", "item", "qty"]].to_string(index=False))
df.loc[bad, "qty"] = None
print(df["qty"].isna().sum())`, "", T),
      { ul: [ "pandas cannot know that -1 apples is impossible. You state the rule.", "Here: an order is for 1 to 20 things." ] },
      page("Under the hood"),
      { ul: [ "A column has one type. One word in a column of numbers makes the whole column text.", "That is why `qty` loaded as `str`. Sorting text compares characters, not sizes, so `\"400\"` comes before `\"9\"`." ] },
      run("order", "text sorts by characters", P`
import pandas as pd

s = pd.Series(["9", "10", "400"])
print(s.sort_values().tolist())
print(pd.to_numeric(s).sort_values().tolist())`),
      { h: "A record of what changed" },
      run("record", "a list of what you did, and how much", P`
import pandas as pd

df = pd.read_csv("sales.csv")
log = []

before = len(df)
df = df.drop_duplicates()
log.append(f"removed {before - len(df)} repeated rows")

df["item"] = df["item"].str.strip().str.lower()
log.append("item: stripped and lower case")

qty = pd.to_numeric(df["qty"], errors="coerce")
bad = ~qty.between(1, 20)
log.append(f"qty: {bad.sum()} rows unusable (gap, word or out of range)")
df["qty"] = qty.where(~bad).astype("Int64")

print("\n".join(log))
print(df[["order", "item", "qty"]].to_string(index=False))`, "", T),
      { ul: [ "Keep the raw file untouched and clean a copy, so the work can be repeated and checked." ] },
      page("Pitfalls"),
      { h: "A quote left open — SyntaxError" },
      run("pit-quote", "the name of the value is text", P`
import pandas as pd

df = pd.DataFrame({"qty": ["2", "two"]})
print(pd.to_numeric(df["qty"], errors="coerce))`),
      { h: "A word in a number — ValueError" },
      run("pit-word", "say what to do with it", P`
import pandas as pd

qty = pd.Series(["2", "two"])
print(pd.to_numeric(qty))`),
      { h: "A gap in a whole number — IntCastingNaNError" },
      run("pit-int", "use Int64, or fill first", P`
import pandas as pd

qty = pd.Series([2.0, None])
print(qty.astype(int))`),
      { h: "== never finds a gap" },
      run("pit-nan", "use isna", P`
import numpy as np
import pandas as pd

s = pd.Series([1.0, np.nan])
print((s == np.nan).tolist())
print(s.isna().tolist())`),
      { h: "A result thrown away" },
      run("pit-lost", "the table has not changed", P`
import pandas as pd

df = pd.DataFrame({"n": [1, 1, 2]})
df.drop_duplicates()
print(len(df))`),
      { h: "A day and month swapped" },
      run("pit-day", "the format was not given", P`
import pandas as pd

s = pd.Series(["03/04/2026"])
print(pd.to_datetime(s).dt.month.tolist())
print(pd.to_datetime(s, format="%d/%m/%Y").dt.month.tolist())`),
      { ul: [ "Without `format`, this British date for 3 April was read as 4 March." ] },
      page("Choosing"),
      { table: { head: ["The fault", "A sensible choice"], rows: [["a repeated line", "drop it, after checking it is a copy"], ["a gap in a column you need", "drop the row, or fill it with a value you can defend"], ["a gap in a column you do not need", "leave it"], ["a word for a number", "coerce, then count what was lost"], ["an impossible value", "set it to a gap; do not guess a replacement"], ["a spelling variant", "tidy the text"]] } },
      page("Connections"),
      { ul: [ "**Back:** PA1.2 loading with `na_values`; PA1.4 the `.str` accessor.", "**Next:** PA1.6 sums up a clean table group by group.", "**Elsewhere:** Maths Statistics calls a value far from the rest an **outlier**; here the rule is what the thing can be." ] },
      page("Good practice"),
      { ul: [ "Count before and after every step.", "Say why as well as what: \"qty over 20: the shop sells no more than that\".", "Never edit the raw file by hand." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Count the faults* and *Clean the log*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["gaps by column", "`df.isna().sum()`"], ["drop rows with gaps", "`df.dropna(subset=[\"a\"])`"], ["fill gaps", "`s.fillna(value)`"], ["repeated rows", "`df.duplicated().sum()`"], ["remove them", "`df.drop_duplicates()`"], ["to numbers", "`pd.to_numeric(s, errors=\"coerce\")`"], ["to dates", "`pd.to_datetime(s, format=\"%Y-%m-%d\", errors=\"coerce\")`"], ["whole numbers with gaps", "`s.astype(\"Int64\")`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import pandas as pd
df = pd.DataFrame({"a": [1, 1, 2, 2], "b": [5, 5, 6, 7]})
print(df.duplicated().tolist())
print(len(df.drop_duplicates(subset="a")))`, why: "Only row 1 repeats a whole earlier row, but by column a two values are left.", concepts: ["pd-dups"] },
        { id: "p2", src: P`
import pandas as pd
s = pd.Series([4.0, None, 8.0])
print(s.isna().sum(), s.count(), s.mean())
print(s.fillna(0).mean())`, why: "count and mean leave the gap out; a zero joins the average.", concepts: ["pd-missing"] },
        { id: "p3", src: P`
import pandas as pd
n = pd.to_numeric(pd.Series(["7", "x", "90"]), errors="coerce")
ok = n.where(n.between(0, 50))
print(ok.astype("Int64").tolist())`, why: "x is coerced to a gap, and 90 fails the rule.", concepts: ["pd-coerce"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so that the word becomes a missing value.", src: "import pandas as pd\n\ns = pd.Series([\"5\", \"five\"])\nprint(pd.to_numeric(s, errors=\"@@\").isna().tolist())", out: "[False, True]", answer: "coerce", concepts: ["pd-coerce"] } ],
      bug: [ { id: "b1", q: "It should print 2: the repeated row should be gone.", src: "import pandas as pd\n\ndf = pd.DataFrame({\"n\": [1, 1, 2]})\ndf.drop_duplicates()\nprint(len(df))", out: "2", fixedText: "prints 2", why: "Keep the result: df = df.drop_duplicates().", concepts: ["pd-dups"] } ]
    },
    flashcards: [
      ["How do you count the gaps in each column?", "`df.isna().sum()`"],
      ["Why not `s == np.nan`?", "`NaN` is not equal to anything, itself included. Use `isna`."],
      ["What does `df.duplicated()` mark?", "Rows that repeat an earlier row."],
      ["What does `errors=\"coerce\"` do?", "Turns what cannot be converted into a gap."],
      ["Whole numbers with gaps?", "The `Int64` type."],
      ["Impossible value: what next?", "Make it a gap, or drop the row. Say why."],
      ["Why keep a record of changes?", "So that anyone can check and repeat the cleaning."]
    ],
    quiz: [
      { q: "`df.dropna()` removes…", opts: ["columns with any gap", "rows with every value missing", "rows with any gap", "rows that repeat"], ans: 2, why: "By default, one gap is enough." },
      { q: "`pd.to_datetime([\"2026-02-30\"], errors=\"coerce\")` gives…", opts: ["a missing date", "2 March", "an error", "28 February"], ans: 0, why: "There is no 30 February, so it is NaT." },
      { q: "`df.fillna(0)` on a column of prices…", opts: ["changes df itself", "removes rows", "raises an error", "returns a new table"], ans: 3, why: "Keep the result if you want it." },
      { q: "A column of numbers with one word in it loads as…", opts: ["float64", "str", "Int64", "bool"], ans: 1, why: "One type a column." }
    ]
  });

  K.add({ tasks: {
    "PA1.5-faults": { lesson: "PA1.5", title: "Count the faults", tier: "warm-up", minutes: 12, concepts: ["pd-missing", "pd-dups"], requires: ["py-dict"],
      statement: ["`books.csv` is beside your program: a made-up list of loans with `loan`, `title` and `days`.", "Print the number of repeated rows. Then remove them and print a dictionary of the gaps in each column. Last, print the number of rows that have a `days` value."],
      fs: { "books.csv": "loan,title,days\n1,Dune,7\n2,Emma,\n2,Emma,\n3,,14\n4,Kim,21\n" },
      starter: "import pandas as pd\n",
      examples: [{ stdin: "", out: "1\n{'loan': 0, 'title': 1, 'days': 1}\n3" }],
      hidden: [{ stdin: "", fs: { "books.csv": "loan,title,days\n1,,\n1,,\n1,,\n2,Kim,3\n" }, out: "2\n{'loan': 0, 'title': 1, 'days': 1}\n1" }, { stdin: "", fs: { "books.csv": "loan,title,days\n1,Kim,3\n2,Kim,3\n" }, out: "0\n{'loan': 0, 'title': 0, 'days': 0}\n2" }],
      hints: ["df.duplicated().sum() counts the repeats.", "df = df.drop_duplicates(), then df.isna().sum().to_dict().", "df[\"days\"].count() counts the values that are not missing."],
      answer: P`
import pandas as pd

df = pd.read_csv("books.csv")
print(df.duplicated().sum())
df = df.drop_duplicates()
print(df.isna().sum().to_dict())
print(df["days"].count())` },
    "PA1.5-clean": { lesson: "PA1.5", title: "Clean the log", tier: "core", minutes: 22, concepts: ["pd-coerce", "pd-dups", "pd-missing"], requires: ["py-fstring"],
      statement: ["`water.csv` is beside your program: a made-up log of plant watering with `id`, `plant` and `ml`.", "1. Remove rows that are exact copies.", "2. Tidy `plant`: no end spaces, all lower case.", "3. Turn `ml` into numbers. Anything that is not a number, and anything outside 1 to 1000, is a fault.", "4. Drop the rows with a fault.", "Print `repeats: N`, then `faults: N`, then the table with `to_string(index=False)`, with `ml` as whole numbers."],
      fs: { "water.csv": "id,plant,ml\n1, Fern ,200\n2,basil,lots\n3,CACTUS,0\n3,CACTUS,0\n4,fern,5000\n5,Basil,150\n6,mint,\n" },
      starter: "import pandas as pd\n\ndf = pd.read_csv(\"water.csv\")\n",
      examples: [{ stdin: "", out: "repeats: 1\nfaults: 4\n id plant  ml\n  1  fern 200\n  5 basil 150" }],
      hidden: [
        { stdin: "", fs: { "water.csv": "id,plant,ml\n1,Mint,1\n2, mint,1000\n3,mint,1001\n4,mint,-5\n" }, out: "repeats: 0\nfaults: 2\n id plant   ml\n  1  mint    1\n  2  mint 1000" },
        { stdin: "", fs: { "water.csv": "id,plant,ml\n7,Aloe,30\n7,Aloe,30\n7,Aloe,30\n8, aloe ,x\n" }, out: "repeats: 2\nfaults: 1\n id plant  ml\n  7  aloe  30" }
      ],
      rules: [uses(/to_numeric/, "Turn ml into numbers with to_numeric.")],
      hints: ["ml = pd.to_numeric(df[\"ml\"], errors=\"coerce\").", "ml.between(1, 1000) is False for gaps too, so it finds every fault.", "df = df.loc[good].copy(), then df[\"ml\"] = ml[good].astype(\"int64\")."],
      answer: P`
import pandas as pd

df = pd.read_csv("water.csv")
before = len(df)
df = df.drop_duplicates()
print(f"repeats: {before - len(df)}")
df["plant"] = df["plant"].str.strip().str.lower()
ml = pd.to_numeric(df["ml"], errors="coerce")
good = ml.between(1, 1000)
print(f"faults: {(~good).sum()}")
df = df.loc[good].copy()
df["ml"] = ml[good].astype("int64")
print(df.to_string(index=False))` }
  } });

  K.add({ cards: {
    "pa15-gaps": { lesson: "PA1.5", kind: "predict", concepts: ["pd-missing"], vary: function (r) {
      var xs = some(r, 4, 1, 9), i = r(4), v = 1 + r(3);
      var lit = xs.map(function (x, j) { return j === i ? "None" : String(x); });
      return { prompt: "What does this print?", src: "import pandas as pd\n\ns = pd.Series([" + lit.join(", ") + "])\nprint(s.count(), int(s.fillna(" + v + ").sum()))", why: "count leaves the gap out; fillna puts " + v + " in its place before summing." }; } },
    "pa15-dups": { lesson: "PA1.5", kind: "write", concepts: ["pd-dups"], vary: function (r) {
      var a = 1 + r(20), b = a + 1 + r(9), c = b + 1 + r(9), extra = pick(r, [[a], [b], [a, b], [c, c]]);
      var xs = [a, b, c].concat(extra), seen = [];
      xs.forEach(function (x) { if (seen.indexOf(x) < 0) seen.push(x); });
      var head = "import pandas as pd\n\ndf = pd.DataFrame({\"n\": [" + xs.join(", ") + "]})\n";
      return { prompt: "Print the number of repeated rows, then the values of `n` without repeats, as a list.", starter: head,
        cases: [{ stdin: "", out: (xs.length - seen.length) + "\n[" + seen.join(", ") + "]" }], rules: [uses(/duplicated|drop_duplicates/, "Use pandas to find the repeats.")],
        answer: head + "print(df.duplicated().sum())\nprint(df.drop_duplicates()[\"n\"].tolist())" }; } },
    "pa15-coerce": { lesson: "PA1.5", kind: "write", concepts: ["pd-coerce"], vary: function (r) {
      var xs = some(r, 3, 1, 60), word = pick(r, ["?", "none", "n.k.", "ten"]), i = r(4);
      var all = xs.map(String); all.splice(i, 0, word);
      var total = xs.reduce(function (s, x) { return s + x; }, 0);
      var head = "import pandas as pd\n\ns = pd.Series([\"" + all.join("\", \"") + "\"])\n";
      return { prompt: "Print the number of values in `s` that are not numbers, then the total of the rest as a whole number.", starter: head,
        cases: [{ stdin: "", out: "1\n" + total }], rules: [uses(/to_numeric/, "Use to_numeric.")],
        answer: head + "n = pd.to_numeric(s, errors=\"coerce\")\nprint(n.isna().sum())\nprint(int(n.sum()))" }; } }
  } });
})();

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
  function cs(cap, src) { return { code: { lang: "csharp", cap: cap, src: src } }; }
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
      run("subset", "repeated in the columns you choose", P`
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
        cases: [{ stdin: "", out: (xs.length - seen.length) + "\n[" + seen.join(", ") + "]" }], rules: [uses(/duplicate|unique/, "Use pandas to find the repeats.")],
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
  /* ================================================================
     PA1.6 Grouping with groupby
     ================================================================ */
  var SPORTS = "house,event,year,points\nOak,run,12,7\nElm,run,12,5\nAsh,swim,13,9\nOak,swim,13,4\nElm,swim,12,8\nOak,run,13,10\nAsh,run,12,3\n,swim,12,6\nElm,run,13,2\nAsh,swim,12,\n";
  var SP = { "sports.csv": SPORTS };

  K.add({ concepts: {
    "pd-groupby": { name: "groupby", lesson: "PA1.6", about: "split, apply, combine" },
    "pd-agg": { name: "Summaries per group", lesson: "PA1.6", about: "agg with names, size and count" },
    "pd-transform": { name: "transform and filter", lesson: "PA1.6", about: "keep the rows, or whole groups" }
  } });

  K.lesson("PA1.6", {
    notes: [
      page("The problem it solves"),
      { ul: [ "\"What did each house score?\" is one question asked once for every house.", "By hand, that means a dictionary of running totals.", "`groupby` does the splitting for you, whatever the question." ] },
      page("Core idea"),
      { ul: [
        "**Split** the rows into groups that share a value.",
        "**Apply** a summary to each group.",
        "**Combine** the answers into one new table.",
        "`sports.csv` is a made-up sports day: `house`, `event`, `year` and `points`. One house and one score are missing."
      ] },
      run("hand", "split, apply, combine by hand", P`
import pandas as pd

df = pd.read_csv("sports.csv")
totals = {}
for house in ["Ash", "Elm", "Oak"]:
    part = df[df["house"] == house]
    totals[house] = int(part["points"].sum())
print(totals)`, "", SP),
      run("first", "the same, in one line", P`
import pandas as pd

df = pd.read_csv("sports.csv")
print(df.groupby("house")["points"].sum())`, "", SP),
      { ul: [
        "`groupby(\"house\")` makes the groups, `[\"points\"]` picks the column, `sum()` is the summary.",
        "The result is a Series. Its index is the house names, in sorted order.",
        "The totals are decimals because one missing score makes the column `float64`.",
        "The row with no house is not there."
      ] },
      cs("the C# you know: GroupBy, then Sum on each group", "var totals = rows.GroupBy(r => r.House)\n                 .Select(g => new { House = g.Key, Total = g.Sum(r => r.Points) });"),
      page("Rules"),
      { ul: [
        "`groupby` on its own works out nothing: ask the groups for a summary.",
        "Pick the column **before** summarising, unless you want every column.",
        "Common summaries: `sum`, `mean`, `min`, `max`, `count`, `nunique` (how many different values).",
        "`size()` counts **rows**. `count()` counts values that are not missing.",
        "Rows whose key is missing are left out, unless you pass `dropna=False`."
      ] },
      run("size", "size against count", P`
import pandas as pd

df = pd.read_csv("sports.csv")
g = df.groupby("house")
print(g.size())
print(g["points"].count())`, "", SP),
      { ul: [ "Ash has three rows but only two scores." ] },
      run("missing", "keep the rows with no key", P`
import pandas as pd

df = pd.read_csv("sports.csv")
print(df.groupby("house", dropna=False)["points"].sum())`, "", SP),
      page("Variations"),
      { h: "Several keys" },
      run("two", "a group for each pair", P`
import pandas as pd

df = pd.read_csv("sports.csv")
print(df.groupby(["house", "event"])["points"].sum())`, "", SP),
      { ul: [ "The index now has two levels: a **MultiIndex**. The outer name is printed once." ] },
      run("flat", "as_index=False gives ordinary columns", P`
import pandas as pd

df = pd.read_csv("sports.csv")
out = df.groupby(["house", "event"], as_index=False)["points"].sum()
print(out)`, "", SP),
      { ul: [ "`reset_index()` on a grouped result does the same." ] },
      { h: "Several summaries" },
      run("list", "a list of names to agg", P`
import pandas as pd

df = pd.read_csv("sports.csv")
print(df.groupby("house")["points"].agg(["sum", "mean", "max"]))`, "", SP),
      run("named", "choose the column names yourself", P`
import pandas as pd

df = pd.read_csv("sports.csv")
out = df.groupby("house").agg(
    total=("points", "sum"),
    best=("points", "max"),
    entries=("event", "size"),
)
print(out)`, "", SP),
      { ul: [ "Each one is `new_name=(column, summary)`. This is **named aggregation**." ] },
      { h: "Sorting the answer" },
      run("sort", "biggest first", P`
import pandas as pd

df = pd.read_csv("sports.csv")
totals = df.groupby("house")["points"].sum()
print(totals.sort_values(ascending=False))
print(totals.idxmax())`, "", SP),
      { h: "A value for every row: transform" },
      run("transform", "each row beside its house total", P`
import pandas as pd

df = pd.read_csv("sports.csv").dropna()
df["house_total"] = df.groupby("house")["points"].transform("sum")
df["share"] = (df["points"] / df["house_total"]).round(2)
print(df.to_string(index=False))`, "", SP),
      { ul: [
        "`agg` gives one row for each group.",
        "`transform` gives one value for each **original row**, so it can be a new column."
      ] },
      { h: "Whole groups: filter" },
      run("filter", "keep the houses that pass a test", P`
import pandas as pd

df = pd.read_csv("sports.csv")
big = df.groupby("house").filter(lambda t: t["points"].sum() >= 15)
print(big.to_string(index=False))`, "", SP),
      { ul: [ "The function gets one group, as a table, and returns True or False.", "A group is kept or dropped whole. The rows stay in their old order." ] },
      page("Under the hood"),
      { ul: [ "A grouped object can be looped over: each turn gives a key and the rows of that group.", "Use it to look, not to add up: `sum()` is shorter and faster." ] },
      run("loop", "what the groups hold", P`
import pandas as pd

df = pd.read_csv("sports.csv")
for house, part in df.groupby("house"):
    print(house, part["event"].tolist())`, "", SP),
      page("Pitfalls"),
      { h: "A colon for an equals sign — SyntaxError" },
      run("pit-colon", "named aggregation uses =", P`
import pandas as pd

df = pd.DataFrame({"k": ["a"], "n": [1]})
print(df.groupby("k").agg(total: ("n", "sum")))`),
      { h: "Text in a mean — TypeError" },
      run("pit-mean", "pick the number column first", P`
import pandas as pd

df = pd.read_csv("sports.csv")
print(df.groupby("house").mean())`, "", SP),
      { h: "A column that is not there — KeyError" },
      run("pit-key", "names must match exactly", P`
import pandas as pd

df = pd.read_csv("sports.csv")
print(df.groupby("House")["points"].sum())`, "", SP),
      { h: "A sum of words" },
      run("pit-words", "text is joined, not added", P`
import pandas as pd

df = pd.read_csv("sports.csv")
print(df.groupby("house").sum())`, "", SP),
      { ul: [ "`sum` joins the event names together, and adds the year groups, which means nothing." ] },
      { h: "Rows quietly missing" },
      run("pit-drop", "the totals do not add up", P`
import pandas as pd

df = pd.read_csv("sports.csv")
print(df["points"].sum())
print(df.groupby("house")["points"].sum().sum())`, "", SP),
      { ul: [ "The six points with no house are in the first number only." ] },
      page("Choosing"),
      { table: { head: ["You want", "Use"], rows: [["one row for each group", "`agg`, or `sum`, `mean`…"], ["a column on the original table", "`transform`"], ["rows of the groups that pass", "`filter`"], ["rows that pass on their own", "a mask (PA1.3)"], ["how often each value occurs", "`value_counts()`"]] } },
      page("Connections"),
      { ul: [ "**Back:** PY1.7 counting with dictionaries; PA1.3 masks.", "**Next:** PA1.7 joins tables and turns long into wide.", "**Later:** PA2.2 does this in SQL with `GROUP BY`." ] },
      page("Good practice"),
      { ul: [ "Check the group totals against the whole total.", "Print `size()` beside a mean: a mean of two values says little.", "Give summaries names that say what they are." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *House totals* and *The house report*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["total per group", "`df.groupby(\"k\")[\"n\"].sum()`"], ["rows per group", "`df.groupby(\"k\").size()`"], ["several keys", "`df.groupby([\"a\", \"b\"])`"], ["ordinary columns", "`as_index=False`"], ["named summaries", "`.agg(total=(\"n\", \"sum\"))`"], ["one per row", "`.transform(\"sum\")`"], ["whole groups", "`.filter(lambda t: ...)`"], ["keep missing keys", "`dropna=False`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import pandas as pd
df = pd.DataFrame({"k": ["b", "a", "b"], "n": [1, 2, 3]})
print(df.groupby("k")["n"].sum().to_dict())`, why: "The keys come out sorted, and b holds 1 and 3.", concepts: ["pd-groupby"] },
        { id: "p2", src: P`
import pandas as pd
df = pd.DataFrame({"k": ["a", "a", "b"], "n": [4.0, None, 6.0]})
g = df.groupby("k")["n"]
print(g.size().tolist(), g.count().tolist(), g.mean().tolist())`, why: "size counts rows; count and mean ignore the gap.", concepts: ["pd-agg"] },
        { id: "p3", src: P`
import pandas as pd
df = pd.DataFrame({"k": ["x", "y", "x"], "n": [2, 9, 3]})
print(df.groupby("k")["n"].transform("max").tolist())
print(df.groupby("k").filter(lambda t: len(t) > 1)["n"].tolist())`, why: "transform gives a value per row; filter keeps whole groups in the old order.", concepts: ["pd-transform"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap to count the rows in each group.", src: "import pandas as pd\n\ndf = pd.DataFrame({\"k\": [\"a\", \"b\", \"a\"]})\nprint(df.groupby(\"k\").@@().to_dict())", out: "{'a': 2, 'b': 1}", answer: "size", concepts: ["pd-agg"] } ],
      bug: [ { id: "b1", q: "It should print each row's total for its group: [5, 9, 5].", src: "import pandas as pd\n\ndf = pd.DataFrame({\"k\": [\"x\", \"y\", \"x\"], \"n\": [2, 9, 3]})\nprint(df.groupby(\"k\")[\"n\"].sum().tolist())", out: "[5, 9, 5]", fixedText: "prints [5, 9, 5]", why: "sum gives one value a group; transform(\"sum\") gives one a row.", concepts: ["pd-transform"] } ]
    },
    flashcards: [
      ["The three steps of `groupby`?", "Split, apply, combine."],
      ["`size()` against `count()`?", "Rows, against values that are not missing."],
      ["What happens to a row with a missing key?", "It is left out, unless `dropna=False`."],
      ["How do you write a named summary?", "`agg(total=(\"points\", \"sum\"))`"],
      ["`agg` against `transform`?", "One row a group, against one value a row."],
      ["What does `filter` keep or drop?", "Whole groups."],
      ["In what order do the groups come out?", "Sorted by key."]
    ],
    quiz: [
      { q: "`df.groupby(\"k\")` on its own line…", opts: ["prints every group in turn", "changes df", "sums each column", "makes groups, nothing more"], ans: 3, why: "A summary has to be asked for." },
      { q: "A group of 4 rows with 1 gap: `size` and `count` are…", opts: ["4 and 3", "3 and 4", "4 and 4", "3 and 3"], ans: 0, why: "Only count skips the gap." },
      { q: "To add each house's mean as a new column, use…", opts: ["`agg`", "`transform`", "`filter`", "`value_counts`"], ans: 1, why: "It returns one value for each row." },
      { q: "Grouping by two columns gives an index with…", opts: ["one level", "no names", "two levels", "row numbers"], ans: 2, why: "A MultiIndex, one level a key." }
    ]
  });

  K.add({ tasks: {
    "PA1.6-totals": { lesson: "PA1.6", title: "House totals", tier: "warm-up", minutes: 12, concepts: ["pd-groupby"], requires: ["py-dict"],
      statement: ["`sports.csv` is beside your program, with the columns `house`, `event` and `points`.", "Print each house and its total points, best first, one a line as `house total` with the total as a whole number. Houses on equal points go in name order."],
      fs: { "sports.csv": "house,event,points\nOak,run,7\nElm,run,5\nAsh,swim,9\nOak,swim,4\nElm,swim,8\nAsh,run,3\n" },
      starter: "import pandas as pd\n\ndf = pd.read_csv(\"sports.csv\")\n",
      examples: [{ stdin: "", out: "Elm 13\nAsh 12\nOak 11" }],
      hidden: [{ stdin: "", fs: { "sports.csv": "house,event,points\nOak,run,5\nAsh,run,2\nAsh,swim,3\nElm,run,1\n" }, out: "Ash 5\nOak 5\nElm 1" }, { stdin: "", fs: { "sports.csv": "house,event,points\nZed,run,1\nBay,run,20\n" }, out: "Bay 20\nZed 1" }],
      rules: [uses(/groupby/, "Group the rows with groupby.")],
      hints: ["totals = df.groupby(\"house\")[\"points\"].sum() is already in name order.", "sort_values(ascending=False, kind=\"stable\") keeps equal totals in name order.", "for house, total in totals.items(): print(house, total)."],
      answer: P`
import pandas as pd

df = pd.read_csv("sports.csv")
totals = df.groupby("house")["points"].sum()
for house, total in totals.sort_values(ascending=False, kind="stable").items():
    print(house, total)` },
    "PA1.6-report": { lesson: "PA1.6", title: "The house report", tier: "core", minutes: 20, concepts: ["pd-agg", "pd-transform", "pd-groupby"], requires: ["py-input"],
      statement: ["`sports.csv` is beside your program, with `house`, `event` and `points`. Some points are missing.", "Read a number `n`. Leave out every house with fewer than `n` rows, using `filter` or `transform`.", "For the houses left, print a table with `house` as the index and the columns `entries` (rows), `scored` (values of points) and `mean` (to 2 decimal places), using `to_string()`."],
      fs: { "sports.csv": "house,event,points\nOak,run,7\nElm,run,5\nAsh,swim,9\nOak,swim,4\nElm,swim,\nOak,run,10\nAsh,run,3\n" },
      starter: "import pandas as pd\n\ndf = pd.read_csv(\"sports.csv\")\nn = int(input())\n",
      examples: [{ stdin: "3", out: "       entries  scored  mean\nhouse                       \nOak          3       3   7.0" }],
      hidden: [
        { stdin: "2", out: "       entries  scored  mean\nhouse                       \nAsh          2       2   6.0\nElm          2       1   5.0\nOak          3       3   7.0" },
        { stdin: "1", fs: { "sports.csv": "house,event,points\nA,run,1\nA,run,2\nA,run,2\nB,run,4\n" }, out: "       entries  scored  mean\nhouse                       \nA            3       3  1.67\nB            1       1  4.00" }
      ],
      rules: [uses(/\.agg\s*\(/, "Make the columns with agg."), uses(/filter|transform/, "Pick the houses with filter or transform.")],
      hints: ["df = df.groupby(\"house\").filter(lambda t: len(t) >= n).", "agg(entries=(\"points\", \"size\"), scored=(\"points\", \"count\"), mean=(\"points\", \"mean\")).", "out[\"mean\"] = out[\"mean\"].round(2) before printing."],
      answer: P`
import pandas as pd

df = pd.read_csv("sports.csv")
n = int(input())
df = df.groupby("house").filter(lambda t: len(t) >= n)
out = df.groupby("house").agg(entries=("points", "size"),
                              scored=("points", "count"),
                              mean=("points", "mean"))
out["mean"] = out["mean"].round(2)
print(out.to_string())` }
  } });

  K.add({ cards: {
    "pa16-sum": { lesson: "PA1.6", kind: "predict", concepts: ["pd-groupby"], vary: function (r) {
      var xs = some(r, 4, 1, 9), ks = pick(r, [["a", "b"], ["x", "y"], ["m", "k"]]), seq = [ks[0], ks[1], ks[r(2)], ks[r(2)]];
      return { prompt: "What does this print?", src: "import pandas as pd\n\ndf = pd.DataFrame({\"k\": [\"" + seq.join("\", \"") + "\"], \"n\": [" + xs.join(", ") + "]})\nprint(df.groupby(\"k\")[\"n\"].sum().to_dict())", why: "Each key adds its own rows, and the keys come out sorted." }; } },
    "pa16-agg": { lesson: "PA1.6", kind: "write", concepts: ["pd-agg"], vary: function (r) {
      var xs = some(r, 5, 1, 30), ks = ["a", "b", "a", "b", pick(r, ["a", "b"])];
      var head = "import pandas as pd\n\ndf = pd.DataFrame({\"k\": [\"" + ks.join("\", \"") + "\"], \"n\": [" + xs.join(", ") + "]})\n";
      var max = {}; ks.forEach(function (k, i) { max[k] = Math.max(max[k] || 0, xs[i]); });
      return { prompt: "Print a dictionary of the biggest `n` in each group `k`.", starter: head,
        cases: [{ stdin: "", out: "{'a': " + max.a + ", 'b': " + max.b + "}" }], rules: [uses(/groupby/, "Use groupby.")],
        answer: head + "print(df.groupby(\"k\")[\"n\"].max().to_dict())" }; } },
    "pa16-trans": { lesson: "PA1.6", kind: "write", concepts: ["pd-transform"], vary: function (r) {
      var xs = some(r, 4, 1, 20), ks = pick(r, [["a", "b", "a", "b"], ["a", "a", "b", "b"], ["b", "a", "a", "a"]]);
      var sum = {}; ks.forEach(function (k, i) { sum[k] = (sum[k] || 0) + xs[i]; });
      var head = "import pandas as pd\n\ndf = pd.DataFrame({\"k\": [\"" + ks.join("\", \"") + "\"], \"n\": [" + xs.join(", ") + "]})\n";
      return { prompt: "Print a list with, for every row, the total of `n` in that row's group `k`.", starter: head,
        cases: [{ stdin: "", out: "[" + ks.map(function (k) { return sum[k]; }).join(", ") + "]" }], rules: [uses(/transform/, "Use transform.")],
        answer: head + "print(df.groupby(\"k\")[\"n\"].transform(\"sum\").tolist())" }; } }
  } });
  /* ================================================================
     PA1.7 Joining and reshaping
     ================================================================ */
  var PUPILS = "id,name,form\n1,Ada,A\n2,Kai,B\n3,Lin,A\n";
  var TESTS = "id,test,mark\n1,maths,91\n1,art,70\n2,maths,48\n4,maths,66\n";
  var J = { "pupils.csv": PUPILS, "tests.csv": TESTS };
  var LOAD = "import pandas as pd\n\npupils = pd.read_csv(\"pupils.csv\")\ntests = pd.read_csv(\"tests.csv\")\n";

  K.add({ concepts: {
    "pd-merge": { name: "Merging two tables", lesson: "PA1.7", about: "on a key, with how" },
    "pd-mergecheck": { name: "Checking a merge", lesson: "PA1.7", about: "indicator, validate, repeats" },
    "pd-reshape": { name: "Reshaping", lesson: "PA1.7", about: "concat, pivot_table, melt" }
  } });

  K.lesson("PA1.7", {
    notes: [
      page("The problem it solves"),
      { ul: [ "Facts often live in two files: who the pupils are in one, their marks in another.", "A question such as \"the marks of form A\" needs both.", "And the shape that is easy to record is not always the shape that is easy to read." ] },
      page("Core idea"),
      { ul: [
        "A **merge** (SQL calls it a **join**) lines up rows of two tables that share a **key**, a value such as an `id`.",
        "Two made-up files: `pupils.csv` (`id`, `name`, `form`) and `tests.csv` (`id`, `test`, `mark`).",
        "**Long** data has one row for each measurement. **Wide** data has one column for each kind."
      ] },
      run("first", "each mark, beside its pupil", LOAD + "print(pupils.merge(tests, on=\"id\").to_string(index=False))", "", J),
      { ul: [
        "Ada appears twice, once for each of her marks.",
        "Lin has no mark, and mark 66 has no pupil. Both are gone."
      ] },
      cs("the C# you know: Join in LINQ", "var rows = pupils.Join(tests, p => p.Id, t => t.Id,\n    (p, t) => new { p.Name, t.Test, t.Mark });"),
      page("Rules"),
      { table: { head: ["`how=`", "Keeps"], rows: [["`inner` (the default)", "keys in both tables"], ["`left`", "every row of the left table"], ["`right`", "every row of the right table"], ["`outer`", "every key from either"]] } },
      { ul: [
        "`on` names the key column. If the names differ, use `left_on` and `right_on`.",
        "A row with no partner gets gaps in the columns of the other table.",
        "A key that appears `m` times on the left and `n` times on the right gives `m × n` rows."
      ] },
      run("how", "left and outer", LOAD + "print(pupils.merge(tests, on=\"id\", how=\"left\").to_string(index=False))\nprint(pupils.merge(tests, on=\"id\", how=\"outer\").to_string(index=False))", "", J),
      { ul: [ "`mark` turned into decimals: a column of `int64` cannot hold a gap." ] },
      run("names", "keys with different names", LOAD + "tests = tests.rename(columns={\"id\": \"pupil\"})\nout = pupils.merge(tests, left_on=\"id\", right_on=\"pupil\")\nprint(out.to_string(index=False))", "", J),
      page("Variations"),
      { h: "Where did each row come from?" },
      run("indicator", "indicator=True adds a _merge column", LOAD + "both = pupils.merge(tests, on=\"id\", how=\"outer\", indicator=True)\nprint(both[[\"id\", \"name\", \"mark\", \"_merge\"]].to_string(index=False))\nprint(both[\"_merge\"].value_counts().to_dict())", "", J),
      { ul: [ "`left_only` rows are pupils with no mark. `right_only` rows are marks with no pupil." ] },
      { h: "Saying what you expect" },
      run("validate", "validate checks the keys", LOAD + "out = pupils.merge(tests, on=\"id\", validate=\"one_to_many\")\nprint(len(out))", "", J),
      { ul: [
        "`one_to_one`, `one_to_many`, `many_to_one`: \"one\" means that side's keys may not repeat.",
        "If they do, pandas raises an error instead of multiplying rows."
      ] },
      run("repeats", "a repeated key multiplies rows", P`
import pandas as pd

clubs = pd.DataFrame({"name": ["Ada", "Ada"], "club": ["chess", "choir"]})
days = pd.DataFrame({"name": ["Ada", "Ada"], "day": ["Mon", "Fri"]})
out = clubs.merge(days, on="name")
print(out.to_string(index=False))`),
      { h: "Stacking tables: concat" },
      run("concat", "more rows of the same kind", P`
import pandas as pd

autumn = pd.DataFrame({"name": ["Ada", "Kai"], "mark": [91, 48]})
spring = pd.DataFrame({"name": ["Ada", "Lin"], "mark": [70, 66]})
print(pd.concat([autumn, spring]).index.tolist())
out = pd.concat([autumn.assign(term="aut"), spring.assign(term="spr")],
                ignore_index=True)
print(out.to_string())`),
      { ul: [ "`concat` takes a **list** of tables.", "`ignore_index=True` numbers the rows again." ] },
      { h: "Long to wide: pivot_table" },
      run("pivot", "one row a name, one column a term", P`
import pandas as pd

long = pd.DataFrame({
    "name": ["Ada", "Ada", "Kai", "Kai", "Kai"],
    "term": ["aut", "spr", "aut", "spr", "spr"],
    "mark": [91, 70, 48, 66, 70]})
wide = long.pivot_table(index="name", columns="term", values="mark")
print(wide)`),
      { ul: [
        "`index` gives the rows, `columns` gives the new column names, `values` fills the cells.",
        "Kai has two spring marks. `pivot_table` takes their **mean** unless you say otherwise."
      ] },
      run("aggfunc", "choose the summary, and fill empty cells", P`
import pandas as pd

long = pd.DataFrame({
    "name": ["Ada", "Kai", "Kai"],
    "term": ["aut", "spr", "spr"],
    "mark": [91, 66, 70]})
print(long.pivot_table(index="name", columns="term", values="mark",
                       aggfunc="max", fill_value=0))`),
      { h: "Wide to long: melt" },
      run("melt", "columns become rows", P`
import pandas as pd

wide = pd.DataFrame({"name": ["Ada", "Kai"], "aut": [91, 48], "spr": [70, 66]})
long = wide.melt(id_vars="name", var_name="term", value_name="mark")
print(long.to_string(index=False))`),
      { ul: [ "`id_vars` are the columns to keep as they are.", "Every other column becomes a row: its name goes in `term`, its value in `mark`." ] },
      page("Under the hood"),
      { ul: [
        "For each key, a merge pairs every left row with every right row. That is why repeats multiply.",
        "A missing key matches another missing key: unlike `NaN == NaN`."
      ] },
      run("nankey", "gaps match each other", P`
import pandas as pd

a = pd.DataFrame({"k": [1.0, None]})
b = pd.DataFrame({"k": [None, 1.0], "v": [5, 6]})
print(a.merge(b, on="k").to_string(index=False))`),
      page("Pitfalls"),
      { h: "A comma left out — SyntaxError" },
      run("pit-comma", "between two arguments", P`
import pandas as pd

a = pd.DataFrame({"id": [1]})
print(a.merge(a, on="id" how="left"))`),
      { h: "The key is not there — KeyError" },
      run("pit-key", "check both tables' columns", LOAD + "print(pupils.merge(tests, on=\"pupil\"))", "", J),
      { h: "A number against text — ValueError" },
      run("pit-types", "the keys must be one type", LOAD + "tests[\"id\"] = tests[\"id\"].astype(\"str\")\nprint(pupils.merge(tests, on=\"id\"))", "", J),
      { h: "Keys that repeat — MergeError" },
      run("pit-many", "validate catches it", LOAD + "print(pupils.merge(tests, on=\"id\", validate=\"one_to_one\"))", "", J),
      { h: "Rows vanish" },
      run("pit-inner", "inner drops what has no partner", LOAD + "out = pupils.merge(tests, on=\"id\")\nprint(len(tests), len(out))", "", J),
      { ul: [ "No warning is given. Compare the lengths, or look with `indicator=True`." ] },
      { h: "pivot with repeats — ValueError" },
      run("pit-pivot", "pivot cannot add up", P`
import pandas as pd

long = pd.DataFrame({"name": ["Kai", "Kai"], "term": ["spr", "spr"],
                     "mark": [66, 70]})
print(long.pivot(index="name", columns="term", values="mark"))`),
      { ul: [ "`pivot` only moves values. `pivot_table` summarises them." ] },
      page("Choosing"),
      { table: { head: ["You have", "Use"], rows: [["two tables sharing a key", "`merge`"], ["two tables with the same columns", "`concat`"], ["long data to read as a grid", "`pivot_table`"], ["a grid to group or draw", "`melt`"]] } },
      page("Connections"),
      { ul: [ "**Back:** PA1.6 `groupby`: `pivot_table` groups by two keys and lays them out.", "**Next:** PA1.8 puts it all into a project.", "**Later:** PA2.2 writes the same merges as SQL `JOIN`." ] },
      page("Good practice"),
      { ul: [ "Count the rows before and after every merge.", "State `how` and `validate`, so a reader sees what you expected.", "Store long, show wide." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Who has no mark?* and *The mark grid*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["match on a column", "`a.merge(b, on=\"id\")`"], ["keep all of the left", "`how=\"left\"`"], ["see the source", "`indicator=True`"], ["forbid repeats", "`validate=\"one_to_many\"`"], ["stack rows", "`pd.concat([a, b], ignore_index=True)`"], ["long to wide", "`df.pivot_table(index=, columns=, values=)`"], ["wide to long", "`df.melt(id_vars=)`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import pandas as pd
a = pd.DataFrame({"k": [1, 2, 3]})
b = pd.DataFrame({"k": [2, 2, 4]})
print(len(a.merge(b, on="k")), len(a.merge(b, on="k", how="left")))`, why: "Only key 2 matches, twice; left also keeps 1 and 3.", concepts: ["pd-merge"] },
        { id: "p2", src: P`
import pandas as pd
a = pd.DataFrame({"k": [1, 2]})
b = pd.DataFrame({"k": [2, 3]})
m = a.merge(b, on="k", how="outer", indicator=True)
print(m["_merge"].tolist())`, why: "Key 1 is only on the left, 2 in both, 3 only on the right.", concepts: ["pd-mergecheck"] },
        { id: "p3", src: P`
import pandas as pd
d = pd.DataFrame({"r": ["a", "a", "b"], "c": ["x", "x", "y"], "v": [2, 6, 5]})
print(d.pivot_table(index="r", columns="c", values="v", aggfunc="sum", fill_value=0).to_dict())`, why: "The two a-x values add to 8, and empty cells are 0. to_dict goes column by column.", concepts: ["pd-reshape"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap to keep every row of a.", src: "import pandas as pd\n\na = pd.DataFrame({\"k\": [1, 2]})\nb = pd.DataFrame({\"k\": [2], \"v\": [9]})\nprint(len(a.merge(b, on=\"k\", how=\"@@\")))", out: "2", answer: "left", concepts: ["pd-merge"] } ],
      bug: [ { id: "b1", q: "It should print the rows of both tables: 4.", src: "import pandas as pd\n\na = pd.DataFrame({\"n\": [1, 2]})\nb = pd.DataFrame({\"n\": [3, 4]})\nprint(len(a.merge(b, on=\"n\")))", out: "4", fixedText: "prints 4", why: "Rows of the same kind are stacked with pd.concat([a, b]).", concepts: ["pd-reshape"] } ]
    },
    flashcards: [
      ["The four values of `how`?", "`inner`, `left`, `right`, `outer`."],
      ["What does `indicator=True` add?", "A `_merge` column: `left_only`, `right_only` or `both`."],
      ["A key twice on the left and three times on the right?", "Six rows."],
      ["What does `validate=\"one_to_one\"` check?", "That keys repeat on neither side."],
      ["`merge` against `concat`?", "Matching on a key, against stacking."],
      ["Long to wide?", "`pivot_table`"],
      ["Wide to long?", "`melt`"]
    ],
    quiz: [
      { q: "An inner merge keeps…", opts: ["all left rows", "all right rows", "only keys in both", "every key"], ans: 2, why: "Rows with no partner are dropped." },
      { q: "`pivot_table` with two values for one cell, by default…", opts: ["takes the mean", "raises an error", "takes the first", "adds them"], ans: 0, why: "Its default summary is the mean." },
      { q: "A column of whole numbers after a left merge with a gap is…", opts: ["int64", "string", "Int64", "float64"], ans: 3, why: "`int64` cannot hold NaN, so the column becomes `float64`." },
      { q: "`melt` makes data…", opts: ["wider", "longer", "sorted", "unique"], ans: 1, why: "Each column becomes rows, so the table is longer." }
    ]
  });

  K.add({ tasks: {
    "PA1.7-nomark": { lesson: "PA1.7", title: "Who has no mark?", tier: "warm-up", minutes: 15, concepts: ["pd-merge", "pd-mergecheck"], requires: ["py-comp"],
      statement: ["`pupils.csv` (`id`, `name`) and `tests.csv` (`id`, `mark`) are beside your program.", "Print the list of pupils with no mark, then the list of `id`s in `tests` that belong to no pupil. Keep the order in which each list's rows appear in its file."],
      fs: { "pupils.csv": "id,name\n1,Ada\n2,Kai\n3,Lin\n", "tests.csv": "id,mark\n1,91\n4,66\n1,70\n" },
      starter: "import pandas as pd\n\npupils = pd.read_csv(\"pupils.csv\")\ntests = pd.read_csv(\"tests.csv\")\n",
      examples: [{ stdin: "", out: "['Kai', 'Lin']\n[4]" }],
      hidden: [{ stdin: "", fs: { "pupils.csv": "id,name\n9,Mo\n8,Bo\n", "tests.csv": "id,mark\n8,1\n7,2\n6,3\n" }, out: "['Mo']\n[7, 6]" }, { stdin: "", fs: { "pupils.csv": "id,name\n1,Ada\n", "tests.csv": "id,mark\n1,2\n" }, out: "[]\n[]" }],
      rules: [uses(/merge|isin/, "Match the two tables with merge or isin.")],
      hints: ["A left merge with indicator=True marks pupils with no mark as left_only.", "Do a second merge the other way round: tests.merge(pupils, how=\"left\").", "Filter on _merge == \"left_only\", then .tolist()."],
      answer: P`
import pandas as pd

pupils = pd.read_csv("pupils.csv")
tests = pd.read_csv("tests.csv")
a = pupils.merge(tests, on="id", how="left", indicator=True)
print(a.loc[a["_merge"] == "left_only", "name"].tolist())
b = tests.merge(pupils, on="id", how="left", indicator=True)
print(b.loc[b["_merge"] == "left_only", "id"].tolist())` },
    "PA1.7-grid": { lesson: "PA1.7", title: "The mark grid", tier: "core", minutes: 20, concepts: ["pd-reshape", "pd-merge"], requires: ["py-str"],
      statement: ["`pupils.csv` (`id`, `name`) and `tests.csv` (`id`, `test`, `mark`) are beside your program.", "Make a grid with one row for each pupil who has a mark, by `name`, and one column for each `test`. A cell holds that pupil's **best** mark, or 0 where there is none.", "Print the grid with `to_string()`. Then melt it back and print how many rows the long table has."],
      fs: { "pupils.csv": "id,name\n1,Ada\n2,Kai\n3,Lin\n", "tests.csv": "id,test,mark\n1,maths,91\n1,art,70\n2,maths,48\n2,maths,55\n" },
      starter: "import pandas as pd\n\npupils = pd.read_csv(\"pupils.csv\")\ntests = pd.read_csv(\"tests.csv\")\n",
      examples: [{ stdin: "", out: "test  art  maths\nname            \nAda    70     91\nKai     0     55\n4" }],
      hidden: [
        { stdin: "", fs: { "pupils.csv": "id,name\n1,Zed\n2,Bo\n", "tests.csv": "id,test,mark\n1,a,3\n1,b,4\n1,c,5\n2,c,9\n2,c,2\n" }, out: "test  a  b  c\nname         \nBo    0  0  9\nZed   3  4  5\n6" }
      ],
      rules: [uses(/pivot_table/, "Make the grid with pivot_table."), uses(/melt/, "Turn it back with melt.")],
      hints: ["m = tests.merge(pupils, on=\"id\") puts the names beside the marks.", "pivot_table(index=\"name\", columns=\"test\", values=\"mark\", aggfunc=\"max\", fill_value=0).", "len(grid.reset_index().melt(id_vars=\"name\"))."],
      answer: P`
import pandas as pd

pupils = pd.read_csv("pupils.csv")
tests = pd.read_csv("tests.csv")
m = tests.merge(pupils, on="id")
grid = m.pivot_table(index="name", columns="test", values="mark",
                     aggfunc="max", fill_value=0)
print(grid.to_string())
print(len(grid.reset_index().melt(id_vars="name")))` }
  } });

  K.add({ cards: {
    "pa17-how": { lesson: "PA1.7", kind: "predict", concepts: ["pd-merge"], vary: function (r) {
      var a = [1, 2, 3], b = [pick(r, [1, 2, 3]), pick(r, [2, 3, 4]), pick(r, [4, 5])], how = pick(r, ["inner", "left", "outer"]);
      return { prompt: "What does this print?", src: "import pandas as pd\n\na = pd.DataFrame({\"k\": [" + a.join(", ") + "]})\nb = pd.DataFrame({\"k\": [" + b.join(", ") + "]})\nprint(len(a.merge(b, on=\"k\", how=\"" + how + "\")))", why: "Count one row for every matching pair, plus the unmatched rows that " + how + " keeps." }; } },
    "pa17-check": { lesson: "PA1.7", kind: "write", concepts: ["pd-mergecheck"], vary: function (r) {
      var keys = [1, 2, 3, 4, 5], a = keys.filter(function () { return r(2); }); if (!a.length) a = [1 + r(5)];
      var b = [1 + r(5), 1 + r(5), 6 + r(3)];
      var n = a.filter(function (k) { return b.indexOf(k) < 0; }).length;
      var head = "import pandas as pd\n\na = pd.DataFrame({\"k\": [" + a.join(", ") + "]})\nb = pd.DataFrame({\"k\": [" + b.join(", ") + "]})\n";
      return { prompt: "Print how many rows of `a` have no partner in `b`.", starter: head,
        cases: [{ stdin: "", out: String(n) }], rules: [uses(/indicator|isin/, "Use indicator=True or isin.")],
        answer: head + "print((~a[\"k\"].isin(b[\"k\"])).sum())" }; } },
    "pa17-shape": { lesson: "PA1.7", kind: "write", concepts: ["pd-reshape"], vary: function (r) {
      var xs = some(r, 4, 1, 40), names = pick(r, [["a", "b"], ["x", "y"], ["m", "n"]]);
      var head = "import pandas as pd\n\ndf = pd.DataFrame({\"id\": [1, 2], \"" + names[0] + "\": [" + xs[0] + ", " + xs[1] + "], \"" + names[1] + "\": [" + xs[2] + ", " + xs[3] + "]})\n";
      return { prompt: "Melt `df`, keeping `id`, and print the `value` column as a list.", starter: head,
        cases: [{ stdin: "", out: "[" + xs.join(", ") + "]" }], rules: [uses(/melt/, "Use melt.")],
        answer: head + "print(df.melt(id_vars=\"id\")[\"value\"].tolist())" }; } }
  } });
  /* ================================================================
     PA1.8 Project: your study hours
     ================================================================ */
  var STUDY = "start,subject,minutes,kind\n2026-01-05 16:00,computing,50,homework\n2026-01-06 16:00,maths,60,practice\n2026-01-07 17:00,computing,40,homework\n2026-01-07 18:45,maths,30,revision\n2026-01-08 17:15, Maths,45,homework\n2026-01-08 18:00,computing,50,revision\n2026-01-09 16:15,computing,50,practice\n2026-01-10 17:30,maths,40,revision\n2026-01-11 17:30,it,,practice\n2026-01-12 17:15,maths,75,revision\n2026-01-12 19:00,it,90,homework\n2026-01-13 17:30,Computing ,75,revision\n2026-01-14 16:30,computing,20,homework\n2026-01-16 17:30,it,50,practice\n2026-01-17 16:00,computing,40,homework\n2026-01-19 17:45,maths,75,revision\n2026-01-19 17:45,maths,75,revision\n2026-01-20 16:45,computing,60,revision\n2026-01-23 16:15,maths,40,revision\n2026-01-24 16:30,maths,30,homework\n2026-01-25 17:15,it,forty,homework\n2026-01-30 16:45,it,20,practice\n2026-01-31 17:15,maths,20,revision\n2026-02-01 16:30,computing,25,homework\n2026-02-03 17:30,computing,75,revision\n2026-02-03 18:00,computing,75,practice\n2026-02-04 16:30,it,75,revision\n2026-02-04 18:00,maths,30,revision\n2026-02-08 16:30,computing,600,revision\n2026-02-09 17:15,computing,40,revision\n2026-02-12 17:00,maths,75,revision\n2026-02-13 17:45,IT,50,revision\n2026-02-14 17:15,maths,75,revision\n2026-02-14 18:45,it,25,revision\n2026-02-23 16:45,maths,50,practice\n2026-02-24 17:45,computing,30,homework\n2026-02-25 16:45,it,75,revision\n2026-02-25 19:15,computing,20,revision\n2026-02-26 16:15,computing,40,revision\n2026-02-27 16:30,maths,30,practice\n2026-02-28 17:45,computing,90,revision\n2026-03-01 17:15,computing,30,homework\n2026-03-02 17:00,computing,0,homework\n2026-03-03 17:00,computing,40,homework\n2026-03-04 16:00,computing,90,practice\n2026-03-05 16:45,maths,45,revision\n2026-03-05 19:45,computing,90,revision\n2026-03-06 17:15,computing,60,revision\n2026-03-07 17:30,maths,60,revision\n2026-03-07 18:15,it,25,revision\n2026-03-08 16:30,maths,30,revision\n2026-03-09 16:00,computing,30,practice\n2026-03-09 16:00,computing,30,practice\n2026-03-10 16:15,it,90,practice\n2026-03-11 17:15,maths,25,revision\n2026-03-12 16:30,computing,75,practice\n2026-03-14 17:00,maths,25,revision\n2026-03-15 16:30,maths,45,practice\n2026-03-16 17:30,maths,20,revision\n2026-03-18 17:00,it,45,homework\n2026-03-19 16:30,maths,20,practice\n2026-03-20 17:15,maths,25,revision\n2026-03-22 17:30,computing,45,revision\n2026-03-23 17:30,maths,20,revision\n2026-03-24 16:45,maths,25,practice\n2026-03-25 17:45,computing,40,revision\n2026-03-27 16:45,maths,30,homework\n";
  var SD = { "study.csv": STUDY };
  var CLEAN = "import pandas as pd\n\ndf = pd.read_csv(\"study.csv\").drop_duplicates()\ndf[\"subject\"] = df[\"subject\"].str.strip().str.lower()\ndf[\"minutes\"] = pd.to_numeric(df[\"minutes\"], errors=\"coerce\")\ndf = df[df[\"minutes\"].between(5, 240)].copy()\ndf[\"start\"] = pd.to_datetime(df[\"start\"], format=\"%Y-%m-%d %H:%M\")\n";

  K.add({ concepts: {
    "pd-pipeline": { name: "A load-and-clean step", lesson: "PA1.8", about: "one function from file to tidy table" },
    "pd-weekly": { name: "Totals by week", lesson: "PA1.8", about: "a Monday for each row, then groupby" },
    "pd-streak": { name: "Runs of days", lesson: "PA1.8", about: "diff, cumsum, group and count" }
  } });

  K.lesson("PA1.8", {
    notes: [
      page("The problem it solves"),
      { ul: [ "You have a term of study sessions and some questions.", "How many hours for each subject? Which week was busiest? What is your longest run of days?", "This project answers them with the tools of PA1.1 to PA1.7." ] },
      page("Core idea"),
      { ul: [
        "Work in order: **look**, **clean**, **summarise**, **say what you found**.",
        "`study.csv` is a made-up spring term: `start`, `subject`, `minutes`, `kind`.",
        "A few faults have been put in on purpose."
      ] },
      run("look", "first look", P`
import pandas as pd

df = pd.read_csv("study.csv")
print(df.shape)
print(df.dtypes)
print(df.head(4).to_string(index=False))`, "", SD),
      { ul: [ "`minutes` is `str`: something in it is not a number.", "`start` is still text." ] },
      run("faults", "count the faults", P`
import pandas as pd

df = pd.read_csv("study.csv")
print(df.duplicated().sum(), "repeated rows")
print(df["subject"].value_counts().to_dict())
n = pd.to_numeric(df["minutes"], errors="coerce")
print(df.loc[~n.between(5, 240), ["start", "minutes"]].to_string(index=False))`, "", SD),
      page("Rules"),
      { ul: [
        "A **session** is one row. It counts only if its minutes are a number from 5 to 240.",
        "Exact copies are removed first.",
        "Subjects are compared without end spaces and in lower case.",
        "A **week** runs Monday to Sunday and is named after its Monday.",
        "A **streak** is a run of days in a row with at least one session."
      ] },
      { h: "Load and clean in one function" },
      run("load", "everything in one place", P`
import pandas as pd

def load(path):
    df = pd.read_csv(path).drop_duplicates()
    df["subject"] = df["subject"].str.strip().str.lower()
    df["minutes"] = pd.to_numeric(df["minutes"], errors="coerce")
    df = df[df["minutes"].between(5, 240)].copy()
    df["start"] = pd.to_datetime(df["start"], format="%Y-%m-%d %H:%M")
    return df

study = load("study.csv")
print(len(study), int(study["minutes"].sum()))
print(study["subject"].unique().tolist())`, "", SD),
      { ul: [ "`copy()` says you mean to keep this filtered table and change it.", "One function means every later program starts from the same clean table." ] },
      { h: "A record of the cleaning" },
      run("record", "what was taken out, and why", P`
import pandas as pd

raw = pd.read_csv("study.csv")
once = raw.drop_duplicates()
good = pd.to_numeric(once["minutes"], errors="coerce").between(5, 240)
print("rows read:", len(raw))
print("repeats removed:", len(raw) - len(once))
print("unusable minutes removed:", int((~good).sum()))
print("rows kept:", int(good.sum()))`, "", SD),
      page("Variations"),
      { h: "Hours by subject" },
      run("subject", "total, sessions and share", CLEAN + "\nby = df.groupby(\"subject\").agg(sessions=(\"minutes\", \"size\"),\n                              hours=(\"minutes\", \"sum\"))\nby[\"hours\"] = by[\"hours\"] / 60\nby[\"share\"] = by[\"hours\"] / by[\"hours\"].sum()\nprint(by.sort_values(\"hours\", ascending=False).round(2).to_string())", "", SD),
      { h: "Subject against kind" },
      run("kind", "a pivot of hours", CLEAN + "\ngrid = df.pivot_table(index=\"subject\", columns=\"kind\", values=\"minutes\",\n                      aggfunc=\"sum\", fill_value=0)\nprint((grid / 60).round(1).to_string())", "", SD),
      { h: "Hours by week" },
      run("monday", "give every row its Monday", CLEAN + "\nday = df[\"start\"].dt.normalize()\ndf[\"week\"] = day - pd.to_timedelta(day.dt.dayofweek, unit=\"D\")\nprint(df[[\"start\", \"week\"]].head(3).to_string(index=False))", "", SD),
      { ul: [ "`normalize()` sets the clock time to midnight, leaving the date.", "Taking away `dayofweek` days steps back to Monday." ] },
      run("weeks", "weeks with no sessions count too", CLEAN + "\nday = df[\"start\"].dt.normalize()\ndf[\"week\"] = day - pd.to_timedelta(day.dt.dayofweek, unit=\"D\")\nweekly = df.groupby(\"week\")[\"minutes\"].sum() / 60\nevery = pd.date_range(weekly.index.min(), weekly.index.max(), freq=\"7D\")\nweekly = weekly.reindex(every, fill_value=0)\nfor monday, hours in weekly.items():\n    print(monday.strftime(\"%d %b\"), f\"{hours:.1f}\")", "", SD),
      { ul: [
        "`groupby` only makes groups that exist, so a half term with no work would vanish.",
        "`date_range` lists every Monday, and `reindex` lines the totals up with them, putting 0 where there is none.",
        "The week of 16 February has no sessions: a half term."
      ] },
      { h: "The longest streak" },
      run("runs", "mark where a new run starts", P`
import pandas as pd

days = pd.to_datetime(pd.Series(["2026-03-02", "2026-03-03", "2026-03-04",
                                 "2026-03-07", "2026-03-08"]))
new = days.diff() != pd.Timedelta(days=1)
group = new.cumsum()
print(new.tolist())
print(group.tolist())
print(days.groupby(group).size().tolist())`),
      { ul: [
        "`diff()` is each day minus the one before. The first has none.",
        "A step that is not one day starts a new run, so `new` is True there.",
        "`cumsum()` counts the Trues, giving each run its own number."
      ] },
      run("streak", "on the whole term", CLEAN + "\ndays = df[\"start\"].dt.normalize().drop_duplicates().sort_values()\nrun_id = (days.diff() != pd.Timedelta(days=1)).cumsum()\nlengths = days.groupby(run_id).agg([\"size\", \"min\", \"max\"])\nbest = lengths.sort_values(\"size\", ascending=False, kind=\"stable\").iloc[0]\nprint(int(best[\"size\"]), \"days\")\nprint(best[\"min\"].strftime(\"%d %b\"), \"to\", best[\"max\"].strftime(\"%d %b\"))", "", SD),
      { ul: [ "2 March has one row, with 0 minutes. Cleaning removed it, so this run starts on 3 March." ] },
      { h: "The findings line" },
      run("finding", "one sentence, from the numbers", CLEAN + "\nhours = df.groupby(\"subject\")[\"minutes\"].sum() / 60\ntop = hours.idxmax()\nshare = hours[top] / hours.sum()\nprint(f\"Most time went on {top}: {hours[top]:.1f} hours, {share:.0%} of {hours.sum():.1f}.\")", "", SD),
      { ul: [ "Every number in the sentence is computed, so it stays true when the data changes." ] },
      page("Pitfalls"),
      { h: "A quote missing in an f-string — SyntaxError" },
      run("pit-fstring", "the text never ends", P`
hours = 12.5
print(f"Hours: {hours:.1f}`),
      { h: "A column with a different case — KeyError" },
      run("pit-key", "names must match exactly", P`
import pandas as pd

df = pd.read_csv("study.csv")
print(df["Subject"])`, "", SD),
      { h: "Dates left as text — AttributeError" },
      run("pit-dt", "parse the dates first", P`
import pandas as pd

df = pd.read_csv("study.csv")
print(df["start"].dt.dayofweek)`, "", SD),
      { h: "A text column of numbers — TypeError" },
      run("pit-text", "convert before adding up", P`
import pandas as pd

df = pd.read_csv("study.csv")
print(df["minutes"].sum() / 60)`, "", SD),
      { h: "A streak from unsorted days" },
      run("pit-sort", "diff compares neighbours", P`
import pandas as pd

days = pd.to_datetime(pd.Series(["2026-03-04", "2026-03-02", "2026-03-03"]))
one = pd.Timedelta(days=1)
print((days.diff() == one).tolist())
print((days.sort_values().diff() == one).tolist())`),
      { h: "Sessions counted as days" },
      run("pit-twice", "two sessions on one day", P`
import pandas as pd

days = pd.to_datetime(pd.Series(["2026-03-02", "2026-03-02", "2026-03-03"]))
print(len(days), days.nunique())`),
      { ul: [ "Remove repeated days before looking for runs, or a second session breaks the streak." ] },
      page("Connections"),
      { ul: [ "**Back:** PA1.5 cleaning, PA1.6 `groupby`, PA1.7 `pivot_table`.", "**Next:** PA2.1 treats dates as a time series.", "**Later:** the data capstone builds a dashboard on your own study data." ] },
      page("Good practice"),
      { ul: [ "Keep the raw file as it is; clean it in code.", "Print how many rows were dropped, so the reader can judge.", "Say what the data cannot show: hours at a desk are not the same as learning." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Load and clean*, *Hours by subject and week*, then *Streak and findings*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["Monday of a day", "`day - pd.to_timedelta(day.dt.dayofweek, unit=\"D\")`"], ["every Monday", "`pd.date_range(a, b, freq=\"7D\")`"], ["fill missing weeks", "`s.reindex(every, fill_value=0)`"], ["distinct days", "`d.drop_duplicates().sort_values()`"], ["new run here", "`d.diff() != pd.Timedelta(days=1)`"], ["run numbers", "`new.cumsum()`"], ["share", "`s / s.sum()`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import pandas as pd
s = pd.to_datetime(pd.Series(["2026-03-02 23:30", "2026-03-08 09:00"]))
day = s.dt.normalize()
week = day - pd.to_timedelta(day.dt.dayofweek, unit="D")
print(week.dt.strftime("%d %b").tolist())`, why: "2 March is a Monday and 8 March the Sunday after, so both belong to the same week.", concepts: ["pd-weekly"] },
        { id: "p2", src: P`
import pandas as pd
d = pd.to_datetime(pd.Series(["2026-01-30", "2026-01-31", "2026-02-01", "2026-02-03"]))
ids = (d.diff() != pd.Timedelta(days=1)).cumsum()
print(ids.tolist())`, why: "The month end is still one day on; 3 February follows a gap, so a new run starts.", concepts: ["pd-streak"] },
        { id: "p3", src: P`
import pandas as pd
df = pd.DataFrame({"m": ["30", "??", "900"]})
m = pd.to_numeric(df["m"], errors="coerce")
print(int(m.between(5, 240).sum()))`, why: "The word becomes a gap, and 900 is out of range, so one row is kept.", concepts: ["pd-pipeline"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap to number the runs of days.", src: "import pandas as pd\n\nd = pd.to_datetime(pd.Series([\"2026-03-02\", \"2026-03-05\"]))\nnew = d.diff() != pd.Timedelta(days=1)\nprint(new.@@().tolist())", out: "[1, 2]", answer: "cumsum", concepts: ["pd-streak"] } ],
      bug: [ { id: "b1", q: "It should print the days studied: 2.", src: "import pandas as pd\n\nd = pd.to_datetime(pd.Series([\"2026-03-02\", \"2026-03-02\", \"2026-03-03\"]))\nprint(len(d))", out: "2", fixedText: "prints 2", why: "Count different days with d.nunique().", concepts: ["pd-streak"] } ]
    },
    flashcards: [
      ["The order of a small analysis?", "Look, clean, summarise, say what you found."],
      ["Why clean in one function?", "Every later step starts from the same tidy table."],
      ["The Monday of a date `day`?", "`day - pd.to_timedelta(day.dt.dayofweek, unit=\"D\")`"],
      ["Why `reindex` the weekly totals?", "A week with no rows would not appear."],
      ["What starts a new run of days?", "A step from the day before that is not one day."],
      ["What does `new.cumsum()` give?", "A number for each run."],
      ["Days, not sessions?", "Drop repeated days first."]
    ],
    quiz: [
      { q: "`groupby` on weeks with no sessions in one of them…", opts: ["shows that week as 0", "raises an error", "leaves that week out", "shows it as NaN"], ans: 2, why: "Only groups that exist are made." },
      { q: "`day.dt.dayofweek` for a Monday is…", opts: ["0", "1", "7", "5"], ans: 0, why: "Monday counts as 0 and Sunday as 6." },
      { q: "Before `diff()` on a column of days, you should…", opts: ["convert them to text first", "add one day", "sum them", "sort them and drop repeats"], ans: 3, why: "`diff` compares each value with the one before it." },
      { q: "Rows with minutes of 600 should be…", opts: ["set to 240, the limit", "removed, and counted", "kept", "changed to 60"], ans: 1, why: "An impossible value is not guessed at." }
    ]
  });

  var MINI = "start,subject,minutes,kind\n2026-03-02 16:00,maths,60,homework\n2026-03-02 16:00,maths,60,homework\n2026-03-03 17:00, IT ,30,revision\n2026-03-04 17:00,computing,oops,revision\n2026-03-05 17:00,maths,50,practice\n2026-03-20 17:00,it,500,practice\n";
  var TIDY = "start,subject,minutes,kind\n2026-03-02 16:00,maths,60,homework\n2026-03-03 16:00,Maths,90,revision\n2026-03-04 16:00,it,30,revision\n2026-03-16 16:00,computing,120,practice\n";

  K.add({ tasks: {
    "PA1.8-clean": { lesson: "PA1.8", title: "Load and clean", tier: "warm-up", minutes: 15, concepts: ["pd-pipeline"], requires: ["py-file"],
      statement: ["`study.csv` is beside your program, with `start`, `subject`, `minutes` and `kind`.", "Clean it as the lesson does: remove exact copies; tidy `subject` (no end spaces, lower case); turn `minutes` into numbers and keep only 5 to 240.", "Print `rows: N`, then `minutes: M` as a whole number, then the sorted list of subjects."],
      fs: SD,
      starter: "import pandas as pd\n\ndf = pd.read_csv(\"study.csv\")\n",
      examples: [{ stdin: "", out: "rows: 61\nminutes: 2870\n['computing', 'it', 'maths']" }],
      hidden: [{ stdin: "", fs: { "study.csv": MINI }, out: "rows: 3\nminutes: 140\n['it', 'maths']" }, { stdin: "", fs: { "study.csv": TIDY }, out: "rows: 4\nminutes: 300\n['computing', 'it', 'maths']" }],
      rules: [uses(/to_numeric/, "Turn minutes into numbers with to_numeric.")],
      hints: ["drop_duplicates() first, then .str.strip().str.lower() on subject.", "pd.to_numeric(..., errors=\"coerce\"), then keep rows where it is between(5, 240).", "sorted(df[\"subject\"].unique().tolist()) gives the list."],
      answer: P`
import pandas as pd

df = pd.read_csv("study.csv").drop_duplicates()
df["subject"] = df["subject"].str.strip().str.lower()
df["minutes"] = pd.to_numeric(df["minutes"], errors="coerce")
df = df[df["minutes"].between(5, 240)]
print("rows:", len(df))
print("minutes:", int(df["minutes"].sum()))
print(sorted(df["subject"].unique().tolist()))` },
    "PA1.8-hours": { lesson: "PA1.8", title: "Hours by subject and week", tier: "core", minutes: 20, concepts: ["pd-weekly", "pd-pipeline"], requires: ["py-fstring"],
      statement: ["`study.csv` is beside your program, in the same shape as the lesson's. Clean it the same way.", "First, print one line for each subject, most hours first: `subject hours`, with hours to 1 decimal place. Equal hours go in name order.", "Then print `busiest week: YYYY-MM-DD (H hours)`, using that week's Monday and hours to 1 decimal place. If two weeks tie, take the earlier."],
      fs: SD,
      starter: "import pandas as pd\n\ndf = pd.read_csv(\"study.csv\")\n",
      examples: [{ stdin: "", out: "computing 21.3\nmaths 17.4\nit 9.1\nbusiest week: 2026-03-02 (7.3 hours)" }],
      hidden: [{ stdin: "", fs: { "study.csv": MINI }, out: "maths 1.8\nit 0.5\nbusiest week: 2026-03-02 (2.3 hours)" }, { stdin: "", fs: { "study.csv": TIDY }, out: "maths 2.5\ncomputing 2.0\nit 0.5\nbusiest week: 2026-03-02 (3.0 hours)" }],
      rules: [uses(/groupby/, "Total with groupby.")],
      hints: ["hours = df.groupby(\"subject\")[\"minutes\"].sum() / 60, then sort_values(ascending=False, kind=\"stable\").", "Make week = day - pd.to_timedelta(day.dt.dayofweek, unit=\"D\"), with day = df[\"start\"].dt.normalize().", "weekly.idxmax() is the first Monday with the biggest total; .strftime(\"%Y-%m-%d\") writes it."],
      answer: P`
import pandas as pd

df = pd.read_csv("study.csv").drop_duplicates()
df["subject"] = df["subject"].str.strip().str.lower()
df["minutes"] = pd.to_numeric(df["minutes"], errors="coerce")
df = df[df["minutes"].between(5, 240)].copy()
df["start"] = pd.to_datetime(df["start"], format="%Y-%m-%d %H:%M")

hours = df.groupby("subject")["minutes"].sum() / 60
for name, h in hours.sort_values(ascending=False, kind="stable").items():
    print(f"{name} {h:.1f}")

day = df["start"].dt.normalize()
week = day - pd.to_timedelta(day.dt.dayofweek, unit="D")
weekly = df.groupby(week)["minutes"].sum() / 60
best = weekly.idxmax()
print(f"busiest week: {best.strftime('%Y-%m-%d')} ({weekly[best]:.1f} hours)")` },
    "PA1.8-streak": { lesson: "PA1.8", title: "Streak and findings", tier: "stretch", minutes: 25, concepts: ["pd-streak", "pd-pipeline"], requires: ["py-fstring"],
      statement: ["`study.csv` is beside your program. Clean it as before.", "Print `longest streak: N days`, counting days with at least one usable session.", "Then print one findings line: `Most time went on X: H hours of T.` with the hours of the top subject and of everything, each to 1 decimal place. If subjects tie, take the first in name order."],
      fs: SD,
      starter: "import pandas as pd\n\ndf = pd.read_csv(\"study.csv\")\n",
      examples: [{ stdin: "", out: "longest streak: 10 days\nMost time went on computing: 21.3 hours of 47.8." }],
      hidden: [{ stdin: "", fs: { "study.csv": MINI }, out: "longest streak: 2 days\nMost time went on maths: 1.8 hours of 2.3." }, { stdin: "", fs: { "study.csv": TIDY }, out: "longest streak: 3 days\nMost time went on maths: 2.5 hours of 5.0." }],
      hints: ["days = df[\"start\"].dt.normalize().drop_duplicates().sort_values().", "run_id = (days.diff() != pd.Timedelta(days=1)).cumsum(), then days.groupby(run_id).size().max().", "hours.idxmax() gives the first name with the most, because groupby sorts the names."],
      answer: P`
import pandas as pd

df = pd.read_csv("study.csv").drop_duplicates()
df["subject"] = df["subject"].str.strip().str.lower()
df["minutes"] = pd.to_numeric(df["minutes"], errors="coerce")
df = df[df["minutes"].between(5, 240)].copy()
df["start"] = pd.to_datetime(df["start"], format="%Y-%m-%d %H:%M")

days = df["start"].dt.normalize().drop_duplicates().sort_values()
run_id = (days.diff() != pd.Timedelta(days=1)).cumsum()
print(f"longest streak: {days.groupby(run_id).size().max()} days")

hours = df.groupby("subject")["minutes"].sum() / 60
top = hours.idxmax()
print(f"Most time went on {top}: {hours[top]:.1f} hours of {hours.sum():.1f}.")` }
  } });

  K.add({ cards: {
    "pa18-clean": { lesson: "PA1.8", kind: "write", concepts: ["pd-pipeline"], vary: function (r) {
      var good = some(r, 3, 10, 90), bad = pick(r, ["0", "900", "x", "-20"]), i = r(4);
      var all = good.map(String); all.splice(i, 0, bad);
      var total = good[0] + good[1] + good[2];
      var head = "import pandas as pd\n\ns = pd.Series([\"" + all.join("\", \"") + "\"])\n";
      return { prompt: "Print the total of the values in `s` that are numbers from 5 to 240, as a whole number.", starter: head,
        cases: [{ stdin: "", out: String(total) }], rules: [uses(/between|>=/, "State the range.")],
        answer: head + "n = pd.to_numeric(s, errors=\"coerce\")\nprint(int(n[n.between(5, 240)].sum()))" }; } },
    "pa18-week": { lesson: "PA1.8", kind: "write", concepts: ["pd-weekly"], vary: function (r) {
      var d = 2 + r(27), dd = (d < 10 ? "0" : "") + d, monday = d - ((new Date(Date.UTC(2026, 2, d)).getUTCDay() + 6) % 7);
      var head = "import pandas as pd\n\nday = pd.to_datetime(pd.Series([\"2026-03-" + dd + "\"]))\n";
      return { prompt: "Print the list with the Monday of that week, as `YYYY-MM-DD` text.", starter: head,
        cases: [{ stdin: "", out: "['2026-03-" + (monday < 10 ? "0" : "") + monday + "']" }], rules: [uses(/dayofweek|weekday/, "Work it out from the day of the week.")],
        answer: head + "monday = day - pd.to_timedelta(day.dt.dayofweek, unit=\"D\")\nprint(monday.dt.strftime(\"%Y-%m-%d\").tolist())" }; } },
    "pa18-streak": { lesson: "PA1.8", kind: "predict", concepts: ["pd-streak"], vary: function (r) {
      var start = 1 + r(5), a = 1 + r(3), gap = 2 + r(3), b = 1 + r(3), days = [], i;
      for (i = 0; i < a; i++) days.push(start + i);
      for (i = 0; i < b; i++) days.push(start + a - 1 + gap + i);
      var lit = days.map(function (n) { return "\"2026-05-" + (n < 10 ? "0" : "") + n + "\""; });
      return { prompt: "What does this print?", src: "import pandas as pd\n\nd = pd.to_datetime(pd.Series([" + lit.join(", ") + "]))\nrun_id = (d.diff() != pd.Timedelta(days=1)).cumsum()\nprint(d.groupby(run_id).size().max())", why: "The gap splits the days into runs of " + a + " and " + b + "." }; } }
  } });
})();

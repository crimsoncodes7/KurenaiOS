/* Kurenai OS — data/content/code-pa1a.js
   Code · the data-analysis track, PA1.1–1.4 "Working with data in pandas"
   (docs/code-plan.md, docs/python-plan.md).

   pandas runs in the app's Python. Every table here is made up for the
   lesson. Print small tables and rounded numbers only.                    */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var P = function (s) { return String.raw(s).replace(/^\n/, "").replace(/\s+$/, ""); };
  function run(id, cap, src, stdin, fs) { var r = { id: id, cap: cap, src: src, stdin: stdin || "" }; if (fs) r.fs = fs; return { run: r }; }
  function page(t) { return { page: t }; }
  function call(t, h, body) { return { callout: { t: t, h: h, body: body } }; }
  function cs(cap, src) { return { code: { lang: "csharp", cap: cap, src: src } }; }
  function pick(r, list) { return list[r(list.length)]; }
  function some(r, n, lo, hi) { var o = []; for (var i = 0; i < n; i++) o.push(lo + r(hi - lo + 1)); return o; }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(s); }, msg: msg }; }
  function avoid(re, msg, id) { return { id: id || "avoid", test: function (s) { return !re.test(s); }, msg: msg }; }

  /* ================================================================
     PA1.1 Series and DataFrames
     ================================================================ */
  K.add({ concepts: {
    "pd-frame": { name: "DataFrames", lesson: "PA1.1", about: "a table in one object" },
    "pd-series": { name: "Series and the index", lesson: "PA1.1", about: "one column, with labels" },
    "pd-column": { name: "Column arithmetic", lesson: "PA1.1", about: "a whole column at once" }
  } });

  K.lesson("PA1.1", {
    notes: [
      page("The problem it solves"),
      { ul: [ "Most data is a table: rows of things, columns of facts about them.", "As a list of dictionaries, every question needs its own loop.", "**pandas** is a Python library that holds the whole table in one object, and answers questions about whole columns." ] },
      page("Core idea"),
      { ul: [ "A **DataFrame** is a table. Each column has a name and one type.", "A **Series** is one column: the values, each with a label.", "The row labels are called the **index**. By default they are 0, 1, 2…" ] },
      run("first", "a table from a dictionary of columns", P`
import pandas as pd

marks = pd.DataFrame({
    "name": ["Ada", "Kai", "Lin"],
    "maths": [91, 74, 88],
    "art": [85, 66, 79],
})
print(marks)`),
      { ul: [ "`pd` is the usual short name for pandas.", "The column of 0, 1, 2 on the left is the index. It is not a column of the data." ] },
      run("records", "beside a list of dictionaries", P`
import pandas as pd

rows = [{"name": "Ada", "maths": 91},
        {"name": "Kai", "maths": 74},
        {"name": "Lin", "maths": 88}]

print(sum(r["maths"] for r in rows))

marks = pd.DataFrame(rows)
print(marks["maths"].sum())`),
      cs("the C# you know: a list of records, asked with LINQ", "var rows = new List<Mark> { new(\"Ada\", 91), new(\"Kai\", 74), new(\"Lin\", 88) };\nConsole.WriteLine(rows.Sum(r => r.Maths));\n\nrecord Mark(string Name, int Maths);"),
      { ul: [ "A list of records is organised by **rows**: one object for each student.", "A DataFrame is organised by **columns**: one typed block of values for each fact." ] },
      page("Rules"),
      { ul: [
        "`df[\"maths\"]` is one column, a Series. The name must match exactly, capitals too.",
        "`df.shape` is (rows, columns). `len(df)` is the number of rows. `shape` is a value, not a method you call.",
        "`df.columns` holds the column names, `df.index` the row labels.",
        "`df.dtypes` gives each column's type. Text is `str`, whole numbers `int64`, decimals `float64`.",
        "All the columns of one DataFrame are the same length."
      ] },
      run("shape", "size, names and the first rows", P`
import pandas as pd

scores = pd.DataFrame({"round": [1, 2, 3, 4, 5, 6, 7],
                       "score": [12, 18, 9, 22, 17, 25, 14]})
print(scores.shape, len(scores))
print(scores.columns.tolist())
print(scores.index.tolist())
print(scores.head(3))`),
      { ul: [ "`head()` gives the first 5 rows; `head(3)` the first 3. `tail()` gives the last ones." ] },
      run("types", "one type a column", P`
import pandas as pd

shop = pd.DataFrame({"item": ["pen", "pad"],
                     "price": [0.8, 2.5],
                     "stock": [40, 12],
                     "sold_out": [False, False]})
print(shop.dtypes)`),
      { ul: [ "A **dtype** is the type of every value in a column.", "Before pandas 3, text columns showed as `object`. Now they show as `str`." ] },
      run("describe", "a summary of each number column", P`
import pandas as pd

marks = pd.DataFrame({"name": ["Ada", "Kai", "Lin", "Mo"],
                      "maths": [91, 74, 88, 67],
                      "art": [85, 66, 79, 90]})
print(marks.describe().round(1))`),
      { ul: [
        "`describe()` leaves out the text column.",
        "`50%` is the median. `25%` and `75%` are the quartiles.",
        "`std` is the sample standard deviation: it divides by n − 1."
      ] },
      page("Variations"),
      { h: "A Series on its own" },
      run("series", "values with labels, looked up by label", P`
import pandas as pd

stock = pd.Series([40, 12, 7], index=["pen", "pad", "ink"])
print(stock)
print(stock["pad"])
print(stock.sum(), stock.max(), stock.idxmax())`),
      { ul: [ "It is a bit like a dictionary that keeps its order and can do sums.", "`max()` gives the largest value; `idxmax()` gives its **label**." ] },
      { h: "Arithmetic on whole columns" },
      run("maths", "no loop: the sum is written once", P`
import pandas as pd

basket = pd.DataFrame({"item": ["pen", "pad", "ink"],
                       "price": [0.8, 2.5, 3.0],
                       "count": [5, 2, 1]})
basket["cost"] = basket["price"] * basket["count"]
print(basket)
print(basket["cost"].sum())`),
      { ul: [
        "`column * column` works row by row, as NumPy arrays do.",
        "`basket[\"cost\"] = …` adds a new column, or replaces one."
      ] },
      { h: "Across a row" },
      run("across", "axis=1 gives one answer for each row", P`
import pandas as pd

marks = pd.DataFrame({"maths": [91, 74], "art": [85, 66]},
                     index=["Ada", "Kai"])
print(marks.mean())
print(marks.mean(axis=1))`),
      { h: "Names as the index" },
      run("setindex", "set_index makes a column the labels", P`
import pandas as pd

marks = pd.DataFrame({"name": ["Ada", "Kai"], "maths": [91, 74]})
by_name = marks.set_index("name")
print(by_name)
print(by_name["maths"]["Kai"])
print(by_name["maths"].to_dict())`),
      { ul: [ "`set_index` returns a new table. `marks` is unchanged." ] },
      page("Under the hood"),
      { ul: [ "A number column is stored as a NumPy array, so a sum over it runs in compiled code.", "The index is used to **match** rows. Adding two Series matches their labels, not their positions." ] },
      run("align", "labels are matched; a missing one gives NaN", P`
import pandas as pd

monday = pd.Series({"pen": 3, "pad": 1})
friday = pd.Series({"pad": 4, "ink": 2})
print(monday + friday)
print(monday.add(friday, fill_value=0))`),
      { ul: [ "`NaN` (not a number) is how pandas marks a missing number.", "A column of numbers with NaN in it is `float64`, so whole numbers print with `.0`." ] },
      page("Pitfalls"),
      { h: "A list left open — SyntaxError" },
      run("pit-open", "the ] after 2 is missing", P`
import pandas as pd

df = pd.DataFrame({"a": [1, 2, "b": [3, 4]})
print(df)`),
      { h: "Calling shape — TypeError" },
      run("pit-shape", "shape is a value, not a method", P`
import pandas as pd

df = pd.DataFrame({"a": [1, 2, 3]})
print(df.shape())`),
      { h: "A capital in the wrong place — KeyError" },
      run("pit-key", "column names match exactly", P`
import pandas as pd

df = pd.DataFrame({"maths": [91, 74]})
print(df["Maths"])`),
      { h: "Columns of different lengths — ValueError" },
      run("pit-length", "every column needs a value on every row", P`
import pandas as pd

df = pd.DataFrame({"name": ["Ada", "Kai"], "maths": [91]})`),
      { h: "A mean of text — TypeError" },
      run("pit-mean", "ask for the number columns only", P`
import pandas as pd

df = pd.DataFrame({"name": ["Ada", "Kai"], "maths": [91, 74]})
print(df.mean(numeric_only=True))
print(df.mean())`),
      { h: "in looks at the labels" },
      run("pit-in", "not at the values", P`
import pandas as pd

maths = pd.Series([91, 74])
print(91 in maths)
print(0 in maths)
print(91 in maths.to_numpy())`),
      page("Connections"),
      { ul: [ "**Back:** PY1.7 dictionaries; PY3.7 NumPy arrays; Maths Statistics for the median, quartiles and standard deviation.", "**Next:** PA1.2 loads a table from a file.", "**Later:** PA1.6 summarises a table group by group, much like SQL's GROUP BY." ] },
      page("Good practice"),
      { ul: [ "Look before you work: `shape`, `head()` and `dtypes`.", "Do arithmetic on whole columns. A loop over rows is a sign to stop and think.", "Give columns short, clear names with no spaces." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Look at the table* and *Both papers*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["a table", "`pd.DataFrame({\"a\": [1, 2]})`"], ["its size", "`df.shape`"], ["the first rows", "`df.head()`"], ["the types", "`df.dtypes`"], ["a summary", "`df.describe()`"], ["one column", "`df[\"a\"]`"], ["a new column", "`df[\"c\"] = df[\"a\"] * 2`"], ["the label of the largest", "`s.idxmax()`"], ["names as labels", "`df.set_index(\"name\")`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import pandas as pd
df = pd.DataFrame({"a": [1, 2, 3, 4], "b": [5, 6, 7, 8]})
print(df.shape, len(df))
print(df["a"].sum() * 2)`, why: "Four rows and two columns; len counts rows.", concepts: ["pd-frame"] },
        { id: "p2", src: P`
import pandas as pd
s = pd.Series([5, 9, 2], index=["x", "y", "z"])
print(s["y"], s.idxmax(), s.sum())`, why: "Lookup is by label, and idxmax gives a label.", concepts: ["pd-series"] },
        { id: "p3", src: P`
import pandas as pd
a = pd.Series([1, 2], index=["m", "n"])
b = pd.Series([10, 20], index=["n", "m"])
print((a + b).to_dict())`, why: "The labels are matched, so m gets 1 + 20.", concepts: ["pd-series", "pd-column"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap to add a column of totals.", src: "import pandas as pd\n\ndf = pd.DataFrame({\"p1\": [30, 40], \"p2\": [50, 20]})\ndf[\"total\"] = @@\nprint(df[\"total\"].tolist())", out: "[80, 60]", answer: "df[\"p1\"] + df[\"p2\"]", concepts: ["pd-column"] } ],
      bug: [ { id: "b1", q: "It should print the number of rows and columns: (2, 1).", src: "import pandas as pd\n\ndf = pd.DataFrame({\"a\": [7, 8]})\nprint(df.shape())", out: "(2, 1)", fixedText: "prints (2, 1)", why: "shape is an attribute, so no brackets.", concepts: ["pd-frame"] } ]
    },
    flashcards: [
      ["What is a DataFrame?", "A table: named columns of one type each, with labelled rows."],
      ["What is a Series?", "One column: values with labels."],
      ["What is the index?", "The row labels."],
      ["What does `df.shape` give?", "(rows, columns)."],
      ["What is a text column's dtype in pandas 3?", "`str`"],
      ["`s.max()` against `s.idxmax()`?", "The largest value, against its label."],
      ["How does `s + t` pair up values?", "By label, not by position."]
    ],
    quiz: [
      { q: "`len(df)` on a table of 30 rows and 4 columns is…", opts: ["4", "120", "30", "34"], ans: 2, why: "`len` counts rows, not columns." },
      { q: "`describe()` on a table with a name column and two mark columns shows…", opts: ["the two mark columns", "all three columns", "only the name column", "an error"], ans: 0, why: "By default only number columns are summed up." },
      { q: "`df[\"a\"] * df[\"b\"]` gives…", opts: ["one number", "a new DataFrame of every pair", "an error", "a Series, one product a row"], ans: 3, why: "Arithmetic is row by row." },
      { q: "A column of whole numbers with one value missing has dtype…", opts: ["int64", "float64", "string", "bool"], ans: 1, why: "NaN is a float, so the column becomes float64." }
    ]
  });

  K.add({ tasks: {
    "PA1.1-look": { lesson: "PA1.1", title: "Look at the table", tier: "warm-up", minutes: 12, concepts: ["pd-frame", "pd-series"], requires: ["py-comp", "py-fstring"],
      statement: ["Each line of input is a name and a mark, split by a space.", "Put them in a DataFrame with the columns `name` and `mark`. Print its shape, then the mean mark to one decimal place, then the name with the highest mark. The first one wins a tie."],
      starter: "import sys\n\nimport pandas as pd\n\nrows = [line.split() for line in sys.stdin]\n",
      examples: [{ stdin: "Ada 91\nKai 74\nLin 88", out: "(3, 2)\n84.3\nAda" }],
      hidden: [{ stdin: "Mo 9\nZed 40", out: "(2, 2)\n24.5\nZed" }, { stdin: "Bo 70\nCy 70\nDi 65", out: "(3, 2)\n68.3\nBo" }],
      rules: [uses(/DataFrame/, "Put the data in a DataFrame.")],
      hints: ["pd.DataFrame(rows, columns=[\"name\", \"mark\"]) takes a list of lists.", "The marks are still text: df[\"mark\"] = df[\"mark\"].astype(int).", "df.set_index(\"name\")[\"mark\"].idxmax() gives the name."],
      answer: P`
import sys

import pandas as pd

rows = [line.split() for line in sys.stdin]
df = pd.DataFrame(rows, columns=["name", "mark"])
df["mark"] = df["mark"].astype(int)
print(df.shape)
print(f"{df['mark'].mean():.1f}")
print(df.set_index("name")["mark"].idxmax())` },
    "PA1.1-papers": { lesson: "PA1.1", title: "Both papers", tier: "core", minutes: 18, concepts: ["pd-column", "pd-series"], requires: ["py-comp", "py-dict"],
      statement: ["Each line of input is a name, a mark on paper 1 (out of 80) and a mark on paper 2 (out of 120).", "Add a column `percent`: the two marks together, as a percentage of 200.", "Print a dictionary of name to percent, rounded to one decimal place. Then print the mean of each paper, paper 1 first, as a dictionary rounded the same way."],
      starter: "import sys\n\nimport pandas as pd\n\nrows = []\nfor line in sys.stdin:\n    name, one, two = line.split()\n    rows.append({\"name\": name, \"paper1\": int(one), \"paper2\": int(two)})\n",
      examples: [{ stdin: "Ada 71 100\nKai 40 61", out: "{'Ada': 85.5, 'Kai': 50.5}\n{'paper1': 55.5, 'paper2': 80.5}" }],
      hidden: [{ stdin: "Lin 80 120\nMo 0 1\nZed 33 66", out: "{'Lin': 100.0, 'Mo': 0.5, 'Zed': 49.5}\n{'paper1': 37.7, 'paper2': 62.3}" }],
      rules: [avoid(/iterrows|\.apply\s*\(/, "Work on whole columns.")],
      hints: ["df = pd.DataFrame(rows), then df[\"paper1\"] + df[\"paper2\"] adds them row by row.", "df.set_index(\"name\")[\"percent\"].round(1).to_dict() makes the first dictionary.", "df[[\"paper1\", \"paper2\"]].mean() is a Series; round it and use to_dict()."],
      answer: P`
import sys

import pandas as pd

rows = []
for line in sys.stdin:
    name, one, two = line.split()
    rows.append({"name": name, "paper1": int(one), "paper2": int(two)})

df = pd.DataFrame(rows)
df["percent"] = (df["paper1"] + df["paper2"]) / 200 * 100
print(df.set_index("name")["percent"].round(1).to_dict())
print(df[["paper1", "paper2"]].mean().round(1).to_dict())` }
  } });

  K.add({ cards: {
    "pa11-shape": { lesson: "PA1.1", kind: "predict", concepts: ["pd-frame"], vary: function (r) {
      var rows = 2 + r(4), col = pick(r, ["score", "price", "age"]), xs = some(r, rows, 1, 30);
      return { prompt: "What does this print?", src: "import pandas as pd\n\ndf = pd.DataFrame({\"id\": list(range(" + rows + ")), \"" + col + "\": [" + xs.join(", ") + "]})\nprint(df.shape, len(df))\nprint(df[\"" + col + "\"].max())", why: "shape is (rows, columns); len counts rows." }; } },
    "pa11-label": { lesson: "PA1.1", kind: "predict", concepts: ["pd-series"], vary: function (r) {
      var xs = some(r, 3, 1, 40), keys = pick(r, [["pen", "pad", "ink"], ["mon", "tue", "wed"], ["red", "blue", "green"]]), i = r(3);
      return { prompt: "What does this print?", src: "import pandas as pd\n\ns = pd.Series([" + xs.join(", ") + "], index=[\"" + keys.join("\", \"") + "\"])\nprint(s[\"" + keys[i] + "\"])\nprint(s.idxmin())", why: "Values are found by label, and idxmin gives the label of the smallest." }; } },
    "pa11-cost": { lesson: "PA1.1", kind: "write", concepts: ["pd-column"], vary: function (r) {
      var p = some(r, 3, 2, 9), n = some(r, 3, 1, 6), names = pick(r, [["price", "count"], ["rate", "hours"], ["weight", "number"]]);
      var total = p[0] * n[0] + p[1] * n[1] + p[2] * n[2];
      var head = "import pandas as pd\n\ndf = pd.DataFrame({\"" + names[0] + "\": [" + p.join(", ") + "], \"" + names[1] + "\": [" + n.join(", ") + "]})\n";
      return { prompt: "`df` has the columns `" + names[0] + "` and `" + names[1] + "`. Print the total of " + names[0] + " times " + names[1] + " over all the rows.",
        starter: head, cases: [{ stdin: "", out: String(total) }], rules: [avoid(/\bfor\b/, "No loop: multiply the columns.")],
        answer: head + "print((df[\"" + names[0] + "\"] * df[\"" + names[1] + "\"]).sum())" }; } }
  } });

  /* ================================================================
     PA1.2 Reading and saving data
     ================================================================ */
  var LOG = "date,subject,minutes,score\n2026-03-02,maths,45,72\n2026-03-03,art,30,-\n2026-03-04,cs,,80\n2026-03-06,maths,50,65\n";
  var L = { "log.csv": LOG };

  K.add({ concepts: {
    "pd-readcsv": { name: "Loading a CSV", lesson: "PA1.2", about: "types, dates, missing marks" },
    "pd-loadcheck": { name: "Checking a load", lesson: "PA1.2", about: "shape, dtypes, gaps" },
    "pd-writefile": { name: "Saving a table", lesson: "PA1.2", about: "CSV and JSON, without the index" }
  } });

  K.lesson("PA1.2", {
    notes: [
      page("The problem it solves"),
      { ul: [ "Real tables live in files, and a file is only text.", "Someone, or something, must decide which text is a number, which is a date and which means \"nothing here\".", "`read_csv` guesses. You tell it where it would guess wrong, then check what you got." ] },
      page("Core idea"),
      { ul: [ "`pd.read_csv(\"file.csv\")` reads a **CSV** file (comma-separated values) into a DataFrame.", "The first line gives the column names.", "The lessons here use a small made-up study log, `log.csv`, beside the program." ] },
      run("first", "from a file to a table", P`
import pandas as pd

log = pd.read_csv("log.csv")
print(log)`, "", L),
      { ul: [ "The empty field became `NaN`, a missing value.", "The `-` stayed as text: pandas does not know you meant \"no score\"." ] },
      run("guess", "what it decided each column is", P`
import pandas as pd

log = pd.read_csv("log.csv")
print(log.dtypes)`, "", L),
      { ul: [ "`date` is `str`: dates are not spotted unless you ask.", "`minutes` is `float64`, because one value is missing.", "`score` is `str`, spoilt by a single `-`." ] },
      page("Rules"),
      { ul: [
        "`na_values=[\"-\"]` adds more words that mean missing.",
        "`parse_dates=[\"date\"]` turns a column into dates.",
        "`usecols=[...]` loads only the columns you name.",
        "`dtype={\"code\": \"str\"}` fixes a column's type yourself.",
        "These names must match the header line exactly."
      ] },
      run("missing", "say that - means nothing", P`
import pandas as pd

log = pd.read_csv("log.csv", na_values=["-"])
print(log.dtypes)
print(log.isna().sum())
print(log["score"].mean().round(2))`, "", L),
      { ul: [ "`isna()` is True where a value is missing, so its sum counts the gaps in each column.", "`mean()` skips missing values: this is the mean of the three scores there are." ] },
      run("dates", "real dates can be compared and subtracted", P`
import pandas as pd

log = pd.read_csv("log.csv", parse_dates=["date"])
print(log["date"].dtype)
print(log["date"].max())
print((log["date"].max() - log["date"].min()).days)`, "", L),
      { ul: [ "A `datetime64` column holds moments in time, not text.", "The `[us]` means it counts in microseconds." ] },
      page("Variations"),
      { h: "Only some columns" },
      run("usecols", "leave the rest in the file", P`
import pandas as pd

log = pd.read_csv("log.csv", usecols=["subject", "minutes"])
print(log)`, "", L),
      { h: "Text that looks like a number" },
      run("codes", "leading zeros matter in a code", P`
import pandas as pd

print(pd.read_csv("parts.csv")["code"].tolist())
parts = pd.read_csv("parts.csv", dtype={"code": "str"})
print(parts["code"].tolist())`, "", { "parts.csv": "code,stock\n007,4\n012,9\n" }),
      { h: "Words that already mean missing" },
      run("defaults", "NA, None, null and empty are missing by default", P`
import pandas as pd

print(pd.read_csv("who.csv")["code"].isna().sum())
kept = pd.read_csv("who.csv", keep_default_na=False)
print(kept["code"].tolist())`, "", { "who.csv": "code,n\nNA,1\nNone,2\n,3\nnull,4\nUK,5\n" }),
      { ul: [ "If `NA` is real data (Namibia's country code, say), turn the defaults off and name your own with `na_values`." ] },
      { h: "Another separator" },
      run("semi", "semicolons between fields, commas in decimals", P`
import pandas as pd

prices = pd.read_csv("prices.csv", sep=";", decimal=",")
print(prices)
print(prices["price"].sum())`, "", { "prices.csv": "item;price\npen;0,80\npad;2,50\n" }),
      { h: "Missing values in whole numbers" },
      run("int", "Int64, with a capital I, can hold a gap", P`
import pandas as pd

log = pd.read_csv("log.csv", dtype={"minutes": "Int64"})
print(log["minutes"])`, "", L),
      { h: "Writing a CSV" },
      run("write", "index=False leaves the row numbers out", P`
import pandas as pd

log = pd.read_csv("log.csv", na_values=["-"])
maths = log[log["subject"] == "maths"]
maths.to_csv("maths.csv", index=False)
with open("maths.csv") as f:
    print(f.read(), end="")`, "", L),
      { ul: [ "`log[log[\"subject\"] == \"maths\"]` keeps the maths rows; PA1.3 is about that.", "`to_csv()` with no file name returns the text instead." ] },
      { h: "JSON" },
      run("json", "a list of objects, in and out", P`
import pandas as pd

books = pd.read_json("books.json")
print(books)
books.to_json("out.json", orient="records")
with open("out.json") as f:
    print(f.read())`, "", { "books.json": "[{\"title\": \"Dune\", \"pages\": 412},\n {\"title\": \"Emma\", \"pages\": null}]\n" }),
      { ul: [ "**JSON** is the text format of web data: lists and objects.", "`orient=\"records\"` writes one object a row.", "For date columns add `date_format=\"iso\"`, or they are written as large numbers." ] },
      page("Under the hood"),
      { ul: [ "`read_csv` reads every field as text, then tries to turn each whole column into numbers.", "One stray word, and the whole column stays text. It does not stop to tell you." ] },
      run("check", "check a load before trusting it", P`
import pandas as pd

log = pd.read_csv("log.csv", na_values=["-"], parse_dates=["date"])
print(log.shape)
print(log.dtypes.astype(str).to_dict())
print(log.isna().sum().to_dict())
assert len(log) == 4, "rows lost"
assert log["score"].between(0, 100).sum() == log["score"].count()
print("load looks right")`, "", L),
      { ul: [ "Check the **row count**, the **types**, the **gaps** and the **range** of the values.", "`count()` counts the values that are not missing." ] },
      page("Pitfalls"),
      { h: "A quote left open — SyntaxError" },
      run("pit-quote", "the file name never closes", P`
import pandas as pd

log = pd.read_csv("log.csv)
print(log)`, "", L),
      { h: "The wrong file name — FileNotFoundError" },
      run("pit-file", "the path starts from the folder you run in", P`
import pandas as pd

log = pd.read_csv("logs.csv")`, "", L),
      { h: "A column that is not there — ValueError" },
      run("pit-cols", "usecols matches capitals too", P`
import pandas as pd

log = pd.read_csv("log.csv", usecols=["Subject"])`, "", L),
      { h: "A mean of a text column — TypeError" },
      run("pit-str", "one - made score text", P`
import pandas as pd

log = pd.read_csv("log.csv")
print(log["score"].mean())`, "", L),
      { h: "A bad date, and no error" },
      run("pit-date", "the column quietly stays text", P`
import pandas as pd

log = pd.read_csv("when.csv", parse_dates=["day"])
print(log["day"].dtype)
print(log["day"].max())`, "", { "when.csv": "day\n2026-03-02\nsoon\n2026-03-04\n" }),
      { h: "An extra column after saving" },
      run("pit-index", "the index was written too", P`
import pandas as pd

log = pd.read_csv("log.csv")
log.to_csv("copy.csv")
print(pd.read_csv("copy.csv").columns.tolist())`, "", L),
      page("Choosing"),
      { table: { head: ["Format", "Good for", "Watch out for"], rows: [["CSV", "flat tables; any program opens it", "types are lost, so say them again on loading"], ["JSON", "web data, nested values", "larger; dates need `date_format=\"iso\"`"], ["SQLite", "several tables, and questions across them", "PA2.2"]] } },
      page("Connections"),
      { ul: [ "**Back:** PY2.3 reading CSV and JSON by hand with the standard library.", "**Next:** PA1.3 picks rows and columns out of the table.", "**Later:** PA1.5 cleans a file that is wrong in several ways." ] },
      page("Good practice"),
      { ul: [ "Never edit the original file by hand. Load it, clean it in code, save a new one.", "Name the types and missing words in `read_csv`, so the next load is the same.", "Write with `index=False` unless the index means something." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Count the gaps* and *A clean copy*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["load a CSV", "`pd.read_csv(\"a.csv\")`"], ["more missing words", "`na_values=[\"-\"]`"], ["dates", "`parse_dates=[\"date\"]`"], ["some columns", "`usecols=[\"a\", \"b\"]`"], ["a type", "`dtype={\"code\": \"str\"}`"], ["gaps per column", "`df.isna().sum()`"], ["save", "`df.to_csv(\"b.csv\", index=False)`"], ["JSON", "`pd.read_json`, `df.to_json(orient=\"records\")`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", fs: { "a.csv": "x,y\n1,a\n2,b\n,c\n" }, src: P`
import pandas as pd
df = pd.read_csv("a.csv")
print(df.shape, df["x"].dtype)
print(df["x"].sum())`, why: "The gap makes x float64, and sum skips it.", concepts: ["pd-readcsv"] },
        { id: "p2", fs: { "a.csv": "id,score\n01,7\n02,?\n" }, src: P`
import pandas as pd
df = pd.read_csv("a.csv", na_values=["?"])
print(df["id"].tolist())
print(df.isna().sum().to_dict())`, why: "id is read as a number, so the zeros go; ? is now missing.", concepts: ["pd-readcsv", "pd-loadcheck"] },
        { id: "p3", src: P`
import pandas as pd
df = pd.DataFrame({"a": [1, 2]})
print(df.to_csv(index=False), end="")`, why: "A header line, then one line a row, with no index.", concepts: ["pd-writefile"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so that score loads as a number.", src: "import pandas as pd\n\ndf = pd.read_csv(\"a.csv\", @@=[\"absent\"])\nprint(df[\"score\"].dtype)", out: "float64", answer: "na_values", fs: { "a.csv": "score\n4\nabsent\n" }, concepts: ["pd-readcsv"] } ],
      bug: [ { id: "b1", q: "The saved file should have just the columns name and mark.", src: "import pandas as pd\n\ndf = pd.DataFrame({\"name\": [\"Ada\"], \"mark\": [91]})\ndf.to_csv(\"out.csv\")\nprint(pd.read_csv(\"out.csv\").columns.tolist())", out: "['name', 'mark']", fixedText: "prints ['name', 'mark']", why: "Without index=False the row numbers are saved as a column.", concepts: ["pd-writefile"] } ]
    },
    flashcards: [
      ["How do you make `?` count as missing?", "`na_values=[\"?\"]` in `read_csv`."],
      ["How do you load a column as dates?", "`parse_dates=[\"date\"]`"],
      ["Why is a column of whole numbers `float64` after loading?", "A value is missing, and NaN is a float."],
      ["One stray word in a number column: what type is it?", "`str`, with no warning."],
      ["Gaps in each column?", "`df.isna().sum()`"],
      ["Keep the index out of a saved CSV?", "`to_csv(path, index=False)`"],
      ["Four checks after a load?", "Row count, types, gaps, range."]
    ],
    quiz: [
      { q: "A score column has one `-` in it. Without help, its dtype is…", opts: ["float64", "int64", "str", "bool"], ans: 2, why: "The whole column stays text." },
      { q: "`Unnamed: 0` appears after saving and loading. The cause is…", opts: ["the index was saved as a column", "a missing header in the data", "a semicolon separator", "usecols was not given"], ans: 0, why: "The row labels were saved as a column. Save with `index=False`." },
      { q: "`parse_dates` meets one value that is not a date. It…", opts: ["stops with an error", "drops that row", "makes that value today", "leaves the column as text"], ans: 3, why: "So check the dtype afterwards." },
      { q: "A column of product codes such as 007 should be loaded as…", opts: ["float64, to be safe", "str, with dtype=", "a date", "int64"], ans: 1, why: "A code is a name, not a quantity." }
    ]
  });

  K.add({ tasks: {
    "PA1.2-gaps": { lesson: "PA1.2", title: "Count the gaps", tier: "warm-up", minutes: 12, concepts: ["pd-readcsv", "pd-loadcheck"], requires: ["py-dict"],
      statement: ["`marks.csv` is beside your program, with the columns `name`, `maths` and `art`. A missing mark is empty or the word `absent`.", "Load it so that both mark columns are numbers. Print the number of rows, then a dictionary of the missing values in each column, then the mean maths mark to one decimal place."],
      fs: { "marks.csv": "name,maths,art\nAda,91,85\nKai,absent,66\nLin,88,\nMo,70,59\n" },
      starter: "import pandas as pd\n",
      examples: [{ stdin: "", out: "4\n{'name': 0, 'maths': 1, 'art': 1}\n83.0" }],
      hidden: [{ stdin: "", fs: { "marks.csv": "name,maths,art\nBo,absent,absent\nCy,50,1\nDi,61,\n" }, out: "3\n{'name': 0, 'maths': 1, 'art': 2}\n55.5" }],
      hints: ["read_csv takes na_values, a list of extra words for missing.", "df.isna().sum().to_dict() gives the gaps.", "f\"{df['maths'].mean():.1f}\" rounds to one place."],
      answer: P`
import pandas as pd

df = pd.read_csv("marks.csv", na_values=["absent"])
print(len(df))
print(df.isna().sum().to_dict())
print(f"{df['maths'].mean():.1f}")` },
    "PA1.2-clean": { lesson: "PA1.2", title: "A clean copy", tier: "core", minutes: 18, concepts: ["pd-readcsv", "pd-writefile"], requires: ["py-file"],
      statement: ["`raw.csv` has the columns `id`, `day`, `minutes` and `notes`, split by semicolons. `?` means the minutes are missing.", "Load only `id`, `day` and `minutes`. Keep `id` as text and `day` as a date.", "Save the result to `clean.csv` with commas and no index. Then print `True` if the dtype of `day` starts with `datetime64`, or `False` if not. Last, print the file."],
      fs: { "raw.csv": "id;day;minutes;notes\n007;2026-03-02;45;ok\n012;2026-03-03;?;left early\n" },
      starter: "import pandas as pd\n",
      examples: [{ stdin: "", out: "True\nid,day,minutes\n007,2026-03-02,45.0\n012,2026-03-03," }],
      hidden: [{ stdin: "", fs: { "raw.csv": "id;day;minutes;notes\n001;2025-12-31;?;x\n100;2026-01-01;5;y\n020;2026-01-02;90;z\n" }, out: "True\nid,day,minutes\n001,2025-12-31,\n100,2026-01-01,5.0\n020,2026-01-02,90.0" }],
      rules: [uses(/to_csv/, "Save the table with to_csv.")],
      hints: ["sep=\";\" sets the separator; usecols picks the three columns.", "Also pass dtype={\"id\": \"str\"}, parse_dates=[\"day\"] and na_values=[\"?\"].", "str(df[\"day\"].dtype).startswith(\"datetime64\") is the check."],
      answer: P`
import pandas as pd

df = pd.read_csv("raw.csv", sep=";", usecols=["id", "day", "minutes"],
                 dtype={"id": "str"}, parse_dates=["day"], na_values=["?"])
df.to_csv("clean.csv", index=False)
print(str(df["day"].dtype).startswith("datetime64"))
with open("clean.csv") as f:
    print(f.read(), end="")` }
  } });

  K.add({ cards: {
    "pa12-missing": { lesson: "PA1.2", kind: "predict", concepts: ["pd-readcsv"], vary: function (r) {
      var word = pick(r, ["?", "-", "none given"]), xs = some(r, 3, 1, 50), gap = r(3), told = r(2);
      var lines = xs.map(function (x, i) { return i === gap ? word : String(x); });
      return { prompt: "What does this print?", fs: { "a.csv": "n\n" + lines.join("\n") + "\n" },
        src: "import pandas as pd\n\ndf = pd.read_csv(\"a.csv\"" + (told ? ", na_values=[\"" + word + "\"]" : "") + ")\nprint(df[\"n\"].dtype)\nprint(df[\"n\"].isna().sum())",
        why: told ? "The word is now missing, so the column is numbers with one gap." : "The stray word keeps the whole column as text, with nothing missing." }; } },
    "pa12-check": { lesson: "PA1.2", kind: "write", concepts: ["pd-loadcheck"], vary: function (r) {
      var cols = pick(r, [["x", "y"], ["age", "score"], ["day", "steps"]]), rows = [], gaps = [0, 0], n = 3 + r(3);
      for (var i = 0; i < n; i++) { var row = some(r, 2, 1, 40).map(String), j = r(4); if (j < 2) { row[j] = ""; gaps[j]++; } rows.push(row.join(",")); }
      var fs = { "a.csv": cols.join(",") + "\n" + rows.join("\n") + "\n" };
      return { prompt: "`a.csv` is beside your program. Print the number of rows, then the total number of missing values in the whole table.", starter: "import pandas as pd\n\ndf = pd.read_csv(\"a.csv\")\n", fs: fs,
        cases: [{ stdin: "", out: n + "\n" + (gaps[0] + gaps[1]) }], rules: [uses(/isna|isnull|count/, "Ask the table where the gaps are.")],
        answer: "import pandas as pd\n\ndf = pd.read_csv(\"a.csv\")\nprint(len(df))\nprint(df.isna().sum().sum())" }; } },
    "pa12-save": { lesson: "PA1.2", kind: "write", concepts: ["pd-writefile"], vary: function (r) {
      var key = pick(r, ["item", "name", "city"]), v = pick(r, [["pen", "pad"], ["Ada", "Kai"], ["York", "Hull"]]), xs = some(r, 2, 1, 99);
      var head = "import pandas as pd\n\ndf = pd.DataFrame({\"" + key + "\": [\"" + v[0] + "\", \"" + v[1] + "\"], \"n\": [" + xs.join(", ") + "]})\n";
      return { prompt: "Print `df` as CSV text, without the index.", starter: head,
        cases: [{ stdin: "", out: key + ",n\n" + v[0] + "," + xs[0] + "\n" + v[1] + "," + xs[1] }], rules: [uses(/to_csv/, "Use to_csv.")],
        answer: head + "print(df.to_csv(index=False), end=\"\")" }; } }
  } });

  /* ================================================================
     PA1.3 Selecting and filtering
     ================================================================ */
  var CLASS = "name,form,maths,art\nAda,A,91,55\nKai,B,48,82\nLin,A,88,79\nMo,B,67,40\nZed,A,35,61\n";
  var C = { "class.csv": CLASS };

  K.add({ concepts: {
    "pd-locate": { name: "loc and iloc", lesson: "PA1.3", about: "by label, or by position" },
    "pd-mask": { name: "Filtering rows", lesson: "PA1.3", about: "masks, isin, between, query" },
    "pd-setloc": { name: "Changing chosen values", lesson: "PA1.3", about: "one loc, never chained" }
  } });

  K.lesson("PA1.3", {
    notes: [
      page("The problem it solves"),
      { ul: [ "You rarely want the whole table: just some columns, or the rows that pass a test.", "Sometimes you want to change only those rows.", "pandas does both without a loop, but has its own rules for the brackets." ] },
      page("Core idea"),
      { ul: [ "**Columns** are picked by name: `df[\"maths\"]`.", "**Rows** are picked by a **mask**: a Series of True and False, one for each row.", "The lessons here use `class.csv`, a made-up class of five." ] },
      run("columns", "one name, or a list of names", P`
import pandas as pd

df = pd.read_csv("class.csv")
print(df["maths"])
print(df[["name", "maths"]])`, "", C),
      { ul: [ "`df[\"maths\"]` is a Series.", "`df[[\"name\", \"maths\"]]` is a DataFrame: the inner brackets are a list of names." ] },
      run("mask", "a test makes a mask; the mask picks rows", P`
import pandas as pd

df = pd.read_csv("class.csv")
passed = df["maths"] >= 50
print(passed.tolist())
print(df[passed])
print(passed.sum(), "passed")`, "", C),
      { ul: [ "The kept rows keep their old labels: 0, 2 and 3." ] },
      page("Rules"),
      { ul: [
        "Join masks with `&` (and), `|` (or) and `~` (not). Never `and`, `or`, `not`.",
        "Put brackets round each comparison: `(df[\"a\"] > 1) & (df[\"b\"] < 5)`.",
        "`df.loc[rows, columns]` picks by **label**. A label slice includes its end.",
        "`df.iloc[rows, columns]` picks by **position**, counting from 0. A position slice leaves its end out, like a list.",
        "Both use square brackets, not round ones."
      ] },
      run("join", "and, or, not", P`
import pandas as pd

df = pd.read_csv("class.csv")
both = (df["maths"] >= 50) & (df["art"] >= 50)
either = (df["maths"] >= 90) | (df["art"] >= 80)
print(df[both]["name"].tolist())
print(df[either]["name"].tolist())
print(df[~both]["name"].tolist())`, "", C),
      run("loc", "labels: rows first, then columns", P`
import pandas as pd

df = pd.read_csv("class.csv").set_index("name")
print(df.loc["Kai"])
print(df.loc["Kai", "art"])
print(df.loc["Kai":"Mo", ["maths", "art"]])`, "", C),
      run("iloc", "positions: the second row, the last row", P`
import pandas as pd

df = pd.read_csv("class.csv")
print(df.iloc[1].to_dict())
print(df.iloc[-1, 0])
print(df.iloc[1:3])`, "", C),
      { ul: [ "`df.loc[1:3]` would give three rows (labels 1, 2, 3); `df.iloc[1:3]` gives two." ] },
      run("locmask", "a mask and a list of columns together", P`
import pandas as pd

df = pd.read_csv("class.csv")
print(df.loc[df["form"] == "A", ["name", "art"]])`, "", C),
      page("Variations"),
      { h: "In a set, or in a range" },
      run("isin", "isin and between", P`
import pandas as pd

df = pd.read_csv("class.csv")
print(df[df["name"].isin(["Mo", "Ada", "Bo"])]["name"].tolist())
print(df[df["maths"].between(48, 88)]["name"].tolist())`, "", C),
      { ul: [ "`between` includes both ends." ] },
      { h: "The same test as text" },
      run("query", "query names columns directly", P`
import pandas as pd

df = pd.read_csv("class.csv")
limit = 60
print(df.query("maths >= @limit and form == 'A'"))`, "", C),
      { ul: [ "Inside `query`, `and` and `or` are allowed, and `@limit` means your Python variable." ] },
      { h: "Sorting" },
      run("sort", "by one column, or by two", P`
import pandas as pd

df = pd.read_csv("class.csv")
print(df.sort_values("maths", ascending=False))
print(df.sort_values(["form", "art"], ascending=[True, False])["name"].tolist())`, "", C),
      { ul: [ "`sort_values` returns a new table: keep it in a name.", "The labels travel with their rows. `reset_index(drop=True)` numbers them again from 0.", "With one column, equal values may not keep their old order: add `kind=\"stable\"`." ] },
      { h: "Changing values" },
      run("change", "loc on the left: rows, then the column", P`
import pandas as pd

df = pd.read_csv("class.csv")
df.loc[df["maths"] < 50, "maths"] = 50
df.loc[df["name"] == "Mo", "art"] += 5
print(df)`, "", C),
      page("Under the hood"),
      { ul: [ "pandas 3 uses **copy-on-write**: whatever you take out of a table behaves as a copy.", "`df[mask]` is a new table. Setting a value in it cannot change `df`." ] },
      run("copy", "a filtered table is its own", P`
import pandas as pd

df = pd.read_csv("class.csv")
form_a = df[df["form"] == "A"]
form_a.loc[0, "maths"] = 0
print(form_a["maths"].tolist())
print(df["maths"].tolist())`, "", C),
      page("Pitfalls"),
      { h: "A bracket left out — SyntaxError" },
      run("pit-bracket", "count them in and out", P`
import pandas as pd

df = pd.read_csv("class.csv")
print(df.loc[df["maths"] > 50, ["name", "art"])`, "", C),
      { h: "and between masks — ValueError" },
      run("pit-and", "use & instead", P`
import pandas as pd

df = pd.read_csv("class.csv")
print(df[df["maths"] > 50 and df["art"] > 50])`, "", C),
      { h: "No brackets round each test — TypeError" },
      run("pit-brackets", "& binds tighter than >", P`
import pandas as pd

df = pd.DataFrame({"a": [1.5, 2.5], "b": [3.5, 0.5]})
print(df[df["a"] > 1 & df["b"] > 1])`),
      { h: "Two names, one pair of brackets — KeyError" },
      run("pit-list", "a list of columns needs two", P`
import pandas as pd

df = pd.read_csv("class.csv")
print(df["name", "maths"])`, "", C),
      { h: "A chained assignment changes nothing" },
      run("pit-chain", "two pairs of brackets on the left", P`
import pandas as pd

df = pd.read_csv("class.csv")
df[df["maths"] < 50]["maths"] = 50
print(df["maths"].tolist())`, "", C),
      { ul: [ "pandas warns (`ChainedAssignmentError`), and `df` is unchanged. Write one `df.loc[rows, column] = value`." ] },
      { h: "A new label makes a new row" },
      run("pit-newrow", "loc adds what it cannot find", P`
import pandas as pd

df = pd.DataFrame({"n": [1, 2]})
df.loc[5, "n"] = 9
print(df)`),
      { ul: [ "A mistyped label adds a row instead of failing. Here the column turned into decimals too." ] },
      page("Choosing"),
      { table: { head: ["You have", "Use"], rows: [["column names", "`df[[...]]`"], ["a test", "`df[mask]`, or `df.loc[mask, columns]`"], ["row or column labels", "`df.loc`"], ["row or column numbers", "`df.iloc`"], ["values to change", "`df.loc[mask, \"col\"] = ...`"]] } },
      page("Connections"),
      { ul: [ "**Back:** PY1.5 slices; PY3.7 masks on arrays.", "**Next:** PA1.4 works out new columns.", "**Later:** PA2.2 asks the same questions in SQL, where a mask is a `WHERE`." ] },
      page("Good practice"),
      { ul: [ "Give a long mask a name: `passed = df[\"maths\"] >= 50`.", "Change values with one `loc`, never two pairs of brackets.", "Use `iloc` only when the position is what you mean, such as the first row after sorting." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Who passed both?* and *Moderate the marks*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["two columns", "`df[[\"a\", \"b\"]]`"], ["rows that pass", "`df[df[\"a\"] > 1]`"], ["and / or / not", "`&`, `|`, `~`"], ["one of a list", "`df[\"a\"].isin([1, 2])`"], ["in a range", "`df[\"a\"].between(1, 5)`"], ["by label", "`df.loc[label, \"a\"]`"], ["by position", "`df.iloc[0, 1]`"], ["sorted", "`df.sort_values(\"a\", ascending=False)`"], ["change", "`df.loc[mask, \"a\"] = 0`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import pandas as pd
df = pd.DataFrame({"a": [4, 9, 2, 7]})
print(df[df["a"] > 3]["a"].tolist())
print(df.loc[1:2, "a"].tolist(), df.iloc[1:2, 0].tolist())`, why: "loc includes the end label; iloc leaves the end position out.", concepts: ["pd-locate", "pd-mask"] },
        { id: "p2", src: P`
import pandas as pd
df = pd.DataFrame({"n": [10, 20, 30]})
big = df[df["n"] > 15]
big.loc[:, "n"] = 0
df.loc[df["n"] > 25, "n"] = 1
print(df["n"].tolist(), big["n"].tolist())`, why: "big is a copy, so changing it leaves df alone; the last loc changes df.", concepts: ["pd-setloc"] },
        { id: "p3", src: P`
import pandas as pd
df = pd.DataFrame({"n": [3, 1, 2]})
s = df.sort_values("n")
print(s.index.tolist(), s.iloc[0, 0], s.loc[0, "n"])`, why: "Labels travel with their rows: position 0 and label 0 are now different rows.", concepts: ["pd-locate"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap: scores from 5 to 9 that are not 7.", src: "import pandas as pd\n\ndf = pd.DataFrame({\"s\": [4, 5, 7, 9]})\nprint(df[df[\"s\"].between(5, 9) @@ (df[\"s\"] != 7)][\"s\"].tolist())", out: "[5, 9]", answer: "&", concepts: ["pd-mask"] } ],
      bug: [ { id: "b1", q: "Every price over 10 should become 10.", src: "import pandas as pd\n\ndf = pd.DataFrame({\"price\": [4, 15, 30]})\ndf[df[\"price\"] > 10][\"price\"] = 10\nprint(df[\"price\"].tolist())", out: "[4, 10, 10]", fixedText: "prints [4, 10, 10]", why: "Use df.loc[df[\"price\"] > 10, \"price\"] = 10.", concepts: ["pd-setloc"] } ]
    },
    flashcards: [
      ["`df[\"a\"]` against `df[[\"a\"]]`?", "A Series, against a DataFrame with one column."],
      ["`loc` against `iloc`?", "By label, against by position."],
      ["Is the end of a `loc` slice included?", "Yes. In `iloc` it is not."],
      ["And, or, not between masks?", "`&`, `|`, `~`, with brackets round each test."],
      ["How do you set values in the rows that pass?", "`df.loc[mask, \"col\"] = value`"],
      ["Why does `df[mask][\"col\"] = 1` do nothing?", "`df[mask]` behaves as a copy."],
      ["Use a Python variable in `query`?", "Write `@name`."]
    ],
    quiz: [
      { q: "`df.iloc[0:3]` on five rows gives…", opts: ["4 rows", "an error", "2 rows", "3 rows"], ans: 3, why: "Positions 0, 1 and 2." },
      { q: "Which keeps rows where `a` is not 5?", opts: ["`df[not df[\"a\"] == 5]`", "`df[~(df[\"a\"] == 5)]`", "`df[!(df[\"a\"] == 5)]`", "`df.loc(df[\"a\"] != 5)`"], ans: 1, why: "~ turns a mask over." },
      { q: "After `df.sort_values(\"a\")` on its own line, `df` is…", opts: ["unchanged", "sorted", "empty", "sorted only in column a"], ans: 0, why: "A new table is returned and thrown away." },
      { q: "In pandas 3, `part = df[df[\"a\"] > 0]` then changing `part`…", opts: ["changes df too", "raises an error", "leaves df as it was", "changes df only for numbers"], ans: 2, why: "This is copy-on-write: a selection behaves as its own copy." }
    ]
  });

  K.add({ tasks: {
    "PA1.3-both": { lesson: "PA1.3", title: "Who passed both?", tier: "warm-up", minutes: 12, concepts: ["pd-mask", "pd-locate"], requires: ["py-input"],
      statement: ["`class.csv` is beside your program: `name`, `form`, `maths`, `art`.", "Read a pass mark, then a form. Print the list of names in that form who got the pass mark or more in **both** subjects, in the file's order. Use a mask, not a loop."],
      fs: C,
      starter: "import pandas as pd\n\ndf = pd.read_csv(\"class.csv\")\n",
      examples: [{ stdin: "50\nA", out: "['Ada', 'Lin']" }],
      hidden: [{ stdin: "35\nA", out: "['Ada', 'Lin', 'Zed']" }, { stdin: "48\nB", out: "['Kai']" }, { stdin: "99\nB", out: "[]" }],
      rules: [avoid(/^\s*for\b|iterrows/m, "Use a mask, not a loop.")],
      hints: ["Make three tests: the form, maths and art.", "Join them with &, each in its own brackets.", "df.loc[mask, \"name\"].tolist() gives the list."],
      answer: P`
import pandas as pd

df = pd.read_csv("class.csv")
limit = int(input())
form = input()
keep = (df["form"] == form) & (df["maths"] >= limit) & (df["art"] >= limit)
print(df.loc[keep, "name"].tolist())` },
    "PA1.3-moderate": { lesson: "PA1.3", title: "Moderate the marks", tier: "core", minutes: 18, concepts: ["pd-setloc", "pd-mask"], requires: ["py-input"],
      statement: ["`class.csv` is beside your program. Read a form, then a number of marks to add.", "Add that many to the **art** mark of every student in that form, but no art mark may go over 85. Marks in other forms do not change.", "Then print the table sorted by art, highest first, with equal marks by name A to Z, using `to_string(index=False)`."],
      fs: C,
      starter: "import pandas as pd\n\ndf = pd.read_csv(\"class.csv\")\nform = input()\nextra = int(input())\n",
      examples: [{ stdin: "B\n10", out: "name form  maths  art\n Kai    B     48   85\n Lin    A     88   79\n Zed    A     35   61\n Ada    A     91   55\n  Mo    B     67   50" }],
      hidden: [
        { stdin: "A\n30", out: "name form  maths  art\n Ada    A     91   85\n Lin    A     88   85\n Zed    A     35   85\n Kai    B     48   82\n  Mo    B     67   40" },
        { stdin: "B\n0", fs: { "class.csv": "name,form,maths,art\nBo,B,50,90\nAl,A,50,90\n" }, out: "name form  maths  art\n  Al    A     50   90\n  Bo    B     50   85" }
      ],
      rules: [uses(/\.loc\s*\[/, "Change the marks with loc.")],
      hints: ["mask = df[\"form\"] == form, then df.loc[mask, \"art\"] += extra.", "A second loc sets marks over 85 to 85, in that form only.", "sort_values([\"art\", \"name\"], ascending=[False, True])."],
      answer: P`
import pandas as pd

df = pd.read_csv("class.csv")
form = input()
extra = int(input())
mine = df["form"] == form
df.loc[mine, "art"] += extra
df.loc[mine & (df["art"] > 85), "art"] = 85
out = df.sort_values(["art", "name"], ascending=[False, True])
print(out.to_string(index=False))` }
  } });

  K.add({ cards: {
    "pa13-slice": { lesson: "PA1.3", kind: "predict", concepts: ["pd-locate"], vary: function (r) {
      var xs = some(r, 5, 1, 30), a = r(2), b = a + 2 + r(2);
      return { prompt: "What does this print?", src: "import pandas as pd\n\ns = pd.DataFrame({\"n\": [" + xs.join(", ") + "]})\nprint(s.loc[" + a + ":" + b + ", \"n\"].tolist())\nprint(s.iloc[" + a + ":" + b + ", 0].tolist())", why: "loc keeps label " + b + "; iloc stops before position " + b + "." }; } },
    "pa13-mask": { lesson: "PA1.3", kind: "write", concepts: ["pd-mask"], vary: function (r) {
      var xs = some(r, 6, 1, 20), lo = 3 + r(5), hi = lo + 4 + r(6);
      var head = "import pandas as pd\n\ndf = pd.DataFrame({\"n\": [" + xs.join(", ") + "]})\n";
      var want = xs.filter(function (x) { return x < lo || x > hi; });
      return { prompt: "Print the list of values in `n` that are below " + lo + " or above " + hi + ".", starter: head,
        cases: [{ stdin: "", out: "[" + want.join(", ") + "]" }], rules: [uses(/[|~]|between|query/, "Join two masks, or turn one over.")],
        answer: head + "print(df.loc[(df[\"n\"] < " + lo + ") | (df[\"n\"] > " + hi + "), \"n\"].tolist())" }; } },
    "pa13-set": { lesson: "PA1.3", kind: "write", concepts: ["pd-setloc"], vary: function (r) {
      var xs = some(r, 5, 1, 40), cut = 8 + r(20), col = pick(r, ["score", "stock", "age"]);
      xs[r(5)] = 1 + r(5);
      var head = "import pandas as pd\n\ndf = pd.DataFrame({\"" + col + "\": [" + xs.join(", ") + "]})\n";
      return { prompt: "Set every `" + col + "` below " + cut + " to 0, then print the column as a list.", starter: head,
        cases: [{ stdin: "", out: "[" + xs.map(function (x) { return x < cut ? 0 : x; }).join(", ") + "]" }], rules: [uses(/\.loc\s*\[|\.where|\.mask/, "Change df without a loop or a chained assignment.")],
        answer: head + "df.loc[df[\"" + col + "\"] < " + cut + ", \"" + col + "\"] = 0\nprint(df[\"" + col + "\"].tolist())" }; } }
  } });

  /* ================================================================
     PA1.4 New columns, text and dates
     ================================================================ */
  var RES = "student,date,code,mark\n ada west ,2026-03-02,M,91\nKAI REED,2026-03-07,A,38\nLin Wu,2026-04-18,M,65\n mo ali,2026-05-30,C,40\n";
  var S = { "results.csv": RES };

  K.add({ concepts: {
    "pd-derive": { name: "New columns", lesson: "PA1.4", about: "assign, where, map, cut" },
    "pd-stracc": { name: "The .str accessor", lesson: "PA1.4", about: "text methods on a column" },
    "pd-dtacc": { name: "The .dt accessor", lesson: "PA1.4", about: "parts of dates, and gaps" }
  } });

  K.lesson("PA1.4", {
    notes: [
      page("The problem it solves"),
      { ul: [ "The column you need is often not in the file.", "It has to be worked out: a grade from a mark, a tidy name from a messy one, a weekday from a date.", "pandas can do each of these to a whole column at once." ] },
      page("Core idea"),
      { ul: [ "Write the rule once, on the column.", "Number columns take `+ - * /` and comparisons.", "Text columns have `.str`, date columns have `.dt`. These are **accessors**: doors to a set of methods for one type." ] },
      run("first", "a sum, a choice and a lookup", P`
import numpy as np
import pandas as pd

df = pd.read_csv("results.csv")
df["out_of_50"] = df["mark"] / 2
df["result"] = np.where(df["mark"] >= 40, "pass", "retake")
df["subject"] = df["code"].map({"M": "maths", "A": "art"})
print(df[["mark", "out_of_50", "result", "subject"]].to_string(index=False))`, "", S),
      { ul: [
        "`np.where(test, a, b)` takes `a` where the test is True and `b` elsewhere.",
        "`map` swaps each value using a dictionary. `C` is not a key, so it became `NaN`."
      ] },
      page("Rules"),
      { ul: [
        "`df[\"new\"] = ...` changes `df`. `df.assign(new=...)` returns a new table and leaves `df` alone.",
        "`s.where(test, other)` **keeps** `s` where the test is True, and uses `other` elsewhere.",
        "`.str` works on text columns, `.dt` on datetime columns, and each gives a new Series.",
        "Dates must be loaded or converted as dates first."
      ] },
      run("assign", "a new table, several columns", P`
import pandas as pd

df = pd.DataFrame({"mark": [91, 38, 65]})
out = df.assign(half=df["mark"] / 2,
                above=lambda t: t["half"] - 20)
print(out)
print(df.columns.tolist())`),
      { ul: [ "A `lambda` in `assign` gets the table as it is so far, so it can use `half`." ] },
      run("where", "keep, or replace", P`
import pandas as pd

mark = pd.Series([91, 38, 65])
print(mark.where(mark >= 40, 40).tolist())
print(mark.where(mark >= 40).tolist())
print(mark.clip(upper=80).tolist())`),
      { ul: [ "With no `other`, the rejected values become `NaN`.", "`clip` holds values inside a lower and an upper limit." ] },
      page("Variations"),
      { h: "Text" },
      run("str", "tidy the names", P`
import pandas as pd

df = pd.read_csv("results.csv")
name = df["student"].str.strip().str.title()
print(name.tolist())
print(name.str.split().str[0].tolist())
print(name.str.len().tolist())`, "", S),
      run("contains", "tests on text make masks", P`
import pandas as pd

df = pd.read_csv("results.csv")
lower = df["student"].str.strip().str.lower()
print(lower.str.contains("a").tolist())
print(lower.str.startswith("k").tolist())
print(lower.str.replace(" ", "_").tolist())`, "", S),
      { h: "Dates" },
      run("dt", "the parts of a date", P`
import pandas as pd

df = pd.read_csv("results.csv", parse_dates=["date"])
print(df["date"].dt.month.tolist())
print(df["date"].dt.day_name().tolist())
print((df["date"].dt.dayofweek >= 5).tolist())
print(df["date"].dt.strftime("%d/%m/%Y").tolist())`, "", S),
      { ul: [ "`dayofweek` counts Monday as 0, so 5 and 6 are the weekend.", "`strftime` turns dates back into text, in the layout you give." ] },
      run("gaps", "subtracting dates", P`
import pandas as pd

df = pd.read_csv("results.csv", parse_dates=["date"])
since = df["date"] - pd.Timestamp("2026-03-01")
print(since.dt.days.tolist())
later = df["date"] + pd.Timedelta(days=7)
print(later.dt.strftime("%d %b").tolist())`, "", S),
      { ul: [ "A **Timestamp** is one date; a **Timedelta** is a length of time." ] },
      { h: "Bands" },
      run("cut", "cut sorts numbers into named ranges", P`
import pandas as pd

mark = pd.Series([91, 38, 65, 40, 70])
band = pd.cut(mark, bins=[0, 40, 70, 100], labels=["low", "mid", "high"])
print(band.tolist())
print(band.value_counts(sort=False).to_dict())`),
      { ul: [ "Each range includes its right edge: 40 is `low` and 70 is `mid`.", "`right=False` includes the left edge instead." ] },
      page("Under the hood"),
      { ul: [ "A column sum on numbers runs in compiled code.", "`apply(f)` calls your Python function once for every value. `iterrows` is slower still: it builds a Series for every row.", "Reach for them only when no column method does the job." ] },
      run("rows", "a row from iterrows has one type", P`
import pandas as pd

df = pd.DataFrame({"count": [2, 3], "price": [1.5, 0.5]})
for _, row in df.iterrows():
    print(row["count"], row["price"])
print((df["count"] * df["price"]).tolist())`),
      { ul: [ "The whole numbers came back as `2.0`: a row is one Series, with one dtype." ] },
      run("last", "when the rule needs a real function", P`
import pandas as pd

def initials(name):
    return "".join(word[0] for word in name.split()).upper()

names = pd.Series(["ada west", "kai reed", "lin wu"])
print(names.apply(initials).tolist())`),
      page("Pitfalls"),
      { h: "A bracket short — SyntaxError" },
      run("pit-bracket", "count the closing brackets", P`
import pandas as pd

df = pd.DataFrame({"mark": [91, 38]})
df["half"] = (df["mark"] / 2
print(df)`),
      { h: "A text method on a column — AttributeError" },
      run("pit-upper", "go through .str", P`
import pandas as pd

name = pd.Series(["ada", "kai"])
print(name.upper())`),
      { h: ".dt on text — AttributeError" },
      run("pit-dt", "the dates were never parsed", P`
import pandas as pd

df = pd.read_csv("results.csv")
print(df["date"].dt.month)`, "", S),
      { h: "if inside np.where — ValueError" },
      run("pit-if", "join tests with &, not and", P`
import numpy as np
import pandas as pd

mark = pd.Series([91, 38])
print(np.where(mark > 40 and mark < 90, "mid", "other"))`),
      { h: "contains reads a pattern" },
      run("pit-regex", "a dot means any character", P`
import pandas as pd

code = pd.Series(["a.1", "b2"])
print(code.str.contains(".").tolist())
print(code.str.contains(".", regex=False).tolist())`),
      { ul: [ "`contains` treats its text as a **regular expression**, a pattern language. `regex=False` means plain text." ] },
      { h: "A value on the bottom edge" },
      run("pit-edge", "0 falls outside the first range", P`
import pandas as pd

mark = pd.Series([0, 40])
print(pd.cut(mark, bins=[0, 40, 100], labels=["low", "high"]).tolist())
print(pd.cut(mark, bins=[0, 40, 100], labels=["low", "high"],
             include_lowest=True).tolist())`),
      page("Choosing"),
      { table: { head: ["The new value is", "Use"], rows: [["a sum of columns", "`df[\"a\"] * df[\"b\"]`"], ["one of two things", "`np.where`"], ["a replacement for some values", "`where`, or `df.loc[mask, col] = ...`"], ["a lookup", "`map` with a dictionary"], ["a range", "`pd.cut`"], ["anything else", "`apply`, as a last resort"]] } },
      page("Connections"),
      { ul: [ "**Back:** PY1.3 string methods; PY1.8 lambdas; PY3.7 `np.where`.", "**Next:** PA1.5 cleans a messy table with these tools.", "**Later:** PA2.1 works with dates as a time series." ] },
      page("Good practice"),
      { ul: [ "Keep the original column; write the worked-out one beside it.", "Tidy text before comparing it: strip, then one case.", "Before writing a loop over rows, look for a column method." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Tidy the register* and *The session log*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["either of two", "`np.where(mask, a, b)`"], ["keep or replace", "`s.where(mask, other)`"], ["look up", "`s.map({\"M\": \"maths\"})`"], ["tidy text", "`s.str.strip().str.title()`"], ["text holds", "`s.str.contains(\"x\", regex=False)`"], ["weekday", "`s.dt.day_name()`"], ["days between", "`(a - b).dt.days`"], ["ranges", "`pd.cut(s, bins=[...], labels=[...])`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np
import pandas as pd
s = pd.Series([3, 8, 5])
print(np.where(s > 4, "big", "small").tolist())
print(s.where(s > 4, 0).tolist())`, why: "np.where picks between two values; where keeps the ones that pass.", concepts: ["pd-derive"] },
        { id: "p2", src: P`
import pandas as pd
s = pd.Series([" mo ALI "])
t = s.str.strip().str.title()
print(t.tolist(), t.str.len().tolist())`, why: "The end spaces go, and each word gets one capital.", concepts: ["pd-stracc"] },
        { id: "p3", src: P`
import pandas as pd
d = pd.to_datetime(pd.Series(["2026-01-31", "2026-02-02"]))
print(d.dt.month.tolist(), (d - d.iloc[0]).dt.days.tolist())`, why: "to_datetime converts text; two days separate the dates.", concepts: ["pd-dtacc"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap to get the weekday names.", src: "import pandas as pd\n\nd = pd.to_datetime(pd.Series([\"2026-03-02\"]))\nprint(d.@@.day_name().tolist())", out: "['Monday']", answer: "dt", concepts: ["pd-dtacc"] } ],
      bug: [ { id: "b1", q: "It should print both names in capitals.", src: "import pandas as pd\n\nnames = pd.Series([\"ada\", \"kai\"])\nprint(names.upper().tolist())", out: "['ADA', 'KAI']", fixedText: "prints ['ADA', 'KAI']", why: "Text methods live under .str.", concepts: ["pd-stracc"] } ]
    },
    flashcards: [
      ["`df[\"x\"] = ...` against `df.assign(x=...)`?", "Changes df, against returning a new table."],
      ["What does `s.where(mask, 0)` keep?", "The values where the mask is True."],
      ["A key missing from the dictionary in `map`?", "The result is `NaN`."],
      ["Upper case a text column?", "`s.str.upper()`"],
      ["The month of each date?", "`s.dt.month`"],
      ["Does `pd.cut` include the right edge of a range?", "Yes, unless `right=False`."],
      ["Why avoid a loop over rows?", "It runs Python once a row; column methods do the job in one go."]
    ],
    quiz: [
      { q: "`s.where(s > 10, 0)` changes…", opts: ["the values that are over 10", "every value", "the values that are 10 or less", "nothing"], ans: 2, why: "`where` keeps what passes and replaces the rest." },
      { q: "`s.map({\"a\": 1})` on the values a and b gives…", opts: ["1 and NaN", "1 and b", "a KeyError", "1 and 0"], ans: 0, why: "A value with no key becomes missing." },
      { q: "`pd.cut` with bins `[0, 50, 100]` puts 50 in…", opts: ["the second range", "both ranges", "no range", "the first range"], ans: 3, why: "The right edge belongs to the range." },
      { q: "`df[\"d\"].dt.year` fails with AttributeError when…", opts: ["a date is in the past", "the column is still text", "the column has one row", "the year is a leap year"], ans: 1, why: "Text has no year to give. Parse the dates first." }
    ]
  });

  K.add({ tasks: {
    "PA1.4-register": { lesson: "PA1.4", title: "Tidy the register", tier: "warm-up", minutes: 15, concepts: ["pd-stracc", "pd-derive"], requires: ["py-str"],
      statement: ["`register.csv` is beside your program, with the columns `name` and `mark`. The names have stray spaces and capitals.", "Add the tidy name (no end spaces, each word with one capital) and a `result`: `pass` for 40 or more, `retake` otherwise. Use column methods, not a loop or `apply`.", "Print the two new and tidied columns, `name` and `result`, with `to_string(index=False)`."],
      fs: { "register.csv": "name,mark\n  ada WEST,72\nkai reed  ,39\nLIN WU,40\n" },
      starter: "import numpy as np\nimport pandas as pd\n\ndf = pd.read_csv(\"register.csv\")\n",
      examples: [{ stdin: "", out: "    name result\nAda West   pass\nKai Reed retake\n  Lin Wu   pass" }],
      hidden: [{ stdin: "", fs: { "register.csv": "name,mark\n mo ALI ,0\nzed,100\n" }, out: "  name result\nMo Ali retake\n   Zed   pass" }],
      rules: [avoid(/^\s*for\b|iterrows|\.apply\s*\(/m, "Work on the whole column.")],
      hints: ["df[\"name\"].str.strip() removes the end spaces; .str.title() fixes the capitals.", "np.where(df[\"mark\"] >= 40, \"pass\", \"retake\") makes the result.", "df[[\"name\", \"result\"]].to_string(index=False)."],
      answer: P`
import numpy as np
import pandas as pd

df = pd.read_csv("register.csv")
df["name"] = df["name"].str.strip().str.title()
df["result"] = np.where(df["mark"] >= 40, "pass", "retake")
print(df[["name", "result"]].to_string(index=False))` },
    "PA1.4-sessions": { lesson: "PA1.4", title: "The session log", tier: "core", minutes: 20, concepts: ["pd-dtacc", "pd-derive"], requires: ["py-input"],
      statement: ["Each line of input is a date (`2026-03-02`) and a number of minutes.", "Add a `day` column with the weekday's name, and a `band`: `short` for up to 30 minutes, `medium` for up to 60, `long` above that.", "Print the table with `to_string(index=False)`, then the total minutes done at the weekend."],
      starter: "import sys\n\nimport pandas as pd\n\nrows = [line.split() for line in sys.stdin]\ndf = pd.DataFrame(rows, columns=[\"date\", \"minutes\"])\ndf[\"minutes\"] = df[\"minutes\"].astype(int)\n",
      examples: [{ stdin: "2026-03-02 30\n2026-03-07 45\n2026-03-08 90", out: "      date  minutes      day   band\n2026-03-02       30   Monday  short\n2026-03-07       45 Saturday medium\n2026-03-08       90   Sunday   long\n135" }],
      hidden: [{ stdin: "2026-05-01 60\n2026-05-02 31\n2026-05-04 61", out: "      date  minutes      day   band\n2026-05-01       60   Friday medium\n2026-05-02       31 Saturday medium\n2026-05-04       61   Monday   long\n31" }],
      rules: [uses(/pd\.cut|np\.where|\.loc/, "Make the bands without a loop."), uses(/\.dt\./, "Use the .dt accessor.")],
      hints: ["df[\"date\"] = pd.to_datetime(df[\"date\"]) first.", "pd.cut(df[\"minutes\"], bins=[0, 30, 60, 100000], labels=[\"short\", \"medium\", \"long\"]).", "df.loc[df[\"date\"].dt.dayofweek >= 5, \"minutes\"].sum()."],
      answer: P`
import sys

import pandas as pd

rows = [line.split() for line in sys.stdin]
df = pd.DataFrame(rows, columns=["date", "minutes"])
df["minutes"] = df["minutes"].astype(int)
df["date"] = pd.to_datetime(df["date"])
df["day"] = df["date"].dt.day_name()
df["band"] = pd.cut(df["minutes"], bins=[0, 30, 60, 100000],
                    labels=["short", "medium", "long"])
print(df.to_string(index=False))
print(df.loc[df["date"].dt.dayofweek >= 5, "minutes"].sum())` }
  } });

  K.add({ cards: {
    "pa14-where": { lesson: "PA1.4", kind: "predict", concepts: ["pd-derive"], vary: function (r) {
      var xs = some(r, 4, 1, 20), t = 6 + r(9), fill = pick(r, [0, -1, 99]);
      return { prompt: "What does this print?", src: "import pandas as pd\n\ns = pd.Series([" + xs.join(", ") + "])\nprint(s.where(s >= " + t + ", " + fill + ").tolist())", why: "where keeps the values that pass and replaces the rest." }; } },
    "pa14-str": { lesson: "PA1.4", kind: "write", concepts: ["pd-stracc"], vary: function (r) {
      var words = pick(r, [["red", "blue", "green"], ["pen", "pad", "ink"], ["york", "hull", "bath"], ["oak", "elm", "ash"]]), i = r(3);
      var messy = words.map(function (w, j) { return (j === i ? "  " : "") + (r(2) ? w.toUpperCase() : w) + (j === (i + 1) % 3 ? " " : ""); });
      var head = "import pandas as pd\n\ns = pd.Series([\"" + messy.join("\", \"") + "\"])\n";
      return { prompt: "Strip the spaces from `s`, make it lower case, and print it as a list.", starter: head,
        cases: [{ stdin: "", out: "['" + words.join("', '") + "']" }], rules: [uses(/\.str\./, "Use the .str accessor.")],
        answer: head + "print(s.str.strip().str.lower().tolist())" }; } },
    "pa14-date": { lesson: "PA1.4", kind: "write", concepts: ["pd-dtacc"], vary: function (r) {
      var a = 1 + r(12), b = a + 1 + r(14), m = pick(r, ["01", "03", "05", "10"]);
      function d(n) { return "2026-" + m + "-" + (n < 10 ? "0" : "") + n; }
      var head = "import pandas as pd\n\nd = pd.to_datetime(pd.Series([\"" + d(a) + "\", \"" + d(b) + "\"]))\n";
      return { prompt: "Print the number of days from the first date in `d` to the second.", starter: head,
        cases: [{ stdin: "", out: String(b - a) }], rules: [uses(/days|\.dt\./, "Subtract the dates.")],
        answer: head + "print((d.iloc[1] - d.iloc[0]).days)" }; } }
  } });
})();

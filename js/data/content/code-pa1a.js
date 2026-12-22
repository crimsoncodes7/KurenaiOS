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
      cs("the C# you know: a list of records, asked with LINQ", "record Mark(string Name, int Maths);\n\nvar rows = new List<Mark> { new(\"Ada\", 91), new(\"Kai\", 74), new(\"Lin\", 88) };\nConsole.WriteLine(rows.Sum(r => r.Maths));"),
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
      { q: "`len(df)` on a table of 30 rows and 4 columns is…", opts: ["4", "120", "30", "34"], ans: 2, why: "len counts rows." },
      { q: "`describe()` on a table with a name column and two mark columns shows…", opts: ["the two mark columns", "all three columns", "only the name column", "an error"], ans: 0, why: "By default only number columns are summed up." },
      { q: "`df[\"a\"] * df[\"b\"]` gives…", opts: ["one number", "a new DataFrame of every pair", "an error", "a Series, one product a row"], ans: 3, why: "Arithmetic is row by row." },
      { q: "A column of whole numbers with one value missing has dtype…", opts: ["int64", "float64", "str", "bool"], ans: 1, why: "NaN is a float, so the column becomes float64." }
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
})();

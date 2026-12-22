/* Kurenai OS — data/content/code-pb2a.js
   Code · the Python path, part PB2 "The tools, used honestly", lessons
   PB2.1–PB2.4 (docs/code-plan.md §3.6, docs/python-plan.md).

   The app has Python and NumPy only, so every {run} listing and task does
   the idea in small NumPy (and csv). scikit-learn and pandas are shown in
   {code} blocks whose output was captured by running the program shown
   (pandas 3.1.2, scikit-learn 1.10.0, joblib 1.6.0). All data is made up. */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var P = function (s) { return String.raw(s).replace(/^\n/, "").replace(/\s+$/, ""); };
  function run(id, cap, src, stdin, fs) { var r = { id: id, cap: cap, src: src, stdin: stdin || "" }; if (fs) r.fs = fs; return { run: r }; }
  function page(t) { return { page: t }; }
  function call(t, h, body) { return { callout: { t: t, h: h, body: body } }; }
  function sh(cap, src) { return { code: { lang: "text", cap: cap, src: src } }; }
  function pick(r, list) { return list[r(list.length)]; }
  function some(r, n, lo, hi) { var o = []; for (var i = 0; i < n; i++) o.push(lo + r(hi - lo + 1)); return o; }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(s); }, msg: msg }; }
  function avoid(re, msg, id) { return { id: id || "avoid", test: function (s) { return !re.test(s); }, msg: msg }; }

  /* ================================================================
     PB2.1 Clean data, and leakage
     ================================================================ */
  K.add({ concepts: {
    "ml-clean": { name: "Cleaning data", lesson: "PB2.1", about: "missing values, types, duplicates, outliers" },
    "ml-encode": { name: "Turning words and dates into numbers", lesson: "PB2.1", about: "one-hot and date parts" },
    "ml-leak": { name: "Leakage", lesson: "PB2.1", about: "the answer getting into training" }
  } });

  var SALES = "id,town,rooms,area,sold,price\n1,Ashby,2,61,2024-03-02,182\n2,Brook,3,,2024-05-19,240\n3,ashby ,2,58,2023-11-30,171\n4,Brook,4,104,2025-01-08,355\n4,Brook,4,104,2025-01-08,355\n5,Corby,3,7900,2024-08-21,226\n";
  var F = { "sales.csv": SALES };

  K.lesson("PB2.1", {
    notes: [
      page("The problem it solves"),
      { ul: [ "Real data arrives broken: gaps, numbers stored as text, the same row twice, a price of 9,999,999.", "A model learns from whatever you give it, mistakes included, and reports a score anyway.", "Worse, some ways of preparing data let the **answer** into training. The score looks wonderful, and the model fails on the first new row. That is **leakage**." ] },
      page("Core idea"),
      { ul: [ "**Look** before you fix: count the gaps, check the types, find the repeats.", "**Split first.** Then learn every number you fill, scale or choose from the **training** part only, and apply it unchanged to the test part." ] },
      run("look", "count what is wrong before changing anything", P`
import csv

with open("sales.csv", newline="", encoding="utf-8") as f:
    rows = list(csv.DictReader(f))

print(len(rows), "rows")
for column in rows[0]:
    gaps = sum(1 for r in rows if r[column].strip() == "")
    print(f"{column:<6}{gaps} missing")
print(len({tuple(r.values()) for r in rows}), "different rows")
print(sorted({r["town"] for r in rows}))`, "", F),
      { ul: [ "Every value from `csv` is **text**, even the numbers.", "Here: one gap, one repeated row, and `Ashby` written two ways. The area 7900 (square metres) is surely a slip." ] },
      run("fill", "split, then fill with the training median", P`
import numpy as np

nan = np.nan
train = np.array([61.0, nan, 58.0, 104.0, nan])
test = np.array([nan, 70.0])

median = np.nanmedian(train)
print("median", median)
for part in (train, test):
    missing = np.isnan(part).astype(int)
    filled = np.where(np.isnan(part), median, part)
    print(filled, missing)`),
      { ul: [ "`np.nan` (\"not a number\") marks a gap. `np.nanmedian` ignores them.", "The extra 0/1 **was missing** column keeps the fact that there was a gap; it can matter.", "The test gap is filled with the **training** median, 61, not a test one." ] },
      page("Rules"),
      { ul: [
        "Decide what each column **is**: a number, a category, a date. Convert it, and let a bad value be a gap rather than a crash.",
        "Gaps: **drop** the row (few gaps), or **fill** it (keep the row) and add a was-missing column. Never drop a test row just to raise a score.",
        "Remove exact duplicates **before** splitting.",
        "Treat an impossible value as a gap. An unusual but real one stays.",
        "A category becomes **one-hot** columns: one per value, 1 in the right one.",
        "The list of categories, the median, the mean and the standard deviation all come from the training rows.",
        "Ask of every column: would I know this at the moment of the prediction?"
      ] },
      run("types", "text to numbers, with bad values as gaps", P`
import math


def number(text):
    try:
        return float(text.strip().replace(",", ""))
    except ValueError:
        return math.nan


for text in ["61", " 1,204 ", "", "n/a", "58.5"]:
    print(repr(text), "->", number(text))`),
      page("Variations"),
      { h: "Duplicates" },
      run("dupes", "keep the first of each, in order", P`
rows = [("4", "Brook", "355"), ("5", "Corby", "226"),
        ("4", "Brook", "355")]

unique = list(dict.fromkeys(rows))
print(len(rows), "->", len(unique))
print(unique)`),
      { h: "Outliers" },
      run("outliers", "far from the middle, measured robustly", P`
import numpy as np

area = np.array([61.0, 58.0, 104.0, 75.0, 7900.0, 82.0])
q1, q3 = np.percentile(area, [25, 75])
spread = q3 - q1
odd = (area < q1 - 3 * spread) | (area > q3 + 3 * spread)
print("odd:", area[odd])
print("mean", f"{area.mean():.1f}", "median", f"{np.median(area):.1f}")`),
      { ul: [ "One silly value drags the mean far from anything real; the median hardly moves.", "A rule like this only **points**. You decide whether the value is wrong." ] },
      { h: "Categories to one-hot" },
      run("onehot", "the column list is learned from training", P`
train = ["Ashby", "Brook", "Ashby", "Corby"]
test = ["Brook", "Dunham"]

towns = sorted(set(train))
print(towns)
for town in test:
    print(town, [int(town == t) for t in towns])`),
      { ul: [ "A town never seen in training becomes all zeros: the model says nothing special about it." ] },
      { h: "Dates" },
      run("dates", "a date is several numbers", P`
from datetime import date

for text in ["2023-11-30", "2025-01-08"]:
    d = date.fromisoformat(text)
    age_days = (date(2025, 6, 1) - d).days
    print(d.year, d.month, d.weekday(), age_days)`),
      { ul: [ "A model cannot read `2025-01-08`. Give it the month, the weekday or the days since something.", "Count from a fixed date, never from \"today\", or the numbers change every day." ] },
      { h: "The pandas way (on your computer)" },
      { ul: [ "`pandas` does the same work on whole columns. The app runs it too: the data-analysis track (PA1) teaches it. This is a first look." ] },
      { code: { lang: "python", cap: "clean, split by date, fill from training", src: P`
import io

import pandas as pd

text = """id,town,rooms,area,sold,price
1,Ashby,2,61,2024-03-02,182
2,Brook,3,,2024-05-19,240
3,ashby ,2,58,2023-11-30,171
4,Brook,4,104,2025-01-08,355
4,Brook,4,104,2025-01-08,355
5,Corby,3,7900,2024-08-21,226
"""
df = pd.read_csv(io.StringIO(text), parse_dates=["sold"])
print(df.isna().sum().to_dict())
df = df.drop_duplicates()
df["town"] = df["town"].str.strip().str.title()
df.loc[df["area"] > 1000, "area"] = float("nan")
df["year"] = df["sold"].dt.year

train = df[df["sold"] < "2025-01-01"].copy()
test = df[df["sold"] >= "2025-01-01"].copy()
median = train["area"].median()
for part in (train, test):
    part["area_missing"] = part["area"].isna().astype(int)
    part["area"] = part["area"].fillna(median)

print(median)
print(train[["id", "town", "area", "area_missing", "year"]].to_string(index=False))
print(pd.get_dummies(train["town"], dtype=int).to_string(index=False))` } },
      sh("output", "{'id': 0, 'town': 0, 'rooms': 0, 'area': 1, 'sold': 0, 'price': 0}\n59.5\n id  town  area  area_missing  year\n  1 Ashby  61.0             0  2024\n  2 Brook  59.5             1  2024\n  3 Ashby  58.0             0  2023\n  5 Corby  59.5             1  2024\n Ashby  Brook  Corby\n     1      0      0\n     0      1      0\n     1      0      0\n     0      0      1"),
      { ul: [ "The median is 59.5: only 61 and 58 are real areas in training." ] },
      page("Under the hood"),
      { ul: [ "Leakage is information from the test rows, or from the future, or from the answer, reaching the model.", "The test set stands for rows you have not met. Anything you learn from it makes it a row you have met.", "The four common ways in: **preparing** before splitting, a **column** that gives the answer away, **duplicates** on both sides, and **time**." ] },
      run("leak-select", "choosing columns with all the rows: noise looks like skill", P`
import numpy as np

rng = np.random.default_rng(0)
X = rng.standard_normal((60, 2000))
y = np.arange(60) % 2                    # labels unrelated to X


def best_columns(rows):
    a, b = X[rows][y[rows] == 0], X[rows][y[rows] == 1]
    return np.argsort(np.abs(a.mean(0) - b.mean(0)))[-20:]


def accuracy(cols, train, test):
    centres = np.array([X[train][y[train] == c][:, cols].mean(0)
                        for c in (0, 1)])
    d = ((X[test][:, cols][:, None] - centres) ** 2).sum(2)
    return (d.argmin(1) == y[test]).mean()


train, test = np.arange(40), np.arange(40, 60)
print("leaky ", f"{accuracy(best_columns(np.arange(60)), train, test):.2f}")
print("honest", f"{accuracy(best_columns(train), train, test):.2f}")`),
      { ul: [ "There is **nothing** to learn: the labels are unrelated to the numbers. An honest score is near a coin toss.", "The leaky version looked at the test labels while choosing columns." ] },
      run("leak-dupes", "a copy on both sides is a given answer", P`
import numpy as np

rng = np.random.default_rng(0)
X = rng.standard_normal((100, 5))
y = rng.integers(0, 2, 100)              # pure coin tosses
X2 = np.vstack([X, X])                   # every row twice
y2 = np.concatenate([y, y])


def nearest_score(X, y):
    order = np.random.default_rng(1).permutation(len(X))
    tr, te = order[: len(X) * 3 // 4], order[len(X) * 3 // 4:]
    d = ((X[te][:, None] - X[tr][None]) ** 2).sum(2)
    return (y[tr][d.argmin(1)] == y[te]).mean()


print("with copies", f"{nearest_score(X2, y2):.2f}")
print("without    ", f"{nearest_score(X, y):.2f}")`),
      run("leak-time", "when the future is mixed in", P`
import numpy as np

day = np.arange(200.0)
price = 100 + 0.5 * day


def error(train, test):
    d = np.abs(day[test][:, None] - day[train][None])
    return np.abs(price[train][d.argmin(1)] - price[test]).mean()


order = np.random.default_rng(0).permutation(200)
print("random split", f"{error(order[:150], order[150:]):.2f}")
print("by time     ", f"{error(np.arange(150), np.arange(150, 200)):.2f}")`),
      { ul: [ "A random split lets the model look at the days on both sides of a test day. In real use it has only the past.", "If the job is predicting what comes next, **test on what came next**." ] },
      { h: "A column that gives the answer away" },
      run("leak-column", "the tax is worked out from the price", P`
import numpy as np

rng = np.random.default_rng(0)
area = rng.uniform(40, 120, 100)
price = 3 * area + rng.normal(0, 30, 100)
tax = 0.05 * price                       # only known after the sale


def test_error(column):
    A = np.column_stack([np.ones(100), column])
    w = np.linalg.lstsq(A[:70], price[:70], rcond=None)[0]
    return np.abs(A[70:] @ w - price[70:]).mean()


print("area", f"{test_error(area):.1f}")
print("tax ", f"{test_error(tax):.1f}")`),
      { ul: [ "An error of 0.0 on the test set is not success. It is a reason to find the column doing the cheating." ] },
      page("Pitfalls"),
      { h: "= where == was meant — SyntaxError" },
      run("pit-assign", "testing for an empty value", P`
value = ""
if value = "":
    print("missing")`),
      { h: "float on an empty value — ValueError" },
      run("pit-empty", "the gap is text, not a number", P`
areas = ["61", "", "58"]
print([float(a) for a in areas])`),
      { h: "nan is never equal to nan" },
      run("pit-nan", "use isnan, not ==", P`
import numpy as np

a = np.array([1.0, np.nan, 3.0])
print(a == np.nan)
print(np.isnan(a))`),
      { h: "One gap spoils a mean" },
      run("pit-spoil", "no error, just nan", P`
import numpy as np

a = np.array([1.0, np.nan, 3.0])
print(a.mean(), np.nanmean(a))`),
      { h: "Numbers as text sort wrongly" },
      run("pit-textnum", "\"9\" comes after \"10\"", P`
rooms = ["9", "10", "2"]
print(max(rooms), sorted(rooms))
print(max(rooms, key=int))`),
      { h: "Preparing before the split" },
      run("pit-scale", "the test row changes the training numbers", P`
import numpy as np

train = np.array([1.0, 2.0, 3.0])
test = np.array([30.0])
both = np.concatenate([train, test])

print("leaky ", (train - both.mean()) / both.std())
print("honest", (train - train.mean()) / train.std())`),
      { ul: [ "No error appears. The only guard is the order of the steps." ] },
      page("Choosing"),
      { table: { head: ["Situation", "Reasonable choice"], rows: [["a few gaps, plenty of rows", "drop the rows (training only)"], ["many gaps, or gaps that may mean something", "fill, and add a was-missing column"], ["skewed numbers", "median rather than mean"], ["a category with few values", "one-hot"], ["a date", "parts of it, or days since a fixed date"], ["the future is what you predict", "split by time"], ["the same thing appears in many rows", "keep all its rows on one side of the split"]] } },
      page("Connections"),
      { ul: [ "**Back:** PY2.3 — reading CSV files. PB1.1 — holding back a test set; PB1.2 — standardising.", "**Maths:** median, quartiles and outliers are your statistics, used on a table.", "**Next:** PB2.2 packs the \"learn from training, apply to test\" rule into objects that cannot forget it." ] },
      page("Good practice"),
      { ul: [ "Never edit the original file. Cleaning is a program, so it can be run again.", "Count the rows before and after each step, and know where they went.", "Write down what each column means and when it becomes known.", "A score that seems too good is a bug until shown otherwise." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Fill the gaps honestly* and *Clean the sales*." ] },
      page("Quick reference"),
      { table: { head: ["Job", "Here", "pandas"], rows: [["count gaps", "a loop over `csv` rows", "`df.isna().sum()`"], ["mark a gap", "`np.nan`, `np.isnan`", "`NaN`"], ["median without gaps", "`np.nanmedian(a)`", "`col.median()`"], ["fill", "`np.where(np.isnan(a), m, a)`", "`col.fillna(m)`"], ["remove repeats", "`dict.fromkeys(rows)`", "`df.drop_duplicates()`"], ["tidy text", "`s.strip().title()`", "`col.str.strip().str.title()`"], ["one-hot", "`[int(x == c) for c in cats]`", "`pd.get_dummies(col)`"], ["date parts", "`date.fromisoformat(s).month`", "`col.dt.month`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np
a = np.array([4.0, np.nan, 10.0])
m = np.nanmedian(a)
print(m, np.where(np.isnan(a), m, a))`, why: "The median of 4 and 10 is 7, and it fills the gap.", concepts: ["ml-clean"] },
        { id: "p2", src: P`
cats = sorted(set(["red", "blue", "red"]))
print(cats, [int("green" == c) for c in cats])`, why: "Green was never seen, so every column is 0.", concepts: ["ml-encode"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so the test values are filled with the training median.", src: "import numpy as np\n\ntrain = np.array([1.0, 2.0, 9.0])\ntest = np.array([np.nan, 5.0])\nprint(np.where(np.isnan(test), np.median(@@), test))", out: "[2. 5.]", answer: "train", concepts: ["ml-leak"] } ],
      bug: [ { id: "b1", q: "The mean should ignore the gap and be 3.0.", src: "import numpy as np\n\na = np.array([2.0, np.nan, 4.0])\nprint(a.mean())", out: "3.0", fixedText: "prints 3.0", why: "nan spreads through arithmetic: use np.nanmean.", concepts: ["ml-clean"] } ]
    },
    flashcards: [
      ["What comes first: splitting or filling gaps?", "Splitting. The fill value is learned from the training part."],
      ["How do you test a value for nan?", "`np.isnan(x)`; `x == np.nan` is always False."],
      ["What is a one-hot column?", "One 0/1 column for each category value."],
      ["Name four ways leakage gets in.", "Preparing before the split, a giveaway column, duplicates across it, and time."],
      ["Why add a was-missing column?", "The gap itself may say something."],
      ["How should you split data when predicting the future?", "By time: train on the past, test on what came later."]
    ],
    quiz: [
      { q: "A churn model uses a column `refund_issued`, filled in after a customer leaves. What is wrong?", opts: ["It is not scaled", "It leaks the answer", "It has too few values", "It must be one-hot"], ans: 1, why: "At prediction time the refund has not happened yet." },
      { q: "Where should the mean used for scaling come from?", opts: ["All the rows", "The test rows", "The training rows", "The next year's rows"], ans: 2, why: "Otherwise the test set has helped to prepare the model." },
      { q: "A column of areas has one value of 7900 m² among flats. Best first step?", opts: ["Check it, and gap it if wrong", "Delete the whole column", "Replace it with the test median", "Leave it: models ignore odd values"], ans: 0, why: "Look before you change; a real but unusual value stays." },
      { q: "Test accuracy on a new problem is 100%. What should you do?", opts: ["Publish it", "Train for longer", "Use a bigger model", "Look for leakage"], ans: 3, why: "A score that perfect usually means the answer got in." }
    ]
  });

  K.add({ tasks: {
    "PB2.1-fill": { lesson: "PB2.1", title: "Fill the gaps honestly", tier: "warm-up", minutes: 12, concepts: ["ml-clean", "ml-leak"], requires: ["py-fstring"],
      statement: ["The first line holds the training values and the second the test values, split by spaces. A gap is `?`.", "Fill every gap with the median of the **training** values that are there. Print the median, then for each part a line with its filled values, then a line with its was-missing flags (`1` for a gap). Print numbers to one decimal place."],
      starter: "import numpy as np\n\ntrain_text = input().split()\ntest_text = input().split()\n",
      examples: [{ stdin: "61 ? 58 104 ?\n? 70", out: "61.0\n61.0 61.0 58.0 104.0 61.0\n0 1 0 0 1\n61.0 70.0\n1 0" }],
      hidden: [{ stdin: "1 2 3 1000\n?", out: "2.5\n1.0 2.0 3.0 1000.0\n0 0 0 0\n2.5\n1" }, { stdin: "? 8 2\n100 ? 100", out: "5.0\n5.0 8.0 2.0\n1 0 0\n100.0 5.0 100.0\n0 1 0" }],
      hints: ["Turn each word into a float, with np.nan for ?.", "np.nanmedian(train) ignores the gaps.", "np.isnan(part) gives the flags; np.where(flags, median, part) fills."],
      answer: P`
import numpy as np


def read():
    return np.array([np.nan if w == "?" else float(w) for w in input().split()])


train = read()
test = read()
median = np.nanmedian(train)
print(f"{median:.1f}")
for part in (train, test):
    gap = np.isnan(part)
    filled = np.where(gap, median, part)
    print(" ".join(f"{v:.1f}" for v in filled))
    print(" ".join(str(int(g)) for g in gap))` },
    "PB2.1-sales": { lesson: "PB2.1", title: "Clean the sales", tier: "core", minutes: 25, concepts: ["ml-clean", "ml-encode", "ml-leak"], requires: ["py-str"],
      statement: ["`sales.csv` is beside your program: `id,town,area,sold,price`. The input is one date, the split date.", { ul: [
        "Tidy each town with `strip()` and `title()`.",
        "Then remove rows that are now exactly the same, keeping the first.",
        "Rows sold **before** the split date are training; the rest are test.",
        "An empty area, or one over 1000, is a gap. Fill gaps with the training median.",
        "The towns are the sorted towns of the **training** rows."
      ] }, "Print the towns separated by spaces, then one line a row, training rows first, each part in file order: `train` or `test`, the id, the filled area to one decimal, the was-missing flag, and the one-hot town columns."],
      fs: { "sales.csv": "id,town,area,sold,price\n1,Ashby,61,2024-03-02,182\n2,Brook,,2024-05-19,240\n3,ashby ,58,2023-11-30,171\n4,Brook,104,2025-01-08,355\n4, brook,104,2025-01-08,355\n5,Corby,7900,2024-08-21,226\n6,Dunham,90,2025-03-14,300\n" },
      starter: "import csv\n\nimport numpy as np\n\nsplit = input()\n",
      examples: [{ stdin: "2025-01-01", out: "Ashby Brook Corby\ntrain 1 61.0 0 1 0 0\ntrain 2 59.5 1 0 1 0\ntrain 3 58.0 0 1 0 0\ntrain 5 59.5 1 0 0 1\ntest 4 104.0 0 0 1 0\ntest 6 90.0 0 0 0 0" }],
      hidden: [
        { stdin: "2024-04-01", out: "Ashby\ntrain 1 61.0 0 1\ntrain 3 58.0 0 1\ntest 2 59.5 1 0\ntest 4 104.0 0 0\ntest 5 59.5 1 0\ntest 6 90.0 0 0" },
        { stdin: "2026-01-01", fs: { "sales.csv": "id,town,area,sold,price\n7, corby ,,2025-01-01,1\n8,CORBY,40,2025-02-01,1\n9,ashby,90,2025-03-01,1\n10,Ashby,1500,2026-05-01,1\n" }, out: "Ashby Corby\ntrain 7 65.0 1 0 1\ntrain 8 40.0 0 0 1\ntrain 9 90.0 0 1 0\ntest 10 65.0 1 1 0" }
      ],
      hints: ["ISO dates (2025-01-08) compare correctly as text.", "Tidy first, then list(dict.fromkeys(tuple(row.items()) for row in rows)) drops repeats.", "Learn the median and the town list from the training rows only, then use both on every row."],
      answer: P`
import csv

import numpy as np

split = input()
with open("sales.csv", newline="", encoding="utf-8") as f:
    rows = list(csv.DictReader(f))
for row in rows:
    row["town"] = row["town"].strip().title()
rows = [dict(t) for t in dict.fromkeys(tuple(r.items()) for r in rows)]


def area(row):
    value = float(row["area"]) if row["area"] else np.nan
    return np.nan if value > 1000 else value


train = [r for r in rows if r["sold"] < split]
test = [r for r in rows if r["sold"] >= split]
median = np.nanmedian([area(r) for r in train])
towns = sorted({r["town"] for r in train})
print(*towns)
for name, part in (("train", train), ("test", test)):
    for r in part:
        value = area(r)
        gap = bool(np.isnan(value))
        flags = [int(r["town"] == t) for t in towns]
        print(name, r["id"], f"{median if gap else value:.1f}", int(gap), *flags)` }
  } });

  K.add({ cards: {
    "pb21-fill": { lesson: "PB2.1", kind: "predict", concepts: ["ml-clean"], vary: function (r) {
      var a = 1 + r(9), b = a + 2 * (1 + r(5)), c = b + 1 + r(20);
      return { prompt: "What does this print?", src: "import numpy as np\n\na = np.array([" + c + ".0, np.nan, " + a + ".0, " + b + ".0])\nm = np.nanmedian(a)\nprint(m)\nprint(np.where(np.isnan(a), m, a))", why: "The median of the three real values is " + b + ", and it fills the gap." }; } },
    "pb21-nan": { lesson: "PB2.1", kind: "predict", concepts: ["ml-clean"], vary: function (r) {
      var xs = some(r, 3, 1, 9), at = r(4);
      var list = xs.map(function (x) { return x + ".0"; }); list.splice(at, 0, "np.nan");
      return { prompt: "What does this print?", src: "import numpy as np\n\na = np.array([" + list.join(", ") + "])\nprint((a == np.nan).sum(), np.isnan(a).sum())\nprint(np.nansum(a))", why: "Nothing equals nan; isnan finds it, and nansum skips it." }; } },
    "pb21-onehot": { lesson: "PB2.1", kind: "write", concepts: ["ml-encode"], vary: function (r) {
      var all = pick(r, [["red", "blue", "green", "pink"], ["cat", "dog", "fish", "owl"], ["bus", "car", "bike", "tram"]]);
      var train = [all[r(3)], all[r(3)], all[r(3)]], test = all[r(4)];
      function row(tr, t) { return tr.filter(function (x, i) { return tr.indexOf(x) === i; }).sort().map(function (c) { return c === t ? 1 : 0; }).join(" "); }
      return { prompt: "Line 1 holds the training categories, line 2 one test value. Print its one-hot row, with the columns in sorted order of the training categories.", starter: "",
        cases: [{ stdin: train.join(" ") + "\n" + test, out: row(train, test) }, { stdin: "b a b c\na", out: "1 0 0" }, { stdin: "b a\nz", out: "0 0" }],
        answer: "cats = sorted(set(input().split()))\nvalue = input()\nprint(*[int(value == c) for c in cats])" }; } },
    "pb21-median": { lesson: "PB2.1", kind: "write", concepts: ["ml-leak", "ml-clean"], vary: function (r) {
      var xs = some(r, 3, 1, 50), y = 60 + r(30);
      var med = xs.slice().sort(function (a, b) { return a - b; })[1];
      return { prompt: "Line 1 is the training values, line 2 the test values; `?` is a gap, only in the test line. Print the test values with each gap replaced by the training median, as whole numbers.", starter: "import numpy as np\n",
        cases: [{ stdin: xs.join(" ") + "\n? " + y, out: med + " " + y }, { stdin: "1 9 2\n100 ? ?", out: "100 2 2" }],
        answer: "import numpy as np\n\nm = np.median([int(x) for x in input().split()])\nprint(*[int(m) if w == \"?\" else int(w) for w in input().split()])" }; } }
  } });

  /* ================================================================
     PB2.2 scikit-learn
     ================================================================ */
  K.add({ concepts: {
    "ml-estimator": { name: "The estimator interface", lesson: "PB2.2", about: "fit, predict, transform, score" },
    "ml-pipeline": { name: "Pipelines", lesson: "PB2.2", about: "preparation and model as one object" },
    "ml-persist": { name: "Saving a model", lesson: "PB2.2", about: "joblib, and only files you trust" }
  } });

  /* the little library the listings and tasks share */
  var KIT = P`
import numpy as np


class Scaler:
    def fit(self, X, y=None):
        self.mean_ = X.mean(axis=0)
        self.std_ = X.std(axis=0)
        return self

    def transform(self, X):
        return (X - self.mean_) / self.std_


class Centroid:
    def fit(self, X, y):
        self.classes_ = np.unique(y)
        self.centres_ = np.array([X[y == c].mean(axis=0) for c in self.classes_])
        return self

    def predict(self, X):
        d = ((X[:, None] - self.centres_) ** 2).sum(axis=2)
        return self.classes_[d.argmin(axis=1)]

    def score(self, X, y):
        return (self.predict(X) == y).mean()
`;
  var KF = { "kit.py": KIT };

  K.lesson("PB2.2", {
    notes: [
      page("The problem it solves"),
      { ul: [ "You have written regression, k-NN and trees by hand. Each had its own function names, its own shapes and its own place to standardise.", "**scikit-learn** gives every model the same few methods, so you can swap one for another and join steps together.", "It runs on your own computer (`uv add scikit-learn`); the app does not have it, so here you build the same interface yourself." ] },
      page("Core idea"),
      { table: { head: ["Method", "Who has it", "What it does"], rows: [["`fit(X, y)`", "everything", "learns from data, returns the object"], ["`predict(X)`", "models", "answers for new rows"], ["`transform(X)`", "preparers", "changes the data"], ["`score(X, y)`", "models", "one number: accuracy, or R² for regression"]] } },
      { ul: [ "An object with `fit` is an **estimator**. What it learned is kept in attributes ending in `_`, such as `mean_`.", "`X` is a table (rows, columns), even with one column. `y` is a list of answers." ] },
      run("own", "a model of your own with the same methods", P`
import numpy as np


class Majority:
    def fit(self, X, y):
        values, counts = np.unique(y, return_counts=True)
        self.answer_ = values[counts.argmax()]
        return self

    def predict(self, X):
        return np.full(len(X), self.answer_)

    def score(self, X, y):
        return (self.predict(X) == y).mean()


X = np.zeros((5, 1))
y = np.array([0, 1, 1, 1, 0])
model = Majority().fit(X, y)
print(model.predict(X[:3]))
print(f"{model.score(X, y):.2f}")`),
      { ul: [ "`fit` returns `self`, so the two calls chain.", "This \"always guess the common answer\" model is the **baseline** every real one must beat." ] },
      { code: { lang: "python", cap: "split, scale, fit, score (your own computer)", src: P`
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(0)
n = 200
hours = rng.uniform(0, 10, n)
sleep = rng.uniform(4, 9, n)
passed = (hours + 0.8 * sleep + rng.normal(0, 2, n) > 10).astype(int)
X = np.column_stack([hours, sleep])

X_train, X_test, y_train, y_test = train_test_split(
    X, passed, test_size=0.25, random_state=0, stratify=passed)
print(X_train.shape, X_test.shape)
print(f"{y_train.mean():.3f} {y_test.mean():.3f}")

scaler = StandardScaler().fit(X_train)
model = LogisticRegression()
model.fit(scaler.transform(X_train), y_train)
print(model.predict(scaler.transform(X_test))[:8])
print(f"{model.score(scaler.transform(X_test), y_test):.3f}")
print(np.round(model.coef_, 2), np.round(model.intercept_, 2))` } },
      sh("output", "(150, 2) (50, 2)\n0.573 0.580\n[0 1 0 0 0 1 1 0]\n0.880\n[[1.98 0.78]] [0.5]"),
      page("Rules"),
      { ul: [
        "`train_test_split` shuffles. Give it a `random_state` so the split is the same every run.",
        "`stratify=y` keeps the share of each class the same in both parts (above: 0.573 and 0.580).",
        "Call `fit` or `fit_transform` on **training** data only. Test data gets `transform` or `predict`.",
        "Settings go in the constructor, `KNeighborsClassifier(n_neighbors=5)`; data goes in `fit`.",
        "A trailing `_` means \"learned by fit\". Before `fit` it does not exist."
      ] },
      run("split", "a stratified split by hand", P`
import numpy as np

y = np.array([0] * 8 + [1] * 4)
rng = np.random.default_rng(0)
test = []
for c in np.unique(y):
    rows = rng.permutation(np.flatnonzero(y == c))
    test.extend(rows[: len(rows) // 4])
train = np.setdiff1d(np.arange(len(y)), test)

print(len(train), len(test))
print(f"{y[train].mean():.3f} {y[test].mean():.3f}")`),
      page("Variations"),
      { h: "A preparer: StandardScaler in NumPy" },
      run("scaler", "fit learns, transform applies", P`
import numpy as np
from kit import Scaler

train = np.array([[1.0, 100.0], [2.0, 200.0], [3.0, 300.0]])
test = np.array([[4.0, 150.0]])

scaler = Scaler().fit(train)
print(scaler.mean_)
print(scaler.transform(train).round(2))
print(scaler.transform(test).round(2))`, "", KF),
      { ul: [ "The `Scaler` and `Centroid` classes live in a file `kit.py` beside your program.", "The test row is measured with the training mean and spread, so it can land well outside them." ] },
      { h: "A pipeline: steps as one object" },
      run("pipeline", "write it once, so nothing can be forgotten", P`
import numpy as np
from kit import Scaler, Centroid


class Pipeline:
    def __init__(self, *steps):
        self.steps = steps

    def fit(self, X, y):
        for step in self.steps[:-1]:
            X = step.fit(X, y).transform(X)
        self.steps[-1].fit(X, y)
        return self

    def predict(self, X):
        for step in self.steps[:-1]:
            X = step.transform(X)
        return self.steps[-1].predict(X)


X = np.array([[1.0, 100], [2, 120], [3, 110], [8, 900], [9, 880], [7, 950]])
y = np.array([0, 0, 0, 1, 1, 1])
pipe = Pipeline(Scaler(), Centroid()).fit(X, y)
print(pipe.predict(np.array([[2.0, 150], [8, 700]])))`, "", KF),
      { ul: [ "`fit` fits every preparer on the training rows. `predict` only **transforms** them.", "That is why a pipeline prevents leakage: there is no way to refit on the test rows by accident, and cross-validation (PB2.4) refits the whole thing inside every fold." ] },
      { code: { lang: "python", cap: "the leak from PB2.1, then the same with a pipeline", src: P`
import numpy as np
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline

rng = np.random.default_rng(0)
X = rng.standard_normal((60, 2000))
y = np.arange(60) % 2                      # unrelated to X

picked = SelectKBest(f_classif, k=20).fit_transform(X, y)
leaky = cross_val_score(LogisticRegression(), picked, y, cv=5)

pipe = make_pipeline(SelectKBest(f_classif, k=20), LogisticRegression())
honest = cross_val_score(pipe, X, y, cv=5)

print(f"leaky  {leaky.mean():.3f}")
print(f"honest {honest.mean():.3f}")` } },
      sh("output", "leaky  0.900\nhonest 0.417"),
      { h: "Different columns, different steps" },
      { ul: [ "`ColumnTransformer` gives each group of columns its own preparer: numbers filled and scaled, words one-hot encoded." ] },
      { code: { lang: "python", cap: "ColumnTransformer inside a Pipeline", src: P`
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

train = pd.DataFrame({
    "hours": [1, 2, np.nan, 7, 8, 9],
    "school": ["north", "south", "north", "south", "north", "south"],
    "passed": [0, 0, 0, 1, 1, 1],
})
new = pd.DataFrame({"hours": [np.nan, 9], "school": ["east", "north"]})

numbers = Pipeline([("fill", SimpleImputer(strategy="median")),
                    ("scale", StandardScaler())])
columns = ColumnTransformer([
    ("num", numbers, ["hours"]),
    ("cat", OneHotEncoder(handle_unknown="ignore"), ["school"]),
])
model = Pipeline([("prep", columns), ("fit", LogisticRegression())])
model.fit(train[["hours", "school"]], train["passed"])

print(np.round(model["prep"].transform(new), 2))
print(model.predict(new))` } },
      sh("output", "[[0.44 0.   0.  ]\n [1.1  1.   0.  ]]\n[1 1]"),
      { ul: [ "The unknown school `east` became two zeros. The gap was filled with the training median." ] },
      { h: "Swapping the model" },
      run("swap", "one loop, any model with fit and score", P`
import numpy as np
from kit import Centroid


class Nearest:
    def fit(self, X, y):
        self.X_, self.y_ = X, y
        return self

    def score(self, X, y):
        d = ((X[:, None] - self.X_) ** 2).sum(axis=2)
        return (self.y_[d.argmin(axis=1)] == y).mean()


rng = np.random.default_rng(0)
X = rng.uniform(-1, 1, (300, 2))
y = ((X ** 2).sum(axis=1) < 0.5).astype(int)
for model in [Centroid(), Nearest()]:
    model.fit(X[:200], y[:200])
    print(f"{type(model).__name__:<10}{model.score(X[200:], y[200:]):.2f}")`, "", KF),
      { ul: [ "The points are labelled by whether they fall inside a circle. A single centre for each class cannot describe a circle; a neighbour can." ] },
      { code: { lang: "python", cap: "the same idea with three real models", src: P`
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

rng = np.random.default_rng(0)
X = rng.uniform(-1, 1, (300, 2))
y = (X[:, 0] ** 2 + X[:, 1] ** 2 < 0.5).astype(int)   # inside a circle
X_train, X_test, y_train, y_test = train_test_split(
    X, y, random_state=0, stratify=y)

for model in [LogisticRegression(),
              KNeighborsClassifier(n_neighbors=5),
              DecisionTreeClassifier(max_depth=5, random_state=0)]:
    pipe = make_pipeline(StandardScaler(), model)
    pipe.fit(X_train, y_train)
    print(f"{type(model).__name__:<24}{pipe.score(X_test, y_test):.3f}")` } },
      sh("output", "LogisticRegression      0.507\nKNeighborsClassifier    0.960\nDecisionTreeClassifier  0.867"),
      { h: "Saving a fitted model" },
      { code: { lang: "python", cap: "save the whole pipeline, load it later", src: P`
import joblib
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X = np.array([[1.0], [2.0], [3.0], [7.0], [8.0], [9.0]])
y = np.array([0, 0, 0, 1, 1, 1])
pipe = make_pipeline(StandardScaler(), LogisticRegression()).fit(X, y)

joblib.dump(pipe, "model.joblib")
again = joblib.load("model.joblib")
print(again.predict([[2.5], [6.0]]))
print((again.predict(X) == pipe.predict(X)).all())` } },
      sh("output", "[0 1]\nTrue"),
      { ul: [ "Save the **pipeline**, not just the model, or the preparing is lost.", "Note the version of scikit-learn beside the file: another version may not load it correctly." ] },
      page("Under the hood"),
      { ul: [ "`joblib` uses Python's **pickle**. Loading a pickle can run any code the file asks for.", "So **never load a model file you do not trust**, however it was described to you.", "A small model that is only numbers can be kept as JSON instead, which is read and never run." ] },
      run("pickle", "loading ran a function the file chose", P`
import pickle


class Trap:
    def __reduce__(self):
        return (print, ("this ran just by loading the file",))


data = pickle.dumps(Trap())
result = pickle.loads(data)
print(result)`),
      { ul: [ "Here it only printed. A hostile file could delete files or send them away.", "For models from strangers, use a format that holds only numbers, or do not use them." ] },
      page("Pitfalls"),
      { h: "A positional argument after a keyword one — SyntaxError" },
      run("pit-order", "names go last", P`
def split(X, y, test_size=0.25):
    return X, y

split(X=[1], [0])`),
      { h: "Predicting before fit — AttributeError" },
      run("pit-unfitted", "the learned attribute does not exist yet", P`
from kit import Scaler
import numpy as np

Scaler().transform(np.array([1.0]))`, "", KF),
      { h: "fit that returns nothing — AttributeError" },
      run("pit-self", "chaining gets None", P`
class Model:
    def fit(self, X, y):
        self.mean_ = sum(y) / len(y)

    def predict(self, X):
        return [self.mean_] * len(X)


print(Model().fit([1], [2]).predict([1]))`),
      { h: "A method without self — TypeError" },
      run("pit-noself", "Python passes the object first", P`
class Model:
    def fit(X, y):
        return "fitted"


Model().fit([1], [2])`),
      { h: "Fitting the scaler on the test rows" },
      run("pit-refit", "no error, a different scale", P`
import numpy as np
from kit import Scaler

train = np.array([[1.0], [2.0], [3.0]])
test = np.array([[10.0], [11.0], [12.0]])

scaler = Scaler().fit(train)
print(scaler.transform(test).round(2).ravel())
print(Scaler().fit(test).transform(test).round(2).ravel())`, "", KF),
      { ul: [ "The second line throws away that these values are far above anything seen." ] },
      page("Choosing"),
      { table: { head: ["First try", "When"], rows: [["a baseline (most common answer)", "always, before anything"], ["logistic or linear regression", "you want something simple and readable"], ["k-nearest neighbours", "few columns, oddly shaped classes"], ["a tree or forest", "mixed columns, rules that bend"], ["a neural network (PB2.5 on)", "images, sound, text and lots of data"]] } },
      page("Connections"),
      { ul: [ "**Back:** PY2.4 — classes. PB1.6 and PB1.8 — k-NN and trees, which you built yourself.", "**C#:** an interface with `Fit` and `Predict`; here there is no declaration, only matching names.", "**Next:** PB2.3 asks whether a score means anything." ] },
      page("Good practice"),
      { ul: [ "Put every learned preparation inside the pipeline.", "Set `random_state` wherever an object shuffles or picks at random.", "Start with defaults and a baseline before tuning." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *A scaler of your own* and *A pipeline of your own*." ] },
      page("Quick reference"),
      { table: { head: ["Job", "scikit-learn"], rows: [["split", "`train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)`"], ["scale", "`StandardScaler()`"], ["fill gaps", "`SimpleImputer(strategy=\"median\")`"], ["one-hot", "`OneHotEncoder(handle_unknown=\"ignore\")`"], ["join steps", "`make_pipeline(a, b)` or `Pipeline([...])`"], ["columns by type", "`ColumnTransformer([...])`"], ["learn, answer", "`m.fit(X, y)`, `m.predict(X)`"], ["measure", "`m.score(X, y)`"], ["save, load", "`joblib.dump(m, f)`, `joblib.load(f)`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np
from kit import Scaler

s = Scaler().fit(np.array([[2.0], [4.0], [6.0]]))
print(s.mean_, s.transform(np.array([[4.0]])))`, fs: KF, why: "The mean is 4, so a 4 becomes 0.", concepts: ["ml-estimator"] },
        { id: "p2", src: P`
class A:
    def fit(self):
        self.n_ = 3


a = A()
print(hasattr(a, "n_"))
a.fit()
print(hasattr(a, "n_"))`, why: "The learned attribute exists only after fit.", concepts: ["ml-estimator"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so fit can be chained.", src: "class M:\n    def fit(self, y):\n        self.top_ = max(y)\n        return @@\n\n\nprint(M().fit([1, 5, 2]).top_)", out: "5", answer: "self", concepts: ["ml-estimator"] } ],
      bug: [ { id: "b1", q: "The test value 10 should be scaled with the training data, giving [8.].", src: "import numpy as np\nfrom kit import Scaler\n\ntrain = np.array([[1.0], [3.0]])\ntest = np.array([[10.0]])\ns = Scaler().fit(test)\nprint(s.transform(test)[0])", fs: KF, out: "[8.]", fixedText: "prints [8.]", why: "Fit on train (mean 2, spread 1), then transform test.", concepts: ["ml-pipeline"] } ]
    },
    flashcards: [
      ["What do all estimators have?", "`fit`"],
      ["What does `transform` do?", "Changes data using what `fit` learned."],
      ["Why does a pipeline prevent leakage?", "Its preparers are fitted only by `fit`, on the training rows, and only applied by `predict`."],
      ["What does `stratify=y` do?", "Keeps each class's share the same in both parts."],
      ["Why never load an unknown model file?", "Loading a pickle can run any code."],
      ["What does a trailing `_` mean?", "A value learned by `fit`."]
    ],
    quiz: [
      { q: "You have test rows and a fitted `StandardScaler`. Which call?", opts: ["`fit(X_test)`", "`fit_transform(X_test)`", "`transform(X_test)`", "`predict(X_test)`"], ans: 2, why: "Use what was learned from training." },
      { q: "A pipeline of scaler then model: what does `predict` do to the scaler?", opts: ["Only transforms with it", "Refits it on the new rows", "Skips it", "Fits it on everything"], ans: 0, why: "fit happens in pipeline.fit, never in predict." },
      { q: "A model file arrives by email from a stranger. What should you do?", opts: ["Load it to see", "Load it in the same folder", "Rename it first", "Do not load it"], ans: 3, why: "A pickle can run code as it loads." },
      { q: "`random_state=0` in `train_test_split`…", opts: ["turns shuffling off", "makes the same split each run", "puts the first rows in the test part", "improves accuracy"], ans: 1, why: "A seeded shuffle can be repeated." }
    ]
  });

  K.add({ tasks: {
    "PB2.2-scaler": { lesson: "PB2.2", title: "A scaler of your own", tier: "warm-up", minutes: 15, concepts: ["ml-estimator"], requires: ["py-class"],
      statement: ["Write a class `MinMax` with `fit(X)` and `transform(X)`. It maps each column so that the **training** minimum becomes 0 and the maximum 1: `(x - min) / (max - min)`. Keep them in `min_` and `max_`, and have `fit` return `self`.", "The first line is the training values of one column, the second the test values. Print the transformed test values to two decimal places."],
      starter: "import numpy as np\n\n\nclass MinMax:\n    pass\n\n\ntrain = np.array(input().split(), dtype=float).reshape(-1, 1)\ntest = np.array(input().split(), dtype=float).reshape(-1, 1)\nfor v in MinMax().fit(train).transform(test):\n    print(f\"{v[0]:.2f}\")\n",
      examples: [{ stdin: "10 20 30\n20 40", out: "0.50\n1.50" }],
      hidden: [{ stdin: "5 1 9\n1 9 5 0", out: "0.00\n1.00\n0.50\n-0.12" }, { stdin: "-4 4\n0", out: "0.50" }],
      rules: [uses(/min_/, "Keep what fit learned in min_ and max_."), uses(/return self/, "fit returns self.", "self")],
      hints: ["X.min(axis=0) and X.max(axis=0) give a value for each column.", "fit stores them on self and returns self.", "transform returns (X - self.min_) / (self.max_ - self.min_)."],
      answer: P`
import numpy as np


class MinMax:
    def fit(self, X):
        self.min_ = X.min(axis=0)
        self.max_ = X.max(axis=0)
        return self

    def transform(self, X):
        return (X - self.min_) / (self.max_ - self.min_)


train = np.array(input().split(), dtype=float).reshape(-1, 1)
test = np.array(input().split(), dtype=float).reshape(-1, 1)
for v in MinMax().fit(train).transform(test):
    print(f"{v[0]:.2f}")` },
    "PB2.2-pipe": { lesson: "PB2.2", title: "A pipeline of your own", tier: "core", minutes: 25, concepts: ["ml-pipeline", "ml-estimator"], requires: ["py-class"],
      statement: ["`kit.py` is beside your program, with `Scaler` and `Centroid`. Write `Pipeline(*steps)` with `fit(X, y)`, `predict(X)` and `score(X, y)`: every step but the last prepares, the last is the model.", "Each input line is `height weight label`; after a blank line come rows to predict, as `height weight`. Fit a pipeline of a `Scaler` and a `Centroid`, then print the training score to two decimals and the predicted labels, separated by spaces."],
      fs: KF,
      starter: "import sys\n\nimport numpy as np\nfrom kit import Scaler, Centroid\n",
      examples: [{ stdin: "1 100 a\n2 120 a\n8 900 b\n9 880 b\n\n2 150\n8 700", out: "1.00\na b" }],
      hidden: [
        { stdin: "1 500 a\n3 100 a\n5 450 b\n7 150 b\n\n6 120\n2 480", out: "1.00\nb a" },
        { stdin: "1 1 x\n2 2 x\n9 9 y\n3 3 y\n\n1 1\n9 9\n4 4", out: "0.75\nx y y" }
      ],
      rules: [uses(/class\s+Pipeline/, "Write the Pipeline class.")],
      hints: ["In fit: for each preparer, X = step.fit(X, y).transform(X), then fit the last step on X.", "In predict: only transform with the preparers, then call the last step's predict.", "Read the two blocks with sys.stdin.read().strip().split(\"\\n\\n\")."],
      answer: P`
import sys

import numpy as np
from kit import Scaler, Centroid


class Pipeline:
    def __init__(self, *steps):
        self.steps = steps

    def fit(self, X, y):
        for step in self.steps[:-1]:
            X = step.fit(X, y).transform(X)
        self.steps[-1].fit(X, y)
        return self

    def predict(self, X):
        for step in self.steps[:-1]:
            X = step.transform(X)
        return self.steps[-1].predict(X)

    def score(self, X, y):
        return (self.predict(X) == y).mean()


known, new = sys.stdin.read().strip().split("\n\n")
rows = [line.split() for line in known.split("\n")]
X = np.array([r[:2] for r in rows], dtype=float)
y = np.array([r[2] for r in rows])
pipe = Pipeline(Scaler(), Centroid()).fit(X, y)
print(f"{pipe.score(X, y):.2f}")
unseen = np.array([line.split() for line in new.split("\n")], dtype=float)
print(*pipe.predict(unseen))` },
    "PB2.2-save": { lesson: "PB2.2", title: "A model file that cannot run code", tier: "core", minutes: 20, concepts: ["ml-persist"], requires: ["py-file", "py-json"],
      statement: ["Read commands, one a line, until the input ends.", "`fit 2 4 6` works out the mean and the spread (NumPy's `std`) of the training values, saves them to `model.json` with `\"version\": 1`, and prints `saved`.", "`use 8 10` loads the file and prints each value scaled with the saved numbers, to two decimals. If the version in the file is not 1, print `wrong version` instead. An old `model.json` is already beside your program."],
      fs: { "model.json": "{\"version\": 0, \"mean\": 5, \"spread\": 1}" },
      starter: "import json\nimport sys\n\nimport numpy as np\n\nfor line in sys.stdin:\n    command, *words = line.split()\n    values = np.array(words, dtype=float)\n",
      examples: [{ stdin: "use 8\nfit 2 4 6\nuse 8 10", out: "wrong version\nsaved\n2.45 3.67" }],
      hidden: [
        { stdin: "fit 10 30\nuse 20 50\nfit 0 2\nuse 20", out: "saved\n0.00 3.00\nsaved\n19.00" },
        { stdin: "use 1 2 3", out: "wrong version" }
      ],
      rules: [uses(/json\.loads?\(/, "Read the file back with json, not pickle.")],
      hints: ["json.dump cannot save a NumPy number in every case: wrap the mean and the spread in float().", "Open the file again inside use, so that what you print comes from the file.", "Check model[\"version\"] before anything else."],
      answer: P`
import json
import sys

import numpy as np


def save(path, values):
    model = {"version": 1, "mean": float(values.mean()), "spread": float(values.std())}
    with open(path, "w") as file:
        json.dump(model, file)


def load(path):
    with open(path) as file:
        model = json.load(file)
    return model if model["version"] == 1 else None


for line in sys.stdin:
    command, *words = line.split()
    values = np.array(words, dtype=float)
    if command == "fit":
        save("model.json", values)
        print("saved")
        continue
    model = load("model.json")
    if model is None:
        print("wrong version")
    else:
        print(*[f"{v:.2f}" for v in (values - model["mean"]) / model["spread"]])` }
  } });

  K.add({ cards: {
    "pb22-scale": { lesson: "PB2.2", kind: "predict", concepts: ["ml-estimator"], vary: function (r) {
      var a = 1 + r(9), d = 1 + r(5), t = a + d * (2 + r(4));
      return { prompt: "`Scaler` standardises with the training mean and spread. What does this print?", fs: KF, src: "import numpy as np\nfrom kit import Scaler\n\ns = Scaler().fit(np.array([[" + a + ".0], [" + (a + 2 * d) + ".0]]))\nprint(s.mean_[0], s.std_[0])\nprint(s.transform(np.array([[" + t + ".0]]))[0, 0])", why: "Mean " + (a + d) + ", spread " + d + ": take away the mean, divide by the spread." }; } },
    "pb22-baseline": { lesson: "PB2.2", kind: "write", concepts: ["ml-estimator"], vary: function (r) {
      var w = pick(r, [["no", "yes"], ["cat", "dog"], ["low", "high"]]), a = 3 + r(4), b = 1 + r(a - 1);
      var labels = []; for (var i = 0; i < a; i++) labels.push(w[0]); for (var j = 0; j < b; j++) labels.push(w[1]);
      return { prompt: "Write a class `Majority` with `fit(y)` (returns self) and `predict(n)`, which gives `n` copies of the commonest training label. Line 1 is the labels, line 2 is `n`. Print the predictions.", starter: "",
        cases: [{ stdin: labels.join(" ") + "\n2", out: w[0] + " " + w[0] }, { stdin: "z q z\n3", out: "z z z" }], rules: [uses(/class\s+Majority/, "Write the class.")],
        answer: "class Majority:\n    def fit(self, y):\n        self.answer_ = max(y, key=y.count)\n        return self\n\n    def predict(self, n):\n        return [self.answer_] * n\n\n\nmodel = Majority().fit(input().split())\nprint(*model.predict(int(input())))" }; } },
    "pb22-fill": { lesson: "PB2.2", kind: "predict", concepts: ["ml-pipeline"], vary: function (r) {
      var a = 1 + r(5), b = a + 2 + r(5), t = b + 3 + r(9);
      return { prompt: "What does this print?", src: "import numpy as np\n\ntrain = np.array([" + a + ".0, " + b + ".0])\ntest = np.array([" + t + ".0])\nlow, high = train.min(), train.max()\nscaled = (test - low) / (high - low)\nprint(scaled[0] > 1, test.min() > high)", why: "The test value is beyond the training range, and the scaling uses that range." }; } },
    "pb22-json": { lesson: "PB2.2", kind: "write", concepts: ["ml-persist"], vary: function (r) {
      var w = 2 + r(7), b = 1 + r(20), x = 2 + r(8);
      return { prompt: "Line 1 is a saved model as JSON, with `w` and `b`. Line 2 is a whole number `x`. Load the model and print `w * x + b`.", starter: "import json\n",
        cases: [{ stdin: "{\"w\": " + w + ", \"b\": " + b + "}\n" + x, out: String(w * x + b) }, { stdin: "{\"b\": 5, \"w\": 3}\n4", out: "17" }], rules: [uses(/json\.loads\(/, "Read the line with json.loads.")],
        answer: "import json\n\nmodel = json.loads(input())\nprint(model[\"w\"] * int(input()) + model[\"b\"])" }; } }
  } });

  /* ================================================================
     PB2.3 Judging a classifier
     ================================================================ */
  K.add({ concepts: {
    "ml-confusion": { name: "The confusion matrix", lesson: "PB2.3", about: "four kinds of answer, and what accuracy hides" },
    "ml-precision": { name: "Precision, recall and thresholds", lesson: "PB2.3", about: "which mistake costs more" },
    "ml-uncertain": { name: "ROC AUC and uncertainty", lesson: "PB2.3", about: "ranking, and how sure you are" }
  } });

  /* twenty made-up parts: 1 is faulty, score is the model's probability */
  var PARTS = P`
import numpy as np

y = np.array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 1])
p = np.array([0.02, 0.03, 0.05, 0.05, 0.08, 0.09, 0.11, 0.12, 0.15, 0.18,
              0.21, 0.24, 0.30, 0.36, 0.62, 0.34, 0.44, 0.55, 0.71, 0.93])
`;
  var DATA = { "parts.py": PARTS };

  K.lesson("PB2.3", {
    notes: [
      page("The problem it solves"),
      { ul: [ "A classifier that says \"not faulty\" to **everything** is 95% accurate if 5% of parts are faulty. It finds nothing.", "One number hides which mistakes are being made, and the two kinds of mistake rarely cost the same.", "You also need to know how far to trust a score measured on a few rows." ] },
      page("Core idea"),
      { table: { head: ["", "Predicted no", "Predicted yes"], rows: [["**Really no**", "true negative (TN)", "false positive (FP): a false alarm"], ["**Really yes**", "false negative (FN): a miss", "true positive (TP)"]] } },
      { ul: [ "This is the **confusion matrix**. \"Yes\" (the positive class) is the thing you are looking for.", "**Accuracy** is (TP + TN) / everything. **Precision** is TP / (TP + FP): of those flagged, how many were right?", "**Recall** is TP / (TP + FN): of the real ones, how many were found?" ] },
      run("matrix", "counting the four boxes", P`
import numpy as np

y = np.array([1, 0, 1, 1, 0, 0, 0, 1])
pred = np.array([1, 0, 0, 1, 1, 0, 0, 1])

tp = ((pred == 1) & (y == 1)).sum()
fp = ((pred == 1) & (y == 0)).sum()
fn = ((pred == 0) & (y == 1)).sum()
tn = ((pred == 0) & (y == 0)).sum()
print([[int(tn), int(fp)], [int(fn), int(tp)]])
print(f"accuracy {(tp + tn) / len(y):.3f}")
print(f"precision {tp / (tp + fp):.3f}")
print(f"recall {tp / (tp + fn):.3f}")`),
      { ul: [ "The layout printed is `[[TN, FP], [FN, TP]]`, the same as scikit-learn's." ] },
      run("baseline", "a high score that means nothing", P`
import numpy as np

y = np.array([0] * 95 + [1] * 5)
nothing = np.zeros(100, dtype=int)

print(f"accuracy {(nothing == y).mean():.2f}")
print(f"recall {((nothing == 1) & (y == 1)).sum() / y.sum():.2f}")`),
      { ul: [ "Always print the **baseline** beside your model. Here the baseline is 0.95 accurate." ] },
      page("Rules"),
      { ul: [
        "Say which class is \"positive\" before reading any number.",
        "A probability becomes a yes or no only through a **threshold**. 0.5 is a habit, not a law.",
        "A lower threshold finds more (recall up) and raises more false alarms (precision usually down).",
        "**F1** is 2PR / (P + R): high only when precision and recall both are.",
        "Choose the threshold on a validation set, never on the test set."
      ] },
      run("threshold", "moving the line", P`
import numpy as np
from parts import y, p

for t in [0.1, 0.3, 0.5, 0.7]:
    pred = (p >= t).astype(int)
    tp = ((pred == 1) & (y == 1)).sum()
    precision = tp / pred.sum()
    recall = tp / y.sum()
    f1 = 2 * precision * recall / (precision + recall)
    print(f"{t}: P {precision:.2f}  R {recall:.2f}  F1 {f1:.2f}")`, "", DATA),
      { ul: [ "`parts.py` holds twenty made-up parts: `y` says which are faulty, `p` is the model's probability for each." ] },
      page("Variations"),
      { h: "Choosing by cost" },
      run("cost", "a miss costs ten times a false alarm", P`
import numpy as np
from parts import y, p

best = None
for t in [0.1, 0.2, 0.3, 0.4, 0.5, 0.6]:
    pred = p >= t
    fp = (pred & (y == 0)).sum()
    fn = (~pred & (y == 1)).sum()
    cost = 1 * fp + 10 * fn
    print(f"{t}: {fp} false alarms, {fn} misses, cost {cost}")
    if best is None or cost < best[0]:
        best = (cost, t)
print("best threshold", best[1])`, "", DATA),
      { ul: [ "Scanning a factory part: a miss is costly, so a low threshold wins. A spam filter that bins real mail would choose high." ] },
      { h: "ROC AUC: how well does it rank?" },
      run("auc", "the chance a positive scores above a negative", P`
import numpy as np
from parts import y, p

gap = p[y == 1][:, None] - p[y == 0][None]
wins = (gap > 0).sum() + 0.5 * (gap == 0).sum()
print(int(gap.size), "pairs")
print(f"AUC {wins / gap.size:.3f}")`, "", DATA),
      { ul: [ "Take one faulty and one good part at random: **AUC** is the chance the faulty one gets the higher score.", "1 is perfect ranking, 0.5 is a coin toss. It needs no threshold, but says nothing about which one to use." ] },
      { h: "More than two classes" },
      run("multi", "rows are the truth, columns the guess", P`
import numpy as np

labels = ["cat", "dog", "fox"]
y = np.array([0, 0, 0, 1, 1, 1, 2, 2, 2])
pred = np.array([0, 0, 1, 1, 1, 1, 2, 0, 2])

table = np.zeros((3, 3), dtype=int)
for truth, guess in zip(y, pred):
    table[truth, guess] += 1
print(table)
for i, name in enumerate(labels):
    print(name, f"recall {table[i, i] / table[i].sum():.2f}")`),
      { h: "How sure are you? The bootstrap" },
      run("bootstrap", "resample the test set and measure again", P`
import numpy as np

rng = np.random.default_rng(0)
correct = np.array([1] * 17 + [0] * 3)     # 20 test rows, 17 right

scores = [rng.choice(correct, len(correct)).mean() for _ in range(2000)]
low, high = np.percentile(scores, [2.5, 97.5])
print(f"accuracy {correct.mean():.2f}")
print(f"95% of resamples: {low:.2f} to {high:.2f}")`),
      { ul: [ "Draw 20 rows **with replacement**, score them, repeat 2000 times. The middle 95% of the scores is a rough interval.", "A model that scores 85% on these 20 rows could score 70% or 100% on another 20. Do not call one model better because it got one more row right." ] },
      { h: "The library way (your own computer)" },
      { code: { lang: "python", cap: "a rare fault, 1000 made-up parts", src: P`
import numpy as np
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (classification_report, confusion_matrix,
                             roc_auc_score)
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(0)
n = 1000
wear = rng.normal(0, 1, n)
faulty = (wear + rng.normal(0, 0.8, n) > 2.0).astype(int)   # rare
X = wear.reshape(-1, 1)
X_train, X_test, y_train, y_test = train_test_split(
    X, faulty, test_size=0.4, random_state=0, stratify=faulty)

base = DummyClassifier(strategy="most_frequent").fit(X_train, y_train)
model = LogisticRegression().fit(X_train, y_train)
print(f"baseline accuracy {base.score(X_test, y_test):.3f}")
print(f"model accuracy    {model.score(X_test, y_test):.3f}")
pred = model.predict(X_test)
print(confusion_matrix(y_test, pred))
print(classification_report(y_test, pred, digits=2, zero_division=0))
p = model.predict_proba(X_test)[:, 1]
print(f"ROC AUC {roc_auc_score(y_test, p):.3f}")
low = (p >= 0.1).astype(int)
print(confusion_matrix(y_test, low))` } },
      sh("output", "baseline accuracy 0.945\nmodel accuracy    0.945\n[[374   4]\n [ 18   4]]\n              precision    recall  f1-score   support\n\n           0       0.95      0.99      0.97       378\n           1       0.50      0.18      0.27        22\n\n    accuracy                           0.94       400\n   macro avg       0.73      0.59      0.62       400\nweighted avg       0.93      0.94      0.93       400\n\nROC AUC 0.923\n[[336  42]\n [  6  16]]"),
      { ul: [ "Accuracy equals the baseline, yet the model ranks parts well (AUC 0.92).", "At 0.5 it finds 4 of 22 faults. At 0.1 it finds 16, at the price of 42 false alarms. The model did not change: the threshold did." ] },
      page("Under the hood"),
      { ul: [ "Precision depends on how common the positive class is: the same model on rarer faults raises mostly false alarms. Recall does not.", "That is why a score measured on a balanced test set can fail badly in real use: it is the base rate from probability." ] },
      run("base-rate", "same test, rarer disease", P`
recall, false_alarm = 0.9, 0.1
for share in [0.5, 0.1, 0.01]:
    tp = recall * share
    fp = false_alarm * (1 - share)
    print(f"share {share}: precision {tp / (tp + fp):.2f}")`),
      page("Pitfalls"),
      { h: "=> for at least — SyntaxError" },
      run("pit-arrow", "at least is written >=", P`
recall = 0.7
if recall => 0.5:
    print("good")`),
      { h: "Nothing predicted positive — ZeroDivisionError" },
      run("pit-zero", "precision is undefined", P`
tp, fp = 0, 0
print(tp / (tp + fp))`),
      { h: "and on two masks — ValueError" },
      run("pit-and", "use & between arrays", P`
import numpy as np

y = np.array([1, 0, 1])
pred = np.array([1, 1, 0])
print((pred == 1 and y == 1).sum())`),
      { h: "Precision and recall swapped" },
      run("pit-swap", "no error: the two are easy to mix up", P`
tp, fp, fn = 4, 1, 6
print(f"precision {tp / (tp + fp):.2f}")
print(f"recall {tp / (tp + fn):.2f}")`),
      { ul: [ "Precision looks **across what you flagged** (FP). Recall looks **across what was real** (FN)." ] },
      { h: "AUC from yes or no answers" },
      run("pit-hard", "AUC needs the scores, not the labels", P`
import numpy as np
from parts import y, p


def auc(s):
    gap = s[y == 1][:, None] - s[y == 0][None]
    return ((gap > 0).sum() + 0.5 * (gap == 0).sum()) / gap.size


print(f"{auc(p):.3f}")
print(f"{auc((p >= 0.5).astype(float)):.3f}")`, "", DATA),
      { ul: [ "Rounding to 0 and 1 throws away the ranking, so the number drops." ] },
      page("Choosing"),
      { table: { head: ["If…", "Watch"], rows: [["classes are balanced and mistakes cost alike", "accuracy, beside the baseline"], ["the positive is rare", "precision and recall, not accuracy"], ["a miss is worse than a false alarm", "recall; lower the threshold"], ["a false alarm is worse than a miss", "precision; raise the threshold"], ["you compare models before choosing a threshold", "ROC AUC"], ["the test set is small", "an interval, not one number"]] } },
      page("Connections"),
      { ul: [ "**Back:** PB1.5 — a probability and a threshold. PB2.1 — a leaked column can give perfect scores.", "**Maths:** conditional probability: precision is P(real | flagged), recall is P(flagged | real).", "**Next:** PB2.4 measures on data the model has not seen, more than once." ] },
      page("Good practice"),
      { ul: [ "Print the confusion matrix itself, not only the summaries.", "Report the baseline, the test size and an interval.", "Look at a few misses by hand: they often show what the model cannot see.", "Check the measures for different groups of rows, not only the average." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Precision and recall*, *The cheapest threshold* and *Ranking score*." ] },
      page("Quick reference"),
      { table: { head: ["Measure", "Formula", "sklearn.metrics"], rows: [["accuracy", "(TP + TN) / all", "`accuracy_score`"], ["precision", "TP / (TP + FP)", "`precision_score`"], ["recall", "TP / (TP + FN)", "`recall_score`"], ["F1", "2PR / (P + R)", "`f1_score`"], ["matrix", "`[[TN, FP], [FN, TP]]`", "`confusion_matrix`"], ["ranking", "P(positive scores higher)", "`roc_auc_score`"], ["everything per class", "—", "`classification_report`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
tp, fp, fn = 3, 1, 3
print(tp / (tp + fp), tp / (tp + fn))`, why: "Precision is 3 of 4 flagged; recall is 3 of 6 real.", concepts: ["ml-precision"] },
        { id: "p2", src: P`
import numpy as np
p = np.array([0.2, 0.5, 0.8])
print((p >= 0.5).astype(int))`, why: "A score on the line counts as yes with >=.", concepts: ["ml-precision"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap to count false negatives (a real 1 predicted 0).", src: "import numpy as np\n\ny = np.array([1, 1, 0, 1])\npred = np.array([0, 1, 1, 0])\nprint(((pred == 0) & (y == @@)).sum())", out: "2", answer: "1", concepts: ["ml-confusion"] } ],
      bug: [ { id: "b1", q: "It should print the recall, 0.50.", src: "tp, fp, fn = 2, 1, 2\nrecall = tp / (tp + fp)\nprint(f\"{recall:.2f}\")", out: "0.50", fixedText: "prints 0.50", why: "Recall divides by TP + FN, the real positives.", concepts: ["ml-precision"] } ]
    },
    flashcards: [
      ["What is a false positive?", "A no that was predicted as yes."],
      ["Precision is…", "Of those flagged, the share that were right."],
      ["Recall is…", "Of the real positives, the share that were found."],
      ["What does lowering the threshold do?", "More recall, more false alarms."],
      ["What does ROC AUC 0.5 mean?", "No better than chance at ranking."],
      ["Why can accuracy mislead?", "With a rare class, predicting the common one scores high and finds nothing."]
    ],
    quiz: [
      { q: "A test for a rare illness is 99% accurate, and only 0.5% have it. What should you also ask?", opts: ["Its precision and recall", "How large the model file is", "The colour of the chart", "Its training time"], ans: 0, why: "Predicting healthy for everyone would be 99.5% accurate." },
      { q: "Missing a fault is very costly. You should…", opts: ["raise the threshold", "report accuracy only", "drop the faulty rows", "lower the threshold"], ans: 3, why: "A lower line catches more of the real faults." },
      { q: "Two models score 85% and 90% on 20 test rows. Conclusion?", opts: ["The second is clearly the better of the two", "The first is leaking", "The difference could easily be chance", "Use the first"], ans: 2, why: "One row is 5 points; the intervals overlap." },
      { q: "ROC AUC measures…", opts: ["the share of correct answers at a threshold of one half", "how well positives are ranked above negatives", "the number of false alarms", "the threshold"], ans: 1, why: "It is the chance a random positive scores higher." }
    ]
  });

  K.add({ tasks: {
    "PB2.3-report": { lesson: "PB2.3", title: "Precision and recall", tier: "warm-up", minutes: 15, concepts: ["ml-confusion", "ml-precision"], requires: ["py-fstring"],
      statement: ["Line 1 is the true labels, line 2 the predictions, each 0 or 1. Print the confusion matrix as `TN FP FN TP`, then precision and recall to two decimals.", "If there is nothing to divide by, print `n/a` for that one."],
      starter: "import numpy as np\n\ny = np.array(input().split(), dtype=int)\npred = np.array(input().split(), dtype=int)\n",
      examples: [{ stdin: "1 0 1 1 0 0\n1 0 0 1 1 0", out: "2 1 1 2\nprecision 0.67\nrecall 0.67" }],
      hidden: [{ stdin: "0 0 1\n0 0 0", out: "2 0 1 0\nprecision n/a\nrecall 0.00" }, { stdin: "0 0\n1 0", out: "1 1 0 0\nprecision 0.00\nrecall n/a" }, { stdin: "1 1 1 0\n1 1 1 1", out: "0 1 0 3\nprecision 0.75\nrecall 1.00" }],
      hints: ["Count each box with a mask, such as ((pred == 1) & (y == 1)).sum().", "precision divides by tp + fp; recall by tp + fn.", "Write a small function that returns n/a when the bottom is 0."],
      answer: P`
import numpy as np

y = np.array(input().split(), dtype=int)
pred = np.array(input().split(), dtype=int)
tp = int(((pred == 1) & (y == 1)).sum())
fp = int(((pred == 1) & (y == 0)).sum())
fn = int(((pred == 0) & (y == 1)).sum())
tn = int(((pred == 0) & (y == 0)).sum())


def share(top, bottom):
    return f"{top / bottom:.2f}" if bottom else "n/a"


print(tn, fp, fn, tp)
print("precision", share(tp, tp + fp))
print("recall", share(tp, tp + fn))` },
    "PB2.3-cost": { lesson: "PB2.3", title: "The cheapest threshold", tier: "core", minutes: 20, concepts: ["ml-precision"], requires: ["py-for"],
      statement: ["Line 1 is the labels (0 or 1), line 2 the model's probabilities, line 3 two whole numbers: the cost of a false positive and of a false negative.", "Try the thresholds 0.1, 0.2, … 0.9 (yes when `p >= t`). Print the threshold with the lowest total cost, to one decimal, then the cost. If several tie, take the lowest threshold."],
      starter: "import numpy as np\n\ny = np.array(input().split(), dtype=int)\np = np.array(input().split(), dtype=float)\nfp_cost, fn_cost = map(int, input().split())\n",
      examples: [{ stdin: "0 0 1 1\n0.15 0.45 0.35 0.95\n1 10", out: "0.2 1" }],
      hidden: [{ stdin: "0 0 1 1\n0.15 0.45 0.35 0.95\n10 1", out: "0.5 1" }, { stdin: "0 1\n0.05 0.99\n3 3", out: "0.1 0" }, { stdin: "1 0 0 0 0\n0.62 0.65 0.67 0.7 0.72\n1 100", out: "0.1 4" }],
      hints: ["Loop over k from 1 to 9 and use t = k / 10.", "cost = fp_cost * ((pred) & (y == 0)).sum() + fn_cost * ((~pred) & (y == 1)).sum()", "Keep the first best: only replace it when the new cost is strictly lower."],
      answer: P`
import numpy as np

y = np.array(input().split(), dtype=int)
p = np.array(input().split(), dtype=float)
fp_cost, fn_cost = map(int, input().split())

best = None
for k in range(1, 10):
    t = k / 10
    pred = p >= t
    cost = int(fp_cost * (pred & (y == 0)).sum() + fn_cost * (~pred & (y == 1)).sum())
    if best is None or cost < best[1]:
        best = (t, cost)
print(f"{best[0]:.1f} {best[1]}")` },
    "PB2.3-auc": { lesson: "PB2.3", title: "Ranking score", tier: "stretch", minutes: 20, concepts: ["ml-uncertain"], requires: ["py-for"],
      statement: ["Line 1 is the labels, line 2 the scores. There is at least one of each class.", "Print the ROC AUC to three decimals: over every pair of one positive and one negative, 1 if the positive scores higher, half if they tie, 0 if lower."],
      starter: "import numpy as np\n\ny = np.array(input().split(), dtype=int)\ns = np.array(input().split(), dtype=float)\n",
      examples: [{ stdin: "0 0 1 1\n0.1 0.4 0.35 0.8", out: "0.750" }],
      hidden: [{ stdin: "1 0 1 0\n0.5 0.5 0.9 0.1", out: "0.875" }, { stdin: "1 1 0\n0.1 0.2 0.9", out: "0.000" }, { stdin: "0 0 0 1\n1 2 3 4", out: "1.000" }],
      hints: ["s[y == 1][:, None] - s[y == 0][None] is a table of every gap.", "Count the gaps over 0, and half of those equal to 0.", "Divide by gap.size."],
      answer: P`
import numpy as np

y = np.array(input().split(), dtype=int)
s = np.array(input().split(), dtype=float)
gap = s[y == 1][:, None] - s[y == 0][None]
print(f"{((gap > 0).sum() + 0.5 * (gap == 0).sum()) / gap.size:.3f}")` }
  } });

  K.add({ cards: {
    "pb23-boxes": { lesson: "PB2.3", kind: "predict", concepts: ["ml-confusion"], vary: function (r) {
      var y = [], p = []; for (var i = 0; i < 6; i++) { y.push(r(2)); p.push(r(2)); }
      return { prompt: "What does this print?", src: "import numpy as np\n\ny = np.array([" + y.join(", ") + "])\np = np.array([" + p.join(", ") + "])\nprint(((p == 1) & (y == 0)).sum(), ((p == 0) & (y == 1)).sum())", why: "First the false alarms, then the misses." }; } },
    "pb23-precision": { lesson: "PB2.3", kind: "write", concepts: ["ml-precision"], vary: function (r) {
      var which = pick(r, ["precision", "recall"]), tp = 1 + r(9), fp = r(5), fn = r(5);
      function f(a, b, c) { var v = which === "precision" ? a / (a + b) : a / (a + c); return (Math.round(v * 1000) / 1000).toFixed(3); }
      /* avoid exact halves in the third place, which round differently */
      while ((which === "precision" ? [8, 16].indexOf(tp + fp) : [8, 16].indexOf(tp + fn)) >= 0) { fp++; fn++; }
      return { prompt: "Read `TP FP FN` and print the " + which + " to three decimals.", starter: "tp, fp, fn = map(int, input().split())\n",
        cases: [{ stdin: tp + " " + fp + " " + fn, out: f(tp, fp, fn) }, { stdin: "3 1 2", out: f(3, 1, 2) }],
        answer: "tp, fp, fn = map(int, input().split())\nprint(f\"{tp / (tp + " + (which === "precision" ? "fp" : "fn") + "):.3f}\")" }; } },
    "pb23-threshold": { lesson: "PB2.3", kind: "predict", concepts: ["ml-precision"], vary: function (r) {
      var t = pick(r, [0.3, 0.5, 0.7]), ps = [0.1 + 0.1 * r(3), 0.4 + 0.1 * r(3), 0.7 + 0.1 * r(3)].map(function (v) { return v.toFixed(1); });
      return { prompt: "What does this print?", src: "import numpy as np\n\np = np.array([" + ps.join(", ") + "])\npred = p >= " + t + "\nprint(pred.sum(), pred.astype(int))", why: "Everything at or above the threshold is a yes." }; } },
    "pb23-acc": { lesson: "PB2.3", kind: "predict", concepts: ["ml-confusion"], vary: function (r) {
      var pos = pick(r, [1, 2, 4, 5]), n = 20;
      return { prompt: "A model says no to everything. What does this print?", src: "import numpy as np\n\ny = np.array([1] * " + pos + " + [0] * " + (n - pos) + ")\npred = np.zeros(" + n + ", dtype=int)\nprint(f\"{(pred == y).mean():.2f}\", ((pred == 1) & (y == 1)).sum())", why: "Accuracy is the share of the common class, and nothing is found." }; } },
    "pb23-rank": { lesson: "PB2.3", kind: "predict", concepts: ["ml-uncertain"], vary: function (r) {
      var pos = [3 + r(6), 3 + r(6)], neg = [1 + r(6), 1 + r(6)];
      return { prompt: "The scores of two faulty parts and two good ones. What does this print?", src: "bad = [" + pos.join(", ") + "]\ngood = [" + neg.join(", ") + "]\nwins = sum(b > g for b in bad for g in good)\nprint(wins, len(bad) * len(good))", why: "Every faulty part is compared with every good one. With no ties, wins over pairs is the ROC AUC." }; } }
  } });

  /* ================================================================
     PB2.4 Overfitting and cross-validation
     ================================================================ */
  K.add({ concepts: {
    "ml-overfit": { name: "Overfitting and underfitting", lesson: "PB2.4", about: "training error against validation error" },
    "ml-crossval": { name: "Cross-validation", lesson: "PB2.4", about: "k folds, and the test set once" },
    "ml-regular": { name: "Regularisation", lesson: "PB2.4", about: "ridge keeps the weights small" }
  } });

  /* made-up points on a noisy wave: x, y to work with; x_test, y_test held back */
  var WAVE = P`
import numpy as np

rng = np.random.default_rng(0)
x = rng.uniform(-1, 1, 40)
y = np.sin(3 * x) + rng.normal(0, 0.3, 40)
x_test = rng.uniform(-1, 1, 40)
y_test = np.sin(3 * x_test) + rng.normal(0, 0.3, 40)


def fit(x, y, degree, ridge=0.0):
    A = np.vander(x, degree + 1, increasing=True)
    penalty = np.sqrt(ridge) * np.eye(degree + 1)[1:]
    A = np.vstack([A, penalty])
    y = np.concatenate([y, np.zeros(degree)])
    return np.linalg.lstsq(A, y, rcond=None)[0]


def mse(w, x, y):
    guess = np.vander(x, len(w), increasing=True) @ w
    return ((guess - y) ** 2).mean()


def kfold(x, y, degree, k=5, ridge=0.0):
    rows = np.arange(len(x))
    scores = []
    for fold in np.array_split(rows, k):
        rest = np.setdiff1d(rows, fold)
        w = fit(x[rest], y[rest], degree, ridge)
        scores.append(mse(w, x[fold], y[fold]))
    return np.array(scores)
`;
  var W = { "wave.py": WAVE };

  K.lesson("PB2.4", {
    notes: [
      page("The problem it solves"),
      { ul: [ "A model that remembers every training row scores perfectly on them, and badly on anything new.", "A model too simple for the shape of the data does badly on both.", "You need a way to tell these apart, and to choose settings without fooling yourself." ] },
      page("Core idea"),
      run("degrees", "training error falls; error on new points does not", P`
from wave import x, y, fit, mse

for degree in [1, 3, 5, 9, 12]:
    w = fit(x[:20], y[:20], degree)
    print(f"degree {degree:>2}: train {mse(w, x[:20], y[:20]):.2f}"
          f"  new {mse(w, x[20:], y[20:]):.2f}")`, "", W),
      { ul: [ "`wave.py` holds 40 made-up points on a noisy wave, and `fit` for a polynomial of any degree. A higher degree bends more.", "**Degree 1** is **underfitting**: high error on both.", "**Degree 12** is **overfitting**: the training error keeps falling while the error on new points explodes.", "The best is in between: here around degree 3." ] },
      page("Rules"),
      { table: { head: ["Set", "Used for", "How often"], rows: [["**training**", "learning the weights", "as much as you like"], ["**validation**", "choosing the settings", "many times"], ["**test**", "the final, honest number", "**once**"]] } },
      { ul: [ "A **setting** (degree, k, tree depth, ridge strength) is chosen by you, not learned by `fit`. Also called a hyperparameter.", "If you change anything after seeing the test score, it is no longer a test score.", "With little data, replace the single validation set with **cross-validation**." ] },
      page("Variations"),
      { h: "k-fold, by hand" },
      run("folds", "each row is validated exactly once", P`
import numpy as np

rows = np.arange(10)
for n, fold in enumerate(np.array_split(rows, 5)):
    rest = np.setdiff1d(rows, fold)
    print(n, fold, rest)`),
      { ul: [ "Split into k parts. Train on k − 1, validate on the one left out, do it k times, and **average**." ] },
      run("cv", "averaging is steadier than one split", P`
from wave import x, y, kfold

for degree in [1, 3, 5, 7, 9]:
    s = kfold(x, y, degree)
    print(f"degree {degree}: mean {s.mean():.2f}  "
          f"folds from {s.min():.2f} to {s.max():.2f}")`, "", W),
      { ul: [ "One split could have said almost anything: look how far apart the folds are.", "The spread also tells you not to make much of a small difference in the means." ] },
      { h: "Choosing, then testing once" },
      run("choose", "grid search, then one look at the test set", P`
from wave import x, y, x_test, y_test, fit, mse, kfold

results = []
for degree in [1, 3, 5, 9, 12]:
    for ridge in [0.001, 0.01, 0.1, 1]:
        score = kfold(x, y, degree, ridge=ridge).mean()
        results.append((score, degree, ridge))

score, degree, ridge = min(results)
print("chosen: degree", degree, "ridge", ridge)
print(f"cv error   {score:.3f}")
w = fit(x, y, degree, ridge)          # refit on all 40
print(f"test error {mse(w, x_test, y_test):.3f}")`, "", W),
      { ul: [ "**Grid search** tries every combination and keeps the best by cross-validation.", "Then the chosen settings are refitted on all the working rows, and the test set is used once." ] },
      { h: "Regularisation: ridge" },
      { ul: [ "An overfitted polynomial has huge weights that cancel each other.", "**Ridge** adds a penalty of `ridge × (sum of squared weights)` to the sum of squared errors, so big weights cost something. The constant term is not penalised." ] },
      run("ridge", "degree 12, tamed", P`
import numpy as np
from wave import x, y, fit, mse

for ridge in [0, 0.001, 0.01, 0.1, 1]:
    w = fit(x[:20], y[:20], 12, ridge)
    print(f"{ridge:<6}train {mse(w, x[:20], y[:20]):.2f}  "
          f"new {mse(w, x[20:], y[20:]):.2f}  "
          f"biggest weight {np.abs(w[1:]).max():.0f}")`, "", W),
      { ul: [ "A tiny penalty fixes most of the trouble. Too much (1) pushes back towards underfitting." ] },
      { h: "The same story with k-nearest neighbours" },
      run("knn", "k is the setting: small k memorises", P`
import numpy as np
from wave import x, y


def knn(train, new, k):
    order = np.argsort(np.abs(new[:, None] - x[train][None]), axis=1,
                       kind="stable")
    return y[train][order[:, :k]].mean(axis=1)


tr, va = np.arange(20), np.arange(20, 40)
for k in [1, 3, 7, 15, 20]:
    a = ((knn(tr, x[tr], k) - y[tr]) ** 2).mean()
    b = ((knn(tr, x[va], k) - y[va]) ** 2).mean()
    print(f"k {k:>2}: train {a:.2f}  new {b:.2f}")`, "", W),
      { ul: [ "k = 1 has zero training error: it simply looks up the answer. k = 20 is the average of everything." ] },
      { h: "Learning curves" },
      run("curve", "error against the amount of training data", P`
import numpy as np
from wave import fit, mse

rng = np.random.default_rng(1)
X = rng.uniform(-1, 1, 400)
Y = np.sin(3 * X) + rng.normal(0, 0.3, 400)
Xv = rng.uniform(-1, 1, 400)
Yv = np.sin(3 * Xv) + rng.normal(0, 0.3, 400)

for n in [12, 25, 50, 100, 400]:
    for degree in [1, 7]:
        w = fit(X[:n], Y[:n], degree)
        print(f"{n:>3} rows, degree {degree}: train {mse(w, X[:n], Y[:n]):.2f}"
              f"  new {mse(w, Xv, Yv):.2f}")`, "", W),
      { ul: [ "Degree 1: the two errors come together, and stay high. From there **more data will not help**; the model is too simple.", "Degree 7: a wide gap on few rows that closes as rows arrive. **More data helps** an overfitting model." ] },
      { h: "The library way (your own computer)" },
      { code: { lang: "python", cap: "cross-validation and grid search", src: P`
import numpy as np
from sklearn.linear_model import Ridge
from sklearn.model_selection import (GridSearchCV, KFold, cross_val_score,
                                     train_test_split)
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import PolynomialFeatures

rng = np.random.default_rng(0)
x = rng.uniform(-1, 1, 60).reshape(-1, 1)
y = np.sin(3 * x[:, 0]) + rng.normal(0, 0.3, 60)
X_pool, X_test, y_pool, y_test = train_test_split(
    x, y, test_size=20, random_state=0)

pipe = Pipeline([("powers", PolynomialFeatures(include_bias=False)),
                 ("ridge", Ridge())])
folds = KFold(n_splits=5, shuffle=True, random_state=0)
scores = cross_val_score(pipe.set_params(powers__degree=3), X_pool, y_pool,
                         cv=folds, scoring="neg_mean_squared_error")
print(np.round(-scores, 3))

grid = {"powers__degree": [1, 3, 5, 9, 12],
        "ridge__alpha": [0.001, 0.01, 0.1, 1]}
search = GridSearchCV(pipe, grid, cv=folds, scoring="neg_mean_squared_error")
search.fit(X_pool, y_pool)
print(search.best_params_)
print(f"cv error   {-search.best_score_:.3f}")
test = np.mean((search.predict(X_test) - y_test) ** 2)
print(f"test error {test:.3f}")` } },
      sh("output", "[0.206 0.188 0.047 0.415 0.205]\n{'powers__degree': 3, 'ridge__alpha': 0.01}\ncv error   0.108\ntest error 0.122"),
      { ul: [ "Scores are **negative** errors there, because the library always prefers a bigger score.", "`step__setting` names a setting inside a pipeline." ] },
      { code: { lang: "python", cap: "a learning curve", src: P`
import numpy as np
from sklearn.model_selection import KFold, learning_curve
from sklearn.neighbors import KNeighborsRegressor

rng = np.random.default_rng(0)
x = rng.uniform(-1, 1, 200).reshape(-1, 1)
y = np.sin(3 * x[:, 0]) + rng.normal(0, 0.3, 200)

sizes, train, val = learning_curve(
    KNeighborsRegressor(n_neighbors=5), x, y,
    train_sizes=[20, 40, 80, 160],
    cv=KFold(5), scoring="neg_mean_squared_error")
for n, a, b in zip(sizes, -train.mean(axis=1), -val.mean(axis=1)):
    print(f"{n:>4} rows  train {a:.3f}  validation {b:.3f}")` } },
      sh("output", "  20 rows  train 0.119  validation 0.151\n  40 rows  train 0.088  validation 0.114\n  80 rows  train 0.097  validation 0.119\n 160 rows  train 0.078  validation 0.116"),
      { ul: [ "With `matplotlib` you would draw the two lines. The gap is what to watch." ] },
      page("Under the hood"),
      { ul: [ "Error on new data comes from three places. **Bias**: the model cannot take the right shape. **Variance**: it changes a lot with the particular rows. **Noise**: no model can remove it.", "Simple models have high bias; flexible ones, high variance. Settings trade one for the other.", "The wave here has noise of 0.3, so no model can expect a mean squared error much below 0.3² = 0.09." ] },
      page("Pitfalls"),
      { h: "A loop without its colon — SyntaxError" },
      run("pit-colon", "for needs a colon", P`
for k in [3, 5, 10]
    print(k)`),
      { h: "Too many folds — ValueError" },
      run("pit-empty", "more folds than rows leaves empty ones", P`
import numpy as np

for fold in np.array_split(np.arange(3), 5):
    print(fold.max())`),
      { h: "Folding sorted data" },
      run("pit-sorted", "no error: the folds are not alike", P`
import numpy as np
from wave import x, y, kfold

order = np.argsort(x, kind="stable")
print(f"as stored {kfold(x, y, 5).mean():.2f}")
print(f"sorted    {kfold(x[order], y[order], 5).mean():.2f}")`, "", W),
      { ul: [ "Each fold of sorted data is a stretch the model never saw, and at the two ends it has to guess beyond its range.", "**Shuffle** before folding, unless time order matters, and then fold forwards in time." ] },
      { h: "Choosing on the test set" },
      run("pit-peek", "the best of many coins looks skilful", P`
import numpy as np

rng = np.random.default_rng(0)
test = rng.integers(0, 2, 40)
models = rng.integers(0, 2, (200, 40))     # 200 coin-tossing "models"

best = models[(models == test).mean(axis=1).argmax()]
print(f"best on test  {(best == test).mean():.2f}")
fresh = rng.integers(0, 2, 4000)
again = rng.integers(0, 2, 4000)
print(f"on new rows   {(fresh == again).mean():.2f}")`),
      { ul: [ "Try enough settings on one set and one will look good by luck." ] },
      { h: "Trusting the training error" },
      run("pit-train", "a perfect score that means nothing", P`
import numpy as np
from wave import x, y

nearest = np.abs(x[:, None] - x[None]).argmin(axis=1)
print(f"training error {((y[nearest] - y) ** 2).mean():.2f}")`, "", W),
      page("Choosing"),
      { table: { head: ["You see", "Likely cause", "Try"], rows: [["high training and validation error", "underfitting", "a richer model, more features, less penalty"], ["low training, high validation", "overfitting", "more data, a simpler model, more penalty"], ["both low and close", "a good fit", "leave it; test once"], ["validation much lower than test", "too much tuning on validation", "cross-validate; simpler grid"], ["a score too good to be true", "leakage (PB2.1)", "look for it"]] } },
      page("Connections"),
      { ul: [ "**Back:** PB1.3 — squared error; PB1.6 and PB1.8 — k and tree depth.", "**Maths:** polynomials; a mean of squares, and variance from statistics.", "**Next:** PB2.5 starts PyTorch, where the same curves tell you when to stop training." ] },
      page("Good practice"),
      { ul: [ "Set the test set aside first and leave it alone.", "Cross-validate the whole pipeline, so preparation is refitted inside every fold.", "Report the spread of the folds, not only the mean.", "Prefer the simplest setting that is nearly as good as the best." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *The folds*, *Choose the degree* and *Ridge for one weight*." ] },
      page("Quick reference"),
      { table: { head: ["Job", "Here", "sklearn"], rows: [["folds", "`np.array_split(rows, k)`", "`KFold(k, shuffle=True, random_state=0)`"], ["score each fold", "a loop", "`cross_val_score(model, X, y, cv=folds)`"], ["try settings", "two loops and `min`", "`GridSearchCV(pipe, grid)`"], ["ridge", "add penalty rows", "`Ridge(alpha=…)`"], ["learning curve", "fit on the first n", "`learning_curve`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np
for fold in np.array_split(np.arange(7), 3):
    print(fold)`, why: "When the rows do not divide evenly, the first folds get one more.", concepts: ["ml-crossval"] },
        { id: "p2", src: P`
train_error, new_error = 0.01, 0.9
print("overfit" if new_error > 2 * train_error else "fine")`, why: "A tiny training error with a large one on new data is the sign of overfitting.", concepts: ["ml-overfit"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so the rows not in the fold are used for training.", src: "import numpy as np\n\nrows = np.arange(6)\nfold = np.array([2, 3])\nprint(np.@@(rows, fold))", out: "[0 1 4 5]", answer: "setdiff1d", concepts: ["ml-crossval"] } ],
      bug: [ { id: "b1", q: "It should print the mean of the fold errors, 0.30.", src: "import numpy as np\n\nscores = np.array([0.2, 0.4, 0.3])\nprint(f\"{scores.min():.2f}\")", out: "0.30", fixedText: "prints 0.30", why: "Cross-validation reports the average, not the luckiest fold.", concepts: ["ml-crossval"] } ]
    },
    flashcards: [
      ["What is overfitting?", "Learning the training rows' noise, so new data does badly."],
      ["Sign of underfitting?", "Training and validation errors are both high."],
      ["What does k-fold do?", "Trains k times, validating each part once, and averages."],
      ["How often is the test set used?", "Once, at the end."],
      ["What does ridge penalise?", "Large weights (the sum of their squares)."],
      ["When will more data not help?", "When the model underfits."]
    ],
    quiz: [
      { q: "Training error 0.01, validation error 0.60. First thing to try?", opts: ["A more complex model", "Less training data", "More data or a simpler model", "Report the training error as the result"], ans: 2, why: "That wide gap is overfitting." },
      { q: "You pick the tree depth with the best test accuracy. The test score is now…", opts: ["too high, being chosen on it", "exact", "too low", "just as trustworthy as before"], ans: 0, why: "It helped to choose, so it is no longer unseen." },
      { q: "5-fold cross-validation trains a model…", opts: ["once", "twice", "once per row", "five times"], ans: 3, why: "One for each fold left out." },
      { q: "Ridge with a very large penalty tends to…", opts: ["overfit more", "underfit", "ignore the constant term only", "need no data"], ans: 1, why: "Weights are pushed towards zero, so the curve flattens." }
    ]
  });

  K.add({ tasks: {
    "PB2.4-folds": { lesson: "PB2.4", title: "The folds", tier: "warm-up", minutes: 12, concepts: ["ml-crossval"], requires: ["py-for"],
      statement: ["The input is `n k`. Split the rows 0 to n − 1 into k folds in order, sized as evenly as possible, earlier folds taking the extra ones.", "For each fold print `fold: rest`, with the numbers separated by spaces."],
      starter: "import numpy as np\n\nn, k = map(int, input().split())\n",
      examples: [{ stdin: "5 2", out: "0 1 2: 3 4\n3 4: 0 1 2" }],
      hidden: [{ stdin: "7 3", out: "0 1 2: 3 4 5 6\n3 4: 0 1 2 5 6\n5 6: 0 1 2 3 4" }, { stdin: "4 4", out: "0: 1 2 3\n1: 0 2 3\n2: 0 1 3\n3: 0 1 2" }],
      hints: ["np.array_split(np.arange(n), k) makes the folds with the right sizes.", "np.setdiff1d(rows, fold) is everything else.", "print(*fold, end=\": \") keeps both on one line, or join the strings."],
      answer: P`
import numpy as np

n, k = map(int, input().split())
rows = np.arange(n)
for fold in np.array_split(rows, k):
    rest = np.setdiff1d(rows, fold)
    print(" ".join(map(str, fold)) + ": " + " ".join(map(str, rest)))` },
    "PB2.4-degree": { lesson: "PB2.4", title: "Choose the degree", tier: "core", minutes: 20, concepts: ["ml-overfit", "ml-crossval"], requires: ["py-for"],
      statement: ["`wave.py` is beside your program, with `x`, `y`, `fit(x, y, degree)` and `mse(w, x, y)`. The input is `k` then a list of degrees.", "Do k-fold cross-validation yourself (folds in order, as `np.array_split` makes them), over all 40 rows. Print each degree with its mean error to three decimals, then `best D` for the lowest mean (the lower degree on a tie)."],
      fs: W,
      starter: "import numpy as np\nfrom wave import x, y, fit, mse\n\nk, *degrees = map(int, input().split())\n",
      examples: [{ stdin: "5 1 3", out: "1 0.290\n3 0.147\nbest 3" }],
      hidden: [{ stdin: "5 9 5 1", out: "9 0.754\n5 0.126\n1 0.290\nbest 5" }, { stdin: "4 3 5", out: "3 0.137\n5 0.132\nbest 5" }],
      rules: [avoid(/\bkfold\b/, "Write the folds yourself.")],
      hints: ["For each degree, loop over np.array_split(np.arange(len(x)), k).", "Fit on np.setdiff1d(rows, fold), then measure with mse on the fold; average the k values.", "Keep (mean, degree) pairs and take min."],
      answer: P`
import numpy as np
from wave import x, y, fit, mse

k, *degrees = map(int, input().split())
rows = np.arange(len(x))
results = []
for degree in degrees:
    errors = []
    for fold in np.array_split(rows, k):
        rest = np.setdiff1d(rows, fold)
        errors.append(mse(fit(x[rest], y[rest], degree), x[fold], y[fold]))
    mean = sum(errors) / k
    print(f"{degree} {mean:.3f}")
    results.append((mean, degree))
print("best", min(results)[1])` },
    "PB2.4-ridge": { lesson: "PB2.4", title: "Ridge for one weight", tier: "stretch", minutes: 20, concepts: ["ml-regular"], requires: ["py-fstring"],
      statement: ["For one weight and no constant term, the ridge answer is `w = sum(x*y) / (sum(x*x) + penalty)`.", "Line 1 is the x values, line 2 the y values, line 3 the penalties. For each penalty print it as typed, then `w` to three decimals."],
      starter: "import numpy as np\n\nx = np.array(input().split(), dtype=float)\ny = np.array(input().split(), dtype=float)\n",
      examples: [{ stdin: "1 2 3\n2 4 6\n0 14", out: "0 2.000\n14 1.000" }],
      hidden: [{ stdin: "-1 1\n-5 5\n0 2 8", out: "0 5.000\n2 2.500\n8 1.000" }, { stdin: "2\n10\n0 1 100", out: "0 5.000\n1 4.000\n100 0.192" }],
      hints: ["(x * y).sum() and (x * x).sum() are the two totals.", "Read the penalties with input().split() and keep them as text for printing.", "Use float(text) in the sum."],
      answer: P`
import numpy as np

x = np.array(input().split(), dtype=float)
y = np.array(input().split(), dtype=float)
for text in input().split():
    w = (x * y).sum() / ((x * x).sum() + float(text))
    print(f"{text} {w:.3f}")` }
  } });

  K.add({ cards: {
    "pb24-folds": { lesson: "PB2.4", kind: "predict", concepts: ["ml-crossval"], vary: function (r) {
      var n = 5 + r(6), k = 2 + r(3);
      return { prompt: "What does this print?", src: "import numpy as np\n\nfolds = np.array_split(np.arange(" + n + "), " + k + ")\nprint([len(f) for f in folds])\nprint(folds[-1])", why: "The extra rows go to the first folds." }; } },
    "pb24-mean": { lesson: "PB2.4", kind: "write", concepts: ["ml-crossval"], vary: function (r) {
      var xs = [1 + r(9), 1 + r(9), 1 + r(9), 1 + r(9)];
      function f(a) { return (a.reduce(function (s, v) { return s + v; }, 0) / 10 / a.length).toFixed(3); }
      var list = xs.map(function (v) { return (v / 10).toFixed(1); });
      return { prompt: "Read the errors of the folds. Print their mean to three decimals.", starter: "",
        cases: [{ stdin: list.join(" "), out: f(xs) }, { stdin: "0.2 0.4", out: "0.300" }],
        answer: "errors = [float(v) for v in input().split()]\nprint(f\"{sum(errors) / len(errors):.3f}\")" }; } },
    "pb24-diagnose": { lesson: "PB2.4", kind: "predict", concepts: ["ml-overfit"], vary: function (r) {
      var cases = [[0.4, 0.42], [0.02, 0.5], [0.08, 0.09], [0.35, 0.4], [0.01, 0.8]], c = pick(r, cases);
      return { prompt: "What does this print?", src: "train, new = " + c[0] + ", " + c[1] + "\nif train > 0.3:\n    print(\"underfit\")\nelif new > 2 * train:\n    print(\"overfit\")\nelse:\n    print(\"good\")", why: "High on both is underfitting; a big gap is overfitting." }; } },
    "pb24-ridge": { lesson: "PB2.4", kind: "predict", concepts: ["ml-regular"], vary: function (r) {
      var a = 2 + r(4), lam = pick(r, [0, a * a, 3 * a * a]);
      return { prompt: "What does this print?", src: "x, y, penalty = " + a + ", " + 4 * a + ", " + lam + "\nprint(x * y / (x * x + penalty))", why: "The penalty is added to the bottom, shrinking the weight towards 0." }; } }
  } });
})();

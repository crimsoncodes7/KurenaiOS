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
      { ul: [ "`pandas` does the same work on whole columns. The app does not have it: run this on your own machine." ] },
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

print("leaky ", ((train - both.mean()) / both.std()).round(2))
print("honest", ((train - train.mean()) / train.std()).round(2))`),
      { ul: [ "No error appears. The only guard is the order of the steps." ] },
      page("Choosing"),
      { table: { head: ["Situation", "Reasonable choice"], rows: [["a few gaps, plenty of rows", "drop the rows (training only)"], ["many gaps, or gaps that may mean something", "fill, and add a was-missing column"], ["skewed numbers", "median rather than mean"], ["a category with few values", "one-hot"], ["a date", "parts of it, or days since a fixed date"], ["the future is what you predict", "split by time"], ["the same thing appears in many rows", "keep all its rows on one side of the split"]] } },
      page("Connections"),
      { ul: [ "**Back:** PY2.4 — reading CSV files. PB1.1 — holding back a test set; PB1.2 — standardising.", "**Maths:** median, quartiles and outliers are your statistics, used on a table.", "**Next:** PB2.2 packs the \"learn from training, apply to test\" rule into objects that cannot forget it." ] },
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
      { q: "A column of areas has one value of 7900 m² among flats. Best first step?", opts: ["Check it, then treat it as a gap if wrong", "Delete the whole column", "Replace it with the test median", "Leave it: models ignore odd values"], ans: 0, why: "Look before you change; a real but unusual value stays." },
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
})();

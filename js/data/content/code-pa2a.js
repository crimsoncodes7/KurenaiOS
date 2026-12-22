/* Kurenai OS — data/content/code-pa2a.js
   Code · the data-analysis track, PA2.1–2.4 "Exploring and showing data"
   (docs/code-plan.md, docs/python-plan.md).

   pandas and sqlite3 run in the app's Python; matplotlib does not, so its
   programs are shown with output captured from .venv-pa and drawn as figs.
   Every data set here is made up for the lesson.                          */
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
     PA2.1 Time series
     ================================================================ */
  var CUPS = "date,cups\n2026-03-02,31\n2026-03-03,31\n2026-03-04,36\n2026-03-05,34\n2026-03-06,49\n2026-03-07,73\n2026-03-08,39\n" +
    "2026-03-09,32\n2026-03-10,30\n2026-03-11,39\n2026-03-12,39\n2026-03-13,50\n2026-03-14,67\n2026-03-15,45\n" +
    "2026-03-16,34\n2026-03-17,33\n2026-03-20,59\n2026-03-21,73\n2026-03-22,41\n" +
    "2026-03-23,31\n2026-03-24,36\n2026-03-25,34\n2026-03-26,44\n2026-03-27,53\n2026-03-28,72\n2026-03-29,42\n" +
    "2026-03-30,39\n2026-03-31,36\n2026-04-01,40\n2026-04-02,46\n2026-04-03,56\n2026-04-04,78\n2026-04-05,0\n" +
    "2026-04-06,37\n2026-04-07,44\n2026-04-08,39\n2026-04-09,42\n2026-04-10,58\n2026-04-11,77\n2026-04-12,46\n";
  var F = { "cups.csv": CUPS };
  var LOAD = "import pandas as pd\n\ndf = pd.read_csv(\"cups.csv\", parse_dates=[\"date\"], index_col=\"date\")\ns = df[\"cups\"]\n";

  K.add({ concepts: {
    "da-dates": { name: "A date index", lesson: "PA2.1", about: "slicing a series by date text" },
    "da-resample": { name: "resample and rolling", lesson: "PA2.1", about: "totals by week or month, and moving averages" },
    "da-shift": { name: "Comparing with earlier", lesson: "PA2.1", about: "shift, diff, pct_change and gaps" }
  } });

  K.lesson("PA2.1", {
    notes: [
      page("The problem it solves"),
      { ul: [ "A café counts the cups it sells each day. The owner asks: which week was busiest? Is it going up?", "One day is noisy: Saturdays are always busy.", "A **time series** is values in date order. pandas has tools made for it." ] },
      page("Core idea"),
      { ul: [
        "Make the dates the **index**. A column of dates used as the index is a **DatetimeIndex**.",
        "Then you can slice by date text, total by week, and look back a number of days.",
        "`cups.csv` is made up: cups sold at a café, 2 March to 12 April 2026.",
        "The till failed on 18 and 19 March, so those days are **missing**. The café closed on 5 April, so that day is **0**."
      ] },
      run("load", "dates as the row labels", P`
import pandas as pd

df = pd.read_csv("cups.csv", parse_dates=["date"], index_col="date")
print(type(df.index).__name__)
print(df.head(3).to_string())
print(len(df), "rows")`, "", F),
      { ul: [ "`index_col` picks the column that becomes the index.", "42 days are in the range but there are only 40 rows." ] },
      page("Rules"),
      { ul: [
        "`s.loc[\"2026-03-16\":\"2026-03-21\"]` takes a range of days. **Both ends** are kept.",
        "`s.loc[\"2026-04\"]` takes a whole month: text that stops early matches everything inside it.",
        "A date that has no row gives a `KeyError`, but a range just skips it.",
        "Keep the dates in order (`sort_index()`) before slicing ranges."
      ] },
      run("slice", "a range, then one month", LOAD + "print(s.loc[\"2026-03-16\":\"2026-03-21\"].to_string())\nprint(s.loc[\"2026-04\"].head(3).to_string())", "", F),
      run("parts", "parts of each date", LOAD + "print(s.index.dayofweek[:7].tolist())\nprint(s.index.day_name()[:3].tolist())\nsat = s[s.index.dayofweek == 5]\nprint(len(sat), round(float(sat.mean()), 1))", "", F),
      { ul: [ "On an index you write `s.index.dayofweek`, with no `.dt`.", "Monday is 0, so 5 is Saturday." ] },
      page("Variations"),
      { h: "Totals by week: resample" },
      run("week", "one total for each week", LOAD + "weekly = s.resample(\"W\")\nprint(weekly.sum().to_string())\nprint(weekly.count().tolist())", "", F),
      { ul: [
        "`resample` groups rows into time buckets. You then say how to sum each bucket up.",
        "`\"W\"` is a week ending on **Sunday**, and is labelled with that Sunday.",
        "`count()` shows the week with only 5 days: its total is low because data is missing."
      ] },
      run("monday", "name each week after its Monday", LOAD + "w = s.resample(\"W-MON\", closed=\"left\", label=\"left\").sum()\nprint(w.head(3).to_string())\nprint(w.idxmax().strftime(\"%d %b\"), int(w.max()))", "", F),
      { ul: [
        "`\"W-MON\"` puts the bucket edges on Mondays.",
        "`closed=\"left\"` puts a Monday in the week that **starts** then. `label=\"left\"` names the week after it."
      ] },
      run("month", "months, compared fairly", LOAD + "m = s.resample(\"MS\").agg([\"sum\", \"count\", \"mean\"])\nprint(m.round(1).to_string())", "", F),
      { ul: [
        "`\"MS\"` is month start, `\"ME\"` month end: they differ only in the label.",
        "April has 12 days here, so its total is small. Compare the **mean a day** instead."
      ] },
      { h: "Gaps" },
      run("asfreq", "one row for every day", LOAD + "d = s.asfreq(\"D\")\nprint(d.loc[\"2026-03-17\":\"2026-03-20\"].to_string())\nprint(int(d.isna().sum()), \"days missing\")\nprint(round(float(d.mean()), 2), round(float(d.fillna(0).mean()), 2))", "", F),
      { ul: [
        "`asfreq(\"D\")` adds the missing days with `NaN` in them.",
        "`NaN` means **not known**. 0 means **none sold**.",
        "Filling the gaps with 0 drags the mean down. Only do it if you know nothing was sold."
      ] },
      { h: "Smoothing: rolling" },
      run("rolling", "the mean of the last 7 days", LOAD + "d = s.asfreq(\"D\")\nfull = d.rolling(7).mean()\nsome = d.rolling(7, min_periods=5).mean()\nprint(full.loc[\"2026-03-16\":\"2026-03-19\"].round(1).to_string())\nprint(some.loc[\"2026-03-16\":\"2026-03-19\"].round(1).to_string())", "", F),
      { ul: [
        "A **rolling** window is the last few rows. Here each answer is the mean of 7 days, ending that day.",
        "Every window of 7 holds one of each weekday, so the Saturday jump disappears.",
        "By default a window with any gap gives `NaN`. `min_periods=5` accepts 5 values."
      ] },
      { h: "The same day last week" },
      run("shift", "move the values 7 rows down", LOAD + "d = s.asfreq(\"D\")\nout = pd.DataFrame({\"cups\": d, \"before\": d.shift(7)})\nout[\"change\"] = out[\"cups\"] - out[\"before\"]\nprint(out.loc[\"2026-03-23\":\"2026-03-27\"].to_string())", "", F),
      { ul: [
        "`shift(7)` moves every value 7 rows later, keeping the dates.",
        "After `asfreq(\"D\")`, 7 rows is 7 days.",
        "Comparing Saturday with Saturday is fairer than with Friday."
      ] },
      run("diff", "change since the day before", LOAD + "d = s.asfreq(\"D\")\nprint(d.diff().loc[\"2026-03-20\":\"2026-03-22\"].to_string())\nprint(d.pct_change().loc[\"2026-03-20\":\"2026-03-22\"].round(2).to_string())", "", F),
      { ul: [
        "`diff()` is each value minus the one before.",
        "`pct_change()` is that change as a fraction of the one before: 0.24 means up 24 per cent.",
        "`pct_change(7)` compares with 7 rows back."
      ] },
      page("Under the hood"),
      { ul: [ "`resample` is a `groupby` whose groups are stretches of time.", "Unlike `groupby`, it keeps empty buckets." ] },
      run("sameas", "the same totals by grouping", LOAD + "print(s.groupby(s.index.to_period(\"M\")).sum().to_string())\nprint(s.resample(\"D\").sum().loc[\"2026-03-17\":\"2026-03-20\"].to_string())\nw = s.resample(\"W\").sum(min_count=7)\nprint(w.head(3).to_string())", "", F),
      { ul: [
        "The sum of an empty bucket is **0**, so the missing days look like closed days.",
        "`min_count=7` asks for 7 values, and gives `NaN` if there are fewer."
      ] },
      page("Pitfalls"),
      { h: "A date left open — SyntaxError" },
      run("pit-quote", "the second date never closes", LOAD + "print(s.loc[\"2026-03-01\":\"2026-03-07])", "", F),
      { h: "\"M\" for month — ValueError" },
      run("pit-m", "pandas 3 wants \"ME\" or \"MS\"", LOAD + "print(s.resample(\"M\").sum())", "", F),
      { h: "A missing day — KeyError" },
      run("pit-day", "one date, no row", LOAD + "print(s.loc[\"2026-03-18\"])", "", F),
      { h: "Dates still text — TypeError" },
      run("pit-text", "no parse_dates", P`
import pandas as pd

s = pd.read_csv("cups.csv", index_col="date")["cups"]
print(s.resample("W").sum())`, "", F),
      { h: "shift counts rows, not days" },
      run("pit-rows", "with rows missing, 7 back is not a week", LOAD + "d = s.asfreq(\"D\")\nprint(s.shift(7).loc[\"2026-03-23\"])\nprint(d.shift(7).loc[\"2026-03-23\"])", "", F),
      { ul: [ "The first answer is the value from 14 March, not 16 March. Call `asfreq(\"D\")` first." ] },
      { h: "Dividing by a closed day" },
      run("pit-zero", "a change from 0", LOAD + "print(s.pct_change(7).loc[\"2026-04-12\"])", "", F),
      { ul: [ "5 April sold 0, so the change to 12 April is `inf` (infinity). Check for zero first." ] },
      page("Choosing"),
      { table: { head: ["Question", "Use"], rows: [["total per week or month", "`resample(...).sum()`"], ["typical day, unequal months", "`resample(...).mean()`"], ["the trend under the noise", "`rolling(7).mean()`"], ["against last week", "`shift(7)` on daily rows"], ["against the day before", "`diff()` or `pct_change()`"]] } },
      page("Connections"),
      { ul: [ "**Back:** PA1.4 dates and `.dt`; PA1.6 `groupby`; PA1.8 weeks with no sessions.", "**Next:** PA2.2 asks a database the same kind of question.", "**Later:** PA2.4 draws the daily values and the rolling mean." ] },
      page("Good practice"),
      { ul: [ "Count the days before you total them.", "Say what a gap is: not recorded, or nothing happened.", "Compare like with like: the same weekday, or a mean a day." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Weekly totals* and *Against last week*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["dates as the index", "`index_col=\"date\", parse_dates=[\"date\"]`"], ["a range", "`s.loc[\"2026-03-02\":\"2026-03-08\"]`"], ["weeks from Monday", "`s.resample(\"W-MON\", closed=\"left\", label=\"left\")`"], ["months", "`s.resample(\"MS\")`"], ["every day", "`s.asfreq(\"D\")`"], ["moving mean", "`s.rolling(7).mean()`"], ["a week earlier", "`s.shift(7)`"], ["change", "`s.diff()`, `s.pct_change()`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import pandas as pd
s = pd.Series([4, 6, 9], index=pd.to_datetime(["2026-03-31", "2026-04-01", "2026-04-02"]))
print(s.loc["2026-04"].tolist())
print(int(s.loc["2026-03-31":"2026-04-01"].sum()))`, why: "The month text matches both April days, and a range keeps both ends.", concepts: ["da-dates"] },
        { id: "p2", src: P`
import pandas as pd
s = pd.Series([1, 2, 3], index=pd.to_datetime(["2026-03-02", "2026-03-08", "2026-03-09"]))
print(s.resample("W").sum().tolist())`, why: "8 March is a Sunday, so it ends the first week; the 9th starts the next.", concepts: ["da-resample"] },
        { id: "p3", src: P`
import pandas as pd
s = pd.Series([10, 15, 12])
print(s.diff().tolist())
print(s.pct_change().round(2).tolist())`, why: "The first has nothing before it. 15 is 50 per cent up on 10; 12 is 20 per cent down on 15.", concepts: ["da-shift"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap to total by calendar month.", src: "import pandas as pd\n\ns = pd.Series([2, 5], index=pd.to_datetime([\"2026-03-09\", \"2026-04-02\"]))\nprint(s.resample(\"@@\").sum().tolist())", out: "[2, 5]", answer: "MS", concepts: ["da-resample"] } ],
      bug: [ { id: "b1", q: "It should print the value one week before 9 March: 8.", src: "import pandas as pd\n\ns = pd.Series([8, 9, 10], index=pd.to_datetime([\"2026-03-02\", \"2026-03-03\", \"2026-03-09\"]))\nprint(int(s.shift(1).loc[\"2026-03-09\"]))", out: "8", fixedText: "prints 8", why: "shift counts rows; make the days regular with asfreq(\"D\"), then shift(7).", concepts: ["da-shift"] } ]
    },
    flashcards: [
      ["How do you take all of April from a date index?", "`s.loc[\"2026-04\"]`"],
      ["What day does `\"W\"` end on?", "Sunday, and the label is that Sunday."],
      ["Which frequency is month start?", "`\"MS\"`. `resample` no longer takes `\"M\"`."],
      ["What does `asfreq(\"D\")` do with missing days?", "Adds them with `NaN`."],
      ["Why a rolling window of 7 days?", "Each window holds one of each weekday."],
      ["What does `shift(7)` count?", "Rows, so make the rows daily first."],
      ["Gap or zero?", "A gap is unknown; zero means none."]
    ],
    quiz: [
      { q: "`s.resample(\"W\").sum()` for a week with no rows gives…", opts: ["0", "NaN", "an error", "no row at all"], ans: 0, why: "The sum of nothing is 0." },
      { q: "`s.rolling(3).mean()` on the first two rows gives…", opts: ["the mean of what there is", "0 and 0", "NaN, as the window is not full", "an error message"], ans: 2, why: "By default the window must be full." },
      { q: "`pct_change()` of 20 after 25 is…", opts: ["-5", "-0.2", "0.8", "-0.25"], ans: 1, why: "(20 - 25) / 25." },
      { q: "A till failed for a day. In a daily series that day should be…", opts: ["0, so totals work", "the mean of all days", "removed from the file", "NaN, meaning not known"], ans: 3, why: "A zero claims nothing was sold." }
    ]
  });

  K.add({ tasks: {
    "PA2.1-weeks": { lesson: "PA2.1", title: "Weekly totals", tier: "warm-up", minutes: 12, concepts: ["da-resample", "da-dates"], requires: ["pd-readcsv"],
      statement: ["`cups.csv` is beside your program, with `date` and `cups`.", "Total the cups for each week running Monday to Sunday, named after its Monday. Print the totals with `to_string()` (which ends with a `Freq` line), then the Monday of the busiest week as `2026-03-23`."],
      fs: F,
      starter: "import pandas as pd\n",
      examples: [{ stdin: "", out: "date\n2026-03-02    293\n2026-03-09    302\n2026-03-16    240\n2026-03-23    312\n2026-03-30    295\n2026-04-06    343\nFreq: W-MON\n2026-04-06" }],
      hidden: [
        { stdin: "", fs: { "cups.csv": "date,cups\n2026-03-02,5\n2026-03-08,6\n2026-03-23,3\n" }, out: "date\n2026-03-02    11\n2026-03-09     0\n2026-03-16     0\n2026-03-23     3\nFreq: W-MON\n2026-03-02" },
        { stdin: "", fs: { "cups.csv": "date,cups\n2026-01-11,9\n2026-01-12,4\n2026-01-18,7\n" }, out: "date\n2026-01-05     9\n2026-01-12    11\nFreq: W-MON\n2026-01-12" }
      ],
      rules: [uses(/resample/, "Use resample.")],
      hints: ["Load with parse_dates=[\"date\"] and index_col=\"date\".", "resample(\"W-MON\", closed=\"left\", label=\"left\") names weeks after Mondays.", "idxmax() gives the date; strftime(\"%Y-%m-%d\") writes it."],
      answer: P`
import pandas as pd

s = pd.read_csv("cups.csv", parse_dates=["date"], index_col="date")["cups"]
weekly = s.resample("W-MON", closed="left", label="left").sum()
print(weekly.to_string())
print(weekly.idxmax().strftime("%Y-%m-%d"))` },
    "PA2.1-lastweek": { lesson: "PA2.1", title: "Against last week", tier: "core", minutes: 18, concepts: ["da-shift", "da-dates"], requires: ["pd-readcsv", "py-input"],
      statement: ["`cups.csv` is beside your program. Read a date such as `2026-03-23`, which is inside the file's range.", "Compare that day with the day 7 days before. Print the change as a percentage with a sign and one decimal place, such as `+12.5%`.", "Print `no comparison` if either day is missing, if the earlier day is before the data starts, or if it sold 0."],
      fs: F,
      starter: "import pandas as pd\n\nday = input()\n",
      examples: [{ stdin: "2026-03-23", out: "-8.8%" }],
      hidden: [
        { stdin: "2026-03-26", out: "no comparison" },
        { stdin: "2026-04-12", out: "no comparison" },
        { stdin: "2026-03-18", out: "no comparison" },
        { stdin: "2026-03-03", out: "no comparison" },
        { stdin: "2026-04-10", out: "+3.6%" },
        { stdin: "2026-03-28", out: "-1.4%" }
      ],
      rules: [avoid(/^\s*for\b|iterrows/m, "No loop is needed.")],
      hints: ["s.asfreq(\"D\") gives a row for every day, so 7 rows is a week.", "now = d.loc[day] and before = d.shift(7).loc[day]. Test with pd.isna.", "f\"{now / before - 1:+.1%}\" formats the change."],
      answer: P`
import pandas as pd

day = input()
s = pd.read_csv("cups.csv", parse_dates=["date"], index_col="date")["cups"]
d = s.asfreq("D")
now = d.loc[day]
before = d.shift(7).loc[day]
if pd.isna(now) or pd.isna(before) or before == 0:
    print("no comparison")
else:
    print(f"{now / before - 1:+.1%}")` }
  } });

  function days(n) { var o = []; for (var i = 0; i < n; i++) o.push("2026-03-" + (i + 2 < 10 ? "0" : "") + (i + 2)); return o; }
  function series(ds, xs) { return "import pandas as pd\n\ns = pd.Series([" + xs.join(", ") + "],\n              index=pd.to_datetime([" + ds.map(function (d) { return "\"" + d + "\""; }).join(", ") + "]))\n"; }

  K.add({ cards: {
    "pa21-slice": { lesson: "PA2.1", kind: "predict", concepts: ["da-dates"], vary: function (r) {
      var ds = days(6), xs = some(r, 6, 1, 30), a = r(2), b = a + 2 + r(3);
      ds.splice(a + 1, 1); xs.splice(a + 1, 1);
      var all = days(6);
      return { prompt: "What does this print?", src: series(ds, xs) + "print(s.loc[\"" + all[a] + "\":\"" + all[b] + "\"].tolist())", why: "Both ends are kept, and the day with no row is skipped." }; } },
    "pa21-week": { lesson: "PA2.1", kind: "write", concepts: ["da-resample"], vary: function (r) {
      var ds = days(14), pos = [r(3), 3 + r(4), 7 + r(3), 10 + r(4)], xs = some(r, 4, 1, 20);
      var head = series(pos.map(function (p) { return ds[p]; }), xs);
      return { prompt: "Print the list of totals for each week ending on Sunday.", starter: head,
        cases: [{ stdin: "", out: "[" + (xs[0] + xs[1]) + ", " + (xs[2] + xs[3]) + "]" }], rules: [uses(/resample/, "Use resample.")],
        answer: head + "print(s.resample(\"W\").sum().tolist())" }; } },
    "pa21-change": { lesson: "PA2.1", kind: "write", concepts: ["da-shift"], vary: function (r) {
      var xs = some(r, 4, 10, 40), k = pick(r, [1, 2]);
      var head = "import pandas as pd\n\ns = pd.Series([" + xs.join(", ") + "])\n";
      var want = xs.map(function (x, i) { return i < k ? "nan" : String(x - xs[i - k]) + ".0"; });
      return { prompt: "Print the list of changes from the value " + k + " place" + (k > 1 ? "s" : "") + " before, as `diff` gives them.", starter: head,
        cases: [{ stdin: "", out: "[" + want.join(", ") + "]" }], rules: [uses(/diff|shift/, "Use diff or shift.")],
        answer: head + "print(s.diff(" + k + ").tolist())" }; } }
  } });

  /* ================================================================
     PA2.2 SQL and pandas together
     ================================================================ */
  var CAFE = P`
import sqlite3

DRINKS = [(1, "tea", 1.8), (2, "coffee", 2.4),
          (3, "cocoa", 2.6), (4, "juice", 2.0)]
SALES = [("2026-03-02", 1, 12), ("2026-03-02", 2, 30), ("2026-03-02", 3, 6),
         ("2026-03-03", 1, 10), ("2026-03-03", 2, 27), ("2026-03-03", 3, 4),
         ("2026-03-04", 1, 15), ("2026-03-04", 2, 35), ("2026-03-04", 3, 9),
         ("2026-03-05", 1, 9), ("2026-03-05", 2, 31)]

def connect():
    con = sqlite3.connect(":memory:")
    con.execute("CREATE TABLE drink (id INTEGER PRIMARY KEY, name TEXT, price REAL)")
    con.execute("CREATE TABLE sale (day TEXT, drink_id INTEGER, cups INTEGER)")
    con.executemany("INSERT INTO drink VALUES (?, ?, ?)", DRINKS)
    con.executemany("INSERT INTO sale VALUES (?, ?, ?)", SALES)
    con.commit()
    return con
` + "\n";
  var DB = { "cafe.py": CAFE };
  var HEAD = "import pandas as pd\nfrom cafe import connect\n\ncon = connect()\n";
  var JOIN = "SELECT d.name, SUM(s.cups) AS cups\nFROM sale AS s JOIN drink AS d ON d.id = s.drink_id\nGROUP BY d.name\nORDER BY cups DESC";

  K.add({ concepts: {
    "da-readsql": { name: "Queries into DataFrames", lesson: "PA2.2", about: "read_sql_query with parameters" },
    "da-tosql": { name: "DataFrames into tables", lesson: "PA2.2", about: "to_sql and what it stores" },
    "da-sqlpandas": { name: "SQL or pandas?", lesson: "PA2.2", about: "which tool does which part" }
  } });

  K.lesson("PA2.2", {
    notes: [
      page("The problem it solves"),
      { ul: [ "Real data often lives in a **database**, not a CSV file.", "You know SQL, and you now know pandas.", "This lesson joins them, and helps you choose which does the work." ] },
      page("Core idea"),
      { ul: [
        "Python's `sqlite3` module runs **SQLite**, a database kept in one file, or in memory.",
        "`pd.read_sql_query` runs a query and returns a DataFrame.",
        "`df.to_sql` writes a DataFrame into a table."
      ] },
      run("first", "a database made and queried", P`
import sqlite3
import pandas as pd

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE pet (name TEXT, legs INTEGER)")
con.executemany("INSERT INTO pet VALUES (?, ?)",
                [("cat", 4), ("hen", 2), ("ant", 6)])
df = pd.read_sql_query("SELECT * FROM pet ORDER BY legs", con)
print(df.to_string(index=False))
print(df["legs"].dtype)
con.close()`),
      { ul: [
        "`\":memory:\"` makes a database that vanishes when it closes. Good for practice.",
        "`con` is the **connection**: your link to the database.",
        "`executemany` runs one statement for each tuple in a list."
      ] },
      { h: "The café database" },
      { ul: [ "The rest uses `cafe.py`, a small made-up module beside each program.", "`connect()` builds two tables: `drink(id, name, price)` and `sale(day, drink_id, cups)`. Juice has no sales." ] },
      run("look", "what is in there", HEAD + "tables = pd.read_sql_query(\n    \"SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name\", con)\nprint(tables[\"name\"].tolist())\nsale = pd.read_sql_query(\"SELECT * FROM sale\", con)\nprint(sale.head(3).to_string(index=False))\nprint(len(sale), \"rows\")", "", DB),
      { ul: [ "`sqlite_master` is SQLite's own list of tables." ] },
      page("Rules"),
      { ul: [
        "Never join a value into the SQL text. Put a **placeholder** in the query and pass the value separately.",
        "`?` placeholders take a tuple in order: `params=(2, 30)`.",
        "`:name` placeholders take a dictionary: `params={\"day\": \"2026-03-03\"}`.",
        "A placeholder stands for a **value**, never a table or column name.",
        "A tuple of one needs its comma: `(\"tea\",)`."
      ] },
      run("params", "values passed beside the query", HEAD + "sql = \"SELECT day, cups FROM sale WHERE drink_id = ? AND cups >= ?\"\nprint(pd.read_sql_query(sql, con, params=(2, 30)).to_string(index=False))\nsql = \"SELECT drink_id, cups FROM sale WHERE day = :day\"\nprint(pd.read_sql_query(sql, con, params={\"day\": \"2026-03-03\"}).to_string(index=False))", "", DB),
      page("Variations"),
      { h: "The same question, twice" },
      run("sqlway", "in SQL: join, group, sort", HEAD + "sql = \"\"\"\n" + JOIN + "\n\"\"\"\nprint(pd.read_sql_query(sql, con).to_string(index=False))", "", DB),
      run("pandasway", "in pandas: merge, groupby, sort", HEAD + "sale = pd.read_sql_query(\"SELECT * FROM sale\", con)\ndrink = pd.read_sql_query(\"SELECT * FROM drink\", con)\nboth = sale.merge(drink, left_on=\"drink_id\", right_on=\"id\")\nprint(both.groupby(\"name\")[\"cups\"].sum().sort_values(ascending=False).to_string())", "", DB),
      { ul: [
        "`JOIN ... ON` matches `merge`. `GROUP BY` with `SUM` matches `groupby(...).sum()`.",
        "Both say coffee 123, tea 46, cocoa 19."
      ] },
      run("unsold", "a drink with no sales, both ways", HEAD + "sql = \"\"\"\nSELECT d.name FROM drink AS d LEFT JOIN sale AS s ON s.drink_id = d.id\nWHERE s.cups IS NULL\n\"\"\"\nprint(pd.read_sql_query(sql, con)[\"name\"].tolist())\nsale = pd.read_sql_query(\"SELECT * FROM sale\", con)\ndrink = pd.read_sql_query(\"SELECT * FROM drink\", con)\nj = drink.merge(sale, left_on=\"id\", right_on=\"drink_id\", how=\"left\")\nprint(j.loc[j[\"cups\"].isna(), \"name\"].tolist())", "", DB),
      { ul: [ "SQL's `NULL` arrives as a missing value in pandas, which `isna()` finds." ] },
      { h: "Each tool for its part" },
      run("mix", "SQL sums by day, pandas smooths", HEAD + "sql = \"SELECT day, SUM(cups) AS cups FROM sale GROUP BY day ORDER BY day\"\nday = pd.read_sql_query(sql, con, parse_dates=[\"day\"], index_col=\"day\")\nprint(day.rolling(2).mean().to_string())", "", DB),
      { ul: [ "`parse_dates` and `index_col` work as in `read_csv`." ] },
      { h: "Writing a table" },
      run("tosql", "from a DataFrame to a table", HEAD + "marks = pd.DataFrame({\"name\": [\"Ada\", \"Kai\"], \"score\": [91.0, None]})\nmarks.to_sql(\"mark\", con, index=False)\nprint(con.execute(\"SELECT * FROM mark\").fetchall())", "", DB),
      { ul: [ "The missing score was stored as `NULL`, which Python shows as `None`.", "`index=False` keeps the row numbers out." ] },
      run("exists", "when the table is already there", HEAD + "new = pd.DataFrame({\"n\": [1, 2]})\nnew.to_sql(\"t\", con, index=False)\nnew.to_sql(\"t\", con, index=False, if_exists=\"append\")\nprint(con.execute(\"SELECT COUNT(*) FROM t\").fetchone()[0])\nnew.to_sql(\"t\", con, index=False, if_exists=\"replace\")\nprint(con.execute(\"SELECT COUNT(*) FROM t\").fetchone()[0])", "", DB),
      { ul: [ "`if_exists` is `\"fail\"` by default. `\"append\"` adds rows; `\"replace\"` drops the old table first." ] },
      { h: "A database in a file" },
      run("file", "save, close, open again", P`
import sqlite3
import pandas as pd

con = sqlite3.connect("shop.db")
pd.DataFrame({"item": ["pen"], "stock": [40]}).to_sql(
    "item", con, index=False, if_exists="replace")
con.commit()
con.close()

con = sqlite3.connect("shop.db")
print(pd.read_sql_query("SELECT * FROM item", con).to_string(index=False))
con.close()`),
      { ul: [ "`commit()` makes your changes permanent. Closing without it can lose them." ] },
      page("Under the hood"),
      { ul: [ "`read_sql_query` asks SQLite for the rows, then builds columns and guesses their types.", "SQLite has no date type, so dates go in as text and come out as text." ] },
      run("made", "what to_sql created", HEAD + "d = pd.DataFrame({\"day\": pd.to_datetime([\"2026-03-02\"]), \"n\": [3]})\nd.to_sql(\"visit\", con, index=False)\nprint(con.execute(\"SELECT day, n FROM visit\").fetchall())\nback = pd.read_sql_query(\"SELECT * FROM visit\", con)\nprint(back.dtypes.astype(str).to_dict())\nback = pd.read_sql_query(\"SELECT * FROM visit\", con, parse_dates=[\"day\"])\nprint(back[\"day\"].dt.day_name().tolist())", "", DB),
      page("Pitfalls"),
      { h: "A query left open — SyntaxError" },
      run("pit-quote", "the text never ends", HEAD + "df = pd.read_sql_query(\"SELECT * FROM sale, con)", "", DB),
      { h: "Joining text into SQL: injection" },
      run("pit-inject", "do not do this: the input rewrites the query", HEAD + "name = \"x' OR '1'='1\"\nbad = \"SELECT * FROM drink WHERE name = '\" + name + \"'\"\nprint(len(pd.read_sql_query(bad, con)))\nsafe = \"SELECT * FROM drink WHERE name = ?\"\nprint(len(pd.read_sql_query(safe, con, params=(name,))))", "", DB),
      { ul: [ "The joined text asked for every row. The placeholder treated the whole input as one name. This attack is **SQL injection**." ] },
      { h: "A tuple with no comma — DatabaseError" },
      run("pit-tuple", "(\"tea\") is just a string", HEAD + "sql = \"SELECT * FROM drink WHERE name = ?\"\nprint(pd.read_sql_query(sql, con, params=(\"tea\")))", "", DB),
      { h: "A table name that is not there — DatabaseError" },
      run("pit-table", "sale, not sales", HEAD + "print(pd.read_sql_query(\"SELECT * FROM sales\", con))", "", DB),
      { h: "A table that already exists — ValueError" },
      run("pit-exists", "say what you want to happen", HEAD + "drink = pd.read_sql_query(\"SELECT * FROM drink\", con)\ndrink.to_sql(\"drink\", con, index=False)", "", DB),
      { h: "An extra index column" },
      run("pit-index", "to_sql writes the index unless told not to", HEAD + "pd.DataFrame({\"n\": [5]}).to_sql(\"t\", con)\nprint(pd.read_sql_query(\"SELECT * FROM t\", con).columns.tolist())", "", DB),
      page("Choosing"),
      { table: { head: ["The job", "Better in", "Why"], rows: [["pick rows and columns from a big table", "SQL", "only what you need reaches Python"], ["join and total", "SQL", "the database is built for it"], ["rolling means, reshaping, charts", "pandas", "short to write and easy to check"], ["data already in a DataFrame", "pandas", "no round trip"], ["data that must be kept and shared", "SQL", "it stays in the database"]] } },
      { ul: [ "A good habit: filter and total in SQL, then shape and draw in pandas." ] },
      page("Connections"),
      { ul: [ "**Back:** T1A SQL, A-level Computer Science databases and SQL injection, PA1.6 `groupby`, PA1.7 `merge`.", "**Next:** PA2.3 chooses a chart for the answer.", "**Later:** PA2.6 explores a table you have never seen." ] },
      page("Good practice"),
      { ul: [ "Always use placeholders, even for your own values.", "Name the columns you need instead of `SELECT *` when a table is wide.", "Add `ORDER BY` when the order matters: a database promises none without it.", "Close the connection when you finish." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Sales for one drink* and *Save and summarise*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["connect", "`sqlite3.connect(\"a.db\")` or `\":memory:\"`"], ["query to a DataFrame", "`pd.read_sql_query(sql, con)`"], ["with values", "`params=(a, b)` with `?`"], ["with names", "`params={\"x\": 1}` with `:x`"], ["dates", "`parse_dates=[\"day\"]`"], ["DataFrame to table", "`df.to_sql(\"t\", con, index=False)`"], ["table exists", "`if_exists=\"append\"` or `\"replace\"`"], ["save and finish", "`con.commit()`, `con.close()`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", fs: DB, src: HEAD + "sql = \"SELECT day, cups FROM sale WHERE drink_id = ? AND cups > ?\"\nprint(pd.read_sql_query(sql, con, params=(1, 10))[\"cups\"].tolist())", why: "Tea is drink 1; only sales over 10 cups are kept, 12 and 15.", concepts: ["da-readsql"] },
        { id: "p2", fs: DB, src: HEAD + "pd.DataFrame({\"a\": [1, 2]}).to_sql(\"t\", con)\nprint(con.execute(\"SELECT * FROM t\").fetchall())", why: "Without index=False the row numbers 0 and 1 are saved too.", concepts: ["da-tosql"] },
        { id: "p3", fs: DB, src: HEAD + "sql = \"SELECT COUNT(*) AS n, COUNT(s.cups) AS sold FROM drink AS d LEFT JOIN sale AS s ON s.drink_id = d.id\"\nprint(pd.read_sql_query(sql, con).to_string(index=False))", why: "11 sales rows and one juice row make 12; juice has no cups to count.", concepts: ["da-sqlpandas"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so the value is passed safely.", src: HEAD + "sql = \"SELECT name FROM drink WHERE price > @@\"\nprint(pd.read_sql_query(sql, con, params=(2.0,))[\"name\"].tolist())", out: "['coffee', 'cocoa']", answer: "?", fs: DB, concepts: ["da-readsql"] } ],
      bug: [ { id: "b1", q: "Saving the same two rows twice should leave 2 rows.", src: HEAD + "new = pd.DataFrame({\"n\": [1, 2]})\nfor time in range(2):\n    new.to_sql(\"t\", con, index=False, if_exists=\"append\")\nprint(con.execute(\"SELECT COUNT(*) FROM t\").fetchone()[0])", out: "2", fs: DB, fixedText: "prints 2", why: "append adds the rows each time; replace starts the table again.", concepts: ["da-tosql"] } ]
    },
    flashcards: [
      ["Run a query into a DataFrame?", "`pd.read_sql_query(sql, con)`"],
      ["Pass values into a query?", "Placeholders and `params=`, never joined text."],
      ["A tuple with one value?", "`(x,)` with a trailing comma."],
      ["Keep the row numbers out of a table?", "`to_sql(..., index=False)`"],
      ["What is stored for a missing value?", "`NULL`"],
      ["What type does a saved date come back as?", "Text, unless you use `parse_dates`."],
      ["Where to filter and total a big table?", "In SQL, before it reaches pandas."]
    ],
    quiz: [
      { q: "Which is safe for a name typed by a user?", opts: ["`\"... WHERE name = '\" + name + \"'\"`", "`f\"... WHERE name = '{name}'\"`", "`params=(name,)` with `?`", "`\"... WHERE name = %s\" % name`"], ans: 2, why: "Only a placeholder keeps the value apart from the SQL." },
      { q: "`to_sql` on a table that exists, with no `if_exists`…", opts: ["raises ValueError", "adds the rows", "replaces the table", "does nothing"], ans: 0, why: "The default is fail." },
      { q: "Which job fits pandas best?", opts: ["keeping records for years", "choosing 10 rows from millions", "sharing data between programs", "a 7-day rolling mean"], ans: 3, why: "The others are what a database is for." },
      { q: "A placeholder can stand for…", opts: ["the name of a table after FROM", "a value in a condition", "a column name", "the word SELECT"], ans: 1, why: "Placeholders are values only." }
    ]
  });

  K.add({ tasks: {
    "PA2.2-drink": { lesson: "PA2.2", title: "Sales for one drink", tier: "warm-up", minutes: 12, concepts: ["da-readsql"], requires: ["py-input", "sql-select"],
      statement: ["`cafe.py` is beside your program, as in the lesson.", "Read a drink's name. Print its sales as a table of `day` and `cups`, oldest first, with `to_string(index=False)`.", "If there are no sales for that name, print `no sales`."],
      fs: DB,
      starter: "import pandas as pd\nfrom cafe import connect\n\ncon = connect()\nname = input()\n",
      examples: [{ stdin: "cocoa", out: "       day  cups\n2026-03-02     6\n2026-03-03     4\n2026-03-04     9" }],
      hidden: [{ stdin: "juice", out: "no sales" }, { stdin: "x' OR '1'='1", out: "no sales" }, { stdin: "tea", out: "       day  cups\n2026-03-02    12\n2026-03-03    10\n2026-03-04    15\n2026-03-05     9" }],
      rules: [uses(/params\s*=/, "Pass the name with params=.")],
      hints: ["Join sale to drink, so you can filter on drink.name.", "WHERE d.name = ? and params=(name,). Add ORDER BY s.day.", "An empty result has len(df) == 0."],
      answer: P`
import pandas as pd
from cafe import connect

con = connect()
name = input()
sql = """
SELECT s.day, s.cups FROM sale AS s JOIN drink AS d ON d.id = s.drink_id
WHERE d.name = ? ORDER BY s.day
"""
df = pd.read_sql_query(sql, con, params=(name,))
if len(df) == 0:
    print("no sales")
else:
    print(df.to_string(index=False))` },
    "PA2.2-save": { lesson: "PA2.2", title: "Save and summarise", tier: "core", minutes: 20, concepts: ["da-tosql", "da-sqlpandas"], requires: ["py-input", "pd-readcsv", "sql-group"],
      statement: ["`marks.csv` is beside your program, with `name`, `form` and `mark`. Some marks are missing.", "Read a pass mark. Save the whole table into a table `mark` in a database in memory.", "Then, with **one SQL query**, print each form's number of passes (mark at or above the pass mark) and their mean to one decimal place, as columns `form`, `n` and `mean`, forms A to Z. Use `to_string(index=False)`. Forms with no passes do not appear."],
      fs: { "marks.csv": "name,form,mark\nAda,A,91\nKai,B,48\nLin,A,\nMo,B,67\nZed,A,35\nBo,C,40\n" },
      starter: "import sqlite3\nimport pandas as pd\n\npass_mark = int(input())\ndf = pd.read_csv(\"marks.csv\")\n",
      examples: [{ stdin: "40", out: "form  n  mean\n   A  1  91.0\n   B  2  57.5\n   C  1  40.0" }],
      hidden: [{ stdin: "50", out: "form  n  mean\n   A  1  91.0\n   B  1  67.0" }, { stdin: "41", fs: { "marks.csv": "name,form,mark\nP,B,70\nQ,B,75\nR,A,40\nS,A,\n" }, out: "form  n  mean\n   B  2  72.5" }],
      rules: [uses(/to_sql/, "Save the table with to_sql."), uses(/GROUP\s+BY/i, "Group in SQL."), uses(/params\s*=/, "Pass the pass mark with params=.")],
      hints: ["df.to_sql(\"mark\", con, index=False) after connect(\":memory:\").", "SELECT form, COUNT(*) AS n, ROUND(AVG(mark), 1) AS mean ... WHERE mark >= ? GROUP BY form ORDER BY form", "A NULL mark fails mark >= ?, so missing marks drop out on their own."],
      answer: P`
import sqlite3
import pandas as pd

pass_mark = int(input())
df = pd.read_csv("marks.csv")
con = sqlite3.connect(":memory:")
df.to_sql("mark", con, index=False)
sql = """
SELECT form, COUNT(*) AS n, ROUND(AVG(mark), 1) AS mean FROM mark
WHERE mark >= ? GROUP BY form ORDER BY form
"""
print(pd.read_sql_query(sql, con, params=(pass_mark,)).to_string(index=False))` }
  } });

  K.add({ cards: {
    "pa22-param": { lesson: "PA2.2", kind: "write", concepts: ["da-readsql"], vary: function (r) {
      var xs = some(r, 5, 1, 30), cut = 5 + r(20);
      var head = "import sqlite3\nimport pandas as pd\n\ncon = sqlite3.connect(\":memory:\")\ncon.execute(\"CREATE TABLE t (n INTEGER)\")\ncon.executemany(\"INSERT INTO t VALUES (?)\", [(x,) for x in [" + xs.join(", ") + "]])\ncut = " + cut + "\n";
      var want = xs.filter(function (x) { return x > cut; }).sort(function (a, b) { return a - b; });
      return { prompt: "Print the list of values of `n` above `cut`, smallest first, using a placeholder.", starter: head,
        cases: [{ stdin: "", out: "[" + want.join(", ") + "]" }], rules: [uses(/params\s*=|execute\([^)]*,\s*\(cut/, "Pass cut as a parameter.")],
        answer: head + "df = pd.read_sql_query(\"SELECT n FROM t WHERE n > ? ORDER BY n\", con, params=(cut,))\nprint(df[\"n\"].tolist())" }; } },
    "pa22-save": { lesson: "PA2.2", kind: "predict", concepts: ["da-tosql"], vary: function (r) {
      var a = some(r, 2, 1, 40), withIndex = r(2);
      return { prompt: "What does this print?", src: "import sqlite3\nimport pandas as pd\n\ncon = sqlite3.connect(\":memory:\")\npd.DataFrame({\"n\": [" + a.join(", ") + "]}).to_sql(\"t\", con" + (withIndex ? "" : ", index=False") + ")\nprint(con.execute(\"SELECT * FROM t\").fetchall())", why: withIndex ? "The row numbers are saved as a column too." : "index=False keeps only n." }; } },
    "pa22-which": { lesson: "PA2.2", kind: "write", concepts: ["da-sqlpandas"], vary: function (r) {
      var names = pick(r, [["pen", "pad"], ["tea", "cake"], ["cat", "dog"]]), xs = some(r, 4, 1, 20);
      var head = "import pandas as pd\n\ndf = pd.DataFrame({\"item\": [\"" + names[0] + "\", \"" + names[1] + "\", \"" + names[0] + "\", \"" + names[1] + "\"],\n                   \"n\": [" + xs.join(", ") + "]})\n";
      var t0 = xs[0] + xs[2], t1 = xs[1] + xs[3], order = names[0] < names[1] ? [[names[0], t0], [names[1], t1]] : [[names[1], t1], [names[0], t0]];
      return { prompt: "`df` is already in memory. Print the totals of `n` for each item as a dictionary. No database is needed.", starter: head,
        cases: [{ stdin: "", out: "{'" + order[0][0] + "': " + order[0][1] + ", '" + order[1][0] + "': " + order[1][1] + "}" }], rules: [uses(/groupby/, "Use groupby.")],
        answer: head + "print(df.groupby(\"item\")[\"n\"].sum().to_dict())" }; } }
  } });

  /* ================================================================
     PA2.3 Choosing an honest chart
     ================================================================ */
  function ftxt(x, y, t, o) { o = o || {}; return { text: [x, y], t: t, size: o.size || 11.5, c: o.c || "text2", b: !!o.b, pos: o.pos || "c" }; }
  function box(x0, y0, x1, y1, c) { return { poly: [[x0, y0], [x0, y1], [x1, y1], [x1, y0]], fill: c || "accent", alpha: 0.35, c: c || "accent", w: 1.4 }; }
  function rule(x0, y0, x1, y1, c) { return { line: [[x0, y0], [x1, y1]], c: c || "muted", w: 1.3 }; }
  /* bars from `base` to `top` in a panel starting at x */
  function barPanel(x, title, names, vals, base, top) {
    var it = [ftxt(x + 140, 16, title, { b: true, c: "text", size: 12.5 }),
      rule(x + 30, 190, x + 280, 190), rule(x + 30, 36, x + 30, 190),
      ftxt(x + 22, 190, String(base), { pos: "w", c: "muted" }), ftxt(x + 22, 40, String(top), { pos: "w", c: "muted" })];
    vals.forEach(function (v, i) {
      var bx = x + 44 + i * 58, h = 150 * (v - base) / (top - base);
      it.push(box(bx, 190, bx + 38, 190 - h), ftxt(bx + 19, 183 - h, String(v)), ftxt(bx + 19, 204, names[i]));
    });
    return it;
  }
  var CLUBS = ["art", "chess", "choir", "drama"], HAPPY = [92, 94, 95, 97];
  var TRUNC = { fig: { w: 640, h: 216, items: [].concat(barPanel(0, "Axis starts at 90", CLUBS, HAPPY, 90, 98), barPanel(330, "Axis starts at 0", CLUBS, HAPPY, 0, 100)),
    cap: "Made-up share of members who would recommend their club, per cent. Both panels draw the same four numbers." } };

  var SHARE = [["bus", 23], ["walk", 21], ["car", 20], ["bike", 19], ["train", 17]];
  var PIE = (function () {
    var it = [ftxt(120, 16, "Pie", { b: true, c: "text", size: 12.5 }), ftxt(440, 16, "Sorted bars", { b: true, c: "text", size: 12.5 })];
    var at = 90, tones = ["accent", "accent2", "good", "danger", "muted"];
    SHARE.forEach(function (s, i) {
      var from = at - 3.6 * s[1], mid = (at + from) / 2 * Math.PI / 180;
      it.push({ arc: [120, 116, 68, from, at], fill: tones[i], alpha: 0.45, c: tones[i] });
      it.push(ftxt(120 + 88 * Math.cos(mid), 116 - 88 * Math.sin(mid), s[0]));
      at = from;
      var y = 38 + i * 32;
      it.push(ftxt(330, y + 10, s[0], { pos: "w" }), box(336, y, 336 + s[1] * 11, y + 20), ftxt(342 + s[1] * 11, y + 10, String(s[1]), { pos: "e" }));
    });
    return { fig: { w: 640, h: 216, items: it, cap: "Made-up share of pupils by way of travel, per cent. Which is second: walk or car? The bars answer at once." } };
  })();

  var ICE = [20, 25, 40, 55, 80, 95], BURN = [4, 5, 9, 12, 18, 20], MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  function scalePanel(x, title, rtop) {
    var it = [ftxt(x + 140, 16, title, { b: true, c: "text", size: 12.5 }), rule(x + 42, 190, x + 250, 190), rule(x + 42, 36, x + 42, 190), rule(x + 250, 36, x + 250, 190),
      ftxt(x + 40, 40, "100", { pos: "w", c: "accent" }), ftxt(x + 40, 190, "0", { pos: "w", c: "accent" }),
      ftxt(x + 258, 40, String(rtop), { pos: "e", c: "accent2" }), ftxt(x + 258, 190, "0", { pos: "e", c: "accent2" })];
    var px = function (i) { return x + 56 + i * 36; };
    [[ICE, 100, "accent", null], [BURN, rtop, "accent2", "5 4"]].forEach(function (s) {
      for (var i = 1; i < 6; i++) it.push({ line: [[px(i - 1), 190 - 154 * s[0][i - 1] / s[1]], [px(i), 190 - 154 * s[0][i] / s[1]]], c: s[2], w: 2.4, dash: s[3] });
    });
    MON.forEach(function (m, i) { it.push(ftxt(px(i), 204, m, { size: 10.5 })); });
    return it;
  }
  var TWIN = { fig: { w: 640, h: 216, items: [].concat(scalePanel(0, "Right axis to 21", 21), scalePanel(320, "Right axis to 80", 80)),
    cap: "Made-up figures: ice creams sold (solid, left axis) and sunburn cases (dashed, right axis). Only the right axis changes." } };

  var BAR = "def bars(table, unit=1):\n    for name, value in table.items():\n        print(f\"{name:<7}{'#' * round(value / unit)} {value}\")\n";

  K.add({ concepts: {
    "da-choose": { name: "Choosing a chart", lesson: "PA2.3", about: "the question picks the chart" },
    "da-mislead": { name: "Honest axes and order", lesson: "PA2.3", about: "zero, sorting, scales, pies, colours" },
    "da-spread": { name: "Showing spread", lesson: "PA2.3", about: "histogram bins, medians and boxes" }
  } });

  K.lesson("PA2.3", {
    notes: [
      page("The problem it solves"),
      { ul: [ "A chart is a claim. People believe the picture before they read the numbers.", "The same numbers can be drawn to look large or small.", "An honest chart answers the question, and does not push the reader." ] },
      page("Core idea"),
      { ul: [
        "Start from the **question**, then pick the chart.",
        "A **bar chart** compares amounts between groups. A **line chart** shows change over time.",
        "A **scatter plot** shows how two numbers go together. A **histogram** shows how one number is spread.",
        "A **box plot** sums up a spread in five numbers, to compare several groups."
      ] },
      run("first", "a bar chart made of text, so you can see it", BAR + "\nbars({\"tea\": 12, \"coffee\": 30, \"cocoa\": 6}, unit=2)"),
      { ul: [ "Each `#` stands for 2 cups. The length is the message, so it must be fair.", "These lessons use text charts in the app. PA2.4 draws real ones." ] },
      page("Rules"),
      { ul: [
        "A bar's **length** is its value, so the value axis of a bar chart **starts at 0**.",
        "A line chart may start elsewhere, because the slope carries the message. Say where it starts.",
        "Sort bars by size, unless the groups have a natural order such as months.",
        "Use one colour for one meaning. Grey the rest.",
        "Label every axis, with units."
      ] },
      run("sorted", "sorted bars are read at a glance", BAR + "\nshare = {\"bus\": 23, \"walk\": 21, \"car\": 20, \"bike\": 19, \"train\": 17}\nbars(dict(sorted(share.items(), key=lambda p: -p[1])))"),
      PIE,
      { ul: [ "A **pie chart** asks the eye to compare angles, which it does badly.", "Sorted bars compare lengths on one line, which it does well.", "A pie is fair only for two or three parts of one whole." ] },
      page("Variations"),
      { h: "An axis that does not start at zero" },
      run("zero", "how tall the bars look", P`
happy = {"art": 92, "chess": 94, "choir": 95, "drama": 97}
for base in [90, 0]:
    low = happy["art"] - base
    high = happy["drama"] - base
    print(f"from {base}: drama is {high / low:.2f} times as tall as art")`),
      TRUNC,
      { ul: [ "The real gap is 97 against 92: about 1.05 times.", "From 90, the same gap looks like 3.5 times." ] },
      { h: "Time needs its own order" },
      run("order", "sorting months hides the trend", BAR + "\nsales = {\"Jan\": 20, \"Feb\": 25, \"Mar\": 40, \"Apr\": 55}\nbars(sales, unit=5)\nprint()\nbars(dict(sorted(sales.items(), key=lambda p: -p[1])), unit=5)"),
      { h: "One number: histogram" },
      run("bins", "count the values in each range", P`
import numpy as np

marks = [34, 41, 47, 52, 53, 55, 58, 61, 62, 64, 66, 71, 74, 88]
counts, edges = np.histogram(marks, bins=[30, 40, 50, 60, 70, 80, 90])
for n, lo in zip(counts, edges):
    print(f"{int(lo)}+ {'#' * int(n)}")`),
      { ul: [ "`np.histogram` returns the count in each **bin** and the bin edges.", "Each bin holds its left edge, not its right; the last holds both." ] },
      run("fewbins", "the number of bins changes the picture", P`
import numpy as np

marks = [34, 41, 47, 52, 53, 55, 58, 61, 62, 64, 66, 71, 74, 88]
for bins in [2, 6]:
    counts, edges = np.histogram(marks, bins=bins, range=(30, 90))
    print(bins, "bins:", counts.tolist())`),
      { ul: [ "Too few bins hide the shape; too many leave noise. Try a few different numbers of bins, and say which you used." ] },
      { h: "Spread, not just the mean" },
      run("spread", "the same mean, very different classes", P`
import numpy as np

a = [48, 49, 50, 51, 52]
b = [20, 30, 50, 70, 80]
for name, marks in [("a", a), ("b", b)]:
    q1, med, q3 = np.percentile(marks, [25, 50, 75])
    print(name, float(np.mean(marks)), min(marks), float(q1), float(med), float(q3), max(marks))`),
      { ul: [ "Two bars of the mean would look identical.", "A **box plot** draws the five numbers: smallest, lower quartile, median, upper quartile, largest. PA2.5 marks values far from the rest as dots.", "A mean with no spread hides how sure you should be." ] },
      { h: "Two numbers: scatter" },
      run("scatter", "correlation finds straight lines only", P`
import numpy as np

x = np.array([-3, -2, -1, 0, 1, 2, 3])
line = 2 * x + 1
curve = x * x
print(f"{np.corrcoef(x, line)[0, 1]:.2f}")
print(f"{np.corrcoef(x, curve)[0, 1]:.2f}")`),
      { ul: [ "`np.corrcoef` gives r, from -1 to 1. The curve is a strong pattern, yet r is 0.", "Plot the points before you trust r. Two things going together does not show that one causes the other." ] },
      { h: "Too many groups" },
      run("other", "keep the biggest, add up the rest", P`
import pandas as pd

votes = pd.Series({"pizza": 40, "curry": 25, "pasta": 18, "soup": 7,
                   "salad": 5, "stew": 3, "rice": 2})
votes = votes.sort_values(ascending=False)
top = votes.head(3).to_dict()
top["other"] = int(votes.iloc[3:].sum())
print(top)`),
      { ul: [ "Ten colours cannot be told apart. Keep a few, and put the rest in **other**.", "Label the bars directly instead of using a key." ] },
      { h: "Two scales on one chart" },
      TWIN,
      { ul: [ "With two axes, the writer chooses how the lines cross and how close they sit.", "Changing the right axis alone changes the story." ] },
      run("index", "one scale: both as a share of their start", P`
import pandas as pd

d = pd.DataFrame({"ice": [20, 25, 40, 55, 80, 95],
                  "burn": [4, 5, 9, 12, 18, 20]},
                 index=["Jan", "Feb", "Mar", "Apr", "May", "Jun"])
print((d / d.iloc[0] * 100).round().astype(int).to_string())`),
      { ul: [ "An **index** sets the first value to 100, so both lines share one axis.", "Or draw two charts, one above the other." ] },
      page("Under the hood"),
      { ul: [ "A reader judges position along one scale best, then length, then angle and area, and colour shade worst.", "That is why sorted bars and dot plots beat pies and bubbles." ] },
      run("round", "rounded shares need not add to 100", P`
shares = [1 / 3] * 3
print([f"{s:.0%}" for s in shares])
print(sum(round(s * 100) for s in shares))`),
      page("Pitfalls"),
      { h: "A quote missing in an f-string — SyntaxError" },
      run("pit-quote", "the braces close, the text does not", P`
value = 30
print(f"cups: {value})`),
      { h: "A bar of 2.5 characters — TypeError" },
      run("pit-float", "text repeats a whole number of times", P`
value = 5
print("#" * (value / 2))`),
      { h: "Bins that do not increase — ValueError" },
      run("pit-bins", "edges must go up", P`
import numpy as np

print(np.histogram([1, 2, 3], bins=[0, 3, 2]))`),
      { h: "A sort thrown away" },
      run("pit-sort", "sort_values returns a new Series", P`
import pandas as pd

s = pd.Series({"tea": 12, "coffee": 30})
s.sort_values(ascending=False)
print(s.index.tolist())
s = s.sort_values(ascending=False)
print(s.index.tolist())`),
      { h: "Shares of the wrong total" },
      run("pit-total", "two parts out of four are not the whole", P`
votes = {"pizza": 40, "curry": 25, "pasta": 15, "soup": 20}
top = {k: votes[k] for k in ["pizza", "curry"]}
print(f"{top['pizza'] / sum(top.values()):.0%}")
print(f"{top['pizza'] / sum(votes.values()):.0%}")`),
      { ul: [ "The first answer makes pizza look like most of the school. Say what the total is." ] },
      { h: "A mean that one value pulls" },
      run("pit-mean", "one large value moves it", P`
import numpy as np

pay = [20, 21, 22, 23, 200]
print(float(np.mean(pay)), float(np.median(pay)))`),
      page("Choosing"),
      { table: { head: ["The question", "Chart", "Watch"], rows: [["which group is biggest?", "sorted bar", "start at 0"], ["how does it change over time?", "line", "keep time order"], ["how is one number spread?", "histogram", "try several bins"], ["how do several groups' spreads compare?", "box plot", "say how many in each"], ["do two numbers go together?", "scatter", "look for curves and outliers"], ["parts of one whole?", "bar (pie for 2 or 3)", "say the total"]] } },
      page("Connections"),
      { ul: [ "**Back:** PA1.6 summaries per group; Maths Statistics for histograms, box plots and correlation.", "**Next:** PA2.4 draws these with matplotlib.", "**Later:** PA2.5 compares many groups side by side with seaborn." ] },
      page("Good practice"),
      { ul: [ "Write the question first, then the chart.", "Put the finding in the title: *Coffee outsells tea*.", "Show the numbers that matter, and say how many records they come from.", "Ask a friend what the chart says. If they say something else, redraw it." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Fair bars* and *Bins and middles*." ] },
      page("Quick reference"),
      { table: { head: ["Chart", "Use for"], rows: [["bar", "amounts by group"], ["line", "change over time"], ["scatter", "two numbers"], ["histogram", "spread of one number"], ["box", "spread across groups"], ["honest bars", "from 0, sorted"], ["index to 100", "two series on one axis"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: "a, b = 52, 56\nfor base in [50, 0]:\n    print(f\"{(b - base) / (a - base):.1f}\")", why: "From 50 the bars are 2 and 6 tall; from 0 they are 52 and 56.", concepts: ["da-mislead"] },
        { id: "p2", src: "import numpy as np\ncounts, edges = np.histogram([1, 2, 4, 5, 6], bins=[0, 2, 4, 6])\nprint(counts.tolist())", why: "Each bin keeps its left edge, and the last keeps 6 too.", concepts: ["da-spread"] },
        { id: "p3", src: "import pandas as pd\ns = pd.Series({\"x\": 3, \"y\": 9, \"z\": 5})\nprint(s.sort_values(ascending=False).index.tolist())", why: "Largest first: the order of a good bar chart.", concepts: ["da-choose"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so the largest bar comes first.", src: "import pandas as pd\n\ns = pd.Series({\"tea\": 2, \"cocoa\": 7})\nprint(s.sort_values(@@=False).index.tolist())", out: "['cocoa', 'tea']", answer: "ascending", concepts: ["da-choose"] } ],
      bug: [ { id: "b1", q: "It should show b as 1.2 times a.", src: "a, b = 50, 60\nbase = 40\nprint(f\"{(b - base) / (a - base):.1f}\")", out: "1.2", fixedText: "prints 1.2", why: "A bar's length is its value, so the axis starts at 0: base = 0.", concepts: ["da-mislead"] } ]
    },
    flashcards: [
      ["Which chart for amounts by group?", "A bar chart, sorted, from zero."],
      ["Which chart for change over time?", "A line chart, in time order."],
      ["Which chart for how one number is spread?", "A histogram."],
      ["Why must bar charts start at zero?", "The length of a bar stands for its value."],
      ["Why are pies hard to read?", "The eye compares angles badly."],
      ["What is wrong with two y axes?", "The scales can be chosen to tell any story."],
      ["What does a box plot show?", "Smallest, lower quartile, median, upper quartile, largest."]
    ],
    quiz: [
      { q: "You want to show how test scores are spread in one class. Use…", opts: ["a line chart of the pupils", "a pie chart of each score", "a histogram", "a bar of the mean"], ans: 2, why: "A histogram shows the spread of one number." },
      { q: "A bar chart's axis starts at 80. The effect is…", opts: ["differences look bigger than they are", "differences look smaller than they are", "nothing changes at all", "the bars become lines"], ans: 0, why: "The lengths no longer match the values." },
      { q: "Two charts of the same two series use different right axes. The lines…", opts: ["mean the same, so it is fine", "are always correlated", "cannot be drawn honestly at all on any chart", "can be made to look close or apart"], ans: 3, why: "The writer chooses the second scale." },
      { q: "To compare two series with very different units on one axis…", opts: ["add them together before drawing", "index both to 100 at the start", "use a pie for each one", "drop the smaller series"], ans: 1, why: "Then both show change from the same start." }
    ]
  });

  K.add({ tasks: {
    "PA2.3-bars": { lesson: "PA2.3", title: "Fair bars", tier: "warm-up", minutes: 15, concepts: ["da-choose", "da-mislead"], requires: ["py-input"],
      statement: ["Read a number `n`, then `n` lines, each a name and a whole number, such as `tea 12`.", "Print a text bar chart, largest first; names with equal numbers go A to Z. Each line is the name, a space, one `#` for each **whole 5** of the value, a space and the value.", "Bars start from zero, so 12 has 2 marks and 4 has none."],
      starter: "n = int(input())\n",
      examples: [{ stdin: "3\ntea 12\ncoffee 30\ncocoa 6", out: "coffee ###### 30\ntea ## 12\ncocoa # 6" }],
      hidden: [{ stdin: "4\nb 10\na 10\nc 4\nd 25", out: "d ##### 25\na ## 10\nb ## 10\nc  4" }, { stdin: "2\nx 0\ny 5", out: "y # 5\nx  0" }, { stdin: "3\nz 99\nm 100\nk 100", out: "k #################### 100\nm #################### 100\nz ################### 99" }],
      hints: ["Store (name, value) pairs, then sort with key=lambda p: (-p[1], p[0]).", "value // 5 is the number of whole fives.", "print(name, \"#\" * (value // 5), value) puts single spaces between, two when the bar is empty."],
      answer: P`
n = int(input())
rows = []
for _ in range(n):
    name, value = input().split()
    rows.append((name, int(value)))
rows.sort(key=lambda p: (-p[1], p[0]))
for name, value in rows:
    print(name, "#" * (value // 5), value)` },
    "PA2.3-spread": { lesson: "PA2.3", title: "Bins and middles", tier: "core", minutes: 18, concepts: ["da-spread"], requires: ["py-input"],
      statement: ["Read one line of whole marks from 0 to 100, separated by spaces.", "Count them in the bins 0 to 19, 20 to 39, 40 to 59, 60 to 79 and 80 to 100. For each, print the lower edge, a space, the count, using `np.histogram`.", "Then print `mean` and `median` to one decimal place, as `mean 55.0` and `median 57.0`."],
      starter: "import numpy as np\n\nmarks = [int(x) for x in input().split()]\n",
      examples: [{ stdin: "12 45 55 61 90", out: "0 1\n20 0\n40 2\n60 1\n80 1\nmean 52.6\nmedian 55.0" }],
      hidden: [{ stdin: "20 40 60 80 100", out: "0 0\n20 1\n40 1\n60 1\n80 2\nmean 60.0\nmedian 60.0" }, { stdin: "19 19 20 78", out: "0 2\n20 1\n40 0\n60 1\n80 0\nmean 34.0\nmedian 19.5" }, { stdin: "100", out: "0 0\n20 0\n40 0\n60 0\n80 1\nmean 100.0\nmedian 100.0" }],
      rules: [uses(/histogram/, "Count with np.histogram.")],
      hints: ["The edges are [0, 20, 40, 60, 80, 100].", "zip(edges, counts) pairs each lower edge with its count.", "f\"mean {np.mean(marks):.1f}\" and np.median."],
      answer: P`
import numpy as np

marks = [int(x) for x in input().split()]
counts, edges = np.histogram(marks, bins=[0, 20, 40, 60, 80, 100])
for lo, n in zip(edges, counts):
    print(int(lo), int(n))
print(f"mean {np.mean(marks):.1f}")
print(f"median {np.median(marks):.1f}")` }
  } });

  K.add({ cards: {
    "pa23-ratio": { lesson: "PA2.3", kind: "predict", concepts: ["da-mislead"], vary: function (r) {
      var base = 40 + r(5) * 5, a = base + 2 + r(3), b = a + 2 + r(5);
      return { prompt: "How many times as tall does b look from " + base + ", and from 0?", src: "a, b = " + a + ", " + b + "\nprint(f\"{(b - " + base + ") / (a - " + base + "):.2f}\")\nprint(f\"{b / a:.2f}\")", why: "Cutting the axis makes the gap look larger." }; } },
    "pa23-order": { lesson: "PA2.3", kind: "write", concepts: ["da-choose"], vary: function (r) {
      var names = pick(r, [["tea", "cocoa", "juice"], ["cat", "dog", "hen"], ["red", "blue", "tan"]]), vals = [1 + r(10), 12 + r(10), 24 + r(10)];
      var k = r(3), v = vals.slice(k).concat(vals.slice(0, k));
      var head = "import pandas as pd\n\ns = pd.Series({\"" + names[0] + "\": " + v[0] + ", \"" + names[1] + "\": " + v[1] + ", \"" + names[2] + "\": " + v[2] + "})\n";
      var order = [0, 1, 2].sort(function (i, j) { return v[j] - v[i]; }).map(function (i) { return "'" + names[i] + "'"; });
      return { prompt: "Print the names in the order a sorted bar chart would use, largest first.", starter: head,
        cases: [{ stdin: "", out: "[" + order.join(", ") + "]" }], rules: [uses(/sort_values|sorted|nlargest/, "Sort the values.")],
        answer: head + "print(s.sort_values(ascending=False).index.tolist())" }; } },
    "pa23-median": { lesson: "PA2.3", kind: "write", concepts: ["da-spread"], vary: function (r) {
      var xs = some(r, 4, 1, 30).concat([60 + r(40)]), s = xs.slice().sort(function (a, b) { return a - b; });
      var mean = xs.reduce(function (a, b) { return a + b; }, 0) / 5;
      var head = "import numpy as np\n\nmarks = [" + xs.join(", ") + "]\n";
      return { prompt: "Print the mean and then the median of `marks`, each to one decimal place.", starter: head,
        cases: [{ stdin: "", out: mean.toFixed(1) + "\n" + s[2].toFixed(1) }], rules: [uses(/median/, "Use the median.")],
        answer: head + "print(f\"{np.mean(marks):.1f}\")\nprint(f\"{np.median(marks):.1f}\")" }; } }
  } });

  /* ================================================================
     PA2.4 Drawing with matplotlib
     The {code} programs run on your own computer only. Each was run with
     matplotlib 3.10.8 (.venv-pa, Agg backend) and its output pasted.
     ================================================================ */
  function py(cap, src) { return { code: { lang: "python", cap: cap, src: src } }; }
  function out(src) { return { code: { lang: "text", cap: "what it printed", src: src } }; }

  var SRC_line = "import matplotlib.pyplot as plt\n\nweeks = [1, 2, 3, 4, 5, 6]\nhours = [7, 8, 11, 11, 13, 17]\n\nfig, ax = plt.subplots(figsize=(6, 4))\nax.plot(weeks, hours, marker=\"o\")\nax.set_title(\"Study hours rose over six weeks\")\nax.set_xlabel(\"week of term\")\nax.set_ylabel(\"time studied (hours)\")\nax.set_ylim(0, 20)\nfig.savefig(\"hours.png\", dpi=150)\nprint(ax.get_title())\nprint([float(v) for v in ax.get_ylim()])\nwith open(\"hours.png\", \"rb\") as f:\n    head = f.read(24)\nprint(int.from_bytes(head[16:20]), \"x\", int.from_bytes(head[20:24]))\nplt.close(fig)";
  var OUT_line = "Study hours rose over six weeks\n[0.0, 20.0]\n900 x 600";
  var SRC_bar = "import matplotlib.pyplot as plt\n\nhours = {\"maths\": 35, \"computing\": 32, \"IT\": 24, \"English\": 18}\nnames = sorted(hours, key=hours.get, reverse=True)\nvalues = [hours[n] for n in names]\n\nfig, ax = plt.subplots()\nbars = ax.bar(names, values, color=\"#0072B2\")\nax.bar_label(bars)\nax.set_title(\"Maths takes the most time\")\nax.set_ylabel(\"hours this term\")\nfig.savefig(\"bars.png\")\nprint([t.get_text() for t in ax.get_xticklabels()])\nprint([int(b.get_height()) for b in bars])\nprint(float(ax.get_ylim()[0]))\nplt.close(fig)";
  var OUT_bar = "['maths', 'computing', 'IT', 'English']\n[35, 32, 24, 18]\n0.0";
  var SRC_hist = "import matplotlib.pyplot as plt\n\nmarks = [34, 41, 47, 52, 53, 55, 58, 61, 62, 64, 66, 71, 74, 88]\nfig, ax = plt.subplots()\ncounts, edges, _ = ax.hist(marks, bins=[30, 40, 50, 60, 70, 80, 90],\n                           edgecolor=\"white\")\nax.set_xlabel(\"mark (out of 100)\")\nax.set_ylabel(\"number of pupils\")\nfig.savefig(\"hist.png\")\nprint(counts.astype(int).tolist())\nprint(edges.astype(int).tolist())\nplt.close(fig)";
  var OUT_hist = "[1, 2, 4, 4, 2, 1]\n[30, 40, 50, 60, 70, 80, 90]";
  var SRC_scatter = "import matplotlib.pyplot as plt\n\nhours = [2, 3, 4, 5, 6, 7, 8, 9]\nmark = [41, 48, 45, 58, 61, 60, 72, 75]\nfig, ax = plt.subplots()\npoints = ax.scatter(hours, mark, color=\"#0072B2\")\nax.set_xlabel(\"revision (hours a week)\")\nax.set_ylabel(\"mark (out of 100)\")\nfig.savefig(\"scatter.png\")\nprint(len(points.get_offsets()), \"points\")\nplt.close(fig)";
  var OUT_scatter = "8 points";
  var SRC_legend = "import matplotlib.pyplot as plt\n\nfig, ax = plt.subplots()\nax.plot([1, 2, 3], [4, 5, 6], label=\"maths\")\nax.plot([1, 2, 3], [3, 3, 5], label=\"computing\")\nlegend = ax.legend(title=\"subject\")\nprint([t.get_text() for t in legend.get_texts()])\nplt.close(fig)";
  var OUT_legend = "['maths', 'computing']";
  var SRC_direct = "import matplotlib.pyplot as plt\n\nweeks = [1, 2, 3, 4, 5, 6]\nseries = {\"maths\": [4, 5, 6, 5, 7, 8], \"computing\": [3, 3, 5, 6, 6, 9]}\nstyle = {\"maths\": (\"#0072B2\", \"-\", \"o\"), \"computing\": (\"#D55E00\", \"--\", \"s\")}\n\nfig, ax = plt.subplots(figsize=(6, 4))\nfor name, hours in series.items():\n    colour, dash, mark = style[name]\n    ax.plot(weeks, hours, color=colour, linestyle=dash, marker=mark)\n    ax.text(weeks[-1] + 0.2, hours[-1], name, color=colour, va=\"center\")\nax.set_xlim(0.8, 7.5)\nax.set_ylim(0, 10)\nax.set_xlabel(\"week of term\")\nax.set_ylabel(\"time studied (hours)\")\nfig.savefig(\"subjects.png\")\nprint(len(ax.lines), \"lines\")\nprint([t.get_text() for t in ax.texts])\nprint(ax.get_legend())\nplt.close(fig)";
  var OUT_direct = "2 lines\n['maths', 'computing']\nNone";
  var SRC_two = "import matplotlib.pyplot as plt\n\nfig, axes = plt.subplots(1, 2, figsize=(8, 3), sharey=True)\nfor ax, name, hours in zip(axes, [\"maths\", \"computing\"],\n                           [[4, 5, 6, 5, 7, 8], [3, 3, 5, 6, 6, 9]]):\n    ax.plot(range(1, 7), hours)\n    ax.set_title(name)\naxes[0].set_ylabel(\"hours\")\nprint(axes.shape)\nprint(axes[0].get_ylim() == axes[1].get_ylim())\nplt.close(fig)";
  var OUT_two = "(2,)\nTrue";

  var LINES = (function () {
    var x = function (w) { return 1 + (w - 1); }, m = [4, 5, 6, 5, 7, 8], c = [3, 3, 5, 6, 6, 9], it = [];
    [[m, "accent", null, "maths", 8], [c, "accent2", "5 4", "computing", 9]].forEach(function (s) {
      for (var i = 1; i < 6; i++) it.push({ line: [[x(i), s[0][i - 1]], [x(i + 1), s[0][i]]], c: s[1], w: 2.2, dash: s[2] });
      for (var j = 0; j < 6; j++) it.push({ pt: [x(j + 1), s[0][j]], c: s[1], r: 3.5 });
      it.push({ text: [6.15, s[4]], t: s[3], pos: "e", off: 4, c: s[1], b: true });
    });
    return { fig: { w: 520, h: 300, x: [0.8, 7.6], y: [0, 10], pad: { r: 40 }, axes: { x: "week", y: "hours", xt: [1, 2, 3, 4, 5, 6], yt: [2, 4, 6, 8, 10], grid: false }, items: it,
      cap: "The chart the program saves: each line is named at its end. The data is made up." } };
  })();
  var BARS = { fig: { w: 640, h: 216, items: barPanel(160, "Maths takes the most time", ["maths", "computing", "IT", "English"], [35, 32, 24, 18], 0, 40),
    cap: "Hours this term, made up: sorted, from zero, each bar labelled." } };

  var LUM = P`
def luminance(hexcode):
    out = 0
    for i, weight in [(1, 0.2126), (3, 0.7152), (5, 0.0722)]:
        c = int(hexcode[i:i + 2], 16) / 255
        c = c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
        out += weight * c
    return out
` + "\n";

  K.add({ concepts: {
    "da-plotdata": { name: "Data for a chart", lesson: "PA2.4", about: "shape, order and check the numbers to draw" },
    "da-labels": { name: "Labels and limits", lesson: "PA2.4", about: "titles, units, axis limits and saving" },
    "da-readable": { name: "Readable colour", lesson: "PA2.4", about: "greyscale, dashes, markers and direct labels" }
  } });

  K.lesson("PA2.4", {
    notes: [
      page("The problem it solves"),
      { ul: [ "You have the numbers. Now you need a picture you would be happy to show.", "**matplotlib** is Python's main drawing library.", "It does not run in this app: its programs are shown with real output. Run them on your own computer after `pip install matplotlib`." ] },
      page("Core idea"),
      { ul: [
        "A **Figure** is the whole picture. An **Axes** is one set of axes inside it, with its own data.",
        "`fig, ax = plt.subplots()` makes one of each.",
        "You call methods on `ax` to draw, and `fig.savefig` to save."
      ] },
      py("line.py: a line chart, saved as a file", SRC_line),
      out(OUT_line),
      { ul: [ "`plt` is the usual short name for `matplotlib.pyplot`.", "Run from a terminal with no window, matplotlib can still save files.", "`plt.close(fig)` frees the memory when you are done." ] },
      run("prep", "the numbers to draw, worked out and checked first", P`
import pandas as pd

log = pd.DataFrame({"week": [1, 1, 2, 2, 3, 3],
                    "hours": [3, 4, 5, 3, 6, 5]})
total = log.groupby("week")["hours"].sum()
x = total.index.tolist()
y = total.tolist()
assert len(x) == len(y)
print(x)
print(y)`),
      { ul: [ "`ax.plot(x, y)` needs two lists of the same length, in order.", "Work them out, print them, then draw." ] },
      page("Rules"),
      { ul: [
        "Give every chart a title that says the finding.",
        "Label both axes, with the unit in brackets.",
        "Bar charts start at 0.",
        "Save with `savefig` **before** you call `plt.show()`.",
        "Never rely on colour alone to tell lines apart."
      ] },
      run("label", "a unit in every label", P`
def label(quantity, unit):
    return f"{quantity} ({unit})"

print(label("time studied", "hours"))
print(label("mark", "out of 100"))`),
      run("limit", "a top for the axis from the data", P`
import math

for biggest in [17, 20, 35]:
    top = math.ceil((biggest + 1) / 10) * 10
    print(biggest, "->", top)`),
      { ul: [ "`ax.set_ylim(0, top)` uses it. Leave some room above the largest value." ] },
      run("size", "inches times dots per inch gives pixels", P`
for size, dpi in [((6, 4), 100), ((6, 4), 150), ((8, 3), 200)]:
    print(size, dpi, "->", size[0] * dpi, "x", size[1] * dpi)`),
      { ul: [ "`figsize` is in inches, and the default is 100 dots per inch.", "The line chart above printed 900 x 600 at `dpi=150`." ] },
      page("Variations"),
      { h: "Sorted bars with labels" },
      py("bar.py: sorted, from zero, each bar labelled", SRC_bar),
      out(OUT_bar),
      BARS,
      { ul: [ "`ax.bar` returns the bars, and `bar_label` writes each value on its bar.", "The y axis starts at 0 on its own for bars." ] },
      run("order", "sort the names by value before you draw", P`
hours = {"maths": 35, "computing": 32, "IT": 24, "English": 18}
names = sorted(hours, key=hours.get, reverse=True)
values = [hours[n] for n in names]
print(names)
print(values)`),
      { h: "Histogram and scatter" },
      py("hist.py: counts in bins", SRC_hist),
      out(OUT_hist),
      { ul: [ "`ax.hist` counts for you, and returns the counts and edges it used." ] },
      run("counts", "check those counts yourself", P`
import numpy as np

marks = [34, 41, 47, 52, 53, 55, 58, 61, 62, 64, 66, 71, 74, 88]
counts, edges = np.histogram(marks, bins=[30, 40, 50, 60, 70, 80, 90])
print(counts.tolist())`),
      py("scatter.py: one dot for each pair", SRC_scatter),
      out(OUT_scatter),
      run("pairs", "a scatter plot needs pairs that line up", P`
import numpy as np

hours = [2, 3, 4, 5, 6, 7, 8, 9]
mark = [41, 48, 45, 58, 61, 60, 72, 75]
print(len(hours), len(mark))
print(f"{np.corrcoef(hours, mark)[0, 1]:.2f}")`),
      { h: "A legend, or labels on the lines" },
      py("legend.py: label each line, then ask for a legend", SRC_legend),
      out(OUT_legend),
      py("direct.py: write the name at the end of each line", SRC_direct),
      out(OUT_direct),
      LINES,
      { ul: [
        "A **legend** is a key. The reader looks away from the line to it and back.",
        "A **direct label** sits by its line, so there is nothing to match up.",
        "`ax.text(x, y, \"name\")` writes at a point of the data. Widen `set_xlim` so the word fits."
      ] },
      run("ends", "where each direct label goes", P`
import pandas as pd

long = pd.DataFrame({"week": [1, 1, 2, 2],
                     "subject": ["maths", "computing"] * 2,
                     "hours": [4, 3, 5, 3]})
wide = long.pivot_table(index="week", columns="subject", values="hours")
print(wide.iloc[-1].sort_values().to_string())`),
      { ul: [ "One column of the wide table is one line. Its last value is where its label goes." ] },
      { h: "Colour everyone can read" },
      { ul: [ "Some people cannot tell red from green.", "The **Okabe-Ito** colours (blue `#0072B2`, orange `#E69F00`, vermillion `#D55E00` and others) were chosen to stay different for them.", "Also change the line style and the marker, as the program did." ] },
      run("lum", "how light each colour is, 0 black to 1 white", LUM + "\nfor name, code in [(\"blue\", \"#0072B2\"), (\"vermillion\", \"#D55E00\"),\n                   (\"orange\", \"#E69F00\"), (\"black\", \"#000000\")]:\n    print(f\"{name:<11}{luminance(code):.2f}\")"),
      { ul: [ "Printed in grey, blue (0.15) and vermillion (0.22) look alike. Dashes and markers still tell them apart.", "This is the **relative luminance** formula used by web accessibility rules." ] },
      { h: "Two charts side by side" },
      py("two.py: one row, two columns, one shared y axis", SRC_two),
      out(OUT_two),
      { ul: [ "`sharey=True` gives both charts the same scale, so they can be compared." ] },
      page("Under the hood"),
      { ul: [ "`plt` keeps track of a current figure, so `plt.plot` also works.", "Using `fig` and `ax` says which chart you mean, which matters as soon as there are two." ] },
      page("Pitfalls"),
      { h: "A title left open — SyntaxError" },
      run("pit-quote", "the quote never closes", P`
title = "Hours went up
print(title)`),
      { h: "A number joined to text — TypeError" },
      run("pit-str", "use an f-string", P`
week = 3
label = "week " + week`),
      { h: "Lists of different length — ValueError" },
      run("pit-length", "three x values, two y values", P`
import numpy as np

x = np.array([1, 2, 3])
y = np.array([4, 5])
print(x + y)`),
      { ul: [ "matplotlib says the same thing from `ax.plot`:" ] },
      out("ValueError: x and y must have same first dimension, but have shapes (3,) and (2,)"),
      { h: "Names sorted, values not" },
      run("pit-pair", "the two lists no longer match", P`
names = ["pad", "ink", "pen"]
values = [12, 30, 7]
print(list(zip(sorted(names), values)))
pairs = sorted(zip(names, values))
print(pairs)`),
      { h: "Dates kept as text" },
      run("pit-date", "text sorts letter by letter", P`
days = ["9 Mar", "10 Mar", "2 Mar"]
print(sorted(days))`),
      { ul: [ "Draw real dates, so the axis spaces them by time." ] },
      { h: "A missing key — KeyError" },
      run("pit-key", "a name with no colour", P`
colours = {"maths": "#0072B2"}
print(colours["computing"])`),
      page("Choosing"),
      { table: { head: ["To draw", "Call"], rows: [["a line over time", "`ax.plot(x, y)`"], ["amounts by group", "`ax.bar(names, values)`"], ["spread of one number", "`ax.hist(values, bins=...)`"], ["two numbers together", "`ax.scatter(x, y)`"], ["more than one chart", "`plt.subplots(1, 2)`"]] } },
      page("Connections"),
      { ul: [ "**Back:** PA2.3 which chart to use; PA2.1 weekly totals and rolling means.", "**Next:** PA2.5 compares many groups with seaborn.", "**Later:** the data capstone puts charts on a dashboard." ] },
      page("Good practice"),
      { ul: [ "Prepare the data first, and check it, then draw.", "Save the figure from code, so you can remake it.", "Keep to a few lines on one chart.", "Look at the saved file, not just the code." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Ready to draw* and *Grey-safe colours*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["a figure and axes", "`fig, ax = plt.subplots()`"], ["title", "`ax.set_title(\"...\")`"], ["axis labels", "`ax.set_xlabel`, `ax.set_ylabel`"], ["limits", "`ax.set_ylim(0, top)`"], ["a legend", "`label=` then `ax.legend()`"], ["a direct label", "`ax.text(x, y, \"name\")`"], ["values on bars", "`ax.bar_label(bars)`"], ["save", "`fig.savefig(\"a.png\", dpi=150)`"], ["finish", "`plt.close(fig)`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: "size, dpi = (5, 3), 200\nprint(size[0] * dpi, size[1] * dpi)", why: "5 inches and 3 inches at 200 dots per inch.", concepts: ["da-labels"] },
        { id: "p2", src: "hours = {\"art\": 4, \"IT\": 9, \"maths\": 6}\nprint(sorted(hours, key=hours.get, reverse=True))", why: "Sorted by value, largest first.", concepts: ["da-plotdata"] },
        { id: "p3", src: LUM + "print(luminance(\"#ffffff\") > luminance(\"#000000\"))\nprint(f\"{luminance('#ffffff'):.1f}\")", why: "White is 1 and black is 0.", concepts: ["da-readable"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap to put the unit on the label.", src: "quantity, unit = \"time\", \"hours\"\nprint(f\"{quantity} (@@)\")", out: "time (hours)", answer: "{unit}", concepts: ["da-labels"] } ],
      bug: [ { id: "b1", q: "Each value should stay with its own name.", src: "names = [\"pen\", \"ink\"]\nvalues = [7, 30]\nprint(dict(zip(sorted(names), values)))", out: "{'ink': 30, 'pen': 7}", fixedText: "prints {'ink': 30, 'pen': 7}", why: "Sort the pairs together, not the names alone.", concepts: ["da-plotdata"] } ]
    },
    flashcards: [
      ["What is an Axes in matplotlib?", "One set of axes in a figure, where you draw."],
      ["Make one figure and one axes?", "`fig, ax = plt.subplots()`"],
      ["Save a picture at 150 dots per inch?", "`fig.savefig(\"a.png\", dpi=150)`"],
      ["Name the two parts of a good axis label.", "What is measured, and its unit."],
      ["Why use dashes as well as colour?", "Colours can look alike in grey or to some readers."],
      ["What is a direct label?", "The line's name written beside it, instead of a legend."],
      ["Save or show first?", "Save first, then show."]
    ],
    quiz: [
      { q: "`ax.plot` is given 3 x values and 2 y values. It…", opts: ["raises ValueError", "draws two points only", "pads y with a zero", "draws nothing quietly"], ans: 0, why: "Every x needs a y, so the lengths must match." },
      { q: "A figure of 6 by 4 inches at 100 dpi is…", opts: ["6 x 4 pixels", "60 x 40 pixels", "600 x 400 pixels", "1000 x 800 pixels"], ans: 2, why: "Inches times dots per inch." },
      { q: "Which is better than a legend for two lines?", opts: ["no names at all, only colour", "the name at the end of each line", "one very long title instead", "a second y axis for one"], ans: 1, why: "Nothing to match up." },
      { q: "Which is certain to stay readable when printed in grey?", opts: ["red and green solid lines", "blue and vermillion solid lines", "two shades of the same blue", "a solid line and a dashed one"], ans: 3, why: "The style does not depend on colour." }
    ]
  });

  K.add({ tasks: {
    "PA2.4-ready": { lesson: "PA2.4", title: "Ready to draw", tier: "warm-up", minutes: 14, concepts: ["da-plotdata", "da-labels"], requires: ["py-input"],
      statement: ["Read a number `n`, then `n` lines, each a subject and a whole number of hours.", "Print the names as a list, largest hours first (equal hours: name A to Z), then the hours in the same order, then the top of the y axis: the next multiple of 10 **above** the largest value.", "Last, print the y label `time studied (hours)`."],
      starter: "n = int(input())\n",
      examples: [{ stdin: "3\nart 4\nmaths 12\nIT 9", out: "['maths', 'IT', 'art']\n[12, 9, 4]\n20\ntime studied (hours)" }],
      hidden: [{ stdin: "2\nb 30\na 30", out: "['a', 'b']\n[30, 30]\n40\ntime studied (hours)" }, { stdin: "1\nx 9", out: "['x']\n[9]\n10\ntime studied (hours)" }, { stdin: "3\np 0\nq 19\nr 20", out: "['r', 'q', 'p']\n[20, 19, 0]\n30\ntime studied (hours)" }],
      hints: ["Keep (name, hours) pairs and sort with key=lambda p: (-p[1], p[0]).", "The next multiple of 10 above v is (v // 10 + 1) * 10.", "[p[0] for p in rows] gives the names."],
      answer: P`
n = int(input())
rows = []
for _ in range(n):
    name, hours = input().split()
    rows.append((name, int(hours)))
rows.sort(key=lambda p: (-p[1], p[0]))
print([p[0] for p in rows])
print([p[1] for p in rows])
print((rows[0][1] // 10 + 1) * 10)
print("time studied (hours)")` },
    "PA2.4-grey": { lesson: "PA2.4", title: "Grey-safe colours", tier: "core", minutes: 18, concepts: ["da-readable"], requires: ["py-input"],
      statement: ["`grey.py` is beside your program with `luminance(hexcode)`, which gives 0 (black) to 1 (white).", "Read a number `n`, then `n` lines, each a name and a colour such as `blue #0072B2`.", "Print each name and its luminance to two decimal places, darkest first.", "Then, for each neighbouring pair in that order whose luminances differ by less than 0.1, print `add a marker: a and b` (darker name first). If there are none, print `all distinct`."],
      fs: { "grey.py": LUM },
      starter: "from grey import luminance\n\nn = int(input())\n",
      examples: [{ stdin: "3\norange #E69F00\nblue #0072B2\nvermillion #D55E00", out: "blue 0.15\nvermillion 0.22\norange 0.42\nadd a marker: blue and vermillion" }],
      hidden: [{ stdin: "2\nwhite #ffffff\nblack #000000", out: "black 0.00\nwhite 1.00\nall distinct" }, { stdin: "3\nb #808080\nc #7f7f7f\na #000000", out: "a 0.00\nc 0.21\nb 0.22\nadd a marker: c and b" }],
      hints: ["Store (luminance, name) pairs and sort them.", "Compare each item with the next: for a, b in zip(rows, rows[1:]).", "Keep a flag, or a list, so you know whether anything was close."],
      answer: P`
from grey import luminance

n = int(input())
rows = []
for _ in range(n):
    name, code = input().split()
    rows.append((luminance(code), name))
rows.sort()
for lum, name in rows:
    print(f"{name} {lum:.2f}")
close = False
for a, b in zip(rows, rows[1:]):
    if b[0] - a[0] < 0.1:
        close = True
        print(f"add a marker: {a[1]} and {b[1]}")
if not close:
    print("all distinct")` }
  } });

  K.add({ cards: {
    "pa24-order": { lesson: "PA2.4", kind: "write", concepts: ["da-plotdata"], vary: function (r) {
      var names = pick(r, [["tea", "cake", "soup"], ["art", "PE", "maths"], ["ant", "bee", "owl"]]), v = some(r, 3, 1, 9).map(function (x, i) { return x + i * 10; });
      var k = r(3), w = v.slice(k).concat(v.slice(0, k));
      var head = "data = {\"" + names[0] + "\": " + w[0] + ", \"" + names[1] + "\": " + w[1] + ", \"" + names[2] + "\": " + w[2] + "}\n";
      var order = [0, 1, 2].sort(function (i, j) { return w[j] - w[i]; }).map(function (i) { return w[i]; });
      return { prompt: "Print the values as a list, in the order a sorted bar chart draws them (largest first).", starter: head,
        cases: [{ stdin: "", out: "[" + order.join(", ") + "]" }], rules: [uses(/sorted|sort\(/, "Sort them.")],
        answer: head + "print(sorted(data.values(), reverse=True))" }; } },
    "pa24-pixels": { lesson: "PA2.4", kind: "predict", concepts: ["da-labels"], vary: function (r) {
      var w = 4 + r(5), h = 2 + r(4), dpi = pick(r, [100, 150, 200]);
      return { prompt: "A figure is " + w + " by " + h + " inches, saved at " + dpi + " dpi. What does this print?", src: "w, h, dpi = " + w + ", " + h + ", " + dpi + "\nprint(f\"{w * dpi} x {h * dpi}\")", why: "Inches times dots per inch." }; } },
    "pa24-grey": { lesson: "PA2.4", kind: "predict", concepts: ["da-readable"], vary: function (r) {
      var a = 10 + r(50), gap = pick(r, [2, 4, 6, 15, 30, 40]), x = a / 100, y = (a + gap) / 100;
      return { prompt: "Two colours have these luminances. Will they need a second cue in grey? What does it print?", src: "a, b = " + x + ", " + y + "\nprint(\"add a marker\" if abs(a - b) < 0.1 else \"distinct\")", why: gap < 10 ? "The gap is under 0.1." : "The gap is well over 0.1." }; } }
  } });
})();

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
      ["Which frequency is month start?", "`\"MS\"`. `\"M\"` is no longer allowed."],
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
})();

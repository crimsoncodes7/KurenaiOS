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
})();

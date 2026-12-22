/* Kurenai OS — data/content/code-pa2b.js
   Code · the data-analysis track, PA2.5–2.7 "Exploring and showing data"
   (docs/code-plan.md, docs/python-plan.md).

   pandas runs in the app's Python; seaborn and matplotlib do not, so their
   programs are shown with output captured from .venv-pa and drawn as figs.
   Every data set here is made up for the lesson.                          */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var P = function (s) { return String.raw(s).replace(/^\n/, "").replace(/\s+$/, ""); };
  function run(id, cap, src, stdin, fs) { var r = { id: id, cap: cap, src: src, stdin: stdin || "" }; if (fs) r.fs = fs; return { run: r }; }
  function page(t) { return { page: t }; }
  function cs(cap, src) { return { code: { lang: "csharp", cap: cap, src: src } }; }
  function py(cap, src) { return { code: { lang: "python", cap: cap, src: src } }; }
  function out(src) { return { code: { lang: "text", cap: "what it printed", src: src } }; }
  function pick(r, list) { return list[r(list.length)]; }
  function some(r, n, lo, hi) { var o = []; for (var i = 0; i < n; i++) o.push(lo + r(hi - lo + 1)); return o; }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(s); }, msg: msg }; }
  function ftxt(x, y, t, o) { o = o || {}; return { text: [x, y], t: t, size: o.size || 11.5, c: o.c || "text2", b: !!o.b, pos: o.pos || "c" }; }
  function box(x0, y0, x1, y1, c, a) { return { poly: [[x0, y0], [x0, y1], [x1, y1], [x1, y0]], fill: c || "accent", alpha: a == null ? 0.35 : a, c: c || "accent", w: 1.4 }; }
  function rule(x0, y0, x1, y1, c, w, dash) { return { line: [[x0, y0], [x1, y1]], c: c || "muted", w: w || 1.3, dash: dash }; }

  /* ================================================================
     PA2.5 Many variables with seaborn
     ================================================================ */
  var GARDEN = "tray,soil,light,w1,w2,w3,w4\n1,clay,sun,3.9,5.2,7.1,9.3\n2,clay,sun,4.6,6.8,8.6,10.3\n3,clay,sun,4.1,6.3,8.4,10.2\n4,clay,sun,3.7,5.5,7.2,9.2\n" +
    "5,clay,shade,2.9,3.9,5.1,6.5\n6,clay,shade,3.5,5.2,6.8,8.5\n7,clay,shade,3.8,4.9,6.3,7.5\n8,clay,shade,3.5,5.4,6.7,8.3\n9,loam,sun,6.3,10.2,14.4,18.4\n" +
    "10,loam,sun,5.3,8.3,11.8,15.0\n11,loam,sun,4.6,7.6,10.5,13.8\n12,loam,sun,4.3,6.6,8.9,11.2\n13,loam,shade,4.2,7.1,9.4,12.0\n14,loam,shade,4.5,6.8,9.4,11.9\n" +
    "15,loam,shade,3.8,6.2,8.9,11.2\n16,loam,shade,4.3,6.6,8.6,10.9\n17,sand,sun,4.4,7.2,9.9,12.9\n18,sand,sun,4.4,6.7,9.0,11.4\n19,sand,sun,3.6,5.6,7.5,9.3\n" +
    "20,sand,sun,3.8,5.7,7.5,9.3\n21,sand,shade,3.5,4.6,6.1,7.3\n22,sand,shade,3.3,4.8,6.6,7.8\n23,sand,shade,4.4,5.8,7.6,9.3\n24,sand,shade,3.5,5.1,7.2,8.7\n";
  var G = { "garden.csv": GARDEN };
  var LONG = "import pandas as pd\n\ng = pd.read_csv(\"garden.csv\")\nlong = g.melt(id_vars=[\"tray\", \"soil\", \"light\"],\n              var_name=\"week\", value_name=\"height\")\nlong[\"week\"] = long[\"week\"].str[1:].astype(int)\n";

  var SRC_rel = "import matplotlib.pyplot as plt\nimport pandas as pd\nimport seaborn as sns\n\ng = pd.read_csv(\"garden.csv\")\nlong = g.melt(id_vars=[\"tray\", \"soil\", \"light\"], var_name=\"week\",\n              value_name=\"height\")\nlong[\"week\"] = long[\"week\"].str[1:].astype(int)\n\ngrid = sns.relplot(data=long, x=\"week\", y=\"height\", hue=\"light\",\n                   col=\"soil\", kind=\"line\", errorbar=None, height=3)\ngrid.set_axis_labels(\"week\", \"height (cm)\")\ngrid.savefig(\"panels.png\")\nprint([ax.get_title() for ax in grid.axes.flat])\nprint([float(v) for v in grid.axes.flat[0].get_ylim()] ==\n      [float(v) for v in grid.axes.flat[2].get_ylim()])\nprint([t.get_text() for t in grid.legend.get_texts()])\nplt.close(\"all\")";
  var OUT_rel = "['soil = clay', 'soil = loam', 'soil = sand']\nTrue\n['sun', 'shade']";
  var SRC_wrap = "import matplotlib.pyplot as plt\nimport pandas as pd\nimport seaborn as sns\n\ng = pd.read_csv(\"garden.csv\")\ngrid = sns.displot(data=g, x=\"w4\", col=\"soil\", col_wrap=2,\n                   binwidth=2, height=2.5)\nprint(grid.axes.shape)\nprint([ax.get_title() for ax in grid.axes.flat])\nplt.close(\"all\")";
  var OUT_wrap = "(3,)\n['soil = clay', 'soil = loam', 'soil = sand']";
  var SRC_box = "import matplotlib.pyplot as plt\nimport pandas as pd\nimport seaborn as sns\n\ng = pd.read_csv(\"garden.csv\")\nax = sns.boxplot(data=g, x=\"soil\", y=\"w4\")\nax.set_ylabel(\"height at week 4 (cm)\")\nax.figure.savefig(\"box.png\")\nprint([t.get_text() for t in ax.get_xticklabels()])\nfor line in ax.lines:\n    if line.get_marker() == \"o\" and len(line.get_ydata()):\n        print(\"dots:\", [float(v) for v in line.get_ydata()])\nplt.close(\"all\")\n\nax = sns.violinplot(data=g, x=\"soil\", y=\"w4\", cut=0, inner=\"quart\")\nlow, high = ax.dataLim.intervaly\nprint(float(low), float(high))\nplt.close(\"all\")";
  var OUT_box = "['clay', 'loam', 'sand']\ndots: [12.9]\n6.5 18.4";
  var SRC_heat = "import matplotlib.pyplot as plt\nimport pandas as pd\nimport seaborn as sns\n\ng = pd.read_csv(\"garden.csv\")\ngrid = g.pivot_table(index=\"soil\", columns=\"light\", values=\"w4\")\nax = sns.heatmap(grid, annot=True, fmt=\".1f\", cmap=\"viridis\",\n                 cbar_kws={\"label\": \"mean height (cm)\"})\nax.figure.savefig(\"heat.png\")\nprint([t.get_text() for t in ax.texts])\nprint([t.get_text() for t in ax.get_yticklabels()])\nplt.close(\"all\")";
  var OUT_heat = "['7.7', '9.8', '11.5', '14.6', '8.3', '10.7']\n['clay', 'loam', 'sand']";

  /* the numbers the figures draw, from the programs below */
  var LINES = { clay: { sun: [4.08, 5.95, 7.82, 9.75], shade: [3.42, 4.85, 6.22, 7.70] },
    loam: { sun: [5.12, 8.18, 11.40, 14.60], shade: [4.20, 6.68, 9.07, 11.50] },
    sand: { sun: [4.05, 6.30, 8.48, 10.73], shade: [3.68, 5.07, 6.88, 8.28] } };
  var PANELS = (function () {
    var it = [];
    ["clay", "loam", "sand"].forEach(function (s, p) {
      var x = p * 210, px = function (i) { return x + 40 + i * 52; }, py_ = function (v) { return 186 - v * 9.4; };
      it.push(ftxt(x + 118, 16, "soil = " + s, { b: true, c: "text" }), rule(x + 30, 186, x + 210, 186), rule(x + 30, 30, x + 30, 186));
      [0, 5, 10, 15].forEach(function (v) { if (p === 0) it.push(ftxt(x + 24, py_(v), String(v), { pos: "w", c: "muted", size: 10.5 })); });
      [1, 2, 3, 4].forEach(function (w, i) { it.push(ftxt(px(i), 200, String(w), { size: 10.5 })); });
      [["sun", "accent", null], ["shade", "accent2", "5 4"]].forEach(function (l) {
        var v = LINES[s][l[0]];
        for (var i = 1; i < 4; i++) it.push(rule(px(i - 1), py_(v[i - 1]), px(i), py_(v[i]), l[1], 2.4, l[2]));
      });
    });
    it.push(ftxt(320, 217, "week (solid line: sun, dashed: shade)", { c: "muted" }));
    return { fig: { w: 640, h: 228, items: it, cap: "Made-up seedlings: mean height in cm each week. One panel per soil, one shared height scale, so the panels can be compared." } };
  })();
  var BOXES = (function () {
    var y = function (v) { return 196 - (v - 5) * 11.5; }, it = [rule(44, 196, 430, 196), rule(44, 36, 44, 196)];
    [6, 9, 12, 15, 18].forEach(function (v) { it.push(ftxt(38, y(v), String(v), { pos: "w", c: "muted", size: 10.5 })); });
    [["clay", 6.5, 8.1, 8.85, 9.53, 10.3, []], ["loam", 10.9, 11.2, 11.95, 14.1, 18.4, []], ["sand", 7.3, 8.48, 9.3, 9.83, 11.4, [12.9]]].forEach(function (b, i) {
      var cx = 110 + i * 130;
      it.push(rule(cx, y(b[1]), cx, y(b[2]), "text2"), rule(cx, y(b[4]), cx, y(b[5]), "text2"),
        rule(cx - 16, y(b[1]), cx + 16, y(b[1]), "text2"), rule(cx - 16, y(b[5]), cx + 16, y(b[5]), "text2"),
        box(cx - 30, y(b[2]), cx + 30, y(b[4])), rule(cx - 30, y(b[3]), cx + 30, y(b[3]), "text", 2.4), ftxt(cx, 212, b[0]));
      b[6].forEach(function (v) { it.push({ pt: [cx, y(v)], c: "accent2", r: 4 }, ftxt(cx + 9, y(v), String(v), { pos: "e" })); });
    });
    return { fig: { w: 460, h: 224, items: it, cap: "Made-up heights at week 4, cm, eight trays a soil. Box: the middle half. Line in it: the median. Dot: a value far from the rest." } };
  })();
  var HEAT = (function () {
    var it = [ftxt(150, 16, "shade", { c: "text" }), ftxt(270, 16, "sun", { c: "text" })];
    [["clay", "7.7", "9.8"], ["loam", "11.5", "14.6"], ["sand", "8.3", "10.7"]].forEach(function (row, i) {
      var y = 30 + i * 44;
      it.push(ftxt(80, y + 22, row[0], { pos: "w", c: "text" }));
      [1, 2].forEach(function (j) {
        var x = 90 + (j - 1) * 120, a = 0.08 + 0.55 * (Number(row[j]) - 7) / 8;
        it.push(box(x, y, x + 116, y + 40, "accent", a), ftxt(x + 58, y + 20, row[j], { c: "text", b: true }));
      });
    });
    return { fig: { w: 340, h: 168, items: it, cap: "Made-up mean height at week 4, cm. A stronger colour means a taller mean." } };
  })();

  K.add({ concepts: {
    "da-longform": { name: "Long data for plotting", lesson: "PA2.5", about: "one row for each measurement" },
    "da-multiples": { name: "Small multiples", lesson: "PA2.5", about: "one panel a group, on shared scales" },
    "da-compare": { name: "Comparing spreads", lesson: "PA2.5", about: "box, violin, heat map or table" }
  } });

  K.lesson("PA2.5", {
    notes: [
      page("The problem it solves"),
      { ul: [ "One line or one bar chart answers a question about one thing.", "Real tables have several: soil, light, week and height, all at once.", "**seaborn** is a drawing library on top of matplotlib. It takes a table and column names, and does the splitting for you.", "It does not run in this app: its programs are shown with real output. Run them on your own computer after `pip install seaborn`." ] },
      page("Core idea"),
      { ul: [
        "**Long data** has one row for each measurement, with columns that say what it is.",
        "You then say which column goes across, which goes up, which sets the colour (`hue`) and which splits into panels (`col`).",
        "The lessons here use `garden.csv`: made-up seedlings, three soils, sun or shade, eight trays a soil, heights in cm at weeks 1 to 4."
      ] },
      run("wide", "the file as it arrives: one column a week", P`
import pandas as pd

g = pd.read_csv("garden.csv")
print(g.shape)
print(g.head(3).to_string(index=False))`, "", G),
      run("long", "melt: the week becomes a column", LONG + "print(long.shape)\nprint(long.head(3).to_string(index=False))", "", G),
      { ul: [ "Wide: 24 rows, and the week is hidden in the column names.", "Long: 96 rows (24 trays × 4 weeks), and `week` is a column you can name.", "`str[1:]` cuts the `w` off, then `astype(int)` makes a number." ] },
      cs("the C# you know: group a list of records by two things", "var means = rows.GroupBy(r => (r.Soil, r.Light, r.Week))\n                .Select(g => (g.Key, Height: g.Average(r => r.Height)));"),
      py("panels.py: one panel a soil, one line a light", SRC_rel),
      out(OUT_rel),
      PANELS,
      run("panel-numbers", "what each line in each panel shows", LONG + "means = long.pivot_table(index=[\"soil\", \"light\"], columns=\"week\",\n                         values=\"height\")\nprint(means.round(2).to_string())", "", G),
      { ul: [
        "Each row of this table is one line in one panel.",
        "Each number is the **mean** of four trays. seaborn takes the mean for you when several rows share an x.",
        "By default seaborn also shades a 95% interval round the mean, found by random resampling. `errorbar=None` turns it off."
      ] },
      page("Rules"),
      { ul: [
        "`data=` is the table; `x=`, `y=`, `hue=` and `col=` are **column names**, spelled exactly.",
        "`hue` colours the groups in one panel. `col` makes a panel for each group, side by side. `row` stacks them.",
        "These repeated panels are called **small multiples**. They share their scales by default.",
        "`col_wrap=2` starts a new line after two panels. It cannot be used with `row`.",
        "Keep `hue` to a few groups. Split into panels instead of piling on colours."
      ] },
      run("count", "how many panels, how many lines", LONG + "print(long[\"soil\"].nunique(), \"panels\")\nprint(long[\"light\"].nunique(), \"lines in each\")\nprint(long.groupby([\"soil\", \"light\", \"week\"]).size().unique().tolist())", "", G),
      py("wrap.py: three panels, two to a line", SRC_wrap),
      out(OUT_wrap),
      { ul: [ "`displot` draws how values are spread, here as bars of counts (a histogram).", "`relplot`, `displot` and `catplot` make a whole grid. `lineplot`, `boxplot` and `heatmap` draw on one axes." ] },
      page("Variations"),
      { h: "A box for each group" },
      { ul: [
        "A **box plot** shows the middle half of the values as a box, from the lower quartile to the upper.",
        "The line inside is the median.",
        "The **whiskers** reach the last values within 1.5 box heights of the box. Values beyond are drawn as dots."
      ] },
      run("five", "the numbers behind one box", P`
import pandas as pd

g = pd.read_csv("garden.csv")
x = g.loc[g["soil"] == "sand", "w4"]
q1, median, q3 = x.quantile([0.25, 0.5, 0.75])
reach = 1.5 * (q3 - q1)
inside = x[x.between(q1 - reach, q3 + reach)]
print("box", round(q1, 2), round(median, 2), round(q3, 2))
print("whiskers", inside.min(), inside.max())
print("dots", x[~x.between(q1 - reach, q3 + reach)].tolist())`, "", G),
      py("box.py: a box and a violin for each soil", SRC_box),
      out(OUT_box),
      BOXES,
      { ul: [
        "A **violin plot** draws the shape of the spread: wider where values are more common.",
        "The shape is a smooth estimate. `cut=0` stops it at the smallest and largest values.",
        "With only eight values a group, a smooth shape suggests more detail than you have."
      ] },
      { h: "A heat map of a pivot table" },
      run("pivot", "two groups across and down, one number each", P`
import pandas as pd

g = pd.read_csv("garden.csv")
grid = g.pivot_table(index="soil", columns="light", values="w4")
print(grid.round(2).to_string())`, "", G),
      py("heat.py: the same table as colours", SRC_heat),
      out(OUT_heat),
      HEAT,
      { ul: [ "A **heat map** colours each cell by its value.", "`annot=True` writes the number in the cell, so nobody has to guess from the colour." ] },
      page("Under the hood"),
      { ul: [ "seaborn groups the long table, works out a summary for each group, then calls matplotlib.", "You can do the grouping yourself with pandas, and check the picture against it." ] },
      run("check", "the mean behind each bar of a bar plot", P`
import pandas as pd

g = pd.read_csv("garden.csv")
print(g.groupby("soil")["w4"].mean().round(2).to_dict())`, "", G),
      { ul: [ "`sns.barplot(data=g, x=\"soil\", y=\"w4\")` draws bars of these heights, each with an error line." ] },
      run("spread", "a mean hides the spread", P`
import pandas as pd

g = pd.read_csv("garden.csv")
s = g.groupby("soil")["w4"].agg(["mean", "min", "max"])
print(s.round(1).to_string())`, "", G),
      page("Pitfalls"),
      { h: "A bracket left open — SyntaxError" },
      run("pit-bracket", "the call never closes", P`
import pandas as pd

g = pd.read_csv("garden.csv")
grid = g.pivot_table(index="soil", values="w4"
print(grid)`, "", G),
      { h: "A column name with a capital — KeyError" },
      run("pit-key", "names are matched exactly", P`
import pandas as pd

g = pd.read_csv("garden.csv")
print(g.groupby("Soil")["w4"].mean())`, "", G),
      { ul: [ "seaborn says `Could not interpret value` for the same slip." ] },
      { h: "pivot with repeats — ValueError" },
      run("pit-pivot", "four trays share each cell", P`
import pandas as pd

g = pd.read_csv("garden.csv")
print(g.pivot(index="soil", columns="light", values="w4"))`, "", G),
      { h: "Weeks left as text" },
      run("pit-text", "text sorts letter by letter", P`
import pandas as pd

long = pd.DataFrame({"week": ["1", "2", "10"], "height": [3, 5, 21]})
print(long.sort_values("week")["week"].tolist())
long["week"] = long["week"].astype(int)
print(long.sort_values("week")["week"].tolist())`),
      { ul: [ "A chart of the sorted table would put week 10 second. Turn the weeks into numbers before you draw." ] },
      { h: "Averaging groups you did not mean to" },
      run("pit-mix", "no hue: sun and shade are mixed", LONG + "print(long.groupby(\"week\")[\"height\"].mean().round(2).tolist())", "", G),
      { ul: [ "No error: one line, the mean of everything. Ask what each point is the mean **of**." ] },
      page("Choosing"),
      { table: { head: ["You want to show", "Use"], rows: [["change over x, by group", "lines with `hue`, panels with `col`"], ["the spread in each group", "box plot; violin if there are many values"], ["one number for two groupings", "a heat map of a pivot table"], ["a few exact numbers", "a table"]] } },
      { ul: [ "Six means are read faster from a small table than from any picture.", "A table is better when the reader needs the exact figures, or there are only a handful.", "A chart is better when the shape matters: a trend, a gap, a value far from the rest." ] },
      page("Connections"),
      { ul: [ "**Back:** PA1.7 `melt` and `pivot_table`; PA2.3 choosing a chart; PA2.4 figures and axes.", "**Next:** PA2.6 uses these to get to know a new table.", "**Maths:** quartiles, outliers and box plots are in A-level Statistics." ] },
      page("Good practice"),
      { ul: [ "Turn the data long once, check its row count, then draw from it.", "Keep shared scales when panels are to be compared.", "Say what each point is: a single value, a mean, or a median.", "Label axes with units, as in PA2.4." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *What each line shows* and *The numbers in a box*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["wide to long", "`df.melt(id_vars=..., var_name=..., value_name=...)`"], ["lines in panels", "`sns.relplot(data=d, x=, y=, hue=, col=, kind=\"line\")`"], ["no shaded interval", "`errorbar=None`"], ["panels on several lines", "`col_wrap=2`"], ["box, violin", "`sns.boxplot`, `sns.violinplot`"], ["heat map", "`sns.heatmap(pivot, annot=True)`"], ["save a grid", "`grid.savefig(\"a.png\")`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import pandas as pd
g = pd.DataFrame({"id": [1, 2], "w1": [3, 4], "w2": [5, 7], "w3": [8, 9]})
long = g.melt(id_vars="id", var_name="week", value_name="height")
print(long.shape)
print(long["week"].tolist()[:3])`, why: "Two rows times three week columns is six rows. melt takes a whole column at a time.", concepts: ["da-longform"] },
        { id: "p2", src: P`
import pandas as pd
d = pd.DataFrame({"soil": ["a", "a", "b", "b", "c"],
                  "light": ["sun", "shade", "sun", "sun", "sun"]})
print(d["soil"].nunique(), "panels")
print(d.groupby("soil")["light"].nunique().tolist(), "lines")`, why: "col=soil makes three panels; a panel has a line for each light it holds.", concepts: ["da-multiples"] },
        { id: "p3", src: P`
import pandas as pd
x = pd.Series([4, 5, 6, 7, 30])
q1, q3 = x.quantile([0.25, 0.75])
top = q3 + 1.5 * (q3 - q1)
print(float(top), x[x <= top].max())`, why: "The quartiles are 5 and 7, so the limit is 10. The whisker stops at 7, and 30 is a dot.", concepts: ["da-compare"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap: make one row for each week of each tray.", src: "import pandas as pd\n\ng = pd.DataFrame({\"tray\": [1], \"w1\": [3], \"w2\": [5]})\nlong = g.@@(id_vars=\"tray\", var_name=\"week\", value_name=\"cm\")\nprint(long[\"cm\"].tolist())", out: "[3, 5]", answer: "melt", concepts: ["da-longform"] } ],
      bug: [ { id: "b1", q: "There should be one mean for each soil and light, four numbers.", src: "import pandas as pd\n\nd = pd.DataFrame({\"soil\": [\"a\", \"a\", \"b\", \"b\"], \"light\": [\"sun\", \"shade\", \"sun\", \"shade\"], \"cm\": [8, 6, 5, 3]})\nprint(d.groupby(\"soil\")[\"cm\"].mean().tolist())", out: "[6.0, 8.0, 3.0, 5.0]", fixedText: "prints the four means, shade before sun", why: "Group by both: d.groupby([\"soil\", \"light\"]).", concepts: ["da-multiples"] } ]
    },
    flashcards: [
      ["What is long data?", "One row for each measurement, with columns saying what it is."],
      ["What do `hue` and `col` do?", "`hue`: colours in one panel. `col`: a panel for each group."],
      ["When seaborn has several rows at one x, what does a line show?", "Their mean, with a 95% interval unless `errorbar=None`."],
      ["What is in the box of a box plot?", "The middle half: lower quartile to upper, with the median."],
      ["Which values are drawn as dots on a box plot?", "Those more than 1.5 box heights beyond the box."],
      ["How do you draw a pivot table as colours, with numbers?", "`sns.heatmap(table, annot=True)`"],
      ["When does a table beat a chart?", "A few numbers that must be read exactly."]
    ],
    quiz: [
      { q: "`melt` on 10 rows with 5 value columns gives how many rows?", opts: ["10", "15", "50", "5"], ans: 2, why: "Each value becomes its own row." },
      { q: "`col=\"town\"` with four towns draws…", opts: ["four panels", "four colours in one panel", "one panel of means", "four separate files"], ans: 0, why: "col splits into panels; hue sets colour." },
      { q: "A violin plot adds to a box plot…", opts: ["the exact value of every row", "the order of the rows", "a test of the difference", "the shape of the spread"], ans: 3, why: "The width shows where values are common." },
      { q: "You have four exact totals to report. Best shown as…", opts: ["a violin plot", "a small table", "a heat map", "four panels"], ans: 1, why: "Few numbers, read exactly." }
    ]
  });

  K.add({ tasks: {
    "PA2.5-lines": { lesson: "PA2.5", title: "What each line shows", tier: "warm-up", minutes: 15, concepts: ["da-longform", "da-multiples"], requires: ["pd-reshape"],
      statement: ["`trials.csv` has the columns `id`, `soil`, `light`, then one column a week: `w1`, `w2` and so on.", "A chart will have a panel for each soil and a line for each light, with the week across. Print the table of means it draws: rows `soil` and `light`, one column a week (numbers, not `w1`), rounded to 1 place, with `to_string()`."],
      fs: { "trials.csv": "id,soil,light,w1,w2\n1,clay,sun,2,4\n2,clay,sun,4,8\n3,clay,shade,1,3\n4,loam,sun,5,9\n5,loam,shade,3,6\n" },
      starter: "import pandas as pd\n\ng = pd.read_csv(\"trials.csv\")\n",
      examples: [{ stdin: "", out: "week          1    2\nsoil light          \nclay shade  1.0  3.0\n     sun    3.0  6.0\nloam shade  3.0  6.0\n     sun    5.0  9.0" }],
      hidden: [{ stdin: "", fs: { "trials.csv": "id,soil,light,w1,w2,w3\n1,sand,sun,1,2,30\n2,sand,sun,2,3,31\n3,sand,sun,2,3,31\n" }, out: "week          1    2     3\nsoil light                \nsand sun    1.7  2.7  30.7" }],
      hints: ["melt with id_vars=[\"id\", \"soil\", \"light\"], var_name=\"week\".", "long[\"week\"].str[1:].astype(int) turns w10 into 10.", "pivot_table(index=[\"soil\", \"light\"], columns=\"week\", values=...) takes the means."],
      answer: P`
import pandas as pd

g = pd.read_csv("trials.csv")
long = g.melt(id_vars=["id", "soil", "light"], var_name="week",
              value_name="height")
long["week"] = long["week"].str[1:].astype(int)
table = long.pivot_table(index=["soil", "light"], columns="week",
                         values="height")
print(table.round(1).to_string())` },
    "PA2.5-box": { lesson: "PA2.5", title: "The numbers in a box", tier: "core", minutes: 20, concepts: ["da-compare"], requires: ["pd-groupby"],
      statement: ["`times.csv` has the columns `route` and `minutes`. For each route, in alphabetical order, work out what its box plot draws.", "Print one line a route: the name, the median (1 place), the bottom and top of the whiskers, and the list of dots in increasing order. Use pandas `quantile` and whiskers of 1.5 box heights.", "For example: `bus 12.0 9 14 [30]`."],
      fs: { "times.csv": "route,minutes\nbus,9\nbus,11\nbus,12\nbus,14\nbus,30\nbike,15\nbike,16\nbike,18\nbike,17\n" },
      starter: "import pandas as pd\n\ndf = pd.read_csv(\"times.csv\")\n",
      examples: [{ stdin: "", out: "bike 16.5 15 18 []\nbus 12.0 9 14 [30]" }],
      hidden: [{ stdin: "", fs: { "times.csv": "route,minutes\nx,1\nx,20\nx,21\nx,22\nx,23\nx,60\ny,5\ny,5\ny,5\ny,6\n" }, out: "x 21.5 20 23 [1, 60]\ny 5.0 5 5 [6]" }],
      hints: ["for name, x in df.groupby(\"route\")[\"minutes\"]: gives each group, sorted by name.", "The limits are q1 - 1.5 * (q3 - q1) and q3 + 1.5 * (q3 - q1).", "x[x.between(lo, hi)] is inside; x[~x.between(lo, hi)] gives the dots; sorted(....tolist()) orders them."],
      answer: P`
import pandas as pd

df = pd.read_csv("times.csv")
for name, x in df.groupby("route")["minutes"]:
    q1, median, q3 = x.quantile([0.25, 0.5, 0.75])
    reach = 1.5 * (q3 - q1)
    keep = x.between(q1 - reach, q3 + reach)
    print(name, f"{median:.1f}", x[keep].min(), x[keep].max(),
          sorted(x[~keep].tolist()))` }
  } });

  K.add({ cards: {
    "pa25-long": { lesson: "PA2.5", kind: "predict", concepts: ["da-longform"], vary: function (r) {
      var n = 2 + r(3), w = 2 + r(3), cols = [], i;
      for (i = 1; i <= w; i++) cols.push("\"w" + i + "\": " + JSON.stringify(some(r, n, 1, 20)));
      return { prompt: "What shape does this print?", src: "import pandas as pd\n\ng = pd.DataFrame({\"id\": list(range(" + n + ")),\n                  " + cols.join(",\n                  ") + "})\nprint(g.melt(id_vars=\"id\").shape)",
        why: n + " rows × " + w + " value columns = " + n * w + " rows, in 3 columns: id, variable, value." }; } },
    "pa25-panels": { lesson: "PA2.5", kind: "write", concepts: ["da-multiples"], vary: function (r) {
      var by = pick(r, [["town", ["York", "Hull", "Bath"]], ["soil", ["clay", "loam", "sand"]], ["shop", ["north", "south", "east"]]]);
      var k = 2 + r(2), rows = [], seen = [];
      for (var i = 0; i < 5 + r(3); i++) { var v = by[1][i < k ? i : r(k)]; rows.push("\"" + v + "\""); if (seen.indexOf(v) < 0) seen.push(v); }
      var head = "import pandas as pd\n\ndf = pd.DataFrame({\"" + by[0] + "\": [" + rows.join(", ") + "]})\n";
      return { prompt: "A chart will use `col=\"" + by[0] + "\"`. Print the number of panels it will draw.", starter: head,
        cases: [{ stdin: "", out: String(seen.length) }], rules: [uses(/nunique|unique|value_counts|groupby/, "Ask the column how many groups it has.")],
        answer: head + "print(df[\"" + by[0] + "\"].nunique())" }; } },
    "pa25-box": { lesson: "PA2.5", kind: "write", concepts: ["da-compare"], vary: function (r) {
      var a = 10 + r(20), xs = [a, a + 1, a + 2, a + 3, a + 30 + r(20)];
      var head = "import pandas as pd\n\nx = pd.Series([" + xs.join(", ") + "])\n";
      return { prompt: "Print the list of values a box plot of `x` would draw as dots (more than 1.5 box heights outside the box).", starter: head,
        cases: [{ stdin: "", out: "[" + xs[4] + "]" }], rules: [uses(/quantile/, "Use quantile for the quartiles.")],
        answer: head + "q1, q3 = x.quantile([0.25, 0.75])\nreach = 1.5 * (q3 - q1)\nprint(x[~x.between(q1 - reach, q3 + reach)].tolist())" }; } }
  } });

  /* ================================================================
     PA2.6 Exploring a new dataset
     ================================================================ */
  var REPAIRS = "id,date,category,age,minutes,cost,fixed\n101,2026-01-10,bike,1,40,6.1,yes\n102,2026-01-10,toaster,5,38,2.4,no\n103,2026-01-10,lamp,4,29,,yes\n" +
    "104,2026-01-10,lamp,1,20,2.1,yes\n105,2026-01-24,Toaster,6,31,3.8,no\n106,2026-01-24,toaster,8,48,3.8,no\n107,2026-01-24,bike,15,42,7.1,yes\n" +
    "108,2026-01-24,lamp,999,21,0.5,no\n109,2026-02-07,toaster,9,67,3.7,yes\n110,2026-02-07,radio,12,52,,yes\n111,2026-02-07,bike,8,27,7.7,yes\n" +
    "112,2026-02-07,toaster,,48,5.3,no\n113,2026-02-21,bike,16,61,3.4,yes\n114,2026-02-21,radio,15,53,3.0,yes\n115,2026-02-21,radio,12,66,1.4,no\n" +
    "115,2026-02-21,radio,12,66,1.4,no\n116,2026-03-07,bike,10,43,6.1,yes\n117,2026-03-07,toaster,8,44,2.2,no\n118,2026-03-07,radio ,8,44,0.6,no\n" +
    "119,2026-03-07,bike,12,43,2.9,yes\n120,2026-03-21,radio,20,62,1.4,no\n121,2026-03-21,bike,9,33,,yes\n122,2026-03-21,toaster,7,43,1.1,yes\n" +
    "123,2026-03-21,radio,,74,3.5,yes\n124,2026-04-04,lamp,1,32,3.2,yes\n125,2026-04-04,lamp,9,26,4.4,yes\n126,2026-04-04,lamp,1,12,,no\n" +
    "127,2026-04-04,bike,11,48,3.7,no\n128,2026-04-18,radio,21,69,1.9,no\n129,2026-04-18,bike,5,44,3.6,no\n130,2026-04-18,toaster,5,54,0.0,no\n";
  var R = { "repairs.csv": REPAIRS };
  var CLEAN = "import pandas as pd\n\ndf = pd.read_csv(\"repairs.csv\", parse_dates=[\"date\"])\ndf = df.drop_duplicates().copy()\ndf[\"category\"] = df[\"category\"].str.strip().str.lower()\ndf.loc[df[\"age\"] > 100, \"age\"] = None\n";
  var NOISE = "import numpy as np\nimport pandas as pd\n\nrng = np.random.default_rng(2)\nnames = [f\"x{i}\" for i in range(40)]\nt = pd.DataFrame(rng.normal(size=(60, 40)).round(2), columns=names)\ny = pd.Series(rng.normal(size=60).round(2))\n";

  K.add({ concepts: {
    "da-order": { name: "An order of work", lesson: "PA2.6", about: "rows, types, gaps, ranges, columns, pairs" },
    "da-overview": { name: "An overview function", lesson: "PA2.6", about: "the same first look at any table" },
    "da-holdout": { name: "Keeping rows back", lesson: "PA2.6", about: "test an idea on rows that did not suggest it" }
  } });

  K.lesson("PA2.6", {
    notes: [
      page("The problem it solves"),
      { ul: [ "Someone hands you a table you have never seen.", "Starting with a chart or an average is tempting, and often wrong: one bad value can spoil both.", "**Exploring** means getting to know the table first, in an order that catches trouble early." ] },
      page("Core idea"),
      { table: { head: ["Step", "The question"], rows: [["1. rows", "What is one row? Can it repeat?"], ["2. shape and types", "How big, and what is each column?"], ["3. gaps", "What is missing?"], ["4. ranges", "Is any value impossible?"], ["5. one column at a time", "What is common, what is rare?"], ["6. pairs", "What seems to go together?"], ["7. next questions", "What would you need to check?"]] } },
      { ul: [
        "Write down what you find as you go.",
        "The lesson uses `repairs.csv`: a made-up log from a repair café, where volunteers fix broken things.",
        "Columns: `id`, `date`, `category`, `age` of the item in years, `minutes` spent, `cost` of parts in pounds, `fixed` yes or no."
      ] },
      run("row", "step 1: what is a row?", P`
import pandas as pd

df = pd.read_csv("repairs.csv", parse_dates=["date"])
print(df.head(3).to_string(index=False))
print(len(df), "rows,", df["id"].nunique(), "different ids")
print(df.duplicated().sum(), "repeated row")`, "", R),
      { ul: [ "One row should be one repair. There is one row more than there are ids, so one repair is written twice." ] },
      run("types", "steps 2 and 3: shape, types and what is missing", P`
import pandas as pd

df = pd.read_csv("repairs.csv", parse_dates=["date"])
print(df.shape)
print(df.dtypes.astype(str).to_string())
gaps = df.isna().sum()
print(gaps[gaps > 0].to_string())
print((df.isna().mean() * 100).round(1)[gaps > 0].to_dict())`, "", R),
      { ul: [ "`age` is `float64` although ages are whole: a sign of gaps." ] },
      { ul: [ "`isna().mean()` is the share of each column that is missing." ] },
      run("ranges", "step 4: lowest, middle and highest", P`
import pandas as pd

df = pd.read_csv("repairs.csv", parse_dates=["date"])
nums = df[["age", "minutes", "cost"]]
print(nums.describe().loc[["count", "min", "50%", "max"]].to_string())
print(df["date"].min().date(), "to", df["date"].max().date())`, "", R),
      { ul: [ "An item 999 years old is not an age. It is often typed to mean \"not known\".", "Ask who made the file before you decide. Here it becomes a gap." ] },
      run("values", "step 5: one column at a time, in words", P`
import pandas as pd

df = pd.read_csv("repairs.csv", parse_dates=["date"])
print(df["category"].value_counts().to_dict())
print(df["fixed"].value_counts().to_dict())`, "", R),
      { ul: [ "`Toaster`, and `radio` with a space, are being counted as new categories." ] },
      run("clean", "mend what you found, and count again", CLEAN + "print(df.shape)\nprint(df[\"category\"].value_counts().to_dict())\nprint(int(df[\"age\"].isna().sum()), \"ages unknown\")", "", R),
      { h: "Numbers: middle and spread" },
      run("middle", "step 5: one column at a time, in numbers", CLEAN + "print(df[\"minutes\"].quantile([0, 0.25, 0.5, 0.75, 1]).to_string())\nprint(\"mean age\", round(df[\"age\"].mean(), 1), \"median\", df[\"age\"].median())", "", R),
      page("Rules"),
      { ul: [
        "Look before you change anything, and never edit the original file.",
        "Count rows before and after each cleaning step.",
        "A gap is not a zero.",
        "Read counts beside shares: 2 of 3 is not the same news as 200 of 300.",
        "A pattern is a **question**, not yet a finding."
      ] },
      run("pairs", "step 6: words against words and numbers", CLEAN + "g = df.groupby(\"category\")\nprint(g[\"minutes\"].median().to_string())\nprint(pd.crosstab(df[\"category\"], df[\"fixed\"]).to_string())", "", R),
      { ul: [ "`crosstab` counts the rows for each pair of values.", "Radios take longest. Toasters are fixed least often: 2 of 8." ] },
      run("corr", "step 6: numbers against numbers", CLEAN + "print(df[[\"age\", \"minutes\", \"cost\"]].corr().round(2).to_string())", "", R),
      { ul: [
        "A **correlation** runs from −1 to 1. Near 0 means no straight-line link.",
        "Age and minutes go together (0.71). That does not show that age **causes** the extra time: radios are both older and slower here."
      ] },
      page("Variations"),
      { h: "A first look you can reuse" },
      run("overview", "one function for steps 2, 3 and part of 5", CLEAN + "\ndef overview(t):\n    return pd.DataFrame({\"type\": t.dtypes.astype(str),\n                         \"gaps\": t.isna().sum(),\n                         \"distinct\": t.nunique()})\n\nprint(overview(df).to_string())", "", R),
      { ul: [
        "`nunique()` counts the different values, not counting gaps.",
        "A column with one different value tells you nothing. A column with as many as the rows is probably an id.",
        "Return a table rather than printing inside, so you can sort it or test it."
      ] },
      { h: "Writing it down" },
      { ul: [
        "Keep short notes beside the code: what a row is, what you changed and why, what is odd, what to ask next.",
        "For this file: one repeat dropped, two category spellings joined, one age of 999 made a gap. Next: who writes the log, and is `cost` blank when nothing was bought?"
      ] },
      page("Under the hood"),
      { h: "Search hard enough and something turns up" },
      { ul: [ "Below, `y` and forty columns are **random noise**. Nothing is linked to anything.", "Pick the column with the strongest correlation on the first 30 rows." ] },
      run("search", "the best of forty, then on the 30 rows kept back", NOISE + "r = t.iloc[:30].corrwith(y.iloc[:30])\nbest = r.abs().idxmax()\nprint(\"first half:\", best, round(float(r[best]), 2))\nprint(\"kept back: \", best, round(float(t[best].iloc[30:].corr(y.iloc[30:])), 2))"),
      { ul: [
        "On the rows that chose it, the column looked strong. On new rows the link is gone.",
        "The rows that gave you an idea cannot also test it.",
        "Keep some rows back before you look, or collect new ones. PA3.2 counts this problem properly."
      ] },
      run("split", "choose the halves at random, not by order", P`
import numpy as np
import pandas as pd

df = pd.DataFrame({"id": range(1, 11)})
order = np.random.default_rng(0).permutation(len(df))
explore = df.iloc[order[:5]]
keep = df.iloc[order[5:]]
print(sorted(explore["id"].tolist()))
print(sorted(keep["id"].tolist()))`),
      { ul: [ "A table is often sorted by date or group, so its first half is not like its second." ] },
      page("Pitfalls"),
      { h: "A quote left out inside an f-string — SyntaxError" },
      run("pit-quote", "the quote after n is missing", P`
import pandas as pd

df = pd.DataFrame({"n": [1, 2]})
print(f"total: {df["n].sum()}")`),
      { h: "A mean of words — TypeError" },
      run("pit-mean", "category has no average", P`
import pandas as pd

df = pd.read_csv("repairs.csv")
print(df["category"].mean())`, "", R),
      { h: "Correlating the whole table — ValueError" },
      run("pit-corr", "words cannot be correlated", P`
import pandas as pd

df = pd.read_csv("repairs.csv")
print(df.corr())`, "", R),
      { ul: [ "Choose the number columns, or pass `numeric_only=True`. That also includes `id`, which means nothing as a number." ] },
      { h: "An impossible value in the mean" },
      run("pit-999", "one 999 among small ages", P`
import pandas as pd

df = pd.read_csv("repairs.csv")
print(round(df["age"].mean(), 1), df["age"].median())`, "", R),
      { h: "Yes of nothing" },
      run("pit-share", "a share without its count", P`
import pandas as pd

df = pd.DataFrame({"kind": ["kettle", "lamp", "lamp", "lamp", "lamp"],
                   "fixed": [True, True, True, False, True]})
print(df.groupby("kind")["fixed"].agg(["mean", "count"]).to_string())`),
      { ul: [ "Kettles are fixed 100% of the time: one kettle." ] },
      page("Choosing"),
      { table: { head: ["A column that holds", "Look with"], rows: [["a few different words", "`value_counts()`"], ["numbers", "`describe()`, quantiles, a histogram"], ["dates", "`min()`, `max()`, counts by month"], ["an id", "`nunique()` against `len`"], ["two kinds of word", "`crosstab`"]] } },
      { ul: [ "Draw a picture (PA2.3 to PA2.5) once the types and ranges are right." ] },
      page("Connections"),
      { ul: [ "**Back:** PA1.5 cleaning; PA1.6 grouping; PA2.5 comparing groups.", "**Next:** PA2.7 does the whole job on a weather record.", "**Later:** PA3 asks how sure you can be about a difference.", "**Maths:** correlation and sampling are in A-level Statistics." ] },
      page("Good practice"),
      { ul: [ "Follow the same order every time, so you skip nothing.", "Note each change with the number of rows it touched.", "Say which findings are only hunches.", "Keep rows back before looking, if you mean to test something." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *A first look* and *Explore, then check*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["repeated rows", "`df.duplicated().sum()`"], ["gaps, as counts", "`df.isna().sum()`"], ["different values", "`df.nunique()`"], ["spread of numbers", "`df.describe()`"], ["counts of pairs", "`pd.crosstab(a, b)`"], ["links between numbers", "`df[cols].corr()`"], ["a random order", "`rng.permutation(len(df))`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import pandas as pd
df = pd.DataFrame({"a": [1, 1, 2], "b": ["x", "x", None]})
print(df.duplicated().sum())
print(df.nunique().to_dict())
print(df.isna().sum().to_dict())`, why: "One row repeats an earlier one. nunique does not count the gap.", concepts: ["da-overview", "da-order"] },
        { id: "p2", src: P`
import pandas as pd
s = pd.Series([2, 3, 4, 999])
print(s.median(), s.mean())`, why: "The median is halfway between 3 and 4. The 999 drags the mean far up.", concepts: ["da-order"] },
        { id: "p3", src: P`
import pandas as pd
df = pd.DataFrame({"n": [1, 2, 3, 4, 5, 6]})
first, rest = df.iloc[::2], df.iloc[1::2]
print(first["n"].tolist(), rest["n"].tolist())`, why: "Every other row from position 0, then from position 1: two sets with no row in both.", concepts: ["da-holdout"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap: count the different values in each column.", src: "import pandas as pd\n\ndf = pd.DataFrame({\"a\": [1, 1, 2], \"b\": [5, 6, 7]})\nprint(df.@@().to_dict())", out: "{'a': 2, 'b': 3}", answer: "nunique", concepts: ["da-overview"] } ],
      bug: [ { id: "b1", q: "The idea should be checked on the rows that did not suggest it.", src: "import pandas as pd\n\ndf = pd.DataFrame({\"n\": [9, 8, 1, 2]})\nexplore = df.iloc[:2]\ncheck = df.iloc[:2]\nprint(check[\"n\"].tolist())", out: "[1, 2]", fixedText: "prints the last two rows", why: "check should be df.iloc[2:].", concepts: ["da-holdout"] } ]
    },
    flashcards: [
      ["First question about a new table?", "What is one row, and can it repeat?"],
      ["The order of exploring?", "Rows, shape and types, gaps, ranges, single columns, pairs, next questions."],
      ["A column of 999s among small ages means…", "A code for unknown, most likely. Check, then make it a gap."],
      ["Different values in each column?", "`df.nunique()`"],
      ["Count rows for each pair of words?", "`pd.crosstab(df[\"a\"], df[\"b\"])`"],
      ["Why keep rows back?", "The rows that suggested an idea cannot test it."],
      ["Two columns go together. Does one cause the other?", "Not shown: something else may drive both."]
    ],
    quiz: [
      { q: "You find 40 rows but 38 different ids. First step?", opts: ["delete two of the rows at random", "look at the rows that share an id", "take the mean", "draw a chart"], ans: 1, why: "They may be repeats, or two different things." },
      { q: "You try fifty columns and one correlates well. It is…", opts: ["an idea to test on other rows", "proof that one causes the other", "certainly noise", "a fault in pandas"], ans: 0, why: "The best of many looks good by chance." },
      { q: "`isna().mean()` gives…", opts: ["the mean of the gaps", "the number of gaps", "the share of values missing", "the mean without gaps"], ans: 2, why: "True counts as 1." },
      { q: "A date column loaded as `str`. You should first…", opts: ["sort it as it is", "drop it", "count its letters", "convert it to dates"], ans: 3, why: "Ranges of text are alphabetical." }
    ]
  });

  K.add({ tasks: {
    "PA2.6-look": { lesson: "PA2.6", title: "A first look", tier: "warm-up", minutes: 15, concepts: ["da-overview", "da-order"], requires: ["pd-missing"],
      statement: ["Write `overview(df)`. It returns a DataFrame with one row for each column of `df`, and the columns `type` (the dtype as text), `gaps` and `distinct`.", "`shop.csv` is beside your program. Print the number of repeated rows, then `overview` of the table without them, with `to_string()`."],
      fs: { "shop.csv": "item,price,sold\npen,0.5,10\npad,,4\npen,0.5,10\nink,3.0,4\n" },
      starter: "import pandas as pd\n\ndef overview(df):\n    pass\n",
      examples: [{ stdin: "", out: "1\n          type  gaps  distinct\nitem       str     0         3\nprice  float64     1         2\nsold     int64     0         2" }],
      hidden: [{ stdin: "", fs: { "shop.csv": "city,n\nYork,1\nYork,1\nYork,1\n,2\n" }, out: "2\n       type  gaps  distinct\ncity    str     1         1\nn     int64     0         2" }],
      hints: ["df.dtypes.astype(str) gives the type names.", "Build pd.DataFrame from a dictionary of three Series: they line up by column name.", "Count df.duplicated().sum(), then use df.drop_duplicates()."],
      answer: P`
import pandas as pd

def overview(df):
    return pd.DataFrame({"type": df.dtypes.astype(str),
                         "gaps": df.isna().sum(),
                         "distinct": df.nunique()})

df = pd.read_csv("shop.csv")
print(df.duplicated().sum())
print(overview(df.drop_duplicates()).to_string())` },
    "PA2.6-check": { lesson: "PA2.6", title: "Explore, then check", tier: "core", minutes: 20, concepts: ["da-holdout"], requires: ["pd-column"],
      statement: ["`data.csv` has a column `y` and several other number columns.", "Using only the rows in even positions (0, 2, 4…), find the other column with the strongest correlation with `y`, positive or negative. Print its name and that correlation.", "On the next line, print that same column's correlation with `y` on the odd positions. Round both to 2 places: a first line such as `b -0.91`, then a second such as `0.15`."],
      fs: { "data.csv": "a,b,y\n1,5,1\n7,1,2\n3,9,3\n2,9,4\n4,4,5\n8,8,6\n7,2,7\n3,3,8\n" },
      starter: "import pandas as pd\n\ndf = pd.read_csv(\"data.csv\")\n",
      examples: [{ stdin: "", out: "a 0.98\n-0.26" }],
      hidden: [{ stdin: "", fs: { "data.csv": "p,y,q\n4,1,9\n5,2,2\n2,3,8\n2,4,7\n3,5,6\n8,6,1\n1,7,3\n4,9,4\n" }, out: "q -0.98\n0.02" }],
      hints: ["df.iloc[::2] and df.iloc[1::2] are the two halves.", "explore.drop(columns=\"y\").corrwith(explore[\"y\"]) gives one correlation a column.", "r.abs().idxmax() is the name with the strongest, then r[name] keeps its sign."],
      answer: P`
import pandas as pd

df = pd.read_csv("data.csv")
explore, check = df.iloc[::2], df.iloc[1::2]
r = explore.drop(columns="y").corrwith(explore["y"])
name = r.abs().idxmax()
print(name, f"{r[name]:.2f}")
print(f"{check[name].corr(check['y']):.2f}")` }
  } });

  K.add({ cards: {
    "pa26-order": { lesson: "PA2.6", kind: "write", concepts: ["da-order"], vary: function (r) {
      var xs = some(r, 4, 1, 30), bad = pick(r, [999, 9999, -1]);
      xs.splice(r(4), 0, bad);
      var head = "import pandas as pd\n\nage = pd.Series([" + xs.join(", ") + "])\n";
      var good = xs.filter(function (x) { return x >= 0 && x <= 120; });
      return { prompt: "An age below 0 or above 120 is impossible. Print how many values are impossible, then the largest possible one.", starter: head,
        cases: [{ stdin: "", out: "1\n" + Math.max.apply(null, good) }], rules: [uses(/between|>|</, "Test the range.")],
        answer: head + "ok = age.between(0, 120)\nprint((~ok).sum())\nprint(age[ok].max())" }; } },
    "pa26-overview": { lesson: "PA2.6", kind: "predict", concepts: ["da-overview"], vary: function (r) {
      var words = pick(r, [["a", "b", "c"], ["red", "blue", "tan"], ["x", "y", "z"]]), xs = [];
      var n = 4 + r(3);
      for (var i = 0; i < n; i++) xs.push(r(4) === 0 ? "None" : "\"" + words[r(3)] + "\"");
      return { prompt: "What does this print?", src: "import pandas as pd\n\ns = pd.Series([" + xs.join(", ") + "], dtype=\"str\")\nprint(s.nunique(), s.isna().sum(), len(s))",
        why: "nunique counts different values without the gaps; len counts every row." }; } },
    "pa26-hold": { lesson: "PA2.6", kind: "predict", concepts: ["da-holdout"], vary: function (r) {
      var xs = some(r, 6, 1, 50), k = 2 + r(3);
      return { prompt: "What does this print?", src: "import pandas as pd\n\ns = pd.Series([" + xs.join(", ") + "])\nexplore, keep = s.iloc[:" + k + "], s.iloc[" + k + ":]\nprint(explore.max(), keep.max())",
        why: "The first " + k + " rows are explored; the others are kept back for a check." }; } }
  } });

  /* ================================================================
     PA2.7 Project: an open-data report
     ================================================================ */
  /* A made-up weather station, built by whole-number arithmetic so that the
     file is the same everywhere. Values are tenths until they are written. */
  var WEATHER = (function () {
    var seed = 27;
    function noise(k) { seed = (seed * 48271) % 2147483647; return (seed % (2 * k + 1)) - k; }
    function pad(s, n) { s = String(s); while (s.length < n) s = " " + s; return s; }
    function t(v) { return (v / 10).toFixed(1); }
    var TMAX = [65, 70, 95, 124, 158, 186, 208, 204, 176, 134, 94, 70],
      TMIN = [12, 10, 22, 36, 62, 92, 112, 110, 92, 66, 38, 16],
      RAIN = [820, 600, 570, 540, 560, 600, 560, 700, 640, 900, 880, 900],
      SUN = [500, 750, 1100, 1550, 1900, 1850, 1900, 1800, 1350, 950, 600, 450];
    var lines = ["Nowhere Moor (a made-up station, for this lesson)",
      "Monthly weather. --- is missing. * is estimated.",
      "  year  mm   tmax   tmin   af   rain    sun",
      "             degC   degC days     mm  hours"];
    for (var y = 1981; y <= 2025; y++) {
      var warm = Math.floor((y - 1981) / 4), mood = noise(5);
      for (var m = 1; m <= (y === 2025 ? 9 : 12); m++) {
        var hi = TMAX[m - 1] + warm + mood + noise(12), lo = TMIN[m - 1] + warm + mood + noise(10);
        var rain = RAIN[m - 1] + noise(350), sun = SUN[m - 1] + noise(250);
        var af = Math.max(0, Math.floor((45 - lo) / 3));
        var hiText = t(hi) + (noise(30) === 0 ? "*" : "");
        var rainText = noise(150) === 0 ? "---" : t(rain);
        var sunText = y < 1986 ? "---" : t(sun);
        lines.push(pad(y, 6) + pad(m, 4) + pad(hiText, 7) + pad(t(lo), 7) + pad(af, 5) + pad(rainText, 7) + pad(sunText, 7) + (y === 2025 ? "  Provisional" : ""));
      }
    }
    return lines.join("\n") + "\n";
  })();
  var W = { "weather.txt": WEATHER };
  var READ = "import pandas as pd\n\nnames = [\"year\", \"month\", \"tmax\", \"tmin\", \"af\", \"rain\", \"sun\", \"note\"]\ndf = pd.read_csv(\"weather.txt\", sep=r\"\\s+\", skiprows=4, names=names,\n                 na_values=\"---\")\n";
  var LOAD = READ + "for c in [\"tmax\", \"tmin\", \"rain\", \"sun\"]:\n    df[c] = pd.to_numeric(df[c].astype(\"str\").str.rstrip(\"*\"))\n";
  var ANNUAL = LOAD + "months = df.groupby(\"year\")[\"month\"].count()\nfull = df[df[\"year\"].isin(months[months == 12].index)]\nyears = full.groupby(\"year\")[[\"tmax\", \"tmin\"]].mean()\nyears[\"rain\"] = full.groupby(\"year\")[\"rain\"].sum(min_count=12)\n";
  var SEASONS = LOAD + "month_season = {12: \"winter\", 1: \"winter\", 2: \"winter\",\n                3: \"spring\", 4: \"spring\", 5: \"spring\",\n                6: \"summer\", 7: \"summer\", 8: \"summer\",\n                9: \"autumn\", 10: \"autumn\", 11: \"autumn\"}\ndf[\"season\"] = df[\"month\"].map(month_season)\ndf[\"syear\"] = df[\"year\"] + (df[\"month\"] == 12)\ns = df.groupby([\"syear\", \"season\"])[\"tmax\"].agg([\"mean\", \"count\"])\ns = s[s[\"count\"] == 3].reset_index()\ns[\"decade\"] = s[\"syear\"] // 10 * 10\n";

  var SRC_chart = "import matplotlib.pyplot as plt\n\ndecades = [\"1980s\", \"1990s\", \"2000s\", \"2010s\", \"2020s\"]\nsummer = [20.06, 19.98, 20.33, 20.73, 21.18]\nwinter = [6.86, 6.98, 7.46, 7.48, 7.49]\n\nfig, ax = plt.subplots(figsize=(6, 4))\nfor name, values, mark in [(\"summer\", summer, \"o\"), (\"winter\", winter, \"s\")]:\n    ax.plot(decades, values, marker=mark)\n    ax.text(4.15, values[-1], name, va=\"center\")\nax.set_xlim(-0.3, 4.8)\nax.set_ylim(0, 25)\nax.set_title(\"Made-up station: average daily high\")\nax.set_ylabel(\"temperature (degrees C)\")\nfig.savefig(\"report.png\", dpi=150)\nprint([t.get_text() for t in ax.texts])\nprint(ax.get_ylim()[0], ax.get_ylim()[1])\nplt.close(fig)";
  var OUT_chart = "['summer', 'winter']\n0.0 25.0";
  var CHART = (function () {
    var px = function (i) { return 70 + i * 90; }, y = function (v) { return 196 - v * 6.6; };
    var it = [rule(44, 196, 470, 196), rule(44, 26, 44, 196)];
    [0, 5, 10, 15, 20, 25].forEach(function (v) { it.push(ftxt(38, y(v), String(v), { pos: "w", c: "muted", size: 10.5 })); });
    ["1980s", "1990s", "2000s", "2010s", "2020s"].forEach(function (d, i) { it.push(ftxt(px(i), 210, d, { size: 10.5 })); });
    [["summer", [20.06, 19.98, 20.33, 20.73, 21.18], "accent", null], ["winter", [6.86, 6.98, 7.46, 7.48, 7.49], "accent2", "5 4"]].forEach(function (s) {
      for (var i = 1; i < 5; i++) it.push(rule(px(i - 1), y(s[1][i - 1]), px(i), y(s[1][i]), s[2], 2.4, s[3]));
      s[1].forEach(function (v, i) { it.push({ pt: [px(i), y(v)], c: s[2], r: 3.4 }, ftxt(px(i), y(v) - 11, v.toFixed(1), { size: 10.5 })); });
      it.push(ftxt(px(4) + 16, y(s[1][4]), s[0], { pos: "e", c: s[2] }));
    });
    return { fig: { w: 500, h: 224, items: it, cap: "Made-up station: average daily high in °C for summer (solid) and winter (dashed), by decade. The 2020s hold only six years." } };
  })();

  K.add({ concepts: {
    "da-awkward": { name: "Awkward files", lesson: "PA2.7", about: "header lines, spaces, markers for gaps and guesses" },
    "da-periods": { name: "Decades and seasons", lesson: "PA2.7", about: "complete periods only, compared fairly" },
    "da-finding": { name: "A finding and its limits", lesson: "PA2.7", about: "one claim, its size, and what it does not show" }
  } });

  K.lesson("PA2.7", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "A weather record is a long, real kind of file: header lines, spaces for separators, and marks that mean missing or estimated.",
        "This project takes one from the raw file to a short, honest report.",
        "**The data here is made up.** It is built to look like a UK station's monthly file. No real station is used, and nothing in it says anything about real climate."
      ] },
      page("Core idea"),
      { table: { head: ["Stage", "What you do"], rows: [["read", "skip the header, split on spaces, name the columns"], ["clean", "deal with the gaps and the marks"], ["compare", "whole years, decades, seasons"], ["report", "one finding, its size, and its limits"]] } },
      { ul: [ "`weather.txt` holds one row a month from 1981 to September 2025.", "`tmax` and `tmin` are the average daily high and low in °C. `af` counts days of air frost, `rain` is mm, `sun` is hours." ] },
      run("raw", "look at the file before reading it", P`
with open("weather.txt") as f:
    lines = f.read().splitlines()
print(len(lines), "lines")
for line in lines[:6]:
    print(line)
print(lines[-1])`, "", W),
      { ul: [
        "Four header lines, then the data.",
        "Columns are split by **any number of spaces**.",
        "`---` means missing. `*` after a number means estimated. Recent rows end `Provisional`: not yet final."
      ] },
      run("read", "read it: spaces, skipped lines, named columns", READ + "print(df.shape)\nprint(df.dtypes.astype(str).to_dict())\nprint(df.isna().sum().to_dict())", "", W),
      { ul: [
        "`sep=r\"\\s+\"` splits on runs of spaces. The `r` keeps the backslash as it is.",
        "We name eight columns, so the `Provisional` word has somewhere to go. Elsewhere `note` is missing.",
        "`tmax` came in as text, because some values carry a `*`."
      ] },
      page("Rules"),
      { ul: [
        "Record what a mark meant before you remove it.",
        "Never fill a gap with 0: 0 mm of rain is a claim.",
        "Compare only complete years and complete seasons.",
        "Total rain; average temperature."
      ] },
      run("flags", "keep a note of the estimates, then strip them", READ + "for c in [\"tmax\", \"tmin\", \"rain\", \"sun\"]:\n    text = df[c].astype(\"str\")\n    print(c, int(text.str.endswith(\"*\").sum()), end=\"; \")\n    df[c] = pd.to_numeric(text.str.rstrip(\"*\"))\nprint()\nprint(df.dtypes.astype(str).to_dict())", "", W),
      { ul: [ "Three estimates, all in `tmax`. So few that they cannot move a decade's average far." ] },
      run("ranges", "are the values possible?", LOAD + "print(df[[\"tmax\", \"tmin\", \"af\", \"rain\", \"sun\"]].agg([\"min\", \"max\"]).to_string())\nprint(int((df[\"tmin\"] > df[\"tmax\"]).sum()), \"months with low above high\")\nprint(df.loc[df[\"sun\"].isna(), \"year\"].max(), \"is the last year without sunshine\")", "", W),
      run("complete", "which years have all twelve months?", LOAD + "months = df.groupby(\"year\")[\"month\"].count()\nprint(months[months < 12].to_dict())\nprint(df.loc[df[\"rain\"].isna(), [\"year\", \"month\"]].to_string(index=False))", "", W),
      { ul: [ "2025 stops in September. A rain total for it would look dry for no reason." ] },
      run("annual", "one row a year", ANNUAL + "print(years.head(3).round(1).to_string())\nprint(len(years), \"complete years\")\nprint(int(years[\"rain\"].isna().sum()), \"without a full rain total\")", "", W),
      { ul: [ "`sum(min_count=12)` gives a gap, not a short total, when any month is missing." ] },
      page("Variations"),
      { h: "Decades" },
      run("decades", "average the years in each decade", ANNUAL + "d = years.groupby(years.index // 10 * 10)\ntable = d.mean().round(2)\ntable[\"n\"] = d.size()\nprint(table.to_string())", "", W),
      { ul: [
        "`n` is how many years each row rests on. The first and last decades are short.",
        "Temperature climbs. Rain goes up and down with no clear direction."
      ] },
      { h: "Seasons" },
      { ul: [ "Weather seasons are whole months: winter is December, January and February.", "December belongs to the **next** year's winter, so one winter is not split between two years." ] },
      run("seasons", "complete seasons only", SEASONS + "table = s.pivot_table(index=\"decade\", columns=\"season\", values=\"mean\")\nprint(table.round(2).to_string())", "", W),
      py("report.py: the two seasons as a chart", SRC_chart),
      out(OUT_chart),
      CHART,
      page("Under the hood"),
      { h: "Is the difference bigger than the noise?" },
      { ul: [ "Years differ from each other a lot. Look at the spread before trusting an average." ] },
      run("noise", "summers before 1990, and from 2010", SEASONS + "summer = s[s[\"season\"] == \"summer\"]\nfor name, part in [(\"1981-89\", summer[summer[\"syear\"] < 1990]),\n                   (\"2010-25\", summer[summer[\"syear\"] >= 2010])]:\n    m = part[\"mean\"]\n    print(name, len(m), round(m.mean(), 1), round(m.min(), 1), round(m.max(), 1))", "", W),
      { ul: [
        "The later summers average about 0.8 °C warmer.",
        "The ranges overlap: the warmest early summer beat the coolest late one.",
        "So one hot summer proves nothing. The average over many years is what moved."
      ] },
      run("slope", "a straight line through the yearly means", ANNUAL + "import numpy as np\n\nslope = np.polyfit(years.index, years[\"tmax\"], 1)[0]\nprint(f\"{slope * 10:.2f} degrees a decade\")", "", W),
      { h: "The finding" },
      { ul: [
        "**At this made-up station, summer daily highs averaged about 0.8 °C more in 2010–2025 than in 1981–1989.**",
        "Limits: one station; only 9 and 16 summers; summers overlap; nothing here says **why**.",
        "A real report would also ask: did the instruments or the site change? Are provisional values revised later?"
      ] },
      { ul: [ "Real station records are published, for example by the Met Office. Before using one, read its licence and file notes on the source page, and name both in your report." ] },
      page("Pitfalls"),
      { h: "A pattern left unclosed — SyntaxError" },
      run("pit-quote", "the sep string never ends", P`
import pandas as pd

df = pd.read_csv("weather.txt", sep=r"\s+, skiprows=4)`, "", W),
      { h: "A mean of text — TypeError" },
      run("pit-star", "the * keeps tmax as text", READ + "print(df[\"tmax\"].mean())", "", W),
      { h: "Comma is not the separator" },
      run("pit-sep", "one wide column, and no error", P`
import pandas as pd

df = pd.read_csv("weather.txt", skiprows=4, header=None)
print(df.shape)`, "", W),
      { ul: [ "One column where you expected seven is the sign. Check the shape after every read." ] },
      { h: "A part year looks dry" },
      run("pit-part", "nine months against twelve", LOAD + "rain = df.groupby(\"year\")[\"rain\"].sum()\nprint(rain.tail(3).round(1).to_string())", "", W),
      { h: "A gap summed as nothing" },
      run("pit-sum", "sum of no values is 0", P`
import pandas as pd

rain = pd.Series([None, None], dtype="float64")
print(rain.sum(), rain.sum(min_count=1))`),
      { h: "A column name from another file — KeyError" },
      run("pit-key", "names are what you gave them", LOAD + "print(df[\"Tmax\"].mean())", "", W),
      page("Choosing"),
      { table: { head: ["To show", "Use"], rows: [["change over many years", "a line of yearly or decade means"], ["seasons side by side", "a table by decade, or one line a season"], ["how much years vary", "min and max, or a box plot a decade"]] } },
      { ul: [ "Decade means are smooth and easy to read, but hide the wild years. Show the spread too." ] },
      page("Connections"),
      { ul: [ "**Back:** PA1.5 cleaning; PA2.1 time series; PA2.3 honest charts; PA2.6 an order of work.", "**Next:** PA3 asks how sure you can be about a difference.", "**Geography and Maths:** trends, averages and spread." ] },
      page("Good practice"),
      { ul: [ "Keep the raw file unchanged, and make every change in code.", "Count the rows you drop, and say why.", "State the size of a difference, not just its direction.", "Put the limits beside the finding, not in small print at the end." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Read the record*, *Decades and seasons* and *One honest finding*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [["split on spaces", "`sep=r\"\\s+\"`"], ["skip header lines", "`skiprows=4`"], ["your own names", "`names=[...]`"], ["a gap mark", "`na_values=\"---\"`"], ["strip a trailing mark", "`s.str.rstrip(\"*\")`"], ["the decade", "`year // 10 * 10`"], ["a total only if complete", "`sum(min_count=12)`"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import pandas as pd
y = pd.Series([1989, 1990, 1999, 2000, 2025])
print((y // 10 * 10).tolist())`, why: "Whole-number division drops the last digit; times 10 puts a 0 back.", concepts: ["da-periods"] },
        { id: "p2", fs: { "a.txt": "head\n1  5.0*\n2  ---\n" }, src: P`
import pandas as pd
df = pd.read_csv("a.txt", sep=r"\s+", skiprows=1, names=["m", "t"],
                 na_values="---")
print(df["t"].isna().sum(), df["t"].iloc[0])`, why: "--- becomes a gap. The starred value stays as text, star and all.", concepts: ["da-awkward"] },
        { id: "p3", src: P`
import pandas as pd
m = pd.Series([12, 1, 2, 3])
y = pd.Series([2001, 2002, 2002, 2002])
print((y + (m == 12)).tolist())`, why: "December is moved to the next year, so the winter stays together.", concepts: ["da-periods"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap: remove the estimate mark.", src: "import pandas as pd\n\ns = pd.Series([\"5.0*\", \"6.1\"])\nprint(pd.to_numeric(s.str.@@(\"*\")).tolist())", out: "[5.0, 6.1]", answer: "rstrip", concepts: ["da-awkward"] } ],
      bug: [ { id: "b1", q: "A year with a missing month should show a gap, not a smaller total.", src: "import pandas as pd\n\ns = pd.Series([4.0, None, 6.0])\nprint(s.sum())", out: "nan", fixedText: "prints nan", why: "Use s.sum(min_count=3).", concepts: ["da-finding"] } ]
    },
    flashcards: [
      ["Read columns split by runs of spaces?", "`sep=r\"\\s+\"`"],
      ["What does a `*` on a value usually need?", "Note it, then strip it: `str.rstrip(\"*\")`."],
      ["The decade of a year?", "`year // 10 * 10`"],
      ["Which year does December's winter belong to?", "The next one."],
      ["Why drop a part year before comparing rain?", "Its total is short only because months are missing."],
      ["What belongs beside every finding?", "Its size and its limits."],
      ["Does a trend show its cause?", "No. It shows that something changed."]
    ],
    quiz: [
      { q: "2025 runs to September. Its rain total, beside full years, is…", opts: ["a fair comparison", "too low, as months are missing", "too high, as autumn is wet", "the same as a normal year"], ans: 1, why: "Compare complete years only." },
      { q: "`skiprows=4` is used because…", opts: ["the file has four columns", "four months are missing", "four rows are repeated", "four lines of header come first"], ans: 3, why: "They are not data." },
      { q: "Averages rose, but the ranges overlap. You can say…", opts: ["the average was higher in the later years", "every later year was warmer than before", "nothing changed at all", "the cause was the site"], ans: 0, why: "Say what the average did, and no more." },
      { q: "Rain in one month is missing. In the file it should stay…", opts: ["0.0", "the yearly mean", "a gap", "the month before"], ans: 2, why: "A made-up value would look like a measurement." }
    ]
  });

  var MINI = "Test station (made up)\nMonthly data.\n year mm tmax tmin\n          degC degC\n";
  K.add({ tasks: {
    "PA2.7-read": { lesson: "PA2.7", title: "Read the record", tier: "warm-up", minutes: 15, concepts: ["da-awkward"], requires: ["pd-coerce"],
      statement: ["`station.txt` has four header lines, then the columns `year`, `month`, `tmax` and `tmin`, split by spaces. `---` means missing and `*` marks an estimate.", "Print the number of rows, then the number of estimated `tmax` values, then the number of missing `tmax` values, then the mean `tmax` to 2 places."],
      fs: { "station.txt": MINI + " 2000   1   6.0   1.0\n 2000   2   7.0*  2.0\n 2000   3   ---   3.0\n 2000   4  12.0   4.0\n" },
      starter: "import pandas as pd\n",
      examples: [{ stdin: "", out: "4\n1\n1\n8.33" }],
      hidden: [{ stdin: "", fs: { "station.txt": MINI + " 2001   6  19.0*  9.0\n 2001   7  20.0*  9.5\n 2001   8  ---    ---\n 2001   9  16.5   8.0\n 2001  10  ---    7.0\n" }, out: "5\n2\n2\n18.50" }],
      hints: ["read_csv with sep=r\"\\s+\", skiprows=4, names=[...] and na_values=\"---\".", "Count str.endswith(\"*\") on the text first: df[\"tmax\"].astype(\"str\").", "Then pd.to_numeric(text.str.rstrip(\"*\")) gives numbers, with gaps kept."],
      answer: P`
import pandas as pd

df = pd.read_csv("station.txt", sep=r"\s+", skiprows=4,
                 names=["year", "month", "tmax", "tmin"], na_values="---")
text = df["tmax"].astype("str")
print(len(df))
print(int(text.str.endswith("*").sum()))
df["tmax"] = pd.to_numeric(text.str.rstrip("*"))
print(df["tmax"].isna().sum())
print(f"{df['tmax'].mean():.2f}")` },
    "PA2.7-decades": { lesson: "PA2.7", title: "Decades and seasons", tier: "core", minutes: 25, concepts: ["da-periods"], requires: ["pd-groupby"],
      statement: ["`temps.csv` has the columns `year`, `month` and `tmax`, already clean.", "Keep complete summers only (June, July and August all present). Find each summer's mean, then the mean of those for each decade.", "Print one line a decade, oldest first: the decade, the mean to 2 places, and the number of summers, as `1990 19.00 1`."],
      fs: { "temps.csv": "year,month,tmax\n1998,6,18\n1998,7,20\n1998,8,19\n2004,6,20\n2004,7,22\n2004,8,21\n2005,6,19\n2005,7,19\n2005,8,19\n2006,6,30\n2006,7,30\n" },
      starter: "import pandas as pd\n\ndf = pd.read_csv(\"temps.csv\")\n",
      examples: [{ stdin: "", out: "1990 19.00 1\n2000 20.00 2" }],
      hidden: [{ stdin: "", fs: { "temps.csv": "year,month,tmax\n1989,1,5\n1989,6,17\n1989,7,18\n1989,8,19\n1990,6,21\n1990,7,21\n1990,8,24\n1991,8,40\n1992,6,16\n1992,7,18\n1992,8,20\n" }, out: "1980 18.00 1\n1990 20.00 2" }],
      hints: ["Keep rows with df[\"month\"].isin([6, 7, 8]).", "groupby(\"year\")[\"tmax\"].agg([\"mean\", \"count\"]), then keep count == 3.", "Group the kept means by years.index // 10 * 10, and use agg([\"mean\", \"count\"])."],
      answer: P`
import pandas as pd

df = pd.read_csv("temps.csv")
june_to_aug = df[df["month"].isin([6, 7, 8])]
years = june_to_aug.groupby("year")["tmax"].agg(["mean", "count"])
years = years[years["count"] == 3]
d = years.groupby(years.index // 10 * 10)["mean"].agg(["mean", "count"])
for decade, row in d.iterrows():
    print(decade, f"{row['mean']:.2f}", int(row["count"]))` },
    "PA2.7-finding": { lesson: "PA2.7", title: "One honest finding", tier: "stretch", minutes: 20, concepts: ["da-finding"], requires: ["pd-mask"],
      statement: ["`years.csv` has the columns `year` and `high`, one complete year a row. Compare the years before 2000 (early) with the years from 2000 (late).", "Print three lines: `change X` (late mean minus early mean, 1 place, with a sign such as `+0.5` or `-0.5`), `years N M` (how many early and late), and `overlap yes` if any early year is higher than any late year, otherwise `overlap no`."],
      fs: { "years.csv": "year,high\n1997,13.0\n1998,14.0\n1999,13.3\n2000,13.6\n2001,14.4\n2002,14.3\n" },
      starter: "import pandas as pd\n\ndf = pd.read_csv(\"years.csv\")\n",
      examples: [{ stdin: "", out: "change +0.7\nyears 3 3\noverlap yes" }],
      hidden: [{ stdin: "", fs: { "years.csv": "year,high\n1990,15.0\n1991,15.4\n2000,14.0\n2001,14.5\n2002,14.3\n" }, out: "change -0.9\nyears 2 3\noverlap yes" },
        { stdin: "", fs: { "years.csv": "year,high\n1999,10.0\n2000,11.0\n2001,11.6\n" }, out: "change +1.3\nyears 1 2\noverlap no" }],
      hints: ["early = df.loc[df[\"year\"] < 2000, \"high\"], and late likewise.", "f\"{x:+.1f}\" always writes the sign.", "Some early year beats some late year exactly when early.max() > late.min()."],
      answer: P`
import pandas as pd

df = pd.read_csv("years.csv")
early = df.loc[df["year"] < 2000, "high"]
late = df.loc[df["year"] >= 2000, "high"]
print(f"change {late.mean() - early.mean():+.1f}")
print("years", len(early), len(late))
print("overlap", "yes" if early.max() > late.min() else "no")` }
  } });

  K.add({ cards: {
    "pa27-awkward": { lesson: "PA2.7", kind: "write", concepts: ["da-awkward"], vary: function (r) {
      var mark = pick(r, ["*", "#", "e"]), xs = some(r, 3, 2, 30), k = r(3);
      var parts = xs.map(function (x, i) { return "\"" + x + (i === k ? mark : "") + "\""; });
      var head = "import pandas as pd\n\ns = pd.Series([" + parts.join(", ") + "])\n";
      return { prompt: "A `" + mark + "` marks an estimate. Print the total of `s` as a number.", starter: head,
        cases: [{ stdin: "", out: String(xs[0] + xs[1] + xs[2]) }], rules: [uses(/rstrip|replace|strip/, "Strip the mark first.")],
        answer: head + "print(pd.to_numeric(s.str.rstrip(\"" + mark + "\")).sum())" }; } },
    "pa27-periods": { lesson: "PA2.7", kind: "predict", concepts: ["da-periods"], vary: function (r) {
      var ys = some(r, 4, 1981, 2029);
      return { prompt: "What does this print?", src: "import pandas as pd\n\ny = pd.Series([" + ys.join(", ") + "])\nprint((y // 10 * 10).value_counts().sort_index().to_dict())",
        why: "Each year falls into its decade, and value_counts counts them." }; } },
    "pa27-finding": { lesson: "PA2.7", kind: "write", concepts: ["da-finding"], vary: function (r) {
      var a = 10 + r(5), early = [a, a + 2], late = [a + 3 + r(3), a + 1];
      var head = "import pandas as pd\n\nearly = pd.Series([" + early.join(", ") + "])\nlate = pd.Series([" + late.join(", ") + "])\n";
      var change = (late[0] + late[1] - early[0] - early[1]) / 2;
      return { prompt: "Print the change in the mean (late minus early) to 1 place, with its sign.", starter: head,
        cases: [{ stdin: "", out: (change >= 0 ? "+" : "") + change.toFixed(1) }], rules: [uses(/mean/, "Compare the means.")],
        answer: head + "print(f\"{late.mean() - early.mean():+.1f}\")" }; } }
  } });
})();

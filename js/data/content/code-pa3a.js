/* Kurenai OS — data/content/code-pa3a.js
   Code · the data-analysis track, PA3.1–3.4 "Statistics, and telling the
   story" (docs/code-plan.md, docs/python-plan.md).

   NumPy runs in the app's Python; SciPy does not, so its programs are shown
   with output captured from .venv-pa (SciPy 1.18.0). Every data set here is
   made up for the lesson.                                                 */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var P = function (s) { return String.raw(s).replace(/^\n/, "").replace(/\s+$/, ""); };
  function run(id, cap, src, stdin, fs) { var r = { id: id, cap: cap, src: src, stdin: stdin || "" }; if (fs) r.fs = fs; return { run: r }; }
  function page(t) { return { page: t }; }
  function call(t, h, body) { return { callout: { t: t, h: h, body: body } }; }
  function py(cap, src) { return { code: { lang: "python", cap: cap, src: src } }; }
  function text(cap, src) { return { code: { lang: "text", cap: cap, src: src } }; }
  function some(r, n, lo, hi) { var o = []; for (var i = 0; i < n; i++) o.push(lo + r(hi - lo + 1)); return o; }
  function sum(xs) { return xs.reduce(function (a, x) { return a + x; }, 0); }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(s); }, msg: msg }; }
  /* a histogram of `counts`, bars from `lo`, each `width` wide */
  function bars(lo, width, counts) { return counts.map(function (h, i) { return [lo + i * width, lo + (i + 1) * width, h]; }); }

  /* ================================================================
     PA3.1 Samples and uncertainty
     ================================================================ */
  var LIFE = "38.0 41.7 33.8 38.5 68.3 51.3 46.7 47.1 48.1 24.2\n32.5 34.9 56.4 54.3 30.0 46.6 44.8 39.6 38.6 26.9\n" +
    "46.7 42.1 39.5 54.0 33.1 36.0 43.7 47.4 35.0 37.2\n53.2 40.8 57.5 46.3 43.4 29.3 43.9 27.6 45.2 31.2\n";
  var L = { "life.txt": LIFE };

  K.add({ concepts: {
    "da-sample": { name: "Samples and standard error", lesson: "PA3.1", about: "how far a sample mean strays" },
    "da-bootstrap": { name: "The bootstrap", lesson: "PA3.1", about: "resample the sample, with replacement" },
    "da-interval": { name: "Confidence intervals", lesson: "PA3.1", about: "what 95% does and does not say" }
  } });

  K.lesson("PA3.1", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "A factory makes 10,000 batteries. How long do they last, on average?",
        "Testing a battery uses it up, so you test only 40.",
        "Their mean is 41.9 hours. Another 40 would give another answer.",
        "So how far from the truth could 41.9 be? This lesson puts a number on that."
      ] },
      page("Core idea"),
      { ul: [
        "The **population** is everything you want to know about: all 10,000 batteries.",
        "A **sample** is the part you measured: 40 of them.",
        "The population mean is one fixed number, usually unknown. The sample mean is your **estimate** of it, and changes from sample to sample."
      ] },
      run("sample", "here we can see both, because the program makes the population", P`
import numpy as np

rng = np.random.default_rng(3)
population = rng.gamma(16, 2.5, size=10_000)    # made-up lives, in hours
sample = rng.choice(population, size=40, replace=False).round(1)

print(f"population mean {population.mean():.1f}")
print(f"sample mean     {sample.mean():.1f}")`),
      { ul: [
        "`rng.gamma` makes positive numbers with a longer tail to the right. These have a mean of 40 and a standard deviation of 10.",
        "Take many samples, and look at how their means spread:"
      ] },
      run("spread", "5,000 samples of 40, and the mean of each", P`
import numpy as np

rng = np.random.default_rng(3)
population = rng.gamma(16, 2.5, size=10_000)
means = rng.choice(population, size=(5000, 40)).mean(axis=1)

print(f"spread of the batteries {population.std():.2f}")
print(f"spread of the means     {means.std():.2f}")
print(f"sigma / root n          {population.std() / np.sqrt(40):.2f}")
counts, edges = np.histogram(means, bins=np.arange(34, 48))
print(counts.tolist())`),
      { fig: { x: [33, 48], y: [0, 1400], h: 280, pad: { l: 44, r: 40 }, axes: { x: "hours", y: "samples" }, items: [
        { bars: bars(34, 1, [0, 7, 95, 343, 773, 1225, 1172, 824, 381, 137, 34, 6, 3]), fill: "accent", alpha: 0.35 },
        { vline: 40.1, label: "population mean, 40.1", c: "text" }
      ], cap: "The 5,000 sample means from the program: 94% of them are from 37 to 43 hours." } },
      { ul: [
        "The batteries differ by about 10 hours. The **means** differ by only about 1.6.",
        "The standard deviation of the sample mean is called its **standard error**."
      ] },
      page("Rules"),
      { ul: [
        "Standard error of a mean = σ / √n. σ (sigma) is the population's standard deviation, and n is the size of the sample.",
        "You rarely know σ. Use **s**, the standard deviation of your sample: s / √n.",
        "s divides by n − 1, not n. In NumPy that is `std(ddof=1)`.",
        "**Four times** the sample halves the standard error. A hundred times cuts it to a tenth.",
        "A **95% confidence interval** is about: mean ± 1.96 standard errors.",
        "All this needs a **random** sample: chosen by chance, one value not affecting another."
      ] },
      run("interval", "from the 40 results alone", P`
import numpy as np

hours = np.loadtxt("life.txt").ravel()
n = len(hours)
mean = hours.mean()
s = hours.std(ddof=1)
se = s / np.sqrt(n)

print(f"n {n}, mean {mean:.1f}, s {s:.2f}")
print(f"standard error {se:.2f}")
print(f"95% interval {mean - 1.96 * se:.1f} to {mean + 1.96 * se:.1f}")`, "", L),
      { ul: [ "`life.txt` holds the 40 made-up results. `loadtxt` reads rows of numbers, and `ravel` makes them one line.", "The interval does contain 40.1, the population mean. You would not normally know that." ] },
      call("key", "What \"95%\" means", [
        "It describes the **method**. Take a new sample and work out a new interval, over and over: about 95% of the intervals would contain the population mean.",
        "This one interval either contains it or does not."
      ]),
      run("cover", "10,000 samples, 10,000 intervals", P`
import numpy as np

rng = np.random.default_rng(1)
true_mean = 40
for n in [5, 10, 40, 100]:
    x = rng.gamma(16, 2.5, size=(10_000, n))
    mean = x.mean(axis=1)
    se = x.std(axis=1, ddof=1) / np.sqrt(n)
    inside = np.abs(mean - true_mean) < 1.96 * se
    print(f"n {n:>3}: {inside.mean():.1%} contain the true mean")`),
      { ul: [ "With 40 or more, 1.96 is close to its promise.", "With 5, s is a poor guess at σ, and the interval is too narrow. A small sample needs a larger number than 1.96, from the **t distribution** (below)." ] },
      page("Variations"),
      { h: "How large a sample?" },
      run("size", "the spread of the mean as n grows", P`
import numpy as np

rng = np.random.default_rng(5)
for n in [10, 40, 160, 640]:
    means = rng.gamma(16, 2.5, size=(4000, n)).mean(axis=1)
    print(f"n {n:>3}: spread {means.std():.2f}, formula {10 / np.sqrt(n):.2f}")`),
      { ul: [ "Each step is four times the work for half the error.", "To get within ±E, you need n of about (1.96 × σ / E)². For σ = 10 and E = 1, that is 385." ] },
      { h: "The bootstrap" },
      { ul: [
        "s / √n is for a mean. What about a median?",
        "The **bootstrap**: treat your sample as if it were the population, and take samples from **it**.",
        "Each **resample** is the same size as the sample, drawn **with replacement**: a value can come up twice, or not at all.",
        "Work out the statistic for each. The middle 95% of the answers is a 95% interval."
      ] },
      run("one", "one resample of six values", P`
import numpy as np

rng = np.random.default_rng(2)
data = np.array([31, 38, 40, 44, 47, 59])
resample = rng.choice(data, size=len(data))
print(np.sort(resample), "mean", resample.mean().round(1))`),
      run("boot", "10,000 resamples, for the mean and for the median", P`
import numpy as np

hours = np.loadtxt("life.txt").ravel()
rng = np.random.default_rng(0)
resamples = rng.choice(hours, size=(10_000, len(hours)))

means = resamples.mean(axis=1)
low, high = np.percentile(means, [2.5, 97.5])
print(f"mean   {hours.mean():.1f}, interval {low:.1f} to {high:.1f}")

medians = np.median(resamples, axis=1)
low, high = np.percentile(medians, [2.5, 97.5])
print(f"median {np.median(hours):.1f}, interval {low:.2f} to {high:.2f}")`, "", L),
      { ul: [
        "One row is one resample, so `axis=1` gives one answer for each.",
        "For the mean, it agrees with the formula to about 0.1 of an hour.",
        "It needs a random sample too, and one large enough to look like the population. With very few values its intervals are too narrow."
      ] },
      { h: "A biased sample" },
      { ul: [ "Two machines make the batteries. Suppose the boxes near the door all came from machine A, and you tested only those." ] },
      run("biased", "more of the wrong batteries", P`
import numpy as np

rng = np.random.default_rng(12)
machine_a = rng.normal(44, 9, size=50_000)
machine_b = rng.normal(36, 9, size=50_000)
print(f"true mean {np.concatenate([machine_a, machine_b]).mean():.1f}")

for n in [40, 400, 40_000]:
    x = rng.choice(machine_a, size=n)
    se = x.std(ddof=1) / np.sqrt(n)
    print(f"n {n:>5}: {x.mean() - 1.96 * se:.1f} to {x.mean() + 1.96 * se:.1f}")`),
      { ul: [
        "The interval shrinks round the **wrong** number.",
        "The standard error measures only the luck of the draw. It knows nothing about **bias**: a way of choosing that favours some values.",
        "A larger sample does not mend bias. A random one does."
      ] },
      { h: "The same in SciPy" },
      { ul: [ "SciPy is a library of scientific tools. It is not in the app: run this on your own computer, with `life.txt` beside it." ] },
      py("the t interval, and a bootstrap", P`
import numpy as np
from scipy import stats

hours = np.loadtxt("life.txt").ravel()
n = len(hours)
se = stats.sem(hours)
print(f"standard error {se:.3f}")
print(f"t for 95%: {stats.t.ppf(0.975, n - 1):.3f}, and for n = 5: {stats.t.ppf(0.975, 4):.3f}")

low, high = stats.t.interval(0.95, n - 1, loc=hours.mean(), scale=se)
print(f"t interval {low:.2f} to {high:.2f}")

res = stats.bootstrap((hours,), np.median, rng=np.random.default_rng(0))
low, high = res.confidence_interval
print(f"bootstrap interval for the median {low:.2f} to {high:.2f}")`),
      text("what it prints", P`
standard error 1.492
t for 95%: 2.023, and for n = 5: 2.776
t interval 38.87 to 44.90
bootstrap interval for the median 38.25 to 45.55`),
      { ul: [
        "`ppf(0.975, n - 1)` is the number to use in place of 1.96: 2.023 for 40 values, 2.776 for 5.",
        "The t interval assumes the values come from a roughly normal population, or that the sample is large.",
        "SciPy's bootstrap uses a corrected method called BCa, so its ends differ a little from the simple one."
      ] },
      page("Under the hood"),
      { ul: [
        "Add n independent values and their **variances** add: nσ². The spread of the total is √n × σ.",
        "Divide the total by n to get the mean, and the spread becomes σ / √n.",
        "The **central limit theorem** says more: for a large n, the mean of a random sample is close to normally distributed, whatever the shape of the population (as long as its variance is finite).",
        "95% of a normal distribution lies within 1.96 standard deviations of its mean. That is where 1.96 comes from."
      ] },
      run("onepointnine", "1.96, from the standard library", P`
from statistics import NormalDist

z = NormalDist()    # mean 0, standard deviation 1
print(f"{z.inv_cdf(0.975):.3f}")
print(f"{z.cdf(1.96) - z.cdf(-1.96):.3f}")
print(f"{z.inv_cdf(0.995):.3f} for a 99% interval")`),
      page("Pitfalls"),
      { h: "A plus-or-minus sign in the code — SyntaxError" },
      run("pit-plusminus", "work out the two ends", P`
mean, se = 41.9, 1.5
print(mean ± 1.96 * se)`),
      { h: "Percentiles as fractions" },
      run("pit-percent", "percentile counts to 100; quantile counts to 1", P`
import numpy as np

x = np.arange(0, 1001)
print(np.percentile(x, [0.025, 0.975]).tolist())
print(np.percentile(x, [2.5, 97.5]).tolist())
print(np.quantile(x, [0.025, 0.975]).tolist())`),
      { h: "Resampling without replacement" },
      run("pit-replace", "the same values in another order", P`
import numpy as np

rng = np.random.default_rng(0)
data = np.array([31, 38, 40, 44, 47, 59])
for again in [False, True]:
    means = [rng.choice(data, size=6, replace=again).mean() for _ in range(500)]
    print(again, f"{np.std(means):.2f}")`),
      { h: "ddof left out" },
      run("pit-ddof", "np.std divides by n unless told", P`
import numpy as np

x = np.array([38.0, 44.0, 41.0, 49.0])
print(f"{x.std():.2f} {x.std(ddof=1):.2f}")`),
      { ul: [ "pandas is the other way round: `Series.std()` divides by n − 1 already." ] },
      { h: "Reading the interval as a range for the batteries" },
      run("pit-range", "how many batteries lie in the interval?", P`
import numpy as np

hours = np.loadtxt("life.txt").ravel()
inside = (hours > 39.0) & (hours < 44.8)
print(inside.sum(), "of", len(hours))`, "", L),
      { ul: [ "The interval is about the **mean**. It does not hold 95% of the batteries." ] },
      page("Choosing"),
      { table: { head: ["You want an interval for", "Use"], rows: [
        ["a mean, from about 40 values or more", "mean ± 1.96 × s / √n"],
        ["a mean, from a small sample that looks roughly normal", "the t interval (SciPy)"],
        ["a median, a ratio, or anything with no formula", "the bootstrap"],
        ["the largest value", "none of these: resampling can never go past your own largest"]
      ] } },
      page("Connections"),
      { ul: [
        "**Maths Statistics:** in the normal hypothesis test, the standard deviation of the sample mean is this standard error. Sampling methods, such as simple random and stratified, are there to avoid bias.",
        "**Back:** PY3.7 random numbers, axes and masks.",
        "**Next:** PA3.2 asks whether two samples really differ."
      ] },
      page("Good practice"),
      { ul: [
        "Report an average with its interval and the size of the sample: \"41.9 hours (95% interval 39.0 to 44.8, n = 40)\".",
        "Say how the sample was chosen. No formula can tell the reader that.",
        "Give the random generator a seed, so that others get your numbers."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *How sure is the mean?* and *Bootstrap the median*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [
        ["s", "`x.std(ddof=1)`"],
        ["the standard error of a mean", "`x.std(ddof=1) / np.sqrt(len(x))`"],
        ["a 95% interval", "`mean - 1.96 * se`, `mean + 1.96 * se`"],
        ["many resamples", "`rng.choice(x, size=(10_000, len(x)))`"],
        ["one statistic a resample", "`np.median(resamples, axis=1)`"],
        ["the middle 95%", "`np.percentile(stats, [2.5, 97.5])`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np
s = 12
for n in [9, 36, 144]:
    print(n, s / np.sqrt(n))`, why: "Four times the sample halves the standard error.", concepts: ["da-sample"] },
        { id: "p2", src: P`
import numpy as np
data = np.array([10, 20, 60])
picks = np.array([[0, 0, 1], [2, 1, 2]])
print(data[picks].tolist())
print(np.median(data[picks], axis=1).tolist())`, why: "Each row of positions is one resample, with repeats; there is one median a row.", concepts: ["da-bootstrap"] },
        { id: "p3", src: P`
mean, se = 50.0, 2.0
low, high = mean - 1.96 * se, mean + 1.96 * se
print(round(low, 2), round(high, 2))
print(low < 53 < high, low < 54 < high)`, why: "54 is just more than 1.96 standard errors away.", concepts: ["da-interval"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so that s divides by n − 1.", src: "import numpy as np\n\nx = np.array([2.0, 4.0, 6.0])\nprint(x.std(@@))", out: "2.0", answer: "ddof=1", concepts: ["da-sample"] } ],
      bug: [ { id: "b1", q: "It should print the ends of the middle 95% of these bootstrap means: 25.0 and 975.0.", src: "import numpy as np\n\nmeans = np.arange(0, 1001)\nlow, high = np.percentile(means, [0.025, 0.975])\nprint(round(float(low), 2), round(float(high), 2))", out: "25.0 975.0", fixedText: "prints 25.0 975.0", why: "percentile counts from 0 to 100: use [2.5, 97.5].", concepts: ["da-bootstrap", "da-interval"] } ]
    },
    flashcards: [
      ["Population against sample?", "Everything you want to know about, against the part you measured."],
      ["What is the standard error of a mean?", "The standard deviation of the sample mean, over all the samples you might have drawn. Estimated by s / √n."],
      ["How much more data halves the standard error?", "Four times as much."],
      ["What does 95% confidence mean?", "About 95% of the intervals made this way, each from a new sample, would contain the population value."],
      ["A bootstrap resample is…", "The same size as the sample, drawn from it with replacement."],
      ["Does a large sample mend bias?", "No. The interval shrinks round the wrong number."],
      ["`np.std` divides by…", "n. Pass `ddof=1` for n − 1."]
    ],
    quiz: [
      { q: "s is 15 and n is 25. The standard error of the mean is…", opts: ["0.6", "3", "15", "75"], ans: 1, why: "15 / √25 is 15 / 5, which is 3." },
      { q: "A 95% interval for a mean mark is 61 to 67. Which is right?", opts: ["95% of students scored from 61 to 67", "The mean of a new sample has a 95% chance of lying from 61 to 67", "The method catches the population mean about 95% of the time", "The population mean moves between 61 and 67"], ans: 2, why: "The 95% belongs to the method, not to the marks or to one interval." },
      { q: "An online poll of a site's own fans gets a million answers. Its interval for everyone is…", opts: ["narrow, but may be round the wrong value", "narrow, so it can be trusted", "wide, because so many different people answered", "correct once it is bootstrapped"], ans: 0, why: "Size does not mend a biased sample." },
      { q: "You have 30 values. Each bootstrap resample should hold…", opts: ["29", "15", "1,000", "30"], ans: 3, why: "The same size as the sample, so that it varies as much." }
    ]
  });

  K.add({ tasks: {
    "PA3.1-mean": { lesson: "PA3.1", title: "How sure is the mean?", tier: "warm-up", minutes: 12, concepts: ["da-sample", "da-interval"], requires: ["np-vector", "py-fstring"],
      statement: ["Read one line of numbers: a random sample.", "The samples here are short to keep them readable. With so few values you would really use t in place of 1.96.", "Print the mean, the standard error (with n − 1 in the standard deviation) and the 95% interval, mean ± 1.96 standard errors. Use two decimal places, as in the example."],
      starter: "import numpy as np\n\nx = np.array(input().split(), dtype=float)\n",
      examples: [{ stdin: "38 44 41 49 45", out: "mean 43.40\nse 1.86\ninterval 39.75 to 47.05" }],
      hidden: [{ stdin: "10 14", out: "mean 12.00\nse 2.00\ninterval 8.08 to 15.92" }, { stdin: "7 7 7 7", out: "mean 7.00\nse 0.00\ninterval 7.00 to 7.00" }, { stdin: "0.5 1.25 -2 3 8.75 4 4 1.5 6", out: "mean 3.00\nse 1.06\ninterval 0.93 to 5.07" }],
      hints: ["s = x.std(ddof=1)", "se = s / np.sqrt(len(x))", "The ends are mean - 1.96 * se and mean + 1.96 * se."],
      answer: P`
import numpy as np

x = np.array(input().split(), dtype=float)
mean = x.mean()
se = x.std(ddof=1) / np.sqrt(len(x))
print(f"mean {mean:.2f}")
print(f"se {se:.2f}")
print(f"interval {mean - 1.96 * se:.2f} to {mean + 1.96 * se:.2f}")` },
    "PA3.1-median": { lesson: "PA3.1", title: "Bootstrap the median", tier: "core", minutes: 20, concepts: ["da-bootstrap", "da-interval"], requires: ["np-vector", "py-fstring"],
      statement: ["The first line is a seed, a whole number. The second is a random sample.", "Take 4,000 bootstrap resamples in **one** call, `rng.choice(x, size=(4000, len(x)))`, so that your random numbers match the test's. Work out the median of each.", "Print the sample's own median, then the middle 95% of the resampled medians, each to one decimal place."],
      starter: "import numpy as np\n\nrng = np.random.default_rng(int(input()))\nx = np.array(input().split(), dtype=float)\n",
      examples: [{ stdin: "0\n12 15 9 22 17 14 30 11 16 13 19", out: "median 15.0\ninterval 12.0 to 19.0" }],
      hidden: [{ stdin: "7\n3 3 3 3", out: "median 3.0\ninterval 3.0 to 3.0" }, { stdin: "5\n1 2 50 4 5 3 6 2 90 4 3 5 7 1 8", out: "median 4.0\ninterval 2.0 to 7.0" }, { stdin: "11\n60 20 40 10 30 50", out: "median 35.0\ninterval 15.0 to 55.0" }],
      rules: [uses(/\.choice\s*\(/, "Draw the resamples with rng.choice.")],
      hints: ["resamples has one resample on each row.", "np.median(resamples, axis=1) gives 4,000 medians.", "np.percentile(medians, [2.5, 97.5]) gives the two ends."],
      answer: P`
import numpy as np

rng = np.random.default_rng(int(input()))
x = np.array(input().split(), dtype=float)
resamples = rng.choice(x, size=(4000, len(x)))
medians = np.median(resamples, axis=1)
low, high = np.percentile(medians, [2.5, 97.5])
print(f"median {np.median(x):.1f}")
print(f"interval {low:.1f} to {high:.1f}")` }
  } });

  K.add({ cards: {
    "pa31-se": { lesson: "PA3.1", kind: "write", concepts: ["da-sample"], vary: function (r) {
      var xs = some(r, 4 + r(3), 10, 60); xs[1] = xs[0] + 3 + r(9);
      var m = sum(xs) / xs.length, v = sum(xs.map(function (x) { return (x - m) * (x - m); })) / (xs.length - 1);
      var head = "import numpy as np\n\nx = np.array([" + xs.join(", ") + "])\n";
      return { prompt: "Print the standard error of the mean of this sample, to two decimal places. The standard deviation divides by n − 1.", starter: head,
        cases: [{ stdin: "", out: (Math.sqrt(v) / Math.sqrt(xs.length)).toFixed(2) }],
        answer: head + "print(f\"{x.std(ddof=1) / np.sqrt(len(x)):.2f}\")" }; } },
    "pa31-boot": { lesson: "PA3.1", kind: "predict", concepts: ["da-bootstrap"], vary: function (r) {
      var xs = some(r, 4, 1, 9).map(function (x, i) { return x + 10 * i; });
      var a = some(r, 3, 0, 3), b = some(r, 3, 0, 3);
      return { prompt: "Two resamples, picked by position. What does this print?", src: "import numpy as np\n\nx = np.array([" + xs.join(", ") + "])\npicks = np.array([[" + a.join(", ") + "], [" + b.join(", ") + "]])\nprint(x[picks].tolist())\nprint(np.median(x[picks], axis=1).tolist())", why: "Each row picks three values, repeats allowed. The median is the middle one of each row." }; } },
    "pa31-interval": { lesson: "PA3.1", kind: "write", concepts: ["da-interval"], vary: function (r) {
      var mean = 40 + r(50), s = 6 + r(12), k = 5 + r(8), se = s / k;
      var head = "import numpy as np\n\nmean, s, n = " + mean + ", " + s + ", " + k * k + "\n";
      return { prompt: "Print the 95% confidence interval for the mean, using 1.96, as `low to high` with two decimal places.", starter: head,
        cases: [{ stdin: "", out: (mean - 1.96 * se).toFixed(2) + " to " + (mean + 1.96 * se).toFixed(2) }],
        answer: head + "se = s / np.sqrt(n)\nprint(f\"{mean - 1.96 * se:.2f} to {mean + 1.96 * se:.2f}\")" }; } }
  } });

  /* ================================================================
     PA3.2 Testing a difference
     ================================================================ */

  K.add({ concepts: {
    "da-permtest": { name: "Permutation tests", lesson: "PA3.2", about: "shuffle the labels, and see what chance does" },
    "da-pvalue": { name: "The p-value", lesson: "PA3.2", about: "its exact meaning, one tail or two" },
    "da-errors": { name: "Errors and effect size", lesson: "PA3.2", about: "false alarms, misses, many tests" }
  } });

  K.lesson("PA3.2", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "24 students learn the same topic. Chance puts 12 in each of two groups.",
        "One group quizzes itself. The other rereads the notes. (The marks here are made up.)",
        "The quiz group scores 3.9 marks more, on average.",
        "But two random groups never score exactly the same. Is 3.9 more than chance alone would often give?"
      ] },
      page("Core idea"),
      { ul: [
        "The **null hypothesis**, H₀: the method makes no difference. Any gap comes from who landed in which group.",
        "The **alternative hypothesis**, H₁: the method does make a difference.",
        "If H₀ is true, the labels \"quiz\" and \"reread\" mean nothing. So you may shuffle them.",
        "Shuffle many times, and note the gap each time. That shows what chance alone does. Then see where 3.9 falls."
      ] },
      run("observed", "the real gap, and one shuffle", P`
import numpy as np

quiz = np.array([31, 27, 34, 29, 36, 25, 33, 30, 35, 28, 32, 26])
reread = np.array([26, 24, 30, 22, 31, 27, 25, 33, 21, 28, 29, 23])
observed = quiz.mean() - reread.mean()
print(f"observed gap {observed:.2f}")

rng = np.random.default_rng(1)
both = np.concatenate([quiz, reread])
mixed = rng.permutation(both)
print(f"after a shuffle {mixed[:12].mean() - mixed[12:].mean():.2f}")`),
      { ul: [ "`rng.permutation` returns the same 24 marks in a new order. The first 12 are now called \"quiz\"." ] },
      run("test", "10,000 shuffles: a permutation test", P`
import numpy as np

quiz = np.array([31, 27, 34, 29, 36, 25, 33, 30, 35, 28, 32, 26])
reread = np.array([26, 24, 30, 22, 31, 27, 25, 33, 21, 28, 29, 23])
observed = quiz.mean() - reread.mean()

rng = np.random.default_rng(0)
both = np.concatenate([quiz, reread])
rows = np.tile(both, (10_000, 1))           # 10,000 copies, one a row
mixed = rng.permuted(rows, axis=1)          # shuffle each row by itself
gaps = mixed[:, :12].mean(axis=1) - mixed[:, 12:].mean(axis=1)

extreme = (np.abs(gaps) >= np.abs(observed) - 1e-9).sum()
print(extreme, "of 10000 at least as far from 0")
print(f"p-value {(extreme + 1) / (10_000 + 1):.3f}")
counts, _ = np.histogram(gaps, bins=np.arange(-6.5, 7.5))
print(counts.tolist())`),
      /* drawn 8 to the right, so that the upright axis is not in the middle of the bars */
      { fig: { x: [0.5, 15.5], y: [0, 2500], h: 280, pad: { l: 44, r: 40 }, axes: { x: "marks", y: "shuffles", xt: [-6, -4, -2, 0, 2, 4, 6].map(function (v) { return { v: v + 8, label: String(v).replace("-", "−") }; }) }, items: [
        { bars: bars(1.5, 1, [0, 28, 149, 500, 1112, 1979, 2360, 1940, 1252, 515, 148, 17, 0]), fill: "accent", alpha: 0.35 },
        { vline: 11.92, label: "observed, 3.92", c: "text" },
        { vline: 4.08, c: "text" }
      ], cap: "The gap in 10,000 shuffles, when only chance is at work. About 2% lie on or beyond the two dashed lines." } },
      { ul: [ "A gap of 3.9 or more, either way, turns up in only about 2% of the shuffles.", "Chance alone would seldom do this. That is evidence against H₀." ] },
      page("Rules"),
      call("key", "The p-value, exactly", [
        "The probability, **if the null hypothesis is true**, of a result at least as extreme as the one observed."
      ]),
      { ul: [
        "It is worked out **assuming** H₀. So it cannot be the probability that H₀ is true.",
        "It is not \"the chance the result is luck\". It says nothing about how **large** the difference is.",
        "Choose the **significance level**, α (often 0.05), **before** you see the data.",
        "p ≤ α: **reject H₀**. The result is called statistically significant.",
        "p > α: there is **not enough evidence** to reject H₀. That does not show H₀ is true.",
        "Add 1 to both counts: the real arrangement is one of the possible ones. So p is never 0."
      ] },
      { h: "One tail or two" },
      { ul: [
        "**Two-tailed**, H₁: the means **differ**. Count gaps at least as large in either direction.",
        "**One-tailed**, H₁: quizzing gives **more**. Count only gaps that way.",
        "Choose before you look. Choosing the side after you see the data doubles your false alarms."
      ] },
      run("tails", "the same shuffles, two questions", P`
import numpy as np

quiz = np.array([31, 27, 34, 29, 36, 25, 33, 30, 35, 28, 32, 26])
reread = np.array([26, 24, 30, 22, 31, 27, 25, 33, 21, 28, 29, 23])
observed = quiz.mean() - reread.mean()
rng = np.random.default_rng(0)
rows = np.tile(np.concatenate([quiz, reread]), (10_000, 1))
mixed = rng.permuted(rows, axis=1)
gaps = mixed[:, :12].mean(axis=1) - mixed[:, 12:].mean(axis=1)

one = (gaps >= observed - 1e-9).sum()
two = (np.abs(gaps) >= np.abs(observed) - 1e-9).sum()
print(f"one tail  {(one + 1) / 10_001:.3f}")
print(f"two tails {(two + 1) / 10_001:.3f}")`),
      page("Variations"),
      { h: "Two ways to be wrong" },
      { table: { head: ["", "H₀ is true", "H₀ is false"], rows: [
        ["You reject H₀", "**Type I error**: a false alarm", "right"],
        ["You do not reject H₀", "right", "**Type II error**: a miss"]
      ] } },
      { ul: [
        "If H₀ is true, a test at the 5% level raises a false alarm about 5% of the time. That is what the level means. (It can be a little less, when only certain p-values are possible.)",
        "The **power** of a test is its chance of finding a difference that is really there: 1 minus the chance of a type II error.",
        "More data, or a larger real difference, gives more power."
      ] },
      run("errors", "4,000 experiments with 5 in each group", P`
from itertools import combinations

import numpy as np

picks = list(combinations(range(10), 5))     # every way to choose 5 from 10
sign = np.full((len(picks), 10), -1.0)
for row, pick in enumerate(picks):
    sign[row, list(pick)] = 1.0
print(len(picks), "ways to split")

rng = np.random.default_rng(1)
for shift in [0, 1, 2]:
    data = rng.normal(0, 1, size=(10, 4000))
    data[:5] += shift                         # the real difference
    gaps = np.abs(sign @ data)                # one row a split, one column an experiment
    p = (gaps >= gaps[0] - 1e-9).mean(axis=0)
    print(f"real difference {shift}: rejected {(p <= 0.05).mean():.0%}")`),
      { ul: [
        "With groups this small you can try **every** split, so no random numbers are needed for p. `picks[0]` is the real one.",
        "No real difference: about 5% false alarms.",
        "A real difference of one standard deviation: found only about a quarter of the time. The rest were misses, so \"not significant\" did not mean \"no difference\"."
      ] },
      { h: "How large is it?" },
      { ul: [
        "The **effect size** is the difference itself. Give it in its own units first: 3.9 marks out of 40.",
        "**Cohen's d** divides it by the standard deviation, so different studies can be compared."
      ] },
      run("size", "a tiny effect, a very small p-value", P`
from statistics import NormalDist

import numpy as np

rng = np.random.default_rng(8)
a = rng.normal(60.2, 12, size=50_000)
b = rng.normal(60.0, 12, size=50_000)
gap = a.mean() - b.mean()
se = np.sqrt(a.var(ddof=1) / len(a) + b.var(ddof=1) / len(b))
p = 2 * (1 - NormalDist().cdf(abs(gap / se)))
d = gap / np.sqrt((a.var(ddof=1) + b.var(ddof=1)) / 2)
print(f"gap {gap:.2f} marks, p = {p:.4f}, d = {d:.3f}")`),
      { ul: [
        "With 50,000 in each group the gap is close to normally distributed, so the normal distribution gives p.",
        "Significant does not mean important. A gain of 0.2 of a mark is of no use to anyone."
      ] },
      { h: "Many tests at once" },
      run("many", "the chance of at least one false alarm", P`
for tests in [1, 5, 20]:
    plain = 1 - 0.95 ** tests
    strict = 1 - (1 - 0.05 / tests) ** tests
    print(f"{tests:>2} tests: {plain:.0%}, or {strict:.1%} with 0.05 / {tests}")`),
      { ul: [
        "That is for independent tests with every H₀ true. Test 20 things that do nothing, and one is likely to look significant.",
        "The **Bonferroni** correction: divide α by the number of tests. Say how many you did, not just the one that worked.",
        "Checking as the data comes in, and stopping when p is small, is many tests too. Here the standard deviation is known to be 1:"
      ] },
      run("peek", "ten looks instead of one, with nothing there", P`
import numpy as np

rng = np.random.default_rng(2)
x = rng.normal(0, 1, size=(5000, 100))      # 5,000 experiments, true mean 0
looks = np.arange(10, 101, 10)
z = x.cumsum(axis=1)[:, looks - 1] / np.sqrt(looks)
print(f"one look at the end: {(np.abs(z[:, -1]) > 1.96).mean():.0%} false alarms")
print(f"stop at any look:    {(np.abs(z) > 1.96).any(axis=1).mean():.0%} false alarms")`),
      { h: "Welch's t-test" },
      { ul: [
        "**Welch's t** is the gap divided by its standard error. It does not assume that the two groups have equal spreads.",
        "Its null hypothesis is that the two **population means** are equal."
      ] },
      run("welch", "the statistic by hand", P`
import numpy as np

quiz = np.array([31, 27, 34, 29, 36, 25, 33, 30, 35, 28, 32, 26])
reread = np.array([26, 24, 30, 22, 31, 27, 25, 33, 21, 28, 29, 23])
se = np.sqrt(quiz.var(ddof=1) / len(quiz) + reread.var(ddof=1) / len(reread))
print(f"standard error {se:.3f}")
print(f"t = {(quiz.mean() - reread.mean()) / se:.3f}")`),
      { ul: [ "SciPy turns t into a p-value. It is not in the app: run this on your own computer." ] },
      py("Welch's test, its interval, and SciPy's own permutation test", P`
import numpy as np
from scipy import stats

quiz = np.array([31, 27, 34, 29, 36, 25, 33, 30, 35, 28, 32, 26])
reread = np.array([26, 24, 30, 22, 31, 27, 25, 33, 21, 28, 29, 23])

res = stats.ttest_ind(quiz, reread, equal_var=False)
print(f"Welch: t = {res.statistic:.3f}, df = {res.df:.1f}, p = {res.pvalue:.4f}")
low, high = res.confidence_interval(0.95)
print(f"95% interval for the difference: {low:.2f} to {high:.2f}")


def gap(x, y, axis):
    return x.mean(axis=axis) - y.mean(axis=axis)


res = stats.permutation_test((quiz, reread), gap, n_resamples=10_000,
                             alternative="two-sided", rng=np.random.default_rng(0))
print(f"permutation: p = {res.pvalue:.4f}")`),
      text("what it prints", P`
Welch: t = 2.607, df = 22.0, p = 0.0161
95% interval for the difference: 0.80 to 7.03
permutation: p = 0.0184`),
      { ul: [
        "`equal_var=False` asks for Welch. Left out, you get Student's test, which assumes equal spreads.",
        "The interval is for the difference in means. It does not contain 0, which agrees with p < 0.05, and it shows how uncertain the size is.",
        "The three p-values are close, because the tests ask nearly the same question."
      ] },
      { table: { head: ["Test", "It assumes"], rows: [
        ["permutation", "under H₀ every relabelling is equally likely: random groups, or two samples from the same distribution"],
        ["Welch's t", "independent random samples, each roughly normal or large enough for its mean to be"]
      ] } },
      page("Under the hood"),
      { ul: [
        "24 students can be split into two groups of 12 in 2,704,156 ways. H₀ makes every one equally likely.",
        "The exact p-value is the share of those with a gap at least as large. 10,000 random shuffles estimate it.",
        "The estimate has a standard error too, √(p(1 − p) / 10,000): about 0.0014 here."
      ] },
      page("Pitfalls"),
      { h: "=< for ≤ — SyntaxError" },
      run("pit-le", "the equals sign comes second", P`
p = 0.02
if p =< 0.05:
    print("reject")`),
      { h: "shuffle returns nothing — TypeError" },
      run("pit-shuffle", "it changes the array; permutation returns a new one", P`
import numpy as np

rng = np.random.default_rng(0)
marks = np.array([31, 27, 26, 24])
mixed = rng.shuffle(marks)
print(mixed[:2])`),
      { h: "A tail lost to a minus sign" },
      run("pit-tail", "the groups the other way round", P`
import numpy as np

gaps = np.array([-4, -3, -2, -1, -1, 0, 1, 1, 2, 3, 4])
observed = -3
print((gaps >= observed).sum(), "of", len(gaps))
print((np.abs(gaps) >= abs(observed)).sum(), "of", len(gaps))`),
      { ul: [ "Take the size of **both** sides for a two-tailed test." ] },
      { h: "Pairs treated as two groups" },
      run("pit-pairs", "the same eight people, before and after", P`
import numpy as np

before = np.array([41, 55, 62, 48, 70, 35, 58, 66])
after = np.array([44, 57, 66, 49, 73, 39, 60, 69])
change = after - before
rng = np.random.default_rng(0)

mixed = rng.permuted(np.tile(np.concatenate([before, after]), (5000, 1)), axis=1)
gaps = mixed[:, :8].mean(axis=1) - mixed[:, 8:].mean(axis=1)
print(f"as two groups {(np.abs(gaps) >= change.mean() - 1e-9).mean():.2f}")

flips = rng.choice([-1, 1], size=(5000, 8)) * change
print(f"as pairs      {(np.abs(flips.mean(axis=1)) >= change.mean() - 1e-9).mean():.3f}")`),
      { ul: [ "Everyone improved, but the differences **between** people hid it.", "For pairs, H₀ says each change could as well have been a fall: so flip its sign at random. In SciPy, `ttest_rel` tests pairs." ] },
      { h: "p equals 0" },
      run("pit-zero", "none in 200 is not never", P`
extreme, shuffles = 0, 200
print(extreme / shuffles)
print(f"{(extreme + 1) / (shuffles + 1):.3f}")`),
      page("Choosing"),
      { table: { head: ["You have", "Use"], rows: [
        ["two groups, and any statistic (median, range…)", "a permutation test"],
        ["two groups, comparing means", "Welch's t-test, or a permutation test"],
        ["the same people twice", "a test on the changes: `ttest_rel`, or sign flips"],
        ["counts in categories", "chi-squared (PA3.3)"],
        ["the size of a difference", "a confidence interval"]
      ] } },
      page("Connections"),
      { ul: [
        "**Maths Statistics:** the same H₀, H₁, significance level and tails as your binomial and normal hypothesis tests. Only the distribution under H₀ is new: here you make it by shuffling.",
        "**Back:** PA3.1 standard errors and intervals.",
        "**Next:** PA3.3 tests counts. **Later:** PA3.4 says why chance must choose the groups before you may claim a cause."
      ] },
      page("Good practice"),
      { ul: [
        "Write down H₀, H₁, the test, α and the size of the sample before you collect the data.",
        "Report the difference, its interval **and** p: \"3.9 marks more (95% interval 0.8 to 7.0, p = 0.02)\".",
        "Report the tests that found nothing, too."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Which results stand?* and *Every split*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [
        ["one shuffle", "`rng.permutation(both)`"],
        ["a shuffle a row", "`rng.permuted(np.tile(both, (10_000, 1)), axis=1)`"],
        ["two tails", "`(np.abs(gaps) >= np.abs(observed)).sum()`"],
        ["p", "`(extreme + 1) / (shuffles + 1)`"],
        ["every split", "`combinations(range(n), k)`"],
        ["Welch in SciPy", "`stats.ttest_ind(a, b, equal_var=False)`"],
        ["Bonferroni", "reject when `p <= alpha / tests`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np
gaps = np.array([0, 2, -3, 1, 3, -1, 4, -2, 0])
observed = 3
print((gaps >= observed).sum(), (np.abs(gaps) >= observed).sum())
print(((np.abs(gaps) >= observed).sum() + 1) / (len(gaps) + 1))`, why: "3 and 4 are at least 3; so is the size of −3. Then add 1 to both counts: 4 / 10.", concepts: ["da-pvalue"] },
        { id: "p2", src: P`
from itertools import combinations
splits = list(combinations([1, 2, 6, 9], 2))
print(len(splits))
print([sum(s) for s in splits])`, why: "Four values split into two pairs in 6 ways. These are the first group's totals.", concepts: ["da-permtest"] },
        { id: "p3", src: P`
alpha = 0.05
ps = [0.004, 0.03, 0.2, 0.012]
print([p <= alpha for p in ps].count(True))
print([p <= alpha / len(ps) for p in ps].count(True))`, why: "Bonferroni's limit is 0.05 / 4 = 0.0125.", concepts: ["da-errors"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap: gaps at least as large as the observed one, in either direction.", src: "import numpy as np\n\ngaps = np.array([-5, 1, 5, 0, 6])\nobserved = -5\nprint(int((np.abs(gaps) @@ abs(observed)).sum()))", out: "3", answer: ">=", concepts: ["da-pvalue"] } ],
      bug: [ { id: "b1", q: "It should shuffle the marks and print how many there are: 4.", src: "import numpy as np\n\nrng = np.random.default_rng(0)\nboth = np.array([31, 27, 26, 24])\nmixed = rng.shuffle(both)\nprint(len(mixed))", out: "4", fixedText: "prints 4", why: "shuffle changes the array and returns None; use rng.permutation(both).", concepts: ["da-permtest"] } ]
    },
    flashcards: [
      ["What is a p-value?", "The probability, if the null hypothesis is true, of a result at least as extreme as the one observed."],
      ["Why may a permutation test shuffle the labels?", "If H₀ is true, the labels make no difference, so every arrangement is equally likely."],
      ["p > α means…", "Not enough evidence to reject H₀. It does not show that H₀ is true."],
      ["Type I against type II error?", "Rejecting a true H₀ (a false alarm), against not rejecting a false one (a miss)."],
      ["What is power?", "The chance of rejecting H₀ when a real difference of a given size exists."],
      ["Ten tests at once: Bonferroni's limit for α = 0.05?", "0.005 for each test."],
      ["What does Welch's t-test not assume?", "That the two populations have the same spread."]
    ],
    quiz: [
      { q: "p = 0.03. Which is right?", opts: ["There is a 3% chance that H₀ is true", "There is a 97% chance that quizzing yourself really raises marks", "If H₀ is true, a result at least this extreme has a 3% chance", "The difference is 3% of the mean"], ans: 2, why: "p is worked out assuming H₀. It is not a probability about H₀." },
      { q: "You choose the 5% level, and H₀ is true. How often will the test reject it?", opts: ["Never", "About 5% of the time", "About 95% of the time", "It depends how large the effect is"], ans: 1, why: "That is what the level sets: the rate of type I errors." },
      { q: "A huge study finds p = 0.0001 and a gain of 0.1 marks out of 100. The gain is…", opts: ["significant, but too small to matter", "large, because p is so small", "zero, because it would round to nothing at all", "probably a type II error"], ans: 0, why: "p is not the size of the effect." },
      { q: "You see that group B did better, then choose a one-tailed test for B. The real false-alarm rate is about…", opts: ["2.5% when you planned 5%", "5%, exactly as you planned", "0%, since you looked at the data", "10% when you planned 5%"], ans: 3, why: "You would have done the same for A: both tails, 5% each." }
    ]
  });

  K.add({ tasks: {
    "PA3.2-many": { lesson: "PA3.2", title: "Which results stand?", tier: "warm-up", minutes: 12, concepts: ["da-errors", "da-pvalue"], requires: ["py-comp", "py-fstring"],
      statement: ["The first line is a significance level, the second the p-values of several independent tests.", "Print how many are significant on their own, how many still are with the Bonferroni correction, and the chance of at least one false alarm if every H₀ is true and each test uses the plain level (two decimal places).", "A p-value **equal** to its limit is significant."],
      starter: "alpha = float(input())\nps = [float(p) for p in input().split()]\n",
      examples: [{ stdin: "0.05\n0.003 0.04 0.3 0.02", out: "significant 3\nbonferroni 1\nfalse alarm 0.19" }],
      hidden: [{ stdin: "0.05\n0.05", out: "significant 1\nbonferroni 1\nfalse alarm 0.05" }, { stdin: "0.01\n0.01 0.0004 0.2 0.009 0.5 0.6 0.7 0.8", out: "significant 3\nbonferroni 1\nfalse alarm 0.08" }, { stdin: "0.1\n0.9 0.8 0.4", out: "significant 0\nbonferroni 0\nfalse alarm 0.27" }],
      hints: ["Count with sum(p <= alpha for p in ps).", "Bonferroni's limit is alpha / len(ps).", "The chance that none is a false alarm is (1 - alpha) ** len(ps). Take it from 1."],
      answer: P`
alpha = float(input())
ps = [float(p) for p in input().split()]
print("significant", sum(p <= alpha for p in ps))
print("bonferroni", sum(p <= alpha / len(ps) for p in ps))
print(f"false alarm {1 - (1 - alpha) ** len(ps):.2f}")` },
    "PA3.2-exact": { lesson: "PA3.2", title: "Every split", tier: "core", minutes: 22, concepts: ["da-permtest", "da-pvalue"], requires: ["np-vector", "py-for"],
      statement: ["Two lines of whole numbers: two small groups, not always the same size.", "Do an **exact** permutation test. Pool the values, and try **every** way to choose the first group from them.", "Print the observed gap (first mean minus second, two decimal places), the number of splits, and the two-tailed p-value (four decimal places): the share of splits whose gap is at least as far from 0. The real split is one of them, so do not add 1.", "Two equal gaps can differ in the last decimal place: count a split when its size is at least the observed size minus 1e-9."],
      starter: "from itertools import combinations\n\nfirst = [int(x) for x in input().split()]\nsecond = [int(x) for x in input().split()]\nboth = first + second\n",
      examples: [{ stdin: "9 12 11\n5 8 7", out: "gap 4.00\nsplits 20\np 0.1000" }],
      hidden: [{ stdin: "3 4 5 2\n9 8 7 12", out: "gap -5.50\nsplits 70\np 0.0286" }, { stdin: "5 9\n6 1 2", out: "gap 4.00\nsplits 10\np 0.3000" }, { stdin: "4 4\n4 4 4", out: "gap 0.00\nsplits 10\np 1.0000" }, { stdin: "10 14 8 13 9\n11 12 7 15 10 6", out: "gap 0.63\nsplits 462\np 0.7641" }],
      rules: [uses(/combinations\s*\(|permutations\s*\(/, "Try every split with combinations.")],
      hints: ["for pick in combinations(range(len(both)), len(first)): gives the positions of one first group.", "Its total is sum(both[i] for i in pick). The rest have sum(both) minus that.", "Compare abs(gap) with abs(observed) - 1e-9, and divide the count by the number of splits."],
      answer: P`
from itertools import combinations

first = [int(x) for x in input().split()]
second = [int(x) for x in input().split()]
both = first + second


def gap(total):
    return total / len(first) - (sum(both) - total) / len(second)


observed = gap(sum(first))
gaps = [gap(sum(both[i] for i in pick)) for pick in combinations(range(len(both)), len(first))]
extreme = sum(abs(g) >= abs(observed) - 1e-9 for g in gaps)
print(f"gap {observed:.2f}")
print(f"splits {len(gaps)}")
print(f"p {extreme / len(gaps):.4f}")` }
  } });

  K.add({ cards: {
    "pa32-perm": { lesson: "PA3.2", kind: "write", concepts: ["da-permtest"], vary: function (r) {
      var a = some(r, 3, 12, 30), b = some(r, 3, 8, 24), all = a.concat(b), T = sum(all), obs = Math.abs(2 * sum(a) - T), n = 0;
      for (var i = 0; i < 6; i++) for (var j = i + 1; j < 6; j++) for (var k = j + 1; k < 6; k++) if (Math.abs(2 * (all[i] + all[j] + all[k]) - T) >= obs) n++;
      var head = "from itertools import combinations\n\na = [" + a.join(", ") + "]\nb = [" + b.join(", ") + "]\n";
      return { prompt: "Try every way to choose 3 of the 6 values as the first group. Print how many of the 20 splits have a gap between the means at least as large as the real one, in either direction.", starter: head,
        cases: [{ stdin: "", out: String(n) }],
        answer: head + "both = a + b\nobserved = abs(sum(a) - sum(b))\nprint(sum(abs(2 * sum(both[i] for i in p) - sum(both)) >= observed for p in combinations(range(6), 3)))" }; } },
    "pa32-pvalue": { lesson: "PA3.2", kind: "write", concepts: ["da-pvalue"], vary: function (r) {
      var g = some(r, 19, -6, 6), obs = (3 + r(3)) * (r(2) ? 1 : -1), n = g.filter(function (x) { return Math.abs(x) >= Math.abs(obs); }).length;
      var head = "import numpy as np\n\ngaps = np.array([" + g.join(", ") + "])\nobserved = " + obs + "\n";
      return { prompt: "`gaps` holds the gap from each of 19 shuffles. Print the two-tailed p-value to two decimal places, counting the real arrangement too.", starter: head,
        cases: [{ stdin: "", out: ((n + 1) / 20).toFixed(2) }],
        answer: head + "extreme = (np.abs(gaps) >= abs(observed)).sum()\nprint(f\"{(extreme + 1) / (len(gaps) + 1):.2f}\")" }; } },
    "pa32-errors": { lesson: "PA3.2", kind: "write", concepts: ["da-errors"], vary: function (r) {
      var k = 3 + r(28), a = [0.01, 0.05, 0.1][r(3)];
      var head = "tests, alpha = " + k + ", " + a + "\n";
      return { prompt: "Every H₀ is true and the tests are independent. Print the chance of at least one false alarm, to three decimal places, then the Bonferroni limit for each test, to five.", starter: head,
        cases: [{ stdin: "", out: (1 - Math.pow(1 - a, k)).toFixed(3) + "\n" + (a / k).toFixed(5) }],
        answer: head + "print(f\"{1 - (1 - alpha) ** tests:.3f}\")\nprint(f\"{alpha / tests:.5f}\")" }; } }
  } });

  /* ================================================================
     PA3.3 Counts and fairness
     ================================================================ */
  K.add({ concepts: {
    "da-chistat": { name: "The chi-squared statistic", lesson: "PA3.3", about: "how far counts are from what you expected" },
    "da-chisim": { name: "Chi-squared by simulation", lesson: "PA3.3", about: "what chance gives, and degrees of freedom" },
    "da-twoway": { name: "Two-way tables", lesson: "PA3.3", about: "are two categories independent?" }
  } });

  K.lesson("PA3.3", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "You roll a die 120 times. A fair die should give each face about 20 times.",
        "You get 13, 22, 16, 17, 18 and 34. (These rolls are made up.)",
        "Six gaps, some up and some down. Is the die unfair, or is this ordinary chance?",
        "The **chi-squared test** turns all the gaps into one number, and asks how often chance alone gives one that large."
      ] },
      page("Core idea"),
      { ul: [
        "**Observed** counts, O: what you got.",
        "**Expected** counts, E: what the null hypothesis predicts. Here H₀ is \"the die is fair\", so each E is 120 / 6 = 20.",
        "For each category, work out (O − E)² / E. Add them up. That is **chi-squared**, χ²."
      ] },
      run("stat", "chi-squared by hand", P`
import numpy as np

observed = np.array([13, 22, 16, 17, 18, 34])
expected = np.full(6, observed.sum() / 6)
parts = (observed - expected) ** 2 / expected
print("expected", expected.tolist())
print("parts   ", parts.round(2).tolist())
print(f"chi-squared {parts.sum():.2f}")`),
      { ul: [
        "Squaring stops the ups and downs cancelling.",
        "Dividing by E keeps it fair: 14 too many matters more when you expected 20 than when you expected 2,000.",
        "The six gives 9.8 of the 13.9. It is where the die looks odd."
      ] },
      { p: "Is 13.9 large? Roll a fair die 120 times, 10,000 times over, and see:" },
      run("sim", "what a fair die does", P`
import numpy as np

observed = np.array([13, 22, 16, 17, 18, 34])
expected = 20
chi = ((observed - expected) ** 2 / expected).sum()

rng = np.random.default_rng(0)
rolls = rng.multinomial(120, [1 / 6] * 6, size=10_000)
print("one fair game", rolls[0].tolist())
fair = ((rolls - expected) ** 2 / expected).sum(axis=1)

extreme = (fair >= chi - 1e-9).sum()
print(f"{extreme} of 10000 reach {chi:.1f}")
print(f"p-value {(extreme + 1) / 10_001:.3f}")
counts, _ = np.histogram(fair, bins=np.arange(0, 22))
print(counts.tolist())`),
      { ul: [ "`rng.multinomial(n, shares)` puts n things into categories at random, and returns the counts. With `size` it gives one row a repeat." ] },
      { fig: { x: [0, 21], y: [0, 1700], h: 280, pad: { l: 44, r: 40 }, axes: { x: "χ²", y: "games" }, items: [
        { bars: bars(0, 1, [324, 1123, 1480, 1542, 1332, 1128, 845, 628, 473, 343, 252, 176, 122, 81, 55, 28, 27, 13, 6, 7, 3]), fill: "accent", alpha: 0.35 },
        { fn: "1329.8*x^1.5*exp(0-x/2)", from: 0, to: 21, c: "accent2", w: 2 },
        { vline: 13.9, label: "observed, 13.9", c: "text" }
      ], cap: "χ² for 10,000 games with a fair die. The curve is the chi-squared distribution with 5 degrees of freedom." } },
      { ul: [ "A fair die reaches 13.9 in about 1.6% of games. At the 5% level you reject H₀: there is evidence that the die is not fair." ] },
      page("Rules"),
      { ul: [
        "χ² is 0 when every count is exactly as expected. It is never negative.",
        "Only a **large** χ² is evidence against H₀, so p is the share at or **above** yours. A gap up or down both make it larger.",
        "The p-value means what it did in PA3.2: the chance, if H₀ is true, of a χ² at least this large.",
        "Use **counts**, never percentages or averages.",
        "Each thing is counted once, in one category, and does not affect the others.",
        "The expected counts must add up to the same total as the observed ones."
      ] },
      { h: "Degrees of freedom" },
      { ul: [
        "The **degrees of freedom**, df, is the number of counts that are free to vary.",
        "With 6 faces and a fixed total of 120, five counts fix the sixth. So df = categories − 1 = 5.",
        "More categories give more gaps to add, so an ordinary χ² is larger. On average it equals df."
      ] },
      run("df", "ordinary chance, for 4, 6 and 10 categories", P`
import numpy as np

rng = np.random.default_rng(0)
for k in [4, 6, 10]:
    counts = rng.multinomial(20 * k, [1 / k] * k, size=10_000)
    chi = ((counts - 20) ** 2 / 20).sum(axis=1)
    top = np.percentile(chi, 95)
    print(f"{k:>2} categories, df {k - 1}: mean {chi.mean():.1f}, 5% are above {top:.1f}")`),
      { ul: [ "The same χ² of 13.9 would be ordinary for 10 categories, and rare for 4." ] },
      page("Variations"),
      { h: "Shares that are not equal" },
      { ul: [ "A game says its prizes are 70% common, 25% rare and 5% epic. You count 200 of them." ] },
      run("shares", "expected = total × share", P`
import numpy as np

observed = np.array([150, 40, 10])
expected = observed.sum() * np.array([0.70, 0.25, 0.05])
print("expected", expected.round(1).tolist())
chi = ((observed - expected) ** 2 / expected).sum()

rng = np.random.default_rng(1)
fair = rng.multinomial(200, [0.70, 0.25, 0.05], size=10_000)
sims = ((fair - expected) ** 2 / expected).sum(axis=1)
p = ((sims >= chi - 1e-9).sum() + 1) / 10_001
print(f"chi-squared {chi:.2f}, p = {p:.2f}")`),
      { ul: [ "p is large. These counts are what the stated shares often give. That does not prove the shares are right." ] },
      { h: "A two-way table" },
      { ul: [
        "Now each thing has **two** categories. 160 made-up students: which year, and how they travel.",
        "H₀: the two are **independent**. The year tells you nothing about the travel.",
        "Then each expected count is row total × column total / grand total."
      ] },
      run("twoway", "expected counts if year does not matter", P`
import numpy as np

#                   bus walk car
table = np.array([[36, 24, 20],     # year 12
                  [20, 36, 24]])    # year 13
rows = table.sum(axis=1)
cols = table.sum(axis=0)
expected = np.outer(rows, cols) / table.sum()
print(expected)
chi = ((table - expected) ** 2 / expected).sum()
df = (len(rows) - 1) * (len(cols) - 1)
print(f"chi-squared {chi:.3f}, df {df}")`),
      { ul: [
        "`np.outer(a, b)` multiplies every item of `a` by every item of `b`, into a table.",
        "df = (rows − 1) × (columns − 1). The totals fix the last row and the last column."
      ] },
      { p: "For the p-value, use the idea from PA3.2. If year does not matter, you may shuffle it:" },
      run("shuffle", "5,000 shuffles of the travel labels", P`
import numpy as np

table = np.array([[36, 24, 20],
                  [20, 36, 24]])
expected = np.outer(table.sum(axis=1), table.sum(axis=0)) / table.sum()
chi = ((table - expected) ** 2 / expected).sum()

year = np.repeat([0, 0, 0, 1, 1, 1], table.ravel())     # one label a student
travel = np.repeat([0, 1, 2, 0, 1, 2], table.ravel())
rng = np.random.default_rng(0)
extreme = 0
for _ in range(5000):
    cell = year * 3 + rng.permutation(travel)           # 0 to 5
    mixed = np.bincount(cell, minlength=6).reshape(2, 3)
    extreme += ((mixed - expected) ** 2 / expected).sum() >= chi - 1e-9
print(f"p-value {(extreme + 1) / 5001:.3f}")`),
      { ul: [ "The totals stay the same in every shuffle, so the expected counts do too.", "p is below 0.05: evidence that year and travel are linked. It does not say why." ] },
      { h: "Small expected counts" },
      { ul: [
        "The smooth chi-squared curve is an **approximation**. It is good when the expected counts are large enough.",
        "The usual rule: every **expected** count should be at least **5**. (It is about E, not O.)",
        "If not, join categories that belong together, or simulate."
      ] },
      run("small", "false alarms when E is 0.4", P`
import numpy as np

shares = np.array([0.94, 0.02, 0.02, 0.02])
rng = np.random.default_rng(0)
limit = 7.815                                # the curve's 5% point for df 3
for n in [20, 1000]:
    e = n * shares
    counts = rng.multinomial(n, shares, size=20_000)
    chi = ((counts - e) ** 2 / e).sum(axis=1)
    print(f"n {n:>4}, smallest E {e.min():.1f}: {(chi > limit).mean():.1%} rejected")`),
      { ul: [ "It should be 5%. With 20 things it is nearly double." ] },
      { h: "The same in SciPy" },
      { ul: [ "SciPy knows the curve, so there is no simulation. It is not in the app: run this on your own computer." ] },
      py("chisquare for one list, chi2_contingency for a table", P`
import numpy as np
from scipy import stats

rolls = [13, 22, 16, 17, 18, 34]
res = stats.chisquare(rolls)                 # equal expected counts, unless given
print(f"die: chi2 = {res.statistic:.2f}, p = {res.pvalue:.4f}")

res = stats.chisquare([150, 40, 10], f_exp=[140, 50, 10])
print(f"prizes: chi2 = {res.statistic:.2f}, p = {res.pvalue:.4f}")

travel = np.array([[36, 24, 20], [20, 36, 24]])
res = stats.chi2_contingency(travel)
print(f"travel: chi2 = {res.statistic:.3f}, df = {res.dof}, p = {res.pvalue:.4f}")

pages = np.array([[30, 70], [44, 56]])
for correction in [True, False]:
    res = stats.chi2_contingency(pages, correction=correction)
    print(f"pages, correction={correction}: chi2 = {res.statistic:.3f}, p = {res.pvalue:.4f}")

try:
    stats.chisquare([30, 70], f_exp=[40, 50])
except ValueError as e:
    print("totals of 100 and 90:", type(e).__name__)`),
      text("what it prints", P`
die: chi2 = 13.90, p = 0.0163
prizes: chi2 = 2.71, p = 0.2574
travel: chi2 = 7.335, df = 2, p = 0.0255
pages, correction=True: chi2 = 3.625, p = 0.0569
pages, correction=False: chi2 = 4.204, p = 0.0403
totals of 100 and 90: ValueError`),
      { ul: [
        "The first three agree with the lesson's own numbers.",
        "The **2 by 2** table gives two answers. With df = 1, `chi2_contingency` applies **Yates' correction** unless you say `correction=False`: it moves each observed count 0.5 towards its expected count.",
        "That makes χ² smaller and p larger, so it is more cautious. Here it is the difference between 0.057 and 0.040.",
        "It does nothing to larger tables. Say which you used, and choose before you look.",
        "`chisquare` stops when the two totals differ. Your own NumPy version would not."
      ] },
      page("Under the hood"),
      { ul: [
        "When E is large, each gap (O − E) is close to normally distributed. The **chi-squared distribution** with df = k is the total of k squared standard normal values.",
        "So for df = 1, χ² is the square of one normal value, and the normal distribution gives p. For df = 2, p is exactly e to the power −χ²/2."
      ] },
      run("exact", "SciPy's p-values, from the standard library", P`
from math import exp, sqrt
from statistics import NormalDist

print(f"travel, df 2: {exp(-7.335 / 2):.4f}")

table = [30, 70, 44, 56]
expected = [37, 63, 37, 63]
for move in [0.5, 0]:
    chi = sum((abs(o - e) - move) ** 2 / e for o, e in zip(table, expected))
    p = 2 * (1 - NormalDist().cdf(sqrt(chi)))
    print(f"pages, moved {move}: {chi:.3f}, p = {p:.4f}")`),
      page("Pitfalls"),
      { h: "A comma missing in a table — SyntaxError" },
      run("pit-comma", "between two numbers in a row", P`
import numpy as np

table = np.array([[36, 24 20],
                  [20, 36, 24]])
print(table.sum())`),
      { h: "Totals that will not multiply — ValueError" },
      run("pit-shape", "two totals against three: use np.outer", P`
import numpy as np

table = np.array([[36, 24, 20], [20, 36, 24]])
print(table.sum(axis=1) * table.sum(axis=0) / table.sum())`),
      { h: "Percentages in place of counts" },
      run("pit-percent", "the same shares, a different answer", P`
import numpy as np

def chi(observed):
    expected = observed.sum() / len(observed)
    return ((observed - expected) ** 2 / expected).sum()

print(f"{chi(np.array([240, 160])):.1f}")   # 400 answers
print(f"{chi(np.array([60, 40])):.1f}")     # the same as percentages`),
      { ul: [ "χ² grows with the number of things counted. Percentages throw that number away." ] },
      { h: "Dividing by the observed counts" },
      run("pit-observed", "a zero count breaks it, and the rest are wrong", P`
import numpy as np

observed = np.array([5, 25, 30])
expected = np.array([20, 20, 20])
print(f"{((observed - expected) ** 2 / observed).sum():.2f} is wrong")
print(f"{((observed - expected) ** 2 / expected).sum():.2f} is right")`),
      { h: "Expected counts with another total" },
      run("pit-total", "check that the two totals match", P`
import numpy as np

observed = np.array([52, 48])
expected = np.array([60, 60])
print(observed.sum() == expected.sum())
print(f"{((observed - expected) ** 2 / expected).sum():.2f}")`),
      page("Choosing"),
      { table: { head: ["You have", "Use"], rows: [
        ["one list of counts, and expected shares", "chi-squared, df = categories − 1"],
        ["a table of two categories", "chi-squared, df = (rows − 1)(columns − 1)"],
        ["yes or no, against one stated chance", "a binomial test"],
        ["expected counts under 5", "join categories, or simulate"],
        ["measurements, not counts", "a test of means (PA3.2)"]
      ] } },
      page("Connections"),
      { ul: [
        "**Maths Statistics:** the binomial hypothesis test handles two categories, a success or not. Chi-squared handles many at once. (The chi-squared test itself is in Further Maths.)",
        "**Back:** PA1.6 groups and counts; PA3.2 the p-value and the shuffle.",
        "**Next:** PA3.4 looks at two **measurements** together. **Later:** PA3.5 tests a game's drop rates."
      ] },
      page("Good practice"),
      { ul: [
        "Fix the expected shares before you see the counts, from a rule or a claim.",
        "Look at the parts, not only the total: they show which category is odd.",
        "Report the counts, χ², df and p. The reader can then check you."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Is it fair?*, *How often by chance?* and *Two categories*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [
        ["χ²", "`((o - e) ** 2 / e).sum()`"],
        ["expected, from shares", "`o.sum() * shares`"],
        ["expected, in a table", "`np.outer(rows, cols) / table.sum()`"],
        ["simulated counts", "`rng.multinomial(n, shares, size=10_000)`"],
        ["p by simulation", "`((sims >= chi - 1e-9).sum() + 1) / (len(sims) + 1)`"],
        ["one list, in SciPy", "`stats.chisquare(o, f_exp=e)`"],
        ["a table, in SciPy", "`stats.chi2_contingency(table)`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np
o = np.array([12, 8, 10])
e = np.array([10, 10, 10])
print(((o - e) ** 2 / e).tolist())
print(((o - e) ** 2 / e).sum().round(2), "df", len(o) - 1)`, why: "4 / 10 twice, and 0. Three categories leave two free.", concepts: ["da-chistat"] },
        { id: "p2", src: P`
import numpy as np
table = np.array([[10, 20], [30, 40]])
print(table.sum(axis=1).tolist(), table.sum(axis=0).tolist())
print((np.outer(table.sum(axis=1), table.sum(axis=0)) / 100).tolist())`, why: "Row total × column total / 100: 30 × 40 / 100 = 12, and so on.", concepts: ["da-twoway"] },
        { id: "p3", src: P`
import numpy as np
sims = np.array([0.4, 5.2, 1.1, 7.9, 2.6, 0.9, 3.3, 6.1, 1.8])
print((sims >= 5.2).sum())
print(((sims >= 5.2).sum() + 1) / (len(sims) + 1))`, why: "5.2, 7.9 and 6.1 are at least 5.2. Add 1 to both counts: 4 / 10.", concepts: ["da-chisim"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap: the table of expected counts, before dividing by the total.", src: "import numpy as np\n\nrows, cols = np.array([40, 60]), np.array([50, 50])\nprint((np.@@(rows, cols) / 100).tolist())", out: "[[20.0, 20.0], [30.0, 30.0]]", answer: "outer", concepts: ["da-twoway"] } ],
      bug: [ { id: "b1", q: "It should print chi-squared for these counts against 25 each: 4.0.", src: "import numpy as np\n\no = np.array([30, 20, 30, 20])\ne = np.full(4, 25)\nprint(float(((o - e) / e).sum()))", out: "4.0", fixedText: "prints 4.0", why: "Square each gap first: (o - e) ** 2 / e. Without it they cancel.", concepts: ["da-chistat"] } ]
    },
    flashcards: [
      ["The chi-squared statistic?", "The sum of (O − E)² / E over the categories."],
      ["df for one list of k categories with a fixed total?", "k − 1"],
      ["df for a table with r rows and c columns?", "(r − 1)(c − 1)"],
      ["Expected count in a two-way table?", "Row total × column total / grand total."],
      ["What does H₀ say for a two-way table?", "The two categories are independent."],
      ["The usual rule for small counts?", "Every expected count should be at least 5; if not, join categories or simulate."],
      ["What does SciPy do to a 2 by 2 table unless told?", "Yates' correction: each observed count moves 0.5 towards its expected count, so p is larger."]
    ],
    quiz: [
      { q: "A spinner has 8 equal parts. df for testing whether it is fair is…", opts: ["8", "7", "1", "the number of spins minus 1"], ans: 1, why: "Categories minus 1. The number of spins does not matter." },
      { q: "χ² is exactly 0. That means…", opts: ["the test has failed", "H₀ has been shown to be certainly true", "p is 0", "every count equals its expected count"], ans: 3, why: "No gaps at all. p would be 1, and H₀ is still not proved." },
      { q: "In a two-way table, a row total is 40, a column total 30 and the grand total 120. E is…", opts: ["10", "35", "70", "1,200"], ans: 0, why: "40 × 30 / 120." },
      { q: "One category has O = 3 and E = 8. Is the rule about small counts broken?", opts: ["Yes, because 3 is less than 5", "Yes, because the gap is 5 or more", "No, because the rule is about E", "No, because the rule is only for tables"], ans: 2, why: "Expected counts should be at least 5. An observed one can be anything." }
    ]
  });

  K.add({ tasks: {
    "PA3.3-die": { lesson: "PA3.3", title: "Is it fair?", tier: "warm-up", minutes: 12, concepts: ["da-chistat"], requires: ["np-vector", "py-fstring"],
      statement: ["Read one line of counts: how often each side of a die came up. The die may have any number of sides.", "If it is fair, every side has the same expected count. Print that count (one decimal place), chi-squared (two decimal places) and the degrees of freedom."],
      starter: "import numpy as np\n\nobserved = np.array(input().split(), dtype=int)\n",
      examples: [{ stdin: "8 12 9 11 6 14", out: "expected 10.0\nchi-squared 4.20\ndf 5" }],
      hidden: [{ stdin: "61 39", out: "expected 50.0\nchi-squared 4.84\ndf 1" }, { stdin: "5 5 5 5", out: "expected 5.0\nchi-squared 0.00\ndf 3" }, { stdin: "0 9 4 7 3 10 2 5", out: "expected 5.0\nchi-squared 16.80\ndf 7" }],
      hints: ["expected = observed.sum() / len(observed)", "Square each gap, divide by expected, then add.", "df is the number of sides minus 1."],
      answer: P`
import numpy as np

observed = np.array(input().split(), dtype=int)
expected = observed.sum() / len(observed)
chi = ((observed - expected) ** 2 / expected).sum()
print(f"expected {expected:.1f}")
print(f"chi-squared {chi:.2f}")
print("df", len(observed) - 1)` },
    "PA3.3-chance": { lesson: "PA3.3", title: "How often by chance?", tier: "core", minutes: 20, concepts: ["da-chisim", "da-chistat"], requires: ["np-vector", "py-fstring"],
      statement: ["Three lines: a seed, the observed counts, and the expected shares as percentages that add up to 100.", "Print chi-squared (two decimal places). Then simulate: take 5,000 sets of counts in **one** call, `rng.multinomial(n, shares, size=5000)`, with shares as fractions, so that your random numbers match the test's.", "Print the p-value to three decimal places: the share of sets whose chi-squared is at least yours, with 1 added to both counts. Compare with `chi - 1e-9`, because equal values can differ in the last decimal place."],
      starter: "import numpy as np\n\nrng = np.random.default_rng(int(input()))\nobserved = np.array(input().split(), dtype=int)\nshares = np.array(input().split(), dtype=float) / 100\n",
      examples: [{ stdin: "0\n150 40 10\n70 25 5", out: "chi-squared 2.71\np 0.258" }],
      hidden: [{ stdin: "3\n20 10 8 12\n25 25 25 25", out: "chi-squared 6.64\np 0.086" }, { stdin: "8\n9 1\n50 50", out: "chi-squared 6.40\np 0.019" }, { stdin: "5\n10 20 30 40\n10 20 30 40", out: "chi-squared 0.00\np 1.000" }],
      rules: [uses(/multinomial\s*\(/, "Simulate with rng.multinomial.")],
      hints: ["expected = observed.sum() * shares", "Each row of the simulated counts is one set: (sims - expected) ** 2 / expected, then sum(axis=1).", "p is ((sim_chi >= chi - 1e-9).sum() + 1) / 5001."],
      answer: P`
import numpy as np

rng = np.random.default_rng(int(input()))
observed = np.array(input().split(), dtype=int)
shares = np.array(input().split(), dtype=float) / 100
n = observed.sum()
expected = n * shares
chi = ((observed - expected) ** 2 / expected).sum()
sims = rng.multinomial(n, shares, size=5000)
sim_chi = ((sims - expected) ** 2 / expected).sum(axis=1)
extreme = (sim_chi >= chi - 1e-9).sum()
print(f"chi-squared {chi:.2f}")
print(f"p {(extreme + 1) / 5001:.3f}")` },
    "PA3.3-table": { lesson: "PA3.3", title: "Two categories", tier: "core", minutes: 20, concepts: ["da-twoway", "da-chistat"], requires: ["np-array", "py-for"],
      statement: ["Each line is one row of a two-way table of counts.", "Print the table of expected counts if the two categories are independent, one row a line, each count to one decimal place with a space between. Then print chi-squared (two decimal places) and the degrees of freedom.", "Last, print `small` if any **expected** count is under 5, and `ok` if not."],
      starter: "import sys\n\nimport numpy as np\n\ntable = np.array([line.split() for line in sys.stdin], dtype=int)\n",
      examples: [{ stdin: "36 24 20\n20 36 24", out: "28.0 30.0 22.0\n28.0 30.0 22.0\nchi-squared 7.34\ndf 2\nok" }],
      hidden: [{ stdin: "30 70\n44 56", out: "37.0 63.0\n37.0 63.0\nchi-squared 4.20\ndf 1\nok" }, { stdin: "3 12\n17 28\n10 30", out: "4.5 10.5\n13.5 31.5\n12.0 28.0\nchi-squared 2.49\ndf 2\nsmall" }, { stdin: "8 2 10\n12 3 15", out: "8.0 2.0 10.0\n12.0 3.0 15.0\nchi-squared 0.00\ndf 2\nsmall" }],
      hints: ["rows = table.sum(axis=1) and cols = table.sum(axis=0).", "expected = np.outer(rows, cols) / table.sum()", "df is (rows - 1) * (columns - 1), and expected.min() < 5 finds a small one."],
      answer: P`
import sys

import numpy as np

table = np.array([line.split() for line in sys.stdin], dtype=int)
rows, cols = table.sum(axis=1), table.sum(axis=0)
expected = np.outer(rows, cols) / table.sum()
for row in expected:
    print(" ".join(f"{e:.1f}" for e in row))
print(f"chi-squared {((table - expected) ** 2 / expected).sum():.2f}")
print("df", (len(rows) - 1) * (len(cols) - 1))
print("small" if expected.min() < 5 else "ok")` }
  } });

  K.add({ cards: {
    "pa33-stat": { lesson: "PA3.3", kind: "write", concepts: ["da-chistat"], vary: function (r) {
      var k = 3 + r(4), e = [10, 20, 25, 50][r(4)], d = some(r, k - 1, -7, 7), chi;
      d[0] = 3 + r(5); d[1] = -(1 + r(4)); d.push(-sum(d.slice(0, k - 1)));
      if (Math.abs(d[k - 1]) >= e) { d = d.map(function (x, i) { return i === 0 ? 4 : i === 1 ? -4 : 0; }); }
      chi = sum(d.map(function (x) { return x * x; })) / e;
      var head = "import numpy as np\n\nobserved = np.array([" + d.map(function (x) { return e + x; }).join(", ") + "])\n";
      return { prompt: "H₀ says that every category is equally likely. Print chi-squared to two decimal places, then the degrees of freedom.", starter: head,
        cases: [{ stdin: "", out: chi.toFixed(2) + "\n" + (k - 1) }],
        answer: head + "expected = observed.sum() / len(observed)\nprint(f\"{((observed - expected) ** 2 / expected).sum():.2f}\")\nprint(len(observed) - 1)" }; } },
    "pa33-sim": { lesson: "PA3.3", kind: "write", concepts: ["da-chisim"], vary: function (r) {
      var s = some(r, 19, 2, 140).map(function (x) { return x / 10; }), chi = s[r(19)], n = s.filter(function (x) { return x >= chi; }).length;
      var head = "import numpy as np\n\nsims = np.array([" + s.join(", ") + "])\nchi = " + chi + "\n";
      return { prompt: "`sims` holds chi-squared from 19 simulations in which H₀ is true. `chi` is the observed one. Print the p-value to two decimal places, with 1 added to both counts.", starter: head,
        cases: [{ stdin: "", out: ((n + 1) / 20).toFixed(2) }],
        answer: head + "print(f\"{((sims >= chi).sum() + 1) / (len(sims) + 1):.2f}\")" }; } },
    "pa33-table": { lesson: "PA3.3", kind: "write", concepts: ["da-twoway"], vary: function (r) {
      var a = some(r, 5, 8, 20), t = [a.slice(0, 3), a.slice(3)], i = r(2), j = r(3);
      t[1].push(100 - sum(a));
      var row = sum(t[i]), col = t[0][j] + t[1][j];
      var head = "import numpy as np\n\ntable = np.array([" + t.map(function (x) { return "[" + x.join(", ") + "]"; }).join(", ") + "])\n";
      return { prompt: "If the two categories are independent, what count do you expect in row " + i + ", column " + j + " (counting from 0)? Print it to two decimal places, then the table's degrees of freedom.", starter: head,
        cases: [{ stdin: "", out: (row * col / 100).toFixed(2) + "\n2" }],
        answer: head + "expected = np.outer(table.sum(axis=1), table.sum(axis=0)) / table.sum()\nprint(f\"{expected[" + i + ", " + j + "]:.2f}\")\nprint((table.shape[0] - 1) * (table.shape[1] - 1))" }; } }
  } });

  /* ================================================================
     PA3.4 Correlation and regression
     ================================================================ */
  var DAYS = [[12, 31], [14, 36], [15, 33], [17, 45], [18, 38], [20, 56], [21, 45], [23, 62], [25, 55], [28, 72]];
  function onLine(x) { return 2.4692 * x - 0.3555; }
  var SETS = "set,hours,mark\nA,1,70\nA,2,71\nA,3,75\nA,4,76\nB,5,48\nB,6,52\nB,7,51\nB,8,57\n";

  K.add({ concepts: {
    "da-corr": { name: "Correlation", lesson: "PA3.4", about: "Pearson's r, what it misses, and Spearman" },
    "da-fit": { name: "Least-squares lines", lesson: "PA3.4", about: "slope, residuals, R², and where to stop" },
    "da-confound": { name: "Confounding", lesson: "PA3.4", about: "why correlation is not a cause" }
  } });

  K.lesson("PA3.4", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "A kiosk writes down the day's temperature and how many cold drinks it sold.",
        "Three questions: do they rise together? By how much a degree? Does one **cause** the other?",
        "**Correlation** answers the first, a **regression line** the second. Neither can answer the third."
      ] },
      page("Core idea"),
      { ul: [
        "For each day, take how far each value is from its own mean: dx and dy.",
        "On a hot, busy day both are positive. On a cool, quiet one both are negative. Either way dx × dy is positive.",
        "**Covariance** is the total of dx × dy, divided by n − 1. It is positive when the two rise together.",
        "Its size depends on the units, so divide it by both standard deviations. That gives **Pearson's r**, from −1 to 1."
      ] },
      run("r", "covariance and r, by hand and from NumPy", P`
import numpy as np

temp = np.array([12, 14, 15, 17, 18, 20, 21, 23, 25, 28])      # made up
drinks = np.array([31, 36, 33, 45, 38, 56, 45, 62, 55, 72])

dx, dy = temp - temp.mean(), drinks - drinks.mean()
cov = (dx * dy).sum() / (len(temp) - 1)
r = cov / (temp.std(ddof=1) * drinks.std(ddof=1))
print(f"covariance {cov:.1f}, r {r:.3f}")
print(f"from NumPy  {np.corrcoef(temp, drinks)[0, 1]:.3f}")
print(f"in Fahrenheit {np.corrcoef(temp * 1.8 + 32, drinks)[0, 1]:.3f}")`),
      { ul: [
        "`np.corrcoef` returns a table of every pair, so take `[0, 1]`.",
        "r has no units. Changing Celsius to Fahrenheit does not move it."
      ] },
      { p: "**Least squares** finds the straight line that makes the total of the squared vertical gaps as small as it can be:" },
      run("line", "slope and intercept", P`
import numpy as np

temp = np.array([12, 14, 15, 17, 18, 20, 21, 23, 25, 28])
drinks = np.array([31, 36, 33, 45, 38, 56, 45, 62, 55, 72])

dx, dy = temp - temp.mean(), drinks - drinks.mean()
slope = (dx * dy).sum() / (dx ** 2).sum()
intercept = drinks.mean() - slope * temp.mean()
print(f"drinks = {slope:.2f} * temp {intercept:+.2f}")
print(np.polyfit(temp, drinks, 1).round(2).tolist())
print(f"22 degrees: about {slope * 22 + intercept:.0f} drinks")`),
      { fig: { x: [10, 30], y: [20, 80], h: 300, pad: { l: 40, r: 40 }, axes: { x: "°C", y: "drinks" }, items: [
        { line: [[11, onLine(11)], [29, onLine(29)]], c: "accent2", w: 2 }
      ].concat(DAYS.map(function (d) { return { line: [d, [d[0], onLine(d[0])]], c: "muted", w: 1.4 }; }),
        DAYS.map(function (d) { return { pt: d, c: "accent" }; })), cap: "Ten made-up days and the least-squares line. Each grey line is a residual." } },
      { ul: [
        "The slope: each extra degree goes with about 2.5 more drinks a day.",
        "`np.polyfit(x, y, 1)` gives the same line. The 1 means a straight line. It returns the slope first, then the intercept."
      ] },
      page("Rules"),
      { ul: [
        "r measures how close the points are to a **straight** line. 1 is a perfect line going up, −1 a perfect line going down.",
        "r near 0 means no **straight-line** relationship. There may still be another kind.",
        "r is not the slope. A steep line and a shallow one can both have r = 1.",
        "A **residual** is the real value minus the line's value. For a least-squares line they add up to 0.",
        "**R²** is the share of the variation in y that the line accounts for: 1 − (squares left over) / (squares about the mean).",
        "For one straight line fitted by least squares, R² equals r².",
        "The line predicts y from x. To predict x from y, fit again the other way round."
      ] },
      run("residuals", "what the line leaves over", P`
import numpy as np

temp = np.array([12, 14, 15, 17, 18, 20, 21, 23, 25, 28])
drinks = np.array([31, 36, 33, 45, 38, 56, 45, 62, 55, 72])
slope, intercept = np.polyfit(temp, drinks, 1)

residual = drinks - (slope * temp + intercept)
print(residual.round(1).tolist())
left = (residual ** 2).sum()
start = ((drinks - drinks.mean()) ** 2).sum()
print(f"R2 {1 - left / start:.3f}")
print(f"r squared {np.corrcoef(temp, drinks)[0, 1] ** 2:.3f}")`),
      page("Variations"),
      { h: "What r misses" },
      run("misses", "a curve, and one odd point", P`
import numpy as np


def r(x, y):
    return np.corrcoef(x, y)[0, 1]


x = np.arange(-5, 6)
print(f"y = x squared: {abs(r(x, x ** 2)):.2f}")

a = np.array([4, 5, 5, 6, 6, 7, 20])
b = np.array([6, 5, 7, 5, 7, 6, 21])
print(f"with the odd point: {r(a, b):.2f}")
print(f"without it:         {abs(r(a[:-1], b[:-1])):.2f}")`),
      { ul: [ "x fixes x² completely, and r is still 0.", "One far-away point can make a strong r out of nothing. **Always draw the points** before you trust r." ] },
      { h: "Spearman: ranks in place of values" },
      { ul: [
        "**Spearman's** correlation is Pearson's r worked out on the **ranks**: smallest is 1, next is 2, and so on.",
        "It asks whether y keeps rising as x rises, straight or not. It is 1 for any curve that always goes up.",
        "A far-away point has only the last rank, so it matters less."
      ] },
      run("spearman", "a curve that always rises", P`
import numpy as np
import pandas as pd

x = pd.Series([1, 2, 3, 4, 5, 6])
y = 3 ** x
print(y.tolist())
print(y.rank().tolist())
print(f"Pearson  {np.corrcoef(x, y)[0, 1]:.2f}")
print(f"Spearman {np.corrcoef(x.rank(), y.rank())[0, 1]:.2f}")`),
      { ul: [ "`rank()` gives equal values the mean of their places, which is the right rule here." ] },
      { h: "A good R² on the wrong shape" },
      run("shape", "look at the residuals in order", P`
import numpy as np

x = np.arange(1, 9)
y = x ** 2
slope, intercept = np.polyfit(x, y, 1)
print(f"R2 {np.corrcoef(x, y)[0, 1] ** 2:.2f}")
print((y - (slope * x + intercept)).round(1).tolist())`),
      { ul: [ "R² is high, but the residuals go plus, minus, plus: the points bend and the line does not. Good residuals show no pattern." ] },
      { h: "Outside the data" },
      run("outside", "-5 degrees was never seen", P`
import numpy as np

temp = np.array([12, 14, 15, 17, 18, 20, 21, 23, 25, 28])
drinks = np.array([31, 36, 33, 45, 38, 56, 45, 62, 55, 72])
slope, intercept = np.polyfit(temp, drinks, 1)
for t in [22, -5]:
    seen = temp.min() <= t <= temp.max()
    print(t, f"{slope * t + intercept:.0f}", "inside" if seen else "OUTSIDE the data")`),
      { ul: [
        "**Interpolation** is predicting inside the range of the data. **Extrapolation** is predicting outside it.",
        "Minus 13 drinks is nonsense. The line knows only 12 to 28 degrees. Nothing says it stays straight beyond them."
      ] },
      { h: "Could r be chance?" },
      run("perm", "shuffle one column, as in PA3.2", P`
import numpy as np

temp = np.array([12, 14, 15, 17, 18, 20, 21, 23, 25, 28])
drinks = np.array([31, 36, 33, 45, 38, 56, 45, 62, 55, 72])
r = np.corrcoef(temp, drinks)[0, 1]

rng = np.random.default_rng(0)
mixed = rng.permuted(np.tile(drinks, (5000, 1)), axis=1)
zx = (temp - temp.mean()) / temp.std()
zy = (mixed - drinks.mean()) / drinks.std()
rs = zy @ zx / len(temp)
print(f"middle 95% of shuffled r: {np.percentile(rs, 2.5):.1f} to {np.percentile(rs, 97.5):.1f}")
print((np.abs(rs) >= abs(r)).sum(), "of 5000 reach", round(float(r), 2))`),
      { ul: [ "H₀: the two are not related. With only 10 points, chance alone can give an r of 0.5 or 0.6. An r needs its n beside it." ] },
      { h: "Correlation is not a cause" },
      { ul: [
        "Here are 400 made-up days: ice lollies sold, and cases of sunburn. The program makes **both** from the temperature. Neither touches the other."
      ] },
      run("confound", "a strong r, and no link", P`
import numpy as np

rng = np.random.default_rng(0)
temp = rng.uniform(10, 30, size=400)
lollies = 4 * temp + rng.normal(0, 15, size=400)
burns = 0.5 * temp + rng.normal(0, 2, size=400)


def r(x, y):
    return np.corrcoef(x, y)[0, 1]


def without(y, x):
    slope, intercept = np.polyfit(x, y, 1)
    return y - (slope * x + intercept)


print(f"lollies and burns: {r(lollies, burns):.1f}")
same = (temp > 19) & (temp < 21)
print(f"only days near 20 degrees: {abs(r(lollies[same], burns[same])):.1f}")
print(f"temperature taken out: {abs(r(without(lollies, temp), without(burns, temp))):.1f}")`),
      { fig: { w: 420, h: 170, items: [
        { node: "t", at: [210, 34], t: "temperature", shape: "round", w: 120, h: 34 },
        { node: "l", at: [90, 130], t: "lollies sold", shape: "round", w: 120, h: 34 },
        { node: "b", at: [330, 130], t: "sunburn", shape: "round", w: 120, h: 34 },
        { edge: ["t", "l"], dir: true },
        { edge: ["t", "b"], dir: true },
        { line: [[154, 130], [266, 130]], c: "muted", dash: true },
        { text: [210, 122], t: "correlated", size: 12 }
      ], cap: "A confounder: temperature drives both, so they move together." } },
      { ul: [
        "A **confounder** is something else that affects both. Hold it steady, and this link disappears.",
        "If x and y are correlated, then perhaps x causes y, or y causes x, or something else drives both, or it is chance, or it comes from **how the data was chosen**.",
        "You can only take out a confounder that you thought of and measured.",
        "The best answer is a **randomised experiment**: chance decides who gets x. Then nothing else can differ between the groups, except by chance."
      ] },
      { h: "The same trap in rates" },
      run("simpson", "two made-up methods, easy and hard cases", P`
import numpy as np

#                  easy hard
worked = np.array([[19, 48],     # method A
                   [68, 10]])    # method B
tried = np.array([[20, 80],
                  [80, 20]])
print("A, B together ", (worked.sum(axis=1) / tried.sum(axis=1)).round(2).tolist())
print("A: easy, hard ", (worked[0] / tried[0]).round(2).tolist())
print("B: easy, hard ", (worked[1] / tried[1]).round(2).tolist())`),
      { ul: [ "A is better on easy cases **and** on hard ones, and looks worse overall: it was given the hard cases. This is **Simpson's paradox**." ] },
      { h: "The same in SciPy" },
      { ul: [ "Not in the app: run this on your own computer." ] },
      py("correlation and a line, with their uncertainty", P`
import numpy as np
from scipy import stats

temp = np.array([12, 14, 15, 17, 18, 20, 21, 23, 25, 28])
drinks = np.array([31, 36, 33, 45, 38, 56, 45, 62, 55, 72])

r = stats.pearsonr(temp, drinks)
low, high = r.confidence_interval(0.95)
print(f"Pearson r = {r.statistic:.3f} ({low:.2f} to {high:.2f}), p = {r.pvalue:.5f}")

rho = stats.spearmanr(temp, drinks)
print(f"Spearman = {rho.statistic:.3f}, p = {rho.pvalue:.5f}")

line = stats.linregress(temp, drinks)
print(f"line: {line.slope:.2f} x temp {line.intercept:+.2f}, R2 = {line.rvalue ** 2:.3f}")
t = stats.t.ppf(0.975, len(temp) - 2)
print(f"slope: {line.slope - t * line.stderr:.2f} to {line.slope + t * line.stderr:.2f}")`),
      text("what it prints", P`
Pearson r = 0.924 (0.71 to 0.98), p = 0.00013
Spearman = 0.900, p = 0.00039
line: 2.47 x temp -0.36, R2 = 0.854
slope: 1.64 to 3.30`),
      { ul: [
        "The slope has a confidence interval, as any estimate does (PA3.1).",
        "Pearson's p-value and both intervals assume more than r does: independent points, a straight relationship, and roughly normal scatter about it."
      ] },
      page("Under the hood"),
      { ul: [
        "The slope is the covariance divided by the variance of x. So slope = r × (standard deviation of y) / (standard deviation of x).",
        "Then a day one standard deviation hotter than average is predicted to be r standard deviations busier: a little nearer the mean, unless r is 1. This is **regression to the mean**, and it gave the line its name.",
        "Squaring makes one far-away point count for a great deal, in the line as in r."
      ] },
      page("Pitfalls"),
      { h: "Algebra for code — SyntaxError" },
      run("pit-algebra", "write the times sign", P`
temp = 22
print(2.47temp - 0.36)`),
      { h: "Lists of different lengths — ValueError" },
      run("pit-length", "every x needs its own y", P`
import numpy as np

print(np.corrcoef([12, 14, 15], [31, 36]))`),
      { h: "Slope and intercept the wrong way round" },
      run("pit-order", "polyfit gives the highest power first", P`
import numpy as np

x, y = [1, 2, 3], [12, 14, 16]
intercept, slope = np.polyfit(x, y, 1)
print(f"at 10: {slope * 10 + intercept:.0f}, and it should be 30")`),
      { h: "n in one place, n − 1 in another" },
      run("pit-ddof", "an r above 1 is always a mistake", P`
import numpy as np

x = np.array([12, 14, 15, 17, 18])
y = np.array([31, 36, 38, 43, 45])
cov = np.cov(x, y)[0, 1]                  # divides by n - 1
print(f"{cov / (x.std() * y.std()):.2f}")   # std divides by n
print(f"{np.corrcoef(x, y)[0, 1]:.2f}")`),
      { h: "One missing value" },
      run("pit-nan", "nan spreads; drop the pair first", P`
import numpy as np

x = np.array([12.0, 14.0, 15.0, 17.0])
y = np.array([31.0, np.nan, 38.0, 43.0])
print(np.corrcoef(x, y)[0, 1])
both = ~np.isnan(x) & ~np.isnan(y)
print(f"{np.corrcoef(x[both], y[both])[0, 1]:.2f}")`),
      page("Choosing"),
      { table: { head: ["You want", "Use"], rows: [
        ["how close to a straight line", "Pearson's r"],
        ["whether y keeps rising with x, or a few points are far away", "Spearman"],
        ["how much y changes for each unit of x", "the slope, with its interval"],
        ["a prediction", "the line, inside the data only"],
        ["whether x causes y", "a randomised experiment"]
      ] } },
      page("Connections"),
      { ul: [
        "**Maths Statistics:** r is the product moment correlation coefficient, and your test of \"ρ = 0\" compares it with a table for n. The regression line, interpolation and extrapolation are there too.",
        "**Back:** PA3.1 intervals; PA3.2 the shuffle, and why chance chose the groups.",
        "**Next:** PA3.5 is a project. **Also:** PB1.3 uses the same line to predict, and tests it on new data."
      ] },
      page("Good practice"),
      { ul: [
        "Draw the points first, then the line, then the residuals.",
        "Write \"goes with\" or \"is linked to\". Keep \"causes\" for an experiment.",
        "Report r with n, and a slope with its units and its interval.",
        "Before you believe a link, list what else could drive both."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Two correlations*, *Stay inside the data* and *Set by set*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [
        ["r", "`np.corrcoef(x, y)[0, 1]`"],
        ["Spearman", "the same, on `pd.Series(x).rank()` and `pd.Series(y).rank()`"],
        ["the line", "`slope, intercept = np.polyfit(x, y, 1)`"],
        ["residuals", "`y - (slope * x + intercept)`"],
        ["R²", "`1 - (residual ** 2).sum() / ((y - y.mean()) ** 2).sum()`"],
        ["all of it, in SciPy", "`stats.linregress(x, y)`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np
x = np.array([1, 2, 3, 4])
print(np.corrcoef(x, 10 * x + 5)[0, 1].round(2))
print(np.corrcoef(x, 20 - x)[0, 1].round(2))`, why: "Both are perfect straight lines. The slope's size does not matter, only its sign.", concepts: ["da-corr"] },
        { id: "p2", src: P`
import numpy as np
x = np.array([1, 2, 3])
y = np.array([4, 9, 8])
line = 2 * x + 3
print((y - line).tolist(), (y - line).sum())`, why: "Real minus predicted: 4 − 5, 9 − 7, 8 − 9. For the least-squares line they add up to 0.", concepts: ["da-fit"] },
        { id: "p3", src: P`
import numpy as np
group = np.array([1, 1, 1, 2, 2, 2])
x = np.array([1, 2, 3, 7, 8, 9])
y = np.array([6, 5, 4, 12, 11, 10])
for g in [1, 2]:
    print(np.corrcoef(x[group == g], y[group == g])[0, 1].round(2))
print(np.corrcoef(x, y)[0, 1] > 0)`, why: "Down inside each group, up overall: the group drives both.", concepts: ["da-confound"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap to fit a straight line: slope 3, intercept 1.", src: "import numpy as np\n\nslope, intercept = np.@@([0, 1, 2], [1, 4, 7], 1)\nprint(f\"{slope:.1f} {intercept:.1f}\")", out: "3.0 1.0", answer: "polyfit", concepts: ["da-fit"] } ],
      bug: [ { id: "b1", q: "It should print the correlation of the two lists, 1.0, as one number.", src: "import numpy as np\n\nx, y = [1, 2, 3], [2, 4, 6]\nprint(np.corrcoef(x, y).round(2))", out: "1.0", fixedText: "prints 1.0", why: "corrcoef returns a 2 by 2 table; the pair is at [0, 1].", concepts: ["da-corr"] } ]
    },
    flashcards: [
      ["What does Pearson's r measure?", "How close the points are to a straight line, and which way it goes: −1 to 1."],
      ["r = 0 means…", "No straight-line relationship. There may be a curved one."],
      ["What is Spearman's correlation?", "Pearson's r on the ranks. It is 1 whenever y always rises with x."],
      ["What does least squares make small?", "The total of the squared residuals: the vertical gaps from the points to the line."],
      ["What is R²?", "The share of the variation in y that the line accounts for. For one straight line it equals r²."],
      ["What is extrapolation?", "Predicting outside the range of the data. The pattern may not hold there."],
      ["What is a confounder?", "Something that affects both variables, and so makes them correlate."]
    ],
    quiz: [
      { q: "Every point is exactly on y = 0.01x + 3. Pearson's r is…", opts: ["0.01", "3", "1", "nearly 0, as the line is so flat"], ans: 2, why: "r is about closeness to the line, not steepness." },
      { q: "Towns with more firefighters have more fires. The best explanation is that…", opts: ["larger towns have more of both", "firefighters start the fires, so there should be fewer", "it must be chance", "r was worked out wrongly"], ans: 0, why: "The size of the town is a confounder." },
      { q: "A line fits plant heights from day 5 to day 30. Using it for day 200 is…", opts: ["interpolation", "extrapolation, which may be far wrong", "safe whenever R² is above 0.9 on the days that you have", "a type I error"], ans: 1, why: "R² says nothing about days that were never seen." },
      { q: "Which best shows that a new app raises marks?", opts: ["Students who chose the app score more than those who did not", "r = 0.9 between use and marks", "The app's users say so in a survey of 10,000", "Chance picks who gets the app, and they score more"], ans: 3, why: "Only then can nothing else differ between the groups, except by chance." }
    ]
  });

  K.add({ tasks: {
    "PA3.4-two": { lesson: "PA3.4", title: "Two correlations", tier: "warm-up", minutes: 15, concepts: ["da-corr"], requires: ["np-vector", "pd-series"],
      statement: ["Two lines of numbers: the x values and the y values.", "Print Pearson's r and Spearman's correlation, each to two decimal places. Equal values share the mean of their ranks, as `rank()` does.", "Then print `curve` if Spearman's is more than 0.05 further from 0 than Pearson's, and `line` if not."],
      starter: "import numpy as np\nimport pandas as pd\n\nx = pd.Series(input().split(), dtype=float)\ny = pd.Series(input().split(), dtype=float)\n",
      examples: [{ stdin: "1 2 3 4 5 6\n1 4 9 30 90 400", out: "Pearson 0.78\nSpearman 1.00\ncurve" }],
      hidden: [{ stdin: "12 14 15 17 18 20\n31 36 33 45 38 56", out: "Pearson 0.86\nSpearman 0.89\nline" }, { stdin: "1 2 3 4 5\n900 90 20 9 3", out: "Pearson -0.76\nSpearman -1.00\ncurve" }, { stdin: "3 1 2 2 5\n4 4 1 7 9", out: "Pearson 0.64\nSpearman 0.53\nline" }],
      hints: ["np.corrcoef(x, y)[0, 1] is Pearson's r.", "Spearman's is the same call on x.rank() and y.rank().", "Compare abs(spearman) with abs(pearson) + 0.05."],
      answer: P`
import numpy as np
import pandas as pd

x = pd.Series(input().split(), dtype=float)
y = pd.Series(input().split(), dtype=float)
pearson = np.corrcoef(x, y)[0, 1]
spearman = np.corrcoef(x.rank(), y.rank())[0, 1]
print(f"Pearson {pearson:.2f}")
print(f"Spearman {spearman:.2f}")
print("curve" if abs(spearman) > abs(pearson) + 0.05 else "line")` },
    "PA3.4-inside": { lesson: "PA3.4", title: "Stay inside the data", tier: "core", minutes: 18, concepts: ["da-fit"], requires: ["np-vector", "py-fstring", "py-for"],
      statement: ["Three lines: the x values, the y values, and some new x values.", "Fit the least-squares line. Print the slope, the intercept and R², each to two decimal places.", "Then, for each new x (as it was typed), print the line's prediction to one decimal place, or `outside` if x is below the smallest or above the largest x in the data. The ends themselves are inside."],
      starter: "import numpy as np\n\nx = np.array(input().split(), dtype=float)\ny = np.array(input().split(), dtype=float)\nnew = input().split()\n",
      examples: [{ stdin: "12 14 15 17 18 20\n31 36 33 45 38 56\n16 20 25", out: "slope 2.76\nintercept -4.36\nR2 0.74\n16 39.8\n20 50.9\n25 outside" }],
      hidden: [{ stdin: "4 1 3 2\n2 9 4 6\n1 0.5 2.2 4.1", out: "slope -2.30\nintercept 11.00\nR2 0.99\n1 8.7\n0.5 outside\n2.2 5.9\n4.1 outside" }, { stdin: "-2 0 2 4\n1 1.5 3 2.7\n-3 -2 3", out: "slope 0.33\nintercept 1.72\nR2 0.80\n-3 outside\n-2 1.1\n3 2.7" }, { stdin: "5 10\n20 60\n7 11", out: "slope 8.00\nintercept -20.00\nR2 1.00\n7 36.0\n11 outside" }],
      hints: ["slope, intercept = np.polyfit(x, y, 1)", "R² is 1 - (residual ** 2).sum() / ((y - y.mean()) ** 2).sum().", "Loop over new: x.min() <= float(text) <= x.max() is inside."],
      answer: P`
import numpy as np

x = np.array(input().split(), dtype=float)
y = np.array(input().split(), dtype=float)
new = input().split()
slope, intercept = np.polyfit(x, y, 1)
residual = y - (slope * x + intercept)
r2 = 1 - (residual ** 2).sum() / ((y - y.mean()) ** 2).sum()
print(f"slope {slope:.2f}")
print(f"intercept {intercept:.2f}")
print(f"R2 {r2:.2f}")
for text in new:
    v = float(text)
    if x.min() <= v <= x.max():
        print(text, f"{slope * v + intercept:.1f}")
    else:
        print(text, "outside")` },
    "PA3.4-sets": { lesson: "PA3.4", title: "Set by set", tier: "core", minutes: 20, concepts: ["da-confound", "da-corr"], requires: ["pd-readcsv", "pd-groupby"],
      statement: ["`marks.csv` is beside your program: `set`, `hours` (of revision) and `mark`. It is made up.", "Print r between hours and marks for everyone, as `all R`. Then print it for each set on its own, in alphabetical order. Use two decimal places.", "Last, print `reversed` if r in **every** set has the opposite sign to r for everyone, and `not reversed` if not."],
      fs: { "marks.csv": SETS },
      starter: "import pandas as pd\n\ndf = pd.read_csv(\"marks.csv\")\n",
      examples: [{ stdin: "", out: "all -0.72\nA 0.96\nB 0.90\nreversed" }],
      hidden: [
        { stdin: "", fs: { "marks.csv": "set,hours,mark\nC,1,40\nC,2,45\nC,4,50\nB,2,60\nB,3,58\nB,5,71\n" }, out: "all 0.74\nB 0.89\nC 0.98\nnot reversed" },
        { stdin: "", fs: { "marks.csv": "set,hours,mark\nZ,7,80\nM,1,30\nZ,8,78\nM,2,28\nZ,9,71\nM,3,27\n" }, out: "all 0.93\nM -0.98\nZ -0.95\nreversed" },
        { stdin: "", fs: { "marks.csv": "set,hours,mark\nA,1,70\nA,2,74\nA,3,79\nB,6,50\nB,7,46\nB,8,41\n" }, out: "all -0.92\nA 1.00\nB -1.00\nnot reversed" }
      ],
      hints: ["part[\"hours\"].corr(part[\"mark\"]) is Pearson's r for one table.", "for name, part in df.groupby(\"set\"): goes through the sets in order.", "Two numbers have opposite signs when their product is below 0."],
      answer: P`
import pandas as pd

df = pd.read_csv("marks.csv")
whole = df["hours"].corr(df["mark"])
print(f"all {whole:.2f}")
rs = []
for name, part in df.groupby("set"):
    rs.append(part["hours"].corr(part["mark"]))
    print(name, f"{rs[-1]:.2f}")
print("reversed" if all(r * whole < 0 for r in rs) else "not reversed")` }
  } });

  K.add({ cards: {
    "pa34-r": { lesson: "PA3.4", kind: "write", concepts: ["da-corr"], vary: function (r) {
      var y = some(r, 5, 2, 30), sxy, m, syy;
      y[4] = y[0] + (r(2) ? 1 : -1) * (6 + r(12)); y[3] = y[1] + (y[4] > y[0] ? 1 + r(8) : -(1 + r(8)));
      m = sum(y) / 5; sxy = sum(y.map(function (v, i) { return (i - 2) * v; })); syy = sum(y.map(function (v) { return (v - m) * (v - m); }));
      var head = "import numpy as np\n\nx = np.array([1, 2, 3, 4, 5])\ny = np.array([" + y.join(", ") + "])\n";
      return { prompt: "Print Pearson's correlation between `x` and `y`, to three decimal places.", starter: head,
        cases: [{ stdin: "", out: (sxy / Math.sqrt(10 * syy)).toFixed(3) }],
        answer: head + "print(f\"{np.corrcoef(x, y)[0, 1]:.3f}\")" }; } },
    "pa34-line": { lesson: "PA3.4", kind: "write", concepts: ["da-fit"], vary: function (r) {
      var b = 2 + r(6), y = [1, 2, 3, 4, 5].map(function (x) { return 20 + b * x + r(7) - 3; }), at = 2 + r(3);
      var slope = sum(y.map(function (v, i) { return (i - 2) * v; })) / 10, mean = sum(y) / 5;
      var head = "import numpy as np\n\nx = np.array([1, 2, 3, 4, 5])\ny = np.array([" + y.join(", ") + "])\n";
      return { prompt: "Fit the least-squares line. Print its slope, then its prediction at x = " + at + ".5, each to two decimal places.", starter: head,
        cases: [{ stdin: "", out: slope.toFixed(2) + "\n" + (mean + slope * (at - 2.5)).toFixed(2) }],
        answer: head + "slope, intercept = np.polyfit(x, y, 1)\nprint(f\"{slope:.2f}\")\nprint(f\"{slope * " + at + ".5 + intercept:.2f}\")" }; } },
    "pa34-confound": { lesson: "PA3.4", kind: "write", concepts: ["da-confound"], vary: function (r) {
      var be = 80 - 5 * r(3), bh = 40 - 5 * r(4), ae = be + 5 + 5 * r(2), ah = bh + 5 + 5 * r(2);
      var worked = [[ae / 5, ah * 4 / 5], [be * 4 / 5, bh / 5]];
      var head = "import numpy as np\n\n# rows: method A, method B; columns: easy, hard\nworked = np.array([[" + worked[0].join(", ") + "], [" + worked[1].join(", ") + "]])\ntried = np.array([[20, 80], [80, 20]])\n";
      var pct = function (a, b) { return a + "% " + b + "%"; };
      return { prompt: "Print each method's success rate over all its cases, then on easy cases, then on hard ones: three lines, A then B, as whole percentages such as `45% 60%`.", starter: head,
        cases: [{ stdin: "", out: [pct(sum(worked[0]), sum(worked[1])), pct(ae, be), pct(ah, bh)].join("\n") }],
        answer: head + "a, b = worked.sum(axis=1) / tried.sum(axis=1)\nprint(f\"{a:.0%} {b:.0%}\")\nfor a, b in (worked / tried).T:\n    print(f\"{a:.0%} {b:.0%}\")" }; } }
  } });
})();

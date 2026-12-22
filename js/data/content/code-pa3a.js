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
        "**Maths Statistics:** the distribution of the sample mean in the normal hypothesis test is this standard error. Sampling methods, such as simple random and stratified, are there to avoid bias.",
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
      { q: "s is 15 and n is 25. The standard error of the mean is…", opts: ["0.6", "3", "15", "75"], ans: 1, why: "15 / √25." },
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
        "A real difference of one standard deviation: found only about a quarter of the time. \"Not significant\" was usually a miss."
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
})();

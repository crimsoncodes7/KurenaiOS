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
        { vline: 40.1, label: "population mean, 40.1" }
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
})();

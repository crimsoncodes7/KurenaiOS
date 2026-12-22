/* Kurenai OS — data/content/code-pa3b.js
   Code · the data-analysis track, PA3.5–3.7 "Statistics, and telling the
   story", and the track's capstone CPA (docs/code-plan.md,
   docs/python-plan.md).

   NumPy and pandas run in the app's Python; SciPy and Streamlit do not, so
   their programs are shown with output captured from .venv-pa (SciPy 1.18.0,
   Streamlit 1.69.0). Every game and every data set here is made up.       */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var P = function (s) { return String.raw(s).replace(/^\n/, "").replace(/\s+$/, ""); };
  function run(id, cap, src, stdin, fs) { var r = { id: id, cap: cap, src: src, stdin: stdin || "" }; if (fs) r.fs = fs; return { run: r }; }
  function page(t) { return { page: t }; }
  function call(t, h, body) { return { callout: { t: t, h: h, body: body } }; }
  function py(cap, src) { return { code: { lang: "python", cap: cap, src: src } }; }
  function text(cap, src) { return { code: { lang: "text", cap: cap, src: src } }; }
  function pick(r, list) { return list[r(list.length)]; }
  function some(r, n, lo, hi) { var o = []; for (var i = 0; i < n; i++) o.push(lo + r(hi - lo + 1)); return o; }
  function sum(xs) { return xs.reduce(function (a, x) { return a + x; }, 0); }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(s); }, msg: msg }; }

  /* ================================================================
     PA3.5 Project: analyse a million pulls
     ================================================================ */
  var GAME = P`
"""A made-up game. Each pull is rare 1 time in 100.
The 80th pull since the last rare is always rare: the pity rule."""
import numpy as np


def rares(n, seed, chance=0.01, pity=80):
    """Which of the pulls 1 to n were rare."""
    rng = np.random.default_rng(seed)
    waits = rng.geometric(chance, size=n // 20)
    if pity:
        waits = np.minimum(waits, pity)
    at = waits.cumsum()
    return at[at <= n]` + "\n";
  var G = { "game.py": GAME };

  K.add({ concepts: {
    "da-waits": { name: "Waiting times", lesson: "PA3.5", about: "pulls between rares, and why chance has no memory" },
    "da-pity": { name: "Pity rules", lesson: "PA3.5", about: "the real rate, and pulls that are not independent" },
    "da-stated": { name: "Testing a stated rate", lesson: "PA3.5", about: "an interval against the claim, and enough data" }
  } });

  K.lesson("PA3.5", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "A game says: \"a rare prize 1 time in 100\". You pull 70 times and get nothing. Is the game lying?",
        "Players argue about this from memory. You can test it.",
        "This project makes a million pulls, measures them, and catches a game whose stated rate is false.",
        "**The game is made up.** No real game's rates or data are used."
      ] },
      page("Core idea"),
      { ul: [
        "A **pull** is one try. A **drop rate** is the share of pulls that give the rare prize.",
        "Start with the simplest game: each pull is rare with chance 0.01, and no pull affects another. Such pulls are **independent**."
      ] },
      run("rate", "a million pulls, and the interval from PA3.1", P`
import numpy as np

n = 1_000_000
rng = np.random.default_rng(0)
hits = rng.random(n) < 0.01             # one True or False a pull
rate = hits.mean()
se = np.sqrt(rate * (1 - rate) / n)
print(f"{hits.sum()} rares in {n} pulls: {rate:.3%}")
print(f"95% interval {rate - 1.96 * se:.3%} to {rate + 1.96 * se:.3%}")`),
      { ul: [
        "The mean of True and False is the share that are True.",
        "For a share p, the standard error is √(p(1 − p) / n).",
        "The stated 1% is inside the interval. The data agrees with the claim.",
        "A million pulls is quick because NumPy does the loop. A Python loop that long would go over the app's limit on lines run."
      ] },
      { h: "How long until a rare?" },
      { ul: [ "The **wait** is the number of pulls from one rare to the next, counting the rare one." ] },
      run("memory", "does a run of misses help?", P`
import numpy as np

rng = np.random.default_rng(0)
hits = rng.random(1_000_000) < 0.01
at = np.flatnonzero(hits) + 1           # which pulls were rare
waits = np.diff(at, prepend=0)          # pulls from one rare to the next
print("rare on pulls", at[:4].tolist())
print("waits        ", waits[:4].tolist())
for missed in [0, 40, 80, 160]:
    still = waits[waits > missed]
    soon = (still <= missed + 20).mean()
    more = (still - missed).mean()
    print(f"after {missed:>3} misses: {soon:.0%} get one in the next 20, {more:.0f} more on average")`),
      { ul: [
        "`flatnonzero` gives the positions of the True values. `diff` subtracts neighbours, and `prepend=0` puts a 0 in front so the first wait is kept.",
        "The rows differ only by luck. The exact chance of a rare within 20 pulls is 1 − 0.99²⁰, about 18%, however many you have missed."
      ] },
      call("key", "Independent pulls have no memory", [
        "After 160 misses, the next pull is still 1 in 100. Nothing is ever \"due\".",
        "Believing otherwise is called the **gambler's fallacy**.",
        "A **pity rule** changes this, because the game then counts your misses."
      ]),
      page("Rules"),
      { h: "The game's pity rule, in full" },
      { ul: [
        "Each pull is rare with chance 0.01.",
        "The game counts the pulls since your last rare. If 79 in a row were not rare, the 80th **is**, whatever chance says.",
        "After any rare, the count goes back to 0."
      ] },
      run("loop", "the rule as a loop: 20,000 pulls", P`
import numpy as np

rng = np.random.default_rng(4)
since = 0                      # pulls since the last rare
waits = []
for _ in range(20_000):
    since += 1
    if since == 80 or rng.random() < 0.01:
        waits.append(since)
        since = 0
print(len(waits), "rares:", f"{len(waits) / 20_000:.2%} of pulls")
print("longest wait", max(waits))
print(waits.count(80), "came on pull 80")`),
      { ul: [
        "To go faster, draw the **waits**, not the pulls. `rng.geometric(p)` gives the wait for a chance of p.",
        "Pity cuts every wait to 80 at most. Add the waits up, and you know which pulls were rare."
      ] },
      py("game.py, beside the programs that follow", GAME.replace(/\n$/, "")),
      run("million", "the same rule, a million pulls", P`
import numpy as np
from game import rares

n = 1_000_000
at = rares(n, seed=0)
waits = np.diff(at, prepend=0)
print(f"{len(at)} rares: {len(at) / n:.3%} of pulls")
print(f"mean wait {waits.mean():.2f}, longest {waits.max()}")
print(f"{(waits == 80).mean():.1%} of rares came on pull 80")`, "", G),
      { h: "What rate should it be?" },
      { ul: [
        "1% is the chance on a pull before pity. The **overall rate** is higher: 1 / (the mean wait).",
        "You need pull k + 1 only if the first k all missed, which has chance 0.99ᵏ. Add those up for k = 0 to 79.",
        "That is a geometric series: mean wait = (1 − 0.99⁸⁰) / 0.01."
      ] },
      run("stated", "from the rule alone, no random numbers", P`
def mean_wait(chance, pity):
    """The average number of pulls to a rare, if the rule is followed."""
    return (1 - (1 - chance) ** pity) / chance

wait = mean_wait(0.01, 80)
print(f"mean wait {wait:.2f}")
print(f"overall rate {1 / wait:.3%}")

needed = [0.99 ** k for k in range(80)]     # the chance that pull k + 1 is needed
print(f"added up  {sum(needed):.2f}")`),
      { ul: [ "So \"1%\" and \"1.81%\" are both true of this game. Ask which one a claim means." ] },
      { h: "An interval with pity" },
      { ul: [
        "With pity, a pull depends on the ones before it, so √(p(1 − p) / n) no longer applies.",
        "But the count restarts after every rare. So the **waits** are independent of each other.",
        "Put the interval round the mean wait, as in PA3.1. Then turn it into a rate with 1 / wait."
      ] },
      run("interval", "the honest interval", P`
import numpy as np
from game import rares

waits = np.diff(rares(1_000_000, seed=0), prepend=0)
se = waits.std(ddof=1) / np.sqrt(len(waits))
low, high = waits.mean() - 1.96 * se, waits.mean() + 1.96 * se
print(f"mean wait {waits.mean():.2f}, 95% interval {low:.2f} to {high:.2f}")
print(f"as a rate {1 / high:.3%} to {1 / low:.3%}")
print("stated    55.25, or 1.810%")`, "", G),
      { ul: [ "A longer mean wait is a lower rate, so the ends swap over.", "The stated value is inside. This game keeps its promise." ] },
      page("Variations"),
      { h: "How long will it take me?" },
      run("within", "the share who have a rare by pull k", P`
import numpy as np
from game import rares

plain = np.diff(rares(1_000_000, seed=1, pity=None), prepend=0)
pity = np.diff(rares(1_000_000, seed=0), prepend=0)
print("within   no pity   pity")
for k in [10, 40, 69, 79, 80, 200]:
    print(f"{k:>6}{(plain <= k).mean():>10.0%}{(pity <= k).mean():>7.0%}")
print("median", int(np.median(plain)), int(np.median(pity)))
print("mean  ", round(plain.mean()), round(pity.mean()))`, "", G),
      { fig: { x: [0, 200], y: [0, 105], h: 280, pad: { l: 44, r: 40 }, axes: { x: "pulls", y: "% with a rare" }, items: [
        { fn: "100*(1-0.99^x)", from: 0, to: 200, c: "accent2", w: 2, dash: "5 4" },
        { fn: "100*(1-0.99^x)", from: 0, to: 79, c: "accent", w: 2.6 },
        { line: [[79, 54.8], [80, 100]], c: "accent", w: 2.6 },
        { line: [[80, 100], [200, 100]], c: "accent", w: 2.6 },
        { text: [140, 94], t: "with pity", c: "accent", size: 12 },
        { text: [150, 68], t: "no pity", c: "accent2", size: 12 }
      ], cap: "The share of players with a rare after so many pulls. The curves are 1 − 0.99ᵏ, and they are the same until pity acts at pull 80." } },
      { ul: [
        "\"1 in 100\" does not mean \"by 100\". With no pity, about 37% still have nothing after 100 pulls (0.99¹⁰⁰ = 0.366).",
        "With no pity a few waits are very long, and they pull the mean up to 100, above the median.",
        "Pity cuts that tail off."
      ] },
      { h: "What pity does to memory" },
      run("left", "after so many misses, with pity", P`
import numpy as np
from game import rares

waits = np.diff(rares(1_000_000, seed=0), prepend=0)
for missed in [0, 40, 60, 75]:
    still = waits[waits > missed]
    now = (still == missed + 1).mean()
    more = (still - missed).mean()
    print(f"after {missed:>2} misses: next pull {now:.1%}, {more:.1f} more on average")`, "", G),
      { ul: [
        "The **next pull** is still about 1%, until the 80th. In this game the odds do not creep up.",
        "But the **wait left** falls, because the promise at pull 80 gets nearer.",
        "Some games also raise the chance little by little before the limit. That is another rule, and needs its own sum."
      ] },
      { h: "Are the prizes shared out fairly?" },
      { ul: [ "The game says each rare is one of five charms, all equally likely. Those are counts in categories: a chi-squared test (PA3.3)." ] },
      run("charms", "one fair game, one that is short of charm 0", P`
import numpy as np

def fairness(charm, rng):
    observed = np.bincount(charm, minlength=5)
    expected = len(charm) / 5
    chi = ((observed - expected) ** 2 / expected).sum()
    sims = rng.multinomial(len(charm), [0.2] * 5, size=10_000)
    sim_chi = ((sims - expected) ** 2 / expected).sum(axis=1)
    p = ((sim_chi >= chi - 1e-9).sum() + 1) / 10_001
    return observed, chi, p

rng = np.random.default_rng(3)
shares = {"A": [0.2, 0.2, 0.2, 0.2, 0.2], "B": [0.18, 0.205, 0.205, 0.205, 0.205]}
for name, share in shares.items():
    observed, chi, p = fairness(rng.choice(5, size=18_000, p=share), rng)
    print(name, observed.tolist(), f"chi-squared {chi:.1f}, p = {p:.4f}")`),
      { ul: [ "A looks like ordinary chance. In B, none of 10,000 fair games was as uneven, so p is about 1 in 10,000 or less." ] },
      { h: "Catching a false rate" },
      { ul: [
        "A second game states the same rule, but its real chance is 0.9%, not 1%.",
        "The program has to make the false data, so you can see the lie in it. The test below uses only the waits and the **stated** rule.",
        "z is how many standard errors the mean wait is from the stated one. Beyond 1.96 either way, reject the claim at the 5% level."
      ] },
      run("liar", "the same lie, with more and more pulls", P`
import numpy as np
from game import rares

stated = (1 - 0.99 ** 80) / 0.01
for n in [10_000, 100_000, 1_000_000]:
    waits = np.diff(rares(n, seed=12, chance=0.009), prepend=0)   # the lie
    se = waits.std(ddof=1) / np.sqrt(len(waits))
    z = (waits.mean() - stated) / se
    print(f"{n:>7} pulls: mean wait {waits.mean():.1f}, stated {stated:.1f}, z = {z:.1f}")`, "", G),
      { ul: [
        "Ten thousand pulls miss the lie. A hundred thousand catch it.",
        "So \"no evidence against the claim\" is not \"the claim is true\". It may mean \"not enough pulls\"."
      ] },
      { h: "Where is it wrong?" },
      run("where", "sort the waits into five groups, against the stated shares", P`
import numpy as np
from game import rares

edges = [1, 21, 41, 61, 80, 81]                   # 1-20, 21-40, 41-60, 61-79, 80
reach = 0.99 ** np.array([0, 20, 40, 60, 79])     # still waiting at each start
shares = reach - np.append(reach[1:], 0)
print("stated", shares.round(3).tolist())
for name, seed, chance in [("A", 0, 0.01), ("B", 12, 0.009)]:
    waits = np.diff(rares(1_000_000, seed, chance), prepend=0)
    observed, _ = np.histogram(waits, bins=edges)
    expected = len(waits) * shares
    parts = (observed - expected) ** 2 / expected
    print(name, (observed / len(waits)).round(3).tolist(), f"chi-squared {parts.sum():.1f}")`, "", G),
      { ul: [
        "B has too few short waits and too many on pull 80. Its chance before pity is low; its pity rule works.",
        "With df 4, 5% of fair games pass 9.49. A's 2.5 is ordinary, and B's 133.8 is far beyond it."
      ] },
      { h: "The same in SciPy" },
      { ul: [ "SciPy is not in the app: run this on your own computer, with `game.py` beside it." ] },
      py("a test of a share, a test of a mean, and the 5% point", P`
import numpy as np
from scipy import stats
from game import rares

res = stats.binomtest(9996, 1_000_000, 0.01)
low, high = res.proportion_ci(method="wilson")
print(f"no pity: {low:.3%} to {high:.3%}, p = {res.pvalue:.2f}")

stated = (1 - 0.99 ** 80) / 0.01
for name, seed, chance in [("A", 0, 0.01), ("B", 12, 0.009)]:
    waits = np.diff(rares(1_000_000, seed, chance), prepend=0)
    res = stats.ttest_1samp(waits, stated)
    print(f"{name}: t = {res.statistic:.1f}, p = {res.pvalue:.2g}")

print(f"5% point for df 4: {stats.chi2.ppf(0.95, 4):.3f}")`),
      text("what it prints", P`
no pity: 0.980% to 1.019%, p = 0.97
A: t = -0.7, p = 0.46
B: t = 10.7, p = 1.9e-26
5% point for df 4: 9.488`),
      { ul: [ "`binomtest` is for independent pulls only. With pity, test the waits." ] },
      page("Under the hood"),
      { ul: [ "How wrong is the independent formula when there is pity? Play 1,000 games of 20,000 pulls, and measure how much the rate really varies." ] },
      run("spread", "two formulas against the truth", P`
import numpy as np

rng = np.random.default_rng(0)
n = 20_000
waits = np.minimum(rng.geometric(0.01, size=(1000, n // 20)), 80)
rares = (waits.cumsum(axis=1) <= n).sum(axis=1)     # in each of 1,000 games
rate = rares / n

r = rate.mean()
print(f"mean rate          {r:.2%}")
print(f"spread, measured   {rate.std():.3%}")
print(f"independent pulls  {np.sqrt(r * (1 - r) / n):.3%}")
print(f"from the waits     {waits.std() / np.sqrt(n / waits.mean()) / waits.mean() ** 2:.3%}")`),
      { ul: [
        "Pity makes luck more even, so the rate varies about **half** as much as independent pulls would.",
        "The independent formula gives an interval that is too wide. A lie could hide in it.",
        "The last line is the standard error of the mean wait, turned into a rate by dividing by (mean wait)²."
      ] },
      page("Pitfalls"),
      { h: "A percent sign as a number — SyntaxError" },
      run("pit-percent", "% is the remainder operator: write 0.01", P`
chance = 1%
print(chance)`),
      { h: "A percentage where a chance belongs — ValueError" },
      run("pit-chance", "a chance is from 0 to 1", P`
import numpy as np

rng = np.random.default_rng(0)
print(rng.geometric(1.81, size=5))`),
      { ul: [ "A stated \"1%\" passed as `1` is worse: it is allowed, and every pull is rare." ] },
      { h: "The first wait lost" },
      run("pit-first", "diff gives one fewer than it gets", P`
import numpy as np

at = np.array([3, 10, 14])
print(np.diff(at).tolist())
print(np.diff(at, prepend=0).tolist())`),
      { h: "Averaging the rates" },
      run("pit-average", "a lucky 1-pull wait counts as a rate of 100%", P`
import numpy as np

waits = np.array([1, 80, 80, 80])
print(f"{(1 / waits).mean():.1%} is wrong")
print(f"{1 / waits.mean():.1%} is right: 4 rares in 241 pulls")`),
      { ul: [ "The same trap catches players: people who were lucky early stop, and post their rate." ] },
      { h: "Testing the wrong claim" },
      run("pit-claim", "1.8% is not 1%, and nobody lied", P`
from math import sqrt

rares, pulls = 18_150, 1_000_000
rate = rares / pulls
z = (rate - 0.01) / sqrt(0.01 * 0.99 / pulls)
print(f"rate {rate:.3%}, z = {z:.0f} against 1%")`),
      { ul: [ "The 1% is the chance before pity. Compare the overall rate with 1.81%." ] },
      page("Choosing"),
      { table: { head: ["Question", "Use"], rows: [
        ["independent pulls: is the rate p?", "the share, with √(p(1 − p) / n)"],
        ["pity: is the rate as stated?", "the mean wait, with s / √(number of waits)"],
        ["are the prizes shared out as stated?", "chi-squared on the counts"],
        ["which part of the rule is broken?", "chi-squared on groups of waits, then the parts"],
        ["how long might I wait?", "the share of waits up to k, not only the mean"]
      ] } },
      page("Connections"),
      { ul: [
        "**Maths Statistics:** the binomial distribution counts rares in n independent pulls. **Pure:** the mean wait is a geometric series.",
        "**Back:** PA3.1 intervals; PA3.2 errors and p-values; PA3.3 chi-squared.",
        "**Next:** PA3.6 puts an analysis on a page. **Later:** PA3.7 writes one up."
      ] },
      page("Good practice"),
      { ul: [
        "Write the rule down in full before you test it. Then work out what it predicts.",
        "Decide the number of pulls first. Do not stop when the result looks good.",
        "Use every pull. Logs that people choose to share are a biased sample.",
        "Test 20 honest games at the 5% level and about one will look false. Check a suspect again on **new** pulls."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Read the log*, *What the rule promises* and *Which box is false?*" ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [
        ["independent pulls", "`rng.random(n) < p`"],
        ["positions of the rares", "`np.flatnonzero(hits) + 1`"],
        ["waits", "`np.diff(at, prepend=0)`"],
        ["waits, drawn directly", "`rng.geometric(p, size=n)`"],
        ["pity at 80", "`np.minimum(waits, 80)`"],
        ["mean wait from the rule", "`(1 - (1 - p) ** pity) / p`"],
        ["overall rate", "`1 / waits.mean()`"],
        ["distance from the claim", "`(waits.mean() - stated) / se`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np
hits = np.array([False, True, False, False, True, True])
at = np.flatnonzero(hits) + 1
print(at.tolist())
print(np.diff(at, prepend=0).tolist())`, why: "Rares on pulls 2, 5 and 6, so the waits are 2, 3 and 1.", concepts: ["da-waits"] },
        { id: "p2", src: P`
import numpy as np
waits = np.minimum(np.array([12, 95, 40, 300]), 90)
print(waits.tolist())
print(waits.cumsum().tolist())`, why: "Pity cuts 95 and 300 to 90. The running total says which pulls were rare.", concepts: ["da-pity"] },
        { id: "p3", src: P`
import numpy as np
waits = np.array([40, 60, 50, 50])
stated = 58
se = 4
z = (waits.mean() - stated) / se
print(waits.mean(), z)
print("reject" if abs(z) > 1.96 else "no evidence")`, why: "The mean is 2 standard errors below the claim, just past 1.96.", concepts: ["da-stated"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap: a rare is certain by pull 50.", src: "import numpy as np\n\nwaits = np.array([7, 120, 50, 64])\nprint(np.@@(waits, 50).tolist())", out: "[7, 50, 50, 50]", answer: "minimum", concepts: ["da-pity"] } ],
      bug: [ { id: "b1", q: "It should print the overall rate: 4 rares in 100 pulls.", src: "import numpy as np\n\nwaits = np.array([10, 40, 20, 30])\nprint(f\"{(1 / waits).mean():.1%}\")", out: "4.0%", fixedText: "prints 4.0%", why: "Take the mean first: 1 / waits.mean(). Averaging the rates gives the short waits too much weight.", concepts: ["da-stated"] } ]
    },
    flashcards: [
      ["Independent 1% pulls, and 90 misses in a row. The next pull's chance?", "Still 1%. Independent pulls have no memory."],
      ["Standard error of a share p from n independent pulls?", "√(p(1 − p) / n)"],
      ["Overall rate, from the waits?", "1 / (mean wait)"],
      ["Mean wait with chance p and a rare certain by pull N?", "(1 − (1 − p)ᴺ) / p"],
      ["With pity, what is independent: the pulls or the waits?", "The waits. The count restarts after each rare."],
      ["Chance of no rare in 100 independent pulls at 1%?", "0.99¹⁰⁰, about 37%."],
      ["A test on few pulls finds nothing wrong. What does that show?", "Only that there is no evidence yet. A small lie needs many pulls to show."]
    ],
    quiz: [
      { q: "Pulls are independent at 2%. You have missed 49 times. The chance on pull 50 is…", opts: ["nearly 100%", "2%", "about 64%", "4%"], ans: 1, why: "No memory. 64% is the chance of at least one rare in 50 pulls, seen from the start." },
      { q: "In this lesson's game, after 60 misses…", opts: ["the next pull is more likely to be rare", "nothing at all has changed", "the counter goes back to 0", "the average wait left is shorter"], ans: 3, why: "Each pull is still 1% until the 80th, but that promise is now 20 pulls away." },
      { q: "A game states 1% with pity at 80. You measure 1.8% over a million pulls. This is…", opts: ["what the rule predicts", "proof of a false rate", "too few pulls to judge", "a mistake in the interval"], ans: 0, why: "Pity lifts the overall rate to 1.81%." },
      { q: "Why put the interval on the waits when there is pity?", opts: ["Waits are whole numbers", "There are more waits than there are pulls", "The pulls are not independent", "The mean wait is always normal"], ans: 2, why: "The formula for a share needs independent pulls. The waits restart after each rare." }
    ]
  });

  K.add({ tasks: {
    "PA3.5-log": { lesson: "PA3.5", title: "Read the log", tier: "warm-up", minutes: 12, concepts: ["da-waits"], requires: ["np-array", "py-fstring"],
      statement: ["Read one line: a log of pulls, `.` for a miss and `*` for a rare. There is at least one rare.", "Print the list of waits, then the mean wait to one decimal place, then the longest wait.", "Misses after the last rare belong to a wait that has not finished: leave them out."],
      starter: "import numpy as np\n\nlog = np.array(list(input()))\n",
      examples: [{ stdin: "..*.....**..", out: "[3, 6, 1]\n3.3\n6" }],
      hidden: [{ stdin: "*", out: "[1]\n1.0\n1" }, { stdin: "*...*........*..................", out: "[1, 4, 9]\n4.7\n9" }, { stdin: ".......*.*", out: "[8, 2]\n5.0\n8" }],
      hints: ["log == \"*\" is an array of True and False.", "np.flatnonzero(...) + 1 gives the pull number of each rare.", "np.diff(at, prepend=0) gives the waits; use .tolist() to print them."],
      answer: P`
import numpy as np

log = np.array(list(input()))
at = np.flatnonzero(log == "*") + 1
waits = np.diff(at, prepend=0)
print(waits.tolist())
print(f"{waits.mean():.1f}")
print(waits.max())` },
    "PA3.5-promise": { lesson: "PA3.5", title: "What the rule promises", tier: "core", minutes: 18, concepts: ["da-pity"], requires: ["py-def", "py-fstring"],
      statement: ["A game's rule is like this lesson's: every pull has the same chance, and pull number `pity` since the last rare is certain.", "Read three lines: the chance as a percentage, `pity`, and how many misses in a row you have had (fewer than `pity`).", "Print the mean wait from the start, the overall rate, and the mean number of pulls still to come after those misses, as in the example. After m misses, the promise is `pity - m` pulls away. Use the exact sum, not random numbers."],
      starter: "chance = float(input()) / 100\npity = int(input())\nmissed = int(input())\n",
      examples: [{ stdin: "1\n80\n60", out: "mean wait 55.25\noverall rate 1.810%\nstill to come 18.21" }],
      hidden: [{ stdin: "0.6\n90\n0", out: "mean wait 69.70\noverall rate 1.435%\nstill to come 69.70" }, { stdin: "5\n10\n9", out: "mean wait 8.03\noverall rate 12.461%\nstill to come 1.00" }, { stdin: "2.5\n40\n25", out: "mean wait 25.47\noverall rate 3.926%\nstill to come 12.64" }],
      hints: ["Write mean_wait(chance, pity), as in the lesson.", "The overall rate is 1 divided by the mean wait. :.3% prints it.", "After m misses it is the same game with pity - m."],
      answer: P`
def mean_wait(chance, pity):
    return (1 - (1 - chance) ** pity) / chance


chance = float(input()) / 100
pity = int(input())
missed = int(input())
wait = mean_wait(chance, pity)
print(f"mean wait {wait:.2f}")
print(f"overall rate {1 / wait:.3%}")
print(f"still to come {mean_wait(chance, pity - missed):.2f}")` },
    "PA3.5-boxes": { lesson: "PA3.5", title: "Which box is false?", tier: "core", minutes: 22, concepts: ["da-stated", "da-pity"], requires: ["np-vector", "py-for"],
      statement: ["Several prize boxes state the same rule. The first line gives it: the chance as a percentage, then the pull on which a rare is certain.", "Every other line is a box: its name, then its waits.", "For each box print its name, its mean wait, the 95% interval for the mean (mean ± 1.96 standard errors, with s from `ddof=1`), and `ok` if the mean wait that the rule promises is inside the interval, or `false` if not. Use one decimal place, as in the example. (With so few waits the interval is rough: a real test needs many more.)"],
      starter: "import sys\n\nimport numpy as np\n\nchance, pity = input().split()\nfor line in sys.stdin:\n    name, *words = line.split()\n    waits = np.array(words, dtype=int)\n",
      examples: [{ stdin: "10 20\nred 3 20 8 1 12 20 5 9 2 14\nblue 20 17 20 11 20 20 15 20 9 20", out: "red 9.4 from 5.1 to 13.7 ok\nblue 17.2 from 14.6 to 19.8 false" }],
      hidden: [{ stdin: "1 80\nmoss 80 12 80 45 80 80 3 66 80 31 80 80\nfern 9 2 31 14 5 40 22 1 18 7 3 26", out: "moss 59.8 from 43.2 to 76.3 ok\nfern 14.8 from 7.7 to 22.0 false" }, { stdin: "50 4\nred 1 2 1 3 1 1 2 4 2 1\nblue 4 3 4 2 4 4 3 1 4 4\ngrey 1 1 2 1 1 1 1 2 1 1", out: "red 1.8 from 1.2 to 2.4 ok\nblue 3.3 from 2.6 to 4.0 false\ngrey 1.2 from 0.9 to 1.5 false" }],
      hints: ["The promised mean wait is (1 - (1 - p) ** pity) / p, with p as a fraction.", "se = waits.std(ddof=1) / np.sqrt(len(waits))", "ok when low <= promised <= high."],
      answer: P`
import sys

import numpy as np

chance, pity = input().split()
p = float(chance) / 100
promised = (1 - (1 - p) ** int(pity)) / p
for line in sys.stdin:
    name, *words = line.split()
    waits = np.array(words, dtype=int)
    mean = waits.mean()
    se = waits.std(ddof=1) / np.sqrt(len(waits))
    low, high = mean - 1.96 * se, mean + 1.96 * se
    verdict = "ok" if low <= promised <= high else "false"
    print(f"{name} {mean:.1f} from {low:.1f} to {high:.1f} {verdict}")` }
  } });

  K.add({ cards: {
    "pa35-waits": { lesson: "PA3.5", kind: "write", concepts: ["da-waits"], vary: function (r) {
      var w = some(r, 3 + r(2), 1, 9), at = [], t = 0;
      w.forEach(function (x) { t += x; at.push(t); });
      var head = "import numpy as np\n\nat = np.array([" + at.join(", ") + "])\n";
      return { prompt: "`at` holds the pull numbers that were rare, counted from 1. Print the list of waits, the first one included.", starter: head,
        cases: [{ stdin: "", out: "[" + w.join(", ") + "]" }],
        answer: head + "print(np.diff(at, prepend=0).tolist())" }; } },
    "pa35-pity": { lesson: "PA3.5", kind: "write", concepts: ["da-pity"], vary: function (r) {
      var p = pick(r, [0.01, 0.02, 0.03, 0.04, 0.05]), n = 20 + 5 * r(15);
      var head = "p = " + p + "\npity = " + n + "\n";
      return { prompt: "Each pull is rare with chance `p`, and pull number `pity` since the last rare is certain. Print the mean wait to one decimal place, from the exact sum.", starter: head,
        cases: [{ stdin: "", out: ((1 - Math.pow(1 - p, n)) / p).toFixed(1) }],
        answer: head + "print(f\"{(1 - (1 - p) ** pity) / p:.1f}\")" }; } },
    "pa35-stated": { lesson: "PA3.5", kind: "write", concepts: ["da-stated"], vary: function (r) {
      var stated = 40 + r(20), se = pick(r, [2, 4, 5]), k = pick(r, [-3, -2.5, -1.5, -1, 0.5, 1.5, 2.5, 3]), mean = stated + k * se;
      var head = "mean, se = " + mean + ", " + se + "\nstated = " + stated + "\n";
      return { prompt: "A game states a mean wait. Yours has this `mean` and standard error `se`. Print how many standard errors yours is from the stated one, to one decimal place with its sign, then `reject` or `no evidence` at the 5% level.", starter: head,
        cases: [{ stdin: "", out: (k > 0 ? "+" : "") + k.toFixed(1) + "\n" + (Math.abs(k) > 1.96 ? "reject" : "no evidence") }],
        answer: head + "z = (mean - stated) / se\nprint(f\"{z:+.1f}\")\nprint(\"reject\" if abs(z) > 1.96 else \"no evidence\")" }; } }
  } });

  /* ================================================================
     PA3.6 A dashboard with Streamlit
     ================================================================ */
  var LOANS = "week,branch,kind,loans\n1,North,fiction,60\n1,North,factual,31\n1,North,film,17\n1,South,fiction,41\n1,South,factual,47\n1,South,film,9\n" +
    "2,North,fiction,59\n2,North,factual,32\n2,North,film,20\n2,South,fiction,47\n2,South ,factual,47\n2,South,film,6\n" +
    "3,North,fiction,57\n3,North,factual,38\n3,North,film,18\n3,South,fiction,39\n3,South,factual,48\n3,South,film,6\n" +
    "4,North,fiction,56\n4,North,factual,31\n4,North,film,\n4,South,fiction,48\n4,South,factual,50\n4,South,film,9\n" +
    "5,North,fiction,58\n5,North,factual,35\n5,North,film,12\n5,South,fiction,47\n5,South,factual,50\n5,South,film,10\n" +
    "6,North,fiction,52\n6,North,factual,32\n6,North,film,16\n6,South,fiction,49\n6,South,factual,52\n6,South,film,10\n";
  var LOANS_PY = P`
"""The analysis behind the page. It never mentions Streamlit."""
import pandas as pd


def load(path):
    df = pd.read_csv(path)
    df["branch"] = df["branch"].str.strip()
    return df


def choose(df, branch="All", first=1):
    """The rows for one branch (or All), from one week on."""
    keep = df["week"] >= first
    if branch != "All":
        keep &= df["branch"] == branch
    return df[keep]


def by_week(df):
    return df.groupby("week", as_index=False)["loans"].sum()


def by_kind(df):
    return df.groupby("kind", as_index=False)["loans"].sum()


def headline(df):
    """The numbers for the top of the page."""
    weeks = by_week(df)["loans"]
    return {"total": int(weeks.sum()),
            "week": float(weeks.mean()),
            "gaps": int(df["loans"].isna().sum())}` + "\n";
  var LF = { "loans.csv": LOANS, "loans.py": LOANS_PY };

  function ftxt(x, y, t, o) { o = o || {}; return { text: [x, y], t: t, size: o.size || 11.5, c: o.c || "text2", b: !!o.b, pos: o.pos || "e" }; }
  function box(x0, y0, x1, y1, c, a) { return { poly: [[x0, y0], [x0, y1], [x1, y1], [x1, y0]], fill: c || "accent", alpha: a == null ? 0.35 : a, c: c || "accent", w: 1.2 }; }
  function rule(x0, y0, x1, y1, c, w) { return { line: [[x0, y0], [x1, y1]], c: c || "muted", w: w || 1.2 }; }
  /* the page as AppTest read it: branch All, from week 1 */
  var PAGE = (function () {
    var it = [box(4, 4, 150, 316, "muted", 0.1), ftxt(16, 28, "Branch"), box(16, 38, 138, 62, "muted", 0.05), ftxt(24, 50, "All", { c: "text" }),
      ftxt(16, 88, "From week"), rule(18, 108, 136, 108, "muted", 3), { pt: [20, 108], c: "accent", r: 5 }, ftxt(16, 126, "1", { c: "accent" }),
      ftxt(170, 24, "Library loans", { b: true, c: "text", size: 17 }), ftxt(170, 44, "Two branches, six weeks. The data is made up.", { size: 10.5 }),
      ftxt(170, 68, "Loans"), ftxt(170, 90, "1,239", { c: "text", size: 18 }), ftxt(400, 68, "Mean a week"), ftxt(400, 90, "206.5", { c: "text", size: 18 }),
      box(170, 106, 630, 130, "accent2", 0.18), ftxt(180, 118, "Rows with no count, left out: 1", { c: "text" }),
      ftxt(170, 150, "Loans each week", { b: true, c: "text" }), ftxt(410, 150, "Loans by kind", { b: true, c: "text" })];
    var px = function (i) { return 200 + i * 34; }, py = function (v) { return 286 - v * 0.5; };
    it.push(rule(190, 286, 384, 286), ftxt(186, 286, "0", { pos: "w", size: 10 }), ftxt(186, py(200), "200", { pos: "w", size: 10 }));
    [205, 211, 206, 194, 212, 211].forEach(function (v, i, a) { if (i) it.push(rule(px(i - 1), py(a[i - 1]), px(i), py(v), "accent", 2.4)); it.push(ftxt(px(i), 300, String(i + 1), { pos: "c", size: 10 })); });
    it.push(rule(416, 286, 620, 286));
    [["fiction", 613], ["factual", 493], ["film", 133]].forEach(function (k, i) { var x = 428 + i * 66, h = k[1] * 0.17; it.push(box(x, 286, x + 46, 286 - h), ftxt(x + 23, 300, k[0], { pos: "c", size: 10 }), ftxt(x + 23, 278 - h, String(k[1]), { pos: "c", size: 10 })); });
    return { fig: { w: 640, h: 322, items: it, cap: "A sketch of the page as it opens, drawn from the numbers loans.py gives. On a real page the two charts sit one under the other, and the tick box comes last." } };
  })();

  K.add({ concepts: {
    "da-rerun": { name: "Reruns and state", lesson: "PA3.6", about: "the whole script, again, at every click" },
    "da-pagecache": { name: "Caching a load", lesson: "PA3.6", about: "read once, and hand out copies" },
    "da-apart": { name: "Analysis apart from the page", lesson: "PA3.6", about: "functions you can test, a page that only shows" }
  } });

  K.lesson("PA3.6", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "Your analysis answers one question. Then someone asks: \"and for South only?\"",
        "You could change a line and run it again. They cannot.",
        "A **dashboard** is a page with the numbers, the charts and a few controls, so they can ask for themselves.",
        "**Streamlit** is a library that makes such a page from a Python script, with no HTML."
      ] },
      call("info", "Two places", [
        "Streamlit does **not** run in this app. Its page runs on your own computer, and is shown here with what its own test tool printed.",
        "The analysis behind the page does run here. So do the tasks."
      ]),
      page("Core idea"),
      { ul: [
        "Keep two files. `loans.py` does the analysis. `page.py` only shows it.",
        "The data is `loans.csv`: a made-up library, two branches, six weeks, three kinds of loan."
      ] },
      py("loans.py", LOANS_PY.replace(/\n$/, "")),
      run("numbers", "the analysis, with no page at all", P`
import loans

df = loans.load("loans.csv")
for branch in ["All", "North", "South"]:
    chosen = loans.choose(df, branch)
    print(branch, loans.headline(chosen))
print(loans.by_kind(df).to_string(index=False))`, "", LF),
      { ul: [ "One row has no count. The function says so, because a page should too." ] },
      { p: "Now the page. Each `st.` line puts one thing on it, from the top down:" },
      py("page.py", P`
import streamlit as st

import loans


@st.cache_data
def load(path):
    return loans.load(path)


st.title("Library loans")
st.caption("Two branches, six weeks. The data is made up.")
df = load("loans.csv")

with st.sidebar:
    branch = st.selectbox("Branch", ["All", "North", "South"])
    first = st.slider("From week", 1, 6, 1)

chosen = loans.choose(df, branch, first)
head = loans.headline(chosen)

left, right = st.columns(2)
left.metric("Loans", f"{head['total']:,}")
right.metric("Mean a week", f"{head['week']:.1f}")
if head["gaps"]:
    st.warning(f"Rows with no count, left out: {head['gaps']}")

st.subheader("Loans each week")
st.line_chart(loans.by_week(chosen), x="week", y="loans")
st.subheader("Loans by kind")
st.bar_chart(loans.by_kind(chosen), x="kind", y="loans", sort="-loans")

if st.checkbox("Show the rows"):
    st.dataframe(chosen, hide_index=True)`),
      PAGE,
      { h: "Run it on your own computer" },
      { ul: [ "Put the three files in one folder. Make a virtual environment there (PY3.1), then:" ] },
      text("in the terminal", P`
pip install streamlit==1.69.0
streamlit run page.py --server.address localhost`),
      text("what it prints", P`
  You can now view your Streamlit app in your browser.

  URL: http://localhost:8501`),
      { ul: [
        "The first time you use Streamlit, it asks for an email address before this. Leave it blank and press Enter.",
        "Open the address. `localhost` means this computer, and 8501 is Streamlit's usual port.",
        "Leave `--server.address localhost` out, and other devices on your network may be able to open the page too.",
        "Save a change to the file, and the page offers to rerun. Ctrl + C in the terminal stops it.",
        "Streamlit sends usage statistics to its makers unless you add `--browser.gatherUsageStats false`."
      ] },
      page("Rules"),
      { ul: [
        "**Every change to a control runs the whole script again, from top to bottom.**",
        "A **widget** is a control. `st.slider(...)` draws one **and** returns its value now. There are no event handlers to write, unlike a C# window.",
        "An ordinary variable is made again on every run, so it forgets.",
        "What must last goes in **`st.session_state`**, a dictionary that outlives the run. There is one for each open page."
      ] },
      run("rerun", "a model of three clicks, in plain Python", P`
def page(clicked, state):
    clicks = 0                       # made again on every run
    if clicked:
        clicks += 1
        state["saved"] += 1
    print(f"clicks {clicks}, saved {state['saved']}")

state = {"saved": 0}                 # stands in for st.session_state
for clicked in [False, True, True, True]:
    page(clicked, state)`),
      py("counter.py: the same in Streamlit", P`
import streamlit as st

clicks = 0
if "saved" not in st.session_state:
    st.session_state["saved"] = 0

if st.button("Click me"):
    clicks += 1
    st.session_state["saved"] += 1

st.write(f"clicks {clicks}, saved {st.session_state['saved']}")`),
      text("the line on the page, at first and after each of three clicks", P`
clicks 0, saved 0
clicks 1, saved 1
clicks 1, saved 2
clicks 1, saved 3`),
      { ul: [ "The `if ... not in` line sets the start value once. Without it, every run would set `saved` back to 0." ] },
      { h: "Caching: do the slow part once" },
      { ul: [
        "A rerun would read the file again at every click.",
        "`@st.cache_data` above a function keeps its answers. The same arguments again give the kept answer, without running the function.",
        "You know the idea: `functools.cache`, from PY2.10."
      ] },
      run("cache", "four runs of a page, one read a file", P`
from functools import cache
import loans

@cache
def load(path):
    print("reading", path)
    return loans.load(path)

for branch in ["All", "North", "South", "All"]:
    chosen = loans.choose(load("loans.csv"), branch)
    print(branch, loans.headline(chosen)["total"])`, "", LF),
      { ul: [
        "One difference matters. `functools.cache` hands out the **same** table each time. `st.cache_data` hands out a fresh **copy**.",
        "So on a page, changing the table you got cannot spoil the kept one."
      ] },
      page("Variations"),
      { h: "Widgets become arguments" },
      { ul: [ "The page asks. The function gets plain values. So you can try every setting without a page:" ] },
      run("settings", "what a few settings would show", P`
import loans

df = loans.load("loans.csv")
for branch, first in [("All", 1), ("South", 1), ("South", 4)]:
    head = loans.headline(loans.choose(df, branch, first))
    print(f"{branch:<6}from week {first}: {head['total']:>5,} loans, {head['week']:.1f} a week, gaps {head['gaps']}")`, "", LF),
      { table: { head: ["Widget", "Gives you"], rows: [
        ["`st.selectbox(\"Branch\", names)`", "the chosen item"],
        ["`st.multiselect(\"Kinds\", kinds)`", "a list, perhaps empty"],
        ["`st.slider(\"From week\", 1, 6, 1)`", "a number: lowest, highest, start"],
        ["`st.checkbox(\"Show the rows\")`", "True or False"],
        ["`st.button(\"Reset\")`", "True only in the run its click caused"],
        ["`st.text_input(\"Name\")`", "text, always"]
      ] } },
      { h: "Layout" },
      { ul: [
        "`with st.sidebar:` puts what is inside it in a panel at the side.",
        "`left, right = st.columns(2)` makes two columns. Call `left.metric(...)` to write in one.",
        "`st.tabs([\"Weeks\", \"Kinds\"])` gives tabs, used the same way.",
        "Put the answer at the top: headline numbers, then charts, then rows for anyone who wants them."
      ] },
      { h: "Charts need tidy data" },
      { ul: [
        "`st.line_chart` and `st.bar_chart` take a table, and the names of its x and y columns.",
        "Bars of text sort A to Z unless you say. `sort=\"-loans\"` puts the largest first.",
        "For labels, notes and limits, draw with matplotlib (PA2.4) and call `st.pyplot(fig)`."
      ] },
      run("chartdata", "check the numbers a chart will draw", P`
import loans

df = loans.load("loans.csv")
weeks = loans.by_week(df)
print(dict(zip(weeks["week"].tolist(), weeks["loans"].astype(int).tolist())))
north4 = df[(df["branch"] == "North") & (df["week"] == 4)]
print(north4.to_string(index=False))`, "", LF),
      { ul: [ "The line dips in week 4. That is not a quiet week: North's films were never counted. This is why the page shows its warning." ] },
      { h: "Nothing to show" },
      { ul: [ "A reader will find the setting with no rows. Decide what the page says then." ] },
      run("empty", "a table with no rows", P`
import loans

df = loans.load("loans.csv")
none = loans.choose(df, "East")
print(len(none), loans.headline(none))
if none.empty:
    print("No loans match these settings.")`, "", LF),
      { ul: [ "On the page: `if chosen.empty:`, then `st.warning(...)`, then `st.stop()`, which ends the run there." ] },
      page("Under the hood"),
      { h: "Testing the analysis" },
      { ul: [ "The functions take a table and return a value, so they are tested like any others (PY3.3)." ] },
      run("checks", "facts that must hold, whatever the data", P`
import loans

df = loans.load("loans.csv")

def test_branches_add_up():
    parts = [loans.headline(loans.choose(df, b))["total"] for b in ["North", "South"]]
    assert sum(parts) == loans.headline(df)["total"]

def test_charts_agree():
    assert loans.by_week(df)["loans"].sum() == loans.by_kind(df)["loans"].sum()

def test_first_week():
    assert loans.choose(df, first=4)["week"].min() == 4

for test in [test_branches_add_up, test_charts_agree, test_first_week]:
    test()
    print("ok", test.__name__)`, "", LF),
      { h: "Testing the page" },
      { ul: [ "Streamlit's `AppTest` runs a page with no browser. It moves the widgets, and reads what the page shows. This is how the page above was checked." ] },
      py("try_page.py, on your own computer", P`
from streamlit.testing.v1 import AppTest


def show(page):
    print([f"{m.label}: {m.value}" for m in page.metric],
          [w.value for w in page.warning])


page = AppTest.from_file("page.py").run()
print(page.title[0].value, "| errors:", len(page.exception))
show(page)

page.selectbox[0].select("South").run()
show(page)

page.slider[0].set_value(4).run()
show(page)

print("tables:", len(page.dataframe))
page.checkbox[0].check().run()
print("tables:", len(page.dataframe), page.dataframe[0].value.shape)`),
      text("what it prints", P`
Library loans | errors: 0
['Loans: 1,239', 'Mean a week: 206.5'] ['Rows with no count, left out: 1']
['Loans: 615', 'Mean a week: 102.5'] []
['Loans: 325', 'Mean a week: 108.3'] []
tables: 0
tables: 1 (9, 4)`),
      { ul: [
        "Each `.run()` is one rerun. The numbers match the listings above.",
        "It may also print a warning about a missing `ScriptRunContext`. Here you can ignore it."
      ] },
      page("Pitfalls"),
      { h: "A colon missing after with — SyntaxError" },
      run("pit-colon", "with opens a block, as if does", P`
import streamlit as st

with st.sidebar
    st.write("Settings")`),
      { h: "State read before it is set — KeyError" },
      run("pit-state", "the first run has nothing saved", P`
state = {}                    # st.session_state starts empty
state["saved"] += 1`),
      { h: "Text from a text box — TypeError" },
      run("pit-text", "a slider or a number box gives a number", P`
import loans

df = loans.load("loans.csv")
typed = "4"                   # what st.text_input gives
print(loans.choose(df, "All", typed))`, "", LF),
      { h: "Changing a cached table" },
      run("pit-shared", "functools.cache hands out the same object", P`
from functools import cache
import loans

@cache
def load(path):
    return loans.load(path)

for _ in range(3):
    df = load("loans.csv")
    df["loans"] = df["loans"] * 2
    print(int(df["loans"].sum()))`, "", LF),
      { ul: [ "The true total is 1,239. Take a `.copy()` first, or use `st.cache_data`." ] },
      { h: "Two widgets with the same label" },
      { ul: [
        "Two sliders both written `st.slider(\"Weeks\", 1, 6)` stop the page: \"There are multiple `slider` elements with the same auto-generated ID.\"",
        "Give each its own `key=\"...\"`."
      ] },
      { h: "Run with python" },
      { ul: [ "`python page.py` shows no page, only warnings. Use `streamlit run page.py`." ] },
      page("Choosing"),
      { table: { head: ["They need", "Make"], rows: [
        ["one answer, once", "a sentence and a chart (PA3.7)"],
        ["the same report each month", "a script that writes a file"],
        ["to explore with you", "a notebook (PY3.6)"],
        ["to ask their own questions", "a dashboard"]
      ] } },
      { ul: [ "Each control is a question the reader must answer. Two or three are plenty." ] },
      page("Connections"),
      { ul: [
        "**Back:** PA2.3 and PA2.4 charts; PY2.10 decorators and `cache`; PY3.1 environments.",
        "**Next:** PA3.7 decides what the page should say first.",
        "**Later:** the capstone CPA puts a page over a term of study data.",
        "**C#:** a desktop window keeps its objects and answers events. A Streamlit page starts again each time."
      ] },
      page("Good practice"),
      { ul: [
        "No arithmetic in `page.py`. If a number needs working out, it needs a function and a test.",
        "Show what was left out, and where the data came from.",
        "Before you put a page online, ask who may see the data in it. Never put a password or key in the script."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *A page that remembers*, *Read each file once* and *The numbers behind the page*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [
        ["start it", "`streamlit run page.py`"],
        ["a heading, some text", "`st.title(...)`, `st.write(...)`"],
        ["a headline number", "`st.metric(\"Loans\", \"1,239\")`"],
        ["a control", "`branch = st.selectbox(\"Branch\", names)`"],
        ["a side panel", "`with st.sidebar:`"],
        ["columns", "`left, right = st.columns(2)`"],
        ["a chart", "`st.line_chart(df, x=\"week\", y=\"loans\")`"],
        ["a slow load", "`@st.cache_data`"],
        ["something that lasts", "`st.session_state[\"saved\"]`"],
        ["stop here", "`st.stop()`"],
        ["a test", "`AppTest.from_file(\"page.py\").run()`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
def page(click, state):
    seen = []
    seen.append(click)
    state["all"].append(click)
    print(seen, len(state["all"]))

state = {"all": []}
for click in ["a", "b", "c"]:
    page(click, state)`, why: "seen is a new list on every run. The list in state lives on.", concepts: ["da-rerun"] },
        { id: "p2", src: P`
from functools import cache

@cache
def load(name):
    print("reading", name)
    return len(name)

print(load("north") + load("south") + load("north"))`, why: "Two different arguments, so two reads. The third call uses the kept answer.", concepts: ["da-pagecache"] },
        { id: "p3", src: P`
import pandas as pd

def total(df, least=0):
    return int(df[df["n"] >= least]["n"].sum())

df = pd.DataFrame({"n": [5, 12, 9]})
for value in [0, 9, 20]:          # three positions of a slider
    print(total(df, value))`, why: "Each position is only an argument. Nothing is 20 or more, and an empty sum is 0.", concepts: ["da-apart"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap: the table is read once, and `df` can be changed safely.", src: "from functools import cache\nimport pandas as pd\n\n@cache\ndef load():\n    return pd.DataFrame({\"n\": [1, 2]})\n\nfor _ in range(2):\n    df = load().@@()\n    df[\"n\"] += 10\nprint(load()[\"n\"].tolist())", out: "[1, 2]", answer: "copy", concepts: ["da-pagecache"] } ],
      bug: [ { id: "b1", q: "Three clicks should end with total 3.", src: "def page(state):\n    state[\"total\"] = 0\n    state[\"total\"] += 1\n\nstate = {}\nfor _ in range(3):\n    page(state)\nprint(\"total\", state[\"total\"])", out: "total 3", fixedText: "prints total 3", why: "Every run sets it back to 0. Set it only when it is missing: if \"total\" not in state.", concepts: ["da-rerun"] } ]
    },
    flashcards: [
      ["You move a slider. What does Streamlit run?", "The whole script again, from top to bottom."],
      ["Where does a value go if it must outlive a rerun?", "`st.session_state`"],
      ["What does `st.selectbox(...)` return?", "The item chosen now."],
      ["What does `@st.cache_data` save you?", "Running the function again for arguments it has already seen."],
      ["`st.cache_data` against `functools.cache`: what do you get back?", "A fresh copy, against the same object each time."],
      ["Why keep the analysis out of the page file?", "It can be tested, and used again, without a page."],
      ["How do you start a page?", "`streamlit run page.py`"]
    ],
    quiz: [
      { q: "`count = 0` is on line 3 of a page, and a button's `if` adds 1. After five clicks `count` is…", opts: ["5", "0", "1", "an error"], ans: 2, why: "Each click runs the script again: 0, then 1." },
      { q: "A cached `load(path)` runs again when…", opts: ["it is called with a new path", "any widget on the page changes", "the page is scrolled", "five minutes have passed"], ans: 0, why: "New arguments, new answer. A time limit is only there if you give ttl=." },
      { q: "The best place for \"mean loans a week\" is…", opts: ["inside the `st.metric` call itself", "in the sidebar block", "in `st.session_state`", "in a function in another file"], ans: 3, why: "There it can be tested, and the page only shows it." },
      { q: "A selection has no rows. The page should…", opts: ["show zeros", "say so, and stop", "show the last selection again", "hide the widgets"], ans: 1, why: "st.warning, then st.stop(). Zeros would look like a measurement." }
    ]
  });

  K.add({ tasks: {
    "PA3.6-clicks": { lesson: "PA3.6", title: "A page that remembers", tier: "warm-up", minutes: 15, concepts: ["da-rerun"], requires: ["py-dict", "py-def"],
      statement: ["This is a model of a page that adds up study minutes. `page(click, state)` runs once when the page opens, with `click` as `\"\"`, and once more for each line of input.", "A click is `add <minutes>`, `undo` (takes away the last entry; does nothing if there is none) or `clear` (takes away them all).", "On every run, deal with the click, then print the run's number, the total and how many entries there are, as in the example. Keep what must last in `state`, which starts empty."],
      starter: "import sys\n\n\ndef page(click, state):\n    entries = []\n    runs = 1\n    print(f\"run {runs}: {sum(entries)} minutes, {len(entries)} entries\")\n\n\nstate = {}\npage(\"\", state)\nfor line in sys.stdin:\n    page(line.strip(), state)\n",
      examples: [{ stdin: "add 30\nadd 45\nundo", out: "run 1: 0 minutes, 0 entries\nrun 2: 30 minutes, 1 entries\nrun 3: 75 minutes, 2 entries\nrun 4: 30 minutes, 1 entries" }],
      hidden: [{ stdin: "undo\nadd 20\nclear\nadd 5", out: "run 1: 0 minutes, 0 entries\nrun 2: 0 minutes, 0 entries\nrun 3: 20 minutes, 1 entries\nrun 4: 0 minutes, 0 entries\nrun 5: 5 minutes, 1 entries" }, { stdin: "add 10\nadd 10\nundo\nundo\nundo\nadd 7", out: "run 1: 0 minutes, 0 entries\nrun 2: 10 minutes, 1 entries\nrun 3: 20 minutes, 2 entries\nrun 4: 10 minutes, 1 entries\nrun 5: 0 minutes, 0 entries\nrun 6: 0 minutes, 0 entries\nrun 7: 7 minutes, 1 entries" }],
      hints: ["At the top of page: if \"entries\" not in state, set state[\"entries\"] = [] and state[\"runs\"] = 0.", "Then add 1 to state[\"runs\"], and change state[\"entries\"] with append, pop or clear.", "click.split()[1] is the minutes. Only pop when the list is not empty."],
      answer: P`
import sys


def page(click, state):
    if "entries" not in state:
        state["entries"] = []
        state["runs"] = 0
    state["runs"] += 1
    entries = state["entries"]
    if click.startswith("add"):
        entries.append(int(click.split()[1]))
    elif click == "undo" and entries:
        entries.pop()
    elif click == "clear":
        entries.clear()
    print(f"run {state['runs']}: {sum(entries)} minutes, {len(entries)} entries")


state = {}
page("", state)
for line in sys.stdin:
    page(line.strip(), state)` },
    "PA3.6-once": { lesson: "PA3.6", title: "Read each file once", tier: "core", minutes: 18, concepts: ["da-pagecache"], requires: ["py-cache", "pd-column"],
      statement: ["`slow.read(name)` reads a CSV with a `loans` column, and prints `reading <name>` each time it does. Do not change `slow.py`.", "Each line of input is one run of a page: a file name, and a number to add to **every** row for that run only. Print the name and the total of the new column.", "Each file may be read only once, the first time it is needed. A number added in one run must not be there in the next."],
      fs: { "slow.py": "import pandas as pd\n\n\ndef read(name):\n    print(\"reading\", name)\n    return pd.read_csv(name)\n", "north.csv": "week,loans\n1,40\n2,50\n3,45\n", "south.csv": "week,loans\n1,20\n2,30\n" },
      starter: "import sys\n\nimport slow\n\nfor line in sys.stdin:\n    name, extra = line.split()\n    df = slow.read(name)\n    df[\"loans\"] += int(extra)\n    print(name, df[\"loans\"].sum())\n",
      examples: [{ stdin: "north.csv 0\nnorth.csv 10\nnorth.csv 1", out: "reading north.csv\nnorth.csv 135\nnorth.csv 165\nnorth.csv 138" }],
      hidden: [{ stdin: "south.csv 5\nnorth.csv 2\nsouth.csv 0\nnorth.csv 0", out: "reading south.csv\nsouth.csv 60\nreading north.csv\nnorth.csv 141\nsouth.csv 50\nnorth.csv 135" }, { stdin: "south.csv 100\nsouth.csv 100", out: "reading south.csv\nsouth.csv 250\nsouth.csv 250" }],
      hints: ["Write load(name) with @cache above it, which returns slow.read(name).", "The cache hands out the same table each time, so do not change that one.", "df = load(name).copy() gives this run a table of its own."],
      answer: P`
import sys
from functools import cache

import slow


@cache
def load(name):
    return slow.read(name)


for line in sys.stdin:
    name, extra = line.split()
    df = load(name).copy()
    df["loans"] += int(extra)
    print(name, df["loans"].sum())` },
    "PA3.6-panel": { lesson: "PA3.6", title: "The numbers behind the page", tier: "core", minutes: 20, concepts: ["da-apart"], requires: ["pd-mask", "pd-groupby", "py-def"],
      statement: ["`loans.csv` has the columns `week`, `branch`, `kind` and `loans`. Some branch names have a space at the end, and some counts are missing.", "Write `headline(df, branch, first)`. It keeps one branch (or every branch, for `All`) from week `first` on, and **returns** what the page will show. It prints nothing.", "Each line of input is one setting: a branch, then a week. Print one line for it: the total, the mean of the weekly totals to one decimal place, and the number of rows with no count, as in the example. A missing count adds nothing to its week, but the week still counts in the mean. When no rows match, print `Nothing matches`."],
      fs: { "loans.csv": LOANS },
      starter: "import sys\n\nimport pandas as pd\n\n\ndef headline(df, branch, first):\n    return None\n\n\ndf = pd.read_csv(\"loans.csv\")\nfor line in sys.stdin:\n    branch, first = line.split()\n    print(headline(df, branch, int(first)))\n",
      examples: [{ stdin: "All 1\nSouth 4\nEast 1", out: "1239 loans, 206.5 a week, 1 missing\n325 loans, 108.3 a week, 0 missing\nNothing matches" }],
      hidden: [{ stdin: "North 4\nSouth 1\nAll 7\nAll 6", out: "292 loans, 97.3 a week, 1 missing\n615 loans, 102.5 a week, 0 missing\nNothing matches\n211 loans, 211.0 a week, 0 missing" }, { stdin: "North 1\nSouth 2", fs: { "loans.csv": "week,branch,kind,loans\n1,North ,film,4\n1,North,fiction,6\n2,North,film,\n2,South,film,3\n3,South ,film,8\n" }, out: "10 loans, 5.0 a week, 1 missing\n11 loans, 5.5 a week, 0 missing" }],
      rules: [uses(/\breturn\b[^\n]*\S/, "Return the numbers from the function.")],
      hints: ["Tidy the names once, before the loop: df[\"branch\"].str.strip().", "groupby(\"week\")[\"loans\"].sum() gives the weekly totals. A week with only missing counts has a total of 0, and still counts as a week.", "isna().sum() counts the gaps, and .empty finds a table with no rows."],
      answer: P`
import sys

import pandas as pd


def headline(df, branch, first):
    keep = df["week"] >= first
    if branch != "All":
        keep &= df["branch"] == branch
    chosen = df[keep]
    if chosen.empty:
        return None
    weeks = chosen.groupby("week")["loans"].sum()
    return int(weeks.sum()), weeks.mean(), int(chosen["loans"].isna().sum())


df = pd.read_csv("loans.csv")
df["branch"] = df["branch"].str.strip()
for line in sys.stdin:
    branch, first = line.split()
    found = headline(df, branch, int(first))
    if found is None:
        print("Nothing matches")
    else:
        total, mean, gaps = found
        print(f"{total} loans, {mean:.1f} a week, {gaps} missing")` }
  } });

  K.add({ cards: {
    "pa36-rerun": { lesson: "PA3.6", kind: "predict", concepts: ["da-rerun"], vary: function (r) {
      var xs = some(r, 3, 1, 9), name = pick(r, ["total", "score", "minutes"]);
      return { prompt: "Each call of `page` is one rerun. What does this print?",
        src: "def page(value, state):\n    here = 0\n    here += value\n    state[\"" + name + "\"] = state.get(\"" + name + "\", 0) + value\n    print(here, state[\"" + name + "\"])\n\nstate = {}\nfor value in [" + xs.join(", ") + "]:\n    page(value, state)",
        why: "here starts again on every run. The value in state keeps growing." }; } },
    "pa36-cache": { lesson: "PA3.6", kind: "write", concepts: ["da-pagecache"], vary: function (r) {
      var xs = some(r, 3, 2, 30), k = 2 + r(4), word = pick(r, ["reading", "loading", "opening"]);
      var head = "from functools import cache\nimport pandas as pd\n\ndef load():\n    print(\"" + word + "\")\n    return pd.DataFrame({\"n\": [" + xs.join(", ") + "]})\n";
      return { prompt: "Make `load` run its body only once. Then, twice over: get the table, multiply `n` by " + k + " in a copy, and print its total. Both totals must be the same.", starter: head,
        cases: [{ stdin: "", out: word + "\n" + k * sum(xs) + "\n" + k * sum(xs) }], rules: [uses(/@\s*(functools\.)?(lru_)?cache|cache\s*\(\s*load/, "Use a cache.")],
        answer: head.replace("def load", "@cache\ndef load") + "\nfor _ in range(2):\n    df = load().copy()\n    df[\"n\"] = df[\"n\"] * " + k + "\n    print(df[\"n\"].sum())" }; } },
    "pa36-apart": { lesson: "PA3.6", kind: "write", concepts: ["da-apart"], vary: function (r) {
      var xs = some(r, 5, 1, 20), a = 3 + r(6), b = a + 3 + r(6);
      var tot = function (m) { return sum(xs.filter(function (x) { return x >= m; })); };
      var head = "import pandas as pd\n\ndf = pd.DataFrame({\"n\": [" + xs.join(", ") + "]})\n";
      return { prompt: "A slider will give the least `n` to keep. Write `total(df, least)`, which **returns** the total of the rows kept. Then print it for " + a + " and for " + b + ".", starter: head,
        cases: [{ stdin: "", out: tot(a) + "\n" + tot(b) }], rules: [uses(/def\s+total\s*\([\s\S]*\breturn\b/, "Write total, and return the number.")],
        answer: head + "\ndef total(df, least):\n    return df[df[\"n\"] >= least][\"n\"].sum()\n\nprint(total(df, " + a + "))\nprint(total(df, " + b + "))" }; } }
  } });

  /* ================================================================
     PA3.7 Telling the story
     ================================================================ */
  var VISITS = "month,group,booked,missed\nJan,none,98,15\nJan,reminder,102,9\nFeb,none,95,12\nFeb,reminder,97,8\nMar,none,104,16\nMar,reminder,101,7\n" +
    "Apr,none,99,9\nApr,reminder,96,10\nMay,none,101,17\nMay,reminder,103,8\nJun,none,103,15\nJun,reminder,101,6\n";
  var V = { "visits.csv": VISITS };
  /* the same finding twice: every number, then the one comparison */
  var STORY = (function () {
    var it = [ftxt(16, 18, "Missed visits by month and group", { b: true, c: "text", size: 12.5 }), rule(40, 196, 316, 196)];
    [["Jan", 15.3, 8.8], ["Feb", 12.6, 8.2], ["Mar", 15.4, 6.9], ["Apr", 9.1, 10.4], ["May", 16.8, 7.8], ["Jun", 14.6, 5.9]].forEach(function (m, i) {
      var x = 46 + i * 45, y = function (v) { return 196 - v * 8.4; };
      it.push(box(x, 196, x + 17, y(m[1]), "muted"), box(x + 19, 196, x + 36, y(m[2]), "accent"), ftxt(x + 18, 210, m[0], { pos: "c", size: 10.5 }));
    });
    [0, 5, 10, 15].forEach(function (v) { it.push(ftxt(36, 196 - v * 8.4, String(v), { pos: "w", size: 10, c: "muted" })); });
    it.push(ftxt(350, 18, "A text reminder cut missed visits from 14% to 8%", { b: true, c: "text", size: 12.5 }),
      ftxt(440, 78, "no reminder", { pos: "w" }), box(448, 60, 448 + 14 * 11, 96, "muted"), ftxt(454 + 14 * 11, 78, "14%", { c: "text", b: true }),
      ftxt(440, 138, "reminder", { pos: "w" }), box(448, 120, 448 + 8 * 11, 156, "accent"), ftxt(454 + 8 * 11, 138, "8%", { c: "text", b: true }),
      rule(448, 48, 448, 168), ftxt(448, 186, "share of 600 booked visits missed, in each group", { size: 10.5, pos: "c" }));
    return { fig: { w: 660, h: 222, items: it, cap: "The same made-up data, twice. Left: every number (grey is no reminder, colour is a reminder), and the reader must find the point. Right: one claim, and the chart that supports it." } };
  })();

  K.add({ concepts: {
    "da-headline": { name: "A number with its comparison", lesson: "PA3.7", about: "against what, in points or as a share" },
    "da-plainly": { name: "Saying how sure, in plain words", lesson: "PA3.7", about: "a range, the limits, and no jargon" },
    "da-checkclaim": { name: "Checking a claim", lesson: "PA3.7", about: "each sentence against the data" }
  } });

  K.lesson("PA3.7", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "You did the work: loaded, cleaned, charted, tested. Now someone has two minutes to read about it.",
        "They will not open your code. They want to know what you found, and whether to trust it.",
        "Most reports tell the story in the order the work was done. The reader needs it the other way round: **the finding first**."
      ] },
      page("Core idea"),
      { table: { head: ["Part", "It answers"], rows: [
        ["1. Finding", "What did you find? One sentence, with a number."],
        ["2. Evidence", "What is that based on? The comparison, and one chart."],
        ["3. How sure", "How far could the number be out?"],
        ["4. Limits", "What does this not show?"],
        ["5. Next", "What should happen now?"]
      ] } },
      { ul: [
        "The example: a clinic tries a text reminder. For six months, each booked visit is put in one of two groups **at random**: a reminder, or none.",
        "`visits.csv` is **made up**. It holds the visits booked and missed, by month and group."
      ] },
      run("totals", "the evidence, in one small table", P`
import pandas as pd

df = pd.read_csv("visits.csv")
table = df.groupby("group")[["booked", "missed"]].sum()
table["share"] = (100 * table["missed"] / table["booked"]).round(1)
print(table.to_string())`, "", V),
      { p: "Here is that as a report:" },
      call("key", "The report", [
        "**A text reminder cut missed visits from 14% to 8%.**",
        "We compared 600 visits with a reminder to 600 without. Chance decided who got one.",
        "The true cut is likely to be between 2 and 10 visits in every 100.",
        "This was one clinic, for six months. We did not measure the cost.",
        "We suggest sending the reminder to everyone, and counting again in six months."
      ]),
      { ul: [
        "No code, no method first, no p-value. Someone who reads only the first line has the main point.",
        "\"Cut\" says the reminder was the **cause**. It is fair here only because chance made the groups (PA3.4). Without that, write \"was linked with\"."
      ] },
      page("Rules"),
      { h: "A headline number needs a comparison" },
      { ul: [
        "\"48 visits were missed\" means nothing alone. Is that a lot? Out of how many? Against what?",
        "Give the share, what you compare it with, and the size of the gap."
      ] },
      run("gap", "one gap, said in three ways", P`
none, reminder = 84 / 600, 48 / 600

print(f"{none:.0%} to {reminder:.0%}")
print(f"{100 * (none - reminder):.0f} percentage points fewer")
print(f"{(none - reminder) / none:.0%} fewer")
print(f"about {100 * (none - reminder):.0f} in every 100 visits")`),
      { ul: [
        "**Percentage points** are the plain subtraction: 14% − 8% = 6 points.",
        "**\"43% fewer\"** is the gap as a share of where you started. It is true too, and sounds larger.",
        "Writing \"6% fewer\" is wrong: 6% of 14% is less than 1 point.",
        "Always give both real shares, so the reader can see the start and the end."
      ] },
      { h: "Say how sure you are" },
      { ul: [ "For two independent shares, the standard error of the gap is √(p₁(1 − p₁)/n₁ + p₂(1 − p₂)/n₂)." ] },
      run("sure", "from an interval to a sentence", P`
from math import sqrt

p1, n1 = 84 / 600, 600
p2, n2 = 48 / 600, 600
gap = p1 - p2
se = sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
low, high = gap - 1.96 * se, gap + 1.96 * se
print(f"gap {100 * gap:.1f} points, 95% interval {100 * low:.1f} to {100 * high:.1f}")

visits = 1000        # about five months at this clinic
print(f"in {visits} visits: about {visits * gap:.0f} fewer missed,")
print(f"perhaps as few as {visits * low:.0f} or as many as {visits * high:.0f}")`),
      { ul: [
        "Turn the interval into something the reader can picture: visits, hours, pounds.",
        "If the interval includes 0, the finding is \"no clear difference\". Say that first, just as plainly.",
        "The formula treats each visit as independent. That is fair here, because chance chose visit by visit. If it had chosen **people**, and a few booked often, the true range would be wider."
      ] },
      { h: "One chart, one claim" },
      STORY,
      { ul: [
        "Make the title the finding, not the topic.",
        "Draw only what the claim needs. Bars start at 0.",
        "If you have two claims, use two charts."
      ] },
      page("Variations"),
      { h: "Check every sentence" },
      { ul: [ "Here are four sentences from a first draft. Each one is a claim, so each can be tested." ] },
      run("claims", "a line of code for each sentence", P`
import pandas as pd

df = pd.read_csv("visits.csv")
df["share"] = df["missed"] / df["booked"]
month = df.pivot(index="month", columns="group", values="share")
total = df.groupby("group")[["booked", "missed"]].sum()
share = total["missed"] / total["booked"]

claims = {
    "Fewer visits were missed with a reminder": share["reminder"] < share["none"],
    "Missed visits were halved": share["reminder"] <= share["none"] / 2,
    "It helped in every month": (month["reminder"] < month["none"]).all(),
    "It helped in most months": (month["reminder"] < month["none"]).mean() > 0.5,
}
for text, holds in claims.items():
    print("true " if holds else "FALSE", text)`, "", V),
      { ul: [ "Two sentences go. \"Every\", \"always\", \"halved\" and \"most\" are the words to check first." ] },
      run("month", "the month that did not fit", P`
import pandas as pd

df = pd.read_csv("visits.csv")
df["share"] = 100 * df["missed"] / df["booked"]
month = df.pivot(index="month", columns="group", values="share")
month["gap"] = month["none"] - month["reminder"]
print(month.loc[["Jan", "Feb", "Mar", "Apr", "May", "Jun"]].round(1).to_string())`, "", V),
      { ul: [
        "In April the reminder group did slightly worse. With about 100 visits in a group, chance can do that.",
        "Each gap is worked out before rounding, so May shows 9.1 and not 9.0. Round last.",
        "Mention it. A reader who finds it alone will wonder what else you left out."
      ] },
      { h: "Let the data write the numbers" },
      { ul: [ "Numbers typed by hand go out of date when the data changes. Put them in with an f-string." ] },
      run("report", "the report, from the file", P`
from math import sqrt
import pandas as pd

def report(df):
    t = df.groupby("group")[["booked", "missed"]].sum()
    p = t["missed"] / t["booked"]
    gap = p["none"] - p["reminder"]
    se = sqrt((p * (1 - p) / t["booked"]).sum())
    low, high = 100 * (gap - 1.96 * se), 100 * (gap + 1.96 * se)
    if low > 0:
        first = f"A reminder cut missed visits from {p['none']:.0%} to {p['reminder']:.0%}."
    elif high < 0:
        first = f"With a reminder, more visits were missed: {p['reminder']:.0%}, not {p['none']:.0%}."
    else:
        first = "We found no clear difference with a reminder."
    return [first,
            f"Based on {t['booked'].sum():,} visits, put in two groups at random.",
            f"Likely size of the cut: {low:.0f} to {high:.0f} in every 100 visits.",
            f"One clinic, {df['month'].nunique()} months. The cost was not measured."]

df = pd.read_csv("visits.csv")
print("\n".join(report(df)))
print()
print("\n".join(report(df[df["month"].isin(["Apr", "May"])])))`, "", V),
      { ul: [ "With two months of data the first line changes by itself. The range now includes 0, so it does not claim a cut.", "A minus number in that range means more missed, not fewer. A real report would say so in words." ] },
      { h: "Words for a reader who is not a statistician" },
      { table: { head: ["Instead of", "Write"], rows: [
        ["statistically significant (p = 0.002)", "a gap this large would be rare if the reminder did nothing"],
        ["95% CI [2.5, 9.5]", "likely to be between 2 and 10 in every 100"],
        ["n = 1,200", "based on 1,200 visits"],
        ["the data proves", "the data suggests, or shows here"],
        ["no significant effect", "we could not tell whether it helped"]
      ] } },
      { ul: [ "Keep the exact figures and the method at the end, for anyone who wants to check." ] },
      { h: "The chart, on your own computer" },
      { ul: [ "matplotlib is not in the app. This program draws the right-hand chart, and prints what it drew." ] },
      py("story.py, with visits.csv beside it", P`
import matplotlib
matplotlib.use("Agg")                      # draw to a file, not a window
import matplotlib.pyplot as plt
import pandas as pd

df = pd.read_csv("visits.csv")
t = df.groupby("group")[["booked", "missed"]].sum()
share = (100 * t["missed"] / t["booked"]).loc[["reminder", "none"]]

fig, ax = plt.subplots(figsize=(6, 2.4))
bars = ax.barh(["reminder", "no reminder"], share, color=["#b3263a", "#9a9a9a"])
ax.bar_label(bars, fmt="%.0f%%", padding=4)
ax.set_title(f"A text reminder cut missed visits from {share['none']:.0f}% to {share['reminder']:.0f}%", loc="left")
ax.set_xlabel("share of booked visits missed, %")
ax.set_xlim(0, 16)
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
fig.savefig("story.png", dpi=150)
print(ax.get_title(loc="left"))
print([float(b.get_width()) for b in bars])`),
      text("what it prints", P`
A text reminder cut missed visits from 14% to 8%
[8.0, 14.0]`),
      page("Under the hood"),
      { ul: [ "Behind \"rare if the reminder did nothing\" is the shuffle from PA3.2. 132 of 1,200 visits were missed. Deal out 600 at random, and count the missed ones:" ] },
      run("chance", "10,000 deals with no effect", P`
import numpy as np

rng = np.random.default_rng(0)
dealt = rng.hypergeometric(132, 1068, 600, size=10_000)    # missed, kept, how many dealt
as_far = np.abs(dealt - 66) >= 66 - 48                     # 66 is the fair share
print("middle half", np.percentile(dealt, [25, 75]).astype(int).tolist())
print(f"{as_far.sum()} of 10000 are as far from 66 as 48 is")
print(f"p-value {(as_far.sum() + 1) / 10_001:.4f}")`),
      { ul: [
        "`hypergeometric` deals items without putting them back, like a shuffle, and counts one kind.",
        "This is the check. The report needs only its meaning."
      ] },
      page("Pitfalls"),
      { h: "A brace left open in the sentence — SyntaxError" },
      run("pit-brace", "each { needs its }", P`
share = 0.08
print(f"{share:.0% of visits were missed")`),
      { h: "A change from nothing — ZeroDivisionError" },
      run("pit-zero", "there is no percentage change from 0", P`
before, after = 0, 6
print(f"{(after - before) / before:.0%} more")`),
      { ul: [ "Write \"from none to 6\"." ] },
      { h: "A large percentage of a small number" },
      run("pit-double", "\"the risk doubled\"", P`
before, after = 2 / 10_000, 4 / 10_000
print(f"{(after - before) / before:.0%} more")
print(f"{10_000 * (after - before):.0f} more in every 10,000")`),
      { ul: [ "Both are true. Give the second one, or both." ] },
      { h: "Averaging the shares" },
      run("pit-average", "a small group counts as much as a large one", P`
booked = [10, 990]
missed = [5, 99]
shares = [m / b for m, b in zip(missed, booked)]
print(f"{sum(shares) / 2:.1%} is the average of two shares")
print(f"{sum(missed) / sum(booked):.1%} of all visits were missed")`),
      { h: "The best month chosen" },
      run("pit-cherry", "true, and misleading", P`
import pandas as pd

df = pd.read_csv("visits.csv")
df["share"] = 100 * df["missed"] / df["booked"]
month = df.pivot(index="month", columns="group", values="share")
gap = month["none"] - month["reminder"]
print(f"best month: {gap.max():.0f} points, in {gap.idxmax()}")
print(f"worst month: {gap.min():.0f} points, in {gap.idxmin()}")`, "", V),
      { ul: [ "Choosing the month after seeing the results is **cherry-picking**. Report the whole period, chosen before you looked." ] },
      { h: "Too many digits" },
      run("pit-digits", "seven people do not give five figures", P`
yes, asked = 3, 7
print(f"{yes / asked:.3%} said yes")
print(f"{yes} of {asked} said yes")`),
      page("Choosing"),
      { table: { head: ["Your finding", "The chart"], rows: [
        ["one group differs from another", "two or three sorted bars"],
        ["something changed over time", "one line, with the change marked"],
        ["two things move together", "a scatter plot, and no word of cause"],
        ["one number", "no chart: a sentence"],
        ["many exact values", "a table, at the end"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** PA2.3 honest charts; PA2.7 a finding and its limits; PA3.1 intervals; PA3.4 causes.",
        "**Next:** the capstone CPA ends with a findings summary, written by your program and checked against its data.",
        "**Computing NEA:** an evaluation has the same shape: a claim, the evidence for it, and what is still wrong."
      ] },
      page("Good practice"),
      { ul: [
        "Write the finding before the report. If you cannot say it in one sentence, the analysis is not finished.",
        "Ask someone to read the first two lines, then to tell you what you found.",
        "Report what you looked for and did not find. Say how many things you tried.",
        "Name the source of the data, and every row you left out."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *A number and its comparison*, *Does the draft hold?* and *Say how sure*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [
        ["the order", "finding, evidence, how sure, limits, next"],
        ["the gap in points", "`100 * (p1 - p2)`"],
        ["the gap as a share", "`(p1 - p2) / p1`"],
        ["standard error of the gap", "`sqrt(p1*(1-p1)/n1 + p2*(1-p2)/n2)`"],
        ["a share in a sentence", "`f\"{p:.0%}\"`"],
        ["true in every month?", "`(a < b).all()`"],
        ["true in most?", "`(a < b).mean() > 0.5`"],
        ["one share for the whole", "`missed.sum() / booked.sum()`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
before, after = 0.20, 0.15
print(f"{100 * (before - after):.0f} points fewer")
print(f"{(before - after) / before:.0%} fewer")`, why: "20% to 15% is 5 points. 5 is a quarter of 20.", concepts: ["da-headline"] },
        { id: "p2", src: P`
import pandas as pd
a = pd.Series([4, 6, 9, 3])
b = pd.Series([5, 8, 7, 6])
print((a < b).all(), (a < b).mean())`, why: "True in three of the four rows. So \"in most\" holds, and \"in every\" does not.", concepts: ["da-checkclaim"] },
        { id: "p3", src: P`
def verdict(low, high):
    if low > 0:
        return "higher"
    if high < 0:
        return "lower"
    return "no clear difference"

print(verdict(1.2, 4.0))
print(verdict(-0.3, 5.1))`, why: "The second range includes 0, so the data fits a rise and also no change.", concepts: ["da-plainly"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap: is every shop's new figure above its old one?", src: "import pandas as pd\n\nold = pd.Series([5, 7, 6])\nnew = pd.Series([6, 9, 8])\nprint((new > old).@@())", out: "True", answer: "all", concepts: ["da-checkclaim"] } ],
      bug: [ { id: "b1", q: "Sales went from 40 to 50. It should print the rise as a share of the start: 25%.", src: "before, after = 40, 50\nprint(f\"{(after - before) / after:.0%}\")", out: "25%", fixedText: "prints 25%", why: "Divide by where you started: before.", concepts: ["da-headline"] } ]
    },
    flashcards: [
      ["What comes first in a report?", "The finding: one sentence, with a number."],
      ["The five parts, in order?", "Finding, evidence, how sure, limits, next."],
      ["14% falls to 8%. By how many percentage points?", "6."],
      ["14% falls to 8%. By what share of the start?", "About 43%."],
      ["The interval for a gap includes 0. What do you write?", "No clear difference."],
      ["When may you write that A caused B?", "When chance decided who got A, as in a randomised trial. If not, write \"was linked with\"."],
      ["What is cherry-picking?", "Choosing the part of the data that fits the claim, after seeing the results."]
    ],
    quiz: [
      { q: "The best title for the chart is…", opts: ["Missed visits by group", "Reminders and visits, January to June", "Reminders cut missed visits from 14% to 8%", "Figure 1: a comparison of visits in the two groups"], ans: 2, why: "It says the finding. The others say only the topic." },
      { q: "A pass rate goes from 50% to 60%. It rose by…", opts: ["10 percentage points", "10%", "60%", "20 percentage points"], ans: 0, why: "As a share of the start it is 20%, which is why the word \"points\" matters." },
      { q: "People who chose to join a course scored more. You may write…", opts: ["the course raised scores", "the course is now proved to work well", "scores rose by chance", "people on the course scored more"], ans: 3, why: "They chose for themselves, so something else about them may explain it." },
      { q: "Your finding failed in one month of six. You should…", opts: ["remove that month", "say so in the report", "report only the best month", "change \"every\" to \"always\""], ans: 1, why: "An honest report shows what does not fit." }
    ]
  });

  K.add({ tasks: {
    "PA3.7-headline": { lesson: "PA3.7", title: "A number and its comparison", tier: "warm-up", minutes: 12, concepts: ["da-headline"], requires: ["py-fstring", "py-if"],
      statement: ["Read two lines, before and after. Each has a total and how many of them were late.", "Print the two shares, the change in percentage points, and the change as a share of the start, each to one decimal place, as in the examples. Use `fewer` or `more`. If the two shares are equal, print `no change` in place of the last two lines.", "If nothing was late before, there is no share of the start: leave that line out."],
      starter: "total1, late1 = map(int, input().split())\ntotal2, late2 = map(int, input().split())\n",
      examples: [{ stdin: "600 84\n600 48", out: "14.0% to 8.0%\n6.0 points fewer\n42.9% fewer" }, { stdin: "50 0\n40 2", out: "0.0% to 5.0%\n5.0 points more" }],
      hidden: [{ stdin: "200 10\n150 12", out: "5.0% to 8.0%\n3.0 points more\n60.0% more" }, { stdin: "40 10\n80 20", out: "25.0% to 25.0%\nno change" }, { stdin: "30 0\n90 0", out: "0.0% to 0.0%\nno change" }],
      hints: ["p1 = late1 / total1, and the same for p2.", "Points are 100 * abs(p2 - p1). The word depends on which is larger.", "The share of the start is abs(p2 - p1) / p1, printed with :.1%, and only when p1 is above 0."],
      answer: P`
total1, late1 = map(int, input().split())
total2, late2 = map(int, input().split())
p1, p2 = late1 / total1, late2 / total2
print(f"{p1:.1%} to {p2:.1%}")
if p1 == p2:
    print("no change")
else:
    word = "more" if p2 > p1 else "fewer"
    print(f"{100 * abs(p2 - p1):.1f} points {word}")
    if p1 > 0:
        print(f"{abs(p2 - p1) / p1:.1%} {word}")` },
    "PA3.7-draft": { lesson: "PA3.7", title: "Does the draft hold?", tier: "core", minutes: 20, concepts: ["da-checkclaim"], requires: ["pd-readcsv", "pd-groupby"],
      statement: ["`visits.csv` has the columns `month`, `group` (`none` or `reminder`), `booked` and `missed`, with one row for each month and group.", "Each line of input is a claim from a draft. Print the claim, then `: true` or `: false`.",
        { ul: [ "`lower`: over the whole period, the reminder group missed a smaller share than the other group.", "`halved`: that share is half of the other group's, or less.", "`every`: the reminder group's share was smaller in every month.", "`most`: it was smaller in more than half of the months." ] }],
      fs: V,
      starter: "import sys\n\nimport pandas as pd\n\ndf = pd.read_csv(\"visits.csv\")\nfor line in sys.stdin:\n    claim = line.strip()\n    print(f\"{claim}: true\")\n",
      examples: [{ stdin: "lower\nhalved\nevery\nmost", out: "lower: true\nhalved: false\nevery: false\nmost: true" }],
      hidden: [{ stdin: "halved\nmost\nevery\nlower", fs: { "visits.csv": "month,group,booked,missed\nJan,none,10,4\nJan,reminder,100,41\nFeb,none,100,60\nFeb,reminder,10,7\n" }, out: "halved: false\nmost: false\nevery: false\nlower: true" }, { stdin: "every\nhalved\nlower", fs: { "visits.csv": "month,group,booked,missed\nMay,reminder,50,5\nMay,none,40,8\nJun,none,60,12\nJun,reminder,50,5\n" }, out: "every: true\nhalved: true\nlower: true" }],
      hints: ["For the whole period, add up booked and missed for each group first, then divide.", "For the months, make a share column, then df.pivot(index=\"month\", columns=\"group\", values=\"share\").", "smaller = month[\"reminder\"] < month[\"none\"]; then smaller.all() and smaller.mean() > 0.5. For halved, compare 2 * reminder with none."],
      answer: P`
import sys

import pandas as pd

df = pd.read_csv("visits.csv")
total = df.groupby("group")[["booked", "missed"]].sum()
share = total["missed"] / total["booked"]
df["share"] = df["missed"] / df["booked"]
month = df.pivot(index="month", columns="group", values="share")
smaller = month["reminder"] < month["none"]

checks = {
    "lower": share["reminder"] < share["none"],
    "halved": 2 * share["reminder"] <= share["none"],
    "every": smaller.all(),
    "most": smaller.mean() > 0.5,
}
for line in sys.stdin:
    claim = line.strip()
    print(f"{claim}: {'true' if checks[claim] else 'false'}")` },
    "PA3.7-sure": { lesson: "PA3.7", title: "Say how sure", tier: "core", minutes: 22, concepts: ["da-plainly", "da-headline"], requires: ["py-def", "py-fstring"],
      statement: ["Read two lines, one for each group: its name (one word), how many people were in it, and how many finished a course. Chance decided the groups.", "Find the gap: the first group's share minus the second's. Its 95% interval is gap ± 1.96 × √(p₁(1 − p₁)/n₁ + p₂(1 − p₂)/n₂).", "Print three lines. The first is the finding: `More finished with <first name>: 45% against 30%.` if the whole interval is above 0, `Fewer finished with <first name>: 30% against 45%.` if it is all below 0, and `No clear difference between <first name> and <second name>.` if not.", "The second is the interval in points with a sign, to one decimal place. The third is the number of people in total."],
      starter: "from math import sqrt\n\nname1, n1, done1 = input().split()\nname2, n2, done2 = input().split()\n",
      examples: [{ stdin: "video 200 90\nbook 200 60", out: "More finished with video: 45% against 30%.\nLikely gap: +5.6 to +24.4 points.\nBased on 400 people." }],
      hidden: [{ stdin: "video 40 18\nbook 40 12", out: "No clear difference between video and book.\nLikely gap: -6.0 to +36.0 points.\nBased on 80 people." }, { stdin: "alone 300 120\npairs 250 150", out: "Fewer finished with alone: 40% against 60%.\nLikely gap: -28.2 to -11.8 points.\nBased on 550 people." }],
      hints: ["Turn the counts into whole numbers, then p = done / n for each.", "Test low > 0 first, then high < 0. What is left is no clear difference.", "f\"{100 * low:+.1f}\" always prints the sign, and :.0% gives a whole percentage."],
      answer: P`
from math import sqrt

name1, n1, done1 = input().split()
name2, n2, done2 = input().split()
n1, n2 = int(n1), int(n2)
p1, p2 = int(done1) / n1, int(done2) / n2
gap = p1 - p2
se = sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
low, high = gap - 1.96 * se, gap + 1.96 * se
if low > 0:
    print(f"More finished with {name1}: {p1:.0%} against {p2:.0%}.")
elif high < 0:
    print(f"Fewer finished with {name1}: {p1:.0%} against {p2:.0%}.")
else:
    print(f"No clear difference between {name1} and {name2}.")
print(f"Likely gap: {100 * low:+.1f} to {100 * high:+.1f} points.")
print(f"Based on {n1 + n2} people.")` }
  } });

  K.add({ cards: {
    "pa37-headline": { lesson: "PA3.7", kind: "write", concepts: ["da-headline"], vary: function (r) {
      var a = pick(r, [20, 40, 60, 80]), b = a + pick(r, [-0.5, -0.25, 0.25, 0.5]) * a, up;
      if (b > 100) b = a / 2;   /* a share cannot pass 100% */
      up = b > a;
      var head = "before, after = " + a / 100 + ", " + b / 100 + "\n";
      return { prompt: "Two shares. Print the change in percentage points, then the change as a share of the start, as whole numbers with `more` or `fewer`, such as `4 points fewer` and `10% fewer`.", starter: head,
        cases: [{ stdin: "", out: Math.abs(b - a) + " points " + (up ? "more" : "fewer") + "\n" + Math.round(100 * Math.abs(b - a) / a) + "% " + (up ? "more" : "fewer") }],
        answer: head + "word = \"more\" if after > before else \"fewer\"\ngap = abs(after - before)\nprint(f\"{100 * gap:.0f} points {word}\")\nprint(f\"{gap / before:.0%} {word}\")" }; } },
    "pa37-plainly": { lesson: "PA3.7", kind: "write", concepts: ["da-plainly"], vary: function (r) {
      var gap = pick(r, [-9, -6, -3, 3, 6, 9]), half = pick(r, [2, 4, 5, 7]), lo = gap - half, hi = gap + half;
      var head = "gap, margin = " + gap + ", " + half + "\n";
      return { prompt: "`gap` is new minus old, in points, and `margin` is 1.96 standard errors. Print `higher`, `lower` or `no clear difference`, then the two ends of the interval with their signs, such as `+1 to +5`.", starter: head,
        cases: [{ stdin: "", out: (lo > 0 ? "higher" : hi < 0 ? "lower" : "no clear difference") + "\n" + (lo >= 0 ? "+" : "") + lo + " to " + (hi >= 0 ? "+" : "") + hi }],
        answer: head + "low, high = gap - margin, gap + margin\nprint(\"higher\" if low > 0 else \"lower\" if high < 0 else \"no clear difference\")\nprint(f\"{low:+} to {high:+}\")" }; } },
    "pa37-checkclaim": { lesson: "PA3.7", kind: "write", concepts: ["da-checkclaim"], vary: function (r) {
      var old = some(r, 5, 10, 30), every = r(2), now = old.map(function (x) { return x + 1 + r(5); });
      if (!every) { now[r(5)] -= 9; if (r(2)) { now[0] = old[0] - 2; now[1] = old[1] - 1; now[2] = old[2] - 3; } }
      var k = now.filter(function (x, i) { return x > old[i]; }).length;
      var head = "import pandas as pd\n\nold = pd.Series([" + old.join(", ") + "])\nnew = pd.Series([" + now.join(", ") + "])\n";
      return { prompt: "A draft says \"sales rose in every shop\". Each row is one shop. Print `True` or `False` for that claim, then the number of shops where sales rose.", starter: head,
        cases: [{ stdin: "", out: (k === 5 ? "True" : "False") + "\n" + k }],
        answer: head + "print((new > old).all())\nprint((new > old).sum())" }; } }
  } });

  /* ================================================================
     Capstone CPA · A dashboard of your study data (docs/python-plan.md,
     invariant 104): analysis functions over three messy files, judged in
     the app; the Streamlit page over them is for the learner's own
     computer. Two made-up terms, and a tiny third to check by hand. The
     figures were chosen so that no printed value sits on a rounding edge.
     ================================================================ */
  var TERM = {
    "autumn_sessions.csv": P`
date,start,subject,minutes
2025-09-08,18:45,physics,55
2025-09-08,19:45,computing,45
2025-09-09,18:00,physics,40
2025-09-10,17:45,Physics ,70
2025-09-11,19:15,maths,45
2025-09-12,18:45,physics,20
2025-09-15,17:15,CS,25
2025-09-16,20:30,computing,30
2025-09-17,16:45,physics,70 min
2025-09-17,20:45,maths,40
2025-09-18,17:00,maths,70
2025-09-18,17:00,MATHS,70
2025-09-20,16:00,maths,65
2025-09-22,16:15,computing,55
2025-09-22,18:30,physics,60
22/09/2025,20:00,maths,30
2025-09-24,17:15,maths,65
2025-09-26,16:30,physics,50
2025-09-29,20:00,physics,65
2025-09-30,17:15,computing,30
2025-09-30,20:30,maths,65
2025-10-01,17:30,Physics,100
2025-10-04,20:45,computing,25
2025-10-06,18:00,physics,55
2025-10-06,20:30,maths,55
2025-10-07,16:30,maths,30
2025-10-08,16:00,maths,
2025-10-09,16:45,maths,25
2025-10-09,17:00,physics,65
2025-10-10,17:30,maths,65
2025-10-11,18:00,CS,20
2025-10-11,18:00,CS,20 min
2025-10-13,16:30,computing,60
2025-10-13,19:30,physics,50
2025-10-14,20:45,physics,50
2025-10-15,16:45,maths,45 min
2025-10-15,17:00,physics,65
2025-10-17,16:00,physics,20
2025-10-20,18:15,physics,65
2025-10-22,19:45,maths,95
2025-10-23,19:30,computing,55
2025-10-23,19:45,maths,90
2025-10-24,17:45,computing,0
2025-11-03,18:00,physics,75
2025-11-03,19:45,maths,60
2025-11-04,18:15,computing,55
2025-11-04,19:30,maths,65
2025-11-05,16:45,maths,70
2025-11-05,20:45,computing,50
2025-11-06,19:15,Computing ,50
2025-11-07,18:45,computing,60
2025-11-07,20:30,maths,40
2025-11-08,17:30,maths,45
2025-11-08,18:45,computing,50
10/11/2025,20:30,physics,30
2025-11-11,20:00,computing,30
2025-11-11,20:15,physics,55
2025-11-12,17:45,maths,70
2025-11-12,18:30,physics,80
2025-11-12,20:30,computing,70
2025-11-13,17:15,physics,900
2025-11-13,18:15,maths,55
2025-11-14,19:00,computing,60 min
2025-11-18,19:45,physics,35
2025-11-18,20:15,computing,15
2025-11-20,17:45,maths,70
2025-11-21,17:15,physics,65
2025-11-22,17:45,physics,75
2025-11-22,18:00,computing,
2025-11-24,16:30,physics,95
2025-11-24,17:45,maths,55
2025-11-25,18:00,physics,65
2025-11-25,20:00,computing,50
2025-11-26,17:15,Physics ,45
2025-11-26,19:15,computing,50
2025-11-27,16:45,maths,50
2025-11-27,18:15,computing,65
27/11/2025,16:45,maths,50
2025-11-27,18:30,physics,60
2025-11-28,19:30,computing,20
2025-11-29,17:45,physics,80
2025-11-29,19:00,computing,40` + "\n",
    "autumn_marks.csv": P`
date,subject,score,out_of
2025-09-19,maths,13,20
2025-09-18,computing,30,40
2025-09-19,physics,15,25
2025-09-26,maths,17,20
2025-09-25,computing,,40
2025-09-26,physics,9,25
2025-10-03,maths,12,20
2025-10-02, Computing,30,40
2025-10-03,physics,13,25
2025-10-10,maths,19,20
2025-10-09,computing,31,40
2025-10-10,physics,44,25
2025-10-17,maths,15,20
2025-10-16,computing,30,40
2025-10-17,physics,12,25
2025-10-24,maths,18,20
2025-10-23,computing,28,40
2025-10-24,physics,9,25
2025-11-07,maths,18,20
2025-11-06,computing,absent,40
2025-11-07,physics,9,25
2025-11-14,maths,15,20
2025-11-13,computing,37,40
2025-11-14,physics,12,25
2025-11-21,maths,9,20
2025-11-20,computing,33,40
2025-11-21,physics,10,25
2025-11-28,maths,14,20
2025-11-27,computing,37,40
2025-11-28,physics,19,25` + "\n",
    "autumn_recall.csv": P`
date,subject,forecast,recalled
2025-09-08,maths,0.60,no
2025-09-09,maths,0.72,yes
2025-09-09,physics,0.56,yes
2025-09-10,physics,0.66,yes
2025-09-10,maths,0.67,yes
2025-09-10,computing,0.63,Yes
2025-09-11,maths,0.86,no
2025-09-11,physics,0.92,yes
2025-09-12,computing,0.68,no
2025-09-12,maths,0.86,no
2025-09-12,maths,0.74,yes
2025-09-12,physics,0.86,yes
2025-09-12,physics,76,no
2025-09-13,maths,0.94,yes
2025-09-13,maths,0.72,yes
2025-09-13,computing,0.96,yes
2025-09-15,maths,0.92,yes
2025-09-15,maths,0.63,no
2025-09-16,maths,0.69,yes
2025-09-17,physics,0.59,no
2025-09-17,computing,0.66,yes
2025-09-17,physics,0.69,no
2025-09-18,computing,0.88,yes
2025-09-18,computing,0.94,yes
2025-09-18,physics,0.89,yes
2025-09-18,maths,0.76,no
2025-09-19,maths,0.91,no
2025-09-19,computing,0.65,yes
2025-09-19,physics,0.91,no
2025-09-20,physics,0.83,yes
2025-09-20,maths,0.98,yes
2025-09-20,physics,0.87,yes
2025-09-22,maths,0.62,yes
2025-09-22,maths,0.71,
2025-09-22,computing,0.87,no
2025-09-23,physics,0.97,yes
2025-09-23,computing,0.80,yes
2025-09-23,physics,0.92,yes
2025-09-23,computing,0.58,no
2025-09-23,physics,0.85,no
2025-09-23,maths,0.98,no
2025-09-23,physics,0.90,no
2025-09-24,computing,0.79,yes
2025-09-24,computing,0.65,yes
2025-09-25,maths,0.95,yes
2025-09-25,maths,0.76,yes
2025-09-27,computing,0.65,yes
2025-09-27,maths,0.88,no
2025-09-29,computing,0.85,yes
2025-09-29,maths,0.69,no
2025-09-29,computing,0.67,no
2025-09-29,computing,0.92,yes
2025-09-30,physics,0.78,yes
2025-09-30,physics,0.76,no
2025-09-30,physics,0.70,no
2025-10-01,maths,0.94,yes
2025-10-02,maths,0.98,yes
2025-10-02,computing,0.78,no
2025-10-02,physics,0.60,yes
2025-10-03,physics,0.96,yes
2025-10-04,computing,0.94,Yes
2025-10-04,computing,0.86,yes
2025-10-04,physics,0.59,yes
2025-10-04,computing,0.97,yes
2025-10-06,maths,0.88,no
2025-10-06,physics,0.75,yes
2025-10-07,maths,0.62,yes
2025-10-08,computing,0.65,yes
2025-10-08,physics,0.56,yes
2025-10-09,physics,0.69,yes
2025-10-09,physics,0.96,yes
2025-10-09,maths,0.68,yes
2025-10-09,maths,0.63,yes
2025-10-10,physics,0.95,no
2025-10-10,computing,0.61,no
2025-10-10,physics,0.81,yes
2025-10-10,computing,0.88,yes
2025-10-10,maths,0.74,yes
2025-10-10,computing,0.97,yes
2025-10-11,maths,0.99,no
2025-10-13,maths,0.58,yes
2025-10-13,maths,0.76,no
2025-10-13,physics,0.85,yes
2025-10-13,computing,0.88,yes
2025-10-14,computing,0.62,yes
2025-10-14,computing,0.87,yes
2025-10-14,maths,0.95,yes
2025-10-14,maths,0.98,yes
2025-10-15,computing,0.63,no
2025-10-15,maths,0.85,yes
2025-10-16,maths,80,yes
2025-10-16,computing,0.55,no
2025-10-17,computing,0.68,yes
2025-10-17,maths,0.63,no
2025-10-18,computing,0.58,no
2025-10-18,physics,0.86,yes
2025-10-20,maths,0.71,no
2025-10-20,computing,0.67,no
2025-10-21,physics,0.60,no
2025-10-21,maths,0.57,no
2025-10-21,physics,0.62,yes
2025-10-21,computing,0.72,
2025-10-22,maths,0.89,no
2025-10-22,computing,0.93,yes
2025-10-23,physics,0.70,yes
2025-10-23,maths,0.76,yes
2025-10-23,computing,0.92,yes
2025-10-24,maths,0.67,no
2025-10-24,maths,0.87,yes
2025-10-25,computing,0.86,yes
2025-10-25,computing,0.65,yes
2025-10-25,physics,0.68,no
2025-11-03,maths,0.68,no
2025-11-03,maths,0.79,no
2025-11-03,maths,0.83,yes
2025-11-04,physics,0.65,yes
2025-11-04,computing,0.60,no
2025-11-04,maths,0.91,yes
2025-11-05,computing,0.82,yes
2025-11-06,computing,0.77,no
2025-11-06,computing,0.85,no
2025-11-06,computing,0.80,yes
2025-11-06,maths,0.57,yes
2025-11-07,maths,0.82,yes
2025-11-07,computing,0.66,no
2025-11-07,computing,0.72,yes
2025-11-08,maths,0.95,yes
2025-11-08,maths,0.65,yes
2025-11-10,computing,0.89,yes
2025-11-10,physics,0.79,no
2025-11-12,maths,0.58,yes
2025-11-12,physics,0.65,yes
2025-11-12,computing,0.91,yes
2025-11-12,physics,0.61,yes
2025-11-13,maths,0.58,yes
2025-11-13,computing,0.80,yes
2025-11-13,physics,0.99,yes
2025-11-13,maths,0.80,yes
2025-11-13,physics,0.79,yes
2025-11-13,physics,0.59,no
2025-11-13,physics,64,no
2025-11-14,maths,0.58,no
2025-11-14,maths,0.94,yes
2025-11-14,computing,0.81,yes
2025-11-17,maths,0.75,yes
2025-11-17,maths,0.65,no
2025-11-17,computing,0.62,yes
2025-11-17,physics,0.90,yes
2025-11-18,physics,0.97,yes
2025-11-18,physics,0.82,yes
2025-11-18,computing,0.59,no
2025-11-18,maths,0.78,no
2025-11-19,maths,0.81,no
2025-11-19,maths,0.80,yes
2025-11-20,physics,0.69,yes
2025-11-20,computing,0.59,yes
2025-11-20,physics,0.59,no
2025-11-20,physics,0.68,yes
2025-11-22,maths,0.82,yes
2025-11-22,maths,0.78,no
2025-11-24,computing,0.87,yes
2025-11-24,maths,0.83,yes
2025-11-24,maths,0.67,no
2025-11-24,computing,0.90,yes
2025-11-25,computing,0.72,no
2025-11-25,physics,0.66,no
2025-11-26,maths,0.93,yes
2025-11-26,maths,0.98,yes
2025-11-27,computing,0.65,no
2025-11-28,computing,0.84,yes
2025-11-29,physics,0.88,yes
2025-11-29,physics,0.62,no
2025-11-29,maths,0.57,yes
2025-11-29,computing,0.98,yes
2025-11-29,physics,0.55,yes
2025-11-29,physics,0.95,yes` + "\n",
    "spring_sessions.csv": P`
date,start,subject,minutes
2026-01-12,17:00,maths,65
2026-01-12,18:15,history,40
2026-01-13,19:30,Maths,65
2026-01-13,20:30,french,35
2026-01-13,20:30,french,35 min
2026-01-13,20:45,history,15
2026-01-14,20:15,history,30 min
2026-01-15,18:45,maths,40
15/01/2026,20:15,french,40
2026-01-16,16:30,history,15
2026-01-17,20:45,French ,55
2026-01-17,21:00,history,45
2026-01-19,17:30,french,30
2026-01-19,20:15,history,
2026-01-21,17:00,history,55
2026-01-21,20:15,french,25
2026-01-22,19:15,history,20
2026-01-22,19:30,maths,45
2026-01-23,17:00,history,720
2026-01-23,17:15,french,35
2026-01-24,16:15,history,65
2026-01-26,19:30,maths,50
2026-01-27,17:45,maths,70 min
2026-01-28,16:15,maths,55
2026-01-28,19:15,history,30
2026-01-28,19:15,HISTORY,30
2026-01-29,19:15,french,20
2026-01-30,17:30,maths,40
2026-01-31,17:30,french,30
2026-02-02,20:45,history,55
2026-02-03,17:45,history,40
2026-02-03,19:15,french,30
2026-02-05,17:30,maths,15
2026-02-05,19:00,history,55
2026-02-05,20:45,french,35
2026-02-06,16:30,french,40
2026-02-07,16:45,maths,75
2026-02-09,19:15,french,45
2026-02-10,20:45,french,45
2026-02-12,16:00,maths,35
2026-02-12,16:45,history,55
2026-02-12,17:15,french,35
2026-02-13,17:45,history,65
2026-02-13,19:30,french,35
2026-02-14,20:45,maths,70
2026-02-23,16:30,maths,55
2026-02-23,16:45,history,40
2026-02-26,17:45,maths,45
2026-02-27,19:45,history,60
2026-02-28,16:00,french,55
2026-03-03,18:00,french,25
2026-03-03,18:45,maths,35
2026-03-06,17:15,maths,50
2026-03-07,16:15,history,15
2026-03-07,18:30,maths,60
2026-03-07,19:00,french,55` + "\n",
    "spring_marks.csv": P`
date,subject,score,out_of
2026-01-22,history,30,40
2026-01-23,maths,18,25
2026-01-30,french,13,20
2026-01-29,history,absent,40
2026-01-30,maths,15,25
2026-02-05, History,25,40
2026-02-06,maths,14,25
2026-02-12,history,29,40
2026-02-13,maths,31,25
2026-02-27,french,11,20
2026-02-26,history,32,40
2026-02-27,maths,13,25
2026-03-05,history,26,40
2026-03-06,maths,16,25` + "\n",
    "spring_recall.csv": P`
date,subject,forecast,recalled
2026-01-12,french,0.78,no
2026-01-13,french,0.75,no
2026-01-13,maths,0.88,yes
2026-01-13,french,0.96,yes
2026-01-14,maths,0.95,yes
2026-01-14,maths,0.83,yes
2026-01-14,maths,0.71,yes
2026-01-14,maths,0.97,yes
2026-01-16,history,0.96,yes
2026-01-16,history,0.80,Yes
2026-01-16,french,75,no
2026-01-20,french,0.94,yes
2026-01-20,french,0.95,yes
2026-01-20,maths,0.96,yes
2026-01-21,french,0.98,yes
2026-01-22,maths,0.72,yes
2026-01-23,history,0.86,yes
2026-01-24,maths,0.86,yes
2026-01-24,history,0.91,yes
2026-01-24,history,0.83,yes
2026-01-24,maths,0.78,
2026-01-24,maths,0.95,yes
2026-01-26,history,0.90,yes
2026-01-26,french,0.96,yes
2026-01-27,french,0.73,yes
2026-01-27,history,0.92,yes
2026-01-27,french,0.89,no
2026-01-27,maths,0.87,yes
2026-01-28,french,0.83,yes
2026-01-28,french,0.91,yes
2026-01-29,history,0.91,yes
2026-01-31,french,0.71,yes
2026-01-31,french,0.85,no
2026-02-02,history,0.85,yes
2026-02-02,french,0.83,yes
2026-02-02,maths,0.96,yes
2026-02-03,maths,0.89,yes
2026-02-05,french,0.75,no
2026-02-05,french,0.79,yes
2026-02-06,french,0.91,yes
2026-02-06,french,0.84,no
2026-02-07,maths,0.83,yes
2026-02-07,history,0.95,yes
2026-02-07,french,0.79,yes
2026-02-09,maths,0.73,
2026-02-09,history,0.73,yes
2026-02-10,maths,0.77,yes
2026-02-10,french,0.94,yes
2026-02-11,french,0.72,no
2026-02-12,french,0.88,yes
2026-02-12,maths,0.85,yes
2026-02-13,maths,0.78,yes
2026-02-13,french,0.85,yes
2026-02-14,french,0.77,no
2026-02-14,history,0.79,yes
2026-02-23,history,0.96,yes
2026-02-23,history,0.97,yes
2026-02-25,maths,0.87,yes
2026-02-25,maths,0.72,yes
2026-02-25,french,0.97,yes
2026-02-26,history,0.80,yes
2026-02-26,history,0.78,
2026-02-27,french,0.81,yes
2026-02-27,french,0.97,yes
2026-02-27,maths,0.93,yes
2026-02-28,history,0.79,no
2026-03-02,history,0.72,yes
2026-03-02,history,0.71,yes
2026-03-03,history,0.87,yes
2026-03-03,history,0.83,yes
2026-03-04,maths,0.94,yes
2026-03-04,history,0.95,yes
2026-03-04,maths,0.76,yes
2026-03-04,history,0.87,yes
2026-03-05,maths,0.92,yes
2026-03-06,maths,0.95,yes
2026-03-07,maths,0.89,no` + "\n",
    "trial_sessions.csv": P`
date,start,subject,minutes
2025-06-02,17:00,art,30
2025-06-03,16:30,Biology ,45 min
03/06/2025,16:30,biology,45
2025-06-04,18:00,art,
2025-06-05,17:15,ART,60
2025-06-10,17:00,biology,45
2025-06-24,19:00,biology,40
2025-06-26,17:00,art,40` + "\n",
    "trial_marks.csv": P`
date,subject,score,out_of
2025-06-06,art,15,20
2025-06-06,biology,12,20
2025-06-17,biology,11,20
2025-06-24,Biology ,13,25
2025-06-27,biology,absent,20
2025-06-27,art,21,20
2025-06-28,art,17,20` + "\n",
    "trial_recall.csv": P`
date,subject,forecast,recalled
2025-06-03,art,0.50,yes
2025-06-04,biology,0.60,yes
2025-06-05,art,0.65,Yes
2025-06-05,art,0.65,yes
2025-06-10,biology,80,yes
2025-06-11,biology,0.82,
2025-06-24,biology,0.70,yes
2025-06-25,art,0.55,yes
2025-06-26,art,0.60,yes
2025-06-27,biology,0.45,yes
2025-06-27,art,90,no` + "\n"
  };

  K.capstone("CPA", {
    minutes: 300,
    summary: "Three messy files from a term of study become a few checked findings: where the time went, how well recall was forecast, and what went with better marks.",
    fs: TERM,
    quiz: [
      { q: "`df.drop_duplicates()` is run before the text is tidied. `Maths` and `maths ` in two copies of one row…", opts: ["count as one row", "stop the program", "stay as two rows", "both disappear"], ans: 2, lesson: "PA1.5", why: "They are different text. Tidy first, then look for repeats." },
      { q: "You use `groupby` on the Monday of each session, and nothing was studied in half term. That week…", opts: ["is missing until you add it", "shows as a total of 0", "shows as NaN, for no value", "is joined to the week before it"], ans: 0, lesson: "PA1.8", why: "groupby only knows the weeks it meets. Reindex over every week, with 0 for none." },
      { q: "Of 100 cards, 80 were recalled. A rough 95% interval for the true share is…", opts: ["79% to 81%", "60% to 100%", "76% to 84%", "72% to 88%"], ans: 3, lesson: "PA3.5", why: "1.96 × √(0.8 × 0.2 / 100) is about 0.08." },
      { q: "Within each subject, more time goes with better marks. All together, r is close to 0. Why?", opts: ["The sums must be wrong somewhere", "The subject with most time has the lowest marks", "There are too many marks for one r to be worked out", "r cannot be used twice on one set"], ans: 1, lesson: "PA3.4", why: "The subject is a confounder. Compare like with like: one subject at a time." },
      { q: "The best first line for a summary is…", opts: ["what you found, with its number", "how the three files were cleaned", "which library you used", "the limits of the data"], ans: 0, lesson: "PA3.7", why: "The finding first. The rest supports it." }
    ],
    brief: [
      "Someone kept a term of study data: their **sessions**, their **marks**, and a **forecast** for each flashcard of how likely they were to remember it. The files are messy. Turn them into findings you would be willing to act on.",
      "`main.py` reads commands, one a line, and answers each. Use pandas. All the data is **made up** for this capstone.",
      { h: "The files" },
      "There are three terms: `autumn`, `spring` and `trial`. Each has three files, such as `autumn_sessions.csv`. `trial` is small enough to check by hand, so start with it.",
      { table: { head: ["File", "Columns", "One row is"], rows: [
        ["`<term>_sessions.csv`", "`date`, `start`, `subject`, `minutes`", "one study session"],
        ["`<term>_marks.csv`", "`date`, `subject`, `score`, `out_of`", "one test"],
        ["`<term>_recall.csv`", "`date`, `subject`, `forecast`, `recalled`", "one flashcard: the forecast chance of remembering it, then `yes` or `no`"]
      ] } },
      { h: "Cleaning, in this order" },
      { ul: [
        "**Every file:** strip the spaces round every value. Put `subject` in lower case. `cs` means `computing`.",
        "**Dates** are written `2025-09-08`. A few in sessions are day first, `08/09/2025`, which is the same day.",
        "**Minutes** sometimes have a unit, such as `45 min`. Remove it.",
        "**Sessions:** remove a row when an earlier row now has all the same values (`repeated`). Then remove rows with no minutes (`no minutes`). Then remove rows with under 1 or over 300 minutes (`impossible`).",
        "**Marks:** a score that is empty or `absent` is no score: remove the row (`no score`). Then remove rows where the score is below 0 or above `out_of` (`impossible`).",
        "**Recall:** a forecast above 1 was typed as a percentage: 85 means 0.85. Remove rows with nothing in `recalled` (`no answer`). `Yes` and `yes` are the same.",
        "Do **not** remove repeats from marks or recall. Two cards on one day may have the same values."
      ] },
      { h: "Time" },
      { ul: [
        "`subjects` lists each subject's time, its share of all the time, and its number of sessions. Most time first; equal times go A to Z.",
        "A week starts on a **Monday**, and is named by that Monday's date.",
        "`weeks` lists every week from the first session's to the last session's, in order. A week with no sessions is still a week, with `0 h 00`.",
        "Print time as hours and minutes, with two figures for the minutes: 125 minutes is `2 h 05`."
      ] },
      { h: "Recall against forecast" },
      { ul: [
        "Put the cards in four bands by forecast: `under 0.70`, `0.70 to 0.79`, `0.80 to 0.89`, `0.90 and over`. A forecast of exactly 0.80 is in the third.",
        "For each band, give the number of cards, the mean forecast, the share recalled, and the **gap**: share recalled minus mean forecast, in percentage points. A band with nothing in it says `no cards`.",
        "Then the same for `all` the cards.",
        "The **verdict** is about all the cards. Let p be the share recalled, n the number of cards, and m = 1.96 × √(p(1 − p) / n).",
        "If p + m is below the mean forecast: `forgetting more than forecast`. If p − m is above it: `remembering more than forecast`. If neither: `in line with the forecast`."
      ] },
      { h: "Marks and time" },
      { ul: [
        "A mark's percentage is 100 × score / out_of.",
        "Its **time before** is the minutes spent on that subject in the **7 days before** the test: from 7 days earlier up to the day before. The day of the test does not count. It may be 0.",
        "For each subject, A to Z, give the number of marks, the mean percentage, and r: the correlation (PA3.4) between time before and percentage.",
        "With fewer than 3 marks, or when all the times or all the percentages are the same, there is no r. Print `too few to say`.",
        "Then a line called `together`, with every mark in one group.",
        "The next line counts the subjects with r above 0, out of the subjects that have an r. Do not count `together`. If no subject has an r, the line is `Too few marks to compare with time.`",
        "The last line is always the same. These numbers show an **association**. Nobody chose the study time at random, so they cannot show a cause."
      ] },
      { h: "The summary" },
      { ul: [
        "`most on` is the first subject in `subjects`. The busiest week is the one with the most minutes; if two are equal, the earlier.",
        "`Marks` gives the mean of every mark's percentage, then the words of the count line from `marks` with a small first letter and no full stop.",
        "`Left out` counts the rows removed from all three files, out of all the rows read.",
        "The `Limits` line is always the same."
      ] },
      { h: "The commands" },
      { table: { head: ["Command", "Answer"], rows: [
        ["`load <term>`", "cleans the three files and counts what was removed, as in milestone 1"],
        ["`subjects`", "time by subject"],
        ["`weeks`", "time by week, then the total"],
        ["`recall`", "recall against forecast, then the verdict"],
        ["`marks`", "marks and the time before them"],
        ["`summary`", "the findings"],
        ["`help`", "`Commands: load <term>, subjects, weeks, recall, marks, summary, help, quit`"],
        ["`quit`", "`Goodbye.` and the program ends"]
      ] } },
      { ul: [ "A command may be in capitals. A blank line is ignored. When the input runs out, the program ends quietly.", "Spaces at the end of a line do not matter. All the others do: match the layout below." ] },
      { h: "The layout" },
      { table: { head: ["Line", "How it is spaced"], rows: [
        ["`subjects`", "name left-aligned in 10, time right-aligned in 9, share in 5, sessions in 4, then ` sessions`"],
        ["`weeks`", "the date, then the time right-aligned in 9"],
        ["`recall`", "band left-aligned in 14, cards right-aligned in 3, then ` cards, forecast `…; or the band, then `no cards`"],
        ["`marks`", "name left-aligned in 10, marks right-aligned in 3, then ` marks, mean `…"]
      ] } },
      { ul: [
        "Shares and percentages print as whole numbers. The gap is a whole number with its sign, and r has its sign and two decimal places.",
        "Round **only when you print**. So a gap may differ by 1 from the two rounded numbers beside it.",
        "Always write `cards`, `marks`, `sessions`, `weeks` and `subjects`, even after a 1."
      ] },
      { h: "When something is missing" },
      { table: { head: ["What happened", "What to print"], rows: [
        ["no files for that term", "`No files for winter.` (what was loaded before stays)"],
        ["`load` alone", "`Load which term?`"],
        ["a command that needs data, before a load", "`Load a term first.`"],
        ["anything else, loaded or not", "`Unknown command: dance. Type help.`"]
      ] } },
      call("tip", "Keep the numbers apart from the words", [
        "Write functions that return tables and numbers, and other functions that turn them into lines.",
        "`summary` then uses the same numbers as `weeks` and `recall`, and a page can use them too."
      ]),
      { h: "Going further: a page, on your own computer" },
      { ul: [
        "This part is optional, and no test checks it. Streamlit does not run in the app (PA3.6).",
        "Copy `main.py` and the CSV files into a folder on your computer, and save this beside them as `page.py`.",
        "It uses the reference answer's names: `load`, `by_week`, `by_band`, `hours` and `show_summary`. Change them to yours.",
        "Start it with `streamlit run page.py --server.address localhost`."
      ] },
      py("page.py, over the same functions", P`
import streamlit as st

import main as study


@st.cache_data
def load(term):
    return study.load(term)


st.title("My term")
term = st.sidebar.selectbox("Term", ["autumn", "spring", "trial"])
data = load(term)
heading, *findings = study.show_summary(data)

for line in findings:
    st.write("- " + line)

weeks = study.by_week(data["sessions"])
left, right = st.columns(2)
left.metric("Total time", study.hours(weeks.sum()))
right.metric("Weeks with none", int((weeks == 0).sum()))

st.subheader("Minutes each week")
st.bar_chart(weeks.rename_axis("week").reset_index(), x="week", y="minutes")
st.subheader("Recall against forecast")
st.dataframe(study.by_band(data["recall"]).round(2))`),
      text("what Streamlit's AppTest read from it: the two numbers, and the recall finding, for autumn and then trial", P`
autumn | errors: 0
['67 h 15', '1'] - Recall: 66% against a forecast of 77%, forgetting more than forecast
trial | errors: 0
['4 h 20', '1'] - Recall: 90% against a forecast of 64%, remembering more than forecast`),
      { ul: [ "Your own data would go in the same three files. Keep it on your computer: a study log says a lot about a person." ] }
    ],
    starter: P`
"""A term of study data. The files for autumn, spring and trial are beside this one."""
import sys

import pandas as pd


def main():
    data = None
    for line in sys.stdin:
        words = line.split()
        if not words:
            continue
        match [words[0].lower(), *words[1:]]:
            case ["quit", *_]:
                print("Goodbye.")
                break
            # milestone 1: load, help and anything else


if __name__ == "__main__":
    main()`,
    milestones: [
      { id: "m1", title: "Load and clean", about: "The command loop, load with its counts, help, quit, and the messages for a missing term and an unknown command.", cases: [
        { stdin: "load trial\nquit\nweeks", out: "Loaded trial\nsessions: read 8, repeated 1, no minutes 1, impossible 0, kept 6\nmarks: read 7, no score 1, impossible 1, kept 5\nrecall: read 11, no answer 1, kept 10\nGoodbye." },
        { stdin: "load autumn", out: "Loaded autumn\nsessions: read 82, repeated 3, no minutes 2, impossible 2, kept 75\nmarks: read 30, no score 2, impossible 1, kept 27\nrecall: read 176, no answer 2, kept 174" },
        { stdin: "\nLOAD spring\n\nload trial", out: "Loaded spring\nsessions: read 56, repeated 2, no minutes 1, impossible 1, kept 52\nmarks: read 14, no score 1, impossible 1, kept 12\nrecall: read 77, no answer 3, kept 74\nLoaded trial\nsessions: read 8, repeated 1, no minutes 1, impossible 0, kept 6\nmarks: read 7, no score 1, impossible 1, kept 5\nrecall: read 11, no answer 1, kept 10", hidden: true },
        { stdin: "subjects\nload\nload winter\ndance\nHelp\nload trial\nplot", out: "Load a term first.\nLoad which term?\nNo files for winter.\nUnknown command: dance. Type help.\nCommands: load <term>, subjects, weeks, recall, marks, summary, help, quit\nLoaded trial\nsessions: read 8, repeated 1, no minutes 1, impossible 0, kept 6\nmarks: read 7, no score 1, impossible 1, kept 5\nrecall: read 11, no answer 1, kept 10\nUnknown command: plot. Type help.", hidden: true }
      ] },
      { id: "m2", title: "Where the time went", about: "subjects and weeks. Remember the week with no sessions, and the order when two subjects are equal.", cases: [
        { stdin: "load trial\nsubjects\nweeks", out: "Loaded trial\nsessions: read 8, repeated 1, no minutes 1, impossible 0, kept 6\nmarks: read 7, no score 1, impossible 1, kept 5\nrecall: read 11, no answer 1, kept 10\nart          2 h 10  50%   3 sessions\nbiology      2 h 10  50%   3 sessions\n2025-06-02   2 h 15\n2025-06-09   0 h 45\n2025-06-16   0 h 00\n2025-06-23   1 h 20\nTotal 4 h 20 over 4 weeks, 1 with none" },
        { stdin: "load autumn\nsubjects\nweeks", out: "Loaded autumn\nsessions: read 82, repeated 3, no minutes 2, impossible 2, kept 75\nmarks: read 30, no score 2, impossible 1, kept 27\nrecall: read 176, no answer 2, kept 174\nphysics     27 h 40  41%  28 sessions\nmaths       22 h 45  34%  24 sessions\ncomputing   16 h 50  25%  23 sessions\n2025-09-08   4 h 35\n2025-09-15   5 h 00\n2025-09-22   4 h 20\n2025-09-29   4 h 45\n2025-10-06   5 h 15\n2025-10-13   4 h 50\n2025-10-20   5 h 05\n2025-10-27   0 h 00\n2025-11-03  10 h 20\n2025-11-10   7 h 30\n2025-11-17   4 h 20\n2025-11-24  11 h 15\nTotal 67 h 15 over 12 weeks, 1 with none" },
        { stdin: "weeks\nload spring\nload winter\nweeks\nsubjects", out: "Load a term first.\nLoaded spring\nsessions: read 56, repeated 2, no minutes 1, impossible 1, kept 52\nmarks: read 14, no score 1, impossible 1, kept 12\nrecall: read 77, no answer 3, kept 74\nNo files for winter.\n2026-01-12   7 h 25\n2026-01-19   4 h 35\n2026-01-26   4 h 55\n2026-02-02   5 h 45\n2026-02-09   6 h 25\n2026-02-16   0 h 00\n2026-02-23   4 h 15\n2026-03-02   4 h 00\nTotal 37 h 20 over 8 weeks, 1 with none\nmaths       14 h 30  39%  17 sessions\nhistory     11 h 40  31%  17 sessions\nfrench      11 h 10  30%  18 sessions", hidden: true }
      ] },
      { id: "m3", title: "Recall against forecast", about: "Four bands, all the cards, and a verdict that allows for luck.", cases: [
        { stdin: "load autumn\nrecall", out: "Loaded autumn\nsessions: read 82, repeated 3, no minutes 2, impossible 2, kept 75\nmarks: read 30, no score 2, impossible 1, kept 27\nrecall: read 176, no answer 2, kept 174\nunder 0.70     67 cards, forecast 63%, recalled 54%, gap -9\n0.70 to 0.79   26 cards, forecast 75%, recalled 50%, gap -25\n0.80 to 0.89   42 cards, forecast 85%, recalled 79%, gap -6\n0.90 and over  39 cards, forecast 95%, recalled 85%, gap -10\nall           174 cards, forecast 77%, recalled 66%, gap -11\nVerdict: forgetting more than forecast" },
        { stdin: "load trial\nrecall", out: "Loaded trial\nsessions: read 8, repeated 1, no minutes 1, impossible 0, kept 6\nmarks: read 7, no score 1, impossible 1, kept 5\nrecall: read 11, no answer 1, kept 10\nunder 0.70      7 cards, forecast 57%, recalled 100%, gap +43\n0.70 to 0.79    1 cards, forecast 70%, recalled 100%, gap +30\n0.80 to 0.89    1 cards, forecast 80%, recalled 100%, gap +20\n0.90 and over   1 cards, forecast 90%, recalled 0%, gap -90\nall            10 cards, forecast 64%, recalled 90%, gap +26\nVerdict: remembering more than forecast", hidden: true },
        { stdin: "recall\nload spring\nrecall", out: "Load a term first.\nLoaded spring\nsessions: read 56, repeated 2, no minutes 1, impossible 1, kept 52\nmarks: read 14, no score 1, impossible 1, kept 12\nrecall: read 77, no answer 3, kept 74\nunder 0.70    no cards\n0.70 to 0.79   21 cards, forecast 75%, recalled 67%, gap -8\n0.80 to 0.89   25 cards, forecast 85%, recalled 84%, gap -1\n0.90 and over  28 cards, forecast 94%, recalled 100%, gap +6\nall            74 cards, forecast 86%, recalled 85%, gap -1\nVerdict: in line with the forecast", hidden: true }
      ] },
      { id: "m4", title: "What went with better marks", about: "The time before each test, one correlation a subject, and an association stated as one.", cases: [
        { stdin: "load trial\nmarks", out: "Loaded trial\nsessions: read 8, repeated 1, no minutes 1, impossible 0, kept 6\nmarks: read 7, no score 1, impossible 1, kept 5\nrecall: read 11, no answer 1, kept 10\nart         2 marks, mean 80%, too few to say\nbiology     3 marks, mean 56%, r +0.79\ntogether    5 marks, mean 65%, r +0.52\nMore time went with better marks in 1 of 1 subjects.\nThis is an association. It does not show that the time caused the marks." },
        { stdin: "load autumn\nmarks", out: "Loaded autumn\nsessions: read 82, repeated 3, no minutes 2, impossible 2, kept 75\nmarks: read 30, no score 2, impossible 1, kept 27\nrecall: read 176, no answer 2, kept 174\ncomputing   8 marks, mean 80%, r +0.80\nmaths      10 marks, mean 75%, r +0.66\nphysics     9 marks, mean 48%, r +0.85\ntogether   27 marks, mean 67%, r +0.27\nMore time went with better marks in 3 of 3 subjects.\nThis is an association. It does not show that the time caused the marks.", hidden: true },
        { stdin: "load spring\nmarks\nload autumn\nmarks", out: "Loaded spring\nsessions: read 56, repeated 2, no minutes 1, impossible 1, kept 52\nmarks: read 14, no score 1, impossible 1, kept 12\nrecall: read 77, no answer 3, kept 74\nfrench      2 marks, mean 60%, too few to say\nhistory     5 marks, mean 71%, r -0.30\nmaths       5 marks, mean 61%, r -0.38\ntogether   12 marks, mean 65%, r -0.09\nMore time went with better marks in 0 of 2 subjects.\nThis is an association. It does not show that the time caused the marks.\nLoaded autumn\nsessions: read 82, repeated 3, no minutes 2, impossible 2, kept 75\nmarks: read 30, no score 2, impossible 1, kept 27\nrecall: read 176, no answer 2, kept 174\ncomputing   8 marks, mean 80%, r +0.80\nmaths      10 marks, mean 75%, r +0.66\nphysics     9 marks, mean 48%, r +0.85\ntogether   27 marks, mean 67%, r +0.27\nMore time went with better marks in 3 of 3 subjects.\nThis is an association. It does not show that the time caused the marks.", hidden: true }
      ] },
      { id: "m5", title: "The findings", about: "A summary that someone could read in half a minute, built from the numbers above.", cases: [
        { stdin: "load autumn\nsummary", out: "Loaded autumn\nsessions: read 82, repeated 3, no minutes 2, impossible 2, kept 75\nmarks: read 30, no score 2, impossible 1, kept 27\nrecall: read 176, no answer 2, kept 174\nFINDINGS: autumn\nTime: 67 h 15 over 12 weeks, most on physics (41%)\nBusiest week: 2025-11-24, 11 h 15\nRecall: 66% against a forecast of 77%, forgetting more than forecast\nMarks: mean 67%, more time went with better marks in 3 of 3 subjects\nLimits: one person, one term; a link is not a cause\nLeft out: 12 of 288 rows" },
        { stdin: "summary\nload spring\nsummary", out: "Load a term first.\nLoaded spring\nsessions: read 56, repeated 2, no minutes 1, impossible 1, kept 52\nmarks: read 14, no score 1, impossible 1, kept 12\nrecall: read 77, no answer 3, kept 74\nFINDINGS: spring\nTime: 37 h 20 over 8 weeks, most on maths (39%)\nBusiest week: 2026-01-12, 7 h 25\nRecall: 85% against a forecast of 86%, in line with the forecast\nMarks: mean 65%, more time went with better marks in 0 of 2 subjects\nLimits: one person, one term; a link is not a cause\nLeft out: 9 of 147 rows", hidden: true },
        { stdin: "load trial\nsummary\nload autumn\nsubjects\nload trial\nsummary\nquit", out: "Loaded trial\nsessions: read 8, repeated 1, no minutes 1, impossible 0, kept 6\nmarks: read 7, no score 1, impossible 1, kept 5\nrecall: read 11, no answer 1, kept 10\nFINDINGS: trial\nTime: 4 h 20 over 4 weeks, most on art (50%)\nBusiest week: 2025-06-02, 2 h 15\nRecall: 90% against a forecast of 64%, remembering more than forecast\nMarks: mean 65%, more time went with better marks in 1 of 1 subjects\nLimits: one person, one term; a link is not a cause\nLeft out: 5 of 26 rows\nLoaded autumn\nsessions: read 82, repeated 3, no minutes 2, impossible 2, kept 75\nmarks: read 30, no score 2, impossible 1, kept 27\nrecall: read 176, no answer 2, kept 174\nphysics     27 h 40  41%  28 sessions\nmaths       22 h 45  34%  24 sessions\ncomputing   16 h 50  25%  23 sessions\nLoaded trial\nsessions: read 8, repeated 1, no minutes 1, impossible 0, kept 6\nmarks: read 7, no score 1, impossible 1, kept 5\nrecall: read 11, no answer 1, kept 10\nFINDINGS: trial\nTime: 4 h 20 over 4 weeks, most on art (50%)\nBusiest week: 2025-06-02, 2 h 15\nRecall: 90% against a forecast of 64%, remembering more than forecast\nMarks: mean 65%, more time went with better marks in 1 of 1 subjects\nLimits: one person, one term; a link is not a cause\nLeft out: 5 of 26 rows\nGoodbye.", hidden: true }
      ] }
    ],
    rubric: [
      { id: "correct", title: "Correctness · acceptance tests", auto: true, max: 12 },
      { id: "honest", title: "Honest findings", max: 4, guide: ["Numbers with no comparison", "Each number has a comparison", "How sure, and what was left out, are said too", "And nothing is called a cause that is only a link", "And you can say what would change your mind"] },
      { id: "pandas", title: "pandas, not loops", max: 4, guide: ["Loops over rows for most of the work", "Some whole columns, with loops round them", "groupby and masks for every total", "Bands and missing weeks handled by pandas too", "Each table is made once, in a few clear lines"] },
      { id: "structure", title: "Numbers apart from words", max: 4, guide: ["One long block", "A few functions, which work out and print together", "Functions that return tables, others that print them", "The summary reuses those functions, with no repeated sums", "A page or a test could use them without a change"] }
    ],
    writeupMin: 80,
    writeupPrompts: [
      "In autumn, r is positive in every subject, but smaller for all the marks together. Explain why to someone who has never heard of r.",
      "The autumn forecasts were too hopeful. What would you change about how this person revises, and how sure are you?",
      "Which cleaning rule could have changed a finding if you had got it wrong? How would you have noticed?"
    ],
    reward: { xp: 250, gold: 60, hp: 10 },
    answer: P`
"""A term of study data: load and clean it, and say what it shows."""
import sys
from math import sqrt

import pandas as pd

HELP = "Commands: load <term>, subjects, weeks, recall, marks, summary, help, quit"
BANDS = ["under 0.70", "0.70 to 0.79", "0.80 to 0.89", "0.90 and over"]


class Problem(Exception):
    """Something to tell the person, in their words."""


# ---------- milestone 1: load and clean ----------

def read(term, name):
    """One file as text, with the spaces and the subject names put right."""
    df = pd.read_csv(f"{term}_{name}.csv", dtype="str", keep_default_na=False)
    df = df.apply(lambda column: column.str.strip())
    df["subject"] = df["subject"].str.lower().replace("cs", "computing")
    return df


def dates(text):
    """Dates written 2025-09-08 or 08/09/2025."""
    iso = pd.to_datetime(text, format="%Y-%m-%d", errors="coerce")
    return iso.fillna(pd.to_datetime(text, format="%d/%m/%Y", errors="coerce"))


def clean_sessions(df):
    df["date"] = dates(df["date"])
    df["minutes"] = pd.to_numeric(df["minutes"].str.removesuffix("min").str.strip())
    once = df.drop_duplicates()
    timed = once.dropna(subset=["minutes"])
    kept = timed[timed["minutes"].between(1, 300)].astype({"minutes": "int64"})
    return kept, {"read": len(df), "repeated": len(df) - len(once),
                  "no minutes": len(once) - len(timed),
                  "impossible": len(timed) - len(kept), "kept": len(kept)}


def clean_marks(df):
    df["date"] = dates(df["date"])
    df["score"] = pd.to_numeric(df["score"].replace("absent", ""))
    df["out_of"] = pd.to_numeric(df["out_of"])
    scored = df.dropna(subset=["score"])
    kept = scored[scored["score"].between(0, scored["out_of"])].copy()
    kept["percent"] = 100 * kept["score"] / kept["out_of"]
    return kept, {"read": len(df), "no score": len(df) - len(scored),
                  "impossible": len(scored) - len(kept), "kept": len(kept)}


def clean_recall(df):
    df["forecast"] = pd.to_numeric(df["forecast"])
    percent = df["forecast"] > 1
    df.loc[percent, "forecast"] = df["forecast"] / 100
    kept = df[df["recalled"] != ""].copy()
    kept["recalled"] = kept["recalled"].str.lower() == "yes"
    return kept, {"read": len(df), "no answer": len(df) - len(kept), "kept": len(kept)}


def load(term):
    """The three clean tables, and a count of every row left out."""
    try:
        raw = {name: read(term, name) for name in ["sessions", "marks", "recall"]}
    except FileNotFoundError:
        raise Problem(f"No files for {term}.") from None
    clean = {"sessions": clean_sessions, "marks": clean_marks, "recall": clean_recall}
    data, counts = {"term": term}, {}
    for name, df in raw.items():
        data[name], counts[name] = clean[name](df)
    data["counts"] = counts
    return data


# ---------- milestone 2: time ----------

def by_subject(sessions):
    """Minutes, share and sessions for each subject, the most time first."""
    out = sessions.groupby("subject", as_index=False).agg(
        minutes=("minutes", "sum"), sessions=("minutes", "size"))
    out["share"] = out["minutes"] / out["minutes"].sum()
    return out.sort_values(["minutes", "subject"], ascending=[False, True])


def by_week(sessions):
    """Minutes in each week, by its Monday. A week with no sessions is 0."""
    monday = sessions["date"] - pd.to_timedelta(sessions["date"].dt.weekday, unit="D")
    totals = sessions.groupby(monday)["minutes"].sum()
    every = pd.date_range(monday.min(), monday.max(), freq="7D")
    return totals.reindex(every, fill_value=0)


# ---------- milestone 3: recall against forecast ----------

def by_band(recall):
    """Cards, mean forecast and share recalled in each band of forecast."""
    band = pd.cut(recall["forecast"], [0, 0.7, 0.8, 0.9, 1.01], right=False, labels=BANDS)
    return recall.groupby(band, observed=False).agg(
        cards=("recalled", "size"), forecast=("forecast", "mean"), recalled=("recalled", "mean"))


def recall_verdict(recall):
    p, n = recall["recalled"].mean(), len(recall)
    margin = 1.96 * sqrt(p * (1 - p) / n)
    if p + margin < recall["forecast"].mean():
        return "forgetting more than forecast"
    if p - margin > recall["forecast"].mean():
        return "remembering more than forecast"
    return "in line with the forecast"


# ---------- milestone 4: marks and time ----------

def with_time(marks, sessions):
    """The marks, with the minutes on that subject in the 7 days before each."""
    def before(mark):
        days = (mark["date"] - sessions["date"]).dt.days
        near = (sessions["subject"] == mark["subject"]) & days.between(1, 7)
        return sessions.loc[near, "minutes"].sum()

    return marks.assign(before=marks.apply(before, axis=1))


def link(marks):
    """The correlation of minutes and percent, or None if there is too little."""
    if len(marks) < 3 or marks["before"].nunique() < 2 or marks["percent"].nunique() < 2:
        return None
    return marks["before"].corr(marks["percent"])


def links(marks):
    """One correlation a subject, by name."""
    return {subject: link(rows) for subject, rows in marks.groupby("subject")}


def links_line(found):
    known = [r for r in found.values() if r is not None]
    if not known:
        return "too few marks to compare with time"
    return f"more time went with better marks in {sum(r > 0 for r in known)} of {len(known)} subjects"


# ---------- the words ----------

def hours(minutes):
    return f"{minutes // 60} h {minutes % 60:02d}"


def show_load(data):
    yield f"Loaded {data['term']}"
    for name, counts in data["counts"].items():
        yield f"{name}: " + ", ".join(f"{what} {n}" for what, n in counts.items())


def show_subjects(data):
    for row in by_subject(data["sessions"]).itertuples():
        yield f"{row.subject:<10}{hours(row.minutes):>9}{row.share:>5.0%}{row.sessions:>4} sessions"


def show_weeks(data):
    weeks = by_week(data["sessions"])
    for monday, minutes in weeks.items():
        yield f"{monday:%Y-%m-%d}{hours(minutes):>9}"
    yield f"Total {hours(weeks.sum())} over {len(weeks)} weeks, {(weeks == 0).sum()} with none"


def recall_line(name, cards, forecast, recalled):
    if not cards:
        return f"{name:<14}no cards"
    return (f"{name:<14}{cards:>3} cards, forecast {forecast:.0%}, recalled {recalled:.0%}, "
            f"gap {100 * (recalled - forecast):+.0f}")


def show_recall(data):
    recall = data["recall"]
    for row in by_band(recall).itertuples():
        yield recall_line(*row)
    yield recall_line("all", len(recall), recall["forecast"].mean(), recall["recalled"].mean())
    yield "Verdict: " + recall_verdict(recall)


def show_marks(data):
    marks = with_time(data["marks"], data["sessions"])
    found = links(marks)
    for name, rows, r in [*((s, marks[marks["subject"] == s], r) for s, r in found.items()),
                          ("together", marks, link(marks))]:
        yield (f"{name:<10}{len(rows):>3} marks, mean {rows['percent'].mean():.0f}%, "
               + ("too few to say" if r is None else f"r {r:+.2f}"))
    line = links_line(found)
    yield line[0].upper() + line[1:] + "."
    yield "This is an association. It does not show that the time caused the marks."


def show_summary(data):
    sessions, recall, marks = data["sessions"], data["recall"], data["marks"]
    top, weeks = by_subject(sessions).iloc[0], by_week(sessions)
    counts = data["counts"].values()
    read, kept = sum(c["read"] for c in counts), sum(c["kept"] for c in counts)
    yield f"FINDINGS: {data['term']}"
    yield f"Time: {hours(weeks.sum())} over {len(weeks)} weeks, most on {top['subject']} ({top['share']:.0%})"
    yield f"Busiest week: {weeks.idxmax():%Y-%m-%d}, {hours(weeks.max())}"
    yield (f"Recall: {recall['recalled'].mean():.0%} against a forecast of "
           f"{recall['forecast'].mean():.0%}, {recall_verdict(recall)}")
    yield f"Marks: mean {marks['percent'].mean():.0f}%, {links_line(links(with_time(marks, sessions)))}"
    yield "Limits: one person, one term; a link is not a cause"
    yield f"Left out: {read - kept} of {read} rows"


SHOW = {"subjects": show_subjects, "weeks": show_weeks, "recall": show_recall,
        "marks": show_marks, "summary": show_summary}


def main():
    data = None
    for line in sys.stdin:
        words = line.split()
        if not words:
            continue
        command = words[0].lower()
        try:
            if command == "quit":
                print("Goodbye.")
                break
            elif command == "help":
                print(HELP)
            elif command == "load":
                if len(words) == 1:
                    raise Problem("Load which term?")
                data = load(words[1])
                print("\n".join(show_load(data)))
            elif command not in SHOW:
                raise Problem(f"Unknown command: {words[0]}. Type help.")
            elif data is None:
                raise Problem("Load a term first.")
            else:
                print("\n".join(SHOW[command](data)))
        except Problem as e:
            print(e)


if __name__ == "__main__":
    main()`
  });
})();

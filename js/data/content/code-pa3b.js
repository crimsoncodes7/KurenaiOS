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
        "A million pulls is quick because NumPy does the loop. A Python loop that long would pass the app's limit on lines run."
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
      { q: "Why put the interval on the waits when there is pity?", opts: ["Waits are whole numbers", "There are more waits than pulls", "The pulls are not independent of each other", "The mean wait is always normal"], ans: 2, why: "The formula for a share needs independent pulls. The waits restart after each rare." }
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
})();

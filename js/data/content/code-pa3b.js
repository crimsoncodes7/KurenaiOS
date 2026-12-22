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
    return { fig: { w: 640, h: 322, items: it, cap: "A sketch of the page, drawn from the values the test below read. On a real page the two charts sit one under the other, and the tick box comes last." } };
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
      call("note", "Two places", [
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
        "Open that address. `localhost` means this computer, and 8501 is Streamlit's usual port.",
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
      { q: "A cached `load(path)` runs again when…", opts: ["it is called with a new path", "any widget changes", "the page is scrolled", "five minutes have passed"], ans: 0, why: "New arguments, new answer. A time limit is only there if you give ttl=." },
      { q: "The best place for \"mean loans a week\" is…", opts: ["inside the `st.metric` call", "in the sidebar block", "in `st.session_state`", "in a function in another file"], ans: 3, why: "There it can be tested, and the page only shows it." },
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
    return { fig: { w: 660, h: 222, items: it, cap: "The same made-up data, twice. Left: every number, and the reader must find the point. Right: one claim, and the chart that supports it." } };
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

visits = 1000        # a month at this clinic
print(f"in {visits} visits: about {visits * gap:.0f} fewer missed,")
print(f"perhaps as few as {visits * low:.0f} or as many as {visits * high:.0f}")`),
      { ul: [
        "Turn the interval into something the reader can picture: visits, hours, pounds.",
        "If the interval includes 0, the finding is \"no clear difference\". Say that first, just as plainly.",
        "The formula treats each visit as independent. If a few people book often, the true range is wider. That is a limit to state."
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
      { q: "The best title for the chart is…", opts: ["Missed visits by group", "Reminders and visits, January to June", "Reminders cut missed visits from 14% to 8%", "Figure 1: a comparison of the two groups"], ans: 2, why: "It says the finding. The others say only the topic." },
      { q: "A pass rate goes from 50% to 60%. It rose by…", opts: ["10 percentage points", "10%", "60%", "20 percentage points"], ans: 0, why: "As a share of the start it is 20%, which is why the word \"points\" matters." },
      { q: "People who chose to join a course scored more. You may write…", opts: ["the course raised scores", "the course is proved to work", "scores rose by chance", "people on the course scored more"], ans: 3, why: "They chose for themselves, so something else about them may explain it." },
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
      var a = pick(r, [20, 40, 60, 80]), b = a + pick(r, [-0.5, -0.25, 0.25, 0.5]) * a, up = b > a;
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
})();

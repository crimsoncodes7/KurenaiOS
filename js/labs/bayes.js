/* Kurenai OS — labs/bayes.js (KOS.bayes)
   The Bayes box's arithmetic and its set cases (Mind F2; docs/mind-plan.md §8.1, invariant 141).
   PURE: no store and no DOM, so the lab, a lesson's figures and tools/mind_numbers_check.mjs all
   work a number out in the same place.

   An input is three whole numbers, so every chance is an exact fraction of whole numbers:
     base   how common it is, in tenths of a percent (0–1000: 10 is 1%)
     hit    how often the test is right for those who have it, in percent (0–100)
     wrong  how often it is wrong for those who don't, in percent (0–100)

   counts(x, n, twice) → { n, has, not, tp, fn, fp, tn, pos, neg }   whole people. Each branch is
          rounded once and its other half is what is left, so the parts always add up. With `twice`,
          "positive" means positive both times.
   chances(x) → { pos, neg, pp, pn, nn }   the chance of having it after a positive, a negative, two
          positives, one of each, two negatives, as { a, b } (a out of b), or null when nobody gets
          that result. Worked out before any rounding.
   ratio(x) → { a, b }: how many times likelier a positive is if you have it (b 0: only then).
   pct(f)  → "9%", "about 51%", "under 0.1%"       tenths(v) → "0.1%"                              */
(function (root) {
  "use strict";
  /* an input as a whole number from 0 to max; anything unreadable is 0 */
  function whole(v, max) { v = Math.round(+v || 0); return Math.max(0, Math.min(max, v)); }
  function norm(x) { x = x || {}; return { base: whole(x.base, 1000), hit: whole(x.hit, 100), wrong: whole(x.wrong, 100) }; }
  function counts(x, n, twice) {
    x = norm(x); n = n || 1000;
    var has = Math.round(n * x.base / 1000), not = n - has, k = twice ? 2 : 1, d = Math.pow(100, k);
    var tp = Math.round(has * Math.pow(x.hit, k) / d), fp = Math.round(not * Math.pow(x.wrong, k) / d);
    return { n: n, has: has, not: not, tp: tp, fn: has - tp, fp: fp, tn: not - fp, pos: tp + fp, neg: n - tp - fp };
  }
  function part(a, c) { return a + c > 0 ? { a: a, b: a + c } : null; }
  function chances(x) {
    x = norm(x);
    var b = x.base, o = 1000 - b, h = x.hit, m = 100 - h, w = x.wrong, q = 100 - w;
    return { pos: part(b * h, o * w), neg: part(b * m, o * q), pp: part(b * h * h, o * w * w), pn: part(b * h * m, o * w * q), nn: part(b * m * m, o * q * q) };
  }
  function ratio(x) { x = norm(x); return { a: x.hit, b: x.wrong }; }
  function trim(v) { return String(v).replace(/\.0$/, ""); }
  /* one decimal near the ends, where it matters; whole percents between */
  function pct(f) {
    if (!f) return "—";
    if (f.a === 0) return "0%";
    if (f.a === f.b) return "100%";
    var v = 100 * f.a / f.b;
    if (v < 0.1) return "under 0.1%";
    if (v > 99.9) return "over 99.9%";
    var fine = v < 10 || v > 90, s = fine ? trim((Math.round(1000 * f.a / f.b) / 10).toFixed(1)) : String(Math.round(v));
    var exact = Math.round(Number(s) * 10) * f.b === 1000 * f.a;   /* whole numbers, so 8.8% is known to be exact */
    return (exact ? "" : "about ") + s + "%";
  }
  function tenths(v) { return trim((v / 10).toFixed(1)) + "%"; }

  /* the set cases: every test here is invented. Names are [one, many]; `it` ends
     "the chance of …". */
  var CASES = [
    { id: "lantern", t: "The fox lantern", base: 10, hit: 99, wrong: 1, crowd: "townsfolk", has: ["fox", "foxes"], not: ["person", "people"], pos: "lantern glows", neg: "lantern dark", it: "being a fox",
      say: "One in 100 townsfolk is a fox in disguise. The lantern is right 99% of the time, for foxes and for people." },
    { id: "rare", t: "One fox in the town", base: 1, hit: 99, wrong: 1, crowd: "townsfolk", has: ["fox", "foxes"], not: ["person", "people"], pos: "lantern glows", neg: "lantern dark", it: "being a fox",
      say: "The same lantern, but only one in 1,000 is a fox." },
    { id: "essays", t: "The essay checker", base: 50, hit: 80, wrong: 4, crowd: "essays", has: ["AI essay", "AI essays"], not: ["student essay", "student essays"], pos: "flagged", neg: "not flagged", it: "being written by AI",
      say: "An invented checker. One essay in 20 was written by AI. It flags 80% of those, and 4% of honest ones." },
    { id: "keyring", t: "The keyring", base: 50, hit: 30, wrong: 2, crowd: "students", has: ["fan", "fans"], not: ["non-fan", "non-fans"], pos: "keyring on bag", neg: "no keyring", it: "being a fan",
      say: "One student in 20 loves your favourite series. 30% of fans carry its keyring, and so do 2% of everyone else." },
    { id: "coin", t: "A coin as a test", base: 100, hit: 50, wrong: 50, crowd: "people", has: ["with it", "with it"], not: ["without it", "without it"], pos: "coin says yes", neg: "coin says no", it: "having it",
      say: "A coin says yes half the time, whoever you are. Watch what its answer is worth." }
  ];
  /* the stops on the "how common" slider: fine at the rare end, where the answer turns on them */
  var BASES = [0, 1, 2, 3, 5, 10, 15, 20, 30, 40, 50, 60, 70, 80, 90, 100, 120, 150, 200, 250, 300, 350, 400, 450, 500,
    550, 600, 650, 700, 750, 800, 850, 900, 950, 980, 990, 999, 1000];

  var api = { norm: norm, counts: counts, chances: chances, ratio: ratio, pct: pct, tenths: tenths, CASES: CASES, BASES: BASES,
    byId: function (id) { return CASES.filter(function (c) { return c.id === id; })[0] || null; } };
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) { root.KOS = root.KOS || {}; root.KOS.bayes = api; }
})(typeof window !== "undefined" ? window : null);

#!/usr/bin/env node
/* Kurenai OS — tools/mind_numbers_check.mjs
   Every number in Mind's F2 (Evidence and belief) and Y1 (Learning and memory), worked out again
   from its inputs (invariant 141). F2's sums are here; Y1's are in tools/mind_numbers_y1.mjs, which
   says what its lists mean and holds each number to its own phrase.
   For each lesson, with its concepts' cards, key points and routes:
     given   the numbers the lesson supposes, or a study's own reported figures (each with where
             it comes from): nothing to work out;
     says    phrases made HERE from the inputs. Each must be in the lesson word for word, so a
             changed input or a slip in the text fails;
     rows    a table's rows, made here the same way;
   and then every number left in the text must be one of those: a number nobody worked out fails.
   Years and references (F1.4, S3.2) are not numbers. In Y1 a number may also be a word (three and
   up, so not "one of them"); a half or a quarter is held where it is a study's. The figures ({ freq }, { people }) are drawn
   from the same inputs by js/labs/bayes.js, and those inputs are checked here too. A copy's folder
   may hold only the files it changed: any other is read from here.
   Exit 1 on any problem.   Run: node tools/mind_numbers_check.mjs [a copy's folder, for smoke259 and smoke263] */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import y1 from "./mind_numbers_y1.mjs";

const HERE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(process.argv[2] || HERE);
const need = createRequire(import.meta.url), B = need(path.join(HERE, "js/labs/bayes.js"));
const Y1 = y1(need(path.join(HERE, "js/labs/memory.js")));
const win = { KOS: {} };
win.window = win;
const ctx = vm.createContext(win);
["js/data/mind.js", ...["f2", "y1a", "y1b", "y1c", "y1d"].map((k) => "js/data/content/mind-" + k + ".js")].forEach((f) => {
  const own = path.join(ROOT, f);
  vm.runInContext(fs.readFileSync(fs.existsSync(own) ? own : path.join(HERE, f), "utf8"), ctx, { filename: f });
});
const M = win.KOS_MIND;

const n = (v) => Number(v).toLocaleString("en-GB");
/* the chance of the first among both, as a percent: whole, or to d places */
const share = (a, b, d = 0) => (100 * a / (a + b)).toFixed(d) + "%";
/* exact (integer) versions of "right", so a rounding never hides a slip */
const whole = (v) => { if (Math.abs(v - Math.round(v)) > 1e-9) throw new Error(v + " is not a whole number"); return Math.round(v); };
const of = (total, pct) => whole(total * pct / 100);

const SUMS = {
  "F2.1": {
    /* the ends and the middle of the dial; the jar of 100; the said levels; an app's 30%; 71 and 72
       as two numbers nobody can tell apart; 1,000 raffle tickets with one prize; an invented record
       of 100 claims at each level, right 60, 70 and 80 times; 20 predictions at 90% */
    given: [0, 50, 100, 95, 70, 60, 80, 90, 10, 99, 30, 71, 72, 20, 1000],
    says: [
      "90% of 20 is " + of(20, 90), "About " + of(20, 90), "About " + of(20, 50),
      "You are " + share(999, 1, 1) + " sure it has lost",
      "wrong one day in " + ["", "", "two", "three", "four", "five"][whole(100 / (100 - 80))]
    ],
    rows: [[60, 60], [80, 70], [99, 80]].map(([said, right]) => [said + "% sure", right + " times", said - right > 15 ? "far too sure" : said > right ? "too sure" : "spot on"])
  },
  "F2.2": {
    /* 1 in 100 are foxes, the lantern 99% right for both; 1 in 1,000 and 1 in 2 for the other towns;
       the study's own figures (1 in 1,000, 5%, 11 of 60, most said 95%); a library gate: 2,000
       people, 1%, 90%, 5%; a detector's 99% and 1%; the vote's 90; the scanner's 95% */
    given: [1, 100, 99, 10000, 1000, 2, 5, 11, 60, 95, 90, 2000],
    figures: [{ n: 10000, base: 10, hit: 99, wrong: 1 }],
    says: [
      "Of 10,000 townsfolk, " + of(10000, 1) + " are foxes",
      "The lantern glows for " + of(100, 99) + " foxes", "It also glows for " + of(9900, 1) + " people",
      "it glows " + (of(100, 99) + of(9900, 1)) + " times", "and " + of(100, 99) + " of those are foxes",
      ...(share(99, 99) === "50%" ? ["Exactly half", "About 50%"] : ["never"]),
      "right about all " + n(10000 - 100) + " people and wrong about all " + of(10000, 1) + " foxes. That makes it " + share(9900, 100) + " accurate",
      "The usual answer is about " + share(1, 999 * 0.05),
      "About " + Math.round(999 * 0.05) + " of the other " + (1000 - 1), "about 1 positive in " + Math.round(1 + 999 * 0.05),
      "That is " + of(of(2000, 1), 90) + " people: 90% of " + of(2000, 1),
      "5% of the other " + n(2000 - 20) + " is " + of(1980, 5) + " false alarms, against 18",
      "1% of " + n(9900) + " is " + of(9900, 1), "from 1% to " + share(99, 99)
    ],
    rows: [["1 in 1,000", "about " + share(of(100, 99), of(99900, 1))], ["1 in 100", share(99, 99)], ["1 in 2", share(99, 1)]]
  },
  "F2.3": {
    /* the checker: 5%, 80%, 4% of 1,000; the review's own 35 papers, 4% and 24%; phones: 20 stolen,
       18 caught, 98 of 980; parcels 1%, 90%, 10%; other base rates 1% and 20%; the leaflet's 50%,
       2 and 3 in 1,000; the teacher's 50% line */
    given: [5, 80, 4, 1000, 35, 24, 20, 18, 98, 980, 1, 90, 10, 50, 2, 3],
    figures: [{ n: 1000, base: 50, hit: 80, wrong: 4 }],
    says: (() => {
      const ai = of(1000, 5), st = 1000 - ai, a = of(ai, 80), b = of(st, 4);
      return [
        "Flagged: " + a + " AI essays and " + b + " student essays. That is " + (a + b),
        a + " of " + (a + b) + ", or about " + share(a, b), a + " of " + ai + ", or " + share(a, ai - a),
        a + ", " + b + " and " + (a + b) + ", each divided by 1,000",
        "18 + 98 = " + (18 + 98) + " times, and 18 of those were stolen. That is about " + share(18, 98), "18 out of " + (18 + 98),
        of(of(1000, 1), 90) + " of the " + of(1000, 1) + " get flagged, and so do " + of(990, 10) + " of the other " + (1000 - 10),
        "2 in 1,000 people become " + 2 * 1.5 + " in 1,000", "The sum says " + share(a, b)
      ];
    })(),
    rows: [1, 5, 20].map((p) => [p + "%", "about " + share(p * 80, (100 - p) * 4)]).concat([
      ["P(AI and flag)", "0.80 × 0.05", String(whole(80 * 5) / 10000)], ["P(student and flag)", "0.04 × 0.95", String(whole(4 * 95) / 10000)],
      ["P(any flag)", "0.04 + 0.038", String((400 + 380) / 10000)], ["P(AI | flag)", "0.04 ÷ 0.078", "about " + (400 / 780).toFixed(2)]])
  },
  "F2.4": {
    /* the keyring: 5% fans, 30% and 2%; starts of 1, 10 and 50% and clues of 3, 10 and 100; Wason's
       own numbers (2, 4, 6; 8, 10, 12; 1, 2, 3); the three clues' 90/80, 20/1, 40/40 */
    given: [5, 30, 2, 1, 10, 50, 3, 100, 4, 6, 8, 12, 90, 80, 20, 40],
    says: (() => {
      const r = whole(30 / 2), o = whole(95 / 5), land = (start, k) => share(start * k, 100 - start);
      return [
        "30 ÷ 2 = " + r, r + " times likelier on a fan", "1 fan for every " + o + " others", "Before: 1 to " + o, "After: " + r + " to " + o,
        r + " out of " + (r + o) + ", or about " + share(r, o), "About " + land(10, 3), "10% is 1 to " + whole(90 / 10) + ". Three times heavier is 3 to 9, and that is 3 out of " + (3 + 9),
        "from 1% to about " + land(1, 10) + ", another from 50% to about " + land(50, 10), "20 ÷ 1 = " + 20 / 1,
        ...(3 * 40 > 100 ? ["Three times 40% would be over 100%"] : ["never"])
      ];
    })(),
    rows: [1, 10, 50].map((s) => [s + "%"].concat([3, 10, 100].map((k) => (Number.isInteger(100 * s * k / (s * k + 100 - s)) ? "" : "about ") + share(s * k, 100 - s))))
  },
  "F2.5": {
    /* her word is 90 times likelier if true; starts of 1 in 10, in 10,000 and in a billion; the
       study's nine experiments and "more than 1,000"; the boss: 1 in 1,000 (0.1%) */
    given: [90, 1, 10, 10000, 1000, 0.1, 0],
    says: [
      "90 × 90 = " + n(90 * 90), "gets you to about " + share(90, 999), "About " + share(90, 999) + ": up from 0.1%"
    ],
    rows: [
      ["a deer", "1 in 10", "about " + share(90, 9)], ["a wolf", "1 in 10,000", "about " + share(90, 9999, 1)],
      ["a dragon", "1 in a billion", "about 1 in " + Math.round((90 + 999999999) / 90 / 1e6) + " million"],
      ["One friend", "about " + share(90, 9999, 1)], ["Two, separately", "about " + share(90 ** 2, 9999)], ["Three, separately", "about " + share(90 ** 3, 9999)],
      ["Three, but two only heard it from the first", "still about " + share(90, 9999, 1)]
    ]
  },
  "F2.6": {
    /* 100 and 100 students; 75 and 25 of the library users started early and late, the other way
       round for the rest; early starters pass 80%, late ones 40%; the stork study's 17 countries;
       "two thirds" and "half" are the study's own words */
    given: [100, 17],
    says: (() => {
      const lib = of(75, 80) + of(25, 40), no = of(25, 80) + of(75, 40);
      return ["Of 100 students who use the library, " + lib + " passed", "Of 100 who don't, only " + no + " did", "the whole " + (lib - no) + "-point gap", share(lib, 100 - lib) + " against " + share(no, 100 - no)];
    })(),
    rows: (() => {
      const cell = (size, pct) => of(size, pct) + " of " + size + " passed: " + share(of(size, pct), size - of(size, pct));
      const all = (a, b) => { const k = of(a, 80) + of(b, 40); return k + " of 100: " + share(k, 100 - k); };
      return [["Started early", cell(75, 80), cell(25, 80)], ["Started late", cell(25, 40), cell(75, 40)], ["Everyone", all(75, 25), all(25, 75)]];
    })()
  },
  "F2.7": {
    /* the log: 600, 300 and 100 of 1,000; the case left open in 10, 40 and 60%; the window in 20, 20
       and 80%; the last checks' 90 and 1, 50 and 50, 95 and 90; 7 p.m. */
    given: [7, 1000, 600, 300, 100, 10, 40, 60, 20, 80, 90, 1, 50, 95],
    says: (() => {
      const a = [of(600, 10), of(300, 40), of(100, 60)], A = a[0] + a[1] + a[2];
      const b = [of(a[0], 20), of(a[1], 20), of(a[2], 80)], T = b[0] + b[1] + b[2], v = share(b[2], T - b[2]);
      return [
        "only " + a[2] + " of those: 60% of 100", a[0] + " tidied, " + a[1] + " borrowed and " + a[2] + " taken", a[1] + " of " + A + " were borrowed: " + share(a[1], A - a[1]),
        "Start from the " + a[0] + ", " + a[1] + " and " + a[2], b[0] + " tidied, " + b[1] + " borrowed and " + b[2] + " taken", b[2] + " out of " + T + " is about " + v,
        "Of the " + T + " cases that fit both clues, " + b[2] + " were visitors", whole(80 / 20) + " times likelier with a visitor", "You stay at about " + v, "About " + share(1, 2),
        "from about " + v + " to about " + share(b[2] * 90, (T - b[2]) * 1), "a number near " + v, "still about " + share(T - b[2], b[2])
      ];
    })()
  }
};

const problems = [];
function strings(v, key, out) {
  if (typeof v === "string") { if (!/^(id|to|ref|type|kind|unit|case|concept|a|next|who|face|start|main|tag)$/.test(key) || key === "case" && /\s/.test(v)) out.push(v); }
  else if (Array.isArray(v)) v.forEach((x) => { if (key !== "keys" && key !== "concepts" && key !== "cards:ids") strings(x, key, out); });
  else if (v && typeof v === "object") Object.keys(v).forEach((k) => strings(v[k], k, out));
  return out;
}
const tokens = (t) => (t.replace(/\b[A-Z]\d+(\.\d+)*\b/g, " ").replace(/\b(1[5-9]|20)\d\ds?\b/g, " ").match(/\d[\d,]*(\.\d+)?/g) || []).map((x) => x.replace(/,/g, "").replace(/\.$/, ""));

let phrases = 0, numbers = 0;
Object.values(M.LESSONS).filter((l) => l.unit === "F2").sort((a, b) => a.n - b.n).forEach((l) => {
  const S = SUMS[l.id], bad = (m) => problems.push(l.id + ": " + m);
  if (!S) return bad("no sums for this lesson");
  const parts = [l].concat(Object.values(M.CONCEPTS).filter((c) => c.lesson === l.id));
  if (l.kind === "checkpoint" && M.CHECKPOINTS.F2) { const cp = Object.assign({}, M.CHECKPOINTS.F2); delete cp.cards; parts.push(cp); }
  const text = strings(parts, "", []), all = text.join("\n");
  const known = new Set((S.given || []).map(String));
  (S.says || []).forEach((p) => { phrases++; if (!all.includes(p)) bad("the sums give \"" + p + "\", which the text does not say"); tokens(p).forEach((t) => known.add(t)); });
  /* a table's rows, whole */
  const rows = [];
  (l.pages || []).forEach((p) => (p.blocks || []).forEach((b) => { if (b.table) b.table.rows.forEach((r) => rows.push(JSON.stringify(r))); }));
  (S.rows || []).forEach((r) => { phrases++; if (!rows.includes(JSON.stringify(r))) bad("the sums give the row " + JSON.stringify(r) + ", which no table has"); r.forEach((x) => tokens(x).forEach((t) => known.add(t))); });
  /* a figure's own inputs */
  (l.pages || []).forEach((p) => (p.blocks || []).forEach((b) => {
    const x = b.freq || b.people;
    if (!x) return;
    const want = (S.figures || []).some((f) => ["n", "base", "hit", "wrong"].every((k) => (f[k] || 1000) === (x[k] || 1000)));
    if (!want) bad("a figure drawn from numbers the sums do not use: " + JSON.stringify([x.n, x.base, x.hit, x.wrong]));
    const c = B.counts(x, x.n || 1000);
    if (b.freq && (c.has * x.hit % 100 || c.not * x.wrong % 100)) bad("a frequency tree with part of a person in it");
  }));
  text.forEach((t) => tokens(t).forEach((x) => { numbers++; if (!known.has(x)) bad("nobody worked out " + x + " in: " + t.slice(0, 110)); }));
});

/* ---------------- Y1: a number passes only inside its own phrase or its own table row ---------------- */
const SMALL = "three|four|five|six|seven|eight|nine", BIG = "ten|eleven|twelve|(?:thir|four|fif|six|seven|eigh|nine)teen|(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:-(?:one|two|" + SMALL + "))?|hundreds?|thousands?|millions?|billions?";
const NUMBER = new RegExp("\\d[\\d,]*(?:\\.\\d+)?|\\b(?:" + BIG + "|" + SMALL + ")\\b", "gi");
/* every string a learner reads, with its table row when it is a cell; never ids, keys or addresses */
function prose(v, key, out) {
  if (typeof v === "string") { if (/\s/.test(v) || !/^(id|ref|unit|kind|type|next|concept|rung|lab|main|to|ending)$/.test(key)) out.push({ t: v }); }
  else if (Array.isArray(v)) v.forEach((x) => prose(x, key, out));
  else if (v && typeof v === "object") Object.keys(v).forEach((k) => {
    if (/^(keys|concepts|cardIds)$/.test(k)) return;
    if (k === "table") { prose(v.table.head, "head", out); v.table.rows.forEach((r) => r.forEach((c) => out.push({ t: c, row: JSON.stringify(r) }))); } else prose(v[k], k, out);
  });
  return out;
}
/* references (Y1.5, F2.1) and years are not numbers: blanked, so every place in the text stays put */
const blank = (m) => " ".repeat(m.length);
const bare = (t) => t.replace(/\b[A-Z]\d+(\.\d+)*\b/g, blank).replace(/(?<![\d.,])(1[5-9]|20)\d\d(?!\d|,\d)/g, blank);
/* where a phrase stands in a text, never as part of a longer word or number */
function spans(t, p) {
  const out = [];
  for (let i = t.indexOf(p); i >= 0; i = t.indexOf(p, i + 1)) {
    const before = t.slice(0, i), after = t.slice(i + p.length);
    if (/^[\p{L}\p{N}]/u.test(p) && (/[\p{L}\p{N}]$/u.test(before) || /^\d/.test(p) && /\d[.,]$/.test(before))) continue;
    if (/^[\p{L}\p{N}]/u.test(after) || /\d$/.test(p) && /^[.,]\d/.test(after)) continue;
    out.push([i, i + p.length]);
  }
  return out;
}
const y1Lessons = Object.values(M.LESSONS).filter((l) => /^Y1\./.test(l.id)).sort((a, b) => a.unit.localeCompare(b.unit) || a.n - b.n);
if (y1Lessons.map((l) => l.id).join() !== Object.keys(Y1).join()) problems.push("Y1: the lessons and the sums do not match: " + y1Lessons.map((l) => l.id).join());
let y1Phrases = 0, y1Numbers = 0;
y1Lessons.forEach((l) => {
  const S = Y1[l.id], bad = (m) => problems.push(l.id + ": " + m);
  if (!S) return;
  const parts = [l].concat(Object.values(M.CONCEPTS).filter((c) => c.lesson === l.id));
  if (l.kind === "checkpoint") { const cp = Object.assign({}, M.CHECKPOINTS[l.unit]); delete cp.cards; parts.push(cp); }
  const text = prose(parts, "", []), said = [].concat((S.study || []).map((x) => x[0]), S.given || [], S.says || []), rows = (S.rows || []).map((r) => JSON.stringify(r));
  (S.study || []).forEach((x) => { if (!x[1]) bad("no source for \"" + x[0] + "\""); });
  (S.holds || []).forEach(([what, ok]) => { y1Phrases++; if (ok !== true) bad("this does not hold: " + what); });
  said.forEach((p) => { y1Phrases++; if (!text.some((x) => !x.row && spans(x.t, p).length)) bad("the sums give \"" + p + "\", which the text does not say"); });
  rows.forEach((r) => { y1Phrases++; if (!text.some((x) => x.row === r)) bad("the sums give the row " + r + ", which no table has"); });
  text.forEach((x) => {
    const inside = x.row ? [] : said.flatMap((p) => spans(x.t, p));
    for (const m of bare(x.t).matchAll(NUMBER)) {
      y1Numbers++;
      const at = m.index, end = at + m[0].replace(/[,.]$/, "").length;
      if (x.row ? rows.includes(x.row) : inside.some(([a, b]) => a <= at && end <= b)) continue;
      bad("nobody accounts for " + m[0] + " in: " + (x.row || x.t.slice(Math.max(0, at - 60), at + 60)));
    }
  });
});
if (problems.length) { console.error(problems.join("\n")); console.error("\n" + problems.length + " problem(s)"); process.exit(1); }
console.log("mind_numbers_check: " + phrases + " worked phrases, " + numbers + " numbers in F2's text; " + y1Phrases + " and " + y1Numbers + " in Y1's. Every one accounted for.");

/* Kurenai OS — smoke281.test.js
   GOLD, XP AND HP BETWEEN TWO DEVICES (invariant 33e; js/core/cloudmerge.js
   settlePay and foldSameDeed, js/core/governor.js hpLost), on the merge alone
   and on two whole devices over one fake cloud.

     A · THE BUG. Two devices each earn exactly the same: both amounts count.
     B · ONE CHANGE SEEN TWICE (a lost answer, one document landed on both) counts once.
     C · A MISSED DAY costs its HP once: the same on both, with pay on one side, with
         more days on one side, the backlog's day, down to 0, and with a copy of the app
         that keeps no record of it.
     D · DISTRACTIONS are each device's own, and a session moved between devices keeps count.
     E · SPENDING: the same thing bought twice is paid for once, two things at one price are two.
     F · ONE DEED ONCE: the same tick, undo, lesson, routine or pull on both devices; the same
         on another day, or two different ones, are two; the bonus, a routine's minimum and
         top-up, and entries whose numbers were given out twice.
     G · 3,000 random histories against a plain list of what happened, merged both ways
         round, and the two devices agree after the next sync.
     H · WHOLE DEVICES: equal pay, a missed day on both, then three devices, through the
         real tick, ledger, shop and sync; clocks a day apart; an Undo after a sync; and
         nothing moves on a sync with no news.
     I · THE RECORD: one name a loss, what was really lost, 120 days kept.

   Run: node tools/smoke281.test.js   (needs jsdom, fake-indexeddb) */
"use strict";
const { boot } = require("./lib/app-harness");
const steps = [], apps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + String(JSON.stringify(a)).slice(0, 400) + ", want " + String(JSON.stringify(b)).slice(0, 400)); }
const clone = (o) => JSON.parse(JSON.stringify(o));
const T0 = 1790000000000, DAY = "2026-09-24";
let M, one;

/* ---- the merge alone ---- */
const doc = (o) => Object.assign({ v: 1, sessions: [], governor: Object.assign({ hp: 80, gold: 100, xp: 1000, owned: [], lastTick: "2026-09-20" }, (o || {}).governor) }, { sessions: (o || {}).sessions || [] });
let n = 100;
function earn(d, a, e) { const id = ++n; d.sessions.push(Object.assign({ id, ts: T0 + id, date: DAY, type: "quiz", metrics: {}, award: a }, e)); ["gold", "xp", "hp"].forEach((k) => { d.governor[k] += a[k] || 0; }); return id; }
function lose(d, name, amt) { const g = d.governor, was = g.hp; g.hp = Math.max(0, g.hp - amt); g.hpLost = g.hpLost || {}; g.hpLost[name] = (g.hpLost[name] || 0) + was - g.hp; if (/:day$/.test(name)) g.lastTick = "2026-09-24"; }
const g3 = (d) => [d.governor.gold, d.governor.xp, d.governor.hp];
function both(b, l, r, want, m) { eq(g3(M(b, l, r).doc), want, m); eq(g3(M(b, r, l).doc), want, m + " (the other way round)"); }
function sides(b) { return [clone(b), clone(b)]; }

step("A · the same amount earned on two devices is two amounts", () => {
  const b = doc(), [l, r] = sides(b);
  earn(l, { xp: 30, gold: 5, hp: 4 }); earn(r, { xp: 30, gold: 5, hp: 4 });
  both(b, l, r, [110, 1060, 88], "equal pay");
  earn(l, { xp: 30, gold: 0 }); earn(r, { xp: 0, gold: 3 });
  both(b, l, r, [113, 1090, 88], "equal, then unequal");
});
step("B · one change both sides already hold is one", () => {
  const b = doc(), l = clone(b); earn(l, { xp: 40, gold: 7, hp: 2 });
  both(b, l, clone(l), [107, 1040, 82], "a push whose answer was lost");
  const l2 = clone(l); earn(l2, { xp: 5, gold: 1 }); both(b, l2, l, [108, 1045, 82], "and more earned since");
  /* a session in progress, paid further after the push */
  const l3 = clone(l); l3.sessions[0].award = { xp: 60, gold: 9, hp: 2 }; l3.governor.xp += 20; l3.governor.gold += 2;
  both(b, l3, l, [109, 1060, 82], "the entry's later pay, not both");
});
step("C · a missed day costs its HP once", () => {
  const b = doc(); let [l, r] = sides(b);
  lose(l, "2026-09-21:day", 15); lose(r, "2026-09-21:day", 15);
  both(b, l, r, [100, 1000, 65], "the same day on both");
  earn(l, { xp: 10, gold: 1, hp: 6 }); both(b, l, r, [101, 1010, 71], "and pay on one side");
  earn(r, { xp: 10, gold: 1, hp: 6 }); both(b, l, r, [102, 1020, 77], "and the same pay on the other");
  lose(l, "2026-09-22:day", 15); both(b, l, r, [102, 1020, 62], "a second day only one of them saw");
  lose(l, "2026-09-24:backlog", 10); lose(r, "2026-09-24:backlog", 10); both(b, l, r, [102, 1020, 52], "the backlog's day");
  const low = doc({ governor: { hp: 10 } }); [l, r] = sides(low);
  earn(r, { xp: 0, gold: 0, hp: 6 }); lose(l, "2026-09-21:day", 15); lose(r, "2026-09-21:day", 15);
  both(low, l, r, [100, 1000, 1], "at the floor, each lost what it had");
  /* a copy of the app from before this release: it ticked the day and wrote no name */
  [l, r] = sides(b); lose(l, "2026-09-21:day", 15); r.governor.hp -= 15; r.governor.lastTick = "2026-09-24";
  both(b, l, r, [100, 1000, 65], "an older copy lost it too");
  earn(r, { xp: 9, gold: 0, hp: 3 }); both(b, l, r, [100, 1009, 68], "an older copy lost it and earned");
  r.governor.hp -= 4; both(b, l, r, [100, 1009, 64], "and its own distractions still count");
  [l, r] = sides(b); l.governor.hp -= 15; r.governor.hp -= 15; earn(l, { xp: 1, gold: 0, hp: 5 });
  both(b, l, r, [100, 1001, 70], "two older copies");
});
step("D · distractions are each device's own", () => {
  const b = doc(); let [l, r] = sides(b);
  lose(l, DAY + ":focus:a@1", 2); lose(r, DAY + ":focus:b@2", 2);
  both(b, l, r, [100, 1000, 76], "one on each");
  const moved = clone(l); lose(moved, DAY + ":focus:a@1", 4);
  both(b, l, moved, [100, 1000, 74], "a session that went on elsewhere");
});
step("E · spending", () => {
  const cat = one.K.governor.catalog().filter((c) => c.price > 0), x = cat[0], twin = cat.find((c) => c.id !== x.id && c.price === x.price), other = cat.find((c) => c.price !== x.price);
  assert(twin && other, "the shop has two things at one price");
  const buy = (d, it) => { d.governor.gold -= it.price; d.governor.owned.push(it.id); };
  const b = doc({ governor: { gold: 99999 } }); let [l, r] = sides(b);
  buy(l, x); buy(r, x); both(b, l, r, [99999 - x.price, 1000, 80], "the same thing on both");
  buy(l, other); both(b, l, r, [99999 - x.price - other.price, 1000, 80], "and another on one");
  [l, r] = sides(b); buy(l, x); buy(r, twin); both(b, l, r, [99999 - 2 * x.price, 1000, 80], "two things at one price");
  earn(l, { xp: 0, gold: x.price }); both(b, l, r, [99999 - x.price, 1000, 80], "earned back on one side");
});
step("F · one deed is paid once", () => {
  const pay = { xp: 5, gold: 2, hp: 1 };
  const same = (e, m, want) => { const b = doc(), [l, r] = sides(b); earn(l, pay, clone(e)); earn(r, pay, clone(e));
    const out = M(b, l, r).doc, back = M(b, r, l).doc;
    eq([g3(out), out.sessions.length], want ? [[104, 1010, 82], 2] : [[102, 1005, 81], 1], m); eq(g3(back), g3(out), m + ", either way"); eq(back.sessions[0].id, out.sessions[0].id, m + ": the same entry stays"); };
  const todo = (m, e) => Object.assign({ type: "todo", metrics: m }, e);
  same(todo({ source: "assignment", assignmentId: "a-1" }), "an assignment");
  same(todo({ source: "reminder", reminderId: "r-1" }), "a reminder");
  same(todo({ routine: "h-1", rday: DAY, min: false }), "a routine's day");
  same({ type: "code", metrics: { kind: "task", id: "c1.1" } }, "a Code task");
  same({ type: "mind", metrics: { kind: "lesson", id: "F1.1", first: true } }, "a lesson");
  same({ type: "media", metrics: { action: "sync-reward", module: "anime", entries: 1, units: 2, advances: 0, titles: ["X"] } }, "one pull read by both");
  same({ type: "quiz", metrics: {} }, "two quizzes are two", true);
  same({ type: "media", metrics: { action: "+1", entryId: 4, title: "X" } }, "two episodes are two", true);
  const b = doc(), [l, r] = sides(b); earn(l, pay, todo({ assignmentId: "a-1" })); earn(r, pay, todo({ assignmentId: "a-1" }, { date: "2026-09-25" }));
  eq(M(b, l, r).doc.sessions.length, 2, "on another day it is that day's activity too");
  /* an Undo of one agreed entry, pressed on both */
  const c = doc(); const id = earn(c, pay); const [p, q] = sides(c);
  [p, q].forEach((d) => { d.sessions[0].metrics.undone = true; earn(d, { xp: -5, gold: -2, hp: -1 }, { type: "correction", metrics: { reverses: id } }); });
  both(c, p, q, [100, 1000, 80], "one Undo");
  /* each undid its own new entry, and both had minted the same number for it */
  const e = doc(), [u, v] = sides(e);
  [u, v].forEach((d, i) => { d.sessions.push({ id: 7, ts: T0 + i, date: DAY, type: "quiz", metrics: { undone: true }, award: pay }, { id: 8, ts: T0 + 50 + i, date: DAY, type: "correction", metrics: { reverses: 7 }, award: { xp: -5, gold: -2, hp: -1 } }); });
  both(e, u, v, [100, 1000, 80], "two Undos of two entries");
});
step("F2 · one deed answers for one other, and nothing else goes with it", () => {
  const pull = { type: "media", metrics: { action: "sync-reward", module: "anime", entries: 1, units: 1, advances: 0, titles: ["X"] } }, p = { xp: 5, gold: 1 };
  const b = doc(), [l, r] = sides(b); earn(l, p, clone(pull)); earn(l, p, clone(pull)); earn(r, { xp: 50, gold: 9 }); earn(r, p, clone(pull)); const focus = earn(r, { xp: 40, gold: 7 }, { type: "focus" });
  both(b, l, r, [118, 1100, 80], "two pulls here, one there: two");
  [M(b, l, r).doc, M(b, r, l).doc].forEach((d) => { eq(d.sessions.length, 4, "a quiz, a focus and two pulls"); assert(d.sessions.some((e) => e.id === focus), "the session beside them stays"); });
});
step("F3 · a routine's day is paid once, however each device got there", () => {
  const day = (m) => ({ type: "todo", metrics: Object.assign({ routine: "h-1", rday: DAY }, m) }), least = { xp: 5, gold: 1, hp: 2 }, full = { xp: 14, gold: 1, hp: 3 }, top = { xp: 9, gold: 0, hp: 1 };
  const b = doc(); let [l, r] = sides(b); earn(l, least, day({ min: true })); earn(r, full, day({ min: false })); both(b, l, r, [101, 1014, 83], "its minimum on one, in full on the other");
  earn(l, top, day({ topUp: true })); both(b, l, r, [101, 1014, 83], "topped up on one, in full on the other");
  const c = doc(); earn(c, least, day({ min: true })); [l, r] = sides(c); earn(l, top, day({ topUp: true })); earn(r, top, day({ topUp: true })); both(c, l, r, [101, 1014, 83], "topped up on both");
});
step("F4 · a streak's milestone is paid once", () => {
  const b = doc(); let [l, r] = sides(b); const m = { xp: 10, gold: 17, ms: 7 };
  const first = earn(l, clone(m)); earn(r, clone(m)); both(b, l, r, [127, 1020, 80], "10 and 10, and 7 once");
  const out = M(b, l, r).doc; eq(out.sessions.map((e) => [e.id === first, e.award.gold, e.award.ms]), [[true, 17, 7], [false, 10, undefined]], "on the earlier entry");
  both(b, r, out, [127, 1020, 80], "a push whose answer was lost"); eq([g3(M(b, l, out).doc), g3(M(r, r, out).doc)], [[127, 1020, 80], [127, 1020, 80]], "and the other device, before and after it hears");
  [l, r] = sides(b); earn(l, clone(m)); earn(r, { xp: 10, gold: 13, ms: 3 }); both(b, l, r, [130, 1020, 80], "two milestones are two");
  const c = doc(); earn(c, clone(m)); [l, r] = sides(c); earn(r, { xp: 10, gold: 10 }); both(c, l, r, [127, 1020, 80], "one already agreed is left alone");
});
step("F4b · the bonus survives every order of three devices, lost answers included", () => {
  let s = 7; const rnd = (k) => { s = (s * 1103515245 + 12345) & 0x7fffffff; return (s >> 8) % k; };
  for (let t = 0; t < 4000; t++) {
    const start = doc(); let cloud = clone(start), ver = 1; const dev = [0, 1, 2].map(() => ({ doc: clone(start), base: clone(start), ver: 1, paid: false })); let quizzes = 0, any = false;
    const sync = (d, lost) => { if (d.ver !== ver) { d.doc = M(d.base, d.doc, cloud).doc; d.base = clone(cloud); d.ver = ver; } if (JSON.stringify(d.doc) !== JSON.stringify(cloud)) { cloud = clone(d.doc); ver++; if (!lost) { d.base = clone(d.doc); d.ver = ver; } } };
    for (let i = 0; i < 9; i++) { const d = dev[rnd(3)], k = rnd(4); if (k < 2) { const ms = !d.doc.sessions.some((e) => e.award.ms) && !d.doc.governor.reached; quizzes++; any = true; earn(d.doc, ms ? { xp: 10, gold: 17, ms: 7 } : { xp: 10, gold: 10 }); d.doc.governor.reached = true; } else sync(d, k === 3); }
    for (let i = 0; i < 9; i++) sync(dev[i % 3]);
    dev.forEach((d) => eq([g3(d.doc), d.doc.sessions.filter((e) => e.award.ms).length], [[100 + 10 * quizzes + (any ? 7 : 0), 1000 + 10 * quizzes, 80], any ? 1 : 0], "history " + t));
  }
});
step("F5 · a day already ticked is never ticked again", () => {
  const b = doc(), [l, r] = sides(b); lose(l, "2026-09-22:day", 15); l.governor.lastTick = "2026-09-23"; lose(r, "2026-09-22:day", 15); lose(r, "2026-09-23:day", 15); r.governor.lastTick = "2026-09-24";
  l.governor.lastBacklogDrain = "2026-09-22"; r.governor.lastBacklogDrain = "2026-09-24";
  both(b, l, r, [100, 1000, 50], "30 HP"); [M(b, l, r).doc, M(b, r, l).doc].forEach((d) => eq([d.governor.lastTick, d.governor.lastBacklogDrain], ["2026-09-24", "2026-09-24"], "the later marker, either way"));
});
step("F6 · a number a fold gave back is a new entry's; an entry paid on both says what counted", () => {
  const b = doc(); b.sessions.push({ id: 9, ts: T0 + 1, date: DAY, type: "quiz", metrics: {}, award: { xp: 1, gold: 0 } });
  const l = clone(b), r = clone(b); l.sessions = []; r.sessions = [{ id: 9, ts: T0 + 900, date: DAY, type: "quiz", metrics: {}, award: { xp: 100, gold: 0 } }]; r.governor.xp += 100;
  both(b, l, r, [100, 1100, 80], "its pay"); eq([M(b, l, r).doc.sessions.length, M(b, r, l).doc.sessions.length], [1, 1], "and the entry");
  const c = doc(); earn(c, { xp: 40, gold: 1 }); const [p, q] = sides(c); p.sessions[0].award.xp = 60; p.governor.xp += 20; q.sessions[0].award.xp = 50; q.governor.xp += 10;
  both(c, p, q, [101, 1060, 80], "the larger"); eq([M(c, p, q).doc.sessions[0].award.xp, M(c, q, p).doc.sessions[0].award.xp], [60, 60], "on the entry too");
  eq(M(c, p, M(c, q, p).doc).doc.governor.xp, 1060, "and no more at the next sync");
});
/* ---- the last review's cases: [gold, xp, hp] from 100, 1000, 50 ---- */
const d50 = () => doc({ governor: { hp: 50 } });
function put(d, id, t, e) { d.sessions.push(Object.assign({ id, ts: T0 + t, date: DAY, type: "todo", metrics: {} }, e)); ["gold", "xp", "hp"].forEach((k) => { d.governor[k] += e.award[k] || 0; }); }
const ticked = (a) => ({ metrics: { assignmentId: a }, award: { xp: 5, gold: 1, hp: 2 } }), code = (ms) => ({ type: "code", metrics: { kind: "task", id: "c1.1" }, award: ms ? { xp: 12, gold: 9, ms: 7 } : { xp: 12, gold: 2 } });
step("F7 · the bonus rides whichever entry is kept, and is never lost with one that goes", () => {
  let b = d50(), [l, r] = sides(b); put(l, 1, 900, code(1)); put(r, 1, 100, code()); both(b, l, r, [109, 1012, 50], "the deed folded away held the bonus");
  b = d50(); put(b, 1, 500, code(1)); l = clone(b); put(l, 2, 600, { type: "quiz", award: { xp: 10, gold: 2 } }); r = d50(); put(r, 2, 100, code(1)); both(b, l, r, [111, 1022, 50], "a bonus both knew, whose entry the other side replaced");
});
step("F8 · a routine: minimum on both then a top-up, and one that ran past midnight", () => {
  const day = (o) => ({ metrics: Object.assign({ routine: "r", rday: DAY }, o) }), low = (e) => Object.assign(day({ min: true }), { award: Object.assign({ xp: 5, gold: 1, hp: 2 }, e) }), top = Object.assign(day({ topUp: true }), { award: { xp: 9, gold: 0, hp: 1 } }), full = Object.assign(day({ min: false }), { award: { xp: 14, gold: 1, hp: 3 } });
  let b = d50(), [l, r] = sides(b); put(l, 1, 100, low()); put(r, 1, 200, low()); put(r, 2, 300, top); both(b, l, r, [101, 1014, 53], "one minimum and one top-up");
  [l, r] = sides(b); put(l, 1, 900, low({ gold: 15, ms: 14 })); put(r, 1, 100, full); both(b, l, r, [115, 1014, 53], "minimum with the bonus against the whole day");
  [l, r] = sides(b); put(l, 1, 100, low()); put(l, 2, 900, Object.assign({ date: "2026-09-25" }, top)); put(r, 1, 200, full); both(b, l, r, [101, 1014, 53], "topped up after midnight");
});
step("F9 · entries are known by number and time together", () => {
  let b = d50(); put(b, 1, 300, ticked("a-0")); let l = clone(b); put(l, 2, 400, ticked("a-1")); let r = d50(); put(r, 2, 100, ticked("a-0")); put(r, 1, 200, ticked("a-1"));
  both(b, l, r, [102, 1010, 54], "the same numbers on other deeds");
  b = d50(); l = d50(); put(l, 5, 1, { type: "quiz", metrics: { undone: true }, award: { xp: 20, gold: 10 } }); r = clone(l);
  const back = { type: "correction", metrics: { reverses: 5 }, award: { xp: -20, gold: -10 } }; put(l, 6, 2, back); put(r, 6, 3, back); both(b, l, r, [100, 1000, 50], "one undo of an entry the last sync hadn't seen");
  b = d50(); put(b, 1, 500, { type: "focus", metrics: { fid: "f1" }, dur: 100, award: { xp: 35, gold: 5, hp: 6 } }); l = d50(); put(l, 2, 100, { type: "focus", metrics: { fid: "f1" }, dur: 200, award: { xp: 35, gold: 5, hp: 6 } }); r = clone(l); r.governor.gold -= 50; r.governor.owned.push("Y");
  both(b, l, r, [55, 1035, 56], "a fold whose answer was lost, and a purchase since");
});
step("G · random histories against a plain list", () => {
  let s = 20261226; const rnd = (k) => { s = (s * 1103515245 + 12345) & 0x7fffffff; return (s >> 8) % k; };
  for (let t = 0; t < 3000; t++) {
    const b = doc({ governor: { hp: 50, gold: 5000 } }), side = sides(b), truth = {};
    const add = (key, v) => { truth[key] = v; };
    for (let i = rnd(9) + 1; i > 0; i--) {
      const w = rnd(2), d = side[w], k = rnd(6);
      if (k < 2) { const a = { xp: 10 * rnd(3), gold: rnd(3), hp: rnd(2) }; add("s" + earn(d, a), [a.gold, a.xp, a.hp]); }
      else if (k === 2) { const day = "2026-09-2" + (1 + rnd(2)) + ":day"; if (!(d.governor.hpLost || {})[day]) { lose(d, day, 7); add(day, [0, 0, -7]); } }
      else if (k === 3) { const key = DAY + ":focus:" + w + "@1"; lose(d, key, 2); add(key, [0, 0, -d.governor.hpLost[key]]); }
      else if (k === 4) { const a = rnd(3); if (!d.sessions.some((e) => e.metrics.assignmentId === "a-" + a)) { earn(d, { xp: 5, gold: 1, hp: 0 }, { type: "todo", metrics: { assignmentId: "a-" + a } }); add("tick" + a, [1, 5, 0]); } }
      else { const it = one.K.governor.catalog().filter((c) => c.price > 0 && c.price < 1200)[rnd(3)]; if (d.governor.owned.indexOf(it.id) < 0 && d.governor.gold >= it.price) { d.governor.gold -= it.price; d.governor.owned.push(it.id); add("buy" + it.id, [-it.price, 0, 0]); } }
    }
    const want = Object.values(truth).reduce((a, v) => a.map((x, i) => x + v[i]), [5000, 1000, 50]), out = M(b, side[0], side[1]).doc;
    const at = "history " + t;
    assert(want[0] >= 0 && want[2] > 0, at + " stays inside the limits");
    eq(g3(out), want, at); eq(g3(M(b, side[1], side[0]).doc), want, at + ", the other way round");
    eq([g3(M(b, side[1], out).doc), M(b, side[1], out).doc.sessions.length], [want, out.sessions.length], at + ": the other device after the next sync");
  }
});

/* ---- whole devices over one fake cloud ---- */
async function settleAll(k) { for (let i = 0; i < (k || 1); i++) for (const a of apps) await a.settle(); }
async function wait(promise, what) { let done = false; promise.then(() => { done = true; }); for (let i = 0; i < 1500 && !done; i++) await settleAll(); assert(done, what + " never settled"); }
function api(sv) {
  const none = (iso, o, c) => c(null, []);
  return { fetchState: (c) => c(null, sv.state ? clone(sv.state) : null),
    upsertState: (json, expected, c) => { const cur = sv.state ? sv.state.state_json.__seq || 0 : 0; if (expected != null && (expected === 0 ? !!sv.state : cur !== expected)) { c(null, null); return; }
      sv.pushes++; sv.state = { state_json: clone(json), updated_at: new Date(sv.clock += 1000).toISOString() }; c(null, { updated_at: sv.state.updated_at }); },
    fetchMediaSince: none, fetchFilesSince: none, listMediaIds: (o, c) => c(null, []), listFileIds: (o, c) => c(null, []), upsertMedia: (r, c) => c(null, []), upsertFiles: (r, c) => c(null, []), countMedia: (c) => c(null, 0) };
}
let nth = 0;
async function device(sv) {
  const app = await boot({ seed: 900 + nth, clock: "2026-09-24T10:" + (10 + nth++) + ":00" }); apps.push(app);
  const K = app.KOS, d = { app, K, g: () => K.store.state.governor };
  d.sync = async () => { await wait(new Promise((r) => K.cloudsync.syncNow(() => r())), "a sync"); await settleAll(3); };
  d.now = () => [d.g().gold, d.g().xp, d.g().hp];
  if (sv) K.cloudsync._config({ api: api(sv), session: { userId: "u1", email: "a@test" }, quiet: true, pushDebounce: 6e8, minPullGap: 0, bootDelay: 0 });
  return d;
}
step("H · whole devices: equal pay, a missed day, three of them", async () => {
  const sv = { clock: Date.parse("2026-09-24T09:00:00Z"), state: null, pushes: 0 }, a = await device(sv), b = await device(sv), c = await device(sv);
  a.K.reminders.add({ title: "Real data" }); a.g().hp = 60; a.K.store.save(); await settleAll(2);
  for (const d of [a, b, c, a]) await d.sync();
  eq([b.now(), c.now()], [a.now(), a.now()], "all three start the same");
  const start = a.now(), log = (d) => { d.K.sessions.log({ type: "quiz", subject: "compsci", metrics: { score: 5, total: 5, kind: "standard" } }); return d.now().map((v, i) => v - start[i]); };
  const got = [log(a), log(b), log(c)]; eq([got[1], got[2]], [got[0], got[0]], "three equal awards"); assert(got[0][0] > 0 && got[0][1] > 0 && got[0][2] > 0, "each paid gold, XP and HP");
  for (const d of [a, b, c, a, b]) await d.sync();
  const want = start.map((v, i) => v + 3 * got[0][i]);
  eq([a.now(), b.now(), c.now()], [want, want, want], "all three amounts, on every device");
  /* two days missed; each device ticks them before it hears from the others */
  for (const d of [a, b, c]) { d.g().lastTick = "2026-09-22"; d.K.store.save(); }
  await settleAll(2); for (const d of [a, b, c, a, b]) await d.sync();
  const before = a.now(); for (const d of [a, b, c]) d.K.governor.tick(); await settleAll(4);
  eq(b.now()[2], before[2] - 30, "each device lost 30 HP by itself"); eq(Object.keys(b.g().hpLost).sort(), ["2026-09-22:day", "2026-09-23:day"], "named by the day");
  log(b); const paid = b.now()[2] - (before[2] - 30);
  for (const d of [a, b, c, a, b]) await d.sync();
  eq([a.now()[2], b.now()[2], c.now()[2]], [1, 1, 1].map(() => before[2] - 30 + paid), "30 HP between them, and b's pay kept");
  const p = sv.pushes, same = a.now(); for (const d of [a, b, c]) await d.sync(); eq([sv.pushes, a.now()], [p, same], "a sync with no news moves and sends nothing");
});
step("H2 · a device left open overnight does not take a day twice; the 7-day bonus is one", async () => {
  const from = apps.length, sv = { clock: Date.parse("2026-09-24T09:00:00Z"), state: null, pushes: 0 }, a = await device(sv), b = await device(sv), on = (d, day) => { d.K.srs.todayISO = () => day; };
  a.K.reminders.add({ title: "Real data" }); a.g().hp = 90; a.g().lastTick = "2026-09-22"; a.K.store.save(); await settleAll(2);
  for (const d of [a, b, a]) await d.sync();
  for (const d of [a, b]) { d.g().hp = 90; d.g().lastTick = "2026-09-22"; d.g().hpLost = {}; d.K.store.save(); } await settleAll(2); for (const d of [a, b, a]) await d.sync();
  const hp = a.g().hp; on(a, "2026-09-23"); a.K.governor.tick(); await settleAll(3); eq([a.g().hp, a.g().lastTick], [hp - 15, "2026-09-23"], "a ticks the 23rd offline");
  b.K.governor.tick(); await settleAll(3); await b.sync(); eq(b.g().hp, hp - 30, "b ticks the 24th and syncs");
  on(a, "2026-09-24"); await a.sync(); a.K.governor.tick(); await settleAll(3); await a.sync(); await b.sync(); eq([a.g().hp, b.g().hp], [hp - 30, hp - 30], "two missed days, 30 HP");
  for (const d of [a, b]) { d.K.store.transact(() => { for (let i = 1; i <= 6; i++) d.K.store.state.sessions.push({ id: 1000 + i, ts: Date.parse("2026-09-24T09:00:00Z") - i * 864e5, date: d.K.srs.addDays("2026-09-24", -i), type: "quiz", subject: "compsci", metrics: {}, award: { xp: 1, gold: 1 } }); }); } await settleAll(3);
  for (const d of [a, b, a]) await d.sync();
  const gold = a.g().gold, quiz = (d) => { d.K.sessions.log({ type: "quiz", subject: "compsci", metrics: { score: 5, total: 5, kind: "standard" } }); return d.g().gold - gold; }, alone = quiz(a); eq(quiz(b), alone, "each was paid the bonus");
  for (const d of [a, b, a]) await d.sync(); eq([a.g().gold - gold, b.g().gold - gold], [2 * alone - 7, 2 * alone - 7], "one bonus between them"); apps.splice(from);
});
step("H3 · clocks a day apart, and an Undo pressed after the entry was given a new number", async () => {
  const from = apps.length, pair = async () => { const sv = { clock: Date.parse("2026-09-24T09:00:00Z"), state: null, pushes: 0 }, p = [await device(sv), await device(sv)]; p[0].K.reminders.add({ title: "Real data" }); p[0].g().hp = 90; p[0].K.store.save(); await settleAll(2); for (const d of [p[0], p[1], p[0]]) await d.sync(); return p; };
  let [a, b] = await pair(); a.K.srs.todayISO = () => "2026-09-24"; b.K.srs.todayISO = () => "2026-09-25";
  for (const d of [a, b]) { d.K.governor.tick(); await settleAll(3); await d.sync(); } const hp = b.g().hp;
  for (let i = 0; i < 3; i++) for (const d of [a, b]) { await d.sync(); d.K.governor.tick(); await settleAll(3); await d.sync(); }
  eq([a.g().hp, b.g().hp], [hp, hp], "each day is lost once, however often they sync");
  [a, b] = await pair(); const rem = a.K.reminders.add({ title: "Buy milk" }); await settleAll(2); await a.sync(); await b.sync(); const was = a.now();
  b.K.sessions.log({ type: "quiz", subject: "compsci", metrics: { score: 5, total: 5, pct: 100, kind: "standard" } }); await settleAll(2); const quiz = b.now().map((x, i) => x - was[i]); await b.sync();
  const res = a.K.reminders.completeUndoable(rem.id, true); await settleAll(2); await a.sync(); res.undo(); await settleAll(2);
  eq(a.now(), was.map((x, i) => x + quiz[i]), "the tick goes back, the other device's quiz stays"); apps.splice(from);
});
step("I · the record of what was lost", async () => {
  const g = one.g(), K = one.K; g.hp = 20; g.hpLost = { "2026-01-01:day": 15, "2026-09-01:day": 15 }; g.lastTick = "2026-09-22"; K.governor.tick(); await settleAll(3);
  eq([g.hp, g.hpLost], [0, { "2026-09-01:day": 15, "2026-09-22:day": 15, "2026-09-23:day": 5 }], "what was really lost, and nothing over 120 days old");
  g.hp = 50; K.governor.drainHp(2, "focus:f1@7"); K.governor.drainHp(2, "focus:f1@7"); eq([g.hp, g.hpLost["2026-09-24:focus:f1@7"]], [46, 4], "a session's distractions add up under one name");
});

(async () => {
  let failed = 0;
  one = await device(); M = one.K.cloudmerge.merge;
  for (const [name, fn] of steps) { try { await fn(); console.log("  ok  " + name); } catch (e) { failed++; console.error("FAIL  " + name + "\n      " + (e.stack || e).toString().split("\n").slice(0, 3).join("\n      ")); } }
  console.log("smoke281: " + (failed ? failed + " FAILED" : "PASS — " + steps.length + " steps"));
  process.exit(failed ? 1 : 0);
})();

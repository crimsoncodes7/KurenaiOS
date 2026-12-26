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
         on another day, or two different ones, are two.
     G · 3,000 random histories against a plain list of what happened, merged both ways
         round, and the two devices agree after the next sync.
     H · WHOLE DEVICES: equal pay, a missed day on both, then three devices, through the
         real tick, ledger, shop and sync; and nothing moves on a sync with no news.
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

/* Kurenai OS — smoke260.test.js
   Handwriting sync settles (invariant 136, 22 December 2026). The cloud
   showed 125,000 uploads to kos_ink in six days from one account: Postgres
   jsonb hands an object back with its keys in another order, the engine
   compared records as text, so a notebook's row always looked changed; and
   what a sync wrote asked for the next sync.

   The fake cloud here is a jsonb one: keys come back shortest first, then
   alphabetical, as Postgres stores them.

     A · SAME is by what a record holds: key order, a key left out and a
         key that is undefined are no change; a value, a type, a length or
         an extra key is.
     B · ONE DEVICE: pages are sent once, and no later cycle sends, pulls
         or writes anything, or announces a change.
     C · THE TIMERS: with the 20-second timer running, writing starts one
         sync and it stops; a sync's own writes start none; writing during
         a sync is sent by one more after it.
     D · TWO DEVICES settle after: strokes on both, a reorder, a title and
         a paper changed on one, and a title changed on both. The device
         that changed nothing takes the change.
     E · A page one device no longer holds does not make the two rewrite
         the notebook's order in turn, and is not deleted by it.

   Run: node tools/smoke260.test.js                                        */
"use strict";
const { boot } = require("./lib/app-harness");
const steps = [];
const step = (n, f) => steps.push([n, f]);
const assert = (c, m) => { if (!c) throw new Error(m); };
const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); };
const cb = (fn) => new Promise((ok, no) => fn((e, v) => (e ? no(e) : ok(v))));
const st = (id, x) => ({ id, k: "pen", role: "ink", w: 1, p: [x * 10, 100, 0, 0, x * 10 + 500, 100, 0, 8] });
const copy = (v) => JSON.parse(JSON.stringify(v));
const jsonb = (v) => Array.isArray(v) ? v.map(jsonb) : v && typeof v === "object"
  ? Object.fromEntries(Object.keys(v).sort((a, b) => a.length - b.length || (a < b ? -1 : 1)).map((k) => [k, jsonb(v[k])])) : v;

/* one kos_ink table for every device */
function table() {
  const rows = {};
  const t = { rows, sent: 0, calls: 0, n: 0, hold: null };
  t.stamp = () => new Date(Date.parse("2026-12-22T10:00:00Z") + (++t.n) * 1000).toISOString();
  t.api = {
    since(iso, off, done) { done(null, copy(Object.values(rows).filter((r) => !iso || r.updated_at > iso).sort((a, b) => (a.updated_at < b.updated_at ? -1 : 1)).slice(off, off + 300))); },
    upsert(list, done) {
      t.calls++;
      list.forEach((r) => { t.sent++; rows[r.id] = Object.assign({}, r, { data_json: jsonb(copy(r.data_json)), updated_at: t.stamp() }); });
      if (t.hold) t.hold(() => done(null)); else done(null);
    }
  };
  return t;
}
async function device(t, opts) {
  const app = await boot(Object.assign({ clock: "2026-12-22T10:00:00" }, opts));
  await app.settle();
  const K = app.KOS;
  K.cloud.signedIn = () => true; K.cloud.userId = () => "u1";
  K.inkSync._setCloudApi(t.api);
  return { app, K, I: K.ink, sync: () => cb((d) => K.inkSync.syncCloud(d)) };
}
/* sync both in turn until neither sends; how many rounds that took */
async function settleBoth(a, b, max) {
  for (let i = 1; i <= (max || 6); i++) {
    const x = await a.sync(), y = await b.sync();
    if (!x.pushed && !y.pushed) return i;
  }
  throw new Error("two devices still sending after " + (max || 6) + " rounds");
}
const DOC = "topic:compsci:4.2.1.3";

let S;
step("A · a record is compared by what it holds", async () => {
  const t = table(), d = await device(t);
  S = d.K.inkSync;
  const r = { key: "k", pages: ["a", "b"], paper: "lined", title: null, at: 5, meta: { x: 1, longer: [1, { z: 1, a: 2 }] } };
  assert(JSON.stringify(jsonb(r)) !== JSON.stringify(r), "the fake cloud does reorder keys");
  assert(S.same(r, jsonb(r)), "another key order is no change");
  assert(S.same({ a: 1, b: undefined }, { a: 1 }) && S.same({ a: 1 }, { b: undefined, a: 1 }), "undefined is a key left out");
  assert(S.same([NaN, 1], [null, 1]), "a number JSON cannot hold comes back null");
  [[{ a: 1 }, { a: 2 }], [{ a: 1 }, { a: 1, b: 2 }], [{ a: 1, b: 2 }, { a: 1 }], [[1, 2], [2, 1]], [[1], [1, 2]], [[], {}], [null, {}], [1, "1"], [{ a: null }, { b: null }]]
    .forEach(([x, y]) => assert(!S.same(x, y), "different: " + JSON.stringify([x, y])));
});

step("B · one device: sent once, then silence", async () => {
  const t = table(), d = await device(t);
  for (let i = 0; i < 3; i++) await cb((x) => d.I.addPage("topic:compsci:4." + i, { paper: "lined", items: [st("s" + i, 10)] }, x));
  let ev = 0; d.app.window.addEventListener("kos-ink", () => ev++);
  eq((await d.sync()).pushed, 6, "three pages and three docs");
  for (let i = 0; i < 5; i++) {
    const o = await d.sync();
    eq([o.pushed, o.pulled, ev], [0, 0, 0], "cycle " + (i + 2) + " sends, pulls and announces nothing");
  }
  eq(t.sent, 6, "each row once");
  await cb((x) => d.I.setDocMeta("topic:compsci:4.1", { title: "Mine" }, x));
  eq([(await d.sync()).pushed, (await d.sync()).pushed], [1, 0], "a real change is sent, once");
});

step("C · the timers stop", async () => {
  const t = table(), d = await device(t, { longTimers: true });
  await cb((x) => d.I.addPage(DOC, { paper: "lined", items: [st("a", 10)] }, x));
  let runs = 0; const since = t.api.since;
  t.api.since = (i, o, done) => { runs++; since(i, o, done); };
  for (let i = 0; i < 5; i++) await d.app.settle();
  assert(runs >= 1 && runs <= 3, "writing starts a sync and it stops: " + runs + " runs");
  eq(t.sent, 2, "the page and its doc, once");
  /* another device's stroke arrives: this device writes it, and starts nothing */
  const pid = d.I.doc(DOC).pages[0], row = t.rows[pid];
  row.data_json.items.push(st("far", 60)); row.updated_at = t.stamp();
  runs = 0;
  eq((await d.sync()).pulled, 1, "it arrives");
  for (let i = 0; i < 5; i++) await d.app.settle();
  eq([runs, t.sent], [1, 2], "a sync's own writes start no sync");
  /* strokes saved while a sync is on its way */
  const pg = await cb((x) => d.I.getPage(pid, x));
  pg.items = pg.items.concat([st("b", 20)]);
  await cb((x) => d.I.savePage(copy(pg), x));
  let go; t.hold = (f) => { go = f; };
  const first = d.sync();
  while (!go) await new Promise((r) => setImmediate(r));
  pg.items = pg.items.concat([st("c", 30)]);
  await cb((x) => d.I.savePage(copy(pg), x));
  eq((await d.sync()).skipped, true, "a second run waits");
  t.hold = null; go(); await first;
  for (let i = 0; i < 5; i++) await d.app.settle();
  eq(t.rows[pid].data_json.items.map((x) => x.id).sort(), ["a", "b", "c", "far"], "and is made after it");
  eq(d.app.errors, [], "errors");
});

step("D · two devices settle, and a change crosses", async () => {
  const t = table(), a = await device(t), b = await device(t, { seed: 7 });
  await cb((x) => a.I.addPage(DOC, { paper: "lined", items: [st("a1", 10)] }, x));
  await cb((x) => a.I.addPage(DOC, { paper: "lined", items: [st("a2", 10)] }, x));
  await settleBoth(a, b);
  const [p1, p2] = a.I.doc(DOC).pages;
  eq(b.I.doc(DOC).pages, [p1, p2], "the notebook arrives");
  /* strokes on both */
  for (const [d, id] of [[a, "a3"], [b, "b3"]]) {
    const p = await cb((x) => d.I.getPage(p1, x));
    p.items = p.items.concat([st(id, 40)]);
    await cb((x) => d.I.savePage(p, x));
  }
  await settleBoth(a, b);
  for (const d of [a, b]) eq((await cb((x) => d.I.getPage(p1, x))).items.map((x) => x.id).sort(), ["a1", "a3", "b3"], "both strokes on both");
  /* a reorder on one */
  await cb((x) => a.I.movePage(DOC, 0, 1, x));
  await settleBoth(a, b);
  eq([a.I.doc(DOC).pages, b.I.doc(DOC).pages], [[p2, p1], [p2, p1]], "the new order reaches the other device");
  /* a title and a paper on one, then the title taken off */
  await cb((x) => b.I.setDocMeta(DOC, { title: "Traces", paper: "dotted" }, x));
  await settleBoth(a, b);
  eq([a.I.doc(DOC).title, a.I.doc(DOC).paper], ["Traces", "dotted"], "the title and the paper too");
  await cb((x) => a.I.setDocMeta(DOC, { title: null }, x));
  await settleBoth(a, b);
  eq([a.I.doc(DOC).title, b.I.doc(DOC).title], [undefined, undefined], "a title taken off stays off");
  /* a title on both: one of the two, the same on both */
  await cb((x) => a.I.setDocMeta(DOC, { title: "One" }, x));
  await cb((x) => b.I.setDocMeta(DOC, { title: "Two" }, x));
  await settleBoth(a, b);
  assert(/^(One|Two)$/.test(a.I.doc(DOC).title) && a.I.doc(DOC).title === b.I.doc(DOC).title, "both devices agree: " + a.I.doc(DOC).title + " / " + b.I.doc(DOC).title);
  /* a page added on each and one deleted */
  await cb((x) => a.I.addPage(DOC, { paper: "lined", items: [st("a9", 10)] }, x));
  await cb((x) => b.I.addPage(DOC, { paper: "lined", items: [st("b9", 10)] }, x));
  await cb((x) => a.I.deletePage(DOC, p2, x));
  await settleBoth(a, b);
  eq([a.I.doc(DOC).pages.length, a.I.doc(DOC).pages], [3, b.I.doc(DOC).pages], "the same three pages in the same order");
  assert(a.I.doc(DOC).pages.indexOf(p2) < 0, "the deleted page is gone");
  eq([a.app.errors, b.app.errors], [[], []], "errors");
});

step("E · a page only one device holds", async () => {
  const t = table(), a = await device(t), b = await device(t, { seed: 7 });
  await cb((x) => a.I.addPage(DOC, { paper: "lined", items: [st("a1", 10)] }, x));
  await cb((x) => a.I.addPage(DOC, { paper: "lined", items: [st("a2", 10)] }, x));
  await settleBoth(a, b);
  const p2 = a.I.doc(DOC).pages[1];
  /* deleted on b, and its tombstone overwritten by a copy a sent at the same moment */
  const row = copy(t.rows[p2]);
  await cb((x) => b.I.deletePage(DOC, p2, x));
  await b.sync();
  t.rows[p2] = Object.assign(row, { updated_at: t.stamp() });
  await settleBoth(a, b);
  assert(a.I.doc(DOC).pages.indexOf(p2) >= 0 && !t.rows[p2].deleted, "the device that holds it keeps it");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + (e && e.stack || e)); }
  }
  console.log("\n" + "=".repeat(30));
  if (failed) { console.log("SMOKE260 FAIL — " + failed + " step(s)"); process.exit(1); }
  console.log("SMOKE260 PASS — handwriting sync settles (" + steps.length + " steps).");
  process.exit(0);
})();

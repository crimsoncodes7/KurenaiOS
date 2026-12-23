/* Kurenai OS — smoke266.test.js
   Japanese's lessons load on first use (invariant 168; the bundle content-ja).

   The kana (js/data/ja.js) stay at boot; every later unit's items (js/data/ja-*.js) and every
   lesson's pages (js/data/content/ja-*.js) ride content-ja. js/data/lazy-index.js keeps the
   lessons, units and checkpoints whole, each lesson's page count and the lines it voices. One
   account with work in both stages is booted twice, eager and lazy, and the two must agree.

     A · WHAT IS AT BOOT. No later unit's file and no lesson page; the index holds a row for every
         lesson and none of an item's words.
     B · THE SAME FIGURES before the bundle is in: spine, evidence, locks, unit and checkpoint
         states, stats, the due queue, the day's plan, the timeline, badges and goals: eager =
         lazy, nothing fetched, nothing read early, the same saved state.
     C · THE REAL THING TAKES THE STAND-IN'S PLACE: units once and in order, the same lessons,
         items and checkpoints, no stand-in left, the same figures again.
     D · EVERY PAGE OPENED COLD (the desk's pages, a kana lesson, a later lesson, a review run)
         shows the eager boot's words with nothing read early.
     E · THE ASSISTANT'S ja_lesson reads the items' words from a cold start.

   Run: node tools/smoke266.test.js                                        */
"use strict";
const fs = require("fs");
const path = require("path");
const { boot } = require("./lib/app-harness");
const { dump } = require("./lib/lazy-fixture");

const ROOT = path.join(__dirname, "..");
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + String(JSON.stringify(a)).slice(0, 500) + ", want " + String(JSON.stringify(b)).slice(0, 500)); }
function diff(a, b, p, out) {
  if (out.length > 12 || a === b) return;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== "object") { out.push(p + ": " + String(JSON.stringify(a)).slice(0, 90) + " ≠ " + String(JSON.stringify(b)).slice(0, 90)); return; }
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], p + "." + k, out);
}
const same = (a, b, m) => { const out = []; diff(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), "", out); eq(out, [], m); };
const B = "content-ja";
const mainText = (app) => app.document.getElementById("main").textContent.replace(/\s+/g, " ").trim();
const waiting = (app) => app.document.querySelector("[data-ui='lazy.wait']");
const missList = (app) => app.lazy.misses.map((m) => m.split("\n").slice(0, 5).join(" < "));
const settle = async (app, n) => { for (let i = 0; i < (n || 3); i++) await app.settle(); };
const units = (app) => [].concat(...app.window.KOS_JA.STAGES.map((s) => s.units));

async function seed() {
  const { IDBFactory } = require("fake-indexeddb");
  const indexedDB = new IDBFactory();
  const app = await boot({ indexedDB });
  await settle(app);
  const K = app.KOS, J = K.ja, st = K.store.state, day = K.srs.todayISO();
  const right = (id) => J.lesson(id).items.map((k) => ({ key: k + "|R", verdict: "correct" }));
  const finish = (id) => {
    J.startLesson(id);
    J.content(id).pages.forEach((_, i) => J.markPage(id, i));
    J.linesOf(id).forEach((t) => J.markHeard(id, t));
    J.finishLesson(id, right(id));
  };
  const us = units(app);
  us.slice(0, 3).forEach((u) => { u.lessons.forEach(finish); J.recordCheckpoint(u.checkpoint, { R: 1, W: 1, L: 1 }); });
  /* the fourth unit: one lesson done, one part read, some of its lines heard */
  finish(us[3].lessons[0]);
  J.startLesson(us[3].lessons[1]);
  J.markPage(us[3].lessons[1], 0); J.markPage(us[3].lessons[1], 1);
  J.linesOf(us[3].lessons[1]).slice(0, 3).forEach((t) => J.markHeard(us[3].lessons[1], t));
  Object.keys(st.japanese.facets).forEach((k, i) => {
    const f = st.japanese.facets[k];
    f.reps = 1 + (i % 4); f.s = [1, 5, 12, 40][i % 4]; f.d = 5; f.lapses = i % 6; f.last = K.srs.addDays(day, -5); f.firstAt = K.srs.addDays(day, -(i % 27)); f.due = K.srs.addDays(day, (i % 9) - 2);
  });
  ["ja-facets", "ja-kana-held", "ja-words-stable"].forEach((t) => { if (K.goals.typeDef(t)) K.goals.add({ type: t, target: 5, title: t }); });
  J.syncAll(); K.store.save();
  await settle(app, 4);
  await K.store.flush();
  eq(app.errors, [], "the account was made clean");
  assert(J.unitState("F1").state === "done" && J.unitState("F2").done === 1 && J.due().length > 10, "the account has work in both stages");
  return { storage: dump(app.window), indexedDB };
}
async function lazyBoot(fx) {
  const app = await boot({ storage: fx.storage, indexedDB: fx.indexedDB, lazy: true, lazyTrace: true });
  await settle(app);
  return app;
}
async function snap(app) {
  const K = app.KOS, W = app.window, J = K.ja, plain = (n) => n && { after: n.after, need: n.need.map((x) => [x.label, x.sub]) };
  const badges = await new Promise((res) => K.achievements.list(res));
  const goals = await new Promise((res) => K.goals.compute((e, x) => res(x)));
  return {
    spine: W.KOS_DATA.ja, leaves: K.hub.LEAVES.ja.map((l) => [l.ref, l.title, l.content]),
    lessons: J.lessons().map((l) => [l, J.evidence(l.id), J.linesOf(l.id), K.store.peekProgress("ja", l.id)]),
    units: units(app).map((u) => [u, J.unitState(u.id), plain(J.lock(u.id)), J.checkpointState(u.checkpoint), plain(J.lock(u.checkpoint))]),
    checkpoints: W.KOS_JA.CHECKPOINTS, stats: J.stats(), due: J.due(), plan: J.planDay(), next: J.nextLesson(), time: J.timeline(), skills: J.skills(),
    produces: Object.keys(K.store.state.japanese.facets).map((k) => J.produces(k.split("|")[0])),
    /* goal-getter counts goals as their own ticker completes them, so it moves with the clock */
    badges: badges.filter((b) => b.id !== "goal-getter").map((b) => [b.id, b.tier, b.value]), goals: goals.map((g) => [g.id, g.current, g.pct])
  };
}

let fx, E, eager;
step("the account", async () => { fx = await seed(); E = await boot({ storage: fx.storage, indexedDB: fx.indexedDB }); await settle(E); eager = await snap(E); });

step("A · the kana at boot, every later item and page in content-ja", async () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), held = {};
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) for (const s of m[2].matchAll(/<script src="([^"]+)">/g)) held[s[1]] = m[1];
  fs.readdirSync(path.join(ROOT, "js/data/content")).filter((f) => /^ja-/.test(f)).forEach((f) => eq(held["js/data/content/" + f], B, f + " rides content-ja"));
  fs.readdirSync(path.join(ROOT, "js/data")).filter((f) => /^ja-[sf]\d/.test(f)).forEach((f) => eq(held["js/data/" + f], B, f + " rides content-ja"));
  const ix = fs.readFileSync(path.join(ROOT, "js/data/lazy-index.js"), "utf8");
  E.KOS.ja.lessons().forEach((l) => assert(ix.includes('["ja:' + l.id + '",'), l.id + " has a row"));
  Object.keys(E.window.KOS_JA.ITEMS).filter((k) => /^g:/.test(k)).forEach((k) => {
    const n = E.window.KOS_JA.ITEMS[k].note; if (n) assert(!ix.includes(JSON.stringify(n).slice(1, 40)), k + "'s note is not in the index");
  });
});

let L;
step("B · the same figures before the bundle is in", async () => {
  L = await lazyBoot(fx);
  assert(!L.KOS.lazy.ready(B), "the bundle is not in");
  const s = await snap(L);
  same(s, eager, "eager = lazy");
  eq(missList(L), [], "nothing read early");
  assert(!L.KOS.lazy.ready(B), "and nothing fetched");
  same(L.KOS.store.state.japanese, E.KOS.store.state.japanese, "the same saved state");
  same(L.KOS.store.state.progress, E.KOS.store.state.progress, "the same progress");
  eq(L.errors, [], "no error");
});

step("C · the real thing takes the stand-in's place", async () => {
  await L.KOS.lazy.need(B); await settle(L);
  eq(units(L).map((u) => u.id), units(E).map((u) => u.id), "each unit once, in order");
  same(L.window.KOS_JA.LESSONS, E.window.KOS_JA.LESSONS, "the lessons");
  same(L.window.KOS_JA.ITEMS, E.window.KOS_JA.ITEMS, "the items");
  E.KOS.ja.lessons().forEach((l) => { assert(!L.KOS.lazy.isStub(L.KOS.ja.content(l.id)), l.id + " is the real one"); same(L.KOS.ja.content(l.id), E.KOS.ja.content(l.id), l.id + "'s pages"); });
  same(await snap(L), eager, "the same figures again");
  eq(L.errors, [], "no error");
});

step("D · every page opened cold shows the eager boot's words", async () => {
  const last = units(E)[units(E).length - 1].lessons;
  const jobs = [["japanese"], ["japanese", { page: "checkpoints" }], ["japanese", { page: "path" }], ["japanese", { page: "review" }], ["japanese", { page: "words" }], ["subject", "ja"],
    ["ref", { subject: "ja", ref: "H2" }], ["ref", { subject: "ja", ref: units(E)[2].lessons[1] }], ["ref", { subject: "ja", ref: last[last.length - 1] }], ["home"], ["review"]];
  for (const [v, a] of jobs) {
    const name = v + " " + (JSON.stringify(a) || "");
    const app = await lazyBoot(fx), e = await boot({ storage: fx.storage, indexedDB: fx.indexedDB });
    await settle(e);
    [app, e].forEach((x) => x.KOS.show(v, a));
    await settle(app, 4); await settle(e, 4);
    assert(!waiting(app), name + " drew");
    const clean = (t) => t.replace(/\d+:\d\d(:\d\d)?/g, "");
    eq(clean(mainText(app)), clean(mainText(e)), name);
    eq(missList(app), [], name + ": nothing read early");
    eq(app.errors, [], name + ": no error");
    app.window.close(); e.window.close();
  }
});

step("E · the Assistant reads a lesson's words from a cold start", async () => {
  const app = await lazyBoot(fx), id = units(E)[2].lessons[0];
  await app.KOS.ai.ready(); await settle(app);
  const ask = (x) => new Promise((res, rej) => x.KOS.ai.tools.execute("ja_lesson", { id }, (e, r) => (e ? rej(new Error(e.error || e.message)) : res(r))));
  const r = await ask(app);
  assert(r.items.length > 3 && r.items.every((x) => x.meaning), "each item has its meaning");
  same(r, await ask(E), "the same answer");
  eq(missList(app), [], "nothing read early");
});

/* a step that never answers empties the event loop: that is a failure, not a pass */
process.exitCode = 1;
(async () => {
  let bad = 0;
  for (const [n, f] of steps) { try { await f(); console.log("  ok   " + n); } catch (e) { bad++; console.log("  FAIL " + n + "\n       " + (e && e.stack ? e.stack.split("\n").slice(0, 4).join("\n       ") : e)); } }
  console.log(bad ? "\nSMOKE266 FAIL — " + bad + " step(s)" : "\nSMOKE266 PASS — Japanese loads on first use (" + steps.length + " steps).");
  process.exit(bad ? 1 : 0);
})();

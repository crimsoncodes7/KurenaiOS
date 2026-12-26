/* Kurenai OS — smoke274.test.js
   "Move to another device": a Focus session put down on one device and
   continued on another (UR-6, invariant 33b; js/modules/focushand.js, the merge
   rules in js/core/cloudmerge.js), on fake devices over one fake cloud.

     A · THERE AND ON. Put down, pulled, continued, finished: one entry, one pay,
         the two devices' work added up; the gap is neither work nor a pause, and
         nothing is logged, paid or charged by the move itself.
     B · NEVER BY ITSELF. A running timer is in no document a push sends; after a
         pull the session on the page is still the one the state saves.
     C · TAKEN BACK by the device that put it down.
     D · THE CLOUD IS READ FIRST. One already continued elsewhere is not started
         again; with no cloud it is refused, even here once it was sent; one never
         sent comes back offline.
     E · A RELOAD on either side: still waiting there, paused here, no offer to
         count the time away.
     F · A SECOND TAB sees it, and only one of the two picks it up.
     G · THE SAME SECOND on two devices: the cloud's first writer keeps it.
     H · ENDED TWICE all the same: the merge keeps the longer entry and one pay,
         whichever device merges.
     I · THE MERGE of the waiting session: taken beats unchanged, a new one beats a
         taken one, two put down apart are both kept, the same on both sides.
     J · END AND LOG IT pays what ending it here would; an unbanked Pomodoro asks
         first, and No leaves it waiting.
     K · REFUSED in words: while a session runs here, a second one put down, a
         reading session, signed out.
     L · THE PAGES: the control on the stage and the live card, the row on Focus and
         Home; drawing them writes nothing.
     M · A BACKUP made while it waited, restored while it runs elsewhere: the merge
         brings the record back, and neither device offers the session again.

   Run: node tools/smoke274.test.js   (needs jsdom, fake-indexeddb) */
"use strict";
const { boot, sharedStorage, fakeLocks } = require("./lib/app-harness");
const fake = require("fake-indexeddb");
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + String(JSON.stringify(a)).slice(0, 500) + ", want " + String(JSON.stringify(b)).slice(0, 500)); }
const clone = (o) => JSON.parse(JSON.stringify(o));
const apps = [];
async function settleAll(n) { for (let i = 0; i < (n || 1); i++) for (const a of apps) await a.settle(); }
async function wait(promise, what) {
  let done = false, val, err;
  promise.then((v) => { done = true; val = v; }, (e) => { done = true; err = e; });
  for (let i = 0; i < 1500 && !done; i++) await settleAll();
  if (!done) throw new Error((what || "a promise") + " never settled");
  if (err) throw err;
  return val;
}

function server() { return { clock: Date.parse("2026-09-24T09:00:00Z"), state: null, down: false }; }
function api(sv) {
  const none = (iso, o, c) => c(null, []);
  const up = (c, fn) => (sv.down ? c(new Error("no network")) : fn());
  return {
    fetchState: (c) => up(c, () => c(null, sv.state ? clone(sv.state) : null)),
    upsertState: (json, expected, c) => up(c, () => {
      if (expected !== null && expected !== undefined) {
        const cur = sv.state ? (sv.state.state_json.__seq || 0) : 0;
        if (expected === 0 ? !!sv.state : cur !== expected) { c(null, null); return; }
      }
      sv.state = { state_json: clone(json), updated_at: new Date(sv.clock += 1000).toISOString() };
      c(null, { updated_at: sv.state.updated_at });
    }),
    fetchMediaSince: none, fetchFilesSince: none, listMediaIds: (o, c) => c(null, []), listFileIds: (o, c) => c(null, []),
    upsertMedia: (rows, c) => c(null, []), upsertFiles: (rows, c) => c(null, []), countMedia: (c) => c(null, 0)
  };
}
let nth = 0;
/* a device (or, over shared stores, a tab). Each has its own clock minute, so
   two devices' sessions never share a start time by accident */
async function device(sv, opts) {
  opts = opts || {};
  const app = await boot(Object.assign({ seed: 500 + nth, clock: "2026-09-24T10:" + String(10 + nth++).padStart(2, "0") + ":00" }, opts));
  apps.push(app);
  const K = app.KOS, d = { app, K, H: K.focusHand, said: [], doc: app.document };
  const toast = K.ui.toast;
  K.ui.toast = function (t) { d.said.push(String(t)); return toast.apply(this, arguments); };
  d.last = () => d.said[d.said.length - 1] || "";
  d.online = (on) => Object.defineProperty(app.window.navigator, "onLine", { value: on, configurable: true });
  d.sync = async () => { await wait(new Promise((r) => K.cloudsync.syncNow(() => r())), "a sync"); await settleAll(4); };
  d.move = async () => { const r = await wait(new Promise((res) => K.focusHand.move(res)), "the move"); await settleAll(4); return r; };
  d.take = async (h, end) => { const r = await wait(new Promise((res) => K.focusHand.take(h || K.focusHand.waiting(), !!end, res)), "the take"); await settleAll(4); return r; };
  d.focus = () => K.store.state.focus;
  d.entries = () => K.sessions.all().filter((e) => e.type === "focus");
  d.pay = () => { const g = K.store.state.governor; return [g.xp, g.gold]; };
  d.q = (ui) => [...app.document.querySelectorAll("[data-ui~='" + ui + "']")];
  d.show = async (v) => { K.show(v); await settleAll(4); };
  d.signIn = () => K.cloudsync._config({ api: api(sv), session: { userId: "u1", email: "a@test" }, quiet: true, pushDebounce: 6e8, minPullGap: 0, bootDelay: 0 });
  if (sv) d.signIn();
  return d;
}
/* two devices that already share an account */
async function pair() {
  const sv = server(), a = await device(sv);
  a.K.reminders.add({ title: "Real data" });
  await a.sync();
  const b = await device(sv);
  await b.sync(); await a.sync();
  return { sv, a, b };
}
const MIN = 60;
async function run(d, mins, cfg) {
  d.K.focus.start(Object.assign({ mode: "stopwatch", subject: "compsci", objective: "Trees" }, cfg));
  await settleAll(2);
  d.K.focus._debugAdvance(mins * MIN);
}

step("A · put down there, continued here, finished once with all the work", async () => {
  const { sv, a, b } = await pair();
  const pay0 = a.pay(), hp0 = a.K.store.state.governor.hp;
  await run(a, 32);
  a.K.focus.addNote("half way");
  const sess = a.K.focus.session(), fid = sess.id + "@" + sess.startedAt;
  eq(await a.move(), true, "moved");
  eq([a.K.focus.state(), a.focus().active], ["idle", null], "the clock stopped here and nothing runs");
  assert(!a.doc.documentElement.hasAttribute("data-focus") && !a.q("focus.stage").length, "the stage is gone");
  /* the page hides: nothing to charge */
  Object.defineProperty(a.doc, "visibilityState", { value: "hidden", configurable: true });
  a.doc.dispatchEvent(new a.app.window.Event("visibilitychange"));
  Object.defineProperty(a.doc, "visibilityState", { value: "visible", configurable: true });
  eq([a.entries().length, a.pay(), a.K.store.state.governor.hp], [0, pay0, hp0], "no entry, no pay, no HP");
  const h = sv.state.state_json.focus.handoff;
  eq([h.fid, h.snap.state, h.snap.pauses, h.snap.distractions, h.snap.tab === undefined, h.from], [fid, "paused", 0, [], true, "computer"], "the cloud holds the session, paused");
  assert(!("active" in sv.state.state_json.focus), "and no running timer");
  assert(/^Session moved/.test(a.last()), "said: " + a.last());

  await b.sync();
  eq(b.K.focus.state(), "idle", "pulling it starts nothing");
  eq(b.H.seconds(b.H.waiting().snap), 32 * MIN, "32 minutes are waiting");
  eq(await b.take(), true, "continued");
  const s = b.K.focus.session();
  eq([b.K.focus.state(), b.K.focus.workSeconds(), s.pauses, s.restores, s.objective, s.notes.length, s.tab], ["paused", 32 * MIN, 0, 0, "Trees", 1, b.K.store.tabId], "paused with its work, notes and no pause counted");
  assert(b.focus().active === s, "it is this device's session");
  assert(!b.q("ui.dialog").length, "no offer to count the time away");
  eq(sv.state.state_json.focus.handoff, null, "nothing waits in the cloud any more");
  b.K.focus.resume(); b.K.focus._debugAdvance(20 * MIN);
  b.app.window.__kosAutoConfirm = true;
  b.K.focus.endComplete();
  await settleAll(3); await b.sync(); await a.sync();
  for (const d of [a, b]) {
    const e = d.entries();
    eq([e.length, e[0].metrics.fid, e[0].dur, e[0].metrics.blocks, e[0].metrics.pauses, e[0].metrics.distractions], [1, fid, 52 * MIN, 5, 0, 0], "one entry of 52 minutes");
    const w = d.K.governor.focusAward({ rule: "blocks", secs: 52 * MIN, pauses: 0 });
    eq([d.pay()[0] - pay0[0], d.pay()[1] - pay0[1]], [e[0].award.xp, e[0].award.gold], "paid once");
    eq([e[0].award.xp, e[0].award.gold - (e[0].award.ms || 0)], [w.xp, w.gold], "for the summed time");
    eq(d.H.waiting(), null, "nothing waits");
  }
});

step("B · a running timer never syncs, and a pull leaves the live session the saved one", async () => {
  const { sv, a, b } = await pair();
  await run(a, 5);
  await a.sync();
  assert(!("active" in a.K.cloudsync._syncableState(a.K.store.state).focus), "not in what a push sends");
  b.K.reminders.add({ title: "From there" }); await b.sync();
  eq([b.K.focus.state(), b.focus().active, b.H.waiting()], ["idle", null, null], "nothing on the other device");
  await a.sync();
  assert(a.K.store.state.reminders.items.some((r) => r.title === "From there"), "the pull landed");
  assert(a.focus().active === a.K.focus.session(), "the session on the page is the one in the state");
  a.K.focus.addNote("after the pull");
  eq(a.focus().active.notes.map((n) => n.text), ["after the pull"], "so what it notes is saved");
});

step("C · taken back on the device that put it down", async () => {
  const { sv, a, b } = await pair();
  await run(a, 12); await a.move();
  eq(await a.take(), true, "taken back");
  eq([a.K.focus.state(), a.K.focus.workSeconds()], ["paused", 12 * MIN], "paused, all of it");
  await b.sync();
  eq(b.H.waiting(), null, "the other device sees nothing waiting");
  a.K.focus.resume(); a.app.window.__kosAutoConfirm = true; a.K.focus.endComplete(); await settleAll(2);
  eq([a.entries().length, a.entries()[0].dur], [1, 12 * MIN], "and it logs once");
});

step("D · the cloud is read first; without it only a session it never heard of comes back", async () => {
  const { sv, a, b } = await pair(), c = await device(sv);
  await run(a, 15); await a.move();
  await b.sync(); await c.sync();
  eq(await c.take(), true, "C continues it");
  const h = b.H.waiting();
  assert(h, "B has not heard");
  eq([await b.take(h), b.K.focus.state()], [false, "idle"], "B does not start it");
  assert(/already continued/.test(b.last()), "said: " + b.last());
  c.K.focus.resume(); c.app.window.__kosAutoConfirm = true; c.K.focus.endComplete(); await settleAll(2); await c.sync();

  await a.sync(); await b.sync();
  await run(a, 11); await a.move(); await b.sync();
  for (const how of ["offline", "unreachable"]) {
    if (how === "offline") { a.online(false); b.online(false); } else { a.online(true); b.online(true); sv.down = true; }
    for (const d of [b, a]) {
      eq([await d.take(), d.K.focus.state(), !!d.H.waiting(), d.focus().active], [false, "idle", true, null], how + ": refused, still waiting");
      assert(/can't reach the cloud/.test(d.last()), "said: " + d.last());
    }
  }
  sv.down = false;
  eq(await a.take(), true, "back online it comes back");
  a.online(false);
  eq(await a.move(), true, "put down offline");
  assert(/once this one is online/.test(a.last()), "said: " + a.last());
  eq([await a.take(), a.K.focus.workSeconds()], [true, 11 * MIN], "never sent, so it comes back offline");
});

step("E · a reload in between, on either side", async () => {
  const sv = server();
  const la = sharedStorage(), ia = new fake.IDBFactory(), lb = sharedStorage(), ib = new fake.IDBFactory();
  const a = await device(sv, { localStorage: la, indexedDB: ia });
  a.K.reminders.add({ title: "Real data" }); await a.sync();
  const b = await device(sv, { localStorage: lb, indexedDB: ib }); await b.sync();
  await run(a, 25); await a.move(); await b.sync();
  const a2 = await device(sv, { localStorage: la, indexedDB: ia });
  eq([a2.K.focus.state(), a2.H.seconds(a2.H.waiting().snap)], ["idle", 25 * MIN], "reloaded where it was put down: still waiting");
  await b.take(); b.K.focus.resume(); b.K.focus._debugAdvance(5 * MIN);
  b.app.window.dispatchEvent(new b.app.window.Event("pagehide")); await settleAll(2);
  const b2 = await device(sv, { localStorage: lb, indexedDB: ib });
  eq([b2.K.focus.state(), b2.K.focus.workSeconds()], ["paused", 30 * MIN], "reloaded where it runs: paused with all of it");
  assert(!b2.q("ui.dialog").length, "nothing offered");
  await a2.sync();
  eq([a2.H.waiting(), a2.K.focus.state()], [null, "idle"], "and it waits nowhere");
});

step("F · a second tab sees it; one of the two picks it up", async () => {
  const sv = server(), ls = sharedStorage(), idb = new fake.IDBFactory(), locks = fakeLocks(), shared = { localStorage: ls, indexedDB: idb, locks };
  const a = await device(sv, shared); a.K.reminders.add({ title: "Real data" }); await a.sync();
  const b = await device(sv, shared);
  const tell = async () => { for (let i = 0; i < 6; i++) { await settleAll(2); ls.deliver(); } };
  await tell(); await run(a, 14); await tell();
  eq(b.H.offered(), false, "the other tab has no session to move");
  await a.move(); await tell();
  assert(b.H.waiting(), "but sees the one put down");
  const both = [a, b].map((d) => new Promise((r) => d.H.take(d.H.waiting(), false, r)));
  const got = [await wait(both[0]), await wait(both[1])]; await tell();
  eq(got.filter(Boolean).length, 1, "one tab has it: " + JSON.stringify(got));
  eq([a, b].filter((d) => d.K.focus.session()).length, 1, "one session on this device");
  const has = got[0] ? a : b, not = got[0] ? b : a;
  eq([has.K.focus.workSeconds(), not.H.waiting()], [14 * MIN, null], "with its work, and nothing waits");
  has.app.window.__kosAutoConfirm = true; has.K.focus.resume(); has.K.focus.endComplete(); await tell();
  eq([a.entries().length, b.entries().length], [1, 1], "one entry");
});

let race;
step("G · picked up in the same second on two devices", async () => {
  const { sv, a, b } = await pair(), c = await device(sv);
  await run(a, 21); await a.move(); await b.sync(); await c.sync();
  /* B has read the cloud; before it writes, C takes the session whole */
  const real = b.K.cloudsync.cycleNow; let first = true;
  b.K.cloudsync.cycleNow = (cb) => real((e, s) => {
    if (!first || !s) { cb(e, s); return; }
    first = false; c.H.take(c.H.waiting(), false, (r) => { race = r; cb(e, s); });
  });
  eq(await b.take(), false, "B gives way");
  b.K.cloudsync.cycleNow = real;
  eq([race, c.K.focus.state(), b.K.focus.state(), b.focus().active, b.H.waiting()], [true, "paused", "idle", null, null], "C has it, B has nothing");
  assert(/picked this session up first/.test(b.last()), "said: " + b.last());
  await c.sync();
  eq([c.K.focus.workSeconds(), b.entries().length], [21 * MIN, 0], "no work lost, none logged");
});

step("H · ended on two devices all the same: one entry, one pay", async () => {
  const { a } = await pair(), M = a.K.cloudmerge.merge;
  const doc = (secs, id, g) => ({ sessions: [{ id: 1, ts: 5, type: "todo", metrics: {} }].concat(secs ? [{ id, ts: 1000 + secs, type: "focus", dur: secs, metrics: { fid: "f1@7" }, award: { xp: secs / 10, gold: secs / 100, hp: 1 } }] : []),
    governor: { gold: 100 + (g || 0) + (secs || 0) / 100, xp: 500 + (secs || 0) / 10, hp: 50 + (secs ? 1 : 0) } });
  const base = doc(0);
  for (const [l, r] of [[3000, 1800], [1800, 3000]]) {
    const out = M(base, doc(l, 2, 7), doc(r, 3)).doc;
    eq([out.sessions.filter((e) => e.metrics.fid).map((e) => e.dur), out.governor], [[3000], { gold: 137, xp: 800, hp: 51 }], "the longer one, paid once, and this device's other 7 gold kept");
  }
  const same = M(base, doc(1200, 2), doc(1200, 2)).doc;
  eq([same.sessions.length, same.governor.gold], [2, 112], "the same entry on both sides is one, untouched");
  const old = doc(1200, 2), two = clone(old);
  two.sessions.push(Object.assign(clone(two.sessions[1]), { id: 9 }));
  eq(M(old, two, clone(old)).doc.sessions.length, 3, "an entry both sides already agreed on is left alone");
});

step("I · the waiting session merges as one value, and no work vanishes", async () => {
  const { a } = await pair(), M = a.K.cloudmerge.merge;
  const h = (id, at) => ({ id, fid: id + "@1", snap: { id, workAccum: at }, from: "iPad", at });
  const m = (b, l, r) => { const o = M({ focus: { handoff: b } }, { focus: { handoff: l } }, { focus: { handoff: r } }).doc.focus.handoff; const ids = []; for (let x = o; x; x = x.next) ids.push(x.id); return ids; };
  eq(m(h("x", 1), null, h("x", 1)), [], "taken here");
  eq(m(h("x", 1), h("x", 1), null), [], "taken there");
  eq([m(h("x", 1), null, h("y", 2)), m(h("x", 1), h("y", 2), null)], [["y"], ["y"]], "a new one beats a taken one");
  eq([m(null, h("x", 1), h("y", 2)), m(null, h("y", 2), h("x", 1))], [["x", "y"], ["x", "y"]], "both kept, the older first, on either side");
  const both = Object.assign(h("x", 1), { next: h("y", 2) });
  eq([m(both, h("y", 2), Object.assign(h("x", 1), { next: h("y", 2) })), m(both, h("y", 2), h("x", 1))], [["y"], []], "each is taken on its own");
  eq(M({}, { focus: { taken: { id: "x", by: "me" } } }, { focus: { taken: { id: "x", by: "them" } } }).doc.focus.taken.by, "them", "who took it: the cloud's word");
  /* the row walks the list */
  a.focus().handoff = both; const s = { mode: "stopwatch", phase: "work", state: "paused", startedAt: 1 };
  Object.assign(both.snap, s); Object.assign(both.next.snap, s);
  await a.take(); a.app.window.__kosAutoConfirm = true; a.K.focus.endComplete(); await settleAll(2);
  eq(a.H.waiting().id, "y", "the second waits its turn");
});

step("J · End and log it pays what ending it here would", async () => {
  const { a, b } = await pair(), solo = await device(null);
  for (const d of [a, b, solo]) d.app.window.__kosAutoConfirm = true;
  await run(solo, 32); solo.K.focus.endComplete(); await settleAll(2);
  await run(a, 32); await a.move(); await b.sync();
  await wait(new Promise((r) => b.H.log(b.H.waiting(), r))); await settleAll(3);
  const e = b.entries()[0], w = solo.entries()[0];
  eq([b.entries().length, e.dur, e.award, e.metrics.ended, e.metrics.complete, e.date], [1, w.dur, w.award, w.metrics.ended, w.metrics.complete, b.K.srs.todayISO()], "the same entry and pay, dated today");
  eq([b.K.focus.state(), b.H.waiting(), b.doc.documentElement.hasAttribute("data-focus")], ["idle", null, false], "nothing left running or waiting");
  /* an unbanked Pomodoro: End early asks first */
  await a.sync(); await run(a, 10, { mode: "pomodoro", workMin: 25, breakMin: 5 }); await a.move(); await b.sync();
  b.app.window.__kosAutoConfirm = false;
  b.H.log(b.H.waiting()); await settleAll(2);
  let dlg = b.q("ui.dialog")[0];
  assert(dlg && /forfeited/.test(dlg.textContent), "it says what it costs");
  [...dlg.querySelectorAll("button")].find((x) => /Cancel/.test(x.textContent)).click(); await settleAll(3);
  eq([b.entries().length, !!b.H.waiting()], [1, true], "No leaves it waiting");
  b.app.window.__kosAutoConfirm = true;
  await wait(new Promise((r) => b.H.log(b.H.waiting(), r))); await settleAll(3);
  const p = b.entries()[1];
  eq([p.dur, p.award, p.metrics.complete, p.metrics.ended], [10 * MIN, { xp: 0, gold: 0 }, false, "early"], "logged, the award forfeited as here");
});

step("K · refused, in words", async () => {
  const { a, b } = await pair();
  await run(a, 12); await a.move(); await b.sync();
  await run(b, 3);
  const live = b.K.focus.session();
  b.H.take(b.H.waiting()); await settleAll(3);
  assert(/already running on this device/.test(b.last()) && b.K.focus.session() === live && b.H.waiting(), "not while one runs here: " + b.last());
  b.H.move(); await settleAll(3);
  assert(/already waiting/.test(b.last()) && b.K.focus.session() === live, "not a second one: " + b.last());
  b.app.window.__kosAutoConfirm = true; b.K.focus.endComplete(); await settleAll(2);
  assert(b.H.waiting(), "a new session beside a waiting one is fine, and it still waits");
  b.K.focus.start({ kind: "reading", workMin: 30 }); await settleAll(2);
  eq([b.H.offered(), b.H.button()], [false, null], "a reading session is not offered");
  b.K.focus.endEarly({ confirmed: true });
  /* signed out here, and not this device's own: it may be running elsewhere */
  b.K.cloudsync._config({ session: null });
  eq([await b.take(), b.K.focus.state(), !!b.H.waiting()], [false, "idle", true], "another device's is refused signed out");
  const solo = await device(null); await run(solo, 5);
  eq([solo.H.offered(), solo.q("focus.move").length], [false, 0], "signed out it is not offered");
});

step("L · the pages, and a render that writes nothing", async () => {
  const { a, b } = await pair();
  await b.show("focus"); eq(b.q("focus.waiting").length, 0, "nothing waiting, no row");
  await run(a, 32);
  const btn = a.q("focus.move").find((x) => x.closest("[data-ui~='focus.stage']"));
  assert(btn && btn.getAttribute("aria-label") === "Move to another device", "on the stage");
  a.K.show("focus"); a.q("focus.minimise")[0].click(); await settleAll(3);
  const live = a.q("focus.move").find((x) => x.closest("[data-ui~='focus.live']"));
  assert(live, "on the live card"); live.click(); await settleAll(30);
  assert(a.H.waiting() && /put down here/.test(a.q("focus.waiting-facts")[0].textContent), "the row says where: " + (a.q("focus.waiting-facts")[0] || {}).textContent);
  await b.sync(); await settleAll(4);
  eq(b.q("focus.waiting-facts").map((x) => x.textContent), ["32 min so far · from your computer · Trees"], "the pull drew it on the open Focus page");
  await b.show("home");
  assert(b.q("home.next")[0].querySelector("[data-ui~='focus.waiting']"), "and in Home's Focus card");
  const before = JSON.stringify(b.K.store.state);
  await b.show("home"); b.K.rerender(); await settleAll(2);
  eq(JSON.stringify(b.K.store.state) === before, true, "drawing it writes nothing");
  const menu = b.q("focus.waiting")[0].querySelector("[data-ui~='ui.menu-button']"); menu.click(); await settleAll(1);
  eq(b.q("ui.menu-item").map((x) => x.textContent), ["End and log it"], "its menu"); b.K.ui.closeMenu();
  b.q("focus.continue")[0].click(); await settleAll(30);
  eq([b.K.focus.state(), b.doc.documentElement.getAttribute("data-focus"), b.K.focus.workSeconds()], ["paused", "stage", 32 * MIN], "Continue here opens the stage, paused");
  await b.show("home"); eq(b.q("focus.waiting").length, 0, "and the row is gone");
  for (const x of apps) eq(x.errors, [], "no page errors");
});

step("M · a restored backup does not bring back a session already picked up", async () => {
  const { sv, a, b } = await pair();
  await run(a, 20); await a.move(); await b.sync();
  const text = JSON.stringify(await wait(new Promise((res, rej) => a.K.store.snapshotFull((e, v) => (e ? rej(e) : res(v))))));
  await b.take(); b.K.focus.resume(); await a.sync();
  await wait(new Promise((res, rej) => a.K.store.importFull(new a.app.window.Blob([text], { type: "application/json" }), (e) => (e ? rej(e) : res()))));
  await a.sync(); await a.sync(); await b.sync();
  assert(sv.state.state_json.focus.handoff, "the merge without an ancestor kept the record");
  eq([a.H.waiting(), b.H.waiting(), b.K.focus.state()], [null, null, "running"], "but it waits nowhere: it runs on the other device");
  eq([await a.take(a.focus().handoff), a.K.focus.state()], [false, "idle"], "nor can it be picked up");
  await run(a, 11); eq(await a.move(), true, "and a new one can be put down"); await b.sync();
  eq(b.H.seconds(b.H.waiting().snap), 11 * MIN, "which waits");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    apps.length = 0;
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e.stack || e).split("\n").slice(0, 5).join("\n       ")); }
  }
  console.log("\nsmoke274: " + (failed ? failed + " of " + steps.length + " step(s) failed" : "PASS — " + steps.length + " steps"));
  process.exit(failed ? 1 : 0);
})();

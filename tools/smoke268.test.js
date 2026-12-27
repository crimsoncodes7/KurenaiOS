/* Kurenai OS — smoke268.test.js
   THE CATCH-UP PLAN (invariant 111d; KOS.catchup, core/catchup.js; Due today).

     A · THE OFFER appears past the backlog line only, and says what each length asks of a day.
     B · THE ORDER: the nearest exam's cards first, then the most likely still remembered; a deadline
         and a past exam shape nothing.
     C · THE SHARE: even over the days left, raised to clear an exam's cards before its day, never past
         twice the even share; reviews count, a missed card does not, a new card does not.
     D · THE SCHEDULE IS UNTOUCHED: starting, drawing and stopping change no card's record.
     E · HP: the daily drain waits while the queue is being reviewed from a plan, comes back two whole
         days after the last review, after the end, and when it is stopped; starting or changing a plan
         pauses nothing by itself; signed in, it waits for the first pull; nothing is paid.
     F · TWO DEVICES AND A RESTORE: one plan wins whole; stopping holds; both devices' reviews count;
         a backup brings the plan back; a malformed record is no plan.
     G · THE PAGE: offer → plan → today's share → done; the run asks exactly the share; Home, Todo, the
         Assistant and the closed app's outlook name the share, not the whole queue.

   Run: node tools/smoke268.test.js */
"use strict";
const { boot } = require("./lib/app-harness");
const steps = [];
function step(n, f) { steps.push([n, f]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }
const DAY = "2026-12-23";
let app, K, W, C, T = DAY, exam, inScope;
const st = () => K.store.state;
const copy = (x) => JSON.parse(JSON.stringify(x));
/* n cards of a leaf list, overdue by (i % 9) + 1 days */
function queue(k, n) {
  k.store.state.srs = {}; k.store.state.catchup = null;
  const all = k.srs.allCards().filter((c) => c.sid === "it" || c.sid === "compsci");
  const it = all.filter((c) => c.sid === "it").slice(0, Math.floor(n / 3)), cs = all.filter((c) => c.sid === "compsci").slice(0, n - it.length);
  it.concat(cs).forEach((c, i) => {
    const late = (i % 9) + 1, due = k.srs.addDays(T, -late), last = k.srs.addDays(due, -5);
    k.store.state.srs[c.key] = { s: 3 + (i % 20), d: 5, fl: last, ivl: 5, reps: 2, due, last, views: 2, lapses: 0, lastRating: 2 };
  });
  return { it, cs };
}
/* move the clock */
function at(day) {
  T = day;
  const Real = Object.getPrototypeOf(at.D || (at.D = W.Date)), ms = Real.parse(day + "T10:00:00");
  W.Date = class extends Real { constructor(...x) { if (x.length) super(...x); else super(ms); } static now() { return ms; } };
}

step("boot", async () => {
  app = await boot({ clock: DAY + "T10:00:00" }); K = app.KOS; W = app.window; C = K.catchup;
  eq(app.errors, [], "boot errors"); eq("catchup" in st(), false, "no plan, and no default that could overrule another device's");
});
step("A · the offer", () => {
  queue(K, 30); eq(C.offer(K.srs.dueCount()), false, "30 is on the line, not past it");
  queue(K, 31); eq(C.offer(K.srs.dueCount()), true, "31 is past it");
  eq([31, 90, 91, 150, 300, 420, 2000].map(C.suggest), [3, 3, 5, 5, 10, 14, 14], "about thirty a day");
  queue(K, 120);
  eq(C.DAYS.map((d) => C.preview(d).share), [40, 24, 18, 12, 9], "what each length asks");
});
step("B · the order", () => {
  const q = queue(K, 120);
  inScope = {}; q.it.forEach((c) => { inScope[c.sid + ":" + c.ref] = 1; });
  exam = K.exams.add({ tier: "real_exam", preset: "ocr-f201", date: "2027-01-12" });
  K.exams.add({ tier: "deadline", subject: "compsci", title: "Hand-in", date: "2026-12-24", include: ["compsci:*"] });
  const due = K.srs.dueCards(), o = C.ordered(due, T), held = due.filter((c) => K.exams.contains(exam, c.sid, c.ref));
  assert(held.length > 5, "the exam holds some of the queue: " + held.length);
  eq(o.exams.map((e) => [e.title, e.n]), [[exam.title, held.length]], "the exam and its cards, no deadline");
  assert(o.cards.slice(0, held.length).every((c) => K.exams.contains(exam, c.sid, c.ref)), "its cards come first");
  const r = o.cards.slice(held.length).map((c) => K.srs.memory(c.key).r);
  assert(r.every((x, i) => !i || r[i - 1] >= x), "then the best remembered first");
  eq(o.cards.map((c) => c.key), C.ordered(due.slice().reverse(), T).cards.map((c) => c.key), "one order, whatever it was given");
  eq(o.cards.length, due.length, "every card is in it");
});
step("C · the share", () => {
  queue(K, 120); C.start(5);
  let s = C.status();
  eq([s.day, s.days, s.share, s.done, s.left, s.end], [1, 5, 24, 0, 24, "2026-12-27"], "the first day");
  s.cards.slice(0, 10).forEach((c) => K.srs.rate(c.key, 2)); K.srs.rate(s.cards[10].key, 0);
  s = C.status(); eq([s.share, s.done, s.left, s.due], [24, 10, 14, 110], "ten cleared; the missed one is still asked for");
  assert(s.cards.some((c) => c.meta.lastRating === 0), "today");
  const fresh = K.srs.allCards().filter((c) => !st().srs[c.key])[0]; K.srs.rate(fresh.key, 2);
  eq(C.status().done, 10, "a card met for the first time is not backlog");
  st().catchup = null; K.srs.rate(K.srs.dueCards()[0].key, 2);
  eq(Object.keys(st().srs).filter((k) => st().srs[k].cu).length, 10 + 1, "no stamp without a plan");
  /* a new card missed, then known */
  queue(K, 120); C.start(5);
  K.srs.allCards().filter((c) => !st().srs[c.key]).slice(0, 6).forEach((c) => { K.srs.rate(c.key, 0); K.srs.rate(c.key, 2); });
  eq([C.status().done, C.status().coming, C.status().share], [0, 6, 26], "new cards missed and then known clear nothing; they come due again on the way, so they are counted in");
  const old = C.status().cards[0].key; K.srs.rate(old, 0); eq(C.status().done, 0, "an old one missed waits"); K.srs.rate(old, 2); eq(C.status().done, 1, "and counts once known");
  /* cards that come due on the way are counted in from the start */
  const flow = (k0, perDay, days) => { queue(K, k0); K.srs.allCards().filter((c) => !st().srs[c.key]).slice(0, perDay * (days - 1)).forEach((c, i) => {
    const due = K.srs.addDays(DAY, 1 + (i % (days - 1))); st().srs[c.key] = { s: 60, d: 5, fl: "2026-12-10", ivl: 13, reps: 3, due, last: "2026-12-10", views: 3, lapses: 0, lastRating: 2 }; }); };
  flow(120, 15, 7); const says = C.preview(7).share; C.start(7); eq([says, C.status().share, C.status().coming], [30, 30, 90], "120 due and 15 more a day over 7 days is 30 a day, said at the start");
  const asked = []; for (let i = 0; i < 7; i++) { at(K.srs.addDays(DAY, i)); const x = C.status(); asked.push(x.share); x.cards.forEach((c) => { K.srs.rate(c.key, 3); st().srs[c.key].due = "2027-03-01"; }); }
  eq([Math.max(...asked) <= 31, K.srs.dueCount()], [true, 0], "level to the last day, and done: " + asked); at(DAY);
  flow(120, 10, 14); C.start(14); K.srs.dueCards().forEach((c) => { K.srs.rate(c.key, 3); st().srs[c.key].due = "2027-03-01"; });
  at("2026-12-24"); eq([C.status(), C.todayCards().length, K.srs.dueCount()], [null, 10, 10], "the backlog gone, the next day asks for its whole queue"); at(DAY);
  /* and goes on asking after the first of them is rated: the plan ended with the backlog */
  flow(120, 10, 14); C.start(14); K.srs.dueCards().forEach((c) => { K.srs.rate(c.key, 3); st().srs[c.key].due = "2027-03-01"; });
  K.srs.rate(K.srs.allCards().filter((c) => !st().srs[c.key])[0].key, 2);
  eq([st().catchup, C.active()], [null, false], "the rating that clears the backlog ends the plan");
  at("2026-12-24"); K.srs.rate(K.srs.dueCards()[0].key, 3); eq([C.status(), C.todayCards().length], [null, 9], "one rated, the other nine still asked for"); at(DAY);
  /* cleared on a later day in one long sitting, then a day off */
  flow(120, 30, 7); C.start(7); C.status().cards.forEach((c) => { K.srs.rate(c.key, 3); st().srs[c.key].due = "2027-03-01"; });
  at("2026-12-24"); const many = K.srs.dueCards(); many.forEach((c) => { K.srs.rate(c.key, 3); st().srs[c.key].due = "2027-03-01"; });
  assert(many.length > 30, "more than the line in a day"); eq([K.srs.dueCount(), st().catchup], [0, null], "an empty queue ends it on any day");
  at("2026-12-26"); eq(C.todayCards().length, K.srs.dueCount(), "later days ask for everything due"); at(DAY);
  /* a queue all due today ends when it is empty, not when it is merely short */
  queue(K, 40); Object.values(st().srs).forEach((m) => { m.due = DAY; m.last = "2026-12-10"; }); C.start(3); C.status().cards.forEach((c) => K.srs.rate(c.key, 3)); assert(C.active(), "day 1's share done is not the end");
  queue(K, 120); C.start(5); C.status().cards.forEach((c) => { K.srs.rate(c.key, 3); st().srs[c.key].due = "2027-03-01"; });
  const p3 = C.preview(3).share; C.start(3); eq(C.status().share, p3, "changing it mid-day asks what the menu said");
  /* an exam in two days */
  queue(K, 120); K.exams.update(exam.id, { date: "2026-12-25" }); C.start(10);
  s = C.status(); const n = s.exams[0].n, need = Math.ceil(n / 2);
  eq(s.share, Math.max(12, Math.min(24, need)), "raised for the exam (" + n + " cards), at most double");
  K.exams.update(exam.id, { date: "2027-01-12" });
});
step("D · no card's schedule moves", () => {
  queue(K, 120); const was = JSON.stringify(st().srs);
  C.start(5); C.status(); K.show("review", { tab: "due" }); C.stop(); K.show("review", { tab: "due" });
  eq(JSON.stringify(st().srs) === was, true, "start, draw, stop");
  const all = JSON.stringify(st()); C.status(); C.preview(7); C.ordered(K.srs.dueCards(), T); eq(JSON.stringify(st()) === all, true, "reading writes nothing");
  /* a rating under a plan schedules exactly as without one */
  const k = K.srs.dueCards()[0].key, m0 = copy(st().srs[k]); K.srs.rate(k, 2); const plain = copy(st().srs[k]);
  st().srs[k] = m0; C.start(5); K.srs.rate(k, 2); const under = copy(st().srs[k]); eq(under.cu, T, "stamped"); delete under.cu;
  eq(under, plain, "the same schedule");
});
step("E · HP", () => {
  const g = () => st().governor, tick = (day) => { at(day); g().lastTick = day; const hp = g().hp; K.governor.tick(); return g().hp - hp; };
  const fresh = () => { at(DAY); queue(K, 120); g().hp = 80; g().lastBacklogDrain = null; g().hpLost = {}; }, one = () => K.srs.rate(C.status().cards[0].key, 2);
  fresh(); const xp = g().xp, gold = g().gold, sess = st().sessions.length;
  C.start(5); one();
  eq(tick(DAY), 0, "day 1 waits"); eq(tick("2026-12-24"), 0, "one day off is allowed"); eq(tick("2026-12-25"), 0, "the second");
  eq(tick("2026-12-26"), -10, "two whole days with nothing reviewed ends it"); eq(C.status(), null, "no plan"); eq(C.offer(K.srs.dueCount()), true, "offered again");
  fresh(); C.start(5);
  ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"].forEach((d) => { if (d !== DAY) eq(tick(d), 0, d + " is kept"); one(); });
  eq(tick("2026-12-28"), -10, "past the end the line counts again");
  fresh(); C.start(5); one(); eq(tick(T), 0, "kept"); C.stop(); eq(tick(T), -10, "stopping brings it back");
  /* a plan nobody reviews from pauses nothing, however often it is changed */
  fresh(); let lost = 0; for (let i = 0; i < 6; i++) { at(K.srs.addDays(DAY, i)); C.start(14); g().hp = 80; lost += tick(T); }
  eq(lost, -60, "Change is not a way round it"); eq([!!C.status(), C.status().paused], [true, false], "the plan shows, and says so");
  eq([g().xp, g().gold, st().sessions.length], [xp, gold, sess], "a plan pays nothing and logs nothing");
  /* a missed day still costs what it did */
  fresh(); C.start(14); one(); g().lastTick = "2026-12-20"; K.governor.tick(); assert(g().hp < 80, "a day with no work at all still drains");
  /* the clock put back a day */
  at("2026-12-24"); queue(K, 120); C.start(5); at(DAY); eq([C.active(), C.status().day], [true, 1], "begun tomorrow is day 1");
  /* signed in, the first pull not landed: the queue here may be days old */
  fresh(); const cs = K.cloudsync.settled, cf = K.cloud.configured; K.cloudsync.settled = () => false; K.cloud.configured = () => true;
  eq(tick(DAY), 0, "the drain waits for the account's copy"); eq(g().lastBacklogDrain, null, "and is still to be asked");
  K.cloudsync.settled = () => true; eq(tick(DAY), -10, "then it is asked");
  /* resumed after days asleep: the pull it has is from before */
  const cu0 = K.cloud.userId, cl = K.cloudsync.lastSync; let last = W.Date.now() - 4 * 864e5; K.cloud.userId = () => "u"; K.cloudsync.lastSync = () => last;
  fresh(); eq(tick(DAY), 0, "a pull four days old is not enough"); last = W.Date.now(); eq(tick(DAY), -10, "a new one is"); K.cloud.userId = cu0; K.cloudsync.lastSync = cl;
  K.cloudsync.settled = cs; K.cloud.configured = cf;
});
step("F · two devices and a restore", async () => {
  at(DAY); queue(K, 120); const base = copy(st()), L = copy(base), R = copy(base), M = (l, r, b) => K.cloudmerge.merge(b || base, l, r).doc;
  L.catchup = { start: DAY, end: "2026-12-25" }; R.catchup = { start: "2026-12-22", end: "2026-12-31" };
  const m = M(L, R); assert([L.catchup, R.catchup].some((p) => JSON.stringify(p) === JSON.stringify(m.catchup)), "one plan whole, never a mix: " + JSON.stringify(m.catchup));
  eq(M(L, base).catchup, L.catchup, "a plan started on one device arrives"); eq(M(base, L).catchup, L.catchup, "on the other");
  /* whole, whatever the base was, and the same on either device */
  const P = (a, b) => ({ start: a, end: b }), three = (b, l, rr) => { const mk = (p) => { const d = copy(base); if (p === undefined) delete d.catchup; else d.catchup = p; return d; }; return [M(mk(l), mk(rr), mk(b)).catchup, M(mk(rr), mk(l), mk(b)).catchup]; };
  const old20 = P("2026-12-20", "2026-12-26"), a3 = P("2026-12-20", "2026-12-22"), b3 = P("2026-12-23", "2026-12-25");
  eq(three(old20, a3, b3), [b3, b3], "both changed one plan: the later whole");
  eq(three(old20, null, b3), [b3, b3], "one stopped, one changed: the plan");
  eq(three(undefined, null, b3), [b3, b3], "no ancestor: a plan beats none"); eq(three(undefined, undefined, b3), [b3, b3], "nor a device that never heard of plans");
  eq(K.cloudmerge.merge(null, Object.assign(copy(base), { catchup: null }), Object.assign(copy(base), { catchup: b3 })).doc.catchup, b3, "a first link keeps the account's plan");
  const b2 = copy(base); b2.catchup = L.catchup; eq(M(Object.assign(copy(base), { catchup: null }), b2, b2).catchup, null, "stopping holds against an unchanged copy");
  /* each reviews other cards */
  st().catchup = copy(L.catchup); const plan = copy(st()), keys = C.status().cards.map((c) => c.key);
  const rateOn = (ks) => { K.store.replaceState(copy(plan)); ks.forEach((k) => K.srs.rate(k, 2)); return copy(st()); };
  const a = rateOn(keys.slice(0, 4)), b = rateOn(keys.slice(4, 9)), both = M(a, b, plan);
  K.store.replaceState(both); eq(C.status().done, 9, "both devices' reviews count, once each");
  const want = copy(C.status()), file = await new Promise((ok, no) => K.backupFile.write((e, o) => (e ? no(e) : ok(o.blob))));
  st().catchup = null; st().srs = {};
  await new Promise((ok, no) => K.store.importFull(file, (e) => (e ? no(e) : ok())));
  eq(copy(C.status()), want, "a restore brings back the plan and today's count");
  [{}, { start: DAY }, { start: DAY, end: "2026-12-01" }, { start: "x", end: "y" }, "2026", { start: DAY, end: "2099-01-01" }, []].forEach((bad) => {
    st().catchup = bad; eq([C.active(), C.status(), C.offer(100)], [false, null, true], JSON.stringify(bad) + " is no plan");
  });
  const old = copy(base); delete old.catchup; delete old.nothing; K.store.replaceState(old); eq(C.active(), false, "a state from before plans");
});
step("G · the page", async () => {
  at(DAY); queue(K, 120);
  const main = W.document.getElementById("main"), q = (s) => [...main.querySelectorAll(s)], errs = app.errors.length;
  K.show("review", { tab: "due" });
  eq(q('[data-ui~="review.catchup-offer"]').length, 1, "offered"); eq(q('[data-ui="review.catchup-days"][aria-checked="true"]').map((b) => b.getAttribute("data-days")), ["5"], "five days suggested");
  q('[data-days="7"]')[0].click(); assert(/7 days/.test(q('[data-ui="review.catchup-go"]')[0].textContent) && /29 Dec/.test(q('[data-ui="review.catchup-facts"]')[0].textContent), "the choice says when it ends");
  assert(/F201|OCR/.test(q('[data-ui="review.catchup-facts"]')[0].textContent), "and which exam comes first");
  q('[data-days="5"]')[0].click(); q('[data-ui="review.catchup-go"]')[0].click();
  await new Promise((r) => setTimeout(r, 30));
  eq([st().catchup, q('[data-ui="review.catchup"]').length, q('[data-ui~="review.catchup-offer"]').length], [{ start: DAY, end: "2026-12-27" }, 1, 0], "the plan");
  assert(/0 of 24/.test(q('[data-ui="review.catchup-count"]')[0].textContent), "nothing done yet");
  eq(W.document.activeElement && W.document.activeElement.getAttribute("data-ui"), "review.catchup-start", "focus is on the next thing to press");
  assert(!/no HP/.test(q('[data-ui="review.catchup"]')[0].textContent), "no promise about HP before a card is reviewed");
  /* stopped on another device while this page is open: the page has declared what it reads */
  const reads = K.viewReads ? K.viewReads("review") : null; if (reads) assert(reads.indexOf("catchup") !== -1, "declared");
  eq(K.homeNextAction().label.replace(/\D/g, ""), "24", "Home asks for the share");
  eq(K.catchup.todayCards().length, 24, "the share");
  q('[data-ui="review.catchup-start"]')[0].click();
  assert(/24 cards/.test(q(".k-rv-runwhat")[0].textContent), "the run is the share: " + q(".k-rv-runwhat")[0].textContent);
  C.status().cards.forEach((c) => { K.srs.rate(c.key, 3); });
  K.show("review", { tab: "due", run: "catchup" });
  { K.show("review", { tab: "due" }); q('.k-rv-catchup [data-ui="ui.menu-button"]')[0].click(); const it = [...W.document.querySelectorAll('[role="menuitem"]')].filter((x) => /^14 days/.test(x.textContent))[0]; const keep = Object.assign({}, st().catchup); it.click(); await app.settle();
    eq(W.document.activeElement.getAttribute("data-ui"), "ui.menu-button", "changed with the share done: focus stays on the card"); st().catchup = keep; K.show("review", { tab: "due", run: "catchup" }); }
  assert(/share is done/.test(main.textContent) && /96 cards are still due/.test(main.textContent) && !/Nothing is due/.test(main.textContent), "the finished run says what is left");
  K.show("review", { tab: "due" });
  assert(/costing no HP/.test(q('[data-ui="review.catchup"]')[0].textContent), "now it is paused");
  eq([q('[data-ui="review.catchup"]')[0].getAttribute("data-state"), q('[data-ui="review.catchup-start"]').length], ["done", 0], "done for today");
  assert(/All 96/.test(q('[data-ui="review.start"]')[0].textContent), "the rest can still be done");
  assert(!/card/.test(K.homeNextAction().label), "Home stops asking");
  eq(app.errors.length, errs, "no errors");
});
(async () => {
  let bad = 0;
  for (const [n, f] of steps) { try { await f(); console.log("  ok  " + n); } catch (e) { bad++; console.log("FAIL  " + n + "\n      " + (e.stack || e).toString().split("\n").slice(0, 4).join("\n      ")); if (n === "boot") break; } }
  console.log(bad ? "\n" + bad + " failed" : "\nsmoke268: all passed"); process.exit(bad ? 1 : 0);
})();

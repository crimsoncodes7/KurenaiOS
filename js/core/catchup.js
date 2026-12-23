/* Kurenai OS — core/catchup.js · KOS.catchup
   THE CATCH-UP PLAN (invariant 111d; smoke268): a review queue past the
   backlog line spread over a few days, the nearest exam's cards first.

   A plan never touches a card's schedule. It is one small record,
     state.catchup = {start, end}   (days; missing or null = no plan)
   and everything on the page is worked out from it and the queue as it
   stands. A card that was already in the queue, rated while a plan runs,
   carries the day on its own schedule record (`cu`, srs.js rate): that is
   how today's cards are counted, on any device and after a restore.

     today's share = everything the plan still has to get through (what is
                     due, what today already cleared, and what comes due by
                     the last day), over the days left; more when an exam
                     comes first (its cards are asked for before its day),
                     at most twice the even share.
     order         = the nearest exam whose scope holds the card, then the
                     cards most likely still remembered (the ones a review
                     can still save), then the longest overdue.

   It ends on its last day, for good with the rating that leaves nothing
   overdue and the queue back under the line, or after two whole days with nothing reviewed. The
   Governor's daily backlog drain waits (`pausing`, governor.js tick) only
   while cards of the queue are really being reviewed: starting or changing a
   plan pauses nothing by itself, so it is a way through the queue and not
   round it. It pays nothing.                                              */
(function () {
  "use strict";
  var DAYS = [3, 5, 7, 10, 14], A_DAY = 30, QUIET = 3;
  function S() { return KOS.srs; }
  function limit() { return KOS.governor && KOS.governor.BACKLOG_LIMIT || 30; }
  function isDay(d) { return typeof d === "string" && /^\d{4}-\d\d-\d\d$/.test(d); }
  function record() {
    var p = KOS.store.state.catchup;
    return p && isDay(p.start) && isDay(p.end) && p.end >= p.start && S().daysBetween(p.start, p.end) < 31 ? p : null;
  }
  /* cards cleared today; the last day any was; and what is scheduled to come
     due after today up to `end` (not today's own, they are counted tomorrow) */
  function scan(t, end) {
    var srs = KOS.store.state.srs || {}, out = { done: 0, last: null, coming: 0 };
    Object.keys(srs).forEach(function (k) {
      var m = srs[k];
      if (!m || /^[qe]:/.test(k)) return;
      if (m.cu && m.cu <= t && (!out.last || m.cu > out.last)) out.last = m.cu;
      if (m.cu === t && m.due > t) out.done++;      /* one missed today is still in the queue */
      else if (end && m.due > t && m.due <= end && !m.leech) out.coming++;
    });
    return out;
  }
  /* the plan's own day: a clock put back, or a flight west, on the day it
     began is still its first day */
  function dayOf(p, t) { return t < p.start && S().daysBetween(t, p.start) === 1 ? p.start : t; }
  function active(today) {
    var p = record(), t = today || S().todayISO();
    if (!p) return false;
    var d = dayOf(p, t);
    if (d < p.start || d > p.end) return false;
    var last = scan(t).last;
    return S().daysBetween(last && last > p.start ? last : p.start, d) < QUIET;
  }
  /* is the backlog drain waiting? Only for reviews, never for a plan alone */
  function pausing(today) {
    var t = today || S().todayISO();
    if (!active(t)) return false;
    var last = scan(t).last;
    return !!last && S().daysBetween(last, t) < QUIET;
  }

  /* the queue in the plan's order, and the exams that shaped it */
  function ordered(due, t) {
    var exams = [], at = {};
    if (KOS.exams) KOS.exams.upcoming(t).forEach(function (a) {
      if (a.tier === "deadline") return;
      var i = exams.length;
      exams.push({ id: a.id, title: a.title, date: a.date, days: S().daysBetween(t, a.date), n: 0 });
      KOS.exams.leaves(a, t).forEach(function (k) { if (at[k] === undefined) at[k] = i; });
    });
    var rows = due.map(function (c) {
      var i = at[c.sid + ":" + c.ref], mem = S().memory(c.key, t);
      if (i !== undefined) exams[i].n++;
      return { c: c, e: i === undefined ? 1e6 : i, r: mem ? mem.r : 0 };
    });
    rows.sort(function (a, b) { return a.e - b.e || b.r - a.r || b.c.overdue - a.c.overdue || (a.c.key < b.c.key ? -1 : a.c.key > b.c.key ? 1 : 0); });
    return { cards: rows.map(function (r) { return r.c; }), exams: exams.filter(function (e) { return e.n; }) };
  }
  function shareOf(dueN, seen, daysLeft, exams) {
    var here = dueN + seen.done, even = Math.ceil((here + seen.coming) / daysLeft), need = 0, sum = seen.done;
    exams.forEach(function (e) { sum += e.n; need = Math.max(need, Math.ceil(sum / Math.max(1, e.days))); });
    return Math.min(here, Math.max(even, Math.min(even * 2, need)));
  }

  /* the backlog is through: nothing is left at all, or, after the first day,
     nothing overdue is and the day's whole queue is back under the line (on
     the first, a queue all due today has nothing overdue in it) */
  function cleared(p, d, list, done) {
    return !list.length || (d > p.start && list.length + done <= limit() && !list.some(function (c) { return c.overdue > 0; }));
  }
  /* asked by a rating (srs.js): a plan whose work is done ends for good, so
     tomorrow's ordinary cards are not made into a share of it */
  function settle(t) {
    var p = active(t) && record();
    if (p && cleared(p, dayOf(p, t), S().dueCards(), scan(t).done)) KOS.store.state.catchup = null;
  }

  /* the plan as it stands today, or null: none, over, or its work is done */
  function status(today, due) {
    var t = today || S().todayISO();
    if (!active(t)) return null;
    var p = record(), d = dayOf(p, t), list = due || S().dueCards(), seen = scan(t, p.end);
    if (cleared(p, d, list, seen.done)) return null;
    var o = ordered(list, t), n = list.length, daysLeft = S().daysBetween(d, p.end) + 1;
    var share = shareOf(n, seen, daysLeft, o.exams), left = Math.min(n, Math.max(0, share - seen.done));
    return { day: S().daysBetween(p.start, d) + 1, days: S().daysBetween(p.start, p.end) + 1, daysLeft: daysLeft, end: p.end, paused: pausing(t),
      due: n, done: seen.done, coming: seen.coming, share: share, left: left, cards: o.cards.slice(0, left), exams: o.exams };
  }
  /* the cards a surface should ask for today: what is left of the share
     under a plan, else the whole queue */
  function todayCards() {
    var due = S().dueCards(), s = due.length ? status(null, due) : null;
    return s ? s.cards : due;
  }

  /* what a plan of `days` from today would ask of today, before it is started */
  function preview(days, due, today) {
    var t = today || S().todayISO(), end = S().addDays(t, days - 1), o = ordered(due || S().dueCards(), t), seen = scan(t, end);
    return { days: days, share: shareOf(o.cards.length, seen, days, o.exams), done: seen.done, coming: seen.coming, end: end, exams: o.exams, due: o.cards.length };
  }
  function suggest(n) {
    return DAYS.filter(function (d) { return Math.ceil(n / d) <= A_DAY; })[0] || DAYS[DAYS.length - 1];
  }
  function offer(n) { return n > limit() && !active(); }

  function start(days, done) {
    if (DAYS.indexOf(days) === -1) return false;
    var t = S().todayISO();
    KOS.store.transact(function () { KOS.store.state.catchup = { start: t, end: S().addDays(t, days - 1) }; }, done);
    return true;
  }
  function stop(done) { KOS.store.transact(function () { KOS.store.state.catchup = null; }, done); }

  KOS.catchup = { DAYS: DAYS, A_DAY: A_DAY, QUIET: QUIET, record: record, active: active, pausing: pausing, settle: settle, status: status, todayCards: todayCards,
    ordered: ordered, preview: preview, suggest: suggest, offer: offer, start: start, stop: stop };
})();

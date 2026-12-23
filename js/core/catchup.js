/* Kurenai OS — core/catchup.js · KOS.catchup
   THE CATCH-UP PLAN (invariant 111d; smoke268): a review queue past the
   backlog line spread over a few days, the nearest exam's cards first.

   A plan never touches a card's schedule. It is one small record,
     state.catchup = {start, end}   (days; null = no plan)
   and everything on the page is worked out from it and the queue as it
   stands. A due card rated while a plan runs carries the day on its own
   schedule record (`cu`, srs.js rate), which is how today's cards are
   counted, on any device and after a restore.

     today's share = what is due plus what today already cleared, over the
                     days left; more when an exam comes first (its cards are
                     asked for before its day), at most twice the even share.
     order         = the nearest exam whose scope holds the card, then the
                     cards most likely still remembered (the ones a review
                     can still save), then the longest overdue.

   While a plan runs the Governor's daily backlog drain waits (governor.js
   tick). Two whole days with no card reviewed end it (a derived read), so a
   plan is a way through the queue and not round it. It pays nothing.      */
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
  /* cards cleared today, and the last day any was, since the plan began */
  function cleared(p, t) {
    var srs = KOS.store.state.srs || {}, done = 0, last = p.start;
    Object.keys(srs).forEach(function (k) {
      var m = srs[k];
      if (!m || !m.cu || m.cu < p.start || m.cu > t) return;
      if (m.cu > last) last = m.cu;
      if (m.cu === t && m.due > t) done++;      /* one missed today is still in the queue */
    });
    return { done: done, last: last };
  }
  function active(today) {
    var p = record(), t = today || S().todayISO();
    return !!p && t >= p.start && t <= p.end && S().daysBetween(cleared(p, t).last, t) < QUIET;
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
  function shareOf(dueN, done, daysLeft, exams) {
    var even = Math.ceil((dueN + done) / daysLeft), need = 0, sum = done;
    exams.forEach(function (e) { sum += e.n; need = Math.max(need, Math.ceil(sum / Math.max(1, e.days))); });
    return Math.min(dueN + done, Math.max(even, Math.min(even * 2, need)));
  }

  /* the plan as it stands today, or null */
  function status(today, due) {
    var t = today || S().todayISO();
    if (!active(t)) return null;
    var p = record(), c = cleared(p, t), o = ordered(due || S().dueCards(), t), n = o.cards.length;
    var daysLeft = S().daysBetween(t, p.end) + 1, share = shareOf(n, c.done, daysLeft, o.exams), left = Math.min(n, Math.max(0, share - c.done));
    return { day: S().daysBetween(p.start, t) + 1, days: S().daysBetween(p.start, p.end) + 1, daysLeft: daysLeft, end: p.end,
      due: n, done: c.done, share: share, left: left, cards: o.cards.slice(0, left), exams: o.exams };
  }
  /* the cards a surface should ask for today: what is left of the share
     under a plan, else the whole queue */
  function todayCards() {
    var due = S().dueCards(), s = due.length ? status(null, due) : null;
    return s ? s.cards : due;
  }

  /* what a plan of `days` would ask, before one is started */
  function preview(days, due, today) {
    var t = today || S().todayISO(), o = ordered(due || S().dueCards(), t);
    return { days: days, share: shareOf(o.cards.length, 0, days, o.exams), end: S().addDays(t, days - 1), exams: o.exams, due: o.cards.length };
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

  KOS.catchup = { DAYS: DAYS, A_DAY: A_DAY, QUIET: QUIET, record: record, active: active, status: status, todayCards: todayCards,
    ordered: ordered, preview: preview, suggest: suggest, offer: offer, start: start, stop: stop };
})();

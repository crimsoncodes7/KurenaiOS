/* Kurenai OS — core/today.js · KOS.today
   The day model (roadmap 5.10, docs/routines-plan.md §3, invariant 149):
   one shape for "what belongs to this day", read from every owner — the
   Calendar, the timetable (Pacing's lessons), reminders, assignments, the
   plan's rows, the Exams hub, pinned goals, routines, the ledger's Focus
   time — so the Daily Review, Home and the Assistant can never disagree.

   It COPIES nothing and WRITES nothing. Every row carries `ref: {kind, id}`
   so an action finds the record's owner; the owner makes the change.

     build(day, {now, goals}) → {date, isToday, isSchoolDay, holiday,
       timeline [{kind, start, end, title, subject, ref, done}],
       due      [{kind, ref, title, due, dueTime, overdue, priority,
                  estimateMins, subject, why}],
       warnings [{kind, ref, title, body, days}],
       goals    [{id, title, progress, pace, ends}]      (pinned goals),
       routines [KOS.routines.today rows],
       free     [{from, to, mins}],
       focus    {mins, sessions, bySubject},
       next     {kind, title, why, kicker, subject, ref, refs, assignmentId}|null,
       spaces   [spaces() rows] (today), money {notices, next, left}|null}
     load(day, opts, cb)   the same, with the goals measured and Money's month

   `next` is Home's Focus ladder (KOS.homeFocusPlan, invariant 53a), read,
   never re-derived, and only for today.                                   */
(function () {
  "use strict";
  window.KOS = window.KOS || {};
  var store = KOS.store;
  var HM = /^([01]\d|2[0-3]):([0-5]\d)$/;
  var MIN_FREE = 15;                   // a gap shorter than this is not free time

  function safe(fn, d) { try { var v = fn(); return v == null ? d : v; } catch (e) { return d; } }
  function mins(hm) { var p = hm.split(":"); return +p[0] * 60 + +p[1]; }
  function hm(m) { m = Math.max(0, Math.min(24 * 60 - 1, m)); return (m < 600 ? "0" : "") + Math.floor(m / 60) + ":" + (m % 60 < 10 ? "0" : "") + (m % 60); }
  function addDays(d, n) { return KOS.srs.addDays(d, n); }
  function today(now) { return KOS.routines ? KOS.routines.routineDay(now) : KOS.srs.todayISO(); }
  function isoDow(day) { var p = day.split("-"); var d = new Date(+p[0], +p[1] - 1, +p[2], 12).getDay(); return d === 0 ? 7 : d; }

  function reviewCfg() { return store.state.dayReview || {}; }
  /* school hours on a day with lessons (the timetable has no times) */
  function schoolHours() {
    var s = reviewCfg().school;
    return s && HM.test(s.from) && HM.test(s.to) && s.from < s.to ? { from: s.from, to: s.to } : { from: "08:30", to: "15:30" };
  }
  function dayEnd(day) {
    var t = KOS.dayReview && KOS.dayReview.slotTime ? KOS.dayReview.slotTime("evening", day) : null;
    return t || "22:00";
  }

  /* ---------------- the timeline ---------------- */
  function endOf(e) {
    if (!e.time) return null;
    if (HM.test(e.endTime || "")) return e.endTime;
    return hm(mins(e.time) + (+e.durationMins || 60));
  }
  function eventKind(e) {
    if (e.type === "exam") return "exam";
    if (e.type === "study") return "study";
    if (e.type === "lesson") return "lesson";
    if (e.type === "deadline") return "deadline";
    return "event";
  }
  function sessions(day) { return safe(function () { return KOS.pacing.sessionsOn(day); }, []); }
  /* #741: the shipped class timetable is not a fresh account's day yet */
  function lessonsOn(day) {
    if (KOS.welcome && safe(function () { return KOS.welcome.firstSteps(); }, false)) return [];
    return safe(function () { return KOS.pacing.lessonsOn(day); }, []);
  }
  function timeline(day, now) {
    var out = [];
    safe(function () { return KOS.calendar.eventsOn(day); }, []).forEach(function (e) {
      out.push({ kind: eventKind(e), start: e.time || null, end: endOf(e), title: e.title, subject: e.subject || null,
        ref: e.assessmentId ? { kind: "assessment", id: e.assessmentId } : { kind: "event", id: e.id },
        assignmentId: e.assignmentId != null ? e.assignmentId : undefined, room: e.room || e.location || undefined });
    });
    /* #754: the exam plan's sessions lead the day */
    sessions(day).forEach(function (x) {
      out.push({ kind: "session", start: null, end: null, title: x.entry.title, sub: KOS.pacing.sessionLine(x), subject: x.entry.subject,
        ref: { kind: "plan", id: x.entry.id }, done: !!x.entry.done });
    });
    lessonsOn(day).forEach(function (l) {
      out.push({ kind: "lesson", start: null, end: null, title: l.lesson.text, subject: l.entry.subject,
        ref: { kind: "plan", id: l.entry.id, lesson: l.lesson.text }, done: !!l.sat, tone: l.lesson.tone });
    });
    if (KOS.routines && KOS.routines.enabled()) {
      safe(function () { return KOS.routines.today(now); }, []).forEach(function (r) {
        if (!r.window) return;
        out.push({ kind: "routine", start: r.window.from, end: r.window.to, title: r.name, ref: { kind: "routine", id: r.id },
          done: r.state === "done" || r.state === "min", left: r.left, habit: r.kind === "habit" || undefined });
      });
    }
    if (KOS.dayReview && KOS.dayReview.enabled && KOS.dayReview.enabled()) {
      safe(function () { return KOS.dayReview.slots(day); }, []).forEach(function (s) {
        out.push({ kind: "review", start: s.time, end: null, title: s.label, ref: { kind: "review", id: s.slot }, done: s.state === "done" });
      });
    }
    return out.sort(function (a, b) {
      if (!a.start && !b.start) return 0;
      if (!a.start) return -1;
      if (!b.start) return 1;
      return a.start < b.start ? -1 : a.start > b.start ? 1 : 0;
    });
  }

  /* ---------------- what is due ---------------- */
  /* Code's retrieval due (11 December 2026), beside the review queue and
     apart from the spaces' rows: a read of KOS.code.dueCards */
  function retrieval(day) {
    var C = KOS.code;
    if (!C || (C.firstVisit && C.firstVisit())) return null;
    var cs = safe(function () { return C.dueCards(day); }, []), ls = {};
    cs.forEach(function (c) { if (c.lesson) ls[c.lesson] = 1; });
    return cs.length ? { n: cs.length, lessons: Object.keys(ls) } : null;
  }
  function due(day, isToday) {
    var out = [];
    /* reminders: dated this day, and overdue ones on today */
    var R = KOS.reminders;
    if (R) {
      var seen = {};
      safe(function () { return R.forDate(day); }, []).concat(isToday ? safe(function () { return R.all().filter(R.isOverdue); }, []) : [])
        .forEach(function (r) {
          if (seen[r.id] || r.done) return;
          seen[r.id] = true;
          out.push({ kind: "reminder", ref: { kind: "reminder", id: r.id }, title: r.title, due: r.due || null, dueTime: r.dueTime || null,
            overdue: isToday && R.isOverdue(r), priority: r.priority || 0 });
        });
    }
    /* assignments: overdue, due within 3 days, started, or a work-on day */
    var A = KOS.assignments;
    if (A) {
      safe(function () { return A.all(); }, []).forEach(function (a) {
        if (!A.isOpen(a)) return;
        var days = a.due ? KOS.srs.daysBetween(day, a.due) : null;
        var work = Array.isArray(a.workOn) && a.workOn.indexOf(day) !== -1;
        var over = isToday && A.isOverdue(a);
        if (!(over || work || (days != null && days >= 0 && days <= 3) || (a.status === "inProgress" && days != null && days <= 7))) return;
        out.push({ kind: "assignment", ref: { kind: "assignment", id: a.id }, title: a.title, due: a.due || null, dueTime: a.dueTime || null,
          overdue: over, priority: a.priority || 0, subject: a.subject || null,
          estimateMins: a.estimateMins ? Math.max(0, a.estimateMins - (a.actualMins || 0)) : null,
          why: work ? "workOn" : over ? "overdue" : a.status === "inProgress" && days > 3 ? "started" : "soon" });
      });
    }
    /* the plan: carried rows, and the week's own unticked rows */
    var P = KOS.pacing;
    if (P && isToday) {
      var wk = safe(function () { return P.dueThisWeek(); }, null);
      if (wk) {
        wk.carried.forEach(function (c) {
          out.push({ kind: "plan", ref: { kind: "plan", id: c.entry.id }, title: c.entry.title, subject: c.entry.subject,
            overdue: true, weeksLate: c.weeksLate, why: "carried" });
        });
        var sat = {};
        sessions(day).forEach(function (x) {
          var e = x.entry;
          if (e.done) return;
          sat[e.id] = true;
          out.push({ kind: "session", ref: { kind: "plan", id: e.id }, title: e.title, subject: e.subject, due: x.date || day, overdue: false,
            priority: 3, estimateMins: x.mins, why: "exam session · " + KOS.pacing.sessionLine(x) });
        });
        wk.rows.forEach(function (e) {
          if (sat[e.id]) return;
          out.push({ kind: "plan", ref: { kind: "plan", id: e.id }, title: e.title, subject: e.subject, overdue: false, why: "week" });
        });
      }
      safe(function () { return P.classMilestones(); }, []).forEach(function (m) {
        if (m.days > 3) return;
        out.push({ kind: "milestone", ref: { kind: "plan", id: m.entry.id }, title: m.entry.title, subject: m.entry.subject,
          due: m.date, overdue: false, why: m.label });
      });
    }
    return out.sort(function (a, b) {
      return (a.overdue ? 0 : 1) - (b.overdue ? 0 : 1) || (a.due || "9999").localeCompare(b.due || "9999") ||
        (b.priority || 0) - (a.priority || 0);
    });
  }

  /* ---------------- warnings ---------------- */
  function warnings(day) {
    var out = [];
    safe(function () { return KOS.exams.notices(day); }, []).forEach(function (n) {
      out.push({ kind: "exam", ref: n.arg ? { kind: "assessment", id: typeof n.arg === "string" ? n.arg : n.arg.id || n.arg } : null,
        title: n.title, body: n.body || "", id: n.id });
    });
    /* an exam inside its kind's lead time (invariant 53a's lead times) */
    safe(function () { return KOS.calendar.deadlines(); }, []).forEach(function (d) {
      if (d.ev.type !== "exam") return;
      var lv = safe(function () { return KOS.calendar.examLevel(d.ev); }, { leadDays: 7, short: "Exam" });
      var days = KOS.srs.daysBetween(day, d.date);
      if (days < 0 || days > lv.leadDays) return;
      out.push({ kind: "exam", ref: d.ev.assessmentId ? { kind: "assessment", id: d.ev.assessmentId } : { kind: "event", id: d.ev.id },
        title: d.ev.title, body: lv.short + (days === 0 ? " today" : days === 1 ? " tomorrow" : " in " + days + " days"), days: days });
    });
    var seen = {};
    return out.filter(function (w) { var k = w.title + "|" + w.body; if (seen[k]) return false; seen[k] = true; return true; });
  }

  /* ---------------- pinned goals ---------------- */
  function goals(rows) {
    if (!KOS.goals || !KOS.goals.pinned) return [];
    var byId = {};
    (rows || []).forEach(function (r) { byId[r.id] = r; });
    return KOS.goals.pinned().map(function (g) {
      var r = byId[g.id] || {};
      return { id: g.id, title: g.title, progress: r.progress != null ? r.progress : null, pace: r._pace || null,
        current: r._current != null ? r._current : null, target: r._target != null ? r._target : g.target,
        ends: (r._period && r._period.to) || r.deadline || g.deadline || null };
    });
  }

  /* ---------------- free time ---------------- */
  /* the gaps from `from` (now on today) to the evening review, between the
     day's timed items (a routine's window until it is done, 386; a habit's
     window is only when to do it) and, on a school day, school hours */
  function free(day, tl, isSchool, now) {
    var start = mins("08:00");
    if (day === today(now)) { var d = new Date(now); start = Math.max(start, d.getHours() * 60 + d.getMinutes()); }
    var end = mins(dayEnd(day));
    if (start >= end) return [];
    var busy = [];
    if (isSchool) { var sh = schoolHours(); busy.push([mins(sh.from), mins(sh.to)]); }
    tl.forEach(function (t) {
      if (!t.start || t.kind === "review" || t.kind === "deadline" || (t.kind === "routine" && (t.habit || t.done || !t.end))) return;
      var a = mins(t.start), z = t.end ? mins(t.end) : a + 60;
      busy.push([a, z < a ? 24 * 60 : z]);      // past midnight: busy to the day's end
    });
    busy.sort(function (a, b) { return a[0] - b[0]; });
    var out = [], cur = start;
    busy.forEach(function (b) {
      if (b[1] <= cur) return;
      if (b[0] - cur >= MIN_FREE && b[0] <= end) out.push({ from: hm(cur), to: hm(Math.min(b[0], end)), mins: Math.min(b[0], end) - cur });
      cur = Math.max(cur, b[1]);
    });
    if (end - cur >= MIN_FREE) out.push({ from: hm(cur), to: hm(end), mins: end - cur });
    return out;
  }

  /* ---------------- Focus so far ---------------- */
  function focus(day) {
    var total = 0, n = 0, by = {};
    (store.state.sessions || []).forEach(function (e) {
      if (e.date !== day || e.type !== "focus" || !e.dur) return;
      n++;
      total += e.dur;
      var parts = safe(function () { return KOS.sessions.parts(e); }, [{ subject: e.subject, secs: e.dur }]);
      parts.forEach(function (p) { var k = p.subject || "other"; by[k] = (by[k] || 0) + (p.secs || 0); });
    });
    Object.keys(by).forEach(function (k) { by[k] = Math.round(by[k] / 60); });
    return { mins: Math.round(total / 60), sessions: n, bySubject: by };
  }

  /* ---------------- the next action (Home's ladder, read) ---------------- */
  function next(now) {
    if (!KOS.homeFocusPlan) return null;
    var p = safe(function () { return KOS.homeFocusPlan(new Date(now)); }, null);
    if (!p) return null;
    return { kind: p.kind, kicker: p.kicker || "", title: p.label, why: p.why || "", subject: p.subject || null,
      ref: p.ref || null, refs: (p.refs || []).slice(0, 30), assignmentId: p.assignmentId != null ? p.assignmentId : null,
      mins: p.mins || null };
  }

  /* ---------------- tomorrow's bag (plan §17.1) ----------------
     Each subject's kit is set once (state.dayReview.kit, synced); a day's
     bag is the kit of every subject taught that day, plus anything due
     that day to hand in. A read. */
  function kit() { var k = reviewCfg().kit; return k && typeof k === "object" ? k : {}; }
  function bag(day) {
    var K = kit(), out = [], seen = {};
    function add(text, why) { var key = text.toLowerCase(); if (seen[key]) { seen[key].why += ", " + why; return; } seen[key] = { text: text, why: why }; out.push(seen[key]); }
    var subjects = [];
    safe(function () { return KOS.pacing.lessonsOn(day); }, []).forEach(function (l) {
      if (subjects.indexOf(l.entry.subject) === -1) subjects.push(l.entry.subject);
    });
    safe(function () { return KOS.calendar.eventsOn(day); }, []).forEach(function (e) {
      if (e.type === "lesson" && e.subject && subjects.indexOf(e.subject) === -1) subjects.push(e.subject);
    });
    subjects.forEach(function (sid) {
      var short = safe(function () { return KOS.subjects.meta(sid).short; }, sid);
      (Array.isArray(K[sid]) ? K[sid] : []).forEach(function (t) { if (t) add(String(t), short); });
    });
    safe(function () { return KOS.assignments.all(); }, []).forEach(function (a) {
      if (KOS.assignments.isOpen(a) && a.due === day) add(a.title + " · to hand in", safe(function () { return KOS.subjects.meta(a.subject).short; }, "due"));
    });
    return out;
  }

  /* ---------------- the whole day ---------------- */
  function isHoliday(day) {
    var w = safe(function () { return KOS.pacing.weekFor(day); }, null);
    if (!w) return false;
    if (safe(function () { return KOS.pacing.isBreak(w); }, false)) return true;
    return !safe(function () { return KOS.pacing.entriesFor(w.wb, null, "school").length; }, 0);
  }
  function build(day, opts) {
    opts = opts || {};
    var now = opts.now || Date.now();
    day = day || today(now);
    var isToday = day === today(now);
    var tl = timeline(day, now);
    var lessons = tl.filter(function (t) { return t.kind === "lesson"; }).length;
    var holiday = isHoliday(day);
    var school = lessons > 0 && isoDow(day) <= 5 && !holiday;
    return {
      date: day, isToday: isToday, isSchoolDay: school, holiday: holiday,
      timeline: tl,
      due: due(day, isToday),
      retrieval: retrieval(day),
      warnings: warnings(day),
      goals: goals(opts.goals),
      routines: KOS.routines && KOS.routines.enabled() ? safe(function () { return KOS.routines.today(now); }, []) : [],
      free: free(day, tl, school, now),
      focus: focus(day),
      next: isToday ? next(now) : null,
      spaces: isToday ? spaces() : [],
      money: money(day)
    };
  }
  /* Money's day (HR-04), from the rules; figures in minor units */
  function money(day) {
    var M = KOS.money;
    if (!M || !safe(function () { return M.rules().length; }, 0)) return null;
    var nx = safe(function () {
      return M.upcoming(day, addDays(day, 31), day).filter(function (o) { return o.kind !== "in" && !o.trial && o.date >= day && o.state !== "done" && o.state !== "skip"; })[0];
    }, null);
    return { notices: safe(function () { return M.notices(day); }, []).map(function (n) { return { id: n.id, title: n.title, view: n.view, arg: n.arg }; }),
      next: nx ? { name: nx.name, date: nx.date, days: KOS.srs.daysBetween(day, nx.date), minor: nx.minor } : null, left: null };
  }
  function moneyMonth(day, cb) {
    var M = KOS.money;
    try {
      M.summary(M.periodKey(day), function (e, s) {
        if (e || !s) { cb(null); return; }
        var ins = M.insights(s, day);
        cb({ left: ins.left, safeToday: ins.safeToday,
          over: Object.keys(s.byCat).filter(function (k) { return s.byCat[k].over; }).map(function (k) { return (M.category(k) || {}).name || k; }) });
      });
    } catch (x) { cb(null); }
  }
  function load(day, opts, cb) {
    opts = opts || {};
    function done(o) {
      var T = build(day, o);
      if (!T.money) { cb(null, T); return; }
      moneyMonth(T.date, function (m) { if (m) Object.assign(T.money, m); cb(null, T); });
    }
    if (!KOS.goals || !KOS.goals.compute) { done(opts); return; }
    try {
      KOS.goals.compute(function (err, rows) { done(Object.assign({}, opts, { goals: err ? [] : rows })); }, { archived: false });
    } catch (e) { done(opts); }
  }

  /* ---------------- the study spaces' dailies (design turn 40) ----------------
     spaces(day) → one row per study space that has been STARTED, in the
     ladder's order — Code's Daily 20, Japanese (reviews, then its next
     lesson), Mind's Daily 15, the Daily Creative — each with its mark and
     hue, whether today's is done, what opens it, and its review queue
     ({n, sub, go}) for the Review side. A read: every figure comes from the
     space's own planDay/due, none is stored, and `go` only navigates. */
  var SPACES = [
    { sid: "code", mark: "碼", hue: "var(--code)", name: "Code" },
    { sid: "ja", mark: "語", hue: "var(--ja)", name: "Japanese" },
    { sid: "mind", mark: "心", hue: "var(--mind)", name: "Mind" },
    { sid: "creatives", mark: "創", hue: "var(--cr)", name: "Creatives" }
  ];
  function onDay(ts, day) {
    if (!ts) return false;
    var d = new Date(+ts);
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2) === day;
  }
  function ledgerToday(type, day) {
    return (store.state.sessions || []).some(function (e) { return e && e.type === type && e.date === day && !(e.metrics && e.metrics.undone); });
  }
  function startedSpace(sid) {
    if (sid === "code") return !!(KOS.code && KOS.code.firstVisit && !KOS.code.firstVisit());
    var M = { ja: KOS.ja, mind: KOS.mind, creatives: KOS.creatives }[sid];
    return !!(M && M.started && safe(function () { return M.started(); }, false));
  }
  function spaceRow(s, day) {
    var base = { sid: s.sid, mark: s.mark, hue: s.hue, name: s.name, review: null };
    if (s.sid === "code") {
      var C = KOS.code, p = safe(function () { return C.planDay(day); }, null);
      var cards = safe(function () { return C.dueCards(day); }, []);
      var lref = {}; cards.forEach(function (c) { if (c.lesson) lref[c.lesson] = true; });
      base.review = cards.length ? { n: cards.length, label: "Code", sub: "retrieval" + (Object.keys(lref).length ? " · " + Object.keys(lref).slice(0, 3).join(", ") : ""),
        go: function () { KOS.show("code", { page: "retrieval" }); } } : null;
      if (!p) return null;
      if (p.task) return Object.assign(base, { daily: "Daily 20", title: "Code · the Daily 20", short: "Daily 20",
        why: p.task.title + " · about " + (p.minutes || 20) + " min", mins: p.minutes || 20, done: !!p.done,
        go: function () { KOS.show("code", { page: "task", id: p.task.id, from: "daily" }); } });
      if (p.lesson) return Object.assign(base, { daily: "Daily 20", title: "Code · " + (p.caughtUp ? "cover " + p.lesson.ref + " next" : "finish " + p.lesson.ref + " first"), short: (p.caughtUp ? "cover " : "finish ") + p.lesson.ref,
        why: p.lesson.ref + " " + p.lesson.title + (p.caughtUp ? " · every task so far is passed" : " · the Daily 20 starts once it's covered"), mins: null, done: false,
        go: function () { KOS.show("ref", { subject: "code", ref: p.lesson.ref }); } });
      return Object.assign(base, { done: true });
    }
    if (s.sid === "ja") {
      var J = KOS.ja, jp = safe(function () { return J.planDay(day); }, null);
      if (!jp) return null;
      var rn = jp.reviews.n, by = {};
      safe(function () { return J.due(day); }, []).forEach(function (q) {
        var k = String(q && (q.key || q.k || q) || ""), sk = k.split("|")[1];
        if (sk) by[sk] = (by[sk] || 0) + 1;
      });
      var SK = { R: "reading", L: "listening", W: "writing", S: "speaking" };
      var subs = ["R", "L", "W", "S"].filter(function (k) { return by[k]; }).map(function (k) { return by[k] + " " + SK[k]; });
      base.review = rn ? { n: rn, label: "Japanese", sub: subs.join(" · ") || "reviews", go: function () { KOS.show("japanese", { page: "session", id: "reviews" }); } } : null;
      var learnedToday = safe(function () {
        var ls = J.peek().lessons || {};
        return Object.keys(ls).some(function (id) { return onDay(ls[id] && ls[id].doneAt, day); });
      }, false);
      if (rn) return Object.assign(base, { daily: "Reviews", title: "Japanese · " + rn + " review" + (rn === 1 ? "" : "s"), short: rn + " review" + (rn === 1 ? "" : "s"),
        why: "about " + Math.max(1, jp.reviews.min) + " min" + (jp.learn ? " · next " + jp.learn.lesson : ""), mins: Math.max(1, jp.reviews.min), done: false,
        go: base.review.go });
      if (jp.learn && !learnedToday) return Object.assign(base, { daily: "Next lesson", title: "Japanese · " + jp.learn.lesson + " " + jp.learn.title, short: "next " + jp.learn.lesson,
        why: "the next lesson · about " + Math.max(5, jp.learn.min || 10) + " min", mins: Math.max(5, jp.learn.min || 10), done: false,
        go: function () { KOS.show("japanese", { page: "session", id: "learn-" + jp.learn.lesson }); } });
      return Object.assign(base, { done: true });
    }
    if (s.sid === "mind") {
      var Mi = KOS.mind, mp = safe(function () { return Mi.planDay(day); }, null);
      if (!mp) return null;
      var mk = safe(function () { return Mi.due(day, true); }, []), units = {};
      mk.forEach(function (k) {
        var c = safe(function () { return Mi.concept(String(k).split(":")[0]); }, null), l = c && safe(function () { return Mi.lesson(c.lesson); }, null);
        if (l && l.unit) units[l.unit] = true;
      });
      base.review = mk.length ? { n: mk.length, label: "Mind", sub: (Object.keys(units).slice(0, 2).join(", ") || "Mind") + " cards",
        go: function () { KOS.show("mind", { page: "cards" }); } } : null;
      var d = safe(function () { return Mi.peekUi().daily; }, null);
      var doneM = !!(d && d.day === day && d.doneAt), rv = base.revisits = safe(function () { return Mi.revisitsDue(day).length; }, 0);
      if (!mp.total && !doneM) return Object.assign(base, { done: true });
      return Object.assign(base, { daily: "Daily 15", title: "Mind · the Daily 15", short: "Daily 15",
        why: mp.exam ? "reviews only until your exams end · about 5 min" : [mp.reviews.n ? mp.reviews.n + " card" + (mp.reviews.n === 1 ? "" : "s") : null,
          mp.sitting ? "a sitting of " + mp.sitting.lesson : null, mp.question ? "one question" : null, rv ? rv + " to revisit" : null].filter(Boolean).join(" · ") + " · about " + (mp.exam ? 5 : 15) + " min",
        mins: mp.exam ? 5 : 15, done: doneM, go: function () { KOS.show("mind", { page: "daily" }); } });
    }
    if (s.sid === "creatives") {
      /* three spaces, one row a day (invariant 156a): the space you are in, or the next one begun
         when it has nothing for today; its name, mark and hue are the space's */
      var CR = KOS.creatives, planOf = function (tid) { return safe(function () { return CR.planDay(day, { space: tid }); }, null); };
      var cur = safe(function () { return CR.currentTrack(); }, null);
      var begun = safe(function () { return CR.spaces().map(function (x) { return x.id; }).filter(CR.started); }, []);
      /* a desk only glanced at never takes the day from one you work in */
      var plans = (begun.indexOf(cur) >= 0 ? [cur].concat(begun.filter(function (x) { return x !== cur; })) : begun.length ? begun : [cur]).map(planOf).filter(Boolean);
      var cp = plans.filter(function (x) { return x.state === "today"; })[0] || plans[0] || null;
      var csp = safe(function () { return CR.space(cp ? cp.space : cur); }, null), cn = safe(function () { return CR.cardsDue(); }, 0);
      if (csp) { base.mark = csp.mark; base.hue = csp.hue; base.name = csp.name; }
      base.review = cn ? { n: cn, label: "Creatives", sub: "theory cards", go: function () { KOS.show("review", { tab: "due", run: "creatives:*" }); } } : null;
      if (!cp || cp.state !== "today") return Object.assign(base, { done: true });
      var made = safe(function () {
        var w = CR.peek().works || {};
        return Object.keys(w).some(function (id) { return onDay(w[id] && w[id].at, day); });
      }, false) || ledgerToday("creatives", day);
      var what = cp.study ? cp.study.lesson + "·" + cp.study.study + " " + cp.study.t : cp.project ? cp.project.project.t : cp.cards + (cp.cards === 1 ? " card" : " cards");
      return Object.assign(base, { daily: "Daily Creative", title: (csp ? csp.name : "Creatives") + " · the Daily Creative", short: "Daily Creative",
        why: what + (cp.total ? " · about " + cp.total + " min" : ""), mins: cp.total || null, done: made,
        go: function () {
          if (cp.study) {
            var w0 = safe(function () { return CR.studyWorks(cp.study.lesson, cp.study.study)[0]; }, null);
            if (w0) KOS.show("creatives", { page: "check", id: w0.id });
            else if (KOS.crStartStudy && KOS.lazy.ready("content-creatives")) KOS.crStartStudy(cp.study.lesson, cp.study.study);
            /* Creatives' pages and its lessons' words load on first use */
            else if (KOS.lazy) KOS.lazy.need(["page-creatives", "content-creatives"]).then(function () { KOS.crStartStudy(cp.study.lesson, cp.study.study); }, function () { KOS.show("creatives", { space: cp.space }); });
            else KOS.show("creatives", { space: cp.space });
          } else if (cp.project) KOS.show("creatives", { page: "project", id: safe(function () { return CR.lesson(cp.project.project.after).unit; }, null) });
          else KOS.show("due");
        } });
    }
    return null;
  }
  function spaces(day) {
    /* the spaces keep the calendar day, as their own desks do */
    day = day || KOS.srs.todayISO();
    return SPACES.filter(function (s) { return startedSpace(s.sid); })
      .map(function (s) { return safe(function () { return spaceRow(s, day); }, null); }).filter(Boolean);
  }
  function space(sid, day) { return spaces(day).filter(function (x) { return x.sid === sid; })[0] || null; }

  KOS.today = { build: build, load: load, money: money, moneyMonth: moneyMonth, free: free, bag: bag, kit: kit, schoolHours: schoolHours, isHoliday: isHoliday, day: today, MIN_FREE: MIN_FREE,
    spaces: spaces, space: space, SPACES: SPACES };
})();

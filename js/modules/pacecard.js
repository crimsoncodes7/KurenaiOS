/* Kurenai OS — modules/pacecard.js · Home's Week's plan card (invariants 82b, 84) and the rows of its Today and Upcoming cards (53). */
(function () {
  "use strict";
  var el = KOS.ui.el;
  var SUBJ = [
    { id: "compsci", name: "Computer Science", short: "CS" },
    { id: "maths", name: "Mathematics", short: "Maths" },
    { id: "it", name: "IT · Data Analytics", short: "IT" }
  ];
  var HUE = { compsci: "var(--cs)", maths: "var(--maths)", it: "var(--it)" };
  function hmMins(t) { var p = String(t || "").split(":"); return +p[0] * 60 + +p[1]; }
  /* Home's Today and Upcoming, read once (a pure read, invariant 53):
     items = Today's rows; mustUp = the homework that leads Upcoming;
     counts = the other countdowns, and pick(n) the n of them to show */
  KOS.homeDay = function (today, fresh) {
    var H = KOS.hub._, SUBJ_HUE = H.SUBJ_HUE, SUBJ_SHORT = H.SUBJ_SHORT, todayItems = [];
    var AS = KOS.assignments, P = fresh ? null : KOS.pacing;
    /* #736: homework that is overdue or due within two days always shows,
       once: due today in Today, the rest in Upcoming's first rows */
    var must = AS && KOS.todo.homework ? KOS.todo.homework().filter(AS.isOpen) : [];
    var mustToday = must.filter(function (a) { return a.due === today && !AS.isOverdue(a); });
    var mustUp = must.filter(function (a) { return mustToday.indexOf(a) === -1; });
    function dueRow(a) {
      return { title: a.title, sub: KOS.relDue(a.due, { time: a.dueTime, late: AS.isOverdue(a) }) + (a.subject ? " · " + (SUBJ_SHORT[a.subject] || a.subject) : ""),
        hue: SUBJ_HUE[a.subject] || "var(--muted)", when: AS.isOverdue(a) ? "Overdue" : a.due === today ? a.dueTime || "Today" : AS.daysLeft(a) === 1 ? "Tomorrow" : new Date(a.due + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short" }), now: true,
        ui: "asg.urgent", go: function () { KOS.todo.openAsg(a.id); } };
    }
    /* #754: the exam plan's session for today leads the card */
    (P && P.sessionsOn ? P.sessionsOn(today) : []).forEach(function (x) {
      todayItems.push({ title: x.entry.title, sub: "Exam session · " + P.sessionLine(x), hue: SUBJ_HUE[x.entry.subject] || "var(--muted)",
        when: x.entry.done ? "Done" : x.date ? "Today" : "This week", done: x.entry.done, now: !x.entry.done, ui: "home.exam-session",
        go: function () { if (x.exam) KOS.show("exams", x.exam.id); else P && KOS.show("pacing", { wb: x.entry.wb }); } });
    });
    mustToday.forEach(function (a) { todayItems.push(dueRow(a)); });
    /* a timed event leaves the card once it is over: its end time, else its
       start plus its length, else its start (all-day events stay the day) */
    var nowMin = new Date().getHours() * 60 + new Date().getMinutes();
    (KOS.calendar.eventsOn ? KOS.calendar.eventsOn(today) : []).filter(function (e) {
      if (!e.time) return true;
      var end = e.endTime ? hmMins(e.endTime) : hmMins(e.time) + (e.durationMins || 0);
      if (e.endTime && end < hmMins(e.time)) return true;   /* runs past midnight */
      return end > nowMin;
    }).forEach(function (e) {
      todayItems.push({ title: e.title, sub: (e.type ? e.type.charAt(0).toUpperCase() + e.type.slice(1) : "") + (e.subject ? " · " + SUBJ_SHORT[e.subject] : "") + (e.ref ? " · " + e.ref : ""),
        hue: SUBJ_HUE[e.subject] || "var(--muted)", when: e.time ? (e.time >= "18:00" ? "Tonight" : e.time) : "Today",
        now: e.type === "exam" || e.type === "deadline", go: function () { KOS.todo.openEvent(e, today); } });
    });
    /* the class lessons on today's timetable, one row each — the plan's
       lessons dated by the class timetable (KOS.pacing.lessonPlan). Only
       the Today card lists single lessons; Upcoming keeps the milestones. */
    /* one row per class row: its title leads (the scheme of work's lesson
       text is the detail beneath), and a ticked day reads "Done", never
       "Sat", which read as Saturday (review) */
    var byRow = [];
    (P && P.lessonsOn ? P.lessonsOn(today) : []).forEach(function (x) {
      var g = byRow.filter(function (r) { return r.entry === x.entry; })[0];
      if (!g) byRow.push(g = { entry: x.entry, lessons: [], done: true, flag: false });
      if (!x.lesson.whole && x.lesson.text !== x.entry.title) g.lessons.push(x.lesson.text);
      if (!x.sat) g.done = false;
      if (x.lesson.tone !== "lesson") g.flag = true;
    });
    byRow.forEach(function (g) {
      var e = g.entry;
      todayItems.push({ title: e.title, sub: ["In class", SUBJ_SHORT[e.subject]].concat(g.lessons.length ? [g.lessons.join("; ")] : []).join(" · "),
        hue: SUBJ_HUE[e.subject] || "var(--muted)", when: g.done ? "Done" : "In class", now: !g.done && g.flag,
        done: g.done, ui: "home.lesson", go: function () { KOS.show("pacing", { wb: e.wb }); } });
    });
    /* what is today's stands under Today only; a class week with no day of
       its own ("Mock exam week") joins it there */
    var counts = (KOS.calendar.countdowns ? KOS.calendar.countdowns() : []).filter(function (c) {
      if (c.kind === "pacing" && fresh) return false;
      if (c.kind === "assignment" && must.indexOf(c.assignment) !== -1) return false;
      if (c.days > 0) return true;
      if (c.kind === "pacing" && !byRow.some(function (g) { return g.entry === c.entry; })) {
        todayItems.push({ title: c.title, sub: c.meta.split(" · ").slice(0, -1).join(" · "), hue: SUBJ_HUE[c.entry.subject] || "var(--muted)", when: "This week",
          ui: "home.lesson", go: function () { KOS.show("pacing", { wb: c.entry.wb }); } });
      }
      return false;
    });
    function isExam(c) { return c.kind === "exam" || (c.ev && c.ev.type === "exam"); }
    /* the nearest exam and the next real exam each keep a line, then
       whatever is soonest */
    function pick(slots) {
      var keep = [];
      [counts.filter(isExam)[0], counts.filter(function (c) {
        var x = c.ev && c.ev.assessmentId && KOS.exams ? KOS.exams.get(c.ev.assessmentId) : null;
        return !!x && x.tier === "real_exam";
      })[0]].forEach(function (c) { if (c && keep.indexOf(c) === -1) keep.push(c); });
      keep = keep.slice(0, Math.max(slots, 1));
      counts.forEach(function (c) { if (keep.length < slots && keep.indexOf(c) === -1) keep.push(c); });
      return counts.filter(function (c) { return keep.indexOf(c) !== -1; });
    }
    return { items: todayItems, mustUp: mustUp, counts: counts, dueRow: dueRow, isExam: isExam, pick: pick };
  };
  /* the nearest exam, mock or test whose scope names topics */
  function nearestExam(today) {
    var E = KOS.exams, out = null;
    if (!E || !E.upcoming) return null;
    E.upcoming(today).some(function (a) {
      if (a.tier === "deadline") return false;
      var ls = E.leaves(a);
      if (ls.length) out = { a: a, leaves: ls };
      return !!out;
    });
    return out;
  }
  /* Home card: this week's plan, tickable in place; returns null when empty. */
  function homeCard() {
    if (!KOS.pacing || !KOS.pacing.weeks().length) return null;
    var d = KOS.pacing.dueThisWeek();
    if (!d.week) return null;
    var classRows = KOS.pacing.entriesFor(d.week.wb, null, "school");
    if (!d.rows.length && !d.carried.length && !d.done.length && !classRows.length) return null;
    var card = el("section", { class: "k-card k-plan", "data-ui": "pace.home", "aria-label": "This week's plan" });
    function subj(id) { return (SUBJ.filter(function (x) { return x.id === id; })[0] || {}).short || ""; }
    function paint() {
      d = KOS.pacing.dueThisWeek();
      card.innerHTML = "";
      var total = d.rows.length + d.done.length;
      /* #471: this week first — today's exam session at its head — then
         earlier rows inside the nearest exam's topics; the rest waits
         behind one Catch up link, with no count of what is owed */
      var CAP = 5, today = KOS.srs.todayISO(), soon = {};
      KOS.pacing.sessionsOn(today).forEach(function (x) { soon[x.entry.id] = x.date ? "Today" : "This week"; });
      var exam = nearestExam(today);
      var mine = d.rows.filter(function (e) { return soon[e.id]; }).concat(d.rows.filter(function (e) { return !soon[e.id]; }));
      var forExam = !exam ? [] : d.carried.filter(function (c) {
        return c.entry.refs.some(function (r) { return exam.leaves.indexOf(c.entry.subject + ":" + r) !== -1; });
      });
      var picks = mine.slice(0, CAP).map(function (e) { return { e: e }; });
      forExam.slice(0, CAP - picks.length).forEach(function (c) { picks.push({ e: c.entry, exam: exam.a }); });
      var shownExam = picks.filter(function (p) { return p.exam; }).length;
      var statusTxt = !total ? "Nothing planned" : d.carried.length ? "" : "On track";
      card.appendChild(el("div", { class: "k-plan-head", "data-ui": "cal.countdown-head" }, [
        el("div", { class: "k-plan-head-top" }, [
          el("span", { class: "k-card-title", text: "Week's plan" }),
          el("button", { type: "button", class: "k-link", text: "Pacing →", onclick: function () { KOS.show("pacing", { wb: d.week.wb }); } })
        ]),
        el("div", { class: "k-plan-head-sub" }, [
          statusTxt ? el("span", { class: "k-plan-status", text: statusTxt }) : null,
          el("span", { class: "k-plan-count", text: (total ? d.done.length + " of " + total + " · " : "") + d.week.label }),
          total ? el("span", { class: "k-plan-segs", role: "img", "aria-label": d.done.length + " of " + total + " ticked" },
            d.done.concat(d.rows).map(function (e) { return el("span", { "data-state": e.done ? "done" : null }); })) : null
        ].filter(Boolean))
      ]));
      var list = el("div", { class: "k-plan-list" });
      function row(e, forExam) {
        var tick = el("input", { type: "checkbox", "aria-label": "Tick off " + e.title,
          onchange: function () {
            /* #472: said and undone like a reminder's tick */
            var on = tick.checked;
            function set(v) { KOS.pacing.setDone(e.id, v); if (card.isConnected) paint(); }
            set(on);
            KOS.ui.toast(e.title + (on ? " · ticked in your plan" : " · unticked"), false, { label: "Undo", run: function () { set(!on); KOS.ui.toast(e.title + " · undone"); } });
            var next = card.querySelector(".k-plan-tick input");
            if (next) next.focus({ preventScroll: true });
          } });
        tick.checked = !!e.done;
        var r = el("div", { class: "k-plan-row", "data-ui": "pace.home-row", style: "--row-c: " + HUE[e.subject] }, [
          el("label", { class: "k-plan-tick", "data-ui": "pace.tick" }, [tick]),
          el("button", { type: "button", class: "k-plan-title", title: forExam ? "In the topics of " + forExam.title : e.title,
            onclick: function () {
              var first = e.refs && e.refs[0];
              if (first) KOS.show("ref", { subject: e.subject, ref: first });
              else KOS.show("pacing", { wb: e.wb });
            } }, [el("span", { class: "k-plan-title-t", text: e.title })]),
          el("span", { class: "k-plan-subj", text: subj(e.subject) }),
          forExam ? el("span", { class: "k-chip", text: "Exam topic" }) : soon[e.id] ? el("span", { class: "k-chip", text: soon[e.id] }) : null
        ].filter(Boolean));
        if (forExam) KOS.ui.state(r, "is-exam", true);
        if (e.done) KOS.ui.state(r, "is-done", true);
        return r;
      }
      picks.forEach(function (p) { list.appendChild(row(p.e, p.exam)); });
      if (!picks.length) list.appendChild(el("p", { class: "k-plan-foot", text: "Nothing left to tick this week." }));
      card.appendChild(list);
      var more = d.rows.length - (picks.length - shownExam), foot = [];
      function open() { KOS.show("pacing", { wb: d.week.wb }); }
      if (more > 0) foot.push(el("button", { type: "button", class: "k-plan-more", text: more + " more this week", onclick: open }));
      if (d.carried.length > shownExam) foot.push(el("button", { type: "button", class: "k-plan-more", "data-ui": "pace.catch-up", text: "Catch up on earlier weeks", onclick: open }));
      if (classRows.length) {
        var clsTxt = classRows.slice(0, 2).map(function (e) { return subj(e.subject) + " " + e.title; }).join(" · ")
          + (classRows.length > 2 ? " · +" + (classRows.length - 2) + " more" : "");
        foot.push(el("div", { class: "k-plan-class" }, ["In class: ", el("span", { class: "k-soft", text: clsTxt })]));
      }
      if (foot.length) card.appendChild(el("div", { class: "k-plan-foot" }, foot));
    }
    paint();
    return card;
  }
  KOS.pacingHomeCard = homeCard;
})();

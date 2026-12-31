/* Kurenai OS — modules/pacecard.js · Home's Week's plan card (invariants 82b, 84). */
(function () {
  "use strict";
  var el = KOS.ui.el;
  var SUBJ = [
    { id: "compsci", name: "Computer Science", short: "CS" },
    { id: "maths", name: "Mathematics", short: "Maths" },
    { id: "it", name: "IT · Data Analytics", short: "IT" }
  ];
  var HUE = { compsci: "var(--cs)", maths: "var(--maths)", it: "var(--it)" };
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

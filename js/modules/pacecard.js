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
      var behind = d.carried.length;
      var CAP = 5, picks = [];
      d.carried.forEach(function (c) { if (picks.length < CAP) picks.push({ e: c.entry, c: c }); });
      var sc = picks.length;
      d.rows.forEach(function (e) { if (picks.length < CAP) picks.push({ e: e, c: null }); });
      var sameLag = sc > 0 && sc === picks.length && picks.every(function (p) { return p.c && p.c.weeksLate === picks[0].c.weeksLate; }) ? picks[0].c.weeksLate : 0;
      var statusTxt = behind ? behind + " behind" + (sameLag ? " · " + sameLag + (sameLag === 1 ? " wk" : " wks") : "") : total ? "On track" : "Nothing planned";
      card.appendChild(el("div", { class: "k-plan-head", "data-ui": "cal.countdown-head" }, [
        el("div", { class: "k-plan-head-top" }, [
          el("span", { class: "k-card-title", text: "Week's plan" }),
          el("button", { type: "button", class: "k-link", text: "Pacing →", onclick: function () { KOS.show("pacing", { wb: d.week.wb }); } })
        ]),
        el("div", { class: "k-plan-head-sub" }, [
          el("span", { class: "k-plan-status", "data-state": behind ? "behind" : null, text: statusTxt }),
          el("span", { class: "k-plan-count", text: (total ? d.done.length + " of " + total + " · " : "") + d.week.label }),
          total ? el("span", { class: "k-plan-segs", role: "img", "aria-label": d.done.length + " of " + total + " ticked" },
            d.done.concat(d.rows).map(function (e) { return el("span", { "data-state": e.done ? "done" : null }); })) : null
        ].filter(Boolean))
      ]));
      var list = el("div", { class: "k-plan-list" });
      function row(e, carry) {
        var tick = el("input", { type: "checkbox", "aria-label": "Tick off " + e.title,
          onchange: function () { KOS.pacing.setDone(e.id, tick.checked); paint(); } });
        tick.checked = !!e.done;
        var from = carry ? (KOS.pacing.weekAt(carry.fromWb) || {}).label || carry.fromWb : null;
        var r = el("div", { class: "k-plan-row", "data-ui": "pace.home-row", style: "--row-c: " + HUE[e.subject] }, [
          el("label", { class: "k-plan-tick", "data-ui": "pace.tick" }, [tick]),
          el("button", { type: "button", class: "k-plan-title", title: carry ? "Carried from " + from : e.title,
            onclick: function () {
              var first = e.refs && e.refs[0];
              if (first) KOS.show("ref", { subject: e.subject, ref: first });
              else KOS.show("pacing", { wb: e.wb });
            } }, [e.title]),
          el("span", { class: "k-plan-subj", text: subj(e.subject) }),
          sameLag ? null : el("span", { class: "k-chip", text: carry ? carry.weeksLate + "w late" : "this wk" })
        ].filter(Boolean));
        if (carry) KOS.ui.state(r, "is-carried", true);
        if (e.done) KOS.ui.state(r, "is-done", true);
        return r;
      }
      picks.forEach(function (p) { list.appendChild(row(p.e, p.c)); });
      if (!picks.length) list.appendChild(el("p", { class: "k-plan-foot", text: "Nothing left to tick this week." }));
      card.appendChild(list);
      var mc = d.carried.length - sc, mw = d.rows.length - (picks.length - sc);
      var more = [mc > 0 ? mc + " more behind" : 0, mw > 0 ? mw + " more this week" : 0].filter(Boolean).join(" · ");
      var foot = [];
      if (more) foot.push(el("button", { type: "button", class: "k-plan-more", text: more,
        onclick: function () { KOS.show("pacing", { wb: d.week.wb }); } }));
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

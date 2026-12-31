/* Kurenai OS — modules/examshell.js · KOS.examShell
   Exams & Papers, reworked around one exam (docs/exams-rework-plan.md §3–§4,
   design turns 45–47; replaces the tool-organised hub of 29a–29ac).

     #/exams                         All exams (45a): the next exam with
                                     today's session, then every exam as a row
     #/exams/<tab>                   timetable · results · library · load
     #/exams/<id>[/<section>[/<sub>]]  one exam (45b): the header above a
                                     sidebar of eight sections
       today · plan · topics · revise[/<chapter>] · questions[/<set>]
       · papers · review[/<page>] · day
     Old routes redirect (D3): readiness → today, practice → review,
     guide and deep → revise; the hub's readiness, plan, season and
     practice → All exams.

   The sidebar is 216 px; at 1240 and below it lies flat as a strip under
   the header, at 860 and below it is one Sections button with a sheet,
   and on the phone (700) the exam is a list of its sections with one open
   at a time (45h, D5: Today, Plan, Topics, Revise, Cards, Review and On
   the day, which comes first in the last two days).

   Where an exam opens follows its date: Today; On the day from the evening
   before; How it went once it has been sat, when Today, Plan and On the day
   have nothing left to say and go.

   Pages only READ (invariants 54, 129): a render writes nothing. A click
   writes through KOS.examSession, KOS.exams, KOS.rag or KOS.pacing.
   Kind and RAG are glyph and word; Behind and Red are the fixed --alarm
   with a mark and a word (invariant 26a).                               */
(function () {
  "use strict";
  var el = KOS.ui.el;
  function E() { return KOS.exams; }
  function S() { return KOS.examSession; }
  function U() { return KOS.examUI; }
  function today() { return KOS.srs.todayISO(); }
  function announce(t) { if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce(t); }
  function btn(t, k, f, x) { return U().btn(t, k, f, x); }
  function pct(v) { return Math.round(100 * v) + "%"; }
  var RAG = { r: ["▲", "Red", "danger"], a: ["◐", "Amber", "amber"], g: ["●", "Green", "green"] };
  /* the full Companion's index (#/exams/<id>/deep) keeps its address: Revise's
     shapes open it, one shape or all of them */
  var REDIRECT = { readiness: "today", overview: "today", practice: "review", guide: "revise" };
  var PHONE = { outcome: 1, today: 1, plan: 1, topics: 1, revise: 1, cards: 1, review: 1, day: 1 };

  function mins(m) { return m ? U().mins(m) : ""; }
  function hm(m) { if (m == null) return ""; var h = Math.floor(m / 60), r = Math.round(m % 60); return h ? h + " h " + ("0" + r).slice(-2) : r + " min"; }

  /* ---------------- small parts ---------------- */
  function ragChip(t, onTap) {
    var x = RAG[t.rag];
    var b = el("button", { type: "button", class: "k-chip k-xs-rag", "data-ui": "exams.rag", "data-tone": x ? x[2] : "muted", "data-rag": t.rag || "none",
      "aria-label": "Confidence for " + t.title + ": " + (x ? x[1] : "not rated") + ". Change it.",
      onclick: function (e) { e.stopPropagation(); onTap(); } }, x ? [el("span", { "aria-hidden": "true", text: x[0] + " " }), x[1]] : [el("span", { "aria-hidden": "true", text: "○ " }), "Rate it"]);
    /* a long press clears (45d) */
    var timer = null;
    b.addEventListener("pointerdown", function () { timer = setTimeout(function () { timer = "fired"; S().clearRag(t); announce(t.title + " cleared."); KOS.rerender(); }, 650); });
    b.addEventListener("pointerup", function () { if (timer && timer !== "fired") clearTimeout(timer); });
    b.addEventListener("pointerleave", function () { if (timer && timer !== "fired") clearTimeout(timer); });
    b.addEventListener("click", function (e) { if (timer === "fired") { e.stopImmediatePropagation(); timer = null; } }, true);
    return b;
  }
  function bar(p, tone) {
    return el("span", { class: "k-xs-bar", "data-tone": tone || null, "aria-hidden": "true" }, [el("span", { style: "inline-size: " + Math.round(100 * Math.max(0, Math.min(1, p || 0))) + "%" })]);
  }
  /* a progress mark: a ring by fraction with its figure, ✓ done, a dash
     when there is no measure yet (45b) */
  function markEl(m) {
    if (!m) return el("span", { class: "k-xs-mark", "data-state": "none" }, [el("span", { class: "k-xs-markfig", text: "–" })]);
    if (m.of && m.n >= m.of) return el("span", { class: "k-xs-mark", "data-state": "done" }, [el("span", { class: "k-xs-markfig", text: m.n + "/" + m.of }), el("span", { class: "k-xs-tick", "aria-hidden": "true", text: "✓" })]);
    var p = m.of ? m.n / m.of : m.n ? 0.5 : 0;
    return el("span", { class: "k-xs-mark" }, [el("span", { class: "k-xs-markfig", text: m.fig || (m.of ? m.n + "/" + m.of : String(m.n)) }), tinyRing(p)]);
  }
  /* a 16 px ring by fraction: the track and the arc, nothing else */
  function tinyRing(p) {
    var NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 16 16"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("class", "k-xs-ring");
    var c = 2 * Math.PI * 6;
    [["k-xs-ringtrack", null], ["k-xs-ringfill", p]].forEach(function (x) {
      if (x[1] === 0) return;
      var n = document.createElementNS(NS, "circle");
      n.setAttribute("class", x[0]); n.setAttribute("cx", "8"); n.setAttribute("cy", "8"); n.setAttribute("r", "6");
      if (x[1] != null) { n.setAttribute("stroke-dasharray", (c * Math.max(0.04, Math.min(1, x[1]))).toFixed(1) + " " + c.toFixed(1)); n.setAttribute("transform", "rotate(-90 8 8)"); }
      svg.appendChild(n);
    });
    return svg;
  }
  /* the sections a tier has: a retrieval quiz is recall only (no plan of
     papers, no question sets); every other tier has all eight */
  var TIER_SECTIONS = { retrieval_test: ["today", "topics", "revise", "review", "day"] };
  var OUTCOME = ["outcome", "果", "How it went"], AHEAD = { today: 1, plan: 1, day: 1 };
  function sectionsFor(a) {
    var only = TIER_SECTIONS[a.tier], over = a.tier !== "deadline" && E().isSat(a);
    var list = S().SECTIONS.filter(function (s) { return (!only || only.indexOf(s[0]) !== -1) && !(over && AHEAD[s[0]]); });
    return over ? [OUTCOME].concat(list) : list;
  }
  /* the exam day, and the evening before it (from 17:00) */
  function dayNear(a) { var n = E().daysTo(a); return !E().isSat(a) && (n === 0 || (n === 1 && new Date().getHours() >= 17)); }
  function openOn(a) {
    if (a.tier !== "deadline" && E().isSat(a)) return "outcome";
    if (a.tier !== "deadline" && dayNear(a)) return "day";
    return E().leaves(a).length ? "today" : "topics";
  }
  function markWords(m) { return !m ? "no measure yet" : m.of ? m.n + " of " + m.of : String(m.n); }
  function stateWord(a) {
    var X = E();
    if (a.tier !== "deadline" && !X.leaves(a).length) return ["Needs a scope", "amber", "!"];
    if (a.tier !== "deadline" && a.result) return ["Result in", "green", "✓"];
    if (a.tier !== "deadline" && X.isSat(a)) return ["Waiting for a result", "amber", "◌"];
    var rd = X.readiness(a);
    if (a.tier === "deadline") return rd && rd.milestones && rd.milestones.overdue.length ? ["Behind", "danger", "▼"] : rd && rd.milestones && rd.milestones.done ? ["Started", "muted", "◐"] : ["Not started", "muted", "○"];
    if (rd && rd.band && rd.band.band === "risk") return ["Behind", "danger", "▼"];
    if (rd && rd.band && (rd.band.band === "on" || rd.band.band === "ready")) return ["On track", "teal", "●"];
    /* a topic rated is not a topic practised (15) */
    var started = X.attemptsFor(a).length || S().topics(a).some(function (t) { return t.last; });
    return started ? ["Started", "muted", "◐"] : ["Not started", "muted", "○"];
  }
  function stateChip(a) { var w = stateWord(a); return el("span", { class: "k-chip", "data-ui": "exams.state", "data-tone": w[1] }, [el("span", { "aria-hidden": "true", text: w[2] + " " }), w[0]]); }
  function progressOf(a) {
    if (a.tier === "deadline") { var ms = a.milestones || []; return ms.length ? { n: ms.filter(function (m) { return m.done; }).length, of: ms.length, unit: "milestones" } : null; }
    var tops = S().topics(a);
    return tops.length ? { n: tops.filter(function (t) { return t.rag; }).length, of: tops.length, unit: a.subject === "maths" ? "chapters" : "topics" } : null;
  }

  /* ---------------- All exams (45a) ---------------- */
  var TABS = [["exams", "Exams"], ["timetable", "Timetable"], ["results", "Results"], ["library", "Practice"], ["load", "Load"]];
  function hubHead(main, tab) {
    var acts = [
      btn("↓ Import timetable", "quiet", function () { U().importDialog(); }, { "data-ui": "exams.import" }),
      btn("＋ Log a result", "", function () { KOS.trackerLog({}, function () { KOS.rerender(); }); }, { "data-ui": "exams.log" }),
      btn("＋ New assessment", "primary", function () { KOS.examEditor(null, {}, function (a) { KOS.show("exams", { id: a.id, tab: "topics" }); }); }, { "data-ui": "exams.add" })];
    main.appendChild(KOS.ui.pageHeader({ kicker: "試 · Exams & Papers", title: "All exams", className: "k-ex-head", actions: acts }));
    var up = E().upcoming().filter(function (a) { return !a.archived && (a.tier === "deadline" || !E().isSat(a)); });
    var tabs = KOS.ui.tabs(TABS.map(function (t) {
      return { label: t[1], active: t[0] === tab, count: t[0] === "exams" ? up.length : null,
        /* Practice opens on your attempts; its Paper files are one tab in */
        onSelect: function () { if (t[0] !== tab) KOS.show("exams", t[0] === "exams" ? null : t[0] === "library" ? "practice" : t[0]); } };
    }), { variant: "workspace", label: "Exams & Papers", edge: true });
    tabs.setAttribute("data-ui", (tabs.getAttribute("data-ui") || "") + " exams.tabs");
    main.appendChild(el("div", { class: "k-ex-tabsrow", "data-ui": "exams.tabsrow" }, [tabs]));
  }
  function stepRow(a, s, i, o) {
    o = o || {};
    var lead = s.done ? el("span", { class: "k-xs-stepn", "data-state": "done", "aria-hidden": "true", text: "✓" })
      : s.running ? el("span", { class: "k-xs-stepn", "data-state": "running", "aria-hidden": "true" })
      : el("span", { class: "k-xs-stepn", "aria-hidden": "true", text: String(i + 1) });
    var acts = s.done ? el("span", { class: "k-xs-done", text: "✓ Done" })
      : s.running && !o.compact ? el("span", { class: "k-xs-stepacts" }, [btn("Pause", "sm", function () { S().pause(a); announce("Paused."); KOS.rerender(); }, { "data-ui": "exams.step-pause" }),
        btn("Continue", "primary sm", function () { go(a, s); }, { "data-ui": "exams.step-continue" })])
      : btn("Start", (o.primary ? "primary " : "") + "sm", function () { S().start(a, s); go(a, s); }, { "data-ui": "exams.step-start", "aria-label": "Start: " + s.title });
    var row = el("div", { class: "k-xs-step", "data-ui": "exams.step", "data-kind": s.kind, "data-state": s.done ? "done" : s.running ? "running" : null }, [
      lead,
      el("div", { class: "k-xs-stepmain" }, [
        el("div", { class: "k-xs-steptitle" }, [el("span", { class: "k-xs-stepglyph", "aria-hidden": "true", text: s.glyph }), el("span", { text: s.title })]),
        el("div", { class: "k-xs-stepwhy", text: s.reason }),
        s.running && s.progress ? el("div", { class: "k-xs-stepprog" }, [el("span", { class: "k-mono", text: s.progress.n + " of " + s.progress.of }), s.progress.text ? el("span", { text: s.progress.text }) : null, bar(s.progress.n / s.progress.of, "crimson")].filter(Boolean)) : null
      ].filter(Boolean)),
      el("span", { class: "k-xs-stepmins k-mono", text: s.mins ? (s.mins >= 60 ? hm(s.mins) : s.mins + " min") : s.inPaper ? "in the paper" : "" }),
      acts]);
    return row;
  }
  /* a step opens where the work is done */
  function go(a, s) {
    var g = s.go || {};
    if (s.kind === "redo" && KOS.examRedo) {
      var due = KOS.examRedo.due(a);
      if (due.length) return KOS.examRedo.open(due, function () { KOS.rerender(); });
    }
    if (g.review) return KOS.show("review", { tab: "due", run: g.review });
    if (g.section) return KOS.show("exams", { id: a.id, tab: g.section, sub: g.sub || null });
  }
  function nextHero(a) {
    var td = S().today(a), days = E().daysTo(a), pg = progressOf(a), pr = a.preset ? E().preset(a.preset) : null;
    var steps = el("div", { class: "k-xs-steps", "data-ui": "exams.hero-steps" }, td.steps.map(function (s, i) { return stepRow(a, s, i, { compact: true }); }));
    return el("section", { class: "k-xs-hero", "data-ui": "exams.next", style: "--s: " + U().hueOf(a) }, [
      el("div", { class: "k-xs-herol" }, [
        el("span", { class: "k-ex-hero-mark", "aria-hidden": "true", lang: "ja", text: "試" }),
        el("div", { class: "k-ex-inline" }, [U().eyebrow("Next exam"), U().tierChip(a.tier, true)]),
        el("h2", { class: "k-xs-herotitle", text: a.title }),
        el("div", { class: "k-xs-herosub", text: [pr ? pr.board + " " + pr.paper : [a.board, a.paper].filter(Boolean).join(" "), KOS.spec.label ? null : null].filter(Boolean).join(" · ") + (a.subject && pr ? " · " + (KOS.spec.node(a.subject, (pr.include[0] || "").split(":")[1] || "") || {}).title : "").replace(/ · undefined$/, "") }),
        el("div", { class: "k-xs-herometa", text: [U().pretty(a.date), a.time, a.durationMins ? mins(a.durationMins) : null, a.marks ? a.marks + " marks" : null].filter(Boolean).join(" · ") }),
        el("span", { class: "k-ex-grow" }),
        el("div", { class: "k-xs-herodays" }, [el("b", { class: "k-mono", text: days === 0 ? "Today" : String(days) }), days ? U().muted(days === 1 ? "day left" : "days left") : null].filter(Boolean)),
        el("div", { class: "k-ex-inline" }, [stateChip(a), pg ? el("span", { class: "k-xs-prog" }, [el("span", {}, [el("b", { class: "k-mono", text: pg.n + " of " + pg.of }), " " + pg.unit]), bar(pg.n / pg.of)]) : null].filter(Boolean))
      ]),
      /* the day itself, and the evening before: where and when, not a chapter (12) */
      dayNear(a) ? el("div", { class: "k-xs-heror", "data-ui": "exams.hero-day" }, [
        el("div", { class: "k-xs-herohead" }, [el("b", { text: "On the day" })]),
        el("div", { class: "k-xs-herofacts" }, dayFacts(a)),
        el("div", { class: "k-ex-inline" }, [
          btn("Open the Exam Room", "primary", function () { KOS.show("exams", { id: a.id, tab: "room" }); }, { "data-ui": "exams.room-btn" }),
          btn("Open the exam", "quiet", function () { KOS.show("exams", a.id); }, { "data-ui": "exams.open" })])
      ]) : el("div", { class: "k-xs-heror" }, [
        el("div", { class: "k-xs-herohead" }, [el("b", { text: "Today's session" }),
          U().muted(td.steps.length ? td.steps.length + (td.steps.length === 1 ? " step" : " steps") + " · about " + hm(td.mins) : "nothing left"), el("span", { class: "k-ex-grow" }),
          td.paperDay ? U().muted("Paper day") : null].filter(Boolean)),
        td.steps.length ? steps : el("p", { class: "k-xs-quiet", text: E().leaves(a).length ? "Nothing left for today." : "Set the scope to plan today." }),
        el("div", { class: "k-ex-inline" }, [
          td.steps.length && td.done < td.steps.length ? btn("Start the session", "primary", function () {
            var s = td.steps.filter(function (x) { return !x.done; })[0]; S().start(a, s); go(a, s);
          }, { "data-ui": "exams.session-start" }) : null,
          btn("Open the exam", "quiet", function () { KOS.show("exams", a.id); }, { "data-ui": "exams.open" })].filter(Boolean))
      ])
    ]);
  }
  function upRow(a) {
    var days = E().daysTo(a), pg = progressOf(a), pr = a.preset ? E().preset(a.preset) : null;
    var meta = [a.subject ? U().SHORT[a.subject] : null, U().pretty(a.date), a.time, a.durationMins ? mins(a.durationMins) : null, a.marks ? a.marks + " marks" : null, a.location || null,
      a.tier === "deadline" ? "milestones" : null].filter(Boolean).join(" · ");
    var row = el("button", { type: "button", class: "k-xs-uprow", "data-ui": "exams.row", "data-id": a.id, style: "--s: " + U().hueOf(a),
      onclick: function () { KOS.show("exams", a.id); },
      onkeydown: function (e) {
        if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
        var rows = Array.prototype.slice.call(document.querySelectorAll("[data-ui~='exams.row']")), i = rows.indexOf(row);
        var nx = rows[i + (e.key === "ArrowDown" ? 1 : -1)];
        if (nx) { e.preventDefault(); nx.focus(); }
      } }, [
      U().dateBlock(a),
      el("span", { class: "k-ex-hbar", "aria-hidden": "true" }),
      el("span", { class: "k-xs-upmain" }, [
        el("span", { class: "k-ex-inline" }, [el("b", { class: "k-xs-uptitle", text: a.title }), U().tierChip(a.tier, true), a.provisional ? U().prov() : null].filter(Boolean)),
        el("span", { class: "k-ex-muted k-ex-ell", text: meta || (pr ? pr.title : "") })]),
      pg ? el("span", { class: "k-xs-upprog" }, [el("span", { class: "k-ex-muted" }, [el("b", { class: "k-mono", text: pg.n + " of " + pg.of }), " " + pg.unit]), bar(pg.n / pg.of)]) : el("span", { class: "k-xs-upprog" }),
      el("span", { class: "k-xs-upstate" }, [stateChip(a)]),
      U().daysLeftEl(days),
      el("span", { class: "k-xs-chev", "aria-hidden": "true", text: "›" })]);
    row.setAttribute("aria-label", a.title + ", " + U().TIER[a.tier][1] + (a.date ? ", " + U().pretty(a.date, { year: true }) + ", " + U().inDays(days) : "") + ", " + stateWord(a)[0]);
    /* the row opens the exam; its ⋯ sits beside it, never inside a button */
    return el("div", { class: "k-xs-uprowwrap" }, [row, examMenu(a)]);
  }
  function allExams(main) {
    hubHead(main, "exams");
    /* a sat exam stays here until its marks are in, then under Past (26) */
    var wait = E().awaiting(), waiting = {};
    wait.forEach(function (a) { waiting[a.id] = true; });
    var up = E().upcoming().filter(function (a) { return !a.archived && !waiting[a.id]; });
    /* sat this morning and marked already: past, not the next exam */
    var over = up.filter(function (a) { return a.tier !== "deadline" && E().isSat(a); });
    up = up.filter(function (a) { return over.indexOf(a) === -1; });
    var gone = over.concat(E().past().filter(function (a) { return !waiting[a.id]; }));
    var wrap = el("div", { class: "k-ex-page", "data-ui": "exams.all" });
    main.appendChild(wrap);
    if (wait.length) wrap.appendChild(waitingCard(wait));
    if (!up.length && (wait.length || gone.length)) {
      wrap.appendChild(el("div", { class: "k-card k-xs-quietcard", "data-ui": "exams.none-ahead" }, [el("span", { class: "k-ex-grow", text: "No exam ahead of you." }),
        btn("＋ New assessment", "sm", function () { KOS.examEditor(null, {}, function (a) { KOS.show("exams", { id: a.id, tab: "topics" }); }); })]));
      pastAndArchived(wrap, gone);
      return;
    }
    if (!up.length) {
      wrap.appendChild(KOS.ui.emptyState({ mark: "試", title: "Add your first exam", body: "A mock, a real exam, a test or a deadline: each gets its own page with today's session.",
        action: el("div", { class: "k-ex-inline" }, [btn("＋ New assessment", "primary", function () { KOS.examEditor(null, {}, function (a) { KOS.show("exams", { id: a.id, tab: "topics" }); }); }),
          btn("↓ Import timetable", "", function () { U().importDialog(); })]) }));
      return;
    }
    var horizon = KOS.srs.addDays(today(), 60);
    var exam = up.filter(function (a) { return a.tier !== "deadline" && a.date <= horizon; })[0];
    if (exam) wrap.appendChild(nextHero(exam));
    var near = up.filter(function (a) { return a.date <= KOS.srs.addDays(today(), 120); }), far = up.slice(near.length);
    var box = el("section", { class: "k-card k-xs-upcoming", "data-ui": "exams.upcoming" }, [
      el("div", { class: "k-ex-chead" }, [el("span", { class: "k-ex-ctitle", text: "Upcoming" }), U().muted("in date order")])]);
    var month = null;
    near.forEach(function (a) {
      var m = a.date.slice(0, 7);
      if (m !== month) {
        month = m;
        var d = a.date.split("-"), label = U().MONTHS ? ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][+d[1] - 1] + (d[0] !== today().slice(0, 4) ? " " + d[0] : "") : m;
        var sub = near.filter(function (x) { return x.date.slice(0, 7) === m && x.tier === "mock"; }).length >= 2 ? "mock week" : "";
        box.appendChild(el("div", { class: "k-ex-month", "data-ui": "exams.month" }, [el("span", { class: "k-ex-monthname", text: label.toUpperCase() }), sub ? U().muted(sub) : null].filter(Boolean)));
      }
      box.appendChild(upRow(a));
    });
    if (far.length) {
      var shown = false, more = el("div", { class: "k-xs-far", hidden: true });
      far.forEach(function (a) { more.appendChild(upRow(a)); });
      var first = far[0], reals = far.filter(function (a) { return a.tier === "real_exam"; }).length;
      var t = btn("Show ›", "quiet sm", function () { shown = !shown; more.hidden = !shown; t.textContent = shown ? "Hide ‹" : "Show ›"; }, { "data-ui": "exams.far" });
      box.appendChild(el("div", { class: "k-xs-farrow" }, [el("span", { class: "k-mono k-ex-muted", text: U().pretty(first.date, { dow: false }).split(" ").slice(1).join(" ") }),
        el("span", { class: "k-ex-grow", text: far.length + (far.length === 1 ? " more" : " more") + (reals ? " · " + reals + " real " + (reals === 1 ? "exam" : "exams") : "") + (far.some(function (a) { return a.provisional; }) ? " · provisional" : "") }), t]));
      box.appendChild(more);
    }
    wrap.appendChild(box);
    pastAndArchived(wrap, gone);
  }
  /* a folded group: its name and count, and its rows on Show. Where each is
     open is the page's own memory, so a redraw keeps it. */
  function folded(wrap, name, list, ui) {
    if (!list.length) return;
    var memo = KOS.view && KOS.view.memo ? KOS.view.memo("exams.fold." + ui, function () { return { on: false }; }) : { on: false };
    var box = el("div", { class: "k-xs-far", hidden: memo.on ? null : true, "data-ui": "exams." + ui });
    list.forEach(function (a) { box.appendChild(upRow(a)); });
    var t = btn(memo.on ? "Hide ‹" : "Show ›", "quiet sm", function () { memo.on = !memo.on; box.hidden = !memo.on; t.textContent = memo.on ? "Hide ‹" : "Show ›"; t.setAttribute("aria-expanded", String(memo.on)); },
      { "data-ui": "exams." + ui + "-toggle", "aria-expanded": String(memo.on), "aria-label": (memo.on ? "Hide " : "Show ") + name.toLowerCase() + " exams" });
    wrap.appendChild(el("section", { class: "k-card k-xs-upcoming" }, [el("div", { class: "k-xs-farrow k-xs-foldrow" }, [el("span", { class: "k-ex-grow" }, [el("b", { text: name }), " · " + list.length]), t]), box]));
  }
  function pastAndArchived(wrap, gone) {
    folded(wrap, "Past", gone, "past");
    /* archived exams stay reachable, to bring back or delete (audit U11) */
    folded(wrap, "Archived", E().all().filter(function (a) { return a.archived; }), "archived");
  }
  function waitingCard(list) {
    return el("section", { class: "k-card k-xs-upcoming", "data-ui": "exams.waiting" }, [
      el("div", { class: "k-ex-chead" }, [el("span", { class: "k-ex-ctitle", text: "Waiting for a result" }), U().muted(list.length === 1 ? "one exam sat" : list.length + " exams sat")])]
      .concat(list.map(function (a) {
        var ago = -E().daysTo(a), near = E().loggedFor(a);
        return el("div", { class: "k-xs-waitrow", "data-ui": "exams.wait-row", "data-id": a.id, style: "--s: " + U().hueOf(a) }, [
          el("span", { class: "k-ex-hbar", "aria-hidden": "true" }),
          el("button", { type: "button", class: "k-xs-waitmain", onclick: function () { KOS.show("exams", a.id); } }, [el("b", { class: "k-xs-uptitle", text: a.title }),
            el("span", { class: "k-ex-muted", text: [U().TIER[a.tier][1], U().pretty(a.date), agoText(ago), near ? near.marks + "/" + near.max + " logged as practice" : null].filter(Boolean).join(" · ") })]),
          near ? btn("Is " + near.marks + "/" + near.max + " the result?", "primary sm", function () { KOS.show("exams", a.id); }, { "data-ui": "exams.check-result", "aria-label": "Is " + near.marks + "/" + near.max + " the result of " + a.title + "?" })
            : btn("Enter the result", "primary sm", function () { enterResult(a); }, { "data-ui": "exams.enter-result", "aria-label": "Enter the result of " + a.title }),
          examMenu(a)]);
      })));
  }
  function agoText(n) { return n <= 0 ? "today" : n === 1 ? "yesterday" : n + " days ago"; }
  function enterResult(a) { KOS.trackerLog({ assessmentId: a.id }, function () { KOS.rerender(); }); }

  /* ---------------- one exam (45b) ---------------- */
  function head(main, a, o) {
    o = o || {};
    var days = E().daysTo(a), pr = a.preset ? E().preset(a.preset) : null;
    var pp = S().papersOf(a);
    var board = [pr ? pr.board + " " + pr.qual : [a.board, a.qual].filter(Boolean).join(" "),
      pp.length > 1 ? S().papersLabel(pp) : pr ? pr.paper : a.paper,
      a.subject === "it" && pr ? (KOS.spec.node("it", pr.itUnit || "") || {}).title : null,
      S().topics(a).length && pp.length > 1 ? S().topics(a).length + " topics" : null].filter(Boolean).join(" · ");
    var acts = o.actions || [
      a.tier !== "deadline" ? btn("Edit scope", "quiet", function () { KOS.examScopeSheet ? KOS.examScopeSheet(a) : KOS.show("exams", { id: a.id, tab: "scope" }); }, { "data-ui": "exams.scope-btn" }) : null,
      btn("＋ Log a result", "", function () { KOS.trackerLog({ assessmentId: a.id }, function () { KOS.rerender(); }); }, { "data-ui": "exams.log" }),
      examMenu(a)];
    var phoneMore = !o.actions || o.phoneRevise ? examPhoneMenu(a, o.phoneRevise ? acts : null) : null;
    main.appendChild(el("header", { class: "k-xs-head", "data-ui": "exams.ahead", "data-phone-menu": phoneMore ? "" : null, style: "--s: " + U().hueOf(a) }, [
      el("div", { class: "k-xs-headl" }, [
        U().backLink("All exams", function () { KOS.show("exams"); }),
        el("div", { class: "k-xs-headmain" }, [
          el("div", { class: "k-ex-inline" }, [U().tierChip(a.tier, true), a.archived ? el("span", { class: "k-chip", "data-tone": "muted", "data-ui": "exams.archived-chip", text: "Archived" }) : null, board ? U().muted(board) : null].filter(Boolean)),
          el("h1", { class: "k-xs-title", text: a.title }),
          el("div", { class: "k-xs-meta", text: [a.date ? U().pretty(a.date) : "No date yet", a.time, a.durationMins ? hm(a.durationMins).replace(" 00", "") : null,
            a.marks ? a.marks + " marks" : null, a.location || null].filter(Boolean).join(" · ") })])]),
      el("div", { class: "k-xs-headr" }, [el("div", { class: "k-ex-actions" }, acts.filter(Boolean)), phoneMore,
        days != null && days >= 0 ? el("div", { class: "k-xs-days" }, [el("b", { class: "k-mono", text: days === 0 ? "Today" : String(days) }), days ? U().muted(days === 1 ? "day left" : "days left") : null].filter(Boolean)) : null].filter(Boolean))
    ]));
  }
  function nav(a, cur, m, folded) {
    var list = el("nav", { class: "k-xs-nav", "data-ui": "exams.sections", "aria-label": "Sections of " + a.title, "data-folded": folded ? "" : null });
    sectionsFor(a).forEach(function (s) {
      var mk = m[s[0]];
      var b = el("button", { type: "button", class: "k-xs-navitem", "data-ui": "exams.section", "data-section": s[0], "data-phone": (PHONE[s[0]] || cur === s[0]) ? "" : null,
        "aria-current": cur === s[0] ? "page" : null, "aria-label": s[2] + ", " + markWords(mk),
        onclick: function () { if (cur !== s[0]) KOS.show("exams", { id: a.id, tab: s[0] }); },
        onkeydown: function (e) {
          if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          var items = Array.prototype.slice.call(list.querySelectorAll("[data-ui~='exams.section']")).filter(function (x) { return x.offsetParent !== null || !x.offsetParent; });
          var i = items.indexOf(b), nx = items[i + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1)];
          if (nx) { e.preventDefault(); nx.focus(); }
        } }, [
        el("span", { class: "k-xs-navglyph", lang: "ja", "aria-hidden": "true", text: s[1] }),
        el("span", { class: "k-xs-navlabel", text: s[2] }),
        markEl(mk)]);
      if (cur === s[0]) KOS.ui.state(b, "active", true);
      list.appendChild(b);
    });
    return list;
  }
  /* the portrait iPad's one Sections button and its sheet (45g) */
  function sectionsBtn(a, cur, m) {
    var s = sectionsFor(a).filter(function (x) { return x[0] === cur; })[0] || sectionsFor(a)[0];
    return el("button", { type: "button", class: "k-btn k-xs-secbtn", "data-ui": "exams.sections-btn", "aria-haspopup": "dialog",
      onclick: function () {
        var body = el("div", { class: "k-xs-sheetlist" }, sectionsFor(a).map(function (x) {
          return el("button", { type: "button", class: "k-xs-sheetrow", "aria-current": x[0] === cur ? "page" : null, "data-ui": "exams.sheet-section",
            onclick: function () { KOS.ui.closeDialogs(); KOS.show("exams", { id: a.id, tab: x[0] }); announce(x[2] + "."); } }, [
            el("span", { class: "k-xs-navglyph", lang: "ja", "aria-hidden": "true", text: x[1] }), el("span", { class: "k-ex-grow", text: x[2] }), markEl(m[x[0]])]);
        }));
        KOS.examGuide.dialog(a.title, "項", [body], null, "exams.sheet", "sm");
        announce("Sections, " + sectionsFor(a).length + ". " + s[2] + ", current.");
      } }, [el("span", { class: "k-xs-navglyph", lang: "ja", "aria-hidden": "true", text: s[1] }), el("span", { text: s[2] }), markEl(m[s[0]]), el("span", { "aria-hidden": "true", text: " ▾" })]);
  }
  function examPage(main, id, tab, sub) {
    var a = E().get(id);
    if (!a) {
      main.appendChild(KOS.ui.pageHeader({ kicker: "Exams & Papers", title: "Not found" }));
      main.appendChild(KOS.ui.emptyState({ mark: "試", title: "That assessment is gone", body: "It may have been deleted on another device.",
        action: btn("Back to All exams", "", function () { KOS.show("exams"); }) }));
      return;
    }
    if (REDIRECT[tab]) {
      var to = REDIRECT[tab];
      var subTo = tab === "deep" && sub ? null : tab === "practice" && sub ? sub : null;
      if (KOS.router && KOS.router.replaceArg) KOS.router.replaceArg("exams", { id: a.id, tab: to, sub: subTo });
      tab = to; sub = subTo;
    }
    if (tab === "room" && KOS.examRoom) return KOS.examRoom(main, a);
    if (tab === "deep" && KOS.examDeepView) return KOS.examDeepView.page(main, a, sub);
    if (tab === "types" && KOS.examTypesView) return KOS.examTypesView.page(main, a);
    if (tab === "scope") return KOS.examLegacyPage(main, id, "scope", sub);
    if ((tab === "paper" || tab === "trend") && KOS.examGuide) return KOS.examGuide.page(main, a, tab, sub);
    if (a.tier === "deadline" && !tab) return KOS.examLegacyPage(main, id, null, sub);
    var sec = tab || openOn(a), secs = sectionsFor(a);
    /* a section this exam no longer has (Today, once it is sat) opens where
       the exam does */
    if (!secs.some(function (s) { return s[0] === sec; })) sec = secs.some(function (s) { return s[0] === openOn(a); }) ? openOn(a) : secs[0][0];
    if (a.subject) main.style.setProperty("--accent", U().HUE[a.subject]);
    var m = S().marks(a);
    m.outcome = a.result && a.result.marks != null && a.result.max ? { n: Math.min(a.result.marks, a.result.max - 0.01), of: a.result.max, fig: Math.round(100 * a.result.marks / a.result.max) + "%" } : null;
    var folded = sec === "revise";
    head(main, a, sec === "revise" && KOS.examRevise ? { actions: KOS.examRevise.headActions(a), phoneRevise: true } : null);
    var body = el("div", { class: "k-xs-body", "data-ui": "exams.body", "data-section": sec, "data-folded": folded ? "" : null, "data-day-near": dayNear(a) || E().daysTo(a) === 1 ? "" : null, style: "--s: " + U().hueOf(a) });
    main.appendChild(body);
    /* a session finished here ticks its row in Pacing: after the click that
       finished it, never while drawing (739) */
    body.addEventListener("click", function () { setTimeout(function () { S().tickRows(E().get(a.id)); }, 0); });
    body.appendChild(sectionsBtn(a, sec, m));
    body.appendChild(nav(a, sec, m, folded));
    var content = el("section", { class: "k-xs-content", "data-ui": "exams.content exams.s-" + sec, "aria-labelledby": "k-xs-h2" });
    body.appendChild(content);
    /* the phone's own rows: Cards (a run over the scope) and the note
       that papers are sat on the iPad and Mac (45h, D5) */
    body.appendChild(el("button", { type: "button", class: "k-xs-navitem k-xs-phoneonly", "data-ui": "exams.cards-row", "data-section": "cards",
      onclick: function () { KOS.show("review", { tab: "due", run: "scope:" + a.id }); } }, [
      el("span", { class: "k-xs-navglyph", lang: "ja", "aria-hidden": "true", text: "札" }), el("span", { class: "k-xs-navlabel", text: "Cards" }),
      el("span", { class: "k-xs-markfig k-mono", text: (KOS.examPlan ? KOS.examPlan.dueInScope(a, today()) : 0) + " due" })]));
    body.appendChild(el("p", { class: "k-xs-phoneonly k-xs-phonenote", "data-section": "note" }, [el("span", { "aria-hidden": "true", text: "▤ " }), "Papers · on the iPad and Mac"]));
    var idx = S().SECTIONS.map(function (s) { return s[0]; }).indexOf(sec);
    body.setAttribute("data-tier", a.tier);
    content.style.setProperty("--k-xs-order", String(idx * 2 + 1));
    var bar2 = sessionBar(a, sec, sub);
    if (bar2) content.appendChild(bar2);
    var F = SECTION[sec];
    F(content, a, sub);
  }
  /* the topic you started, above the chapter and its questions (10): what
     today asks, how far you are, and the one next thing */
  function sessionBar(a, sec, sub) {
    if (sec !== "revise" && sec !== "questions" && sec !== "topics") return null;
    var s = S().running(a);
    if (!s || s.kind !== "topic" || !s.work.of) return null;
    var w = s.work, t = S().topics(a).filter(function (x) { return x.key === s.topic; })[0], name = t ? (t.short || t.ref) + " " + t.title : "the topic";
    var here = (sec === "revise" && sub === "t:" + s.topic) || (sec === "questions" && sub === "topic:" + s.topic);
    return el("div", { class: "k-xs-session", "data-ui": "exams.session-bar", role: "group", "aria-label": "Today's session" }, [
      el("span", { class: "k-xs-stepn", "data-state": "running", "aria-hidden": "true" }),
      el("div", { class: "k-xs-sessiontext" }, [
        el("b", { text: "Today: read " + name + ", then " + w.of + (w.of === 1 ? " question" : " questions") }),
        el("span", { class: "k-ex-muted", text: (w.read ? "Chapter read" : "Chapter to read") + " · " + w.n + " of " + w.of + (w.of === 1 ? " question" : " questions") })]),
      w.read && !(here && sec === "questions") ? btn("Go to the questions", "primary sm", function () { go(a, s); }, { "data-ui": "exams.session-next" })
        : !w.read && !(here && sec === "revise") ? btn("Go to the chapter", "primary sm", function () { go(a, s); }, { "data-ui": "exams.session-next" }) : null,
      btn("Back to Today", "quiet sm", function () { KOS.show("exams", { id: a.id, tab: "today" }); }, { "data-ui": "exams.session-back" })].filter(Boolean));
  }

  function sectionHead(content, title, sub, right) {
    content.appendChild(el("div", { class: "k-xs-shead" }, [el("h2", { id: "k-xs-h2", class: "k-xs-h2", tabindex: "-1", text: title }), sub ? U().muted(sub) : null,
      el("span", { class: "k-ex-grow" })].concat(right || []).filter(Boolean)));
  }

  /* ---------------- Today (45c) ---------------- */
  function cell(label, main2, sub, action, go2) {
    var kids = [el("span", { class: "k-xs-celllabel", text: label })];
    if (action) kids.push(el("button", { type: "button", class: "k-link k-xs-cellact", text: action + " ›", onclick: go2 }));
    else kids.push(el("span", { class: "k-xs-cellfig" }, [el("b", { class: "k-mono", text: main2 }), sub ? el("span", { text: " " + sub }) : null].filter(Boolean)));
    return el("div", { class: "k-xs-cell", "data-ui": "exams.cell" }, kids);
  }
  function stripEl(a, st) {
    /* only the signals the tier has (KOS.exams.signalsOf): a topic test is
       marked by the teacher's own scheme, so it has no timed-practice or
       calibration cell */
    var has = E().signalsOf(a.tier), timed = has.indexOf("practice") !== -1;
    return el("div", { class: "k-xs-strip", "data-ui": "exams.strip", "data-n": timed ? "4" : "2" }, [
      cell("Coverage", st.coverage.n + "/" + st.coverage.of, "topics rated", null),
      st.recall.v != null ? cell("Recall", pct(st.recall.v), "target " + pct(st.recall.target)) : cell("Recall", null, null, st.recall.action, function () { KOS.show("review", { tab: "due", run: "scope:" + a.id }); }),
      !timed ? null : st.practice.got != null ? cell("Practice", st.practice.got + "/" + st.practice.max, st.practice.sub) : cell("Practice", null, null, st.practice.action, function () { KOS.show("exams", { id: a.id, tab: "papers" }); }),
      !timed ? null : st.calibration.v != null ? cell("Calibration", (st.calibration.v > 0 ? "+" : "") + st.calibration.v, st.calibration.sub) : cell("Calibration", null, null, st.calibration.action, function () { KOS.show("exams", { id: a.id, tab: "papers" }); })].filter(Boolean));
  }
  function openExamGoal(a) {
    var ts = KOS.goalsExams && KOS.goalsExams.typesFor ? KOS.goalsExams.typesFor(a) : [];
    if (!ts.length) return;
    var gType = ts.indexOf("exam_recall") !== -1 ? "exam_recall" : ts[0];
    KOS.lazy.need("page-goals").then(function () {
      if (KOS.goalsUI && KOS.goalsUI.newGoal) KOS.goalsUI.newGoal({ type: gType, examId: a.id, links: { examId: a.id } });
    });
  }
  function todaySec(content, a) {
    var td = S().today(a);
    var canGoal = !!(KOS.goalsExams && KOS.goalsExams.typesFor && KOS.goalsExams.typesFor(a).length);
    var bits = [U().pretty(today()), td.paperDay ? "paper day" : null, td.steps.length ? td.done + " of " + td.steps.length + " done" : null].filter(Boolean).join(" · ");
    sectionHead(content, "Today", bits, [
      canGoal ? btn("Make this a goal", "quiet sm", function () { openExamGoal(a); }, { "data-ui": "exams.make-goal" }) : null,
      td.skipped ? btn("Undo skip", "quiet sm", function () { S().skip(a, false); KOS.rerender(); }, { "data-ui": "exams.skip" })
        : td.steps.length ? btn("Skip today", "quiet sm", function () { S().skip(a, true); announce("Today skipped for " + a.title + "."); KOS.rerender(); }, { "data-ui": "exams.skip" }) : null
    ]);
    if (a.tier === "retrieval_test" && KOS.examParts) content.appendChild(KOS.examParts.quizCard(a));
    else content.appendChild(stripEl(a, td.strip));
    if (KOS.examReview && KOS.examReview.openSits) KOS.examReview.openSits(content, a);
    if (a.tier === "topic_test") content.appendChild(el("p", { class: "k-ex-muted k-ex-small", "data-ui": "exams.topic-note", text: "No timed-practice signal and no grade range at this tier: a topic test is marked by your teacher's own scheme. Log the result and it feeds your topic colours." }));
    if (!E().leaves(a).length) {
      content.appendChild(el("div", { class: "k-card k-xs-quietcard" }, [el("span", { text: "Set the scope to plan today." }),
        btn("Set the scope", "primary sm", function () { KOS.show("exams", { id: a.id, tab: "topics" }); })]));
      return;
    }
    if (td.skipped) { content.appendChild(el("div", { class: "k-card k-xs-quietcard", "data-ui": "exams.skipped" }, [el("span", { text: "Today is skipped. Tomorrow's session is computed afresh." })])); return; }
    if (!td.steps.length) {
      content.appendChild(el("div", { class: "k-card k-xs-quietcard", "data-ui": "exams.clear" }, [el("span", { text: "Nothing left for today." }),
        el("span", { class: "k-ex-grow" }), U().linkBtn("Questions", function () { KOS.show("exams", { id: a.id, tab: "questions" }); }),
        U().linkBtn("Papers", function () { KOS.show("exams", { id: a.id, tab: "papers" }); })]));
      return;
    }
    if (td.planChanged) content.appendChild(el("div", { class: "k-card k-xs-note", "data-ui": "exams.today-plan-changed", "data-tone": "warn" }, [el("span", { "aria-hidden": "true", text: "!" }),
      el("span", { class: "k-ex-grow", text: td.planChanged.why === "date" ? "Your Pacing rows are from the old date: " + td.planChanged.rows + " to move." : "This exam has changed since its plan was sent to Pacing." }),
      U().linkBtn("Open the plan", function () { KOS.show("exams", { id: a.id, tab: "plan" }); })]));
    var firstOpen = td.steps.filter(function (s) { return !s.done && !s.running; })[0];
    var anyRun = td.steps.some(function (s) { return s.running; });
    content.appendChild(el("div", { class: "k-card k-xs-steps", "data-ui": "exams.steps" }, td.steps.map(function (s, i) { return stepRow(a, s, i, { primary: !anyRun && s === firstOpen }); })));
    /* the next three things, a line each (45c) */
    var cards = [];
    var rc = KOS.tracker && KOS.tracker.redoCards ? KOS.tracker.redoCards().filter(function (c) { return E().contains(a, c.sid, c.ref); }) : [];
    if (rc.length) cards.push(el("div", { class: "k-card k-xs-mini", "data-ui": "exams.mini" }, [el("div", { class: "k-ex-inline" }, [el("b", { text: rc.length === 1 ? "Redo item" : rc.length + " redo items" }), U().muted("from your marked papers")]),
      el("p", { class: "k-xs-minibody", text: String(rc[0].q || "").replace(/^Redo · /, "") || "From a marked paper" }),
      KOS.examRedo ? el("div", { class: "k-ex-actions" }, [btn("Do it again", "sm", function () { KOS.examRedo.open([rc[0]], function () { KOS.rerender(); }); }, { "data-ui": "exams.redo-open" })]) : null].filter(Boolean)));
    /* (audit A5: an "After this" card repeated the step list above it) */
    var pp = S().papers(a), np = pp.board.filter(function (p) { return !p.last; })[0] || pp.built;
    var pd = td.paperDay ? today() : td.nextPaperDay;
    if (pd && np) cards.push(el("div", { class: "k-card k-xs-mini", "data-ui": "exams.mini" }, [el("div", { class: "k-ex-inline" }, [el("b", { text: "Paper " + np.n }), U().muted(pd === today() ? "today" : U().pretty(pd))]),
      el("p", { class: "k-xs-minibody", text: [np.org || np.title, np.marks ? np.marks + " marks" : null].filter(Boolean).join(" · ") }),
      el("p", { class: "k-ex-muted", text: "iPad or Mac, or print it" })]));
    if (cards.length) content.appendChild(el("div", { class: "k-xs-minis", "data-n": String(cards.length) }, cards));
  }

  /* ---------------- Topics (45d) ---------------- */
  function topicsSec(content, a) {
    var tops = S().topics(a), pp = S().papersOf(a), multi = pp.length > 1;
    var ui = KOS.store.state.ui, f = ui.examTopics && ui.examTopics[a.id] || {};
    var sort = f.sort || "weak", rag = f.rag || "all", paper = f.paper || "all";
    function setF(k, v) { var u = KOS.store.state.ui; u.examTopics = u.examTopics || {}; u.examTopics[a.id] = Object.assign({}, u.examTopics[a.id] || {}, (function () { var o = {}; o[k] = v; return o; })()); KOS.store.save(); KOS.rerender(); }
    var pr = a.preset ? E().preset(a.preset) : null;
    sectionHead(content, "Topics", tops.length ? tops.length + " in scope" + (pr ? " · " + pr.board + " " + pr.qual + (multi ? " " + S().papersLabel(pp) : " " + pr.paper) : "") : "No scope yet",
      [btn("Edit scope", "quiet sm", function () { KOS.examScopeSheet ? KOS.examScopeSheet(a) : KOS.show("exams", { id: a.id, tab: "scope" }); }, { "data-ui": "exams.scope-edit" }),
        tops.length ? btn("Print the checklist", "quiet sm", function () { printChecklist(a, tops); }, { "data-ui": "exams.print-plc" }) : null]);
    if (!tops.length) {
      content.appendChild(el("div", { class: "k-card k-xs-quietcard" }, [el("span", { text: "Paste your topic list, or pick topics from the specification." }),
        btn("Paste your topic list", "primary sm", function () { KOS.examScopeSheet ? KOS.examScopeSheet(a, { mode: "paste" }) : KOS.show("exams", { id: a.id, tab: "scope" }); }, { "data-ui": "exams.scope-paste" })]));
      return;
    }
    var counts = { all: tops.length, r: 0, a: 0, g: 0, none: 0 };
    tops.forEach(function (t) { counts[t.rag || "none"]++; });
    var seg = function (items, label) { return KOS.ui.tabs(items, { variant: "card", label: label }); };
    var weakMemo = KOS.view && KOS.view.memo ? KOS.view.memo("exams.weakOrder." + a.id, function () { return { order: null }; }) : { order: null };
    content.appendChild(el("div", { class: "k-xs-filters", "data-ui": "exams.topic-filters" }, [
      seg([{ label: "Weakest first", active: sort === "weak", onSelect: function () { weakMemo.order = null; setF("sort", "weak"); announce("Sorted weakest first."); } },
        { label: "Spec order", active: sort === "spec", onSelect: function () { weakMemo.order = null; setF("sort", "spec"); announce("Sorted in specification order."); } }], "Sort"),
      seg([["all", "All"], ["r", "Red"], ["a", "Amber"], ["g", "Green"], ["none", "Unrated"]].filter(function (x) { return x[0] === "all" || counts[x[0]]; }).map(function (x) {
        return { label: x[1], count: counts[x[0]], active: rag === x[0], onSelect: function () { setF("rag", x[0]); } };
      }), "Confidence"),
      el("span", { class: "k-ex-grow" }),
      multi ? seg([{ label: "Both papers", active: paper === "all", onSelect: function () { setF("paper", "all"); } }].concat(pp.map(function (p) {
        return { label: S().paperShort(p), active: paper === p, onSelect: function () { setF("paper", p); } };
      })), "Paper") : null].filter(Boolean)));
    var rows;
    if (sort === "spec") {
      rows = tops.slice();
    } else {
      if (!weakMemo.order) weakMemo.order = S().weakest(tops).map(function (t) { return t.key; });
      var byKey = {};
      tops.forEach(function (t) { byKey[t.key] = t; });
      rows = weakMemo.order.map(function (k) { return byKey[k]; }).filter(Boolean);
      tops.forEach(function (t) { if (weakMemo.order.indexOf(t.key) === -1) rows.push(t); });
    }
    rows = rows.filter(function (t) { return (rag === "all" || (t.rag || "none") === rag) && (paper === "all" || t.paper === paper); });
    var open = f.open || null;
    var table = el("div", { class: "k-card k-xs-plc", role: "table", "aria-label": "Topics", "data-ui": "exams.plc", "data-multi": multi ? "" : null }, [
      el("div", { class: "k-xs-plchead", role: "row" }, ["Topic", "", multi ? "Paper" : "", "Confidence", "Recall", "", "Best", "Practised"].map(function (h, i) { return el("span", { role: "columnheader", "data-col": String(i), text: h }); }))]);
    rows.forEach(function (t) {
      var isOpen = open === t.key;
      var r = el("div", { class: "k-xs-plcrow", role: "row", "data-ui": "exams.topic", "data-key": t.key, "data-state": isOpen ? "open" : null, tabindex: "0",
        "aria-expanded": String(isOpen),
        onclick: function () { setF("open", isOpen ? null : t.key); },
        onkeydown: function (e) {
          if (e.key === "Enter" || e.key === "ArrowRight") { e.preventDefault(); setF("open", isOpen ? null : t.key); }
          if (e.key === " ") { e.preventDefault(); var n = S().cycleRag(t); announce(t.title + " set to " + RAG[n][1] + "."); KOS.rerender(); }
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            var all = Array.prototype.slice.call(table.querySelectorAll("[data-ui~='exams.topic']")), i = all.indexOf(r), nx = all[i + (e.key === "ArrowDown" ? 1 : -1)];
            if (nx) { e.preventDefault(); nx.focus(); }
          }
        } }, [
        el("span", { class: "k-mono k-xs-plcref", role: "cell", text: t.short || t.ref }),
        el("span", { class: "k-xs-plcname", role: "cell", text: t.title }),
        el("span", { class: "k-mono k-ex-muted", role: "cell", text: multi ? S().paperShort(t.paper) || "" : "" }),
        el("span", { role: "cell" }, [ragChip(t, function () {
          var n = S().cycleRag(t);
          var c2 = { r: 0, a: 0, g: 0 }; S().topics(a).forEach(function (x) { if (x.rag) c2[x.rag]++; });
          announce(t.title + " set to " + RAG[n][1] + ". " + c2.r + " red, " + c2.a + " amber.");
          KOS.rerender();
        })]),
        el("span", { role: "cell", class: "k-xs-plcbar" }, [t.cards ? bar(t.recall || 0, t.rag === "r" ? "alarm" : t.rag === "a" ? "amber" : null) : U().muted("No cards")]),
        el("span", { role: "cell", class: "k-mono k-xs-plcpct", text: t.recall != null ? pct(t.recall) : "" }),
        el("span", { role: "cell", class: "k-xs-plcbest", title: t.best && t.best.from === "paper" ? "From " + (t.best.paper || "a marked paper") : null }, [el("span", { class: "k-mono", text: t.best ? t.best.got + "/" + t.best.max : "–" }),
          t.best && t.best.from === "paper" ? el("span", { class: "k-ex-muted", text: "from paper" }) : null].filter(Boolean)),
        el("span", { role: "cell", class: "k-xs-plclast", "data-tone": t.last ? null : "alarm", text: t.last ? U().pretty(t.last, { dow: false }) : "Never" })]);
      table.appendChild(r);
      if (isOpen) {
        var qs = S().questions(a).filter(function (q) { return q.topic === t.key; });
        table.appendChild(el("div", { class: "k-xs-plcopen", "data-ui": "exams.topic-open" }, [
          btn("✎ Read the chapter", "sm", function () { KOS.show("exams", { id: a.id, tab: "revise", sub: "t:" + t.key }); }, { "data-ui": "exams.topic-read" }),
          qs.length ? btn("問 " + qs.length + (qs.length === 1 ? " question" : " questions") + " · " + t.tried + " tried", "sm", function () { KOS.show("exams", { id: a.id, tab: "questions", sub: "topic:" + t.key }); }, { "data-ui": "exams.topic-qs" }) : U().muted("No questions yet"),
          t.cards ? btn("↻ " + t.cards + " cards · " + t.due + " due", "sm", function () { KOS.show("ref", { subject: t.sid, ref: t.leaves.length === 1 ? KOS.spec.parse(t.leaves[0]).ref : t.ref, tab: "cards" }); }, { "data-ui": "exams.topic-cards" })
            : btn("Make cards", "sm", function () { KOS.show("ref", { subject: t.sid, ref: KOS.spec.parse(t.leaves[0]).ref, tab: "cards" }); }),
          el("span", { class: "k-ex-grow" }),
          t.best ? U().muted(S().bestText(t.best) + (t.best.d ? ", " + U().pretty(t.best.d, { dow: false }) : "")) : null].filter(Boolean)));
      }
    });
    if (!rows.length) table.appendChild(el("p", { class: "k-xs-quiet", text: "No topics match these filters." }));
    content.appendChild(table);
  }
  /* the checklist as one A4 page, black on white (45d) */
  function printChecklist(a, tops) {
    var w = window.open("", "_blank");
    if (!w) { KOS.ui.toast("Allow pop-ups to print the checklist."); return; }
    var rows = tops.map(function (t) {
      return "<tr><td>" + KOS.ui.esc(t.ref) + "</td><td>" + KOS.ui.esc(t.title) + "</td><td>" + (t.rag === "r" ? "✓" : "") + "</td><td>" + (t.rag === "a" ? "✓" : "") + "</td><td>" + (t.rag === "g" ? "✓" : "") + "</td></tr>";
    }).join("");
    w.document.write("<!doctype html><meta charset='utf-8'><title>" + KOS.ui.esc(a.title) + " · checklist</title><style>body{font:12px system-ui;color:#000;margin:16mm}h1{font-size:16px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #000;padding:4px 6px;text-align:left}th:nth-child(n+3),td:nth-child(n+3){text-align:center;width:44px}@page{size:A4;margin:12mm}</style><h1>" +
      KOS.ui.esc(a.title) + " · Personal learning checklist</h1><table><tr><th>Ref</th><th>Topic</th><th>Red</th><th>Amber</th><th>Green</th></tr>" + rows + "</table>");
    w.document.close();
    w.focus();
    w.print();
  }

  /* ---------------- How it went (11): the page of an exam that has been sat ---------------- */
  function outcomeSec(content, a) {
    var r = a.result, X = E(), ago = -X.daysTo(a);
    var att = X.attemptsFor(a).filter(function (e) { return e.marks != null && e.max; });
    var res = r ? att.filter(function (e) { return r.attempt && e.uid === r.attempt; })[0] || null : null;
    var near = X.loggedFor(a);
    sectionHead(content, "How it went", U().pretty(a.date) + " · " + agoText(ago), []);
    var kids;
    if (r) {
      var g = !r.grade && r.marks != null && KOS.examReview && KOS.examReview.grade ? KOS.examReview.grade(a, r.marks, r.max) : null;
      kids = [el("div", { class: "k-xs-celllabel", text: "Result" }),
        el("div", { class: "k-xs-outfig" }, [el("b", { class: "k-mono", text: r.marks != null && r.max ? r.marks + "/" + r.max : r.grade || "In" }),
          r.marks != null && r.max ? U().muted(Math.round(100 * r.marks / r.max) + "%") : null].filter(Boolean)),
        r.grade ? el("div", {}, [U().muted("Grade "), el("b", { text: r.grade })]) : g && g.grade ? el("div", {}, [U().muted("Estimated grade "), el("b", { text: g.grade }), g.from ? U().muted(" from " + g.from) : null].filter(Boolean)) : null,
        r.marks != null && r.max ? bar(Math.min(1, r.marks / r.max)) : null,
        res ? el("div", { class: "k-ex-actions" }, [btn("Edit the result", "sm", function () { KOS.trackerEdit(res, function () { KOS.rerender(); }); }, { "data-ui": "exams.result-edit" }),
          btn("Marks by question", "quiet sm", function () { KOS.show("exams", { attempt: res.uid, page: "marks" }); })]) : null];
    } else if (near) {
      kids = [el("div", { class: "k-xs-celllabel", text: "Is this the result?" }),
        el("div", { class: "k-xs-outfig" }, [el("b", { class: "k-mono", text: near.marks + "/" + near.max }), U().muted(Math.round(100 * near.marks / near.max) + "%")]),
        el("p", { class: "k-xs-minibody", text: "You logged this on " + U().pretty(near.date) + " as practice" + (near.paper && near.paper !== a.title ? " (" + near.paper + ")" : "") + "." }),
        el("div", { class: "k-ex-actions" }, [btn("Use it as the result", "primary sm", function () {
          /* an IT unit's exam fills the unit too (26f): Undo gives it back */
          var code = a.links && a.links.itUnit, unit = code && KOS.itUnits ? Object.assign({}, KOS.itUnits.get(code)) : null;
          KOS.tracker.update(near.id, { role: "result" });
          KOS.ui.toast(near.marks + "/" + near.max + " is now the result of " + a.title + ".", false, { label: "Undo", run: function () { KOS.tracker.update(near.id, { role: "practice" }); if (unit) KOS.itUnits.setUnit(code, { raw: unit.raw == null ? null : unit.raw, status: unit.status }, { fromExam: true }); KOS.rerender(); } });
          KOS.rerender();
        }, { "data-ui": "exams.use-attempt" }), btn("Enter other marks", "sm", function () { enterResult(a); }, { "data-ui": "exams.enter-result" })])];
    } else {
      kids = [el("div", { class: "k-xs-celllabel", text: "Result" }), el("b", { class: "k-xs-outask", text: "How did it go?" }),
        el("p", { class: "k-xs-minibody", text: "Enter the marks when you have them. Only the result closes this exam." }),
        el("div", { class: "k-ex-actions" }, [btn("Enter the marks", "primary sm", function () { enterResult(a); }, { "data-ui": "exams.enter-result" })])];
    }
    var next = X.upcoming().filter(function (x) { return x.subject === a.subject && x.id !== a.id && x.tier !== "deadline" && !X.isSat(x); })[0] || null;
    var lost = S().lostTopics(a), src = res || near || att.slice(-1)[0] || null;
    var what = [];
    function line(text, label, fn, ui) { what.push(el("div", { class: "k-xs-whatrow" }, [el("span", { class: "k-ex-grow", text: text }), btn(label, "sm", fn, { "data-ui": ui })])); }
    if (lost.length) line(lost[0].topic.title + " lost the most: " + lost[0].lost + (lost[0].lost === 1 ? " mark" : " marks"), "Revise it", function () { KOS.show("exams", { id: a.id, tab: "revise", sub: "t:" + lost[0].topic.key }); }, "exams.next-revise");
    else if (src) line("Add the marks by question to see where they went", "Add them", function () { KOS.show("exams", { attempt: src.uid, page: "marks" }); }, "exams.next-marks");
    if (next) line("Next in " + U().SHORT[a.subject] + ": " + next.title + ", " + U().inDays(X.daysTo(next)), "Open it", function () { KOS.show("exams", next.id); }, "exams.next-exam");
    if (r) line("Finished with this exam? It keeps its marks and papers.", "Archive it", function () { archive(a, true); }, "exams.next-archive");
    if (!what.length) line("Practise its questions while it is fresh", "Questions", function () { KOS.show("exams", { id: a.id, tab: "questions" }); }, "exams.next-questions");
    content.appendChild(el("div", { class: "k-xs-two" }, [
      el("section", { class: "k-card k-xs-mini k-xs-out", "data-ui": "exams.outcome" }, kids.filter(Boolean)),
      el("section", { class: "k-card k-xs-mini", "data-ui": "exams.what-next" }, [el("div", { class: "k-ex-chead" }, [el("span", { class: "k-ex-ctitle", text: "What next" })])].concat(what))]));
    if (lost.length) content.appendChild(el("section", { class: "k-card k-xs-papers", "data-ui": "exams.lost-topics" }, [
      el("div", { class: "k-ex-chead" }, [el("span", { class: "k-ex-ctitle", text: "Topics that lost marks" }), U().muted("from the marks by question")])]
      .concat(lost.slice(0, 8).map(function (x) {
        return el("div", { class: "k-xs-lostrow" }, [el("span", { class: "k-mono k-ex-muted", text: x.topic.short || x.topic.ref }), el("span", { class: "k-xs-plcname", text: x.topic.title }),
          el("span", { class: "k-mono", text: x.got + "/" + x.max }), el("span", { class: "k-xs-lostn", text: "−" + x.lost }),
          btn("Revise", "quiet sm", function () { KOS.show("exams", { id: a.id, tab: "revise", sub: "t:" + x.topic.key }); }, { "aria-label": "Revise " + x.topic.title })]);
      }))));
  }

  /* ---------------- Plan (45f) ---------------- */
  function planSec(content, a) {
    var sch = S().plan(a);
    var hours = sch.hours;
    var all = Math.round((E().weeklyHours().hours || 0) * 10) / 10;
    var field = el("select", { class: "k-input k-xs-hours", "data-ui": "exams.plan-hours", "aria-label": "Hours a week for " + a.title,
      onchange: function () { E().update(a.id, { planHours: Number(field.value) }); var s2 = S().plan(E().get(a.id)); announce("Replanned: " + s2.sessions + " sessions, " + hm(s2.mins) + "."); KOS.rerender(); } },
      [1, 2, 3, 4, 5, 6, 8, 10, 12, 15].concat(hours && [1, 2, 3, 4, 5, 6, 8, 10, 12, 15].indexOf(hours) === -1 ? [hours] : []).sort(function (x, y) { return x - y; }).map(function (h) {
        return el("option", { value: String(h), selected: h === hours ? "" : null, text: h + " h a week" });
      }));
    sectionHead(content, "Plan", hours + " h a week for " + a.title + (all > hours ? " · of your " + all + " h" : ""), [field,
      a.archived || (KOS.exams.daysTo(a) || 0) < 0 ? null : KOS.askOutBtn("exam", a.id, "k-btn--sm"),
      planSendBtn(a, sch)]);
    if (!a.date || !E().leaves(a).length) {
      content.appendChild(el("div", { class: "k-card k-xs-quietcard" }, [el("span", { text: a.date ? "Set the scope to plan." : "Give it a date to plan." }),
        btn(a.date ? "Set the scope" : "Edit", "primary sm", function () { a.date ? KOS.show("exams", { id: a.id, tab: "topics" }) : KOS.examEditor(a, {}, function () { KOS.rerender(); }); })]));
      return;
    }
    var stateEl = planState(a, sch);
    if (stateEl) content.appendChild(stateEl);
    var n = sch.days.length - 1;
    var stripBox = el("div", { class: "k-card k-xs-planstrip", "data-ui": "exams.plan-strip" }, [
      el("div", { class: "k-ex-inline" }, [el("b", { text: n + (n === 1 ? " day" : " days") }), U().muted("to " + U().pretty(a.date) + " · " + sch.sessions + (sch.sessions === 1 ? " session" : " sessions") + (sch.done ? " to do, " + sch.done + " done" : " placed") + " · " + sch.paperDays + (sch.paperDays === 1 ? " paper day" : " paper days")),
        el("span", { class: "k-ex-grow" }), U().muted("▤ Paper · ● Topic · ↻ Cards")])]);
    var grid = el("div", { class: "k-xs-daygrid", role: "grid", "aria-label": "The days to the exam", "data-short": n < 7 ? "" : null });
    sch.days.forEach(function (d, i) {
      var dt = new Date(d.date + "T00:00:00"), dow = dt.getDay();
      var allDone = !!d.items.length && d.items.every(function (it) { return it.done; });
      var marks2 = d.exam ? "試" : allDone ? "✓" : d.items.map(function (it) { return it.kind === "paper" ? "▤" : it.kind === "cards" ? "↻" : it.kind === "topic" ? "●" : "·"; }).join("");
      grid.appendChild(el("button", { type: "button", class: "k-xs-day", role: "gridcell", "data-ui": "exams.plan-day",
        "data-state": d.exam ? "exam" : i === 0 ? "today" : null, "data-weekend": dow === 0 || dow === 6 ? "" : null, "data-done": allDone ? "" : null,
        title: d.items.map(function (it) { return it.title + " · " + it.mins + " min"; }).join("\n") || null,
        "aria-label": U().pretty(d.date) + (d.exam ? ", the exam" : d.items.length ? ", " + d.items.map(function (it) { return it.title + (it.done ? ", done" : ""); }).join(", ") : ", nothing placed"),
        onkeydown: function (e) {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          var all2 = Array.prototype.slice.call(grid.children), j = all2.indexOf(e.currentTarget), nx = all2[j + (e.key === "ArrowRight" ? 1 : -1)];
          if (nx) { e.preventDefault(); nx.focus(); }
        } }, [
        el("span", { class: "k-xs-dow", text: "SMTWTFS".charAt(dow) }), el("b", { class: "k-mono", text: String(dt.getDate()) }),
        el("span", { class: "k-xs-daymarks", "aria-hidden": "true", text: marks2 })]));
    });
    stripBox.appendChild(el("div", { class: "k-xs-dayscroll" }, [grid]));
    content.appendChild(stripBox);
    var weeks = el("div", { class: "k-xs-weeks", "data-ui": "exams.plan-weeks", "data-n": String(Math.min(4, sch.weeks.length)) });
    sch.weeks.forEach(function (w) {
      var items = [];
      w.days.forEach(function (d) { d.items.forEach(function (it) { items.push([d, it]); }); });
      if (!items.length) return;
      weeks.appendChild(el("div", { class: "k-card k-xs-week", "data-ui": "exams.plan-week" }, [
        el("div", { class: "k-ex-inline k-xs-weekhead" }, [el("b", { text: "Week of " + U().pretty(w.wb, { dow: false }) }), el("span", { class: "k-ex-grow" }), el("span", { class: "k-mono k-ex-muted", text: hm(w.mins) })])]
        .concat(items.map(function (x) {
          var d = x[0], it = x[1];
          return el("button", { type: "button", class: "k-xs-weekrow", "data-today": d.date === today() ? "" : null, "data-state": it.done ? "done" : null, "data-ui": "exams.plan-row", "aria-label": U().pretty(d.date) + ", " + it.title + ", " + it.mins + " minutes" + (it.done ? ", done" : ""), onclick: function () { go(a, it); } }, [
            el("span", { class: "k-mono k-xs-weekday", text: U().pretty(d.date, { dow: true }).split(" ").slice(0, 2).join(" ") }),
            el("span", { class: "k-xs-stepglyph", "aria-hidden": "true", text: it.done ? "✓" : it.glyph }),
            el("span", { class: "k-xs-weektitle", text: it.title }),
            el("span", { class: "k-mono k-ex-muted", text: it.mins >= 60 ? hm(it.mins) : it.mins + " m" })]);
        }))));
    });
    content.appendChild(weeks);
    /* the preparation checklist (auto items tick themselves from the
       evidence) and the exam's linked goals */
    var prep = KOS.examParts ? KOS.examParts.checklistCard(a, "prep") : null;
    var gl = KOS.examGoalsCard ? KOS.examGoalsCard(a) : null;
    if (prep || gl) content.appendChild(el("div", { class: "k-xs-two" }, [prep, gl].filter(Boolean)));
  }
  /* Send, Update or nothing: a plan that still stands asks for no click (24) */
  function planSendBtn(a, sch) {
    if (!sch.sessions) return null;
    if (!sch.sent) return btn("Send to Pacing", "primary sm", function () { send(a, sch); }, { "data-ui": "exams.plan-send" });
    if (sch.changed) return btn("Update Pacing", "primary sm", function () { send(a, sch); }, { "data-ui": "exams.plan-send" });
    return btn("Rebuild from today", "quiet sm", function () { send(a, S().schedule(a), true); }, { "data-ui": "exams.plan-send" });
  }
  /* where the plan stands, under its title: not sent yet, in Pacing and up
     to date, or what changed since; and what the hours leave no room for */
  function planState(a, sch) {
    var c = sch.changed, s = sch.sent, text, tone = null, glyph = "→";
    if (!sch.sessions && !s) return null;
    if (!s) text = [el("b", { text: "Not in Pacing yet" }), " · " + sch.sessions + (sch.sessions === 1 ? " session, " : " sessions, ") + hm(sch.mins) + (sch.paperDays ? " · papers first, then the weakest topics" : " · weakest topics first")];
    else if (c) {
      tone = "warn"; glyph = "!";
      text = c.why === "date" ? [el("b", { text: "Your Pacing rows are from the old date" }), ": " + c.rows + " to move."]
        : [el("b", { text: "Changed since you sent it" }), ": " + (c.why === "hours" ? "new hours" : "new topics") + ", " + c.n + (c.n === 1 ? " session differs." : " sessions differ.")];
    } else {
      glyph = "✓";
      text = [el("b", { text: "In Pacing, up to date" }), " · " + s.done + " of " + s.n + " done" + (sch.missed ? " · " + sch.missed + " missed this week" : "") + (s.at ? " · sent " + U().pretty(isoLocal(s.at)) : "")];
    }
    return el("div", { class: "k-card k-xs-note", "data-ui": "exams.plan-state", "data-tone": tone }, [el("span", { "aria-hidden": "true", text: glyph }),
      el("span", { class: "k-ex-grow" }, [el("span", {}, text), sch.paperNote ? el("span", { class: "k-xs-notesub", "data-ui": "exams.paper-note", text: sch.paperNote }) : null].filter(Boolean)),
      s ? U().linkBtn("See it in Pacing", function () { seeWeek(); }, "exams.see-pacing") : null].filter(Boolean));
  }
  function isoLocal(ms) { var d = new Date(ms); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function seeWeek() { KOS.show("pacing", KOS.examPlan.mondayOf(today())); }
  function send(a, sch, fresh) {
    var st = sch.sent, left = st ? st.n - st.done : 0;
    var lines = sch.sessions + (sch.sessions === 1 ? " session, " : " sessions, ") + hm(sch.mins) + ", go into your weekly plan as personal rows tagged with this exam." +
      (left ? " They replace the " + left + (left === 1 ? " row" : " rows") + " you have not ticked." + (st.done ? " The " + st.done + " ticked " + (st.done === 1 ? "stays." : "stay.") : "") : "") + " Nothing goes on the Calendar.";
    KOS.ui.confirm({ title: fresh ? "Rebuild the plan from today?" : st ? "Update Pacing?" : "Send to Pacing?", body: lines, confirm: (st ? "Replace with " : "Send ") + sch.sessions + (sch.sessions === 1 ? " session" : " sessions") }, function () {
      var r = S().sendSchedule(a, sch);
      KOS.ui.toast(r.added + (r.added === 1 ? " session" : " sessions") + " added to Pacing." + (r.skipped ? " " + r.skipped + " fell outside your Pacing weeks." : ""), false, r.added ? { label: "See this week", run: seeWeek } : null);
      KOS.rerender();
    });
  }

  /* ---------------- Papers (47a) ---------------- */
  function paperRow(a, p, glyph, chip, last) {
    var lt = last ? KOS.tracker.scoreText(last) || "Sat" : null;
    /* one being sat, or waiting to be marked (#70) */
    var sit = KOS.examPaperView && KOS.examPaperView.sitting ? KOS.examPaperView.sitting(a.id, p.n) : null;
    return el("div", { class: "k-xs-paper", "data-ui": "exams.paper-row", "data-n": String(p.n) }, [
      el("span", { class: "k-xs-paperg", lang: "ja", "aria-hidden": "true", text: glyph }),
      el("div", { class: "k-xs-papermain" }, [el("b", { text: p.title }),
        el("div", { class: "k-ex-inline" }, [chip, p.kind === "board" ? U().muted("✎ by KurenaiOS") : null].filter(Boolean)),
        p.blurb ? U().muted(p.blurb) : null].filter(Boolean)),
      el("span", { class: "k-mono", text: p.marks ? String(p.marks) : "" }),
      el("span", { class: "k-mono", text: p.mins ? hm(p.mins).replace(" 00", "") : "" }),
      el("span", { class: "k-xs-paperlast", "data-ui": sit ? "exams.paper-state" : null, "data-state": sit ? sit.state : null }, sit ? [el("b", { text: sit.text })] : lt ? [el("b", { class: "k-mono", text: lt }), U().muted(U().pretty(last.date) + (last.timed ? " · timed" : " · untimed"))] : [U().muted("Not sat")]),
      el("span", { class: "k-ex-inline" }, [
        sit ? btn(sit.action, "primary sm", sit.open, { "data-ui": "exams.paper-resume", "aria-label": sit.action + ": " + p.title }) :
        btn("Sit", "sm", function () { KOS.show("exams", { id: a.id, tab: "paper", sub: String(p.n) }); }, { "data-ui": "exams.paper-sit", "aria-label": "Sit " + p.title }),
        printBtn(a, p.n),
        btn("Log marks", "quiet sm", function () {
          /* a printed or teacher-marked sitting: the paper's own tally, mark
             point by mark point, logged as ONE attempt (invariant 124) */
          if (KOS.examPaperView && KOS.examPaper) KOS.examPaperView.tally(a, KOS.examPaper.build(a, p.n), { timed: false });
          else KOS.trackerLog({ assessmentId: a.id }, function () { KOS.rerender(); });
        }, { "data-ui": "exams.paper-log" })])]);
  }
  /* ⋯ on an exam (audit U11): its details, Archive, Delete */
  function examMenuItems(a) {
    return (a.archived || !a.date || KOS.exams.daysTo(a) < 0 ? [] : [{ label: "Ask Claude or Gemini", onSelect: function () { KOS.askOut("exam", a.id); } }]).concat([
      { label: "Edit details", onSelect: function () { KOS.examEditor(a, {}, function () { KOS.rerender(); }); } },
      { label: a.archived ? "Bring back from the archive" : "Archive", onSelect: function () {
        archive(a, !a.archived);
      } },
      { label: "Delete…", onSelect: function () { if (KOS.examDelete) KOS.examDelete(a); } }]);
  }
  /* archiving says so, can be undone, and leaves for All exams (25) */
  function archive(a, on) {
    E().update(a.id, { archived: on });
    KOS.ui.toast(on ? a.title + " is archived. It keeps its marks and papers." : a.title + " is back.", false,
      { label: "Undo", run: function () { E().update(a.id, { archived: !on }); KOS.rerender(); } });
    if (on) KOS.show("exams"); else KOS.rerender();
  }
  function examMenu(a) {
    var m = KOS.ui.menu({ label: "⋯", className: "k-btn--quiet", hint: "Edit, archive or delete " + a.title, align: "end", items: examMenuItems(a) });
    m.setAttribute("data-ui", "ui.menu-button exams.exam-more");
    m.setAttribute("aria-label", "More for " + a.title);
    return m;
  }
  /* compact phone header menu (EX-52): houses scope, log, details and section actions at <= 700px */
  function examPhoneMenu(a, secActs) {
    var items = (secActs || []).filter(Boolean).map(function (b) {
      return { label: b.textContent, onSelect: function () { b.click(); } };
    }).concat([
      a.tier !== "deadline" ? { label: "Edit scope", onSelect: function () { KOS.examScopeSheet ? KOS.examScopeSheet(a) : KOS.show("exams", { id: a.id, tab: "scope" }); } } : null,
      { label: "Log a result", onSelect: function () { KOS.trackerLog({ assessmentId: a.id }, function () { KOS.rerender(); }); } }
    ].filter(Boolean), examMenuItems(a));
    var m = KOS.ui.menu({ label: "⋯", className: "k-btn--quiet k-xs-phoneonly k-xs-headmore", hint: "Actions for " + a.title, align: "start", items: items });
    m.setAttribute("data-ui", "ui.menu-button exams.phone-more");
    m.setAttribute("aria-label", "Actions for " + a.title);
    return m;
  }
  /* Print ▾ on a row: the paper on A4 sheets, with or without its scheme,
     straight to print (audit U1: it used to print the whole app) */
  function printBtn(a, n) {
    var go = function (what) { if (KOS.examPaperView && KOS.examPaper) KOS.examPaperView.print(a, KOS.examPaper.build(a, n), what); };
    var m = KOS.ui.menu({ label: "Print", className: "k-btn--sm k-btn--quiet", align: "end", items: [
      { label: "The paper", onSelect: function () { go("paper"); } },
      { label: "The paper and its mark scheme", onSelect: function () { go("both"); } },
      { label: "The mark scheme", onSelect: function () { go("scheme"); } }] });
    m.setAttribute("data-ui", "ui.menu-button exams.paper-print");
    return m;
  }
  /* a PDF to print: a hidden frame prints it where the browser can; an
     iPad opens it, to print from its share sheet */
  function printPdf(blob) {
    var url = URL.createObjectURL(blob);
    var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (ios) { window.open(url, "_blank", "noopener"); setTimeout(function () { URL.revokeObjectURL(url); }, 120000); return; }
    var f = el("iframe", { class: "k-ex-printframe", src: url, title: "Print", "aria-hidden": "true" });
    f.onload = function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { window.open(url, "_blank", "noopener"); } setTimeout(function () { f.remove(); URL.revokeObjectURL(url); }, 120000); };
    document.body.appendChild(f);
  }
  /* PAST PAPERS, in the exam's own section (audit U2, U8): every sitting of
     its board paper, the files you hold for each and what you did with
     it; a sitting you do not hold takes its PDF right here */
  function pastCard(a) {
    var X = S(), list = X.pastPapers ? X.pastPapers(a) : [], P = KOS.examPapers;
    if (!list.length) return null;
    var body = el("div", { class: "k-xs-pastbody", "data-ui": "exams.past-list" }, [U().muted("Reading your copies…")]);
    var showAll = {};
    var c = el("section", { class: "k-card k-xs-papers", "data-ui": "exams.papers-past" }, [
      el("div", { class: "k-ex-chead" }, [el("span", { class: "k-ex-ctitle", text: "Past papers" }),
        U().muted("your own copies, on this device"), el("span", { class: "k-ex-grow" }),
        U().linkBtn("Manage your paper files", function () { KOS.show("exams", { tab: "practice", sub: "library" }); })]), body]);
    function attemptFor(pid, sit) {
      return KOS.tracker.all().filter(function (e) { return e.source && e.source.kind === "past-paper" && e.source.ref === pid + ":" + sit; }).slice(-1)[0] || null;
    }
    function addFile(pid, sit, kind) {
      var inp = el("input", { type: "file", accept: "application/pdf,.pdf", class: "sr-only", tabindex: "-1", "aria-hidden": "true" });
      inp.addEventListener("change", function () {
        var f = inp.files && inp.files[0]; inp.remove();
        if (!f || !P) return;
        P.add([{ file: f, path: f.name }], function (err, res) {
          if (err) { KOS.ui.toast("Could not add that file.", true); return; }
          P.list(function (e2, rows) {
            var mine = (rows || []).filter(function (r) { return r.name === f.name && r.size === f.size; }).pop();
            if (!mine) { KOS.ui.toast((res && res.report && res.report[0] && res.report[0].why) || "That file was not added.", true); return; }
            P.setMatch(mine.id, { paper: pid, sitting: sit, kind: kind }, function () { announce((kind === "ms" ? "Mark scheme" : "Paper") + " added for " + KOS.examIndex.sittingLabel(sit) + "."); paint(); });
          });
        });
      });
      document.body.appendChild(inp);
      inp.click();
    }
    function paint() {
      if (!P || !P.available()) { body.textContent = ""; body.appendChild(U().muted("This browser cannot keep files.")); return; }
      P.list(function (err, rows) {
        body.textContent = "";
        var by = P.bySitting(rows || []);
        var narrowAll = (a.tier === "topic_test" || a.tier === "retrieval_test") && !list.some(function (pp) { return pp.sittings.some(function (s2) { return by[pp.pid + ":" + s2]; }); });
        if (narrowAll) { c.hidden = true; return; }
        list.forEach(function (pp) {
          var held = pp.sittings.filter(function (s2) { return by[pp.pid + ":" + s2] && by[pp.pid + ":" + s2].qp; }).length;
          body.appendChild(el("div", { class: "k-xs-pasthead" }, [el("b", { text: pp.title }), U().muted(held + " of " + pp.sittings.length + " sittings held")]));
          /* a topic or retrieval test lists only the sittings you hold: a
             whole board paper is not its practice unless you made it so */
          var narrow = a.tier === "topic_test" || a.tier === "retrieval_test";
          var sits = narrow ? pp.sittings.filter(function (s2) { return by[pp.pid + ":" + s2]; }) : showAll[pp.pid] ? pp.sittings : pp.sittings.slice(0, 6);
          if (narrow && !sits.length) return;
          sits.forEach(function (sit) {
            var o = by[pp.pid + ":" + sit] || {}, att = attemptFor(pp.pid, sit);
            var res = att ? KOS.tracker.scoreText(att) || "Done" : null;
            body.appendChild(el("div", { class: "k-xs-paper k-xs-pastrow", "data-ui": "exams.past-row", "data-held": o.qp ? "" : null }, [
              el("span", { class: "k-xs-paperg", lang: "ja", "aria-hidden": "true", text: "過" }),
              el("div", { class: "k-xs-papermain" }, [el("b", { text: KOS.examIndex.sittingLabel(sit) }),
                U().muted([o.qp ? "paper ✓" : "no paper yet", o.ms ? "scheme ✓" : null].filter(Boolean).join(" · "))]),
              el("span", { class: "k-mono", text: pp.marks ? String(pp.marks) : "" }),
              el("span", { class: "k-mono", text: "" }),
              el("span", { class: "k-xs-paperlast" }, res ? [el("b", { class: "k-mono", text: res }), U().muted(U().pretty(att.date))] : [U().muted("Not sat")]),
              el("span", { class: "k-ex-inline" }, o.qp ? [
                btn("Sit", "sm", function () { KOS.examPractice.openPaper(pp.pid, sit, o); }, { "data-ui": "exams.past-sit", "aria-label": "Sit " + pp.title + " " + KOS.examIndex.sittingLabel(sit) }),
                btn("Print", "quiet sm", function () { P.get(o.qp, function (e3, blob) { if (blob) printPdf(blob); else KOS.ui.toast("That file is not readable here.", true); }); }, { "data-ui": "exams.past-print" }),
                o.ms ? btn("Scheme", "quiet sm", function () { KOS.examPractice.openScheme ? KOS.examPractice.openScheme(pp.pid, sit, o.ms) : null; }) : btn("Add scheme", "quiet sm", function () { addFile(pp.pid, sit, "ms"); }),
                btn("Log marks", "quiet sm", function () { KOS.trackerLog({ index: { paper: pp.pid, sitting: sit }, assessmentId: a.id }, function () { KOS.rerender(); }); }, { "data-ui": "exams.past-log" })]
                : [btn("Add the paper", "sm", function () { addFile(pp.pid, sit, "qp"); }, { "data-ui": "exams.past-add" })])]));
          });
          if (!narrow && pp.sittings.length > 6 && !showAll[pp.pid]) body.appendChild(U().linkBtn("All " + pp.sittings.length + " sittings", function () { showAll[pp.pid] = true; paint(); }));
        });
      });
    }
    paint();
    return c;
  }
  function papersSec(content, a) {
    var pp = S().papers(a), pr = a.preset ? E().preset(a.preset) : null;
    sectionHead(content, "Papers", pp.sat + " of " + pp.of + " sat" + (a.durationMins ? " · " + hm(a.durationMins).replace(" 00", "") + " each" : ""));
    if (pp.board.length) content.appendChild(el("section", { class: "k-card k-xs-papers", "data-ui": "exams.papers-board" }, [
      el("div", { class: "k-ex-chead" }, [el("span", { class: "k-ex-ctitle", text: "Board style" }), U().muted([pr ? pr.board + " " + pr.paper : null, pp.board[0].format === "ocr-case" ? "one organisation a paper" : null].filter(Boolean).join(" · "))])]
      .concat(pp.board.map(function (p) { return paperRow(a, p, "紙", el("span", { class: "k-chip", "data-tone": "muted", text: (p.board || (pr && pr.board) || "Board") + " style" }), p.last); }))));
    content.appendChild(el("section", { class: "k-card k-xs-papers", "data-ui": "exams.papers-built" }, [
      el("div", { class: "k-ex-chead" }, [el("span", { class: "k-ex-ctitle", text: "From your scope" }), U().muted("the exam's time and topics")]),
      paperRow(a, Object.assign({}, pp.built, { blurb: "Weakest topics weighted · short to long · new each time" }), "組", el("span", { class: "k-chip", "data-tone": "muted", text: "Custom" }), pp.built.last)]));
    var past = pastCard(a);
    if (past) content.appendChild(past);
    if (a.tier === "topic_test" && KOS.examParts) { var shelf = KOS.examParts.packShelf(a); if (shelf) content.appendChild(shelf); }
    if (KOS.examParts && KOS.files) content.appendChild(KOS.examParts.filesCard(a));
  }

  /* ---------------- On the day ---------------- */
  /* "in 3 h 20 min", "tomorrow", "now" */
  function startsIn(a) {
    var n = E().daysTo(a);
    if (n > 1) return "in " + n + " days";
    if (!a.time) return n === 0 ? "Today" : "Tomorrow";
    var hm2 = a.time.split(":"), now = new Date(), m = n * 1440 + +hm2[0] * 60 + +hm2[1] - (now.getHours() * 60 + now.getMinutes());
    var h = Math.floor(m / 60), r = m % 60;
    return m <= 0 ? "Now" : "in " + [h ? h + " h" : null, r ? r + " min" : null].filter(Boolean).join(" ");
  }
  function dayFacts(a) {
    return [
      el("div", { class: "k-xs-dayfact k-xs-daywhen" }, [el("span", { class: "k-xs-celllabel", text: "Starts" }), el("b", { class: "k-mono", text: startsIn(a) }), U().muted([U().pretty(a.date), a.time || "time not set"].join(" · "))]),
      el("div", { class: "k-xs-dayfact" }, [el("span", { class: "k-xs-celllabel", text: "Room" }), el("b", { text: a.location || "Not set" })]),
      el("div", { class: "k-xs-dayfact" }, [el("span", { class: "k-xs-celllabel", text: "Seat" }), el("b", { text: a.seat || "Not set" })])];
  }
  function daySec(content, a) {
    var list = E().checklist(a);
    var night = list.filter(function (c) { return c.group === "night"; }), day = list.filter(function (c) { return c.group === "day"; });
    var near = dayNear(a) || E().daysTo(a) === 1;
    var edit = btn("Edit", near ? "sm" : "quiet sm", function () { KOS.examEditor(a, {}, function () { KOS.rerender(); }); }, { "data-ui": "exams.day-edit" });
    var room = btn("Open the Exam Room", near ? "primary" : "primary sm", function () { KOS.show("exams", { id: a.id, tab: "room" }); }, { "data-ui": "exams.room-btn" });
    sectionHead(content, "On the day", [a.date ? U().pretty(a.date) : null, a.time, a.location, a.seat ? "seat " + a.seat : null].filter(Boolean).join(" · ") || "Add the room and time",
      near ? [] : [edit, room]);
    /* the day itself and the evening before lead with what you need in your
       hand: how long, where, and the Exam Room (12) */
    if (near) content.appendChild(el("section", { class: "k-card k-xs-daylead", "data-ui": "exams.day-lead" }, dayFacts(a).concat(
      el("div", { class: "k-ex-actions" }, [room, edit]))));
    function box(title, items, sub) {
      return el("section", { class: "k-card k-xs-check", "data-ui": "exams.check" }, [el("div", { class: "k-ex-chead" }, [el("span", { class: "k-ex-ctitle", text: title }),
        U().muted(items.filter(function (c) { return c.done; }).length + " of " + items.length + (sub ? " · " + sub : ""))])].concat(items.map(function (c) {
        var id = "k-xs-ck-" + c.id.replace(/[^a-z0-9]/gi, "");
        var input = el("input", { type: "checkbox", id: id, checked: c.done ? "" : null, disabled: c.auto ? "" : null,
          onchange: function () { E().tickCheck(a.id, c.id, input.checked); KOS.rerender(); } });
        return el("label", { class: "k-xs-checkrow", for: id, "data-state": c.done ? "done" : null, title: c.why || null }, [input, el("span", { text: c.text })]);
      })));
    }
    content.appendChild(el("div", { class: "k-xs-two" }, [night.length ? box("The night before", night, "ticks sync") : null, day.length ? box("Before you go in", day) : null].filter(Boolean)));
    /* a tier with no Papers section keeps its files here; every tier its notes */
    if (a.tier === "retrieval_test" && KOS.examParts && KOS.files) content.appendChild(KOS.examParts.filesCard(a));
    if (a.notes) content.appendChild(el("section", { class: "k-card k-xs-check", "data-ui": "exams.notes" }, [el("div", { class: "k-ex-chead" }, [el("span", { class: "k-ex-ctitle", text: "Notes" }),
      U().linkBtn("Edit", function () { KOS.examEditor(a, {}, function () { KOS.rerender(); }); })]), el("p", { class: "k-ex-pre", text: a.notes })]));
  }

  /* sections drawn elsewhere register themselves; until then each says
     where the work lives */
  function later(name, legacy) {
    return function (content, a) {
      sectionHead(content, name, null);
      content.appendChild(el("div", { class: "k-card k-xs-quietcard" }, [el("span", { text: name + " is on its way." }), legacy ? btn("Open the current page", "sm", function () { legacy(a); }) : null].filter(Boolean)));
    };
  }
  var SECTION = {
    outcome: outcomeSec, today: todaySec, plan: planSec, topics: topicsSec, papers: papersSec, day: daySec,
    revise: function (c, a, sub) { return KOS.examRevise ? KOS.examRevise.page(c, a, sub) : later("Revise")(c, a); },
    questions: function (c, a, sub) { return KOS.examQuestions ? KOS.examQuestions.page(c, a, sub) : later("Questions")(c, a); },
    review: function (c, a, sub) { return KOS.examReview ? KOS.examReview.page(c, a, sub) : later("Review", function (x) { KOS.show("exams", { tab: "practice" }); })(c, a); }
  };

  KOS.examShell = {
    allExams: allExams, hubHead: hubHead, examPage: examPage, head: head, sectionHead: sectionHead, stepRow: stepRow, go: go,
    ragChip: ragChip, bar: bar, markEl: markEl, stateWord: stateWord, hm: hm, register: function (id, fn) { SECTION[id] = fn; }
  };
})();

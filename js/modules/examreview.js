/* Kurenai OS — modules/examreview.js · KOS.examReview
   Review (docs/exams-rework-plan.md §7.4, §8; design 47e–47h): what
   happened in an attempt, measured the same way every time, and feedback
   from a model YOU choose, brought back in.

     #/exams/<id>/review                 the latest attempt
     #/exams/<id>/review/a:<uid>         one attempt (a tracker uid)
     #/exams/<id>/review/targets         the targets (47h)
     #/exams/<id>/review/feedback        every import, Claude and Gemini side by side
     #/exams/<id>/review/f:<id>          one import, read question by question

   The score, the estimated grade (IT units from js/data/it-grades.js
   through KOS.hub.it, invariant 26f; labelled an estimate), marks lost by
   topic, command word and objective, minutes per mark by part against the
   paper's budget, three named flags and the pacing line — from the logged
   attempt (KOS.tracker) and its recorded journal (KOS.attempts.figures).
   No chart without enough evidence (invariant 76); a paper sat on paper
   shows no timing.

   NOTHING IS SENT BY THE APP (§8.3, D2): "Get feedback" copies ONE text
   (KOS.reviewPack.build) and downloads the written pages; "Add feedback"
   reads ONE fenced JSON block from the pasted reply (KOS.reviewPack.parse)
   and stores it only when it fits. No in-app model judges anything.   */
(function () {
  "use strict";
  var el = KOS.ui.el;
  function E() { return KOS.exams; }
  function S() { return KOS.examSession; }
  function U() { return KOS.examUI; }
  function SH() { return KOS.examShell; }
  function btn(t, k, f, x) { return U().btn(t, k, f, x); }
  function announce(t) { U().announce(t); }
  function inline(t) { return KOS.content && KOS.content.inline ? KOS.content.inline(String(t || "")) : KOS.ui.esc(String(t || "")); }
  var NS = "http://www.w3.org/2000/svg";
  /* OCR's performance objectives, read from the command word (the
     essentials chapter's "spot it in the stem"); labelled as read so */
  var PO = { State: "PO1", Identify: "PO1", Define: "PO1", Give: "PO1", Name: "PO1", Complete: "PO1", Describe: "PO1", Outline: "PO1",
    Explain: "PO2", Suggest: "PO2", Analyse: "PO3", Discuss: "PO3", Evaluate: "PO3", Justify: "PO3", Assess: "PO3", Compare: "PO3" };
  var PO_NAME = { PO1: "knowledge", PO2: "apply", PO3: "judge", AO1: "knowledge", AO2: "apply", AO3: "design" };
  /* AQA 7517's assessment objectives, read from the command word: AO1
     knowledge and understanding, AO2 apply and analyse, AO3 design,
     program and evaluate (the specification's scheme of assessment) */
  var AQA_AO = { State: "AO1", Define: "AO1", Identify: "AO1", Name: "AO1", Give: "AO1", Describe: "AO1", Outline: "AO1",
    Explain: "AO2", Compare: "AO2", Calculate: "AO2", Complete: "AO2", Show: "AO2", Draw: "AO2", Suggest: "AO2", Find: "AO2", Solve: "AO2",
    Write: "AO3", Design: "AO3", Evaluate: "AO3", Discuss: "AO3", Justify: "AO3", Assess: "AO3", Analyse: "AO2", Sketch: "AO2" };
  /* Edexcel 9MA0's: AO1 standard techniques, AO2 reason, interpret and
     communicate (show that, prove, explain), AO3 problems and modelling */
  function edexcelAO(text) {
    var t = String(text || "");
    if (/\bmodel|in (the )?context|criticis|refine|assumption|limitation/i.test(t)) return "AO3";
    if (/\b(show that|prove|hence show|explain|justify|comment|deduce|disprove|counter-?example)\b/i.test(t)) return "AO2";
    return "AO1";
  }
  var EDX_NAME = { AO1: "techniques", AO2: "reason", AO3: "problems" };

  /* ---------------- the estimated grade ---------------- */
  function grade(a, got, max) {
    var pr = a.preset ? E().preset(a.preset) : null, unit = (a.links && a.links.itUnit) || (pr && pr.itUnit);
    var T = window.KOS_IT_GRADES, H = KOS.hub && KOS.hub.it;
    if (unit && T && H && T.units[unit] && max) {
      var sc = T.units[unit], ums = Math.floor(got * sc.umsMax / max);
      var g = H.gradeFor(ums, T.unitBoundaries);
      var up = T.unitBoundaries.slice().reverse().filter(function (b) { return b.ums > ums; })[0];
      return { grade: g || "Below Pass", next: up ? { grade: up.grade, need: Math.ceil(up.ums * max / sc.umsMax) - got } : null,
        from: "OCR's unit boundaries (Pass 24, Merit 36, Distinction 48 of 60), on a straight line" };
    }
    /* CS and Maths: the typical marks for each grade on this paper (the
       mean of the board's last three series, scaled to the paper) */
    var tb = E().typicalBounds ? E().typicalBounds(a) : null;
    if (!tb || !max) return null;
    var got2 = tb.max === max ? got : Math.round(got * tb.max / max);
    var tg = E().typicalGrade(tb, got2);
    return { grade: tg.grade, next: tg.next ? { grade: tg.next.grade, need: tb.max === max ? tg.next.need : Math.ceil(tg.next.need * max / tb.max) } : null,
      from: tb.from + ", the mean of " + tb.series.map(function (x) { return "June " + x.series.slice(0, 4); }).join(", ") + (tb.confirmed ? "" : " (not all confirmed)") };
  }

  /* ---------------- the page ---------------- */
  function page(content, a, sub) {
    var att = E().attemptsFor(a).filter(function (e) { return e.marks != null || (e.questions || []).some(function (q) { return q.got != null; }); });
    var targets = S().targets(a.id);
    var view = sub === "targets" ? "targets" : sub === "feedback" || (sub && sub.indexOf("f:") === 0) ? "feedback" : "attempt";
    var cur = view === "attempt" ? (sub && sub.indexOf("a:") === 0 ? att.filter(function (e) { return e.uid === sub.slice(2); })[0] : null) || att[att.length - 1] : null;
    var tabs = KOS.ui.tabs([
      { label: "Attempts", count: att.length, active: view === "attempt", onSelect: function () { KOS.show("exams", { id: a.id, tab: "review" }); } },
      { label: "Targets", count: targets.length, active: view === "targets", onSelect: function () { KOS.show("exams", { id: a.id, tab: "review", sub: "targets" }); } },
      { label: "Feedback", active: view === "feedback", onSelect: function () { KOS.show("exams", { id: a.id, tab: "review", sub: "feedback" }); } }], { variant: "workspace", label: "Review" });
    tabs.setAttribute("data-ui", tabs.getAttribute("data-ui") + " exams.review-tabs");
    if (view === "targets") return targetsView(content, a, targets, tabs);
    if (view === "feedback") return sub === "feedback" ? feedbackView(content, a, tabs) : readerView(content, a, sub.slice(2), tabs);
    if (!cur) {
      SH().sectionHead(content, "Review", "no attempt yet", [tabs]);
      openSits(content, a);
      content.appendChild(el("div", { class: "k-card k-xs-quietcard", "data-ui": "exams.review-empty" }, [el("span", { text: "Sit a paper, or log a teacher-marked one, to see what happened and where the marks went." }),
        el("span", { class: "k-ex-grow" }), btn("Papers", "primary sm", function () { KOS.show("exams", { id: a.id, tab: "papers" }); }), btn("Log a result", "sm", function () { KOS.trackerLog({ assessmentId: a.id }, function () { KOS.rerender(); }); })]));
      /* audit A7: what Review will hold, and the marks a grade takes here */
      var holds = el("section", { class: "k-card", "data-ui": "exams.review-holds" }, [el("div", { class: "k-ex-chead" }, [el("span", { class: "k-ex-ctitle", text: "What Review shows after a paper" })]),
        el("ul", { class: "k-xv-holds" }, ["Your score and an estimated grade from the board's typical boundaries",
          "Where the marks went: by topic, by command word and by question", "Your timing against the paper's minutes a mark, when you sat it timed",
          "Feedback from a model you choose: the pack goes out, its reply comes back as targets", "Every attempt here can be edited or deleted from its ⋯"].map(function (t) { return el("li", { text: t }); }))]);
      var tb = E().typicalBounds ? E().typicalBounds(a) : null, side = null;
      if (tb && tb.grades && tb.grades.length) side = el("section", { class: "k-card", "data-ui": "exams.review-bounds" }, [el("div", { class: "k-ex-chead" }, [el("span", { class: "k-ex-ctitle", text: "Typical marks for a grade" }), U().muted("out of " + tb.max)])]
        .concat(tb.grades.slice(0, 6).map(function (r) { return el("div", { class: "k-ex-unitum k-xv-boundrow" }, [el("b", { text: r.grade }), el("span"), el("span", { class: "k-mono", text: String(r.marks) }), el("span")]); }))
        .concat([U().muted(tb.from || "", "k-ex-small")]));
      content.appendChild(el("div", { class: "k-xs-two" }, [holds, side].filter(Boolean)));
      return;
    }
    attemptView(content, a, cur, att, tabs);
  }

  /* a paper still being sat, or sat and not marked yet (#70) */
  function openSits(content, a) {
    var V = KOS.examPaperView;
    (V && V.sittings ? V.sittings(a.id) : []).forEach(function (s) {
      content.appendChild(el("div", { class: "k-card k-xs-quietcard", "data-ui": "exams.review-open", "data-state": s.state }, [
        el("div", { class: "k-xv-tmain" }, [el("b", { text: s.title }), U().muted(s.text)]),
        el("span", { class: "k-ex-grow" }), btn(s.action, "primary sm", s.open, { "data-ui": "exams.review-open-go" })]));
    });
  }
  function attemptView(content, a, e, att, tabs) {
    var L = losses(a, e), i = att.indexOf(e);
    var prev = att.slice(0, i).reverse().filter(function (x) { return x.marks != null && !scoreOf(a, x).partial; })[0];
    var gotN = L.got, max = L.max;
    var recBox = { rec: null, fig: null };
    var getB = btn("Get feedback on this attempt", "primary sm", function () { getFeedback(a, e, recBox); }, { "data-ui": "exams.get-feedback" });
    /* the attempt is yours to change or take back (audit U10) */
    var more = KOS.ui.menu({ label: "⋯", className: "k-btn--sm k-btn--quiet", hint: "Edit or delete this attempt", align: "end", items: [
      { label: "Edit this attempt", onSelect: function () { KOS.trackerEdit(e, function () { KOS.rerender(); }); } },
      { label: "Marks by question", onSelect: function () { KOS.show("exams", { attempt: e.uid, page: "marks" }); } },
      { label: "Delete this attempt", danger: true, onSelect: function () { KOS.trackerDelete(e, function () { KOS.show("exams", { id: a.id, tab: "review" }); }); } }] });
    more.setAttribute("data-ui", "ui.menu-button exams.attempt-more");
    more.setAttribute("aria-label", "Edit or delete this attempt");
    SH().sectionHead(content, "Review", [e.paper || "Attempt", U().pretty(e.date), e.timed ? "timed" : "untimed"].filter(Boolean).join(" · "),
      [btn("＋ Add feedback", "sm", function () { addFeedback(a, e, recBox); }, { "data-ui": "exams.add-feedback" }), getB, more]);
    content.appendChild(el("div", { class: "k-xv-tabsrow" }, [tabs, el("span", { class: "k-ex-grow" }),
      att.length > 1 ? attemptPicker(a, att, e) : null].filter(Boolean)));
    openSits(content, a);
    /* the score and where the marks went */
    /* part-marked: what is marked so far, and no grade or comparison (#71) */
    var g = L.partial ? null : grade(a, gotN, max), ch = !L.partial && prev && prev.max === max ? gotN - prev.marks : null;
    var score = el("section", { class: "k-card k-xv-score", "data-ui": "exams.review-score" }, [
      el("div", { class: "k-xs-celllabel", text: "Score" }),
      el("div", { class: "k-xv-big" }, [el("b", { class: "k-mono", text: String(gotN) }), U().muted(L.partial ? "of the " + max + " marks marked so far" : "of " + max)]),
      L.partial ? el("div", { class: "k-xv-grade", "data-ui": "exams.review-partial" }, [el("b", { text: L.marked + " of " + L.of + " parts marked" }),
        U().muted("The grade shows when every part is marked."),
        btn("Mark the rest", "sm", function () { KOS.show("exams", { attempt: e.uid, page: "marks" }); }, { "data-ui": "exams.review-rest" })]) : null,
      ch != null ? el("div", { class: "k-ex-inline" }, [el("span", { class: "k-chip", "data-tone": ch > 0 ? "teal" : ch < 0 ? "danger" : "muted", text: (ch > 0 ? "▲ +" : ch < 0 ? "▼ " : "") + ch + " on " + (prev.paper || "the last") }),
        U().muted(prev.marks + " → " + gotN)]) : null,
      g ? el("div", { class: "k-xv-grade", "data-ui": "exams.review-grade" }, [U().muted("Estimated grade"), el("b", { text: g.grade + (g.next ? ", " + g.next.need + " to " + g.next.grade : "") }), U().muted("from " + g.from)]) : null].filter(Boolean));
    var lost = lossCols(a, e, L), byTop = {}, topLost = null;
    L.items.forEach(function (x) {
      if (!x.topic || !x.lost) return;
      var k = x.topic.ref || x.topic.key;
      byTop[k] = byTop[k] || { ref: x.topic.ref || null, title: x.topic.title || null, lost: 0 };
      byTop[k].lost += x.lost;
      if (!topLost || byTop[k].lost > topLost.lost) topLost = byTop[k];
    });
    var lostBtn = (max - gotN > 0 && KOS.errorLog && KOS.errorLog.openCapture) ? el("button", {
      type: "button", class: "k-btn k-btn--quiet k-btn--sm", "data-ui": "exams.log-error", text: "+ Log error",
      onclick: function () {
        KOS.errorLog.openCapture({
          subject: a.subject || "general",
          space: "study",
          topicRef: topLost ? topLost.ref : null,
          topicTitle: topLost ? topLost.title : (e.paper || a.title || "Past paper"),
          source: "paper",
          title: (e.paper || a.title || "Paper") + " — " + (max - gotN) + " marks lost",
          context: "Scored " + gotN + " / " + max + " on " + (e.paper || "attempt"),
          deepLink: { view: "exams", arg: { id: a.id, tab: "review", sub: "a:" + e.uid } }
        });
      }
    }) : null;
    var lossCard = el("section", { class: "k-card k-xv-lost", "data-ui": "exams.review-lost" }, [
      el("div", { class: "k-ex-inline" }, [el("b", { text: "Marks lost" }), U().muted(L.lost + " of " + max + " · by where they went"), lostBtn ? el("span", { class: "k-ex-grow" }) : null, lostBtn].filter(Boolean)),
      el("div", { class: "k-xv-lostcols" }, lost.map(function (col) {
        var mx = col.rows.reduce(function (m, r) { return Math.max(m, r[1]); }, 1);
        return el("div", { class: "k-xv-lostcol" }, [el("div", { class: "k-xs-celllabel", text: col.title })].concat(col.rows.length ? col.rows.map(function (r) {
          return el("div", { class: "k-xv-lostrow", "data-ui": "exams.review-lostrow", "data-n": String(r[1]) }, [el("span", { html: r[0] }), SH().bar(r[1] / mx, "neutral"), el("span", { class: "k-mono", "data-tone": "alarm", text: "−" + r[1] })]);
        }) : [U().muted(col.empty)]));
      }))]);
    content.appendChild(el("div", { class: "k-xv-top" }, [score, lossCard]));
    /* feedback brought back for this attempt, to read again (#75) */
    var fbHost = el("div", { class: "k-xv-fbs", "data-ui": "exams.review-feedback", hidden: "" });
    content.appendChild(fbHost);
    feedbackRows(a, function (rows) {
      rows = rows.filter(function (f) { return f.attempt === e.uid; });
      if (!fbHost.isConnected || !rows.length) return;
      fbHost.hidden = false;
      rows.forEach(function (f) { fbHost.appendChild(feedbackCard(a, f)); });
    });
    /* timing: from the recorded journal */
    var timing = el("div", { class: "k-xv-timing", "data-ui": "exams.review-timing" }, [el("div", { class: "k-card k-xs-quietcard" }, [U().muted("Reading the timing…")])]);
    content.appendChild(timing);
    findRec(a, e, function (rec) {
      recBox.rec = rec;
      timing.textContent = "";
      if (!rec) {
        timing.appendChild(el("div", { class: "k-card k-xs-quietcard", "data-ui": "exams.review-notiming" }, [el("span", { text: e.timed ? "This attempt has no recorded journal: it was logged, not sat in the app, so there is no timing to show." : "Sat on paper: no timing. Sit the next one in the app to see minutes per mark and pacing." })]));
        return;
      }
      var fig = recBox.fig = KOS.attempts.figures(rec);
      drawTiming(timing, a, rec, fig);
      /* targets measured by minutes a mark note what this attempt shows */
      S().targets(a.id).forEach(function (t) { if (t.state === "open" && t.rule && t.rule.type === "mpm") S().noteEvidence(t, rec.uid, fig); });
    });
  }
  function attemptPicker(a, att, e) {
    var sel = el("select", { class: "k-input k-xq-sel k-xv-pick", "aria-label": "Attempt", "data-ui": "exams.review-pick", onchange: function () { KOS.show("exams", { id: a.id, tab: "review", sub: "a:" + sel.value }); } },
      att.slice().reverse().map(function (x) {
        var L = x.marks != null ? scoreOf(a, x) : null;
        return el("option", { value: x.uid, selected: x === e ? "" : null, text: (x.paper || "Attempt") + " · " + U().pretty(x.date, { dow: false }) + (L ? " · " + L.got + "/" + L.max + (L.partial ? " so far" : "") : "") });
      }));
    return sel;
  }
  /* WHERE THE MARKS WENT, once, for Review and for Where you lose marks
     (#74, #100). One item a marked row: its marks lost, topic, command word,
     objective and error tags, found by question AND part. `rest` is what the
     total lost that no row explains. Part-marked (some rows blank and the
     total is only the marked rows' sum): it is measured on what is marked. */
  function topicOf(tops, refs, sid) {
    return tops.filter(function (x) { return (refs || []).some(function (r) { return x.leaves.indexOf(r) !== -1 || x.leaves.indexOf(sid + ":" + r) !== -1; }); })[0] || null;
  }
  /* the sum alone: cheap, so a page may ask it of every attempt it draws */
  function scoreOf(a, e) {
    var rows = (e.questions || []).filter(function (q) { return q.max != null; }), done = rows.filter(function (q) { return q.got != null; });
    function sum(l, k) { return l.reduce(function (t, q) { return t + (q[k] || 0); }, 0); }
    var gs = sum(done, "got"), ms = sum(done, "max");
    var partial = done.length > 0 && done.length < rows.length && (e.marks == null || e.marks === gs);
    var got = e.marks != null ? e.marks : gs, max = partial ? ms : e.max || sum(rows, "max") || a.marks || 0;
    var lost = Math.max(0, max - got), rowsLost = done.reduce(function (t, q) { return t + Math.max(0, q.max - q.got); }, 0);
    return { got: got, max: max, lost: lost, rest: Math.max(0, lost - rowsLost), rowsLost: rowsLost, partial: partial, marked: done.length, of: rows.length, done: done };
  }
  function losses(a, e, noPaper) {
    var L = scoreOf(a, e), done = L.done, sid = e.subject || a.subject, board = a.board || "";
    var tops = S().topics(a), paper = done.length && !noPaper ? paperFor(a, e) : null, byPart = {}, EP = KOS.examPaper;
    if (paper) paper.questions.forEach(function (q) {
      q.parts.forEach(function (p) { byPart[EP.partNameWas(q, p)] = byPart[EP.partName(q, p)] = p; });
      if (q.parts.length === 1) byPart[String(q.n)] = q.parts[0];
    });
    L.items = done.map(function (q) {
      var p = byPart[q.q] || null, cmd = p ? p.command || S().commandOf(p.q) : null, obj = null, name = null;
      if (board === "OCR" && cmd && PO[cmd]) { obj = PO[cmd]; name = PO_NAME[obj]; }
      else if (board === "AQA" && cmd && AQA_AO[cmd]) { obj = AQA_AO[cmd]; name = PO_NAME[obj]; }
      else if (board === "Edexcel" && p) { obj = edexcelAO(p.q); name = EDX_NAME[obj]; }
      return { q: rowName(q.q), lost: Math.max(0, q.max - q.got), topic: topicOf(tops, q.refs, sid), command: cmd, objective: obj ? obj + " · " + name : null, tags: q.tags || [] };
    });
    return L;
  }
  /* AQA parts were once logged as "101.1" (question 1, part 01.1) */
  function rowName(q) { var m = /^(\d{1,2})((\d\d)\.\d+)$/.exec(String(q)); return m && +m[1] === +m[3] ? m[2] : String(q); }
  /* every marked paper's marks lost, as Where you lose marks adds them */
  function lostTotal(a) {
    return E().attemptsFor(a).reduce(function (t, e) {
      return e.marks != null || (e.questions || []).some(function (q) { return q.got != null; }) ? t + scoreOf(a, e).lost : t;
    }, 0);
  }
  /* whole marks that still add up (a row with two tags is split between them) */
  function whole(list) {
    var want = Math.round(list.reduce(function (t, x) { return t + x[1]; }, 0)), have = 0;
    list.forEach(function (x) { x[2] = x[1] - Math.floor(x[1]); x[1] = Math.floor(x[1]); have += x[1]; });
    list.slice().sort(function (x, y) { return y[2] - x[2]; }).slice(0, Math.max(0, want - have)).forEach(function (x) { x[1]++; });
    return list.map(function (x) { return [x[0], x[1]]; }).filter(function (x) { return x[1] > 0; });
  }
  /* the columns; each one adds up to the marks lost */
  function lossCols(a, e, L) {
    L = L || losses(a, e);
    function col(keys, other0) {
      var m = {}, other = 0, known = false;
      L.items.forEach(function (x) {
        var ks = keys(x);
        if (ks.length) known = true;
        if (!ks.length) other += x.lost;
        ks.forEach(function (k) { m[k] = (m[k] || 0) + x.lost / ks.length; });
      });
      if (!known) return [];
      var out = whole(Object.keys(m).map(function (k) { return [k, m[k]]; })).sort(function (x, y) { return y[1] - x[1]; });
      if (out.length > 6) { var more = out.splice(5); out.push([more.length + " more", more.reduce(function (t, x) { return t + x[1]; }, 0)]); }
      if (other) out.push([other0 || "Other", other]);
      if (L.rest) out.push(["Not marked by question", L.rest]);
      return out;
    }
    var esc = KOS.ui.esc;
    var obj = col(function (x) { return x.objective ? [esc(x.objective)] : []; });
    return [{ title: "Topic", rows: col(function (x) { return x.topic ? ["<b>" + esc(x.topic.short || x.topic.ref) + "</b> · " + esc(x.topic.title)] : []; }), empty: "Marked by question to see this" },
      { title: "Command word", rows: col(function (x) { return x.command ? [esc(x.command)] : []; }), empty: "Board-style papers carry it" },
      obj.length ? { title: "Objective", rows: obj, empty: "" }
        : { title: "Error type", rows: col(function (x) { return x.tags.map(function (t) { return esc(KOS.tracker.tagShort(t)); }); }, "Not tagged"), empty: "Tag lost marks to see this" }].map(function (c) { return L.lost ? c : Object.assign(c, { rows: [], empty: "No marks lost" }); });
  }
  function paperFor(a, e) {
    var ref = e.source && e.source.ref ? String(e.source.ref) : "";
    var m = /^(.*?):(\d+|(?:mix|pack|set)-.+)$/.exec(ref);
    if (!m || !KOS.examPaper) return null;
    var of = E().get(m[1]) || a, rows = e.questions || [], row = {};
    rows.forEach(function (q) { row[q.q] = q; });
    /* only the question that was marked, part by part: the content may have
       moved on since */
    function matched(p) {
      if (!p || !p.questions) return null;
      if (!rows.length) return p;
      return Object.assign({}, p, { questions: p.questions.filter(function (q) {
        var mark = q.id ? KOS.examTypes.mark(q) : null;
        return rows.filter(function (r) { return r.q === String(q.n) || r.q.indexOf(q.n + "(") === 0; }).length <= q.parts.length && q.parts.every(function (x) {
          var r = row[KOS.examPaper.partName(q, x)] || row[KOS.examPaper.partNameWas(q, x)], shape = x.shape || q.shape;
          return !!r && r.max === x.marks && (!r.item || !mark || r.item === mark) && (!r.shape || !shape || r.shape === shape);
        });
      }) });
    }
    try {
      var now = KOS.examPaper.build(of, m[2]), hit = matched(now);
      if (!hit || !rows.length || hit.questions.length === now.questions.length) return hit;
      /* a paper sat before its total was made exact was a slightly other draw */
      var was = matched(KOS.examPaper.build(of, m[2], { was: true }));
      return was && was.questions.length > hit.questions.length ? was : hit;
    } catch (x) { return null; }
  }
  function findRec(a, e, cb) {
    if (!KOS.attempts) { cb(null); return; }
    KOS.attempts.list({ aid: a.id }, function (err, recs) {
      if (err) { cb(null); return; }
      cb((recs || []).filter(function (r) { return r.tracker === e.uid; })[0] || null);
    });
  }
  function svg(tag, attrs, kids) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function drawTiming(host, a, rec, fig) {
    var parts = fig.parts.filter(function (p) { return p.marks && p.timeMs > 0; });
    var budget = fig.budget || (a.durationMins && a.marks ? a.durationMins / a.marks : 1.5);
    var left = el("section", { class: "k-card k-xv-mpm", "data-ui": "exams.review-mpm" }, [el("div", { class: "k-ex-inline" }, [el("b", { text: "Minutes per mark" }),
      U().muted("by part · budget " + (Math.round(budget * 10) / 10) + " · " + U().plural(parts.length, "part") + ", " + Math.round(fig.activeMs / 60000) + " min")])]);
    if (parts.length < 3) left.appendChild(U().muted("Shows once three parts have been timed."));
    else {
      var W = 560, H = 150, pad = 24, mx = Math.max(3, budget * 2, parts.reduce(function (m, p) { return Math.max(m, p.timeMs / 60000 / p.marks); }, 0));
      var bw = (W - pad) / parts.length;
      var y = function (v) { return H - 18 - (H - 30) * Math.min(1, v / mx); };
      var bars = parts.map(function (p, j) {
        var v = p.timeMs / 60000 / p.marks;
        return svg("g", {}, [svg("rect", { x: pad + j * bw + bw * 0.15, y: y(v), width: bw * 0.7, height: H - 18 - y(v), rx: 2, class: v > 2 ? "k-xv-bar-over" : "k-xv-bar" }),
          (function () { var t = svg("text", { x: pad + j * bw + bw / 2, y: H - 4, "text-anchor": "middle", class: "k-xv-axis" }); t.textContent = p.label || p.id; return t; })()]);
      });
      var line = svg("line", { x1: pad, x2: W, y1: y(budget), y2: y(budget), class: "k-xv-budget" });
      var lab = svg("text", { x: 0, y: y(budget) + 4, class: "k-xv-axis" }); lab.textContent = String(Math.round(budget * 10) / 10);
      left.appendChild(svg("svg", { viewBox: "0 0 " + W + " " + H, class: "k-xv-chart", role: "img", "aria-label": parts.map(function (p) { return (p.label || p.id) + " " + (Math.round(p.timeMs / 600 / p.marks) / 100) + " min a mark"; }).join(", ") }, [line, lab].concat(bars)));
      left.appendChild(el("div", { class: "k-ex-inline k-ex-small" }, [el("span", { class: "k-xv-key", "data-tone": "alarm" }), U().muted("over 2 min a mark"), el("span", { class: "k-xv-key", "data-tone": "budget" }), U().muted("budget")]));
      /* three named flags, each with its evidence */
      var slow = parts.slice().sort(function (p, q) { return q.timeMs / q.marks - p.timeMs / p.marks; })[0];
      var hes = parts.filter(function (p) { return p.firstMarkMs != null; }).sort(function (p, q) { return q.firstMarkMs - p.firstMarkMs; })[0];
      var era = parts.slice().sort(function (p, q) { return (q.erasures + q.undos) - (p.erasures + p.undos); })[0];
      var flags = [];
      if (slow && slow.timeMs / 60000 / slow.marks > budget * 1.25) flags.push(["▲", (slow.label || slow.id) + ": " + Math.round(slow.timeMs / 60000) + " min for " + slow.marks + (slow.marks === 1 ? " mark" : " marks"), (slow.got != null ? "Got " + slow.got + " of " + slow.marks + " · " : "") + (Math.round(slow.timeMs / 6000 / slow.marks) / 10) + " min a mark"]);
      if (hes && hes.firstMarkMs > 60000) flags.push(["◷", (hes.label || hes.id) + ": " + Math.round(hes.firstMarkMs / 60000) + " min before the first mark", "Then " + Math.round(Math.max(0, hes.timeMs - hes.firstMarkMs) / 60000) + " min writing"]);
      if (era && era.erasures + era.undos >= 5) flags.push(["⌫", (era.label || era.id) + ": " + (era.erasures + era.undos) + " erasures", era.got != null ? era.got + " of " + era.marks : ""]);
      if (flags.length) left.appendChild(el("div", { class: "k-xv-flags", "data-ui": "exams.review-flags" }, flags.map(function (f) {
        return el("div", { class: "k-xv-flag" }, [el("span", { class: "k-xv-flagg", "aria-hidden": "true", text: f[0] }), el("div", {}, [el("b", { text: f[1] }), U().muted(f[2])])]);
      })));
    }
    /* the pacing line against the ideal */
    var right = el("section", { class: "k-card k-xv-pace", "data-ui": "exams.review-pace" }, [el("div", { class: "k-ex-inline" }, [el("b", { text: "Pacing" }), U().muted("marks gathered against time")])]);
    var pace = fig.pace || [];
    if (pace.length < 3) right.appendChild(U().muted("Shows once three parts are done."));
    else {
      var W2 = 300, H2 = 150, maxT = Math.max(pace[pace.length - 1][0], (rec.allowedMs || 0) / 60000), maxM = fig.maxMarks || pace[pace.length - 1][1];
      var px = function (t) { return 12 + (W2 - 20) * t / maxT; }, py = function (m) { return H2 - 14 - (H2 - 24) * m / maxM; };
      var you = svg("polyline", { points: [[0, 0]].concat(pace).map(function (q) { return px(q[0]) + "," + py(q[1]); }).join(" "), class: "k-xv-you" });
      var ideal = svg("line", { x1: px(0), y1: py(0), x2: px(Math.min(maxT, maxM * budget)), y2: py(Math.min(maxM, maxT / budget)), class: "k-xv-ideal" });
      right.appendChild(svg("svg", { viewBox: "0 0 " + W2 + " " + H2, class: "k-xv-chart", role: "img", "aria-label": "Marks covered against minutes: " + pace.map(function (q) { return q[1] + " by " + q[0] + " min"; }).join(", ") }, [ideal, you]));
      right.appendChild(el("div", { class: "k-ex-inline k-ex-small" }, [el("span", { class: "k-xv-key", "data-tone": "you" }), U().muted("you"), el("span", { class: "k-xv-key", "data-tone": "budget" }), U().muted("ideal")]));
      var over = fig.overrunMs ? Math.round(fig.overrunMs / 60000) : 0;
      right.appendChild(el("p", { class: "k-xv-pacesum", text: over ? "Finished " + over + " min over the time allowed." : fig.timeLeftMs != null ? Math.round(fig.timeLeftMs / 60000) + " min left at the end." : "" }));
    }
    host.appendChild(el("div", { class: "k-xv-two" }, [left, right]));
  }

  /* ---------------- Get feedback (47f) ---------------- */
  function packParts(a, e, rec) {
    var paper = paperFor(a, e);
    var T = (KOS.store.state.ui.examTyped || {})[rec.uid] || {};
    return (rec.parts || []).map(function (p) {
      var pq = paper ? paper.questions.filter(function (x) { return String(x.n) === String(p.id); })[0] : null;
      var typed = Object.keys(T).filter(function (k) { return k.split("|")[0] === String(p.id) && String(T[k]).trim(); }).map(function (k) { return (typedPart(k).label + " " + T[k]).trim(); }).join("\n");
      if (!pq) return { id: p.id, typed: typed || null };
      return { id: p.id, question: [pq.stem || pq.ctx || ""].concat(pq.parts.map(function (x) { return (x.label || "") + " " + x.q + " [" + x.marks + "]"; })).filter(Boolean).join("\n"),
        scheme: [].concat.apply([], pq.parts.map(function (x) { return (x.ms || []).map(function (l) { return (x.label || "") + " " + l; }); })),
        levels: [].concat.apply([], pq.parts.map(function (x) { return x.levels || []; })), typed: typed || null };
    });
  }
  function getFeedback(a, e, box) {
    var rec = box.rec;
    var body = el("div", { class: "k-xv-dlg", "data-ui": "exams.feedback-get" });
    if (!rec) {
      body.appendChild(el("p", { class: "k-ex-muted", text: "Feedback needs a recorded attempt: a paper sat in the app. This one was logged, so there are no timings or written pages to send." }));
    } else {
      var fig = box.fig || KOS.attempts.figures(rec), paper = paperFor(a, e);
      var text = KOS.reviewPack.build({ rec: rec, figures: fig, parts: packParts(a, e, rec), context: paper && paper.context ? (paper.org ? paper.org + ". " : "") + paper.context : "", date: e.date });
      var pre = el("pre", { class: "k-xv-pre", text: text.split("\n").slice(0, 7).join("\n") + "\n…" });
      var copyB = btn("Copy", "primary sm", function () {
        var done = function () { announce("Copied: the prompt, the paper, your marking and the timing."); copyB.textContent = "✓ Copied"; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
        else { fallbackCopy(text); done(); }
      }, { "data-ui": "exams.feedback-copy" });
      body.appendChild(step(1, "Copy for Claude or Gemini", [pre, U().muted("One copy · the prompt, the paper, your marking, the timing · " + text.length.toLocaleString() + " characters"),
        el("div", { class: "k-ex-inline" }, [copyB, btn("Preview", "quiet sm", function () { pre.textContent = text; })])]));
      var pagesHost = el("div", { class: "k-xv-files" }, [U().muted("Finding the written pages…")]);
      body.appendChild(step(2, "Download pages", [pagesHost]));
      writtenPads(rec, function (pads) {
        pagesHost.textContent = "";
        if (!pads.length) { pagesHost.appendChild(U().muted("No written pages: the answers were typed or on paper.")); return; }
        var nPages = pads.reduce(function (s, p) { return s + p.pages.length; }, 0);
        var name = (a.preset || "paper").replace(/[^a-z0-9]+/gi, "-") + "-" + (e.date || "") + "-pages.pdf";
        pagesHost.appendChild(el("div", { class: "k-xv-file" }, [el("span", { class: "k-mono k-ex-muted", text: "PDF" }), el("div", { class: "k-ex-grow" }, [el("b", { class: "k-mono", text: name }),
          U().muted(pads.map(function (p) { return p.label; }).join(" · "))]), U().muted(nPages + (nPages === 1 ? " page" : " pages"))]));
        pagesHost.appendChild(U().muted("Whole pages in paper order; each page's header names its parts."));
        pagesHost.appendChild(btn("Download", "sm", function () {
          KOS.reviewPack.pagesPDF(pads, e.paper || a.title).then(function (blob) {
            var url = URL.createObjectURL(blob), link = el("a", { href: url, download: name });
            document.body.appendChild(link); link.click(); link.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
            announce("Downloaded " + name + ".");
          }, function () { KOS.ui.toast("The pages could not be made on this device."); });
        }, { "data-ui": "exams.feedback-pages" }));
      });
    }
    body.appendChild(el("p", { class: "k-xv-sent", text: "⊘ Nothing is sent by the app. The pages leave only by your copy or download." }));
    var ov = KOS.examGuide.dialog("Get feedback on this attempt", "省", [U().muted([e.paper, e.marks != null ? e.marks + "/" + e.max : null, U().pretty(e.date)].filter(Boolean).join(" · ")), body],
      [el("span", { class: "k-ex-grow" }), btn("Close", "", function () { ov.close(); }), btn("I have a reply · Add feedback ›", "", function () { ov.close(); addFeedback(a, e, box); })], "exams.feedback-dialog");
  }
  function fallbackCopy(text) {
    var ta = el("textarea", { style: "position:fixed;opacity:0" });
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (x) { /* nothing more to try */ }
    ta.remove();
  }
  function step(n, title, kids) {
    return el("section", { class: "k-xv-step" }, [el("span", { class: "k-xv-stepn", text: String(n) }), el("div", { class: "k-xv-stepbody" }, [el("b", { text: title })].concat(kids))]);
  }
  /* the attempt's ink: the pads its parts were written on, in paper order */
  function writtenPads(rec, cb) {
    var I = KOS.ink;
    if (!I || !I.allDocs) { cb([]); return; }
    var pre = "attempt:" + rec.uid + ":";
    var docs = I.allDocs().filter(function (d) { return String(d.item || "").indexOf(pre) === 0 && (d.pages || []).some(function (id) { return (d.inked || {})[id]; }); });
    var order = (rec.parts || []).map(function (p) { return String(p.id); });
    docs.sort(function (x, y) { return order.indexOf(String(x.item).slice(pre.length).split("|")[0]) - order.indexOf(String(y.item).slice(pre.length).split("|")[0]); });
    var out = [], n = docs.length;
    if (!n) { cb([]); return; }
    docs.forEach(function (d, i) {
      I.listPages(d.key, function (err, pages) {
        var part = String(d.item).slice(pre.length);
        out[i] = { part: part, label: d.title || part, pages: err ? [] : pages || [] };
        if (!--n) cb(out.filter(function (x) { return x && x.pages.length; }));
      });
    });
  }

  /* ---------------- Add feedback (47g) ---------------- */
  function addFeedback(a, e, box) {
    var from = "Claude", parsed = null;
    var ta = el("textarea", { class: "k-input k-xv-paste", rows: "7", "aria-label": "The whole reply", placeholder: "Paste the model's whole reply: its review and the ```json block.", "data-ui": "exams.feedback-paste" });
    var status = el("span", { class: "k-chip", "data-tone": "muted", "data-ui": "exams.feedback-status", text: "Waiting for a reply" });
    var found = el("div", { class: "k-xv-found", "data-ui": "exams.feedback-found" });
    var fromTabs = el("div");
    var storeB = btn("Store feedback", "primary", function () { store(); }, { "data-ui": "exams.feedback-store", disabled: "" });
    function paintFrom() {
      fromTabs.textContent = "";
      fromTabs.appendChild(KOS.ui.tabs(["Claude", "Gemini", "Other"].map(function (m) { return { label: m, active: from === m, onSelect: function () { from = m; paintFrom(); } }; }), { variant: "card", label: "From" }));
    }
    paintFrom();
    var made = {};
    function read() {
      var r = KOS.reviewPack.parse(ta.value, box.rec || { uid: e.uid });
      found.textContent = "";
      parsed = r.ok ? r.data : null;
      storeB.disabled = !parsed;
      if (!ta.value.trim()) { status.textContent = "Waiting for a reply"; status.setAttribute("data-tone", "muted"); return; }
      if (!r.ok) {
        status.textContent = "! Does not fit"; status.setAttribute("data-tone", "amber");
        found.appendChild(el("div", { class: "k-xv-bad", "data-ui": "exams.feedback-bad" }, [el("b", { text: "Nothing will be stored. What is wrong:" }),
          el("ul", { class: "k-xr-ul" }, r.errors.map(function (x) { return el("li", { text: x }); }))]));
        return;
      }
      status.textContent = "✓ Read · " + KOS.reviewPack.VERSION; status.setAttribute("data-tone", "green");
      var d = parsed;
      if (d.summary) found.appendChild(el("div", { class: "k-xv-summary" }, [el("b", { text: "Summary" }), el("span", { text: " · " + d.summary })]));
      var cols = el("div", { class: "k-xv-two" });
      cols.appendChild(el("div", {}, [el("div", { class: "k-xs-celllabel", text: "Re-marks" })].concat(d.remark.length ? d.remark.map(function (rm) {
        return el("div", { class: "k-xv-remark" }, [el("b", { class: "k-mono", text: rm.part + "  " + (rm.was != null ? rm.was : "?") + " → " + rm.should }), U().muted(rm.why || "")]);
      }) : [U().muted("None suggested")])));
      cols.appendChild(el("div", {}, [el("div", { class: "k-xs-celllabel", text: "Findings · " + d.findings.length })].concat(d.findings.slice(0, 8).map(function (f) {
        return el("div", { class: "k-xv-finding" }, [el("span", { class: "k-chip", "data-tone": "muted", text: String(f.error_type).replace(/_/g, " ") }), el("span", { class: "k-ex-grow", text: f.what }), el("span", { class: "k-mono k-ex-muted", text: (f.parts || []).join(" · ") })]);
      }))));
      found.appendChild(cols);
      if (d.actions.length) {
        found.appendChild(el("div", { class: "k-xs-celllabel", text: "Actions · " + d.actions.length + " of up to 6" }));
        d.actions.forEach(function (ac, i) {
          var mk = btn(made[i] ? "✓ Target" : "Make it a target", "sm", function () { made[i] = !made[i]; mk.textContent = made[i] ? "✓ Target" : "Make it a target"; }, { "aria-pressed": made[i] ? "true" : "false", "data-ui": "exams.feedback-target" });
          found.appendChild(el("div", { class: "k-xv-action" }, [el("span", { class: "k-mono k-ex-muted", text: String(i + 1) }), el("span", { class: "k-ex-grow", text: ac.text }), el("span", { class: "k-chip", "data-tone": "muted", text: ac.kind }), mk]));
        });
      }
    }
    ta.addEventListener("input", function () { read(); });
    function store() {
      if (!parsed) return;
      var d = Object.assign({}, parsed, { source: from, model: parsed.model || from, date: KOS.srs.todayISO() });
      var done = function () {
        var n = 0;
        d.actions.forEach(function (ac, i) {
          if (!made[i]) return;
          S().addTarget(a.id, actionTarget(a, ac, { attempt: e.uid, model: d.model, date: d.date }));
          n++;
        });
        ov.close();
        announce("Feedback stored" + (n ? ", " + n + (n === 1 ? " target" : " targets") + " made." : "."));
        KOS.rerender();
      };
      if (box.rec && KOS.attempts) KOS.attempts.addFeedback(box.rec.uid, d, function (err) { if (err) KOS.ui.toast("Could not store the feedback."); else done(); });
      else {
        /* a logged attempt with no journal keeps the import in the state's
           feedback list for its exam */
        var x = KOS.store.state.exams;
        x.feedback = x.feedback && typeof x.feedback === "object" ? x.feedback : {};
        var id = Date.now().toString(36);
        x.feedback[id] = Object.assign({ id: id, aid: a.id, attempt: e.uid, at: Date.now() }, d);
        KOS.store.save();
        done();
      }
    }
    var ov = KOS.examGuide.dialog("Add feedback", "省", [U().muted((e.paper || "Attempt") + " · " + U().pretty(e.date)),
      el("div", { class: "k-ex-inline" }, [U().muted("From"), fromTabs, el("span", { class: "k-ex-grow" }), status]),
      el("label", { class: "k-xv-label", text: "The whole reply" }), ta, found],
      [el("span", { class: "k-ex-grow" }), btn("Cancel", "", function () { ov.close(); }), storeB], "exams.feedback-add");
    setTimeout(function () { ta.focus(); }, 0);
  }

  /* the topic an action or a finding names: its ref or key, a leaf inside it,
     or its title. A target keeps it, so practice goes to that topic (#101). */
  function findTopic(a, text) {
    var t = String(text || "").trim().toLowerCase(), tops = S().topics(a), hit = null;
    if (!t) return null;
    hit = tops.filter(function (x) { return [x.key, x.ref, x.short].some(function (r) { return r && String(r).toLowerCase() === t; }) || x.leaves.some(function (k) { k = k.toLowerCase(); return k === t || k.slice(k.indexOf(":") + 1) === t; }); })[0];
    if (hit) return hit;
    /* a ref inside words: the longest that stands on its own */
    return tops.filter(function (x) {
      return [x.short, x.ref].some(function (r) { return r && new RegExp("(^|[^\\w.])" + String(r).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\w]|\\.\\d|\\s*(?:min|mark|%))").test(t); }) || t.indexOf(x.title.toLowerCase()) !== -1;
    }).sort(function (x, y) { return y.title.length - x.title.length; })[0] || null;
  }
  function actionTarget(a, ac, from) {
    var tp = findTopic(a, ac.topic) || findTopic(a, ac.text);
    return { text: ac.text, kind: ac.kind, from: from, refs: tp ? [tp.key] : [] };
  }

  /* ---------------- every import (Claude and Gemini side by side) ---------------- */
  function fbDate(f) { return f.date ? U().pretty(f.date) : null; }
  /* one list from both places an import is kept: the attempt's journal, or,
     for a paper logged without one, the state. cb([{...feedback, attempt
     (tracker uid), rec, paper}]), newest first */
  function feedbackRows(a, cb) {
    var rows = [], x = KOS.store.state.exams.feedback || {};
    Object.keys(x).forEach(function (k) {
      if (x[k].aid !== a.id) return;
      var e = E().attemptsFor(a).filter(function (t) { return t.uid === x[k].attempt; })[0];
      rows.push(Object.assign({ paper: e ? e.paper : null }, x[k]));
    });
    function done() { cb(rows.sort(function (p, q) { return (q.at || 0) - (p.at || 0); })); }
    if (!KOS.attempts) { done(); return; }
    KOS.attempts.list({ aid: a.id }, function (err, recs) {
      (recs || []).forEach(function (r) { Object.keys(r.feedback || {}).forEach(function (k) { rows.push(Object.assign({ paper: r.title }, r.feedback[k], { rec: r, attempt: r.tracker || null })); }); });
      done();
    });
  }
  /* a re-mark that says the same mark questions nothing */
  function changes(r) { return r.was == null || r.was !== r.should; }
  function feedbackCard(a, f) {
    var go = function () { KOS.show("exams", { id: a.id, tab: "review", sub: "f:" + f.id }); };
    return el("section", { class: "k-card k-xv-fb", "data-ui": "exams.feedback-item" }, [
      el("div", { class: "k-ex-inline" }, [el("b", { text: f.model || f.source || "Model" }), U().muted([fbDate(f), f.paper].filter(Boolean).join(" · "))]),
      f.summary ? el("p", { class: "k-xr-p k-xv-fbsum", text: f.summary }) : null,
      el("div", { class: "k-ex-inline k-ex-small k-xv-fbfoot" }, [U().muted([U().plural((f.findings || []).length, "finding"), U().plural((f.actions || []).length, "action"), (f.remark || []).filter(changes).length ? U().plural(f.remark.filter(changes).length, "mark") + " questioned" : null].filter(Boolean).join(" · ")),
        el("span", { class: "k-ex-grow" }), btn("Read it", "sm", go, { "data-ui": "exams.feedback-read", "aria-label": "Read the feedback from " + (f.model || f.source || "the model") })])].filter(Boolean));
  }
  function feedbackView(content, a, tabs) {
    SH().sectionHead(content, "Review", "Feedback you brought back", [tabs]);
    var host = el("div", { class: "k-xv-fbs", "data-ui": "exams.feedback-list" }, [U().muted("Reading…")]);
    content.appendChild(host);
    feedbackRows(a, function (rows) {
      if (!content.isConnected && rows.length === 0) return;
      host.textContent = "";
      if (!rows.length) { host.appendChild(el("div", { class: "k-card k-xs-quietcard" }, [el("span", { text: "No feedback yet. Open an attempt and choose Get feedback, then bring the reply back with Add feedback." })])); return; }
      rows.forEach(function (f) { host.appendChild(feedbackCard(a, f)); });
    });
  }

  /* ---------------- one import, to read (#75) ----------------
     The verdict, then each question it speaks of: the question, your answer,
     what it found with its evidence, and the mark it suggests. Accept writes
     that mark to the attempt (the tracker's own update: nothing is paid
     again) and to its journal; nothing here changes on its own. */
  /* the key a typed answer is kept under: "1|(a)", "1|01.1", or "1|0" for a
     question in one part, which has no letter */
  function typedPart(key) {
    var at = String(key).indexOf("|"), n = String(key).slice(0, at), l = String(key).slice(at + 1);
    return { q: n, label: /^\d+$/.test(l) ? "" : l, name: /^\d+$/.test(l) ? n : /^\d/.test(l) ? l : n + l };
  }
  function partKey(t) { return String(t == null ? "" : t).replace(/^\s*(?:question|part|q)\s*/i, "").replace(/\s+/g, ""); }
  function rowsFor(e, part) {
    var k = partKey(part), rows = (e && e.questions) || [];
    var one = rows.filter(function (q) { return partKey(rowName(q.q)) === k || partKey(q.q) === k; });
    if (one.length) return one;
    return /^\d+$/.test(k) ? rows.filter(function (q) { return new RegExp("^0*" + (+k) + "(?!\\d)").test(rowName(q.q)); }) : [];
  }
  function putMarks(was, f, changes, done) {
    var e = KOS.tracker.get(was.id) || was;   /* as it is now, not as the page drew it */
    var by = {}, diff = 0;
    changes.forEach(function (c) { by[c.q] = c.got; });
    var qs = (e.questions || []).map(function (q) {
      if (!(q.q in by)) return q;
      diff += by[q.q] - (q.got || 0);
      return Object.assign({}, q, { got: by[q.q] });
    });
    var patch = { questions: qs };
    if (e.marks != null) patch.marks = Math.max(0, e.marks + diff);
    /* the note a part-marked paper was logged with goes once every part is marked */
    if (e.notes && qs.every(function (q) { return q.got != null; })) patch.notes = String(e.notes).replace(/(?: · )?(?:Partially marked|Not yet marked) \([^)]*\)/, "");
    KOS.tracker.update(e.id, patch);
    if (!f.rec || !KOS.attempts) { done(); return; }
    var m = Object.assign({}, f.rec.marks);
    (f.rec.parts || []).forEach(function (p) {
      var mine = rowsFor({ questions: qs }, p.id).filter(function (q) { return q.got != null; });
      if (mine.length) m[String(p.id)] = mine.reduce(function (t, q) { return t + q.got; }, 0);
    });
    KOS.attempts.setMarks(f.rec.uid, m, f.rec.by || "self", e.uid, function () { done(); });
  }
  var refocus = null;
  function readerView(content, a, id, tabs) {
    SH().sectionHead(content, "Review", "Feedback", [tabs]);
    var host = el("div", { class: "k-xv-read", "data-ui": "exams.feedback-reader" }, [U().muted("Reading…")]);
    content.appendChild(host);
    feedbackRows(a, function (rows) {
      host.textContent = "";
      var back = function () { KOS.show("exams", { id: a.id, tab: "review", sub: "feedback" }); };
      var f = rows.filter(function (x) { return String(x.id) === String(id); })[0];
      if (!f) { host.appendChild(el("div", { class: "k-card k-xs-quietcard" }, [el("span", { text: "This feedback is not on this device." }), el("span", { class: "k-ex-grow" }), btn("All feedback", "sm", back)])); return; }
      var e = f.attempt ? E().attemptsFor(a).filter(function (t) { return t.uid === f.attempt; })[0] || null : null;
      drawReader(host, a, f, e, back);
      if (KOS.content && KOS.content.typeset) { try { KOS.content.typeset(host); } catch (x) { /* no KaTeX */ } }
      var at = refocus && host.isConnected ? host.querySelector('[data-k="' + refocus + '"]') : null;
      refocus = null;
      if (!at) return;
      at = at.querySelector("button") || at;
      if (at.tagName !== "BUTTON") at.setAttribute("tabindex", "-1");
      at.focus({ preventScroll: true });
    });
  }
  function drawReader(host, a, f, e, back) {
    var from = { attempt: f.attempt || null, model: f.model || f.source || null, date: f.date };
    var paper = e ? paperFor(a, e) : null, typed = (f.rec && (KOS.store.state.ui.examTyped || {})[f.rec.uid]) || {};
    var findings = f.findings || [], remarks = f.remark || [], actions = f.actions || [];
    /* the page is drawn again once the store has answered, so the reader says
       where the keyboard was: on what it had just acted on */
    function again(at) { refocus = at; KOS.rerender(); }
    function targetBtn(t, at) {
      var on = S().targets(a.id).filter(function (x) { return x.text === String(t.text).slice(0, 160); })[0];
      if (on) return el("span", { class: "k-chip", "data-tone": "muted", text: "◎ A target" });
      return btn("Make a target", "sm", function () { S().addTarget(a.id, t); announce("Target made."); again(at); }, { "data-ui": "exams.reader-target" });
    }
    /* the verdict */
    var mine = e ? losses(a, e) : null;
    var asked = remarks.filter(changes).length, gives = remarks.reduce(function (t, r) { return t + (r.was != null ? r.should - r.was : 0); }, 0);
    host.appendChild(el("section", { class: "k-card k-xv-verdict", "data-ui": "exams.reader-verdict" }, [
      el("div", { class: "k-ex-inline" }, [el("b", { text: f.model || f.source || "Model" }), U().muted([fbDate(f), f.paper || (e && e.paper)].filter(Boolean).join(" · ")), el("span", { class: "k-ex-grow" }),
        e ? btn("The attempt", "quiet sm", function () { KOS.show("exams", { id: a.id, tab: "review", sub: "a:" + e.uid }); }, { "data-ui": "exams.reader-attempt" }) : null,
        btn("All feedback", "quiet sm", back)].filter(Boolean)),
      el("p", { class: "k-xv-lead", text: f.summary || "No summary came with this reply." }),
      U().muted([e && e.marks != null ? "Your mark " + mine.got + (mine.partial ? " of the " + mine.max + " marked so far" : e.max ? " of " + e.max : "") : null,
        asked ? U().plural(asked, "mark") + " questioned" + (gives ? ", " + (gives > 0 ? "+" : "−") + Math.abs(gives) + " in all" : "") : "no marks questioned"].filter(Boolean).join(" · "))]));
    /* question by question, in the paper's order */
    var order = [], by = {};
    function slot(k) { if (!by[k]) { by[k] = { finds: [], marks: [] }; order.push(k); } return by[k]; }
    findings.forEach(function (x) { slot(partKey((x.parts || [])[0])).finds.push(x); });
    remarks.forEach(function (x) { slot(partKey(x.part)).marks.push(x); });
    order.sort(function (x, y) { return (parseInt(x, 10) || 999) - (parseInt(y, 10) || 999) || (x < y ? -1 : 1); });
    order.forEach(function (k) {
      var it = by[k], rows = e && k ? rowsFor(e, k) : [], n = parseInt(k, 10);
      var pq = paper ? paper.questions.filter(function (q) { return +q.n === n; })[0] : null;
      var parts = pq ? pq.parts.filter(function (p) { return partKey(KOS.examPaper.partName(pq, p)) === k || partKey(p.label) === k; }) : [];
      if (pq && !parts.length) parts = pq.parts;
      var got = rows.every(function (q) { return q.got != null; }) && rows.length ? rows.reduce(function (t, q) { return t + q.got; }, 0) : null;
      var max = rows.reduce(function (t, q) { return t + (q.max || 0); }, 0);
      var some = rows.filter(function (q) { return q.got != null; });
      function sum(l) { return l.reduce(function (t, q) { return t + q.got; }, 0); }
      var left = [], said = [];
      if (pq) left = KOS.examPaperView.questionEls(paper, pq, parts);
      if (!pq && k) left.push(U().muted("The question is on your paper."));
      if (k) {
        var words = Object.keys(typed).filter(function (t) { var w = typedPart(t); return String(typed[t]).trim() && (partKey(w.name) === k || w.q === k); });
        said.push(el("div", { class: "k-xs-celllabel", text: "Your answer" }));
        said.push(words.length ? el("div", { class: "k-ex-msheet k-xv-answers", "data-empty": "" }, words.map(function (t) {
          var w = typedPart(t);
          return el("div", { class: "k-xv-answer" }, [w.name !== w.q ? el("b", { class: "k-mono", text: w.name }) : null, el("pre", { class: "k-ex-mtyped", text: typed[t] })].filter(Boolean));
        })) : U().muted("Written by hand, or on paper."));
      }
      var right = it.finds.map(function (x, fi) {
        var tp = (rows.length && topicOf(S().topics(a), [].concat.apply([], rows.map(function (q) { return q.refs || []; })), a.subject)) || null;
        return el("div", { class: "k-xv-readfind", "data-ui": "exams.reader-finding", "data-k": "f" + k + "." + fi }, [
          el("div", { class: "k-ex-inline" }, [el("span", { class: "k-chip", "data-tone": "muted", text: String(x.error_type || "note").replace(/_/g, " ") }), (x.parts || []).length > 1 ? U().muted("Also " + x.parts.slice(1).join(", ")) : null,
            x.lost ? el("span", { class: "k-mono k-xv-cost", text: "−" + x.lost + (x.lost === 1 ? " mark" : " marks") }) : null].filter(Boolean)),
          htmlEl("p", "k-xr-p", inline(x.what)),
          x.evidence ? el("blockquote", { class: "k-xv-quote", text: x.evidence }) : null,
          targetBtn({ text: x.what, kind: x.error_type === "knowledge" ? "topic" : "technique", from: from, parts: x.parts || [], refs: tp ? [tp.key] : [] }, "f" + k + "." + fi)].filter(Boolean));
      }).concat(it.marks.map(function (rm, mi) {
        var same = got != null && got === rm.should, can = e && rows.length && rm.should != null && rm.should >= 0 && rm.should <= max;
        return el("div", { class: "k-xv-readmark", "data-ui": "exams.reader-mark", "data-k": "m" + k + "." + mi, "data-state": same ? "accepted" : null }, [
          el("div", { class: "k-xv-tmain" }, [el("b", { text: "Suggested mark: " + rm.should + (max ? " of " + max : "") }), U().muted((got != null ? "You gave " + (rm.was != null && same ? rm.was : got) : some.length ? "You gave " + sum(some) + " on the parts you marked" : "Not marked yet") + (rm.why ? ". " + rm.why : ""))]),
          same ? el("span", { class: "k-chip", "data-tone": "green", text: changes(rm) ? "✓ Accepted" : "✓ Agrees with you" })
            : can ? btn("Accept " + rm.should, "primary sm", function () { accept(a, f, e, rows, rm, function () { again("m" + k + "." + mi); }); }, { "data-ui": "exams.reader-accept" })
              : U().muted(e ? "Not a mark this question can have" : "The attempt is gone")]);
      }));
      host.appendChild(el("section", { class: "k-card k-xv-readq", "data-ui": "exams.reader-question", "data-one": left.length ? null : "" }, [
        el("div", { class: "k-ex-inline" }, [el("b", { class: "k-xv-readh", text: k ? "Question " + k : "Across the paper" }), got != null ? U().muted(got + " of " + max) : null].filter(Boolean)),
        el("div", { class: "k-xv-readcols" }, [left.length ? el("div", { class: "k-xv-readcol" }, left) : null, el("div", { class: "k-xv-readcol" }, said.concat(right))].filter(Boolean))]));
    });
    if (actions.length) host.appendChild(el("section", { class: "k-card k-xv-readq", "data-ui": "exams.reader-actions" }, [el("b", { class: "k-xv-readh", text: "What to practise" })].concat(actions.map(function (ac, ai) {
      var tp = findTopic(a, ac.topic) || findTopic(a, ac.text);
      return el("div", { class: "k-xv-action", "data-k": "a" + ai }, [el("div", { class: "k-xv-tmain" }, [htmlEl("span", "", inline(ac.text)), U().muted([ac.kind, tp ? (tp.short || tp.ref) + " " + tp.title : null, ac.measure].filter(Boolean).join(" · "))]),
        el("span", { class: "k-ex-grow" }), targetBtn(actionTarget(a, ac, from), "a" + ai)]);
    }))));
  }
  function htmlEl(tag, cls, str) { var n = el(tag, { class: cls }); n.innerHTML = str; return n; }
  /* one row takes the mark as it is; a question in parts asks where it goes */
  function accept(a, f, e, rows, rm, done) {
    if (rows.length === 1) { putMarks(e, f, [{ q: rows[0].q, got: rm.should }], function () { announce("Question " + rm.part + " is now " + rm.should + "."); done(); }); return; }
    var ins = rows.map(function (q) { return el("input", { type: "number", class: "k-input k-ex-tally-pred", min: "0", max: String(q.max), value: q.got == null ? "" : String(q.got), "aria-label": q.q + ", out of " + q.max, "data-ui": "exams.reader-part" }); });
    var note = U().muted("");
    var ok = btn("Save the marks", "primary", function () {
      ov.close();
      putMarks(e, f, rows.map(function (q, i) { return { q: q.q, got: +ins[i].value }; }), function () { announce("Marks saved."); done(); });
    }, { "data-ui": "exams.reader-save" });
    function check() {
      var good = ins.every(function (n, i) { return n.value !== "" && +n.value >= 0 && +n.value <= rows[i].max && +n.value === Math.floor(+n.value); });
      var t = ins.reduce(function (s, n) { return s + (+n.value || 0); }, 0);
      note.textContent = "Adds to " + t + "; the suggestion is " + rm.should + ".";
      ok.disabled = !good || t !== rm.should;
    }
    ins.forEach(function (n) { n.addEventListener("input", check); });
    var ov = KOS.examGuide.dialog("Question " + rm.part + ": where do the marks go?", "採", [U().muted(rm.why || "Share the suggested mark between the parts.")].concat(rows.map(function (q, i) {
      return el("label", { class: "k-ex-inline" }, [el("b", { class: "k-mono k-ex-grow", text: q.q }), ins[i], U().muted("of " + q.max)]);
    }), [note]), [el("span", { class: "k-ex-grow" }), btn("Cancel", "", function () { ov.close(); }), ok], "exams.reader-split");
    check();
  }

  /* ---------------- Targets (47h) ---------------- */
  function targetsView(content, a, targets, tabs) {
    var open = targets.filter(function (t) { return t.state === "open"; }).length;
    SH().sectionHead(content, "Review", "Targets · " + open + " open, " + (targets.length - open) + " closed", [tabs]);
    if (!targets.length) {
      content.appendChild(el("div", { class: "k-card k-xs-quietcard", "data-ui": "exams.targets-empty" }, [el("span", { text: "A target comes from feedback you import, or from a row in Where you lose marks." }),
        el("span", { class: "k-ex-grow" }), btn("Where you lose marks", "sm", function () { KOS.show("exams", { id: a.id, tab: "revise", sub: "lose" }); })]));
      return;
    }
    var box = el("section", { class: "k-card k-xv-targets", "data-ui": "exams.targets" });
    targets.forEach(function (t) {
      var ev = S().evidence(t), met = t.state !== "open";
      var practised = practisedBy(a, t);
      box.appendChild(el("div", { class: "k-xv-target", "data-ui": "exams.target", "data-state": t.state }, [
        el("span", { class: "k-xv-tmark", "data-state": met ? "met" : null, "aria-hidden": "true", text: met ? "✓" : "◎" }),
        el("div", { class: "k-xv-tmain" }, [el("b", { text: t.text }),
          el("div", { class: "k-ex-inline k-ex-small" }, [U().muted("Do next")].concat(practised.map(function (p) { return el("button", { type: "button", class: "k-chip", "data-ui": p.hook || null, onclick: p.go, text: p.label }); })))]),
        el("div", { class: "k-xv-tev" }, [U().muted(t.rule && t.rule.type === "mpm" ? "Min per mark" + (t.last != null ? " " + t.last : "") + " · at most " + t.rule.max : t.rule && t.rule.type === "manual" ? "You close it when it holds" : "Marks on the topic"),
          el("span", { class: "k-xv-pips", "aria-label": ev.met + " of 2 attempts" }, [el("i", { "data-on": ev.met >= 1 ? "" : null }), el("i", { "data-on": ev.met >= 2 ? "" : null })]),
          U().muted(ev.met + " of 2 attempts")]),
        met ? U().muted(t.closedBy === "evidence" ? "Met twice · " + U().pretty(t.closedAt, { dow: false }) : "Closed by you") :
          btn("Close", "quiet sm", function () { S().closeTarget(t.id, "hand"); announce("Closed: " + t.text + "."); KOS.rerender(); }, { "data-ui": "exams.target-close" })]));
    });
    content.appendChild(box);
    content.appendChild(el("div", { class: "k-card k-xs-note" }, [el("span", { "aria-hidden": "true", text: "◎" }), el("span", { text: "A target closes itself when two attempts meet it, or by hand." })]));
  }
  function practisedBy(a, t) {
    var out = [];
    var tops = S().topics(a);
    /* the topic it was made with; a target from before that was kept, by its words */
    var hit = tops.filter(function (x) { return (t.refs || []).some(function (k) { return x.key === k || x.leaves.indexOf(k) !== -1; }); })[0] || findTopic(a, t.text);
    if (hit) {
      var nq = Math.min(5, hit.qn || 0);
      if (nq) out.push({ label: "Practise " + nq + (nq === 1 ? " question on " : " questions on ") + (hit.short || hit.ref), go: function () { KOS.show("exams", { id: a.id, tab: "questions", sub: "topic:" + hit.key }); }, hook: "exams.target-practise" });
    }
    if (hit) out.push({ label: "Chapter " + (hit.short || hit.ref), go: function () { KOS.show("exams", { id: a.id, tab: "revise", sub: "t:" + hit.key }); } });
    if (/9-mark|6-mark|six|conclusion|extended|discuss|analyse/i.test(t.text)) out.push({ label: "Q set: 5 six-markers", go: function () { KOS.show("exams", { id: a.id, tab: "questions", sub: "six" }); } });
    if (t.rule && t.rule.type === "mpm") out.push({ label: "A timed paper", go: function () { KOS.show("exams", { id: a.id, tab: "papers" }); } });
    if (!out.length) out.push({ label: "Essentials", go: function () { KOS.show("exams", { id: a.id, tab: "revise", sub: "essentials" }); } });
    return out;
  }

  KOS.examReview = { page: page, paperFor: paperFor, grade: grade, getFeedback: getFeedback, addFeedback: addFeedback,
    losses: losses, score: scoreOf, lostTotal: lostTotal, lossCols: lossCols, whole: whole, findTopic: findTopic, openSits: openSits };
})();

/* Kurenai OS — modules/exampaperview.js
   A practice paper (roadmap 5.8 phase 5, frames 29t and 29u), from the
   paper engine (KOS.examPaper):
     #/exams/<id>/paper/<seed>   the viewer: cover, questions, mark scheme
                                 as A4 pages, beside the paper's blueprint
     timed mode                  a quiet stage: the navigator, the clock
                                 (extra time applied), the question, its
                                 budget at the paper's minutes a mark,
                                 pace, flags, Pause (a rest break stops
                                 the clock when the setting is on)
     the tally                   tick the mark points earned; a dM or an A
                                 needs its M; Log as an attempt makes ONE
                                 tracker attempt with marks by question
     print                       A4 sheets, the same as on screen: the
                                 questions flow, every page labelled ours
   A sitting is per device and per paper (state.ui.examSits, keyed
   "<exam>|<seed>"), so a second paper never replaces the first (#69) and
   a reload carries on, its clock still running as in the hall, and says
   so once (EX-42); nothing else is stored until the tally is logged. */
(function () {
  "use strict";
  var el = KOS.ui.el;
  function E() { return KOS.exams; }
  function U() { return KOS.examUI; }
  function P() { return KOS.examPaper; }
  function G() { return KOS.examGuide; }
  function html(tag, cls, str) { var n = el(tag, { class: cls }); n.innerHTML = str; return n; }
  function inline(t) { return KOS.content && KOS.content.inline ? KOS.content.inline(String(t || "")) : KOS.ui.esc(String(t || "")); }
  function rich(t) { return KOS.content.block(t || ""); }
  /* a question's figure, or what the answer should look like (89c) */
  /* a scheme row's question label: AQA's parts carry their number
     ("08.1"), Edexcel's a letter after it ("(a)" under 8) */
  /* a part's label in the scheme: AQA's "1.1" as it is, else the number on
     the first part only, with (a)(ii) shortened as on the sheet; whole: the
     full label (the drawing's row) */
  function qLab(q, p, j, whole) {
    var l = whole ? String(p.label || "") : fmtPartLabel(q.parts, j);
    return /^\d/.test(l) ? l : (j && !whole ? "" : String(q.n)) + l;
  }
  function figEl(f, hook, kicker) {
    if (!f || !KOS.figures || !KOS.figures.list(f).length) return null;
    var n = html("div", "k-ex-pfig k-prose", (kicker ? '<p class="k-kicker">' + kicker + "</p>" : "") + KOS.figures.renderAll(f));
    n.setAttribute("data-ui", hook || "exams.pfig");
    return n;
  }
  /* code on a paper is lines (authored), {lang, src} (a topic's) or text */
  function codeText(c) { return Array.isArray(c) ? c.join("\n") : c && typeof c === "object" ? String(c.src || "") : String(c || ""); }
  function typeset(n) { if (KOS.content && KOS.content.typeset) { try { KOS.content.typeset(n); } catch (e) { /* no KaTeX */ } } return n; }
  function hm(mins) { var m = Math.max(0, Math.round(mins)); return Math.floor(m / 60) ? Math.floor(m / 60) + " h" + (m % 60 ? " " + m % 60 + " min" : "") : m + " min"; }
  function clock(ms) {
    var s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    return h + ":" + (m < 10 ? "0" : "") + m + ":" + (x < 10 ? "0" : "") + x;
  }

  /* ---------------- the sittings (per device, one a paper) ---------------- */
  /* Until 31 December 2026 there was ONE slot (ui.examPaperSess) and a second
     paper overwrote the first. The slot is read as one more sitting, and the
     next write moves it into the map; a render never writes. */
  var seenThisLoad = {};
  function sitKey(aid, seed) { return aid + "|" + seed; }
  function allSits() {
    var ui = KOS.store.state.ui, old = ui.examPaperSess, map = ui.examSits, out = {};
    if (old && typeof old === "object" && old.aid) out[sitKey(old.aid, old.seed)] = old;
    if (map && typeof map === "object") Object.keys(map).forEach(function (k) { if (map[k] && typeof map[k] === "object" && map[k].aid) out[k] = map[k]; });
    return out;
  }
  function sessFor(paper) { return allSits()[sitKey(paper.aid, paper.seed)] || null; }
  function writeSits(map) {
    var ui = KOS.store.state.ui;
    ui.examSits = map;
    delete ui.examPaperSess;
    KOS.store.save();
  }
  function saveSess(s) { var m = allSits(); m[sitKey(s.aid, s.seed)] = s; writeSits(m); }
  function clearSess(s) { var m = allSits(); delete m[sitKey(s.aid, s.seed)]; writeSits(m); }
  function elapsed(s) { var now = Date.now(); return (s.paused ? s.paused : now) - s.started - (s.pausedMs || 0); }
  function used(s) {
    /* breaks only stop the clock when Rest breaks is on; otherwise a pause
       is logged and the paper's clock keeps running, as in the hall */
    return E().prefs().restBreaks ? elapsed(s) : Date.now() - s.started;
  }
  /* the clock ran out (a rest break stops it, so a paused one has not) */
  function timeUp(s, total) { return total - used(s) <= 0 && !(s.paused && E().prefs().restBreaks); }
  /* stop a sitting and open its marking. `at` is when the clock stopped: the
     moment its time ran out, not the moment the page was next opened */
  function finishSit(s, qn, at, mins) {
    if (s.marking) return;
    if (!s.paused && qn != null) s.spent[qn] = (s.spent[qn] || 0) + Math.max(0, at - (s.enteredAt || at));
    var A = KOS.attempts;
    if (A && s.rec) {
      if (A.isLive(s.rec)) A.end(s.rec, at);
      else A.resume(s.rec, function (err, r) { if (r) A.end(s.rec, at); });
    }
    s.marking = { at: 0, ticks: {}, timed: true, mins: mins };
    saveSess(s);
  }
  /* a sitting's own paper. One begun before December 2026 keeps no title or
     total, and its questions are the draw as it was then. */
  function paperOfSit(a, s) { return P().build(a, s.seed, s.total ? null : { was: true }); }
  /* what is open, read for other pages: [{aid, seed, title, state: "running"
     | "paused" | "marking", leftMs, marked, parts, text, action, open()}].
     A pure read. A sitting begun before titles were kept builds its paper. */
  function sittings(aid) {
    var map = allSits();
    return Object.keys(map).map(function (k) {
      var s = map[k], a = E().get(s.aid);
      if (!a || (aid && s.aid !== aid)) return null;
      var paper = null;
      function pp() { return paper || (paper = paperOfSit(a, s)); }
      var total = s.total || pp().allowed * 60000;
      var out = { aid: s.aid, seed: String(s.seed), title: s.title || paperName(pp()), sess: s, started: s.started };
      if (s.marking || timeUp(s, total)) {
        var T = (s.marking && s.marking.ticks) || {};
        out.state = "marking";
        out.parts = s.nParts || flatParts(pp()).length;
        out.marked = Object.keys(T).reduce(function (n, q) { return n + Object.keys(T[q] || {}).filter(function (j) { return P().partMarked(T[q][j]); }).length; }, 0);
        out.text = "Waiting to be marked, " + out.marked + " of " + out.parts + " parts";
        out.action = out.marked ? "Continue marking" : "Mark it";
      } else {
        out.state = s.paused ? "paused" : "running";
        out.leftMs = Math.max(0, total - used(s));
        out.text = (s.paused ? "Paused, " : "In progress, ") + leftWords(out.leftMs) + " left";
        out.action = "Resume";
      }
      out.open = function () { KOS.show("exams", { id: s.aid, tab: "paper", sub: String(s.seed) }); };
      return out;
    }).filter(Boolean).sort(function (x, y) { return y.started - x.started; });
  }
  function sitting(aid, seed) { return sittings(aid).filter(function (x) { return x.seed === String(seed); })[0] || null; }
  function leftWords(ms) { var m = Math.ceil(ms / 60000), h = Math.floor(m / 60), r = m % 60; return h ? h + " h" + (r ? " " + (r < 10 ? "0" : "") + r : "") : m + " min"; }
  function paperName(paper) { return paper.title + (paper.org ? " · " + paper.org : ""); }

  /* another question or part starts at its top: a redraw keeps every
     scroller where it was, which is right for a flag and wrong for a step */
  function toTop() {
    var st = document.querySelector("#main .k-ex-sit");
    if (st) [st].concat(Array.prototype.slice.call(st.querySelectorAll(".k-ex-sitbody, .k-ex-msplit, .k-ex-mans, .k-ex-mright"))).forEach(function (n) { n.scrollTop = 0; });
  }
  function page(main, a, seed) {
    seed = /^(pack|set|mix)-/.test(String(seed || "")) ? String(seed) : Math.max(1, parseInt(seed, 10) || 1);
    var paper = P().build(a, seed);
    var s = sessFor(paper);
    if (s) paper = paperOfSit(a, s);
    if (s && s.marking) return markPage(main, a, paper, s);
    if (s && !s.ended) return timed(main, a, paper, s);
    viewer(main, a, paper);
  }

  /* a sheet is drawn at its own size and scaled down to the column when
     the column is narrower (iPad portrait, a phone): never reflowed, so
     the screen shows the pages that print */
  function fitSheets(host) {
    var w = host.clientWidth, z = w && w < 595 + 24 ? Math.max(0.3, (w - 24) / 595) : 1;
    host.style.setProperty("--sheet-zoom", String(Math.round(z * 1000) / 1000));
  }
  /* Print ▾: the paper, the paper and its mark scheme, or the scheme */
  function printMenu(a, paper, small) {
    var m = KOS.ui.menu({ label: "⎙ Print", className: small ? "k-btn--sm k-btn--quiet" : "k-btn--sm", align: "end", items: [
      { label: "The paper", onSelect: function () { printPaper(a, paper, "paper"); } },
      { label: "The paper and its mark scheme", onSelect: function () { printPaper(a, paper, "both"); } },
      { label: "The mark scheme", onSelect: function () { printPaper(a, paper, "scheme"); } }] });
    m.setAttribute("data-ui", "ui.menu-button exams.paper-print");
    return m;
  }

  /* ================= the viewer (29t, 29u) ================= */
  function viewer(main, a, paper) {
    var u = U(), bp = paper.blueprint, showMs = false;
    var mixed = paper.kind === "mix", leafRun = mixed || paper.kind === "pack" || paper.kind === "set";
    /* the exam's own header (design 45b): back to its Papers, or for a
       topic's pack or set to the full Companion it came from */
    var back = u.btn(mixed ? "‹ Question types" : leafRun || paper.kind === "predicted" ? "‹ Full Companion" : "‹ Papers", "quiet sm", function () {
      if (leafRun || paper.kind === "predicted") KOS.show("exams", { id: a.id, tab: mixed ? "types" : "deep" }); else KOS.show("exams", { id: a.id, tab: "papers" });
    }, { "data-ui": "exams.paper-back" });
    if (KOS.examShell) KOS.examShell.head(main, a, { actions: [back] });
    else u.head(main, "guide", { right: back });
    var wrap = el("div", { class: "k-ex-page", "data-ui": "exams.paper", style: "--s: " + u.hueOf(a) });
    main.appendChild(wrap);
    if (!paper.questions.length) {
      wrap.appendChild(KOS.ui.emptyState({ mark: "紙", title: "No items to build a paper from", body: "The scope's topics have no exam items with a mark scheme yet." }));
      return;
    }
    var pages = el("div", { class: "k-ex-pages", "data-ui": "exams.pages" });
    var msB = u.btn("Mark scheme", "sm", function () {
      showMs = !showMs; msB.setAttribute("aria-pressed", showMs ? "true" : "false"); draw();
      /* it comes after the last question's sheet: go to it, and back (#665) */
      var to = showMs ? pages.querySelector(".k-ex-ms-page") : bar;
      if (to && to.scrollIntoView) to.scrollIntoView({ block: "start" });
      U().announce(showMs ? "The mark scheme is open, after the last question." : "The mark scheme is closed.");
    }, { "aria-pressed": "false", "data-ui": "exams.ms-toggle" });
    var bar = el("div", { class: "k-ex-viewbar" }, [el("b", { text: paper.title + " · " + (leafRun ? paper.for : a.title) }), el("span", { class: "k-ex-grow" }), msB,
      printMenu(a, paper),
      u.btn("Mark an untimed attempt", "sm", function () { tally(a, paper, { timed: false }); }, { "data-ui": "exams.tally-open" }),
      u.btn("Start timed", "primary sm", function () { start(a, paper); }, { "data-ui": "exams.timed-start" })]);
    function draw() {
      pages.textContent = "";
      pageEls(a, paper, showMs).forEach(function (p) { pages.appendChild(p); });
      fitSheets(pages);
    }
    draw();
    if (window.ResizeObserver) { var ro = new ResizeObserver(function () { fitSheets(pages); }); ro.observe(pages); if (KOS.view && KOS.view.onDispose) KOS.view.onDispose(function () { ro.disconnect(); }); }
    var authored = P().authoredList ? P().authoredList(a) : [];
    /* the papers beside this one: the one before it and the two after */
    var from = leafRun ? 1 : Math.max(1, +paper.seed - 1);
    var near = [0, 1, 2, 3].map(function (i) { return from + i; }).filter(function (n) { return String(n) !== String(paper.seed); }).slice(0, 3);
    var side = el("div", { class: "k-ex-side" }, [
      u.card([u.chead(mixed ? "This set" : "This paper", mixed ? "" : "seed " + paper.seed),
        u.kv("Marks", String(paper.marks)), u.kv("Questions", String(paper.questions.length)),
        u.kv("Time", hm(paper.mins) + (bp.extra ? " · " + hm(paper.allowed) + " with " + bp.extra + "% extra" : "")),
        u.kv("Budget", (Math.round(bp.perMark * 10) / 10) + " min a mark"),
        paper.kind === "authored"
          ? u.muted("Shaped like " + (bp.title || a.title) + ": " + paper.marks + " marks, " + paper.questions.length + " questions, short to long.", "k-ex-small")
          : mixed ? u.muted("The time is " + (bp.title || a.title) + "'s own minutes a mark.", "k-ex-small")
          : bp.paper
            /* only a paper with real sittings has a count of questions to quote */
            ? u.muted("Shaped like " + bp.title + ": " + bp.marks + " marks" + (bp.sittings ? ", about " + bp.questions + " questions a sitting" : " in " + hm(bp.mins)) + ", short to long.", "k-ex-small")
            : u.muted("Shaped to the assessment's marks.", "k-ex-small")], "", "exams.paper-bp"),
      u.card([u.chead("Where the questions come from", "")].concat(paper.kind === "authored" ? [
        el("p", { class: "k-ex-small", text: "Written whole by KurenaiOS in the board's format — not a board paper." }),
        el("p", { class: "k-ex-small k-ex-muted", text: paper.org ? "Scenario: " + paper.org + "." : "Every question is written for this paper's scenario." })]
        : paper.kind === "practice" ? [
        el("p", { class: "k-ex-small", text: "Written by KurenaiOS from the topic banks for this scope, weighted to the paper's high-yield topics. Not a board paper." }),
        el("p", { class: "k-ex-small k-ex-muted", text: paper.questions.filter(function (q) { return q.src; }).length + " of " + paper.questions.length + " items are modelled on a past paper, named in the mark scheme." })] : [
        el("p", { class: "k-ex-small", text: mixed ? "One question of each of " + u.plural(paper.questions.length, "type") + ": the ones costing you marks, then ones you have not tried. Written by KurenaiOS. Not a board paper." : leafRun ? "The original practice questions of " + paper.title.replace(/^\S+ \S+ /, "") + " " + paper.for + ", easiest first, written by KurenaiOS. Not a board paper." :
          "Original questions written by KurenaiOS for this paper's question shapes, weighted to its high-yield topics and to the shapes due by their pattern. Not a board paper, and not a prediction of one." }),
        el("p", { class: "k-ex-small k-ex-muted", text: "The mark scheme names each question's shape." })]), "", "exams.paper-src"),
      u.card([u.chead("Another paper", leafRun ? "the whole scope" : paper.kind === "authored" ? "the other papers" : "the same scope, a different draw")].concat(near.map(function (n) {
        var au = authored[n - 1];
        var label = au ? au.title + (au.org ? " · " + au.org : "") : (paper.kind === "practice" || paper.kind === "authored" ? "Practice paper " : "Predicted paper ") + n;
        return el("button", { type: "button", class: "k-ex-ptr k-link", "data-ui": "exams.paper-seed", onclick: function () { KOS.show("exams", { id: a.id, tab: "paper", sub: String(n) }); } }, [label, el("span", { class: "k-ex-grow" }), "›"]);
      }), [el("span", { class: "k-ex-grow" }), u.btn("Exams settings", "quiet sm", function () { G().settings(); })]), "k-ex-fill", "exams.paper-more")]);
    /* the paper is long: the side rides along with it (no dead column) */
    side.setAttribute("data-sticky", "");
    wrap.appendChild(el("div", { class: "k-ex-grid2" }, [el("div", { class: "k-ex-col" }, [bar, pages]), side]));
  }
  /* the pages: the cover, the questions (answer lines sized to the marks)
     and, when asked, the mark scheme — one component, screen and print */
  /* a part's question: its paragraphs, then a data table or a table to
     complete (authored papers, the rework §7.1) */
  function tableEl(t, blanks, plain) {
    /* plain: every column in one type, not the mark scheme's columns */
    return el("div", { class: "k-scroll-x", tabindex: "0", role: "group", "aria-label": "Table" }, [el("table", { class: "k-ex-ms-table k-ex-ptable", "data-plain": plain ? "" : null }, [
      el("thead", {}, [el("tr", {}, t.head.map(function (h) { return el("th", { scope: "col", text: h }); }))]),
      el("tbody", {}, t.rows.map(function (r) { return el("tr", {}, r.map(function (c) { return el("td", { text: c === "" && blanks ? " " : c, "data-blank": c === "" && blanks ? "" : null, "data-word": plain && /^\S{1,12}$/.test(c) ? "" : null }); })); }))])]);
  }
  function partBody(p, plain) {
    var paras = String(p.q || "").split(/\n\n+/);
    var out = [];
    if (p.code) out.push(el("pre", { class: "k-ex-pre k-mono", text: codeText(p.code) }));
    /* a data table sits where the question says "the records above" */
    if (p.table && paras.length > 1) { out.push(html("p", "", inline(paras[0]))); out.push(tableEl(p.table, false, plain)); paras = paras.slice(1); }
    /* a paragraph that is a pipe table or a fenced listing is drawn as one */
    paras.forEach(function (t) { out.push(/^\s*\|.*\n\s*\|[\s:|-]+(\n|$)|^\s*```/.test(t) ? html("div", "k-prose", rich(t)) : html("p", "", inline(t).replace(/\n/g, "<br>"))); });
    if (p.table && !out.some(function (n) { return n.classList && n.classList.contains("k-scroll-x"); })) out.push(tableEl(p.table, false, plain));
    if (p.fill) out.push(tableEl(p.fill, true, plain));
    var pf = figEl(p.fig);
    if (pf) out.push(pf);
    return el("div", { class: "k-ex-pbody" }, out);
  }
  /* a question whole, for a page that reads it back (marking, and Review's
     feedback): the paper's case, its context, table and figure, then the
     parts asked for, each with its own table, listing and figure */
  function partRow(paper, q, p) { return el("div", { class: "k-ex-mpart" }, [el("b", { class: "k-mono", text: pname(q, p) }), partBody(p, ocr(paper)), el("span", { class: "k-mono k-ex-muted", text: marksTag(paper, p.marks) })]); }
  function questionEls(paper, q, parts) {
    var out = [];
    if (paper.context) out.push(el("details", { class: "k-ex-tq-case" }, [el("summary", { text: "The context" + (paper.org ? " · " + paper.org : "") }), el("p", { text: paper.context }), paper.contextTable ? tableEl(paper.contextTable) : null].filter(Boolean)));
    if (q.ctx) out.push(html("div", "k-ex-mstem k-prose", rich(q.ctx)));
    if (q.table) out.push(tableEl(q.table));
    if (q.fig) out.push(figEl(q.fig));
    return out.concat(parts.map(function (p) { return partRow(paper, q, p); })).filter(Boolean);
  }
  /* OCR's print: marks in square brackets and no total line. An authored
     paper says its format; one drawn from the bank goes by its board. */
  function ocr(paper) { return paper.format === "ocr-case" || (!paper.format && paper.board === "OCR"); }
  function marksTag(paper, m) {
    if (ocr(paper)) return "[" + m + "]";
    if (paper.format === "aqa") return "[" + m + (m === 1 ? " mark]" : " marks]");
    return "(" + m + ")";
  }
  /* THE PAGES (the audit of 18 November 2026, U1): a paper is laid out
     on fixed A4 sheets, the same on screen and on paper. A sheet is
     595 × 842 px (A4 at 72 per inch, --ex-paper-w/-h); print scales each
     to exactly 210 × 297 mm, so a page breaks where the screen shows it.
     The cover is its own sheet; then the questions FLOW, a part at a time,
     onto the next sheet when they no longer fit, and a part's answer lines
     carry over to the next sheet when only the lines do not fit, as a
     board's paper does. The mark scheme flows its rows the same way, the
     table's head repeated on each sheet. Every sheet has its footer: the
     paper, "written by KurenaiOS, not a board paper", and its number.
     Measured in a hidden sheet in the page itself (fonts, KaTeX and large
     print as printed); with no layout (a test) heights are estimated. */
  var LINE_H = 22;
  function sheetEl(cls) {
    var body = el("div", { class: "k-ex-sheet-body" });
    var foot = el("div", { class: "k-ex-ppage-f" }, [el("span"), el("span")]);
    var s = el("section", { class: "k-ex-ppage k-ex-sheet" + (cls ? " " + cls : ""), "data-ui": "exams.ppage" }, [body, foot]);
    return { el: s, body: body, sink: body, foot: foot, used: 0 };
  }
  /* lay units onto sheets. A unit: { build(lines, cont, final) → node,
     lines (answer lines it may split), est (px without lines), keep (it
     goes with the unit after it: a question's context never ends a sheet) }.
     `fresh` makes a sheet (and says where its units go). */
  function paginate(units, fresh, o) {
    o = o || {};
    var host = el("div", { class: "k-ex-measure", "aria-hidden": "true", "data-size": o.large ? "large" : null });
    document.body.appendChild(host);
    var probe = sheetEl(); host.appendChild(probe.el);
    var layout = probe.body.getBoundingClientRect().height > 0;
    var AVAIL = layout ? probe.body.clientHeight : 842 - 88 - 30;
    host.removeChild(probe.el);
    var sheets = [], cur = null;
    function next() { cur = fresh(sheets.length); host.appendChild(cur.el); sheets.push(cur); }
    function over(node, est) {
      if (layout) return cur.body.scrollHeight > cur.body.clientHeight + 1;
      return cur.used + est > AVAIL;
    }
    function tryPut(u, lines, cont, final) {
      var node = u.build(lines, cont, final), est = (cont ? 8 : u.est || 40) + lines * LINE_H;
      cur.sink.appendChild(node);
      typeset(node);
      if (!over(node, est)) { cur.used += est; return true; }
      cur.sink.removeChild(node);
      return false;
    }
    function empty() { return !cur.sink.children.length; }
    next();
    units.forEach(function (u, i) {
      var before = i ? units[i - 1] : null;
      var left = u.lines || 0, cont = false;
      for (var guard = 0; guard < 40; guard++) {
        if (tryPut(u, left, cont, true)) return;
        /* only some of the lines fit here: as many as do, the rest overleaf */
        var placed = false;
        for (var k = left - 1; k >= 2 && !placed; k--) {
          if (tryPut(u, k, cont, false)) { left -= k; cont = true; placed = true; }
        }
        if (placed) { next(); continue; }
        if (!empty()) {
          var lead = before && before.keep && !cont ? cur.sink.lastChild : null;
          if (lead && lead === cur.sink.firstChild) {
            /* the context has the sheet already: its part's words join it */
            if (left && tryPut(u, 0, false, false)) { cont = true; next(); continue; }
            lead = null;
          }
          if (lead) cur.used -= before.est || 40;
          next();
          if (lead) { cur.sink.appendChild(lead); cur.used += before.est || 40; }
          continue;
        }
        /* alone on an empty sheet and still too tall: the words alone, then
           the lines overleaf; failing that it is placed as it is */
        if (!cont && left && tryPut(u, 0, false, false)) { cont = true; next(); continue; }
        var node = u.build(left, cont, true); cur.sink.appendChild(node); typeset(node); cur.used = AVAIL;
        return;
      }
    });
    sheets.forEach(function (sh) { host.removeChild(sh.el); });
    host.remove();
    return sheets;
  }
  function fmtPartLabel(parts, j) {
    var l = String((parts[j] && parts[j].label) || "");
    var m = /^(\([a-z]+\))(\([ivx]+\))$/i.exec(l);
    if (!m) return l;
    var prev = j > 0 ? String((parts[j - 1] && parts[j - 1].label) || "") : "";
    return prev.slice(0, m[1].length) === m[1] ? m[2] : m[1] + " " + m[2];
  }
  /* a scheme's lines in rows no taller than about half a sheet: one row is
     never split, so a long one would run off the bottom of its page */
  function msChunks(ms) {
    var out = [[]], h = 0;
    ms.forEach(function (t) {
      var n = Math.ceil(String(t).length / 48) + (String(t).match(/\$\$|\\frac|\n/g) || []).length;
      if (h && h + n > 24) { out.push([]); h = 0; }
      out[out.length - 1].push(t); h += n;
    });
    return out;
  }
  function pageEls(a, paper, withMs, o) {
    o = o || {};
    var bp = paper.blueprint, pr = a.preset ? E().preset(a.preset) : null;
    var footText = "KurenaiOS · " + paper.title + " · written by KurenaiOS, not a board paper";
    /* the cover: its own sheet */
    var cover = sheetEl("k-ex-cover");
    [el("div", { class: "k-ex-cover-top" }, [el("b", { text: "WRITTEN BY KURENAIOS · NOT A BOARD PAPER" }), el("span", { text: (pr ? pr.board + " " + pr.qual + (pr.paper ? " " + pr.paper : "") + " style" : "Practice paper") })]),
      el("div", { class: "k-ex-cover-boxes" }, ["Candidate surname", "Other names", "Candidate number"].map(function (t) { return el("div", {}, [el("span", { text: t }), el("i")]); })),
      el("div", { class: "k-ex-cover-title" }, [el("div", { text: [pr ? pr.qual + (pr.paper ? " · " + pr.paper : "") : null, U().SUBJ[a.subject] || null].filter(Boolean).join(" · ") }),
        el("h1", { text: paper.title + ": " + a.title }),
        el("div", { class: "k-ex-cover-meta" }, [el("span", { text: "Time: " + hm(paper.mins) + (bp.extra ? " (" + hm(paper.allowed) + " with extra time)" : "") }), el("span", { text: "Total marks: " + paper.marks })]),
        a.calculator ? el("div", { text: a.calculator === "allowed" ? "You may use a calculator." : "You may not use a calculator." }) : null].filter(Boolean)),
      ocr(paper) ? el("div", { class: "k-ex-cover-sec" }, [el("b", { text: "Instructions" }), el("div", { text: "• Use black ink." }),
        el("div", { text: "• Write your answer to each question in the space provided." }), el("div", { text: "• Answer all the questions." })]) :
      el("div", { class: "k-ex-cover-sec" }, [el("b", { text: "Instructions" }), el("div", { text: "• Use black ink or ball-point pen." }), el("div", { text: "• Answer all questions in the spaces provided." }),
        el("div", { text: "• Show your working: answers without working may not gain full credit." }),
        bp.board === "Edexcel" ? el("div", { text: "• Give inexact answers to three significant figures unless the question says otherwise." }) : null].filter(Boolean)),
      ocr(paper) ? el("div", { class: "k-ex-cover-sec" }, [el("b", { text: "Information" }), el("div", { text: "• The total mark for this paper is " + paper.marks + "." }),
        el("div", { text: "• The marks for each question are shown in brackets [ ]." }), el("div", { text: paper.format ? "• Every question is about " + (paper.org || "one organisation") + "." : "• There are " + paper.questions.length + " questions." + (paper.kind === "mix" ? " They come in no set order." : " They get longer through the paper.") })]) :
      el("div", { class: "k-ex-cover-sec" }, [el("b", { text: "Information" }), el("div", { text: "• There are " + paper.questions.length + " questions. The total mark is " + paper.marks + "." }),
        el("div", { text: "• The marks for each question are shown in brackets." }), el("div", { text: paper.questions.some(function (q) { return q.section; }) ? "• Questions get longer through each section." : paper.kind === "mix" ? "• The questions come in no set order." : "• Questions get longer through the paper." })]),
      el("div", { class: "k-ex-cover-sec" }, [el("b", { text: "Advice" }), el("div", { text: "• Read each question carefully. Keep an eye on the time: about " + (Math.round(bp.perMark * 10) / 10) + " minutes a mark." })]),
      el("div", { class: "k-ex-cover-grid" }, (ocr(paper) ? paper.questions : paper.questions.slice(0, 48)).map(function (q) { return el("span", { text: "Q" + q.n }); }))
    ].forEach(function (n) { cover.body.appendChild(n); });
    /* the questions, a part at a time */
    var units = [];
    if (paper.context) units.push({ est: 90, build: function () { return el("p", { class: "k-ex-pcontext", "data-ui": "exams.pcontext", text: paper.context }); } });
    paper.questions.forEach(function (q) {
      var lead = true;
      if (q.section) units.push({ keep: true, est: 40, build: function () { return el("p", { class: "k-ex-psection", "data-ui": "exams.psection" }, [el("b", { text: q.section })]); } });
      if (q.ctx || q.fig) { units.push({ keep: ocr(paper), est: 50 + (q.fig ? 300 : 0), build: function () { return el("div", { class: "k-ex-su" }, [el("b", { class: "k-ex-pq-n", text: String(q.n) }),
        el("div", {}, [q.ctx ? html("div", "k-ex-pq-ctx k-prose", rich(q.ctx)) : null, figEl(q.fig)].filter(Boolean))]); } }); lead = false; }
      q.parts.forEach(function (p, j) {
        var num = lead && j === 0 ? String(q.n) : "", last = j === q.parts.length - 1, lbl = fmtPartLabel(q.parts, j);
        var total = last && !(ocr(paper) || paper.format === "aqa") ? function () { return el("div", { class: "k-ex-pq-total", text: "(Total for Question " + q.n + " is " + q.marks + (q.marks === 1 ? " mark)" : " marks)") }); } : null;
        var textLen = String(p.q || "").length + (p.table ? 260 : 0) + (p.fill ? 200 : 0) + (p.code ? codeText(p.code).split("\n").length * 22 : 0) + (p.fig ? 1200 : 0);
        units.push({ lines: Math.min(18, p.marks * 2 + 2), est: 30 + Math.ceil(textLen / 80) * 21, build: function (n, cont, final) {
          var kids = cont ? [el("span"), el("div", { class: "k-ex-small k-ex-pq-cont", text: "Question " + pname(q, p) + " continued" }), el("b")]
            : [el("span", { text: lbl }), partBody(p, ocr(paper)), el("b", { text: marksTag(paper, p.marks) })];
          /* a rule a line, never a gradient: macOS draws a PDF's gradient too
             coarsely to show 1 px rules, and most of the lines went missing */
          if (n) kids.push(el("div", { class: "k-ex-lines", style: "--n: " + n }, Array.from({ length: n }, function () { return el("i"); })));
          if (final && total) kids.push(total());
          return el("div", { class: "k-ex-su" }, [el("b", { class: "k-ex-pq-n", text: cont ? "" : num }), el("div", { class: "k-ex-pq-part" }, kids)]);
        } });
      });
    });
    var sheets = [cover].concat(paginate(units, function () { return sheetEl("k-ex-pq"); }, o));
    /* the mark scheme: rows flow, the head repeated */
    if (withMs) {
      var B = window.KOS_EXAMS && KOS_EXAMS.playbook && KOS_EXAMS.playbook[bp.board];
      var rows = [];
      paper.questions.forEach(function (q) {
        q.parts.forEach(function (p, j) {
          var bits = msChunks(p.ms || []);
          rows.push({ est: 40 + bits[0].length * 20 + (p.levels ? p.levels.length * 40 : 0) + (p.indicative ? p.indicative.length * 20 : 0), build: function () {
            var msTd = html("td", "", bits[0].map(function (x) { return inline(KOS.content.aqaWords(x)); }).join("<br>"));
            return el("tr", {}, [el("td", { text: qLab(q, p, j) }), msTd,
              el("td", { text: p.chips.map(function (c) { return c.label === "✓" || /^\d+$/.test(c.label) ? "" : c.label; }).filter(Boolean).join(" ") || String(p.marks) }),
              el("td", {}, [p.guide ? el("div", { text: p.guide }) : null,
                p.levels ? el("div", { class: "k-ex-levels" }, p.levels.map(function (lv) { return el("div", { text: lv }); })) : null,
                p.indicative ? el("div", { class: "k-ex-indic" }, [el("b", { text: "Indicative content" })].concat(p.indicative.map(function (t) { return el("div", { text: "• " + t }); }))) : null,
                j === q.parts.length - 1 && q.src ? el("div", { text: "Modelled on " + q.src }) : null].filter(Boolean))]);
          } });
          bits.slice(1).forEach(function (more) {
            rows.push({ est: 20 + more.length * 20, build: function () {
              return el("tr", { "data-ui": "exams.ms-more" }, [el("td", { text: qLab(q, p, j) + " (continued)" }), html("td", "", more.map(function (x) { return inline(KOS.content.aqaWords(x)); }).join("<br>")), el("td"), el("td")]);
            } });
          });
          /* what a drawn answer looks like gets the page's width, in a row
             of its own under the scheme (a table cell would shrink it) */
          if (p.msFig && KOS.figures && KOS.figures.list(p.msFig).length) rows.push({ est: 320, build: function () {
            return el("tr", { class: "k-ex-ms-figrow", "data-ui": "exams.ms-figrow" }, [el("td", { colspan: "4" }, [figEl(p.msFig, "exams.ms-fig", "What it should look like · " + qLab(q, p, j, true))])]);
          } });
        });
      });
      sheets = sheets.concat(paginate(rows, function (n) {
        var sh = sheetEl("k-ex-ms-page");
        sh.el.setAttribute("data-ui", "exams.ppage exams.ms-page");
        sh.body.appendChild(el("div", { class: "k-ex-cover-top" }, [el("b", { text: "Mark scheme · " + paper.title + (n ? " (continued)" : "") }), el("span", { text: "written by KurenaiOS" })]));
        if (!n && B && B.notation) sh.body.appendChild(el("div", { class: "k-ex-ms-key" }, B.notation.map(function (x) { return el("span", {}, [el("b", { text: x[0] }), " " + x[1]]); })));
        var tb = el("tbody");
        sh.body.appendChild(el("table", { class: "k-ex-ms-table" }, [el("thead", {}, [el("tr", {}, ["Q", "Scheme", "Marks", "Notes"].map(function (t) { return el("th", { scope: "col", text: t }); }))]), tb]));
        sh.sink = tb;
        sh.used = n ? 70 : 140;
        return sh;
      }, o));
    }
    sheets.forEach(function (sh, i) {
      sh.foot.firstChild.textContent = footText;
      sh.foot.lastChild.textContent = sh.el.classList.contains("k-ex-ms-page") ? "MS " + (i + 1) : String(i + 1) + (i < sheets.length - 1 && !sheets[i + 1].el.classList.contains("k-ex-ms-page") ? " · Turn over" : "");
    });
    return sheets.map(function (sh) { return sh.el; });
  }
  /* print: the paper alone, the paper and its scheme, or the scheme alone
     ("paper" | "both" | "scheme"); always on A4 sheets, nothing of the app */
  function printPaper(a, paper, what) {
    what = what === true ? "both" : what || "paper";
    var large = !!E().prefs().largePrint;
    var root = G().printRoot(large);
    pageEls(a, paper, what !== "paper", { large: large }).forEach(function (p) {
      var ms = p.classList.contains("k-ex-ms-page");
      if (what === "both" || (what === "scheme") === ms) root.appendChild(p);
    });
    G().printNow(root, { sheets: true });
  }

  /* ================= timed mode (29t) ================= */
  /* a paper is already being sat: say so, and let the user choose. Nothing is
     dropped without its own question. Papers waiting to be marked keep their
     own place and are not in the way. */
  function start(a, paper) {
    var open = sittings().filter(function (x) { return x.state !== "marking"; })[0];
    if (!open) { begin(a, paper); return; }
    var u = U(), other = E().get(open.aid);
    var ov = G().dialog("Another paper is open", "紙", [
      el("b", { text: open.title + (other && other.id !== a.id ? " · " + other.title : "") }),
      u.muted(open.text + ". Choose what to do with it before you start " + paperName(paper) + ".")], [
      u.btn("Discard it", "danger", function () {
        KOS.ui.confirm({ title: "Discard " + open.title + "?", body: "Your typed and handwritten answers, flags and timing on this paper are deleted. This cannot be undone.", confirm: "Discard it", danger: true }, function () {
          ov.close();
          discard(open.sess);
          start(a, paper);
        });
      }, { "data-ui": "exams.open-discard" }),
      el("span", { class: "k-ex-grow" }),
      u.btn("Finish and mark it", "", function () {
        ov.close();
        var s = open.sess, op = paperOfSit(other, s), cur = op.questions[Math.max(0, Math.min(op.questions.length - 1, (s.cur || 1) - 1))];
        finishSit(s, cur && cur.n, Date.now(), Math.max(1, Math.round(used(s) / 60000)));
        open.open();
      }, { "data-ui": "exams.open-finish" }),
      u.btn("Continue it", "primary", function () { ov.close(); open.open(); }, { "data-ui": "exams.open-continue" })], "exams.open-dialog");
    ov.querySelector(".k-dialog").classList.add("k-ex-choice");
    var go = ov.querySelector("[data-ui~='exams.open-continue']");
    if (go) go.focus();
  }
  /* all of a sitting goes: its place, its recording and the pages written for it */
  function discard(s) {
    clearSess(s);
    if (!s.rec) return;
    if (KOS.attempts) KOS.attempts.remove(s.rec);
    var I = KOS.ink, pre = "attempt:" + s.rec + ":";
    if (I && I.allDocs) I.allDocs().filter(function (d) { return String(d.item || "").indexOf(pre) === 0; }).forEach(function (d) { I.deleteDoc(d.key); });
  }
  function begin(a, paper) {
    var now = Date.now(), bp = paper.blueprint || {};
    /* the attempt is recorded part by part (KOS.attempts, rework plan §8.1):
       here a part is a question, the timed page's own step */
    var rec = KOS.attempts ? KOS.attempts.begin({ kind: "paper", aid: a.id, title: paper.title, board: bp.board || a.board, paper: a.preset,
      seed: paper.seed, started: now, allowedMs: Math.round(paper.allowed * 60000), budget: bp.perMark,
      parts: paper.questions.map(function (q) { return { id: String(q.n), label: "Q" + q.n, marks: q.marks, topic: (q.refs && q.refs[0]) || q.ref || "", command: "" }; }) }) : null;
    if (rec) KOS.attempts.open(rec, String(paper.questions[0].n), now);
    seenThisLoad[now] = true;
    saveSess({ aid: a.id, seed: paper.seed, title: paperName(paper), total: Math.round(paper.allowed * 60000), nParts: flatParts(paper).length, started: now, paused: null, pausedMs: 0, breaks: 0, cur: 1, flags: {}, spent: {}, enteredAt: now, rec: rec });
    U().announce("Timed. " + hm(paper.allowed) + ". Question 1 of " + paper.questions.length + ".");
    KOS.rerender();
  }
  /* ================= sitting it, full screen (47b, 47c) =================
     A fixed stage over the app, as the Exam Room is: a bar with the
     paper's title, the clock (extra time applied), Pause and Finish; the
     context, collapsible to one line; the question with a pad under every
     part; a 44 px navigator of questions with ⚑ Come back along the foot
     (a side column on a wide screen). Pause hides the paper; with Rest
     breaks off the clock runs on and stays in view (EX-32); a reload comes
     back running and says so once (EX-42). Finish opens the marking. */
  function timed(main, a, paper, s) {
    var u = U(), bp = paper.blueprint, total = paper.allowed * 60000;
    if (!s.paused && !seenThisLoad[s.started]) {
      seenThisLoad[s.started] = true;
      if (!timeUp(s, total)) setTimeout(function () { KOS.ui.toast("Still timed: the clock kept running while the page was away."); }, 0);
    }
    /* s.cur is a place in the paper, which is not always the question's
       number: a mixed set keeps its numbers when a type is taken out */
    var qs = paper.questions, at = Math.max(1, Math.min(qs.length, s.cur || 1)), q = qs[at - 1];
    var A = KOS.attempts, rec = s.rec || null;
    if (A && rec && !A.isLive(rec)) A.resume(rec);
    var rest = !!E().prefs().restBreaks, extra = bp.extra || 0;
    var clockEl = el("div", { class: "k-mono k-ex-tclock", "data-ui": "exams.tclock" });
    var leftEl = u.muted("");
    function finish(mins, at) {
      finishSit(s, q.n, at || Date.now(), mins);
      u.announce("Finished. Mark it beside your answers, part by part.");
      KOS.rerender();
    }
    function tick() {
      if (!clockEl.isConnected) { clearInterval(iv); return; }
      var left = total - used(s);
      clockEl.textContent = s.paused && rest ? "Paused" : clock(left).replace(/^0:/, "") + (s.paused ? " · paused" : "");
      leftEl.textContent = "left" + (extra ? " · +" + extra + " % extra time" : " of " + clock(total).replace(/:00$/, ""));
      if (timeUp(s, total)) {
        clearInterval(iv);
        /* never inside the draw itself: a render writes nothing */
        setTimeout(function () {
          if (s.marking) return;
          u.announce("Time is up.");
          finish(Math.round(paper.allowed), Math.min(Date.now(), s.started + total + (rest ? s.pausedMs || 0 : 0)));
        }, 0);
      }
    }
    var iv = setInterval(tick, 1000);
    if (KOS.view && KOS.view.onDispose) KOS.view.onDispose(function () { clearInterval(iv); });
    function go(n) {
      var now = Date.now();
      if (!s.paused) s.spent[q.n] = (s.spent[q.n] || 0) + (now - (s.enteredAt || now));
      s.cur = n; s.enteredAt = now;
      var nq = qs[n - 1];
      if (A && rec) A.open(rec, String(nq.n), now);
      saveSess(s);
      u.announce("Question " + (nq.n === n ? n : nq.n + ", " + n) + " of " + paper.questions.length + ", " + u.plural(nq.marks, "mark") + ", budget " + Math.round(bp.perMark * nq.marks) + " minutes.");
      toTop();
      KOS.rerender();
    }
    function flag() { if (s.flags[q.n]) delete s.flags[q.n]; else s.flags[q.n] = 1; if (A && rec) A.flag(rec, String(q.n), !!s.flags[q.n]); saveSess(s); KOS.rerender(); }
    /* the navigator says what is on the page, not where you have been: an
       answer, opened but blank, or not opened; a flag shows on any of them */
    var inked = inkedParts(s);
    function stateOf(x) {
      return blankParts(s, x, inked).length < x.parts.length ? "done" : x.n === q.n || s.spent[x.n] ? "blank" : null;
    }
    function paintNav(b, x) {
      var st = stateOf(x), left = blankParts(s, x, inked).length;
      if (st) b.setAttribute("data-state", st); else b.removeAttribute("data-state");
      b.toggleAttribute("data-flag", !!s.flags[x.n]);
      b.setAttribute("aria-label", "Question " + x.n + ", " + (st === "done" ? (left ? "answered, " + u.plural(left, "part") + " blank" : "answered") : st === "blank" ? "opened, blank" : "not opened") + (s.flags[x.n] ? ", flagged" : ""));
    }
    var nav = el("div", { class: "k-ex-tnav", role: "group", "aria-label": "Questions", "data-ui": "exams.tnav" }, paper.questions.map(function (x, i) {
      var lab = paper.format === "aqa" ? ("0" + x.n).slice(-2) : String(x.n);
      var b = el("button", { type: "button", class: "k-ex-tnav-b", "aria-current": x.n === q.n ? "true" : null, text: lab, onclick: function () { if (x.n !== q.n) go(i + 1); } });
      paintNav(b, x);
      return b;
    }));
    var navKey = el("div", { class: "k-ex-tkey", "data-ui": "exams.tkey", "aria-hidden": "true" }, [["done", "Answered"], ["blank", "Opened, blank"], ["flag", "Flagged"]].map(function (k) {
      return el("span", {}, [el("i", { "data-state": k[0] === "flag" ? null : k[0], "data-flag": k[0] === "flag" ? "" : null }), k[1]]);
    }));
    function answersChanged() { inked = inkedParts(s); paintNav(nav.children[at - 1], q); }
    var pauseB = u.btn(s.paused ? "▶ Resume" : "Ⅱ Pause", "sm", function () {
      var now = Date.now();
      if (s.paused) { s.pausedMs = (s.pausedMs || 0) + (now - s.paused); s.paused = null; s.enteredAt = now; if (A && rec) A.resumeClock(rec, now); u.announce("Resumed."); }
      else { s.spent[q.n] = (s.spent[q.n] || 0) + (now - (s.enteredAt || now)); s.paused = now; s.breaks = (s.breaks || 0) + 1; if (A && rec) A.pause(rec, now); u.announce(E().prefs().restBreaks ? "Paused. The paper is hidden and the clock stops for your rest break." : "Paused. The paper is hidden; the pause is logged and the paper's clock keeps running."); }
      saveSess(s); KOS.rerender();
    }, { "data-ui": "exams.tpause" });
    var endB = u.btn("Finish", "quiet sm", function () {
      function done() { finish(Math.max(1, Math.round(used(s) / 60000))); }
      inked = inkedParts(s);
      var none = [], some = [], flagged = [];
      qs.forEach(function (x, i) {
        var b = blankParts(s, x, inked);
        if (b.length === x.parts.length) none.push([String(x.n), i + 1]);
        else b.forEach(function (p) { some.push([pname(x, p), i + 1]); });
        if (s.flags[x.n]) flagged.push([String(x.n), i + 1]);
      });
      if (!none.length && !some.length && !flagged.length) {
        KOS.ui.confirm({ title: "Finish the paper?", body: "The clock stops and you mark it beside your answers.", confirm: "Finish" }, done);
        return;
      }
      /* what is left, each a link to its question */
      function row(label, list) {
        return list.length ? el("div", { class: "k-ex-endrow" }, [el("b", { text: label }), el("span", { class: "k-ex-chips" }, list.map(function (x) {
          return el("button", { type: "button", class: "k-ex-mchip", "data-ui": "exams.tend-jump", "aria-label": "Go to question " + x[0], text: x[0], onclick: function () { ov.close(); if (x[1] !== at) go(x[1]); } });
        }))]) : null;
      }
      var onPaper = (KOS.store.state.ui.answerMode || "type") === "paper";
      var left = none.length + some.length;
      var ov = G().dialog("Finish the paper?", "終", [
        u.muted("The clock stops and you mark it beside your answers." + (onPaper && left ? " Answers on paper are not seen by the app." : "")),
        row(onPaper ? "Nothing in the app" : "Not answered", none), row("Parts left blank", some), row("Flagged", flagged)].filter(Boolean),
      [el("span", { class: "k-ex-grow" }), u.btn("Finish anyway", "", function () { ov.close(); done(); }, { "data-ui": "ui.confirm-yes exams.tend-yes" }),
        u.btn("Keep going", "primary", function () { ov.close(); }, { "data-ui": "ui.confirm-no exams.tend-no" })], "exams.tend-dialog");
      var keep = ov.querySelector("[data-ui~='exams.tend-no']");
      if (keep) keep.focus();
    }, { "data-ui": "exams.tend" });
    var bar = el("div", { class: "k-ex-sitbar", "data-ui": "exams.tbar" }, [
      el("div", { class: "k-ex-sittitle" }, [el("b", { text: paper.title + (paper.org ? " · " + paper.org : "") }), u.muted("Written by KurenaiOS, not a board paper", "k-ex-small")]),
      el("span", { class: "k-ex-grow" }),
      el("div", { class: "k-ex-tclockbox" }, [clockEl, leftEl]), pauseB, endB]);
    var body = el("div", { class: "k-ex-sitbody" });
    if (s.paused) {
      body.appendChild(el("div", { class: "k-ex-sitpaused", "data-ui": "exams.tpaused" }, [el("span", { class: "k-kanji", lang: "ja", "aria-hidden": "true", text: "休" }),
        el("b", { text: "Paused" }), u.muted(rest ? "The paper is hidden and the clock is stopped." : "The paper is hidden. The pause is logged; the paper's clock keeps running."),
        u.btn("▶ Resume", "primary", function () { pauseB.click(); })]));
    } else {
      var col = el("div", { class: "k-ex-sitcol", "data-ui": "exams.tq" });
      if (paper.context) {
        var det = el("details", { class: "k-ex-tq-case", "data-ui": "exams.tcontext" }, [el("summary", {}, [el("span", { class: "k-xs-celllabel", text: "The context " }), el("span", { text: paper.org || "The scenario" })]), el("p", { text: paper.context })]);
        if (paper.contextTable) det.appendChild(tableEl(paper.contextTable));
        col.appendChild(det);
      }
      var budget = bp.perMark * q.marks, spent = (s.spent[q.n] || 0) + (Date.now() - (s.enteredAt || Date.now()));
      col.appendChild(el("div", { class: "k-ex-inline k-ex-sitq" }, [el("b", { class: "k-mono k-ex-tq-n", text: paper.format === "aqa" ? ("0" + q.n).slice(-2) : String(q.n) }),
        u.muted(q.title + " · " + u.plural(q.marks, "mark") + " · budget " + Math.round(budget) + " min" + (spent > 60000 ? " · " + Math.floor(spent / 60000) + " min so far" : "")), el("span", { class: "k-ex-grow" }),
        u.btn(s.flags[q.n] ? "⚑ Flagged" : "⚑ Flag", "quiet sm", flag, { "aria-pressed": s.flags[q.n] ? "true" : "false", "data-ui": "exams.tflag" })]));
      if (q.ctx) col.appendChild(html("div", "k-ex-tq-ctx k-prose", rich(q.ctx)));
      if (q.table) col.appendChild(tableEl(q.table));
      if (q.fig) col.appendChild(figEl(q.fig));
      col.appendChild(el("div", { class: "k-ex-tq-parts" }, q.parts.map(function (p, j) {
        return el("div", { class: "k-ex-tq-part", "data-ui": "exams.tpart" }, [partLabel(paper, q, p, j), partBody(p, ocr(paper)), el("span", { class: "k-mono k-ex-muted k-ex-tq-mk", text: marksTag(paper, p.marks) }),
          answerPad(a, paper, q, p, j, s, answersChanged)]);
      })));
      col.appendChild(el("div", { class: "k-ex-inline" }, [at > 1 ? u.btn("‹ Question " + qs[at - 2].n, "sm", function () { go(at - 1); }) : null, el("span", { class: "k-ex-grow" }),
        at < qs.length ? u.btn("Question " + qs[at].n + " ›", "primary sm", function () { go(at + 1); }, { "data-ui": "exams.tnext" }) : u.btn("Finish", "primary sm", function () { endB.click(); })].filter(Boolean)));
      body.appendChild(col);
    }
    var foot = el("div", { class: "k-ex-sitfoot" }, [u.muted("Question " + at + " of " + paper.questions.length, "k-ex-tcount"), KOS.ui.scroller ? KOS.ui.scroller(nav, { keepRole: true }) : nav, navKey, el("span", { class: "k-ex-grow" }),
      u.btn("⚑ Come back", "sm", flag, { "aria-pressed": s.flags[q.n] ? "true" : "false", "data-ui": "exams.tcomeback" })]);
    var stage = el("div", { class: "k-ex-page k-ex-sit", "data-ui": "exams.timed", role: "region", "aria-label": paper.title + ", timed", style: "--s: " + u.hueOf(a) }, [bar, body, foot]);
    main.appendChild(stage);
    /* the navigator opens where you are, when it is one scrolling row */
    var cb = nav.children[at - 1];
    if (cb && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = cb.offsetLeft - nav.offsetLeft - (nav.clientWidth - cb.offsetWidth) / 2;
    tick();
    typeset(stage);
  }

  /* ================= marking beside the answer (47d) =================
     One part at a time: your answer on the left (what you typed, the pages
     you wrote, or "on paper"), the scheme on the right — each mark point a
     chip naming it, an A greyed with "needs M1" until its M is ticked, the
     part's total. A levels-of-response part is marked by choosing a level
     against its descriptor, then a mark inside it, with the indicative
     content as a list to tick (evidence, not a sum). Finish logs ONE
     attempt (invariant 124) and opens its Review. The marks in progress
     are per device, in the session, so a reload keeps them. */
  /* what has an answer in the app: typed words, or a pad with ink on it */
  function inkedParts(s) {
    var out = {}, I = KOS.ink, pre = s.rec ? "attempt:" + s.rec + ":" : null;
    if (!pre || !I || !I.allDocs) return out;
    I.allDocs().forEach(function (d) {
      if (typeof d.item === "string" && d.item.indexOf(pre) === 0 && Object.keys(d.inked || {}).some(function (k) { return d.inked[k] > 0; })) out[d.item.slice(pre.length)] = 1;
    });
    return out;
  }
  function blankParts(s, q, inked) {
    return q.parts.filter(function (p, j) { var k = q.n + "|" + (p.label || j); return !String((s.typed || {})[k] || "").trim() && !inked[k]; });
  }
  function flatParts(paper) {
    var out = [];
    paper.questions.forEach(function (q) { q.parts.forEach(function (p, j) { out.push({ q: q, p: p, j: j, key: q.n + "|" + (p.label || j) }); }); });
    return out;
  }
  /* a part's name as marking says it: AQA's labels already carry the
     question (01.1), the others are the question's number and a letter */
  function pname(q, p) { return P().partName(q, p); }
  function levelsOf(p) {
    return (p.levels || []).map(function (t) {
      var m = /^(Level\s*\d+)\s*\((\d+)\s*[–-]\s*(\d+)\s*marks?\)\s*:?\s*(.*)$/i.exec(String(t));
      return m ? { name: m[1], lo: +m[2], hi: +m[3], text: m[4] } : null;
    }).filter(Boolean);
  }
  function markPage(main, a, paper, s) {
    var u = U(), M = s.marking, parts = flatParts(paper);
    M.ticks = M.ticks || {};
    var at = Math.max(0, Math.min(parts.length - 1, M.at || 0)), cur = parts[at], q = cur.q, p = cur.p, j = cur.j;
    function getT(qn, jj) { return (M.ticks[qn] && M.ticks[qn][jj]) || null; }
    function tk(qn, jj) { M.ticks[qn] = M.ticks[qn] || {}; return (M.ticks[qn][jj] = M.ticks[qn][jj] || {}); }
    function scoreAll() {
      var t = 0;
      parts.forEach(function (x) { var m = getT(x.q.n, x.j); if (P().partMarked(m)) t += P().partScore(x.p, m); });
      return t;
    }
    var markedCount = parts.filter(function (x) { return P().partMarked(getT(x.q.n, x.j)); }).length;
    function save() { saveSess(s); }
    function goPart(n) { M.at = n; save(); toTop(); KOS.rerender(); }
    var predIn = el("input", { type: "number", class: "k-input k-ex-tally-pred", min: "0", max: String(paper.marks), "aria-label": "What you predicted before marking", placeholder: "—", value: M.predicted != null ? String(M.predicted) : "",
      oninput: function () { M.predicted = predIn.value === "" ? null : +predIn.value; save(); } });
    /* part-marked: the main button keeps the marks and comes back later.
       Logging it as it stands is still there, and asks first (#71). */
    var allMarked = markedCount === parts.length;
    var later = u.btn(allMarked ? "Mark later" : "Save and mark the rest later", allMarked ? "quiet sm" : "primary sm", function () {
      u.announce("Saved. " + markedCount + " of " + parts.length + " parts marked.");
      KOS.show("exams", { id: a.id, tab: "papers" });
    }, { "data-ui": "exams.mark-later" });
    var logB = u.btn(allMarked ? "Finish and log" : "Log it as it is", allMarked ? "primary sm" : "quiet sm", function () { logIt(); }, { "data-ui": "exams.tally-log" });
    var bar = el("div", { class: "k-ex-sitbar", "data-ui": "exams.mbar" }, [
      el("div", { class: "k-ex-sittitle" }, [el("b", { text: "Marking · " + paper.title }), u.muted("Tick each mark you earned beside its line of the scheme", "k-ex-small")]),
      el("span", { class: "k-ex-grow" }),
      el("label", { class: "k-ex-inline k-ex-small" }, [el("span", { text: "You predicted" }), predIn]),
      el("div", { class: "k-ex-tclockbox" }, [el("b", { class: "k-mono k-ex-tclock", text: (markedCount ? scoreAll() : "—") + "/" + paper.marks }), u.muted("Part " + (at + 1) + " of " + parts.length + " · " + markedCount + " marked")]),
      el("div", { class: "k-ex-mbtns" }, allMarked ? [later, logB] : [logB, later])]);
    /* the answer */
    var typed = (s.typed || {})[cur.key];
    /* the question whole, as it was sat: the paper's case, the question's
       context, table and figure, then the part with its own (#72, #73) */
    var qbox = el("div", { class: "k-ex-mq", "data-ui": "exams.mark-question" });
    questionEls(paper, q, [p]).forEach(function (n) { qbox.appendChild(n); });
    /* the parts before it, which it may lean on: drawn when opened */
    if (j) {
      var before = el("details", { class: "k-ex-tq-case", "data-ui": "exams.mark-before", ontoggle: function () {
        if (!before.open || before.children.length > 1) return;
        q.parts.slice(0, j).forEach(function (pp) { before.appendChild(partRow(paper, q, pp)); });
        typeset(before);
      } }, [el("summary", { text: "The earlier parts of question " + q.n })]);
      qbox.appendChild(before);
    }
    var ans = el("div", { class: "k-ex-mans", "data-ui": "exams.mark-answer" }, [qbox, el("div", { class: "k-xs-celllabel", text: "Your answer" })]);
    var sheet = el("div", { class: "k-ex-msheet" });
    ans.appendChild(sheet);
    if (typed && String(typed).trim()) sheet.appendChild(el("pre", { class: "k-ex-mtyped", text: typed }));
    var I = KOS.ink, item = s.rec ? "attempt:" + s.rec + ":" + cur.key : null;
    var docs = I && I.allDocs && item ? I.allDocs().filter(function (d) { return d.item === item; }) : [];
    docs.forEach(function (d) {
      I.listPages(d.key, function (err, pages) {
        (pages || []).filter(function (pg) { return (pg.items || []).length; }).forEach(function (pg) {
          if (KOS.inkExport && KOS.inkExport.pageCanvas) KOS.inkExport.pageCanvas(pg, { px: 900 }, function (c) { if (c && sheet.isConnected) { c.className = "k-ex-mink"; sheet.appendChild(c); } });
        });
      });
    });
    if (!(typed && String(typed).trim()) && !docs.length) { sheet.setAttribute("data-empty", ""); sheet.appendChild(u.muted("Nothing written here in the app: mark it from your paper.")); }
    /* the scheme */
    var t = getT(q.n, j) || {}, hasMark = P().partMarked(t);
    var scheme = el("div", { class: "k-ex-mscheme", "data-ui": "exams.tally exams.tally-row" });
    var lv = levelsOf(p);
    function chosenMark() { return P().partScore(p, t); }
    if (lv.length) {
      var m0 = chosenMark(), curL = hasMark ? lv.filter(function (L) { return m0 >= L.lo && m0 <= L.hi; })[0] || null : null;
      scheme.appendChild(el("div", { class: "k-ex-inline" }, [el("b", { text: "Choose the level" }), el("span", { class: "k-ex-grow" }), el("b", { class: "k-mono", text: (hasMark ? m0 : "—") + " / " + p.marks })]));
      lv.forEach(function (L) {
        var on = curL === L;
        scheme.appendChild(el("button", { type: "button", class: "k-ex-mlevel", "aria-pressed": on ? "true" : "false", "data-ui": "exams.mark-level",
          onclick: function () { setMark(L.hi); } }, [el("b", { text: L.name + " · " + L.lo + "–" + L.hi }), el("span", { text: L.text })]));
        if (on) scheme.appendChild(el("div", { class: "k-ex-inline k-ex-mmarks" }, [u.muted("Then a mark inside it")].concat(range(L.lo, L.hi).map(function (m) {
          return el("button", { type: "button", class: "k-ex-mchip", "aria-pressed": m === m0 ? "true" : "false", "data-ui": "exams.mchip", "aria-label": "Mark " + m, text: String(m), onclick: function () { setMark(m); } });
        }))));
      });
      scheme.appendChild(el("button", { type: "button", class: "k-ex-mlevel", "aria-pressed": hasMark && m0 === 0 ? "true" : "false", onclick: function () { setMark(0); } }, [el("b", { text: "0 marks" }), el("span", { text: "Nothing worthy of credit." })]));
      if ((p.indicative || []).length) {
        M.ind = M.ind || {};
        scheme.appendChild(el("div", { class: "k-xs-celllabel", text: "Indicative content · the ticks are evidence, not a sum" }));
        p.indicative.forEach(function (line, k) {
          var id = "k-ex-ind-" + q.n + "-" + j + "-" + k, kk = cur.key + "#" + k;
          var box = el("input", { type: "checkbox", id: id, checked: M.ind[kk] ? "" : null, onchange: function () { M.ind[kk] = box.checked ? 1 : 0; save(); } });
          scheme.appendChild(el("label", { class: "k-xs-checkrow", for: id }, [box, html("span", "", inline(line))]));
        });
      }
    } else {
      var got = chosenMark();
      scheme.appendChild(el("div", { class: "k-ex-inline" }, [el("b", { text: "The scheme" }), el("span", { class: "k-ex-grow" }), el("b", { class: "k-mono", "data-ui": "exams.mark-part-total", text: (hasMark ? got : "—") + " / " + p.marks })]));
      var byLine = {}, loose = [];
      p.chips.forEach(function (c) { if (c.line == null) loose.push(c); else (byLine[c.line] = byLine[c.line] || []).push(c); });
      (p.ms || []).forEach(function (line, li) {
        scheme.appendChild(el("div", { class: "k-ex-markline", "data-ui": "exams.tally-line" }, [el("span", { class: "k-ex-chips" }, (byLine[li] || []).map(chipBtn)),
          html("span", "k-ex-tally-ms", KOS.content.inline(KOS.content.aqaWords(line)))]));
      });
      if (loose.length) scheme.appendChild(el("div", { class: "k-ex-chips" }, loose.map(chipBtn)));
      var smf = figEl(p.msFig, "exams.ms-fig", "What it should look like");
      if (smf) scheme.appendChild(smf);
      scheme.appendChild(el("div", { class: "k-ex-chips" }, [
        el("button", { type: "button", class: "k-ex-mchip", "data-zero": "", "data-ui": "exams.mzero", "aria-pressed": hasMark && got === 0 ? "true" : "false",
          "aria-label": pname(q, p) + ", 0 marks", text: hasMark && got === 0 ? "✓ 0 marks" : "0 marks",
          onclick: function () {
            var curT = tk(q.n, j);
            if (curT._zero) { delete M.ticks[q.n][j]; }
            else { Object.keys(curT).forEach(function (k) { delete curT[k]; }); curT._zero = true; }
            save(); KOS.rerender();
            u.announce(pname(q, p) + (getT(q.n, j) ? ", 0 of " + p.marks + "." : ", unmarked."));
          } })
      ]));
      if (p.guide) scheme.appendChild(html("p", "k-ex-mguide", inline(p.guide)));
    }
    function chipBtn(c) {
      var on = !!t[c.id], blocked = !!(c.needs && !t[c.needs]);
      var need = blocked ? p.chips.filter(function (x) { return x.id === c.needs; })[0] : null;
      return el("button", { type: "button", class: "k-ex-mchip", "aria-pressed": on ? "true" : "false", disabled: blocked && !on ? "" : null, "data-ui": "exams.mchip",
        "aria-label": pname(q, p) + " " + c.label + (on ? ", earned" : "") + (need ? ", needs " + need.label : ""),
        onclick: function () {
          var curT = tk(q.n, j);
          delete curT._zero;
          if (curT[c.id]) { delete curT[c.id]; p.chips.forEach(function (d) { if (d.needs === c.id) delete curT[d.id]; }); } else curT[c.id] = true;
          if (!P().partMarked(curT)) delete M.ticks[q.n][j];
          save(); KOS.rerender();
          u.announce(pname(q, p) + ", " + P().partScore(p, curT) + " of " + p.marks + ".");
        } }, [on ? "✓ " : "○ ", c.label, need ? el("span", { class: "k-ex-mneed", text: " · needs " + need.label }) : null].filter(Boolean));
    }
    function range(lo, hi) { var r = []; for (var m = lo; m <= hi; m++) r.push(m); return r; }
    function setMark(m) {
      var curT = tk(q.n, j);
      Object.keys(curT).forEach(function (k) { delete curT[k]; });
      if (m === 0) curT._zero = true;
      else for (var k = 0; k < m; k++) curT["m" + k] = true;
      save(); KOS.rerender();
      u.announce(pname(q, p) + ", " + m + " of " + p.marks + ".");
    }
    var prev = parts[at - 1], next = parts[at + 1];
    /* at the end, the first part still to mark comes before logging */
    var gap = next ? -1 : parts.reduce(function (n, x, i) { return n < 0 && i !== at && !P().partMarked(getT(x.q.n, x.j)) ? i : n; }, -1);
    var nav = el("div", { class: "k-ex-inline k-ex-mnav" }, [prev ? u.btn("‹ " + pname(prev.q, prev.p), "quiet sm", function () { goPart(at - 1); }, { "data-ui": "exams.mark-prev" }) : el("span"), el("span", { class: "k-ex-grow" }),
      next ? u.btn("Next part · " + pname(next.q, next.p) + " ›", "primary", function () { goPart(at + 1); }, { "data-ui": "exams.mark-next" })
        : gap >= 0 ? u.btn("Not marked yet · " + pname(parts[gap].q, parts[gap].p) + " ›", "primary", function () { goPart(gap); }, { "data-ui": "exams.mark-gap" })
          : u.btn("Finish and log", "primary", function () { logIt(); })]);
    var right = el("div", { class: "k-ex-mright" }, [scheme, el("span", { class: "k-ex-grow" }), nav]);
    var stage = el("div", { class: "k-ex-page k-ex-sit k-ex-marking", "data-ui": "exams.marking", role: "region", "aria-label": "Marking " + paper.title }, [bar,
      el("div", { class: "k-ex-msplit" }, [ans, right])]);
    main.appendChild(stage);
    typeset(stage);
    function commitLog(noteExtra) {
      var notes = [s.breaks ? "Rest breaks: " + s.breaks : "", noteExtra || ""].filter(Boolean).join(" · ");
      var fields = P().toAttempt(paper, M.ticks, { timed: !!M.timed, mins: M.mins || null, predicted: M.predicted == null ? null : M.predicted, breaks: s.breaks || 0, notes: notes });
      var e = KOS.tracker.add(fields);
      function doneNav() {
        clearSess(s);
        u.announce("Logged: " + (fields.marks != null ? fields.marks + " of " + fields.max : "not marked") + ".");
        KOS.show("exams", { id: a.id, tab: "review", sub: "a:" + e.uid });
      }
      if (s.rec && s.typed && Object.keys(s.typed).length) {
        var ui = KOS.store.state.ui, tm = ui.examTyped = ui.examTyped && typeof ui.examTyped === "object" ? ui.examTyped : {};
        tm[s.rec] = s.typed;
        Object.keys(tm).slice(0, Math.max(0, Object.keys(tm).length - 12)).forEach(function (k) { delete tm[k]; });
      }
      if (s.rec && KOS.attempts) {
        var byQ = {};
        paper.questions.forEach(function (qq) {
          var any = false, g = 0;
          qq.parts.forEach(function (pp, jj) { var m = M.ticks[qq.n] && M.ticks[qq.n][jj]; if (P().partMarked(m)) { any = true; g += P().partScore(pp, m); } });
          if (any) byQ[String(qq.n)] = g;
        });
        KOS.attempts.setMarks(s.rec, byQ, "self", e && e.uid, doneNav);
        return;
      }
      doneNav();
    }
    function logIt() {
      var markedN = 0, markedMax = 0;
      parts.forEach(function (x) {
        if (P().partMarked(getT(x.q.n, x.j))) { markedN++; markedMax += x.p.marks; }
      });
      var unmarkedN = parts.length - markedN;
      if (!unmarkedN) { commitLog(); return; }
      var title = markedN
        ? unmarkedN + " of " + parts.length + " parts are not marked"
        : "None of the " + parts.length + " parts are marked";
      var body = markedN
        ? "You have marked " + markedN + " of " + parts.length + " parts (" + scoreAll() + " of " + markedMax + " marked marks; paper total " + paper.marks + "). Logging now records an incomplete score — choose Keep marking, or Save and mark the rest later."
        : "Logging now saves this paper as not marked (no score recorded). Choose Keep marking, or Save and mark the rest later.";
      var noteExtra = markedN
        ? "Partially marked (" + markedN + " of " + parts.length + " parts · " + scoreAll() + " of " + markedMax + " marked marks; " + unmarkedN + " unmarked)"
        : "Not yet marked (" + parts.length + " parts unmarked)";
      KOS.ui.confirm({ title: title, body: body, cancel: "Keep marking", confirm: markedN ? "Log anyway" : "Log unmarked", danger: true }, function () { commitLog(noteExtra); });
    }
  }

  /* the part's number as its board prints it (47c): AQA's boxed 0 4 . 1,
     else the letter after the question's number */
  function partLabel(paper, q, p, j) {
    var lab = String(p.label || "");
    if (paper.format === "aqa" && /^\d{2}\.\d$/.test(lab)) {
      return el("span", { class: "k-ex-aqanum", "aria-label": "Question " + lab }, lab.split("").map(function (ch) {
        return ch === "." ? el("i", { text: "." }) : el("b", { class: "k-mono", text: ch });
      }));
    }
    return el("b", { text: lab });
  }
  /* an answer pad under every part (47b; plan §7.3): Type · Write · On
     paper, through the study's pad (KOS.inkPad.answer). What is typed is
     kept per device with the session; a stroke or a key is an event in
     the attempt's journal (KOS.attempts), tied to this question. The ink
     doc names the attempt and the part, so the review pack finds it. */
  function answerPad(a, paper, q, p, j, s, changed) {
    var host = el("div", { class: "k-ex-tq-pad", "data-ui": "exams.tpad" });
    if (!KOS.inkPad) return host;
    var key = q.n + "|" + (p.label || j);
    s.typed = s.typed || {};
    var ta = el("textarea", { class: "k-input k-ex-tq-ta", rows: String(Math.min(12, 2 + p.marks)), "aria-label": "Your answer to " + pname(q, p), placeholder: "Your answer…" });
    ta.value = s.typed[key] || "";
    var A = KOS.attempts, rec = s.rec || null, keep = null;
    ta.addEventListener("input", function () {
      s.typed[key] = ta.value;
      if (changed) changed();
      if (A && rec) A.keys(rec, String(q.n), 1);
      clearTimeout(keep); keep = setTimeout(function () { saveSess(s); }, 600);
    });
    var shownFigs = KOS.figures ? KOS.figures.list(q.fig).concat(q.parts.slice(0, j + 1).reduce(function (acc, x) { return acc.concat(KOS.figures.list(x.fig)); }, [])) : [];
    var ans = KOS.inkPad.answer(host, { textarea: ta, marks: p.marks, item: rec ? "attempt:" + rec + ":" + key : null, title: "Q" + pname(q, p), q: key, figs: shownFigs });
    /* the doc is tied to the question before its first stroke lands */
    host.addEventListener("pointerdown", function () { var pd = ans.pad(); if (pd && A && rec) A.bindDoc(rec, pd.key, String(q.n)); }, true);
    /* a stroke is saved a moment after the pen lifts */
    host.addEventListener("pointerup", function () { if (changed) setTimeout(function () { if (host.isConnected) changed(); }, 900); });
    return host;
  }

  /* ================= the tally (29t) ================= */
  function tally(a, paper, o) {
    o = o || {};
    var u = U(), ticks = {}, body = el("div", { class: "k-ex-tally", "data-ui": "exams.tally" });
    var totalEl = el("b", { class: "k-mono k-ex-fig" }), sumEl = u.muted("");
    var predIn = el("input", { type: "number", class: "k-input k-ex-tally-pred", min: "0", max: String(paper.marks), "aria-label": "What you predicted", placeholder: "—" });
    var timedBox = el("input", { type: "checkbox", class: "k-box", "aria-label": "Timed" }); timedBox.checked = !!o.timed;
    function score() {
      var t = 0, marked = 0, totalParts = 0;
      paper.questions.forEach(function (q) { q.parts.forEach(function (p, j) { totalParts++; var m = ticks[q.n] && ticks[q.n][j]; if (P().partMarked(m)) { marked++; t += P().partScore(p, m); } }); });
      totalEl.textContent = marked ? String(t) : "—";
      sumEl.textContent = "of " + paper.marks + (marked ? (marked < totalParts ? " · " + marked + " of " + totalParts + " parts marked" : "") : " · nothing marked yet") + (predIn.value ? " · you predicted " + predIn.value : "");
      return t;
    }
    paper.questions.forEach(function (q) {
      q.parts.forEach(function (p, j) {
        var row = el("div", { class: "k-ex-tally-row", "data-ui": "exams.tally-row" });
        var gotEl = el("span", { class: "k-mono k-ex-tally-got", text: "—" });
        /* EX-33: each scheme line is printed with its own chips beside it,
           under the question, so marking needs no trip to the scheme */
        var chipsEl = el("div", { class: "k-ex-tally-lines" });
        function chipBtn(c, t) {
          var on = !!(t && t[c.id]), blocked = !!(c.needs && !(t && t[c.needs]));
          return el("button", { type: "button", class: "k-ex-mchip", "aria-pressed": on ? "true" : "false", disabled: blocked && !on ? "" : null, "data-ui": "exams.mchip",
            "aria-label": pname(q, p) + " " + c.label + (on ? ", earned" : ""), onclick: function () {
              ticks[q.n] = ticks[q.n] || {};
              var m = ticks[q.n][j] = ticks[q.n][j] || {};
              delete m._zero;
              if (m[c.id]) { delete m[c.id]; p.chips.forEach(function (d) { if (d.needs === c.id) delete m[d.id]; }); } else m[c.id] = true;
              if (!P().partMarked(m)) delete ticks[q.n][j];
              drawChips();
              var sc = P().partScore(p, m), tt = score();
              u.announce("Q" + pname(q, p) + ", " + sc + " of " + p.marks + ". Total " + tt + ".");
            } }, [on ? "✓ " : "○ ", c.label]);
        }
        function drawChips() {
          chipsEl.textContent = "";
          var t = (ticks[q.n] && ticks[q.n][j]) || null;
          var byLine = {}, loose = [];
          p.chips.forEach(function (c) { if (c.line == null) loose.push(c); else (byLine[c.line] = byLine[c.line] || []).push(c); });
          var zero = el("button", { type: "button", class: "k-ex-mchip", "data-zero": "", "aria-label": pname(q, p) + " no marks", onclick: function () { ticks[q.n] = ticks[q.n] || {}; ticks[q.n][j] = { _zero: true }; drawChips(); score(); } }, ["0"]);
          var ms = p.ms || [];
          ms.forEach(function (line, li) {
            var mine = (byLine[li] || []).map(function (c) { return chipBtn(c, t); });
            /* the 0 chip rides the last line when every chip has a line */
            if (li === ms.length - 1 && !loose.length) mine.push(zero);
            chipsEl.appendChild(el("div", { class: "k-ex-tally-line", "data-ui": "exams.tally-line" }, [
              el("span", { class: "k-ex-tally-ms", html: KOS.content.inline(KOS.content.aqaWords(line)) }),
              el("span", { class: "k-ex-chips" }, mine)
            ]));
          });
          if (loose.length || !ms.length) {
            var tail = el("div", { class: "k-ex-chips k-ex-tally-tail" }, loose.map(function (c) { return chipBtn(c, t); }));
            tail.appendChild(zero);
            chipsEl.appendChild(tail);
          }
          gotEl.textContent = P().partMarked(t) ? P().partScore(p, t) + " / " + p.marks : "— / " + p.marks;
          typeset(chipsEl);
        }
        drawChips();
        row.appendChild(el("span", { class: "k-mono k-ex-tally-q", text: pname(q, p) }));
        row.appendChild(el("div", { class: "k-ex-tally-main" }, [
          p.q ? el("p", { class: "k-ex-tally-stem", html: KOS.content.inline(String(p.q)) }) : null,
          chipsEl,
          figEl(p.msFig, "exams.ms-fig", "What it should look like")
        ].filter(Boolean)));
        row.appendChild(gotEl);
        body.appendChild(row);
      });
    });
    var ov = G().dialog("Mark it yourself", "採", [
      u.muted(paper.title + " · tick each mark you earned beside its line of the scheme; a dM or an A needs its M", "k-ex-small"), body,
      el("div", { class: "k-ex-tally-sum" }, [totalEl, sumEl, el("span", { class: "k-ex-grow" }),
        el("label", { class: "k-ex-inline k-ex-small" }, [el("span", { text: "You predicted" }), predIn]),
        el("label", { class: "k-ex-inline k-ex-small" }, [timedBox, el("span", { text: "Timed" + (o.mins ? " · " + hm(o.mins) : "") })])])],
      [el("span", { class: "k-ex-grow" }),
        u.btn("Cancel", "", function () { ov.close(); }),
        u.btn("Log as an attempt", "primary", function () {
          function commitTally() {
            var fields = P().toAttempt(paper, ticks, { timed: timedBox.checked, mins: o.mins || null, predicted: predIn.value === "" ? null : +predIn.value, breaks: o.sess && o.sess.breaks ? o.sess.breaks : 0 });
            var e = KOS.tracker.add(fields);
            if (o.sess && o.sess.rec && KOS.attempts) {
              var byQ = {};
              paper.questions.forEach(function (q) {
                var any = false, got = 0;
                q.parts.forEach(function (p, j) { var m = ticks[q.n] && ticks[q.n][j]; if (P().partMarked(m)) { any = true; got += P().partScore(p, m); } });
                if (any) byQ[String(q.n)] = got;
              });
              KOS.attempts.setMarks(o.sess.rec, byQ, "self", e && e.uid);
            }
            /* what was typed stays on this device with the attempt, for the
               review pack's <typed_answer> (plan §8.3) */
            if (o.sess && o.sess.rec && o.sess.typed && Object.keys(o.sess.typed).length) {
              var ui = KOS.store.state.ui, tm = ui.examTyped = ui.examTyped && typeof ui.examTyped === "object" ? ui.examTyped : {};
              tm[o.sess.rec] = o.sess.typed;
              Object.keys(tm).slice(0, Math.max(0, Object.keys(tm).length - 12)).forEach(function (k) { delete tm[k]; });
            }
            if (o.sess) clearSess(o.sess);
            ov.close();
            u.announce("Logged: " + (fields.marks != null ? fields.marks + " of " + fields.max : "not marked") + ".");
            KOS.show("exams", { attempt: e.uid });
          }
          var totalP = 0, markedP = 0, markedM = 0;
          paper.questions.forEach(function (q) { q.parts.forEach(function (p, j) { totalP++; if (P().partMarked(ticks[q.n] && ticks[q.n][j])) { markedP++; markedM += p.marks; } }); });
          var unmarkedP = totalP - markedP;
          if (!unmarkedP) { commitTally(); return; }
          KOS.ui.confirm({
            title: markedP ? unmarkedP + " of " + totalP + " parts are not marked" : "None of the " + totalP + " parts are marked",
            body: markedP
              ? "You have marked " + markedP + " of " + totalP + " parts (" + score() + " of " + markedM + " marked marks; paper total " + paper.marks + "). Logging now records an incomplete score."
              : "Logging now saves this paper as not marked (no score recorded).",
            cancel: "Keep marking", confirm: markedP ? "Log anyway" : "Log unmarked", danger: true
          }, commitTally);
        }, { "data-ui": "exams.tally-log" })], "exams.tally-dialog");
    predIn.addEventListener("input", score);
    score();
    typeset(body);
    return ov;
  }

  KOS.examPaperView = { page: page, tally: tally, pageEls: pageEls, print: printPaper, printMenu: printMenu, sitting: sitting, sittings: sittings, questionEls: questionEls };
})();

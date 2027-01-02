/* Kurenai OS — modules/due.js
   Global "Due Today" queue and review runs. */
(function () {
  "use strict";
  var el = KOS.ui.el;
  var HUE = Object.assign(KOS.subjects.map("hue"), { personal: "var(--bloom)" });
  var SHORT = Object.assign(KOS.subjects.map("short"), { personal: "Personal" });
  var DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  KOS.review = KOS.review || {};

  function cardsFor(run, due) {
    if (!run || run === "all") return due;
    /* what is left of today's share of a catch-up plan (invariant 111d) */
    if (run === "catchup") { var cu = KOS.catchup.status(null, due); return cu ? cu.cards : []; }
    if (run === "overdue") return due.filter(function (c) { return c.overdue > 0; });
    /* the three kinds (5.19 item 4, 44a): flashcards, and redo items apart */
    if (run === "cards") return due.filter(function (c) { return !c.redo; });
    if (run === "redo") return due.filter(function (c) { return c.redo; });
    if (run.indexOf("scope:") === 0) return scopeCards(run.slice(6), due);
    /* the rapid drill's misses (roadmap 5.8 phase 5): those cards, due or not */
    if (run.indexOf("cards:") === 0) return listedCards(run.slice(6).split("|"));
    var cut = run.indexOf(":"), sid = run.slice(0, cut), ref = run.slice(cut + 1);
    /* "creatives:@art": one of Creatives' spaces (invariant 156a) */
    if (ref.charAt(0) === "@") return due.filter(function (c) { return c.sid === sid && KOS.creatives.trackOf(c.ref) === ref.slice(1); });
    return due.filter(function (c) { return c.sid === sid && (ref === "*" || c.ref === ref || (sid === KOS.srs.PERSONAL_SID && deckOf(c.ref) === ref)); });
  }
  /* Cram a scope (due first, then weakest, fresh, rest) up to CRAM_MIN */
  var CRAM_MIN = 40;
  function scopeCards(aid, due) {
    var a = KOS.exams && KOS.exams.get(aid);
    if (!a) return [];
    var ls = {}, seen = {}, out = [];
    KOS.exams.leaves(a).forEach(function (k) { ls[k] = true; });
    due.forEach(function (c) { if (ls[c.sid + ":" + c.ref]) { seen[c.key] = true; out.push(c); } });
    var weak = [], fresh = [], strong = [];
    Object.keys(ls).forEach(function (k) {
      var p = KOS.spec.parse(k);
      if (!p) return;
      KOS.srs.cardsFor(p.subject, p.ref).forEach(function (c) {
        if (seen[c.key]) return;
        seen[c.key] = true;
        var m = KOS.srs.peek(c.key), mem = KOS.srs.memory(c.key);
        if (m && m.leech) return;                        /* set aside: Rework, not a cram */
        c.meta = m; c.overdue = 0;
        if (!mem) { fresh.push(c); return; }
        c.r = mem.now;
        (mem.now < 0.75 ? weak : strong).push(c);
      });
    });
    weak.sort(function (x, y) { return x.r - y.r; });
    strong.sort(function (x, y) { return x.r - y.r; });
    return out.concat(weak, fresh, strong).slice(0, Math.max(CRAM_MIN, out.length));
  }
  function listedCards(keys) {
    var want = {}, out = [];
    keys.forEach(function (k) { if (k) want[k] = true; });
    Object.keys(want).forEach(function (k) {
      var m = /^([a-z]+):(.+):([^:]+)$/.exec(k);
      if (!m) return;
      KOS.srs.cardsFor(m[1], m[2]).forEach(function (c) { if (want[c.key] && !out.some(function (x) { return x.key === c.key; })) { c.meta = KOS.srs.peek(c.key); c.overdue = 0; out.push(c); } });
    });
    return out.slice(0, 40);
  }
  function topicTitle(sid, ref) {
    var leaf = KOS.hub && KOS.hub.BYREF[sid] && KOS.hub.BYREF[sid][ref];
    if (leaf) return leaf.title;
    if (ref === "*") return (KOS.subjects.meta(sid) || {}).name || sid;   /* a space's whole queue */
    if (String(ref).charAt(0) === "@") return (KOS.creatives.space(ref.slice(1)) || {}).name || sid;
    return sid === KOS.srs.PERSONAL_SID ? "Personal deck · " + deckName(deckOf(ref)) : ref;
  }
  /* 254: a personal card's `ref` is where it came from ("vn", "general",
     "code:L07"); its deck is the part before the colon, and has a name */
  function deckOf(ref) { return String(ref).split(":")[0]; }
  function deckName(d) {
    if (d === "vn") return "Visual novel quotes";
    var m = KOS.errorLog && KOS.errorLog.SUBJ_MAP[d];
    return m ? m.label : (KOS.subjects.meta(d) || {}).name || d;
  }

  function nextStep() {
    /* 204: the button keeps a short label; the task's name is a line of text */
    var p = KOS.homeFocusPlan ? KOS.homeFocusPlan() : null, on = p && p.kicker !== "Clear" && p.go;
    return el("div", { class: "k-rv-next" }, [
      on && p.label ? el("p", { class: "k-rv-next-t", "data-ui": "review.next-label" }, [el("span", { class: "k-kicker", text: "Next" }), el("span", { text: p.label })]) : null,
      el("button", { type: "button", class: "k-btn k-btn--primary", "data-ui": "review.next-step", text: on ? p.cta || "Continue →" : "Study a topic →",
        onclick: on ? p.go : function () { KOS.show("subject", "compsci"); } })
    ].filter(Boolean));
  }
  KOS.review.renderDue = function (main, opts) {
    opts = opts || {};
    KOS.shell.tree("none");
    var due = KOS.srs.dueCards();
    if (opts.run === "questions") { runQuestions(main); return; }
    if (opts.run) { runSession(main, opts.run, due); return; }

    var overdue = due.filter(function (c) { return c.overdue > 0; }).length;
    var bySubject = {};
    KOS.subjects.ids().concat(["personal"]).forEach(function (s) { bySubject[s] = 0; });
    due.forEach(function (c) { if (bySubject[c.sid] !== undefined) bySubject[c.sid]++; });
    /* 226: one total for what is due today, cards, redo items and questions
       back: the hero, today's bar and the Study badge; the strip splits it */
    var QB = KOS.questions ? KOS.questions.dueToday() : null, nQ = QB ? QB.total : 0, all = due.length + nQ;
    if (nQ) QB.list.forEach(function (q) { if (bySubject[q.sid] !== undefined) bySubject[q.sid]++; });
    var subjects = Object.keys(bySubject).filter(function (s) { return bySubject[s]; });

    /* ---- the queue ---- */
    var CU = KOS.catchup.status(null, due);
    var hero = el("section", { class: "k-rv-hero", "data-ui": "review.queue", "data-state": overdue ? "overdue" : null, "aria-label": "Due today" }, [
      el("div", { class: "k-rv-hero-main" }, [
        el("div", { class: "k-rv-count" }, [
          el("span", { class: "k-rv-n", "data-ui": "review.due-count", text: KOS.ui.num(all) }),
          el("span", { class: "k-rv-u", text: nQ ? "due today" : due.length === 1 ? "card due" : "cards due" }),
          overdue ? el("span", { class: "k-rv-late", "data-ui": "review.overdue-count", text: overdue + " overdue" }) : null
        ].filter(Boolean)),
        all ? el("div", { class: "k-rv-split", "aria-hidden": "true" }, subjects.map(function (s) {
          return el("span", { style: "--f: " + bySubject[s] + "; --c: " + HUE[s] });
        })) : null,
        all ? el("div", { class: "k-rv-legend", "data-ui": "review.split" }, subjects.map(function (s) {
          return el("span", { style: "--c: " + HUE[s] }, [el("b", { text: SHORT[s] }), " " + bySubject[s]]);
        }).concat([el("span", { class: "k-muted", text: "about " + Math.max(1, Math.round(due.length * 0.5 + nQ * 2)) + " min" })])) : null,
        all ? null : el("div", { class: "k-rv-clear", "data-ui": "review.due-clear" }, [
          el("span", { class: "k-kanji", lang: "ja", "aria-hidden": "true", text: "澄" }),
          el("span", { text: "Queue clear. Rate cards on any topic's Flashcards tab and they are scheduled back here." })
        ])
      ].filter(Boolean)),
      due.length ? el("div", { class: "k-rv-go" }, [
        CU && CU.left ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "review.catchup-start",
          text: "Start today's share · " + CU.left, onclick: function () { KOS.show("review", { tab: "due", run: "catchup" }); } }) : null,
        el("button", { type: "button", class: "k-btn" + (CU ? "" : " k-btn--primary"), "data-intent": CU ? null : "primary", "data-ui": "review.start",
          text: nQ ? "Start the " + due.length + (due.length === 1 ? " card" : " cards") : (CU ? "All " : "Start review · all ") + due.length, onclick: function () { KOS.show("review", { tab: "due", run: "all" }); } }),
        overdue && !CU ? el("button", { type: "button", class: "k-btn", "data-ui": "review.overdue-first", text: "Only overdue",
          onclick: function () { KOS.show("review", { tab: "due", run: "overdue" }); } }) : null
      ].filter(Boolean)) : el("div", { class: "k-rv-go" }, [nQ ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "review.start-questions",
        text: "Start the " + nQ + (nQ === 1 ? " question" : " questions"), onclick: function () { KOS.show("review", { tab: "due", run: "questions" }); } }) : nextStep()])
    ].filter(Boolean));

    /* ---- the next seven days ---- */
    var today = KOS.srs.todayISO(), days = [], scheduled = 0;
    for (var i = 0; i < 7; i++) days.push({ iso: KOS.srs.addDays(today, i), n: 0 });
    KOS.srs.allCards().forEach(function (c) {
      var m = KOS.srs.peek(c.key);
      if (!m || !m.due || m.leech) return;
      var at = m.due <= today ? 0 : KOS.srs.daysBetween(today, m.due);
      if (at < 7) { days[at].n++; scheduled++; }
    });
    /* questions on the schedule too (5.19 item 4: all three kinds) */
    if (KOS.questions) KOS.questions.scheduled().forEach(function (q) {
      if (q.meta.due <= today) return;            /* today's are counted capped, below */
      var at = KOS.srs.daysBetween(today, q.meta.due);
      if (at < 7) { days[at].n++; scheduled++; }
    });
    days[0].n += nQ; scheduled += nQ;
    var peak = Math.max(1, days.reduce(function (a, d) { return Math.max(a, d.n); }, 0));
    var week = el("section", { class: "k-card k-rv-week", "data-ui": "review.week", "data-state": scheduled ? null : "empty", "aria-label": "Next 7 days" }, [
      el("div", { class: "k-card-head" }, [
        el("span", { class: "k-card-title", text: "Next 7 days" }),
        el("span", { class: "k-card-meta k-spacer", text: scheduled ? scheduled + " scheduled · every kind" : "nothing scheduled" })
      ]),
      scheduled ? el("div", { class: "k-rv-chart", role: "img", "aria-label": days.map(function (d, j) {
        return (j ? DOW[new Date(d.iso + "T12:00:00").getDay()] : "Today") + " " + d.n; }).join(", ") }, days.map(function (d, j) {
        return el("div", { class: "k-rv-day", "data-state": j === 0 ? "today" : null }, [
          el("span", { class: "k-rv-day-track", style: "--h: " + Math.round(100 * d.n / peak) + "%" }, [
            el("span", { class: "k-rv-day-n", text: d.n ? String(d.n) : "" }),
            el("span", { class: "k-rv-day-bar" })
          ]),
          el("span", { class: "k-rv-day-l", text: DOW[new Date(d.iso + "T12:00:00").getDay()] })
        ]);
      })) : null
    ].filter(Boolean));
    main.appendChild(el("div", { class: "k-rv-row" }, [hero, week]));
    if (CU) main.appendChild(planCard(CU));
    else if (KOS.catchup.offer(due.length)) main.appendChild(offerCard(due));
    if (QB) main.appendChild(kindsStrip(due, QB));

    /* ---- by topic ---- */
    var groups = {};
    due.forEach(function (c) {
      var ref = c.sid === KOS.srs.PERSONAL_SID ? deckOf(c.ref) : c.ref, k = c.sid + ":" + ref;
      var g = groups[k] = groups[k] || { sid: c.sid, ref: ref, n: 0, late: 0, oldest: 0 };
      g.n++;
      if (c.overdue > 0) g.late++;
      g.oldest = Math.max(g.oldest, c.overdue);
    });
    /* topic memory (FSRS phase 2): each topic's recall today, a read */
    Object.keys(groups).forEach(function (k) { var g = groups[k]; g.recall = KOS.srs.topicMemory(g.sid, g.ref, today).recall; });
    var sort = KOS.review.topicSort || "overdue";
    var list = Object.keys(groups).map(function (k) { return groups[k]; }).sort(sort === "size"
      ? function (a, b) { return b.n - a.n || b.oldest - a.oldest; }
      : function (a, b) { return b.oldest - a.oldest || b.late - a.late || b.n - a.n; });
    var topics = el("section", { class: "k-card k-rv-topics", "data-ui": "review.topics", "aria-label": "By topic" }, [
      el("div", { class: "k-card-head" }, [
        el("span", { class: "k-card-title", text: "By topic" }),
        el("span", { class: "k-card-meta", text: "review one topic at a time" }),
        list.length > 1 ? KOS.ui.menu({ label: sort === "size" ? "Sort: most due" : "Sort: most overdue", className: "k-btn--quiet k-btn--sm k-spacer",
          items: [
            { label: "Most overdue", onSelect: function () { KOS.review.topicSort = "overdue"; KOS.rerender(); } },
            { label: "Most due", onSelect: function () { KOS.review.topicSort = "size"; KOS.rerender(); } }
          ] }) : null
      ].filter(Boolean))
    ]);
    if (!list.length) topics.appendChild(KOS.ui.emptyState({ compact: true, body: "Nothing due in any topic today." }));
    list.forEach(function (g) {
      topics.appendChild(el("div", { class: "k-rv-topic", "data-ui": "review.topic", style: "--c: " + (HUE[g.sid] || "var(--muted)") }, [
        el("span", { class: "k-rv-topic-bar", "aria-hidden": "true" }),
        g.sid === KOS.srs.PERSONAL_SID ? null : el("span", { class: "k-rv-topic-ref k-mono", text: g.ref }),
        el("span", { class: "k-rv-topic-t", text: topicTitle(g.sid, g.ref) }),
        g.late ? el("span", { class: "k-chip", "data-tone": "danger", text: g.late + " overdue" }) : null,
        g.recall != null ? el("span", { class: "k-chip", "data-tone": "muted", "data-ui": "review.topic-recall",
          title: "How much of this topic's deck you would recall today", text: "recall " + Math.round(g.recall * 100) + "%" }) : null,
        el("span", { class: "k-rv-topic-n k-mono" }, [String(g.n), el("span", { class: "k-muted", text: " due" })]),
        el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm k-rv-topic-go", "data-ui": "review.topic-go",
          "aria-label": "Review " + g.n + " due in " + (g.sid === KOS.srs.PERSONAL_SID ? "" : g.ref + " ") + topicTitle(g.sid, g.ref), text: "▶",
          onclick: function () { KOS.show("review", { tab: "due", run: g.sid + ":" + g.ref }); } })
      ].filter(Boolean)));
    });

    /* ---- the side column ---- */
    var side = el("div", { class: "k-rv-side" });
    var pRefs = KOS.srs.personalRefs();
    var pTotal = pRefs.reduce(function (a, r) { return a + (r.count || 0); }, 0);
    side.appendChild(el("section", { class: "k-card", "data-ui": "review.personal", "aria-label": "Personal deck" }, [
      el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Personal deck" })]),
      el("p", { class: "k-rv-side-p", text: "Visual novel quotes and your own general cards. " +
        (pTotal ? pTotal + (pTotal === 1 ? " card, " : " cards, ") + (bySubject.personal ? bySubject.personal + " due." : "none due.") : "No cards yet.") }),
      el("button", { type: "button", class: "k-btn k-btn--sm", title: "Cards with no curriculum subject — VN quotes and your own general cards",
        text: "❝ Open personal deck", onclick: function () { KOS.show("personaldeck"); } })
    ]));
    /* Rework (FSRS phase 2): cards that lapsed too often to keep drilling.
       Each offers its topic's notes, and a way back into the schedule. */
    var leeches = KOS.srs.leeches();
    if (leeches.length) {
      var rw = el("section", { class: "k-card k-rv-rework", "data-ui": "review.rework", "aria-label": "Rework" }, [
        el("div", { class: "k-card-head" }, [
          el("span", { class: "k-card-title", text: "Rework" }),
          el("span", { class: "k-card-meta k-spacer", text: leeches.length + (leeches.length === 1 ? " card" : " cards") })
        ]),
        el("p", { class: "k-rv-side-p", text: "Lapsed " + KOS.srs.LEECH + " times or more, so they are out of the queue. Reread the notes, reword the card if it is the problem, then put it back." })
      ]);
      function editLeech(c) {
        function saveCard(q, a, putBack) {
          if (c.custom && c.id != null) {
            KOS.srs.updateCustom(c.id, q, a);
          } else if (KOS.edits) {
            var base = KOS.edits.material(c.sid, c.ref, "flashcards");
            var mat = JSON.parse(JSON.stringify(base));
            var row = mat.find(function (r) { return r && (r.k === c.key || (c.id && r.id === c.id)); });
            if (!row) { KOS.ui.toast("Could not save that card right now.", true); return; }
            row.q = q; row.a = a;
            if (!KOS.edits.set(c.sid, c.ref, "flashcards", mat, { base: base })) {
              KOS.ui.toast("Could not save that card right now.", true); return;
            }
          }
          if (putBack) {
            KOS.srs.unleech(c.key);
            KOS.ui.toast("Card updated and back in the schedule.");
          } else {
            KOS.ui.toast("Card updated.", false, { label: "Put back", run: function () {
              KOS.srs.unleech(c.key);
              KOS.ui.toast("Back in the schedule.");
              KOS.rerender();
            } });
          }
          KOS.rerender();
        }
        function open() {
          KOS.flashcards.cardDialog({
            title: "Edit card",
            q: c.q, a: c.a,
            note: "Rewording keeps its review history.",
            save: "Save",
            altSave: { label: "Save & put back", onSave: function (q, a) { saveCard(q, a, true); } },
            onSave: function (q, a) { saveCard(q, a, false); }
          });
        }
        var raw = window.KOS_CONTENT && window.KOS_CONTENT[c.sid + ":" + c.ref];
        var sum = !c.custom && KOS.lazy && KOS.lazy.summary ? KOS.lazy.summary(raw) : null;
        if (sum && KOS.lazy.need) {
          KOS.lazy.need(sum.bundle).then(function () {
            var fresh = KOS.srs.cardsFor(c.sid, c.ref).find(function (x) { return x.key === c.key; });
            if (fresh) c = fresh;
            open();
          }, function () { KOS.ui.toast("Could not load that card's topic.", true); });
        } else {
          open();
        }
      }
      leeches.slice(0, 5).forEach(function (c) {
        var custom = c.custom || c.sid === KOS.srs.PERSONAL_SID;
        rw.appendChild(el("div", { class: "k-rv-leech", "data-ui": "review.leech" }, [
          el("div", { class: "k-rv-leech-q", html: KOS.content.inline(c.q) }),
          el("div", { class: "k-rv-leech-acts" }, [
            el("span", { class: "k-mono k-muted", text: (c.sid === KOS.srs.PERSONAL_SID ? "personal" : c.ref) + " · " + c.meta.lapses + " lapses" }),
            custom ? null : el("button", { type: "button", class: "k-btn k-btn--sm k-btn--quiet", "data-ui": "review.leech-notes",
              text: "Notes", "aria-label": "Read the notes for " + topicTitle(c.sid, c.ref),
              onclick: function () { KOS.show("ref", { subject: c.sid, ref: c.ref }); } }),
            !c.redo ? el("button", { type: "button", class: "k-btn k-btn--sm k-btn--quiet", "data-ui": "review.leech-edit",
              text: "Edit card", "aria-haspopup": "dialog",
              onclick: function () { editLeech(c); } }) : null,
            el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "review.leech-back", text: "Back in the schedule",
              onclick: function () { KOS.srs.unleech(c.key); KOS.ui.toast("Back in the schedule — due when its recall dips to your target."); KOS.rerender(); } })
          ].filter(Boolean))
        ]));
      });
      if (leeches.length > 5) rw.appendChild(el("p", { class: "k-muted k-rv-side-p", text: "and " + (leeches.length - 5) + " more" }));
      KOS.content.typeset(rw);
      side.appendChild(rw);
    }
    if (QB) side.appendChild(capCard(QB));
    var reviewed = 0, graded = 0, good = 0, secs = 0;
    KOS.sessions.all().forEach(function (s) {
      if (s.date !== today || (s.type !== "flashcards" && s.type !== "due-review")) return;
      var m = s.metrics || {};
      reviewed += m.cards || 0;
      var n = (m.again || 0) + (m.hard || 0) + (m.good || 0) + (m.easy || 0);
      graded += n; good += (m.good || 0) + (m.easy || 0);
      secs += s.dur || m.secs || 0;
    });
    var qDone = QB ? Object.keys(QB.by).reduce(function (a, s) { return a + (QB.by[s].done || 0); }, 0) : 0;
    var reviewedV = el("span", { class: "k-card-row-v", "data-ui": "review.today-n", text: String(reviewed) });
    var accV = el("span", { class: "k-card-row-v", "data-ui": "review.today-acc", text: graded ? Math.round(100 * good / graded) + "%" : "—" });
    var qDoneV = el("span", { class: "k-card-row-v", "data-ui": "review.today-q", text: String(qDone) });
    var qRow = el("div", { class: "k-card-row", hidden: qDone ? null : "" }, [el("span", { class: "k-card-row-k", text: "Questions" }), qDoneV]);
    var todayCard = el("section", { class: "k-card", "data-ui": "review.today", "aria-label": "Today so far", hidden: reviewed || qDone ? null : "" }, [
      el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Today so far" })]),
      el("div", { class: "k-card-row" }, [el("span", { class: "k-card-row-k", text: "Reviewed" }), reviewedV]),
      qRow,
      el("div", { class: "k-card-row" }, [el("span", { class: "k-card-row-k", text: "Accuracy" }), accV]),
      secs >= 60 ? el("div", { class: "k-card-row", "data-ui": "review.today-time" }, [el("span", { class: "k-card-row-k", text: "Time" }), el("span", { class: "k-card-row-v", text: Math.round(secs / 60) + " min" })]) : null
    ]);
    if (KOS.reviewLog && KOS.reviewLog.available() && KOS.reviewLog.range) {
      KOS.reviewLog.range(today, today, function (err, rows) {
        if (err || !reviewedV.isConnected) return;
        var keys = {}, qKeys = {}, n = 0, ok = 0;
        rows.filter(KOS.reviewLog.isCard).forEach(function (r) { keys[r.key] = true; n++; if (r.g >= 3) ok++; });
        rows.forEach(function (r) { if (r && (r.src === "question" || /^[qe]:/.test(String(r.key)))) qKeys[r.key] = true; });
        var cnt = Object.keys(keys).length;
        var qCnt = Math.max(qDone, Object.keys(qKeys).length);
        reviewedV.textContent = String(cnt);
        qDoneV.textContent = String(qCnt);
        qRow.hidden = !qCnt;
        accV.textContent = n ? Math.round(100 * ok / n) + "%" : "—";
        todayCard.hidden = !cnt && !reviewed && !qCnt;
      });
    }
    side.appendChild(todayCard);
    main.appendChild(el("div", { class: "k-rv-row" }, [topics, side]));
  };

  /* ---- the three kinds (5.19 item 4, design 44a) ----
     Flashcards, Questions back (quiz and exam items on their own schedule,
     capped per subject a day) and Redo items (never capped, invariant 124),
     each with its own Start. */
  function kindsStrip(due, QB) {
    var cards = due.filter(function (c) { return !c.redo; }).length, redo = due.length - cards;
    var capTxt = Object.keys(QB.by).length ? (function () {
      var caps = Object.keys(QB.by).map(function (s) { return QB.by[s].cap; });
      var same = caps.every(function (c) { return c === caps[0]; });
      return same ? "of a " + caps[0] + "-a-day cap" : "within each subject's cap";
    })() : "quiz and exam items you have answered";
    function kind(hook, n, unit, sub, run) {
      return el("div", { class: "k-rv-kind", "data-ui": "review.kind " + hook, "data-state": n ? null : "empty" }, [
        el("span", { class: "k-kicker", text: unit }),
        el("span", { class: "k-rv-kind-n" }, [el("b", { text: KOS.ui.num(n) }), el("span", { class: "k-muted", text: " " + sub })]),
        n ? el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": hook + "-start", text: "Start · " + n + " →",
          onclick: typeof run === "function" ? run : function () { KOS.show("review", { tab: "due", run: run }); } }) : el("span", { class: "k-muted k-rv-kind-none", text: "none today" })
      ]);
    }
    return el("section", { class: "k-card k-rv-kinds", "data-ui": "review.kinds", "aria-label": "What is due, by kind" }, [
      kind("review.kind-cards", cards, "Flashcards", cards === 1 ? "card" : "cards", "cards"),
      kind("review.kind-questions", QB.total, "Questions back", capTxt + (QB.waiting ? " · " + QB.waiting + " wait" : ""), "questions"),
      kind("review.kind-redo", redo, "Redo items", "from your papers", "redo"),
      /* Code's retrieval (KOS.today.build().retrieval): its own page */
      KOS.code && !KOS.code.firstVisit() ? kind("review.kind-code", KOS.code.dueCards().length, "Code retrieval", "skills to prove again",
        function () { KOS.show("code", { page: "retrieval" }); }) : null
    ].filter(Boolean));
  }
  /* Questions back each day, per subject (44a): − and + move the cap */
  function capCard(QB) {
    var sids = KOS.subjects.ids("exam");
    var box = el("section", { class: "k-card k-rv-caps", "data-ui": "review.caps", "aria-label": "Questions back each day" }, [
      el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Questions back each day" }), el("span", { class: "k-card-meta k-spacer", text: "per subject" })])
    ]);
    sids.forEach(function (sid) {
      var b = QB.by[sid] || { cap: KOS.questions.cap(sid), done: 0, left: 0 };
      var n = el("b", { class: "k-mono", "data-ui": "review.cap-n", text: String(b.cap) });
      function step(d) {
        var v = KOS.questions.setCap(sid, KOS.questions.cap(sid) + d);
        n.textContent = String(v);
        KOS.a11y.announce(SHORT[sid] + ": " + v + " a day.");
        KOS.view.redrawIfStill()();
      }
      box.appendChild(el("div", { class: "k-rv-cap", "data-ui": "review.cap", "data-sid": sid, style: "--c: " + HUE[sid] }, [
        el("span", { class: "k-rv-cap-t" }, [el("b", { text: KOS.subjects.name ? KOS.subjects.name(sid) : SHORT[sid] }),
          el("span", { class: "k-muted", text: (b.done + b.left) + " today" })]),
        el("span", { class: "k-rv-cap-step", role: "group", "aria-label": "Questions back a day in " + SHORT[sid] }, [
          el("button", { type: "button", class: "k-qz-step", "data-ui": "review.cap-down", "aria-label": "One fewer a day", text: "−", onclick: function () { step(-1); } }),
          n,
          el("button", { type: "button", class: "k-qz-step", "data-ui": "review.cap-up", "aria-label": "One more a day", text: "+", onclick: function () { step(1); } })
        ])
      ]));
    });
    box.appendChild(el("p", { class: "k-rv-side-p k-muted", text: "Redo items are never capped." }));
    return box;
  }

  /* ---- the questions back today, one at a time ----
     Each is its own topic's quiz or exam item, answered and marked as on its
     tab; the mark rates it (KOS.questions.answer). A question whose item is
     gone from its topic is passed over. */
  function runQuestions(main) {
    var QS = KOS.questions, list = QS.dueToday().list.map(function (q) {
      var hit = QS.itemOf(q.key);
      return hit ? Object.assign(q, { hit: hit }) : null;
    }).filter(Boolean);
    var what = list.length ? list.length + (list.length === 1 ? " question back today" : " questions back today") : "Questions back today";
    main.appendChild(el("div", { class: "k-rv-runhead" }, [
      el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "review.back", text: "← Queue", onclick: function () { KOS.show("review", { tab: "due" }); } }),
      el("span", { class: "k-rv-runwhat", "data-ui": "review.q-what", text: what })
    ]));
    if (!list.length) {
      main.appendChild(el("div", { class: "k-rv-clear", "data-ui": "review.due-clear" }, [
        el("span", { class: "k-kanji", lang: "ja", "aria-hidden": "true", text: "澄" }),
        el("span", { text: "No questions back today. A quiz or exam question you answer comes back here when it is due." })
      ]));
      return;
    }
    var at = 0;
    var head = el("div", { class: "k-rv-qhead", "data-ui": "review.q-head" });
    var holder = el("div", { class: "k-topic-engine k-rv-q", "data-ui": "review.q" });
    var foot = el("div", { class: "k-qz-foot", "data-ui": "review.q-foot" });
    main.appendChild(head); main.appendChild(holder); main.appendChild(foot);
    function next() {
      foot.innerHTML = "";
      foot.appendChild(el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "review.q-next",
        "aria-keyshortcuts": "Enter", title: "Enter",
        text: at < list.length - 1 ? "Next question →" : "Finish", onclick: function () { at++; show(); } }));
    }
    var onKey = function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key !== "Enter" && e.key !== "ArrowRight") return;
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName || ""))) return;
      if (document.querySelector(".k-dialog, [role='dialog']")) return;
      var btn = foot.querySelector("[data-ui~='review.q-next']");
      if (!btn) return;
      e.preventDefault();
      btn.click();
    };
    if (KOS.view && KOS.view.listen) KOS.view.listen(holder, document, "keydown", onKey);
    function show() {
      head.innerHTML = ""; holder.innerHTML = ""; foot.innerHTML = "";
      if (at >= list.length) {
        holder.appendChild(el("div", { class: "k-rv-clear", "data-ui": "review.q-done" }, [
          el("span", { class: "k-kanji", lang: "ja", "aria-hidden": "true", text: "済" }),
          el("span", { text: "That's today's questions. Each comes back when its marks say it should." })
        ]));
        return;
      }
      var q = list[at], h = q.hit, id = q.key.split(":").pop();
      head.appendChild(el("span", { class: "k-mono k-muted", text: "Question " + (at + 1) + " of " + list.length }));
      head.appendChild(el("button", { type: "button", class: "k-link", "data-ui": "review.q-topic", style: "--c: " + (HUE[h.sid] || "var(--muted)"),
        text: h.ref + " · " + topicTitle(h.sid, h.ref), onclick: function () { KOS.show("ref", { subject: h.sid, ref: h.ref, tab: h.kind }); } }));
      head.appendChild(el("span", { class: "k-chip", "data-tone": "muted", text: h.kind === "quiz" ? "Quiz" : "Exam question" }));
      var item = Object.assign({}, h.item, { qk: id, oi: h.item.oi != null ? h.item.oi : h.i });
      if (h.kind === "quiz") {
        KOS.quiz.mountMCQ(holder, h.sid, h.ref, [item], { attempts: 0, bare: true, onFinish: function (picks, correct) {
          QS.answer(q.key, { kind: "quiz", ok: correct === 1, back: true });
          next();
        } });
      } else if (KOS.lazy && KOS.lazy.ready && !KOS.lazy.ready("quiz-extra")) {
        KOS.lazy.need(["quiz-extra"]).then(function () {
          if (holder.isConnected) KOS.quiz.mountExam(holder, h.sid, h.ref, [item], { back: true, onLog: next });
        });
      } else {
        KOS.quiz.mountExam(holder, h.sid, h.ref, [item], { back: true, onLog: next });
      }
    }
    show();
  }

  /* ---------------- the catch-up plan (KOS.catchup, invariant 111d) ---------------- */
  function dayWord(iso) { var d = new Date(iso + "T12:00:00"); return DOW[d.getDay()] + " " + d.getDate() + " " + d.toLocaleDateString("en-GB", { month: "short" }); }
  function firstUp(exams) {
    var e = exams[0];
    return e ? e.n + (e.n === 1 ? " card for " : " cards for ") + e.title + " first (" + (e.days < 1 ? "today" : e.days === 1 ? "tomorrow" : "in " + e.days + " days") + ")"
      : "The cards you are most likely to still remember come first";
  }
  /* the button pressed goes with its card: focus moves to what replaced it */
  function redraw(to) {
    if (KOS.refreshHUD) KOS.refreshHUD();
    KOS.rerender();
    var n = to && document.querySelector('#main [data-ui="' + to + '"]' + (to === "review.catchup-days" ? '[aria-checked="true"]' : ""));
    n = n || (to && (document.querySelector('#main .k-rv-catchup [data-ui="ui.menu-button"]') || document.querySelector('#main [data-ui="review.start"]')));
    if (n) n.focus();
  }
  /* the queue is past the backlog line and no plan runs: the choice, with
     what each length would ask of a day */
  var picked = null;
  function offerCard(due) {
    var sug = KOS.catchup.suggest(due.length), pick = picked && KOS.catchup.DAYS.indexOf(picked) !== -1 ? picked : sug;
    var facts = el("p", { class: "k-rv-side-p", "data-ui": "review.catchup-facts", "aria-live": "polite" });
    var comingNote = el("p", { class: "k-rv-side-p k-muted", "data-ui": "review.catchup-coming", hidden: "" });
    var infoBtn = el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", "data-ui": "review.catchup-info",
      "aria-label": "How daily figures are worked out", "aria-expanded": "false", text: "ⓘ", hidden: "",
      onclick: function () {
        var open = comingNote.hidden;
        comingNote.hidden = !open;
        infoBtn.setAttribute("aria-expanded", String(open));
      } });
    var go = el("button", { type: "button", class: "k-btn", "data-ui": "review.catchup-go", onclick: function () {
      KOS.catchup.start(pick, function () { picked = null; KOS.ui.toast("Catch-up plan started"); redraw("review.catchup-start"); });
    } });
    var opts = KOS.catchup.DAYS.map(function (d) {
      var p = KOS.catchup.preview(d, due);
      return el("button", { type: "button", class: "k-seg-item k-rv-cu-opt", role: "radio", "data-ui": "review.catchup-days", "data-days": String(d), onclick: function () { picked = pick = d; paint(); } }, [
        el("b", { text: d + " days" }), el("span", { class: "k-muted", text: p.share + " a day" })]);
    });
    var group = el("div", { class: "k-seg k-rv-cu-opts", role: "radiogroup", "aria-label": "Spread over" }, opts);
    group.addEventListener("keydown", function (ev) {
      var step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key], i = opts.indexOf(document.activeElement);
      if (!step || i === -1) return;
      ev.preventDefault();
      var n = opts[(i + step + opts.length) % opts.length]; n.click(); n.focus();
    });
    function paint() {
      var p = KOS.catchup.preview(pick, due);
      opts.forEach(function (b) {
        var on = b.getAttribute("data-days") === String(pick);
        KOS.ui.state(b, "active", on); b.setAttribute("aria-checked", String(on)); b.tabIndex = on ? 0 : -1;
      });
      facts.textContent = "Done by " + dayWord(p.end) + ". " + firstUp(p.exams) + ".";
      infoBtn.hidden = !p.coming;
      if (p.coming) {
        comingNote.textContent = "The figures count the " + p.coming + " more " + (p.coming === 1 ? "card" : "cards") + " that come due by " + dayWord(p.end) + ".";
      } else {
        comingNote.hidden = true;
        infoBtn.setAttribute("aria-expanded", "false");
      }
      go.textContent = "Spread over " + pick + " days";
    }
    paint();
    return el("section", { class: "k-card k-rv-catchup", "data-ui": "review.backlog review.catchup-offer", "aria-label": "Catch up over a few days" }, [
      el("div", { class: "k-card-head" }, [
        el("span", { class: "k-card-title", text: "Too many for one day?" }),
        el("span", { class: "k-card-meta", text: "You lose 10 HP a day while more than " + KOS.governor.BACKLOG_LIMIT + " are due. A plan stops that." })
      ]),
      group,
      el("div", { class: "k-rv-cu-foot" }, [facts, infoBtn, go]),
      comingNote
    ]);
  }
  /* the plan as it stands today */
  function planCard(p) {
    var pct = p.share ? Math.min(100, Math.round(100 * p.done / p.share)) : 100, more = p.daysLeft - 1;
    return el("section", { class: "k-card k-rv-catchup", "data-ui": "review.catchup", "data-state": p.left ? "open" : "done", "aria-label": "Catch-up plan" }, [
      el("div", { class: "k-card-head" }, [
        el("span", { class: "k-card-title", text: "Catch-up · day " + p.day + " of " + p.days }),
        el("span", { class: "k-card-meta", "data-ui": "review.catchup-count", text: Math.min(p.done, p.share) + " of " + p.share + " done today" }),
        KOS.ui.menu({ label: "Change", className: "k-btn--quiet k-btn--sm k-spacer", items: KOS.catchup.DAYS.map(function (d) {
          return { label: d + " days from today · " + KOS.catchup.preview(d).share + " a day", onSelect: function () { KOS.catchup.start(d, function () { redraw("review.catchup-start"); }); } };
        }).concat([{ label: "Stop the plan", onSelect: function () { KOS.catchup.stop(function () { redraw("review.catchup-days"); }); } }]) })
      ]),
      el("div", { class: "k-rv-cu-bar", role: "progressbar", "aria-label": "Today's share", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(pct) }, [el("span", { style: "--w: " + pct + "%" })]),
      el("p", { class: "k-rv-side-p", text: (p.left ? firstUp(p.exams) + ". " : "Today's share is done. ") +
        (p.due - p.left > 0 ? (p.due - p.left) + (more > 0 ? " wait for the next " + (more === 1 ? "day" : more + " days") : " are still due") + ". " : "") +
        (p.paused ? "The backlog is costing no HP; two days with no review would end that." : "The backlog stops costing HP once you review a card from it.") })
    ]);
  }

  /* ---------------- the end of a run (the finished dialog, invariant 49b) ----------------
     Next is what today still asks for, in Due's own order (cards, questions,
     redo items), then Home's first open goal, then Home itself. */
  function nextUp() {
    function to(run) { return function () { KOS.show("review", { tab: "due", run: run }); }; }
    var due = KOS.srs.dueCards(), cu = KOS.catchup.status(null, due);
    var n = cu ? cu.left : due.filter(function (c) { return !c.redo; }).length;
    if (n) return { label: n + (n === 1 ? " card left" : " cards left"), go: to(cu ? "catchup" : "cards") };
    var q = KOS.questions ? KOS.questions.dueToday().total : 0;
    if (q) return { label: q + (q === 1 ? " question left" : " questions left"), go: to("questions") };
    var redo = cu ? 0 : due.filter(function (c) { return c.redo; }).length;
    if (redo) return { label: redo + " to redo", go: to("redo") };
    var goal = KOS.homeNextGoal && KOS.homeNextGoal();
    return goal ? { label: goal.title, go: goal.go } : { label: "Done for today", done: true, go: function () { KOS.show("home"); } };
  }
  function backOn(c) {
    var m = KOS.srs.peek(c.key) || {}, today = KOS.srs.todayISO();
    return m.leech ? "To reword" : !m.due ? "" : m.due <= today ? "Today" : m.due === KOS.srs.addDays(today, 1) ? "Tomorrow" : dayWord(m.due);
  }
  function openEnding(end, kicker) {
    if (!KOS.ui.finished || !end.reviews) return null;      /* every card was reviewed elsewhere: nothing ended here */
    var miss = end.missed, a = end.entry && end.entry.award;
    /* what today still asks for, as nextUp() counts it: a plan's later days are not today */
    var dueNow = KOS.srs.dueCards(), cu = KOS.catchup.status(null, dueNow);
    var left = (cu ? cu.left : dueNow.length) + (KOS.questions ? KOS.questions.dueToday().total : 0);
    var result = end.cards ? [miss.length ? miss.length + " missed" : "None missed", end.redos ? KOS.ui.plural(end.redos, "question redone", "questions redone") : null].filter(Boolean).join(" · ")
      : "Marked and back on the schedule";
    return KOS.ui.finished({
      kicker: kicker, title: end.cards ? KOS.ui.plural(end.cards, "card reviewed", "cards reviewed") : KOS.ui.plural(end.redos, "question redone", "questions redone"),
      result: result, award: a, why: end.cards ? null : "Redo items are practice, so nothing was paid.",
      facts: [end.secs ? { k: "Time", v: end.secs < 60 ? end.secs + " sec" : Math.round(end.secs / 60) + " min" } : null,
        left ? { k: "Still to review", v: KOS.ui.num(left) } : null].filter(Boolean),
      missed: miss.map(function (c) {
        var rich = KOS.content.isBlockText(c.q);
        return { html: KOS.content.inline(rich ? String(c.q).split(/\n+/)[0].replace(/```.*$/, "").trim() || "Question" : c.q), sub: topicTitle(c.sid, c.ref), when: backOn(c) };
      }),
      practise: miss.length ? { label: miss.length === 1 ? "Practise the one missed" : "Practise the " + miss.length + " missed", run: end.practise } : null,
      next: nextUp(), back: { label: "Back to the queue", go: function () { KOS.show("review", { tab: "due" }); } },
      undo: end.undo, returnFocus: end.card, onClose: end.hold()
    });
  }

  /* one review run over the queue (or part of it) */
  function runSession(main, run, due) {
    var plan = run === "catchup" ? KOS.catchup.status(null, due) : null, ending = null;
    var cards = cardsFor(run, due);
    var sa = run.indexOf("scope:") === 0 && KOS.exams ? KOS.exams.get(run.slice(6)) : null;
    var what = run === "all" ? "the whole queue"
      : run === "catchup" ? "today's share of the catch-up"
      : run === "overdue" ? "overdue cards"
      : run === "cards" ? "flashcards"
      : run === "redo" ? "redo items"
      : sa ? "cram: " + sa.title + ", weakest first"
      : run.indexOf("cards:") === 0 ? "the drill's misses"
      : topicTitle(run.split(":")[0], run.slice(run.indexOf(":") + 1));
    var runTitle = !cards.length ? what
      : run === "cards" ? KOS.ui.plural(cards.length, "flashcard", "flashcards")
      : run === "redo" ? KOS.ui.plural(cards.length, "question to redo", "questions to redo")
      : run === "overdue" ? KOS.ui.plural(cards.length, "overdue card", "overdue cards")
      : KOS.ui.plural(cards.length, "card", "cards") + " · " + what;
    main.appendChild(el("div", { class: "k-rv-runhead" }, [
      el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "review.back", text: "← Queue", onclick: function () { KOS.show("review", { tab: "due" }); } }),
      el("span", { class: "k-rv-runwhat", "data-ui": "review.runwhat", text: runTitle })
    ]));
    if (!cards.length) {
      if (run === "catchup" && due.length) {
        var on = KOS.catchup.status(null, due);
        var over = KOS.ui.emptyState({ compact: true, mark: "澄", title: on ? "Today's share is done" : "No catch-up plan is running",
          body: due.length + (due.length === 1 ? " card is" : " cards are") + " still due" + (on && on.daysLeft > 1 ? ", spread over the days left." : "."),
          action: el("button", { type: "button", class: "k-btn", "data-ui": "review.catchup-rest", text: "Review all " + due.length, onclick: function () { KOS.show("review", { tab: "due", run: "all" }); } }) });
        over.setAttribute("data-ui", (over.getAttribute("data-ui") || "") + " review.catchup-over");
        main.appendChild(over);
        return;
      }
      var clr = KOS.ui.emptyState({ compact: true, mark: "澄", title: "Queue clear",
        body: "Nothing is due — cards come back here when their recall dips to your target.", action: nextStep() });
      clr.setAttribute("data-ui", (clr.getAttribute("data-ui") || "") + " review.due-clear");
      main.appendChild(clr);
      return;
    }
    var holder = el("div", { class: "k-fc", "data-ui": "fc.wrap" });
    main.appendChild(holder);
    /* ST-30: the run names what it reviewed — a single subject (and topic) as the entry's own,
       a mixed run its topics as `refs` — so the subject's streak, a topic's sessions and
       per-subject time see the reviews (sessions.parts) */
    var sids = [], refs = [];
    cards.forEach(function (c) {
      if (!c.sid || !c.ref || (KOS.srs.PERSONAL_SID && c.sid === KOS.srs.PERSONAL_SID)) return;
      if (sids.indexOf(c.sid) < 0) sids.push(c.sid);
      var k = c.sid + ":" + c.ref; if (refs.indexOf(k) < 0) refs.push(k);
    });
    var oneSid = sids.length === 1 && cards.every(function (c) { return c.sid === sids[0]; }) ? sids[0] : null;
    KOS.flashcards.session(holder, cards, {
      type: "due-review",
      sid: oneSid, ref: oneSid && refs.length === 1 ? refs[0].slice(oneSid.length + 1) : null,
      refs: refs.length > 1 ? refs : null, noTally: true,
      /* a mixed run also counts its cards per subject (metrics.bySubject),
         so each subject's review goals see them (rm:due-subject) */
      split: !oneSid,
      runKey: "due:" + run,
      showTopic: true,
      /* 213: Restart asked rated cards again and moved their dates a second
         time; the misses come back as practice instead */
      noRestart: true, practiseMissed: true, saysPay: true,
      onFinish: function (end) {
        setTimeout(function () { if (KOS.refreshHUD) KOS.refreshHUD(); }, 50);
        KOS.refreshRailCounters();
        ending = openEnding(end, plan ? "Day " + plan.day + " of " + plan.days : sa || run.indexOf(":") !== -1 ? what.charAt(0).toUpperCase() + what.slice(1) : null);
      },
      onUndo: function () { KOS.refreshRailCounters(); if (ending) ending.remove(); },
      onUndoGone: function () { if (ending) ending.undoGone(); }
    });
  }

  /* ---------------- the Personal Deck (Build 3c) ----------------
     Cards in the reserved "personal" bucket — created from VN quotes (ref
     "vn") or by hand — with no curriculum subject forced onto them. The
     standard flashcards mount does everything (study + manage + metrics);
     this view just picks the sub-deck. */
  KOS.views.personaldeck = function (main, arg) {
    KOS.shell.tree("none");
    main.appendChild(KOS.ui.pageHeader({ kicker: "句 · The commonplace book", title: "Personal Deck",
      sub: "Cards without a curriculum home — kept quotes and anything you add here.",
      actions: [
        el("button", { type: "button", class: "k-btn", text: "← Review", onclick: function () { KOS.show("review", { tab: "due" }); } }),
        el("button", { type: "button", class: "k-btn", text: "選 Visual Novels", onclick: function () { KOS.show("vn"); } })
      ] }));

    /* 254: one deck a subject, by name; the cards inside keep their own refs */
    var decksBy = {};
    KOS.srs.personalRefs().forEach(function (r) {
      var k = deckOf(r.ref), d = decksBy[k] = decksBy[k] || { ref: k, refs: [], count: 0 };
      d.refs.push(r.ref); d.count += r.count;
    });
    var refs = Object.keys(decksBy).map(function (k) { return decksBy[k]; });
    var emptyAll = !refs.length;
    if (emptyAll) refs = [{ ref: "general", refs: ["general"], count: 0 }];   // the manage tab can still create the first card

    /* 256: deck choices for adding a card (existing decks, plus defaults) */
    var seenDeck = {}, deckChoices = [];
    refs.forEach(function (r) { if (!seenDeck[r.ref]) { seenDeck[r.ref] = true; deckChoices.push({ ref: r.ref, label: deckName(r.ref) }); } });
    ["general", "vn"].forEach(function (k) { if (!seenDeck[k]) { seenDeck[k] = true; deckChoices.push({ ref: k, label: deckName(k) }); } });

    /* { deck } opens that deck first (the Error Log's link to its card) */
    var at = Math.max(0, refs.findIndex(function (r) { return arg && r.ref === arg.deck; }));
    var body = el("div", {});
    if (refs.length > 1) {
      var decks = KOS.ui.tabs(refs.map(function (r, i) {
        return { label: deckName(r.ref) + " (" + r.count + ")", active: i === at, onSelect: function (ev) {
          decks.querySelectorAll("[data-ui~='ui.tab']").forEach(function (b) {
            var on = b === ev.currentTarget;
            KOS.ui.state(b, "active", on); b.setAttribute("aria-selected", String(on));
          });
          mountRef(r);
        } };
      }), { variant: "workspace", label: "Personal decks" });
      main.appendChild(decks);
    }
    main.appendChild(body);
    function mountRef(d) {
      body.innerHTML = "";
      var inner = el("div", { "data-ui": "fc.wrap" });
      body.appendChild(inner);
      var mOpts = {
        decks: deckChoices,
        openFormWhenEmpty: emptyAll,
        onDeckSaved: function (targetRef) { KOS.show("personaldeck", { deck: targetRef }); }
      };
      if (!(d.refs.length === 1 && d.refs[0] === d.ref)) {
        mOpts.cards = function () {
          return KOS.srs.personalRefs().filter(function (r) { return deckOf(r.ref) === d.ref; })
            .reduce(function (a, r) { return a.concat(KOS.srs.cardsFor(KOS.srs.PERSONAL_SID, r.ref)); }, []);
        };
      }
      KOS.flashcards.mount(inner, KOS.srs.PERSONAL_SID, d.ref, mOpts);
    }
    mountRef(refs[at]);
  };
})();

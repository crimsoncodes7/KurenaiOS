/* Kurenai OS — modules/mind.js
   Mind's own pages (roadmap 5.9, design turn 32):
     KOS.mindDesk(main)          32a  the subject desk, built like the Code and Japanese desks
     #/mind/path                 32c  Foundation · Psychology · Philosophy · Crossings, every path and unit
     #/mind/journal              32n  the Journal: five kinds, filters, the Big Question thread, export
     #/mind/positions            32k  every position and version, the belief timeline, revisits, tensions
     #/mind/bayes                32w  the Bayes box (mindlab.js), also on the desk once Mind is begun
     #/mind/memory[/<lab>]       32v  the memory labs, tried on yourself (mindself.js), beside the Bayes box on the desk
     #/mind/daily                32z  the Daily 15: reviews · one sitting · one question (phone first)
     KOS.mindPages.checkpoint    32y  a unit's checkpoint, on its lesson's page
   The lesson is the shared topic page (hub.js + mindtopic.js). Pages read through KOS.mind and
   KOS.mindJournal; the only writes are the learner's own answers. A render writes nothing.     */
(function () {
  "use strict";
  var el = KOS.ui.el;
  var SID = "mind";
  var DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function M() { return KOS.mind; }
  function UI() { return KOS.mindUI; }
  function J() { return KOS.mindJournal; }
  function announce(m) { if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce(m); }
  function today() { return KOS.srs.todayISO(); }
  function dayLabel(iso) { var d = new Date(iso + "T12:00:00"); return DOW[d.getDay()] + " " + d.getDate() + " " + MON[d.getMonth()]; }
  function when(ts) {
    var d = new Date(ts), t = new Date(today() + "T12:00:00"), diff = Math.round((t - new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12)) / 864e5);
    return diff === 0 ? "Today" : diff === 1 ? "Yesterday" : diff < 7 ? DOW[d.getDay()] + " " + d.getDate() + " " + MON[d.getMonth()] : d.getDate() + " " + MON[d.getMonth()];
  }
  function hm(mins) { mins = Math.round(mins || 0); var h = Math.floor(mins / 60), m = mins % 60; return h ? h + " h " + (m < 10 ? "0" : "") + m : m + " m"; }
  function capture(o) { var again = KOS.view.redrawIfStill(); KOS.mindRun.capture(Object.assign({ onDone: again }, o || {})); }
  function shellActions() {
    KOS.shell.actions([
      el("button", { type: "button", class: "k-btn", "data-ui": "mind.capture", text: "+ Capture", onclick: function () { capture(); } }),
      el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Start focus", onclick: function () { KOS.show("focus", { subject: SID }); } })
    ]);
  }
  function journalRow(o) {
    return el("button", { type: "button", class: "k-mind-jrow", "data-ui": "mind.journal-row", onclick: o.go }, [
      UI().kind(o.kind, { word: false }),
      el("span", { class: "k-mind-jrow-t" }, [el("b", { text: o.title }), el("small", { text: (KOS.mindJournal.LABEL[o.kind] || "") + (o.meta ? " · " + o.meta : "") })])
    ]);
  }
  function titleFromText(e) {
    if (!e || !e.text) return false;
    /* the store trims both (mindJournal.normalise), so a title cut at a space loses it on reload */
    var line = String(e.text).split("\n")[0], t = String(e.title || "").trim();
    return t === String(e.text).trim() || t === line.trim() || (line.length > 120 && t === line.slice(0, 120).trim());
  }
  function clipWords(s, max) {
    s = String(s || "").trim().replace(/\s+/g, " ");
    if (!max || s.length <= max) return s;
    var cut = s.slice(0, max);
    var sp = cut.lastIndexOf(" ");
    if (sp > Math.floor(max * 0.4)) cut = cut.slice(0, sp);
    return cut.replace(/[\s,.;:–—-]+$/, "") + "…";
  }
  function entryTitle(e, max) {
    var raw = titleFromText(e) ? String(e.text).split("\n")[0] : (e && e.title) || "";
    return clipWords(raw, max || 110);
  }
  /* the week's Big Question is the entry's first line (as Capture stores it), and the
     cards that offer it show the same words */
  function bqText(e) { return entryTitle(e, 200); }
  /* every entry the Journal lists: the store's four kinds and the positions (state.mind) */
  function allEntries() {
    var out = J().list().map(function (e) { return { kind: e.kind, id: e.id, title: entryTitle(e, 120), at: e.at, e: e }; });
    M().positions().forEach(function (p) { out.push({ kind: "position", id: "pos:" + p.lesson, title: p.q, at: p.current.at, p: p }); });
    return out.sort(function (a, b) { return b.at - a.at; });
  }

  /* ======================================================================
     32a · the subject desk
     ====================================================================== */
  KOS.mindDesk = function (main) {
    if (!J().loaded()) J().ready(function () { if (main.isConnected && KOS.store.state.ui.view === "subject") KOS.rerender(); });
    shellActions();
    var st = M().stats(), first = !M().started(), next = M().nextLesson();
    var met = M().metConcepts().length;
    /* the hero, as Code's: ring, name, the four rungs as bars, and the agreed order as its path row */
    var hero = el("section", { class: "k-subj-hero k-mind-hero", "data-ui": "study.subject-hero mind.hero", "aria-label": "Mind" }, [
      el("span", { class: "k-subj-ring", role: "img", "aria-label": st.mastery + "% mastery", style: "--p: " + st.mastery + "%" }, [
        el("span", { class: "k-subj-ring-in" }, [el("b", { text: st.mastery + "%" }), el("small", { text: "mastery" })])
      ]),
      el("div", { class: "k-subj-id" }, [
        el("div", { class: "k-kicker", text: "Subject desk" }),
        el("h1", { class: "k-subj-name", text: "Mind" }),
        el("div", { class: "k-subj-board" }, [el("span", { text: KOS_DATA.mind.board })])   // no streak of its own (decision C)
      ]),
      el("div", { class: "k-subj-papers", "data-ui": "mind.rung-bars" }, UI().RUNG.map(function (r, i) {
        var of = st.reach ? st.reach[i] : met;   // MI-03: out of the concepts that can reach it
        var pct = of ? Math.round(100 * st.rungs[i] / of) : 0;
        return el("div", { class: "k-subj-paper" }, [
          el("div", { class: "k-subj-paper-top" }, [el("b", { text: r }), el("span", { class: "k-subj-paper-note" }), el("span", { class: "k-mono", text: pct + "%" })]),
          el("span", { class: "k-bar k-bar--6", role: "img", "aria-label": r + ": " + pct + "% of your concepts that can reach it", style: "--p: " + pct + "%" }, [el("i")])
        ]);
      })),
      el("div", { class: "k-mind-hero-path" }, [orderPath()])
    ]);
    var dueN = M().due(today(), true).length;
    var side = el("div", { class: "k-subj-side k-mind-deskside" }, [first ? welcomeCard() : dailyCard(), !first && next ? continueCard(next) : null].filter(Boolean));
    if (KOS.art) KOS.art.layer(hero, "desk:" + "mind", { eager: true });
    main.appendChild(el("div", { class: "k-subj-row", "data-ui": "study.desk-top" }, [hero, side]));

    if (dueN) {
      main.appendChild(el("section", { class: "k-card k-mind-duebar", "data-ui": "mind.review-bar", "aria-label": "Mind card reviews" }, [
        el("span", { class: "k-mind-duebar-t" }, [
          el("span", { class: "k-kicker", text: "Card reviews" }),
          el("span", { class: "k-muted", text: "Review your due concept cards outside the Daily 15." })
        ]),
        el("button", { type: "button", class: "k-btn", "data-ui": "mind.review-cards",
          text: "Review my Mind cards (" + dueN + " due)",
          onclick: function () { KOS.show("mind", { page: "cards" }); } })
      ]));
    }
    var askQ = (M().peekUi().askQueue || []);
    if (askQ.length) {
      var MODES = KOS.mindRun && KOS.mindRun.MODES || [];
      var mName = function (id) { var m = MODES.filter(function (x) { return x[0] === id; })[0]; return m ? m[1] : (id || "Ask Kurenai"); };
      main.appendChild(el("section", { class: "k-card k-mind-qcard", "data-ui": "mind.ask-queue", "aria-label": "Saved to ask Kurenai" }, [
        el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Saved to ask Kurenai" }), el("span", { class: "k-card-meta", text: askQ.length + (askQ.length === 1 ? " queued" : " queued") })]),
        el("ul", { class: "k-mind-qlist" }, askQ.map(function (item, idx) {
          var c = item.concept ? M().concept(item.concept) : null;
          var label = mName(item.mode) + (c ? " · " + c.name : "") + (item.lesson ? " · " + item.lesson : "");
          return el("li", { class: "k-mind-qitem" }, [
            el("div", { class: "k-mind-qitem-t" }, [el("b", { text: label }), item.typed ? el("small", { class: "k-muted", text: "\"" + item.typed + "\"" }) : null].filter(Boolean)),
            el("div", { class: "k-mind-row" }, [
              el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "mind.ask-queue-open", disabled: navigator.onLine === false ? "" : null, text: "Review & send",
                onclick: function () { KOS.mindRun.ask({ lesson: item.lesson, concept: item.concept, mode: item.mode, typed: item.typed, queueIndex: idx }); } }),
              el("button", { type: "button", class: "k-btn k-btn--sm k-btn--quiet", "data-ui": "mind.ask-queue-drop", text: "Dismiss",
                onclick: function () { var q = M().ui().askQueue; if (Array.isArray(q)) { q.splice(idx, 1); KOS.store.save(); KOS.rerender(); } } })
            ])
          ]);
        }))
      ]));
      KOS.view.listen(main, window, "online", function () { KOS.rerender(); });
    }

    var analytics = el("section", { class: "k-card k-sa", "data-ui": "study.analytics mind.analytics", "aria-label": "Subject analytics" }, [
      el("div", { class: "k-card-head" }, [
        el("span", { class: "k-card-title", text: "Subject analytics" }), el("span", { class: "k-card-meta", text: "this subject only" }),
        el("details", { class: "k-sa-help" }, [el("summary", { class: "k-link", text: "What do these mean?" }), el("div", { class: "k-sa-help-body" }, [
          el("p", { text: "Mastery averages each lesson's evidence checks: every page read, the check passed, its written prompt done and its cards held." }),
          el("p", { text: "A concept climbs a ladder: Recall (its cards hold), Explain (an explain-back covers its key points), Apply (a scenario answered right) and Evaluate (a position with an objection answered, or a case judged from both sides). Every rung comes from evidence, never from a box you tick." })])])
      ]),
      el("div", { class: "k-sa-grid", "data-ui": "study.analytics-grid" }, [
        tile("Mastery", st.mastery + "%", false, st.mastery, "var(--subj-c)"),
        tile("Lessons", st.done + " / " + st.lessons, false, Math.round(100 * st.done / Math.max(1, st.lessons)), "var(--green)"),
        tile("Checkpoints", st.passed + " / " + st.checkpoints, !st.passed, st.passed ? Math.round(100 * st.passed / st.checkpoints) : null, "var(--mind)"),
        tile("Reviews due", String(st.due), first),
        tile("Positions", String(st.positions), !st.positions),
        tile("Concepts", String(met), !met),
        tile("Changed minds", String(st.changed), !st.changed),
        tile("This week", hm(st.weekMins), !st.weekMins, Math.min(100, Math.round(100 * st.weekMins / 105)), "var(--green)")
      ])
    ]);
    main.appendChild(el("div", { class: "k-subj-row" }, [analytics, journalCard()]));
    main.appendChild(corePath());
    if (!first) main.appendChild(labRow());
    main.appendChild(milestonesCard());
  };
  function tile(k, v, empty, pct, c) {
    var bar = pct != null && !empty;
    return el("div", { class: "k-sa-tile", "data-ui": "study.analytics-tile", "data-state": empty ? "empty" : null }, [
      el("span", { class: "k-sa-k", "data-ui": "part.label", text: k }), el("strong", { class: "k-sa-v", "data-ui": "part.value", text: empty ? "—" : v }),
      el("span", { class: "k-bar", "aria-hidden": "true", "data-state": bar ? null : "na", style: bar ? "--p: " + pct + "%; --bar-c: " + c : null }, [el("i")])
    ]);
  }
  function welcomeCard() {
    var l = M().nextLesson();
    return el("section", { class: "k-card k-mind-welcome", "data-ui": "mind.welcome", "aria-label": "Welcome to Mind" }, [
      el("span", { class: "k-kicker", text: "Welcome to Mind" }),
      el("h2", { class: "k-mind-daily-t", text: "Start with how to tell a good argument from a bad one." }),
      el("p", { class: "k-muted", text: "Fifteen minutes a day: a few cards, one sitting, one question." }),
      el("div", { class: "k-mind-row" }, [l ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "mind.begin", text: "▶ Begin " + l.id, onclick: function () { KOS.show("ref", { subject: SID, ref: l.id }); } }) : null,
        el("button", { type: "button", class: "k-btn", text: "Look around first", onclick: function () { KOS.show("mind", { page: "path" }); } })].filter(Boolean))
    ].filter(Boolean));
  }
  function dailyState() { var d = M().peekUi().daily; return d && d.day === today() ? d : null; }
  function dailyCard() {
    var p = M().planDay(), d = dailyState(), doneToday = !!(d && d.doneAt);
    var emptyExam = p.exam && !p.reviews.n, examMin = Math.max(1, p.total || 0);
    var what = emptyExam ? "Nothing due today." : p.exam ? "Reviews only until your exams end." : doneToday ? "Done · " + (d.mins || 15) + " min" :
      p.reviews.n && p.sitting ? "Reviews, then " + p.sitting.lesson + " " + M().lesson(p.sitting.lesson).pages[p.sitting.from].t.replace(/^The /, "the ") :
      p.sitting ? p.sitting.lesson + " · " + M().lesson(p.sitting.lesson).pages[p.sitting.from].t : p.reviews.n ? "Reviews, then one question" : "One question today";
    var resume = d && !d.doneAt && d.step && d.step !== "intro";
    var nx = emptyExam ? M().nextLesson() : null;
    var box = el("section", { class: "k-card k-mind-daily", "data-ui": "mind.daily", "aria-label": "Daily 15", "data-state": doneToday ? "done" : p.exam ? "exam" : null }, [
      el("div", { class: "k-mind-daily-top" }, [el("span", { class: "k-kicker", text: "Daily 15 · " + dayLabel(p.day) }),
        el("span", { class: "k-chip", style: "--chip-c: var(--mind)", text: emptyExam || !p.total ? "Nothing due" : "≈ " + Math.max(1, p.total || 0) + " min" })]),
      el("h2", { class: "k-mind-daily-t", text: what }),
      UI().strip(p, { done: d && d.parts || {}, now: resume ? d.step : null }),
      p.exam ? el("p", { class: "k-muted", text: emptyExam ? "Exam Season — your sitting keeps its place for after your exams." : "Exam Season. Your sitting keeps its place." }) : null,
      el("div", { class: "k-mind-row" }, [
        emptyExam ? el("button", { type: "button", class: "k-btn", "data-ui": "mind.daily-read-anyway", text: nx ? "Read anyway" : "Open Path",
          onclick: function () { if (nx) KOS.show("ref", { subject: SID, ref: nx.id }); else KOS.show("mind", { page: "path" }); } })
          : doneToday && !p.reviews.n ? null : el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "mind.daily-start",
          text: doneToday ? "One more card set" : resume ? "▶ Resume" : p.exam ? "▶ Reviews · " + examMin + " min" : "▶ Start", onclick: function () { KOS.show("mind", { page: "daily", mode: doneToday ? "cards" : null }); } }),
        !p.exam && !doneToday && p.reviews.n ? el("button", { type: "button", class: "k-btn", "data-ui": "mind.daily-reviews", text: "Just reviews · 5′", onclick: function () { KOS.show("mind", { page: "daily", mode: "reviews" }); } }) : null
      ].filter(Boolean)),
      navigator.onLine === false ? el("p", { class: "k-mind-offline", text: "Offline. Lessons, cards and dialogues work; Ask Kurenai waits for a connection." }) : null
    ].filter(Boolean));
    return box;
  }
  function continueCard(l) {
    var ev = M().evidence(l.id);
    return el("button", { type: "button", class: "k-card k-subj-continue k-mind-continue", "data-ui": "mind.continue", onclick: function () { KOS.show("ref", { subject: SID, ref: l.id }); } }, [
      el("span", { class: "k-kicker", text: "Continue" }),
      el("span", { class: "k-mind-continue-t" }, [el("span", { class: "k-mono", text: l.id + " " }), el("b", { text: l.title })]),
      el("span", { class: "k-bar", "aria-hidden": "true", style: "--p: " + Math.round(100 * ev.read / Math.max(1, ev.pages)) + "%; --bar-c: var(--mind)" }, [el("i")]),
      el("span", { class: "k-mind-go", "aria-hidden": "true", text: "→" })
    ]);
  }
  function journalCard() {
    var rows = allEntries().slice(0, 4);
    return el("section", { class: "k-card k-mind-jcard", "data-ui": "mind.journal-card", "aria-label": "Journal" }, [
      el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Journal" }), el("span", { class: "k-card-meta", text: "titles only" }),
        el("button", { type: "button", class: "k-link", text: "Open →", onclick: function () { KOS.show("mind", { page: "journal" }); } })]),
      rows.length ? el("div", { class: "k-mind-jlist" }, rows.map(function (r) {
        return journalRow({ kind: r.kind, title: r.title, meta: r.p ? "v" + r.p.current.n + " · " + when(r.at) : when(r.at), go: function () { KOS.show("mind", { page: r.p ? "positions" : "journal" }); } });
      })) : el("p", { class: "k-muted", text: "Nothing yet. Save an insight from any lesson, or capture one." })
    ]);
  }
  /* the agreed order as the hero's path row (Code's stage path): one stop a path, the current one lit */
  function orderPath() {
    var paths = window.KOS_MIND.PATHS, cur = M().currentUnit(), curP = cur ? M().pathOf(cur.id) : null;
    return el("ol", { class: "k-mind-order", "aria-label": "Your order" }, window.KOS_MIND.ORDER.map(function (pid) {
      var p = paths.filter(function (x) { return x.id === pid; })[0];
      var done = p.units.every(function (u) { return M().unitState(u.id).state === "done"; });
      return el("li", { "data-state": done ? "done" : curP === p ? "current" : null }, [el("span", { class: "k-mind-order-id", text: pid }), el("span", { text: p.title })]);
    }));
  }
  /* a locked unit (smoke227) opens the lock dialog instead of a lesson */
  function openLock(u, lk) { KOS.studyLock.open({ title: u.id + " " + u.title + " is locked", lock: lk }); }
  /* the core path: the units of the agreed order as Code's unit cards (ref, title, lessons, foot) */
  function corePath() {
    var units = el("div", { class: "k-units k-mind-units", "data-ui": "study.units mind.units" });
    var cur = M().currentUnit(), n = 0;
    window.KOS_MIND.ORDER.forEach(function (pid) {
      var p = window.KOS_MIND.PATHS.filter(function (x) { return x.id === pid; })[0]; if (!p) return;
      p.units.forEach(function (u) {
        n++;
        var us = M().unitState(u.id), ls = M().unitLessons(u.id), isCur = cur && cur.id === u.id, lk = us.released ? M().lock(u.id) : null;
        var card = el("button", { type: "button", class: "k-unit k-mind-unit", "data-ui": "study.unit mind.unit", "data-state": !us.released ? "later" : lk ? "locked" : isCur ? "current" : null,
          "aria-label": u.id + " " + u.title + ": " + (!us.released ? "coming later" : lk ? "locked, opens after " + lk.after : us.completed + " of " + u.n + " completed"),
          onclick: function () { if (lk) openLock(u, lk); else if (ls.length) KOS.show("ref", { subject: SID, ref: (us.next || ls[0]).id }); else KOS.show("mind", { page: "path" }); } }, [
          el("span", { class: "k-unit-ref", text: u.id }),
          el("span", { class: "k-unit-title", text: u.title }),
          el("span", { class: "k-unit-segs", "aria-hidden": "true" }, ls.map(function (l) { return el("span", { "data-state": M().completed(l.id) ? "done" : M().peek().lessons[l.id] ? "started" : null }); })),
          el("span", { class: "k-unit-foot", "data-ui": "study.unit-foot" }, !us.released ? ["Coming later"] : lk ? [KOS.studyLock.foot(lk)]
            : [el("b", { text: us.completed + " / " + u.n }), isCur && us.next ? " · " + us.next.id + " now" : " completed"])
        ]);
        if (isCur) KOS.ui.state(card, "current", true);
        units.appendChild(card);
      });
    });
    return el("section", { class: "k-subj-units k-mind-core", "aria-labelledby": "k-mind-core-h" }, [
      el("div", { class: "k-sectionhead" }, [el("h2", { id: "k-mind-core-h", text: "Core path" }), el("span", { class: "k-sectionhead-sub", text: window.KOS_MIND.ORDER.length + " paths · " + n + " units" }),
        el("div", { class: "k-sectionhead-actions" }, [el("button", { type: "button", class: "k-link", text: "All paths ›", onclick: function () { KOS.show("mind", { page: "path" }); } })])]),
      KOS.ui.scroller(units, { label: "Units", prevLabel: "Scroll to earlier units", nextLabel: "Scroll to later units" })
    ]);
  }

  /* Mind's labs, on the desk once Mind is begun: never locked, and nothing in them counts */
  function labRow() {
    function lab(page, hook, t, say) {
      return el("section", { class: "k-card k-mind-duebar", "data-ui": hook + "-row", "aria-label": "Lab: " + t }, [
        el("span", { class: "k-mind-duebar-t" }, [el("span", { class: "k-kicker", text: "Lab" }), el("b", { text: t }), el("span", { class: "k-muted", text: say })]),
        el("button", { type: "button", class: "k-btn", "data-ui": hook + "-go", "aria-label": "Open the lab: " + t, text: "Open the lab", onclick: function () { KOS.show("mind", { page: page }); } })
      ]);
    }
    return el("div", { class: "k-mind-labs" }, [
      lab("bayes", "mind.lab", "The Bayes box", "Drag a base rate and a test's mistakes, and watch 1,000 people."),
      lab("memory", "mind.memory", "Memory labs", "Fifteen words, a scene to remember, and your own review log.")
    ]);
  }

  function milestonesCard() {
    var ms = M().milestones();
    return el("section", { class: "k-card k-mind-miles", "data-ui": "mind.milestones", "aria-label": "Milestones" }, [
      el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Milestones" })]),
      el("ul", { class: "k-mind-mlist k-mind-mrow" }, ms.map(function (m) {
        return el("li", { "data-state": m.at ? "done" : null }, [el("span", { "aria-hidden": "true", text: m.at ? "✓" : "○" }), el("span", { text: m.title }),
          el("small", { class: "k-mono", text: m.at ? when(m.at) : m.of ? m.of[0] + " of " + m.of[1] : "" })]);
      }))
    ]);
  }



  /* ======================================================================
     the pages: #/mind/<page>
     ====================================================================== */
  function redirectMind(badPage, targetArg, msg) {
    if (KOS.ui && KOS.ui.toast) KOS.ui.toast(msg || "That Mind page was not found.");
    Promise.resolve().then(function () {
      var cur = KOS.currentNav && KOS.currentNav();
      if (cur && cur.viewId === "mind" && cur.arg && (cur.arg.page || "path") === badPage) {
        KOS.show("mind", targetArg, { _nav: true, _route: true });
      }
    });
  }
  KOS.views.mind = function (main, arg) {
    arg = arg || {};
    var page = arg.page || "path";
    if (!KOS_DATA.mind) { KOS.show("subject", "compsci"); return; }
    if (!J().loaded()) { J().ready(function () { if (main.isConnected) KOS.rerender(); }); }
    main.style.setProperty("--subj-c", "var(--mind)");
    KOS.shell.tree("none");   // the inner pages have no spine; a lesson page brings it back
    if (page === "daily") return daily(main, arg);
    if (page === "cards") return cardsPage(main);
    shellActions();
    if (page === "journal") return journal(main, arg);
    if (page === "positions") return positionsPage(main);
    if (page === "bayes") return KOS.mindLab.page(main, arg);
    if (page === "memory") return KOS.mindSelf.page(main, arg);
    if (page !== "path") { redirectMind(page, { page: "path" }, "That Mind page was not found."); return; }
    return pathPage(main);
  };

  /* ---------------- 32c · the path: every header, its paths as equal cards ---------------- */
  function pathPage(main) {
    main.appendChild(KOS.ui.pageHeader({ kicker: "Mind", title: "Path" }));
    var cur = M().currentUnit();
    function unitRow(u) {
      var us = M().unitState(u.id), ls = M().unitLessons(u.id), isCur = cur && cur.id === u.id, lk = ls.length ? M().lock(u.id) : null;
      return el("button", { type: "button", class: "k-mind-urow", "data-ui": "mind.path-unit", "data-state": lk ? "locked" : isCur ? "current" : us.state === "done" ? "done" : !ls.length ? "later" : null,
        "aria-label": lk ? u.id + " " + u.title + ": locked, opens after " + lk.after : null,
        onclick: function () { if (lk) openLock(u, lk); else if (ls.length) KOS.show("ref", { subject: SID, ref: (us.next || ls[0]).id }); else KOS.ui.toast(u.id + " " + u.title + " comes in a later release."); } }, [
        el("span", { class: "k-mono", text: u.id }),
        el("b", { class: "k-mind-urow-t", text: u.title }),
        lk ? el("small", {}, [KOS.studyLock.foot(lk)]) : ls.length ? el("small", { class: "k-mono", text: us.completed + " / " + u.n }) : null
      ]);
    }
    function pathCard(p, wide) {
      var crossing = p.header === "crossings", body = [];
      if (crossing) {
        var ls = M().unitLessons(p.units[0].id);
        body.push(el("p", { class: "k-mind-pgist", text: p.gist }));
        body.push(el("ul", { class: "k-mind-sides" }, (p.sides || []).map(function (sid) {
          var sp = window.KOS_MIND.PATHS.filter(function (x) { return x.id === sid; })[0];
          var done = sp ? sp.units.some(function (u) { return M().unitState(u.id).state === "done"; }) : false;   /* a unit on each side opens it (smoke227) */
          return el("li", { "data-state": done ? "done" : null }, [el("span", { "aria-hidden": "true", text: done ? "✓" : "○" }), sp ? sp.id + " " + sp.title : "CS Computer Science"]);
        })));
        var xl = ls.length ? M().lock(p.units[0].id) : null;
        if (ls.length) body.push(el("button", { type: "button", class: xl ? "k-mind-xlock" : "k-btn k-btn--sm", "data-ui": "mind.start-crossing", "data-state": xl ? "locked" : null,
          "aria-label": xl ? p.id + " " + p.title + ": locked, opens after " + xl.after : null, text: xl ? null : "Start",
          onclick: function () { if (xl) openLock(p.units[0], xl); else { announce("Starting " + p.id + ". It builds on " + (p.sides || []).join(" and ") + "."); KOS.show("ref", { subject: SID, ref: ls[0].id }); } } }, xl ? [KOS.studyLock.foot(xl)] : []));
      } else body = wide ? [el("div", { class: "k-mind-ulist" }, p.units.map(unitRow))] : p.units.map(unitRow);
      return el("section", { class: "k-card k-mind-pcard", "data-ui": "mind.path-card", "data-layout": wide ? "wide" : null, "aria-label": p.id + " " + p.title }, [
        el("div", { class: "k-mind-pcard-h" }, [el("span", { class: "k-mind-pid", text: p.id }), el("b", { text: p.title })])
      ].concat(body));
    }
    (window.KOS_MIND.HEADERS || []).forEach(function (h) {
      var all = window.KOS_MIND.PATHS.filter(function (p) { return p.header === h.id; });
      /* a path with no units written yet is named on the section line, not drawn as an empty card */
      var ps = all.filter(function (p) { return p.units.length; }), later = all.filter(function (p) { return !p.units.length; });
      var countText = all.length + (all.length === 1 ? " path" : " paths") + (later.length ? " · " + later.map(function (p) { return p.id + " " + p.title; }).join(", ") + " later" : "");
      main.appendChild(el("section", { class: "k-mind-hsec", "aria-labelledby": "mind-h-" + h.id }, [
        el("div", { class: "k-sectionhead" }, [
          el("h2", { id: "mind-h-" + h.id, text: h.name }),
          h.purpose ? el("span", { class: "k-sectionhead-sub", "data-ui": "mind.path-purpose", text: h.purpose }) : null,
          el("span", { class: "k-sectionhead-actions k-sectionhead-sub", text: countText })
        ].filter(Boolean)),
        el("div", { class: "k-mind-pgrid" }, ps.map(function (p) { return pathCard(p, ps.length === 1); }))
      ]));
    });
    /* credits, as Japanese's licences page gives them */
    main.appendChild(el("p", { class: "k-mind-credits k-muted", "data-ui": "mind.credits" }, [el("b", { text: "Credits · " }),
      "Kurenai, Ren, the backgrounds and the philosopher cards are original to this app and AI-assisted: made with Gemini, and one card (Simone de Beauvoir) with ChatGPT."]));
  }

  /* ---------------- 32n · the Journal ---------------- */
  function journal(main, arg) {
    var ui = M().ui(), f = ui.jf = ui.jf && typeof ui.jf === "object" ? ui.jf : {};
    var q = f.q || "";
    main.appendChild(KOS.ui.pageHeader({ kicker: "Mind", title: "Journal" }));   // + Capture rides the header's actions
    var rows = allEntries(), counts = { all: rows.length };
    rows.forEach(function (r) { counts[r.kind] = (counts[r.kind] || 0) + 1; });
    var kinds = el("div", { class: "k-mind-kinds", role: "group", "aria-label": "Kind" }, [["all", "All"]].concat(Object.keys(UI().KINDS).map(function (k) { return [k, UI().KINDS[k][1]]; })).map(function (k) {
      return el("button", { type: "button", class: "k-mind-kindpick", "aria-pressed": String((f.kind || "all") === k[0]), onclick: function () { f.kind = k[0]; KOS.store.save(); KOS.rerender(); announce((counts[k[0]] || 0) + " entries, " + k[1] + "."); } },
        [k[0] === "all" ? "All" : UI().kind(k[0]), counts[k[0]] ? el("span", { class: "k-mono", text: " · " + counts[k[0]] }) : null].filter(Boolean));
    }));
    var concepts = M().metConcepts();
    var csel = el("select", { class: "k-mind-select", "aria-label": "Concept", onchange: function () { f.concept = csel.value || null; KOS.store.save(); KOS.rerender(); } },
      [el("option", { value: "", text: "Concept: any" })].concat(concepts.map(function (c) { return el("option", { value: c, text: M().concept(c).name }); })));
    csel.value = f.concept || "";
    var month = el("button", { type: "button", class: "k-btn k-btn--sm", "aria-pressed": String(!!f.month), text: "This month", onclick: function () { f.month = !f.month; KOS.store.save(); KOS.rerender(); } });
    var search = el("input", { type: "search", class: "k-mind-input", placeholder: "Search the Journal", "aria-label": "Search the Journal", value: q,
      oninput: KOS.ui.debounce(function () { f.q = search.value; KOS.store.save(); paintList(); }, 200) });
    main.appendChild(el("div", { class: "k-mind-jtools" }, [kinds, el("div", { class: "k-mind-row" }, [csel, month, search])]));
    var list = el("div", { class: "k-mind-jentries", "data-ui": "mind.journal-list" });
    function paintList() {
      var now = new Date(), m0 = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
      var shown = rows.filter(function (r) {
        if (f.kind && f.kind !== "all" && r.kind !== f.kind) return false;
        if (f.month && r.at < m0) return false;
        if (f.concept) { var cs = r.e ? r.e.concepts : (M().lesson(r.p.lesson).concepts || []); if (cs.indexOf(f.concept) < 0) return false; }
        return true;
      });
      if (f.q) { var hits = J().search(f.q, shown.filter(function (r) { return r.e; }).map(function (r) { return r.e; })).map(function (e) { return e.id; });
        shown = shown.filter(function (r) { return r.e ? hits.indexOf(r.id) >= 0 : r.title.toLowerCase().indexOf(f.q.toLowerCase()) >= 0; }); }
      list.innerHTML = "";
      if (!rows.length) {
        list.appendChild(KOS.ui.emptyState({ mark: "✦", title: "Nothing here yet.", body: "Save an insight from any lesson, keep a quote, or capture a question on the bus. It is private: only you read it.",
          action: el("button", { type: "button", class: "k-btn", text: "+ New entry", onclick: function () { capture(); } }) }));
        return;
      }
      if (!shown.length) { list.appendChild(el("p", { class: "k-muted", text: "No entries match." })); return; }
      shown.forEach(function (r) { list.appendChild(entryCard(r)); });
    }
    paintList();
    var side = el("div", { class: "k-mind-jside" }, [bqCard(), exportCard()]);
    main.appendChild(el("div", { class: "k-mind-jgrid" }, [list, side]));
    if (arg.id) setTimeout(function () { var n = list.querySelector("[data-id='" + arg.id + "']"); if (n && n.scrollIntoView) { n.scrollIntoView({ block: "center", behavior: KOS.ui.scrollBehavior() }); n.focus(); } }, 50);
  }
  function entryCard(r) {
    var C = function (id) { var c = M().concept(id); return c ? el("span", { class: "k-chip", text: c.name }) : null; };
    if (r.p) {
      var p = r.p, v = p.current;
      return el("article", { class: "k-card k-mind-entry", "data-id": r.id, tabindex: "-1", "data-kind": "position" }, [
        el("div", { class: "k-mind-entry-h" }, [UI().kind("position"), el("small", { class: "k-mono k-muted", text: "v" + v.n + " · " + v.conf + "% · " + when(v.at) })]),
        el("b", { class: "k-mind-entry-t", text: p.q }),
        el("p", { class: "k-mind-entry-x", text: p.options[v.answer] + (v.reason ? ": \"" + v.reason + "\"" : "") }),
        el("div", { class: "k-mind-row" }, [el("button", { type: "button", class: "k-btn k-btn--sm", text: "Versions", onclick: function () { KOS.show("mind", { page: "positions" }); } })])
      ]);
    }
    var e = r.e;
    var fromText = e.kind !== "quote" && titleFromText(e);
    return el("article", { class: "k-card k-mind-entry", "data-id": e.id, tabindex: "-1", "data-kind": e.kind }, [
      el("div", { class: "k-mind-entry-h" }, [UI().kind(e.kind), el("small", { class: "k-mono k-muted", text: when(e.at) + (e.src && e.src.kind === "stories" ? " · For your stories" : e.src && e.src.kind === "dialogue" ? " · a dialogue" : e.src && e.src.kind === "kurenai" ? " · Ask Kurenai" : "") })]),
      e.kind === "quote" ? el("blockquote", { class: "k-mind-read", text: e.text })
        : fromText && e.text !== e.title ? null
        : el("b", { class: "k-mind-entry-t", text: fromText ? e.text : e.title }),
      e.kind === "quote" && e.source ? el("small", { class: "k-muted", text: "— " + e.source })
        : e.kind !== "quote" && e.text && (!fromText || e.text !== e.title) ? el("p", { class: "k-mind-entry-x", text: e.text }) : null,
      e.concepts.length || e.lesson ? el("div", { class: "k-mind-chips" }, e.concepts.map(C).filter(Boolean).concat(e.lesson ? [el("span", { class: "k-chip k-mono", text: e.lesson })] : [])) : null,
      el("div", { class: "k-mind-row" }, [
        e.kind === "question" ? el("button", { type: "button", class: "k-btn k-btn--sm", text: "Make it the Big Question", onclick: function () { M().setBq(bqText(e), e.id); announce("This week's Big Question is set."); KOS.rerender(); } }) : null,
        el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "mind.entry-edit", text: "Edit", onclick: function () { KOS.mindRun.capture({ entry: e, onDone: function () { KOS.rerender(); } }); } }),
        el("button", { type: "button", class: "k-btn k-btn--sm", text: "Ask Kurenai", onclick: function () { KOS.mindRun.ask({ concept: e.concepts[0], lesson: e.lesson, typed: entryTitle(e, 160) }); } }),
        el("button", { type: "button", class: "k-btn k-btn--sm k-btn--quiet", text: "Delete", onclick: function () {
          KOS.ui.confirm({ title: "Delete this entry?", body: "It leaves this device and your other devices. This can't be undone.", danger: true, confirm: "Delete" }, function () { J().remove(e.id, function () { KOS.rerender(); }); });
        } })
      ].filter(Boolean))
    ].filter(Boolean));
  }
  function bqCard() {
    var b = M().bq(), day = new Date(today() + "T12:00:00").getDay();
    var box = el("section", { class: "k-card k-mind-bq", "data-ui": "mind.big-question", "aria-label": "Big Question" }, [
      el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Big Question" }), el("span", { class: "k-card-meta", text: "this week" })])]);
    if (!b || !b.q) {
      var qs = J().list().filter(function (e) { return e.kind === "question"; });
      box.appendChild(el("p", { class: "k-muted", text: qs.length ? "Pick one of your Questions for the week." : "Capture a Question to start one." }));
      if (qs.length) {
        box.appendChild(el("p", { class: "k-mind-bq-pick", text: bqText(qs[0]) }));
        box.appendChild(el("button", { type: "button", class: "k-btn k-btn--sm", text: "Use this one", onclick: function () { M().setBq(bqText(qs[0]), qs[0].id); KOS.rerender(); } }));
      }
      return box;
    }
    box.appendChild(el("b", { class: "k-mind-entry-t", text: b.q }));
    var lines = b.lines || {};
    box.appendChild(el("ul", { class: "k-mind-bqlines" }, Object.keys(lines).sort().map(function (d) { return el("li", {}, [el("small", { class: "k-mono", text: DOW[new Date(d + "T12:00:00").getDay()] }), el("span", { text: "• " + lines[d] })]); })));
    if (b.closedAt) { box.appendChild(el("p", { class: "k-muted", text: "Closed: " + b.synth.join(" · ") })); return box; }
    if (day === 0) {
      box.appendChild(el("p", { class: "k-muted", text: "Sunday · close the thread: a few bullets on where you got to. About 3 minutes." }));
      box.appendChild(el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Close the thread", onclick: function () { closeBq(b); } }));
    } else {
      var inp = el("input", { type: "text", class: "k-mind-input", placeholder: "+ Add today's line", "aria-label": "Today's line", onkeydown: function (e) { if (e.key === "Enter" && inp.value.trim()) { M().addBqLine(inp.value); KOS.rerender(); } } });
      inp.value = lines[today()] || "";
      box.appendChild(inp);
    }
    return box;
  }
  function closeBq(b) {
    var val = [];
    var bb = UI().bullets({ label: "Your synthesis", onChange: function (v) { val = v; } });
    var sh = UI().sheet({ kicker: "Sunday synthesis", title: b.q, body: [el("p", { class: "k-muted", text: "Your lines are on the card. A few bullets: where did you get to?" }), bb.node],
      foot: [el("button", { type: "button", class: "k-btn", text: "Later", onclick: function () { sh.close(); } }),
        el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Close the thread", onclick: function () {
          var out = M().closeBq(bb.value()); if (!out) return;
          J().add({ kind: "reflection", title: "Big Question: " + b.q, text: Object.keys(b.lines || {}).sort().map(function (d) { return "• " + b.lines[d]; }).concat(["", "Where I got to:"]).concat(out.synth.map(function (s) { return "• " + s; })).join("\n"), src: { kind: "bq", ref: M().weekOf() } });
          sh.close(); announce("Thread closed and saved."); KOS.rerender(); } })] });
    setTimeout(bb.focus, 30);
  }
  function exportCard() {
    var concepts = M().metConcepts();
    var sel = el("select", { class: "k-mind-select", "aria-label": "What to export" }, [el("option", { value: "", text: "Everything" })]
      .concat(concepts.map(function (c) { return el("option", { value: c, text: M().concept(c).name }); })));
    return el("section", { class: "k-card k-mind-export", "data-ui": "mind.export", "aria-label": "Commonplace book" }, [
      el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Commonplace book" }), el("span", { class: "k-card-meta", text: "Markdown" })]),
      el("div", { class: "k-mind-exportrow" }, [sel,
        el("button", { type: "button", class: "k-btn k-btn--sm", text: "↓ Export", onclick: function () {
          download(sel.value ? J().markdown({ concept: sel.value }) : J().markdown(), sel.value ? "commonplace-" + sel.value + ".md" : "commonplace-book.md"); } })])
    ]);
  }
  function download(text, name) {
    var blob = new Blob([text], { type: "text/markdown" }), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  }

  /* ---------------- 32k–32l · positions ---------------- */
  function positionsPage(main) {
    main.appendChild(KOS.ui.pageHeader({ kicker: "Mind", title: "Positions" }));
    var ps = M().positions(), rv = M().revisitsDue(), tn = M().tensionsDue();
    var col = el("div", { class: "k-mind-poscol" });
    rv.forEach(function (p) { col.appendChild(KOS.mindRun.revisitCard(p.lesson, { onDone: function () { KOS.rerender(); } })); });
    tn.forEach(function (t) { col.appendChild(tensionCard(t)); });
    if (!ps.length) {
      var nx = M().lessons().filter(function (l) { return l.kind === "contested" && !M().promptDone(l.id); })[0];
      var nextL = M().nextLesson();
      var startFirst = !!(nx && nextL && nextL.id !== nx.id);
      var target = startFirst ? nextL : nx;
      var body = startFirst
        ? "Your first position comes in " + nx.id + ". " + (M().started() ? "Continue with " : "Start with ") + nextL.id + "."
        : "Your positions appear here after a contested lesson." + (nx ? " " + nx.id + " is the next one." : "");
      col.appendChild(KOS.ui.emptyState({ mark: "◆", title: "No positions yet", body: body,
        action: target ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary",
          text: (startFirst && !M().started() ? "Start " : "Open ") + target.id,
          onclick: function () { KOS.show("ref", { subject: SID, ref: target.id }); } }) : null }));
      main.appendChild(col);
      return;
    }
    var days = {}; ps.forEach(function (p) { p.versions.forEach(function (v) { days[v.day] = 1; }); });
    if (Object.keys(days).length >= 2) col.appendChild(timeline(ps));   // a timeline needs time to show (invariant 76)
    col.appendChild(el("div", { class: "k-mind-vgrid" }, ps.map(versionsCard)));
    main.appendChild(col);
  }
  function versionsCard(p) {
    var revText = p.retiredAt ? "Retired · " + when(p.retiredAt)
      : p.revisit && p.revisit.due ? "Comes back on " + dayLabel(p.revisit.due) + " · revisit " + ((p.revisit.stage || 0) + 1) + " of 3"
      : "All 3 revisits kept";
    return el("section", { class: "k-card k-mind-versions", "data-ui": "mind.versions", "aria-label": p.q, "data-state": p.retiredAt ? "retired" : null }, [
      el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: p.q }), el("span", { class: "k-card-meta k-mono", text: p.lesson }),
        el("div", { class: "k-mind-row" }, [
          el("button", { type: "button", class: "k-btn k-btn--sm", text: "Revise", onclick: function () { KOS.mindRun.position(p.lesson, { revise: true, onDone: function () { KOS.rerender(); } }); } }),
          !p.retiredAt ? el("button", { type: "button", class: "k-btn k-btn--sm k-btn--quiet", "data-ui": "mind.position-retire", text: "Retire", onclick: function () {
            var raw = KOS.store.state.mind && KOS.store.state.mind.positions && KOS.store.state.mind.positions[p.lesson];
            var prev = raw ? { revisit: raw.revisit ? Object.assign({}, raw.revisit) : null, retiredAt: raw.retiredAt || null } : null;
            M().retirePosition(p.lesson); KOS.rerender();
            KOS.ui.toast("Position retired.", false, { label: "Undo", run: function () {
              var r = KOS.store.state.mind && KOS.store.state.mind.positions && KOS.store.state.mind.positions[p.lesson];
              if (r && prev) { r.revisit = prev.revisit; r.retiredAt = prev.retiredAt; KOS.store.save(); KOS.rerender(); }
            } });
          } }) : null
        ].filter(Boolean))]),
      el("small", { class: "k-muted", "data-ui": "mind.position-revisit", text: revText }),
      el("ol", { class: "k-mind-vlist", reversed: "" }, p.versions.slice().reverse().map(function (v, i) {
        return el("li", { "data-state": i === 0 ? (p.retiredAt ? "retired" : "current") : null }, [
          el("div", { class: "k-mind-vrow" }, [el("span", { class: "k-mono", text: "v" + v.n }), el("span", { class: "k-mono k-muted", text: when(v.at) }), el("b", { text: p.options[v.answer] }), el("span", { class: "k-mono", text: v.conf + "%" }),
            i === 0 ? el("small", { class: "k-chip", text: p.retiredAt ? "retired" : "current" }) : null].filter(Boolean)),
          v.reason ? el("p", { class: "k-mind-entry-x", text: v.reason }) : null,
          v.changed ? el("p", { class: "k-muted" }, [el("b", { text: "What changed my mind · " }), v.changed]) : null,
          v.objection ? el("p", { class: "k-muted" }, [el("b", { text: "Objection · " }), v.objection, v.reply ? el("span", {}, [el("br"), el("b", { text: "Reply · " }), v.reply]) : null].filter(Boolean)) : null
        ].filter(Boolean));
      }))
    ]);
  }
  /* the belief timeline: one lane a position, a dot a version (size = confidence), a hollow ring
     where the answer changed. The SVG is one image; the cards beneath are the real control. */
  function timeline(ps) {
    var NS = "http://www.w3.org/2000/svg";
    function s(tag, a) { var n = document.createElementNS(NS, tag); Object.keys(a || {}).forEach(function (k) { n.setAttribute(k, a[k]); }); return n; }
    var all = []; ps.forEach(function (p) { p.versions.forEach(function (v) { all.push(v.at); }); });
    var t0 = Math.min.apply(null, all), t1 = Math.max(Date.now(), Math.max.apply(null, all)), span = Math.max(1, t1 - t0);
    var W = 800, lane = 44, H = 30 + ps.length * lane, x0 = 220, x1 = W - 24;
    var svg = s("svg", { viewBox: "0 0 " + W + " " + H, class: "k-mind-tl-svg", role: "img", "aria-label": "Belief timeline: " + ps.length + " positions, " + all.length + " versions. The cards below list every version." });
    ps.forEach(function (p, i) {
      var y = 26 + i * lane;
      var label = s("text", { x: 8, y: y + 4, class: "k-mind-tl-label" }); label.textContent = p.q.length > 30 ? p.q.slice(0, 29) + "…" : p.q; svg.appendChild(label);
      svg.appendChild(s("line", { x1: x0, x2: x1, y1: y, y2: y, class: "k-mind-tl-lane" }));
      p.versions.forEach(function (v, j) {
        var x = x0 + (x1 - x0) * (v.at - t0) / span, r = 4 + (v.conf - 50) / 49 * 6;
        var changedAns = j > 0 && v.answer !== p.versions[j - 1].answer;
        svg.appendChild(s("circle", { cx: x.toFixed(1), cy: y, r: r.toFixed(1), class: changedAns ? "k-mind-tl-ring" : "k-mind-tl-dot" }));
      });
    });
    return el("section", { class: "k-card k-mind-tl", "data-ui": "mind.timeline", "aria-label": "Belief timeline" }, [
      el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Belief timeline" }), el("span", { class: "k-card-meta", text: "dot size is confidence · a ring is a changed answer" })]),
      KOS.ui.scroller(el("div", { class: "k-mind-tl-wrap" }, [svg]), { label: "Belief timeline", prevLabel: "Scroll to earlier versions", nextLabel: "Scroll to later versions" })
    ]);
  }
  function tensionCard(t) {
    var la = M().lesson(t.a.lesson), lb = M().lesson(t.b.lesson);
    var box = el("section", { class: "k-card k-mind-tension", "data-ui": "mind.tension", "aria-label": "A tension between two answers" }, [
      el("span", { class: "k-kicker", text: "A tension between two answers · authored pair · not a verdict" }),
      el("div", { class: "k-mind-tpair" }, [side(t.a, la), side(t.b, lb)]),
      el("b", { class: "k-mind-entry-t", text: t.q }),
      el("div", { class: "k-mind-row" }, [
        el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Open the dialogue", onclick: function () {
          box.replaceWith(KOS.mindRun.dialogue(t.a.lesson, { tree: t.tree, onEnd: function () { M().setTension(t.id, "done"); } })); } }),
        el("button", { type: "button", class: "k-btn", text: "Not now", onclick: function () { M().setTension(t.id, "later"); KOS.rerender(); } })
      ]),
      el("small", { class: "k-muted", text: "Many careful people answer this way. The dialogue asks what you think explains it; it does not say you are inconsistent." })
    ]);
    function side(sd, l) { return el("div", { class: "k-mind-tside" }, [el("b", { text: sd.label || (l ? l.title : sd.lesson) }), el("small", { text: sd.said || "" })]); }
    return box;
  }

  /* ---------------- 32y · a checkpoint, on its lesson's page ---------------- */
  function checkpoint(panel, l) {
    var cp = window.KOS_MIND.CHECKPOINTS[l.unit]; if (!cp) return;
    var ui = M().ui(); ui.cp = ui.cp && typeof ui.cp === "object" ? ui.cp : {};
    var run = ui.cp[l.unit] = ui.cp[l.unit] && typeof ui.cp[l.unit] === "object" ? ui.cp[l.unit] : { step: "intro" };
    var rec = M().peek().checkpoints[l.unit];
    var box = el("section", { class: "k-card k-mind-cp", "data-ui": "mind.checkpoint", "aria-label": cp.title });
    panel.appendChild(KOS.mindTopic.pageBody(l, 0, l.id));
    panel.appendChild(box);
    /* its one page counts as read after the same dwell as any lesson page (invariant 107's rule) */
    setTimeout(function () { if (box.isConnected && M().markPage(l.id, 0)) document.dispatchEvent(new window.CustomEvent("kos:mind-evidence", { detail: { ref: l.id } })); }, 2500);
    function save() { KOS.store.save(); }
    function stepStrip() {
      var steps = [["cards", "Cards · " + cp.cards.length], ["apply", "Apply · " + cp.apply.length], ["map", "Map"], ["synth", "Synthesis"]];
      var order = steps.map(function (s) { return s[0]; }), at = order.indexOf(run.step);
      return el("ol", { class: "k-mind-cpsteps", "aria-label": "Checkpoint steps" }, steps.map(function (s, i) { return el("li", { "data-state": at > i || run.step === "done" ? "done" : at === i ? "now" : null }, [at > i || run.step === "done" ? "✓ " : "", s[1]]); }));
    }
    function draw() {
      box.innerHTML = "";
      box.appendChild(stepStrip());
      if (run.step === "intro") {
        box.appendChild(el("p", { text: rec && rec.doneAt ? "Passed: " + when(rec.doneAt) + " · " + Object.keys((rec.synth && rec.synth.ticks) || {}).length + " of " + cp.synthesis.rubric.length + " rubric points." :
          rec && rec.lastAt ? "Not passed yet · last try " + when(rec.lastAt) + "." : "Cards, " + (["", "one", "two", "three", "four", "five"][cp.apply.length] || cp.apply.length) + " scenarios, the map, then a short judgement." }));
        box.appendChild(el("p", { class: "k-muted", "data-ui": "mind.cp-rule", text: M().cpRule(l.unit) }));
        box.appendChild(el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "mind.cp-start", text: rec && (rec.doneAt || rec.lastAt) ? "Retake" : "Start the checkpoint",
          onclick: function () { run = ui.cp[l.unit] = { step: "cards", i: 0, cards: 0, apply: {}, map: null, synth: [], ticks: {} }; save(); draw(); } }));
        return;
      }
      if (run.step === "cards") return cardsStep();
      if (run.step === "apply") return applyStep();
      if (run.step === "map") return mapStep();
      if (run.step === "synth") return synthStep();
      if (run.step === "done") return doneStep();
    }
    function cardsStep() {
      var k = cp.cards[run.i], cd = M().cardOf(k), flipped = false;
      var wrap = el("div", { class: "k-fc", "data-ui": "mind.cp-card" });
      var pips = el("div", { class: "k-fc-pips", "aria-hidden": "true" }, cp.cards.map(function (_, idx) {
        return el("span", { "data-state": idx < run.i ? "done" : idx === run.i ? "cur" : null });
      }));
      var front = el("div", { class: "k-fc-face", "data-ui": "fc.front" }, [
        el("span", { class: "k-fc-mark", "aria-hidden": "true", text: "札" }),
        el("span", { class: "k-fc-kind k-fc-count", text: "Card " + (run.i + 1) + " of " + cp.cards.length }),
        el("div", { class: "k-fc-text", text: cd.q }),
        el("span", { class: "k-fc-hint", text: "press to flip" })
      ]);
      var back = el("div", { class: "k-fc-face", "data-ui": "fc.back", "data-side": "back", "aria-hidden": "true" }, [
        el("span", { class: "k-fc-mark", "aria-hidden": "true", text: "札" }),
        el("span", { class: "k-fc-kind k-fc-count", text: "Answer" }),
        el("div", { class: "k-fc-text", text: cd.a }),
        el("span", { class: "k-fc-q", text: "Q · " + cd.q })
      ]);
      var stage = el("button", { type: "button", class: "k-fc-card", "data-ui": "fc.card", "aria-label": "Flashcard — press to flip", onclick: flip }, [
        el("span", { class: "k-fc-inner" }, [front, back])
      ]);
      var stack = el("div", { class: "k-fc-stack" }, [el("span", { class: "k-fc-under", "aria-hidden": "true" }), stage]);
      var btns = el("div", { class: "k-mind-cp-self" });
      var note = el("small", { class: "k-muted", text: "Self-marked: it moves no schedule." });
      function grade(v) {
        run.cards += v; run.i++;
        if (run.i >= cp.cards.length) { run.step = "apply"; run.i = 0; }
        save(); draw();
      }
      function flip() {
        flipped = !flipped;
        KOS.ui.state(stage, "flipped", flipped);
        front.setAttribute("aria-hidden", String(flipped));
        back.setAttribute("aria-hidden", String(!flipped));
        paint();
      }
      function paint() {
        btns.innerHTML = "";
        if (!flipped) {
          btns.appendChild(el("button", { type: "button", class: "k-btn k-btn--primary", text: "Show answer", onclick: flip }));
          return;
        }
        btns.appendChild(el("button", { type: "button", class: "k-btn k-btn--primary", text: "Had it", onclick: function () { grade(1); } }));
        btns.appendChild(el("button", { type: "button", class: "k-btn", text: "Not quite", onclick: function () { grade(0); } }));
        btns.appendChild(note);
      }
      function onKey(e) {
        if (!wrap.isConnected) { document.removeEventListener("keydown", onKey); return; }
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        var t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ""))) return;
        if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); }
        else if (flipped && e.key === "1") { e.preventDefault(); grade(1); }
        else if (flipped && e.key === "2") { e.preventDefault(); grade(0); }
      }
      KOS.view.listen(wrap, document, "keydown", onKey);
      wrap.appendChild(pips);
      wrap.appendChild(stack);
      wrap.appendChild(btns);
      box.appendChild(wrap);
      paint();
    }
    function applyStep() {
      var it = cp.apply[run.i], ans = run.ans;
      var card = el("div", { class: "k-card k-qz-card" });
      card.appendChild(el("div", { class: "k-qz-head" }, [
        el("span", { class: "k-qz-title", text: "Scenario " + (run.i + 1) + " of " + cp.apply.length }),
        el("span", { class: "k-chip", text: "Apply" })
      ]));
      card.appendChild(el("div", { class: "k-qz-q", text: it.q }));
      function pick(i) {
        if (ans != null) return;
        var out = M().answerScenario(l.unit, run.i, i);
        run.ans = i; run.late = out.ok && !out.counts; if (out.ok) run.apply[run.i] = true; save();
        announce(out.ok ? "Right." : "Not quite."); draw();
      }
      function next() {
        run.ans = null; run.late = false; run.i++; if (run.i >= cp.apply.length) { run.step = "map"; run.i = 0; }
        save(); draw();
      }
      card.appendChild(el("div", { class: "k-qz-opts", role: "group", "aria-label": "Answers" }, it.options.map(function (op, i) {
        var st = ans != null ? (i === it.a ? "right" : i === ans ? "wrong" : null) : null;
        return el("button", { type: "button", class: "k-qz-opt", "data-state": st, disabled: ans != null ? "" : null, onclick: function () { pick(i); } }, [
          el("span", { class: "k-qz-letter", "aria-hidden": "true", text: "ABCD"[i] }),
          el("span", { class: "k-qz-opt-t", text: op }),
          st === "right" ? el("span", { class: "k-qz-verdict", text: "✓ Right" }) : st === "wrong" ? el("span", { class: "k-qz-verdict", text: "✗ Not this" }) : null
        ].filter(Boolean));
      })));
      if (ans != null) {
        card.appendChild(el("p", { class: "k-qz-why", role: "status", "data-ui": "mind.cp-why", text: (run.late ? "Right, but after the answer was shown: it counts for Apply on another day. " : "") + KOS.mindTopic.whyOf(it, ans) }));
        card.appendChild(el("div", { class: "k-qz-foot" }, [
          el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Next ›", onclick: next })
        ]));
      }
      function onKey(e) {
        if (!card.isConnected) { document.removeEventListener("keydown", onKey); return; }
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        var t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ""))) return;
        if (ans == null) {
          var idx = "1234".indexOf(e.key);
          if (idx < 0) idx = "abcd".indexOf(String(e.key || "").toLowerCase());
          if (idx >= 0 && idx < it.options.length) { e.preventDefault(); pick(idx); }
        } else if (e.key === "Enter" || e.key === "ArrowRight") { e.preventDefault(); next(); }
      }
      KOS.view.listen(card, document, "keydown", onKey);
      box.appendChild(card);
    }
    function mapStep() {
      var rows = run.map || cp.map.claims.map(function (t, i) { return { id: "c" + i, t: t, j: null, d: 0 }; });
      box.appendChild(el("p", { text: "Map the argument: put the conclusion at the top, then indent each claim under what it supports or answers, and set its joint." }));
      var mp = UI().argmap({ rows: rows, edit: true, caption: "Argument Mapper · " + l.id, onChange: function (r) { run.map = r; save(); } });
      box.appendChild(mp);
      box.appendChild(el("div", { class: "k-mind-row" }, [
        el("button", { type: "button", class: "k-btn", text: "Compare with a model map", onclick: function () {
          var model = cp.map.model.map(function (m) { return { t: cp.map.claims[m.t], j: m.j, d: m.d }; });
          var sh = UI().sheet({ title: "One good map", kicker: "Yours may differ and still be right", body: [UI().argmap({ rows: model })], foot: [el("button", { type: "button", class: "k-btn k-btn--primary", text: "Close", onclick: function () { sh.close(); } })] });
        } }),
        el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Next · the synthesis ›", onclick: function () {
          run.map = mp.value();
          /* MI-15: an unplaced map goes on, but is not yet "an argument mapped" */
          if (!M().mapPlaced(run.map)) KOS.ui.toast("Kept as it is. It counts as mapped once one conclusion sits at the top with every other claim under it.");
          run.step = "synth"; save(); draw(); } })
      ]));
    }
    function synthStep() {
      box.appendChild(el("p", { class: "k-mind-read", text: cp.synthesis.q }));
      var bb = UI().bullets({ value: run.synth, label: "Your judgement", onChange: function (v) { run.synth = v; save(); count(); } });
      box.appendChild(bb.node);
      /* the bar said as it is typed, like a capstone's write-up */
      var need = M().JUDGE_WORDS, words = el("p", { class: "k-mind-cp-words", "data-ui": "mind.cp-words", "aria-live": "polite" });
      var left = function () { return Math.max(0, need - M().synthWords(bb.value())); };
      function count() { var n = left(); words.textContent = KOS.ui.plural(M().synthWords(bb.value()), "word") + (n ? " · " + n + " more to go" : " · enough"); KOS.ui.state(words, "enough", !n); if (!n && msg) msg.hidden = true; }
      box.appendChild(words); count();
      box.appendChild(el("h3", { class: "k-mind-sub", text: "Mark it against the rubric" }));
      box.appendChild(el("div", { class: "k-mind-ticks", role: "group", "aria-label": "Rubric" }, cp.synthesis.rubric.map(function (row, i) {
        var cb = el("input", { type: "checkbox", class: "k-box", onchange: function () { run.ticks[i] = cb.checked; save(); } });
        cb.checked = !!run.ticks[i];
        return el("label", { class: "k-mind-tick" }, [cb, el("span", { text: row.t })]);
      })));
      var msg = el("p", { class: "k-mind-err", role: "alert", hidden: "" });
      box.appendChild(msg);
      box.appendChild(el("div", { class: "k-mind-row" }, [
        el("button", { type: "button", class: "k-btn", text: "Ask Kurenai for a second look", onclick: function () { KOS.mindRun.ask({ mode: "differently", typed: bb.value().join("\n"), lesson: null }); } }),
        el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "mind.cp-finish", text: "Finish checkpoint", onclick: function () {
          var v = bb.value(); if (!v.length) { msg.hidden = false; msg.textContent = "Add one bullet first."; return; }
          if (left()) { msg.hidden = false; msg.textContent = "Say a little more first: the ticks count once it holds " + need + " words or more of your own (" + left() + " to go)."; bb.focus(); return; }
          var out = M().recordCheckpoint(l.unit, { cards: run.cards, apply: run.apply, synth: { bullets: v, ticks: run.ticks }, map: run.map });
          run.step = "done"; run.result = out; save();
          announce((out.pass ? "Checkpoint passed. " : "Not passed yet. ") + out.rubric + " of " + out.of + " rubric points.");
          document.dispatchEvent(new window.CustomEvent("kos:mind-evidence", { detail: { ref: l.id } }));
          draw();
        } })
      ]));
      setTimeout(bb.focus, 30);
    }
    function missingText(m) {
      var bits = [];
      if (m.apply) bits.push(m.apply + " more scenario" + (m.apply > 1 ? "s" : "") + " right");
      if (m.rubric) bits.push(m.rubric + " more rubric point" + (m.rubric > 1 ? "s" : ""));
      if (m.words) bits.push(m.words + " more word" + (m.words > 1 ? "s" : "") + " in your judgement");
      return bits.length ? "To pass you need " + bits.join(" and ") + "." : "";
    }
    function doneStep() {
      var r = run.result || {}, pay = KOS.mind.CHECK_PAY;
      box.appendChild(el("div", { class: "k-mind-done", "data-ui": "mind.cp-done" }, [el("span", { class: "k-mind-emblem", lang: "ja", "aria-hidden": "true", text: "心" }), el("div", {}, [
        el("b", { text: r.pass === false ? "Not passed yet" : "Checkpoint passed" }),
        el("ul", { class: "k-mind-list" }, [el("li", { text: "Cards · " + run.cards + " of " + cp.cards.length }), el("li", { text: "Apply scenarios · " + Object.keys(run.apply || {}).length + " of " + cp.apply.length }),
          el("li", { text: "Synthesis · " + (r.rubric || 0) + " of " + (r.of || cp.synthesis.rubric.length) + " rubric points" })]),
        el("p", { class: "k-muted", "data-ui": "mind.cp-pay", text: r.pass === false ? missingText(r.missing || {}) + " Nothing paid. Your best answers are kept." :
          r.paid ? "◆ +" + pay.xp + " XP · +" + pay.gold + " gold · +" + pay.hp + " HP, paid once." : "Passed before: no further reward." })])]));
      box.appendChild(el("button", { type: "button", class: "k-btn", text: "Back to Mind", onclick: function () { ui.cp[l.unit] = { step: "intro" }; save(); KOS.show("subject", SID); } }));
    }
    draw();
  }

  /* ======================================================================
     32z–32ab · the Daily 15: reviews · one sitting · one question
     ====================================================================== */
  function extraSet(d) { d.step = "reviews"; d.extra = true; d.results = []; d.logged = false; d.paid = 0; }
  function daily(main, arg) {
    var ui = M().ui(), t = today();
    var d = ui.daily && ui.daily.day === t ? ui.daily : (ui.daily = { day: t, step: "intro", parts: {}, results: [] });
    var plan = M().planDay(t);
    if (arg.mode === "reviews" && d.step === "intro") { d.only = "reviews"; }
    /* MI-20: "One more card set" starts a NEW set once — its own results,
       its own entry, its own pay — never on a redraw of a set in progress */
    var visit = KOS.view && KOS.view.memo ? KOS.view.memo("mind.extra-set", function () { return {}; }) : {};
    if (arg.mode === "cards" && d.doneAt && !visit.started && (!d.extra || d.logged)) { visit.started = true; extraSet(d); }
    KOS.store.save();
    var frame = el("div", { class: "k-mind-run", "data-ui": "mind.daily-run", "data-phone-notitle": "" });
    main.appendChild(frame);
    var head = el("div", { class: "k-mind-run-h" }, [
      el("button", { type: "button", class: "k-iconbtn", "aria-label": "Leave the Daily 15 (it keeps its place)", text: "✕", onclick: function () { KOS.show("subject", SID); } }),
      el("span", { class: "k-kicker", text: "Daily 15 · Mind" }), el("span", { class: "k-mono k-muted", "data-ui": "mind.daily-clock" })
    ]);
    frame.appendChild(head);
    var stripSlot = el("div"), body = el("div", { class: "k-mind-run-b" });
    frame.appendChild(stripSlot); frame.appendChild(body);
    function save() { KOS.store.save(); }
    function paintStrip() { stripSlot.innerHTML = ""; stripSlot.appendChild(UI().strip(plan, { done: d.parts, now: d.step })); }
    function startFocus() {
      if (KOS.focus && KOS.focus.state && KOS.focus.state() === "idle" && KOS.focus.start) {
        KOS.focus.start({ mode: "stopwatch", subject: SID, objective: "Mind · Daily 15", limitMin: 60, minimised: true });
        d.focusId = KOS.focus.activeId && KOS.focus.activeId();
        save();
      }
    }
    function stopFocus() {
      if (d.focusId && KOS.focus && KOS.focus.activeId && KOS.focus.activeId() === d.focusId) {
        var secs = KOS.focus.workSeconds ? KOS.focus.workSeconds() : 0;
        d.mins = Math.max(1, Math.round(secs / 60));
        KOS.focus.endEarly({ confirmed: true, review: false });
      }
      d.focusId = null;
    }
    function go(step) { d.step = step; save(); draw(); }
    function nextAfter(part) {
      d.parts[part] = true;
      if (d.only === "reviews" || plan.exam || d.extra) return go("done");
      if (part === "reviews") return go(plan.sitting ? "sitting" : plan.question ? "question" : "done");
      if (part === "sitting") return go(plan.question ? "question" : "done");
      return go("done");
    }
    function draw() {
      paintStrip();
      body.innerHTML = "";
      if (d.step === "intro") return intro();
      if (d.step === "reviews") return reviews();
      if (d.step === "sitting") return sitting();
      if (d.step === "question") return questionPart();
      return done();
    }
    function intro() {
      var emptyExam = plan.exam && !plan.reviews.n, examMin = Math.max(1, plan.total || 0);
      var parts = [];
      if (plan.exam) {
        parts.push(["Reviews", plan.reviews.n ? KOS.ui.plural(plan.reviews.n, "card") + " due · capped at 15" : "No cards due", emptyExam ? "0′" : "~" + examMin + "′"]);
      } else {
        if (plan.reviews.n) parts.push(["Reviews", KOS.ui.plural(plan.reviews.n, "card") + " due · capped at 15", "~" + plan.reviews.min + "′"]);
        if (plan.sitting) parts.push(["One sitting", plan.sitting.lesson + " " + plan.sitting.title + " · page " + (plan.sitting.from + 1) + " of " + M().pages(plan.sitting.lesson).length + " · " + M().pages(plan.sitting.lesson)[plan.sitting.from].t, "~" + plan.sitting.min + "′"]);
        if (plan.question) parts.push(["One question", qLabel(plan.question.q), "~" + plan.question.min + "′"]);
      }
      var partWords = ["zero parts", "one part", "two parts", "three parts"][parts.length] || (parts.length + " parts");
      var emptyAll = emptyExam || (!plan.exam && !parts.length);
      var title = emptyAll ? "Nothing due today" : plan.exam ? "Exam Season: reviews only"
        : parts.length === 3 && plan.total === 15 ? "Fifteen minutes, in three parts"
        : "About " + KOS.ui.plural(plan.total, "minute") + ", " + partWords;
      body.appendChild(el("span", { class: "k-kicker", text: "Mind · Daily 15" }));
      body.appendChild(el("h1", { class: "k-mind-run-t", text: title }));
      if (parts.length) body.appendChild(el("ol", { class: "k-mind-parts" }, parts.map(function (p, i) { return el("li", {}, [el("span", { class: "k-mind-partn", text: String(i + 1) }), el("span", {}, [el("b", { text: p[0] }), el("small", { class: "k-muted", text: p[1] })]), el("span", { class: "k-mono k-muted", text: p[2] })]); })));
      if (plan.exam) body.appendChild(el("p", { class: "k-muted", text: emptyExam ? "Exam Season — no Mind cards are due today, and your sitting waits for after your exams." : "Your sitting keeps its place for after your exams." }));
      var nx = emptyExam ? M().nextLesson() : null;
      body.appendChild(el("div", { class: "k-mind-thumb" }, emptyExam ? [
        el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Back to Mind", onclick: function () { KOS.show("subject", SID); } }),
        nx ? el("button", { type: "button", class: "k-btn", text: "Read next lesson", onclick: function () { KOS.show("ref", { subject: SID, ref: nx.id }); } }) : null
      ].filter(Boolean) : [
        el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "mind.daily-go", text: plan.exam ? "▶ Reviews · " + examMin + " min" : "▶ Start Daily 15", onclick: function () {
          startFocus(); go(plan.reviews.n ? "reviews" : plan.sitting && !plan.exam && d.only !== "reviews" ? "sitting" : plan.question && !plan.exam && d.only !== "reviews" ? "question" : "done"); } }),
        !plan.exam && d.only !== "reviews" && plan.reviews.n ? el("button", { type: "button", class: "k-btn", text: "Just reviews · 5 min", onclick: function () { d.only = "reviews"; startFocus(); go(plan.reviews.n ? "reviews" : "done"); } }) : null
      ].filter(Boolean)));
    }
    function qLabel(q) {
      return q.kind === "parked" ? "A parked prompt · " + q.lesson : q.kind === "revisit" ? "A revisit · your " + q.lesson + " position" : q.kind === "tension" ? "A tension between two answers"
        : q.kind === "rung" ? KOS.mindRun.RUNG_WORD[q.rung] + " · " + M().concept(q.concept).name
        : q.kind === "field" ? "Field Guide · name it" : q.sunday ? "The Big Question · Sunday synthesis" : "The week's Big Question";
    }
    /* part 1 · reviews: canonical KOS.flashcards.session over Mind's FSRS cards,
       logged as ONE Mind ledger entry on completion (invariant 137) */
    function reviews() {
      /* MI-23: the cap is the SET's — what is left of 15 after the cards it rated, so a
         reload or redraw never lets cards past the cap slide into the run */
      var queue = M().due(t).filter(function (k) { return !d.results.some(function (r) { return r.key === k; }); })
        .slice(0, Math.max(0, M().DAILY_CARDS - d.results.length));
      if (!queue.length) {
        if (d.results.length && !d.logged) { d.logged = true; var out = M().finishReviews(d.results); d.paid = out.paid; save(); announce("Reviews done."); }
        return nextAfter("reviews");
      }
      var GRADE_LABELS = ["Again", "Hard", "Good", "Easy"];
      var fcWrap = el("div", { class: "k-fc", "data-ui": "fc.wrap mind.daily-card" });
      body.appendChild(fcWrap);
      KOS.flashcards.session(fcWrap, mindCardList(queue), {
        srs: mindSrs(),
        noSessionLog: true,
        noTally: true,
        noRestart: true,
        requeueAgain: false,
        onRate: function (c, idx, rated) {
          d.results.push({ key: c.key, grade: idx + 1 });
          save();
          if (rated) announce(GRADE_LABELS[idx] + ". Back in " + rated.ivl + (rated.ivl === 1 ? " day." : " days."));
        },
        onFinish: function () {
          if (d.results.length && !d.logged) { d.logged = true; var out = M().finishReviews(d.results); d.paid = out.paid; save(); announce("Reviews done."); }
          nextAfter("reviews");
        }
      });
    }
    /* part 2 · the sitting: the lesson's pages, from the first unread to the sitting's break */
    function sitting() {
      var s = plan.sitting; if (!s) return nextAfter("sitting");
      var l = M().lesson(s.lesson);
      if (d.sitPage == null || d.sitLesson !== s.lesson) { d.sitLesson = s.lesson; d.sitPage = s.from; save(); }
      if (d.resumeShown !== d.sitPage && d.left) {
        d.left = false; d.resumeShown = d.sitPage; save();
        body.appendChild(el("section", { class: "k-card k-mind-resume", "data-ui": "mind.resume" }, [el("span", { class: "k-kicker", text: "Welcome back" }),
          el("b", { text: "You were on page " + (d.sitPage + 1) + ", " + l.pages[d.sitPage].t + "." }),
          el("p", { class: "k-muted", text: "Nothing restarts. The sitting picks up where it stopped." }),
          el("div", { class: "k-mind-thumb" }, [el("button", { type: "button", class: "k-btn k-btn--primary", text: "▶ Resume the sitting", onclick: draw }),
            el("button", { type: "button", class: "k-btn", text: "Skip to the question", onclick: function () { nextAfter("sitting"); } })])]));
        announce("Resuming " + l.id + ", page " + (d.sitPage + 1) + ".");
        return;
      }
      var i = d.sitPage;
      if (navigator.onLine === false) body.appendChild(el("p", { class: "k-mind-offline", role: "status", text: "Offline. Everything here works. Answers sync later." }));
      body.appendChild(el("p", { class: "k-kicker", text: l.id + " · Page " + (i + 1) + " of " + l.pages.length + " · " + l.pages[i].t }));
      var at = Date.now();
      body.appendChild(KOS.mindTopic.pageBody(l, i, l.id, { onPassed: function () { M().markPage(l.id, i); } }));
      var dwell = setTimeout(function () { if (body.isConnected && d.sitPage === i) M().markPage(l.id, i); }, 2500);
      var last = i >= s.to || i >= l.pages.length - 1;
      var navBtns = [
        i > s.from ? el("button", { type: "button", class: "k-btn", "aria-label": "Previous page", text: "‹", onclick: function () { clearTimeout(dwell); d.sitPage = i - 1; save(); draw(); } }) : null,
        el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "mind.sit-next", text: last ? "Sitting done ›" : "Next · " + l.pages[i + 1].t,
          onclick: function () { clearTimeout(dwell); if (Date.now() - at >= 1500) M().markPage(l.id, i); if (last) { announce("Sitting done. Next: one question."); d.sitPage = null; nextAfter("sitting"); } else { d.sitPage = i + 1; save(); draw(); } } })
      ].filter(Boolean);
      body.appendChild(el("div", { class: "k-mind-thumb" + (navBtns.length > 1 ? " k-mind-sitnav" : "") }, navBtns));
    }
    /* part 3 · one question */
    function questionPart() {
      var q = plan.question && plan.question.q; if (!q) return nextAfter("question");
      var fin = function () { if (body.isConnected) nextAfter("question"); };
      body.appendChild(el("span", { class: "k-kicker", text: "One question · " + qLabel(q).toLowerCase() }));
      if (q.kind === "revisit") { body.appendChild(KOS.mindRun.revisitCard(q.lesson, { onDone: function (r) { if (r !== "revised") fin(); else fin(); } })); return; }
      if (q.kind === "parked") {
        var l = M().lesson(q.lesson);
        body.appendChild(el("section", { class: "k-card k-mind-prompt" }, [el("span", { class: "k-kicker", text: l.id + " · the one prompt you parked" }), el("h3", { class: "k-mind-vote-q", text: l.prompt.q }),
          el("div", { class: "k-mind-thumb" }, [
            el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: l.kind === "contested" ? "Take a position" : "Write it", onclick: function () {
              var cb = function (r) { if (r === "saved") fin(); };
              if (l.kind === "contested") KOS.mindRun.position(l.id, { onDone: cb }); else KOS.mindRun.explain(l.id, { onDone: cb }); } }),
            el("button", { type: "button", class: "k-btn", text: "Later again", onclick: fin })]),
          el("small", { class: "k-muted", text: "A prompt parked twice stays parked; it is never counted as missed." })]));
        return;
      }
      if (q.kind === "tension") {
        var tn = (window.KOS_MIND.TENSIONS || []).filter(function (x) { return x.id === q.id; })[0];
        if (tn) { body.appendChild(tensionCard(tn)); body.appendChild(el("button", { type: "button", class: "k-btn", text: "Done ›", onclick: fin })); return; }
      }
      if (q.kind === "rung") {
        var rc = KOS.mindRun.rungCard(q.concept, { daily: true, onDone: fin, onSkip: function () { d.qSkipped = true; fin(); } });
        if (!rc) return nextAfter("question");
        body.appendChild(rc); return;
      }
      if (q.kind === "field") {
        var fl = M().lesson(q.lesson), it = fl.field[q.i], picked = null;
        var box = el("section", { class: "k-card k-mind-field-q", "data-ui": "mind.field-item" });
        var paint = function () {
          box.innerHTML = "";
          box.appendChild(el("b", { text: "Name it" }));
          box.appendChild(el("p", { class: "k-mind-read", text: it.line }));
          box.appendChild(el("div", { class: "k-mind-opts", role: "group", "aria-label": "Which fallacy?" }, it.options.map(function (c) {
            var st = picked ? (c === it.a ? "right" : c === picked ? "wrong" : null) : null;
            return el("button", { type: "button", class: "k-mind-opt", "data-state": st, disabled: picked ? "" : null, onclick: function () { picked = c; announce(M().concept(it.a).name + ". " + (c === it.a ? "Right." : "Not quite.")); paint(); } },
              [st === "right" ? "✓ " : st === "wrong" ? "✗ " : "", M().concept(c).name]);
          })));
          if (picked) {
            box.appendChild(el("p", { class: "k-mind-why", text: M().concept(it.a).name + ": " + M().concept(it.a).gist }));
            box.appendChild(el("div", { class: "k-mind-thumb" }, [el("button", { type: "button", class: "k-btn k-btn--primary", text: "Done ›", onclick: fin }),
              el("button", { type: "button", class: "k-btn", text: "Spotted one in the wild?", onclick: function () { KOS.mindRun.capture({ kind: "insight", concepts: [it.a] }); } })]));
          }
        };
        paint(); body.appendChild(box); return;
      }
      /* the Big Question */
      var b = M().bq();
      if (!b || !b.q) {
        var qs = J().list().filter(function (e) { return e.kind === "question"; });
        body.appendChild(el("section", { class: "k-card k-mind-bq" }, [el("b", { text: "No Big Question this week yet" }),
          el("p", { class: "k-muted", text: qs.length ? "Make one of your Questions the week's Big Question, then add a line most days." : "Capture a question that's been on your mind; it can become this week's Big Question." }),
          qs.length ? el("p", { class: "k-mind-bq-pick", text: bqText(qs[0]) }) : null,
          el("div", { class: "k-mind-thumb" }, [qs.length ? el("button", { type: "button", class: "k-btn k-btn--primary", text: "Use this one", onclick: function () { M().setBq(bqText(qs[0]), qs[0].id); draw(); } })
            : el("button", { type: "button", class: "k-btn k-btn--primary", text: "+ Capture a question", onclick: function () { KOS.mindRun.capture({ kind: "question", offerBq: true, onDone: function (entry, asBq) { if (asBq) draw(); else fin(); } }); } }),
            el("button", { type: "button", class: "k-btn", text: "Skip today", onclick: function () { d.qSkipped = true; fin(); } })])].filter(Boolean)));
        return;
      }
      if (q.sunday && !b.closedAt) { body.appendChild(bqCard()); body.appendChild(el("button", { type: "button", class: "k-btn", text: "Done ›", onclick: fin })); return; }
      var inp = el("textarea", { class: "k-mind-text", rows: "3", "aria-label": "Today's line", placeholder: "• one line on where you are with it" });
      inp.value = (b.lines || {})[t] || "";
      body.appendChild(el("section", { class: "k-card k-mind-bq" }, [el("b", { class: "k-mind-entry-t", text: b.q }), inp,
        el("div", { class: "k-mind-thumb" }, [el("button", { type: "button", class: "k-btn k-btn--primary", text: "Add today's line", onclick: function () { if (inp.value.trim()) M().addBqLine(inp.value); fin(); } }),
          el("button", { type: "button", class: "k-btn", text: "Skip today", onclick: function () { d.qSkipped = true; fin(); } })])]));
    }
    function done() {
      /* GO-34: the finished day, synced (state.mind), for the Daily 15 goal */
      if (!d.doneAt) { var sm = KOS.store.state.mind; if (sm && d.day) (sm.daily15 = sm.daily15 || {})[d.day] = 1; stopFocus(); d.doneAt = Date.now(); save(); announce("Daily 15 done." + (d.mins >= 10 ? " One Focus block banked." : "")); }
      var bits = [];
      if (d.results.length) bits.push(d.results.length + (d.results.length === 1 ? " card" : " cards"));
      if (d.parts.sitting && d.sitLesson) bits.push("a sitting of " + d.sitLesson);
      if (d.parts.question && !d.qSkipped) bits.push("one question");
      var tm = new Date(t + "T12:00:00"); tm.setDate(tm.getDate() + 1); var next = M().planDay(tm.getFullYear() + "-" + ("0" + (tm.getMonth() + 1)).slice(-2) + "-" + ("0" + tm.getDate()).slice(-2));
      body.appendChild(el("div", { class: "k-mind-done", "data-ui": "mind.daily-done" }, [el("span", { class: "k-mind-emblem", lang: "ja", "aria-hidden": "true", text: "心" }), el("div", {}, [
        el("b", { text: "Done for today." }),
        el("p", { class: "k-mind-read", text: (d.mins ? d.mins + (d.mins === 1 ? " minute" : " minutes") : "Done") + (bits.length ? ": " + bits.join(", ") + "." : ".") })])]));
      var rows = [];
      if (next.sitting) rows.push(["Tomorrow", next.sitting.lesson + " " + M().lesson(next.sitting.lesson).pages[next.sitting.from].t]);
      if (d.mins >= 10) rows.push(["Banked", "one Focus block · study"]);
      if (d.paid) rows.push(["Reviews", "+" + d.paid + " XP"]);
      if (rows.length) body.appendChild(el("dl", { class: "k-mind-dl" }, rows.map(function (r) { return el("div", {}, [el("dt", { text: r[0] }), el("dd", { text: r[1] })]); })));
      body.appendChild(el("div", { class: "k-mind-thumb" }, [
        el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Back to Mind", onclick: function () { KOS.show("subject", SID); } }),
        M().due(t).length ? el("button", { type: "button", class: "k-btn", text: "One more card set", onclick: function () { extraSet(d); save(); draw(); } }) : null
      ].filter(Boolean)));
    }
    /* leaving mid-sitting resumes with a welcome-back card */
    /* KOS.view.listen: gone with the page (CARBON-SWEEP2-3) */
    KOS.view.listen(frame, window, "pagehide", function () { if (d.step === "sitting") { d.left = true; KOS.store.flush ? KOS.store.flush() : save(); } }, { once: true });
    draw();
  }

  /* Mind SRS adapter for the canonical KOS.flashcards engine: reads and writes
     state.mind.cards["<concept>:<i>"] without touching state.srs or state.study.fc. */
  function mindCardList(keys) {
    return (keys || []).map(function (k) {
      var cd = M().cardOf(k);
      if (!cd) return null;
      return {
        key: k,
        q: cd.q,
        a: cd.a,
        tag: cd.kind === "distinction" ? "Key distinction" : null,
        concept: cd.concept ? cd.concept.name + (cd.concept.lesson ? " · " + cd.concept.lesson : "") : null
      };
    }).filter(Boolean);
  }
  function mindSrs() {
    var GK = ["again", "hard", "good", "easy"];
    return {
      peek: function (k) {
        var s = M().peek().cards[k];
        if (!s) return null;
        return {
          views: (s.reps || 0) + (s.lapses || 0),
          last: s.last || null,
          /* MI-90: a card a lesson introduced but no review has rated is new, not learnt */
          due: s.reps || s.lapses ? s.due || null : null,
          ivl: s.ivl || 0,
          lapses: s.lapses || 0,
          lastRating: s.g ? s.g - 1 : null,
          leech: null,
          cap: null
        };
      },
      memory: function (k) {
        var s = M().peek().cards[k];
        if (!s || (!s.reps && !s.s)) return null;
        var m = KOS.fsrs.recordMemory(s, KOS.srs.weights());
        if (!m) return null;
        var el = s.last ? Math.max(0, KOS.srs.daysBetween(s.last, KOS.srs.todayISO())) : 0;
        return { s: m.s, d: m.d, r: KOS.fsrs.retrievability(el, m.s, KOS.srs.weights()) };
      },
      preview: function (k, idx) {
        var pv = M().preview(k);
        return pv[GK[idx]] || 1;
      },
      rate: function (k, idx) {
        if (!M().peek().cards[k]) {
          var cd = M().cardOf(k);
          if (cd && cd.concept) M().introduce(cd.concept.id);
        }
        var r = M().rateCard(k, idx + 1);
        return r ? { key: k, grade: r.grade, ivl: r.ivl, due: r.due, lapses: (M().peek().cards[k] || {}).lapses || 0 } : null;
      }
    };
  }

  /* ======================================================================
     standalone Mind card review (#/mind/cards) — outside the Daily 15
     ====================================================================== */
  function cardsPage(main) {
    /* MI-22 (and SY-34): the run is ONE ledger entry from its first rating,
       kept up to date and paid by difference as each card is rated
       (KOS.mind.syncReviews, invariant 167); where it stands is per device
       (KOS.sessions.run "mind:cards"), so a redraw, leaving and coming back,
       a reload or an iPad evicting the app picks it up — nothing is lost
       and nothing is split in two */
    var t = today(), RR = KOS.sessions.run, RKEY = "mind:cards", rec = RR.get(RKEY);
    var resumed = !!(rec && rec.sid && Array.isArray(rec.results) && rec.results.length);
    var sid = resumed ? rec.sid : null, results = resumed ? rec.results.slice() : [], paid = 0;
    function keep(done) {
      if (!results.length) return;
      if (!sid) sid = RR.newId();
      var out = M().syncReviews(sid, results, { done: done });
      paid = out ? out.paid : 0;
      if (done) RR.drop(RKEY); else RR.put(RKEY, { kind: "mind-cards", sid: sid, results: results });
    }
    function finishOnce() { keep(true); }
    var frame = el("div", { class: "k-mind-run", "data-ui": "mind.cards-run" });
    var countEl = el("span", { class: "k-mono k-muted" });
    frame.appendChild(el("div", { class: "k-mind-run-h" }, [
      el("button", { type: "button", class: "k-iconbtn", "data-ui": "mind.cards-close", "aria-label": "Back to Mind", text: "✕",
        onclick: function () { finishOnce(); KOS.show("subject", SID); } }),
      el("span", { class: "k-kicker", text: "Card reviews · Mind" }), countEl
    ]));
    var body = el("div", { class: "k-mind-run-b" });
    frame.appendChild(body);
    main.appendChild(frame);
    function draw() {
      body.innerHTML = "";
      var queue = M().due(t, true).filter(function (k) { return !results.some(function (r) { return r.key === k; }); });
      if (!queue.length && results.length) {
        /* picked up with nothing left: the run is finished, once */
        finishOnce();
        countEl.textContent = "";
        body.appendChild(el("div", { class: "k-mind-done", "data-ui": "mind.cards-done" }, [
          el("span", { class: "k-mind-emblem", lang: "ja", "aria-hidden": "true", text: "心" }),
          el("div", {}, [el("b", { text: "All due cards reviewed." }),
            el("p", { class: "k-mind-read", text: results.length + (results.length === 1 ? " card rated" : " cards rated") + (paid ? " · +" + paid + " XP" : "") + "." })])]));
        return;
      }
      if (resumed) {
        resumed = false;
        body.appendChild(el("p", { class: "k-muted k-mind-small", "data-ui": "mind.cards-resumed", role: "status",
          text: "Picked up where you left off · " + results.length + (results.length === 1 ? " card" : " cards") + " rated." }));
      }
      if (!queue.length) {
        /* only on a fresh page: a run in progress ends in the session's onFinish */
        countEl.textContent = "";
        body.appendChild(KOS.ui.emptyState({ compact: true, mark: "心", title: "No Mind cards due", body: "Your concept cards are all caught up for today.",
          action: el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Back to Mind", onclick: function () { KOS.show("subject", SID); } }) }));
        return;
      }
      var GRADE_LABELS = ["Again", "Hard", "Good", "Easy"];
      countEl.textContent = queue.length + (queue.length === 1 ? " card due" : " cards due");
      var fcWrap = el("div", { class: "k-fc", "data-ui": "fc.wrap mind.review-card" });
      body.appendChild(fcWrap);
      KOS.flashcards.session(fcWrap, mindCardList(queue), {
        srs: mindSrs(),
        noSessionLog: true,
        noTally: true,
        noRestart: true,
        requeueAgain: false,
        onRate: function (c, idx, rated) {
          results.push({ key: c.key, grade: idx + 1 });
          keep(false);
          if (rated) announce(GRADE_LABELS[idx] + ". Back in " + rated.ivl + (rated.ivl === 1 ? " day." : " days."));
        },
        onFinish: function () {
          finishOnce();
          countEl.textContent = "";
          announce("Reviews done.");
          body.appendChild(el("div", { class: "k-mind-done", "data-ui": "mind.cards-done" }, [
            el("span", { class: "k-mind-emblem", lang: "ja", "aria-hidden": "true", text: "心" }),
            el("div", {}, [
              el("b", { text: "All due cards reviewed." }),
              el("p", { class: "k-mind-read", text: results.length + (results.length === 1 ? " card rated" : " cards rated") + (paid ? " · +" + paid + " XP" : "") + "." })
            ])
          ]));
          body.appendChild(el("div", { class: "k-mind-thumb" }, [
            el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Back to Mind", onclick: function () { KOS.show("subject", SID); } })
          ]));
        }
      });
    }
    draw();
  }

  KOS.mindPages = { checkpoint: checkpoint, journalRow: journalRow, when: when, allEntries: allEntries, entryTitle: entryTitle, tensionCard: tensionCard, srs: mindSrs, cards: mindCardList };
})();

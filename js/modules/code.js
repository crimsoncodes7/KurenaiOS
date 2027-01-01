/* Kurenai OS — modules/code.js
   The Code space's own pages (roadmap 5.3, design turn 26):
     KOS.codeDesk(main)       26a  the subject desk, built like 8a
     #/code/map               26b  the curriculum map
     #/code/task/<id>         26f  the task editor (26f2 every result state)
     #/code/retrieval         26h  retrieval: the due list and one card
     #/code/skills            26i  the skill map
     #/code/settings          26r  runner, storage, phone, what is never sent
     #/code/track/<id>        26t  a track or deepening module
     #/code/weekend[/<id>]         the weekend projects and one project
   The lesson itself is the shared topic page (hub.js + codetopic.js).

   Pages read through KOS.code (the model) and KOS.codeRun (the runner);
   the only writes are the learner's own actions: a check, a hint, the
   answer opened, a card answered, a draft, a per-device setting. A
   render writes nothing.                                                  */
(function () {
  "use strict";
  var el = KOS.ui.el;
  var SID = "code";
  var TIER = { "warm-up": "Warm-up", core: "Core", stretch: "Stretch" };
  var DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function K() { return window.KOS_CODE; }
  function C() { return KOS.code; }
  function announce(m) { if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce(m); }
  var plural = KOS.ui.plural;
  function dayLabel(iso) { var d = new Date(iso + "T12:00:00"); return DOW[d.getDay()] + " " + d.getDate() + " " + MON[d.getMonth()]; }
  /* what "Coming later" covers today, read from what has shipped:
     "units 10–12, capstones 3–4, tracks T4–T9 and modules D2–D6" */
  function comingLater() {
    function runs(ns) {
      var out = [];
      ns.forEach(function (n) {
        var last = out[out.length - 1];
        if (last && n === last[1] + 1) last[1] = n; else out.push([n, n]);
      });
      return out.map(function (r) { return r[0] === r[1] ? String(r[0]) : r[0] + "–" + r[1]; }).join(", ");
    }
    var us = C().units().filter(function (u) { return /^U\d+$/.test(u.ref) && !C().released(u.ref); })
      .map(function (u) { return parseInt(u.ref.slice(1), 10); });
    var cs = Object.keys(K().CAPSTONES || {}).filter(function (id) { return /^C\d+$/.test(id) && !C().capstone(id); })
      .map(function (id) { return parseInt(id.slice(1), 10); });
    var parts = [];
    if (us.length) parts.push((us.length === 1 ? "unit " : "units ") + runs(us));
    if (cs.length) parts.push((cs.length === 1 ? "capstone " : "capstones ") + runs(cs));
    /* a track or a module with no part released; its letter on both ends */
    [[K().TRACKS, "track", "T"], [K().DEEPENING, "module", "D"]].forEach(function (g) {
      var ns = g[0].filter(function (t) { return new RegExp("^" + g[2] + "\\d+$").test(t.id) && trackState(t) === "Coming later"; })
        .map(function (t) { return parseInt(t.id.slice(1), 10); });
      if (ns.length) parts.push(g[1] + (ns.length === 1 ? " " : "s ") + runs(ns).replace(/\d+/g, g[2] + "$&"));
    });
    if (!parts.length) return "nothing";
    return parts.length > 1 ? parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1] : parts[0];
  }
  function online() { return typeof navigator === "undefined" || navigator.onLine !== false; }
  function conceptChips(ids) {
    return el("span", { class: "k-cx-cchips" }, (ids || []).map(function (c) {
      var cc = C().concept(c);
      return cc ? el("span", { class: "k-cx-cchip k-mono", text: cc.lesson + " " + cc.name }) : null;
    }).filter(Boolean));
  }
  function cardHead(title, meta, link, go) {
    return el("div", { class: "k-card-head" }, [
      el("span", { class: "k-card-title", text: title }),
      meta ? el("span", { class: "k-card-meta", text: meta }) : null,
      link ? el("button", { type: "button", class: "k-link", text: link, onclick: go }) : null
    ].filter(Boolean));
  }
  function unitName(u) { return C().unitName(u); }
  /* one narrow screen for this file: portrait and the phone (860px). `fn`
     runs when it is crossed, until the page is left */
  function narrowNow() { return typeof window.matchMedia === "function" && window.matchMedia("(max-width: 860px)").matches; }
  function onNarrow(fn) {
    var mq = typeof window.matchMedia === "function" ? window.matchMedia("(max-width: 860px)") : null;
    if (!mq || !mq.addEventListener) return;
    mq.addEventListener("change", fn);
    if (KOS.view && KOS.view.onDispose) KOS.view.onDispose(function () { mq.removeEventListener("change", fn); });
  }
  function scrollTo(node, block) { if (node && node.scrollIntoView) node.scrollIntoView({ block: block || "nearest", behavior: KOS.ui.scrollBehavior ? KOS.ui.scrollBehavior() : "auto" }); }
  function isToday(ts) { return !!ts && C().isoOf(ts) === KOS.srs.todayISO(); }
  /* what today's ledger entries REALLY paid (302): a phone pass pays less
     than the task's full reward, so the desk reads the entry's own receipt */
  function todays(test) {
    var day = KOS.srs.todayISO();
    return KOS.sessions.all().filter(function (e) { return e.type === "code" && e.date === day && e.metrics && !e.metrics.undone && test(e.metrics); });
  }
  function paidIn(list) {
    var out = { xp: 0, gold: 0, hp: 0 };
    list.forEach(function (e) {
      var a = e.award || C().award(e.metrics);
      out.xp += a.xp || 0; out.gold += Math.max(0, (a.gold || 0) - (a.ms || 0)); out.hp += a.hp || 0;
    });
    return out.xp || out.gold || out.hp ? out : null;
  }
  function paidToday(kind, id) { return paidIn(todays(function (m) { return m.kind === kind && m.id === id; })); }
  function nameOf(c) { var cc = C().concept(c); return cc ? cc.name : c; }
  function openUnit(u) {
    var us = C().unitState(u);
    var target = us.next || C().lessons().filter(function (l) { return l.unit === u; })[0];
    if (target) KOS.show("ref", { subject: SID, ref: target.ref });
  }

  /* ======================================================================
     26a · the subject desk
     ====================================================================== */
  function statTile(o) {
    var empty = o.empty === true, bar = o.pct != null && !empty;
    return el("div", { class: "k-sa-tile", "data-ui": "study.analytics-tile", "data-state": empty ? "empty" : null, title: o.sub || null }, [
      el("span", { class: "k-sa-k", "data-ui": "part.label", text: o.k }),
      el("strong", { class: "k-sa-v", "data-ui": "part.value", text: empty ? "—" : o.v }),
      o.sub ? el("span", { class: "sr-only", text: o.sub }) : null,
      el("span", { class: "k-bar", "aria-hidden": "true", "data-state": bar ? null : "na",
        style: bar ? "--p: " + Math.max(0, Math.min(100, o.pct)) + "%" + (o.c ? "; --bar-c: " + o.c : "") : null }, [el("i")])
    ].filter(Boolean));
  }

  KOS.codeDesk = function (main) {
    var st = C().stats(), d = KOS_DATA.code;
    var mastery = Math.round(C().coreLessons().reduce(function (a, l) { return a + KOS.hub.leafPercent(SID, l.ref); }, 0) / Math.max(1, st.lessons));
    var run = KOS.sessions.streak(SID);
    KOS.shell.actions([]);
    var first = C().firstVisit();
    var cur = st.current;

    /* ---- the hero: ring, name, and the three strand bars ---- */
    var hero = el("section", { class: "k-subj-hero k-cx-hero", "data-ui": "study.subject-hero code.hero", "aria-label": "Code" }, [
      el("span", { class: "k-subj-ring", role: "img", "aria-label": mastery + "% mastery", style: "--p: " + mastery + "%" }, [
        el("span", { class: "k-subj-ring-in" }, [el("b", { text: mastery + "%" }), el("small", { text: "mastery" })])
      ]),
      el("div", { class: "k-subj-id" }, [
        el("div", { class: "k-kicker", text: "Subject desk" }),
        el("h1", { class: "k-subj-name", text: d.name }),
        el("div", { class: "k-subj-board" }, [
          el("span", { text: d.board }),
          run ? el("span", { class: "k-chip", style: "--chip-c: var(--subj-c)", title: run + "-day study streak in Code", text: "炎 " + run + "-day streak" }) : null,
        ].filter(Boolean))
      ]),
      /* the hero's first row, top right (U3) */
      el("button", { type: "button", class: "k-btn k-btn--primary k-cx-hero-focus", "data-intent": "primary", "data-ui": "code.focus", "data-phone-action": "", "aria-label": "Start focus",
        onclick: function () { KOS.show("focus", { subject: SID }); } }, [
        el("span", { class: "k-cx-focus-ic", "aria-hidden": "true", text: "◉" }),
        el("span", { class: "k-btn-label", text: "Start focus" })
      ]),
      el("div", { class: "k-subj-papers", "data-ui": "code.strands" }, ["L", "E", "S"].map(function (k) {
        var pct = st.strands[k];
        return el("div", { class: "k-subj-paper" }, [
          el("div", { class: "k-subj-paper-top" }, [
            el("b", { text: K().STRANDS[k].name }),
            el("span", { class: "k-subj-paper-note" }),
            el("span", { class: "k-mono", text: pct + "%" })
          ]),
          el("span", { class: "k-bar k-bar--6", role: "img", "aria-label": K().STRANDS[k].name + ": " + pct + "%", style: "--p: " + pct + "%" }, [el("i")])
        ]);
      })),
      /* the stage path lives in the hero, under the name, spread across its
         whole width with a line joining the stops */
      el("div", { class: "k-cx-hero-path" }, [KOS.codeUI.stagePath({ focusable: true, compact: true, spread: true, onUnit: openUnit })])
    ]);
    var side = el("div", { class: "k-subj-side" }, first ? [firstVisitCard()] : [daily20Card(), continueCard(cur)]);
    if (KOS.art) KOS.art.layer(hero, "desk:" + "code", { eager: true });
    main.appendChild(el("div", { class: "k-subj-row", "data-ui": "study.desk-top" }, [hero, side]));

    /* ---- analytics, beside retrieval due ---- */
    var analytics = el("section", { class: "k-card k-sa k-cx-sa", "data-ui": "study.analytics code.analytics", "aria-label": "Subject analytics" }, [
      el("div", { class: "k-card-head" }, [
        el("span", { class: "k-card-title", text: "Subject analytics" }),
        el("span", { class: "k-card-meta", text: "this subject only" }),
        el("details", { class: "k-sa-help" }, [
          el("summary", { class: "k-link", text: "What do these mean?" }),
          el("div", { class: "k-sa-help-body" }, [
            el("p", { text: "Mastery averages each lesson's four evidence checks: pages read, listings run, a task passed and a retrieval passed. Reading alone never completes a lesson." }),
            el("p", { text: "A lesson is learned after the first three. It is proven, and counted here as done, when its retrieval passes: that comes due the day after, at the earliest." }),
            el("p", { text: "A skill is proven when code that uses it passes on this device. Tasks passed counts first passes made without opening the answer." })
          ])
        ])
      ]),
      el("div", { class: "k-sa-grid", "data-ui": "study.analytics-grid" }, [
        statTile({ k: "Mastery", v: mastery + "%", pct: mastery, c: "var(--subj-c)" }),
        statTile({ k: "Lessons", v: st.done + " / " + st.lessons, pct: Math.round(100 * st.done / Math.max(1, st.lessons)), c: "var(--green)" }),
        statTile({ k: "Capstones", v: st.capstones + " / " + st.capstonesTotal, empty: !st.capstones && C().capStage("C1") !== "next",
          pct: st.capstones ? Math.round(100 * st.capstones / st.capstonesTotal) : null, c: "var(--green)", sub: "The first capstone comes at the end of stage 1." }),
        statTile({ k: "Retrieval due", v: String(st.due), empty: !Object.keys(C().state().cards).length, sub: "skills to prove again today" }),
        statTile({ k: "Skills proven", v: String(st.skillsProven), empty: !st.skillsProven }),
        /* CO-32: passed of the tasks there are (released core lessons), like Lessons beside it */
        statTile({ k: "Tasks passed", v: st.coreTasksPassed + " / " + st.coreTasks, empty: !st.tasksTried,
          pct: st.coreTasks ? Math.round(100 * st.coreTasksPassed / st.coreTasks) : null, c: "var(--green)",
          sub: st.tasksTried ? st.tasksPassed + " of " + st.tasksTried + " tried passed" : null }),
        (function () {
          /* quick drills run, and katas from the bank passed (11 Dec 2026) */
          var ks = C().katas(), T = C().state().tasks || {};
          var bank = Object.keys(T).filter(function (id) { return /^k-(u\d+|b)-/.test(id) && T[id] && T[id].passAt; }).length;
          return statTile({ k: "Katas", v: String(bank + ks.length), empty: !(bank + ks.length),
            sub: bank + ks.length ? plural(bank, "kata") + " passed · " + plural(ks.length, "quick drill") : "A kata a day from the bank, and quick drills from lessons you've covered." });
        })(),
        statTile({ k: "Streak", v: run + (run === 1 ? " day" : " days"), empty: !run })
      ])
    ]);
    /* the projects beside the analytics, retrieval due in the closing row
       (12 December 2026: an empty "Nothing due" held the prime spot while
       the weekend project sat below the fold) */
    main.appendChild(el("div", { class: "k-subj-row" }, [analytics, weekendCard()]));

    /* ---- the core path: the stage path above the unit cards ---- */
    var units = el("div", { class: "k-units", "data-ui": "study.units code.units" });
    C().coreUnits().forEach(function (u) {
      var us = C().unitState(u.ref);
      var later = us.state === "later";
      var lk = us.released ? C().lock(u.ref) : null;
      var segs = C().lessons().filter(function (l) { return l.unit === u.ref; }).map(function (l) {
        var p = KOS.store.peekProgress(SID, l.ref);
        return el("span", { "data-state": p && p.status === "done" ? "done" : p && p.status !== "none" ? "started" : null });
      });
      /* a unit whose prerequisites are not finished is LOCKED (invariant 2,
         12 December 2026): it says what it opens after and shows what is left */
      var card = el("button", { type: "button", class: "k-unit k-cx-unit", "data-ui": "study.unit code.unit", "data-state": lk ? "later locked" : later ? "later" : us.state === "current" ? "current" : null,
        "aria-label": unitName(u.ref) + " " + u.title + ": " + (!us.released ? "coming later" : lk ? "locked, " + KOS.studyLock.words(lk).replace(/^O/, "o") : later ? "not started" : learnedText(us)),
        onclick: function () { if (lk) KOS.studyLock.open({ title: unitName(u.ref) + " · " + u.title, lock: lk }); else openUnit(u.ref); } }, [
        el("span", { class: "k-unit-ref", text: u.ref === "B" ? "Bridge B" : u.ref }),
        el("span", { class: "k-unit-title", text: u.title }),
        /* every card has the same three rows — title, bar, foot — so the
           foot always sits on the same line */
        el("span", { class: "k-unit-segs", "aria-hidden": "true" }, segs),
        el("span", { class: "k-unit-foot", "data-ui": "study.unit-foot" }, !us.released ? ["Coming later"] : lk ? [KOS.studyLock.foot(lk)] : later ? ["Not started"]
          : us.state === "done" ? [el("b", { text: us.done + " / " + us.total }), " done"]
          : [el("b", { text: learnedOf(us) + " / " + us.total }), us.state === "current" && us.next && learnedOf(us) < us.total ? " learned · " + us.next.ref + " now" : " learned · " + us.done + " proven"])
      ].filter(Boolean));
      if (us.state === "current") KOS.ui.state(card, "current", true);
      units.appendChild(card);
    });
    main.appendChild(el("section", { class: "k-subj-units k-cx-core", "aria-labelledby": "k-cx-core-h" }, [
      el("div", { class: "k-sectionhead" }, [
        el("h2", { id: "k-cx-core-h", text: "Core path" }),
        el("span", { class: "k-sectionhead-sub", text: "12 units · 4 stages · Bridge B · 4 capstones" }),
        el("div", { class: "k-sectionhead-actions" }, [el("button", { type: "button", class: "k-link", text: "Curriculum map ›", onclick: function () { KOS.show("code", { page: "map" }); } })])
      ]),
      KOS.ui.scroller(units, { label: "Units", prevLabel: "Scroll to earlier units", nextLabel: "Scroll to later units" })
    ]));

    /* ---- the closing row: skill map · retrieval due · for the computer ---- */
    main.appendChild(el("div", { class: "k-cx-close" }, [skillMapCard(), retrievalCard(), laterCard()]));
    main.appendChild(statusLine());
  };

  /* LEARNED is read, run and passed; PROVEN waits for the retrieval days
     later (304). A lesson set to done by hand counts as learned too */
  function learnedOf(us) { return Math.max(us.learned || 0, us.done); }
  function learnedText(us) { return us.state === "done" ? us.done + " of " + us.total + " done" : learnedOf(us) + " of " + us.total + " learned, " + us.done + " proven"; }
  function firstVisitCard() {
    return el("section", { class: "k-card k-cx-first", "data-ui": "code.first-visit" }, [
      el("span", { class: "k-kicker", text: "Start here" }),
      el("h2", { class: "k-cx-first-t", text: "C# first, one short lesson at a time." }),
      el("p", { text: "Every lesson runs on this device, offline." }),
      el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "code.start-unit1", text: "Start unit 1",
        onclick: function () { KOS.show("ref", { subject: SID, ref: "1.1" }); } })
    ]);
  }
  function daily20Card() {
    var plan = C().planDay();
    var box = el("section", { class: "k-card k-cx-d20", "data-ui": "code.daily20", "aria-label": "Daily 20" });
    if (!plan) {
      box.appendChild(el("span", { class: "k-kicker", text: "Daily 20 · today" }));
      box.appendChild(el("p", { class: "k-cx-d20-why", text: "No tasks yet. They arrive with each lesson's unit." }));
      return box;
    }
    /* nothing covered yet: the card points at the lesson to finish, never a
       task from a lesson not studied */
    if (!plan.task) {
      var L = plan.lesson;
      box.setAttribute("data-state", plan.caughtUp ? "caught-up" : "locked");
      box.appendChild(el("div", { class: "k-cx-d20-top" }, [el("span", { class: "k-kicker", text: "Daily 20 · today" })]));
      box.appendChild(el("h2", { class: "k-cx-d20-t", text: plan.caughtUp ? "✓ All caught up" : L ? "Finish " + L.ref + " first" : "Nothing to practise yet" }));
      box.appendChild(el("p", { class: "k-cx-d20-why", "data-ui": "code.daily20-why", text: plan.why }));
      if (L) box.appendChild(el("div", { class: "k-cx-d20-go" }, [
        /* the heading names the lesson; the button stays short so a long
           title never runs out of the card (10 December 2026) */
        el("button", { type: "button", class: "k-btn", "data-ui": "code.daily20-lesson", text: "Open " + L.ref + " →", "aria-label": "Open " + L.ref + " " + L.title, title: L.title,
          onclick: function () { KOS.show("ref", { subject: SID, ref: L.ref }); } })
      ]));
      return box;
    }
    var t = plan.task, q = C().quote(t.id, false);
    box.setAttribute("data-state", plan.bank ? "bank" : "lesson-task");
    box.appendChild(el("div", { class: "k-cx-d20-top" }, [
      el("span", { class: "k-kicker", text: plan.review ? "Review week · Daily 20" : "Daily 20 · today" }),
      el("span", { class: "k-cx-tier", text: TIER[t.tier] || "Core" })
    ]));
    box.appendChild(el("h2", { class: "k-cx-d20-t", text: t.title }));
    /* no skill chips here: the side column is never taller than the hero,
       and a bank task's three or four pushed Start out of the card. The
       line below names the skill; the task page lists them all */
    var doneWhy = plan.why;
    if (plan.done) {
      var s0 = C().taskState(t.id);
      var names = (t.concepts || []).map(nameOf);
      doneWhy = !s0.passAt ? "Passed with the answer open, so its skills still wait to be proven."
        : names.length ? "Proven today: " + names.join(", ") + "."
        : "Completed today.";
    }
    box.appendChild(el("p", { class: "k-cx-d20-why", "data-ui": "code.daily20-why", text: doneWhy }));
    if (plan.done) {
      var paid = paidToday("task", t.id);
      box.appendChild(el("p", { class: "k-cx-d20-done", "data-ui": "code.daily20-done" }, [
        el("b", { text: "✓ Done today" }), paid ? " · " + KOS.codeUI.payText(paid) : C().taskState(t.id).passAt ? "" : " · answer opened"
      ]));
      /* keep going on demand (12 December 2026): the next best task, with
         every passed one out; computed, never stored */
      var more = C().planDay(null, { another: true });
      if (more && more.task) box.appendChild(el("div", { class: "k-cx-d20-go" }, [
        el("button", { type: "button", class: "k-btn", "data-ui": "code.daily20-another", text: "Do another Daily 20",
          title: more.task.title, onclick: function () { KOS.show("code", { page: "task", id: more.task.id, from: "daily" }); } }),
        el("span", { class: "k-muted", text: "about " + more.minutes + " min" })
      ]));
    } else {
      box.appendChild(el("div", { class: "k-cx-d20-go" }, [
        el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "code.daily20-start", text: "▶ Start",
          onclick: function () { KOS.show("code", { page: "task", id: t.id, from: "daily" }); } }),
        el("span", { class: "k-muted", text: "about " + plan.minutes + " min" + (q.pay ? "" : " · no reward: " + q.why) })
      ]));
    }
    return box;
  }
  function continueCard(cur) {
    if (!cur) return null;
    var pct = KOS.hub.leafPercent(SID, cur.ref);
    return el("button", { type: "button", class: "k-subj-next", "data-ui": "study.continue", onclick: function () { KOS.show("ref", { subject: SID, ref: cur.ref }); } }, [
      el("span", { class: "k-subj-next-txt" }, [
        el("span", { class: "k-kicker", text: "Continue" }),
        el("span", { class: "k-subj-next-t" }, [el("span", { class: "k-mono", text: cur.ref }), cur.title]),
        el("span", { class: "k-bar", role: "img", "aria-label": pct + "% from evidence", style: "--p: " + pct + "%; --bar-c: var(--subj-c)" }, [el("i")])
      ]),
      el("span", { class: "k-subj-next-go", "data-state": "lit", "aria-hidden": "true", text: "→" })
    ]);
  }
  function freshChip(days, band) {
    return el("span", { class: "k-cx-age", "data-band": band || "b0", text: days == null ? "—" : days + "d" });
  }
  /* today's retrievals, from the ledger: proven, missed (with the lesson to
     reread) and what they paid (285) */
  function retrievalDay() {
    var list = todays(function (m) { return m.kind === "retrieval"; }), miss = {};
    list.forEach(function (e) { if (e.metrics.grade === "again") miss[e.metrics.id] = e.ref; else delete miss[e.metrics.id]; });
    var ids = {};
    list.forEach(function (e) { if (e.metrics.grade !== "again") ids[e.metrics.id] = 1; });
    return { n: list.length, proven: Object.keys(ids).length, paid: paidIn(list),
      misses: Object.keys(miss).map(function (id) { var cd = C().card(id); return { id: id, title: cd ? cd.title : id, lesson: C().lesson(miss[id]) }; }) };
  }
  function nextDueText() {
    var next = C().nextDue();
    return next ? "The next one is due " + (C().daysBetween(KOS.srs.todayISO(), next) === 1 ? "tomorrow." : "on " + dayLabel(next) + ".") : "Nothing else is scheduled yet.";
  }
  function rereadList(misses) {
    return el("ul", { class: "k-cx-reread", "data-ui": "code.retrieval-reread" }, misses.map(function (m) {
      return el("li", {}, [el("span", { text: m.title }), m.lesson ? el("button", { type: "button", class: "k-link", text: "Reread " + m.lesson.ref + " →", "aria-label": "Reread " + m.lesson.ref + " " + m.lesson.title,
        onclick: function () { KOS.show("ref", { subject: SID, ref: m.lesson.ref }); } }) : null].filter(Boolean));
    }));
  }
  /* after a finished session: the Daily 20, unless it is done or there is
     none; then today's kata; then the lesson to go on with */
  function nextStep() {
    var plan = C().planDay();
    if (plan && plan.task && !plan.done) return { label: "Daily 20 · " + plan.task.title, go: function () { KOS.show("code", { page: "task", id: plan.task.id, from: "daily" }); } };
    var rows = kataBank(), k = kataHeld(rows) ? null : kataToday(rows, KOS.srs.todayISO());
    if (k) return { label: "Today's kata · " + k.title, go: function () { KOS.show("code", { page: "task", id: k.id, from: "kata" }); } };
    var cur = C().stats().current;
    return cur ? { label: "Continue " + cur.ref + " " + cur.title, go: function () { KOS.show("ref", { subject: SID, ref: cur.ref }); } } : null;
  }
  function nextStepBtn(cls) {
    var n = nextStep();
    return n ? el("button", { type: "button", class: cls, "data-intent": /primary/.test(cls) ? "primary" : null, "data-ui": "code.retrieval-onward", text: n.label + " →", onclick: n.go }) : el("span");
  }
  function retrievalCard() {
    var due = C().dueCards(), rd = retrievalDay();
    var box = el("section", { class: "k-card k-cx-rdue", "data-ui": "code.retrieval-due", "aria-label": "Retrieval due" }, [
      el("div", { class: "k-card-head" }, [
        el("span", { class: "k-card-title", text: "Retrieval due" }),
        due.length ? el("span", { class: "k-card-meta", "data-tone": "code", text: plural(due.length, "skill") + (rd.proven ? " · ✓ " + rd.proven + " proven today" : "") }) : null,
        el("button", { type: "button", class: "k-link", text: "Skill map →", onclick: function () { KOS.show("code", { page: "skills" }); } })
      ].filter(Boolean))
    ]);
    if (!due.length && rd.n) {
      box.appendChild(el("p", { class: "k-cx-d20-done", "data-ui": "code.retrieval-day" }, [el("b", { text: rd.proven ? "✓ " + rd.proven + " proven today" : "✓ Done for today" }),
        (rd.misses.length ? " · " + rd.misses.length + " to reread" : "") + (rd.paid ? " · " + KOS.codeUI.payText(rd.paid) : "")]));
      if (rd.misses.length) box.appendChild(rereadList(rd.misses.slice(0, 2)));
      box.appendChild(el("p", { class: "k-cx-note", text: nextDueText() }));
      box.appendChild(nextStepBtn("k-btn"));
      return box;
    }
    if (!due.length) {
      var next = C().nextDue();
      box.appendChild(KOS.ui.emptyState({ compact: true, body: next ? "Nothing due — the next one is " + (C().daysBetween(KOS.srs.todayISO(), next) === 1 ? "tomorrow." : dayLabel(next) + ".")
        : "Nothing due. Prove a skill in a task and its first review is scheduled." }));
      return box;
    }
    /* the next two only, so the card never outgrows its row (12 December 2026);
       the count beside the title and Start retrieval cover the rest */
    due.slice(0, 2).forEach(function (r) {
      box.appendChild(el("button", { type: "button", class: "k-day-row k-cx-rrow", "data-ui": "code.retrieval-row",
        onclick: function () { KOS.show("code", { page: "retrieval", id: r.id }); } }, [
        freshChip(r.days, C().band(r.days)),
        el("span", { class: "k-day-txt" }, [
          el("span", { class: "k-day-title", text: r.title }),
          el("span", { class: "k-day-sub", text: (r.unit || "") + " · last proven " + (r.days == null ? "—" : r.days === 0 ? "today" : r.days + (r.days === 1 ? " day" : " days") + " ago") })
        ])
      ]));
    });
    box.appendChild(el("button", { type: "button", class: "k-btn", "data-ui": "code.retrieval-start", text: "Start retrieval",
      onclick: function () { KOS.show("code", { page: "retrieval" }); } }));
    return box;
  }
  function bandCounts() {
    var n = { b0: 0, b1: 0, b2: 0, b3: 0, np: 0, later: 0 };
    C().skills().forEach(function (s) { n[s.band]++; });
    return n;
  }
  function skillMapCard() {
    var n = bandCounts(), proven = n.b0 + n.b1 + n.b2 + n.b3;
    var total = Math.max(1, proven + n.np);
    var box = el("section", { class: "k-card k-cx-smcard", "data-ui": "code.skillmap-card", "aria-label": "Skill map" }, [
      cardHead("Skill map", "by days since last proven", "Open →", function () { KOS.show("code", { page: "skills" }); }),
      el("div", { class: "k-cx-bandbar", role: "img", "aria-label": proven + " proven, " + n.np + " covered but not proven" },
        ["b0", "b1", "b2", "b3", "np"].map(function (b) { return el("span", { "data-band": b, style: "--w: " + (100 * n[b] / total) + "%" }); })),
      el("div", { class: "k-cx-bands" }, [["b0", "≤7 days"], ["b1", "8–21 days"], ["b2", "22–40 days"], ["b3", "41+ days"]].map(function (b) {
        return el("div", { class: "k-cx-band" }, [el("b", { text: String(n[b[0]]) }), el("small", { text: b[1] })]);
      })),
      el("p", { class: "k-cx-note", text: proven ? proven + " proven · " + n.np + " covered, not proven" : "Concepts fill in as you prove them in code." })
    ]);
    return box;
  }
  /* ---------------- Projects: the weekend ones and Rider's ----------------
     the order the course takes (U1 … U6, Bridge B, U7 … U12; a track part
     after its track's needs; a core capstone after its stage's last unit),
     so a Rider project far ahead of the learner folds behind "Show N later
     projects" (11 December 2026). Nothing is deleted; a project's own page
     is always reachable. */
  function courseRank(ref) {
    var core = C().coreUnits().map(function (u) { return u.ref; });
    var i = core.indexOf(ref);
    if (i >= 0) return i;
    var stg = (K().STAGES || []).filter(function (s) { return s.capstone === ref; })[0];
    if (stg) return core.indexOf(stg.units[stg.units.length - 1]) + 1;
    var tr = C().branch(ref);
    if (tr) return Math.max.apply(null, [core.indexOf("B")].concat((tr.needs || []).map(function (u) { return core.indexOf(u); }))) + 1;
    return core.length + 1;
  }
  function projectLater(p) {
    var cur = C().stats().current;
    return courseRank(p.unit) - courseRank(cur ? cur.unit : "U1") > 1;
  }
  /* "Show N later projects": a real disclosure button; the choice is per
     device (state.ui.code.projectsLater) and drawn in place, no redraw */
  function laterFold(rows, make) {
    if (!rows.length) return [];
    var open = !!C().ui().projectsLater;
    var id = "k-cx-later-" + Math.random().toString(36).slice(2, 8);
    var holder = el("div", { class: "k-cx-wk-later", id: id, "data-ui": "code.projects-later-list", hidden: open ? null : "" }, rows.map(make));
    var words = function (on) { return (on ? "Hide " : "Show ") + plural(rows.length, "later project"); };
    var btn = el("button", { type: "button", class: "k-link k-cx-wk-fold", "data-ui": "code.projects-later", "aria-expanded": String(open), "aria-controls": id, text: words(open),
      onclick: function () {
        var on = btn.getAttribute("aria-expanded") !== "true";
        C().ui().projectsLater = on;
        KOS.store.save();
        btn.setAttribute("aria-expanded", String(on));
        btn.textContent = words(on);
        document.querySelectorAll("[data-ui~='code.projects-later-list']").forEach(function (h) { h.hidden = !on; });
        document.querySelectorAll("[data-ui~='code.projects-later']").forEach(function (b) { b.setAttribute("aria-expanded", String(on)); b.textContent = b === btn ? words(on) : b.textContent.replace(/^(Show|Hide)/, on ? "Hide" : "Show"); });
      } });
    return [btn, holder];
  }
  function riderReached(p) {
    var begun = function (u) { return C().lessons().some(function (l) { return l.unit === u && C().studied(l.ref); }); };
    var bridge = p.unit === "B", track = !!C().branch(p.unit);
    return begun(bridge ? "B" : p.unit) || (bridge ? C().unitState("U6").state === "done" : track ? C().unitState("B").state === "done" : C().unitState("U9").state === "done");
  }
  function riderSub(p) {
    var v = C().projectView(p.id);
    return v.payAt ? (isToday(v.payAt) ? "✓ Finished today" : "✓ Complete") : v.done ? v.done + " of " + v.total + " milestones" : riderReached(p) ? "Ready to start"
      : p.unit === "B" ? "Starts at Bridge B, after unit 6" : p.capstone ? "Capstone, after " + C().unitName(p.unit === "C4" ? "U12" : p.unit).replace(/^Unit /, "unit ")
      : "Starts with " + C().unitName(p.unit).replace(/^Unit /, "unit ");
  }
  function riderRow(p) {
    var v = C().projectView(p.id);
    return el("button", { type: "button", class: "k-day-row", "data-ui": "code.project-row", "data-project": p.id,
      onclick: function () { KOS.show("code", { page: "project", id: p.id }); } }, [
      el("span", { class: "k-day-bar", style: "--row-c: var(--code)", "aria-hidden": "true" }),
      el("span", { class: "k-day-txt" }, [el("span", { class: "k-day-title", text: p.title }), el("span", { class: "k-day-sub", text: riderSub(p) })]),
      el("span", { class: "k-day-when", text: v.total ? v.done + "/" + v.total : "" })
    ]);
  }
  /* skill-gated: the furthest lesson still to cover (12 December 2026) */
  function wkOpensAfter(v) { return "Opens after " + (v.opensAfter || (v.unit === "B" ? "Bridge B" : C().unitName(v.unit).replace(/^Unit /, "unit "))); }
  function wkSub(v) {
    return v.done ? "✓ Done · reward paid" : !v.open ? wkOpensAfter(v) : v.passed ? v.passed + " of " + v.total + " steps passed" : "Ready · " + (C().weekend(v.id).hours || "1–2 hours");
  }
  function hasFeedback(id) { var W = C().state().weekend || {}; return !!(W[id] && W[id].feedback); }
  function weekendCard() {
    /* the in-app weekend project first, then the Rider project that matters
       now; the ones far ahead fold behind "Show N later projects". A
       capstone's project is reached from its capstone, not listed here */
    var ps = C().projects().filter(function (p) { return !p.capstone; });
    /* a project finished TODAY keeps its place until the day ends (308), as
       the Daily 20 does; the next one waits behind "Do another?" */
    var held = C().weekendViews().filter(function (v) { return isToday(v.done); }).sort(function (a, b) { return b.done - a.done; })[0];
    var after = C().weekendNext(), wn = held || after;
    /* Saturday and Sunday: the card says so and takes the subject's
       colour, and an open project's button is the primary one */
    var dow = new Date().getDay(), wkend = dow === 0 || dow === 6;
    var box = el("section", { class: "k-card k-cx-weekend", "data-ui": "code.weekend", "aria-label": "Projects", "data-state": wkend ? "weekend" : null },
      [cardHead("Projects", wkend ? "this weekend" : "weekend · in Rider", "All →", function () { KOS.show("code", { page: "weekend" }); })]);
    if (wn) {
      var w = C().weekend(wn.id), go = function () { KOS.show("code", { page: "weekend", id: wn.id }); };
      var first = String(w.brief && w.brief[0] || "").split(/(?<=\.)\s/)[0].replace(/`/g, "");
      box.appendChild(el("div", { class: "k-cx-wkfeat", "data-ui": "code.weekend-next", "data-state": wn.done ? "done" : wn.open ? "open" : "later" }, [
        el("span", { class: "k-kicker", text: (wkend && wn.open && !wn.done ? "This weekend · " : "Weekend project · ") + (wn.unit === "B" ? "Bridge B" : wn.unit) }),
        el("h2", { class: "k-cx-wkfeat-t", text: wn.title }),
        first ? el("p", { class: "k-cx-wkfeat-p", text: first }) : null,
        el("span", { class: "k-bar k-bar--6", role: "img", "aria-label": wn.passed + " of " + wn.total + " steps passed",
          style: "--p: " + Math.round(100 * wn.passed / Math.max(1, wn.total)) + "%; --bar-c: var(--subj-c)" }, [el("i")]),
        el("span", { class: "k-cx-wkfeat-f", "data-ui": held ? "code.weekend-held" : null }, [el("span", { text: held ? "✓ Finished today" : wkSub(wn) }), el("span", { class: "k-muted", text: KOS.codeUI.payText(held && paidToday("weekend", wn.id) || w.reward || {}) })]),
        held ? el("div", { class: "k-cx-d20-go" }, [
          el("button", { type: "button", class: "k-btn", "data-ui": "code.weekend-open-done", text: hasFeedback(wn.id) ? "See feedback" : "Get feedback", onclick: go }),
          after && after.open && !after.done ? el("button", { type: "button", class: "k-btn k-btn--quiet", "data-ui": "code.weekend-another", text: "Do another?", title: after.title,
            onclick: function () { KOS.show("code", { page: "weekend", id: after.id }); } }) : null
        ].filter(Boolean)) : wn.done ? null : el("div", { class: "k-cx-d20-go" }, [
          el("button", { type: "button", class: "k-btn" + (wkend && wn.open ? " k-btn--primary" : ""), "data-intent": wkend && wn.open ? "primary" : null,
            "data-ui": "code.weekend-go", text: !wn.open ? "Look at the steps" : wn.passed ? "▶ Continue step " + (wn.passed + 1) : "▶ Start", onclick: go })
        ])
      ].filter(Boolean)));
    }
    var more = wn && !held ? C().weekendReady() - (wn.open && !wn.done ? 1 : 0) : 0;
    if (more > 0) box.appendChild(el("button", { type: "button", class: "k-link k-cx-wk-more", "data-ui": "code.weekend-more",
      text: plural(more, "more project") + " ready →", onclick: function () { KOS.show("code", { page: "weekend" }); } }));
    if (!ps.length && !wn) { box.appendChild(KOS.ui.emptyState({ compact: true, body: "No projects yet." })); return box; }
    var rank = function (p) { var v = C().projectView(p.id); return v.payAt ? (isToday(v.payAt) ? -1 : 3) : v.done ? 0 : riderReached(p) ? 1 : 2; };
    var near = ps.filter(function (p) { return !projectLater(p); }), far = ps.filter(projectLater);
    var now = near.map(function (p, i) { return { p: p, i: i, r: rank(p) }; }).sort(function (a, b) { return a.r - b.r || a.i - b.i; }).map(function (x) { return x.p; })[0];
    if (now) box.appendChild(riderRow(now));
    laterFold(far, riderRow).forEach(function (n) { box.appendChild(n); });
    return box;
  }

  /* ======================================================================
     Weekend projects: #/code/weekend lists them, #/code/weekend/<id> is one
     (the brief, the staged steps, the reward and a reflection). The steps
     are tasks (bank "weekend") opened on the task page; the project pays
     once, when its last step passes (KOS.code.award). A render writes
     nothing; the reflection is saved as it is typed.
     ====================================================================== */
  function wkCard(v, pick) {
    var w = C().weekend(v.id);
    var st = v.done ? "done" : !v.open ? "later" : v.passed ? "started" : "open";
    return el("button", { type: "button", class: "k-cx-branch k-cx-wkcard", "data-ui": "code.weekend-row", "data-id": v.id, "data-state": st + (pick ? " pick" : ""),
      onclick: function () { KOS.show("code", { page: "weekend", id: v.id }); } }, [
      el("span", { class: "k-cx-branch-h" }, [el("span", { class: "k-mono", text: v.lesson }), el("b", { text: v.title }),
        el("small", { "data-ui": "code.weekend-state", text: v.done ? "✓ Done" : !v.open ? wkOpensAfter(v) : pick ? "This weekend" : v.passed ? "Under way" : "Ready" })]),
      el("span", { class: "k-cx-wkcard-p", text: String(w.brief && w.brief[0] || "").split(/(?<=\.)\s/)[0].replace(/`/g, "") }),
      el("span", { class: "k-bar k-bar--6", role: "img", "aria-label": v.passed + " of " + v.total + " steps passed", style: "--p: " + Math.round(100 * v.passed / Math.max(1, v.total)) + "%" }, [el("i")]),
      el("span", { class: "k-cx-branch-f" }, [el("span", { text: v.passed + " of " + v.total + " steps" }), el("span", { text: w.hours || "1–2 hours" }),
        el("span", { class: "k-muted", text: KOS.codeUI.payText(w.reward || {}) })])
    ]);
  }
  /* Ready now first (the weekend's pick leading), then every project unit
     by unit in course order, each where it sits in its unit (12 December
     2026: skill-gated, several a unit) */
  function pageWeekend(main, arg) {
    if (arg && arg.id && C().weekend(arg.id)) return pageWeekendOne(main, arg.id);
    if (arg && arg.id && !C().weekend(arg.id)) { redirectCode("weekend", arg.id, "code", { page: "weekend" }, "That weekend project was not found."); return; }
    var list = C().weekendViews();
    var done = list.filter(function (v) { return v.done; }).length;
    var pick = C().weekendNext();
    main.appendChild(KOS.ui.pageHeader({ kicker: "Code", title: "Projects",
      sub: "Weekend projects, Rider projects and capstones · " + done + " of " + list.length + " weekend projects done" }));
    var wrap = el("div", { class: "k-cx-wk", "data-ui": "code.weekend-page" });
    main.appendChild(wrap);
    var ready = list.filter(function (v) { return v.open && !v.done; });
    if (pick && pick.open && !pick.done) ready = [pick].concat(ready.filter(function (v) { return v.id !== pick.id; }));
    /* nothing ready yet: the row shows the next ones to open instead, so
       it is never an empty band */
    var soon = ready.length ? [] : list.filter(function (v) { return !v.open && !v.done; }).slice(0, 4);
    wrap.appendChild(KOS.ui.sectionHeader({ title: ready.length ? "Ready now" : "Opening next", sub: ready.length ? plural(ready.length, "project") + " you have the skills for"
      : soon.length ? "none ready yet: each opens after the lesson it names" : "every project is done" }));
    /* Ready now is one scrolling row (any count fills it, no gaps) beside
       a fixed "How a weekend works" column */
    var how = el("div", { class: "k-cx-branch k-cx-wkcard k-cx-wkhow", "data-ui": "code.weekend-how" }, [
      el("span", { class: "k-cx-branch-h" }, [el("b", { text: "How a weekend works" })]),
      el("ul", { class: "k-cx-wk-prompts" }, [
        el("li", { text: "A project opens once you've covered the lessons its skills come from — part-way through a unit, not only at its end." }),
        el("li", { text: "Each step is a task that builds on the one before." }),
        el("li", { text: "Steps pay nothing alone: the reward pays once, when the last step passes." }),
        el("li", { text: "Finish with a short reflection, kept on this device." })])
    ]);
    var cards = ready.length ? ready.map(function (v, i) { return wkCard(v, i === 0 && pick && v.id === pick.id); }) : soon.map(function (v) { return wkCard(v, false); });
    var row = el("div", { class: "k-cx-wk-readyrow", "data-ui": ready.length ? "code.weekend-ready" : "code.weekend-soon" }, cards.length ? cards
      : [el("p", { class: "k-cx-note", text: "Every weekend project is done." })]);
    wrap.appendChild(el("div", { class: "k-cx-wk-ready" }, [
      cards.length > 1 ? KOS.ui.scroller(row, { label: ready.length ? "Projects ready now" : "Projects opening next", prevLabel: "Scroll to earlier projects", nextLabel: "Scroll to more projects" }) : row,
      how]));
    var unitsIn = [];
    list.forEach(function (v) { if (unitsIn.indexOf(v.unit) === -1) unitsIn.push(v.unit); });
    var byUnit = el("div", { class: "k-cx-wk-units", "data-ui": "code.weekend-list" });
    unitsIn.forEach(function (u) {
      var mine = list.filter(function (v) { return v.unit === u; }), U = C().unit(u);
      byUnit.appendChild(el("section", { class: "k-cx-wk-unit", "aria-label": (u === "B" ? "Bridge B" : u) + " projects" }, [
        KOS.ui.sectionHeader({ title: (u === "B" ? "Bridge B" : u) + (U ? " · " + U.title : ""), sub: mine.filter(function (v) { return v.done; }).length + " of " + mine.length + " done" }),
        el("div", { class: "k-cx-wk-unitgrid" }, mine.map(function (v) { return wkCard(v, false); }))
      ]));
    });
    wrap.appendChild(byUnit);
    /* the Rider projects, the ones far ahead folded, then the capstones */
    var ps = C().projects().filter(function (p) { return !p.capstone; });
    var near = ps.filter(function (p) { return !projectLater(p); }), far = ps.filter(projectLater);
    var rider = el("section", { class: "k-card k-cx-wk-rider", "data-ui": "code.rider-list", "aria-labelledby": "k-cx-wk-rider-h" }, [
      el("div", { class: "k-card-head" }, [el("h2", { class: "k-card-title", id: "k-cx-wk-rider-h", text: "In Rider" }),
        el("span", { class: "k-card-meta", text: plural(ps.length, "project") + " · proven by the validator's report" })])
    ]);
    var fold = laterFold(far, riderRow);
    if (near.length) rider.appendChild(el("div", { class: "k-cx-wk-rows" }, near.map(riderRow)));
    /* the note and the fold's button share one line */
    rider.appendChild(el("div", { class: "k-cx-wk-riderfoot" }, [
      near.length ? null : el("p", { class: "k-cx-note", text: "Nothing in Rider yet: the first project starts at Bridge B, after unit 6." }), fold[0] || null].filter(Boolean)));
    if (fold[1]) { fold[1].classList.add("k-cx-wk-rows"); rider.appendChild(fold[1]); }
    wrap.appendChild(rider);
    var caps = Object.keys(K().CAPSTONES || {}).filter(function (id) { return C().capstone(id); });
    if (caps.length) wrap.appendChild(el("section", { class: "k-card k-cx-wk-rider", "data-ui": "code.capstone-list", "aria-labelledby": "k-cx-wk-caps-h" }, [
      el("div", { class: "k-card-head" }, [el("h2", { class: "k-card-title", id: "k-cx-wk-caps-h", text: "Capstones" }),
        el("span", { class: "k-card-meta", text: plural(caps.length, "capstone") + " · one closes each stage, and some tracks" })]),
      el("div", { class: "k-cx-wk-rows" }, caps.map(capRow))
    ]));
  }
  function capRow(id) {
    var c = C().capstone(id), v = C().capView(id), b = v.build;
    var stg = (K().STAGES || []).filter(function (x) { return x.capstone === id; })[0];
    return el("button", { type: "button", class: "k-day-row", "data-ui": "code.capstone-row", "data-id": id, onclick: function () { KOS.show("code", { page: "capstone", id: id }); } }, [
      el("span", { class: "k-day-bar", style: "--row-c: var(--code)", "aria-hidden": "true" }),
      el("span", { class: "k-day-txt" }, [el("span", { class: "k-day-title", text: c.title }),
        el("span", { class: "k-day-sub", text: (c.track ? "Track " + c.track : stg ? "Stage " + stg.id : "Capstone") + (c.project ? " · in Rider" : "") + " · " + (v.passAt ? "✓ Passed" : b.done ? "under way" : C().capStage(id) === "next" ? "ready to start" : stg ? "after " + unitName(stg.units[stg.units.length - 1]).replace(/^Unit /, "unit ") : "after the track") })]),
      el("span", { class: "k-day-when", text: b.done + "/" + b.milestones.length })
    ]);
  }

  function pageWeekendOne(main, id) {
    var w = C().weekend(id), v = C().weekendView(id);
    var steps = w.steps.map(function (s) { return C().task(s); }).filter(Boolean);
    var firstOpen = steps.filter(function (t) { return !C().taskState(t.id).passAt; })[0];
    main.appendChild(KOS.ui.pageHeader({ kicker: "Code · Weekend project · " + (v.unit === "B" ? "Bridge B" : C().unitName(v.unit)), title: w.title,
      sub: (w.hours || "1–2 hours") + " · " + plural(v.total, "step") + (v.open ? "" : " · " + wkOpensAfter(v).toLowerCase()) }));
    var crumb = el("nav", { class: "k-cx-crumb", "aria-label": "Breadcrumb" }, [
      el("button", { type: "button", class: "k-link", text: "Code", onclick: function () { KOS.show("subject", SID); } }), " › ",
      el("button", { type: "button", class: "k-link", "data-ui": "code.weekend-all", text: "Projects", onclick: function () { KOS.show("code", { page: "weekend" }); } })
    ]);
    var stepList = el("ol", { class: "k-cx-rp-ms k-cx-wk-steps", "data-ui": "code.weekend-steps" }, steps.map(function (t, i) {
      var s = C().taskState(t.id), prev = i ? C().taskState(steps[i - 1].id).passAt : true;
      var st = s.passAt ? "pass" : t === firstOpen && prev ? "next" : "locked";
      /* a step is never shut (invariant 2): "after step n" is advice */
      return el("li", {}, [el("button", { type: "button", class: "k-cx-rp-m k-cx-wk-step", "data-ui": "code.weekend-step", "data-id": t.id, "data-state": st,
        "aria-label": "Step " + (i + 1) + ", " + t.title + ": " + (st === "pass" ? "passed" : st === "next" ? "next" : "after step " + i),
        onclick: function () { KOS.show("code", { page: "task", id: t.id, from: "weekend" }); } }, [
        el("span", { class: "k-cx-rp-mh" }, [el("b", { class: "k-mono", text: String(i + 1) }), el("span", { text: t.title }),
          el("span", { class: "k-cx-rp-badge", "data-ui": "code.weekend-step-state", text: st === "pass" ? "✓ Passed" : st === "next" ? "Next →" : "After step " + i })]),
        el("span", { class: "k-cx-note", text: (TIER[t.tier] || "Core") + " · " + (t.minutes || 20) + " min · " + (t.concepts || []).map(function (c) { var cc = C().concept(c); return cc ? cc.name : c; }).join(", ") })
      ])]);
    }));
    var go = firstOpen
      ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "code.weekend-go", text: (v.passed ? "Carry on · step " : "Start · step ") + (steps.indexOf(firstOpen) + 1) + " →",
          onclick: function () { KOS.show("code", { page: "task", id: firstOpen.id, from: "weekend" }); } }) : null;
    /* the crumb sits above the two columns so their first cards line up */
    main.appendChild(crumb);
    var D = v.done && KOS.codeDone ? KOS.codeDone : null, f = D ? D.facts(id) : null, fbCard = null;
    var mainCol = [
      el("section", { class: "k-card k-cx-capcard", "data-ui": "code.weekend-brief" }, [
        el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "The brief" }), el("span", { class: "k-card-meta", text: "what you will build" })]),
        el("div", { class: "k-prose k-cx-capbrief", html: KOS.content.renderBlocks(w.brief || []) }),
        el("div", { class: "k-cx-capacts" }, [go, !v.open ? el("span", { class: "k-cx-note", "data-ui": "code.weekend-opens", text: wkOpensAfter(v) + ": its skills come from that unit. You can still look." }) : null].filter(Boolean))
      ]),
      el("section", { class: "k-card k-cx-capcard" }, [
        el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Steps" }), el("span", { class: "k-card-meta", text: "each builds on the last · hints on every step" })]),
        stepList])
    ];
    /* the side: progress and the reward, the skills, the reflection */
    var note = el("textarea", { class: "k-input k-cx-wk-note", "data-ui": "code.weekend-note", rows: "6", "aria-label": "Your reflection" });
    note.value = v.note || "";
    /* saved as it is typed (290), and at once on leaving the box or the page.
       The feedback card reads it, so its "Include my reflection" follows */
    var saved = el("span", { class: "k-cx-note", role: "status", "data-ui": "code.weekend-note-status", text: v.note ? "Saved" : "Saved as you type" });
    var kept = note.value;
    function saveNote() {
      if (note.value === kept) return;
      kept = note.value;
      C().weekendNote(id, kept);
      saved.textContent = "Saved";
      if (f) { f.note = kept; if (fbCard && fbCard.noteChanged) fbCard.noteChanged(); }
    }
    var noteSoon = KOS.ui.debounce(function () { saveNote(); saved.textContent = kept ? "Saved" : "Saved as you type"; }, 500);
    note.addEventListener("input", function () { saved.textContent = "Saving…"; noteSoon(); });
    note.addEventListener("blur", function () { saveNote(); saved.textContent = kept ? "Saved" : "Saved as you type"; });
    if (KOS.view && KOS.view.onDispose) KOS.view.onDispose(saveNote);
    var side = [
      el("section", { class: "k-card k-cx-capcard", "data-ui": "code.weekend-progress" }, [
        el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Progress" }), el("span", { class: "k-card-meta", "data-ui": "code.weekend-count", text: v.passed + " of " + v.total + " passed" })]),
        el("span", { class: "k-bar k-bar--6", role: "img", "aria-label": v.passed + " of " + v.total + " steps passed", style: "--p: " + Math.round(100 * v.passed / Math.max(1, v.total)) + "%" }, [el("i")]),
        el("p", { class: "k-cx-note", "data-ui": "code.weekend-reward", text: v.done ? "✓ Done · " + KOS.codeUI.payText(w.reward || {}) + " paid" : "Reward when every step passes: " + KOS.codeUI.payText(w.reward || {}) + ". Steps alone pay nothing." })
      ]),
      el("section", { class: "k-card k-cx-capcard" }, [
        el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Skills it uses" })]),
        conceptChips(w.skills || [])
      ]),
      (v.done || v.passed || v.note) ? el("section", { class: "k-card k-cx-capcard", "data-ui": "code.weekend-reflect" }, [
        el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Reflection" }), el("span", { class: "k-card-meta", text: "for you; sent only if you include it" })]),
        el("ul", { class: "k-cx-wk-prompts" }, (w.reflect || []).map(function (r) { return el("li", { text: r }); })),
        note,
        el("div", { class: "k-cx-capacts" }, [saved])
      ]) : el("section", { class: "k-card k-cx-capcard" }, [
        el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Reflection" })]),
        el("p", { class: "k-cx-note", text: "Once you are under way, three questions to look back with: what was hard, and what you would change." })])
    ];
    /* a finished project opens on its completion (13 December 2026): the
       congratulation and figures across the top, then what to improve and
       the feedback round trip beside the code, the skills, the reflection
       and what next; the steps and the brief stay below */
    if (f) {
      main.appendChild(D.hero(f));
      fbCard = D.feedbackCard(f, function () { KOS.rerender(); });
      mainCol = [D.improveCard(f), fbCard, mainCol[1], mainCol[0]];
      side = [D.nextCard(f), D.codeCard(f), side[1], side[2]];
    }
    main.appendChild(el("div", { class: "k-cx-wk k-cx-capgrid", "data-ui": "code.weekend-project", "data-id": id, "data-state": f ? "done" : null }, [
      el("div", { class: "k-cx-capmain" }, mainCol), el("aside", { class: "k-cx-capside" }, side)]));
  }
  function laterCard() {
    var items = C().laterList();
    var box = el("section", { class: "k-card k-cx-later", "data-ui": "code.later", "aria-label": "For the computer" }, [
      cardHead("For the computer", items.length ? plural(items.length, "saved") : "saved on the phone")
    ]);
    if (!items.length) {
      box.appendChild(KOS.ui.emptyState({ compact: true, body: "Nothing saved. On a phone, “Save for the computer” keeps a task here." }));
      return box;
    }
    function makeRow(it) {
      var t = it.kind === "task" ? C().task(it.id) : null;
      var L = it.ref ? C().lesson(it.ref) : null;
      var title = t ? t.title : L ? it.ref + " " + L.title : it.id;
      return el("div", { class: "k-cx-laterrow" }, [
        el("button", { type: "button", class: "k-day-row", "data-ui": "code.later-row",
          onclick: function () { if (t) KOS.show("code", { page: "task", id: t.id }); else if (L) KOS.show("ref", { subject: SID, ref: it.ref }); } }, [
          el("span", { class: "k-day-txt" }, [
            el("span", { class: "k-day-title", text: title }),
            el("span", { class: "k-day-sub", text: (it.kind === "task" ? "Task" : "Lesson") + " · " + DOW[new Date(it.at).getDay()] })
          ]),
          el("span", { class: "k-muted", "aria-hidden": "true", text: "→" })
        ]),
        el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", "aria-label": "Remove " + title + " from For the computer", text: "✕",
          onclick: function () { C().dropLater(it.key); KOS.rerender(); } })
      ]);
    }
    items.slice(0, 4).forEach(function (it) { box.appendChild(makeRow(it)); });
    if (items.length > 4) {
      var extraId = "k-cx-later-extra";
      var extra = el("div", { class: "k-cx-later-extra", id: extraId, "data-ui": "code.later-extra", hidden: "" }, items.slice(4).map(makeRow));
      var btn = el("button", { type: "button", class: "k-link k-cx-later-fold", "data-ui": "code.later-more", "aria-expanded": "false", "aria-controls": extraId,
        text: "Show all (" + items.length + ")",
        onclick: function () {
          var open = extra.hidden;
          extra.hidden = !open;
          btn.setAttribute("aria-expanded", String(open));
          btn.textContent = open ? "Show fewer" : "Show all (" + items.length + ")";
        } });
      box.appendChild(extra);
      box.appendChild(btn);
    }
    return box;
  }
  function statusLine() {
    return el("div", { class: "k-cx-status", "data-ui": "code.status-line" }, [
      el("span", {}, [el("span", { class: "k-cx-live", "aria-hidden": "true" }), " Runner ", el("b", { text: "In-app" }), " · " + (online() ? "works offline" : "offline")]),
      el("span", { text: "Full .NET runtime " + ({ ready: "ready", idle: "on this device", downloading: "downloading", failed: "stopped", offline: "offline", file: "needs http(s)" }[KOS.codeRun.runtime().state] || "not downloaded") }),
      el("span", { text: "GitHub not connected" }),
      el("button", { type: "button", class: "k-link", "data-ui": "code.settings-open", text: "Code settings ›", onclick: function () { KOS.show("code", { page: "settings" }); } })
    ]);
  }

  /* ======================================================================
     26b · the curriculum map
     ====================================================================== */
  function pageMap(main) {
    var ui = C().ui();
    var strand = ui.mapStrand || "all";
    main.appendChild(KOS.ui.pageHeader({ kicker: "Study · Code", title: "Curriculum map", sub: "Core path, deepening modules and tracks" }));
    var bar = el("div", { class: "k-cx-mapbar" });
    var seg = el("div", { class: "k-seg k-seg--quiet", "data-ui": "code.strand-filter", role: "radiogroup", "aria-label": "Strand" });
    [["all", "All"], ["L", "C#"], ["E", "Engineering"], ["S", "Computer science"]].forEach(function (o) {
      seg.appendChild(el("button", { type: "button", class: "k-seg-item", role: "radio", "aria-checked": String(strand === o[0]), "data-v": o[0],
        tabindex: strand === o[0] ? "0" : "-1", "data-state": strand === o[0] ? "active" : null, text: o[1],
        onclick: function () { pick(o[0]); } }));
    });
    seg.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var order = ["all", "L", "E", "S"], i = order.indexOf(strand) + (e.key === "ArrowRight" ? 1 : -1);
      if (i < 0 || i >= order.length) return;
      e.preventDefault(); pick(order[i]);
      var b = seg.querySelector('[data-v="' + order[i] + '"]'); if (b) b.focus();
    });
    bar.appendChild(seg);
    bar.appendChild(el("p", { class: "k-cx-banner", "data-tone": "info" }, [
      el("span", { "aria-hidden": "true", text: "↗ " }),
      "Units open in order: each once every lesson of the one before is finished (notes read, listings run, a task passed); a track or module once the units it builds on are. “Coming later” is outlined but not written yet: " + comingLater() + "."
    ]));
    main.appendChild(bar);
    var grid = el("div", { class: "k-cx-map" });
    main.appendChild(grid);
    function has(list) { return strand === "all" || (list || []).indexOf(strand) >= 0; }
    function pick(v) {
      strand = v; ui.mapStrand = v; KOS.store.save();
      [].forEach.call(seg.children, function (b) { var on = b.getAttribute("data-v") === v; b.setAttribute("aria-checked", String(on)); b.setAttribute("tabindex", on ? "0" : "-1"); KOS.ui.state(b, "active", on); });
      draw();
      var n = grid.querySelectorAll("[data-ui~='code.map-row'], [data-ui~='code.branch']").length;
      announce(v === "all" ? "Showing every place." : "Showing " + n + " places in " + ({ L: "C#", E: "Engineering", S: "Computer science" })[v] + ".");
    }
    function draw() {
      grid.innerHTML = "";
      var core = el("section", { class: "k-card k-cx-mapcore", "aria-labelledby": "k-cx-map-core" }, [
        el("div", { class: "k-card-head" }, [el("h2", { class: "k-card-title", id: "k-cx-map-core", text: "Core path" }),
          el("span", { class: "k-card-meta", text: "4 stages · Bridge B · " + C().coreLessons().length + " lessons · 4 capstones" })])
      ]);
      var tbl = el("div", { class: "k-cx-maptbl", role: "table", "aria-label": "Core path" }, [
        el("div", { class: "k-cx-maprow k-cx-maprow--h", role: "row" }, ["Unit", "Lessons", "Strand", "Where it runs", "Status"].map(function (h) {
          return el("span", { role: "columnheader", text: h });
        }))
      ]);
      K().STAGES.forEach(function (stg) {
        var rows = stg.units.map(C().unit).filter(function (u) { return u && has(u.strands); });
        if (!rows.length && strand !== "all") { tbl.appendChild(el("div", { class: "k-cx-mapstage", role: "row" }, [el("span", { role: "cell", text: stg.bridge ? "Between stages 2 and 3 · Bridge B" : "Stage " + stg.id + " · " + stg.title })])); return; }
        tbl.appendChild(el("div", { class: "k-cx-mapstage", role: "row" }, [el("span", { role: "cell" }, stg.bridge
          ? ["Between stages 2 and 3 · ", el("b", { text: "Bridge B · Your real toolkit" })]
          : [el("span", { class: "k-mono", text: "Stage " + stg.id + " " }), el("b", { text: stg.title })])]));
        rows.forEach(function (u) {
          var us = C().unitState(u.ref), lk = us.released ? C().lock(u.ref) : null;
          tbl.appendChild(el("button", { type: "button", class: "k-cx-maprow", role: "row", "data-ui": "code.map-row", "data-state": lk ? us.state + " locked" : us.state,
            onclick: function () { if (lk) KOS.studyLock.open({ title: unitName(u.ref) + " · " + u.title, lock: lk }); else openUnit(u.ref); } }, [
            el("span", { role: "cell", class: "k-cx-mapunit" }, [el("span", { class: "k-cx-sq", "data-state": us.state, "aria-hidden": "true", text: us.state === "done" ? "✓" : u.ref }), u.title]),
            el("span", { role: "cell", class: "k-mono", text: String(us.total) }),
            el("span", { role: "cell" }, [KOS.codeUI.strands(u.strands)]),
            el("span", { role: "cell" }, [KOS.codeUI.where(u.where)]),
            el("span", { role: "cell", class: "k-cx-mapst" }, us.state === "done" ? ["✓ Done"] : us.state === "current" || us.state === "started" ? [learnedText(us) + (us.state === "current" ? " · now" : "")] : lk ? [KOS.studyLock.foot(lk)] : [us.released ? "Open" : "Coming later"])
          ]));
        });
        if (stg.capstone && strand === "all") {
          var cap = K().CAPSTONES[stg.capstone], cst = C().capStage(stg.capstone), ready = !!C().capstone(stg.capstone);
          tbl.appendChild(el(ready ? "button" : "div", { type: ready ? "button" : null, class: "k-cx-maprow k-cx-mapcap", role: "row", "data-ui": ready ? "code.map-capstone" : null, "data-state": cst,
            onclick: ready ? (function (cid) { return function () { KOS.show("code", { page: "capstone", id: cid }); }; })(stg.capstone) : null }, [
            el("span", { role: "cell", class: "k-cx-mapunit" }, [el("span", { class: "k-cx-dia", "data-state": cst, "aria-hidden": "true" }), "Capstone " + stg.capstone.slice(1) + " · " + cap.title]),
            el("span", { role: "cell" }), el("span", { role: "cell" }), el("span", { role: "cell" }, [KOS.codeUI.where(cap.where)]),
            el("span", { role: "cell", class: "k-cx-mapst", text: cst === "passed" ? "✓ Passed" : cst === "next" ? "Next · open any time" : ready ? "After stage " + stg.id : "Coming later" })
          ]));
        }
      });
      core.appendChild(tbl);
      grid.appendChild(core);
      var side = el("div", { class: "k-cx-mapside" });
      side.appendChild(branchGroup("Deepening", "optional modules that go further into a core unit", K().DEEPENING.filter(function (t) { return has(t.strands); })));
      side.appendChild(branchGroup("Tracks", "whole areas of programming; each has a taster and a capstone", K().TRACKS.filter(function (t) { return has(t.strands); })));
      grid.appendChild(side);
    }
    function branchGroup(title, sub, items) {
      var sec = el("section", { class: "k-cx-branches", "aria-label": title }, [
        el("div", { class: "k-sectionhead" }, [el("h2", { text: title }), el("span", { class: "k-sectionhead-sub", text: sub })])
      ]);
      if (!items.length) { sec.appendChild(el("p", { class: "k-cx-note", text: "No " + title.toLowerCase() + " in this strand yet." })); return sec; }
      sec.appendChild(el("div", { class: "k-cx-branchgrid" }, items.map(branchCard)));
      return sec;
    }
    draw();
  }
  function needMet(u) { var us = C().unitState(u); return us.state === "done"; }
  /* a track's state, from its parts in the spine: written whole, part
     written, or not started */
  function trackState(t) {
    var parts = (KOS_DATA.code.sections || []).filter(function (s) { return s.track === t.id; });
    var rel = parts.filter(function (s) { return C().unitState(s.ref).released; }).length;
    return !rel ? "Coming later" : rel === parts.length ? "All " + parts.length + " parts" : rel + " of " + parts.length + " parts";
  }
  function branchCard(t) {
    var met = (t.needs || []).filter(needMet).length;
    var lk = trackState(t) === "Coming later" ? null : C().lock(t.id);
    return el("button", { type: "button", class: "k-cx-branch", "data-ui": "code.branch", "data-state": trackState(t) === "Coming later" ? "later" : lk ? "locked" : null,
      onclick: function () { KOS.show("code", { page: "track", id: t.id }); } }, [
      el("span", { class: "k-cx-branch-h" }, [el("span", { class: "k-mono", text: t.id }), el("b", { text: t.title }), el("small", { text: trackState(t) })]),
      el("span", { class: "k-cx-needs" }, ["needs:"].concat((t.needs || []).map(function (u) {
        var ok = needMet(u);
        return el("span", { class: "k-cx-need", "data-state": ok ? "met" : null, text: (ok ? "✓ " : "") + unitName(u) });
      }))),
      el("span", { class: "k-cx-branch-f" }, [KOS.codeUI.strands(t.strands), KOS.codeUI.where(t.where), el("span", { text: t.lessons + " lessons" }),
        t.taster ? el("span", { class: "k-muted", text: "· taster: " + t.taster }) : null].filter(Boolean)),
      lk ? KOS.studyLock.foot(lk) : null,
      met === (t.needs || []).length && met ? el("span", { class: "sr-only", text: "Every need met." }) : null
    ].filter(Boolean));
  }

  /* ======================================================================
     26t · a track or deepening module
     ====================================================================== */
  function pageTrack(main, id) {
    var t = K().TRACKS.concat(K().DEEPENING).filter(function (x) { return x.id === id; })[0];
    if (!t) { redirectCode("track", id, "code", { page: "map" }, "That Code track was not found."); return; }
    var isTrack = id.charAt(0) !== "D";
    /* a track whose parts are in the spine lists them, part by part */
    var parts = C().units().filter(function (u) { return u.track === id; });
    var written = parts.filter(function (u) { return C().released(u.ref); });
    main.appendChild(KOS.ui.pageHeader({ kicker: "Code · " + (isTrack ? "Tracks" : "Deepening"), title: t.id + " · " + t.title,
      sub: parts.length ? t.lessons + " lessons in " + parts.length + " parts · " + (written.length ? written.length + " of " + parts.length + " parts written" : "the parts are outlined; each is released whole")
        : t.lessons + " lessons · coming later: the outline is here, the lessons are not written yet" }));
    var met = (t.needs || []).filter(needMet).length;
    main.appendChild(el("div", { class: "k-cx-track" }, [
      el("section", { class: "k-card", "aria-label": "Overview" }, [
        el("span", { class: "k-kicker", text: "Overview" }),
        el("p", { class: "k-cx-track-about", text: t.about }),
        el("div", { class: "k-cx-branch-f" }, [KOS.codeUI.strands(t.strands), KOS.codeUI.where(t.where)]),
        el("p", { class: "k-cx-note", text: K().WHERE[t.where] ? K().WHERE[t.where].hint : "" })
      ]),
      el("section", { class: "k-card", "aria-label": "Builds on" }, [
        el("span", { class: "k-kicker", text: "Builds on" }),
        el("div", { class: "k-cx-needs" }, (t.needs || []).map(function (u) {
          var ok = needMet(u);
          return el("button", { type: "button", class: "k-cx-need", "data-state": ok ? "met" : null, text: (ok ? "✓ " : "○ ") + unitName(u),
            onclick: function () { openUnit(u); } });
        })),
        el("p", { class: "k-cx-note", "data-ui": "code.track-lock", text: met === (t.needs || []).length || !C().lock(t.id) ? "Every need is met: the " + (isTrack ? "track" : "module") + " is open." : "The " + (isTrack ? "track" : "module") + " opens once every unit above is finished; each links to its lessons." })
      ]),
      parts.length ? null : el("section", { class: "k-card", "aria-label": "Lessons" }, [
        el("span", { class: "k-kicker", text: "Lessons" }),
        KOS.ui.emptyState({ compact: true, title: "Arrives in its own release", body: "Tracks and deepening modules are released one at a time after the core path, each written to the same depth as the core lessons." + (t.taster ? " Its taster: " + t.taster + "." : "") })
      ])
    ].filter(Boolean)));
    if (parts.length) main.appendChild(el("section", { class: "k-cx-parts", "data-ui": "code.track-parts", "aria-label": "Parts" }, parts.map(function (u) {
      var us = C().unitState(u.ref), rel = us.released;
      return el("section", { class: "k-card k-cx-part", "data-state": rel ? null : "later", "aria-label": u.ref + " " + u.title }, [
        el("div", { class: "k-card-head" }, [
          el("span", { class: "k-card-title" }, [el("span", { class: "k-mono", text: u.ref + " · " }), u.title]),
          el("span", { class: "k-card-meta", text: rel ? us.done + " of " + us.total + " done" : "coming later" })
        ]),
        el("div", { class: "k-cx-branch-f" }, [KOS.codeUI.strands(u.strands), KOS.codeUI.where(u.where)]),
        u.project && rel ? (function () {
          /* the part's project: its clue tasks in order, the next one to do */
          var ts = u.project.tasks.map(function (id) { return C().task(id); }).filter(Boolean);
          var done = ts.filter(function (t) { return C().taskState(t.id).passAt; }).length;
          var next = ts.filter(function (t) { return !C().taskState(t.id).passAt; })[0] || ts[0];
          return el("div", { class: "k-cx-partproj", "data-ui": "code.track-project" }, [
            el("span", { class: "k-kicker", text: "Project" }),
            el("b", { text: u.project.title }),
            el("span", { class: "k-muted", text: u.project.about + " " + done + " of " + ts.length + " solved." }),
            next ? el("button", { type: "button", class: "k-btn k-btn--sm", text: done === ts.length ? "Look again ›" : done ? "Next clue ›" : "Start the case ›",
              onclick: function () { KOS.show("code", { page: "task", id: next.id }); } }) : null
          ].filter(Boolean));
        })() : null,
        /* a part built in Rider: its project's hub */
        (function () {
          /* a track's capstone built in the app closes its last part */
          var own = rel && u === parts[parts.length - 1] && Object.keys(K().CAPSTONES).filter(function (c) { return K().CAPSTONES[c].track === id && K().CAPSTONES[c].milestones; })[0];
          if (own) {
            var ov = C().capView(own);
            return el("div", { class: "k-cx-partproj", "data-ui": "code.track-capstone" }, [
              el("span", { class: "k-kicker", text: "Capstone" }),
              el("b", { text: ov.spec.title }),
              el("span", { class: "k-muted", text: ov.passAt ? "Passed." : C().buildView(own).milestones.filter(function (m) { return m.done; }).length + " of " + ov.spec.milestones.length + " milestones passed." }),
              el("button", { type: "button", class: "k-btn k-btn--sm", text: "Open the capstone ›", onclick: function () { KOS.show("code", { page: "capstone", id: own }); } })
            ]);
          }
          var rp = rel && C().projects().filter(function (x) { return x.unit === u.ref; })[0];
          if (!rp) return null;
          var pv = C().projectView(rp.id);
          /* the track's capstone: its project is the capstone's build */
          if (rp.capstone && C().capstone(rp.capstone)) {
            var cv = C().capView(rp.capstone);
            return el("div", { class: "k-cx-partproj", "data-ui": "code.track-capstone" }, [
              el("span", { class: "k-kicker", text: "Capstone · in Rider" }),
              el("b", { text: cv.spec.title }),
              el("span", { class: "k-muted", text: cv.passAt ? "Passed." : pv.done + " of " + pv.total + " milestones passed." }),
              el("button", { type: "button", class: "k-btn k-btn--sm", text: "Open the capstone ›", onclick: function () { KOS.show("code", { page: "capstone", id: rp.capstone }); } })
            ]);
          }
          return el("div", { class: "k-cx-partproj", "data-ui": "code.track-project" }, [
            el("span", { class: "k-kicker", text: "Project · in Rider" }),
            el("b", { text: rp.title }),
            el("span", { class: "k-muted", text: pv.payAt ? "Complete." : pv.done + " of " + pv.total + " milestones passed." }),
            el("button", { type: "button", class: "k-btn k-btn--sm", text: "Open the project ›", onclick: function () { KOS.show("code", { page: "project", id: rp.id }); } })
          ]);
        })(),
        el("ol", { class: "k-cx-partlist" }, u.children.map(function (l) {
          var p = KOS.store.peekProgress(SID, l.ref);
          var st = p && p.status === "done" ? "done" : p && p.status && p.status !== "none" ? "started" : null;
          return el("li", {}, [rel ? el("button", { type: "button", class: "k-link k-cx-partlesson", "data-state": st, onclick: function () { KOS.show("ref", { subject: SID, ref: l.ref }); } },
            [el("span", { class: "k-mono", text: l.ref }), " " + l.title + (st === "done" ? " ✓" : "")])
            : el("span", { class: "k-cx-partlesson k-muted" }, [el("span", { class: "k-mono", text: l.ref }), " " + l.title])]);
        }))
      ]);
    })));
  }

  /* ======================================================================
     26f · the task editor
     ====================================================================== */
  var openTimers = [];
  function stopTimers() { openTimers.forEach(function (t) { clearInterval(t); }); openTimers = []; }
  function mmss(s) { return ("0" + Math.floor(s / 60)).slice(-2) + ":" + ("0" + (s % 60)).slice(-2); }

  function pageTask(main, arg) {
    var t = C().task(arg.id);
    if (!t) { redirectCode("task", arg.id, "subject", SID, "That Code task was not found."); return; }
    var L = C().lesson(t.lesson);
    /* a lesson's own task in a locked unit or track: the lock panel. Bank
       tasks are picked only from covered lessons, so they never lock */
    var lk = !t.bank && L ? C().lock(t.lesson) : null;
    if (lk) {
      KOS.studyLock.panel(main, { kicker: "Code · " + t.lesson, title: t.title, lock: lk, back: { label: "Back to the desk", go: function () { KOS.show("subject", SID); } } });
      return;
    }
    var phone = C().isPhone();
    if (phone && !C().phoneFit(t)) { phoneLater(main, t); return; }
    KOS.shell.bleed(true);
    var ui = C().ui();
    var isSql = C().runnerFor(t.lesson) === "sql";
    var spec = { mode: t.mode || "program", method: t.method, cases: (t.examples || []).concat((t.hidden || []).map(function (c) { return Object.assign({ hidden: true }, c); })), rules: t.rules, fs: t.fs, db: t.db, lesson: t.lesson };
    /* the clock on screen is this visit's: a redraw does not reset it (SY-14) */
    var started = KOS.view ? KOS.view.memo("code.task.started:" + t.id, function () { return Date.now(); }) : Date.now();
    var hintsOpen = C().taskState(t.id).hints;
    var answerShown = !!C().taskState(t.id).seen;
    var lastCheck = null, lastCompile = null, lastOutcome = null;

    var page = el("div", { class: "k-cx-taskpage", "data-ui": "code.task", "data-state": ui.taskCollapsed && !phone ? "collapsed" : null });
    main.appendChild(page);

    /* ---- the header: crumb, title, timer, Run and Check ---- */
    var timer = el("span", { class: "k-cx-timer k-mono", "aria-label": "Time on this task", text: "◷ 00:00" });
    var timerStopped = false;
    var tick = setInterval(function () { if (timerStopped || !timer.isConnected) { clearInterval(tick); return; } timer.textContent = "◷ " + mmss(Math.round((Date.now() - started) / 1000)); }, 1000);
    openTimers.push(tick);
    function stopTaskTimer() {
      if (timerStopped) return;
      timerStopped = true;
      clearInterval(tick);
      var idx = openTimers.indexOf(tick);
      if (idx >= 0) openTimers.splice(idx, 1);
      timer.textContent = "◷ " + mmss(Math.round((Date.now() - started) / 1000));
      timer.setAttribute("data-state", "stopped");
    }
    var runBtn = el("button", { type: "button", class: "k-btn", "data-ui": "code.run", text: "▶ Run", onclick: doRun });
    var checkLabel = "✓ Check · " + plural(spec.cases.length, "test");
    var checkBtn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "code.check",
      text: checkLabel, onclick: doCheck });
    var checking = false, held = function () { return checking; };   // CO-42: the check holds both buttons
    var WP = t.wp ? C().weekend(t.wp) : null, wpAt = WP ? WP.steps.indexOf(t.id) : -1;
    var runBind = KOS.codeUI.bindRun(runBtn, { lesson: t.lesson, label: "▶ Run", busy: held });
    var checkBind = KOS.codeUI.bindRun(checkBtn, { lesson: t.lesson, label: checkLabel, limit: false, busy: held });
    /* a Daily 20 bank task is the desk's, not one of its lesson's tasks:
       it goes back to the desk and names the lesson it practises; a kata
       (the katas bank) goes back to the Katas page */
    var bank = t.bank === "daily", daily = bank || arg.from === "daily";
    var isKata = t.bank === "kata" || arg.from === "kata";
    var passedAlready = function () { return !!C().taskState(t.id).passAt; };
    var toLesson = function () { KOS.show("ref", { subject: SID, ref: t.lesson }); };
    var crumb = el("nav", { class: "k-cx-crumb", "aria-label": "Breadcrumb" }, [
      el("button", { type: "button", class: "k-link", text: "Code", onclick: function () { KOS.show("subject", SID); } }), " › ",
      daily ? el("button", { type: "button", class: "k-link", "data-ui": "code.task-desk", text: "Daily 20", onclick: function () { KOS.show("subject", SID); } }) : null,
      daily ? " › " + dayLabel(KOS.srs.todayISO())
        : isKata ? el("button", { type: "button", class: "k-link", "data-ui": "code.back-katas", text: "Katas", onclick: function () { KOS.show("code", { page: "kata" }); } })
        /* ---- weekend step (11 Dec 2026): its project, not the lesson ---- */
        : WP ? el("button", { type: "button", class: "k-link", "data-ui": "code.weekend-back", text: "Weekend · " + WP.title, onclick: function () { KOS.show("code", { page: "weekend", id: WP.id }); } })
        : el("button", { type: "button", class: "k-link", text: t.lesson + " " + (L ? L.title : ""), onclick: toLesson })
    ].filter(Boolean));
    var practises = bank && L ? el("p", { class: "k-cx-note", "data-ui": "code.task-practises" }, ["Practises ",
      el("button", { type: "button", class: "k-link", text: L.ref + " " + L.title, onclick: toLesson })]) : null;
    var showTask = el("button", { type: "button", class: "k-btn k-cx-showtask", "data-ui": "code.task-show", text: "Show task ⇤", onclick: function () { setCollapsed(false); } });
    page.appendChild(el("header", { class: "k-cx-taskhead" }, [
      el("div", { class: "k-cx-taskhead-txt" }, [crumb, el("h1", { class: "k-cx-task-title" }, [el("span", { class: "k-cx-task-name", "data-phone-title-text": "", text: t.title }), " ", el("span", { class: "k-cx-tier", text: TIER[t.tier] || "Core" })]), practises,
        WP ? el("span", { class: "k-cx-note", "data-ui": "code.weekend-stepline", text: "Step " + (wpAt + 1) + " of " + WP.steps.length + " · " + WP.title }) : null,
        phone ? el("span", { class: "k-cx-phonebadge", "data-ui": "code.phone-task", text: "Phone task · reduced reward" }) : null,
        isKata ? el("span", { class: "k-cx-phonebadge", "data-ui": "code.kata-note", text: "Kata · a first pass proves its skills and pays nothing" }) : null].filter(Boolean)),
      el("div", { class: "k-cx-taskhead-act" }, [timer, showTask])
    ]));
    var headAct = page.querySelector(".k-cx-taskhead-act");

    /* ---- the editor and its results panel ---- */
    var initial = C().draft(t.id);
    var keepDraft = KOS.ui.debounce(function (v) { C().setDraft(t.id, v === (t.starter || "") ? null : v); }, 400);
    var ed = KOS.codeUI.editor({ value: initial != null ? initial : t.starter || "", file: t.file || C().fileFor(t.lesson), label: "Your code", minLines: 14, lesson: t.lesson,
      onRun: doRun, onToggle: function () { setCollapsed(!KOS.ui.hasState(page, "collapsed")); },
      onChange: function (v) { if (bar) KOS.ui.state(bar, "edited", true); keepDraft(v); } });
    /* THE BAR (286, 287), at the foot of the window: a check's verdict and
       the next thing to press, which used to land below the fold; on a
       portrait or phone screen Run and Check live in it too. One Run and
       one Check: the buttons move, they are never copied */
    var bar = el("div", { class: "k-cx-taskbar", "data-ui": "code.task-bar" });
    var barSay = el("div", { class: "k-cx-taskbar-v", "data-ui": "code.task-verdict", hidden: "" });
    var barGo = el("div", { class: "k-cx-taskbar-go", "data-ui": "code.task-next", hidden: "" });
    var barRun = el("div", { class: "k-cx-taskbar-run" });
    bar.appendChild(barSay); bar.appendChild(barGo); bar.appendChild(barRun);
    function placeRun() {
      var nar = narrowNow();
      if (nar) { barRun.appendChild(runBtn); barRun.appendChild(checkBtn); }
      else { headAct.insertBefore(checkBtn, showTask); headAct.insertBefore(runBtn, checkBtn); }
      var lim = page.querySelector("[data-ui~='code.run-limit']");
      if (lim) runBtn.parentNode.insertBefore(lim, checkBtn);
      KOS.ui.state(bar, "holds", nar);
    }
    placeRun(); onNarrow(placeRun);
    function verdict(state, text, kids) {
      barSay.innerHTML = ""; barGo.innerHTML = "";
      barSay.hidden = !text; barGo.hidden = !(kids && kids.length);
      KOS.ui.state(bar, "pass", state === "pass"); KOS.ui.state(bar, "fail", state === "fail"); KOS.ui.state(bar, "ran", state === "ran"); KOS.ui.state(bar, "edited", false);
      if (text) barSay.appendChild(typeof text === "string" ? el("span", { text: text }) : text);
      (kids || []).forEach(function (k) { barGo.appendChild(k); });
    }
    /* a run's outcome, where Run lives in the bar: its output is below the
       fold there. A pass keeps the bar: what comes next matters more */
    function ranBar(text) {
      if (KOS.ui.hasState(bar, "pass") && !KOS.ui.hasState(bar, "edited")) return;
      verdict("ran", text, [seeResults("See the output")]);
    }
    function seeResults(label) {
      return el("button", { type: "button", class: "k-btn", "data-ui": "code.task-results-go", text: label || "See the results", onclick: function () { scrollTo(results, "start"); } });
    }
    /* CO-04: the input is the WHOLE first example, one line per ReadLine —
       a one-line box fed only its first line, so a correct program reading
       more than once crashed (ArgumentNullException on a null line).
       Ctrl/⌘+Enter runs. */
    var stdin = el("textarea", { class: "k-input k-cx-stdin k-mono", "data-ui": "code.stdin", "aria-label": "Input for Run, one line per Console.ReadLine",
      spellcheck: "false", autocapitalize: "off", rows: "1" });
    stdin.value = t.examples && t.examples[0] && t.examples[0].stdin != null ? String(t.examples[0].stdin).replace(/\n$/, "") : "";
    function fitStdin() { stdin.rows = Math.max(1, Math.min(8, stdin.value.split("\n").length)); }
    fitStdin();
    stdin.addEventListener("input", fitStdin);
    stdin.addEventListener("keydown", function (e) { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); doRun(); } });
    var live = el("p", { class: "sr-only", "aria-live": "polite", "data-ui": "code.task-live" });
    var outPane = el("div", { class: "k-cx-pane", "data-ui": "code.output" });
    var testsPane = el("div", { class: "k-cx-pane", "data-ui": "code.tests", hidden: "" });
    var probPane = el("div", { class: "k-cx-pane", "data-ui": "code.problems", hidden: "" });
    var rewardSlot = el("div", { class: "k-cx-rewardslot" });
    var tabs = [["output", "Output", outPane], ["tests", "Tests", testsPane], ["problems", "Problems", probPane]];
    var tabBar = el("div", { class: "k-seg k-seg--quiet k-cx-restabs", role: "tablist", "aria-label": "Results" });
    var cur = "output";
    tabs.forEach(function (tb) {
      tabBar.appendChild(el("button", { type: "button", class: "k-seg-item", role: "tab", "data-tab": tb[0], "aria-selected": String(tb[0] === cur),
        tabindex: tb[0] === cur ? "0" : "-1", onclick: function () { selTab(tb[0]); } }, [tb[1] + " ", el("span", { class: "k-mono", "data-ui": "code.tab-count" })]));
    });
    tabBar.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var ids = tabs.map(function (x) { return x[0]; }), i = ids.indexOf(cur) + (e.key === "ArrowRight" ? 1 : -1);
      if (i < 0 || i >= ids.length) return;
      e.preventDefault(); selTab(ids[i]); tabBar.querySelector('[data-tab="' + ids[i] + '"]').focus();
    });
    function selTab(id) {
      cur = id;
      tabs.forEach(function (tb) {
        var b = tabBar.querySelector('[data-tab="' + tb[0] + '"]');
        b.setAttribute("aria-selected", String(tb[0] === id)); b.setAttribute("tabindex", tb[0] === id ? "0" : "-1");
        KOS.ui.state(b, "active", tb[0] === id);
        tb[2].hidden = tb[0] !== id;
      });
    }
    function counts() {
      var tc = tabBar.querySelector('[data-tab="tests"] [data-ui~="code.tab-count"]'), pc = tabBar.querySelector('[data-tab="problems"] [data-ui~="code.tab-count"]');
      tc.textContent = String(spec.cases.length);
      pc.textContent = lastCompile ? "1" : "0";
    }
    if (!isSql) {
      outPane.appendChild(el("div", { class: "k-cx-stdinrow" }, [el("label", { class: "k-cx-stdin-l", for: "k-cx-stdin", text: "stdin" }), stdin]));
      stdin.id = "k-cx-stdin";
    }
    var outBody = el("div", { class: "k-cx-outbody" }, [
      el("p", { class: "k-cx-note", text: isSql ? "Run executes your query against the lesson's dataset." : "Run tries your code with the input above." }),
      el("p", { class: "k-cx-note", text: "Check runs it against the " + plural((t.examples || []).length, "example") + ((t.hidden || []).length ? " and " + plural(t.hidden.length, "hidden case") : "") + "." })
    ]);
    outPane.appendChild(outBody);
    testsPane.appendChild(KOS.codeUI.results(null, { total: spec.cases.length, cases: spec.cases }));
    probPane.appendChild(el("p", { class: "k-cx-note", text: "No problems. Compile errors appear here, each a link to its line." }));
    var results = el("section", { class: "k-cx-respanel", "aria-label": "Output, tests and problems" }, [
      el("div", { class: "k-cx-respanel-h" }, [tabBar, live]), outPane, testsPane, probPane, rewardSlot
    ]);
    var codeCol = el("div", { class: "k-cx-codecol" }, [ed.el, results]);
    page.appendChild(el("div", { class: "k-cx-taskgrid" }, [codeCol, taskPanel()]));
    var dock = el("div", { class: "k-cx-taskdock" }, [phone && C().ui().keybar !== false ? KOS.codeUI.keyBar(ed.input) : null, bar].filter(Boolean));
    page.appendChild(dock);
    selTab("output"); counts();
    paintReward();

    function say(m) { live.textContent = m; announce(m); }
    function doRun() {
      if (runBtn.disabled) return;
      runBtn.disabled = true; ed.running(true);
      selTab("output");
      var req = t.mode === "method" && t.examples && t.examples[0] ? { files: ed.files(), mode: "method", call: { name: t.method, args: t.examples[0].args }, lesson: t.lesson }
        : { files: ed.files(), stdin: stdin.value, fs: (t.examples && t.examples[0] && t.examples[0].fs) || t.fs, db: t.db, lesson: t.lesson };
      KOS.codeRun.run(req).then(function (r) {
        runBind.sync(); checkBind.sync(); ed.running(false);
        outBody.innerHTML = "";
        if (r.ok) {
          lastCompile = null;
          probPane.innerHTML = "";
          probPane.appendChild(el("p", { class: "k-cx-note", text: "No problems. Compile errors appear here, each a link to its line." }));
          ed.state("ready", "Ran");
          outBody.appendChild(el("pre", { class: "k-cx-out-pre k-mono", "data-ui": "code.stdout", text: t.mode === "method" ? String(r.value) : (r.stdout || "(no output)").replace(/\n$/, "") }));
          ranBar("▶ Ran");
          say("Runs. Output: " + (KOS.codeRun.firstLine(t.mode === "method" ? r.value : r.stdout) || "nothing") + ".");
        } else {
          lastCompile = r.error && r.error.kind === "compile" ? r.error : null;
          if (!lastCompile) {
            probPane.innerHTML = "";
            probPane.appendChild(el("p", { class: "k-cx-note", text: "No problems. Compile errors appear here, each a link to its line." }));
          }
          showError(r.error, outBody);
          ranBar(errorWords(r.error));
          if (r.stdout) outBody.insertBefore(el("pre", { class: "k-cx-out-pre k-mono", text: r.stdout.replace(/\n$/, "") }), outBody.firstChild);
        }
        counts();
        var wp = KOS.codeUI.writtenPanel(req.fs, r.fs);
        if (wp) outBody.appendChild(wp);
        var wn = KOS.codeUI.warningsPanel(r.warnings);
        if (wn) outBody.appendChild(wn);
      });
    }
    function errorWords(e) {
      return e.kind === "compile" ? "✗ Did not compile" + (e.line ? " · line " + e.line : "") : e.kind === "timeout" ? "✗ Did not finish"
        : e.kind === "runtime" ? "Needs the full C# runtime" : e.kind === "runner" ? "The runner did not start" : "✗ Stopped" + (e.line ? " · line " + e.line : "");
    }
    function showError(e, into) {
      if (e.kind === "runtime") { ed.state("ready"); into.appendChild(KOS.codeUI.errorCard(e, { context: "task", onReady: doRun })); say("This task needs the full C# runtime."); return; }
      if (e.kind === "runner") { ed.state("ready", "Runner problem"); into.appendChild(KOS.codeUI.errorCard(e, { context: "task" })); say(e.msg || "The runner did not start."); return; }
      ed.state(e.kind === "compile" ? "compile" : e.kind === "timeout" ? "timeout" : "exception",
        e.kind === "compile" ? "1 compile error" : e.kind === "timeout" ? "Did not finish" : "Stopped: exception");
      if (e.line) ed.mark(e.line, KOS.codeUI.quoted(e.msg));
      into.appendChild(KOS.codeUI.errorCard(e, { context: "task" }));
      if (e.kind === "compile") {
        probPane.innerHTML = "";
        probPane.appendChild(el("ul", { class: "k-cx-problems" }, [el("li", {}, [el("button", { type: "button", class: "k-link", "data-ui": "code.problem",
          text: e.code + " · line " + e.line + " · " + e.msg, onclick: function () { goLine(e.line); } })])]));
      }
      say(e.kind === "compile" ? "Compile error " + e.code + " on line " + e.line + "." : e.kind === "timeout" ? "Did not finish." : "Stopped: " + e.code + (e.line ? " on line " + e.line : "") + ".");
    }
    function goLine(n) {
      var lines = ed.value.split("\n"), pos = 0;
      for (var i = 0; i < n - 1 && i < lines.length; i++) pos += lines[i].length + 1;
      ed.input.focus(); ed.input.setSelectionRange(pos, pos);
    }
    function doCheck() {
      if (checkBtn.disabled) return;
      verdict();
      /* a disabled button drops the keyboard focus: it comes back to Check,
         or to what comes next when a pass has taken its place */
      var hadFocus = document.activeElement === checkBtn;
      checking = true; checkBtn.disabled = true; runBtn.disabled = true; ed.running(true);
      selTab("tests");
      testsPane.innerHTML = "";
      testsPane.appendChild(KOS.codeUI.results(null, { running: true, total: spec.cases.length, cases: spec.cases }));
      checkBtn.textContent = "Checking…";
      say("Running " + plural(spec.cases.length, "case") + ".");
      KOS.codeRun.check(spec, ed.files()).then(function (c) {
        lastCheck = c; checking = false;
        runBind.sync(); checkBind.sync(); ed.running(false);
        lastCompile = c.compile && c.compile.kind === "compile" ? c.compile : null;
        testsPane.innerHTML = "";
        probPane.innerHTML = "";
        if (!lastCompile) probPane.appendChild(el("p", { class: "k-cx-note", text: "No problems. Compile errors appear here, each a link to its line." }));
        testsPane.appendChild(KOS.codeUI.results(c, { method: t.mode === "method" ? t.method : null, context: "task", onReady: doCheck }));
        if (c.runner) {
          ed.state("ready", "Runner problem");
          verdict("fail", "The runner did not start", [seeResults()]);
          say(c.runner.msg || "The runner did not start.");
          counts();
          return;
        }
        var outcome = C().recordCheck(t.id, c, { phone: phone });
        lastOutcome = outcome;
        /* a first pass goes to GitHub when it is connected (never on a re-run) */
        if (outcome && outcome.paid && KOS.codeGit) KOS.codeGit.queueTask(t, ed.files());
        if (c.compile) {
          showError(c.compile, el("div"));
          selTab("tests");
        } else if (c.stopped) {
          var e = c.stopped.error;
          ed.state(e.kind === "timeout" ? "timeout" : "exception", e.kind === "timeout" ? "Did not finish" : "Stopped: exception");
          if (e.line) ed.mark(e.line, KOS.codeUI.quoted(e.msg));
          say(e.kind === "timeout" ? "Did not finish in case " + (c.stopped.at + 1) + "." : "Stopped in case " + (c.stopped.at + 1) + ": " + e.code + ".");
        } else if (c.passed) {
          ed.state("pass");
          ed.mark(0);
        } else if (c.rule) {
          ed.state("fail", "Output right · rule failed");
          say("Not yet. The output matched but a rule failed: " + c.rule.msg);
        } else {
          var f = c.results.filter(function (r) { return !r.ok; })[0];
          ed.state("fail", (c.total - c.pass) + " of " + c.total + " failing");
          say(c.pass + " of " + c.total + " pass. Case " + (f.i + 1) + " fails.");
        }
        if (c.passed) {
          stopTaskTimer();
          /* what it proved shows whether or not it paid (283); a pass with
             the answer open proves nothing, and says so */
          var conceptNames = outcome.pay || outcome.proved ? (t.concepts || []).map(nameOf) : null;
          say("All " + c.total + " pass. " + (outcome.pay ? KOS.codeUI.payText(outcome.pay).replace(/ · /g, ", ") + "." : outcome.proved ? "" : outcome.seen ? "The answer was open, so nothing is paid or proven." : "No reward: " + (outcome.why || "practice") + ".")
            + (conceptNames && conceptNames.length ? " Proven: " + conceptNames.join(", ") + "." : ""));
          paintReward(outcome, conceptNames, c);
        } else {
          paintReward();
          verdict("fail", c.compile ? errorWords(c.compile) : c.stopped ? (c.stopped.error.kind === "timeout" ? "✗ Did not finish" : "✗ Stopped") + " · case " + (c.stopped.at + 1)
            : c.rule ? "✗ Output right, a rule failed" : "✗ " + c.pass + " of " + c.total + " pass", [seeResults()]);
          if (KOS.errorLog && KOS.errorLog.inlinePill) {
            var failCtx = c.compile ? "Compile error" :
              c.stopped ? (c.stopped.error.kind === "timeout" ? "Timed out on case " + (c.stopped.at + 1) : "Runtime exception " + (c.stopped.error.code || "") + " on case " + (c.stopped.at + 1)) :
              c.rule ? ("Rule failed: " + c.rule.msg) :
              ((c.total - c.pass) + " of " + c.total + " test cases failing");
            rewardSlot.appendChild(el("div", { class: "k-el-inline-row" }, [
              KOS.errorLog.inlinePill({
                subject: "code",
                space: "code",
                topicRef: t.lesson || t.id,
                topicTitle: (L && L.title) || t.title || t.id,
                source: "code",
                title: (t.title || t.id) + " — " + failCtx,
                context: failCtx,
                dedupeKey: "code:" + t.id + ":" + failCtx.slice(0, 48),
                deepLink: { view: "code", arg: { page: "task", id: t.id } }
              }, { hook: "code.log-error", undoHook: "code.log-undo" })
            ]));
          }
        }
        counts();
        if (hadFocus && page.isConnected && (document.activeElement === document.body || document.activeElement === checkBtn)) {
          var to = narrowNow() && c.passed ? barGo.querySelector(".k-btn--primary") || barGo.querySelector("button") : checkBtn;
          if (to) to.focus({ preventScroll: true });
        }
        KOS.refreshRailCounters && KOS.refreshRailCounters();
      });
    }
    function goBtn(primary, ui2, text, go) { return el("button", { type: "button", class: "k-btn" + (primary ? " k-btn--primary" : ""), "data-intent": primary ? "primary" : null, "data-ui": ui2, text: text, title: text, onclick: go }); }
    function paintReward(outcome, names, c) {
      rewardSlot.innerHTML = "";
      if (!outcome) { verdict(); return; }
      var seen = !!outcome.seen, shown = outcome;
      if (!outcome.pay) shown = Object.assign({}, outcome, seen ? { why: "answer opened", at: C().taskState(t.id).seen }
        : WP && outcome.why === "weekend" ? { why: "a step pays with its project, once, when the last step passes" }
        : outcome.why === "kata" ? { why: outcome.proved ? "a kata proves its skills and pays nothing" : "this kata is already passed" } : {});
      rewardSlot.appendChild(KOS.codeUI.reward(shown, outcome.pay && names && names.length ? "Proven: " + names.join(" · ") : null));
      if (!outcome.pay && names && names.length) rewardSlot.appendChild(el("p", { class: "k-cx-note", "data-ui": "code.task-proven" }, [el("b", { text: "Proven: " }), names.join(" · ")]));
      if (seen && !WP) rewardSlot.appendChild(el("p", { class: "k-cx-note", "data-ui": "code.task-seen-done", text: "✓ Done today · answer opened. Its skills read as “studied, not proven”: prove them in another task." }));
      if (outcome.weekendDone) rewardSlot.appendChild(el("p", { class: "k-cx-note", "data-ui": "code.weekend-done", text: "Project done: " + WP.title + " · " + KOS.codeUI.payText(WP.reward || {}) + "." }));
      var line = el("span", {}, [el("b", { text: "✓ " + (c ? c.pass + " of " + c.total : "All") + " passed" }),
        " · " + (outcome.weekendDone ? "project done · " + KOS.codeUI.payText(WP.reward || {}) : outcome.pay ? KOS.codeUI.payText(outcome.pay) : seen ? "done today · answer opened" : outcome.proved ? "proven: " + (names || []).join(", ") : "no reward")]);
      verdict("pass", line, nextBtns(outcome));
    }
    /* what comes after a pass, by where the task was opened from */
    function nextBtns() {
      if (WP) {
        var nx = WP.steps[wpAt + 1] && C().task(WP.steps[wpAt + 1]);
        return [nx ? goBtn(true, "code.weekend-next-step", "Step " + (wpAt + 2) + " · " + nx.title + " →", function () { KOS.show("code", { page: "task", id: nx.id, from: "weekend" }); })
          : goBtn(true, "code.weekend-reflect-go", "Back to the project · reflect →", function () { KOS.show("code", { page: "weekend", id: WP.id }); })];
      }
      if (isKata) {
        var ak = anotherKata(kataBank());
        return [ak ? goBtn(false, "code.kata-another", "Another kata", function () { KOS.show("code", { page: "task", id: ak.id, from: "kata" }); }) : null,
          goBtn(true, "code.back-katas-end", "Back to Katas", function () { KOS.show("code", { page: "kata" }); })].filter(Boolean);
      }
      if (daily) {
        var more = C().planDay(null, { another: true });
        return [more && more.task ? goBtn(false, "code.task-another", "Do another", function () { KOS.show("code", { page: "task", id: more.task.id, from: "daily" }); }) : null,
          goBtn(true, "code.back-desk", "Back to the desk", function () { KOS.show("subject", SID); })].filter(Boolean);
      }
      if (!t.lesson) return [];
      var ts = C().tasksOf(t.lesson), idx = ts.findIndex(function (x) { return x.id === t.id; });
      var ordered = idx >= 0 ? ts.slice(idx + 1).concat(ts.slice(0, idx)) : ts;
      var next = ordered.find(function (x) { return x.id !== t.id && !C().taskState(x.id).doneAt; });
      return [next ? goBtn(true, "code.next-task", "Next task · " + next.title + " →", function () { KOS.show("code", { page: "task", id: next.id }); })
        : goBtn(false, "code.back-lesson", "Back to the lesson", function () { KOS.show("ref", { subject: SID, ref: t.lesson }); })];
    }

    /* ---- the task panel: Task · Hints · Notes, collapsible ---- */
    function taskPanel() {
      var panel = el("aside", { class: "k-cx-taskpanel", "data-ui": "code.task-panel", "aria-label": "Task" });
      var strip = el("button", { type: "button", class: "k-cx-strip", "data-ui": "code.task-strip", "aria-label": "Show the task", onclick: function () { setCollapsed(false); } }, [
        el("span", { "aria-hidden": "true", text: "⇤" }), el("span", { class: "k-cx-strip-t", text: "Task · " + t.title }),
        el("span", { class: "k-cx-strip-h", text: hintsOpen ? "hint " + hintsOpen + " open" : "" })
      ]);
      var pick = ui.taskTab || "task";
      var bodyEl = el("div", { class: "k-cx-tp-body" });
      var tbar = el("div", { class: "k-seg k-seg--quiet", role: "tablist", "aria-label": "Task panel" });
      [["task", "Task"], ["hints", "Hints"], ["notes", "Notes"]].forEach(function (x) {
        tbar.appendChild(el("button", { type: "button", class: "k-seg-item", role: "tab", "data-tab": x[0], "aria-selected": String(pick === x[0]),
          onclick: function () { pick = x[0]; ui.taskTab = x[0]; draw(); } }, [x[1], x[0] === "hints" ? el("span", { class: "k-mono", "data-ui": "code.hint-count", text: " " + hintsOpen + "/" + (t.hints || []).length }) : null].filter(Boolean)));
      });
      var collapse = el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", "data-ui": "code.task-collapse", "aria-label": "Collapse the task", title: "Collapse the task (Ctrl+B)", text: "⇥",
        onclick: function () { setCollapsed(true); } });
      /* portrait and phone (287): the brief is a few lines above the editor
         until it is opened; a wide screen shows it whole beside the code */
      var briefOpen = false;
      var moreBtn = el("button", { type: "button", class: "k-btn k-btn--sm k-cx-tp-more", "data-ui": "code.task-brief", "aria-expanded": "false", onclick: function () { briefOpen = !briefOpen; paintBrief(); } });
      function paintBrief() {
        KOS.ui.state(panel, "short", pick === "task" && !briefOpen);
        moreBtn.hidden = pick !== "task";
        moreBtn.setAttribute("aria-expanded", String(briefOpen));
        moreBtn.textContent = briefOpen ? "Show less" : (t.examples || []).length ? "Whole task and examples" : "Whole task";
      }
      panel.appendChild(strip);
      panel.appendChild(el("div", { class: "k-cx-tp" }, [el("div", { class: "k-cx-tp-head" }, [tbar, phone ? null : collapse].filter(Boolean)), bodyEl, moreBtn]));
      function draw() {
        [].forEach.call(tbar.children, function (b) { var on = b.getAttribute("data-tab") === pick; b.setAttribute("aria-selected", String(on)); KOS.ui.state(b, "active", on); });
        var hc = tbar.querySelector("[data-ui~='code.hint-count']"); if (hc) hc.textContent = " " + hintsOpen + "/" + (t.hints || []).length;
        bodyEl.innerHTML = "";
        if (pick === "task") drawTask();
        else if (pick === "hints") drawHints();
        else drawNotes();
        paintBrief();
      }
      function drawTask() {
        bodyEl.appendChild(conceptChips(t.concepts));
        var stmt = el("div", { class: "k-prose k-cx-stmt", html: KOS.content.renderBlocks(t.statement || []) });
        bodyEl.appendChild(stmt);
        var seed = t.fs || ((t.examples || [])[0] || {}).fs;
        if (seed) bodyEl.appendChild(KOS.codeUI.filesPanel(seed, { open: true }));
        var ex = t.examples || [];
        if (ex.length) {
          bodyEl.appendChild(el("div", { class: "k-cx-exh" }, [el("span", { class: "k-kicker", text: "Examples" }),
            (t.hidden || []).length ? el("span", { class: "k-muted", text: "+ " + plural(t.hidden.length, "hidden case") }) : null].filter(Boolean)));
          ex.forEach(function (c) {
            bodyEl.appendChild(isSql
              ? el("div", { class: "k-cx-ex", "data-layout": "single" }, [
                  el("div", {}, [el("span", { class: "k-cx-ex-k", text: "Output" }), el("pre", { class: "k-mono", text: c.out })])
                ])
              : el("div", { class: "k-cx-ex" }, [
                  el("div", {}, [el("span", { class: "k-cx-ex-k", text: t.mode === "method" ? "Call" : "Input" }),
                    el("pre", { class: "k-mono", text: t.mode === "method" ? t.method + "(" + (c.args || []).map(function (a) { return JSON.stringify(a); }).join(", ") + ")" : (c.stdin || "(none)") })]),
                  el("div", {}, [el("span", { class: "k-cx-ex-k", text: t.mode === "method" ? "Returns" : "Output" }), el("pre", { class: "k-mono", text: c.out })])
                ]));
          });
        }
        if (hintsOpen) {
          var h = t.hints[hintsOpen - 1];
          bodyEl.appendChild(el("aside", { class: "k-callout k-cx-hintcall", "data-kind": "tip" }, [
            el("div", { class: "k-callout-head" }, [el("span", { class: "k-callout-mark", "aria-hidden": "true", text: "→" }),
              ["Nudge", "Pointer", "Shape of the answer"][hintsOpen - 1] + " · hint " + hintsOpen + " of " + t.hints.length]),
            el("p", { text: h })
          ]));
        }
        bodyEl.appendChild(answerArea());
      }
      function drawHints() {
        bodyEl.appendChild(KOS.codeUI.hintLadder({ hints: t.hints || [], open: hintsOpen, onOpen: function () {
          hintsOpen = C().openHint(t.id);
          strip.querySelector(".k-cx-strip-h").textContent = "hint " + hintsOpen + " open";
          announce("Hint " + hintsOpen + " open.");
          draw();
        } }));
        bodyEl.appendChild(answerArea());
      }
      function drawNotes() {
        var c = C().content(t.lesson);
        var qr = c && c.notes ? KOS.codeTopic.quickRef(c) : null;
        bodyEl.appendChild(qr || KOS.ui.emptyState({ compact: true, body: "The lesson's quick reference appears here once the lesson is written." }));
        bodyEl.appendChild(el("button", { type: "button", class: "k-link", text: "Open lesson " + t.lesson + " →", onclick: function () { KOS.show("ref", { subject: SID, ref: t.lesson }); } }));
      }
      function answerArea() {
        var box = el("div", { class: "k-cx-answer" });
        if (hintsOpen < (t.hints || []).length && pick === "task") {
          box.appendChild(el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "code.hint-next", text: hintsOpen ? "Next hint" : "Show a hint",
            onclick: function () { hintsOpen = C().openHint(t.id); strip.querySelector(".k-cx-strip-h").textContent = "hint " + hintsOpen + " open"; announce("Hint " + hintsOpen + " open."); draw(); } }));
        }
        if (answerShown) {
          box.appendChild(el("div", { class: "k-cx-answer-pane", "data-ui": "code.answer" }, [
            el("span", { class: "k-kicker", text: "The answer" }),
            el("pre", { class: "k-cx-q-code k-mono", html: KOS.codeUI.highlight(t.answer || "") })
          ]));
        } else {
          box.appendChild(el("button", { type: "button", class: "k-link k-cx-see", "data-ui": "code.see-answer", text: "See the answer…", onclick: function (ev) { confirmAnswer(ev.currentTarget); } }));
        }
        if (!passedAlready()) box.appendChild(el("p", { class: "k-cx-note", "data-ui": "code.answer-cost", text: t.bank === "kata" || WP ? "Hints cost nothing. Seeing the answer means a pass won't prove its skills." : "Hints never reduce the reward. Seeing the answer does." }));
        return box;
      }
      function openAnswer(words) {
        C().seeAnswer(t.id);
        answerShown = true;
        draw();
        announce(words);
      }
      function confirmAnswer(back) {
        /* U5: once it is passed there is nothing left to lose, so nothing to ask */
        if (passedAlready()) { openAnswer("The answer is open."); return; }
        var q = C().quote(t.id, phone);
        KOS.ui.confirm({
          title: "See the answer?", danger: true, confirm: "See the answer",
          body: q.pay ? "The answer opens in this task. You can still finish it, but this task will no longer pay a reward. Hints you have opened are not affected."
                     : q.why === "weekend" ? "The answer opens in this step. Passing it still counts toward the project, but its skills will read as studied, not proven."
                     : q.why === "kata" ? "The answer opens in this kata. You can still finish it for today, but the pass won't prove its skills."
                     : "The answer opens in this task. This task pays nothing now anyway (" + q.why + ")."
        }, function () {
          openAnswer(q.pay ? "The answer is open. Passing now pays no reward." : "The answer is open. Passing now proves no skills.");
        }, function () { if (back && back.isConnected) back.focus(); });
      }
      draw();
      return panel;
    }
    function setCollapsed(on) {
      if (phone) return;
      KOS.ui.state(page, "collapsed", !!on);
      ui.taskCollapsed = !!on; KOS.store.save();
      say(on ? "Task collapsed." : "Task shown.");
    }
  }
  /* a task that wants a computer, on a phone (frame 26v) */
  function phoneLater(main, t) {
    var saved = C().isLater("task", t.id);
    var seed = t.fs || ((t.examples || [])[0] || {}).fs;
    var ex0 = t.examples && t.examples[0];
    var isSql = C().runnerFor(t.lesson) === "sql";
    var L = C().lesson(t.lesson);
    var offBySetting = !!(t.phone !== false && L && typeof L.stage === "number" && L.stage === 1 && C().ui().phoneTasks === false);
    main.appendChild(KOS.ui.pageHeader({ kicker: "Code · task", title: t.title }));
    var btn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "code.save-later",
      text: saved ? "Saved ✓" : "Save for the computer", disabled: saved ? "" : null,
      onclick: function () { C().saveLater("task", t.id, t.lesson); btn.textContent = "Saved ✓"; btn.disabled = true; announce("Saved for the computer."); } });
    var exNode = !ex0 ? null : isSql
      ? el("div", { class: "k-cx-ex", "data-layout": "single" }, [
          el("div", {}, [el("span", { class: "k-cx-ex-k", text: "Output" }), el("pre", { class: "k-mono", text: ex0.out })])
        ])
      : el("div", { class: "k-cx-ex" }, [
          el("div", {}, [el("span", { class: "k-cx-ex-k", text: t.mode === "method" ? "Call" : "Input" }),
            el("pre", { class: "k-mono", text: t.mode === "method" ? t.method + "(" + (ex0.args || []).map(function (a) { return JSON.stringify(a); }).join(", ") + ")" : (ex0.stdin || "(none)") })]),
          el("div", {}, [el("span", { class: "k-cx-ex-k", text: t.mode === "method" ? "Returns" : "Output" }), el("pre", { class: "k-mono", text: ex0.out })])
        ]);
    var acts = el("div", { class: "k-cx-capacts" }, [
      btn,
      offBySetting ? el("button", { type: "button", class: "k-btn", "data-ui": "code.phone-settings", text: "Open Code settings →",
        onclick: function () { KOS.show("code", { page: "settings" }); } }) : null
    ].filter(Boolean));
    main.appendChild(el("section", { class: "k-card k-cx-phonelater", "data-ui": "code.best-on-computer" }, [
      el("span", { class: "k-cx-chip", "data-tone": "amber", text: "Best on a computer" }),
      el("div", { class: "k-prose", html: KOS.content.renderBlocks(t.statement || []) }),
      seed ? KOS.codeUI.filesPanel(seed, { open: true }) : null,
      exNode,
      el("p", { class: "k-cx-note", text: offBySetting ? "Phone tasks are off in Code settings. Turn them back on to write units 1–3 here, or save this one for the computer." : "This one needs a wide editor. Read it now, write it later." }),
      acts
    ].filter(Boolean)));
  }

  /* ======================================================================
     26h · retrieval
     ====================================================================== */
  function pageRetrieval(main, arg) {
    var due = C().dueCards();
    main.appendChild(KOS.ui.pageHeader({ kicker: "Code · Retrieval", title: "Retrieval",
      sub: due.length ? "Prove each skill again from memory · " + due.length + " due today" : "Prove each skill again from memory" }));
    if (!due.length && retrievalDay().n) { main.appendChild(sessionEnd()); return; }
    if (!due.length) {
      var next = C().nextDue();
      main.appendChild(KOS.ui.emptyState({ mark: "復", title: next ? "Nothing due — the next one is " + (C().daysBetween(KOS.srs.todayISO(), next) === 1 ? "tomorrow." : dayLabel(next) + ".") : "Nothing due",
        body: next ? "Each skill comes back as a new variation when its review is due." : "A skill's first review is scheduled when you prove it in a task.",
        action: el("button", { type: "button", class: "k-btn", text: "Open the skill map", onclick: function () { KOS.show("code", { page: "skills" }); } }) }));
      return;
    }
    var pickId = arg && arg.id && due.some(function (r) { return r.id === arg.id; }) ? arg.id : due[0].id;
    var done = {};
    var grid = el("div", { class: "k-cx-rgrid" });
    var list = el("ol", { class: "k-cx-rlist", "data-ui": "code.due-list", role: "listbox", "aria-label": "Due, by priority", tabindex: "0" });
    var listCard = el("section", { class: "k-card k-cx-rlistcard", "aria-label": "Due" }, [
      el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Due" }), el("span", { class: "k-card-meta", text: due.length + " · by priority" }),
        el("span", { class: "k-cx-rpos k-mono", "data-ui": "code.due-pos" })]),
      list,
      el("p", { class: "k-cx-note", text: "Oldest proof first, then the ones you found hard." })
    ]);
    var stage = el("div", { class: "k-cx-rstage" });
    grid.appendChild(listCard); grid.appendChild(stage);
    main.appendChild(grid);
    function drawList() {
      list.innerHTML = "";
      due.forEach(function (r, i) {
        var on = r.id === pickId;
        var itemId = "k-cx-due-" + i;
        var item = el("li", { class: "k-cx-ritem", id: itemId, role: "option", "aria-selected": String(on), "data-id": r.id, "data-state": done[r.id] ? "done" : on ? "current" : null,
          onclick: function () { pickId = r.id; drawList(); drawCard(); } }, [
          el("span", { class: "k-mono k-cx-ritem-n", text: done[r.id] === "missed" ? "✗" : done[r.id] ? "✓" : String(i + 1) }),
          el("span", { class: "k-cx-ritem-t" }, [el("b", { text: r.title }), el("small", { text: (r.unit || "") + " · " + (r.overdue > 3 ? "rusty" : "due") + (r.grade ? " · was " + r.grade.charAt(0).toUpperCase() + r.grade.slice(1) : "") })]),
          el("span", { class: "k-cx-ritem-d" }, [KOS.codeUI.dot(C().band(r.days)), " " + (r.days == null ? "—" : r.days + " d")])
        ]);
        list.appendChild(item);
        if (on) {
          list.setAttribute("aria-activedescendant", itemId);
          if (list === document.activeElement && item.scrollIntoView) item.scrollIntoView({ block: "nearest", behavior: KOS.ui.scrollBehavior ? KOS.ui.scrollBehavior() : "auto" });
        }
      });
      listCard.querySelector("[data-ui~='code.due-pos']").textContent = (due.map(function (r) { return r.id; }).indexOf(pickId) + 1) + " / " + due.length;
    }
    list.addEventListener("keydown", function (e) {
      var ids = due.map(function (r) { return r.id; }), i = ids.indexOf(pickId);
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Home" || e.key === "End") {
        e.preventDefault();
        var nextIdx = e.key === "Home" ? 0 : e.key === "End" ? ids.length - 1 : Math.max(0, Math.min(ids.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
        pickId = ids[nextIdx];
        drawList();
        drawCard();
      } else if (e.key === "Enter") {
        e.preventDefault();
        drawCard();
        var f = stage.querySelector("textarea, input");
        if (f) f.focus();
      }
    });
    /* the session's end (285): what was proven, what to reread, what it
       paid, and the next thing to do. Read from the ledger, so it is the same
       for the rest of the day */
    function endSession() {
      grid.remove();
      main.appendChild(sessionEnd());
      var h = main.querySelector("[data-ui~='code.retrieval-end'] h2"); if (h) h.focus();
      announce("Retrieval finished for today.");
    }
    function nextUndone() { return due.filter(function (r) { return !done[r.id]; })[0]; }
    function drawCard() {
      stage.innerHTML = "";
      var row = C().cardRow(pickId), cd = C().card(pickId);
      var v = C().variation(pickId, row.n);
      if (!v) { stage.appendChild(KOS.ui.emptyState({ compact: true, body: "This card has no variation yet." })); return; }
      if (done[pickId]) {
        stage.appendChild(KOS.ui.emptyState({ compact: true, title: "Done for today", body: "This skill is scheduled again on " + dayLabel(C().cardRow(pickId).due) + "." }));
        return;
      }
      var phone = C().isPhone();
      var kind = v.kind || cd.kind || "write";
      if (phone && kind === "write" && v.phoneAlt) { v = Object.assign({}, v, v.phoneAlt); kind = v.kind; }
      /* SY-14: the grade is derived from tries, the hint and the time
         (invariant 107), so the attempt in progress is kept per device
         (KOS.sessions.run, today) — a redraw picks it up rather than
         starting a cleaner, faster one */
      var RK = "code-rt:" + pickId + ":" + row.n, RR = KOS.sessions.run;
      var at0 = RR.get(RK);
      var started = at0 && at0.started ? at0.started : Date.now(), tries = at0 ? at0.tries || 0 : 0, hinted = !!(at0 && at0.hinted);
      function keepAttempt() { RR.put(RK, { kind: "code-rt", started: started, tries: tries, hinted: hinted }); }
      var card = el("section", { class: "k-card k-cx-rcard", "data-ui": "code.retrieval-card", "aria-label": cd.title }, [
        el("div", { class: "k-cx-rcard-top" }, [
          el("span", { class: "k-kicker", text: "Retrieval · " + (row.unit || "") + " · " + cd.title }),
          el("span", { class: "k-cx-chip", "data-tone": "code", text: "Variation " + row.n })
        ]),
        el("h2", { class: "k-cx-rcard-t", text: v.prompt }),
        v.params && v.params.length ? el("div", { class: "k-cx-params" }, [el("span", { class: "k-muted", text: "this time:" })].concat(v.params.map(function (p) { return el("span", { class: "k-cx-chip k-mono", text: p }); }))) : null
      ].filter(Boolean));
      stage.appendChild(card);
      var out = el("div", { class: "k-cx-q-out", "data-ui": "code.retrieval-out" });
      var timer = el("span", { class: "k-cx-timer k-mono", text: "◷ 0:00" });
      var tk = setInterval(function () { if (!timer.isConnected) { clearInterval(tk); return; } var s = Math.round((Date.now() - started) / 1000); timer.textContent = "◷ " + Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }, 1000);
      openTimers.push(tk);
      var hintBtn = el("button", { type: "button", class: "k-btn", "data-ui": "code.retrieval-hint", text: "Hint", disabled: v.hint ? null : "",
        onclick: function () { hinted = true; keepAttempt(); hintBtn.disabled = true; out.insertBefore(el("p", { class: "k-cx-why", text: "Hint · " + v.hint }), out.firstChild); announce("Hint shown. This card will grade Hard."); } });
      if (hinted && v.hint) { hintBtn.disabled = true; out.insertBefore(el("p", { class: "k-cx-why", text: "Hint · " + v.hint }), out.firstChild); };
      var ed = null, ans = null, inputs = null, parts = null;
      if (kind === "predict") {
        card.appendChild(el("pre", { class: "k-cx-q-code k-mono", html: KOS.codeUI.highlight(v.src, C().langFor(cd.lesson)) }));
        ans = el("textarea", { class: "k-input k-cx-q-in k-mono", rows: "2", spellcheck: "false", "aria-label": "What it prints, one line per line of output", placeholder: "What it prints" });
        card.appendChild(ans);
      } else if (kind === "command") {
        /* a Rider lesson's card: the command itself, checked against its forms */
        ans = el("input", { type: "text", class: "k-input k-cx-q-in k-mono", "data-ui": "code.retrieval-command", spellcheck: "false", autocomplete: "off", autocapitalize: "off", "aria-label": "Your answer", placeholder: v.ci ? "The name" : "The command",
          onkeydown: function (e) { if (e.key === "Enter") { e.preventDefault(); check(); } } });
        card.appendChild(ans);
      } else if (kind === "fill") {
        parts = String(v.src).split("@@"); inputs = [];
        var pre = el("pre", { class: "k-cx-q-code k-cx-fill k-mono" });
        parts.forEach(function (part, i) {
          pre.appendChild(el("span", { html: KOS.codeUI.highlight(part, C().langFor(cd.lesson)) }));
          if (i < parts.length - 1) { var inp = el("input", { type: "text", class: "k-cx-gap", "aria-label": "Gap " + (i + 1), size: "10", spellcheck: "false" }); inputs.push(inp); pre.appendChild(inp); }
        });
        card.appendChild(pre);
      } else {
        ed = KOS.codeUI.editor({ value: v.starter || "", file: C().fileFor(cd.lesson), compact: true, label: "Your answer", onRun: check, assist: false });
        card.appendChild(ed.el);
        if (phone && C().ui().keybar !== false) card.appendChild(KOS.codeUI.keyBar(ed.input));
      }
      var goLabel = kind === "write" ? "✓ Run and check" : "Check";
      var go = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "code.retrieval-check", text: goLabel, onclick: check });
      var goBind = kind !== "command" ? KOS.codeUI.bindRun(go, { lesson: cd.lesson, label: goLabel, disabled: function () { return !!done[pickId]; } }) : null;
      card.appendChild(el("div", { class: "k-cx-q-row" }, [go, hintBtn, el("span", { class: "k-muted", text: "a hint grades it Hard" }), timer]));
      card.appendChild(out);
      /* what the next reviews ask, in order. CO-07: no dates — FSRS sets each from the answer
         given (the outcome names the real one), so a projected "in 3 days" only contradicted it */
      var nextRows = [1, 2, 3].map(function (k) {
        var nv = C().variation(pickId, row.n + k);
        return nv ? [k === 1 ? "next" : k === 2 ? "then" : "after", "Variation " + (row.n + k), nv.label || nv.prompt] : null;
      }).filter(Boolean);
      if (nextRows.length) {
        stage.appendChild(el("section", { class: "k-card k-cx-rnext", "aria-label": "Next reviews" }, [
          el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Next reviews will ask…" }), el("span", { class: "k-card-meta", text: "a different variation each time" })]),
          el("ul", { class: "k-cx-rnext-l" }, nextRows.map(function (r) { return el("li", {}, [el("span", { class: "k-mono", text: r[0] }), el("b", { text: r[1] }), el("span", { text: r[2] })]); }))
        ]));
      }
      /* `last`: what the last try gave, shown before the verdict (284) */
      function finish(passed, last) {
        var res = C().recordCard(pickId, { passed: passed, tries: tries, hint: hinted, secs: Math.round((Date.now() - started) / 1000) });
        RR.drop(RK);
        done[pickId] = passed ? true : "missed";
        go.disabled = true; hintBtn.disabled = true;
        if (ed) ed.readOnly(true);
        var g = res.grade.charAt(0).toUpperCase() + res.grade.slice(1);
        var box = el("div", { class: "k-cx-outcome", "data-ui": "code.retrieval-outcome", "data-state": passed ? "proven" : "again" });
        if (passed) {
          box.appendChild(el("p", {}, [el("b", { text: "✓ Proven" }), " ", el("span", { class: "k-cx-chip", "data-tone": "pass", text: g }), " next in " + plural(res.ivl, "day")]));
          box.appendChild(el("p", { class: "k-cx-note", text: "Derived, not self-reported: " + (tries === 1 ? "first try" : plural(tries, "try", "tries")) + (hinted ? ", a hint" : ", no hint") + ", " + Math.round((Date.now() - started) / 1000) + " s." }));
          box.appendChild(KOS.codeUI.reward(res.pay ? res : { capped: true }));
          if (res.pay) box.appendChild(el("p", { class: "k-cx-note", text: "Retrieval rewards today: " + res.today + " of " + res.cap }));
          else box.appendChild(el("p", { class: "k-cx-note", text: "It still counts on the schedule and the skill map." }));
          announce("Proven. " + g + ". Next in " + plural(res.ivl, "day") + "." + (res.pay ? " +4 XP." : " No reward: today's retrieval rewards are used."));
        } else {
          box.appendChild(el("p", {}, [el("b", { text: "✗ Again" }), " · back tomorrow"]));
          var lesson = cd.lesson ? C().lesson(cd.lesson) : null;
          box.appendChild(el("p", { class: "k-cx-note", text: "3 tries without a pass." }));
          if (last && last.node) box.appendChild(last.node);
          box.appendChild(compare(last));
          if (v.why || v.hint) box.appendChild(el("p", { class: "k-cx-why", "data-ui": "code.retrieval-why" }, [el("b", { text: "Why: " }), v.why || v.hint]));
          box.appendChild(KOS.codeUI.reward({ why: "not proven this time" }));
          if (lesson) box.appendChild(el("button", { type: "button", class: "k-link", text: "Reread " + lesson.ref + " " + lesson.title + " →", onclick: function () { KOS.show("ref", { subject: SID, ref: lesson.ref }); } }));
          announce("Again. Back tomorrow.");
        }
        var nx = nextUndone();
        box.appendChild(nx ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "code.retrieval-next", text: "Next →", onclick: function () { pickId = nx.id; drawList(); drawCard(); scrollTo(stage, "start"); } })
          : el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "code.retrieval-finish", text: "Finish →", onclick: function () { endSession(); } }));
        out.appendChild(box);
        scrollTo(box);
        drawList();
        /* CO-07: the header's count follows the answers, as the tab's does */
        var left = due.filter(function (r) { return !done[r.id]; }).length, subN = main.querySelector("[data-ui~='ui.page-sub'] [data-ui~='part.board']");
        if (subN) subN.textContent = "Prove each skill again from memory" + (left ? " · " + left + " due today" : " · all done today");
        KOS.refreshRailCounters && KOS.refreshRailCounters();
      }
      /* your last answer beside the right one */
      function compare(last) {
        var mine = last && last.mine != null ? String(last.mine) : "", right = last && last.right != null ? String(last.right) : "";
        var lang = C().langFor(cd.lesson), code = kind === "write";
        var pane = function (k, text, hook) { return el("div", { "data-ui": hook }, [el("span", { class: "k-cx-ex-k", text: k }), code && text ? el("pre", { class: "k-mono", html: KOS.codeUI.highlight(text, lang) }) : el("pre", { class: "k-mono", text: text || "(nothing)" })]); };
        return el("div", { class: "k-cx-ex k-cx-compare", "data-ui": "code.retrieval-compare" }, [
          pane("Your answer", mine, "code.retrieval-mine"), pane(last && last.label || "The right answer", right, "code.retrieval-right")]);
      }
      function check() {
        if (go.disabled) return;
        tries++;
        keepAttempt();
        out.querySelectorAll("[data-ui~='code.retrieval-try']").forEach(function (n) { n.remove(); });
        if (kind === "command") {
          if (C().commandMatches(v, ans.value)) return finish(true);
          tryAgain("Not yet. Try again.", null, { mine: ans.value, right: v.answer });
          return;
        }
        if (kind === "predict") {
          go.disabled = true;
          KOS.codeRun.run({ files: [{ name: C().fileFor(cd.lesson), src: v.src }], stdin: v.stdin || "", fs: v.fs, db: v.db, lesson: cd.lesson }).then(function (r) {
            if (goBind) goBind.sync(); else go.disabled = false;
            if (!r.ok && r.error && (r.error.kind === "runner" || r.error.kind === "runtime")) {
              tries = Math.max(0, tries - 1); keepAttempt();
              out.appendChild(el("div", { class: "k-cx-try", "data-ui": "code.retrieval-try" }, [KOS.codeUI.errorCard(r.error, { context: "retrieval", onReady: check })]));
              announce(r.error.msg || "The runner did not start.");
              return;
            }
            var real = r.ok ? KOS.codeRun.norm(r.stdout) : "";
            if (r.ok && KOS.codeRun.sameAnswer(ans.value, r.stdout, C().langFor(cd.lesson))) return finish(true);
            tryAgain("Not yet. Try again.", null, { mine: ans.value.replace(/\n$/, ""), right: r.ok ? r.stdout.replace(/\n$/, "") : (r.error && (r.error.code + ": " + r.error.msg)) || "", label: r.ok ? "What it prints" : "What happens" });
          });
          return;
        }
        var files = kind === "fill"
          ? [{ name: C().fileFor(cd.lesson), src: parts.map(function (p, i) { return p + (i < inputs.length ? inputs[i].value : ""); }).join("") }]
          : ed.files();
        go.disabled = true;
        if (ed) ed.running(true);
        /* a gap is compared as what was typed; a program as the program */
        var right = v.answer != null ? { right: v.answer, label: kind === "fill" ? "The right answer" : "One right answer" } : { right: v.cases && v.cases[0] ? v.cases[0].out : "", label: "It should print" };
        var pair = Object.assign({ mine: kind === "fill" ? inputs.map(function (i) { return i.value; }).join("\n") : files[0] && files[0].src }, right);
        KOS.codeRun.check({ mode: v.mode || "program", method: v.method, cases: v.cases, rules: v.rules, fs: v.fs, db: v.db, answer: v.answer, lesson: cd.lesson }, files).then(function (c) {
          if (goBind) goBind.sync(); else go.disabled = false;
          if (ed) ed.running(false);
          if (c.runner) {
            tries = Math.max(0, tries - 1); keepAttempt();
            if (ed) ed.state("ready", "Runner problem");
            out.appendChild(el("div", { class: "k-cx-try", "data-ui": "code.retrieval-try" }, [KOS.codeUI.errorCard(c.runner, { context: "retrieval" })]));
            announce(c.runner.msg || "The runner did not start.");
            return;
          }
          if (ed) ed.state(c.passed ? "pass" : c.compile ? "compile" : "fail", c.passed ? "All tests pass" : "Not yet");
          if (c.passed) return finish(true);
          if (c.compile) {
            if (c.compile.kind === "runtime") {
              tries = Math.max(0, tries - 1); keepAttempt();
              out.appendChild(el("div", { class: "k-cx-try", "data-ui": "code.retrieval-try" }, [KOS.codeUI.errorCard(c.compile, { context: "retrieval", onReady: check })]));
              announce("This card needs the full C# runtime.");
              return;
            }
            if (ed) { ed.state("compile", "1 compile error"); ed.mark(c.compile.line, KOS.codeUI.quoted(c.compile.msg)); }
            tryAgain(null, KOS.codeUI.errorCard(c.compile, { context: "retrieval" }), pair);
            return;
          }
          if (c.rule) { tryAgain("✗ Not yet · output matched · rule failed. " + c.rule.msg, null, pair); return; }
          tryAgain(null, KOS.codeUI.results(c, { context: "retrieval" }), pair);
        });
      }
      function tryAgain(msg, node, pair) {
        if (tries >= 3) return finish(false, Object.assign({ node: node || (/rule failed/.test(msg || "") ? el("p", { class: "k-cx-verdict", "data-state": "wrong", text: msg }) : null) }, pair));
        var box = el("div", { class: "k-cx-try", "data-ui": "code.retrieval-try" }, [msg ? el("p", { class: "k-cx-verdict", "data-state": "wrong", text: msg }) : null, node || null,
          el("p", { class: "k-cx-note", text: "Try " + tries + " of 3." })].filter(Boolean));
        out.appendChild(box);
        announce((msg || "Not yet.") + " Try " + tries + " of 3.");
      }
    }
    drawList(); drawCard();
  }

  function sessionEnd() {
    var d = retrievalDay();
    return el("section", { class: "k-card k-cx-rend", "data-ui": "code.retrieval-end", "aria-label": "Retrieval finished" }, [
      el("h2", { class: "k-cx-rend-t", tabindex: "-1" }, [el("span", { class: "k-cx-done-mark", "aria-hidden": "true", text: "✓" }), d.proven ? d.proven + " proven today" : "Done for today"]),
      el("p", { class: "k-cx-rend-s", "data-ui": "code.retrieval-sum", text: [d.misses.length ? d.misses.length + " to reread" : d.proven ? "Nothing to reread" : null, d.paid ? KOS.codeUI.payText(d.paid) : "no reward", nextDueText()].filter(Boolean).join(" · ") }),
      d.misses.length ? rereadList(d.misses) : null,
      el("div", { class: "k-cx-capacts" }, [nextStepBtn("k-btn k-btn--primary"),
        el("button", { type: "button", class: "k-btn", text: "Skill map", onclick: function () { KOS.show("code", { page: "skills" }); } }),
        el("button", { type: "button", class: "k-btn", text: "Back to the desk", onclick: function () { KOS.show("subject", SID); } })])
    ].filter(Boolean));
  }

  /* ======================================================================
     26i · the skill map
     ====================================================================== */
  function pageSkills(main, arg) {
    var ui = C().ui();
    var strand = ui.skillStrand || "all", bandF = null, selected = arg && arg.id || null;
    var all = C().skills();
    var n = bandCounts(), proven = n.b0 + n.b1 + n.b2 + n.b3;
    var head = KOS.ui.pageHeader({ kicker: "Code · Skill map", title: "Skill map",
      sub: proven + " proven · " + n.np + " covered, not proven · " + n.later + " not open yet" });
    main.appendChild(head);
    var seg = el("div", { class: "k-seg k-seg--quiet k-cx-skseg", role: "radiogroup", "aria-label": "Strand", "data-ui": "code.skill-strand" });
    ["all", "L", "E", "S"].forEach(function (k) {
      seg.appendChild(el("button", { type: "button", class: "k-seg-item", role: "radio", "aria-checked": String(strand === k), "data-state": strand === k ? "active" : null,
        "data-v": k, text: ({ all: "All", L: "C#", E: "Engineering", S: "Computer science" })[k], onclick: function () { strand = k; ui.skillStrand = k; KOS.store.save(); draw(); } }));
    });
    var hdActs = head.querySelector(".k-pagehead-actions");
    if (!hdActs) { hdActs = el("div", { class: "k-pagehead-actions" }); head.appendChild(hdActs); }
    hdActs.appendChild(seg);
    /* the bands are the side column's first card: a legend that filters */
    var BANDS = [["b0", "≤ 7 days"], ["b1", "8–21 days"], ["b2", "22–40 days"], ["b3", "41+ days"], ["np", "Not proven"], ["later", "Later"]];
    var tiles = el("div", { class: "k-cx-bandlist", "data-ui": "code.band-tiles", role: "group", "aria-label": "Filter by band" });
    BANDS.forEach(function (b) {
      tiles.appendChild(el("button", { type: "button", class: "k-cx-bandrow", "data-band": b[0], "aria-pressed": "false",
        onclick: function () { bandF = bandF === b[0] ? null : b[0]; draw(); } }, [
        KOS.codeUI.dot(b[0]), el("span", { text: b[1] }), el("b", { class: "k-mono", text: String(n[b[0]]) })
      ]));
    });
    var summary = el("section", { class: "k-card k-cx-sksum", "aria-label": "Bands" }, [
      el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "By days since proven" }), el("span", { class: "k-card-meta", text: "tap to filter" })]),
      el("div", { class: "k-cx-bandbar", "aria-hidden": "true" }, ["b0", "b1", "b2", "b3", "np"].map(function (b) {
        return el("span", { "data-band": b, style: "--w: " + (100 * n[b] / Math.max(1, proven + n.np)) + "%" });
      })),
      tiles
    ]);
    var grid = el("div", { class: "k-cx-skills" });
    var lists = el("div", { class: "k-cx-units", "data-ui": "code.skill-units" });
    var aside = el("div", { class: "k-cx-skside" });
    /* portrait and phone (288): the legend comes before the list, and a
       concept opens under its own row, not below everything */
    var top = el("div", { class: "k-cx-sktop" });
    grid.appendChild(top); grid.appendChild(lists); grid.appendChild(aside);
    onNarrow(function () { draw(); });
    main.appendChild(grid);
    /* which unit cards are open is per device; until it is set, a unit with
       anything covered or proven opens and the rest stay folded */
    function isOpen(u, rows) {
      if (bandF) return true;
      var o = ui.skillOpen && ui.skillOpen[u];
      if (typeof o === "boolean") return o;
      return rows.some(function (s) { return s.band !== "later"; });
    }
    function setOpen(u, v) {
      if (!ui.skillOpen || typeof ui.skillOpen !== "object") ui.skillOpen = {};
      ui.skillOpen[u] = v; KOS.store.save();
    }
    var PILL = { np: ["○", "Not proven"], later: ["◷", "Later"] };
    function pill(s) {
      var p = s.proven ? ["✓", s.band === "b3" ? "Rusty" : "Proven"] : PILL[s.band] || PILL.later;
      return el("span", { class: "k-cx-spill", "data-band": s.band }, [el("span", { "aria-hidden": "true", text: p[0] }), p[1]]);
    }
    function draw() {
      var act = document.activeElement, keep = act && lists.contains(act) ? (act.getAttribute("data-id") ? '[data-id="' + act.getAttribute("data-id") + '"]' : act.getAttribute("data-unit") ? '[data-unit="' + act.getAttribute("data-unit") + '"]' : null) : null;
      [].forEach.call(seg.children, function (b) { var on = b.getAttribute("data-v") === strand; b.setAttribute("aria-checked", String(on)); KOS.ui.state(b, "active", on); });
      [].forEach.call(tiles.children, function (b) { var on = b.getAttribute("data-band") === bandF; b.setAttribute("aria-pressed", String(on)); KOS.ui.state(b, "active", on); });
      lists.innerHTML = "";
      var byUnit = {};
      all.forEach(function (s) { (byUnit[s.unit] = byUnit[s.unit] || []).push(s); });
      var shown = 0;
      C().units().forEach(function (u) {
        var rows = (byUnit[u.ref] || []).filter(function (s) { return (strand === "all" || (s.strands || []).indexOf(strand) >= 0) && (!bandF || s.band === bandF); });
        if (!rows.length) return;
        shown += rows.length;
        var pr = rows.filter(function (s) { return s.proven; }).length;
        var pct = Math.round(100 * pr / rows.length);
        var open = isOpen(u.ref, rows);
        var listId = "k-cx-skl-" + u.ref;
        var ul = el("ul", { class: "k-cx-skl", id: listId, "aria-label": u.title, hidden: open ? null : "" });
        if (open) rows.forEach(function (s) {
          var L = C().lesson(s.lesson);
          ul.appendChild(el("li", {}, [el("button", { type: "button", class: "k-cx-skrow", "data-id": s.id, "aria-pressed": String(selected === s.id), "data-state": selected === s.id ? "selected" : null,
            "aria-label": s.name + ", " + (s.proven ? "proven " + s.days + " days ago" : s.band === "np" ? "not proven" : "later") + ", lesson " + s.lesson,
            onclick: function () { selected = selected === s.id ? null : s.id; draw(); if (selected) { scrollTo(document.querySelector("[data-ui~='code.concept-panel']")); var sk = C().skill(s.id); announce(sk.name + (sk.proven ? ", proven " + sk.days + " days ago by " + byWord(sk.proven.by) + "." : ", not proven yet.")); } } }, [
            KOS.codeUI.dot(s.band),
            el("span", { class: "k-mono k-cx-skrow-n", text: s.name }),
            el("span", { class: "k-cx-skrow-l" }, [el("span", { class: "k-mono", text: s.lesson }), L ? " " + L.title : ""]),
            pill(s),
            el("span", { class: "k-cx-skrow-d k-mono", "data-band": s.band, text: s.proven ? s.days + " d" : "—" }),
            el("span", { class: "k-cx-skrow-go", "aria-hidden": "true", text: "›" })
          ])]));
        });
        var head = el("button", { type: "button", class: "k-cx-acc-h", "data-unit": u.ref, "aria-expanded": String(open), "aria-controls": listId,
          onclick: function () { setOpen(u.ref, !open); draw(); } }, [
          el("span", { class: "k-mono k-cx-acc-ref", text: u.ref === "B" ? "B" : u.ref }),
          el("span", { class: "k-cx-acc-t", text: u.title }),
          el("span", { class: "k-cx-bandbar k-cx-bandbar--thin k-cx-acc-bar", "aria-hidden": "true" }, ["b0", "b1", "b2", "b3", "np"].map(function (b) {
            return el("span", { "data-band": b, style: "--w: " + (100 * rows.filter(function (s) { return s.band === b; }).length / rows.length) + "%" });
          })),
          el("span", { class: "k-cx-acc-ring", style: "--p: " + pct + "%", "aria-hidden": "true" }, [el("span")]),
          el("span", { class: "k-cx-acc-n" }, [el("b", { class: "k-mono", text: pr + " / " + rows.length }), el("small", { text: "proven" })]),
          el("span", { class: "k-cx-acc-chev", "aria-hidden": "true", text: "⌄" })
        ]);
        lists.appendChild(el("section", { class: "k-card k-cx-unitcard", "data-state": open ? "open" : null, "aria-label": u.title }, [head, ul]));
      });
      var withConcepts = Object.keys(byUnit);
      var rest = C().coreUnits().filter(function (u) { return withConcepts.indexOf(u.ref) < 0; });
      if (rest.length && !bandF) {
        lists.appendChild(el("button", { type: "button", class: "k-card k-cx-unitcard k-cx-later-units", "data-state": "later", onclick: function () { KOS.show("code", { page: "map" }); } }, [
          el("span", { class: "k-mono k-cx-acc-ref", text: rest[0].ref + "+" }),
          el("span", { class: "k-cx-acc-t", text: rest[0].ref === rest[rest.length - 1].ref ? rest[0].title : "Units " + rest.map(function (u) { return u.ref; }).filter(function (r) { return r !== "B"; }).map(function (r) { return r.slice(1); }).filter(function (r, i, a) { return i === 0 || i === a.length - 1; }).join("–") + (rest.some(function (u) { return u.ref === "B"; }) ? " and Bridge B" : "") }),
          el("span", { class: "k-muted", text: "their concepts arrive with their lessons ›" })
        ]));
      }
      if (!shown) lists.insertBefore(KOS.ui.emptyState({ compact: true, body: strand !== "all" ? "No concepts in this strand yet." : "Nothing in this band." }), lists.firstChild);
      drawAside();
      if (keep) { var back = lists.querySelector(keep); if (back) back.focus(); }
    }
    /* "Prove it now" goes only where the skill CAN be proven: a retrieval
       due today, else a task that uses it, else the lesson's practice that
       names it. A skill nothing proves yet says so instead of opening a
       lesson with nothing to do (10 December 2026) */
    function proveRoute(s, cards) {
      var c0 = cards.filter(function (cd) { var r = C().cardRow(cd.id); return r && r.due <= KOS.srs.todayISO(); })[0];
      if (c0) return { label: "Prove it now · retrieval", go: function () { KOS.show("code", { page: "retrieval", id: c0.id }); } };
      var ts = C().allTasks().filter(function (t) { return !t.retrievalOnly && (t.concepts || []).indexOf(s.id) >= 0 && C().lesson(t.lesson); });
      /* a task whose answer was opened proves nothing, so it comes last */
      var t0 = ts.filter(function (t) { var r = C().taskState(t.id); return !r.passAt && !r.seen; })[0] || ts.filter(function (t) { return !C().taskState(t.id).passAt; })[0] || ts[0];
      if (t0) return { label: "Prove it in a task", go: function () { KOS.show("code", { page: "task", id: t0.id }); } };
      var c = C().content(s.lesson), pr = (c && c.practice) || {};
      var lead = C().conceptsOf(s.lesson).map(function (x) { return x.id; }).slice(0, 2);
      var inPractice = ["predict", "fill", "bug"].some(function (k) {
        return (pr[k] || []).some(function (it) { return (it.concepts && it.concepts.length ? it.concepts : lead).indexOf(s.id) >= 0; });
      });
      if (inPractice) return { label: "Prove it in " + s.lesson + "'s practice", go: function () { KOS.show("ref", { subject: SID, ref: s.lesson }); } };
      return null;
    }
    function proveNow(s, cards) {
      var r = proveRoute(Object.assign({ id: selected }, s), cards);
      if (!r) return el("p", { class: "k-cx-note", "data-ui": "code.prove-none", text: "No task or practice question proves this skill yet, so it can't be proven in the app for now." });
      return el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "code.prove-now", text: r.label, onclick: r.go });
    }
    function byWord(b) { return b === "task" ? "Task" : b === "retrieval" ? "Retrieval" : b === "practice" ? "Practice" : b === "kata" ? "Kata" : b === "project" ? "Project" : b; }
    function drawAside() {
      var nar = narrowNow();
      aside.innerHTML = ""; top.innerHTML = "";
      (nar ? top : aside).appendChild(summary);
      top.hidden = !nar;
      if (selected) {
        var s = C().skill(selected);
        if (s) {
          var cc = C().concept(selected), L = C().lesson(s.lesson);
          var proofs = C().proofsOf(selected, 3);
          var cards = C().allCards().filter(function (cd) { return (cd.concepts || []).indexOf(selected) >= 0; });
          var row = nar && lists.querySelector('.k-cx-skrow[data-id="' + selected + '"]');
          (row ? row.parentNode : aside).appendChild(el("section", { class: "k-card k-cx-concept", "data-ui": "code.concept-panel", "aria-label": "Concept " + s.name }, [
            el("div", { class: "k-cx-concept-h" }, [el("span", { class: "k-kicker", text: "Concept" }),
              el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", "aria-label": "Close the concept", text: "✕", onclick: function () { var was = selected; selected = null; draw(); var b = lists.querySelector('.k-cx-skrow[data-id="' + was + '"]'); if (b) b.focus(); } })]),
            el("h2", { class: "k-mono k-cx-concept-n", text: s.name }),
            el("p", { class: "k-muted", text: (cc.about ? cc.about + " · " : "") + (s.unit || "") + " · lesson " + s.lesson }),
            el("p", { class: "k-cx-concept-days" }, s.proven ? [el("b", { text: String(s.days) }), " days since last proven"] : [s.band === "later" ? "Recommended later" : "Not proven yet"]),
            proofs.length ? el("div", {}, [el("span", { class: "k-kicker", text: "Proven by" }), el("ul", { class: "k-insp-list" }, proofs.map(function (e) {
              var m = e.metrics || {};
              var what = m.kind === "task" ? "Task · " + ((C().task(m.id) || {}).title || m.id) : m.kind === "retrieval" ? "Retrieval · " + (m.grade ? m.grade.charAt(0).toUpperCase() + m.grade.slice(1) : "") : "Practice · " + (L ? L.ref : "");
              return el("li", {}, [el("span", { text: dayLabel(e.date) }), el("strong", { text: what })]);
            }))]) : null,
            cards.length ? el("div", {}, [el("span", { class: "k-kicker", text: "Skill cards" }), el("ul", { class: "k-insp-list" }, cards.map(function (cd) {
              var r = C().cardRow(cd.id);
              return el("li", {}, [el("span", { text: cd.title }), el("strong", { text: r ? (r.due <= KOS.srs.todayISO() ? "due now" : "in " + C().daysBetween(KOS.srs.todayISO(), r.due) + " days") : "after a proof" })]);
            }))]) : null,
            proveNow(s, cards)
          ].filter(Boolean)));
        }
      }
      var rusty = all.filter(function (s) { return s.band === "b3"; }).sort(function (a, b) { return b.days - a.days; }).slice(0, 5);
      aside.appendChild(el("section", { class: "k-card k-cx-rusty", "aria-label": "Getting rusty" }, [
        el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Getting rusty" }), el("span", { class: "k-card-meta", text: "41+ days" })]),
        rusty.length ? el("ul", { class: "k-cx-rusty-l" }, rusty.map(function (s) {
          return el("li", {}, [KOS.codeUI.dot("b3"), el("span", { class: "k-mono", text: s.name }), el("span", { class: "k-mono", "data-band": "b3", text: s.days + " d" }),
            el("button", { type: "button", class: "k-link", text: "Prove ›", onclick: function () { selected = s.id; draw(); } })]);
        })) : el("p", { class: "k-cx-note", text: "Nothing is older than 40 days." })
      ]));
      if (!proven) aside.appendChild(el("section", { class: "k-card" }, [
        el("p", { class: "k-cx-note", text: "Concepts fill in as you prove them in code." }),
        el("button", { type: "button", class: "k-btn", text: "Start unit 1", onclick: function () { KOS.show("ref", { subject: SID, ref: "1.1" }); } })
      ]));
    }
    draw();
  }

  /* ======================================================================
     26r · Code settings
     ====================================================================== */
  /* the full runtime's card in settings (26r): its state and what to do */
  /* which: "py" for Python's own (the Python path), else .NET's */
  function runtimeState(which) {
    var py = which === "py", name = py ? "Python" : "Full .NET runtime";
    var R = py ? KOS.codePy : KOS.codeRun, box = el("div", { class: "k-cx-runstate", "data-ui": py ? "code.python-state" : "code.runtime-state" });
    function draw() {
      var rt = R.runtime();
      box.innerHTML = "";
      box.setAttribute("data-state", rt.state === "ready" ? "on" : rt.state);
      var words = {
        absent: ["Not downloaded", py ? "The Python path runs on it: Python 3.14 with NumPy, downloaded once." : "Units 7–9, 11 and 12 run on it: real .NET and the C# compiler, downloaded once."],
        idle: ["On this device", "Starts when a lesson needs it; works offline."],
        downloading: ["Downloading · " + (rt.total ? Math.round(100 * rt.loaded / rt.total) : 0) + "%", py ? "The C# lessons still run meanwhile." : "Units 1–6 still run meanwhile."],
        ready: ["● Ready · works offline", "Started in " + (rt.ms / 1000).toFixed(1) + " s" + (py ? "." : "; compiles a program in about a second.")],
        failed: ["Download stopped", rt.error || "Try again; what arrived is kept."],
        offline: ["Offline", "It downloads when you're back online."],
        file: ["Needs http(s)", "Open the app from its address, not as a file, to use it."]
      }[rt.state] || ["", ""];
      box.appendChild(el("span", { class: "k-kicker", text: name }));
      var bw = box.appendChild(el("b", { text: words[0] })), sw = box.appendChild(el("small", { text: words[1] }));
      /* CO-40: wanted is not present — say so when its files have gone */
      if (rt.state === "idle" && R.runtimeHere) R.runtimeHere().then(function (h) { if (!h) { bw.textContent = "Not on this device"; sw.textContent = "Its files have gone; it downloads again when a lesson needs it."; } });
      var acts = [];
      if (rt.state === "absent" || rt.state === "failed") acts.push(el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": py ? "code.python-offer" : "code.runtime-offer", text: rt.state === "failed" ? "Try again" : "Download…", onclick: function () { KOS.codeUI.runtimeOffer(py ? { which: "py" } : undefined); } }));
      if (rt.wanted && rt.state !== "file") acts.push(el("button", { type: "button", class: "k-btn k-btn--sm k-btn--quiet", "data-ui": py ? "code.python-remove" : "code.runtime-remove", text: "Remove from this device",
        onclick: function () { KOS.ui.confirm({ title: py ? "Remove Python?" : "Remove the full runtime?", body: "Its files leave this device; " + (py ? "the Python lessons offer" : "units 7–9, 11 and 12 offer") + " the download again. Your code and progress are not affected.", danger: true, confirm: "Remove" }, function () { R.removeRuntime().then(function () { announce((py ? "Python" : "Full runtime") + " removed."); KOS.rerender(); }); }); } }));
      if (acts.length) box.appendChild(el("div", { class: "k-cx-runstate-acts" }, acts));
    }
    var off = R.onRuntime(function () { if (!box.isConnected) { off(); return; } draw(); });
    draw();
    return box;
  }
  function pythonStorage() {
    var out = el("strong", { text: "—" }), R = KOS.codePy;
    if (R.runtime().wanted) R.runtimeSize().then(function (sz) { if (sz) out.textContent = KOS.ui.bytes(sz.bytes); });
    return out;
  }
  function runtimeStorage() {
    var out = el("strong", { text: "—" });
    var R = KOS.codeRun;
    if (R.runtime().wanted) (R.runtime().state === "ready" ? Promise.resolve(true) : R.runtimeHere()).then(function (h) { return h && R.runtimeSize(); }).then(function (sz) { if (sz) out.textContent = KOS.ui.bytes(sz.bytes); });
    return out;
  }
  /* GitHub (docs/code-plan.md §10). v2 (docs/github-app-plan.md): your
     installation of the KurenaiOS GitHub App, so no device holds a token;
     v1, under "Use a token instead": a fine-grained token typed by you,
     kept on this device and never shown again. */
  function githubCard() {
    var G = KOS.codeGit;
    var box = el("section", { class: "k-card k-cx-gh", "data-ui": "code.github", "aria-label": "GitHub" });
    if (!G) return box;
    var drawn = false;
    function draw() {
      G.status().then(function (st) {
        if (!box.isConnected && drawn) return;
        drawn = true;
        box.innerHTML = "";
        box.appendChild(el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "GitHub" }),
          el("span", { class: "k-card-meta", text: st.connected ? st.cfg.repo : "not connected on this device" })]));
        if (!st.connected) return form(st);
        connected(st);
      });
    }
    function form(st) {
      /* the App first, when this app has one and you are signed in */
      if (st.app !== "unconfigured") {
        var appMsg = el("p", { class: "k-cx-note", role: "status" });
        var viaApp = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "code.github-app",
          text: "Connect with GitHub", disabled: st.app ? "" : null,
          onclick: function () {
            viaApp.disabled = true;
            G.connectApp().then(function (r) { if (!r.ok) { viaApp.disabled = false; appMsg.textContent = r.why; announce(r.why); } });
          } });
        box.appendChild(el("p", { class: "k-cx-note", text: "Your passed tasks, capstones and Rider reports, committed to your own repository. Install the KurenaiOS GitHub App on that one repository: no token to make, and every signed-in device can push." }));
        box.appendChild(el("div", { class: "k-cx-gh-act" }, [viaApp]));
        if (st.app === "signed-out") {
          appMsg.appendChild(document.createTextNode("Sign in to cloud sync first. "));
          appMsg.appendChild(el("button", { type: "button", class: "k-link", "data-ui": "code.github-signin", text: "Sign in →",
            onclick: function () { if (KOS.cloudui && KOS.cloudui.openSignIn) KOS.cloudui.openSignIn(); } }));
        }
        box.appendChild(appMsg);
        var more = el("details", { class: "k-cx-gh-token", "data-ui": "code.github-token-way" }, [el("summary", { text: "Use a token instead" })]);
        box.appendChild(more);
        return tokenForm(st, more);
      }
      return tokenForm(st, box);
    }
    function tokenForm(st, into) {
      var repo = el("input", { type: "text", class: "k-input", "data-ui": "code.github-repo", placeholder: "owner/kurenai-programming", value: st.cfg.repo || "",
        autocapitalize: "off", spellcheck: "false", "aria-label": "Repository" });
      var token = el("input", { type: "password", class: "k-input", "data-ui": "code.github-token", placeholder: "github_pat_…", autocomplete: "off", "aria-label": "Fine-grained token" });
      var msg = el("p", { class: "k-cx-note", role: "status" });
      var go = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "code.github-connect", text: "Connect",
        onclick: function () {
          go.disabled = true; msg.textContent = "Checking the repository…";
          G.connect(repo.value, token.value).then(function (r) {
            go.disabled = false; token.value = "";
            if (!r.ok) { msg.textContent = r.why; announce(r.why); return; }
            announce("Connected to " + r.repo + "."); draw();
          });
        } });
      if (into === box) into.appendChild(el("p", { class: "k-cx-note", text: "Your passed tasks, capstones and Rider reports, committed to your own private repository. Create the repository on GitHub first; the app never creates one." }));
      into.appendChild(el("ol", { class: "k-cx-gh-steps" }, [
        el("li", { text: "Create a private repository, e.g. kurenai-programming." }),
        el("li", {}, ["Make a fine-grained token at ", el("span", { class: "k-mono", text: "github.com/settings/personal-access-tokens" }), ": only that repository, Contents read and write, an expiry."]),
        el("li", { text: "Paste both here. The token stays on this device, never in a backup or the synced state." })
      ]));
      into.appendChild(el("div", { class: "k-cx-gh-form" }, [
        el("label", { class: "k-field" }, [el("span", { class: "k-field-label", text: "Repository" }), repo]),
        el("label", { class: "k-field" }, [el("span", { class: "k-field-label", text: "Token" }), token])
      ]));
      into.appendChild(el("div", { class: "k-cx-gh-act" }, [go]));
      into.appendChild(msg);
    }
    function connected(st) {
      var c = st.cfg;
      var mode = el("select", { class: "k-input", "data-ui": "code.github-mode", "aria-label": "When to push",
        onchange: function () { G.setMode(mode.value); announce("GitHub: " + mode.options[mode.selectedIndex].text + "."); } },
        [["off", "Off: nothing is queued"], ["checkpoint", "Checkpoints: push when I press Push"], ["auto", "Automatic: push soon after a pass"]].map(function (o) { return el("option", { value: o[0], text: o[1] }); }));
      mode.value = c.mode;
      var last = st.last;
      var lastText = !last ? "Nothing pushed from this device yet." : last.ok ? "Pushed " + dayLabel(new Date(last.at).toISOString().slice(0, 10)) + " " + hmText(last.at) + " · " + last.message
        : (last.blocked ? "Blocked: " : "Last try failed: ") + last.why;
      var msgIn = el("input", { type: "text", class: "k-input", "data-ui": "code.github-message", placeholder: "Checkpoint message (optional)", "aria-label": "Commit message" });
      var push = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "code.github-push", text: "Push now",
        onclick: function () {
          push.disabled = true; push.textContent = "Pushing…";
          G.push(msgIn.value.trim() || null).then(function (r) { announce(r.ok ? "Pushed " + r.files + " files." : r.why); draw(); });
        } });
      box.appendChild(el("ul", { class: "k-insp-list" }, [
        el("li", {}, [el("span", { text: "Repository" }), el("strong", { class: "k-mono", text: c.repo + " · " + c.branch })]),
        el("li", {}, [el("span", { text: "Connected" }), el("strong", { "data-ui": "code.github-via", text: c.via === "app" ? "Through the GitHub App" : "With a token on this device" })]),
        el("li", {}, [el("span", { text: "Waiting on this device" }), el("strong", { text: st.waiting ? st.waiting + " file" + (st.waiting === 1 ? "" : "s") : "nothing" })])
      ]));
      box.appendChild(el("label", { class: "k-field" }, [el("span", { class: "k-field-label", text: "When to push" }), mode]));
      box.appendChild(el("p", { class: "k-cx-note", "data-ui": "code.github-last", "data-tone": last && !last.ok ? "warn" : null, text: lastText }));
      box.appendChild(el("div", { class: "k-cx-gh-act" }, [msgIn, push]));
      box.appendChild(c.via === "app"
        ? el("button", { type: "button", class: "k-link", "data-ui": "code.github-disconnect", text: "Disconnect the GitHub App…",
            onclick: function () {
              KOS.ui.confirm({ title: "Disconnect the GitHub App?", confirm: "Disconnect",
                body: "No device pushes through it any more. To remove its access to the repository entirely, uninstall it on GitHub too." },
                function () { G.disconnectApp().then(function () { announce("The GitHub App is disconnected."); draw(); }); });
            } })
        : el("button", { type: "button", class: "k-link", "data-ui": "code.github-disconnect", text: "Disconnect this device",
            onclick: function () { G.disconnect().then(function () { announce("GitHub disconnected on this device."); draw(); }); } }));
    }
    function hmText(ts) { var d = new Date(ts); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }
    box.appendChild(el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "GitHub" })]));
    draw();
    /* the App's slug lives in the deferred js/env.local.js: a first draw
       during boot runs before it, so draw again once it has loaded */
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { if (box.isConnected) draw(); }, { once: true });
    return box;
  }
  function pageSettings(main) {
    var ui = C().ui();
    main.appendChild(KOS.ui.pageHeader({ kicker: "Settings", title: "Code", sub: "Runner, storage, practice and GitHub" }));
    function toggle(key, label, def) {
      var on = ui[key] !== undefined ? ui[key] !== false : def !== false;
      var cb = el("input", { type: "checkbox", class: "k-switch", role: "switch", "aria-checked": String(on), "data-ui": "code.setting-" + key,
        onchange: function () { ui[key] = cb.checked; cb.setAttribute("aria-checked", String(cb.checked)); KOS.store.save(); announce(label + (cb.checked ? " on." : " off.")); } });
      cb.checked = on;
      return el("label", { class: "k-cx-toggle" }, [el("span", { text: label }), cb]);
    }
    var draftBytes = JSON.stringify(ui.drafts || {}).length;
    main.appendChild(el("div", { class: "k-cx-settings" }, [
      el("section", { class: "k-card k-cx-set-wide", "aria-label": "Runners" }, [
        el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Runners" })]),
        el("div", { class: "k-cx-runstates" }, [
          el("div", { class: "k-cx-runstate", "data-state": "on" }, [el("span", { class: "k-kicker", text: "In-app runner" }), el("b", { text: "● Ready · works offline" }),
            el("small", { text: "Units 1–6 · time limit " + KOS.codeRun.runnerStatus("interp").limitMs / 1000 + " seconds a run" })]),   // CO-41: the runner's own
          runtimeState(),
          runtimeState("py")
        ]),
        el("p", { class: "k-cx-note", text: "Your code runs only on this device, in a worker with no network and no access to the rest of the app." }),
        el("p", { class: "k-cx-note", text: "Daily 20 picks from lessons you have covered, keeping one path in focus at a time." })
      ]),
      el("section", { class: "k-card", "aria-label": "Storage used by Code" }, [
        el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Storage used by Code" })]),
        el("ul", { class: "k-insp-list" }, [
          el("li", {}, [el("span", { text: "Unsaved drafts on this device" }), el("strong", { text: KOS.ui.bytes(draftBytes) })]),
          el("li", {}, [el("span", { text: "Full runtime" }), runtimeStorage()]),
          el("li", {}, [el("span", { text: "Python" }), pythonStorage()])
        ]),
        el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "code.clear-drafts", text: "Clear drafts",
          onclick: function () { KOS.ui.confirm({ title: "Clear every draft?", body: "Unsaved code in tasks on this device goes back to each task's starter. Passed tasks and your progress are not affected.", danger: true, confirm: "Clear drafts" }, function () { ui.drafts = {}; KOS.store.save(); announce("Drafts cleared."); KOS.rerender(); }); } })
      ]),
      el("section", { class: "k-card", "aria-label": "Phone" }, [
        el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Phone" }), el("span", { class: "k-card-meta", text: "this device" })]),
        toggle("phoneTasks", "Phone tasks · reduced reward (units 1–3)"),
        toggle("keybar", "Symbol key bar"),
        el("p", { class: "k-cx-note", text: "Later tasks show “Best on a computer” and can be saved to For the computer." })
      ]),
      githubCard(),
      el("section", { class: "k-card", "aria-label": "What is never sent" }, [
        el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "What is never sent" })]),
        el("ul", { class: "k-cx-never" }, [
          "Your code runs on this device. It is not uploaded to run.",
          "Kurenai sees code only when you send it, after What is sent.",
          "GitHub receives only the paths you agree to.",
          "Tokens stay on this device."
        ].map(function (t) { return el("li", {}, [el("span", { "aria-hidden": "true", text: "✓ " }), t]); }))
      ])
    ]));
  }

  /* ======================================================================
     katas: five quick questions from covered lessons, against the clock.
     Each question is the lesson's own practice card; a run proves what its
     questions prove and pays nothing.
     ====================================================================== */
  /* the katas bank (11 December 2026): katas of their own, apart from a
     lesson's tasks. A kata is OPEN once every skill it proves or leans on
     comes from a covered lesson (KOS.code.studied); today's is one open kata
     not yet passed, chosen from the date, so it holds all day */
  var KATA_UNITS = ["U1", "U2", "U3", "U4", "U5", "U6", "B", "U7", "U8", "U9", "U11", "U12", "D3A", "D3B", "D3C"];
  function kataBank() {
    var known = function (id) { var c = C().concept(id); return !!(c && C().studied(c.lesson)); };
    return C().bankTasks("kata").map(function (t) {
      return { t: t, open: (t.concepts || []).concat(t.requires || []).every(known), passed: !!C().taskState(t.id).passAt, seen: C().taskState(t.id).seenPass && !C().taskState(t.id).passAt, at: C().taskState(t.id).doneAt };
    });
  }
  /* finished today, it stays today's kata until the day ends (283) */
  function kataHeld(rows) {
    return rows.filter(function (r) { return r.open && isToday(r.at); }).sort(function (a, b) { return a.at - b.at; })[0] || null;
  }
  /* the next one, for "Another kata": never one already finished */
  function anotherKata(rows) { return kataToday(rows, KOS.srs.todayISO() + ":" + rows.filter(function (r) { return r.at; }).length); }
  function kataToday(rows, day) {
    var cand = rows.filter(function (r) { return r.open && !r.at; });
    return cand.length ? cand[Math.abs(C().hash("kata-bank:" + day)) % cand.length].t : null;
  }
  function kataUnitName(u) { return u === "B" ? "Bridge B" : /^D/.test(u) ? "Module " + u : "Unit " + u.slice(1); }

  function pageKata(main) {
    var head = KOS.ui.pageHeader({ kicker: "Code · Katas", title: "Katas", sub: "A kata a day from the bank, and a five-question quick drill" });
    main.appendChild(head);
    var body = el("div", { class: "k-cx-kata" });
    main.appendChild(body);
    var past = C().katas();
    function kataMeta(t) { return (t.kind === "refactor" ? "Refactor" : "Algorithm") + " · " + (TIER[t.tier] || "Core") + " · " + (t.minutes || 25) + " min"; }
    function openKata(t) { KOS.show("code", { page: "task", id: t.id, from: "kata" }); }
    function todayCard(rows) {
      var held = kataHeld(rows), t = held ? held.t : kataToday(rows, KOS.srs.todayISO());
      var card = el("section", { class: "k-card k-cx-kata-start", "data-ui": "code.kata-today", "aria-label": "Today's kata" }, [el("span", { class: "k-kicker", text: "Today's kata" })]);
      if (t) {
        card.setAttribute("data-id", t.id);
        card.appendChild(el("h2", { class: "k-cx-kata-t", text: t.title }));
        card.appendChild(el("p", { class: "k-cx-note", text: kataUnitName(t.unit) + " · " + kataMeta(t) }));
        card.appendChild(conceptChips(t.concepts));
        if (held) {
          card.setAttribute("data-state", held.passed ? "done" : "done seen");
          card.appendChild(el("p", { class: "k-cx-d20-done", "data-ui": "code.kata-done" }, [el("b", { text: "✓ Done today" }),
            held.passed ? " · Proven: " + (t.concepts || []).map(nameOf).join(", ") : " · answer opened, so its skills still wait to be proven"]));
          var ak = anotherKata(rows);
          card.appendChild(el("div", { class: "k-cx-kata-go" }, [
            ak ? el("button", { type: "button", class: "k-btn", "data-ui": "code.kata-another", text: "Another kata", title: ak.title, onclick: function () { openKata(ak); } }) : el("span", { class: "k-muted", text: "Every open kata is done. More open as you cover lessons." }),
            el("button", { type: "button", class: "k-btn k-btn--quiet", "data-ui": "code.kata-open", text: "Open it again", onclick: function () { openKata(t); } })
          ]));
        } else card.appendChild(el("div", { class: "k-cx-kata-go" }, [
          el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "code.kata-open", text: "Open the kata →", onclick: function () { openKata(t); } }),
          el("span", { class: "k-muted", text: "No reward · a first pass proves its skills." })
        ]));
      } else {
        var open = rows.filter(function (r) { return r.open; }).length;
        card.appendChild(el("h2", { class: "k-cx-kata-t", text: open ? "Every open kata done" : "No kata open yet" }));
        card.appendChild(el("p", { class: "k-cx-note", text: open ? "More open as you cover lessons. Any kata below can be run again." : "A kata opens once every skill it uses comes from a lesson you've covered: every page read and every listing run." }));
      }
      return card;
    }
    function drillCard(draw) {
      var card = el("section", { class: "k-card k-cx-kata-start", "data-ui": "code.kata-drill", "aria-label": "Quick drill" }, [el("span", { class: "k-kicker", text: "Quick drill" })]);
      if (!draw.length) {
        card.appendChild(el("h2", { class: "k-cx-kata-t", text: "Nothing to drill yet" }));
        card.appendChild(el("p", { class: "k-cx-note", text: "The drill draws from lessons you've covered." }));
        return card;
      }
      var kinds = {}, refs = {};
      draw.forEach(function (x) { kinds[x.kind] = (kinds[x.kind] || 0) + 1; refs[x.ref] = 1; });
      card.appendChild(el("h2", { class: "k-cx-kata-t", text: draw.length + " questions · about " + (draw.length * 2) + " min" }));
      card.appendChild(el("p", { class: "k-cx-note", text: Object.keys(kinds).map(function (k) { return kinds[k] + " " + KOS.codeTopic.KIND_LABEL[k].toLowerCase(); }).join(" · ") +
        " · from " + Object.keys(refs).sort().join(", ") }));
      card.appendChild(el("div", { class: "k-cx-kata-go" }, [
        el("button", { type: "button", class: "k-btn", "data-ui": "code.kata-start", text: "▶ Start the drill", onclick: function () { run(draw); } }),
        el("span", { class: "k-muted", text: "Against the clock · no reward" })
      ]));
      return card;
    }
    function bankCard(rows) {
      var passed = rows.filter(function (r) { return r.passed; }).length;
      var card = el("section", { class: "k-card k-cx-kata-bank", "data-ui": "code.kata-bank", "aria-label": "The katas bank" }, [
        el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "The bank" }), el("span", { class: "k-card-meta", text: passed + " of " + rows.length + " passed" })])
      ]);
      var grid = el("div", { class: "k-cx-kata-units" }), shutRow = el("div", { class: "k-cx-kata-shut" });
      KATA_UNITS.forEach(function (u) {
        var mine = rows.filter(function (r) { return r.t.unit === u; });
        if (!mine.length) return;
        var open = mine.filter(function (r) { return r.open; }), shut = mine.length - open.length;
        var col = el("div", { class: "k-cx-kata-unit", "data-ui": "code.kata-unit", "data-unit": u, "data-state": open.length ? "open" : "locked" }, [
          el("h3", { class: "k-cx-kata-uh" }, [kataUnitName(u), " ", el("span", { class: "k-muted", text: open.filter(function (r) { return r.passed; }).length + " / " + mine.length })])
        ]);
        open.forEach(function (r) {
          col.appendChild(el("button", { type: "button", class: "k-day-row k-cx-kata-row", "data-ui": "code.kata-item", "data-id": r.t.id, "data-state": r.passed ? "passed done" : r.seen ? "seen" : "open",
            onclick: function () { openKata(r.t); } }, [
            el("span", { class: "k-cx-kata-mark", "aria-hidden": "true", text: r.passed ? "✓" : r.seen ? "◐" : "○" }),
            el("span", { class: "k-cx-kata-rt" }, [el("span", { class: "k-day-title", text: r.t.title }), el("span", { class: "k-muted", text: kataMeta(r.t) + (r.seen ? " · answer opened" : "") })]),
            el("span", { class: "sr-only", text: r.passed ? "passed" : r.seen ? "finished with the answer open" : "not passed" })
          ]));
        });
        if (shut) col.appendChild(el("p", { class: "k-cx-note", "data-ui": "code.kata-locked", "data-count": String(shut),
          text: "🔒 " + plural(shut, "kata") + (open.length ? " more" : "") + " · open" + (shut === 1 ? "s" : "") + " as you cover " + kataUnitName(u) }));
        (open.length ? grid : shutRow).appendChild(col);
      });
      /* the units not yet open sit in one strip under the open ones */
      if (grid.childNodes.length) card.appendChild(grid);
      if (shutRow.childNodes.length) card.appendChild(shutRow);
      return card;
    }
    function intro() {
      stopTimers();
      body.innerHTML = "";
      var rows = kataBank(), draw = C().kataDraw();
      /* nothing covered yet: say what to finish first, and show the bank locked */
      if (!draw.length && !rows.some(function (r) { return r.open; })) {
        var next = C().planDay(), L = next && next.lesson;
        body.appendChild(KOS.ui.emptyState({ mark: "型", title: "Nothing to drill yet",
          body: "Katas and drills come from lessons you've covered: every page read and every listing run." + (L ? " Finish " + L.ref + " " + L.title + " first." : ""),
          action: L ? el("button", { type: "button", class: "k-btn", text: "Open " + L.ref, onclick: function () { KOS.show("ref", { subject: SID, ref: L.ref }); } }) : null }));
        if (rows.length) body.appendChild(bankCard(rows));
        return;
      }
      var hist = el("section", { class: "k-card k-cx-kata-hist", "aria-label": "Past drills" }, [
        el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Past drills" }), past.length ? el("span", { class: "k-card-meta", text: String(past.length) }) : null].filter(Boolean)),
        past.length ? el("ul", { class: "k-insp-list" }, past.slice(0, 6).map(function (k) {
          var d = new Date(k.at);
          return el("li", {}, [el("span", { text: DOW[d.getDay()] + " " + d.getDate() + " " + MON[d.getMonth()] }),
            el("strong", { class: "k-mono", text: k.right + " / " + k.total + " · " + mmss(k.secs) })]);
        })) : el("p", { class: "k-cx-note", text: "Your drills appear here: how many right, and how long it took." })
      ]);
      body.appendChild(el("div", { class: "k-cx-kata-grid" }, [todayCard(rows), drillCard(draw), hist]));
      if (rows.length) body.appendChild(bankCard(rows));
    }
    function run(draw) {
      body.innerHTML = "";
      var i = 0, right = 0, t0 = Date.now(), results = [];
      var pos = el("span", { class: "k-kicker", "data-ui": "code.kata-pos" });
      var clock = el("span", { class: "k-mono k-cx-kata-clock", role: "timer", "aria-label": "Time" });
      var skip = el("button", { type: "button", class: "k-btn k-btn--quiet", "data-ui": "code.kata-skip", text: "Skip", onclick: function () { next(false); } });
      var bar = el("div", { class: "k-cx-kata-bar" }, [pos, clock, skip]);
      var card = el("section", { class: "k-card k-cx-q", "data-ui": "code.kata-card" });
      body.appendChild(bar); body.appendChild(card);
      var tick = setInterval(function () { if (!clock.isConnected) { clearInterval(tick); return; } clock.textContent = "◷ " + mmss(Math.round((Date.now() - t0) / 1000)); }, 1000);
      openTimers.push(tick);
      clock.textContent = "◷ 00:00";
      function show() {
        var x = draw[i];
        pos.textContent = "Question " + (i + 1) + " of " + draw.length + " · " + KOS.codeTopic.KIND_LABEL[x.kind] + " · " + x.ref;
        card.innerHTML = "";
        KOS.codeTopic.practiceCard(x.kind, card, x.ref, x.item, function () {
          if (!results[i]) { results[i] = true; right++; }
          skip.hidden = true;
          return el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "code.kata-next",
            text: i < draw.length - 1 ? "Next →" : "Finish", onclick: function () { next(true); } });
        });
        skip.hidden = false;
      }
      function next(ok) {
        if (!ok) results[i] = false;
        i++;
        if (i < draw.length) { show(); return; }
        clearInterval(tick);
        var secs = Math.round((Date.now() - t0) / 1000);
        C().recordKata({ right: right, total: draw.length, secs: secs, refs: draw.map(function (x) { return x.ref; }) });
        past = C().katas();
        body.innerHTML = "";
        body.appendChild(el("section", { class: "k-card k-cx-kata-end", "data-ui": "code.kata-end", role: "status" }, [
          el("span", { class: "k-kicker", text: "Drill done" }),
          el("h2", { class: "k-cx-kata-t", text: right + " of " + draw.length + " right · " + mmss(secs) }),
          el("ul", { class: "k-insp-list" }, draw.map(function (x, j) {
            return el("li", {}, [el("span", { text: KOS.codeTopic.KIND_LABEL[x.kind] + " · " + x.ref }), el("strong", { text: results[j] ? "✓ right" : "skipped" })]);
          })),
          el("div", { class: "k-cx-kata-go" }, [
            el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Back to Katas", onclick: intro }),
            el("button", { type: "button", class: "k-btn", text: "Back to Code", onclick: function () { KOS.show("subject", SID); } })
          ])
        ]));
        announce("Drill done. " + right + " of " + draw.length + " right in " + mmss(secs) + ".");
      }
      show();
    }
    intro();
  }

  /* ======================================================================
     the route: #/code/<page>[/<id>]
     ====================================================================== */
  function redirectCode(badPage, badId, view, targetArg, msg) {
    if (KOS.ui && KOS.ui.toast) KOS.ui.toast(msg || "That Code page was not found.");
    Promise.resolve().then(function () {
      var cur = KOS.currentNav && KOS.currentNav();
      if (cur && cur.viewId === "code" && cur.arg && (cur.arg.page || "map") === badPage && (cur.arg.id || null) === (badId || null)) {
        KOS.show(view, targetArg, { _nav: true, _route: true });
      }
    });
  }
  KOS.views.code = function (main, arg) {
    stopTimers();
    KOS.shell.tree("none");
    arg = arg || { page: "map" };
    main.style.setProperty("--subj-c", "var(--code)");
    var page = arg.page || "map";
    if (page === "task") return pageTask(main, arg);
    if (page === "retrieval") return pageRetrieval(main, arg);
    if (page === "kata") return pageKata(main);
    if (page === "skills") return pageSkills(main, arg);
    if (page === "settings") return pageSettings(main);
    if (page === "track") return pageTrack(main, arg.id);
    if (page === "capstone" && KOS.codeCapstone) return KOS.codeCapstone.page(main, arg.id || "C1");
    if (page === "weekend") return pageWeekend(main, arg);
    if (page === "project" && KOS.codeRider) return KOS.codeRider.page(main, arg.id || "rp-bridge-hello", arg);
    if (page !== "map") { redirectCode(page, arg.id, "code", { page: "map" }, "That Code page was not found."); return; }
    return pageMap(main);
  };
})();

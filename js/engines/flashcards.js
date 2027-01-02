/* Kurenai OS — engines/flashcards.js
   FSRS flashcard sessions and custom-card CRUD. */
(function () {
  "use strict";
  var el = KOS.ui.el, store = KOS.store;

  var RATE_META = [
    { cls: "again", label: "Again", key: "1" },
    { cls: "hard",  label: "Hard",  key: "2" },
    { cls: "good",  label: "Good",  key: "3" },
    { cls: "easy",  label: "Easy",  key: "4" }
  ];
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  function stats(sid, ref) {
    var st = store.state.study = store.state.study || {};
    var fc = st.fc = st.fc || {};
    var k = sid + ":" + ref;
    return fc[k] = fc[k] || { seen: 0, right: 0, wrong: 0 };
  }

  function fmtDate(iso) {
    if (!iso) return "—";
    var p = iso.split("-");
    return p[2] + "/" + p[1] + "/" + p[0].slice(2);
  }
  function dayName(iso) {
    var p = iso.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return DAYS[d.getDay()] + " " + d.getDate() + " " + MONTHS[d.getMonth()];
  }
  function dueLabel(m) {
    if (!m || !m.due) return "New";
    var d = KOS.srs.daysBetween(KOS.srs.todayISO(), m.due);
    if (d < 0) return (-d) + "d overdue";
    if (d === 0) return "due today";
    return "due in " + d + "d";
  }
  function ivlText(days) { return days == null ? "" : days <= 0 ? "<1m" : days < 30 ? days + "d" : days < 365 ? Math.round(days / 30) + "mo" : (days / 365).toFixed(1) + "y"; }
  function kbd(t) { return el("kbd", { class: "k-kbd", text: t }); }

  /* FR-1.5 — the per-card history panel */
  /* stability: the days until recall falls to 90% (FSRS, core/fsrs.js) */
  function stabText(s) { return s < 1 ? "under a day" : s < 30 ? Math.round(s) + (Math.round(s) === 1 ? " day" : " days") : ivlText(Math.round(s)); }
  function metricsPanel(card, srs) {
    srs = srs || KOS.srs;
    var m = srs.peek(card.key);
    var mem = srs.memory(card.key);
    var rows = m ? [
      ["Reviews", String(m.views)],
      ["Current rating", m.lastRating === null ? "—" : RATE_META[m.lastRating].label],
      ["Last reviewed", fmtDate(m.last)],
      ["Next review", fmtDate(m.due) + " (" + dueLabel(m) + ")"],
      ["Interval", m.ivl + (m.ivl === 1 ? " day" : " days")],
      mem ? ["Recall today", "≈ " + Math.round(mem.now * 100) + "%"] : null,
      mem ? ["Stability", stabText(mem.s)] : null,
      mem ? ["Difficulty", (Math.round(mem.d * 10) / 10) + " / 10"] : null,
      ["Lapses", String(m.lapses)],
      m.leech ? ["Rework", "set aside " + fmtDate(m.leech) + " — out of the due queue"] : null,
      m.cap && m.due && m.due < m.cap ? ["Exam", "brought forward before the exam on " + fmtDate(m.cap)] : null
    ].filter(Boolean) : [["Reviews", "0"], ["Status", "new — enters the schedule on its first rating"]];
    var dl = el("dl", { class: "k-fc-metrics", "data-ui": "fc.metrics" });
    rows.forEach(function (r) {
      dl.appendChild(el("dt", { text: r[0] }));
      dl.appendChild(el("dd", { text: r[1] }));
    });
    return dl;
  }
  /* the card's history as one line: "seen 4× · last Tue 22 Sep · 1 lapse · recall ≈ 87%" */
  function historyLine(card, srs) {
    srs = srs || KOS.srs;
    var m = srs.peek(card.key);
    if (!m || !m.views) return m && m.due ? "New — " + (dueLabel(m) === "due in 1d" ? "due tomorrow" : dueLabel(m)) : "";
    var mem = srs.memory(card.key);
    return ["seen " + m.views + "×", m.last ? "last " + dayName(m.last) : null,
      m.lapses ? m.lapses + (m.lapses === 1 ? " lapse" : " lapses") : null,
      mem ? "recall ≈ " + Math.round(mem.now * 100) + "%" : null,
      m.leech ? "in Rework" : null].filter(Boolean).join(" · ");
  }

  /* ---------------- the session engine ---------------- */
  function session(holder, cards, opts) {
    opts = opts || {};
    holder.innerHTML = "";
    if (!cards || !cards.length) {
      var empty = KOS.ui.emptyState({
        compact: true, mark: "札",
        title: opts.emptyTitle === undefined ? "No cards here yet" : opts.emptyTitle,
        body: opts.emptyText === undefined ? "Add a custom card to begin this deck." : opts.emptyText,
        action: opts.emptyAction || null
      });
      empty.setAttribute("data-ui", (empty.getAttribute("data-ui") || "") + " fc.empty");
      holder.appendChild(empty);
      return;
    }

    var queue = cards.map(function (_, i) { return i; });
    if (opts.shuffle) shuffleArr(queue);
    var total = cards.length;
    var graduated = 0;                       // cards that left the session
    var counts = { again: 0, hard: 0, good: 0, easy: 0 };
    var flipped = false, finished = false;
    /* W2 (§A6; ST-04, SY-03): the session is ONE ledger entry from its
       first rating (KOS.sessions.upsert, paid by difference), and where it
       stands is kept per device under opts.runKey — so leaving the page, a
       redraw or a reload loses nothing and coming back picks it up.
         gradN   flashcards (not redo items) that left the session
         ratedN  ratings given to flashcards (a redo item pays nothing and
                 alone makes no session, invariant 129)
         secs    time spent rating, gaps over two minutes not counted
         bySid   opts.split (a mixed Due today run): {sid: {cards, again}} for
                 each card's own subject, so a subject's goals count it */
    var RUN = opts.runKey || null, R = KOS.sessions.run;
    var runSid = null, gradN = 0, redoG = 0, ratedN = 0, reviews = 0, secs = 0, lastAt = Date.now(), resumed = false;
    var bySid = {};
    function sidTally(c) { return c && c.sid ? (bySid[c.sid] = bySid[c.sid] || { cards: 0, again: 0 }) : null; }
    (function restore() {
      var rec = RUN ? R.get(RUN) : null;
      if (!rec || rec.kind !== "fc" || !Array.isArray(rec.queue)) return;
      var at = {};
      cards.forEach(function (c, i) { at[c.key] = i; });
      var q = rec.queue.map(function (k) { return at[k]; }).filter(function (i, n, a) { return i != null && a.indexOf(i) === n; });
      if (!q.length) return;                 /* nothing of it is left to ask: a new session */
      queue = q;
      graduated = rec.graduated || 0; gradN = rec.gradN || 0; redoG = rec.redoG || 0;
      ratedN = rec.rated || 0; reviews = rec.reviews || 0; secs = rec.secs || 0;
      ["again", "hard", "good", "easy"].forEach(function (k) { counts[k] = (rec.counts && rec.counts[k]) || 0; });
      if (rec.bySid && typeof rec.bySid === "object") bySid = JSON.parse(JSON.stringify(rec.bySid));
      runSid = rec.sid || null;
      total = graduated + queue.length;
      resumed = reviews > 0;
    })();
    var srs = opts.srs || KOS.srs;
    var missed = {};        /* the cards rated Again in this run (213) */
    if (RUN && resumed) (R.get(RUN).missed || []).forEach(function (k) { missed[k] = true; });
    function sync(done) {
      if (ratedN && !opts.noSessionLog) {
        if (!runSid) runSid = R.newId();
        var graded = counts.again + counts.hard + counts.good + counts.easy;
        KOS.sessions.upsert(runSid, {
          type: opts.type || "flashcards",
          subject: opts.sid || null, ref: opts.ref || null, refs: opts.refs && opts.refs.length ? opts.refs.slice(0, 40) : undefined,
          metrics: { cards: gradN, again: counts.again, hard: counts.hard, good: counts.good, easy: counts.easy,
            pct: graded ? Math.round(100 * (counts.good + counts.easy) / graded) : 0,
            redo: redoG || undefined, reviews: reviews, secs: secs, done: !!done,
            bySubject: opts.split && Object.keys(bySid).length ? JSON.parse(JSON.stringify(bySid)) : undefined }
        }, !!done && !!opts.saysPay && !!KOS.ui.finished);
      }
      if (!RUN) return;
      if (done) R.drop(RUN);
      else R.put(RUN, { kind: "fc", sid: runSid, queue: queue.map(function (i) { return cards[i].key; }), graduated: graduated,
        gradN: gradN, redoG: redoG, rated: ratedN, reviews: reviews, secs: secs, counts: Object.assign({}, counts),
        missed: Object.keys(missed).length ? Object.keys(missed) : undefined, bySid: opts.split ? JSON.parse(JSON.stringify(bySid)) : undefined });
    }
    function startFresh() {
      if (RUN) R.drop(RUN);
      runSid = null; gradN = 0; redoG = 0; ratedN = 0; reviews = 0; secs = 0; lastAt = Date.now(); resumed = false; bySid = {};
      total = cards.length;
      resumedLine.hidden = true;
      restart();
    }
    var resumedLine = el("p", { class: "k-fc-resumed", "data-ui": "fc.resumed", hidden: "" }, [
      el("span", { "data-ui": "fc.resumed-text" }),
      el("button", { type: "button", class: "k-link", "data-ui": "fc.start-fresh", text: "Start fresh", onclick: startFresh })
    ]);
    /* opts.noTally: a run that names its subject for the ledger only (Due today, ST-30) keeps
       the per-topic tallies as they were — a Due review never moved them */
    var legacy = opts.sid && opts.ref && !opts.noTally ? stats(opts.sid, opts.ref) : null;

    var PIP_MAX = 30;
    var meter = el("div", { class: "k-fc-pips", "data-ui": "fc.meter", "aria-hidden": "true" });
    /* design turn 36: a change held back from the page is said here, under
       the progress, while the run lasts — nothing applies mid-run */
    var heldLine = el("p", { class: "k-held-line", "data-ui": "fc.held", "data-run-line": "", role: "status", hidden: "" });
    /* what each card's record said when the run began: a card rated on
       another device since (a pull landed mid-run) is not asked again */
    var seen0 = {}, mine = {}, skipping = false;
    cards.forEach(function (c) { seen0[c.key] = (srs.peek(c.key) || {}).last || null; });
    var front = el("div", { class: "k-fc-face", "data-ui": "fc.front" });
    var back = el("div", { class: "k-fc-face", "data-ui": "fc.back", "data-side": "back", "aria-hidden": "true" });
    /* review B: the card turns over (a real flip, not a swap), inside its
       own border, with 札 in the corner */
    var touch = !!(typeof window !== "undefined" && window.matchMedia && window.matchMedia("(hover: none) and (pointer: coarse)").matches);
    var flipHint = touch ? "tap to flip" : "press to flip";
    var stage = el("button", { type: "button", class: "k-fc-card", "data-ui": "fc.card", "aria-label": "Flashcard — " + flipHint, onclick: flip }, [
      el("span", { class: "k-fc-inner" }, [front, back])
    ]);
    var deckEdge = el("div", { class: "k-fc-stack" }, [el("span", { class: "k-fc-under", "aria-hidden": "true" }), stage]);

    var rateRow = el("div", { class: "k-fc-rate", "data-ui": "fc.rate", role: "group", "aria-label": "Rate your recall" },
      RATE_META.map(function (r, i) {
        return el("button", { type: "button", class: "k-fc-r", "data-ui": "fc.r", "data-rate": i, "data-kind": r.cls,
          "aria-keyshortcuts": r.key, "aria-label": r.label + " — " + KOS.srs.RATINGS[i].hint, title: KOS.srs.RATINGS[i].hint,
          onclick: function (e) { e.stopPropagation(); rate(i); } }, [
          el("span", { class: "k-fc-r-top" }, [el("b", { text: r.label })]),
          el("span", { class: "k-fc-r-ivl", "data-ui": "fc.r-hint" })
        ]);
      }));
    var history = el("p", { class: "k-fc-history", "data-ui": "fc.history" });
    var badges = el("div", { class: "k-fc-badges", "data-ui": "fc.badges" });
    var infoWrap = el("div", { class: "k-fc-info", "data-ui": "fc.info", hidden: "" });

    var keyHint = el("p", { class: "k-fc-keys", "data-ui": "fc.keys" }, [
      el("span", {}, [kbd("Space"), " flip"]), el("span", {}, [kbd("1"), "–", kbd("4"), " Again → Easy"]), el("span", {}, [kbd("→"), " reveal, then Good"])
    ]);
    var deckLine = el("span", { class: "k-fc-deck" });
    var lifeStats = el("p", { class: "k-fc-life", "data-ui": "fc.life" });
    function group(title, kids) {
      return el("section", { class: "k-fc-pgroup" }, [el("h3", { class: "k-kicker", text: title })].concat(kids));
    }
    var shuffleBtn = el("button", { type: "button", class: "k-fc-foot-btn", "data-ui": "fc.shuffle", text: "⇄ Shuffle", onclick: function () {
      if (finished) return;
      shuffleArr(queue); flipped = false; if (reviews) sync(false); show();
    } });
    var undoBtn = el("button", { type: "button", class: "k-btn k-btn--sm k-fc-undo", "data-ui": "fc.undo", "aria-keyshortcuts": "Z", title: "Undo the last rating (Z)", hidden: "", onclick: undo });
    var missBtn = el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "fc.practise-missed", hidden: "", onclick: practise });
    var after = el("div", { class: "k-fc-after", "data-ui": "fc.after" }, [undoBtn, missBtn]);
    var foot = el("div", { class: "k-fc-foot", "data-ui": "lab.controls fc.foot" }, [
      shuffleBtn,
      opts.noRestart ? null : el("button", { type: "button", class: "k-fc-foot-btn", text: "↺ Restart", onclick: restart }),
      el("button", { type: "button", class: "k-fc-foot-btn", "aria-expanded": "false", text: "ⓘ Card stats", onclick: function (e) {
        e.stopPropagation();
        infoWrap.hidden = !infoWrap.hidden;
        e.currentTarget.setAttribute("aria-expanded", String(!infoWrap.hidden));
        renderInfo();
      } })
    ]);
    /* everything about the card that is not the card, in one container */
    var panel = el("div", { class: "k-fc-panel", "data-ui": "fc.panel" }, [
      el("div", { class: "k-fc-pgrid" }, [
        group("This card", [badges, history]),
        group("This deck", [deckLine, lifeStats]),
        group("Keys", [keyHint])
      ]),
      foot, infoWrap
    ]);

    /* 30o: answer the back before you see it — Type, Write (a strip under
       the card) or Think (the flip as it always was). Per device. The
       writing is kept with the review (an ink doc "review:…" whose item is
       the card), never with the card, and never changes its text. */
    var FC_MODES = [["type", "Type"], ["write", "Write"], ["think", "Think"]];
    var ui = KOS.store.state.ui;
    var mode = FC_MODES.some(function (m) { return m[0] === ui.fcMode; }) ? ui.fcMode : "think";
    /* CARBON-SWEEP2-5: Write is the answer pad (ink-ui); a page that drew
       before it loaded falls back to Think instead of failing on mount */
    if (mode === "write" && !KOS.inkPad) mode = "think";
    var modeRow = el("div", { class: "k-fc-modes", "data-ui": "fc.modes" });
    var answerBox = el("div", { class: "k-fc-answer", "data-ui": "fc.answer" });
    var pad = null, typed = null, showBtn = null;
    function paintModes() {
      modeRow.innerHTML = "";
      if (!KOS.inkPad) return;
      modeRow.appendChild(KOS.ui.tabs(FC_MODES.map(function (m) {
        return { label: m[1], active: mode === m[0], hook: "fc.mode-" + m[0], onSelect: function () { mode = m[0]; ui.fcMode = mode; KOS.store.save(); paintModes(); if (!finished && !flipped) answerFor(cur()); } };
      }), { variant: "workspace", label: "Answer mode", className: "k-fc-modeseg" }));
    }
    function answerFor(c) {
      if (pad) { pad.destroy(); pad = null; }
      answerBox.innerHTML = "";
      typed = null; showBtn = null;
      if (mode === "think" || finished || !c) { answerBox.hidden = true; return; }
      answerBox.hidden = false;
      showBtn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-ui": "fc.show", text: "Show answer", disabled: "", onclick: function () { if (!flipped) flip(); } });
      if (mode === "write") {
        pad = KOS.inkPad.mount(answerBox, { kind: "strip", prefix: "review", item: "card:" + c.key, title: "Card", q: c.key });
        pad.onInk(function () { if (showBtn) showBtn.disabled = false; });
      } else {
        typed = el("textarea", { class: "k-input k-fc-typed", "data-ui": "fc.typed", rows: "2", "aria-label": "Your answer", placeholder: "Your answer, before you look…" });
        typed.addEventListener("input", function () { if (showBtn) showBtn.disabled = !typed.value.trim(); });
        answerBox.appendChild(typed);
      }
      answerBox.appendChild(el("div", { class: "k-fc-answer-foot" }, [showBtn]));
    }
    function answered() { return mode === "think" || (mode === "write" ? !!(pad && pad.hasInk()) : !!(typed && typed.value.trim())); }

    [resumedLine, meter, heldLine, modeRow, deckEdge, answerBox, rateRow, after, panel].forEach(function (n) { holder.appendChild(n); });
    /* a redraw of the page says nothing: only coming back to it does */
    if (resumed && !(KOS.ui && KOS.ui.redrawing)) {
      resumedLine.firstChild.textContent = "Picked up where you left off · " + graduated + " of " + total + " done · ";
      resumedLine.hidden = false;
    }
    paintModes();
    bindKeys();

    function cur() { return cards[queue[0]]; }

    function renderInfo() {
      infoWrap.innerHTML = "";
      if (finished || infoWrap.hidden) return;
      infoWrap.appendChild(el("h3", { class: "k-kicker", text: "Tracking history — this card" }));
      infoWrap.appendChild(metricsPanel(cur(), srs));
    }
    function paintDeck() {
      var today = KOS.srs.todayISO(), due = 0, fresh = 0, learnt = 0;
      cards.forEach(function (c) {
        var m = srs.peek(c.key);
        if (!m || !m.due) fresh++;
        else { learnt++; if (m.due <= today) due++; }
      });
      deckLine.textContent = [due ? due + " due" : null, fresh ? fresh + " new" : null, learnt ? learnt + " learnt" : null]
        .filter(Boolean).join(" · ");
    }

    function badgeHtml(c) {
      var b = "";
      if (opts.showTopic) {
        var lf = KOS.hub && KOS.hub.BYREF && KOS.hub.BYREF[c.sid] && KOS.hub.BYREF[c.sid][c.ref];
        b += '<span class="k-chip" data-ui="fc.topic">' + KOS.hub.esc(c.sid === KOS.srs.PERSONAL_SID ? "Personal deck" : ((KOS.subjects.meta(c.sid) || {}).short || c.sid) + " · " + (lf && lf.title || c.ref)) + "</span>";
      }
      if (c.tag) b += '<span class="k-chip" data-ui="fc.tag">' + KOS.hub.esc(c.tag) + "</span>";
      if (c.concept) b += '<span class="k-chip" data-ui="fc.concept">' + KOS.hub.esc(c.concept) + "</span>";
      if (c.custom) b += '<span class="k-chip" data-ui="fc.custom" data-tone="bloom">' + (c.ai ? "AI · Custom" : "Custom") + "</span>";
      if (c.redo) b += '<span class="k-chip" data-ui="fc.redo">Redo · self-marked</span>';
      b += '<span class="k-chip" data-tone="muted" data-ui="fc.due">' + KOS.hub.esc(dueLabel(srs.peek(c.key))) + "</span>";
      return b;
    }
    var MARK = '<span class="k-fc-mark" aria-hidden="true">札</span>';

    function show() {
      var c = cur();
      if (!c) return;
      shuffleBtn.disabled = queue.length < 2;
      var rec = srs.peek(c.key);
      if (!mine[c.key] && rec && rec.last && rec.last === KOS.srs.todayISO() && rec.last !== seen0[c.key]) { skipElsewhere(c); return; }
      flipped = false;
      KOS.ui.state(stage, "flipped", false);
      faces();
      var richQ = KOS.content.isBlockText && KOS.content.isBlockText(c.q);
      front.innerHTML = MARK + '<span class="k-fc-kind k-fc-count" data-ui="fc.count">Question · ' + queue.length + " left of " + total + "</span>" +
        (richQ ? '<div class="k-fc-text k-prose">' : '<div class="k-fc-text">') + KOS.content.rich(c.q) + "</div>" +
        '<span class="k-fc-hint">' + (redoStep(c) ? (touch ? "tap to open the question" : "press to open the question") : flipHint) + "</span>";
      paintBack(c, true);
      badges.innerHTML = badgeHtml(c);
      /* a redo item clipped from a paper carries its picture (files plan
         R4), kept in ink under "redo:<attempt>:<question>" */
      if (c.redo && KOS.ink && KOS.ink.doc && KOS.ink.doc("redo:" + c.key.slice(2))) {
        KOS.ink.listPages("redo:" + c.key.slice(2), function (err, pages) {
          var pic = null;
          (pages || []).forEach(function (pg) { (pg.items || []).forEach(function (it) { if (!pic && it.k === "img" && it.src) pic = it.src; }); });
          if (pic && cur() === c) front.insertBefore(el("img", { class: "k-fc-pic", "data-ui": "fc.redo-pic", src: pic, alt: "The question, clipped from the paper" }), front.querySelector(".k-fc-hint"));
        });
      }
      KOS.content.typeset(stage);
      KOS.ui.state(rateRow, "concealed", true);
      RATE_META.forEach(function (r, i) {
        rateRow.children[i].querySelector("[data-ui~='fc.r-hint']").textContent = ivlText(srs.preview(c.key, i));
      });
      meter.innerHTML = "";
      KOS.ui.state(meter, "bar", total > PIP_MAX);
      if (total > PIP_MAX) {
        var barPct = total ? Math.round(100 * graduated / total) : 0;
        meter.appendChild(el("span", { class: "k-bar k-fc-bar", "data-ui": "fc.bar", style: "--p: " + barPct + "%" }, [el("i")]));
        meter.appendChild(el("span", { class: "k-fc-bar-n k-mono", "data-ui": "fc.bar-n", text: graduated + " of " + total }));
      } else {
        for (var i = 0; i < total; i++) {
          meter.appendChild(el("span", { "data-ui": "fc.pip", "data-state": i < graduated ? "done" : i === graduated ? "cur" : null }));
        }
      }
      history.textContent = historyLine(c, srs);
      lifeStats.textContent = counts.again + counts.hard + counts.good + counts.easy
        ? "This session: " + counts.again + " again · " + counts.hard + " hard · " + counts.good + " good · " + counts.easy + " easy" : "";
      paintDeck();
      renderInfo();
      answerFor(redoStep(c) ? null : c);
    }
    /* 208: a redo item is a question, not a card with two sides. It is
       answered and marked in its own step (KOS.examRedo), which sets its
       return itself; the run only counts it done. Later puts it at the back. */
    var redoing = false;
    function redoStep(c) { return !!(c && c.redo && !opts.srs && KOS.lazy); }
    function openRedo(c) {
      if (redoing) return;
      redoing = true;
      KOS.lazy.need("exams-pages").then(function () {
        if (finished || cur() !== c || !holder.isConnected) { redoing = false; return; }
        KOS.examRedo.open([c], function (marked) {
          redoing = false;
          if (finished || cur() !== c) return;
          queue.shift();
          if (marked) {
            mine[c.key] = true; dropUndo();
            graduated++; redoG++; reviews++;
            var now = Date.now();
            secs += Math.max(0, Math.min(120, Math.round((now - lastAt) / 1000)));
            lastAt = now;
            if (opts.onRate) opts.onRate(c, null, srs.peek(c.key));
          } else queue.push(cards.indexOf(c));
          if (queue.length) { sync(false); show(); } else finish();
        });
      }, function () { redoing = false; KOS.ui.toast("That did not load. Check your connection, then try again.", true); });
    }
    /* rated on another device during this run: shown for a beat, then
       skipped — it leaves the run without a rating here, so it is never
       counted twice */
    function skipElsewhere(c) {
      skipping = true;
      flipped = false;
      KOS.ui.state(stage, "flipped", false);
      faces();
      KOS.ui.state(rateRow, "concealed", true);
      answerFor(null);
      var skipRich = KOS.content.isBlockText && KOS.content.isBlockText(c.q);
      front.innerHTML = MARK + '<span class="k-chip" data-tone="teal" data-ui="fc.elsewhere">Already reviewed on another device</span>' +
        (skipRich ? '<div class="k-fc-text k-prose">' : '<div class="k-fc-text">') + KOS.content.rich(c.q) + "</div>";
      if (KOS.a11y) KOS.a11y.announce("Already reviewed on another device. Skipped.");
      setTimeout(function () {
        skipping = false;
        if (finished || cur() !== c) return;
        queue.shift();
        total = Math.max(graduated + queue.length, 0);
        if (queue.length) { sync(false); show(); } else finish();
      }, 1000);
    }
    function paintBack(c, noTypeset) {
      var rQ = KOS.content.isBlockText && KOS.content.isBlockText(c.q), rA = KOS.content.isBlockText && KOS.content.isBlockText(c.a);
      var qL = rQ ? String(c.q || "").split(/\n+/)[0].replace(/```.*$/, "").trim() || "Question" : c.q;
      var yt = flipped && mode === "type" && typed ? typed.value.trim() : "";
      back.innerHTML = MARK + '<span class="k-fc-kind k-fc-count">Answer</span>' + (yt
        ? '<div class="k-fc-text k-prose k-el-notes" data-ui="fc.compare"><section class="k-el-note" data-ui="fc.yours" aria-label="Your answer"><span class="k-el-notek">Yours</span><p class="k-el-notet">' + KOS.hub.esc(yt).replace(/\n/g, "<br>") + '</p></section><section class="k-el-note k-el-note--rule" data-ui="fc.expected" aria-label="Answer"><span class="k-el-notek">Answer</span>' + (rA ? '<div class="k-el-notet k-prose">' : '<div class="k-el-notet">') + KOS.content.rich(c.a) + "</div></section></div>"
        : (rA ? '<div class="k-fc-text k-prose">' : '<div class="k-fc-text">') + KOS.content.rich(c.a) + "</div>") +
        '<span class="k-fc-q">Q · ' + KOS.content.inline(qL) + "</span>";
      if (!noTypeset) KOS.content.typeset(back);
    }
    function flip() {
      if (finished || skipping) return;
      if (redoStep(cur())) { openRedo(cur()); return; }
      if (!flipped && !answered()) {
        KOS.ui.toast(mode === "write" ? "Write your answer first, or switch to Think." : "Type your answer first, or switch to Think.");
        return;
      }
      flipped = !flipped;
      if (mode === "type" && typed) {
        paintBack(cur());
        answerBox.hidden = flipped;
      }
      KOS.ui.state(stage, "flipped", flipped);
      faces();
      KOS.ui.state(rateRow, "concealed", !flipped);
    }
    /* the turned-away face is out of the reading order */
    function faces() {
      front.setAttribute("aria-hidden", String(flipped));
      back.setAttribute("aria-hidden", String(!flipped));
    }
    function rate(r) {
      if (!flipped || finished || skipping) return;
      var c = cur(), before = null;
      if (!opts.srs && c.key.indexOf("creatives:") !== 0) before = {
        c: c, mine: mine[c.key], queue: queue.slice(), graduated: graduated, gradN: gradN, redoG: redoG, ratedN: ratedN, reviews: reviews, secs: secs,
        lastAt: lastAt, counts: Object.assign({}, counts), bySid: JSON.parse(JSON.stringify(bySid)), missed: Object.assign({}, missed),
        runSid: runSid, legacy: legacy ? Object.assign({}, legacy) : null, name: RATE_META[r].label
      };
      mine[c.key] = true;
      if (r === 0) missed[c.key] = true;
      /* long-term schedule updates on EVERY rating — the FSRS opinion.
         The in-session requeue below is a separate mechanism. */
      var wasLeech = !!(srs.peek(c.key) || {}).leech;
      var rated = before ? KOS.srs.holding(function () { return srs.rate(c.key, r); }, dropUndo) : srs.rate(c.key, r);
      last = before; paintUndo();
      if (pad) pad.logged({ grade: r, card: c.key });
      if (rated && rated.leech && !wasLeech) {
        /* phase 2: lapsed too often to keep drilling — it finishes this
           session, then waits in Rework with its topic's notes */
        KOS.ui.toast("This card has lapsed " + rated.lapses + " times — it moves to Rework after this session.");
      }
      if (opts.onRate) opts.onRate(c, r, rated);
      counts[RATE_META[r].cls]++;
      var tal = opts.split && !c.redo ? sidTally(c) : null;
      if (tal && r === 0) tal.again++;
      if (legacy) { legacy.seen++; r === 0 ? legacy.wrong++ : legacy.right++; }
      reviews++;
      if (!c.redo) ratedN++;
      var now = Date.now();
      secs += Math.max(0, Math.min(120, Math.round((now - lastAt) / 1000)));
      lastAt = now;
      var idx = queue.shift();
      if (r === 0 && opts.requeueAgain !== false) {
        /* fix it NOW: back into the current session queue, a few cards on
           (or at the end of a short queue) so it resurfaces quickly */
        var at = Math.min(queue.length, 3);
        queue.splice(at, 0, idx);
      } else {
        graduated++;
        if (c.redo) redoG++; else { gradN++; if (tal) tal.cards++; }
      }
      store.save();
      if (queue.length) { sync(false); show(); }
      else finish();
    }
    /* 182: the last rating, taken back until the next card is rated. The
       card's record and its log row go back through KOS.srs.undoRate; the
       run's own figures from `before`; and the ledger entry is upserted
       with the earlier figures. What it paid stays its receipt, so rating
       the card again pays nothing twice (invariant 167). A run whose only
       rating is undone reviewed nothing: its entry is reversed by one
       correction (invariant 1) and the next rating begins a new one. */
    var last = null;
    function paintUndo() {
      undoBtn.hidden = !last;
      if (last) undoBtn.textContent = "Undo " + last.name;
    }
    function dropUndo() { last = null; paintUndo(); if (finished && opts.onUndoGone) opts.onUndoGone(); }
    function undo() {
      var b = last;
      if (!b) return;
      var pressed = document.activeElement === undoBtn;      /* it hides: the keyboard goes back to the card */
      last = null; paintUndo();
      if (pressed) stage.focus({ preventScroll: true });
      if (!KOS.srs.undoRate(b.c.key)) { KOS.ui.toast("That rating has changed since, so it stays.", true); return; }
      var sidNow = runSid;
      queue = b.queue; graduated = b.graduated; gradN = b.gradN; redoG = b.redoG; ratedN = b.ratedN; reviews = b.reviews; secs = b.secs;
      lastAt = Date.now(); counts = b.counts; bySid = b.bySid; missed = b.missed;
      if (b.mine) mine[b.c.key] = true; else delete mine[b.c.key];
      if (legacy && b.legacy) Object.assign(legacy, b.legacy);
      total = Math.max(total, graduated + queue.length);
      if (finished) {
        finished = false; heldLine.setAttribute("data-run-line", "");
        if (KOS.changes && KOS.changes.place) KOS.changes.place();      /* the run goes on: a held change is its line again */
        missBtn.hidden = true;
        var fin = sidNow && KOS.sessions.bySid(sidNow);
        if (fin && fin.metrics) delete fin.metrics.cleared;      /* the queue is not clear any more */
      }
      if (!ratedN && sidNow && !opts.noSessionLog) {
        var e = KOS.sessions.upsert(sidNow, { metrics: { cards: 0, again: 0, hard: 0, good: 0, easy: 0, pct: 0, redo: redoG || undefined, reviews: 0, secs: 0, done: false, bySubject: undefined } });
        KOS.sessions.undo(e.id, "Card rating", e.ts);
        runSid = null;
      }
      store.save();
      sync(false);
      if (RUN && !reviews) R.drop(RUN);
      show();
      /* the answer was already seen: straight back to the four ratings */
      answerFor(null);
      flipped = true; KOS.ui.state(stage, "flipped", true); faces();
      KOS.ui.state(rateRow, "concealed", false);
      if (KOS.a11y) KOS.a11y.announce(b.name + " undone. Rate the card again.");
      if (opts.onUndo) opts.onUndo(b.c);
      if (KOS.refreshHUD) KOS.refreshHUD();
    }
    /* 213: a finished due run offers the misses again as practice: the
       same cards, no schedule, no log row and no pay */
    function practise() {
      var again = cards.filter(function (c) { return missed[c.key]; });
      KOS.srs.settle();
      if (!again.length) return;
      /* a holder of its own: this session's keys go with the old one */
      var fresh = holder.cloneNode(false);
      holder.replaceWith(fresh);
      session(fresh, again, { showTopic: opts.showTopic, noSessionLog: true, noTally: true, noRestart: true, requeueAgain: true,
        doneHint: "practice only — no dates moved",
        srs: { peek: KOS.srs.peek, memory: KOS.srs.memory, preview: function () { return null; }, rate: function () { return null; } } });
      var first = fresh.querySelector("[data-ui~='fc.card']");
      if (first) first.focus();
    }
    function finish() {
      finished = true;
      shuffleBtn.disabled = true;
      var nMiss = opts.practiseMissed ? Object.keys(missed).length : 0;
      missBtn.hidden = !nMiss;
      missBtn.textContent = nMiss === 1 ? "Practise the one I missed" : "Practise the " + nMiss + " I missed";
      answerFor(null);
      KOS.ui.state(stage, "flipped", false);
      KOS.ui.state(rateRow, "concealed", true);
      infoWrap.hidden = true;
      var pct = total ? Math.round(100 * (counts.good + counts.easy) / (counts.good + counts.easy + counts.hard + counts.again)) : 0;
      flipped = false;
      faces();
      badges.innerHTML = "";
      front.innerHTML = MARK + '<span class="k-fc-kind k-fc-count">Session complete</span>' +
        '<div class="k-fc-text">' + total + " reviewed" +
        (counts.again === 0 ? " — clean sweep ★" : " · " + counts.again + " needed a retest") + "</div>" +
        '<span class="k-fc-hint">' + (opts.doneHint || "every card is rescheduled — check Due Today tomorrow") + '</span>';
      KOS.content.typeset(stage);
      history.textContent = "";
      if (total > PIP_MAX) {
        var bar = meter.querySelector("[data-ui~='fc.bar']");
        var barN = meter.querySelector("[data-ui~='fc.bar-n']");
        if (bar) bar.style.setProperty("--p", "100%");
        if (barN) barN.textContent = total + " of " + total;
      } else {
        meter.querySelectorAll("[data-ui~='fc.pip']").forEach(function (p) { KOS.ui.state(p, "cur", false); KOS.ui.state(p, "done", true); });
      }
      lifeStats.textContent = "This session: " + counts.again + " again · " + counts.hard + " hard · " + counts.good + " good · " + counts.easy + " easy";
      paintDeck();
      /* FR-3.2 — one session log entry per review batch: the entry its
         ratings have been keeping up to date, now finished (the flat part
         of its pay comes here). A redo item (a missed exam question,
         roadmap 5.8) is self-marked and pays nothing (invariant 129): it
         is not counted, and a batch of redo items alone logs no session. */
      sync(true);
      resumedLine.hidden = true;
      /* the run as it ended, for a caller with its own ending (49b): the engine
         opens nothing. hold() keeps a held change waiting until what it
         returns is called, when that ending closes */
      var held = false;
      if (opts.onFinish) opts.onFinish({
        entry: runSid ? KOS.sessions.bySid(runSid) : null, cards: gradN, redos: redoG, reviews: reviews, secs: secs,
        missed: cards.filter(function (c) { return missed[c.key]; }), card: stage,
        undo: last ? { label: "Undo " + last.name, run: undo } : null, practise: practise,
        hold: function () { held = true; return release; }
      });
      if (!held) release();
    }
    /* the run ended: a held change is offered by the page's chip again */
    function release() {
      if (!finished) return;
      heldLine.removeAttribute("data-run-line"); heldLine.hidden = true;
      if (KOS.changes && KOS.changes.place) KOS.changes.place();
    }
    /* ↺ Restart and Start fresh begin a NEW session (its own ledger entry);
       the one left behind stays as it was logged */
    function restart() {
      if (opts.onRestart && opts.onRestart() === true) return;
      if (RUN) R.drop(RUN);
      heldLine.setAttribute("data-run-line", "");
      KOS.srs.settle(); missed = {};
      seen0 = {}; mine = {};
      cards.forEach(function (c) { seen0[c.key] = (srs.peek(c.key) || {}).last || null; });
      runSid = null; gradN = 0; redoG = 0; ratedN = 0; reviews = 0; secs = 0; lastAt = Date.now();
      total = cards.length;
      queue = cards.map(function (_, i) { return i; });
      graduated = 0; finished = false; flipped = false;
      counts = { again: 0, hard: 0, good: 0, easy: 0 };
      show();
    }
    function shuffleArr(a) {
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = a[i]; a[i] = a[j]; a[j] = t;
      }
    }

    /* on `document`, so keys work without hunting for focus; it goes with
       the holder (KOS.view.listen, CARBON-SWEEP2-3) */
    function bindKeys() {
      if (typeof document === "undefined" || !document.addEventListener) return;
      KOS.view.listen(holder, document, "keydown", onKey);
    }
    function onKey(e) {
      if (!holder.ownerDocument || !holder.ownerDocument.contains(holder)) {
        document.removeEventListener("keydown", onKey);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey || KOS.ui.topDialog()) return;
      /* never steal a key from someone writing a custom card, a note or a
         self-mark — the manage panel lives in this same holder */
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ""))) return;
      var k = e.key;
      if ((k === "z" || k === "Z") && last) { e.preventDefault(); undo(); return; }
      if (finished) return;
      if (k === " " || k === "Spacebar" || k === "Enter") { e.preventDefault(); flip(); return; }
      if (k === "ArrowLeft") { if (flipped) { e.preventDefault(); flip(); } return; }
      if (k === "ArrowRight") { e.preventDefault(); flipped ? rate(2) : flip(); return; }
      if (k >= "1" && k <= "4") {
        if (!flipped) return;              /* grading a face-down card is a misclick, not an intent */
        e.preventDefault();
        rate(Number(k) - 1);
      }
    }
    if (KOS.view && KOS.view.onDispose) KOS.view.onDispose(KOS.srs.settle);
    show();
  }

  /* ---------------- custom-card form ----------------
     Used only where the study editor is not available (the Personal Deck,
     which has no topic page): a topic's own deck edits through the editor. */
  function cardForm(sid, ref, existing, onDone, opts) {
    opts = opts || {};
    var ds = null, nd = null, df = [];
    if (!existing && Array.isArray(opts.decks) && opts.decks.length) {
      var did = "fc-deck-" + Math.random().toString(36).slice(2, 6);
      ds = el("select", { class: "k-input", id: did, "data-ui": "fc.form-deck", "aria-label": "Deck" },
        opts.decks.map(function (d) { return el("option", { value: d.ref, text: d.label }); }).concat([el("option", { value: "__new__", text: "+ New deck…" })]));
      ds.value = opts.decks.some(function (d) { return d.ref === ref; }) ? ref : opts.decks[0].ref;
      nd = el("input", { type: "text", class: "k-input", "data-ui": "fc.form-deck-new", "aria-label": "New deck name", placeholder: "New deck name…", hidden: "" });
      ds.addEventListener("change", function () { nd.hidden = ds.value !== "__new__"; if (!nd.hidden) nd.focus(); });
      df.push(el("div", { class: "k-field" }, [el("label", { class: "k-field-label", for: did, text: "Deck" }), ds]), nd);
    }
    var q = el("textarea", { class: "k-input", "data-ui": "ui.note-area fc.form-q", rows: 2, "aria-label": "Question", placeholder: "Question — what future-you gets asked" });
    var a = el("textarea", { class: "k-input", "data-ui": "ui.note-area fc.form-a", rows: 2, "aria-label": "Answer", placeholder: "Answer — the wording that earns the mark" });
    if (existing) { q.value = existing.q; a.value = existing.a; }
    return el("div", { class: "k-card k-fc-form", "data-ui": "fc.form" }, [el("h3", { class: "k-card-title", text: existing ? "Edit card" : "New card" })].concat(df, [q, a,
      el("div", { class: "k-fc-form-actions", "data-ui": "lab.controls" }, [
        el("button", { type: "button", class: "k-btn", text: "Cancel", onclick: function () { onDone(null, false); } }),
        el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "fc.form-save", text: existing ? "Save changes" : "+ Add card", onclick: function () {
          var tr = ref;
          if (ds) {
            if (ds.value === "__new__") { tr = nd.value.trim().replace(/:/g, "-"); if (!tr) { KOS.ui.toast("Name the new deck first.", true); nd.focus(); return; } }
            else tr = ds.value;
          }
          if (!q.value.trim() || !a.value.trim()) { KOS.ui.toast("Both a question and an answer are needed.", true); return; }
          if (existing) KOS.srs.updateCustom(existing.id, q.value.trim(), a.value.trim());
          else KOS.srs.addCustom(sid, tr, q.value.trim(), a.value.trim());
          KOS.ui.toast(existing ? "Card updated." : "Card added — it joins this deck and the review schedule.");
          onDone(tr, true);
        } })
      ])
    ]));
  }

  /* 178: a card written in a small dialog, not the whole deck editor. The
     Error Log's "make a card" uses it too (206). o: {title, q, a, note, save,
     another, onSave(q, a, more)}; an empty question or answer never saves. */
  function cardDialog(o) {
    var form = {}, first;
    function field(k, label, ph) {
      var id = "fc-dlg-" + k;
      form[k] = el("textarea", { class: "k-input", id: id, "data-ui": "ui.note-area fc.dlg-" + k, rows: k === "q" ? "3" : "4", placeholder: ph });
      form[k].value = o[k] || "";
      return el("div", { class: "k-field" }, [el("label", { class: "k-field-label", for: id, text: label }), form[k]]);
    }
    var overlay = el("div", { class: "k-dialog-overlay" });
    var said = el("p", { class: "k-field-hint", "data-ui": "fc.dlg-note", role: "status", text: o.note || "" });
    function save(mode) {
      var q = form.q.value.trim(), a = form.a.value.trim();
      if (!q || !a) {
        said.textContent = q ? "Write the answer first. A card needs one to check against." : "Write the question first.";
        said.setAttribute("data-tone", "danger");
        (q ? form.a : form.q).focus();
        return;
      }
      var more = mode === "more";
      if (!more) overlay.remove();
      if (mode === "alt" && o.altSave && o.altSave.onSave) o.altSave.onSave(q, a);
      else o.onSave(q, a, more);
      if (!more) return;
      form.q.value = ""; form.a.value = "";
      said.removeAttribute("data-tone");
      said.textContent = "Saved. Write the next one.";
      form.q.focus();
    }
    overlay.appendChild(el("div", { class: "k-dialog k-fc-dlg", "data-ui": "ui.dialog fc.dlg" }, [
      el("div", { class: "k-dialog-head", "data-ui": "ui.dialog-head" }, [
        el("h2", { class: "k-dialog-title", "data-ui": "ui.dialog-title", text: o.title || "New card" }),
        el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", text: "✕", "aria-label": "Close", onclick: function () { overlay.remove(); } })
      ]),
      el("div", { class: "k-dialog-body k-fc-dlg-body" }, [field("q", "Question", "What you will be asked"), field("a", "Answer", "The wording that earns the mark"), said]),
      el("div", { class: "k-dialog-foot" }, [
        el("button", { type: "button", class: "k-btn", text: "Cancel", onclick: function () { overlay.remove(); } }),
        o.another ? el("button", { type: "button", class: "k-btn", "data-ui": "fc.dlg-another", text: "Save and add another", onclick: function () { save("more"); } }) : null,
        el("button", { type: "button", class: o.altSave ? "k-btn" : "k-btn k-btn--primary", "data-intent": o.altSave ? null : "primary", "data-ui": "fc.dlg-save", text: o.save || "Save", onclick: function () { save("save"); } }),
        o.altSave ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "fc.dlg-alt-save", text: o.altSave.label, onclick: function () { save("alt"); } }) : null
      ].filter(Boolean))
    ]));
    first = form.q.value && !form.a.value ? form.a : form.q;
    KOS.ui.openDialog(overlay, { label: o.title || "New card", initialFocus: first });
    return overlay;
  }

  /* ---------------- the deck browser ----------------
     Every card in the topic's deck, one row each, with its schedule history a
     tap away. On a topic page nothing is edited here: the study editor is
     the one place a card's wording changes, and "Edit deck" opens it. A
     deck with no topic page (the Personal Deck) keeps its own form. */
  function managePanel(holder, sid, ref, rerender, opts) {
    opts = opts || {};
    var srs = opts.srs || KOS.srs;
    var cards = typeof opts.cards === "function" ? opts.cards() : Array.isArray(opts.cards) ? opts.cards : KOS.srs.cardsFor(sid, ref);
    var forked = !opts.noCrud && KOS.edits && KOS.edits.has(sid, ref, "flashcards");
    var inlineCrud = !opts.noCrud && !(opts.onEdit || opts.editing);
    var wrap = el("div", { class: "k-fc-manage", "data-ui": "fc.manage" });
    var head = el("div", { class: "k-sectionhead" }, [
      el("h2", { text: cards.length + (cards.length === 1 ? " card" : " cards") + " in this deck" }),
      el("span", { class: "k-sectionhead-sub", "data-ui": "part.sub", text: opts.deckSub || (forked
        ? "Your edited version of the curriculum's deck."
        : "Curriculum cards and your own, with each card's review history.") })
    ]);
    var actions = el("span", { class: "k-sectionhead-actions" });
    head.appendChild(actions);
    if (!opts.noCrud && opts.onEdit && !opts.editing) actions.appendChild(el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "✎ Edit deck", onclick: opts.onEdit }));
    wrap.appendChild(head);
    var addHolder = el("div", {});
    if (inlineCrud) {
      var addBtn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "fc.new", text: "+ New card", onclick: function () {
        addHolder.innerHTML = "";
        addHolder.appendChild(cardForm(sid, ref, null, function (savedRef, saved) {
          if (saved && savedRef && opts.onDeckSaved) opts.onDeckSaved(savedRef);
          else rerender();
        }, { decks: opts.decks }));
        addBtn.hidden = true;
      } });
      actions.appendChild(addBtn);
      wrap.appendChild(addHolder);
    }
    if (!cards.length) {
      wrap.appendChild(KOS.ui.emptyState({ compact: true, mark: "札", title: "No cards yet",
        body: inlineCrud ? "" : opts.emptyText || "Edit the deck to write the first card." }));
      holder.appendChild(wrap);
      return;
    }
    var shippedByKey = null, sc = forked && window.KOS_CONTENT && window.KOS_CONTENT[sid + ":" + ref] && window.KOS_CONTENT[sid + ":" + ref].flashcards;
    if (Array.isArray(sc)) {
      shippedByKey = {};
      sc.forEach(function (p, i) { var o = p[2]; shippedByKey[o == null ? sid + ":" + ref + ":" + i : (typeof o === "string" && o.indexOf(":") >= 0 ? o : sid + ":" + ref + ":" + o)] = p; });
    }
    var list = el("ol", { class: "k-fc-list", "aria-label": "Cards in this deck" });
    cards.forEach(function (c, i) {
      var m = srs.peek(c.key);
      var detail = el("div", { class: "k-fc-row-detail", hidden: "" });
      var info = el("button", { type: "button", class: "k-fc-row-info", "aria-expanded": "false",
        "aria-label": "Review history for card " + (i + 1), title: "Review history",
        onclick: function () {
          var open = detail.hidden;
          detail.hidden = !open;
          info.setAttribute("aria-expanded", String(open));
          KOS.ui.state(info, "on", open);
        } }, [m && m.views ? m.views + " review" + (m.views === 1 ? "" : "s") : "new", el("span", { "aria-hidden": "true", text: " ▾" })]);
      var orig = shippedByKey && shippedByKey[c.key];
      var badge = c.custom ? el("span", { class: "k-chip", "data-ui": "fc.custom", "data-tone": "bloom", text: c.ai ? "AI · Custom" : "Yours" })
        : c.tag ? el("span", { class: "k-chip", "data-tone": "muted", text: c.tag })
        : !shippedByKey ? null
        : !orig ? el("span", { class: "k-chip", "data-ui": "fc.yours", "data-tone": "bloom", text: "Yours" })
        : (String(orig[0] || "") !== String(c.q || "") || String(orig[1] || "") !== String(c.a || "")) ? el("span", { class: "k-chip", "data-ui": "fc.edited", "data-tone": "muted", text: "Edited" }) : null;
      var row = el("li", { class: "k-fc-row", "data-ui": "fc.row", "data-state": c.custom ? "custom" : null }, [
        el("span", { class: "k-fc-row-n k-mono", "aria-hidden": "true", text: String(i + 1) }),
        el("div", { class: "k-fc-row-main" }, [
          el("div", { class: "k-fc-row-q" + (KOS.content.isBlockText && KOS.content.isBlockText(c.q) ? " k-prose" : ""), html: KOS.content.rich(c.q) }),
          el("div", { class: "k-fc-row-a" + (KOS.content.isBlockText && KOS.content.isBlockText(c.a) ? " k-prose" : ""), html: KOS.content.rich(c.a) })
        ]),
        el("div", { class: "k-fc-row-side" }, [
          badge,
          info,
          m && m.due ? el("span", { class: "k-fc-row-due", text: dueLabel(m) }) : null,
          inlineCrud && c.custom ? el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", text: "✎", "aria-label": "Edit card", onclick: function () {
            detail.hidden = false; detail.innerHTML = ""; detail.appendChild(cardForm(sid, ref, c, function () { rerender(); }));
          } }) : null,
          inlineCrud && c.custom ? el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", "data-intent": "danger", text: "✕", "aria-label": "Delete card", onclick: function () {
            KOS.ui.confirm({ title: "Delete this card?", body: "The card and its review history go with it.", danger: true, confirm: "Delete" }, function () {
              KOS.srs.deleteCustom(c.id); KOS.ui.toast("Card deleted.");
              if (opts.onDeckSaved) opts.onDeckSaved(ref); else rerender();
            });
          } }) : null
        ].filter(Boolean)),
        detail
      ]);
      detail.appendChild(metricsPanel(c, srs));
      list.appendChild(row);
      KOS.content.typeset(row);
    });
    wrap.appendChild(list);
    holder.appendChild(wrap);
  }

  /* ---------------- per-topic mount ---------------- */
  function mount(holder, sid, ref, opts) {
    opts = opts || {};
    holder.innerHTML = "";
    var srs = opts.srs || KOS.srs;
    function readCards() {
      return typeof opts.cards === "function" ? opts.cards() : Array.isArray(opts.cards) ? opts.cards : KOS.srs.cardsFor(sid, ref);
    }
    function freshCards(list) {
      return list.filter(function (c) { var m = srs.peek(c.key); return !m || !m.due; });
    }
    var cards = readCards();
    var mode = opts.deckOnly ? "manage" : "study";
    var newMemo = KOS.view && KOS.view.memo ? KOS.view.memo("fcNew", { on: false }, sid + ":" + ref) : { on: false };

    var studyTab = el("button", { type: "button", class: "k-seg-item", "data-ui": "fc.mode", role: "tab", text: "Study", onclick: function () { mode = "study"; render(); } });
    var deckTab = el("button", { type: "button", class: "k-seg-item", "data-ui": "fc.mode", role: "tab", text: "Deck (" + cards.length + ")", onclick: function () { mode = "manage"; render(); } });
    var newBtn = el("button", { type: "button", class: "k-seg-item k-fc-new-only", "data-ui": "fc.new-only", "aria-pressed": String(!!newMemo.on),
      onclick: function () { newMemo.on = !newMemo.on; render(); } });
    var bar = el("div", { class: "k-fc-modes" }, [
      el("div", { class: "k-seg k-seg--loose", role: "tablist", "aria-label": "Flashcards" }, opts.deckOnly ? [deckTab] : [studyTab, deckTab]),
      newBtn,
      /* a topic page writes cards in the study editor; a deck with no page
         adds them in the deck browser's own form */
      opts.noCrud || opts.editing || !opts.onEdit ? null : el("button", { type: "button", class: "k-seg-item k-fc-new", "data-ui": "fc.new", text: "+ New card",
        "aria-haspopup": "dialog", onclick: function () {
          cardDialog({ title: "New card", another: true, note: "It joins this deck as your own card.", onSave: function (q, a) {
            KOS.srs.addCustom(sid, ref, q, a);
            KOS.ui.toast("Card added. It joins the schedule when you first rate it.");
            if (opts.onAdd) opts.onAdd();
            /* a run in progress keeps its place: its queue is a record */
            render();
          } });
        } })
    ].filter(Boolean));
    var body = el("div", { class: "k-fc-body" });
    holder.appendChild(bar);
    holder.appendChild(body);

    function render() {
      cards = readCards();
      var fresh = freshCards(cards);
      if (!fresh.length) newMemo.on = false;
      var newOnly = !!newMemo.on && fresh.length > 0;
      newBtn.hidden = mode !== "study" || fresh.length === 0;
      newBtn.textContent = "New only (" + fresh.length + ")";
      newBtn.setAttribute("aria-pressed", String(newOnly));
      [studyTab, deckTab].forEach(function (b, i) {
        var on = (i === 0) === (mode === "study");
        KOS.ui.state(b, "active", on);
        b.setAttribute("aria-selected", String(on));
      });
      deckTab.textContent = "Deck (" + cards.length + ")";
      body.innerHTML = "";
      if (mode === "study") {
        var holder2 = el("div", { class: "k-fc" });
        body.appendChild(holder2);
        var activeCards = newOnly ? fresh : cards;
        var baseRun = opts.runKey === null ? null : opts.runKey || "fc:" + sid + ":" + ref;
        var inlineCrud = !opts.noCrud && !(opts.onEdit || opts.editing), emptyAction = null, emptyTitle, emptyText;
        if (!activeCards.length && inlineCrud) {
          var eh = el("div", { class: "k-fc-body" });
          var openForm = function (foc) {
            if (!eh.firstChild) eh.appendChild(cardForm(sid, ref, null, function (sr, sv) { if (!sv) { eh.innerHTML = ""; return; } if (sr && opts.onDeckSaved) opts.onDeckSaved(sr); else render(); }, { decks: opts.decks }));
            var qIn = foc && eh.querySelector("[data-ui~='fc.form-q']"); if (qIn) qIn.focus();
          };
          emptyAction = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "fc.new", text: "+ New card", onclick: function () { openForm(true); } });
          emptyTitle = null; emptyText = "No cards here yet.";
          body.appendChild(eh);
          if (opts.openFormWhenEmpty) openForm(false);
        }
        session(holder2, activeCards, { sid: sid, ref: ref, type: "flashcards",
          runKey: baseRun ? baseRun + (newOnly ? ":new" : "") : null,
          srs: opts.srs, noSessionLog: opts.noSessionLog, noTally: opts.noTally,
          requeueAgain: opts.requeueAgain, onRate: opts.onRate, onUndo: opts.onUndo, noRestart: opts.noRestart, doneHint: opts.doneHint,
          onRestart: function () {
            if (newOnly && freshCards(readCards()).length === 0) { newMemo.on = false; render(); return true; }
            return false;
          },
          onFinish: function () {
            var left = freshCards(readCards()).length;
            if (newOnly && left === 0) { newMemo.on = false; newBtn.hidden = true; newBtn.setAttribute("aria-pressed", "false"); }
            if (opts.onFinish) opts.onFinish();
          },
          emptyTitle: emptyTitle,
          emptyAction: emptyAction,
          emptyText: emptyText || opts.emptyText || (opts.onEdit ? "No cards on this topic yet — press Edit to write the first one." : "No cards yet.") });
      } else {
        managePanel(body, sid, ref, render, opts);
      }
    }
    render();
  }

  KOS.flashcards = {
    stats: stats,
    session: session,
    mount: mount,
    cardDialog: cardDialog,
    metricsPanel: metricsPanel
  };
})();

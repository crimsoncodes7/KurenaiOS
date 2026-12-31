/* Kurenai OS — modules/goals.js
   Goals (roadmap 5.4, design turn 27: 27i–27l, 27r, 27s): one page for
   goals about Study, Productivity, Money, Code, the Collection and the
   Governor, under Productivity.

     #/goals            All · #/goals/week · #/goals/month · #/goals/done
     #/goals/<id>       one goal opened (27j)

   The model is the Goals engine, core/goals.js (KOS.goals): this file only
   draws, and every write goes through it. The page leads with the goal
   that needs you soonest (a ring with the straight line's tick, one
   sentence that closes the gap, the button that does it, the run of past
   periods); every other goal is a card with its next step.

   GOVERNOR BOUNDARY: nothing here pays. Completion records one activity-
   only receipt in the engine (invariant 5b) and the page says "Met".
   A render writes nothing beyond what compute() settles (smoke56). */
(function () {
  "use strict";
  var el = KOS.ui.el, U = KOS.ui, store = KOS.store, G = KOS.goals;
  var TABS = [["week", "This week"], ["month", "This month"], ["all", "All"], ["done", "Done"]];
  var DOMAIN = {
    study: { k: "学", label: "Study" }, productivity: { k: "集", label: "Productivity" }, money: { k: "円", label: "Money" },
    code: { k: "C#", label: "Code", mono: true }, creatives: { k: "創", label: "Creatives" }, ja: { k: "日", label: "Japanese" }, mind: { k: "心", label: "Mind" }, collection: { k: "蒐", label: "Collection" }, governor: { k: "守", label: "Governor" },
    personal: { k: "標", label: "Personal" }
  };
  var DOMAIN_ORDER = ["study", "productivity", "money", "code", "creatives", "ja", "mind", "collection", "governor", "personal"];
  var SUBJECT_TONE = { compsci: "cs", maths: "maths", it: "it", code: "code", creatives: "creatives", ja: "ja", mind: "mind" };
  var SPACE = /^(code|creatives|ja|mind)$/;
  var MODULE_TONE = { anime: "anime", books: "books", vn: "vn", game: "games" };
  var MODULE_K = { anime: "映", books: "本", vn: "選", game: "遊" };
  /* per visit (never stored) */
  var visit = { domain: "", counted: null, justMet: null };

  /* ---------------- small helpers ---------------- */
  var MON3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var DAY3 = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function parse(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2] || 1); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function today() { return G.todayISO(); }
  function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return iso(d); }
  function between(a, b) { return Math.round((parse(b) - parse(a)) / 86400000); }
  function dayLabel(s) { var d = parse(s); return DAY3[d.getDay()] + " " + d.getDate() + " " + MON3[d.getMonth()]; }
  function shortDate(s) { var d = parse(s); return d.getDate() + " " + MON3[d.getMonth()]; }
  function announce(t) { if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce(t); }
  function redraw() { KOS.rerender(); }
  /* GO-28 (December audit): a row is a COPY drawn with the id its goal had
     then. Goals still take per-device counter ids, so a pull can re-key ours
     and give its old id to another device's goal; every action here acts on
     the live goal the row was drawn from — the same id while it is still the
     same goal (its createdAt), else the goal with its createdAt — and on
     nothing, with a word, when it is gone. */
  function liveId(g) {
    var cur = g && G.get(g.id);
    if (cur && (cur.createdAt == null || g.createdAt == null || cur.createdAt === g.createdAt)) return cur.id;
    var mine = g && g.createdAt != null ? G.all().filter(function (x) { return x.createdAt === g.createdAt; })[0] : null;
    if (mine) return mine.id;
    U.toast("This goal changed on another device. Look again before acting on it.", true);
    return null;
  }
  function btn(text, cls, onclick, hook, extra) {
    return el("button", Object.assign({ type: "button", class: "k-btn" + (cls ? " " + cls : ""), "data-ui": hook || null, text: text, onclick: onclick }, extra || {}));
  }
  function chip(text, tone) { return el("span", { class: "k-chip", "data-tone": tone || null, text: text }); }
  function kicker(text) { return el("div", { class: "k-kicker", text: text }); }
  function card(kids, cls, hook) { return el("section", { class: "k-card" + (cls ? " " + cls : ""), "data-ui": hook || null }, kids.filter(Boolean)); }
  function head(title, meta, link) {
    return el("div", { class: "k-card-head" }, [el("h2", { class: "k-card-title", text: title }),
      meta ? el("span", { class: "k-card-meta", text: meta }) : null,
      link ? el("button", { type: "button", class: "k-link", text: link[0], onclick: link[1] }) : null].filter(Boolean));
  }
  function field(label, control, hint) {
    return el("label", { class: "k-field", "data-ui": "ui.field" }, [el("span", { class: "k-field-label", "data-ui": "ui.field-label", text: label }), control,
      hint ? el("span", { class: "k-field-hint", text: hint }) : null].filter(Boolean));
  }
  function input(type, value, attrs) { var n = el("input", Object.assign({ type: type, class: "k-input" }, attrs || {})); if (value != null) n.value = value; return n; }
  function select(options, value, attrs) {
    return el("select", Object.assign({ class: "k-input" }, attrs || {}), options.map(function (o) {
      var opt = el("option", { value: o[0], text: o[1] }); if (String(o[0]) === String(value)) opt.selected = true; return opt;
    }));
  }
  /* THE LINKED TITLE (GO-25). A search over the WHOLE vault, any status
     and any module, as the Collection's own link picker does (the
     Wishlist's): mediadb.query({search}) from two characters, eight hits
     shown (invariant 8). With nothing typed it offers what is in progress.
     The goal's current title is always shown and kept: Save writes back
     exactly what is picked, so editing a goal whose title is completed,
     planned or past any list's end never moves its link.
     → {node, value} — `value` is the picked entry id as a string, "" for none. */
  var LINK_MOD = { anime: "Anime", books: "Books", vn: "Visual novel", game: "Game" };
  function titlePicker(currentId, rec) {
    var out = { value: currentId != null && currentId !== "" ? String(currentId) : "" };
    if (rec && KOS.mediaLink) KOS.mediaLink.resolve("goal", rec, function (entry) {
      if (!entry || out.value) return;   /* nothing found, or a title was picked meanwhile */
      out.value = String(entry.id);
      paint(entry);
    });
    var lid = "gl-linked-" + Math.random().toString(36).slice(2, 8);
    var search = el("input", { type: "search", class: "k-input", "data-ui": "goal.link-search",
      placeholder: "Search your whole vault…", "aria-label": "Search your vault for the linked title" });
    var cur = el("div", { class: "k-pl-linkcur", "data-ui": "goal.link-current", "aria-live": "polite" });
    var hits = el("div", { class: "k-pl-linkhits", "data-ui": "goal.link-results" });
    var seq = 0;
    function hit(entry) {
      var b = el("button", { type: "button", class: "k-pl-linkhit", "data-ui": "goal.link-hit", "data-id": String(entry.id), onclick: function () {
        out.value = String(entry.id);
        search.value = "";
        paint(entry);
        list("");
      } }, [
        el("span", { class: "k-pl-linkhit-t", text: entry.title }),
        el("span", { class: "k-muted k-gl-small", text: [LINK_MOD[entry.module], KOS.media && KOS.media.STATUS_LABEL ? KOS.media.STATUS_LABEL[entry.status] : null].filter(Boolean).join(" · ") })
      ]);
      if (String(entry.id) === out.value) b.setAttribute("aria-current", "true");
      return b;
    }
    function paint(entry) {
      cur.textContent = "";
      if (!out.value) { cur.appendChild(el("span", { class: "k-muted", text: "No title chosen yet." })); return; }
      if (entry) { cur.appendChild(el("span", { class: "k-mchip", "data-tone": "linked", "data-ui": "goal.link-chosen", text: "⇄ " + entry.title })); return; }
      cur.appendChild(el("span", { class: "k-mchip", "data-tone": "linked", "data-ui": "goal.link-chosen", text: "⇄ Title #" + out.value }));
      var asked = out.value;
      if (KOS.mediadb) KOS.mediadb.get(Number(out.value), function (e, row) {
        if (out.value !== asked) return;          /* another title was picked while this was read */
        if (String(row && row.id) !== out.value) { if (!row && !e) { cur.textContent = ""; cur.appendChild(el("span", { class: "k-mchip", "data-tone": "linked", "data-ui": "goal.link-chosen", text: "⇄ A title no longer in your vault" })); } return; }
        paint(row);
      });
    }
    function list(q) {
      var my = ++seq;
      hits.textContent = "";
      if (!KOS.mediadb) return;
      if (q && q.length < 2) return;
      /* eight are drawn: the read stops at a few more, never the whole vault (invariant 8) */
      KOS.mediadb.query(q ? { search: q, sort: "title", limit: 24 } : { status: "inProgress", sort: "title", limit: 24 }, function (e, rows) {
        if (my !== seq) return;
        hits.textContent = "";
        (rows || []).slice(0, 8).forEach(function (r) { hits.appendChild(hit(r)); });
        if (!(rows || []).length) hits.appendChild(el("p", { class: "k-muted k-gl-small", text: q ? "No title in your vault matches." : "Nothing in progress — search for any title." }));
      });
    }
    search.addEventListener("input", KOS.ui.debounce ? KOS.ui.debounce(function () { list(search.value.trim()); }, 200) : function () { list(search.value.trim()); });
    paint(null);
    list("");
    out.node = el("div", { class: "k-field", "data-ui": "ui.field", role: "group", "aria-labelledby": lid }, [
      el("span", { class: "k-field-label", "data-ui": "ui.field-label", id: lid, text: "Linked title" }),
      el("div", { class: "k-pl-linkbox", "data-ui": "goal.link-box" }, [cur, search, hits]),
      el("span", { class: "k-field-hint", text: "Any title in your vault; what is in progress is listed until you search." })
    ]);
    out.search = function (q) { search.value = q; list(String(q || "").trim()); };
    return out;
  }
  function seg(items, current, onPick, label, cls) {
    return U.tabs(items.map(function (it) { return { label: it[1], count: it[2], active: it[0] === current, onSelect: function () { onPick(it[0]); } }; }),
      { variant: "workspace", label: label, className: "k-seg--quiet" + (cls ? " " + cls : "") });
  }
  /* ---- exam goals (29v): linked to one assessment of the Exams hub ---- */
  function examOf(g) { return KOS.goalsExams && g.links && g.links.examId ? KOS.goalsExams.examOf(g) : null; }
  function isExam(g) { var d = G.typeDef(g.type); return !!(d && d.exam); }
  function examChip(g) {
    if (g._unlinked || (g.params && g.params.examGone && !(g.links && g.links.examId))) {
      return el("span", { class: "k-gl-examchip", "data-state": "gone", "data-ui": "goal.exam-chip" }, [el("span", { "aria-hidden": "true", text: "⊘" }), "Exam removed · unlinked"]);
    }
    var a = examOf(g);
    if (!a) return null;
    return el("span", { class: "k-gl-examchip", "data-tone": SUBJECT_TONE[a.subject] || null, "data-ui": "goal.exam-chip" }, [
      el("i", { class: "k-gl-examdot", "aria-hidden": "true" }), a.title + (a.date ? " · " + dayLabel(a.date) : "")]);
  }
  function examNext(g) {
    var a = examOf(g), cur = g._current, tgt = g._target || g.target;
    if (!a) return null;
    if (cur == null) return g._meta || null;
    if (g._status === "completed") return null;
    var left = Math.max(0, tgt - cur), dl = daysLeft(g);
    if (g.type === "exam_recall") {
      var due = KOS.examPlan ? KOS.examPlan.dueInScope(a, today()) : 0;
      return cur >= tgt ? "At the target; it is judged on " + dayLabel(g.deadline) + ", so keep the reviews going." : "Keep the reviews in scope going" + (due ? ": " + due + " due today." : ".");
    }
    if (g.type === "exam_papers_done") {
      var np = KOS.examPlan ? KOS.examPlan.nextPaper(a) : null, every = dl != null && dl > 0 && left ? Math.max(1, Math.floor((dl + 1) / left)) : null;
      return (left === 1 ? "One more paper" : left + " more papers") + (every && every > 1 ? ": one every " + (every >= 28 ? Math.round(every / 7) + " weeks" : every + " days") + " gets you there" : "") + "." +
        (np && KOS.examIndex ? " Next: " + KOS.examIndex.sittingLabel(np.sitting) + "." : "");
    }
    if (g.type === "exam_checklist") {
      var list = KOS.exams.checklist(a), next = list.filter(function (c) { return !c.done && !c.auto; })[0] || list.filter(function (c) { return !c.done; })[0];
      return next ? "Next: " + next.text.charAt(0).toLowerCase() + next.text.slice(1) + "." : null;
    }
    if (g.type === "exam_topics_green") return left + " to go." + (g.params && g.params.basis === "covered" ? " A topic counts once it is ticked in Pacing or started." : " A topic counts once it is Green.");
    if (g.type === "exam_grade") return g._meta || null;
    return null;
  }
  function examAction(g) {
    var a = examOf(g);
    if (g._unlinked) return ["Link to an exam", function () { linkDialog(g); }];
    if (!a) return null;
    if (g.type === "exam_recall") return ["Review", function () { KOS.show("review", { tab: "due", run: "scope:" + a.id }); }];
    if (g.type === "exam_papers_done") return ["Plan a paper", function () { KOS.show("exams", "plan"); }];
    if (g.type === "exam_checklist") return ["Open checklist", function () { KOS.show("exams", a.id); }];
    if (g.type === "exam_topics_green") return ["Topics", function () { KOS.show("exams", { id: a.id, tab: "topics" }); }];
    return ["Open the exam", function () { KOS.show("exams", a.id); }];
  }
  /* the exams a type can link to: upcoming, of a tier the type offers (plus keep if past) */
  function examChoices(typeId, keep) {
    if (!KOS.exams || !KOS.goalsExams) return [];
    var tiers = G.typeDef(typeId).tiers || [];
    var list = KOS.exams.upcoming().filter(function (a) {
      return a.id === keep || (tiers.indexOf(a.tier) !== -1 && (typeId !== "exam_checklist" || KOS.exams.checklist(a).length));
    });
    if (keep && !list.some(function (a) { return a.id === keep; })) {
      var past = KOS.exams.get(keep);
      if (past) list.unshift(past);
    }
    return list;
  }
  function linkDialog(g) {
    var list = examChoices(g.type, null);
    var sel = select(list.map(function (a) { return [a.id, a.title + (a.date ? " · " + dayLabel(a.date) : "")]; }), "", { "aria-label": "Exam" });
    var ov = dialogBox("Link to an exam", "試", [list.length ? field("Exam", sel, "The goal picks up from here; nothing was lost.")
      : el("p", { class: "k-muted k-gl-small", text: "No exam it can follow is coming up. Add one in Exams first." })],
      [el("span"), btn("Cancel", "", function () { ov.remove(); }), list.length ? btn("Link", "k-btn--primary", function () {
        var a = KOS.exams.get(sel.value);
        G.linkExam(liveId(g), sel.value); ov.remove(); announce("Linked to " + a.title); redraw();
      }, "goal.link-save") : null].filter(Boolean), "goal.link-dialog", "k-gl-dialog--form");
  }
  /* the words Home and the exams pages share are js/modules/goalwords.js, at boot (1F) */
  var isMoney = KOS.goalsUI.isMoney, hm = KOS.goalsUI.hm, word = KOS.goalsUI.word, paceKind = KOS.goalsUI.paceKind, unitOf = KOS.goalsUI.unitOf, unitForms = KOS.goalsUI.unitForms;
  /* a figure in its own unit: hours as "7 h 40 m", money as an amount */
  function figure(g, v, opts) {
    opts = opts || {};
    var u = unitOf(g);
    if (v == null) return el("span", { class: "k-gl-big", text: "–" });
    if (isMoney(g)) return U.amount(Math.round(v * 100), { size: opts.size || "30" });
    if (u === "hours") return el("span", { class: "k-gl-big", "data-size": opts.size || null, text: hm(v) });
    if (u === "gold") return el("span", { class: "k-gl-big", "data-size": opts.size || null, text: U.num(Math.round(v)) });
    return el("span", { class: "k-gl-big", "data-size": opts.size || null, text: String(Math.round(v * 10) / 10) });
  }
  function elapsedText(startDate, endDate) {
    if (!startDate || !endDate) return "";
    var days = between(startDate, endDate);
    if (days <= 0) return "finished the same day";
    if (days < 14) return "took " + U.plural(days, "day");
    if (days < 60) return "took " + U.plural(Math.round(days / 7), "week");
    return "took " + U.plural(Math.round(days / 30), "month");
  }
  function nudgeManual(g, delta) {
    var lid = liveId(g);
    if (lid == null) return;
    var prevCur = g.current || 0;
    var next = G.nudge(lid, delta);
    if (!next) return;
    var sample = Object.assign({}, g, next, { _unit: g._unit || "steps" });
    var reached = delta > 0 && !next.repeat && prevCur < next.target && next.current >= next.target;
    if (reached) {
      visit.justMet = { id: next.id, prevCurrent: prevCur, title: next.title, startDate: next.startDate, metDate: today(), target: next.target, unit: unitOf(sample) };
      U.toast("Goal met · " + next.title, false, { label: "Undo", run: function () {
        if (visit.justMet && visit.justMet.id === lid) visit.justMet = null;
        G.update(lid, { current: prevCur });
        redraw();
      } });
    } else {
      if (visit.justMet && visit.justMet.id === lid) visit.justMet = null;
      U.toast(next.title + " · " + word(sample, next.current) + " of " + word(sample, next.target), false, { label: "Undo", run: function () {
        G.update(lid, { current: prevCur });
        redraw();
      } });
    }
    redraw();
  }
  function finishedBanner(info, g) {
    var metIso = info.metDate || (g && g.completedAt ? iso(new Date(g.completedAt)) : today());
    var elapsed = elapsedText(info.startDate || (g && g.startDate), metIso);
    var sub = "Met " + dayLabel(metIso) + (elapsed ? " · " + elapsed : "") + ". Calmly noted; nothing is paid for a goal.";
    var acts = [];
    if (g && g.kind === "manual") {
      /* only the press that has just met it: an older goal's count before is not known (−1 is on the page) */
      if (info.prevCurrent != null) acts.push(btn("Undo", "k-btn--quiet", function () {
        var lid = liveId(g);
        if (lid == null) return;
        if (visit.justMet && visit.justMet.id === lid) visit.justMet = null;
        G.update(lid, { current: info.prevCurrent });
        U.toast("Reopened · " + g.title);
        redraw();
      }, "goal.undo"));
    } else if (info.onUndo) {
      acts.push(btn("Undo", "k-btn--quiet", info.onUndo, "goal.undo"));
    }
    if (info.onOpen) acts.push(btn("Open goal", "", info.onOpen, "goal.finished-open"));
    acts.push(btn("Set the next one", "k-btn--primary", function () { newGoal(); }, "goal.next-one"));
    if (info.onDismiss) acts.push(btn("Dismiss", "k-btn--quiet", info.onDismiss, "goal.finished-dismiss"));
    return el("section", { class: "k-gl-finished", "data-ui": "goal.finished", "aria-label": "Goal met" }, [
      el("div", { class: "k-gl-finished-txt" }, [
        el("div", { class: "k-gl-inline" }, [U.paceChip("met"), kicker(info.kicker || "Finished")]),
        info.title ? el("h2", { class: "k-gl-finished-title", text: info.title }) : null,
        el("p", { class: "k-soft k-gl-small k-gl-finished-sub", text: sub })
      ].filter(Boolean)),
      el("div", { class: "k-gl-actions" }, acts)
    ]);
  }
  function domainOf(g) { return g._domain || g.domain || "collection"; }
  function tone(g) {
    var d = domainOf(g);
    if (g._unlinked) return null;
    if (d === "study") return SUBJECT_TONE[g.links && g.links.subject] || null;
    if (SPACE.test(d)) return d;
    if (d === "money") return g.links && g.links.category === "collection" ? "collection" : g.type === "money-save" ? "jade" : null;
    if (d === "collection") return MODULE_TONE[g.module] || "collection";
    return null;
  }
  function pillText(g) {
    var d = DOMAIN[domainOf(g)] || DOMAIN.collection, bits = [d.label];
    if (g.links && g.links.subject && KOS.subjects) bits.push((KOS.subjects.get ? (KOS.subjects.get(g.links.subject) || {}).short : null) || { compsci: "CS", maths: "Maths", it: "IT", code: "Code" }[g.links.subject]);
    if (domainOf(g) === "collection" && g.module) bits.push({ anime: "Anime", books: "Books", vn: "VN", game: "Games" }[g.module]);
    if (g.repeat) bits.push(g.repeat === "week" ? "weekly" : "monthly");
    return bits.filter(Boolean).join(" · ");
  }
  function pillMark(g) {
    var mono = markOf(g) === "C#", cls = mono ? "k-mono k-gl-pillmark" : "k-kanji k-gl-pillmark";
    return el("span", { class: cls, text: markOf(g) });
  }
  function markOf(g) { if (isExam(g)) return "試"; return domainOf(g) === "collection" && g.module ? MODULE_K[g.module] : (DOMAIN[domainOf(g)] || DOMAIN.collection).k; }
  function daysLeft(g) {
    var end = g._period ? g._period.to : g.deadline;
    return end ? between(today(), end) : null;
  }
  function whenText(g) {
    var dl = daysLeft(g);
    if (g._unlinked) return "kept as it was";
    if (dl == null) return g._displayOnly ? "Shown only" : "No deadline, so no pace";
    var left = dl < 0 ? "ended " + shortDate(g._period ? g._period.to : g.deadline) : dl === 0 ? "ends tonight" : dl + (dl === 1 ? " day left" : " days left");
    if (g._period) return left + " · " + (g.repeat === "week" ? DAY3[parse(g._period.from).getDay()] + "–" + DAY3[parse(g._period.to).getDay()] : MONTHS[parse(g._period.from).getMonth()]);
    return left + " · by " + dayLabel(g.deadline);
  }
  /* the next concrete step, in one line */
  function nextStep(g) {
    var cur = g._current || 0, tgt = g._target || g.target, left = Math.max(0, tgt - cur), dl = daysLeft(g);
    if (g._unlinked) return "The exam was deleted" + (g.params.examGone.at ? " on " + dayLabel(g.params.examGone.at) : "") + ". Link it to another exam to keep it going; nothing was lost.";
    if (isExam(g)) { var xs = examNext(g); if (xs) return xs; }
    if (g._displayOnly) return (left ? left + " more to go. " : "") + "Shown only; a goal never pays.";
    if (g._direction !== "under" && (g._status === "completed" || g._status === "met")) return "Met. Nothing more to do here.";
    /* GO-18: no record to judge by is said, never read as "under" */
    if (g._direction === "under" && g._current == null) return g._meta ? g._meta + "." : "Nothing to measure yet.";
    if (g._direction === "under" && g._breach && g._status === "failed") return "Went over on " + dayLabel(g._breach.at) + " (" + word(g, g._breach.value) + "). It stays in your history; restart it when you are ready.";
    if (g._direction === "under") return isMoney(g) ? (KOS.money && KOS.money.isHidden() ? "Room left before the limit." : KOS.money.format(Math.round(Math.max(0, tgt - cur) * 100)) + " left before the limit.") : (cur ? cur + " to clear." : "Clear so far.");
    if (g._current == null) return g._meta || "Nothing to measure yet.";
    if (!left) return "Reached.";
    if (g._unit === "hours") {
      var perDay = dl != null && dl >= 0 ? left / (dl + 1) : null;
      return hm(left) + " to go." + (perDay ? " About " + hm(Math.ceil(perDay * 6) / 6) + (dl === 0 ? " tonight" : dl === 1 ? " today and tomorrow" : " a day") + " gets you there." : "");
    }
    if (isMoney(g)) return (KOS.money && KOS.money.isHidden() ? "Some to go." : word(g, left) + " to go.") + (g._meta ? " Reads the " + g._meta + " pot." : "");
    var u = g._unit || "";
    var every = dl != null && dl > 0 && left ? Math.max(1, Math.floor((dl + 1) / left)) : null;
    return (g._unit === "gold" ? U.num(left) + " gold" : left) + " to go" + (every && every > 1 ? ". One every " + every + " days keeps it." : ".");
  }
  /* the action that moves a goal */
  function actionFor(g) {
    var t = g.type;
    if (isExam(g)) return examAction(g);
    if (t === "study-hours" || t === "focus-hours" || t === "focus-blocks") return ["Start focus", function () { KOS.show("focus"); }];
    if (t === "topics-green" || t === "study-finish-unit" || t === "cards-reviewed" || t === "recall-rate") {
      var sid = g.links && g.links.subject;
      if (t === "cards-reviewed" || t === "recall-rate") return ["Review", function () { KOS.show("review"); }];
      return [sid ? "Open " + ({ compsci: "Computer Science", maths: "Maths", it: "IT", code: "Code" }[sid] || (KOS.subjects ? KOS.subjects.name(sid) : "the subject")) : "Study", function () { KOS.show("subject", sid || (store.state.ui.subject || "compsci")); }];
    }
    if (t === "code-tasks") return ["Today's Daily 20", function () { KOS.show("subject", "code"); }];
    if (t === "code-retrievals") return ["Retrieval", function () { KOS.show("code", { page: "retrieval" }); }];
    if (t === "code-capstone") return ["See capstones", function () { KOS.show("code", { page: "map" }); }];
    if (t === "cr-drill-days") return ["Drills", function () { KOS.show("creatives", { space: "design", page: "drills" }); }];
    if (t === "cr-words") return ["Writing Desk", function () { KOS.show("creatives", { space: "writing", page: "write" }); }];
    if (t === "cr-studies" || t === "cr-projects") return ["Creatives", function () { KOS.show("subject", "creatives"); }];
    if (/^(ja|mind)-/.test(t)) return [KOS.subjects.name(g.domain), function () { KOS.show("subject", g.domain); }];
    if (t === "money-save") return ["Open pot", function () { KOS.show("money", "pots"); }];
    if (t === "money-spend-under") return g.links && g.links.category === "collection" ? ["Wishlist", function () { KOS.show("wishlist"); }] : ["Budgets", function () { KOS.show("money", "budgets"); }];
    if (/^money-/.test(t)) return ["Money", function () { KOS.show("money"); }];
    if (t === "plan-ticked" || t === "carryovers-cleared") return ["The plan", function () { KOS.show("pacing"); }];
    if (t === "todos-done" || t === "habit-streak") return ["Habits", function () { KOS.show("tasks"); }];
    if (t === "no-overdue") return ["Assignments", function () { KOS.show("assignments"); }];
    if (t === "study-paper-score") return ["Exams & Papers", function () { KOS.show("tracker"); }];
    if (t === "custom-manual" && g._status === "active") return ["Log +1", function () { nudgeManual(g, 1); }];
    if (t === "gov-gold") return g.params && g.params.item && KOS.governor && KOS.governor.owns && KOS.governor.owns(g.params.item) ? null : ["Open Shop", function () { KOS.show("governor", "shop"); }];
    if (domainOf(g) === "collection") return ["Collection", function () { KOS.show(g.module ? (g.module === "game" ? "game" : g.module) : "matrix"); }];
    return null;
  }
  /* a goal's visual: the strip for a repeating goal, squares for a small
     count, the category bar for a stay-under spend, else a bar */
  function strip(g, size) {
    var keys = Object.keys(g.outcomes || {}).sort().slice(-12), items = keys.map(function (k) {
      var o = g.outcomes[k];
      return { state: o.met ? "met" : o.partial ? "none" : "missed", label: (g.repeat === "week" ? "Week of " : "") + shortDate(k.length === 7 ? k + "-01" : k) + ", " + outcomeWord(g, o) + ", " + word(g, o.value) };
    });
    if (g._period) items.push({ state: "open", fill: g._target ? Math.min(1, (g._current || 0) / g._target) : 0, label: "This " + (g.repeat === "week" ? "week" : "month") + ", open, " + word(g, g._current) });
    return U.periods(items, { size: size, label: "Every " + (g.repeat === "week" ? "week" : "month") });
  }
  /* a part first period (GO-03) short of its target is neither met nor missed */
  function outcomeWord(g, o) { return o.met ? "met" : o.partial ? "part " + (g.repeat === "week" ? "week" : "month") + ", not judged" : "missed"; }
  function squares(n, filled, toneName) {
    var list = el("div", { class: "k-gl-squares", "data-tone": toneName || null, role: "img", "aria-label": filled + " of " + n });
    for (var i = 0; i < n; i++) list.appendChild(el("span", { class: "k-gl-sq", "data-state": i < filled ? "on" : null }));
    return list;
  }
  function visual(g) {
    if (g.repeat) return strip(g, "sm");
    if (g._unlinked) return null;
    if (g.type === "exam_recall" && g._current != null) {
      var rt = g._target || g.target;
      return U.ring({ p: rt ? g._current / rt : 0, tick: g._expected != null && rt ? Math.min(1, g._expected / rt) : null, size: 92, met: g._status === "completed",
        label: g._current + "% of " + rt + "%" + (g._expected != null ? "; the line is at " + Math.round(g._expected) + "%" : "") }, [
        el("span", { class: "k-mono k-gl-strong", text: g._current + "%" }), el("span", { class: "k-muted k-gl-tiny", text: "of " + rt })]);
    }
    if (g.type === "money-spend-under" || g.type === "spend-below") return U.catBar({ name: g.links && g.links.category ? (KOS.money.category(g.links.category) || {}).name : "Spending", tone: g.links && g.links.category ? (KOS.money.category(g.links.category) || {}).tone : "muted",
      spent: Math.round((g._current || 0) * 100), budget: Math.round((g._target || 0) * 100), foot: false });
    if (isMoney(g) || g._current == null) return null;
    var t = g._target || g.target;
    if (t <= 20 && t === Math.round(t) && g._unit !== "hours") return squares(t, Math.min(t, Math.floor(g._current || 0)), g._displayOnly ? "teal" : SPACE.test(g._domain) ? g._domain : isExam(g) ? tone(g) || "green" : "green");
    var b = el("div", { class: "k-bar k-bar--6 k-gl-bar", "data-tone": tone(g) || null, role: "img", "aria-label": g._pct + "%" }, [el("i")]);
    b.style.setProperty("--p", Math.min(100, g._pct || 0) + "%");
    return b;
  }
  function band(g) {
    var host = el("div", { class: "k-gl-band" });
    var mark = markOf(g);
    host.appendChild(U.wash(mark === "C#" && g.type === "code-capstone" ? "4" : mark, tone(g), { mono: mark === "C#" }));
    if (g.type === "money-save" && g.links && g.links.pot && KOS.money) {
      KOS.money.getPic(g.links.pot, function (pic) { if (pic) { host.textContent = ""; host.appendChild(U.pictureSlot({ pic: pic, alt: "" })); } });
    } else if ((g.linkedEntryId || g.linkedSyncId) && KOS.mediaLink) {
      KOS.mediaLink.resolve("goal", g, function (entry) {
        var src = entry && (entry.coverImage || entry.cover || entry.coverUrl);
        if (src) { host.textContent = ""; host.appendChild(U.pictureSlot({ pic: { src: src, crop: entry.coverCrop || null }, alt: "" })); }
      });
    }
    return host;
  }

  /* ================= 27i · the page ================= */
  KOS.views.goals = function (main, arg) {
    KOS.shell.tree("none");
    /* the period and rows opened under "What counted" last for the visit: a
       redraw of the page keeps them, arriving at it starts afresh */
    if (!U.redrawing) { visit.counted = null; visit.justMet = null; }
    if (arg && arg.id != null) { detail(main, Number(arg.id)); return; }
    var tab = TABS.some(function (t) { return t[0] === arg; }) ? arg : "all";
    if (arg && tab !== arg) {
      var badTab = arg;
      Promise.resolve().then(function () {
        var cur = KOS.currentNav && KOS.currentNav();
        if (cur && cur.viewId === "goals" && cur.arg === badTab && KOS.router && KOS.router.replaceArg) {
          KOS.router.replaceArg("goals", "all");
        }
      });
    }
    var tabs = U.tabs(TABS.map(function (t) {
      return { label: t[1], active: t[0] === tab, onSelect: function () { if (t[0] !== tab) KOS.show("goals", t[0]); } };
    }), { variant: "workspace", label: "Which goals", className: "k-seg--quiet k-gl-tabs" });
    tabs.setAttribute("data-phone-tabs", "");
    main.appendChild(U.pageHeader({ kicker: "標 · The intentions", title: "Goals", sub: "What you are aiming for, read from what you already record.",
      className: "k-gl-head", actions: [tabs, KOS.askOutBtn("goals", null), btn("＋ New goal", "k-btn--primary", function () { newGoal(); }, "goal.new")] }));
    var page = el("div", { class: "k-gl", "data-ui": "goal.loading", "data-tab": tab, "aria-busy": "true" }, [
      el("span", { class: "k-sr", text: "Loading goals…" }),
      el("div", { class: "k-gl-skel k-gl-skel--hero", "aria-hidden": "true" }),
      el("div", { class: "k-gl-grid", "aria-hidden": "true" }, [
        el("div", { class: "k-gl-skel k-gl-skel--card" }),
        el("div", { class: "k-gl-skel k-gl-skel--card" }),
        el("div", { class: "k-gl-skel k-gl-skel--card" })
      ])
    ]);
    main.appendChild(page);
    G.compute(function (err, rows) {
      if (!page.isConnected) return;
      page.textContent = "";
      page.setAttribute("aria-busy", "false");
      page.setAttribute("data-ui", "goal.page goal.overview");
      rows = rows || [];
      if (!rows.length) { page.appendChild(firstGoal()); return; }
      if (tab === "done") { done(page, rows); return; }
      var open = rows.filter(function (g) { return !g.archived && g._status !== "completed" && g._status !== "failed"; });
      var weekPer = G.periodOf({ repeat: "week" }, today()), weekFrom = weekPer.from, weekEnd = weekPer.to;
      var monthFrom = today().slice(0, 7) + "-01", monthEnd = G.monthEndISO();
      var inTab = open.filter(function (g) {
        if (tab === "all") return true;
        var end = g._period ? g._period.to : g.deadline;
        return end && end <= (tab === "week" ? weekEnd : monthEnd);
      });
      var shown = inTab.filter(function (g) { return !visit.domain || domainOf(g) === visit.domain; });
      var metInTab = rows.filter(function (g) {
        if (g.archived || g._displayOnly) return false;
        if (visit.domain && domainOf(g) !== visit.domain) return false;
        if (g._status === "met") {
          if (tab === "all") return true;
          var end = g._period ? g._period.to : g.deadline;
          return !!(end && end <= (tab === "week" ? weekEnd : monthEnd));
        }
        if (g._status === "completed") {
          if (tab === "all") return true;
          var metDay = g.completedAt ? iso(new Date(g.completedAt)) : null;
          if (!metDay) return false;
          return tab === "week" ? (metDay >= weekFrom && metDay <= weekEnd) : (metDay >= monthFrom && metDay <= monthEnd);
        }
        return false;
      }).length;
      if (visit.justMet) {
        var jm = rows.filter(function (x) { return x.id === visit.justMet.id && x._status === "completed"; })[0];
        if (jm) {
          page.appendChild(finishedBanner({
            title: jm.title, kicker: "Goal met", metDate: visit.justMet.metDate, startDate: jm.startDate, prevCurrent: visit.justMet.prevCurrent,
            onOpen: function () { KOS.show("goals", { id: jm.id }); },
            onDismiss: function () { visit.justMet = null; redraw(); }
          }, jm));
        } else visit.justMet = null;
      }
      var lead = pickHero(shown);
      /* GO-19: the hero's counts are the goals on this tab and filter */
      if (lead) page.appendChild(hero(lead, shown, tab, metInTab));
      var counts = {};
      inTab.forEach(function (g) { var d = domainOf(g); counts[d] = (counts[d] || 0) + 1; });
      var domBar = domainFilter(counts, inTab.length);
      if (domBar) page.appendChild(el("div", { class: "k-gl-filterrow" }, [domBar,
        el("span", { class: "k-muted k-gl-small", text: "Sorted by what needs you first" })]));
      var rest = shown.filter(function (g) { return g !== lead; }).sort(order);
      if (!rest.length && !lead) {
        page.appendChild(emptyTabCard(tab));
      } else {
        var grid = el("div", { class: "k-gl-grid", "data-ui": "goal.grid" });
        rest.forEach(function (g) { grid.appendChild(goalCard(g)); });
        /* where the tile lands in three columns and in two: it fills the
           rest of that row (the stylesheet reads data-at3 / data-at2) */
        var tileN = rest.length, tile = newGoalTile();
        tile.setAttribute("data-at3", String(tileN % 3)); tile.setAttribute("data-at2", String(tileN % 2));
        grid.appendChild(tile);
        page.appendChild(grid);
      }
      var repeating = rows.filter(function (g) { return g.repeat && !g.archived && Object.keys(g.outcomes || {}).length; });
      var missed = rows.filter(function (g) { return g._status === "failed" && !g.archived; });
      if (repeating.length || missed.length) {
        page.appendChild(el("div", { class: "k-gl-grid k-gl-grid--foot" }, [
          repeating.length ? runCard(repeating) : null,
          missed.length ? missedCard(missed) : null].filter(Boolean)));
      }
      announce(shown.length + (shown.length === 1 ? " goal" : " goals"));
    }, { archived: true });
  };
  /* what needs you first: behind and ending first, then ending soonest */
  function rank(g) {
    var p = g._pace, dl = daysLeft(g);
    var r = p === "behind" || p === "over" ? 0 : g._displayOnly ? 4 : p === "early" || p === "on-track" || p === "under" ? 1 : p === "ahead" ? 2 : 3;
    return [r, dl == null ? 9999 : Math.max(-1, dl)];
  }
  function order(a, b) { var x = rank(a), y = rank(b); return x[0] - y[0] || x[1] - y[1]; }
  function pickHero(list) {
    var c = list.filter(function (g) { return !g._displayOnly && g._current != null; }).sort(order);
    return c[0] || null;
  }
  function domainFilter(counts, total) {
    if (!total) return null;
    var items = [["", "All", total]].concat(DOMAIN_ORDER.filter(function (d) { return counts[d]; }).map(function (d) { return [d, DOMAIN[d].label, counts[d]]; }));
    var list = el("div", { class: "k-gl-domains", role: "group", "aria-label": "Domain" }, items.map(function (it) {
      return el("button", { type: "button", class: "k-gl-domain", "data-ui": "goal.domain",
        "aria-pressed": visit.domain === it[0] ? "true" : "false",
        "aria-label": it[2] > 0 ? it[1] + ", " + it[2] : it[1],
        onclick: function () { visit.domain = it[0]; redraw(); } },
        [it[1], it[2] > 0 ? el("span", { class: "k-mono k-gl-count", "aria-hidden": "true", text: String(it[2]) }) : null].filter(Boolean));
    }));
    return U.scroller ? U.scroller(list, { label: "Filter by domain" }) : list;
  }
  /* the hero: one goal, with a ring, a sentence, the action and the run */
  function hero(g, open, tab, metCount) {
    var tgt = g._target || g.target, cur = g._current || 0;
    var expected = g._expected;
    var ring = U.ring({ p: tgt ? cur / tgt : 0, tick: expected != null && tgt ? Math.min(1, expected / tgt) : null, size: 164, met: g._status === "met",
      label: word(g, cur) + " of " + word(g, tgt) + (expected != null ? "; the line is at " + word(g, expected) : "") }, [
      el("span", { class: "k-gl-ring-fig", text: isMoney(g) ? word(g, cur) : unitOf(g) === "hours" ? hm(cur) : String(Math.round(cur * 10) / 10) }),
      el("span", { class: "k-muted k-gl-small", text: "of " + word(g, tgt) })]);
    var dl = daysLeft(g);
    var when = g._period ? "This " + (g.repeat === "week" ? "week" : "month") + (dl === 0 ? " · ends tonight" : dl === 1 ? " · ends tomorrow night" : dl != null ? " · " + dl + " days left" : "")
      : dl != null ? (dl === 0 ? "Due tonight" : dl === 1 ? "Due tomorrow" : dl + " days left") : "No deadline";
    var act = actionFor(g);
    var mid = el("div", { class: "k-gl-hero-mid" }, [
      el("div", { class: "k-gl-inline" }, [kicker(when), U.paceChip(paceKind(g))].filter(Boolean)),
      el("h2", { class: "k-gl-hero-title" }, [el("button", { type: "button", class: "k-gl-titlelink", "data-ui": "goal.open", onclick: function () { KOS.show("goals", { id: g.id }); }, text: g.title })]),
      el("p", { class: "k-gl-hero-line", text: g._pace === "on-track" || g._pace === "ahead" ? "Keep this pace. " + nextStep(g) : nextStep(g) }),
      el("div", { class: "k-gl-actions" }, [act ? btn(act[0], "k-btn--primary", act[1], "goal.hero-action") : null,
        btn("Open goal", "k-btn--quiet", function () { KOS.show("goals", { id: g.id }); }, "goal.hero-open")].filter(Boolean)),
      expected != null ? el("p", { class: "k-gl-tickline" }, [el("span", { class: "k-gl-tickmark", "aria-hidden": "true" }),
        "The tick is where the straight line says you would be " + (g._period ? "tonight" : "today") + ": " + word(g, expected) + "."]) : null
    ].filter(Boolean));
    var thisWeek = { behind: 0, on: 0, met: metCount != null ? metCount : 0 };
    open.forEach(function (x) {
      if (x._displayOnly) return;
      if (x._pace === "behind" || x._pace === "over") thisWeek.behind++;
      else if (x._status === "met") { if (metCount == null) thisWeek.met++; }
      else if (x._pace === "on-track" || x._pace === "ahead" || x._pace === "under") thisWeek.on++;
    });
    var countsWhen = tab === "week" ? " this week" : tab === "month" ? " this month" : " now";
    var keys = Object.keys(g.outcomes || {}).sort(), last = keys.length ? g.outcomes[keys[keys.length - 1]] : null, met = keys.slice(-12).filter(function (k) { return g.outcomes[k].met; }).length;
    var run = el("div", { class: "k-gl-run", "data-ui": "goal.run" }, [
      el("div", { class: "k-gl-inline" }, [el("b", { class: "k-gl-runtitle", text: "Your run" }), el("span", { class: "k-muted k-gl-small", text: g.repeat ? (g.repeat === "week" ? "weeks" : "months") + ", oldest first" : "all your goals" })]),
      g.repeat ? strip(g, "lg") : null,
      g.repeat && keys.length ? el("p", { class: "k-soft k-gl-small" }, [met + " of the last " + U.plural(Math.min(12, keys.length), g.repeat === "week" ? "week" : "month") + " met." + (last ? " Last " + (g.repeat === "week" ? "week" : "month") + ": " : ""),
        last ? el("b", { text: word(g, last.value) }) : null, last ? "." : null].filter(Boolean))
        : g.repeat ? el("p", { class: "k-soft k-gl-small", text: "The first " + (g.repeat === "week" ? "week" : "month") + " ends " + dayLabel(g._period.to) + "." }) : null,
      el("div", { class: "k-gl-runcounts" }, [["behind", thisWeek.behind, "behind"], ["on", thisWeek.on, "on track"], ["met", thisWeek.met, "met"]]
        .filter(function (x) { return !(x[0] === "behind" && !x[1]); })
        .map(function (x) {
          return el("div", { "data-k": x[0] }, [el("b", { class: "k-mono", text: String(x[1]) }), el("span", { class: "k-muted", text: x[2] + countsWhen })]);
        }))].filter(Boolean));
    return el("section", { class: "k-gl-hero", "data-ui": "goal.hero", "aria-label": "The goal that needs you first" }, [
      el("span", { class: "k-gl-hero-mark", lang: "ja", "aria-hidden": "true", text: "標" }), ring, mid, run]);
  }
  function goalCard(g) {
    var act = actionFor(g), cur = g._current, tgt = g._target || g.target, pace = U.paceChip(paceKind(g));
    var big = isMoney(g) ? (g._direction === "under" ? U.amount(Math.round(Math.max(0, tgt - (cur || 0)) * 100), { size: "30" }) : U.amount(Math.round((cur || 0) * 100), { size: "30" }))
      : g.type === "code-capstone" && !cur ? el("span", { class: "k-gl-big", text: "Later" })
      : figure(g, cur);
    var unit = isMoney(g) ? (g._direction === "under" ? "left before the limit" : el("span", {}, ["of ", U.amount(Math.round(tgt * 100), { size: "13", w: "500" })]))
      : g.type === "code-capstone" && !cur ? "recommended after unit 9"
      : "of " + word(g, tgt);
    var node = el("article", { class: "k-gl-card", "data-ui": "goal.card", "data-status": g._status }, [
      el("div", { class: "k-gl-cardband" }, [band(g)]),
      el("div", { class: "k-gl-bandtop" }, [isExam(g) && examChip(g) ? examChip(g) : el("span", { class: "k-gl-pill" }, [pillMark(g), pillText(g)]),
        el("span", { class: "k-mn-spacer" }), pace ? el("span", { class: "k-gl-chipwrap" }, [pace]) : null].filter(Boolean)),
      el("h3", { class: "k-gl-cardtitle" }, [el("button", { type: "button", class: "k-gl-titlelink", "data-ui": "goal.open", onclick: function () { KOS.show("goals", { id: g.id }); }, text: g.title })]),
      el("div", { class: "k-gl-cardbody" }, [
        el("div", { class: "k-gl-figrow" }, [big, typeof unit === "string" ? el("span", { class: "k-muted", text: unit }) : unit]),
        visual(g),
        g._unlinked ? el("span", { class: "k-chip", "data-tone": "muted", "data-ui": "goal.unlinked", text: "▣ Archives at its next judgement" })
          : g._noPace && g._status === "active" && g._meta && g.type === "exam_checklist" ? el("span", { class: "k-muted k-gl-small", text: g._meta }) : null,
        el("p", { class: "k-soft k-gl-small k-gl-next", text: nextStep(g) }),
        el("span", { class: "k-mn-spacer" }),
        el("div", { class: "k-gl-cardfoot" }, [el("span", { class: "k-muted k-gl-small k-gl-grow", text: whenText(g) }),
          act ? btn(act[0], "k-btn--sm", act[1], "goal.action") : null].filter(Boolean))].filter(Boolean))]);
    return node;
  }
  var TEMPL = [
    ["学", "10 hours of study a week", "Study · repeats weekly", { type: "study-hours", target: 10, repeat: "week", title: "10 hours of study a week" }],
    ["学", "Five topics to Green this month", "Study · pick the topics", { type: "topics-green", target: 5, title: "Five topics to Green this month", deadline: "month" }],
    ["円", "A no-spend weekend", "Money · Sat and Sun", { type: "money-no-spend", target: 2, title: "A no-spend weekend", weekend: true }],
    ["映", "Finish the series I'm on", "Collection · from what's in progress", { type: "finish-series", title: "Finish the series I'm on" }],
    ["貯", "Save for something", "Money · reads a pot", { type: "money-save", title: "Save for something" }]
  ];
  var WEEK_TEMPL = [
    ["学", "10 hours of study a week", "Study · repeats weekly", { type: "study-hours", target: 10, repeat: "week", title: "10 hours of study a week" }],
    ["札", "100 flashcards a week", "Study · repeats weekly", { type: "cards-reviewed", target: 100, repeat: "week", title: "100 flashcards a week" }],
    ["計", "Tick 10 plan rows a week", "Productivity · repeats weekly", { type: "plan-ticked", target: 10, repeat: "week", title: "Tick 10 plan rows a week" }]
  ];
  var MONTH_TEMPL = [
    ["学", "40 hours of study a month", "Study · repeats monthly", { type: "study-hours", target: 40, repeat: "month", title: "40 hours of study a month" }],
    ["札", "400 flashcards a month", "Study · repeats monthly", { type: "cards-reviewed", target: 400, repeat: "month", title: "400 flashcards a month" }],
    ["計", "Tick 40 plan rows a month", "Productivity · repeats monthly", { type: "plan-ticked", target: 40, repeat: "month", title: "Tick 40 plan rows a month" }]
  ];
  function quickAdd(preset) {
    var added = G.add(preset);
    U.toast("Goal added · " + added.title, false, { label: "Undo", run: function () { G.remove(added.id); redraw(); } });
    redraw();
  }
  function emptyTabCard(tab) {
    var periodName = tab === "week" ? "this week" : tab === "month" ? "this month" : "yet";
    var title = "No " + (visit.domain ? DOMAIN[visit.domain].label + " " : "") + "goals " + periodName;
    var body = visit.domain ? "Switch back to all domains or add a new goal."
      : tab === "week" ? "Add a weekly idea in one press, or set your own."
      : tab === "month" ? "Add a monthly idea in one press, or set your own."
      : "Pick a starting point or set a new goal.";
    var action = visit.domain
      ? btn("Show all domains", "k-btn--primary", function () { visit.domain = ""; redraw(); }, "goal.clear-domain")
      : btn("＋ New goal", "k-btn--primary", function () { newGoal(); }, "goal.new-2");
    var emp = U.emptyState({ art: "goals", title: title, body: body, action: action });
    var kids = [emp];
    if (!visit.domain) {
      var list = tab === "week" ? WEEK_TEMPL : tab === "month" ? MONTH_TEMPL : TEMPL.slice(0, 3);
      var onePress = tab === "week" || tab === "month";
      kids.push(el("div", { class: "k-gl-tpls", role: "list", "aria-label": tab === "week" ? "Weekly ideas" : tab === "month" ? "Monthly ideas" : "Goal ideas" }, list.map(function (t) {
        return el("button", { type: "button", class: "k-gl-tpl", role: "listitem", "data-ui": onePress ? "goal.quick-add" : "goal.template",
          onclick: function () { if (onePress) quickAdd(t[3]); else newGoal(t[3]); } }, [
          el("span", { class: "k-tile", "aria-hidden": "true", text: t[0] }),
          el("b", { text: t[1] }),
          el("span", { class: "k-muted k-gl-small", text: onePress ? t[2] + " · Add in one press" : t[2] })]);
      })));
    }
    return card(kids, "k-gl-emptycard", "goal.empty");
  }
  function newGoalTile() {
    return el("div", { class: "k-gl-newtile", "data-ui": "goal.new-tile" }, [
      el("span", { class: "k-tile", "aria-hidden": "true", text: "標" }),
      el("h3", { class: "k-gl-cardtitle", text: "Aim at something new" }),
      el("div", { class: "k-gl-tpllist" }, TEMPL.slice(0, 3).map(function (t) {
        return el("button", { type: "button", class: "k-gl-tplrow", "data-ui": "goal.template", onclick: function () { newGoal(t[3]); } }, [el("span", { class: "k-kanji k-muted", text: t[0] }), t[1]]);
      })),
      btn("＋ New goal", "k-btn--sm", function () { newGoal(); }, "goal.new-2")]);
  }
  function runCard(list) {
    return card([head("Every period, kept", "met ✓ and missed ✕, never deleted")].concat(list.map(function (g) {
      var keys = Object.keys(g.outcomes || {}).sort(), met = keys.slice(-12).filter(function (k) { return g.outcomes[k].met; }).length;
      var best = 0, runN = 0;
      keys.forEach(function (k) { runN = g.outcomes[k].met ? runN + 1 : 0; if (runN > best) best = runN; });
      return el("div", { class: "k-gl-runrow" }, [el("button", { type: "button", class: "k-gl-titlelink k-gl-strong k-ellipsis", text: g.title, onclick: function () { KOS.show("goals", { id: g.id }); } }),
        strip(g, "xl"), el("span", { class: "k-muted k-gl-small", text: met + " of " + Math.min(12, keys.length) + (best > 1 ? " · best run " + best : "") })]);
    })), "k-gl-runcard", "goal.periods-card");
  }
  function missedCard(list) {
    return card([head("Missed", "kept, never deleted")].concat(list.slice(0, 3).map(function (g) {
      return el("div", { class: "k-gl-missed" }, [
        el("div", { class: "k-gl-inline" }, [el("span", { class: "k-gl-strong k-gl-grow", text: g.title }), U.paceChip("missed")]),
        el("p", { class: "k-muted k-gl-small", text: (g.deadline ? MONTHS[parse(g.deadline).getMonth()] + " · " : "") + word(g, g._current) + " of " + word(g, g._target) + (g.deadline ? " by " + shortDate(g.deadline) : "") }),
        el("div", { class: "k-gl-actions" }, [
          restartBtn(g),
          btn("Archive", "k-btn--sm k-btn--quiet", function () { G.archive(liveId(g), true); U.toast("Archived · " + g.title); redraw(); }, "goal.archive")])]);
    })), "", "goal.missed-card");
  }
  function restart(g) {
    /* GO-30: an exam goal whose exam has passed is linked to another */
    if (G.restartable && !G.restartable(liveId(g)).ok) { linkDialog(g); return; }
    var patch = {}, start = today();
    if (g.deadline) { var span = Math.max(1, between(g.startDate, g.deadline)); patch.deadline = addDays(start, span); }
    var next = G.restart(liveId(g), patch);
    if (!next) return;
    /* the span it will be judged on, read back (an exam goal's is its exam's) */
    var dl = G.deadlineFor ? G.deadlineFor(next) : next.deadline;
    U.toast(g.title + " restarted" + (dl && !next.repeat ? " · " + shortDate(start) + " – " + shortDate(dl) : " from " + shortDate(start)));
    redraw();
  }
  /* Restart, or — for an exam goal whose exam has passed — Link to an exam */
  function restartBtn(g) {
    if (G.restartable && !G.restartable(liveId(g)).ok) return btn("Link to an exam", "k-btn--sm", function () { linkDialog(g); }, "goal.relink");
    return btn("Restart", "k-btn--sm", function () { restart(g); }, "goal.restart");
  }
  /* Done: met, missed, archived — kept for history */
  function done(page, rows) {
    var met = rows.filter(function (g) { return g._status === "completed" && !g.archived; });
    var missed = rows.filter(function (g) { return g._status === "failed" && !g.archived; });
    var archived = rows.filter(function (g) { return g.archived; });
    function row(g, acts) {
      return el("div", { class: "k-gl-row", "data-ui": "goal.card", "data-status": g._status }, [
        el("span", { class: "k-tile", "data-tone": tone(g) || null, "aria-hidden": "true", text: markOf(g) }),
        el("div", { class: "k-gl-grow" }, [el("button", { type: "button", class: "k-gl-titlelink k-gl-strong", text: g.title, onclick: function () { KOS.show("goals", { id: g.id }); } }),
          el("div", { class: "k-muted k-gl-small", text: pillText(g) + (g.completedAt ? " · met " + dayLabel(iso(new Date(g.completedAt))) : g.deadline ? " · by " + dayLabel(g.deadline) : "") + " · " + word(g, g._current) + " of " + word(g, g._target) })]),
        U.paceChip(g.archived ? "archived" : g._status === "completed" ? "met" : "missed"),
        acts ? el("div", { class: "k-gl-actions" }, acts) : null].filter(Boolean));
    }
    var groups = [["Met", "calmly noted; nothing is paid for a goal", met, function () { return null; }],
      ["Missed", "", missed, function (g) { return [restartBtn(g), btn("Archive", "k-btn--sm k-btn--quiet", function () { G.archive(liveId(g), true); U.toast("Archived · " + g.title); redraw(); }, "goal.archive")]; }],
      ["Archived", "", archived, function (g) { return [btn("Restore", "k-btn--sm", function () { G.archive(liveId(g), false); announce("Restored · " + g.title); redraw(); }, "goal.restore")]; }]];
    var list = card(groups.filter(function (x) { return x[2].length; }).map(function (x) {
      return el("div", { class: "k-gl-group" }, [el("div", { class: "k-gl-grouphead" }, [el("span", { class: "k-gl-grouptitle", text: x[0] }), x[1] ? el("span", { class: "k-muted k-gl-small", text: x[1] }) : null].filter(Boolean))]
        .concat(x[2].map(function (g) { return row(g, x[3](g)); })));
    }), "k-gl-donecard", "goal.done");
    if (!met.length && !missed.length && !archived.length) list = U.emptyState({ mark: "標", title: "Nothing finished yet", body: "Met, missed and archived goals are kept here." });
    page.appendChild(el("div", { class: "k-mn-cols k-mn-cols--sm" }, [list,
      card([head("Kept for history"), el("p", { class: "k-soft k-gl-small", text: "A missed goal is marked missed and stays here with its final figure. Restart makes a new period from today with the same settings; Archive files it away. Neither deletes anything. Delete exists only inside the goal, behind a danger dialog." })])]));
  }
  /* 27l · a new learner: templates, not a blank form */
  function firstGoal() {
    return card([el("h2", { class: "k-card-title", text: "Pick a first goal" }),
      el("p", { class: "k-soft k-gl-small", text: "Each reads what you already record, so there is nothing to keep up by hand." }),
      templGrid(null, function (t) { newGoal(t[3]); }),
      el("div", { class: "k-gl-inline" }, [btn("Or start from a type…", "k-btn--quiet", function () { newGoal(); }, "goal.from-type"), el("span", { class: "k-mn-spacer" }),
        el("span", { class: "k-muted k-gl-small", text: "Templates are only a start; everything can be changed." })])], "k-gl-first", "goal.first");
  }
  function templGrid(selected, onPick) {
    return el("div", { class: "k-gl-tpls", role: "list" }, TEMPL.map(function (t, i) {
      return el("button", { type: "button", class: "k-gl-tpl", role: "listitem", "data-ui": "goal.template", "aria-pressed": selected === i ? "true" : "false", onclick: function () { onPick(t, i); } }, [
        el("span", { class: "k-tile", "aria-hidden": "true", text: t[0] }), el("b", { text: t[1] }), el("span", { class: "k-muted k-gl-small", text: t[2] })]);
    }));
  }

  /* ================= 27j · a goal opened ================= */
  function detail(main, id) {
    var g0 = G.get(id);
    if (!g0) {
      main.appendChild(U.pageHeader({ kicker: "標 · Goals", title: "That goal is not here", sub: "It may have been deleted on another device." }));
      main.appendChild(U.emptyState({ mark: "標", title: "That goal is not here", body: "It may have been deleted on another device.", action: btn("All goals", "k-btn--primary", function () { KOS.show("goals"); }) }));
      return;
    }
    var page = el("div", { class: "k-gl k-gl-detail", "data-ui": "goal.loading", "aria-busy": "true" }, [
      el("span", { class: "k-sr", text: "Loading goal…" }),
      el("div", { class: "k-gl-skel k-gl-skel--card", "aria-hidden": "true" })
    ]);
    var headHost = el("div");
    main.appendChild(el("nav", { class: "k-gl-crumbs", "aria-label": "Breadcrumb" }, [el("button", { type: "button", class: "k-link", text: "Goals", onclick: function () { KOS.show("goals"); } }),
      el("span", { class: "k-muted", "aria-hidden": "true", text: "›" }), el("span", { class: "k-soft", text: (DOMAIN[g0.domain] || DOMAIN.collection).label })]));
    main.appendChild(headHost);
    main.appendChild(page);
    G.compute(function (err, rows) {
      if (!page.isConnected) return;
      page.textContent = "";
      page.setAttribute("aria-busy", "false");
      page.setAttribute("data-ui", "goal.detail");
      var g = (rows || []).filter(function (x) { return x.id === id; })[0];
      if (!g) return;
      var dl = daysLeft(g);
      var sub = g._period ? "This " + (g.repeat === "week" ? "week" : "month") + " runs " + dayLabel(g._period.from) + " – " + dayLabel(g._period.to) + (dl === 0 ? " · ends tonight" : dl === 1 ? " · ends tomorrow night" : "")
        : g.deadline ? "From " + dayLabel(g.startDate) + " to " + dayLabel(g.deadline) : "From " + dayLabel(g.startDate) + " · no deadline";
      var more = U.menu({ label: "⋯", className: "k-btn--quiet k-gl-more", items: [
        { label: G.restartable && !G.restartable(liveId(g)).ok ? "Link to an exam" : "Restart", onSelect: function () { restart(g); } },
        { label: g.archived ? "Restore" : "Archive", onSelect: function () { G.archive(liveId(g), !g.archived); announce((g.archived ? "Restored · " : "Archived · ") + g.title); redraw(); } },
        { sep: true },
        { label: "Delete…", onSelect: function () {
          U.confirm({ title: "Delete this goal?", danger: true, confirm: "Delete",
            body: "“" + g.title + "” and its history of periods go. Archive keeps it instead. The activity it counted is not touched." }, function () {
            G.remove(liveId(g)); announce("Goal deleted"); KOS.show("goals");
          });
        } }] });
      more.setAttribute("aria-label", "More for this goal");
      var statusChip = U.paceChip(paceKind(g));
      headHost.appendChild(U.pageHeader({ kicker: "標 · " + pillText(g).replace(" · weekly", " · repeats every week").replace(" · monthly", " · repeats every month"), title: g.title, sub: sub,
        className: "k-gl-head", actions: [statusChip ? el("span", { class: "k-gl-bandchip" }, [statusChip]) : null,
          /* roadmap 5.10 (frame 33v): up to three goals pinned to the Morning Review and Home */
          /* GO-26: a met or missed goal leaves the morning; no Pin offered */
          g.archived || finishedRow(g) ? null : btn(g.pinned ? "📌 Pinned · Unpin" : "📌 Pin to the morning", "", function () {
            var r = G.pin(liveId(g), !g.pinned);
            if (!r.ok) { U.toast(r.why, true); return; }
            announce(g.pinned ? "Unpinned" : "Pinned to the morning review");
            redraw();
          }, "goal.pin")].concat(headActions(g), [
          g.archived || finishedRow(g) || g._unlinked || g._domain === "money" || g._domain === "governor" || g.domain === "money" || g.domain === "governor" ? null : KOS.askOutBtn("goal", function () { return liveId(g); }),
          btn("Edit", "", function () { var lid = liveId(g); if (lid != null) goalDialog(G.get(lid)); }, "goal.edit"), more]).filter(Boolean) }));
      if (g._status === "completed" && !g._period && !g.archived) {
        page.appendChild(finishedBanner({
          title: "Goal met",
          kicker: "Finished",
          metDate: g.completedAt ? iso(new Date(g.completedAt)) : today(),
          startDate: g.startDate,
          prevCurrent: visit.justMet && visit.justMet.id === g.id ? visit.justMet.prevCurrent : null
        }, g));
      }
      var mainCol = el("div", { class: "k-mn-stack" }), side = el("div", { class: "k-mn-side" });
      page.appendChild(el("div", { class: "k-mn-cols k-mn-cols--sm" }, [mainCol, side]));
      /* the three figures and the pace chart */
      var tgt = g._target || g.target, cur = g._current;
      /* MG-37: a money figure is the masked amount (Hide amounts keeps its
         width), never an empty word between "–" and "of" */
      var periodGone = g._period ? " · " + (between(g._period.from, today()) + 1) + " of " + (between(g._period.from, g._period.to) + 1) + " days gone" : "";
      var intU = isIntUnit(unitOf(g)) || (g.kind === "manual" && unitOf(g) !== "hours");
      var expVal = g._expected != null && intU ? Math.round(g._expected) : g._expected;
      var diffVal = g._expected != null && cur != null ? (intU ? Math.round(Math.abs(g._expected - cur)) : Math.abs(g._expected - cur)) : null;
      var figs = el("div", { class: "k-gl-figs" }, [
        /* GO-27: with nothing measured yet the reason is printed under the dash */
        fig(g._period ? "This " + (g.repeat === "week" ? "week" : "month") : "So far", figVal(g, cur),
          cur == null && g._meta ? [g._meta] : ["of ", figSub(g, tgt), periodGone]),
        g._expected != null ? fig("The line says", figVal(g, expVal), [g._period ? "by tonight" : "by today"].concat(cur != null && cur < g._expected ? [" · ", figSub(g, diffVal), " behind it"] : cur != null ? [" · ", figSub(g, diffVal), " ahead of it"] : [])) : null,
        projection(g)].filter(Boolean));
      var chartHost = el("div", { class: "k-gl-chart", "data-ui": "goal.pace-chart" });
      mainCol.appendChild(card([figs, chartHost], "", "goal.pace-card"));
      G.series(G.get(id), function (s) { paceChart(chartHost, g, s); });
      /* the periods and their records take the full width under both columns;
         a count kept by hand has no records to show */
      if (G.typeDef(g.type).auto) {
        var records = countedCard(g);
        if (g.repeat) page.appendChild(historyCard(g, records.show));
        page.appendChild(records.node);
      }
      /* milestones, links, how it is counted */
      if (g.milestones && g.milestones.length) side.appendChild(card([head("Milestones")].concat(g.milestones.map(function (m) {
        var hit = (cur || 0) >= m;
        return el("div", { class: "k-card-row" }, [el("span", { class: hit ? "k-mn-ok" : "k-muted", "aria-hidden": "true", text: hit ? "✓" : "◇" }),
          el("span", { class: "k-gl-grow", text: word(g, m) }), el("span", { class: "k-muted k-gl-small", text: hit ? "reached" : word(g, m - (cur || 0)) + " to go" })]);
      })).concat([g.milestones.indexOf(tgt) === -1 ? el("div", { class: "k-card-row" }, [el("span", { class: "k-muted", text: "◇" }), el("span", { class: "k-gl-grow", text: word(g, tgt) }), el("span", { class: "k-muted k-gl-small", text: "the target" })]) : null]), "", "goal.milestones"));
      side.appendChild(linksCard(g));
      side.appendChild(card([head("How it is counted"), el("p", { class: "k-soft k-gl-small", text: countedText(g) })], "", "goal.counted"));
    }, { archived: true });
  }
  function isIntUnit(u) {
    return /^(titles|episodes|chapters|books|games|items|cards|tasks|sessions|blocks|steps|days|topics|papers|volumes|words|drills|studies|projects)$/.test(u || "");
  }
  /* WHAT COUNTED: the records behind the figure, newest first, each opening
     its source (KOS.goals.counted, a pure read). show(key) turns it to a
     past period of a repeating goal; show(null) comes back to this one. */
  var FIRST_ROWS = 8, MORE_ROWS = 60;
  function periodName(g, key) {
    if (g.repeat === "week") return "Week of " + shortDate(key);
    var p = parse(key + "-01");
    return MONTHS[p.getMonth()] + (p.getFullYear() !== parse(today()).getFullYear() ? " " + p.getFullYear() : "");
  }
  function rowDate(s) { return dayLabel(s) + (s.slice(0, 4) !== today().slice(0, 4) ? " " + s.slice(0, 4) : ""); }
  function openRecord(r) {
    function source() { if (r.go) KOS.show(r.go.view, r.go.arg); }
    if (r.entry && KOS.mediadb && KOS.mediaEditor) {
      KOS.mediadb.getBySyncId(r.entry, function (err, e) { if (e) KOS.mediaEditor(e, redraw); else source(); });
    } else if (r.tx && KOS.lazy && KOS.money) {
      KOS.lazy.need("page-money").then(function () {
        KOS.money.getTx(r.tx, function (err, t) { if (t && KOS.moneyUI) KOS.moneyUI.entryEditor(t); else source(); });
      }, source);
    } else source();
  }
  function rowValue(g, v) {
    if (v == null) return null;
    var node = isMoney(g) ? U.amount(Math.round(v * 100), { size: "13" })
      : el("span", { text: g._unit === "hours" ? hm(v).replace(/^0 h (?=\d)/, "") : g._unit === "%" ? v + "%" : U.num(Math.round(v * 10) / 10) });
    return el("span", { class: "k-mono k-gl-recval", "data-ui": "goal.record-value" }, [node]);
  }
  function recordRow(g, r) {
    var t = r.tone && SUBJECT_TONE[r.tone] || MODULE_TONE[r.module] || tone(g), mark = MODULE_K[r.module] || (G.typeDef(g.type) || {}).icon || markOf(g);
    return el("li", { class: "k-card-row", "data-ui": "goal.record", "data-state": r.best ? "best" : null }, [
      el("span", { class: "k-tile", "data-tone": t, "aria-hidden": "true", text: mark }),
      el("div", { class: "k-gl-grow" }, [
        r.go ? el("button", { type: "button", class: "k-gl-titlelink k-gl-strong", "data-ui": "goal.record-open", text: r.title, onclick: function () { openRecord(r); } })
          : el("div", { class: "k-gl-strong", text: r.title }),
        r.date || r.sub ? el("div", { class: "k-muted k-gl-small", text: [r.date ? rowDate(r.date) : null, r.sub].filter(Boolean).join(" · ") }) : null].filter(Boolean)),
      r.best ? chip("Best") : null, rowValue(g, r.value)].filter(Boolean));
  }
  function countedCard(g) {
    var node = el("section", { class: "k-card", "data-ui": "goal.records", "aria-busy": "true" }, [head("What counted")]);
    var pick = visit.counted && visit.counted.id === g.id ? visit.counted : visit.counted = { id: g.id, period: null, shown: FIRST_ROWS };
    if (pick.period && !(g.outcomes || {})[pick.period]) pick.period = null;
    var asked = 0, listeners = [];
    function draw(c) {
      var list = c.rows, past = pick.period, word1 = g.repeat === "week" ? "week" : "month";
      var figNode = c.total == null ? null : isMoney(g) ? U.amount(Math.round(c.total * 100), { size: "12" }) : el("span", { class: "k-mono", text: word(g, c.total) });
      var h = head("What counted", " ", past ? ["Back to this " + word1, function () { show(null); }] : null), meta = h.querySelector(".k-card-meta");
      meta.textContent = [past ? periodName(g, past) : null, list.length ? U.plural(list.length, "record") : null].filter(Boolean).join(" · ");
      if (figNode && (list.length || c.total)) { if (meta.textContent) meta.appendChild(document.createTextNode(" · ")); meta.appendChild(figNode); }
      if (past) h.querySelector(".k-link").setAttribute("data-ui", "goal.records-now");
      var rows = el("ul", { class: "k-gl-records" }), foot = el("div", { class: "k-gl-recfoot" });
      function fill(focusAt) {
        list.slice(rows.children.length, pick.shown).forEach(function (r) { rows.appendChild(recordRow(g, r)); });
        foot.textContent = "";
        var left = list.length - rows.children.length;
        if (left > 0) foot.appendChild(btn(rows.children.length + left > FIRST_ROWS + MORE_ROWS || rows.children.length > FIRST_ROWS ? "Show " + Math.min(left, MORE_ROWS) + " more of " + U.num(list.length) : "Show all " + list.length, "k-btn--sm", function () {
          var at = rows.children.length;
          pick.shown = at + MORE_ROWS;
          fill(at);
        }, "goal.records-more"));
        /* the button may be gone: the reader carries on at the first new row */
        if (focusAt != null && !foot.firstChild && rows.children[focusAt]) { var b = rows.children[focusAt].querySelector("button"); if (b) b.focus(); }
        else if (focusAt != null && foot.firstChild) foot.firstChild.focus();
      }
      fill();
      var notes = [];
      if (c.partial) notes.push("Counted from " + dayLabel(c.from) + ", when the goal began.");
      if (c.note) notes.push(c.note);
      if (c.saved && c.total != null && Math.abs(c.saved.value - c.total) > 0.005) notes.push("Saved as " + word(g, c.saved.value) + " when the " + word1 + " ended; the records here now come to " + word(g, c.total) + ".");
      node.textContent = "";
      [h, list.length ? rows : null, foot.firstChild ? foot : null,
        !list.length && !c.note ? el("p", { class: "k-muted k-gl-small", "data-ui": "goal.records-empty", text: past ? "Nothing was recorded in this " + word1 + "." : "Nothing has counted yet." }) : null,
        notes.length ? el("p", { class: "k-muted k-gl-small", "data-ui": "goal.records-note", text: notes.join(" ") }) : null
      ].filter(Boolean).forEach(function (n) { node.appendChild(n); });
      node.setAttribute("aria-busy", "false");
    }
    function read(id, said) {
      var my = ++asked;
      node.setAttribute("aria-busy", "true");
      G.counted(id, function (c) {
        if (my !== asked) return;
        if (!c) { node.setAttribute("aria-busy", "false"); return; }
        draw(c);
        /* a count only: no title or amount is ever spoken unasked */
        if (said) announce((pick.period ? periodName(g, pick.period) : "This " + (g.repeat === "week" ? "week" : "month")) + ", " + U.plural(c.rows.length, "record"));
      }, pick.period);
    }
    function show(key) {
      /* GO-28: the live goal this card was drawn from; gone, nothing moves */
      var id = liveId(g);
      if (id == null) return;
      pick.period = key; pick.shown = FIRST_ROWS;
      var back = node.contains(document.activeElement);
      listeners.forEach(function (fn) { fn(key); });
      if (back) { node.setAttribute("tabindex", "-1"); node.focus(); }
      read(id, true);
    }
    show.on = function (fn) { listeners.push(fn); fn(pick.period); };
    read(g.id, false);
    return { node: node, show: show };
  }
  /* value: a word or a node (a masked amount); sub: a string or parts */
  function fig(label, value, sub) {
    var v = value && typeof value === "object" ? el("span", { class: "k-gl-big", "data-size": "24" }, [value]) : el("span", { class: "k-gl-big", "data-size": "24", text: value || "–" });
    var s = Array.isArray(sub) ? el("span", { class: "k-muted k-gl-small", "data-ui": "goal.fig-sub" }, sub.filter(function (x) { return x !== "" && x != null; }))
      : sub ? el("span", { class: "k-muted k-gl-small", "data-ui": "goal.fig-sub", text: sub }) : null;
    return el("div", { class: "k-gl-fig" }, [kicker(label), v, s].filter(Boolean));
  }
  function figVal(g, v) { return isMoney(g) && v != null ? U.amount(Math.round(v * 100), { size: "24" }) : word(g, v); }
  function figSub(g, v) { return isMoney(g) && v != null ? U.amount(Math.round(v * 100), { size: "13" }) : word(g, v); }
  function finishedRow(g) { return !g._period && (g._status === "completed" || g._status === "failed"); }
  /* the goal page's own actions (GO-27): the type's action, and a manual
     goal's count both ways (GO-05: a mis-tap is taken back with −1) */
  function headActions(g) {
    if (g.archived || g._unlinked) return [];
    if (g.kind === "manual") return [
      (g.current || 0) > 0 ? btn("−1", "", function () { nudgeManual(g, -1); }, "goal.minus") : null,
      g._status === "failed" || g._status === "completed" ? null : btn("+1", "k-btn--primary", function () { nudgeManual(g, 1); }, "goal.plus")];
    if (finishedRow(g)) return [];
    var act = actionFor(g);
    return act ? [btn(act[0], "k-btn--primary", act[1], "goal.detail-action")] : [];
  }
  function projection(g) {
    if (!g._period && g._projected) return fig("Projected", shortDate(g._projected), "at this pace · " + G.PROJECT_MIN_DAYS + "+ days of data");
    if (g._period && g._current != null && g._direction === "reach") {
      var gone = between(g._period.from, today()) + 1, len = between(g._period.from, g._period.to) + 1;
      if (gone < G.PROJECT_MIN_DAYS) return fig("Projected", "–", "A projection needs " + G.PROJECT_MIN_DAYS + " days of data");
      return fig("Projected", figVal(g, g._current / gone * len), "by the end at this " + (g.repeat === "week" ? "week" : "month") + "'s pace · " + gone + " days of data");
    }
    return null;
  }
  /* the pace chart: the straight line dashed, progress in the accent */
  function paceChart(host, g, s) {
    if (!s || !s.points.length) { host.appendChild(el("p", { class: "k-muted k-gl-small", text: g._period || g.deadline ? "This goal measures the present state, so it has no day-by-day chart." : "No deadline, so no line to draw." })); return; }
    var NS = "http://www.w3.org/2000/svg";
    var lastW = 0;
    function drawSvg() {
      var cw = host.clientWidth || (typeof window !== "undefined" && window.innerWidth <= 700 ? 320 : 600);
      var W = Math.max(260, Math.round(cw));
      if (lastW && Math.abs(W - lastW) < 4) return;
      lastW = W;
      var H = W <= 420 ? 190 : 220, L = 44, R = 20, T = 12, B = 30;
      var len = between(s.from, s.to) + 1, top = Math.max(s.target, s.points[s.points.length - 1][1]) * 1.08 || 1;
      var px = function (d) { return L + (d) * (W - L - R) / len; }, py = function (v) { return H - B - v * (H - B - T) / top; };
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "0 0 " + W + " " + H); svg.setAttribute("class", "k-gl-svg"); svg.setAttribute("role", "img");
      svg.setAttribute("aria-label", "So far " + word(g, g._current) + (g._expected != null ? "; the line is " + word(g, g._expected) : "") + ", target " + word(g, s.target));
      function add(tag, attrs, text) { var n = document.createElementNS(NS, tag); Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); }); if (text != null) n.textContent = text; svg.appendChild(n); return n; }
      [0, s.target / 2, s.target].forEach(function (v) {
        add("line", { x1: L, x2: W - R, y1: py(v), y2: py(v), class: "k-gl-gridline" });
        add("text", { x: L - 8, y: py(v) + 4, "text-anchor": "end", class: "k-gl-axis" }, g._unit === "hours" ? Math.round(v) + " h" : isMoney(g) ? "" : String(Math.round(v)));
      });
      var maxTicks = W <= 420 ? 5 : 7;
      var step = len > (W <= 420 ? 7 : 14) ? Math.ceil(len / maxTicks) : 1;
      for (var i = 0; i < len; i += step) {
        var dd = addDays(s.from, i);
        add("text", { x: (px(i) + px(i + 1)) / 2, y: H - 8, "text-anchor": "middle", class: "k-gl-axis" + (dd === today() ? " k-gl-axis--now" : "") }, len <= 7 ? DAY3[parse(dd).getDay()] : String(parse(dd).getDate()));
      }
      add("line", { x1: px(0), y1: py(0), x2: px(len), y2: py(s.target), class: "k-gl-line" });
      var pts = [[px(0), py(0)]].concat(s.points.map(function (p, idx) { return [px(idx + 1), py(p[1])]; }));
      add("polyline", { points: pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "), class: "k-gl-progress" });
      var lastP = pts[pts.length - 1];
      add("circle", { cx: lastP[0], cy: lastP[1], r: 5, class: "k-gl-dot" });
      (g.milestones || []).forEach(function (m) { var x = px(len * m / s.target), y = py(m); add("path", { d: "M" + x + " " + (y - 6) + " l5 6 l-5 6 l-5 -6z", class: "k-gl-ms" }); });
      var old = host.querySelector(".k-gl-svg");
      if (old) host.replaceChild(svg, old); else host.insertBefore(svg, host.firstChild);
    }
    drawSvg();
    host.appendChild(el("ul", { class: "k-legend k-gl-legend" }, [
      el("li", { class: "k-legend-item" }, [el("span", { class: "k-gl-key", "data-k": "progress" }), "So far"]),
      el("li", { class: "k-legend-item" }, [el("span", { class: "k-gl-key", "data-k": "line" }), "The straight line to " + word(g, s.target)]),
      (g.milestones || []).length ? el("li", { class: "k-legend-item", text: "◇ Milestone" }) : null].filter(Boolean)));
    if (typeof ResizeObserver !== "undefined") {
      var ro = new ResizeObserver(function () { if (!host.isConnected) { ro.disconnect(); return; } drawSvg(); });
      ro.observe(host);
      if (KOS.view && KOS.view.onDispose) KOS.view.onDispose(function () { ro.disconnect(); });
    }
  }
  /* the figure over a bar; money through the masked amount, in whole units: a
     bar is 48 px wide on a tablet and the pence run into the next one */
  function histFig(g, v, cls) {
    return el("span", isMoney(g) ? { class: cls } : { class: cls, text: g._unit === "hours" ? (Math.round(v * 10) / 10).toFixed(1) : String(Math.round(v)) },
      isMoney(g) ? [U.amount(Math.round(v) * 100, { size: "11-5", whole: true, w: "500" })] : []);
  }
  /* a bar is a button: it shows what counted in that period */
  function histBar(g, key, attrs, kids, height, show) {
    var b = el("button", Object.assign({ type: "button", class: "k-gl-histbar", "data-ui": "goal.period", onclick: function () { show(key); } }, attrs), kids);
    b.style.setProperty("--h", height.toFixed(3));
    show.on(function (now) { b.setAttribute("aria-pressed", String(now === key)); });
    return el("li", {}, [b]);
  }
  function historyCard(g, show) {
    var keys = Object.keys(g.outcomes || {}).sort().slice(-12);
    if (!keys.length) return card([head("Every " + (g.repeat === "week" ? "week" : "month") + " so far"), el("p", { class: "k-muted k-gl-small", text: "The first " + (g.repeat === "week" ? "week" : "month") + " ends " + dayLabel(g._period.to) + "." })], "", "goal.history");
    var top = Math.max.apply(null, keys.map(function (k) { return g.outcomes[k].value; }).concat([g._target || g.target, g._current || 0])) * 1.1;
    var met = keys.filter(function (k) { return g.outcomes[k].met; }).length;
    var best = 0, run = 0;
    keys.forEach(function (k) { run = g.outcomes[k].met ? run + 1 : 0; best = Math.max(best, run); });
    var bars = el("ol", { class: "k-gl-hist", "aria-label": "Every period" }, keys.map(function (k) {
      var o = g.outcomes[k];
      return histBar(g, k, { "data-state": o.met ? "met" : o.partial ? "none" : "missed",
        "aria-label": (g.repeat === "week" ? "Week of " : "") + shortDate(k.length === 7 ? k + "-01" : k) + ", " + word(g, o.value) + ", " + outcomeWord(g, o) }, [
        histFig(g, o.value, "k-mono k-muted k-gl-tiny"),
        el("i"), el("b", { text: o.met ? "✓" : o.partial ? "–" : "✕" }), el("span", { class: "k-muted k-gl-tiny", text: shortDate(k.length === 7 ? k + "-01" : k).split(" ")[0] })], o.value / top, show);
    }).concat([
      histBar(g, null, { "data-state": "open", "aria-label": "This period so far, " + word(g, g._current) }, [
        histFig(g, g._current || 0, "k-mono k-gl-tiny"),
        el("i"), el("b", { text: "●" }), el("span", { class: "k-gl-tiny", text: "now" })], (g._current || 0) / top, show)]));
    bars.style.setProperty("--target", ((g._target || g.target) / top).toFixed(3));
    var histNode = U.scroller ? U.scroller(bars, { label: "History by period" }) : bars;
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(function () {
      if (!bars.isConnected) return;
      var track = histNode.querySelector && histNode.querySelector(".k-scroller-track") || bars;
      if (track.scrollWidth > track.clientWidth) track.scrollLeft = track.scrollWidth;
    });
    return card([head("Every " + (g.repeat === "week" ? "week" : "month") + " so far", met + " of " + keys.length + " met" + (best > 1 ? " · best run " + best : "") + " · the open one in crimson"), histNode,
      el("p", { class: "k-muted k-gl-small", text: "Each finished period is saved as its outcome (met or missed, and the figure). Progress itself is never stored; it is read from what you record. Choose a bar to see what counted in it." })], "", "goal.history");
  }
  function linksCard(g) {
    var rows = [], links = g.links || {};
    function row(mark, title, sub, ok, onOpen, key) {
      rows.push(el("div", { class: "k-card-row k-gl-link", "data-state": ok ? null : "dead" }, [el("span", { class: "k-tile", "aria-hidden": "true", text: mark }),
        el("div", { class: "k-gl-grow" }, [el("div", { class: "k-gl-strong k-gl-linktitle", text: title }), el("div", { class: "k-muted k-gl-small", text: sub })]),
        ok ? (onOpen ? el("button", { type: "button", class: "k-link", text: "›", "aria-label": "Open " + title, onclick: onOpen }) : null)
          : btn("Remove link", "k-btn--sm k-btn--quiet", function () { var l = Object.assign({}, links); delete l[key]; G.update(liveId(g), { links: l }); announce("Link removed"); redraw(); }, "goal.unlink")].filter(Boolean)));
    }
    if (isExam(g)) {
      var xa = examOf(g);
      if (xa) row("試", xa.title, (KOS.exams.tier(xa.tier) || {}).label + (xa.date ? " · " + dayLabel(xa.date) : "") + " · the goal ends on its date" + (g.params && g.params.by ? " unless sooner (" + dayLabel(g.params.by) + ")" : ""), true, function () { KOS.show("exams", xa.id); });
      else if (g.params && g.params.examGone) rows.push(el("div", { class: "k-card-row k-gl-link", "data-state": "dead" }, [el("span", { class: "k-tile", "aria-hidden": "true", text: "⊘" }),
        el("div", { class: "k-gl-grow" }, [el("div", { class: "k-gl-strong k-gl-linktitle", text: g.params.examGone.title || "The exam" }), el("div", { class: "k-muted k-gl-small", text: "Exam removed · unlinked · nothing was lost" })]),
        btn("Link to an exam", "k-btn--sm", function () { linkDialog(g); }, "goal.relink")]));
    }
    if (links.subject && !isExam(g)) row("学", { compsci: "Computer Science", maths: "Maths", it: "IT", code: "Code" }[links.subject] || (KOS.subjects ? KOS.subjects.name(links.subject) : links.subject), "Counts sessions in this subject", true, function () { KOS.show("subject", links.subject); });
    (links.refs || []).slice(0, 6).forEach(function (k) {
      var i = k.indexOf(":"), lab = KOS.spec && KOS.spec.label ? KOS.spec.label(k.slice(0, i), k.slice(i + 1)) : k;
      row("学", lab || k, "Topic · from the topic picker", true, function () { KOS.show("ref", { subject: k.slice(0, i), ref: k.slice(i + 1) }); });
    });
    if (links.assignmentId != null) {
      var a = KOS.assignments && KOS.assignments.get ? KOS.assignments.get(links.assignmentId) : null;
      row("課", a ? a.title : "An assignment", a ? "Assignment" + (a.due ? " · due " + dayLabel(a.due) : "") : "Assignment · deleted · the goal still counts", !!a, a ? function () { KOS.show("assignments"); } : null, "assignmentId");
    }
    if (links.pot) {
      var p = KOS.money && KOS.money.pot(links.pot);
      row("貯", p ? p.name + " pot" : "A pot", p ? "Pot · the goal reads its balance" : "Pot · closed · the goal has nothing to read", !!p, p ? function () { KOS.show("money", "pots"); } : null, "pot");
    }
    if (links.category) {
      var c = KOS.money && KOS.money.category(links.category);
      row("円", c ? c.name : "A category", c ? "Money category · its spend this month" : "Category · gone", !!c, function () { KOS.show("money", "budgets"); }, "category");
    }
    if (g.linkedEntryId || g.linkedSyncId) row(markOf(g), g._meta || "A title", "Title · Collection", !/no longer/.test(g._meta || ""), function () { KOS.show(g.module || "matrix"); });
    if (!rows.length) rows.push(el("p", { class: "k-muted k-gl-small", text: "Nothing linked; it counts from its own rule." }));
    return card([head("Linked", "what it counts and what it is for")].concat(rows), "", "goal.links");
  }
  function countedText(g) {
    var d = domainOf(g);
    if (!G.typeDef(g.type).auto) return "You keep this count yourself. Meeting it records one activity-only receipt and pays nothing.";
    if (g._displayOnly) return "Read from the Governor and shown only. Reaching it records nothing and pays nothing.";
    if (isExam(g)) return ({
      exam_grade: "Read from the exam's own attempts: the result once logged (or the best timed paper), against the boundaries for a grade.",
      exam_recall: "Read from the readiness model: FSRS's recall across the exam's scope on the morning of the exam, mark-weighted. Met when it holds on the date.",
      exam_topics_green: "Read from the exam's resolved scope: leaves at Green, or ticked in Pacing or started.",
      exam_papers_done: "Read from the exam's own attempts: timed papers with a mark, since the goal began.",
      exam_checklist: "Read from the exam's checklist: what you ticked and what the app verified."
    })[g.type] + " Meeting it records one activity-only receipt and pays nothing.";
    if (d === "study" || d === "productivity") return "Read from sessions already logged and paid by Focus and study. Reading this goal pays nothing again, and meeting it records one activity-only receipt.";
    if (d === "money") return "Read from Money's entries and pots. A goal never moves money, and meeting it pays nothing.";
    if (d === "code") return "Read from Code's evidence: first passes and proven retrievals in the ledger, never a seen answer.";
    if (SPACE.test(d)) return "Read from " + DOMAIN[d].label + "'s own entries in the ledger and its records. Reading this goal pays nothing again, and meeting it records one activity-only receipt.";
    if (g.type === "specific-title" || g.type === "finish-series") return "Read from the linked title as it stands. Nothing is written back to it.";
    return "Read from the Collection's own history since the goal began, never from the vault as it stands. Nothing is written back to a title.";
  }

  /* ================= 27k · a new goal (and editing one) ================= */
  function newGoal(preset) {
    if (preset) { goalDialog(null, preset); return; }
    var picked = null;
    var body = el("div", { class: "k-gl-new" });
    var ov;
    function next(seed) { ov.remove(); goalDialog(null, seed); }
    body.appendChild(el("div", { class: "k-field-label", text: "Start from one of these" }));
    body.appendChild(templGrid(null, function (t) { announce("Template chosen: " + t[1]); next(t[3]); }));
    body.appendChild(el("div", { class: "k-field-label", text: "Or choose a type" }));
    var groups = el("div", { class: "k-gl-types" });
    var examTypes = G.types({ domain: "study" }).filter(function (t) { return t.exam; });
    if (examTypes.length) {
      var anyExam = KOS.exams && KOS.exams.upcoming().some(function (a) { return a.tier !== "deadline"; });
      groups.appendChild(el("div", { class: "k-gl-typegroup", role: "group", "aria-label": "Exams", "data-ui": "goal.exam-types" }, [
        el("div", { class: "k-gl-typehead", text: "試 Exams" }),
        el("div", { class: "k-gl-typelist" }, examTypes.map(function (t) {
          return el("button", { type: "button", class: "k-gl-type", "data-ui": "goal.type", disabled: anyExam ? null : "", title: t.blurb || null,
            onclick: function () { next({ type: t.id }); }, text: t.label });
        }).concat(anyExam ? [] : [btn("Add an exam first", "k-btn--sm", function () { ov.remove(); KOS.show("exams", "timetable"); KOS.lazy.need("exams-pages").then(function () { KOS.examEditor(null, {}, function () { KOS.rerender(); }); }); }, "goal.add-exam")]))]));
    }
    DOMAIN_ORDER.concat(["manual"]).forEach(function (d) {
      var ts = d === "manual" ? [G.typeDef("custom-manual")] : G.types({ domain: d }).filter(function (t) { return t.id !== "custom-manual" && !t.exam; });
      if (!ts.length) return;
      groups.appendChild(el("div", { class: "k-gl-typegroup", role: "group", "aria-label": d === "manual" ? "Manual" : DOMAIN[d].label }, [
        el("div", { class: "k-gl-typehead", text: d === "manual" ? "✎ Manual" : DOMAIN[d].k + " " + DOMAIN[d].label }),
        el("div", { class: "k-gl-typelist" }, ts.map(function (t) {
          return el("button", { type: "button", class: "k-gl-type", "data-ui": "goal.type", onclick: function () { next({ type: t.id }); },
            text: t.label + (t.displayOnly ? " · shown only" : "") });
        }))]));
    });
    body.appendChild(groups);
    ov = dialogBox("New goal", "標", [body], [el("span"), btn("Cancel", "", function () { ov.remove(); })], "goal.new-dialog", "k-gl-dialog k-msheet--full");
  }
  function dialogBox(title, mark, body, foot, hook, cls, opts) {
    var overlay = el("div", { class: "k-dialog-overlay", "data-ui": "ui.dialog-overlay" });
    var t = el("h2", { class: "k-dialog-title", "data-ui": "ui.dialog-title", text: title });
    var box = el("div", { class: "k-dialog k-mn-dialog " + (cls || ""), "data-ui": "ui.dialog " + hook, role: "dialog" }, [
      el("div", { class: "k-dialog-head" }, [el("div", { class: "k-dialog-mark", lang: "ja", "aria-hidden": "true", text: mark }), el("div", { class: "k-mn-dialog-titles" }, [t]),
        el("button", { type: "button", class: "k-iconbtn", "data-ui": "ui.dialog-close", "aria-label": "Close", text: "✕", onclick: function () { overlay.remove(); } })]),
      el("div", { class: "k-mn-dialog-body" }, body),
      el("div", { class: "k-dialog-foot" }, foot)]);
    overlay.appendChild(box);
    overlay.close = function () { overlay.remove(); };
    U.openDialog(overlay, Object.assign({ labelledBy: t }, opts || {}));
    return overlay;
  }
  /* the second step: what to aim at, by when, how often */
  function goalDialog(existing, seed) {
    seed = seed || {};
    var g = existing || {};
    var typeId = g.type || seed.type || "custom-manual";
    var def = G.typeDef(typeId);
    var now = today();
    var isBlankManual = !existing && typeId === "custom-manual" && !seed.title;
    var title = input("text", existing ? g.title : (seed.title || (isBlankManual ? "" : def.label)), {
      maxlength: "160", "aria-label": "Title",
      placeholder: isBlankManual ? "What are you aiming for?" : null,
      required: isBlankManual ? "" : null
    });
    var unitIn = typeId === "custom-manual" ? input("text", (g.params && g.params.unit) || (seed.params && seed.params.unit) || "", {
      maxlength: "24", "aria-label": "Unit", "data-ui": "goal.unit", placeholder: "e.g. pages, chapters, runs"
    }) : null;
    var stepUnit = null;
    var money = def.unit === "£" || /^money-(spend|income|save|subs)/.test(typeId) || typeId === "spend-below";
    var targetIn = money ? U.amountField({ value: g.target != null ? Math.round(g.target * 100) : seed.target != null ? Math.round(seed.target * 100) : null, label: "Target" })
      : null;
    var countIn = money ? null : input("number", String(g.target || seed.target || 1), { min: "0", step: def.unit === "hours" ? "0.5" : "1", class: "k-input k-gl-num", "aria-label": "Target" });
    var repeat = g.repeat || seed.repeat || "";
    var weekFrom = g.weekFrom || "monday";
    var start = input("date", g.startDate || seed.startDate || now, { "aria-label": "Starts" });
    var monthEnd = G.monthEndISO();
    var weekendSat = addDays(now, (6 - parse(now).getDay() + 7) % 7);
    if (seed.weekend) start.value = weekendSat;
    var deadline = input("date", g.deadline || (seed.deadline === "month" ? monthEnd : seed.weekend ? addDays(weekendSat, 1) : /^\d{4}-\d{2}-\d{2}$/.test(String(seed.deadline || "")) ? seed.deadline : ""), { "aria-label": "Deadline" });
    var milestones = (g.milestones || []).slice();
    var links = Object.assign({}, seed.links || {}, g.links || {});
    var err = el("p", { class: "k-field-error", role: "alert", hidden: "" });
    var hint = el("p", { class: "k-gl-hint k-gl-small" });
    var form = el("div", { class: "k-gl-form" });
    var picker = null, extra = {};
    /* an exam goal (29v): the exam, the aim, and an optional earlier "By" */
    var xs = { examId: links.examId || seed.examId || null, params: Object.assign({}, g.params || {}, seed.params || {}), titled: !!existing };
    if (def.exam && !xs.examId) { var first = examChoices(typeId, null)[0]; xs.examId = first ? first.id : null; }
    var byIn = input("date", xs.params.by || "", { "aria-label": "By" });
    if (def.exam && !existing && seed.target == null) countIn.value = String({ exam_grade: 70, exam_recall: 90, exam_topics_green: 10, exam_papers_done: 4, exam_checklist: 1 }[typeId] || 1);
    title.addEventListener("input", function () { xs.titled = true; title.removeAttribute("aria-invalid"); if (!err.hidden) err.hidden = true; });
    function autoTitle() {
      if (xs.titled || !def.exam) return;
      var a = KOS.exams.get(xs.examId), t = +countIn.value || 0;
      if (!a) return;
      title.value = typeId === "exam_grade" ? a.title + (xs.params.grade ? " at " + xs.params.grade : " ≥ " + t + "%")
        : typeId === "exam_recall" ? a.title + " projected recall ≥ " + t + "%"
        : typeId === "exam_topics_green" ? (xs.params.all ? "All of " : U.plural(t, "topic") + " ") + (xs.params.basis === "covered" ? "covered" : "Green") + " for " + a.title
        : typeId === "exam_papers_done" ? U.plural(t, "marked paper") + " before " + a.title : "Pre-exam checklist: " + a.title;
    }
    function drawExam() {
      var list = examChoices(typeId, xs.examId);
      if (!list.length) { form.appendChild(el("p", { class: "k-muted k-gl-small", text: "No exam this goal can follow is coming up. Add one in Exams first." })); return; }
      var a = KOS.exams.get(xs.examId) || list[0];
      xs.examId = a.id;
      var upIds = {};
      KOS.exams.upcoming().forEach(function (x) { upIds[x.id] = 1; });
      var sel = select(list.map(function (x) {
        return [x.id, x.title + (x.date ? " · " + dayLabel(x.date) : "") + (upIds[x.id] ? "" : " · passed")];
      }), a.id, { "aria-label": "Exam", "data-ui": "goal.exam" });
      sel.addEventListener("change", function () { xs.examId = sel.value; autoTitle(); draw(); });
      var row = [field("Exam", sel)];
      if (typeId === "exam_grade") {
        var gs = KOS.goalsExams.grades(a);
        if (xs.params.grade && gs.indexOf(xs.params.grade) === -1) delete xs.params.grade;
        form.appendChild(field("Measured from", seg([["result", "The result"], ["best", "Best timed paper"]], xs.params.basis === "best" ? "best" : "result",
          function (v) { xs.params.basis = v; draw(); }, "Measured from", "k-seg--fill")));
        if (gs.length) {
          var gsel = select([["", "A percentage"]].concat(gs.map(function (x) { return [x, "Grade " + x + " (about " + KOS.goalsExams.gradeCut(a, x) + "%)"]; })), xs.params.grade || "", { "aria-label": "Aim" });
          gsel.addEventListener("change", function () { if (gsel.value) xs.params.grade = gsel.value; else delete xs.params.grade; autoTitle(); draw(); });
          row.push(field("Aim at", gsel));
        }
      }
      if (typeId === "exam_topics_green") {
        form.appendChild(field("Counts a topic", seg([["green", "Green"], ["covered", "Covered in Pacing"]], xs.params.basis === "covered" ? "covered" : "green",
          function (v) { xs.params.basis = v; autoTitle(); draw(); }, "Counts a topic", "k-seg--fill")));
        var allBox = el("input", { type: "checkbox", class: "k-box", "aria-label": "All of the scope" });
        allBox.checked = !!xs.params.all;
        allBox.addEventListener("change", function () { xs.params.all = allBox.checked; autoTitle(); draw(); });
        form.appendChild(el("label", { class: "k-check" }, [allBox, el("span", { text: "All of the scope (" + U.plural(KOS.exams.leaves(a).length, "leaf", "leaves") + ")" })]));
      }
      var needsTarget = typeId !== "exam_checklist" && !(typeId === "exam_grade" && xs.params.grade) && !(typeId === "exam_topics_green" && xs.params.all);
      if (needsTarget) row.push(field("At least", el("div", { class: "k-gl-stepper" }, [countIn, el("span", { class: "k-muted k-gl-small", text: def.unit === "%" ? "%" : def.unit })])));
      byIn.max = a.date || "";
      row.push(field("By · optional", byIn));
      form.appendChild(el("div", { class: "k-gl-tworow k-gl-examrow" }, row));
      form.appendChild(el("p", { class: "k-field-hint", text: "Ends on the exam's date (" + (a.date ? dayLabel(a.date) : "not set") + ") unless you pick an earlier one, and follows it if the exam moves." }));
    }
    function examLine() {
      var a = KOS.exams.get(xs.examId);
      hint.textContent = "";
      if (!a) return;
      var tmp = G.normalise({ type: typeId, target: +countIn.value || 1, links: { examId: a.id }, params: xs.params, startDate: now });
      def.measure(tmp, { from: now, to: byIn.value || a.date || now, today: now, stats: function (d) { d({}); } }, function (m) {
        if (!m || m.current == null) { hint.textContent = m && m.meta ? m.meta + "." : ""; return; }
        var t = m.target != null ? m.target : +countIn.value || 0, end = byIn.value || a.date;
        var text = "Now " + (def.unit === "%" ? m.current + "%" : m.current + " of " + word({ _unit: def.unit }, t)) + ".";
        if (typeId === "exam_recall" && end && t > m.current) {
          var days = Math.max(1, between(now, end)), nextWk = Math.round(m.current + (t - m.current) * Math.min(1, 7 / days));
          text += " On the straight line to " + t + "% by " + shortDate(end) + " it should read " + nextWk + "% next week.";
        } else if (typeId === "exam_grade" && xs.params.grade) text += " " + xs.params.grade + " needs about " + t + "% on this paper.";
        else if (typeId === "exam_papers_done" && end && t > m.current) {
          var everyP = Math.max(1, Math.round(between(now, end) / (t - m.current)));
          text += everyP === 1 ? " About one a day gets you there." : " One about every " + everyP + " days gets you there.";
        }
        hint.textContent = text;
      });
    }
    function draw() {
      form.textContent = "";
      form.appendChild(field("Title", title));
      if (def.exam) { drawExam(); autoTitle(); form.appendChild(hint); form.appendChild(err); examLine(); return; }
      /* the source: a subject, topics, a pot, a category, a capstone, a title */
      if (typeId === "custom-manual") {
        extra.domain = select(DOMAIN_ORDER.map(function (d) { return [d, (DOMAIN[d] || { label: d }).label]; }), g.domain || seed.domain || "personal", { "aria-label": "Domain", "data-ui": "goal.domain-pick" });
        form.appendChild(el("div", { class: "k-mn-two" }, [field("Domain", extra.domain), field("Unit · optional", unitIn, "Leave blank to count in steps.")]));
      }
      if (def.fields.subject) {
        extra.subject = select([["", "All subjects"]].concat(KOS.subjects.ids(def.fields.subject === "exam" ? "exam" : null).map(function (s) { return [s, KOS.subjects.name(s)]; })), links.subject || "", { "aria-label": "Subject" });
        extra.subject.addEventListener("change", function () { links.subject = extra.subject.value || undefined; if (picker) picker.refresh(); });
        form.appendChild(field("Subject", extra.subject));
      }
      if (def.fields.refs && KOS.topicPicker) {
        picker = KOS.topicPicker({ value: links.refs || [], label: "Which topics", subject: function () { return links.subject || null; }, onChange: function (v) { links.refs = v; } });
        form.appendChild(el("div", {}, [picker.el, el("span", { class: "k-field-hint", text: "The shared topic picker; a paper or unit pick counts its leaves." })]));
      }
      /* GO-24: a goal counted from a baseline takes a new one when what it reads changes */
      if (existing && def.onCreate && (def.fields.subject || def.fields.refs))
        form.appendChild(el("p", { class: "k-field-hint", "data-ui": "goal.rebase-note", text: "Change the subject or topics and it counts from now: what is already Green there is the new starting point." }));
      if (def.fields.pot && KOS.money) {
        var ps = KOS.money.pots();
        extra.pot = select(ps.map(function (p) { return [p.id, p.name + (p.target ? " · target " + KOS.money.format(p.target) : "")]; }), links.pot || (ps[0] || {}).id, { "aria-label": "Pot" });
        extra.pot.addEventListener("change", function () { links.pot = extra.pot.value; });
        if (!links.pot && ps[0]) links.pot = ps[0].id;
        form.appendChild(ps.length ? field("From the pot", extra.pot, "The goal reads the pot; it never moves money.") : el("p", { class: "k-muted k-gl-small", text: "Make a pot in Money › Pots first; the goal reads it." }));
      }
      if (def.fields.category && KOS.money) {
        extra.category = select([["", typeId === "money-income" ? "All income" : "All spending"]].concat(KOS.money.categories({ kind: typeId === "money-income" ? "in" : "out" }).map(function (c) { return [c.id, c.name]; })), links.category || "", { "aria-label": "Category" });
        extra.category.addEventListener("change", function () { links.category = extra.category.value || undefined; });
        form.appendChild(field("Category", extra.category));
      }
      if (def.fields.capstone && window.KOS_CODE && KOS_CODE.CAPSTONES) {
        extra.capstone = select(Object.keys(KOS_CODE.CAPSTONES).map(function (k) { return [k, (KOS_CODE.CAPSTONES[k].title || k)]; }), links.capstone || "", { "aria-label": "Capstone" });
        extra.capstone.addEventListener("change", function () { links.capstone = extra.capstone.value; });
        if (!links.capstone) links.capstone = extra.capstone.value;
        form.appendChild(field("Capstone", extra.capstone));
      }
      if (def.fields.module) {
        extra.module = select(G.MODULES.map(function (m) { return [m.id, m.label]; }), g.module || "", { "aria-label": "Media" });
        form.appendChild(field("Media", extra.module));
      }
      if (def.fields.linked) {
        /* GO-29: a goal linked by syncId opens on this device's row for it */
        extra.linked = g.linkedSyncId ? titlePicker(null, g) : titlePicker(g.linkedEntryId != null ? g.linkedEntryId : seed.linkedEntryId);
        form.appendChild(extra.linked.node);
      }
      if (def.fields.filter) {
        extra.filterKind = select([["list", "Custom list"], ["tag", "Tag"], ["genre", "Genre"]], g.filterKind || "list", { "aria-label": "Filter" });
        extra.filterValue = input("text", g.filterValue || "", { "aria-label": "Value" });
        form.appendChild(el("div", { class: "k-mn-two" }, [field("Filter", extra.filterKind), field("Value", extra.filterValue)]));
      }
      /* GO-06, GO-07: the routine and habit goals name WHICH one. The habit
         list came from the store frozen at the move into Routines (so a habit
         made since could not be picked), and the two routine types had no
         picker at all ("No routine linked" forever). Both now list Routines'
         own records and save `params.routine`; a goal saved before keeps
         reading its `habit` through KOS.routines.resolve. */
      var R = KOS.routines;
      if ((typeId === "habit-streak" || typeId === "routine-days" || typeId === "routine-streak") && R && R.all) {
        var habitsOnly = typeId === "habit-streak";
        var rs = R.all().filter(function (r) { return !habitsOnly || r.kind === "habit" || r.legacyHabit != null; })
          .map(function (r) { return [r.id, r.name]; });
        var p0 = Object.assign({}, seed.params || {}, g.params || {}), cur = p0.routine || p0.habit;
        var curR = cur != null && R.resolve ? R.resolve(cur) : null;
        extra.routine = select(rs, curR ? curR.id : (rs[0] || [])[0], { "aria-label": habitsOnly ? "Habit" : "Routine", "data-ui": "goals.routine-pick" });
        form.appendChild(field(habitsOnly ? "Habit" : "Routine", rs.length ? extra.routine
          : el("span", { class: "k-muted", text: habitsOnly ? "No habits yet — add one in Routines." : "No routines yet — make one in Routines." })));
      }
      if (typeId === "gov-gold" && KOS.governor && KOS.governor.catalog) {
        var SHOP_KIND = {
          lab: "Lab", theme: "Theme", seal: "Seal", frame: "Frame",
          shelfskin: "Shelf", shrinestyle: "Shrine card", banner: "Banner",
          outfit: "Outfit", scene: "Scene", hall: "Hall", finish: "Finish",
          avatar: "Avatar", paper: "Paper", penset: "Pen set", unlock: "Unlock"
        };
        var curItem = xs.params.item || "";
        var items = KOS.governor.catalog().filter(function (c) {
          return c.price > 0 && !c.retired && (!KOS.governor.owns(c.id) || c.id === curItem);
        });
        var opts = [["", "Any amount"]].concat(items.map(function (c) {
          var k = SHOP_KIND[c.kind] || c.kind || "";
          return [c.id, c.name + (k ? " · " + k : "") + " · " + U.num(c.price) + " gold"];
        }));
        extra.shopItem = select(opts, curItem, { "aria-label": "Shop item", "data-ui": "goal.shop-item" });
        extra.shopItem.addEventListener("change", function () {
          if (extra.shopItem.value) {
            xs.params.item = extra.shopItem.value;
            var chosen = KOS.governor.item(extra.shopItem.value);
            if (chosen && countIn) { countIn.value = String(chosen.price); if (!xs.titled) title.value = "Save gold for " + chosen.name; }
          } else {
            delete xs.params.item;
          }
          draw();
        });
        form.appendChild(field("Shop item", extra.shopItem, "Target follows the item's price. Reaching it never buys on its own."));
      }
      /* how much */
      stepUnit = money ? null : el("span", { class: "k-muted k-gl-small" });
      var target = money ? targetIn.node : el("div", { class: "k-gl-stepper" }, [
        el("button", { type: "button", class: "k-iconbtn", "aria-label": "Less", text: "−", onclick: function () { countIn.value = Math.max(0, (+countIn.value || 0) - 1); line(); } }),
        countIn, el("button", { type: "button", class: "k-iconbtn", "aria-label": "More", text: "＋", onclick: function () { countIn.value = (+countIn.value || 0) + 1; line(); } }),
        stepUnit]);
      /* GO-38: a title goal is judged against the title's own total, so
         no Target is offered that the measure would ignore */
      var chosenItem = typeId === "gov-gold" && xs.params.item && KOS.governor && KOS.governor.item ? KOS.governor.item(xs.params.item) : null;
      var targetField = def.fields.linked ? field("Target", el("span", { class: "k-muted", "data-ui": "goal.target-follows", text: "The title's own total" }))
        : chosenItem ? field("Target", el("span", { class: "k-muted", "data-ui": "goal.target-follows", text: U.num(chosenItem.price) + " gold · follows item price" }))
        : field(def.direction === "under" ? "Stay under" : "Target", target);
      form.appendChild(targetField);
      if (def.repeat) form.appendChild(field("Repeats", seg([["", "Once"], ["week", "Every week"], ["month", "Every month"]], repeat, function (v) { repeat = v; draw(); }, "Repeats", "k-seg--fill")));
      var startDay = parse(start.value || now).getDay();
      if (repeat === "week" && startDay !== 1) form.appendChild(field("The week runs", seg([["start", "From the day it starts · " + DAY3[startDay] + "–" + DAY3[(startDay + 6) % 7]], ["monday", "Monday to Sunday"]], weekFrom, function (v) { weekFrom = v; draw(); }, "The week runs", "k-seg--fill k-gl-weekseg")));
      /* GO-04: a new period grid re-reads the history on it */
      /* GO-31: so does a week run from the day it starts, when Starts moves
         to another weekday (the periods that ended before it are kept) */
      var moved = repeat === "week" && weekFrom === "start" && existing && existing.weekFrom === "start" && existing.startDate && start.value &&
        parse(start.value).getDay() !== parse(existing.startDate).getDay();
      if (existing && existing.repeat && repeat && (moved || repeat !== existing.repeat || (repeat === "week" && (weekFrom === "start") !== (existing.weekFrom === "start"))))
        form.appendChild(el("p", { class: "k-field-hint", "data-ui": "goal.grid-note", text: "The history restarts on the new " + (repeat === "week" ? "weeks" : "months") + ": every period since it began is read again from what you recorded." }));
      form.appendChild(el("div", { class: "k-mn-two" }, [field("Starts", start), repeat ? null : field("Deadline · optional", deadline)].filter(Boolean)));
      /* milestones */
      var msHost = el("div", { class: "k-gl-inline" });
      milestones.sort(function (a, b) { return a - b; }).forEach(function (m, i) {
        msHost.appendChild(el("span", { class: "k-chip", "data-tone": "muted" }, [String(m), el("button", { type: "button", class: "k-tp-x", "aria-label": "Remove milestone " + m, text: "✕", onclick: function () { milestones.splice(i, 1); draw(); } })]));
      });
      var msIn = input("number", "", { min: "0", class: "k-input k-gl-msin", "aria-label": "Add a milestone", placeholder: "Add a milestone" });
      msIn.addEventListener("keydown", function (e) { if (e.key === "Enter" && +msIn.value > 0) { e.preventDefault(); milestones.push(+msIn.value); draw(); } });
      msHost.appendChild(msIn);
      msHost.appendChild(btn("Add", "k-btn--sm k-btn--quiet", function () { if (+msIn.value > 0) { milestones.push(+msIn.value); draw(); } }));
      if (def.direction === "reach" && !def.displayOnly) form.appendChild(field("Milestones · optional", msHost));
      form.appendChild(hint);
      form.appendChild(err);
      line();
    }
    function formUnit() {
      return typeId === "custom-manual" ? ((unitIn && unitIn.value.trim()) || "steps") : (def.unit || "");
    }
    function targetValue() { return money ? (targetIn.value() == null ? null : targetIn.value() / 100) : +countIn.value; }
    function line() {
      if (def.exam) { autoTitle(); examLine(); return; }
      var t = targetValue(), end = repeat ? null : deadline.value, s = start.value || now, u = formUnit();
      if (stepUnit) {
        if (u === "%") stepUnit.textContent = "%";
        else if (u === "hours") stepUnit.textContent = t === 1 ? "hour" : "hours";
        else if (u && u !== "£") { var sf = unitForms(u); stepUnit.textContent = t === 1 ? sf[0] : sf[1]; }
        else stepUnit.textContent = "";
      }
      hint.textContent = "";
      if (def.displayOnly) { hint.textContent = "Shown only. Reaching it records nothing and pays nothing."; return; }
      if (def.direction === "under") { hint.textContent = "A stay-under goal has no line: it is Under while under and Over once over."; return; }
      if (!t) return;
      var span = repeat === "week" ? 7 : repeat === "month" ? 30 : end ? between(s, end) + 1 : null;
      if (span && u === "%") hint.textContent = "Judged over the whole period, so there is no daily pace.";
      else if (span && t) {
        var rateText;
        if (money && KOS.money && KOS.money.formatShown) {
          rateText = "About " + KOS.money.formatShown(Math.round(t / span * 100)) + " a day";
        } else if (t >= span) {
          var per = Math.round(t / span * 10) / 10;
          var pf = u ? (u === "hours" ? ["hour", "hours"] : unitForms(u)) : null;
          rateText = "About " + per + (pf ? " " + (per === 1 ? pf[0] : pf[1]) : "") + " a day";
        } else {
          var everyDays = Math.round(span / t);
          var one = u ? (u === "hours" ? "hour" : unitForms(u)[0]) : "one";
          rateText = everyDays === 1 ? "The line: about one a day" : "About 1 " + one + " every " + everyDays + " days";
        }
        var running = s < now;
        hint.textContent = rateText + "." + (running ? "" : " Pace shows once a day has passed.");
      }
      else hint.textContent = "No deadline, so no pace: the figure is shown as it grows.";
    }
    if (countIn) countIn.addEventListener("input", line);
    if (unitIn) unitIn.addEventListener("input", line);
    deadline.addEventListener("change", line);
    byIn.addEventListener("change", line);
    start.addEventListener("change", function () { if (repeat === "week") draw(); else line(); });
    draw();
    function saveExam() {
      var a = KOS.exams.get(xs.examId);
      if (!a) { err.hidden = false; err.textContent = "✕ Choose the exam it follows"; return; }
      if (!title.value.trim()) { err.hidden = false; err.textContent = "✕ Give the goal a title"; title.focus(); return; }
      var params = Object.assign({}, xs.params);
      if (byIn.value && a.date && byIn.value < a.date) params.by = byIn.value; else delete params.by;
      if (typeId === "exam_grade" && !params.basis) params.basis = "result";
      if (typeId === "exam_topics_green" && !params.basis) params.basis = "green";
      var t = +countIn.value;
      if (typeId === "exam_grade" && params.grade) t = KOS.goalsExams.gradeCut(a, params.grade) || 1;
      if (typeId === "exam_topics_green" && params.all) t = KOS.exams.leaves(a).length || 1;
      if (typeId === "exam_checklist") t = KOS.exams.checklist(a).length || 1;
      if (!(t > 0)) { err.hidden = false; err.textContent = "✕ The target must be above 0"; return; }
      var l = Object.assign({}, links, { examId: a.id });
      if (a.subject) l.subject = a.subject;
      var fields = { title: title.value.trim(), type: typeId, target: t, links: l, params: params, deadline: params.by || a.date || null, milestones: [] };
      var saved = existing ? G.update(existing.id, fields) : G.add(fields);
      ov.remove();
      announce(existing ? "Goal saved · " + saved.title : "Goal added: " + saved.title + (saved.deadline ? " by " + shortDate(saved.deadline) : ""));
      KOS.show("goals", { id: saved.id });
    }
    function save() {
      if (def.exam) { saveExam(); return; }
      var t = targetValue();
      if (!title.value.trim()) { err.hidden = false; err.textContent = "✕ Give the goal a title"; title.setAttribute("aria-invalid", "true"); title.focus(); return; }
      if (!(t > 0) && !(def.direction === "under" && t === 0)) { err.hidden = false; err.textContent = "✕ The target must be above 0"; return; }
      if (!repeat && deadline.value && start.value && deadline.value < start.value) { err.hidden = false; err.textContent = "✕ The deadline is before the start"; return; }
      if (def.fields.pot && !links.pot) { err.hidden = false; err.textContent = "✕ Choose a pot"; return; }
      var fields = { title: title.value.trim(), type: typeId, target: t, repeat: repeat || null, weekFrom: repeat === "week" && parse(start.value || now).getDay() !== 1 ? weekFrom : null,
        startDate: start.value || now, deadline: repeat ? null : (deadline.value || null), milestones: milestones, links: links,
        params: Object.assign({}, seed.params || {}, g.params || {}) };
      if (unitIn) {
        var uv = unitIn.value.trim().slice(0, 24);
        if (uv) fields.params.unit = uv; else delete fields.params.unit;
      }
      if (extra.domain) fields.domain = extra.domain.value || "personal";
      if (extra.module) fields.module = extra.module.value || null;
      if (extra.linked) fields.linkedEntryId = extra.linked.value ? Number(extra.linked.value) : null;
      if (extra.filterKind) { fields.filterKind = extra.filterKind.value; fields.filterValue = extra.filterValue.value; }
      if (extra.shopItem) {
        if (extra.shopItem.value) {
          fields.params.item = extra.shopItem.value;
          var chosenSave = KOS.governor && KOS.governor.item && KOS.governor.item(extra.shopItem.value);
          if (chosenSave) fields.target = chosenSave.price;
        } else delete fields.params.item;
      }
      if (extra.routine) {
        if (!extra.routine.value) { err.hidden = false; err.textContent = typeId === "habit-streak" ? "✕ Choose a habit" : "✕ Choose a routine"; return; }
        fields.params.routine = extra.routine.value;
        delete fields.params.habit;
      }
      if (def.fields.linked && !fields.linkedEntryId) { err.hidden = false; err.textContent = "✕ Choose the title this goal follows"; return; }
      var saved = existing ? G.update(existing.id, fields) : G.add(fields);
      ov.remove();
      announce("Goal saved · " + saved.title);
      KOS.show("goals", { id: saved.id });
    }
    var ov = dialogBox(existing ? "Edit goal" : (seed.title || def.label), DOMAIN[def.domain] ? DOMAIN[def.domain].k.replace("C#", "碼") : "標", [form],
      [existing ? el("span") : btn("Back", "k-btn--quiet", function () { ov.remove(); newGoal(); }, "goal.back"),
        btn("Cancel", "", function () { ov.remove(); }), btn("Save goal", "k-btn--primary", save, "goal.save")], "goal.editor", "k-gl-dialog--form k-msheet--full",
      isBlankManual ? { initialFocus: title } : null);
  }
  /* the old entry point other pages and tests call */
  KOS.goalEditor = function (existing) { if (existing) goalDialog(existing); else newGoal(); };
  Object.assign(KOS.goalsUI, { newGoal: newGoal, goalDialog: goalDialog, actionFor: actionFor, nextStep: nextStep });
})();

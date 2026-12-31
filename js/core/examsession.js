/* Kurenai OS — core/examsession.js · KOS.examSession
   One exam, reworked (docs/exams-rework-plan.md §4–§5, §8.5; design turns
   45–47). Everything here is a PURE READ over the records other modules
   own — the assessment (KOS.exams), the cards (KOS.srs), the question
   histories (KOS.questions), RAG (KOS.rag), the logged attempts
   (KOS.tracker) and the authored papers (KOS.examPaper) — except the few
   writes a click makes, each named below.

     SECTIONS          the exam's eight sections, in sidebar order
     topics(a)         the scope as a checklist (45d): one row per topic
     questions(a)      the scope's exam questions, each with its history
     today(a)          today's session (45c), COMPUTED, never stored:
                       due cards, redo items, the weakest topic's next step,
                       a paper on paper days, at most two targets
     strip(a)          Coverage · Recall · Practice · Calibration: a figure,
                       or the action that fills it — never "not enough"
     marks(a)          each section's progress mark for the sidebar
     chapters(a)       Revise's chapters, in order (46a)
     schedule(a)       the days to the exam with the sessions placed (45f)
     plan(a)           the same as it was sent to Pacing, with its ticks,
                       until the exam's date, hours or scope change
     targets(aid)      the exam's targets (47h) and their evidence

   Writes, each from a click and never from a render:
     start / pause / skip     the running step (per device, state.ui)
     markRead                 a chapter read (per device, state.ui, §9.5)
     setRag                   a topic's confidence (through KOS.rag)
     sendSchedule             the plan's personal Pacing rows, tagged
                              exam:<id> (invariant 126's one write)
     tickRows                 a sent row ticked when its session is done here
     addTarget / closeTarget  state.exams.targets (synced)

   Zero Governor traffic (invariant 129).                                 */
(function () {
  "use strict";
  window.KOS = window.KOS || {};
  var SECTIONS = [
    ["today", "今", "Today"], ["plan", "計", "Plan"], ["topics", "項", "Topics"], ["revise", "読", "Revise"],
    ["questions", "問", "Questions"], ["papers", "紙", "Papers"], ["review", "省", "Review"], ["day", "当", "On the day"]];
  var COMMANDS = ["Identify", "State", "Define", "Give", "Name", "Outline", "Describe", "Explain", "Analyse", "Discuss", "Evaluate",
    "Justify", "Compare", "Assess", "Calculate", "Find", "Show", "Prove", "Write", "Draw", "Complete", "Suggest", "Sketch", "Solve"];

  function E() { return KOS.exams; }
  function today() { return KOS.srs.todayISO(); }
  function addDays(d, n) { return KOS.srs.addDays(d, n); }
  function between(a, b) { return KOS.srs.daysBetween(a, b); }
  function ui() { return KOS.store.state.ui; }
  function uiMap(k) { var u = ui(); return u[k] && typeof u[k] === "object" ? u[k] : {}; }
  function setUi(k, fn) { var u = ui(); u[k] = u[k] && typeof u[k] === "object" ? u[k] : {}; fn(u[k]); KOS.store.save(); }
  function rid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function dowOf(iso) { var p = iso.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]).getDay(); }

  /* ---------------- topics (45d) ----------------
     The scope's picks, expanded to the grain a school's checklist uses: a
     paper becomes its units, IT's units their leaves (F201's 2.6 is a
     topic), anything holding more than twelve leaves its children. A leaf
     the scope holds that no pick reaches (a Pacing rule) is a topic of its
     own. */
  function expand(sid, ref, out, seen, held) {
    var n = KOS.spec.node(sid, ref);
    if (!n) return;
    var kids = KOS.spec.children(sid, ref) || [];
    var split = n.level !== "leaf" && kids.length && (n.level === "paper" || sid === "it" || n.leafCount > 12);
    if (split) { kids.forEach(function (c) { expand(sid, c.ref, out, seen, held); }); return; }
    var key = sid + ":" + n.ref;
    if (seen[key]) return;
    var ls = KOS.spec.resolve([key]).filter(function (k) { return held[k]; });
    if (!ls.length) return;
    seen[key] = true;
    ls.forEach(function (k) { seen[k] = true; });
    /* IT's refs carry their unit (F201.2.6); inside one unit's exam the
       unit is said once, in the header, and a row reads 2.6 (45d) */
    var short = sid === "it" ? n.ref.replace(/^F\d{3}\./, "") : n.ref;
    out.push({ key: key, sid: sid, ref: n.ref, short: short, title: n.title, leaves: ls });
  }
  var PAPER_CACHE = {};
  function paperOfLeaf(k) {
    var p = KOS.spec.parse(k);
    if (!p) return null;
    if (!PAPER_CACHE[p.subject]) {
      var m = {};
      (KOS.spec.papers(p.subject) || []).forEach(function (pp) {
        KOS.spec.resolve([p.subject + ":" + pp.ref]).forEach(function (x) { if (!m[x]) m[x] = pp.ref; });
      });
      PAPER_CACHE[p.subject] = m;
    }
    return PAPER_CACHE[p.subject][k] || null;
  }
  /* "Papers 1 and 2"; a paper in named sections keeps their names */
  function papersLabel(list) {
    var n = list.map(paperShort), num = n.every(function (p) { return /^P\d+$/.test(p || ""); });
    return num ? "Papers " + n.map(function (p) { return p.slice(1); }).join(" and ") : n.filter(Boolean).join(" and ");
  }
  function paperShort(ref) { var m = /(\d+)$/.exec(String(ref || "")); return m ? "P" + m[1] : ref ? String(ref) : null; }

  /* the scope's topics, their rows' facts; memoised for one render's
     worth of reads (AP-18) */
  var memo = { at: 0, key: "", v: null };
  function topics(a, now) {
    if (!a || !a.scope) return [];
    now = now || today();
    var key = a.id + "|" + a.updatedAt + "|" + now;
    if (memo.key === key && Date.now() - memo.at < 1500) return memo.v;
    var held = {}, out = [], seen = {};
    E().leaves(a, now).forEach(function (k) { held[k] = true; });
    (a.scope.include || []).forEach(function (pick) {
      var p = KOS.spec.parse(pick);
      if (p) expand(p.subject, p.ref, out, seen, held);
    });
    Object.keys(held).forEach(function (k) {
      if (seen[k]) return;
      var p = KOS.spec.parse(k);
      if (p) expand(p.subject, p.ref, out, seen, held);
    });
    var qs = questions(a, out), pm = markedQuestions(a);
    out.forEach(function (t) {
      var mem = { cards: 0, rated: 0, sum: 0, due: 0, last: null };
      t.leaves.forEach(function (k) {
        var p = KOS.spec.parse(k);
        KOS.srs.cardsFor(p.subject, p.ref).forEach(function (c) {
          var m = KOS.srs.peek(c.key);
          mem.cards++;
          if (m && m.due && m.due <= now && !m.leech) mem.due++;
          if (m && m.last && (!mem.last || m.last > mem.last)) mem.last = m.last;
        });
        var tm = KOS.srs.topicMemory(p.subject, p.ref, now);
        if (tm.recall != null) { mem.sum += tm.recall * tm.rated; mem.rated += tm.rated; }
      });
      var rag = KOS.rag ? KOS.rag.effective(t.sid, t.ref) : null;
      if (rag && !rag.band && t.leaves.length > 1) {
        /* a topic over several leaves reads its worst rated leaf */
        var order = { r: 0, a: 1, g: 2 };
        t.leaves.forEach(function (k) {
          var p = KOS.spec.parse(k), e = KOS.rag.effective(p.subject, p.ref);
          if (e.band && (!rag.band || order[e.band] < order[rag.band])) rag = { band: e.band, source: e.source, manual: null };
        });
      }
      var mine = qs.filter(function (q) { return t.leaves.indexOf(q.leaf) !== -1; });
      var best = null, last = mem.last, tried = 0, todayN = 0;
      mine.forEach(function (q) {
        var onDay = false;
        if (q.tries.length) tried++;
        q.tries.forEach(function (x) {
          if (x.max && (!best || x.got / x.max > best.got / best.max)) best = { got: x.got, max: x.max, d: x.d };
          if (x.d && (!last || x.d > last)) last = x.d;
          if (x.d === now) onDay = true;
        });
        /* questions tried today, each once however often it was tried (7) */
        if (onDay) todayN++;
      });
      /* a marked paper's questions on this topic are practice too (756):
         the paper's own marks, said to be the paper's */
      paperMarks(t, pm).forEach(function (x) {
        if (!best || x.got / x.max > best.got / best.max) best = { got: x.got, max: x.max, d: x.d, from: "paper", paper: x.paper, q: x.q };
        if (x.d && (!last || x.d > last)) last = x.d;
      });
      t.paper = paperOfLeaf(t.leaves[0]);
      t.rag = rag && rag.band ? rag.band : null;
      t.ragManual = rag ? rag.manual || null : null;
      t.cards = mem.cards; t.due = mem.due;
      t.recall = mem.rated ? mem.sum / mem.rated : null;
      t.best = best; t.last = last;
      t.qn = mine.length; t.tried = tried; t.today = todayN;
    });
    memo = { at: Date.now(), key: key, v: out };
    /* one render's reads only: an answer, a tick or a marked paper in the
       next click must be seen by the page it opens (7, 739) */
    setTimeout(function () { memo.key = ""; }, 0);
    return out;
  }
  /* every question marked on a logged paper of this exam's subject, with the
     leaves it was tagged to. A tag wider than a topic (a whole paper) names
     no topic, so it counts for none. */
  function markedQuestions(a) {
    var out = [];
    (KOS.tracker ? KOS.tracker.all() : []).forEach(function (e) {
      if (a.subject && e.subject && e.subject !== a.subject) return;
      (e.questions || []).forEach(function (q) {
        if (q.got == null || !(q.max > 0) || !(q.refs || []).length) return;
        out.push({ got: q.got, max: q.max, d: e.date, paper: e.paper || e.topic || "", q: q.q, refs: q.refs });
      });
    });
    return out;
  }
  /* the topics one exam's logged marks were lost on, most first (11) */
  function lostTopics(a) {
    var att = E().attemptsFor(a), list = [];
    att.forEach(function (e) { (e.questions || []).forEach(function (q) { if (q.got != null && q.max > 0 && (q.refs || []).length) list.push({ got: q.got, max: q.max, refs: q.refs }); }); });
    return topics(a).map(function (t) {
      var m = paperMarks(t, list), max = m.reduce(function (s, x) { return s + x.max; }, 0), got = m.reduce(function (s, x) { return s + x.got; }, 0);
      return { topic: t, got: got, max: max, lost: max - got };
    }).filter(function (x) { return x.lost > 0; }).sort(function (x, y) { return y.lost - x.lost; });
  }
  function paperMarks(t, list) {
    return list.filter(function (x) {
      return x.refs.some(function (r) {
        var ls = KOS.spec.resolve([r]);
        return ls.length && ls.every(function (k) { return t.leaves.indexOf(k) !== -1; });
      });
    });
  }
  /* the papers a scope's topics span ("Both papers · P1 · P2") */
  function papersOf(a) {
    var seen = {}, out = [];
    topics(a).forEach(function (t) { if (t.paper && !seen[t.paper]) { seen[t.paper] = true; out.push(t.paper); } });
    return out.sort();
  }
  /* weakest first (45d): Red, then Amber, then unrated, then Green; within
     a band the lower recall first; never-practised before practised */
  var RANK = { r: 0, a: 1, null: 2, g: 3 };
  function weakest(rows) {
    return rows.slice().sort(function (x, y) {
      var rx = RANK[x.rag], ry = RANK[y.rag];
      if (rx !== ry) return rx - ry;
      var cx = x.recall == null ? 2 : x.recall, cy = y.recall == null ? 2 : y.recall;
      if (cx !== cy) return cx - cy;
      return (x.last || "") < (y.last || "") ? -1 : (x.last || "") > (y.last || "") ? 1 : 0;
    });
  }
  /* a click on a confidence chip: Red · Amber · Green, then round again */
  function cycleRag(t) {
    var next = t.rag === "r" ? "a" : t.rag === "a" ? "g" : "r";
    if (KOS.rag) KOS.rag.setManual(t.sid, t.ref, next);
    memo.key = "";
    return next;
  }
  function clearRag(t) { if (KOS.rag) KOS.rag.setManual(t.sid, t.ref, null); memo.key = ""; }

  /* ---------------- questions (46f) ----------------
     The scope's exam questions from each topic's own material (the study
     exam questions, through KOS.content.get), one row a question with its
     history; the engine that runs them is KOS.quiz.mountExam. */
  /* the command word opens a sentence ("State one…"), follows a comma
     ("Using the table, calculate…"), or is what a "Use…", "Hence…" or "By…"
     sentence asks for ("Use integration by parts to find…"). Anywhere else
     the word is the question's own ("the member's name", "the current
     state") and is not a command (95): no word is better than a wrong one. */
  var CMD = "(" + COMMANDS.join("|") + ")", VERB = "(" + COMMANDS.filter(function (c) { return !/^(Name|State|Complete)$/.test(c); }).join("|") + ")";
  var CMD_RE = [
    new RegExp("(?:^|[.?!:;\\n)\\]]\\s*|[•–—]\\s*)[^A-Za-z]*" + CMD + "\\b(?!')", "i"),
    new RegExp(",\\s+(?:and\\s+|then\\s+|hence\\s+|briefly\\s+|fully\\s+)?" + CMD + "\\s+(?=[$]|(?:the|a|an|all|one|two|three|four|five|what|why|which|how|whether|that|your|its|each|and|any|if|to|in)\\b)", "i"),
    new RegExp("(?:^|[.?!)\\]]\\s*)[^A-Za-z]*(?:use|using|hence|by|perform|given)\\b[^.?!]{0,200}?\\b" + VERB + "\\b", "i")];
  function commandOf(text) {
    var s = String(text || "").replace(/<[^>]+>/g, " ").replace(/[*_`]+/g, ""), best = null, at = -1;
    CMD_RE.forEach(function (re) {
      var m = re.exec(s);
      if (!m) return;
      var end = m.index + m[0].replace(/\s+$/, "").length;
      if (at < 0 || end < at) { at = end; best = m[1]; }
    });
    return best ? best.charAt(0).toUpperCase() + best.slice(1).toLowerCase() : null;
  }
  function questions(a, tops) {
    var out = [];
    var leaves = {};
    (tops || topics(a)).forEach(function (t) { t.leaves.forEach(function (k) { leaves[k] = t; }); });
    Object.keys(leaves).forEach(function (k) {
      var p = KOS.spec.parse(k);
      var c = p && KOS.content && KOS.content.get ? KOS.content.get(p.subject, p.ref) : null;
      var list = c && Array.isArray(c.exam) ? c.exam : [];
      list.forEach(function (it, i) {
        if (!it) return;
        var parts = it.parts && it.parts.length ? it.parts : [{ q: it.q, marks: it.marks }];
        var marks = parts.reduce(function (s, x) { return s + (Number(x.marks) || 0); }, 0);
        var qk = KOS.questions ? KOS.questions.keyOf("exam", p.subject, p.ref, it, i) : p.subject + ":" + p.ref + ":" + i;
        var tries = KOS.questions ? KOS.questions.tries(qk) : [];
        var lastT = tries[tries.length - 1] || null;
        out.push({ qk: qk, sid: p.subject, ref: p.ref, leaf: k, topic: leaves[k].key, item: it, i: i, marks: marks,
          command: commandOf(parts[0].q || it.q || it.ctx), tries: tries, last: lastT,
          dropped: !!(lastT && lastT.max && lastT.got < lastT.max), written: !it.src || /-style\b/i.test(String(it.src)) });
      });
    });
    return out;
  }
  function band(m) { return m <= 2 ? "1-2" : m <= 5 ? "3-5" : "6+"; }
  /* the three ready-made sets (46f) */
  function sets(a) {
    var qs = questions(a), tops = weakest(topics(a));
    var weak = null;
    for (var i = 0; i < tops.length && !weak; i++) {
      var mine = qs.filter(function (q) { return q.topic === tops[i].key; });
      if (mine.length) weak = { id: "weak", title: "5 from my weakest topic", sub: tops[i].title, items: mine.slice(0, 5), topic: tops[i].key };
    }
    var six = qs.filter(function (q) { return q.marks >= 6; });
    var wrong = qs.filter(function (q) { return q.dropped; });
    return [weak || { id: "weak", title: "5 from my weakest topic", sub: "No questions on a weak topic yet", items: [] },
      { id: "six", title: "5 six-markers", sub: six.length ? six.slice(0, 5).map(function (q) { return q.marks; }).filter(function (m, j, l) { return l.indexOf(m) === j; }).join(" and ") + " marks" : "None in scope yet", items: six.slice(0, 5) },
      { id: "wrong", title: "The ones I got wrong", sub: wrong.length ? wrong.length + " dropped marks last time" : "Nothing dropped yet", items: wrong.slice(0, 5) }];
  }

  /* ---------------- papers (47a) ---------------- */
  function papers(a) {
    var att = E().attemptsFor(a);
    var list = KOS.examPaper ? KOS.examPaper.authoredList(a) : [];
    function lastFor(n) {
      /* a paper sat in the app logs source custom-mock <aid>:<seed>; Log
         marks on the Papers row logs the same ref */
      var hit = att.filter(function (e) { return e.source && (e.source.kind === "custom-mock" || e.source.kind === "predicted") && String(e.source.ref || "") === a.id + ":" + n; });
      return hit.length ? hit[hit.length - 1] : null;
    }
    var rows = list.map(function (p, i) {
      return { n: i + 1, kind: "board", title: p.title + (p.org ? " · " + p.org : ""), org: p.org, board: p.board, format: p.format,
        marks: p.marks, mins: p.mins, last: lastFor(i + 1), blurb: p.blurb || null };
    });
    /* the built paper's own marks and time, as its blueprint draws it
       (audit A2: a topic test had none to show) */
    var bp = KOS.examPaper && KOS.examPaper.blueprint ? KOS.examPaper.blueprint(a) : null;
    var built = { n: list.length + 1, kind: "built", title: a.title + " · built from your scope", marks: a.marks || (bp && bp.marks) || null, mins: a.durationMins || (bp && bp.mins) || null, last: lastFor(list.length + 1) };
    /* one count for the sidebar and the section (audit A1) */
    return { board: rows, built: built, sat: rows.concat([built]).filter(function (r) { return r.last; }).length, of: rows.length + 1 };
  }
  /* the board's past papers that are practice for this exam (audit U2): its
     own index paper, else every paper of its subject in the index whose
     questions touch its scope, most overlap first; newest sitting first */
  function pastPapers(a) {
    var ix = window.KOS_EXAMS && KOS_EXAMS.index;
    if (!ix || !ix.papers || !a) return [];
    var own = KOS.examCompanion ? KOS.examCompanion.indexPaperOf(a) : null, ids = [];
    /* a school's mock reads every paper it overlaps (§9.2): the same list
       its Companion uses */
    var deep = !own && KOS.examDeep && KOS.examDeep.papersFor ? KOS.examDeep.papersFor(a).filter(function (p) { return ix.papers[p]; }) : [];
    if (own) ids = [own];
    else if (deep.length) ids = deep;
    else {
      var on = {}, hits = {};
      E().leaves(a).forEach(function (k) { on[k] = true; });
      (ix.questions || []).forEach(function (q) {
        var pp = ix.papers[q[0]];
        if (!pp || pp.subject !== a.subject || pp.level === "AS") return;
        if ((q[5] || []).some(function (k) { return on[k]; })) hits[q[0]] = (hits[q[0]] || 0) + 1;
      });
      ids = Object.keys(hits).sort(function (x, y) { return hits[y] - hits[x]; });
    }
    return ids.map(function (pid) {
      var pp = ix.papers[pid];
      return { pid: pid, title: pp.title, marks: pp.marks, sittings: pp.sittings.slice().sort().reverse() };
    });
  }

  /* ---------------- the strip (45c) ---------------- */
  function strip(a, now) {
    var X = E(), rd = X.readiness(a, now), tops = topics(a, now);
    var rated = tops.filter(function (t) { return t.rag; }).length;
    var sig = rd && rd.signals || {};
    var out = { coverage: { n: rated, of: tops.length } };
    var rc = sig.recall;
    out.recall = rc && !rc.thin ? { v: rc.value, target: rd.targetPct ? rd.targetPct / 100 : 0.9 }
      : { action: rc && rc.cards ? "Do " + Math.max(1, 20 - (rc.rated || 0)) + " cards to see this" : "Make cards to see this" };
    var att = X.attemptsFor(a).filter(function (e) { return e.timed && KOS.tracker.pct(e) != null; });
    if (att.length) {
      var l = att[att.length - 1];
      out.practice = { got: l.marks, max: l.max, sub: (l.paper || "paper") + " · timed" };
    } else out.practice = { action: "Do a timed paper to see this" };
    var cal = X.attemptsFor(a).filter(function (e) { return e.predicted != null && KOS.tracker.pct(e) != null; });
    if (cal.length) {
      var c = cal[cal.length - 1];
      out.calibration = { v: c.predicted - c.marks, sub: "predicted " + c.predicted + " · got " + c.marks };
    } else out.calibration = { action: "Predict before marking to see this" };
    return out;
  }

  /* ---------------- today's session (45c) ---------------- */
  function run() { return uiMap("examRun"); }
  function runOf(aid, now) { var r = run()[aid]; return r && r.date === (now || today()) ? r : null; }
  function skipped(aid, now) { return uiMap("examSkip")[aid] === (now || today()); }
  /* the exam's paper day: the weekday it is sat on, so practice keeps
     the exam's own rhythm (45f) */
  function paperDay(a) { return a.date ? dowOf(a.date) : 6; }
  function isPaperDay(a, d) { return a.date && dowOf(d) === paperDay(a) && d < a.date && between(d, a.date) >= 2; }
  function nextPaperDay(a, from) {
    for (var i = 0; i < 8; i++) { var d = addDays(from, i); if (isPaperDay(a, d)) return d; }
    return null;
  }
  function cardsToday(a, now) {
    var due = 0, done = 0, redo = 0, redoDone = 0;
    E().leaves(a, now).forEach(function (k) {
      var p = KOS.spec.parse(k);
      if (!p) return;
      KOS.srs.cardsFor(p.subject, p.ref).forEach(function (c) {
        var m = KOS.srs.peek(c.key);
        var isDue = m && m.due && m.due <= now && !m.leech, did = m && m.last === now;
        if (c.redo) { if (isDue || !m || !m.last) redo++; if (did) redoDone++; }
        else { if (isDue) due++; if (did) done++; }
      });
    });
    return { due: due, done: done, redo: redo, redoDone: redoDone };
  }
  function pct(v) { return Math.round(100 * v) + " %"; }
  function ago(d, now) {
    if (!d) return "never practised";
    var n = between(d, now);
    return n <= 0 ? "practised today" : n === 1 ? "last practised yesterday" : "last practised " + n + " days ago";
  }
  function today_(a, now) {
    now = now || today();
    if (!a || !a.scope) return { steps: [], done: 0, mins: 0 };
    var steps = [], st = strip(a, now), cd = cardsToday(a, now), r = runOf(a.id, now);
    var rec = st.recall.v != null ? "Recall " + pct(st.recall.v) + " · target " + pct(st.recall.target) : st.recall.action;
    if (cd.due || cd.done) {
      steps.push({ id: "cards", glyph: "↻", kind: "cards", title: cd.due ? cd.due + (cd.due === 1 ? " card" : " cards") + " due in scope" : cd.done + " cards done in scope",
        reason: rec, mins: Math.max(5, Math.round((cd.due || cd.done) * 0.5)), done: !cd.due && cd.done > 0,
        progress: cd.done && cd.due ? { n: cd.done, of: cd.done + cd.due } : null, go: { review: "scope:" + a.id } });
    }
    if (cd.redo || cd.redoDone) {
      var rc = KOS.tracker && KOS.tracker.redoCards ? KOS.tracker.redoCards().filter(function (c) { return E().contains(a, c.sid, c.ref, now); }) : [];
      steps.push({ id: "redo", glyph: "↺", kind: "redo", title: (cd.redo || cd.redoDone) + ((cd.redo || cd.redoDone) === 1 ? " redo item" : " redo items"),
        reason: rc.length ? rc.slice(0, 3).map(function (c) { return c.front || c.q || ""; }).filter(Boolean).join(" · ").slice(0, 80) || "From your marked papers" : "From your marked papers",
        mins: Math.max(5, 5 * (cd.redo || 1)), done: !cd.redo && cd.redoDone > 0,
        progress: cd.redoDone && cd.redo ? { n: cd.redoDone, of: cd.redoDone + cd.redo } : null, go: { review: "scope:" + a.id } });
    }
    /* today's rows of the plan sent to Pacing, if it was sent: Today asks for
       the same sessions, and a row ticked there is done here (739) */
    var pl = plan(a, { now: now }), mine = pl.sent && !pl.changed && pl.days.length ? pl.days[0].items.filter(function (it) { return it.row; }) : [];
    function ofKind(k) { return mine.filter(function (it) { return it.kind === k; }); }
    function link(step, its) {
      if (!its.length) return step;
      step.rows = its.filter(function (it) { return !it.done; }).map(function (it) { return it.row; });
      if (its[0].mins) step.mins = its.reduce(function (m, it) { return m + it.mins; }, 0);     /* the plan's own length */
      step.seen = step.done;                  /* done by what you did, not by the tick */
      if (!step.rows.length) step.done = true;
      return step;
    }
    steps.forEach(function (s) { if (s.kind === "cards" || s.kind === "redo") link(s, ofKind(s.kind)); });
    var tops = weakest(topics(a, now)), byKey = {};
    tops.forEach(function (t) { byKey[t.key] = t; });
    var planned = ofKind("topic").filter(function (it) { return byKey[it.topic]; });
    var list = planned.length ? planned.map(function (it) { return byKey[it.topic]; }) : [];
    if (!list.length && !(mine.length && mine.every(function (it) { return it.done; }))) {
      /* the topic you started; one you have begun today; else the weakest —
         but not on a day the sent plan keeps for a paper, the cheat sheet or
         the night before: Today asks for no more than the plan does */
      var full = mine.some(function (it) { return it.kind === "paper" || it.kind === "cheat" || it.kind === "night"; });
      var pinned = r && r.topic ? byKey[r.topic] : null;
      var weak = pinned || tops.filter(function (t) { var w = work(a, t, now); return w.begun && !w.done; })[0] || tops.filter(function (t) { return work(a, t, now).done; })[0]
        || (full ? null : tops.filter(function (t) { return t.today === 0; })[0] || tops[0]) || null;
      if (weak) list = [weak];
    }
    list.filter(function (t, i) { return list.indexOf(t) === i; }).slice(0, 3).forEach(function (t, i) {
      var w = work(a, t, now), recallOnly = a.tier === "retrieval_test";
      steps.push(link({ id: i ? "topic:" + t.key : "topic", glyph: "✎", kind: "topic", topic: t.key,
        title: (planned.length ? "Planned: " : "Weakest topic: ") + t.title + " · " + (recallOnly ? "its cards" : w.of ? "read the chapter, then " + w.of + (w.of === 1 ? " question" : " questions") : "read the chapter"),
        /* audit A5: "Red · Recall 100 %" read as a contradiction; Red is
           your own rating, recall is the cards' — each says whose it is */
        reason: [t.short || t.ref, t.rag === "r" ? "you rated it Red" : t.rag === "a" ? "you rated it Amber" : null, bestText(t.best),
          t.recall != null ? "cards recall " + pct(t.recall) : null, ago(t.last, now)].filter(Boolean).join(" · "),
        mins: recallOnly ? 10 : w.of ? 35 : 20, done: w.done,
        progress: !w.done && w.begun && !recallOnly && w.of ? { n: w.n, of: w.of, text: (w.of === 1 ? "question" : "questions") + (w.read ? " · chapter read" : " · chapter still to read") } : null,
        work: w,
        /* a retrieval quiz is recall: the topic's cards, not a chapter; a
           chapter read today hands on to its questions (8) */
        go: recallOnly ? { review: "scope:" + a.id } : w.read && w.of ? { section: "questions", sub: "topic:" + t.key } : { section: "revise", sub: "t:" + t.key } },
        planned.filter(function (it) { return it.topic === t.key; })));
    });
    ofKind("cheat").concat(ofKind("night")).forEach(function (it) {
      steps.push(link({ id: it.kind, glyph: it.glyph, kind: it.kind, title: it.title, reason: "From your plan", mins: it.mins, done: isRead(a.id, it.kind, now), go: it.go }, [it]));
    });
    var pp = papers(a), att = E().attemptsFor(a);
    /* a retrieval quiz is recall only: no paper day. A paper is asked for on
       the days the plan has room for one, so the two never disagree (6) */
    var sat = att.filter(function (e) { return e.date === now && e.timed; }).length > 0;
    var paperToday = a.tier !== "retrieval_test" && isPaperDay(a, now) && (sat || !!pl.days.length && pl.days[0].items.some(function (it) { return it.kind === "paper"; }));
    if (paperToday) {
      var next = (sat ? pp.board.concat([pp.built]).filter(function (p) { return p.last && p.last.date === now; })[0] : null) || pp.board.filter(function (p) { return !p.last; })[0] || pp.built;
      var timed = att.filter(function (e) { return e.timed && e.marks != null; });
      steps.push(link({ id: "paper", glyph: "▤", kind: "paper", title: "Paper day: " + next.title + (next.mins ? " · " + KOS.examUI.mins(next.mins) : ""),
        reason: timed.length ? "Practice " + timed[timed.length - 1].marks + "/" + timed[timed.length - 1].max + " · " + timed.length + (timed.length === 1 ? " timed paper" : " timed papers") + " so far" : "No timed paper yet: this one sets the baseline",
        mins: next.mins || 60, done: sat, go: { section: "paper", sub: String(next.n) } }, ofKind("paper")));
    }
    targets(a.id).filter(function (t) { return t.state === "open"; }).slice(0, 2).forEach(function (t) {
      var ev = evidence(t);
      steps.push({ id: "target:" + t.id, glyph: "◎", kind: "target", title: "Target: " + t.text,
        reason: (t.from && t.from.model ? "From " + t.from.model + "'s feedback" : "Your target") + " · " + ev.met + " of 2 met",
        mins: null, inPaper: paperToday, done: false, go: t.go || { section: "review", sub: "targets" } });
    });
    steps = steps.slice(0, 5);
    steps.forEach(function (s) { s.running = !!(r && !s.done && (s.topic && r.topic ? r.topic === s.topic : r.step === s.id)); });
    var done = steps.filter(function (s) { return s.done; }).length;
    return { steps: steps, done: done, mins: steps.reduce(function (m, s) { return m + (s.done ? 0 : s.mins || 0); }, 0),
      paperDay: paperToday, nextPaperDay: (pl.days.filter(function (d) { return d.date > now && d.items.some(function (it) { return it.kind === "paper"; }); })[0] || {}).date || null, skipped: skipped(a.id, now), strip: st, planChanged: pl.changed || null };
  }
  /* one topic's work today: its chapter read, then five of its questions
     (all of them, when it has fewer) — one 0/3 is not five questions (7) */
  function work(a, t, now) {
    if (a.tier === "retrieval_test") { var did = t.today > 0 || !!(t.last && t.last === now); return { read: false, n: t.today, of: 0, begun: did, done: did }; }
    var of = Math.min(5, t.qn), n = Math.min(of, t.today), read = isRead(a.id, "t:" + t.key, now);
    return { read: read, n: n, of: of, begun: read || n > 0, done: read && n >= of };
  }
  function bestText(b) { return b ? "Best " + b.got + "/" + b.max + (b.from === "paper" ? " from paper" : "") : null; }
  /* the step you have started today and not finished, for the bar the other
     sections carry (10) */
  function running(a, now) { return runOf(a.id, now) ? today_(a, now).steps.filter(function (s) { return s.running; })[0] || null : null; }
  /* AFTER A CLICK on the exam's pages, never from a render: a session done
     here ticks its own Pacing row (739). Each row is ticked by the app once,
     so taking the tick off again in Pacing stands. */
  var tickedHere = {};
  function tickRows(a, now) {
    if (!a || !KOS.pacing || !sentState(a)) return 0;
    var n = 0;
    today_(a, now).steps.forEach(function (s) {
      if (!s.seen) return;
      (s.rows || []).forEach(function (id) { if (!tickedHere[id]) { tickedHere[id] = true; if (KOS.pacing.setDone(id, true)) n++; } });
    });
    return n;
  }
  /* a step's Start (a click): the running mark, per device */
  function start(a, step, now) {
    setUi("examRun", function (m) { m[a.id] = { date: now || today(), step: step.id, topic: step.topic || null, at: Date.now() }; });
  }
  function pause(a) { setUi("examRun", function (m) { delete m[a.id]; }); }
  function skip(a, on) { setUi("examSkip", function (m) { if (on) m[a.id] = today(); else delete m[a.id]; }); }

  /* ---------------- Revise's chapters (46a) ---------------- */
  function readMap() { return uiMap("examRead"); }
  function isRead(aid, ch, onDay) { var d = readMap()[aid + "|" + ch]; return onDay ? d === onDay : !!d; }
  function markRead(aid, ch, on) { setUi("examRead", function (m) { var k = aid + "|" + ch; if (on) m[k] = today(); else delete m[k]; }); }
  function hasEssentials(a) {
    var X = window.KOS_EXAMS;
    var pr = a.preset ? E().preset(a.preset) : null;
    return !!(X && X.essentialsFor && X.essentialsFor(a.preset, pr ? pr.board : a.board));
  }
  function chapters(a, order) {
    var tops = order === "spec" ? topics(a) : weakest(topics(a));
    var out = [];
    if (hasEssentials(a)) out.push({ id: "essentials", kind: "essentials", title: "Exam essentials", group: "essentials" });
    tops.forEach(function (t) { out.push({ id: "t:" + t.key, kind: "topic", title: t.title, ref: t.ref, topic: t, group: "topics" }); });
    out.push({ id: "lose", kind: "lose", title: "Where you lose marks", group: "yours", noRead: true });
    out.push({ id: "cheat", kind: "cheat", title: "Cheat sheet", group: "yours" });
    out.push({ id: "night", kind: "night", title: "The night before", group: "yours" });
    out.forEach(function (c, i) { c.n = i + 1; c.read = !c.noRead && isRead(a.id, c.id); });
    return out;
  }

  /* ---------------- section marks (45b) ---------------- */
  function marks(a, now) {
    now = now || today();
    var td = today_(a, now), tops = topics(a, now), ch = chapters(a);
    var qs = questions(a, tops), pp = papers(a);
    var night = E().checklist(a).filter(function (c) { return c.group === "day" || c.group === "night"; });
    var sch = plan(a, { now: now });
    var att = E().attemptsFor(a);
    return {
      today: td.steps.length ? { n: td.done, of: td.steps.length } : null,
      plan: sch.sessions ? { n: sch.sessions, fig: String(sch.sessions) } : null,
      topics: tops.length ? { n: tops.filter(function (t) { return t.rag; }).length, of: tops.length } : null,
      revise: { n: ch.filter(function (c) { return c.read; }).length, of: ch.filter(function (c) { return !c.noRead; }).length },
      questions: qs.length ? { n: qs.filter(function (q) { return q.tries.length; }).length, of: qs.length, fig: String(qs.length) } : null,
      papers: { n: pp.sat, of: pp.of },
      review: att.length ? { n: att.length, fig: String(att.length) } : null,
      day: night.length ? { n: night.filter(function (c) { return c.done; }).length, of: night.length } : null
    };
  }

  /* ---------------- the plan (45f) ----------------
     The days from today to the exam, each with what is placed on it. The
     papers are placed first, on the exam's weekday: one a week when that
     leaves an hour for topics, every second week when it does not, none
     (and it is said) when one paper is longer than the week's hours. Then
     the last week's redo items, cheat sheet and the night before, cards on
     Sundays, and the weakest topics in turn spread over the week — longer
     sessions, then more in a day, as the hours grow. A session already
     ticked stays where it is and is not placed again. Hours a week bound
     every week. Nothing is written until Send. */
  function hoursOf(a) {
    var s = sentMark(a);
    /* once sent, the plan keeps the hours it was sent with until you change
       them: a default that drifts with your log is not a change of plan */
    return a.planHours || (s && s.hours) || Math.max(1, Math.round((E().weeklyHours().hours || 6) / Math.max(1, E().upcoming().filter(function (x) { return x.tier === "real_exam" || x.tier === "mock"; }).length) * 2) / 2);
  }
  function weekOf(d) { return KOS.examPlan ? KOS.examPlan.mondayOf(d) : d; }
  var LAST = { night: { kind: "night", glyph: "□", title: "The night before", mins: 20, go: { section: "revise", sub: "night" } },
    cheat: { kind: "cheat", glyph: "✎", title: "Cheat sheet", mins: 30, go: { section: "revise", sub: "cheat" } },
    redo: { kind: "redo", glyph: "↺", title: "Redo items", mins: 30, go: { section: "today" } } };
  function lastItem(k) { return Object.assign({}, LAST[k]); }
  function cardsItem(a) { return { kind: "cards", glyph: "↻", title: "Cards in scope", mins: 15, go: { review: "scope:" + a.id } }; }
  function topicItem(t, mins) { return { kind: "topic", glyph: "✎", title: (t.short || t.ref) + " " + t.title, mins: mins, topic: t.key, refs: t.leaves, go: { section: "revise", sub: "t:" + t.key } }; }
  function paperItem(p) { return { kind: "paper", glyph: "▤", title: p.title, mins: p.mins || 60, go: { section: "paper", sub: String(p.n) } }; }
  function group(days) {
    var weeks = [], byW = {};
    days.forEach(function (d) {
      var w = weekOf(d.date);
      if (!byW[w]) { byW[w] = { wb: w, days: [], mins: 0 }; weeks.push(byW[w]); }
      byW[w].days.push(d);
      d.items.forEach(function (it) { byW[w].mins += it.mins || 0; });
    });
    var out = { days: days, weeks: weeks, sessions: 0, mins: 0, paperDays: 0, done: 0 };
    days.forEach(function (d) { d.items.forEach(function (it) {
      if (it.kind === "paper") out.paperDays++;
      if (it.done) { out.done++; return; }
      out.sessions++; out.mins += it.mins || 0;
    }); });
    return out;
  }
  function schedule(a, o) {
    o = o || {};
    var now = o.now || today();
    if (!a || !a.date || a.date <= now || !a.scope) return { days: [], weeks: [], sessions: 0, mins: 0, done: 0, paperDays: 0, hours: a ? hoursOf(a) : 0, sent: a && a.id ? sentState(a) : null };
    var hours = o.hours || hoursOf(a), perWeek = Math.round(hours * 60);
    var tops = weakest(topics(a, now)), pp = papers(a), quizOnly = a.tier === "retrieval_test";
    var days = [], used = {}, ahead = {}, n = between(now, a.date);
    for (var i = 0; i < n; i++) days.push({ date: addDays(now, i), items: [] });
    days.push({ date: a.date, exam: true, items: [] });
    var last = days.length - 1, thisWeek = weekOf(now), doneTopic = {}, donePaper = {};
    function fits(d, m) { return (used[weekOf(d.date)] || 0) + m <= perWeek; }
    function place(d, it) { d.items.push(it); var w = weekOf(d.date); used[w] = (used[w] || 0) + (it.mins || 0); ahead[w] = (ahead[w] || 0) + (it.mins || 0); }
    /* what is ticked already this week keeps its place and its hours (5) */
    rowItems(a, now).forEach(function (x) {
      if (!x.it.done || !x.date || weekOf(x.date) < thisWeek) return;
      if (x.it.topic) doneTopic[x.it.topic] = true;
      if (x.it.kind === "paper") donePaper[weekOf(x.date)] = true;
      var d = x.date >= now ? days[between(now, x.date)] : null;
      if (d && !d.exam) place(d, x.it);
      else used[weekOf(x.date)] = (used[weekOf(x.date)] || 0) + (x.it.mins || 0);
    });
    function has(d, kind) { return d.items.some(function (it) { return it.kind === kind; }); }
    /* EX-50: the night before first of all, and only what fits the hours */
    [[1, "night"], [2, "cheat"]].forEach(function (x) { var d = days[last - x[0]]; if (d && !has(d, x[1]) && fits(d, LAST[x[1]].mins)) place(d, lastItem(x[1])); });
    /* the papers, before any topic (6) */
    var boardLeft = pp.board.filter(function (p) { return !p.last; }), pm = (boardLeft[0] || pp.built).mins || 60;
    var every = quizOnly ? 0 : perWeek - pm >= 60 ? 1 : pm <= perWeek ? 2 : 0;
    var paperDays = every ? days.filter(function (d) { return !d.exam && isPaperDay(a, d.date); }) : [];
    var pi = 0;
    paperDays.filter(function (d, i) { return (paperDays.length - 1 - i) % every === 0; }).forEach(function (d) {
      if (donePaper[weekOf(d.date)]) return;
      var it = paperItem(boardLeft[pi] || pp.built);
      if (!fits(d, it.mins)) return;
      if (boardLeft[pi]) pi++;
      place(d, it);
    });
    var rd = days[last - 4];
    if (rd && !has(rd, "redo") && fits(rd, 30)) place(rd, lastItem("redo"));
    /* topics, spread over each week: today first, no topic on a paper day,
       a Sunday or the last days' own work until the other days are full */
    var len = hours <= 4 ? 30 : hours <= 8 ? 45 : 60;
    var queue = tops.filter(function (t) { return !doneTopic[t.key]; });
    if (!queue.length) queue = tops.slice();
    var ti = 0, byW = {}, order = [];
    /* the next topic in turn that is not on that day already */
    function nextFor(d) {
      for (var j = 0; j < queue.length; j++) {
        var t = queue[(ti + j) % queue.length];
        if (!d.items.some(function (it) { return it.topic === t.key; })) { ti += j + 1; return t; }
      }
      return null;
    }
    days.forEach(function (d, i) {
      if (d.exam || last - i <= 2) return;
      var w = weekOf(d.date);
      if (!byW[w]) { byW[w] = []; order.push(w); }
      byW[w].push(d);
    });
    order.forEach(function (w) {
      var wd = byW[w], sun = wd.filter(function (d) { return dowOf(d.date) === 0; })[0];
      if (sun && !has(sun, "cards") && fits(sun, 15)) place(sun, cardsItem(a));
      if (!queue.length) return;
      /* a week already begun has only the share of the hours that is left */
      var share = w === thisWeek ? perWeek * (7 - between(thisWeek, now)) / 7 : perWeek;
      var room = Math.floor(Math.min(perWeek - (used[w] || 0), share - (ahead[w] || 0)) / len);
      var free = wd.filter(function (d) { return dowOf(d.date) !== 0 && !d.items.some(function (it) { return !it.done && it.kind !== "cards"; }); });
      if (!free.length) free = wd.filter(function (d) { return !has(d, "paper"); });
      room = Math.min(room, free.length * 3);
      var take = free.map(function () { return Math.floor(room / free.length); }), over = free.length ? room % free.length : 0;
      for (var k = 0; k < over; k++) take[Math.floor(k * free.length / over)]++;
      free.forEach(function (d, j) { for (var m = 0, t; m < take[j] && (t = nextFor(d)); m++) place(d, topicItem(t, len)); });
    });
    var RANKED = { paper: 0, topic: 1, redo: 2, cheat: 3, night: 4, cards: 5 };
    days.forEach(function (d) { d.items.sort(function (x, y) { return RANKED[x.kind] - RANKED[y.kind]; }); });
    var out = group(days);
    out.hours = hours;
    out.every = every;
    out.paperMins = pm;
    /* said when the hours do not hold a paper a week, never left out silently */
    out.paperNote = quizOnly || !out.days.some(function (d) { return !d.exam && isPaperDay(a, d.date); }) ? null
      : every === 2 ? hours + " h a week leaves room for a paper every second week. " + need(pm + 60) + " a week leaves room for one every week."
      : every === 0 ? "A paper takes " + KOS.examUI.mins(pm) + ", more than " + hours + " h a week. " + need(pm) + " a week leaves room for one every second week." : null;
    out.sent = sentState(a);
    return out;
  }
  function need(m) { return Math.ceil(m / 60) + " h"; }

  /* ---------------- the plan as it was sent (126, 24, 739, 740) ----------------
     Each sent session is a personal Pacing row tagged exam:<id>. Its day is
     the row's own `day`; a row sent before days were kept says it in its
     detail. planSent[<id>] = {at, n, date, hours, scope} remembers what it
     was built from, so a changed exam can say so. */
  function sentRows(a) {
    return KOS.pacing ? KOS.pacing.entries().filter(function (e) { return e.source === "personal" && e.tag === "exam:" + a.id; }) : [];
  }
  function sentMark(a) { var m = KOS.store.state.exams.planSent; return (m && typeof m === "object" && a && m[a.id]) || null; }
  function rowDate(e) {
    if (e.day) return addDays(e.wb, e.day - 1);
    for (var i = 0; i < 7; i++) { var d = addDays(e.wb, i); if (String(e.detail || "").indexOf(KOS.examUI.pretty(d, { dow: true }) + " ·") === 0) return d; }
    return null;
  }
  function rowItems(a, now) {
    var rows = sentRows(a).filter(function (e) { return !e.hidden; });
    if (!rows.length) return [];
    var tops = topics(a, now), pp = papers(a), list = pp.board.concat([pp.built]);
    return rows.map(function (e) {
      var m = /(\d+) min\b/.exec(e.detail || ""), len = m ? +m[1] : 0, it = null;
      ["night", "cheat", "redo"].forEach(function (k) { if (e.title === LAST[k].title) it = lastItem(k); });
      if (!it && e.title === "Cards in scope") it = cardsItem(a);
      if (!it) {
        var t = tops.filter(function (x) { return (x.short || x.ref) + " " + x.title === e.title; })[0];
        if (t) it = topicItem(t, len || 30);
      }
      if (!it) { var p = list.filter(function (x) { return x.title === e.title; })[0]; if (p) it = paperItem(p); }
      /* a row you renamed, or a topic since taken out: still your row */
      if (!it) it = { kind: "topic", glyph: "✎", title: e.title, mins: 0, go: { section: "topics" } };
      if (len) it.mins = len;
      it.row = e.id; it.done = !!e.done;
      return { date: rowDate(e), it: it };
    });
  }
  function sentState(a) {
    var s = sentMark(a);
    var rows = sentRows(a).filter(function (e) { return !e.hidden; });
    return rows.length ? { at: s ? s.at : null, n: rows.length, done: rows.filter(function (e) { return e.done; }).length } : null;
  }
  function scopeSig(a) {
    var h = 5381, t = topics(a).map(function (x) { return x.key; }).sort().join("|");
    for (var i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  /* has the exam changed since its plan was sent? A day passing or a topic's
     colour moving is not a change; its date, hours or scope is. Null when
     the rows still stand for it. */
  function changedSince(a, sch, live) {
    var s = sentMark(a) || {}, why = null;
    if (s.date) { if (s.date !== a.date) why = "date"; }
    else {
      var nb = live.filter(function (x) { return x.it.kind === "night" && x.date; })[0];
      if (nb && nb.date !== addDays(a.date, -1)) why = "date";
    }
    if (!why && s.hours && s.hours !== hoursOf(a)) why = "hours";
    if (!why && s.scope && s.scope !== scopeSig(a)) why = "scope";
    if (!why) return null;
    var have = {}, extra = 0, left = live.filter(function (x) { return !x.it.done; });
    left.forEach(function (x) { var k = x.date + "|" + x.it.title; have[k] = (have[k] || 0) + 1; });
    sch.days.forEach(function (d) { d.items.forEach(function (it) { if (it.done) return; var k = d.date + "|" + it.title; if (have[k]) have[k]--; else extra++; }); });
    return { why: why, rows: left.length, n: Math.max(extra, Object.keys(have).reduce(function (m, k) { return m + have[k]; }, 0)) };
  }
  /* what the Plan page and Today read: the sessions as they were sent, with
     their ticks, while they still stand; the fresh schedule before Send or
     once the exam has changed */
  function plan(a, o) {
    var now = (o && o.now) || today(), sch = schedule(a, o);
    if (!sch.sent || !sch.days.length || (o && o.hours)) return sch;
    var rows = rowItems(a, now), live = rows.filter(function (x) { return x.date && x.date >= now; });
    /* this week's sessions whose day went by unticked: said, never hidden */
    sch.missed = rows.filter(function (x) { return x.date && x.date < now && weekOf(x.date) === weekOf(now) && !x.it.done; }).length;
    if (!live.length) { sch.sent = null; return sch; }
    sch.changed = changedSince(a, sch, live);
    if (sch.changed) return sch;
    var days = sch.days.map(function (d) { return { date: d.date, exam: d.exam, items: [] }; });
    live.forEach(function (x) { var d = days[between(now, x.date)]; if (d) d.items.push(x.it); });
    return Object.assign(sch, group(days));
  }
  /* THE ONE WRITE of the plan (invariant 126): this exam's sessions as
     personal Pacing rows, a row a session in the week and on the day it
     falls, tagged exam:<id>, replacing this exam's own unticked rows; a
     ticked one stays and is not sent twice (5); never the Calendar */
  function sendSchedule(a, sch) {
    if (!KOS.pacing) return { added: 0, skipped: 0 };
    var added = 0, skippedN = 0, kept = {};
    sentRows(a).forEach(function (e) {
      if (e.done) { kept[rowDate(e) + "|" + e.title] = true; return; }
      if (e.wb >= weekOf(today())) KOS.pacing.removeEntry(e.id);
    });
    sch.weeks.forEach(function (w) {
      w.days.forEach(function (d) {
        d.items.forEach(function (it) {
          if (it.done || kept[d.date + "|" + it.title]) return;
          if (!KOS.pacing.weekAt(w.wb)) { skippedN++; return; }
          var refs = (it.refs || []).map(function (k) { var p = KOS.spec.parse(k); return p && p.subject === a.subject ? p.ref : null; }).filter(Boolean);
          var e = KOS.pacing.addEntry({ source: "personal", wb: w.wb, day: between(w.wb, d.date) + 1, subject: a.subject, kind: "Exam", title: it.title,
            detail: KOS.examUI.pretty(d.date, { dow: true }) + " · " + it.mins + " min · " + a.title, refs: refs, tag: "exam:" + a.id });
          if (e) added++;
        });
      });
    });
    var x = KOS.store.state.exams;
    x.planSent = x.planSent && typeof x.planSent === "object" ? x.planSent : {};
    x.planSent[a.id] = { at: Date.now(), n: added, date: a.date, hours: sch.hours, scope: scopeSig(a) };
    KOS.store.save();
    return { added: added, skipped: skippedN };
  }

  /* ---------------- targets (47h, plan §8.5) ----------------
     state.exams.targets, keyed by a random id, synced: {id, aid, text,
     kind, from {attempt, model, date}, rule {type, band, max}, met
     [attempt uids], state open|met|closed, closedBy, at}. A target
     closes itself when two attempts meet its rule; by hand otherwise. */
  function T() { var x = KOS.store.state.exams; if (!x.targets || typeof x.targets !== "object") x.targets = {}; return x.targets; }
  function targets(aid) {
    var x = KOS.store.state.exams, m = x && x.targets && typeof x.targets === "object" ? x.targets : {};
    return Object.keys(m).map(function (k) { return m[k]; }).filter(function (t) { return t && (!aid || t.aid === aid); })
      .sort(function (p, q) { return (p.state === "open" ? 0 : 1) - (q.state === "open" ? 0 : 1) || (p.at || 0) - (q.at || 0); });
  }
  var RULE_RE = /(?:≤|<=|at most)\s*([\d.]+)\s*min(?:utes)?\s*(?:a|per)\s*mark(?:\s*on\s*(\d)[–-]?(\d)?-?mark)?/i;
  function ruleOf(text, kind) {
    var m = RULE_RE.exec(text || "");
    if (m) return { type: "mpm", max: parseFloat(m[1]), lo: m[2] ? +m[2] : null, hi: m[3] ? +m[3] : m[2] ? +m[2] : null };
    if (kind === "topic" || kind === "knowledge") return { type: "topic" };
    return { type: "manual" };
  }
  function addTarget(aid, o) {
    var id = rid();
    var t = { id: id, aid: aid, text: String(o.text || "").slice(0, 160), kind: o.kind || "technique",
      from: o.from ? { attempt: o.from.attempt || null, model: o.from.model || null, date: o.from.date || today() } : null,
      rule: ruleOf(o.text, o.kind), refs: (o.refs || []).slice(0, 6), parts: (o.parts || []).slice(0, 12), met: [], state: "open", at: Date.now(), updatedAt: Date.now() };
    T()[id] = t;
    KOS.store.save();
    return t;
  }
  function closeTarget(id, by) {
    var t = T()[id];
    if (!t) return null;
    t.state = by === "evidence" ? "met" : "closed"; t.closedBy = by || "hand"; t.closedAt = today(); t.updatedAt = Date.now();
    KOS.store.save();
    return t;
  }
  function reopenTarget(id) { var t = T()[id]; if (!t) return; t.state = "open"; delete t.closedBy; delete t.closedAt; t.updatedAt = Date.now(); KOS.store.save(); }
  function removeTarget(id) { delete T()[id]; KOS.store.save(); }
  /* does one recorded attempt (its figures) meet a target's rule? */
  function meets(t, fig) {
    if (!t || !t.rule || !fig) return null;
    if (t.rule.type === "mpm") {
      var parts = (fig.parts || []).filter(function (p) { return p.marks && (!t.rule.lo || p.marks >= t.rule.lo) && (!t.rule.hi || p.marks <= t.rule.hi) && p.timeMs; });
      if (!parts.length) return null;
      var ms = parts.reduce(function (s, p) { return s + p.timeMs; }, 0), mk = parts.reduce(function (s, p) { return s + p.marks; }, 0);
      var v = ms / 60000 / mk;
      return { ok: v <= t.rule.max, value: Math.round(v * 10) / 10 };
    }
    return null;
  }
  /* a click after an attempt's figures are read: record the attempts that
     meet it, and close it on the second */
  function noteEvidence(t, uid, fig) {
    var r = meets(t, fig);
    if (!r || !r.ok || t.state !== "open" || (t.met || []).indexOf(uid) !== -1) return r;
    var x = T()[t.id];
    x.met = (x.met || []).concat([uid]);
    x.last = r.value;
    x.updatedAt = Date.now();
    if (x.met.length >= 2) { x.state = "met"; x.closedBy = "evidence"; x.closedAt = today(); }
    KOS.store.save();
    return r;
  }
  function evidence(t) { return { met: (t.met || []).length, of: 2, last: t.last != null ? t.last : null }; }

  /* ---------------- scope from a list (45e) ----------------
     PURE. Each pasted line is matched to specification nodes by the words
     it shares with their titles (an abbreviation is spelled out first; a
     line joined by "and" may match two). A line with two near-equal
     candidates is AMBIGUOUS and waits for a choice; a line with none is
     kept, never dropped; year headings ("Y1:") are skipped and listed. */
  var STOP = { and: 1, the: 1, of: 1, a: 1, an: 1, to: 1, in: 1, on: 1, for: 1, with: 1, its: 1, uses: 1, use: 1, how: 1, what: 1, "&": 1 };
  var ALIAS = { oop: "object oriented programming", "i/o": "input output", io: "input output", sql: "structured query language",
    fsm: "finite state machines", bst: "binary search tree", adt: "abstract data types", cpu: "processor", ram: "memory",
    gdpr: "data protection", ai: "artificial intelligence", ml: "machine learning", "6vs": "six characteristics" };
  function stem(w) {
    if (w.length <= 4) return w.replace(/s$/, "");
    return w.replace(/ies$/, "y").replace(/(ions|ion|ive|ing|al|es|s)$/, "");
  }
  function words(t) {
    var s = " " + String(t || "").toLowerCase().replace(/[()\[\],;:.!?’'"]/g, " ") + " ";
    Object.keys(ALIAS).forEach(function (k) { s = s.split(" " + k + " ").join(" " + ALIAS[k] + " "); });
    return s.replace(/[-/]/g, " ").split(/\s+/).filter(function (w) { return w && !STOP[w] && w.length > 1; }).map(stem);
  }
  function scoreNode(ws, n) {
    var tw = words(n.title), hit = 0;
    ws.forEach(function (w) { if (tw.indexOf(w) !== -1) hit++; });
    if (!hit) return 0;
    /* what the line says, covered; a title saying far more counts a little
       less; a title that IS the line wins outright */
    var exact = hit === ws.length && tw.length === ws.length ? 0.3 : 0;
    return hit / ws.length - Math.max(0, tw.length - ws.length) * 0.02 + (n.level === "leaf" ? 0 : 0.01) + exact;
  }
  function bestFor(phrase, sid, root) {
    var ws = words(phrase);
    if (!ws.length) return [];
    /* an IT unit's exam matches inside its unit */
    var nodes = KOS.spec.search("", { subject: sid, level: ["unit", "parent", "leaf"], limit: 5000 })
      .filter(function (n) { return !root || n.ref === root || n.ref.indexOf(root + ".") === 0; });
    return nodes.map(function (n) { return { n: n, s: scoreNode(ws, n) }; }).filter(function (x) { return x.s >= 0.5; })
      .sort(function (x, y) { return y.s - x.s || x.n.leafCount - y.n.leafCount; });
  }
  function matchList(text, sid, root) {
    var out = [], skipped = [];
    String(text || "").split(/\n+/).forEach(function (raw) {
      var line = raw.replace(/^[\s•\-*·\d.)]+/, "").trim();
      if (!line) return;
      if (/^(y(ear)?\s*\d+|paper\s*\d+)\s*:?$/i.test(line)) { skipped.push(line); return; }
      line = line.replace(/^(y(ear)?\s*\d+)\s*:\s*/i, "");
      var direct = KOS.spec.node(sid, line.split(/\s/)[0]);
      if (direct) { out.push({ line: raw.trim(), state: "matched", matches: [pub(sid, direct)], cands: [] }); return; }
      /* "Sorting and searching": two parts, each matched */
      var parts = line.split(/\s+and\s+|,\s*/i).filter(Boolean);
      var whole = bestFor(line, sid, root);
      var each = parts.length > 1 ? parts.map(function (p) { return bestFor(p, sid, root)[0] || null; }) : [];
      if (parts.length > 1 && each.every(Boolean) && each[0].n.ref !== each[1].n.ref && (!whole[0] || whole[0].s < 0.9)) {
        out.push({ line: raw.trim(), state: "matched", matches: each.map(function (x) { return pub(sid, x.n); }), cands: [] });
        return;
      }
      if (!whole.length) { out.push({ line: raw.trim(), state: "none", matches: [], cands: [] }); return; }
      var top = whole[0], next = whole.filter(function (x) { return x.n.ref.indexOf(top.n.ref) !== 0 && top.n.ref.indexOf(x.n.ref) !== 0; })[0];
      if (next && top.s - next.s < 0.12) {
        out.push({ line: raw.trim(), state: "ambiguous", matches: [], cands: [pub(sid, top.n), pub(sid, next.n)] });
        return;
      }
      out.push({ line: raw.trim(), state: "matched", matches: [pub(sid, top.n)], cands: [] });
    });
    return { rows: out, skipped: skipped };
  }
  function pub(sid, n) { var k = sid + ":" + n.ref; return { key: k, ref: n.ref, title: n.title, paper: paperShort(paperOfLeaf(KOS.spec.resolve([k])[0] || k)) }; }

  KOS.examSession = {
    pastPapers: pastPapers,
    matchList: matchList,
    SECTIONS: SECTIONS,
    COMMANDS: COMMANDS,
    topics: topics,
    papersOf: papersOf,
    paperShort: paperShort, papersLabel: papersLabel,
    paperOfLeaf: paperOfLeaf,
    weakest: weakest,
    cycleRag: cycleRag,
    clearRag: clearRag,
    questions: function (a) { return questions(a); },
    commandOf: commandOf,
    band: band,
    sets: sets,
    papers: papers,
    strip: strip,
    today: today_,
    start: start,
    pause: pause,
    skip: skip,
    runOf: runOf,
    running: running, work: work, bestText: bestText, tickRows: tickRows, plan: plan, lostTopics: lostTopics,
    isPaperDay: isPaperDay,
    nextPaperDay: nextPaperDay,
    chapters: chapters,
    isRead: isRead,
    markRead: markRead,
    marks: marks,
    hoursOf: hoursOf,
    schedule: schedule,
    sendSchedule: sendSchedule,
    sentState: sentState,
    targets: targets,
    addTarget: addTarget,
    closeTarget: closeTarget,
    reopenTarget: reopenTarget,
    removeTarget: removeTarget,
    ruleOf: ruleOf,
    meets: meets,
    noteEvidence: noteEvidence,
    evidence: evidence,
    invalidate: function () { memo.key = ""; }
  };
})();

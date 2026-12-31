/* Kurenai OS — core/exampaper.js
   The paper engine (roadmap 5.8 phase 5, docs/exams-plan.md §13.5, frames
   29t, 29u; invariant 127). A paper is DERIVED, never stored: the same
   assessment and seed always give the same paper.

     blueprint(a)      the board paper's shape from the index: marks a
                       sitting, questions, the ramp, the minutes, the
                       budget a mark (extra time applied)
     build(a, seed, o) a practice paper to the blueprint, drawn from the
                       scope's own exam items (the topic banks), weighted
                       to the paper's high-yield leaves, short to long
     chips(part)       a part's mark points as tally chips (M1 A1 B1 dM1,
                       or one chip a mark), with a dM's parent
     toAttempt(p, ticks, meta)  the tally → ONE tracker attempt with marks
                       by question (§8.1); its source is the paper's seed

   The predicted papers, drawn from the archetype bank's original
   questions, arrive with each paper's exhaustive Companion (phase 6);
   until then a paper says which past paper each item is modelled on.
   Zero Governor traffic: the attempt logs its tracker session as any
   attempt does (invariant 129).                                         */
(function () {
  "use strict";
  window.KOS = window.KOS || {};
  function E() { return KOS.exams; }
  function C() { return KOS.examCompanion; }
  function IX() { return window.KOS_EXAMS && KOS_EXAMS.index; }

  function topQ(q) { return String(q).replace(/^Q0*/, "").split(/[.(]/)[0]; }
  function blueprint(a) {
    var pr = a && a.preset ? E().preset(a.preset) : null;
    var pid = C().indexPaperOf(a), ix = IX(), out = { paper: pid, board: C().boardOf(a) };
    var mins = (a && a.durationMins) || (pr && (pr.durationMins || pr.mins)) || null;
    /* a paper whose only sitting is its specimen (OCR's F201, audit U7)
       has no sitting to average: its marks, the rest as with no index */
    var real = pid && ix.papers[pid] ? ix.papers[pid].sittings.filter(function (s) { return s !== "specimen" && s !== "sample"; }) : [];
    if (pid && !real.length) { out.marks = ix.papers[pid].marks || (a && a.marks) || 60; out.questions = Math.max(6, Math.round(out.marks / 6)); out.title = ix.papers[pid].title; }
    else if (pid) {
      var p = ix.papers[pid], sits = real;
      var per = {};
      ix.questions.forEach(function (q) {
        if (q[0] !== pid || sits.indexOf(q[1]) === -1) return;
        var s = per[q[1]] || (per[q[1]] = { marks: 0, qs: {}, sec: {} });
        s.marks += q[4]; s.qs[q[2] + topQ(q[3])] = true; s.sec[q[2]] = (s.sec[q[2]] || 0) + q[4];
      });
      var keys = Object.keys(per), n = keys.length || 1;
      out.marks = p.marks;
      out.indexed = Math.round(keys.reduce(function (t, k) { return t + per[k].marks; }, 0) / n);
      out.questions = Math.round(keys.reduce(function (t, k) { return t + Object.keys(per[k].qs).length; }, 0) / n);
      out.sittings = sits.length;
      out.title = p.title;
    } else if (!pid) {
      out.marks = (a && a.marks) || 60;
      out.questions = Math.max(6, Math.round(out.marks / 6));
      out.title = a ? a.title : "Practice paper";
    }
    /* the paper's own shape, where its essentials state one: the marks of its
       extended answers, and whether every topic area is asked */
    var es = pid && KOS_EXAMS.essentials && KOS_EXAMS.essentials[pid];
    if (es && es.paper) out.shape = es.paper;
    out.mins = mins || Math.round(out.marks * (out.board === "AQA" ? 1.5 : 1.2));
    out.extra = E().extraTimeOf(a);
    out.allowed = Math.round(out.mins * (1 + out.extra / 100));
    out.perMark = Math.round(out.allowed / out.marks * 100) / 100;
    return out;
  }

  /* a practice paper: items drawn without replacement, weighted to the
     paper's leaf weights (a leaf's mean marks a sitting, else even), at
     most two from one leaf, until the marks reach the blueprint's (or
     o.marks); then short to long */
  function DD() { return KOS.examDeep; }
  /* a leaf's own short paper from the full Companion: "pack-<ref>" (its
     five-question subtopic pack) or "set-<ref>" (its whole practice set) */
  function leafPaper(a, seed) {
    var m = /^(pack|set)-(.+)$/.exec(String(seed));
    /* a leaf's pack or set comes from whichever of the assessment's papers
       holds that leaf (a school's mock reads several, §9.2) */
    var pid = m && DD() ? (DD().papersFor(a).filter(function (p) { var d = DD().data(p); return d && d.byLeaf[m[2]]; })[0] || null) : null;
    if (!m || !pid) return null;
    var d = DD().data(pid), l = d.byLeaf[m[2]];
    if (!l) return null;
    var items = m[1] === "pack" ? DD().pack(pid, l.ref).items : DD().bank(pid, [l.key]);
    if (m[1] === "set") items.sort(function (x, y) { return x.d - y.d || x.marks - y.marks; });
    var bp = blueprint(a);
    var qs = number(items), sum = items.reduce(function (s, it) { return s + it.marks; }, 0);
    return { aid: a.id, seed: String(seed), kind: m[1], title: (m[1] === "pack" ? "Subtopic pack " : "Practice set ") + l.ref, for: l.title, subject: a.subject, board: bp.board, blueprint: bp,
      questions: qs, marks: sum, mins: Math.round(bp.perMark * sum * 100 / (100 + bp.extra)), allowed: Math.round(bp.perMark * sum) };
  }
  function number(picked) {
    var LET = "abcdefghij";
    return picked.map(function (it, i) {
      return { n: it.n || i + 1, id: it.id, shape: it.arch || (it.key && KOS.examTypes ? KOS.examTypes.typeOfItem(it.key.split(":")[0], it.ref, it.qid, { item: { src: it.src } }) : null), key: it.key, ref: it.ref, title: it.title, ctx: it.ctx, fig: it.fig, src: it.src, origin: it.origin || null, marks: it.marks,
        parts: it.parts.map(function (p, j) { return { label: it.parts.length > 1 ? "(" + LET.charAt(j) + ")" : "", q: p.q, code: p.code || null, fig: p.fig, msFig: p.msFig, marks: p.marks, ms: p.ms, chips: chips(p) }; }).map(levelled) };
    });
  }
  /* a bank answer marked by level, in the authored papers' form: its scheme's
     "Level 3 (5–6 marks): …" lines become the descriptors and its "• …" lines
     the indicative content, marked mark by mark */
  var LEVEL_RE = /^Level \d+ \(\d+–\d+ marks?\): /;
  function levelled(part) {
    var lv = part.ms.filter(function (t) { return LEVEL_RE.test(t); });
    if (!lv.length) return part;
    part.levels = lv.concat(["0 marks: nothing worthy of credit."]);
    part.indicative = part.ms.filter(function (t) { return /^• /.test(t); }).map(function (t) { return t.slice(2); });
    part.ms = ["Levels of response: mark with the level descriptors (" + part.marks + ")"];
    part.chips = markChips(part.marks);
    return part;
  }
  function markChips(n) { return Array.from({ length: n }, function (x, k) { return { id: "m" + k, label: String(k + 1), value: 1, line: null }; }); }
  /* the shapes "due by pattern": in at least half the sittings, absent
     from the last two — a predicted paper leans on them a little */
  function dueShapes(pid) {
    var ix = IX(), p = ix.papers[pid], sits = p.sittings.filter(function (s) { return s !== "specimen" && s !== "sample"; }).sort();
    var last = sits.slice(-2), out = {};
    DD().data(pid).archs.forEach(function (x) {
      var f = DD().freq(pid, DD().instances(pid, x));
      var recent = DD().instances(pid, x).some(function (q) { return last.indexOf(q.sitting) !== -1; });
      if (f.enough && f.appear * 2 >= f.of && !recent) out[x.id] = true;
    });
    return out;
  }
  /* AUTHORED papers (the Exams & Papers rework §7.1, invariant 127): a
     board-faithful paper written whole for this preset
     (KOS_EXAMS.papers[preset], js/data/exams/papers/) is paper n while
     there is one; beyond them the predicted or practice papers follow. */
  function authoredList(a) {
    /* the papers ride the exams-deep bundle (invariant 168): every page that
       builds a paper is an Exams page, which waits for it (KOS.lazy NEEDS) */
    var P = window.KOS_EXAMS && KOS_EXAMS.papers;
    return P && a && a.preset && Array.isArray(P[a.preset]) ? P[a.preset].filter(Boolean) : [];
  }
  function authored(a, seed) {
    var n = parseInt(seed, 10), list = authoredList(a), src = n >= 1 ? list[n - 1] : null;
    if (!src) return null;
    var bp = Object.assign({}, blueprint(a));
    bp.mins = src.mins; bp.marks = src.marks;
    bp.allowed = Math.round(src.mins * (1 + bp.extra / 100));
    bp.perMark = Math.round(bp.allowed / src.marks * 100) / 100;
    var sid = a.subject, total = 0;
    var qs = src.questions.map(function (q) {
      var parts = q.parts.map(function (p) {
        var part = { label: p.label || "", q: p.q, code: p.code || null, marks: p.marks, ms: p.ms || [], command: p.command || "", ref: p.ref || "",
          table: p.table || null, fill: p.fill || null, levels: p.levels || null, indicative: p.indicative || null, guide: p.guide || "", dependsOn: p.dependsOn || null,
          fig: p.fig, msFig: p.msFig, shape: p.shape || null };
        /* a levels-of-response part is marked by level: one chip a mark */
        part.chips = p.levels ? markChips(p.marks) : chips(part);
        return part;
      });
      var m = parts.reduce(function (t, p) { return t + p.marks; }, 0);
      total += m;
      var first = (q.parts.filter(function (p) { return p.ref; })[0] || {}).ref;
      return { n: q.n, title: q.title || "", ctx: q.stem || "", fig: q.fig, key: first ? sid + ":" + first : null, refs: q.parts.map(function (p) { return p.ref ? sid + ":" + p.ref : null; }).filter(Boolean),
        marks: m, parts: parts, origin: "Written by KurenaiOS for this paper" };
    });
    return { aid: a.id, seed: String(n), kind: "authored", title: src.title, for: a.title, subject: a.subject, board: src.board || bp.board, blueprint: bp,
      format: src.format || null, org: src.org || "", context: src.context || "", questions: qs, marks: total, mins: src.mins, allowed: bp.allowed };
  }
  /* a mixed set of question types (KOS.examTypes, invariant 130c): one
     question of each shape its seed names. A shape since taken out of the
     Companion is left out; with none left the paper has no questions. */
  function mixPaper(a, seed) {
    var items = KOS.examTypes && KOS.examTypes.itemsOf(a, seed);
    if (!items) return null;
    var bp = blueprint(a), sum = items.reduce(function (s, it) { return s + it.marks; }, 0);
    return { aid: a.id, seed: String(seed), kind: "mix", title: "Mixed set " + /^mix-(\d+)/.exec(seed)[1], for: a.title, subject: a.subject, board: bp.board, blueprint: bp,
      questions: number(items), marks: sum, mins: Math.round(bp.perMark * sum * 100 / (100 + bp.extra)), allowed: Math.round(bp.perMark * sum) };
  }
  /* o.was: the draw as it was before papers were brought to their exact total
     (December 2026), so one sat then still opens with its own questions */
  function build(a, seed, o) {
    o = o || {};
    if (!a) return null;
    var mx = mixPaper(a, seed);
    if (mx) return mx;
    var lp = leafPaper(a, seed);
    if (lp) return lp;
    var au = authored(a, seed);
    if (au) return au;
    seed = Math.max(1, parseInt(seed, 10) || 1);
    var bp = blueprint(a), target = o.marks || bp.marks, rand = C().rng(a.id + ":paper:" + seed);
    var w = E().paperWeights ? E().paperWeights(a) : null;
    var pool = [];
    var pid = DD() ? DD().paperOf(a, true) : null;
    /* PREDICTED: the full Companion's original questions, weighted to the
       paper's high-yield leaves and its shapes due by pattern; one extended
       answer, last — or the ones its blueprint's shape names (OCR's F201: a
       6 and a 9), with every topic area of the scope asked */
    if (pid) {
      var due = dueShapes(pid), ext = null, shape = bp.shape || null, exts = [], sect = {};
      DD().bank(pid, E().leaves(a)).forEach(function (it) {
        if (it.extended && shape) { exts.push(it); return; }
        if (it.extended) { if (!ext || rand() < 0.5) ext = it; return; }
        var lw = w && w.leaves[it.key] ? w.leaves[it.key].mean : 0.5;
        pool.push({ it: it, w: (0.5 + lw) * (due[it.arch] ? 1.5 : 1) * (it.d === 3 ? 1.2 : 1), r: rand() });
      });
      exts = shape ? extendeds(a, seed, exts, shape.extended) : ext ? [ext] : [];
      /* a paper in sections (Edexcel's Paper 3: Statistics, then Mechanics)
         picks each to its own share of the marks and keeps them in order */
      var left = target - exts.reduce(function (t, x) { return t + x.marks; }, 0), pr = null;
      var secs = shape && shape.sections ? shape.sections.map(function (s) {
        return { s: s, pool: pool.filter(function (c) { var n = E().nodeOf(c.it.key); return n && n.paper === s.paper; }) };
      }).filter(function (x) { return x.pool.length; }) : [];
      if (secs.length > 1) {
        var share = secs.reduce(function (t, x) { return t + x.s.marks; }, 0);
        pr = { picked: [], sum: 0 };
        secs.forEach(function (x) {
          var one = pick(x.pool, Math.round(left * x.s.marks / share), false, o.was);
          if (one.picked.length) sect[pr.picked.length] = x.s.title + " · " + one.sum + " marks";
          pr.picked = pr.picked.concat(one.picked); pr.sum += one.sum;
        });
      } else pr = pick(pool, left, !!(shape && shape.areas), o.was);
      exts.forEach(function (x) { pr.picked.push(x); pr.sum += x.marks; });
      return { aid: a.id, seed: seed, kind: "predicted", title: "Predicted paper " + seed, for: a.title, subject: a.subject, board: bp.board, blueprint: bp,
        questions: number(pr.picked).map(function (q, i) { if (sect[i]) q.section = sect[i]; return q; }), marks: pr.sum, mins: minsFor(bp, pr.sum), allowed: allowedFor(bp, pr.sum) };
    }
    E().leaves(a).forEach(function (k) {
      var info = C().leafInfo(k);
      C().itemsOf(info).forEach(function (it) {
        if (!it.marks || it.parts.some(function (p) { return !p.ms.length; })) return;
        var lw = w && w.leaves[k] ? w.leaves[k].mean : 1;
        pool.push({ it: it, w: 0.5 + lw, r: rand() });
      });
    });
    var pk = pick(pool, target, false, o.was), sum = pk.sum;
    var qs = number(pk.picked);
    return { aid: a.id, seed: seed, kind: "practice", title: "Practice paper " + seed, for: a.title, subject: a.subject, board: bp.board, blueprint: bp,
      questions: qs, marks: sum, mins: minsFor(bp, sum), allowed: allowedFor(bp, sum) };
  }
  /* EX-25: a paper of the board paper's marks takes its own time, never a
     minute short from rounding a per-mark rate */
  function minsFor(bp, sum) { return sum === bp.marks ? bp.mins : Math.round(bp.perMark * sum * 100 / (100 + bp.extra)); }
  function allowedFor(bp, sum) { return sum === bp.marks ? bp.allowed : Math.round(bp.perMark * sum); }

  /* one extended answer of each size the shape names, in its order: one wholly
     inside the scope first, then one mainly about it, then one that touches it.
     Each size turns with the seed, so the next paper sets different ones, from
     the start that puts two on the same leaf together least often. */
  function extendeds(a, seed, items, sizes) {
    var on = {}, turns = [];
    E().leaves(a).forEach(function (k) { on[k] = true; });
    function inside(r) { return on[a.subject + ":" + r]; }
    function clash(x, y) { return x.refs.some(function (r) { return y.refs.indexOf(r) !== -1; }); }
    sizes.forEach(function (m) {
      /* 0: one extended answer of any size (a Paper 1 program is 9 to 12) */
      var all = items.filter(function (it) { return !m || it.marks === m; });
      var list = all.filter(function (it) { return it.refs.every(inside); });
      if (!list.length) list = all.filter(function (it) { return inside(it.refs[0]); });
      if (!list.length) list = all;
      if (!list.length) return;
      list = C().shuffle(list, C().rng(a.id + ":extended:" + m));
      var from = 0, least = Infinity;
      list.forEach(function (x, k) {
        var n = 0;
        for (var t = 0; t < 60; t++) if (turns.some(function (f) { return clash(f(t), list[(t + k) % list.length]); })) n++;
        if (n < least) { least = n; from = k; }
      });
      turns.push(function (t) { return list[(t + from) % list.length]; });
    });
    return turns.map(function (f) { return f(seed); });
  }
  /* weighted order (an exponential race, −ln r ÷ weight, stable by seed),
     at most two items a leaf, until the marks reach the target; then short
     to long */
  function pick(pool, target, areas, was) {
    var picked = [], sum = 0, perLeaf = {};
    pool.sort(function (x, y) { return (-Math.log(x.r || 1e-9) / x.w) - (-Math.log(y.r || 1e-9) / y.w); });
    /* a paper that asks every topic area takes each one's first item first */
    if (areas) {
      var seen = {}, first = [], rest = [];
      pool.forEach(function (c) { var n = E().nodeOf(c.it.key), u = n ? n.parent || n.unit : c.it.ref; (seen[u] ? rest : first).push(c); seen[u] = true; });
      pool = first.concat(rest);
    }
    pool.forEach(function (c) {
      if (sum >= target) return;
      if ((perLeaf[c.it.key] || 0) >= 2) return;
      if (sum + c.it.marks > target) return;
      picked.push(c.it); sum += c.it.marks; perLeaf[c.it.key] = (perLeaf[c.it.key] || 0) + 1;
    });
    /* EX-25: a paper short of its blueprint's marks is topped up with the
       largest unpicked item that fits the gap (a third from one leaf is
       allowed here), so a 100-mark paper is 100 marks */
    var gap = target - sum;
    if (gap > 0) {
      var fill = pool.filter(function (c) { return picked.indexOf(c.it) === -1 && c.it.marks <= gap; })
        .sort(function (x, y) { return y.it.marks - x.it.marks; })[0];
      if (fill) { picked.push(fill.it); sum += fill.it.marks; }
      /* nothing fits the gap exactly: the item that overshoots least */
      if (sum < target) {
        var over = pool.filter(function (c) { return picked.indexOf(c.it) === -1; })
          .sort(function (x, y) { return x.it.marks - y.it.marks; })[0];
        if (over && sum + over.it.marks - target <= 2) { picked.push(over.it); sum += over.it.marks; }
      }
    }
    if (sum !== target && !was) sum += toTotal(pool, picked, target - sum, areas);
    picked.sort(function (x, y) { return x.marks - y.marks || (x.id < y.id ? -1 : 1); });
    return { picked: picked, sum: sum };
  }
  /* #664: a paper a mark or two out is brought to its board's total: one
     question is swapped for another, or for two (or two for one), the
     difference being exactly what is out. The likeliest question comes in,
     the least likely goes out, and no topic area loses its only question.
     Changes `picked`; answers the marks it moved (0: the bank cannot). */
  function toTotal(pool, picked, by, areas) {
    var out = picked.slice().reverse(), rest = pool.map(function (c) { return c.it; }).filter(function (it) { return picked.indexOf(it) === -1; });
    function area(it) { var n = E().nodeOf(it.key); return n ? n.parent || n.unit : it.ref; }
    function fits(go, come) {
      var next = picked.filter(function (x) { return go.indexOf(x) === -1; }).concat(come), n = {};
      if (next.some(function (x) { return (n[x.key] = (n[x.key] || 0) + 1) > 3; })) return false;
      return !areas || go.every(function (x) { return next.some(function (y) { return area(y) === area(x); }); });
    }
    function pairs(list) { return function (fn) { for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) if (fn([list[i], list[j]])) return true; return false; }; }
    function singles(list) { return function (fn) { return list.some(function (x) { return fn([x]); }); }; }
    function m(l) { return l.reduce(function (t, x) { return t + x.marks; }, 0); }
    var none = function (fn) { return fn([]); }, found = null;
    [[none, singles(rest)], [singles(out), none], [singles(out), singles(rest)], [singles(out), pairs(rest)], [pairs(out), singles(rest)]].some(function (w) {
      return w[0](function (go) { return w[1](function (come) {
        if (m(come) - m(go) !== by || !fits(go, come)) return false;
        found = { go: go, come: come };
        return true;
      }); });
    });
    if (!found) return 0;
    found.go.forEach(function (x) { picked.splice(picked.indexOf(x), 1); });
    found.come.forEach(function (x) { picked.push(x); });
    return by;
  }
  /* mark points from a scheme's lines: "[M1 A1]", "M1", "(1)", "[2 marks]".
     When the lines do not add up to the part's marks, one chip a mark. */
  var CODE_RE = /(?:^|[^A-Za-z0-9])([dD]{0,2})([MAB])(\d+)(dd|d|ft|\*|cso|oe|awrt)?(?=[^A-Za-z0-9]|$)/g;
  function chips(part) {
    var out = [], lastM = null;
    var lastAny = null;
    (part.ms || []).forEach(function (line, li) {
      var t = String(line);
      /* the worked answer's "**Answer:**" line is the model answer, never a
         mark point: a bracket in it (f(2) = 0) is not "(2)" marks */
      if (/^\s*\*\*Answer:\*\*/.test(t)) return;
      /* every form Edexcel writes (CM-15): M1 A1 B1, dM1 or DM1 or ddM1,
         a dependent dA1 or dB1, M1d or M1dd, A1ft, A1*, A1cso, B1oe */
      var codes = [], x;
      CODE_RE.lastIndex = 0;
      while ((x = CODE_RE.exec(t))) codes.push({ pre: x[1].toLowerCase(), k: x[2], n: +x[3], suf: (x[4] || "").toLowerCase() });
      if (codes.length) {
        codes.forEach(function (c) {
          var dep = !!c.pre || c.suf === "d" || c.suf === "dd";
          var label = (c.pre ? "d".repeat(c.pre.length) : "") + c.k + c.n + (c.suf && c.suf !== "awrt" && c.suf !== "oe" ? c.suf : "");
          var chip = { id: li + ":" + out.length, label: label, value: c.n || 1, line: li };
          if (c.k === "M" && dep) chip.needs = lastM;
          else if (c.k === "A" && lastM) chip.needs = lastM;
          else if (dep && lastAny) chip.needs = lastAny;
          if (c.k === "M") lastM = chip.id;
          lastAny = chip.id;
          out.push(chip);
        });
        return;
      }
      /* a trailing "(n)" first, so a scheme line's own brackets (VARCHAR(20)) are not marks */
      var m = /\((\d+)\)\s*$/.exec(t) || /\[(\d+) marks?\]|\((\d+)\)/.exec(t);
      if (m && m.length === 2) m = [m[0], null, m[1]];
      var n = m ? +(m[1] || m[2]) : 0;
      for (var i = 0; i < n; i++) out.push({ id: li + ":" + out.length, label: "✓", value: 1, line: li });
    });
    var total = out.reduce(function (s, c) { return s + c.value; }, 0);
    if (total !== part.marks) {
      out = [];
      for (var k = 0; k < part.marks; k++) out.push({ id: "m" + k, label: String(k + 1), value: 1, line: null });
    }
    return out;
  }
  /* a chip whose parent is not ticked scores nothing (dM/A needs M) */
  function partScore(part, ticks) {
    var on = function (c) { return !!ticks[c.id]; };
    return part.chips.reduce(function (s, c) {
      if (!on(c)) return s;
      if (c.needs && !part.chips.some(function (p) { return p.id === c.needs && on(p); })) return s;
      return s + c.value;
    }, 0);
  }
  /* a part's name: AQA's labels already carry the question (01.1); any other
     is the question's number and a letter. Attempts logged before 31 December
     2026 kept "101.1" for AQA's: partNameWas finds those rows. */
  function partName(q, p) { var l = String(p.label || ""); return /^\d/.test(l) ? l : q.n + l; }
  function partNameWas(q, p) { return q.n + (p.label || ""); }
  function partMarked(t) { return !!(t && Object.keys(t).some(function (k) { return t[k]; })); }
  /* ticks[n][partIndex][chipId] → one attempt */
  function toAttempt(paper, ticks, meta) {
    meta = meta || {};
    var questions = [], total = 0, max = 0;
    paper.questions.forEach(function (q) {
      q.parts.forEach(function (p, j) {
        var t = (ticks && ticks[q.n] && ticks[q.n][j]) || {}, marked = partMarked(t);
        var got = marked ? partScore(p, t) : null;
        var row = { q: partName(q, p), max: p.marks, got: got, refs: [p.ref ? paper.subject + ":" + p.ref : q.key] };
        if (p.shape || q.shape) row.shape = p.shape || q.shape;   /* its question type (invariant 130c) */
        if (q.id && KOS.examTypes) row.item = KOS.examTypes.mark(q);
        questions.push(row);
        if (got != null) total += got;
        max += p.marks;
      });
    });
    var marked = questions.filter(function (x) { return x.got != null; }).length;
    return {
      kind: "paper", paper: paper.title + " · " + (paper.org || paper.for), topic: paper.title, subject: paper.subject,
      marks: marked ? total : null, max: max, date: meta.date || KOS.srs.todayISO(),
      assessmentId: paper.aid, role: "practice", source: { kind: "custom-mock", ref: paper.aid + ":" + paper.seed },
      timed: !!meta.timed, mins: meta.mins || null, conditions: meta.timed ? "exam" : "untimed",
      predicted: meta.predicted != null ? meta.predicted : null,
      questions: questions, notes: meta.notes || (meta.breaks ? "Rest breaks: " + meta.breaks : "")
    };
  }

  KOS.examPaper = { blueprint: blueprint, build: build, authored: authored, authoredList: authoredList, chips: chips, partScore: partScore, partMarked: partMarked, partName: partName, partNameWas: partNameWas, toAttempt: toAttempt };
})();

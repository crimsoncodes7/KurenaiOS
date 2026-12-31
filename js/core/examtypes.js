/* Kurenai OS — core/examtypes.js · KOS.examTypes
   QUESTION-TYPE MASTERY (invariant 130c). A question type is a SHAPE of the
   full Companion (KOS.examDeep). How you do on each is READ from the marks
   you have logged, question by question, in the tracker (invariant 124):
   nothing here is stored, so it syncs, merges, backs up and is undone with
   the attempts themselves.

     place(e, q)      the shape a marked question asked, or null:
                      1 the row's own `shape` (a paper sat in the app);
                      2 a past paper's question, by the index's tag;
                      3 an older app paper, rebuilt from its seed, only when
                        EVERY row's label, marks and topic still agree;
                      4 a topic that holds exactly one shape.
                      An exam question answered on its own is placed by
                      typeOfItem: the hand-checked table, the real question
                      it is modelled on, else 4.
                      A row none of these can place is counted, never guessed.
     table(a)         every shape in an assessment's scope, a paper at a
                      time, with its last five tries, its state and how much
                      it is worth
     weakest(a, n)    the ones costing the most marks, worst first
     mix(a)           the next mixed set: up to eight types, the weakest
                      first, then those asked most that you have not tried,
                      in a shuffled order — its seed says which
     paper(a, seed)   that set as a paper (KOS.examPaper builds it)

   A seed is `mix-<n>-<codes>`, four characters a shape, so any device (and
   the review page a month later) builds the same questions. Zero Governor
   traffic (invariant 129).                                              */
(function () {
  "use strict";
  window.KOS = window.KOS || {};
  function E() { return KOS.exams; }
  function DD() { return KOS.examDeep; }
  function DP() { return (window.KOS_EXAMS && KOS_EXAMS.deep) || {}; }
  var LAST = 5, SIZE = 8, STALE_DAYS = 60, SECURE = 0.8, WEAK = 0.5;
  var MIX_RE = /^mix-(\d{1,4})-((?:[0-9a-z]{4}){1,8})$/;

  /* ---------------- a shape's short code ---------------- */
  function hash32(id) {
    var h = 2166136261;
    for (var i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function code(id) { return ("000" + (hash32(id) % 1679616).toString(36)).slice(-4); }

  /* ---------------- the subject's shapes ---------------- */
  /* the papers of a subject with a full Companion; two papers over one set
     of leaves (Edexcel's 1 and 2) are read once */
  function papersOf(sid) {
    return Object.keys(DP()).filter(function (p) { var d = DD().data(p); return d && d.sid === sid; })
      .filter(function (p, i, all) { return !all.slice(0, i).some(function (q) { return DP()[q].leaves === DP()[p].leaves; }); });
  }
  function holder(sid, id) {
    return papersOf(sid).filter(function (p) { return !!DD().data(p).byArch[id]; })[0] || null;
  }

  /* ---------------- 2: a past paper's question ---------------- */
  var IXC = {};
  function indexMap(pid) {
    var d = DD().data(pid);
    if (IXC[pid] && IXC[pid].d === d) return IXC[pid].map;
    var map = {};
    if (d) {
      var t = KOS.examCompanion && KOS.examCompanion.tags ? KOS.examCompanion.tags() : null;
      d.archs.concat(d.extended ? [d.extended] : []).forEach(function (x) {
        DD().instances(pid, x).forEach(function (q) {
          var k = q.sitting + "|" + (q.section && q.section !== "A" ? q.section.charAt(0) + " " : "") + q.q;
          var own = !!(t && t.of[KOS.examStats.qkey([q.paper, q.sitting, q.section, q.q])] === x.id);
          /* the catalogue's own tag before a shape's pattern; "*" is the same
             question named without its section */
          [k, "*" + q.sitting + "|" + q.q].forEach(function (y) { (map[y] = map[y] || [])[own ? "unshift" : "push"](x.id); });
        });
      });
    }
    IXC[pid] = { d: d, map: map };
    return map;
  }

  /* an exam question of a topic's own material says which real question it
     is modelled on ("AQA June 2025 · P1 Q03.4"): its type is that
     question's, and only when that type belongs to the same topic */
  var SRC = /^(AQA|Edexcel) (Specimen|(?:(June|Oct|Nov)[a-z]* )?(\d{4})) · P(\d) (Q\d+(?:\.\d+)?)/, MONTH = { June: "06", Oct: "10", Nov: "11" };
  function fromSrc(sid, ref, src) {
    var m = SRC.exec(String(src || "")), pid = m ? { compsci: "aqa-7517-", maths: "edexcel-9ma0-" }[sid] + m[5] : null, d = pid && DP()[pid] ? DD().data(pid) : null;
    if (!d) return null;
    var ids = indexMap(pid)["*" + (m[4] ? m[4] + "-" + MONTH[m[3] || "June"] : "specimen") + "|" + m[6]] || [];
    return ids.filter(function (id) { return d.byArch[id].ref === ref; })[0] || null;
  }
  /* the type of a topic's own exam question: the hand-checked table
     (js/data/exams/types-<subject>.js, KOS_EXAMS.typeOf) where it names one,
     else the real question it is modelled on, else a one-shape topic */
  function typeOfItem(sid, ref, id, it) {
    var t = ((window.KOS_EXAMS && KOS_EXAMS.typeOf) || {})[sid], named = t && t[ref + "#" + id];
    return (named && holder(sid, named) ? named : null) || (it && fromSrc(sid, ref, it.item.src)) || onlyShape(sid, ref);
  }
  function onlyShape(sid, ref) {
    var leaf = null;
    papersOf(sid).some(function (p) { leaf = DD().data(p).byLeaf[ref] || null; return !!leaf; });
    return leaf && leaf.archetypes.length === 1 ? leaf.archetypes[0].id : null;
  }

  /* ---------------- 3: an older paper sat in the app ---------------- */
  var BUILT = {};
  function rebuilt(e) {
    var ref = e.source && e.source.kind === "custom-mock" ? String(e.source.ref || "") : "", i = ref.indexOf(":");
    if (i < 1) return null;
    var a = E().get(ref.slice(0, i)), key = ref + "|" + (a ? a.updatedAt : "");
    if (!a || !KOS.examPaper) return null;
    if (!Object.prototype.hasOwnProperty.call(BUILT, key)) BUILT[key] = [];
    /* the paper as it is drawn now, else as it was before its total was made
       exact (December 2026): the one whose rows are this attempt's */
    var qs = e.questions || [];
    for (var w = 0; w < 2; w++) {
      if (BUILT[key][w] === undefined) BUILT[key][w] = rowsOf(a, ref.slice(i + 1), !!w);
      var b = BUILT[key][w];
      if (b && b.n === qs.length && qs.every(function (q) { var x = b.by[q.q]; return x && x.max === q.max && (!x.key || (q.refs || []).some(function (r) { return r === x.key || r === x.own; })); })) return b.by;
    }
    return null;
  }
  function rowsOf(a, seed, was) {
    try {
      var EP = KOS.examPaper, p = EP.build(a, seed, was ? { was: true } : null), by = {}, n = 0;
      (p && p.questions || []).forEach(function (q) { q.parts.forEach(function (x) { by[EP.partName(q, x)] = by[EP.partNameWas(q, x)] = { max: x.marks, key: q.key, own: x.ref ? a.subject + ":" + x.ref : q.key, shape: x.shape || q.shape || null, hand: p.kind === "authored" }; n++; }); });
      return { by: by, n: n };
    } catch (x) { return null; }   /* a paper that will not build places nothing */
  }

  function place(e, q) {
    var sid = e.subject;
    if (!sid) return null;
    if (q.shape && holder(sid, q.shape)) return q.shape;
    var src = e.source || {}, m;
    if (src.kind === "past-paper" && (m = /^(.+):([^:]+)$/.exec(src.ref || "")) && DP()[m[1]]) {
      var hit = indexMap(m[1])[m[2] + "|" + q.q];
      if (hit) return hit[0];
    }
    var refs = q.refs || [];
    if (src.kind === "custom-mock") {
      /* an older row of a question in parts carries its first part's topic:
         the part's own is known only from the paper */
      var b = rebuilt(e), x = b && b[q.q];
      if (x && x.shape) return x.shape;
      /* a written paper's parts are typed by hand: one left without a type
         was left on purpose, whatever its topic holds */
      if (x && x.hand) return null;
      if (x) refs = x.own ? [x.own] : [];
      else if (/\D/.test(q.q)) return null;
    }
    return refs.length === 1 ? onlyShape(sid, refs[0].slice(sid.length + 1)) : null;
  }

  /* the question a row's part belongs to: "3(b)" → "3", "Q11.4" → "Q11" */
  function wholeOf(q) { var m = /^(.*?\d+)(?:[(.a-z].*)?$/.exec(String(q)); return m ? m[1] : String(q); }

  /* every marked question of a subject, by shape, newest first: the
     attempts' rows, and the exam questions answered one at a time (their
     tries, KOS.questions) */
  function evidence(sid) {
    var by = {}, placed = 0, unplaced = 0, Q = KOS.questions, items = (KOS.store.state.questions || {}).items || {};
    if (Q) Object.keys(items).forEach(function (k) {
      var p = k.indexOf("e:" + sid + ":") === 0 ? Q.parse(k) : null;
      var tries = p ? Q.tries(k).filter(function (t) { return t.max > 0 && t.got != null; }) : [];
      if (!tries.length) return;
      var id = typeOfItem(sid, p.ref, p.id, Q.itemOf(k));
      if (!id) { unplaced += tries.length; return; }
      placed += tries.length;
      tries.forEach(function (t) { (by[id] = by[id] || []).push({ got: Math.min(t.got, t.max), max: t.max, date: t.d, n: t.ts || 0, key: k }); });
    });
    (KOS.tracker ? KOS.tracker.all() : []).forEach(function (e, i) {
      if (e.subject !== sid) return;
      var one = {};      /* the parts of one question that ask the same type are one try */
      (e.questions || []).forEach(function (q) {
        if (q.got == null || !(q.max > 0)) return;
        var id = place(e, q);
        if (!id) { unplaced++; return; }
        placed++;
        var k = wholeOf(q.q) + "|" + id, t = one[k];
        if (t) { t.got += Math.min(q.got, q.max); t.max += q.max; return; }
        (by[id] = by[id] || []).push(one[k] = { got: Math.min(q.got, q.max), max: q.max, date: e.date, n: (e.added || 0) + i / 1000, uid: e.uid, q: q.q });
      });
    });
    Object.keys(by).forEach(function (id) { by[id].sort(function (x, y) { return x.date < y.date ? 1 : x.date > y.date ? -1 : y.n - x.n; }); });
    return { by: by, placed: placed, unplaced: unplaced };
  }

  function daysSince(iso) { return KOS.srs.daysBetween ? KOS.srs.daysBetween(iso, KOS.srs.todayISO()) : Math.round((Date.parse(KOS.srs.todayISO()) - Date.parse(iso)) / 86400000); }
  /* the last five tries, marks got over marks there were */
  function measure(tries) {
    var t = (tries || []).slice(0, LAST), got = 0, max = 0;
    t.forEach(function (x) { got += x.got; max += x.max; });
    var rate = max ? got / max : null, last = t[0] ? t[0].date : null;
    var state = !t.length ? "new" : rate < WEAK ? "weak" : rate < SECURE || t.length < 2 ? "building" : "secure";
    return { tries: (tries || []).length, used: t.length, got: got, max: max, rate: rate, last: last, state: state, stale: !!last && daysSince(last) > STALE_DAYS };
  }
  /* does the index hold the whole of a paper? CS Paper 1's stops at Section
     A, so a type it never shows there may still be asked every year */
  function indexedWhole(pid) {
    var ix = window.KOS_EXAMS && KOS_EXAMS.index, p = ix && ix.papers[pid], sum = 0, on = {}, n = 0;
    if (!p || !p.marks) return false;
    if (WHOLE[pid] && WHOLE[pid].ix === ix) return WHOLE[pid].is;
    ix.questions.forEach(function (q) { if (q[0] === pid) { sum += q[4]; if (!on[q[1]]) { on[q[1]] = true; n++; } } });
    WHOLE[pid] = { ix: ix, is: n > 0 && sum / n >= p.marks * 0.8 };
    return WHOLE[pid].is;
  }
  var WHOLE = {};
  /* a type's marks in an average sitting of one paper, 0 when it is indexed
     whole and never asked it, null when there is too little to say */
  function seen(pid, id) {
    var x = DD().data(pid) && DD().data(pid).byArch[id], f = x && DD().freq(pid, DD().instances(pid, x));
    if (!f || !f.enough) return null;
    return f.lo != null ? (f.lo + f.hi) / 2 * f.appear / f.of : indexedWhole(pid) ? 0 : null;
  }
  /* what a type is worth to an exam: its marks in an average sitting. Papers
     over one set of topics (Edexcel's 1 and 2) are read together: by an exam
     that is neither of them, and by either for a type only the other has
     asked. Asked by none, next to nothing; with too few sittings to say, the
     marks its own questions carry */
  function worth(pid, x, practice, own) {
    var mine = own === pid ? seen(pid, x.id) : null;
    if (mine) return mine;
    var all = Object.keys(DP()).filter(function (p) { return p === pid || DP()[p].leaves === DP()[pid].leaves; }).map(function (p) { return seen(p, x.id); }).filter(function (v) { return v != null; });
    if (all.length) return Math.max(0.05, all.reduce(function (s, v) { return s + v; }, 0) / all.length);
    var vs = practice.length ? practice : x.variations.map(function (v) { return { marks: v.m }; });
    return vs.length ? vs.reduce(function (s, p) { return s + p.marks; }, 0) / vs.length / 4 : 0.5;
  }

  function table(a) {
    var pids = DD() ? DD().papersFor(a) : [];
    if (!pids.length) return null;
    var ev = evidence(a.subject), on = {}, out = { papers: [], rows: [], placed: ev.placed, unplaced: ev.unplaced, count: { weak: 0, building: 0, secure: 0, "new": 0 } };
    E().leaves(a).forEach(function (k) { on[k] = true; });
    var own = KOS.examCompanion.indexPaperOf(a);
    pids.forEach(function (pid) {
      var d = DD().data(pid), rows = [];
      function add(x, leaf) {
        var mine = leaf ? leaf.practice.filter(function (p) { return p.arch === x.id; }) : x.practice || [];
        var r = Object.assign({ id: x.id, pid: pid, title: x.title, ref: leaf ? leaf.ref : null, leaf: leaf ? leaf.title : "Extended answers", unit: leaf ? leaf.unit : "extended", unitTitle: leaf ? leaf.unitTitle || leaf.unit : "Extended answers", extended: !leaf, worth: worth(pid, x, mine, own) }, measure(ev.by[x.id]));
        /* the marks it is likely to cost: a single try counts for less */
        r.need = r.tries ? (1 - (r.got + 1) / (r.max + 2)) * r.worth : 0;
        rows.push(r); out.rows.push(r); out.count[r.state]++;
      }
      d.leaves.forEach(function (l) { if (on[l.key]) l.archetypes.forEach(function (x) { add(x, l); }); });
      /* the long answers, when one of them is on something in the scope */
      if (d.extended && rows.length && inScope(d.sid, d.extended.practice, on).length) add(d.extended, null);
      if (rows.length) out.papers.push({ pid: pid, title: d.title, board: d.board, rows: rows });
    });
    return out.rows.length ? out : null;
  }
  function inScope(sid, practice, on) { return practice.filter(function (p) { return !(p.refs || []).length || p.refs.some(function (r) { return on[sid + ":" + r]; }); }); }
  /* by the marks it costs alone: a Weak type hardly ever asked comes after a
     Building one asked for seven marks every year */
  function byNeed(x, y) { return y.need - x.need || (x.id < y.id ? -1 : 1); }
  /* a type that has only ever got full marks costs nothing, however few its tries */
  function weakOf(rows) { return rows.filter(function (r) { return (r.state === "weak" || r.state === "building") && r.got < r.max; }).sort(byNeed); }
  function weakest(a, n) { var t = table(a); return t ? weakOf(t.rows).slice(0, n || 5) : []; }

  /* ---------------- the mixed set ---------------- */
  function mixesDone(a) {
    var n = 0;
    KOS.tracker.all().forEach(function (e) {
      var m = e.source && e.source.kind === "custom-mock" && String(e.source.ref || "").indexOf(a.id + ":mix-") === 0 ? /:mix-(\d+)-/.exec(e.source.ref) : null;
      if (m) n = Math.max(n, +m[1]);
    });
    return n;
  }
  function mix(a, tab) {
    var t = tab || table(a);
    if (!t) return null;
    var picks = [], leaf = {}, ext = false;
    function take(r) {
      if (picks.length >= SIZE || picks.indexOf(r) !== -1) return;
      if (r.extended ? ext : (leaf[r.pid + r.ref] || 0) >= 2) return;   /* one long answer; two types a topic */
      if (r.extended) ext = true; else leaf[r.pid + r.ref] = (leaf[r.pid + r.ref] || 0) + 1;
      picks.push(r);
    }
    var weak = weakOf(t.rows), stale = t.rows.filter(function (r) { return r.state === "secure" && r.stale; }).sort(byNeed);
    var fresh = t.rows.filter(function (r) { return r.state === "new" && !r.extended; }).sort(function (x, y) { return y.worth - x.worth || (x.id < y.id ? -1 : 1); });
    /* two places are kept for types you have not met, while there are any,
       and one for a type gone stale */
    weak.slice(0, SIZE - Math.min(2, fresh.length) - Math.min(1, stale.length)).forEach(take);
    stale.slice(0, 1).forEach(take);
    fresh.forEach(take);
    t.rows.filter(function (r) { return r.state === "building" && r.got === r.max; }).sort(byNeed).forEach(take);   /* full marks once: ask again */
    weak.concat(stale).forEach(take);
    if (!picks.length) t.rows.slice().sort(function (x, y) { return (x.last || "") < (y.last || "") ? -1 : 1; }).forEach(take);
    var n = mixesDone(a) + 1;
    var order = KOS.examCompanion.shuffle(picks.slice().sort(function (x, y) { return x.id < y.id ? -1 : 1; }), KOS.examCompanion.rng(a.id + ":mix:" + n));
    var seed = "mix-" + n + "-" + order.map(function (r) { return code(r.id); }).join("");
    var p = paper(a, seed);
    return { n: n, seed: seed, picks: order, marks: p.marks, mins: p.allowed, known: picks.some(function (r) { return r.tries > 0; }) };
  }
  function isMix(seed) { return MIX_RE.test(String(seed || "")); }
  /* the question set n asks of a type: each has its own draw for every set,
     the best not asked since the last time round, and never the one just
     asked. So set n + 1 asks another, and a question added to the type later
     seldom changes what an early set asked */
  function draw(pool, n) {
    var left = [], at = null;
    for (var k = 1; k <= n; k++) {
      var best = 0, top = -1, again = !left.length && pool.length > 1 ? at : null;
      if (!left.length) left = pool.slice();
      left.forEach(function (it, i) { var h = hash32(k + "|" + it.id); if (it !== again && h > top) { top = h; best = i; } });
      at = left.splice(best, 1)[0];
    }
    return at;
  }
  /* a question's own mark, kept on its row, so Review can tell whether the
     paper it rebuilds still asks the question that was answered. Made of the
     words asked and never of its id: most ids are places in a list, and new
     content can stand in the same place */
  function mark(q) { return hash32(JSON.stringify([q.ctx || "", q.parts.map(function (p) { return [p.marks, p.q]; })])).toString(36); }
  /* one question of each coded shape, with its number in the set (a shape
     since taken out leaves the others' numbers as they were) */
  function itemsOf(a, seed) {
    var m = MIX_RE.exec(String(seed || ""));
    if (!m) return null;
    var n = +m[1], ids = {}, own = DD().papersFor(a), on = {};
    E().leaves(a).forEach(function (k) { on[k] = true; });
    own.concat(papersOf(a.subject)).forEach(function (pid) {
      var d = DD().data(pid);
      if (d && d.sid === a.subject) d.archs.concat(d.extended ? [d.extended] : []).forEach(function (x) { var c = code(x.id); if (!ids[c]) ids[c] = { pid: pid, id: x.id }; });
    });
    return m[2].match(/.{4}/g).map(function (c, i) {
      var at = ids[c], pool = at ? DD().itemsOfShape(at.pid, at.id) : [];
      if (!pool.length) return null;
      var d = DD().data(at.pid);
      if (d.extended && d.extended.id === at.id) {
        var ok = {}, some = inScope(d.sid, d.extended.practice, on);
        some.forEach(function (p) { ok[p.id] = true; });
        if (some.length) pool = pool.filter(function (it) { return ok[it.id]; });
      }
      return Object.assign({}, draw(pool, n), { n: i + 1 });
    }).filter(Boolean);
  }

  KOS.examTypes = { place: place, evidence: evidence, measure: measure, table: table, weakest: weakest, fromSrc: fromSrc, typeOfItem: typeOfItem, mix: mix, isMix: isMix, itemsOf: itemsOf,
    paper: function (a, seed) { return paper(a, seed); }, code: code, mark: mark, papersOf: papersOf, LAST: LAST, SIZE: SIZE, STALE_DAYS: STALE_DAYS,
    _reset: function () { IXC = {}; BUILT = {}; WHOLE = {}; } };
  function paper(a, seed) { return KOS.examPaper.build(a, seed); }
})();

/* Kurenai OS — js/core/repair-examkeys.js
   CC-29 / CM-31's clean-up. From kos-integrity-12 (16 November 2026) until
   this fix, a real (lazy) boot never derived a topic's exam questions from
   its worked cards: each content file skipped every key lazy-index's
   stand-ins already held. So a topic's list was its authored items and then
   its banks, and a bank item's key (`e:<sid>:<ref>:<oi>`) was its place in
   that SHORT list. With the derived items back (between the authored ones
   and the banks, as before 16 November and in every test), each bank item
   is D places further on, D being the topic's derived count.

   The map is read from the layout KOS.content.extend recorded when the
   banks were laid over the topic (never inferred): `_examBase` is the list's
   length then, `_examD` how many of those were derived (tagged `_derived`),
   so the short list's banks began at `_examBase - _examD`. A Computer
   Science bank item that repeats a worked card is dropped from the full
   list (`_examDrop`, its paper key); an answer to it goes to that twin.

   An answer given in that window (a try dated on or after 16 Nov with no
   `v`, the layout stamp `KOS.questions.answer` writes from this fix on) is
   moved from its short-list key to its full-list key, stamped. A key that
   never moved (an authored item, a topic with no banks or nothing derived)
   keeps its tries, stamped, so the repair settles. The schedule moves only
   when every try at the old key moved and the schedule was rated in the
   window; one rated before 16 November belongs to the question still at
   that key. Handwritten answers keep their keys; the plan counts any made
   in the window. An AUTOMATIC repair (invariant 1a: a verified checkpoint
   first), `repeat`: computed from the data alone. Under Save-Data it waits
   until the topics' words are in by other means (invariant 168). */
(function () {
  "use strict";
  var KOS = window.KOS = window.KOS || {};
  var ID = "exam-keys-full-layout", FROM = "2026-11-16", LAYOUT = 2;

  function st() { return KOS.store.state; }
  function items() { var q = st().questions; return q && q.items && typeof q.items === "object" ? q.items : {}; }
  /* the tries of a record written in the short layout */
  function shortTries(rec) {
    var t = rec && rec.tries && typeof rec.tries === "object" ? rec.tries : {};
    return Object.keys(t).filter(function (id) { var r = t[id]; return r && !r.v && String(r.d || "") >= FROM; });
  }
  function candidates() {
    var I = items(), P = KOS.questions;
    return Object.keys(I).filter(function (k) {
      var p = P.parse(k);
      return p && p.kind === "exam" && /^\d+$/.test(p.id) && shortTries(I[k]).length > 0;
    });
  }
  function due() { return KOS.questions && KOS.questions.parse ? candidates().length > 0 : false; }
  function bundlesOf(keys) {
    var subjects = {};
    keys.forEach(function (k) { subjects[KOS.questions.parse(k).sid] = true; });
    return Object.keys(subjects).map(function (s) { return KOS.lazy && KOS.lazy.contentOf ? KOS.lazy.contentOf(s) : null; }).filter(Boolean);
  }
  function stubbed(e) { return !!(e && KOS.lazy && KOS.lazy.isStub && KOS.lazy.isStub(e)); }
  /* are the words of every topic with work to do in (or gone)? */
  function wordsIn(keys) {
    var C = window.KOS_CONTENT || {};
    return keys.every(function (k) { var p = KOS.questions.parse(k); return !stubbed(C[p.sid + ":" + p.ref]); });
  }
  function saveData() { var c = typeof navigator !== "undefined" && navigator.connection; return !!(c && c.saveData); }

  /* where a short-list key's question sits now: {to} or {stay} or {lost} */
  function twinOf(e, p, pk) {
    var P = KOS.questions, list = e.exam;
    for (var i = 0; i < list.length; i++) {
      if (KOS.content.paperKey(list[i]) === pk) return { to: P.keyOf("exam", p.sid, p.ref, list[i], i), twin: true };
    }
    return { lost: true };
  }
  function place(e, p) {
    var P = KOS.questions, list = Array.isArray(e.exam) ? e.exam : [], X = +p.id;
    var D = +e._examD || 0, base = e._examBase, drop = e._examDrop || {};
    if (base == null || D <= 0 || X < base - D) return { stay: true };   /* an authored item: never moved */
    /* a bank item with its own key (`qk`) has it in both layouts: kept, it
       is where it was; dropped as a worked card's twin, the twin has it */
    if (list.some(function (it, i) { return it.qk != null && !KOS.content.isDerived(it) && P.idOf(it, i) === p.id; })) return { stay: true };
    if (drop["qk:" + p.id]) return twinOf(e, p, drop["qk:" + p.id]);
    /* a bank item keyed by its place is D places on */
    var full = X + D, to = "e:" + p.sid + ":" + p.ref + ":" + full;
    if (list.some(function (it, i) { return it.qk == null && !KOS.content.isDerived(it) && P.keyOf("exam", p.sid, p.ref, it, i) === to; })) return { to: to };
    if (drop[String(full)]) return twinOf(e, p, drop[String(full)]);
    return { lost: true };
  }

  function plan() {
    var keys = due() ? candidates() : [];
    if (!keys.length) return Promise.resolve({ needed: false, summary: { moved: 0 }, items: [], apply: function () {} });
    var P = KOS.questions, bundles = bundlesOf(keys);
    /* Save-Data never fetches the curriculum for this (invariant 168), even
       for a topic that is gone and so never counts as waiting */
    var ready = !saveData() && KOS.lazy && KOS.lazy.need && bundles.length ? KOS.lazy.need(bundles) : Promise.resolve();
    return Promise.resolve(ready).then(function () {
      var C = window.KOS_CONTENT || {}, I = items(), moves = [], stamps = [], notIn = 0, lost = 0, twins = 0;
      keys.forEach(function (k) {
        var p = P.parse(k), e = C[p.sid + ":" + p.ref];
        if (stubbed(e)) { notIn++; return; }                 /* its words did not load: next time */
        /* a topic that is gone keeps its answers where they are */
        var at = e ? place(e, p) : { lost: true }, n = shortTries(I[k]).length;
        /* a dropped twin may sit at its own short key: nothing to move */
        if (at.to && at.to !== k) { moves.push({ from: k, to: at.to, tries: n, twin: !!at.twin }); if (at.twin) twins++; }
        else { stamps.push({ key: k, tries: n, lost: !!at.lost }); if (at.lost) lost++; }
      });
      return inkCount().then(function (ink) {
        return {
          needed: moves.length > 0 || stamps.length > 0,
          summary: { moved: moves.length, tries: moves.reduce(function (n, m) { return n + m.tries; }, 0), toTwin: twins,
            stamped: stamps.length, unplaced: lost, notLoaded: notIn, inkInWindow: ink },
          items: moves.concat(stamps),
          apply: function () { return Promise.resolve(applyAll(moves, stamps)); }
        };
      });
    });
  }
  /* handwritten answers to exam items made in the window (reported, not moved) */
  function inkCount() {
    if (!KOS.ink || !KOS.ink.allDocs) return Promise.resolve(0);
    return Promise.resolve(KOS.ink.allDocs()).then(function (docs) {
      var from = new Date(FROM + "T00:00:00").getTime();
      return (docs || []).filter(function (d) { return /^answer:[^:]+:exam:/.test(d.key || "") && (d.at || 0) >= from; }).length;
    }, function () { return 0; });
  }
  /* Two phases: every move's answers (and the schedule that goes with them)
     are lifted out of the store first, then written to their new keys. One
     move's destination can be another's source (a chain :0 -> :3 -> :9, or a
     swap :0 <-> :1), so writing as we go would carry one question's answers
     on to the next key, or delete what a move just wrote. */
  function applyAll(moves, stamps) {
    var I = items(), srs = st().srs = st().srs || {};
    var staged = moves.map(function (m) {
      var rec = I[m.from];
      if (!rec || !rec.tries) return null;
      var lifted = {};
      shortTries(rec).forEach(function (id) { lifted[id] = Object.assign({}, rec.tries[id], { v: LAYOUT }); delete rec.tries[id]; });
      var keepOld = Object.keys(rec.tries).length > 0, s = srs[m.from], sched = null;
      /* the schedule goes with the moved answers only when they alone rated
         it: nothing left at the old key, and its last rating in the window */
      if (s && !keepOld && String(s.last || "") >= FROM) { sched = JSON.parse(JSON.stringify(s)); delete srs[m.from]; }
      if (!keepOld && Object.keys(rec).every(function (f) { return f === "tries"; })) delete I[m.from];
      return { to: m.to, tries: lifted, srs: sched };
    });
    staged.forEach(function (x) {
      if (!x) return;
      var dst = I[x.to] = I[x.to] && typeof I[x.to] === "object" ? I[x.to] : {};
      dst.tries = dst.tries && typeof dst.tries === "object" ? dst.tries : {};
      Object.keys(x.tries).forEach(function (id) { dst.tries[id] = x.tries[id]; });
      if (x.srs && (!srs[x.to] || String(x.srs.last || "") > String(srs[x.to].last || ""))) srs[x.to] = x.srs;
    });
    stamps.forEach(function (s) {
      var rec = I[s.key];
      if (!rec) return;
      shortTries(rec).forEach(function (id) { rec.tries[id] = Object.assign({}, rec.tries[id], { v: LAYOUT }); });
    });
    KOS.store.save();
    return { moved: moves.length, stamped: stamps.length };
  }

  function ready() {
    if (!due()) return false;
    if (KOS.cloudsync && KOS.cloudsync.settled && !KOS.cloudsync.settled()) return false;
    /* Save-Data: never fetch the curriculum for this; wait until it is in */
    if (saveData()) return wordsIn(candidates());
    return true;
  }
  if (KOS.repairs) KOS.repairs.register(ID, {
    title: "Give exam answers since 16 November their questions back (CC-29)",
    consent: false, repeat: true, plan: plan, ready: ready
  });
  KOS.repairExamKeys = { plan: plan, ready: ready, FROM: FROM, LAYOUT: LAYOUT };
})();

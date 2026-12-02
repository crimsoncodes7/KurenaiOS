/* Kurenai OS — js/core/repair-examkeys.js
   CC-29 / CM-31's clean-up. From kos-integrity-12 (16 November 2026) until
   this fix, a real (lazy) boot never derived a topic's exam questions from
   its worked cards: each content file skipped every key lazy-index's
   stand-ins already held. So a topic's list was its authored items and then
   its banks, and a bank item's key (`e:<sid>:<ref>:<oi>`) was its place in
   that SHORT list. With the derived items back (between the authored ones
   and the banks, as before 16 November and in every test), each bank item
   is D places further on, D being the topic's derived count.

   An answer given in that window (a try dated on or after 16 Nov with no
   `v`, the layout stamp `KOS.questions.answer` writes from this fix on) is
   moved from its short-list key X to X + D, with its schedule, and stamped.
   Keys below the authored count, quiz keys and the moved cards' `c<n>` keys
   never moved. A try from before 16 November was written in the full layout
   and stays. Handwritten answers keep their keys; the plan counts any made
   in the window (`answer:…:exam:…`), which would now open under another
   question. An AUTOMATIC repair (invariant 1a: a verified checkpoint first),
   `repeat`: computed from the data alone, so it runs again only if a device
   still on the old code writes in the old layout. */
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

  function plan() {
    var keys = due() ? candidates() : [];
    if (!keys.length) return Promise.resolve({ needed: false, summary: { moved: 0 }, items: [], apply: function () {} });
    var P = KOS.questions, subjects = {};
    keys.forEach(function (k) { subjects[P.parse(k).sid] = true; });
    var bundles = Object.keys(subjects).map(function (s) { return KOS.lazy && KOS.lazy.contentOf ? KOS.lazy.contentOf(s) : null; }).filter(Boolean);
    var ready = KOS.lazy && KOS.lazy.need && bundles.length ? KOS.lazy.need(bundles) : Promise.resolve();
    return Promise.resolve(ready).then(function () {
      var C = window.KOS_CONTENT || {}, I = items(), moves = [], left = 0;
      keys.forEach(function (k) {
        var p = P.parse(k), e = C[p.sid + ":" + p.ref];
        if (!e || (KOS.lazy && KOS.lazy.isStub && KOS.lazy.isStub(e))) { left++; return; }
        var list = Array.isArray(e.exam) ? e.exam : [];
        var D = KOS.content.examFromWorked(e.notes || []).length;
        var A = list.filter(function (it) { return it.oi == null && it.qk == null; }).length - D, X = +p.id;
        if (D <= 0 || X < A) return;                       /* this key never moved */
        var to = "e:" + p.sid + ":" + p.ref + ":" + (X + D);
        /* the item must exist there (a CS bank item that repeats a worked card is dropped) */
        if (!list.some(function (it, i) { return P.keyOf("exam", p.sid, p.ref, it, i) === to; })) { left++; return; }
        moves.push({ from: k, to: to, tries: shortTries(I[k]).length });
      });
      return inkCount().then(function (ink) {
        return {
          needed: moves.length > 0,
          summary: { moved: moves.length, tries: moves.reduce(function (n, m) { return n + m.tries; }, 0), unplaced: left, inkInWindow: ink },
          items: moves,
          apply: function () { return Promise.resolve(applyMoves(moves)); }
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
  function applyMoves(moves) {
    var I = items(), srs = st().srs || {};
    moves.forEach(function (m) {
      var rec = I[m.from];
      if (!rec) return;
      var ids = shortTries(rec), dst = I[m.to] = I[m.to] && typeof I[m.to] === "object" ? I[m.to] : {};
      dst.tries = dst.tries && typeof dst.tries === "object" ? dst.tries : {};
      ids.forEach(function (id) { dst.tries[id] = Object.assign({}, rec.tries[id], { v: LAYOUT }); delete rec.tries[id]; });
      /* the schedule went with the latest answers, which are the moved ones
         unless an older one at the old key is later still */
      var keepOld = Object.keys(rec.tries).length > 0;
      if (srs[m.from] && (!srs[m.to] || String(srs[m.from].last || "") > String(srs[m.to].last || ""))) {
        srs[m.to] = JSON.parse(JSON.stringify(srs[m.from]));
      }
      if (!keepOld) { delete I[m.from]; delete srs[m.from]; }
    });
    KOS.store.save();
    return { moved: moves.length };
  }

  if (KOS.repairs) KOS.repairs.register(ID, {
    title: "Give exam answers since 16 November their questions back (CC-29)",
    consent: false, repeat: true, plan: plan,
    ready: function () { return due() && (!KOS.cloudsync || !KOS.cloudsync.settled || KOS.cloudsync.settled()); }
  });
  KOS.repairExamKeys = { plan: plan, FROM: FROM, LAYOUT: LAYOUT };
})();

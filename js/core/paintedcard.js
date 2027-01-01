/* KurenaiOS — core/paintedcard.js · KOS.ui.paintedCard (design 61a, 61h; bundle ui-finish)
   The painted card: looks only. Whoever shows it owns what is on it, the
   keys and the queue.

     paintedCard({subject, side, body, mark, art}) → the card's node
       subject  a subject's id, or "art", "design", "write"; none: crimson
       side     "question" | "answer" | "done": the face shown
       body     what is on that face (a node, or a list), or one for each
                face {question, answer}: then the card turns
       mark     another kanji than the side's own (問 答 済)
       art      false: no painting on the question
     card.turn(side)          show the other face (the hidden one is out of
                              the reading order and cannot be reached)
     card.leave(back, then)   the card goes, to the right or back to the
                              left, then `then` runs
   It is dark in every theme (--pc-*). Decorative art off, or a picture that
   does not load, leaves the subject's dark ground and the frame.          */
(function () {
  "use strict";
  var KOS = window.KOS, el = KOS.ui.el;
  var MARK = { question: "問", answer: "答", done: "済" };
  var LEAVE = 240;      /* --pc-leave */

  /* a subject's colour; one of Creatives' spaces has its own, and its own
     wash over the picture the three share */
  function hueOf(id) {
    var sp = KOS.creatives && KOS.creatives.space ? KOS.creatives.space(id) : null;
    return sp ? { hue: sp.hue, tint: true } : { hue: KOS.subjects.hue(id), tint: false };
  }

  KOS.ui.paintedCard = function (o) {
    o = o || {};
    var side = MARK[o.side] ? o.side : "question", b = o.body;
    var faced = b && typeof b === "object" && !b.nodeType && !Array.isArray(b) ? b : null;
    var bodies = faced || {}, c = o.subject ? hueOf(o.subject) : null;
    if (!faced) bodies[side] = b;
    var faces = {};
    var card = el("div", { class: "k-pcard", "data-ui": "ui.painted-card", "data-subject": o.subject || null, style: c ? "--pc-c: " + c.hue : null },
      Object.keys(MARK).filter(function (s) { return s in bodies; }).map(function (s) {
        var f = faces[s] = el("div", { class: "k-pcard-face", "data-side": s, "data-ui": "ui.painted-face" }, [
          el("span", { class: "k-pcard-mark", lang: "ja", "aria-hidden": "true", text: o.mark || MARK[s] }),
          el("span", { class: "k-pcard-frame", "aria-hidden": "true" }),
          el("div", { class: "k-pcard-body" }, [].concat(bodies[s]).filter(Boolean))
        ]);
        if (s === "question" && o.subject && o.art !== false && KOS.art) {
          KOS.art.layer(f, "desk:" + o.subject, { eager: true });
          if (c.tint) KOS.ui.state(f, "tint", true);
        }
        return f;
      }));
    function show(s) {
      if (!faces[s]) return;
      side = s;
      card.setAttribute("data-side", s);
      Object.keys(faces).forEach(function (k) {
        var away = k !== s;
        KOS.ui.state(faces[k], "away", away);
        faces[k].toggleAttribute("inert", away);
        if (away) faces[k].setAttribute("aria-hidden", "true"); else faces[k].removeAttribute("aria-hidden");
      });
    }
    card.turn = show;
    card.leave = function (back, then) {
      KOS.ui.state(card, back ? "left" : "gone", true);
      if (KOS.ui.reducedMotion()) { if (then) then(); } else setTimeout(function () { if (then) then(); }, LEAVE);
    };
    show(side);
    return card;
  };
})();

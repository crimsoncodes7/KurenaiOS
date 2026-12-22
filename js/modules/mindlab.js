/* Kurenai OS — modules/mindlab.js (KOS.mindLab)
   Mind's strategy lab, the Bayes box (docs/mind-plan.md §8.1, frame 32w), and the two pictures it
   shares with F2's lessons. All the arithmetic is KOS.bayes (js/labs/bayes.js).

     tree(o)          a frequency tree: the crowd, split by who has it, each split by the test
     fork(o)          one cause with two effects: a confounder
     people(x, o)     1,000 people as a picture and a key, the same picture the box moves
     box(o)           the box: three sliders, the picture, the chances after each result, and "ask
                      twice"; o.case is the set case it opens on, o.memo where this visit keeps it
     launcher(o)      a lesson's card that opens the box in place
     page(main, arg)  #/mind/bayes[/<case>]

   It works offline and it is only a lab: nothing is stored (a visit's numbers live in
   KOS.view.memo, in memory), nothing is paid or rated, and no check or rung reads it.          */
(function () {
  "use strict";
  var el = KOS.ui.el, B = KOS.bayes, NS = "http://www.w3.org/2000/svg";
  var COLS = 40, ROWS = 25, CELL = 10;
  function num(n) { return Number(n).toLocaleString("en-GB"); }
  function many(n, pair) { return num(n) + " " + pair[n === 1 ? 0 : 1]; }
  function announce(m) { if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce(m); }

  /* ---------------- the frequency tree, and a common cause (the same shape) ---------------- */
  /* (divs in list roles: a lesson page styles its own ul and li) */
  function node(n, t, st) { return el("div", { class: "k-mind-tree-n", "data-state": st || null }, [el("b", { text: num(n) }), el("span", { text: t })]); }
  function kids(list) { return el("div", { class: "k-mind-tree-k", role: "list" }, list.map(function (k) { return el("div", { role: "listitem" }, k); })); }
  function tree(o) {
    var c = B.counts(o, o.n), has = o.has, not = o.not;
    return el("figure", { class: "k-mind-fig k-mind-tree", "data-ui": "mind.freq-tree" }, [
      el("div", { role: "list", "aria-label": "A frequency tree of " + num(c.n) + " " + o.crowd }, [el("div", { role: "listitem" }, [node(c.n, o.crowd), kids([
        [node(c.has, has[1]), kids([[node(c.tp, o.pos, "pos")], [node(c.fn, o.neg)]])],
        [node(c.not, not[1]), kids([[node(c.fp, o.pos, "pos")], [node(c.tn, o.neg)]])]
      ])])]),
      o.caption ? el("figcaption", { class: "k-mind-map-cap", text: o.caption }) : null
    ].filter(Boolean));
  }

  /* fork(o): one cause, two effects (a confounder), read as a sentence by a screen reader */
  function fork(o) {
    function box1(t, st) { return el("div", { class: "k-mind-tree-n", "data-state": st || null }, [el("span", { class: "k-mind-tree-t", text: t })]); }
    return el("figure", { class: "k-mind-fig k-mind-tree", "data-ui": "mind.fork" }, [
      el("div", { role: "img", "aria-label": o.from + " leads to: " + o.to.join(", and to: ") + "." }, [box1(o.from, "pos"),
        el("div", { class: "k-mind-tree-k" }, o.to.map(function (t) { return el("div", {}, [el("i", { class: "k-mind-tree-a" }), box1(t)]); }))]),
      o.caption ? el("figcaption", { class: "k-mind-map-cap", text: o.caption }) : null
    ].filter(Boolean));
  }

  /* ---------------- the picture of 1,000 ---------------- */
  /* the shape says who has it (a square) and the fill says the test's answer (filled is positive),
     so neither is told by colour alone; the rest are small dots */
  var MARKS = {
    tp: function (x, y) { return "M" + (x + 1.4) + " " + (y + 1.4) + "h7.2v7.2h-7.2z"; },
    fn: function (x, y) { return "M" + (x + 2) + " " + (y + 2) + "h6v6h-6z"; },
    fp: function (x, y) { return ring(x, y, 3.8); },
    tn: function (x, y) { return ring(x, y, 1.5); }
  };
  function ring(x, y, r) { return "M" + (x + 5 - r) + " " + (y + 5) + "a" + r + " " + r + " 0 1 0 " + 2 * r + " 0a" + r + " " + r + " 0 1 0 " + -2 * r + " 0z"; }
  var ORDER = ["tp", "fn", "fp", "tn"];
  function svg(tag, a) { var n = document.createElementNS(NS, tag); Object.keys(a).forEach(function (k) { n.setAttribute(k, a[k]); }); return n; }
  function icon(k) {
    var s = svg("svg", { viewBox: "0 0 10 10", class: "k-mind-ppl-i", "aria-hidden": "true" });
    s.appendChild(svg("path", { d: MARKS[k](0, 0), "data-mark": k }));
    return s;
  }
  function names(o, twice) {
    var yes = o.pos + (twice ? " twice" : ""), no = twice ? "not twice" : o.neg;
    return { tp: [o.has, yes], fn: [o.has, no], fp: [o.not, yes], tn: [o.not, no] };
  }
  /* people(x, o) → { node, set(x, twice) }; x = the three numbers, o = the case's words */
  function people(x, o) {
    var pic = svg("svg", { viewBox: "0 0 " + COLS * CELL + " " + ROWS * CELL, class: "k-mind-ppl-pic", role: "img" });
    var paths = {}, rows = {};
    ORDER.forEach(function (k) { pic.appendChild(paths[k] = svg("path", { "data-mark": k, d: "" })); });
    var key = el("div", { class: "k-mind-ppl-key", role: "list", "aria-label": "How many of each" }, ORDER.map(function (k) {
      rows[k] = { n: el("b", { class: "k-mono" }), t: el("span") };
      return el("div", { role: "listitem", "data-mark": k }, [icon(k), rows[k].n, rows[k].t]);
    }));
    var cap = o.caption ? el("figcaption", { class: "k-mind-map-cap", text: o.caption }) : null;
    var node = el("figure", { class: "k-mind-fig k-mind-ppl", "data-ui": "mind.people" }, [pic, key, cap].filter(Boolean));
    function set(nx, twice, words) {
      if (words) o = words;
      var c = B.counts(nx, 1000, twice), nm = names(o, twice), at = 0, said = [];
      ORDER.forEach(function (k) {
        var d = "";
        for (var i = 0; i < c[k]; i++, at++) d += MARKS[k]((at % COLS) * CELL, Math.floor(at / COLS) * CELL);
        paths[k].setAttribute("d", d);
        rows[k].n.textContent = num(c[k]);
        rows[k].t.textContent = nm[k][0][c[k] === 1 ? 0 : 1] + ", " + nm[k][1];
        said.push(many(c[k], nm[k][0]) + ", " + nm[k][1]);
      });
      pic.setAttribute("aria-label", "A picture of 1,000 " + o.crowd + ": " + said.join("; ") + ".");
    }
    set(x, false);
    return { node: node, set: set };
  }

  /* ---------------- the box ---------------- */
  function fresh(c) { return { "case": c.id, base: c.base, hit: c.hit, wrong: c.wrong, twice: false }; }
  function box(o) {
    o = o || {};
    var st = o.memo || {};
    if (!B.byId(st["case"])) Object.assign(st, fresh(B.byId(o["case"]) || B.CASES[0]));
    function story() { return B.byId(st["case"]); }

    /* the cases: a story and its three numbers */
    var chips = B.CASES.map(function (c) {
      return el("button", { type: "button", class: "k-mind-bx-case", "data-ui": "mind.bayes-case", "data-case": c.id, text: c.t,
        onclick: function () { var tw = st.twice; Object.assign(st, fresh(c)); st.twice = tw; paint(); announce(c.t + ". " + spoken()); } });
    });
    var say = el("p", { class: "k-mind-bx-say", "data-ui": "mind.bayes-say" });

    /* a slider: a native range, its value in words, and a button each way for one step */
    function slider(key, label, max, read, write) {
      var out = el("b", { class: "k-mono" }), sub = el("small"), id = "bx-" + key + "-" + Math.random().toString(36).slice(2, 7);
      var inp = el("input", { type: "range", id: id, min: "0", max: String(max), step: "1", class: "k-mind-slider-in", "data-ui": "mind.bayes-" + key,
        oninput: function () { write(+inp.value); paint(); later(); } });
      function step(by, word, glyph) {
        var b = el("button", { type: "button", class: "k-iconbtn k-mind-bx-step", "data-ui": "mind.bayes-step", "aria-label": label + ": one step " + word, text: glyph,
          onclick: function () { var v = Math.max(0, Math.min(max, +inp.value + by)); if (v === +inp.value) return; inp.value = String(v); write(v); paint(); later(); } });
        return b;
      }
      var less = step(-1, "down", "−"), more = step(1, "up", "+");
      return { node: el("div", { class: "k-mind-bx-sl" }, [
          el("div", { class: "k-mind-slider-h" }, [el("label", { "for": id, text: label }), out]),
          el("div", { class: "k-mind-bx-row" }, [less, inp, more]), sub]),
        set: function (words) {
          var v = read();
          inp.value = String(v); out.textContent = words.v; sub.textContent = words.s;
          inp.setAttribute("aria-valuetext", words.v + ", " + words.s);
          less.setAttribute("aria-disabled", String(v <= 0)); more.setAttribute("aria-disabled", String(v >= max));
        } };
    }
    var sBase = slider("base", "How common is it?", B.BASES.length - 1, function () { return nearest(st.base); }, function (v) { st.base = B.BASES[v]; });
    var sHit = slider("hit", "Right for those who have it", 100, function () { return st.hit; }, function (v) { st.hit = v; });
    var sWrong = slider("wrong", "Wrong for those who don't", 100, function () { return st.wrong; }, function (v) { st.wrong = v; });
    function nearest(b) { var i = 0; B.BASES.forEach(function (v, k) { if (Math.abs(v - b) < Math.abs(B.BASES[i] - b)) i = k; }); return i; }

    var twice = el("input", { type: "checkbox", class: "k-switch", role: "switch", "data-ui": "mind.bayes-twice", onchange: function () { st.twice = twice.checked; paint(); later(); } });
    var ask = el("label", { class: "k-mind-bx-twice" }, [twice, el("span", {}, [el("b", { text: "Ask twice" }), el("small", { text: "A second test whose mistakes have nothing to do with the first's." })])]);

    var pic = people(st, story());
    var strength = el("p", { class: "k-mind-bx-lr", "data-ui": "mind.bayes-strength" });
    var tiles = {};
    function tile(k, title) {
      var v = el("strong", {}), t = el("small", {});
      tiles[k] = { v: v, t: t, node: el("div", { class: "k-mind-bx-tile", "data-ui": "mind.bayes-chance", "data-result": k }, [el("span", { text: title }), v, t]) };
      return tiles[k].node;
    }
    var once = el("div", { class: "k-mind-bx-tiles" }, [tile("pos", "After a positive"), tile("neg", "After a negative")]);
    var again = el("div", { class: "k-mind-bx-tiles", "data-n": "3" }, [tile("pp", "After two positives"), tile("pn", "After one of each"), tile("nn", "After two negatives")]);

    /* a chance in words, for the tile and for a screen reader */
    function among(k, c, h) {
      var s = story(), f = h[k];
      if (!f) return "Nobody gets this result, so there is no chance to give.";
      if (k !== "pos" && k !== "neg") return "the chance of " + s.it;
      var a = k === "pos" ? c.tp : c.fn, b = k === "pos" ? c.pos : c.neg;
      if (!b) return "Fewer than one in 1,000 get this result: too few to draw.";
      return many(a, s.has) + " among " + num(b) + (k === "pos" ? (b === 1 ? " positive" : " positives") : (b === 1 ? " negative" : " negatives"));
    }
    function spoken() {
      var h = B.chances(st), out = ["After a positive, " + (h.pos ? B.pct(h.pos) : "no chance to give, since nobody tests positive"), "After a negative, " + (h.neg ? B.pct(h.neg) : "no chance to give, since nobody tests negative")];
      if (st.twice) out.push("After two positives, " + (h.pp ? B.pct(h.pp) : "no chance to give"));
      return out.join(". ") + ".";
    }
    var later = KOS.ui.debounce(function () { if (node.isConnected) announce(spoken()); }, 700);
    function lr() {
      var r = B.ratio(st);
      if (!r.a && !r.b) return "Nobody ever tests positive, so the test tells you nothing.";
      if (!r.b) return "Only those who have it ever test positive, so one positive settles it.";
      if (r.a === r.b) return "A positive is just as likely either way, so it tells you nothing.";
      if (!r.a) return "Only those who don't have it ever test positive, so one positive rules it out.";
      var up = r.a > r.b, v = up ? r.a / r.b : r.b / r.a, t = v >= 10 ? String(Math.round(v)) : v.toFixed(1).replace(/\.0$/, "");
      return "A positive is " + (Number(t) === v ? "" : "about ") + t + " times likelier if you " + (up ? "have it than if you don't." : "don't have it than if you do.");
    }
    function paint() {
      var s = story(), c = B.counts(st), h = B.chances(st), moved = st.base !== s.base || st.hit !== s.hit || st.wrong !== s.wrong;
      chips.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-case") === s.id)); });
      say.textContent = s.say + (moved ? " You have changed the numbers: press the story again to put them back." : "");
      sBase.set({ v: B.tenths(st.base), s: many(c.has, s.has) + " in 1,000 " + s.crowd });
      sHit.set({ v: st.hit + "%", s: num(c.tp) + " of the " + many(c.has, s.has) + " test positive" });
      sWrong.set({ v: st.wrong + "%", s: num(c.fp) + " of the " + many(c.not, s.not) + " test positive" });
      twice.checked = !!st.twice;
      pic.set(st, st.twice, s);
      strength.textContent = lr();
      ["pos", "neg", "pp", "pn", "nn"].forEach(function (k) {
        var p = B.pct(h[k]).split(" "), v = p.pop();
        tiles[k].v.textContent = "";
        if (p.length) tiles[k].v.appendChild(el("i", { text: p.join(" ") + " " }));
        tiles[k].v.appendChild(document.createTextNode(v));
        tiles[k].v.setAttribute("data-state", h[k] ? "on" : "none");
        tiles[k].t.textContent = among(k, c, h);
      });
      KOS.ui.state(node, "twice", !!st.twice);
      again.hidden = !st.twice;
    }
    var node = el("section", { class: "k-card k-mind-bx", "data-ui": "mind.bayes", "aria-label": "The Bayes box" }, [
      el("div", { class: "k-mind-bx-cases", role: "group", "aria-label": "Start from a story" }, chips), say,
      el("div", { class: "k-mind-bx-grid" }, [
        el("div", { class: "k-mind-bx-ctl" }, [sBase.node, sHit.node, sWrong.node, ask, once]),
        pic.node
      ]),
      again, strength,
      el("small", { class: "k-muted", text: "The picture rounds to whole people. The chances are worked out before rounding. Nothing here is saved." })
    ]);
    paint();
    node.focusFirst = function () { var i = node.querySelector("input[type='range']"); if (i) i.focus(); };
    return node;
  }

  /* a lesson's card: the box opens in its place, and stays open for this visit */
  function launcher(o) {
    var memo = KOS.view && KOS.view.memo ? KOS.view.memo("mind.bayes:" + (o.key || ""), function () { return {}; }) : {};
    function open() { return box({ "case": o["case"], memo: memo }); }
    if (memo.open) return open();
    var card = el("section", { class: "k-card k-mind-labcard", "data-ui": "mind.lab-card", "aria-label": "Lab: the Bayes box" }, [
      el("div", {}, [el("b", { text: "Lab · The Bayes box" }), el("small", { class: "k-muted", text: o.t || "Drag the numbers and watch 1,000 people change." })]),
      el("button", { type: "button", class: "k-btn", "data-ui": "mind.lab-open", text: "Open", onclick: function () { memo.open = true; var b = open(); card.replaceWith(b); b.focusFirst(); } })
    ]);
    return card;
  }
  function page(main, arg) {
    main.appendChild(KOS.ui.pageHeader({ kicker: "Mind · Lab", title: "The Bayes box", sub: "How far should one result move you?" }));
    var memo = KOS.view && KOS.view.memo ? KOS.view.memo("mind.bayes", function () { return {}; }) : {};
    main.appendChild(box({ "case": arg && arg.id, memo: memo }));
  }

  KOS.mindLab = { tree: tree, fork: fork, people: people, box: box, launcher: launcher, page: page };
})();

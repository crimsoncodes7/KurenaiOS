/* Kurenai OS — modules/examtypesview.js · KOS.examTypesView
   #/exams/<id>/types — how you do on each question type of the full
   Companion (invariant 130c): the ones costing the most marks, the next
   mixed set built from them, and every type in the scope by paper and
   topic. Everything is READ from KOS.examTypes; the page writes nothing. */
(function () {
  "use strict";
  var el = KOS.ui.el;
  function U() { return KOS.examUI; }
  function T() { return KOS.examTypes; }
  var STATE = { weak: ["Weak", "danger", "▼"], building: ["Building", "amber", "◐"], secure: ["Secure", "teal", "●"], "new": ["Not tried", "muted", "○"] };
  var ORDER = ["weak", "building", "secure", "new"];
  var pick = { aid: null, f: "all" };   /* the filter, for this visit */

  function chip(s) { var w = STATE[s]; return el("span", { class: "k-chip", "data-tone": w[1], "data-ui": "exams.type-state" }, [el("span", { "aria-hidden": "true", text: w[2] + " " }), w[0]]); }
  function figure(r) { return r.tries ? r.got + "/" + r.max : ""; }
  function when(r) { return r.last ? U().pretty(r.last, { dow: false }) : ""; }
  function open(a, r) { KOS.show("exams", { id: a.id, tab: "deep", sub: r.id }); }

  /* the Companion's views, one tab row on each of its pages */
  function tabs(a, on) {
    function go(t) { return function () { if (t !== on) KOS.show("exams", { id: a.id, tab: t }); }; }
    return KOS.ui.tabs([["revise", "Revise"], ["deep", "Full Companion"], ["types", "Question types"], ["trend", "Trend and likelihood"]]
      .filter(function (t) { return t[0] === on || t[0] === "revise" || (t[0] === "trend" ? true : KOS.examDeep && KOS.examDeep.paperOf(a)); })
      .map(function (t) { return { label: t[1], active: t[0] === on, onSelect: go(t[0]) }; }), { variant: "workspace", label: "Companion view" });
  }

  function page(main, a) {
    var u = U(), t = T().table(a);
    if (KOS.examShell) KOS.examShell.head(main, a, { actions: [tabs(a, "types")] });
    else u.head(main, "guide", { right: tabs(a, "types") });
    var wrap = el("div", { class: "k-ex-page k-ex-types", "data-ui": "exams.types", style: "--s: " + u.hueOf(a) });
    main.appendChild(wrap);
    if (!t) {
      wrap.appendChild(KOS.ui.emptyState({ compact: true, mark: "型", title: "No question types for this scope yet", body: "Types come from a paper's full Companion. Set a scope that one of them covers to see them.",
        action: u.btn("Open Revise", "", function () { KOS.show("exams", { id: a.id, tab: "revise" }); }) }));
      return;
    }
    if (pick.aid !== a.id) pick = { aid: a.id, f: "all" };
    var weak = T().weakest(a, 8), mx = T().mix(a, t), tried = t.rows.length - t.count["new"];
    var many = t.papers.length > 1;

    /* the weakest, and the set made from them */
    var left = u.card(weak.length ? [u.chead("Costing you the most marks", "worst first"), el("div", { class: "k-ex-arows", "data-ui": "exams.types-weak" }, weak.map(function (r) { return row(a, r, true, many); }))]
      : tried ? [u.chead("Costing you the most marks", ""), u.quiet("Nothing you have tried is losing marks", "The next set brings in types you have not met.")]
        : [u.chead("Costing you the most marks", ""), u.quiet("Nothing marked yet", "Mark a paper, a practice set or a past paper question by question and each type's marks appear here. The first mixed set starts with the types asked most.")], "", "exams.types-worst");
    var side = u.card([u.chead("Mixed set " + mx.n, u.plural(mx.picks.length, "question") + " · " + mx.marks + " marks"),
      el("ol", { class: "k-ex-typelist" }, mx.picks.slice().sort(function (x, y) { return ORDER.indexOf(x.state) - ORDER.indexOf(y.state); }).map(function (r) {
        return el("li", {}, [el("span", { "aria-hidden": "true", class: "k-ex-typeg", "data-tone": STATE[r.state][1], text: STATE[r.state][2] }), el("span", { text: r.title }), el("span", { class: "sr-only", text: ", " + STATE[r.state][0] })]);
      })),
      el("span", { class: "k-ex-grow" }),
      el("div", { class: "k-ex-actions" }, [u.btn("Open mixed set " + mx.n, "primary", function () { KOS.show("exams", { id: a.id, tab: "paper", sub: mx.seed }); }, { "data-ui": "exams.types-mix" }),
        u.muted("about " + u.mins(mx.mins) + " · asked in a shuffled order", "k-ex-small")])], "", "exams.types-next");
    wrap.appendChild(el("div", { class: "k-ex-grid2", "data-side": "wide" }, [el("div", { class: "k-ex-col" }, [left]), el("div", { class: "k-ex-side" }, [side])]));
    left.classList.add("k-ex-fill"); side.classList.add("k-ex-fill");

    /* every type, by paper and topic */
    var host = el("div", { class: "k-ex-col", "data-ui": "exams.types-all" });
    var bar = el("div", { class: "k-ex-typesbar" });
    var drawn = false;
    function draw() {
      bar.textContent = "";
      bar.appendChild(KOS.ui.tabs([["all", "All", t.rows.length]].concat(ORDER.map(function (s) { return [s, STATE[s][0], t.count[s]]; })).map(function (x) {
        return { label: x[1], count: x[2], active: pick.f === x[0], onSelect: function () { pick.f = x[0]; draw(); u.announce(x[1] + ": " + u.plural(x[2], "type") + "."); } };
      }), { variant: "card", label: "Show" }));
      host.textContent = "";
      var shown = 0;
      t.papers.forEach(function (p) {
        var rows = p.rows.filter(function (r) { return pick.f === "all" || r.state === pick.f; }), units = [], by = {};
        if (!rows.length) return;
        shown += rows.length;
        /* a paper of one unit (F201) is grouped by leaf, as the Companion is */
        var one = p.rows.filter(function (r) { return !r.extended; }).every(function (r, i, l) { return r.unit === l[0].unit; });
        rows.forEach(function (r) {
          var k = one && !r.extended ? r.ref : r.unit;
          if (!by[k]) units.push(by[k] = { ref: r.extended ? "" : k, title: one && !r.extended ? r.leaf : r.unitTitle, rows: [] });
          by[k].rows.push(r);
        });
        if (many) host.appendChild(el("h2", { class: "k-ex-typespaper", text: p.title }));
        host.appendChild(el("div", { class: "k-ex-deep-units" }, units.map(function (un) {
          return u.card([u.chead((un.ref + " " + un.title).trim(), u.plural(un.rows.length, "type")), el("div", { class: "k-ex-arows" }, un.rows.map(function (r) { return row(a, r, false, false, one || r.extended); }))], "", "exams.types-unit");
        })));
      });
      if (!shown) host.appendChild(el("div", { class: "k-card k-xs-quietcard" }, [el("span", { text: "No type is " + STATE[pick.f][0].toLowerCase() + "." })]));
      if (drawn) typeset(host);      /* a filter's list is new; the first is set with the page */
    }
    draw();
    wrap.appendChild(bar);
    wrap.appendChild(host);
    wrap.appendChild(el("p", { class: "k-ex-foot", "data-ui": "exams.types-foot", text: "A type's figure is its last " + T().LAST + " marked tries: Weak is under half the marks, Secure is 80% or more over at least two tries." +
      (t.unplaced ? " " + u.plural(t.unplaced, "marked question") + (t.unplaced === 1 ? " is" : " are") + " not counted, because the attempt doesn't say which type " + (t.unplaced === 1 ? "it was." : "they were.") : "") }));
    drawn = true;
    typeset(wrap);
  }
  function typeset(n) { if (KOS.content && KOS.content.typeset) { try { KOS.content.typeset(n); } catch (e) { /* no KaTeX */ } } }
  /* bare: the card above has already named the topic */
  function row(a, r, big, paper, bare) {
    var u = U(), sub = [r.ref ? r.ref + " " + r.leaf : r.leaf];
    if (paper) sub.push(KOS.examDeep.data(r.pid).title);
    if (r.tries) sub.push(u.plural(r.tries, "try").replace("trys", "tries") + ", last " + when(r));
    return el("button", { type: "button", class: "k-ex-arow k-ex-typerow", "data-ui": "exams.type", "data-shape": r.id, "data-state": r.state, onclick: function () { open(a, r); } }, [
      el("span", { class: "k-ex-arow-t" }, [el("b", { text: r.title }), big || r.tries || !bare ? u.muted((big ? sub : r.tries ? sub.slice(-1) : sub.slice(0, 1)).join(" · "), "k-ex-small") : null].filter(Boolean)),
      chip(r.state),
      el("span", { class: "k-mono k-ex-arow-v" }, [figure(r), r.tries ? el("span", { class: "sr-only", text: " marks" }) : null].filter(Boolean))]);
  }
  /* one shape's own line, for its page */
  function shapeLine(a, id) {
    var t = T().table(a), r = t && t.rows.filter(function (x) { return x.id === id; })[0];
    if (!r || !r.tries) return null;
    return el("span", { class: "k-ex-inline", "data-ui": "exams.shape-marks" }, [chip(r.state), el("span", { class: "k-mono k-ex-muted", text: figure(r) + " marks" })]);
  }

  KOS.examTypesView = { page: page, tabs: tabs, shapeLine: shapeLine };
})();

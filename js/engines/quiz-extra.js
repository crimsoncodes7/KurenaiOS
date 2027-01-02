/* Kurenai OS — engines/quiz-extra.js (lazy bundle "quiz-extra")
   Exam-style self-marked questions (KOS.quiz.mountExam) and the rich quiz
   summary hook (KOS.quiz._renderSummary), split from js/engines/quiz.js so
   boot stays under the 5.15 MB budget.                                    */
(function () {
  "use strict";
  var el = KOS.ui.el, store = KOS.store;
  var Q = KOS.quiz._;
  var pill = Q.pill, shuffle = Q.shuffle;

  /* mark-scheme points (CM-14, CC-14, CC-17) */
  function isAnswerLine(m) { return /^\s*\*\*Answer:\*\*/.test(String(m || "")); }
  /* the mark codes a point carries: a leading "A1 …"/"M1 …", or a trailing
     bracket "[M1 A1]", "[B1]", "[A1ft]" */
  function codesOf(m) {
    var t = String(m || ""), out = [];
    var lead = /^\s*[dD]{0,2}([MABE])(\d)(?:dd|d|ft|cso|oe)?(?![A-Za-z0-9])/.exec(t);
    if (lead) out.push(lead[1] + lead[2]);
    var tail = /\[([^\]]*)\]\s*$/.exec(t);
    if (tail) (tail[1].match(/\b[dD]{0,2}[MABE]\d/g) || []).forEach(function (c) { out.push(c.replace(/^[dD]+/, "")); });
    return out;
  }
  /* CC-25: OCR writes several marks into one bullet — "Deletion (1): remove
     the rows … (1)." — so one tick gave 2 and a mark earned for naming the
     method alone could not be ticked. A line with two or more "(n)" marks
     is split into one point per mark: each piece runs to its marker, and
     what follows the last marker stays with it. */
  var MARK_RE = /\s\((\d)\)(?=[\s.,;:]|$)/g;
  function splitPoints(list) {
    var out = [];
    (list || []).forEach(function (m) {
      var t = String(m == null ? "" : m), cuts = [], x;
      MARK_RE.lastIndex = 0;
      while ((x = MARK_RE.exec(t))) cuts.push(x.index + x[0].length);
      if (cuts.length < 2) { out.push(m); return; }
      t = t.replace(/\s*\[\s*\d+(?:\s*marks?)?\s*\]\s*$/i, "");
      var from = 0;
      cuts.forEach(function (c, i) {
        var end = i === cuts.length - 1 ? t.length : c;
        var piece = t.slice(from, end).replace(/^[\s.,;:–-]+/, "").trim();
        if (piece) out.push(piece);
        from = end;
      });
    });
    return out;
  }
  function weightOf(m) {
    var t = String(m || "");
    var mk = /\[\s*(\d+)(?:\s*marks?)?\s*\]\s*$/i.exec(t);
    if (mk) return +mk[1];
    /* a point ending in its own "(n)" is worth n (CC-25's split pieces) */
    var own = /\s\((\d)\)[.,;:]?\s*$/.exec(t);
    if (own) return +own[1];
    var tail = /\[([^\]]*)\]\s*$/.exec(t);
    var codes = tail ? (tail[1].match(/\b[dD]{0,2}[MABE](\d)/g) || []) : [];
    if (codes.length) return codes.reduce(function (n, c) { return n + (+c.replace(/\D/g, "")); }, 0);
    return 1;
  }
  function levelsOf(p) {
    return (p && p.levels || []).map(function (t) {
      var m = /^(Level\s*\d+)\s*\((\d+)\s*[–-]\s*(\d+)\s*marks?\)\s*:?\s*(.*)$/i.exec(String(t));
      return m ? { name: m[1], lo: +m[2], hi: +m[3], text: m[4] } : null;
    }).filter(Boolean);
  }

  /* Exam-style questions. An item is
       { q, marks, ms:[..] }                      one-part question
       { ctx, parts:[{q, marks, ms}], src }      shared stem + lettered parts
     plus optional `src` ("AQA 2019 P2 Q5" — the paper it is modelled on),
     `level` ("AS"|"A"), `code` ({lang, src} printed under the stem) and
     `note` (an examiner's-report style caution shown with the scheme).
     Every part is self-marked; one "Log" per item records the total, so a
     six-part question is one exam session, not six. */
  function mountExam(holder, sid, ref, items, opts) {
    opts = opts || {};
    holder.innerHTML = "";
    if (!items || !items.length) return;
    var norm = items.map(function (it, i) {
      var parts = it.parts && it.parts.length ? it.parts : [{ q: it.q, marks: it.marks, ms: it.ms || [], code: it.partCode, levels: it.levels }];
      var total = parts.reduce(function (a, p) { return a + (Number(p.marks) || 0); }, 0);
      return { i: i, item: it, parts: parts, total: total };
    });
    var QS = KOS.questions;
    /* 149: a logged exam question is an exam entry in the ledger. It used to
       add an attempt to the topic's QUIZ record too, which read as a quiz at
       0% (and as Red); KOS.hub's repair takes those back. */
    function timesBefore() {
      return KOS.sessions.all().filter(function (e) { return e.type === "exam" && e.subject === sid && e.ref === ref && !KOS.sessions.undone(e); }).length;
    }
    function qkeyOf(n) { return QS ? QS.keyOf("exam", sid, ref, n.item, n.i) : null; }

    /* tariff filter: the short "state/define" items, the 3–5 mark
       "explain" items and the extended 6+ responses train different
       skills, and a reader revising for a 12-marker wants only those */
    var FILTERS = [["all", "All"], ["short", "1–2 marks"], ["mid", "3–5 marks"], ["long", "6+ marks"]];
    var filter = "all", shuffled = false, at = 0, order = norm.map(function (n) { return n.i; }), shown = norm;
    function tariff(n) { return n.total <= 2 ? "short" : n.total <= 5 ? "mid" : "long"; }

    var chips = el("div", { class: "k-qz-chips", role: "group", "aria-label": "Filter by tariff" });
    FILTERS.forEach(function (f) {
      var n = f[0] === "all" ? norm.length : norm.filter(function (x) { return tariff(x) === f[0]; }).length;
      if (f[0] !== "all" && !n) return;
      chips.appendChild(pill(f[1] + " · " + n, function () { filter = f[0]; at = 0; keepNow(); render(); },
        { "aria-pressed": String(f[0] === filter), "data-f": f[0], title: n + (n === 1 ? " question" : " questions") }));
    });
    var shuffleBtn = pill("Shuffle", function () {
      shuffled = !shuffled;
      shuffleBtn.setAttribute("aria-pressed", String(shuffled));
      order = norm.map(function (n) { return n.i; });
      if (shuffled) shuffle(order);
      at = 0;
      keepNow();
      render();
    }, { "aria-pressed": "false" });
    chips.appendChild(shuffleBtn);
    var counter = el("span", { class: "k-qz-meta", "data-ui": "quiz.counter" });
    var prevBtn = el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", "data-ui": "quiz.prev", "aria-label": "Previous question", text: "‹", onclick: function () { at--; keepNow(); render(); } });
    var nextBtn = el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", "data-ui": "quiz.next", "aria-label": "Next question", text: "›", onclick: function () { at++; keepNow(); render(); } });
    holder.appendChild(el("div", { class: "k-qz-head", "data-ui": "quiz.head" }, [chips,
      el("span", { class: "k-qz-tools" }, [counter, prevBtn, nextBtn])]));
    var stage = el("div", { class: "k-qz-stage" });
    holder.appendChild(stage);
    var tally = el("p", { class: "k-qz-tally", "data-ui": "quiz.tally", "aria-live": "polite" });
    holder.appendChild(tally);
    var logged = {};   /* item index -> marks logged this visit */
    var marksBy = {};  /* item index -> { part index -> marks } — kept while paging */
    /* W2 (SY-04): the question you were on, the tariff filter and every
       typed answer are kept per device under opts.runKey for three days
       (a typed answer is work); what was logged and marked, for the day */
    var RUN = opts.runKey || null, RR = KOS.sessions.run, drafts = {};
    (function restore() {
      var rec = RUN ? RR.get(RUN, 3) : null;
      if (!rec || rec.kind !== "exam" || rec.n !== norm.length) return;
      if (FILTERS.some(function (f) { return f[0] === rec.filter; })) filter = rec.filter;
      at = Math.max(0, rec.at || 0);
      /* CARBON-4-1: a shuffled order is kept with the question you were on */
      if (rec.shuffled && Array.isArray(rec.order) && rec.order.length === norm.length &&
          rec.order.slice().sort(function (a, b) { return a - b; }).every(function (v, i) { return v === i; })) {
        shuffled = true; order = rec.order.slice(); shuffleBtn.setAttribute("aria-pressed", "true");
      }
      drafts = rec.drafts && typeof rec.drafts === "object" ? rec.drafts : {};
      if (rec.logDay === KOS.srs.todayISO()) { logged = rec.logged || {}; marksBy = rec.marks || {}; }
    })();
    function keepNow() {
      if (RUN) RR.put(RUN, { kind: "exam", ttl: 3, n: norm.length, filter: filter, at: at, drafts: drafts,
        shuffled: shuffled, order: shuffled ? order : null, logDay: KOS.srs.todayISO(), logged: logged, marks: marksBy });
    }
    var keepSoon = KOS.ui.debounce ? KOS.ui.debounce(keepNow, 500) : keepNow;

    function updateTally() {
      var keys = Object.keys(logged);
      if (!keys.length) { var before = timesBefore(); tally.textContent = before ? "Self-marked " + before + " time" + (before === 1 ? "" : "s") + " before." : ""; return; }
      var got = 0, max = 0;
      keys.forEach(function (k) { got += logged[k].got; max += logged[k].max; });
      tally.innerHTML = "";
      tally.appendChild(el("b", { text: got + " / " + max }));
      tally.appendChild(document.createTextNode(" self-marked this visit across " + keys.length + " question" + (keys.length === 1 ? "" : "s") +
        (max ? " — " + Math.round(100 * got / max) + "%" : "")));
    }
    function srcLine(it) {
      if (!it.src && !it.level) return null;
      var bits = [];
      if (it.level) bits.push(it.level === "AS" ? "AS level" : "A level");
      if (it.src) bits.push(/^\w+-style\b/.test(it.src) ? it.src : "modelled on " + it.src);
      return el("span", { class: "k-qz-src", "data-ui": "quiz.src", text: bits.join(" · ") });
    }

    /* one part: its question, the answer box, and — once revealed — the
       scheme to mark against. EVERY scheme is a checklist (review A: some
       were checklists and some mark buttons). A scheme with a point per
       mark scores a tick a mark; any other scheme — "any 3 from 5", or
       indicative content for a banded answer — derives its award from
       the ticks and lets the − / + stepper settle the band. */
    var ticksBy = typeof WeakMap === "function" ? new WeakMap() : null;
    var pads = [];   /* the answer pads on screen, destroyed on a redraw */
    /* an A mark needs its M (30f): the nearest M point above it */
    function needsM(points, i) {
      var c = codesOf(points[i]);
      if (!c.some(function (x) { return x.charAt(0) === "A"; }) || c.some(function (x) { return x.charAt(0) === "M"; })) return -1;
      for (var k = i - 1; k >= 0; k--) if (codesOf(points[k]).some(function (x) { return x.charAt(0) === "M"; })) return k;
      return -1;
    }
    /* figs: {q: what the part shows under its question (its own `fig`),
       ms: what the answer looks like (`msFig`, 89c), pad: every figure the
       question shows, offered to the Write pad to draw over} */
    function partBlock(part, label, marks, onMark, item, title, figs) {
      figs = figs || {};
      var wrap = el("section", { class: "k-qz-part", "data-ui": "quiz.part" });
      var partQ = String(part.q || "").replace(/\s*\[\d+(?:\s*marks?)?\]\s*$/i, "");
      var richPart = KOS.content.isBlockText && KOS.content.isBlockText(partQ);
      wrap.appendChild(el("div", { class: "k-qz-part-q" }, [
        label ? el("span", { class: "k-mono k-muted", "data-ui": "quiz.part-l", text: label }) : null,
        /* CC-25: the tariff is the chip beside it; a trailing "[4]" is not repeated */
        el("div", { class: "k-qz-part-t" + (richPart ? " k-prose" : ""), html: KOS.content.rich(partQ) }),
        /* a single-part item already carries its total in the header */
        label ? el("span", { class: "k-qz-marks", text: "[" + part.marks + (part.marks === 1 ? " mark" : " marks") + "]" }) : null
      ].filter(Boolean)));
      if (part.code) wrap.appendChild(el("div", { class: "k-prose", html: KOS.content.renderBlocks([{ code: part.code }]) }));
      if (part.fig) wrap.appendChild(el("div", { class: "k-prose k-qz-stem", "data-ui": "quiz.fig quiz.part-fig", html: KOS.content.renderBlocks([{ fig: part.fig }]) }));
      var ta = el("textarea", { class: "k-input k-qz-answer", "data-ui": "ui.note-area", rows: part.marks >= 6 ? 7 : part.marks >= 3 ? 4 : 2,
        "aria-label": "Your answer" + (label ? " to " + label : ""),
        placeholder: part.marks >= 6 ? "Plan the points first, then write it as a paragraph the way the mark scheme is banded…" : "Your answer…" });
      /* the typed answer is kept as it is typed (W2), and found again */
      if (drafts[item]) ta.value = drafts[item];
      ta.addEventListener("input", function () {
        if (ta.value) drafts[item] = ta.value; else delete drafts[item];
        keepSoon();
      });
      ta.addEventListener("blur", function () { if (RUN && (drafts[item] || "") === ta.value && ta.value) keepNow(); });
      /* Type · Write · On paper (30f); Write is the answer pad */
      var ans = KOS.inkPad ? KOS.inkPad.answer(wrap, { textarea: ta, marks: Number(part.marks) || 0, item: item, title: title, q: item, figs: figs.pad }) : null;
      if (ans) pads.push(ans); else wrap.appendChild(ta);
      var ms = el("div", { class: "k-qz-ms", "data-ui": "quiz.ms", hidden: "" });
      wrap.appendChild(ms);
      /* CC-14: the worked card's one-line "Answer:" is the MODEL ANSWER, read
         under the scheme, never a mark point you tick in place of a real one */
      var points = splitPoints((part.ms || []).filter(function (m) { return !isAnswerLine(m); }));
      var answers = (part.ms || []).filter(isAnswerLine);
      var total = Number(part.marks) || 0;
      /* CM-14, CC-17: a point is worth what its codes say ("[M1 A1]" 2,
         "[3 marks]" 3), else 1. When the weights add up to the marks, the
         award is the weight ticked; otherwise it is scaled by weight, so
         ticking every real step reaches full marks; a list longer than the
         marks with no weights ("any 3 from 5") still counts a tick a mark */
      var weights = points.map(weightOf);
      var sumW = weights.reduce(function (a, b) { return a + b; }, 0);
      var realCount = weights.filter(function (w) { return w > 0; }).length;
      var weighted = weights.some(function (w) { return w > 0 && w !== 1; });
      var lv = levelsOf(part);
      var exact = realCount > 0 && sumW === total;
      var ticks = (ticksBy && ticksBy.get(part)) || (function () {
        var left = (exact && !lv.length) ? (marks || 0) : 0;
        return points.map(function (p, i) { var on = left >= weights[i] && weights[i] > 0; if (on) left -= weights[i]; return on; });
      })();
      if (ticksBy) ticksBy.set(part, ticks);
      var award = marks != null ? marks : null;
      function curAward() { return award == null ? (lv.length ? 0 : fromTicks()) : award; }
      function fromTicks() {
        var w = 0, n = 0;
        ticks.forEach(function (on, i) { if (on) { w += weights[i]; n++; } });
        if (exact) return Math.min(total, w);
        if (!weighted && realCount > total) return Math.min(total, n);
        return sumW ? Math.min(total, Math.round(total * w / sumW)) : 0;
      }
      function paint() {
        ms.innerHTML = "";
        ms.appendChild(el("h3", { class: "k-kicker", text: "Mark scheme · self-mark" }));
        var self = el("div", { class: "k-qz-self", "data-ui": "quiz.selfmark" });
        var figure = el("span", { class: "k-qz-award-n", "data-ui": "quiz.award" });
        function show() { figure.textContent = String(curAward()); }
        var lvBox = lv.length ? el("div", { class: "k-qz-self" }) : null;
        function setLevel(m) {
          award = m;
          paintLevels();
          show();
          onMark(award);
          KOS.a11y.announce(award + " of " + total + ".");
        }
        function paintLevels() {
          if (!lvBox) return;
          lvBox.innerHTML = "";
          var curL = award != null ? lv.filter(function (L) { return award >= L.lo && award <= L.hi; })[0] || null : null;
          lv.forEach(function (L) {
            var on = curL === L;
            lvBox.appendChild(el("button", { type: "button", class: "k-ex-mlevel", "data-ui": "quiz.level", "aria-pressed": on ? "true" : "false",
              onclick: function () { setLevel(L.hi); } }, [el("b", { text: L.name + " · " + L.lo + "–" + L.hi }), el("span", { text: L.text })]));
            if (on) {
              var chipsRow = el("div", { class: "k-ex-inline k-ex-mmarks" }, [el("span", { class: "k-muted", text: "Mark in band" })]);
              for (var m = L.lo; m <= L.hi; m++) {
                (function (mv) {
                  chipsRow.appendChild(el("button", { type: "button", class: "k-ex-mchip", "data-ui": "quiz.level-mark",
                    "aria-pressed": mv === award ? "true" : "false", "aria-label": "Mark " + mv, text: String(mv),
                    onclick: function () { setLevel(mv); } }));
                })(m);
              }
              lvBox.appendChild(chipsRow);
            }
          });
          lvBox.appendChild(el("button", { type: "button", class: "k-ex-mlevel", "data-ui": "quiz.level",
            "aria-pressed": award === 0 ? "true" : "false", onclick: function () { setLevel(0); } },
            [el("b", { text: "0 marks" }), el("span", { text: "Nothing worthy of credit." })]));
        }
        if (lvBox) { paintLevels(); self.appendChild(lvBox); }
        if (lv.length && points.length) self.appendChild(el("div", { class: "k-kicker", text: "Indicative content · ticks are evidence, not a sum" }));
        var boxes = [], sugSlots = [];
        function setTick(i, on) {
          var mi = needsM(points, i);
          if (on && mi >= 0 && !ticks[mi]) {
            boxes[i].checked = false;
            KOS.ui.toast("Tick the M mark above first: an A mark needs its M.");
            KOS.a11y.announce("Needs " + (String(points[mi]).match(/M\d/) || ["the M mark"])[0] + " first.");
            return false;
          }
          ticks[i] = on; boxes[i].checked = on;
          /* unticking an M unticks the A marks that hang on it */
          if (!on) points.forEach(function (_, j) { if (needsM(points, j) === i && ticks[j]) { ticks[j] = false; boxes[j].checked = false; } });
          if (lv.length) { KOS.a11y.announce(on ? "Ticked." : "Unticked."); return true; }
          award = fromTicks();
          show();
          onMark(award);
          KOS.a11y.announce((on ? "Ticked. " : "Unticked. ") + fromTicks() + " of " + total + ".");
          return true;
        }
        points.forEach(function (m, i) {
          if (!weights[i]) {
            boxes.push({ checked: false });
            sugSlots.push(null);
            var noteM = String(m).replace(/\s*\[\s*0(?:\s*marks?)?\s*\]\s*$/i, "");
            self.appendChild(el("p", { class: "k-qz-note", "data-ui": "quiz.point-note", html: KOS.content.rich(KOS.content.aqaWords(noteM)) }));
            return;
          }
          var cb = el("input", { type: "checkbox", class: "k-box", onchange: function () { setTick(i, cb.checked); } });
          cb.checked = !!ticks[i];
          boxes.push(cb);
          var mi = needsM(points, i);
          var sug = el("span", { class: "k-qz-point-sug" });
          sugSlots.push(sug);
          var dispM = lv.length ? String(m).replace(/\s*\[\s*\d+(?:\s*marks?)?\s*\]\s*$/i, "") : m;
          var richPt = KOS.content.isBlockText && KOS.content.isBlockText(dispM);
          self.appendChild(el("label", { class: "k-qz-point" }, [cb, el("span", { class: "k-qz-point-t" + (richPt ? " k-prose" : "") }, [el("span", { html: KOS.content.rich(KOS.content.aqaWords(dispM)) }),
            mi >= 0 && !ticks[mi] ? el("span", { class: "k-qz-needs", text: "needs " + ((String(points[mi]).match(/M\d/) || ["M"])[0]) }) : null, sug].filter(Boolean)),
            !lv.length && (exact || weighted) ? el("span", { class: "k-mono k-muted", "data-ui": "quiz.point-w", text: String(weights[i]) }) : null].filter(Boolean)));
        });
        answers.forEach(function (m) {
          var bodyM = String(m).replace(/^\s*\*\*Answer:\*\*\s*/, "");
          var richM = KOS.content.isBlockText && KOS.content.isBlockText(bodyM);
          self.appendChild(el(richM ? "div" : "p", { class: "k-qz-model" + (richM ? " k-prose" : ""), "data-ui": "quiz.model-answer", html: "<b>Model answer:</b> " + KOS.content.rich(bodyM) }));
        });
        /* what the answer should look like (89c): the sketch, the finished
           diagram, the shaded region — drawn under the points it earns */
        if (figs.ms && KOS.figures && KOS.figures.list(figs.ms).length) {
          self.appendChild(el("div", { class: "k-prose k-qz-msfig", "data-ui": "quiz.ms-fig" }, [
            el("p", { class: "k-kicker", text: "What it should look like" }),
            el("div", { html: KOS.figures.renderAll(figs.ms) })]));
        }
        /* Mark with Kurenai (30g): only with the setting on, only on ink */
        if (ans && points.length && KOS.inkAI && KOS.inkAI.reads() && ans.mode() === "write") {
          var mk = el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "quiz.mark-kurenai", text: KOS.inkAI.online() ? "Mark with Kurenai" : "Mark with Kurenai · needs a connection" });
          mk.disabled = !ans.hasInk() || !KOS.inkAI.online();
          if (!ans.hasInk()) mk.title = "Write an answer first";
          ans.onInk(function () { mk.disabled = !KOS.inkAI.online(); mk.title = ""; });
          mk.addEventListener("click", function () {
            KOS.inkAI.markWithKurenai({ pad: ans.pad(), question: part.q, scheme: points, marks: total, onSuggest: function (r) {
              var chips = [];
              r.points.forEach(function (p) {
                var slot = sugSlots[p.i - 1];
                if (!slot) return;
                slot.innerHTML = "";
                var c = KOS.inkAI.suggestionChip(p, function () { setTick(p.i - 1, true); });
                chips.push(c); slot.appendChild(c);
              });
              if (r.unreadable && r.unreadable.length) ms.insertBefore(el("p", { class: "k-qz-note", text: "Kurenai couldn't read line" + (r.unreadable.length > 1 ? "s " : " ") + r.unreadable.join(" and ") + ". Tick those yourself." }), self.nextSibling);
              var all = el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "quiz.confirm-all", text: "Confirm all suggested", onclick: function () { chips.forEach(function (c) { c.confirm(); }); all.remove(); } });
              mk.replaceWith(all);
            } });
          });
          self.appendChild(el("div", { class: "k-qz-kurenai" }, [mk]));
        }
        function step(d) {
          award = Math.max(0, Math.min(total, curAward() + d));
          paintLevels();
          show();
          onMark(award);
        }
        self.appendChild(el("div", { class: "k-qz-award", role: "group", "aria-label": "Marks awarded out of " + total }, [
          el("span", { class: "k-kicker", text: "Awarded" }),
          exact && !lv.length ? null : el("button", { type: "button", class: "k-qz-step", "data-ui": "quiz.award-down", "aria-label": "One mark fewer", text: "−", onclick: function () { step(-1); } }),
          figure,
          exact && !lv.length ? null : el("button", { type: "button", class: "k-qz-step", "data-ui": "quiz.award-up", "aria-label": "One mark more", text: "+", onclick: function () { step(1); } }),
          el("span", { class: "k-mono k-muted", text: "/ " + total })
        ].filter(Boolean)));
        if (KOS.errorLog && KOS.errorLog.inlinePill) {
          var exNode = (KOS.spec && KOS.spec.node && sid && ref) ? KOS.spec.node(sid + ":" + ref) : null;
          var exPlain = String(part.q || title || "").split(/\n\s*```/)[0].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
          /* 269: the scheme is the right answer: the model answer, else its points */
          var schemeText = (answers.length ? answers.map(function (m) { return String(m).replace(/^\s*\*\*Answer:\*\*\s*/, ""); })
            : points.filter(function (_, i) { return weights[i]; })).join("; ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
          if (schemeText.length > 560) {
            schemeText = schemeText.slice(0, 560).replace(/\s+\S*$/, "");
            /* never cut inside a formula */
            if ((schemeText.match(/\$/g) || []).length % 2) schemeText = schemeText.slice(0, schemeText.lastIndexOf("$")).trim();
            schemeText += "…";
          }
          self.appendChild(el("div", { class: "k-el-inline-row" }, [
            KOS.errorLog.inlinePill(function () {
              var got = curAward();
              return {
                subject: sid || "general",
                space: "study",
                topicRef: ref || null,
                topicTitle: (exNode && exNode.title) || "",
                source: "exam-q",
                title: KOS.quiz._.ask(part.q) || exPlain || (title || "Exam question"),
                context: "Self-marked " + got + " / " + total + " marks" + (label ? " · Part " + label : ""),
                rightAnswer: schemeText || undefined,
                dedupeKey: "examq:" + (sid || "gen") + ":" + (ref || "") + ":" + (label || "") + ":" + exPlain.slice(0, 48),
                deepLink: sid && ref ? { view: "ref", arg: { subject: sid, ref: ref } } : null
              };
            }, { hook: "quiz.log-error", undoHook: "quiz.log-undo" })
          ]));
        }
        show();
        ms.appendChild(self);
        if (part.note) ms.appendChild(el("p", { class: "k-qz-note", html: KOS.content.inline(part.note) }));
        KOS.content.typeset(ms);
      }
      return { node: wrap, reveal: function (on) { if (on) paint(); ms.hidden = !on; } };
    }

    /* An exam question's history (5.19 item 4, design 44b): a dot per
       attempt on a line out of the question's marks, when it comes back,
       and the last answer by mark point. A question never tried is one line. */
    function examHistory(qk, n) {
      var tt = qk ? QS.tries(qk).filter(function (t) { return t.max; }) : [];
      var box = el("section", { class: "k-qz-qhist", "data-ui": "quiz.qhistory", "aria-label": "Your attempts" });
      if (!tt.length) { box.appendChild(el("p", { class: "k-muted k-qz-qhist-none", text: "No attempts yet — log a self-mark and it comes back on your review schedule." })); return box; }
      var again = QS.againIn(qk), max = n.total || tt[tt.length - 1].max;
      box.appendChild(el("div", { class: "k-qz-qhist-head" }, [
        el("span", { class: "k-kicker", text: "Your attempts · out of " + max }),
        again != null ? el("span", { class: "k-chip", "data-ui": "quiz.again", "data-tone": again === 0 ? "warn" : "muted",
          text: again === 0 ? "↻ Back today" : "↻ Again in " + again + (again === 1 ? " day" : " days") }) : null
      ].filter(Boolean)));
      /* the line: x by attempt, y by the share of the marks */
      var W = 320, H = 84, P = 12, NS = "http://www.w3.org/2000/svg";
      var pts = tt.map(function (t, j) {
        var x = tt.length === 1 ? W / 2 : P + j * (W - 2 * P) / (tt.length - 1);
        var y = H - P - (H - 2 * P) * Math.max(0, Math.min(1, t.got / (t.max || max)));
        return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
      });
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      svg.setAttribute("class", "k-qz-qhist-svg");
      svg.setAttribute("role", "img");
      svg.setAttribute("aria-label", tt.map(function (t) { return QS.when(t.d) + " " + t.got + " of " + t.max; }).join(", "));
      [0, 0.5, 1].forEach(function (f) {
        var g = document.createElementNS(NS, "line"), y = H - P - (H - 2 * P) * f;
        g.setAttribute("x1", 0); g.setAttribute("x2", W); g.setAttribute("y1", y); g.setAttribute("y2", y);
        g.setAttribute("class", "k-qz-qhist-grid");
        svg.appendChild(g);
      });
      if (pts.length > 1) {
        var pl = document.createElementNS(NS, "polyline");
        pl.setAttribute("points", pts.map(function (p) { return p.join(","); }).join(" "));
        pl.setAttribute("class", "k-qz-qhist-line");
        svg.appendChild(pl);
      }
      pts.forEach(function (p, j) {
        var c = document.createElementNS(NS, "circle");
        c.setAttribute("cx", p[0]); c.setAttribute("cy", p[1]); c.setAttribute("r", j === pts.length - 1 ? 4.5 : 3.5);
        c.setAttribute("class", "k-qz-qhist-dot");
        if (j === pts.length - 1) c.setAttribute("data-state", "last");
        svg.appendChild(c);
      });
      box.appendChild(svg);
      box.appendChild(el("div", { class: "k-qz-qhist-axis k-mono k-muted", "aria-hidden": "true" }, [
        el("span", { text: QS.when(tt[0].d) }), tt.length > 1 ? el("span", { text: QS.when(tt[tt.length - 1].d) }) : null].filter(Boolean)));
      /* the last answer, point by point */
      var last = tt[tt.length - 1];
      box.appendChild(el("p", { class: "k-qz-qhist-last", "data-ui": "quiz.last-answer" }, [
        el("b", { text: "Last answer" }), " · " + QS.when(last.d) + " · " + last.got + " / " + last.max]));
      if (Array.isArray(last.pts)) {
        var ul = el("ul", { class: "k-qz-qhist-pts", "data-ui": "quiz.last-points" });
        n.parts.forEach(function (p, pi) {
          var points = (p.ms || []).filter(function (m) { return !isAnswerLine(m); });
          var ticks = last.pts[pi] || [];
          points.forEach(function (m, k) {
            var ok = !!ticks[k];
            ul.appendChild(el("li", { "data-state": ok ? "ok" : "no" }, [
              el("span", { class: "k-qz-qhist-tick", "aria-label": ok ? "awarded" : "not awarded", text: ok ? "✓" : "✕" }),
              el("span", { html: KOS.content.inline(KOS.content.aqaWords(m)) })
            ]));
          });
        });
        if (ul.childNodes.length) box.appendChild(ul);
      }
      KOS.content.typeset(box);
      return box;
    }

    function showExamSummary() {
      pads.splice(0).forEach(function (p) { p.destroy(); });
      stage.innerHTML = "";
      var keys = Object.keys(logged), got = 0, max = 0;
      keys.forEach(function (k) { got += logged[k].got; max += logged[k].max; });
      var pct = max ? Math.round(100 * got / max) : 0;
      var box = el("section", { class: "k-card k-qz-result", "data-ui": "quiz.exam-summary", "aria-label": "Exam questions summary" }, [
        el("div", { class: "k-qz-sumhead" }, [
          el("div", { class: "k-qz-score" }, [
            el("b", { text: got + " / " + max + " marks" }),
            max ? el("span", { class: "k-chip", "data-tone": pct >= 80 ? "teal" : pct >= 50 ? "muted" : "danger", text: pct + "%" }) : null,
            el("span", { class: "k-qz-verdict-line", text: "Logged across " + KOS.ui.plural(keys.length, "question", "questions") + ". Each comes back in Review." })
          ].filter(Boolean))
        ]),
        el("div", { class: "k-qz-foot k-qz-exam-foot" }, [
          el("button", { type: "button", class: "k-btn", "data-ui": "quiz.exam-summary-back", text: "Review questions", onclick: function () { at = 0; keepNow(); render(); } }),
          sid && ref ? el("button", { type: "button", class: "k-btn", "data-ui": "quiz.exam-summary-notes", text: "Open the notes", onclick: function () { KOS.show("ref", { subject: sid, ref: ref, tab: "notes" }); } }) : null,
          el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "quiz.exam-summary-review", text: "Back to Review", onclick: function () { KOS.show("review", { tab: "due" }); } })
        ].filter(Boolean))
      ]);
      stage.appendChild(box);
      box.setAttribute("tabindex", "-1");
      if (box.focus) box.focus();
    }
    function render() {
      shown = order.map(function (i) { return norm[i]; }).filter(function (n) { return filter === "all" || tariff(n) === filter; });
      at = Math.max(0, Math.min(shown.length - 1, at));
      chips.querySelectorAll("[data-f]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.f === filter)); });
      pads.splice(0).forEach(function (p) { p.destroy(); });
      stage.innerHTML = "";
      if (!shown.length) { stage.appendChild(KOS.ui.emptyState({ compact: true, body: "No questions at that tariff." })); counter.textContent = ""; return; }
      counter.textContent = "Question " + (at + 1) + " of " + shown.length;
      prevBtn.disabled = at === 0;
      nextBtn.disabled = at === shown.length - 1;
      var n = shown[at], it = n.item;
      var marks = marksBy[n.i] = marksBy[n.i] || {};
      var card = el("article", { class: "k-card k-qz-exam", "data-ui": "quiz.card quiz.exam" + (n.parts.length > 1 ? " quiz.multi" : "") });
      card.appendChild(el("div", { class: "k-qz-exam-top", "data-ui": "quiz.exam-top" }, [
        /* content-cs-it#7: the question's own number, out of the topic's, so it never reads against the filtered count */
        el("b", { class: "k-mono", text: "Q" + (n.i + 1) + " of " + norm.length }),
        srcLine(it),
        el("span", { class: "k-qz-marks", text: n.total + (n.total === 1 ? " mark" : " marks") })
      ].filter(Boolean)));
      if (it.ctx) card.appendChild(el("div", { class: "k-prose k-qz-stem", html: Array.isArray(it.ctx) ? KOS.content.renderBlocks(it.ctx) : KOS.content.rich(it.ctx) }));
      if (it.code) card.appendChild(el("div", { class: "k-prose k-qz-stem", html: KOS.content.renderBlocks([{ code: it.code }]) }));
      /* the question's figure above the parts; an interactive part sits right
         below the question stem so the learner reads the prompt first (5.19, 43) */
      if (it.fig) card.appendChild(el("div", { class: "k-prose k-qz-stem", "data-ui": "quiz.fig", html: KOS.content.renderBlocks([{ fig: it.fig }]) }));
      var sum = el("span", { class: "k-qz-sum", "data-ui": "quiz.sum" });
      function paintSum() {
        var got = 0;
        n.parts.forEach(function (p, pi) { got += marks[pi] || 0; });
        sum.textContent = revealed ? got + " / " + n.total + " marks" : n.total + (n.total === 1 ? " mark" : " marks") + " available";
      }
      var revealed = false;
      var blocks = n.parts.map(function (p, pi) {
        var label = n.parts.length > 1 ? "(" + String.fromCharCode(97 + pi) + ")" : "";
        /* the item's own scheme figure goes with its last part; every
           figure printed above a part can go onto its Write pad */
        var shown = KOS.figures ? KOS.figures.list(it.fig).concat(KOS.figures.list(p.fig), n.parts.slice(0, pi).reduce(function (a, q2) { return a.concat(KOS.figures.list(q2.fig)); }, [])) : [];
        var msF = p.msFig || (pi === n.parts.length - 1 ? it.msFig : null);
        var b = partBlock(p, label, marks[pi], function (v) { marks[pi] = v; paintSum(); keepSoon(); }, "exam:" + sid + ":" + ref + ":" + (it.oi != null ? it.oi : n.i) + ":" + pi, "Q" + (n.i + 1) + label,
          { ms: msF, pad: shown });
        card.appendChild(b.node);
        return b;
      });
      if (it.try) {
        var tryBox = el("div", { class: "k-prose k-qz-stem", "data-ui": "quiz.try", html: KOS.content.renderBlocks(it.try) });
        var firstPartQ = n.parts.length === 1 && blocks[0] && blocks[0].node && blocks[0].node.querySelector(".k-qz-part-q");
        if (firstPartQ && firstPartQ.parentNode) firstPartQ.parentNode.insertBefore(tryBox, firstPartQ.nextSibling);
        else card.appendChild(tryBox);
      }
      var done = el("span", { class: "k-qz-logged", "data-ui": "quiz.logged", text: logged[n.i] ? "Logged " + logged[n.i].got + "/" + logged[n.i].max : "" });
      var isLast = at >= shown.length - 1;
      var showNextAfter = !opts.back && shown.length > 1;
      var nextAfterBtn = showNextAfter ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary",
        "data-ui": "quiz.exam-next", hidden: logged[n.i] ? null : "",
        text: isLast ? "Finish summary" : "Next question →",
        onclick: function () {
          if (isLast) { showExamSummary(); return; }
          at++; keepNow(); render();
          if (stage.scrollIntoView) stage.scrollIntoView({ block: "nearest" });
        } }) : null;
      var revealBtn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "quiz.reveal", text: "Reveal mark scheme", onclick: function () {
        revealed = !revealed;
        blocks.forEach(function (b) { b.reveal(revealed); });
        revealBtn.textContent = revealed ? "Hide mark scheme" : "Reveal mark scheme";
        revealBtn.className = revealed ? "k-btn" : "k-btn k-btn--primary";
        if (revealed) revealBtn.removeAttribute("data-intent"); else revealBtn.setAttribute("data-intent", "primary");
        logBtn.hidden = !revealed || (showNextAfter && !!logged[n.i]);
        paintSum();
        var first = revealed && card.querySelector("[data-ui~='quiz.selfmark'] button, [data-ui~='quiz.selfmark'] input");
        if (first) first.focus();
      } });
      var logBtn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "quiz.log", hidden: "", text: "Log self-mark",
        disabled: logged[n.i] ? "" : null, onclick: function () {
          /* 195: nothing ticked and no mark chosen: is it really 0? */
          if (n.parts.some(function (p, pi) { return marks[pi] != null; })) { log(); return; }
          KOS.ui.confirm({ title: "Log 0 of " + n.total + "?", body: "No mark is ticked. Tick what your answer earned, or log it as 0.", confirm: "Log 0 of " + n.total }, log);
        } });
      function log() {
        if (logged[n.i]) return;
        var got = 0;
        n.parts.forEach(function (p, pi) { got += marks[pi] || 0; });
        /* the question's history and schedule (5.19 item 4): the marks and
           each mark point ticked, part by part. Held (KOS.srs.holding), so
           the toast's Undo can take the rating back whole. */
        var qk = qkeyOf(n), items0 = (store.state.questions || {}).items || {}, had = qk && items0[qk] ? JSON.stringify(items0[qk]) : null, ans = null, late = false, wrote = null;
        /* FR-3.2 — self-marked exam questions are sessions too */
        var entry = KOS.sessions.log({ type: "exam", subject: sid, ref: ref, metrics: { marks: got, max: n.total, qk: qkeyOf(n) || undefined } });
        /* the pads are kept with what they answered (30f) */
        pads.forEach(function (p) { p.logged({ marks: got, max: n.total }); });
        logged[n.i] = { got: got, max: n.total };
        if (qk) {
          KOS.srs.holding(function () {
            ans = QS.answer(qk, { kind: "exam", got: got, max: n.total, back: !!opts.back,
              pts: n.parts.map(function (p) { return (ticksBy && ticksBy.get(p)) || []; }) });
          }, function () { late = true; });
          paintHist();
          wrote = JSON.stringify((store.state.questions.items || {})[qk]);
        }
        /* CARBON-4-1: kept and drawn as logged BEFORE the page hears of it,
           so a listener that redraws remounts the logged question */
        keepNow();
        updateTally();
        done.textContent = "Logged " + got + "/" + n.total;
        logBtn.disabled = true;
        if (nextAfterBtn) {
          logBtn.hidden = true;
          nextAfterBtn.hidden = false;
          if (nextAfterBtn.isConnected) nextAfterBtn.focus();
        }
        if (typeof opts.onLog === "function") opts.onLog({ got: got, max: n.total, key: qk });
        KOS.ui.toast("Logged " + got + "/" + n.total + (qk ? ". It will come back in Review." : "."), false, { label: "Undo", run: function () {
          /* answered again or the app was hidden since: its rating is written */
          if (KOS.sessions.undone(entry) || late || (qk && JSON.stringify(((store.state.questions || {}).items || {})[qk]) !== wrote) || (ans && ans.rated && !KOS.srs.undoRate(qk))) { KOS.ui.toast("That mark is saved now, so it stays. Log the question again when it comes back.", true); return; }
          if (qk) { var all = store.state.questions.items; if (had) all[qk] = JSON.parse(had); else delete all[qk]; }
          KOS.sessions.undo(entry.id, "Exam question", entry.ts);
          delete logged[n.i];
          store.save(); keepNow(); updateTally();
          done.textContent = ""; logBtn.disabled = false;
          if (nextAfterBtn) { nextAfterBtn.hidden = true; logBtn.hidden = !revealed; }
          paintHist();
          if (logBtn.isConnected && !logBtn.hidden) logBtn.focus();
          if (typeof opts.onUndo === "function") opts.onUndo();
        } });
      }
      function paintHist() { var fresh = examHistory(qkeyOf(n), n); hist.replaceWith(fresh); hist = fresh; }
      card.appendChild(el("div", { class: "k-qz-foot k-qz-exam-foot", "data-ui": "quiz.exam-foot" }, [sum, done, revealBtn, logBtn, nextAfterBtn].filter(Boolean)));
      var hist = examHistory(qkeyOf(n), n);
      card.appendChild(hist);
      paintSum();
      stage.appendChild(card);
      KOS.content.typeset(card);
    }
    if (KOS.view && KOS.view.onDispose) KOS.view.onDispose(KOS.srs.settle);
    render();
    updateTally();
  }

  function renderSummary(result, c) {
    var total = c.items.length, pct = total ? Math.round(100 * c.correct / total) : 0;
    var verdict = c.correct === total ? "Full marks ★" :
      c.correct >= total * 0.7 ? "Solid — review the misses." :
      "Worth another pass over the notes.";
    var best = !c.own && c.bestPct ? c.bestPct(c.sid, c.ref, c.st) : (c.own && c.st.attempts ? Math.round(100 * c.st.best / total) : null);
    var metaTxt = c.opts.practice ? "Practice run · topic score unchanged"
      : best != null ? "Best " + best + "% · " + c.st.attempts + (c.st.attempts === 1 ? " attempt" : " attempts")
      : "First attempt";
    result.appendChild(el("div", { class: "k-qz-sumhead", "data-ui": "quiz.sumhead" }, [
      el("div", { class: "k-qz-score" }, [
        el("b", { text: c.correct + " / " + total }),
        el("span", { class: "k-chip", "data-tone": c.correct === total ? "teal" : c.correct >= total * 0.7 ? "muted" : "danger", text: pct + "%" }),
        el("span", { class: "k-qz-verdict-line", text: verdict })
      ]),
      el("span", { class: "k-qz-meta", text: metaTxt })
    ]));

    /* 193: put the next actions beside the score, before the wrong-answer breakdown */
    var topicContent = !c.own && c.sid && c.ref && KOS.content && KOS.content.get ? KOS.content.get(c.sid, c.ref) : null;
    var hasExam = !!(topicContent && Array.isArray(topicContent.exam) && topicContent.exam.length);
    var acts = el("div", { class: "k-qz-foot k-qz-exam-foot", "data-ui": "quiz.summary-actions" }, [
      c.missed.length && c.missed.length < total ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary",
        "data-ui": "quiz.retry-missed", text: "Retry the " + c.missed.length + " missed", onclick: c.retryMissed }) : null,
      el("button", { type: "button", class: c.missed.length && c.missed.length < total ? "k-btn" : "k-btn k-btn--primary",
        "data-intent": c.missed.length && c.missed.length < total ? null : "primary", "data-ui": "quiz.retry", text: "Retry", onclick: c.again }),
      !c.own && c.sid && c.ref ? el("button", { type: "button", class: "k-btn", "data-ui": "quiz.open-notes", text: "Open the notes",
        onclick: function () { KOS.show("ref", { subject: c.sid, ref: c.ref, tab: "notes" }); } }) : null,
      hasExam ? el("button", { type: "button", class: "k-btn", "data-ui": "quiz.open-exam", text: "Try exam questions",
        onclick: function () { KOS.show("ref", { subject: c.sid, ref: c.ref, tab: "exam" }); } }) : null,
      el("button", { type: "button", class: "k-btn", "data-ui": "quiz.shuffle-retry", text: "Shuffle & retry", onclick: c.shuffleRetry }),
      el("button", { type: "button", class: "k-btn", "data-ui": "quiz.review-qs", text: "Review questions", onclick: c.reviewQuestions }),
      !c.own && c.QS ? el("button", { type: "button", class: "k-btn", "data-ui": "quiz.summary-history", text: "History", onclick: c.history }) : null
    ].filter(Boolean));
    result.appendChild(acts);

    var missedIdx = [], rightIdx = [];
    c.order.forEach(function (qi, pos) {
      if (c.answered[qi] === c.items[qi].ans) rightIdx.push({ qi: qi, pos: pos });
      else missedIdx.push({ qi: qi, pos: pos });
    });

    function buildRow(entry, isWrong) {
      var item = c.items[entry.qi], oi = c.answered[entry.qi];
      var richQ = KOS.content.isBlockText && KOS.content.isBlockText(item.q);
      var row = el("li", { class: "k-qz-bitem", "data-ui": "quiz.breakdown-item", "data-state": isWrong ? "wrong" : "right" }, [
        el("div", { class: "k-qz-bitem-q" + (richQ ? " k-prose" : ""), html: "<span class='k-mono k-muted'>Q" + (entry.pos + 1) + " · </span>" + KOS.content.rich(item.q) })
      ]);
      if (isWrong) {
        row.appendChild(el("div", { class: "k-qz-bitem-ans" }, [
          el("div", { class: "k-qz-opt", "data-state": "wrong" }, [
            el("span", { class: "k-qz-verdict", text: "Your answer" }),
            el("span", { class: "k-qz-opt-t", html: KOS.content.inline(item.opts[oi] || "") })
          ]),
          el("div", { class: "k-qz-opt", "data-state": "right" }, [
            el("span", { class: "k-qz-verdict", text: "Correct" }),
            el("span", { class: "k-qz-opt-t", html: KOS.content.inline(item.opts[item.ans] || "") })
          ])
        ]));
      } else {
        row.appendChild(el("div", { class: "k-qz-bitem-ok" }, [
          el("span", { class: "k-qz-opt-t", html: "✓ " + KOS.content.inline(item.opts[item.ans] || "") })
        ]));
      }
      if (item.why) {
        var richWhy = KOS.content.isBlockText && KOS.content.isBlockText(item.why);
        row.appendChild(el(richWhy ? "div" : "p", { class: "k-qz-why" + (richWhy ? " k-prose" : ""), "data-ui": "quiz.why", html: KOS.content.rich(item.why) }));
      }
      if (isWrong && KOS.errorLog && KOS.errorLog.inlinePill && c.errPayload) {
        row.appendChild(el("div", { class: "k-el-inline-row" }, [
          KOS.errorLog.inlinePill(c.errPayload(entry.qi, oi), { hook: "quiz.log-error", undoHook: "quiz.log-undo" })
        ]));
      }
      return row;
    }

    if (missedIdx.length) {
      result.appendChild(el("h3", { class: "k-kicker k-qz-bhead", text: missedIdx.length + (missedIdx.length === 1 ? " question to review" : " questions to review") }));
      var mList = el("ol", { class: "k-qz-breakdown", "data-ui": "quiz.breakdown" });
      missedIdx.forEach(function (e) { mList.appendChild(buildRow(e, true)); });
      result.appendChild(mList);
    }
    if (rightIdx.length) {
      var rList = el("ol", { class: "k-qz-breakdown", "data-ui": "quiz.breakdown-right" });
      rightIdx.forEach(function (e) { rList.appendChild(buildRow(e, false)); });
      if (missedIdx.length) {
        result.appendChild(el("details", { class: "k-qz-right-fold" }, [
          el("summary", { class: "k-kicker", text: rightIdx.length + " answered correctly ▾" }),
          rList
        ]));
      } else {
        result.appendChild(rList);
      }
    }

    KOS.content.typeset(result);
  }

  Object.assign(KOS.quiz, {
    splitPoints: splitPoints,
    weightOf: weightOf,
    mountExam: mountExam,
    _renderSummary: renderSummary
  });
})();

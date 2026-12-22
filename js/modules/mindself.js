/* Kurenai OS — modules/mindself.js (KOS.mindSelf)
   Mind's memory labs, tried on yourself (Y1; docs/mind-plan.md §8.1, §8.2, frame 32v). Every sum and
   every word is KOS.memory (js/labs/memory.js); this file only draws them.

     order   15 words one at a time, 20 seconds of counting, then write what you can
     scene   a short scene, six questions about it, a memory test, and then what the questions did
     curve   how often you remembered a card, by days since its last review: a pure read of KOS.reviewLog

     lab(id, memo)    one lab as a card
     launcher(o)      a lesson's card that opens a lab in place ({ self: { lab, t } })
     page(main, arg)  #/mind/memory[/<lab>]

   Nothing is stored, paid or rated: a visit's try lives in KOS.view.memo, in memory. A lab never
   starts by itself; its one timer stops when the page is left or redrawn, and pauses when the page
   is hidden (invariant 166). Nothing on it moves, so there is no motion to reduce.                */
(function () {
  "use strict";
  var el = KOS.ui.el, Y = KOS.memory, NS = "http://www.w3.org/2000/svg";
  var WORD_MS = 1500, READY_MS = 1200, COUNT_S = 20, READ_S = 45, MORE_S = 20;
  var LABS = [
    { id: "order", t: "Fifteen words", say: "See 15 words, then write down the ones you can." },
    { id: "scene", t: "A scene to remember", say: "Read a short scene, then test your memory of it." },
    { id: "curve", t: "Your own forgetting", say: "How often you remembered your cards, by the days since you last saw them." }
  ];
  function byId(id) { return LABS.filter(function (l) { return l.id === id; })[0] || null; }
  function announce(m) { if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce(m); }
  function btn(t, hook, fn, kind) { return el("button", { type: "button", class: "k-btn" + (kind ? " k-btn--" + kind : ""), "data-ui": hook, "data-intent": kind === "primary" ? "primary" : null, text: t, onclick: fn }); }
  function row(list) { return el("div", { class: "k-mind-self-acts" }, list.filter(Boolean)); }
  function para(t) { return el("p", { class: "k-mind-self-p", text: t }); }
  function bullets(list) { return el("ul", { class: "k-mind-self-ul" }, list.map(function (t) { return el("li", { text: t }); })); }
  function small(t) { return el("small", { class: "k-muted", text: t }); }

  /* a lab's card, drawn one phase at a time. phases = { name: function (go) → [nodes] }; `timed`
     names the phases with a clock. A phase that comes back after a redraw starts paused. */
  function stage(id, memo, phases, timed) {
    var node = el("section", { class: "k-card k-mind-bx k-mind-self", "data-ui": "mind.self", "data-lab": id, "aria-label": "Lab: " + byId(id).t });
    var t = null, resume = null;
    var ck = {
      stop: function () { if (t) clearTimeout(t); t = null; },
      after: function (ms, fn) { ck.stop(); t = setTimeout(function () { t = null; if (node.isConnected) fn(); else memo.paused = true; }, ms); },
      /* tick(): what the clock does next; it is what Continue starts again */
      run: function (tick) { resume = tick; if (!memo.paused) tick(); },
      pause: function () { ck.stop(); memo.paused = true; },
      go: function () { memo.paused = false; if (resume) resume(); }
    };
    function draw(focus) {
      ck.stop(); resume = null;
      node.setAttribute("data-phase", memo.phase);
      node.replaceChildren.apply(node, phases[memo.phase](go, ck).filter(Boolean));
      if (!focus) return;
      var f = node.querySelector("[data-first]");
      if (f) f.focus({ preventScroll: true });
      if (node.scrollIntoView && node.getBoundingClientRect().top < 0) node.scrollIntoView({ block: "start" });
    }
    function go(phase) { memo.phase = phase; memo.paused = false; draw(true); }
    if (!phases[memo.phase]) memo.phase = "idle";
    memo.paused = timed.indexOf(memo.phase) >= 0;
    if (KOS.view && KOS.view.onDispose) {
      KOS.view.onDispose(ck.stop);
      KOS.view.hold(function () { return node.isConnected && memo.phase !== "idle" && memo.phase !== "result"; });
      KOS.view.listen(node, document, "visibilitychange", function () { if (document.hidden && t) { ck.pause(); draw(node.contains(document.activeElement)); } });
    }
    draw(false);
    node.focusFirst = function () { var f = node.querySelector("[data-first]"); if (f) f.focus(); };
    return node;
  }
  function first(n) { n.setAttribute("data-first", ""); return n; }
  function pauseBtn(memo, ck, onChange) {
    var b = first(btn(memo.paused ? "Continue" : "Pause", "mind.self-pause", function () {
      if (memo.paused) ck.go(); else ck.pause();
      b.textContent = memo.paused ? "Continue" : "Pause"; onChange();
      announce(memo.paused ? "Paused." : "Going on.");
    }));
    return b;
  }

  /* ---------------- 1 · fifteen words ---------------- */
  function order(memo) {
    memo.tries = memo.tries || [];
    if (memo.list == null) memo.list = Math.floor(Math.random() * Y.LISTS.length);
    function start(go, counting) {
      memo.words = Y.shuffle(Y.LISTS[memo.list]); memo.at = -1; memo.met = (memo.met || 0) + 1;
      /* a list that has been started is used up, even after Stop: seen words would not be a fair try */
      memo.list = (memo.list + 1) % Y.LISTS.length;
      memo.left = COUNT_S; memo.counting = counting; memo.typed = ""; memo.from = 200 + Math.floor(Math.random() * 90);
      go("words");
    }
    function stopBtn(go) { return btn("Stop", "mind.self-stop", function () { go(memo.tries.length ? "result" : "idle"); announce("Stopped."); }, "quiet"); }
    return stage("order", memo, {
      idle: function (go) {
        return [el("div", { class: "k-mind-self-steps", role: "list" }, [["Look", "15 words, one at a time. Each stays for a second and a half."], ["Count", "20 seconds of counting back in threes."], ["Write", "Every word you can, in any order."]].map(function (s, i) {
            return el("div", { role: "listitem" }, [el("b", { text: (i + 1) + " · " + s[0] }), el("span", { text: s[1] })]);
          })),
          para("Do not write anything down until you are asked."),
          row([first(btn("Start", "mind.self-start", function () { start(go, true); }, "primary")), small("About two minutes. Nothing is saved.")])];
      },
      words: function (go, ck) {
        var w = el("p", { class: "k-mind-self-word", "data-ui": "mind.self-word" }), n = el("span", { class: "k-mono" });
        var segs = el("div", { class: "k-mind-strip-bar", "aria-hidden": "true" }, memo.words.map(function () { return el("i", { style: "--w: 1" }); }));
        function show(say) {
          var i = memo.at;
          w.textContent = memo.paused ? "Paused" : i < 0 ? "Get ready" : memo.words[i];
          KOS.ui.state(w, "quiet", memo.paused || i < 0);
          n.textContent = i < 0 ? "15 words" : "Word " + (i + 1) + " of 15";
          [].forEach.call(segs.children, function (s, k) { s.setAttribute("data-state", k <= i ? "done" : ""); });
          if (say && i >= 0) announce(memo.words[i]);
        }
        function tick() {
          show(true);
          ck.after(memo.at < 0 ? READY_MS : WORD_MS, function () {
            if (memo.at + 1 < memo.words.length) { memo.at++; tick(); } else go(memo.counting ? "count" : "recall");
          });
        }
        show(false);
        var p = pauseBtn(memo, ck, function () { if (memo.paused) show(false); });
        ck.run(tick);
        return [el("div", { class: "k-mind-self-big" }, [w, n]), segs, row([p, stopBtn(go)])];
      },
      count: function (go, ck) {
        var n = el("strong", { class: "k-mono" });
        function show() { n.textContent = memo.left + " s"; }
        function tick() { show(); ck.after(1000, function () { memo.left--; if (memo.left > 0) tick(); else go("recall"); }); }
        show();
        if (memo.left === COUNT_S) announce("Count back in threes from " + memo.from + " for 20 seconds.");
        var p = pauseBtn(memo, ck, show);
        ck.run(tick);
        return [el("div", { class: "k-mind-self-big" }, [el("p", { class: "k-mind-self-word", text: "Count back in threes from " + memo.from }), el("span", { text: "Out loud if you can. Keep going until the time is up." }), n]),
          row([p, btn("Skip the counting", "mind.self-skip", function () { go("recall"); }), stopBtn(go)])];
      },
      recall: function (go) {
        var id = "ms-" + Math.random().toString(36).slice(2, 7);
        var ta = first(el("textarea", { id: id, class: "k-input k-mind-self-ta", rows: "9", "data-ui": "mind.self-recall", autocomplete: "off", autocapitalize: "none", autocorrect: "off", spellcheck: "false", "aria-describedby": id + "h", oninput: function () { memo.typed = ta.value; } }));
        ta.value = memo.typed || "";
        return [el("div", { class: "k-field" }, [el("label", { "for": id, class: "k-mind-self-h", text: "Write every word you remember" }), el("small", { id: id + "h", class: "k-muted", text: "One word a line, in any order. Capitals and small slips in spelling do not matter." }), ta]),
          row([btn("I have finished", "mind.self-done", function () {
            var r = Y.score(memo.words, ta.value), secs = memo.counting ? COUNT_S - Math.max(0, memo.left) : 0;
            memo.tries.push({ words: memo.words, r: r, secs: secs });
            go("result");
          }, "primary"), stopBtn(go)])];
      },
      result: function (go) { return orderResult(memo, function (c) { start(go, c); }); }
    }, ["words", "count"]);
  }
  var PLACES = ["First five", "Middle five", "Last five"];
  function counted(s) { return s >= COUNT_S ? "Counted 20 s" : s > 0 ? "Counted " + s + " s" : "No counting"; }
  function orderResult(memo, again) {
    var tries = memo.tries, x = tries[tries.length - 1], r = x.r;
    function gap(a) { var d = r.thirds[a] - r.thirds[1]; return d > 0 ? d + " ahead of the middle" : d < 0 ? -d + " behind the middle" : "level with the middle"; }
    var own = el("div", { class: "k-mind-self-col", "data-ui": "mind.self-result" }, [
      el("h2", { class: "k-mind-self-h", tabindex: "-1", "data-first": "", text: "You remembered " + r.n + " of 15" }),
      el("div", { class: "k-mind-self-places" }, PLACES.map(function (t, k) {
        return el("div", { class: "k-mind-self-place", "data-ui": "mind.self-place" }, [
          el("div", { class: "k-mind-self-place-h" }, [el("span", { text: t }), el("strong", { class: "k-mono", text: r.thirds[k] + " of 5" })]),
          el("div", { class: "k-mind-self-words", role: "list" }, x.words.slice(k * 5, k * 5 + 5).map(function (w, i) {
            var g = r.got[k * 5 + i];
            return el("span", { role: "listitem", "data-state": g ? "got" : "missed", "aria-label": w + (g ? ", remembered" : ", missed") }, [el("i", { "aria-hidden": "true", text: g ? "✓" : "○" }), w]);
          }))
        ]);
      })),
      r.extra.length ? el("p", { class: "k-mind-self-p", "data-ui": "mind.self-extra" }, [el("b", { text: "Not on the list: " }), r.extra.join(", ") + ". A word spelt very differently counts here too."]) : null,
      r.slips.length ? el("p", { class: "k-mind-self-p", "data-ui": "mind.self-slips" }, [el("b", { text: "Counted, with a slip in the spelling: " }), r.slips.map(function (s) { return s[0] + " (" + s[1] + ")"; }).join(", ") + "."]) : null,
      r.repeats ? small(KOS.ui.plural(r.repeats, "repeat") + " left out.") : null
    ].filter(Boolean));
    var side = el("div", { class: "k-mind-self-col" }, [
      KOS.mindUI.finding({ tag: "robust", t: "What is usually found", src: "Murdock (1962); Glanzer & Cunitz (1966)",
        body: "Averaged over many people and many lists, the first few words and the last few are remembered better than the middle. If people do another task before writing, the last words lose their lead. The first ones keep theirs." }),
      el("div", { class: "k-mind-self-note" }, [el("b", { text: "Yours, this time" }), bullets([
        "First five: " + gap(0) + ". Last five: " + gap(2) + ".",
        x.secs >= COUNT_S ? "You counted for the full 20 seconds, so the last words had time to slip away." : x.secs > 0 ? "You counted for only " + x.secs + " of the 20 seconds, so some last words may still have been in mind." : "You did not count first, so the last words had the best chance of still being in mind.",
        "One list of 15 words is a very small sample. One word more or less changes the picture."])])
    ]);
    var table = tries.length > 1 ? el("div", { class: "k-mind-self-scroll" }, [el("table", { class: "k-mind-table", "data-ui": "mind.self-tries" }, [
      el("caption", { class: "k-mind-self-cap", text: "Your tries on this visit" }),
      el("thead", {}, [el("tr", {}, ["Try", "Before writing", "First", "Middle", "Last"].map(function (h) { return el("th", { scope: "col", text: h }); }))]),
      el("tbody", {}, tries.map(function (t, i) { return el("tr", {}, [el("th", { scope: "row", text: String(i + 1) })].concat([counted(t.secs)].concat(t.r.thirds).map(function (v) { return el("td", { text: String(v) }); }))); }))
    ])]) : null;
    return [el("div", { class: "k-mind-self-grid" }, [own, side]), table,
      memo.met >= Y.LISTS.length ? small("You have now seen every list here, so the next one is not new to you.") : null,
      row([btn("Another list", "mind.self-again", function () { again(true); }, "primary"), btn("Another list, no counting", "mind.self-again-bare", function () { again(false); }), small("Try one of each and compare your last fives.")])];
  }

  /* ---------------- 2 · a scene to remember ---------------- */
  var SUMS = [["What is 17 + 26?", ["43", "33", "45"]], ["What is 84 − 37?", ["57", "47", "43"]]];
  function scene(memo) {
    memo.seen = memo.seen || 0;
    if (memo.at == null) memo.at = Math.floor(Math.random() * Y.SCENES.length);
    function S() { return Y.sceneById(memo.deal.scene); }
    function start(go) {
      /* a scene that has been started is used up, even after Stop */
      memo.deal = Y.deal(Y.SCENES[memo.at]); memo.at = (memo.at + 1) % Y.SCENES.length; memo.seen++; memo.left = READ_S; memo.q = 0; memo.ans = [];
      go("read");
    }
    function stopBtn(go) { return btn("Stop", "mind.self-stop", function () { go("idle"); announce("Stopped."); }, "quiet"); }
    /* one question at a time; focus goes to the question, so it is read out and Tab reaches its answers */
    function choice(kicker, q, options, pick) {
      return [el("div", { class: "k-mind-self-qh" }, [el("span", { class: "k-kicker", text: kicker })]),
        first(el("p", { class: "k-qz-q k-mind-self-q", tabindex: "-1", "data-ui": "mind.self-q", text: q })),
        el("div", { class: "k-qz-opts", role: "group", "aria-label": "Answers" }, options.map(function (o, i) {
          return el("button", { type: "button", class: "k-qz-opt", "data-ui": "mind.self-option", onclick: function (e) { if (e.detail > 1) return; pick(i); } }, [el("span", { class: "k-qz-opt-t", text: o })]);
        }))];
    }
    return stage("scene", memo, {
      idle: function (go) {
        return [el("div", { class: "k-mind-self-steps", role: "list" }, [["Read", "A short scene, once. You have 45 seconds, and more if you ask."], ["Answer", "Two sums, then six questions about the scene."], ["Remember", "12 statements. Was each one in the scene?"]].map(function (s, i) {
            return el("div", { role: "listitem" }, [el("b", { text: (i + 1) + " · " + s[0] }), el("span", { text: s[1] })]);
          })),
          para("What the lab is about is told at the end, since knowing it first would spoil it."),
          row([first(btn("Start", "mind.self-start", function () { start(go); }, "primary")), small("About three minutes. Nothing is saved.")])];
      },
      read: function (go, ck) {
        var n = el("span", { class: "k-mono", "data-ui": "mind.self-left" });
        function show() { n.textContent = memo.paused ? "Paused at " + memo.left + " s" : memo.left + " s left"; }
        function tick() { show(); ck.after(1000, function () { memo.left--; if (memo.left > 0) tick(); else go("ask"); }); }
        show(); ck.run(tick);
        /* after a redraw the clock waits for this button; otherwise it gives more time */
        var more = btn(memo.paused ? "Continue" : MORE_S + " more seconds", "mind.self-more", function () {
          if (memo.paused) { ck.go(); more.textContent = MORE_S + " more seconds"; return; }
          memo.left += MORE_S; show(); announce(memo.left + " seconds left.");
        });
        return [el("div", { class: "k-mind-self-qh" }, [el("span", { class: "k-kicker", text: S().t }), n]),
          first(el("div", { class: "k-mind-read k-mind-self-scene", tabindex: "-1", role: "group", "aria-label": "The scene", "data-ui": "mind.self-scene" }, S().text.map(function (t) { return el("p", { text: t }); }))),
          row([btn("I have read it", "mind.self-read", function () { go("ask"); }, "primary"), more, stopBtn(go)])];
      },
      ask: function (go) {
        var k = memo.q, sum = k < SUMS.length, a = sum ? null : memo.deal.asks[k - SUMS.length];
        return choice(sum ? "A sum first · " + (k + 1) + " of " + SUMS.length : "About the scene · " + (k - SUMS.length + 1) + " of 6", sum ? SUMS[k][0] : a.q, sum ? SUMS[k][1] : a.o, function () {
          memo.q++; go(memo.q < SUMS.length + 6 ? "ask" : "test");
        }).concat([row([stopBtn(go)])]);
      },
      test: function (go) {
        var k = memo.ans.length, x = memo.deal.test[k];
        return choice("Was this in the scene you read? · " + (k + 1) + " of 12", x.t, ["Yes, it was in the scene", "No, it was not in the scene"], function (i) {
          memo.ans.push(i === 0);
          if (memo.ans.length < memo.deal.test.length) { go("test"); return; }
          go("result");
        }).concat([row([stopBtn(go)])]);
      },
      result: function (go) { return sceneResult(memo, S(), function () { start(go); }); }
    }, ["read"]);
  }
  function sceneResult(memo, s, again) {
    var r = Y.tally(memo.deal, memo.ans), c = r.caught;
    var head = c ? "You said yes to " + c + " of the 3 details our questions slipped in" : "You turned down all 3 details our questions slipped in";
    /* the question as it was asked, with the slipped-in words marked */
    function marked(a) { var i = a.slip.indexOf(a.said); return [a.slip.slice(0, i), el("mark", { class: "k-mind-self-mark", text: a.said }), a.slip.slice(i + a.said.length)]; }
    function tile(t, n, of, k) { return el("div", { class: "k-mind-bx-tile", "data-ui": "mind.self-tally", "data-result": k }, [el("span", { text: t }), el("strong", { text: n + " of " + of }), el("small", { text: "you said were in the scene" })]); }
    var meaning = c > r.guessed ? "You said yes to more of the details a question had slipped in than of the false ones nobody mentioned. That gap is what the effect looks like."
      : c ? "You said yes just as often to false details nobody had mentioned. That looks more like guessing than like the questions."
      : "You kept what you read apart from what you were asked. That is one small try, and here you knew a test was coming.";
    /* being caught is only the word for it when the questions did more than guessing would */
    var led = c > r.guessed, title = led ? "Being caught is normal" : c ? "Mistakes here are normal" : "Being caught would be normal too";
    var why = c && !led ? "It is not a bad memory or a lack of care. After one reading, few people keep every detail."
      : (c ? "It is not" : "It would not mean") + " a bad memory or a lack of care. A question sounds like a fact, and we rarely keep track of where a detail came from.";
    if (c && c < r.guessed) meaning = "You said yes more often to false details nobody had mentioned. That looks like guessing, not like the questions.";
    return [
      first(el("h2", { class: "k-mind-self-h", tabindex: "-1", "data-ui": "mind.self-head", text: head })),
      el("div", { class: "k-mind-self-grid" }, [
        el("div", { class: "k-mind-self-col" }, [
          el("div", { class: "k-mind-self-note", "data-ui": "mind.self-told" }, [el("b", { text: "What we did" }), bullets([
            "Three of the six questions took for granted something the scene never said.",
            "The other three were plain questions.",
            "The test then asked about those three details, three false ones nobody had mentioned, and six true ones."])]),
          el("div", { class: "k-mind-self-slips", role: "list", "aria-label": "The three questions with a detail slipped in" }, r.slipped.map(function (x) {
            return el("div", { role: "listitem", "data-ui": "mind.self-slip", "data-state": x.yes ? "caught" : "kept" }, [
              el("p", {}, marked(s.ask[x.i])),
              el("small", {}, [el("b", { text: x.yes ? "You said it was in the scene." : "You said it was not in the scene." }), x.yes ? " It was not." : " You were right."])]);
          }))
        ]),
        el("div", { class: "k-mind-self-col" }, [
          el("div", { class: "k-mind-bx-tiles", "data-n": "3" }, [tile("Slipped in by a question", c, 3, "pos"), tile("False, never mentioned", r.guessed, 3), tile("Really in the scene", r.right, 6)]),
          el("div", { class: "k-mind-self-note" }, [el("b", { text: title }), bullets([meaning, why, "Three details are a very small sample."])]),
          KOS.mindUI.finding({ tag: "robust", t: "The misinformation effect", src: "Loftus, Miller & Burns (1978); McCloskey & Zaragoza (1985)",
            body: "People saw slides of a car accident. Those later asked a question that named the wrong road sign were more likely to pick that wrong sign. Why it happens is still argued over: the memory may change, or people may rely on the question because they do not remember the sign." })
        ])
      ]),
      el("details", { class: "k-mind-self-again" }, [el("summary", { text: "Read the scene again" }), el("div", { class: "k-mind-read k-mind-self-scene" }, s.text.map(function (t) { return el("p", { text: t }); }))]),
      row([btn(memo.seen < Y.SCENES.length ? "Try the other scene" : "Go again", "mind.self-again", again, "primary"),
        small(memo.seen < Y.SCENES.length ? "You know the trick now. See whether that is enough." : "You have met both scenes and you know the trick, so another go tells you less.")])
    ];
  }

  /* ---------------- 3 · your own forgetting ---------------- */
  function svg(tag, a) { var n = document.createElementNS(NS, tag); Object.keys(a).forEach(function (k) { n.setAttribute(k, a[k]); }); return n; }
  /* the textbook shape, with no numbers on it: learned once and left, and brought back in time */
  function shape() {
    var W = 320, H = 170, X = 6, Yt = 8, w = W - X - 6, h = H - Yt - 8;
    function pt(t, m) { return (X + w * t).toFixed(1) + " " + (Yt + h * (1 - m)).toFixed(1); }
    function fall(t, s) { return 0.12 + 0.88 / (1 + t / s); }
    var once = "", kept = "", i, k;
    for (i = 0; i <= 60; i++) once += (i ? "L" : "M") + pt(i / 60, fall(i / 60, 0.09));
    var at = 0, s = 0.32, gaps = [0.07, 0.14, 0.27, 0.52];
    gaps.forEach(function (g, n) { for (k = 0; k <= 12; k++) kept += (n || k ? "L" : "M") + pt(at + g * k / 12, fall(g * k / 12, s)); at += g; s *= 1.95; });
    var pic = svg("svg", { viewBox: "0 0 " + W + " " + H, class: "k-mind-self-shape", role: "img", "aria-label": "A sketch, not data. Learned once and left alone, memory falls fast at first and then more slowly. Reviewed just before it slips, it climbs back each time and then falls more slowly." });
    pic.appendChild(svg("path", { d: "M" + X + " " + Yt + "V" + (H - 8) + "H" + (W - 6), "data-line": "axis" }));
    pic.appendChild(svg("path", { d: once, "data-line": "once" }));
    pic.appendChild(svg("path", { d: kept, "data-line": "kept" }));
    function key(l, t) { var s2 = svg("svg", { viewBox: "0 0 28 8", class: "k-mind-self-key", "aria-hidden": "true" }); s2.appendChild(svg("path", { d: "M1 4H27", "data-line": l })); return el("span", {}, [s2, t]); }
    return el("figure", { class: "k-mind-self-panel", "data-ui": "mind.self-shape" }, [
      el("div", { class: "k-mind-self-place-h" }, [el("b", { text: "The textbook shape" }), el("span", { class: "k-chip", text: "A sketch, not data" })]),
      el("div", { class: "k-mind-self-axes" }, [el("small", { text: "↑ How much you remember" }), pic, el("small", { text: "Time →" })]),
      el("figcaption", { class: "k-mind-self-keys" }, [key("once", "Learned once, then left"), key("kept", "Reviewed just before it slips")])
    ]);
  }
  function curve() {
    var own = el("div", { class: "k-mind-self-panel", "data-ui": "mind.self-own" }, [el("p", { class: "k-muted", text: "Reading your review log…" })]);
    var node = el("section", { class: "k-card k-mind-bx k-mind-self", "data-ui": "mind.self", "data-lab": "curve", tabindex: "-1", "aria-label": "Lab: " + byId("curve").t }, [
      el("div", { class: "k-mind-self-grid", "data-layout": "even" }, [own, shape()]),
      el("div", { class: "k-mind-self-note" }, [el("b", { text: "Why yours is not a true forgetting curve" }), bullets([
        "A card comes back when the scheduler expects you still to know it. It aims for about " + Math.round(100 * KOS.srs.retention()) + "% of your flashcards. So your bars should stay high, and nearly level.",
        "Only cards you already know well get a long gap. New and hard ones get short gaps. Each bar is a different set of cards.",
        "You mark most cards yourself, and some days you are kinder than others.",
        "For a true curve you would learn things of one kind, leave them alone, and test each once after a different gap. Hermann Ebbinghaus did that with lists of syllables, on himself, and published it in 1885."])]),
      small("Counted: every card you had seen before, on the day it came back. Hard, Good and Easy are remembered; Again is forgotten. Quiz and exam questions are left out. Your log is only read, never changed.")
    ]);
    var alive = KOS.view && KOS.view.token ? KOS.view.token() : function () { return true; };
    function fill(list) { own.replaceChildren.apply(own, list.filter(Boolean)); }
    if (!KOS.reviewLog || !KOS.reviewLog.available()) fill([para("Your review log cannot be read on this device.")]);
    else KOS.reviewLog.all(function (err, rows) {
      if (!alive()) return;
      if (err) { fill([para("Your review log could not be read. Try again later.")]); return; }
      var b = Y.bins(rows), more = Y.needs(b);
      node.setAttribute("data-phase", more ? "low" : "ready");
      if (more) {
        fill([el("div", { class: "k-mind-self-place-h" }, [el("b", { text: "Your reviews" }), el("span", { class: "k-chip", text: "Not enough yet" })]),
          el("div", { class: "k-mind-self-low", "data-ui": "mind.self-low" }, [
            el("strong", { text: "At least " + KOS.ui.plural(more, "more review") }),
            para("You have " + KOS.ui.plural(b.n, "review") + " that can be used. It takes " + Y.MIN_ALL + ", on 3 cards or more, with " + Y.MIN_BIN + " or more at each of two gaps. A review counts when you had seen the card before, on an earlier day."),
            para("Until then there is nothing honest to draw.")])]);
        return;
      }
      fill([el("div", { class: "k-mind-self-place-h" }, [el("b", { text: "Your reviews" }), el("span", { class: "k-muted", text: KOS.ui.num(b.n) + " on " + KOS.ui.plural(b.cards, "card") })]),
        el("table", { class: "k-mind-self-bars", "data-ui": "mind.self-bars" }, [
          el("thead", {}, [el("tr", {}, ["Since the last review", "Remembered", "Reviews"].map(function (h, i) { return el("th", { scope: "col", colspan: i === 1 ? "2" : null, text: h }); }))]),
          el("tbody", {}, b.bins.map(function (x) {
            return el("tr", { "data-state": x.few ? "few" : null }, [el("th", { scope: "row", text: x.t }),
              el("td", { class: "k-mind-self-bar" }, [el("i", { "aria-hidden": "true", style: "--p: " + (x.pct || 0) + "%" })]),
              el("td", { class: "k-mono", text: x.few ? (x.n ? "few" : "none") : x.pct + "%" }), el("td", { class: "k-mono", text: KOS.ui.num(x.n) })]);
          }))
        ]),
        small("In all, you remembered " + b.pct + "% of them. A gap with under " + Y.MIN_BIN + " reviews gets no bar.")]);
    });
    node.focusFirst = function () { node.focus(); };
    return node;
  }

  /* ---------------- where they open ---------------- */
  function lab(id, memo) { return id === "scene" ? scene(memo) : id === "curve" ? curve() : order(memo); }
  function memoOf(key) { return KOS.view && KOS.view.memo ? KOS.view.memo("mind.self:" + key, function () { return {}; }) : {}; }
  function launcher(o) {
    var l = byId(o.lab) || LABS[0], memo = memoOf((o.key || "") + ":" + l.id);
    if (memo.open) return lab(l.id, memo);
    var card = el("section", { class: "k-card k-mind-labcard", "data-ui": "mind.self-card", "aria-label": "Lab: " + l.t }, [
      el("div", {}, [el("b", { text: "Lab · " + l.t }), el("small", { class: "k-muted", text: o.t || l.say })]),
      btn("Open", "mind.self-open", function () { memo.open = true; var b = lab(l.id, memo); card.replaceWith(b); b.focusFirst(); })
    ]);
    return card;
  }
  function page(main, arg) {
    var l = byId(arg && arg.id) || LABS[0];
    main.appendChild(KOS.ui.pageHeader({ kicker: "Mind · Lab", title: "Memory labs", sub: l.say }));
    main.appendChild(el("nav", { class: "k-mind-bx-cases k-mind-self-nav", "aria-label": "Memory labs" }, LABS.map(function (x) {
      return el("button", { type: "button", class: "k-mind-bx-case", "data-ui": "mind.self-tab", "data-lab": x.id, "aria-current": x === l ? "page" : null, text: x.t,
        onclick: function () { if (x !== l) KOS.show("mind", { page: "memory", id: x.id }); } });
    })));
    main.appendChild(lab(l.id, memoOf("page:" + l.id)));
  }

  KOS.mindSelf = { LABS: LABS, lab: lab, launcher: launcher, page: page };
})();

/* Kurenai OS — modules/jarun.js (KOS.jaRun)
   The exercise runner (design 28f) and the review block (28g). One runner for every family; an
   exercise is built from a facet key and the item it names:
     k:<kana>|R    kana reading — type the reading; romaji converts as you type
     k:<kana>|W    kana writing — the genkō square with stroke diagnosis; "Type instead" counts as a hint
     s:<pair>|L    a listening minimal pair — hear one, pick which (vowel length, っ, voicing live here,
                   because a typed or picked answer can be checked reliably)
   Every answer goes through KOS.ja.record (a derived grade, invariant 113); a session ends with ONE
   ledger entry (KOS.ja.syncSession, invariants 5 and 167), kept up to date answer by answer. A learn
   session asks its misses again at the end (not scheduled again: an Again comes back tomorrow)
   and finishes its lesson only on a pass — every facet right at least once (KOS.ja.lessonPass);
   otherwise it says "Not passed yet" and offers the misses again.
   One polite live region per runner (KOS.a11y.announce).                                          */
(function () {
  "use strict";
  var el = KOS.ui.el;
  function U() { return KOS.jaUI; }
  function announce(m) { if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce(m); }
  var GRADE = { 1: "Again", 2: "Hard", 3: "Good", 4: "Easy" };

  function hash(s) { var x = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
  function nextText(f) {
    if (!f || !f.ivl) return "";
    return f.ivl === 1 ? "tomorrow" : "in " + f.ivl + " days";
  }

  /* ---------------- building exercises ---------------- */
  /* exercise(key) → { key, kind, skill, item, prompt, … } or null */
  function exercise(key) {
    var p = KOS.jaSrs.split(key), it = KOS.ja.item(p.item);
    if (!it) return null;
    if (p.kind === "k" && p.skill === "R") return { key: key, kind: "kana-read", skill: "R", item: it, family: "read it" };
    if (p.kind === "k" && p.skill === "W") return { key: key, kind: "kana-write", skill: "W", item: it, family: "write it" };
    if (p.kind === "s" && p.skill === "L") {
      var pairs = it.pairs || [], seed = hash(key + KOS.srs.todayISO());
      var pair = pairs[seed % Math.max(1, pairs.length)] || ["", ""];
      return { key: key, kind: "minimal-pair", skill: "L", item: it, pair: pair, target: pair[(seed >>> 3) % 2], family: "minimal pair" };
    }
    var h = hash(key + "|" + KOS.srs.todayISO());
    if (p.kind === "w") {
      if (p.skill === "R") return { key: key, kind: "word-meaning", skill: "R", item: it, family: "what does it mean?" };
      if (p.skill === "L") return { key: key, kind: "listen-pick", skill: "L", item: it, options: shuffle([it.en[0]].concat(distract(it, h)), h), family: "listen and pick" };
      if (p.skill === "W") return { key: key, kind: "meaning-word", skill: "W", item: it, family: "say it in Japanese" };
    }
    if (p.kind === "j" && p.skill === "R") return { key: key, kind: "kanji-reading", skill: "R", item: it, word: KOS.ja.item(it.in), family: "read the kanji" };
    if (p.kind === "g") {
      var says = it.says || [], cj = it.conj || [], forms = cj.length && (!it.particles.length || h & 4);
      if (p.skill === "R" && forms) return formPick(key, it, cj[(h >>> 3) % cj.length], h);
      if (p.skill === "W" && cj.length && h & 2) return { key: key, kind: "conjugate", skill: "W", item: it, t: cj[(h >>> 3) % cj.length], family: "make the form" };
      if (p.skill === "R" && it.particles.length) return { key: key, kind: "particle-pick", skill: "R", item: it, t: it.particles[h % it.particles.length], family: "the right particle" };
      if (p.skill === "R" && says.length) { var sr = says[h % says.length]; return { key: key, kind: "read-meaning", skill: "R", item: it, say: sr, options: shuffle([sr.en].concat(otherSays(it, sr, h)), h), family: "read and understand" }; }
      if (p.skill === "L" && says.length) { var sl = says[(h >>> 2) % says.length]; return { key: key, kind: "listen-meaning", skill: "L", item: it, say: sl, options: shuffle([sl.en].concat(otherSays(it, sl, h)), h >>> 1), family: "listen and understand" }; }
      if (p.skill === "W" && it.builds.length && (h & 1 || !says.length)) return { key: key, kind: "build", skill: "W", item: it, t: it.builds[(h >>> 1) % it.builds.length], family: "build the sentence" };
      if (p.skill === "W" && says.length) return { key: key, kind: "translate", skill: "W", item: it, say: says[(h >>> 3) % says.length], family: "write it in Japanese" };
    }
    return null;
  }
  /* a form to recognise: the right one among the slips the engine knows (KOS.jaConj.mistakes), so
     every wrong option comes with its reason */
  function formPick(key, it, t, h) {
    var want = KOS.jaConj.conj(t.verb, t.target).surface, also = KOS.jaConj.also(t.verb, t.target), seen = [want], slips = [], others = [], later = [], met = formsMet(it.key);
    KOS.jaConj.mistakes(t.verb, t.target).forEach(function (m) {
      var f = m.form.surface;
      if (!f || seen.indexOf(f) >= 0 || also.indexOf(f) >= 0) return;
      seen.push(f); (m.code !== "target" ? slips : met[m.target] ? others : later).push(f);
    });
    return { key: key, kind: "form-pick", skill: "R", item: it, t: t, options: shuffle([want].concat(slips.slice(0, 3), shuffle(others, h), shuffle(later, h)).slice(0, 4), h >>> 1), family: "the right form" };
  }
  /* the forms taught by the end of this point's lesson (`key` is the item's, without its skill): another
     form is offered from these first */
  function formsMet(key) {
    var met = { desu: 1, masu: 1 }, here = false;
    (window.KOS_JA.STAGES || []).forEach(function (st) { st.units.forEach(function (u) { u.lessons.forEach(function (id) {
      if (here) return;
      KOS.ja.lesson(id).items.forEach(function (k) {
        if (k === key) here = true;
        ((KOS.ja.item(k) || {}).conj || []).forEach(function (c) { met[c.target] = 1; });
      });
    }); }); });
    return met;
  }
  /* typed romaji spells a particle as it sounds (wa, o, e); where the answer has わ/お/え and the
     target has the particle は/を/へ in the same place — never at the start of the sentence or
     after a pause — the particle's own spelling is meant */
  function particleSounds(v, target) {
    var a = KOS.jaValid.normalise(v), t = KOS.jaKana.toHiragana(target).replace(/[、。]/g, ""), SOUND = { "は": "わ", "を": "お", "へ": "え" };
    if (a.length !== t.length) return v;
    var out = "";
    for (var i = 0; i < a.length; i++) out += i > 0 && SOUND[t[i]] === a[i] && t[i + 1] !== "っ" ? t[i] : a[i];
    return out;
  }
  /* seeded shuffles and distractors from the item's own unit, so options are words the learner
     has met nearby, never another unit's */
  function shuffle(list, h) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; var j = h % (i + 1), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /* the items met by the time this one is taught: its own lesson first, then the unit's earlier
     lessons (never a later one, so no option is a word the learner hasn't seen) */
  function unitItems(key) {
    var out = [];
    (window.KOS_JA.STAGES || []).forEach(function (st) { st.units.forEach(function (u) {
      var at = -1;
      u.lessons.forEach(function (id, i) { if (KOS.ja.lesson(id).items.indexOf(key) >= 0) at = i; });
      if (at < 0) return;
      out = KOS.ja.lesson(u.lessons[at]).items.slice();
      for (var i = at - 1; i >= 0; i--) out = out.concat(KOS.ja.lesson(u.lessons[i]).items);
    }); });
    return out;
  }
  function distract(it, h) {
    var mine = it.en.map(function (g) { return g.toLowerCase(); });
    var pool = unitItems(it.key).map(KOS.ja.item).filter(function (x) {
      return x && x.kind === "word" && x.key !== it.key && x.en.every(function (g) { return mine.indexOf(g.toLowerCase()) < 0; });
    }).map(function (x) { return x.en[0]; }).filter(function (g, i, a) { return a.indexOf(g) === i && mine.indexOf(g.toLowerCase()) < 0; });
    return shuffle(pool.slice(0, Math.max(6, pool.length >> 1)), h).slice(0, 3);
  }
  function otherSays(it, say, h) {
    var pool = [];
    unitItems(it.key).map(KOS.ja.item).forEach(function (x) { if (x && x.kind === "grammar") (x.says || []).forEach(function (o) { if (o.en !== say.en && o.kana !== say.kana && pool.indexOf(o.en) < 0) pool.push(o.en); }); });
    return shuffle(pool, h).slice(0, 2);
  }

  /* ---------------- one exercise on screen ---------------- */
  /* mount(host, ex, done(result)) — result: { key, verdict, hints, ms } */
  function mount(host, ex, done) {
    host.innerHTML = "";
    var t0 = Date.now(), hints = 0, tries = 0, locked = false;
    var body = el("div", { class: "k-ja-ex", "data-ui": "ja.exercise", "data-kind": ex.kind });
    var out = el("div", { class: "k-ja-ex-out", "data-ui": "ja.exercise-out" });
    host.appendChild(body); host.appendChild(out);
    /* JM-40, JM-41, JM-51: ONE answer per exercise. Once it is graded
       (anything but a near that may still be retried) the answer, the
       options, the pad's Check and its helpers are locked, and a second
       press can neither repaint the verdict nor report it again — so no
       caller (a session, a checkpoint, the kana page) counts it twice */
    function lock() {
      locked = true;
      [].forEach.call(body.querySelectorAll("input, textarea, [data-ui~='ja.check'], [data-ui~='ja.option'], [data-ui~='ja.dont-know'], " +
        "[data-ui~='ja.type-instead'], [data-ui~='ja.show-model'], [data-ui~='ja.undo'], [data-ui~='ja.clear']"), function (n) { n.disabled = true; });
      KOS.ui.state(body, "answered", true);
    }
    function finish(res) {
      if (locked) return;
      res.key = ex.key; res.hints = hints; res.ms = Date.now() - t0; res.tries = tries;   // JM-17: Easy only on a first try
      out.innerHTML = "";
      out.appendChild(U().verdict(res));
      announce(U().verdictWords(res));
      if (res.verdict === "near" && tries < 2) {
        out.appendChild(el("div", { class: "k-ja-ex-act" }, [el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "ja.retry", text: "Retry",
          onclick: function () { out.innerHTML = ""; if (ex.retry) ex.retry(); } })]));
        return;
      }
      lock();
      done(res);
    }

    if (ex.kind === "kana-read") {
      var big = el("div", { class: "k-ja-kana-big", lang: "ja", "aria-hidden": "true", text: ex.item.w });
      var inp = el("input", { type: "text", class: "k-input k-ja-input", "data-ui": "ja.answer", autocomplete: "off", autocapitalize: "off", spellcheck: "false",
        "aria-label": "Type the reading of " + ex.item.w, placeholder: "Type the reading" });
      var conv = el("small", { class: "k-muted", "aria-hidden": "true" });
      inp.addEventListener("input", function () { conv.textContent = inp.value ? "→ " + KOS.jaKana.toKana(inp.value.toLowerCase()) : ""; });
      function check() {
        if (!inp.value.trim()) return;
        tries++;
        var got = KOS.jaKana.toHiragana(KOS.jaKana.toKana(inp.value.trim().toLowerCase()));
        var want = KOS.jaKana.toHiragana(ex.item.w);
        var ok = got === want || inp.value.trim().toLowerCase() === ex.item.r;
        finish(ok ? { verdict: "correct", answer: ex.item.w, note: ex.item.r } : { verdict: "wrong", answer: ex.item.w, note: "It reads " + ex.item.r + "." });
      }
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
      body.appendChild(el("p", { class: "k-ja-ex-q", text: "Read it: type the reading" }));
      body.appendChild(big);
      body.appendChild(el("div", { class: "k-ja-ex-in" }, [inp, el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "ja.check", text: "Check", onclick: check })]));
      body.appendChild(conv);
      setTimeout(function () { inp.focus(); }, 0);
      return;
    }

    if (ex.kind === "kana-write") {
      var ch = ex.item.w, n = (KOS.jaStrokes[ch] || []).length;
      var KANA_HINT = {
        "じ": "the shi one", "ぢ": "the chi one", "ず": "the su one", "づ": "the tsu one",
        "ジ": "the shi one", "ヂ": "the chi one", "ズ": "the su one", "ヅ": "the tsu one",
        "お": "the a-row one", "を": "the particle o",
        "オ": "the a-row one", "ヲ": "the w-row one"
      };
      var KANA_TWIN = {
        "じ": "ぢ", "ぢ": "じ", "ず": "づ", "づ": "ず",
        "ジ": "ヂ", "ヂ": "ジ", "ズ": "ヅ", "ヅ": "ズ",
        "お": "を", "を": "お", "オ": "ヲ", "ヲ": "オ"
      };
      var scriptName = ex.item.script === "katakana" ? "katakana" : "hiragana";
      var readingLabel = ch === "っ" || ch === "ッ" ? "small tsu (pause)"
        : ch === "ー" ? "long vowel mark"
        : ex.item.row === "small" ? "small " + ex.item.r
        : ex.item.r;
      var promptText = "Write " + readingLabel + " in " + scriptName + (KANA_HINT[ch] ? " (" + KANA_HINT[ch] + ")" : "");
      var first = !(KOS.ja.peek().facets[ex.key] || {}).reps;
      /* JM-16: the model is shown only on the first meeting; after that the
         prompt is the reading, and "Show the model" counts as a hint */
      var showModel = first && !ex.noModel;
      var padHint = el("p", { class: "k-muted k-ja-pad-hint", "data-ui": "ja.pad-hint", hidden: true });
      var checkBtn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "ja.check", text: "Check", disabled: "" });
      var pad = U().pad({
        ch: ch, size: "lg", label: showModel ? "Write " + ch + " in the square" : promptText,
        onChange: function (count) {
          if (count > 0) { padHint.textContent = ""; padHint.hidden = true; }
          checkBtn.disabled = locked || count === 0;
        }
      });
      var model = el("div", { class: "k-ja-model" }, [
        el("span", { class: "k-ja-model-g", lang: "ja", "aria-hidden": "true", text: ch }),
        el("b", { text: ex.item.r }),
        el("small", { text: n + (n === 1 ? " stroke" : " strokes") + " · copy the model" })
      ]);
      model.hidden = !showModel;
      if (!showModel) model.lastChild.textContent = n + (n === 1 ? " stroke" : " strokes");
      function check() {
        var st = pad.strokes();
        if (!st.length) {
          padHint.textContent = "Draw it first.";
          padHint.hidden = false;
          announce("Draw it first.");
          return;
        }
        tries++;
        var r = KOS.jaStroke.check(ch, st);
        var twin = KANA_TWIN[ch];
        if (twin && r.verdict !== "correct" && r.verdict !== "accepted") {   // オ drawn for ヲ is "near", not "wrong"
          var tr = KOS.jaStroke.check(twin, st);
          if (tr.verdict === "correct" || tr.verdict === "accepted") {
            pad.mark(r);
            finish({
              verdict: "accepted",
              answer: ch,
              note: "That is " + twin + " (" + KANA_HINT[twin] + "). Accepted here — this card asked for " + ch + " (" + KANA_HINT[ch] + ")."
            });
            return;
          }
        }
        pad.mark(r);
        /* JM-17: "accepted" stays accepted (a stroke a little off grades Good, with its note) */
        var v = r.verdict;
        finish({ verdict: v, answer: ch, diagnosis: r.diagnosis || null, note: v === "correct" ? n + (n === 1 ? " stroke" : " strokes") + ", in order" : v === "accepted" ? (r.note || "A stroke is a little off.") : null });
      }
      checkBtn.addEventListener("click", check);
      ex.retry = function () { pad.clear(); };
      var typeInstead = el("button", { type: "button", class: "k-link", "data-ui": "ja.type-instead", text: "Type instead",
        onclick: function () {
          hints++;
          body.innerHTML = "";
          /* JM-30: typing the reading shows nothing about writing it — practice, self-marked:
             it moves no schedule and pays nothing, and says so */
          var e2 = { key: ex.key, kind: "kana-read", skill: "W", item: ex.item };
          mount(host, e2, function (res) {
            res.hints = 1; res.selfMarked = true;
            host.appendChild(el("p", { class: "k-muted", "data-ui": "ja.typed-practice", text: "Typed, so practice only: Writing is not scheduled or paid until you write it." }));
            done(res);
          });
        } });
      body.appendChild(el("p", { class: showModel ? "k-ja-ex-q" : "k-ja-ex-prompt", "data-ui": "ja.write-prompt", text: showModel ? "Write it · " + scriptName : promptText }));
      body.appendChild(el("div", { class: "k-ja-write" }, [pad.node, model]));
      body.appendChild(padHint);
      var peekBtn = showModel || ex.noModel ? null : el("button", { type: "button", class: "k-btn", "data-ui": "ja.show-model", text: "Show the model",
        onclick: function () { hints++; model.hidden = false; peekBtn.disabled = true; } });
      body.appendChild(el("div", { class: "k-ja-ex-act" }, [
        peekBtn,
        ex.noModel ? null : el("button", { type: "button", class: "k-btn", "data-ui": "ja.stroke-order", text: "▶ Stroke order", onclick: function () { if (!showModel && model.hidden) hints++; pad.animate(); } }),
        el("button", { type: "button", class: "k-btn", "data-ui": "ja.undo", text: "↶ Undo", onclick: function () { pad.undo(); } }),
        el("button", { type: "button", class: "k-btn", "data-ui": "ja.clear", text: "Clear", onclick: function () { pad.clear(); } }),
        checkBtn,
        typeInstead
      ].filter(Boolean)));
      /* the stroke-order animation plays before the first attempt at a new kana (28d) */
      if (first && !ex.noModel) { announce("Watch first. " + n + (n === 1 ? " stroke." : " strokes.")); pad.animate(); }
      return;
    }

    if (ex.kind === "minimal-pair") {
      var a = ex.pair[0], b = ex.pair[1];
      var hear = el("button", { type: "button", class: "k-btn", "data-ui": "ja.hear", text: "▶ Hear", onclick: function () { U().say(ex.target, { node: hear }); } });
      var opts = el("div", { class: "k-ja-opts", role: "group", "data-state": "ja", "aria-label": "Which did you hear?" }, [a, b].map(function (w) {
        var beats = KOS.jaKana.morae(w).length;
        var btn = el("button", { type: "button", class: "k-ja-opt", "data-ui": "ja.option", lang: "ja",
          onclick: function (e) {
            tries++;
            [].forEach.call(e.currentTarget.parentNode.children, function (x) {
              x.disabled = true;
              KOS.ui.state(x, "right", x._opt === ex.target);
              KOS.ui.state(x, "wrong", x === e.currentTarget && w !== ex.target);
            });
            var ok = w === ex.target;
            finish(ok ? { verdict: "correct", answer: ex.target, note: ex.target + ", " + KOS.jaKana.morae(ex.target).length + " beats." }
              : { verdict: "wrong", answer: ex.target, note: "You picked " + w + " (" + beats + " beats); it was " + ex.target + " (" + KOS.jaKana.morae(ex.target).length + " beats)." });
          } }, [el("span", { text: w }), el("small", { class: "k-mono", text: beats + " beats" })]);
        btn._opt = w;
        return btn;
      }));
      body.appendChild(el("p", { class: "k-ja-ex-q", text: "Which did you hear?" }));
      body.appendChild(el("div", { class: "k-ja-ex-act" }, [hear]));
      body.appendChild(opts);
      setTimeout(function () { U().say(ex.target, { node: hear }); }, 150);
      return;
    }
    /* ---- words, kanji and grammar (Stage 1) ---- */
    function typed(label, placeholder, onCheck, o) {
      o = o || {};
      var inp = el("input", { type: "text", class: "k-input k-ja-input", "data-ui": "ja.answer", autocomplete: "off", autocapitalize: "off", spellcheck: "false",
        lang: o.ja ? "ja" : null, "aria-label": label, placeholder: placeholder });
      var conv = el("small", { class: "k-muted", "aria-hidden": "true" });
      if (o.ja) inp.addEventListener("input", function () { var v = inp.value.trim(); conv.textContent = v && KOS.jaKana.hasRomaji(v) ? "→ " + KOS.jaKana.toKana(v.toLowerCase()) : ""; });
      function go() { if (!inp.value.trim()) return; tries++; onCheck(inp.value.trim()); }
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
      ex.retry = function () { inp.value = ""; conv.textContent = ""; inp.focus(); };
      var dunno = el("button", { type: "button", class: "k-link", "data-ui": "ja.dont-know", text: "I don't know", onclick: function () { tries++; onCheck(""); } });
      body.appendChild(el("div", { class: "k-ja-ex-in" }, [inp, el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "ja.check", text: "Check", onclick: go })]));
      body.appendChild(el("div", { class: "k-ja-ex-act" }, [conv, dunno]));
      setTimeout(function () { inp.focus(); }, 0);
    }
    function picks(label, options, ok, onPick, o) {
      o = o || {};
      body.appendChild(el("div", { class: "k-ja-opts", role: "group", "aria-label": label, "data-state": o.ja ? "ja" : null }, options.map(function (opt) {
        var btn = el("button", { type: "button", class: "k-ja-opt", "data-ui": "ja.option", lang: o.ja ? "ja" : null,
          onclick: function (e) {
            tries++;
            [].forEach.call(e.currentTarget.parentNode.children, function (b) {
              b.disabled = true;
              KOS.ui.state(b, "right", b._opt === ok);
              KOS.ui.state(b, "wrong", b === e.currentTarget && opt !== ok);
            });
            onPick(opt);
          } }, [o.ja ? U().furi(opt, { mode: "all" }) : opt]);
        btn._opt = opt;
        return btn;
      })));
    }
    function hearBtn(text, who) {
      var b = el("button", { type: "button", class: "k-btn", "data-ui": "ja.hear", text: "▶ Hear", onclick: function () { U().say(text, { node: b, who: who }); } });
      var sl = el("button", { type: "button", class: "k-btn k-btn--quiet", "data-ui": "ja.slow", text: "Slow", onclick: function () { U().say(text, { node: sl, who: who, slow: true }); } });
      body.appendChild(el("div", { class: "k-ja-ex-act" }, [b, sl]));
      setTimeout(function () { U().say(text, { node: b, who: who }); }, 150);
    }
    var it = ex.item;
    /* two words spelt the same in kana and said with another accent (着る, 切る) have a `say` each */
    function sound(w) { return w.say || w.r; }
    if (ex.kind === "meet") {
      var kind = it.kind;
      var say0 = kind === "grammar" ? (it.says[0] || {}) : null;
      var form = kind === "grammar" ? say0.ja : kind === "kanji" ? it.w : it.ruby || it.w;
      var voice = kind === "grammar" ? say0.ja : kind === "kanji" ? sound(KOS.ja.item(it.in)) : sound(it);
      body.appendChild(el("p", { class: "k-ja-ex-q", text: kind === "grammar" ? "A new pattern" : kind === "kanji" ? "A new kanji" : "A new word" }));
      body.appendChild(el("div", { class: "k-ja-meet", "data-ui": "ja.meet" }, [
        el("div", { class: "k-ja-word-big" }, [kind === "grammar" ? U().furi(it.w, { mode: "all" }) : U().furi(form, { mode: "all" })]),
        el("dl", { class: "k-ja-dl" }, [
          kind === "grammar" ? null : el("div", {}, [el("dt", { text: "Reading" }), el("dd", { lang: "ja", text: kind === "kanji" ? it.r + " (in " + KOS.ja.item(it.in).w + ")" : it.r })]),
          el("div", {}, [el("dt", { text: "Means" }), el("dd", { text: kind === "grammar" ? it.en : it.en.slice(0, 3).join(", ") })]),
          kind === "grammar" && say0.ja ? el("div", {}, [el("dt", { text: "Example" }), el("dd", {}, [U().furi(say0.ja, { mode: "all" }), " — " + say0.en])]) : null,
          it.note ? el("div", {}, [el("dt", { text: "Note" }), el("dd", { text: it.note })]) : null
        ].filter(Boolean))
      ]));
      hearBtn(voice);
      var got = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "ja.meet-next", text: "Got it ›", onclick: function () { done({ key: ex.key, meet: true }); } });
      body.appendChild(el("div", { class: "k-ja-ex-act" }, [got]));
      setTimeout(function () { got.focus(); }, 0);
      return;
    }
    if (ex.kind === "word-meaning") {
      body.appendChild(el("p", { class: "k-ja-ex-q", text: "What does it mean? Type it in English" }));
      body.appendChild(el("div", { class: "k-ja-word-big" }, [U().furi(it.ruby || it.w)]));
      typed("Type the meaning of " + it.w, "Meaning in English", function (v) {
        var r = v ? KOS.jaValid.check("meaning-set", v, { glosses: it.en }) : { verdict: "wrong" };
        finish({ verdict: r.verdict, diagnosis: r.diagnosis || null, answer: it.ruby || it.w, note: it.en.slice(0, 3).join(" · ") + (it.note ? " — " + it.note : "") });
      });
      return;
    }
    if (ex.kind === "listen-pick") {
      body.appendChild(el("p", { class: "k-ja-ex-q", text: "Listen: what does it mean?" }));
      hearBtn(sound(it));
      picks("What did you hear?", ex.options, it.en[0], function (opt) {
        finish({ verdict: opt === it.en[0] ? "correct" : "wrong", answer: it.ruby || it.w, note: it.r + " — " + it.en[0] });
      });
      return;
    }
    if (ex.kind === "meaning-word" || ex.kind === "kanji-reading") {
      var w = ex.kind === "kanji-reading" ? ex.word : it;
      if (ex.kind === "meaning-word") {
        body.appendChild(el("p", { class: "k-ja-ex-q", text: "Say it in Japanese: type it" }));
        body.appendChild(el("div", { class: "k-ja-word-big", "data-state": "en" }, [el("span", { text: it.en[0] }), it.note ? el("small", { class: "k-muted", text: hintOf(it) }) : null].filter(Boolean)));
      } else {
        body.appendChild(el("p", { class: "k-ja-ex-q", text: "Read it: type the reading" }));
        body.appendChild(el("div", { class: "k-ja-word-big" }, [el("span", { lang: "ja", text: w.w })]));
      }
      typed(ex.kind === "kanji-reading" ? "Type the reading of " + w.w : "Type the Japanese for " + it.en[0], "Type in kana or romaji", function (v) {
        var raw = v.normalize("NFKC").replace(/\s+/g, "");
        var forms = [{ w: w.r, r: w.r }].concat((w.forms || []).filter(function (f) { return f.w !== w.r && f.w !== w.w; })).concat(w.w !== w.r ? [{ w: w.w, r: w.r }] : []);
        var r = !v ? { verdict: "wrong" } : raw === w.w ? { verdict: "correct" } : KOS.jaValid.check("reading-set", v, { forms: forms, taught: w.r });
        if (r.verdict === "accepted" && raw !== w.w && KOS.jaValid.normalise(v) === KOS.jaKana.toHiragana(w.r)) r = { verdict: "correct" };
        finish({ verdict: r.verdict, diagnosis: r.diagnosis || null, answer: w.ruby || w.w, note: (r.note ? r.note + " " : "") + w.r + " — " + w.en[0] + (ex.kind === "kanji-reading" ? " · " + it.w + " reads " + it.r + " here" : "") });
      }, { ja: true });
      return;
    }
    if (ex.kind === "particle-pick") {
      var t = ex.t;
      body.appendChild(el("p", { class: "k-ja-ex-q", text: "Which particle fills the gap?" }));
      body.appendChild(el("div", { class: "k-ja-sent" }, [U().furi(t.before), el("span", { class: "k-ja-gap", "aria-label": "blank", text: "＿" }), U().furi(t.after)]));
      body.appendChild(el("p", { class: "k-muted k-ja-sent-en", text: t.en }));
      picks("Particles", t.options, t.target, function (opt) {
        var r = KOS.jaValid.check("particle-slot", opt, t);
        finish({ verdict: r.verdict, diagnosis: r.diagnosis || null, answer: t.before + t.target + t.after, note: r.note || null });
      }, { ja: true });
      return;
    }
    if (ex.kind === "form-pick" || ex.kind === "conjugate") {
      var c = ex.t, V = KOS.jaConj, right = V.conj(c.verb, c.target);
      var judge = function (v) {
        var r = v ? KOS.jaValid.check("conjugation", v, { verb: c.verb, target: c.target }) : { verdict: "wrong" };
        finish({ verdict: r.verdict, diagnosis: r.diagnosis || null, answer: right.surface, note: (r.note ? r.note + " " : "") + right.kana + " — " + c.en });
      };
      body.appendChild(el("p", { class: "k-ja-ex-q", text: ex.kind === "form-pick" ? "Which is the right form?" : "Make the form: type it" }));
      body.appendChild(el("div", { class: "k-ja-word-big" }, [U().furi(c.ruby || c.verb.dict, { mode: "all" })]));
      body.appendChild(el("p", { class: "k-muted k-ja-sent-en", "data-ui": "ja.form-asked", text: V.label(c.target) + " · “" + c.en + "”" }));
      if (ex.kind === "form-pick") picks("Forms", ex.options, right.surface, judge, { ja: true });
      else typed("Type the " + V.label(c.target) + " of " + c.verb.dict, "Type in kana or romaji", judge, { ja: true });
      return;
    }
    if (ex.kind === "read-meaning" || ex.kind === "listen-meaning") {
      var sy = ex.say;
      if (ex.kind === "read-meaning") {
        body.appendChild(el("p", { class: "k-ja-ex-q", text: "Read it: what does it say?" }));
        body.appendChild(el("div", { class: "k-ja-sent" }, [U().furi(sy.ja)]));
      } else {
        body.appendChild(el("p", { class: "k-ja-ex-q", text: "Listen: what did they say?" }));
        hearBtn(sy.ja);
      }
      picks("Meanings", ex.options, sy.en, function (opt) {
        finish({ verdict: opt === sy.en ? "correct" : "wrong", answer: sy.ja, note: sy.en + " · " + it.w });
      });
      return;
    }
    if (ex.kind === "build") {
      var b = ex.t, order = [];
      body.appendChild(el("p", { class: "k-ja-ex-q", text: "Build it: tap the pieces in order" }));
      body.appendChild(el("p", { class: "k-ja-sent-en", text: b.en }));
      var line = el("div", { class: "k-ja-tiles", "data-ui": "ja.build-line", "data-state": "line", "aria-label": "Your sentence", role: "group" });
      var bank = el("div", { class: "k-ja-tiles", "data-ui": "ja.build-bank", role: "group", "aria-label": "Pieces" });
      function paint() {
        line.innerHTML = ""; bank.innerHTML = "";
        if (!order.length) line.appendChild(el("span", { class: "k-muted", text: "Tap the pieces below" }));
        order.forEach(function (id, i) {
          var c = b.chunks.filter(function (x) { return x.id === id; })[0];
          line.appendChild(el("button", { type: "button", class: "k-ja-tile", "data-ui": "ja.tile", "aria-label": U().plain(c.t) + ", remove", onclick: function () { order.splice(i, 1); paint(); } }, [U().furi(c.t)]));
        });
        shuffle(b.chunks, hash(ex.key)).forEach(function (c) {
          if (order.indexOf(c.id) >= 0) return;
          bank.appendChild(el("button", { type: "button", class: "k-ja-tile", "data-ui": "ja.tile", "aria-label": U().plain(c.t), onclick: function () { order.push(c.id); paint(); } }, [U().furi(c.t)]));
        });
      }
      ex.retry = function () { order = []; paint(); };
      paint();
      body.appendChild(line); body.appendChild(bank);
      body.appendChild(el("div", { class: "k-ja-ex-act" }, [el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "ja.check", text: "Check",
        onclick: function () {
          if (order.length < b.chunks.length) { announce("Use every piece."); return; }
          tries++;
          var r = KOS.jaValid.check("order-graph", order, b);
          var natural = b.natural.map(function (id) { return b.chunks.filter(function (x) { return x.id === id; })[0].t; }).join("");
          finish({ verdict: r.verdict, diagnosis: r.diagnosis || null, answer: natural, note: r.note || b.en });
        } })]));
      return;
    }
    if (ex.kind === "translate") {
      var sw = ex.say;
      body.appendChild(el("p", { class: "k-ja-ex-q", text: "Write it in Japanese" }));
      body.appendChild(el("div", { class: "k-ja-word-big", "data-state": "en" }, [el("span", { text: sw.en })]));
      typed("Type the Japanese for " + sw.en, "Type in kana or romaji", function (v) {
        var r = v ? sayCheck(it, sw, v) : { verdict: "wrong" };
        finish({ verdict: r.verdict, diagnosis: r.diagnosis || null, answer: sw.ja, note: r.note || sw.en });
      }, { ja: true });
      return;
    }
    body.appendChild(el("p", { class: "k-muted", text: "This exercise isn't available yet." }));
    done({ key: ex.key, verdict: "wrong", selfMarked: true });
  }

  /* ---------------- a sentence typed (invariant 114) ---------------- */
  function kanaOf(t) { return String(t).replace(/\{[^|}]+\|([^}]+)\}/g, "$1"); }
  /* the sentence and its `alt`, each also with the other everyday word for a thing (KOS_JA.SAME: お店 for 店) */
  function sayings(sw) {
    return ((window.KOS_JA || {}).SAME || []).reduce(function (list, s) {
      return sw.ja.indexOf(s.w) < 0 ? list : list.concat(list.filter(function (x) { return x.indexOf(s.r) >= 0 && x.indexOf(s.also) < 0; }).map(function (x) { return x.split(s.r).join(s.also); }));
    }, [sw.kana].concat(sw.alt || []));
  }
  /* A pattern asks one sentence three ways, and the three agree: an order its tiles take, and a particle its
     gap takes, are right when the sentence is typed too, with the same note. */
  function sayCheck(it, sw, v) {
    var V = KOS.jaValid, all = sayings(sw), r = V.check("dictation", particleSounds(v, sw.kana), { target: sw.kana, alt: all.slice(1) });
    if (r.verdict === "correct") return r;
    var found = null;
    function is(ja, note) {
      if (found) return;
      var k = kanaOf(ja);
      sayings({ ja: ja, kana: k }).forEach(function (x) { if (!found && V.normalise(particleSounds(v, x)) === V.normalise(x)) found = { verdict: "accepted", normalised: V.normalise(x), note: note }; });
    }
    (it.particles || []).forEach(function (p) { if (p.en === sw.en) Object.keys(p.accept || {}).forEach(function (k) { is(p.before + k + p.after, p.accept[k]); }); });
    (it.builds || []).forEach(function (b) {
      if (b.en !== sw.en) return;
      (function walk(order, left) {
        if (found) return;
        if (left.length) { left.forEach(function (id) { walk(order.concat([id]), left.filter(function (x) { return x !== id; })); }); return; }
        var o = V.check("order-graph", order, b);
        if (o.verdict === "correct" || o.verdict === "accepted") is(o.normalised, o.note ? KOS.jaUI.plain(o.note) : null);
      })([], b.chunks.map(function (c) { return c.id; }));
    });
    return found || r;
  }
  /* a word's note under "say it in Japanese", with the word itself blanked out */
  function hintOf(it) {
    return [it.w, it.r].sort(function (a, b) { return b.length - a.length; }).reduce(function (t, w) { return t.split(w).join("＿"); }, String(it.note));
  }

  /* ---------------- a session ---------------- */
  /* run(main, { kind: "reviews" | "learn" | "practice" | "today", lesson }) — the page for #/japanese/session */
  function run(main, o) {
    o = o || {};
    var practice = o.kind === "practice";
    var lessonId = (o.kind === "learn" || practice) ? o.lesson : null;
    var L = lessonId ? KOS.ja.lesson(lessonId) : null;
    if (lessonId && !practice) {
      if (!L) { setTimeout(function () { KOS.show("subject", "ja", { _nav: true }); }, 0); return; }
      KOS.ja.startLesson(lessonId);
    }
    var keys;
    if (practice && lessonId) {
      var fac0 = KOS.ja.peek().facets;
      keys = [];
      ((L && L.items) || []).forEach(function (item) {
        KOS.jaSrs.facetsFor(item, fac0, { speech: false }).forEach(function (s) { keys.push(KOS.jaSrs.key(item, s)); });
      });
    } else {
      keys = KOS.ja.due();
      if (lessonId) {
        var mine = {};
        L.items.forEach(function (k) { mine[k] = 1; });
        /* the lesson's own facets, Reading first; reviews stay in their own block */
        keys = keys.filter(function (k) { return mine[KOS.jaSrs.split(k).item]; });
        /* the lesson's order: each item in turn, Reading before Listening before Writing */
        var SK = { R: 0, L: 1, W: 2, S: 3 };
        keys.sort(function (x, y) {
          var a = KOS.jaSrs.split(x), b = KOS.jaSrs.split(y);
          return L.items.indexOf(a.item) - L.items.indexOf(b.item) || SK[a.skill] - SK[b.skill];
        });
      }
    }
    var list = keys.map(exercise).filter(Boolean);
    if (practice) list.forEach(function (ex) { ex.reask = true; });
    /* the lesson's misses from an earlier sitting are not due again today: they are asked as
       practice (their schedule is already set) so the lesson can still be passed today */
    if (lessonId && !practice) {
      var inList = {};
      list.forEach(function (ex) { inList[ex.key] = 1; });
      KOS.ja.lessonMisses(lessonId).forEach(function (k) {
        if (inList[k]) return;
        var ex = exercise(k); if (!ex) return;
        ex.reask = true; ex.family = "Again · " + ex.family; list.push(ex);
      });
    }
    /* a new word, kanji or pattern is MET before it is checked: its form, reading, meaning and
       voice on one card, then the questions (kana meet theirs through the stroke animation) */
    if (lessonId && !practice) {
      var met = {}, fac = KOS.ja.peek().facets;
      list = [].concat.apply([], list.map(function (ex) {
        var item = ex.item.key;
        if (met[item] || !/^[wjg]:/.test(item) || (fac[ex.key] && fac[ex.key].reps)) return [ex];
        met[item] = 1;
        return [{ key: item + "|meet", kind: "meet", skill: ex.skill, item: ex.item, family: "New · meet it", meet: true }, ex];
      }));
    }
    var results = [], answers = [], i = 0, round = 0, finished = false;
    /* W2 (§A6; JM-08, SY-09): the session is ONE ledger entry kept up to date as each answer is
       given, and what was answered is kept per device, so leaving by the rail, Back, a redraw or
       a reload loses nothing. Coming back the same day picks it up: what is still to ask is what
       is still due, and a question already answered in this session is asked as practice only. */
    var RUNKEY = "ja:" + (lessonId ? "learn-" + lessonId : "reviews"), RR = KOS.sessions.run;
    var visit = KOS.view && KOS.view.memo ? KOS.view.memo("ja.run", function () { return { active: false }; }) : { active: false };
    var isRedraw = visit.active || !!(KOS.ui && KOS.ui.redrawing);
    visit.active = true;
    var runSid = null, shownPaid = 0, resumed = false;
    if (!practice) (function restore() {
      var rec = RR.get(RUNKEY);
      if (!rec || rec.kind !== "ja" || !Array.isArray(rec.results) || !rec.results.length) return;
      results = rec.results.slice();
      answers = Array.isArray(rec.answers) ? rec.answers.slice() : [];
      runSid = rec.sid || null; shownPaid = rec.shown || 0; resumed = !isRedraw;
      var seen = {};
      answers.forEach(function (a) { seen[a.key] = 1; });
      list.forEach(function (ex) {
        if (ex.meet || ex.reask || !seen[ex.key]) return;
        ex.reask = true; ex.family = "Again · " + ex.family;
      });
    })();
    var prior = !practice ? results.length : 0;
    function keepRun() { if (practice || finished) return; RR.put(RUNKEY, { kind: "ja", sid: runSid, results: results.slice(), answers: answers.slice(), shown: shownPaid }); }
    function syncNow(done) {
      if (practice || !results.length) return { passed: 0, paid: 0, capped: false };
      if (!runSid) runSid = RR.newId();
      return KOS.ja.syncSession(runSid, results, { lesson: lessonId, done: !!done });
    }
    var title = lessonId ? (practice ? "Practise · " : "New · ") + lessonId + (L ? " " + L.title : "") : "Reviews";
    var head = el("div", { class: "k-ja-run-head" }, [
      el("button", { type: "button", class: "k-iconbtn", "data-ui": "ja.exit", "aria-label": "Leave the session", text: "✕",
        onclick: function () { leave(); } }),
      el("span", { class: "k-ja-run-t", text: title }),
      resumed ? el("span", { class: "k-chip", "data-tone": "muted", "data-ui": "ja.resumed", text: "Picked up · " + results.length + " answered" }) : null,
      el("span", { class: "k-mono k-ja-run-n", "data-ui": "ja.progress" })
    ].filter(Boolean));
    var stage = el("div", { class: "k-ja-run-stage" });
    var foot = el("div", { class: "k-ja-run-foot" });
    var box = el("section", { class: "k-card k-ja-run", "data-ui": "ja.runner", "aria-label": title }, [head, stage, foot]);
    main.appendChild(box);
    function goBack() { if (lessonId) KOS.show("ref", { subject: "ja", ref: lessonId }); else KOS.show("subject", "ja"); }
    function leave() {
      if (finished && !box.getAttribute("data-done")) { end(false); return; }
      if (results.length && !box.getAttribute("data-done")) {
        KOS.ui.confirm({ title: "Leave the session?", body: "What you have answered is kept and scheduled.", confirm: "Leave", cancel: "Stay", mark: "語" },
          function () { end(true); });
      } else goBack();
    }
    function show() {
      foot.innerHTML = "";
      if (i >= list.length) {
        /* a learn session asks its misses once more before it ends */
        if (lessonId && !practice && round === 0 && KOS.ja.lessonPass(answers).misses.length) {
          /* the session is already in the ledger, answer by answer (W2) */
          reask(); return;
        }
        end(false); return;
      }
      var ex = list[i];
      var base = round ? 0 : prior;
      head.querySelector("[data-ui~='ja.progress']").textContent = (base + i + 1) + " / " + (base + list.length);
      stage.innerHTML = "";
      stage.appendChild(el("div", { class: "k-ja-run-skill" }, [ex.meet ? el("span", { class: "k-chip", style: "--chip-c: var(--subj-c)", text: "New" }) : U().skill(ex.skill), el("span", { class: "k-muted", text: ex.meet ? "meet it, then it's checked" : ex.family })]));
      var host = el("div", { class: "k-ja-run-host" });
      stage.appendChild(host);
      var answered = false;
      mount(host, ex, function (res) {
        if (ex.meet) { i++; show(); return; }
        /* ONE answer per question: a second Check (a double tap, Enter twice) must not
           record, schedule or pay it again — 40 presses made 40 reviews (found 9 Nov) */
        if (answered) return;
        answered = true;
        host.querySelectorAll("[data-ui~='ja.check']").forEach(function (b) { b.disabled = true; });
        answers.push({ key: ex.key, verdict: res.verdict, selfMarked: !!res.selfMarked });
        var rec = ex.reask ? { grade: null } : KOS.ja.record(ex.key, res);
        if (!ex.reask) { results.push({ key: ex.key, grade: rec.grade, verdict: res.selfMarked ? null : res.verdict }); syncNow(false); }
        keepRun();
        if (rec.grade) {
          host.appendChild(el("p", { class: "k-ja-verdict-g", "data-ui": "ja.grade" }, [el("span", { class: "k-muted", text: "Grade, from your answer · " }),
            el("b", { text: GRADE[rec.grade] }), " · next " + nextText(rec.facet)]));
          announce(GRADE[rec.grade] + ", next " + nextText(rec.facet) + ".");
        }
        var nx = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "ja.next", text: i + 1 < list.length ? "Next ›" : "Finish",
          onclick: function () { i++; show(); } });
        foot.appendChild(nx);
        nx.focus();
      });
    }
    /* reask(): the misses again, as practice — their schedule was set by the first answer */
    function reask() {
      round++;
      list = KOS.ja.lessonPass(answers).misses.map(function (k) {
        var ex = exercise(k); if (!ex) return null;
        ex.reask = true; ex.family = "Again · " + ex.family; return ex;
      }).filter(Boolean);
      i = 0;
      box.removeAttribute("data-done");
      if (!list.length) { end(false); return; }
      announce("Again: the ones you missed.");
      show();
    }
    function end(early) {
      box.setAttribute("data-done", "1");
      function backBtn(primary) {
        return el("button", { type: "button", class: primary ? "k-btn k-btn--primary" : "k-btn", "data-intent": primary ? "primary" : null,
          "data-ui": lessonId ? "ja.back-lesson" : "ja.back-desk", text: lessonId ? "Back to the lesson" : "Back to the desk",
          onclick: goBack });
      }
      if (practice) {
        stage.innerHTML = ""; foot.innerHTML = "";
        var right = answers.filter(function (a) { return a.verdict === "correct" || a.verdict === "accepted"; }).length;
        stage.appendChild(el("div", { class: "k-ja-run-end", "data-ui": "ja.session-done", "data-state": "practice" }, [
          el("h2", { text: answers.length ? KOS.ui.num(answers.length) + " practised" : "Nothing to practise" }),
          answers.length ? el("p", { text: right + " of " + answers.length + " right" }) : null,
          el("p", { class: "k-muted", "data-ui": "ja.practice-note", text: "Practice only — nothing was scheduled, rated or paid." }),
          backBtn(true)
        ].filter(Boolean)));
        head.querySelector("[data-ui~='ja.progress']").textContent = "";
        announce(answers.length ? "Practice done. " + right + " of " + answers.length + " right. Nothing was scheduled, rated or paid." : "Nothing to practise.");
        return;
      }
      /* ONE ledger entry, however many times the session ends (a retry of the misses ends again,
         and so does a session left and picked up): an end screen names only the pay not shown yet */
      var fin = syncNow(!early), newPaid = Math.max(0, fin.paid - shownPaid);
      shownPaid = Math.max(shownPaid, fin.paid);
      var paidLesson = null, pass = lessonId ? KOS.ja.lessonPass(answers) : null;
      /* a sitting of re-asked misses alone (picked up on another device) finishes it too (invariant 116) */
      if (lessonId && !early && answers.length) paidLesson = KOS.ja.finishLesson(lessonId, answers);
      stage.innerHTML = ""; foot.innerHTML = "";
      /* not passed: this sitting's misses, or an earlier sitting's still not answered right */
      if (paidLesson && !paidLesson.passed) pass = { pass: false, asked: Math.max(pass.asked, paidLesson.asked || 0), right: pass.right, misses: paidLesson.misses };
      if (lessonId && !early && pass.asked && !pass.pass) {
        stage.appendChild(el("div", { class: "k-ja-run-end", "data-ui": "ja.session-done", "data-state": "not-passed" }, [
          el("h2", { text: "Not passed yet" }),
          el("p", { text: pass.right + " of " + pass.asked + " right. Try the misses again to finish the lesson." }),
          el("p", { class: "k-muted", text: newPaid ? "◆ +" + newPaid + " XP for the answers you got right" : "No reward until the lesson is passed" }),
          el("div", { class: "k-ja-ex-act" }, [
            el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "ja.retry-misses", text: "Try the misses again", onclick: function () { reask(); } }),
            backBtn(false)
          ])
        ]));
        head.querySelector("[data-ui~='ja.progress']").textContent = "";
        announce("Not passed yet. " + pass.right + " of " + pass.asked + " right.");
        if (results.length) keepRun();
        return;
      }
      var good = results.filter(function (r) { return r.grade >= 3; }).length;
      var passedLesson = !!(paidLesson && paidLesson.passed);
      var misses = !early && !lessonId ? KOS.ja.lessonPass(answers).misses : [];
      var lessonMisses = passedLesson ? results.filter(function (r) {
        return r.verdict ? (r.verdict !== "correct" && r.verdict !== "accepted") : r.grade != null && r.grade < 3;
      }).map(function (r) { return r.key; }) : [];
      var shownMisses = passedLesson ? lessonMisses : misses;
      var totalXp = newPaid + (paidLesson && paidLesson.paid ? paidLesson.pay.xp : 0);
      var pay = [];
      if (totalXp) pay.push("+" + totalXp + " XP");
      if (paidLesson && paidLesson.paid) {
        if (paidLesson.pay.gold) pay.push("+" + paidLesson.pay.gold + " gold");
        if (paidLesson.pay.hp) pay.push("+" + paidLesson.pay.hp + " HP");
      }
      var missList = shownMisses.length ? el("ul", { class: "k-ja-misses", "data-ui": "ja.misses", "aria-label": "Missed answers" }, shownMisses.map(function (k) {
        var p = KOS.jaSrs.split(k), it = KOS.ja.item(p.item);
        if (!it) return null;
        var sub = it.r || (Array.isArray(it.en) ? it.en[0] : it.en) || "";
        var lesson = KOS.ja.lessons().filter(function (l) { return (l.items || []).indexOf(p.item) >= 0; })[0] || null;
        var skillName = (U().SKILL && U().SKILL[p.skill]) || (p.skill === "M" ? "Meaning" : p.skill);
        var logPill = (KOS.errorLog && KOS.errorLog.inlinePill) ? KOS.errorLog.inlinePill({
          subject: "ja",
          space: "ja",
          topicRef: lesson ? lesson.id : p.item,
          topicTitle: lesson ? lesson.title : it.w,
          source: "ja",
          title: it.w + " — " + skillName + " missed",
          context: p.skill === "W" && sub ? skillName + " · " + sub : skillName,
          dedupeKey: "ja:" + p.item + ":" + p.skill,
          deepLink: lesson ? { view: "ref", arg: { subject: "ja", ref: lesson.id } } : { view: "japanese", arg: { page: "path" } }
        }, { hook: "ja.log-error", undoHook: "ja.log-undo", label: "+ Log" }) : null;
        return el("li", {}, [
          el("b", { lang: "ja", text: it.w }),
          U().skill(p.skill, { label: false }),
          sub ? el("span", { class: "k-muted", text: sub }) : null,
          logPill
        ].filter(Boolean));
      }).filter(Boolean)) : null;
      var nextL = passedLesson ? KOS.ja.nextLesson() : null;
      var actions;
      if (passedLesson) {
        actions = el("div", { class: "k-ja-ex-act" }, [
          nextL && nextL.id !== lessonId ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "ja.next-lesson",
            text: "Next: " + nextL.id, onclick: function () { KOS.show("ref", { subject: "ja", ref: nextL.id }); } }) : null,
          el("button", { type: "button", class: nextL && nextL.id !== lessonId ? "k-btn k-btn--quiet" : "k-btn k-btn--primary",
            "data-intent": nextL && nextL.id !== lessonId ? null : "primary", "data-ui": "ja.back-desk", text: "Back to Japanese",
            onclick: function () { KOS.show("subject", "ja"); } })
        ].filter(Boolean));
      } else if (misses.length) {
        actions = el("div", { class: "k-ja-ex-act" }, [
          el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "ja.retry-misses", text: "Try the misses again", onclick: function () { reask(); } }),
          backBtn(false)
        ]);
      } else {
        actions = backBtn(true);
      }
      stage.appendChild(el("div", { class: "k-ja-run-end", "data-ui": "ja.session-done", "data-state": passedLesson ? "passed" : null }, [
        el("h2", { text: passedLesson ? lessonId + " passed" : results.length ? KOS.ui.num(results.length) + " answered" : "Nothing due right now" }),
        results.length ? el("p", { text: (passedLesson ? KOS.ui.num(results.length) + " answered · " : "") + good + " Good or Easy" + (fin.capped ? " · past today's review cap, so no more XP today" : "") }) : null,
        pay.length ? el("p", { class: "k-ja-pay", "data-ui": "ja.pay", text: "◆ " + pay.join(" · ") }) : results.length ? el("p", { class: "k-muted", text: "No reward · " + (fin.paid ? "already counted" : fin.capped ? "today's review cap reached" : "nothing passed") }) : null,
        passedLesson && lessonMisses.length ? el("p", { class: "k-muted", text: "Missed along the way (cleared on retry)" }) : null,
        !passedLesson && misses.length ? el("p", { class: "k-muted", text: "Missed · retrying is practice only, not scheduled or paid" }) : null,
        missList,
        actions
      ].filter(Boolean)));
      head.querySelector("[data-ui~='ja.progress']").textContent = "";
      announce(passedLesson ? lessonId + " passed." + (results.length ? " " + results.length + " answered." : "") : results.length ? "Session done. " + results.length + " answered." + (misses.length ? " " + misses.length + " missed." : "") : "Nothing due right now.");
      /* left early: it can be picked up again today; finished: the next one is a new session */
      if (early && results.length) keepRun(); else { if (!early) finished = true; RR.drop(RUNKEY); }
    }
    if (!list.length) { end(false); return; }
    show();
  }

  KOS.jaRun = { exercise: exercise, mount: mount, run: run, particleSounds: particleSounds, sayCheck: sayCheck, GRADE: GRADE };
})();

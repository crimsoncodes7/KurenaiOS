/* Kurenai OS — engines/quiz.js
   MCQ quizzes, one question at a time (Graphite frames 8e, 8f): an answer
   locks, marks the right option and explains why. Exam questions
   (self-marked against their scheme) are quiz-extra.js. */
(function () {
  "use strict";
  var el = KOS.ui.el, store = KOS.store;
  var LETTERS = "ABCDEFGHI";

  /* ST-27: a pure read — opening the Quiz tab writes nothing; the record is made by the
     first finished attempt (record()) */
  function qstats(sid, ref) {
    var q = (store.state.study || {}).quiz || {}, rec = q[sid + ":" + ref];
    return rec ? rec : { attempts: 0, best: 0, lastPct: 0 };
  }
  function qrecord(sid, ref) {
    var st = store.state.study = store.state.study || {};
    var q = st.quiz = st.quiz || {};
    var k = sid + ":" + ref;
    return q[k] = q[k] || { attempts: 0, best: 0, lastPct: 0 };
  }
  function pill(text, onclick, attrs) {
    return el("button", Object.assign({ type: "button", class: "k-qz-pill", "data-ui": "quiz.chip", text: text, onclick: onclick }, attrs || {}));
  }
  /* options that point at other options by place or by name: their order is
     part of the question, so they are never shuffled */
  function refersToPositions(opts) {
    return (opts || []).some(function (o) {
      return /\b(all|none|both|neither)\b[^.]{0,30}\b(above|these|options?|them)\b|^\s*(both|neither)\s*$/i.test(o) || /\b[A-D] (and|or|nor) [A-D]\b/.test(o);
    });
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /* keys that remove themselves once their panel is orphaned (as flashcards') */
  function bindKeys(holder, fn) {
    function onKey(e) {
      if (!holder.ownerDocument || !holder.ownerDocument.contains(holder)) {
        document.removeEventListener("keydown", onKey);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ""))) return;
      fn(e);
    }
    if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("keydown", onKey);
  }

  /* ST-03: a topic's best is a PERCENT of a FULL run (`bestPct`); a re-run of
     the missed never sets it. An older record has only `best`: a count when
     it fits the deck, else a percent. */
  function deckLen(sid, ref) {
    var c = KOS.content && KOS.content.get ? KOS.content.get(sid, ref) : null;
    return c && Array.isArray(c.quiz) ? c.quiz.length : 0;
  }
  function bestPct(sid, ref, rec) {
    rec = rec || ((store.state.study || {}).quiz || {})[sid + ":" + ref];
    if (!rec) return null;
    if (rec.bestPct != null) return rec.bestPct;
    if (!rec.attempts && !rec.best) return null;
    var n = deckLen(sid, ref), b = +rec.best || 0;
    return n && b <= n ? Math.round(100 * b / n) : Math.min(100, b);
  }

  /* ST-46: a mistake's title: the prose before any code (less tables, option
     lists and "…:" lead-ins), or the last prose when it opens with data */
  function ask(q) {
    var M = "```", ps = String(q || "").replace(/(^|\n)\s*```[\s\S]*?(\n\s*```|$)/g, "\n\n```\n\n").split(/\n\s*\n/).map(function (p) {
      return p.replace(/^\s*(\|.*\||([-+*]|\d+[.)]) .*)\s*$/gm, "").replace(/\s+/g, " ").trim();
    }).filter(Boolean), cut = ps.indexOf(M), lead = cut < 0 ? ps : ps.slice(0, cut);
    function pr(l, c) { return l.filter(function (p) { return p !== M && !(c && /:$/.test(p)); }); }
    return !lead[0] || /:$|^(`[^`]*`|\*\*[^*]*\*\*)[\s.:,]*$/.test(lead[0]) ? pr(ps, 1).pop() || lead[0] || pr(ps).pop() || "" : [lead[0]].concat(pr(lead.slice(1), 1)).join(" ");
  }

  function mountExamStub(holder, sid, ref, items, opts) {
    if (KOS.lazy && KOS.lazy.need) {
      KOS.lazy.need(["quiz-extra"]).then(function () {
        if (KOS.quiz.mountExam !== mountExamStub) KOS.quiz.mountExam(holder, sid, ref, items, opts);
      });
    }
  }

  KOS.quiz = {
    _: { pill: pill, qstats: qstats, qrecord: qrecord, shuffle: shuffle, ask: ask },
    stats: qstats,
    bestPct: bestPct,
    mountExam: mountExamStub,

    /* opts.onFinish(picks, correct): a caller that keeps its own record
       (a Code capstone's closed-book quiz) — then nothing is written to the
       study stats or the session log, and picks[i] is the option chosen
       for items[i] */
    mountMCQ: function (holder, sid, ref, items, opts) {
      opts = opts || {};
      holder.innerHTML = "";
      if (!items || !items.length) return;
      var own = typeof opts.onFinish === "function";
      /* each item's question key (5.19 item 4, KOS.questions): its history
         and its place on the review schedule. A re-run of the missed
         questions hands their keys on (opts.keys). */
      var QS = KOS.questions;
      var qkeys = opts.keys || items.map(function (it, i) { return QS ? QS.keyOf("quiz", sid, ref, it, i) : null; });
      var st = own ? { attempts: opts.attempts || 0, best: opts.best || 0 } : qstats(sid, ref);
      var order = items.map(function (_, i) { return i; });
      var at = 0, correct = 0, answered = {}, missed = [];
      /* CC-03, CM-02: options are shuffled per attempt (the right answer was A
         or B in 94% of them). perm[qi][p] is the AUTHORED index shown at
         position p, and a click, key and stored pick are authored indices;
         options that name each other ("Both A and B") keep their order. */
      var perm = items.map(function (item) {
        var ix = (item.opts || []).map(function (_, i) { return i; });
        return opts.noShuffle || refersToPositions(item.opts) ? ix : shuffle(ix);
      });

      /* W2 (SY-04): where the attempt stands is kept per device under
         opts.runKey — the order, each question's shuffle, the picks and the
         place — so a redraw, another page and back, or a reload finds the
         quiz as it was left, a finished one with its score (never logged a
         second time). Retry and Shuffle start a new attempt. */
      var RUN = !own && opts.runKey ? opts.runKey : null, RR = KOS.sessions.run, replay = false, wantSummary = false, inSummary = false;
      var sig = items.map(function (it) { return String(it.q || "").length + ":" + (it.opts || []).length + ":" + it.ans; }).join(",");
      function isPerm(a, n) {
        return Array.isArray(a) && a.length === n && a.slice().sort(function (x, y) { return x - y; }).every(function (v, i) { return v === i; });
      }
      (function restore() {
        var rec = RUN ? RR.get(RUN) : null;
        if (!rec || rec.kind !== "quiz" || rec.sig !== sig || !isPerm(rec.order, items.length)) return;
        if (!Array.isArray(rec.perm) || rec.perm.length !== items.length ||
            !rec.perm.every(function (p, qi) { return isPerm(p, (items[qi].opts || []).length); })) return;
        order = rec.order.slice();
        perm = rec.perm.map(function (p) { return p.slice(); });
        Object.keys(rec.answered || {}).forEach(function (k) {
          if (!items[k] || rec.answered[k] == null) return;
          answered[k] = rec.answered[k];
          if (answered[k] === items[k].ans) correct++; else missed.push(items[k]);
        });
        at = Math.max(0, Math.min(items.length - 1, rec.at || 0));
        replay = !!rec.done && Object.keys(answered).length === items.length;
        wantSummary = replay && !!rec.inSummary;
      })();
      function keep(done) {
        if (RUN) RR.put(RUN, { kind: "quiz", sig: sig, order: order.slice(), perm: perm.map(function (p) { return p.slice(); }),
          at: at, answered: Object.assign({}, answered), done: !!done, inSummary: !!inSummary });
      }
      function again() { if (RUN) RR.drop(RUN); KOS.quiz.mountMCQ(holder, sid, ref, items, opts); }

      var title = el("span", { class: "k-qz-title", "data-ui": "quiz.counter" });
      var meta = el("span", { class: "k-qz-meta" });
      var histBtn = !own && QS ? pill("History", function () { history(histBtn.getAttribute("aria-pressed") !== "true"); },
        { "aria-pressed": "false", "data-ui": "quiz.chip quiz.history-btn", title: "Each question's record, weakest first" }) : null;
      var retryBtn = pill("Retry", again, { hidden: "" });      /* once every question is answered (192) */
      var head = el("div", { class: "k-qz-head", "data-ui": "quiz.head" }, [title, meta,
        el("span", { class: "k-qz-tools" }, [
          histBtn,
          pill("Shuffle", function () {
            /* 192: part way through, a shuffle starts again: say so first */
            var n = Object.keys(answered).length;
            function go() { shuffle(order); restart(); }
            if (!n || n === items.length) { go(); return; }
            KOS.ui.confirm({ title: "Shuffle and start again?", body: (n === 1 ? "Your answer" : "Your " + n + " answers") + " in this quiz will be cleared.", confirm: "Start again" }, go);
          }),
          retryBtn
        ].filter(Boolean))
      ]);
      /* a single question asked by another page (Due's questions back) has
         its own counter: no set header */
      if (opts.bare) head.hidden = true;
      var stage = el("div", { class: "k-qz-stage" });
      var stepsBar = el("div", { class: "k-qz-head k-qz-chips", "data-ui": "quiz.steps", role: "group", "aria-label": "Questions", hidden: opts.bare || items.length < 2 ? "" : null });
      var result = el("section", { class: "k-card k-qz-result", "data-ui": "quiz.result", hidden: "", "aria-live": "polite" });
      var heldLine = el("p", { class: "k-held-line", "data-ui": "quiz.held", "data-run-line": "", role: "status", hidden: "" });
      [head, stepsBar, heldLine, stage, result].forEach(function (n) { holder.appendChild(n); });
      function paintSteps() {
        if (opts.bare || items.length < 2) { stepsBar.hidden = true; return; }
        stepsBar.hidden = inSummary || !histBox.hidden;
        stepsBar.innerHTML = "";
        var front = order.findIndex(function (q) { return answered[q] == null; });
        if (front < 0) front = order.length - 1;
        order.forEach(function (qi, pos) {
          var has = answered[qi] != null, ok = has && answered[qi] === items[qi].ans, can = has || pos === front;
          stepsBar.appendChild(el("button", { type: "button", class: "k-qz-pill", "data-ui": "quiz.step",
            "aria-label": "Question " + (pos + 1) + ", " + (has ? (ok ? "correct" : "incorrect") : pos === at ? "current" : "unanswered"),
            "aria-current": pos === at ? "step" : null, "aria-pressed": String(pos === at),
            "data-state": has ? (ok ? "right" : "wrong") : null, disabled: can ? null : "",
            text: String(pos + 1) + (has ? (ok ? " ✓" : " ✕") : ""),
            onclick: function () { if (!can || pos === at) return; at = pos; keep(Object.keys(answered).length === items.length); show(); } }));
        });
      }
      function paintHead() {
        var done = Object.keys(answered).length;
        retryBtn.hidden = done < items.length;
        title.textContent = done === items.length ? "All " + items.length + " answered" : "Question " + (at + 1) + " of " + items.length;
        /* content-cs-it#8 (invariant 77): no "score 0" before anything is answered */
        var sc = done ? "score " + correct : "";
        meta.textContent = sc + (opts.practice ? " · practice: " + items.length + " to retry, the topic's score unchanged"
          : st.attempts ? " · best " + (own ? st.best + "/" + items.length : (bestPct(sid, ref, st) || 0) + "%") : " · first attempt");
        meta.textContent = meta.textContent.replace(/^ · /, "");
        paintSteps();
      }
      var card = null, next = null, prev = null;
      function errPayload(qi, oi) {
        var item = items[qi];
        var tNode = (KOS.spec && KOS.spec.node && sid && ref) ? KOS.spec.node(sid + ":" + ref) : null;
        /* the dedupe key's text (kept as it was) */
        var qPlain = String(item.q || "").split(/\n\s*```/)[0].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
        var pickTxt = (item.opts && item.opts[oi] != null) ? String(item.opts[oi]).replace(/<[^>]+>/g, "").trim() : "";
        var rightTxt = (item.opts && item.opts[item.ans] != null) ? String(item.opts[item.ans]).replace(/<[^>]+>/g, "").trim() : "";
        var ctxLine = [pickTxt ? "Picked: " + pickTxt : "", rightTxt ? "Correct: " + rightTxt : ""].filter(Boolean).join(" · ");
        return {
          subject: sid || "general",
          space: (KOS.errorLog.SUBJ_MAP && KOS.errorLog.SUBJ_MAP[sid] && KOS.errorLog.SUBJ_MAP[sid].exam) ? "study" : (sid || "general"),
          topicRef: ref || null,
          topicTitle: (tNode && tNode.title) || "",
          source: "quiz",
          title: ask(item.q) || qPlain || "Quiz question",
          context: ctxLine,
          ruleNote: String(item.why || "").replace(/<[^>]+>/g, "").trim().slice(0, 240),
          /* ST-55: the question's own id, never its place in this list */
          dedupeKey: "quiz:" + (sid || "gen") + ":" + (ref || "") + ":" + (qkeys[qi] ? qkeys[qi].split(":").pop() : qi) + ":" + qPlain.slice(0, 48),
          deepLink: sid && ref ? { view: "ref", arg: { subject: sid, ref: ref } } : null
        };
      }
      function show() {
        var qi = order[at], item = items[qi];
        stage.innerHTML = "";
        var opts = el("div", { class: "k-qz-opts", role: "group", "aria-label": "Answers" });
        var richQ = KOS.content.isBlockText && KOS.content.isBlockText(item.q);
        card = el("article", { class: "k-card k-qz-card", "data-ui": "quiz.card" }, [
          el("div", { class: "k-qz-q" + (richQ ? " k-prose" : ""), "data-ui": "quiz.q", html: KOS.content.rich(item.q) }),
          /* the item's figure above its options (5.19, 43b) */
          item.fig ? el("div", { class: "k-prose k-qz-fig", "data-ui": "quiz.fig", html: KOS.content.renderBlocks([{ fig: item.fig }]) }) : null,
          opts
        ]);
        perm[qi].forEach(function (oi, pos) {
          var opt = item.opts[oi];
          /* review B: the keys ride on the controls (a tooltip here, a mark
             on Next), not in a legend line under the card */
          var btn = el("button", { type: "button", class: "k-qz-opt", "data-ui": "quiz.option", "data-oi": String(oi),
            "aria-keyshortcuts": String(pos + 1), title: "Press " + (pos + 1), onclick: function () { answer(oi); } }, [
            el("span", { class: "k-qz-key", "data-ui": "quiz.option-key", "aria-hidden": "true", text: String(pos + 1) }),
            el("span", { class: "k-qz-letter", "aria-hidden": "true", text: LETTERS.charAt(pos) }),
            el("span", { class: "k-qz-opt-t", html: KOS.content.inline(opt) })
          ]);
          opts.appendChild(btn);
        });
        prev = el("button", { type: "button", class: "k-btn", "data-ui": "quiz.prev",
          hidden: opts.bare || at === 0 ? "" : null, "aria-keyshortcuts": "ArrowLeft", text: "← Previous",
          onclick: stepBack });
        next = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "quiz.next",
          hidden: "", "aria-keyshortcuts": "Enter", title: "Enter", onclick: advance }, [
          el("span", { text: at < order.length - 1 ? "Next question →" : "See your score →" }),
          el("kbd", { class: "k-kbd k-qz-enter", "aria-hidden": "true", text: "↵" })
        ]);
        card.appendChild(el("div", { class: "k-qz-foot" }, [prev, next]));
        stage.appendChild(card);
        KOS.content.typeset(card);
        /* a question answered before (an attempt picked up again) shows its answer */
        if (answered[qi] != null) marked(qi, answered[qi]);
        paintHead();
      }
      function answer(oi) {
        var qi = order[at], item = items[qi];
        if (answered[qi] != null) return;
        answered[qi] = oi;
        if (oi === item.ans) correct++; else missed.push(item);
        /* the question's record and schedule (5.19 item 4); a caller with
           its own record (a capstone, the Due run) keeps its own */
        if (!own && QS && qkeys[qi]) QS.answer(qkeys[qi], { kind: "quiz", ok: oi === item.ans });
        marked(qi, oi, true);
        paintHead();
        if (Object.keys(answered).length === items.length) finish(false);
        else keep(false);
      }
      /* the question on screen, answered; only a fresh answer auto-logs (ST-45) */
      function marked(qi, oi, fresh) {
        var item = items[qi], ok = oi === item.ans;
        var btns = card.querySelectorAll("[data-ui~='quiz.option']");
        btns.forEach(function (b, pos) {
          var i = perm[qi][pos];
          b.disabled = true;
          if (i === item.ans) { KOS.ui.state(b, "right", true); b.appendChild(el("span", { class: "k-qz-verdict", text: "Correct" })); }
          else if (i === oi) { KOS.ui.state(b, "wrong", true); b.appendChild(el("span", { class: "k-qz-verdict", text: "Your answer" })); }
        });
        var richWhy = KOS.content.isBlockText && KOS.content.isBlockText(item.why || "");
        var why = el(richWhy ? "div" : "p", { class: "k-qz-why" + (richWhy ? " k-prose" : ""), "data-ui": "quiz.why", "data-state": ok ? "ok" : "no" }, [
          el("b", { text: (ok ? "✓ Correct" : "✕ Not quite") + (richWhy ? "" : " · ") })
        ]);
        why.insertAdjacentHTML("beforeend", KOS.content.rich(item.why || ""));
        card.insertBefore(why, card.lastChild);
        KOS.content.typeset(why);
        if (!ok && KOS.errorLog && KOS.errorLog.inlinePill) {
          var errRow = el("div", { class: "k-el-inline-row" }, [
            KOS.errorLog.inlinePill(errPayload(qi, oi), {
              hook: "quiz.log-error",
              undoHook: "quiz.log-undo",
              auto: fresh && KOS.errorLog.getSetting("autoLogQuiz", false)
            })
          ]);
          card.insertBefore(errRow, card.lastChild);
        }
        if (!opts.bare) next.hidden = false;
      }
      function showSummary(persist) {
        inSummary = true;
        if (persist !== false && !own) keep(Object.keys(answered).length === items.length);
        stage.hidden = true;
        stepsBar.hidden = true;
        result.hidden = false;
        result.innerHTML = "";
        var retryMissed = function () {
          var ix = items.map(function (_, i) { return i; }).filter(function (i) { return answered[i] != null && answered[i] !== items[i].ans; });
          KOS.quiz.mountMCQ(holder, sid, ref, ix.map(function (i) { return items[i]; }), { keys: ix.map(function (i) { return qkeys[i]; }), practice: true, afterLog: opts.afterLog });
        };
        if (KOS.quiz._renderSummary) {
          KOS.quiz._renderSummary(result, {
            sid: sid, ref: ref, items: items, order: order, answered: answered,
            correct: correct, missed: missed, st: st, own: own, opts: opts, QS: QS,
            bestPct: bestPct, errPayload: errPayload,
            again: again,
            shuffleRetry: function () { if (RUN) RR.drop(RUN); shuffle(order); restart(); },
            retryMissed: retryMissed,
            reviewQuestions: function () { inSummary = false; keep(true); result.hidden = true; stage.hidden = false; at = 0; show(); },
            history: function () { history(true); }
          });
        } else {
          var verdict = correct === items.length ? "Full marks ★" :
            correct >= items.length * 0.7 ? "Solid — review the misses." :
            "Worth another pass over the notes.";
          result.appendChild(el("div", { class: "k-qz-score" }, [
            el("b", { text: correct + " / " + items.length }),
            el("span", { text: verdict })
          ]));
          var acts = el("div", { class: "k-qz-foot" }, [
            el("button", { type: "button", class: "k-btn", text: "Retry", onclick: again })
          ]);
          if (missed.length && missed.length < items.length) {
            acts.appendChild(el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Retry the " + missed.length + " missed", onclick: retryMissed }));
          }
          result.appendChild(acts);
        }
        result.setAttribute("tabindex", "-1");
        if (result.focus) result.focus();
        if (result.scrollIntoView) result.scrollIntoView({ block: "nearest" });
      }
      function stepBack() {
        if (at > 0) { at--; keep(Object.keys(answered).length === items.length); show(); if (card.scrollIntoView) card.scrollIntoView({ block: "nearest" }); }
      }
      function advance() {
        if (at < order.length - 1) { at++; keep(Object.keys(answered).length === items.length); show(); if (card.scrollIntoView) card.scrollIntoView({ block: "nearest" }); }
        else if (Object.keys(answered).length === items.length) showSummary();
      }
      function restart() { if (RUN) RR.drop(RUN); inSummary = false; at = 0; correct = 0; answered = {}; missed = []; stage.hidden = false; result.hidden = true; show(); }
      bindKeys(holder, function (e) {
        if (inSummary || !histBox.hidden) return;
        var qi = order[at];
        if (e.key >= "1" && e.key <= "9") {
          if (answered[qi] != null) return;               /* an answered question stays answered */
          var pick = card.querySelectorAll("[data-ui~='quiz.option']")[Number(e.key) - 1];
          if (!pick) return;
          e.preventDefault();
          answer(perm[qi][Number(e.key) - 1]);
        } else if (e.key === "ArrowLeft" && !opts.bare && at > 0) {
          e.preventDefault();
          stepBack();
        } else if ((e.key === "Enter" || e.key === "ArrowRight") && answered[qi] != null) {
          if (e.key === "Enter" && e.target && e.target.closest && e.target.closest("summary,a,button,input,select,textarea")) return;
          e.preventDefault();
          advance();
        }
      });

      /* again: a finished attempt shown once more (W2) — its score, never
         a second attempt in the stats or the session log */
      function finish(again_) {
        heldLine.removeAttribute("data-run-line"); heldLine.hidden = true;
        if (KOS.changes && KOS.changes.place) setTimeout(KOS.changes.place, 0);
        if (own) {
          var picks = items.map(function (_, i) { return answered[i]; });
          opts.onFinish(picks, correct);
          return;
        }
        if (!again_ && opts.practice) {
          /* CM-17: a re-run of the missed (or the weakest) is practice: each answer is in the
             question's own history and schedule, but the topic's score, its attempts and the
             session log stay the full quiz's */
          keep(true);
          if (typeof opts.afterLog === "function") setTimeout(opts.afterLog, 0);
        } else if (!again_) {
          st = qrecord(sid, ref);
          st.attempts++;
          st.lastPct = Math.round(100 * correct / items.length);
          if (correct > st.best) st.best = correct;
          var full = deckLen(sid, ref);
          if (!full || items.length >= full) { var was = bestPct(sid, ref, st); st.bestPct = Math.max(was == null ? 0 : was, st.lastPct); }
          store.save();
          /* FR-3.2 — every completed quiz attempt lands in the session log */
          KOS.sessions.log({
            type: "quiz", subject: sid, ref: ref,
            metrics: { correct: correct, total: items.length, pct: st.lastPct }
          });
          keep(true);
          /* ST-19: the page around the quiz (the topic's inspector: Quiz
             best, attempts) reads what was just logged */
          if (typeof opts.afterLog === "function") setTimeout(opts.afterLog, 0);
        }
        paintHead();
      }
      /* Quiz history, weakest first (5.19 item 4, design 44c): each item's
         record left to right, oldest first, its rate and when it was last
         answered; "Quiz the weakest N" runs those, "Whole quiz" goes back */
      var histBox = el("section", { class: "k-card k-qz-hist", "data-ui": "quiz.history", hidden: "", "aria-label": "Quiz history" });
      holder.appendChild(histBox);
      function history(on) {
        if (!histBtn) return;
        histBtn.setAttribute("aria-pressed", String(on));
        histBox.hidden = !on;
        if (on) { stage.hidden = true; result.hidden = true; stepsBar.hidden = true; }
        else { stage.hidden = inSummary; result.hidden = !inSummary; paintSteps(); return; }
        var rows = QS.quizHistory(sid, ref, items.map(function (it, i) { return Object.assign({}, it, { qk: qkeys[i].split(":").pop() }); }));
        var seen = rows.filter(function (r) { return r.tries.length; });
        var best = bestPct(sid, ref, st);
        histBox.innerHTML = "";
        histBox.appendChild(el("div", { class: "k-card-head" }, [
          el("span", { class: "k-card-title", text: "Quiz history" }),
          el("span", { class: "k-card-meta", text: items.length + (items.length === 1 ? " item" : " items") + " · weakest first" })
        ]));
        var list = el("ol", { class: "k-qz-hist-list", "data-ui": "quiz.history-list" });
        rows.forEach(function (r) {
          list.appendChild(el("li", { class: "k-qz-hist-row", "data-ui": "quiz.history-row", "data-state": r.pct == null ? "unseen" : r.pct < 50 ? "weak" : null }, [
            el("span", { class: "k-qz-hist-q", html: KOS.content.inline(r.item.q) }),
            r.tries.length ? el("span", { class: "k-qz-hist-marks", "aria-label": r.tries.map(function (t) { return t.ok ? "right" : "wrong"; }).join(", ") },
              r.tries.slice(-8).map(function (t) { return el("span", { class: "k-qz-hist-mark", "data-state": t.ok ? "ok" : "no", "aria-hidden": "true", text: t.ok ? "✓" : "✗" }); })) : null,
            el("span", { class: "k-qz-hist-pct k-mono", text: r.pct == null ? "not seen" : r.pct + "%" }),
            r.last ? el("span", { class: "k-qz-hist-when k-muted", text: QS.when(r.last) }) : null
          ].filter(Boolean)));
        });
        histBox.appendChild(list);
        KOS.content.typeset(list);
        var weak = seen.filter(function (r) { return r.pct < 100; }).slice(0, 4);
        histBox.appendChild(el("div", { class: "k-qz-foot" }, [
          weak.length ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "quiz.history-weakest",
            text: "Quiz the weakest " + weak.length, onclick: function () {
              KOS.quiz.mountMCQ(holder, sid, ref, weak.map(function (r) { return items[r.i]; }), { keys: weak.map(function (r) { return r.key; }), practice: true, afterLog: opts.afterLog });
            } }) : null,
          el("button", { type: "button", class: "k-btn", "data-ui": "quiz.history-whole", text: "Whole quiz", onclick: function () { history(false); } }),
          best != null ? el("span", { class: "k-muted k-spacer", text: "best " + best + "% · " + st.attempts + (st.attempts === 1 ? " attempt" : " attempts") }) : null
        ].filter(Boolean)));
      }
      show();
      if (replay) { finish(true); if (!own && wantSummary) showSummary(false); }
      if (opts.view === "history") history(true);
    }
  };
})();

/* Kurenai OS — modules/mindrun.js (KOS.mindRun)
   Mind's flows that open over a page (design 32g–32h, 32i–32m, 32o):
     explain(id, o)        the explain-back: write in bullets, then tick the key points (32g)
     judge(concept, o)     a concept's own judged case: write, then a rubric of three (reason, other
                           side, limit) — the way to Evaluate where no position gives it
     rungCard(concept, o)  a concept's next rung and the way up it (its own card, the Daily 15)
     position(id, o)       the position card: options, confidence, one line of reason, and the
                           optional objection + reply that unlocks Evaluate (32h); o.revise
     revisitCard(id, o)    "In October you said X because Y. Still true?" Keep · Revise · Retire (32l)
     dialogue(id, o)       a lesson's Socratic dialogue, resuming at its turn (32i–32j)
     ask(ctx)              Ask Kurenai: four modes, "What is sent", the reply, Save to Journal (32m)
     capture(o)            quick capture: kind, text, done (32o)
   Every write goes through its owner (KOS.mind, KOS.mindJournal). Nothing here pays: writing is
   never rewarded (decision I). Kurenai discusses and never grades (invariant 140).             */
(function () {
  "use strict";
  var el = KOS.ui.el, SID = "mind";
  function M() { return KOS.mind; }
  function UI() { return KOS.mindUI; }
  function announce(m) { if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce(m); }
  function changed(ref) { document.dispatchEvent(new window.CustomEvent("kos:mind-evidence", { detail: { ref: ref } })); }
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function dmy(ts) { var d = new Date(ts); return d.getDate() + " " + MON[d.getMonth()]; }
  function nextDow(iso) { var d = new Date(iso + "T12:00:00"); return ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d.getDay()]; }

  /* ================= writing, then marking your own words (32g) ================= */
  /* writeSheet(w, o): one sheet, two steps — write in bullets, then tick what they cover. The
     explain-back and the judged case are the same flow with their own words and their own bar.
     w = { ui, kicker, title, lead, hint, label, empty, tickT, tickP, rows: [{ t, k }], bullets, ticks,
           later(), back, ask: { text, run(draft) }, save(draft, ticks) → { lad, t, p } | null } */
  function writeSheet(w, o) {
    var draft = w.bullets, ticks = w.ticks;
    var sh = UI().sheet({ kicker: w.kicker, title: w.title, hook: w.ui, body: [], foot: [] });
    var body = sh.box.querySelector(".k-mind-sheet-body"), foot = sh.box.querySelector(".k-dialog-foot");
    function clear() { body.innerHTML = ""; foot.innerHTML = ""; }
    function doneBtn() { foot.appendChild(el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Done", onclick: sh.close })); }
    function later() {
      w.later();
      announce("Parked for a coming Daily 15.");
      clear();
      body.appendChild(el("div", { class: "k-mind-done", "data-ui": "mind.parked" }, [el("span", { class: "k-mind-done-g", "aria-hidden": "true", text: "⏸" }),
        el("div", {}, [el("b", { text: "Parked. It will be a Daily 15 question soon." }), el("p", { class: "k-muted", text: "The check stays open; nothing reads as missed." })])]));
      doneBtn();
      if (o.onDone) o.onDone("later");
    }
    function step1() {
      clear();
      var bb = UI().bullets({ value: draft, label: w.label, onChange: function (v) { draft = v; } });
      var msg = el("p", { class: "k-mind-err", role: "alert", hidden: "" });
      if (w.lead) body.appendChild(el("p", { class: "k-mind-read k-mind-case", text: w.lead }));
      body.appendChild(el("p", { class: "k-muted", text: w.hint }));
      body.appendChild(bb.node); body.appendChild(msg);
      foot.appendChild(w.later ? el("button", { type: "button", class: "k-btn", "data-ui": "mind.later", text: "Later", title: "Parks it for a coming Daily 15", onclick: later })
        : el("button", { type: "button", class: "k-btn", text: "Not now", onclick: sh.close }));
      foot.appendChild(el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": w.ui + "-next", text: "Done writing ›",
        onclick: function () { draft = bb.value(); if (!draft.length) { msg.hidden = false; msg.textContent = w.later ? "Add one bullet, or choose Later." : "Add one bullet, or choose Not now."; return; } step2(); } }));
      setTimeout(bb.focus, 30);
    }
    function step2() {
      clear();
      body.appendChild(el("ul", { class: "k-mind-yours" }, draft.map(function (b) { return el("li", { text: b }); })));
      body.appendChild(el("h3", { class: "k-mind-sub", text: w.tickT }));
      body.appendChild(el("p", { class: "k-muted", text: w.tickP }));
      var count = el("span");
      var saveBtn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": w.ui + "-save", onclick: save }, [count]);
      function paint() { var n = Object.keys(ticks).filter(function (k) { return ticks[k]; }).length; count.textContent = n ? "Save · " + n + " of " + w.rows.length : "Save · not yet"; }
      body.appendChild(el("div", { class: "k-mind-ticks", role: "group", "aria-label": w.rowsLabel }, w.rows.map(function (row, i) {
        var cb = el("input", { type: "checkbox", class: "k-box", onchange: function () { ticks[i] = cb.checked; paint(); } });
        cb.checked = !!ticks[i];
        return el("label", { class: "k-mind-tick", "data-ui": "mind.keypoint" }, [cb, el("span", {}, [row.k ? el("b", { text: row.k + ". " }) : null, row.t].filter(Boolean))]);
      })));
      foot.appendChild(el("button", { type: "button", class: "k-btn", text: "‹ Edit", onclick: step1 }));
      foot.appendChild(el("button", { type: "button", class: "k-btn", "data-ui": w.ask.ui, text: w.ask.text, onclick: function () { w.ask.run(draft.join("\n")); } }));
      foot.appendChild(saveBtn);
      paint();
    }
    function save() {
      var r = w.save(draft, ticks);
      if (!r) return;
      clear();
      body.appendChild(el("div", { class: "k-mind-done", "data-ui": w.ui + "-saved" }, [UI().ladder(r.lad),
        el("div", {}, [el("b", { text: r.t }), el("p", { class: "k-muted", text: r.p })])]));
      announce(r.t);
      doneBtn();
      if (o.onDone) o.onDone("saved");
    }
    step1();
    return sh;
  }
  /* the explain-back: explain(id) for a lesson's one prompt, or a concept's own (invariant 137) */
  function explain(id, o) {
    o = o || {};
    var l = M().lesson(id), own = l ? null : M().routes(id).explain;
    if (l ? l.kind !== "explain" || !l.prompt : !own) return;
    var cid = l ? l.main : id, c = M().concept(cid), prev = M().peek().explains[id], ref = l ? id : c.lesson;
    return writeSheet({ ui: "mind.explain", kicker: l ? id + " · the one prompt · explain-back" : c.name + " · explain-back", title: l ? l.prompt.q : own.q,
      hint: "Three bullets or three sentences, in your own words.", label: "Your explain-back",
      tickT: "Which key points did you cover?", tickP: "Tick what is in your own words, even roughly. You are the judge here.", rowsLabel: "Key points",
      rows: c.keyPoints.map(function (t) { return { t: t }; }), bullets: prev ? prev.bullets.slice() : [], ticks: prev ? Object.assign({}, prev.ticks) : {},
      later: l ? function () { M().park(id); changed(id); } : null,
      ask: { ui: "mind.ask-check", text: "Ask Kurenai to check it", run: function (t) { ask({ lesson: l ? id : null, concept: cid, mode: "check", typed: t, extras: { explain: !!l } }); } },
      save: function (draft, ticks) {
        var r = M().saveExplain(id, draft, ticks); if (!r) return null;
        changed(ref);
        var lad = M().ladder(cid);
        return { lad: lad, t: r.reached ? c.name + " reaches Explain." : lad && lad.rungs[1] ? "Saved. " + c.name + " is at Explain." : "Saved.",
          p: r.short ? "Explain counts once the explain-back holds " + M().EXPLAIN_WORDS + " words or more of your own; edit it any time."
            : r.ticked + " of " + r.of + " key points" + (r.ticked < r.of ? ". The rest come back in your reviews." : ".") };
      } }, o);
  }
  /* the judged case: a concept's own way to Evaluate. The rubric asks for a reason, the other side
     and a limit; no answer is the right one */
  var ROW = { reason: "A reason", other: "The other side", limit: "A limit" };
  function leftOf(ev, ticks) { return ev.rubric.filter(function (_, i) { return !(ticks && ticks[i]); }).map(function (x) { return ROW[x.k].toLowerCase(); }); }
  function judge(cid, o) {
    o = o || {};
    var c = M().concept(cid), ev = M().routes(cid).evaluate; if (!ev) return;
    var prev = (M().peek().climb[cid] || {}).judge;
    return writeSheet({ ui: "mind.judge", kicker: c.name + " · judge a case", title: ev.q, lead: ev.case,
      hint: "Say where you land and why. Then the best point on the other side, and where your view stops holding. No answer is the right one.", label: "Your judgement",
      tickT: "What does your judgement do?", tickP: "Tick what is there in your own words. Evaluate needs all three.", rowsLabel: "Rubric",
      rows: ev.rubric.map(function (r) { return { k: ROW[r.k], t: r.t }; }), bullets: prev ? prev.bullets.slice() : [], ticks: prev ? Object.assign({}, prev.ticks) : {},
      ask: { ui: "mind.ask-push", text: "Ask Kurenai to push back", run: function (t) { ask({ concept: cid, mode: "push", typed: t, about: ev.case + " " + ev.q }); } },
      save: function (draft, ticks) {
        var r = M().saveJudgement(cid, draft, ticks); if (!r) return null;
        changed(c.lesson);
        var lad = M().ladder(cid), gone = leftOf(ev, ticks);
        return { lad: lad, t: r.reached ? c.name + " reaches Evaluate." : lad && lad.rungs[3] ? "Saved. " + c.name + " is at Evaluate." : "Saved.",
          p: gone.length ? "Still to add for Evaluate: " + gone.join(", ") + ". Edit it any time."
            : r.short ? "Evaluate counts once the judgement holds " + M().JUDGE_WORDS + " words or more of your own; edit it any time."
            : "A reason, the other side and a limit: that is what the rung asks for." };
      } }, o);
  }

  /* ================= a concept's next rung (invariant 137) ================= */
  var RUNG_WORD = { 1: "Explain it back", 2: "A new scenario", 3: "Judge a case" };
  /* rungCard(concept, { onDone, daily, onSkip }) → the one next rung and the way up it, or null when
     nothing is left to climb. On the concept's own card, and in the Daily 15 (`daily` names the
     concept and opens a scenario at once). */
  function rungCard(cid, o) {
    o = o || {};
    var c = M().concept(cid), n = M().nextRung(cid); if (!c || !n) return null;
    var l = n.lesson ? M().lesson(n.lesson) : null, own = M().routes(cid);
    var box = el("section", { class: "k-mind-next", "data-ui": "mind.next-rung", "data-rung": n.name, "data-via": n.via, "aria-label": "Next rung for " + c.name + ": " + n.name });
    var fin = function (r) { if (r !== "later" && o.onDone) o.onDone(r); };
    /* the Daily 15 names the rung and the concept above the card itself */
    function row(t, sub, btn, run, lead) {
      box.innerHTML = "";
      if (!o.daily) box.appendChild(el("span", { class: "k-kicker", text: "Next rung · " + n.name }));
      if (lead) box.appendChild(el("p", { class: "k-mind-read", text: lead }));
      box.appendChild(el("b", { class: "k-mind-next-t", text: t }));
      if (sub) box.appendChild(el("small", { class: "k-muted", text: sub }));
      var bs = [btn ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "mind.rung-go", text: btn, onclick: run }) : null,
        o.onSkip ? el("button", { type: "button", class: "k-btn", "data-ui": "mind.rung-skip", text: "Not today", onclick: o.onSkip }) : null].filter(Boolean);
      if (bs.length) box.appendChild(el("div", { class: o.daily ? "k-mind-thumb" : "k-mind-row" }, bs));
    }
    function open(page) { if (page != null) { var ui = M().ui(); ui.page = ui.page || {}; ui.page[l.id] = page; KOS.store.save(); } KOS.show("ref", { subject: SID, ref: l.id }); }
    function scenario(ans) {
      var it = own.apply[n.i], r = ans != null ? M().answerApply(cid, n.i, ans) : null;
      box.innerHTML = "";
      box.appendChild(KOS.mindTopic.askCard(it, { title: "A new scenario", chip: "Apply", answer: ans, pick: scenario,
        why: r ? { late: r.ok && !r.counts, text: r.ok ? (r.counts ? "Right. " : "Right, but after the answer was shown: it counts for Apply on another day. ") + r.why
          : "Not quite. " + r.why + " " + r.right } : null,
        foot: r ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "mind.rung-done", text: "Done ›", onclick: function () { fin("saved"); } }) : null }));
      if (r) { changed(c.lesson); announce(r.ok ? "Right." + (r.counts ? " " + c.name + " reaches Apply." : "") : "Not quite."); var b = box.querySelector("[data-ui='mind.rung-done']"); if (b) b.focus(); }
      else if (o.onSkip) box.appendChild(el("div", { class: "k-mind-thumb" }, [el("button", { type: "button", class: "k-btn", "data-ui": "mind.rung-skip", text: "Not today", onclick: o.onSkip })]));
    }
    if (n.wait) row("Enough scenarios for today.", "A miss shows the answer, so the next try counts from tomorrow.");
    else if (n.via === "checkpoint") row("The " + n.unit + " checkpoint asks for this one.", "It comes at the end of the unit.", "Open " + n.lesson, function () { open(); });
    else if (n.unread) row(n.lesson + " asks for this one.", l.title + ": read it first.", "Open " + n.lesson, function () { open(); });
    else if (n.via === "check") row("A scenario in " + n.lesson + "'s check.", "It counts at the first try, or on a later day than a miss.", "Open the check", function () { open(M().pages(n.lesson).map(function (p) { return p.kind; }).indexOf("check")); });
    else if (n.rung === 2) { if (o.daily) scenario(); else row("Use it somewhere new.", "One short scenario. It counts at the first try, or on a later day than a miss.", "Try it", function () { scenario(); var f = box.querySelector(".k-qz-opt"); if (f) f.focus(); }); }
    else if (n.via === "own" && n.rung === 1) row(own.explain.q, M().peek().explains[cid] ? "Saved, not there yet: more of the key points, in your own words." : "Three bullets, then tick the key points you covered.",
      M().peek().explains[cid] ? "Add to it" : "Write it", function () { explain(cid, { onDone: fin }); });
    else if (n.via === "own") { var had = (M().peek().climb[cid] || {}).judge, gone = had ? leftOf(own.evaluate, had.ticks) : [];
      row(own.evaluate.q, had ? "Saved, not there yet" + (gone.length ? ": still to add " + gone.join(", ") + "." : ": a little more in your own words.") : "A reason, the other side and a limit. No answer is the right one.",
        had ? "Add to it" : "Judge it", function () { judge(cid, { onDone: fin }); }, own.evaluate.case); }
    else if (n.rung === 1) row(l.prompt.q, n.lesson + "'s one prompt.", "Write it", function () { explain(n.lesson, { onDone: fin }); });
    else { var pos = !!M().latest(n.lesson);
      row(l.prompt.q, pos ? "You have a position. Add its strongest objection and your reply." : "A position, its strongest objection and your reply.", pos ? "Add the objection" : "Take a position",
        function () { position(n.lesson, { revise: pos, onDone: fin }); }); }
    return box;
  }

  /* ================= the position card (32h) ================= */
  function position(id, o) {
    o = o || {};
    var l = M().lesson(id); if (!l || l.kind !== "contested" || !l.prompt) return;
    var prev = M().latest(id);
    /* MI-04: the objection and reply carry forward from the version before, as the answer does */
    var st = { answer: prev ? prev.answer : null, conf: prev ? prev.conf : 70, reason: prev ? prev.reason : "",
      objection: prev && prev.objection ? prev.objection : "", reply: prev && prev.reply ? prev.reply : "", changed: "" };
    var sh = UI().sheet({ kicker: id + " · the one prompt · position", title: l.prompt.q, hook: "mind.position", body: [], foot: [] });
    var body = sh.box.querySelector(".k-mind-sheet-body"), foot = sh.box.querySelector(".k-dialog-foot");
    var take;
    function draw() {
      body.innerHTML = ""; foot.innerHTML = "";
      if (prev && o.revise) body.appendChild(el("div", { class: "k-mind-was" }, [UI().kind("position"), el("span", { text: "v" + prev.n + " · " + dmy(prev.at) + ": " + l.prompt.options[prev.answer] + " · " + prev.conf + "%" }), prev.reason ? el("small", { text: "\"" + prev.reason + "\"" }) : null].filter(Boolean)));
      body.appendChild(el("div", { class: "k-mind-opts", role: "radiogroup", "aria-label": "Where you stand" }, l.prompt.options.map(function (op, i) {
        return el("button", { type: "button", class: "k-mind-opt", role: "radio", "aria-checked": String(st.answer === i), "data-ui": "mind.position-option",
          onclick: function () { st.answer = i; draw(); var b = body.querySelectorAll(".k-mind-opt")[i]; if (b) b.focus(); } }, [op]);
      })));
      body.appendChild(UI().slider({ value: st.conf, onChange: function (v) { st.conf = v; } }));
      body.appendChild(el("label", { class: "k-mind-field" }, [el("span", { text: "One line of reason" }),
        field(st.reason, "• Bullets are fine", function (v) { st.reason = v; })]));
      if (prev && o.revise) body.appendChild(el("label", { class: "k-mind-field" }, [el("span", { text: "What changed my mind" }), field(st.changed, "• a dialogue, a lesson, a conversation", function (v) { st.changed = v; })]));
      var obj = el("details", { class: "k-mind-obj", "data-ui": "mind.objection" }, [
        el("summary", {}, [el("b", { text: "Strongest objection + your reply" }), el("small", { text: " optional · unlocks Evaluate" })]),
        el("p", { class: "k-muted", text: "Add the best case against your view and answer it. Skip it and the position still counts." }),
        el("label", { class: "k-mind-field" }, [el("span", { text: "The best case against you" }), field(st.objection, "•", function (v) { st.objection = v; })]),
        el("label", { class: "k-mind-field" }, [el("span", { text: "Your reply" }), field(st.reply, "•", function (v) { st.reply = v; })])
      ]);
      if (st.objection) obj.open = true;
      body.appendChild(obj);
      foot.appendChild(el("button", { type: "button", class: "k-btn", "data-ui": "mind.later", text: "Later", onclick: function () {
        M().park(id); changed(id); announce("Parked for a coming Daily 15."); sh.close(); if (o.onDone) o.onDone("later"); } }));
      foot.appendChild(el("button", { type: "button", class: "k-btn", text: "Ask Kurenai to push back",
        onclick: function () { ask({ lesson: id, concept: l.main, mode: "push", typed: st.answer != null ? l.prompt.options[st.answer] + (st.reason ? ": " + st.reason : "") : "" }); } }));
      take = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "mind.position-take", disabled: st.answer == null ? "" : null,
        title: st.answer == null ? "Pick where you stand first" : null, text: "Take this position", onclick: save });
      foot.appendChild(take);
    }
    function field(v, ph, set) {
      var t = el("textarea", { class: "k-mind-text", rows: "2", placeholder: ph, oninput: function () { set(t.value); } });
      t.value = v || ""; return t;
    }
    function save() {
      if (st.answer == null) return;
      var r = M().takePosition(id, st);
      if (!r) return;
      changed(id);
      var v = M().latest(id), lad = M().ladder(l.main);
      body.innerHTML = ""; foot.innerHTML = "";
      body.appendChild(el("div", { class: "k-mind-poscard", "data-ui": "mind.position-saved" }, [
        el("div", { class: "k-mind-poscard-h" }, [UI().kind("position"), el("span", { class: "k-mono", text: "v" + v.n + " · " + dmy(v.at) })]),
        el("b", { text: l.prompt.options[v.answer] + " · " + v.conf + "%" }),
        v.reason ? el("p", { class: "k-mind-read", text: "\"" + v.reason + "\"" }) : null,
        v.objection && v.reply ? el("p", { class: "k-muted", text: "With an objection answered, " + M().inText(M().concept(l.main)) + " reaches Evaluate." }) : null,
        lad ? UI().ladder(lad) : null,
        el("small", { class: "k-muted", text: "Comes back in about two weeks: \"Still true?\"" })
      ].filter(Boolean)));
      if (r.changedAnswer) body.appendChild(el("div", { class: "k-mind-milestone", "data-ui": "mind.changed-mind" }, [el("span", { class: "k-mind-emblem", lang: "ja", "aria-hidden": "true", text: "心" }),
        el("div", {}, [el("b", { text: "You changed your mind, for a reason." }), el("small", { class: "k-muted", text: "In your milestones. No reward: changing your mind for a reason is the point." })])]));
      announce(l.prompt.options[v.answer] + ", " + v.conf + " percent. Saved as version " + v.n + ".");
      foot.appendChild(el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Done", onclick: sh.close }));
      if (o.onDone) o.onDone("saved");
    }
    draw();
    return sh;
  }

  /* ================= a revisit (32l, 32ab) ================= */
  function revisitCard(id, o) {
    o = o || {};
    var p = M().position(id); if (!p) return null;
    var v = p.current, d = new Date(v.at);
    var card = el("section", { class: "k-card k-mind-revisit", "data-ui": "mind.revisit", "aria-label": "Revisit: " + p.q }, [
      el("div", { class: "k-mind-poscard-h" }, [UI().kind("position"), el("span", { class: "k-kicker", text: "Revisit · " + (["two weeks on", "two months on", "six months on"][(p.revisit && p.revisit.stage) || 0] || "again") }), el("span", { class: "k-mono", text: "v" + v.n + " · " + dmy(v.at) })]),
      el("p", { class: "k-mind-read" }, ["In " + MONTH[d.getMonth()] + " you said ", el("b", { text: p.options[v.answer].toLowerCase() }), v.reason ? ", because \"" + v.reason + "\"" : "", "."]),
      el("small", { class: "k-muted", text: "Confidence then " + v.conf + "%" }),
      el("b", { class: "k-mind-still", text: "Still true?" }),
      el("div", { class: "k-mind-three", role: "group", "aria-label": "Still true?" }, [
        big("Keep", "as it is", function () {
          var raw = KOS.store.state.mind && KOS.store.state.mind.positions && KOS.store.state.mind.positions[id];
          var prev = raw ? { revisit: raw.revisit ? Object.assign({}, raw.revisit) : null, retiredAt: raw.retiredAt || null, kept: raw.kept ? Object.assign({}, raw.kept) : null } : null;
          M().keepPosition(id); announce("Kept.");
          KOS.ui.toast("Position kept.", false, { label: "Undo", run: function () {
            var r = KOS.store.state.mind && KOS.store.state.mind.positions && KOS.store.state.mind.positions[id];
            if (r && prev) { r.revisit = prev.revisit; r.retiredAt = prev.retiredAt; r.kept = prev.kept; KOS.store.save(); KOS.rerender(); }
          } });
          if (o.onDone) o.onDone("kept");
        }),
        big("Revise", "a new version", function () { position(id, { revise: true, onDone: function (r) { if (r === "saved" && o.onDone) o.onDone("revised"); } }); }),
        big("Retire", "no longer mine", function () {
          var raw = KOS.store.state.mind && KOS.store.state.mind.positions && KOS.store.state.mind.positions[id];
          var prev = raw ? { revisit: raw.revisit ? Object.assign({}, raw.revisit) : null, retiredAt: raw.retiredAt || null, kept: raw.kept ? Object.assign({}, raw.kept) : null } : null;
          M().retirePosition(id); announce("Retired. It stays in your history.");
          KOS.ui.toast("Position retired.", false, { label: "Undo", run: function () {
            var r = KOS.store.state.mind && KOS.store.state.mind.positions && KOS.store.state.mind.positions[id];
            if (r && prev) { r.revisit = prev.revisit; r.retiredAt = prev.retiredAt; r.kept = prev.kept; KOS.store.save(); KOS.rerender(); }
          } });
          if (o.onDone) o.onDone("retired");
        })
      ]),
      el("small", { class: "k-muted", text: "Revise keeps the old version; nothing is overwritten." })
    ]);
    function big(t, sub, fn) { return el("button", { type: "button", class: "k-mind-big", onclick: fn }, [el("b", { text: t }), el("small", { text: sub })]); }
    return card;
  }

  /* ================= the dialogue (32i–32j) ================= */
  function dialogue(id, o) {
    o = o || {};
    var l = M().lesson(id), tree = o.tree || (l && l.dialogue); if (!tree) return null;
    var ui = M().ui(); ui.tree = ui.tree && typeof ui.tree === "object" ? ui.tree : {};
    var place = ui.tree[tree.id] || {};
    var box = el("div", { class: "k-mind-dlg", "data-ui": "mind.dialogue-wrap" });
    function run(fresh) {
      box.innerHTML = "";
      var start = fresh ? {} : place;
      box.appendChild(UI().scene(tree, { at: start.at, path: start.path, bg: o.bg,
        onTurn: function (s) { ui.tree[tree.id] = place = s; KOS.store.save(); },
        onEnd: function (sum, path) {
          delete ui.tree[tree.id]; place = {}; KOS.store.save();
          if (!path.length || !String(sum || "").trim()) {
            box.appendChild(el("section", { class: "k-card k-mind-summary", "data-ui": "mind.dialogue-summary", "aria-label": "The line you took" }, [
              el("span", { class: "k-kicker", text: "The line you took · 0 turns" }),
              el("p", { class: "k-mind-read", text: "Nothing to sum up yet." }),
              el("div", { class: "k-mind-row" }, [el("button", { type: "button", class: "k-btn", text: "Run it again", onclick: function () { run(true); } })]),
              el("small", { class: "k-muted", text: "Kurenai discusses; she does not grade." })
            ]));
            if (o.onEnd) o.onEnd("");
            return;
          }
          var concepts = (l && (l.concepts || [])) || [];
          var dSaved = false;   /* MI-91, as above */
          var saveBtn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "mind.dialogue-save", text: "≋ Save to Journal",
            onclick: function () {
              if (!String(sum || "").trim()) return;
              if (dSaved) { KOS.show("mind", { page: "journal" }); return; }
              dSaved = true;
              KOS.mindJournal.add({ kind: "reflection", title: "Dialogue: " + tree.title, text: sum, concepts: concepts.slice(0, 3), lesson: id, src: { kind: "dialogue", ref: tree.id } }, function (err) {
                if (err) { dSaved = false; KOS.ui.toast("Couldn't save to the Journal on this device.", true); return; }
                saveBtn.textContent = "In your Journal ›";
                announce("Saved to your Journal as a Reflection.");
              });
            } });
          box.appendChild(el("section", { class: "k-card k-mind-summary", "data-ui": "mind.dialogue-summary", "aria-label": "The line you took" }, [
            el("span", { class: "k-kicker", text: "The line you took · " + path.length + (path.length === 1 ? " turn" : " turns") }),
            el("p", { class: "k-mind-read", text: sum }),
            el("div", { class: "k-mind-chips" }, concepts.slice(0, 3).map(function (cid) { var c = M().concept(cid); return c ? el("span", { class: "k-chip", text: c.name }) : null; }).filter(Boolean)),
            el("div", { class: "k-mind-row" }, [saveBtn, el("button", { type: "button", class: "k-btn", text: "Run it again", onclick: function () { run(true); } })]),
            el("small", { class: "k-muted", text: "Kurenai discusses; she does not grade." })
          ]));
          announce("Summary: " + sum);
          if (o.onEnd) o.onEnd(sum);
        } }));
    }
    run(false);
    return box;
  }

  /* ================= Ask Kurenai (32m; invariant 140) ================= */
  var MODES = [
    ["socratic", "Socratic", "Asks only questions; the answer only if you ask"],
    ["differently", "Explain it differently", "Simpler or more concrete, then one check question"],
    ["push", "Push back", "The strongest case against your view: a steelman"],
    ["mine", "Make it mine", "Examples from what you allow: a subject, a title, your story"]
  ];
  var SYSTEM = {
    socratic: "Reply ONLY with one to three short questions that help the learner think the idea through. Do not give the answer unless they ask for it directly.",
    differently: "Explain the idea again more simply or more concretely, in at most 120 words, then ask ONE short check question.",
    push: "Give the strongest case against the learner's view: a steelman, in at most 140 words. End with one question that the learner would need to answer. Never say who is right.",
    mine: "Give two short, concrete examples of the idea drawn from what the learner allows below (their subjects, a title, their story). At most 140 words.",
    check: "Read the learner's explain-back and say, in at most 100 words, which of the listed key points it covers and which it leaves out. Be kind and specific. You SUGGEST; the learner ticks."
  };
  var BASE = "You are Kurenai, the study companion inside KurenaiOS, talking to a sixth-form student studying psychology and philosophy for curiosity. British English, plain prose, no markdown, no lists. You discuss; you never grade, mark or set progress.";
  function ask(ctx) {
    ctx = ctx || {};
    var l = ctx.lesson ? M().lesson(ctx.lesson) : null, c = ctx.concept ? M().concept(ctx.concept) : (l && l.main ? M().concept(l.main) : null);
    var mode = ctx.mode || null;
    var ex = M().peek().explains[ctx.lesson || ""], pos = ctx.lesson ? M().latest(ctx.lesson) : null;
    var extras = { explain: !!(ctx.extras && ctx.extras.explain), position: false, entry: null };
    var typed = ctx.typed || "";
    var sh = UI().sheet({ kicker: "Ask Kurenai", title: c ? "About " + (l ? l.id + " · " : "") + M().inText(c) : "Ask Kurenai", hook: "mind.ask", body: [], foot: [], scrimCloses: false });
    var body = sh.box.querySelector(".k-mind-sheet-body"), foot = sh.box.querySelector(".k-dialog-foot");
    var req = null;
    function pickMode() {
      body.innerHTML = ""; foot.innerHTML = "";
      body.appendChild(el("div", { class: "k-mind-modes", role: "radiogroup", "aria-label": "Mode" }, MODES.map(function (m) {
        return el("button", { type: "button", class: "k-mind-mode", role: "radio", "aria-checked": String(mode === m[0]), "data-ui": "mind.ask-mode",
          onclick: function () { mode = m[0]; pickMode(); } }, [el("b", { text: m[1] }), el("small", { text: m[2] })]);
      })));
      body.appendChild(el("label", { class: "k-mind-field" }, [el("span", { text: "Your question or view (optional)" }), (function () {
        var t = el("textarea", { class: "k-mind-text", rows: "2", placeholder: "Isn't a rebuilt memory still basically true?", oninput: function () { typed = t.value; } });
        t.value = typed; return t; })()]));
      body.appendChild(el("p", { class: "k-muted", text: "Four fixed prompts. Nothing has been sent." }));
      foot.appendChild(el("button", { type: "button", class: "k-btn", text: "Cancel", onclick: sh.close }));
      foot.appendChild(el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", disabled: mode ? null : "", text: "Next · what is sent", onclick: whatIsSent }));
    }
    function payload() {
      var parts = [];
      parts.push("Mode: " + (MODES.filter(function (m) { return m[0] === mode; })[0] || ["", "Check my explain-back"])[1]);
      if (c) parts.push("Concept: " + c.name + " — " + c.gist + (c.keyPoints && mode === "check" ? "\nKey points: " + c.keyPoints.join("; ") : ""));
      if (l) parts.push("Lesson: " + l.id + " " + l.title);
      if (ctx.about) parts.push("The case they are judging: " + ctx.about);
      if (typed.trim()) parts.push("The learner asks or says: \"" + typed.trim() + "\"");
      if (extras.explain && ex) parts.push("Their explain-back: " + ex.bullets.join(" / "));
      if (extras.position && pos) parts.push("Their position: " + l.prompt.options[pos.answer] + ", " + pos.conf + "% — " + (pos.reason || ""));
      if (extras.entry) parts.push("A Journal entry they added: " + extras.entry.title + (extras.entry.text && extras.entry.text !== extras.entry.title ? " — " + extras.entry.text : ""));
      return parts.join("\n");
    }
    function whatIsSent() {
      body.innerHTML = ""; foot.innerHTML = "";
      body.appendChild(el("p", { text: "This goes to Kurenai once, when you press Send. Journal entries never go unless you add one by hand." }));
      var fixed = [["Mode", (MODES.filter(function (m) { return m[0] === mode; })[0] || ["", "Check my explain-back"])[1] + " · a fixed prompt"]];
      if (c) fixed.push(["The concept and the lesson", c.name + (l ? " · " + l.id : "")]);
      if (ctx.about) fixed.push(["The case", ctx.about]);
      if (typed.trim()) fixed.push(["Your typed words", "\"" + typed.trim() + "\""]);
      body.appendChild(el("ul", { class: "k-mind-sent", "data-ui": "mind.what-is-sent" }, fixed.map(function (f) { return el("li", {}, [el("b", { text: f[0] }), el("span", { text: f[1] })]); })));
      body.appendChild(el("h3", { class: "k-kicker", text: "Extras · tick to include" }));
      var xs = el("div", { class: "k-mind-ticks" });
      if (ex) xs.appendChild(tick("Your explain-back for this lesson", ex.bullets.length + (ex.bullets.length === 1 ? " bullet" : " bullets"), "explain"));
      if (pos) xs.appendChild(tick("Your position here", "v" + pos.n + " · " + pos.conf + "% · its reason line", "position"));
      var entries = KOS.mindJournal.list().slice(0, 30);
      if (entries.length) {
        var sel = el("select", { class: "k-mind-select", "aria-label": "Add a Journal entry by hand", onchange: function () { extras.entry = KOS.mindJournal.get(sel.value) || null; count(); } }, [el("option", { value: "", text: "+ Add a Journal entry by hand" })]
          .concat(entries.map(function (e) { var t = KOS.mindPages && KOS.mindPages.entryTitle ? KOS.mindPages.entryTitle(e, 60) : e.title.slice(0, 60); return el("option", { value: e.id, text: KOS.mindJournal.LABEL[e.kind] + " · " + t }); })));
        xs.appendChild(sel);
      }
      if (!xs.children.length) xs.appendChild(el("p", { class: "k-muted", text: "No extras to add yet." }));
      body.appendChild(xs);
      var wc = el("p", { class: "k-muted", "aria-live": "polite" });
      var exactPre = el("pre", { class: "k-mind-payload-pre", "data-ui": "mind.ask-payload" });
      body.appendChild(wc);
      body.appendChild(el("details", { class: "k-mind-payload", "data-ui": "mind.ask-exact" }, [
        el("summary", { class: "k-link", text: "Show the exact text" }), exactPre
      ]));
      function count() {
        var txt = payload(), n = (BASE + " " + txt).split(/\s+/).length;
        wc.textContent = "About " + Math.round(n / 10) * 10 + " words · one request";
        exactPre.textContent = txt;
      }
      function tick(t, sub, key) {
        var cb = el("input", { type: "checkbox", class: "k-box", onchange: function () { extras[key] = cb.checked; count(); } });
        cb.checked = !!extras[key];
        return el("label", { class: "k-mind-tick" }, [cb, el("span", {}, [t, el("small", { text: " " + sub })])]);
      }
      count();
      var cancel = el("button", { type: "button", class: "k-btn", text: "Cancel", onclick: sh.close });
      foot.appendChild(el("button", { type: "button", class: "k-btn", text: "‹ Mode", onclick: pickMode }));
      foot.appendChild(cancel);
      foot.appendChild(el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "mind.ask-send", text: "Send", onclick: send }));
      setTimeout(function () { cancel.focus(); }, 20);
    }
    function send() {
      var text = payload();
      if (navigator.onLine === false) {
        var ui = M().ui(); ui.askQueue = Array.isArray(ui.askQueue) ? ui.askQueue : [];
        ui.askQueue.push({ at: Date.now(), lesson: ctx.lesson || null, concept: c ? c.id : null, mode: mode, typed: typed });
        KOS.store.save();
        body.innerHTML = ""; foot.innerHTML = "";
        body.appendChild(el("p", { class: "k-mind-offline", role: "status", text: "Offline. Saved on the Mind desk to ask when you're online — you will see \"What is sent\" again before it goes." }));
        foot.appendChild(el("button", { type: "button", class: "k-btn k-btn--primary", text: "Done", onclick: sh.close }));
        announce("Queued until you're online.");
        return;
      }
      if (typeof ctx.queueIndex === "number") {
        var aq = M().ui().askQueue;
        if (Array.isArray(aq) && aq[ctx.queueIndex]) { aq.splice(ctx.queueIndex, 1); ctx.queueIndex = null; KOS.store.save(); }
      }
      body.innerHTML = ""; foot.innerHTML = "";
      body.appendChild(el("p", { class: "k-muted", role: "status", text: "Kurenai is thinking…" }));
      announce("Sending one request.");
      foot.appendChild(el("button", { type: "button", class: "k-btn", text: "Cancel", onclick: function () { if (req && KOS.ai.cancel) KOS.ai.cancel(req); req = null; sh.close(); } }));
      if (!KOS.ai || !KOS.ai.chat) { fail({ kind: "config" }); return; }
      req = KOS.ai.chat("tutor", { system: BASE + " " + (SYSTEM[mode] || SYSTEM.socratic), messages: [{ role: "user", content: text }], temperature: 0.6, maxTokens: 600 }, function (err, res) {
        if (!req) return;
        req = null;
        if (err || !res || !res.text) { fail(err); return; }
        reply(String(res.text).trim());
      });
    }
    function fail(err) {
      body.innerHTML = ""; foot.innerHTML = "";
      var why = err && (err.kind === "config" || err.kind === "auth") ? "Set up Kurenai in the Assistant's settings to use this. The authored dialogue works without her." : "Kurenai could not answer. Nothing was saved.";
      body.appendChild(el("p", { class: "k-mind-err", role: "alert", text: why }));
      foot.appendChild(el("button", { type: "button", class: "k-btn", text: "Close", onclick: sh.close }));
      foot.appendChild(el("button", { type: "button", class: "k-btn k-btn--primary", text: "Try again", onclick: send }));
    }
    function reply(t) {
      body.innerHTML = ""; foot.innerHTML = "";
      if (typed.trim()) body.appendChild(el("p", { class: "k-mind-you", text: typed.trim() }));
      body.appendChild(el("div", { class: "k-mind-reply", "data-ui": "mind.ask-reply" }, [UI().avatar("kurenai", "thinking"), el("p", { class: "k-mind-read", text: t })]));
      body.appendChild(el("small", { class: "k-muted", text: (MODES.filter(function (m) { return m[0] === mode; })[0] || ["", "A second look"])[1] + " · nothing here sets mastery" }));
      announce("Reply from Kurenai.");
      /* December audit MI-91: el() binds onclick with addEventListener, so a
         later `save.onclick =` ADDED a second handler and the first saved
         again; once saved, the one handler only opens the Journal */
      var saved = false;
      var save = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "mind.ask-save", text: "≋ Save to Journal",
        onclick: function () {
          if (saved) { sh.close(); KOS.show("mind", { page: "journal" }); return; }
          saved = true;
          KOS.mindJournal.add({ kind: "reflection", title: (MODES.filter(function (m) { return m[0] === mode; })[0] || ["", "Kurenai"])[1] + (c ? " on " + M().inText(c) : ""),
            text: (typed.trim() ? "Q: " + typed.trim() + "\n\n" : "") + t, concepts: c ? [c.id] : [], lesson: ctx.lesson || null, src: { kind: "kurenai", ref: mode } }, function (err) {
            if (err) { saved = false; KOS.ui.toast("Couldn't save to the Journal on this device.", true); return; }
            save.textContent = "In your Journal ›";
            announce("Saved to your Journal.");
          });
        } });
      foot.appendChild(el("small", { class: "k-muted", text: "Not saved unless you choose" }));
      foot.appendChild(el("button", { type: "button", class: "k-btn", text: "Ask a follow-up", onclick: function () { typed = ""; pickMode(); } }));
      foot.appendChild(save);
    }
    if (mode) whatIsSent(); else pickMode();
    return sh;
  }

  /* ================= quick capture (32o) ================= */
  function capture(o) {
    o = o || {};
    var editing = o.entry || null;
    var kindOf = editing ? editing.kind : (o.kind || "insight"), text = editing ? (editing.text || editing.title || "") : "";
    var selectedConcepts = editing ? (editing.concepts || []).slice() : (o.concepts || []).slice();
    var initKind = kindOf, initText = text, initSrc = editing ? (editing.source || "") : "", initConcepts = selectedConcepts.slice();
    var area = el("textarea", { class: "k-mind-text", rows: "3", "aria-label": "What to capture", placeholder: "Why do sequels feel worse even when they're the same quality?",
      oninput: function () { text = area.value; done.disabled = !text.trim(); } });
    area.value = text;
    var done = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "mind.capture-done", disabled: text.trim() ? null : "", text: editing ? "Save" : "Done", onclick: save });
    var bqIn = !editing && o.offerBq ? el("input", { type: "checkbox", "data-ui": "mind.capture-bq" }) : null;
    var bqRow = bqIn ? el("label", { class: "k-mind-tick" }, [bqIn, el("span", { text: "Make it the Big Question" })]) : null;
    var kinds = el("div", { class: "k-mind-kinds", role: "radiogroup", "aria-label": "Kind" });
    var src = el("input", { type: "text", class: "k-mind-input", placeholder: "Who said it, and where (optional)", "aria-label": "Source" });
    src.value = initSrc;
    var srcRow = el("label", { class: "k-mind-field", "data-ui": "mind.capture-source" }, [el("span", { text: "Source, for a quote" }), src]);
    function drawKinds() {
      kinds.innerHTML = "";
      ["insight", "quote", "question", "reflection"].forEach(function (k) {
        kinds.appendChild(el("button", { type: "button", class: "k-mind-kindpick", role: "radio", "aria-checked": String(kindOf === k), onclick: function () { kindOf = k; drawKinds(); } }, [UI().kind(k)]));
      });
      if (bqRow) bqRow.hidden = kindOf !== "question";
      srcRow.hidden = kindOf !== "quote";
    }
    drawKinds();
    var allConcepts = M().metConcepts().slice();
    selectedConcepts.forEach(function (cid) { if (allConcepts.indexOf(cid) < 0 && M().concept(cid)) allConcepts.push(cid); });
    var conceptWrap = el("div", { class: "k-mind-field", "data-ui": "mind.capture-concepts" });
    function drawConcepts() {
      conceptWrap.innerHTML = "";
      if (!allConcepts.length) { conceptWrap.hidden = true; return; }
      conceptWrap.hidden = false;
      conceptWrap.appendChild(el("span", { text: "Concepts (optional)" }));
      conceptWrap.appendChild(el("div", { class: "k-mind-kinds", role: "group", "aria-label": "Concepts" }, allConcepts.map(function (cid) {
        var c = M().concept(cid), on = selectedConcepts.indexOf(cid) >= 0;
        return el("button", { type: "button", class: "k-mind-kindpick", "aria-pressed": String(on), onclick: function () {
          var idx = selectedConcepts.indexOf(cid);
          if (idx >= 0) selectedConcepts.splice(idx, 1); else selectedConcepts.push(cid);
          drawConcepts();
        } }, [c ? c.name : cid]);
      })));
    }
    drawConcepts();
    var sh = UI().sheet({ kicker: "Mind · Journal", title: editing ? "Edit entry" : "Quick capture", hook: "mind.capture", body: [kinds, area, bqRow, srcRow, conceptWrap,
      el("small", { class: "k-muted", text: "Private: only you read it." })].filter(Boolean), foot: [done], initialFocus: area, scrimCloses: false,
      onClose: null, unsaved: function () { return isDirty() && !saved; } });
    var origClose = sh.overlay.close;
    function isDirty() {
      if (editing) return text !== initText || kindOf !== initKind || (kindOf === "quote" ? src.value : "") !== (initKind === "quote" ? initSrc : "") || selectedConcepts.join(",") !== initConcepts.join(",");
      return !!text.trim();
    }
    sh.overlay.close = function () {
      /* ✕ asks here too; `discarded` = the dialog already asked (49a) */
      if (isDirty() && !saved && !sh.overlay.discarded) { KOS.ui.confirm({ title: "Discard this?", body: editing ? "Your changes haven't been saved." : "It hasn't been saved.", confirm: "Discard", danger: true }, function () { saved = true; origClose(); }); return; }
      origClose();
    };
    var saved = false;
    function save() {
      if (!text.trim()) return;
      if (editing) {
        KOS.mindJournal.put(Object.assign({}, editing, { kind: kindOf, title: text.trim().split("\n")[0].slice(0, 120), text: text,
          source: kindOf === "quote" ? src.value : "", concepts: selectedConcepts.slice() }), function (err, entry) {
          if (err) { KOS.ui.toast("Couldn't save it on this device.", true); return; }
          saved = true; origClose();
          KOS.ui.toast("Entry updated.");
          announce("Entry updated.");
          if (o.onDone) o.onDone(entry, false);
        });
        return;
      }
      KOS.mindJournal.add({ kind: kindOf, text: text, source: kindOf === "quote" ? src.value : "", concepts: selectedConcepts.slice(), lesson: o.lesson || null, src: { kind: "capture", ref: null } }, function (err, entry) {
        if (err) { KOS.ui.toast("Couldn't save it on this device.", true); return; }
        saved = true; origClose();
        var asBq = !!(bqIn && kindOf === "question" && bqIn.checked && entry && KOS.mind && KOS.mind.setBq);
        if (asBq) {
          KOS.mind.setBq(entry.title, entry.id);
          KOS.ui.toast("Captured as a Question · set as this week's Big Question.");
          announce("This week's Big Question is set.");
        } else {
          KOS.ui.toast("Captured as a" + (kindOf === "insight" ? "n " : " ") + KOS.mindJournal.LABEL[kindOf] + ". It waits in your Journal.");
          announce("Captured as a" + (kindOf === "insight" ? "n " : " ") + KOS.mindJournal.LABEL[kindOf] + ".");
        }
        if (o.onDone) o.onDone(entry, asBq);
      });
    }
    return sh;
  }

  KOS.mindRun = { explain: explain, judge: judge, rungCard: rungCard, RUNG_WORD: RUNG_WORD, position: position, revisitCard: revisitCard, dialogue: dialogue, ask: ask, capture: capture, MODES: MODES };
})();

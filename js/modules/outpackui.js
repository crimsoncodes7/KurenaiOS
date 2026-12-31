/* Kurenai OS — modules/outpackui.js · KOS.outUI
   ASK CLAUDE OR GEMINI, the dialog (invariant 170; the engine is
   core/outpack.js). Two pages in one dialog:

     Copy it out      your own words, what goes in the copy (each part
                      with its size, off with a tick), Copy, Preview
     Bring it back    paste the reply → its summary and advice, then every
                      change with a tick and its reason; Apply; Undo all

     ask(kind, arg, {onDone})   a pack of KOS.outPack
     hand(cfg)                  the same dialog for a piece with a reply of
                                its own (a Creatives critique):
       {title, mark, sub, sections, always, build(on, words), files: [node],
        read(text) → {ok, errors, warnings, nodes, action}, store(cb),
        words, hook}
   Nothing is sent from here. Nothing changes until Apply is pressed.      */
(function () {
  "use strict";
  var KOS = window.KOS, el = KOS.ui.el, O = KOS.outPack;
  var SITES = [["Open Claude", "https://claude.ai/new"], ["Open Gemini", "https://gemini.google.com/app"]];
  var RECENT = 36 * 3600000;
  /* a reply pasted and not used yet, by question: closing the dialog (or
     Escape) never loses it while the app stays open */
  var drafts = {};

  function btn(text, cls, fn, hook, more) {
    return el("button", Object.assign({ type: "button", class: "k-btn" + (cls ? " " + cls : ""), "data-ui": hook || null, "data-intent": /primary/.test(cls || "") ? "primary" : null, text: text, onclick: fn }, more || {}));
  }
  function muted(t, cls) { return el("span", { class: "k-out-muted" + (cls ? " " + cls : ""), text: t }); }
  function pretty(d) { var p = d.split("-"); return new Date(+p[0], +p[1] - 1, +p[2], 12).toLocaleDateString("en-GB", { day: "numeric", month: "short" }); }
  function copyText(text, done, failed) {
    function old() {
      var ta = el("textarea", { class: "k-out-ghost", "aria-hidden": "true", tabindex: "-1" }), ok = false;
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      ta.remove();
      (ok ? done : failed)();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, old); else old();
  }
  function step(n, title, kids) {
    return el("section", { class: "k-out-step", "aria-label": title }, [el("span", { class: "k-out-n", "aria-hidden": "true", text: String(n) }),
      el("div", { class: "k-out-stepbody" }, [el("h3", { class: "k-out-h", text: title })].concat(kids).filter(Boolean))]);
  }

  function hand(cfg) {
    var kept = cfg.keep && drafts[cfg.keep] || {}, tab = kept.reply ? "back" : cfg.start || "copy", on = {}, words = kept.words || "", reply = kept.reply || "", closed = false, live = null, shown = false;
    var title = el("h2", { class: "k-dialog-title", "data-ui": "ui.dialog-title", text: cfg.title });
    var tabsHost = el("div", { class: "k-out-tabs" }), body = el("div", { class: "k-dialog-body k-out-body" }), foot = el("div", { class: "k-dialog-foot" });
    var overlay = el("div", { class: "k-dialog-overlay" }, [el("div", { class: "k-dialog k-out", role: "dialog", "data-ui": "ui.dialog out.dialog" + (cfg.hook ? " " + cfg.hook : "") }, [
      el("div", { class: "k-dialog-head", "data-ui": "ui.dialog-head" }, [el("span", { class: "k-dialog-mark", lang: "ja", "aria-hidden": "true", text: cfg.mark || "問" }),
        el("div", { class: "k-out-titles" }, [title, cfg.sub ? muted(cfg.sub) : null].filter(Boolean)),
        el("button", { type: "button", class: "k-iconbtn", "data-ui": "ui.dialog-close", "aria-label": "Close", text: "✕", onclick: function () { overlay.close(); } })]),
      tabsHost, body, foot])]);
    overlay.close = function () { if (closed) return; closed = true; if (cfg.keep) { if (reply.trim() || words.trim()) drafts[cfg.keep] = { reply: reply, words: words }; else delete drafts[cfg.keep]; } overlay.remove(); if (cfg.onDone) cfg.onDone(); };
    (cfg.sections || []).forEach(function (s) { on[s.id] = s.on; });

    function setFoot(list) { foot.textContent = ""; foot.appendChild(el("span")); list.filter(Boolean).forEach(function (b) { foot.appendChild(b); }); }
    function draw(focus) {
      tabsHost.textContent = "";
      var t = [["copy", "1 · Copy it out"], ["back", "2 · Bring the answer back"]].concat(cfg.earlier && cfg.earlier().length ? [["earlier", "Earlier"]] : []);
      tabsHost.appendChild(KOS.ui.tabs(t.map(function (x) { return { label: x[1], active: tab === x[0], onSelect: function () { if (tab !== x[0]) { tab = x[0]; draw(true); } } }; }), { variant: "card", label: "Steps" }));
      body.textContent = "";
      if (tab === "copy") drawCopy(); else if (tab === "back") drawBack(focus); else drawEarlier();
      if (focus) { var h = tabsHost.querySelector("[aria-selected='true'], [aria-current], [aria-pressed='true']"); if (h && tab !== "back") h.focus(); }
    }

    /* ---------------- 1 · copy it out ---------------- */
    function drawCopy() {
      var pre = el("pre", { class: "k-out-pre", "data-ui": "out.preview", tabindex: "0", "aria-label": "The whole copy", hidden: shown ? null : "" });
      var size = muted("", "k-out-size"), copyB, n = 1;
      size.setAttribute("data-ui", "out.size");
      pre.addEventListener("copy", function () { if (cfg.copied) cfg.copied(); });   // selected and copied by hand
      function paint() {
        var text = cfg.build(on, words);
        size.textContent = "One copy · " + text.length.toLocaleString("en-GB") + " characters";
        pre.textContent = text;
        if (copyB) copyB.textContent = "Copy";
        return text;
      }
      if (cfg.words !== false) {
        var ta = el("textarea", { class: "k-input", rows: "2", maxlength: "1500", "aria-label": "Anything it should know", "data-ui": "out.words",
          placeholder: cfg.wordsHint || "Optional: what matters most to you, or what to leave alone", oninput: function () { words = ta.value; paint(); } });
        ta.value = words;
        body.appendChild(step(n++, "Say anything it should know", [ta]));
      }
      var list = (cfg.sections || []).filter(function (s) { return !s.always; }), fixed = (cfg.sections || []).filter(function (s) { return s.always; });
      var ticks = list.map(function (s) {
        var c = el("input", { type: "checkbox", class: "k-box", "data-ui": "out.part", "data-part": s.id });
        c.checked = !!on[s.id];
        c.addEventListener("change", function () { on[s.id] = c.checked; paint(); });
        return el("label", { class: "k-out-part" }, [c, el("span", { class: "k-out-parttxt" }, [el("b", { text: s.label }), muted(s.note || "")])]);
      });
      body.appendChild(step(n++, "Choose what goes in", [
        fixed.length ? el("p", { class: "k-out-p", "data-ui": "out.always", text: "Always in: " + fixed.map(function (s) { return s.label.charAt(0).toLowerCase() + s.label.slice(1); }).join(", ") + "." }) : null,
        ticks.length ? el("div", { class: "k-out-parts" }, ticks) : null,
        cfg.missing && cfg.missing.length ? el("p", { class: "k-out-p", text: "Could not be read, so left out: " + cfg.missing.join(", ") + "." }) : null
      ]));
      copyB = btn("Copy", "k-btn--primary", function () {
        var text = paint();
        copyText(text, function () { copyB.textContent = "✓ Copied"; if (cfg.copied) cfg.copied(); KOS.a11y.announce("Copied. Paste it into Claude or Gemini."); },
          function () { shown = true; pre.hidden = false; if (cfg.shown) cfg.shown(); more.textContent = "Hide"; pre.focus(); KOS.ui.toast("The copy was refused here. Select the text and copy it by hand.", true); });
      }, "out.copy");
      var more = btn(shown ? "Hide" : "Preview", "", function () { shown = !shown; pre.hidden = !shown; if (shown && cfg.shown) cfg.shown(); more.textContent = shown ? "Hide" : "Preview"; more.setAttribute("aria-expanded", shown ? "true" : "false"); }, "out.preview-toggle", { "aria-expanded": shown ? "true" : "false" });
      body.appendChild(step(n++, "Copy, then paste it into Claude or Gemini", [
        el("div", { class: "k-out-row" }, [copyB, more].concat(SITES.map(function (s) { return el("a", { class: "k-btn", href: s[1], target: "_blank", rel: "noopener noreferrer", text: s[0] + " ↗" }); }), [size])), pre
      ].concat(cfg.files || [])));
      body.appendChild(el("p", { class: "k-out-note", "data-ui": "out.not-sent", text: cfg.notSent || "The app sends nothing: this leaves only when you paste it. Money, your Journal, your Practice Log and your sign-ins are never in it." }));
      paint();
      setFoot([btn("Close", "", function () { overlay.close(); }), btn("I have the answer ›", "", function () { tab = "back"; draw(true); }, "out.next")]);
    }

    /* ---------------- 2 · bring the answer back ---------------- */
    function drawBack(focus) {
      var chip = el("span", { class: "k-chip", "data-tone": "muted", role: "status", "data-ui": "out.status", text: "Waiting for a reply" });
      var ta = el("textarea", { class: "k-input k-out-paste", rows: "4", "aria-label": "The whole reply", "data-ui": "out.paste", placeholder: "Paste the whole reply here, with the ```json block at its end" });
      ta.value = reply;
      var found = el("div", { class: "k-out-found", "data-ui": "out.found" });
      var act = btn(cfg.verb || "Apply", "k-btn--primary", function () { if (live && live.commit) live.commit(finish); }, "out.apply", { disabled: "" });
      function count() { var n = live && live.count ? live.count() : null; act.textContent = live && live.label ? live.label(n) : cfg.verb || "Apply"; act.disabled = !live || !live.ok; }
      function read() {
        reply = ta.value; found.textContent = ""; live = null;
        if (!reply.trim()) { chip.textContent = "Waiting for a reply"; chip.setAttribute("data-tone", "muted"); count(); return; }
        var r;
        try { r = cfg.read(reply, count); } catch (e) { if (window.console) console.warn("[outpack] read", e); r = { ok: false, errors: ["The reply could not be read."] }; }
        if (!r.ok) {
          chip.textContent = "! Can't use this"; chip.setAttribute("data-tone", "amber");
          found.appendChild(el("div", { class: "k-out-bad", "data-ui": "out.bad" }, [el("b", { text: "Nothing has changed." }), el("ul", {}, r.errors.map(function (e) { return el("li", { text: e }); }))]));
          count(); return;
        }
        chip.textContent = "✓ Read"; chip.setAttribute("data-tone", "green");
        r.warnings.forEach(function (w) { found.appendChild(el("p", { class: "k-out-p", text: w })); });
        r.nodes.forEach(function (nd) { found.appendChild(nd); });
        live = r; count();
      }
      ta.addEventListener("input", read);
      var pasteB = navigator.clipboard && navigator.clipboard.readText ? btn("Paste", "k-btn--sm", function () {
        navigator.clipboard.readText().then(function (t) { if (closed) return; ta.value = t; read(); }, function () { ta.focus(); KOS.ui.toast("Paste it into the box by hand here."); });
      }, "out.paste-btn") : null;
      body.appendChild(el("div", { class: "k-out-row" }, [el("h3", { class: "k-out-h", text: "The whole reply" }), chip, el("span", { class: "k-out-grow" }), pasteB].filter(Boolean)));
      body.appendChild(ta); body.appendChild(found);
      setFoot([btn("Close", "", function () { overlay.close(); }), act]);
      read();
      if (focus) ta.focus();
    }
    /* what was made, with its one Undo */
    function finish(res) {
      reply = ""; words = ""; body.textContent = ""; tabsHost.textContent = "";
      res.nodes.forEach(function (n) { body.appendChild(n); });
      var done = btn("Done", "k-btn--primary", function () { overlay.close(); }, "out.done");
      setFoot([res.undo ? btn("Undo all", "", function () { var u = res.undo(); body.textContent = ""; body.appendChild(el("h3", { class: "k-out-h", role: "status", "data-ui": "out.undone", text: u.line })); u.nodes.forEach(function (n) { body.appendChild(n); }); setFoot([done]); done.focus(); }, "out.undo") : null, done]);
      done.focus();
      KOS.a11y.announce(res.say || "Done.");
    }
    function drawEarlier() {
      cfg.earlier().forEach(function (n) { body.appendChild(n); });
      setFoot([btn("Close", "", function () { overlay.close(); })]);
    }
    KOS.ui.openDialog(overlay, { labelledBy: title, unsaved: false /* a pasted reply waits here for the next open */ });
    draw(tab === "back");
    return overlay;
  }

  /* ---------------- a pack of the engine ---------------- */
  function adviceNodes(d) {
    var out = [];
    if (d.summary) out.push(el("p", { class: "k-out-summary", "data-ui": "out.summary", text: d.summary }));
    if (d.advice.length) out.push(el("ul", { class: "k-out-advice", "data-ui": "out.advice" }, d.advice.map(function (a) { return el("li", {}, [a.title ? el("b", { text: a.title }) : null, a.text ? el("span", { text: a.text }) : null].filter(Boolean)); })));
    return out;
  }
  function changeRow(c, picked, count) {
    var ok = c.state === "ok", box = null;
    if (ok) {
      box = el("input", { type: "checkbox", class: "k-box", "data-ui": "out.pick", "data-i": String(c.i) });
      box.checked = !!picked[c.i];
      box.addEventListener("change", function () { picked[c.i] = box.checked; count(); });
    }
    return el(ok ? "label" : "div", { class: "k-out-change", "data-state": c.state, "data-ui": "out.change" }, [
      box || el("span", { class: "k-out-x", "aria-hidden": "true", text: c.state === "same" ? "＝" : "✕" }),
      el("span", { class: "k-out-changetxt" }, [el("b", { text: c.line }), c.sub ? muted(c.sub) : null,
        c.note ? el("span", { class: "k-out-flag", text: (ok ? "▲ " : "") + c.note }) : null, ok && c.why ? el("span", { class: "k-out-why", text: c.why }) : null].filter(Boolean)),
      el("span", { class: "k-chip", "data-tone": "muted", text: c.label })]);
  }
  /* each change and what became of it */
  function madeList(made) { return el("ul", { class: "k-out-made" }, made.map(function (m) { return el("li", {}, [el("span", { text: m.line }), muted(O.outcome(m))]); })); }
  function runNode(r) {
    var card = el("section", { class: "k-out-run", "data-ui": "out.run" });
    function paint() {
      card.textContent = "";
      card.appendChild(el("div", { class: "k-out-row" }, [el("b", { text: pretty(r.date) }), r.model ? muted(r.model) : null, el("span", { class: "k-out-grow" }),
        O.canUndo(r.id) ? btn("Undo what's left", "k-btn--sm", function () { KOS.ui.toast(undoLine(O.undo(r.id))); paint(); }, "out.run-undo") : null,
        btn("Forget", "k-btn--sm", function () { O.removeRun(r.id); card.remove(); KOS.a11y.announce("Forgotten. What it added stays."); }, "out.run-forget")].filter(Boolean)));
      adviceNodes({ summary: r.summary, advice: r.advice || [] }).forEach(function (n) { card.appendChild(n); });
      if (r.made.length) card.appendChild(madeList(r.made));
    }
    paint();
    return card;
  }
  function undoLine(u) {
    return (u.undone ? KOS.ui.plural(u.undone, "change") + " taken back." : "Nothing was taken back.") + (u.kept ? " " + KOS.ui.plural(u.kept, "change") + " stayed: done, changed or removed since." : "");
  }
  function ask(kind, arg, opts) {
    opts = opts || {};
    return O.gather(kind, arg).then(function (pack) {
      if (!pack) { KOS.ui.toast("That is no longer here.", true); return null; }
      var runs = O.runsFor(kind, arg), cs = O.copies(), changed = false;
      var last = Object.keys(cs).map(function (k) { return cs[k]; }).filter(function (c) { return !c.look && O.sameAsk(c, pack); }).sort(function (a, b) { return b.at - a.at; })[0];
      var waiting = last && Date.now() - last.at < RECENT && !(runs[0] && runs[0].at > last.at);
      return hand({ title: pack.title, mark: "問", sub: pack.about, sections: pack.sections, missing: pack.missing, hook: "out.pack", keep: kind + "|" + (pack.tok || pack.arg), start: opts.start || (waiting ? "back" : "copy"),
        build: function (on, words) { return O.build(pack, { on: on, words: words }); },
        copied: function () { O.copied(pack); }, shown: function () { O.copied(pack, true); },
        earlier: function () { return O.runsFor(kind, arg).map(runNode); },
        read: function (text, count) {
          var r = O.parse(text, pack);
          if (!r.ok) return r;
          var d = r.data, picked = {}, nodes = adviceNodes(d), good = d.changes.filter(function (c) { return c.state === "ok"; }), rest = d.changes.filter(function (c) { return c.state !== "ok"; });
          /* one that lands on something else waits for you to tick it */
          good.forEach(function (c) { picked[c.i] = !c.note; });
          var total = function () { return good.filter(function (c) { return picked[c.i]; }).length; };
          if (good.length) {
            var rows = el("div", { class: "k-out-changes" }, good.map(function (c) { return changeRow(c, picked, count); }));
            nodes.push(el("div", { class: "k-out-row" }, [el("h3", { class: "k-out-h", text: KOS.ui.plural(good.length, "change") + " it suggests" }), el("span", { class: "k-out-grow" }),
              good.length > 1 ? btn("Untick all", "k-btn--sm", function (ev) {
                var want = total() === 0; good.forEach(function (c) { picked[c.i] = want; });
                rows.querySelectorAll("input").forEach(function (i) { i.checked = want; }); ev.currentTarget.textContent = want ? "Untick all" : "Tick all"; count();
              }, "out.pick-all") : null].filter(Boolean)), rows);
          } else if (!rest.length) nodes.push(el("p", { class: "k-out-p", text: "It suggests no changes." }));
          if (rest.length) nodes.push(el("details", { class: "k-out-rest", open: good.length ? null : "" }, [el("summary", { text: rest.length + " left out" })].concat(rest.map(function (c) { return changeRow(c, picked, count); }))));
          return { ok: true, warnings: r.warnings, nodes: nodes, count: total,
            label: function (n) { return n ? "Make " + KOS.ui.plural(n, "change") : "Keep the advice"; },
            commit: function (finish) {
              var res = O.apply(pack, d, good.filter(function (c) { return picked[c.i]; }).map(function (c) { return c.i; })), run = res.run, out = [];
              changed = true;
              out.push(el("h3", { class: "k-out-h", "data-ui": "out.result", text: run.made.length ? KOS.ui.plural(run.made.length, "change") + " made" : "Advice kept" }));
              if (run.made.length) out.push(el("ul", { class: "k-out-made" }, run.made.map(function (m) { return el("li", {}, [el("span", { text: m.line }), muted(O.VERBS[m.do].label + (m.sub ? " · " + m.sub : ""))]); })));
              if (res.left.length) out.push(el("div", { class: "k-out-bad" }, [el("b", { text: "Not made" }), el("ul", {}, res.left.map(function (l) { return el("li", { text: l.line + ": " + l.note }); }))]));
              out.push(el("p", { class: "k-out-note", text: "It is kept under Earlier. Next time you ask about this, the copy says how these went." }));
              finish({ nodes: out, say: run.made.length ? KOS.ui.plural(run.made.length, "change") + " made." : "Advice kept.", undo: run.made.length ? function () { var u = O.undo(run.id); return { line: undoLine(u), nodes: [madeList(run.made)] }; } : null });
            } };
        },
        onDone: function () { if (opts.onDone) opts.onDone(changed); else if (changed && KOS.rerender) KOS.rerender(); } });
    }).catch(function (e) { if (window.console) console.error("[outpack]", e); KOS.ui.toast("The copy could not be made here.", true); return null; });
  }
  KOS.outUI = { ask: ask, hand: hand };
})();

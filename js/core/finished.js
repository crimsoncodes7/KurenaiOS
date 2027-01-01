/* KurenaiOS — core/finished.js · KOS.ui.finished (design 61h–61k, invariant 49b; bundle ui-finish)
   The one dialog a session ends in. It PAYS NOTHING and decides nothing: it
   shows the award the session's ledger entry already holds and the choices
   it is given. The CALLER opens it, never an engine, so a run inside a
   larger one, a topic's own deck and a practice run open nothing.

     finished({
       title       what finished: "43 cards reviewed"
       result      one plain result: "3 missed"
       kicker      a small line above the title ("Day 1 of 3"); optional
       mark        another kanji than 済
       award       {xp, gold} as the entry has it (entry.award)
       why         one line on why nothing was earned
       facts       up to three {k, v}
       missed      [{html | text, sub, when}]: folded after three
       practise    {label, run}
       next        {label, go, done}: the ONE crimson button; done: no ▶
       back        {label, go}: the one quiet way back
       undo        {label, run}: its button, and Z
       returnFocus, onClose })            → the overlay (remove() closes it)

   Focus starts on the title, and for the first 400 ms no key and no press
   does anything: the key or tap that rated the last card cannot also
   choose what comes next.                                                 */
(function () {
  "use strict";
  var KOS = window.KOS, el = KOS.ui.el;
  var DEAF = 400, SHOWN = 3;

  function num(n) { return "+" + KOS.ui.num(n); }

  function missedList(rows) {
    var list = el("ul", { class: "k-fin-list", "data-ui": "finish.missed-list" }, rows.map(function (m, i) {
      return el("li", { class: "k-fin-miss-i", "data-ui": "finish.missed", hidden: i >= SHOWN ? "" : null }, [
        m.html != null ? el("span", { class: "k-fin-q", html: m.html }) : el("span", { class: "k-fin-q", text: m.text }),
        m.when ? el("span", { class: "k-fin-when", "data-ui": "finish.when", text: m.when }) : null,
        m.sub ? el("span", { class: "k-fin-sub", text: m.sub }) : null
      ].filter(Boolean));
    }));
    var more = rows.length - SHOWN;
    var btn = more > 0 ? el("button", { type: "button", class: "k-btn k-btn--quiet k-btn--sm k-fin-more", "data-ui": "finish.more", "aria-expanded": "false", text: more + " more", onclick: function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? "Show fewer" : more + " more";
      [].forEach.call(list.children, function (li, i) { if (i >= SHOWN) li.hidden = !open; });
      if (!open) list.scrollTop = 0;
      KOS.ui.state(list, "open", open);
      if (open) list.setAttribute("tabindex", "0"); else list.removeAttribute("tabindex");
    } }) : null;
    return el("section", { class: "k-fin-miss", "data-ui": "finish.misses", "aria-label": "What you missed" }, [
      el("h3", { class: "k-fin-h", text: "What you missed" }), list, btn].filter(Boolean));
  }

  KOS.ui.finished = function (o) {
    o = o || {};
    var a = o.award || {}, paid = (a.xp || 0) > 0 || (a.gold || 0) > 0;
    var facts = [], missed = o.missed || [], deaf = true;
    if (paid) {
      facts.push({ k: "Earned", v: num(a.xp || 0) + " XP", hook: "finish.xp" });
      if (a.gold > 0) facts.push({ k: "Gold", v: num(a.gold), hook: "finish.gold", tone: "gold" });
    }
    facts = facts.concat((o.facts || []).slice(0, 3));
    var title = el("h2", { class: "k-fin-title", "data-ui": "ui.dialog-title finish.title", tabindex: "-1", text: o.title });
    var card = KOS.ui.paintedCard({ side: "done", mark: o.mark, body: [
      o.kicker ? el("p", { class: "k-fin-kicker", "data-ui": "finish.kicker", text: o.kicker }) : null,
      title,
      o.result ? el("p", { class: "k-fin-result", "data-ui": "finish.result", text: o.result }) : null,
      !paid && o.why ? el("p", { class: "k-fin-why", "data-ui": "finish.why", text: o.why }) : null,
      facts.length ? el("dl", { class: "k-fin-facts", "data-ui": "finish.facts" }, facts.map(function (f) {
        return el("div", { class: "k-fin-fact", "data-ui": f.hook || "finish.fact", "data-tone": f.tone || null }, [el("dt", { text: f.k }), el("dd", { text: f.v })]);
      })) : null
    ] });

    /* the choice made: the dialog goes first, then what was chosen */
    function pick(fn) { return function () { if (deaf) return; overlay.remove(); if (fn) fn(); }; }
    var undoBtn = o.undo ? el("button", { type: "button", class: "k-btn k-btn--quiet k-btn--sm k-fin-undo", "data-ui": "finish.undo", "aria-keyshortcuts": "Z", text: o.undo.label, onclick: pick(o.undo.run) }) : null;
    var foot = [o.practise ? el("button", { type: "button", class: "k-btn", "data-ui": "finish.practise", text: o.practise.label, onclick: pick(o.practise.run) }) : null, undoBtn].filter(Boolean);
    var box = el("div", { class: "k-dialog k-fin", "data-ui": "ui.dialog finish.dialog", "data-state": missed.length >= SHOWN ? "list" : null }, [
      el("div", { class: "k-fin-main" }, [
        card,
        el("div", { class: "k-fin-acts" }, [
          o.next ? el("button", { type: "button", class: "k-btn k-btn--primary k-fin-next", "data-intent": "primary", "data-ui": "finish.next", title: o.next.label, onclick: pick(o.next.go) }, [
            o.next.done ? null : el("span", { "aria-hidden": "true", text: "▶" }), el("span", { class: "k-ellipsis", text: o.next.label })].filter(Boolean)) : null,
          o.back ? el("button", { type: "button", class: "k-btn k-fin-back", "data-ui": "finish.back", text: o.back.label, onclick: pick(o.back.go) }) : null
        ].filter(Boolean))
      ]),
      missed.length ? missedList(missed) : null,
      foot.length ? el("div", { class: "k-fin-foot" }, foot) : null
    ].filter(Boolean));
    var overlay = el("div", { class: "k-dialog-overlay", "data-ui": "ui.dialog-overlay", onclick: function (e) { if (e.target === overlay && !deaf) overlay.remove(); } }, [box]);

    /* on window, so it runs before the dialog's own Escape and Tab */
    function early(e) { if (deaf || (e.repeat && /^(Escape|Enter| |z|Z)$/.test(e.key))) { e.preventDefault(); e.stopImmediatePropagation(); } }
    function onZ(e) {
      if ((e.key !== "z" && e.key !== "Z") || e.metaKey || e.ctrlKey || e.altKey || !undoBtn || undoBtn.hidden || KOS.ui.topDialog() !== overlay) return;
      e.preventDefault(); e.stopPropagation();
      undoBtn.click();
    }
    window.addEventListener("keydown", early, true);
    document.addEventListener("keydown", onZ, true);
    setTimeout(function () { deaf = false; }, DEAF);
    /* the last rating was saved for good (another rating, the app hidden) */
    overlay.undoGone = function () { if (undoBtn) undoBtn.hidden = true; };

    KOS.ui.openDialog(overlay, { labelledBy: title, initialFocus: title, returnFocus: o.returnFocus, unsaved: false, onClose: function () {
      window.removeEventListener("keydown", early, true);
      document.removeEventListener("keydown", onZ, true);
      if (o.onClose) o.onClose();
    } });
    if (missed.length && KOS.content) KOS.content.typeset(box);
    /* the title is read as focus lands on it; the rest is said once */
    if (KOS.a11y) KOS.a11y.announce([o.result, paid ? "Earned " + KOS.ui.num(a.xp || 0) + " XP" + (a.gold > 0 ? " and " + KOS.ui.num(a.gold) + " gold" : "") : o.why].filter(Boolean).join(". ") + ".");
    return overlay;
  };
})();

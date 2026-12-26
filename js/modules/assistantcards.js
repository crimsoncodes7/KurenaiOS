/* Kurenai OS — modules/assistantcards.js
   What only a reply can put in the thread: a proposal's card (its Save,
   Edit and Discard) and the quiet line saying which model answered. In the
   "ai" bundle with the tools that make them (1F, 171), so neither costs
   anything at boot. */
(function () {
  "use strict";
  var K = KOS.assistant._k, el = KOS.ui.el, notify = K.notify, runToolUi = K.runToolUi;
  var PROPOSAL_PREVIEW = 3;

  function saveProposed(row) {
    runToolUi("study_save_proposed", {}, function (status) {
      /* mark the exact proposal row as saved ONLY when the write truly
         completed — the receipt row is the app-verified proof */
      if (status === "complete" && row) { row._saved = true; row._editing = false; }
      notify();
    });
  }
  function discardProposed(row) {
    /* only clear the shared pending state if THIS row is the live one */
    var live = KOS.ai.tools && KOS.ai.tools.getPendingArtifact && KOS.ai.tools.getPendingArtifact();
    if (live && live === row.artifact && KOS.ai.tools.clearPendingArtifact) KOS.ai.tools.clearPendingArtifact();
    row._discarded = true;
    notify();
  }
  function toggleEditProposal(row, on) { row._editing = on; notify(); }
  function commitProposalEdits(row, items) {
    if (KOS.ai.tools && KOS.ai.tools.updatePendingArtifact && KOS.ai.tools.updatePendingArtifact(items)) {
      row.artifact = KOS.ai.tools.getPendingArtifact();
    }
    row._editing = false;
    notify();
  }

  function proposalCard(r) {
    var art = r.artifact;
    var isFlash = !art || art.kind !== "quiz";
    var items = (art && art.items) || [];
    var typeLabel = isFlash ? "flashcards" : "quiz questions";
    /* is this row still THE live pending artifact (a newer proposal replaces it)? */
    var current = KOS.ai.tools && KOS.ai.tools.getPendingArtifact && KOS.ai.tools.getPendingArtifact();
    var live = !!art && current === art;

    var tagText = r._saved ? "✓ Saved to your deck"
      : r._discarded ? "Discarded · nothing was saved"
      : !live ? "Superseded by a newer proposal"
      : "PROPOSED · not saved yet";
    var head = el("div", { class: "k-asst-card-head" }, [
      el("span", { class: "k-chip k-asst-tag", "data-tone": r._saved ? "green" : live && !r._discarded ? "bloom" : "muted", text: tagText }),
      art ? el("span", { class: "k-asst-card-sum", text: items.length + " " + typeLabel +
        (art.topicTitle ? " · " + art.topicTitle : "") + (art.provider ? " · " + art.provider : "") }) : null
    ].filter(Boolean));

    /* --- editing mode (flashcards only: inline q/a) --- */
    if (r._editing && isFlash && !r._saved && !r._discarded && live) {
      var rows = items.map(function (it) {
        var q = el("textarea", { class: "k-input k-asst-edit", rows: "2", "aria-label": "Question" }); q.value = it.q || "";
        var a = el("textarea", { class: "k-input k-asst-edit", rows: "2", "aria-label": "Answer" }); a.value = it.a || "";
        return { q: q, a: a };
      });
      var editList = el("ol", { class: "k-asst-items" }, rows.map(function (row2, i) {
        return el("li", { class: "k-asst-item k-asst-item-edit" }, [
          el("span", { class: "k-asst-item-n", text: String(i + 1) }), row2.q, row2.a
        ]);
      }));
      var editBtns = el("div", { class: "k-asst-card-btns" }, [
        el("button", { class: "k-btn k-btn--primary", type: "button", text: "Apply edits", onclick: function () {
          var next = rows.map(function (row2) { return { q: row2.q.value.trim(), a: row2.a.value.trim() }; })
            .filter(function (c) { return c.q && c.a; });
          if (!next.length) { KOS.ui.toast("Each card needs a question and an answer.", true); return; }
          commitProposalEdits(r, next);
        } }),
        el("button", { class: "k-btn", type: "button", text: "Cancel", onclick: function () { toggleEditProposal(r, false); } })
      ]);
      return el("article", { class: "k-asst-row k-asst-card k-asst-proposal", "data-ui": "asst.proposal", "data-state": "is-editing" }, [head, editList, editBtns]);
    }

    /* --- display mode: the first few, the rest one press away --- */
    var shown = r._expanded ? items : items.slice(0, PROPOSAL_PREVIEW);
    var list = el("ol", { class: "k-asst-items" }, shown.map(function (it) {
      var answer = isFlash ? (it.a || "")
        : (it.opts || []).map(function (o, oi) { return (oi === it.ans ? "✓ " : "") + o; }).join("   ·   ");
      return el("li", { class: "k-asst-item" }, [
        el("span", { class: "k-asst-item-q", text: it.q || "" }),
        el("span", { class: "k-asst-item-a", text: answer })
      ]);
    }));
    var kids = [head, list];
    if (items.length > PROPOSAL_PREVIEW) kids.push(el("button", { class: "k-link k-asst-more", type: "button",
      text: r._expanded ? "Show fewer" : "+ " + (items.length - PROPOSAL_PREVIEW) + " more",
      "aria-expanded": r._expanded ? "true" : "false",
      onclick: function () { r._expanded = !r._expanded; notify(); } }));
    if (!r._saved && !r._discarded && live) {
      var btns = [el("button", { class: "k-btn k-btn--primary", type: "button", text: "Save to deck", onclick: function () { saveProposed(r); } })];
      if (isFlash) btns.push(el("button", { class: "k-btn", type: "button", text: "Edit", onclick: function () { toggleEditProposal(r, true); } }));
      btns.push(el("button", { class: "k-btn", type: "button", text: "Discard", onclick: function () { discardProposed(r); } }));
      kids.push(el("div", { class: "k-asst-card-btns" }, btns));
    }
    return el("article", { class: "k-asst-row k-asst-card k-asst-proposal", "data-ui": "asst.proposal",
      "data-state": r._saved ? "is-saved" : r._discarded ? "is-discarded" : null }, kids);
  }

  /* the quiet line under a reply: who answered, and who was passed over */
  function byLine(by) {
    if (!by) return null;
    if (by.stopped) return el("p", { class: "k-asst-by", "data-ui": "asst.by", text: "Stopped before the end" });
    if (!by.model) return null;
    var name = KOS.ai.modelName(by.model), over = by.failover || [], u = by.usage || [];
    function total(k) { return u.reduce(function (n, x) { return n + (x[k] || 0); }, 0); }
    var tip = (by.effort === "routine" ? "Quick" : "Study") + " effort" + (total("prompt") ? " · " + total("prompt").toLocaleString("en-GB") + " tokens in (" +
      total("cached").toLocaleString("en-GB") + " from cache), " + total("completion").toLocaleString("en-GB") + " out" : "");
    return el("p", { class: "k-asst-by", "data-ui": "asst.by", "data-state": over.length ? "is-failover" : null, title: tip,
      text: over.length ? "Answered by " + name + ". " + over.map(function (x) { return KOS.ai.modelName(x.model) + ": " + x.why; }).join(" ") : name });
  }

  K.proposalCard = proposalCard;
  K.byLine = byLine;
})();

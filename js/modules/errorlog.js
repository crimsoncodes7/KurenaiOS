/* Kurenai OS — modules/errorlog.js (lazy bundle "page-errorlog")
   Universal Error Log hub, Quick Error Drill, and 1-Tap Quick Capture Sheet.
   - Zero boot weight (loaded on first visit to #/errorlog or openCapture).
   - Pure reads on render; every write passes through KOS.errorLog with Undo.
   - Uses KOS.ui.openDialog for capture/edit; never touches Governor or sessions. */
(function () {
  "use strict";

  /* ================= the hub's reads and edits =================
     Part of KOS.errorLog, kept here because only the hub and its dialogs
     call them (boot budget). Zero Governor traffic; pure reads write nothing. */
  (function () {
    var L = KOS.errorLog, K = L._k, store = KOS.store;
    var E = K.E, rawItems = K.rawItems, bumpCounters = K.bumpCounters, TYPE_MAP = K.TYPE_MAP, STATUSES = K.STATUSES, SUBJ_MAP = K.SUBJ_MAP;
    var get = L.get, normalise = L.normalise;
    /* what a quiz or exam capture wrote into its context: "Picked: … · Correct: …" */
    var CORRECT = /(?:^|\s·\s)Correct:\s*([\s\S]+)$/;
    function rightOf(x) {
      if (!x) return "";
      if (x.rightAnswer) return x.rightAnswer;
      var m = CORRECT.exec(x.context || "");
      return m ? m[1].trim() : "";
    }
    function contextOf(x) { return String((x && x.context) || "").replace(CORRECT, "").trim(); }

    function all(filter) {
      filter = filter || {};
      var q = filter.q ? String(filter.q).trim().toLowerCase() : "";
      return rawItems().filter(function (x) {
        if (filter.status === "open" && x.status === "resolved") return false;
        if (filter.status === "resolved" && x.status !== "resolved") return false;
        if (filter.subject && x.subject !== filter.subject) return false;
        if (filter.topicRef && x.topicRef !== filter.topicRef) return false;
        if (filter.source && x.source !== filter.source) return false;
        if (filter.mistakeType && (!x.mistakeTypes || x.mistakeTypes.indexOf(filter.mistakeType) === -1)) return false;
        if (q) {
          var hay = (x.title + " " + x.context + " " + x.wrongNote + " " + x.ruleNote + " " + (x.rightAnswer || "") + " " + x.topicTitle + " " + (x.topicRef || "")).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      }).sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
    }
    function insights(list) {
      var items = Array.isArray(list) ? list : rawItems();
      var total = items.length;
      if (total < 2) return { total: total, open: 0, byType: [], byTopic: [] };
      var open = 0, typeCounts = {}, topicMap = {};
      items.forEach(function (x) {
        var isOpen = x.status !== "resolved";
        if (isOpen) open++;
        (x.mistakeTypes || []).forEach(function (t) { typeCounts[t] = (typeCounts[t] || 0) + 1; });
        if (x.topicRef || x.topicTitle) {
          var tk = x.subject + "|" + (x.topicRef || x.topicTitle);
          if (!topicMap[tk]) topicMap[tk] = { subject: x.subject, topicRef: x.topicRef, topicTitle: x.topicTitle || x.topicRef, open: 0, total: 0 };
          topicMap[tk].total++;
          if (isOpen) topicMap[tk].open++;
        }
      });
      var byType = Object.keys(typeCounts).map(function (id) {
        var c = typeCounts[id];
        return { id: id, label: TYPE_MAP[id] || id, count: c, pct: Math.round(100 * c / total) };
      }).sort(function (a, b) { return b.count - a.count || a.label.localeCompare(b.label); }).slice(0, 5);
      var byTopic = Object.keys(topicMap).map(function (k) { return topicMap[k]; })
        .sort(function (a, b) { return b.open - a.open || b.total - a.total; }).slice(0, 4);
      return { total: total, open: open, byType: byType, byTopic: byTopic };
    }
    function setSetting(k, v) {
      var s = E();
      s.settings[k] = v;
      store.save();
      return v;
    }
    function update(id, patch) {
      var s = E(), i = s.items.findIndex(function (x) { return x.id === id; });
      if (i === -1) return null;
      var next = normalise(Object.assign({}, patch || {}, { id: id, createdAt: s.items[i].createdAt }), s.items[i]);
      s.items[i] = next;
      store.save();
      bumpCounters();
      return next;
    }
    function restore(snap) {
      if (!snap || !snap.id) return null;
      var s = E();
      if (get(snap.id)) return get(snap.id);
      var rec = normalise(snap, snap);
      rec.createdAt = snap.createdAt || rec.createdAt;
      s.items.push(rec);
      store.save();
      bumpCounters();
      return rec;
    }
    function setStatus(id, status) {
      if (!STATUSES[status]) return null;
      return update(id, { status: status, resolvedAt: status === "resolved" ? Date.now() : null });
    }
    function markRevisited(id) {
      var cur = get(id);
      if (!cur) return null;
      return update(id, {
        status: cur.status === "resolved" ? "resolved" : "revisited",
        reviewCount: (cur.reviewCount || 0) + 1,
        lastReviewedAt: Date.now()
      });
    }
    /* 1-click Flashcard push into canonical FSRS deck (deduped) */
    function hasLinkedCard(entry) {
      if (!entry || entry.cardId == null) return false;
      var cards = (store.state.custom && store.state.custom.cards) || [];
      return cards.some(function (c) { return c.id === entry.cardId; });
    }
    /* 206: the card a mistake makes, for its editor: the question as it was
       asked, and the right answer, the rule and the slip as far as known */
    function cardDraft(x) {
      return { q: x.title, a: [rightOf(x), x.ruleNote ? "Rule: " + x.ruleNote : "", x.wrongNote ? "Avoid: " + x.wrongNote : ""].filter(Boolean).join("\n") };
    }
    function toFlashcard(id, text) {
      var cur = get(id);
      if (!cur || !KOS.srs || !KOS.srs.addCustom) return { ok: false, why: "Flashcard store unavailable." };
      if (hasLinkedCard(cur)) return { ok: true, already: true, cardId: cur.cardId };
      var meta = SUBJ_MAP[cur.subject] || SUBJ_MAP.general;
      var sid = meta.exam && cur.topicRef ? cur.subject : (KOS.srs.PERSONAL_SID || "personal");
      var ref = meta.exam && cur.topicRef ? cur.topicRef : (cur.topicRef ? cur.subject + ":" + cur.topicRef : cur.subject);
      var d = text || cardDraft(cur);
      if (!d.q || !d.a) return { ok: false, why: "Write the answer first. A card needs one to check against." };
      var card = KOS.srs.addCustom(sid, ref, d.q, d.a, { src: { module: "errorlog", entryId: cur.id, title: cur.title } });
      /* 205: on the schedule at once, due tomorrow: it never waited to be
         found on its topic's Flashcards tab */
      KOS.srs.seedRedo("u" + card.id);
      update(cur.id, { cardId: card.id });
      /* CARBON-1-4: every write here has an Undo */
      return { ok: true, already: false, card: card, cardId: card.id,
        undo: function () { KOS.srs.deleteCustom(card.id); update(cur.id, { cardId: null }); } };
    }

    Object.assign(L, { all: all, insights: insights, setSetting: setSetting, update: update, restore: restore,
      setStatus: setStatus, markRevisited: markRevisited, rightOf: rightOf, contextOf: contextOf, cardDraft: cardDraft, hasLinkedCard: hasLinkedCard, toFlashcard: toFlashcard });
  })();
  var el = KOS.ui.el;
  var E = function () { return KOS.errorLog; };
  var BAR_TONES = ["var(--crimson)", "var(--amber)", "var(--maths)", "var(--teal)", "var(--it)"];
  var PAGE_SIZE = 20;
  /* the hub's filter as a route arg (subject and topic reach the address;
     the search rides only to the drill) */
  function hubArg(f, withQ) {
    var a = {};
    ["subject", "topicRef", "mistakeType", "source"].concat(withQ ? ["q"] : []).forEach(function (k) { if (f[k]) a[k] = f[k]; });
    return Object.keys(a).length ? a : undefined;
  }
  /* ST-46: a title, context or rule carries the question's own markup
     (`code`, **bold**, $maths$): drawn as the quiz draws it, escaped */
  function rt(tag, cls, s) {
    var n = el(tag, { class: cls, html: KOS.content.inline(s) });
    KOS.content.typeset(n);
    return n;
  }

  /* Mistake to flashcard, from the list and the drill: the card's editor
     first (206), then where to find it. A linked one opens its deck. */
  function pushCard(id, after) {
    var x = E().get(id);
    if (!x) return;
    if (E().hasLinkedCard(x)) {
      var meta = subjMeta(x.subject);
      if (meta.exam && x.topicRef) KOS.show("ref", { subject: x.subject, ref: x.topicRef, tab: "cards" });
      else KOS.show("personaldeck", { deck: x.subject });
      return;
    }
    var d = E().cardDraft(x);
    KOS.flashcards.cardDialog({ title: "New flashcard", q: d.q, a: d.a, save: "Save flashcard",
      note: d.a ? "Check the wording. It comes back in Review tomorrow." : "Write the answer. The card comes back in Review tomorrow.",
      onSave: function (q, a) {
        var r = E().toFlashcard(id, { q: q, a: a });
        if (!r.ok) { KOS.ui.toast(r.why, true); return; }
        KOS.ui.toast(r.already ? "Already in your flashcard deck." : "Flashcard saved. It comes back in Review tomorrow.", false,
          r.undo ? { label: "Undo", run: function () { r.undo(); after(); } } : undefined);
        after();
      } });
  }

  function relTime(ts) {
    if (!ts) return "";
    var diff = Math.max(0, Date.now() - ts);
    var m = Math.floor(diff / 60000);
    if (m < 1) return "Just now";
    if (m < 60) return m + "m ago";
    var h = Math.floor(m / 60);
    if (h < 24) return h + "h ago";
    var d = Math.floor(h / 24);
    if (d === 1) return "Yesterday";
    if (d < 14) return d + "d ago";
    return new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  }
  function subjMeta(id) {
    return (E().SUBJ_MAP && E().SUBJ_MAP[id]) || { id: id || "general", label: "General", short: "General", hue: "var(--muted)" };
  }
  function srcLabel(id) {
    return (E().SOURCE_MAP && E().SOURCE_MAP[id]) || "Manual";
  }

  /* ============================================================
     QUICK CAPTURE & EDIT DIALOG
     Pre-filled capture (Ink/Quiz/Code/Ja/Paper) shows a compact context
     pill; manual capture shows Subject + optional Topic fields.
     Delete lives strictly here (never on card footers), with Undo toast.
     ============================================================ */
  function openDialog(specOrEntry, onSaved) {
    var existing = specOrEntry && specOrEntry.id ? E().get(specOrEntry.id) : null;
    var creating = !existing;
    var seed = existing || specOrEntry || {};
    var prefilled = creating && seed.source && seed.source !== "manual";
    var overlay;
    function close() { if (overlay && overlay.close) overlay.close(); }

    var pickedTypes = (Array.isArray(seed.mistakeTypes) ? seed.mistakeTypes : []).slice();
    var subjSel = el("select", { class: "k-input", "aria-label": "Subject or space", "data-ui": "errorlog.dlg-subject" },
      E().SUBJECTS.map(function (s) {
        var o = el("option", { value: s.id, text: s.label });
        if ((seed.subject || "compsci") === s.id) o.selected = true;
        return o;
      }));
    var isSpecSubj = function (s) { return !!(KOS.spec && Array.isArray(KOS.spec.SUBJECTS) && KOS.spec.SUBJECTS.indexOf(s) !== -1); };
    var initSpecKey = (seed.subject && seed.topicRef && isSpecSubj(seed.subject) && KOS.spec.node && KOS.spec.node(seed.subject + ":" + seed.topicRef))
      ? [seed.subject + ":" + seed.topicRef] : [];
    var topicPick = (typeof KOS.topicPicker === "function") ? KOS.topicPicker({
      label: "Topic (optional)",
      multi: false,
      levels: ["leaf"],
      placeholder: "Pick a topic…",
      value: initSpecKey,
      subject: function () { return isSpecSubj(subjSel.value) ? subjSel.value : null; }
    }) : null;
    var topicIn = el("input", { type: "text", class: "k-input", "data-ui": "errorlog.dlg-topic",
      placeholder: "e.g. L07 or Kanji reading", "aria-label": "Topic or lesson (optional)" });
    topicIn.value = seed.topicTitle || seed.topicRef || "";
    var topicFallbackField = el("label", { class: "k-field" }, [el("span", { class: "k-field-label", text: "Topic / lesson (optional)" }), topicIn]);
    var prevSubj = subjSel.value;
    function syncTopicField() {
      var curSubj = subjSel.value;
      var usePicker = !!(topicPick && isSpecSubj(curSubj));
      if (topicPick) {
        topicPick.el.hidden = !usePicker;
        if (usePicker) topicPick.refresh();
      }
      if (curSubj !== prevSubj && !usePicker && isSpecSubj(prevSubj)) {
        topicIn.value = "";
      }
      prevSubj = curSubj;
      topicFallbackField.hidden = usePicker;
    }
    subjSel.addEventListener("change", syncTopicField);
    syncTopicField();
    function closeAll() {
      if (topicPick && topicPick.close) topicPick.close();
      close();
    }

    var titleErrId = "el-title-err-" + Math.random().toString(36).slice(2, 7);
    var titleErr = el("div", { class: "k-field-error", id: titleErrId, "data-ui": "errorlog.dlg-title-error", role: "alert", hidden: "" });
    var titleIn = el("input", { type: "text", class: "k-input", "data-ui": "errorlog.dlg-title",
      placeholder: "What question, problem, or step tripped you up?", "aria-label": "Question or task" });
    titleIn.value = seed.title || "";
    function setTitleError(msg) {
      if (msg) {
        titleErr.textContent = msg;
        titleErr.hidden = false;
        titleIn.setAttribute("aria-invalid", "true");
        titleIn.setAttribute("aria-describedby", titleErrId);
      } else {
        titleErr.textContent = "";
        titleErr.hidden = true;
        titleIn.removeAttribute("aria-invalid");
        titleIn.removeAttribute("aria-describedby");
      }
    }
    titleIn.addEventListener("input", function () { if (!titleErr.hidden && titleIn.value.trim()) setTitleError(""); });

    var wrongIn = el("textarea", { class: "k-input", rows: 2, "data-ui": "errorlog.dlg-wrong",
      placeholder: "Why did that slip happen? (optional)", "aria-label": "What went wrong" });
    wrongIn.value = seed.wrongNote || "";

    var ruleIn = el("textarea", { class: "k-input", rows: 2, "data-ui": "errorlog.dlg-rule",
      placeholder: "One short rule to avoid it next time… (optional)", "aria-label": "Rule for next time" });
    ruleIn.value = seed.ruleNote || "";

    var rightIn = el("textarea", { class: "k-input", rows: 2, "data-ui": "errorlog.dlg-right",
      placeholder: "What the answer should have been (optional)", "aria-label": "Right answer" });
    var knownRight = E().rightOf(seed);
    rightIn.value = knownRight;

    var chipsWrap = el("div", { class: "k-el-chips", role: "group", "aria-label": "Mistake types" },
      E().MISTAKE_TYPES.map(function (t) {
        var on = pickedTypes.indexOf(t.id) !== -1;
        var b = el("button", { type: "button", class: "k-el-tag", "data-ui": "errorlog.dlg-type",
          "aria-pressed": String(on), text: t.label,
          onclick: function () {
            var i = pickedTypes.indexOf(t.id);
            if (i === -1) pickedTypes.push(t.id); else pickedTypes.splice(i, 1);
            var nowOn = i === -1;
            b.setAttribute("aria-pressed", String(nowOn));
            KOS.ui.state(b, "on", nowOn);
          } });
        if (on) KOS.ui.state(b, "on", true);
        return b;
      }));

    function save() {
      var ttl = titleIn.value.trim();
      if (!ttl) { setTitleError("Write the question or task first."); titleIn.focus(); return; }
      setTitleError("");
      var data = {
        title: ttl,
        wrongNote: wrongIn.value.trim(),
        ruleNote: ruleIn.value.trim(),
        mistakeTypes: pickedTypes.slice()
      };
      /* only what was typed: one read out of the context stays there */
      if (rightIn.value.trim() !== knownRight.trim()) data.rightAnswer = rightIn.value.trim();
      if (!prefilled) {
        var nextSubj = subjSel.value;
        var nextMeta = subjMeta(nextSubj);
        data.subject = nextSubj;
        data.space = nextMeta.exam ? "study" : nextSubj;
        if (topicPick && isSpecSubj(nextSubj)) {
          var pickedKey = (topicPick.value() || [])[0] || null;
          var pNode = pickedKey && KOS.spec && KOS.spec.node ? KOS.spec.node(pickedKey) : null;
          data.topicRef = pNode ? pNode.ref : null;
          data.topicTitle = pNode ? pNode.title : "";
          if (creating || nextSubj !== existing.subject || data.topicRef !== (existing.topicRef || null)) {
            data.deepLink = pNode ? { view: "ref", arg: { subject: pNode.subject, ref: pNode.ref } } : null;
          }
        } else {
          var rawTop = topicIn.value.trim();
          data.topicRef = rawTop || null;
          data.topicTitle = rawTop;
          if (!creating && (nextSubj !== existing.subject || data.topicRef !== (existing.topicRef || null))) {
            data.deepLink = null;
          }
        }
        if (creating) data.source = seed.source || "manual";
      } else {
        data.subject = seed.subject || "general";
        data.space = seed.space || undefined;
        data.topicRef = seed.topicRef || null;
        data.topicTitle = seed.topicTitle || "";
        data.source = seed.source || "manual";
        data.context = seed.context || "";
        data.deepLink = seed.deepLink || null;
        data.dedupeKey = seed.dedupeKey || null;
      }
      var saved = creating ? E().add(data) : E().update(existing.id, data);
      KOS.ui.toast(creating ? "Saved to Error Log." : "Mistake updated.");
      closeAll();
      if (onSaved) onSaved(saved);
    }

    var sm = subjMeta(seed.subject);
    var ctxPill = (prefilled || !creating) ? (function () {
      var parts = prefilled
        ? [sm.short, seed.topicRef || seed.topicTitle || null, srcLabel(seed.source)].filter(Boolean)
        : [srcLabel(seed.source)];
      var c = el("span", { class: "k-chip k-el-ctxpill", text: parts.join(" · ") });
      c.style.setProperty("--chip-c", sm.hue);
      return c;
    })() : null;

    var bodyKids = [];
    if (!prefilled) {
      var topicWrap = el("div", { class: "k-el-topicwrap" }, [topicPick ? topicPick.el : null, topicFallbackField].filter(Boolean));
      bodyKids.push(el("div", { class: "k-el-fgrid" }, [
        el("label", { class: "k-field" }, [el("span", { class: "k-field-label", text: "Subject / Space" }), subjSel]),
        topicWrap
      ]));
    }
    if (E().contextOf(seed)) {
      bodyKids.push(rt("p", "k-el-dlg-ctx", E().contextOf(seed)));
    }
    bodyKids.push(
      el("label", { class: "k-field" }, [el("span", { class: "k-field-label", text: "Question or task" }), titleIn, titleErr]),
      el("div", { class: "k-field" }, [el("span", { class: "k-field-label", text: "Mistake type (optional, 1-tap)" }), chipsWrap]),
      el("label", { class: "k-field" }, [el("span", { class: "k-field-label", text: "Right answer" }), rightIn]),
      el("label", { class: "k-field" }, [el("span", { class: "k-field-label", text: "What went wrong" }), wrongIn]),
      el("label", { class: "k-field" }, [el("span", { class: "k-field-label", text: "Rule for next time" }), ruleIn])
    );

    var delBtn = !creating ? el("button", {
      type: "button", class: "k-btn k-btn--danger k-btn--sm", "data-intent": "danger", "data-ui": "errorlog.dlg-delete",
      text: "Delete mistake",
      onclick: function () {
        var snap = E().remove(existing.id);
        closeAll();
        KOS.ui.toast("Mistake removed.", false, snap ? {
          label: "Undo",
          run: function () { E().restore(snap); if (onSaved) onSaved(snap); else KOS.rerender(); }
        } : null);
        if (onSaved) onSaved(null);
      }
    }) : null;

    overlay = el("div", { class: "k-dialog-overlay" });
    overlay.close = function () { if (topicPick && topicPick.close) topicPick.close(); overlay.remove(); };
    var closeBtn = el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", text: "✕", "aria-label": "Close", onclick: closeAll });
    overlay.appendChild(el("div", { class: "k-dialog k-el-dlg", "data-ui": "ui.dialog errorlog.dlg" }, [
      el("div", { class: "k-dialog-head", "data-ui": "ui.dialog-head" }, [
        el("h2", { class: "k-dialog-title", "data-ui": "ui.dialog-title", text: creating ? "Log mistake" : "Edit mistake" }),
        el("div", { class: "k-el-dlg-hside" }, [ctxPill, closeBtn].filter(Boolean))
      ]),
      el("div", { class: "k-dialog-body k-el-dlg-body" }, bodyKids),
      el("div", { class: "k-dialog-foot", "data-ui": "errorlog.dlg-actions" }, [
        el("button", { type: "button", class: "k-btn", text: "Cancel", onclick: closeAll }),
        el("button", { type: "button", class: "k-btn k-btn--primary k-spacer", "data-intent": "primary", "data-ui": "errorlog.dlg-save",
          text: creating ? "Save to Error Log" : "Save changes", onclick: save })
      ]),
      delBtn ? el("div", { class: "k-el-dlg-danger" }, [delBtn]) : null
    ].filter(Boolean)));
    KOS.ui.openDialog(overlay, { label: creating ? "Log mistake" : "Edit mistake" });
    (titleIn.value ? wrongIn : titleIn).focus();
  }

  /* ============================================================
     QUICK ERROR DRILL (#/errorlog/drill)
     ============================================================ */
  function renderDrill(main, arg) {
    /* ST-48: the drill takes the hub's whole filter (its open entries) */
    var filter = { status: "open" };
    ["subject", "topicRef", "mistakeType", "source", "q"].forEach(function (k) { if (arg && arg[k]) filter[k] = arg[k]; });
    /* SY-31: the drill's queue, place and tallies are this visit's
       (KOS.view.memo): Refresh, the safe moment and Undo keep them */
    var d = KOS.view.memo("errorlog.drill", function () { return { queue: E().all(filter), idx: 0, revealed: false, resolvedN: 0, revisitedN: 0, shaky: [], typed: "" }; });
    if (!Array.isArray(d.shaky)) d.shaky = [];
    var DRILL_MODES = [["type", "Type"], ["write", "Write"], ["think", "Think"]];
    var ui = KOS.store.state.ui;
    var mode = DRILL_MODES.some(function (m) { return m[0] === ui.fcMode; }) ? ui.fcMode : "think";
    var touch = !!(typeof window !== "undefined" && window.matchMedia &&
      (window.matchMedia("(hover: none) and (pointer: coarse)").matches || window.matchMedia("(max-width: 700px)").matches));
    var pad = null, padForId = null, padHost = null, revealBtn = null, typedEl = null, loadingInk = false;
    function dropPad() { if (pad) { pad.destroy(); pad = null; } padForId = null; padHost = null; }
    function answered() {
      if (mode === "think") return true;
      if (mode === "write") return !!(pad && pad.hasInk());
      return !!String(d.typed || "").trim();
    }
    function kbd(t) { return el("kbd", { class: "k-kbd", text: t }); }

    var backBtn = el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "errorlog.drill-back",
      text: "← Back to Error Log",
      onclick: function () { KOS.show("errorlog", hubArg(filter, true)); } });
    main.appendChild(KOS.ui.pageHeader({
      kicker: "Study · Error Log",
      title: "Quick Error Drill",
      sub: "Recall what went wrong and the rule before revealing your note.",
      actions: [backBtn]
    }));

    var stage = el("div", { class: "k-el-drill-wrap", "data-ui": "errorlog.drill" });
    main.appendChild(stage);

    /* a drill under way is a run: a held change waits for its end (165) */
    var heldLine = el("p", { class: "k-held-line", "data-ui": "errorlog.held", role: "status", hidden: "" });
    function makeCardsFor(items) {
      if (!items.length) return;
      if (items.length === 1) { pushCard(items[0].id, paint); return; }
      var made = [], needAns = [];
      items.forEach(function (it) {
        var r = E().toFlashcard(it.id);
        if (r.ok && !r.already) made.push(r);
        else if (!r.ok) needAns.push(it);
      });
      if (made.length) {
        KOS.ui.toast(made.length + (made.length === 1 ? " flashcard saved." : " flashcards saved.") + " Coming back in Review tomorrow.", false, {
          label: "Undo",
          run: function () { made.forEach(function (m) { if (m.undo) m.undo(); }); paint(); }
        });
        paint();
      }
      if (needAns.length) pushCard(needAns[0].id, paint);
    }
    function paint() {
      var queue = d.queue;
      var on = queue.length && d.idx < queue.length;
      if (on) heldLine.setAttribute("data-run-line", ""); else if (heldLine.hasAttribute("data-run-line")) {
        heldLine.removeAttribute("data-run-line"); heldLine.hidden = true;
        setTimeout(KOS.changes.place, 0);
      }
      if (!on) {
        dropPad();
        stage.innerHTML = "";
        var shakyList = d.shaky.map(function (id) { return E().get(id); }).filter(Boolean);
        if (queue.length && shakyList.length) {
          backBtn.hidden = false;
          var unlinked = shakyList.filter(function (it) { return !E().hasLinkedCard(it); });
          var doneCard = el("section", { class: "k-card k-el-drill", "data-ui": "errorlog.drill-done" }, [
            el("span", { class: "k-kicker k-el-drill-k", text: "DRILL COMPLETE" }),
            el("p", { class: "k-muted", text: "You reviewed " + queue.length + (queue.length === 1 ? " mistake" : " mistakes")
              + " (" + d.resolvedN + " resolved · " + d.revisitedN + " marked to revisit)." }),
            el("div", { class: "k-el-toplist", "data-ui": "errorlog.drill-shaky" }, shakyList.map(function (it) {
              var sm2 = subjMeta(it.subject);
              var lnk = E().hasLinkedCard(it);
              var row = el("div", { class: "k-card-row", "data-ui": "errorlog.drill-shaky-item" }, [
                el("span", { class: "k-el-dot", "aria-hidden": "true" }),
                rt("span", "k-el-topname", it.title),
                el("span", { class: "k-el-topref", text: sm2.short + (it.topicRef ? " " + it.topicRef : "") }),
                el("button", { type: "button", class: "k-btn k-btn--sm k-btn--quiet", "data-ui": "errorlog.drill-shaky-card",
                  text: lnk ? "✓ Card ↗" : "→ Card",
                  onclick: function () { pushCard(it.id, paint); } })
              ]);
              row.style.setProperty("--el-hue", sm2.hue);
              return row;
            })),
            el("div", { class: "k-el-cfoot" }, [
              el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "errorlog.drill-again",
                text: "Go again",
                onclick: function () {
                  d.queue = shakyList.slice(); d.idx = 0; d.revealed = false;
                  d.resolvedN = 0; d.revisitedN = 0; d.shaky = []; d.typed = "";
                  paint();
                } }),
              unlinked.length ? el("button", { type: "button", class: "k-btn", "data-ui": "errorlog.drill-make-cards",
                text: unlinked.length === 1 ? "Make card" : "Make cards",
                onclick: function () { makeCardsFor(unlinked); } }) : null
            ].filter(Boolean))
          ]);
          stage.appendChild(doneCard);
          return;
        }
        backBtn.hidden = true;
        stage.appendChild(KOS.ui.emptyState({
          mark: "省",
          title: queue.length ? "Drill complete" : "No open errors to drill",
          body: queue.length
            ? "You reviewed " + queue.length + (queue.length === 1 ? " mistake" : " mistakes")
              + " (" + d.resolvedN + " resolved · " + d.revisitedN + " marked to revisit)."
            : "Every mistake in this filter is resolved. Nice work.",
          action: el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "errorlog.drill-back",
            text: "← Back to Error Log",
            onclick: function () { KOS.show("errorlog", hubArg(filter, true)); } })
        }));
        return;
      }
      backBtn.hidden = false;
      var cur = E().get(queue[d.idx].id) || queue[d.idx];
      if (mode !== "write" || padForId !== cur.id) dropPad();
      var keptPadHost = (mode === "write" && pad && padForId === cur.id) ? padHost : null;
      stage.innerHTML = "";
      revealBtn = null; typedEl = null;

      var modeRow = el("div", { class: "k-fc-modes", "data-ui": "errorlog.drill-modes" }, [
        KOS.ui.tabs(DRILL_MODES.map(function (m) {
          return { label: m[1], active: mode === m[0], hook: "errorlog.drill-mode-" + m[0], onSelect: function () {
            if (mode === m[0]) return;
            mode = m[0]; ui.fcMode = mode; KOS.store.save();
            if (mode !== "write") dropPad();
            paint();
          } };
        }), { variant: "workspace", label: "Answer mode", className: "k-fc-modeseg" })
      ]);
      stage.appendChild(modeRow);

      var sm = subjMeta(cur.subject);
      var linked = E().hasLinkedCard(cur);
      var card = el("section", { class: "k-card k-el-drill", "data-ui": "errorlog.drill-card" });
      card.style.setProperty("--el-hue", sm.hue);

      var headRow = el("div", { class: "k-el-chead" }, [
        el("span", { class: "k-kicker k-el-drill-k", text: "DRILL · " + (d.idx + 1) + " OF " + queue.length }),
        el("span", { class: "k-el-dot", "aria-hidden": "true" }),
        el("span", { class: "k-el-subj", text: sm.label }),
        cur.topicTitle || cur.topicRef ? el("span", { class: "k-el-topic", text: cur.topicTitle || cur.topicRef }) : null,
        el("span", { class: "k-chip", text: srcLabel(cur.source) }),
        cur.reviewCount ? el("span", { class: "k-el-meta", text: "Revisited ×" + cur.reviewCount }) : null
      ].filter(Boolean));

      card.appendChild(headRow);
      card.appendChild(heldLine);
      card.appendChild(rt("h2", "k-el-drill-q", cur.title));
      /* 272: the question as it was asked; its answer waits for the reveal */
      var ctx = E().contextOf(cur), right = E().rightOf(cur);
      if (ctx) card.appendChild(rt("p", "k-el-ctx", ctx));

      var revealLabel = right ? "Show the answer and rule" : "Show the rule";
      if (!d.revealed) {
        if (mode === "type") {
          typedEl = el("textarea", { class: "k-input k-fc-typed", "data-ui": "errorlog.drill-typed", rows: 2,
            "aria-label": "Your answer", placeholder: "Your answer, before you look…" });
          typedEl.value = d.typed || "";
          revealBtn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "errorlog.drill-reveal",
            text: revealLabel, disabled: typedEl.value.trim() ? null : "",
            onclick: function () { d.revealed = true; paint(); } });
          typedEl.addEventListener("input", function () {
            d.typed = typedEl.value;
            if (revealBtn) revealBtn.disabled = !d.typed.trim();
          });
          card.appendChild(el("div", { class: "k-el-drill-prompt" }, [
            typedEl,
            revealBtn
          ]));
        } else if (mode === "write") {
          revealBtn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "errorlog.drill-reveal",
            text: revealLabel, disabled: (pad && pad.hasInk()) ? null : "",
            onclick: function () { d.revealed = true; paint(); } });
          if (keptPadHost) {
            card.appendChild(keptPadHost);
            card.appendChild(el("div", { class: "k-fc-answer-foot" }, [revealBtn]));
          } else if (KOS.inkPad) {
            padHost = el("div", { class: "k-fc-answer", "data-ui": "errorlog.drill-answer" });
            pad = KOS.inkPad.mount(padHost, { kind: "strip", prefix: "review", item: "err:" + cur.id, title: "Error drill", q: cur.id });
            padForId = cur.id;
            pad.onInk(function () { if (revealBtn) revealBtn.disabled = false; });
            card.appendChild(padHost);
            card.appendChild(el("div", { class: "k-fc-answer-foot" }, [revealBtn]));
          } else {
            card.appendChild(el("div", { class: "k-el-drill-prompt" }, [
              el("p", { class: "k-muted", text: "Loading the writing pad…" }),
              el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "errorlog.drill-reveal",
                "aria-keyshortcuts": "Space", text: revealLabel,
                onclick: function () { d.revealed = true; paint(); } })
            ]));
            if (!loadingInk && KOS.lazy && KOS.lazy.need) {
              loadingInk = true;
              KOS.lazy.need(["ink-ui"]).then(function () { loadingInk = false; if (stage.isConnected) paint(); }, function () { loadingInk = false; });
            }
          }
        } else {
          card.appendChild(el("div", { class: "k-el-drill-prompt" }, [
            el("p", { class: "k-muted", text: "Answer it again. Why did it go wrong, and what rule stops it next time?" }),
            el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "errorlog.drill-reveal",
              "aria-keyshortcuts": "Space", text: revealLabel,
              onclick: function () { d.revealed = true; paint(); } })
          ]));
        }
      } else {
        if (keptPadHost) card.appendChild(keptPadHost);
        var notes = [];
        if (mode === "type" && String(d.typed || "").trim()) notes.push(el("div", { class: "k-el-note", "data-ui": "errorlog.drill-yours" }, [
          el("span", { class: "k-el-notek", text: "Your answer" }), el("span", { class: "k-el-notet", text: d.typed.trim() })
        ]));
        if (right) notes.push(el("div", { class: "k-el-note", "data-ui": "errorlog.drill-right" }, [
          el("span", { class: "k-el-notek", text: "Right answer" }), rt("div", "k-el-notet", right)
        ]));
        if (cur.wrongNote) notes.push(el("div", { class: "k-el-note" }, [
          el("span", { class: "k-el-notek", text: "What went wrong" }),
          rt("span", "k-el-notet", cur.wrongNote)
        ]));
        if (cur.ruleNote) notes.push(el("div", { class: "k-el-note k-el-note--rule" }, [
          el("span", { class: "k-el-notek", text: "Rule for next time" }),
          rt("span", "k-el-notet", cur.ruleNote)
        ]));
        else notes.push(ruleForm(cur));
        card.appendChild(el("div", { class: "k-el-notes k-el-notes--stack" }, notes));

        if (cur.mistakeTypes && cur.mistakeTypes.length) {
          card.appendChild(el("div", { class: "k-el-chips" }, cur.mistakeTypes.map(function (t) {
            var tag = el("span", { class: "k-el-tag", text: E().TYPE_MAP[t] || t });
            KOS.ui.state(tag, "on", true);
            return tag;
          })));
        }
        card.appendChild(el("div", { class: "k-el-cfoot" }, [
          el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "errorlog.drill-revisit", "aria-keyshortcuts": "1",
            text: "Still shaky (Revisit later)",
            onclick: function () {
              if (pad) pad.logged({ err: cur.id, outcome: "revisit" });
              dropPad();
              E().markRevisited(cur.id);
              d.revisitedN++;
              if (d.shaky.indexOf(cur.id) === -1) d.shaky.push(cur.id);
              d.idx++; d.revealed = false; d.typed = "";
              paint();
            } }),
          el("button", { type: "button", class: "k-btn k-btn--sm k-btn--primary", "data-intent": "primary", "data-ui": "errorlog.drill-resolve",
            "aria-keyshortcuts": "2", text: "✓ Got it (Mark resolved)",
            onclick: function () {
              var prevSt = cur.status;
              var at = d.idx;
              if (pad) pad.logged({ err: cur.id, outcome: "resolved" });
              dropPad();
              E().setStatus(cur.id, "resolved");
              d.resolvedN++;
              var again = KOS.view.redrawIfStill();
              KOS.ui.toast("Marked resolved.", false, {
                label: "Undo",
                run: function () {
                  E().setStatus(cur.id, prevSt);
                  d.resolvedN = Math.max(0, d.resolvedN - 1);
                  if (at === d.idx - 1) {
                    d.idx = at;
                  } else if (at < d.idx && d.queue[at] && d.queue[at].id === cur.id) {
                    var moved = d.queue.splice(at, 1)[0];
                    d.idx = Math.max(0, d.idx - 1);
                    d.queue.splice(d.idx, 0, moved);
                  }
                  d.revealed = false;
                  d.typed = "";
                  again();
                }
              });
              d.idx++; d.revealed = false; d.typed = "";
              paint();
            } }),
          el("button", { type: "button", class: "k-btn k-btn--sm k-btn--quiet k-spacer", "data-ui": "errorlog.drill-card-push",
            text: linked ? "✓ Open its flashcard ↗" : "→ Flashcard",
            onclick: function () { pushCard(cur.id, paint); } }),
          cur.deepLink ? el("button", { type: "button", class: "k-btn k-btn--sm k-btn--quiet", "data-ui": "errorlog.goto drill.goto", text: "Go to source ↗",
            onclick: function () { KOS.show(cur.deepLink.view, cur.deepLink.arg); } }) : null
        ].filter(Boolean)));
      }
      if (!touch) {
        card.appendChild(el("p", { class: "k-el-drill-keys", "data-ui": "errorlog.drill-keys" }, [
          kbd("Space"), " reveal · ", kbd("1"), " still shaky · ", kbd("2"), " resolved"
        ]));
      }
      stage.appendChild(card);
    }

    /* 273: no rule yet: write it here, in the drill */
    function ruleForm(cur) {
      var area = el("textarea", { class: "k-input", rows: 2, "data-ui": "errorlog.drill-rule", "aria-label": "Write your rule now", placeholder: "One short rule to avoid it next time" });
      return el("div", { class: "k-el-note k-el-note--rule" }, [
        el("span", { class: "k-el-notek", text: "Write your rule now" }), area,
        el("button", { type: "button", class: "k-btn k-btn--sm k-el-rulesave", "data-ui": "errorlog.drill-rule-save", text: "Save the rule", onclick: function () {
          var v = area.value.trim();
          if (!v) { area.focus(); return; }
          E().update(cur.id, { ruleNote: v });
          KOS.a11y.announce("Rule saved.");
          paint();
          var on = stage.querySelector("[data-ui~='errorlog.drill-card'] .k-btn--primary");
          if (on) on.focus();
        } })
      ]);
    }

    function onKey(ev) {
      if (ev.target && /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
      if (document.querySelector("[data-ui~='ui.dialog']")) return;
      if (!d.queue.length || d.idx >= d.queue.length) return;
      if (ev.code === "Space" && !d.revealed) {
        ev.preventDefault();
        if (!answered()) {
          KOS.ui.toast(mode === "write" ? "Write your answer first, or switch to Think." : "Type your answer first, or switch to Think.");
          return;
        }
        d.revealed = true; paint();
      }
      else if (d.revealed && ev.key === "1") { ev.preventDefault(); var b1 = stage.querySelector("[data-ui~='errorlog.drill-revisit']"); if (b1) b1.click(); }
      else if (d.revealed && ev.key === "2") { ev.preventDefault(); var b2 = stage.querySelector("[data-ui~='errorlog.drill-resolve']"); if (b2) b2.click(); }
    }
    document.addEventListener("keydown", onKey);
    if (KOS.view && KOS.view.onDispose) KOS.view.onDispose(function () { document.removeEventListener("keydown", onKey); dropPad(); });

    paint();
  }

  /* ============================================================
     ERROR LOG HUB (#/errorlog)
     ============================================================ */
  KOS.views.errorlog = function (main, arg) {
    KOS.shell.tree("none");
    if (arg && (arg === "drill" || arg.mode === "drill")) {
      renderDrill(main, typeof arg === "object" ? arg : {});
      return;
    }

    var state = {
      status: "open",
      subject: (arg && arg.subject) || "",
      topicRef: (arg && arg.topicRef) || "",
      mistakeType: (arg && arg.mistakeType) || "",
      source: (arg && arg.source) || "",
      q: (arg && arg.q) || "",
      limit: PAGE_SIZE
    };
    var drillBtn = null, routed = JSON.stringify(hubArg(state) || null);

    var headMount = el("div");
    var body = el("div", { class: "k-el-page" });
    main.appendChild(headMount);
    main.appendChild(body);

    function renderAll() {
      headMount.innerHTML = "";
      body.innerHTML = "";
      var allItems = E().all({});
      var openItems = allItems.filter(function (x) { return x.status !== "resolved"; });
      var resolvedItems = allItems.filter(function (x) { return x.status === "resolved"; });
      var isEmpty = allItems.length === 0;

      /* Auto-log quiz misses toggle lives cleanly in the header row alongside Quick Error Drill & + Log mistake */
      var autoSw = el("input", { type: "checkbox", role: "switch", class: "k-switch", "data-ui": "errorlog.auto-quiz",
        "aria-label": "Auto-log quiz misses" });
      autoSw.checked = !!E().getSetting("autoLogQuiz", false);
      autoSw.addEventListener("change", function () {
        E().setSetting("autoLogQuiz", autoSw.checked);
        KOS.ui.toast(autoSw.checked ? "Quiz misses will log automatically." : "Auto-log quiz misses turned off.");
      });
      var autoTog = el("label", { class: "k-el-autotog" }, [autoSw, el("span", { text: "Auto-log quiz misses" })]);

      /* Empty state: hide header actions so empty card holds the CTA and auto-log switch */
      var headActions = isEmpty ? [] : [autoTog];
      if (!isEmpty) {
        if (openItems.length) {
          /* ST-48: its count is the list's open entries, repainted with it */
          headActions.push(drillBtn = el("button", {
            type: "button", class: "k-btn k-btn--primary k-el-hbtn", "data-intent": "primary", "data-ui": "errorlog.start-drill",
            onclick: function () { KOS.show("errorlog", Object.assign({ mode: "drill" }, hubArg(state, true))); }
          }));
        } else drillBtn = null;
        headActions.push(el("button", {
          type: "button", class: (openItems.length ? "k-btn" : "k-btn k-btn--primary") + " k-el-hbtn",
          "data-intent": openItems.length ? null : "primary",
          "data-ui": "errorlog.head-add", text: "+ Log mistake",
          onclick: function () { openDialog({ source: "manual" }, function () { renderAll(); }); }
        }));
      }
      headMount.appendChild(KOS.ui.pageHeader({
        kicker: "Study · Error Log",
        title: "Error Log",
        sub: "Spot recurring mistakes, write the rule for next time, and turn weak spots into flashcards.",
        actions: headActions
      }));

      if (isEmpty) {
        var emp = KOS.ui.emptyState({
          compact: true,
          mark: "省",
          title: "No mistakes logged yet",
          body: "Miss something? Tap Log mistake there, or add it here.",
          action: el("button", {
            type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "errorlog.empty-add",
            text: "+ Log your first mistake",
            onclick: function () { openDialog({ source: "manual" }, function () { renderAll(); }); }
          })
        });
        body.appendChild(el("section", { class: "k-card k-el-icard", "data-ui": "errorlog.empty" }, [
          emp,
          el("div", { class: "k-el-cfoot", "data-ui": "errorlog.empty-auto" }, [
            autoTog,
            el("span", { class: "k-card-meta", text: "Saves missed quiz questions here automatically." })
          ])
        ]));
        return;
      }

      /* 1. Pattern Insights strip (derived on read; honest share-% bar scaling) */
      var typeRows = [], topicRows = [];
      var ins = E().insights(allItems);
      if (ins.total >= 2 && (ins.byType.length || ins.byTopic.length)) {
        var insWrap = el("div", { class: "k-el-insights", "data-ui": "errorlog.insights" });
        if (ins.byType.length) {
          var bars = el("div", { class: "k-el-bars" }, ins.byType.map(function (t, bi) {
            var fill = el("span");
            fill.style.setProperty("--p", Math.max(4, t.pct) + "%");
            fill.style.setProperty("--bar-c", BAR_TONES[bi % BAR_TONES.length]);
            var rowBtn = el("button", {
              type: "button", class: "k-el-barrow k-fill-switch", "data-ui": "errorlog.insight-type",
              "aria-pressed": "false",
              "aria-label": "Filter by " + t.label + " (" + t.count + ", " + t.pct + "%)",
              onclick: function () { state.mistakeType = state.mistakeType === t.id ? "" : t.id; state.limit = PAGE_SIZE; paintList(); }
            }, [
              el("span", { class: "k-el-barlbl", text: t.label }),
              el("span", { class: "k-el-bartrack", "aria-hidden": "true" }, [fill]),
              el("span", { class: "k-el-barval", text: t.count + " · " + t.pct + "%" })
            ]);
            typeRows.push({ id: t.id, btn: rowBtn });
            return rowBtn;
          }));
          insWrap.appendChild(el("section", { class: "k-card k-el-icard" }, [
            el("div", { class: "k-el-icard-h" }, [
              el("h2", { text: "Most frequent mistake types" }),
              el("span", { text: ins.total + " logged · " + ins.open + " open · tap to filter" })
            ]),
            bars
          ]));
        }
        if (ins.byTopic.length) {
          var tops = el("div", { class: "k-el-toplist" }, ins.byTopic.map(function (tp) {
            var sm = subjMeta(tp.subject);
            var row = el("button", {
              type: "button", class: "k-el-toprow k-fill-switch", "data-ui": "errorlog.insight-topic",
              "aria-pressed": "false",
              onclick: function () {
                if (state.subject === tp.subject && state.topicRef === (tp.topicRef || "")) {
                  state.subject = ""; state.topicRef = "";
                } else {
                  state.subject = tp.subject; state.topicRef = tp.topicRef || "";
                }
                state.limit = PAGE_SIZE;
                paintList();
              }
            }, [
              el("span", { class: "k-el-dot", "aria-hidden": "true" }),
              el("span", { class: "k-el-topname", text: tp.topicTitle }),
              tp.topicRef && tp.topicRef !== tp.topicTitle ? el("span", { class: "k-el-topref", text: sm.short + " " + tp.topicRef }) : el("span", { class: "k-el-topref", text: sm.short }),
              el("span", { class: "k-chip", "data-tone": tp.open >= 3 ? "crimson" : tp.open >= 2 ? "amber" : null, text: tp.open + " open" })
            ]);
            row.style.setProperty("--el-hue", sm.hue);
            topicRows.push({ subject: tp.subject, topicRef: tp.topicRef || "", btn: row });
            return row;
          }));
          insWrap.appendChild(el("section", { class: "k-card k-el-icard" }, [
            el("div", { class: "k-el-icard-h" }, [
              el("h2", { text: "Top error-prone topics" }),
              el("span", { text: "tap to filter" })
            ]),
            tops
          ]));
        }
        body.appendChild(insWrap);
      }

      /* 2. Filter & Search toolbar + Auto-log quiz misses toggle */
      var statusSeg = el("div", { class: "k-seg k-seg--quiet", role: "group", "aria-label": "Status filter", "data-ui": "errorlog.status-filter" }, [
        ["open", "Open (" + openItems.length + ")"],
        ["resolved", "Resolved (" + resolvedItems.length + ")"],
        ["all", "All (" + allItems.length + ")"]
      ].map(function (pair) {
        var on = state.status === pair[0];
        var b = el("button", { type: "button", class: "k-seg-item", "aria-pressed": String(on), text: pair[1],
          onclick: function () {
            state.status = pair[0]; state.limit = PAGE_SIZE;
            Array.prototype.forEach.call(statusSeg.children, function (c, ci) {
              var act = ci === ["open", "resolved", "all"].indexOf(pair[0]);
              c.setAttribute("aria-pressed", String(act));
              KOS.ui.state(c, "active", act);
            });
            paintList();
          } });
        if (on) KOS.ui.state(b, "active", true);
        return b;
      }));

      var searchIn = el("input", { type: "search", class: "k-input k-el-search", "data-ui": "errorlog.search",
        placeholder: "Search mistakes, topics, rules…", "aria-label": "Search Error Log" });
      searchIn.value = state.q;
      searchIn.addEventListener("input", function () { state.q = searchIn.value; state.limit = PAGE_SIZE; paintList(); });

      var subjF = el("select", { class: "k-input k-el-sel", "data-ui": "errorlog.filter-subject", "aria-label": "Filter by subject" },
        [el("option", { value: "", text: "All subjects" })].concat(E().SUBJECTS.map(function (s) {
          var o = el("option", { value: s.id, text: s.label });
          if (state.subject === s.id) o.selected = true;
          return o;
        })));
      subjF.addEventListener("change", function () { state.subject = subjF.value; state.topicRef = ""; state.limit = PAGE_SIZE; paintList(); });

      var typeF = el("select", { class: "k-input k-el-sel", "data-ui": "errorlog.filter-type", "aria-label": "Filter by mistake type" },
        [el("option", { value: "", text: "All mistake types" })].concat(E().MISTAKE_TYPES.map(function (t) {
          var o = el("option", { value: t.id, text: t.label });
          if (state.mistakeType === t.id) o.selected = true;
          return o;
        })));
      typeF.addEventListener("change", function () { state.mistakeType = typeF.value; state.limit = PAGE_SIZE; paintList(); });

      var srcF = el("select", { class: "k-input k-el-sel", "data-ui": "errorlog.filter-source", "aria-label": "Filter by source" },
        [el("option", { value: "", text: "All sources" })].concat(E().SOURCES.map(function (s) {
          var o = el("option", { value: s.id, text: s.label });
          if (state.source === s.id) o.selected = true;
          return o;
        })));
      srcF.addEventListener("change", function () { state.source = srcF.value; state.limit = PAGE_SIZE; paintList(); });

      var activeTopicBar = el("div", { class: "k-el-activebar", hidden: "" });
      body.appendChild(el("div", { class: "k-el-bar" }, [statusSeg, searchIn, subjF, typeF, srcF]));
      body.appendChild(activeTopicBar);

      var listMount = el("div", { class: "k-el-list", "data-ui": "errorlog.list" });
      body.appendChild(listMount);

      function paintList() {
        subjF.value = state.subject;
        typeF.value = state.mistakeType;
        srcF.value = state.source;
        typeRows.forEach(function (r) {
          var on = state.mistakeType === r.id;
          r.btn.setAttribute("aria-pressed", String(on));
          KOS.ui.state(r.btn, "active", on);
          r.btn.classList.toggle("k-el-note--rule", on);
        });
        topicRows.forEach(function (r) {
          var on = state.subject === r.subject && state.topicRef === r.topicRef;
          r.btn.setAttribute("aria-pressed", String(on));
          KOS.ui.state(r.btn, "active", on);
          r.btn.classList.toggle("k-el-note--rule", on);
        });
        activeTopicBar.innerHTML = "";
        activeTopicBar.hidden = !state.topicRef;
        if (state.topicRef) {
          activeTopicBar.appendChild(el("button", {
            type: "button", class: "k-btn k-btn--sm k-btn--quiet", "data-ui": "errorlog.clear-topic",
            text: "Topic: " + state.topicRef + " ✕",
            onclick: function () { state.topicRef = ""; paintList(); }
          }));
        }

        var drillN = state.status === "resolved" ? 0 : E().all(Object.assign({ status: "open" }, hubArg(state, true))).length;
        if (drillBtn) { drillBtn.textContent = "▶ Quick Error Drill (" + drillN + ")"; drillBtn.hidden = !drillN; }
        /* the address carries the filter, so a reload or redraw keeps it */
        var now = JSON.stringify(hubArg(state) || null);
        if (now !== routed && KOS.router && KOS.router.replaceArg) { routed = now; KOS.router.replaceArg("errorlog", hubArg(state)); }

        listMount.innerHTML = "";
        var filtered = E().all({
          status: state.status,
          subject: state.subject || undefined,
          topicRef: state.topicRef || undefined,
          mistakeType: state.mistakeType || undefined,
          source: state.source || undefined,
          q: state.q || undefined
        });

        if (!filtered.length) {
          listMount.appendChild(KOS.ui.emptyState({
            compact: true, mark: "空",
            title: "No mistakes match these filters",
            body: "Clear a filter or switch between Open and Resolved.",
            action: el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "errorlog.reset-filters", text: "Reset filters",
              onclick: function () { state.status = "open"; state.subject = ""; state.topicRef = ""; state.mistakeType = ""; state.source = ""; state.q = ""; state.limit = PAGE_SIZE; renderAll(); } })
          }));
          return;
        }

        filtered.slice(0, state.limit).forEach(function (it) {
          var sm = subjMeta(it.subject);
          var linked = E().hasLinkedCard(it);
          var card = el("article", { class: "k-el-card", "data-ui": "errorlog.card" });
          card.style.setProperty("--el-hue", sm.hue);
          if (it.status === "resolved") KOS.ui.state(card, "resolved", true);

          var stChip = it.status === "resolved"
            ? el("span", { class: "k-chip", "data-tone": "teal", text: "✓ Resolved" })
            : it.status === "revisited"
              ? el("span", { class: "k-chip", "data-tone": "amber", text: "Revisited ×" + (it.reviewCount || 1) })
              : el("span", { class: "k-chip", "data-tone": "crimson", text: "Open" });

          /* Mistake-type pills sit on the TOP metadata row (compact & scannable) */
          var tagChips = (it.mistakeTypes || []).map(function (t) {
            var tg = el("span", { class: "k-el-tag", "data-ui": "errorlog.tag", text: E().TYPE_MAP[t] || t });
            KOS.ui.state(tg, "on", true);
            return tg;
          });

          card.appendChild(el("div", { class: "k-el-chead", "data-ui": "errorlog.card-head" }, [
            el("span", { class: "k-el-dot", "aria-hidden": "true" }),
            el("span", { class: "k-el-subj", text: sm.label }),
            it.topicRef || it.topicTitle ? el("span", { class: "k-el-topic", text: [it.topicRef, it.topicTitle && it.topicTitle !== it.topicRef ? it.topicTitle : null].filter(Boolean).join(" · ") }) : null,
            el("span", { class: "k-chip", text: srcLabel(it.source) }),
            stChip
          ].concat(tagChips).concat([
            el("span", { class: "k-el-meta", text: relTime(it.createdAt) })
          ]).filter(Boolean)));

          card.appendChild(rt("h3", "k-el-title", it.title));
          /* an answer of your own replaces the captured one (269) */
          var ctx = it.rightAnswer ? E().contextOf(it) : it.context;
          if (ctx) card.appendChild(rt("p", "k-el-ctx", ctx));

          if (it.wrongNote || it.ruleNote || it.rightAnswer) {
            card.appendChild(el("div", { class: "k-el-notes" }, [
              it.rightAnswer ? el("div", { class: "k-el-note", "data-ui": "errorlog.right" }, [
                el("span", { class: "k-el-notek", text: "Right answer" }), rt("span", "k-el-notet", it.rightAnswer)
              ]) : null,
              it.wrongNote ? el("div", { class: "k-el-note" }, [
                el("span", { class: "k-el-notek", text: "What went wrong" }),
                rt("span", "k-el-notet", it.wrongNote)
              ]) : null,
              it.ruleNote ? el("div", { class: "k-el-note k-el-note--rule" }, [
                el("span", { class: "k-el-notek", text: "Rule for next time" }),
                rt("span", "k-el-notet", it.ruleNote)
              ]) : null
            ].filter(Boolean)));
          }

          /* Clean card footer: Delete stays inside Edit dialog */
          var foot = el("div", { class: "k-el-cfoot" }, [
            it.deepLink ? el("button", { type: "button", class: "k-btn k-btn--sm k-btn--quiet", "data-ui": "errorlog.goto",
              text: "Go to source ↗",
              onclick: function () { KOS.show(it.deepLink.view, it.deepLink.arg); } }) : null,
            el("button", { type: "button", class: "k-btn k-btn--sm" + (linked ? " k-btn--quiet" : ""), "data-ui": "errorlog.to-card",
              text: linked ? "✓ Open its flashcard ↗" : "→ Turn into flashcard",
              onclick: function () { pushCard(it.id, paintList); } }),
            el("span", { class: "k-spacer" }),
            el("button", { type: "button", class: "k-btn k-btn--sm k-btn--quiet", "data-ui": "errorlog.edit",
              text: "Edit",
              onclick: function () { openDialog(it, function () { renderAll(); }); } }),
            el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "errorlog.resolve",
              text: it.status === "resolved" ? "Reopen" : "✓ Mark resolved",
              onclick: function () {
                var prevSt = it.status;
                var nextSt = it.status === "resolved" ? "open" : "resolved";
                E().setStatus(it.id, nextSt);
                KOS.ui.toast(nextSt === "resolved" ? "Marked resolved." : "Reopened mistake.", false, {
                  label: "Undo",
                  run: function () { E().setStatus(it.id, prevSt); renderAll(); }
                });
                renderAll();
              } })
          ].filter(Boolean));
          card.appendChild(foot);
          listMount.appendChild(card);
        });

        if (filtered.length > state.limit) {
          var rem = filtered.length - state.limit;
          listMount.appendChild(el("div", { class: "k-el-pager" }, [
            el("span", { text: "Showing 1–" + state.limit + " of " + filtered.length + " mistakes" }),
            el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "errorlog.more",
              text: "Show " + Math.min(PAGE_SIZE, rem) + " more",
              onclick: function () { state.limit += PAGE_SIZE; paintList(); } })
          ]));
        }
      }

      paintList();
    }

    renderAll();
  };

  KOS.errorLogUI = { openDialog: openDialog };
})();

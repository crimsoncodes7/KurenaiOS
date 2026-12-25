/* Kurenai OS — modules/crwrite.js (KOS.crWrite)
   The Writing Desk (design 31m–31n): a distraction-free Markdown page with a word count, versions,
   the diff between two of them, and a sprint run in Focus (a word target and a timer).

   A DRAFT lives on this device only, in kurenai-os-creatives as "doc:<id>"
     { id, title, text, versions: [{at, text, words}], lesson, study, unit, ms, at }
   It is typed into freely and saved as you go (it writes only its own file). "Save to Practice Log"
   is the one step that makes a WORK (KOS.creatives.addWork, a synced record and a copy of the
   text), and from there the check; a project's draft saves as its milestone. Words written pay
   nothing by themselves (invariant 154).
   Pages: #/creatives/writing/write (the drafts) and …/write/<id> (one draft).                   */
(function () {
  "use strict";
  var el = KOS.ui.el;
  var SID = "creatives";
  function CR() { return KOS.creatives; }
  function F() { return KOS.creatives.files; }
  function rid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function words(t) { return CR().words(t); }
  function fmtDate(ts) { var d = new Date(ts); return d.toLocaleDateString(undefined, { day: "numeric", month: "short" }) + " " + d.toTimeString().slice(0, 5); }

  function fmtShort(ts) { return new Date(ts).toLocaleDateString(undefined, { day: "numeric", month: "short" }); }

  /* ---------------- drafts ---------------- */
  function create(rec, cb) {
    var id = rid(), doc = Object.assign({ id: "doc:" + id, title: "Untitled", text: "", versions: [], at: Date.now() }, rec);
    if (!F().available()) { cb(null); return; }
    F().tx("readwrite", function (os) { os.put(doc); }, function () { cb(id); });
  }
  function load(id, cb) { F().get("doc:" + id, function (err, d) { cb(d || null); }); }
  function save(doc, cb) { delete doc._unsaved; doc.at = Date.now(); F().tx("readwrite", function (os) { os.put(doc); }, cb); }
  function list(cb) {
    if (!F().available()) { cb([]); return; }
    F().all(function (err, rows) { cb((rows || []).filter(function (r) { return String(r.id).indexOf("doc:") === 0; }).sort(function (a, b) { return b.at - a.at; })); });
  }
  function openStudy(lid, sid, opts) {
    var s = CR().study(lid, sid); if (!s) return;
    if (!(opts && opts.fresh)) {
      list(function (docs) {
        var hit = docs.filter(function (d) { return d.lesson === lid && d.study === sid && !d.savedWorkId; })[0];
        if (hit) { KOS.show("creatives", { page: "write", id: hit.id.slice(4) }); return; }
        create({ title: lid + "·" + sid + " " + s.t, text: s.setup || "", lesson: lid, study: sid }, function (id) {
          if (id) KOS.show("creatives", { page: "write", id: id });
        });
      });
      return;
    }
    create({ title: lid + "·" + sid + " " + s.t, text: s.setup || "", lesson: lid, study: sid }, function (id) {
      if (id) KOS.show("creatives", { page: "write", id: id });
    });
  }
  function openMilestone(uid, i, opts) {
    var p = CR().project(uid); if (!p) return;
    if (!(opts && opts.fresh)) {
      list(function (docs) {
        var hit = docs.filter(function (d) { return d.unit === uid && d.ms === i && !d.savedWorkId; })[0];
        if (hit) { KOS.show("creatives", { page: "write", id: hit.id.slice(4) }); return; }
        create({ title: p.t + " · " + p.milestones[i], text: "", unit: uid, ms: i }, function (id) { if (id) KOS.show("creatives", { page: "write", id: id }); });
      });
      return;
    }
    create({ title: p.t + " · " + p.milestones[i], text: "", unit: uid, ms: i }, function (id) { if (id) KOS.show("creatives", { page: "write", id: id }); });
  }

  /* ---------------- the diff: words, longest common subsequence ---------------- */
  function diff(a, b) {
    var A = String(a || "").split(/(\s+)/), B = String(b || "").split(/(\s+)/);
    if (A.length * B.length > 4e6) return [{ op: "del", t: a }, { op: "ins", t: b }];
    var n = A.length, m = B.length, L = [];
    for (var i = 0; i <= n; i++) { L.push(new Uint16Array(m + 1)); }
    for (i = n - 1; i >= 0; i--) for (var j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var out = [], push = function (op, t) { var last = out[out.length - 1]; if (last && last.op === op) last.t += t; else out.push({ op: op, t: t }); };
    i = 0; j = 0;
    while (i < n && j < m) {
      if (A[i] === B[j]) { push("same", A[i]); i++; j++; }
      else if (L[i + 1][j] >= L[i][j + 1]) { push("del", A[i]); i++; }
      else { push("ins", B[j]); j++; }
    }
    while (i < n) push("del", A[i++]);
    while (j < m) push("ins", B[j++]);
    return out;
  }
  function diffView(a, b) {
    return el("div", { class: "k-cr-diff", "data-ui": "cr.diff" }, diff(a, b).map(function (p) {
      if (p.op === "same") return document.createTextNode(p.t);
      return el(p.op === "ins" ? "ins" : "del", { class: "k-cr-diff-" + p.op, text: p.t });
    }));
  }

  /* ---------------- the drafts page ---------------- */
  function newDraft() { KOS.show("creatives", { page: "write", id: "new-" + rid() }); }
  function listPage(main) {
    var newBtn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "cr.draft-new", text: "New draft", onclick: newDraft });
    var head = el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Drafts" }), el("span", { class: "k-card-meta", text: "on this device" })]);
    var box = el("section", { class: "k-card k-cr-drafts", "data-ui": "cr.drafts", "aria-label": "Your drafts" }, [head]);
    var rows = el("div", { class: "k-cr-draftlist", role: "list" });
    box.appendChild(rows);
    main.appendChild(box);
    list(function (docs) {
      if (!rows.isConnected) return;
      if (!docs.length) {
        rows.appendChild(KOS.ui.emptyState({ compact: true, mark: "文", title: "No drafts yet",
          action: el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "cr.draft-empty-new", text: "New draft", onclick: newDraft }) }));
        return;
      }
      head.appendChild(newBtn);
      docs.forEach(function (d, idx) {
        var delBtn = el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "cr.draft-del", "aria-label": "Delete " + d.title, text: "Delete", onclick: function () {
          KOS.ui.confirm({ title: "Delete this draft?", body: "“" + d.title + "” will be removed from this device. Anything already saved to the Practice Log stays.", confirmLabel: "Delete", danger: true }, function () {
            F().del(d.id, function () {
              KOS.rerender();
              if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce("Draft deleted.");
              setTimeout(function () {
                var btns = document.querySelectorAll('[data-ui~="cr.draft-open"], [data-ui~="cr.draft-empty-new"], [data-ui~="cr.draft-new"]');
                var next = btns[Math.min(idx, btns.length - 1)];
                if (next) next.focus();
              }, 0);
            });
          });
        } });
        rows.appendChild(el("div", { class: "k-cr-draftrow", role: "listitem", "data-ui": "cr.draft-row" }, [
          el("button", { type: "button", class: "k-cr-draftopen", "data-ui": "cr.draft-open", onclick: function () { KOS.show("creatives", { page: "write", id: d.id.slice(4) }); } }, [
            el("span", { class: "k-cr-draftrow-t", text: d.title }),
            d.savedAt ? el("span", { class: "k-chip", "data-ui": "cr.draft-saved", text: "Saved · " + fmtShort(d.savedAt) }) : null,
            el("span", { class: "k-mono k-muted", text: words(d.text) + " words" }),
            el("span", { class: "k-mono k-muted", text: fmtDate(d.at) })
          ].filter(Boolean)),
          delBtn
        ]));
      });
    });
  }

  /* ---------------- one draft ---------------- */
  function deskPage(main, id) {
    var holder = el("div", { class: "k-cr-write", "data-ui": "cr.writing-desk", "data-doc": id });
    main.appendChild(holder);
    var cache = KOS.view && KOS.view.memo ? KOS.view.memo("crWrite:" + id, function () { return { doc: null }; }) : null;
    if (cache && cache.doc) {
      build(holder, cache.doc, cache);
      return;
    }
    var still = KOS.view && KOS.view.token ? KOS.view.token() : function () { return holder.isConnected; };
    load(id, function (doc) {
      if (!still() || !holder.isConnected) return;
      if (!doc && String(id).indexOf("new-") === 0) {
        doc = { id: "doc:" + id, title: "Untitled", text: "", versions: [], at: Date.now(), _unsaved: true };
      }
      if (!doc) { holder.appendChild(KOS.ui.emptyState({ mark: "文", title: "This draft is not on this device", body: "Drafts stay where they were written.", action: el("button", { type: "button", class: "k-btn", text: "All drafts", onclick: function () { KOS.show("creatives", { page: "write" }); } }) })); return; }
      if (cache) cache.doc = doc;
      build(holder, doc, cache);
    });
  }
  function build(holder, doc, cache) {
    var s = doc.lesson ? CR().study(doc.lesson, doc.study) : null, target = s && s.target ? s.target : 0;
    var proj = doc.unit != null ? CR().project(doc.unit) : null;
    var timer = null;
    var title = el("input", { class: "k-input k-cr-write-title", "data-ui": "cr.draft-title", "aria-label": "Title", value: doc.title,
      oninput: function () { doc.title = title.value.slice(0, 120) || "Untitled"; later(); } });
    var area = el("textarea", { class: "k-cr-paper", "data-ui": "cr.paper", "aria-label": "Your draft", spellcheck: "true",
      oninput: function () { doc.text = area.value; paintCount(); later(); } });
    area.value = doc.text || "";
    var count = el("span", { class: "k-cr-count k-mono", "aria-live": "off" });
    var bar = target ? el("span", { class: "k-bar k-bar--4", role: "img" }, [el("i")]) : null;
    var savedNote = el("span", { class: "k-muted k-cr-savednote", "aria-live": "polite" });
    function paintCount() {
      var n = words(area.value);
      count.textContent = n + (target ? " / " + target : "") + " words";
      if (bar) { bar.style.setProperty("--p", Math.min(100, Math.round(100 * n / target)) + "%"); bar.setAttribute("aria-label", n + " of " + target + " words"); }
      paintSprint(doc, n);
    }
    function hasContent() { return !doc._unsaved || area.value.trim() || (doc.title && doc.title !== "Untitled") || (doc.versions && doc.versions.length); }
    function later() {
      clearTimeout(timer); savedNote.textContent = "";
      if (!hasContent()) return;
      timer = setTimeout(function () { timer = null; save(doc, function () { savedNote.textContent = "Saved on this device"; }); }, 600);
    }
    /* creatives#6: a draft typed just before the iPad closes the page, or
       before you leave the desk, is written at once rather than after the
       600 ms pause it never reaches */
    function flush() { if (!timer) return; clearTimeout(timer); timer = null; if (hasContent()) save(doc); }
    if (cache) cache.cancel = function () { clearTimeout(timer); timer = null; };
    function onHide() { if (document.visibilityState === "hidden") flush(); }
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onHide);
    /* the doc loads asynchronously: tie the listeners to this page's render
       only while its holder is still on the page */
    if (holder.isConnected && KOS.view && KOS.view.onDispose) KOS.view.onDispose(function () {
      flush();
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onHide);
    });
    paintCount();

    var side = el("aside", { class: "k-cr-write-side", "aria-label": "About this draft" });
    if (s) side.appendChild(el("section", { class: "k-card k-cr-brief", "data-ui": "cr.brief" }, [
      el("span", { class: "k-kicker", text: doc.lesson + "·" + doc.study + " · ≈ " + s.min + " min" }),
      el("b", { text: s.t }),
      el("dl", { class: "k-cr-study-dl" }, [el("div", {}, [el("dt", { text: "Given" }), el("dd", { text: s.give })]), el("div", {}, [el("dt", { text: "Your one variable" }), el("dd", { text: s.vary })])]),
      el("button", { type: "button", class: "k-link", text: "Open the lesson ›", onclick: function () { KOS.show("ref", { subject: SID, ref: doc.lesson }); } })
    ]));
    if (proj) side.appendChild(el("section", { class: "k-card k-cr-brief", "data-ui": "cr.brief" }, [
      el("span", { class: "k-kicker", text: "Project · milestone " + (doc.ms + 1) + " of " + proj.milestones.length }),
      el("b", { text: proj.milestones[doc.ms] }), el("p", { class: "k-muted", text: proj.brief })
    ]));
    /* started from a prompt (crprompts.js): it stays beside the page, out of the words */
    if (doc.prompt && KOS.crPrompts) side.appendChild(el("section", { class: "k-card k-cr-brief", "data-ui": "cr.brief" }, [
      el("span", { class: "k-kicker", text: "Your prompt" }), KOS.crPrompts.view(doc.prompt)]));
    side.appendChild(sprintCard(doc, area));
    side.appendChild(versionsCard(doc, area, later, paintCount));

    var saving = false;
    var saveBtn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "cr.save-log",
      text: proj ? "Save as milestone " + (doc.ms + 1) : "Save to Practice Log",
      onclick: function () {
        if (saving) return;
        if (!area.value.trim()) { KOS.ui.toast("Write something first: anything counts.", true); return; }
        /* CR-10: the study's setup is given, not made — saved unchanged it is not a piece of work */
        var given = doc.lesson && doc.study && CR().study(doc.lesson, doc.study) ? CR().study(doc.lesson, doc.study).setup : null;
        var squash = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
        if (given && squash(area.value) === squash(given)) { KOS.ui.toast("Write your part first: the setup is the study's, not yet yours.", true); return; }
        saving = true; saveBtn.disabled = true; var prevTxt = saveBtn.textContent; saveBtn.textContent = "Saving…";
        clearTimeout(timer); timer = null;
        save(doc, function () {
          var rec = { kind: "text", title: doc.title, words: words(area.value), lesson: doc.lesson || null, study: doc.study || null, track: "write", unit: doc.unit != null ? doc.unit : null, ms: doc.ms != null ? doc.ms : null };
          CR().addWork(rec, { text: area.value, doc: doc.id }, function (wid) {
            if (!wid) { saving = false; saveBtn.disabled = false; saveBtn.textContent = prevTxt; KOS.ui.toast("Could not save.", true); return; }
            doc.savedAt = Date.now(); doc.savedWorkId = wid;
            save(doc, function () {
              if (doc.lesson && doc.study) KOS.show("creatives", { page: "check", id: wid });
              else if (proj) { KOS.ui.toast("Milestone saved."); KOS.show("creatives", { page: "project", id: doc.unit }); }
              else { KOS.ui.toast("Saved to your Practice Log."); KOS.show("creatives", { page: "log", id: wid }); }
            });
          });
        });
      } });
    holder.appendChild(el("div", { class: "k-cr-write-grid" }, [
      el("div", { class: "k-cr-write-main" }, [
        el("div", { class: "k-cr-write-head" }, [title]),
        area,
        el("div", { class: "k-cr-write-foot" }, [count, bar, savedNote, el("span", { class: "k-cr-grow" }), saveBtn].filter(Boolean))
      ]),
      side
    ]));
  }
  /* CR-34: a sprint measures its target from the words the draft had when
     it began, while Focus runs (on this device, in memory) */
  var sprint = null;
  function sprintLive(doc) { return sprint && sprint.doc === doc.id && KOS.focus && KOS.focus.state() !== "idle"; }
  function paintSprint(doc, n) {
    var out = document.querySelector('[data-ui~="cr.sprint-progress"]');
    if (!out || !sprintLive(doc)) return;
    var got = Math.max(0, n - sprint.from);
    out.textContent = got + " / " + sprint.target + " words this sprint" + (got >= sprint.target ? " ✓" : "");
  }
  function sprintCard(doc, area) {
    var tgt = el("input", { class: "k-input k-cr-num", type: "number", min: "50", max: "3000", step: "50", value: "150", "aria-label": "Word target" });
    var mins = el("select", { class: "k-input", "aria-label": "Minutes" }, [10, 15, 20, 25].map(function (m) { return el("option", { value: String(m), text: m + " min" }); }));
    mins.value = "15";
    var running = KOS.focus && KOS.focus.state() !== "idle";
    var live = sprintLive(doc);
    var prog = live ? el("p", { class: "k-cr-sprint-row", "data-ui": "cr.sprint-progress", role: "status" }) : null;
    var card = el("section", { class: "k-card k-cr-sprint", "data-ui": "cr.sprint" }, [
      el("span", { class: "k-kicker", text: "Sprint" }),
      prog || el("div", { class: "k-cr-sprint-row" }, [el("label", {}, ["Words ", tgt]), mins]),
      el("button", { type: "button", class: "k-btn", "data-ui": "cr.sprint-start", text: running ? "Focus is running" : "▶ Start a sprint", disabled: running ? "" : null,
        onclick: function () {
          if (!KOS.focus) return;
          sprint = { doc: doc.id, from: words(area.value), target: +tgt.value || 150 };
          KOS.focus.start({ mode: "custom", workMin: +mins.value, breakMin: 0, subject: SID, ref: doc.lesson || null,
            objective: "Sprint: " + sprint.target + " words · " + doc.title });
          KOS.rerender();
          /* the redraw is a new textarea: focus that one, after it lands */
          setTimeout(function () { var p = document.querySelector('[data-ui~="cr.paper"]'); if (p) p.focus(); }, 0);
        } })
    ]);
    if (live) setTimeout(function () { paintSprint(doc, words(area.value)); }, 0);
    return card;
  }
  function versionsCard(doc, area, later, paintCount) {
    var box = el("section", { class: "k-card k-cr-versions", "data-ui": "cr.versions" });
    function paint() {
      box.innerHTML = "";
      box.appendChild(el("div", { class: "k-cr-versions-h" }, [el("span", { class: "k-kicker", text: "Versions" }),
        el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "cr.version-save", text: "Keep this version", onclick: function () {
          var t = area.value; if (doc.versions.length && doc.versions[doc.versions.length - 1].text === t) { KOS.ui.toast("Nothing changed since the last version."); return; }
          doc.versions.push({ at: Date.now(), text: t, words: words(t) }); later(); paint();
          var keepBtn = box.querySelector('[data-ui~="cr.version-save"]');
          if (keepBtn) keepBtn.focus();
          KOS.a11y.announce("Version " + doc.versions.length + " kept.");
        } })]));
      if (!doc.versions.length) { box.appendChild(el("p", { class: "k-muted", text: "None yet." })); return; }
      box.appendChild(el("ol", { class: "k-cr-verlist" }, doc.versions.map(function (v, i) {
        return el("li", {}, [el("span", { class: "k-mono", text: "v" + (i + 1) }), el("span", { class: "k-muted", text: fmtDate(v.at) + " · " + v.words + " words" }),
          el("button", { type: "button", class: "k-link", "data-ui": "cr.version-diff", text: "Compare with now", onclick: function () { openDiff(doc.versions[i].text, area.value, "v" + (i + 1), "now"); } }),
          el("button", { type: "button", class: "k-link", "data-ui": "cr.version-restore", text: "Restore this version", onclick: function () {
            var prev = area.value, targetText = doc.versions[i].text, label = "v" + (i + 1);
            if (prev === targetText) { KOS.ui.toast("Draft already matches " + label + "."); return; }
            var prevLen = doc.versions.length, pushed = false;
            if (!prevLen || doc.versions[prevLen - 1].text !== prev) { doc.versions.push({ at: Date.now(), text: prev, words: words(prev) }); pushed = true; }
            doc.text = targetText; area.value = targetText; paintCount(); later(); paint();
            area.focus();
            KOS.ui.toast("Restored " + label + (pushed ? " · previous text kept as v" + doc.versions.length : ""), false, { label: "Undo", run: function () {
              function applyUndo(targetDoc, curText, live) {
                targetDoc.versions = targetDoc.versions || [];
                if (pushed && targetDoc.versions.length === prevLen + 1 && targetDoc.versions[prevLen].text === prev) targetDoc.versions.pop();
                if (curText !== targetText && (!targetDoc.versions.length || targetDoc.versions[targetDoc.versions.length - 1].text !== curText)) {
                  targetDoc.versions.push({ at: Date.now(), text: curText, words: words(curText) });
                }
                targetDoc.text = prev;
                if (live) { area.value = prev; paintCount(); later(); paint(); area.focus(); return; }
                var docId = String(targetDoc.id || "").replace(/^doc:/, "");
                var sel = '[data-ui~="cr.writing-desk"][data-doc="' + docId.replace(/[\\"]/g, "\\$&") + '"]';
                var cache = document.querySelector(sel) && KOS.view && KOS.view.memo ? KOS.view.memo("crWrite:" + docId) : null;
                if (cache) { if (cache.cancel) cache.cancel(); if (cache.doc && cache.doc.id === targetDoc.id) cache.doc = targetDoc; }
                save(targetDoc, function () {
                  if ((document.querySelector(sel) || document.querySelector('[data-ui~="cr.drafts"]')) && KOS.rerender) KOS.rerender();
                });
              }
              if (area.isConnected) {
                applyUndo(doc, area.value, true);
              } else {
                var docId = String(doc.id || "").replace(/^doc:/, "");
                var sel = '[data-ui~="cr.writing-desk"][data-doc="' + docId.replace(/[\\"]/g, "\\$&") + '"]';
                load(docId, function (latest) {
                  var targetDoc = latest || doc;
                  var liveArea = document.querySelector(sel + ' [data-ui~="cr.paper"]');
                  applyUndo(targetDoc, liveArea ? liveArea.value : targetDoc.text, false);
                });
              }
            } });
          } })]);
      }).reverse()));
    }
    paint();
    return box;
  }
  function openDiff(a, b, la, lb) {
    var body = el("div", { class: "k-cr-diffwrap" }, [
      el("p", { class: "k-muted" }, [el("del", { class: "k-cr-diff-del", text: "struck" }), " is gone from " + la + ", ", el("ins", { class: "k-cr-diff-ins", text: "underlined" }), " is new in " + lb + "."]),
      diffView(a, b)
    ]);
    KOS.crDialog({ title: "What the revision changed · " + la + " → " + lb, body: body, wide: true });
  }

  KOS.crWrite = { list: listPage, listDocs: list, newDraft: newDraft, desk: deskPage, openStudy: openStudy, openMilestone: openMilestone, diff: diff, diffView: diffView, load: load, create: create };
})();

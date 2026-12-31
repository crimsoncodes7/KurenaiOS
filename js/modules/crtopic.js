/* Kurenai OS — modules/crtopic.js (KOS.crTopic)
   A Creatives lesson on the shared topic page (design 31c–31d, built like Japanese's 28e). hub.js's
   KOS.views.ref stays the one topic page; for a Creatives lesson it asks this module what differs,
   through begin(ref):
     decoratePath   "Creatives / Writing / Unit 1 The sentence and the paragraph"
     tabs           Notes · Micro-studies · Theory cards · Project (no Quiz or Exam: nothing here is
                    examined); Theory cards are the shared flashcards engine, retitled
     render         Notes (one page at a time, read after a dwell), Micro-studies (31d), Project
     status / inspectorBody   four checks from evidence (invariant 154), the studies, the cards
     spine          the lesson's own space, its units under their stage (invariant 156a)
   Reading evidence is written through KOS.creatives.markPage; nothing else here writes.        */
(function () {
  "use strict";
  var el = KOS.ui.el;
  var SID = "creatives";
  var DWELL = 2500, LEAVE = 1500;
  function CR() { return KOS.creatives; }
  function announce(m) { if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce(m); }
  function evidenceChanged(ref) { document.dispatchEvent(new window.CustomEvent("kos:cr-evidence", { detail: { ref: ref } })); }

  /* ================= the spine ================= */
  /* the space's own stages (Craft, Story…) over its units; hub.js lists only that space's */
  function spine() {
    return {
      tracks: false,
      stageHead: function (stage) {
        var bits = String(stage).split(":"), t = CR().track(bits[0]) || {}, g = (t.stages || [])[+bits[1]];
        return el("div", { class: "k-spine-stage k-cr-spine-stage", "data-ui": "cr.spine-stage" }, [
          el("span", { class: "k-cr-emblem", lang: "ja", "aria-hidden": "true", text: t.k || "" }), g ? g[0] : t.name || ""
        ]);
      }
    };
  }

  /* ================= shared pieces ================= */
  /* startStudy(lesson, study): open where the study is made; the Writing Desk starts a draft with
     the study's setup already written (the 80% given) */
  function startStudy(lid, sid, opts) {
    var s = CR().study(lid, sid); if (!s) return;
    if (s.tool === "desk" && KOS.crWrite) { KOS.crWrite.openStudy(lid, sid, opts); return; }
    if (s.tool === "sketch" && KOS.crSketch) { KOS.show("creatives", { page: "sketch", id: lid + "." + sid }); return; }
    if (s.tool && s.tool.indexOf("drill:") === 0) { KOS.show("creatives", { page: "drills", id: s.tool.slice(6) + "@" + lid + "." + sid }); return; }
    KOS.show("creatives", { page: "add", id: lid + "." + sid });
  }
  /* a critique's "one thing to try", pinned to this study's next rep (per device, 31r) */
  function tipLine(lid, sid) {
    var t = CR().tip(lid, sid); if (!t) return null;
    return el("p", { class: "k-cr-tip", "data-ui": "cr.tip" }, [el("b", { text: "Try this rep" }), el("span", { text: t.text }),
      el("button", { type: "button", class: "k-link", "data-ui": "cr.tip-clear", text: "Done with it", onclick: function () { CR().pinTip(lid, sid, null); KOS.rerender(); } })]);
  }
  KOS.crTip = tipLine;
  function studyCard(L, s, o) {
    o = o || {};
    var works = CR().studyWorks(L.id, s.id), passed = CR().studyPassed(L.id, s.id), last = works[0];
    var unchecked = last && !last.check ? last : null;
    var notYet = !passed && last && last.check && !last.check.pass;
    var state = passed ? "passed" : unchecked ? "saved" : notYet ? "notyet" : null;
    var startBtn = el("button", { type: "button", class: (!works.length && o.next) || notYet ? "k-btn k-btn--primary" : "k-btn", "data-intent": (!works.length && o.next) || notYet ? "primary" : null, "data-ui": "cr.study-start",
      text: works.length ? "Another rep" : "▶ Start", onclick: function () { startStudy(L.id, s.id); } });
    var foot = el("div", { class: "k-cr-study-foot" }, [
      passed ? el("span", { class: "k-cr-done", "data-tone": "done", text: "✓ Check passed" })
        : unchecked ? el("span", { class: "k-cr-done", "data-tone": "now", text: "✓ Saved · check to do" })
        : notYet ? el("span", { class: "k-muted", text: "Not yet · try another rep" }) : null,
      el("span", { class: "k-cr-grow" }),
      unchecked ? el("button", { type: "button", class: "k-btn", "data-ui": "cr.check-open", text: "Do the check", onclick: function () { KOS.show("creatives", { page: "check", id: unchecked.id }); } }) : null,
      last ? el("button", { type: "button", class: "k-btn", "data-ui": "cr.log-open", text: "Open in Practice Log", onclick: function () { KOS.show("creatives", { page: "log", id: last.id }); } }) : null,
      startBtn
    ].filter(Boolean));
    var card = el("article", { class: "k-cr-study", "data-ui": "cr.study", "data-state": state || (o.next ? "next" : null) }, [
      el("div", { class: "k-cr-study-top" }, [
        el("span", { class: "k-mono k-cr-study-id", text: L.id + "·" + s.id }),
        el("h3", { class: "k-cr-study-t", text: s.t }),
        el("span", { class: "k-cr-study-min k-mono", text: "≈ " + s.min + " min" })
      ]),
      el("dl", { class: "k-cr-study-dl" }, [
        el("div", {}, [el("dt", { text: "Given" }), el("dd", { text: s.give })]),
        el("div", {}, [el("dt", { text: "Your one variable" }), el("dd", { text: s.vary })])
      ]),
      tipLine(L.id, s.id),
      foot
    ]);
    if (s.tool === "desk" && KOS.crWrite && KOS.crWrite.listDocs) {
      KOS.crWrite.listDocs(function (docs) {
        if (!card.isConnected && !document.contains(card)) return;
        var draft = docs.filter(function (d) { return d.lesson === L.id && d.study === s.id && !d.savedWorkId; })[0];
        if (!draft) return;
        startBtn.textContent = "Continue draft";
        foot.insertBefore(el("button", { type: "button", class: "k-btn", "data-ui": "cr.study-fresh", text: "Another rep",
          onclick: function () { startStudy(L.id, s.id, { fresh: true }); } }), startBtn);
      });
    }
    return card;
  }
  function beginnerFigure(bg, opts) {
    opts = opts || {};
    return el(opts.card ? "section" : "figure", { class: opts.card ? "k-card k-cr-beginner" : "k-cr-beginner", "data-ui": "cr.beginner", "aria-label": opts.card ? "Expected beginner output" : null }, [
      el("div", { class: "k-cr-beginner-h" }, [el("span", { class: "k-kicker", text: "Expected beginner output" }), opts.chip === false ? null : el("span", { class: "k-chip", text: "A rough first pass, on purpose" })].filter(Boolean)),
      bg.art ? KOS.crArt("cr.beginner." + bg.art, "A beginner's attempt: " + bg.text.split("\n")[0]) || KOS.crArtWait("a beginner's attempt") : null,
      el("blockquote", { class: "k-cr-beginner-text" }, bg.text.split("\n").map(function (p) { return el("p", { text: p }); })),
      el(opts.card ? "p" : "figcaption", { class: "k-cr-beginner-note", text: bg.note })
    ].filter(Boolean));
  }
  /* a colour named by its code is also SHOWN: a chip of the colour before it, or, for "#text on
     #background", the two together. The words stay as written; the chip is CSS, hidden from a
     screen reader, and is the real colour in every theme. */
  var HEX = /#[0-9A-F]{6}\b(?: on (#[0-9A-F]{6})\b)?/gi;
  function showColours(root) {
    var walk = document.createTreeWalker(root, 4 /* text */), found = [], n;
    while ((n = walk.nextNode())) if (n.data.search(HEX) >= 0) found.push(n);
    found.forEach(function (t) {
      var out = document.createDocumentFragment(), at = 0;
      t.data.replace(HEX, function (m, bg, i) {
        out.appendChild(document.createTextNode(t.data.slice(at, i)));
        out.appendChild(el("span", { class: "k-cr-hex", "aria-hidden": "true", "data-ui": "cr.colour", "data-pair": bg ? "on" : null, style: "--ink: " + m.slice(0, 7) + "; --on: " + (bg || m.slice(0, 7)) }));
        at = i;
      });
      out.appendChild(document.createTextNode(t.data.slice(at)));
      t.parentNode.replaceChild(out, t);
    });
    return root;
  }
  KOS.crStudyCard = studyCard;
  KOS.crBeginner = beginnerFigure;
  KOS.crStartStudy = startStudy;

  /* ================= the topic page ================= */
  function begin(ref) {
    var L = CR().lesson(ref), pages = CR().pagesOf(ref), u = L ? CR().unit(L.unit) : null, T = u ? CR().track(u.track) : null;
    var ui = CR().ui(), ctx = {};
    ctx.decoratePath = function (pathLine) {
      pathLine.innerHTML = "";
      ["Creatives", T ? T.name : "", u ? "Unit " + u.n + " " + u.name : ""].filter(Boolean).forEach(function (bit, i) {
        if (i) pathLine.appendChild(el("span", { class: "k-topic-sep", "aria-hidden": "true", text: "/" }));
        pathLine.appendChild(document.createTextNode(bit));
      });
    };
    ctx.modeSwitch = function () { return null; };
    /* no quiz or exam here, so the generic Ask Kurenai strip (quiz, test me) stays off; the
       critique is asked for on a study (invariant 155) */
    ctx.assistStrip = false;
    ctx.tabs = function () {
      var nc = CR().cardKeys(ref).length;
      return [
        ["notes", "Notes", true, pages.length > 1 ? pages.length : null],
        ["studies", "Micro-studies", true, L && L.studies.length ? L.studies.length : null],
        ["cards", "Theory cards", true, nc || null],
        ["project", "Project", !!(u && u.project), null]
      ].filter(function (t) { return t[2]; });
    };
    ctx.firstTab = function () { return "notes"; };
    ctx.owns = function (tab, editing) { return tab === "studies" || tab === "project" || (tab === "notes" && !editing); };
    ctx.reference = function () { return false; };
    ctx.render = function (tab, panel, pagerSlot) {
      if (tab === "studies") return renderStudies(panel);
      if (tab === "project") return renderProject(panel);
      if (!pages.length) { panel.appendChild(KOS.ui.emptyState({ compact: true, body: "This lesson's notes arrive with its release." })); return; }
      return renderLearn(panel, pagerSlot);
    };

    /* ---- notes ---- */
    function block(b) {
      if (b.h) return el("h3", { class: "k-cr-h", text: b.h });
      if (b.p) return el("p", { class: "k-cr-p", text: b.p });
      if (b.list) return el("ul", { class: "k-cr-list" }, b.list.map(function (x) { return el("li", { text: x }); }));
      if (b.steps) {
        /* a step list may name its pictures (art: "A1.1" → cr.step.A1.1.<n>); each draws once imported */
        var pics = b.steps.map(function (_, i) { return b.art ? KOS.crArt("cr.step." + b.art + "." + (i + 1), "Step " + (i + 1) + ": " + b.steps[i]) : null; });
        /* all four or none, so a lesson whose pictures are still being made never shows a half set:
           until then each step keeps its picture's place */
        if (b.art && !pics.every(Boolean)) pics = b.steps.map(function (x) { return KOS.crArtWait(x); });
        var all = !!b.art;
        return el("ol", { class: "k-cr-steps", "data-ui": "cr.steps", "data-art": all ? "on" : null }, b.steps.map(function (x, i) {
          return el("li", {}, [all ? pics[i] : null, el("span", { class: "k-cr-step-n k-mono", "aria-hidden": "true", text: String(i + 1) }), el("span", { text: x })].filter(Boolean));
        }));
      }
      if (b.callout) return el("aside", { class: "k-cr-callout", "data-ui": "cr.callout" }, [el("b", { text: b.callout.t }), el("p", { text: b.callout.body })]);
      if (b.pair) return el("figure", { class: "k-cr-pair", "data-ui": "cr.pair" }, [
        el("div", { class: "k-cr-pair-row", "data-state": "before" }, [el("span", { class: "k-kicker", text: "Before" }), el("p", { text: b.pair.before })]),
        el("div", { class: "k-cr-pair-row", "data-state": "after" }, [el("span", { class: "k-kicker", text: "After" }), el("p", { text: b.pair.after })]),
        b.pair.why ? el("figcaption", { class: "k-cr-pair-why", text: b.pair.why }) : null
      ].filter(Boolean));
      if (b.ex) return el("figure", { class: "k-cr-ex", "data-ui": "cr.example" }, [
        el("span", { class: "k-kicker", text: b.ex.label }), el("blockquote", { class: "k-cr-ex-text" }, b.ex.text.split("\n\n").map(function (p) { return el("p", { text: p }); })),
        b.ex.note ? el("figcaption", { class: "k-cr-ex-note", text: b.ex.note }) : null
      ].filter(Boolean));
      if (b.beginner) return beginnerFigure(b.beginner);
      return el("span");
    }
    function openTopicTab(tabId) {
      var btn = document.querySelector('[data-ui~="topic.tabs"] [data-tab="' + tabId + '"]');
      if (!btn) return;
      btn.click();
      var nav = document.querySelector('[data-ui~="topic.nav"]');
      if (nav && nav.scrollIntoView) nav.scrollIntoView({ block: "start", behavior: KOS.ui.scrollBehavior() });
    }
    function nextStep(onLeave) {
      var todo = L && (L.studies || []).filter(function (s) { return !CR().studyPassed(L.id, s.id); })[0] || null;
      if (todo) {
        var works = CR().studyWorks(L.id, todo.id), last = works[0];
        var unchecked = last && !last.check ? last : null;
        return el("button", { type: "button", class: "k-note-step", "data-ui": "topic.page cr.next-study", "data-state": "next",
          onclick: function () {
            if (onLeave) onLeave();
            if (unchecked) KOS.show("creatives", { page: "check", id: unchecked.id });
            else openTopicTab("studies");
          } }, [
          el("span", { class: "k-kicker", text: (unchecked ? "Next: check study " : "Next: do study ") + todo.id + " ›" }),
          el("span", { class: "k-note-step-t", text: todo.t })]);
      }
      var ev = CR().evidence(ref);
      if (ev.cards > 0 && !ev.checks[3]) {
        return el("button", { type: "button", class: "k-note-step", "data-ui": "topic.page cr.next-cards", "data-state": "next",
          onclick: function () { if (onLeave) onLeave(); openTopicTab("cards"); } }, [
          el("span", { class: "k-kicker", text: "Next: theory cards ›" }),
          el("span", { class: "k-note-step-t", text: ev.cards + (ev.cards === 1 ? " theory card" : " theory cards") })]);
      }
      if (u && u.project && u.project.after === L.id) {
        var ps = CR().projectState(u.id);
        if (ps && !ps.ready) {
          return el("button", { type: "button", class: "k-note-step", "data-ui": "topic.page cr.next-project", "data-state": "next",
            onclick: function () { if (onLeave) onLeave(); openTopicTab("project"); } }, [
            el("span", { class: "k-kicker", text: "Next: unit project ›" }),
            el("span", { class: "k-note-step-t", text: u.project.t })]);
        }
      }
      var ls = CR().lessons(u ? u.track : null), i = ls.indexOf(L), n = i >= 0 ? ls[i + 1] : null;
      if (!n) return el("span");
      return el("button", { type: "button", class: "k-note-step", "data-ui": "topic.page cr.next-lesson", "data-state": "next",
        onclick: function () { if (onLeave) onLeave(); KOS.show("ref", { subject: SID, ref: n.id }); } }, [
        el("span", { class: "k-kicker", text: "Next lesson ›" }), el("span", { class: "k-note-step-t", text: n.id + " " + n.title })]);
    }
    function renderLearn(panel, pagerSlot) {
      var cur = Math.max(0, Math.min(pages.length - 1, (ui.page || {})[ref] || 0));
      var article = el("article", { class: "k-prose k-notes k-cr-notes", "data-ui": "topic.notes" });
      var stepPrev = el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", "data-ui": "topic.reader-step", "aria-label": "Previous note page", text: "‹", onclick: function () { show(cur - 1, true); } });
      var pageSelect = el("select", { class: "k-topic-page-select", "data-ui": "topic.reader-page-select", "aria-label": "Choose note page", onchange: function () { show(Number(pageSelect.value), true); } });
      pages.forEach(function (pg, i) { pageSelect.appendChild(el("option", { value: String(i), text: "Page " + (i + 1) + " of " + pages.length + " — " + pg.t })); });
      var stepNext = el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", "data-ui": "topic.reader-step", "aria-label": "Next note page", text: "›", onclick: function () { show(cur + 1, true); } });
      var dots = el("span", { class: "k-topic-dots", "aria-hidden": "true" }, pages.map(function () { return el("span"); }));
      var foot = el("nav", { class: "k-note-foot", "data-ui": "topic.note-foot", "aria-label": "Note pages" });
      if (pages.length > 1) pagerSlot.appendChild(el("div", { class: "k-topic-reader", "data-ui": "topic.pager" }, [el("span", { class: "k-kicker", text: "Note pages" }), stepPrev, pageSelect, stepNext, dots]));
      var dwell = null, shownAt = 0;
      function isRead(i) { var rec = CR().peek().lessons[ref]; return !!(rec && rec.pages && rec.pages[i]); }
      function markRead(i) { if (isRead(i)) return; CR().markPage(ref, i); paintDots(); evidenceChanged(ref); }
      function paintDots() { [].forEach.call(dots.children, function (dt, j) { KOS.ui.state(dt, "on", j === cur); KOS.ui.state(dt, "read", isRead(j)); }); }
      function show(i, moved) {
        if (moved && i > cur && shownAt && Date.now() - shownAt >= LEAVE) markRead(cur);
        cur = Math.max(0, Math.min(pages.length - 1, i));
        shownAt = Date.now();
        if (moved && (ui.page || {})[ref] !== cur) { ui.page = ui.page || {}; ui.page[ref] = cur; KOS.store.save(); announce("Page " + (cur + 1) + " of " + pages.length + ", " + pages[cur].t + "."); }
        pageSelect.value = String(cur);
        article.innerHTML = "";
        article.appendChild(el("h2", { class: "k-cr-page-t", text: pages[cur].t }));
        article.appendChild(showColours(el("div", { class: "k-cr-page" }, pages[cur].blocks.map(block))));
        if (moved && article.scrollIntoView) article.scrollIntoView({ block: "start", behavior: KOS.ui.scrollBehavior() });
        stepPrev.disabled = cur === 0; stepNext.disabled = cur === pages.length - 1;
        foot.innerHTML = "";
        foot.appendChild(cur > 0 ? el("button", { type: "button", class: "k-note-step", "data-ui": "topic.page", onclick: function () { show(cur - 1, true); } }, [
          el("span", { class: "k-kicker", text: "‹ Previous page" }), el("span", { class: "k-note-step-t", text: pages[cur - 1].t })]) : el("span"));
        foot.appendChild(el("span", { class: "k-mono k-muted", "data-ui": "topic.note-count", text: "Page " + (cur + 1) + " of " + pages.length }));
        function leaveLast() { if (shownAt && Date.now() - shownAt >= LEAVE) markRead(cur); }
        foot.appendChild(cur < pages.length - 1 ? el("button", { type: "button", class: "k-note-step", "data-ui": "topic.page", "data-state": "next", onclick: function () { show(cur + 1, true); } }, [
          el("span", { class: "k-kicker", text: "Next page ›" }), el("span", { class: "k-note-step-t", text: pages[cur + 1].t })]) : nextStep(leaveLast));
        var at = cur;
        clearTimeout(dwell);
        dwell = setTimeout(function () { if (article.isConnected && cur === at) markRead(at); }, DWELL);
        paintDots();
      }
      panel.appendChild(article);
      panel.appendChild(foot);
      show(cur);
    }

    /* ---- micro-studies, then the project (31d) ---- */
    function renderStudies(panel) {
      if (!L) return;
      var ns = CR().nextStudy(u.track), nextKey = ns && ns.lesson.id === L.id ? ns.study.id : null;
      panel.appendChild(el("div", { class: "k-cr-studies", "data-ui": "cr.studies" }, L.studies.map(function (s) { return studyCard(L, s, { next: s.id === nextKey }); })));
      if (u.project && u.project.after === L.id) panel.appendChild(projectTeaser());
    }
    function projectTeaser() {
      var ps = CR().projectState(u.id);
      return el("section", { class: "k-cr-projteaser", "data-ui": "cr.project-teaser", "data-state": ps.offered ? "offered" : "after" }, [
        el("span", { class: "k-kicker", text: "Unit " + u.n + " project" }),
        el("b", { text: u.project.t }),
        ps.offered ? null : el("p", { class: "k-muted", text: "After " + u.project.after + "'s studies" }),
        el("button", { type: "button", class: ps.offered ? "k-btn k-btn--primary" : "k-link", "data-ui": "cr.project-open",
          text: ps.offered ? "Open the project" : "Try it anyway", onclick: function () { KOS.show("creatives", { page: "project", id: u.id }); } })
      ].filter(Boolean));
    }
    function renderProject(panel) {
      if (!u || !u.project) return;
      panel.appendChild(KOS.crProject ? KOS.crProject(u.id) : projectTeaser());
    }

    /* ---- the inspector ---- */
    ctx.status = function () {
      var ev = CR().evidence(ref), n = ev.checks.filter(Boolean).length, pct = n * 25;
      var tone = pct < 20 ? "low" : pct <= 70 ? "mid" : "high";
      var rag = KOS.rag.picker(SID, ref);
      var sub = [ev.pages ? ev.read + " of " + ev.pages + " pages" : "no notes yet", ev.studies ? ev.saved + " of " + ev.studies + " studies" : "no studies",
        ev.studies ? ev.passed + " of " + ev.studies + " checks" : "after a study", ev.cards ? (ev.held ? ev.held + " held" : "rate one card") : "no cards yet"];
      function statusSel() {
        var H = KOS.hub, cur = (KOS.store.peekProgress(SID, ref) || {}).status || "none";
        var s = el("select", { class: "k-ts-select", "data-ui": "ui.status-select", id: "ts-status", "aria-label": "Topic status",
          onchange: function () { KOS.store.setStatus(SID, ref, s.value); if (H.renderTree) H.renderTree(SID, ref); } },
          H.STATUS.map(function (st) { return el("option", { value: st[0], text: H.STATUS_GLYPH[st[0]] + " " + st[1] }); }));
        s.value = cur; return s;
      }
      var node = el("section", { class: "k-ts k-cr-ts", "data-ui": "topic.status cr.status", "data-state": tone, "aria-label": "Topic status" }, [
        el("div", { class: "k-ts-head", "data-ui": "topic.status-head" }, [el("span", { class: "k-kicker", text: "Status" }), el("span", { class: "k-ts-checks", text: n + " of 4 checks" }), el("strong", { class: "k-ts-pct", text: pct + "%" })]),
        el("span", { class: "k-bar k-bar--6", role: "img", "aria-label": pct + "% from evidence", style: "--p: " + pct + "%" }, [el("i")]),
        el("div", { class: "k-ts-row" }, [
          el("div", { class: "k-ts-field" }, [el("label", { class: "sr-only", for: "ts-status", text: "Status" }), statusSel()]),
          el("div", { class: "k-ts-field" }, [el("span", { class: "sr-only", text: "Confidence" }), rag.node])
        ]),
        el("div", { class: "k-ts-checkgrid", "data-ui": "topic.checkgrid cr.checks" }, CR().CHECKS.map(function (label, i) {
          var cb = el("input", { type: "checkbox", class: "k-box", "aria-readonly": "true", tabindex: "-1", onclick: function (e) { e.preventDefault(); } });
          cb.checked = !!ev.checks[i];
          return el("label", { class: "k-ts-check k-cr-check", "data-ui": "topic.check", "data-state": ev.checks[i] ? "on" : null, title: "Ticks itself from evidence: " + sub[i] }, [cb,
            el("span", { class: "k-cr-check-t" }, [el("span", { text: label }), el("small", { text: sub[i] })])]);
        })),
        rag.auto
      ].filter(Boolean));
      function onEv(e) {
        if (!node.isConnected) { document.removeEventListener("kos:cr-evidence", onEv); return; }
        if (e.detail && e.detail.ref !== ref) return;
        document.removeEventListener("kos:cr-evidence", onEv);
        node.parentNode.replaceChild(ctx.status(), node);
      }
      KOS.view.listen(node, document, "kos:cr-evidence", onEv);
      return node;
    };
    ctx.inspectorBody = function (outer) {
      if (!L) return;
      outer.appendChild(el("section", { class: "k-insp-sec", "aria-label": "The one skill" }, [
        el("h2", { class: "k-kicker", text: "The one skill" }),
        el("p", { class: "k-cr-insp-skill", text: L.check.skill })
      ]));
    };
    ctx.onThisPage = function () {};
    return ctx;
  }

  KOS.crAdd = function (main, key) {
    var bits = String(key || "").split("."), lid = bits.slice(0, 2).join("."), sid = bits[2] || null;
    var pj = bits[0] === "project" && CR().project(bits[1]) ? { unit: bits[1], ms: +bits[2] || 0 } : null;
    if (pj && !(pj.ms < CR().project(pj.unit).milestones.length)) pj = null;
    if (pj) { lid = null; sid = null; }
    var L = lid ? CR().lesson(lid) : null, s = L && sid ? CR().study(lid, sid) : null;
    var title = el("input", { class: "k-input", "aria-label": "Title", value: s ? lid + "·" + sid + " " + s.t : pj ? CR().project(pj.unit).t + " · " + CR().project(pj.unit).milestones[pj.ms] : "" });
    var titleEdited = !!(s || pj);
    title.oninput = function () { titleEdited = !!title.value.trim(); };
    var trackSel = !s && !pj ? el("select", { class: "k-input", "aria-label": "Space" }, CR().spaces().map(function (t) { return el("option", { value: t.id, text: t.name }); })) : null;
    if (trackSel) trackSel.value = CR().currentTrack();
    var chosen = null;
    var file = el("input", { type: "file", accept: "image/*,.txt,.md", class: "sr-only", "aria-label": "Choose a picture or text file" });
    var pickBtn = el("button", { type: "button", class: "k-btn", "data-ui": "cr.add-pick", text: "Choose a picture or text", onclick: function () { file.click(); } });
    var prev = el("div", { class: "k-cr-addprev", "data-ui": "cr.add-preview" }, [el("p", { class: "k-muted", text: "Drop or paste a picture, or choose a .txt / .md file." })]);
    var clearFileBtn = el("button", { type: "button", class: "k-link", text: "Remove file", hidden: "", onclick: function () { chosen = null; file.value = ""; clearFileBtn.hidden = true; prev.innerHTML = ""; prev.appendChild(el("p", { class: "k-muted", text: "Drop or paste a picture, or choose a .txt / .md file." })); } });
    function isImg(f) { return /^image\//.test(f.type) || /\.(png|jpe?g|webp|gif)$/i.test(f.name || ""); }
    function isTxt(f) { return /^text\//.test(f.type) || /\.(txt|md|markdown)$/i.test(f.name || ""); }
    function useFile(f) {
      if (!f) return;
      if (f.size > 15 * 1024 * 1024) { KOS.ui.toast("That file is over 15 MB. Export a smaller copy.", true); return; }
      if (!isImg(f) && !isTxt(f)) { KOS.ui.toast("Unsupported file (" + (f.name || f.type || "unknown") + "). Choose an image or .txt/.md file.", true); return; }
      chosen = f;
      if (!titleEdited && f.name) title.value = f.name.replace(/\.[^.]+$/, "");
      clearFileBtn.hidden = false;
      var rd = new FileReader();
      rd.onload = function () {
        prev.innerHTML = "";
        if (isImg(f)) prev.appendChild(el("img", { class: "k-cr-mine-img", src: rd.result, alt: f.name || "Preview" }));
        else prev.appendChild(el("p", { class: "k-cr-thumb-text", text: String(rd.result || "").slice(0, 400) }));
      };
      if (isImg(f)) rd.readAsDataURL(f); else rd.readAsText(f);
    }
    file.onchange = function () { useFile(file.files && file.files[0]); };
    var drop = el("section", { class: "k-card k-cr-drop", "data-ui": "cr.add-drop", "aria-label": "File preview and drop zone" }, [
      el("div", { class: "k-cr-daily-go" }, [pickBtn, clearFileBtn]),
      file, prev
    ]);
    drop.ondragover = function (e) { e.preventDefault(); KOS.ui.state(drop, "drag", true); };
    drop.ondragleave = function () { KOS.ui.state(drop, "drag", false); };
    drop.ondrop = function (e) { e.preventDefault(); KOS.ui.state(drop, "drag", false); if (e.dataTransfer && e.dataTransfer.files[0]) useFile(e.dataTransfer.files[0]); };
    function onPaste(e) {
      var items = e.clipboardData && e.clipboardData.items; if (!items) return;
      for (var i = 0; i < items.length; i++) { if (items[i].type.indexOf("image/") === 0) { useFile(items[i].getAsFile()); break; } }
    }
    document.addEventListener("paste", onPaste);
    if (KOS.view && KOS.view.onDispose) KOS.view.onDispose(function () { document.removeEventListener("paste", onPaste); });
    var link = el("input", { class: "k-input", type: "url", "aria-label": "Or a link (a video you exported)", placeholder: "https://…" });
    var saving = false;
    var go = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "cr.add-save", text: "Save to Practice Log" });
    function resetSave() { saving = false; go.disabled = false; go.textContent = "Save to Practice Log"; }
    go.onclick = function () {
      if (saving) return;
      var f = chosen || (file.files && file.files[0]), rawLink = link.value.trim();
      if (f && rawLink) { KOS.ui.toast("Clear either the file or the link before saving.", true); return; }
      var rec = { title: title.value.trim() || "Untitled", lesson: s ? lid : null, study: s ? sid : null, track: s ? CR().trackOf(lid) : pj ? (CR().unit(pj.unit) || {}).track || null : trackSel ? trackSel.value : null };
      if (pj) { rec.unit = pj.unit; rec.ms = pj.ms; }
      function done(wid) {
        if (!wid) { resetSave(); KOS.ui.toast("Could not save.", true); return; }
        if (s) KOS.show("creatives", { page: "check", id: wid }); else if (pj) KOS.show("creatives", { page: "project", id: pj.unit }); else KOS.show("creatives", { page: "log", id: wid });
      }
      if (f) {
        if (f.size > 15 * 1024 * 1024) { KOS.ui.toast("That file is over 15 MB. Export a smaller copy.", true); return; }
        if (!isImg(f) && !isTxt(f)) { KOS.ui.toast("Unsupported file (" + (f.name || f.type) + ").", true); return; }
        saving = true; go.disabled = true; go.textContent = "Saving…";
        var rd = new FileReader();
        rd.onerror = function () { resetSave(); KOS.ui.toast("Could not read that file.", true); };
        rd.onload = function () {
          if (isImg(f)) CR().addWork(Object.assign(rec, { kind: "image" }), { dataUrl: rd.result, name: f.name }, done);
          else CR().addWork(Object.assign(rec, { kind: "text", words: CR().words(rd.result) }), { text: rd.result, name: f.name }, done);
        };
        if (isImg(f)) rd.readAsDataURL(f); else rd.readAsText(f);
        return;
      }
      if (rawLink) {
        var norm = /^https?:\/\//i.test(rawLink) ? rawLink : /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(rawLink) ? "https://" + rawLink : "";
        if (!norm) { KOS.ui.toast("Links start with https://", true); return; }
        saving = true; go.disabled = true; go.textContent = "Saving…";
        CR().addWork(Object.assign(rec, { kind: "link", url: norm }), null, done);
        return;
      }
      KOS.ui.toast("Choose a file or paste a link.", true);
    };
    main.appendChild(el("div", { class: "k-cr-addgrid" }, [
      drop,
      el("section", { class: "k-card k-cr-form k-cr-addform", "data-ui": "cr.add" }, [
        s ? el("div", { class: "k-cr-addbrief" }, [el("b", { text: s.t }), el("p", { class: "k-muted", text: s.vary }), L && L.check ? el("p", { class: "k-muted", text: "Good: " + L.check.good }) : null].filter(Boolean)) : null,
        trackSel ? el("label", { class: "k-cr-field" }, [el("span", { text: "Space" }), trackSel]) : null,
        el("label", { class: "k-cr-field" }, [el("span", { text: "Title" }), title]),
        el("label", { class: "k-cr-field" }, [el("span", { text: "Or a link" }), link]),
        el("div", { class: "k-cr-daily-go" }, [go,
          el("button", { type: "button", class: "k-btn", "data-ui": "cr.add-back", text: s ? "Back to the lesson" : "Back to Practice Log",
            onclick: function () { if (s) KOS.show("ref", { subject: SID, ref: lid }); else KOS.show("creatives", { page: "log" }); } })])
      ].filter(Boolean))
    ]));
  };

  KOS.crTopic = { begin: begin, spine: spine };
})();

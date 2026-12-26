/* Kurenai OS — modules/creatives.js (KOS.crDesk, KOS.views.creatives)
   Creatives is three spaces (invariant 156a): Art, Graphic design and Writing, each with a desk
   (#/creatives/<space>) and its own pages under it. The desk is one layout filled from the space:
   its stages, its Daily Creative, its figures, and one card only it has — Art's reference to draw,
   Design's six drills, Writing's prompt of the day. The Practice Log, the Portfolio and the
   settings are each space's own; the sketchbook is crsketch.js, the toolkit crkit.js, the prompts
   crprompts.js, the Writing Desk crwrite.js. Drawing a page writes nothing.                    */
(function () {
  "use strict";
  var el = KOS.ui.el;
  var SID = "creatives";
  var DAYN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  function CR() { return KOS.creatives; }
  function announce(m) { if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce(m); }
  function dayLabel(iso) { return new Date(iso + "T12:00:00").toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }); }
  function dateShort(ts) { return new Date(ts).toLocaleDateString(undefined, { day: "numeric", month: "short" }); }
  function hm(mins) { mins = Math.round(mins || 0); var h = Math.floor(mins / 60), m = mins % 60; return h ? h + " h " + (m < 10 ? "0" : "") + m : m + " m"; }

  /* the space's pictures (art-source/creatives/manifest.json → assets/creatives/img/), drawn only
     once imported and listed in KOS_CR.ART: never a stand-in drawing */
  function art(id, alt, cls) {
    if (((window.KOS_CR || {}).ART || []).indexOf(id) < 0) return null;
    return el("img", { class: cls || "k-cr-art", src: "assets/creatives/img/" + id + ".webp", alt: alt || "", loading: "lazy", decoding: "async" });
  }
  KOS.crArt = art;
  /* a lesson's picture that is written into the manifest and not made yet: its place, saying so
     (as Japanese does, .k-ja-art-wait), never a stand-in drawing */
  KOS.crArtWait = function (label, cls) {
    return el("span", { class: (cls || "k-cr-art") + " k-cr-art-wait", "data-ui": "cr.art-wait", role: "img", "aria-label": "Picture to come: " + label },
      [el("small", { "aria-hidden": "true", text: "Picture to come" })]);
  };
  function spotEmpty(id, o) {
    var pic = art(id, "", "k-cr-spot"), node = KOS.ui.emptyState(Object.assign({}, o, pic ? { mark: null } : {}));
    if (pic) node.insertBefore(pic, node.firstChild);
    return node;
  }

  /* a dialog through the one modal route (invariant 49) */
  function dialog(o) {
    var title = el("h2", { class: "k-dialog-title", "data-ui": "ui.dialog-title", text: o.title });
    var closeBtn = el("button", { type: "button", class: "k-btn", "data-ui": "cr.dialog-close", text: o.closeLabel || "Close" });
    var box = el("div", { class: "k-dialog" + (o.wide ? " k-cr-dialog--wide" : ""), "data-ui": "cr.dialog" }, [
      el("div", { class: "k-dialog-mark", lang: "ja", "aria-hidden": "true", text: o.mark || "創" }), title, o.body,
      el("div", { class: "k-dialog-foot" }, [el("span")].concat(o.foot || []).concat([closeBtn]))
    ]);
    var overlay = el("div", { class: "k-dialog-overlay", onclick: function (e) { if (e.target === overlay) overlay.close(); } }, [box]);
    var closed = false;
    function close() { if (closed) return; closed = true; overlay.remove(); if (o.onClose) o.onClose(); }
    overlay.close = close;
    closeBtn.onclick = function () { overlay.close(); };
    KOS.ui.openDialog(overlay, { labelledBy: title, initialFocus: o.focus || closeBtn });
    return { close: function () { overlay.close(); } };
  }
  KOS.crDialog = dialog;

  function statTile(o) {
    var empty = o.empty === true, bar = o.pct != null && !empty;
    return el("div", { class: "k-sa-tile", "data-ui": "study.analytics-tile", "data-state": empty ? "empty" : null, title: o.sub || null }, [
      el("span", { class: "k-sa-k", "data-ui": "part.label", text: o.k }),
      el("strong", { class: "k-sa-v", "data-ui": "part.value", text: empty ? "—" : o.v }),
      o.sub ? el("span", { class: "sr-only", text: o.sub }) : null,
      el("span", { class: "k-bar", "aria-hidden": "true", "data-state": bar ? null : "na",
        style: bar ? "--p: " + Math.max(0, Math.min(100, o.pct)) + "%" + (o.c ? "; --bar-c: " + o.c : "") : null }, [el("i")])
    ].filter(Boolean));
  }
  /* the space on screen, and where its pages are */
  function here() { return CR().space(CR().currentTrack()); }
  function go(page, id) { KOS.show("creatives", { space: here().slug, page: page || null, id: id || null }); }
  KOS.crGo = go;
  function settingsBtn(page) {
    return el("button", { type: "button", class: "k-iconbtn k-cr-setbtn", "data-ui": "cr.settings-open", "data-phone-action": "", "aria-label": here().name + " settings", "aria-current": page === "settings" ? "page" : null, text: "⚙",
      onclick: function () { go("settings"); } });
  }
  function focusBtn(primary) {
    return el("button", { type: "button", class: primary ? "k-btn k-btn--primary" : "k-btn", "data-intent": primary ? "primary" : null, "data-ui": "cr.focus", "data-phone-action": "", "aria-label": "Start focus",
      onclick: function () { var pl = CR().trackPlace(here().id); startFocus(pl && !pl.finished ? pl.lesson : CR().lessons(here().id)[0].id); } }, [el("span", { class: "k-cr-focus-ic", "aria-hidden": "true", text: "◉" }), el("span", { class: "k-btn-label", text: "Start focus" })]);
  }
  function startFocus(ref) { KOS.show("focus", { subject: SID, ref: ref || undefined }); }
  /* a lesson's or a track's mastery: the shared four-check percentage, as every subject's ring */
  function lessonPct(id) { return KOS.hub.leafPercent(SID, id); }
  function trackPct(tid) {
    var ls = CR().lessons(tid);
    return ls.length ? Math.round(ls.reduce(function (a, l) { return a + lessonPct(l.id); }, 0) / ls.length) : null;
  }
  /* the mean over a run of units (a stage), null when none is released */
  function unitsPct(uids) {
    var ls = [].concat.apply([], uids.map(function (u) { return CR().unit(u).lessons; }));
    return ls.length ? Math.round(ls.reduce(function (a, id) { return a + lessonPct(id); }, 0) / ls.length) : null;
  }
  function cardsRun() { KOS.show("review", { tab: "due", run: "creatives:@" + here().id }); }
  function kindMark(w) { var t = CR().track(w.track); return t ? t.k : "創"; }

  /* 31a · a space's desk */
  KOS.crDesk = function (main, space) {
    var tid = space || CR().currentTrack(), sp = CR().space(tid), T = CR().track(tid), st = CR().stats(tid), first = !CR().started(tid);
    var mastery = trackPct(tid) || 0;
    KOS.shell.actions([focusBtn(true), settingsBtn()]);
    var hero = el("section", { class: "k-subj-hero k-cr-hero", "data-ui": "study.subject-hero cr.hero", "data-space": tid, "aria-label": sp.name }, [
      el("span", { class: "k-subj-ring", role: "img", "aria-label": mastery + "% mastery", style: "--p: " + mastery + "%" }, [
        el("span", { class: "k-subj-ring-in" }, [el("b", { text: mastery + "%" }), el("small", { text: "mastery" })])
      ]),
      el("div", { class: "k-subj-id" }, [
        el("div", { class: "k-kicker", text: "Creatives" }),
        el("h1", { class: "k-subj-name", text: sp.name }),
        el("div", { class: "k-subj-board" }, [el("span", { text: T.app })])   // no streak of its own (plan §6)
      ]),
      el("div", { class: "k-subj-papers", "data-ui": "cr.stage-bars" }, T.stages.map(function (sg) {
        var pct = unitsPct(T.units.slice(sg[1] - 1, sg[2]));
        return el("div", { class: "k-subj-paper", "data-state": pct == null ? "later" : null }, [
          el("div", { class: "k-subj-paper-top" }, [el("b", { text: sg[0] }), el("span", { class: "k-subj-paper-note" }),
            el("span", { class: "k-mono", text: pct == null ? "later" : pct + "%" })]),
          el("span", { class: "k-bar k-bar--6", role: "img", "aria-label": sg[0] + ": " + (pct == null ? "not released yet" : pct + "%"), style: "--p: " + (pct || 0) + "%" }, [el("i")])
        ]);
      })),
      /* the space's units as a path across the hero, as Code's stage path */
      el("div", { class: "k-cr-hero-path" }, [heroPath(tid)])
    ]);
    var side = el("div", { class: "k-subj-side" }, first ? [welcomeCard(tid)] : [dailyCard(CR().planDay(null, { space: tid })), continueCard(tid)].filter(Boolean));
    if (KOS.art) KOS.art.layer(hero, "desk:" + tid, { eager: true });
    main.appendChild(el("div", { class: "k-subj-row", "data-ui": "study.desk-top" }, [hero, side]));

    /* the space's own measure: what it makes */
    var own = tid === "art" ? statTile({ k: "Drawings", v: String(st.drawings), empty: !st.drawings })
      : tid === "design" ? statTile({ k: "Drill days", v: st.drillDays + " / 7", empty: !st.drillDays, pct: Math.round(100 * st.drillDays / 7), c: "var(--subj-c)", sub: "Days with a drill in the last seven" })
      : statTile({ k: "Words saved", v: st.words.toLocaleString(), empty: !st.words });
    var analytics = el("section", { class: "k-card k-sa", "data-ui": "study.analytics cr.analytics", "aria-label": sp.name + " analytics" }, [
      el("div", { class: "k-card-head" }, [
        el("span", { class: "k-card-title", text: sp.name + " analytics" }),
        el("span", { class: "k-card-meta", text: "this space only" }),
        el("details", { class: "k-sa-help" }, [
          el("summary", { class: "k-link", text: "What do these mean?" }),
          el("div", { class: "k-sa-help-body" }, [
            el("p", { text: "Mastery averages each lesson's four evidence checks: notes read, its studies saved, their check passed and a theory card held. Reading alone never completes a lesson." })
          ])
        ])
      ]),
      el("div", { class: "k-sa-grid", "data-ui": "study.analytics-grid" }, [
        statTile({ k: "Mastery", v: mastery + "%", pct: mastery, c: "var(--subj-c)" }),
        statTile({ k: "Lessons", v: st.done + " / " + st.lessons, pct: Math.round(100 * st.done / Math.max(1, st.lessons)), c: "var(--green)" }),
        statTile({ k: "Projects", v: st.projectsDone + " / " + st.projects, empty: !st.projectsDone, pct: st.projectsDone ? Math.round(100 * st.projectsDone / st.projects) : null, c: "var(--green)" }),
        statTile({ k: "Cards due", v: String(st.due), empty: first }),
        statTile({ k: "Studies saved", v: String(st.studies), empty: !st.studies }),
        statTile({ k: "Checks passed", v: String(st.checks), empty: !st.checks }),
        own,
        statTile({ k: "This week", v: hm(st.week), empty: !st.week })
      ])
    ]);
    main.appendChild(el("div", { class: "k-subj-row" }, [analytics, tid === "art" ? drawCard() : tid === "design" ? drillsCard() : promptCard()]));
    main.appendChild(pathSection(tid));
    main.appendChild(el("div", { class: "k-cx-close", "data-ui": "cr.desk-close" }, [
      tid === "art" ? sketchesCard() : tid === "design" ? kitCard() : draftsCard(), logCard(tid), portfolioCard(tid)]));
  };

  /* ---------------- the card only this space has ---------------- */
  function featureCard(hook, title, meta, kids) {
    return el("section", { class: "k-card k-cr-feature", "data-ui": hook, "aria-label": title }, [
      el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: title }), meta || null].filter(Boolean))].concat(kids));
  }
  /* Art: one reference a day, the same all day (its seed is the date) */
  function dayRef() {
    var iso = KOS.srs.todayISO(), K = KOS.crRefs.KINDS;
    return { kind: K[new Date(iso + "T12:00:00").getDay() % K.length].id, seed: 1 + Number(iso.replace(/-/g, "")) % 99999 };
  }
  function drawCard() {
    var r = dayRef(), K = KOS.crRefs.KINDS.filter(function (k) { return k.id === r.kind; })[0];
    return featureCard("cr.draw-today", "Draw today", el("span", { class: "k-card-meta", text: K.t }), [
      el("div", { class: "k-cr-dayref" }, [KOS.crRefSvg(r.kind, r.seed)]),
      el("div", { class: "k-cr-daily-go" }, [
        el("button", { type: "button", class: "k-btn", "data-ui": "cr.draw-this", text: "Draw this", onclick: function () { go("sketchbook", "ref-" + r.kind + "-" + r.seed); } }),
        el("button", { type: "button", class: "k-link", "data-ui": "cr.more-refs", text: "More references", onclick: function () { go("refs"); } })])
    ]);
  }
  /* Design: the six drills and which are done today */
  function drillsCard() {
    var paid = CR().peek().paid, day = KOS.srs.todayISO(), ts = KOS.crDrills.TYPES, n = ts.filter(function (T) { return paid["drill:" + T.id + ":" + day]; }).length;
    return featureCard("cr.drills-today", "Drills", el("span", { class: "k-card-meta", text: n + " of " + ts.length + " today" }), [
      el("div", { class: "k-cr-drillrows" }, ts.map(function (T) {
        var did = !!paid["drill:" + T.id + ":" + day];
        return el("button", { type: "button", class: "k-cr-drillrow", "data-ui": "cr.drill-row", "data-state": did ? "done" : null, "aria-label": T.t + (did ? ", done today" : ""), onclick: function () { go("drills", T.id); } }, [
          el("span", { text: T.t }), el("span", { class: "k-cr-drillrow-s", "aria-hidden": "true", text: did ? "✓" : "›" })]);
      }))
    ]);
  }
  /* Writing: the day's prompt */
  function promptCard() {
    var P = KOS.crPrompts, box = el("div", { class: "k-cr-promptbox", "data-ui": "cr.prompt" }), at = P.day();
    function paint() { box.innerHTML = ""; box.appendChild(P.view(at)); }
    paint();
    return featureCard("cr.prompt-today", "Prompt", el("button", { type: "button", class: "k-link", text: "All prompts →", onclick: function () { go("prompts"); } }), [box,
      el("div", { class: "k-cr-daily-go" }, [
        el("button", { type: "button", class: "k-btn", "data-ui": "cr.prompt-start", text: "Start a draft", onclick: function () { P.start(at); } }),
        el("button", { type: "button", class: "k-link", "data-ui": "cr.prompt-another", text: "Another", onclick: function () { at = P.random(at); paint(); announce(P.words(at)); } })])
    ]);
  }

  /* ---------------- the closing row ---------------- */
  function closeCard(hook, title, page, kids, btn) {
    return el("section", { class: "k-card k-cr-close", "data-ui": hook, "aria-label": title }, [
      el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: title }),
        el("button", { type: "button", class: "k-link", "aria-label": "Open " + title, text: "Open →", onclick: function () { go(page); } })])
    ].concat(kids, btn ? [btn] : []));
  }
  function figures(list) {
    return el("div", { class: "k-cr-figs" }, list.map(function (f) { return el("div", { class: "k-cr-fig" }, [el("b", { text: f[0] }), el("small", { text: f[1] })]); }));
  }
  /* counts and dates only: the pages themselves are drawn when opened (invariant 156) */
  function sketchesCard() {
    var figs = el("div"), live = KOS.view ? KOS.view.token() : function () { return true; };
    KOS.ink.ready(function () {
      if (!live()) return;
      var list = KOS.crSketch.sketches(), open = KOS.crSketch.unsaved().length;
      figs.appendChild(list.length ? figures([[list.length, list.length === 1 ? "sketch" : "sketches"], [open, "not saved yet"], [dateShort(list[0].at), "last drawn"]])
        : KOS.ui.emptyState({ compact: true, body: "No sketches yet." }));
    });
    return closeCard("cr.sketches-card", "Sketchbook", "sketchbook", [figs],
      el("button", { type: "button", class: "k-btn", "data-ui": "cr.sketch-new", text: "New sketch", onclick: function () { go("sketchbook", "new"); } }));
  }
  function kitCard() {
    return closeCard("cr.kit-card", "Toolkit", "toolkit", [KOS.crKit.preview()],
      el("button", { type: "button", class: "k-btn", "data-ui": "cr.kit-open", text: "Palette, type and grid", onclick: function () { go("toolkit"); } }));
  }
  function draftsCard() {
    var figs = el("div"), live = KOS.view ? KOS.view.token() : function () { return true; };
    KOS.crWrite.listDocs(function (docs) {
      if (!live()) return;
      figs.appendChild(docs.length ? figures([[docs.length, docs.length === 1 ? "draft" : "drafts"], [docs.reduce(function (a, d) { return a + CR().words(d.text); }, 0).toLocaleString(), "words"], [dateShort(docs[0].at), "last written"]])
        : KOS.ui.emptyState({ compact: true, body: "No drafts yet." }));
    });
    return closeCard("cr.drafts-card", "Writing Desk", "write", [figs],
      el("button", { type: "button", class: "k-btn", "data-ui": "cr.draft-start", text: "New draft", onclick: function () { KOS.crWrite.newDraft(); } }));
  }
  function logCard(tid) {
    var all = CR().works(function (w) { return CR().inSpace(w, tid); }), todo = all.filter(needsCheck).length;
    var card = closeCard("cr.log-card", "Practice Log", "log", [
      all.length ? figures([[all.length, all.length === 1 ? "piece" : "pieces"], [todo, todo === 1 ? "check to do" : "checks to do"], [dateShort(all[0].at), "last saved"]])
        : KOS.ui.emptyState({ compact: true, body: "Every study you save lands here, private." })],
      el("button", { type: "button", class: "k-btn", "data-ui": "cr.log-add", text: "Add your work", onclick: function () { go("add"); } }));
    card.classList.add("k-cr-log-card");   /* the phone leaves it out */
    return card;
  }

  /* the units of a track in its stages, one stop each, a line joining them */
  function heroPath(tid) {
    var T = CR().track(tid), place = CR().trackPlace(tid);
    var row = el("div", { class: "k-cr-hpath", "data-ui": "cr.hero-path", role: "group", "aria-label": T.name + " units", style: "--n: " + T.units.length });
    T.stages.forEach(function (sg) {
      var uids = T.units.slice(sg[1] - 1, sg[2]);
      row.appendChild(el("div", { class: "k-cr-hstage", style: "--span: " + uids.length }, [
        el("div", { class: "k-cr-hstage-h" }, [el("b", { text: sg[0] })]),
        el("div", { class: "k-cr-hstage-m" }, uids.map(function (uid) {
          var u = CR().unit(uid), us = CR().unitState(uid), now = place && place.unit === uid && !place.finished;
          var lk = us.state === "outline" ? null : CR().lock(uid);
          var state = us.state === "done" ? "done" : now ? "current" : us.state === "outline" ? "later" : lk ? "locked" : null;
          return el("span", { class: "k-cr-hnode", "data-state": uid === T.units[T.units.length - 1] ? "last" : null }, [
            el("button", { type: "button", class: "k-cr-hsq", "data-state": state, "data-ui": "cr.path-unit", disabled: state === "later" ? "" : null,
              "aria-label": "Unit " + u.n + " " + u.name + ": " + (state === "later" ? "coming later" : lk ? "locked, opens after " + lk.after : us.done + " of " + us.total + " done"), title: u.name,
              text: state === "done" ? "✓" : T.letter + u.n, onclick: function () { openUnit(uid); } })
          ]);
        }))
      ]));
    });
    return row;
  }

  /* the side column's card: one study (or a project) and the due cards */
  function dailyCard(p) {
    var box = el("section", { class: "k-card k-cr-daily", "data-ui": "cr.daily", "data-state": p.state, "aria-label": "Daily Creative" });
    var head = el("div", { class: "k-cr-daily-top" }, [el("span", { class: "k-kicker", text: "Daily Creative · today" })]);
    var t = null, why = null, go = null, alt = null;
    function openForced() {
      var fp = CR().planDay(null, { force: true, space: p.space });
      if (fp.study) KOS.crStartStudy(fp.study.lesson, fp.study.study);
      else if (fp.project) KOS.show("creatives", { page: "project", id: CR().lesson(fp.project.project.after).unit });
      else cardsRun();
    }
    if (p.state === "paused") {
      t = "Paused for Exam Season";
      why = p.back ? "Back after " + dayLabel(p.back) + "." : null;
      if (p.cards) go = ["Cards · " + p.cardMin + " min", cardsRun];
      alt = [["Do one anyway", openForced, "cr.daily-anyway"], ["Settings", function () { go("settings"); }, "cr.daily-settings"]];
    } else if (p.state === "rest") {
      t = "Next on " + ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][p.nextDay];
      if (p.cards) go = ["Cards · " + p.cardMin + " min", cardsRun];
      if (p.study || p.project) alt = [["Do today’s study anyway", openForced, "cr.daily-anyway"]];
    } else if (p.state === "clear") {
      t = "Nothing waiting today";
    } else if (p.study) {
      var latest = CR().studyWorks(p.study.lesson, p.study.study)[0];
      var unchecked = latest && !latest.check ? latest : null;
      t = p.study.lesson + "·" + p.study.study + " " + p.study.t;
      why = unchecked ? "Saved; its check is still to do."
        : latest && latest.check && !latest.check.pass ? "Not yet last time · one more rep"
        : p.cards ? "Then " + p.cards + (p.cards === 1 ? " card." : " cards.") : null;
      go = ["▶ Start", function () {
        if (unchecked) KOS.show("creatives", { page: "check", id: unchecked.id });
        else KOS.crStartStudy(p.study.lesson, p.study.study);
      }];
    } else if (p.project) {
      t = p.project.project.t;
      go = ["▶ Open", function () { KOS.show("creatives", { page: "project", id: CR().lesson(p.project.project.after).unit }); }];
    } else {
      t = p.cards + (p.cards === 1 ? " card due" : " cards due");
      go = ["▶ Start", cardsRun];
    }
    /* the phone (31s): reviews here, making on the iPad or a computer. A study made elsewhere puts
       the cards first and the lesson second; the Writing Desk works on a phone, so it keeps Start. */
    var phone = p.study && p.study.tool !== "desk" && p.state === "today" ? el("div", { class: "k-cr-daily-phone", "data-ui": "cr.daily-phone" }, [
      el("div", { class: "k-cr-daily-go" }, [
        p.cards ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "cr.daily-cards", text: "▶ Cards · " + p.cardMin + " min", onclick: cardsRun }) : null,
        el("button", { type: "button", class: p.cards ? "k-btn" : "k-btn k-btn--primary", "data-ui": "cr.daily-lesson", text: "Open the lesson", onclick: function () { KOS.show("ref", { subject: SID, ref: p.study.lesson }); } })
      ].filter(Boolean)),
      el("p", { class: "k-cr-daily-why", text: "The study is best on the iPad or a computer." + (p.cards ? " Cards work here." : "") })
    ]) : null;
    if (phone) box.setAttribute("data-phone", "split");
    box.appendChild(head);
    if (p.state === "rest" || p.state === "clear") { var spot = art("cr.spot.rest", "", "k-cr-spot"); if (spot) box.appendChild(spot); }
    box.appendChild(el("h2", { class: "k-cr-daily-t", text: t }));
    if (why) box.appendChild(el("p", { class: "k-cr-daily-why", text: why }));
    if (phone) box.appendChild(phone);
    var timeNote = p.total && p.state === "today" ? "≈ " + p.total + " min" + (p.budget && p.total !== p.budget && (p.study || p.total > p.budget) ? " · aim for " + p.budget : "") : null;
    if (go || alt) box.appendChild(el("div", { class: "k-cr-daily-go k-cr-daily-main" }, [
      go ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "cr.daily-start", text: go[0], onclick: go[1] }) : null,
      timeNote ? el("span", { class: "k-muted", text: timeNote }) : null
    ].concat((alt || []).map(function (a) { return el("button", { type: "button", class: "k-link", "data-ui": a[2], text: a[0], onclick: a[1] }); })).filter(Boolean)));
    return box;
  }
  function welcomeCard(tid) {
    var L = CR().lessons(tid)[0], first = L ? CR().lessons(tid).filter(function (x) { return x.unit === L.unit; }) : [];
    return el("section", { class: "k-card k-cr-daily k-cr-welcome", "data-ui": "cr.welcome", "aria-label": "Start here" }, [
      el("span", { class: "k-kicker", text: "Start here" }),
      el("h2", { class: "k-cr-daily-t", text: "One small skill a lesson, about 20 minutes." }),
      first.length ? el("ol", { class: "k-cr-first", "aria-label": "The first lessons" }, first.map(function (x) {
        return el("li", {}, [el("span", { class: "k-mono", text: x.id }), el("span", { text: x.title })]);
      })) : null,
      L ? el("div", { class: "k-cr-daily-go" }, [el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "cr.begin", text: "Start " + L.id,
        onclick: function () { KOS.show("ref", { subject: SID, ref: L.id }); } })]) : null
    ].filter(Boolean));
  }
  /* CR-33: Continue reads the SAME place as the hero path and the unit cards (trackPlace: the
     first lesson not done) and names its next missing check, so the desk has one answer to
     "where am I"; a track not begun starts at its next study */
  var NEXT_CHECK = ["read the notes", "save the studies", "pass the study check", "rate a theory card"];
  function continueCard(tid) {
    var place = CR().trackPlace(tid);
    var L = null, todo = null;
    if (place && !place.finished) {
      L = CR().lesson(place.lesson);
      var ev = CR().evidence(place.lesson), miss = ev.checks.indexOf(false);
      todo = miss >= 0 ? NEXT_CHECK[miss] : null;
    } else if (!place) {
      var ns = CR().nextStudy(tid); L = ns ? ns.lesson : null;
    }
    if (!L) return null;
    var pct = lessonPct(L.id);
    return el("button", { type: "button", class: "k-subj-next", "data-ui": "study.continue cr.continue", onclick: function () { KOS.show("ref", { subject: SID, ref: L.id }); } }, [
      el("span", { class: "k-subj-next-txt" }, [
        el("span", { class: "k-kicker", text: "Continue" }),
        el("span", { class: "k-subj-next-t" }, [el("span", { class: "k-mono", text: L.id }), L.title]),
        todo ? el("span", { class: "k-subj-next-why", "data-ui": "cr.continue-next", text: "Next: " + todo }) : null,
        el("span", { class: "k-bar", role: "img", "aria-label": pct + "% from evidence", style: "--p: " + pct + "%; --bar-c: var(--subj-c)" }, [el("i")])
      ]),
      el("span", { class: "k-subj-next-go", "data-state": "lit", "aria-hidden": "true", text: "→" })
    ]);
  }
  /* what you chose to show, the newest three */
  function portfolioCard(tid) {
    var list = CR().portfolio(tid).slice(0, 3);
    return closeCard("cr.portfolio-side", "Portfolio", "portfolio", [
      list.length ? el("div", { class: "k-cr-portlist" }, list.map(function (w) {
        return el("button", { type: "button", class: "k-day-row k-cr-portrow", onclick: function () { KOS.crView.open(w.id, tid); } }, [
          el("span", { class: "k-cr-kind", lang: "ja", "aria-hidden": "true", text: kindMark(w) }),
          el("span", { class: "k-day-txt" }, [el("span", { class: "k-day-title", text: w.title }), el("span", { class: "k-day-sub", text: dateShort(w.portfolio) })])
        ]);
      })) : KOS.ui.emptyState({ compact: true, body: "Nothing promoted yet." })]);
  }
  /* the space's units, as Code's unit cards */
  function pathSection(tid) {
    var T = CR().track(tid), place = CR().trackPlace(tid);
    var cards = el("div", { class: "k-units k-cr-units", "data-ui": "study.units cr.units" }, T.units.map(function (uid) { return unitCard(uid, place); }));
    return el("section", { class: "k-subj-units k-cr-path", "aria-labelledby": "k-cr-path-h" }, [
      el("div", { class: "k-sectionhead" }, [
        el("h2", { id: "k-cr-path-h", text: "Path" }),
        el("span", { class: "k-sectionhead-sub", text: T.units.length + " units · " + T.stages.map(function (s) { return s[0]; }).join(" · ") }),
        el("div", { class: "k-sectionhead-actions" }, [el("button", { type: "button", class: "k-link", "data-ui": "cr.path-open", text: "Every lesson →", onclick: function () { go("path"); } })])
      ]),
      KOS.ui.scroller(cards, { label: "Units", prevLabel: "Scroll to earlier units", nextLabel: "Scroll to later units" })
    ]);
  }
  function openUnit(uid) {
    var us = CR().unitState(uid), u = CR().unit(uid), lk = CR().lock(uid);
    if (us.state === "outline") return;
    if (lk) { KOS.studyLock.open({ title: uid + " " + u.name + " is locked", lock: lk }); return; }
    KOS.show("ref", { subject: SID, ref: (us.next || CR().lesson(u.lessons[0])).id });
  }
  function unitCard(uid, place) {
    var u = CR().unit(uid), us = CR().unitState(uid), now = place && place.unit === uid && !place.finished, T = CR().track(u.track);
    var later = us.state === "outline", lk = later ? null : CR().lock(uid);
    var card = el("button", { type: "button", class: "k-unit k-cr-unit", "data-ui": "study.unit cr.unit", "data-state": later ? "later" : lk ? "locked" : now ? "current" : null,
      "aria-label": T.name + " unit " + u.n + ", " + u.name + ": " + (later ? "coming later" : lk ? "locked, opens after " + lk.after : us.done + " of " + us.total + " done"),
      disabled: later ? "" : null, onclick: function () { openUnit(uid); } }, [
      el("span", { class: "k-unit-ref", text: T.letter + u.n }),
      el("span", { class: "k-unit-title", text: u.name }),
      el("span", { class: "k-unit-segs", "aria-hidden": "true" }, (later ? [null] : u.lessons).map(function (id) {
        var p = id ? KOS.store.peekProgress(SID, id) : null;
        return el("span", { "data-state": p && p.status === "done" ? "done" : p && p.status && p.status !== "none" ? "started" : null });
      })),
      el("span", { class: "k-unit-foot", "data-ui": "study.unit-foot" }, later ? ["Coming later"] : lk ? [KOS.studyLock.foot(lk)]
        : [el("b", { text: us.done + " / " + us.total }), now && us.next ? " · " + us.next.id + " now" : " done"])
    ]);
    if (now) KOS.ui.state(card, "current", true);
    return card;
  }

  /* ======================================================================
     the pages
     ====================================================================== */
  function spaceHead(main, page, o) {
    KOS.shell.actions([focusBtn(false), settingsBtn(page)]);
    main.appendChild(KOS.ui.pageHeader({ kicker: here().name, title: o.title, sub: o.sub }));
  }
  /* a deep link into a locked unit draws the lock panel (smoke227) */
  function lockGate(main, page, id) {
    var l = CR().lesson((page === "drills" ? id.split("@")[1] || "" : id).split(".").slice(0, 2).join("."));
    var uid = page === "project" ? id : page === "add" && /^project\./.test(id) ? id.split(".")[1] : /^(sketch|drills|add)$/.test(page) && l ? l.unit : null;
    var u = CR().unit(uid), lk = u && CR().lock(uid);
    if (lk) KOS.studyLock.panel(main, { kicker: here().name + " · " + uid, title: u.name, lock: lk, back: { label: "Back to the desk", go: function () { go(); } } });
    return !!lk;
  }
  KOS.views.creatives = function (main, arg) {
    /* one address a page (KOS.creatives.place): an unknown page is the path, no page is the desk */
    arg = CR().place(arg);
    var sp = CR().space(arg.space), page = arg.page;
    KOS.shell.tree("none");
    main.style.setProperty("--subj-c", "var(--cr)");
    if (!page) return KOS.crDesk(main, sp.id);
    if (lockGate(main, page, String(arg.id || ""))) return;
    if (page === "write") { spaceHead(main, "write", { title: "Writing Desk", sub: null }); return arg.id ? KOS.crWrite.desk(main, arg.id) : KOS.crWrite.list(main); }
    if (page === "prompts") { spaceHead(main, "prompts", { title: "Prompts", sub: "A person, a place, a want and a rule" }); return KOS.crPrompts.page(main); }
    if (page === "drills") { var dt = KOS.crDrills.type(String(arg.id || "").split("@")[0]); spaceHead(main, "drills", { title: dt ? dt.t : "Drills", sub: null }); return KOS.crDrills.page(main, arg.id); }
    if (page === "toolkit") { spaceHead(main, "toolkit", { title: "Toolkit", sub: "Kept on this device" }); return KOS.crKit.page(main); }
    if (page === "sketchbook") { spaceHead(main, "sketchbook", { title: arg.id ? "Free sketch" : "Sketchbook", sub: null }); return KOS.crSketch.book(main, arg.id); }
    if (page === "sketch") { var sk = String(arg.id || "").split("."), skl = CR().study(sk.slice(0, 2).join("."), sk[2]); spaceHead(main, "sketch", { title: skl ? skl.t : "Sketchbook", sub: null }); return KOS.crSketch.page(main, arg.id); }
    if (page === "refs") { spaceHead(main, "refs", { title: "References", sub: null }); return KOS.crRefsPage(main); }
    if (page === "check") { spaceHead(main, "check", { title: "The check", sub: null }); return checkPage(main, arg.id); }
    if (page === "log") { spaceHead(main, "log", { title: "Practice Log", sub: "Only you see this" }); return logPage(main, arg.id, sp.id); }
    if (page === "portfolio") { spaceHead(main, "portfolio", { title: "Portfolio", sub: null }); return portfolioPage(main, sp.id); }
    if (page === "project") { spaceHead(main, "project", { title: "Project", sub: null }); main.appendChild(projectView(arg.id, { back: true })); return; }
    if (page === "add") { spaceHead(main, "add", { title: "Add your work", sub: null }); return KOS.crAdd(main, arg.id); }
    if (page === "settings") { spaceHead(main, "settings", { title: "Settings" }); return settingsPage(main, sp); }
    spaceHead(main, "path", { title: "Path", sub: null });
    pathPage(main, sp.id);
  };

  /* ---------------- the path: every unit of the space, its lessons and its project ---------------- */
  function pathPage(main, tid) {
    var T = CR().track(tid), place = CR().trackPlace(tid), later = [];
    T.stages.forEach(function (sg) {
      var uids = T.units.slice(sg[1] - 1, sg[2]), out = uids.filter(function (u) { return CR().unit(u).lessons.length; });
      later = later.concat(uids.filter(function (u) { return out.indexOf(u) < 0; }));
      if (!out.length) return;
      var pct = unitsPct(out), hid = "k-cr-stage-" + sg[1];
      main.appendChild(el("section", { class: "k-cr-stagesec", "data-ui": "cr.stage", "aria-labelledby": hid }, [
        el("div", { class: "k-sectionhead" }, [el("h2", { id: hid, text: sg[0] }), el("span", { class: "k-sectionhead-sub", text: KOS.ui.plural(out.length, "unit") + " · " + pct + "% of checks" })]),
        el("div", { class: "k-cr-pathgrid" }, out.map(function (uid) { return pathCard(uid, T, place); }))
      ]));
    });
    if (later.length) main.appendChild(el("section", { class: "k-cr-stagesec", "data-ui": "cr.later", "aria-labelledby": "k-cr-later" }, [
      el("div", { class: "k-sectionhead" }, [el("h2", { id: "k-cr-later", text: "Coming later" }), el("span", { class: "k-sectionhead-sub", text: KOS.ui.plural(later.length, "unit") })]),
      el("ol", { class: "k-card k-cr-laterlist" }, later.map(function (uid) { return el("li", {}, [el("span", { class: "k-mono", text: uid }), CR().unit(uid).name]); }))
    ]));
  }
  function pathCard(uid, T, place) {
    var u = CR().unit(uid), us = CR().unitState(uid), lk = CR().lock(uid), ps = CR().projectState(uid);
    var now = place && !place.finished && place.unit === uid;
    function row(id, title, state, foot, fn) {
      return el("li", { "data-state": state }, [el("button", { type: "button", class: "k-cr-unitrow", "data-ui": "cr.path-row", "aria-label": id + " " + title + (lk ? ", locked" : foot ? ", " + foot : ""), onclick: fn }, [
        el("span", { class: "k-mono k-muted", text: id }), el("span", { class: "k-cr-unitrow-t", text: title }), el("span", { class: "k-mono k-muted", text: foot })])]);
    }
    return el("section", { class: "k-card k-cr-trackcard", "data-ui": "cr.path-card", "data-state": lk ? "locked" : now ? "focus" : null, "aria-label": uid + " " + u.name }, [
      el("div", { class: "k-card-head" }, [el("span", { class: "k-mono k-muted", text: uid }), el("span", { class: "k-card-title", text: u.name }),
        lk ? el("span", { class: "k-card-meta" }, [KOS.studyLock.foot({ after: String(lk.after).split(" ")[0] })]) : el("span", { class: "k-mono k-cr-trackpct", text: us.done + " / " + us.total })]),
      el("ol", { class: "k-cr-unitlist" }, u.lessons.map(function (id) {
        var L = CR().lesson(id), done = CR().done(id), pct = lessonPct(id);
        return row(id, L.title, done ? "done" : null, done ? "✓" : pct ? pct + "%" : "", function () { if (lk) openUnit(uid); else KOS.show("ref", { subject: SID, ref: id }); });
      }).concat(ps ? [row("Project", ps.project.t, ps.done ? "done" : null, ps.done ? "✓" : "", function () { if (lk) openUnit(uid); else go("project", uid); })] : []))
    ]);
  }

  /* ---------------- the check (31e) ---------------- */
  function checkPage(main, wid) {
    var w = CR().work(wid), L = w && w.lesson ? CR().lesson(w.lesson) : null, s = L ? CR().study(L.id, w.study) : null;
    if (!w || !L || !s) {
      main.appendChild(KOS.ui.emptyState({ mark: "創", title: "Nothing to check here", body: "A check belongs to a saved study.",
        action: el("div", { class: "k-cr-daily-go" }, [
          el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "cr.check-log", text: "Open Practice Log", onclick: function () { go("log"); } }),
          el("button", { type: "button", class: "k-btn", "data-ui": "cr.check-desk", text: "Back to the desk", onclick: function () { go(); } })
        ]) }));
      return;
    }
    var u = CR().unit(L.unit), T = CR().track(u.track);
    var mine = el("blockquote", { class: "k-cr-mine-text", "data-ui": "cr.mine" }, [el("p", { class: "k-muted", text: "Loading your work…" })]);
    CR().files.get(wid, function (err, f) {
      if (!mine.isConnected && !document.contains(mine)) return;
      mine.innerHTML = "";
      if (f && f.dataUrl) mine.appendChild(el("img", { class: "k-cr-mine-img", src: f.dataUrl, alt: w.title }));
      else if (f && f.text) f.text.split(/\n{2,}/).forEach(function (p) { mine.appendChild(el("p", { text: p })); });
      else if (w.url) mine.appendChild(el("p", {}, [el("a", { class: "k-link", href: w.url, target: "_blank", rel: "noopener", text: w.url })]));
      else mine.appendChild(el("p", { class: "k-muted", text: "The file is on another device." }));
    });
    var beginner = null;
    (CR().pagesOf(L.id) || []).forEach(function (pg) { pg.blocks.forEach(function (b) { if (b.beginner && !beginner) beginner = b.beginner; }); });
    var answers = L.check.rows.map(function () { return null; });
    /* CR-15: the earlier check, shown and filled in; turning a pass into
       Not yet says so on the button rather than happening by a re-save */
    var prev = w.check && Array.isArray(w.check.rows) ? w.check : null;
    var note = el("textarea", { class: "k-input k-cr-checknote", rows: "2", "aria-label": "One sentence about it (optional)", placeholder: "A note (optional)" });
    if (prev && prev.note) note.value = prev.note;
    var prevLine = prev ? el("p", { class: "k-muted", "data-ui": "cr.check-earlier", text: "Checked " + dateShort(prev.at) + " · " + (prev.pass ? "passed" : "not yet") }) : null;
    function paintSave() {
      var would = answers.length > 0 && answers.every(function (a) { return a === true; });
      saveBtn.textContent = prev && prev.pass && !would && answers.every(function (a) { return a != null; }) ? "Change to Not yet" : "Save check";
    }
    var saveBtn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "cr.check-save", text: "Save check", disabled: "" });
    var out = el("div", { class: "k-cr-checkout", "aria-live": "polite" });
    var rows = L.check.rows.map(function (q, i) {
      var yes = el("button", { type: "button", class: "k-cr-choice", "data-ui": "cr.choice", "aria-pressed": "false", text: "Yes, mostly" });
      var no = el("button", { type: "button", class: "k-cr-choice", "data-ui": "cr.choice", "aria-pressed": "false", text: "Not yet" });
      function pick(v) { answers[i] = v; yes.setAttribute("aria-pressed", String(v === true)); no.setAttribute("aria-pressed", String(v === false)); paintSave(); saveBtn.disabled = answers.some(function (a) { return a === null; }); }
      yes.onclick = function () { pick(true); }; no.onclick = function () { pick(false); };
      /* CR-15: a check already made opens as it was answered */
      if (prev && prev.rows && typeof prev.rows[i] === "boolean") pick(prev.rows[i]);
      return el("div", { class: "k-cr-checkrow", role: "group", "aria-label": q }, [el("b", { text: q }), el("div", { class: "k-cr-choices" }, [yes, no])]);
    });
    saveBtn.onclick = function () {
      var r = CR().setCheck(wid, { rows: answers, note: note.value });
      out.innerHTML = "";
      if (r.pass) {
        var pay = r.paid ? KOS.governor && KOS.governor.lastAward ? KOS.governor.lastAward() : null : null;
        out.appendChild(el("section", { class: "k-cr-band", "data-tone": "done", "data-ui": "cr.check-pass" }, [
          el("b", { text: "✓ Passed" }),
          el("p", { class: "k-muted", text: r.paid ? (pay && pay.xp ? "+" + pay.xp + " XP · +" + pay.gold + " gold" : "Paid") : "No reward · paid on this study's first pass" }),
          el("div", { class: "k-cr-daily-go" }, [
            el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Back to the lesson", onclick: function () { KOS.show("ref", { subject: SID, ref: L.id }); } }),
            el("button", { type: "button", class: "k-btn", text: "Promote…", onclick: function () { promoteDialog(wid); } })
          ])
        ]));
        announce("Check saved: a pass.");
      } else {
        out.appendChild(el("section", { class: "k-cr-band", "data-tone": "next", "data-ui": "cr.check-notyet" }, [
          el("b", { text: "Not yet" }),
          el("p", { class: "k-muted", text: "Saved. One more short rep usually does it." }),
          el("div", { class: "k-cr-daily-go" }, [
            el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "One more rep", onclick: function () { KOS.crStartStudy(L.id, s.id); } }),
            el("button", { type: "button", class: "k-btn", text: "Back to the lesson", onclick: function () { KOS.show("ref", { subject: SID, ref: L.id }); } })
          ])
        ]));
        announce("Check saved: not yet.");
      }
    };
    var bgCard = beginner ? (KOS.crBeginner ? KOS.crBeginner(beginner, { card: true, chip: false }) : el("section", { class: "k-card k-cr-beginner", "data-ui": "cr.beginner", "aria-label": "Expected beginner output" }, [
      el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Expected beginner output" })]),
      beginner.art ? art("cr.beginner." + beginner.art, "A beginner's attempt: " + beginner.text.split("\n")[0]) : null,
      el("blockquote", { class: "k-cr-beginner-text" }, beginner.text.split("\n").map(function (p) { return el("p", { text: p }); })),
      el("p", { class: "k-cr-beginner-note", text: beginner.note })
    ].filter(Boolean))) : null;
    main.appendChild(el("div", { class: "k-cr-checkpage", "data-ui": "cr.check" }, [
      el("div", { class: "k-cr-checkcol" }, [
        el("section", { class: "k-card k-cr-checkcard", "aria-label": "Your work" }, [el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: w.title }), el("span", { class: "k-card-meta", text: L.id + "·" + s.id })]), mine,
          w.critique ? el("section", { class: "k-cr-kept", "data-ui": "cr.critique-kept" }, [el("span", { class: "k-kicker", text: "✦ Kurenai's critique" }), critiqueView(w.critique)]) : null,
          w.critique ? null : el("div", { class: "k-cr-checkcard-foot" }, [critiqueBtn(wid, { sm: true })])].filter(Boolean))
      ]),
      el("div", { class: "k-cr-checkcol" }, [
        el("section", { class: "k-card k-cr-calib", "data-ui": "cr.calibration", "aria-label": "Good for this unit" }, [
          el("span", { class: "k-kicker", text: "Good for " + T.name + " " + u.n }),
          el("h2", { class: "k-cr-calib-skill", text: L.check.skill }),
          el("p", { class: "k-cr-calib-text", text: L.check.good }),
          el("div", { class: "k-cr-ignore" }, [el("span", { class: "k-kicker", text: "Ignore for now" }), el("ul", {}, L.check.ignore.map(function (x) { return el("li", {}, [el("s", { text: x[0] })]); }))])
        ]),
        bgCard,
        el("section", { class: "k-card k-cr-checkform", "data-ui": "cr.check-form", "aria-label": "The check" }, (prevLine ? [prevLine] : []).concat(rows, [note, el("div", { class: "k-cr-daily-go" }, [saveBtn,
          el("button", { type: "button", class: "k-btn", "data-ui": "cr.check-back", text: "Back to the lesson", onclick: function () { KOS.show("ref", { subject: SID, ref: L.id }); } })]), out]))
      ].filter(Boolean))
    ]));
  }

  /* ---------------- Ask Kurenai for a critique (31r, invariant 155) ---------------- */
  var EMBLEM = "assets/assistant/logo/whispering-bloom-emblem-production.png";
  function online() { return typeof navigator === "undefined" || navigator.onLine !== false; }
  function geminiModel() {
    var r = KOS.ai.config && KOS.ai.config().routing && KOS.ai.config().routing.tutor;
    return r && r.provider === "gemini" ? r.model : KOS.ai.DEFAULT_MODEL.gemini;
  }
  function critiqueBtn(wid, o) {
    if (!CR().critiqueOf(wid)) return null;
    var off = !online();
    return el("button", { type: "button", class: "k-btn" + (o && o.sm ? " k-btn--sm" : ""), "data-ui": "cr.critique-open", disabled: off ? "" : null,
      text: off ? "Ask Kurenai · needs a connection" : "✦ Ask Kurenai for a critique", onclick: function () { if (o && o.before) o.before(); critique(wid); } });
  }
  function critiqueView(c) {
    return el("div", { class: "k-cr-crit", "data-ui": "cr.critique" }, [
      el("section", {}, [el("span", { class: "k-kicker", text: "What worked" }), el("p", { text: c.worked })]),
      c.next ? el("section", {}, [el("span", { class: "k-kicker", text: "One thing to try on the next rep" }), el("p", { text: c.next })]) : null
    ].filter(Boolean));
  }
  function critique(wid) {
    var c = CR().critiqueOf(wid); if (!c) return;
    var title = el("h2", { class: "k-dialog-title", "data-ui": "ui.dialog-title", text: "Ask Kurenai for a critique" });
    var body = el("div", { class: "k-cr-sent" }, [el("p", { class: "k-muted", text: "Loading your piece…" })]);
    var foot = el("div", { class: "k-dialog-foot" });
    var box = el("div", { class: "k-dialog k-cr-dialog--wide", "data-ui": "cr.critique-dialog" }, [
      el("div", { class: "k-dialog-mark", lang: "ja", "aria-hidden": "true", text: "評" }), title, body, foot]);
    var overlay = el("div", { class: "k-dialog-overlay" }, [box]);
    var closed = false, req = null, rq = null;
    function close() { if (closed) return; closed = true; if (req && KOS.ai && KOS.ai.cancel) KOS.ai.cancel(req); req = null; overlay.remove(); }
    overlay.close = close;
    function btn(t, cls, fn, hook) { return el("button", { type: "button", class: "k-btn" + (cls ? " " + cls : ""), "data-ui": hook || null, "data-intent": /primary/.test(cls || "") ? "primary" : null, text: t, onclick: fn }); }
    function setFoot(list) { foot.innerHTML = ""; foot.appendChild(el("span")); list.forEach(function (b) { if (b) foot.appendChild(b); }); }
    var cancel = btn("Cancel", "", close, "cr.critique-cancel");
    setFoot([cancel]);
    KOS.ui.openDialog(overlay, { labelledBy: title, initialFocus: cancel });
    CR().files.get(wid, function (err, f) {
      if (closed) return;
      rq = CR().critiqueRequest(wid, f);
      if (!rq) { body.innerHTML = ""; body.appendChild(el("p", { class: "k-muted", text: "This piece's text or picture is on another device, so there is nothing to send from here." })); return; }
      whatIsSent();
    });
    function whatIsSent() {
      body.innerHTML = "";
      title.textContent = "Ask Kurenai for a critique";
      body.appendChild(el("p", { text: "One request, metered like any Assistant message. This is all of it:" }));
      var piece = rq.imageUrl ? el("figure", { class: "k-cr-sent-piece" }, [el("img", { src: rq.imageUrl, alt: "The picture that is sent" })])
        : el("blockquote", { class: "k-cr-sent-piece k-cr-mine-text" }, rq.text.split(/\n{2,}/).map(function (p) { return el("p", { text: p }); }));
      body.appendChild(el("div", { class: "k-cr-sent-grid" }, [piece,
        el("dl", { class: "k-cr-sent-list", "data-ui": "cr.what-is-sent" }, rq.sections.map(function (x) { return el("div", {}, [el("dt", { text: x.h }), el("dd", { text: x.text })]); }))]));
      body.appendChild(el("p", { class: "k-muted", "data-ui": "cr.not-sent", text: "Not sent: " + rq.notSent }));
      var status = el("p", { class: "k-muted", "aria-live": "polite" });
      body.appendChild(status);
      var send = btn("Send", "k-btn--primary", function () { go(send, status); }, "cr.critique-send");
      /* the same request, copied out by hand to a model you choose (170) */
      var out = KOS.crCritiqueOut ? btn("Ask Claude or Gemini", "", function () { close(); KOS.crCritiqueOut.open(wid); }, "cr.critique-out") : null;
      setFoot([cancel, out, send]);
      cancel.focus();
    }
    function go(send, status) {
      if (!online()) { status.textContent = "Ask Kurenai needs a connection. Nothing is queued."; return; }
      if (!KOS.ai || !KOS.ai.chat) { status.textContent = "Set up Kurenai in the Assistant's settings to ask for a critique."; return; }
      send.disabled = true; status.textContent = "Kurenai is looking…"; announce("Sending one request.");
      var request = { category: "tutor", system: rq.system, temperature: 0.4, maxTokens: 1200, busyRetries: 3,
        onBusy: function (n, of) { status.textContent = "Kurenai is busy right now — trying again (" + n + " of " + of + ")…"; },
        messages: [rq.image ? { role: "user", content: rq.prompt, images: [{ mime: rq.mime, data: rq.image }] } : { role: "user", content: rq.prompt }] };
      var cb = function (err, res) {
        if (closed || !req) return;
        req = null;
        if (err || !res || !res.text) { send.disabled = false; status.textContent = "Kurenai couldn't answer" + (err && err.message ? " — " + err.message : "") + ". Nothing was saved."; return; }
        var json = KOS.ai.readJson(res.text);
        if (!json || !json.worked) { send.disabled = false; status.textContent = "Kurenai's reply couldn't be read. Send again?"; return; }
        reply({ worked: String(json.worked).trim(), next: String(json.next || "").trim() });
      };
      /* a picture needs a provider that reads images (Gemini); text goes by the tutor route */
      req = rq.image ? (KOS.ai.chatWith("gemini", geminiModel(), request, cb) || true) : (KOS.ai.chat("tutor", request, cb) || true);
    }
    function reply(r) {
      body.innerHTML = "";
      if (CR().stray(r, c.L.id)) {
        body.appendChild(el("p", { role: "alert", "data-ui": "cr.critique-stray", text: "Kurenai couldn't keep to this unit's bar. Try again?" }));
        setFoot([btn("Close", "", close), btn("Try again", "k-btn--primary", whatIsSent)]);
        announce("Kurenai couldn't keep to this unit's bar.");
        return;
      }
      title.textContent = "Kurenai, on " + c.L.check.skill.charAt(0).toLowerCase() + c.L.check.skill.slice(1);
      body.appendChild(el("div", { class: "k-cr-crit-head" }, [el("img", { class: "k-cr-crit-mark", src: EMBLEM, alt: "" }),
        el("span", { class: "k-muted", text: c.w.title + " · " + c.t.name + " " + c.u.n + "'s bar only" })]));
      body.appendChild(critiqueView(r));
      var note = el("p", { class: "k-muted", "aria-live": "polite", text: "A suggestion, not a mark. Your check stays yours." });
      body.appendChild(note);
      var pin = btn("Try it on the next rep", "", function () { CR().pinTip(c.L.id, c.s.id, r.next || r.worked); pin.disabled = true; note.textContent = "Pinned to " + c.L.id + "·" + c.s.id + "'s next rep."; },"cr.critique-pin");
      var keep = btn("Keep with this rep", "k-btn--primary", function () { CR().keepCritique(wid, r); keep.disabled = true; note.textContent = "Kept with this piece."; }, "cr.critique-keep");
      if (!r.next) pin = null;
      setFoot([btn("Close", "", function () { close(); KOS.rerender(); }), pin, keep]);
      announce("Kurenai replied.");
    }
  }
  KOS.crCritique = critique;
  /* Reports opens a piece too: its critique reads the lesson's bar, so the words come first */
  KOS.crOpenWork = function (wid) {
    var go = function () { openWork(wid); };
    if (KOS.lazy.ready("content-creatives")) go(); else KOS.lazy.need("content-creatives").then(go, go);
  };

  /* ---------------- the Practice Log (31j) and the Portfolio (31k) ---------------- */
  function needsCheck(w) { return !!(w.lesson && w.study && CR().study(w.lesson, w.study) && !w.check && !CR().studyPassed(w.lesson, w.study)); }
  function workRow(w, o) {
    var L = w.lesson ? CR().lesson(w.lesson) : null;
    var kind = el("span", { class: "k-cr-kind", lang: "ja", "aria-hidden": "true", text: kindMark(w) });
    if (w.kind === "image" && o && o.thumb) o.thumb(w.id, kind);
    return el("article", { class: "k-cr-work", "data-ui": "cr.work", "data-state": o && o.open ? "open" : null }, [
      kind,
      el("div", { class: "k-cr-work-t" }, [el("b", { text: w.title }),
        el("small", { class: "k-muted", text: [w.track === here().id ? null : (CR().track(w.track) || {}).name, L ? L.id + (w.study ? "·" + w.study : "") : w.unit ? "project" : null, w.words ? w.words + " words" : null, dateShort(w.at)].filter(Boolean).join(" · ") })]),
      w.check && w.check.pass ? el("span", { class: "k-cr-done", "data-tone": "done", text: "✓ check passed" })
        : w.check && !w.check.pass ? el("span", { class: "k-muted", text: "not yet" })
        : needsCheck(w) ? el("span", { class: "k-chip k-cr-chip", "data-ui": "cr.work-todo", text: "Check to do" }) : null,
      w.portfolio ? el("span", { class: "k-chip k-cr-chip", text: "In Portfolio" }) : null,
      el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "cr.work-open", text: "Open", onclick: function () { openWork(w.id); } })
    ].filter(Boolean));
  }
  function openWork(wid, oo) {
    oo = oo || {};
    var w = CR().work(wid); if (!w) return;
    var L = w.lesson ? CR().lesson(w.lesson) : null;
    var meta = [(CR().track(w.track) || {}).name, L ? L.id + (w.study ? "·" + w.study : "") : w.unit ? "project" : null, w.words ? w.words + " words" : null, dateShort(w.at), w.check ? (w.check.pass ? "✓ passed" : "not yet") : null].filter(Boolean).join(" · ");
    var body = el("div", { class: "k-cr-workview" }, [
      meta ? el("p", { class: "k-muted k-cr-workmeta", "data-ui": "cr.work-meta", text: meta }) : null,
      el("p", { class: "k-muted", text: "Loading…" })
    ].filter(Boolean));
    CR().files.get(wid, function (err, f) {
      body.innerHTML = "";
      if (meta) body.appendChild(el("p", { class: "k-muted k-cr-workmeta", "data-ui": "cr.work-meta", text: meta }));
      if (f && f.dataUrl) body.appendChild(el("img", { class: "k-cr-mine-img", src: f.dataUrl, alt: w.title }));
      else if (f && f.text) body.appendChild(el("blockquote", { class: "k-cr-mine-text" }, f.text.split(/\n{2,}/).map(function (p) { return el("p", { text: p }); })));
      else if (w.url) body.appendChild(el("p", {}, [el("a", { class: "k-link", href: w.url, target: "_blank", rel: "noopener", text: w.url })]));
      else body.appendChild(el("p", { class: "k-muted", text: "The file is on another device; the record is here." }));
      if (w.check && w.check.note) body.appendChild(el("p", { class: "k-muted", text: "Your note: " + w.check.note }));
      if (w.critique) body.appendChild(el("section", { class: "k-cr-kept", "data-ui": "cr.critique-kept" }, [el("span", { class: "k-kicker", text: "✦ Kurenai's critique · " + dateShort(w.critique.at) }), critiqueView(w.critique)]));
    });
    var foot = [
      critiqueBtn(wid, { before: function () { d.close(); } }),
      w.lesson && w.study ? el("button", { type: "button", class: "k-btn", text: "Check", onclick: function () { d.close(); KOS.show("creatives", { page: "check", id: wid }); } }) : null,
      el("button", { type: "button", class: "k-btn", "data-ui": "cr.promote", text: w.portfolio ? "Take out of Portfolio" : "Promote…", onclick: function () {
        d.close();
        if (w.portfolio) {
          var prevAt = w.portfolio;
          CR().promote(wid, false); KOS.rerender();
          KOS.ui.toast("Taken out of Portfolio · " + w.title, false, { label: "Undo", run: function () { if (!CR().work(wid)) return; CR().promote(wid, true, prevAt); KOS.rerender(); } });
        } else promoteDialog(wid);
      } }),
      el("button", { type: "button", class: "k-btn k-btn--danger", "data-intent": "danger", "data-ui": "cr.work-delete", text: "Delete", onclick: function () {
        d.close();
        KOS.ui.confirm({ title: "Delete this from the Practice Log?", body: "The record and its file go. Nothing else changes, and nothing it paid is taken back.", danger: true }, function () { CR().removeWork(wid); KOS.rerender(); announce("Deleted."); });
      } })
    ].filter(Boolean);
    var d = dialog({ title: w.title, mark: kindMark(w), body: body, foot: foot, wide: true, onClose: oo.onClose });
  }
  function promoteDialog(wid) {
    var w = CR().work(wid); if (!w) return;
    var title = el("input", { class: "k-input", "aria-label": "Title in the Portfolio", value: w.title });
    var made = el("input", { class: "k-input", "aria-label": "Made from (optional)", placeholder: "Made from: the show, book or VN it's for (optional)", value: w.madeFrom || "" });
    var yes = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "cr.promote-yes", text: "Promote" });
    var d = dialog({ title: "Promote to your Portfolio", mark: "選", body: el("div", { class: "k-cr-form" }, [
      
      el("label", { class: "k-cr-field" }, [el("span", { text: "Title" }), title]), el("label", { class: "k-cr-field" }, [el("span", { text: "Made from" }), made])
    ]), foot: [yes], closeLabel: "Cancel" });
    yes.onclick = function () { CR().editWork(wid, { title: title.value.trim() || w.title, madeFrom: made.value.trim() || null }); CR().promote(wid, true); d.close(); KOS.rerender(); announce("Promoted to your Portfolio."); };
  }
  function logPage(main, wid, tid) {
    var all = CR().works(function (w) { return CR().inSpace(w, tid); });
    if (!all.length) {
      var place = CR().trackPlace(tid), L0 = (place && !place.finished && CR().lesson(place.lesson)) || CR().lessons(tid)[0];
      main.appendChild(spotEmpty("cr.spot.log", { mark: "◔", title: "Nothing here yet", body: "Every study you save lands here first, raw and private. Delete anything, any time.",
        action: L0 ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "cr.log-start", text: "Start " + L0.id,
          onclick: function () { KOS.show("ref", { subject: SID, ref: L0.id }); } }) : null }));
      return;
    }
    var f = KOS.view && KOS.view.memo ? KOS.view.memo("cr.logFilter", function () { return { check: "" }; }) : { check: "" };
    var target = wid ? all.find(function (w) { return w.id === wid; }) || null : null;
    function matches(w) {
      if (f.check === "todo" && !needsCheck(w)) return false;
      return true;
    }
    if (target && !KOS.ui.redrawing && !matches(target)) f.check = "";
    function pillSelect(label, hook, value, options, onchange) {
      var s = el("select", { class: "k-pill-select", "data-ui": hook, "aria-label": label },
        options.map(function (o) { return el("option", { value: o[0], text: o[1] }); }));
      s.value = value;
      s.addEventListener("change", function () { target = null; onchange(s.value); paint(); });
      return s;
    }
    var checkSel = pillSelect("Filter by check", "cr.log-check", f.check,
      [["", "All pieces"], ["todo", "Check to do"]],
      function (v) { f.check = v; });
    main.appendChild(el("div", { class: "k-cr-logtools", "data-ui": "cr.log-tools" }, [checkSel,
      el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "cr.log-add", text: "Add your work", onclick: function () { go("add"); } })]));
    var titleEl = el("span", { class: "k-card-title" });
    var listHost = el("div", { class: "k-cr-logrows" });
    main.appendChild(el("section", { class: "k-card k-cr-loglist", "data-ui": "cr.log", "aria-label": "Practice Log" }, [
      el("div", { class: "k-card-head" }, [titleEl, el("span", { class: "k-card-meta", text: "newest first · prunable" })]),
      listHost
    ]));
    var BATCH = 60;
    var live = KOS.view ? KOS.view.token() : function () { return true; };
    var urls = [], paintGen = 0;
    function releaseUrls() {
      while (urls.length) { try { URL.revokeObjectURL(urls.pop()); } catch (e) {} }
    }
    if (KOS.view && KOS.view.onDispose) KOS.view.onDispose(releaseUrls);
    function loadThumb(id, slot, gen) {
      CR().files.get(id, function (err, f) {
        if (!f || (!f.dataUrl && !f.blob) || !live() || gen !== paintGen) return;
        var src = f.dataUrl || (window.URL && URL.createObjectURL ? URL.createObjectURL(f.blob) : null);
        if (!src) return;
        if (!f.dataUrl) urls.push(src);
        slot.innerHTML = "";
        slot.setAttribute("data-state", "thumb");
        slot.appendChild(el("img", { class: "k-cr-work-thumb", "data-ui": "cr.work-thumb", src: src, alt: "", decoding: "async", loading: "lazy" }));
      });
    }
    function paint() {
      var gen = ++paintGen;
      releaseUrls();
      var filtered = !!f.check;
      var rows = all.filter(matches);
      if (target && rows.indexOf(target) === -1) rows = [target].concat(rows);
      var unit = all.length === 1 ? " piece" : " pieces";
      titleEl.textContent = filtered ? rows.length + " of " + all.length + unit : all.length + unit;
      listHost.innerHTML = "";
      if (!rows.length) {
        listHost.appendChild(KOS.ui.emptyState({ compact: true, mark: "◔", title: "Nothing matches these filters",
          action: el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "cr.log-clear", text: "Clear filters", onclick: function () {
            f.check = ""; checkSel.value = ""; paint();
          } }) }));
        return;
      }
      var shown = 0;
      var idx = target ? rows.indexOf(target) : -1;
      var firstBatch = idx >= BATCH ? idx + 1 : BATCH;
      function more(step, focusNew) {
        var old = listHost.querySelector("[data-ui~='cr.log-more']");
        if (old) old.remove();
        var first = null;
        rows.slice(shown, shown + step).forEach(function (w) {
          var r = workRow(w, { open: w.id === wid, thumb: function (id, slot) { loadThumb(id, slot, gen); } });
          if (!first) first = r;
          listHost.appendChild(r);
        });
        shown = Math.min(rows.length, shown + step);
        if (shown < rows.length) listHost.appendChild(el("button", { type: "button", class: "k-btn k-cr-logmore", "data-ui": "cr.log-more",
          text: "Show " + Math.min(BATCH, rows.length - shown) + " more · " + shown + " of " + rows.length + " shown",
          onclick: function () { more(BATCH, true); announce(shown + " of " + rows.length + " pieces shown."); } }));
        if (focusNew && first) { var b = first.querySelector("[data-ui~='cr.work-open']"); if (b) b.focus(); }
      }
      more(firstBatch);
    }
    paint();
    /* CR-01: a deep link to a piece opens it ONCE, on arrival — never on a
       redraw (an action in the dialog, a background change) — and closing
       it drops the id from the address, so nothing opens it again */
    if (wid && CR().work(wid) && !KOS.ui.redrawing) {
      setTimeout(function () {
        if (!live()) return;
        openWork(wid, { onClose: function () { target = null; if (KOS.router && KOS.router.replaceArg) KOS.router.replaceArg("creatives", { space: tid, page: "log" }); } });
      }, 0);
    }
  }
  function portfolioPage(main, tid) {
    var list = CR().portfolio(tid);
    if (!list.length) { main.appendChild(spotEmpty("cr.spot.portfolio", { mark: "選", title: "Nothing promoted yet", body: "That's normal. When a piece makes you smile, open it in the Practice Log and choose “Promote”.",
      action: el("button", { type: "button", class: "k-btn", text: "Open the Practice Log", onclick: function () { go("log"); } }) })); return; }
    var live = KOS.view ? KOS.view.token() : function () { return true; };
    main.appendChild(el("div", { class: "k-cr-portgrid", "data-ui": "cr.portfolio" }, list.map(function (w) {
      var thumb = el("div", { class: "k-cr-thumb", "aria-hidden": "true" }, [el("span", { lang: "ja", text: kindMark(w) })]);
      CR().files.get(w.id, function (err, f) {
        if (!f || !live()) return;
        thumb.innerHTML = "";
        if (f.dataUrl) thumb.appendChild(el("img", { src: f.dataUrl, alt: "", decoding: "async", loading: "lazy" }));
        else if (f.blob) { var u = URL.createObjectURL(f.blob); thumb.appendChild(el("img", { src: u, alt: "", decoding: "async" })); if (KOS.view.onDispose) KOS.view.onDispose(function () { URL.revokeObjectURL(u); }); }
        else if (f.text) thumb.appendChild(el("p", { class: "k-cr-thumb-text", text: f.text.slice(0, 220) }));
      });
      return el("button", { type: "button", class: "k-card k-cr-piece", "data-ui": "cr.piece", onclick: function () { KOS.crView.open(w.id, tid); } }, [thumb,
        el("b", { text: w.title }), el("small", { class: "k-muted", text: [w.track === tid ? null : (CR().track(w.track) || {}).name, w.madeFrom ? "from " + w.madeFrom : null, dateShort(w.portfolio)].filter(Boolean).join(" · ") })]);
    })));
  }

  /* ---------------- a unit's project ---------------- */
  function projectView(uid, o) {
    var ps = CR().projectState(uid), u = CR().unit(uid);
    if (!ps) return KOS.ui.emptyState({ mark: "創", title: "No project here", body: "This unit's project arrives with its release." });
    var T = CR().track(u.track);
    return el("section", { class: "k-card k-cr-project", "data-ui": "cr.project", "data-state": ps.offered ? "offered" : "after" }, [
      el("div", { class: "k-card-head" }, [
        el("span", { class: "k-kicker", text: T.name + " " + u.n + " · project" }),
        o && o.back && u.lessons && u.lessons.length ? el("button", { type: "button", class: "k-link", "data-ui": "cr.project-unit",
          text: "‹ " + T.name + " " + u.n + " lessons", onclick: function () { openUnit(uid); } }) : null
      ].filter(Boolean)),
      el("h2", { class: "k-cr-project-t", text: ps.project.t }),
      el("p", { text: ps.project.brief }),
      ps.offered ? null : el("p", { class: "k-muted", text: "Best after " + ps.project.after + "'s studies." }),
      el("ol", { class: "k-cr-milestones", "data-ui": "cr.milestones" }, ps.project.milestones.map(function (m, i) {
        return el("li", { "data-state": ps.ms[i] ? "done" : null }, [
          el("span", { class: "k-cr-tick", "aria-hidden": "true", text: ps.ms[i] ? "✓" : String(i + 1) }),
          el("span", { class: "k-cr-ms-t", text: m }),
          ps.ms[i] ? (ps.attached[i] && ps.works[i] && ps.works[i].length
            ? el("button", { type: "button", class: "k-link k-cr-done", "data-tone": "done", "data-ui": "cr.ms-work",
              "aria-label": "Work saved: open it, milestone " + (i + 1), text: "✓ work saved",
              onclick: function () { openWork(ps.works[i][0]); } })
            : el("small", { class: "k-cr-done", "data-tone": "done", text: "✓ done" })) :
            u.track === "write" && KOS.crWrite ? el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "cr.ms-write", text: "Write it", onclick: function () { KOS.crWrite.openMilestone(uid, i); } }) : null,
          ps.attached[i] ? null : el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "cr.ms-attach", text: "Add your work", onclick: function () { attachDialog(uid, i); } }),
          el("button", { type: "button", class: "k-link", "data-ui": "cr.ms-mark", text: ps.ms[i] ? "Undo" : "Mark done", onclick: function () { CR().markMilestone(uid, i, ps.ms[i]); KOS.rerender(); } })
        ].filter(Boolean));
      })),
      el("p", { class: "k-muted", "data-ui": "cr.project-pay", text: ps.paidAt ? "Paid on " + dateShort(ps.paidAt) + " · no further reward" :
        ps.ready ? "✓ Every milestone reached" :
        ps.done ? "Every milestone ticked. Add your work to each one to earn 150 XP, 40 gold and +10 HP." :
        "Pays 150 XP, 40 gold and +10 HP once every milestone has your work saved." })
    ].filter(Boolean));
  }
  /* a milestone's work: a piece already in the Practice Log, or a new one (CR-20) */
  function attachDialog(uid, i) {
    var p = CR().project(uid); if (!p) return;
    var pick = CR().works(function (w) { return CR().attachable(w, uid, i); }).slice(0, 30);
    var list = pick.length ? el("ul", { class: "k-cr-attach", "data-ui": "cr.attach-list" }, pick.map(function (w) {
      return el("li", {}, [el("button", { type: "button", class: "k-link", "data-ui": "cr.attach-pick", text: w.title + " · " + dateShort(w.at), onclick: function () {
        d.close(); CR().attachWork(w.id, uid, i); announce("Attached."); KOS.rerender(); } })]);
    })) : el("p", { class: "k-muted", text: "No piece to attach: a piece already on a milestone stays there." });
    var d = dialog({ title: "Add your work", body: el("div", { class: "k-cr-form" }, [
      el("p", { text: p.milestones[i] }),
      el("span", { class: "k-kicker", text: "Attach a piece from the Practice Log" }), list]),
      foot: [el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "cr.attach-new", text: "Save new work", onclick: function () {
          d.close(); KOS.show("creatives", { page: "add", id: "project." + uid + "." + i }); } })] });
  }
  KOS.crProject = projectView;

  /* ---------------- settings (31b) ---------------- */
  function settingsPage(main, sp) {
    var p = CR().prefs(sp.id);
    var days = el("div", { class: "k-cr-days", role: "group", "aria-label": "Your days" }, DAYN.map(function (d, i) {
      return el("button", { type: "button", class: "k-cr-day", "data-ui": "cr.day", "aria-pressed": String(p.days[i]), "aria-label": d, text: d.charAt(0),
        onclick: function () { var next = p.days.slice(); next[i] = !next[i]; if (!next.some(Boolean)) { KOS.ui.toast("Keep at least one day.", true); announce("Keep at least one day"); return; } CR().setPrefs({ days: next }, sp.id); KOS.rerender(); } });
    }));
    var mins = el("div", { class: "k-seg", role: "group", "aria-label": "Minutes a day" }, [10, 20, 30].map(function (m) {
      return el("button", { type: "button", class: "k-seg-item", "aria-pressed": String(p.minutes === m), text: m + " min", onclick: function () { CR().setPrefs({ minutes: m }, sp.id); KOS.rerender(); } });
    }));
    var pause = el("input", { type: "checkbox", class: "k-box", "data-ui": "cr.exam-pause" });
    pause.checked = p.examPause;
    pause.onchange = function () { CR().setPrefs({ examPause: pause.checked }); };
    var strip = el("input", { type: "checkbox", class: "k-box", "data-ui": "cr.report-strip" });
    strip.checked = p.reportStrip;
    strip.onchange = function () { CR().setPrefs({ reportStrip: strip.checked }); };
    main.appendChild(el("section", { class: "k-card k-cr-settings", "data-ui": "cr.settings" }, [
      el("div", { class: "k-cr-setrow" }, [el("div", {}, [el("b", { text: "Your days" }), el("p", { class: "k-muted", text: sp.name + "'s Daily Creative shows on these days." })]), days]),
      el("div", { class: "k-cr-setrow" }, [el("div", {}, [el("b", { text: "Minutes" }), el("p", { class: "k-muted", text: "How long a day's study in " + sp.name + " runs." })]), mins]),
      el("label", { class: "k-cr-setrow" }, [el("div", {}, [el("b", { text: "Pause in Exam Season" }), el("p", { class: "k-muted", text: "All three spaces rest while a real exam is close." })]), pause]),
      el("label", { class: "k-cr-setrow" }, [el("div", {}, [el("b", { text: "Portfolio in month reports" }), el("p", { class: "k-muted", text: "All three spaces: pieces promoted that month. The Practice Log never appears." })]), strip])
    ]));
  }
})();

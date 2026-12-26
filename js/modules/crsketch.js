/* Kurenai OS — modules/crsketch.js (KOS.crSketch)
   Art's sketchbook, two pages:
     #/creatives/art/sketchbook        every page drawn, and "New sketch" (…/new, …/ref-<kind>-<seed>
                                       to draw a reference, …/<ink doc> to carry one on)
     #/creatives/art/sketch/<lesson>.<study>   a lesson's study (docs/creatives-plan.md §9, 31f–31h)
   A study is an Art micro-study drawn on the ink engine. One page (KOS.inkPad.mount, prefix "sketch", so the
   ink lives in kurenai-os-ink and an earlier attempt stays a link), and beside it the study's brief,
   its timer, Momentum and a reference: the lesson's step pictures, and for a study with `ref` a
   drawing from the generator (KOS.crRefs). "Save to Practice Log" saves the page as a picture on
   this device (KOS.creatives.addWork, invariant 156) and opens its check.

   MOMENTUM (plan §5): for a study that offers it, a per-device switch (state.ui.creatives.momentum)
   chosen before the first stroke: no undo and no eraser, every line committed, the piece marked
   Momentum. The timer only counts down and says "Time"; it never stops the page. Drawing the page
   writes nothing to the state document; only Save does.                                        */
(function () {
  "use strict";
  var el = KOS.ui.el, SID = "creatives", NS = "http://www.w3.org/2000/svg";
  function CR() { return KOS.creatives; }
  function announce(m) { if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce(m); }
  function svg(tag, attrs) { var n = document.createElementNS(NS, tag); Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); }); return n; }

  /* a generated reference as a drawing (the form and its far edges; no construction) */
  function refSvg(kind, seed) {
    var out = KOS.crRefs.build(kind, seed), box = svg("svg", { viewBox: "0 0 " + out.w + " " + out.h, role: "img", "aria-label": "A generated reference to copy" });
    out.items.forEach(function (it) { if (it.d && it.role !== "cons") box.appendChild(svg("path", { d: it.d, class: "k-sv-edge k-crg k-crg-" + it.role })); });
    return box;
  }
  KOS.crRefSvg = refSvg;
  function anySeed() { return 1 + Math.floor(Math.random() * 99999); }
  function refFigure(kind, seed, onSeed) {
    seed = seed || anySeed();
    var fig = el("figure", { class: "k-crs-ref", "data-ui": "cr.sketch-ref" });
    function draw() {
      fig.innerHTML = "";
      fig.appendChild(refSvg(kind, seed));
      fig.appendChild(el("figcaption", {}, [el("span", { class: "k-muted", text: "Seed " + seed }),
        el("button", { type: "button", class: "k-link", "data-ui": "cr.sketch-ref-next", text: "Another", onclick: function () { seed = anySeed(); draw(); if (onSeed) onSeed(seed); } })]));
    }
    draw();
    return fig;
  }

  /* the lesson's steps to look at while drawing: with their pictures when all are in, else in words */
  function stepStrip(L) {
    var c = CR().content(L.id), block = null;
    (c && c.pages || []).forEach(function (pg) { pg.blocks.forEach(function (b) { if (b.steps && b.art && !block) block = b; }); });
    if (!block || !KOS.crArt) return null;
    var pics = block.steps.map(function (t, i) { return KOS.crArt("cr.step." + block.art + "." + (i + 1), "Step " + (i + 1) + ": " + t, "k-crs-step"); });
    if (!pics.every(Boolean)) pics = pics.map(function () { return null; });
    return el("ol", { class: "k-crs-steps", "data-ui": "cr.sketch-steps", "aria-label": "The lesson's steps" }, pics.map(function (img, i) {
      return el("li", {}, [img, el("small", { text: (i + 1) + " · " + block.steps[i] })].filter(Boolean));
    }));
  }

  /* what a sketch is for is in its key, sketch:<uid>:<free | A1.1.a>, and what became of it in its
     `meta` ({logged, work, ref}): those are what reach another device (js/core/inksync.js), where
     the doc's own `item` and `logged` do not. A page saved before `meta` still has them here. */
  function isSketch(d) { return /^sketch:[^:]+:/.test(d.key); }
  function forWhat(d) { return d.key.split(":").slice(2).join(":"); }
  function kept(d) { return Object.assign({}, d.logged ? { logged: d.logged, work: d.work } : null, d.ref ? { ref: d.ref } : null, d.meta); }
  /* saved, and its piece still in the Practice Log */
  function inLog(d) { var k = kept(d); return !!(k.logged && k.work && CR().work(k.work)); }

  /* a countdown the learner starts; "Time" never stops the page */
  function timer(mins) {
    var clock = el("span", { class: "k-mono k-crs-clock", "aria-hidden": "true", text: mins + ":00" }), t = null;
    var go = el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "cr.sketch-timer", text: "Start the timer", onclick: function () {
      if (t) return;
      var end = Date.now() + mins * 60000; go.disabled = true;
      (function tick() {
        var left = Math.max(0, end - Date.now()), m = Math.floor(left / 60000), sec = Math.floor(left % 60000 / 1000);
        clock.textContent = m + ":" + String(sec).padStart(2, "0");
        if (!left) { clock.textContent = "Time"; announce("Time."); return; }
        if (!clock.isConnected) return;
        t = setTimeout(tick, 1000);
      })();
      announce(mins + " minutes, starting now.");
    } });
    return el("div", { class: "k-crs-row" }, [clock, go]);
  }

  /* `resume`: the page to carry on, opened from the Sketchbook; else the newest one never saved */
  function page(main, key, resume) {
    var bits = String(key || "").split("."), lid = bits.slice(0, 2).join("."), sid = bits[2] || null;
    var L = CR().lesson(lid), s = L ? CR().study(lid, sid) : null;
    if (!s || s.tool !== "sketch") { main.appendChild(KOS.ui.emptyState({ mark: "絵", title: "No sketch study here", body: "A sketch study opens from its lesson's Micro-studies tab." })); return; }
    var ui = CR().ui ? (KOS.store.state.ui.creatives || {}) : {};
    var momentum = !!(s.momentum && ui.momentum);
    /* a shading study (`light`) is always dark ink on light paper: on a dark theme's paper every
       mark would make the page LIGHTER, the opposite of a pencil and of the picture that is saved */
    var stage = el("div", { class: "k-crs-stage", "data-ui": "cr.sketch", "data-theme": s.light ? "atelier-dawn" : null });
    var pad = null, saved = false, item = "sketch:" + lid + "." + sid;
    var saveBtn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "cr.sketch-save", text: "Save to Practice Log", disabled: "" });
    var momBox = null;
    function unsavedKey() {
      if (!KOS.ink || !KOS.ink.allDocs) return null;
      var hit = KOS.ink.allDocs().filter(function (d) {
        return isSketch(d) && forWhat(d) === lid + "." + sid && !kept(d).logged && (d.pages || []).some(function (id) { return (d.inked || {})[id]; });
      }).sort(function (a, b) { return (b.at || 0) - (a.at || 0); })[0];
      return hit ? hit.key : null;
    }
    function mount() {
      if (pad) pad.destroy();
      stage.innerHTML = "";
      pad = KOS.inkPad.mount(stage, { kind: "page", prefix: "sketch", item: item, title: s.t, q: lid + "." + sid, paper: "blank",
        resume: resume || unsavedKey(), tools: momentum ? ["pen"] : ["pen", "eraser", "lasso"], image: false, momentum: momentum });
      pad.onInk(function () { saveBtn.disabled = false; if (momBox) momBox.disabled = true; });
    }
    saveBtn.onclick = function () {
      if (saved || !pad || !pad.hasInk()) return;
      saved = true; saveBtn.disabled = true; saveBtn.textContent = "Saving…";
      pad.image(function (b64, url) {
        CR().addWork({ lesson: lid, study: sid, kind: "image", track: "art", title: lid + "·" + sid + " " + s.t + (momentum ? " · Momentum" : ""), momentum: momentum }, { dataUrl: url }, function (wid) {
          if (pad.logged) pad.logged({ work: wid, meta: { logged: Date.now(), work: wid } });
          announce("Saved to your Practice Log.");
          KOS.show("creatives", { page: "check", id: wid });
        });
      });
    };

    var timerRow = s.timer ? timer(s.timer) : null;
    if (s.momentum) {
      momBox = el("input", { type: "checkbox", class: "k-box", "data-ui": "cr.sketch-momentum" });
      momBox.checked = momentum;
      momBox.onchange = function () {
        momentum = momBox.checked;
        var u = CR().ui(); u.momentum = momentum; KOS.store.save();
        mount();
        announce(momentum ? "Momentum: no undo and no eraser." : "Momentum off.");
      };
    }
    var u = CR().unit(L.unit), T = CR().track(u.track);
    var tip = KOS.crTip ? KOS.crTip(lid, sid) : null;
    var compact = typeof window !== "undefined" && window.innerWidth <= 1080;
    var refEl = s.ref && KOS.crRefs ? el("section", { class: "k-card k-crs-refcard" }, [el("span", { class: "k-kicker", text: "Copy this" }), refFigure(s.ref)]) : null;
    var st = stepStrip(L);
    var stepsEl = st ? el("section", { class: "k-card k-crs-refcard" }, [el("span", { class: "k-kicker", text: "The steps" }), st]) : null;
    var briefDetails = el("details", { class: "k-crs-fold", "data-ui": "cr.sketch-brief", open: compact ? null : "" }, [
      el("summary", { class: "k-link k-crs-fold-sum", text: "Brief & reference" }),
      el("div", { class: "k-crs-fold-body" }, [
        el("dl", { class: "k-cr-study-dl" }, [
          el("div", {}, [el("dt", { text: "Given" }), el("dd", { text: s.give })]),
          el("div", {}, [el("dt", { text: "Your one variable" }), el("dd", { text: s.vary })])
        ]),
        tip,
        refEl,
        stepsEl
      ].filter(Boolean))
    ]);
    var side = el("aside", { class: "k-crs-side", "aria-label": "The study" }, [
      el("section", { class: "k-card k-crs-brief" }, [
        el("span", { class: "k-kicker", text: T.name + " " + u.n + " · " + L.id + "·" + s.id + " · ≈ " + s.min + " min" }),
        el("h2", { class: "k-crs-t", text: s.t }),
        el("div", { class: "k-crs-bar", "data-ui": "cr.sketch-bar" }, [
          timerRow,
          momBox ? el("label", { class: "k-crs-mom" }, [momBox, el("span", {}, [el("b", { text: "Momentum" }), el("small", { class: "k-muted", text: "No undo, no eraser: every line counts. Choose before you start." })])]) : null,
          el("div", { class: "k-cr-daily-go" }, [saveBtn,
            el("button", { type: "button", class: "k-btn", text: "Back to the lesson", onclick: function () { KOS.show("ref", { subject: SID, ref: lid }); } })])
        ].filter(Boolean)),
        briefDetails
      ].filter(Boolean))
    ]);
    main.appendChild(el("div", { class: "k-crs" }, [stage, side]));
    mount();
  }

  /* ================= the Sketchbook: every page drawn, and a free one ================= */
  /* the ink pages of this space that hold ink, newest first: a study's (sketch:<lesson>.<study>)
     and free ones (sketch:free) */
  function sketches() {
    return KOS.ink.allDocs().filter(function (d) { return isSketch(d) && KOS.ink.written(d.key); })
      .sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
  }
  function unsaved() { return sketches().filter(function (d) { return !inLog(d); }); }
  function dayOf(ts) { return new Date(ts).toLocaleDateString(undefined, { day: "numeric", month: "short" }); }
  function go(id) { KOS.show("creatives", { space: "art", page: "sketchbook", id: id }); }
  function book(main, id) {
    if (!id) return gallery(main);
    if (id === "new" || /^ref-/.test(id)) return free(main, null, id);
    var live = KOS.view ? KOS.view.token() : function () { return true; };
    KOS.ink.ready(function () {
      if (!live()) return;
      var d = KOS.ink.doc(id);
      var what = d && isSketch(d) ? forWhat(d) : null;
      if (what && what !== "free" && CR().study(what.split(".").slice(0, 2).join("."), what.split(".")[2])) return page(main, what, d.key);
      if (d) return free(main, d, kept(d).ref || null);
      main.appendChild(KOS.ui.emptyState({ mark: "絵", title: "This sketch is not on this device",
        action: el("button", { type: "button", class: "k-btn", text: "Sketchbook", onclick: function () { go(null); } }) }));
    });
  }
  function newBtn(primary) { return el("button", { type: "button", class: "k-btn" + (primary ? " k-btn--primary" : ""), "data-intent": primary ? "primary" : null, "data-ui": "cr.sketch-new", text: "New sketch", onclick: function () { go("new"); } }); }
  function gallery(main) {
    var live = KOS.view ? KOS.view.token() : function () { return true; }, BATCH = 24, shown = 0;
    var host = el("div", { "data-ui": "cr.sketchbook" });
    main.appendChild(host);
    KOS.ink.ready(function () {
      if (!live()) return;
      var all = sketches();
      if (!all.length) {
        host.appendChild(KOS.ui.emptyState({ mark: "絵", title: "No sketches yet", body: "Draw anything here. A lesson's sketch studies land here too.",
          action: el("div", { class: "k-cr-daily-go" }, [newBtn(true), el("button", { type: "button", class: "k-btn", text: "Find a reference", onclick: function () { KOS.show("creatives", { space: "art", page: "refs" }); } })]) }));
        return;
      }
      var open = unsaved().length;
      var grid = el("div", { class: "k-cr-portgrid" });
      host.appendChild(el("div", { class: "k-cr-write-top" }, [newBtn(true), el("p", { class: "k-muted", text: all.length + (all.length === 1 ? " sketch" : " sketches") + (open ? " · " + open + " not saved to the Practice Log" : "") })]));
      host.appendChild(grid);
      (function more() {
        var old = host.querySelector("[data-ui~='cr.sketch-more']"); if (old) old.remove();
        all.slice(shown, shown + BATCH).forEach(function (d) { grid.appendChild(tile(d, live)); });
        shown = Math.min(all.length, shown + BATCH);
        if (shown < all.length) host.appendChild(el("button", { type: "button", class: "k-btn k-cr-logmore", "data-ui": "cr.sketch-more", text: "Show more · " + shown + " of " + all.length, onclick: more }));
      })();
    });
  }
  function tile(d, live) {
    var key = forWhat(d), saved = inLog(d), study = key !== "free" ? CR().study(key.split(".").slice(0, 2).join("."), key.split(".")[2]) : null;
    var work = saved ? CR().work(kept(d).work) : null, name = (work && work.title) || d.title || "Sketch";
    var thumb = el("div", { class: "k-cr-thumb k-crs-thumb", "aria-hidden": "true" }, [el("span", { lang: "ja", text: "絵" })]);
    KOS.ink.listPages(d.key, function (err, pages) {
      var pg = !err && (pages || []).filter(function (p) { return p.items && p.items.length; })[0];
      if (!pg || !live()) return;
      KOS.inkExport.pageCanvas(pg, { px: 360 }, function (c) {
        if (!live()) return;
        thumb.innerHTML = "";
        thumb.appendChild(el("img", { src: c.toDataURL("image/jpeg", 0.8), alt: "" }));
      });
    });
    return el("button", { type: "button", class: "k-card k-cr-piece", "data-ui": "cr.sketch-tile", "data-state": saved ? null : "open",
      onclick: function () {
        if (work && KOS.crOpenWork) KOS.crOpenWork(work.id);
        else go(d.key);
      } }, [thumb, el("b", { text: name }),
      el("small", { class: "k-muted", text: [study ? key.split(".").slice(0, 2).join(".") + "·" + key.split(".")[2] : null, dayOf(d.at), saved ? "saved" : "not saved yet"].filter(Boolean).join(" · ") })]);
  }
  /* a free page: nothing to answer, a reference or a timer if you want one */
  function free(main, doc, ref) {
    var m = /^ref-([a-z]+)-(\d+)$/.exec(ref || ""), kinds = KOS.crRefs.KINDS, r = m && kinds.some(function (k) { return k.id === m[1]; }) ? { kind: m[1], seed: +m[2] } : null;
    var stage = el("div", { class: "k-crs-stage", "data-ui": "cr.sketch" }), pad = null, saved = !!(doc && inLog(doc));
    var title = el("input", { class: "k-input", "data-ui": "cr.sketch-title", "aria-label": "Title", placeholder: "Untitled sketch", maxlength: "120", value: doc && doc.title !== "Sketch" ? doc.title || "" : "" });
    function name() { return title.value.trim() || "Sketch"; }
    /* what the page needs to be carried on: written with the ink, so an empty page leaves nothing */
    function keep() { if (pad && pad.hasInk()) {
      var now = KOS.ink.doc(pad.key), m0 = Object.assign({}, now ? kept(now) : null);
      if (r) m0.ref = "ref-" + r.kind + "-" + r.seed; else delete m0.ref;
      KOS.ink.setDocMeta(pad.key, { item: "sketch:free", title: name(), ref: null, meta: Object.keys(m0).length ? m0 : null });
    } }
    title.onchange = keep;
    var saveBtn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "cr.sketch-save", text: "Save to Practice Log", disabled: saved ? null : "" });
    /* saved once: the page keeps its ink and leads to its piece */
    if (saved) saveBtn.textContent = "Open the saved piece";
    saveBtn.onclick = function () {
      if (doc && inLog(doc)) { KOS.show("creatives", { space: "art", page: "log", id: kept(doc).work }); return; }
      if (saved || !pad || !pad.hasInk()) return;
      saved = true; saveBtn.disabled = true; saveBtn.textContent = "Saving…";
      pad.image(function (b64, url) {
        CR().addWork({ kind: "image", track: "art", title: name() }, { dataUrl: url }, function (wid) {
          if (!wid) { saved = false; saveBtn.disabled = false; saveBtn.textContent = "Save to Practice Log"; KOS.ui.toast("Could not save.", true); return; }
          var at = Date.now(); KOS.ink.setDocMeta(pad.key, { item: "sketch:free", title: name(), ref: null, logged: at, work: wid, meta: { logged: at, work: wid } });
          KOS.ui.toast("Saved to your Practice Log.");
          KOS.show("creatives", { space: "art", page: "log", id: wid });
        });
      });
    };
    var delBtn = el("button", { type: "button", class: "k-btn", "data-ui": "cr.sketch-del", text: "Delete", hidden: doc ? null : "", onclick: function () {
      KOS.ui.confirm({ title: "Delete this sketch?", body: "The page and its ink go. Anything already saved to the Practice Log stays.", confirmLabel: "Delete", danger: true }, function () {
        KOS.ink.deleteDoc(pad.key, function () { go(null); announce("Sketch deleted."); });
      });
    } });
    var refHost = el("div", { class: "k-crs-fold-body" });
    var seg = el("div", { class: "k-seg k-seg--grid", role: "group", "aria-label": "Reference" }, [["", "None"]].concat(kinds.map(function (k) { return [k.id, k.t]; })).map(function (k) {
      return el("button", { type: "button", class: "k-seg-item", "data-ui": "cr.sketch-refkind", "aria-pressed": String((r ? r.kind : "") === k[0]), text: k[1], onclick: function () {
        r = k[0] ? { kind: k[0], seed: anySeed() } : null;
        [].forEach.call(seg.children, function (b) { b.setAttribute("aria-pressed", String(b === this)); }, this);
        paintRef(); keep();
      } });
    }));
    function paintRef() { refHost.innerHTML = ""; if (r) refHost.appendChild(refFigure(r.kind, r.seed, function (n) { r.seed = n; keep(); })); }
    paintRef();
    var clockHost = el("div");
    var mins = el("select", { class: "k-pill-select", "data-ui": "cr.sketch-mins", "aria-label": "Timer" }, [["", "No timer"], ["2", "2 min"], ["5", "5 min"], ["10", "10 min"], ["20", "20 min"]].map(function (o) { return el("option", { value: o[0], text: o[1] }); }));
    mins.onchange = function () { clockHost.innerHTML = ""; if (mins.value) clockHost.appendChild(timer(+mins.value)); };
    main.appendChild(el("div", { class: "k-crs k-crs--free" }, [stage, el("aside", { class: "k-crs-side", "aria-label": "This sketch" }, [
      el("section", { class: "k-card k-crs-brief" }, [
        el("label", { class: "k-cr-field" }, [el("span", { text: "Title" }), title]),
        el("div", { class: "k-crs-bar", "data-ui": "cr.sketch-bar" }, [
          el("div", { class: "k-crs-row" }, [mins, clockHost]),
          el("div", { class: "k-cr-daily-go" }, [saveBtn, delBtn, el("button", { type: "button", class: "k-btn", text: "Sketchbook", onclick: function () { go(null); } })])
        ])
      ]),
      el("section", { class: "k-card k-crs-refcard" }, [el("span", { class: "k-kicker", text: "Reference" }), seg, refHost])
    ])]));
    pad = KOS.inkPad.mount(stage, { kind: "page", prefix: "sketch", item: "sketch:free", title: name(), q: "free", paper: "blank",
      resume: doc ? doc.key : null, tools: ["pen", "eraser", "lasso"], image: false });
    pad.onInk(function () {
      saveBtn.disabled = false; delBtn.hidden = false;
      if (doc) return;
      keep();
      /* from the first stroke the page has its own address, so a redraw, Back or a reload carries it on */
      if (KOS.router && KOS.router.replaceArg) KOS.router.replaceArg("creatives", { space: "art", page: "sketchbook", id: pad.key });
    });
  }

  KOS.crSketch = { page: page, book: book, sketches: sketches, unsaved: unsaved };
})();

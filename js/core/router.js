/* Kurenai OS — core/router.js
   Real browser history (audit G-03 / U-06), invariants 64–65.

   Hash routes (file:// and a host with no rewrites); the browser owns the
   one stack; a redraw (`_nav`) never pushes; richer args are held against
   their history index; modal state is never encoded. */
(function () {
  "use strict";
  window.KOS = window.KOS || {};

  /* ---- the route table ----
     Everything not listed here is `#/<viewId>` with no argument. Only the
     views whose argument is part of the page's IDENTITY appear. */
  var ENCODE = {
    ref: function (a) { return a && a.subject && a.ref ? [a.subject, a.ref] : null; },
    subject: function (a) { return typeof a === "string" && a ? [a] : null; },
    governor: function (a) { return typeof a === "string" && a ? [a] : null; },
    /* Code's own pages (roadmap 5.3): `#/code/map`, `#/code/task/<id>`,
       `#/code/retrieval[/<card>]`, `#/code/skills`, `#/code/settings`,
       `#/code/track/<id>` */
    code: function (a) { return a && a.page ? [a.page].concat(a.id ? [a.id] : []) : null; },
    /* Japanese's own pages (roadmap 5.5): `#/japanese/path`, `#/japanese/kana`, `#/japanese/session/<kind>` … */
    japanese: function (a) { return a && a.page ? [a.page].concat(a.id ? [a.id] : []) : null; },
    /* Creatives' three spaces (invariant 156a): `#/creatives/art` is a desk, `#/creatives/writing/write/<doc>` a page */
    creatives: function (a) {
      a = KOS.creatives.place(a);
      return [a.space].concat(a.page ? [a.page] : [], a.page && a.id ? [a.id] : []);
    },
    /* Mind's own pages (roadmap 5.9): `#/mind/path`, `#/mind/journal`, `#/mind/positions`, `#/mind/daily`, `#/mind/bayes[/<case>]`, `#/mind/memory[/<lab>]` */
    mind: function (a) { return a && a.page ? [a.page].concat(a.id ? [a.id] : []) : null; },
    sims: function (a) { return typeof a === "string" && a ? [a] : null; },
    assistant: function (a) { return a && typeof a.tab === "string" && a.tab ? [a.tab] : null; },
    /* the guide section being read (`#/help/productivity`), and the one
       entry open in it (`#/help/productivity/pacing`) */
    help: function (a) {
      if (typeof a === "string" && a) return [a];
      return a && a.section ? (a.entry ? [a.section, a.entry] : [a.section]) : null;
    },
    /* Pacing has two identities and they are mutually exclusive: a WEEK
       (`#/pacing/2026-12-14` — a link to "the week of the mocks" has to
       survive being sent, bookmarked and reopened) or a whole-term tab
       (`#/pacing/braid`, which spans every week and so carries none). They
       never collide because a week is always an ISO date. */
    /* a saved report (`#/reports/week/2026-10-05`) and its full overview
       (`#/reports/week/2026-10-05/collection`); the page itself is bare */
    reports: function (a) {
      if (a && !a.start && a.period && a.period !== "week") return [a.period];
      if (!a || !a.start) return null;
      return [a.period || "week", a.start].concat(a.section ? [a.section] : []);
    },
    pacing: function (a) {
      if (typeof a === "string" && a) return [a];
      if (!a) return null;
      if (a.tab && a.tab !== "week") return [a.tab];
      return a.wb ? [a.wb] : null;
    },
    errorlog: function (a) {
      if (!a) return null;
      if (a === "drill" || a.mode === "drill") return ["drill"].concat(a.subject ? [a.subject] : [], a.topicRef ? [a.topicRef] : []);
      if (typeof a === "string") return [a];
      if (a.subject) return a.topicRef ? [a.subject, a.topicRef] : [a.subject];
      return null;
    },
    /* the Exams hub (roadmap 5.8, frame 29a): a hub tab (`#/exams/plan`,
       `#/exams/practice/analytics`, `#/exams/timetable/load`), one
       assessment (`#/exams/<id>`, `#/exams/<id>/room`) or one attempt
       (`#/exams/attempt/<uid>`, its marks `#/exams/attempt/<uid>/marks`);
       bare `#/exams` is the landing (Season while exam season is on) */
    exams: function (a) {
      if (!a) return null;
      if (typeof a === "string") return [a];
      if (a.attempt) return ["attempt", a.attempt].concat(a.page ? [a.page] : []);
      if (a.id) return [a.id].concat(a.tab && a.tab !== "overview" ? [a.tab] : [], a.tab && a.sub != null ? [String(a.sub)] : []);
      if (a.tab) return [a.tab].concat(a.sub ? [a.sub] : []);
      return null;
    },
    /* Routines (roadmap 5.10): a tab (`#/routines/history`; Today is bare)
       or a routine's editor (`#/routines/edit/<id>`, `…/edit/new`) */
    routines: function (a) {
      if (a && a.edit) return ["edit", String(a.edit)];
      /* a notice's target (audit SH-30): a review to open, a routine to
         show — so a closed app's tap lands on it too */
      if (a && a.review) return ["review", String(a.review)];
      if (a && a.routine) return ["routine", String(a.routine)];
      return typeof a === "string" && a && a !== "today" ? [a] : null;
    },
    /* the Wall (AG-03, AX-24): a tab (`#/achievements/titles`; Sets is
       bare) or one set, opened on a badge (`#/achievements/set/<set>/<badge>`) */
    achievements: function (a) { return typeof a === "string" && a && a !== "sets" ? a.split("/").filter(Boolean) : null; },
    /* SH-37: one assignment (`#/assignments/12`), one reminder
       (`#/reminders/7`), a review run (`#/review/due/<run>`) or Card stats
       (`#/review/stats`) — what a reload, a bookmark or the Home Screen
       app's relaunch must find again */
    assignments: function (a) { return a && typeof a === "object" && a.id != null ? [String(a.id)] : null; },
    reminders: function (a) { return a && typeof a === "object" && a.id != null ? [String(a.id)] : null; },
    review: function (a) {
      if (!a || typeof a !== "object") return null;
      if (a.tab === "stats") return ["stats"];
      return a.run ? ["due", String(a.run)] : null;
    },
    /* Money's views (`#/money/transactions`; Overview is bare) */
    money: function (a) {
      if (typeof a !== "string" || !a || a === "overview") return null;
      return a.indexOf("merchant:") === 0 ? ["merchant", a.slice(9)] : [a];   // a merchant's page (39f)
    },
    /* Goals: a tab (`#/goals/week`) or one goal (`#/goals/12`) */
    goals: function (a) {
      if (a && a.id != null) return [String(a.id)];
      return typeof a === "string" && a && a !== "all" ? [a] : null;
    }
  };
  var EXAM_TABS = { timetable: 1, readiness: 1, plan: 1, practice: 1, guide: 1, season: 1, results: 1, past: 1, library: 1, load: 1 };
  var DECODE = {
    ref: function (p) {
      if (p.length < 2) return null;
      /* a bookmark or history entry from before a ref rename (S7.3 → M7.3)
         opens the topic under its new name */
      var ref = p.slice(1).join("/"), moved = KOS.store && KOS.store.renamedRef ? KOS.store.renamedRef(p[0], ref) : null;
      return { subject: p[0], ref: moved || ref };
    },
    subject: function (p) { return p[0] || null; },
    governor: function (p) { return p[0] || null; },
    code: function (p) { return p[0] ? { page: p[0], id: p[1] || null } : null; },
    japanese: function (p) { return p[0] ? { page: p[0], id: p[1] || null } : null; },
    /* an address from before the spaces (`#/creatives/write/<doc>`) carries no space: place() finds it */
    creatives: function (p) {
      /* by the slug alone: "write" is both a space's id and the Writing Desk's old address */
      var sp = (KOS.crSpaces || []).filter(function (s) { return s.slug === p[0]; })[0];
      return KOS.creatives.place(sp ? { space: sp.slug, page: p[1], id: p[2] } : { page: p[0], id: p[1] });
    },
    mind: function (p) { return p[0] ? { page: p[0], id: p[1] || null } : null; },
    sims: function (p) { return p[0] || null; },
    money: function (p) { return p[0] === "merchant" && p[1] ? "merchant:" + p[1] : p[0] || null; },
    achievements: function (p) { return p.length ? p.join("/") : null; },
    assignments: function (p) { return p[0] ? { id: /^\d+$/.test(p[0]) ? Number(p[0]) : p[0] } : null; },
    reminders: function (p) { return p[0] ? { id: /^\d+$/.test(p[0]) ? Number(p[0]) : p[0], section: "all" } : null; },
    review: function (p) {
      if (p[0] === "stats") return { tab: "stats" };
      return p[0] === "due" && p[1] ? { tab: "due", run: p[1] } : null;
    },
    routines: function (p) {
      if (p[0] === "edit") return { edit: p[1] || "new" };
      if (p[0] === "review" && p[1]) return { review: p[1] };
      if (p[0] === "routine" && p[1]) return { routine: p[1] };
      return p[0] || null;
    },
    exams: function (p) {
      if (!p[0]) return null;
      if (p[0] === "attempt") return p[1] ? { attempt: p[1], page: p[2] || null } : null;
      if (EXAM_TABS[p[0]]) return p[1] ? { tab: p[0], sub: p[1] } : p[0];
      return p[1] ? (p[2] ? { id: p[0], tab: p[1], sub: p[2] } : { id: p[0], tab: p[1] }) : p[0];
    },
    goals: function (p) { return !p[0] ? null : /^\d+$/.test(p[0]) ? { id: Number(p[0]) } : p[0]; },
    assistant: function (p) { return p[0] ? { tab: p[0] } : null; },
    help: function (p) { return p[1] ? { section: p[0], entry: p[1] } : p[0] || null; },
    reports: function (p) {
      if (p[0] && !p[1] && /^(week|month|term|year)$/.test(p[0])) return { period: p[0] };
      if (!p[0] || !/^\d{4}-\d{2}-\d{2}$/.test(p[1] || "")) return null;
      return { period: p[0], start: p[1], section: p[2] || null };
    },
    pacing: function (p) {
      if (!p[0]) return null;
      return /^\d{4}-\d{2}-\d{2}$/.test(p[0]) ? { wb: p[0], tab: "week" } : { tab: p[0] };
    },
    errorlog: function (p) {
      if (!p[0]) return null;
      if (p[0] === "drill") return { mode: "drill", subject: p[1] || null, topicRef: p.slice(2).join("/") || null };
      return { subject: p[0], topicRef: p.slice(1).join("/") || null };
    }
  };

  /* Creatives' desk is a space's own page: every address of it is `#/creatives/<space>` */
  function resolve(viewId, arg) {
    viewId = moved(viewId);
    if (viewId === "subject" && arg === "creatives" && KOS.crSpaces) { viewId = "creatives"; arg = null; }
    return { viewId: viewId, arg: viewId === "creatives" && KOS.creatives ? KOS.creatives.place(arg) : arg };
  }
  function routeFor(viewId, arg) {
    var at = resolve(viewId, arg);
    viewId = at.viewId; arg = at.arg;
    var enc = ENCODE[viewId];
    var parts = enc ? enc(arg) : null;
    return "#/" + [viewId].concat(parts || []).map(encodeURIComponent).join("/");
  }

  /* A hash back into (viewId, arg). Returns null for anything this build
     cannot render — an unknown view id, a subject that is not one of the
     three, a `ref` route missing half its identity. The caller falls back
     to Home rather than rendering a broken page. */
  /* routes that moved (27a): the Planner is the Wishlist, Habits Routines
     (5.10); KOS.show maps them too (CARBON-SWEEP2-2) */
  function moved(v) { return v === "planner" ? "wishlist" : v === "tasks" ? "routines" : v; }
  function parse(hash) {
    var raw = String(hash || "").replace(/^#\/?/, "");
    if (!raw) return null;
    var parts = raw.split("/").filter(function (s) { return s !== ""; }).map(function (s) {
      try { return decodeURIComponent(s); } catch (e) { return s; }
    });
    if (!parts.length) return null;
    var viewId = moved(parts[0]);
    if (!KOS.views[viewId]) return null;
    var dec = DECODE[viewId];
    var arg;
    if (dec) {
      arg = dec(parts.slice(1));
      if (arg === null) arg = undefined;
    }
    if ((viewId === "subject" || viewId === "ref") && arg) {
      var sid = viewId === "subject" ? arg : arg.subject;
      if (!window.KOS_DATA || !window.KOS_DATA[sid]) return null;
    }
    if (viewId === "ref" && !arg) return null;      /* a ref without identity is not a page */
    return resolve(viewId, arg);
  }

  /* ---- history bookkeeping: each entry we make carries our own index;
     a cold deep link has nothing behind it ---- */
  var depth = 0, maxDepth = 0, booted = false;
  var argMemo = Object.create(null);               /* idx -> {route, arg} */
  var lastRendered = null;

  function pushEntry(route, arg) {
    depth += 1; maxDepth = depth;
    argMemo[depth] = { route: route, arg: arg };
    /* forward entries are gone the moment a fresh navigation happens */
    Object.keys(argMemo).forEach(function (k) { if (+k > depth) delete argMemo[k]; });
    try { history.pushState({ kos: 1, idx: depth }, "", route); }
    catch (e) { location.hash = route.replace(/^#/, ""); }
  }
  function replaceEntry(route, arg) {
    argMemo[depth] = { route: route, arg: arg };
    try { history.replaceState({ kos: 1, idx: depth }, "", route); }
    catch (e) { try { location.replace(route); } catch (e2) { /* file:// with no history API */ } }
  }

  /* SH-24: Back shows only in the installed app, which has no browser Back */
  var STANDALONE = !!((window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone);
  function updateArrows() {
    var b = document.getElementById("nav-back");
    if (b) { b.hidden = !STANDALONE; b.disabled = depth <= 0; if (!b.onclick) b.onclick = function () { KOS.back(); }; }
    var f = document.getElementById("nav-fwd");
    if (f) f.disabled = depth >= maxDepth;
  }

  /* ---- KOS.show, wrapped ----
     ui.js keeps rendering; the router only decides what happens to the URL
     and the history stack afterwards. Wrapping rather than editing keeps
     the rendering contract (rail state, subnav, scroll reset, menu close)
     in exactly one place. */
  var innerShow = KOS.show;
  var suspend = false;                             /* true while rendering a popstate */

  KOS.show = function (viewId, arg, opts) {
    opts = opts || {};
    var at = resolve(viewId, arg);
    viewId = at.viewId; arg = at.arg;
    /* SH-41: a view this build does not have is Home, as a typed URL is —
       never a blank page pushed into history */
    if (!KOS.views[viewId]) { viewId = "home"; arg = undefined; }
    /* W2: false = the page on screen holds unsaved work and the reader was
       asked first (KOS.view.guard); nothing was drawn and nothing moves */
    if (innerShow(viewId, arg, opts) === false) return false;
    var route = routeFor(viewId, arg);
    if (!suspend && booted) {
      if (opts._nav) {
        /* an in-place redraw or a history traversal: never a new entry.
           The URL is corrected only if the redraw genuinely changed route. */
        if (route !== lastRendered) replaceEntry(route, arg);
      } else if (route === lastRendered) {
        /* SH-23: the page already on screen, asked for again, is not a
           second history entry (Back then seemed to do nothing); only its
           remembered argument moves */
        replaceEntry(route, arg);
      } else {
        pushEntry(route, arg);
      }
    }
    lastRendered = route;
    updateArrows();
    syncTitle();
    /* A real navigation moves focus into the new page and names it; a
       redraw (`_nav` with no route change) must not disturb the reader.
       KOS.rerender passes _nav, so a cloud pull is silent by construction. */
    if (!opts._quiet && (!opts._nav || opts._route) && KOS.a11y) {
      /* a page still loading its content is named and focused once it is
         drawn, not as "Loading…" (js/core/lazy.js) */
      if (KOS.lazy && KOS.lazy.waiting && KOS.lazy.waiting()) KOS.lazy.afterDraw(function () { KOS.a11y.focusView(viewId); });
      else KOS.a11y.focusView(viewId);
    }
  };

  /* SH-15/AX-08: the title names the page (history, the app switcher);
     Focus puts its countdown before it (KOS.pageTitle) */
  var APP = "Kurenai OS";
  function syncTitle() {
    var main = document.getElementById("main"), t = "";
    var own = main && (main.querySelector("[data-phone-title-text]") || [].find.call(main.querySelectorAll("h1"), function (n) { return !n.closest("[data-ui~='shell.phone-title']") && n.textContent.trim(); }));
    if (own) t = own.textContent.replace(/\s+/g, " ").trim();
    /* no heading of its own, or one that is a date (Calendar's month, a
       Pacing week): the section's current page names it */
    /* Home's heading is a greeting, not a name */
    if (KOS.currentNav && (KOS.currentNav() || {}).viewId === "home") t = "";
    if (!t || /\b(19|20)\d\d\b/.test(t)) {
      var sub = document.querySelector("#subnav [aria-current='page']");
      t = sub ? (sub.getAttribute("aria-label") || sub.textContent).replace(/\s+/g, " ").trim() : "";
    }
    if (!t) { var r = document.querySelector("[data-ui~='shell.rail-item'][aria-current='page'] [data-ui~='shell.rail-label']"); t = r ? r.textContent.trim() : ""; }
    KOS.titleBase = t ? t + " — " + APP : APP;
    if (!document.documentElement.hasAttribute("data-focus")) document.title = KOS.titleBase;
  }
  KOS.pageTitle = function () { return KOS.titleBase || APP; };
  if (window.MutationObserver && document.getElementById("main")) {
    /* an observer batches its records already: no timer (smoke56 replays by settle) */
    new MutationObserver(syncTitle)
      .observe(document.getElementById("main"), { childList: true });
  }

  /* ---- the topbar arrows delegate to the browser ---- */
  KOS.back = function () { if (depth > 0) history.back(); };
  KOS.forward = function () { if (depth < maxDepth) history.forward(); };
  KOS.canBack = function () { return depth > 0; };
  KOS.canForward = function () { return depth < maxDepth; };

  function renderRoute(r, idx) {
    suspend = true;
    var arg = r.arg;
    /* prefer the remembered argument when this history entry is one of
       ours and still points at the same route — it carries the parts a URL
       deliberately does not (a Focus assignment link, a stats filter) */
    var memo = idx != null ? argMemo[idx] : null;
    var route = routeFor(r.viewId, r.arg);
    if (memo && memo.route === route && memo.arg !== undefined) arg = memo.arg;
    var shown;
    try {
      shown = KOS.show(r.viewId, arg, { _nav: true, _route: true });
    } catch (e) {
      suspend = false;
      home("A page could not be opened.");
      return true;
    }
    suspend = false;
    if (shown === false) return false;
    lastRendered = route;
    /* an address from before Creatives' spaces is written as the page's own */
    if (r.viewId === "creatives" && location.hash !== route) replaceEntry(route, arg);
    updateArrows();
    return true;
  }

  function home(why) {
    suspend = true;
    try { KOS.show("home", undefined, { _nav: true, _route: true }); } catch (e) { /* nothing left to do */ }
    suspend = false;
    lastRendered = "#/home";
    replaceEntry("#/home", undefined);
    updateArrows();
    if (why && KOS.ui) KOS.ui.toast(why, true);
  }

  /* SH-21: `#main` (the skip link) and any other in-page anchor is not a
     route. The address goes back to the page's own route and the target
     takes focus; nothing is navigated. */
  function inPageAnchor() {
    var h = String(location.hash || "");
    if (!h || h === "#" || h.charAt(1) === "/") return false;
    var target = null;
    try { target = document.getElementById(decodeURIComponent(h.slice(1))); } catch (e) { target = null; }
    if (lastRendered) replaceEntry(lastRendered, argMemo[depth] ? argMemo[depth].arg : undefined);
    if (target) { try { target.focus({ preventScroll: false }); } catch (e2) { try { target.focus(); } catch (e3) { /* not focusable */ } } }
    return true;
  }
  var skip = document.querySelector("[data-ui~='shell.skip-link']");
  if (skip) skip.addEventListener("click", function (e) {
    e.preventDefault();
    var m = document.getElementById("main");
    if (m) { try { m.focus(); } catch (e2) { /* jsdom */ } if (m.scrollIntoView) m.scrollIntoView(); }
  });

  function onPop(e) {
    if (booted && inPageAnchor()) return;
    var st = e && e.state;
    var idx = st && st.kos ? st.idx : null;
    var from = depth;
    if (idx != null) depth = idx;
    else {
      /* an entry we did not create (a manual hash edit, or the entry the
         page was loaded on) — treat it as the floor rather than guessing */
      depth = Math.max(0, Math.min(depth, maxDepth));
    }
    var r = parse(location.hash);
    if (!r) { home(); return; }
    if (routeFor(r.viewId, r.arg) === lastRendered && idx != null) { updateArrows(); return; }
    if (renderRoute(r, idx) === false) {
      /* the page holds unsaved work and asked (KOS.view.guard): the
         address returns to it. "Leave" then opens the page asked for as a
         fresh navigation. */
      depth = from;
      if (idx != null && idx !== from) { try { history.go(from - idx); } catch (e2) { /* file:// */ } }
      else if (lastRendered) replaceEntry(lastRendered, argMemo[from] ? argMemo[from].arg : undefined);
      updateArrows();
    }
  }

  window.addEventListener("popstate", onPop);
  /* hashchange is the belt to popstate's braces: a hand-edited address bar
     and the file:// fallback path above both arrive here and nowhere else */
  window.addEventListener("hashchange", function () {
    if (suspend) return;
    if (parse(location.hash) && routeFor(parse(location.hash).viewId, parse(location.hash).arg) === lastRendered) return;
    onPop({ state: history.state });
  });

  /* ---- boot ----
     A URL wins over the stored last view: a deep link, a bookmark, a
     refresh and a PWA launch all mean "open this". With no hash we keep
     the app's existing behaviour (restore where the user was) and stamp
     the resulting route onto the current entry so the first Back is
     already inside the app. */
  KOS.router = {
    /* CR-01: the page on screen keeps its place but its address drops what
       a deep link carried (a work's id once its dialog has opened and
       closed), so a redraw, Back or a reload does not open it again.
       Draws nothing and adds no history entry. */
    replaceArg: function (viewId, arg) {
      var cur = KOS.currentNav && KOS.currentNav();
      if (!cur || cur.viewId !== viewId) return false;
      if (viewId === "creatives") arg = KOS.creatives.place(Object.assign({ space: cur.arg && cur.arg.space }, arg));
      if (KOS.ui.setNavArg) KOS.ui.setNavArg(arg);
      var route = routeFor(viewId, arg);
      if (booted && !suspend) { replaceEntry(route, arg); lastRendered = route; }
      return true;
    },
    routeFor: routeFor,
    parse: parse,
    depth: function () { return depth; },
    maxDepth: function () { return maxDepth; },
    boot: function () {
      booted = true;
      var r = parse(location.hash);
      if (!r) {
        var ui = KOS.store.state.ui;
        var view = ui.view || "home";
        if (view === "ref") {
          var sid = ui.subject, ref = ui.lastRef && ui.lastRef[sid];
          r = sid && ref && window.KOS_DATA[sid] ? { viewId: "ref", arg: { subject: sid, ref: ref } } : { viewId: "home" };
        } else if (view === "subject") {
          r = { viewId: "subject", arg: ui.subject || "compsci" };
        } else if (KOS.views[view]) {
          r = { viewId: view };
        } else {
          r = { viewId: "home" };
        }
      }
      suspend = true;
      try { KOS.show(r.viewId, r.arg, { _nav: true, _route: true, _quiet: true }); }
      catch (e) { KOS.show("home", undefined, { _nav: true, _quiet: true }); r = { viewId: "home" }; }
      suspend = false;
      lastRendered = routeFor(r.viewId, r.arg);
      replaceEntry(lastRendered, r.arg);
      updateArrows();
    }
  };
})();

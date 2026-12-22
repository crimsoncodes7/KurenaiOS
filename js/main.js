/* Kurenai OS — main.js: wire the rail, boot to the last view. */
(function () {
  "use strict";
  document.querySelectorAll("[data-ui~='shell.rail-item']").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var landing = KOS.sectionLanding(btn.dataset.section);
      KOS.show(landing[0], landing[1]);
    });
  });

  /* the brand mark returns to the Home overview */
  var brand = document.getElementById("brand-home");
  if (brand) brand.addEventListener("click", function () { KOS.show("home"); });

  /* back/forward navigation — topbar buttons, Alt+←/→ and ⌘[ / ⌘].
     SH-02 (decision B10): no bare Backspace — a page's own Backspace (a
     Money row's Delete) also went Back. Never while a dialog is open, and
     never for a key a page already handled. */
  var backBtn = document.getElementById("nav-back");
  if (backBtn) backBtn.addEventListener("click", function () { KOS.back(); });
  var fwdBtn = document.getElementById("nav-fwd");
  if (fwdBtn) fwdBtn.addEventListener("click", function () { KOS.forward(); });
  document.addEventListener("keydown", function (e) {
    var t = e.target, tag = t && t.tagName;
    var typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable);
    if (typing || e.defaultPrevented) return;
    if (KOS.ui && KOS.ui.topDialog && KOS.ui.topDialog()) return;
    var cmd = e.metaKey && !e.altKey && !e.ctrlKey && !e.shiftKey;
    if ((e.altKey && e.key === "ArrowLeft") || (cmd && e.key === "[")) {
      if (KOS.canBack && KOS.canBack()) { e.preventDefault(); KOS.back(); }
    } else if ((e.altKey && e.key === "ArrowRight") || (cmd && e.key === "]")) {
      if (KOS.canForward && KOS.canForward()) { e.preventDefault(); KOS.forward(); }
    }
  });

  /* collapsible rail — persisted in ui.railOpen. Beside the spec spine
     the rail starts as tiles; there it has its own remembered choice
     (ui.railOpenSpine), and "full" overrides the spine's compact rule
     (review B: the rail could not be opened on a topic page at all). */
  var railBtn = document.getElementById("rail-toggle");
  function besideSpine() {
    var t = document.getElementById("cols").getAttribute("data-tree");
    return t === "open" || t === "closed";
  }
  /* 701–1080px (an iPad in portrait): the rail is tiles by default and
     opens OVER the page (layout.css), closing again on a destination or a
     tap on the page; its own remembered choice is ui.railOpenNarrow */
  var NARROW = "(max-width: 1080px) and (min-width: 701px)";
  var narrowMq = window.matchMedia ? window.matchMedia(NARROW) : null;
  function narrow() { return !!(window.matchMedia && window.matchMedia(NARROW).matches); }
  function railIsOpen() {
    var ui = KOS.store.state.ui;
    return narrow() ? ui.railOpenNarrow === true : besideSpine() ? ui.railOpenSpine === true : ui.railOpen !== false;
  }
  function applyRail() {
    var open = railIsOpen();
    /* the collapsed rail is tiles only; layout.css reads the attribute */
    var cols = document.getElementById("cols");
    if (narrow() || besideSpine()) { if (open) cols.setAttribute("data-rail", "full"); else cols.removeAttribute("data-rail"); }
    else if (open) cols.removeAttribute("data-rail"); else cols.setAttribute("data-rail", "compact");
    if (railBtn) {
      railBtn.textContent = open ? "‹" : "›";
      railBtn.setAttribute("aria-label", open ? "Collapse sidebar" : "Expand sidebar");
      railBtn.setAttribute("aria-expanded", String(open));
      KOS.ui.state(railBtn, "open", open);
    }
  }
  /* SH-33: the narrow overlay is a drawer, not a preference: it starts
     closed, is never saved, and closes on Escape or a tap that it swallows */
  KOS.store.state.ui.railOpenNarrow = false;
  function setRail(open) {
    var ui = KOS.store.state.ui;
    if (narrow()) ui.railOpenNarrow = open;
    else { if (besideSpine()) ui.railOpenSpine = open; else ui.railOpen = open; KOS.store.save(); }
    applyRail();
  }
  if (railBtn) railBtn.addEventListener("click", function () { setRail(!railIsOpen()); });
  if (narrowMq) {
    if (narrowMq.addEventListener) narrowMq.addEventListener("change", applyRail);
    else if (narrowMq.addListener) narrowMq.addListener(applyRail);
    /* the overlay closes on a destination, or on a tap on the page */
    document.getElementById("rail").addEventListener("click", function (e) {
      if (narrow() && railIsOpen() && e.target.closest(".k-rail-item")) setRail(false);
    });
    var stage = document.getElementById("stage"), swallow = 0;
    stage.addEventListener("pointerdown", function () {
      if (narrow() && railIsOpen()) { setRail(false); swallow = Date.now(); }
    });
    stage.addEventListener("click", function (e) {
      if (swallow && Date.now() - swallow < 600) { e.preventDefault(); e.stopPropagation(); }
      swallow = 0;
    }, true);
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !narrow() || !railIsOpen() || (KOS.ui.topDialog && KOS.ui.topDialog())) return;
      setRail(false);
      if (railBtn) railBtn.focus();
    });
  }
  KOS.shell.applyRail = applyRail;
  applyRail();

  /* the top bar's clock: time over date, refreshed on the minute */
  var clockTime = document.querySelector("[data-ui~='shell.clock-time']");
  var clockDate = document.querySelector("[data-ui~='shell.clock-date']");
  /* SH-13: left open across midnight (the installed iPad app is), the day
     the page was drawn for has gone — Home's date line, greeting, Today and
     the daily goal. The open page is redrawn for the new day at the next
     safe moment (a page with work in it waits for its reader, js/core/redraw.js). */
  var clockDay = null;
  function tickClock() {
    if (!clockTime || !clockDate) return;
    var d = new Date();
    var day = d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate();
    if (clockDay && clockDay !== day && KOS.rerender) {
      if (KOS.refreshHUD) KOS.refreshHUD();
      if (KOS.refreshRailCounters) KOS.refreshRailCounters();
      KOS.rerender({ background: "soft", changed: null, source: "local" });
    }
    clockDay = day;
    clockTime.textContent = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    clockDate.textContent = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()] + " " + d.getDate() + " " +
      ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getMonth()];
  }
  tickClock();
  setInterval(tickClock, 20000);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") tickClock(); });

  /* ---- Behavioural Governor boot sequence (Build 2a) ----
     seed sample calendar, apply HP day-tick, wrap the gated lab views (they
     are all registered by now), paint the HUD, then fire deadline reminders */
  KOS.calendar.seedSamples();
  /* the integrated weekly plan: a one-time copy of js/data/pacing.js into
     state.pacing. A no-op on every run after the first, so a user's edits
     (and anything a cloud pull brought in) are never overwritten. */
  KOS.pacing.ensureSeeded();
  /* roadmap 1.1: topic links became one "sid:ref" list (`refs`). Each owner
     rewrites its pre-1.1 records once, here, before anything renders — a
     view never writes while it draws. Idempotent; readers stay tolerant of
     the old shape because a pull or a restore can still carry it. */
  KOS.assignments.migrate();
  /* roadmap 5.10: the countdown checkbox became a derived rule; what was
     marked major before stays pinned (once, idempotent) */
  if (KOS.assignments.migrateCountdown) KOS.assignments.migrateCountdown();
  KOS.tracker.migrate();
  KOS.calendar.migrateRefs();
  /* roadmap 1.2: the IT unit record is seeded once (a no-op afterwards, like
     the plan), and study state keyed to an IT unit that left the
     specification (F203, F205) is removed so nothing counts it */
  KOS.itUnits.ensureSeeded();
  /* roadmap 5.8: one assessment record (invariant 120). One-off calendar
     exams and IT units still to sit move into the Exams hub once (the
     events are kept, hidden); a past assessment's "Covered in Pacing" rule
     freezes into a fixed leaf list. Both idempotent. */
  if (KOS.exams) { KOS.exams.migrate(); KOS.exams.freezePass(); }
  /* roadmap 5.10: Habits moves into Routines once (deterministic ids, so
     two devices agree; the habits are kept, frozen, for a rollback) and
     old routine days compact. */
  if (KOS.routines) { KOS.routines.enable(true); KOS.routines.boot(); }
  if (KOS.dayReview) KOS.dayReview.enable(true);
  /* roadmap 5.6: the switch from SM-2 to FSRS — every rated flashcard and
     Code retrieval card gets its stability and difficulty, converted from
     its ease and interval (no due date moves). Idempotent, and it converts
     again any card an older copy of the app rated since. */
  KOS.srs.migrate();
  /* 5.19 item 4: a Maths card moved to the exam questions keeps its schedule */
  if (KOS.questions) KOS.questions.migrate();
  /* phase 2: a card scheduled past its next real exam, with its recall on
     the day under the target, comes forward into the week or two before */
  KOS.srs.examPass({ ifChanged: true });
  if (KOS.code && KOS.code.migrateCards) KOS.code.migrateCards();
  /* W7 (JM-07, MI-01, CR-25): every lesson's four checks brought up to its
     evidence once at boot, so a lesson a review or a card held while the
     sync was missing reaches Completed now (writes only what differs) */
  if (KOS.ja && KOS.ja.syncAll) KOS.ja.syncAll();
  if (KOS.mind && KOS.mind.syncAll) KOS.mind.syncAll();
  if (KOS.creatives && KOS.creatives.syncAll) KOS.creatives.syncAll();
  /* Code: a lesson only looked at is no longer "Started" (once per device) */
  if (KOS.code && KOS.code.repairStarted) KOS.code.repairStarted();
  /* Code: a retrieval's tick a later task or kata overwrote comes back
     (once per device), and early-stage cards come forward to their cap */
  if (KOS.code && KOS.code.afterContent) KOS.code.afterContent();
  /* Code → GitHub (codegit.js, in page-code) loads here only for a GitHub
     sign-in coming back, or when this device has pushes waiting (automatic
     mode); a Google or Todoist return is KOS.ext's */
  (function () {
    var git = function () { KOS.lazy.need("page-code").then(function () { KOS.codeGit.boot(); }, function () { /* offline: the next boot tries again */ }); };
    if (/[?&]code=/.test(location.search) && !/[?&]state=ext-/.test(location.search)) return git();
    var c = KOS.store.state.code, g = c && c.github;
    if (g && g.mode === "auto" && KOS.mediadb) KOS.mediadb.getKV("code.github.outbox", function (e, box) { if (!e && Array.isArray(box) && box.length) git(); });
  })();
  /* Google Calendar, Google Tasks and Todoist (roadmap 5.15): a sign-in
     coming back, the read-only copy, and the 15-minute cycle */
  if (KOS.ext) KOS.ext.boot();
  KOS.itUnits.pruneDropped();
  /* Phase 4: Mechanics refs became M6–M9 (was S6–S9). The state document
     is renamed at the store's own gate; topic attachments live in
     IndexedDB and are moved here, once per boot (idempotent). */
  if (KOS.attach && KOS.attach.renameRefs) KOS.attach.renameRefs();
  KOS.governor.tick();
  KOS.governor.applyCosmetics();
  KOS.governor.installGates();
  KOS.refreshHUD();
  setTimeout(function () { KOS.calendar.checkReminders(); }, 900);
  /* the notification centre's own watchers (aired episodes, release days):
     once after boot, then every minute alongside the alert tickers */
  if (KOS.notify) setTimeout(function () { KOS.notify.tick(); setInterval(KOS.notify.tick, 60000); }, 5000);
  /* scheduled prompts: sent at their time while the app is open, or on the
     first open later that day (core/aischedule.js) */
  if (KOS.ai && KOS.ai.schedule) KOS.ai.schedule.start();
  /* closed-app delivery (5.7): publish the outlook, the presence beat, the
     server's scheduled replies (core/push.js) */
  if (KOS.push) KOS.push.start();
  /* Reports (5.1): the state at each week / month boundary, written the
     first time the app is open in the period (core/reportstore.js) */
  if (KOS.reportStore) KOS.reportStore.start();
  /* FSRS (5.6, phase 3): the review log's replicated copy in kos_reviews,
     so every device's ratings join the optimiser's fit */
  if (KOS.reviewLog && KOS.reviewLog.start) KOS.reviewLog.start();
  if (KOS.attempts && KOS.attempts.start) KOS.attempts.start();
  if (KOS.inkSync) KOS.inkSync.start();
  /* the ink engine's notebook index (roadmap 6.1): small, kept in memory */
  if (KOS.ink) KOS.ink.ready();
  /* Money (5.4): the transactions' replicated copy in kos_money, and the
     goals' notices (a period ending, a deadline tomorrow) */
  if (KOS.money) KOS.money.start();
  if (KOS.goals && KOS.goals.start) KOS.goals.start();
  /* Mind's Journal (5.9): its entries' replicated copy in kos_mind */
  if (KOS.mindJournal) KOS.mindJournal.start();
  /* the Daily Review's ticker: a review's notice at its time, Kurenai's
     words written ahead, routine windows (off until the overlay ships) */
  if (KOS.dayReview) KOS.dayReview.start();
  /* the review overlay: its chip, and opening by itself on the first open
     inside a slot (never over Focus, a dialog or a deep link) */
  if (KOS.reviewSheet) KOS.reviewSheet.start();
  /* the Badge Wall (5.16): the first sweep a moment after boot (silent the
     first time on a device), owner events after, a full sweep every 30 min */
  if (KOS.achUI) KOS.achUI.boot();
  /* the Exams hub (5.8, phase 3): the predicted range kept just before
     each real exam (results day reads it), then its notices — once after
     boot and every 30 minutes */
  if (KOS.exams && KOS.exams.tick) setTimeout(function () {
    KOS.exams.predictPass();
    KOS.exams.tick();
    setInterval(KOS.exams.tick, 30 * 60 * 1000);
  }, 6000);
  /* re-check reminders + HP drift every 30 min while the app stays open */
  setInterval(function () {
    KOS.governor.tick();
    KOS.calendar.checkReminders();
    KOS.refreshHUD();
    KOS.refreshRailCounters();
  }, 30 * 60 * 1000);

  /* ---- one-time vault repair (Build 3h) ----
     The VNDB duplicates (an id read from a field the API never returns):
     merged once per vault, flag-gated in the media kv, conservatively (same
     id / same title with one id; manual data unioned); the report shows on
     Sync & Import, which can re-run it. */
  if (KOS.mediadb.available()) {
    /* delayed so boot never contends with the app's own first DB open;
       gated on a VNDB sync ever having run — the only path that produced
       the damage. The Sync & Import button covers every module by hand. */
    setTimeout(function () {
      KOS.mediadb.getKV("vndb.lastSync", function (e0, everSynced) {
        if (e0 || !everSynced) return;
        KOS.mediadb.getKV("maint.dedupe3h", function (err, done) {
          if (err || done) return;
          KOS.media.dedupeVault("vn", function (e2, rep) {
            if (e2 || !rep) return;   // fails soft; the manual button remains
            KOS.mediadb.setKV("maint.dedupe3h", { ts: Date.now(), removed: rep.removed, titles: rep.titles }, function () {});
            if (rep.removed) {
              KOS.ui.toast("Vault repair: merged " + rep.titles.length + " duplicated VN title" + (rep.titles.length === 1 ? "" : "s") +
                " (" + rep.removed + " redundant row" + (rep.removed === 1 ? "" : "s") + " removed, manual data kept) — details on Sync & Import.");
            }
          });
        });
      });
    }, 4000);
  }

  /* ---- one-time AniList duplicate fold ----
     Two rows per title (two devices' pulls, unioned) fold once; the mirror
     and the cloud pull's identity match keep it at one. Delayed, fails
     soft, as the VN repair. */
  if (KOS.mediadb.available()) {
    setTimeout(function () {
      KOS.mediadb.getKV("maint.dedupeAnilist", function (err, done) {
        if (err || done) return;
        var removed = 0, titles = [];
        KOS.media.dedupeVault("anime", function (e1, repA) {
          if (repA) { removed += repA.removed; titles = titles.concat(repA.titles); }
          KOS.media.dedupeVault("books", function (e2, repB) {
            if (repB) { removed += repB.removed; titles = titles.concat(repB.titles); }
            if (e1 || e2) return;
            KOS.mediadb.setKV("maint.dedupeAnilist", { ts: Date.now(), removed: removed, titles: titles }, function () {});
            if (removed) {
              KOS.ui.toast("Vault repair: folded " + titles.length + " duplicated title" + (titles.length === 1 ? "" : "s") +
                " into one row each (" + removed + " removed, your notes and shelf kept).");
            }
          });
        });
      });
    }, 5000);
    /* GO-29 / CL-90: every goal and Wishlist link that names a vault row by
       this device's id is resolved to the row's syncId, once per boot,
       after the fold above (KOS.mediaLink.migrate: a link is written back
       only where the title agrees, or by the title where the id is gone) */
    setTimeout(function () { if (KOS.mediaLink) KOS.mediaLink.migrate(); }, 6500);
  }

  /* ---- autonomous two-way sync (Build 3j) ----
     Pulls AniList/VNDB on a paced loop and on reconnect (local edits push
     via mediapush); the first cycle 8 s after boot, clear of the dedupe.
     The switch is on Sync & Import. */
  if (KOS.autosync && !KOS.dataMode.mode) KOS.autosync.start();

  /* ---- cloud sync (Build 4a) ----
     Supabase replication: pushes local changes, pulls remote ones, shows
     the topbar status chip. Auth gates SYNC only — the app never blocks on
     it, and with no js/env.local.js it stays silently unconfigured. */
  /* one-off repairs that need no decision run first (KOS.repairs, quality
     W1): the DI-27 journal scrub must tidy this device's copy BEFORE the
     first pull, or the cloud's union would carry it straight back. Sync
     waits only when one could have work (autoPending, synchronous); a
     stuck store holds it 20 s at most. */
  var syncStarted = false;
  function startCloud() { if (syncStarted) return; syncStarted = true; if (KOS.cloudsync) KOS.cloudsync.start(); }
  if (KOS.repairs && KOS.mediadb.available() && !KOS.dataMode.mode && KOS.repairs.autoPending()) {
    KOS.repairs.runAuto().then(startCloud, startCloud);
    /* a stuck store must not keep sync off for good — but never start it
       while a repair is writing (it waits and looks again) */
    (function fallback() { setTimeout(function () { if (KOS.repairs.applying()) fallback(); else startCloud(); }, 20000); })();
  } else startCloud();
  /* design turn 41: a pristine, signed-out device opens on the welcome */
  if (KOS.welcome) KOS.welcome.maybeOpen();

  KOS.refreshRailCounters();
  /* the frame never scrolls: scrollIntoView scrolls a clipping #app too,
     sliding the header and rail off the top (Reports audit); only #stage,
     the page's own scroller, moves. */
  var frame = document.getElementById("app");
  if (frame) frame.addEventListener("scroll", function () { if (frame.scrollTop || frame.scrollLeft) { frame.scrollTop = 0; frame.scrollLeft = 0; } });
  /* Category 7 Phase F: the router owns the opening view. A URL wins;
     with no hash it restores the stored last view and stamps its route on
     the current entry, so the first Back stays inside the app. */
  /* a review account says so in the header, with the way back */
  if (KOS.dataMode.mode) {
    var headEnd = document.querySelector("[data-ui~='shell.header-actions']");
    if (headEnd) headEnd.insertBefore(KOS.ui.el("button", { type: "button", class: "k-chip k-datamode", "data-ui": "shell.data-mode",
      "data-tone": "amber", title: "A separate review account — your own data is untouched. Press to go back to it.",
      text: (KOS.dataMode.mode === "sample" ? "Sample data" : "Empty account") + " · back to mine",
      onclick: function () { KOS.dataMode.set(""); } }), headEnd.firstChild);
  }

  /* the Sample review namespace fills itself once (js/core/sample.js)
     before the first page draws; the Collection lands asynchronously, so
     the page redraws when it has */
  function sampleSeeded(seeded) {
    if (!seeded) return;
    setTimeout(function () {
      KOS.refreshRailCounters();
      if (KOS.refreshHUD) KOS.refreshHUD();
      KOS.rerender({ background: "soft", changed: ["*"] });
    }, 0);
  }
  /* sample.js is lazy, fetched for an unseeded Sample account or empty srs */
  var needSample = KOS.dataMode && KOS.dataMode.mode === "sample" && (!(KOS.store.state.ui || {}).sampleSeeded || !Object.keys(KOS.store.state.srs || {}).length);
  if (KOS.sample) KOS.sample.ensure(sampleSeeded);
  else if (needSample && KOS.lazy && KOS.lazy.need) {
    KOS.lazy.need("sample").then(function () { if (KOS.sample) KOS.sample.ensure(sampleSeeded); },
      function (e) { console.warn("Kurenai OS: the sample account could not be loaded.", e); });
  }
  /* Decorative art per device (34n): set before the first page draws */
  if (KOS.art) { KOS.art.apply(); KOS.art.loadOwn(function () { if (KOS.rerender) KOS.rerender({ background: "soft", changed: ["art"] }); }); }
  KOS.router.boot();
  /* Steam's sign-in tab coming back (`?steam=<code>`): once the first page
     is up, say how it went and open Games */
  if (KOS.gameapi && KOS.gameapi.boot) KOS.gameapi.boot();
  /* W2 (AP-01): the first page is up ("kos-first-page" once a page waiting
     for its bundles is drawn, AP-24); the rest (js/core/lazy.js) is fetched in
     idle moments from a few seconds on, the subject last studied first. */
  try { performance.mark("kos-interactive"); performance.measure("kos-boot", "kos-boot-start", "kos-interactive"); KOS.lazy.afterDraw(KOS.lazy.firstPage); } catch (e) { /* no User Timing */ }
  if (KOS.lazy && KOS.lazy.warm) setTimeout(function () {
    var sid = KOS.store.state.ui && KOS.store.state.ui.subject;
    KOS.lazy.warm(sid ? [KOS.lazy.contentOf(sid)] : []);
  }, 5000);
})();

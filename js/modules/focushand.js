/* Kurenai OS — modules/focushand.js — a Focus session moved to another device
   (KOS.focusHand; UR-6, invariant 33b).

   A RUNNING timer never leaves its device: `focus.active` is not synced.
   Moving one is a hand-over the user asks for. It stops the clock here and
   puts the session down in the synced state:

     focus.handoff = {id, fid, snap, from, at[, next]}
       id    random, one per hand-over      fid   the session (id@startedAt)
       snap  the session itself, paused     from  the kind of device, in a word
       next  another one put down while neither device knew (cloudmerge)
     focus.taken   = {id, by}   who picked the last one up (a random word)
     ui.focusHanded             the one THIS device put down (never synced)

   Nothing is logged, paid or charged by it. It waits, however long, until a
   device picks it up (paused, for the reader to press play) or logs it.

   TAKEN ONCE. Picking it up reads the cloud first, so one already gone is
   not started again; without the cloud it is refused, except on the device
   that put it down and whose cloud has not heard of it yet. Two devices at
   the same second: the cloud's first writer keeps it (`taken`), and should
   both still end it, the merge keeps and pays one entry (cloudmerge.js). */
(function () {
  "use strict";
  var KOS = window.KOS, el = KOS.ui.el, store = KOS.store, H = KOS.focus._hand;
  var WAIT = 20000;             // the longest a look at the cloud may take
  var busy = null;              // "move", or the id being picked up

  function F() { return store.state.focus; }
  function toast(t, bad) { KOS.ui.toast(t, !!bad); }
  function account() { return !!(KOS.cloudsync && KOS.cloudsync.account && KOS.cloudsync.account()); }
  function chain(h) { var out = []; for (; h && h.id && h.snap; h = h.next) out.push(h); return out; }
  function logged(fid) { return KOS.sessions.all().some(function (e) { return e && e.metrics && e.metrics.fid === fid; }); }
  /* the session waiting to be continued, or null. A backup restored later can
     bring one back: one already logged, or picked up last, is not waiting */
  function gone(h) { return logged(h.fid) || (F().taken || {}).id === h.id; }
  function waiting() { return chain(F().handoff).filter(function (h) { return !gone(h); })[0] || null; }
  function mine(h) { return (store.state.ui || {}).focusHanded === h.id; }
  /* the focus seconds a put-down session holds */
  function secs(s) {
    var cap = s.mode === "stopwatch" || s.mode === "until" ? Infinity : s.workMin * 60;
    return Math.floor((s.workAccum || 0) + (s.phase === "work" ? Math.min(s.phaseAccum || 0, cap) : 0));
  }
  function redraw() {
    var v = (store.state.ui || {}).view;
    if (v === "focus" || v === "home") KOS.rerender({ preserve: true });
  }

  /* one whole sync cycle that starts after this call. cb(true) once this
     device holds the account's copy and the account holds this device's. */
  function cloudNow(cb) {
    var done = false, tries = 0;
    function end(ok) { if (done) return; done = true; clearTimeout(t); cb(ok); }
    var t = setTimeout(function () { end(false); }, WAIT);
    (function go() {
      if (done) return;
      if (!account() || navigator.onLine === false) { end(false); return; }
      KOS.cloudsync.cycleNow(function (err, sum) {
        if (err) end(false);
        else if (sum) end(true);
        else if (++tries > 60) end(false);
        else setTimeout(go, 300);        /* another cycle is running: after it */
      });
    })();
  }

  /* ---------------- putting it down ---------------- */
  /* a study session, signed in. A book's reading session is not offered:
     its snapshot names the book by this device's own row id. */
  function offered() {
    var s = KOS.focus.session();
    return !!s && s.kind !== "reading" && account();
  }
  function move(cb) {
    var sess = KOS.focus.session(), id = store.newId("h");
    if (busy || !offered()) return;
    if (waiting()) { toast("Another Focus session is already waiting. Continue it or log it first.", true); return; }
    busy = "move";
    store.transact(function () {
      if (KOS.focus.session() !== sess || waiting()) return false;
      var snap = H.putDown();
      F().handoff = { id: id, fid: snap.id + "@" + snap.startedAt, snap: snap, from: KOS.ui.device().name, at: Date.now() };
      store.state.ui.focusHanded = id;
      return true;
    }, function (err, ok) {
      busy = null;
      if (err || !ok) { toast("The session was not moved.", true); if (cb) cb(false); return; }
      H.leave();
      KOS.refreshHUD();
      redraw();
      cloudNow(function (sent) {
        toast(sent ? "Session moved. Continue it from Focus on your other device."
          : "Session put down. Your other devices will see it once this one is online.");
        if (cb) cb(true);
      });
    });
  }

  /* ---------------- picking it up ---------------- */
  function take(h, end, cb) {
    function stop(why) { busy = null; if (why) toast(why, true); redraw(); if (cb) cb(false); }
    if (busy) return;
    if (KOS.focus.session() || F().active) { toast("A Focus session is already running on this device. End it first.", true); return; }
    busy = h.id;
    redraw();
    cloudNow(function (ok) {
      if (ok) { claim(); return; }
      /* no cloud: only a session this device put down and never sent */
      if (!mine(h)) { refuse(); return; }
      if (!account()) { claim(); return; }      /* signed out: there is no other way back to it */
      KOS.cloudsync.agreed(function (doc) {
        var sent = chain(doc && doc.focus && doc.focus.handoff).some(function (x) { return x.id === h.id; });
        if (sent) refuse(); else claim();
      });
    });
    function refuse() { stop("This device can't reach the cloud, and the session may already be running on another one. Try again once this one is online and signed in."); }
    function claim() {
      var by = store.newId("t");
      H.own(function (free) {
        if (!free) { stop(); H.elsewhere(); return; }
        store.transact(function () {
          if (KOS.focus.session() || F().active) return "running";
          var list = chain(F().handoff), at = list.map(function (x) { return x.id; }).indexOf(h.id);
          if (at === -1 || gone(h)) return "gone";
          var got = list.splice(at, 1)[0];
          F().handoff = list.reduceRight(function (rest, x) { if (rest) x.next = rest; else delete x.next; return x; }, null);
          F().taken = { id: got.id, by: by };
          F().active = got.snap;
          F().active.tab = store.tabId;
          return "ok";
        }, function (err, how) {
          if (err || how !== "ok") {
            H.disown();
            stop(how === "running" ? "A Focus session is already running on this device. End it first."
              : how === "gone" ? "That session was already continued on another device." : "The session could not be picked up. Nothing was changed.");
            return;
          }
          busy = null;
          if (end) H.end(F().active); else H.restore(F().active);
          redraw();
          var s = KOS.focus.session(), had = s && KOS.focus.workSeconds();
          cloudNow(function () {
            /* another device got there first, in the same second */
            var t = F().taken;
            if (s && s === KOS.focus.session() && t && t.id === h.id && t.by !== by && KOS.focus.workSeconds() - had < 60) {
              store.transact(function () { if (KOS.focus.session() === s) H.putDown(); }, function () {
                H.leave();
                toast("Another device picked this session up first. It carries on there.", true);
                redraw();
                if (cb) cb(false);
              });
            } else if (cb) cb(true);
          });
        });
      }, null);
    }
  }
  /* what ending it would do: a stopwatch, study-until or a banked cycle ends
     complete; anything else is "End early", which says what it costs first */
  function log(h, cb) {
    var s = h.snap;
    if (s.mode === "stopwatch" || s.mode === "until" || s.cycles >= 1) take(h, true, cb);
    else H.askEarly(s, function () { take(h, true, cb); });
  }

  /* ---------------- what the pages show ---------------- */
  /* the control on the stage and on the live card, or null */
  function button(cls) {
    if (!offered()) return null;
    return el("button", { type: "button", class: "k-btn" + (cls ? " " + cls : ""), "data-ui": "focus.move", "aria-label": "Move to another device",
      title: "Stops the clock here and keeps the session for your other device", onclick: function () { move(); } },
      [el("span", { "aria-hidden": "true", text: "⇄" }), el("span", { class: "k-btn-label", text: " Move to another device" })]);
  }
  function soFar(s) {
    var m = Math.floor(secs(s) / 60);
    return (m >= 60 ? Math.floor(m / 60) + " h " + (m % 60 ? m % 60 + " min" : "") : m ? m + " min" : "under a minute").trim() + " so far";
  }
  /* the one quiet row, on the Focus page and in Home's Focus card */
  function card(host) {
    var h = waiting();
    if (!h) return;
    var s = h.snap, on = busy === h.id;
    var what = s.objective || (s.subject ? KOS.subjects.short(s.subject) + (s.ref ? " " + s.ref : "") : "");
    var more = KOS.ui.menu({ label: "More", align: host.id === "main" ? "end" : "start", items: [{ label: "End and log it", hint: "Paid for the time it holds", onSelect: function () { log(h); } }] });
    more.disabled = on;
    host.appendChild(el("section", { class: "k-fx-wait" + (host.id === "main" ? " k-card" : ""), "data-ui": "focus.waiting", "aria-label": "Focus session waiting" }, [
      el("div", { class: "k-fx-wait-t" }, [
        el("b", { text: "A Focus session is waiting" }),
        el("span", { class: "k-muted", "data-ui": "focus.waiting-facts",
          text: [soFar(s), mine(h) ? "put down here" : "from your " + (h.from || "other device"), what].filter(Boolean).join(" · ") })
      ]),
      el("div", { class: "k-cluster" }, [
        el("button", { type: "button", class: "k-btn", "data-ui": "focus.continue", disabled: on ? "" : null, text: on ? "Checking…" : "Continue here", onclick: function () { take(h); } }),
        more
      ])
    ]));
  }

  KOS.focusHand = { waiting: waiting, move: move, take: take, log: log, offered: offered, button: button, card: card, seconds: secs };
})();

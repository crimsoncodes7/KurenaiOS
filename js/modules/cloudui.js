/* Kurenai OS — modules/cloudui.js: the topbar sync chip and the Account &
   Cloud Sync card. Sign-in gates cloud sync only; edits merge (cloudmerge.js),
   nothing asks which copy to keep; unconfigured, the chip hides. */
(function () {
  "use strict";
  window.KOS = window.KOS || {};
  var el = KOS.ui.el;

  var LABELS = {
    unconfigured: "—",
    signedOut: "Signed out",
    offline: "Offline",
    syncing: "Syncing…",
    pending: "Changes pending",
    error: "Error — tap to retry",
    synced: "Synced"
  };

  var SYNC = { synced: "ok", syncing: "busy", pending: "busy", error: "error", signedOut: "out", offline: "offline" };

  /* ---------------- the topbar chip ---------------- */
  function act() {
    var s = KOS.cloudsync.getStatus();
    if (s.state === "error") {
      KOS.ui.toast("Cloud sync: " + (KOS.cloudsync.lastError() || "unknown error") + " — retrying…", true);
      KOS.cloudsync.retry();
    } else if (s.state === "signedOut") {
      openSignIn();
    } else {
      KOS.cloudsync.syncNow();
    }
  }
  /* the account panel's sync row: the state, when it last synced, one action */
  var row = null;
  function paintRow(s) {
    if (!row) return;
    var out = s.state === "signedOut", err = s.state === "error";
    row.setAttribute("data-sync", SYNC[s.state] || "idle");
    row.querySelector("b").textContent = err ? "Sync failed" : LABELS[s.state] || s.state;
    row.querySelector(".k-acct-when").textContent = s.lastSyncAt ? "Last synced " + new Date(s.lastSyncAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "On this device only";
    var b = row.querySelector("button");
    b.textContent = out ? "Sign in" : err ? "Try again" : "Sync now";
    b.setAttribute("aria-disabled", String(s.state === "syncing"));   /* never disabled: that would drop the keyboard */
  }
  KOS.cloudRow = function (close) {
    var s = KOS.cloudsync && KOS.cloudsync.getStatus();
    if (!s || s.state === "unconfigured") return null;
    row = el("div", { class: "k-acct-sync", "data-ui": "shell.account-sync" }, [
      el("span", { class: "k-acct-dot", "aria-hidden": "true" }),
      el("span", { class: "k-acct-txt" }, [el("b"), el("span", { class: "k-acct-when" })]),
      el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "shell.account-sync-action", onclick: function () {
        var st = KOS.cloudsync.getStatus().state;
        if (st === "syncing") return;
        if (st === "signedOut") close();
        act();
      } })
    ]);
    paintRow(s);
    return row;
  };
  /* …and its button's dot, only when sync needs you */
  function warn(s) {
    var hud = document.getElementById("hud");
    if (!hud) return;
    var note = s.state === "signedOut" && KOS.store.state.ui.localOnly ? "" : { error: "Sync failed", signedOut: "Signed out of sync", offline: "Offline" }[s.state] || "";
    if (note) hud.setAttribute("data-sync", SYNC[s.state]); else hud.removeAttribute("data-sync");
    if ((hud.dataset.note || "") === note) return;
    hud.dataset.note = note;
    if (KOS.refreshHUD) KOS.refreshHUD();
  }
  function wireChip() {
    var chip = document.getElementById("sync-status");
    if (!chip || !KOS.cloudsync) return;
    chip.addEventListener("click", act);
    /* ---- what the chip may SAY (Phase F, audit U-21/G-25) ----
       Only entering a state that needs the user (an error, a decision, a
       sign-out) and LEAVING one ("it recovered") are announced; the
       syncing→synced→pending churn of every cycle is silent. */
    var ATTENTION = { error: 1, signedOut: 1 };
    var lastAnnounced = null;
    function announceState(s) {
      var prev = lastAnnounced;
      if (s.state === prev) return;
      var wasAttention = prev != null && ATTENTION[prev];
      lastAnnounced = s.state;
      if (ATTENTION[s.state]) {
        KOS.a11y.announce("Cloud sync: " + (LABELS[s.state] || s.state) +
          (s.detail ? " — " + s.detail : ""), { assertive: s.state === "error" });
      } else if (wasAttention && s.state === "synced") {
        KOS.a11y.announce("Cloud sync recovered — synced.");
      }
    }

    KOS.cloudsync.onStatus(function (s) {
      warn(s);
      paintRow(s);
      var localSave = document.querySelector("[data-ui~='archive.cloud']");
      if (s.state === "unconfigured") {
        chip.hidden = true;
        if (localSave) localSave.hidden = false;
        return;
      }
      /* design turn 41d: a sync has run on this device (the chip's quiet
         "Not synced · Sign in" goes for good), or "Use this device only" */
      if (s.state === "synced" && !KOS.store.state.ui.everSynced) { KOS.store.state.ui.everSynced = Date.now(); KOS.store.save(); }
      if (s.state === "signedOut" && KOS.store.state.ui.localOnly) { chip.hidden = true; return; }
      chip.hidden = false;
      announceState(s);
      /* one persistence indicator: it replaces the local "saved" label */
      if (localSave) localSave.hidden = true;
      /* the design draws the chip as a status dot: teal synced, amber
         in flight, red on error, muted when signed out or offline */
      chip.setAttribute("data-sync", SYNC[s.state] || "idle");
      var never = s.state === "signedOut" && KOS.welcome && KOS.welcome.neverSynced();
      chip.textContent = never ? "Not synced · Sign in" : LABELS[s.state] || s.state;
      chip.setAttribute("data-never", never ? "" : null);
      if (!never) chip.removeAttribute("data-never");
      chip.title = "Cloud sync — " + (LABELS[s.state] || s.state) +
        (s.detail ? ": " + s.detail : "") +
        (s.lastSyncAt ? " · last synced " + new Date(s.lastSyncAt).toLocaleTimeString("en-GB") : "") +
        " (click for details)";
      /* the visible word is the STATE; the button's name has to describe
         what pressing it does, which is not the same sentence */
      chip.setAttribute("aria-label", "Cloud sync: " + (LABELS[s.state] || s.state) + ". " +
        (s.state === "error" ? "Activate to retry."
          : s.state === "signedOut" ? "Activate to open Account and Cloud Sync."
          : "Activate to sync now."));
    });
  }

  /* ---------------- the Archive card (Graphite frame 14a) ----------------
     One card beside "Keep it safe": the account state as a chip, the
     facts the sync engine actually knows (status, last sync, the last
     merge with another device), and its three actions. The long account of
     how merging works lives in Help & Guide → Cloud Sync. */
  function maskEmail(e) {
    var at = String(e || "").indexOf("@");
    return at > 2 ? e.slice(0, 2) + "•••••" + e.slice(at) : e;
  }
  /* THE FIRST LINK IS WAITING ON A BACKUP (cloudsync firstLinkCheckpoint):
     a device that holds data is combined with the account only after a
     verified backup of everything on it. While that backup will not verify
     the device stays unlinked, and after three failures the user may choose
     to link without it. → a node, or null when nothing is blocked. */
  function linkNotice(after) {
    var b = KOS.cloudsync && KOS.cloudsync.linkBlocked && KOS.cloudsync.linkBlocked();
    if (!b) return null;
    var box = el("div", { class: "k-cloud-blocked", "data-ui": "cloud.link-blocked", role: "status" });
    box.appendChild(el("p", { class: "k-cloud-p", "data-tone": "danger", text:
      "This device is not linked to your account yet. Before the two are combined KurenaiOS keeps a verified backup of everything here, and that backup has failed " +
      (b.n === 1 ? "once" : b.n + " times") + ": " + b.reason + "." }));
    if (!b.consent) {
      box.appendChild(el("p", { class: "k-cloud-p k-cloud-note", text: "It tries again by itself, less often each time. Sync now tries at once." }));
      return box;
    }
    box.appendChild(el("p", { class: "k-cloud-p k-cloud-note", text:
      "You can link without it. A copy of this device's study record is still kept first (Archive › Storage); your Collection and files would be combined with no backup of their own, so download a copy first if you can." }));
    /* data-integrity#4: a copy of this device to a file first, from here */
    var dl = el("button", { type: "button", class: "k-btn k-btn--sm k-btn--primary", "data-intent": "primary", "data-ui": "cloud.link-download", text: "Download a copy of this device first", onclick: function () {
      dl.disabled = true; dl.textContent = "Saving a copy…";
      KOS.store.exportFull(function (err, info) {
        dl.disabled = false; dl.textContent = "Download a copy of this device first";
        if (err) { KOS.ui.toast("The copy could not be saved: " + err.message, true); return; }
        var left = ((info && info.missing) || []).map(function (m) { return m.part; });
        KOS.store.state.ui.lastBackupAt = Date.now(); KOS.store.save();
        KOS.ui.toast(left.length ? "Copy saved without: " + left.join(", ") + "." : "A copy of this device is saved to your downloads.", !!left.length);
      });
    } });
    box.appendChild(el("div", { class: "k-cloud-btns" }, [dl, el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "cloud.link-without-backup", text: "Link without a backup", onclick: function () {
      KOS.ui.confirm({ title: "Link this device without a backup?", danger: true, confirm: "Link without a backup",
        body: "This device's data and your account's will be combined now. Nothing is deleted by it, but there will be no full backup to go back to." }, function () {
        KOS.cloudsync.linkWithoutBackup(function (err) {
          if (err) KOS.ui.toast("Linking failed: " + err.message, true);
          if (after) after();
        });
      });
    } })]));
    return box;
  }
  function panel() {
    var card = el("section", { class: "k-card k-cloud", "data-ui": "archive.cloud-card", "aria-label": "Account & Cloud Sync" });
    var chip = el("span", { class: "k-chip" });
    card.appendChild(el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Account & Cloud Sync" }), el("span", { class: "k-cloud-chip" }, [chip])]));
    var body = el("div", { class: "k-cloud-body" });
    card.appendChild(body);
    function setChip(text, tone) { chip.textContent = text; chip.setAttribute("data-tone", tone); }
    function fact(k, v, tone) {
      return el("p", { class: "k-card-row" }, [el("span", { class: "k-card-row-k", text: k }), el("span", { class: "k-card-row-v", "data-tone": tone || null, text: v })]);
    }

    var sideHost = null;
    function when(ts) { return new Date(ts).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); }
    function paintSide() {
      /* no isConnected test here: the card is drawn before its page appends it */
      var host = sideHost;
      if (!host) return;
      host.textContent = "";
      var rows = KOS.sideSync.status().filter(function (r) { return r.at; });
      if (!rows.length) return;
      host.appendChild(el("p", { class: "k-kicker k-cloud-side-h", text: "Kept in step beside it" }));
      rows.forEach(function (r) {
        var row = fact(r.label, r.err ? "Failed " + when(r.err.at) + " · " + r.err.msg : "Synced " + when(r.ok), r.err ? "red" : null);
        row.setAttribute("data-ui", "cloud.side-row");
        row.setAttribute("data-store", r.id);
        if (r.err) row.setAttribute("data-state", "error");
        host.appendChild(row);
      });
    }
    /* these go with the page (CARBON-SWEEP2-3) */
    if (KOS.view) KOS.view.listen(card, window, "kos-sidesync", function () { if (card.isConnected) paintSide(); });

    function render() {
      body.innerHTML = "";
      sideHost = null;
      var dm = KOS.dataMode.mode;
      if (dm) {   /* AA-32 */
        setChip("Off here", "muted");
        body.appendChild(el("p", { class: "k-cloud-p", text: "Cloud sync is off in the " + (dm == "sample" ? "Sample" : "Empty") + " account; yours syncs as before." }));
        return;
      }
      if (!KOS.cloud || !KOS.cloud.configured()) {
        setChip("Not set up", "muted");
        body.appendChild(el("p", { class: "k-cloud-p", text:
          "Cloud sync isn't configured on this device. Copy js/env.example.js to js/env.local.js, fill in your Supabase project URL and publishable key, then reload. The app works fully without it; sync only adds multi-device continuity." }));
        return;
      }
      if (!KOS.cloud.available()) {
        setChip("Unavailable", "amber");
        body.appendChild(el("p", { class: "k-cloud-p", text:
          "The sync library hasn't loaded (js/vendor/supabase.js). Check the file exists and reload; everything local keeps working meanwhile." }));
        return;
      }

      var s = KOS.cloudsync.getStatus();
      var signedIn = !!KOS.cloud.userId();

      if (!signedIn) {
        setChip("Signed out", "muted");
        body.appendChild(el("p", { class: "k-cloud-p", text:
          "Sign in to sync your study state, media vault and attachment list across devices. Signed out or offline, nothing is blocked: sync is a replication layer, not a gate." }));
        var email = el("input", { type: "email", class: "k-input", "data-ui": "cloud.email", "aria-label": "Email address", placeholder: "email", autocomplete: "username" });
        var pw = el("input", { type: "password", class: "k-input", "aria-label": "Password", placeholder: "password (8+ characters)", autocomplete: "current-password" });
        /* Phase F: one message line for progress and failures, a status
           region tied to both fields by aria-describedby */
        var msgId = "cloud-msg-" + Date.now();
        var msg = el("p", { class: "k-cloud-msg", id: msgId, role: "status" });
        email.setAttribute("aria-describedby", msgId);
        pw.setAttribute("aria-describedby", msgId);
        email.required = true;
        pw.required = true;
        function busy(b, label) {
          inBtn.disabled = upBtn.disabled = b;
          msg.textContent = b ? label : "";
        }
        function submit(fn, verb) {
          var e = email.value.trim(), p = pw.value;
          if (!e || !p) {
            msg.textContent = "Enter both an email address and a password.";
            /* invalid state carried beyond colour, and focus put on the
               field that has to change */
            email.setAttribute("aria-invalid", String(!e));
            pw.setAttribute("aria-invalid", String(!p));
            (!e ? email : pw).focus();
            return;
          }
          email.removeAttribute("aria-invalid");
          pw.removeAttribute("aria-invalid");
          busy(true, verb + "…");
          fn(e, p, function (err) {
            busy(false, "");
            if (err) { msg.textContent = err.message; return; }
            KOS.ui.toast(verb + " complete.");
            render();
          });
        }
        var inBtn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Sign in", onclick: function () { submit(KOS.cloud.signIn, "Sign-in"); } });
        var upBtn = el("button", { type: "button", class: "k-btn", text: "Create account", onclick: function () { submit(KOS.cloud.signUp, "Sign-up"); } });
        pw.addEventListener("keydown", function (ev) { if (ev.key === "Enter") submit(KOS.cloud.signIn, "Sign-in"); });
        body.appendChild(el("div", { class: "k-cloud-form" }, [email, pw]));
        body.appendChild(msg);
        /* design turn 41d: a device kept to itself hides the header's
           "Not synced" chip; turned off, it comes back */
        var only = !!KOS.store.state.ui.localOnly;
        body.appendChild(el("div", { class: "k-cloud-btns" }, [inBtn, upBtn,
          el("button", { type: "button", class: "k-btn k-btn--quiet", "data-ui": "cloud.local-only", "aria-pressed": only ? "true" : "false",
            text: only ? "Show the sync chip again" : "Use this device only",
            title: only ? "Show the header's sync chip while signed out" : "This device stays signed out: no sign-in prompt in the header",
            onclick: function () {
              KOS.store.state.ui.localOnly = !only; KOS.store.save();
              /* signed out, the chip shows exactly when the device is not kept to itself */
              var c = document.getElementById("sync-status"); if (c) c.hidden = !only;
              render();
            } })]));
        return;
      }

      setChip(s.state === "error" ? "● Needs attention" : "● Signed in", s.state === "error" ? "red" : "green");
      body.appendChild(el("p", { class: "k-cloud-p" }, ["Signed in as ", el("b", { text: maskEmail(KOS.cloud.userEmail()), title: KOS.cloud.userEmail() })]));
      var facts = el("div", { class: "k-cloud-facts" });
      facts.appendChild(fact("Status", (LABELS[s.state] || s.state) + (s.detail ? " · " + s.detail : ""),
        s.state === "error" ? "red" : s.state === "pending" || s.state === "syncing" ? "amber" : null));
      if (s.lastSyncAt) facts.appendChild(fact("Last synced", new Date(s.lastSyncAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })));
      /* the last time this device had to combine its own edits with
         another device's — evidence that nothing was lost, on request */
      var lm = KOS.cloudsync.lastMerge && KOS.cloudsync.lastMerge();
      if (lm && lm.stats && (lm.stats.added || lm.stats.deleted || lm.stats.conflicts)) {
        var st = lm.stats, bits = [];
        if (st.added) bits.push(st.added + " combined");
        if (st.deleted) bits.push(st.deleted + " removal" + (st.deleted === 1 ? "" : "s") + " honoured");
        if (st.conflicts) bits.push(st.conflicts + " same-field edit" + (st.conflicts === 1 ? "" : "s") + " settled");
        facts.appendChild(fact("Last merge with another device", new Date(lm.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + " · " + bits.join(", ")));
      }
      body.appendChild(facts);
      /* DI-20: the stores that replicate beside the state document, each
         with its last success or its last error in words */
      if (KOS.sideSync) {
        var side = el("div", { class: "k-cloud-facts k-cloud-side", "data-ui": "cloud.side" });
        body.appendChild(side);
        sideHost = side;
        KOS.sideSync.ready(paintSide);
      }
      var blockedNote = linkNotice(render);
      if (blockedNote) body.appendChild(blockedNote);

      var syncBtn = el("button", { type: "button", class: "k-btn k-btn--sm", text: "Sync now", onclick: function () {
        syncBtn.disabled = true;
        KOS.cloudsync.syncNow(function (err) {
          if (err) KOS.ui.toast("Sync failed: " + err.message, true);
          render();
          /* and the stores beside it, so a failure there can be tried again;
             each one's line repaints as it answers (kos-sidesync) */
          if (KOS.sideSync) KOS.sideSync.syncAll();
        });
      } });
      var filesBtn = el("button", { type: "button", class: "k-btn k-btn--sm", text: "Sync files now", title: "Files upload on their own; this sends any still waiting now", onclick: function () {
        filesBtn.disabled = true;
        filesBtn.textContent = "Uploading files…";
        KOS.cloudsync.uploadBinaries(function (err, rep) {
          filesBtn.disabled = false;
          filesBtn.textContent = "Sync files now";
          if (err) { KOS.ui.toast("File upload failed: " + err.message, true); return; }
          var m = rep.uploaded + " uploaded, " + rep.skipped + " already in the cloud";
          if (rep.failed.length) m += ", " + rep.failed.length + " failed (" + rep.failed[0].name + ": " + rep.failed[0].error + ")";
          KOS.ui.toast("Attachment files: " + m + ".", rep.failed.length > 0);
          render();
        });
      } });
      var outBtn = el("button", { type: "button", class: "k-link k-cloud-out", text: "Sign out", onclick: function () {
        KOS.cloud.signOut(function () {
          KOS.ui.toast("Signed out. Everything keeps working locally.");
          render();
        });
      } });
      body.appendChild(el("p", { class: "k-cloud-p k-cloud-note", text: "Edits made on two devices merge, and nothing asks which copy to keep. Files upload on their own (see Storage); Sync files now sends any still waiting." }));
      body.appendChild(el("div", { class: "k-cloud-btns" }, [syncBtn, filesBtn, outBtn]));
    }

    render();
    if (KOS.cloudsync) {
      var last = null;
      var offS = KOS.cloudsync.onStatus(function (s) {
        /* re-render only while the card is on screen and something moved */
        if (!card.isConnected) return;
        var key = s.state + "|" + s.detail;
        if (key === last) return;
        last = key;
        render();
      });
      if (KOS.view) KOS.view.onDispose(function () { setTimeout(function () { if (!card.isConnected) offS(); }, 0); });
    }
    return card;
  }

  /* the chip exists in the static topbar — wire it once the DOM is ready */
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wireChip);
  } else {
    wireChip();
  }

  /* THE "sign in first" route (AA-05) */
  function openSignIn() {
    if (KOS.welcome && KOS.welcome.neverSynced && KOS.welcome.neverSynced()) { KOS.welcome.open("signin"); return; }
    KOS.show("data");
    var tries = 0;
    (function focus() {
      var f = document.querySelector('[data-ui="cloud.email"]');
      if (f) f.focus(); else if (++tries < 20) setTimeout(focus, 50);
    })();
  }

  KOS.cloudui = { panel: panel, linkNotice: linkNotice, openSignIn: openSignIn };
})();

/* Kurenai OS — smoke245.test.js
   The last of the W3/W9 items held for Claude (docs/qol/neon/W3_W9_PLAN.md),
   unreleased on main for kos-qol-19.

     A · Assistant    AA-06 every "sign in" message names the page as the UI
                      does (Archive › Backup & Restore) and the Assistant
                      offers a Sign in button (History, Memory, the error
                      card); AA-07 signed out, Activity folds each queued
                      status update into its row and dates it.
     B · a11y         AX-40 the Seat and "Six at most" toasts are not
                      announced a second time.
     C · Collection   CL-27 Find new (AniList) says up front that AniList
                      must be connected and disables + Add, and its reason
                      no longer says "added locally"; CL-37 a list AniList holds is read-only
                      in Manage lists, an app-only list keeps Rename and
                      Delete. CL-30 is by design (review B took the
                      percentage out); its copy stops promising one. CL-20 was already fixed (one purchase toast).
     D · strip        CR-06 the section strip is its own scroller, so it
                      never spills past the stage, and gets its arrows
                      whenever it overflows.
     E · Code         a retrieval card added after its skill was proven (the
                      11 December cards) is scheduled at boot, so its lesson
                      can earn the fourth check.

   Run: node tools/smoke245.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const { boot, ROOT } = require("./lib/app-harness");

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const p = (fn) => new Promise((res) => fn(res));

let app, W, K, D;
const q = (s, r) => (r || D).querySelector(s);
const qa = (s, r) => [...(r || D).querySelectorAll(s)];
function closeDialogs() { qa("[data-ui~='ui.dialog-overlay']").forEach((o) => o.close ? o.close() : o.remove()); }

step("boot", async () => {
  app = await boot({});
  W = app.window; K = app.KOS; D = app.document;
  eq(app.errors, [], "boot errors");
});

/* ---------------- A ---------------- */
step("A · AA-06: sign-in directions name the real page and carry a Sign in button", async () => {
  for (const f of ["js/core/ai.js", "js/core/cloud.js", "js/core/gameapi.js", "js/core/vndb.js", "js/modules/games.js", "js/modules/help.js", "js/modules/assistantpage.js"]) {
    assert(!/Archive → Account & Cloud Sync/.test(read(f)), f + " still points to a page that does not exist");
  }
  assert(/Archive › Backup & Restore/.test(read("js/core/ai.js")), "the Assistant names Backup & Restore");
  assert(!/Open Account & Cloud Sync/.test(read("js/modules/assistantpage.js")), "History's button no longer opens Sync & Import");
  for (const tab of ["memory", "history"]) {
    K.show("assistant", { tab });
    await app.settle();
    const b = q("#main [data-ui~='asst.sign-in']");
    assert(b, "AA-06: " + tab + " (signed out) offers Sign in");
  }
  let opened = 0;
  const real = K.cloudui.openSignIn;
  K.cloudui.openSignIn = () => { opened++; };
  q("#main [data-ui~='asst.sign-in']").click();
  K.cloudui.openSignIn = real;
  eq(opened, 1, "the button opens the sign-in");
  assert(/cloud sync\/i\.test\(r\.text\) && KOS\.cloudui/.test(read("js/modules/assistant.js")), "the error card offers Sign in on a sign-in message");
});

step("A · AA-07: signed out, Activity shows what happened to each action, and when", async () => {
  const ts = Date.UTC(2026, 11, 14, 9, 30);
  await p((done) => K.mediadb.setKV("assistant.auditQueue", [
    { kind: "insert", ts, payload: { id: "a1", tool: "todo_add_task", status: "proposed" } },
    { kind: "update", ts: ts + 5, payload: { id: "a1", patch: { status: "executed" } } },
    { kind: "insert", ts: ts + 10, payload: { id: "a2", tool: "todo_add_task", status: "proposed" } },
    { kind: "update", ts: ts + 12, payload: { id: "a2", patch: { status: "declined" } } }
  ], done));
  const rows = await new Promise((res) => K.assistant.loadAudit((e, r) => res(r)));
  eq(rows.map((r) => r.id + ":" + r.status), ["a2:declined", "a1:executed"], "AA-07: updates fold in, newest first");
  eq(rows[1].created_at, new Date(ts).toISOString(), "AA-07: a queued row carries its time");
});

/* ---------------- B ---------------- */
step("B · AX-40: no second announce beside a toast", async () => {
  assert(!/KOS\.a11y\.announce\("Six at most/.test(read("js/modules/achievementspage.js")), "Six at most is the toast's alone");
  assert(!/toast\("Seat saved\."\); KOS\.a11y\.announce/.test(read("js/modules/governor-ui.js")), "Seat saved is the toast's alone");
  /* the toast itself speaks */
  const said = [];
  const real = K.a11y.announce;
  K.a11y.announce = (m) => said.push(m);
  K.ui.toast("Seat saved.");
  K.a11y.announce = real;
  eq(said, ["Seat saved."], "the toast announces once");
});

/* ---------------- C ---------------- */
step("C · CL-27: Find new without AniList says so first and adds nothing", async () => {
  const ms = read("js/modules/mediasearch.js");
  assert(!/AniList isn't connected — added locally only/.test(ms), "the AniList reason no longer claims a local add");
  K.mediaSearch.open("anime");
  for (let i = 0; i < 10 && !q("[data-ui~='msearch.connect']"); i++) await app.settle();
  const note = q("[data-ui~='msearch.connect']");
  assert(note && /Connect AniList/.test(note.textContent), "CL-27: the dialog says AniList must be connected");
  assert(/disabled = noAni/.test(ms), "+ Add is disabled while AniList is not connected");
  closeDialogs();
  await app.settle();
});

step("C · CL-30: by design (review B), and the copy no longer promises a percentage", async () => {
  const vn = read("js/modules/vn.js");
  assert(!/\["percent", /.test(vn), "review B keeps the percentage out of the choice (smoke54)");
  assert(!/or set a percentage/.test(vn), "the empty note does not offer what cannot be done");
  assert(K.mediadb.normalise({ module: "vn", title: "x", progressMode: "percent" }).progressMode === "percent", "an older percentage entry still reads");
});

step("C · CL-37: Manage lists leaves AniList's lists to AniList", async () => {
  await p((done) => K.mediadb.setKV("customLists.anime", ["Faves", "Mine"], done));
  K.media.mirrorOpts("anime", ["Faves"]);
  await app.settle();
  const ani = await new Promise((res) => K.mediadb.getKV("aniLists.anime", (e, v) => res(v)));
  eq(ani, ["Faves"], "the mirror records the lists AniList holds");
  K.show("anime");
  for (let i = 0; i < 10 && !q(".k-mrail-manage"); i++) await app.settle();
  q(".k-mrail-manage").click();
  for (let i = 0; i < 10 && !q("[data-ui~='cl.ani-list']"); i++) await app.settle();
  const dlg = q("[data-ui~='cl.dialog']") || D;
  const aniRow = q("[data-ui~='cl.ani-list']", dlg);
  assert(aniRow && /Faves/.test(aniRow.textContent) && /On AniList/.test(aniRow.textContent), "CL-37: Faves reads as AniList's");
  assert(!qa("button", aniRow).length, "CL-37: no Rename or Delete for an AniList list");
  const mine = qa(".k-mlists-row", dlg).find((r) => { const i = q("input", r); return i && i.value === "Mine"; });
  assert(mine && qa("button", mine).length === 2, "an app-only list keeps Rename and Delete");
  closeDialogs();
  await app.settle();
});

step("C · CL-20: the purchase toast was already one toast with Undo", async () => {
  const w = read("js/modules/wishlistpage.js");
  assert(/KOS\.ui\.toast\(msg, !!err, \{ label: "Undo", run: undoPurchase \}\)/.test(w), "one composed purchase toast");
});

/* ---------------- E ---------------- */
step("E · Code: a card added after its skill was proven is scheduled, and its pass gives the fourth check", async () => {
  const C = K.code, st = K.store.state.code;
  const ago = W.Date.now() - 20 * 86400000;
  st.proven = st.proven || {}; st.cards = st.cards || {};
  st.proven.ipo = { at: ago, by: "task", id: "1.8-receipt", grade: null };
  delete st.cards["u1-ipo"];
  eq(C.scheduleMissed() >= 1, true, "the missed card is scheduled");
  const s = st.cards["u1-ipo"];
  assert(s && s.due <= K.srs.todayISO() && s.reps === 0, "due now, as a first proof 20 days ago would have made it");
  const due = JSON.stringify(s);
  C.scheduleMissed();
  eq(JSON.stringify(st.cards["u1-ipo"]), due, "idempotent: never re-dated");
  assert(C.dueCards().some((r) => r.id === "u1-ipo"), "it is in Code's retrieval queue");
  C.recordCard("u1-ipo", { passed: true, tries: 1, secs: 30 });
  eq(C.evidence("1.8").checks[3], true, "passing it gives 1.8 its fourth check");
});

/* ---------------- D ---------------- */
step("D · CR-06: the section strip scrolls itself and gets arrows when it overflows", async () => {
  const css = read("css/components.css");
  assert(/\.k-subnav \{[^}]*min-inline-size: 0;[^}]*overflow-x: auto;[^}]*scrollbar-width: none;/.test(css), "the strip is its own scroller");
  assert(/if \(!compact\.matches && subnav\.scrollWidth <= subnav\.clientWidth \+ 1\) \{ unwrapSubnav\(\); return; \}/.test(read("js/modules/mobile-shell.js")),
    "a wider strip that overflows keeps the arrow scroller");
  eq(app.errors, [], "no page errors across smoke245");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); }
    catch (err) { failed++; console.error("  FAIL " + name + "\n       " + (err && err.stack || err)); }
  }
  if (failed) { console.error("\nsmoke245: " + failed + " failed"); process.exit(1); }
  console.log("\nsmoke245: all " + steps.length + " passed");
  process.exit(0);
})();

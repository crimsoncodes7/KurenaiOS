/* Kurenai OS — smoke269.test.js
   Boot headroom (24 December 2026): four parts left boot for the page that
   uses them, 179 KB. Each opens cold as it does warm: complete the first
   time, with no early read and no error.

     A · the files moved, each in one bundle and never at boot too (the cap on
         what boot reads is smoke242 and smoke247)
     B · Creatives' pages (modules/creatives.js, page-creatives): the nav's
         page list is at boot, the desk and every page wait and then draw
         whole, a piece opens from Search or a report
     C · the Daily Review sheet (dayreview.js, page-dayreview): the chip needs
         no bundle; the sheet loads on the first
         press, once, at the step asked for; Later puts it back in the chip
     D · the auto-open asks again after the load: a dialog or a task page
         that began meanwhile keeps the review in its chip
     E · the examiner's reports (exam-reports.js, exam-index): a read before
         the bundle is a recorded miss; the exam pages read the whole of them
     F · Mind's drawing kit (mindui.js, mindtree.js, page-mind)

   Run: node tools/smoke269.test.js */
"use strict";
const fs = require("fs"), path = require("path");
const { boot, ROOT } = require("./lib/app-harness");
const steps = [], step = (n, f) => steps.push([n, f]);
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + String(JSON.stringify(a)).slice(0, 300) + ", want " + String(JSON.stringify(b)).slice(0, 300)); }

async function lazy(o) { const a = await boot(Object.assign({ lazy: true, lazyTrace: true }, o || {})); await a.settle(); return a; }
const q = (a, ui) => a.document.querySelector(`[data-ui~='${ui}']`);
const qa = (a, ui) => [...a.document.querySelectorAll(`[data-ui~='${ui}']`)];
const waiting = (a) => q(a, "lazy.wait");
const misses = (a) => a.lazy.misses.map((m) => m.split("\n").slice(0, 3).join(" < "));
const clean = (a, m) => { eq(misses(a), [], m + ": nothing read early"); eq(a.errors.concat(a.consoleErrors), [], m + ": no errors"); };
async function opens(a, view, arg, name) {
  a.KOS.show(view, arg); await a.settle(); await a.settle();
  assert(!waiting(a), name + " drew");
  const main = a.document.getElementById("main");
  assert(main.textContent.trim().length > 60, name + " has its page: " + main.textContent.trim().length);
}

step("A · each file rides one bundle, and boot has none of them", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), held = {};
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) for (const x of m[2].matchAll(/src="([^"]+)"/g)) held[x[1]] = m[1];
  eq(["js/modules/creatives.js", "js/modules/dayreview.js", "js/data/exam-reports.js", "js/core/mindui.js", "js/core/mindtree.js"].map((f) => held[f]),
    ["page-creatives", "page-dayreview", "exam-index", "page-mind", "page-mind"], "their bundles");
  assert(!held["js/modules/reviewchip.js"], "the chip stays at boot");
  const tags = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]);
  Object.keys(held).forEach((f) => eq(tags.filter((t) => t === f).length, 1, f + " has one tag, so it is never at boot too"));
});

step("B · Creatives opens whole the first time", async () => {
  const a = await lazy(), K = a.KOS;
  assert(!K.lazy.ready("page-creatives") && !K.crDesk, "not here at boot");
  eq(K.crSpaces.map((s) => s.pages.map((p) => p[0]).join(" ")), ["path sketchbook refs log portfolio", "path drills toolkit log portfolio", "path write prompts log portfolio"], "the nav's pages are");
  K.show("subject", "creatives");
  assert(waiting(a), "the desk waits for its bundle rather than drawing an empty one");
  await a.settle(); await a.settle();
  assert(!waiting(a) && q(a, "cr.hero"), "then the desk is whole");
  clean(a, "the desk"); a.window.close();
  for (const p of ["path", "sketchbook", "toolkit", "prompts", "log", "portfolio", "settings"]) {
    const c = await lazy(); await opens(c, "creatives", { page: p }, "creatives " + p); clean(c, p); c.window.close();
  }
  /* a piece opened from Search or a report, with no Creatives page before it */
  const d = await lazy(), before = d.KOS.crOpenWork;
  const w = await new Promise((r) => { let got = d.KOS.creatives.addWork({ title: "Two mugs", kind: "text", track: "write" }, { text: "The first mug was chipped." }, (e, x) => r(x || got)); d.settle(); });
  const id = (w && w.id) || d.KOS.creatives.works()[0].id;
  d.KOS.crOpenWork(id); for (let i = 0; i < 5; i++) await d.settle();
  assert(d.KOS.crOpenWork !== before, "the real one took the forwarder's place");
  assert(d.document.querySelector("[role='dialog']") || /Two mugs/.test(d.document.body.textContent), "the piece opened");
  eq(d.errors.concat(d.consoleErrors), [], "no errors"); d.window.close();
  /* a critique's reply is read whatever bundles are in: the request is metered, so it is sent once */
  const e = await lazy(), C = e.KOS.creatives, sent = [];
  const wid = C.addWork({ lesson: "W1.1", study: "a", title: "One", kind: "text", track: "write" }, { text: "The kettle hisses." });
  await opens(e, "creatives", { page: "check", id: wid }, "creatives check");
  assert(!e.KOS.lazy.ready("ink-ui"), "the pen is not in");
  e.KOS.ai.chat = (cat, req, cb) => { sent.push(req); setTimeout(() => cb(null, { text: '```json\n{"worked": "Each sentence does one thing.", "next": "Swap one weak verb."}\n```' }), 0); return 1; };
  q(e, "cr.critique-open").click(); for (let i = 0; i < 20 && !q(e, "cr.critique-send"); i++) await e.settle();
  q(e, "cr.critique-send").click(); for (let i = 0; i < 20 && !q(e, "cr.critique-keep"); i++) await e.settle();
  assert(sent.length === 1 && q(e, "cr.critique-keep"), "one request, and its reply shows");
  e.window.close();
});

const DAY = "2026-10-06";
step("C · the review's chip is there at once, and its sheet on the first press", async () => {
  const a = await lazy({ clock: DAY + "T07:05:00" }), K = a.KOS;
  K.reviewSheet.chip();
  assert(q(a, "review.chip") && !K.lazy.ready("page-dayreview"), "the chip needs no bundle");
  eq([K.reviewSheet.isOpen(), K.reviewSheet.slot()], [false, null], "nothing is open");
  K.reviewSheet.close();                                           /* nothing to close: no error */
  K.reviewSheet.open("morning"); K.reviewSheet.open("morning", { step: 1 });
  assert(!q(a, "review.sheet"), "it is loading");
  await a.settle(); await a.settle();
  eq(qa(a, "review.sheet").length, 1, "two presses, one sheet");
  assert(qa(a, "review.step-tab").length >= 2 && q(a, "review.body").textContent.trim(), "it is whole");
  eq([K.reviewSheet.isOpen(), K.reviewSheet.slot()], [true, "morning"], "and says so");
  q(a, "review.later").click(); await a.settle();
  assert(!q(a, "review.sheet") && q(a, "review.chip"), "Later puts it back in the chip");
  eq(K.store.state.ui.review.minimised, { slot: "morning", day: K.routines.routineDay(), step: 1 }, "at the step the last press asked for");
  clean(a, "the review"); a.window.close();
  /* the Reminders page's "Place in a free block" needs no sheet */
  const b = await lazy({ clock: DAY + "T07:05:00" }), BK = b.KOS;
  const menu = BK.reviewSheet.placeControl({ title: "Read chapter 4", estimateMins: 30 }, [{ from: "16:40", to: "18:00", mins: 80 }], { day: DAY });
  assert(menu && /Place in a free block/.test(menu.textContent) && !BK.lazy.ready("page-dayreview"), "the free-block menu");
  menu.click(); await b.settle();
  const item = [...b.document.querySelectorAll("[role='menuitem']")].find((x) => /16:40/.test(x.textContent));
  assert(item && /16:40–17:10/.test(item.textContent), "its times: " + (item && item.textContent));
  b.window.close();
});

/* an account that has opened a review before, so the next opens by itself */
function known(K) { K.dayReview.markShown("evening", "2026-10-05"); const d = K.store.state.dayReview = K.store.state.dayReview || {}; d.days = d.days || {}; if (!Object.keys(d.days).length) d.days["2026-10-05"] = { evening: { state: "done" } }; if (K.store.state.ui.review) { delete K.store.state.ui.review.lastShown; delete K.store.state.ui.review.minimised; } }
step("D · the auto-open asks again once the sheet has loaded", async () => {
  const a = await lazy({ clock: DAY + "T07:05:00" }); known(a.KOS);
  a.KOS.reviewSheet.maybeOpen(); await a.settle(); await a.settle();
  assert(a.KOS.reviewSheet.isOpen(), "with nothing in the way it opens");
  clean(a, "auto-open"); a.window.close();
  const b = await lazy({ clock: DAY + "T07:05:00" }); known(b.KOS);
  b.KOS.reviewSheet.maybeOpen();
  const box = b.KOS.ui.el("div", { class: "k-dialog-overlay" }, [b.KOS.ui.el("div", { class: "k-dialog" }, [b.KOS.ui.el("button", { type: "button", text: "Close" })])]);
  box.close = () => box.remove();
  b.KOS.ui.openDialog(box, { label: "Something else" });
  await b.settle(); await b.settle();
  assert(b.KOS.lazy.ready("page-dayreview") && !b.KOS.reviewSheet.isOpen(), "a dialog opened meanwhile is not covered");
  assert(q(b, "review.chip"), "the review waits in its chip");
  b.window.close();
  /* a press while the auto-open is loading is a press */
  const c = await lazy({ clock: DAY + "T07:05:00" }); known(c.KOS);
  c.KOS.reviewSheet.open("morning"); c.KOS.reviewSheet.maybeOpen();
  await c.settle(); await c.settle();
  assert(c.KOS.reviewSheet.isOpen(), "the press wins"); c.window.close();
});

step("E · the examiner's reports", async () => {
  const E = await boot(), real = E.window.KOS_EXAMS.reports, pids = Object.keys(real);
  const a = await lazy(), X = a.window.KOS_EXAMS;
  eq(Object.keys(X.reports), pids, "boot knows which papers have one");
  clean(a, "boot");
  const e = a.KOS.exams.add({ tier: "real_exam", preset: "aqa-7517-1", date: "2027-06-08" });
  await opens(a, "exams", { id: e.id }, "the exam's page");
  clean(a, "the exam's page");
  eq(a.window.KOS_EXAMS.reports, real, "whole, as in an eager boot"); a.window.close();
  /* outside a page: a read says so, loads them and is right the next time */
  const b = await lazy();
  eq(b.window.KOS_EXAMS.reports[pids[0]].notes, [], "an early read is an empty list, not a crash");
  assert(misses(b).some((m) => /KOS_EXAMS\.reports/.test(m)), "and is recorded");
  await new Promise((r) => setTimeout(r, 5)); await b.settle(); await b.settle();
  eq(b.window.KOS_EXAMS.reports[pids[0]].notes.length, real[pids[0]].notes.length, "then it is here");
  b.window.close(); E.window.close();
});

step("F · Mind's drawing kit", async () => {
  const a = await lazy();
  assert(!a.KOS.mindUI && !a.KOS.mindTree, "not at boot");
  a.KOS.show("home"); await a.settle(); clean(a, "Home");
  await opens(a, "subject", "mind", "Mind's desk"); clean(a, "Mind's desk"); a.window.close();
  for (const arg of [{ page: "path" }, { page: "cards" }]) { const b = await lazy(); await opens(b, "mind", arg, "mind " + arg.page); clean(b, "mind " + arg.page); b.window.close(); }
  const c = await lazy(); c.KOS.studyLock && (c.KOS.studyLock.lockFor = () => null);
  await opens(c, "ref", { subject: "mind", ref: c.KOS.hub.LEAVES.mind[0].ref }, "a Mind lesson"); clean(c, "a Mind lesson"); c.window.close();
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + (e && e.stack || e)); }
  }
  console.log(failed ? `\nsmoke269: ${failed} of ${steps.length} step(s) failed` : `\nsmoke269: all ${steps.length} steps passed`);
  process.exit(failed ? 1 : 0);
})();

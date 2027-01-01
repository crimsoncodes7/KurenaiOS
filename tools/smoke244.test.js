/* Kurenai OS — smoke244.test.js
   kos-qol-18: the W3/W9 items held for the shared core and shell
   (docs/qol/neon/W3_W9_PLAN.md, "Held for Claude").

     A · phone sheet   MG-09/SH-22: on a phone the ▾ sheet offers the
                       section's pages AND the page's own [data-phone-tabs]
                       (Money, Goals), the tabs grouped under a caption;
                       the title names the tab. SH-08: the sheets close when
                       the window widens past 700px. SH-09: a labelled
                       group in the ⋯ sheet keeps its caption.
     B · menus         SY-10: a header menu stays open through a redraw,
                       and an open menu in the page holds a background
                       redraw. CL-04 Seasonal/Mangaka light their vault;
                       CO-23 a Code page lights its rail item. AX-17
                       arrow keys move along a tab strip.
     C · shell         SH-33 the iPad rail closes on Escape, is not saved
                       narrow; SH-24 the Back button only in a standalone
                       PWA; SH-26 the bell's Mark all is last and undoable;
                       SH-39 #node-count is not live; SH-15 document.title
                       follows the page; SH-45 the sync dot's states.
     D · held items    SH-12 the review chip's menu names the review and a
                       Skip can be undone; PR-33 an event may end after
                       midnight; CR-34 the sprint measures its own words;
                       AA-18 no dead "Simple data requests" route; AA-19
                       Ask first pauses any tool; AA-24 the copy says files
                       upload on their own.

   Run: node tools/smoke244.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const { boot, ROOT } = require("./lib/app-harness");

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

let app, W, K, D;
const q = (s, r) => (r || D).querySelector(s);
const qa = (s, r) => [...(r || D).querySelectorAll(s)];
/* a window whose width the suite sets; every query re-reads it */
let width = 402;
const mqls = [];
function fakeMatchMedia(w) {
  w.matchMedia = (qs) => {
    const max = /max-width:\s*(\d+)px/.exec(qs), min = /min-width:\s*(\d+)px/.exec(qs);
    const ls = [];
    const o = {
      media: qs,
      get matches() {
        if (max) return width <= +max[1];
        if (min) return width >= +min[1];
        if (/hover:\s*none|pointer:\s*coarse/.test(qs)) return width <= 1180;
        return false;
      },
      addEventListener(ev, fn) { if (ev === "change") ls.push(fn); },
      removeEventListener(ev, fn) { const i = ls.indexOf(fn); if (i >= 0) ls.splice(i, 1); },
      addListener(fn) { ls.push(fn); }, removeListener(fn) { const i = ls.indexOf(fn); if (i >= 0) ls.splice(i, 1); },
      _fire() { ls.slice().forEach((fn) => fn({ matches: o.matches, media: qs })); }
    };
    mqls.push(o);
    return o;
  };
}
async function resize(w) { width = w; mqls.forEach((m) => m._fire()); await app.settle(); }
function closeDialogs() { qa("[data-ui~='ui.dialog-overlay']").forEach((o) => o.close ? o.close() : o.remove()); }

step("boot at phone width", async () => {
  app = await boot({ before: fakeMatchMedia });
  W = app.window; K = app.KOS; D = app.document;
  eq(app.errors, [], "boot errors");
});

/* ---------------- A ---------------- */
step("A · MG-09/SH-22: the ▾ sheet offers Money's own tabs, grouped and captioned", async () => {
  for (const view of ["money", "goals"]) {
    K.show(view);
    await app.settle();
    const tabs = qa("#main [data-phone-tabs] [role='tab']").map((t) => t.textContent.trim());
    assert(tabs.length > 1, view + ": the page has tabs");
    const sw = q("[data-ui~='shell.section-switch']");
    assert(sw, view + ": the title bar has the ▾ switch");
    sw.click();
    await app.settle();
    const sheet = q("[data-ui~='shell.section-sheet']");
    assert(sheet, view + ": the section sheet opens");
    const rows = qa("[data-ui~='shell.section-destination']", sheet);
    const fromTabs = rows.filter((r) => r.getAttribute("data-src") === "tabs").map((r) => r.textContent.replace("✓", "").trim());
    eq(fromTabs.length, tabs.length, view + ": every tab is offered");
    assert(rows.some((r) => r.getAttribute("data-src") === "subnav"), view + ": the section's pages are still offered");
    const grp = q("[role='group']", sheet);
    assert(grp && /views$/.test(grp.getAttribute("aria-label")) && q(".k-msheet-cap", grp), view + ": the tabs sit in a captioned group");
    eq(rows.filter((r) => r.getAttribute("aria-current") === "true").length, 1, view + ": one tab is current");
    closeDialogs();
    await app.settle();
  }
  /* picking a tab from the sheet switches it, and the title names it */
  K.show("money");
  await app.settle();
  q("[data-ui~='shell.section-switch']").click();
  await app.settle();
  const other = qa("[data-ui~='shell.section-destination'][data-src='tabs']").find((r) => r.getAttribute("aria-current") !== "true");
  const want = other.textContent.replace("✓", "").trim();
  other.click();
  await app.settle();
  const sel = q("#main [data-phone-tabs] [role='tab'][aria-selected='true']");
  assert(sel && sel.textContent.trim() === want, "the tab picked in the sheet is selected: " + (sel && sel.textContent));
  assert(q(".k-ptitle-h").textContent.includes(" · " + want), "the title names the tab: " + q(".k-ptitle-h").textContent);
});

step("A · SH-08: the ▾ and ⋯ sheets close when the window widens past 700px", async () => {
  K.show("money");
  await app.settle();
  q("[data-ui~='shell.section-switch']").click();
  await app.settle();
  assert(q("[data-ui~='shell.section-sheet']"), "open at 402");
  await resize(1180);
  assert(!q("[data-ui~='shell.section-sheet']"), "SH-08: closed at 1180");
  await resize(402);
  eq(app.errors, [], "no errors");
});

step("A · SH-09: a labelled group in the ⋯ sheet keeps its caption", async () => {
  const src = read("js/modules/mobile-shell.js");
  assert(/data-phone-caption/.test(src) && /role"\) === "group" && n\.getAttribute\("aria-label"\)/.test(src), "openTools captions a labelled group");
  assert(/\.k-msheet-cap\s*\{/.test(read("css/layout.css")), "the caption has its style");
});

/* ---------------- B ---------------- */
step("B · SY-10: a header menu survives a redraw; a page menu holds a background one", async () => {
  K.show("home");
  await app.settle();
  const bell = q("#notify-mount [data-ui~='ui.menu-button']");
  assert(bell, "the bell is a menu");
  bell.click();
  await app.settle();
  eq(bell.getAttribute("aria-expanded"), "true", "the bell opened");
  K.rerender();
  await app.settle();
  eq(bell.getAttribute("aria-expanded"), "true", "SY-10: the header menu is still open after a redraw");
  K.show("calendar");
  await app.settle();
  eq(bell.getAttribute("aria-expanded"), "false", "a real navigation still closes it");
  /* a menu in the page holds a background redraw */
  const m = K.ui.menu({ label: "Probe", items: [{ label: "One", onSelect() {} }] });
  q("#main").appendChild(m);
  m.click();
  await app.settle();
  eq(m.getAttribute("aria-expanded"), "true", "the page menu opened");
  assert(K.ui.menuOpenIn(q("#main")), "menuOpenIn sees it");
  K.changes.note(["calendar"], { source: "device" });
  await app.settle();
  assert(m.isConnected && m.getAttribute("aria-expanded") === "true", "SY-10: the background redraw waited for the menu");
  assert(/return "menu"/.test(read("js/core/redraw.js")), "holdReason has a menu reason");
  D.body.dispatchEvent(new W.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await app.settle();
});

step("B · CL-04 / CO-23: Seasonal, Mangaka and Code pages light their rail item", async () => {
  await resize(1440);
  const lit = () => qa("#rail [aria-current='page'], #subnav [aria-current='page']").map((n) => n.textContent.trim()).join(" | ");
  K.show("seasonal");
  await app.settle();
  assert(/Anime/.test(lit()), "CL-04: Seasonal lights Anime: " + lit());
  K.show("mangaka");
  await app.settle();
  assert(/Books|Manga/.test(lit()), "CL-04: Mangaka lights Books: " + lit());
  for (const [page, label] of [["retrieval", "Retrieval"], ["kata", "Katas"], ["weekend", "Projects"], ["skills", "Skill map"], ["map", "Curriculum map"]]) {
    K.show("code", { page });
    await app.settle();
    assert(lit().split(" | ").includes(label), `CO-23: Code's ${page} page lights ${label}: ` + lit());
  }
  await resize(402);
});

step("B · AX-17: arrow keys move along a tab strip", async () => {
  await resize(1440);
  K.show("money");
  await app.settle();
  const tabs = qa("#main [role='tablist'] [role='tab']");
  assert(tabs.length > 2, "money has a tab strip");
  tabs[0].focus();
  tabs[0].dispatchEvent(new W.KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
  eq(D.activeElement, tabs[1], "ArrowRight moves to the next tab");
  tabs[1].dispatchEvent(new W.KeyboardEvent("keydown", { key: "End", bubbles: true }));
  eq(D.activeElement, tabs[tabs.length - 1], "End moves to the last");
  tabs[tabs.length - 1].dispatchEvent(new W.KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
  eq(D.activeElement, tabs[0], "ArrowRight wraps");
  await resize(402);
});

/* ---------------- C ---------------- */
step("C · SH-33: the narrow rail closes on Escape and is not saved open", async () => {
  await resize(1180);
  const btn = D.getElementById("rail-toggle") || q("[data-ui~='shell.rail-toggle']");
  const src = read("js/main.js");
  assert(/railOpenNarrow = false/.test(src), "SH-33: boot starts the narrow rail closed");
  assert(/key !== "Escape"/.test(src) && /swallow/.test(src), "SH-33: Escape and an outside tap close it");
  if (btn) {
    btn.click();
    await app.settle();
    D.dispatchEvent(new W.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await app.settle();
    eq(K.store.state.ui.railOpenNarrow, false, "SH-33: Escape closed it");
  }
  await resize(402);
});

step("C · SH-24/SH-39/SH-15/SH-45/SH-26: the shell's small things", async () => {
  const back = q("[data-ui~='shell.back']");
  assert(back && back.hidden, "SH-24: Back is there and hidden outside a standalone PWA");
  assert(!D.getElementById("node-count").hasAttribute("aria-live"), "SH-39: #node-count is not live");
  K.show("home");
  await app.settle();
  assert(/^Home — Kurenai OS$/.test(D.title), "SH-15: Home is named, not its greeting: " + D.title);
  K.show("calendar");
  await app.settle();
  await new Promise((r) => setTimeout(r, 90));
  assert(/ — Kurenai OS$/.test(D.title) && /Calendar/.test(D.title), "SH-15: the title names the page: " + D.title);
  K.show("money");
  await app.settle();
  await new Promise((r) => setTimeout(r, 90));
  assert(/Money/.test(D.title), "SH-15: it follows the page: " + D.title);
  assert(!/Study Atelier/.test(read("js/modules/focus.js")), "Focus no longer writes the old title");
  const cu = read("js/modules/cloudui.js");
  assert(/signedOut: "out"/.test(cu) && /offline: "offline"/.test(cu), "SH-45: the dot has signed-out and offline states");
  assert(/k-syncdot:is\(\[data-sync="out"\],\s*\[data-sync="offline"\]\)/.test(read("css/layout.css")), "SH-45: they draw differently");
  /* SH-26 */
  K.notify.push({ id: "t244a", kind: "reminder", title: "One" });
  K.notify.push({ id: "t244b", kind: "reminder", title: "Two" });
  await app.settle();
  const bell = q("#notify-mount [data-ui~='ui.menu-button']");
  bell.click();
  await app.settle();
  const panel = q(".k-nt-pop");
  const mark = q("[data-ui~='notify.mark-all']", panel);
  assert(mark, "Mark all is offered");
  const list = q(".k-nt-pop-list", panel);
  assert(list && (list.compareDocumentPosition(mark) & W.Node.DOCUMENT_POSITION_FOLLOWING), "SH-26: Mark all comes after the list");
  mark.click();
  await app.settle();
  eq(K.notify.unreadCount ? K.notify.unreadCount() : K.notify.all().filter((n) => !K.store.state.notify.read[n.id]).length, 0, "all read");
  K.notify.markUnread(["t244a", "t244b"]);
  assert(!K.store.state.notify.read.t244a && !K.store.state.notify.read.t244b, "SH-26: markUnread puts them back");
});

/* ---------------- D ---------------- */
step("D · SH-12: the chip's menu names the review and a Skip can be undone", async () => {
  const src = read("js/modules/reviewchip.js");
  assert(/"Skip the " \+ low/.test(src) && /"Open the "/.test(src), "SH-12: the items name the review");
  assert(/label: "Undo", run: function \(\) \{ if \(V\(\)\.unskip/.test(src), "SH-12: Skip offers Undo");
  const V = K.dayReview;
  V.finish("evening", "skipped");
  eq(V.unskip("evening"), true, "unskip undoes a skip");
  eq(V.unskip("evening"), false, "and only a skip");
  V.finish("evening", "done");
  eq(V.unskip("evening"), false, "a done review is never unskipped");
});

step("D · PR-33: an event may end after midnight", async () => {
  const ev = K.calendar.normalise({ title: "Late", date: "2026-12-14", time: "22:00", endTime: "01:30" });
  eq(ev.endTime, "01:30", "PR-33: an earlier end is kept (it runs into the next day)");
  const same = K.calendar.normalise({ title: "Typo", date: "2026-12-14", time: "22:00", endTime: "22:00" });
  eq(same.endTime, null, "an end AT the start is still dropped");
  assert(/next day/.test(read("js/modules/calendar.js")), "the range says next day");
  assert(/\+ 1440\) % 1440/.test(read("js/modules/calpage.js")), "the agenda's span wraps midnight");
  assert(/w\.end < w\.time \? addDays/.test(read("js/core/extgcal.js")), "Google gets the next day's end");
});

step("D · CR-34 / AA-18 / AA-19 / AA-24", async () => {
  const cw = read("js/modules/crwrite.js");
  assert(/words this sprint/.test(cw) && /from: words\(area\.value\)/.test(cw), "CR-34: the sprint counts words from its own start");
  assert(!/Simple data requests/.test(read("js/modules/assistantpage.js")), "AA-18: no dead route row");
  assert(/cat === "crud"/.test(read("js/modules/assistantpage.js")), "AA-18: the routing footer leaves out the unused crud route");
  assert(/tool\.tier === "consequential" \|\| mode === "ask"/.test(read("js/core/aiorchestrator.js")), "AA-19: Ask first pauses any tier");
  assert(!/upload only with Sync files now/.test(read("js/modules/cloudui.js")), "AA-24: the copy says files upload on their own");
  eq(app.errors, [], "no page errors across smoke244");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); }
    catch (err) { failed++; console.error("  FAIL " + name + "\n       " + (err && err.stack || err)); }
  }
  if (failed) { console.error("\nsmoke244: " + failed + " failed"); process.exit(1); }
  console.log("\nsmoke244: all " + steps.length + " passed");
  process.exit(0);
})();

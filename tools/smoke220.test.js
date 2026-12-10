/* Kurenai OS — smoke220.test.js
   The handwriting page on an iPad (asked for 10 December 2026, kos-qol-13):

     A · toolbar   ONE row: `.k-ink-bar` never wraps (N2 had made it two);
                   at an iPad's page column (container <= 48rem) the tools
                   close up and the ink and paper pickers show their swatch
                   and ▾ only, their words clipped for screen readers (never
                   display: none, so the button keeps its name); narrower
                   (<= 43.5rem: a Mac with the Inspector, Side by side) the
                   tools show icons only and only they scroll, so Undo,
                   Redo, Paper and Float are always in view (EX-58)
     B · spacing   an empty pager slot takes no row, and the toolbar's
                   sticky padding is not a second gap under the page's rows
     C · chips     the lasso's chips under a selection at the foot of the
                   page go above it, and at the right edge move left: the
                   whole bar is inside the page, never cut off
     D · paste     a pasted picture lands on the page you are looking at
                   (the one most on screen, not the one written on last), at
                   the top of what shows of it, whole and inside the page,
                   selected with its chips
                   (a table from the toolbar goes the same way)
     E · chip      on a topic page the held-update chip rides the app
                   header beside the bell, never over the tab row

   Run:
     npm install jsdom fake-indexeddb   (one-time)
     node tools/smoke220.test.js                                           */
"use strict";
const fs = require("fs");
const path = require("path");
const { boot } = require("./lib/app-harness");
const ROOT = path.resolve(__dirname, "..");

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }

let app, K, I, $, $$, desk = null;
const SID = "compsci", REF = "4.2.1.3", DOC = "topic:compsci:4.2.1.3";
/* jsdom lays nothing out: a page is 700 px wide (scale 0.7) and its chip
   bar 480 × 40 */
const PAGE_W = 700, PAGE_H = 990, CHIPS_W = 480, CHIPS_H = 40;
function layout(w) {
  const H = w.HTMLElement.prototype;
  const is = (el, c) => el.classList && el.classList.contains(c);
  Object.defineProperty(H, "clientWidth", { configurable: true, get() { return is(this, "k-ink-page") ? PAGE_W : 0; } });
  Object.defineProperty(H, "clientHeight", { configurable: true, get() { return is(this, "k-ink-page") ? PAGE_H : 0; } });
  Object.defineProperty(H, "offsetWidth", { configurable: true, get() { return is(this, "k-ink-chips") ? CHIPS_W : 0; } });
  Object.defineProperty(H, "offsetHeight", { configurable: true, get() { return is(this, "k-ink-chips") ? CHIPS_H : 0; } });
}
function stub(live) {
  live.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 1414, right: 1000, bottom: 1414 });
}
function pev(target, type, x, y, kind) {
  const e = new app.window.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, buttons: type === "pointerup" ? 0 : 1 });
  Object.defineProperty(e, "pointerType", { value: kind || "mouse" });
  Object.defineProperty(e, "pointerId", { value: 1 });
  Object.defineProperty(e, "pressure", { value: kind === "pen" ? 0.4 : 0 });
  target.dispatchEvent(e);
}
function draw(live, pts, kind) {
  pev(live, "pointerdown", pts[0][0], pts[0][1], kind);
  pts.slice(1).forEach((p) => pev(live, "pointermove", p[0], p[1], kind));
  pev(live, "pointerup", pts[pts.length - 1][0], pts[pts.length - 1][1], kind);
}
const key = (k) => app.document.dispatchEvent(new app.window.KeyboardEvent("keydown", { key: k, bubbles: true }));
async function settle(n) { for (let i = 0; i < (n || 3); i++) await app.settle(); }
function live(i) { const l = $$(".k-ink-live")[i || 0]; stub(l); return l; }
const px = (n, v) => parseFloat(n.style.getPropertyValue(v));
async function pages() { return new Promise((r) => I.listPages(DOC, (e, p) => r(p || []))); }

step("boot and open the Handwritten tab", async () => {
  app = await boot({ clock: "2026-12-10T10:00:00", before: layout });
  K = app.KOS; I = K.ink;
  $ = (s) => app.document.querySelector(s);
  $$ = (s) => [...app.document.querySelectorAll(s)];
  await app.settle();
  const make = K.inkUI.desk;
  K.inkUI.desk = function () { const d = make.apply(this, arguments); desk = d; return d; };
  K.show("ref", { subject: SID, ref: REF });
  await settle();
  $("[data-tab='ink']").click();
  await settle(4);
  assert($("[data-ui~='ink.toolbar']"), "the toolbar");
  assert(desk && desk.placeImage, "the tab's desk");
  eq(app.errors, [], "boot errors");
});

step("A · the toolbar is one row; the pickers close up at an iPad's width", () => {
  const css = fs.readFileSync(path.join(ROOT, "css/views/ink.css"), "utf8");
  const bar = (css.match(/^\.k-ink-bar \{([^}]*)\}/m) || [])[1] || "";
  assert(/flex-wrap:\s*nowrap/.test(bar), "the bar's own rule keeps one row: " + bar.slice(0, 80));
  const wraps = [...css.matchAll(/\.k-ink-bar\s*\{([^}]*)\}/g)].filter((m) => /flex-wrap:\s*wrap/.test(m[1]));
  eq(wraps.length, 0, "no rule wraps the bar at any size");
  const cq = (css.match(/@container \(max-width: 48rem\) \{([\s\S]*?)\n\}/) || [])[1] || "";
  assert(/k-ink-colour-btn, \.k-ink-paper-btn\) > span:not\(\.k-ink-dot, \.k-btn-caret\) \{[^}]*clip-path: inset\(50%\)/.test(cq), "the pickers' words are clipped at an iPad's width");
  assert(!/k-ink-(colour|paper)-btn[^{]*\{[^}]*display:\s*none/.test(cq), "never removed (the button keeps its name)");
  /* narrower (a Mac column with the Inspector, Side by side): icons only,
     and only the tools scroll, so Undo, Redo, Paper and Float stay in view */
  const cq2 = (css.match(/@container \(max-width: 43\.5rem\) \{([\s\S]*?)\n\}/) || [])[1] || "";
  assert(/\.k-ink-tool-l \{[^}]*clip-path: inset\(50%\)/.test(cq2), "the tools' names are clipped, not removed");
  assert(/\.k-ink-bar > \.k-ink-group:first-child \{[^}]*overflow-x: auto/.test(cq2) && /:not\(:first-child\) \{ flex: none; \}/.test(cq2), "only the tools scroll");
  assert(/pointer: coarse\) \{ \.k-ink-tool \{ min-inline-size: var\(--hit-coarse\)/.test(cq2), "44 px on touch (invariant 69)");
  const btn = $("[data-ui~='ink.colour-btn']");
  assert(btn && /Ink · Medium/.test(btn.textContent), "the ink picker still says what it holds");
});

step("B · no empty row and no double gap above the toolbar", () => {
  const study = fs.readFileSync(path.join(ROOT, "css/views/study.css"), "utf8");
  assert(/\.k-topic-pages:empty \{ display: none; \}/.test(study), "an empty pager slot takes no row");
  const ink = fs.readFileSync(path.join(ROOT, "css/views/ink.css"), "utf8");
  assert(/\.k-ink-tab > \.k-ink-barwrap:first-child \{ margin-block-start: calc\(-1 \* var\(--sp-6\)\); \}/.test(ink), "the sticky padding is taken back above the bar");
});

step("C · the selection's chips stay inside the page, at its foot and its right edge", async () => {
  K.store.state.ui.ink.lasso = "box";
  key("p");
  /* a line along the foot of the page, at its right edge */
  const foot = []; for (let i = 0; i < 20; i++) foot.push([700 + i * 14, 1370 + (i % 2) * 6]);
  draw(live(), foot, "pen");
  await settle(4);
  key("l");
  const l = live();
  pev(l, "pointerdown", 680, 1350, "pen"); pev(l, "pointermove", 850, 1390, "pen"); pev(l, "pointermove", 990, 1405, "pen"); pev(l, "pointerup", 990, 1405, "pen");
  await settle(2);
  const chips = $("[data-ui~='ink.selection']");
  assert(chips, "the box selected the line");
  const x = px(chips, "--ink-chip-x"), y = px(chips, "--ink-chip-y");
  assert(y >= 4 && y + CHIPS_H <= PAGE_H - 4, "the bar is inside the page's height: y " + y);
  assert(x >= 4 && x + CHIPS_W <= PAGE_W - 4, "the bar is inside the page's width: x " + x);
  assert(y < 1350 * 0.7, "it went above the selection, the foot having no room: y " + y);
  key("Escape"); key("p");
  K.store.state.ui.ink.lasso = "free";
  eq(app.errors, [], "no errors");
});

step("D · a pasted picture lands on the page in view, inside it, selected", async () => {
  /* a second page, then page 2 on screen and page 1 scrolled up out of it */
  const before = (await pages()).length;
  if ($$(".k-ink-page").length < 2) {
    const add = $$("[data-ui~='ink.add-page'], [data-ui~='ink.page-add']")[0];
    if (add) add.click(); else draw(live(), [[100, 1400], [200, 1405]], "pen");
    await settle(6);
  }
  const hosts = $$(".k-ink-page");
  assert(hosts.length >= 2, "two pages: " + hosts.length + " (had " + before + ")");
  const rect = (top) => () => ({ left: 0, top, width: PAGE_W, height: PAGE_H, right: PAGE_W, bottom: top + PAGE_H });
  hosts[0].getBoundingClientRect = rect(-900);
  hosts[1].getBoundingClientRect = rect(100);
  const bar = $("[data-ui~='ink.toolbar']");
  bar.getBoundingClientRect = () => ({ left: 0, top: 0, width: PAGE_W, height: 60, right: PAGE_W, bottom: 60 });
  app.window.innerHeight = 1100;
  /* the first page was the one written on last */
  const v = desk.inView();
  assert(v && v.sf.host === hosts[1], "the page on screen is the one in view");
  const seen = v.sf.page.id, other = desk.surfaces.find((x) => x !== v.sf).page.id;
  const count = async () => { const o = {}; (await pages()).forEach((p) => { o[p.id] = p.items.length; }); return o; };
  desk.active = desk.surfaces.find((x) => x !== v.sf);   /* written on last */
  const n1 = await count();
  desk.placeImage("data:image/png;base64,iVBORw0KGgo=", 400, 300);
  await settle(6);
  const n2 = await count();
  eq(n2[other], n1[other], "the page scrolled away got nothing");
  eq(n2[seen], (n1[seen] || 0) + 1, "the page on screen got the picture");
  const pg = (await pages()).find((p) => p.id === seen);
  const img = pg.items.filter((it) => it.k === "img").slice(-1)[0];
  assert(img, "the picture is on that page");
  assert(img.y >= 10 && img.y + img.h <= I.pageH(pg) - 10, "whole and inside the page: y " + img.y + " h " + img.h);
  assert(img.y < 300, "at the top of what shows of the page, not under old ink: y " + img.y);
  assert($("[data-ui~='ink.selection']"), "selected, so Move and Resize are right there");
  /* a table goes the same way */
  desk.active = desk.surfaces.find((x) => x !== v.sf);
  const t = desk.placeTable();
  await settle(6);
  const n3 = await count();
  eq([n3[seen], n3[other]], [n2[seen] + 1, n2[other]], "the table is on the page on screen too");
  assert(t.y < 300, "at the top of what shows: y " + t.y);
  eq(app.errors, [], "no errors");
});

step("E · on a topic page the held-update chip rides the app header", async () => {
  const red = fs.readFileSync(path.join(ROOT, "js/core/redraw.js"), "utf8");
  assert(/if \(phone\(\) \|\| m\.querySelector\("\.k-topic-head"\)\)/.test(red), "a topic page hosts the chip in the app header");
  const study = fs.readFileSync(path.join(ROOT, "css/views/study.css"), "utf8");
  assert(!/\.k-topic-steps > \.k-held-chip/.test(study), "no chip floated over the tab row");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + e.message); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? "smoke220: " + failed + " failed" : "smoke220: all " + steps.length + " passed");
  process.exit(failed ? 1 : 0);
})();

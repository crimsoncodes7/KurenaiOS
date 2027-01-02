/* Kurenai OS — smoke209.test.js
   Phase 3 Wave 2 (N2 — 26 P2s + 3 same-function P3 pull-ins).

     A · budget      boot JS <= 5,375,000 B (under 5.15 MiB), lazy index
                     current, run_smoke discovers smoke209.
     B · toast a11y  CARBON-4-pre-8, AX-47, AX-50: #toast exposed without
                     aria-hidden / aria-live; plain rows aria-hidden while
                     action buttons are focusable (no tabindex=-1); hover-only
                     plain-toast pointer-events rule; focusin/focusout hold;
                     iOS touch-only hint avoids "Command Z"; dialogDepth and
                     ink.toolbar guard Cmd/Ctrl+Z; silent Undo announces
                     "Undone · …" while speaking callbacks are not overwritten.
     C · ui core     SY-37 (dialog close calls restoreTo.focus({preventScroll:true}));
                     AG-33 (KOS.ui.reorder downward pointer drag lands in exact
                     slot, including +1 and last); KOS.ui.tabs hands focus back
                     on in-place redraw.
     D · mind check  CARBON-2-3: Mind lesson Check registers keydown via
                     KOS.view.listen (disposes immediately on leave) and ignores
                     keys inside open modals or external interactive controls.
     E · layout/ui   PR-52 (iPad Reminders compact inspector sheet <=1240px),
                     EX-56 (.k-ex-mchip coarse rule after base), EX-58 (docked
                     ink bar wraps), MI-28 (mind sheet footer wrap <=560px),
                     HR-32 (.k-home-goal min-inline-size:0 <=1080px), HR-41
                     (.k-rp-topics container query), SH-48 (.k-datamode shrink/
                     ellipsis <=700px), CR-40 (.k-cr-work wrap <=560px), SC-42
                     (shop sheet footer wrap <=700px), SC-43 (outfit try-on
                     sample preview), SC-44 (both shop .k-bar > i + aria-label),
                     AX-46 (Code branch/later-units :focus-visible outline),
                     AX-90 (Money tx-tick hit wrapper ignores row open), MG-52
                     (By week bar flex/height + surface-contrasting bar fill).
     F · collection  CARBON-4-pre-2 (Wishlist Mark purchased Undo redraws live
                     views outside planner & restores digital book ownership /
                     physical:null); CARBON-4-pre-3 (AniList combined Anime+Manga
                     What it changed + live stampFacts refresh on Sync now).
     G · writing     CARBON-4-pre-4 + SY-36 + CR-42: 0-draft Writing Desk shows
                     one New draft button; Keep/Restore restore focus; rerender
                     keeps cr.paper synchronous; Restore Undo works across
                     rerender and preserves post-restore typing as a version.
     H · creatives   CARBON-4-pre-5 & CR-47 (needsCheck requires !w.check + valid
                     unpassed study, restores "not yet", dailyCard & studyCard
                     offer another rep after Not yet); CR-43 (Portfolio Undo
                     restores exact prior timestamp); CR-45 (Sketchbook resumes
                     unsaved ink across leave/rerender and marks logged on save).

   Run: node tools/smoke209.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { boot } = require("./lib/app-harness");

const ROOT = path.resolve(__dirname, "..");
const BOOT_CAP = 5375000;
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b));
}
function p(fn) { return new Promise((res, rej) => fn((err, out) => err ? rej(err instanceof Error ? err : new Error(String(err))) : res(out))); }

let app, K, D, W;
const q = (s, r) => (r || D).querySelector(s);
const qa = (s, r) => Array.from((r || D).querySelectorAll(s));
function readCss(rel) { return fs.readFileSync(path.join(ROOT, rel), "utf8"); }
async function fresh(opts) {
  if (app && app.close) app.close();
  app = await boot(Object.assign({ eager: true, clock: "2026-12-05T12:00:00" }, opts || {}));
  K = app.KOS; D = app.document; W = app.window;
  await app.settle();
}

step("boot", async () => {
  await fresh();
  eq(app.errors, [], "boot errors");
});

/* ---------------- A · budget, lazy index & discovery ---------------- */
step("A · boot JS <= 5,375,000 B, lazy index current, run_smoke discovers smoke209", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) {
    for (const s of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(s[1]);
  }
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((s) => !/^https?:/.test(s) && s !== "js/env.local.js");
  const bootBytes = all.filter((s) => !held.has(s)).reduce((n, s) => n + fs.statSync(path.join(ROOT, s)).size, 0);
  assert(bootBytes <= BOOT_CAP, "boot JS must stay <= " + BOOT_CAP + " B: got " + bootBytes);
  const gl = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(gl.status === 0, "gen_lazy_index --check failed: " + gl.stdout + gl.stderr);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke209/.test(ls.stdout), "run_smoke --list must discover smoke209");
});

/* ---------------- B · toast a11y, hover/focus pause, guards & AX-50 ---------------- */
step("B · CARBON-4-pre-8, AX-47, AX-50: toast exposure, focus hold, iOS hint, modal/ink ⌘Z guards, Undo announce", async () => {
  const T = D.getElementById("toast");
  assert(T && !T.hasAttribute("aria-hidden") && !T.hasAttribute("aria-live"), "#toast exposed without aria-hidden/aria-live");
  const compCss = readCss("css/components.css");
  assert(/#toast[\s\S]*pointer-events:\s*none/.test(compCss), "#toast keeps pointer-events: none");
  assert(/\.k-toast-i\[data-state~="action"\][\s\S]*pointer-events:\s*auto/.test(compCss), "action toast keeps pointer-events: auto");
  assert(/@media\s*\(hover:\s*hover\)\s*\{\s*\.k-toast-i\s*\{\s*pointer-events:\s*auto;\s*\}/.test(compCss), "hover-only plain/error toast pointer-events rule");

  /* iOS touch-only hint before any keydown: test on a fresh iOS-UA boot */
  const iosApp = await boot({ eager: true, clock: "2026-12-05T12:00:00", before: (w) => {
    Object.defineProperty(w.navigator, "platform", { value: "iPhone", configurable: true });
    Object.defineProperty(w.navigator, "userAgent", { value: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)", configurable: true });
    Object.defineProperty(w.navigator, "maxTouchPoints", { value: 5, configurable: true });
  } });
  try {
    await iosApp.settle();
    const saidIOS = [];
    const origA = iosApp.KOS.a11y.announce;
    iosApp.KOS.a11y.announce = function (m) { saidIOS.push(String(m)); return origA.apply(this, arguments); };
    iosApp.KOS.ui.toast("Moved item", false, { label: "Undo", run: () => {} });
    assert(saidIOS.some((m) => m === "Moved item · Undo is in the toast."), "touch iOS without keyboard avoids Command Z hint: " + JSON.stringify(saidIOS));
    assert(!saidIOS.some((m) => /Command Z/i.test(m)), "no false Command Z on touch-only iOS");
    /* after a hardware keydown on iOS, Command Z hint returns */
    iosApp.document.dispatchEvent(new iosApp.window.KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
    iosApp.KOS.ui.toast("Moved item 2", false, { label: "Undo", run: () => {} });
    assert(saidIOS.some((m) => m === "Moved item 2 · Command Z to undo."), "iOS with hardware keyboard uses Command Z: " + JSON.stringify(saidIOS));
  } finally { if (iosApp.window && iosApp.window.close) iosApp.window.close(); }

  /* plain row aria-hidden vs action button focusable */
  qa("[data-ui~='shell.toast-row']").forEach((r) => r.remove());
  K.ui.toast("Plain message");
  const plainRow = q("[data-ui~='shell.toast-row']");
  eq(plainRow.getAttribute("aria-hidden"), "true", "plain toast row is aria-hidden");

  let ran = 0;
  const said = [];
  const realAnn = K.a11y.announce;
  K.a11y.announce = function (m) { said.push(String(m)); return realAnn.apply(this, arguments); };
  try {
    K.ui.toast("Deleted note", false, { label: "Undo", run: () => { ran++; } });
    const actRow = q("[data-ui~='shell.toast-row'][data-state~='action']");
    assert(actRow && !actRow.hasAttribute("aria-hidden"), "action toast row is exposed to a11y tree");
    const actBtn = actRow.querySelector("button");
    assert(actBtn && actBtn.getAttribute("tabindex") !== "-1", "Undo button has no tabindex=-1");

    /* focusin holds toast; dialogDepth blocks ⌘Z while modal is open */
    actRow.dispatchEvent(new W.Event("focusin", { bubbles: true }));
    K.ui.confirm({ title: "Danger", body: "Confirm?", danger: true });
    D.activeElement.dispatchEvent(new W.KeyboardEvent("keydown", { key: "z", metaKey: true, bubbles: true, cancelable: true }));
    eq(ran, 0, "⌘Z behind an open modal does NOT fire background toast Undo");
    const cancelBtn = q("[data-ui~='ui.confirm'] button");
    cancelBtn.click();
    assert(!q("[data-ui~='ui.confirm']"), "modal closed cleanly");

    /* ink.toolbar blocks ⌘Z — including when Part 1 pad is hidden and Part 2 pad is visible */
    const hidWrap = D.createElement("div");
    hidWrap.hidden = true;
    const part1Ink = D.createElement("div");
    part1Ink.setAttribute("data-ui", "ink.toolbar");
    hidWrap.appendChild(part1Ink);
    const part2Ink = D.createElement("div");
    part2Ink.setAttribute("data-ui", "ink.toolbar");
    D.body.appendChild(hidWrap);
    D.body.appendChild(part2Ink);
    D.body.dispatchEvent(new W.KeyboardEvent("keydown", { key: "z", ctrlKey: true, bubbles: true, cancelable: true }));
    eq(ran, 0, "Ctrl+Z while Part 1 ink.toolbar is hidden and Part 2 is visible does NOT fire toast Undo");
    part2Ink.remove();

    /* now only hidden Part 1 remains -> ⌘Z fires and AX-50 announces "Undone · Deleted note" */
    said.length = 0;
    D.body.dispatchEvent(new W.KeyboardEvent("keydown", { key: "z", ctrlKey: true, bubbles: true, cancelable: true }));
    eq(ran, 1, "Ctrl+Z fires Undo once no visible ink toolbar remains");
    hidWrap.remove();
    assert(said.includes("Undone · Deleted note"), "AX-50 silent Undo announces via KOS.a11y.announce: " + JSON.stringify(said));

    /* Undo callback that speaks for itself is not overwritten */
    K.ui.toast("Archived item", false, { label: "Undo", run: () => { K.a11y.announce("Custom restored"); } });
    said.length = 0;
    q("[data-ui~='shell.toast-row'][data-state~='action'] button").click();
    eq(said, ["Custom restored"], "speaking Undo callback is not double-announced");
  } finally { K.a11y.announce = realAnn; }
});

/* ---------------- C · SY-37, AG-33, KOS.ui.tabs focus hand-back ---------------- */
step("C · SY-37 dialog preventScroll, AG-33 reorder downward drag, KOS.ui.tabs focus hand-back", () => {
  /* SY-37 */
  const main = D.getElementById("main");
  const focusArgs = [];
  const origFocus = main.focus.bind(main);
  main.focus = function (o) { focusArgs.push(o); return origFocus(o); };
  try {
    main.focus();
    focusArgs.length = 0;
    K.ui.confirm({ title: "Check scroll", body: "Keep scroll position." });
    q("[data-ui~='ui.confirm'] button").click();
    assert(focusArgs.some((o) => o && o.preventScroll === true), "SY-37: dialog teardown calls restoreTo.focus({ preventScroll: true })");
  } finally { main.focus = origFocus; }

  /* AG-33: downward pointer drag in KOS.ui.reorder */
  const host = D.createElement("div");
  const list = D.createElement("div");
  host.appendChild(list);
  D.body.appendChild(host);
  const mkRow = (id) => {
    const r = D.createElement("div");
    r.setAttribute("data-r", id);
    const g = D.createElement("button");
    g.setAttribute("data-reorder", "");
    g.setAttribute("data-grip", "");
    g.textContent = id;
    r.appendChild(g);
    return r;
  };
  ["A", "B", "C"].forEach((id) => list.appendChild(mkRow(id)));
  const order = () => qa("[data-r]", list).map((r) => r.getAttribute("data-r"));
  const stubRects = () => {
    list.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 120, bottom: 120, right: 200 });
    qa("[data-r]", list).forEach((r, i) => {
      r.getBoundingClientRect = () => ({ left: 0, top: i * 40, width: 200, height: 40, bottom: (i + 1) * 40, right: 200 });
    });
  };
  K.ui.reorder(list, { rows: "[data-r]", handle: "[data-grip]", label: (r) => r.getAttribute("data-r") });

  function dragRow(id, toY) {
    stubRects();
    const grip = q(`[data-r='${id}'] [data-grip]`, list);
    const down = new W.Event("pointerdown", { bubbles: true, cancelable: true });
    down.button = 0; down.clientX = 10; down.clientY = 10;
    grip.dispatchEvent(down);
    const mv = new W.Event("pointermove", { bubbles: true });
    mv.clientX = 10; mv.clientY = toY;
    D.dispatchEvent(mv);
    const up = new W.Event("pointerup", { bubbles: true });
    up.clientX = 10; up.clientY = toY;
    D.dispatchEvent(up);
  }
  /* Drag A down 1 slot (gap between B and C: B=[40,80], C=[80,120] -> y=79) */
  dragRow("A", 79);
  eq(order(), ["B", "A", "C"], "AG-33: dragging A down 1 slot lands between B and C");
  /* Drag B down to very end (below C at y=125) */
  dragRow("B", 125);
  eq(order(), ["A", "C", "B"], "AG-33: dragging B to last slot lands at index 2");
  /* Drag B back up to top (above A at y=1) */
  dragRow("B", 1);
  eq(order(), ["B", "A", "C"], "AG-33: dragging B up to top still lands at index 0");
  host.remove();

  /* KOS.ui.tabs focus hand-back on in-place redraw */
  const wrap = D.createElement("div");
  D.getElementById("main").appendChild(wrap);
  let curTab = "One";
  function drawStrip() {
    wrap.innerHTML = "";
    wrap.appendChild(K.ui.tabs(["One", "Two"].map((lbl) => ({
      label: lbl, active: curTab === lbl,
      onSelect: () => { curTab = lbl; drawStrip(); }
    })), { label: "Demo tabs" }));
  }
  drawStrip();
  const twoBtn = qa("button", wrap).find((b) => b.textContent === "Two");
  twoBtn.focus();
  eq(D.activeElement, twoBtn, "precondition: Two tab focused");
  twoBtn.click();
  assert(D.activeElement && D.activeElement !== D.body && D.activeElement.textContent === "Two",
    "KOS.ui.tabs hands focus back to rebuilt tab instead of dropping to body");
  wrap.remove();
});

/* ---------------- D · CARBON-2-3 Mind Check key disposal & guards ---------------- */
step("D · CARBON-2-3: Mind Check keydown disposes on leave and ignores modals & external controls", async () => {
  K.show("ref", { subject: "mind", ref: "F1.1" });
  await app.settle();
  /* Step through Mind lesson pages until Check mounts */
  for (let i = 0; i < 8 && !q("[data-ui~='mind.check']"); i++) {
    const nextB = qa("button").find((b) => /\bCheck\b|Next/i.test(b.textContent) && !b.disabled);
    if (!nextB) break;
    nextB.click();
    await app.settle();
  }
  const chkBox = q("[data-ui~='mind.check']");
  assert(chkBox, "Mind Check mounted on F1.1");

  /* Open modal -> pressing '2' must NOT grade check */
  const before = JSON.stringify((K.store.state.mind.lessons["F1.1"] || {}).check || {});
  K.ui.confirm({ title: "Modal open", body: "Test" });
  const mBtn = q("[data-ui~='ui.confirm'] button");
  const evModal = new W.KeyboardEvent("keydown", { key: "2", bubbles: true, cancelable: true });
  mBtn.dispatchEvent(evModal);
  eq(evModal.defaultPrevented, false, "CARBON-2-3: '2' inside modal is not hijacked");
  eq(JSON.stringify((K.store.state.mind.lessons["F1.1"] || {}).check || {}), before, "CARBON-2-3: check state untouched behind modal");
  mBtn.click();

  /* Focus external button outside mind.check -> '2' not hijacked */
  const extBtn = D.createElement("button");
  extBtn.textContent = "External";
  D.body.appendChild(extBtn);
  const evExt = new W.KeyboardEvent("keydown", { key: "2", bubbles: true, cancelable: true });
  extBtn.dispatchEvent(evExt);
  eq(evExt.defaultPrevented, false, "CARBON-2-3: '2' on external button is not hijacked");

  /* Navigate away -> listener disposed immediately (spy removeEventListener / verify keydown ignored) */
  K.show("home");
  await app.settle();
  const evAfter = new W.KeyboardEvent("keydown", { key: "1", bubbles: true, cancelable: true });
  D.body.dispatchEvent(evAfter);
  eq(evAfter.defaultPrevented, false, "CARBON-2-3: listener disposed on nav away");
  extBtn.remove();
});

/* ---------------- E · Responsive CSS, Touch Hit-Targets, Focus Rings & Shop Bars ---------------- */
step("E · PR-52, EX-56/58, MI-28, HR-32/41, SH-48, CR-40, SC-42/43/44, AX-46/90, MG-52", async () => {
  /* EX-56: coarse rule after base rule */
  const exCss = readCss("css/views/exams.css");
  const baseIdx = exCss.indexOf(".k-ex-mchip { display:");
  const coarseIdx = exCss.indexOf("@media (pointer: coarse) { .k-ex-mchip");
  assert(baseIdx > 0 && coarseIdx > baseIdx, "EX-56: coarse .k-ex-mchip rule comes after base rule");

  /* EX-58, MI-28, HR-32, HR-41, SH-48, CR-40, SC-42, AX-46 CSS contracts */
  /* EX-58: Paper and Float stay in view. Done first by wrapping the bar;
     since 10 December 2026 (asked for) by ONE row that closes up wherever
     the full labels would not fit (smoke220 A) */
  assert(/^\.k-ink-bar \{[^}]*flex-wrap:\s*nowrap/m.test(readCss("css/views/ink.css")) && /@container \(max-width: \d+rem\)/.test(readCss("css/views/ink.css")), "EX-58: one row, closed up where it would not fit");
  assert(/@media\s*\(max-width:\s*560px\)[\s\S]*\.k-dialog:has\(\.k-mind-sheet-body\)\s*\.k-dialog-foot\s*\{\s*flex-wrap:\s*wrap/.test(readCss("css/views/mind.css")), "MI-28: mind sheet footer wraps <=560px");
  assert(/@media\s*\(max-width:\s*1080px\)[\s\S]*\.k-home-goal\s*\{[^}]*min-inline-size:\s*0/.test(readCss("css/views/home.css")), "HR-32: .k-home-goal has min-inline-size: 0 <=1080px");
  const rpCss = readCss("css/views/reports.css");
  assert(/\.k-rp-topics\s*\{\s*container-type:\s*inline-size/.test(rpCss) && /@container\s*\(max-width:/.test(rpCss), "HR-41: .k-rp-topics uses container query");
  const layCss = readCss("css/layout.css");
  assert(!/datamode/.test(layCss + readCss("js/main.js")) && /\.k-brand:has\(\+ #nav-back:not\(\[hidden\]\)\) \.k-brand-name\s*\{\s*display:\s*none/.test(layCss), "SH-48: no review-account button in the header, and Back never sits on the wordmark");
  assert(/@media\s*\(max-width:\s*560px\)[\s\S]*\.k-cr-work\s*\{\s*flex-wrap:\s*wrap/.test(readCss("css/views/creatives.css")), "CR-40: .k-cr-work wraps <=560px");
  assert(/@media\s*\(max-width:\s*700px\)[\s\S]*\.k-gv-sheet-note\s*\{\s*flex:\s*1 1 100%/.test(readCss("css/views/governor.css")), "SC-42: .k-gv-sheet-note wraps onto full row <=700px");
  const codeCss = readCss("css/views/code.css");
  assert(/\.k-cx-branch:focus-visible\s*\{\s*outline:\s*var\(--focus-width\)/.test(codeCss) && /\.k-cx-later-units:focus-visible\s*\{\s*outline:\s*var\(--focus-width\)/.test(codeCss), "AX-46: focus-visible outline on .k-cx-branch and .k-cx-later-units");

  /* PR-52: iPad landscape (1180px, 861–1240px) opens REAL compact sheet end-to-end, including deep-link arg.id */
  const prodCss = readCss("css/views/productivity.css");
  assert(/@media\s*\(max-width:\s*1240px\)[\s\S]*:root\[data-shell="ready"\]\s*\.k-rem\s*>\s*\.k-rem-insp\s*\{\s*display:\s*none/.test(prodCss), "PR-52: inline inspector hidden <=1240px when shell ready");
  const remItem = K.reminders.add({ title: "iPad test reminder" });
  const origMM = W.matchMedia;
  let simWidth = 1180;
  const mqls = [];
  W.matchMedia = (qStr) => {
    const m = /max-width:\s*(\d+)px/.exec(qStr);
    const lim = m ? Number(m[1]) : -1;
    const listeners = [];
    const obj = {
      media: qStr,
      get matches() { return lim > 0 && simWidth <= lim; },
      addEventListener(ev, fn) { if (ev === "change") listeners.push(fn); },
      removeEventListener(ev, fn) { const idx = listeners.indexOf(fn); if (idx >= 0) listeners.splice(idx, 1); },
      _fire() { listeners.slice().forEach((fn) => fn({ matches: obj.matches, media: qStr })); }
    };
    mqls.push(obj);
    return obj;
  };
  try {
    K.show("reminders");
    await app.settle();
    const remRow = q("[data-ui~='rem.row']");
    assert(remRow, "reminder row rendered");
    remRow.click();
    await app.settle();
    const sheet = q("[data-ui~='shell.compact-sheet']");
    assert(sheet && sheet.querySelector("[data-slot='rem-detail'] [data-ui~='rem.insp']"),
      "PR-52: selecting reminder at 1180px opens real compact sheet with inspector inside");
    /* Resizing past 1240px closes the sheet via its own query listener and restores inspector */
    simWidth = 1300;
    mqls.forEach((m) => m._fire());
    await app.settle();
    assert(!q("[data-ui~='shell.compact-sheet']"), "PR-52: resizing >1240px closes inspector sheet");
    assert(q("[data-ui~='rem.layout'] > [data-ui~='rem.insp']"), "PR-52: inspector restored to layout on resize >1240px");
    /* Deep-link initial mount with arg.id at 1180px opens real sheet immediately */
    simWidth = 1180;
    K.show("reminders", { id: remItem.id });
    await app.settle();
    const deepSheet = q("[data-ui~='shell.compact-sheet']");
    assert(deepSheet && deepSheet.querySelector("[data-slot='rem-detail'] [data-ui~='rem.insp']"),
      "PR-52: initial mount with arg.id at 1180px opens real compact inspector sheet");
    qa("[data-ui~='ui.dialog-overlay']").forEach((o) => o.close ? o.close() : o.remove());
    await app.settle();
  } finally {
    W.matchMedia = origMM;
  }

  /* SC-43 & SC-44: Shop Stage & sheet .k-bar > i + aria-label, plus outfit try-on sample */
  K.store.state.governor.gold = 2000;
  K.store.save();
  K.governor.setPinned("outfit-gala");
  K.show("governor", "shop");
  await app.settle();
  const stageBar = q("[data-ui~='shop.pin'] .k-bar");
  assert(stageBar && stageBar.querySelector("i") && stageBar.getAttribute("role") === "img" && stageBar.getAttribute("aria-label"),
    "SC-44: Stage 'Saving for' .k-bar has <i> fill child and role/aria-label");
  const kurDept = qa("[data-ui~='shop.depts'] button").find((b) => /Kurenai|Outfits/i.test(b.textContent));
  if (kurDept) { kurDept.click(); await app.settle(); }
  const galaCard = qa("[data-ui~='shop.card']").find((c) => /Gala/i.test(c.textContent));
  assert(galaCard, "Gala outfit card rendered");
  const tryBtn = galaCard.querySelector("[data-ui~='shop.try-on']");
  assert(tryBtn, "Try on button present on Gala card");
  tryBtn.click();
  await app.settle();
  assert(q("[data-ui~='shop.try-panel'] [data-kind='outfit']"), "SC-43: trying on an outfit shows outfit preview sample inside shop.try-panel");
  const openWare = galaCard.querySelector("[data-ui~='shop.open']");
  assert(openWare, "Preview button present on Gala card");
  openWare.click();
  await app.settle();
  const sheetBar = q("[data-ui~='shop.goal'] .k-bar");
  assert(sheetBar && sheetBar.querySelector("i") && sheetBar.getAttribute("role") === "img" && sheetBar.getAttribute("aria-label"),
    "SC-44: preview sheet 'Saving for' .k-bar has <i> fill child and role/aria-label");
  qa("[data-ui~='ui.dialog-overlay']").forEach((o) => o.remove());

  /* AX-90 & MG-52: Money tx-tick hit wrapper + bar contrast/height */
  const monCss = readCss("css/views/money.css");
  assert(/\.k-mn-tickwrap\s*\{[^}]*inline-size:\s*var\(--hit\)/.test(monCss) && /@media\s*\(pointer:\s*coarse\)[\s\S]*\.k-mn-tickwrap\s*\{[^}]*inline-size:\s*var\(--hit-coarse\)/.test(monCss),
    "AX-90: .k-mn-tickwrap defines fine --hit and coarse --hit-coarse hit areas");
  assert(/\.k-mn-wkbar\s*\{[^}]*flex:\s*0 0 auto;[^}]*color-mix\(/.test(monCss) && /\.k-mn-ybar\s*\{[^}]*color-mix\(/.test(monCss),
    "MG-52: .k-mn-wkbar prevents flex shrink and uses surface-contrasting fill alongside .k-mn-ybar");
  await p((cb) => K.money.addTx({ date: "2026-12-04", kind: "out", minor: 1250, cat: "food", payee: "HitTest Cafe" }, cb));
  K.show("money", "transactions");
  await app.settle();
  const tick = q("[data-ui~='money.tx-tick']");
  assert(tick && tick.parentElement && tick.parentElement.tagName === "LABEL", "AX-90: money.tx-tick wrapped in <label>");
  tick.parentElement.click();
  await app.settle();
  assert(!q("[data-ui~='money.side'] [data-ui~='money.tx-edit']"), "AX-90: clicking tick label wrapper does not open entry editor");
});

/* ---------------- F · CARBON-4-pre-2 & CARBON-4-pre-3 ---------------- */
step("F · CARBON-4-pre-2 Wishlist Undo redraw & digital book restore; CARBON-4-pre-3 AniList combined counts & live refresh", async () => {
  /* CARBON-4-pre-2 */
  const digBook = await p((cb) => K.mediadb.add({ module: "books", title: "Digital Manga", status: "inProgress", ownership: "digital", physical: null }, cb));
  const wi = K.wishlist.add({ title: "Digital Manga Vol 1", module: "books", price: 999, linkedEntryId: digBook.id, linkedSyncId: digBook.syncId, physicalVolumeNumber: 1 });
  K.show("wishlist");
  await app.settle();
  const buyBtn = qa("button").find((b) => /Mark purchased/i.test(b.textContent));
  assert(buyBtn, "wishlist Mark purchased button present");
  buyBtn.click();
  await app.settle();
  const confBuy = q("[data-ui~='plan.buy-go']") || qa("[data-ui~='ui.dialog'] button").find((b) => /Mark purchased|Confirm/i.test(b.textContent));
  assert(confBuy, "Mark purchased confirm button present");
  confBuy.click();
  await app.settle();
  /* Navigate away to #/money/transactions before pressing Undo */
  K.show("money", "transactions");
  await app.settle();
  assert(D.getElementById("main").textContent.includes("Digital Manga"), "purchase appears in Money › Transactions");
  const undoBtn = qa("[data-ui~='shell.toast-row'] button").find((b) => /Undo/i.test(b.textContent));
  assert(undoBtn, "Wishlist Undo toast button present");
  undoBtn.click();
  await app.settle();
  assert(!D.getElementById("main").textContent.includes("Digital Manga Vol 1"), "CARBON-4-pre-2: Money › Transactions redrew live after Undo");
  const restored = await p((cb) => K.mediadb.get(digBook.id, cb));
  eq(restored.ownership, "digital", "CARBON-4-pre-2: digital book ownership restored");
  eq(restored.physical, null, "CARBON-4-pre-2: digital book physical reset to null");
  eq(K.mediadb.hasLocalData(restored), false, "CARBON-4-pre-2: hasLocalData back to false");

  /* CARBON-4-pre-3 */
  await p((cb) => K.mediadb.setKV("sync.result.anilist.anime", { at: 1000, added: 6, updated: 4, unchanged: 100 }, cb));
  await p((cb) => K.mediadb.setKV("sync.result.anilist.books", { at: 2500, added: 0, updated: 0, unchanged: 12 }, cb));
  const origConn = K.anilist.getConnection;
  const origSync = K.anilist.syncList;
  K.anilist.getConnection = (cb) => cb(null, { token: "t", viewer: { id: 1, name: "Tester" } });
  K.anilist.syncList = (_tok, _uid, _mod, cb) => {
    cb(null, [{ module: "anime", title: "Live Sync Show", status: "inProgress", externalIds: { anilist: 99991 }, source: "anilist" }], []);
  };
  try {
    K.show("mediasync");
    let fact = null;
    for (let i = 0; i < 60; i++) {
      await app.settle();
      fact = q("[data-ui~='sync.provider-facts'] [data-fact='changed']");
      if (fact && /Anime:/.test(fact.textContent)) break;
    }
    assert(fact && /Anime: 6 added, 4 updated/.test(fact.textContent) && /Manga: 0 added, 0 updated, 12/.test(fact.textContent),
      "CARBON-4-pre-3: AniList combines Anime + Manga counts: " + (fact && fact.textContent));
    /* Clicking Sync now — Anime refreshes stampFacts live */
    const syncAnimeBtn = qa("button").find((b) => /Sync now.*Anime/i.test(b.textContent));
    assert(syncAnimeBtn, "AniList Sync now — Anime button present");
    syncAnimeBtn.click();
    for (let i = 0; i < 60; i++) {
      await app.settle();
      fact = q("[data-ui~='sync.provider-facts'] [data-fact='changed']");
      if (fact && /Anime: 1 added, 0 updated/.test(fact.textContent)) break;
    }
    assert(fact && /Anime: 1 added, 0 updated/.test(fact.textContent),
      "CARBON-4-pre-3: Sync now refreshes What it changed live: " + (fact && fact.textContent));
  } finally {
    K.anilist.getConnection = origConn;
    K.anilist.syncList = origSync;
  }
});

/* ---------------- G · CARBON-4-pre-4 + SY-36 + CR-42 ---------------- */
step("G · CARBON-4-pre-4, SY-36, CR-42: Writing Desk empty button, focus, sync memo, Restore Undo across rerender", async () => {
  /* CR-42: 0-draft empty state has exactly 1 New draft button */
  K.show("creatives", { page: "write" });
  await app.settle();
  const newBtns = qa("button").filter((b) => /New draft/i.test(b.textContent));
  eq(newBtns.length, 1, "CR-42: 0-draft Writing Desk has exactly one New draft button");

  /* Create draft with a version and test Keep/Restore focus, SY-36 sync redraw, and Undo across rerender */
  const docId = "n2test1";
  const docObj = { id: "doc:" + docId, title: "N2 Draft", text: "Current draft text with six words",
    versions: [{ at: 1700000000000, text: "Old v1 text", words: 3 }], createdAt: 1700000000000, updatedAt: 1700000001000 };
  await p((cb) => K.creatives.files.tx("readwrite", (os) => os.put(docObj), () => cb(null)));
  K.show("creatives", { page: "write", id: docId });
  for (let i = 0; i < 40 && !q("[data-ui~='cr.paper']"); i++) await app.settle();
  const paper = q("[data-ui~='cr.paper']");
  assert(paper && paper.value === "Current draft text with six words", "draft loaded in paper");

  /* Keep this version refocuses cr.version-save (CR-41 / CARBON-4-pre-4) */
  paper.value = "Updated draft before keep";
  paper.dispatchEvent(new W.Event("input", { bubbles: true }));
  const keepBtn = q("[data-ui~='cr.version-save']");
  keepBtn.focus();
  keepBtn.click();
  assert(D.activeElement && D.activeElement.getAttribute("data-ui") && D.activeElement.getAttribute("data-ui").includes("cr.version-save"),
    "CARBON-4-pre-4/CR-41: Keep this version restores focus to rebuilt cr.version-save");

  /* Restore this version focuses cr.paper */
  const restBtn = qa("[data-ui~='cr.version-restore']").find((b) => b.closest("li") && /Old v1|v1/.test(b.closest("li").textContent)) || q("[data-ui~='cr.version-restore']");
  restBtn.focus();
  restBtn.click();
  eq(D.activeElement, paper, "CARBON-4-pre-4: Restore this version moves focus to cr.paper");
  eq(paper.value, "Old v1 text", "Restored v1 text");

  /* SY-36: KOS.rerender() draws cr.paper synchronously from memo (keeping focus) */
  K.rerender();
  const paperAfterRR = q("[data-ui~='cr.paper']");
  assert(paperAfterRR, "SY-36: cr.paper mounts synchronously on KOS.rerender()");

  /* Type new text after restore & rerender, then press Undo -> restores pre-restore text AND preserves typed text as version */
  paperAfterRR.value = "Post restore sentence typed before undo";
  paperAfterRR.dispatchEvent(new W.Event("input", { bubbles: true }));
  const undoBtn = qa("[data-ui~='shell.toast-row'] button").find((b) => /Undo/i.test(b.textContent));
  assert(undoBtn, "Restore Undo toast button present");
  undoBtn.click();
  for (let i = 0; i < 40; i++) {
    await app.settle();
    const cur = q("[data-ui~='cr.paper']");
    if (cur && cur.value === "Updated draft before keep") break;
  }
  const livePaper = q("[data-ui~='cr.paper']");
  eq(livePaper.value, "Updated draft before keep", "CARBON-4-pre-4: Undo across rerender restores live paper");
  const savedDoc = await p((cb) => K.creatives.files.get("doc:" + docId, cb));
  assert((savedDoc.versions || []).some((v) => v.text === "Post restore sentence typed before undo"),
    "CARBON-4-pre-4: post-restore typing preserved as a version before Undo");

  /* Cross-draft Undo leak check: Draft A -> Restore -> switch to Draft B -> Undo must NOT read Draft B into Draft A */
  const docA = { id: "doc:n2draftA", title: "Draft A", text: "Draft A original text",
    versions: [{ at: 1700000000000, text: "Draft A old v1", words: 4 }], createdAt: 1700000000000, updatedAt: 1700000001000 };
  const docB = { id: "doc:n2draftB", title: "Draft B", text: "Draft B initial text",
    versions: [], createdAt: 1700000002000, updatedAt: 1700000002000 };
  await p((cb) => K.creatives.files.tx("readwrite", (os) => { os.put(docA); os.put(docB); }, () => cb(null)));
  K.show("creatives", { page: "write", id: "n2draftA" });
  for (let i = 0; i < 40 && !q("[data-ui~='cr.writing-desk'][data-doc='n2draftA'] [data-ui~='cr.paper']"); i++) await app.settle();
  const restA = q("[data-ui~='cr.version-restore']");
  assert(restA, "Draft A restore button rendered");
  restA.click();
  await app.settle();
  /* Switch to Draft B and type in Draft B */
  K.show("creatives", { page: "write", id: "n2draftB" });
  for (let i = 0; i < 40 && !q("[data-ui~='cr.writing-desk'][data-doc='n2draftB'] [data-ui~='cr.paper']"); i++) await app.settle();
  const paperB = q("[data-ui~='cr.writing-desk'][data-doc='n2draftB'] [data-ui~='cr.paper']");
  paperB.value = "Draft B private sentence";
  paperB.dispatchEvent(new W.Event("input", { bubbles: true }));
  /* Click Draft A's Restore Undo toast while viewing Draft B */
  const undoA = qa("[data-ui~='shell.toast-row'] button").find((b) => /Undo/i.test(b.textContent));
  assert(undoA, "Draft A Undo toast button still showing on Draft B");
  undoA.click();
  await app.settle();
  await app.settle();
  eq(q("[data-ui~='cr.writing-desk'][data-doc='n2draftB'] [data-ui~='cr.paper']").value, "Draft B private sentence",
    "CARBON-4-pre-4: Draft B paper stays untouched when undoing Draft A");
  const afterA = await p((cb) => K.creatives.files.get("doc:n2draftA", cb));
  eq(afterA.text, "Draft A original text", "CARBON-4-pre-4: Draft A text restored in storage");
  assert(!(afterA.versions || []).some((v) => /Draft B/.test(v.text)),
    "CARBON-4-pre-4: Draft B textarea never leaks into Draft A versions");
});

/* ---------------- H · CARBON-4-pre-5, CR-47, CR-43, CR-45 ---------------- */
step("H · CARBON-4-pre-5, CR-47, CR-43, CR-45: Creatives needsCheck, Not yet cards, Portfolio timestamp Undo, Sketchbook resume", async () => {
  /* CARBON-4-pre-5 & CR-47 */
  const w1 = await p((cb) => K.creatives.addWork({ lesson: "W1.1", study: "a", kind: "text", track: "writing", title: "Rep 1 notyet" }, null, (id) => cb(null, id)));
  K.creatives.setCheck(w1, { rows: [false], note: "try again" });

  /* Before any pass: studyCard on #/ref/creatives/W1.1 should NOT say 'check to do' or offer 'Do the check' */
  K.show("ref", { subject: "creatives", ref: "W1.1" });
  await app.settle();
  const microTab = qa("[data-ui~='ui.tab'], [data-ui~='ui.tab-card'], button").find((b) => /Micro-studies/i.test(b.textContent));
  if (microTab) { microTab.click(); await app.settle(); }
  const cardW1a = qa("[data-ui~='cr.study']").find((c) => c.textContent.includes("W1.1·a"));
  assert(cardW1a && /Not yet/i.test(cardW1a.textContent) && !/check to do/i.test(cardW1a.textContent) && !cardW1a.querySelector("[data-ui~='cr.check-open']"),
    "CR-47: studyCard after Not yet drops 'check to do'/'Do the check' and offers another rep");

  /* Also check dailyCard on #/subject/creatives for a Not yet next study */
  K.store.state.creatives.daily = Object.assign({}, K.store.state.creatives.daily || {}, { examPause: false, restDays: [] });
  K.store.save();
  const a1 = await p((cb) => K.creatives.addWork({ lesson: "A1.1", study: "a", kind: "image", track: "art", title: "Art rep notyet" }, null, (id) => cb(null, id)));
  K.creatives.setCheck(a1, { rows: [false], note: "" });
  K.show("creatives", { space: "art" });
  await app.settle();
  const daily = q("[data-ui~='cr.daily']");
  if (daily && daily.textContent.includes("A1.1·a")) {
    assert(/Not yet last time/i.test(daily.textContent) && !/check is still to do/i.test(daily.textContent),
      "CR-47: dailyCard after Not yet says 'Not yet last time · one more rep'");
  }

  /* Now add passing rep w2 and study-less w3, check Practice Log */
  const w2 = await p((cb) => K.creatives.addWork({ lesson: "W1.1", study: "a", kind: "text", track: "writing", title: "Rep 2 pass" }, null, (id) => cb(null, id)));
  K.creatives.setCheck(w2, { rows: [true, true, true], note: "good" });
  const w3 = await p((cb) => K.creatives.addWork({ lesson: "W1.1", study: null, kind: "text", track: "writing", title: "Study-less work" }, null, (id) => cb(null, id)));
  K.show("creatives", { space: "writing", page: "log" });
  await app.settle();
  const rows = qa("[data-ui~='cr.work']");
  const rowW1 = rows.find((r) => r.textContent.includes("Rep 1 notyet"));
  const rowW3 = rows.find((r) => r.textContent.includes("Study-less work"));
  assert(rowW1 && /not yet/i.test(rowW1.textContent) && !rowW1.querySelector("[data-ui~='cr.work-todo']"),
    "CARBON-4-pre-5: Not yet rep shows 'not yet' and no Check to do pill");
  assert(rowW3 && !rowW3.querySelector("[data-ui~='cr.work-todo']"),
    "CARBON-4-pre-5: study-less work has no Check to do pill");

  /* CR-43: Portfolio Undo preserves exact original timestamp */
  const origTs = 1700000000000;
  K.creatives.promote(w2, true, origTs);
  eq(K.creatives.work(w2).portfolio, origTs, "promote(id, true, at) stamps exact timestamp");
  K.crOpenWork(w2);
  await app.settle();
  const takeOut = q("[data-ui~='cr.promote']");
  assert(takeOut && /Take out/i.test(takeOut.textContent), "Take out of Portfolio button rendered");
  takeOut.click();
  await app.settle();
  eq(K.creatives.work(w2).portfolio, null, "removed from portfolio");
  const undoPort = qa("[data-ui~='shell.toast-row'] button").find((b) => /Undo/i.test(b.textContent));
  assert(undoPort, "Portfolio Undo toast present");
  undoPort.click();
  await app.settle();
  eq(K.creatives.work(w2).portfolio, origTs, "CR-43: Undo restores exact original w.portfolio timestamp");

  /* CR-45: Sketchbook resumes unsaved ink across navigation and rerender */
  const skKey = "sketch:n2resume:A1.1.a";
  const skPage = K.ink.blankPage(skKey, "blank", K.ink.H);
  skPage.items.push({ id: "s1", kind: "stroke", tool: "pen", color: "#fff", width: 2, pts: [[10, 10, 0.5], [40, 40, 0.5]] });
  await p((cb) => K.ink.savePage(skPage, cb));
  K.ink.setDocMeta(skKey, { item: "sketch:A1.1.a", title: "Resume test" });
  K.show("creatives", { page: "sketch", id: "A1.1.a" });
  for (let i = 0; i < 40; i++) {
    await app.settle();
    const saveB = q("[data-ui~='cr.sketch-save']");
    if (saveB && !saveB.disabled) break;
  }
  const padNode = q("[data-ui~='pad']");
  const saveBtn = q("[data-ui~='cr.sketch-save']");
  assert(padNode && padNode.getAttribute("data-state") && padNode.getAttribute("data-state").includes("resumed"),
    "CR-45: Sketchbook mounts with resumed state for unsaved sketch");
  eq(saveBtn.disabled, false, "CR-45: Save to Practice Log enabled on resumed inked sketch");
  /* Navigate away and come back -> still resumed */
  K.show("ref", { subject: "creatives", ref: "A1.1" });
  await app.settle();
  K.show("creatives", { page: "sketch", id: "A1.1.a" });
  for (let i = 0; i < 40; i++) {
    await app.settle();
    const saveB = q("[data-ui~='cr.sketch-save']");
    if (saveB && !saveB.disabled) break;
  }
  eq(q("[data-ui~='cr.sketch-save']").disabled, false, "CR-45: sketch survives navigating away and back");
  eq(app.errors, [], "no page errors across smoke209");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); }
    catch (err) { failed++; console.error("  FAIL " + name + "\n       " + (err && err.stack || err)); }
  }
  if (app && app.close) app.close();
  if (failed) { console.error("\nsmoke209: " + failed + " failed"); process.exit(1); }
  console.log("\nsmoke209: all " + steps.length + " passed");
  process.exit(0);
})();

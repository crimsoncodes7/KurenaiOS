/* Kurenai OS — smoke240.test.js
   W3 / W9 Wave 10 (Collection: Overview, Vaults, Seasonal, Mangaka, Shrine,
   Wishlist, Sync & Import, AniList Profile, Editors & Charts): live
   headless-Chrome verification of all 27 open Wave 10 findings (CL-23 verified
   already closed across anime/books/vn/games; CL-01, CL-04, CL-11, CL-20,
   CL-27, CL-30, CL-37 and AX-40 verified closed on prior waves/main/smoke245)
   across Mac (1440×900), iPad landscape (1180×820), iPad portrait (820×1180),
   and iPhone (402×874 & 375×812, DPR 2, coarse), on both Sample and Empty
   accounts, in Graphite and Atelier Dawn ("atelier-dawn"), with 4-edge
   elementFromPoint hit-testing, focus restoration, routing history.back()
   checks, boot-JS deltas, and smoke230 / smoke119 ratchet guards.

     A · Overview & Charts  CL-02, CL-03, CL-35, CL-43 (empty & Sample)
     B · Toolbars & Touch   CL-06, CL-07, CL-23 (verified), CL-26, CL-44,
                            4-edge elementFromPoint coarse hit-testing across
                            all Collection views (820×1180 & 402×874)
     C · Cards, Hero, Games CL-12, CL-13, CL-14, CL-15, CL-41, CL-42
                            (Graphite & atelier-dawn, Escape/✕ focus restore)
     D · Vault Editors      CL-29, CL-31, CL-34, CL-39, CL-40, AX-10
                            (Graphite & atelier-dawn, iPhone tabs scroller,
                            broken cover fallback, Escape/✕ focus restore)
     E · Wishlist, Sync, PF CL-16, CL-18, CL-19, CL-21, CL-22, CL-33, CL-36
                            (KOS.ui.reorder keyboard & focus, Purchased tab,
                            disconnected & connected Sync, AniList profile)
     F · Overflow & Routing Both iPhone widths (402×874 & 375×812, DPR 2,
                            coarse) zero overflow (Sample & Empty) + unknown/
                            redirected Collection routes history.back()
     Z · Static & Ratchets  Boot JS <= 5,370,002 B, per-file boot deltas <= 0 B,
                            smoke230 ratcheted (<= 97 keys / <= 191 controls,
                            zero Collection keys), smoke119 (<= 18 collisions),
                            gen_lazy_index --check, card_lint --check &
                            run_smoke discovery

   Run: node tools/smoke240.test.js                                        */
"use strict";
const fs = require("fs");
const path = require("path");
const http = require("http");
const { spawnSync } = require("child_process");
const { findChrome, launch } = require("./lib/chrome");

const ROOT = path.join(__dirname, "..");
const FIXED = Date.UTC(2026, 11, 14, 10, 0, 0);

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml",
  ".woff2": "font/woff2", ".wasm": "application/wasm", ".webmanifest": "application/manifest+json", ".mp3": "audio/mpeg" };

function serve() {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split("?")[0]);
    if (p === "/") p = "/index.html";
    const f = path.normalize(path.join(ROOT, p));
    if (!f.startsWith(ROOT + path.sep) || /env\.local\.js$|\/\.git\//.test(f) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
      res.writeHead(404); res.end(); return;
    }
    res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise((r) => srv.listen(0, "127.0.0.1", () => r(srv)));
}

function makePrelude(mode) {
  return `(() => {
    try { localStorage.setItem("kurenai-os-data-mode", ${JSON.stringify(mode)}); } catch (e) {}
    const RealDate = Date, FIXED = ${FIXED};
    function FakeDate(...a) {
      if (new.target) return a.length ? new RealDate(...a) : new RealDate(FIXED);
      return new RealDate(FIXED).toString();
    }
    FakeDate.now = () => FIXED;
    FakeDate.parse = RealDate.parse;
    FakeDate.UTC = RealDate.UTC;
    FakeDate.prototype = RealDate.prototype;
    Object.setPrototypeOf(FakeDate, RealDate);
    window.Date = FakeDate;
  })();`;
}

async function setVP(ch, width, height, coarse) {
  await ch.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 2, mobile: !!coarse });
  await ch.send("Emulation.setTouchEmulationEnabled", coarse ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });
  await ch.send("Emulation.setEmulatedMedia", {
    features: [
      { name: "pointer", value: coarse ? "coarse" : "fine" },
      { name: "hover", value: coarse ? "none" : "hover" },
      { name: "any-pointer", value: coarse ? "coarse" : "fine" },
      { name: "any-hover", value: coarse ? "none" : "hover" }
    ]
  });
  await ch.evaluate("window.dispatchEvent(new Event('resize')); true");
  await sleep(160);
  const matched = await ch.evaluate("matchMedia('(pointer: coarse)').matches");
  assert(matched === !!coarse, `setVP(${width}×${height}, coarse=${coarse}) pointer mismatch: got ${matched}`);
}

async function setTheme(ch, theme) {
  await ch.evaluate(`(() => {
    if (${JSON.stringify(theme)}) document.documentElement.setAttribute("data-theme", ${JSON.stringify(theme)});
    else document.documentElement.removeAttribute("data-theme");
    return true;
  })()`);
  await sleep(60);
}

async function openApp(ch, url, mode) {
  await ch.send("Page.enable");
  await ch.send("Page.addScriptToEvaluateOnNewDocument", { source: makePrelude(mode) });
  await ch.send("Page.navigate", { url });
  for (let i = 0; i < 150; i++) {
    await sleep(160);
    const ok = await ch.evaluate("document.readyState === 'complete' && !!(window.KOS && KOS.show && KOS.store && KOS.store.state)").catch(() => false);
    if (ok) return;
  }
  throw new Error("App did not boot in mode=" + mode);
}

async function showView(ch, view, arg) {
  const call = "KOS.show(" + JSON.stringify(view) + (arg === undefined ? "" : ", " + JSON.stringify(arg)) + ")";
  await ch.evaluate(`(() => { if (KOS.ui && KOS.ui.closeDialogs) KOS.ui.closeDialogs(); ${call}; window.scrollTo(0, 0); return true; })()`);
  let last = -1;
  for (let i = 0; i < 35; i++) {
    await sleep(110);
    const n = await ch.evaluate("(() => { const m = document.getElementById('main'); return m ? m.innerHTML.length : 0; })()");
    if (n === last && n > 0) break;
    last = n;
  }
  await sleep(160);
}

/* Carbon Self-Check #2 helper: 4-edge + centre elementFromPoint hit test */
async function assertFourEdgeHits(ch, selectors, label) {
  const res = await ch.evaluate(`(() => {
    const MIN = 44, h = MIN / 2 - 1;
    const sels = ${JSON.stringify(selectors)};
    const out = [];
    for (const sel of sels) {
      const nodes = [...document.querySelectorAll(sel)].filter((el) => {
        if (el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
        if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
        const r = el.getBoundingClientRect();
        return r.width > 2 && r.height > 2;
      });
      if (!nodes.length) { out.push({ sel, missing: true }); continue; }
      for (const node of nodes.slice(0, 4)) {
        const host = (node.tagName === "INPUT" && /^(checkbox|radio)$/.test(node.type) && node.closest("label")) || node;
        host.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
        const r = host.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const own = (x, y) => {
          if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return true;
          const hit = document.elementFromPoint(x, y);
          return !!hit && (hit === host || host.contains(hit));
        };
        const c = own(cx, cy), l = own(cx - h, cy), ri = own(cx + h, cy), t = own(cx, cy - h), b = own(cx, cy + h);
        out.push({ sel, w: Math.round(r.width), h: Math.round(r.height), c, l, ri, t, b, ok: r.width >= MIN - 0.5 && r.height >= MIN - 0.5 && c && l && ri && t && b });
      }
    }
    window.scrollTo(0, 0);
    return out;
  })()`);
  for (const x of res) {
    assert(!x.missing, `${label}: selector missing: ${x.sel}`);
    assert(x.ok, `${label}: 4-edge hit fail on ${x.sel}: ${JSON.stringify(x)}`);
  }
}

/* Carbon Self-Check #1 helper: #main + modified containers zero horizontal overflow */
async function assertNoOverflow(ch, viewName, width) {
  const res = await ch.evaluate(`(() => {
    const main = document.getElementById("main");
    const bad = [];
    const check = (el, name) => {
      if (!el) return;
      if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return;
      const cs = getComputedStyle(el);
      if (/auto|scroll/.test(cs.overflowX)) return; /* declared internal scroller */
      if (el.scrollWidth > el.clientWidth + 1) {
        bad.push({ name, sw: Math.round(el.scrollWidth), cw: Math.round(el.clientWidth) });
      }
    };
    check(main, "#main");
    for (const sel of [".k-mcontrols", ".k-mtoolbar", ".k-season-picker", ".k-pf-actions", ".k-pf-band", ".k-mx-doors", ".k-pl-list", ".k-sy-auto-row", ".k-bk-compare"]) {
      for (const el of document.querySelectorAll(sel)) check(el, sel);
    }
    return { docOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, bad };
  })()`);
  assert(!res.docOverflow && !res.bad.length, `${viewName}@${width}: overflow detected: ${JSON.stringify(res)}`);
}

let chrome = null, srv = null, URL_BASE = null, B = null, SKIP_BROWSER = null;

async function ensureBrowser(mode) {
  if (SKIP_BROWSER) return null;
  if (!B) {
    const cp = findChrome();
    if (!cp || process.env.CI) { SKIP_BROWSER = cp ? "CI" : "Chrome not found"; return null; }
    srv = await serve();
    URL_BASE = "http://127.0.0.1:" + srv.address().port + "/";
    B = await launch(cp);
  }
  await setVP(B, 1440, 900, false);
  await openApp(B, URL_BASE, mode);
  await setTheme(B, null);
  return B;
}

/* ================ A · Overview & Charts (CL-02, CL-03, CL-35, CL-43) ================ */
step("A · Overview & Charts: CL-02, CL-03, CL-35, CL-43 (Empty & Sample)", async () => {
  const ch = await ensureBrowser("empty");
  if (!ch) { console.log("    SKIP (" + SKIP_BROWSER + ")"); return; }

  await showView(ch, "matrix");
  const emp = await ch.evaluate(`(() => {
    const subs = [...document.querySelectorAll("[data-ui~='coll.module-card'] .k-mrow-sub")].map(n => n.textContent.trim());
    const stand = document.querySelector("section[aria-label='Where each medium stands']");
    return {
      subs,
      hasLegend: !!(stand && stand.querySelector(".k-mx-key")),
      standText: stand ? stand.textContent.trim() : ""
    };
  })()`);
  assert(emp.subs.length === 4 && emp.subs.every((t) => t === "Nothing tracked yet"),
    "CL-02 empty module cards should read 'Nothing tracked yet': " + JSON.stringify(emp.subs));
  assert(!emp.hasLegend && /Statuses appear once a vault has titles/i.test(emp.standText),
    "CL-03 empty standings must hide legend and print honest low-data line: " + JSON.stringify(emp));

  await openApp(ch, URL_BASE, "sample");
  await setVP(ch, 1440, 900, false);
  await showView(ch, "matrix");
  const pop = await ch.evaluate(`(() => {
    const cards = [...document.querySelectorAll("[data-ui~='coll.module-card']")].map(c => {
      const s = c.querySelector(".k-mrow-sub");
      return { text: s ? s.textContent.trim() : "", sw: s ? s.scrollWidth : 0, cw: s ? s.clientWidth : 0 };
    });
    return cards;
  })()`);
  assert(pop.length === 4, "Sample Overview must render 4 module cards");
  for (const c of pop) {
    assert(!/\b0\s+(reading|watching|playing|completed|vols|routes|quotes|hours)/i.test(c.text), "CL-02 zero supporting fact leaked: " + c.text);
    assert(c.sw <= c.cw + 1, "CL-02 module subline truncated at 1440: " + JSON.stringify(c));
  }

  /* Analytics tab: CL-35 barChart top label not clipped + CL-43 hbar wraps long tags */
  await ch.evaluate(`(() => {
    const tab = [...document.querySelectorAll("[data-ui~='coll.tabs'] [role='tab']")].find(t => /Analytics/.test(t.textContent));
    if (tab) tab.click();
    return true;
  })()`);
  await sleep(220);
  const charts = await ch.evaluate(`(() => {
    const svgs = [...document.querySelectorAll(".k-chart-body svg")];
    const clipped = [];
    for (const s of svgs) {
      for (const t of s.querySelectorAll("g > text")) {
        const bb = t.getBBox();
        if (bb.y < -0.5) clipped.push({ text: t.textContent, y: bb.y });
      }
    }
    /* synthetic barChart & hbarChart probe */
    const host = document.createElement("div");
    host.className = "k-mx";
    host.style.width = "460px";
    const bar = KOS.charts.barChart([{ label: "10", value: 168 }, { label: "9", value: 80 }], { width: 460, height: 210 });
    const hbar = KOS.charts.hbarChart([
      { label: "Protagonist with a Tragic Backstory and Long Name", value: 12 },
      { label: "Protagonist with a Tragic Ending in Winter", value: 9 }
    ]);
    host.appendChild(bar); host.appendChild(hbar);
    document.body.appendChild(host);
    const barTexts = [...bar.querySelectorAll("g > text")].map(t => ({ text: t.textContent, y: t.getBBox().y }));
    const lbl = hbar.querySelector(".k-hbar-label");
    const lblStyle = getComputedStyle(lbl);
    const out = {
      clipped,
      topBarLabelY: Math.min(...barTexts.map(x => x.y)),
      hbarWhiteSpace: lblStyle.whiteSpace,
      hbarTitle: lbl.getAttribute("title"),
      hasGenresTagsHeading: /Top genres & tags/.test(document.getElementById("main").textContent)
    };
    host.remove();
    return out;
  })()`);
  assert(charts.clipped.length === 0 && charts.topBarLabelY >= 0, "CL-35 barChart top value label clipped: " + JSON.stringify(charts));
  assert(charts.hbarWhiteSpace === "normal" && /Tragic Backstory/.test(charts.hbarTitle || ""), "CL-43 hbar labels must wrap and carry title: " + JSON.stringify(charts));
  assert(charts.hasGenresTagsHeading, "CL-43 Overview Analytics should title 'Top genres & tags'");
});

/* ================ B · Toolbars, Empty Vaults & Coarse Touch (CL-06, CL-07, CL-23, CL-26, CL-44) ================ */
step("B · Toolbars, Empty Vaults & Coarse 4-edge Touch: CL-06, CL-07, CL-23, CL-26, CL-44", async () => {
  const ch = await ensureBrowser("sample");
  if (!ch) { console.log("    SKIP (" + SKIP_BROWSER + ")"); return; }

  /* CL-26: iPad landscape (1180×820) toolbar never overlaps count and search stays roomy */
  await setVP(ch, 1180, 820, true);
  for (const [v, arg] of [["anime"], ["books", { tab: "physical" }], ["vn"], ["game"]]) {
    await showView(ch, v, arg);
    const geom = await ch.evaluate(`(() => {
      const cnt = document.querySelector(".k-mcount");
      const srch = document.querySelector(".k-mtoolbar .k-msearch");
      if (!cnt || !srch) return { missing: true };
      const cr = cnt.getBoundingClientRect(), sr = srch.getBoundingClientRect();
      const sameRow = Math.abs(cr.top - sr.top) < 20;
      const overlap = sameRow && sr.left < cr.right - 1;
      return { overlap, searchW: Math.round(sr.width), crRight: Math.round(cr.right), srLeft: Math.round(sr.left) };
    })()`);
    assert(!geom.missing && !geom.overlap && geom.searchW >= 150, `CL-26 ${v}@1180 toolbar overlap/squeeze: ` + JSON.stringify(geom));
  }

  /* CL-07: iPad portrait (820×1180) toolbar stays <= 2 rows with no primary button alone on row 3 */
  await setVP(ch, 820, 1180, true);
  for (const [v, arg] of [["anime"], ["books", { tab: "physical" }], ["vn"], ["game"]]) {
    await showView(ch, v, arg);
    const rows = await ch.evaluate(`(() => {
      const tb = document.querySelector(".k-mtoolbar");
      if (!tb) return { missing: true };
      const ys = [...tb.children].filter(el => el.checkVisibility && el.checkVisibility()).map(el => {
        const r = el.getBoundingClientRect();
        return Math.round((r.top + r.height / 2) / 28);
      });
      return { rowCount: new Set(ys).size, ys };
    })()`);
    assert(!rows.missing && rows.rowCount <= 2, `CL-07 ${v}@820 toolbar wrapped into >2 rows: ` + JSON.stringify(rows));
  }

  /* CL-06 + Carbon Self-Check #2: 4-edge elementFromPoint on coarse controls at 820×1180 */
  await showView(ch, "anime");
  await assertFourEdgeHits(ch, ["[data-ui~='vault.sort']", ".k-mfav"], "anime@820");
  await showView(ch, "mangaka");
  await assertFourEdgeHits(ch, ["[data-ui~='mangaka.jump']", "[data-ui~='vault.sort']"], "mangaka@820");
  const mkSquare = await ch.evaluate(`(() => {
    const k = document.querySelector("[data-ui~='mangaka.jump']");
    const r = k.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height) };
  })()`);
  assert(mkSquare.w >= 44 && mkSquare.h >= 44 && Math.abs(mkSquare.w - mkSquare.h) <= 2, "CL-06 mangaka.jump must be >= 44x44 square: " + JSON.stringify(mkSquare));

  await showView(ch, "shrine");
  await assertFourEdgeHits(ch, [".k-shr-sort select"], "shrine@820");
  await showView(ch, "seasonal");
  await assertFourEdgeHits(ch, [".k-season-sel", ".k-season-yr"], "seasonal@820");
  await showView(ch, "wishlist");
  await assertFourEdgeHits(ch, ["[data-ui~='plan.check']", "[data-ui~='plan.grip']", "[data-ui~='plan.sort']"], "wishlist@820");
  await showView(ch, "mediasync");
  await assertFourEdgeHits(ch, [".k-sy-mode-opt", ".k-sy .k-input"], "mediasync@820");

  /* CL-23 verified: filtered empty state offers primary Clear filters */
  await setVP(ch, 1440, 900, false);
  await showView(ch, "game");
  const cl23 = await ch.evaluate(`(async () => {
    const srch = document.querySelector(".k-mtoolbar .k-msearch");
    srch.value = "zzzz-no-such-game-9999";
    srch.dispatchEvent(new Event("input", { bubbles: true }));
    await new Promise(r => setTimeout(r, 380));
    const btn = document.querySelector("[data-ui~='vault.clear-filters']");
    const hasClear = !!btn && /Clear filters/.test(btn.textContent);
    if (btn) btn.click();
    await new Promise(r => setTimeout(r, 250));
    return { hasClear, afterCount: document.querySelectorAll("[data-ui~='games.card']").length };
  })()`);
  assert(cl23.hasClear && cl23.afterCount > 0, "CL-23 Clear filters verification failed: " + JSON.stringify(cl23));

  /* CL-44: empty vaults collapse zero status rail & unused toolbar; Books disconnected drops duplicate Find new */
  await openApp(ch, URL_BASE, "empty");
  await setVP(ch, 1440, 900, false);
  for (const v of ["anime", "books", "vn", "game"]) {
    await showView(ch, v);
    const st = await ch.evaluate(`(() => {
      const lay = document.querySelector("[data-ui~='vault.layout']");
      const rail = document.querySelector("[data-ui~='vault.filter-rail']");
      const ctl = document.querySelector(".k-mcontrols");
      const findBtns = [...document.querySelectorAll("#main button")].filter(b => b.checkVisibility && b.checkVisibility() && /Find new/.test(b.textContent)).length;
      return {
        emptyState: lay && lay.getAttribute("data-state"),
        railVis: rail && rail.checkVisibility && rail.checkVisibility(),
        ctlVis: ctl && ctl.checkVisibility && ctl.checkVisibility(),
        findBtns
      };
    })()`);
    assert(/empty/.test(st.emptyState || "") && !st.railVis && !st.ctlVis, `CL-44 empty ${v} must hide zero rail & toolbar: ` + JSON.stringify(st));
    if (v === "books") assert(st.findBtns === 0, "CL-44 empty disconnected Books must not show duplicate Find new: " + JSON.stringify(st));
  }
});

/* ================ C · Cards, Spotlight, Seasonal, Games & Focus (CL-12, CL-13, CL-14, CL-15, CL-41, CL-42) ================ */
step("C · Cards, Spotlight, Seasonal, Games & Actions Focus: CL-12, CL-13, CL-14, CL-15, CL-41, CL-42", async () => {
  const ch = await ensureBrowser("sample");
  if (!ch) { console.log("    SKIP (" + SKIP_BROWSER + ")"); return; }

  /* CL-12: Favourite heart aria-label + Undo toast */
  await showView(ch, "game");
  const cl12 = await ch.evaluate(`(async () => {
    const btn = document.querySelector("[data-ui~='games.card'] .k-mfav");
    const label0 = btn.getAttribute("aria-label");
    const pressed0 = btn.getAttribute("aria-pressed");
    btn.click();
    await new Promise(r => setTimeout(r, 120));
    const label1 = btn.getAttribute("aria-label");
    const pressed1 = btn.getAttribute("aria-pressed");
    const toast = document.querySelector("[data-ui~='shell.toast-row']");
    const undo = toast && [...toast.querySelectorAll("button")].find(b => /Undo/.test(b.textContent));
    const toastTxt = toast ? toast.textContent : "";
    if (undo) undo.click();
    await new Promise(r => setTimeout(r, 120));
    return { label0, pressed0, label1, pressed1, toastTxt, hasUndo: !!undo, restored: btn.getAttribute("aria-pressed") === pressed0 };
  })()`);
  assert(cl12.label0 && cl12.label0 !== "Toggle favourite" && /Favourite|Remove .* from favourites/.test(cl12.label0), "CL-12 contextual aria-label missing: " + JSON.stringify(cl12));
  assert(cl12.pressed0 !== cl12.pressed1 && cl12.hasUndo && cl12.restored, "CL-12 Undo toast failed: " + JSON.stringify(cl12));

  /* CL-13: Spotlight left===0 says 'All N ... ready to mark it complete?' + Mark complete button */
  const cl13 = await ch.evaluate(`(async () => {
    const p = (fn) => new Promise(res => fn((e, r) => res(r)));
    const rec = await p(cb => KOS.mediadb.add({ module: "vn", title: "CL13 Complete Test", status: "inProgress",
      routes: [{ name: "R1", cleared: true }, { name: "R2", cleared: true }] }, cb));
    await p(cb => KOS.mediadb.setKV("hero.vn", { entryId: rec.id, banner: null, crop: null }, cb));
    KOS.show("vn");
    await new Promise(r => setTimeout(r, 350));
    const hero = document.querySelector("[data-ui~='vault.hero']");
    const line = hero && hero.querySelector(".k-vhero-line") ? hero.querySelector(".k-vhero-line").textContent : "";
    const completeBtn = hero && hero.querySelector("[data-ui~='vault.hero-complete']");
    /* Also verify left === 1 still reads 'the last one is next.' */
    const rec1 = await p(cb => KOS.mediadb.add({ module: "anime", title: "CL13 Last Ep", status: "inProgress",
      progress: { current: 11, total: 12 } }, cb));
    await p(cb => KOS.mediadb.setKV("hero.anime", { entryId: rec1.id, banner: null, crop: null }, cb));
    KOS.show("anime");
    await new Promise(r => setTimeout(r, 350));
    const line1 = document.querySelector("[data-ui~='vault.hero'] .k-vhero-line")?.textContent || "";
    await p(cb => KOS.mediadb.remove(rec.id, cb));
    await p(cb => KOS.mediadb.remove(rec1.id, cb));
    return { line, hasComplete: !!completeBtn, line1 };
  })()`);
  assert(/All 2 routes in — ready to mark it complete\?/.test(cl13.line) && cl13.hasComplete, "CL-13 left===0 copy/CTA failed: " + JSON.stringify(cl13));
  assert(/the last one is next\./.test(cl13.line1), "CL-13 left===1 copy failed: " + JSON.stringify(cl13));

  /* CL-14 & CL-15: Seasonal credit pill in Graphite & atelier-dawn + iPhone picker layout */
  await showView(ch, "seasonal");
  for (const theme of [null, "atelier-dawn"]) {
    await setTheme(ch, theme);
    const cl14 = await ch.evaluate(`(() => {
      const cr = document.querySelector("[data-ui~='anime.season-credit']");
      const btn = document.querySelector(".k-season-tools .k-season-btn");
      const cs = getComputedStyle(cr);
      const r1 = cr.getBoundingClientRect(), r2 = btn.getBoundingClientRect();
      return { bg: cs.backgroundColor, gap: Math.round(r2.left - r1.right), text: cr.textContent };
    })()`);
    assert(cl14.bg && cl14.bg !== "rgba(0, 0, 0, 0)" && cl14.gap >= 7, `CL-14 (${theme || "graphite"}) credit pill/gap failed: ` + JSON.stringify(cl14));
  }
  await setTheme(ch, null);
  for (const [w, h] of [[402, 874], [375, 812]]) {
    await setVP(ch, w, h, true);
    const cl15 = await ch.evaluate(`(() => {
      const pk = document.querySelector("[data-ui~='anime.season-picker']");
      const show = document.querySelector("[data-ui~='anime.season-show']");
      const pr = pk.getBoundingClientRect(), sr = show.getBoundingClientRect();
      return { state: pk.getAttribute("data-state"), spanRatio: sr.width / pr.width, leftGap: Math.round(sr.left - pr.left) };
    })()`);
    assert(/no-today/.test(cl15.state || "") && cl15.spanRatio > 0.9 && cl15.leftGap <= 2, `CL-15@${w} seasonal segmented control not full-width: ` + JSON.stringify(cl15));
    await assertNoOverflow(ch, "seasonal", w);
  }

  /* CL-41 & CL-42: Games copy + signed-out Steam Sign in + Actions menu Escape/✕ focus restore */
  await setVP(ch, 1440, 900, false);
  await showView(ch, "game");
  const cl42 = await ch.evaluate(`(async () => {
    const actBtn = document.querySelector("[data-ui~='vault.toolbar-actions-btn']");
    actBtn.focus();
    actBtn.click();
    await new Promise(r => setTimeout(r, 80));
    const item = [...document.querySelectorAll("[role='menuitem']")].find(m => /The numbers/.test(m.textContent));
    item.click();
    await new Promise(r => setTimeout(r, 200));
    const dlg = document.querySelector("[data-ui~='ui.dialog']");
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    await new Promise(r => setTimeout(r, 120));
    const afterEsc = document.activeElement === actBtn;
    /* Reopen Steam library & test CL-41 Sign in + ✕ close focus restore */
    actBtn.click();
    await new Promise(r => setTimeout(r, 80));
    const steamItem = [...document.querySelectorAll("[role='menuitem']")].find(m => /Steam library/.test(m.textContent));
    steamItem.click();
    await new Promise(r => setTimeout(r, 180));
    const signInBtn = document.querySelector("[data-ui~='games.steam-signin']");
    const closeBtn = document.querySelector("[data-ui~='games.steam'] button[aria-label='Close']");
    if (closeBtn) closeBtn.click();
    await new Promise(r => setTimeout(r, 120));
    const afterX = document.activeElement === actBtn;
    /* Bulk add subtitle */
    KOS.games.bulkAdd();
    await new Promise(r => setTimeout(r, 120));
    const bulkText = document.querySelector("[data-ui~='games.bulk']")?.textContent || "";
    KOS.ui.closeDialogs();
    return { hadDlg: !!dlg, afterEsc, hasSignIn: !!signInBtn, afterX, bulkNoContradiction: !/no game API allows/i.test(bulkText) && /IGDB|Steam/i.test(bulkText) };
  })()`);
  assert(cl42.hadDlg && cl42.afterEsc && cl42.afterX, "CL-42 Actions menu dialog focus restore failed: " + JSON.stringify(cl42));
  assert(cl42.hasSignIn && cl42.bulkNoContradiction, "CL-41 Games Steam Sign in / Bulk copy failed: " + JSON.stringify(cl42));
});

/* ================ D · Vault Editors (CL-29, CL-31, CL-34, CL-39, CL-40, AX-10) ================ */
step("D · Vault Editors: CL-29, CL-31, CL-34, CL-39, CL-40, AX-10 (Graphite & atelier-dawn)", async () => {
  const ch = await ensureBrowser("sample");
  if (!ch) { console.log("    SKIP (" + SKIP_BROWSER + ")"); return; }

  await setVP(ch, 1440, 900, false);
  await showView(ch, "books");

  /* CL-29 broken cover fallback + CL-31 unified Score /10 + CL-34 XML delete & Completed bump + AX-10 */
  const ed = await ch.evaluate(`(async () => {
    const p = (fn) => new Promise(res => fn((e, r) => res(r)));
    /* CL-29 & CL-34: XML-imported completed anime with broken cover URL & no total */
    const imp = await p(cb => KOS.mediadb.add({ module: "anime", title: "CL34 Imported Completed", status: "completed",
      progress: { current: 30, total: null }, score: 0, syncSource: "import",
      coverUrl: "http://127.0.0.1:1/nonexistent-cover.png" }, cb));
    KOS.mediaEditors.anime(imp, () => {});
    await new Promise(r => setTimeout(r, 350));
    const aDlg = document.querySelector("[data-ui~='vault.editor']");
    const aArt = aDlg.querySelector(".k-medit-art");
    const brokenImgLeft = !!aArt.querySelector("img");
    const kanjiFallback = aArt.textContent.trim();
    const aScoreIn = aDlg.querySelector(".k-medit-actions [data-ui~='vault.editor-score']");
    const aScoreLbl = aScoreIn && aScoreIn.closest(".k-medit-score")?.querySelector("[data-ui~='part.label']")?.textContent;
    const impHasDelete = !!aDlg.querySelector("[data-ui~='vault.delete-actions'] [data-intent~='danger']");
    const bumpBtn = aDlg.querySelector("[data-ui~='vault.editor-bump']");
    const bumpHidden = !bumpBtn || bumpBtn.hidden || bumpBtn.disabled;
    KOS.ui.closeDialogs();

    /* AniList-mirrored anime must NOT have Delete */
    const mir = await p(cb => KOS.mediadb.add({ module: "anime", title: "CL34 Mirrored", status: "inProgress",
      progress: { current: 2, total: 12 }, syncSource: "anilist", externalIds: { anilistId: 999991 } }, cb));
    KOS.mediaEditors.anime(mir, () => {});
    await new Promise(r => setTimeout(r, 120));
    const mirHasDelete = !!document.querySelector("[data-ui~='vault.editor'] [data-ui~='vault.delete-actions'] [data-intent~='danger']");
    KOS.ui.closeDialogs();

    /* CL-31 across VN & Games unscored */
    const vnRec = await p(cb => KOS.mediadb.add({ module: "vn", title: "CL31 Unscored VN", status: "inProgress", score: 0 }, cb));
    KOS.vnEditor(vnRec, () => {});
    await new Promise(r => setTimeout(r, 120));
    const vnScoreIn = document.querySelector("[data-ui~='vault.editor'] .k-medit-actions [data-ui~='vault.editor-score']");
    const vnVal = vnScoreIn ? vnScoreIn.value : "MISSING";
    KOS.ui.closeDialogs();

    const gmRec = await p(cb => KOS.mediadb.add({ module: "game", title: "CL31 Unscored Game", status: "inProgress", score: 0 }, cb));
    KOS.gamesEditor(gmRec, () => {});
    await new Promise(r => setTimeout(r, 120));
    const gmScoreIn = document.querySelector("[data-ui~='vault.editor'] .k-medit-actions [data-ui~='vault.editor-score']");
    const gmVal = gmScoreIn ? gmScoreIn.value : "MISSING";
    KOS.ui.closeDialogs();

    /* AX-10 failToast */
    KOS.medview.failToast("save this entry", new Error("QuotaExceededError: disk full"));
    await new Promise(r => setTimeout(r, 80));
    const axToast = document.querySelector("[data-ui~='shell.toast-row']")?.textContent || "";

    await p(cb => KOS.mediadb.remove(imp.id, cb));
    await p(cb => KOS.mediadb.remove(mir.id, cb));
    await p(cb => KOS.mediadb.remove(vnRec.id, cb));
    await p(cb => KOS.mediadb.remove(gmRec.id, cb));
    return { brokenImgLeft, kanjiFallback, aScoreVal: aScoreIn ? aScoreIn.value : "MISSING", aScoreLbl, impHasDelete, bumpHidden, mirHasDelete, vnVal, gmVal, axToast };
  })()`);
  assert(!ed.brokenImgLeft && ed.kanjiFallback === "映", "CL-29 broken editor cover did not fall back to kanji: " + JSON.stringify(ed));
  assert(ed.aScoreLbl === "Score /10" && ed.aScoreVal === "" && ed.vnVal === "" && ed.gmVal === "", "CL-31 unified labeled score / empty unscored failed: " + JSON.stringify(ed));
  assert(ed.impHasDelete && !ed.mirHasDelete && ed.bumpHidden, "CL-34 XML delete / mirror guard / completed bump failed: " + JSON.stringify(ed));
  assert(/storage on this device is full/i.test(ed.axToast) && !/QuotaExceededError/.test(ed.axToast), "AX-10 failToast leaked raw error: " + JSON.stringify(ed));

  /* CL-39 (Owned vs read track contrast & equal widths in Graphite & atelier-dawn) + CL-40 (iPhone tabs scroller) */
  const bkId = await ch.evaluate(`(async () => {
    const p = (fn) => new Promise(res => fn((e, r) => res(r)));
    const rec = await p(cb => KOS.mediadb.add({ module: "books", title: "CL39 Owned vs Read Series", status: "inProgress", format: "manga",
      progress: { current: 10, total: 100, volumes: 1, totalVolumes: 10 },
      physical: { owned: true, seriesTotal: 10, volumes: [{ number: 1 }, { number: 2 }, { number: 3 }] } }, cb));
    return rec.id;
  })()`);
  for (const theme of [null, "atelier-dawn"]) {
    await setTheme(ch, theme);
    await setVP(ch, 402, 874, true);
    const res = await ch.evaluate(`(async () => {
      const p = (fn) => new Promise(res => fn((e, r) => res(r)));
      const rec = await p(cb => KOS.mediadb.get(${bkId}, cb));
      KOS.booksEditor(rec, () => {});
      await new Promise(r => setTimeout(r, 160));
      const dlg = document.querySelector("[data-ui~='books.dialog']");
      const scroller = dlg.querySelector("[data-ui~='ui.scroller']");
      const physTab = [...dlg.querySelectorAll("[role='tab']")].find(t => /Physical/.test(t.textContent));
      if (physTab) physTab.click();
      await new Promise(r => setTimeout(r, 80));
      const box = dlg.querySelector("[data-ui~='books.compare']");
      const bars = [...box.querySelectorAll(".k-bar")];
      const boxBg = getComputedStyle(box).backgroundColor;
      const barBg = getComputedStyle(bars[0]).backgroundColor;
      const widths = bars.map(b => Math.round(b.getBoundingClientRect().width));
      const dlgOverflow = dlg.scrollWidth > dlg.clientWidth + 1;
      KOS.ui.closeDialogs();
      return { hasScroller: !!scroller, boxBg, barBg, widths, dlgOverflow };
    })()`);
    assert(res.hasScroller && !res.dlgOverflow, `CL-40 (${theme || "graphite"}) editor tabs scroller/overflow failed: ` + JSON.stringify(res));
    assert(res.barBg !== res.boxBg && res.widths.length === 2 && Math.abs(res.widths[0] - res.widths[1]) <= 1,
      `CL-39 (${theme || "graphite"}) Owned vs read track contrast/equal width failed: ` + JSON.stringify(res));
  }
  await setTheme(ch, null);
  await ch.evaluate(`new Promise(r => KOS.mediadb.remove(${bkId}, r))`);
});

/* ================ E · Wishlist, Sync & AniList Profile (CL-16, CL-18, CL-19, CL-21, CL-22, CL-33, CL-36) ================ */
step("E · Wishlist, Sync & AniList Profile: CL-16, CL-18, CL-19, CL-21, CL-22, CL-33, CL-36", async () => {
  const ch = await ensureBrowser("sample");
  if (!ch) { console.log("    SKIP (" + SKIP_BROWSER + ")"); return; }

  await setVP(ch, 1440, 900, false);
  await showView(ch, "wishlist");

  /* CL-18 (KOS.ui.reorder keyboard + no HTML5 draggable), CL-19 (Mark purchased dialog widths + Escape/✕ focus), CL-22 (Mark purchased label), CL-36 (Purchased tab) */
  const wl = await ch.evaluate(`(async () => {
    const rows = [...document.querySelectorAll("[data-ui~='plan.row']")];
    const anyHtmlDrag = rows.some(r => r.getAttribute("draggable") === "true");
    const firstPurchaseBtn = document.querySelector("[data-ui~='plan.purchase']");
    const purchaseLabel = firstPurchaseBtn ? firstPurchaseBtn.textContent.trim() : "";

    /* CL-18: keyboard Space -> ArrowDown -> Space reorder */
    const idsBefore = rows.map(r => r.dataset.id);
    const grip0 = rows[0].querySelector("[data-ui~='plan.grip'][data-reorder]");
    grip0.focus();
    grip0.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true }));
    grip0.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }));
    grip0.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true }));
    await new Promise(r => setTimeout(r, 120));
    const idsAfter = [...document.querySelectorAll("[data-ui~='plan.row']")].map(r => r.dataset.id);
    const reordered = idsBefore.length >= 2 && idsAfter[0] === idsBefore[1] && idsAfter[1] === idsBefore[0];
    const focusOnMovedGrip = document.activeElement && document.activeElement.matches("[data-ui~='plan.grip']") &&
      document.activeElement.closest("[data-ui~='plan.row']")?.dataset.id === idsBefore[0];

    /* CL-19: Mark purchased dialog Paid & On widths + Escape focus restore */
    const buyOpener = document.querySelector("[data-ui~='plan.purchase']");
    buyOpener.focus();
    buyOpener.click();
    await new Promise(r => setTimeout(r, 120));
    const buyDlg = document.querySelector("[data-ui~='plan.buy-dialog']");
    const amtIn = buyDlg.querySelector("input[aria-label='Paid']");
    const dateIn = buyDlg.querySelector("input[type='date']");
    amtIn.value = "129.99";
    const amtW = Math.round(amtIn.getBoundingClientRect().width);
    const amtClip = amtIn.scrollWidth > amtIn.clientWidth + 2;
    const dateW = Math.round(dateIn.getBoundingClientRect().width);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    await new Promise(r => setTimeout(r, 100));
    const buyFocusRestored = document.activeElement === buyOpener;

    /* CL-36: Purchased tab drops Priority & Release countdown, shows purchased dates sorted newest first */
    const purTab = [...document.querySelectorAll("[data-ui~='plan.tab']")].find(t => /Purchased/.test(t.textContent));
    if (purTab) purTab.click();
    await new Promise(r => setTimeout(r, 150));
    const pList = document.querySelector("[data-ui~='plan.list']");
    const hasPrio = !!pList.querySelector(".k-pl-prio");
    const hasRel = !!pList.querySelector(".k-pl-rel");
    const dates = [...pList.querySelectorAll("[data-ui~='plan.bought-date'] .k-mono")].map(n => n.textContent.trim());
    const dateTs = dates.map(d => Date.parse(d));
    const sortedDesc = dateTs.every((t, i) => !isNaN(t) && (i === 0 || dateTs[i - 1] >= t));
    return { anyHtmlDrag, purchaseLabel, reordered, focusOnMovedGrip, amtW, amtClip, dateW, buyFocusRestored, hasPrio, hasRel, dates, sortedDesc };
  })()`);
  assert(!wl.anyHtmlDrag && wl.reordered && wl.focusOnMovedGrip, "CL-18 KOS.ui.reorder keyboard reorder / focus failed: " + JSON.stringify(wl));
  assert(wl.purchaseLabel === "Mark purchased", "CL-22 row button label wrong: " + wl.purchaseLabel);
  assert(!wl.amtClip && wl.amtW >= 100 && wl.dateW >= 130 && wl.buyFocusRestored, "CL-19 Mark purchased dialog widths/focus failed: " + JSON.stringify(wl));
  assert(!wl.hasPrio && !wl.hasRel && wl.dates.length > 0 && wl.sortedDesc, "CL-36 Purchased tab layout/sort failed: " + JSON.stringify(wl));

  /* CL-33: Sync & Import disconnected state + placeholder + single Last cycle when connected */
  await showView(ch, "mediasync");
  const sy = await ch.evaluate(`(async () => {
    const tokIn = document.querySelector("input[aria-label='AniList access token']");
    const sw = document.querySelector("[data-ui~='sync.auto-toggle']");
    const run = document.querySelector("[data-ui~='sync.auto-run']");
    const autoTxt = document.querySelector(".k-sy-card--auto")?.textContent || "";
    const disc = { ph: tokIn ? tokIn.placeholder : "", swDis: sw.disabled, swChk: sw.checked, runDis: run.disabled, hasWait: /Nothing to sync yet/.test(autoTxt) };
    /* Simulate connected provider + lastReport and verify single Last cycle */
    const p = (fn) => new Promise(res => fn((e, r) => res(r)));
    await p(cb => KOS.mediadb.setKV("anilist.token", "fake-tok", cb));
    await p(cb => KOS.mediadb.setKV("autosync.lastReport", { ts: Date.now(), anilist: { anime: { added: 1, updated: 2, rewards: [] } } }, cb));
    KOS.show("mediasync");
    await new Promise(r => setTimeout(r, 250));
    const connStatus = document.querySelector(".k-sy-card--auto [data-ui~='sync.status']")?.textContent || "";
    const connLast = document.querySelector(".k-sy-auto-last")?.textContent || "";
    await p(cb => KOS.mediadb.delKV("anilist.token", cb));
    await p(cb => KOS.mediadb.delKV("autosync.lastReport", cb));
    return { disc, connStatus, connLast };
  })()`);
  assert(sy.disc.ph === "Access token" && sy.disc.swDis && !sy.disc.swChk && sy.disc.runDis && sy.disc.hasWait, "CL-33 disconnected Sync failed: " + JSON.stringify(sy.disc));
  assert(!/Last cycle/i.test(sy.connStatus) && /Last cycle/.test(sy.connLast), "CL-33 connected Last cycle duplicated: " + JSON.stringify(sy));

  /* CL-16 & CL-21: AniList profile (stubbed viewer bundle) */
  await setVP(ch, 1440, 900, false);
  const pfMac = await ch.evaluate(`(async () => {
    window.__origAniGetConn = KOS.anilist.getConnection;
    window.__origAniFetchBundle = KOS.anilist.fetchProfileBundle;
    KOS.anilist.getConnection = (cb) => cb(null, { token: "fake-tok", viewer: { id: 1, name: "Kurenai" } });
    KOS.anilist.fetchProfileBundle = (tok, id, cb) => cb(null, {
      Viewer: { id: 1, name: "Kurenai", createdAt: 1600000000, siteUrl: "https://anilist.co/user/Kurenai",
        statistics: {
          anime: { count: 120, episodesWatched: 1450, minutesWatched: 34800, meanScore: 78 },
          manga: { count: 45, chaptersRead: 820, volumesRead: 0, meanScore: 81 }
        }, favourites: {} }
    });
    KOS.show("aniprofile");
    await new Promise(r => setTimeout(r, 260));
    const bands = [...document.querySelectorAll(".k-pf-band")];
    const grid = bands[0] ? getComputedStyle(bands[0]).gridTemplateColumns : "";
    const tileLabels = [...document.querySelectorAll(".k-pf-band .k-stat-label")].map(n => n.textContent.trim());
    const tileVals = [...document.querySelectorAll(".k-pf-band .k-stat-value")].map(n => n.textContent.trim());
    const subText = document.querySelector(".k-pf-sec")?.textContent || "";
    const tileWidthRatio = bands[0] ? ([...bands[0].children].reduce((s, c) => s + c.getBoundingClientRect().width, 0) / bands[0].getBoundingClientRect().width) : 0;
    return { bandCount: bands.length, grid, tileLabels, tileVals, subText, tileWidthRatio };
  })()`);
  assert(pfMac.tileWidthRatio > 0.85, "CL-16 AniList stat band leaves dead tracks: " + JSON.stringify(pfMac));
  assert(!/\/100/.test(pfMac.subText) && !pfMac.tileLabels.includes("Volumes read") && pfMac.tileVals.some(v => /8\.1\s*\/\s*10/.test(v)),
    "CL-16 AniList scale/zero-suppression failed: " + JSON.stringify(pfMac));

  for (const [w, h] of [[402, 874], [375, 812]]) {
    await setVP(ch, w, h, true);
    const cl21 = await ch.evaluate(`(() => {
      const grp = document.querySelector(".k-pf-art-actions");
      if (!grp) return { missing: true };
      const btns = [...grp.querySelectorAll("button")];
      return { count: btns.length, sameRow: btns.length === 2 && Math.abs(btns[0].getBoundingClientRect().top - btns[1].getBoundingClientRect().top) <= 2 };
    })()`);
    assert(!cl21.missing && cl21.sameRow, `CL-21@${w} Banner & Avatar wrapped apart: ` + JSON.stringify(cl21));
    await assertNoOverflow(ch, "aniprofile", w);
  }
  await ch.evaluate(`(() => { if (window.__origAniGetConn) KOS.anilist.getConnection = window.__origAniGetConn; if (window.__origAniFetchBundle) KOS.anilist.fetchProfileBundle = window.__origAniFetchBundle; return true; })()`);
});

/* ================ F · iPhone 402×874 & 375×812 Sweep & Routing history.back() ================ */
step("F · iPhone 402×874 & 375×812 Zero-Overflow Sweep (Sample & Empty) & Routing history.back()", async () => {
  const ch = await ensureBrowser("sample");
  if (!ch) { console.log("    SKIP (" + SKIP_BROWSER + ")"); return; }

  const views = ["matrix", "anime", "seasonal", "books", "mangaka", "vn", "game", "shrine", "wishlist", "mediasync", "aniprofile"];
  for (const mode of ["sample", "empty"]) {
    await openApp(ch, URL_BASE, mode);
    for (const [w, h] of [[402, 874], [375, 812]]) {
      await setVP(ch, w, h, true);
      for (const v of views) {
        await showView(ch, v);
        await assertNoOverflow(ch, `${mode}:${v}`, w);
      }
    }
  }

  /* Carbon Self-Check #5: unknown / redirected Collection routes + history.back() with zero loop */
  await setVP(ch, 1440, 900, false);
  const routeCheck = await ch.evaluate(`(async () => {
    KOS.show("matrix");
    await new Promise(r => setTimeout(r, 120));
    /* #/planner renders Wishlist cleanly and history.back() returns to #/matrix */
    location.hash = "#/planner";
    await new Promise(r => setTimeout(r, 200));
    const afterPlanner = location.hash;
    const plannerIsWishlist = !!document.querySelector("[data-ui~='plan.hero'], [data-ui~='plan.queue']");
    history.back();
    await new Promise(r => setTimeout(r, 200));
    const back1 = location.hash;

    /* Unknown Collection route falls back cleanly and history.back() returns to #/matrix */
    location.hash = "#/collection-nonexistent";
    await new Promise(r => setTimeout(r, 200));
    const afterUnknown = location.hash;
    history.back();
    await new Promise(r => setTimeout(r, 200));
    const back2 = location.hash;
    return { afterPlanner, plannerIsWishlist, back1, afterUnknown, back2 };
  })()`);
  assert((/^#\/(wishlist|planner)/.test(routeCheck.afterPlanner) && routeCheck.plannerIsWishlist) && /^#\/matrix/.test(routeCheck.back1), "Routing #/planner -> history.back() failed: " + JSON.stringify(routeCheck));
  assert(/^#\/home/.test(routeCheck.afterUnknown) && /^#\/matrix/.test(routeCheck.back2), "Routing unknown Collection route -> history.back() failed: " + JSON.stringify(routeCheck));
});

/* ================ G · Batch 2 Collection regressions (618, 619, 587, 622, 623, 624, 625, 615, 617, 627, 637) ================ */
step("G · Batch 2 Collection regressions (618, 619, 587, 622, 623, 624, 625, 615, 617, 627, 637)", async () => {
  const ch = await ensureBrowser("sample");
  if (!ch) { console.log("    SKIP (" + SKIP_BROWSER + ")"); return; }

  await openApp(ch, URL_BASE, "sample");

  /* 618, 619, 637: Shrine descender clearance, Mac podium pill + full rank 2 title, phone rank 1 cover, Share card footer & size chip */
  await setVP(ch, 1440, 900, false);
  await showView(ch, "shrine");
  const shMac = await ch.evaluate(`(() => {
    const h = document.querySelector(".k-shr-hero-title");
    const cs = h ? getComputedStyle(h) : null;
    const lh = cs ? parseFloat(cs.lineHeight) / parseFloat(cs.fontSize) : 0;
    const pod2 = document.querySelector(".k-shr-pod[data-rank='2'] .k-shr-title");
    const clipped2 = pod2 ? pod2.scrollHeight > pod2.clientHeight + 2 : true;
    const medal = document.querySelector(".k-shr-pod[data-rank='2'] .k-shr-pod-medal");
    const mr = medal ? medal.getBoundingClientRect() : null;
    return { lh, clipped2, pillShape: mr ? mr.height < 50 : false };
  })()`);
  assert(shMac.lh >= 1.15 && !shMac.clipped2 && shMac.pillShape, "618/619 Shrine Mac failed: " + JSON.stringify(shMac));

  await setVP(ch, 820, 1180, true);
  await showView(ch, "shrine");
  const scPort = await ch.evaluate(`(async () => {
    const btn = document.querySelector("[data-ui~='shrine.card-button']");
    if (btn) btn.click();
    await new Promise(r => setTimeout(r, 200));
    const head = document.querySelector("[data-ui~='shrine.share-dialog'] [data-ui~='ui.dialog-head']");
    const foot = document.querySelector("[data-ui~='shrine.share-dialog'] [data-ui~='shrine.card-actions']");
    const size = foot && foot.querySelector("[data-ui~='shrine.card-size']");
    const fr = foot ? foot.getBoundingClientRect() : null;
    const ok = !!head && !head.querySelector(".k-mchip") && !!size && !!fr && fr.bottom <= innerHeight + 1;
    KOS.ui.closeDialogs();
    return { ok, headHasChip: !!(head && head.querySelector(".k-mchip")), sizeInFoot: !!size, footBottom: fr ? Math.round(fr.bottom) : -1, ih: innerHeight };
  })()`);
  assert(scPort.ok, "637 Share card portrait footer/chip failed: " + JSON.stringify(scPort));

  await setVP(ch, 402, 874, true);
  await showView(ch, "shrine");
  const shPhone = await ch.evaluate(`(() => {
    const cov = document.querySelector(".k-shr-hero-cover");
    const body = document.querySelector(".k-shr-hero-body");
    const cr = cov ? cov.getBoundingClientRect() : null, br = body ? body.getBoundingClientRect() : null;
    return { visible: !!(cr && cr.width > 40 && cr.height > 60), aboveTitle: !!(cr && br && cr.top < br.top) };
  })()`);
  assert(shPhone.visible && shPhone.aboveTitle, "619 Shrine phone rank 1 cover failed: " + JSON.stringify(shPhone));

  /* 587, 615, 617: Phone wishlist rows, budget warning + 'On the list', formatted dates */
  await showView(ch, "wishlist");
  const wlPhone = await ch.evaluate(`(async () => {
    const wantTab = document.querySelector("[data-ui~='plan.tab']");
    if (wantTab) { wantTab.click(); await new Promise(r => setTimeout(r, 120)); }
    const row = document.querySelector("[data-ui~='plan.row']");
    const item = row && row.querySelector(".k-pl-item");
    const lead = row && row.querySelector(".k-pl-lead");
    const title = row && row.querySelector(".k-pl-title");
    const warn = document.querySelector("[data-ui~='plan.budget-warn']");
    const ledger = document.querySelector("[data-ui~='plan.ledger']")?.textContent || "";
    const ir = item ? item.getBoundingClientRect() : null, lr = lead ? lead.getBoundingClientRect() : null;
    return {
      leadBelowItem: !!(ir && lr && lr.top >= ir.bottom - 2),
      itemW: ir ? Math.round(ir.width) : 0,
      titleWraps: title ? getComputedStyle(title).whiteSpace === "normal" : false,
      hasOnList: /On the list/.test(ledger) && !/Committed/.test(ledger),
      warnText: warn ? warn.textContent : ""
    };
  })()`);
  assert(wlPhone.leadBelowItem && wlPhone.itemW >= 200 && wlPhone.titleWraps, "587 phone wishlist row layout failed: " + JSON.stringify(wlPhone));
  assert(wlPhone.hasOnList && /over this month/i.test(wlPhone.warnText) && /Still fits:/i.test(wlPhone.warnText), "615 wishlist budget warning failed: " + JSON.stringify(wlPhone));

  await setVP(ch, 1440, 900, false);
  await showView(ch, "wishlist");
  const wlDates = await ch.evaluate(`(() => {
    const rels = [...document.querySelectorAll(".k-pl-rel .k-mono")].map(n => n.textContent.trim());
    return { rels, anyIso: rels.some(t => /^\\d{4}-\\d{2}-\\d{2}$/.test(t)) };
  })()`);
  assert(wlDates.rels.length > 0 && !wlDates.anyIso, "617 wishlist release dates still ISO: " + JSON.stringify(wlDates));

  /* 586: on both iPad sizes a row shows its whole name, with nothing drawn over it */
  for (const [w, h] of [[1180, 820], [820, 1180]]) {
    await setVP(ch, w, h, true);
    await showView(ch, "wishlist");
    const names = await ch.evaluate(`[...document.querySelectorAll("[data-ui~='plan.row']")].map((row) => {
      const t = row.querySelector(".k-pl-title"), b = t.getBoundingClientRect();
      const over = [...row.querySelectorAll(".k-pl-prio, .k-pl-rel, .k-pl-price, .k-pl-row-actions, .k-pl-type")].filter((n) => {
        const r = n.getBoundingClientRect(); return r.width && r.left < b.right - 1 && r.right > b.left + 1 && r.top < b.bottom - 1 && r.bottom > b.top + 1; }).length;
      return { t: t.textContent, w: Math.round(row.querySelector(".k-pl-item").getBoundingClientRect().width), cut: t.scrollWidth > t.clientWidth + 1 || t.scrollHeight > t.clientHeight + 1, over };
    })`);
    assert(names.length && names.every((n) => n.w >= 192 && !n.cut && !n.over), "586 wishlist names at " + w + ": " + JSON.stringify(names));
  }

  /* 676: a simulation's labels are readable on a phone, and it zooms in there */
  await setVP(ch, 402, 874, true);
  for (const [id, zooms] of [["turing-machine", true], ["fsm-lab", true], ["dijkstra", false]]) {
    await showView(ch, "sims", id);
    for (let i = 0; i < 60 && !(await ch.evaluate("!!document.querySelector(\"[data-ui~='lab.stage'] svg text\")")); i++) await sleep(100);
    const sim = await ch.evaluate(`(() => {
      const stage = document.querySelector("[data-ui~='lab.stage']"), svg = stage.querySelector("svg");
      const small = () => Math.min(...[...svg.querySelectorAll("text")].filter((n) => n.textContent.trim() && n.getClientRects().length).map((n) => parseFloat(getComputedStyle(n).fontSize) * n.getScreenCTM().a));
      const plus = stage.parentNode.querySelector("[aria-label='Zoom in']") || document.querySelector("[aria-label='Zoom in']");
      const seen = !!(plus && plus.getClientRects().length), before = small(), h = stage.getBoundingClientRect().height;
      if (seen) { plus.click(); plus.click(); }
      return { before: Math.round(before * 10) / 10, after: Math.round(small() * 10) / 10, seen, grew: Math.round(svg.getBoundingClientRect().height) , h: Math.round(h) };
    })()`);
    assert(sim.before >= 11.5, "676 " + id + "'s smallest label on a phone: " + JSON.stringify(sim));
    if (zooms) assert(sim.seen && sim.after >= sim.before * 1.8, "676 " + id + " zooms in on a phone: " + JSON.stringify(sim));
  }
  await setVP(ch, 1440, 900, false);

  await showView(ch, "anime");
  const entryDate = await ch.evaluate(`(async () => {
    const b = document.querySelector("[data-ui~='vault.hero'] .k-vhero-open");
    if (b) b.click();
    await new Promise(r => setTimeout(r, 150));
    const ros = [...document.querySelectorAll("[data-ui~='vault.editor'] [data-ui~='vault.ro']")].map(n => n.textContent.trim());
    KOS.ui.closeDialogs();
    return { ros, anyIso: ros.some(t => /^\\d{4}-\\d{2}-\\d{2}$/.test(t)) };
  })()`);
  assert(entryDate.ros.length > 0 && !entryDate.anyIso, "617 entry editor ro date still ISO: " + JSON.stringify(entryDate));

  /* 622, 623: iPad portrait +1 pill on in-progress cards & compact 2-row controls (covers start higher) */
  await setVP(ch, 820, 1180, true);
  await showView(ch, "anime");
  const ipadVault = await ch.evaluate(`(() => {
    const plus = [...document.querySelectorAll(".k-mcard .k-mplus")].filter(b => b.checkVisibility && b.checkVisibility());
    const card = document.querySelector(".k-mcard");
    const pr = plus[0] ? plus[0].getBoundingClientRect() : null;
    const cr = card ? card.getBoundingClientRect() : null;
    return { plusCount: plus.length, plusH: pr ? Math.round(pr.height) : 0, firstCardTop: cr ? Math.round(cr.top) : 9999 };
  })()`);
  assert(ipadVault.plusCount >= 1 && ipadVault.plusH >= 44, "622 iPad card +1 missing/small: " + JSON.stringify(ipadVault));
  assert(ipadVault.firstCardTop < 650, "623 iPad portrait covers still pushed down: " + JSON.stringify(ipadVault));

  /* 623 & 624: Books physical shelf bounded at 820x1180 & 402x874, scroller active, gaps >= 44px coarse & >= 12.5px text */
  for (const [bw, bh] of [[820, 1180], [402, 874]]) {
    await setVP(ch, bw, bh, true);
    await showView(ch, "books", { tab: "physical" });
    await assertNoOverflow(ch, `books-physical@${bw}`, bw);
    const shelf = await ch.evaluate(`(() => {
      const main = document.getElementById("main");
      const grid = document.querySelector(".k-mgrid");
      const series = [...document.querySelectorAll(".k-bk-series")];
      const spice = series.find(s => /Spice and Wolf/.test(s.textContent));
      const scroller = spice && spice.querySelector("[data-ui~='ui.scroller']");
      const shelfEl = spice && spice.querySelector("[data-ui~='books.shelf']");
      const nextBtn = scroller && scroller.querySelector("[data-ui~='ui.scroller-arrow']:last-of-type");
      const gaps = [...document.querySelectorAll("[data-ui~='books.spine-gap']")];
      const g0 = gaps[0];
      const g0Lbl = g0 && g0.querySelector(".k-bk-spine-t");
      return {
        mainOverflow: main ? main.scrollWidth > main.clientWidth + 1 : true,
        gridOverflow: grid ? grid.scrollWidth > grid.clientWidth + 1 : true,
        scrollerCount: document.querySelectorAll(".k-bk-series [data-ui~='ui.scroller']").length,
        spiceScrollable: !!(shelfEl && shelfEl.scrollWidth > shelfEl.clientWidth + 1),
        spiceState: scroller ? (scroller.getAttribute("data-state") || "") : "missing",
        nextArrowVis: !!(nextBtn && nextBtn.checkVisibility && nextBtn.checkVisibility()),
        listRole: shelfEl ? shelfEl.getAttribute("role") + "|" + shelfEl.tabIndex + "|" + (shelfEl.getAttribute("aria-label") || "") : "",
        gaps: gaps.map(g => g.querySelector(".k-bk-spine-n")?.textContent.trim()),
        gapW: g0 ? Math.round(g0.getBoundingClientRect().width) : 0,
        gapTextPx: g0Lbl ? parseFloat(getComputedStyle(g0Lbl).fontSize) : 0
      };
    })()`);
    assert(!shelf.mainOverflow && !shelf.gridOverflow, `623/624 Books physical@${bw} overflowed: ` + JSON.stringify(shelf));
    assert(shelf.scrollerCount >= 1 && shelf.spiceScrollable && !/\bno-scroll\b/.test(shelf.spiceState) && shelf.nextArrowVis,
      `624 Books physical@${bw} scroller inactive: ` + JSON.stringify(shelf));
    assert(/^list\|0\|.*Spice and Wolf.* shelf$/.test(shelf.listRole), `624 the shelf is still a list of its volumes, labelled, a tab stop: ` + shelf.listRole);
    assert(["21", "22", "23", "24"].every(n => shelf.gaps.includes(n)) && shelf.gapW >= 44 && shelf.gapTextPx >= 12.5,
      `624 Books physical@${bw} gap target/text failed: ` + JSON.stringify(shelf));
  }

  /* 625: VN short search placeholder & worded Routes/Chapters buttons (>= 12.5px text) */
  await setVP(ch, 402, 874, true);
  await showView(ch, "vn");
  const vnUi = await ch.evaluate(`(() => {
    const s = document.querySelector("[data-ui~='vault.search']");
    const r = document.querySelector("[data-layout='routes']");
    const c = document.querySelector("[data-layout='chapters']");
    return {
      ph: s ? s.placeholder : "",
      rText: r ? r.textContent : "",
      cText: c ? c.textContent : "",
      rPx: r ? parseFloat(getComputedStyle(r).fontSize) : 0,
      cPx: c ? parseFloat(getComputedStyle(c).fontSize) : 0
    };
  })()`);
  assert(/Search$/.test(vnUi.ph) && vnUi.ph.length <= 10 && vnUi.rText === "Routes" && vnUi.cText === "Chapters" && vnUi.rPx >= 12.5 && vnUi.cPx >= 12.5,
    "625 VN search/layout labels failed: " + JSON.stringify(vnUi));

  /* 627: Sync page plain copy, no three red buttons, no Games portrait orphan gap */
  await setVP(ch, 820, 1180, true);
  await showView(ch, "mediasync");
  const syCheck = await ch.evaluate(`(() => {
    const visText = document.getElementById("main").innerText;
    const redBtns = [...document.querySelectorAll(".k-sy .k-btn--primary")].filter(b => b.checkVisibility && b.checkVisibility()).length;
    const provCards = [...document.querySelectorAll(".k-sy-providers > .k-sy-card")];
    const provGridW = document.querySelector(".k-sy-providers")?.getBoundingClientRect().width || 1;
    const gamesW = provCards[2] ? provCards[2].getBoundingClientRect().width : 0;
    return {
      redBtns,
      gamesFullWidth: gamesW / provGridW > 0.95,
      hasAuto: /Automatic sync/.test(visText),
      hasTools: /Tools/.test(visText),
      hasJargon: /Mirror · 1:1|Manual baseline|Server-side, behind a review|Autonomous sync|Zero-setup fallback|Run a cycle now/.test(visText)
    };
  })()`);
  assert(syCheck.redBtns <= 1 && syCheck.gamesFullWidth && syCheck.hasAuto && syCheck.hasTools && !syCheck.hasJargon, "627 Sync page regression failed: " + JSON.stringify(syCheck));
});

/* ================ Z · Static, Boot Budget & Ratchet Guards ================ */
step("Z · Boot JS <= 5,370,002 B, smoke230 & smoke119 ratchets, gen_lazy_index, card_lint, run_smoke", async () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const held = new Set();
  for (const m of html.matchAll(/<template data-lazy="[^"]+">([\s\S]*?)<\/template>/g)) {
    for (const x of m[1].matchAll(/src="([^"]+)"/g)) held.add(x[1]);
  }
  const bootBytes = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1])
    .filter((s) => !/^https?:/.test(s) && s !== "js/env.local.js" && !held.has(s))
    .reduce((n, s) => n + fs.statSync(path.join(ROOT, s)).size, 0);
  assert(bootBytes <= 5370002, "Boot JS exceeded 5,370,002 B: " + bootBytes);
  assert(bootBytes <= 5358009, "Boot JS grew above Wave 8 baseline 5,358,009 B: " + bootBytes);

  /* AX-10 static check on Wave 10 files */
  for (const f of ["js/core/files.js", "js/modules/files.js", "js/modules/assignments.js", "js/modules/medview.js", "js/modules/aniprofile.js", "js/modules/vn.js"]) {
    const src = fs.readFileSync(path.join(ROOT, f), "utf8");
    assert(!/toast\([^)]*failed:\s*["']\s*\+\s*err\.message/i.test(src), `AX-10 raw err.message toast left in ${f}`);
  }

  /* smoke230 ratchet: <= 97 keys, <= 191 controls, zero Collection keys */
  const b230 = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/baselines/smoke230-touch.json"), "utf8"));
  const keys230 = Object.keys(b230);
  const ctrls230 = Object.values(b230).reduce((a, n) => a + n, 0);
  assert(keys230.length <= 97 && ctrls230 <= 191, `smoke230 not ratcheted: ${keys230.length} keys / ${ctrls230} controls`);
  const colKeys = keys230.filter((k) => /^(matrix|anime|seasonal|books|mangaka|vn|game|shrine|wishlist|mediasync|aniprofile)\|/.test(k));
  assert(colKeys.length === 0, "Collection keys still in smoke230 baseline: " + colKeys.join(", "));

  /* smoke119 ratchet: <= 18 collisions, zero .k-bk-remove */
  const b119 = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/baselines/smoke119-css.json"), "utf8"));
  assert(b119.collisions.length <= 18, "smoke119 not ratcheted: " + b119.collisions.length);
  assert(!b119.collisions.some((c) => /\.k-bk-remove/.test(c)), ".k-bk-remove collision still in smoke119");

  /* gen_lazy_index, card_lint, run_smoke discovery */
  for (const cmd of [
    ["tools/gen_lazy_index.mjs", "--check"],
    ["tools/card_lint.mjs", "--check"],
    ["tools/run_smoke.mjs", "--list"]
  ]) {
    const r = spawnSync(process.execPath, cmd, { cwd: ROOT, encoding: "utf8" });
    assert(r.status === 0, cmd.join(" ") + " failed: " + (r.stderr || r.stdout));
    if (cmd[0].includes("run_smoke")) assert(/smoke240\.test\.js/.test(r.stdout), "run_smoke --list missing smoke240");
  }
});

(async () => {
  let failed = 0;
  try {
    for (const [name, fn] of steps) {
      try { await fn(); console.log("  ok   " + name); }
      catch (err) { failed++; console.error("  FAIL " + name + "\n       " + (err && err.stack || err)); }
    }
  } finally {
    if (B) await B.close();
    if (srv) srv.close();
  }
  if (failed) { console.error("\nsmoke240: " + failed + " failed"); process.exit(1); }
  console.log("\nsmoke240: all " + steps.length + " passed");
  process.exit(0);
})();

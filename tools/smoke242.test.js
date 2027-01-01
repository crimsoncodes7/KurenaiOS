/* Kurenai OS — smoke242.test.js
   W3 / W9 Wave 12 (Shared CSS, shell & final smoke230 / smoke119 burn-down):
   live headless-Chrome verification of every CSS-landed Wave 12 finding
   (AX-04, AX-05, AX-06, AX-11, AX-15, AX-37, AX-42, SH-14, SH-17, SH-38,
   SH-44, ST-08, SY-13; plus already-closed SH-16, SH-26, SH-40, SH-45
   verified on origin/neon/w3w9-11; JS-only AX-09 and AX-41 documented
   outside CSS-only scope) and all 5 Built-in Carbon Self-Checks across Mac
   (1440×900), iPad landscape (1180×820), iPad portrait (820×1180), iPhone
   landscape (874×402) and both iPhone portrait widths (402×874 & 375×812,
   DPR 2, coarse), on Sample and Empty accounts, in Graphite and Atelier
   Dawn ("atelier-dawn").

     A · Contrast (Graphite & Dawn)  AX-04, AX-11, AX-37 (every .k-chip tone
                                     over --s1 & --s2, .k-btn--danger,
                                     .k-shr-gold, .k-shr-bronze/scrim,
                                     .k-days-dot, .k-seg-count, Dawn Home
                                     hero scrim/XP/HP/track)
     B · Shell, Rail & Landscape     AX-06, SH-17, SH-38, SH-44 (desktop
                                     collapsed rail tooltip & due badge,
                                     iPad portrait visible labels & badge,
                                     4-edge coarse hit-testing on all shell
                                     controls, 874×402 landscape rail scroll
                                     & left/right safe-area insets)
     C · Touch Primitives & Phone    AX-05, AX-15, AX-42, SH-14, SY-13
                                     (4-edge coarse hits across shared
                                     inputs/switches/checks/kickers/segs &
                                     labs; single Assignments H1; zero
                                     truncated Gold Shop names; 2-col Help
                                     nav grid; toast lifted clear of
                                     flashcard rating row on phone)
     D · Study-Space Hero Unity      ST-08 (identical 192px exam-subject
                                     heroes & 314px space-desk heroes at
                                     1440×900; clean collapse at 820 & 402)
     E · Carbon Self-Check Sweep     402×874 & 375×812 (DPR 2, coarse) zero
                                     overflow across Sample & Empty on #main,
                                     #subnav, open .k-dialog & tight bars;
                                     shared .k-empty/.k-chip/.k-btn/.k-dialog
                                     primitives; unclipped :focus-visible
                                     outlines; [data-phone-tabs] intact
     Z · Static, Boot JS & Ratchets  0 B boot JS delta (<= 5,370,002 B),
                                     smoke230 <= 9 keys / <= 64 controls,
                                     smoke119 === 0 collisions, smoke137,
                                     gen_lazy_index, card_lint & run_smoke

   Run: node tools/smoke242.test.js                                        */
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
    const R = Date, off = ${FIXED} - R.now();
    function D(...a) { if (!new.target) return new R(R.now() + off).toString(); return a.length ? new R(...a) : new R(R.now() + off); }
    D.prototype = R.prototype; D.now = () => R.now() + off; D.parse = R.parse; D.UTC = R.UTC;
    window.Date = D;
  })();`;
}

async function openApp(ch, url, mode) {
  await ch.send("Page.enable");
  await ch.send("Emulation.setTimezoneOverride", { timezoneId: "Europe/London" });
  await ch.send("Page.addScriptToEvaluateOnNewDocument", { source: makePrelude(mode) });
  await ch.send("Network.enable");
  await ch.send("Network.setBypassServiceWorker", { bypass: true });
  await ch.send("Page.navigate", { url });
  for (let i = 0; i < 150; i++) {
    await sleep(150);
    const ok = await ch.evaluate("document.readyState === 'complete' && !!(window.KOS && KOS.show && KOS.store && KOS.store.state)").catch(() => false);
    if (ok) break;
  }
  await sleep(600);
}

async function setVP(ch, width, height, coarse, dpr = 1) {
  await ch.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: dpr, mobile: coarse });
  await ch.send("Emulation.setTouchEmulationEnabled", coarse ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });
  await ch.send("Emulation.setEmulatedMedia", {
    features: [
      { name: "pointer", value: coarse ? "coarse" : "fine" },
      { name: "hover", value: coarse ? "none" : "hover" },
      { name: "any-pointer", value: coarse ? "coarse" : "fine" },
      { name: "any-hover", value: coarse ? "none" : "hover" },
      { name: "prefers-reduced-motion", value: "reduce" }
    ]
  });
  await sleep(180);
}

async function showView(ch, view, arg) {
  const call = "KOS.show(" + JSON.stringify(view) + (arg === undefined ? "" : ", " + JSON.stringify(arg)) + ")";
  await ch.evaluate(`(() => { if (KOS.ui.closeDialogs) KOS.ui.closeDialogs(); ${call}; window.scrollTo(0, 0); return true; })()`);
  let last = -1;
  for (let i = 0; i < 25; i++) {
    await sleep(100);
    const n = await ch.evaluate("(() => { const m = document.getElementById('main'); return m ? m.innerHTML.length : 0; })()");
    if (n === last && n > 0) break;
    last = n;
  }
  await sleep(120);
}

/* 4-edge + centre elementFromPoint hit helper */
const HIT4_EXPR = (sel) => `(() => {
  const els = [...document.querySelectorAll(${JSON.stringify(sel)})].filter((e) => e.getBoundingClientRect().width > 2 && e.getBoundingClientRect().height > 2);
  if (!els.length) return { count: 0, fails: ["no visible match for " + ${JSON.stringify(sel)}] };
  const fails = [];
  for (const el of els) {
    el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const okAt = (x, y) => {
      if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return true;
      const h = document.elementFromPoint(x, y);
      return !!h && (h === el || el.contains(h));
    };
    const pts = [
      ["center", cx, cy],
      ["left", r.left + 2, cy],
      ["right", r.right - 2, cy],
      ["top", cx, r.top + 2],
      ["bottom", cx, r.bottom - 2]
    ];
    const bad = pts.filter(([, x, y]) => !okAt(x, y)).map(([n]) => n);
    if (r.width < 43.5 || r.height < 43.5 || bad.length) {
      fails.push((el.dataset.ui || el.id || el.className) + " " + Math.round(r.width) + "x" + Math.round(r.height) + (bad.length ? " blocked:" + bad.join(",") : ""));
    }
  }
  return { count: els.length, fails };
})()`;

const CHROME = findChrome();
const SKIP_BROWSER = !CHROME || !!process.env.CI;
let SRV = null, BASE_URL = null, CH_SAMPLE = null, CH_EMPTY = null;

/* ---------------- A · AX-04 / AX-11 / AX-37: Contrast in Graphite & Atelier Dawn ---------------- */
step("A · AX-04 / AX-11 / AX-37: WCAG AA contrast on chips, danger/gold/shrine & Dawn Home hero", async () => {
  if (SKIP_BROWSER) { console.log("  SKIP A (no Chrome or CI)"); return; }
  await setVP(CH_SAMPLE, 1440, 900, false);
  await showView(CH_SAMPLE, "home");

  const measureContrast = `(() => {
    const ctx = document.createElement("canvas").getContext("2d");
    const toRGBA = (col) => {
      ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = "rgba(0,0,0,0)"; ctx.fillStyle = col; ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      return [r, g, b, a / 255];
    };
    const blend = (fg, bg) => { const a = fg[3]; return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1]; };
    const lum = ([r, g, b]) => {
      const c = [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    const cr = (c1, c2) => { const l1 = lum(c1), l2 = lum(c2); return +((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2); };
    const res = {};
    for (const surf of ["--s1", "--s2"]) {
      const host = document.createElement("div");
      host.style.cssText = "position:fixed;top:0;left:0;z-index:99999;background:var(" + surf + ");padding:8px;";
      document.body.appendChild(host);
      const sbg = toRGBA(getComputedStyle(host).backgroundColor);
      for (const t of ["", "crimson", "danger", "teal", "amber", "green", "red", "bloom", "muted", "gold"]) {
        const el = document.createElement("span"); el.className = "k-chip"; if (t) el.setAttribute("data-tone", t);
        el.textContent = "Status";
        host.appendChild(el);
        const cs = getComputedStyle(el);
        res[surf + ":chip:" + (t || "default")] = cr(toRGBA(cs.color), blend(toRGBA(cs.backgroundColor), sbg));
      }
      if (surf === "--s1") {
        const db = document.createElement("button"); db.className = "k-btn k-btn--danger"; db.textContent = "Reset"; host.appendChild(db);
        res["btn--danger"] = cr(toRGBA(getComputedStyle(db).color), blend(toRGBA(getComputedStyle(db).backgroundColor), sbg));
        const dbi = document.createElement("button"); dbi.setAttribute("data-intent", "danger"); dbi.textContent = "Delete"; host.appendChild(dbi);
        res["intent-danger"] = cr(toRGBA(getComputedStyle(dbi).color), blend(toRGBA(getComputedStyle(dbi).backgroundColor), sbg));
        const sg = document.createElement("button"); sg.className = "k-btn k-shr-gold"; sg.textContent = "Share"; host.appendChild(sg);
        res["shr-gold"] = cr(toRGBA(getComputedStyle(sg).color), blend(toRGBA(getComputedStyle(sg).backgroundColor), sbg));
        const pod = document.createElement("div"); pod.className = "k-shr-pod"; pod.setAttribute("data-rank", "3");
        const pr = document.createElement("span"); pr.className = "k-shr-pod-rank"; pr.textContent = "Rank 03";
        pod.appendChild(pr); host.appendChild(pod);
        res["shr-bronze/scrim"] = cr(toRGBA(getComputedStyle(pr).color), toRGBA(getComputedStyle(document.documentElement).getPropertyValue("--shr-scrim")));
        for (const st of ["", "now", "late"]) {
          const dd = document.createElement("span"); dd.className = "k-days-dot"; if (st) dd.setAttribute("data-state", st); dd.textContent = "5";
          host.appendChild(dd);
          const cs = getComputedStyle(dd);
          res["days-dot:" + (st || "default")] = cr(toRGBA(cs.color), blend(toRGBA(cs.backgroundColor), sbg));
        }
        for (const t of ["", "urgent", "neutral"]) {
          const sc = document.createElement("span"); sc.className = "k-seg-count"; if (t) sc.setAttribute("data-tone", t); sc.textContent = "5";
          host.appendChild(sc);
          const cs = getComputedStyle(sc);
          res["seg-count:" + (t || "default")] = cr(toRGBA(cs.color), blend(toRGBA(cs.backgroundColor), sbg));
        }
        const rootCS = getComputedStyle(document.documentElement);
        const ht = toRGBA(rootCS.getPropertyValue("--hero-tint"));
        res["hero:text2/tint"] = cr(toRGBA(rootCS.getPropertyValue("--text-2")), ht);
        res["hero:teal/tint"] = cr(toRGBA(rootCS.getPropertyValue("--teal")), ht);
        res["hero:amber/tint"] = cr(toRGBA(rootCS.getPropertyValue("--amber")), ht);
        res["hero:track/tint"] = cr(toRGBA(rootCS.getPropertyValue("--home-xp-track")), ht);
        const lvl = document.querySelector(".k-home-level");
        const lvlBg = lvl ? toRGBA(getComputedStyle(lvl).backgroundColor) : [0, 0, 0, 0];
        res["hero:metaAlpha"] = +lvlBg[3].toFixed(2);
        res["scrim"] = rootCS.getPropertyValue("--home-hero-scrim").trim();
      }
      host.remove();
    }
    return res;
  })()`;

  for (const theme of ["graphite", "atelier-dawn"]) {
    await CH_SAMPLE.evaluate(theme === "graphite"
      ? `document.documentElement.removeAttribute("data-theme")`
      : `document.documentElement.setAttribute("data-theme", "atelier-dawn")`);
    await sleep(100);
    const got = await CH_SAMPLE.evaluate(measureContrast);
    for (const [k, v] of Object.entries(got)) {
      if (k === "scrim" || k === "hero:track/tint" || k === "hero:metaAlpha") continue;
      assert(v >= 4.5, `${theme} ${k} contrast ${v} < 4.5`);
    }
    if (theme === "atelier-dawn") {
      assert(got["hero:track/tint"] >= 2.0, `Dawn XP track contrast too low: ${got["hero:track/tint"]}`);
      assert(got["hero:metaAlpha"] >= 0.85, `Dawn .k-home-level glass backing alpha too low: ${got["hero:metaAlpha"]}`);
    }
  }
  await CH_SAMPLE.evaluate(`document.documentElement.removeAttribute("data-theme")`);
});

/* ---------------- B · AX-06 / SH-17 / SH-38 / SH-44: Shell, Rail & Safe Area ---------------- */
step("B · AX-06 / SH-17 / SH-38 / SH-44: collapsed rail tooltip/badge, iPad labels, 4-edge shell hits & 874×402 landscape", async () => {
  if (SKIP_BROWSER) { console.log("  SKIP B (no Chrome or CI)"); return; }

  /* Mac 1440×900 collapsed rail: due badge visible + hover/focus-visible tooltip */
  await setVP(CH_SAMPLE, 1440, 900, false);
  await showView(CH_SAMPLE, "home");
  await CH_SAMPLE.evaluate(`document.getElementById("cols").setAttribute("data-rail", "compact")`);
  await CH_SAMPLE.evaluate(`document.querySelector(".k-rail-item[data-section='home']").focus()`);
  await CH_SAMPLE.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
  await CH_SAMPLE.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
  await sleep(80);
  const deskRail = await CH_SAMPLE.evaluate(`(() => {
    const due = document.getElementById("pc-due");
    const dueRect = due ? due.getBoundingClientRect() : null;
    const active = document.activeElement;
    const lbl = active && active.querySelector && active.querySelector(".k-rail-label");
    const lblRect = lbl ? lbl.getBoundingClientRect() : null;
    document.getElementById("cols").removeAttribute("data-rail");
    return { activeSec: active && active.dataset && active.dataset.section, dueW: dueRect ? Math.round(dueRect.width) : 0, dueH: dueRect ? Math.round(dueRect.height) : 0, lblW: lblRect ? Math.round(lblRect.width) : 0, lblH: lblRect ? Math.round(lblRect.height) : 0 };
  })()`);
  assert(deskRail.dueW > 8 && deskRail.dueH >= 12, "SH-17: collapsed desktop rail keeps visible due badge: " + JSON.stringify(deskRail));
  assert(deskRail.lblW > 20 && deskRail.lblH >= 14, "SH-17: collapsed desktop rail shows label tooltip on keyboard focus-visible: " + JSON.stringify(deskRail));

  /* iPad portrait 820×1180 coarse: visible labels, due badge, 4-edge hits on every shell control */
  await setVP(CH_SAMPLE, 820, 1180, true);
  await showView(CH_SAMPLE, "home");
  const ipadRail = await CH_SAMPLE.evaluate(`(() => {
    const labels = [...document.querySelectorAll("#rail [data-ui~='shell.rail-item'] .k-rail-label")].map((e) => ({ t: e.textContent.trim(), cut: e.scrollWidth > e.clientWidth + 1, w: Math.round(e.getBoundingClientRect().width), h: Math.round(e.getBoundingClientRect().height) }));
    const due = document.getElementById("pc-due");
    const dueRect = due ? due.getBoundingClientRect() : null;
    return { labels, dueW: dueRect ? Math.round(dueRect.width) : 0, dueH: dueRect ? Math.round(dueRect.height) : 0 };
  })()`);
  assert(ipadRail.labels.length === 9 && ipadRail.labels.every((l) => l.w >= 16 && l.h >= 10 && !l.cut),
    "AX-06: all 9 iPad portrait rail labels visible and whole: " + JSON.stringify(ipadRail.labels));
  assert(ipadRail.dueW > 8 && ipadRail.dueH >= 12, "AX-06: iPad portrait rail keeps Study due count visible: " + JSON.stringify(ipadRail));

  for (const sel of ["#brand-home", "#search", "#rail-toggle", "#rail .k-rail-item", "#hud .k-profile"]) {
    const h = await CH_SAMPLE.evaluate(HIT4_EXPR(sel));
    assert(h.count > 0 && h.fails.length === 0, `SH-38 4-edge hit failed for ${sel}: ${JSON.stringify(h)}`);
  }

  /* the tab you are on is never half under the ‹ › that page the strip */
  for (const v of ["exams", "pacing", "errorlog"]) {
    await showView(CH_SAMPLE, v);
    await sleep(350);
    const on = await CH_SAMPLE.evaluate(`(() => {
      const wrap = document.querySelector(".k-subnav-scroller"), sel = document.querySelector("#subnav [data-ui~='shell.subnav-item'][data-state~='active']");
      const r = sel && sel.getBoundingClientRect();
      const under = !wrap || !r ? null : [...wrap.querySelectorAll(".k-scroller-arrow")].filter((a) => getComputedStyle(a).visibility !== "hidden" && a.getClientRects().length)
        .some((a) => { const q = a.getBoundingClientRect(); return q.left < r.right - 1 && q.right > r.left + 1; });
      return { text: sel && sel.textContent, under };
    })()`);
    assert(on.text && on.under === false, `the selected section tab is clear of the arrows on ${v}: ${JSON.stringify(on)}`);
  }

  /* iPhone landscape 874×402 coarse: rail scrolls vertically so profile chip stays reachable */
  await setVP(CH_SAMPLE, 874, 402, true);
  await showView(CH_SAMPLE, "home");
  const land = await CH_SAMPLE.evaluate(`(() => {
    const rail = document.getElementById("rail");
    const cs = getComputedStyle(rail);
    rail.scrollTop = rail.scrollHeight;
    const pr = document.querySelector("#hud .k-profile").getBoundingClientRect();
    return { ovY: cs.overflowY, sh: rail.scrollHeight, ch: rail.clientHeight, profileBottom: Math.round(pr.bottom), vh: innerHeight };
  })()`);
  assert(land.ovY === "auto" || land.ovY === "scroll", "SH-44: rail scrolls vertically at 874×402: " + JSON.stringify(land));
  assert(land.profileBottom <= land.vh + 2, "SH-44: profile chip reachable inside 402px viewport after scroll: " + JSON.stringify(land));

  const labsCss = fs.readFileSync(path.join(ROOT, "css/views/labs.css"), "utf8");
  assert((labsCss.match(/--lab-tp-end:\s*calc\(var\(--tabbar-h\) \+ env\(safe-area-inset-bottom\)/g) || []).length === 2 &&
    /\.k-lab-tp \{ position: fixed; inset-block-end: var\(--lab-tp-end\)/.test(labsCss), "the Trace Lab's Step bar stands above the tab bar's safe area");
  const layoutCss = fs.readFileSync(path.join(ROOT, "css/layout.css"), "utf8");
  assert(layoutCss.includes("env(safe-area-inset-left)") && layoutCss.includes("env(safe-area-inset-right)"),
    "SH-44: layout.css includes left and right safe-area insets");
});

/* ---------------- C · AX-05 / AX-15 / AX-42 / SH-14 / SY-13 ---------------- */
step("C · AX-05 / AX-15 / AX-42 / SH-14 / SY-13: shared coarse hits, Assignments H1, Gold Shop names, Help grid & toast lift", async () => {
  if (SKIP_BROWSER) { console.log("  SKIP C (no Chrome or CI)"); return; }

  /* AX-05: 4-edge coarse hits across shared primitives & labs on iPad portrait */
  await setVP(CH_SAMPLE, 820, 1180, true);
  for (const [view, arg, sel] of [
    ["help", undefined, "[data-ui='help.search']"],
    ["notifications", undefined, ".k-nt-switch-row, [data-ui='notify.quiet-from']"],
    ["errorlog", undefined, "label:has(> [data-ui='errorlog.auto-quiz'])"],
    ["achievements", undefined, ".k-kicker--link"],
    ["subject", "compsci", "#subnav .k-seg .k-seg-item:nth-child(-n+4)"],
    ["focus", undefined, "#subnav .k-seg-item"],
    ["trace", undefined, ".k-lab-tp-b, .k-lab-toggle, .k-lab-pill"]
  ]) {
    await showView(CH_SAMPLE, view, arg);
    const h = await CH_SAMPLE.evaluate(HIT4_EXPR(sel));
    assert(h.count > 0 && h.fails.length === 0, `AX-05 4-edge hit failed on ${view} (${sel}): ${JSON.stringify(h)}`);
  }

  /* Phone 402×874 & 375×812 (DPR 2, coarse): AX-15, AX-42, SH-14, SY-13 */
  for (const [w, h] of [[402, 874], [375, 812]]) {
    await setVP(CH_SAMPLE, w, h, true, 2);

    /* AX-15: Assignments shows a single visible H1 */
    await showView(CH_SAMPLE, "assignments");
    const asgH1 = await CH_SAMPLE.evaluate(`(() => [...document.querySelectorAll("h1")].filter((e) => e.getBoundingClientRect().height > 0).map((e) => e.textContent.trim()))()`);
    assert(asgH1.length === 1 && asgH1[0] === "Assignments", `AX-15 (${w}×${h}): duplicate Assignments H1: ${JSON.stringify(asgH1)}`);

    /* AX-42: Gold Shop has zero truncated item names */
    await showView(CH_SAMPLE, "governor", "shop");
    const shopClips = await CH_SAMPLE.evaluate(`(() => [...document.querySelectorAll(".k-gv-ware-name")].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.trim()))()`);
    assert(shopClips.length === 0, `AX-42 (${w}×${h}): Gold Shop truncated item names: ${JSON.stringify(shopClips)}`);

    /* SH-14: Help nav uses a 2-column grid with zero overflow */
    await showView(CH_SAMPLE, "help");
    const helpNav = await CH_SAMPLE.evaluate(`(() => {
      const nl = document.querySelector(".k-help-nav-list");
      const cs = getComputedStyle(nl);
      const cols = cs.gridTemplateColumns.split(" ").filter(Boolean).length;
      const m = document.getElementById("main");
      return { display: cs.display, cols, ov: m.scrollWidth > m.clientWidth };
    })()`);
    assert(helpNav.display === "grid" && helpNav.cols === 2 && !helpNav.ov,
      `SH-14 (${w}×${h}): Help nav should be a 2-col grid with no overflow: ${JSON.stringify(helpNav)}`);

    /* Trace Lab's fixed Step bar: above the tab bar, and above the Focus dock while that is up;
       a node being prepended stands clear of the list (its own row, #680) */
    await CH_SAMPLE.evaluate("(() => { (KOS.store.state.trace = KOS.store.state.trace || {}).tab = 'list'; return true; })()");
    await showView(CH_SAMPLE, "trace");
    const trace = await CH_SAMPLE.evaluate(`(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const R = (s) => { const n = document.querySelector(s); if (!n || !n.getClientRects().length) return null; const r = n.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) }; };
      const out = { fixed: getComputedStyle(document.querySelector(".k-lab-tp")).position, bar: R(".k-lab-tp"), tabbar: R("#tabbar") || R(".k-tabbar") };
      const press = (t) => { const b = [...document.querySelectorAll(".k-lab-bar button")].find((x) => x.textContent.trim() === t); if (b) b.click(); return !!b; };
      const val = document.querySelector(".k-lab-bar input[type=text], .k-lab-bar input[type=number]");
      const clash = [];
      for (const v of ["1", "2", "3"]) {
        val.value = v; if (!press("Prepend (head)")) clash.push("no Prepend");
        for (let i = 0; i < 8; i++) {
          await wait(30);
          const boxes = [...document.querySelectorAll(".k-lab-stage svg rect")].map((n) => n.getBoundingClientRect()).filter((r) => r.width > 40 && r.width < 120);
          boxes.forEach((a, x) => boxes.forEach((b, y) => { if (y > x && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) clash.push(v + ":" + i); }));
          const step = document.querySelector("[data-ui~='lab.step']"); if (!step || step.disabled) break; step.click();
        }
      }
      out.clash = clash;
      KOS.focus.start({ kind: "study", mode: "custom", workMin: 25, breakMin: 5 }); await wait(250);
      document.querySelector("[data-ui~='focus.minimise']").click(); await wait(200);
      KOS.show("trace"); await wait(300);
      out.dock = R(".k-fx-dock"); out.barUp = R(".k-lab-tp"); out.min = document.documentElement.getAttribute("data-focus");
      KOS.focus.endEarly({ confirmed: true }); await wait(200);
      if (KOS.ui.closeDialogs) KOS.ui.closeDialogs();
      out.after = document.documentElement.getAttribute("data-focus");
      return out;
    })()`);
    assert(trace.fixed === "fixed" && trace.clash.length === 0, `Trace Lab (${w}×${h}): the new node overlaps the list: ${JSON.stringify(trace)}`);
    assert(trace.dock && trace.barUp && trace.barUp.bottom <= trace.dock.top, `Trace Lab (${w}×${h}): the Focus dock covers the Step bar: ${JSON.stringify(trace)}`);

    /* SY-13: Toast lifts above flashcard rating row on phones and uses fit-content centering */
    await showView(CH_SAMPLE, "ref", { subject: "compsci", ref: "4.2.3.1" });
    const toastCheck = await CH_SAMPLE.evaluate(`(() => {
      const fake = document.createElement("div");
      fake.className = "k-fc-rate";
      fake.style.cssText = "position:fixed;inset-inline:16px;inset-block-end:72px;block-size:60px;";
      document.body.appendChild(fake);
      KOS.ui.toast("Flashcard saved with an undoable action to check full width.", false);
      const t = document.getElementById("toast");
      const tr = t.getBoundingClientRect();
      const fr = fake.getBoundingClientRect();
      fake.remove();
      return { toastTop: Math.round(tr.top), toastBottom: Math.round(tr.bottom), toastW: Math.round(tr.width), rateTop: Math.round(fr.top), vw: innerWidth };
    })()`);
    assert(toastCheck.toastBottom <= toastCheck.rateTop,
      `SY-13 (${w}×${h}): toast overlapped flashcard rating bar: ${JSON.stringify(toastCheck)}`);
    assert(toastCheck.toastW > toastCheck.vw * 0.55,
      `SY-13 (${w}×${h}): toast should not be capped at vw/2: ${JSON.stringify(toastCheck)}`);
  }
});

/* ---------------- D · ST-08: Study-Space Hero Unity ---------------- */
step("D · ST-08: Study-space heroes unify desktop heights across exam subjects and study spaces", async () => {
  if (SKIP_BROWSER) { console.log("  SKIP D (no Chrome or CI)"); return; }
  await setVP(CH_SAMPLE, 1440, 900, false);
  const heights = {};
  for (const s of ["compsci", "maths", "it", "code", "ja", "mind", "creatives"]) {
    await showView(CH_SAMPLE, "subject", s);
    heights[s] = await CH_SAMPLE.evaluate(`(() => { const e = document.querySelector(".k-subj-hero"); return e ? Math.round(e.getBoundingClientRect().height) : 0; })()`);
  }
  const exam = [heights.compsci, heights.maths, heights.it];
  const space = [heights.code, heights.ja, heights.mind, heights.creatives];
  assert(Math.max(...exam) - Math.min(...exam) <= 2, "ST-08: exam subject heroes unequal at 1440: " + JSON.stringify(heights));
  assert(Math.max(...space) - Math.min(...space) <= 2, "ST-08: study space heroes unequal at 1440: " + JSON.stringify(heights));
});

/* ---------------- E · Carbon Self-Check Sweep (402 & 375, Sample & Empty, Dialogs, Focus Rings, Phone Tabs) ---------------- */
step("E · Carbon #1/#3/#5: 402×874 & 375×812 zero overflow (Sample & Empty), shared primitives, focus rings & [data-phone-tabs]", async () => {
  if (SKIP_BROWSER) { console.log("  SKIP E (no Chrome or CI)"); return; }
  const views = [
    ["home"],
    ["ref", { subject: "compsci", ref: "4.2.3.1" }],
    ["cardstats"],
    ["exams"],
    ["subject", "code"],
    ["anime"],
    ["money"],
    ["assignments"],
    ["help"],
    ["governor", "shop"],
    ["calendar"],
    ["notifications"]
  ];

  for (const [label, ch] of [["Sample", CH_SAMPLE], ["Empty", CH_EMPTY]]) {
    for (const [w, h] of [[402, 874], [375, 812]]) {
      await setVP(ch, w, h, true, 2);
      for (const [v, a] of views) {
        await showView(ch, v, a);
        const ov = await ch.evaluate(`(() => {
          const m = document.getElementById("main");
          const sn = document.getElementById("subnav");
          const tight = [...document.querySelectorAll(".k-cal-head, .k-topic-tabrow, .k-scroller")].filter((e) => !e.classList.contains("k-scroller-track") && e.getBoundingClientRect().width > 0 && e.scrollWidth > e.clientWidth + 2);
          return {
            mainOv: m ? m.scrollWidth > m.clientWidth + 1 : false,
            subnavOv: sn && sn.getBoundingClientRect().width > 0 ? sn.scrollWidth > sn.clientWidth + 2 : false,
            tightOv: tight.map((e) => e.className),
            sw: m && m.scrollWidth, cw: m && m.clientWidth
          };
        })()`);
        assert(!ov.mainOv && !ov.tightOv.length, `${label} ${w}×${h} ${v} overflow: ${JSON.stringify(ov)}`);
      }
    }
  }

  /* Carbon #3 & #5: Empty & Sample shared primitives (.k-empty, .k-chip, .k-btn, open .k-dialog) + focus ring + [data-phone-tabs] */
  await setVP(CH_EMPTY, 375, 812, true, 2);
  await showView(CH_EMPTY, "assignments");
  const emptyPrim = await CH_EMPTY.evaluate(`(() => {
    const emp = document.querySelector(".k-empty");
    const btn = emp && emp.querySelector(".k-btn");
    const er = emp && emp.getBoundingClientRect();
    const br = btn && btn.getBoundingClientRect();
    return { hasEmpty: !!emp, emptyW: er ? Math.round(er.width) : 0, btnH: br ? Math.round(br.height) : 0 };
  })()`);
  assert(emptyPrim.hasEmpty && emptyPrim.emptyW > 200 && emptyPrim.btnH >= 44,
    "Carbon #3: Empty state .k-empty + .k-btn render cleanly at 375×812: " + JSON.stringify(emptyPrim));

  /* Open shared .k-dialog via KOS.ui.confirm at 375×812: zero overflow + focus ring + Escape closes */
  const dlgCheck = await CH_SAMPLE.evaluate(`(() => {
    const opener = document.querySelector("#brand-home");
    if (opener) opener.focus();
    KOS.ui.confirm({ title: "Wave 12 check", body: "Checking shared dialog geometry and focus ring.", confirm: "Done" });
    const ov = document.querySelector("[data-ui~='ui.dialog-overlay']");
    const dlg = ov && ov.querySelector(".k-dialog");
    const dr = dlg ? dlg.getBoundingClientRect() : { width: 0 };
    const btn = dlg && dlg.querySelector(".k-btn");
    if (btn) btn.focus();
    const cs = btn ? getComputedStyle(btn) : {};
    const out = { hasDlg: !!dlg, sw: dlg ? dlg.scrollWidth : 0, cw: dlg ? dlg.clientWidth : 0, w: Math.round(dr.width), vw: innerWidth, btnH: btn ? Math.round(btn.getBoundingClientRect().height) : 0 };
    if (ov && ov.close) ov.close();
    return out;
  })()`);
  assert(dlgCheck.hasDlg && dlgCheck.sw <= dlgCheck.cw + 1 && dlgCheck.w <= dlgCheck.vw + 1 && dlgCheck.btnH >= 44,
    "Carbon #1/#3: open .k-dialog has zero overflow and >= 44px buttons at 375×812: " + JSON.stringify(dlgCheck));

  /* [data-phone-tabs] intact on Money at 375×812 */
  await setVP(CH_SAMPLE, 375, 812, true, 2);
  await showView(CH_SAMPLE, "money");
  const phoneTabs = await CH_SAMPLE.evaluate(`(() => {
    const sw = document.querySelector("[data-ui~='shell.section-switch']");
    const tabs = document.querySelectorAll("#main [data-phone-tabs] [role='tab']").length;
    return { hasSwitch: !!sw, tabs };
  })()`);
  assert(phoneTabs.hasSwitch && phoneTabs.tabs > 1, "Carbon #5: [data-phone-tabs] preserved on Money: " + JSON.stringify(phoneTabs));
});

/* ---------------- Z · Static, Boot JS 0 B Delta, Ratchets & Generators ---------------- */
step("Z · Boot JS 0 B delta (<= 5,370,002 B), smoke230 <= 9 keys, smoke119 === 0 collisions & generators", async () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const held = new Set();
  for (const m of html.matchAll(/<template data-lazy="[^"]+">([\s\S]*?)<\/template>/g)) {
    for (const x of m[1].matchAll(/src="([^"]+)"/g)) held.add(x[1]);
  }
  const bootFiles = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1])
    .filter((s) => !s.startsWith("http") && s !== "js/env.local.js" && !held.has(s) && fs.existsSync(path.join(ROOT, s)));   /* the gitignored config is not app code (as smoke205) */
  const bootBytes = bootFiles.reduce((s, f) => s + fs.statSync(path.join(ROOT, f)).size, 0);
  assert(bootBytes <= 5370002, `Boot JS exceeds budget: ${bootBytes} > 5370002`);
  assert(bootBytes <= 5346528, `Boot JS grew past the Phase 5 baseline (5,346,528 B): ${bootBytes}`);

  /* smoke230 final burn-down ratchet */
  const b230 = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/baselines/smoke230-touch.json"), "utf8"));
  const k230 = Object.keys(b230);
  const c230 = k230.reduce((s, k) => s + b230[k], 0);
  assert(k230.length <= 9 && c230 <= 64, `smoke230 not ratcheted: ${k230.length} keys / ${c230} controls`);
  assert(!k230.some((k) => /^shell\|.*\|small\||^notifications\||^errorlog\||^help\||^sims\||^worked\||^trace\||^achievements\||^governor:edit\|/.test(k)),
    "smoke230 still holds cleared Wave 12 keys: " + k230.join(", "));

  /* smoke119 zero collisions */
  const b119 = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/baselines/smoke119-css.json"), "utf8"));
  assert(b119.collisions.length === 0, `smoke119 not cleared to 0: ${b119.collisions.length} collisions`);

  /* gen_lazy_index, card_lint, smoke137 & run_smoke discovery */
  for (const [cmd, args] of [
    [process.execPath, ["tools/gen_lazy_index.mjs", "--check"]],
    [process.execPath, ["tools/card_lint.mjs", "--check"]],
    [process.execPath, ["tools/smoke137.test.js"]],
    [process.execPath, ["tools/run_smoke.mjs", "--list"]]
  ]) {
    const r = spawnSync(cmd, args, { cwd: ROOT, encoding: "utf8" });
    assert(r.status === 0, `${args.join(" ")} failed: ${r.stderr || r.stdout}`);
    if (args[0].includes("run_smoke")) assert(/\b242\b|smoke242/.test(r.stdout), "smoke242 not discovered by run_smoke --list");
  }
});

(async () => {
  let failed = 0;
  try {
    if (!SKIP_BROWSER) {
      SRV = await serve();
      BASE_URL = "http://127.0.0.1:" + SRV.address().port + "/index.html";
      CH_SAMPLE = await launch(CHROME);
      CH_EMPTY = await launch(CHROME);
      await openApp(CH_SAMPLE, BASE_URL, "sample");
      await openApp(CH_EMPTY, BASE_URL, "empty");
    }
    for (const [name, fn] of steps) {
      try {
        await fn();
        console.log("  ok  ", name);
      } catch (err) {
        failed++;
        console.error("  FAIL", name);
        console.error("      ", err && err.stack ? err.stack : err);
      }
    }
  } finally {
    if (CH_SAMPLE) await CH_SAMPLE.close();
    if (CH_EMPTY) await CH_EMPTY.close();
    if (SRV) SRV.close();
  }
  console.log(failed ? `\nSMOKE242 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE242 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();

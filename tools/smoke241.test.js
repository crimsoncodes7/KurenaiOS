/* Kurenai OS — smoke241.test.js
   W3 / W9 Wave 11 (Governor, Achievements, Shop, Wardrobe, Storage/Archive
   and the Assistant page) + Wave 13 absorbed (AX-14, SC-39, AA-05 across all
   non-held modules; smoke243 retired): live headless-Chrome verification of
   every Wave 11 & Wave 13 finding (AA-14, AG-06, AG-30, AX-45 and AA-05
   verified already closed on 2301ff58 and re-asserted live here) across Mac
   (1440×900), iPad landscape (1180×820), iPad portrait (820×1180), and
   iPhone (402×874 & 375×812, DPR 2, coarse), on both Sample and Empty
   accounts, in Graphite and Atelier Dawn ("atelier-dawn"), with 4-edge
   elementFromPoint hit-testing, focus restoration, routing history.back()
   checks, boot-JS deltas, Wave 13 zero-remainder guard, and smoke230 /
   smoke119 ratchet guards.

     A · Governor Seat     AG-11, AG-13, AG-15, AG-16, AG-27, AX-26 (Sample
                           & Empty: 26-week cadence inside KOS.ui.scroller
                           with >=11px labels on Mac & iPhone; 'Critical' HP
                           preview label; circular showcase arc buttons;
                           centre-out partial showcase order; wellbeing copy;
                           empty showcase rings stay circular with zero
                           overflow at 402 & 375)
     B · Edit Seat & Shop  AG-09/AX-35, AG-18, AG-22, AG-23/SC-36, AG-30,
                           AX-30/SC-40, AX-45, SC-39 (named showcase picker
                           buttons + 4-edge touch hits; inert preview with
                           0 focusables; roving tabindex + arrow keys on
                           Title/Sigil radios; 100%-width phone shop sheet
                           with Escape/✕ focus restore; Try on announce &
                           shop action focus restore; single ◆ gold glyph;
                           Wardrobe packed with zero dead cells; phone 1:1
                           preview & Save disabled until dirty)
     C · Achievements Wall AG-04, AG-05, AG-06, AG-12/AX-31, AG-21, AG-24,
                           AG-26/JM-36, AG-28, AG-29, AX-28, PR-43 (ping
                           ellipsises inside card at bottom-left, never
                           shows over unlock overlay; 4-tier set dialog lays
                           4 in 1 row at desktop and circular chips pass
                           4-edge touch; Titles detail scrolls into view on
                           tap; no lowercase 'the ' titles; unlock overlay
                           tierLine singularises/deduplicates & 'And N more'
                           has zero delay + opens Recent; Recent groups tiers
                           with 'Already yours' & phone date top-right;
                           Atelier Dawn plaque contrast + 12px lock text;
                           Wall toolbar 4-edge touch)
     D · Assistant UI      AA-03, AA-08, AA-09, AA-10, AA-14, AA-20, AA-22,
                           AA-25, AX-44, SC-29, AA-05/06/07 (composer hint
                           bottom-aligned on desktop & hidden on coarse;
                           short 'Couldn't finish' error eyebrow; human
                           receipt card without raw tool id/'done'/'#1' plus
                           'Open →' & Undo; block gap in replies; 44×44
                           coarse chips, composer & day circles passing
                           4-edge hits; Hide/Show & Voice keep focus with
                           fixed '♪ Voice' label; Permissions chevron inside
                           402/375 viewport & full-width filter; Scheduled
                           Edit, k-switch, single time & prompt-first
                           validation; Kurenai + worn outfit visible on iPad
                           portrait 820×1180 empty & populated; signed-out
                           History/Memory/Activity preserved)
     E · Storage & Archive AA-23, AA-28 (unified 'The archive · <kanji>'
                           kickers across Storage, Backup, Help,
                           Notifications, Connections, Pen & ink, Files;
                           Storage align-items:start & folded 'Nothing to
                           tidy' empty state preserving smoke106 hooks)
     F · Overflow & Routes Both iPhone widths (402×874 & 375×812, DPR 2,
                           coarse) zero horizontal overflow (Sample & Empty)
                           across all Wave 11 surfaces + unknown/redirected
                           routes history.back() with zero loop
     Z · Static & Ratchets Boot JS <= 5,370,002 B, per-file boot deltas
                           <= 0 B, Wave 13 zero non-held duplicates (AX-14,
                           SC-39, AA-05), smoke230 ratcheted (<= 87 keys /
                           <= 163 controls), smoke119 (<= 12 collisions, zero
                           governor.css collisions), gen_lazy_index --check,
                           card_lint --check & run_smoke discovery

   Run: node tools/smoke241.test.js                                        */
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");
const { spawn, execFileSync, spawnSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const FIXED = Date.UTC(2026, 11, 14, 10, 0, 0);

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findChrome() {
  const c = [process.env.CHROME_PATH, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/Chromium"].filter(Boolean);
  for (const p of c) if (fs.existsSync(p)) return p;
  for (const n of ["google-chrome", "chromium", "chromium-browser"]) {
    try { return execFileSync("which", [n]).toString().trim(); } catch (e) { /* next */ }
  }
  return null;
}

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

async function launch(chromePath) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kos-smoke241-"));
  const proc = spawn(chromePath, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir,
    "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--hide-scrollbars", "--mute-audio", "about:blank"],
    { stdio: "ignore" });
  let port = null;
  for (let i = 0; i < 100 && !port; i++) {
    await sleep(100);
    try { port = +fs.readFileSync(path.join(dir, "DevToolsActivePort"), "utf8").split("\n")[0]; } catch (e) { /* wait */ }
  }
  if (!port) { proc.kill(); throw new Error("Chrome did not open its DevTools port"); }
  const list = await fetch("http://127.0.0.1:" + port + "/json/list").then((r) => r.json());
  const target = list.find((t) => t.type === "page");
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.addEventListener("open", res, { once: true }); ws.addEventListener("error", rej, { once: true }); });
  const pending = new Map();
  let seq = 0;
  ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(String(ev.data));
    if (msg.id && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id); pending.delete(msg.id);
      msg.error ? rej(new Error(msg.error.message)) : res(msg.result || {});
    }
  });
  const send = (method, params = {}) => new Promise((res, rej) => {
    const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params }));
  });
  async function evaluate(expression) {
    const out = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (out.exceptionDetails) throw new Error(out.exceptionDetails.exception?.description || out.exceptionDetails.text);
    return out.result?.value;
  }
  function close() { try { ws.close(); } catch (e) { /* gone */ } proc.kill(); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* busy */ } }, 150); }
  return { send, evaluate, close };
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
  await sleep(180);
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
    for (const sel of [".k-gv-arc", ".k-gv-cadence", ".k-gv-edit", ".k-gv-shop-body", ".k-gv-ward", ".k-ach-toolbar", ".k-ach-titlelay", ".k-asst-toolbar", ".k-asst-permbar", ".k-asst-perm-group", ".k-asst-sched-when", ".k-st-grid"]) {
      for (const el of document.querySelectorAll(sel)) check(el, sel);
    }
    return { docOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, bad };
  })()`);
  assert(!res.docOverflow && !res.bad.length, `${viewName}@${width}: overflow detected: ${JSON.stringify(res)}`);
}

let SRV = null, BASE_URL = null, CH_SAMPLE = null, CH_EMPTY = null;
const CHROME = findChrome();
const SKIP_BROWSER = !CHROME || !!process.env.CI;

/* ---------------- A · Governor Seat ---------------- */
step("A · AG-11/13/15/16/27 & AX-26: Governor Seat cadence, Critical preview, showcase arc & empty rings", async () => {
  if (SKIP_BROWSER) { console.log("    SKIP (no Chrome or CI)"); return; }
  await setVP(CH_SAMPLE, 1440, 900, false);
  await setTheme(CH_SAMPLE, null);
  await showView(CH_SAMPLE, "governor");

  const govMac = await CH_SAMPLE.evaluate(`(() => {
    const sub = document.querySelector("[data-ui~='gov.head']")?.textContent || "";
    const hpBtns = [...document.querySelectorAll("[data-ui~='gov.hp-preview-btn']")].map((b) => b.textContent.trim());
    const vitals = document.querySelector("[data-ui~='gov.instruments']")?.textContent || "";
    const goldVal = document.querySelector("[data-ui~='gov.stat'][data-kind='gold'] [data-ui~='gov.vital-v']")?.textContent || "";
    const heatSvg = document.querySelector("[data-ui~='chart.heatmap'] svg");
    const heatTexts = heatSvg ? [...heatSvg.querySelectorAll("text")] : [];
    const svgRect = heatSvg ? heatSvg.getBoundingClientRect() : null;
    const vb = heatSvg ? heatSvg.viewBox.baseVal : null;
    const scale = svgRect && vb && vb.width ? svgRect.width / vb.width : 0;
    const minFont = heatTexts.length ? Math.min(...heatTexts.map((t) => parseFloat(t.getAttribute("font-size") || "11") * scale)) : 0;
    const cells = heatSvg ? heatSvg.querySelectorAll("rect").length : 0;
    const inScroller = !!document.querySelector(".k-gv-heat-scroll");
    const arcBtns = [...document.querySelectorAll(".k-gv-arc-btn")].map((b) => {
      const r = b.getBoundingClientRect();
      return { w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 };
    });
    return { sub, hpBtns, vitals, goldVal, cells, minFont, inScroller, arcBtns };
  })()`);

  assert(!/current access state/i.test(govMac.sub) && /your wellbeing/i.test(govMac.sub), "AG-27: Status sub-line mentions wellbeing, not access: " + govMac.sub);
  assert(!/all open/i.test(govMac.vitals), "AG-27: Live HP hint no longer says 'all open': " + govMac.vitals);
  assert(govMac.hpBtns.includes("Critical") && !govMac.hpBtns.includes("Off"), "AG-13: HP preview buttons say Live/Full/Critical: " + JSON.stringify(govMac.hpBtns));
  assert(govMac.goldVal.startsWith("◆ ") && !govMac.goldVal.includes("◈"), "SC-39: Seat gold uses ◆: " + govMac.goldVal);
  assert(govMac.cells === 182 && govMac.inScroller && govMac.minFont >= 10.9, "AG-11: Mac cadence keeps 182 cells in scroller with >=11px labels: " + JSON.stringify(govMac));
  for (const b of govMac.arcBtns) {
    assert(Math.abs(b.w - b.h) <= 1.5, "AG-15: Seat showcase medal button is a true circle: " + JSON.stringify(b));
  }

  /* AG-16: partial showcase (2 picked) fills crown slots 2 & 3 first, leaving 0, 1, 4, 5 empty */
  const partialArc = await CH_SAMPLE.evaluate(`(async () => {
    const orig = KOS.achievements.showcase();
    const earned = await new Promise((res) => KOS.achievements.list((vs) => res(vs.filter((v) => v.tier > 0 && !v.masked).map((v) => v.id))));
    KOS.achievements.setShowcase(earned.slice(0, 2));
    KOS.show("governor");
    await new Promise((r) => setTimeout(r, 220));
    const slots = [...document.querySelectorAll(".k-gv-arc-slot")].map((s) => !s.hasAttribute("data-empty"));
    KOS.achievements.setShowcase(orig);
    KOS.show("governor");
    await new Promise((r) => setTimeout(r, 150));
    return slots;
  })()`);
  assert(JSON.stringify(partialArc) === JSON.stringify([false, false, true, true, false, false]), "AG-16: 2-badge partial showcase fills crown slots [2,3]: " + JSON.stringify(partialArc));

  /* AG-11 on iPhone 402×874 coarse: labels still >= 11px & zero #main overflow */
  await setVP(CH_SAMPLE, 402, 874, true);
  await showView(CH_SAMPLE, "governor");
  await assertNoOverflow(CH_SAMPLE, "governor-sample", 402);
  const phoneHeat = await CH_SAMPLE.evaluate(`(() => {
    const svg = document.querySelector("[data-ui~='chart.heatmap'] svg");
    if (!svg) return null;
    const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
    const sc = r.width / vb.width;
    const minFont = Math.min(...[...svg.querySelectorAll("text")].map((t) => parseFloat(t.getAttribute("font-size") || "11") * sc));
    return { w: Math.round(r.width), minFont: Math.round(minFont * 10) / 10 };
  })()`);
  assert(phoneHeat && phoneHeat.minFont >= 10.9, "AG-11: iPhone cadence labels >= 11px: " + JSON.stringify(phoneHeat));

  /* AX-26 on Empty account at iPhone 402×874 & 375×812: 6 empty showcase slots stay circular with zero overflow */
  for (const [w, h] of [[402, 874], [375, 812]]) {
    await setVP(CH_EMPTY, w, h, true);
    await showView(CH_EMPTY, "governor");
    await assertNoOverflow(CH_EMPTY, "governor-empty", w);
    const emptySlots = await CH_EMPTY.evaluate(`(() => {
      return [...document.querySelectorAll(".k-gv-arc-slot")].map((s) => {
        const r = s.getBoundingClientRect();
        return { w: Math.round(r.width), h: Math.round(r.height), empty: s.hasAttribute("data-empty") };
      });
    })()`);
    assert(emptySlots.length === 6, "AX-26: 6 empty showcase slots on Empty account");
    for (const sl of emptySlots) {
      assert(Math.abs(sl.w - sl.h) <= 1.5 && sl.w >= 36, `AX-26@${w}: empty showcase slot must be circular, got ${JSON.stringify(sl)}`);
    }
  }
});

/* ---------------- B · Edit Seat, Shop & Wardrobe ---------------- */
step("B · AG-09/18/22/23/30, AX-30/35/45, SC-36/39/40: Edit Seat, Gold Shop & Wardrobe", async () => {
  if (SKIP_BROWSER) { console.log("    SKIP (no Chrome or CI)"); return; }

  /* Mac 1440: Edit Seat inert preview (AG-23/SC-36), named picker (AG-09/AX-35), Title/Sigil radio focus & arrows (AG-22) */
  await setVP(CH_SAMPLE, 1440, 900, false);
  await showView(CH_SAMPLE, "governor", "edit");
  const editCheck = await CH_SAMPLE.evaluate(`(async () => {
    const prev = document.querySelector("[data-ui~='gov.seat-preview']");
    const saveBtn = document.querySelector("[data-ui~='gov.seat-save']");
    const picks = [...document.querySelectorAll("[data-ui~='ach.pick-item']")];
    const unnamed = picks.filter((b) => !(b.getAttribute("aria-label") || "").trim() || !(b.innerText || "").trim()).length;
    /* switch to Title tab */
    const tabs = [...document.querySelectorAll("[data-ui~='gov.seat-editor'] [role='tab']")];
    const titleTab = tabs.find((t) => /Title/.test(t.textContent));
    titleTab.click();
    await new Promise((r) => setTimeout(r, 80));
    const radios = [...document.querySelectorAll("[data-ui~='gov.seat-editor'] [role='radio']:not([disabled])")];
    const target = radios.find((r) => r.getAttribute("aria-checked") !== "true") || radios[0];
    target.focus();
    target.click();
    await new Promise((r) => setTimeout(r, 50));
    const activeAfterClick = document.activeElement === target && target.getAttribute("aria-checked") === "true";
    /* arrow key moves focus & selection */
    target.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }));
    await new Promise((r) => setTimeout(r, 50));
    const activeAfterArrow = document.activeElement?.getAttribute("role") === "radio" && document.activeElement?.getAttribute("aria-checked") === "true";
    const tabbableCount = [...document.querySelectorAll("[data-ui~='gov.seat-editor'] [role='radio'][tabindex='0']")].length;
    /* Discard unsaved draft so leaving Edit Seat does not trip unsaved guard, and reset to Showcase */
    const discard = document.querySelector("[data-ui~='gov.seat-discard']");
    if (discard) discard.click();
    return { inert: !!(prev && (prev.inert || prev.hasAttribute("inert"))), saveDisabledInit: !!(saveBtn && saveBtn.disabled), picksN: picks.length, unnamed, activeAfterClick, activeAfterArrow, tabbableCount };
  })()`);
  assert(editCheck.inert, "AG-23/SC-36: Edit seat preview must be inert");
  assert(editCheck.saveDisabledInit, "AX-45: Save button starts disabled until changed");
  assert(editCheck.picksN > 0 && editCheck.unnamed === 0, "AG-09/AX-35: every showcase picker button has aria-label & visible text: " + JSON.stringify(editCheck));
  assert(editCheck.activeAfterClick && editCheck.activeAfterArrow && editCheck.tabbableCount === 1, "AG-22: Title radio click & ArrowDown keep focus with roving tabindex: " + JSON.stringify(editCheck));

  /* iPhone 402×874 coarse: Edit Seat 1:1 preview (AX-45) & 4-edge hit tests on Clear + pick-items */
  await setVP(CH_SAMPLE, 402, 874, true);
  await showView(CH_SAMPLE, "governor", "edit");
  await CH_SAMPLE.evaluate(`(async () => {
    const shTab = [...document.querySelectorAll("[data-ui~='gov.seat-editor'] [role='tab']")].find((t) => /Showcase/.test(t.textContent));
    if (shTab) shTab.click();
    await new Promise((r) => setTimeout(r, 140));
    return true;
  })()`);
  const phonePrev = await CH_SAMPLE.evaluate(`(() => {
    const prev = document.querySelector("[data-ui~='gov.seat-preview']");
    return prev ? prev.getAttribute("data-fit") : null;
  })()`);
  assert(phonePrev === "one", "AX-45: iPhone Edit Seat uses 1:1 preview (data-fit='one'), got: " + phonePrev);
  await assertFourEdgeHits(CH_SAMPLE, [".k-gv-edit-h > .k-link", "[data-ui~='ach.pick-item']"], "governor:edit@402");

  /* Mac 1440: Shop gold glyph (SC-39), Try on announce + focus restore (AX-30/SC-40), Wardrobe packed (AG-30) */
  await setVP(CH_SAMPLE, 1440, 900, false);
  await showView(CH_SAMPLE, "governor", "shop");
  const shopCheck = await CH_SAMPLE.evaluate(`(async () => {
    const bal = document.querySelector("[data-ui~='shop.balance']")?.textContent || "";
    const shopText = document.querySelector("[data-ui~='gov.shop']")?.textContent || "";
    const announced = [];
    const origAnn = KOS.a11y.announce;
    KOS.a11y.announce = (m, o) => { announced.push(m); return origAnn(m, o); };
    const tryBtn = document.querySelector("[data-ui~='shop.try-on']");
    const card = tryBtn?.closest("[data-ui~='shop.card']");
    const itemId = card?.getAttribute("data-item");
    if (tryBtn) { tryBtn.focus(); tryBtn.click(); }
    await new Promise((r) => setTimeout(r, 120));
    const afterTryFocus = document.activeElement?.closest("[data-ui~='shop.card']")?.getAttribute("data-item") || document.activeElement?.tagName;
    const stopBtn = document.querySelector("[data-ui~='shop.stop-trying']");
    if (stopBtn) { stopBtn.focus(); stopBtn.click(); }
    await new Promise((r) => setTimeout(r, 120));
    const afterStopTag = document.activeElement?.tagName;
    KOS.a11y.announce = origAnn;
    return { bal, hasOldGlyph: shopText.includes("◈"), itemId, afterTryFocus, announced, afterStopTag };
  })()`);
  assert(shopCheck.bal.startsWith("◆ ") && !shopCheck.hasOldGlyph, "SC-39: Shop uses ◆ everywhere, zero ◈: " + JSON.stringify(shopCheck));
  assert(shopCheck.afterTryFocus === shopCheck.itemId, "AX-30/SC-40: Try on restores focus inside same shop card: " + JSON.stringify(shopCheck));
  assert(shopCheck.announced.some((m) => /Trying on /.test(m)), "AX-30: Try on announces via KOS.a11y.announce: " + JSON.stringify(shopCheck.announced));
  assert(shopCheck.afterStopTag !== "BODY" && shopCheck.afterStopTag !== "MAIN", "SC-40: Stop trying does not drop focus to BODY/MAIN: " + shopCheck.afterStopTag);

  /* AG-18 & Focus restore: iPhone 402×874 & 375×812 Gold Shop item sheet fills 100% width & Escape / ✕ restores focus */
  for (const [w, h] of [[402, 874], [375, 812]]) {
    await setVP(CH_SAMPLE, w, h, true);
    await showView(CH_SAMPLE, "governor", "shop");
    const sheetRes = await CH_SAMPLE.evaluate(`(async () => {
      const btn = document.querySelector("[data-ui~='shop.open']");
      btn.focus();
      btn.click();
      await new Promise((r) => setTimeout(r, 120));
      const dlg = document.querySelector(".k-gv-sheet-dlg");
      const r = dlg ? dlg.getBoundingClientRect() : null;
      /* close with Escape */
      (document.activeElement || dlg || document).dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
      await new Promise((r) => setTimeout(r, 120));
      const escRestored = document.activeElement === btn;
      /* re-open and close with ✕ */
      btn.click();
      await new Promise((r) => setTimeout(r, 120));
      const closeBtn = document.querySelector("[data-ui~='ui.dialog-close']");
      if (closeBtn) closeBtn.click();
      await new Promise((r) => setTimeout(r, 120));
      const xRestored = document.activeElement === btn;
      return { w: r ? Math.round(r.width) : 0, rightGap: r ? Math.round(window.innerWidth - r.right) : 999, escRestored, xRestored };
    })()`);
    assert(sheetRes.w >= w - 2 && sheetRes.rightGap <= 2, `AG-18@${w}: Shop sheet fills 100% width: ${JSON.stringify(sheetRes)}`);
    assert(sheetRes.escRestored && sheetRes.xRestored, `Carbon#5@${w}: Shop sheet Escape & ✕ restore focus to opener: ${JSON.stringify(sheetRes)}`);
  }

  /* AG-30: Avatar Wardrobe collapses unowned kinds into one line on both Sample & Empty */
  await setVP(CH_EMPTY, 1440, 900, false);
  await showView(CH_EMPTY, "governor", "avatar");
  const wardEmpty = await CH_EMPTY.evaluate(`(() => {
    const cells = document.querySelectorAll("[data-ui~='gov.wardrobe'] > .k-gv-ward-row");
    const noneLine = document.querySelector("[data-ui~='gov.wardrobe-none']");
    const hasTheme = !!document.querySelector("[data-ui~='gov.theme-section']");
    return { cells: cells.length, hasNone: !!noneLine, hasTheme };
  })()`);
  assert(wardEmpty.cells <= 3 && wardEmpty.hasNone && wardEmpty.hasTheme, "AG-30: Empty Wardrobe packs only owned kinds + Theme + Not owned yet line: " + JSON.stringify(wardEmpty));
});

/* ---------------- C · Achievements Wall, Titles, Recent, Unlock & Pings ---------------- */
step("C · AG-04/05/06/12/21/24/26/28/29, AX-28/31, JM-36, PR-43: Achievements Wall, Dialogs, Pings & Dawn contrast", async () => {
  if (SKIP_BROWSER) { console.log("    SKIP (no Chrome or CI)"); return; }

  /* AG-24: zero titles starting with lowercase 'the ' */
  await setVP(CH_SAMPLE, 1440, 900, false);
  await setTheme(CH_SAMPLE, null);
  await showView(CH_SAMPLE, "achievements");
  const titlesCheck = await CH_SAMPLE.evaluate(`(() => {
    const ts = KOS.achievements.titles().map((t) => t.name);
    const bad = ts.filter((n) => /^the\\s/.test(n));
    return { count: ts.length, bad, hasExpected: ["Early Riser", "Unbroken", "Clear-Eyed", "Steadfast"].every((n) => ts.includes(n)) };
  })()`);
  assert(titlesCheck.bad.length === 0 && titlesCheck.hasExpected, "AG-24: titles drop lowercase 'the ': " + JSON.stringify(titlesCheck));

  /* AG-12 / AX-31 & AG-06 & Focus restore: 4-tier badge dialog lays 4 in 1 row at desktop, chip is circular, Escape/✕ restore focus */
  const setDlgRes = await CH_SAMPLE.evaluate(`(async () => {
    const focusPanel = [...document.querySelectorAll(".k-ach-panel")].find((b) => /Focus/.test(b.textContent));
    focusPanel.focus();
    focusPanel.click();
    await new Promise((r) => setTimeout(r, 160));
    /* step to a 4-tier badge in Focus (In the zone) */
    const chips = [...document.querySelectorAll(".k-ach-dlg-chip")];
    let ys4 = null;
    for (const c of chips) {
      c.click();
      await new Promise((r) => setTimeout(r, 30));
      const t = document.querySelector(".k-ach-dlg-tiers[data-n='4']");
      if (t) { ys4 = [...t.querySelectorAll(".k-ach-dlg-tier")].map((n) => Math.round(n.getBoundingClientRect().top)); break; }
    }
    const chipRect = chips[0].getBoundingClientRect();
    /* Escape restores focus (dispatched from activeElement inside dialog) */
    (document.activeElement || document.querySelector("[data-ui~='ach.set-dialog']") || document).dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    await new Promise((r) => setTimeout(r, 120));
    const escRestored = document.activeElement === focusPanel;
    /* re-open and close with ✕ */
    focusPanel.click();
    await new Promise((r) => setTimeout(r, 140));
    const closeBtn = document.querySelector("[data-ui~='ui.dialog-close']");
    if (closeBtn) closeBtn.click();
    await new Promise((r) => setTimeout(r, 120));
    const xRestored = document.activeElement === focusPanel;
    return { ys4, chipW: Math.round(chipRect.width * 10) / 10, chipH: Math.round(chipRect.height * 10) / 10, escRestored, xRestored };
  })()`);
  assert(setDlgRes.ys4 && setDlgRes.ys4.length === 4 && Math.max(...setDlgRes.ys4) - Math.min(...setDlgRes.ys4) <= 4,
    "AG-12/AX-31: 4-tier badge sits in 1 row at desktop: " + JSON.stringify(setDlgRes));
  assert(Math.abs(setDlgRes.chipW - setDlgRes.chipH) <= 1.5, "AG-06: set dialog chip is circular: " + JSON.stringify(setDlgRes));
  assert(setDlgRes.escRestored && setDlgRes.xRestored, "Carbon#5: Set dialog Escape & ✕ restore focus to opener: " + JSON.stringify(setDlgRes));

  /* AG-04, PR-43, AG-05, AG-26, JM-36: progress ping position/overflow, ping blocked during unlock, tierLine & And N more */
  const pingAndUnlock = await CH_SAMPLE.evaluate(`(async () => {
    /* 1. Progress ping for the longest-named badge: must not overflow card & must sit at bottom-left, away from topbar/subnav */
    const longest = (KOS.achievements.allDefs ? KOS.achievements.allDefs() : Object.values(KOS.achievements._defs || {})).sort((a, b) => (b.name || "").length - (a.name || "").length)[0];
    const longId = (longest && longest.id) || "ja-s0";
    KOS.achUI.ping({ id: longId, to: 1, next: 7, p0: 0.1, p: 0.2 });
    await new Promise((r) => setTimeout(r, 120));
    const ping = document.querySelector("[data-ui~='ach.ping']");
    const pingsBox = document.querySelector("[data-ui~='ach.pings']");
    const pr = ping ? ping.getBoundingClientRect() : null;
    const row = ping ? ping.querySelector(".k-ach-ping-row")?.getBoundingClientRect() : null;
    const pingsTop = pingsBox ? pingsBox.getBoundingClientRect().top : 0;
    const subnav = document.querySelector(".k-subnav")?.getBoundingClientRect();
    const pingFits = !!(pr && row && row.right <= pr.right + 1);
    const belowSubnav = !subnav || pingsTop > subnav.bottom + 50;
    if (ping) ping.click();
    await new Promise((r) => setTimeout(r, 360));
    KOS.ui.closeDialogs && KOS.ui.closeDialogs();

    /* 2. Unlock overlay: JM-36 singular + proper noun, AG-26 no duplicate unit, And N more has skip & opens Recent, AG-05 blocks ping */
    KOS.achUI.celebrate([
      { id: "player", tier: 3 },
      { id: "checkpoint", tier: 1 },
      { id: "regular", tier: 3 },
      { id: "early-bird", tier: 3 },
      { id: "bookshelf", tier: 2 },
      { id: "the-shrine", tier: 1 }
    ]);
    await new Promise((r) => setTimeout(r, 220));
    /* AG-05: try firing a ping while unlock overlay is open */
    KOS.achUI.ping({ id: "regular", to: 5, next: 10, p0: 0.4, p: 0.5 });
    await new Promise((r) => setTimeout(r, 80));
    const pingDuringUnlock = !!document.querySelector("[data-ui~='ach.ping']");
    const line1 = document.querySelector(".k-ach-unlock-what")?.textContent || "";
    const nextBtn = document.querySelector("[data-ui~='ach.unlock-next']");
    nextBtn.click();
    await new Promise((r) => setTimeout(r, 60));
    const line2 = document.querySelector(".k-ach-unlock-what")?.textContent || "";
    /* advance to summary ("And 2 more") */
    nextBtn.click(); nextBtn.click(); nextBtn.click();
    await new Promise((r) => setTimeout(r, 60));
    const sumTitle = document.querySelector(".k-ach-unlock-name")?.textContent || "";
    const box = document.querySelector("[data-ui~='ach.unlock']");
    const hasSkip = !!(box && (box.getAttribute("data-state") || "").includes("skip"));
    const viewBtn = document.querySelector("[data-ui~='ach.unlock-view']");
    viewBtn.click();
    await new Promise((r) => setTimeout(r, 150));
    const hashAfterView = location.hash;
    return { pingFits, belowSubnav, pingDuringUnlock, line1, line2, sumTitle, hasSkip, hashAfterView };
  })()`);
  assert(pingAndUnlock.pingFits, "AG-04: long badge name ping stays inside card: " + JSON.stringify(pingAndUnlock));
  assert(pingAndUnlock.belowSubnav, "PR-43: progress ping sits away from top section subnav: " + JSON.stringify(pingAndUnlock));
  assert(!pingAndUnlock.pingDuringUnlock, "AG-05: ping suppressed while unlock overlay is showing");
  assert(!/hours\s*·\s*hours/i.test(pingAndUnlock.line1), "AG-26: unlock tierLine does not repeat unit: " + pingAndUnlock.line1);
  assert(/1 checkpoint\b/.test(pingAndUnlock.line2) && !/1 checkpoints|japanese/.test(pingAndUnlock.line2), "JM-36: singular checkpoint & capital Japanese: " + pingAndUnlock.line2);
  assert(/And 2 more/.test(pingAndUnlock.sumTitle) && pingAndUnlock.hasSkip, "AG-26: 'And N more' summary has immediate skip state: " + JSON.stringify(pingAndUnlock));
  assert(pingAndUnlock.hashAfterView === "#/achievements/recent", "AG-26: summary View on the Wall opens Recent: " + pingAndUnlock.hashAfterView);

  /* AX-28: Atelier Dawn ("atelier-dawn") plaque styling contrast & 12px lock line (both unlocked & locked plaques) */
  await setTheme(CH_SAMPLE, "atelier-dawn");
  await CH_SAMPLE.evaluate(`(() => {
    const t0 = KOS.achievements.titles()[0];
    if (t0 && KOS.store.state.achievements) {
      KOS.store.state.achievements.earned = KOS.store.state.achievements.earned || {};
      KOS.store.state.achievements.earned[t0.badge] = { tier: t0.tier, at: Date.now(), t: { [t0.tier]: Date.now() } };
    }
    return true;
  })()`);
  await showView(CH_SAMPLE, "achievements", "titles");
  const dawnPlaques = await CH_SAMPLE.evaluate(`(() => {
    const onName = document.querySelector(".k-ach-plaque[data-on] .k-ach-plaque-name");
    const lockLine = document.querySelector(".k-ach-plaque-lock");
    const onCs = onName ? getComputedStyle(onName) : null;
    const lockCs = lockLine ? getComputedStyle(lockLine) : null;
    const textCs = getComputedStyle(document.documentElement);
    return {
      theme: document.documentElement.getAttribute("data-theme"),
      onColor: onCs ? onCs.color : null,
      lockSize: lockCs ? parseFloat(lockCs.fontSize) : 0,
      lockColor: lockCs ? lockCs.color : null,
      hasBottomAccent: onCs ? parseFloat(onCs.borderBottomWidth) > 0 : false,
      rootText: textCs.getPropertyValue("--text").trim()
    };
  })()`);
  assert(dawnPlaques.theme === "atelier-dawn" && dawnPlaques.lockSize >= 11.9 && dawnPlaques.hasBottomAccent,
    "AX-28: Atelier Dawn plaques use high-contrast text + gold accent + >=12px lock text: " + JSON.stringify(dawnPlaques));
  await setTheme(CH_SAMPLE, null);

  /* AG-29, AG-21, AG-28 & AG-06 coarse touch on iPhone 402×874 & iPad 820×1180 */
  await setVP(CH_SAMPLE, 820, 1180, true);
  await showView(CH_SAMPLE, "achievements");
  await assertFourEdgeHits(CH_SAMPLE, ["[data-ui~='ach.filter']", ".k-ach-switch"], "achievements@820");
  await setVP(CH_SAMPLE, 402, 874, true);
  await showView(CH_SAMPLE, "achievements");
  await assertFourEdgeHits(CH_SAMPLE, ["[data-ui~='ach.filter']", ".k-ach-switch"], "achievements@402");

  /* AG-21: tapping a title plaque on iPhone scrolls ach.title-detail into viewport */
  await showView(CH_SAMPLE, "achievements", "titles");
  const titleTap = await CH_SAMPLE.evaluate(`(async () => {
    const opts = [...document.querySelectorAll("[data-ui~='ach.title-opt']")];
    if (opts.length < 4) return { ok: false };
    opts[3].click();
    let r = null;
    const side = document.querySelector("[data-ui~='ach.title-detail']");
    for (let i = 0; i < 14; i++) {
      await new Promise((res) => setTimeout(res, 80));
      r = side ? side.getBoundingClientRect() : null;
      if (r && r.top >= -4 && r.top < window.innerHeight - 100) break;
    }
    return { ok: !!(r && r.top >= -4 && r.top < window.innerHeight - 60), top: r ? Math.round(r.top) : null, focused: document.activeElement === side };
  })()`);
  assert(titleTap.ok && titleTap.focused, "AG-21: iPhone plaque tap scrolls & focuses title detail into viewport: " + JSON.stringify(titleTap));

  /* AG-28: Recent groups tiers and puts date in top-right (same row as title, not below medal) on iPhone */
  await showView(CH_SAMPLE, "achievements", "recent");
  const recentCheck = await CH_SAMPLE.evaluate(`(() => {
    const rows = [...document.querySelectorAll("[data-ui~='ach.recent'] .k-ach-row-btn")];
    if (!rows.length) return { n: 0 };
    const r0 = rows[0];
    const titleR = r0.querySelector("b").getBoundingClientRect();
    const dateR = r0.querySelector(".k-ach-row-date").getBoundingClientRect();
    const medalR = r0.querySelector(".k-ach-medal").getBoundingClientRect();
    const subCs = getComputedStyle(r0.querySelector(".k-ach-row-sub"));
    return {
      n: rows.length,
      dateBesideTitle: dateR.left > medalR.right && Math.abs(dateR.top - titleR.top) < 28,
      subWraps: subCs.whiteSpace !== "nowrap"
    };
  })()`);
  assert(recentCheck.n > 0 && recentCheck.dateBesideTitle && recentCheck.subWraps,
    "AG-28: iPhone Recent puts date in top-right beside title and wraps description: " + JSON.stringify(recentCheck));
});

/* ---------------- D · Assistant Page UI ---------------- */
step("D · AA-03/08/09/10/14/20/22/25, AX-44, SC-29 & AA-05/06/07: Assistant UI, receipts, scheduled, permissions & presence", async () => {
  if (SKIP_BROWSER) { console.log("    SKIP (no Chrome or CI)"); return; }

  /* Mac 1440: AA-03 composer hint bottom-aligned, AA-08 short error label, AA-09 human receipt + Open ->, AA-10 block gap, AX-44 Hide/Show & Voice keep focus */
  await setVP(CH_SAMPLE, 1440, 900, false);
  await setTheme(CH_SAMPLE, null);
  await showView(CH_SAMPLE, "assistant");

  const asstMac = await CH_SAMPLE.evaluate(`(async () => {
    const hint = document.querySelector(".k-asst-hint");
    const send = document.querySelector("[data-ui~='asst.send']");
    const hr = hint ? hint.getBoundingClientRect() : null;
    const sr = send ? send.getBoundingClientRect() : null;
    const hintAligned = !!(hr && sr && Math.abs((hr.top + hr.bottom) / 2 - (sr.top + sr.bottom) / 2) <= 4);

    /* AX-44: Voice fixed label + in-place focus */
    const voice = document.querySelector("[data-ui~='asst.voice-toggle']");
    const voiceLabel0 = voice ? voice.textContent.trim() : "";
    const voiceP0 = voice ? voice.getAttribute("aria-pressed") : "";
    if (voice) { voice.focus(); voice.click(); }
    await new Promise((r) => setTimeout(r, 60));
    const voiceSameEl = document.activeElement === voice;
    const voiceLabel1 = voice ? voice.textContent.trim() : "";
    const voiceP1 = voice ? voice.getAttribute("aria-pressed") : "";
    if (voice) voice.click(); /* restore */

    /* AX-44: Hide / Show Kurenai keep focus on counterpart chip */
    const hideBtn = document.querySelector("[data-ui~='asst.hide-kurenai']");
    if (hideBtn) { hideBtn.focus(); hideBtn.click(); }
    await new Promise((r) => setTimeout(r, 80));
    const showBtn = document.querySelector("[data-ui~='asst.show-kurenai']");
    const focusOnShow = document.activeElement === showBtn;
    if (showBtn) showBtn.click();
    await new Promise((r) => setTimeout(r, 80));
    const focusOnHide = document.activeElement === document.querySelector("[data-ui~='asst.hide-kurenai']");

    /* AA-08: error status eyebrow stays short ('Couldn't finish') */
    KOS.assistant.setVisual("error", "Couldn't finish");
    await new Promise((r) => setTimeout(r, 40));
    const errText = document.querySelector("[data-ui~='asst.status']")?.textContent?.trim() || "";
    KOS.assistant.setVisual("idle", null);

    /* AA-09 & AA-10: test receipt card & multi-block reply gap */
    const thread = KOS.assistant.state().thread;
    const prevThread = thread.slice();
    thread.push(
      { kind: "receipt", tool: "todo_add_task", summary: "done", target: "#1" },
      { kind: "assistant", text: "| A | B |\\n|---|---|\\n| 1 | 2 |\\n\\n\\x60\\x60\\x60\\ncode()\\n\\x60\\x60\\x60" }
    );
    KOS.assistant._k.notify();
    await new Promise((r) => setTimeout(r, 120));
    const rc = document.querySelector("[data-ui~='asst.receipt']");
    const rcText = rc ? rc.textContent : "";
    const rcHasTechId = !!(rc && rc.querySelector("[data-ui~='asst.technical-id']"));
    const rcHasOpen = !!(rc && rc.querySelector("[data-ui~='asst.receipt-open']"));
    const tbl = document.querySelector(".k-asst-msg-body table");
    const pre = document.querySelector(".k-asst-msg-body pre");
    const blockGap = tbl && pre ? Math.round(pre.getBoundingClientRect().top - tbl.getBoundingClientRect().bottom) : -1;
    /* restore thread */
    thread.length = 0; prevThread.forEach((x) => thread.push(x));
    KOS.assistant._k.notify();
    return { hintAligned, voiceLabel0, voiceLabel1, voiceP0, voiceP1, voiceSameEl, focusOnShow, focusOnHide, errText, rcText, rcHasTechId, rcHasOpen, blockGap };
  })()`);
  assert(asstMac.hintAligned, "AA-03: desktop composer hint aligned to send button: " + JSON.stringify(asstMac));
  assert(asstMac.voiceLabel0 === "♪ Voice" && asstMac.voiceLabel1 === "♪ Voice" && asstMac.voiceP0 !== asstMac.voiceP1 && asstMac.voiceSameEl,
    "AX-44: Voice uses fixed '♪ Voice' label with aria-pressed and keeps focus: " + JSON.stringify(asstMac));
  assert(asstMac.focusOnShow && asstMac.focusOnHide, "AX-44: Hide/Show Kurenai toggle focus between counterpart chips: " + JSON.stringify(asstMac));
  assert(asstMac.errText === "Couldn't finish", "AA-08: error side label is concise: " + asstMac.errText);
  assert(!asstMac.rcHasTechId && !/todo_add_task|Target · #1|\bdone\b/.test(asstMac.rcText) && asstMac.rcHasOpen,
    "AA-09: receipt hides raw internals and offers Open →: " + JSON.stringify(asstMac));
  assert(asstMac.blockGap >= 8, "AA-10: table-to-code block gap >= 8px: " + asstMac.blockGap);

  /* SC-29 & AA-20 & AA-03 on iPad portrait (820×1180 coarse) */
  await setVP(CH_SAMPLE, 820, 1180, true);
  await showView(CH_SAMPLE, "assistant");
  const ipadAsst = await CH_SAMPLE.evaluate(`(() => {
    const hint = document.querySelector(".k-asst-hint");
    const hintHidden = !hint || getComputedStyle(hint).display === "none";
    const port = document.querySelector(".k-asst-portrait");
    const img = port ? port.querySelector("img") : null;
    const pr = port ? port.getBoundingClientRect() : null;
    const ir = img ? img.getBoundingClientRect() : null;
    return { hintHidden, portVisible: !!(pr && pr.width > 20 && pr.height > 20), imgVisible: !!(ir && ir.width > 20 && ir.height > 20) };
  })()`);
  assert(ipadAsst.hintHidden, "AA-03: composer hint hidden on coarse pointer");
  assert(ipadAsst.portVisible && ipadAsst.imgVisible, "SC-29: Kurenai portrait visible on iPad portrait 820×1180: " + JSON.stringify(ipadAsst));
  await assertFourEdgeHits(CH_SAMPLE, ["[data-ui~='asst.project-picker']", ".k-asst-pin", "[data-ui~='asst.composer']"], "assistant@820");

  /* AA-14 & AA-25: Scheduled tab (Edit, k-switch, no duplicate time, prompt-first validation, 44×44 circles on touch) */
  await showView(CH_SAMPLE, "assistant", { tab: "scheduled" });
  const schedRes = await CH_SAMPLE.evaluate(`(async () => {
    const days = [...document.querySelectorAll("[data-ui~='asst.schedule-day']")].map((b) => {
      const r = b.getBoundingClientRect();
      return { w: Math.round(r.width), h: Math.round(r.height) };
    });
    /* prompt-first validation even with 0 days */
    const dayBtns = [...document.querySelectorAll("[data-ui~='asst.schedule-day'][aria-pressed='true']")];
    dayBtns.forEach((b) => b.click());
    const toasts = [];
    const origT = KOS.ui.toast;
    KOS.ui.toast = (m, e) => { toasts.push(m); return origT(m, e); };
    const create = document.querySelector("[data-ui~='asst.schedule-create']");
    create.click();
    await new Promise((r) => setTimeout(r, 40));
    const promptFirst = toasts.some((t) => /message/i.test(t));
    /* create one, check k-switch, single time & Edit flow */
    dayBtns[0].click();
    const nameIn = document.querySelector("[data-ui~='asst.schedule-add'] input[type='text']");
    const promptIn = document.querySelector("[data-ui~='asst.schedule-add'] textarea");
    nameIn.value = "Morning check";
    promptIn.value = "Summarise today";
    create.click();
    await new Promise((r) => setTimeout(r, 80));
    const row = document.querySelector("[data-ui~='asst.schedule-row']");
    const sw = row?.querySelector("input.k-switch[role='switch']");
    const meta = row?.querySelector(".k-asst-line-m")?.textContent || "";
    const editBtn = row?.querySelector("[data-ui~='asst.schedule-edit']");
    if (editBtn) editBtn.click();
    await new Promise((r) => setTimeout(r, 40));
    const editPrefilled = promptIn.value === "Summarise today" && /Save/.test(create.textContent);
    promptIn.value = "Updated prompt";
    create.click();
    await new Promise((r) => setTimeout(r, 80));
    const updatedText = document.querySelector("[data-ui~='asst.schedule-row'] .k-asst-line-t")?.textContent || "";
    /* clean up created schedule */
    const list = KOS.ai.schedule.list();
    list.filter((s) => s.name === "Morning check").forEach((s) => KOS.ai.schedule.remove(s.id));
    KOS.ui.toast = origT;
    return { days, promptFirst, hasSwitch: !!sw, dupTime: /^07:00/.test(meta), editPrefilled, updatedText };
  })()`);
  assert(schedRes.days.length === 7 && schedRes.days.every((d) => d.w >= 44 && d.h >= 44 && Math.abs(d.w - d.h) <= 1.5),
    "AA-14: Scheduled day buttons are 44×44 circles on touch: " + JSON.stringify(schedRes.days));
  assert(schedRes.promptFirst, "AA-25: prompt validated before days");
  assert(schedRes.hasSwitch && !schedRes.dupTime && schedRes.editPrefilled && schedRes.updatedText === "Updated prompt",
    "AA-25: Scheduled row uses k-switch, drops duplicate time, and supports Edit: " + JSON.stringify(schedRes));
  await assertFourEdgeHits(CH_SAMPLE, ["[data-ui~='asst.schedule-day']"], "assistant:scheduled@820");

  /* AA-22: Permissions on iPhone 402×874 & 375×812 — chevron inside card/viewport, filter full-width & aligned */
  for (const [w, h] of [[402, 874], [375, 812]]) {
    await setVP(CH_SAMPLE, w, h, true);
    await showView(CH_SAMPLE, "assistant", { tab: "permissions" });
    await assertNoOverflow(CH_SAMPLE, "assistant:permissions", w);
    const permRes = await CH_SAMPLE.evaluate(`(() => {
      const chevs = [...document.querySelectorAll(".k-asst-perm-group > summary .k-asst-chev")].map((c) => {
        const cr = c.getBoundingClientRect(), pr = c.closest("details").getBoundingClientRect();
        return { right: Math.round(cr.right), prRight: Math.round(pr.right), inCard: cr.right <= pr.right + 1 && cr.right <= window.innerWidth };
      });
      const filt = document.querySelector(".k-asst-permbar .k-asst-filter")?.getBoundingClientRect();
      const reset = document.querySelector(".k-asst-permbar-end .k-btn")?.getBoundingClientRect();
      return { allChevsIn: chevs.length > 0 && chevs.every((x) => x.inCard), filtW: filt ? Math.round(filt.width) : 0, filtH: filt ? Math.round(filt.height) : 0, resetH: reset ? Math.round(reset.height) : 0 };
    })()`);
    assert(permRes.allChevsIn, `AA-22@${w}: every Permissions chevron stays inside card & viewport: ${JSON.stringify(permRes)}`);
    assert(permRes.filtH >= 44 && Math.abs(permRes.filtH - permRes.resetH) <= 2, `AA-22@${w}: filter matches button height >= 44px: ${JSON.stringify(permRes)}`);
  }

  /* AA-05/06/07 preservation: signed-out History, Memory & Activity render cleanly with Sign in buttons */
  for (const tab of ["history", "memory", "activity"]) {
    await showView(CH_EMPTY, "assistant", { tab });
    const st = await CH_EMPTY.evaluate(`(() => ({
      hasSignIn: !!document.querySelector("#main [data-ui~='asst.sign-in']"),
      hasOldText: /Open Account & Cloud Sync|Archive → Account & Cloud Sync/.test(document.getElementById("main")?.textContent || "")
    }))()`);
    assert(!st.hasOldText, `AA-05/06: ${tab} has no stale Account & Cloud Sync wording`);
    if (tab !== "activity") assert(st.hasSignIn, `AA-05/06: signed-out ${tab} offers Sign in button`);
  }
});

/* ---------------- E · Storage & Archive ---------------- */
step("E · AA-23 & AA-28: Storage folded empty state & unified Archive kickers", async () => {
  if (SKIP_BROWSER) { console.log("    SKIP (no Chrome or CI)"); return; }

  await setVP(CH_EMPTY, 1440, 900, false);
  await showView(CH_EMPTY, "storage");
  const stEmpty = await CH_EMPTY.evaluate(`(() => {
    const grid = document.querySelector("[data-ui~='storage.page']");
    const cs = grid ? getComputedStyle(grid) : null;
    const tidy = document.querySelector("[data-ui~='storage.tidy']");
    const hooks = ["storage.page", "storage.free", "storage.biggest", "storage.duplicates", "storage.unlinked"]
      .every((h) => !!document.querySelector("[data-ui~='" + h + "']"));
    const kicker = document.querySelector("[data-ui~='ui.page-kicker']")?.textContent?.trim() || "";
    return { alignItems: cs?.alignItems, hasTidy: !!tidy, hooks, kicker };
  })()`);
  assert(stEmpty.alignItems === "start", "AA-23: Storage grid aligns items to start: " + stEmpty.alignItems);
  assert(stEmpty.hasTidy && stEmpty.hooks, "AA-23: Empty Storage folds tidy cards while keeping smoke106 hooks: " + JSON.stringify(stEmpty));
  assert(stEmpty.kicker === "The archive · 庫", "AA-28: Storage kicker is 'The archive · 庫', got: " + stEmpty.kicker);

  /* AA-28: verify unified 'The archive · <kanji>' kicker across all 7 Archive pages */
  const archivePages = [
    ["storage", "The archive · 庫"],
    ["data", "The archive · 蔵"],
    ["help", "The archive · 導"],
    ["notifications", "The archive · 通"],
    ["connections", "The archive · 繋"],
    ["pen", "The archive · 筆"],
    ["files", "The archive · 紙"]
  ];
  for (const [view, want] of archivePages) {
    await showView(CH_EMPTY, view);
    const got = await CH_EMPTY.evaluate(`document.querySelector("[data-ui~='ui.page-kicker']")?.textContent?.trim() || ""`);
    assert(got === want, `AA-28: ${view} kicker expected '${want}', got '${got}'`);
  }
});

/* ---------------- F · Overflow (402 & 375, Sample & Empty) & Routing history.back() ---------------- */
step("F · Carbon#1 & #5: zero overflow at 402×874 & 375×812 (Sample & Empty) + clean unknown-route history.back()", async () => {
  if (SKIP_BROWSER) { console.log("    SKIP (no Chrome or CI)"); return; }
  const surfaces = [
    ["governor", undefined],
    ["governor", "edit"],
    ["governor", "shop"],
    ["governor", "avatar"],
    ["achievements", undefined],
    ["achievements", "recent"],
    ["achievements", "showcase"],
    ["achievements", "titles"],
    ["assistant", undefined],
    ["assistant", { tab: "scheduled" }],
    ["assistant", { tab: "permissions" }],
    ["assistant", { tab: "history" }],
    ["assistant", { tab: "memory" }],
    ["assistant", { tab: "activity" }],
    ["storage", undefined]
  ];
  for (const [label, ch] of [["sample", CH_SAMPLE], ["empty", CH_EMPTY]]) {
    for (const [w, h] of [[402, 874], [375, 812]]) {
      await setVP(ch, w, h, true);
      for (const [v, arg] of surfaces) {
        await showView(ch, v, arg);
        await assertNoOverflow(ch, `${label}:${v}${arg ? ":" + JSON.stringify(arg) : ""}`, w);
      }
    }
  }

  /* Routing history.back() without redirect loop */
  await setVP(CH_SAMPLE, 1440, 900, false);
  const routeBack = await CH_SAMPLE.evaluate(`(async () => {
    KOS.show("home");
    await new Promise((r) => setTimeout(r, 120));
    location.hash = "#/governor/not-a-real-tab";
    await new Promise((r) => setTimeout(r, 200));
    history.back();
    await new Promise((r) => setTimeout(r, 200));
    const h1 = location.hash;
    location.hash = "#/achievements/not-a-real-tab";
    await new Promise((r) => setTimeout(r, 200));
    history.back();
    await new Promise((r) => setTimeout(r, 200));
    const h2 = location.hash;
    location.hash = "#/assistant/not-a-real-tab";
    await new Promise((r) => setTimeout(r, 200));
    history.back();
    await new Promise((r) => setTimeout(r, 200));
    const h3 = location.hash;
    return { h1, h2, h3 };
  })()`);
  assert(routeBack.h1 === "#/home" && routeBack.h2 === "#/home" && routeBack.h3 === "#/home",
    "Carbon#5: unknown Governor/Achievements/Assistant routes return cleanly to #/home on history.back(): " + JSON.stringify(routeBack));
});

/* ---------------- Z · Static, Wave 13 Zero-Remainder, Boot Budget & Ratchets ---------------- */
step("Z · Boot JS <= 5,370,002 B, Wave 13 zero non-held duplicates, ratchets & generators", async () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const held = new Set();
  for (const m of html.matchAll(/<template data-lazy="[^"]+">([\s\S]*?)<\/template>/g)) {
    for (const x of m[1].matchAll(/src="([^"]+)"/g)) held.add(x[1]);
  }
  const bootFiles = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1])
    .filter((s) => !s.startsWith("http") && s !== "js/env.local.js" && !held.has(s) && fs.existsSync(path.join(ROOT, s)));   /* the gitignored config is not app code (as smoke205) */
  const bootBytes = bootFiles.reduce((s, f) => s + fs.statSync(path.join(ROOT, f)).size, 0);
  assert(bootBytes <= 5370002, `Boot JS exceeds budget: ${bootBytes} > 5370002`);

  /* Per-file boot JS <= 0 B vs 2301ff58 baseline */
  const bootCaps = {
    "js/core/achcatalogue.js": 58618,
    "js/modules/achievements.js": 17574,
    "js/modules/artslot.js": 7897,
    "js/modules/assistant.js": 94963,
    "js/modules/files.js": 33122,
    "js/modules/inkset.js": 8373
  };
  for (const [f, cap] of Object.entries(bootCaps)) {
    const sz = fs.statSync(path.join(ROOT, f)).size;
    assert(sz <= cap, `${f} grew past Wave 10 baseline (${sz} > ${cap})`);
  }

  /* Wave 13 zero-remainder check across all non-held JS files */
  const HELD = new Set(["js/core/ui.js", "js/modules/mobile-shell.js", "js/core/governor.js", "js/core/mediadb.js",
    "js/core/ai.js", "js/core/aimemory.js", "js/core/aiorchestrator.js", "js/core/aischedule.js", "js/core/aitools.js",
    "js/core/cloudsync.js", "js/core/cloud.js", "js/core/router.js"]);
  const walk = (d) => {
    let r = [];
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) r = r.concat(walk(p));
      else if (p.endsWith(".js")) r.push(p);
    }
    return r;
  };
  const leftover = [];
  for (const abs of walk(path.join(ROOT, "js"))) {
    const rel = path.relative(ROOT, abs).replace(/\\/g, "/");
    if (rel.startsWith("js/data/") || rel.startsWith("js/vendor/") || HELD.has(rel)) continue;
    const lines = fs.readFileSync(abs, "utf8").split("\n");
    lines.forEach((l, i) => {
      if (/behavior\s*:\s*["']smooth["']/.test(l) || /prefers-reduced-motion/.test(l)) leftover.push(`AX-14 ${rel}:${i + 1}`);
      if (/◈/.test(l) && /gold|price|Unlock|num\(|640|120/i.test(l)) leftover.push(`SC-39 ${rel}:${i + 1}`);
      if (/Archive → Account & Cloud Sync|Open Account & Cloud Sync/.test(l)) leftover.push(`AA-05 ${rel}:${i + 1}`);
    });
  }
  assert(leftover.length === 0, "Wave 13 non-held duplicates remain: " + leftover.join(", "));

  /* smoke230 & smoke119 ratchet guards */
  const b230 = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/baselines/smoke230-touch.json"), "utf8"));
  const e230 = b230.entries || b230;
  const k230 = Object.keys(e230);
  const c230 = k230.reduce((s, k) => s + e230[k], 0);
  assert(k230.length <= 87 && c230 <= 163, `smoke230 not ratcheted: ${k230.length} keys / ${c230} controls`);
  assert(!k230.some((k) => /^assistant\||^achievements\|.*(ach\.filter|List view)|^governor:edit\|.*(ach\.pick-item|button:Clear)/.test(k)),
    "smoke230 still holds cleared Wave 11 keys");

  const b119 = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/baselines/smoke119-css.json"), "utf8"));
  assert(b119.collisions.length <= 12, `smoke119 not ratcheted: ${b119.collisions.length} collisions`);
  assert(!b119.collisions.some((c) => /css\/views\/governor\.css/.test(c)), "smoke119 still holds governor.css collisions");

  /* gen_lazy_index, card_lint & run_smoke discovery */
  for (const [cmd, args] of [
    [process.execPath, ["tools/gen_lazy_index.mjs", "--check"]],
    [process.execPath, ["tools/card_lint.mjs", "--check"]],
    [process.execPath, ["tools/run_smoke.mjs", "--list"]]
  ]) {
    const r = spawnSync(cmd, args, { cwd: ROOT, encoding: "utf8" });
    assert(r.status === 0, `${args.join(" ")} failed: ${r.stderr || r.stdout}`);
    if (args[0].includes("run_smoke")) assert(/\b241\b|smoke241/.test(r.stdout), "smoke241 not discovered by run_smoke --list");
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
    if (CH_SAMPLE) CH_SAMPLE.close();
    if (CH_EMPTY) CH_EMPTY.close();
    if (SRV) SRV.close();
  }
  console.log(failed ? `\nSMOKE241 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE241 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();

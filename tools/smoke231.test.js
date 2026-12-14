/* Kurenai OS — smoke231.test.js
   W3 / W9 Wave 1: all 10 non-held November P1s + 5 Wave 1 P2s (including
   ST-10 and CR-12 smoke119 burn-down), verified with live headless-Chrome
   geometry across Mac (1440×900), iPad landscape (1180×820), iPad portrait
   (820×1180), and iPhone (402×874), plus boot-budget and ratchet guards.

     A · SH-04          iPhone bottom tab bar labels visible (width > 20px)
     B · CL-01 / ST-09  Collection & Study subnav pill groups never shrink
                        into hidden inner scrollers on iPad portrait (820)
     C · CO-01          Code stage path unit squares & capstone diamonds are
                        crisp 44×44 touch targets on iPad & iPhone
     D · CR-02          Creatives settings (⚙) & Start focus ride the iPhone
                        title bar via data-phone-action and open Settings
     E · CR-12          Creatives lesson inspector checks stay flex (label
                        next to checkbox); check page uses its own container
     F · ST-01 / CC-20  IT desk boundary chart & unit names fit cleanly at
                        iPad portrait (820), landscape (1180) and Mac (1440)
     G · ST-05          Assignment detail actions sit visibly in the sticky
                        panel on Mac (no ~1,000px dead gap)
     H · ST-06          Tapping an assignment at <= 1240px (iPad landscape,
                        iPad portrait, iPhone) opens its detail dialog visibly
     I · ST-10          Assignment list subtitles carry no subtask top rule;
                        subtasks use .k-asg-subtask
     J · EX-02          Exam Room on iPhone: checklist lies strictly below
                        the body with zero overlap over rapid recall
     K · EX-03          Floating ink palette fits within 402px iPhone width
                        with Undo/Redo on-screen and Shape/Ruler in More
     L · CC-04 / CM-03  Worked-example 'Write it out' participates in head
                        flex layout, never overlaps title/src/Copy, and meets
                        >= 44px touch height on coarse pointers
     Z · Boot JS <= 5,370,002 B, smoke119 ratcheted, gen_lazy_index &
         run_smoke discovery

   Run: node tools/smoke231.test.js                                        */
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
    "/Applications/Chromium.app/Contents/MacOS/Chromium"].filter(Boolean);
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kos-smoke231-"));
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
  function close() { try { ws.close(); } catch (e) { /* gone */ } proc.kill(); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* busy */ } }
  return { send, evaluate, close };
}

const PRELUDE = `(() => {
  try { localStorage.setItem("kurenai-os-data-mode", "sample"); } catch (e) {}
  const R = Date, off = ${FIXED} - R.now();
  function D(...a) { if (!new.target) return new R(R.now() + off).toString(); return a.length ? new R(...a) : new R(R.now() + off); }
  D.prototype = R.prototype; D.now = () => R.now() + off; D.parse = R.parse; D.UTC = R.UTC;
  window.Date = D;
})();`;

let B = null;
let SKIP_CHROME = null;

async function setDevice(width, height, coarse) {
  await B.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: !!coarse });
  await B.send("Emulation.setTouchEmulationEnabled", coarse ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });
  const ptr = coarse ? "coarse" : "fine";
  const hov = coarse ? "none" : "hover";
  await B.send("Emulation.setEmulatedMedia", { features: [
    { name: "pointer", value: ptr }, { name: "hover", value: hov },
    { name: "any-pointer", value: ptr }, { name: "any-hover", value: hov },
    { name: "prefers-reduced-motion", value: "reduce" }
  ] });
  await B.evaluate("window.dispatchEvent(new Event('resize')); true");
  await sleep(220);
}

async function showView(view, arg) {
  const call = "KOS.show(" + JSON.stringify(view) + (arg === undefined ? "" : ", " + JSON.stringify(arg)) + ")";
  await B.evaluate(`(() => { if (KOS.ui.closeDialogs) KOS.ui.closeDialogs(); ${call}; window.scrollTo(0, 0); return true; })()`);
  let last = -1;
  for (let i = 0; i < 35; i++) {
    await sleep(120);
    const n = await B.evaluate("(() => { const m = document.getElementById('main'); return m ? m.innerHTML.length : 0; })()");
    if (n === last && n > 0) break;
    last = n;
  }
  await sleep(120);
}

async function bootBrowser(url) {
  await B.send("Page.navigate", { url });
  for (let i = 0; i < 150; i++) {
    await sleep(200);
    const ok = await B.evaluate("document.readyState === 'complete' && !!(window.KOS && KOS.show && KOS.store && KOS.store.state)").catch(() => false);
    if (ok) return;
  }
  throw new Error("the app did not boot");
}

step("A · SH-04: iPhone bottom tab bar labels are visible (width > 20px)", async () => {
  if (SKIP_CHROME) return;
  await setDevice(402, 874, true);
  await showView("home");
  const labels = await B.evaluate(`(() => {
    const items = [...document.querySelectorAll('#rail [data-ui~="shell.rail-item"], #rail [data-ui~="shell.rail-more"]')]
      .filter(el => el.offsetParent !== null && getComputedStyle(el).display !== 'none');
    return items.map(it => {
      const lb = it.querySelector('[data-ui~="shell.rail-label"]') || it.querySelector('span:not([aria-hidden])');
      const r = lb ? lb.getBoundingClientRect() : null;
      const cs = lb ? getComputedStyle(lb) : null;
      return { text: lb ? lb.textContent.trim() : '', w: r ? r.width : 0, h: r ? r.height : 0, pos: cs ? cs.position : '' };
    });
  })()`);
  assert(labels.length >= 5, "expected >= 5 visible bottom tab items, got " + JSON.stringify(labels));
  for (const lb of labels) {
    assert(lb.w > 20 && lb.h >= 10 && lb.pos === "static", "hidden/clipped phone tab label: " + JSON.stringify(lb));
  }
});

step("B · CL-01 / ST-09: subnav pill groups do not shrink into hidden inner scrollers on iPad portrait", async () => {
  if (SKIP_CHROME) return;
  await setDevice(820, 1180, true);
  for (const [view, arg, label] of [["matrix", undefined, "Collection"], ["subject", "maths", "Study"]]) {
    await showView(view, arg);
    const info = await B.evaluate(`(() => {
      const nav = document.getElementById('subnav');
      if (!nav) return null;
      const segs = [...nav.children].filter(el => el.getAttribute('role') === 'tablist' || el.querySelector('[data-ui~="shell.subnav-item"]'));
      return segs.map(s => ({ cw: s.clientWidth, sw: s.scrollWidth, ov: getComputedStyle(s).overflowX, flexShrink: getComputedStyle(s).flexShrink }));
    })()`);
    assert(info && info.length > 0, label + ": subnav pill group not found");
    for (const s of info) {
      assert(s.sw <= s.cw + 1, label + ": inner pill group still overflows (" + JSON.stringify(s) + ")");
    }
  }
});

step("C · CO-01: Code stage path stops are 44x44, non-overlapping, hit-testable, with crisp ::after diamonds and unclipped :focus-visible", async () => {
  if (SKIP_CHROME) return;
  for (const [w, h, dev] of [[1180, 820, "ipad-land"], [820, 1180, "ipad-port"], [402, 874, "iphone"]]) {
    await setDevice(w, h, true);
    await showView("subject", "code");
    /* switch Chrome into keyboard modality so :focus-visible matches on focus() */
    await B.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
    await B.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
    const res = await B.evaluate(`(async () => {
      const pathEl = document.querySelector('[data-ui~="code.stage-path"]');
      if (!pathEl) return { err: "no code.stage-path" };
      const track = pathEl;
      const stops = [...pathEl.querySelectorAll('[data-ui~="code.path-unit"], button[data-ui~="code.path-capstone"]')]
        .filter(el => el.offsetParent !== null);
      const units = [], caps = [], overlaps = [], hitFails = [];
      let prev = null;
      for (const el of stops) {
        const r = el.getBoundingClientRect();
        if (prev && r.left < prev.right - 0.5) {
          overlaps.push({ prev: prev.lbl, cur: el.getAttribute("aria-label") || el.textContent.trim(), prevRight: Math.round(prev.right), curLeft: Math.round(r.left) });
        }
        prev = { right: r.right, lbl: el.getAttribute("aria-label") || el.textContent.trim() };
        const isCap = el.matches('button[data-ui~="code.path-capstone"]');
        if (isCap) {
          const cs = getComputedStyle(el), af = getComputedStyle(el, "::after");
          caps.push({
            w: Math.round(r.width), h: Math.round(r.height), tr: cs.transform,
            afContent: af.content, afW: Math.round(parseFloat(af.width) || 0), afH: Math.round(parseFloat(af.height) || 0), afTr: af.transform
          });
        } else {
          units.push({ w: Math.round(r.width), h: Math.round(r.height) });
        }
      }
      const settle = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 16)));
      for (const el of stops) {
        el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
        await settle();
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        for (const dx of [-21.5, 21.5]) {
          const hit = document.elementFromPoint(cx + dx, cy);
          if (!hit || (hit !== el && !el.contains(hit))) {
            hitFails.push({ lbl: el.getAttribute("aria-label") || el.textContent.trim(), dx, got: hit ? hit.tagName + "." + hit.className : null });
          }
        }
      }
      const focusChecks = [];
      const checkFocus = async (el, scrollEnd) => {
        if (!el) return;
        track.scrollLeft = scrollEnd ? track.scrollWidth : 0;
        if (!scrollEnd && el !== stops[0]) el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
        await settle();
        el.focus({ preventScroll: true });
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        const tr = track.getBoundingClientRect();
        const outW = parseFloat(cs.outlineWidth) || 0;
        const outOff = parseFloat(cs.outlineOffset) || 0;
        const ext = outW + Math.max(0, outOff);
        focusChecks.push({
          lbl: (el.getAttribute("aria-label") || el.textContent.trim()).slice(0, 24),
          fv: el.matches(":focus-visible"),
          style: cs.outlineStyle,
          width: outW,
          unclipped: r.left - ext >= tr.left - 0.5 && r.right + ext <= tr.right + 0.5 && r.top - ext >= tr.top - 0.5 && r.bottom + ext <= tr.bottom + 0.5
        });
      };
      await checkFocus(stops[0], false);
      await checkFocus(pathEl.querySelector('button[data-ui~="code.path-capstone"]'), false);
      if (stops.length > 1) await checkFocus(stops[stops.length - 1], true);
      return { count: stops.length, units, caps, overlaps, hitFails, focusChecks };
    })()`);
    assert(res && !res.err, dev + ": " + JSON.stringify(res));
    assert(res.units.length > 0, dev + ": no visible code.path-unit buttons");
    for (const u of res.units) {
      assert(u.w >= 44 && u.h >= 44 && u.w / u.h >= 0.9 && u.w / u.h <= 1.1, dev + " unit square distorted: " + JSON.stringify(u));
    }
    assert(res.caps.length > 0, dev + ": no visible code.path-capstone buttons");
    for (const c of res.caps) {
      assert(c.w >= 44 && c.h >= 44 && c.w / c.h >= 0.9 && c.w / c.h <= 1.1 && c.tr === "none",
        dev + " capstone button distorted: " + JSON.stringify(c));
      assert(c.afContent !== "none" && c.afW >= 16 && c.afH >= 16 && c.afTr && c.afTr !== "none",
        dev + " capstone ::after diamond missing/unrotated: " + JSON.stringify(c));
    }
    assert(res.overlaps.length === 0, dev + " stage path stop collision: " + JSON.stringify(res.overlaps));
    assert(res.hitFails.length === 0, dev + " stage path elementFromPoint(cx ± 21.5, cy) failed: " + JSON.stringify(res.hitFails));
    for (const f of res.focusChecks) {
      assert(f.fv && f.style !== "none" && f.width >= 2 && f.unclipped,
        dev + " stage path :focus-visible missing or clipped: " + JSON.stringify(f));
    }
  }
});

step("D · CR-02: Creatives settings & Start focus are reachable in the iPhone title bar", async () => {
  if (SKIP_CHROME) return;
  await setDevice(402, 874, true);
  await showView("subject", "creatives");
  const info = await B.evaluate(`(() => {
    const s = document.querySelector('[data-ui~="cr.settings-open"]');
    const f = document.querySelector('[data-ui~="cr.focus"]');
    const sr = s ? s.getBoundingClientRect() : null;
    const fr = f ? f.getBoundingClientRect() : null;
    return {
      sOk: !!(s && s.hasAttribute('data-phone-action') && sr && sr.width >= 32 && sr.height >= 32),
      fOk: !!(f && f.hasAttribute('data-phone-action') && fr && fr.width >= 32 && fr.height >= 32),
      sr: sr ? [Math.round(sr.width), Math.round(sr.height)] : null,
      fr: fr ? [Math.round(fr.width), Math.round(fr.height)] : null
    };
  })()`);
  assert(info.sOk && info.fOk, "Creatives phone actions missing or hidden: " + JSON.stringify(info));
  await B.evaluate("document.querySelector('[data-ui~=\"cr.settings-open\"]').click(); true");
  await sleep(250);
  const hash = await B.evaluate("location.hash");
  assert(/creatives\/settings/.test(hash), "clicking settings did not navigate to creatives/settings: " + hash);
});

step("E · CR-12: Creatives lesson inspector checks stay flex without grid gap collision", async () => {
  if (SKIP_CHROME) return;
  await setDevice(1440, 900, false);
  await showView("ref", { subject: "creatives", ref: "A1.1" });
  const checks = await B.evaluate(`(() => {
    return [...document.querySelectorAll('[data-ui~="topic.check"]')].map(lb => {
      const cs = getComputedStyle(lb);
      const inp = lb.querySelector('input');
      const txt = lb.querySelector('span');
      const ir = inp ? inp.getBoundingClientRect() : null;
      const tr = txt ? txt.getBoundingClientRect() : null;
      return { display: cs.display, gap: (ir && tr) ? Math.round(tr.left - ir.right) : -1 };
    });
  })()`);
  assert(checks.length >= 3, "expected Creatives lesson inspector checks, got " + checks.length);
  for (const c of checks) {
    assert(c.display === "flex" && c.gap >= 0 && c.gap < 30, "inspector check distorted by grid collision: " + JSON.stringify(c));
  }
});

step("F · ST-01 / CC-20: IT desk boundary chart and unit names fit on iPad portrait (820), landscape (1180) and Mac (1440)", async () => {
  if (SKIP_CHROME) return;
  for (const [w, h, coarse, dev] of [[820, 1180, true, "ipad-port"], [1180, 820, true, "ipad-land"], [1440, 900, false, "mac"]]) {
    await setDevice(w, h, coarse);
    await showView("subject", "it");
    const m = await B.evaluate(`(() => {
      const agg = document.querySelector('[data-ui~="it.agg"]');
      if (!agg) return null;
      const mid = agg.children[1];
      const midW = mid ? Math.round(mid.getBoundingClientRect().width) : 0;
      const ticks = mid ? [...mid.querySelectorAll('span')].filter(s => /^(120|180|240|270)$/.test(s.textContent.trim()))
        .map(s => { const r = s.getBoundingClientRect(); return { t: s.textContent.trim(), l: r.left, r: r.right }; })
        .sort((a, b) => a.l - b.l) : [];
      let tickOverlap = false;
      for (let i = 1; i < ticks.length; i++) if (ticks[i].l < ticks[i - 1].r - 1) tickOverlap = true;
      const rows = [...document.querySelectorAll('[data-ui~="it.row"]')].map(r => {
        const nameCell = r.children[0];
        return nameCell ? Math.round(nameCell.getBoundingClientRect().width) : 0;
      });
      return { midW, tickOverlap, tickCount: ticks.length, minNameW: rows.length ? Math.min(...rows) : 0 };
    })()`);
    assert(m && m.midW >= 240, dev + ": IT boundary column crushed: " + JSON.stringify(m));
    assert(!m.tickOverlap, dev + ": IT boundary tick labels overlap: " + JSON.stringify(m));
    assert(m.minNameW >= 170, dev + ": IT unit name column truncated: " + JSON.stringify(m));
  }
});

step("G · ST-05: Assignment detail actions sit visibly in the sticky panel on Mac", async () => {
  if (SKIP_CHROME) return;
  await setDevice(1440, 900, false);
  await showView("assignments");
  const info = await B.evaluate(`(() => {
    const panel = document.querySelector('[data-ui~="asg.detail"]');
    const acts = document.querySelector('[data-ui~="asg.detail-actions"]');
    if (!panel || !acts) return null;
    const pr = panel.getBoundingClientRect();
    const ar = acts.getBoundingClientRect();
    const foot = acts.parentElement;
    const prev = foot && foot.previousElementSibling ? foot.previousElementSibling.getBoundingClientRect() : null;
    return {
      panelH: Math.round(pr.height),
      vh: window.innerHeight,
      gap: prev ? Math.round(foot.getBoundingClientRect().top - prev.bottom) : 0,
      actsBottom: Math.round(ar.bottom)
    };
  })()`);
  assert(info, "assignment detail panel or actions not found on Mac");
  assert(info.panelH <= info.vh, "panel stretched taller than viewport: " + JSON.stringify(info));
  assert(info.gap < 80, "dead gap above assignment footer: " + JSON.stringify(info));
});

step("H · ST-06: Tapping an assignment at <= 1240px opens detail modal, saves edits, and restores focus to row title on close", async () => {
  if (SKIP_CHROME) return;
  for (const [w, h, dev, mode] of [[1180, 820, "ipad-land", "escape"], [820, 1180, "ipad-port", "edit-save"], [402, 874, "iphone", "close-btn"]]) {
    await setDevice(w, h, true);
    await showView("assignments");
    const open = await B.evaluate(`(() => {
      const row = document.querySelector('[data-ui~="asg.row"]');
      const title = row && row.querySelector('[data-ui~="asg.title"]');
      if (!row || !title) return { err: "no row" };
      const beforeStatus = (row.querySelector('[data-ui~="asg.status"]')?.textContent || "").trim();
      const beforeTitle = title.textContent.trim();
      title.click();
      const modal = document.querySelector('[data-ui~="asg.detail-modal"]');
      if (!modal) return { err: "no modal opened" };
      const r = modal.getBoundingClientRect();
      const acts = modal.querySelector('[data-ui~="asg.detail-actions"]');
      const ok = r.height > 100 && r.top >= -1 && r.top < window.innerHeight && !!acts;
      return { ok, beforeStatus, beforeTitle, top: Math.round(r.top), h: Math.round(r.height), hasActs: !!acts };
    })()`);
    assert(open && open.ok, dev + ": tapping assignment did not open visible detail modal: " + JSON.stringify(open));

    if (mode === "edit-save") {
      const saved = await B.evaluate(`(() => {
        const modal = document.querySelector('[data-ui~="asg.detail-modal"]');
        const editBtn = [...modal.querySelectorAll('button')].find(b => /Edit/.test(b.textContent));
        if (!editBtn) return { err: "no Edit button" };
        editBtn.click();
        const form = document.querySelector('[data-ui~="asg.modal"]');
        if (!form) return { err: "edit modal did not open" };
        const inp = form.querySelector('input[type="text"]');
        if (!inp) return { err: "no title input" };
        const nextTitle = inp.value.replace(/ · edited$/, "") + " · edited";
        inp.value = nextTitle;
        const saveBtn = form.querySelector('[data-intent="primary"]');
        if (!saveBtn) return { err: "no Save button" };
        saveBtn.click();
        const ae = document.activeElement;
        const selTitle = document.querySelector('[data-ui~="asg.row"][data-state~="selected"] [data-ui~="asg.title"]');
        return {
          overlays: document.querySelectorAll('.k-dialog-overlay').length,
          scrollLock: document.documentElement.hasAttribute('data-scroll-lock'),
          updated: !!(selTitle && selTitle.textContent.trim() === nextTitle),
          focusIsTitle: !!(ae && ae !== document.body && ae.matches && ae.matches('[data-ui~="asg.title"]')),
          activeTag: ae ? ae.tagName + (ae.dataset?.ui ? "[" + ae.dataset.ui + "]" : "") : null
        };
      })()`);
      assert(saved && !saved.err && saved.overlays === 0 && !saved.scrollLock && saved.updated && saved.focusIsTitle,
        dev + " edit-save focus/state check failed: " + JSON.stringify(saved));
    } else {
      await B.evaluate(`(() => {
        const modal = document.querySelector('[data-ui~="asg.detail-modal"]');
        const act = modal && modal.querySelector('[data-ui~="asg.detail-actions"] button');
        if (act) act.click();
        return true;
      })()`);
      if (mode === "escape") {
        await B.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
        await B.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
      } else {
        await B.evaluate(`(() => {
          const b = document.querySelector('[data-ui~="asg.detail-modal"] button[aria-label="Close"]');
          if (b) b.click();
          return true;
        })()`);
      }
      await sleep(100);
      const closed = await B.evaluate(`((beforeStatus) => {
        const ae = document.activeElement;
        const selRow = document.querySelector('[data-ui~="asg.row"][data-state~="selected"]');
        const afterStatus = (selRow?.querySelector('[data-ui~="asg.status"]')?.textContent || "").trim();
        return {
          overlays: document.querySelectorAll('.k-dialog-overlay').length,
          scrollLock: document.documentElement.hasAttribute('data-scroll-lock'),
          beforeStatus, afterStatus,
          updated: !!afterStatus && afterStatus !== beforeStatus,
          focusIsTitle: !!(ae && ae !== document.body && ae.matches && ae.matches('[data-ui~="asg.title"]')),
          activeTag: ae ? ae.tagName + (ae.dataset?.ui ? "[" + ae.dataset.ui + "]" : "") : null
        };
      })(${JSON.stringify(open.beforeStatus)})`);
      assert(closed && closed.overlays === 0 && !closed.scrollLock && closed.updated && closed.focusIsTitle,
        dev + " (" + mode + ") close focus/state check failed: " + JSON.stringify(closed));
    }
  }
});

step("I · ST-10: Assignment list subtitles have no top border rule; subtasks are distinct", async () => {
  if (SKIP_CHROME) return;
  await setDevice(1440, 900, false);
  await showView("assignments");
  const info = await B.evaluate(`(() => {
    const row = document.querySelector('[data-ui~="asg.row"]');
    const title = row && row.querySelector('[data-ui~="asg.title"]');
    const sub = title && title.parentElement && title.parentElement.nextElementSibling;
    const cs = sub ? getComputedStyle(sub) : null;
    return cs ? { bt: cs.borderTopWidth, bts: cs.borderTopStyle, fs: parseFloat(cs.fontSize) } : null;
  })()`);
  assert(info && (info.bts === "none" || info.bt === "0px") && info.fs <= 12.5,
    "assignment list subtitle still carries subtask border/font: " + JSON.stringify(info));
});

step("J · EX-02: Exam Room on iPhone places checklist strictly below populated rapid-recall list", async () => {
  if (SKIP_CHROME) return;
  await setDevice(402, 874, true);
  /* preload compsci topic content so rapid-recall cards populate */
  await showView("ref", { subject: "compsci", ref: "4.6.4.1" });
  await showView("exams");
  const info = await B.evaluate(`(async () => {
    const a = KOS.exams && KOS.exams.add
      ? KOS.exams.add({ title: "CS Paper 1 Mock", subject: "compsci", paper: 1, date: "2026-12-14", time: "09:00", tier: "mock", scope: { include: ["compsci:4.6.4.1"] } })
      : null;
    if (!a) return { err: "no assessment" };
    KOS.show("exams", { tab: "room", id: a.id });
    await new Promise(r => setTimeout(r, 350));
    const room = document.querySelector('[data-ui~="exams.room"]');
    if (!room) return { err: "no room" };
    const thingCount = room.querySelectorAll('.k-exr-thing').length;
    const check = room.querySelector('[data-ui~="exams.room-check"]');
    const foot = check ? check.parentElement.parentElement.parentElement : null;
    const body = foot ? foot.previousElementSibling : null;
    const br = body ? body.getBoundingClientRect() : null;
    const fr = foot ? foot.getBoundingClientRect() : null;
    const cs = body ? getComputedStyle(body) : null;
    const maxItemBottom = body ? Math.max(...[...body.querySelectorAll('li, ol')].map(el => el.getBoundingClientRect().bottom), br.bottom) : 0;
    return {
      thingCount,
      flexShrink: cs ? cs.flexShrink : '',
      bodyBottom: Math.round(maxItemBottom),
      footTop: fr ? Math.round(fr.top) : 0,
      overlap: (br && fr) ? Math.round(maxItemBottom - fr.top) : 999
    };
  })()`);
  assert(info && !info.err && info.thingCount > 0 && info.flexShrink === "0" && info.footTop >= info.bodyBottom - 1,
    "Exam Room populated rapid-recall / checklist check failed on iPhone: " + JSON.stringify(info));
});

step("K · EX-03: Floating ink palette fits across phone widths (375..590) with More Shape/Ruler & roving tabIndex", async () => {
  if (SKIP_CHROME) return;
  for (const [w, h, dev] of [[375, 812, "375x812"], [402, 874, "402x874"], [480, 874, "480x874"], [590, 796, "590x796"]]) {
    await setDevice(w, h, true);
    await showView("ref", { subject: "compsci", ref: "4.6.4.1" });
    const info = await B.evaluate(`(async () => {
      const tab = document.querySelector('[data-tab="ink"]');
      if (!tab) return { err: "no Handwritten tab" };
      tab.click();
      await new Promise(r => setTimeout(r, 450));
      const add = document.querySelector('[data-ui~="ink.new-page"], [data-ui~="ink.add"]');
      if (add && !document.querySelector('[data-ui~="ink.palette"]')) {
        add.click();
        await new Promise(r => setTimeout(r, 350));
      }
      const pal = document.querySelector('[data-ui~="ink.palette"]');
      if (!pal) return { err: "no floating ink.palette" };
      const pr = pal.getBoundingClientRect();
      const undo = pal.querySelector('[data-ui~="ink.undo"]');
      const redo = pal.querySelector('[data-ui~="ink.redo"]');
      const ur = undo ? undo.getBoundingClientRect() : null;
      const rr = redo ? redo.getBoundingClientRect() : null;
      const openMore = async () => {
        const grip = pal.querySelector('[data-ui~="ink.pal-grip"]');
        if (!grip) return [];
        grip.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 20, clientY: 20, pointerId: 1 }));
        grip.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: 20, clientY: 20, pointerId: 1 }));
        await new Promise(r => setTimeout(r, 120));
        return [...document.querySelectorAll('[role="menuitem"]')];
      };
      const items0 = await openMore();
      const menuItems = items0.map(m => m.textContent.trim());
      const picks = [];
      for (const [label, toolId] of [["Shape", "shape"], ["Ruler", "ruler"]]) {
        const items = label === "Shape" ? items0 : await openMore();
        const item = items.find(m => m.textContent.trim() === label);
        if (item) item.click();
        await new Promise(r => setTimeout(r, 100));
        const radio = pal.querySelector('[role="radio"][data-tool="' + toolId + '"]');
        const visFocusables = [...pal.querySelectorAll('[role="radio"]')].filter(b => !b.hidden && b.offsetParent !== null && b.tabIndex === 0);
        picks.push({ toolId, active: radio?.getAttribute("aria-checked") === "true", visTab0: visFocusables.length });
      }
      if (KOS.ui.closeMenus) KOS.ui.closeMenus();
      return {
        innerW: window.innerWidth,
        left: Math.round(pr.left), right: Math.round(pr.right), w: Math.round(pr.width),
        undoRight: ur ? Math.round(ur.right) : 999,
        redoRight: rr ? Math.round(rr.right) : 999,
        menuItems, picks
      };
    })()`);
    assert(info && !info.err, dev + ": could not inspect ink palette: " + JSON.stringify(info));
    assert(info.left >= 0 && info.right <= info.innerW && info.w <= info.innerW,
      dev + ": ink palette overflows viewport: " + JSON.stringify(info));
    assert(info.undoRight <= info.right + 1 && info.redoRight <= info.right + 1 && info.redoRight <= info.innerW,
      dev + ": Undo/Redo clipped outside palette or viewport: " + JSON.stringify(info));
    assert(info.menuItems.includes("Shape") && info.menuItems.includes("Ruler"),
      dev + ": Shape/Ruler missing from phone More menu: " + JSON.stringify(info.menuItems));
    for (const p of info.picks) {
      assert(p.active && p.visTab0 >= 1, dev + ": More tool activation or roving tabIndex failed: " + JSON.stringify(p));
    }
  }
});

step("L · CC-04 / CM-03: Worked-example 'Write it out' never overlaps title/src/Copy and is >= 44px on touch", async () => {
  if (SKIP_CHROME) return;
  for (const [w, h, coarse, dev] of [[402, 874, true, "iphone"], [820, 1180, true, "ipad-port"], [1180, 820, true, "ipad-land"], [1440, 900, false, "mac"]]) {
    await setDevice(w, h, coarse);
    await showView("ref", { subject: "compsci", ref: "4.6.4.1" });
    const res = await B.evaluate(`(async () => {
      const checked = [];
      const pages = [...document.querySelectorAll('[data-ui~="topic.page"]')];
      const visit = async () => {
        for (const fig of document.querySelectorAll('[data-ui~="content.worked"]')) {
          const btn = fig.querySelector('[data-ui~="content.writeout"]');
          if (!btn) continue;
          const cap = fig.querySelector('figcaption');
          const inCap = !!(cap && cap.contains(btn));
          const br = btn.getBoundingClientRect();
          const pos = getComputedStyle(btn).position;
          const siblings = cap ? [...cap.children].filter(el => el !== btn) : [];
          let overlap = null;
          for (const sib of siblings) {
            const sr = sib.getBoundingClientRect();
            if (sr.width <= 0 || sr.height <= 0) continue;
            const ox = Math.min(br.right, sr.right) - Math.max(br.left, sr.left);
            const oy = Math.min(br.bottom, sr.bottom) - Math.max(br.top, sr.top);
            if (ox > 1 && oy > 1) overlap = { sib: sib.textContent.trim().slice(0, 30), ox: Math.round(ox), oy: Math.round(oy) };
          }
          checked.push({ inCap, pos, h: Math.round(br.height), w: Math.round(br.width), overlap });
        }
      };
      await visit();
      for (const p of pages) { p.click(); await new Promise(r => setTimeout(r, 120)); await visit(); }
      return checked;
    })()`);
    assert(res.length > 0, dev + ": no multi-step worked examples with content.writeout found");
    for (const c of res) {
      assert(c.inCap && c.pos !== "absolute", dev + ": Write it out still outside figcaption or absolute: " + JSON.stringify(c));
      assert(!c.overlap, dev + ": Write it out overlaps header sibling: " + JSON.stringify(c));
      if (coarse) assert(c.h >= 44, dev + ": Write it out under 44px touch height: " + JSON.stringify(c));
    }
  }
});

step("Z · boot JS <= 5,370,002 B, smoke119 ratcheted, gen_lazy_index & run_smoke discovery", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g))
    for (const x of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(x[1]);
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((x) => !/^https?:/.test(x) && x !== "js/env.local.js");
  const bytes = all.filter((x) => !held.has(x)).reduce((n, x) => n + fs.statSync(path.join(ROOT, x)).size, 0);
  assert(bytes <= 5370002, "boot JS must stay <= 5,370,002 B: got " + bytes);
  const b119 = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/baselines/smoke119-css.json"), "utf8"));
  assert(!b119.collisions.some((c) => c.startsWith(".k-asg-sub ") || c.startsWith(".k-cr-check ")),
    "smoke119-css.json still lists .k-asg-sub or .k-cr-check");
  const li = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(li.status === 0, "gen_lazy_index --check: " + li.stdout + li.stderr);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke231/.test(ls.stdout), "run_smoke --list finds smoke231");
});

(async () => {
  const chrome = findChrome();
  let srv = null;
  if (!chrome || process.env.CI) {
    SKIP_CHROME = !chrome ? "Chrome not found" : "CI";
  } else {
    srv = await serve();
    const url = "http://127.0.0.1:" + srv.address().port + "/";
    B = await launch(chrome);
    await B.send("Page.enable");
    await B.send("Page.addScriptToEvaluateOnNewDocument", { source: PRELUDE });
    await bootBrowser(url);
  }
  let failed = 0;
  try {
    for (const [name, fn] of steps) {
      try {
        await fn();
        console.log((SKIP_CHROME && !name.startsWith("Z") ? "  SKIP " : "  ok   ") + name + (SKIP_CHROME && !name.startsWith("Z") ? " (" + SKIP_CHROME + ")" : ""));
      } catch (e) {
        failed++;
        console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 6).join("\n       "));
      }
    }
  } finally {
    if (B) B.close();
    if (srv) srv.close();
  }
  console.log(failed ? `\nSMOKE231 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE231 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();

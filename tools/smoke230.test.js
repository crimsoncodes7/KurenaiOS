/* Kurenai OS — smoke230.test.js
   Phase 3's shared foundation: the three shared helpers, and the touch
   gate W3 burns down (invariant 69), both measured in a real browser.

     A · the helpers: KOS.ui.scrollBehavior() follows prefers-reduced-motion
         (AX-14), KOS.ui.gold(n) is the one gold glyph (SC-39) and
         KOS.cloudui.openSignIn() is the one "sign in first" route (AA-05).
     B · the touch gate. With a coarse pointer and no hover, at the iPad
         (820×1180) and the iPhone (402×874), on every surface in
         tools/lib/view-surfaces.js (the Sample account, a fixed clock), each
         visible control is measured:
           small · its ACTUAL hit area is under 44×44. The probe hit-tests
                   the points 22px either side of the centre, so a ::before
                   hit extender counts and a neighbour's box does not. A
                   prose link, a control under a dialog and anything inside
                   [data-hit="dense"] (the documented 24px exception:
                   calendar chips, a chip's ✕) are not measured.
           shape · an icon-only control (two characters or fewer) is not
                   square: a round control that grew into an oval or bar
                   (CO-01's 28×44 stage squares, AA-14's day toggles).
         The baseline (tools/baselines/smoke230-touch.json) holds today's
         offenders by view|device|kind|control with a count. A key not in
         it, or a count above it, fails. It only goes DOWN:
           node tools/smoke230.test.js --lower   rewrites it with min(old, now)
         and never adds a key. Fix a page, run --lower, commit the smaller
         file. Controls are named by data-ui, else role and accessible name.

   It starts its own headless Chrome and static server (js/env.local.js is
   refused, so no cloud and never the real account). Without Chrome, or on
   CI (Linux fonts measure differently from the Mac the baseline came
   from), step B prints SKIP and passes; A still needs Chrome.

   Run: node tools/smoke230.test.js [--lower] [--views home,money]        */
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");
const { spawn, execFileSync } = require("child_process");
const SURFACES = require("./lib/view-surfaces");

const ROOT = path.join(__dirname, "..");
const BASE = path.join(ROOT, "tools/baselines/smoke230-touch.json");
const argv = process.argv.slice(2);
const LOWER = argv.includes("--lower");
const RECORD = argv.includes("--record-new"); /* first recording only: refuses if a baseline exists */
const VIEWS = (() => { const i = argv.indexOf("--views"); return i === -1 ? null : argv[i + 1].split(","); })();
const DEVICES = [{ name: "ipad", width: 820, height: 1180 }, { name: "iphone", width: 402, height: 874 }];
/* Monday 14 December 2026, 10:00 in London: the clock every run sees */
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

/* ---------- a static server for the checkout ---------- */
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml",
  ".woff2": "font/woff2", ".wasm": "application/wasm", ".webmanifest": "application/manifest+json", ".mp3": "audio/mpeg" };
function serve() {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split("?")[0]);
    if (p === "/") p = "/index.html";
    const f = path.normalize(path.join(ROOT, p));
    /* never the local configuration (cloud keys) and never outside the checkout */
    if (!f.startsWith(ROOT + path.sep) || /env\.local\.js$|\/\.git\//.test(f) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
      res.writeHead(404); res.end(); return;
    }
    res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise((r) => srv.listen(0, "127.0.0.1", () => r(srv)));
}

/* ---------- Chrome over the DevTools protocol ---------- */
async function launch(chromePath) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kos-smoke230-"));
  const proc = spawn(chromePath, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir,
    "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--hide-scrollbars", "--mute-audio", "about:blank"],
    { stdio: "ignore" });
  let port = null;
  for (let i = 0; i < 100 && !port; i++) {
    await sleep(100);
    try { port = +fs.readFileSync(path.join(dir, "DevToolsActivePort"), "utf8").split("\n")[0]; } catch (e) { /* not yet */ }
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

/* the Sample account, and a clock that starts at FIXED and runs */
const PRELUDE = `(() => {
  try { localStorage.setItem("kurenai-os-data-mode", "sample"); } catch (e) {}
  const R = Date, off = ${FIXED} - R.now();
  function D(...a) { if (!new.target) return new R(R.now() + off).toString(); return a.length ? new R(...a) : new R(R.now() + off); }
  D.prototype = R.prototype; D.now = () => R.now() + off; D.parse = R.parse; D.UTC = R.UTC;
  window.Date = D;
})();`;

let B = null;      /* the browser, shared by the steps */
let BASE_URL = null;
let SKIP_B = null;

async function boot(url) {
  await B.send("Page.navigate", { url });
  for (let i = 0; i < 150; i++) {
    await sleep(200);
    const ok = await B.evaluate("document.readyState === 'complete' && !!(window.KOS && KOS.show && KOS.store && KOS.store.state)").catch(() => false);
    if (ok) return;
  }
  throw new Error("the app did not boot");
}
/* show a view and wait until #main stops changing */
async function showView(view, arg) {
  const call = "KOS.show(" + JSON.stringify(view) + (arg === undefined ? "" : ", " + JSON.stringify(arg)) + ")";
  await B.evaluate(`(() => { if (KOS.ui.closeDialogs) KOS.ui.closeDialogs(); ${call}; window.scrollTo(0, 0); return true; })()`);
  let last = -1;
  for (let i = 0; i < 30; i++) {
    await sleep(120);
    const n = await B.evaluate("(() => { const m = document.getElementById('main'); return m ? m.innerHTML.length : 0; })()");
    if (n === last && n > 0) break;
    last = n;
  }
  await B.evaluate("(() => { if (KOS.ui.closeDialogs) KOS.ui.closeDialogs(); return true; })()");
}

/* the measurement, in the page: offenders as {key: count} */
const MEASURE = String.raw`(() => {
  const MIN = 44, out = {};
  const SEL = 'button, a[href], select, summary, textarea, input:not([type="hidden"]):not([type="range"]):not([type="file"]),' +
    '[role="button"], [role="tab"], [role="menuitem"], [role="switch"], [role="checkbox"], [role="radio"], [role="option"], [role="link"], [tabindex="0"]';
  const name = (el) => {
    if (el.dataset && el.dataset.ui) return "ui:" + el.dataset.ui;
    const role = el.getAttribute("role") || el.tagName.toLowerCase() + (el.type && el.tagName === "INPUT" ? "[" + el.type + "]" : "");
    let n = el.getAttribute("aria-label") || el.getAttribute("title") || (el.innerText || el.value || "").trim();
    n = n.replace(/\s+/g, " ").replace(/\d/g, "#").slice(0, 28);
    return role + ":" + (n || "(no name)");
  };
  const add = (k) => { out[k] = (out[k] || 0) + 1; };
  const inside = (host, x, y) => {
    if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return true; /* the screen edge is an endless target */
    const hit = document.elementFromPoint(x, y);
    return !!hit && (hit === host || host.contains(hit));
  };
  const seen = new Set();
  for (const el of document.querySelectorAll(SEL)) {
    if (el.closest('[data-hit="dense"], [hidden], [inert], [aria-hidden="true"], .sr-only')) continue;
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    let host = el;
    if (el.tagName === "INPUT" && /^(checkbox|radio)$/.test(el.type)) host = el.closest("label") || (el.id && document.querySelector('label[for="' + CSS.escape(el.id) + '"]')) || el;
    if (seen.has(host)) continue;
    seen.add(host);
    let r = host.getBoundingClientRect();
    if (r.width <= 2 || r.height <= 2) continue;
    /* a link inside a sentence is exempt (WCAG 2.5.8's inline exception) */
    if (host.tagName === "A" && getComputedStyle(host).display === "inline") {
      const p = host.parentElement;
      if (p && (p.innerText || "").trim().length > (host.innerText || "").trim().length + 8) continue;
    }
    const where = host.closest("#main") ? "page" : "shell";
    const id = where + "|" + name(host);
    const text = (host.innerText || "").replace(/\s/g, "");
    const iconOnly = !/^(INPUT|SELECT|TEXTAREA)$/.test(host.tagName) && text.length <= 2;
    if (iconOnly && (r.width / r.height < 0.8 || r.width / r.height > 1.25)) add("shape|" + id);
    if (r.width >= MIN && r.height >= MIN) continue;
    host.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
    r = host.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (!inside(host, cx, cy)) continue; /* covered by something else: not this page's target now */
    const h = MIN / 2 - 0.5;
    const okW = r.width >= MIN || (inside(host, cx - h, cy) && inside(host, cx + h, cy));
    const okH = r.height >= MIN || (inside(host, cx, cy - h) && inside(host, cx, cy + h));
    if (!okW || !okH) { add("small|" + id); if (window.__why) window.__why.push(id + " " + Math.round(r.width) + "x" + Math.round(r.height) + (okW ? "" : " W") + (okH ? "" : " H")); }
  }
  window.scrollTo(0, 0);
  return out;
})()`;

async function measureAll(views) {
  const now = {};
  for (const d of DEVICES) {
    await B.send("Emulation.setDeviceMetricsOverride", { width: d.width, height: d.height, deviceScaleFactor: 1, mobile: true });
    await B.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await B.send("Emulation.setEmulatedMedia", { features: [{ name: "pointer", value: "coarse" }, { name: "hover", value: "none" },
      { name: "any-pointer", value: "coarse" }, { name: "any-hover", value: "none" }, { name: "prefers-reduced-motion", value: "reduce" }] });
    await sleep(300);
    const coarse = await B.evaluate("matchMedia('(pointer: coarse)').matches && matchMedia('(hover: none)').matches");
    assert(coarse, "the touch emulation did not take (pointer: coarse, hover: none)");
    for (const [view, arg] of views) {
      const label = view + (arg === undefined ? "" : ":" + (typeof arg === "string" ? arg : JSON.stringify(arg)));
      try { await showView(view, arg); } catch (e) { throw new Error(label + " at " + d.name + ": " + e.message); }
      if (process.env.KOS230_WHY) await B.evaluate("window.__why = []");
      const got = await B.evaluate(MEASURE);
      if (process.env.KOS230_WHY) console.log("    " + d.name + " " + label + ": " + (await B.evaluate("window.__why")).join("; "));
      for (const [k, n] of Object.entries(got)) {
        const [kind, where, ...rest] = k.split("|");
        /* the shell is the same on every page: counted once per device, at its most */
        const key = (where === "shell" ? "shell" : label) + "|" + d.name + "|" + kind + "|" + rest.join("|");
        now[key] = Math.max(now[key] || 0, n);
      }
    }
  }
  return now;
}

function surfaces() {
  return SURFACES.filter(([v]) => !VIEWS || VIEWS.includes(v));
}

step("A · the shared helpers: scrollBehavior, gold and openSignIn", async () => {
  await B.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
  assert(await B.evaluate("KOS.ui.scrollBehavior()") === "smooth", "scrollBehavior() is smooth when motion is welcome");
  assert(await B.evaluate("KOS.ui.reducedMotion()") === false, "reducedMotion() is false with no preference");
  await B.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  assert(await B.evaluate("KOS.ui.scrollBehavior()") === "auto", "scrollBehavior() is auto (instant) when the user asks for reduced motion");
  const g = await B.evaluate("[KOS.ui.gold(12476), KOS.ui.gold(0), KOS.ui.gold(7)]");
  assert(g[0] === "◆ " + await B.evaluate("KOS.ui.num(12476)") && g[1] === "◆ 0" && g[2] === "◆ 7", "gold(n) is ◆ and the app's number format: " + g.join(" / "));
  assert(await B.evaluate("typeof KOS.cloudui.openSignIn") === "function", "KOS.cloudui.openSignIn exists");
  await B.evaluate("(() => { KOS.show('home'); KOS.cloudui.openSignIn(); return true; })()");
  await sleep(600);
  const r = await B.evaluate("(() => ({ hash: location.hash, dialog: !!document.querySelector('[role=dialog][open], dialog[open]') }))()");
  assert(/^#\/data/.test(r.hash) || r.dialog, "openSignIn() lands on Backup & cloud (or the welcome's sign-in): " + JSON.stringify(r));
  const src = fs.readFileSync(path.join(ROOT, "js/modules/cloudui.js"), "utf8");
  assert(/type: "email"[^\n]*"data-ui": "cloud\.email"/.test(src), "the account card's email field carries data-ui=cloud.email, which openSignIn focuses");
  assert(/else if \(s\.state === "signedOut"\) \{\s*openSignIn\(\);/.test(src), "the sync chip uses openSignIn, not its own copy");
});

step("B · touch: no control's hit area under 44×44 or out of shape on a coarse pointer, beyond the baseline", async () => {
  if (SKIP_B) { console.log("  SKIP B · " + SKIP_B); return; }
  const base = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, "utf8")) : null;
  if (RECORD) {
    assert(!base, "a baseline exists: it only goes down (use --lower)");
    const a = await measureAll(surfaces()), b = await measureAll(surfaces());
    const all = {};
    for (const k of new Set(Object.keys(a).concat(Object.keys(b)))) all[k] = Math.max(a[k] || 0, b[k] || 0);
    write(all);
    console.log("  recorded " + Object.keys(all).length + " keys, " + Object.values(all).reduce((s, n) => s + n, 0) + " controls");
    return;
  }
  assert(base, "no baseline at tools/baselines/smoke230-touch.json");
  const views = surfaces();
  let now = await measureAll(views);
  const over = (m) => Object.keys(m).filter((k) => (!VIEWS || base[k] !== undefined || !k.startsWith("shell|")) && m[k] > (base[k] || 0));
  let bad = over(now);
  if (bad.length) {
    /* one re-measure of the views involved, so a slow lazy page is not a failure */
    const again = new Set(bad.map((k) => k.split("|")[0]));
    const retry = await measureAll(views.filter(([v, a]) => again.has(v + (a === undefined ? "" : ":" + (typeof a === "string" ? a : JSON.stringify(a)))) || again.has("shell")));
    bad = bad.filter((k) => (retry[k] || 0) > (base[k] || 0));
    for (const k of Object.keys(retry)) now[k] = Math.min(now[k] || 0, retry[k]);
  }
  const fixed = Object.keys(base).filter((k) => (!VIEWS || now[k] !== undefined) && (now[k] || 0) < base[k]);
  if (LOWER) {
    const next = {};
    for (const k of Object.keys(base)) { const n = VIEWS && !views.some(([v]) => k.startsWith(v)) ? base[k] : Math.min(base[k], now[k] || 0); if (n) next[k] = n; }
    write(next);
    console.log("  lowered: " + fixed.length + " keys down, " + (Object.keys(base).length - Object.keys(next).length) + " gone");
  } else if (fixed.length) {
    console.log("  " + fixed.length + " baseline keys are below their count now: run with --lower and commit the smaller baseline");
  }
  assert(!bad.length, "touch targets beyond the baseline (invariant 69):\n    " + bad.map((k) => k + " · " + now[k] + " (baseline " + (base[k] || 0) + ")").join("\n    "));
  const total = Object.values(base).reduce((s, n) => s + n, 0);
  console.log("  baseline: " + Object.keys(base).length + " keys, " + total + " controls to burn down");
});

function write(obj) {
  const keys = Object.keys(obj).sort();
  const lines = keys.map((k) => "  " + JSON.stringify(k) + ": " + obj[k]);
  fs.writeFileSync(BASE, "{\n" + lines.join(",\n") + "\n}\n");
}

(async () => {
  const chrome = findChrome();
  if (!chrome) { console.log("SKIP smoke230: no Chrome (set CHROME_PATH)"); console.log("all 0 steps passed"); return; }
  if (process.env.CI) SKIP_B = "on CI: the baseline is measured with the Mac's fonts";
  const srv = await serve();
  BASE_URL = "http://127.0.0.1:" + srv.address().port + "/index.html";
  B = await launch(chrome);
  let failed = 0;
  try {
    await B.send("Page.enable");
    await B.send("Emulation.setTimezoneOverride", { timezoneId: "Europe/London" });
    await B.send("Page.addScriptToEvaluateOnNewDocument", { source: PRELUDE });
    /* no service worker: every run measures the files on disk */
    await B.send("Network.enable");
    await B.send("Network.setBypassServiceWorker", { bypass: true });
    await boot(BASE_URL);
    await sleep(1500);
    for (const [name, fn] of steps) {
      try { await fn(); console.log("  ok   " + name); }
      catch (e) { failed++; console.log("  FAIL " + name + "\n       " + e.message); }
    }
  } finally { B.close(); srv.close(); }
  if (failed) { console.log(failed + " of " + steps.length + " steps failed"); process.exit(1); }
  console.log("all " + steps.length + " steps passed");
})().catch((e) => { console.error(e); process.exit(1); });

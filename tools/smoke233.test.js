/* Kurenai OS — smoke233.test.js
   W3 / W9 Wave 3 (Exams, ink and Files): live headless-Chrome verification of
   all 25 landed Wave 3 findings across Mac (1440×900), iPad landscape
   (1180×820), iPad portrait (820×1180), and iPhone (402×874 & 375×812), on
   both Sample and Empty accounts, plus boot-budget and ratchet guards.
   (EX-29, EX-32, EX-34, EX-38, EX-42 verified already fixed; EX-05/10/14/15/
   21/30/31 obsolete from Exams rework; EX-02/03 closed in Wave 1.)

     A · AX-43/EX-07/35 Files empty bar full opacity, no aria-live on list,
                        concise filter announcement, non-inverted subject chips
                        with hue dots & >= 44px coarse touch targets
     B · EX-36 / EX-44  Scan pages: mono camera glyph, hint hidden until photo,
                        quiet danger Remove link, 44×44 touch handles with
                        :focus-visible, drag loupe & Escape focus restoration
     C · EX-04          Transparent PNG readImage keeps PNG alpha (no black bg)
     D · EX-12          Floating palette 44×44 grip & visible ⋯ More button,
                        fitting 375×812 & 402×874 with Undo/Redo unclipped
     E · EX-13/17/26    Pen & ink speed-only copy + 2-column masonry; ink tab
                        cloud-aware copy & ＋ Log error glyph (AX-16)
     F · EX-37          Answer pad Write strip isolates disallowed tools (Ruler)
                        without mutating Handwritten tab's saved tool pref
     G · EX-06/11/22    Planner iPhone 2-line wrap + nowrap group total, compact
                        Next week rows (top 5 + N more), non-wrapping legend
     H · EX-08/19/41    Marks 44px touch tags/inputs, touch-hidden Keys card,
                        Use/Keep buttons on own row; compact Post-mortem CTA
                        (and EX-29 null-max guard)
     I · EX-09/18/20    Exam Room frosted scrim contrast (Graphite & Dawn),
                        date-qualified 'until' countdown, wakeLock visibility
                        re-acquisition and dispose cleanup
     J · EX-23/48/AX-16 Practice empty state '＋ Log a result' with action;
                        Reviewed column header + labelled 44px touch toggle
     K · EX-43 / EX-46  Paper library honest cloud copy; New assessment dialog
                        empty Title with tier placeholder, zero 2-col holes at
                        iPad portrait, 44px touch fields & Escape focus restore
     Z · Boot JS <= 5,370,002 B, smoke230 ratcheted (<= 279 keys / 1028 ctrls),
         gen_lazy_index --check, card_lint --check & run_smoke --list

   Run: node tools/smoke233.test.js                                        */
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kos-smoke233-"));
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
    const R = Date, off = ${FIXED} - R.now();
    function D(...a) { if (!new.target) return new R(R.now() + off).toString(); return a.length ? new R(...a) : new R(R.now() + off); }
    D.prototype = R.prototype; D.now = () => R.now() + off; D.parse = R.parse; D.UTC = R.UTC;
    window.Date = D;
  })();`;
}

async function setVP(ch, width, height, touch) {
  await ch.send("Emulation.setDeviceMetricsOverride", {
    width, height, deviceScaleFactor: touch ? 2 : 1, mobile: !!touch
  });
  await ch.send("Emulation.setTouchEmulationEnabled", touch ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });
  await ch.send("Emulation.setEmulatedMedia", {
    features: touch
      ? [{ name: "pointer", value: "coarse" }, { name: "hover", value: "none" }]
      : [{ name: "pointer", value: "fine" }, { name: "hover", value: "hover" }]
  });
  await ch.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))");
}

async function show(ch, view, arg, waitSel) {
  await ch.evaluate(`(() => { const t = document.getElementById("toast"); if (t) t.innerHTML = ""; KOS.show(${JSON.stringify(view)}, ${JSON.stringify(arg)}); })()`);
  for (let i = 0; i < 60; i++) {
    await sleep(80);
    const ok = await ch.evaluate(`!(KOS.lazy && KOS.lazy.waiting && KOS.lazy.waiting()) && !!(${waitSel ? `document.querySelector(${JSON.stringify(waitSel)})` : "document.querySelector('#main')"})`);
    if (ok) break;
  }
  await ch.evaluate(`(() => { const t = document.getElementById("toast"); if (t) t.innerHTML = ""; })()`);
  await ch.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))");
}

function zStep() {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const held = new Set();
  for (const m of html.matchAll(/<template data-lazy="[^"]+">([\s\S]*?)<\/template>/g)) {
    for (const x of m[1].matchAll(/src="([^"]+)"/g)) held.add(x[1]);
  }
  const bootBytes = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1])
    .filter((s) => !/^https?:/.test(s) && s !== "js/env.local.js" && !held.has(s))
    .reduce((n, s) => n + fs.statSync(path.join(ROOT, s)).size, 0);
  assert(bootBytes <= 5370002, `boot JS ${bootBytes} B exceeds 5,370,002 B cap`);

  const b230 = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/baselines/smoke230-touch.json"), "utf8"));
  const keys230 = Object.keys(b230).filter((k) => k !== "_about");
  const ctrls230 = keys230.reduce((a, k) => a + (+b230[k] || 0), 0);
  assert(keys230.length <= 279 && ctrls230 <= 1028,
    `smoke230 baseline did not ratchet down (keys=${keys230.length}, ctrls=${ctrls230})`);
  const leftWave3 = keys230.filter((k) => /^(exams:practice|files|tracker)\|/.test(k));
  assert(!leftWave3.length, "smoke230 still has Wave 3 touch keys: " + leftWave3.join(", "));

  const lazyChk = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { encoding: "utf8" });
  assert(lazyChk.status === 0, "gen_lazy_index --check failed: " + lazyChk.stderr);
  const cardChk = spawnSync(process.execPath, [path.join(ROOT, "tools/card_lint.mjs"), "--check"], { encoding: "utf8" });
  assert(cardChk.status === 0, "card_lint --check failed: " + cardChk.stderr);
  const listChk = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { encoding: "utf8" });
  assert(listChk.status === 0 && /\bsmoke233\.test\.js\b/.test(listChk.stdout), "run_smoke --list did not discover smoke233");
}

async function main() {
  const chromePath = findChrome();
  if (!chromePath || process.env.CI) {
    console.log("  SKIP A–K (no headless Chrome)");
    zStep();
    console.log("  ok   Z · Boot JS <= 5,370,002 B, smoke230 ratcheted, gen_lazy_index, card_lint & run_smoke");
    console.log("\nSMOKE233 PASS (Z only)");
    return;
  }
  const srv = await serve();
  const baseUrl = "http://127.0.0.1:" + srv.address().port + "/";
  const ch = await launch(chromePath);
  const chEmpty = await launch(chromePath);

  async function bootPage(c, mode) {
    await c.send("Page.enable");
    await c.send("Page.addScriptToEvaluateOnNewDocument", { source: makePrelude(mode) });
    await setVP(c, 1440, 900, false);
    await c.send("Page.navigate", { url: baseUrl });
    for (let i = 0; i < 100; i++) {
      await sleep(100);
      if (await c.evaluate("!!(window.KOS && KOS.views && KOS.store && KOS.store.state && document.querySelector('#main'))")) break;
    }
    await sleep(350);
  }

  try {
    await bootPage(ch, "sample");
    await bootPage(chEmpty, "real");

    /* ---------------- A · AX-43, EX-07, EX-35 (Files) ---------------- */
    step("A · AX-43 / EX-07 / EX-35: Files empty bar opacity 1, no aria-live on list, concise filter announce & non-inverted 44px subject chips", async () => {
      await setVP(chEmpty, 1440, 900, false);
      await show(chEmpty, "files", undefined, "[data-ui~='files.page']");
      const emp = await chEmpty.evaluate(`(() => {
        const bar = document.querySelector("[data-ui~='files.bar']");
        const list = document.querySelector("[data-ui~='files.list']");
        const page = document.querySelector("[data-ui~='files.page']");
        return {
          empty: page ? page.getAttribute("data-state") : "",
          barOpacity: bar ? getComputedStyle(bar).opacity : null,
          listLive: list ? list.getAttribute("aria-live") : "missing"
        };
      })()`);
      assert(emp.barOpacity === "1", "AX-43: empty Files bar is faded: opacity=" + emp.barOpacity);
      assert(emp.listLive === null, "EX-07: files.list still has aria-live=" + emp.listLive);

      await setVP(ch, 820, 1180, true);
      await show(ch, "files", undefined, "[data-ui~='files.page']");
      const seeded = await ch.evaluate(`(async () => {
        const b1 = new File(["notes alpha"], "cs-notes.txt", { type: "text/plain" });
        const b2 = new File(["maths sheet"], "maths-sheet.txt", { type: "text/plain" });
        await new Promise((r) => KOS.files.add([b1], { link: { kind: "topic", id: "compsci:4.1.1.1" } }, r));
        await new Promise((r) => KOS.files.add([b2], { link: { kind: "topic", id: "maths:P1.1" } }, r));
        await new Promise((r) => KOS.files.refresh(r));
        await new Promise((r) => setTimeout(r, 150));
        return KOS.files.all().length;
      })()`);
      assert(seeded >= 2, "EX-35: failed to seed files: " + seeded);

      for (const [w, h, dev] of [[820, 1180, "ipad"], [402, 874, "iphone"]]) {
        await setVP(ch, w, h, true);
        await show(ch, "files", undefined, "[data-ui~='files.subject']");
        const res = await ch.evaluate(`(() => {
          const chips = [...document.querySelectorAll("[data-ui~='files.subject']")];
          const sel = chips.find((c) => c.getAttribute("aria-pressed") === "true");
          const unsel = chips.find((c) => c.getAttribute("aria-pressed") === "false");
          const lum = (cssColor) => {
            const c = document.createElement("canvas"); c.width = c.height = 1;
            const x = c.getContext("2d"); x.fillStyle = "#000"; x.fillStyle = cssColor; x.fillRect(0, 0, 1, 1);
            const d = x.getImageData(0, 0, 1, 1).data;
            return Math.round(0.2126 * d[0] + 0.7152 * d[1] + 0.0722 * d[2]);
          };
          const selBg = sel ? getComputedStyle(sel).backgroundColor : "";
          const unselBg = unsel ? getComputedStyle(unsel).backgroundColor : "";
          const hits = chips.map((c) => {
            c.scrollIntoView({ block: "center" });
            const r = c.getBoundingClientRect();
            const mid = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            return {
              text: c.textContent.trim(),
              w: Math.round(r.width), h: Math.round(r.height),
              hasDot: !!c.querySelector("i"),
              hitOk: !!(mid && (mid === c || c.contains(mid)))
            };
          });
          const search = document.querySelector("[data-ui~='files.search']");
          const inkf = document.querySelector("[data-ui~='files.ink-filter']")?.closest("label");
          const announced = [];
          const orig = KOS.a11y.announce;
          KOS.a11y.announce = function (t) { announced.push(t); return orig.apply(this, arguments); };
          if (unsel) unsel.click();
          KOS.a11y.announce = orig;
          return {
            selBg, unselBg,
            selBgLum: sel ? lum(selBg) : -1,
            unselBgLum: unsel ? lum(unselBg) : -1,
            hits,
            searchH: search ? Math.round(search.getBoundingClientRect().height) : 0,
            inkfH: inkf ? Math.round(inkf.getBoundingClientRect().height) : 0,
            announced
          };
        })()`);
        assert(res.hits.length >= 2, dev + ": missing subject chips");
        assert(res.selBgLum > res.unselBgLum + 30,
          `${dev} EX-35: selected chip not brighter than unselected in Graphite (sel=${res.selBgLum} ${res.selBg}, unsel=${res.unselBgLum} ${res.unselBg})`);
        assert(res.hits.slice(1).every((x) => x.hasDot), dev + " EX-35: subject chip missing hue dot");
        assert(res.hits.every((x) => x.w >= 44 && x.h >= 44 && x.hitOk),
          dev + " EX-35: chip hit target < 44 or overlapped: " + JSON.stringify(res.hits));
        assert(res.searchH >= 44 && res.inkfH >= 44,
          `${dev} EX-35: search (${res.searchH}) or Has my writing (${res.inkfH}) < 44px`);
        assert(res.announced.some((t) => /\b\d+\s+files?\s+match/i.test(t)),
          dev + " EX-07: filter click did not announce concise match count: " + JSON.stringify(res.announced));
      }
    });

    /* ---------------- B · EX-36, EX-44 (Scan pages dialog) ---------------- */
    step("B · EX-36 / EX-44: Scan pages mono glyph, hidden empty hint, quiet danger Remove, 44×44 touch handles, loupe & Escape focus restore", async () => {
      await setVP(ch, 820, 1180, true);
      await show(ch, "files", undefined, "[data-ui~='files.scan']");
      const r = await ch.evaluate(`(async () => {
        const opener = document.querySelector("[data-ui~='files.scan']");
        opener.focus();
        opener.click();
        await new Promise((r) => setTimeout(r, 120));
        const take = document.querySelector("[data-ui~='scan.take']");
        const hint = document.querySelector("[data-ui~='scan.hint']");
        const pre = {
          takeText: take ? take.textContent.trim() : "",
          hasEmoji: /\\u{1F4F7}/u.test(take ? take.textContent : ""),
          hintHiddenBefore: hint ? hint.hidden : null
        };
        const cv = document.createElement("canvas");
        cv.width = 240; cv.height = 320;
        const ctx = cv.getContext("2d");
        ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 240, 320);
        ctx.fillStyle = "#224466"; ctx.fillRect(40, 40, 160, 240);
        const blob = await new Promise((res) => cv.toBlob(res, "image/png"));
        const file = new File([blob], "page1.png", { type: "image/png" });
        const pick = document.querySelector("[data-ui~='scan.pick']");
        const dt = new DataTransfer(); dt.items.add(file); pick.files = dt.files;
        pick.dispatchEvent(new Event("change", { bubbles: true }));
        for (let i = 0; i < 30; i++) {
          await new Promise((r) => setTimeout(r, 60));
          if (document.querySelectorAll("[data-ui~='scan.handle']").length === 4) break;
        }
        const handles = [...document.querySelectorAll("[data-ui~='scan.handle']")];
        const hInfo = handles.map((h) => {
          const br = h.getBoundingClientRect();
          const mid = document.elementFromPoint(br.left + br.width / 2, br.top + br.height / 2);
          return { w: Math.round(br.width), h: Math.round(br.height), hitOk: !!(mid && (mid === h || h.contains(mid))) };
        });
        const drop = document.querySelector("[data-ui~='scan.drop']");
        const dropBg = drop ? getComputedStyle(drop).backgroundColor : "";
        const dropIntent = drop ? drop.getAttribute("data-intent") : null;
        const dropRect = drop ? drop.getBoundingClientRect() : null;
        const h0 = handles[0], hr = h0.getBoundingClientRect();
        h0.focus();
        const hasFocusRule = [...document.styleSheets].some((ss) => {
          try { return [...ss.cssRules].some((r) => /\.k-scan-handle:focus-visible/.test(r.cssText) || (r.cssRules && [...r.cssRules].some((r2) => /\.k-scan-handle:focus-visible/.test(r2.cssText)))); } catch (e) { return false; }
        });
        h0.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 7, clientX: hr.left + hr.width / 2, clientY: hr.top + hr.height / 2 }));
        h0.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerId: 7, clientX: hr.left + hr.width / 2 + 10, clientY: hr.top + hr.height / 2 + 10 }));
        const loupeDuring = !!document.querySelector("[data-ui~='scan.loupe']");
        h0.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 7, clientX: hr.left + hr.width / 2 + 10, clientY: hr.top + hr.height / 2 + 10 }));
        const loupeAfter = !!document.querySelector("[data-ui~='scan.loupe']");
        const hintVisibleAfter = hint ? !hint.hidden : false;
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        await new Promise((r) => setTimeout(r, 120));
        return {
          pre, hintVisibleAfter, hInfo, hasFocusRule,
          dropBg, dropIntent,
          dropH: dropRect ? Math.round(dropRect.height) : 0,
          loupeDuring, loupeAfter,
          dialogGone: !document.querySelector("[data-ui~='scan.dialog']"),
          focusRestored: document.activeElement === opener
        };
      })()`);
      assert(!r.pre.hasEmoji && r.pre.takeText.includes("Take a photo"), "EX-44: emoji still on scan.take: " + r.pre.takeText);
      assert(r.pre.hintHiddenBefore === true && r.hintVisibleAfter === true,
        "EX-44: drag hint visibility wrong: " + JSON.stringify({ before: r.pre.hintHiddenBefore, after: r.hintVisibleAfter }));
      assert(r.dropIntent === null && /rgba\(0,\s*0,\s*0,\s*0\)|transparent/.test(r.dropBg) && r.dropH >= 44,
        "EX-44: scan.drop should be quiet link >= 44px on touch: " + JSON.stringify({ bg: r.dropBg, intent: r.dropIntent, h: r.dropH }));
      assert(r.hInfo.length === 4 && r.hInfo.every((x) => x.w >= 44 && x.h >= 44 && x.hitOk),
        "EX-36: corner handles < 44px or overlapped: " + JSON.stringify(r.hInfo));
      assert(r.hasFocusRule, "EX-36: .k-scan-handle:focus-visible rule missing");
      assert(r.loupeDuring && !r.loupeAfter, "EX-36: loupe did not show during drag and clear after");
      assert(r.dialogGone && r.focusRestored, "EX-36: Scan dialog Escape close did not restore focus");
    });

    /* ---------------- C · EX-04 (Transparent PNG on ink page) ---------------- */
    step("C · EX-04: readImage preserves transparency for PNG images instead of encoding black JPEG background", async () => {
      const r = await ch.evaluate(`(async () => {
        if (KOS.lazy && KOS.lazy.need) await KOS.lazy.need("ink-ui");
        const cv = document.createElement("canvas");
        cv.width = 32; cv.height = 32;
        const ctx = cv.getContext("2d");
        ctx.clearRect(0, 0, 32, 32);
        ctx.fillStyle = "rgba(220, 40, 60, 1)";
        ctx.fillRect(10, 10, 12, 12);
        const pngBlob = await new Promise((res) => cv.toBlob(res, "image/png"));
        const outUrl = await new Promise((res) => KOS.inkUI.readImage(pngBlob, (src) => res(src)));
        const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = outUrl; });
        const c2 = document.createElement("canvas"); c2.width = im.width; c2.height = im.height;
        const x2 = c2.getContext("2d"); x2.drawImage(im, 0, 0);
        const corner = x2.getImageData(0, 0, 1, 1).data;
        const centre = x2.getImageData(16, 16, 1, 1).data;
        return { isPng: outUrl.startsWith("data:image/png"), cornerAlpha: corner[3], centreAlpha: centre[3] };
      })()`);
      assert(r.isPng && r.cornerAlpha === 0 && r.centreAlpha === 255,
        "EX-04: transparent PNG lost alpha: " + JSON.stringify(r));
    });

    /* ---------------- D · EX-12 (Floating ink palette grip & More button) ---------------- */
    step("D · EX-12: Floating palette grip >= 44×44 & visible ⋯ More button without overflowing 375×812 or 402×874", async () => {
      for (const [w, h, dev] of [[375, 812, "375x812"], [402, 874, "iphone"], [820, 1180, "ipad"]]) {
        await setVP(ch, w, h, true);
        await ch.evaluate("KOS.inkUI.prefs().dock = 'float'; KOS.store.save();");
        await show(ch, "ref", { subject: "compsci", ref: "4.6.4.1" }, "[data-tab='ink']");
        const res = await ch.evaluate(`(async () => {
          document.querySelector("[data-tab='ink']").click();
          for (let i = 0; i < 30; i++) {
            await new Promise((r) => setTimeout(r, 60));
            if (document.querySelector("[data-ui~='ink.palette']")) break;
          }
          const pal = document.querySelector("[data-ui~='ink.palette']");
          if (!pal) return { err: "no palette" };
          const toast = document.getElementById("toast");
          if (toast) toast.innerHTML = "";
          const pr = pal.getBoundingClientRect();
          const grip = pal.querySelector("[data-ui~='ink.pal-grip']");
          const more = pal.querySelector("[data-ui~='ink.pal-more']");
          const undo = pal.querySelector("[data-ui~='ink.undo']");
          const redo = pal.querySelector("[data-ui~='ink.redo']");
          const gr = grip.getBoundingClientRect(), mr = more.getBoundingClientRect();
          const checkHit = (el) => {
            const r = el.getBoundingClientRect();
            const pts = [
              [r.left + r.width / 2, r.top + r.height / 2],
              [r.left + 2, r.top + r.height / 2],
              [r.right - 2, r.top + r.height / 2],
              [r.left + r.width / 2, r.top + 2],
              [r.left + r.width / 2, r.bottom - 2]
            ];
            return pts.every(([x, y]) => {
              const h = document.elementFromPoint(x, y);
              return !!(h && (h === el || el.contains(h)));
            });
          };
          const visBtns = [...pal.querySelectorAll("button")].filter((b) => !b.hidden && b.offsetParent !== null);
          const btnChecks = visBtns.map((b) => {
            const r = b.getBoundingClientRect();
            return {
              ui: b.getAttribute("data-ui") || b.getAttribute("data-tool") || b.getAttribute("aria-label"),
              w: Math.round(r.width), h: Math.round(r.height),
              left: Math.round(r.left), right: Math.round(r.right),
              hitOk: checkHit(b)
            };
          });
          more.click();
          await new Promise((r) => setTimeout(r, 120));
          const items = [...document.querySelectorAll("[role='menuitem']")].map((x) => x.textContent.trim());
          let hlRovingOk = true;
          if (window.innerWidth < 400) {
            const hlItem = [...document.querySelectorAll("[role='menuitem']")].find((x) => x.textContent.trim() === "Highlight");
            if (hlItem) {
              hlItem.click();
              await new Promise((r) => setTimeout(r, 80));
              const visTab0 = [...pal.querySelectorAll("[role='radio']")].filter((b) => !b.hidden && b.offsetParent !== null && b.tabIndex === 0).length;
              hlRovingOk = visTab0 >= 1;
              const penBtn = pal.querySelector("[role='radio'][data-tool='pen']");
              if (penBtn) penBtn.click();
            } else hlRovingOk = false;
          }
          if (KOS.ui.closeMenus) KOS.ui.closeMenus();
          return {
            innerW: window.innerWidth,
            scrollW: pal.scrollWidth, clientW: pal.clientWidth,
            palLeft: Math.round(pr.left), palRight: Math.round(pr.right),
            gripW: Math.round(gr.width), gripH: Math.round(gr.height), gripHit: checkHit(grip),
            moreW: Math.round(mr.width), moreH: Math.round(mr.height), moreRight: Math.round(mr.right), moreHit: checkHit(more),
            undoRight: Math.round(undo.getBoundingClientRect().right),
            redoRight: Math.round(redo.getBoundingClientRect().right),
            btnChecks, hlRovingOk, items
          };
        })()`);
        assert(!res.err, dev + ": " + res.err);
        assert(res.scrollW <= res.clientW, dev + " EX-12: palette has horizontal scroll overflow: " + JSON.stringify({ scrollW: res.scrollW, clientW: res.clientW }));
        assert(res.gripW >= 44 && res.gripH >= 44 && res.gripHit, dev + " EX-12: grip < 44 or masked: " + JSON.stringify(res));
        assert(res.moreW >= 44 && res.moreH >= 44 && res.moreHit, dev + " EX-12: More btn < 44 or masked: " + JSON.stringify(res));
        assert(res.palLeft >= 0 && res.palRight <= res.innerW && res.moreRight <= res.palRight + 1 && res.redoRight <= res.palRight + 1,
          dev + " EX-12/EX-03: palette, Redo or More overflows viewport: " + JSON.stringify(res));
        assert(res.btnChecks.length >= 7 && res.btnChecks.every((b) => b.w >= 44 && b.h >= 44 && b.hitOk),
          dev + " EX-12: palette button < 44×44 or edge-overlapped: " + JSON.stringify(res.btnChecks));
        assert(res.hlRovingOk, dev + " EX-12: activating Highlight from More did not preserve visible roving tabIndex=0");
        assert(res.items.includes("Text") && res.items.includes("Image…"),
          dev + " EX-12: More menu missing Text/Image: " + JSON.stringify(res.items));
      }
      await ch.evaluate("KOS.inkUI.prefs().dock = 'dock'; KOS.store.save();");
    });

    /* ---------------- E · EX-13, EX-17, EX-26 (Pen settings & Ink tab) ---------------- */
    step("E · EX-13 / EX-17 / EX-26: Pen speed-only copy, 2-column masonry on Mac/iPad landscape, and cloud-aware ink band copy", async () => {
      await setVP(ch, 1180, 820, false);
      await ch.evaluate("const p = KOS.inkUI.prefs(); p.penSeen = Date.now() - 60000; p.pressure = false; KOS.store.save();");
      await show(ch, "pen", undefined, "[data-ui~='pen.page']");
      const penRes = await ch.evaluate(`(() => {
        const card = document.querySelector("[data-ui~='pen.card']");
        const grid = document.querySelector("[data-ui~='pen.page']");
        return {
          txt: card ? card.textContent : "",
          cols: grid ? getComputedStyle(grid).columnCount : ""
        };
      })()`);
      assert(penRes.txt.includes("follows your speed.") && !/speed and tilt/i.test(penRes.txt),
        "EX-13: Pen card still mentions tilt: " + penRes.txt);
      assert(penRes.cols === "2", "EX-17: .k-pen-grid not 2-column masonry on 1180×820: " + penRes.cols);

      await setVP(ch, 820, 1180, true);
      const penPort = await ch.evaluate("getComputedStyle(document.querySelector(\"[data-ui~='pen.page']\")).columnCount");
      assert(penPort === "1", "EX-17: .k-pen-grid should collapse to 1 column at 820px: " + penPort);

      await setVP(chEmpty, 1180, 820, false);
      await show(chEmpty, "ref", { subject: "compsci", ref: "4.1.1.1" }, "[data-tab='ink']");
      const inkCopy = await chEmpty.evaluate(`(async () => {
        document.querySelector("[data-tab='ink']").click();
        await new Promise((r) => setTimeout(r, 250));
        const outTxt = document.querySelector("[data-ui~='ink.band']")?.textContent || "";
        const logBtn = document.querySelector("[data-ui~='ink.log-error']")?.textContent || "";
        const origCloud = KOS.cloud;
        KOS.cloud = Object.assign({}, origCloud || {}, { signedIn: () => true });
        KOS.rerender();
        await new Promise((r) => setTimeout(r, 250));
        const inTxt = document.querySelector("[data-ui~='ink.band']")?.textContent || "";
        KOS.cloud = origCloud;
        return { outTxt, inTxt, logBtn };
      })()`);
      assert(inkCopy.outTxt.includes("stay on this device (and in the full backup)"),
        "EX-26: signed-out ink band copy mismatch: " + inkCopy.outTxt);
      assert(inkCopy.inTxt.includes("sync to your other devices"),
        "EX-26: signed-in ink band copy mismatch: " + inkCopy.inTxt);
      assert(!inkCopy.logBtn || inkCopy.logBtn.startsWith("＋"),
        "AX-16: ink.log-error should use full-width plus: " + inkCopy.logBtn);
    });

    /* ---------------- F · EX-37 (Answer pad tool isolation) ---------------- */
    step("F · EX-37: Answer pad Write strip falls back to Pen without drawing Ruler or mutating saved tool pref", async () => {
      await setVP(ch, 1180, 820, false);
      const r = await ch.evaluate(`(async () => {
        if (KOS.lazy && KOS.lazy.need) await KOS.lazy.need("ink-ui");
        KOS.inkUI.prefs().tool = "ruler";
        KOS.store.save();
        const host = document.createElement("div");
        document.body.appendChild(host);
        const pad = KOS.inkPad.mount(host, { marks: 2, item: "test:ex37", title: "Short Q" });
        await new Promise((r) => setTimeout(r, 120));
        const sheet = host.querySelector("[data-ui~='pad.sheet']");
        const penRadio = host.querySelector("[role='radio'][data-tool='pen']");
        const dataTool = sheet ? sheet.getAttribute("data-tool") : null;
        const penChecked = penRadio ? penRadio.getAttribute("aria-checked") : null;
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "r", bubbles: true }));
        await new Promise((r) => setTimeout(r, 60));
        const dataToolAfterR = sheet ? sheet.getAttribute("data-tool") : null;
        const savedTool = KOS.store.state.ui.ink.tool;
        pad.destroy();
        host.remove();
        KOS.inkUI.prefs().tool = "pen";
        KOS.store.save();
        return { dataTool, penChecked, dataToolAfterR, savedTool };
      })()`);
      assert(r.dataTool === "pen" && r.penChecked === "true" && r.dataToolAfterR === "pen" && r.savedTool === "ruler",
        "EX-37: answer pad inherited or mutated disallowed tool: " + JSON.stringify(r));
    });

    /* ---------------- G · EX-06, EX-11, EX-22 (Exams Planner) ---------------- */
    step("G · EX-06 / EX-11 / EX-22: Planner iPhone 2-line wrap + nowrap totals, compact Next week rows & non-wrapping legend", async () => {
      await ch.evaluate(`(() => {
        const t = KOS.srs.todayISO();
        const specs = [
          ["Wave 3 Mock — Computer Science Paper 1 long title check", "compsci", "aqa-7517-1", 14],
          ["Wave 3 Mock — Pure Mathematics Paper 1 long title check", "maths", "edexcel-9ma0-1", 16],
          ["Wave 3 Mock — IT Unit F201 Fundamentals long title check", "it", "ocr-f201", 18],
          ["Wave 3 Topic test — Graph traversal and trees long title", "compsci", "aqa-7517-1", 21],
          ["Wave 3 Topic test — Calculus and integration long title", "maths", "edexcel-9ma0-1", 24],
          ["Wave 3 Topic test — Databases and normalisation long title", "compsci", "aqa-7517-2", 26]
        ];
        specs.forEach(([title, subject, preset, d]) => {
          KOS.exams.add({ title, tier: "mock", subject, preset, date: KOS.srs.addDays(t, d), startBy: t }, { quiet: true });
        });
        KOS.exams.setPrefs({ weeklyHours: 14 });
      })()`);
      await setVP(ch, 1440, 900, false);
      await show(ch, "exams", "plan", "[data-ui~='exams.planner']");
      const mac = await ch.evaluate(`(() => {
        const leg = [...document.querySelectorAll("[data-ui~='exams.alloc'] .k-ex-allocname")];
        const legBad = leg.filter((el) => {
          const dot = el.querySelector("i"), name = el.querySelector("span");
          if (!dot || !name) return true;
          const dr = dot.getBoundingClientRect(), nr = name.getBoundingClientRect();
          const dc = dr.top + dr.height / 2, nc = nr.top + nr.height / 2;
          return getComputedStyle(el).flexWrap !== "nowrap" || Math.abs(dc - nc) > 6;
        }).length;
        const nx = document.querySelector("[data-ui~='exams.nextweek']");
        const nxList = nx ? nx.querySelector("[data-ui~='exams.nextweek-list']") : null;
        const nxRows = nxList ? nxList.querySelectorAll(".k-ex-nxrow").length : 0;
        const nxTxt = nx ? nx.textContent : "";
        return { legCount: leg.length, legBad, hasNxList: !!nxList, nxRows, hasMore: /and \\d+ more/i.test(nxTxt) };
      })()`);
      assert(mac.legCount > 0 && mac.legBad === 0, "EX-22: allocation legend dot wrapped: " + JSON.stringify(mac));
      assert(mac.hasNxList && mac.nxRows === 5 && mac.hasMore,
        "EX-11: Next week rows should be capped at 5 + 'and N more': " + JSON.stringify(mac));

      for (const [w, h, dev] of [[402, 874, "iphone-402"], [375, 812, "iphone-375"]]) {
        await setVP(ch, w, h, true);
        await show(ch, "exams", "plan", "[data-ui~='exams.planner']");
        const mob = await ch.evaluate(`(() => {
          const ghead = document.querySelector("[data-ui~='exams.pgroup'] .k-ex-ghead");
          const total = ghead ? ghead.lastElementChild : null;
          const prows = [...document.querySelectorAll(".k-ex-prow")];
          const rowChecks = prows.map((row) => {
            const grow = row.querySelector(".k-ex-grow");
            const pt = row.querySelector(".k-ex-prow-t");
            const blocks = row.querySelector(".k-ex-blocks");
            const dur = row.lastElementChild;
            const gr = grow.getBoundingClientRect(), ptr = pt.getBoundingClientRect(), dr = dur.getBoundingClientRect();
            return {
              title: pt.textContent.trim().slice(0, 32),
              sessionless: !blocks,
              ptWS: getComputedStyle(pt).whiteSpace,
              ptHasChip: !!pt.querySelector(".k-chip"),
              durBesideTitle: dr.left >= gr.right - 2 && dr.top < gr.bottom && dr.bottom > gr.top,
              blocksBelow: !blocks || blocks.getBoundingClientRect().top >= ptr.bottom - 2
            };
          });
          return {
            totalWS: total ? getComputedStyle(total).whiteSpace : "",
            rowCount: rowChecks.length,
            sessionlessCount: rowChecks.filter((r) => r.sessionless).length,
            badRows: rowChecks.filter((r) => r.ptWS !== "normal" || r.ptHasChip || !r.durBesideTitle || !r.blocksBelow)
          };
        })()`);
        assert(mob.totalWS === "nowrap", dev + " EX-06: group total can wrap: " + mob.totalWS);
        assert(mob.rowCount > 0 && mob.sessionlessCount > 0,
          dev + " EX-06: expected both sessioned and sessionless planner rows: " + JSON.stringify(mob));
        assert(mob.badRows.length === 0,
          dev + " EX-06: planner rows failed Row 1 Col 2 duration / 2-line wrap / blocks layout: " + JSON.stringify(mob.badRows));
      }
    });

    /* ---------------- H · EX-08, EX-19, EX-41 (& EX-29) ---------------- */
    step("H · EX-08 / EX-19 / EX-41: Marks 44px touch targets, touch-hidden Keys, Use/Keep buttons & compact Post-mortem CTA", async () => {
      const uid = await ch.evaluate(`(() => {
        const a = KOS.tracker.add({ kind: "paper", subject: "compsci", paper: "Wave 3 Null-Max Paper", date: KOS.srs.todayISO(), marks: 40, max: null, questions: [] });
        const b = KOS.tracker.add({ kind: "paper", subject: "compsci", paper: "Wave 3 Marks Paper", date: KOS.srs.todayISO(), marks: 40, max: 50,
          questions: [{ q: "Q1", max: 10, got: 7, refs: ["compsci:4.1.1.1"], tags: ["method"], redo: false, note: "" }] });
        return { noPm: a.uid, withQ: b.uid };
      })()`);

      await setVP(ch, 1440, 900, false);
      await show(ch, "exams", { attempt: uid.noPm }, "[data-ui~='exams.postmortem']");
      const pm = await ch.evaluate(`(() => {
        const h1 = document.querySelector(".k-ex-pmtitle")?.textContent || "";
        const btn = document.querySelector("[data-ui~='exams.pm-marks']");
        const card = document.querySelector("[data-ui~='exams.pm-empty']");
        return {
          h1,
          btnW: btn ? Math.round(btn.getBoundingClientRect().width) : 9999,
          cardW: card ? Math.round(card.getBoundingClientRect().width) : 0
        };
      })()`);
      assert(!/null/i.test(pm.h1) && pm.h1.includes("40"), "EX-29: post-mortem headline printed null: " + pm.h1);
      assert(pm.btnW > 60 && pm.btnW < 300 && pm.btnW < pm.cardW / 2,
        "EX-41: post-mortem CTA stretched full width: " + JSON.stringify(pm));

      await show(ch, "exams", { attempt: uid.withQ, page: "marks" }, "[data-ui~='exams.marks']");
      const macMarks = await ch.evaluate(`(() => {
        const keys = document.querySelector("[data-ui~='exams.marks-keys']");
        const useB = document.querySelector("[data-ui~='exams.total-use']");
        const keepB = document.querySelector("[data-ui~='exams.total-keep']");
        return {
          keysVis: keys ? getComputedStyle(keys).display !== "none" : false,
          useIsBtn: !!(useB && useB.classList.contains("k-btn")),
          keepIsBtn: !!(keepB && keepB.classList.contains("k-btn")),
          sameRow: !!(useB && keepB && Math.abs(useB.getBoundingClientRect().top - keepB.getBoundingClientRect().top) <= 4)
        };
      })()`);
      assert(macMarks.keysVis && macMarks.useIsBtn && macMarks.keepIsBtn && macMarks.sameRow,
        "EX-19: Mac Marks Keys or Use/Keep buttons failed: " + JSON.stringify(macMarks));

      await setVP(ch, 820, 1180, true);
      await show(ch, "exams", { attempt: uid.withQ, page: "marks" }, "[data-ui~='exams.marks']");
      const padMarks = await ch.evaluate(`(() => {
        const keys = document.querySelector("[data-ui~='exams.marks-keys']");
        const got = document.querySelector("[data-ui~='exams.got']");
        const max = document.querySelector("[data-ui~='exams.max']");
        const tags = [...document.querySelectorAll("button.k-ex-tag")];
        const tagHits = tags.map((t) => {
          t.scrollIntoView({ block: "center" });
          const r = t.getBoundingClientRect();
          const mid = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          return { h: Math.round(r.height), hitOk: !!(mid && (mid === t || t.contains(mid))) };
        });
        return {
          keysHiddenTouch: keys ? getComputedStyle(keys).display === "none" : false,
          gotH: got ? Math.round(got.getBoundingClientRect().height) : 0,
          maxH: max ? Math.round(max.getBoundingClientRect().height) : 0,
          tagCount: tags.length,
          allTagsOk: tagHits.every((x) => x.h >= 44 && x.hitOk)
        };
      })()`);
      assert(padMarks.keysHiddenTouch, "EX-19: Keys card still shown on touch device");
      assert(padMarks.gotH >= 44 && padMarks.maxH >= 44 && padMarks.tagCount >= 5 && padMarks.allTagsOk,
        "EX-08: Marks touch targets < 44px or overlapped: " + JSON.stringify(padMarks));
    });

    /* ---------------- I · EX-09, EX-18, EX-20 (Exam Room) ---------------- */
    step("I · EX-09 / EX-18 / EX-20: Exam Room frosted contrast (Graphite & Dawn), date-qualified countdown & wakeLock re-acquire", async () => {
      const ids = await ch.evaluate(`(() => {
        const fut = KOS.exams.add({ title: "Wave 3 Future Exam", tier: "real_exam", subject: "compsci", date: KOS.srs.addDays(KOS.srs.todayISO(), 30), time: "09:00", location: "Sports hall", seat: "14" });
        const tod = KOS.exams.add({ title: "Wave 3 Today Exam", tier: "real_exam", subject: "compsci", date: KOS.srs.todayISO(), time: "14:30" });
        return { fut: fut.id, tod: tod.id };
      })()`);

      await setVP(ch, 1440, 900, false);
      await ch.evaluate(`(() => {
        window.__wlCalls = 0; window.__wlRel = 0; window.__wlListeners = [];
        Object.defineProperty(navigator, "wakeLock", { configurable: true, value: {
          request: () => {
            window.__wlCalls++;
            const l = {
              release: () => { window.__wlRel++; return Promise.resolve(); },
              addEventListener: (ev, fn) => { if (ev === "release") window.__wlListeners.push(fn); }
            };
            return Promise.resolve(l);
          }
        } });
      })()`);
      await show(ch, "exams", { id: ids.fut, tab: "room" }, "[data-ui~='exams.room']");
      const roomInfo = await ch.evaluate(`(async () => {
        const until = document.querySelector("[data-ui~='exams.room-until']")?.textContent || "";
        const rightBg = getComputedStyle(document.querySelector(".k-exr-right")).backgroundColor;
        const metaBg = getComputedStyle(document.querySelector(".k-exr-meta")).backgroundColor;
        const before = window.__wlCalls;
        window.__wlListeners.forEach((fn) => fn());
        document.dispatchEvent(new Event("visibilitychange"));
        await new Promise((r) => setTimeout(r, 80));
        const after = window.__wlCalls;
        document.documentElement.setAttribute("data-theme", "atelier-dawn");
        const dawnRightBg = getComputedStyle(document.querySelector(".k-exr-right")).backgroundColor;
        document.documentElement.removeAttribute("data-theme");
        return { until, rightBg, metaBg, dawnRightBg, before, after };
      })()`);
      assert(roomInfo.until.includes("09:00") && roomInfo.until.includes("·"),
        "EX-20: future exam room countdown missing date: " + roomInfo.until);
      assert(!/rgba\(0,\s*0,\s*0,\s*0\)/.test(roomInfo.rightBg) && !/rgba\(0,\s*0,\s*0,\s*0\)/.test(roomInfo.metaBg) && !/rgba\(0,\s*0,\s*0,\s*0\)/.test(roomInfo.dawnRightBg),
        "EX-09: Exam Room missing frosted surface scrim: " + JSON.stringify(roomInfo));
      assert(roomInfo.before >= 1 && roomInfo.after > roomInfo.before,
        "EX-18: wakeLock was not re-requested on visibilitychange: " + JSON.stringify(roomInfo));

      await show(ch, "exams", { id: ids.tod, tab: "room" }, "[data-ui~='exams.room']");
      const todUntil = await ch.evaluate("document.querySelector(\"[data-ui~='exams.room-until']\")?.textContent || ''");
      assert(todUntil === "until 14:30", "EX-20: same-day exam should say 'until 14:30': " + todUntil);
    });

    /* ---------------- J · EX-23, EX-48, AX-16 (Practice / Tracker) ---------------- */
    step("J · EX-23 / EX-48 / AX-16: Practice empty state action & wording, Reviewed column header & labelled 44px touch toggle", async () => {
      await setVP(chEmpty, 402, 874, true);
      await show(chEmpty, "exams", "practice", "[data-ui~='tracker.empty']");
      const emp = await chEmpty.evaluate(`(() => {
        const box = document.querySelector("[data-ui~='tracker.empty']");
        const btn = document.querySelector("[data-ui~='tracker.empty-log']");
        return { txt: box ? box.textContent : "", btnText: btn ? btn.textContent.trim() : "" };
      })()`);
      assert(!emp.txt.includes("Log entry") && emp.txt.includes("Log a result") && emp.btnText === "＋ Log a result",
        "EX-48/AX-16: empty Practice wording or action wrong: " + JSON.stringify(emp));

      await setVP(ch, 1440, 900, false);
      await show(ch, "exams", "practice", "[data-ui~='tracker.row']");
      const head = await ch.evaluate(`[...document.querySelectorAll(".k-trk-headrow [role='columnheader']")].map(x => x.textContent.trim())`);
      assert(head.includes("Reviewed") && !head.includes("Rev"), "EX-23: column header still says Rev: " + JSON.stringify(head));

      for (const [w, h, dev] of [[820, 1180, "ipad"], [402, 874, "iphone"]]) {
        await setVP(ch, w, h, true);
        await show(ch, "exams", "practice", "[data-ui~='tracker.reviewed']");
        const rev = await ch.evaluate(`(() => {
          const lab = document.querySelector("[data-ui~='tracker.reviewed']");
          lab.scrollIntoView({ block: "center" });
          const r = lab.getBoundingClientRect();
          const mid = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          const edit = lab.closest(".k-trk-grid").querySelector("[aria-label='Edit this entry']");
          const er = edit ? edit.getBoundingClientRect() : null;
          return {
            txt: lab.textContent.trim(),
            w: Math.round(r.width), h: Math.round(r.height),
            hitOk: !!(mid && (mid === lab || lab.contains(mid))),
            noOverlapEdit: !er || r.right <= er.left + 1
          };
        })()`);
        assert(rev.txt === "Reviewed" && rev.w >= 44 && rev.h >= 44 && rev.hitOk && rev.noOverlapEdit,
          dev + " EX-23: Reviewed toggle failed touch/label/overlap check: " + JSON.stringify(rev));
      }
    });

    /* ---------------- K · EX-43, EX-46 (Paper library & New assessment dialog) ---------------- */
    step("K · EX-43 / EX-46: Paper library honest cloud copy; New assessment dialog empty Title, zero 2-col holes & Escape focus restore", async () => {
      await setVP(ch, 1180, 820, false);
      await show(ch, "exams", { tab: "practice", sub: "library" }, "[data-ui~='exams.lib-device']");
      const libTxt = await ch.evaluate("document.querySelector(\"[data-ui~='exams.lib-device']\")?.textContent || ''");
      assert(libTxt.includes("Keep in my cloud") && !/never sync|never uploaded/i.test(libTxt),
        "EX-43: Paper library still claims PDFs never sync/upload: " + libTxt);

      await setVP(ch, 820, 1180, true);
      await show(ch, "exams", undefined, "[data-ui~='exams.add']");
      const dlg = await ch.evaluate(`(async () => {
        const opener = document.querySelector("[data-ui~='exams.add']");
        opener.focus();
        opener.click();
        for (let i = 0; i < 20; i++) {
          await new Promise((r) => setTimeout(r, 60));
          if (document.querySelector("[data-ui~='exams.editor'] .k-ex-form")) break;
        }
        const ed = document.querySelector("[data-ui~='exams.editor']");
        if (!ed) return { err: "no editor", openerHtml: opener ? opener.outerHTML : null, hash: location.hash, dlgs: [...document.querySelectorAll("[data-ui~='ui.dialog']")].map(x => x.getAttribute("data-ui")) };
        const title = ed.querySelector("[data-ui~='exams.title']");
        const val0 = title ? title.value : null;
        const ph0 = title ? title.placeholder : "";
        const mockBtn = ed.querySelector("[data-tier='mock']");
        if (mockBtn) mockBtn.click();
        const phMock = title ? title.placeholder : "";
        const form = ed.querySelector(".k-ex-form");
        const directFields = [...form.querySelectorAll(":scope > .k-field, :scope > label.k-check, :scope > .k-ex-form > .k-field")].filter((el) => !el.hidden && !el.closest("[hidden]") && !el.classList.contains("k-ex-span"));
        const byRow = new Map();
        for (const f of directFields) {
          const y = Math.round(f.getBoundingClientRect().top / 20) * 20;
          byRow.set(y, (byRow.get(y) || 0) + 1);
        }
        const holes = [...byRow.values()].filter((n) => n === 1).length;
        const inputHs = [...form.querySelectorAll(".k-input")].filter((i) => !i.closest("[hidden]")).map((i) => Math.round(i.getBoundingClientRect().height));
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        await new Promise((r) => setTimeout(r, 120));
        return {
          val0, ph0, phMock, holes, minInputH: Math.min(...inputHs),
          closed: !document.querySelector("[data-ui~='exams.editor']"),
          focusRestored: document.activeElement === opener
        };
      })()`);
      assert(dlg.val0 === "" && dlg.ph0 === "Real exam" && dlg.phMock === "Mock",
        "EX-46: New assessment Title pre-filled or placeholder wrong: " + JSON.stringify(dlg));
      assert(dlg.holes === 0 && dlg.minInputH >= 44,
        "EX-46: New assessment 2-col grid has holes or small touch inputs on iPad portrait: " + JSON.stringify(dlg));
      assert(dlg.closed && dlg.focusRestored,
        "EX-46: New assessment Escape did not restore focus: " + JSON.stringify(dlg));
    });

    /* ---------------- Z · Budget, ratchets, lazy index, card lint, discovery ---------------- */
    step("Z · Boot JS <= 5,370,002 B, smoke230 ratcheted, gen_lazy_index, card_lint & run_smoke", async () => {
      zStep();
    });

    let failed = 0;
    for (const [name, fn] of steps) {
      try {
        await fn();
        console.log("  ok  ", name);
      } catch (e) {
        failed++;
        console.error("  FAIL", name, "\n       ", e && e.message ? e.message : e);
      }
    }
    if (failed) {
      console.error(`\nSMOKE233 FAIL — ${failed} of ${steps.length} step(s) failed`);
      process.exitCode = 1;
    } else {
      console.log(`\nSMOKE233 PASS — ${steps.length} / ${steps.length} steps`);
    }
  } finally {
    ch.close();
    chEmpty.close();
    srv.close();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });

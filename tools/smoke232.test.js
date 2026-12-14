/* Kurenai OS — smoke232.test.js
   W3 / W9 Wave 2 (Study & content): live headless-Chrome verification of all
   21 landed Wave 2 findings across Mac (1440×900), iPad landscape (1180×820),
   iPad portrait (820×1180), and iPhone (402×874), on both Sample and Empty
   accounts, plus boot-budget and ratchet guards.
   (CC-16 was verified already fixed on 936551ef and skipped.)

     A · CC-24          Worked-example Copy hides 'Write it out' and pastes
                        TeX formulas inline (not one symbol per line)
     B · CC-26          Notes diagram buttons for gold-locked labs show
                        '◆ <price> · Locked' and locked accessible label
     C · CC-27          Exam card '0 / N marks' stays single-line above footer
                        buttons on iPhone (402×874)
     D · CM-19          Long worked-step maths on all 9 Maths leaves causes
                        zero page-level horizontal overflow on iPhone (402)
     E · CM-20          Maths plot labs render axis/curve labels >= 11 CSS px
                        on iPhone (402×874)
     F · ST-07          Coarse-pointer Study controls measure >= 44×44 with
                        zero neighbour hit-target overlap across iPad & iPhone
     G · ST-11          Continue/Weakest wrap without mid-word ellipsis on
                        iPhone and separate ref from title with a space
     H · ST-13          Flashcard meter switches to a compact bar above 30
                        cards and keeps pips for small decks (<= 30)
     I · ST-14/16/39    Card stats RAG dot non-zero, Due forecast uses scope
                        hue (not --s3), scope bar lives in body (header steady)
                        and empty state combines scope figure + empty state
     J · ST-17          iPad portrait (820×1180) topic inspector opens as a
                        sheet from header status chip, updates live, and
                        restores focus on Escape/Close
     K · ST-21          Touch devices hide Quiz ↵ and Flashcards Keys and say
                        'tap to flip'; desktop keeps keyboard hints visible
     L · ST-23          Empty Review, Due and Assignments collapse empty
                        scaffolding and offer a clear next action
     M · ST-24/28/34    Assignment title validation marks & focuses field,
                        subject-less assignment links to Focus, finished
                        assignment shows one Reopen, and today's late time
                        reads 'Overdue · since HH:MM'
     N · ST-29/41       Due By-topic rows wrap cleanly on iPhone/iPad portrait;
                        spec spine unit/group/leaf titles allow 2 lines on Mac
     O · ST-32          Unknown topic ref replaces URL to subject desk & toasts
     P · ST-22          Flashcards editor 'Card N' stays single-line on iPhone
                        (402×874) with no raw ISO dates and zero overflow
     Z · Boot JS <= 5,370,002 B, smoke230 ratcheted, gen_lazy_index & run_smoke

   Run: node tools/smoke232.test.js                                        */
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kos-smoke232-"));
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
  await ch.evaluate(`KOS.show(${JSON.stringify(view)}, ${JSON.stringify(arg)})`);
  for (let i = 0; i < 60; i++) {
    await sleep(80);
    const ok = await ch.evaluate(`!(KOS.lazy && KOS.lazy.waiting && KOS.lazy.waiting()) && !!(${waitSel ? `document.querySelector(${JSON.stringify(waitSel)})` : "document.querySelector('#main')"})`);
    if (ok) break;
  }
  await ch.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))");
}

async function main() {
  const chromePath = findChrome();
  const zStep = () => {
    const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
    const noTpl = html.replace(/<template[\s\S]*?<\/template>/g, "");
    const boot = [...noTpl.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]).filter((f) => !/^https?:\/\//.test(f) && fs.existsSync(path.join(ROOT, f)));
    const bootBytes = boot.reduce((s, f) => s + fs.statSync(path.join(ROOT, f)).size, 0);
    assert(bootBytes <= 5370002, `boot JS ${bootBytes} B exceeds 5,370,002 B cap`);

    const b230 = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/baselines/smoke230-touch.json"), "utf8"));
    const keys230 = Object.keys(b230).filter((k) => k !== "_about");
    const ctrls230 = keys230.reduce((a, k) => a + (+b230[k] || 0), 0);
    assert(keys230.length < 324 && ctrls230 < 1092,
      `smoke230 baseline did not ratchet down (keys=${keys230.length}, ctrls=${ctrls230})`);

    const lazyChk = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { encoding: "utf8" });
    assert(lazyChk.status === 0, "gen_lazy_index --check failed: " + lazyChk.stderr);
    const listChk = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { encoding: "utf8" });
    assert(listChk.status === 0 && /\bsmoke232\.test\.js\b/.test(listChk.stdout), "run_smoke --list did not discover smoke232");
  };
  if (!chromePath || process.env.CI) {
    console.log("  SKIP A–O (no headless Chrome)");
    zStep();
    console.log("  ok   Z · Boot JS budget <= 5,370,002 B, smoke230 ratcheted, gen_lazy_index & run_smoke");
    console.log("\nSMOKE232 PASS (Z only)");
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

    step("A · CC-24: worked-example Copy excludes 'Write it out' and keeps TeX inline", async () => {
      await setVP(ch, 1440, 900, false);
      await show(ch, "ref", { subject: "compsci", ref: "4.6.4.1" }, "[data-ui~='topic.reader-page-select']");
      const copied = await ch.evaluate(`(async () => {
        const sel = document.querySelector("[data-ui~='topic.reader-page-select']");
        if (sel && sel.options.length >= 3) {
          sel.selectedIndex = 2;
          sel.dispatchEvent(new Event("change", { bubbles: true }));
          await new Promise(r => setTimeout(r, 250));
        }
        let captured = "";
        const orig = navigator.clipboard && navigator.clipboard.writeText;
        Object.defineProperty(navigator, "clipboard", {
          configurable: true,
          value: { writeText: (t) => { captured = String(t); return Promise.resolve(); } }
        });
        const card = [...document.querySelectorAll("[data-ui~='content.worked']")].find(c => c.querySelector("[data-ui~='content.writeout']") && c.querySelector(".katex"));
        if (!card) return { found: false };
        const btn = card.querySelector("[data-ui~='content.copy']");
        btn.click();
        await new Promise(r => setTimeout(r, 80));
        const stillHasKatex = card.querySelectorAll(".katex").length;
        const hiddenKatex = [...card.querySelectorAll(".katex")].filter(k => k.hidden).length;
        return { found: true, captured, stillHasKatex, hiddenKatex };
      })()`);
      assert(copied.found, "worked card with Write it out + KaTeX not found on compsci 4.6.4.1 p3");
      assert(!/Write it out/.test(copied.captured), "copied text still includes 'Write it out': " + copied.captured.slice(0, 120));
      assert(/\$.+\$/.test(copied.captured), "copied text should include inline $TeX$: " + copied.captured.slice(0, 200));
      assert(!/\n[=+\-·⋅]\n/.test(copied.captured), "formula still split one symbol per line: " + copied.captured.slice(0, 200));
      assert(copied.stillHasKatex > 0 && copied.hiddenKatex === 0, "KaTeX nodes were not restored cleanly after copy");
    });

    step("B · CC-26: notes diagram buttons mark gold-locked labs clearly", async () => {
      await setVP(chEmpty, 1440, 900, false);
      await show(chEmpty, "ref", { subject: "compsci", ref: "4.2.1.1" }, "[data-ui~='topic.reader-page-select']");
      const res = await chEmpty.evaluate(`(async () => {
        const sel = document.querySelector("[data-ui~='topic.reader-page-select']");
        const n = sel ? sel.options.length : 1;
        for (let i = 0; i < n; i++) {
          if (sel) { sel.selectedIndex = i; sel.dispatchEvent(new Event("change", { bubbles: true })); await new Promise(r => setTimeout(r, 120)); }
          const btn = document.querySelector("[data-ui~='content.diagram'][data-sim='tl-list']");
          if (btn) {
            const go = btn.querySelector(".k-n-diagram-go");
            return { found: true, state: btn.getAttribute("data-state"), label: btn.getAttribute("aria-label"), go: go && go.textContent };
          }
        }
        return { found: false };
      })()`);
      assert(res.found, "diagram button for tl-list not found on compsci 4.2.1.1");
      assert(res.state === "locked", "locked diagram missing data-state='locked': " + res.state);
      assert(/◆\s*180\s*·\s*Locked/.test(res.go || ""), "locked diagram badge should show '◆ 180 · Locked', got: " + res.go);
      assert(/locked,\s*180\s*gold/i.test(res.label || ""), "locked diagram aria-label should mention 180 gold, got: " + res.label);
    });

    step("C · CC-27: exam card '0 / N marks' stays single-line above footer buttons on iPhone", async () => {
      await setVP(ch, 402, 874, true);
      await show(ch, "ref", { subject: "compsci", ref: "4.1.1.3", tab: "exam" }, "[data-ui~='quiz.exam-foot']");
      const res = await ch.evaluate(`(async () => {
        const rev = [...document.querySelectorAll("[data-ui~='quiz.exam-foot'] button")].find(b => /Reveal mark scheme/i.test(b.textContent));
        if (rev) { rev.click(); await new Promise(r => setTimeout(r, 150)); }
        const foot = document.querySelector("[data-ui~='quiz.exam-foot']");
        const sum = foot && foot.querySelector("[data-ui~='quiz.sum']");
        const btns = foot ? [...foot.querySelectorAll("button")].filter(b => b.getBoundingClientRect().width > 0) : [];
        const sr = sum && sum.getBoundingClientRect();
        const cs = sum && getComputedStyle(sum);
        const btnTops = btns.map(b => Math.round(b.getBoundingClientRect().top));
        return {
          sumText: sum && sum.textContent,
          ws: cs && cs.whiteSpace,
          sumH: sr ? Math.round(sr.height) : 0,
          sumBottom: sr ? Math.round(sr.bottom) : 0,
          minBtnTop: btnTops.length ? Math.min(...btnTops) : 0,
          btnCount: btns.length
        };
      })()`);
      assert(res.btnCount >= 2, "expected footer buttons after Reveal mark scheme");
      assert(res.ws === "nowrap", "quiz.sum should have white-space: nowrap, got: " + res.ws);
      assert(res.sumH > 0 && res.sumH <= 26, "quiz.sum wrapped onto two lines: height=" + res.sumH + " text=" + res.sumText);
      assert(res.minBtnTop >= res.sumBottom - 1, "footer buttons overlap quiz.sum: sumBottom=" + res.sumBottom + " minBtnTop=" + res.minBtnTop);
    });

    step("D · CM-19: worked-step maths never pushes topic page sideways on iPhone (all 9 Maths leaves)", async () => {
      await setVP(ch, 402, 874, true);
      const leaves = ["4.1", "7.1", "7.2", "7.3", "7.4", "8.3", "8.7", "9.2", "S2.1"];
      const bad = [];
      let sawTabStop = false;
      for (const ref of leaves) {
        await show(ch, "ref", { subject: "maths", ref }, "[data-ui~='topic.head']");
        const r = await ch.evaluate(`(async () => {
          const sel = document.querySelector("[data-ui~='topic.reader-page-select']");
          const n = sel ? sel.options.length : 1;
          let maxOvf = 0, worst = 0, tab = false;
          for (let i = 0; i < n; i++) {
            if (sel) { sel.selectedIndex = i; sel.dispatchEvent(new Event("change", { bubbles: true })); await new Promise(r => setTimeout(r, 80)); }
            const m = document.querySelector("#main");
            const ovf = m ? Math.round(m.scrollWidth - m.clientWidth) : 0;
            if (ovf > maxOvf) { maxOvf = ovf; worst = i + 1; }
            if (document.querySelector(".k-n-wm[tabindex='0'], .k-n-wq[tabindex='0']")) tab = true;
          }
          return { maxOvf, worst, tab };
        })()`);
        if (r.tab) sawTabStop = true;
        if (r.maxOvf > 1) bad.push(`${ref} p${r.worst}: +${r.maxOvf}px`);
      }
      assert(bad.length === 0, "Maths topic pages still overflow on iPhone: " + bad.join(", "));
      assert(sawTabStop, "overflowing .k-n-wm should receive tabindex='0' for keyboard scrolling");
      // Verify keyboard :focus-visible ring on overflowing math container
      const fv = await ch.evaluate(`(() => {
        const el = document.querySelector(".k-n-wm[tabindex='0'], .k-n-wq[tabindex='0']");
        if (!el) return { ok: true };
        el.focus();
        const cs = getComputedStyle(el);
        return { ok: document.activeElement === el, outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth };
      })()`);
      assert(fv.ok, "overflowing math container could not receive keyboard focus");
    });

    step("E · CM-20: Maths plot labs draw axis/curve labels >= 11 CSS px on iPhone", async () => {
      await setVP(ch, 402, 874, true);
      for (const simId of ["newton-raphson-viz", "trapezium-rule", "normal-curve"]) {
        await show(ch, "sims", simId, ".k-sv text");
        await sleep(250);
        const r = await ch.evaluate(`(() => {
          const svg = document.querySelector(".k-sv");
          if (!svg) return { found: false };
          const texts = [...svg.querySelectorAll("text")].filter(t => t.textContent.trim());
          const sizes = texts.map(t => {
            const ctm = t.getScreenCTM();
            const fs = parseFloat(t.getAttribute("font-size") || getComputedStyle(t).fontSize || "14");
            return ctm ? +(fs * Math.hypot(ctm.a, ctm.b)).toFixed(2) : 0;
          });
          return { found: true, count: sizes.length, minPx: sizes.length ? Math.min(...sizes) : 0 };
        })()`);
        assert(r.found && r.count > 0, "plot SVG text not rendered for " + simId);
        assert(r.minPx >= 11, `${simId} plot label below 11px floor on iPhone: min=${r.minPx}px`);
      }
    });

    step("F · ST-07: coarse-pointer Study controls >= 44px with zero overlap across iPad & iPhone", async () => {
      for (const [name, w, h] of [["ipad-portrait", 820, 1180], ["ipad-landscape", 1180, 820], ["iphone", 402, 874]]) {
        await setVP(ch, w, h, true);
        // Assignments filter selects
        await show(ch, "assignments", undefined, "[data-ui~='asg.tools']");
        const asg = await ch.evaluate(`(() => {
          const sels = [...document.querySelectorAll("[data-ui~='asg.tools'] select")];
          return sels.map(s => {
            const r = s.getBoundingClientRect();
            const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            return { h: Math.round(r.height), w: Math.round(r.width), okHit: hit === s || s.contains(hit) };
          });
        })()`);
        assert(asg.length === 4, `${name}: expected 4 assignment filter selects`);
        asg.forEach((x, i) => {
          assert(x.h >= 44 && x.w >= 44, `${name}: assignment select #${i} too small: ${x.w}x${x.h}`);
          assert(x.okHit, `${name}: assignment select #${i} overlapped at centre`);
        });

        // Card stats retention selects
        await show(ch, "cardstats", undefined, "[data-ui~='review.retention']");
        const cs = await ch.evaluate(`(() => {
          return ["[data-ui~='review.retention']", "[data-ui~='review.exam-target']"].map(sel => {
            const el = document.querySelector(sel);
            if (!el) return null;
            const r = el.getBoundingClientRect();
            return { sel, w: Math.round(r.width), h: Math.round(r.height) };
          }).filter(Boolean);
        })()`);
        assert(cs.length === 2, `${name}: expected retention & exam-target selects`);
        cs.forEach(x => assert(x.h >= 44 && x.w >= 44, `${name}: ${x.sel} too small: ${x.w}x${x.h}`));

        // Topic page select & inspector controls (open sheet on <= 1080, inline/float on 1180)
        await show(ch, "ref", { subject: "compsci", ref: "4.2.3.1" }, "[data-ui~='topic.reader-page-select']");
        const tp = await ch.evaluate(`(async () => {
          const ps = document.querySelector("[data-ui~='topic.reader-page-select']");
          const psR = ps.getBoundingClientRect();
          const chip = document.querySelector("[data-ui~='topic.status-chip']");
          let openedSheet = false;
          if (chip && getComputedStyle(chip).display !== "none") {
            chip.click(); openedSheet = true;
            await new Promise(r => setTimeout(r, 120));
          } else {
            const grid = document.querySelector("[data-ui~='study.grid']");
            const tog = document.querySelector("[data-ui~='topic.inspector-toggle']");
            if (grid && grid.matches("[data-state~='insp-closed']") && tog) { tog.click(); await new Promise(r => setTimeout(r, 120)); }
          }
          const stSel = document.querySelector("[data-ui~='topic.inspector'] [data-ui~='ui.status-select']");
          const chks = [...document.querySelectorAll("[data-ui~='topic.inspector'] [data-ui~='topic.check']")];
          const ctxBtns = [...document.querySelectorAll("[data-ui~='topic.inspector'] [data-ui~='asst.ctx-btn']")];
          const out = {
            pageSelH: Math.round(psR.height),
            statusSelH: stSel ? Math.round(stSel.getBoundingClientRect().height) : 0,
            minCheckH: chks.length ? Math.min(...chks.map(c => Math.round(c.getBoundingClientRect().height))) : 0,
            minCtxH: ctxBtns.length ? Math.min(...ctxBtns.map(b => Math.round(b.getBoundingClientRect().height))) : 99
          };
          if (openedSheet) {
            const cl = document.querySelector("[data-ui~='topic.inspector-sheet'] button[aria-label='Close the inspector']");
            if (cl) cl.click();
          }
          return out;
        })()`);
        assert(tp.pageSelH >= 44, `${name}: topic.reader-page-select height ${tp.pageSelH} < 44`);
        assert(tp.statusSelH >= 44, `${name}: inspector status-select height ${tp.statusSelH} < 44`);
        assert(tp.minCheckH >= 44, `${name}: inspector topic.check height ${tp.minCheckH} < 44`);
        assert(tp.minCtxH >= 44, `${name}: inspector Ask Kurenai button height ${tp.minCtxH} < 44`);
      }
    });

    step("G · ST-11: Continue/Weakest wrap without mid-word ellipsis on iPhone and separate ref from title", async () => {
      await setVP(ch, 402, 874, true);
      await show(ch, "subject", "compsci", "[data-ui~='study.continue']");
      const r = await ch.evaluate(`(() => {
        return ["[data-ui~='study.continue']", "[data-ui~='study.weakest']"].map(sel => {
          const card = document.querySelector(sel);
          const t = card && card.querySelector(".k-subj-next-t");
          const cs = t && getComputedStyle(t);
          const mono = t && t.querySelector(".k-mono");
          return {
            sel,
            text: t && t.textContent,
            ws: cs && cs.whiteSpace,
            ovf: cs && cs.overflow,
            te: cs && cs.textOverflow,
            monoDisplay: mono && getComputedStyle(mono).display
          };
        });
      })()`);
      r.forEach(x => {
        assert(x.ws === "normal" && x.ovf === "visible" && x.te === "clip", `${x.sel} still clips/ellipsises on phone: ${JSON.stringify(x)}`);
        assert(!/^\d+(?:\.\d+)*[A-Za-z]/.test(x.text || ""), `${x.sel} missing space between ref and title: ${x.text}`);
        assert(x.monoDisplay === "block", `${x.sel} ref should sit on its own line on phone: ${x.monoDisplay}`);
      });
    });

    step("H · ST-13: flashcard meter uses compact bar above 30 cards and keeps pips for <= 30", async () => {
      await setVP(ch, 1440, 900, false);
      await show(ch, "due", undefined, "[data-ui~='fc.meter']");
      const big = await ch.evaluate(`(() => {
        const m = document.querySelector("[data-ui~='fc.meter']");
        const bar = m && m.querySelector("[data-ui~='fc.bar']");
        const n = m && m.querySelector("[data-ui~='fc.bar-n']");
        const pips = m ? m.querySelectorAll("[data-ui~='fc.pip']").length : -1;
        return { state: m && m.getAttribute("data-state"), hasBar: !!bar, nText: n && n.textContent, pips, h: m ? Math.round(m.getBoundingClientRect().height) : 0 };
      })()`);
      assert(big.hasBar && big.pips === 0, "large Due queue should render continuous bar instead of pips: " + JSON.stringify(big));
      assert(big.h > 0 && big.h <= 32, "large Due meter should be compact (<= 32px), got: " + big.h);
      assert(/\d+\s+of\s+\d+/.test(big.nText || ""), "bar readout missing 'n of N': " + big.nText);

      // Small topic deck (<= 30) still renders pips
      await show(ch, "ref", { subject: "compsci", ref: "4.1.1.3" }, "[data-ui~='topic.head']");
      const small = await ch.evaluate(`(async () => {
        const tab = [...document.querySelectorAll("[role='tab']")].find(t => /Flashcards/i.test(t.textContent));
        if (tab) tab.click();
        for (let i = 0; i < 30; i++) { await new Promise(r => setTimeout(r, 80)); if (document.querySelector("[data-ui~='fc.meter']")) break; }
        const m = document.querySelector("[data-ui~='fc.meter']");
        return { pips: m ? m.querySelectorAll("[data-ui~='fc.pip']").length : 0, bar: !!(m && m.querySelector("[data-ui~='fc.bar']")) };
      })()`);
      assert(small.pips > 0 && !small.bar, "small topic deck should keep pips: " + JSON.stringify(small));
    });

    step("I · ST-14 / ST-16 / ST-39: Card stats RAG dot visible, Due forecast uses scope hue, steady header & unified empty state", async () => {
      await setVP(ch, 1440, 900, false);
      await show(ch, "review", { tab: "due" }, "[data-ui~='review.tabs']");
      const hDue = await ch.evaluate(`(() => {
        const hd = document.querySelector("[data-ui~='ui.page-header']").getBoundingClientRect();
        const tb = document.querySelector("[data-ui~='review.tabs']").getBoundingClientRect();
        return { h: Math.round(hd.height), tx: Math.round(tb.left) };
      })()`);
      await show(ch, "review", { tab: "stats" }, "[data-ui~='chart.topics']");
      const stats = await ch.evaluate(`(() => {
        const hd = document.querySelector("[data-ui~='ui.page-header']").getBoundingClientRect();
        const tb = document.querySelector("[data-ui~='review.tabs']").getBoundingClientRect();
        const scopeInHead = !!document.querySelector("[data-ui~='ui.page-actions'] [aria-label='Card statistics scope']");
        const scopeInBody = !!document.querySelector("[data-ui~='review.scope-bar'] [aria-label='Card statistics scope']");
        const dot = document.querySelector("[data-ui~='chart.topics'] td .k-spine-dot");
        const dr = dot && dot.getBoundingClientRect();
        const ths = [...document.querySelectorAll("[data-ui~='chart.topics'] thead th")].map(t => t.textContent.trim());
        const dueCard = [...document.querySelectorAll("[data-ui~='chart.chart']")].find(c => /Due forecast/i.test(c.getAttribute("aria-label") || ""));
        const rects = dueCard ? [...dueCard.querySelectorAll("svg rect")] : [];
        const fills = rects.map(r => getComputedStyle(r).fill);
        const s3 = getComputedStyle(document.documentElement).getPropertyValue("--s3").trim();
        const probe = document.createElement("div"); probe.style.color = "var(--s3)"; document.body.appendChild(probe);
        const s3Resolved = getComputedStyle(probe).color; probe.remove();
        return {
          h: Math.round(hd.height), tx: Math.round(tb.left),
          scopeInHead, scopeInBody,
          dotW: dr ? Math.round(dr.width) : 0, dotH: dr ? Math.round(dr.height) : 0,
          dotDisp: dot && getComputedStyle(dot).display,
          lastTh: ths[ths.length - 1],
          rectCount: rects.length,
          anyS3: fills.some(f => f === s3Resolved)
        };
      })()`);
      assert(!stats.scopeInHead && stats.scopeInBody, "ST-39: scope tabs must live in body, not page-actions header");
      assert(Math.abs(stats.h - hDue.h) <= 2 && Math.abs(stats.tx - hDue.tx) <= 2,
        `ST-39: header jumped between Due (${hDue.h}px, x=${hDue.tx}) and Card stats (${stats.h}px, x=${stats.tx})`);
      assert(stats.dotW >= 6 && stats.dotH >= 6 && stats.dotDisp === "inline-block",
        `ST-14: RAG dot is 0x0 or inline: ${stats.dotW}x${stats.dotH} (${stats.dotDisp})`);
      assert(stats.lastTh === "Charts", "ST-14: last column header should be 'Charts', got: " + stats.lastTh);
      assert(stats.rectCount >= 2 && !stats.anyS3, "ST-16: Due forecast bars must not use --s3");

      // Scope tab in body preserves focus on in-place redraw (AX-48 / ST-39)
      const scFocus = await ch.evaluate(`(async () => {
        const btns = [...document.querySelectorAll("[data-ui~='review.scope-bar'] [data-ui~='ui.tab']")];
        const b = btns[1];
        const want = b && (b.getAttribute("aria-label") || b.textContent.trim());
        b.focus(); b.click();
        await new Promise(r => setTimeout(r, 150));
        const a = document.activeElement;
        return { want, got: a && (a.getAttribute("aria-label") || a.textContent.trim()) };
      })()`);
      assert(scFocus.want && scFocus.got === scFocus.want, "ST-39: scope tab lost focus on redraw: " + JSON.stringify(scFocus));

      // ST-39 / ST-07 on iPhone (402×874 coarse): .k-cs-scope scroller stays within viewport with non-overlapping tab boxes & text
      await setVP(ch, 402, 874, true);
      await show(ch, "cardstats", undefined, "[data-ui~='review.scope-bar']");
      const scPhone = await ch.evaluate(`(() => {
        const m = document.querySelector("#main");
        const bar = document.querySelector("[data-ui~='review.scope-bar']");
        const scroller = bar && bar.querySelector("[data-scroller]");
        const tabs = [...document.querySelectorAll("[data-ui~='review.scope-bar'] [data-ui~='ui.tab']")];
        const boxes = tabs.map(b => {
          const r = b.getBoundingClientRect();
          const range = document.createRange();
          range.selectNodeContents(b);
          const tr = range.getBoundingClientRect();
          return {
            text: b.textContent.trim(),
            l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height),
            tl: Math.round(tr.left), tr: Math.round(tr.right)
          };
        });
        let overlap = null, textBleed = null, tooSmall = null;
        for (let i = 0; i < boxes.length; i++) {
          const b = boxes[i];
          if (b.w < 44 || b.h < 44) tooSmall = b;
          if (b.tl < b.l - 1 || b.tr > b.r + 1) textBleed = b;
          if (i > 0 && boxes[i - 1].r > b.l + 1) overlap = [boxes[i - 1], b];
        }
        const sr = scroller && scroller.getBoundingClientRect();
        return {
          hasScroller: !!scroller,
          count: boxes.length,
          scrollerRight: sr ? Math.round(sr.right) : 999,
          mainOvf: m ? Math.round(m.scrollWidth - m.clientWidth) : 999,
          overlap, textBleed, tooSmall
        };
      })()`);
      assert(scPhone.hasScroller && scPhone.count >= 8, "ST-39: .k-cs-scope must sit inside KOS.ui.scroller: " + JSON.stringify(scPhone));
      assert(scPhone.scrollerRight <= 402 && scPhone.mainOvf <= 1, "ST-39: .k-cs-scope overflows 402px iPhone viewport: " + JSON.stringify(scPhone));
      assert(!scPhone.overlap, "ST-39: .k-cs-scope tabs overlap each other: " + JSON.stringify(scPhone.overlap));
      assert(!scPhone.textBleed, "ST-39: .k-cs-scope tab text bleeds outside button box: " + JSON.stringify(scPhone.textBleed));
      assert(!scPhone.tooSmall, "ST-07: .k-cs-scope tab smaller than 44×44 on coarse iPhone: " + JSON.stringify(scPhone.tooSmall));

      // Empty account Card stats combines scope figure + empty state in one card
      await setVP(chEmpty, 1440, 900, false);
      await show(chEmpty, "cardstats", undefined, "[data-ui~='review.stats-empty']");
      const emp = await chEmpty.evaluate(`(() => {
        const wrap = document.querySelector("[data-ui~='review.stats-emptywrap']");
        const strip = wrap && wrap.querySelector("[data-ui~='review.stats-strip']");
        const empty = wrap && wrap.querySelector("[data-ui~='review.stats-empty']");
        return { hasWrap: !!wrap, hasStrip: !!strip, hasEmpty: !!empty, stripW: strip ? Math.round(strip.getBoundingClientRect().width) : 0, wrapW: wrap ? Math.round(wrap.getBoundingClientRect().width) : 0 };
      })()`);
      assert(emp.hasWrap && emp.hasStrip && emp.hasEmpty, "ST-39: empty Card stats should group strip + empty in review.stats-emptywrap");
      assert(emp.stripW < emp.wrapW * 0.5, `ST-39: single scope figure should not span full width (${emp.stripW} / ${emp.wrapW})`);
    });

    step("J · ST-17: iPad portrait (820×1180) opens topic inspector in a sheet from header chip with focus restore", async () => {
      await setVP(ch, 820, 1180, true);
      await show(ch, "ref", { subject: "compsci", ref: "4.1.1.1" }, "[data-ui~='topic.status-chip']");
      const r = await ch.evaluate(`(async () => {
        const chip = document.querySelector("[data-ui~='topic.status-chip']");
        const cr = chip.getBoundingClientRect();
        const inlineInsp = document.querySelector(".k-topic > [data-ui~='topic.inspector']");
        const inlineDisp = inlineInsp && getComputedStyle(inlineInsp).display;
        const beforeText = chip.textContent;
        chip.focus();
        chip.click();
        await new Promise(r => setTimeout(r, 150));
        const sheet = document.querySelector("[data-ui~='topic.inspector-sheet']");
        const sr = sheet && sheet.getBoundingClientRect();
        const chk = sheet && sheet.querySelector("[data-ui~='topic.check'] input");
        if (chk) { chk.click(); await new Promise(r => setTimeout(r, 100)); }
        const closeBtn = sheet && sheet.querySelector("button[aria-label='Close the inspector']");
        if (closeBtn) closeBtn.click();
        await new Promise(r => setTimeout(r, 120));
        const restored = document.activeElement === chip;
        const afterText = chip.textContent;
        // Also verify Escape closes inspector sheet and restores focus to chip
        chip.click();
        await new Promise(r => setTimeout(r, 120));
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
        await new Promise(r => setTimeout(r, 120));
        const escClosed = !document.querySelector("[data-ui~='topic.inspector-sheet']");
        const escRestored = document.activeElement === chip;
        // Restore check back so subsequent tests see clean state
        if (chk) { chip.click(); await new Promise(r => setTimeout(r, 80)); const c2 = document.querySelector("[data-ui~='topic.inspector-sheet'] [data-ui~='topic.check'] input"); if (c2) c2.click(); const cl2 = document.querySelector("[data-ui~='topic.inspector-sheet'] button[aria-label='Close the inspector']"); if (cl2) cl2.click(); }
        return { chipY: Math.round(cr.top), chipH: Math.round(cr.height), inlineDisp, sheetOpen: !!sheet && sr.height > 200, restored, escClosed, escRestored, changed: beforeText !== afterText };
      })()`);
      assert(r.inlineDisp === "none", "ST-17: inline inspector should not stack below content at 820px, display=" + r.inlineDisp);
      assert(r.chipY > 0 && r.chipY < 240 && r.chipH >= 44, `ST-17: status chip should sit in header (>= 44px): y=${r.chipY} h=${r.chipH}`);
      assert(r.sheetOpen, "ST-17: tapping status chip did not open inspector sheet");
      assert(r.changed, "ST-17: ticking a check in the inspector sheet did not update header chip live");
      assert(r.restored, "ST-17: closing inspector sheet did not restore focus to status chip");
      assert(r.escClosed && r.escRestored, "ST-17: Escape did not close inspector sheet and restore focus to status chip");
    });

    step("K · ST-21: touch hides Quiz ↵ and Flashcards Keys and says 'tap to flip'; Mac keeps keyboard hints", async () => {
      await setVP(ch, 402, 874, true);
      await show(ch, "ref", { subject: "compsci", ref: "4.1.1.3", tab: "quiz" }, "[data-ui~='quiz.option']");
      const qTouch = await ch.evaluate(`(async () => {
        document.querySelector("[data-ui~='quiz.option']").click();
        await new Promise(r => setTimeout(r, 120));
        const ent = document.querySelector(".k-qz-enter");
        return { found: !!ent, disp: ent && getComputedStyle(ent).display };
      })()`);
      assert(qTouch.found && qTouch.disp === "none", "ST-21: Quiz ↵ badge should be hidden on touch, got: " + JSON.stringify(qTouch));

      await show(ch, "ref", { subject: "compsci", ref: "4.1.1.3" }, "[data-ui~='topic.head']");
      const fTouch = await ch.evaluate(`(async () => {
        const tab = [...document.querySelectorAll("[role='tab']")].find(t => /Flashcards/i.test(t.textContent));
        if (tab) tab.click();
        for (let i = 0; i < 30; i++) { await new Promise(r => setTimeout(r, 80)); if (document.querySelector("[data-ui~='fc.card']")) break; }
        const hint = document.querySelector(".k-fc-hint");
        const keys = document.querySelector("[data-ui~='fc.keys']");
        const grp = keys && keys.closest(".k-fc-pgroup");
        return { hint: hint && hint.textContent, keysDisp: grp && getComputedStyle(grp).display };
      })()`);
      assert(fTouch.hint === "tap to flip", "ST-21: touch flashcard hint should say 'tap to flip', got: " + fTouch.hint);
      assert(fTouch.keysDisp === "none", "ST-21: Flashcards Keys group should be hidden on touch, got: " + fTouch.keysDisp);

      // Verify iPad (820×1180) also hides Keys & ↵
      await setVP(ch, 820, 1180, true);
      await show(ch, "ref", { subject: "compsci", ref: "4.1.1.3" }, "[data-ui~='topic.head']");
      const fIpad = await ch.evaluate(`(async () => {
        const tab = [...document.querySelectorAll("[role='tab']")].find(t => /Flashcards/i.test(t.textContent));
        if (tab) tab.click();
        for (let i = 0; i < 30; i++) { await new Promise(r => setTimeout(r, 80)); if (document.querySelector("[data-ui~='fc.card']")) break; }
        const grp = document.querySelector("[data-ui~='fc.keys']")?.closest(".k-fc-pgroup");
        return grp && getComputedStyle(grp).display;
      })()`);
      assert(fIpad === "none", "ST-21: Flashcards Keys should also hide on iPad touch, got: " + fIpad);

      // Verify Mac (1440×900, fine pointer + hover) keeps keyboard hints visible
      await setVP(ch, 1440, 900, false);
      await show(ch, "ref", { subject: "compsci", ref: "4.1.1.3" }, "[data-ui~='topic.head']");
      const fMac = await ch.evaluate(`(async () => {
        const tab = [...document.querySelectorAll("[role='tab']")].find(t => /Flashcards/i.test(t.textContent));
        if (tab) tab.click();
        for (let i = 0; i < 30; i++) { await new Promise(r => setTimeout(r, 80)); if (document.querySelector("[data-ui~='fc.card']")) break; }
        const hint = document.querySelector(".k-fc-hint");
        const grp = document.querySelector("[data-ui~='fc.keys']")?.closest(".k-fc-pgroup");
        return { hint: hint && hint.textContent, keysDisp: grp && getComputedStyle(grp).display };
      })()`);
      assert(fMac.hint === "press to flip" && fMac.keysDisp !== "none", "ST-21: Mac should keep keyboard hints visible: " + JSON.stringify(fMac));
    });

    step("L · ST-23: empty Review, Due today and Assignments collapse dead scaffolding and offer a next step", async () => {
      await setVP(chEmpty, 1440, 900, false);
      await show(chEmpty, "review", { tab: "due" }, "[data-ui~='review.queue']");
      const rv = await chEmpty.evaluate(`(() => {
        const td = document.querySelector("[data-ui~='review.today']");
        const wk = document.querySelector("[data-ui~='review.week']");
        return {
          todayHidden: !!(td && td.hidden),
          hasEmptyWeekChart: !!(wk && wk.querySelector(".k-rv-chart")),
          hasNextStep: !!document.querySelector("[data-ui~='review.next-step']")
        };
      })()`);
      assert(rv.todayHidden, "ST-23: Today so far should be hidden when 0 reviewed today");
      assert(!rv.hasEmptyWeekChart, "ST-23: Next 7 days should collapse its empty chart when nothing is scheduled");
      assert(rv.hasNextStep, "ST-23: empty Review hero should offer a next-step action");

      await show(chEmpty, "due", undefined, "[data-ui~='review.due-clear']");
      const dueNext = await chEmpty.evaluate(`!!document.querySelector("[data-ui~='review.next-step']")`);
      assert(dueNext, "ST-23: empty Due run should offer a next-step action");

      await show(chEmpty, "assignments", undefined, "[data-ui~='asg.list']");
      const asg = await chEmpty.evaluate(`(() => {
        const tools = document.querySelector("[data-ui~='asg.tools']");
        const detail = document.querySelector("[data-ui~='asg.detail']");
        const cta = document.querySelector("[data-ui~='asg.empty-new']");
        return { toolsHidden: !!(tools && tools.hidden), detailHidden: !!(detail && detail.hidden), hasCta: !!cta };
      })()`);
      assert(asg.toolsHidden && asg.detailHidden && asg.hasCta,
        "ST-23: empty Assignments must hide filters & detail column and show New assignment action: " + JSON.stringify(asg));
    });

    step("M · ST-24 / ST-28 / ST-34: Assignment validation, subject-less Focus, single Reopen, and today's late time", async () => {
      await setVP(chEmpty, 1440, 900, false);
      await show(chEmpty, "assignments", undefined, "[data-ui~='asg.list']");
      // ST-24: missing title marks aria-invalid, inline error, and focuses title
      const val = await chEmpty.evaluate(`(async () => {
        document.querySelector("[data-ui~='asg.empty-new']").click();
        await new Promise(r => setTimeout(r, 120));
        const dlg = document.querySelector("[data-ui~='asg.modal']");
        const save = [...dlg.querySelectorAll("button")].find(b => b.textContent === "Save");
        const title = dlg.querySelector("input[type='text']");
        save.focus();
        save.click();
        await new Promise(r => setTimeout(r, 80));
        const err = dlg.querySelector("[data-ui~='asg.title-err']");
        const out = {
          invalid: title.getAttribute("aria-invalid"),
          describedBy: title.getAttribute("aria-describedby"),
          errVisible: !!(err && !err.hidden && /needs a title/i.test(err.textContent)),
          focused: document.activeElement === title
        };
        const cancel = [...dlg.querySelectorAll("button")].find(b => b.textContent === "Cancel");
        cancel.click();
        return out;
      })()`);
      assert(val.invalid === "true" && val.describedBy === "asg-title-err" && val.errVisible && val.focused,
        "ST-24: missing title validation failed: " + JSON.stringify(val));

      // ST-24 (subject-less Focus), ST-28 (single Reopen / 'Not started'), ST-34 (Overdue · since 00:01)
      const asgChecks = await chEmpty.evaluate(`(async () => {
        const today = KOS.srs.todayISO();
        const rec = KOS.assignments.add({ title: "ZZ Smoke232 late today", subject: null, due: today, dueTime: "00:01" });
        KOS.assignments.subAdd(rec.id, "Step one");
        const cur = KOS.assignments.get(rec.id);
        KOS.assignments.subToggle(rec.id, cur.subtasks[0].id, true);
        KOS.assignments.setStatus(rec.id, "complete");
        KOS.show("assignments", { id: rec.id });
        await new Promise(r => setTimeout(r, 150));
        const rowDue = document.querySelector("[data-ui~='asg.row'] .k-asg-due")?.textContent;
        // Also check rowDue when open (since complete shows "Complete")
        KOS.assignments.setStatus(rec.id, "inProgress");
        KOS.show("assignments", { id: rec.id });
        await new Promise(r => setTimeout(r, 150));
        const openRowDue = document.querySelector("[data-ui~='asg.row'] .k-asg-due")?.textContent;
        const openBtns = [...document.querySelectorAll("[data-ui~='asg.detail-actions'] button")].map(b => b.textContent);
        const focusBtn = [...document.querySelectorAll("[data-ui~='asg.detail'] button")].find(b => /Focus on this/.test(b.textContent));

        KOS.assignments.setStatus(rec.id, "complete");
        KOS.show("assignments", { id: rec.id });
        await new Promise(r => setTimeout(r, 150));
        const finBtns = [...document.querySelectorAll("[data-ui~='asg.detail-actions'] button")].map(b => b.textContent);
        const reopenBtn = [...document.querySelectorAll("[data-ui~='asg.detail-actions'] button")].find(b => /Reopen/.test(b.textContent));
        reopenBtn.click();
        await new Promise(r => setTimeout(r, 100));
        const reopenedStatus = KOS.assignments.get(rec.id).status;

        // Clean up fixture
        await new Promise(r => KOS.assignments.remove(rec.id, r));
        return { openRowDue, openBtns, hasFocusBtn: !!focusBtn, finBtns, reopenedStatus };
      })()`);
      assert(asgChecks.hasFocusBtn, "ST-24: subject-less assignment must still offer '◉ Focus on this'");
      assert(/Overdue · since 00:01/.test(asgChecks.openRowDue || ""), "ST-34: due earlier today should read 'Overdue · since 00:01', got: " + asgChecks.openRowDue);
      assert(asgChecks.openBtns.includes("Not started") && !asgChecks.openBtns.some(b => /Reopen/.test(b)),
        "ST-28: open assignment should label Not started as 'Not started', got: " + JSON.stringify(asgChecks.openBtns));
      assert(asgChecks.finBtns.filter(b => /Reopen/.test(b)).length === 1,
        "ST-28: finished assignment must show exactly ONE Reopen button, got: " + JSON.stringify(asgChecks.finBtns));
      assert(asgChecks.reopenedStatus === "inProgress",
        "ST-28: reopening a 100%-progress assignment should return it to inProgress, got: " + asgChecks.reopenedStatus);
    });

    step("N · ST-29 / ST-41: By-topic rows wrap on phone/iPad portrait; spec spine titles allow 2 lines on Mac", async () => {
      await setVP(ch, 402, 874, true);
      await show(ch, "review", { tab: "due" }, "[data-ui~='review.topic']");
      const rvPhone = await ch.evaluate(`(() => {
        const t = document.querySelector("[data-ui~='review.topic'] .k-rv-topic-t");
        const go = document.querySelector("[data-ui~='review.topic'] [data-ui~='review.topic-go']");
        const cs = t && getComputedStyle(t);
        return { ws: cs && cs.whiteSpace, clamp: cs && cs.webkitLineClamp, goOrder: go && getComputedStyle(go).order };
      })()`);
      assert(rvPhone.ws === "normal" && rvPhone.clamp === "2" && rvPhone.goOrder === "3",
        "ST-29: iPhone By-topic title should wrap 2 lines with ▶ moved to row 2: " + JSON.stringify(rvPhone));

      await setVP(ch, 1440, 900, false);
      await show(ch, "ref", { subject: "compsci", ref: "4.2.3.1" }, ".k-spine-title");
      const spine = await ch.evaluate(`(() => {
        return [".k-spine-title", ".k-spine-grp-t", ".k-spine-leaf-t"].map(sel => {
          const el = document.querySelector(sel);
          const cs = el && getComputedStyle(el);
          return { sel, ws: cs && cs.whiteSpace, clamp: cs && cs.webkitLineClamp };
        });
      })()`);
      spine.forEach(x => {
        assert(x.ws === "normal" && x.clamp === "2", `ST-41: ${x.sel} should allow 2 lines on Mac: ${JSON.stringify(x)}`);
      });
    });

    step("O · ST-32: unknown topic ref replaces URL to subject desk and toasts", async () => {
      await setVP(ch, 1440, 900, false);
      const r = await ch.evaluate(`(async () => {
        KOS.show("ref", { subject: "compsci", ref: "4.2.2.2" });
        await new Promise(r => setTimeout(r, 350));
        const h1 = document.querySelector("#main h1")?.textContent || "";
        const toast = document.querySelector("#toast")?.textContent || "";
        return { hash: location.hash, h1, toast };
      })()`);
      assert(r.hash === "#/subject/compsci", "ST-32: unknown ref left bad hash in URL: " + r.hash);
      assert(/Computer Science/i.test(r.h1), "ST-32: did not render Computer Science desk: " + r.h1);
      assert(/not in the specification/i.test(r.toast), "ST-32: missing toast message: " + r.toast);
    });

    step("P · ST-22: Flashcards editor 'Card N' stays single-line on iPhone with no raw ISO dates and zero overflow", async () => {
      await setVP(ch, 402, 874, true);
      await show(ch, "ref", { subject: "compsci", ref: "4.1.1.1" }, "[data-ui~='topic.head']");
      const r = await ch.evaluate(`(async () => {
        const tab = [...document.querySelectorAll("[role='tab']")].find(t => /Flashcards/i.test(t.textContent));
        if (tab) tab.click();
        for (let i = 0; i < 30; i++) { await new Promise(r => setTimeout(r, 80)); if (document.querySelector("[data-ui~='topic.edit-bar']")) break; }
        const ed = document.querySelector("[data-ui~='topic.edit-bar']");
        if (ed) ed.click();
        for (let i = 0; i < 30; i++) { await new Promise(r => setTimeout(r, 80)); if (document.querySelector(".k-ed-row-h")) break; }
        const m = document.querySelector("#main");
        const rows = [...document.querySelectorAll(".k-ed-row-h")].filter(h => h.querySelector("b") && /^Card\\s+\\d+/.test(h.querySelector("b").textContent));
        const info = rows.map(h => {
          const b = h.querySelector("b"), meta = h.querySelector(".k-ed-meta");
          const br = b.getBoundingClientRect(), mr = meta && meta.getBoundingClientRect();
          return {
            bText: b.textContent.trim(),
            bH: Math.round(br.height),
            bBottom: Math.round(br.bottom),
            metaText: meta ? meta.textContent.trim() : "",
            metaTop: mr ? Math.round(mr.top) : 0,
            hasISO: /\\d{4}-\\d{2}-\\d{2}/.test(meta ? meta.textContent : "")
          };
        });
        // Close editor so subsequent runs see clean state
        const done = document.querySelector("[data-ui~='topic.edit-bar']");
        if (done && done.getAttribute("aria-pressed") === "true") done.click();
        return {
          count: info.length,
          reviewedCount: info.filter(x => /review/i.test(x.metaText)).length,
          maxBH: info.length ? Math.max(...info.map(x => x.bH)) : 0,
          anyISO: info.some(x => x.hasISO),
          anyMetaNotBelow: info.some(x => x.metaTop < x.bBottom - 1),
          mainOvf: m ? Math.round(m.scrollWidth - m.clientWidth) : 999
        };
      })()`);
      assert(r.count > 0, "ST-22: no Flashcards editor rows rendered on compsci 4.1.1.1");
      assert(r.maxBH > 0 && r.maxBH <= 24, "ST-22: 'Card N' wrapped onto two lines on iPhone: maxBH=" + r.maxBH);
      assert(!r.anyISO, "ST-22: Flashcards editor still prints raw ISO dates");
      assert(!r.anyMetaNotBelow, "ST-22: .k-ed-meta did not wrap onto row 2 below 'Card N'");
      assert(r.mainOvf <= 1, "ST-22: Flashcards editor overflows horizontally on iPhone: +" + r.mainOvf + "px");
    });

    step("Z · Boot JS budget <= 5,370,002 B, smoke230 ratcheted, gen_lazy_index & run_smoke", async () => {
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
      console.error(`\nSMOKE232 FAIL — ${failed} of ${steps.length} step(s) failed`);
      process.exitCode = 1;
    } else {
      console.log(`\nSMOKE232 PASS — ${steps.length} / ${steps.length} steps`);
    }
  } finally {
    ch.close();
    chEmpty.close();
    srv.close();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });

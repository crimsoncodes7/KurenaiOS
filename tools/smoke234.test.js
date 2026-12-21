/* Kurenai OS — smoke234.test.js
   W3 / W9 Wave 4 (Home, the hub and Reports): live headless-Chrome verification
   of all 17 landed Wave 4 findings across Mac (1440×900), iPad landscape
   (1180×820), iPad portrait (820×1180), and iPhone (402×874 & 375×812), on
   both Sample and Empty accounts, Graphite and Atelier Dawn themes, 4-edge
   elementFromPoint hit-testing, plus boot-budget and ratchet guards.
   (HR-03, HR-12, SH-39, GO-21, CR-13 verified already fixed on b92e6e7e.)

     A · HR-07 / HR-19     Hero art chip clears Daily goal & phone date kicker
                           across all 5 viewports (Graphite & Dawn, >= 44px on
                           touch); iPhone XP bar spans full width on row 2
     B · HR-06 / HR-28     Daily goal '+N more' expands all directives & primary
                           CTA starts first unchecked; Routines '+N more habits'
     C · HR-10 / GO-20 /   Home middle rows align-items:start & hide empty
         HR-11             charts; Goals card prints unit once; Upcoming keeps
                           near exam visible with '+N more' & honest link label
     D · HR-15 / HR-20     Week's plan keeps 'Pacing →' on row 1, wraps titles,
         (Home)            and all Home touch targets pass >= 44×44 + 4-edge hit
     E · HR-14 / HR-20     Story header controls unified circles (>= 32px Mac,
         (Reports) / HR-25 >= 44px touch, 4-edge hit), subtle kanji, no dup
                           chips; Reports coarse targets >= 44×44 + 4-edge hit;
                           thin weekly report stacks via masonry with no stretch
     F · CR-22 / ST-15     Spine subject switch unclipped at 1180×820; overlay
                           drawer scrolls to active topic, traps focus, restores
     G · ST-18 / ST-33 /   Unit cards drop '0 started'; analytics captions visible
         ST-38             without stretch (Graphite & Dawn); Resources rejects
                           file paths, points to Files & normalises https://
     H · ST-42 / ST-43     Empty topic inspector collapses 8 '—' rows to one
                           sentence; Review queue formats human day label
     Z · Boot JS <= 5,370,002 B, smoke230 ratcheted (<= 250 keys / 991 ctrls,
         zero home/reports keys), gen_lazy_index --check, card_lint & run_smoke

   Run: node tools/smoke234.test.js                                        */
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kos-smoke234-"));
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
  await sleep(180);
  const matched = await ch.evaluate("matchMedia('(pointer: coarse)').matches");
  assert(matched === !!coarse, `setVP(${width}×${height}, coarse=${coarse}) pointer mismatch: got ${matched}`);
}

async function openApp(ch, url, mode) {
  await ch.send("Page.enable");
  await ch.send("Page.addScriptToEvaluateOnNewDocument", { source: makePrelude(mode) });
  await setVP(ch, 1440, 900, false);
  await ch.send("Page.navigate", { url });
  for (let i = 0; i < 80; i++) {
    await sleep(100);
    const ok = await ch.evaluate("!!(window.KOS && KOS.show && KOS.store && KOS.store.state && document.querySelector('#main > *'))");
    if (ok) break;
  }
  await ch.evaluate("KOS.lazy && KOS.lazy.need(['page-subject', 'page-topic', 'page-reports', 'page-creatives', 'page-goals', 'page-pacing'])");
  await sleep(250);
}

async function show(ch, view, arg, waitSel) {
  const argJs = arg === undefined ? "undefined" : JSON.stringify(arg);
  await ch.evaluate(`KOS.show(${JSON.stringify(view)}, ${argJs})`);
  for (let i = 0; i < 40; i++) {
    await sleep(70);
    const ok = await ch.evaluate(waitSel ? `!!document.querySelector(${JSON.stringify(waitSel)})` : "!!document.querySelector('#main > *')");
    if (ok) break;
  }
  await sleep(120);
}

/* Shared 4-edge elementFromPoint hit helper injected on demand */
const HIT4_FN = `function hit4(el) {
  if (!el) return { missing: true };
  el.scrollIntoView({ block: "center", inline: "center" });
  const r = el.getBoundingClientRect();
  const w = r.width, h = r.height;
  const vw = window.innerWidth, vh = window.innerHeight;
  const pts = [
    [r.left + 2, r.top + h / 2],
    [r.right - 2, r.top + h / 2],
    [r.left + w / 2, r.top + 2],
    [r.left + w / 2, r.bottom - 2],
    [r.left + w / 2, r.top + h / 2]
  ];
  const own = (n) => !!(n && (n === el || el.contains(n) || (el.tagName === "LABEL" && el.control && n === el.control)));
  const hits = pts.map(([x, y]) => own(document.elementFromPoint(x, y)));
  return {
    w: Math.round(w * 10) / 10, h: Math.round(h * 10) / 10,
    inView: r.left >= -1 && r.right <= vw + 1 && r.top >= -1 && r.bottom <= vh + 1,
    allHits: hits.every(Boolean), hits
  };
}`;

function zStep() {
  const idx = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const held = new Set();
  for (const m of idx.matchAll(/<template data-lazy="[^"]+">([\s\S]*?)<\/template>/g)) {
    for (const x of m[1].matchAll(/src="([^"]+)"/g)) held.add(x[1]);
  }
  const totalBoot = [...idx.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((s) => !/^https?:/.test(s) && s !== "js/env.local.js" && !held.has(s))
    .reduce((n, s) => n + fs.statSync(path.join(ROOT, s)).size, 0);
  assert(totalBoot <= 5370002, "Boot JS exceeded cap: " + totalBoot + " > 5370002");

  const b230 = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/baselines/smoke230-touch.json"), "utf8"));
  const keys = Object.keys(b230.keys || b230);
  const tot = keys.reduce((s, k) => s + (b230.keys || b230)[k], 0);
  assert(keys.length <= 250 && tot <= 991, `smoke230 baseline not ratcheted: ${keys.length} keys / ${tot} ctrls`);
  const hrLeft = keys.filter((k) => /^(home|reports)\|/.test(k));
  assert(hrLeft.length === 0, "smoke230 still has home/reports keys: " + hrLeft.join(", "));

  for (const cmd of [
    ["tools/gen_lazy_index.mjs", "--check"],
    ["tools/card_lint.mjs", "--check"],
    ["tools/run_smoke.mjs", "--list"]
  ]) {
    const r = spawnSync(process.execPath, cmd, { cwd: ROOT, encoding: "utf8" });
    assert(r.status === 0, cmd.join(" ") + " failed: " + (r.stderr || r.stdout));
    if (cmd[0].includes("run_smoke")) assert(/smoke234\.test\.js/.test(r.stdout), "run_smoke --list missing smoke234.test.js");
  }
}

async function main() {
  const chromePath = findChrome();
  const skipBrowser = !chromePath || process.env.CI === "true";
  if (skipBrowser) {
    for (const lbl of ["A · HR-07/19", "B · HR-06/28", "C · HR-10/GO-20/HR-11", "D · HR-15/HR-20 (Home)",
      "E · HR-14/HR-20 (Reports)/HR-25", "F · CR-22/ST-15", "G · ST-18/33/38", "H · ST-42/43"]) {
      console.log("  SKIP", lbl, "(no Chrome / CI)");
    }
    zStep();
    console.log("  ok   Z · Budget, ratchets, lazy index, card lint & discovery");
    console.log("\nSMOKE234 PASS — 1 / 1 non-browser step (8 browser steps skipped)");
    return;
  }

  const srv = await serve();
  const url = `http://127.0.0.1:${srv.address().port}/`;
  const ch = await launch(chromePath);
  const chEmpty = await launch(chromePath);

  try {
    await openApp(ch, url, "sample");
    await openApp(chEmpty, url, "empty");

    /* ---------------- A · HR-07 & HR-19 ---------------- */
    step("A · HR-07 / HR-19: Hero art chip clears Daily goal & date across all 5 viewports (Graphite & Dawn) + iPhone XP grid", async () => {
      for (const theme of ["", "atelier-dawn"]) {
        await ch.evaluate(`document.documentElement.dataset.theme = ${JSON.stringify(theme)}`);
        for (const [w, h, coarse, name] of [
          [1440, 900, false, "mac"],
          [1180, 820, true, "ipadl"],
          [820, 1180, true, "ipad"],
          [402, 874, true, "iphone402"],
          [375, 812, true, "iphone375"]
        ]) {
          await setVP(ch, w, h, coarse);
          await show(ch, "home", undefined, "[data-ui~='home.hero']");
          const res = await ch.evaluate(`(() => {
            ${HIT4_FN}
            const chip = document.querySelector("[data-ui~='art.chip']");
            const gh = document.querySelector(".k-home-goal-head");
            const kicker = document.querySelector(".k-home-hero-txt .k-kicker");
            const cr = chip ? chip.getBoundingClientRect() : null;
            const gr = gh ? gh.getBoundingClientRect() : null;
            const kr = kicker ? kicker.getBoundingClientRect() : null;
            const overlap = (a, b) => !!(a && b && a.right > b.left + 1 && a.left < b.right - 1 && a.bottom > b.top + 1 && a.top < b.bottom - 1);
            return {
              hasChip: !!chip,
              hit: chip ? hit4(chip) : null,
              ovGoal: overlap(cr, gr),
              ovKicker: overlap(cr, kr),
              gapGoal: cr && gr ? Math.round(gr.top - cr.bottom) : null
            };
          })()`);
          assert(res.hasChip, `${name}/${theme} HR-07: missing art.chip`);
          assert(!res.ovGoal && !res.ovKicker, `${name}/${theme} HR-07: art.chip overlaps goal or date: ${JSON.stringify(res)}`);
          if (coarse) {
            assert(res.hit.w >= 44 && res.hit.h >= 44 && res.hit.allHits && res.hit.inView,
              `${name}/${theme} HR-07: art.chip touch/hit4 failed: ${JSON.stringify(res.hit)}`);
          }
        }
      }
      await ch.evaluate(`document.documentElement.dataset.theme = ""`);

      /* HR-19: test long Level + XP string at 402×874 and 375×812 */
      for (const [w, h, name] of [[402, 874, "iphone402"], [375, 812, "iphone375"]]) {
        await setVP(ch, w, h, true);
        const xp = await ch.evaluate(`(() => {
          const lvl = document.querySelector(".k-home-level");
          const b = lvl.querySelector("b");
          const bar = lvl.querySelector(".k-bar");
          const mono = lvl.querySelector(".k-mono");
          const hp = lvl.querySelector(".k-home-hp");
          const oldB = b.textContent, oldM = mono.textContent;
          b.textContent = "Level 53 · Grandmaster";
          mono.textContent = "12398 XP to 154";
          const lr = lvl.getBoundingClientRect();
          const br = b.getBoundingClientRect();
          const xr = bar.getBoundingClientRect();
          const mr = mono.getBoundingClientRect();
          const hr = hp.getBoundingClientRect();
          b.textContent = oldB; mono.textContent = oldM;
          return {
            sameRow: Math.abs(br.top - mr.top) < 8,
            noCollideTop: br.right + 4 <= mr.left,
            barBelow: xr.top >= Math.max(br.bottom, mr.bottom) - 1,
            barFull: xr.width >= lr.width - 4,
            hpBelowBar: hr.top >= xr.bottom - 1,
            noOverflow: mr.right <= lr.right + 2 && xr.right <= lr.right + 2
          };
        })()`);
        assert(xp.sameRow && xp.noCollideTop && xp.barBelow && xp.barFull && xp.hpBelowBar && xp.noOverflow,
          `${name} HR-19: XP bar/label layout failed: ${JSON.stringify(xp)}`);
      }
    });

    /* ---------------- B · HR-06 & HR-28 ---------------- */
    step("B · HR-06 / HR-28: Daily goal expands '+N more' & starts first unchecked; Routines '+N more habits'", async () => {
      await setVP(ch, 1440, 900, false);
      const hr06 = await ch.evaluate(`(async () => {
        const origThree = KOS.dayReview && KOS.dayReview.enabled ? KOS.dayReview.enabled : null;
        const origAuto = KOS.todo.autoItems;
        const fake = [1,2,3,4,5].map((i) => ({ key: "k" + i, kind: "ev", done: i === 1, label: "Directive item " + i,
          ev: { id: 900 + i, type: "exam", title: "Mock " + i, subject: "compsci" }, go: () => {} }));
        if (KOS.dayReview) KOS.dayReview.enabled = () => false;
        KOS.todo.autoItems = () => fake;
        KOS.show("home");
        await new Promise((r) => setTimeout(r, 120));
        const headTxt = document.querySelector(".k-home-goal-head")?.textContent || "";
        const visBefore = [...document.querySelectorAll("[data-ui~='home.directive']")].filter((b) => !b.closest("[hidden]")).length;
        const more = document.querySelector("[data-ui~='home.directive-more']");
        const moreTxt = more ? more.textContent : "";
        if (more) more.click();
        const visAfter = [...document.querySelectorAll("[data-ui~='home.directive']")].filter((b) => !b.closest("[hidden]")).length;
        const startBtn = document.querySelector("[data-ui~='home.directive-start']");
        const startTxt = startBtn ? startBtn.textContent : "";
        if (KOS.dayReview && origThree) KOS.dayReview.enabled = origThree;
        KOS.todo.autoItems = origAuto;
        KOS.show("home");
        return { headTxt, visBefore, moreTxt, visAfter, startTxt };
      })()`);
      assert(hr06.headTxt.includes("1 / 5") && hr06.visBefore === 3 && hr06.moreTxt === "+2 more" && hr06.visAfter === 5,
        "HR-06: Daily goal expansion failed: " + JSON.stringify(hr06));
      assert(hr06.startTxt.includes("Directive item 2"),
        "HR-06: Primary CTA did not target first unchecked directive: " + JSON.stringify(hr06));

      const hr28 = await ch.evaluate(`(async () => {
        const origAll = KOS.routines.all;
        const origSched = KOS.routines.scheduledOn;
        const origState = KOS.routines.stateOn;
        const fakeH = [1,2,3,4,5].map((i) => ({ id: "fh" + i, kind: "habit", name: "Habit " + i, steps: [{ id: "s1", text: "Do" }] }));
        KOS.routines.all = (o) => (o && o.kind === "habit") ? fakeH : origAll.call(KOS.routines, o);
        KOS.routines.scheduledOn = () => true;
        KOS.routines.stateOn = () => "open";
        KOS.show("home");
        await new Promise((r) => setTimeout(r, 120));
        const meta = document.querySelector("[data-ui~='home.routines'] .k-card-meta")?.textContent || "";
        const ticks = document.querySelectorAll("[data-ui~='home.routine-tick']").length;
        const more = document.querySelector("[data-ui~='home.routines-more']");
        const moreTxt = more ? more.textContent : "";
        KOS.routines.all = origAll; KOS.routines.scheduledOn = origSched; KOS.routines.stateOn = origState;
        KOS.show("home");
        return { meta, ticks, moreTxt };
      })()`);
      assert(hr28.meta.includes("0 of 5 habits today") && hr28.ticks === 4 && /\+1 more habit/.test(hr28.moreTxt),
        "HR-28: Routines card failed to show header count or '+1 more habit': " + JSON.stringify(hr28));
    });

    /* ---------------- C · HR-10, GO-20 & HR-11 ---------------- */
    step("C · HR-10 / GO-20 / HR-11: No dead-space stretch or empty charts; Goals non-doubled units; Upcoming reserves near exam", async () => {
      await setVP(chEmpty, 1440, 900, false);
      await show(chEmpty, "home", undefined, "[data-ui~='home.hero']");
      const emp = await chEmpty.evaluate(`(() => {
        const mid = document.querySelector(".k-home-mid");
        const pair = document.querySelector(".k-home-pair");
        const chart = document.querySelector("[data-ui~='home.week']");
        const foot = document.querySelector(".k-upnext-foot");
        return {
          midAlign: mid && getComputedStyle(mid).alignItems,
          pairAlign: pair && getComputedStyle(pair).alignItems,
          chartHidden: !!(chart && chart.hidden && chart.getBoundingClientRect().height === 0),
          footMarginTop: foot && getComputedStyle(foot).marginTop
        };
      })()`);
      assert(emp.midAlign === "start" && emp.pairAlign === "start" && emp.chartHidden,
        "HR-10: Empty Home stretched cards or rendered empty Study hours chart: " + JSON.stringify(emp));

      /* HR-10: reportcard hides empty chart when chartDays is false */
      const rcHide = await ch.evaluate(`(async () => {
        const origList = KOS.reportStore.list;
        KOS.reportStore.list = (p, cb) => cb(null, [{
          id: "w-quiet", period: "week", start: "2026-12-07", end: "2026-12-13", savedAt: Date.now(),
          facts: { period: "week", start: "2026-12-07", end: "2026-12-13", study: { mins: 0, sessions: 0, days: 0, chartDays: false, dayMins: [0,0,0,0,0,0,0], daySubj: [] }, gov: { streak: 0 } }
        }]);
        const card = KOS.reportsHomeCard();
        await new Promise((r) => setTimeout(r, 30));
        KOS.reportStore.list = origList;
        return { shown: !card.hidden, hasChart: !!card.querySelector(".k-rp-home-chart") };
      })()`);
      assert(rcHide.shown && !rcHide.hasChart, "HR-10: Quiet week report card still rendered empty bar chart: " + JSON.stringify(rcHide));

      /* GO-20: non-doubled units on Home Goals card */
      await setVP(ch, 1440, 900, false);
      const go20 = await ch.evaluate(`(async () => {
        const prev = KOS.store.state.ui.homeUpcoming;
        const origComp = KOS.goals.compute;
        KOS.store.state.ui.homeUpcoming = "goals";
        KOS.goals.compute = (cb) => cb(null, [
          { id: "g1", title: "30 Focus blocks", status: "active", _status: "active", _current: 5, _target: 30, _unit: "blocks", _pct: 17, _pace: "behind", _period: { to: "2026-12-20" } },
          { id: "g2", title: "400 cards", status: "active", _status: "active", _current: 0, _target: 400, _unit: "cards", _pct: 0, _pace: "behind", _period: { to: "2026-12-31" } },
          { id: "g3", title: "10 hours", status: "active", _status: "active", _current: 1.1, _target: 10, _unit: "hours", _pct: 11, _pace: "behind", _period: { to: "2026-12-20" } }
        ]);
        KOS.show("home");
        await new Promise((r) => setTimeout(r, 140));
        const subs = [...document.querySelectorAll("[data-ui~='home.goal-row'] .k-day-sub")].map((s) => s.textContent);
        KOS.goals.compute = origComp;
        KOS.store.state.ui.homeUpcoming = prev;
        KOS.show("home");
        return subs;
      })()`);
      assert(go20.some((s) => s.startsWith("5 of 30 blocks")) && go20.some((s) => s.startsWith("0 of 400 cards")) && go20.some((s) => s.startsWith("1 h 6 m of 10 h")),
        "GO-20: Goals card repeated units or broke hours: " + JSON.stringify(go20));

      /* HR-11: Upcoming reserves a row for near mock exam even with 2 overdue assignments */
      const hr11 = await ch.evaluate(`(async () => {
        const prevUp = KOS.store.state.ui.homeUpcoming;
        KOS.store.state.ui.homeUpcoming = "upcoming";
        const origUrg = KOS.assignments.urgent;
        const origOver = KOS.assignments.isOverdue;
        const origLeft = KOS.assignments.daysLeft;
        const origCD = KOS.calendar.countdowns;
        KOS.assignments.urgent = () => [
          { id: 1, title: "Overdue A", subject: "compsci" },
          { id: 2, title: "Overdue B", subject: "maths" }
        ];
        KOS.assignments.isOverdue = () => true;
        KOS.assignments.daysLeft = () => -3;
        KOS.calendar.countdowns = () => [
          { kind: "assignment", title: "Regular Asg", days: 2, meta: "Assignment" },
          { kind: "exam", title: "AQA Paper 2 Mock", days: 4, meta: "Mock", ev: { type: "exam" } },
          { kind: "assignment", title: "Later Asg", days: 6, meta: "Assignment" }
        ];
        KOS.show("home");
        await new Promise((r) => setTimeout(r, 120));
        const card = document.querySelector("[data-ui~='cal.countdowns']");
        const titles = [...card.querySelectorAll("[data-ui~='cal.countdown-item'] .k-day-title")].map((x) => x.textContent);
        const dots = [...card.querySelectorAll(".k-days-dot")].map((x) => x.textContent);
        const more = card.querySelector("[data-ui~='home.upcoming-more']")?.textContent || "";
        const link = card.querySelector(".k-home-goals-all, .k-card-head .k-link")?.textContent || "";
        KOS.assignments.urgent = origUrg; KOS.assignments.isOverdue = origOver; KOS.assignments.daysLeft = origLeft;
        KOS.calendar.countdowns = origCD; KOS.store.state.ui.homeUpcoming = prevUp;
        KOS.show("home");
        return { titles, dots, more, link };
      })()`);
      assert(hr11.titles.includes("AQA Paper 2 Mock") && hr11.more === "+2 more" && hr11.link === "Exams & deadlines →" && hr11.dots.every((d) => /^\d+d$/.test(d)),
        "HR-11: Upcoming hid mock exam or lacked +N more / honest link / d unit: " + JSON.stringify(hr11));
    });

    /* ---------------- D · HR-15 & HR-20 (Home) ---------------- */
    step("D · HR-15 / HR-20 (Home): Plan header keeps 'Pacing →' on row 1, wraps titles & all Home touch targets pass 4-edge hit", async () => {
      await setVP(ch, 1440, 900, false);
      await show(ch, "home", undefined, "[data-ui~='pace.home']");
      const hr15 = await ch.evaluate(`(() => {
        const head = document.querySelector(".k-plan-head");
        const title = head.querySelector(".k-card-title").getBoundingClientRect();
        const link = head.querySelector(".k-link").getBoundingClientRect();
        const rowTitle = document.querySelector(".k-plan-title");
        const cs = rowTitle ? getComputedStyle(rowTitle) : null;
        return {
          sameTopRow: Math.abs(title.top - link.top) < 10 && link.left > title.right,
          wrapTitle: cs && cs.whiteSpace !== "nowrap"
        };
      })()`);
      assert(hr15.sameTopRow && hr15.wrapTitle, "HR-15: Plan header wrapped Pacing link or kept nowrap title: " + JSON.stringify(hr15));

      for (const [w, h, dev] of [[820, 1180, "ipad"], [402, 874, "iphone402"], [375, 812, "iphone375"]]) {
        await setVP(ch, w, h, true);
        await show(ch, "home", undefined, "[data-ui~='pace.home']");
        const hits = await ch.evaluate(`(() => {
          ${HIT4_FN}
          const checks = {};
          const sels = [
            ["pace.tick", "[data-ui~='pace.tick']"],
            ["plan.more", ".k-plan-more"],
            ["plan.link", ".k-plan-head .k-link"],
            ["rem.all", "[data-ui~='rem.sum'] .k-card-head .k-link"],
            ["art.chip", "[data-ui~='art.chip']"]
          ];
          for (const [k, s] of sels) {
            const el = document.querySelector(s);
            if (el) checks[k] = hit4(el);
          }
          /* Also check first two pace.tick boxes don't overlap each other */
          const ticks = [...document.querySelectorAll("[data-ui~='pace.tick']")];
          let tickOverlap = false;
          for (let i = 1; i < ticks.length; i++) {
            const a = ticks[i - 1].getBoundingClientRect(), b = ticks[i].getBoundingClientRect();
            if (a.bottom > b.top + 1) tickOverlap = true;
          }
          return { checks, tickOverlap };
        })()`);
        assert(!hits.tickOverlap, `${dev} HR-20: adjacent pace.tick targets overlap`);
        for (const [k, v] of Object.entries(hits.checks)) {
          assert(v.w >= 44 && v.h >= 44 && v.allHits && v.inView,
            `${dev} HR-20 Home (${k}) failed >= 44×44 / 4-edge hit: ${JSON.stringify(v)}`);
        }
      }

      /* Keyboard :focus-visible check on resized Home pace.tick control */
      await setVP(ch, 1440, 900, false);
      await ch.evaluate("document.querySelector('[data-ui~=\"pace.tick\"]').closest('.k-plan-head, .k-plan').querySelector('.k-link').focus()");
      await ch.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
      await ch.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
      await sleep(60);
      const fv = await ch.evaluate(`(() => {
        const ae = document.activeElement;
        if (!ae) return { missing: true };
        const cs = getComputedStyle(ae);
        return { fv: ae.matches(":focus-visible"), outlineW: parseFloat(cs.outlineWidth) || 0, outlineStyle: cs.outlineStyle };
      })()`);
      assert(fv.fv && fv.outlineW > 0 && fv.outlineStyle !== "none",
        "HR-20: Keyboard Tab did not render :focus-visible ring: " + JSON.stringify(fv));
    });

    /* ---------------- E · HR-14, HR-20 (Reports) & HR-25 ---------------- */
    step("E · HR-14 / HR-20 (Reports) / HR-25: Story controls unified, Reports touch targets >= 44×44 + 4-edge hit, thin week masonry", async () => {
      /* Ensure a rich report AND a thin report exist in reportStore for deterministic checks */
      await setVP(ch, 1440, 900, false);
      await ch.evaluate(`(async () => {
        const thinRep = {
          id: "week:2026-10-05", period: "week", start: "2026-10-05", end: "2026-10-11", savedAt: Date.now(),
          facts: {
            period: "week", start: "2026-10-05", end: "2026-10-11",
            stories: ["intro", "study", "recap"],
            study: {
              mins: 180, sessions: 5, days: 4, of: 7, touched: 1, chartDays: true,
              dayMins: [40, 0, 50, 45, 0, 45, 0],
              daySubj: [{ compsci: 40 }, {}, { compsci: 50 }, { maths: 45 }, {}, { compsci: 45 }, {}],
              bySubject: { compsci: 135, maths: 45 },
              topics: [{ key: "compsci:4.2.2.1", sid: "compsci", ref: "4.2.2.1", title: "Queues", mins: 135, reviews: 12, band: "a" }]
            },
            focus: {
              blocks: 5, mins: 180, longest: 45, byDay: [40, 0, 50, 45, 0, 45, 0],
              heatFrom: 7, heat: Array.from({ length: 7 }, (_, d) => Array.from({ length: 17 }, (_, h) => (d < 4 && h === 3 ? 45 : 0))),
              peakHour: 10, peakShare: 60,
              persona: { name: "Steady hand", kanji: "定", fact: "Consistent morning blocks.", stats: [["5", "blocks"], ["45m", "longest"], ["10:00", "peak"]] }
            },
            gov: { streak: 6, rest: 3, xp: 0, gold: 0 }
          }
        };
        await new Promise((res) => KOS.reportStore.putReport(thinRep, res));
      })()`);

      /* HR-25: weekly report page on Mac 1440×900 — no stretched empty space inside Study or Governor */
      await show(ch, "reports", { period: "week", start: "2026-10-05", section: null }, "[data-ui~='reports.grid']");
      const hr25 = await ch.evaluate(`(() => {
        const m = document.querySelector(".k-rp-masonry");
        const cards = [...document.querySelectorAll("[data-ui~='reports.card']")].map((c) => {
          const r = c.getBoundingClientRect();
          const last = c.lastElementChild ? c.lastElementChild.getBoundingClientRect() : r;
          return { title: c.getAttribute("aria-label"), h: Math.round(r.height), emptyTail: Math.round(r.bottom - last.bottom) };
        });
        return { isMasonry: !!m, align: m && getComputedStyle(m).alignItems, cards };
      })()`);
      assert(hr25.isMasonry && hr25.align === "start" && hr25.cards.every((c) => c.emptyTail < 60),
        "HR-25: Thin weekly report still stretches cards with dead space: " + JSON.stringify(hr25));

      /* HR-14: Story player header controls at Mac 1440, iPad landscape 1180, iPad portrait 820, iPhone 402 & 375 */
      for (const [w, h, coarse, dev] of [
        [1440, 900, false, "mac"],
        [1180, 820, true, "ipadl"],
        [820, 1180, true, "ipad"],
        [402, 874, true, "iphone402"],
        [375, 812, true, "iphone375"]
      ]) {
        await setVP(ch, w, h, coarse);
        const st = await ch.evaluate(`(async () => {
          ${HIT4_FN}
          const rep = await new Promise((res) => KOS.reportStore.getReport("week:2026-10-05", (_, r) => res(r)));
          const ctl = KOS.reportStory.open(rep, 0);
          await new Promise((r) => setTimeout(r, 150));
          const sp = document.querySelector("[data-ui~='reports.story-speed']");
          const pa = document.querySelector("[data-ui~='reports.story-pause']");
          const cl = document.querySelector("[data-ui~='reports.story-close']");
          const hs = [sp, pa, cl].map((b) => hit4(b));
          const spR = sp.getBoundingClientRect(), paR = pa.getBoundingClientRect(), clR = cl.getBoundingClientRect();
          const noBtnOverlap = spR.right <= paR.left + 1 && paR.right <= clR.left + 1;
          const chips = [...document.querySelectorAll(".k-rp-st-chip")].map((c) => c.textContent);
          const kj = document.querySelector(".k-rp-st-kanji");
          const kjOp = kj ? parseFloat(getComputedStyle(kj).opacity) : 0;
          ctl.close();
          return { hs, noBtnOverlap, chips, kjOp };
        })()`);
        const minSz = coarse ? 43.5 : 32;
        assert(st.noBtnOverlap && st.hs.every((x) => x.w >= minSz && x.h >= minSz && Math.abs(x.w - x.h) <= 2 && x.allHits && x.inView),
          `${dev} HR-14: Story header buttons failed size/shape/hit4: ${JSON.stringify(st)}`);
        assert(Math.abs(st.hs[0].w - st.hs[1].w) <= 1.5 && Math.abs(st.hs[1].w - st.hs[2].w) <= 1.5,
          `${dev} HR-14: Story header buttons not identical circles: ${JSON.stringify(st.hs)}`);
        assert(st.kjOp <= 0.25, `${dev} HR-14: Kanji opacity too heavy: ${st.kjOp}`);
        assert(!(st.chips.some((c) => /sessions/.test(c)) && st.chips.some((c) => /Focus blocks/.test(c))),
          `${dev} HR-14: Duplicate sessions + Focus blocks chips: ${JSON.stringify(st.chips)}`);
      }

      /* HR-20 (Reports): 4-edge hit testing across iPad portrait & both iPhone widths */
      for (const [w, h, dev] of [[820, 1180, "ipad"], [402, 874, "iphone402"], [375, 812, "iphone375"]]) {
        await setVP(ch, w, h, true);
        await show(ch, "reports", { period: "week", start: "2026-10-05", section: null }, "[data-ui~='reports.crumb']");
        const wkHits = await ch.evaluate(`(() => {
          ${HIT4_FN}
          const out = {};
          for (const [k, s] of [
            ["crumb", "button[data-ui~='reports.crumb']"],
            ["sent", "[data-ui~='reports.words-sent']"],
            ["overview", "[data-ui~='reports.overview-link']"],
            ["share", "[data-ui~='reports.share']"],
            ["export", "[data-ui~='reports.export']"]
          ]) {
            const el = document.querySelector(s);
            if (el) out[k] = hit4(el);
          }
          return out;
        })()`);
        for (const [k, v] of Object.entries(wkHits)) {
          assert(v.w >= 44 && v.h >= 44 && v.allHits && v.inView,
            `${dev} HR-20 Reports week (${k}) failed: ${JSON.stringify(v)}`);
        }

        await show(ch, "reports", { period: "week", start: "2026-10-05", section: "study" }, "[data-ui~='reports.topics-table']");
        const stHit = await ch.evaluate(`(() => {
          ${HIT4_FN}
          const el = document.querySelector(".k-rp-tlink");
          return el ? hit4(el) : { missing: true };
        })()`);
        assert(stHit.w >= 44 && stHit.h >= 44 && stHit.allHits && stHit.inView,
          `${dev} HR-20 Reports Study topic link failed: ${JSON.stringify(stHit)}`);
      }
    });

    /* ---------------- F · CR-22 & ST-15 ---------------- */
    step("F · CR-22 / ST-15: Spine subject switch unclipped at 1180×820; overlay drawer scrolls to active topic, traps & restores focus", async () => {
      await setVP(ch, 1180, 820, true);
      await show(ch, "ref", { subject: "creatives", ref: "W1.1" }, "[data-ui~='study.spine-subjects']");
      const cr22 = await ch.evaluate(`(() => {
        const sp = document.querySelector("[data-ui~='study.spine-subjects']");
        const col = document.querySelector("[data-ui~='study.spine-collapse']");
        const act = sp.querySelector("[aria-pressed='true']");
        const sr = sp.getBoundingClientRect(), ar = act.getBoundingClientRect(), cr = col.getBoundingClientRect();
        return {
          inStrip: ar.left >= sr.left - 1 && ar.right <= sr.right + 1,
          clearOfCollapse: ar.right <= cr.left + 1,
          wrapped: !!sp.closest(".k-scroller")
        };
      })()`);
      assert(cr22.inStrip && cr22.clearOfCollapse && cr22.wrapped,
        "CR-22: Creatives pill still clipped or overlapping collapse button at 1180×820: " + JSON.stringify(cr22));

      for (const [w, h, dev] of [[820, 1180, "ipad"], [402, 874, "iphone402"], [375, 812, "iphone375"]]) {
        await setVP(ch, w, h, true);
        await show(ch, "ref", { subject: "compsci", ref: "4.4.1.3" }, "[data-ui~='study.spine-open']");
        const st15 = await ch.evaluate(`(async () => {
          const openBtn = document.querySelector("[data-ui~='study.spine-open']");
          openBtn.focus();
          openBtn.click();
          await new Promise((r) => setTimeout(r, 220));
          const tree = document.getElementById("tree");
          const cur = tree.querySelector("[data-ui~='study.spine-leaf'][aria-current='page']");
          const tr = tree.getBoundingClientRect(), cr = cur.getBoundingClientRect();
          const role = tree.getAttribute("role"), modal = tree.getAttribute("aria-modal");
          const focusInTree = tree.contains(document.activeElement);
          const focusedCur = document.activeElement === cur;
          const visibleInDrawer = cr.top >= tr.top - 2 && cr.bottom <= tr.bottom + 2;
          document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
          await new Promise((r) => setTimeout(r, 120));
          return {
            role, modal, focusInTree, focusedCur, visibleInDrawer,
            closed: KOS.shell.tree() === "closed",
            clearedRole: !tree.getAttribute("role"),
            focusRestored: document.activeElement === openBtn
          };
        })()`);
        assert(st15.role === "dialog" && st15.modal === "true" && st15.focusInTree && st15.focusedCur && st15.visibleInDrawer && st15.closed && st15.clearedRole && st15.focusRestored,
          `${dev} ST-15: Spine overlay drawer reveal/dialog/focus failed: ${JSON.stringify(st15)}`);
      }
    });

    /* ---------------- G · ST-18, ST-33 & ST-38 ---------------- */
    step("G · ST-18 / ST-33 / ST-38: No '0 started', visible analytics captions without stretch (Graphite & Dawn), Resources URL validation", async () => {
      for (const theme of ["", "atelier-dawn"]) {
        await chEmpty.evaluate(`document.documentElement.dataset.theme = ${JSON.stringify(theme)}`);
        await setVP(chEmpty, 1440, 900, false);
        await show(chEmpty, "subject", "compsci", "[data-ui~='study.analytics-tile']");
        const st = await chEmpty.evaluate(`(() => {
          const foots = [...document.querySelectorAll("[data-ui~='study.unit-foot']")].map((f) => f.textContent);
          const zeroStarted = foots.some((t) => /· 0 started/.test(t));
          const grid = document.querySelector("[data-ui~='study.analytics-grid']");
          const caps = [...document.querySelectorAll("[data-ui~='study.analytics-tile'] [data-ui~='part.caption']")].map((c) => {
            const r = c.getBoundingClientRect();
            return { cls: c.className, w: Math.round(r.width), h: Math.round(r.height), txt: c.textContent };
          });
          const tileH = document.querySelector("[data-ui~='study.analytics-tile']").getBoundingClientRect().height;
          return { zeroStarted, gridFlex: getComputedStyle(grid).flexGrow, caps, tileH: Math.round(tileH) };
        })()`);
        assert(!st.zeroStarted, `${theme} ST-18: Unit card still prints '0 started'`);
        assert(st.caps.length === 4 && st.caps.every((c) => !c.cls.includes("sr-only") && c.w > 20 && c.h >= 12),
          `${theme} ST-33: Analytics captions hidden or sr-only: ${JSON.stringify(st.caps)}`);
        assert(st.gridFlex === "0", `${theme} ST-33: Analytics grid still flexing to stretch tiles: ${st.gridFlex}`);
      }
      await chEmpty.evaluate(`document.documentElement.dataset.theme = ""`);

      /* ST-38: Resources rejects file path & javascript:, normalises bare host to https:// */
      await show(chEmpty, "subject", "maths", "[data-ui~='study.resource-add']");
      const st38 = await chEmpty.evaluate(`(async () => {
        const before = KOS.store.state.resources.items.length;
        document.querySelector("[data-ui~='study.resource-add']").click();
        await new Promise((r) => setTimeout(r, 80));
        const dlg = document.querySelector("[data-ui~='ui.dialog']");
        const name = dlg.querySelector("[aria-label='Resource name']");
        const url = dlg.querySelector("[aria-label='Resource link']");
        const ph = url ? url.placeholder : "";
        const add = dlg.querySelector("button[data-intent~='primary']");
        name.value = "Bad path"; url.value = "/Users/fj/Documents/week1.pdf";
        add.click();
        const afterPath = KOS.store.state.resources.items.length;
        url.value = "javascript:alert(1)";
        add.click();
        const afterJs = KOS.store.state.resources.items.length;
        name.value = "PMT Notes"; url.value = "physicsandmathstutor.com/maths";
        add.click();
        await new Promise((r) => setTimeout(r, 80));
        const saved = KOS.store.state.resources.items.slice(before);
        /* Clean up test item */
        KOS.store.state.resources.items.length = before;
        KOS.store.save();
        return { ph, afterPath: afterPath - before, afterJs: afterJs - before, savedUrl: saved[0] && saved[0].url };
      })()`);
      assert(!/file path/i.test(st38.ph) && st38.afterPath === 0 && st38.afterJs === 0 && st38.savedUrl === "https://physicsandmathstutor.com/maths",
        "ST-38: Resource URL validation/normalisation failed: " + JSON.stringify(st38));
    });

    /* ---------------- H · ST-42 & ST-43 ---------------- */
    step("H · ST-42 / ST-43: Empty topic inspector collapses '—' rows; Review queue formats human date", async () => {
      await setVP(chEmpty, 1440, 900, false);
      await show(chEmpty, "ref", { subject: "compsci", ref: "4.1.1.1" }, "[data-ui~='topic.inspector']");
      const st42 = await chEmpty.evaluate(`(() => {
        const insp = document.querySelector("[data-ui~='topic.inspector']");
        const emp = insp.querySelector("[data-ui~='topic.inspector-empty']");
        const dashes = [...insp.querySelectorAll("[data-ui~='topic.inspector-list'] strong")].filter((s) => s.textContent.trim() === "—").length;
        return { hasEmpty: !!emp, txt: emp ? emp.textContent : "", dashes };
      })()`);
      assert(st42.hasEmpty && /Nothing rated here yet/.test(st42.txt) && st42.dashes === 0,
        "ST-42: Empty topic inspector still prints dash rows: " + JSON.stringify(st42));

      /* ST-43: future scheduled flashcard prints human date, never raw ISO YYYY-MM-DD */
      const st43 = await chEmpty.evaluate(`(async () => {
        const cards = KOS.srs.cardsFor("compsci", "4.2.2.1");
        const k = cards[0].key;
        KOS.store.state.srs[k] = { due: "2026-12-16", ivl: 2, reps: 1, lapses: 0, s: 2, d: 5, last: "2026-12-14", fl: "2026-12-14" };
        KOS.show("ref", { subject: "compsci", ref: "4.2.2.1" });
        await new Promise((r) => setTimeout(r, 150));
        const row = [...document.querySelectorAll("[data-ui~='topic.inspector-list'] li")].find((li) => /Review queue/.test(li.textContent));
        const txt = row ? row.querySelector("strong").textContent : "";
        delete KOS.store.state.srs[k];
        return txt;
      })()`);
      assert(st43 && !/^\d{4}-\d{2}-\d{2}$/.test(st43) && /Wed 16 Dec/.test(st43) && /in 2 days/.test(st43),
        "ST-43: Review queue printed raw ISO date: " + JSON.stringify(st43));
    });

    /* ---------------- Z · Budget, ratchets, lazy index, card lint, discovery ---------------- */
    step("Z · Boot JS <= 5,370,002 B, smoke230 ratcheted (<= 250 keys / 991 ctrls), gen_lazy_index, card_lint & run_smoke", async () => {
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
      console.error(`\nSMOKE234 FAIL — ${failed} of ${steps.length} step(s) failed`);
      process.exitCode = 1;
    } else {
      console.log(`\nSMOKE234 PASS — ${steps.length} / ${steps.length} steps`);
    }
  } finally {
    ch.close();
    chEmpty.close();
    srv.close();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });

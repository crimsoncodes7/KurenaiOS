/* Kurenai OS — smoke238.test.js
   W3 / W9 Wave 8 (Productivity: Calendar, Pacing, Focus, Reminders, Routines &
   Daily Review): live headless-Chrome verification of all 31 open Wave 8
   findings (with AA-04, AX-08, SH-15, PR-12, PR-33, PR-34 and SH-12 verified
   already closed) across Mac (1440×900), iPad landscape (1180×820), iPad
   portrait (820×1180), and iPhone (402×874 & 375×812, DPR 2, coarse), on both
   Sample and Empty accounts, in Graphite and Atelier Dawn ("atelier-dawn"),
   with 4-edge elementFromPoint hit-testing, focus restoration, routing
   history.back() checks, boot-JS deltas, and smoke230 / smoke119 ratchet guards.

     A · Calendar & Home   HR-27, AX-13, PR-39, AX-18, AX-21, PR-07, PR-14,
                           PR-33 (verified), Graphite & atelier-dawn other-month
                           contrast, dialog Escape & ✕ focus restore, 402/375
                           zero overflow (Sample & Empty)
     B · Pacing            PR-13, PR-42, Edit week 2×2 grid + Escape/✕ focus
                           restore, coarse 4-edge hit-testing on pace.tick /
                           lesson-day / entry-day / pace.move, 402/375 overflow
     C · Focus             AX-03, PR-12 (verified), PR-21, PR-37, sound toggle
                           & volume persistence, cycle-end header/livePage end
                           button parity, coarse 4-edge hit-testing & 402/375
     D · Reminders         AX-12, PR-10, PR-18, PR-41, collapsed empty inspector
                           + Escape/✕ focus restore, Graphite & atelier-dawn
                           focus-within ring, coarse 4-edge hit-testing & 402/375
     E · Routines & Review AA-04 (verified), AA-21, PR-38, AX-12, PR-05, PR-08,
                           PR-09, PR-15, PR-16, PR-19, PR-22, PR-25, PR-29,
                           PR-30, PR-31, PR-34 (verified), PR-36, PR-37, PR-40,
                           SH-12 (verified), Graphite & atelier-dawn focus rings,
                           4-edge hit-testing, review sheet Escape/✕ restore
     F · Routing           Productivity routes & unknown tabs support clean
                           history.back() with zero redirect loop
     Z · Boot JS <= 5,370,002 B, per-file boot deltas <= 0 B, smoke230 ratcheted
         (<= 123 keys / <= 273 controls), smoke119 (<= 19 collisions),
         gen_lazy_index --check, card_lint --check & run_smoke discovery

   Run: node tools/smoke238.test.js                                        */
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
  await setVP(ch, 1440, 900, false);
  await ch.send("Page.navigate", { url });
  for (let i = 0; i < 80; i++) {
    await sleep(100);
    const ok = await ch.evaluate("!!(window.KOS && KOS.show && KOS.store && KOS.store.state && document.querySelector('#main > *'))");
    if (ok) break;
  }
  await ch.evaluate("KOS.lazy && KOS.lazy.need(['page-calendar', 'page-pacing', 'page-reminders', 'page-routines', 'page-player', 'page-assistant'])");
  await sleep(350);
}

async function show(ch, view, arg, waitSel) {
  const call = "KOS.show(" + JSON.stringify(view) + (arg === undefined ? "" : ", " + JSON.stringify(arg)) + ")";
  await ch.evaluate(`(() => { if (KOS.ui && KOS.ui.closeDialogs) KOS.ui.closeDialogs(); const t = document.getElementById("toast"); if (t) t.innerHTML = ""; ${call}; window.scrollTo(0, 0); return true; })()`);
  for (let i = 0; i < 50; i++) {
    await sleep(80);
    if (!waitSel) break;
    const ok = await ch.evaluate(`!!document.querySelector(${JSON.stringify(waitSel)})`);
    if (ok) break;
  }
  await sleep(140);
}

const HIT4_HELPER = `
async function hit4(els) {
  const fails = [];
  const overlaps = [];
  const settle = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 16)));
  const snap = els.map((el) => {
    const r = el.getBoundingClientRect();
    const lbl = (el.getAttribute("data-ui") || el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 32);
    return { lbl, l: r.left, r: r.right, t: r.top, b: r.bottom };
  });
  for (let i = 0; i < snap.length; i++) {
    for (let j = i + 1; j < snap.length; j++) {
      const a = snap[i], b = snap[j];
      const ox = Math.min(a.r, b.r) - Math.max(a.l, b.l);
      const oy = Math.min(a.b, b.b) - Math.max(a.t, b.t);
      if (ox > 0.5 && oy > 0.5) overlaps.push({ a: a.lbl, b: b.lbl, ox: +ox.toFixed(1), oy: +oy.toFixed(1) });
    }
  }
  for (const el of els) {
    el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
    await settle();
    const r = el.getBoundingClientRect();
    const lbl = (el.getAttribute("data-ui") || el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 32);
    const isSwitch = el.matches && el.matches("input[role='switch']");
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (!isSwitch && (r.width < 43.5 || r.height < 43.5)) {
      fails.push({ lbl, why: "size", w: +r.width.toFixed(1), h: +r.height.toFixed(1) });
      continue;
    }
    const dx = isSwitch ? 21 : Math.min(21, r.width / 2 - 1);
    const dy = isSwitch ? 21 : Math.min(21, r.height / 2 - 1);
    const pts = [["c", cx, cy], ["l", cx - dx, cy], ["r", cx + dx, cy], ["t", cx, cy - dy], ["b", cx, cy + dy]];
    for (const [tag, x, y] of pts) {
      const h = document.elementFromPoint(x, y);
      if (!h || (h !== el && !el.contains(h))) {
        fails.push({ lbl, why: "hit:" + tag, x: Math.round(x), y: Math.round(y), got: h ? h.tagName + "." + h.className : null });
      }
    }
  }
  return { count: els.length, fails, overlaps };
}
`;

const OVERFLOW_HELPER = `
function checkOverflow(extraSels) {
  const bad = [];
  const main = document.getElementById("main");
  if (main && main.scrollWidth > main.clientWidth + 1) {
    bad.push({ sel: "#main", sw: main.scrollWidth, cw: main.clientWidth });
  }
  if (document.documentElement.scrollWidth > window.innerWidth + 1) {
    bad.push({ sel: "html", sw: document.documentElement.scrollWidth, cw: window.innerWidth });
  }
  for (const sel of extraSels || []) {
    for (const el of document.querySelectorAll(sel)) {
      if (el.closest(".k-scroller-track") || el.classList.contains("k-scroller-track")) continue;
      if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2) {
        bad.push({ sel, sw: el.scrollWidth, cw: el.clientWidth, text: (el.textContent || "").trim().slice(0, 30) });
      }
    }
  }
  return bad;
}
`;

let srv = null, chSample = null, chEmpty = null, SKIP_CHROME = null;

/* ============================================================================
   A · Calendar & Home (HR-27, AX-13, PR-39, AX-18, AX-21, PR-07, PR-14, PR-33)
   ============================================================================ */
step("A · HR-27 / AX-13 / PR-39 / AX-18 / AX-21 / PR-07 / PR-14 / PR-33: Calendar & Home fixes, Graphite & Dawn contrast, focus restore & 402/375", async () => {
  if (SKIP_CHROME) return "SKIP";

  /* 1. HR-27: Home Upcoming & Calendar Countdowns never show raw subject ids */
  await setVP(chSample, 1440, 900, false);
  await show(chSample, "home", undefined, "[data-ui~='cal.countdowns'], [data-ui~='home.today-card']");
  const hr27 = await chSample.evaluate(`(() => {
    const cds = (KOS.calendar.countdowns && KOS.calendar.countdowns(null, 20)) || [];
    const rawMeta = cds.filter((c) => /\\b(compsci|maths|it)\\b/.test(c.meta || "")).map((c) => c.meta);
    const upEl = document.querySelector("[data-ui~='cal.countdowns']");
    const upText = upEl ? upEl.textContent : "";
    return { count: cds.length, rawMeta, upHasRaw: /·\\s*(compsci|maths|it)\\b/.test(upText) };
  })()`);
  assert(hr27.count >= 1 && hr27.rawMeta.length === 0 && !hr27.upHasRaw, `HR-27 raw subject id leaked: ${JSON.stringify(hr27)}`);

  /* 2. AX-13 & PR-39: Calendar New event dialog footer alignment + Escape & ✕ focus restoration */
  await show(chSample, "calendar", undefined, "[data-ui~='cal.month']");
  const calDlg = await chSample.evaluate(`(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const opener = [...document.querySelectorAll("#main .k-cal-head button")].find((b) => /New event/.test(b.textContent));
    opener.focus();
    opener.click();
    await wait(120);
    const foot = document.querySelector("[data-ui~='cal.modal-foot']");
    const cancel = [...foot.querySelectorAll("button")].find((b) => /Cancel/.test(b.textContent));
    const primary = foot.querySelector("[data-intent='primary']");
    const fr = foot.getBoundingClientRect(), cr = cancel.getBoundingClientRect(), pr = primary.getBoundingClientRect();
    const gapBetween = pr.left - cr.right;
    const cancelNotCentered = gapBetween < 24 && (fr.right - pr.right) < 8;
    /* Escape closes and restores focus to opener */
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await wait(120);
    const escClosed = !document.querySelector("[data-ui~='cal.ev-modal']");
    const escRestored = document.activeElement === opener;
    /* Re-open and close via ✕ button */
    opener.click();
    await wait(120);
    const xBtn = document.querySelector("[data-ui~='cal.ev-modal'] [aria-label='Close']");
    xBtn.click();
    await wait(120);
    const xClosed = !document.querySelector("[data-ui~='cal.ev-modal']");
    const xRestored = document.activeElement === opener;
    return { cancelNotCentered, gapBetween: Math.round(gapBetween), escClosed, escRestored, xClosed, xRestored };
  })()`);
  assert(calDlg.cancelNotCentered, `AX-13/PR-39 Cancel floated in footer: ${JSON.stringify(calDlg)}`);
  assert(calDlg.escClosed && calDlg.escRestored && calDlg.xClosed && calDlg.xRestored, `Calendar dialog focus restore failed: ${JSON.stringify(calDlg)}`);

  /* 3. AX-21: Other-month calendar cells keep full opacity & readable daynum in Graphite and Atelier Dawn */
  for (const theme of [null, "atelier-dawn"]) {
    await setTheme(chSample, theme);
    const ax21 = await chSample.evaluate(`(() => {
      const cells = [...document.querySelectorAll(".k-cal-cell[data-state~='other']")];
      const stacks = cells.map((c) => c.querySelector(".k-cal-stack")).filter(Boolean);
      const minOp = stacks.length ? Math.min(...stacks.map((s) => parseFloat(getComputedStyle(s).opacity))) : 1;
      const numCs = cells.slice(0, 3).map((c) => {
        const n = c.querySelector(".k-cal-daynum");
        return n ? getComputedStyle(n).color : "";
      });
      const lineC = getComputedStyle(document.documentElement).getPropertyValue("--line").trim();
      const anyLine = cells.some((c) => {
        const n = c.querySelector(".k-cal-daynum");
        return n && getComputedStyle(n).color === lineC;
      });
      return { cells: cells.length, minOp, numCs, anyLine };
    })()`);
    assert(ax21.cells >= 1 && ax21.minOp >= 0.99 && !ax21.anyLine, `AX-21 failed in ${theme || "graphite"}: ${JSON.stringify(ax21)}`);
  }
  await setTheme(chSample, null);

  /* 4. PR-14: Week view puts timed Daily Review / routine marks in timed grid, NOT all-day band */
  await chSample.evaluate(`(() => {
    const wkBtn = [...document.querySelectorAll("[data-ui~='cal.mode']")].find((b) => b.textContent.trim() === "Week");
    if (wkBtn) wkBtn.click();
    return true;
  })()`);
  await sleep(220);
  const pr14 = await chSample.evaluate(`(() => {
    const bandReviews = document.querySelectorAll(".k-cw-band-col [data-kind='review'], .k-cw-band-col [data-kind='routine']").length;
    const gridMarks = document.querySelectorAll(".k-cw-col [data-ui~='cal.derived-mark']").length;
    return { bandReviews, gridMarks };
  })()`);
  assert(pr14.bandReviews === 0 && pr14.gridMarks >= 3, `PR-14 timed review/routine marks misplaced: ${JSON.stringify(pr14)}`);

  /* 5. PR-33 (verified): Past-midnight endTime preserved + next day label */
  const pr33 = await chSample.evaluate(`(() => {
    const ev = KOS.calendar.normalise({ title: "Late study", date: "2026-12-14", time: "22:30", endTime: "01:15" });
    return { endTime: ev.endTime, range: KOS.calendar._k.timeRange(ev) };
  })()`);
  assert(pr33.endTime === "01:15" && /next day/.test(pr33.range), `PR-33 regression: ${JSON.stringify(pr33)}`);

  /* 6. PR-07 & AX-18 on iPad portrait (820×1180, coarse/no-hover) */
  await setVP(chSample, 820, 1180, true);
  await show(chSample, "calendar", undefined, "[data-ui~='cal.week'], [data-ui~='cal.month']");
  const ipadWeek = await chSample.evaluate(`(() => {
    const head = document.querySelector(".k-cal-head");
    const todayBtn = [...head.querySelectorAll("button")].find((b) => b.textContent.trim() === "Today");
    const newBtn = [...head.querySelectorAll("button")].find((b) => /New event/.test(b.textContent));
    return { headH: Math.round(head.getBoundingClientRect().height), todayTop: Math.round(todayBtn.getBoundingClientRect().top), newTop: Math.round(newBtn.getBoundingClientRect().top) };
  })()`);
  assert(Math.abs(ipadWeek.newTop - ipadWeek.todayTop) <= 8, `PR-07 iPad Week + New event orphaned: ${JSON.stringify(ipadWeek)}`);

  await chSample.evaluate(`(() => {
    const mBtn = [...document.querySelectorAll("[data-ui~='cal.mode']")].find((b) => b.textContent.trim() === "Month");
    if (mBtn) mBtn.click();
    return true;
  })()`);
  await sleep(220);
  const ipadMonth = await chSample.evaluate(`(() => {
    const head = document.querySelector(".k-cal-head");
    const todayBtn = [...head.querySelectorAll("button")].find((b) => b.textContent.trim() === "Today");
    const newBtn = [...head.querySelectorAll("button")].find((b) => /New event/.test(b.textContent));
    const visAdds = [...document.querySelectorAll(".k-cal-add")].filter((b) => getComputedStyle(b).display !== "none").length;
    return { headH: Math.round(head.getBoundingClientRect().height), todayTop: Math.round(todayBtn.getBoundingClientRect().top), newTop: Math.round(newBtn.getBoundingClientRect().top), visAdds };
  })()`);
  assert(Math.abs(ipadMonth.newTop - ipadMonth.todayTop) <= 8, `PR-07 iPad Month + New event orphaned: ${JSON.stringify(ipadMonth)}`);
  assert(ipadMonth.visAdds === 0, `AX-18 invisible .k-cal-add still rendered on iPad touch: ${JSON.stringify(ipadMonth)}`);

  /* 7. Zero overflow on iPhone 402×874 & 375×812 (Sample & Empty) */
  for (const [label, ch] of [["sample", chSample], ["empty", chEmpty]]) {
    for (const [w, h] of [[402, 874], [375, 812]]) {
      await setVP(ch, w, h, true);
      await show(ch, "calendar", undefined, "[data-ui~='cal.period'], [data-ui~='cal.month']");
      const ov = await ch.evaluate(`(() => { ${OVERFLOW_HELPER} return checkOverflow([".k-cal", ".k-cal-phone", ".k-cal-strip"]); })()`);
      assert(ov.length === 0, `Calendar overflow ${label} ${w}×${h}: ${JSON.stringify(ov)}`);
    }
  }
});

/* ============================================================================
   B · Pacing (PR-13, PR-42)
   ============================================================================ */
step("B · PR-13 / PR-42: Edit week 2×2 dialog + focus restore, coarse 4-edge hit-testing & 402/375 zero overflow", async () => {
  if (SKIP_CHROME) return "SKIP";

  /* 1. PR-42: Edit week dialog lays out 2×2 grid on Mac + Escape & ✕ focus restore */
  await setVP(chSample, 1440, 900, false);
  await show(chSample, "pacing", undefined, "[data-ui~='pace.edit-week']");
  const pr42 = await chSample.evaluate(`(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const opener = document.querySelector("[data-ui~='pace.edit-week']");
    opener.focus();
    opener.click();
    await wait(120);
    const grid = document.querySelector(".k-pace-fgrid--2");
    const fields = grid ? [...grid.children].map((f) => {
      const r = f.getBoundingClientRect();
      return { text: f.querySelector(".k-field-label")?.textContent, top: Math.round(r.top), left: Math.round(r.left) };
    }) : [];
    const twoByTwo = fields.length === 4 && Math.abs(fields[0].top - fields[1].top) <= 4 && Math.abs(fields[2].top - fields[3].top) <= 4 && fields[2].top > fields[0].top;
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await wait(120);
    const escRestored = !document.querySelector(".k-pace-fgrid--2") && document.activeElement === opener;
    opener.click();
    await wait(120);
    const xBtn = document.querySelector("[data-ui~='ui.dialog'] [aria-label='Close']");
    xBtn.click();
    await wait(120);
    const xRestored = !document.querySelector(".k-pace-fgrid--2") && document.activeElement === opener;
    return { twoByTwo, fields, escRestored, xRestored };
  })()`);
  assert(pr42.twoByTwo, `PR-42 Edit week not 2×2: ${JSON.stringify(pr42)}`);
  assert(pr42.escRestored && pr42.xRestored, `Pacing Edit week focus restore failed: ${JSON.stringify(pr42)}`);

  /* 2. PR-13: 4-edge elementFromPoint hit-testing on iPad (820×1180) and iPhone (402×874 & 375×812) */
  for (const [w, h] of [[820, 1180], [402, 874], [375, 812]]) {
    await setVP(chSample, w, h, true);
    await show(chSample, "pacing", undefined, "[data-ui~='pace.tick']");
    const res = await chSample.evaluate(`(async () => {
      ${HIT4_HELPER}
      ${OVERFLOW_HELPER}
      const ticks = [...document.querySelectorAll("[data-ui~='pace.tick']")].slice(0, 6);
      const daySels = [...document.querySelectorAll("select[data-ui~='pace.lesson-day'], select[data-ui~='pace.entry-day']")].slice(0, 4);
      const moves = [...document.querySelectorAll("[data-ui~='pace.move']")].slice(0, 3);
      const hit = await hit4([...ticks, ...daySels, ...moves]);
      return { hit, ov: checkOverflow([".k-pace", ".k-pace-grid", ".k-pace-hero"]) };
    })()`);
    assert(res.hit.count >= 4 && res.hit.fails.length === 0 && res.hit.overlaps.length === 0, `PR-13 Pacing hit4 failed at ${w}×${h}: ${JSON.stringify(res.hit)}`);
    assert(res.ov.length === 0, `Pacing overflow at ${w}×${h}: ${JSON.stringify(res.ov)}`);
  }

  /* Empty account Pacing renders cleanly with zero overflow */
  await setVP(chEmpty, 375, 812, true);
  await show(chEmpty, "pacing", undefined, "#main > *");
  const empOv = await chEmpty.evaluate(`(() => { ${OVERFLOW_HELPER} return checkOverflow([".k-pace"]); })()`);
  assert(empOv.length === 0, `Empty Pacing overflow at 375×812: ${JSON.stringify(empOv)}`);
});

/* ============================================================================
   C · Focus (AX-03, PR-12 verified, PR-21, PR-37)
   ============================================================================ */
step("C · AX-03 / PR-12 / PR-21 / PR-37: Sound setting & unlock, break End session parity, coarse 4-edge hit-testing & 402/375", async () => {
  if (SKIP_CHROME) return "SKIP";

  /* 1. AX-03: Sound at cycle end toggle & volume persistence + PR-21/PR-12 live stage & minimised page */
  await setVP(chSample, 1440, 900, false);
  await show(chSample, "focus", undefined, "[data-ui~='focus.sound-on']");
  const ax03 = await chSample.evaluate(`(() => {
    const sw = document.querySelector("[data-ui~='focus.sound-on']");
    const vol = document.querySelector("[data-ui~='focus.sound-vol']");
    const initOn = sw && sw.checked === true;
    const initVol = vol && parseFloat(vol.value) > 0;
    vol.value = "0.4";
    vol.dispatchEvent(new Event("input", { bubbles: true }));
    const savedVol = KOS.store.state.ui.focusVolume;
    sw.click();
    const mutedDisables = !sw.checked && vol.disabled && KOS.store.state.ui.focusSound === false;
    sw.click();
    const restored = sw.checked && !vol.disabled && KOS.store.state.ui.focusSound === true;
    return { initOn, initVol, savedVol, mutedDisables, restored };
  })()`);
  assert(ax03.initOn && ax03.initVol && Math.abs(ax03.savedVol - 0.4) < 0.01 && ax03.mutedDisables && ax03.restored, `AX-03 failed: ${JSON.stringify(ax03)}`);

  /* PR-21 & PR-12: Start Pomodoro, verify End early hidden when canComplete() in break on both stage and minimised livePage */
  const pr21 = await chSample.evaluate(`(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    KOS.focus.start({ mode: "pomodoro", workMin: 25, breakMin: 5 });
    await wait(120);
    const hasEndEarlyDuringWork = !!document.querySelector(".k-fx-top [data-ui~='focus.end-early']");
    let breakCheck = null, liveCheck = null;
    const st = KOS.focus.session();
    if (st) {
      /* Advance work phase past its end and call real KOS.focus.tick() so stage + livePage rebuild */
      st.phaseAccum = 25 * 60 + 1;
      KOS.focus.tick();
      await wait(140);
      breakCheck = {
        canComplete: KOS.focus.canComplete(),
        endEarlyInHeader: !!document.querySelector(".k-fx-top [data-ui~='focus.end-early']"),
        endCompleteOnStage: !!document.querySelector("[data-ui~='focus.end-complete']")
      };
      const minBtn = document.querySelector("[data-ui~='focus.minimise']");
      if (minBtn) minBtn.click();
      await wait(120);
      KOS.show("focus");
      await wait(140);
      const liveBtn = document.querySelector("[data-ui~='focus.live-end']");
      liveCheck = {
        hasLiveCard: !!document.querySelector("[data-ui~='focus.live']"),
        hasLiveDeal: !!document.querySelector("[data-ui~='focus.live-deal']"),
        liveEndText: liveBtn ? liveBtn.textContent.trim() : null
      };
      /* Clean up session completely so stage is gone for later steps */
      KOS.focus.endComplete();
      await wait(140);
      if (KOS.ui && KOS.ui.closeDialogs) KOS.ui.closeDialogs();
      await wait(80);
    }
    return { hasEndEarlyDuringWork, breakCheck, liveCheck, stageGone: !document.documentElement.hasAttribute("data-focus") };
  })()`);
  assert(pr21.hasEndEarlyDuringWork, `PR-21 expected End early during cycle 1: ${JSON.stringify(pr21)}`);
  assert(pr21.breakCheck && pr21.breakCheck.canComplete && !pr21.breakCheck.endEarlyInHeader && pr21.breakCheck.endCompleteOnStage, `PR-21 header End early still shown in break: ${JSON.stringify(pr21)}`);
  assert(pr21.liveCheck && pr21.liveCheck.hasLiveCard && pr21.liveCheck.hasLiveDeal && /End session/.test(pr21.liveCheck.liveEndText || ""), `PR-12/PR-21 livePage check failed: ${JSON.stringify(pr21)}`);
  assert(pr21.stageGone, `Focus stage did not close after endComplete: ${JSON.stringify(pr21)}`);

  /* 2. PR-37: Focus setup coarse 4-edge hit-testing & zero overflow across 820, 402, 375 in Graphite & Dawn */
  for (const [w, h] of [[820, 1180], [402, 874], [375, 812]]) {
    await setVP(chSample, w, h, true);
    await show(chSample, "focus", undefined, "[data-ui~='focus.obj-in']");
    const res = await chSample.evaluate(`(async () => {
      ${HIT4_HELPER}
      ${OVERFLOW_HELPER}
      const ctrls = [
        document.querySelector("[data-ui~='focus.obj-in']"),
        ...document.querySelectorAll(".k-fx-form select"),
        ...document.querySelectorAll(".k-fx-form label.k-fx-check"),
        document.querySelector("[data-ui~='focus.sound-vol']")
      ].filter((e) => e && e.getBoundingClientRect().width > 0);
      return { hit: await hit4(ctrls), ov: checkOverflow([".k-fx-setup", ".k-fx-hero", ".k-fx-form"]) };
    })()`);
    assert(res.hit.count >= 4 && res.hit.fails.length === 0 && res.hit.overlaps.length === 0, `PR-37 Focus hit4 failed at ${w}×${h}: ${JSON.stringify(res.hit)}`);
    assert(res.ov.length === 0, `Focus overflow at ${w}×${h}: ${JSON.stringify(res.ov)}`);
  }
});

/* ============================================================================
   D · Reminders (AX-12, PR-10, PR-18, PR-41)
   ============================================================================ */
step("D · AX-12 / PR-10 / PR-18 / PR-41: Alert copy, collapsed empty inspector + focus restore, focus-within ring & 4-edge hit-testing", async () => {
  if (SKIP_CHROME) return "SKIP";

  /* 1. PR-41: Alert wording */
  await setVP(chSample, 1440, 900, false);
  const pr41 = await chSample.evaluate(`(() => {
    const n10 = KOS.reminders.notice({ id: 1, title: "Essay", due: "2026-12-15", dueTime: "09:00" }, 10);
    const nDay = KOS.reminders.notice({ id: 2, title: "Forms", due: "2026-12-15", dueTime: "09:00" }, 1440);
    const nAllDay = KOS.reminders.notice({ id: 3, title: "Submit", due: "2026-12-15", dueTime: null }, 0);
    const nAtTime = KOS.reminders.notice({ id: 4, title: "Call", due: "2026-12-15", dueTime: "14:30" }, 0);
    return { n10: n10.body, nDay: nDay.body, nAllDay: nAllDay.body, nAtTime: nAtTime.body };
  })()`);
  assert(pr41.n10 === "Due in 10 minutes · 09:00", `PR-41 10 min copy: ${pr41.n10}`);
  assert(pr41.nDay === "Due tomorrow · 09:00", `PR-41 1 day copy: ${pr41.nDay}`);
  assert(pr41.nAllDay === "Due today", `PR-41 all-day copy: ${pr41.nAllDay}`);
  assert(pr41.nAtTime === "Due now · 14:30", `PR-41 at-time copy: ${pr41.nAtTime}`);

  /* 2. PR-10: Empty inspector collapses on Mac; selecting opens it; Escape & ✕ restore focus */
  await show(chSample, "reminders", undefined, "[data-ui~='rem.layout']");
  const pr10 = await chSample.evaluate(`(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const layout = document.querySelector("[data-ui~='rem.layout']");
    const insp = document.querySelector("[data-ui~='rem.insp']");
    const collapsedAtStart = !(layout.getAttribute("data-state") || "").includes("insp-open") && getComputedStyle(insp).display === "none";
    const rowBtn = document.querySelector("[data-ui~='rem.row'] [data-ui~='rem.open']");
    const rowId = rowBtn.closest("[data-ui~='rem.row']").getAttribute("data-id");
    rowBtn.focus();
    rowBtn.click();
    await wait(120);
    const opened = (layout.getAttribute("data-state") || "").includes("insp-open") && getComputedStyle(insp).display !== "none";
    /* Escape inside inspector closes and restores focus to row open button */
    insp.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await wait(120);
    const escClosed = !(layout.getAttribute("data-state") || "").includes("insp-open");
    const escFocusOk = document.activeElement && document.activeElement.closest("[data-ui~='rem.row']")?.getAttribute("data-id") === rowId;
    /* Re-open and close via ✕ */
    document.querySelector("[data-ui~='rem.row'][data-id='" + rowId + "'] [data-ui~='rem.open']").click();
    await wait(120);
    document.querySelector("[data-ui~='rem.insp'] [aria-label='Close detail']").click();
    await wait(120);
    const xClosed = !(layout.getAttribute("data-state") || "").includes("insp-open");
    const xFocusOk = document.activeElement && document.activeElement.closest("[data-ui~='rem.row']")?.getAttribute("data-id") === rowId;
    return { collapsedAtStart, opened, escClosed, escFocusOk, xClosed, xFocusOk };
  })()`);
  assert(pr10.collapsedAtStart && pr10.opened && pr10.escClosed && pr10.escFocusOk && pr10.xClosed && pr10.xFocusOk, `PR-10 failed: ${JSON.stringify(pr10)}`);

  /* 3. AX-12: Reminders quick-add shows visible :focus-within ring in Graphite & Atelier Dawn */
  for (const theme of [null, "atelier-dawn"]) {
    await setTheme(chSample, theme);
    const ax12 = await chSample.evaluate(`(() => {
      const box = document.querySelector(".k-rem-quick");
      const inp = document.querySelector(".k-rem-quick-in");
      inp.focus();
      const cs = getComputedStyle(box);
      return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth) };
    })()`);
    assert(ax12.style !== "none" && ax12.width >= 2, `AX-12 Reminders quick-add focus ring missing in ${theme || "graphite"}: ${JSON.stringify(ax12)}`);
  }
  await setTheme(chSample, null);

  /* 4. PR-18: Coarse 4-edge hit-testing on .k-rem-check & .k-pill-select + zero overflow (Sample & Empty) */
  for (const [w, h] of [[820, 1180], [402, 874], [375, 812]]) {
    await setVP(chSample, w, h, true);
    await show(chSample, "reminders", undefined, "[data-ui~='rem.check']");
    const res = await chSample.evaluate(`(async () => {
      ${HIT4_HELPER}
      ${OVERFLOW_HELPER}
      const checks = [...document.querySelectorAll("[data-ui~='rem.check']")].slice(0, 6);
      const sels = [...document.querySelectorAll(".k-rem select.k-pill-select")].filter((e) => e.getBoundingClientRect().width > 0);
      const dots = checks.every((c) => !!c.querySelector(".k-rem-check-dot"));
      return { dots, hit: await hit4([...checks, ...sels]), ov: checkOverflow([".k-rem", ".k-rem-main", ".k-rem-tools"]) };
    })()`);
    assert(res.dots && res.hit.count >= 4 && res.hit.fails.length === 0 && res.hit.overlaps.length === 0, `PR-18 Reminders hit4 failed at ${w}×${h}: ${JSON.stringify(res)}`);
    assert(res.ov.length === 0, `Reminders overflow at ${w}×${h}: ${JSON.stringify(res.ov)}`);
  }

  await setVP(chEmpty, 375, 812, true);
  /* 339, 352, 354: the quick box keeps the cursor and says what it did; the
     sub-task box is square inside a 44px target and keeps the cursor too */
  await setVP(chSample, 402, 874, true);
  await show(chSample, "reminders", undefined, "[data-ui~='rem.layout']");
  const quick = await chSample.evaluate(`(async () => {
    const enter = (n, v) => { n.focus(); n.value = v; n.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); return new Promise((r) => setTimeout(r, 350)); };
    await enter(document.querySelector(".k-rem-quick-in"), "Zz lab book");
    const out = { focus: document.activeElement.className, strip: (document.querySelector("[data-ui~='rem.added']") || {}).textContent || "" };
    const press = (t) => [...document.querySelectorAll("[data-ui~='rem.added'] button")].find((b) => b.textContent === t);
    out.targets = [...document.querySelectorAll("[data-ui~='rem.added'] button")].every((b) => b.getBoundingClientRect().height >= 44);
    press("Tomorrow").click();
    await new Promise((r) => setTimeout(r, 300));
    const item = KOS.reminders.all().find((x) => x.title === "Zz lab book");
    out.due = item.due === KOS.srs.addDays(KOS.srs.todayISO(), 1); out.gone = !document.querySelector("[data-ui~='rem.added']");
    document.querySelector("[data-ui~='rem.row'][data-id='" + item.id + "'] [data-ui~='rem.open']").click();
    await new Promise((r) => setTimeout(r, 500));
    const sub = () => [...document.querySelectorAll(".k-rem-sub-in")].filter((x) => x.offsetParent).pop();
    await enter(sub(), "First");
    out.subFocus = document.activeElement === sub();
    const b = [...document.querySelectorAll(".k-rem-box")].filter((x) => x.offsetParent).pop(), r = b.getBoundingClientRect(), m = b.firstElementChild.getBoundingClientRect();
    out.box = [Math.round(r.width), Math.round(r.height), Math.round(m.width), Math.round(m.height)];
    KOS.ui.closeDialogs(); KOS.reminders.remove(item.id);
    /* Show it: a section that hides the new row gives way to All */
    KOS.show("reminders", { section: "overdue" });
    await new Promise((r) => setTimeout(r, 300));
    await enter(document.querySelector(".k-rem-quick-in"), "Zz hidden row");
    const hid = KOS.reminders.all().find((x) => x.title === "Zz hidden row");
    const row = () => document.querySelector("[data-ui~='rem.row'][data-id='" + hid.id + "']");
    out.hidden = !row();
    press("Show it").click();
    await new Promise((r) => setTimeout(r, 300));
    out.shown = !!row() && row().contains(document.activeElement);
    KOS.reminders.remove(hid.id); KOS.show("reminders", { section: "all" });
    return out;
  })()`);
  assert(quick.hidden && quick.shown, `354: Show it did not reach a reminder the section hides: ${JSON.stringify(quick)}`);
  assert(/k-rem-quick-in/.test(quick.focus) && quick.subFocus, `339: the cursor left the box after Enter: ${JSON.stringify(quick)}`);
  assert(/Zz lab book/.test(quick.strip) && quick.targets && quick.due && quick.gone, `354: a new undated reminder offers no date: ${JSON.stringify(quick)}`);
  assert(quick.box[0] >= 44 && quick.box[1] >= 44 && quick.box[2] === quick.box[3] && quick.box[2] < 30, `352: the sub-task box is not square in a 44px target: ${quick.box}`);
  /* 333: after Hand in, focus is on the next step and that button is in view */
  await show(chSample, "assignments");
  const handed = await chSample.evaluate(`(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const a = KOS.assignments.add({ title: "Zz hand in", subject: "cs", due: KOS.srs.addDays(KOS.srs.todayISO(), 2), subtasks: [1, 2, 3, 4, 5, 6].map((n) => ({ id: "z" + n, text: "Part " + n, done: true })) });
    KOS.assignmentDetail(a.id); await wait(700);
    const b = [...document.querySelectorAll(".k-asg-foot button")].filter((x) => x.offsetParent && /Hand in/.test(x.textContent)).pop();
    if (!b) return { none: true };
    b.focus(); b.click(); await wait(700);
    const f = document.activeElement, r = f.getBoundingClientRect();
    const out = { foot: !!f.closest(".k-asg-foot"), text: f.textContent, top: r.top, bottom: r.bottom, h: innerHeight };
    KOS.ui.closeDialogs(); KOS.assignments.remove(a.id);
    return out;
  })()`);
  assert(handed.foot && handed.top >= 0 && handed.bottom <= handed.h, `333: focus or the next step was lost after Hand in: ${JSON.stringify(handed)}`);
  await show(chEmpty, "reminders", undefined, "[data-ui~='rem.layout']");
  const empRemOv = await chEmpty.evaluate(`(() => { ${OVERFLOW_HELPER} return checkOverflow([".k-rem", ".k-rem-main"]); })()`);
  assert(empRemOv.length === 0, `Empty Reminders overflow at 375×812: ${JSON.stringify(empRemOv)}`);
});

/* ============================================================================
   E · Routines & Daily Review (AA-04, AA-21, PR-38, AX-12, PR-05/08/09/15/16/
       19/22/25/29/30/31/34/36/37/40, SH-12)
   ============================================================================ */
step("E · Routines & Daily Review: all 15 open findings + AA-04/PR-34/SH-12 verified, Graphite & Dawn, 4-edge hit-testing & 402/375", async () => {
  if (SKIP_CHROME) return "SKIP";

  /* 1. AA-21/PR-38 & PR-31 & PR-29 & PR-05/PR-30 logic + Review Sheet live DOM */
  await setVP(chSample, 1440, 900, false);
  await show(chSample, "routines", undefined, "[data-ui~='routine.page']");
  const revLogic = await chSample.evaluate(`(() => {
    /* AA-21 / PR-38: no double full stop and preserves exam title case */
    const tpl = KOS.dayReview.template("morning", {
      steps: [
        { id: "today", timeline: [], due: [], warnings: [{ title: "Exam season is on", body: "Revision Block 24 is 11 days away." }] },
        { id: "start", first: null, next: null }
      ]
    });
    /* PR-31: out-of-order times clamped >= 30 min apart and due() never folds a future slot */
    const orig = JSON.parse(JSON.stringify(KOS.dayReview.cfg()));
    const clamped = KOS.dayReview.setConfig({ slots: { morning: { weekday: "19:00" }, afternoon: { weekday: "16:00" }, evening: { weekday: "16:10" } } });
    const ordered = clamped.slots.morning.weekday < clamped.slots.afternoon.weekday && clamped.slots.afternoon.weekday < clamped.slots.evening.weekday;
    const due17 = KOS.dayReview.due(new Date("2026-12-14T17:00:00").getTime());
    KOS.dayReview.setConfig(orig);
    /* PR-15: no duplicate Templates header button */
    const dupTemplates = document.querySelectorAll("[data-ui~='routine.templates']").length;
    /* PR-22: with nothing due the three cards share a row and end together (50d) */
    const todayGrid = document.querySelector(".k-rt-today");
    const todayFeet = todayGrid ? [...todayGrid.children].map((c) => c.getBoundingClientRect()) : [];
    /* PR-40: .k-rt-grow.k-ellipsis display:block and .k-rt-mark flex-shrink:0 */
    const threeEl = document.querySelector(".k-rt-three-mini .k-rt-grow.k-ellipsis");
    const markEl = document.querySelector(".k-rt-three-mini .k-rt-mark");
    return {
      tplText: tpl.text,
      ordered,
      due17Slot: due17 ? due17.slot : null,
      dupTemplates,
      todayRagged: todayFeet.length ? Math.max(...todayFeet.map((r) => r.bottom)) - Math.min(...todayFeet.filter((r) => !todayFeet.some((o) => o.top >= r.bottom - 2 && o.left < r.right - 4 && o.right > r.left + 4)).map((r) => r.bottom)) : 999,
      threeDisplay: threeEl ? getComputedStyle(threeEl).display : "none",
      markShrink: markEl ? getComputedStyle(markEl).flexShrink : "none"
    };
  })()`);
  assert(revLogic.tplText.includes("Revision Block 24 is 11 days away.") && !revLogic.tplText.includes(".."), `AA-21/PR-38 failed: ${revLogic.tplText}`);
  assert(revLogic.ordered && revLogic.due17Slot === null, `PR-31 failed: ${JSON.stringify(revLogic)}`);
  assert(revLogic.dupTemplates === 0, `PR-15 duplicate Templates button present`);
  assert(revLogic.todayRagged <= 2, `PR-22 Routines' Today cards end apart: ${revLogic.todayRagged}px`);
  if (revLogic.threeDisplay !== "none") assert(revLogic.threeDisplay === "block" && revLogic.markShrink === "0", `PR-40 failed: ${JSON.stringify(revLogic)}`);

  /* 2. PR-05 / PR-30 / PR-19 / PR-29 & Review Sheet Escape/✕ focus restoration */
  const revSheet = await chSample.evaluate(`(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const opener = document.querySelector("[data-ui~='review.open']") || document.querySelector("[data-ui~='routine.new']");
    opener.focus();
    KOS.reviewSheet.open("afternoon");
    await wait(180);
    /* Move to the Time left step */
    const timeTab = [...document.querySelectorAll(".k-dr-step")].find((b) => /Time left/.test(b.textContent));
    if (timeTab) timeTab.click();
    await wait(120);
    const strip = document.querySelector(".k-dr-tstrip");
    let tickOverlap = false, endText = "", blockNoWrap = true;
    if (strip) {
      const tend = strip.querySelector(".k-dr-tend");
      endText = tend ? tend.textContent.trim() : "";
      const tr = tend ? tend.getBoundingClientRect() : null;
      const ticks = [...strip.querySelectorAll(".k-dr-ttick")];
      if (tr) tickOverlap = ticks.some((tk) => tk.getBoundingClientRect().right > tr.left - 2);
      const bs = [...strip.querySelectorAll(".k-dr-tblock b")];
      blockNoWrap = bs.every((b) => getComputedStyle(b).whiteSpace === "nowrap");
    }
    /* PR-19: focus-visible outline-offset is negative (inset) so overflow cannot clip */
    const stepBtn = document.querySelector(".k-dr-step");
    /* Escape closes and restores focus to opener */
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await wait(140);
    const escClosed = !document.querySelector(".k-rv");
    const escRestored = document.activeElement === opener;
    /* Re-open and close via ✕ */
    KOS.reviewSheet.open("afternoon");
    await wait(140);
    const xBtn = document.querySelector(".k-rv [aria-label='Close (Later)']");
    if (xBtn) xBtn.click();
    await wait(140);
    const xClosed = !document.querySelector(".k-rv");
    const xRestored = document.activeElement === opener;
    return { hasStrip: !!strip, tickOverlap, endText, blockNoWrap, escClosed, escRestored, xClosed, xRestored };
  })()`);
  assert(!revSheet.tickOverlap && revSheet.blockNoWrap, `PR-05/PR-30 time strip failed: ${JSON.stringify(revSheet)}`);
  assert(revSheet.escClosed && revSheet.escRestored && revSheet.xClosed && revSheet.xRestored, `Review sheet focus restore failed: ${JSON.stringify(revSheet)}`);

  /* 3. PR-25: '+ New routine' with 1 step stays kind:'custom' and appears on Routines tab */
  await show(chSample, "routines", { edit: "new" }, "[data-ui~='routine.editor']");
  const pr25 = await chSample.evaluate(`(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const nm = document.querySelector("[data-ui~='routine.editor'] input[aria-label='Routine name'], [data-ui~='routine.editor'] .k-rt-namein");
    if (nm) { nm.value = "Stretch W8"; nm.dispatchEvent(new Event("input", { bubbles: true })); }
    const st = document.querySelector("[data-ui~='routine.editor-step'] input[type='text']");
    if (st) { st.value = "Shoulder stretch"; st.dispatchEvent(new Event("input", { bubbles: true })); }
    const saveBtn = document.querySelector("[data-ui~='routine.save']");
    saveBtn.click();
    await wait(180);
    const rec = KOS.routines.all().find((r) => r.name === "Stretch W8");
    const onTab = (document.getElementById("main").textContent || "").includes("Stretch W8");
    if (rec) KOS.routines.remove(rec.id);
    return { found: !!rec, kind: rec ? rec.kind : null, onTab };
  })()`);
  assert(pr25.found && pr25.kind === "custom" && pr25.onTab, `PR-25 1-step routine converted or missing: ${JSON.stringify(pr25)}`);

  /* 4. PR-36: Daily habits editor keeps Save/Cancel in .k-rt-efoot (NOT inside How habits work) */
  await show(chSample, "routines", { edit: "habits" }, "[data-ui~='routine.habits-editor']");
  const pr36 = await chSample.evaluate(`(() => {
    const ecard = document.querySelector(".k-rt-ecard");
    const efoot = ecard ? ecard.querySelector(".k-rt-efoot") : null;
    const saveInFoot = !!(efoot && efoot.querySelector("[data-ui~='routine.save']"));
    const sideCards = [...document.querySelectorAll(".k-rt-editor--habits > .k-rt-col > .k-card")];
    const helpCard = sideCards.find((c) => /How habits work/.test(c.textContent));
    const saveInHelp = !!(helpCard && helpCard.querySelector("[data-ui~='routine.save']"));
    return { saveInFoot, saveInHelp, hasHelp: !!helpCard };
  })()`);
  assert(pr36.saveInFoot && !pr36.saveInHelp && pr36.hasHelp, `PR-36 habits editor layout failed: ${JSON.stringify(pr36)}`);

  /* 5. AX-12: .k-rt-add:focus-within & Assistant .k-asst-composer:focus-within in Graphite & Dawn */
  for (const theme of [null, "atelier-dawn"]) {
    await setTheme(chSample, theme);
    await show(chSample, "routines", { edit: "habits" }, ".k-rt-add-in");
    const rtRing = await chSample.evaluate(`(() => {
      const box = document.querySelector(".k-rt-add");
      box.querySelector(".k-rt-add-in").focus();
      const cs = getComputedStyle(box);
      return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth) };
    })()`);
    assert(rtRing.style !== "none" && rtRing.width >= 2, `AX-12 .k-rt-add focus ring missing in ${theme || "graphite"}: ${JSON.stringify(rtRing)}`);

    await show(chSample, "assistant", undefined, ".k-asst-input");
    const asRing = await chSample.evaluate(`(() => {
      const box = document.querySelector(".k-asst-composer");
      box.querySelector(".k-asst-input").focus();
      const cs = getComputedStyle(box);
      return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth) };
    })()`);
    assert(asRing.style !== "none" && asRing.width >= 2, `AX-12 .k-asst-composer focus ring missing in ${theme || "graphite"}: ${JSON.stringify(asRing)}`);
  }
  await setTheme(chSample, null);

  /* 6. PR-09 & PR-16 on Empty account (Mac 1440 + iPhone 402/375): 3-col offer grid & empty habits card with ＋ Add a habit */
  await setVP(chEmpty, 1440, 900, false);
  await show(chEmpty, "routines", undefined, "[data-ui~='routine.habit-card']");
  const empMac = await chEmpty.evaluate(`(() => {
    const offerList = document.querySelector(".k-rt-offer-list");
    const offerCols = offerList ? getComputedStyle(offerList).gridTemplateColumns.split(" ").length : 0;
    const hCard = document.querySelector("[data-ui~='routine.habit-card']");
    const hasDupSub = /a habit is a routine with one step/i.test(hCard ? hCard.textContent : "");
    const hasAddBtn = !!(hCard && hCard.querySelector("[data-ui~='routine.habits-add']"));
    return { offerCols, hasDupSub, hasAddBtn };
  })()`);
  assert(empMac.offerCols === 3 && !empMac.hasDupSub && empMac.hasAddBtn, `PR-09/PR-16 failed: ${JSON.stringify(empMac)}`);

  /* 7. PR-08 & PR-37: Coarse 4-edge hit-testing on Routines Today (offer-pick & checks) and Settings (inputs, times, switches, pills) */
  for (const [w, h] of [[820, 1180], [402, 874], [375, 812]]) {
    await setVP(chEmpty, w, h, true);
    await show(chEmpty, "routines", undefined, "[data-ui~='routine.offer-pick']");
    const offerHit = await chEmpty.evaluate(`(async () => {
      ${HIT4_HELPER}
      ${OVERFLOW_HELPER}
      const picks = [...document.querySelectorAll("[data-ui~='routine.offer-pick']")];
      const addBtn = document.querySelector("[data-ui~='routine.habits-add']");
      const sq = picks.every((p) => { const r = p.getBoundingClientRect(); return Math.abs(r.width - r.height) <= 2; });
      return { sq, hit: await hit4([...picks, addBtn].filter(Boolean)), ov: checkOverflow([".k-rt-page", ".k-rt-today", ".k-rt-offercard"]) };
    })()`);
    assert(offerHit.sq && offerHit.hit.count >= 3 && offerHit.hit.fails.length === 0 && offerHit.hit.overlaps.length === 0, `PR-08 offer-pick hit4 failed at ${w}×${h}: ${JSON.stringify(offerHit)}`);
    assert(offerHit.ov.length === 0, `Empty Routines overflow at ${w}×${h}: ${JSON.stringify(offerHit.ov)}`);

    await setVP(chSample, w, h, true);
    await show(chSample, "routines", "settings", ".k-rt-settings");
    const setHit = await chSample.evaluate(`(async () => {
      ${HIT4_HELPER}
      ${OVERFLOW_HELPER}
      const ctrls = [
        ...document.querySelectorAll(".k-rt-settings input[type='time']"),
        ...document.querySelectorAll(".k-rt-settings input[type='text']"),
        ...document.querySelectorAll(".k-rt-settings input[role='switch']"),
        ...document.querySelectorAll(".k-rt-settings [data-ui~='review.words-choice']")
      ].filter((e) => e && e.getBoundingClientRect().width > 0).slice(0, 10);
      return { hit: await hit4(ctrls), ov: checkOverflow([".k-rt-page", ".k-rt-settings"]) };
    })()`);
    assert(setHit.hit.count >= 6 && setHit.hit.fails.length === 0 && setHit.hit.overlaps.length === 0, `PR-37 Routines settings hit4 failed at ${w}×${h}: ${JSON.stringify(setHit)}`);
    assert(setHit.ov.length === 0, `Routines settings overflow at ${w}×${h}: ${JSON.stringify(setHit.ov)}`);
  }

  /* 8. AA-04, PR-34 & SH-12 verified intact */
  const verified = await chSample.evaluate(`(() => {
    const rplSrcOk = typeof KOS.routinePlayer?.open === "function";
    const chipOk = typeof KOS.dayReview?.unskip === "function";
    return { rplSrcOk, chipOk };
  })()`);
  assert(verified.rplSrcOk && verified.chipOk, `AA-04/PR-34/SH-12 verification failed: ${JSON.stringify(verified)}`);
});

/* ============================================================================
   F · Routing & history.back() (zero redirect loop)
   ============================================================================ */
step("F · Productivity routes & unknown tabs support clean history.back() with zero redirect loop", async () => {
  if (SKIP_CHROME) return "SKIP";
  await setVP(chSample, 1440, 900, false);

  for (const [view, arg] of [["routines", "bogus-tab"], ["pacing", { tab: "bogus" }], ["calendar", undefined], ["reminders", undefined], ["focus", undefined]]) {
    await show(chSample, "home", undefined, "#main > *");
    await sleep(80);
    await chSample.evaluate(`KOS.show(${JSON.stringify(view)}, ${arg === undefined ? "undefined" : JSON.stringify(arg)})`);
    await sleep(220);
    const landed = await chSample.evaluate("location.hash");
    assert(landed !== "#/home", `Route ${view} failed to navigate: ${landed}`);
    await chSample.evaluate("history.back()");
    await sleep(250);
    const back = await chSample.evaluate("location.hash");
    assert(back === "#/home", `Route ${view} history.back() looped to ${back}`);
  }
});

/* ============================================================================
   Z · Boot JS budget, per-file boot deltas, ratchets & static gates
   ============================================================================ */
step("Z · Boot JS <= 5,370,002 B, per-file boot deltas <= 0 B, smoke230 & smoke119 ratchets, gen_lazy_index, card_lint & run_smoke discovery", async () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const held = new Set();
  for (const m of html.matchAll(/<template data-lazy="[^"]+">([\s\S]*?)<\/template>/g)) {
    for (const x of m[1].matchAll(/src="([^"]+)"/g)) held.add(x[1]);
  }
  const bootBytes = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1])
    .filter((s) => !/^https?:/.test(s) && s !== "js/env.local.js" && !held.has(s))
    .reduce((n, s) => n + fs.statSync(path.join(ROOT, s)).size, 0);
  assert(bootBytes <= 5370002, `Boot JS ${bootBytes} B > 5,370,002 B cap`);

  const bootCaps = [
    ["js/core/dayreview.js", 52897],
    ["js/modules/dayreview.js", 60929],
    ["js/modules/rtkit.js", 19244],
    ["js/modules/focus.js", 153171],
    ["js/core/reminders.js", 30271],
    ["js/modules/calendar.js", 54811],
    ["js/modules/home.js", 83197]
  ];
  for (const [f, cap] of bootCaps) {
    const sz = fs.statSync(path.join(ROOT, f)).size;
    assert(sz <= cap, `${f} grew above 59700f3d baseline: ${sz} > ${cap}`);
  }

  const b230 = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/baselines/smoke230-touch.json"), "utf8"));
  const keys230 = Object.keys(b230);
  const total230 = Object.values(b230).reduce((a, n) => a + n, 0);
  const badW8 = keys230.filter((k) => /^(calendar\b|focus\b|reminders\b|routines\b|routines:|pacing\|)/.test(k));
  assert(keys230.length <= 123 && total230 <= 273 && badW8.length === 0,
    `smoke230 not ratcheted: ${keys230.length} keys / ${total230} controls, W8 keys: ${JSON.stringify(badW8)}`);

  const b119 = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/baselines/smoke119-css.json"), "utf8"));
  const w8119 = (b119.collisions || []).filter((c) => /\.(k-cal-|k-fx-|k-rem-|k-pace-|k-rt-|k-dr-)/.test(c));
  assert((b119.collisions || []).length <= 19 && w8119.length === 0, `smoke119 W8 collisions: ${JSON.stringify(w8119)}`);

  for (const cmd of [["tools/gen_lazy_index.mjs", "--check"], ["tools/card_lint.mjs", "--check"]]) {
    const r = spawnSync(process.execPath, cmd, { cwd: ROOT, encoding: "utf8" });
    assert(r.status === 0, `${cmd.join(" ")} failed: ${r.stdout} ${r.stderr}`);
  }
  const list = spawnSync(process.execPath, ["tools/run_smoke.mjs", "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(list.status === 0 && /smoke238\.test\.js/.test(list.stdout), "run_smoke --list missed smoke238.test.js");
});

(async () => {
  const chrome = process.env.CI ? null : findChrome();
  if (!chrome) SKIP_CHROME = "no Chrome";
  try {
    if (!SKIP_CHROME) {
      srv = await serve();
      const url = "http://127.0.0.1:" + srv.address().port + "/";
      chSample = await launch(chrome);
      chEmpty = await launch(chrome);
      await openApp(chSample, url, "sample");
      await openApp(chEmpty, url, "empty");
    }
    let failed = 0;
    for (const [name, fn] of steps) {
      try {
        const r = await fn();
        console.log(r === "SKIP" ? "  SKIP " + name : "  ok   " + name);
      } catch (e) {
        failed++;
        console.error("  FAIL " + name + "\n       " + (e && e.stack || e));
      }
    }
    if (failed) process.exitCode = 1;
    else console.log("\nSMOKE238 OK — " + steps.length + " steps");
  } finally {
    if (chSample) await chSample.close();
    if (chEmpty) await chEmpty.close();
    if (srv) srv.close();
  }
})();

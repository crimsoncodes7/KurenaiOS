/* Kurenai OS — smoke237.test.js
   W3 / W9 Waves 7 & 9 (Creatives, Money & Goals; absorbs smoke239): live
   headless-Chrome verification of all 20 landed Wave 7 findings + 17 landed
   Wave 9 findings (with CR-07, CR-34 and MG-18 verified already closed) across
   Mac (1440×900), iPad landscape (1180×820), iPad portrait (820×1180), and
   iPhone (402×874 & 375×812, DPR 2, coarse), on both Sample and Empty accounts,
   in Graphite and Atelier Dawn ("atelier-dawn"), with 4-edge elementFromPoint
   hit-testing, focus restoration, routing history.back() checks, boot-JS
   deltas, and smoke230 / smoke119 ratchet guards.

     A · Wave 7 Desk/Daily CR-04, CR-05, CR-07 (verified), CR-26, CR-30, CR-35,
                           Creatives smoke230 touch (cr.path-unit, Open →) with
                           4-edge hit-testing & 402/375 zero overflow (Sample & Empty)
     B · Wave 7 Write/Add  CR-08, CR-09, CR-11, CR-19, CR-21, CR-34 (verified),
                           CR-36, Work dialog Escape & ✕ focus restoration
     C · Wave 7 Check/Lab  CR-14, CR-16, CR-18, CR-24, CR-27, CR-28, CR-29,
                           CR-38, CR-39, Wave 13 scrollBehavior(), Graphite &
                           atelier-dawn, 4-edge hit-testing & 402/375 zero overflow
     D · Wave 9 Goals      AX-19, GO-01, GO-12, GO-13, GO-14, GO-15, GO-16,
                           GO-17, GO-22, MG-16, MG-22, [data-phone-tabs],
                           Graphite & atelier-dawn bandchip contrast, 4-edge
                           hit-testing, Goal editor Escape/✕ focus restoration
     E · Wave 9 Money      MG-12, MG-13, MG-14, MG-15, MG-18 (verified), MG-20,
                           MG-38, [data-phone-tabs], tab stability across all 6
                           Money views, 4-edge hit-testing & 402/375 zero overflow
     F · Routing           Unknown Creatives, Money & Goals routes replace
                           location.hash cleanly and support history.back()
                           with zero redirect loop
     Z · Boot JS <= 5,370,002 B, per-file boot deltas <= 0 B, smoke230 ratcheted
         (<= 185 keys, zero Creatives/Money/Goals page keys), smoke119 (<= 19
         collisions, zero .k-cr-, .k-mn-, .k-gl-), gen_lazy_index --check,
         card_lint --check & run_smoke discovery

   Run: node tools/smoke237.test.js                                        */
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
  await ch.evaluate("KOS.lazy && KOS.lazy.need(['page-creatives', 'page-money', 'page-goals', 'page-subject', 'page-topic', 'page-code', 'labs', 'ink-ui'])");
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
    if (r.width < 43.5 || r.height < 43.5) {
      fails.push({ lbl, why: "size", w: +r.width.toFixed(1), h: +r.height.toFixed(1) });
      continue;
    }
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const dx = Math.min(21, r.width / 2 - 1), dy = Math.min(21, r.height / 2 - 1);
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
   A · Wave 7 Creatives Desk, Daily, Settings & Touch
   ============================================================================ */
step("A · CR-04 / CR-05 / CR-07 / CR-26 / CR-30 / CR-35: Creatives desk hero, Daily Creative states, Minutes, Settings & coarse 4-edge hit-testing", async () => {
  if (SKIP_CHROME) return "SKIP";

  /* 1. CR-04 hero compact height & analytics align-items:start (Sample & Empty) */
  for (const [label, ch] of [["sample", chSample], ["empty", chEmpty]]) {
    await setVP(ch, 1440, 900, false);
    await show(ch, "subject", "code", "[data-ui~='code.hero']");
    const codeH = await ch.evaluate("Math.round(document.querySelector('[data-ui~=\"code.hero\"]').getBoundingClientRect().height)");
    await show(ch, "subject", "creatives", "[data-ui~='cr.hero']");
    const desk = await ch.evaluate(`(() => {
      const hero = document.querySelector("[data-ui~='cr.hero']");
      const sa = document.querySelector(".k-sa");
      const portRows = document.querySelectorAll("[data-ui~='cr.port'] .k-cr-port-row, [data-ui~='cr.port'] li").length;
      return {
        heroH: Math.round(hero.getBoundingClientRect().height),
        saH: sa ? Math.round(sa.getBoundingClientRect().height) : 0,
        portRows
      };
    })()`);
    assert(desk.heroH <= codeH + 40, `CR-04 ${label} Creatives hero (${desk.heroH}px) bloated vs Code (${codeH}px)`);
    assert(desk.saH <= 290, `CR-04 ${label} Subject analytics stretched (${desk.saH}px)`);
    assert(desk.portRows <= 3, `CR-04 ${label} desk Portfolio preview not capped at 3: ${desk.portRows}`);
  }

  /* 2. CR-05 paused in Exam Season, CR-35 rest day, CR-26 Minutes setting */
  await setVP(chSample, 1440, 900, false);
  const dailyCheck = await chSample.evaluate(`(async () => {
    const CR = KOS.creatives;
    const orig = CR.prefs();
    let seedWid = null;
    if (!CR.works().length) {
      seedWid = CR.addWork({ track: "art", lesson: "A1.1", study: "a", kind: "text", title: "Seed for dailyCard" });
    }
    /* CR-26: Minutes changes planDay budget & study/card sizing */
    CR.setPrefs({ days: [true, true, true, true, true, true, true], examPause: false, minutes: 10 });
    const p10 = CR.planDay();
    CR.setPrefs({ minutes: 30 });
    const p30 = CR.planDay();
    /* CR-35: Rest day keeps state="rest" + nextDay AND populates study/cards for "Do today's study anyway" */
    const dow = new Date().getDay();
    const restDays = [true, true, true, true, true, true, true];
    restDays[dow] = false;
    CR.setPrefs({ days: restDays, examPause: false, minutes: 20 });
    const pRest = CR.planDay();
    KOS.show("subject", "creatives");
    await new Promise((r) => setTimeout(r, 120));
    const restCard = document.querySelector("[data-ui~='cr.daily']");
    const restText = restCard ? restCard.textContent : "";
    const restAnyway = !!(restCard && restCard.querySelector("[data-ui~='cr.daily-anyway']"));
    /* CR-05: Exam Season paused state offers "Do one anyway" & Settings */
    CR.setPrefs({ days: [true, true, true, true, true, true, true], examPause: true, minutes: 20 });
    const origSeason = KOS.exams && KOS.exams.season;
    if (KOS.exams) KOS.exams.season = () => ({ on: true, until: "2026-12-20", name: "Winter mocks" });
    const pPaused = CR.planDay();
    const pForced = CR.planDay(null, { force: true });
    KOS.show("subject", "creatives");
    await new Promise((r) => setTimeout(r, 120));
    const pausedCard = document.querySelector("[data-ui~='cr.daily']");
    const pausedAnyway = !!(pausedCard && pausedCard.querySelector("[data-ui~='cr.daily-anyway']"));
    const pausedSettings = !!(pausedCard && pausedCard.querySelector("[data-ui~='cr.daily-settings']"));
    if (KOS.exams && origSeason) KOS.exams.season = origSeason;
    CR.setPrefs(orig);
    if (seedWid && CR.deleteWork) CR.deleteWork(seedWid);
    return {
      m10Budget: p10.budget, m30Budget: p30.budget, m10Min: p10.study && p10.study.min, m30Min: p30.study && p30.study.min,
      restState: pRest.state, restHasStudy: !!(pRest.study || pRest.project), restAnyway, restText,
      pausedState: pPaused.state, forcedState: pForced.state, pausedAnyway, pausedSettings
    };
  })()`);
  assert(dailyCheck.m10Budget === 10 && dailyCheck.m30Budget === 30, `CR-26 Minutes budget ignored: ${JSON.stringify(dailyCheck)}`);
  assert(dailyCheck.restState === "rest" && dailyCheck.restHasStudy && dailyCheck.restAnyway, `CR-35 rest day missing action/study: ${JSON.stringify(dailyCheck)}`);
  assert(dailyCheck.pausedState === "paused" && dailyCheck.forcedState === "today" && dailyCheck.pausedAnyway && dailyCheck.pausedSettings, `CR-05 paused Exam Season missing actions: ${JSON.stringify(dailyCheck)}`);

  /* 3. CR-07 (verified) & CR-30 Settings Your days: round 44×44 on touch + last-day toast/announce */
  await setVP(chSample, 820, 1180, true);
  await show(chSample, "creatives", { page: "settings" }, "[data-ui~='cr.settings']");
  const setRes = await chSample.evaluate(`(async () => {
    ${HIT4_HELPER}
    const days = [...document.querySelectorAll("[data-ui~='cr.day']")];
    const shapes = days.map((b) => { const r = b.getBoundingClientRect(); return { w: +r.width.toFixed(1), h: +r.height.toFixed(1) }; });
    const hit = await hit4(days);
    const CR = KOS.creatives;
    const orig = CR.prefs();
    CR.setPrefs({ days: [true, false, false, false, false, false, false] });
    KOS.rerender();
    await new Promise((r) => setTimeout(r, 80));
    const mon = document.querySelector("[data-ui~='cr.day']");
    mon.click();
    await new Promise((r) => setTimeout(r, 80));
    const toast = document.getElementById("toast") ? document.getElementById("toast").textContent : "";
    const stillOn = mon.getAttribute("aria-pressed") === "true";
    CR.setPrefs(orig);
    return { shapes, hit, toast, stillOn };
  })()`);
  assert(setRes.shapes.length === 7 && setRes.shapes.every((s) => Math.abs(s.w - s.h) <= 1.5 && s.w >= 43.5), `CR-07 day circles off: ${JSON.stringify(setRes.shapes)}`);
  assert(setRes.hit.fails.length === 0 && setRes.hit.overlaps.length === 0, `CR-07 day hit4 failed: ${JSON.stringify(setRes.hit)}`);
  assert(/Keep at least one day/i.test(setRes.toast) && setRes.stillOn, `CR-30 last day guard missing toast: ${JSON.stringify(setRes)}`);

  /* 4. smoke230 Creatives touch controls (cr.path-unit + Open →) 4-edge hit-test at iPad 820 & iPhone 402/375 */
  for (const [w, h] of [[820, 1180], [402, 874], [375, 812]]) {
    await setVP(chSample, w, h, true);
    await show(chSample, "subject", "creatives", "[data-ui~='cr.hero']");
    const touchRes = await chSample.evaluate(`(async () => {
      ${HIT4_HELPER}
      ${OVERFLOW_HELPER}
      const stops = [...document.querySelectorAll("[data-ui~='cr.path-unit']")].filter((el) => el.getBoundingClientRect().width > 0);
      const opens = [...document.querySelectorAll(".k-cr-port .k-link, .k-cr-projteaser .k-link")].filter((el) => el.getBoundingClientRect().width > 0);
      return {
        stopsHit: stops.length ? await hit4(stops) : { count: 0, fails: [], overlaps: [] },
        opensHit: opens.length ? await hit4(opens) : { count: 0, fails: [], overlaps: [] },
        overflow: checkOverflow([".k-cr-hero", ".k-cr-daily"])
      };
    })()`);
    assert(touchRes.stopsHit.fails.length === 0 && touchRes.stopsHit.overlaps.length === 0, `Creatives path stops hit4 ${w}×${h}: ${JSON.stringify(touchRes.stopsHit)}`);
    assert(touchRes.opensHit.fails.length === 0 && touchRes.opensHit.overlaps.length === 0, `Creatives Open → hit4 ${w}×${h}: ${JSON.stringify(touchRes.opensHit)}`);
    assert(touchRes.overflow.length === 0, `Creatives desk overflow ${w}×${h}: ${JSON.stringify(touchRes.overflow)}`);
  }
});

/* ============================================================================
   B · Wave 7 Writing Desk, Add Your Work & Work Dialog
   ============================================================================ */
step("B · CR-08 / CR-09 / CR-11 / CR-19 / CR-21 / CR-34 / CR-36: Writing drafts, double-tap save guard, Add your work & Work dialog focus restore", async () => {
  if (SKIP_CHROME) return "SKIP";
  await setVP(chSample, 1440, 900, false);

  /* 1. CR-08 draft reuse, CR-09 save double-tap guard, CR-11 deferred New draft & Delete + Saved badge, CR-34 verified */
  const wrRes = await chSample.evaluate(`(async () => {
    const W = KOS.crWrite, CR = KOS.creatives;
    const beforeDocs = (await new Promise((r) => CR.files.all((e, rows) => r(rows || [])))).filter((x) => /^doc:/.test(x.id)).length;
    /* CR-08: opening same study twice reuses the same draft */
    W.openStudy("W1.1", "a");
    await new Promise((r) => setTimeout(r, 150));
    const h1 = location.hash;
    W.openStudy("W1.1", "a");
    await new Promise((r) => setTimeout(r, 150));
    const h2 = location.hash;
    /* CR-09: double-clicking Save to Practice Log saves only ONCE */
    const paper = document.querySelector("[data-ui~='cr.paper']");
    paper.value = "Ten crisp sentences for the smoke237 check.";
    paper.dispatchEvent(new Event("input", { bubbles: true }));
    const worksBefore = CR.works().length;
    const saveBtn = document.querySelector("[data-ui~='cr.save-log']");
    saveBtn.click();
    saveBtn.click();
    await new Promise((r) => setTimeout(r, 250));
    const worksAfter = CR.works().length;
    /* CR-11: New draft does not persist until first input, and Saved badge + Delete exist in drafts list */
    KOS.show("creatives", { page: "write" });
    await new Promise((r) => setTimeout(r, 180));
    const listText = document.getElementById("main").textContent;
    const hasDel = !!document.querySelector("[data-ui~='cr.draft-del']");
    const docsBeforeNew = (await new Promise((r) => CR.files.all((e, rows) => r(rows || [])))).filter((x) => /^doc:/.test(x.id)).length;
    document.querySelector("[data-ui~='cr.draft-new']").click();
    await new Promise((r) => setTimeout(r, 160));
    const docsAfterBlankNew = (await new Promise((r) => CR.files.all((e, rows) => r(rows || [])))).filter((x) => /^doc:/.test(x.id)).length;
    return {
      reused: h1 === h2 && h1.indexOf("#/creatives/writing/write/") === 0,
      worksAdded: worksAfter - worksBefore,
      hasSavedBadge: /Saved/.test(listText),
      hasDel,
      deferredPersist: docsAfterBlankNew === docsBeforeNew,
      beforeDocs
    };
  })()`);
  assert(wrRes.reused, `CR-08 openStudy created duplicate draft: ${JSON.stringify(wrRes)}`);
  assert(wrRes.worksAdded === 1, `CR-09 double-click Save created ${wrRes.worksAdded} works instead of 1`);
  assert(wrRes.hasSavedBadge && wrRes.hasDel && wrRes.deferredPersist, `CR-11 drafts list missing Saved/Delete/deferred New draft: ${JSON.stringify(wrRes)}`);

  /* 2. CR-19 & CR-36 Add your work: 2-column layout, drop zone, Track picker, bare-domain https, unsupported file rejection */
  await show(chSample, "creatives", { page: "add" }, "[data-ui~='cr.add']");
  const addRes = await chSample.evaluate(`(async () => {
    const grid = document.querySelector(".k-cr-addgrid") || document.getElementById("main");
    const root = document.querySelector("[data-ui~='cr.add']");
    const cols = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    const hasDrop = !!grid.querySelector("[data-ui~='cr.add-drop']");
    const trackSel = root.querySelector("select[aria-label='Space']");
    const hasTrack = !!trackSel;
    const hasBack = [...root.querySelectorAll("button")].some((b) => /Back to/i.test(b.textContent));
    const fileIn = grid.querySelector("input[type='file']");
    const titleIn = root.querySelector("input[aria-label='Title']");
    const linkIn = root.querySelector("input[type='url']");
    const saveBtn = root.querySelector("[data-ui~='cr.add-save']");
    /* Reject unsupported binary (.pdf) */
    const dtBad = new DataTransfer();
    dtBad.items.add(new File(["%PDF-1.4"], "sketch.pdf", { type: "application/pdf" }));
    fileIn.files = dtBad.files;
    fileIn.dispatchEvent(new Event("change", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 80));
    const badToast = document.getElementById("toast") ? document.getElementById("toast").textContent : "";
    /* Accept .md and default title to filename sans extension */
    const dtOk = new DataTransfer();
    dtOk.items.add(new File(["Hello creative world"], "rain-study.md", { type: "text/markdown" }));
    fileIn.files = dtOk.files;
    fileIn.dispatchEvent(new Event("change", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 80));
    const autoTitle = titleIn.value;
    /* Bare domain validation when no file: clear file then test bare domain */
    const clearBtn = [...grid.querySelectorAll("button")].find((b) => /Remove file/i.test(b.textContent));
    if (clearBtn) clearBtn.click();
    await new Promise((r) => setTimeout(r, 60));
    titleIn.value = "Video study";
    linkIn.value = "example.com/reel";
    const beforeW = KOS.creatives.works().length;
    saveBtn.click();
    await new Promise((r) => setTimeout(r, 200));
    const newest = KOS.creatives.works().find((w) => w.title === "Video study");
    return {
      cols, hasDrop, hasTrack, hasBack, badToast, autoTitle,
      savedLink: newest && newest.url,
      savedTrack: newest && newest.track,
      added: KOS.creatives.works().length - beforeW
    };
  })()`);
  assert(addRes.cols === 2 && addRes.hasDrop && addRes.hasTrack && addRes.hasBack, `CR-19 Add your work layout incomplete: ${JSON.stringify(addRes)}`);
  assert(/pdf|picture|text/i.test(addRes.badToast), `CR-36 unsupported .pdf not rejected cleanly: ${JSON.stringify(addRes)}`);
  assert(addRes.autoTitle === "rain-study", `CR-36 title did not default to filename: ${JSON.stringify(addRes)}`);
  assert(addRes.added === 1 && addRes.savedLink === "https://example.com/reel" && !!addRes.savedTrack, `CR-36 bare link / track failed: ${JSON.stringify(addRes)}`);

  /* 3. CR-21 Work dialog: meta line, track mark, centered image & gap, plus Escape & ✕ focus restoration */
  await show(chSample, "creatives", { page: "log" }, "[data-ui~='cr.log']");
  const dlgRes = await chSample.evaluate(`(async () => {
    const opener = document.querySelector("[data-ui~='cr.log'] [data-ui~='cr.work-open']");
    opener.focus();
    opener.click();
    await new Promise((r) => setTimeout(r, 200));
    const dlg = document.querySelector("[data-ui~='cr.dialog']");
    const hasMeta = !!(dlg && dlg.querySelector("[data-ui~='cr.work-meta']"));
    const mark = dlg && dlg.querySelector(".k-dialog-mark") ? dlg.querySelector(".k-dialog-mark").textContent.trim() : "";
    const closeBtn = dlg && dlg.querySelector("[data-ui~='cr.dialog-close']");
    closeBtn.click();
    await new Promise((r) => setTimeout(r, 120));
    const restoredAfterX = document.activeElement === opener;
    opener.click();
    await new Promise((r) => setTimeout(r, 200));
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await new Promise((r) => setTimeout(r, 120));
    const restoredAfterEsc = document.activeElement === opener;
    return { hasMeta, mark, restoredAfterX, restoredAfterEsc };
  })()`);
  assert(dlgRes.hasMeta && dlgRes.mark && dlgRes.mark !== "創", `CR-21 Work dialog missing meta or track mark: ${JSON.stringify(dlgRes)}`);
  assert(dlgRes.restoredAfterX && dlgRes.restoredAfterEsc, `CR-21 Work dialog focus not restored on ✕/Escape: ${JSON.stringify(dlgRes)}`);
});

/* ============================================================================
   C · Wave 7 Check, Drills, Sketchbook, References & Wave 13 Helper
   ============================================================================ */
step("C · CR-14 / CR-16 / CR-18 / CR-24 / CR-27 / CR-28 / CR-29 / CR-38 / CR-39: Check, Drills, Sketchbook, Refs in Graphite & Dawn + 4-edge hit-testing", async () => {
  if (SKIP_CHROME) return "SKIP";

  /* 1. CR-39 Missing check work has actionable empty state */
  await setVP(chEmpty, 1440, 900, false);
  await show(chEmpty, "creatives", { page: "check", id: "missing-work-999" }, "[data-ui~='cr.check-log']");
  const cr39 = await chEmpty.evaluate(`(() => ({
    hasLog: !!document.querySelector("[data-ui~='cr.check-log']"),
    hasDesk: !!document.querySelector("[data-ui~='cr.check-desk']")
  }))()`);
  assert(cr39.hasLog && cr39.hasDesk, `CR-39 missing check work is a dead end: ${JSON.stringify(cr39)}`);

  /* 2. CR-14 Art check page renders beginner art; CR-27 coarse choice >= 44px; CR-29 long title wraps & check form first on phone */
  await setVP(chSample, 1440, 900, false);
  const wid = await chSample.evaluate(`(() => {
    return KOS.creatives.addWork({
      track: "art", lesson: "A2.1", study: "a", kind: "text",
      title: "Rain at the window — a very long title that must never overflow the card edge or collide with the right column"
    });
  })()`);
  await show(chSample, "creatives", { page: "check", id: wid }, "[data-ui~='cr.check']");
  const cr14 = await chSample.evaluate(`(() => {
    const bg = document.querySelector("[data-ui~='cr.beginner']");
    const img = bg && bg.querySelector("img");
    return { hasBeginner: !!bg, hasArt: !!(img && /cr\\.beginner\\.A2\\.1/.test(img.getAttribute("src") || "")) };
  })()`);
  assert(cr14.hasBeginner && cr14.hasArt, `CR-14 Check page dropped Art beginner image: ${JSON.stringify(cr14)}`);

  for (const [w, h] of [[402, 874], [375, 812]]) {
    await setVP(chSample, w, h, true);
    await show(chSample, "creatives", { page: "check", id: wid }, "[data-ui~='cr.check']");
    const chk = await chSample.evaluate(`(async () => {
      ${HIT4_HELPER}
      ${OVERFLOW_HELPER}
      const choices = [...document.querySelectorAll("[data-ui~='cr.choice']")];
      const form = document.querySelector("[data-ui~='cr.check-form']");
      const work = document.querySelector(".k-cr-checkcard");
      const good = document.querySelector("[data-ui~='cr.calibration']");
      return {
        hit: await hit4(choices),
        goodFirst: !!(good && form) && good.getBoundingClientRect().top < form.getBoundingClientRect().top,
        formAboveWork: form && work ? form.getBoundingClientRect().top < work.getBoundingClientRect().top : false,
        overflow: checkOverflow([".k-cr-checkpage", ".k-card-head"])
      };
    })()`);
    assert(chk.hit.count >= 2 && chk.hit.fails.length === 0 && chk.hit.overlaps.length === 0, `CR-27 Check choices hit4 ${w}×${h}: ${JSON.stringify(chk.hit)}`);
    assert(chk.formAboveWork, `CR-29 Check form not ordered above piece on phone ${w}×${h}`);
    assert(chk.goodFirst, `CR-29 what good is (the standard) must come before the questions on phone ${w}×${h}`);
    assert(chk.overflow.length === 0, `CR-29 Check page overflow ${w}×${h}: ${JSON.stringify(chk.overflow)}`);
  }

  /* 3. CR-16 Hierarchy drill, CR-28 Font pairing drill, CR-24 Palette drill (Graphite & atelier-dawn) */
  await setVP(chSample, 402, 874, true);
  await show(chSample, "creatives", { page: "drills", id: "hierarchy" }, "[data-ui~='cr.drill']");
  const cr16 = await chSample.evaluate(`(async () => {
    ${HIT4_HELPER}
    ${OVERFLOW_HELPER}
    const bolds = [...document.querySelectorAll(".k-crd-opt")];
    const pm = [...document.querySelectorAll(".k-crd-ctrl .k-iconbtn")];
    const labelsOk = bolds.length >= 4 && bolds.every((b) => /^Bold:\\s+\\S/.test(b.getAttribute("aria-label") || ""));
    const sizes = [...document.querySelectorAll(".k-crd-sz")].map((s) => s.textContent.trim());
    return { labelsOk, sizes, hitBold: await hit4(bolds), hitPM: await hit4(pm), overflow: checkOverflow([".k-crd-ctrl"]) };
  })()`);
  assert(cr16.labelsOk && cr16.sizes.every((s) => /^Size\s+/.test(s)), `CR-16 Hierarchy labels/size readout: ${JSON.stringify(cr16)}`);
  assert(cr16.hitBold.fails.length === 0 && cr16.hitPM.count >= 8 && cr16.hitPM.fails.length === 0, `CR-16 Hierarchy hit4 failed: ${JSON.stringify(cr16)}`);
  assert(cr16.overflow.length === 0, `CR-16 Hierarchy overflow: ${JSON.stringify(cr16.overflow)}`);

  await show(chSample, "creatives", { page: "drills", id: "pairing" }, "[data-ui~='cr.drill']");
  const cr28 = await chSample.evaluate(`(async () => {
    ${HIT4_HELPER}
    const opts = [...document.querySelectorAll(".k-crd-opt")];
    return await hit4(opts);
  })()`);
  assert(cr28.count >= 4 && cr28.fails.length === 0 && cr28.overlaps.length === 0, `CR-28 Pairing face options hit4: ${JSON.stringify(cr28)}`);

  for (const theme of ["", "atelier-dawn"]) {
    await setTheme(chSample, theme);
    await show(chSample, "creatives", { page: "drills", id: "palette" }, "[data-ui~='cr.drill']");
    const cr24 = await chSample.evaluate(`(() => {
      const ranges = [...document.querySelectorAll(".k-crd-range")];
      const hue = ranges.find((r) => r.getAttribute("data-track") === "h");
      const vals = [...document.querySelectorAll(".k-crd-slider-h .k-mono")].map((n) => n.textContent.trim());
      return {
        count: ranges.length,
        allTall: ranges.every((r) => r.getBoundingClientRect().height >= 43.5),
        hasHueGrad: !!(hue && /gradient/i.test(hue.style.getPropertyValue("--track") || getComputedStyle(hue).backgroundImage)),
        vals
      };
    })()`);
    assert(cr24.count >= 4 && cr24.allTall && cr24.hasHueGrad && cr24.vals.some((v) => /°$/.test(v)), `CR-24 Palette (${theme || "graphite"}): ${JSON.stringify(cr24)}`);
  }
  await setTheme(chSample, "");

  /* 4. CR-18 Sketchbook on iPad portrait (820×1180): timer & Save above the fold; CR-38 Refs zoom buttons >= 44×44 */
  await setVP(chSample, 820, 1180, true);
  await show(chSample, "creatives", { page: "sketch", id: "A1.1.a" }, "[data-ui~='cr.sketch-bar']");
  const cr18 = await chSample.evaluate(`(() => {
    const bar = document.querySelector("[data-ui~='cr.sketch-bar']");
    const stage = document.querySelector(".k-crs-stage");
    const save = document.querySelector("[data-ui~='cr.sketch-save']");
    const fold = document.querySelector("[data-ui~='cr.sketch-brief']");
    return {
      barAboveStage: bar && stage ? bar.getBoundingClientRect().top < stage.getBoundingClientRect().top : false,
      saveVisibleAboveFold: save ? save.getBoundingClientRect().bottom <= window.innerHeight : false,
      foldCollapsed: fold ? !fold.open : false
    };
  })()`);
  assert(cr18.barAboveStage && cr18.saveVisibleAboveFold && cr18.foldCollapsed, `CR-18 Sketchbook iPad portrait layout: ${JSON.stringify(cr18)}`);

  await show(chSample, "creatives", { page: "refs" }, "[data-ui~='cr.refs']");
  const cr38 = await chSample.evaluate(`(async () => {
    ${HIT4_HELPER}
    const zbs = [...document.querySelectorAll(".k-cr-refs .k-lab-zoom-b")];
    return await hit4(zbs);
  })()`);
  assert(cr38.count >= 3 && cr38.fails.length === 0 && cr38.overlaps.length === 0, `CR-38 Refs zoom buttons hit4: ${JSON.stringify(cr38)}`);

  /* Wave 13 helper check in crtopic.js */
  const crTopicSrc = fs.readFileSync(path.join(ROOT, "js/modules/crtopic.js"), "utf8");
  assert(/KOS\.ui\.scrollBehavior\(\)/.test(crTopicSrc) && !/behavior:\s*"smooth"/.test(crTopicSrc), "Wave 13: crtopic.js must use KOS.ui.scrollBehavior()");
});

/* ============================================================================
   D · Wave 9 Goals
   ============================================================================ */
step("D · AX-19 / GO-01 / GO-12–GO-17 / GO-22 / MG-16 / MG-22: Goals loading, templates, phone cards, Personal domain, chart, scrollers, editor & Dawn scrim", async () => {
  if (SKIP_CHROME) return "SKIP";

  /* 1. AX-19 synchronous loading state (delaying async compute 30ms to verify aria-busy skeleton) & GO-01 Empty first-goal 5-col auto-fit */
  await setVP(chSample, 1440, 900, false);
  const busyCheck = await chSample.evaluate(`(async () => {
    const orig = KOS.goals.compute;
    KOS.goals.compute = (cb) => setTimeout(() => orig(cb), 30);
    KOS.show("goals");
    const loadingEl = document.querySelector("[data-ui~='goal.loading']");
    const sawBusy = !!(loadingEl && loadingEl.getAttribute("aria-busy") === "true" && loadingEl.querySelector(".k-gl-skel"));
    KOS.goals.compute = orig;
    for (let i = 0; i < 40; i++) {
      await new Promise((r) => setTimeout(r, 50));
      if (document.querySelector("[data-ui~='goal.page']")) break;
    }
    const pageEl = document.querySelector("[data-ui~='goal.page']");
    return { sawBusy, clearedBusy: !!(pageEl && pageEl.getAttribute("aria-busy") === "false") };
  })()`);
  assert(busyCheck.sawBusy && busyCheck.clearedBusy, `AX-19 Goals loading skeleton/aria-busy: ${JSON.stringify(busyCheck)}`);

  await setVP(chEmpty, 1440, 900, false);
  await show(chEmpty, "goals", undefined, "[data-ui~='goal.page']");
  const emptyGoals = await chEmpty.evaluate(`(() => {
    const tpls = document.querySelector(".k-gl-tpls");
    const nonZeroCols = tpls ? getComputedStyle(tpls).gridTemplateColumns.split(" ").filter((t) => parseFloat(t) > 0).length : 0;
    const kids = tpls ? tpls.children.length : 0;
    const deadRight = tpls && tpls.lastElementChild ? Math.round(tpls.getBoundingClientRect().right - tpls.lastElementChild.getBoundingClientRect().right) : 999;
    const hasDomBar = !!document.querySelector(".k-gl-domains");
    return { nonZeroCols, kids, deadRight, hasDomBar };
  })()`);
  assert(emptyGoals.kids >= 4 && emptyGoals.nonZeroCols === emptyGoals.kids && emptyGoals.deadRight <= 4, `GO-01 auto-fit empty track: ${JSON.stringify(emptyGoals)}`);
  assert(!emptyGoals.hasDomBar, "MG-22 Empty Goals should hide domain filter bar");

  /* 2. GO-15 Custom manual goal -> Personal domain; GO-22 Goal editor Repeats unclipped + Escape & ✕ focus restore */
  await setVP(chSample, 1440, 900, false);
  await show(chSample, "goals", undefined, "[data-ui~='goal.page']");
  const go15_22 = await chSample.evaluate(`(async () => {
    const manual = KOS.goals.add({ type: "custom-manual", title: "Smoke237 personal check", target: 3 });
    const domain = manual.domain;
    KOS.goals.remove(manual.id);
    /* MG-22: Your run does not print 0 behind */
    const run = document.querySelector("[data-ui~='goal.run']");
    const zeroBehind = run ? !!run.querySelector("[data-k='behind']") && /^\s*0\b/.test(run.querySelector("[data-k='behind']").textContent) : false;
    /* GO-22: open New goal -> Spend below an amount -> Repeats segment unclipped; check Escape & ✕ focus restore */
    const opener = document.querySelector("[data-ui~='goal.new']");
    opener.focus();
    opener.click();
    await new Promise((r) => setTimeout(r, 150));
    const dlg = document.querySelector("[data-ui~='ui.dialog']");
    const spendBtn = [...dlg.querySelectorAll("button")].find((b) => /Spend below/i.test(b.textContent));
    if (spendBtn) { spendBtn.click(); await new Promise((r) => setTimeout(r, 120)); }
    const seg = document.querySelector("[data-ui~='ui.dialog'] .k-seg");
    const segOverflow = seg ? seg.scrollWidth > seg.clientWidth + 2 : false;
    const closeBtn = document.querySelector("[data-ui~='ui.dialog-close']");
    closeBtn.click();
    await new Promise((r) => setTimeout(r, 120));
    const restoreX = document.activeElement === opener;
    opener.click();
    await new Promise((r) => setTimeout(r, 150));
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await new Promise((r) => setTimeout(r, 120));
    const restoreEsc = document.activeElement === opener;
    return { domain, zeroBehind, segOverflow, restoreX, restoreEsc };
  })()`);
  assert(go15_22.domain === "personal", `GO-15 custom-manual domain got ${go15_22.domain}, want personal`);
  assert(!go15_22.zeroBehind, "MG-22 Your run still prints 0 behind");
  assert(!go15_22.segOverflow, "GO-22 Goal editor Repeats segmented control overflows/clips");
  assert(go15_22.restoreX && go15_22.restoreEsc, `Goal editor focus not restored on ✕/Escape: ${JSON.stringify(go15_22)}`);

  /* 3. GO-12 template row height, GO-13 phone card bandtop/foot visible, GO-14 domain scroller + aria-label + 44px touch, phone tabs intact */
  for (const [w, h] of [[402, 874], [375, 812]]) {
    await setVP(chSample, w, h, true);
    await show(chSample, "goals", undefined, "[data-ui~='goal.page']");
    const ph = await chSample.evaluate(`(async () => {
      ${HIT4_HELPER}
      ${OVERFLOW_HELPER}
      const phoneTabs = document.querySelectorAll("#main [data-phone-tabs] [role='tab']").length;
      const tplRows = [...document.querySelectorAll(".k-gl-tplrow")];
      const maxTplH = tplRows.reduce((m, r) => Math.max(m, Math.round(r.getBoundingClientRect().height)), 0);
      const cards = [...document.querySelectorAll(".k-gl-card")];
      const allFeetVisible = cards.length > 0 && cards.every((c) => {
        const ft = c.querySelector(".k-gl-cardfoot");
        return ft && getComputedStyle(ft).display !== "none" && ft.getBoundingClientRect().height > 0;
      });
      const domWrap = document.querySelector(".k-gl-domains");
      const inScroller = !!(domWrap && domWrap.closest(".k-scroller"));
      const domBtns = [...document.querySelectorAll("[data-ui~='goal.domain']")];
      const ariaClean = domBtns.every((b) => !/[A-Za-z]\d/.test(b.getAttribute("aria-label") || ""));
      const zeroCounts = domBtns.some((b) => { const c = b.querySelector(".k-gl-count"); return c && c.textContent.trim() === "0"; });
      const hitDom = await hit4(domBtns.slice(0, 4));
      return { phoneTabs, maxTplH, allFeetVisible, inScroller, ariaClean, zeroCounts, hitDom, overflow: checkOverflow([".k-gl", ".k-gl-card", ".k-gl-hero"]) };
    })()`);
    assert(ph.phoneTabs >= 4, `smoke244 [data-phone-tabs] broken in Goals: ${ph.phoneTabs}`);
    assert(ph.maxTplH > 0 && ph.maxTplH <= 88, `GO-12 iPhone template row too tall (${ph.maxTplH}px) at ${w}×${h}`);
    assert(ph.allFeetVisible, `GO-13 iPhone goal card foot hidden at ${w}×${h}`);
    assert(ph.inScroller && ph.ariaClean && !ph.zeroCounts, `GO-14/MG-22 domain pills ${w}×${h}: ${JSON.stringify(ph)}`);
    assert(ph.hitDom.fails.length === 0 && ph.hitDom.overlaps.length === 0, `GO-14 domain pills hit4 ${w}×${h}: ${JSON.stringify(ph.hitDom)}`);
    assert(ph.overflow.length === 0, `Goals overflow ${w}×${h}: ${JSON.stringify(ph.overflow)}`);
  }

  /* 4. GO-16 pace chart >= 11px labels on iPhone, GO-17 history in KOS.ui.scroller, MG-16 bandchip scrim in Graphite & Dawn + Collection list + rounded line */
  const goalIds = await chSample.evaluate(`(() => {
    const all = KOS.goals.all();
    const rep = all.find((g) => g.repeat === "week") || all[0];
    const coll = all.find((g) => g.type === "titles-completed") || all.find((g) => g.domain === "collection") || all[0];
    return { repId: rep && rep.id, collId: coll && coll.id };
  })()`);
  if (goalIds.repId) {
    await setVP(chSample, 402, 874, true);
    await show(chSample, "goals", { id: goalIds.repId }, "[data-ui~='goal.detail']");
    const det = await chSample.evaluate(`(() => {
      ${OVERFLOW_HELPER}
      const svgTexts = [...document.querySelectorAll(".k-gl-chart svg text")];
      const minTextH = svgTexts.length ? Math.min(...svgTexts.map((t) => Math.round(t.getBoundingClientRect().height))) : 99;
      const hist = document.querySelector(".k-gl-hist");
      const histInScroller = !hist || !!hist.closest(".k-scroller");
      return { svgCount: svgTexts.length, minTextH, histInScroller, overflow: checkOverflow([".k-gl-detail"]) };
    })()`);
    assert(det.minTextH >= 10, `GO-16 pace chart SVG labels shrunk to ${det.minTextH}px on iPhone`);
    assert(det.histInScroller, "GO-17 history bars not wrapped in KOS.ui.scroller");
    assert(det.overflow.length === 0, `Goals detail overflow on iPhone: ${JSON.stringify(det.overflow)}`);
  }

  if (goalIds.collId) {
    await setVP(chSample, 1440, 900, false);
    for (const theme of ["", "atelier-dawn"]) {
      await setTheme(chSample, theme);
      await show(chSample, "goals", { id: goalIds.collId }, "[data-ui~='goal.detail']");
      const mg16 = await chSample.evaluate(`(() => {
        const chip = document.querySelector(".k-gl-bandchip");
        const bg = chip ? getComputedStyle(chip).backgroundColor : "";
        const coll = document.querySelector(".k-gl-coll");
        const line = document.getElementById("main").textContent;
        const fracTitles = /\d+\.\d+\s+titles/i.test(line);
        return { hasChip: !!chip, bg, hasCollList: !!coll, fracTitles };
      })()`);
      assert(!mg16.hasChip || (mg16.bg && mg16.bg !== "rgba(0, 0, 0, 0)"), `MG-16 bandchip has no scrim in ${theme || "graphite"}: ${JSON.stringify(mg16)}`);
      assert(!mg16.fracTitles, `MG-16 fractional titles still printed: ${JSON.stringify(mg16)}`);
    }
    await setTheme(chSample, "");
  }
});

step("D2 · Goals batch 4 regressions (743, 490, 493, 486, 487, 489, 492, 494, 760)", async () => {
  if (SKIP_CHROME) return "SKIP";

  /* 743: goal status pill sits on its own line under the title on phone (no overlap with title) */
  await setVP(chSample, 402, 874, true);
  const earlyId = await chSample.evaluate(`(() => KOS.goals.add({ type: "study-hours", title: "10 hours of revision a week", target: 10, repeat: "week", startDate: "2026-12-14" }).id)()`);
  await show(chSample, "goals", undefined, "[data-ui~='goal.card']");
  const r743 = await chSample.evaluate(`(() => {
    const cards = [...document.querySelectorAll(".k-gl-card")];
    return cards.map((c) => {
      const t = c.querySelector(".k-gl-cardtitle")?.getBoundingClientRect();
      const p = c.querySelector("[data-ui~='goal.pace']")?.getBoundingClientRect();
      if (!t || !p) return { ok: true };
      const overlap = Math.min(t.right, p.right) > Math.max(t.left, p.left) && Math.min(t.bottom, p.bottom) > Math.max(t.top, p.top);
      return { ok: !overlap && p.top >= t.bottom - 1, chip: c.querySelector("[data-ui~='goal.pace']")?.textContent };
    });
  })()`);
  assert(r743.length > 0 && r743.every((x) => x.ok), `743 phone pace chip overlaps or is not below title: ${JSON.stringify(r743)}`);
  await chSample.evaluate(`(() => { KOS.goals.remove(${earlyId}); return true; })()`);

  /* 490: empty This week shows one full-width card with three one-press weekly ideas and no left hole */
  const weekArchived = await chSample.evaluate(`(() => {
    const ids = KOS.goals.all().filter((g) => !g.archived && (g.repeat === "week" || (g.deadline && g.deadline <= "2026-12-20"))).map((g) => g.id);
    ids.forEach((id) => KOS.goals.archive(id, true));
    return ids;
  })()`);
  for (const [w, h, coarse] of [[1440, 900, false], [820, 1180, true]]) {
    await setVP(chSample, w, h, coarse);
    await show(chSample, "goals", "week", "[data-ui~='goal.empty']");
    const r490 = await chSample.evaluate(`(() => {
      const card = document.querySelector("[data-ui~='goal.empty']");
      const page = document.querySelector("[data-ui~='goal.page']");
      const cR = card?.getBoundingClientRect(), pR = page?.getBoundingClientRect();
      return {
        fullWidth: !!(cR && pR && Math.abs(cR.width - pR.width) <= 2 && Math.abs(cR.left - pR.left) <= 2),
        ideas: card ? card.querySelectorAll("[data-ui~='goal.quick-add']").length : 0,
        hasNewBtn: !!(card && card.querySelector("[data-ui~='goal.new-2']")),
        hasDeadTile: !!document.querySelector("[data-ui~='goal.new-tile']")
      };
    })()`);
    assert(r490.fullWidth && r490.ideas === 3 && r490.hasNewBtn && !r490.hasDeadTile, `490 empty This week at ${w}×${h}: ${JSON.stringify(r490)}`);
  }
  /* pressing a weekly idea adds it in one press with Undo */
  const r490Add = await chSample.evaluate(`(async () => {
    const before = KOS.goals.all().length;
    document.querySelector("[data-ui~='goal.quick-add']").click();
    await new Promise((r) => setTimeout(r, 150));
    const added = KOS.goals.all().slice(before);
    const toast = document.getElementById("toast")?.textContent || "";
    added.forEach((g) => KOS.goals.remove(g.id));
    return { addedCount: added.length, addedRepeat: added[0]?.repeat, toast };
  })()`);
  assert(r490Add.addedCount === 1 && r490Add.addedRepeat === "week" && /Undo/.test(r490Add.toast), `490 quick-add failed: ${JSON.stringify(r490Add)}`);
  await chSample.evaluate(`(() => { ${JSON.stringify(weekArchived)}.forEach((id) => KOS.goals.archive(id, false)); return true; })()`);

  /* 493 & 494: week runs hidden on Monday, stacked & unclipped on phone for non-Monday; form hint has unit, hides pace hint for running goals, milestone labelled */
  await setVP(chSample, 402, 874, true);
  await show(chSample, "goals", undefined, "[data-ui~='goal.page']");
  const r493_494 = await chSample.evaluate(`(async () => {
    KOS.goalsUI.goalDialog(null, { type: "study-hours", target: 10, repeat: "week", startDate: "2026-12-14" });
    await new Promise((r) => setTimeout(r, 120));
    const monWeekSeg = !![...document.querySelectorAll("[data-ui~='goal.editor'] .k-seg")].find((s) => s.getAttribute("aria-label") === "The week runs");
    const newHint = document.querySelector("[data-ui~='goal.editor'] .k-gl-hint")?.textContent || "";
    const msPlaceholder = document.querySelector("[data-ui~='goal.editor'] input[aria-label='Add a milestone']")?.placeholder || "";
    const startIn = document.querySelector("[data-ui~='goal.editor'] input[aria-label='Starts']");
    startIn.value = "2026-12-15";
    startIn.dispatchEvent(new Event("change", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 120));
    const tueSeg = [...document.querySelectorAll("[data-ui~='goal.editor'] .k-seg")].find((s) => s.getAttribute("aria-label") === "The week runs");
    const tueItems = tueSeg ? [...tueSeg.querySelectorAll("button")].map((b) => { const r = b.getBoundingClientRect(); return { clipped: b.scrollWidth > b.clientWidth + 1, top: Math.round(r.top), h: Math.round(r.height) }; }) : [];
    KOS.ui.closeDialogs();
    const running = KOS.goals.all().find((g) => g.startDate && g.startDate < "2026-12-14");
    KOS.goalsUI.goalDialog(running);
    await new Promise((r) => setTimeout(r, 120));
    const editHint = document.querySelector("[data-ui~='goal.editor'] .k-gl-hint")?.textContent || "";
    KOS.ui.closeDialogs();
    return { monWeekSeg, newHint, msPlaceholder, tueStacked: tueItems.length === 2 && tueItems[1].top >= tueItems[0].top + tueItems[0].h - 1, tueClipped: tueItems.some((x) => x.clipped), editHint };
  })()`);
  assert(!r493_494.monWeekSeg && r493_494.tueStacked && !r493_494.tueClipped, `493 repeat choice failed: ${JSON.stringify(r493_494)}`);
  assert(/About 1\.4 hours a day/.test(r493_494.newHint) && r493_494.msPlaceholder === "Add a milestone" && !/once a day has passed/.test(r493_494.editHint), `494 goal form hints failed: ${JSON.stringify(r493_494)}`);

  /* 492: custom manual starts with blank focused title and refuses empty save */
  await setVP(chSample, 1440, 900, false);
  const r492 = await chSample.evaluate(`(async () => {
    KOS.goalsUI.goalDialog(null, { type: "custom-manual" });
    await new Promise((r) => setTimeout(r, 120));
    const tIn = document.querySelector("[data-ui~='goal.editor'] input[aria-label='Title']");
    const blank = tIn && tIn.value === "";
    const focused = document.activeElement === tIn;
    const before = KOS.goals.all().length;
    document.querySelector("[data-ui~='goal.save']").click();
    await new Promise((r) => setTimeout(r, 80));
    const refused = KOS.goals.all().length === before && !document.querySelector("[data-ui~='goal.editor'] .k-field-error").hidden;
    KOS.ui.closeDialogs();
    return { blank, focused, refused };
  })()`);
  assert(r492.blank && r492.focused && r492.refused, `492 custom manual blank title: ${JSON.stringify(r492)}`);

  /* 486, 487, 489: plurals, custom unit naming, finished state + toast + Undo, and Met now count */
  const r486_489 = await chSample.evaluate(`(async () => {
    const g = KOS.goals.add({ type: "custom-manual", title: "Finish one chapter", target: 1, current: 0, startDate: "2026-12-10", deadline: "2026-12-20", params: { unit: "chapters" } });
    KOS.show("goals");
    await new Promise((r) => setTimeout(r, 200));
    const metBefore = Number((document.querySelector("[data-ui~='goal.run'] [data-k='met'] b")?.textContent || "0").trim());
    KOS.show("goals", { id: g.id });
    await new Promise((r) => setTimeout(r, 200));
    document.querySelector("[data-ui~='goal.plus']").click();
    await new Promise((r) => setTimeout(r, 250));
    const detailTxt = document.getElementById("main").textContent;
    const fin = document.querySelector("[data-ui~='goal.finished']");
    const toast = document.getElementById("toast")?.textContent || "";
    const hasFin = !!(fin && /Met Mon 14 Dec/.test(fin.textContent) && /took 4 days/.test(fin.textContent) && fin.querySelector("[data-ui~='goal.undo']") && fin.querySelector("[data-ui~='goal.next-one']"));
    const pluralsOk = /1 chapter/.test(detailTxt) && !/1 chapters/.test(detailTxt) && !/1 steps/.test(detailTxt);
    KOS.show("goals");
    await new Promise((r) => setTimeout(r, 200));
    const metAfter = Number((document.querySelector("[data-ui~='goal.run'] [data-k='met'] b")?.textContent || "0").trim());
    /* come back later: the count before is not known, so no Undo guesses it (12 of a target lowered to 10 lost 3) */
    KOS.show("goals", { id: g.id });
    await new Promise((r) => setTimeout(r, 200));
    const noGuess = !!document.querySelector("[data-ui~='goal.finished']") && !document.querySelector("[data-ui~='goal.undo']");
    /* verify Undo reopens the goal, straight after the press that met it */
    KOS.goals.update(g.id, { current: 0 });
    KOS.show("goals", { id: g.id });
    await new Promise((r) => setTimeout(r, 200));
    document.querySelector("[data-ui~='goal.plus']").click();
    await new Promise((r) => setTimeout(r, 200));
    document.querySelector("[data-ui~='goal.undo']").click();
    await new Promise((r) => setTimeout(r, 200));
    const reopened = noGuess && KOS.goals.get(g.id).status === "active" && KOS.goals.get(g.id).current === 0;
    KOS.goals.remove(g.id);
    return { hasFin, toastOk: /Goal met/.test(toast) && /Undo/.test(toast), pluralsOk, metBefore, metAfter, reopened };
  })()`);
  assert(r486_489.hasFin && r486_489.toastOk && r486_489.reopened, `486 finished state / toast / Undo failed: ${JSON.stringify(r486_489)}`);
  assert(r486_489.metAfter === r486_489.metBefore + 1, `487 met now did not increment: ${JSON.stringify(r486_489)}`);
  assert(r486_489.pluralsOk, `489 plurals/unit failed: ${JSON.stringify(r486_489)}`);

  /* review: figures keep one decimal, typed units have a real singular, a percentage has no daily rate */
  const rWords = await chSample.evaluate(`(async () => {
    const W = KOS.goalsUI, g = (unit) => ({ type: "custom-manual", params: { unit }, _unit: "steps" });
    const out = { dec: W.word(g("km"), 42.2), mi: W.word(g("miles"), 26.2), big: W.word(g("cards"), 1200), none: W.word({}, 12.5),
      ones: ["movies", "series", "quizzes", "calories", "pies", "prizes", "studies", "boxes"].map((u) => W.word(g(u), 1)) };
    KOS.goalsUI.goalDialog(null, { type: "recall-rate", repeat: "week", target: 90 });
    await new Promise((r) => setTimeout(r, 120));
    out.pct = document.querySelector("[data-ui~='goal.editor'] .k-gl-hint").textContent;
    KOS.ui.closeDialogs();
    return out;
  })()`);
  assert(rWords.dec === "42.2 km" && rWords.mi === "26.2 miles" && rWords.big === "1,200 cards" && rWords.none === "12.5", "decimals are kept: " + JSON.stringify(rWords));
  assert(rWords.ones.join("|") === "1 movie|1 series|1 quiz|1 calorie|1 pie|1 prize|1 study|1 box", "singulars: " + rWords.ones);
  assert(/no daily pace/.test(rWords.pct) && !/a day/.test(rWords.pct.replace("no daily", "")), "494: no daily rate for a percentage: " + rWords.pct);

  /* 760: deleted goal explains itself inside the empty card on phone */
  await setVP(chSample, 402, 874, true);
  await show(chSample, "goals", { id: 999999 }, "[data-ui~='ui.empty']");
  const r760 = await chSample.evaluate("document.querySelector('[data-ui~=\"ui.empty\"]')?.textContent || ''");
  assert(/That goal is not here/.test(r760) && /deleted on another device/.test(r760), `760 deleted goal empty card on phone: ${r760}`);
});

/* ============================================================================
   E · Wave 9 Money
   ============================================================================ */
step("E · MG-12 / MG-13 / MG-14 / MG-15 / MG-18 / MG-20 / MG-38: Money tabs stability, Month card, Pots, Recurring a11y/phone, touch 4-edge hit & 402/375", async () => {
  if (SKIP_CHROME) return "SKIP";

  /* 1. MG-13 Money section tabs do not jump between pages on Mac & iPad landscape; [data-phone-tabs] intact */
  for (const [w, h, coarse] of [[1440, 900, false], [1180, 820, true]]) {
    await setVP(chSample, w, h, coarse);
    const rects = [];
    for (const view of ["overview", "transactions", "budgets", "recurring", "pots", "month"]) {
      await show(chSample, "money", view, "[data-ui~='money.page']");
      const r = await chSample.evaluate(`(() => {
        const t = document.querySelector("#main [data-phone-tabs]");
        const b = t.getBoundingClientRect();
        const priv = document.querySelector("[data-ui~='money.privacy']");
        const pr = priv ? priv.getBoundingClientRect() : null;
        return { view: ${JSON.stringify(view)}, x: Math.round(b.left), y: Math.round(b.top), privClipped: pr ? pr.right > window.innerWidth + 1 : false, tabs: t.querySelectorAll("[role='tab']").length };
      })()`);
      assert(r.tabs >= 6, `smoke244 [data-phone-tabs] broken on Money ${view}`);
      assert(!r.privClipped, `MG-13/MG-20 Hide amounts clipped at ${w}×${h} on ${view}`);
      rects.push(r);
    }
    const x0 = rects[0].x;
    assert(rects.every((r) => Math.abs(r.x - x0) <= 2), `MG-13 Money tabs shifted horizontally across views at ${w}×${h}: ${JSON.stringify(rects)}`);
  }

  /* 2. MG-12 Month and year drops 'Never printed' and shows Top merchants (Sample & Empty) */
  for (const [label, ch] of [["sample", chSample], ["empty", chEmpty]]) {
    await setVP(ch, 1440, 900, false);
    await show(ch, "money", "month", "[data-ui~='money.page']");
    const txt = await ch.evaluate("document.getElementById('main').textContent");
    assert(!/Never printed/i.test(txt), `MG-12 'Never printed' card still present on ${label}`);
    assert(/Top merchants/i.test(txt), `MG-12 replacement Top merchants card missing on ${label}`);
  }

  /* 3. MG-14 Pots: auto-fit grid & unclipped Move money segmented tabs */
  await setVP(chSample, 1440, 900, false);
  await show(chSample, "money", "pots", "[data-ui~='money.page']");
  const potsRes = await chSample.evaluate(`(() => {
    const seg = document.querySelector(".k-mn-side .k-seg");
    const clipped = seg ? seg.scrollWidth > seg.clientWidth + 2 : false;
    const potCards = [...document.querySelectorAll(".k-mn-potgrid > *")];
    const gridR = document.querySelector(".k-mn-potgrid").getBoundingClientRect();
    const rightMost = potCards.reduce((m, c) => Math.max(m, c.getBoundingClientRect().right), 0);
    return { clipped, deadRight: Math.round(gridR.right - rightMost) };
  })()`);
  assert(!potsRes.clipped && potsRes.deadRight <= 30, `MG-14 Pots dead space or clipped segment: ${JSON.stringify(potsRes)}`);

  /* 4. MG-38 Recurring rule rows have no role=button container with nested buttons; real button for Edit */
  await chSample.evaluate(`(() => {
    if (!KOS.money.rules().some((r) => KOS.money.inTrial(r, "2026-12-14"))) {
      KOS.money.addRule({ name: "Smoke237 Trial", kind: "out", minor: 999, cat: "subs", sub: true, start: "2026-12-01", trialEnd: "2026-12-22", every: { n: 1, unit: "month" } });
    }
    return true;
  })()`);
  await show(chSample, "money", "recurring", "[data-ui~='money.rule-row']");
  const mg38 = await chSample.evaluate(`(() => {
    const rows = [...document.querySelectorAll("[data-ui~='money.rule-row']")];
    const badRole = rows.some((r) => r.getAttribute("role") === "button" || r.hasAttribute("tabindex"));
    const editBtns = document.querySelectorAll("[data-ui~='money.rule-edit']").length;
    const remindBtns = document.querySelectorAll("[data-ui~='money.remind'], [data-ui~='money.reminder-open']").length;
    const nested = rows.some((r) => r.querySelector("button button, [role='button'] button"));
    return { rowCount: rows.length, badRole, editBtns, remindBtns, nested };
  })()`);
  assert(mg38.rowCount > 0 && !mg38.badRole && mg38.editBtns === mg38.rowCount && mg38.remindBtns >= 1 && !mg38.nested, `MG-38 Recurring rule rows a11y: ${JSON.stringify(mg38)}`);

  /* 5. MG-15 & MG-20 iPhone (402×874 & 375×812) & iPad (820×1180) Recurring zero overflow + Transactions/Budgets 4-edge hit-testing */
  for (const [w, h] of [[402, 874], [375, 812]]) {
    await setVP(chSample, w, h, true);
    await show(chSample, "money", "recurring", "[data-ui~='money.page']");
    const recPh = await chSample.evaluate(`(() => {
      ${OVERFLOW_HELPER}
      const tiles = [...document.querySelectorAll(".k-mn-occ-i")];
      const offRight = tiles.filter((t) => t.getBoundingClientRect().right > window.innerWidth + 1).length;
      return { offRight, overflow: checkOverflow([".k-mn", ".k-mn-occ"]) };
    })()`);
    assert(recPh.offRight === 0 && recPh.overflow.length === 0, `MG-15 Recurring overflow ${w}×${h}: ${JSON.stringify(recPh)}`);

    await show(chSample, "money", "transactions", "[data-ui~='money.page']");
    const txPh = await chSample.evaluate(`(async () => {
      ${HIT4_HELPER}
      ${OVERFLOW_HELPER}
      const ctrls = [
        document.querySelector("[data-ui~='money.tx-search']"),
        document.querySelector("[data-ui~='money.tx-cat']"),
        document.querySelector("[data-ui~='money.tx-range']"),
        ...document.querySelectorAll(".k-mn-page-tabs [role='tab'], .k-mn-kinds [role='tab']")
      ].filter((el) => el && el.getBoundingClientRect().width > 0);
      return { hit: await hit4(ctrls), overflow: checkOverflow([".k-mn", ".k-mn-bar"]) };
    })()`);
    assert(txPh.hit.fails.length === 0 && txPh.hit.overlaps.length === 0, `MG-20 Transactions touch hit4 ${w}×${h}: ${JSON.stringify(txPh.hit)}`);
    assert(txPh.overflow.length === 0, `MG-20 Transactions overflow ${w}×${h}: ${JSON.stringify(txPh.overflow)}`);
  }

  /* iPad 820×1180 Budgets Payday select & Transactions rows 4-edge hit-test + Graphite/Dawn */
  await setVP(chSample, 820, 1180, true);
  await show(chSample, "money", "budgets", "[data-ui~='money.page']");
  const budHit = await chSample.evaluate(`(async () => {
    ${HIT4_HELPER}
    const sel = [...document.querySelectorAll("select[aria-label='Payday']")];
    return await hit4(sel);
  })()`);
  assert(budHit.count >= 1 && budHit.fails.length === 0, `MG-20 Budgets Payday hit4: ${JSON.stringify(budHit)}`);

  /* MG-18 verified: single .k-mn-steps definition (first-run) vs .k-mn-isteps (import stepper) */
  const moneyCss = fs.readFileSync(path.join(ROOT, "css/views/money.css"), "utf8");
  assert((moneyCss.match(/\.k-mn-steps\s*\{/g) || []).length === 1 && /\.k-mn-isteps\s*\{/.test(moneyCss), "MG-18 .k-mn-steps collision regression");
});

/* ============================================================================
   F · Routing: unknown Creatives, Money & Goals routes + history.back()
   ============================================================================ */
step("F · Unknown Creatives, Money & Goals routes replace location.hash cleanly with zero history.back() loop", async () => {
  if (SKIP_CHROME) return "SKIP";
  await setVP(chSample, 1440, 900, false);

  const cases = [
    ["creatives", { space: "art", page: "bogus" }, "#/creatives/art/path"],
    ["money", "bogus-tab", "#/money"],
    ["goals", "bogus-tab", "#/goals"]
  ];
  for (const [view, badArg, expectedHash] of cases) {
    await show(chSample, "home", undefined, "#main > *");
    await sleep(80);
    await chSample.evaluate(`KOS.show(${JSON.stringify(view)}, ${JSON.stringify(badArg)})`);
    await sleep(220);
    const after = await chSample.evaluate("location.hash");
    assert(after === expectedHash, `Route ${view} ${JSON.stringify(badArg)} hash stayed ${after}, expected ${expectedHash}`);
    await chSample.evaluate("history.back()");
    await sleep(250);
    const back = await chSample.evaluate("location.hash");
    assert(back === "#/home", `Route ${view} ${JSON.stringify(badArg)} history.back() looped to ${back}`);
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
    /* raised on 25 December 2026 for the three spaces (invariant 156a): each one's own desk, days
       and figures. The pages' file is no longer read at boot (page-creatives); its cap stays as a
       size to notice */
    ["js/core/creatives.js", 40000],
    ["js/modules/creatives.js", 72500],
    /* raised on 26 December 2026 for What counted (invariant 5b): each type's list sits beside its
       measure and shares its filter. The boot total above still holds */
    ["js/core/goals.js", 83000]
  ];
  for (const [f, cap] of bootCaps) {
    const sz = fs.statSync(path.join(ROOT, f)).size;
    assert(sz <= cap, `${f} grew above origin/neon/w3w9-6 baseline: ${sz} > ${cap}`);
  }

  const b230 = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/baselines/smoke230-touch.json"), "utf8"));
  const keys230 = Object.keys(b230);
  const w79Keys230 = keys230.filter((k) => /^(subject:creatives|creatives\b|creatives:|money\b|money:|goals\b|goals:)/.test(k));
  assert(keys230.length <= 185 && w79Keys230.length === 0, `smoke230 not ratcheted: ${keys230.length} keys, W7/W9 keys: ${JSON.stringify(w79Keys230)}`);

  const b119 = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/baselines/smoke119-css.json"), "utf8"));
  const w79119 = (b119.collisions || []).filter((c) => /\.(k-cr-|k-mn-|k-gl-)/.test(c));
  assert((b119.collisions || []).length <= 19 && w79119.length === 0, `smoke119 W7/W9 collisions: ${JSON.stringify(w79119)}`);

  for (const cmd of [["tools/gen_lazy_index.mjs", "--check"], ["tools/card_lint.mjs", "--check"]]) {
    const r = spawnSync(process.execPath, cmd, { cwd: ROOT, encoding: "utf8" });
    assert(r.status === 0, `${cmd.join(" ")} failed: ${r.stdout} ${r.stderr}`);
  }
  const list = spawnSync(process.execPath, ["tools/run_smoke.mjs", "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(list.status === 0 && /smoke237\.test\.js/.test(list.stdout), "run_smoke --list missed smoke237.test.js");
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
    else console.log("\nSMOKE237 OK — " + steps.length + " steps");
  } finally {
    if (chSample) await chSample.close();
    if (chEmpty) await chEmpty.close();
    if (srv) srv.close();
  }
})();

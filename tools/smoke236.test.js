/* Kurenai OS — smoke236.test.js
   W3 / W9 Wave 6 (Japanese & Mind): live headless-Chrome verification of all
   26 landed Wave 6 findings (plus JM-18 verified already closed at
   js/modules/jatopic.js:274 & js/modules/jarun.js:394-407,552-568) across Mac
   (1440×900), iPad landscape (1180×820), iPad portrait (820×1180), and iPhone
   (402×874 & 375×812, DPR 2, coarse), on both Sample and Empty accounts, in
   Graphite and Atelier Dawn ("atelier-dawn"), with 4-edge elementFromPoint
   hit-testing, focus restoration, routing history.back() checks, plus boot
   budget and smoke230 / smoke119 ratchet guards.

     A · JM-01 / JM-03 /   Japanese desk hero compact height (Sample & Empty),
         JM-24 / JM-25     all 6 stage-path labels unclipped across 1440/1180/
                           820 and Checkpoints, scroller + :focus-visible ring
                           in Graphite & Dawn, square/round >= 44×44 coarse
                           unit/checkpoint stops & Open → with 4-edge hit-test
                           and zero #main overflow at 402×874 & 375×812
     B · JM-03 / JM-14 /   Rework set-aside chip & slipping-row Relearn button,
         JM-15 / JM-23 /   Settings disabled Speech switch + What is sent
         JM-35 / JM-39     focus restore (Escape & ✕) + coarse Daily-min slider
                           + honest Licences copy, iPhone Kana chart inside
                           KOS.ui.scroller revealing や/ら/わ/ん, Checkpoints
                           3-skill 80% copy + unstretched cards + single-line
                           verdict rows, Skill map Fluency & By unit align
     C · JM-05 / JM-18 /   Lesson inspector 'not passed yet', Practice tab copy
         JM-28 / JM-29 /   & kanji 本 tag, Reference mode keeps Status/Evidence
         JM-31 / JM-33 /   and hides On this page off Notes tab, JM-18 finished
         JM-34 / JM-37     lesson Practise again, VN scene no nested role=button
                           with real Next button & 4-edge touch hit, MCQ &
                           minimal-pair right/wrong state + no A-E prefixes +
                           large Japanese minimal-pair layout
     D · JM-03 / MI-07 /   Mind desk & Journal coarse 44×44 4-edge hit-testing
         MI-08 / MI-09 /   (all 6 kind chips, selects, search, Open →), Exam
         MI-11 / MI-14     Season 0-due quiet state (no 5-min start or doneAt),
                           Ask Kurenai unchecked explain-back + live exact-text
                           disclosure + 402/375 zero sheet overflow + Escape/✕
                           focus restore + offline queue consumer card, Journal
                           Edit & concept linking & Quote-only source field
     E · MI-12 / MI-13 /   Inspector Ask Kurenai grid padding fit (Graphite &
         MI-17 / MI-18 /   Dawn), Dialogue Skip hidden on turn 0 + empty-path
         MI-19             guard, single Concept ladder + clickable neighbour
                           links, Positions revisit schedule + 2-col grid +
                           Keep/Retire Undo toasts & gap labels, Mind polish
                           (Journal align-self, Path align-items + 2-col
                           Foundation, clean search placeholder, intrinsic
                           Retake/Revise buttons)
     F · Routing           Unknown Japanese & Mind routes replace location.hash
                           cleanly and support history.back() with zero loop
     Z · Boot JS <= 5,370,002 B (mindui.js <= 27,043 B), smoke230 ratcheted
         (<= 201 keys, zero Japanese/Mind keys), smoke119 ratcheted (<= 19
         collisions, zero .k-ja-* / .k-mind-*), gen_lazy_index --check,
         card_lint --check & run_smoke discovery

   Run: node tools/smoke236.test.js                                        */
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
  await ch.evaluate("KOS.lazy && KOS.lazy.need(['page-ja', 'page-mind', 'page-subject', 'page-topic', 'page-code'])");
  await sleep(300);
}

async function show(ch, view, arg, waitSel) {
  const call = "KOS.show(" + JSON.stringify(view) + (arg === undefined ? "" : ", " + JSON.stringify(arg)) + ")";
  await ch.evaluate(`(() => { if (KOS.ui && KOS.ui.closeDialogs) KOS.ui.closeDialogs(); ${call}; window.scrollTo(0, 0); return true; })()`);
  for (let i = 0; i < 40; i++) {
    await sleep(80);
    if (!waitSel) break;
    const ok = await ch.evaluate(`!!document.querySelector(${JSON.stringify(waitSel)})`);
    if (ok) break;
  }
  await sleep(120);
}

const HIT4_HELPER = `
async function hit4(els) {
  const fails = [];
  const overlaps = [];
  const settle = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 16)));
  /* Snapshot all element rects in one pass before scrolling so horizontal scrollers don't fabricate fake overlaps */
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

let srv = null, chSample = null, chEmpty = null, SKIP_CHROME = null;

step("A · JM-01 / JM-03 / JM-24 / JM-25: Japanese hero height, unclipped stage labels, Graphite & Dawn focus ring, 44×44 coarse path & 4-edge hit-testing", async () => {
  if (SKIP_CHROME) return "SKIP";

  /* 1. JM-24 hero height & JM-01 unclipped 6 stage labels on Mac 1440 & iPad 1180/820 (Sample & Empty) */
  for (const [label, ch] of [["sample", chSample], ["empty", chEmpty]]) {
    await setVP(ch, 1440, 900, false);
    await show(ch, "subject", "code", "[data-ui~='code.hero']");
    const codeH = await ch.evaluate("Math.round(document.querySelector('[data-ui~=\"code.hero\"]').getBoundingClientRect().height)");
    await show(ch, "subject", "ja", "[data-ui~='ja.hero']");
    const mac = await ch.evaluate(`(() => {
      const hero = document.querySelector("[data-ui~='ja.hero']");
      const pathEl = document.querySelector("[data-ui~='ja.stage-path']");
      const sc = pathEl && pathEl.closest(".k-scroller");
      const labels = [...pathEl.querySelectorAll(".k-ja-stage-h b")].map((b) => ({
        t: b.textContent, sw: b.scrollWidth, cw: b.clientWidth, clipped: b.scrollWidth > b.clientWidth + 1
      }));
      return { heroH: Math.round(hero.getBoundingClientRect().height), hasScroller: !!sc, labels };
    })()`);
    assert(mac.hasScroller, `JM-01 Mac ${label}: stage path not wrapped in KOS.ui.scroller`);
    assert(mac.labels.length === 6 && mac.labels.every((l) => !l.clipped), `JM-01 Mac ${label} stage labels clipped: ${JSON.stringify(mac.labels)}`);
    assert(mac.heroH <= codeH + 26, `JM-24 Mac ${label} Japanese hero (${mac.heroH}px) bloated vs Code (${codeH}px)`);

    for (const [w, h, coarse] of [[1180, 820, true], [820, 1180, true]]) {
      await setVP(ch, w, h, coarse);
      await show(ch, "subject", "ja", "[data-ui~='ja.stage-path']");
      const tab = await ch.evaluate(`(async () => {
        ${HIT4_HELPER}
        const pathEl = document.querySelector("[data-ui~='ja.stage-path']");
        const labels = [...pathEl.querySelectorAll(".k-ja-stage-h b")].map((b) => ({
          t: b.textContent, clipped: b.scrollWidth > b.clientWidth + 1
        }));
        const stops = [...pathEl.querySelectorAll("[data-ui~='ja.path-unit'], [data-ui~='ja.path-checkpoint']")];
        const shapes = stops.map((el) => { const r = el.getBoundingClientRect(); return { ui: el.getAttribute("data-ui"), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }; });
        const openBtn = [...document.querySelectorAll("[data-ui~='ja.next-stone'] .k-link")];
        return { labels, shapes, hitStops: await hit4(stops), hitOpen: await hit4(openBtn) };
      })()`);
      assert(tab.labels.length === 6 && tab.labels.every((l) => !l.clipped), `JM-01 ${w}×${h} ${label} labels clipped: ${JSON.stringify(tab.labels)}`);
      assert(tab.shapes.every((s) => Math.abs(s.w - s.h) <= 1.5 && s.w >= 43.5), `JM-25 ${w}×${h} ${label} non-square/small stops: ${JSON.stringify(tab.shapes)}`);
      assert(tab.hitStops.fails.length === 0 && tab.hitStops.overlaps.length === 0, `JM-03 ${w}×${h} ${label} stops hit4: ${JSON.stringify(tab.hitStops)}`);
      assert(tab.hitOpen.count >= 1 && tab.hitOpen.fails.length === 0, `JM-03 ${w}×${h} ${label} Open → hit4: ${JSON.stringify(tab.hitOpen)}`);
    }
  }

  /* 2. Checkpoints page stage path labels + iPhone 402×874 & 375×812 zero overflow + Graphite & Dawn focus ring */
  await setVP(chSample, 1440, 900, false);
  await show(chSample, "japanese", { page: "checkpoints" }, "[data-ui~='ja.stage-path']");
  const cpLabels = await chSample.evaluate(`[...document.querySelectorAll("[data-ui~='ja.stage-path'] .k-ja-stage-h b")].map((b) => ({ t: b.textContent, clipped: b.scrollWidth > b.clientWidth + 1 }))`);
  assert(cpLabels.length === 6 && cpLabels.every((l) => !l.clipped), `JM-01 Checkpoints labels clipped: ${JSON.stringify(cpLabels)}`);

  for (const [w, h] of [[402, 874], [375, 812]]) {
    await setVP(chSample, w, h, true);
    await show(chSample, "subject", "ja", "[data-ui~='ja.stage-path']");
    for (const theme of ["", "atelier-dawn"]) {
      const ph = await chSample.evaluate(`(async () => {
        ${HIT4_HELPER}
        if (${JSON.stringify(theme)}) document.documentElement.setAttribute("data-theme", ${JSON.stringify(theme)});
        else document.documentElement.removeAttribute("data-theme");
        await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 20)));
        const main = document.getElementById("main");
        const pathEl = document.querySelector("[data-ui~='ja.stage-path']");
        const track = pathEl.closest(".k-scroller-track") || pathEl;
        track.scrollLeft = 0;
        const first = pathEl.querySelector("button[data-ui~='ja.path-unit']");
        first.focus({ preventScroll: true });
        const cs = getComputedStyle(first), r = first.getBoundingClientRect(), tr = track.getBoundingClientRect();
        const ext = (parseFloat(cs.outlineWidth) || 0) + Math.max(0, parseFloat(cs.outlineOffset) || 0);
        const stops = [...pathEl.querySelectorAll("button[data-ui~='ja.path-unit'], button[data-ui~='ja.path-checkpoint']")].filter((e) => e.offsetParent);
        return {
          overflow: main.scrollWidth > main.clientWidth,
          scrollW: main.scrollWidth, clientW: main.clientWidth,
          unclippedFocus: r.left - ext >= tr.left - 0.5 && r.top - ext >= tr.top - 0.5,
          hit: await hit4(stops)
        };
      })()`);
      assert(!ph.overflow, `JM-01/JM-03 ${w}×${h} ${theme || "graphite"} #main overflow: ${JSON.stringify(ph)}`);
      assert(ph.unclippedFocus, `JM-01 ${w}×${h} ${theme || "graphite"} stage focus ring clipped: ${JSON.stringify(ph)}`);
      assert(ph.hit.count >= 4 && ph.hit.fails.length === 0 && ph.hit.overlaps.length === 0, `JM-03/JM-25 ${w}×${h} ${theme || "graphite"} phone stops hit4: ${JSON.stringify(ph.hit)}`);
    }
    await chSample.evaluate("document.documentElement.removeAttribute('data-theme'); true");
  }
});

step("B · JM-03 / JM-14 / JM-15 / JM-23 / JM-35 / JM-39: Rework, Settings/Licences, Kana scroller, Checkpoints & Fluency", async () => {
  if (SKIP_CHROME) return "SKIP";

  /* 1. JM-14 & 571: Set-aside leech chip on Desk & Skill map + slipping row Relearn button,
        balanced Desk Rework/Analytics height, single-line leech actions, Show all navigates to Skills */
  await setVP(chSample, 1470, 832, false);
  const rw = await chSample.evaluate(`(() => {
    const j = KOS.store.state.japanese;
    const orig = JSON.parse(JSON.stringify(j.facets || {}));
    const today = KOS.srs.todayISO();
    ["あ", "い", "う", "え"].forEach((c) => {
      j.facets["k:" + c + "|R"] = { reps: 10, lapses: 8, s: 1.2, d: 8, due: today, last: today };
    });
    j.facets["k:お|R"] = { reps: 6, lapses: 5, s: 2, d: 6, due: today, last: today };
    KOS.show("subject", "ja");
    const a = document.querySelector("[data-ui~='ja.analytics']");
    const ag = a && a.querySelector("[data-ui~='study.analytics-grid']");
    const ah = a && a.querySelector(".k-card-head");
    const rwCard = document.querySelector("[data-ui~='ja.rework']");
    const deskLeech = rwCard && rwCard.querySelector("[data-ui~='ja.leech-row']");
    const deskLeechChip = !!(deskLeech && /Set aside/.test(deskLeech.textContent));
    const b1 = deskLeech && deskLeech.querySelector("[data-ui~='ja.leech-lesson']").getBoundingClientRect();
    const b2 = deskLeech && deskLeech.querySelector("[data-ui~='ja.leech-unleech']").getBoundingClientRect();
    const sameLine = !!(b1 && b2 && Math.abs(b1.top - b2.top) <= 2);
    const emptyTop = a && ag && ah ? Math.round(ag.getBoundingClientRect().top - ah.getBoundingClientRect().bottom) : 999;
    const emptyBot = a && ag ? Math.round(a.getBoundingClientRect().bottom - ag.getBoundingClientRect().bottom) : 999;
    const toggle = rwCard && rwCard.querySelector("[data-ui~='ja.rework-toggle']");
    const toggleText = toggle ? toggle.textContent : "";
    if (toggle) toggle.click();
    const onSkills = location.hash.indexOf("/japanese/skills") >= 0;
    const skLeeches = document.querySelectorAll("[data-ui~='ja.rework'] [data-ui~='ja.leech-row']").length;
    const skSlip = document.querySelector("[data-ui~='ja.rework'] [data-ui~='ja.rework-row']");
    const skSlipBtn = !!(skSlip && skSlip.querySelector("[data-ui~='ja.rework-lesson']"));
    j.facets = orig; KOS.store.save();
    return { deskLeechChip, sameLine, emptyTop, emptyBot, toggleText, onSkills, skLeeches, skSlipBtn };
  })()`);
  assert(rw.deskLeechChip && rw.sameLine && rw.emptyTop <= 36 && rw.emptyBot <= 36 && /Show all 5/.test(rw.toggleText) && rw.onSkills && rw.skLeeches === 4 && rw.skSlipBtn,
    `JM-14/571 rework rows: ${JSON.stringify(rw)}`);

  /* 2. JM-15 & JM-03 & 576: Settings hides dead Speech toggle, drops second title, marks gear active, slider gap & coarse hit, speechOptIn Escape focus restore, honest Licences */
  await setVP(chSample, 402, 874, true);
  await show(chSample, "japanese", { page: "settings" }, "[data-ui~='ja.settings']");
  const setRes = await chSample.evaluate(`(async () => {
    ${HIT4_HELPER}
    const main = document.getElementById("main");
    const sw = document.querySelector("[data-ui~='ja.speech-switch']");
    const cardTitle = document.querySelector("[data-ui~='ja.settings'] .k-card-title");
    const gear = document.querySelector("[data-ui~='ja.settings-open']");
    const range = document.querySelector("[data-ui~='ja.daily-min']");
    const sliderOut = range && range.nextElementSibling;
    const sliderGap = range && sliderOut ? Math.round(sliderOut.getBoundingClientRect().left - range.getBoundingClientRect().right) : -1;
    range.focus();
    KOS.jaPages.speechOptIn(null, true);
    await new Promise((r) => setTimeout(r, 60));
    const hasOptin = !!document.querySelector("[data-ui~='ja.speech-optin']");
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await new Promise((r) => setTimeout(r, 60));
    const restoredEsc = document.activeElement === range;
    return {
      overflow: main.scrollWidth > main.clientWidth,
      swHidden: !sw,
      noDupTitle: !cardTitle,
      gearCurrent: gear ? gear.getAttribute("aria-current") : null,
      sliderGap,
      hasOptin, restoredEsc,
      rangeHit: await hit4([range])
    };
  })()`);
  assert(!setRes.overflow && setRes.swHidden && setRes.noDupTitle && setRes.gearCurrent === "page" && setRes.sliderGap >= 8, `JM-15/576 settings: ${JSON.stringify(setRes)}`);
  assert(setRes.hasOptin && setRes.restoredEsc, `JM-15 speechOptIn Escape focus restore: ${JSON.stringify(setRes)}`);
  assert(setRes.rangeHit.fails.length === 0, `JM-03 settings touch hit4: ${JSON.stringify(setRes)}`);

  await show(chSample, "japanese", { page: "licences" }, "[data-ui~='ja.licences']");
  const licText = await chSample.evaluate("document.querySelector('[data-ui~=\"ja.licences\"]').textContent");
  assert(!/Arrives with Stage 1/.test(licText) && /Arrives with the dictionary and reader/.test(licText), `JM-15 licences copy: ${licText}`);

  /* 3. JM-23: iPhone Kana chart wrapped in KOS.ui.scroller at both 402×874 & 375×812, reveals や/ら/わ/ん */
  for (const [w, h] of [[402, 874], [375, 812]]) {
    await setVP(chSample, w, h, true);
    await show(chSample, "japanese", { page: "kana" }, ".k-ja-chart-cols");
    await sleep(120);
    const kana = await chSample.evaluate(`(() => {
      const main = document.getElementById("main");
      const cols = document.querySelector(".k-ja-chart-cols");
      const sc = cols && cols.closest(".k-scroller");
      const track = cols && cols.closest(".k-scroller-track");
      const firstCh = cols.firstElementChild.textContent;
      const lastCh = cols.lastElementChild.textContent;
      const slStart = track ? track.scrollLeft : -1;
      const maxScroll = track ? track.scrollWidth - track.clientWidth : 0;
      if (track) track.scrollLeft = 0;
      const nCell = [...cols.querySelectorAll(".k-ja-chart-cell b")].find((b) => b.textContent === "ん" || b.textContent === "ン");
      const nr = nCell ? nCell.getBoundingClientRect() : null;
      const tr = track ? track.getBoundingClientRect() : null;
      return {
        overflow: main.scrollWidth > main.clientWidth,
        hasScroller: !!sc,
        firstHasN: /[んン]/.test(firstCh), lastHasA: /[あア]/.test(lastCh),
        slStart, maxScroll,
        nVisibleAfterScroll: !!(nr && tr && nr.left >= tr.left - 2 && nr.right <= tr.right + 2)
      };
    })()`);
    assert(!kana.overflow && kana.hasScroller && kana.firstHasN && kana.lastHasA && kana.maxScroll > 40 && kana.slStart > 0 && kana.nVisibleAfterScroll,
      `JM-23 ${w}×${h} Kana scroller: ${JSON.stringify(kana)}`);
  }

  /* 4. JM-35: Checkpoints 3-skill 80% subtitle, cards of a row equal, single-line verdict row */
  await setVP(chSample, 1440, 900, false);
  const cp = await chSample.evaluate(`(() => {
    const j = KOS.store.state.japanese;
    const orig = JSON.parse(JSON.stringify(j.checkpoints || {}));
    j.checkpoints["cp-H"] = { scores: { R: 0.9, W: 0.85, L: 0.7 }, passAt: null };
    KOS.show("japanese", { page: "checkpoints" });
    const sub = (document.querySelector("[data-ui~='ui.page-sub']") || {}).textContent || "";
    const list = document.querySelector(".k-ja-cplist");
    const cards = [...list.querySelectorAll("[data-ui~='ja.checkpoint']")].map((c) => Math.round(c.getBoundingClientRect().height));
    const row = document.querySelector("[data-ui~='ja.skill-row']");
    const barR = row && row.querySelector(".k-ja-cp-bar").getBoundingClientRect();
    const verR = row && row.querySelector(".k-ja-cp-v").getBoundingClientRect();
    const sameLine = !!(barR && verR && Math.abs((barR.top + barR.height / 2) - (verR.top + verR.height / 2)) <= 8);
    j.checkpoints = orig; KOS.store.save();
    return { sub, cards, sameLine };
  })()`);
  assert(/Three skill sections; each skill needs 80%/.test(cp.sub), `JM-35 subtitle: ${cp.sub}`);
  assert(cp.cards.length >= 2 && Math.abs(cp.cards[0] - cp.cards[1]) <= 2, `JM-35 a scored card and the one beside it end apart (50d): ${JSON.stringify(cp)}`);
  assert(cp.sameLine, `JM-35 verdict wrapped below bar: ${JSON.stringify(cp)}`);

  /* 5. JM-39: Skill map Fluency drops Reading speed & uses UI font; By unit unstretched */
  await show(chSample, "japanese", { page: "skills" }, "[data-ui~='ja.fluency']");
  const sk = await chSample.evaluate(`(() => {
    const fl = document.querySelector("[data-ui~='ja.fluency']");
    const note = fl.querySelector("dd.k-ja-dl-note");
    const twocol = document.querySelector(".k-ja-twocol");
    return {
      text: fl.textContent,
      hasReader: /Reading speed|in the reader/.test(fl.textContent),
      noteFont: note ? getComputedStyle(note).fontFamily : "",
      twocolAlign: getComputedStyle(twocol).alignItems
    };
  })()`);
  assert(!sk.hasReader && sk.twocolAlign === "start", `JM-39 skills: ${JSON.stringify(sk)}`);
  if (sk.noteFont) assert(!/mono/i.test(sk.noteFont), `JM-39 placeholder still monospace: ${sk.noteFont}`);

  /* 6. 538: Skill map on phone stacks unit name above 2x2 labelled bars with zero overlap */
  await setVP(chSample, 402, 874, true);
  await show(chSample, "japanese", { page: "skills" }, "[data-ui~='ja.skill-units']");
  const skPhone = await chSample.evaluate(`(() => {
    const main = document.getElementById("main");
    const hdr = document.querySelector(".k-ja-skilltab-h");
    const rows = [...document.querySelectorAll(".k-ja-skilltab-r:not(.k-ja-skilltab-h)")];
    let overlaps = 0;
    for (const r of rows) {
      const cells = [...r.children].map((c) => c.getBoundingClientRect());
      for (let i = 0; i < cells.length; i++) {
        for (let j = i + 1; j < cells.length; j++) {
          const ox = Math.min(cells[i].right, cells[j].right) - Math.max(cells[i].left, cells[j].left);
          const oy = Math.min(cells[i].bottom, cells[j].bottom) - Math.max(cells[i].top, cells[j].top);
          if (ox > 1 && oy > 1) overlaps++;
        }
      }
    }
    return { overflow: main.scrollWidth > main.clientWidth, hdrHidden: hdr && getComputedStyle(hdr).display === "none", overlaps };
  })()`);
  assert(!skPhone.overflow && skPhone.hdrHidden && skPhone.overlaps === 0, `538 phone skill map: ${JSON.stringify(skPhone)}`);

  /* 7. 546: Lesson end card drops min-block-size (no dead space) and + Log button meets >= 44px on iPad */
  await setVP(chSample, 1180, 820, true);
  const endRes = await chSample.evaluate(`(async () => {
    ${HIT4_HELPER}
    const orig = JSON.parse(JSON.stringify(KOS.store.state.japanese || {}));
    const origRuns = JSON.parse(JSON.stringify(KOS.store.state.ui.runs || {}));
    try {
      KOS.store.state.japanese = KOS.ja.normalise({});
      delete KOS.store.state.ui.runs;
      KOS.store.save();
      KOS.show("japanese", { page: "session", id: "learn-H1" });
      await new Promise((r) => setTimeout(r, 120));
      let miss = true;
      for (let step = 0; step < 30; step++) {
        if (document.querySelector("[data-ui~='ja.session-done']")) break;
        const inp = document.querySelector("[data-ui~='ja.answer']");
        if (inp) {
          const c = inp.getAttribute("aria-label").replace("Type the reading of ", "");
          const it = KOS.ja.item("k:" + c);
          inp.value = miss ? "zzz" : it.r;
          miss = false;
          document.querySelector("[data-ui~='ja.check']").click();
          await new Promise((r) => setTimeout(r, 15));
          const nx = document.querySelector("[data-ui~='ja.next']");
          if (nx) nx.click();
          await new Promise((r) => setTimeout(r, 15));
        }
      }
      const box = document.querySelector("[data-ui~='ja.runner']");
      const stage = box && box.querySelector(".k-ja-run-stage");
      const end = box && box.querySelector("[data-ui~='ja.session-done']");
      const logBtn = box && box.querySelector("[data-ui~='ja.log-error']");
      return {
        done: box ? box.getAttribute("data-done") : null,
        stageMinH: stage ? getComputedStyle(stage).minBlockSize : null,
        bottomGap: stage && end ? Math.round(stage.getBoundingClientRect().bottom - end.getBoundingClientRect().bottom) : 999,
        logHit: logBtn ? await hit4([logBtn]) : null
      };
    } finally {
      KOS.store.state.japanese = orig;
      KOS.store.state.ui.runs = origRuns;
      KOS.store.save();
    }
  })()`);
  assert(endRes.done === "1" && endRes.stageMinH === "0px" && endRes.bottomGap <= 2 && endRes.logHit && endRes.logHit.fails.length === 0,
    `546 lesson end card & iPad + Log hit4: ${JSON.stringify(endRes)}`);
});

step("C · JM-05 / JM-18 / JM-28 / JM-29 / JM-31 / JM-33 / JM-34 / JM-37: Japanese lesson inspector, Practice, Reference mode, VN scene & runner", async () => {
  if (SKIP_CHROME) return "SKIP";
  await setVP(chSample, 1440, 900, false);

  /* 1. JM-05, JM-34, JM-37 on #/ref/ja/1.1 (ensure Stage 1 F1 is open on sample) */
  await chSample.evaluate("KOS.ja.ui().mode = 'learn'; KOS.store.setStatus('ja', '1.1', 'started'); KOS.store.save(); true");
  await show(chSample, "ref", { subject: "ja", ref: "1.1" }, "[data-ui~='ja.status']");
  const les = await chSample.evaluate(`(async () => {
    const statusText = document.querySelector("[data-ui~='ja.status']").textContent;
    const tabs = [...document.querySelectorAll("[data-ui~='topic.tabs'] [role='tab']")];
    const pracTab = tabs.find((t) => /Practice/.test(t.textContent));
    pracTab.click();
    await new Promise((r) => setTimeout(r, 80));
    const prac = document.querySelector("[data-ui~='ja.practice']");
    const pracText = prac ? prac.textContent : "";
    const kanjiTags = prac ? [...prac.querySelectorAll(".k-ja-chip-tag")].map((s) => s.textContent) : [];

    /* Switch to Reference mode while on Practice tab, then switch Notes -> Practice -> Files -> Notes (JM-37) */
    const refBtn = [...document.querySelectorAll("[data-ui~='ja.mode'] button")].find((b) => /Reference/.test(b.textContent));
    refBtn.click();
    await new Promise((r) => setTimeout(r, 120));
    const onRefStatus = !!document.querySelector("[data-ui~='ja.status']");
    const tocHiddenOnPracAfterToggle = !!(document.querySelector("[data-ui~='ja.on-this-page']")?.hidden);
    const tabs2 = [...document.querySelectorAll("[data-ui~='topic.tabs'] [role='tab']")];
    tabs2.find((t) => /Notes/.test(t.textContent)).click();
    await new Promise((r) => setTimeout(r, 80));
    const tocNotesVisible = !(document.querySelector("[data-ui~='ja.on-this-page']")?.hidden);
    tabs2.find((t) => /Practice/.test(t.textContent)).click();
    await new Promise((r) => setTimeout(r, 80));
    const tocPracHidden = !!(document.querySelector("[data-ui~='ja.on-this-page']")?.hidden);
    tabs2.find((t) => /Files/.test(t.textContent)).click();
    await new Promise((r) => setTimeout(r, 80));
    const tocFilesHidden = !!(document.querySelector("[data-ui~='ja.on-this-page']")?.hidden);
    tabs2.find((t) => /Notes/.test(t.textContent)).click();
    await new Promise((r) => setTimeout(r, 80));
    const tocBackVisible = !(document.querySelector("[data-ui~='ja.on-this-page']")?.hidden);
    KOS.ja.ui().mode = "learn"; KOS.store.save();
    return { statusText, pracText, kanjiTags, onRefStatus, tocHiddenOnPracAfterToggle, tocNotesVisible, tocPracHidden, tocFilesHidden, tocBackVisible };
  })()`);
  assert(!/0 of 1 sessions/.test(les.statusText), `JM-05 still says 0 of 1 sessions: ${les.statusText}`);
  assert(!/reading, then writing and listening/.test(les.pracText) && /read and listen first/.test(les.pracText), `JM-34 Practice copy: ${les.pracText}`);
  assert(les.kanjiTags.length >= 1 && les.kanjiTags.every((t) => t === "kanji"), `JM-34 kanji tag missing: ${JSON.stringify(les.kanjiTags)}`);
  assert(les.onRefStatus && les.tocHiddenOnPracAfterToggle && les.tocNotesVisible && les.tocPracHidden && les.tocFilesHidden && les.tocBackVisible, `JM-37 Reference inspector: ${JSON.stringify(les)}`);

  /* 2. JM-18 verified closed: finished lesson Practise again opens unscheduled practice with Back to the lesson */
  const jm18 = await chSample.evaluate(`(() => {
    const j = KOS.store.state.japanese;
    const origL = JSON.parse(JSON.stringify(j.lessons || {}));
    j.lessons["H1"] = Object.assign({}, j.lessons["H1"], { doneAt: Date.now() });
    KOS.show("japanese", { page: "session", id: "practice-H1" });
    const runner = document.querySelector("[data-ui~='ja.runner']");
    const prog = (document.querySelector("[data-ui~='ja.progress']") || {}).textContent || "";
    j.lessons = origL; KOS.store.save();
    return { hasRunner: !!runner, prog };
  })()`);
  assert(jm18.hasRunner && /1 \/ /.test(jm18.prog), `JM-18 practice session: ${JSON.stringify(jm18)}`);

  /* 3. JM-33: VN scene has no nested role=button, has real Next button & passes 4-edge touch hit on 402 & 375 */
  for (const [w, h] of [[402, 874], [375, 812]]) {
    await setVP(chSample, w, h, true);
    await show(chSample, "ref", { subject: "ja", ref: "1.3" }, "[data-ui~='ja.scene']");
    const vn = await chSample.evaluate(`(async () => {
      ${HIT4_HELPER}
      const main = document.getElementById("main");
      const sc = document.querySelector("[data-ui~='ja.scene']");
      const box = sc.querySelector(".k-ja-vn-box");
      const nextBtn = sc.querySelector("[data-ui~='ja.scene-next']");
      const btns = [...sc.querySelectorAll(".k-ja-vn-tools button")].filter((b) => !b.hidden);
      const t1 = sc.querySelector(".k-ja-vn-text").textContent;
      nextBtn.click();
      const t2 = sc.querySelector(".k-ja-vn-text").textContent;
      return {
        overflow: main.scrollWidth > main.clientWidth,
        boxRole: box.getAttribute("role"),
        boxTab: box.getAttribute("tabindex"),
        nextTag: nextBtn && nextBtn.tagName,
        advanced: t1 !== t2,
        hit: await hit4(btns)
      };
    })()`);
    assert(!vn.overflow && vn.boxRole === null && vn.boxTab === null && vn.nextTag === "BUTTON" && vn.advanced, `JM-33 ${w}×${h} VN scene: ${JSON.stringify(vn)}`);
    assert(vn.hit.count === 4 && vn.hit.fails.length === 0 && vn.hit.overlaps.length === 0, `JM-33 ${w}×${h} VN buttons hit4: ${JSON.stringify(vn.hit)}`);
  }

  /* 4. JM-28, JM-29, JM-31: Runner family codes, minimal-pair typography, MCQ wrong pick reveals right option */
  await setVP(chSample, 1440, 900, false);
  const runCheck = await chSample.evaluate(`(() => {
    const gramKey = (KOS.ja.lesson("1.1").items || []).find((k) => k.startsWith("g:"));
    const wordKey = (KOS.ja.lesson("1.1").items || []).find((k) => k.startsWith("w:"));
    const sampleKeys = ["k:あ|R", "k:あ|W", "s:long|L", wordKey + "|R", wordKey + "|L", gramKey + "|R", gramKey + "|W"];
    const families = sampleKeys.map((k) => { const ex = KOS.jaRun.exercise(k); return ex ? ex.family : null; }).filter(Boolean);
    const leaked = families.filter((f) => /^[A-E]\\s*·/.test(f));

    /* JM-31 & JM-28 on minimal-pair */
    const mpHost = document.createElement("div");
    document.getElementById("main").appendChild(mpHost);
    const mpEx = KOS.jaRun.exercise("s:long|L");
    KOS.jaRun.mount(mpHost, mpEx, () => {});
    const mpOpts = mpHost.querySelector(".k-ja-opts");
    const mpBtns = [...mpHost.querySelectorAll("[data-ui~='ja.option']")];
    const csBtn = getComputedStyle(mpBtns[0]);
    const mpDir = csBtn.flexDirection;
    const mpFontPx = parseFloat(csBtn.fontSize);
    const sr = mpBtns[0].querySelector("span").getBoundingClientRect();
    const smr = mpBtns[0].querySelector("small").getBoundingClientRect();
    const wrongMp = mpBtns.find((b) => b._opt !== mpEx.target);
    const rightMp = mpBtns.find((b) => b._opt === mpEx.target);
    wrongMp.click();
    const mpStates = { wrong: wrongMp.getAttribute("data-state"), right: rightMp.getAttribute("data-state") };
    mpHost.remove();

    /* JM-28 on MCQ (read-meaning) */
    const mcqHost = document.createElement("div");
    document.getElementById("main").appendChild(mcqHost);
    const mcqEx = KOS.jaRun.exercise(gramKey + "|R");
    KOS.jaRun.mount(mcqHost, mcqEx, () => {});
    const mcqBtns = [...mcqHost.querySelectorAll("[data-ui~='ja.option']")];
    const rightVal = mcqEx.say ? mcqEx.say.en : mcqEx.t ? mcqEx.t.target : mcqEx.item && mcqEx.item.en ? mcqEx.item.en[0] : mcqEx.target;
    const wrongMcq = mcqBtns.find((b) => b._opt !== rightVal);
    const rightMcq = mcqBtns.find((b) => b._opt === rightVal);
    wrongMcq.click();
    const mcqStates = { wrong: wrongMcq.getAttribute("data-state"), right: rightMcq.getAttribute("data-state") };
    mcqHost.remove();

    return {
      families, leaked,
      mpDataState: mpOpts.getAttribute("data-state"),
      mpDir, mpFontPx,
      mpGap: +(smr.top - sr.bottom).toFixed(1),
      mpStates, mcqStates
    };
  })()`);
  assert(runCheck.families.length >= 5 && runCheck.leaked.length === 0, `JM-29 leaked A-E codes: ${JSON.stringify(runCheck.families)}`);
  assert(runCheck.mpDataState === "ja" && runCheck.mpDir === "column" && runCheck.mpFontPx >= 18 && runCheck.mpGap >= 1, `JM-31 minimal-pair: ${JSON.stringify(runCheck)}`);
  assert(runCheck.mpStates.wrong === "wrong" && runCheck.mpStates.right === "right", `JM-28 minimal-pair states: ${JSON.stringify(runCheck.mpStates)}`);
  assert(runCheck.mcqStates.wrong === "wrong" && runCheck.mcqStates.right === "right", `JM-28 MCQ states: ${JSON.stringify(runCheck.mcqStates)}`);
});

step("D · JM-03 (Mind) / MI-07 / MI-08 / MI-09 / MI-11 / MI-14: Mind touch targets, Exam Season 0-due, Ask Kurenai & Journal edit", async () => {
  if (SKIP_CHROME) return "SKIP";

  /* 1. JM-03 Mind coarse touch targets on Desk & Journal across 820, 402, 375 */
  for (const [w, h] of [[820, 1180], [402, 874], [375, 812]]) {
    await setVP(chSample, w, h, true);
    await show(chSample, "subject", "mind", "[data-ui~='mind.journal-card']");
    const deskTouch = await chSample.evaluate(`(async () => {
      ${HIT4_HELPER}
      const main = document.getElementById("main");
      const links = [...document.querySelectorAll("[data-ui~='mind.journal-card'] .k-link, .k-mind-core .k-link")];
      return { overflow: main.scrollWidth > main.clientWidth, hit: await hit4(links) };
    })()`);
    assert(!deskTouch.overflow && deskTouch.hit.count >= 2 && deskTouch.hit.fails.length === 0, `JM-03 Mind desk ${w}×${h}: ${JSON.stringify(deskTouch)}`);

    await show(chSample, "mind", { page: "journal" }, "[data-ui~='mind.journal-list']");
    const jTouch = await chSample.evaluate(`(async () => {
      ${HIT4_HELPER}
      const main = document.getElementById("main");
      const ctls = [...document.querySelectorAll(".k-mind-kindpick, .k-mind-jtools select, .k-mind-jtools input[type='search'], [data-ui~='mind.export'] select")];
      return { overflow: main.scrollWidth > main.clientWidth, hit: await hit4(ctls) };
    })()`);
    assert(!jTouch.overflow && jTouch.hit.count >= 9 && jTouch.hit.fails.length === 0 && jTouch.hit.overlaps.length === 0, `JM-03 Mind journal ${w}×${h}: ${JSON.stringify(jTouch)}`);
  }

  /* 2. MI-07: Exam Season Daily 15 with 0 cards due shows quiet state, no Start, never writes doneAt */
  await setVP(chSample, 1440, 900, false);
  const mi07 = await chSample.evaluate(`(() => {
    const origPlan = KOS.mind.planDay;
    const origDaily = KOS.store.state.ui.mind && KOS.store.state.ui.mind.daily;
    const origD15 = JSON.parse(JSON.stringify((KOS.store.state.mind && KOS.store.state.mind.daily15) || {}));
    if (!KOS.mind.started()) KOS.mind.markPage("F1.1", 0);
    if (KOS.store.state.ui.mind) delete KOS.store.state.ui.mind.daily;
    KOS.mind.planDay = () => ({ day: KOS.srs.todayISO(), exam: true, reviews: { n: 0, min: 0 }, sitting: null, question: null, total: 0 });
    KOS.show("subject", "mind");
    const deskCard = document.querySelector("[data-ui~='mind.daily']");
    const deskText = deskCard ? deskCard.textContent : "";
    const deskStart = !!(deskCard && deskCard.querySelector("[data-ui~='mind.daily-start']"));
    const deskRead = !!(deskCard && deskCard.querySelector("[data-ui~='mind.daily-read-anyway']"));
    KOS.show("mind", { page: "daily" });
    const runText = (document.querySelector("[data-ui~='mind.daily-run']") || document.getElementById("main")).textContent;
    const runGo = !!document.querySelector("[data-ui~='mind.daily-go']");
    const wroteDone = !!(KOS.store.state.ui.mind && KOS.store.state.ui.mind.daily && KOS.store.state.ui.mind.daily.doneAt);
    KOS.mind.planDay = origPlan;
    if (KOS.store.state.ui.mind) KOS.store.state.ui.mind.daily = origDaily;
    if (KOS.store.state.mind) KOS.store.state.mind.daily15 = origD15;
    KOS.store.save();
    return { deskText, deskStart, deskRead, runText, runGo, wroteDone };
  })()`);
  assert(!mi07.deskStart && mi07.deskRead && /Nothing due/.test(mi07.deskText) && !/≈ 5 min/.test(mi07.deskText), `MI-07 desk: ${JSON.stringify(mi07)}`);
  assert(!mi07.runGo && !mi07.wroteDone && /Nothing due today/.test(mi07.runText), `MI-07 daily page: ${JSON.stringify(mi07)}`);

  /* 3. MI-11, MI-14, MI-08: Ask Kurenai sheet at 402×874 & 375×812 (Graphite & Dawn), unchecked explain-back, exact text disclosure, focus restore, offline queue consumer */
  await chSample.evaluate(`(async () => {
    const m = KOS.store.state.mind;
    m.explains["F1.1"] = { bullets: ["An argument gives reasons for a claim."], ticks: [0], at: Date.now() };
    await new Promise((res) => KOS.mindJournal.add({ kind: "insight", title: "A very long journal entry title designed to stretch a narrow mobile select element beyond sixty characters", text: "Long test body", concepts: ["argument"] }, res));
    KOS.store.save();
    return true;
  })()`);
  for (const [w, h] of [[1440, 900], [402, 874], [375, 812]]) {
    const coarse = w < 1000;
    await setVP(chSample, w, h, coarse);
    await show(chSample, "ref", { subject: "mind", ref: "F1.1" }, "[data-ui~='mind.ask-open']");
    for (const theme of ["", "atelier-dawn"]) {
      const askRes = await chSample.evaluate(`(async () => {
        if (${JSON.stringify(theme)}) document.documentElement.setAttribute("data-theme", ${JSON.stringify(theme)});
        else document.documentElement.removeAttribute("data-theme");
        const opener = document.querySelector("[data-ui~='mind.ask-open']");
        if (!${coarse}) opener.focus();
        opener.click();
        await new Promise((r) => setTimeout(r, 80));
        const body = document.querySelector("[data-ui~='mind.ask'] .k-mind-sheet-body");
        const cb = body.querySelector("input[type='checkbox']");
        const initChecked = cb ? cb.checked : null;
        const det = body.querySelector("[data-ui~='mind.ask-exact']");
        const pre = body.querySelector("[data-ui~='mind.ask-payload']");
        const pBefore = pre ? pre.textContent : "";
        if (cb) { cb.click(); }
        const pAfter = pre ? pre.textContent : "";
        const overflow = body.scrollWidth > body.clientWidth + 1;
        const sw = body.scrollWidth, cw = body.clientWidth;
        const xBtn = document.querySelector("[data-ui~='mind.ask'] .k-dialog-head button");
        xBtn.click();
        await new Promise((r) => setTimeout(r, 60));
        const restoredX = ${coarse} ? true : document.activeElement === opener;
        /* Also check Escape restore */
        if (!${coarse}) opener.focus();
        opener.click();
        await new Promise((r) => setTimeout(r, 60));
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        await new Promise((r) => setTimeout(r, 60));
        const restoredEsc = ${coarse} ? true : document.activeElement === opener;
        return { initChecked, hasDet: !!det, pBefore, pAfter, overflow, sw, cw, restoredX, restoredEsc };
      })()`);
      assert(!askRes.overflow, `MI-11 ${w}×${h} ${theme || "graphite"} Ask sheet overflow: ${JSON.stringify(askRes)}`);
      assert(askRes.initChecked === false && askRes.hasDet && !/Their explain-back/.test(askRes.pBefore) && /Their explain-back/.test(askRes.pAfter), `MI-14 exact payload/default: ${JSON.stringify(askRes)}`);
      assert(askRes.restoredX && askRes.restoredEsc, `MI-11/Ask dialog focus restore (${w}×${h}): ${JSON.stringify(askRes)}`);
    }
    await chSample.evaluate("document.documentElement.removeAttribute('data-theme'); true");
  }

  /* MI-08: Offline queue consumer card on Mind desk */
  await setVP(chSample, 1440, 900, false);
  const mi08 = await chSample.evaluate(`(async () => {
    const ui = KOS.mind.ui();
    const origQ = Array.isArray(ui.askQueue) ? ui.askQueue.slice() : [];
    const desc = Object.getOwnPropertyDescriptor(Navigator.prototype, "onLine");
    Object.defineProperty(navigator, "onLine", { value: false, configurable: true });
    KOS.mindRun.ask({ lesson: "F1.1", concept: "argument", mode: "socratic", typed: "Is premise order arbitrary?" });
    await new Promise((r) => setTimeout(r, 60));
    document.querySelector("[data-ui~='mind.ask-send']").click();
    await new Promise((r) => setTimeout(r, 60));
    const qLen = (KOS.mind.ui().askQueue || []).length;
    KOS.ui.closeDialogs();
    delete navigator.onLine;
    if (desc) Object.defineProperty(Navigator.prototype, "onLine", desc);
    KOS.show("subject", "mind");
    const qCard = document.querySelector("[data-ui~='mind.ask-queue']");
    const openBtn = qCard && qCard.querySelector("[data-ui~='mind.ask-queue-open']");
    const dropBtn = qCard && qCard.querySelector("[data-ui~='mind.ask-queue-drop']");
    let reopenedSent = false;
    if (openBtn) {
      openBtn.click();
      await new Promise((r) => setTimeout(r, 60));
      reopenedSent = !!document.querySelector("[data-ui~='mind.what-is-sent']");
      KOS.ui.closeDialogs();
    }
    if (dropBtn) dropBtn.click();
    await new Promise((r) => setTimeout(r, 60));
    const qAfterDrop = (KOS.mind.ui().askQueue || []).length;
    KOS.mind.ui().askQueue = origQ; KOS.store.save();
    return { qLen, hasCard: !!qCard, reopenedSent, qAfterDrop };
  })()`);
  assert(mi08.qLen >= 1 && mi08.hasCard && mi08.reopenedSent && mi08.qAfterDrop === mi08.qLen - 1, `MI-08 offline queue consumer: ${JSON.stringify(mi08)}`);

  /* 4. MI-09: Journal Edit, concept linking & Quote-only Source field */
  await show(chSample, "mind", { page: "journal" }, "[data-ui~='mind.journal-list']");
  const mi09 = await chSample.evaluate(`(async () => {
    const editBtn = document.querySelector("[data-ui~='mind.entry-edit']");
    if (!editBtn) return { missing: true };
    const card = editBtn.closest("[data-id]");
    const id = card.getAttribute("data-id");
    const orig = KOS.mindJournal.get(id);
    editBtn.click();
    await new Promise((r) => setTimeout(r, 60));
    const sh = document.querySelector("[data-ui~='mind.sheet'][data-ui~='mind.capture']");
    const srcRow = sh.querySelector("[data-ui~='mind.capture-source']");
    const hiddenForInsight = orig.kind !== "quote" ? srcRow.hidden : true;
    const quoteRadio = [...sh.querySelectorAll("[role='radio']")].find((b) => /Quote/.test(b.textContent));
    quoteRadio.click();
    const visibleForQuote = !srcRow.hidden;
    const srcInput = srcRow.querySelector("input");
    srcInput.value = "Aristotle, Rhetoric";
    const cBtns = [...sh.querySelectorAll("[data-ui~='mind.capture-concepts'] button")];
    if (cBtns[0] && cBtns[0].getAttribute("aria-pressed") !== "true") cBtns[0].click();
    sh.querySelector("[data-ui~='mind.capture-done']").click();
    await new Promise((r) => setTimeout(r, 120));
    const updated = KOS.mindJournal.get(id);
    return {
      hiddenForInsight, visibleForQuote,
      conceptCount: cBtns.length,
      sameId: updated && updated.id === id,
      sameAt: updated && updated.at === orig.at,
      newKind: updated && updated.kind,
      newSrc: updated && updated.source
    };
  })()`);
  assert(!mi09.missing && mi09.hiddenForInsight && mi09.visibleForQuote && mi09.sameId && mi09.sameAt && mi09.newKind === "quote" && mi09.newSrc === "Aristotle, Rhetoric",
    `MI-09 Journal edit: ${JSON.stringify(mi09)}`);
});

step("E · MI-12 / MI-13 / MI-17 / MI-18 / MI-19: Ask grid padding, Dialogue Skip, Concept neighbours, Positions Undo & Mind polish", async () => {
  if (SKIP_CHROME) return "SKIP";
  await setVP(chSample, 1440, 900, false);

  /* 1. MI-12 & MI-13 on #/ref/mind/F1.1 (Graphite & Dawn) */
  await show(chSample, "ref", { subject: "mind", ref: "F1.1" }, "[data-ui~='mind.ask-open']");
  for (const theme of ["", "atelier-dawn"]) {
    const mi12 = await chSample.evaluate(`(() => {
      if (${JSON.stringify(theme)}) document.documentElement.setAttribute("data-theme", ${JSON.stringify(theme)});
      else document.documentElement.removeAttribute("data-theme");
      const btns = [...document.querySelectorAll(".k-mind-askgrid button")];
      return btns.map((b) => ({ t: b.textContent, sw: b.scrollWidth, cw: b.clientWidth, ok: b.scrollWidth <= b.clientWidth + 1 }));
    })()`);
    assert(mi12.length === 4 && mi12.every((b) => b.ok), `MI-12 ${theme || "graphite"} Ask grid overflow: ${JSON.stringify(mi12)}`);
  }
  await chSample.evaluate("document.documentElement.removeAttribute('data-theme'); true");

  /* MI-13: Dialogue Skip hidden on turn 0, appears after 1 turn; empty path offers no Save */
  const mi13 = await chSample.evaluate(`(() => {
    const ui = KOS.mind.ui();
    ui.tree = {};
    const l = KOS.mind.lesson("F1.1");
    const host = document.createElement("div");
    document.getElementById("main").appendChild(host);
    host.appendChild(KOS.mindRun.dialogue("F1.1"));
    const skip = host.querySelector("[data-ui~='mind.scene-skip']");
    const hiddenTurn0 = !!(skip && skip.hidden);
    const ch1 = host.querySelector("[data-ui~='mind.scene-choice']");
    if (ch1) ch1.click();
    const visibleTurn1 = !!(skip && !skip.hidden);
    host.remove();
    return { hiddenTurn0, visibleTurn1 };
  })()`);
  assert(mi13.hiddenTurn0 && mi13.visibleTurn1, `MI-13 Dialogue Skip: ${JSON.stringify(mi13)}`);

  /* 2. MI-17: Concept card renders 1 ladder (not 2) & neighbour links are buttons that open target Concepts tab */
  await show(chSample, "ref", { subject: "mind", ref: "F1.6", tab: "concepts" }, "[data-ui~='mind.concept-neighbour']");
  const mi17 = await chSample.evaluate(`(async () => {
    const cards = [...document.querySelectorAll(".k-mind-concept")];
    const ladderCounts = cards.map((c) => c.querySelectorAll(".k-mind-rungs, .k-mind-ladder").length);
    const nb = document.querySelector("[data-ui~='mind.concept-neighbour']");
    const tag = nb && nb.tagName;
    if (nb) nb.click();
    await new Promise((r) => setTimeout(r, 120));
    const destCards = document.querySelectorAll(".k-mind-concept").length;
    return { cards: cards.length, ladderCounts, tag, hashAfter: location.hash, destCards };
  })()`);
  assert(mi17.cards >= 1 && mi17.ladderCounts.every((n) => n === 1) && mi17.tag === "BUTTON" && mi17.destCards >= 1, `MI-17 Concept card: ${JSON.stringify(mi17)}`);

  /* 3. MI-18: Positions revisit line, 2-col grid, Keep & Retire Undo toasts, stage gap kicker */
  const mi18 = await chSample.evaluate(`(async () => {
    const today = KOS.srs.todayISO();
    const m = KOS.store.state.mind;
    const orig = JSON.parse(JSON.stringify(m.positions || {}));
    KOS.mind.takePosition("F1.7", { answer: 0, conf: 75, reason: "Test reason for F1.7" });
    m.positions["F1.7"].revisit = { stage: 0, due: today };
    KOS.store.save();
    KOS.show("mind", { page: "positions" });
    await new Promise((r) => setTimeout(r, 80));
    const revLine = (document.querySelector("[data-ui~='mind.position-revisit']") || {}).textContent || "";
    const hasRetire = !!document.querySelector("[data-ui~='mind.position-retire']");
    const vgrid = document.querySelector(".k-mind-vgrid");
    const gridCols = vgrid ? getComputedStyle(vgrid).gridTemplateColumns.split(" ").length : 0;
    const revCard = document.querySelector("[data-ui~='mind.revisit']");
    const revKicker = revCard ? revCard.textContent : "";
    /* Test Keep + Undo */
    const keepBtn = revCard && [...revCard.querySelectorAll("button")].find((b) => /^Keep/.test(b.textContent));
    keepBtn.click();
    await new Promise((r) => setTimeout(r, 80));
    const stageAfterKeep = m.positions["F1.7"].revisit && m.positions["F1.7"].revisit.stage;
    const undoBtn = document.querySelector(".k-toast-act");
    const hasUndoKeep = !!(undoBtn && /Undo/.test(undoBtn.textContent));
    if (undoBtn) undoBtn.click();
    await new Promise((r) => setTimeout(r, 80));
    const stageAfterUndo = m.positions["F1.7"].revisit && m.positions["F1.7"].revisit.stage;
    /* Test Retire + Undo on versionsCard */
    document.querySelector("[data-ui~='mind.position-retire']").click();
    await new Promise((r) => setTimeout(r, 80));
    const retiredAfter = !!m.positions["F1.7"].retiredAt;
    const undoBtn2 = document.querySelector(".k-toast-act");
    if (undoBtn2) undoBtn2.click();
    await new Promise((r) => setTimeout(r, 80));
    const retiredAfterUndo = !!m.positions["F1.7"].retiredAt;
    m.positions = orig; KOS.store.save();
    return { revLine, hasRetire, gridCols, revKicker, stageAfterKeep, hasUndoKeep, stageAfterUndo, retiredAfter, retiredAfterUndo };
  })()`);
  assert(/Comes back on .*revisit 1 of 3/.test(mi18.revLine) && mi18.hasRetire && mi18.gridCols === 2, `MI-18 positions card/grid: ${JSON.stringify(mi18)}`);
  assert(/two weeks on/.test(mi18.revKicker) && mi18.stageAfterKeep === 1 && mi18.hasUndoKeep && mi18.stageAfterUndo === 0, `MI-18 Keep+Undo: ${JSON.stringify(mi18)}`);
  assert(mi18.retiredAfter && !mi18.retiredAfterUndo, `MI-18 Retire+Undo: ${JSON.stringify(mi18)}`);

  /* 4. MI-19: Mind polish across Empty & Sample (Journal card and Path rows end together, 2-col Foundation, clean search placeholder, compact selects, intrinsic Retake/Revise) */
  await setVP(chEmpty, 1440, 900, false);
  await show(chEmpty, "subject", "mind", "[data-ui~='mind.journal-card']");
  const jCard = await chEmpty.evaluate(`(() => {
    const c = document.querySelector("[data-ui~='mind.journal-card']"), r = c.getBoundingClientRect(), a = c.previousElementSibling.getBoundingClientRect();
    const h = c.firstElementChild.getBoundingClientRect(), p = c.lastElementChild.getBoundingClientRect();
    return { ragged: Math.abs(r.bottom - a.bottom), off: Math.round(Math.abs((p.top - h.bottom) - (r.bottom - p.bottom))) };
  })()`);
  assert(jCard.ragged <= 2 && jCard.off <= 30, `MI-19 Empty Journal card fills its row, its line in the middle (50d): ${JSON.stringify(jCard)}`);

  await show(chSample, "mind", { page: "path" }, ".k-mind-pgrid");
  const pathRes = await chSample.evaluate(`(() => {
    const grids = [...document.querySelectorAll(".k-mind-pgrid")];
    const p = grids[1] || grids[0], hs = [...p.children].filter((c) => Math.abs(c.getBoundingClientRect().top - p.getBoundingClientRect().top) < 3).map((c) => c.getBoundingClientRect().bottom);
    const ragged = Math.max(...hs) - Math.min(...hs);
    const ulist = document.querySelector(".k-mind-pcard[data-layout='wide'] .k-mind-ulist");
    const uCols = ulist ? getComputedStyle(ulist).gridTemplateColumns.split(" ").length : 0;
    return { ragged, uCols };
  })()`);
  assert(pathRes.ragged <= 2 && pathRes.uCols === 2, `MI-19 Path grid/Foundation: ${JSON.stringify(pathRes)}`);

  await show(chSample, "mind", { page: "journal" }, ".k-mind-jtools");
  const jPol = await chSample.evaluate(`(() => {
    const inp = document.querySelector(".k-mind-jtools input[type='search']");
    const sel = document.querySelector(".k-mind-jtools select");
    return { placeholder: inp.placeholder, selH: Math.round(sel.getBoundingClientRect().height) };
  })()`);
  assert(!/⌕/.test(jPol.placeholder) && jPol.selH <= 38, `MI-19 Journal search/select: ${JSON.stringify(jPol)}`);

  await show(chSample, "ref", { subject: "mind", ref: "F1.8" }, "[data-ui~='mind.cp-start']");
  const cpBtn = await chSample.evaluate(`(() => {
    const b = document.querySelector("[data-ui~='mind.cp-start']");
    const cp = b.closest(".k-mind-cp");
    return { bw: Math.round(b.getBoundingClientRect().width), cpw: Math.round(cp.getBoundingClientRect().width) };
  })()`);
  assert(cpBtn.bw < cpBtn.cpw * 0.6, `MI-19 Checkpoint button stretched full width: ${JSON.stringify(cpBtn)}`);
});

step("F · Unknown Japanese & Mind routes replace location.hash cleanly with zero history.back() loop", async () => {
  if (SKIP_CHROME) return "SKIP";
  await setVP(chSample, 1440, 900, false);

  const cases = [
    ["japanese", { page: "bogus" }, "#/japanese/path"],
    ["japanese", { page: "session", id: "learn-nope" }, "#/subject/ja"],
    ["japanese", { page: "session", id: "practice-nope" }, "#/subject/ja"],
    ["japanese", { page: "checkpoints", id: "cp-nope" }, "#/japanese/checkpoints"],
    ["mind", { page: "bogus" }, "#/mind/path"]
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

step("Z · Boot JS <= 5,370,002 B, smoke230 & smoke119 ratchets, gen_lazy_index, card_lint & run_smoke discovery", async () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const held = new Set();
  for (const m of html.matchAll(/<template data-lazy="[^"]+">([\s\S]*?)<\/template>/g)) {
    for (const x of m[1].matchAll(/src="([^"]+)"/g)) held.add(x[1]);
  }
  const bootBytes = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1])
    .filter((s) => !/^https?:/.test(s) && s !== "js/env.local.js" && !held.has(s))
    .reduce((n, s) => n + fs.statSync(path.join(ROOT, s)).size, 0);
  assert(bootBytes <= 5370002, `Boot JS ${bootBytes} B > 5,370,002 B cap`);
  const minduiBytes = fs.statSync(path.join(ROOT, "js/core/mindui.js")).size;
  assert(minduiBytes <= 27043, `js/core/mindui.js grew above 68213cb2 baseline: ${minduiBytes} > 27043`);

  const b230 = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/baselines/smoke230-touch.json"), "utf8"));
  const keys230 = Object.keys(b230);
  const jmKeys230 = keys230.filter((k) => /^(subject:ja|ja\b|ja:|subject:mind|mind\b|mind:)/.test(k));
  assert(keys230.length <= 201 && jmKeys230.length === 0, `smoke230 not ratcheted: ${keys230.length} keys, JM/Mind keys: ${JSON.stringify(jmKeys230)}`);

  const b119 = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/baselines/smoke119-css.json"), "utf8"));
  const jm119 = (b119.collisions || []).filter((c) => /\.(k-ja-|k-mind-)/.test(c));
  assert((b119.collisions || []).length <= 19 && jm119.length === 0, `smoke119 not ratcheted: ${JSON.stringify(jm119)}`);

  for (const cmd of [["tools/gen_lazy_index.mjs", "--check"], ["tools/card_lint.mjs", "--check"]]) {
    const r = spawnSync(process.execPath, cmd, { cwd: ROOT, encoding: "utf8" });
    assert(r.status === 0, `${cmd.join(" ")} failed: ${r.stdout} ${r.stderr}`);
  }
  const list = spawnSync(process.execPath, ["tools/run_smoke.mjs", "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(list.status === 0 && /smoke236\.test\.js/.test(list.stdout), "run_smoke --list missed smoke236.test.js");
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
    else console.log("\nSMOKE236 OK — " + steps.length + " steps");
  } finally {
    if (chSample) await chSample.close();
    if (chEmpty) await chEmpty.close();
    if (srv) srv.close();
  }
})();

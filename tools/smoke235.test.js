/* Kurenai OS — smoke235.test.js
   W3 / W9 Wave 5 (Code Space): live headless-Chrome verification of all 26
   landed Wave 5 findings across Mac (1440×900), iPad landscape (1180×820),
   iPad portrait (820×1180), and iPhone (402×874 & 375×812, DPR 2, coarse),
   on both Sample and Empty accounts, Graphite and Atelier Dawn themes, with
   4-edge elementFromPoint hit-testing, focus restoration, routing history.back
   checks, plus boot-budget and ratchet guards.
   (CO-24 verified already closed by CO-41 at js/modules/code.js:1829.)

     A · CO-05 / CO-11 /   Code desk analytics 4-col compact on iPad portrait
         CO-12 / CO-34     (Sample & Empty), single-row stage head with Start
                           focus in hero (and phone title bar), unclipped stage
                           path + :focus-visible in Graphite & Dawn, For the
                           computer count + Show all (0/4/6 items) & 4-edge hit
     B · CO-08 / CO-10 /   Capstone 6-step bar >= 44×44 + 4-edge hit across
         CO-22 / CO-30 /   820/402/375; listing Run/Reset/Copy >= 44×44 + 4-edge
         CO-29             hit + readable caption on 402/375; Skill map rows &
                           bands >= 44×44 + 4-edge hit + wide lesson column at
                           1180; Retrieval due titles wrap without nowrap clip
     C · CO-15 / CO-16 /   Task pass stops timer & offers forward CTA; Daily 20
         CO-20 / CO-25 /   Done replaces stale why; SQL task hides stdin & uses
         CO-26             single-col pre examples; See the answer copy + dialog
                           Escape restores focus; Run compile error updates
                           Problems tab count (1 -> 0)
     D · CO-13 / CO-36 /   Phone Best-on-computer shows full Input/Output (and
         CO-19 / CO-21 /   SQL single-col), plus settings reason & link when
         CO-27 / CO-28     phoneTasks=false; SQL timeout copy; error & runtime
                           card AAA contrast in Graphite & Dawn; runtime card
                           task context & Check summary + dialog ✕ focus restore
     E · CO-14 / CO-18 /   Rider project numeric lesson sort (10.1..10.10);
         CO-31 / CO-35 /   Settings drops disabled slider (balanced 2-col grid);
         CO-37             Track T2 5-part hole-free grid + aligned heads;
                           Retrieval listbox aria-activedescendant + live stage
                           on ArrowDown; Capstone & Rider briefs fill card width
     F · CO-33             Unknown Code IDs/pages (task, capstone, project,
                           track, weekend, bogus) replace location.hash cleanly
                           and support history.back() with zero redirect loop
     Z · Boot JS <= 5,370,002 B, smoke230 ratcheted (<= 228 keys, zero Code
         keys), smoke119 ratcheted (<= 28 collisions, zero .k-cx-*),
         gen_lazy_index --check, card_lint & run_smoke discovery

   Run: node tools/smoke235.test.js                                        */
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
  await ch.evaluate("KOS.lazy && KOS.lazy.need(['content-code', 'page-code', 'page-subject', 'page-topic'])");
  await sleep(250);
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

/* 4-edge + centre elementFromPoint hit test helper executed inside Chrome */
const HIT4_HELPER = `
async function hit4(els) {
  const fails = [];
  const rects = [];
  const settle = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 16)));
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
    rects.push({ lbl, l: r.left, r: r.right, t: r.top, b: r.bottom });
  }
  const overlaps = [];
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i], b = rects[j];
      const ox = Math.min(a.r, b.r) - Math.max(a.l, b.l);
      const oy = Math.min(a.b, b.b) - Math.max(a.t, b.t);
      if (ox > 0.5 && oy > 0.5) overlaps.push({ a: a.lbl, b: b.lbl, ox: +ox.toFixed(1), oy: +oy.toFixed(1) });
    }
  }
  return { count: els.length, fails, overlaps };
}
`;

let srv = null, chSample = null, chEmpty = null, SKIP_CHROME = null;

step("A · CO-05 / CO-11 / CO-12 / CO-34: Code desk analytics, hero focus, stage-path focus rings (Graphite & Dawn), and For the computer", async () => {
  if (SKIP_CHROME) return "SKIP";

  /* 1. CO-05 + CO-11 on Mac 1440 & iPad portrait 820 (Sample & Empty) */
  for (const [label, ch] of [["sample", chSample], ["empty", chEmpty]]) {
    await setVP(ch, 1440, 900, false);
    await show(ch, "subject", "code", "[data-ui~='code.analytics']");
    const mac = await ch.evaluate(`(() => {
      const sa = document.querySelector("[data-ui~='code.analytics']");
      const tiles = [...sa.querySelectorAll("[data-ui~='study.analytics-tile']")];
      const rows = [...new Set(tiles.map((t) => Math.round(t.getBoundingClientRect().top / 10)))];
      const sh = document.querySelector(".k-stage-head");
      const foc = document.querySelector("[data-ui~='code.focus']");
      const hero = document.querySelector("[data-ui~='code.hero']");
      return {
        saH: Math.round(sa.getBoundingClientRect().height),
        /* it ends with the card beside it (50d), with little room to spare */
        ragged: Math.round(Math.abs(sa.getBoundingClientRect().bottom - sa.nextElementSibling.getBoundingClientRect().bottom)),
        slack: Math.round(sa.getBoundingClientRect().height - sa.querySelector(".k-sa-grid").getBoundingClientRect().height - sa.querySelector(".k-card-head").getBoundingClientRect().height),
        tileRows: rows.length,
        shH: Math.round(sh.getBoundingClientRect().height),
        focusInRow: !!(foc && foc.closest("#page-actions") && !hero.contains(foc))
      };
    })()`);
    assert(mac.tileRows === 2 && mac.ragged <= 2 && mac.slack < 170, `CO-05 Mac ${label} analytics stretched: ${JSON.stringify(mac)}`);
    assert(mac.shH <= 64 && mac.focusInRow, `CO-11 Mac ${label} stage-head/focus: ${JSON.stringify(mac)}`);

    await setVP(ch, 820, 1180, true);
    await show(ch, "subject", "code", "[data-ui~='code.analytics']");
    const ipad = await ch.evaluate(`(async () => {
      ${HIT4_HELPER}
      const sa = document.querySelector("[data-ui~='code.analytics']");
      const tiles = [...sa.querySelectorAll("[data-ui~='study.analytics-tile']")];
      const rows = [...new Set(tiles.map((t) => Math.round(t.getBoundingClientRect().top / 10)))];
      const sh = document.querySelector(".k-stage-head");
      const sc = document.querySelector("#subnav")?.closest(".k-scroller");
      const foc = document.querySelector("[data-ui~='code.focus']");
      const hero = document.querySelector("[data-ui~='code.hero']");
      const links = [...document.querySelectorAll("[data-ui~='code.weekend'] .k-card-head .k-link, [data-ui~='code.skillmap-card'] .k-card-head .k-link, [data-ui~='code.projects-later']")].filter((e) => e.offsetParent);
      return {
        saH: Math.round(sa.getBoundingClientRect().height),
        tileRows: rows.length,
        shH: Math.round(sh.getBoundingClientRect().height),
        hasScroller: !!sc,
        focusInRow: !!(foc && foc.closest("#page-actions") && !hero.contains(foc)),
        hit: await hit4(links)
      };
    })()`);
    assert(ipad.tileRows === 2 && ipad.saH < 310, `CO-05 iPad ${label} analytics stacked 4 rows: ${JSON.stringify(ipad)}`);
    assert(ipad.shH <= 64 && ipad.hasScroller && ipad.focusInRow, `CO-11 iPad ${label} stage head wrapped: ${JSON.stringify(ipad)}`);
    assert(ipad.hit.fails.length === 0 && ipad.hit.overlaps.length === 0, `CO-30/smoke230 iPad ${label} desk links hit4: ${JSON.stringify(ipad.hit)}`);
  }

  /* 2. CO-11 phone title bar + CO-12 stage-path focus rings in Graphite & Dawn at 402×874 and 375×812 */
  for (const [w, h] of [[402, 874], [375, 812]]) {
    await setVP(chSample, w, h, true);
    await show(chSample, "subject", "code", "[data-ui~='code.stage-path']");
    for (const theme of ["", "atelier-dawn"]) {
      const res = await chSample.evaluate(`(async () => {
        if (${JSON.stringify(theme)}) document.documentElement.setAttribute("data-theme", ${JSON.stringify(theme)});
        else document.documentElement.removeAttribute("data-theme");
        await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 20)));
        const main = document.getElementById("main");
        const pathEl = document.querySelector("[data-ui~='code.stage-path']");
        const track = pathEl.closest(".k-scroller-track") || pathEl;
        track.scrollLeft = 0;
        const first = pathEl.querySelector("button[data-ui~='code.path-unit']");
        first.focus({ preventScroll: true });
        const cs = getComputedStyle(first), r = first.getBoundingClientRect(), tr = track.getBoundingClientRect();
        const ext = (parseFloat(cs.outlineWidth) || 0) + Math.max(0, parseFloat(cs.outlineOffset) || 0);
        const foc = document.querySelector("[data-ui~='code.focus']");
        const fr = foc ? foc.getBoundingClientRect() : null;
        const inTitle = !!(foc && foc.closest("[data-ui~='shell.phone-title']"));
        return {
          overflow: main.scrollWidth > main.clientWidth,
          scrollW: main.scrollWidth, clientW: main.clientWidth,
          gapLeft: +(r.left - tr.left).toFixed(1),
          ext: +ext.toFixed(1),
          unclipped: r.left - ext >= tr.left - 0.5 && r.top - ext >= tr.top - 0.5 && r.bottom + ext <= tr.bottom + 0.5,
          focusInTitle: inTitle,
          focusW: fr ? Math.round(fr.width) : 0, focusH: fr ? Math.round(fr.height) : 0
        };
      })()`);
      assert(!res.overflow, `CO-12 ${w}×${h} ${theme || "graphite"} #main overflow: ${JSON.stringify(res)}`);
      assert(res.gapLeft >= 7.5 && res.unclipped, `CO-12 ${w}×${h} ${theme || "graphite"} focus ring clipped: ${JSON.stringify(res)}`);
      assert(res.focusInTitle && res.focusW >= 44 && res.focusH >= 44, `CO-11 ${w}×${h} phone Start focus: ${JSON.stringify(res)}`);
    }
    await chSample.evaluate("document.documentElement.removeAttribute('data-theme'); true");
  }

  /* 3. CO-34: For the computer (0, 4, and 6 saved items + Show all disclosure) */
  await setVP(chSample, 1440, 900, false);
  const laterRes = await chSample.evaluate(`(async () => {
    const S = KOS.code.state();
    const orig = JSON.parse(JSON.stringify(S.later || {}));
    const checkCount = (n) => {
      S.later = {};
      const ids = ["1.1-box", "1.2-types", "1.3-total", "1.4-hours", "2.1-sign", "2.9-guess"];
      for (let i = 0; i < n; i++) KOS.code.saveLater("task", ids[i], ids[i].split("-")[0]);
      KOS.show("subject", "code");
      const card = document.querySelector("[data-ui~='code.later']");
      const meta = (card.querySelector(".k-card-meta") || {}).textContent || "";
      const rows = card.querySelectorAll("[data-ui~='code.later-row']").length;
      const more = card.querySelector("[data-ui~='code.later-more']");
      let expandedRows = 0, expandedText = "";
      if (more) {
        more.click();
        const extra = card.querySelector("[data-ui~='code.later-extra']");
        expandedRows = extra && !extra.hidden ? card.querySelectorAll("[data-ui~='code.later-row']").length : 0;
        expandedText = more.textContent;
      }
      return { n, meta, rows, hasMore: !!more, moreLabel: more ? more.textContent : "", expandedRows, expandedText };
    };
    const r0 = checkCount(0), r4 = checkCount(4), r6 = checkCount(6);
    S.later = orig; KOS.store.save();
    return { r0, r4, r6 };
  })()`);
  assert(laterRes.r0.rows === 0 && !laterRes.r0.hasMore, `CO-34 empty variant: ${JSON.stringify(laterRes.r0)}`);
  assert(laterRes.r4.rows === 4 && !laterRes.r4.hasMore && /4 saved/.test(laterRes.r4.meta), `CO-34 4-item variant: ${JSON.stringify(laterRes.r4)}`);
  assert(laterRes.r6.hasMore && /6 saved/.test(laterRes.r6.meta) && laterRes.r6.expandedRows === 6 && /Show fewer/.test(laterRes.r6.expandedText), `CO-34 6-item variant: ${JSON.stringify(laterRes.r6)}`);
});

step("B · CO-08 / CO-10 / CO-22 / CO-29 / CO-30: Capstone steps, lesson listings, Skill map & Retrieval touch + typography", async () => {
  if (SKIP_CHROME) return "SKIP";

  /* 1. CO-08: Capstone step bar 6 steps >= 44×44 + 4-edge hit + zero #main overflow at 820, 402, 375 */
  for (const [w, h] of [[820, 1180], [402, 874], [375, 812]]) {
    await setVP(chSample, w, h, true);
    await show(chSample, "code", { page: "capstone", id: "C1" }, "[data-ui~='code.cap-steps']");
    const cap = await chSample.evaluate(`(async () => {
      ${HIT4_HELPER}
      const main = document.getElementById("main");
      const bar = document.querySelector("[data-ui~='code.cap-steps']");
      const steps = [...bar.querySelectorAll("button[role='tab']")];
      const hit = await hit4(steps);
      return { overflow: main.scrollWidth > main.clientWidth, hit };
    })()`);
    assert(!cap.overflow, `CO-08 ${w}×${h} #main overflow`);
    assert(cap.hit.count === 6 && cap.hit.fails.length === 0 && cap.hit.overlaps.length === 0, `CO-08 ${w}×${h} step hit4: ${JSON.stringify(cap.hit)}`);
  }

  /* 2. CO-10 & CO-22: Lesson listings Run / Reset / Copy >= 44×44 + 4-edge hit + full caption width on 820, 402, 375 */
  for (const [w, h] of [[820, 1180], [402, 874], [375, 812]]) {
    await setVP(chSample, w, h, true);
    await show(chSample, "ref", { subject: "code", ref: "1.1" }, "[data-ui~='code.listing']");
    const listRes = await chSample.evaluate(`(async () => {
      ${HIT4_HELPER}
      const main = document.getElementById("main");
      const fig = document.querySelector("[data-ui~='code.listing']");
      const head = fig.querySelector(".k-ced-head");
      const file = fig.querySelector(".k-ced-file");
      const btns = [...head.querySelectorAll("button")];
      const hit = await hit4(btns);
      const fr = file.getBoundingClientRect(), hr = head.getBoundingClientRect();
      return {
        overflow: main.scrollWidth > main.clientWidth,
        headOverflow: head.scrollWidth > head.clientWidth,
        fileW: Math.round(fr.width), headW: Math.round(hr.width),
        fileBorderBottom: parseFloat(getComputedStyle(file).borderBottomWidth) || 0,
        hit
      };
    })()`);
    assert(!listRes.overflow && !listRes.headOverflow, `CO-22 ${w}×${h} listing overflow: ${JSON.stringify(listRes)}`);
    assert(listRes.fileBorderBottom === 0 && listRes.fileW >= 180, `CO-22 ${w}×${h} caption crushed: ${JSON.stringify(listRes)}`);
    assert(listRes.hit.count === 3 && listRes.hit.fails.length === 0 && listRes.hit.overlaps.length === 0, `CO-10 ${w}×${h} listing buttons hit4: ${JSON.stringify(listRes.hit)}`);
  }

  /* 3. CO-29 & CO-30: Skill map rows & band buttons >= 44×44 + 4-edge hit on 820/402/375, and wide lesson col at 1180 */
  await chSample.evaluate("KOS.code.ui().skillOpen = { U1: true }; KOS.store.save(); true");
  await setVP(chSample, 1180, 820, true);
  await show(chSample, "code", { page: "skills" }, ".k-cx-skrow");
  const sk1180 = await chSample.evaluate(`(() => {
    const row = document.querySelector(".k-cx-skrow");
    const l = row && row.querySelector(".k-cx-skrow-l");
    const cs = l && getComputedStyle(l);
    return {
      rowH: row ? Math.round(row.getBoundingClientRect().height) : 0,
      lessonW: l ? Math.round(l.getBoundingClientRect().width) : 0,
      lessonWS: cs ? cs.whiteSpace : ""
    };
  })()`);
  assert(sk1180.rowH >= 44, `CO-30 1180 skrow height < 44: ${JSON.stringify(sk1180)}`);
  assert(sk1180.lessonW >= 140 && sk1180.lessonWS !== "nowrap", `CO-29 1180 lesson column squeezed: ${JSON.stringify(sk1180)}`);

  for (const [w, h] of [[820, 1180], [402, 874], [375, 812]]) {
    await setVP(chSample, w, h, true);
    await show(chSample, "code", { page: "skills" }, "[data-ui~='code.skill-units']");
    const skTouch = await chSample.evaluate(`(async () => {
      ${HIT4_HELPER}
      const main = document.getElementById("main");
      const rows = [...document.querySelectorAll(".k-cx-skrow")].slice(0, 3);
      const bands = [...document.querySelectorAll("[data-ui~='code.band-tiles'] button")];
      const allBtn = document.querySelector("[data-ui~='code.skill-strand'] button");
      return {
        overflow: main.scrollWidth > main.clientWidth,
        rows: await hit4(rows),
        bands: await hit4(bands),
        all: await hit4([allBtn])
      };
    })()`);
    assert(!skTouch.overflow, `CO-30 ${w}×${h} skills overflow`);
    assert(skTouch.rows.fails.length === 0 && skTouch.bands.fails.length === 0 && skTouch.all.fails.length === 0, `CO-30 ${w}×${h} skills hit4: ${JSON.stringify(skTouch)}`);
  }

  /* 4. CO-29: Retrieval due titles wrap cleanly on Mac */
  await setVP(chSample, 1440, 900, false);
  const retWrap = await chSample.evaluate(`(() => {
    const cards = KOS.code.allCards().slice(0, 3);
    const S = KOS.code.state();
    cards.forEach((c) => { S.cards[c.id] = { due: KOS.srs.todayISO(), n: 1, s: 1, d: 5, l: 0 }; });
    KOS.show("code", { page: "retrieval" });
    const b = document.querySelector("[data-ui~='code.due-list'] li b");
    return { ws: b ? getComputedStyle(b).whiteSpace : "", count: document.querySelectorAll("[data-ui~='code.due-list'] li").length };
  })()`);
  assert(retWrap.count >= 2 && retWrap.ws !== "nowrap", `CO-29 retrieval due titles still nowrap: ${JSON.stringify(retWrap)}`);
});

step("C · CO-15 / CO-16 / CO-20 / CO-25 / CO-26: Task timer stop, Daily 20 done copy, SQL task examples, See answer focus, Problems count", async () => {
  if (SKIP_CHROME) return "SKIP";
  await setVP(chSample, 1440, 900, false);

  /* 1. CO-20: SQL task hides stdin & uses single-col white-space:pre examples */
  await chSample.evaluate("KOS.store.setStatus('code', 'T1.1', 'started'); KOS.store.setStatus('code', '4.1', 'started'); true");
  await show(chSample, "code", { page: "task", id: "T1.3-vat" }, "[data-ui~='code.task']");
  const sqlRes = await chSample.evaluate(`(() => {
    const stdin = document.querySelector("[data-ui~='code.stdin']");
    const ex = document.querySelector(".k-cx-ex");
    const pre = ex && ex.querySelector("pre");
    const outTxt = (document.querySelector("[data-ui~='code.output']") || {}).textContent || "";
    return {
      hasStdin: !!stdin,
      layout: ex ? ex.getAttribute("data-layout") : null,
      cols: ex ? ex.children.length : 0,
      preWS: pre ? getComputedStyle(pre).whiteSpace : "",
      outTxt
    };
  })()`);
  assert(!sqlRes.hasStdin && sqlRes.layout === "single" && sqlRes.cols === 1 && sqlRes.preWS === "pre", `CO-20 SQL task layout: ${JSON.stringify(sqlRes)}`);

  /* 2. CO-26: Run compile error sets Problems tab to 1; clean Run resets to 0 */
  await show(chSample, "code", { page: "task", id: "1.1-box" }, "[data-ui~='code.task']");
  const probRes = await chSample.evaluate(`(async () => {
    const ta = document.querySelector("[data-ui~='code.editor'] textarea");
    const setVal = (v) => { ta.value = v; ta.dispatchEvent(new Event("input", { bubbles: true })); };
    setVal("Console.WriteLine(doesNotExist);");
    document.querySelector("[data-ui~='code.run']").click();
    for (let i = 0; i < 40; i++) {
      await new Promise((r) => setTimeout(r, 100));
      if (document.querySelector("[data-ui~='code.problem']")) break;
    }
    const cntErr = document.querySelector('[data-tab="problems"] [data-ui~="code.tab-count"]').textContent;
    setVal(KOS.code.task("1.1-box").answer);
    document.querySelector("[data-ui~='code.run']").click();
    for (let i = 0; i < 40; i++) {
      await new Promise((r) => setTimeout(r, 100));
      if (document.querySelector("[data-ui~='code.stdout']")) break;
    }
    const cntOk = document.querySelector('[data-tab="problems"] [data-ui~="code.tab-count"]').textContent;
    return { cntErr, cntOk };
  })()`);
  assert(probRes.cntErr === "1" && probRes.cntOk === "0", `CO-26 Problems tab count: ${JSON.stringify(probRes)}`);

  /* 3. CO-25: See the answer confirm copy + Escape restores focus to opener */
  const seeRes = await chSample.evaluate(`(async () => {
    const opener = document.querySelector("[data-ui~='code.see-answer']");
    opener.focus();
    opener.click();
    await new Promise((r) => setTimeout(r, 60));
    const dlg = document.querySelector("[data-ui~='ui.dialog']");
    const text = dlg ? dlg.textContent : "";
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await new Promise((r) => setTimeout(r, 60));
    return {
      text,
      closed: !document.querySelector("[data-ui~='ui.dialog']"),
      restored: document.activeElement === opener
    };
  })()`);
  assert(/will no longer pay a reward/.test(seeRes.text) && !/today's first pass/.test(seeRes.text), `CO-25 copy: ${JSON.stringify(seeRes)}`);
  assert(seeRes.closed && seeRes.restored, `CO-25 Escape focus restore: ${JSON.stringify(seeRes)}`);

  /* 4. CO-15: Passing Check stops task timer & shows forward button */
  const passRes = await chSample.evaluate(`(async () => {
    const ta = document.querySelector("[data-ui~='code.editor'] textarea");
    ta.value = KOS.code.task("1.1-box").answer;
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    document.querySelector("[data-ui~='code.check']").click();
    for (let i = 0; i < 60; i++) {
      await new Promise((r) => setTimeout(r, 100));
      if (document.querySelector("[data-ui~='code.reward']")) break;
    }
    const timer = document.querySelector(".k-cx-timer");
    const t1 = timer.textContent, st = timer.getAttribute("data-state");
    await new Promise((r) => setTimeout(r, 1300));
    const t2 = timer.textContent;
    const nextBtn = document.querySelector("[data-ui~='code.next-task'], [data-ui~='code.back-lesson'], [data-ui~='code.back-desk']");
    return { t1, t2, st, hasNext: !!nextBtn };
  })()`);
  assert(passRes.st === "stopped" && passRes.t1 === passRes.t2 && passRes.hasNext, `CO-15 timer/next: ${JSON.stringify(passRes)}`);

  /* 5. CO-16: Daily 20 marked Done replaces stale 'haven't proven' why */
  const d20Res = await chSample.evaluate(`(() => {
    const plan = KOS.code.planDay();
    if (!plan || !plan.task) return { skip: true };
    const t = plan.task;
    KOS.code.recordCheck(t.id, { passed: true, pass: 1, total: 1, results: [] }, { phone: false });
    KOS.show("subject", "code");
    const why = (document.querySelector("[data-ui~='code.daily20-why']") || {}).textContent || "";
    const done = !!document.querySelector("[data-ui~='code.daily20-done']");
    return { done, why };
  })()`);
  assert(d20Res.done && !/haven't proven/i.test(d20Res.why) && /Proven today:|Completed today/.test(d20Res.why), `CO-16 Daily 20 done copy: ${JSON.stringify(d20Res)}`);
});

step("D · CO-13 / CO-36 / CO-19 / CO-21 / CO-27 / CO-28: Phone task examples & setting, SQL timeout, error contrast (Graphite & Dawn), runtime card & ✕ restore", async () => {
  if (SKIP_CHROME) return "SKIP";

  /* 1. CO-13 & CO-36 on both 402×874 and 375×812 */
  const u4TaskId = await chSample.evaluate("(KOS.code.allTasks().find((t) => t.lesson && /^4\\./.test(t.lesson) && t.examples && t.examples.length) || {}).id");
  assert(u4TaskId, "no unit 4 task with examples found");
  for (const [w, h] of [[402, 874], [375, 812]]) {
    await setVP(chSample, w, h, true);
    await show(chSample, "code", { page: "task", id: u4TaskId }, "[data-ui~='code.best-on-computer']");
    const p1 = await chSample.evaluate(`(() => {
      const main = document.getElementById("main");
      const card = document.querySelector("[data-ui~='code.best-on-computer']");
      const ex = card && card.querySelector(".k-cx-ex");
      const cardW = card.getBoundingClientRect().width;
      const exW = ex ? ex.getBoundingClientRect().width : 0;
      const keys = ex ? [...ex.querySelectorAll(".k-cx-ex-k")].map((k) => k.textContent) : [];
      return { overflow: main.scrollWidth > main.clientWidth, keys, fullW: exW >= cardW - 44 };
    })()`);
    assert(!p1.overflow && p1.keys.length === 2 && p1.fullW, `CO-13 ${w}×${h} phone example: ${JSON.stringify(p1)}`);

    const p2 = await chSample.evaluate(`(() => {
      KOS.code.ui().phoneTasks = false;
      KOS.show("code", { page: "task", id: "1.1-box" });
      const card = document.querySelector("[data-ui~='code.best-on-computer']");
      const txt = card ? card.textContent : "";
      const btn = card && card.querySelector("[data-ui~='code.phone-settings']");
      KOS.code.ui().phoneTasks = true;
      return { hasMsg: /Phone tasks are off in Code settings/.test(txt), hasBtn: !!btn };
    })()`);
    assert(p2.hasMsg && p2.hasBtn, `CO-36 ${w}×${h} phoneTasks off: ${JSON.stringify(p2)}`);
  }

  /* 2. CO-19 (SQL timeout copy), CO-27 (runtime card context), CO-28 (Check runtime summary), CO-21 (Graphite & Dawn contrast >= 7:1) */
  await setVP(chSample, 1440, 900, false);
  const cards = await chSample.evaluate(`(() => {
    const cv = document.createElement("canvas"); cv.width = 1; cv.height = 1;
    const ctx = cv.getContext("2d", { willReadFrequently: true });
    const rgbOn = (fg, bg) => { ctx.clearRect(0,0,1,1); ctx.fillStyle = bg; ctx.fillRect(0,0,1,1); ctx.fillStyle = fg; ctx.fillRect(0,0,1,1); return [...ctx.getImageData(0,0,1,1).data.slice(0,3)]; };
    const lum = (rgb) => { const s = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2]; };
    const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return +((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2); };

    const sqlCard = KOS.codeUI.errorCard({ code: "TIMEOUT", kind: "timeout", runner: "sql", msg: "Stopped after 4 seconds.", line: 0 });
    const rtTask = KOS.codeUI.errorCard({ code: "RUNTIME", kind: "runtime", msg: "Needs runtime", line: 0 }, { context: "task" });
    const rtList = KOS.codeUI.errorCard({ code: "RUNTIME", kind: "runtime", msg: "Needs runtime", line: 0 }, { context: "listing" });
    const chkRt = KOS.codeUI.results({ compile: { code: "RUNTIME", kind: "runtime", msg: "Needs runtime", line: 0 }, total: 2, pass: 0, results: [] }, { context: "task" });

    const contrast = {};
    for (const th of ["", "atelier-dawn"]) {
      if (th) document.documentElement.setAttribute("data-theme", th); else document.documentElement.removeAttribute("data-theme");
      const pageBg = getComputedStyle(document.body).backgroundColor;
      const errEl = KOS.codeUI.errorCard({ code: "CS0103", kind: "compile", msg: "x not found", line: 1 });
      const rtEl = KOS.codeUI.errorCard({ code: "RUNTIME", kind: "runtime", msg: "Needs runtime", line: 0 }, { context: "task" });
      document.body.appendChild(errEl); document.body.appendChild(rtEl);
      const errBg = rgbOn(getComputedStyle(errEl).backgroundColor, pageBg);
      const errHead = rgbOn(getComputedStyle(errEl.querySelector(".k-cx-err-head")).color, getComputedStyle(errEl).backgroundColor);
      const errCode = rgbOn(getComputedStyle(errEl.querySelector(".k-cx-err-head .k-mono")).color, getComputedStyle(errEl).backgroundColor);
      const rtBg = rgbOn(getComputedStyle(rtEl).backgroundColor, pageBg);
      const rtHead = rgbOn(getComputedStyle(rtEl.querySelector(".k-cx-err-head")).color, getComputedStyle(rtEl).backgroundColor);
      errEl.remove(); rtEl.remove();
      contrast[th || "graphite"] = { errHead: ratio(errHead, errBg), errCode: ratio(errCode, errBg), rtHead: ratio(rtHead, rtBg) };
    }
    document.documentElement.removeAttribute("data-theme");
    return {
      sqlText: sqlCard.textContent,
      rtTaskText: rtTask.textContent,
      rtListText: rtList.textContent,
      chkSum: (chkRt.querySelector("[data-ui~='code.results-sum']") || {}).textContent || "",
      contrast
    };
  })()`);
  assert(/query did not finish/i.test(cards.sqlText) && !/loop whose condition/.test(cards.sqlText), `CO-19 SQL timeout copy: ${cards.sqlText}`);
  assert(/Check needs the full runtime/.test(cards.rtTaskText) && !/listing and its output below/.test(cards.rtTaskText), `CO-27 task runtime card: ${cards.rtTaskText}`);
  assert(/listing and its output below/.test(cards.rtListText), `CO-27 listing runtime card: ${cards.rtListText}`);
  assert(/Needs the full C# runtime/.test(cards.chkSum) && !/Compile error/.test(cards.chkSum), `CO-28 Check runtime summary: ${cards.chkSum}`);
  for (const th of ["graphite", "atelier-dawn"]) {
    const c = cards.contrast[th];
    assert(c.errHead >= 7 && c.errCode >= 7 && c.rtHead >= 7, `CO-21 ${th} contrast < 7: ${JSON.stringify(c)}`);
  }

  /* 3. Dialog ✕ close focus restoration (runtime offer dialog from Settings) */
  await show(chSample, "code", { page: "settings" }, "[data-ui~='code.runtime-state']");
  const closeRes = await chSample.evaluate(`(async () => {
    const btn = document.querySelector("[data-ui~='code.runtime-offer']");
    if (!btn) return { skip: true };
    btn.focus();
    btn.click();
    await new Promise((r) => setTimeout(r, 80));
    const x = document.querySelector("[data-ui~='code.runtime-dialog'] [data-ui~='ui.dialog-close']");
    x.click();
    await new Promise((r) => setTimeout(r, 80));
    return { closed: !document.querySelector("[data-ui~='code.runtime-dialog']"), restored: document.activeElement === btn };
  })()`);
  if (!closeRes.skip) assert(closeRes.closed && closeRes.restored, `Runtime dialog ✕ focus restore: ${JSON.stringify(closeRes)}`);
});

step("E · CO-14 / CO-18 / CO-31 / CO-35 / CO-37: Rider numeric sort, Settings grid, Track T2 5-part grid, Retrieval listbox a11y, Brief fill", async () => {
  if (SKIP_CHROME) return "SKIP";
  await setVP(chSample, 1440, 900, false);

  /* 1. CO-14 & CO-37: Rider project numeric lesson sort + full-width brief */
  await show(chSample, "code", { page: "project", id: "rp-u10-library" }, "[data-ui~='code.project']");
  const rider = await chSample.evaluate(`(() => {
    const refs = [...document.querySelectorAll(".k-cx-rp-lessons button")].map((b) => b.textContent.trim().split(" ")[0]);
    const card = document.querySelector(".k-cx-capmain .k-cx-capcard");
    const prose = card && card.querySelector(".k-prose");
    return {
      refs,
      idx2: refs.indexOf("10.2"), idx10: refs.indexOf("10.10"),
      cardW: card ? Math.round(card.getBoundingClientRect().width) : 0,
      proseW: prose ? Math.round(prose.getBoundingClientRect().width) : 0
    };
  })()`);
  assert(rider.idx2 >= 0 && rider.idx10 > rider.idx2, `CO-14 Rider lesson sort wrong: ${JSON.stringify(rider.refs)}`);
  assert(rider.proseW >= rider.cardW - 60, `CO-37 Rider brief capped: ${JSON.stringify(rider)}`);

  /* 2. CO-37: Capstone C4 brief fills card width */
  await show(chSample, "code", { page: "capstone", id: "C4" }, "[data-ui~='code.capstone']");
  const capBrief = await chSample.evaluate(`(() => {
    const buildTab = document.querySelector("[data-step='build']");
    if (buildTab) buildTab.click();
    const card = document.querySelector(".k-cx-capmain .k-cx-capcard");
    const prose = card && card.querySelector(".k-cx-capbrief");
    return {
      cardW: card ? Math.round(card.getBoundingClientRect().width) : 0,
      proseW: prose ? Math.round(prose.getBoundingClientRect().width) : 0
    };
  })()`);
  assert(capBrief.proseW >= capBrief.cardW - 60, `CO-37 Capstone brief capped: ${JSON.stringify(capBrief)}`);

  /* 3. CO-18: Code settings drops disabled range slider & stays balanced */
  await show(chSample, "code", { page: "settings" }, ".k-cx-settings");
  const setRes = await chSample.evaluate(`(() => {
    const ranges = document.querySelectorAll(".k-cx-settings input[type='range']").length;
    const cards = [...document.querySelectorAll(".k-cx-settings > .k-card")].map((c) => {
      const r = c.getBoundingClientRect();
      return { y: Math.round(r.top), x: Math.round(r.left), w: Math.round(r.width) };
    });
    return { ranges, count: cards.length, cards };
  })()`);
  assert(setRes.ranges === 0 && setRes.count === 5, `CO-18 settings cards/ranges: ${JSON.stringify(setRes)}`);

  /* 4. CO-31: Track T2 5-part grid leaves zero empty cell on row 2 & aligns heads */
  await show(chSample, "code", { page: "track", id: "T2" }, "[data-ui~='code.track-parts']");
  const t2 = await chSample.evaluate(`(() => {
    const grid = document.querySelector("[data-ui~='code.track-parts']");
    const gr = grid.getBoundingClientRect();
    const parts = [...grid.querySelectorAll(".k-cx-part")].map((p) => {
      const r = p.getBoundingClientRect();
      const head = p.querySelector(".k-card-head");
      const meta = p.querySelector(".k-card-meta");
      return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), w: Math.round(r.width), headH: Math.round(head.getBoundingClientRect().height), metaT: Math.round(meta.getBoundingClientRect().top), headT: Math.round(head.getBoundingClientRect().top) };
    });
    return { gridRight: Math.round(gr.right), align: getComputedStyle(grid).alignItems, parts };
  })()`);
  /* invariant 50d: cards in one row end on one line */
  assert(t2.parts.length === 5 && t2.align === "stretch", `CO-31 T2 parts/align: ${JSON.stringify(t2)}`);
  t2.parts.forEach((p) => t2.parts.forEach((q) => assert(p.t !== q.t || Math.abs(p.b - q.b) <= 1, `50d: the cards of one row end together: ${JSON.stringify(t2)}`)));
  assert(Math.abs(t2.parts[4].r - t2.gridRight) <= 4 && t2.parts[3].w > t2.parts[0].w, `CO-31 T2 row 2 empty cell: ${JSON.stringify(t2)}`);

  /* 4a. an in-app capstone's brief is readable where the workspace stacks
     (iPad portrait: it was 24px tall) */
  await setVP(chSample, 820, 1180, true);
  await show(chSample, "code", { page: "capstone", id: "C1" }, "[data-ui~='code.capstone']");
  const briefH = await chSample.evaluate(`(async () => {
    const tab = document.querySelector("[data-step='build']");
    if (tab) tab.click();
    await new Promise((r) => setTimeout(r, 400));
    const b = document.querySelector("[data-ui~='code.cap-brief']");
    return b ? { h: b.clientHeight, full: b.scrollHeight } : null;
  })()`);
  assert(briefH && briefH.h >= Math.min(400, briefH.full), `the brief at 820px: ${JSON.stringify(briefH)}`);
  await setVP(chSample, 1440, 900, false);

  /* 5. CO-35: Retrieval Due listbox sets aria-activedescendant & updates stage on ArrowDown */
  await chSample.evaluate(`(() => {
    const cards = KOS.code.allCards().slice(0, 3);
    const S = KOS.code.state();
    cards.forEach((c) => { S.cards[c.id] = { due: KOS.srs.todayISO(), n: 1, s: 1, d: 5, l: 0 }; });
    return cards.length;
  })()`);
  await show(chSample, "code", { page: "retrieval" }, "[data-ui~='code.due-list']");
  const lb = await chSample.evaluate(`(() => {
    const list = document.querySelector("[data-ui~='code.due-list']");
    list.focus();
    const id1 = list.getAttribute("aria-activedescendant");
    const stage1 = (document.querySelector("[data-ui~='code.retrieval-card']") || {}).textContent || "";
    list.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    const id2 = list.getAttribute("aria-activedescendant");
    const opt2 = id2 && document.getElementById(id2);
    const stage2 = (document.querySelector("[data-ui~='code.retrieval-card']") || {}).textContent || "";
    return {
      id1, id2,
      opt2Selected: opt2 && opt2.getAttribute("aria-selected") === "true",
      focusKept: document.activeElement === list,
      stageChanged: stage1 !== stage2
    };
  })()`);
  assert(lb.id1 && lb.id2 && lb.id1 !== lb.id2 && lb.opt2Selected && lb.focusKept && lb.stageChanged, `CO-35 listbox: ${JSON.stringify(lb)}`);
});

step("E2 · 286 / 287 / 288 / 314 / U3: the task bar, the short brief, the concept under its row, the chosen filter, Start focus", async () => {
  if (SKIP_CHROME) return "SKIP";
  const size = async (w, h) => { await chSample.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false }); await sleep(250); };
  const taskId = await chSample.evaluate(`KOS.code.tasksOf("1.1")[0].id`);
  await size(820, 1180);
  await show(chSample, "code", { page: "task", id: taskId }, "[data-ui~='code.task-bar']");
  const nar = await chSample.evaluate(`(() => {
    const r = (s) => document.querySelector(s).getBoundingClientRect();
    const bar = r("[data-ui~='code.task-bar']"), chk = r("[data-ui~='code.check']");
    return { inBar: !!document.querySelector("[data-ui~='code.task-bar'] [data-ui~='code.check']"), seen: bar.bottom <= innerHeight && bar.top > innerHeight / 2, h: chk.height,
      ex: [...document.querySelectorAll(".k-cx-tp-body > :not(.k-cx-stmt)")].filter((n) => n.getClientRects().length && !n.matches("[data-ui~='code.task-brief']")).length,
      more: document.querySelector("[data-ui~='code.task-brief']").getClientRects().length };
  })()`);
  assert(nar.inBar && nar.seen && nar.h >= 32 && nar.more && nar.ex === 0, `287 portrait: ${JSON.stringify(nar)}`);
  /* Run is in the bar there, its output below: the bar says what came of it */
  const ran = await chSample.evaluate(`(async () => {
    const run = KOS.codeRun.run; KOS.codeRun.run = () => Promise.resolve({ ok: true, stdout: "hello\\n" });
    document.querySelector("[data-ui~='code.run']").click(); await new Promise((r) => setTimeout(r, 100));
    KOS.codeRun.run = run;
    const v = document.querySelector("[data-ui~='code.task-verdict']"), go = document.querySelector("[data-ui~='code.task-results-go']");
    const out = { v: v.getClientRects().length && v.textContent, go: go && go.textContent };
    /* Check from the keyboard: the focus is not dropped when the button rests */
    const check = KOS.codeRun.check; KOS.codeRun.check = (s) => Promise.resolve({ passed: false, pass: 0, total: s.cases.length, results: s.cases.map((c, i) => ({ i, ok: false, out: c.out, got: "x" })) });
    const b = document.querySelector("[data-ui~='code.check']"); b.focus(); b.click(); await new Promise((r) => setTimeout(r, 200));
    KOS.codeRun.check = check;
    out.focus = document.activeElement === b; out.fail = v.textContent;
    return out;
  })()`);
  assert(/Ran/.test(ran.v) && ran.go === "See the output" && ran.focus && /^✗ 0 of/.test(ran.fail), `286 Run and the focus: ${JSON.stringify(ran)}`);
  await show(chSample, "code", { page: "skills" }, ".k-cx-skrow");
  const sk = await chSample.evaluate(`(async () => {
    const row = [...document.querySelectorAll(".k-cx-skrow")].filter((n) => n.getClientRects().length)[1]; row.click();
    await new Promise((r) => setTimeout(r, 200));
    const now = [...document.querySelectorAll(".k-cx-skrow")].filter((n) => n.getClientRects().length)[1], li = now.closest("li"), c = document.querySelector(".k-cx-concept");
    const top = document.querySelector(".k-cx-sktop").getBoundingClientRect();
    return { inside: li.contains(c), gap: Math.round(c.getBoundingClientRect().top - now.getBoundingClientRect().bottom), legend: top.height > 0 && top.bottom <= li.getBoundingClientRect().top };
  })()`);
  assert(sk.inside && sk.gap >= 0 && sk.gap < 24 && sk.legend, `288 concept under its row, legend above: ${JSON.stringify(sk)}`);
  await size(1470, 832);
  await show(chSample, "code", { page: "map" }, ".k-cx-mapbar");
  const seg = await chSample.evaluate(`(() => { const on = document.querySelector(".k-cx-mapbar [aria-checked='true']"), off = document.querySelector(".k-cx-mapbar [aria-checked='false']");
    return { on: on.textContent, a: getComputedStyle(on).backgroundColor, b: getComputedStyle(off).backgroundColor }; })()`);
  assert(/All/.test(seg.on) && seg.a !== seg.b, `314 the chosen filter shows: ${JSON.stringify(seg)}`);
  /* U3: Start focus is at the right end of the tabs' own row, the same on every desk and at every width over the phone's */
  for (const [w, h] of [[1440, 900], [1180, 820], [820, 1180]]) {
    await size(w, h);
    for (const d of ["compsci", "maths", "it", "code", "ja", "mind", "creatives"]) {
      await show(chSample, "subject", d, "#page-actions [aria-label='Start focus']");
      await sleep(80);
      const at = await chSample.evaluate(`(() => {
        const r = (s) => document.querySelector(s).getBoundingClientRect();
        const t = r("#subnav"), f = r("#page-actions [aria-label='Start focus']"), a = r("#page-actions"), m = r("#main"), on = r("#subnav [aria-current='page']");
        return { n: document.querySelectorAll("#stage [aria-label='Start focus']").length, off: Math.round(Math.abs((t.top + t.bottom) / 2 - (f.top + f.bottom) / 2)),
          right: Math.round(m.right - a.right), gap: Math.round(f.left - t.right), seen: on.left >= t.left - 1 && on.right <= t.right + 1 };
      })()`);
      assert(at.n === 1 && at.off <= 2 && Math.abs(at.right) <= 1 && at.gap >= 4 && at.seen, `U3 ${d} at ${w}: Start focus on the tabs' row: ${JSON.stringify(at)}`);
    }
  }
  await chSample.send("Emulation.clearDeviceMetricsOverride");
});

step("F · CO-33: Unknown Code IDs and pages replace location.hash cleanly with zero history.back() loop", async () => {
  if (SKIP_CHROME) return "SKIP";
  await setVP(chSample, 1440, 900, false);

  const cases = [
    [{ page: "task", id: "nope-1" }, "#/subject/code"],
    [{ page: "capstone", id: "C9" }, "#/code/map"],
    [{ page: "project", id: "rp-nope" }, "#/code/map"],
    [{ page: "track", id: "T99" }, "#/code/map"],
    [{ page: "weekend", id: "wk-nope" }, "#/code/weekend"],
    [{ page: "bogus" }, "#/code/map"]
  ];
  for (const [badArg, expectedHash] of cases) {
    await show(chSample, "home", undefined, "#main > *");
    await sleep(80);
    await chSample.evaluate(`KOS.show("code", ${JSON.stringify(badArg)})`);
    await sleep(220);
    const after = await chSample.evaluate("location.hash");
    assert(after === expectedHash, `CO-33 ${JSON.stringify(badArg)} hash stayed ${after}, expected ${expectedHash}`);
    await chSample.evaluate("history.back()");
    await sleep(250);
    const back = await chSample.evaluate("location.hash");
    assert(back === "#/home", `CO-33 ${JSON.stringify(badArg)} history.back() looped to ${back}`);
  }
});

step("Z · Boot JS <= 5,370,002 B, smoke230 & smoke119 ratchets, gen_lazy_index, card_lint & run_smoke discovery", async () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const bootHtml = html.replace(/<template\b[^>]*>[\s\S]*?<\/template>/g, "");
  let bootBytes = 0;
  for (const m of bootHtml.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)) {
    const p = path.join(ROOT, m[1].split("?")[0]);
    if (fs.existsSync(p)) bootBytes += fs.statSync(p).size;
  }
  assert(bootBytes <= 5370002, `Boot JS ${bootBytes} B > 5,370,002 B cap`);

  const b230 = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/baselines/smoke230-touch.json"), "utf8"));
  const keys230 = Object.keys(b230);
  const codeKeys230 = keys230.filter((k) => /code/i.test(k));
  assert(keys230.length <= 228 && codeKeys230.length === 0, `smoke230 not ratcheted: ${keys230.length} keys, code keys: ${JSON.stringify(codeKeys230)}`);

  const b119 = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/baselines/smoke119-css.json"), "utf8"));
  const cx119 = (b119.collisions || []).filter((c) => /\.k-cx-/.test(c));
  assert((b119.collisions || []).length <= 28 && cx119.length === 0, `smoke119 not ratcheted: ${JSON.stringify(cx119)}`);

  for (const cmd of [["tools/gen_lazy_index.mjs", "--check"], ["tools/card_lint.mjs", "--check"]]) {
    const r = spawnSync(process.execPath, cmd, { cwd: ROOT, encoding: "utf8" });
    assert(r.status === 0, `${cmd.join(" ")} failed: ${r.stdout} ${r.stderr}`);
  }
  const list = spawnSync(process.execPath, ["tools/run_smoke.mjs", "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(list.status === 0 && /smoke235\.test\.js/.test(list.stdout), "run_smoke --list missed smoke235.test.js");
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
    else console.log("\nSMOKE235 OK — " + steps.length + " steps");
  } finally {
    if (chSample) await chSample.close();
    if (chEmpty) await chEmpty.close();
    if (srv) srv.close();
  }
})();

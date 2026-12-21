/* Kurenai OS — smoke31.test.js
   Governor v5 UI/UX regression suite.
   Covers the presentation contract only: core Governor/session/cropper
   semantics remain guarded by smoke3, smoke15 and smoke16. */
const { JSDOM } = require("jsdom");
const { indexedDB, IDBKeyRange } = require("fake-indexeddb");
const fs = require("fs");
const path = require("path");
const { readCss } = require("./lib/css");
const ROOT = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const dom = new JSDOM(html, { url: "http://localhost/index.html", runScripts: "outside-only", pretendToBeVisual: true });
const { window } = dom;
const { document } = window;
window.indexedDB = indexedDB;
window.IDBKeyRange = IDBKeyRange;
window.requestAnimationFrame = cb => setTimeout(cb, 0);
window.confirm = () => true;
window.__kosAutoConfirm = true;
window.fetch = () => Promise.resolve({ ok: true, status: 200, headers: { get: () => null }, json: () => Promise.resolve({ data: {} }), text: () => Promise.resolve("") });
const noop = () => {};
window.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: (t, k) => k === "measureText" ? () => ({ width: 10 }) : noop, set: () => true });

const errors = [];
window.addEventListener("error", e => errors.push(e.message));
for (const src of [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1])) {
  try { window.eval(fs.readFileSync(path.join(ROOT, src), "utf8")); }
  catch (e) { errors.push(`LOAD ${src}: ${e.message}`); }
}
const KOS = window.KOS;
if (KOS.autosync) KOS.autosync.stop();
const tick = ms => new Promise(r => setTimeout(r, ms || 0));
const steps = [];
function step(name, fn) { steps.push([name, fn]); }

/* Graphite step 6 (frame 12a): XP is the hero's own bar, so the stack is
   four instruments — Live HP, Gold, Review queue, Study streak */
step("Status uses one identity hero and four non-duplicated instruments", async () => {
  KOS.show("governor");
  await tick(40);
  const main = document.getElementById("main");
  if (!document.querySelector("[data-ui~='gov.head'] [data-ui~='gov.id-access']")) throw new Error("the Governor's test menu is missing");
  if (main.querySelector("[data-ui~='gov.seat'] .id-side")) throw new Error("telemetry duplicated in hero");
  const vitals = main.querySelectorAll("[data-ui~='gov.instruments'] [data-ui~='gov.vital']");
  if (vitals.length !== 5) throw new Error(`expected the five states, got ${vitals.length}`);
  const labels = [...vitals].map(v => v.querySelector("[data-ui~='gov.vital-label']").textContent);
  for (const label of ["Live HP", "Gold", "Review queue", "Study streak", "Rest streak"])
    if (!labels.includes(label)) throw new Error(`missing instrument ${label}`);
  if (!main.querySelector("[data-ui~='gov.seat'] [data-ui~='gov.xp']")) throw new Error("XP bar missing from the hero");
});

step("Each Governor tab owns its page heading and Status can preview both HP sides without mutating HP", async () => {
  const g = KOS.store.state.governor;
  const hp0 = g.hp;
  const main = document.getElementById("main");
  const off = [...document.querySelectorAll('[data-ui~="gov.hp-preview-btn"]')].find(b => b.textContent === "Critical");
  off.click();
  if (KOS.store.state.governor.hp !== hp0) throw new Error("HP preview mutated the Governor economy");
  if (!document.querySelector("[data-ui~='gov.status'][data-hp='critical'] [data-ui~='gov.recovery']")) throw new Error("critical preview did not expose recovery UI");
  KOS.show("governor", "avatar", { _nav: true });
  await tick(40);
  if (document.querySelector("[data-ui~='gov.head'] h1").textContent !== "Avatar & profile") throw new Error("Avatar kept the global Status title");
  KOS.show("governor", undefined, { _nav: true });
  await tick(40);
  [...document.querySelectorAll('[data-ui~="gov.hp-preview-btn"]')].find(b => b.textContent === "Live").click();
});

/* Graphite step 6 (frame 12a): the cadence is 26 weeks, with a Rest rhythm
   view of the Collection's own ledger beside Study */
step("Cadence is exactly 26 weeks / 182 days and never claims a year", async () => {
  const main = document.getElementById("main");
  const heat = main.querySelector("[data-ui~='gov.b-heat']");
  if (!/last 26 weeks/i.test(heat.textContent)) throw new Error("26-week label missing");
  if (/last (12 months|year)/i.test(heat.textContent)) throw new Error("year cadence copy survived");
  const cells = heat.querySelectorAll("[data-ui~='chart.heatmap'] svg rect");
  if (cells.length !== 182) throw new Error(`expected 182 heat cells, got ${cells.length}`);
  const rest = [...heat.querySelectorAll("[role='tab']")].find(b => /Rest rhythm/.test(b.textContent));
  if (!rest) throw new Error("no Rest rhythm view");
  rest.click();
  if (heat.querySelector("[data-ui~='gov.heat-stats']").dataset.mode !== "rest") throw new Error("Rest rhythm did not switch the cadence");
  if (heat.querySelectorAll("[data-ui~='chart.heatmap'] svg rect").length !== 182) throw new Error("the rest cadence changed its span");
});

step("Primary ledger keeps milestones and hides low-signal/system traffic", async () => {
  KOS.sessions.log({ type: "media", metrics: { module: "anime", action: "sync-reward", entries: 3 } });
  KOS.sessions.log({ type: "media", metrics: { title: "Quiet Show", action: "progress" } });
  KOS.sessions.log({ type: "focus", dur: 600, metrics: { complete: false, mins: 10 } });
  KOS.sessions.log({ type: "focus", dur: 1500, metrics: { complete: true, mins: 25 } });
  KOS.sessions.log({ type: "todo", metrics: { item: "Finish assignment" } });
  KOS.show("governor", undefined, { _nav: true });
  await tick(40);
  const text = document.querySelector("[data-ui~='gov.b-ledger']").textContent;
  if (!/Focus session completed/.test(text) || !/Finish assignment/.test(text)) throw new Error("meaningful acts missing");
  if (/sync completed|Progress saved|ended early/i.test(text)) throw new Error("low-signal event leaked into primary ledger");
});

/* Graphite step 6 (frame 12a2): the dispatch is the recovery checklist
   (KOS.governor.recoveryTasks), with its progress and the HP goal */
step("Recovery dispatch carries the checklist, its progress and the goal", async () => {
  const g = KOS.store.state.governor;
  g.hp = 40;
  KOS.show("governor", undefined, { _nav: true });
  await tick(40);
  const rec = document.querySelector("[data-ui~='gov.recovery']");
  if (!rec || !rec.querySelector("[data-ui~='gov.rec-go']")) throw new Error("recovery dispatch/action missing");
  if (rec.querySelectorAll("[role='listitem']").length !== KOS.governor.recoveryTasks().length) throw new Error("the checklist is not the recovery tasks");
  if (!/Nothing locks/.test(rec.textContent)) throw new Error("the dispatch implies a lock (invariant 2)");
  if (!/HP 40 → 60 to reach Healthy/.test(rec.textContent)) throw new Error("the dispatch does not name the HP goal");
  g.hp = 100; KOS.store.save();
});

/* Graphite step 6 (frame 12d): the week's facts are one line beside the
   switch, and an entry opens in the panel beside the list */
step("Session Log has accessible category filters and an entry panel", async () => {
  KOS.show("governor", "history", { _nav: true });
  await tick(40);
  const main = document.getElementById("main");
  const tabs = [...main.querySelectorAll('[data-ui~="gov.log-filter"] [role="tab"]')];
  const ids = tabs.map(t => t.dataset.cat);
  for (const id of ["all", "study", "focus", "tasks", "collection", "papers", "system"])
    if (!ids.includes(id)) throw new Error(`missing history filter ${id}`);
  if (tabs.filter(t => t.getAttribute("aria-selected") === "true").length !== 1) throw new Error("history selected state invalid");
  if (!main.querySelectorAll("[data-ui~='gov.history-stats'] [data-ui~='gov.history-stat']").length) throw new Error("this week's facts missing");
  if (!main.querySelector("[data-ui~='gov.day-group'] > [data-ui~='gov.ledger-day'] + [data-ui~='gov.day-events']")) throw new Error("history date groups are not structurally aligned");
  const rows = main.querySelectorAll("[data-ui~='gov.log'] button[data-ui~='gov.log-event']");
  const panel = main.querySelector("[data-ui~='gov.log-details']");
  if (!rows.length || !panel) throw new Error("history rows or the entry panel missing");
  if (!panel.hidden) throw new Error("the entry panel is open before an entry is chosen");
  rows[0].click();
  if (panel.hidden || rows[0].getAttribute("aria-expanded") !== "true" || rows[0].getAttribute("aria-controls") !== panel.id) throw new Error("choosing an entry did not open its panel");
  if (!panel.textContent.includes(rows[0].querySelector("[data-ui~='part.lead']").textContent)) throw new Error("the panel shows a different entry");
  [...panel.querySelectorAll("button")].find(b => b.getAttribute("aria-label") === "Close entry").click();
  if (!panel.hidden) throw new Error("the entry panel did not close");
});

step("System traffic is hidden by default and coalesced in its own filter", async () => {
  const main = document.getElementById("main");
  if (/sync completed/i.test(main.querySelector("[data-ui~='gov.log']").textContent)) throw new Error("sync visible in All activity");
  main.querySelector('[data-ui~="gov.log-category"][data-cat="system"]').click();
  const rows = main.querySelectorAll("[data-ui~='gov.log'] [data-state~='is-routine']");
  if (rows.length !== 1) throw new Error(`expected one coalesced system row, got ${rows.length}`);
  if (!/sync completed/i.test(rows[0].textContent)) throw new Error("system row wording missing");
});

step("History paginates in 30-entry increments and keeps date groups", async () => {
  for (let i = 0; i < 36; i++) KOS.sessions.log({ type: "todo", metrics: { item: "History item " + i } });
  KOS.show("governor", "history", { _nav: true });
  await tick(40);
  const main = document.getElementById("main");
  const before = main.querySelectorAll("[data-ui~='gov.log'] [data-ui~='gov.log-event']").length;
  const more = main.querySelector("[data-ui~='gov.log-more']");
  if (before !== 30 || !more) throw new Error(`initial page should be 30 with pager, got ${before}`);
  more.click();
  const after = main.querySelectorAll("[data-ui~='gov.log'] [data-ui~='gov.log-event']").length;
  if (after <= before) throw new Error("Show more did not extend history");
  if (!main.querySelector("[data-ui~='gov.timeline'] [data-ui~='gov.ledger-day'] small")) throw new Error("date group count missing");
});

step("Gold Shop separates tools, simulations and cosmetics with contextual previews", async () => {
  KOS.show("governor", "shop", { _nav: true });
  await tick(40);
  const main = document.getElementById("main");
  /* design turn 34g: All, the four kinds of cosmetics by where they go, then Labs */
  if (main.querySelectorAll("[data-ui~='shop.dept']").length !== 2) throw new Error("department filter incomplete (All and Labs)");
  if (main.querySelectorAll("[data-ui~='shop.rail-item']").length < 12) throw new Error("the cosmetic departments are missing");
  if (main.querySelector('[data-ui~="shop.dept"][aria-selected="true"]')?.dataset.dept !== "all") throw new Error("Gold Shop should open on All");
  if ([...main.querySelectorAll("[data-ui~='shop.section']")].some(s => s.hidden)) throw new Error("All should show every shop section by default");
  if (main.querySelectorAll('#shop-sec-labs [data-ui~="shop.card"]').length !== 8) throw new Error("labs not together");
  if (main.querySelectorAll("[data-ui~='shop.lab-scene']").length !== 8) throw new Error("functional mini-scenes missing");
  /* review B: every lab draws its own scene, not one shared chart */
  const scenes = new Set([...main.querySelectorAll("[data-ui~='shop.lab-scene']")].map(n => n.getAttribute("data-scene")));
  if (scenes.size !== 8 || scenes.has("generic")) throw new Error("the labs share a scene: " + [...scenes].join(","));
  /* every seal, shelf skin and Shrine card is painted now (W5 SC-10): each previews its own picture */
  for (const k of ["seal", "shelfskin", "shrinestyle"]) {
    const pv = [...main.querySelectorAll(`[data-ui~='shop.card'][data-kind='${k}'] .k-gv-apv`)];
    if (!pv.length || pv.some((p) => !p.querySelector("img"))) throw new Error("cosmetic context previews missing: " + k);
  }
  if (main.querySelector(".sp-theme-shell") || main.querySelector(".sp-banner-card")) throw new Error("meaningless preview overlays survived");
  if (main.querySelector(".shop-pv-glyph")) throw new Error("legacy isolated glyph preview survived");
  /* decision 5: the CSS banners are retired, the painted ones sold */
  if (main.querySelector('#shop-sec-banners [data-kind="banner"]:not(.k-gv-apv) .k-gv-pv-band')) throw new Error("a retired CSS banner is on sale");
  if (main.querySelectorAll('#shop-sec-banners [data-ui~="shop.card"]').length < 6) throw new Error("the painted banners are not sold");
  main.querySelector('[data-ui~="shop.dept"][data-dept="labs"]').click();
  const visible = [...main.querySelectorAll("[data-ui~='shop.section']")].filter(s => !s.hidden);
  if (visible.length !== 1 || visible[0].dataset.group !== "labs") throw new Error("department filtering failed");
});

step("Avatar workshop uses the shared cropper and keeps the frame choices", async () => {
  KOS.show("governor", "avatar", { _nav: true });
  await tick(40);
  const main = document.getElementById("main");
  if (!main.querySelector("[data-ui~='gov.avatar-studio'] > [data-ui~='gov.identity-stage'] + [data-ui~='gov.avatar-controls']")) throw new Error("avatar preview and controls are not aligned siblings");
  if (main.querySelector(".av-workshop-head")) throw new Error("duplicate Avatar title survived inside the page");
  /* review A: no seal library — with no picture the portrait is the default design */
  if (main.querySelector("[data-ui~='gov.seal-grid']")) throw new Error("the seal library was retired");
  /* design turn 40c: Frames is a Wardrobe kind — owned, a cell of chips;
     owned none, one word on the "Not owned yet" line that opens the shop */
  if (!main.querySelector("[data-ui~='gov.frame-grid']") && !main.querySelector("[data-ui~='gov.wardrobe-none'] [data-kind='frame']")) throw new Error("the frame choices are missing");
  const add = [...main.querySelectorAll("[data-ui~='gov.avatar-mc'] button")].find(b => /Add|Edit/.test(b.textContent));
  add.click();
  if (!document.querySelector("[data-ui~='crop.modal']")) throw new Error("avatar did not open shared cropper");
  document.querySelector("[data-ui~='crop.modal'] [data-ui~='crop.foot'] button").click();
});

step("Corner identity stays concise and the full profile anchors status beside the portrait", async () => {
  KOS.governor.setProfileText({ status: "Deep work until noon" });
  KOS.refreshHUD();
  if (!document.querySelector("#hud [data-ui~='gov.hud-profile-name']") || !document.querySelector("#hud [data-ui~='gov.hud-profile-meta']")) throw new Error("compact HUD identity missing");
  if (document.querySelector("#hud .hud-bars") || document.querySelector("#hud .hud-status")) throw new Error("dashboard detail leaked into the compact HUD");
  const pop = KOS.governor.openProfilePopover();
  if (!pop.querySelector("[data-ui~='gov.profile-identity-row'] [data-ui~='gov.profile-status'][data-ui~='gov.speech']")) throw new Error("popover status is not anchored beside the portrait");
  const labels = [...pop.querySelectorAll("[data-ui~='gov.profile-foot'] [data-ui~='gov.profile-action']")].map(b => b.textContent);
  if (labels.join("|") !== "Edit status|Open Governor →") throw new Error("compact profile actions wrong: " + labels.join("|"));
  KOS.governor.closeProfilePopover();
});

step("the retired shop preview overlays stay retired", () => {
  const css = readCss();
  if (/sp-theme-shell|sp-banner-card/.test(css)) throw new Error("obsolete shop overlays survived");
});

/* UI rebuild M2: the two stylesheet steps that stood here pinned rules of
   the deleted legacy stylesheet (.gov-seat-hero tiers, .shop-card motion,
   the .heat-svg geometry, merged Governor selectors, the .at-dot states).
   They are retired with it (docs/ui-rebuild/css-assertions.md); their one
   negative check, the retired shop overlays, stays above. The idle
   assistant dot is measured in a real browser by tools/visual_audit.mjs,
   by hook; reduced motion and the five tiers are layer contracts
   (smoke29, smoke42). */

(async () => {
  let pass = 0;
  for (const [name, fn] of steps) {
    try { await fn(); pass++; console.log("  ok ", name); }
    catch (e) { console.error("  FAIL", name, "\n      " + e.message); }
  }
  if (errors.length) errors.forEach(e => console.error("  WINDOW", e));
  const failed = steps.length - pass + errors.length;
  console.log(`\nSMOKE31 ${failed ? "FAIL" : "PASS"} — ${pass}/${steps.length} Governor v5 checks passed.`);
  process.exit(failed ? 1 : 0);
})();

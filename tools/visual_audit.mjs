/* KurenaiOS live crop/design audit.
   From the repository root, start the two long-running commands separately:
     python3 -m http.server 8765
     "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
       --headless=new --remote-debugging-port=9222 \
       --user-data-dir=/tmp/kos-visual-audit http://127.0.0.1:8765/index.html
   Then run:
     node tools/visual_audit.mjs
   Set KOS_AUDIT_URL=http://127.0.0.1:<port>/index.html to target a clean
   local origin when an older service-worker scope is intentionally retained.
   The script drives the real browser UI through CDP and writes inspection
   screenshots to /tmp; it does not alter repository files or real profiles. */
import { writeFile, readFile } from "node:fs/promises";

/* The static cache name is derived from sw.js's VERSION, which invariant
   #38 requires bumping on every deploy. Hard-coding it here made this
   audit fail on each bump — and because caches.open() CREATES a missing
   cache, the failure looked like "every asset is missing" rather than
   "wrong cache name". */
const swSource = await readFile(new URL("../sw.js", import.meta.url), "utf8");
const swVersion = /VERSION\s*=\s*"([^"]+)"/.exec(swSource)?.[1];
if (!swVersion) throw new Error("could not read VERSION from sw.js");
const staticCacheName = `kos-static-${swVersion}`;

const endpoint = process.env.KOS_CDP || "http://127.0.0.1:9222/json";
const auditUrl = process.env.KOS_AUDIT_URL || "http://127.0.0.1:8765/index.html";
const pages = await fetch(endpoint).then(r => {
  if (!r.ok) throw new Error(`CDP discovery failed (${r.status})`);
  return r.json();
});
const auditOrigin = new URL(auditUrl).origin;
const page = pages.find(p => p.type === "page" && p.url.startsWith(auditOrigin)) || pages.find(p => p.type === "page");
if (!page) throw new Error("No debuggable KurenaiOS page found.");

const ws = new WebSocket(page.webSocketDebuggerUrl);
const pending = new Map();
const browserErrors = [];
let seq = 0;

await new Promise((resolve, reject) => {
  ws.addEventListener("open", resolve, { once: true });
  ws.addEventListener("error", reject, { once: true });
});
ws.addEventListener("message", event => {
  const msg = JSON.parse(String(event.data));
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(`${msg.error.message}: ${JSON.stringify(msg.error.data || {})}`));
    else resolve(msg.result || {});
    return;
  }
  if (msg.method === "Runtime.exceptionThrown") {
    browserErrors.push(msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text || "Runtime exception");
  }
  if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
    browserErrors.push(msg.params.args.map(a => a.value || a.description || "").join(" "));
  }
});

function send(method, params = {}) {
  const id = ++seq;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

async function evaluate(expression) {
  const out = await send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
    userGesture: true
  });
  if (out.exceptionDetails) {
    throw new Error(out.exceptionDetails.exception?.description || out.exceptionDetails.text || "Evaluation failed");
  }
  return out.result?.value;
}

const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
function assert(ok, message) { if (!ok) throw new Error(message); }

async function waitFor(expression, label, timeout = 6000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await evaluate(`(() => { try { return !!(${expression}); } catch (_) { return false; } })()`)) return;
    await pause(80);
  }
  throw new Error(`Timed out waiting for ${label}`);
}

async function viewport(width, height) {
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  await pause(120);
}

async function screenshot(path) {
  const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  await writeFile(path, Buffer.from(shot.data, "base64"));
}

/* the Badge Wall's unlock overlay (invariant 163) arrives when seeded
   activity earns a tier; the audit drives the page under it, which a person
   cannot through a modal, so it is put away before each action */
async function dismissUnlock() {
  await evaluate(`document.querySelectorAll('[data-ui~="ach.unlock"]').forEach(box => box.parentElement.remove())`);
}

async function clickText(scope, text) {
  await dismissUnlock();
  const ok = await evaluate(`(() => {
    const root = document.querySelector(${JSON.stringify(scope)}) || document;
    /* the visible label, or the accessible name of an icon button (✕ = "Close") */
    const b = [...root.querySelectorAll("button")].find(x => x.textContent.trim().includes(${JSON.stringify(text)}))
      || [...root.querySelectorAll("button[aria-label]")].find(x => x.getAttribute("aria-label") === ${JSON.stringify(text)});
    if (!b) return [...root.querySelectorAll("button")].map(x => x.textContent.trim() || x.getAttribute("aria-label")).filter(Boolean).slice(0, 40);
    b.click(); return true;
  })()`);
  /* a miss names what WAS there, so a renamed control is found in one run */
  assert(ok === true, `Button not found: ${scope} / ${text} — buttons there: ${JSON.stringify(ok)}`);
}


/* Category 7 Phase D: the hero's two CONFIGURATION actions (choose the
   spotlight, position its banner) live in the same ⋯ grammar the vault
   toolbars use, so they stop competing with "Open entry". Drive them
   through that menu — the real control path. */
async function clickHeroMenuItem(text) {
  const ok = await evaluate(`(() => {
    const btn = document.querySelector('[data-ui~="vault.hero"] [data-ui~="vault.hero-menu"]');
    if (!btn) return "no menu button";
    btn.click();
    const panel = document.querySelector('[data-ui~="ui.menu-panel"]');
    if (!panel) return "menu did not open";
    const item = [...panel.querySelectorAll('[role=menuitem]')]
      .find(x => new RegExp(${JSON.stringify(text)}, "i").test(x.textContent));
    if (!item) return "no item: " + [...panel.querySelectorAll('[data-ui~="ui.menu-item"]')].map(n => n.textContent).join(" | ");
    item.click();
    return true;
  })()`);
  assert(ok === true, `Hero menu item not reached (${text}): ${ok}`);
}

async function setRange(label, value) {
  const ok = await evaluate(`(() => {
    const input = document.querySelector('input[aria-label=${JSON.stringify(label)}]');
    if (!input) return false;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, ${JSON.stringify(String(value))});
    input.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  })()`);
  assert(ok, `Range not found: ${label}`);
}

async function auditView(view, arg, selector) {
  await dismissUnlock();
  await evaluate(`KOS.show(${JSON.stringify(view)}, ${JSON.stringify(arg)})`);
  if (selector) await waitFor(`document.querySelector(${JSON.stringify(selector)})`, `${view} content`);
  await pause(180);
  const size = await evaluate(`(() => ({
    viewport: innerWidth,
    doc: document.documentElement.scrollWidth,
    mainClient: document.getElementById("main").clientWidth,
    mainScroll: document.getElementById("main").scrollWidth
  }))()`);
  if (size.mainScroll > size.mainClient + 1) {
    size.debug = await evaluate(`(() => {
      const goal = document.querySelector('[data-ui~="goal.overview"]'), workspace = document.querySelector('[data-ui~="goal.workspace"]');
      return goal ? {
        innerWidth, mobileRule: matchMedia('(max-width: 820px)').matches,
        columns: getComputedStyle(goal).gridTemplateColumns,
        goalWidth: Math.round(goal.getBoundingClientRect().width),
        workspaceWidth: workspace && Math.round(workspace.getBoundingClientRect().width),
        workspaceMin: workspace && getComputedStyle(workspace).minWidth,
        workspaceMax: workspace && getComputedStyle(workspace).maxWidth
      } : null;
    })()`);
    size.offenders = await evaluate(`(() => {
      const main = document.getElementById("main"), mr = main.getBoundingClientRect();
      return [...main.querySelectorAll("*")].map(node => {
        const r = node.getBoundingClientRect();
        return { node: node.tagName.toLowerCase() + (node.getAttribute("data-ui") ? "[" + node.getAttribute("data-ui") + "]" : ""),
          left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width),
          client: node.clientWidth, scroll: node.scrollWidth };
      }).filter(x => x.right > mr.right + 1 || x.left < mr.left - 1).slice(0, 8);
    })()`);
  }
  assert(size.doc <= size.viewport + 1, `${view} overflows the viewport (${size.doc} > ${size.viewport})`);
  assert(size.mainScroll <= size.mainClient + 1, `${view} main content overflows (${size.mainScroll} > ${size.mainClient}) ${JSON.stringify(size.debug || null)}: ${JSON.stringify(size.offenders || [])}`);
}

function svgData(width, height, body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

const avatar = svgData(800, 500,
  '<rect width="800" height="500" fill="#382c58"/><rect width="360" height="500" fill="#bd5c4e"/>' +
  '<circle cx="570" cy="210" r="120" fill="#edca78"/><text x="570" y="235" text-anchor="middle" font-size="72" fill="#241b2b">顔</text>');
const banner = svgData(1600, 600,
  '<defs><linearGradient id="g"><stop stop-color="#553b72"/><stop offset=".52" stop-color="#b85c50"/><stop offset="1" stop-color="#d2ac58"/></linearGradient></defs>' +
  '<rect width="1600" height="600" fill="url(#g)"/><circle cx="1250" cy="270" r="190" fill="#f4efe2" fill-opacity=".78"/>' +
  '<text x="1250" y="310" text-anchor="middle" font-size="120" fill="#2a2132">紅</text>');
const cover = svgData(600, 900,
  '<rect width="600" height="900" fill="#263a45"/><rect x="330" width="270" height="900" fill="#a64d45"/>' +
  '<circle cx="410" cy="330" r="150" fill="#dfbf70"/><text x="410" y="375" text-anchor="middle" font-size="120" fill="#2b2330">蒐</text>');

await send("Page.enable");
await send("Runtime.enable");
await send("Log.enable");
await send("Page.navigate", { url: auditUrl });
await waitFor("document.readyState === 'complete' && window.KOS && KOS.imageCrop && KOS.views.home", "audit target", 12000);
await viewport(1440, 900);
/* A visual audit must inspect the working tree, not the previous deployed
   service-worker shell that this persistent Chrome profile may still own. */
await evaluate(`Promise.all([
  navigator.serviceWorker ? navigator.serviceWorker.getRegistrations().then(rs => Promise.all(rs.map(r => r.unregister()))) : Promise.resolve(),
  window.caches ? caches.keys().then(keys => Promise.all(keys.map(key => caches.delete(key)))) : Promise.resolve()
])`);
const bootOrigin = await evaluate("performance.timeOrigin");
await send("Page.reload", { ignoreCache: true });
await waitFor(`performance.timeOrigin > ${bootOrigin} && document.readyState === 'complete' && window.KOS && KOS.imageCrop && KOS.views.home`, "application boot", 12000);

const seeded = await evaluate(`(async () => {
  const avatar = ${JSON.stringify(avatar)}, banner = ${JSON.stringify(banner)}, cover = ${JSON.stringify(cover)};
  const g = KOS.store.state.governor;
  g.hp = 100;
  g.avatar = { kind: "custom", id: "seal-ember", img: avatar, crop: { x: 22, y: 68, zoom: 1.35 }, frame: null };
  KOS.governor.setBanner("custom", banner, { x: 72, y: 38, zoom: 1.25 });
  const entry = await new Promise((resolve, reject) => KOS.mediadb.add({
    module: "anime", title: "Crop Audit — The Moving Focal Point", status: "inProgress",
    progress: { current: 4, total: 12 }, coverUrl: cover,
    coverCrop: { x: 68, y: 31, zoom: 1.65 },
    externalIds: { anilistId: 990001 }, syncSource: "anilist",
    extra: { bannerImage: banner, studio: "Audit Atelier" }
  }, (err, row) => err ? reject(err) : resolve(row)));
  await new Promise((resolve, reject) => KOS.mediadb.setKV("hero.anime", {
    entryId: entry.id, banner: null, crop: { x: 64, y: 36, zoom: 1.3 }
  }, err => err ? reject(err) : resolve()));
  window.__cropAudit = { entryId: entry.id, avatar, banner, cover };
  KOS.store.save();
  return { entryId: entry.id };
})()`);
assert(seeded?.entryId, "Could not seed the live media entry");

/* Governor avatar: final-ratio preview, source-aware focal click, failed
   replacement recovery, reset/cancel isolation, and real save. */
await evaluate(`KOS.show("governor", "avatar")`);
await waitFor("document.querySelector('[data-ui~=\"gov.avatar-studio\"]')", "Governor avatar page");
await clickText("[data-ui~='gov.avatar-mc']", "Reposition");
await waitFor("document.querySelector('[data-ui~=\"crop.ov\"]') && !document.querySelector('[data-ui~=\"crop.foot\"] [data-intent~=\"primary\"]').disabled", "loaded avatar cropper");
let ratio = await evaluate(`(() => { const r = document.querySelector('[data-ui~="crop.preview"]').getBoundingClientRect(); return r.width / r.height; })()`);
assert(Math.abs(ratio - 1) < 0.03, `Avatar preview ratio is ${ratio}`);
await setRange("Zoom", 2);
await setRange("Horizontal position", 20);
await setRange("Vertical position", 80);
const focal = await evaluate(`(() => {
  const p = document.querySelector('[data-ui~="crop.preview"]'), r = p.getBoundingClientRect();
  const init = { bubbles: true, clientX: r.left + r.width * .8, clientY: r.top + r.height * .2 };
  p.dispatchEvent(new MouseEvent("pointerdown", init));
  p.dispatchEvent(new MouseEvent("pointerup", init));
  return document.querySelector('[data-ui~="crop.ov"]').cropperApi.getValue().crop;
})()`);
assert(Math.abs(focal.x - 38.75) < 0.8 && Math.abs(focal.y - 50) < 0.8,
  `Focal click did not invert cover/zoom geometry: ${JSON.stringify(focal)}`);
await setRange("Zoom", 1.72);
await setRange("Horizontal position", 63);
await setRange("Vertical position", 24);
await pause(260);
await screenshot("/tmp/kos-cropper-avatar-1440.png");
await clickText("[data-ui~='crop.foot']", "Save image");
await waitFor("!document.querySelector('[data-ui~=\"crop.ov\"]')", "avatar crop save");
let savedAvatar = await evaluate(`KOS.store.state.governor.avatar.crop`);
assert(savedAvatar.x === 63 && savedAvatar.y === 24 && savedAvatar.zoom === 1.72, "Avatar crop did not persist from the UI");

await clickText("[data-ui~='gov.avatar-mc']", "Reposition");
await waitFor("document.querySelector('[data-ui~=\"crop.ov\"]') && !document.querySelector('[data-ui~=\"crop.foot\"] [data-intent~=\"primary\"]').disabled", "reopened avatar cropper");
const uploadRecovery = await evaluate(`(() => {
  const input = document.querySelector('[data-ui~="crop.file"]');
  const transfer = new DataTransfer();
  transfer.items.add(new File(["not an image"], "bad.txt", { type: "text/plain" }));
  Object.defineProperty(input, "files", { configurable: true, value: transfer.files });
  input.dispatchEvent(new Event("change", { bubbles: true }));
  return {
    disabled: document.querySelector('[data-ui~="crop.foot"] [data-intent~="primary"]').disabled,
    status: document.querySelector('[data-ui~="crop.status"]').textContent
  };
})()`);
assert(!uploadRecovery.disabled && /image file/i.test(uploadRecovery.status), "Failed upload invalidated the existing source");
await setRange("Zoom", 2.6);
await clickText("[data-ui~='crop.small-actions']", "Reset changes");
const resetCrop = await evaluate(`document.querySelector('[data-ui~="crop.ov"]').cropperApi.getValue().crop`);
assert(resetCrop.x === 63 && resetCrop.y === 24 && resetCrop.zoom === 1.72, "Reset did not restore the saved crop");
await setRange("Horizontal position", 5);
await clickText("[data-ui~='crop.foot']", "Cancel");
await waitFor("!document.querySelector('[data-ui~=\"crop.ov\"]')", "avatar crop cancel");
savedAvatar = await evaluate(`KOS.store.state.governor.avatar.crop`);
assert(savedAvatar.x === 63 && savedAvatar.y === 24, "Cancel mutated the saved avatar crop");

/* Home and Governor share the source/crop, but use surface-aware contrast. */
await auditView("home", undefined, "[data-ui~='home.id'] [data-ui~='crop.bg']");
let homeVars = await evaluate(`(() => {
  const img = document.querySelector('[data-ui~="home.id"] [data-ui~="crop.bg"] img');
  return { x: img.style.getPropertyValue('--crop-x'), y: img.style.getPropertyValue('--crop-y'), zoom: img.style.getPropertyValue('--crop-zoom'), h: document.querySelector('[data-ui~="home.id"]').getBoundingClientRect().height,
    min: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--home-hero-h')) };
})()`);
assert(homeVars.x === "72%" && homeVars.y === "38%" && homeVars.zoom === "1.25", "Home banner did not use saved crop metadata");
assert(homeVars.min > 0 && homeVars.h >= homeVars.min, `Home hero is below the --home-hero-h design height (${homeVars.h} < ${homeVars.min})`);

await evaluate(`KOS.show("governor", "status")`);
/* the Stage (design turn 35) lays its scrim (::before) over its painting */
await waitFor("document.querySelector('[data-ui~=\"gov.bento-id\"]')", "Governor's Stage");
const govContrast = await evaluate(`getComputedStyle(document.querySelector('[data-ui~="gov.bento-id"]'), '::before').backgroundImage`);
assert(/gradient/.test(govContrast), `the Stage lost its scrim: ${govContrast}`);
await screenshot("/tmp/kos-governor-banner-1440.png");

/* Governor v5: the redesigned Status, Chronicle, Avatar and Treasury in
   light/dark desktop plus the phone breakpoint. The fixture deliberately
   includes both meaningful and technical activity. */
await evaluate(`(() => {
  KOS.governor.setProfileText({ status: "Deep work until noon", about: "Keep the signal clear; let the ledger remember the rest." });
  KOS.sessions.log({ type: "focus", subject: "compsci", ref: "4.3.1", dur: 1500, metrics: { complete: true, mins: 25, pauses: 1 } });
  KOS.sessions.log({ type: "quiz", subject: "maths", ref: "5.1", metrics: { pct: 88, correct: 7, total: 8 } });
  KOS.sessions.log({ type: "todo", metrics: { item: "Finish database assignment" } });
  KOS.sessions.log({ type: "media", metrics: { title: "Higurashi", action: "completed" } });
  KOS.sessions.log({ type: "tracker", subject: "compsci", ref: "Paper 1", metrics: { marks: 64, max: 80 } });
  KOS.sessions.log({ type: "media", metrics: { module: "anime", action: "sync-reward", entries: 14, advances: 2 } });
  document.getElementById('toast')?.style.setProperty('display', 'none');
})()`);
await auditView("governor", "status", "[data-ui~='gov.status']");
await screenshot("/tmp/kos-governor-status-light-1440.png");
await evaluate(`(() => { KOS.store.state.governor.theme = "atelier-dawn"; KOS.governor.applyCosmetics(); })()`);
await auditView("governor", "status", "[data-ui~='gov.status']");
const governorRefine = await evaluate(`(() => {
  const head = document.querySelector('[data-ui~="gov.head"]'), hero = document.querySelector('[data-ui~="gov.seat"]');
  const face = hero.querySelector('[data-ui~="gov.face"] [data-ui~="gov.avatar"]');
  return {
    gap: Math.round(hero.getBoundingClientRect().top - head.getBoundingClientRect().bottom),
    face: Math.round(face.getBoundingClientRect().width),
    access: !!head.querySelector('[data-ui~="gov.id-access"] [data-ui~="gov.hp-preview"]') && !hero.querySelector('[data-ui~="gov.id-access"]'),
    cap: getComputedStyle(document.querySelector('[data-ui~="gov.b-vitals"]'), '::before').content,
    idleAssistantDot: getComputedStyle(document.querySelector('#assistant-trigger [data-ui~="asst.trigger-dot"]')).opacity,
    saveLabels: document.querySelectorAll('[data-ui~="archive.cloud"]').length
  };
})()`);
/* the header's 40px rhythm, the Stage's 180px face ring (35a) and the test
   controls in the header's ⋯ menu, not the hero (31 October 2026) */
assert(governorRefine.gap <= 40 && governorRefine.face === 180 && governorRefine.access &&
  (governorRefine.cap === 'none' || governorRefine.cap === 'normal') &&
  governorRefine.idleAssistantDot === '0' && governorRefine.saveLabels === 0,
  `Governor header/hero/topbar refinement regressed: ${JSON.stringify(governorRefine)}`);
/* Graphite frame 12a: the heatmap spans the card and its facts are one
   foot line beneath it, sharing the plot's edges */
const cadenceComposition = await evaluate(`(() => {
  const plot = document.querySelector('[data-ui~="chart.heatmap"]').getBoundingClientRect();
  const foot = document.querySelector('[data-ui~="gov.heat-stats"]');
  const facts = [...foot.children].map(x => x.getBoundingClientRect());
  return { below: Math.round(foot.getBoundingClientRect().top) >= Math.round(plot.bottom),
    oneLine: facts.every(r => Math.abs(r.top - facts[0].top) < 4),
    inside: facts.every(r => r.left >= plot.left - 2 && r.right <= plot.right + 2) };
})()`);
assert(cadenceComposition.below && cadenceComposition.oneLine && cadenceComposition.inside,
  `Cadence facts are not one foot line under the heatmap: ${JSON.stringify(cadenceComposition)}`);
await screenshot("/tmp/kos-governor-status-dark-1440.png");
await evaluate(`document.getElementById("main").scrollTop = 470`);
await pause(120);
await screenshot("/tmp/kos-governor-ledger-dark-1440.png");
await evaluate(`(() => { KOS.store.state.governor.hp = 40; KOS.store.save(); KOS.show("governor", "status"); })()`);
await waitFor("document.querySelector('[data-ui~=\"gov.recovery\"] [data-ui~=\"gov.rec-go\"]')", "Governor recovery dispatch");
await evaluate(`document.getElementById("main").scrollTop = document.getElementById("main").scrollHeight`);
await pause(120);
await screenshot("/tmp/kos-governor-recovery-dark-1440.png");
await evaluate(`(() => { KOS.store.state.governor.hp = 100; KOS.store.save(); })()`);
await auditView("governor", "history", "[data-ui~='gov.history']");
assert(await evaluate(`!document.querySelector('.gov-history-head') && document.querySelector('[data-ui~="gov.head"] h1')?.textContent === 'Session Log'`),
  "Session Log still has a duplicate internal hero/title");
const historyComposition = await evaluate(`(() => {
  const root = document.querySelector('[data-ui~="gov.history"]').getBoundingClientRect();
  const stats = document.querySelector('[data-ui~="gov.history-stats"]').getBoundingClientRect();
  const filters = document.querySelector('[data-ui~="gov.log-filter"]').getBoundingClientRect();
  const group = document.querySelector('[data-ui~="gov.day-group"]');
  /* Graphite frame 12d: the filters and the week's facts share one row,
     flush with the log's two edges */
  return { sameRow: Math.abs((stats.top + stats.bottom) / 2 - (filters.top + filters.bottom) / 2) <= 4,
    leftDelta: Math.round(Math.abs(filters.left - root.left)),
    rightDelta: Math.round(Math.abs(root.right - stats.right)),
    grouped: !!group?.querySelector(':scope > [data-ui~="gov.ledger-day"] + [data-ui~="gov.day-events"]') };
})()`);
assert(historyComposition.sameRow && historyComposition.leftDelta <= 2 && historyComposition.rightDelta <= 2 && historyComposition.grouped,
  `Session Log overview and date groups are misaligned: ${JSON.stringify(historyComposition)}`);
await screenshot("/tmp/kos-governor-history-dark-1440.png");
await auditView("governor", "avatar", "[data-ui~='gov.avatar-studio']");
const avatarAlignment = await evaluate(`(() => {
  /* the Avatar page on the Stage (1 November 2026): the live identity and the
     glass panel share the stage, centred on one line; the status reads beside
     the portrait, under the name */
  const stage = document.querySelector('[data-ui~="gov.avatar-studio"]').getBoundingClientRect();
  const preview = document.querySelector('[data-ui~="gov.identity-stage"]').getBoundingClientRect();
  const avatar = document.querySelector('[data-ui~="gov.avatar-preview-avatar"]').getBoundingClientRect();
  const status = document.querySelector('[data-ui~="gov.avatar-preview-status"]')?.getBoundingClientRect();
  const controls = document.querySelector('[data-ui~="gov.avatar-controls"]').getBoundingClientRect();
  const mid = r => r.top + r.height / 2;
  return { centreDelta: Math.round(Math.abs(mid(preview) - mid(controls))),
    inside: preview.top >= stage.top && controls.bottom <= stage.bottom + 1,
    statusBeside: !status || (status.left >= avatar.right - 2 && status.bottom <= preview.bottom + 1),
    duplicateHead: !!document.querySelector('.av-workshop-head') };
})()`);
assert(avatarAlignment.centreDelta <= 4 && avatarAlignment.inside && avatarAlignment.statusBeside && !avatarAlignment.duplicateHead,
  `Avatar editor is not aligned like one profile workspace: ${JSON.stringify(avatarAlignment)}`);
await screenshot("/tmp/kos-governor-avatar-dark-1440.png");
await auditView("governor", "shop", "[data-ui~='shop.depts']");
const shopRefine = await evaluate(`(() => ({
  activeDepartment: document.querySelector('[data-ui~="shop.dept"][aria-selected="true"]')?.dataset.dept,
  hiddenDepartments: [...document.querySelectorAll('[data-ui~="shop.section"]')].filter(s => s.hidden).length,
  fakeThemeOverlays: document.querySelectorAll('.sp-theme-shell').length,
  fakeBannerOverlays: document.querySelectorAll('.sp-banner-card').length,
  maxActionGap: Math.max(...[...document.querySelectorAll('[data-ui~="shop.card"]')].map(card => {
    const desc = card.querySelector('[data-ui~="shop.access-note"]') || card.querySelector('[data-ui~="part.sub"]');
    const foot = card.querySelector('[data-ui~="shop.card-foot"]');
    return desc && foot ? Math.round(foot.getBoundingClientRect().top - desc.getBoundingClientRect().bottom) : 0;
  }))
}))()`);
assert(shopRefine.activeDepartment === 'all' && shopRefine.hiddenDepartments === 0 &&
  shopRefine.fakeThemeOverlays === 0 && shopRefine.fakeBannerOverlays === 0 && shopRefine.maxActionGap <= 18,
  `Shop previews/actions remain disconnected: ${JSON.stringify(shopRefine)}`);
await screenshot("/tmp/kos-governor-shop-dark-1440.png");
await clickText("[data-ui~='shop.depts']", "All");
await evaluate(`document.getElementById('main').scrollTop = document.getElementById('shop-sec-themes').offsetTop - 90`);
await pause(120);
await screenshot("/tmp/kos-governor-themes-dark-1440.png");
/* banners are no longer sold (review A): the banner is the user's own upload */
await evaluate(`document.getElementById('main').scrollTop = document.getElementById('shop-sec-seals').offsetTop - 90`);
await pause(120);
await screenshot("/tmp/kos-governor-seals-dark-1440.png");
await viewport(390, 844);
await auditView("governor", "status", "[data-ui~='gov.status']");
await screenshot("/tmp/kos-governor-status-mobile-390.png");
await auditView("governor", "history", "[data-ui~='gov.history']");
await screenshot("/tmp/kos-governor-history-mobile-390.png");
await viewport(1440, 900);
await evaluate(`(() => { KOS.store.state.governor.theme = "kurenai"; KOS.governor.applyCosmetics(); })()`);

/* Collection hero and nested cover editor. */
await evaluate(`KOS.show("anime")`);
await waitFor("document.querySelector('[data-ui~=\"vault.hero\"] [data-ui~=\"crop.bg\"] img')", "Collection hero", 8000);
const hero = await evaluate(`(() => {
  const h = document.querySelector('[data-ui~="vault.hero"]'), img = h.querySelector('[data-ui~="crop.bg"] img');
  return { h: h.getBoundingClientRect().height, x: img.style.getPropertyValue('--crop-x'), y: img.style.getPropertyValue('--crop-y'), z: img.style.getPropertyValue('--crop-zoom') };
})()`);
assert(hero.h >= 235 && hero.x === "64%" && hero.y === "36%" && hero.z === "1.3", `Collection hero geometry/crop mismatch: ${JSON.stringify(hero)}`);
await clickHeroMenuItem("banner");
await waitFor("document.querySelector('[data-ui~=\"crop.ov\"]') && !document.querySelector('[data-ui~=\"crop.foot\"] [data-intent~=\"primary\"]').disabled", "Collection banner cropper");
ratio = await evaluate(`(() => { const r = document.querySelector('[data-ui~="crop.preview"]').getBoundingClientRect(); return r.width / r.height; })()`);
assert(Math.abs(ratio - 3.2) < 0.08, `Hero preview ratio is ${ratio}`);
await setRange("Zoom", 1.4);
await setRange("Horizontal position", 77);
await setRange("Vertical position", 29);
await evaluate(`document.getElementById('toast')?.style.setProperty('display', 'none')`);
await pause(260);
await screenshot("/tmp/kos-cropper-hero-1440.png");
await clickText("[data-ui~='crop.foot']", "Save image");
await waitFor("!document.querySelector('[data-ui~=\"crop.ov\"]') && document.querySelector('[data-ui~=\"vault.hero\"]')", "Collection banner save");
const heroSaved = await evaluate(`new Promise((resolve, reject) => KOS.mediadb.getKV("hero.anime", (err, pref) => err ? reject(err) : KOS.mediadb.get(window.__cropAudit.entryId, (e2, row) => e2 ? reject(e2) : resolve({ pref, remote: row.extra.bannerImage }))))`);
assert(heroSaved.pref.banner === null && heroSaved.pref.crop.x === 77 && heroSaved.remote === banner,
  "Remote hero source/attribution was not preserved with its crop");

await clickText("[data-ui~='vault.hero']", "Open entry");
await waitFor("document.querySelector('[data-ui~=\"ui.dialog-overlay\"]:not([data-ui~=\"crop.ov\"])')", "media editor");
await clickText("[data-ui~='ui.dialog-overlay']:not([data-ui~='crop.ov'])", "Position cover");
await waitFor("document.querySelectorAll('[data-ui~=\"ui.dialog-overlay\"]').length === 2", "nested cover cropper");
await evaluate(`document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }))`);
await waitFor("!document.querySelector('[data-ui~=\"crop.ov\"]') && document.querySelector('[data-ui~=\"ui.dialog-overlay\"]:not([data-ui~=\"crop.ov\"])')", "scoped cropper Escape");
await clickText("[data-ui~='ui.dialog-overlay']:not([data-ui~='crop.ov'])", "Cancel");
await waitFor("!document.querySelector('[data-ui~=\"ui.dialog-overlay\"]')", "media editor cancel");

/* Connected-profile views are rendered against local deterministic API
   fixtures so their real edit actions can be exercised without credentials. */
await evaluate(`(async () => {
  const a = window.__cropAudit;
  await new Promise((resolve, reject) => KOS.mediadb.setKV("profile.anilist.7", {
    banner: { source: null, crop: { x: 19, y: 61, zoom: 1.2 } },
    avatar: { source: null, crop: { x: 71, y: 34, zoom: 1.5 } }
  }, err => err ? reject(err) : resolve()));
  KOS.anilist.getConnection = cb => cb(null, { token: "audit", viewer: { id: 7 } });
  KOS.anilist.fetchProfileBundle = (_token, _id, cb) => cb(null, {
    Viewer: { id: 7, name: "Audit Curator", about: "Local visual fixture", avatar: { large: a.avatar }, bannerImage: a.banner,
      siteUrl: "https://anilist.co/user/audit", createdAt: 1600000000, unreadNotificationCount: 0,
      statistics: { anime: { count: 12, episodesWatched: 42, minutesWatched: 720, meanScore: 80, genres: [], statuses: [] },
        manga: { count: 3, chaptersRead: 18, volumesRead: 2, meanScore: 76, genres: [] } },
      favourites: { anime: { nodes: [] }, manga: { nodes: [] }, characters: { nodes: [] }, staff: { nodes: [] }, studios: { nodes: [] } } },
    followers: { pageInfo: { total: 0 }, followers: [] }, following: { pageInfo: { total: 0 }, following: [] },
    activity: { activities: [] }, notifications: { notifications: [] }
  });
  KOS.show("aniprofile");
})()`);
await waitFor("document.querySelector('[data-ui~=\"profile.head\"] [data-ui~=\"crop.bg\"] img') && [...document.querySelectorAll('#main button')].some(b => b.textContent.includes('Banner'))", "AniList profile fixture");
const aniProfileVars = await evaluate(`(() => {
  const b = document.querySelector('[data-ui~="profile.head"] [data-ui~="crop.bg"] img'), a = document.querySelector('[data-ui~="profile.avatar"] img');
  return { bx: b.style.getPropertyValue('--crop-x'), by: b.style.getPropertyValue('--crop-y'), ax: a.style.getPropertyValue('--crop-x') };
})()`);
assert(aniProfileVars.bx === "19%" && aniProfileVars.by === "61%" && aniProfileVars.ax === "71%", "AniList profile crops did not render");
await clickText("#main", "Banner");
await waitFor("document.querySelector('[data-ui~=\"crop.ov\"]') && !document.querySelector('[data-ui~=\"crop.foot\"] [data-intent~=\"primary\"]').disabled", "AniList banner cropper");
await setRange("Horizontal position", 42);
await clickText("[data-ui~='crop.foot']", "Save image");
await waitFor("!document.querySelector('[data-ui~=\"crop.ov\"]')", "AniList banner save");
const aniSaved = await evaluate(`new Promise((resolve, reject) => KOS.mediadb.getKV("profile.anilist.7", (err, value) => err ? reject(err) : resolve(value)))`);
assert(aniSaved.banner.source === null && aniSaved.banner.crop.x === 42, "AniList crop/remote source pairing did not persist");

await evaluate(`(async () => {
  const a = window.__cropAudit;
  await new Promise((resolve, reject) => KOS.mediadb.setKV("profile.vndb.u7", {
    banner: { source: a.banner, crop: { x: 82, y: 23, zoom: 1.35 } },
    avatar: { source: a.avatar, crop: { x: 28, y: 70, zoom: 1.4 } }
  }, err => err ? reject(err) : resolve()));
  KOS.vndb.getConnection = cb => cb(null, { token: "audit", user: { id: "u7", username: "Audit Reader" } });
  KOS.vndb.fetchUlistLabels = (_t, _id, cb) => cb(null, []);
  KOS.vndb.fetchUserStats = (_t, _id, cb) => cb(null, { lengthvotes: 0, lengthvotes_sum: 0 });
  KOS.vndb.fetchSiteStats = cb => cb(null, {});
  KOS.show("vndbprofile");
})()`);
await waitFor("document.querySelector('[data-ui~=\"profile.vndb-head\"] [data-ui~=\"crop.bg\"] img') && document.querySelector('[data-ui~=\"profile.vndb-head\"] [data-ui~=\"profile.avatar\"] img')", "VNDB profile fixture");
await clickText("#main", "Avatar");
await waitFor("document.querySelector('[data-ui~=\"crop.ov\"]') && !document.querySelector('[data-ui~=\"crop.foot\"] [data-intent~=\"primary\"]').disabled", "VNDB avatar cropper");
await setRange("Vertical position", 47);
await clickText("[data-ui~='crop.foot']", "Save image");
await waitFor("!document.querySelector('[data-ui~=\"crop.ov\"]')", "VNDB avatar save");
const vndbSaved = await evaluate(`new Promise((resolve, reject) => KOS.mediadb.getKV("profile.vndb.u7", (err, value) => err ? reject(err) : resolve(value)))`);
assert(vndbSaved.avatar.source === avatar && vndbSaved.avatar.crop.y === 47, "VNDB local source/crop did not persist");

/* Collection hierarchy: archive stays compact; workspaces preserve their routes/history. */
/* 27a: the Planner is the Collection's Wishlist, with no workspace switch */
await auditView("wishlist", undefined, "#subnav [data-ui~='shell.subnav-item']");
const collectionNav = await evaluate(`(() => {
  /* the visible label without the decorative (aria-hidden) kanji mark */
  const label = b => [...b.childNodes].filter(n => !(n.nodeType === 1 && n.getAttribute("aria-hidden") === "true"))
    .map(n => n.textContent).join("").trim();
  const items = [...document.querySelectorAll("#subnav [data-ui~='shell.subnav-item']")];
  const current = items.find(b => b.getAttribute("aria-current") === "page" || /\\bactive\\b/.test(b.dataset.state || ""));
  return { labels: items.map(label), active: current && label(current),
    planner: [...document.querySelectorAll("[data-ui~='coll.workspace-tabs'] button")].map(b => b.textContent.trim()) };
})()`);
assert(collectionNav.labels.length <= 8 && collectionNav.labels.includes("Wishlist"),
  `Collection primary navigation is overcrowded: ${JSON.stringify(collectionNav.labels)}`);
assert(collectionNav.active === "Wishlist" && !collectionNav.planner.length,
  `Wishlist navigation is wrong: ${JSON.stringify(collectionNav)}`);

/* Budget Planner: actual release desk, allowance ledger, crop-aware feature
   art, queue density and charts are all exercised in the running app. */
const plannerHeroId = await evaluate(`(() => {
  const today = KOS.srs.todayISO();
  KOS.store.state.wishlist = { nextId: 1, budget: { monthlyLimit: 180, currency: "£", history: [] }, items: [] };
  const hero = KOS.wishlist.add({ module: "game", title: "Planner Audit — Next Release", status: "waitingForRelease",
    releaseDate: KOS.srs.addDays(today, 2), price: 42, retailer: "Audit Store", retailerUrl: "https://example.test/store",
    coverUrl: window.__cropAudit.banner, coverCrop: { x: 74, y: 33, zoom: 1.42 }, notes: "A focal-crop and allowance verification fixture." });
  KOS.wishlist.add({ module: "books", title: "Planner Audit — Collector Edition", status: "wantToBuy", price: 26, author: "Audit Press" });
  KOS.wishlist.add({ module: "vn", title: "Planner Audit — Long Title That Must Still Fit In The Responsive Queue", status: "wantToBuy", price: 32, author: "Audit Studio" });
  const p1 = KOS.wishlist.add({ module: "books", title: "Planner Audit Purchase One", price: 18 });
  const p2 = KOS.wishlist.add({ module: "vn", title: "Planner Audit Purchase Two", price: 28 });
  const p3 = KOS.wishlist.add({ module: "game", title: "Planner Audit Purchase Three", price: 35 });
  KOS.wishlist.markPurchased(p1.id, Date.now() - 62 * 86400000);
  KOS.wishlist.markPurchased(p2.id, Date.now() - 31 * 86400000);
  /* earlier today, so the month sum holds on the 1st too */
  KOS.wishlist.markPurchased(p3.id, Date.now() - 60000);
  KOS.show("wishlist");
  return hero.id;
})()`);
await waitFor("document.querySelector('[data-ui~=\"plan.hero-feature\"] [data-ui~=\"crop.bg\"] img') && document.querySelectorAll('[data-ui~=\"plan.budget\"] [data-ui~=\"plan.ledger-line\"]').length === 3", "Budget Planner feature and allowance ledger");
const plannerWide = await evaluate(`(() => {
  const hero = document.querySelector('[data-ui~="plan.hero"]'), cover = hero.querySelector('[data-ui~="crop.bg"] img'), budget = document.querySelector('[data-ui~="plan.budget"]'), row = document.querySelector('[data-ui~="plan.row"]');
  return {
    heroH: Math.round(hero.getBoundingClientRect().height), heroMin: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pl-hero-min')), heroW: Math.round(hero.getBoundingClientRect().width), budgetW: Math.round(budget.getBoundingClientRect().width),
    crop: [cover.style.getPropertyValue('--crop-x'), cover.style.getPropertyValue('--crop-y'), cover.style.getPropertyValue('--crop-zoom')],
    visibleBudgetInput: !!document.querySelector('[data-ui~="plan.budget"] .wl-limit'), modalAction: !!document.querySelector('[data-ui~="plan.budget-edit"]'),
    rows: document.querySelectorAll('[data-ui~="plan.row"]').length, charts: document.querySelectorAll('[data-ui~="plan.history"] [data-ui~="chart.chart"]').length,
    rowOverflow: row.scrollWidth > row.clientWidth
  };
})()`);
assert(plannerWide.heroMin > 0 && plannerWide.heroH >= plannerWide.heroMin && plannerWide.heroW > plannerWide.budgetW &&
  JSON.stringify(plannerWide.crop) === JSON.stringify(["74%", "33%", "1.42"]) &&
  !plannerWide.visibleBudgetInput && plannerWide.modalAction && plannerWide.rows >= 2 && plannerWide.charts === 2 && !plannerWide.rowOverflow,
  `Budget Planner wide layout or crop/ledger contract failed: ${JSON.stringify(plannerWide)}`);
const selectionChanged = await evaluate(`(() => {
  const before = document.querySelector('[data-ui~="plan.bn-rem"] b').textContent;
  const check = document.querySelector('[data-ui~="plan.check"]');
  check.checked = true; check.dispatchEvent(new Event('change', { bubbles: true }));
  return { before, after: document.querySelector('[data-ui~="plan.bn-rem"] b').textContent };
})()`);
assert(selectionChanged.before !== selectionChanged.after, `Planner selection did not update remaining allowance: ${JSON.stringify(selectionChanged)}`);
/* 27a: the Collection's budget IS Money's Collection category (invariant
   5a), so the allowance card links to Money › Budgets instead of editing */
await clickText("[data-ui~='plan.budget']", "Money › Budgets");
await waitFor("KOS.currentNav && KOS.currentNav().viewId === 'money'", "the allowance's link to Money › Budgets");
await evaluate(`KOS.show("wishlist")`);
await waitFor("document.querySelector('[data-ui~=\"plan.hero\"]')", "back to the Wishlist");
await screenshot("/tmp/kos-planner-1440.png");
await evaluate(`(() => { const main = document.getElementById('main'), queue = document.querySelector('[data-ui~="plan.queue"]'); main.scrollTo({ top: main.scrollTop + queue.getBoundingClientRect().top - 22, behavior: 'instant' }); })()`);
await pause(160);
await screenshot("/tmp/kos-planner-queue-1440.png");
await evaluate(`document.getElementById('main').scrollTo({ top: 0, behavior: 'instant' })`);
await clickText("[data-ui~='plan.hero']", "Mark purchased");
/* 27n: Mark purchased first says what it will do, then its own button does it */
await waitFor("document.querySelector('[data-ui~=\"plan.buy-go\"]')", "the Mark purchased dialog");
await evaluate(`document.querySelector('[data-ui~="plan.buy-go"]').click()`);
await waitFor(`KOS.wishlist.get(${plannerHeroId})?.status === 'purchased' && KOS.wishlist.get(${plannerHeroId})?.linkedEntryId != null`, "Planner purchase and Collection handoff", 7000);
const plannerPurchase = await evaluate(`new Promise((resolve, reject) => {
  const item = KOS.wishlist.get(${plannerHeroId});
  KOS.mediadb.get(item.linkedEntryId, (err, entry) => err ? reject(err) : resolve({
    item: { status: item.status, linkedEntryId: item.linkedEntryId },
    spend: KOS.wishlist.currentMonthSpend(), entry: entry && { module: entry.module, status: entry.status }
  }));
})`);
assert(plannerPurchase.item.status === "purchased" && plannerPurchase.spend >= 77 &&
  plannerPurchase.entry?.module === "game" && plannerPurchase.entry?.status === "planned",
  `Planner purchase did not update history/Collection truth: ${JSON.stringify(plannerPurchase)}`);

/* Goals (27i–27k) + Shrine Hall of Fame: seed one deliberate campaign
   and four favourites, then exercise both wide and phone compositions plus
   the new-goal dialog and its editor. */
await evaluate(`(async () => {
  const today = KOS.srs.todayISO();
  const art = window.__cropAudit.cover, banner = window.__cropAudit.banner;
  const add = data => new Promise((resolve, reject) => KOS.mediadb.add(data, (err, row) => err ? reject(err) : resolve(row)));
  const remove = id => new Promise((resolve, reject) => KOS.mediadb.remove(id, err => err ? reject(err) : resolve(), { skipTombstone: true }));
  const auditTitles = ["Violet Letters", "The Long Shelf", "A Route Through Rain", "Clockwork Gardens", "Clockwork Gardens Beneath the Last Moon"];
  const prior = await new Promise((resolve, reject) => KOS.mediadb.query({}, (err, rows) => err ? reject(err) : resolve(rows)));
  for (const row of prior) if (auditTitles.includes(row.title)) await remove(row.id);
  const entries = [
    await add({ module: "anime", title: "Violet Letters", status: "completed", favourite: true, score: 9.6,
      genres: ["Drama"], tags: ["Letters"], customLists: ["Essential"], coverUrl: art,
      coverCrop: { x: 74, y: 24, zoom: 1.55 }, progress: { current: 13, total: 13, unit: "ep" } }),
    await add({ module: "books", title: "The Long Shelf", status: "inProgress", favourite: true, score: 8.8,
      author: "Audit Press", genres: ["Drama"], coverUrl: banner,
      coverCrop: { x: 67, y: 38, zoom: 1.3 }, progress: { current: 72, total: 100, volumes: 5, totalVolumes: 8, unit: "ch" } }),
    await add({ module: "vn", title: "A Route Through Rain", status: "completed", favourite: true, score: 9.1,
      developer: "Atelier Audit", genres: ["Mystery"], coverUrl: art,
      routes: [{ id: "a", name: "True route", cleared: true }] }),
    await add({ module: "game", title: "Clockwork Gardens Beneath the Last Moon", status: "completed", favourite: true, score: 10,
      developer: "Studio Eight", genres: ["Adventure"], playtimeHours: 46, coverUrl: banner,
      coverCrop: { x: 81, y: 31, zoom: 1.4 }, progress: { current: 46, total: 46, unit: "hr" } })
  ];
  KOS.store.state.goals = { v: 2, nextId: 1, items: [], completionLedger: {} };
  /* Targets sit ABOVE what the seeded account has already achieved. These
     fixtures were written against a small vault; on the dense account
     (379 completed titles, 13k episodes) a 100-title goal auto-completes
     the moment it is created — correct behaviour from the goals engine,
     and it emptied the "active" tab this step is composing. */
  KOS.goals.add({ title: "Finish a thousand-title season", description: "A compact campaign across every vault.", type: "titles-completed", target: 1000, deadline: KOS.srs.addDays(today, 60) });
  KOS.goals.add({ title: "Complete The Long Shelf", description: "Follow the linked reading progress automatically.", type: "finish-series", linkedEntryId: entries[1].id, notes: "Read with no deadline pressure." });
  KOS.goals.add({ title: "Watch fifty thousand episodes", type: "episodes-watched", target: 50000, deadline: KOS.srs.addDays(today, 30) });
  KOS.goals.add({ title: "Keep the month below £120", description: "A planner-aware ceiling, settled at month end.", type: "spend-below", target: 120, startDate: today, deadline: KOS.srs.addDays(today, 20) });
  KOS.goals.add({ title: "Write three short reflections", description: "A manual intention for the part data cannot measure.", type: "custom-manual", target: 3, current: 1 });
  KOS.store.state.media.goalsTab = "active";
  KOS.store.state.media.shrine = { module: "", sort: "score", description: "Only the works I would recommend without hesitation." };
  KOS.store.state.governor.theme = "atelier-dawn";
  KOS.governor.applyCosmetics();
  KOS.store.save();
  document.getElementById('toast')?.style.setProperty('display', 'none');
  window.__collectionAudit = { entries };
})()`);

/* 27i: the lead goal is the hero, the rest are cards in one grid with the
   "aim at something new" tile closing it; four tabs (week, month, all, done) */
await auditView("goals", undefined, "[data-ui~='goal.overview']");
await clickText("#main [data-ui~='ui.page-actions']", "All");
await waitFor("document.querySelector('[data-ui~=\"goal.hero\"]') && document.querySelectorAll('[data-ui~=\"goal.card\"]').length >= 3", "the Goals campaign");
const goalComposition = await evaluate(`(() => {
  const page = document.querySelector('[data-ui~="goal.page"]').getBoundingClientRect();
  const hero = document.querySelector('[data-ui~="goal.hero"]').getBoundingClientRect();
  const grid = document.querySelector('[data-ui~="goal.grid"]').getBoundingClientRect();
  const cards = [...document.querySelectorAll('[data-ui~="goal.grid"] [data-ui~="goal.card"]')].map(c => c.getBoundingClientRect());
  const widths = cards.map(r => Math.round(r.width));
  return {
    heroDelta: Math.round(Math.abs(page.width - hero.width)),
    gridDelta: Math.round(Math.abs(page.width - grid.width)),
    cards: cards.length, sameWidth: Math.max(...widths) - Math.min(...widths) <= 2,
    ring: !!document.querySelector('[data-ui~="goal.hero"] [data-ui~="goal.ring"]'),
    newTile: !!document.querySelector('[data-ui~="goal.grid"] [data-ui~="goal.new-tile"]'),
    tabs: document.querySelectorAll('#main [data-ui~="ui.page-actions"] [data-ui~="ui.tab"]').length,
    overflow: document.getElementById('main').scrollWidth > document.getElementById('main').clientWidth
  };
})()`);
assert(goalComposition.heroDelta <= 2 && goalComposition.gridDelta <= 2 && goalComposition.cards >= 3 && goalComposition.sameWidth &&
  goalComposition.ring && goalComposition.newTile && goalComposition.tabs === 4 && !goalComposition.overflow,
  `Goals composition is incomplete: ${JSON.stringify(goalComposition)}`);
await screenshot("/tmp/kos-goals-1440.png");

/* 27j: New goal offers templates and every type; a type opens its editor,
   which fits the screen and keeps Back · Cancel · Save goal together */
await clickText("#main [data-ui~='ui.page-actions']", "New goal");
await waitFor("document.querySelector('[data-ui~=\"goal.new-dialog\"] [data-ui~=\"goal.type\"]')", "the New goal dialog");
const goalPicker = await evaluate(`(() => ({
  templates: document.querySelectorAll('[data-ui~="goal.new-dialog"] [data-ui~="goal.template"]').length,
  types: document.querySelectorAll('[data-ui~="goal.new-dialog"] [data-ui~="goal.type"]').length
}))()`);
assert(goalPicker.templates >= 3 && goalPicker.types >= 10, `the New goal dialog is thin: ${JSON.stringify(goalPicker)}`);
await screenshot("/tmp/kos-goal-new-1440.png");
await clickText("[data-ui~='goal.new-dialog']", "Finish a series");
await waitFor("document.querySelector('[data-ui~=\"goal.editor\"] [data-ui~=\"goal.save\"]')", "the goal editor");
const goalModal = await evaluate(`(() => {
  const ed = document.querySelector('[data-ui~="goal.editor"]'), box = ed.closest('[data-ui~="ui.dialog"]') || ed;
  const r = box.getBoundingClientRect();
  const fields = [...ed.querySelectorAll('[data-ui~="ui.field"]')];
  return {
    fields: fields.length,
    inView: r.top >= 0 && r.bottom <= innerHeight + 1,
    fieldsUnclipped: fields.every(f => f.scrollHeight <= f.clientHeight + 1),
    actions: ['goal.back', 'goal.save'].every(h => ed.querySelector('[data-ui~="' + h + '"]')) &&
      [...ed.querySelectorAll('button')].some(b => b.textContent.trim() === 'Cancel'),
    deleteSeparated: !ed.querySelector('[data-ui~="goal.delete"]'),
    /* every field says what it is: no two labelled alike (two "Title"s, 31 October 2026) */
    labelsUnique: (l => new Set(l).size === l.length)([...ed.querySelectorAll('[data-ui~="ui.field-label"]')].map(n => n.textContent.trim()))
  };
})()`);
assert(goalModal.fields >= 4 && goalModal.inView && goalModal.fieldsUnclipped && goalModal.actions && goalModal.deleteSeparated && goalModal.labelsUnique,
  `Goal editor structure regressed: ${JSON.stringify(goalModal)}`);
await pause(260);
await screenshot("/tmp/kos-goal-editor-1440.png");
await clickText("[data-ui~='goal.editor']", "Cancel");
await waitFor("!document.querySelector('[data-ui~=\"goal.editor\"]')", "Goal editor close");

/* 27k: a goal's own page, with its pace chart */
await evaluate(`document.querySelector('[data-ui~="goal.hero"] [data-ui~="goal.hero-open"], [data-ui~="goal.hero"] [data-ui~="goal.open"]').click()`);
await waitFor("document.querySelector('[data-ui~=\"goal.detail\"]')", "a goal's own page");
await screenshot("/tmp/kos-goal-detail-1440.png");

/* one goal is the hero alone: no card stretched into an empty billboard */
await evaluate(`(() => {
  window.__goalCampaignBackup = JSON.stringify(KOS.store.state.goals);
  const manual = KOS.store.state.goals.items.find(goal => goal.type === 'custom-manual');
  KOS.store.state.goals.items = [manual];
  KOS.show('goals', undefined, { _nav: true });
})()`);
await waitFor("document.querySelector('[data-ui~=\"goal.hero\"]')", "single-goal campaign");
const singleGoal = await evaluate(`(() => {
  const tall = [...document.querySelectorAll('[data-ui~="goal.grid"] > *')].map(n => Math.round(n.getBoundingClientRect().height));
  return { cards: document.querySelectorAll('[data-ui~="goal.grid"] [data-ui~="goal.card"]').length, tallest: Math.max(0, ...tall) };
})()`);
assert(singleGoal.cards === 0 && singleGoal.tallest < 360,
  `A single goal still expands into an empty billboard: ${JSON.stringify(singleGoal)}`);
await pause(180);
await screenshot("/tmp/kos-goals-single-dark-1440.png");
await evaluate(`(() => {
  KOS.store.state.goals = JSON.parse(window.__goalCampaignBackup);
  KOS.store.save();
})()`);

await auditView("shrine", undefined, "[data-ui~='shrine.feature']");
await waitFor("document.querySelectorAll('[data-ui~=\"shrine.rank-card\"]').length >= 3", "Shrine ranked collection");
const shrineComposition = await evaluate(`(() => {
  const feature = document.querySelector('[data-ui~="shrine.feature"]').getBoundingClientRect();
  const stage = document.querySelector('[data-ui~="shrine.stage"]').getBoundingClientRect();
  const ledger = document.querySelector('[data-ui~="shrine.ledger"]').getBoundingClientRect();
  const grid = document.querySelector('[data-ui~="shrine.ranked"]').getBoundingClientRect();
  const crop = document.querySelector('[data-ui~="shrine.feature"] [data-ui~="crop.bg"] img');
  const body = document.querySelector('[data-ui~="shrine.feature-body"]').getBoundingClientRect();
  return {
    rank: document.querySelector('[data-ui~="shrine.feature-rank"]').textContent,
    score: document.querySelector('[data-ui~="shrine.feature"] [data-ui~="shrine.score"]').textContent,
    filters: document.querySelectorAll('[data-ui~="shrine.filter"]').length,
    featureHeight: Math.round(feature.height),
    /* Graphite: the feature spans the page at --shr-hero-h; ranks 2 and 3
       and the Hall ledger share the stage row beneath it, the ledger last */
    heroGeometry: feature.height >= parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--shr-hero-h')) - 1,
    contentLeft: body.left - feature.left < feature.width * .16,
    ledgerBeside: Math.abs(ledger.right - stage.right) <= 2 && Math.abs(ledger.top - stage.top) <= 2,
    stageContains: stage.top >= feature.bottom && Math.abs(stage.width - feature.width) <= 2,
    ledgerMetrics: document.querySelectorAll('[data-ui~="shrine.ledger-lines"] [data-ui~="shrine.ledger-line"]').length,
    featureWider: feature.width > [...document.querySelectorAll('[data-ui~="shrine.rank-card"]')][0].getBoundingClientRect().width * 2,
    gridBelow: grid.top >= feature.bottom,
    crop: [crop.style.getPropertyValue('--crop-x'), crop.style.getPropertyValue('--crop-y'), crop.style.getPropertyValue('--crop-zoom')]
  };
})()`);
assert(/Rank 01/.test(shrineComposition.rank) && /^10/.test(shrineComposition.score) && shrineComposition.filters === 5 &&
  shrineComposition.heroGeometry && shrineComposition.contentLeft && shrineComposition.ledgerBeside && shrineComposition.stageContains &&
  shrineComposition.ledgerMetrics >= 1 && shrineComposition.featureWider && shrineComposition.gridBelow &&
  JSON.stringify(shrineComposition.crop) === JSON.stringify(["81%", "31%", "1.4"]),
  `Shrine Hall of Fame composition/crop failed: ${JSON.stringify(shrineComposition)}`);
await screenshot("/tmp/kos-shrine-1440.png");
await evaluate(`(() => {
  const main = document.getElementById('main'), grid = document.querySelector('[data-ui~="shrine.ranked"]');
  main.scrollTo({ top: main.scrollTop + grid.getBoundingClientRect().top - 124, behavior: 'instant' });
})()`);
await pause(140);
/* review B: the card itself opens the share card; its title is the real
   button (the keyboard route), and every card carries a cover and a score */
const rankedCards = await evaluate(`(() => [...document.querySelectorAll('[data-ui~="shrine.rank-card"]')].map(card => ({
  cover: !!card.querySelector('[data-ui~="vault.cover"]'),
  /* an unscored favourite reads "—" */
  score: /^(\\d+(\\.\\d+)?|—)$/.test(card.querySelector('[data-ui~="shrine.row-score"]')?.textContent.trim() || ""),
  action: !!card.querySelector('button[aria-label^="Open the share card"]'),
  height: Math.round(card.getBoundingClientRect().height)
})))()`);
assert(rankedCards.length >= 3 && rankedCards.every(card => card.cover && card.score && card.action && card.height < 360),
  `Ranked Shrine cards are incomplete or oversized: ${JSON.stringify(rankedCards)}`);
await screenshot("/tmp/kos-shrine-ranked-1440.png");
await evaluate("document.getElementById('main').scrollTop = 0");
await clickText("[data-ui~='shrine.feature-actions']", "Create share card");
await waitFor("document.querySelector('[data-ui~=\"shrine.card-image\"]') && document.querySelector('[data-ui~=\"shrine.message\"]').value.includes('Clockwork Gardens')", "Shrine share card");
const shareCard = await evaluate(`(() => {
  const img = document.querySelector('[data-ui~="shrine.card-image"]').getBoundingClientRect();
  return { ratio: img.width / img.height, buttons: document.querySelectorAll('[data-ui~="shrine.card-actions"] button').length,
    defaultMessage: document.querySelector('[data-ui~="shrine.message"]').value };
})()`);
/* the Graphite share card is a 1080 × 1350 portrait (shrine.js CARD_W/CARD_H) */
assert(Math.abs(shareCard.ratio - 1080 / 1350) < .03 && shareCard.buttons >= 2 && /Hall of Fame/.test(shareCard.defaultMessage),
  `Shrine share card is incomplete: ${JSON.stringify(shareCard)}`);
await pause(260);
await screenshot("/tmp/kos-shrine-share-card-1440.png");
await evaluate("document.querySelector('[data-ui~=\"shrine.share-dialog\"]').closest('[data-ui~=\"ui.dialog-overlay\"]').close()");

await viewport(390, 844);
await auditView("goals", undefined, "[data-ui~='goal.overview']");
assert(await evaluate("document.querySelector('[data-ui~=\"goal.hero\"]') && document.querySelectorAll('[data-ui~=\"goal.grid\"] [data-ui~=\"goal.card\"]').length >= 3"), "Goal cards disappeared at phone width");
await evaluate("document.getElementById('toast')?.style.setProperty('display', 'none')");
await screenshot("/tmp/kos-goals-mobile-390.png");
await evaluate(`(() => {
  const main = document.getElementById('main'), cards = document.querySelector('[data-ui~="goal.grid"]');
  main.scrollTo({ top: main.scrollTop + cards.getBoundingClientRect().top - 12, behavior: 'instant' });
})()`);
await pause(120);
await evaluate("document.getElementById('toast')?.style.setProperty('display', 'none')");
await screenshot("/tmp/kos-goals-cards-mobile-390.png");
await auditView("shrine", undefined, "[data-ui~='shrine.feature']");
const shrinePhone = await evaluate(`(() => {
  const feature = document.querySelector('[data-ui~="shrine.feature"]').getBoundingClientRect();
  const body = document.querySelector('[data-ui~="shrine.feature-body"]').getBoundingClientRect();
  const cover = document.querySelector('[data-ui~="shrine.feature"] [data-ui~="crop.bg"]').getBoundingClientRect();
  return { plannerOverlay: body.left - feature.left < 36 && Math.abs(cover.height - feature.height) <= 2,
    featureW: Math.round(feature.width), mainW: document.getElementById('main').clientWidth };
})()`);
assert(shrinePhone.plannerOverlay && shrinePhone.featureW <= shrinePhone.mainW,
  `Shrine phone layout does not match the Planner hero: ${JSON.stringify(shrinePhone)}`);
await evaluate(`(() => {
  const main = document.getElementById('main'), feature = document.querySelector('[data-ui~="shrine.feature"]');
  main.scrollTo({ top: main.scrollTop + feature.getBoundingClientRect().top - 12, behavior: 'instant' });
  document.getElementById('toast')?.style.setProperty('display', 'none');
})()`);
await pause(120);
await evaluate("document.getElementById('toast')?.style.setProperty('display', 'none')");
await screenshot("/tmp/kos-shrine-mobile-390.png");
await viewport(1440, 900);
await evaluate(`(() => { KOS.store.state.governor.theme = "kurenai"; KOS.governor.applyCosmetics(); })()`);

await evaluate("KOS.show('mediasync')");
await waitFor("document.querySelector('[data-ui~=\"sync.provider\"]')", "Sync workspace");
const integrations = await evaluate(`(() => ({
  providers: document.querySelectorAll('[data-ui~="sync.provider"]').length,
  facts: [...document.querySelectorAll('[data-ui~="sync.provider"] [data-ui~="sync.provider-facts"]')].map(x => x.textContent),
  nested: document.querySelectorAll('[data-ui~="sync.provider"] [data-ui~="ui.colcard"]').length
}))()`);
assert(integrations.providers === 2 && integrations.facts.length === 2 &&
  /* Graphite frame 11c: each provider states its account and its last good sync */
  integrations.facts.every(text => /Account/.test(text) && /Last successful sync/.test(text)) && integrations.nested === 0,
  `Integration overview composition is incomplete: ${JSON.stringify(integrations)}`);
await screenshot("/tmp/kos-integrations-1440.png");
await clickText("[data-ui~='coll.workspace-tabs']", "AniList");
await waitFor("document.querySelector('[data-ui~=\"profile.head\"]')", "AniList profile from Sync");
assert(await evaluate("document.querySelector('#subnav [data-ui~=\"shell.subnav-item\"][aria-current=\"page\"]')?.getAttribute('aria-label') === 'Sync'"),
  "AniList profile did not retain Sync as active");
await evaluate("KOS.back()");
await waitFor("document.querySelector('[data-ui~=\"coll.workspace-tabs\"] [data-ui~=\"ui.tab\"][data-state~=\"active\"]')?.textContent.includes('Sync & Import')", "back to Sync & Import");
await evaluate("KOS.forward()");
await waitFor("document.querySelector('[data-ui~=\"profile.head\"]')", "forward to AniList profile");

/* Study comparison: cross-subject data, aligned modes and pair notes use the
   actual modal rather than treating two reference articles as a layout test. */
await evaluate("KOS.show('ref', { subject: 'compsci', ref: '4.1.1.1' })");
await waitFor("document.querySelector('[data-ui~=\"study.compare\"]')", "topic page for comparison");
await evaluate("document.querySelector('[data-ui~=\"study.compare\"]').click()");
await waitFor("document.querySelector('[data-ui~=\"study.compare-dialog\"] [data-ui~=\"study.compare-sticky-head\"]')", "Compare Topics workspace");
let comparison = await evaluate(`(() => ({
  selectors: document.querySelectorAll('[data-ui~="study.compare-selectors"] select').length,
  summaries: document.querySelectorAll('[data-ui~="study.compare-sticky-head"] [data-ui~="study.compare-topic"]').length,
  modes: [...document.querySelectorAll('[data-ui~="study.compare-tabs"] button')].map(b => b.textContent.trim()),
  rows: document.querySelectorAll('[data-ui~="study.compare-row"]').length
}))()`);
assert(comparison.selectors === 2 && comparison.summaries === 2 && comparison.rows > 0 &&
  JSON.stringify(comparison.modes) === JSON.stringify(["Overview", "Specification", "Notes", "Key terms", "Exam focus", "Progress"]),
  `Compare Topics workspace is incomplete: ${JSON.stringify(comparison)}`);
await evaluate(`(() => {
  const select = document.querySelectorAll('[data-ui~="study.compare-selectors"] select')[1];
  const option = [...select.options].find(o => o.value.startsWith('maths:'));
  if (!option) return false;
  select.value = option.value;
  select.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
})()`);
await waitFor("[...document.querySelectorAll('[data-ui~=\"study.compare-topic\"] [data-ui~=\"part.sub\"]')].some(x => x.textContent.includes('Mathematics'))", "cross-subject comparison");
await clickText("[data-ui~='study.compare-tabs']", "Key terms");
await waitFor("document.querySelector('[data-ui~=\"study.compare-row\"]')", "key terms comparison row");
await clickText("[data-ui~='study.compare-actions']", "Comparison note");
await waitFor("document.querySelector('[data-ui~=\"study.compare-note-dialog\"] [data-ui~=\"ui.note-area\"]')", "comparison note editor");
await evaluate(`(() => { const ta = document.querySelector('[data-ui~="study.compare-note-dialog"] [data-ui~="ui.note-area"]'); ta.value = 'Audit: compare the evidence before revision.'; ta.dispatchEvent(new Event('input', { bubbles: true })); })()`);
await clickText("[data-ui~='study.compare-note-dialog']", "Save note");
await waitFor("!document.querySelector('[data-ui~=\"study.compare-note-dialog\"]')", "saved comparison note");
assert(await evaluate("Object.values(KOS.store.state.study.compareNotes || {}).includes('Audit: compare the evidence before revision.')"),
  "Comparison note did not persist in study state");
await evaluate(`(() => {
  const [a, b] = document.querySelectorAll('[data-ui~="study.compare-selectors"] select');
  a.value = 'compsci:4.1.1.1'; a.dispatchEvent(new Event('change', { bubbles: true }));
  b.value = 'compsci:4.1.1.2'; b.dispatchEvent(new Event('change', { bubbles: true }));
})()`);
await clickText("[data-ui~='study.compare-tabs']", "Notes");
await waitFor("document.querySelector('[data-ui~=\"study.compare-notes\"]')", "long structured note comparison");
const longNotes = await evaluate(`(() => {
  const body = document.querySelector('[data-ui~="study.compare-body"]'), row = document.querySelector('[data-ui~="study.compare-row"]');
  body.scrollTop = body.scrollHeight;
  return { client: body.clientHeight, scroll: body.scrollHeight, top: body.scrollTop,
    rowClient: row.clientHeight, rowScroll: row.scrollHeight };
})()`);
assert(longNotes.scroll > longNotes.client && longNotes.top > 0 && longNotes.rowClient === longNotes.rowScroll,
  `Long comparison notes are clipped instead of scrolling: ${JSON.stringify(longNotes)}`);
await screenshot("/tmp/kos-compare-topics-1440.png");
await clickText("[data-ui~='study.compare-actions']", "Open Topic A");
await waitFor("document.querySelector('#main [data-ui~=\"topic.head\"]')", "open Topic A");
assert(await evaluate("document.querySelector('#main [data-ui~=\"topic.head\"] h1')?.textContent.includes('Data types')"), "Open Topic A did not open the selected reference");
await evaluate("KOS.show('ref', { subject: 'compsci', ref: '4.1.1.1' })");
await waitFor("document.querySelector('[data-ui~=\"study.compare\"]')", "return to topic page");
await evaluate("document.querySelector('[data-ui~=\"study.compare\"]').click()");
await waitFor("document.querySelector('[data-ui~=\"study.compare-dialog\"]')", "comparison workspace for focus action");
await clickText("[data-ui~='study.compare-actions']", "Focus Topic A");
await waitFor("document.querySelector('[data-ui~=\"focus.link-row\"]')", "prefilled focus timer");
/* invariant 26e: the topic is the shared picker's chip, the subject its select */
assert(await evaluate(`(() => { const row = document.querySelector('[data-ui~="focus.link-row"]'), s = row.querySelector('select');
  const chip = row.querySelector('[data-ui~="topic-picker"] [data-ui~="tp.chip"]');
  return s.value === 'compsci' && !!chip && /^compsci:/.test(chip.dataset.key); })()`),
  "Focus Topic A did not prefill the selected subject/topic");

/* Matrix on-the-go card clipping (the cover strip became a grid of wide
   cards in the mirror release) and adjacent-page regression pass. */
await auditView("matrix", undefined, "[data-ui~='coll.now-card']");
const stripClip = await evaluate(`(() => {
  const f = document.querySelector('[data-ui~="coll.now-cover"]'), title = document.querySelector('[data-ui~="coll.now-title"]');
  const fr = f.getBoundingClientRect(), tr = title.getBoundingClientRect();
  /* Graphite frame 10a: a clipped 2:3 poster with the title beneath it */
  return { overflow: getComputedStyle(f).overflow, aspect: fr.width / fr.height, below: tr.top >= fr.bottom - 1 };
})()`);
assert(stripClip.overflow === "hidden" && Math.abs(stripClip.aspect - 2 / 3) < 0.02 && stripClip.below,
  `Matrix on-the-go cover is not a clipped poster above its title: ${JSON.stringify(stripClip)}`);

for (const [view, arg, selector] of [
  ["home", undefined, "[data-ui~='home.id']"],
  ["subject", "compsci", "[data-ui~='study.units']"],
  ["help", undefined, "[data-ui~='help.wrap']"],
  ["matrix", undefined, "[data-ui~='coll.modules']"],
  ["mediasync", undefined, "[data-ui~='coll.workspace-tabs']"],
  ["governor", "status", "[data-ui~='gov.status']"],
  ["data", undefined, "#main"]
]) await auditView(view, arg, selector);

const dataActionButtons = await evaluate(`(() => [...document.querySelectorAll('[data-ui~="archive.data-action"] button')].map(b => ({
  width: Math.round(b.getBoundingClientRect().width), top: Math.round(b.getBoundingClientRect().top), client: b.clientHeight, scroll: b.scrollHeight,
  whiteSpace: getComputedStyle(b).whiteSpace, text: b.textContent.trim() })))()`);
/* Graphite frame 14a: export, import and the revision summary sit on one
   row at their natural widths, none wrapping its label */
assert(dataActionButtons.length === 3 && dataActionButtons.every(b => b.top === dataActionButtons[0].top && b.client === b.scroll && b.whiteSpace === 'nowrap'),
  `Backup actions are inconsistent or wrap their labels: ${JSON.stringify(dataActionButtons)}`);
await screenshot("/tmp/kos-backup-1440.png");

await auditView("subject", "maths", "[data-ui~='study.spine-subject']");
const sectionCounts = await evaluate(`(() => [...document.querySelectorAll('#tree [data-ui~="ui.section-head"]')].map(head => {
  const pc = head.querySelector('[data-ui~="part.percent"]'), arr = head.querySelector('[data-ui~="part.arrow"]');
  return pc && arr ? { countRight: Math.round(pc.getBoundingClientRect().right), arrowLeft: Math.round(arr.getBoundingClientRect().left), arrowRight: Math.round(arr.getBoundingClientRect().right) } : null;
}).filter(Boolean))()`);
assert(sectionCounts.length > 1 && sectionCounts.every(x => x.arrowLeft - x.countRight >= 0) &&
  new Set(sectionCounts.map(x => x.arrowRight)).size === 1,
  `Subject section counts are not consistently anchored beside their arrows: ${JSON.stringify(sectionCounts)}`);

await auditView("help", undefined, "[data-ui~='help.wrap']");
const helpWide = await evaluate(`(() => {
  const wrap = document.querySelector('[data-ui~="help.wrap"]'), content = document.querySelector('[data-ui~="help.content"]');
  return { columns: getComputedStyle(wrap).gridTemplateColumns.split(' ').length,
    aside: !!document.querySelector('[data-ui~="help.aside"]'), width: Math.round(content.getBoundingClientRect().width),
    /* Graphite frame 14c: the search heads the section nav */
    searchInNav: !!document.querySelector('[data-ui~="help.nav"] [data-ui~="help.search"]') };
})()`);
assert(helpWide.columns === 3 && helpWide.aside && helpWide.width <= 760 && helpWide.searchInNav,
  `Help documentation layout is not a readable wide-screen workspace: ${JSON.stringify(helpWide)}`);
await screenshot("/tmp/kos-help-1440.png");
await evaluate(`(() => { const s = document.querySelector('[data-ui~="help.search"]'); s.value = 'Focus Timer'; s.dispatchEvent(new Event('input', { bubbles: true })); })()`);
/* Graphite frame 14c: a query replaces the article with its hits; a hit
   opens that entry in its section */
await waitFor("!document.querySelector('[data-ui~=\"help.results\"]').hidden && document.querySelector('[data-ui~=\"help.hit\"]')", "Help search results");
await clickText("[data-ui~='help.results']", "Focus Timer");
await waitFor("document.querySelector('[data-ui~=\"help.toc\"][aria-current=\"page\"]')?.textContent.includes('Focus Timer')", "Help entry from a search hit");

await viewport(980, 800);
for (const [view, arg, selector] of [
  ["home", undefined, "[data-ui~='home.id']"],
  ["subject", "compsci", "[data-ui~='study.units']"],
  ["matrix", undefined, "[data-ui~='coll.modules']"],
  ["wishlist", undefined, "[data-ui~='plan.queue']"],
  ["mediasync", undefined, "[data-ui~='sync.provider']"],
  ["governor", "status", "[data-ui~='gov.status']"],
  ["data", undefined, "#main"]
]) await auditView(view, arg, selector);
await auditView("wishlist", undefined, "[data-ui~='plan.queue']");
const plannerNarrow = await evaluate(`(() => {
  const top = document.querySelector('[data-ui~="plan.top"]'), rows = [...document.querySelectorAll('[data-ui~="plan.row"]')];
  return { columns: getComputedStyle(top).gridTemplateColumns.split(' ').length,
    doc: document.documentElement.scrollWidth, viewport: innerWidth,
    rows: rows.map(row => ({ scroll: row.scrollWidth, client: row.clientWidth })) };
})()`);
assert(plannerNarrow.columns === 1 && plannerNarrow.doc <= plannerNarrow.viewport + 1 &&
  plannerNarrow.rows.every(row => row.scroll <= row.client),
  `Narrow Budget Planner has a horizontal or queue-row overflow: ${JSON.stringify(plannerNarrow)}`);
await screenshot("/tmp/kos-planner-980.png");
await auditView("help", undefined, "[data-ui~='help.wrap']");
const helpNarrow = await evaluate(`(() => ({ aside: getComputedStyle(document.querySelector('[data-ui~="help.aside"]')).display,
  nav: getComputedStyle(document.querySelector('[data-ui~="help.nav"]')).display,
  scroll: document.documentElement.scrollWidth, viewport: innerWidth }))()`);
assert(helpNarrow.aside === 'none' && helpNarrow.nav !== 'none' && helpNarrow.scroll <= helpNarrow.viewport + 1,
  `Compact Help workspace does not adapt cleanly: ${JSON.stringify(helpNarrow)}`);
await evaluate("KOS.show('ref', { subject: 'compsci', ref: '4.1.1.1' })");
await waitFor("document.querySelector('[data-ui~=\"study.compare\"]')", "narrow topic page");
await evaluate("document.querySelector('[data-ui~=\"study.compare\"]').click()");
await waitFor("document.querySelector('[data-ui~=\"study.compare-dialog\"]')", "narrow Compare Topics workspace");
const narrowCompare = await evaluate(`(() => {
  const modal = document.querySelector('[data-ui~="study.compare-dialog"]'), body = document.querySelector('[data-ui~="study.compare-body"]');
  return { viewport: innerWidth, doc: document.documentElement.scrollWidth, modal: modal.scrollWidth, modalClient: modal.clientWidth,
    cols: getComputedStyle(document.querySelector('[data-ui~="study.compare-row-cells"]')).gridTemplateColumns, bodyOverflow: getComputedStyle(body).overflowY };
})()`);
assert(narrowCompare.doc <= narrowCompare.viewport + 1 && narrowCompare.modal <= narrowCompare.modalClient + 1 &&
  /* two columns stay while each is a readable measure (≥ 320px) */
  narrowCompare.cols.split(' ').every(c => parseFloat(c) >= 320) && narrowCompare.bodyOverflow === 'auto',
  `Narrow comparison workspace overflows or keeps unreadable columns: ${JSON.stringify(narrowCompare)}`);
await clickText("[data-ui~='study.compare-dialog']", "Close");
await evaluate(`KOS.show("anime")`);
await waitFor("document.querySelector('[data-ui~=\"vault.hero\"]')", "narrow Collection hero");
await screenshot("/tmp/kos-anime-hero-980.png");

/* Actual full backup/restore in the browser, followed by rendered checks. */
await evaluate(`(async () => {
  let blob = null;
  const oldClick = HTMLAnchorElement.prototype.click;
  const oldCreate = URL.createObjectURL;
  const oldRevoke = URL.revokeObjectURL;
  HTMLAnchorElement.prototype.click = function () {};
  URL.createObjectURL = value => { blob = value; return "blob:http://127.0.0.1/audit"; };
  URL.revokeObjectURL = function () {};
  try {
    await new Promise((resolve, reject) => KOS.store.exportFull(err => err ? reject(err) : resolve()));
    window.__cropAudit.backup = await blob.text();
  } finally {
    HTMLAnchorElement.prototype.click = oldClick;
    URL.createObjectURL = oldCreate;
    URL.revokeObjectURL = oldRevoke;
  }
  const parsed = JSON.parse(window.__cropAudit.backup);
  if (!parsed.state.governor.avatar.crop || !parsed.mediaKV.some(x => x.key === "hero.anime")) throw new Error("Crop metadata missing from backup");
  KOS.store.state.governor.avatar.crop = { x: 1, y: 1, zoom: 1 };
  await new Promise((resolve, reject) => KOS.mediadb.setKV("hero.anime", { entryId: window.__cropAudit.entryId, crop: { x: 1, y: 1, zoom: 1 } }, err => err ? reject(err) : resolve()));
  const file = new File([window.__cropAudit.backup], "audit-backup.json", { type: "application/json" });
  await new Promise((resolve, reject) => KOS.store.importFull(file, (err, report) => err ? reject(err) : resolve(report)));
})()`);
const restored = await evaluate(`new Promise((resolve, reject) => KOS.mediadb.getKV("hero.anime", (err, hero) => err ? reject(err) : resolve({ avatar: KOS.store.state.governor.avatar.crop, hero })))`);
assert(restored.avatar.x === 63 && restored.avatar.y === 24 && restored.hero.crop.x === 77,
  `Backup restore lost crop metadata: ${JSON.stringify(restored)}`);

await pause(300);
const reloadOrigin = await evaluate("performance.timeOrigin");
await send("Page.reload", { ignoreCache: true });
await waitFor(`performance.timeOrigin > ${reloadOrigin} && document.readyState === 'complete' && window.KOS && KOS.imageCrop`, "post-save reload", 12000);
const afterReload = await evaluate(`KOS.store.state.governor.avatar.crop`);
assert(afterReload.x === 63 && afterReload.y === 24 && afterReload.zoom === 1.72, "Avatar crop did not survive reload");
await evaluate(`KOS.show("home")`);
await waitFor("document.querySelector('[data-ui~=\"home.id\"] [data-ui~=\"crop.bg\"] img')", "post-reload Home banner");
const reloadBanner = await evaluate(`(() => { const i = document.querySelector('[data-ui~="home.id"] [data-ui~="crop.bg"] img'); return [i.style.getPropertyValue('--crop-x'), i.style.getPropertyValue('--crop-y')]; })()`);
assert(reloadBanner[0] === "72%" && reloadBanner[1] === "38%", "Banner crop did not render after reload/restore");

/* Assistant Phase 1: real full-body art, equal-height collapsible workspace,
   bounded composer and responsive character/conversation geometry. */
await viewport(1440, 900);
await evaluate(`KOS.show("assistant", { tab: "chat" })`);
await waitFor("document.querySelector('[data-ui~=\"asst.presence\"] [data-ui~=\"asst.mascot-img\"]')?.naturalHeight === 1400", "Assistant full-body character");
await pause(360);
const assistantWasCollapsed = await evaluate(`document.querySelector('[data-ui~="asst.shell"]').matches('[data-state~="is-side-collapsed"]')`);
if (assistantWasCollapsed) {
  await evaluate(`document.querySelector('[data-ui~="asst.nav-collapse"]').click()`);
  await pause(260);
}
const assistantWide = await evaluate(`(() => {
  const shell = document.querySelector('[data-ui~="asst.shell"]'), side = document.querySelector('[data-ui~="asst.nav"]'), page = document.querySelector('[data-ui~="asst.page"]');
  const chat = document.querySelector('[data-ui~="asst.chat-main"]'), presence = document.querySelector('[data-ui~="asst.presence"]');
  const composer = document.querySelector('[data-ui~="asst.composer"]'), image = document.querySelector('[data-ui~="asst.presence"] [data-ui~="asst.mascot-img"]');
  return {
    shellHeight: Math.round(shell.getBoundingClientRect().height), sideHeight: Math.round(side.getBoundingClientRect().height),
    pageHeight: Math.round(page.getBoundingClientRect().height), chatWidth: Math.round(chat.getBoundingClientRect().width),
    pairedHeights: [Math.round(chat.getBoundingClientRect().height), Math.round(presence.getBoundingClientRect().height)],
    image: [image.naturalWidth, image.naturalHeight], hitAreas: presence.querySelectorAll('[data-ui~="asst.hit-zone"]').length,
    composerMin: Math.round(composer.getBoundingClientRect().height), composerMax: parseFloat(getComputedStyle(composer).maxHeight),
    overflow: document.documentElement.scrollWidth - innerWidth
  };
})()`);
assert(Math.abs(assistantWide.shellHeight - assistantWide.sideHeight) <= 1 && Math.abs(assistantWide.shellHeight - assistantWide.pageHeight) <= 1 &&
  assistantWide.pairedHeights[0] === assistantWide.pairedHeights[1] && assistantWide.image[1] === 1400 && /* the redesign's sprite (34d) */
  assistantWide.hitAreas === 3 && assistantWide.composerMin <= 72 && assistantWide.composerMax <= 180 && assistantWide.overflow <= 1,
  `Assistant desktop composition failed: ${JSON.stringify(assistantWide)}`);
await screenshot("/tmp/kos-assistant-1440.png");
await evaluate(`document.querySelector('[data-ui~="asst.nav-collapse"]').click()`);
await pause(260);
const assistantCollapsed = await evaluate(`(() => ({
  collapsed: document.querySelector('[data-ui~="asst.shell"]').matches('[data-state~="is-side-collapsed"]'),
  chatWidth: Math.round(document.querySelector('[data-ui~="asst.chat-main"]').getBoundingClientRect().width)
}))()`);
assert(assistantCollapsed.collapsed && assistantCollapsed.chatWidth > assistantWide.chatWidth,
  `Assistant collapse did not return space to the conversation: ${JSON.stringify(assistantCollapsed)}`);
await screenshot("/tmp/kos-assistant-collapsed-1440.png");
const assistantStateSwap = await evaluate(`(() => {
  KOS.assistant.character.setLifecycle('success', { requestId: 'visual-audit', claim: true, releaseConfirmation: true, silentAudio: true });
  const src = document.querySelector('[data-ui~="asst.presence"] [data-ui~="asst.mascot-img"]').getAttribute('src');
  KOS.assistant.character.setLifecycle('idle', { requestId: 'visual-audit', releaseConfirmation: true, silentAudio: true });
  return src;
})()`);
assert(assistantStateSwap.endsWith("/app.face.kurenai.success.webp"), `Assistant state art did not swap: ${assistantStateSwap}`);

await viewport(390, 844);
await evaluate(`KOS.show("assistant", { tab: "chat" })`);
await waitFor("document.querySelector('#asst-page-panel [data-ui~=\"asst.mascot-img\"]')?.naturalHeight === 1400", "mobile Assistant character");
await pause(360);
const assistantPhone = await evaluate(`(() => {
  const layout = document.querySelector('[data-ui~="asst.page"][data-tab="chat"]'), presence = document.querySelector('[data-ui~="asst.presence"]');
  KOS.assistant.open();
  const drawer = document.querySelector('[data-ui~="asst.drawer"]'), focused = document.activeElement?.matches('[data-ui~="asst.composer"]');
  const result = { columns: getComputedStyle(layout).gridTemplateColumns.split(' ').length,
    doc: document.documentElement.scrollWidth, viewport: innerWidth, characterHeight: Math.round(presence.querySelector('[data-ui~="asst.mascot-frame"]').getBoundingClientRect().height),
    drawerWidth: Math.round(drawer.getBoundingClientRect().width), focused };
  KOS.assistant.close();
  return result;
})()`);
assert(assistantPhone.columns === 1 && assistantPhone.doc <= assistantPhone.viewport + 1 && assistantPhone.characterHeight <= 100 &&
  /* 15l–15m: the phone drawer is a bottom sheet the full width of the screen */
  assistantPhone.drawerWidth === assistantPhone.viewport && assistantPhone.focused,
  `Assistant phone layout/focus failed: ${JSON.stringify(assistantPhone)}`);
await screenshot("/tmp/kos-assistant-mobile-390.png");

/* The Phase 1 character remains complete offline: every state image and voice
   clip must be present in the versioned static cache and served by the active
   worker while Chromium's network stack is offline. */
const assistantOfflineAssets = [
  ...["app.base.kurenai", "app.face.kurenai.thinking", "app.face.kurenai.working", "app.face.kurenai.success", "app.face.kurenai.concerned", "app.face.kurenai.asking"]
    .map(name => `assets/app/img/${name}.webp`),
  ...["idle", "thinking", "working", "success", "error", "confirmation"]
    .map(name => `assets/assistant/voice/state/${name}.mp3`),
  ...["hover", "head", "flower", "tablet"]
    .flatMap(kind => [1, 2, 3, 4].map(index => `assets/assistant/voice/interaction/${kind}-${String(index).padStart(2, "0")}.mp3`))
];
const assistantCache = await evaluate(`(async () => {
  await navigator.serviceWorker.ready;
  const deadline = Date.now() + 10000;
  let cache = null;
  while (Date.now() < deadline) {
    cache = await caches.open(${JSON.stringify(staticCacheName)});
    const ready = await cache.match(${JSON.stringify(assistantOfflineAssets[0])});
    if (ready) break;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  const paths = ${JSON.stringify(assistantOfflineAssets)};
  const hits = await Promise.all(paths.map(async path => ({ path, hit: !!(await cache.match(path)) })));
  return { controlled: !!navigator.serviceWorker.controller, missing: hits.filter(item => !item.hit).map(item => item.path) };
})()`);
assert(assistantCache.missing.length === 0,
  `Assistant offline cache is incomplete: ${JSON.stringify(assistantCache)}`);

await send("Network.enable");
await send("Network.setCacheDisabled", { cacheDisabled: true });
await send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
let assistantOfflineFetch;
try {
  assistantOfflineFetch = await evaluate(`(async () => {
    const cache = await caches.open(${JSON.stringify(staticCacheName)});
    return Promise.all(${JSON.stringify(assistantOfflineAssets)}.map(async path => {
      const response = await cache.match(path);
      return { path, ok: !!response && response.ok, bytes: response ? (await response.arrayBuffer()).byteLength : 0 };
    }));
  })()`);
} finally {
  await send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await send("Network.setCacheDisabled", { cacheDisabled: false });
}
assert(assistantOfflineFetch.every(item => item.ok && item.bytes > 0),
  `Assistant assets failed the offline fetch pass: ${JSON.stringify(assistantOfflineFetch.filter(item => !item.ok || item.bytes <= 0))}`);

await viewport(1440, 900);
await screenshot("/tmp/kos-home-restored-1440.png");
assert(browserErrors.length === 0, `Browser errors:\n${browserErrors.join("\n")}`);

console.log("VISUAL AUDIT PASS — live crop workflows, Goals (overview, New goal, editor, a goal's page), Shrine/share card, the Wishlist, Compare Topics, Assistant character workspace, its 28 offline assets, persistence, backup/restore and responsive adjacent pages verified");
console.log("Screenshots: /tmp/kos-assistant-1440.png, /tmp/kos-assistant-collapsed-1440.png, /tmp/kos-assistant-mobile-390.png, /tmp/kos-goals-1440.png, /tmp/kos-goals-single-dark-1440.png, /tmp/kos-goal-editor-1440.png, /tmp/kos-goal-new-1440.png, /tmp/kos-goal-detail-1440.png, /tmp/kos-goals-mobile-390.png, /tmp/kos-goals-cards-mobile-390.png, /tmp/kos-shrine-1440.png, /tmp/kos-shrine-ranked-1440.png, /tmp/kos-shrine-share-card-1440.png, /tmp/kos-shrine-mobile-390.png, /tmp/kos-cropper-avatar-1440.png, /tmp/kos-cropper-hero-1440.png, /tmp/kos-governor-status-light-1440.png, /tmp/kos-governor-status-dark-1440.png, /tmp/kos-governor-ledger-dark-1440.png, /tmp/kos-governor-recovery-dark-1440.png, /tmp/kos-governor-history-dark-1440.png, /tmp/kos-governor-avatar-dark-1440.png, /tmp/kos-governor-shop-dark-1440.png, /tmp/kos-governor-themes-dark-1440.png, /tmp/kos-governor-seals-dark-1440.png, /tmp/kos-governor-status-mobile-390.png, /tmp/kos-governor-history-mobile-390.png, /tmp/kos-planner-1440.png, /tmp/kos-planner-queue-1440.png, /tmp/kos-planner-980.png, /tmp/kos-compare-topics-1440.png, /tmp/kos-help-1440.png, /tmp/kos-backup-1440.png, /tmp/kos-anime-hero-980.png, /tmp/kos-home-restored-1440.png");
ws.close();

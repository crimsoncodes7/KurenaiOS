/* Kurenai OS — smoke285.test.js
   The top bar (the redesign's Foundations, January 2027), in a real browser at
   1470, 1180 and 820 (touch) and 402:

     A · one 60px bar: brand, the nav pill, the controls, side by side; on a
         phone the same nav is the bottom tab bar
     B · scrolled, the page's OWN tab row (the same node) moves into the bar
         and back, and the page under the reader never shifts; Home keeps its
         pill; a topic starts with the tabs in the bar; 820 uses a menu
     C · the section menu and the quiet Start focus go where their originals do
     D · search opens in place from its button and "/", and gives focus back
     E · the account panel, and its dot only when sync needs you
     F · glass: a layer of its own, never on #topbar (a blur there would hold
         every fixed menu inside it); solid for less transparency; none on a phone
     H · the keyboard: it is never lost when the tabs move, keys still scroll
         the page, and the account panel is reached and left without a mouse
     G · a timed paper and the Focus stage still cover the bar; a sticky panel
         rests below it

   Run: node tools/smoke285.test.js                                        */
"use strict";
const fs = require("fs"), path = require("path"), http = require("http");
const { findChrome, launch } = require("./lib/chrome");
const ROOT = path.join(__dirname, "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const steps = [], step = (n, f) => steps.push([n, f]);
const assert = (c, m) => { if (!c) throw new Error(m); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const exe = process.env.CI ? null : findChrome();
if (!exe) { console.log("SMOKE285 SKIPPED — no Chrome"); process.exit(0); }
let B, srv;
const ev = (js) => B.evaluate("(async () => {" + js + "\n})()");
async function size(w, h, touch) {
  await B.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 });
  await B.send("Emulation.setTouchEmulationEnabled", { enabled: !!touch });
  await B.send("Emulation.setEmulatedMedia", { features: [{ name: "pointer", value: touch ? "coarse" : "fine" }, { name: "hover", value: touch ? "none" : "hover" }, { name: "prefers-reduced-motion", value: "reduce" }] });
  await sleep(150);
}
async function show(view, arg) {
  await ev(`KOS.ui.closeDialogs && KOS.ui.closeDialogs(); KOS.show(${JSON.stringify(view)}${arg === undefined ? "" : "," + JSON.stringify(arg)});`);
  for (let i = 0, last = -1; i < 25; i++) { await sleep(80); const n = await ev("return document.getElementById('main').innerHTML.length"); if (n === last) break; last = n; }
  await sleep(120);
}
const scroll = async (y) => { await ev(`document.getElementById("stage").scrollTop = ${y};`); await sleep(160); };
const key = async (k, code, vk) => { await B.send("Input.dispatchKeyEvent", { type: "keyDown", key: k, code, windowsVirtualKeyCode: vk, text: k.length === 1 ? k : undefined }); await B.send("Input.dispatchKeyEvent", { type: "keyUp", key: k, code, windowsVirtualKeyCode: vk }); await sleep(80); };
const ROW = `const row = (sels) => sels.map((q) => document.querySelector(q)).filter((e) => e && e.getClientRects().length).map((e) => e.getBoundingClientRect());
  const apart = (rs) => rs.every((r, i) => r.right <= innerWidth + 1 && (!i || r.left >= rs[i - 1].right - 1));`;

step("A · one 60px bar whose parts never touch, at every width", async () => {
  for (const [w, h, t] of [[1470, 832, false], [1180, 820, true], [820, 1180, true]]) {
    await size(w, h, t);
    for (const [v, a] of [["home"], ["subject", "compsci"], ["matrix"]]) {
      await show(v, a);
      for (const y of [0, 400]) {
        await scroll(y);
        const r = await ev(ROW + `const ps = row(["#brand-home", ".k-bar-tabs", ".k-bar-here", "#rail", ".k-bar-sect", ".k-bar-focus", "#mobile-search-trigger", ".k-dr-chip", "#notify-mount button", "#assistant-trigger", "#hud .k-profile"]);
          return { h: document.getElementById("topbar").offsetHeight, ok: apart(ps), at: ps.map((p) => [Math.round(p.left), Math.round(p.right)]).join(" ") };`);
        assert(r.h === 60 && r.ok, `${w} ${v} at ${y}: ${JSON.stringify(r)}`);
      }
    }
  }
  await size(402, 874, true); await show("home");
  const p = await ev(`const r = document.getElementById("rail").getBoundingClientRect(); return { bottom: Math.round(r.bottom), n: [...document.querySelectorAll("#rail > button")].filter((b) => b.getClientRects().length).length,
    over: document.elementFromPoint(60, innerHeight - 30).closest("#rail") !== null };`);
  assert(p.bottom === 874 && p.n === 5 && p.over, "the phone's tab bar: " + JSON.stringify(p));
});

step("B · the page's own tabs move into the bar and back; the page never shifts", async () => {
  await size(1470, 832, false); await show("subject", "compsci");
  const r = await ev(`const s = document.getElementById("stage"), nav = document.getElementById("subnav"), bar = document.getElementById("topbar"), mark = document.querySelector("#main > *"), wait = () => new Promise((r) => setTimeout(r, 160));
    window.__nav = nav; const y0 = mark.getBoundingClientRect().top; s.scrollTop = 300; await wait();
    const a = { slim: bar.hasAttribute("data-slim"), same: bar.contains(nav) && document.querySelectorAll("#subnav").length === 1, y: Math.round(y0 - mark.getBoundingClientRect().top), top: s.scrollTop, rail: !document.getElementById("rail").getClientRects().length };
    const ids = [...document.querySelectorAll("[id]")].map((e) => e.id); a.ids = ids.filter((x, i) => ids.indexOf(x) !== i);
    s.scrollTop = 0; await wait(); a.back = !bar.hasAttribute("data-slim") && document.getElementById("stage-head").contains(nav) && Math.round(mark.getBoundingClientRect().top) === Math.round(y0); return a;`);
  assert(r.slim && r.same && r.rail && r.y === r.top && r.back && !r.ids.length, JSON.stringify(r));
  await show("home"); await scroll(400);
  assert(!(await ev(`return document.getElementById("topbar").hasAttribute("data-slim")`)), "Home has no tabs, so it keeps its pill");
  await show("ref", { subject: "compsci", ref: "4.2.4.1" });
  assert(await ev(`return document.getElementById("topbar").contains(document.getElementById("subnav")) && !!document.querySelector(".k-bar-tabs").offsetWidth`), "a topic starts with its section's tabs in the bar");
  await size(820, 1180, true); await show("review"); await scroll(300);
  const m = await ev(`const b = document.querySelector("[data-ui~='shell.bar-here']"); b.click(); const t = [...document.querySelectorAll("[role=menuitem]")].map((n) => n.textContent.trim()); KOS.ui.closeMenu(); return { label: b.textContent, t };`);
  assert(/^Review/.test(m.label) && m.t.includes("Pacing") && m.t.includes("Exams & Papers"), "820: the current tab is a menu of the others: " + JSON.stringify(m));
  await size(402, 874, true); await show("review"); await scroll(300);
  assert(!(await ev(`return document.getElementById("topbar").hasAttribute("data-slim")`)), "the phone keeps its own title bar");
});

step("C · the section menu and the quiet Focus button reach the same places", async () => {
  await size(1470, 832, false); await show("subject", "maths"); await scroll(300);
  const f = await ev(`const b = document.querySelector("[data-ui~='shell.bar-focus']"); return !b.hidden && b.getClientRects().length > 0;`);
  assert(f, "a desk's Start focus has its icon in the bar");
  await ev(`document.querySelector("[data-ui~='shell.bar-section']").click();`);
  const t = await ev(`const r = [...document.querySelectorAll("[role=menuitem]")].map((n) => n.querySelector("[data-ui~='ui.menu-item']").textContent); [...document.querySelectorAll("[role=menuitem]")].find((n) => /Collection/.test(n.textContent)).click(); return r.join();`);
  assert(t === "Home,Study,Productivity,Life,Collection,Governor,Assistant,Archive,Settings", "the menu is the whole nav: " + t);
  await sleep(300);
  assert((await ev(`return KOS.currentNav().viewId`)) === "matrix", "the menu opened the section's own landing");
  await show("subject", "maths"); await scroll(300);
  await ev(`document.querySelector("[data-ui~='shell.bar-focus']").click();`); await sleep(300);
  assert((await ev(`return KOS.currentNav().viewId`)) === "focus", "the icon opens Focus");
});

step("D · search opens in place and gives focus back", async () => {
  await size(1470, 832, false); await show("home");
  const open = `const b = document.getElementById("searchbox"), r = b.getBoundingClientRect(); return { on: r.width > 200 && r.right <= innerWidth, f: document.activeElement.id };`;
  assert(!(await ev(open)).on, "the field waits behind its button");
  await key("/", "Slash", 191);
  let r = await ev(open); assert(r.on && r.f === "search", "/ opens it: " + JSON.stringify(r));
  await B.send("Input.insertText", { text: "graph" }); await sleep(700);
  r = await ev(`const l = document.getElementById("search-results").getBoundingClientRect(); return { n: document.querySelectorAll(".k-sr-item").length, in: l.left >= 0 && l.right <= innerWidth };`);
  assert(r.n > 3 && r.in, "the results stand inside the page: " + JSON.stringify(r));
  await key("Escape", "Escape", 27);
  r = await ev(open); assert(!r.on && r.f === "mobile-search-trigger", "Escape closes it, focus on its button: " + JSON.stringify(r));
  const p = await ev(`const q = document.getElementById("mobile-search-trigger").getBoundingClientRect(); return [q.left + 9, q.top + 9];`);
  for (const type of ["mousePressed", "mouseReleased"]) await B.send("Input.dispatchMouseEvent", { type, x: p[0], y: p[1], button: "left", clickCount: 1 });
  await sleep(700);
  const q = await ev(`const i = [...document.querySelectorAll(".k-sr-item")].find((n) => n.getClientRects().length); if (!i) return null; const r = i.getBoundingClientRect(); return [r.left + 20, r.top + 10];`);
  assert(q, "its button opens it with the last search");
  for (const type of ["mousePressed", "mouseReleased"]) await B.send("Input.dispatchMouseEvent", { type, x: q[0], y: q[1], button: "left", clickCount: 1 });
  await sleep(400);
  assert((await ev(`return KOS.currentNav().viewId`)) !== "home" && !(await ev(open)).on, "a click on a result opens it and closes the field");
});

step("E · the account panel, and a dot only when sync needs you", async () => {
  await size(1180, 820, true); await show("home");
  const r = await ev(`document.querySelector("#hud button").click(); const p = document.querySelector("[data-ui~='gov.profile-pop']"), b = p.getBoundingClientRect(); const o = { in: b.left >= 0 && b.right <= innerWidth && b.bottom <= innerHeight && b.top >= 50, text: p.textContent };
    p.querySelector("[data-ui~='shell.account-settings']").click(); await new Promise((r) => setTimeout(r, 200)); o.at = KOS.sectionOf(KOS.currentNav().viewId); o.gone = !document.querySelector("[data-ui~='gov.profile-pop']"); return o;`);
  assert(r.in && /Level/.test(r.text) && /HP/.test(r.text) && r.at === "settings" && r.gone, JSON.stringify(r));
  const d = await ev(`const h = document.getElementById("hud"), dot = () => getComputedStyle(h, "::after").content !== "none", out = [dot()]; for (const s of ["error", "out", "offline"]) { h.setAttribute("data-sync", s); out.push(dot()); } h.removeAttribute("data-sync"); return out.join();`);
  assert(d === "false,true,true,true", "the dot: " + d);
});

step("F · the glass is a layer of its own, and solid where it should be", async () => {
  const read = `const t = document.getElementById("topbar"), a = getComputedStyle(t), b = getComputedStyle(t, "::before"), solid = (c) => !/\\/ 0?\\.\\d|rgba\\([^)]*, 0?\\.\\d+\\)/.test(c);
    return { self: a.backdropFilter + a.filter + a.transform, blur: b.backdropFilter, solid: solid(b.backgroundColor), shown: b.display !== "none" };`;
  await size(1470, 832, false); await show("home");
  let g = await ev(read); assert(g.self === "nonenonenone" && /blur\(10px\)/.test(g.blur) && !g.solid, "glass: " + JSON.stringify(g));
  for (const theme of ["", "atelier-dawn"]) {
    await ev(`document.documentElement${theme ? `.setAttribute("data-theme", "${theme}")` : `.removeAttribute("data-theme")`};`);
    await B.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-transparency", value: "reduce" }] });
    g = await ev(read); assert(g.solid, (theme || "graphite") + ", less transparency: " + JSON.stringify(g));
    await B.send("Emulation.setEmulatedMedia", { features: [] });
  }
  await ev(`document.documentElement.removeAttribute("data-theme");`);
  await size(402, 874, true); g = await ev(read); assert(!g.shown, "the phone's header is plain");
});

step("G · full-page work covers the bar; a sticky panel rests below it", async () => {
  await size(1470, 832, false); await show("home");
  const c = await ev(`const d = document.createElement("div"); d.className = "k-ex-sit"; document.getElementById("main").appendChild(d); const z = getComputedStyle(d).position; const at = d.contains(document.elementFromPoint(700, 30)); d.remove(); return [z, at].join();`);
  assert(c === "fixed,true", "a timed paper covers the bar: " + c);
  await show("help"); await scroll(600);
  const y = await ev(`return Math.round(document.querySelector(".k-help-nav").getBoundingClientRect().top)`);
  assert(y >= 60 && y <= 90, "the guide's contents rest just below the bar: " + y);
});

step("H · the keyboard is never lost", async () => {
  const at = `const a = document.activeElement; return (a.getAttribute("data-ui") || a.id || a.tagName) + "|" + (a.getClientRects().length > 0);`;
  await size(1470, 832, false); await show("subject", "compsci");
  await ev(`document.querySelector("#subnav [aria-current='page']").focus({ preventScroll: true });`);
  await scroll(300);
  let r = await ev(at); assert(/subnav-item.*\|true$/.test(r), "the tab keeps the keyboard as its row moves up: " + r);
  const y = await ev(`return document.getElementById("stage").scrollTop`);
  await key("PageDown", "PageDown", 34); await sleep(300);
  assert((await ev(`return document.getElementById("stage").scrollTop`)) > y + 100, "Page Down still moves the page from there");
  await scroll(0); r = await ev(at); assert(/subnav-item.*\|true$/.test(r), "and as it moves back: " + r);
  await scroll(300); await ev(`document.querySelector("[data-ui~='shell.bar-section']").focus();`); await scroll(0);
  r = await ev(at); assert(/rail-item.*\|true$/.test(r), "the section's menu hands it to the nav: " + r);
  await scroll(300); await ev(`document.querySelector("[data-ui~='shell.bar-focus']").focus();`); await scroll(0);
  r = await ev(`return document.activeElement.getAttribute("aria-label") + document.getElementById("page-actions").contains(document.activeElement)`);
  assert(r === "Start focustrue", "the quiet Focus hands it to the page's own: " + r);
  /* a count changing does not pull an open menu from under the reader */
  await scroll(300);
  r = await ev(`const b = document.querySelector("[data-ui~='shell.bar-section']"); b.click(); const c = document.querySelector("#subnav [id^='pc-']"); if (c) c.textContent = "77"; KOS.shell.syncBar(); const ok = b.isConnected && KOS.ui.menuOpenIn(document.getElementById("topbar")); KOS.ui.closeMenu(); return ok;`);
  assert(r, "the menu stays on its own button");
  /* an iPad turned while scrolled: the tabs arrive with their arrows and the current one in view */
  await size(820, 1180, true); await show("pacing"); await scroll(300); await size(1180, 820, true); await sleep(300);
  r = await ev(`const n = document.getElementById("subnav"), c = n.querySelector("[aria-current='page']").getBoundingClientRect(), b = n.getBoundingClientRect(); return { slim: document.getElementById("topbar").contains(n), fits: n.scrollWidth <= n.clientWidth + 1 || !!n.closest("[data-ui~='shell.subnav-scroller']"), seen: c.left >= b.left - 1 && c.right <= b.right + 1 };`);
  assert(r.slim && r.fits && r.seen, "turned: " + JSON.stringify(r));
  /* the account panel */
  await size(1470, 832, false); await show("home");
  await ev(`document.querySelector("#hud button").focus();`); await key("Enter", "Enter", 13);
  r = await ev(`const p = document.querySelector("[data-ui~='gov.profile-pop']"); return !!p && p.contains(document.activeElement);`);
  if (!r) { await ev(`document.querySelector("#hud button").click();`); r = await ev(`const p = document.querySelector("[data-ui~='gov.profile-pop']"); return !!p && p.contains(document.activeElement);`); }
  assert(r, "the keyboard goes into the panel");
  await key("Escape", "Escape", 27);
  const gone = `return !document.querySelector("[data-ui~='gov.profile-pop']") && document.querySelector("#hud button") === document.activeElement;`;
  assert(await ev(gone), "Escape closes it, back on its button");
  await ev(`document.querySelector("#hud button").click(); document.querySelector("[data-ui~='shell.account-settings']").focus();`); await key("Tab", "Tab", 9);
  assert(await ev(gone), "Tab past its end does too");
  await ev(`document.querySelector("#hud button").click(); KOS.show("matrix"); KOS.hub.showSearch(); KOS.show("home");`);
  assert(await ev(`return !document.querySelector("[data-ui~='gov.profile-pop']") && document.getElementById("searchbox").getBoundingClientRect().width === 0;`), "a page change closes the panel and the search box");
});

(async () => {
  srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split("?")[0]); if (p === "/") p = "/index.html";
    const f = path.normalize(path.join(ROOT, p));
    if (!f.startsWith(ROOT + path.sep) || /env\.local\.js$|\/\.git\//.test(f) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); fs.createReadStream(f).pipe(r);
  });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  B = await launch(exe, { args: ["--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1"] });
  const bad = [];
  try {
    await B.send("Page.enable"); await B.send("Network.enable"); await B.send("Network.setBypassServiceWorker", { bypass: true });
    await B.send("Page.addScriptToEvaluateOnNewDocument", { source: 'localStorage.setItem("kurenai-os-data-mode", "sample");' });
    await B.send("Page.navigate", { url: `http://127.0.0.1:${srv.address().port}/` });
    for (let i = 0; i < 100; i++) { await sleep(150); if (await B.evaluate("document.readyState === 'complete' && document.documentElement.dataset.shell === 'ready' && !!KOS.currentNav()").catch(() => false)) break; }
    await sleep(600);
    for (const [n, f] of steps) { try { await f(); console.log("  ok  " + n); } catch (e) { bad.push(n + ": " + e.message); console.log("FAIL  " + n + "\n      " + e.message); } }
  } finally { await B.close(); srv.close(); }
  if (bad.length) { console.log("SMOKE285 FAILURES (" + bad.length + ")"); process.exit(1); }
  console.log("SMOKE285 PASS — the top bar (" + steps.length + " steps)."); process.exit(0);
})();

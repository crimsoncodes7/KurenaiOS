/* Kurenai OS — smoke249.test.js
   A closed dialog gives focus back to what opened it, in every browser
   (Phase 5; invariant 49).

   Safari does not focus a button that is clicked: focus stays on the page,
   or moves to the nearest focusable box around it. openDialog read only
   document.activeElement, so on a Mac, iPad or iPhone a dialog opened by a
   click gave focus back to the page and the keyboard and VoiceOver lost
   their place. A dialog opened from a ▾ menu lost it in every browser (the
   chosen item is gone by then).

     A · jsdom, where click() moves no focus, exactly as Safari: the opener,
         a focusable box around it, a nested dialog, an opener that has gone,
         returnFocus, and a dialog opened by a key.
     B · a ▾ menu's item opens a dialog: focus goes back to the ▾ button.
     C · Chrome with Safari's rule put in its place (focus on press goes to the
         nearest focusable box, never the button), and Chrome as it is, on
         the app's own dialogs with real clicks.
     D · invariant 49a, with real keys: a form that was typed in asks before
         Escape, the backdrop or a navigation throws it away; one that was
         not typed in, a saved one and Cancel never ask.

   Chrome is not Safari: C tests the rule, not the browser.
   Run: node tools/smoke249.test.js */
"use strict";
const fs = require("fs"), path = require("path"), http = require("http");
const { boot, ROOT } = require("./lib/app-harness");
const { findChrome, launch } = require("./lib/chrome");
const CHROME = process.env.CI ? null : findChrome();

const steps = [];
function step(name, fn, browser) { steps.push([name, fn, browser]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (a !== b) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let app, K, d, host;
const at = () => { const a = d.activeElement; return a ? a.id || a.tagName : null; };
function dialog(opts, inner) {
  const o = d.createElement("div");
  o.innerHTML = '<div data-dialog-box><h2>A dialog</h2><button id="' + (inner || "in") + '">Inside</button></div>';
  return K.ui.openDialog(o, opts);
}
step("boot", async () => {
  app = await boot(); K = app.KOS; d = app.document;
  await app.settle();
  host = d.createElement("div");
  host.innerHTML = '<button id="one">One</button><div id="box" tabindex="-1"><button id="two"><span id="mark">Two</span></button></div><button id="three">Three</button>';
  d.body.appendChild(host);
});

step("A · a click that moved no focus still names the opener", () => {
  const $ = (id) => d.getElementById(id);
  let open = null;
  ["one", "two", "three"].forEach((id) => $(id).addEventListener("click", () => { open = dialog(); }));
  d.activeElement.blur(); $("one").click();
  eq(at(), "in", "focus goes into the dialog"); open.remove();
  eq(at(), "one", "and back to the button, not the page");
  /* the click lands on a mark in the button; Safari focuses the box around */
  $("box").focus(); $("mark").click(); open.remove();
  eq(at(), "two", "the button inside the focused box");
  /* a dialog opened from a dialog: each goes back to its own opener */
  d.activeElement.blur(); $("one").click();
  const first = open; $("in").addEventListener("click", () => { open = dialog({}, "in2"); });
  first.querySelector("[data-dialog-box]").focus(); $("in").click(); open.remove();
  eq(at(), "in", "the second closes to the first's button"); first.remove();
  eq(at(), "one", "the first to the page's");
  /* real focus elsewhere wins: the last click is not what opened this one */
  d.activeElement.blur(); $("one").click(); open.remove(); $("three").focus();
  dialog().remove(); eq(at(), "three", "focus on another control is that control's");
  /* the keyboard forgets the click */
  d.activeElement.blur(); $("one").click(); open.remove(); d.activeElement.blur();
  d.dispatchEvent(new app.window.KeyboardEvent("keydown", { key: "F2", bubbles: true }));
  dialog().remove(); eq(at(), "BODY", "a shortcut's dialog does not go back to an old click");
  /* an opener that has gone */
  d.activeElement.blur(); $("three").click(); $("three").remove(); open.remove();
  eq(at(), "BODY", "a removed opener is not focused, and nothing throws");
  dialog({ returnFocus: $("two") }).remove(); eq(at(), "two", "returnFocus says where");
  eq(app.errors.length, 0, "no errors");
});

step("B · a dialog from a ▾ menu goes back to the ▾ button", () => {
  let open = null;
  const btn = K.ui.menu({ label: "More", items: [{ label: "Rename", onSelect: () => { open = dialog(); } }] });
  btn.id = "more"; host.appendChild(btn);
  btn.click(); d.querySelector("[role=menuitem]").click();
  assert(open && !d.querySelector("[role=menu]"), "the menu closed and the dialog opened");
  open.remove(); eq(at(), "more", "focus is on the menu's button");
});

/* ---- Chrome ---- */
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };
const SAFARI = `addEventListener("mousedown", (e) => {
  const c = e.target.closest && e.target.closest("button, a[href], summary"); if (!c) return;
  e.preventDefault(); let n = c.parentElement; while (n && n.tabIndex < 0 && !n.hasAttribute("tabindex")) n = n.parentElement;
  if (n) n.focus({ preventScroll: true }); else if (document.activeElement) document.activeElement.blur(); }, true);`;
async function run(safari) {
  const srv = http.createServer((q, r) => {
    const f = path.normalize(path.join(ROOT, q.url.split("?")[0] === "/" ? "index.html" : decodeURIComponent(q.url.split("?")[0])));
    if (!f.startsWith(ROOT) || /env\.local|\.git\//.test(f) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
  });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const B = await launch(CHROME);
  try {
    await B.send("Page.enable"); await B.send("Network.enable");
    await B.send("Network.setBypassServiceWorker", { bypass: true });
    await B.send("Emulation.setDeviceMetricsOverride", { width: 1180, height: 820, deviceScaleFactor: 1, mobile: false });
    await B.send("Page.addScriptToEvaluateOnNewDocument", { source: 'localStorage.setItem("kurenai-os-data-mode", "sample");' + (safari ? SAFARI : "") });
    await B.send("Page.navigate", { url: "http://127.0.0.1:" + srv.address().port + "/" });
    for (let i = 0; i < 100; i++) { await sleep(100); if (await B.evaluate("document.readyState === 'complete' && !!(window.KOS && KOS.show && KOS.store.state.ui.sampleSeeded)").catch(() => 0)) break; }
    const press = async (sel) => {
      const p = await B.evaluate(`(async () => { for (let i = 0; i < 60; i++) { const n = [...document.querySelectorAll(${JSON.stringify(sel)})].find((x) => x.getClientRects().length); if (n) { n.scrollIntoView({ block: "center" }); await new Promise((r) => setTimeout(r, 120)); const b = n.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; } await new Promise((r) => setTimeout(r, 100)); } return null; })()`);
      assert(p, "found " + sel + " on " + (await B.evaluate("location.hash + ' ' + document.querySelector('#main').textContent.slice(0, 80)")));
      for (const type of ["mousePressed", "mouseReleased"]) await B.send("Input.dispatchMouseEvent", { type, x: p[0], y: p[1], button: "left", clickCount: 1 });
      await sleep(250);
    };
    /* [the page, its opener] */
    for (const [view, sel] of [["calendar", "#main button.k-btn--primary"], ["data", "#main [aria-label='Reset everything'] [data-intent~='danger']"], ["goals", "#main [data-ui~='goal.new-tile'] button"]]) {
      await B.evaluate(`KOS.show(${JSON.stringify(view)})`); await sleep(500);
      await press(sel);
      assert(await B.evaluate("!!KOS.ui.topDialog()"), view + ": the click opened a dialog");
      assert(await B.evaluate("KOS.ui.topDialog().contains(document.activeElement)"), view + ": focus is in it");
      await B.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }); await sleep(250);
      assert(!(await B.evaluate("!!KOS.ui.topDialog()")), view + ": Escape closed it");
      assert(await B.evaluate(`document.activeElement.matches(${JSON.stringify(sel)})`), view + ": focus is back on its opener, not " + (await B.evaluate("document.activeElement.tagName + '.' + document.activeElement.className")));
    }
    /* D: typed work (issues 584 and 709) */
    const key = async (k, code) => { await B.send("Input.dispatchKeyEvent", { type: "keyDown", key: k, code: k, windowsVirtualKeyCode: code }); await B.send("Input.dispatchKeyEvent", { type: "keyUp", key: k, code: k, windowsVirtualKeyCode: code }); await sleep(250); };
    const top = () => B.evaluate("(KOS.ui.topDialog() && KOS.ui.topDialog().textContent || '').slice(0, 60)");
    const dialogs = () => B.evaluate("document.querySelectorAll('[data-ui~=\"ui.dialog-overlay\"]').length");
    const button = async (name) => { const n = await B.evaluate(`(() => { const b = [...KOS.ui.topDialog().querySelectorAll("button")].find((x) => x.textContent.trim() === ${JSON.stringify(name)}); if (b) b.setAttribute("data-press", "1"); return !!b; })()`); assert(n, "a " + name + " button"); await press("[data-press]"); };
    const open = async () => { await B.evaluate("KOS.show('calendar')"); await sleep(400); await press("#main button.k-btn--primary"); };
    const title = "KOS.ui.topDialog().querySelector('input[type=text], input:not([type])')";
    const typed = async () => { await B.evaluate(title + ".focus()"); await B.send("Input.insertText", { text: "Open evening" }); };
    await open(); await typed();
    await key("Escape", 27);
    assert(/Discard what you typed/.test(await top()), "Escape asks: " + (await top()));
    await key("Escape", 27);
    assert((await dialogs()) === 1 && (await B.evaluate(title + ".value")) === "Open evening", "Escape on the question keeps the form and its words");
    await B.evaluate("KOS.show('home')"); await sleep(300);
    assert(/Discard what you typed/.test(await top()) && (await B.evaluate("location.hash")) !== "#/home", "a navigation asks and has not moved");
    await button("Keep editing");
    assert((await dialogs()) === 1 && (await B.evaluate(title + ".value")) === "Open evening", "Keep editing keeps it");
    await B.evaluate("history.back()"); await sleep(400);
    assert(/Discard what you typed/.test(await top()), "Back asks");
    await button("Keep editing");
    for (const type of ["mousePressed", "mouseReleased"]) await B.send("Input.dispatchMouseEvent", { type, x: 4, y: 400, button: "left", clickCount: 1 });
    await sleep(250);
    assert((await dialogs()) >= 1, "a tap on the backdrop does not lose it");
    if ((await dialogs()) === 2) await button("Keep editing");
    await B.evaluate("KOS.show('home')"); await sleep(300); await button("Discard"); await sleep(300);
    assert((await dialogs()) === 0 && /home/.test(await B.evaluate("location.hash")), "Discard goes where it was asked to: " + (await B.evaluate("location.hash")));
    await open(); await typed(); await button("Cancel");
    assert((await dialogs()) === 0, "Cancel is a decision: it closes");
    await open(); await typed(); await B.send("Input.dispatchKeyEvent", { type: "keyDown", key: "a", code: "KeyA", commands: ["selectAll"] }); await B.evaluate(title + ".value = ''"); await key("Escape", 27);
    assert((await dialogs()) === 0, "typing taken back is not work: Escape closes");
  } finally { await B.close(); srv.close(); }
}
step("C · real clicks on the app's own dialogs, under Safari's rule and Chrome's", async () => {
  const r = await Promise.allSettled([run(true), run(false)]);
  r.forEach((x, i) => { if (x.status === "rejected") throw new Error((i ? "Chrome: " : "Safari's rule: ") + x.reason.message); });
}, true);

(async () => {
  let failed = 0;
  for (const [name, fn, browser] of steps) {
    if (browser && !CHROME) { console.log("  skip " + name + " (no Chrome)"); continue; }
    try { await fn(); console.log("  ok   " + name); } catch (e) { failed++; console.log("  FAIL " + name + "\n       " + (e && e.stack || e)); }
  }
  console.log(failed ? "\nsmoke249: " + failed + " failed" : "\nsmoke249: all " + steps.length + " passed");
  process.exit(failed ? 1 : 0);
})();

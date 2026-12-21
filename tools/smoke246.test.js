/* Kurenai OS — smoke246.test.js
   The four Phase 3 tails left for Claude after Neon's Waves 3–13
   (docs/qol/neon/W3_W9_PLAN.md), released in kos-qol-19.

     A · AX-14   the phone section strip's arrows scroll by
                 KOS.ui.scrollBehavior(): instant under reduced motion; no
                 literal "smooth" is left outside ui.js.
     B · SC-39   a locked lab's Unlock dialog and the profile card write gold
                 through KOS.ui.gold (◆); no ◈ is left in governor.js.
     C · AX-41   the picture drawer's Rotate thumbnails are a list of
                 pictures, the current one aria-current, with no button; One
                 picture keeps its toggle buttons and still saves the pick.
     D · AX-09   the timer alert for a hidden page (the part that works on
                 iPhone and iPad) stays; navigator.vibrate is deferred, and
                 docs/qol/PLAN.md says so.

   Run: node tools/smoke246.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const { boot, ROOT } = require("./lib/app-harness");

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

let app, W, K, D;
const q = (s, r) => (r || D).querySelector(s);
const qa = (s, r) => [...(r || D).querySelectorAll(s)];

step("boot", async () => {
  app = await boot({});
  W = app.window; K = app.KOS; D = app.document;
  eq(app.errors, [], "boot errors");
});

step("A · AX-14: no literal smooth scrolling outside the shared helper", async () => {
  const bad = [];
  (function walk(d) {
    for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) {
      const f = d + "/" + e.name;
      if (e.isDirectory()) { if (f !== "js/data" && f !== "js/vendor") walk(f); }
      else if (/\.js$/.test(f) && /behavior\s*:\s*["']smooth["']/.test(read(f))) bad.push(f);
    }
  })("js");
  eq(bad, [], "AX-14: literal behavior: \"smooth\"");
  assert(/subnav\.scrollBy\(\{[^}]*behavior: KOS\.ui\.scrollBehavior\(\) \}\)/.test(read("js/modules/mobile-shell.js")), "the strip's arrows ask the helper");
});

step("B · SC-39: one gold glyph in the lock dialog and the profile card", async () => {
  assert(!/◈/.test(read("js/core/governor.js")), "no ◈ in governor.js");
  K.store.state.governor.gold = 99999;
  const meters = K.governor.profileCard({}).querySelector(".k-pc-meters");
  assert(meters && /\u25C6 [\d,]+/.test(meters.textContent), "the profile card's gold reads \u25C6 n: " + (meters && meters.textContent));
  K.show("trace");
  await app.settle();
  const un = q("[data-ui~='gov.lock-unlock']");
  assert(un, "a locked lab offers Unlock");
  un.click();
  await app.settle();
  const dlg = qa("[data-ui~='ui.dialog-overlay'], .k-dialog-overlay").pop();
  assert(dlg && (dlg.textContent.match(/\u25C6 [\d,]+/g) || []).length === 3 && !/◈/.test(dlg.textContent), "price, balance after and the button all read \u25C6: " + (dlg && dlg.textContent));
  dlg.close ? dlg.close() : dlg.remove();
  await app.settle();
});

step("C · AX-41: Rotate shows pictures, One picture picks them", async () => {
  const st = K.store.state;
  st.artSlots = { home: { mode: "rotate", by: "time", period: "season" } };
  K.artSlot.open("home");
  await app.settle();
  let box = q("[data-ui~='art.drawer']");
  let list = q(".k-art-thumbs", box);
  assert(list && list.getAttribute("role") === "list", "Rotate's pictures are a list");
  const items = qa(".k-art-thumb", list);
  assert(items.length > 1, "it lists the pictures (" + items.length + ")");
  assert(items.every((x) => x.tagName === "DIV" && x.getAttribute("role") === "listitem" && !x.hasAttribute("aria-pressed") && !x.hasAttribute("type") && x.textContent.trim()), "no button that does nothing");
  eq(items.filter((x) => x.getAttribute("aria-current") === "true").length, 1, "the picture showing now is marked");
  const before = JSON.stringify(st.artSlots);
  items[0].click();
  eq(JSON.stringify(st.artSlots), before, "a click on one changes nothing");

  qa(".k-seg-item", box).find((b) => b.textContent === "One picture").click();
  await app.settle();
  box = q("[data-ui~='art.drawer']");
  const btns = qa(".k-art-thumb", box);
  assert(btns.length > 1 && btns.every((b) => b.tagName === "BUTTON" && b.type === "button" && /^(true|false)$/.test(b.getAttribute("aria-pressed")) && !b.hasAttribute("role") && !b.hasAttribute("aria-current")), "One picture keeps its toggle buttons");
  const other = btns.find((b) => b.getAttribute("aria-pressed") === "false");
  const name = other.textContent;
  other.click();
  await app.settle();
  const on = qa(".k-art-thumb[aria-pressed='true']", q("[data-ui~='art.drawer']"));
  eq(on.map((b) => b.textContent), [name], "picking one saves it");
  assert(/\.k-art-thumb:is\(\[aria-pressed="true"\], \[aria-current="true"\]\) > img/.test(read("css/components.css")), "the current picture keeps its ring in both modes");
});

step("D · AX-09: the timer alert stays; vibration is recorded as deferred", async () => {
  assert(/function bgNotify\(/.test(read("js/modules/focus.js")) && /showNotification\(title/.test(read("js/modules/focus.js")), "Focus alerts through the device while the page is hidden");
  assert(/AX-09[^\n]*Phase 5/.test(read("docs/qol/PLAN.md")), "PLAN.md places AX-09's vibration in Phase 5");
  eq(app.errors, [], "no page errors across smoke246");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); }
    catch (err) { failed++; console.error("  FAIL " + name + "\n       " + (err && err.stack || err)); }
  }
  if (failed) { console.error("\nsmoke246: " + failed + " failed"); process.exit(1); }
  console.log("\nsmoke246: all " + steps.length + " passed");
  process.exit(0);
})();

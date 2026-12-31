/* Kurenai OS — smoke29.test.js
   Category 6.1 assistant UI/UX acceptance gate.

   Covers the redesigned presentation without weakening Category 6 contracts:
   one controller across drawer/page, safe Markdown/LaTeX rendering, canonical
   confirmations, human activity copy, theme inheritance, focus containment,
   clean production assets, and the Phase E–F regression guardrails. */

const { JSDOM } = require("jsdom");
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const dom = new JSDOM(html, { url: "http://localhost/index.html", runScripts: "outside-only", pretendToBeVisual: true });
const { window } = dom;
const doc = window.document;
const loadErrors = [];
window.addEventListener("error", e => loadErrors.push(e.message));
const noop = () => {};
const ctxStub = new Proxy({}, { get: (t, k) => k === "measureText" ? () => ({ width: 10 }) : noop, set: () => true });
window.HTMLCanvasElement.prototype.getContext = () => ctxStub;
window.requestAnimationFrame = cb => setTimeout(cb, 0);
window.confirm = () => true;
window.__kosAutoConfirm = true;
window.fetch = () => Promise.resolve({ ok: true, status: 200, headers: { get: () => null }, json: () => Promise.resolve({}), text: () => Promise.resolve("") });

const { indexedDB, IDBKeyRange } = require("fake-indexeddb");
const { readCss, pending } = require("./lib/css");
window.indexedDB = indexedDB;
window.IDBKeyRange = IDBKeyRange;

for (const match of html.matchAll(/<script src="([^"]+)"><\/script>/g)) {
  try { window.eval(fs.readFileSync(path.join(ROOT, match[1]), "utf8")); }
  catch (e) { loadErrors.push(`LOAD FAIL ${match[1]}: ${e.message}`); }
}

const KOS = window.KOS;
if (KOS.autosync) KOS.autosync.stop();
if (KOS.cloudsync) KOS.cloudsync.stop();
const A = KOS.assistant;
const ORCH = KOS.ai.orchestrator;
const tick = ms => new Promise(resolve => setTimeout(resolve, ms || 0));
const read = name => fs.readFileSync(path.join(ROOT, name), "utf8");
function assert(condition, message) { if (!condition) throw new Error(message); }

const steps = [];
function step(name, fn) { steps.push([name, fn]); }

step("one shared controller drives drawer and page", async () => {
  assert(loadErrors.length === 0, "load errors: " + loadErrors.join(" | "));
  const shared = A.state();
  const trigger = doc.getElementById("assistant-trigger");
  trigger.focus();
  A.open();
  const drawer = doc.querySelector("[data-ui~='asst.drawer']");
  assert(drawer && drawer.getAttribute("aria-modal") === "true", "drawer must be a modal dialog");
  const input = drawer.querySelector("[data-ui~='asst.composer']");
  input.value = "shared draft";
  input.dispatchEvent(new window.Event("input", { bubbles: true }));
  /* issue 585: the panel never stays over the next page */
  KOS.rerender();
  assert(doc.querySelector("[data-ui~='asst.drawer']"), "a redraw of the same page keeps it");
  KOS.show("reminders");
  assert(!doc.querySelector("[data-ui~='asst.drawer']") && !doc.querySelector("[data-ui~='asst.drawer-scrim']") && !doc.documentElement.hasAttribute("data-assistant-drawer"),
    "the panel must close with the page it was opened on");
  KOS.show("assistant", { tab: "chat" });
  await tick(20);
  assert(A.state() === shared, "page must not create a second controller");
  assert(doc.querySelector("[data-ui~='asst.page'] [data-ui~='asst.composer']").value === "shared draft", "draft must move across surfaces");
  assert(doc.querySelectorAll("[data-ui~='asst.nav'] [data-ui~='ui.tab']").length === 7, "seven compatible destinations expected (Scheduled joined, 12 October 2026)");
  A.close();
});

step("provider text stays inert and visually belongs to Kurenai", async () => {
  const originalSend = ORCH.send;
  const payload = `<img id="smoke29-x" src=x onerror="window.pwned=1">Safe text`;
  ORCH.send = function (request, callbacks) {
    setTimeout(() => { callbacks.onText({ text: payload }); callbacks.onDone({ status: "complete" }); }, 0);
    return "smoke29-safe";
  };
  A.newConversation();
  A.submit("render safely");
  await tick(30);
  assert(!doc.getElementById("smoke29-x") && !window.pwned, "provider HTML must never execute");
  const bubble = [...doc.querySelectorAll("[data-ui~='asst.assistant'] [data-ui~='asst.bubble']")].pop();
  assert(bubble && bubble.textContent === payload, "provider output must render through textContent");
  assert(bubble.closest("[data-ui~='asst.assistant']").querySelector("[data-ui~='asst.message-mark']"), "assistant hierarchy needs a bloom identity mark");
  ORCH.send = originalSend;
});

step("substantive replies reveal incrementally and stop completes received text", async () => {
  const originalSend = ORCH.send;
  const payload = ("Kurenai streams a readable response one phrase at a time. ").repeat(8);
  ORCH.send = function (request, callbacks) {
    setTimeout(() => { callbacks.onText({ text: payload }); callbacks.onDone({ status: "complete" }); }, 0);
    return "smoke29-stream";
  };
  A.newConversation();
  A.submit("show streaming");
  await tick(55);
  const partial = [...doc.querySelectorAll("[data-ui~='asst.assistant'] [data-ui~='asst.bubble']")].pop();
  assert(partial && partial.textContent.length > 0 && partial.textContent.length < payload.length,
    "long provider text should be visibly partial while streaming");
  assert(partial.closest("[data-ui~='asst.assistant']").matches('[data-state~="is-streaming"]') && partial.querySelector("[data-ui~='asst.stream-caret']"),
    "streaming reply needs a quiet visual caret");
  A.cancel();
  await tick(20);
  const complete = [...doc.querySelectorAll("[data-ui~='asst.assistant'] [data-ui~='asst.bubble']")].pop();
  assert(complete.textContent === payload.trim() && !A.state().streaming, "stop should reveal the received text and clear streaming state");
  ORCH.send = originalSend;
});

step("assistant Markdown, tables and maths render cleanly without widening trust", () => {
  const katexCalls = [];
  window.katex = { render(expression, node, options) {
    katexCalls.push({ expression, options });
    node.textContent = "";
    node.appendChild(doc.createElement("span")).className = "katex";
  } };
  const rich = A.renderMarkdown([
    "# Radians at a glance",
    "",
    "Use **radians** for *clean* formulae and `Math.PI` in code.",
    "",
    "- Arc length is $s = r\\theta$",
    "- Sector area is $A = \\frac{1}{2}r^2\\theta$",
    "",
    "| Feature | Formula |",
    "| :--- | ---: |",
    "| Arc length | $r\\theta$ |",
    "",
    "> **Remember:** convert degrees first.",
    "",
    "```js",
    "const angle = Math.sin(Math.PI / 2);",
    "```",
    "",
    "[Safe source](https://example.com) [Unsafe](javascript:alert(1)) ![Remote](https://example.com/a.png)",
    "<script>window.__mdPwned = true</script>",
    "",
    "$$\\pi \\text{ radians} = 180^\\circ$$"
  ].join("\n"));
  doc.body.appendChild(rich);
  assert(rich.matches('[data-ui~="asst.richtext"]') && rich.querySelector("h2"), "Markdown heading should become semantic DOM");
  assert(rich.querySelector("strong") && rich.querySelector("em") && rich.querySelector("ul"), "inline emphasis and lists should render");
  assert(rich.querySelector("[data-ui~='asst.table'] table thead") && rich.querySelector("tbody td"), "GFM table should render in a scroll wrapper");
  assert(rich.querySelector("blockquote") && rich.querySelector("[data-ui~='asst.code'] pre code").textContent.includes("Math.PI"), "quotes and fenced code should render");
  assert(rich.querySelector("[data-ui~='code.token'][data-kind='keyword']") && rich.querySelector("[data-ui~='code.token'][data-kind='function']"), "fenced code should distinguish syntax roles");
  assert(rich.querySelector('a[href^="https://example.com"]'), "safe web links should be clickable");
  assert(![...rich.querySelectorAll("a")].some(a => /^javascript:/i.test(a.getAttribute("href") || "")), "unsafe URL protocols must never become links");
  assert(rich.querySelectorAll("img").length === 0, "provider Markdown must not fetch remote images");
  assert(rich.textContent.includes("<script>") && window.__mdPwned === undefined, "raw HTML must stay inert text");
  assert(katexCalls.length >= 4 && katexCalls.every(call => call.options.trust === false && call.options.throwOnError === false),
    "all maths must pass through non-trusting KaTeX options");
  assert(rich.querySelector("[data-ui~='asst.math-display'][data-state~='is-rendered'] .katex"), "display maths should render through KaTeX");
  rich.remove();
  delete window.katex;
  const malformed = A.renderMarkdown("Before\n\n$$unclosed\n\nAfter");
  assert(malformed.textContent.includes("$$unclosed") && malformed.textContent.includes("After"), "malformed maths must remain readable without swallowing later prose");
});

/* Graphite review A: providers (Gemini in particular) write nested lists,
   blank-line-separated ("loose") numbered steps, code indented under an
   item and deliberate single line breaks. */
step("provider-style lists nest, keep their numbering and hold indented code", () => {
  const rich = A.renderMarkdown([
    "1. **Push**",
    "",
    "   Put the item on top.",
    "",
    "   ```python",
    "   stack.append(x)",
    "   ```",
    "",
    "2. **Pop**",
    "    *   removes the top",
    "    *   raises when empty",
    "",
    "3. Peek",
    "",
    "Line one",
    "Line two"
  ].join("\n"));
  doc.body.appendChild(rich);
  const ols = rich.querySelectorAll(":scope > ol");
  assert(ols.length === 1, "a loose numbered list stayed one list: " + ols.length);
  assert(ols[0].children.length === 3, "three steps: " + ols[0].children.length);
  const code = ols[0].children[0].querySelector("[data-ui~='asst.code'] pre code");
  assert(code && code.textContent === "stack.append(x)", "indented fence renders inside the item, dedented");
  const nested = ols[0].children[1].querySelector("ul");
  assert(nested && nested.children.length === 2, "the nested bullets are a nested list");
  const p = [...rich.querySelectorAll(":scope > p")].pop();
  assert(p && p.querySelector("br"), "a single newline is a line break");
  rich.remove();
});

/* Gemini 3.x prose outside code ticks (12 October 2026): identifiers with
   underscores and spaced arithmetic are not emphasis, and the <br> it puts
   in table cells is a line break — still the only tag that is not text */
step("names, arithmetic and <br> in provider prose render as written", () => {
  const html = src => A.renderMarkdown(src).innerHTML;
  assert(!/<em>/.test(html("Use user_id and user_name as keys.")), "an underscore inside a word is not emphasis");
  assert(!/<em>/.test(html("snake_case_name stays")), "snake_case stays one word");
  assert(!/<em>/.test(html("Compute 2 * 3 * 4 here.")), "spaced asterisks are arithmetic");
  assert(/<em>z<\/em>/.test(html("x * y and *z*")), "real emphasis beside arithmetic still renders");
  assert(/<strong>bold<\/strong> and <em>italic<\/em>/.test(html("**bold** and _italic_ word")), "ordinary emphasis is unchanged");
  const cell = A.renderMarkdown("| Term | Meaning |\n| --- | --- |\n| Stack | LIFO<br>push/pop |").querySelector("tbody td:last-child");
  assert(cell && cell.querySelector("br") && !/&lt;br/.test(cell.innerHTML), "<br> in a table cell is a line break");
  assert(/&lt;b&gt;/.test(html("<b>not bold</b>")), "any other tag stays inert text");
});

step("tool activity leads with human copy and keeps the id secondary", async () => {
  const originalSend = ORCH.send;
  ORCH.send = function (request, callbacks) {
    setTimeout(() => {
      callbacks.onToolStart({ tool: "study_list_subjects", args: {} });
      callbacks.onToolResult({ tool: "study_list_subjects", ok: true });
      callbacks.onText({ text: "Here are your subjects." });
      callbacks.onDone({ status: "complete" });
    }, 0);
    return "smoke29-tool";
  };
  A.submit("show my subjects");
  await tick(30);
  KOS.show("assistant", { tab: "chat" });
  await tick(20);
  const tool = [...doc.querySelectorAll("[data-ui~='asst.tool']")].pop();
  assert(tool && /Reading your subjects/.test(tool.textContent), "primary activity copy must be human-readable");
  assert(tool.querySelector("[data-ui~='asst.technical-id']").textContent === "study_list_subjects", "raw id should remain secondary for diagnosis");
  assert(A.toolActivity("study_list_subjects") === "Reading your subjects", "display-label API drifted");
  ORCH.send = originalSend;
});

step("the exact canonical confirmation object is reviewed and confirmed", async () => {
  const originalSend = ORCH.send;
  const originalConfirm = ORCH.confirm;
  let confirmedId = null;
  let callbacks = null;
  const canonical = {
    confirmationId: "confirm-smoke29",
    tool: "collection_delete_entry",
    tier: "consequential",
    description: "Delete this collection entry.",
    target: "anime “Example”",
    args: { entryId: 29 },
    expiresAt: Date.now() + 120000
  };
  ORCH.send = function (request, cb) {
    callbacks = cb;
    setTimeout(() => cb.onConfirmationNeeded(canonical), 0);
    return "smoke29-confirm";
  };
  ORCH.confirm = function (id, cb) {
    confirmedId = id;
    cb(null);
    setTimeout(() => {
      callbacks.onReceipt({ tool: canonical.tool, target: canonical.target, summary: "Entry deleted." });
      callbacks.onDone({ status: "complete" });
    }, 0);
  };
  A.newConversation();
  A.open();
  A.submit("delete the example");
  await tick(25);
  const card = doc.querySelector("[data-ui~='asst.drawer'] [data-ui~='asst.confirm']");
  assert(card && A.state().pending === canonical, "UI must retain the canonical object by identity");
  assert(/Delete entry/.test(card.textContent) && /anime “Example”/.test(card.textContent), "review card needs human action and target");
  assert(card.querySelector("[data-ui~='asst.confirm-args']").textContent.includes('"entryId": 29'), "exact canonical args must remain reviewable");
  [...card.querySelectorAll("button")].find(button => /Confirm/.test(button.textContent)).click();
  await tick(30);
  assert(confirmedId === canonical.confirmationId, "only the canonical confirmation id may be submitted");
  assert(doc.querySelector("[data-ui~='asst.receipt']") && /Verified action complete/.test(doc.querySelector("[data-ui~='asst.receipt']").textContent), "verified receipt hierarchy missing");
  A.close();
  ORCH.send = originalSend;
  ORCH.confirm = originalConfirm;
});

step("theme inheritance and clean assets cover light and dark modes", async () => {
  for (const theme of ["atelier-dawn", "atelier-dusk"]) {
    doc.documentElement.dataset.theme = theme;
    KOS.show("assistant", { tab: "chat" });
    await tick(15);
    assert(doc.documentElement.dataset.theme === theme && doc.querySelector("[data-ui~='asst.page']"), theme + " assistant render failed");
  }
  const css = readCss();
  /* theme inheritance is smoke55's colour-literal guard now; the reduced
     motion guards wait for the shell (trigger) and Assistant (mascot) layers */
  if (!pending("layout", "the assistant trigger's reduced-motion guard"))
    assert(/prefers-reduced-motion[\s\S]{0,300}assistant-trigger/.test(css), "reduced-motion trigger coverage missing");
  if (!pending("views/assistant", "the mascot's reduced-motion guard"))
    assert(/prefers-reduced-motion[\s\S]{0,300}asst-mascot-img/.test(css), "reduced-motion mascot coverage missing");
  const stateFiles = Object.keys(A.MASCOT_STATES).map(s => A.stateImage(s, ""));
  assert(new Set(stateFiles).size === 6, "each state needs its own approved full-body pose");
  const emblem = fs.readFileSync(path.join(ROOT, "assets/assistant/logo/whispering-bloom-emblem-production.png"));
  stateFiles.forEach(file => {
    /* the redesign (34d): keyed WebP with alpha (a VP8X header with the alpha flag) */
    const mascot = fs.readFileSync(path.join(ROOT, "assets/assistant", file));
    assert(mascot.toString("ascii", 8, 12) === "WEBP", `full-body asset must be a WebP: ${file}`);
    assert(mascot.toString("ascii", 12, 16) === "VP8X" && (mascot.readUInt8(20) & 0x10), `full-body asset must carry alpha: ${file}`);
  });
  assert(emblem.readUInt8(25) === 6, "production emblem must carry RGBA alpha");
  const zones = doc.querySelectorAll("[data-ui~='asst.mascot'] [data-ui~='asst.hit-zone']");
  assert(zones.length >= 3 && [...zones].some(zone => zone.getAttribute("data-reaction") === "flower"),
    "full-body character needs reusable percentage hit areas");
});

step("workspace rail collapses and exposes real project organisation", async () => {
  KOS.show("assistant", { tab: "chat" });
  await tick(20);
  doc.querySelector("[data-ui~='asst.nav-collapse']").click();
  await tick(20);
  assert(doc.querySelector("[data-ui~='asst.shell'][data-state~='is-side-collapsed']") && doc.querySelector("[data-ui~='asst.nav'][data-state~='is-collapsed']"),
    "collapse control should give the conversation more width");
  doc.querySelector("[data-ui~='asst.nav-collapse']").click();
  await tick(20);
  doc.querySelector("[data-ui~='asst.nav-add']").click();
  const input = doc.querySelector("[data-ui~='asst.project-new']");
  input.value = "Computer Science";
  input.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  await tick(20);
  assert([...doc.querySelectorAll("[data-ui~='asst.project-open']")].some(button => /Computer Science/.test(button.textContent)),
    "created project should appear in the workspace rail");
  assert([...doc.querySelector("[data-ui~='asst.project-picker']").options].some(option => option.textContent === "Computer Science"),
    "the current conversation should be assigned to the new project");
});

step("drawer and assistant tabs keep keyboard focus predictable", async () => {
  const trigger = doc.getElementById("assistant-trigger");
  trigger.focus();
  A.open();
  const drawer = doc.querySelector("[data-ui~='asst.drawer']");
  const composer = drawer.querySelector("[data-ui~='asst.composer']");
  assert(doc.activeElement === composer, "drawer opening must focus the composer");
  const focusable = [...drawer.querySelectorAll("button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex='-1'])")];
  focusable[focusable.length - 1].focus();
  drawer.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
  assert(doc.activeElement === focusable[0], "Tab must wrap inside the modal");
  A.close();
  assert(doc.activeElement === trigger, "closing must restore trigger focus");
  KOS.show("assistant", { tab: "chat" });
  await tick(20);
  const tabs = [...doc.querySelectorAll("[data-ui~='asst.nav'] [data-ui~='ui.tab']")];
  tabs[0].focus();
  doc.querySelector("[data-ui~='asst.nav']").dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
  assert(doc.activeElement === tabs[1], "ArrowRight should move to the next assistant tab");
});

step("Phase E–F safety regressions remain impossible from the UI", async () => {
  const source = read("js/modules/assistant.js");
  assert(!/tools\.execute/.test(source), "UI must never execute Phase B directly");
  assert(!/mediadb\.(put|add|remove)/.test(source), "assistant UI must not write collection data directly");
  assert(/orchestrator\.runTool/.test(source) && /orchestrator\.confirm/.test(source) && /orchestrator\.reject/.test(source), "single orchestrator paths must remain present");
  assert(!/\.text\.(match|includes|indexOf)\(/.test(source), "mascot state must not be inferred from prose");
  assert(/onProposal/.test(source) && /onReceipt/.test(source) && /pendingState/.test(source), "proposal/receipt/pending contracts regressed");
  for (const n of [24, 25, 26, 27, 28]) assert(fs.existsSync(path.join(ROOT, `tools/smoke${n}.test.js`)), `smoke${n} regression gate missing`);
});

(async () => {
  let passed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok ", name); passed++; }
    catch (e) { console.error("  FAIL", name + "\n      ", e && e.stack || e); process.exitCode = 1; }
  }
  if (!process.exitCode) {
    console.log("\n==============================");
    console.log(`SMOKE29 PASS — Category 6.1 assistant UI/UX verified (${passed} steps).`);
  }
  dom.window.close();
})();

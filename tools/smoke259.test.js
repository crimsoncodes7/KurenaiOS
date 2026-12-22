/* Kurenai OS — smoke259.test.js
   Mind's F2, Evidence and belief, and its lab, the Bayes box (docs/mind-plan.md §2.3, §8.1;
   invariants 137, 141, 168).

   The claims:

     A · THE ARITHMETIC. Over every base rate on the slider and a grid of tests, ends included, the
         box's five chances equal exact fractions worked out here a second way (whole numbers,
         BigInt), and are null only when nobody gets that result. The counts are whole people, never
         below nought, and always add up to the crowd, once and twice.
     B · THE WORDS. A chance never rounds to 0% or 100% unless it is one; the ends say so plainly.
     C · THE BOX. Three native range inputs with labels and their value in words, a step button each
         way, five stories, "Ask twice"; the picture has 1,000 marks and says its counts; with no
         positives it says so instead of giving a number.
     D · NOTHING IS KEPT. Using all of it writes nothing to the state or to this device's storage,
         pays nothing and rates nothing. A redraw keeps the numbers for this visit.
     E · WHERE IT OPENS: the desk (once Mind is begun), #/mind/bayes[/<story>], and in place in F2.3
         and F2.4, each on its own story. Its code loads with page-mind, never at boot.
     F · THE UNIT. Seven lessons, every page of each drawn without an error; the frequency trees show
         the counts the box gives; links to Maths reach real topics; the checkpoint opens and says how
         many scenarios it has; a missed question reads its own why, then the right one's.
     G · THE NUMBERS. tools/mind_numbers_check.mjs passes, and fails on a copy with one number wrong.
     H · THE KEYBOARD, in a real Chrome: Tab reaches a slider, the arrows and End move it and the
         chances follow, Space turns "Ask twice" on.

   Run: node tools/smoke259.test.js                                                            */
"use strict";
const fs = require("fs"), os = require("os"), path = require("path"), http = require("http");
const { spawnSync } = require("child_process");
const { boot, ROOT } = require("./lib/app-harness");
const { findChrome, launch } = require("./lib/chrome");
const B = require("../js/labs/bayes.js");

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }

let app, K, M, doc, win;
const ui = (hook, root) => (root || doc).querySelector("[data-ui~='" + hook + "']");
const all = (hook, root) => [...(root || doc).querySelectorAll("[data-ui~='" + hook + "']")];
const text = (n) => (n ? n.textContent.replace(/\s+/g, " ").trim() : "");
const tile = (k, root) => text((root || doc).querySelector("[data-ui~='mind.bayes-chance'][data-result='" + k + "'] strong"));
function slide(key, v) { const i = ui("mind.bayes-" + key); i.value = String(v); i.dispatchEvent(new win.Event("input", { bubbles: true })); }
function openPage(id, i) { const u = M.ui(); u.page = u.page || {}; u.page[id] = i; K.show("ref", { subject: "mind", ref: id }); }

/* ---------------- A ---------------- */
const GRID = [0, 1, 2, 5, 30, 50, 80, 99, 100];
step("A · every chance is the exact fraction, worked out a second way", () => {
  let n = 0;
  B.BASES.forEach((base) => GRID.forEach((hit) => GRID.forEach((wrong) => {
    const c = B.chances({ base, hit, wrong });
    /* a billion people, so that every branch, twice over, is a whole number of them */
    const N = 10n ** 9n, has = N * BigInt(base) / 1000n, not = N - has;
    const p = (group, a, b) => group * BigInt(a) * BigInt(b) / 10000n;
    const want = {
      pos: [p(has, hit, 100), p(not, wrong, 100)], neg: [p(has, 100 - hit, 100), p(not, 100 - wrong, 100)],
      pp: [p(has, hit, hit), p(not, wrong, wrong)], pn: [p(has, hit, 100 - hit), p(not, wrong, 100 - wrong)],
      nn: [p(has, 100 - hit, 100 - hit), p(not, 100 - wrong, 100 - wrong)]
    };
    Object.keys(want).forEach((k) => {
      const [yes, no] = want[k], f = c[k], at = JSON.stringify([base, hit, wrong, k]);
      n++;
      if (yes + no === 0n) { eq(f, null, at + " nobody gets this result"); return; }
      assert(f, at + " has a chance");
      assert(BigInt(f.a) * (yes + no) === yes * BigInt(f.b), at + ": " + f.a + "/" + f.b);
    });
  })));
  assert(n > 10000, "a real grid: " + n);
});
step("A · the counts are whole people and always add up", () => {
  B.BASES.forEach((base) => { for (let hit = 0; hit <= 100; hit += 7) for (let wrong = 0; wrong <= 100; wrong += 3) [false, true].forEach((twice) => [1000, 10000].forEach((n) => {
    const c = B.counts({ base, hit, wrong }, n, twice), at = JSON.stringify([base, hit, wrong, n, twice]);
    ["has", "not", "tp", "fn", "fp", "tn", "pos", "neg"].forEach((k) => assert(Number.isInteger(c[k]) && c[k] >= 0, at + " " + k + " " + c[k]));
    assert(c.tp + c.fn === c.has && c.fp + c.tn === c.not && c.has + c.not === n && c.pos + c.neg === n && c.tp + c.fp === c.pos, at + " adds up");
  })); });
  eq(B.counts({ base: 10, hit: 99, wrong: 1 }, 10000), { n: 10000, has: 100, not: 9900, tp: 99, fn: 1, fp: 99, tn: 9801, pos: 198, neg: 9802 }, "the lantern in 10,000");
});
step("A · the ends: 0%, 100%, a perfect test, a useless one, no positives at all", () => {
  const ch = (base, hit, wrong) => { const c = B.chances({ base, hit, wrong }); return [B.pct(c.pos), B.pct(c.neg)]; };
  eq(ch(0, 99, 1), ["0%", "0%"], "nobody has it");
  eq(ch(1000, 99, 1), ["100%", "100%"], "everybody has it");
  eq(ch(10, 100, 0), ["100%", "0%"], "a perfect test");
  eq(ch(10, 0, 0), ["—", "1%"], "a test that never says yes");
  eq(ch(10, 100, 100), ["1%", "—"], "a test that always says yes");
  eq(ch(100, 50, 50), ["10%", "10%"], "a coin");
  eq(ch(10, 0, 100), ["0%", "100%"], "a test that is always wrong");
  eq(B.norm({ base: -5, hit: 400, wrong: "x" }), { base: 0, hit: 100, wrong: 0 }, "nonsense is held to the ends");
});
/* ---------------- B ---------------- */
step("B · a chance is never rounded to certainty", () => {
  eq(B.pct({ a: 1, b: 1e6 }), "under 0.1%", "tiny");
  eq(B.pct({ a: 999999, b: 1e6 }), "over 99.9%", "huge");
  eq(B.pct({ a: 40, b: 78 }), "about 51%", "the essays");
  eq(B.pct({ a: 1, b: 2 }), "50%", "exact");
  eq(B.pct({ a: 9, b: 998 }), "about 0.9%", "small");
  eq(B.pct(B.chances({ base: 50, hit: 11, wrong: 6 }).pos), "8.8%", "an exact 8.8% is not \"about\"");
  B.BASES.forEach((base) => GRID.forEach((hit) => GRID.forEach((wrong) => { const c = B.chances({ base, hit, wrong });
    Object.keys(c).forEach((k) => { const f = c[k]; if (f && /^(about )?(0|100)%$/.test(B.pct(f))) assert(f.a === 0 || f.a === f.b, JSON.stringify([base, hit, wrong, k]) + " reads " + B.pct(f)); }); })));
});

/* ---------------- C, D ---------------- */
step("C · the box: labelled native sliders, their values in words, five stories and the picture", async () => {
  app = await boot({ clock: "2026-12-22T10:00:00" });
  K = app.KOS; M = K.mind; doc = app.document; win = app.window;
  eq(app.errors, [], "boot errors");
  K.show("mind", { page: "bayes" });
  const box = ui("mind.bayes");
  assert(box, "the page draws the box");
  ["base", "hit", "wrong"].forEach((k) => {
    const i = ui("mind.bayes-" + k);
    assert(i.type === "range" && i.min === "0", k + " is a native slider");
    assert(text(doc.querySelector("label[for='" + i.id + "']")).length > 8, k + " has a label");
    assert(/%, .*\d/.test(i.getAttribute("aria-valuetext")), k + " says its value in words: " + i.getAttribute("aria-valuetext"));
  });
  eq(all("mind.bayes-case").map((b) => b.getAttribute("aria-pressed")), ["true", "false", "false", "false", "false"], "it starts on the first story");
  eq([tile("pos"), tile("neg")], ["50%", "under 0.1%"], "the lantern");
  const marks = () => [...box.querySelectorAll("svg[role='img'] path")].reduce((a, p) => a + (p.getAttribute("d").match(/M/g) || []).length, 0);
  eq(marks(), 1000, "a thousand marks");
  assert(/10 foxes, lantern glows; 0 foxes, lantern dark; 10 people, lantern glows; 980 people, lantern dark/.test(box.querySelector("svg[role='img']").getAttribute("aria-label")), "the picture says its counts");
  all("mind.bayes-case")[2].click();
  eq(tile("pos"), "about 51%", "the essay checker");
  assert(/40 AI essays among 78 positives/.test(text(box)), "and counts it");
  assert(/20 times likelier/.test(text(ui("mind.bayes-strength"))), "and says how strong a positive is");
  /* the step buttons */
  const up = [...box.querySelectorAll("[data-ui~='mind.bayes-step']")];
  eq(up.length, 6, "a button each way for each slider");
  assert(up.every((b) => /one step (up|down)$/.test(b.getAttribute("aria-label"))), "each says what it does");
  const before = ui("mind.bayes-hit").value; up[3].click();
  eq(ui("mind.bayes-hit").value, String(+before + 1), "a press moves one step");
  assert(/changed the numbers/.test(text(ui("mind.bayes-say"))), "and the story says it was changed");
  slide("wrong", 0); eq(up[4].getAttribute("aria-disabled"), "true", "nothing below 0%"); up[4].click(); eq(ui("mind.bayes-wrong").value, "0", "and it stays there");
  /* nobody tests positive */
  slide("hit", 0);
  eq(tile("pos"), "—", "no positives, no number");
  assert(/Nobody gets this result/.test(text(doc.querySelector("[data-result='pos']"))), "and it says why");
  eq(marks(), 1000, "still a thousand marks");
  slide("base", 0); eq(tile("neg"), "0%", "nobody has it"); slide("base", B.BASES.length - 1); eq(tile("neg"), "100%", "everybody has it");
  /* ask twice */
  all("mind.bayes-case")[0].click();
  assert(!text(ui("mind.bayes")).includes("NaN"), "no NaN");
  assert(doc.querySelector("[data-result='pp']").parentNode.hidden, "twice is off at first");
  ui("mind.bayes-twice").click();
  assert(!doc.querySelector("[data-result='pp']").parentNode.hidden, "and on");
  eq([tile("pp"), tile("pn")], ["99%", "1%"], "two glows, and one of each");
  assert(/980|990 people, not twice/.test(box.querySelector("svg[role='img']").getAttribute("aria-label")), "the picture counts both");
});
step("D · using the box writes, pays and rates nothing, and a redraw keeps its numbers", async () => {
  K.show("subject", "mind");
  K.show("mind", { page: "bayes" });
  const state = () => JSON.stringify(K.store.state), ls = () => JSON.stringify(Object.keys(win.localStorage).sort().map((k) => [k, win.localStorage.getItem(k)]));
  K.store.flush && K.store.flush();
  const s0 = state(), l0 = ls(), n0 = K.sessions.all().length;
  all("mind.bayes-case").forEach((b) => b.click());
  ["base", "hit", "wrong"].forEach((k) => [0, 3, 20].forEach((v) => slide(k, v)));
  ui("mind.bayes-twice").click(); all("mind.bayes-step").forEach((b) => b.click());
  const was = [ui("mind.bayes-base").value, ui("mind.bayes-hit").value, ui("mind.bayes-wrong").value, tile("pos")];
  K.rerender();
  eq([ui("mind.bayes-base").value, ui("mind.bayes-hit").value, ui("mind.bayes-wrong").value, tile("pos")], was, "the visit's numbers survive a redraw");
  await new Promise((r) => setTimeout(r, 1500));   /* longer than any waiting save */
  eq(state() === s0, true, "the state is untouched"); eq(ls() === l0, true, "so is this device's storage"); eq(K.sessions.all().length, n0, "no session");
});

/* ---------------- E, F ---------------- */
const F2 = ["F2.1", "F2.2", "F2.3", "F2.4", "F2.5", "F2.6", "F2.7"];
step("E · the box opens from the desk once Mind is begun, from its address and in place in two lessons", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), block = html.split('<template data-lazy="page-mind">')[1].split("</template>")[0];
  ["js/labs/bayes.js", "js/modules/mindlab.js"].forEach((f) => { assert(block.includes(f), f + " is in page-mind"); eq(html.split(f).length, 2, f + " is tagged once"); });
  K.show("subject", "mind");
  assert(!ui("mind.lab-row"), "a first visit has one thing to do");
  /* F1 finished, so F2 is open */
  win.KOS_MIND.released("F1").forEach((id) => { M.pages(id).forEach((_, i) => M.markPage(id, i)); M.checkItems(id).forEach((it, q) => M.answerCheck(id, q, it.a)); });
  M.recordCheckpoint("F1", { cards: 8, apply: { 0: true, 1: true, 2: true }, synth: { bullets: ["The friend is half right, since losing a streak does sting, but many people feeling it is not a reason that the argument holds."], ticks: { 0: true, 1: true, 2: true } } });
  K.show("subject", "mind");
  ui("mind.lab-go").click();
  assert(ui("mind.bayes"), "the desk opens it");
  K.show("mind", { page: "bayes", id: "keyring" });
  eq(tile("pos"), "about 44%", "a story in the address");
  [["F2.3", 2, "about 51%"], ["F2.4", 2, "about 44%"]].forEach(([id, p, want]) => {
    openPage(id, p);
    assert(!ui("mind.bayes"), id + " shows the card first");
    ui("mind.lab-open").click();
    eq(tile("pos"), want, id + "'s own story");
    assert(doc.activeElement === ui("mind.bayes-base"), id + ": focus moves into the box");
    K.rerender(); assert(ui("mind.bayes"), id + ": it stays open through a redraw");
  });
});
step("F · seven lessons, every page of each opens", () => {
  eq(K.mind.lessons().filter((l) => l.unit === "F2").map((l) => l.id), F2, "F2's lessons");
  F2.slice(0, 6).forEach((id) => {
    const pages = M.pages(id);
    eq(pages.length, 6, id + "'s pages");
    pages.forEach((p, i) => { openPage(id, i); const t = text(doc.getElementById("main")); assert(t.includes(p.t) && t.length > 200, id + " page " + i + " draws"); assert(!/undefined|NaN|\[object/.test(t), id + " page " + i + ": " + (t.match(/.{30}(undefined|NaN|\[object).{10}/) || [""])[0]); });
  });
  eq(app.errors, [], "no errors");
});
step("F · the frequency trees are the box's counts, and Maths links reach real topics", () => {
  const nums = () => [...ui("mind.freq-tree").querySelectorAll("b")].map((b) => b.textContent);
  openPage("F2.2", 1); eq(nums(), ["10,000", "100", "99", "1", "9,900", "99", "9,801"], "the lantern's tree");
  openPage("F2.3", 1); eq(nums(), ["1,000", "50", "40", "10", "950", "38", "912"], "the checker's tree");
  openPage("F2.6", 1); assert(/Started early leads to: Uses the library/.test(ui("mind.fork").querySelector("[role='img']").getAttribute("aria-label")), "the confounder's figure in words");
  const refs = [];
  Object.values(win.KOS_MIND.LESSONS).forEach((l) => l.pages.forEach((p) => (p.blocks || []).forEach((b) => b.also && refs.push(b.also.ref))));
  Object.values(win.KOS_MIND.CONCEPTS).forEach((c) => (c.links || []).forEach((k) => k.ref && refs.push(k.ref)));
  assert(refs.length >= 5, "there are links: " + refs.length);
  refs.forEach((r) => { const [s, ref] = r.split(":"); assert(K.hub.BYREF[s][ref], r + " is a real topic"); });
  openPage("F2.3", 2);
  ui("mind.also").querySelector("button").click();
  assert(/Conditional probability/.test(text(doc.getElementById("main"))), "the link opens S3.2");
});
step("F · a missed question reads its own why, then the right one's", () => {
  const it = M.checkItems("F2.2")[0], wrong = it.a ? 0 : 1;
  openPage("F2.2", 4);
  [...doc.querySelectorAll("#main .k-qz-opt")][wrong].click();
  const t = text(doc.getElementById("main"));
  assert(t.includes(it.why[wrong]) && t.includes(it.why[it.a]), "both are there");
});
step("F · the checkpoint opens on its case and its own number of scenarios", () => {
  F2.slice(0, 6).forEach((id) => { M.pages(id).forEach((_, i) => M.markPage(id, i)); M.checkItems(id).forEach((x, q) => M.answerCheck(id, q, x.a)); });
  openPage("F2.7", 0);
  assert(/handwritten score/i.test(text(doc.getElementById("main"))), "the case");
  assert(ui("mind.cp-start"), "it can be started");
  assert(/four scenarios/.test(text(ui("mind.checkpoint"))), "four scenarios, not three");
  ui("mind.cp-start").click(); assert(ui("mind.cp-card"), "and starts with its cards");
  eq(app.errors, [], "no errors");
});

/* ---------------- G ---------------- */
step("G · the numbers check passes, and fails on one wrong number", () => {
  const run = (dir) => spawnSync(process.execPath, [path.join(ROOT, "tools/mind_numbers_check.mjs")].concat(dir ? [dir] : []), { encoding: "utf8" });
  const good = run(); eq(good.status, 0, "it passes: " + good.stderr);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kos-smoke259-"));
  try {
    fs.mkdirSync(path.join(dir, "js/data/content"), { recursive: true });
    fs.copyFileSync(path.join(ROOT, "js/data/mind.js"), path.join(dir, "js/data/mind.js"));
    const f = path.join(dir, "js/data/content/mind-f2.js"), src = fs.readFileSync(path.join(ROOT, "js/data/content/mind-f2.js"), "utf8");
    [["So it glows 198 times", "So it glows 199 times", /198 times/], ['["1%", "about 17%"]', '["1%", "about 18%"]', /about 17%/], ["base: 50, hit: 80, wrong: 4,", "base: 50, hit: 80, wrong: 6,", /numbers the sums do not use/]].forEach(([a, b, want]) => {
      assert(src.includes(a), "the text has " + a);
      fs.writeFileSync(f, src.replace(a, b));
      const r = run(dir); eq(r.status, 1, b + " fails"); assert(want.test(r.stderr), b + ": " + r.stderr.slice(0, 200));
    });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

/* ---------------- H ---------------- */
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };
function serve() {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split("?")[0]); if (p === "/") p = "/index.html";
    const f = path.normalize(path.join(ROOT, p));
    if (!f.startsWith(ROOT + path.sep) || /env\.local\.js$|\/\.git\//.test(f) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); fs.createReadStream(f).pipe(res);
  });
  return new Promise((r) => srv.listen(0, "127.0.0.1", () => r(srv)));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
step("H · the keyboard, in a real Chrome", async () => {
  const chrome = findChrome();
  if (!chrome) { console.log("       (no Chrome on this machine: skipped)"); return; }
  const srv = await serve(), C = await launch(chrome);
  try {
    await C.send("Page.enable");
    await C.send("Page.addScriptToEvaluateOnNewDocument", { source: 'try { localStorage.setItem("kurenai-os-data-mode", "sample"); } catch (e) {}' });
    await C.send("Page.navigate", { url: "http://127.0.0.1:" + srv.address().port + "/" });
    const until = async (js, what) => { for (let i = 0; i < 150; i++) { if (await C.evaluate(js).catch(() => false)) return; await sleep(200); } throw new Error("waited for " + what); };
    await until("document.readyState === 'complete' && !!(window.KOS && KOS.show && KOS.store && KOS.store.state)", "the app");
    await C.evaluate("KOS.show('mind', { page: 'bayes' }); 1");
    await until("!!document.querySelector(\"[data-ui='mind.bayes']\")", "the box, loaded on first use");
    const key = async (k, code, vk, t) => { const e = { key: k, code, windowsVirtualKeyCode: vk }; await C.send("Input.dispatchKeyEvent", Object.assign({ type: t ? "keyDown" : "rawKeyDown" }, e, t ? { text: t } : {})); await C.send("Input.dispatchKeyEvent", Object.assign({ type: "keyUp" }, e)); await sleep(60); };
    const read = () => C.evaluate("(() => { const q = (s) => document.querySelector(s); const a = document.activeElement; return JSON.stringify({ at: a && a.getAttribute('data-ui'), base: q(\"[data-ui='mind.bayes-base']\").value, hit: q(\"[data-ui='mind.bayes-hit']\").value, pos: q(\"[data-result='pos'] strong\").textContent, twice: q(\"[data-ui='mind.bayes-twice']\").checked }); })()").then(JSON.parse);
    await C.evaluate("document.querySelectorAll(\"[data-ui='mind.bayes-case']\")[4].focus(); 1");
    await key("Tab", "Tab", 9); eq((await read()).at, "mind.bayes-step", "Tab goes to the step down");
    await key("Tab", "Tab", 9); let r = await read(); eq(r.at, "mind.bayes-base", "then the slider"); const b0 = +r.base;
    await key("ArrowRight", "ArrowRight", 39); r = await read(); eq(+r.base, b0 + 1, "right arrow moves it one step"); assert(r.pos !== "50%", "and the chance follows: " + r.pos);
    await key("End", "End", 35); r = await read(); eq(r.pos, "100%", "End is everybody");
    await key("Tab", "Tab", 9); await key("Enter", "Enter", 13, "\r"); eq((await read()).base, r.base, "a step past the end does nothing");
    for (let i = 0; i < 7; i++) await key("Tab", "Tab", 9);
    eq((await read()).at, "mind.bayes-twice", "Tab reaches Ask twice");
    await key(" ", "Space", 32, " "); eq((await read()).twice, true, "Space turns it on");
  } finally { await C.close(); srv.close(); }
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); } catch (e) { failed++; console.log("FAIL  " + name + "\n      " + (e.stack || e).toString().split("\n").slice(0, 4).join("\n      ")); }
  }
  console.log("\n==============================");
  console.log(failed ? "SMOKE259 FAIL: " + failed + " of " + steps.length : "SMOKE259 PASS — F2 and the Bayes box (" + steps.length + " steps).");
  process.exit(failed ? 1 : 0);
})();

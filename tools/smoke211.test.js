/* Kurenai OS — smoke211.test.js
   December audit, Phase 3 Wave 4a (N4a — 27 landed P3s across 3-way split;
   4 IDs ST-53/ST-54/CO-41/CO-47 deferred to post-C2 due to C2 file isolation).

     A · budget/lint  boot JS <= 5,370,002 B (smoke205 cap), gen_lazy_index --check,
                      card_lint --check, run_smoke discovers smoke211.
     B · focus        CL-46 (all 4 vaults Clear filters -> search focus + announce),
                      CR-46 (Practice Log Show 60 more -> first new row Open focus),
                      CO-45 (Capstone Result missing link -> destination tab focus).
     C · shop         SC-46 (singular/plural owned chips + accessible expandable
                      +N more button, no title=), SC-47 (unified .k-gv-ware-grid
                      alignment), SC-48 (Pin on Stage / Unpin from Stage vs Goals),
                      SC-49 (distinct Exam pen set ink/accent tokens), SC-50
                      (Upload a picture opens artSlot directly in Your own preview),
                      SC-51 (duplicate outfit Assistant line removed).
     D · content/quiz CC-32 (Boolean / self-contained options shuffle; positional
                      stay fixed), CC-33 (all cs-m-* exam src normalised), CC-34
                      (F201 zero literal ** + backticked card mask), CC-36 ([0]
                      Do not accept rendered as note, never tickable), CC-37
                      (subParts skips mid-sentence & strips dangling ·), CC-38
                      (no BLE in 4.7.3.5; Fib(5) states base case n <= 2).
     E · exams/files  EX-53 (F201 (b) (i) / (ii) labels + nowrap column), EX-60
                      (cleanTex extracts fenced / display math inside prose),
                      EX-64 (Files 'Paper files' & Practice › Paper files copy),
                      ST-57 (cardstats forecast '!' label below 480 px).
     F · code/ja      CO-44 (Code task + Log mistake uses lesson topicTitle),
                      CO-46 (t1-select 'bakery items' prompt with SQL 'bakery'),
                      SY-35 (in-place redraw suppresses Picked up & keeps counter),
                      JM-45 (✕ on practice/zero-answer learn returns to lesson),
                      JM-46 (JA + Log uses human skill name, no answer leak, lesson
                      ref/link), JM-47 (✕ during Try the misses again never re-saves
                      finished run), JM-49 (learn-bogus lands on JA desk cleanly),
                      JM-50 (.k-ja-side align-self: start).

   Run: node tools/smoke211.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { boot } = require("./lib/app-harness");

const ROOT = path.resolve(__dirname, "..");
const BOOT_CAP = 5370002;
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b));
}
function p(fn) { return new Promise((res, rej) => fn((err, out) => err ? rej(err instanceof Error ? err : new Error(String(err))) : res(out))); }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let app, K, D, W;
const q = (s, r) => (r || D).querySelector(s);
const qa = (s, r) => Array.from((r || D).querySelectorAll(s));
function read(rel) { return fs.readFileSync(path.join(ROOT, rel), "utf8"); }
async function fresh(opts) {
  if (app && app.window) app.window.close();
  app = await boot(Object.assign({ eager: true, clock: "2026-12-05T12:00:00" }, opts || {}));
  K = app.KOS; D = app.document; W = app.window;
  await app.settle();
  eq(app.errors, [], "boot errors");
}

step("boot", async () => { await fresh(); });

/* ---------------- A · budget, lazy index, card lint & discovery ---------------- */
step("A · boot JS <= 5,370,002 B, lazy index current, card_lint clean, run_smoke discovers smoke211", () => {
  const html = read("index.html");
  const held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) {
    for (const s of m[2].matchAll(/src="([^"]+)"/g)) held.add(s[1]);
  }
  const bootBytes = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((s) => !/^https?:/.test(s) && s !== "js/env.local.js" && !held.has(s))
    .reduce((n, s) => n + fs.statSync(path.join(ROOT, s)).size, 0);
  assert(bootBytes <= BOOT_CAP, "boot JS exceeded smoke205 cap (" + BOOT_CAP + " B): " + bootBytes);
  const gl = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(gl.status === 0, "gen_lazy_index --check failed: " + gl.stdout + gl.stderr);
  const cl = spawnSync(process.execPath, [path.join(ROOT, "tools/card_lint.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(cl.status === 0, "card_lint --check failed: " + cl.stdout + cl.stderr);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke211\b/.test(ls.stdout), "run_smoke --list must include smoke211");
});

/* ---------------- B · Disappearing-Control Focus (CL-46, CR-46, CO-45) ---------------- */
step("B · CL-46, CR-46, CO-45: explicit focus hand-back on vault Clear filters, Practice Log Show more & Capstone missing links", async () => {
  await fresh();
  /* CL-46: all four vaults focus search + announce restored count on Clear filters */
  await p((cb) => K.mediadb.add({ module: "anime", title: "Frieren", status: "completed" }, cb));
  await p((cb) => K.mediadb.add({ module: "books", title: "Dune", status: "completed", ownership: "digital", syncSource: "anilist" }, cb));
  await p((cb) => K.mediadb.add({ module: "vn", title: "Steins;Gate", status: "completed" }, cb));
  await p((cb) => K.mediadb.add({ module: "game", title: "Hollow Knight", status: "completed" }, cb));

  const announced = [];
  const origAnn = K.a11y.announce;
  K.a11y.announce = function (msg) { announced.push(String(msg)); return origAnn.apply(this, arguments); };

  for (const [view, expectRe] of [["anime", /1 title/], ["books", /1 series/], ["vn", /1 visual novel/], ["game", /1 game/]]) {
    announced.length = 0;
    K.show(view);
    for (let i = 0; i < 6; i++) { await app.settle(); await wait(15); }
    const search = q("#main input[type='search'], #main [data-ui~='vault.search']");
    assert(search, view + ": search input present");
    search.value = "zzznomatch";
    search.dispatchEvent(new W.Event("input", { bubbles: true }));
    await wait(260);
    for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
    const clearBtn = q("#main [data-ui~='vault.clear-filters']");
    assert(clearBtn, view + ": filtered empty Clear filters button present");
    clearBtn.focus();
    clearBtn.click();
    for (let i = 0; i < 6; i++) { await app.settle(); await wait(15); }
    assert(D.activeElement === search, "CL-46 (" + view + "): focus landed on search, got " + (D.activeElement && D.activeElement.tagName));
    assert(announced.some((m) => /Filters cleared/.test(m) && expectRe.test(m)), "CL-46 (" + view + "): announced cleared count, got " + JSON.stringify(announced));
  }
  K.a11y.announce = origAnn;

  /* CR-46: Practice Log Show 60 more moves focus to first newly appended row's Open button */
  for (let i = 0; i < 65; i++) {
    K.creatives.addWork({ track: "art", kind: "text", title: "Piece " + (i + 1), text: "sketch " + i });
  }
  K.show("creatives", { page: "log" });
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
  const moreBtn = q("#main [data-ui~='cr.log-more']");
  assert(moreBtn, "CR-46: Show more button present with 65 pieces");
  moreBtn.focus();
  moreBtn.click();
  await app.settle();
  const rows = qa("#main [data-ui~='cr.work']");
  eq(rows.length, 65, "CR-46: all 65 pieces now rendered");
  const firstNewOpen = rows[60].querySelector("[data-ui~='cr.work-open']");
  assert(D.activeElement === firstNewOpen, "CR-46: focus moved to 61st row Open button, got " + (D.activeElement && D.activeElement.outerHTML.slice(0, 60)));

  /* CO-45: Capstone Result missing link moves focus to destination step tab */
  K.show("code", { page: "capstone", id: "C1" });
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
  const resTab = q("#main [data-step='result']");
  assert(resTab, "CO-45: Capstone C1 Result tab present");
  resTab.click();
  await app.settle();
  const missBtn = q("#main [data-ui~='code.cap-missing-go']");
  assert(missBtn, "CO-45: Capstone C1 Result missing link present");
  missBtn.focus();
  missBtn.click();
  await app.settle();
  assert(D.activeElement && D.activeElement.getAttribute("role") === "tab" && D.activeElement.getAttribute("aria-selected") === "true",
    "CO-45: focus moved to active destination step tab, got " + (D.activeElement && D.activeElement.tagName));
});

/* ---------------- C · Gold Shop Polish (SC-46..SC-51) ---------------- */
step("C · SC-46..SC-51: Shop singular/plural + expandable overflow, grid alignment, Stage pin copy, Exam pen tokens, own-mode upload & outfit copy", async () => {
  await fresh();
  const S = K.store.state;
  const g = S.governor;
  /* Own 1 item in 7 distinct kinds + upload-home */
  g.gold = 200;
  g.owned = ["seal-yuki", "frame-gold", "avatar-fox", "shrine-lacquer", "finish-washi", "shelf-cedar", "paper-kraft", "penset-exam", "upload-home"];
  K.store.save();
  K.show("governor", "shop");
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }

  /* SC-46: singular labels & accessible expandable button without title= */
  const ownedBox = q("#main .k-gv-shop-owned");
  assert(ownedBox, "SC-46: owned chip row present");
  const chipLabels = () => qa(".k-chip", ownedBox).map((n) => n.textContent.trim());
  const initialChips = chipLabels();
  assert(initialChips.includes("1 frame") && initialChips.includes("1 avatar") && initialChips.includes("1 finish"), "SC-46: singular chips: " + JSON.stringify(initialChips));
  assert(initialChips.every((t) => !/^1 .*(seals|frames|avatars|cards|finishes|shelves|papers|sets)$/.test(t)), "SC-46: no plural on count 1: " + JSON.stringify(initialChips));
  const moreChip = q("[data-ui~='shop.owned-more']", ownedBox);
  assert(moreChip && moreChip.tagName === "BUTTON", "SC-46: +N more is a button");
  assert(!moreChip.hasAttribute("title"), "SC-46: no title= tooltip on +N more");
  assert(moreChip.getAttribute("aria-expanded") === "false" && /1 pen set/.test(moreChip.getAttribute("aria-label") || ""), "SC-46: accessible label names hidden singular kinds: " + moreChip.getAttribute("aria-label"));
  moreChip.focus();
  moreChip.click();
  await app.settle();
  const expandedChips = chipLabels();
  assert(moreChip.getAttribute("aria-expanded") === "true" && expandedChips.includes("1 pen set") && expandedChips.includes("1 seal") && expandedChips.includes("1 unlock"), "SC-46: clicking expands hidden singular kinds: " + JSON.stringify(expandedChips));
  assert(D.activeElement === moreChip, "SC-46: focus stays on toggle button");

  /* SC-47: unified .k-gv-ware-grid alignment in CSS */
  const gvCss = read("css/views/governor.css");
  assert(/\.k-gv-ware-grid\s*\{[^}]*display:\s*flex[^}]*justify-content:\s*center/.test(gvCss), "SC-47: all .k-gv-ware-grid rows share centered flex alignment");
  assert(!/\.k-gv-ware-grid\[data-kind="outfits"\]/.test(gvCss), "SC-47: no outfit-only override remains");

  /* SC-48 & SC-51: Preview sheet for unaffordable outfit */
  const galaCard = qa("#main [data-ui~='shop.card']").find((c) => /Gala/i.test(c.getAttribute("aria-label") || ""));
  assert(galaCard, "SC-48/51: Gala outfit card present");
  q("[data-ui~='shop.open']", galaCard).click();
  await app.settle();
  const sheet = q("[data-ui~='shop.sheet']");
  assert(sheet, "Shop preview sheet opened");
  assert(!/Shows on the Assistant panel\./.test(sheet.textContent), "SC-51: duplicate 'Shows on the Assistant panel.' removed");
  assert(/Shows: On the Assistant panel and the Stage/.test(sheet.textContent), "SC-51: canonical WHERE line preserved");
  const pinBtn = qa("button", sheet).find((b) => b.textContent.trim() === "Pin on Stage");
  assert(pinBtn, "SC-48: sheet labels Stage pin 'Pin on Stage' instead of 'Pin as a goal'");
  assert(!qa("button", sheet).some((b) => /Pin as a goal/.test(b.textContent)), "SC-48: 'Pin as a goal' removed");
  pinBtn.click();
  await app.settle();
  const stagePin = q("#main [data-ui~='shop.pin']");
  assert(stagePin && /Unpin from Stage/.test(stagePin.textContent), "SC-48: Stage pin card says 'Unpin from Stage'");

  /* SC-49: distinct Exam pen set ink & accent tokens */
  const inkCss = read("css/views/ink.css");
  assert(/data-penset="exam"[^\n]*\[data-role="ink"\]\s*\{\s*--ink-c:\s*color-mix\(in oklch, var\(--text\) 55%, var\(--anime\)\)/.test(inkCss), "SC-49: exam ink role mapped distinctly");
  assert(/data-penset="exam"[^\n]*\[data-role="accent"\]\s*\{\s*--ink-c:\s*var\(--rag-r\)/.test(inkCss), "SC-49: exam accent role mapped to --rag-r");

  /* SC-50: Upload a picture opens artSlot directly in Your own preview without overwriting state.artSlots */
  K.art.setCfg("home", { mode: "rotate", by: "time", period: "season" });
  const cfgBefore = JSON.stringify(K.art.cfg("home"));
  const homeCard = qa("#main [data-ui~='shop.card']").find((c) => /Home's hero/i.test(c.getAttribute("aria-label") || ""));
  assert(homeCard, "SC-50: Home's hero unlock card present");
  q("[data-ui~='shop.upload']", homeCard).click();
  await app.settle();
  const drawer = q("[data-ui~='art.drawer']");
  assert(drawer, "SC-50: art drawer opened");
  const ownBtn = qa("button", drawer).find((b) => b.textContent.trim() === "Your own");
  assert(ownBtn && ownBtn.getAttribute("aria-pressed") === "true", "SC-50: art drawer opened directly on Your own mode");
  eq(JSON.stringify(K.art.cfg("home")), cfgBefore, "SC-50: previewing Your own writes nothing to state.artSlots until saved");
  qa(".k-dialog-overlay").forEach((n) => n.remove());
});

/* ---------------- D · CS/IT Content & Quiz Engine (CC-32..CC-38) ---------------- */
step("D · CC-32, CC-33, CC-34, CC-36, CC-37, CC-38: CS/IT quiz shuffle, exam src, F201 notes/zero-marks, subParts & AQA/Fib", async () => {
  await fresh();

  /* CC-32: Boolean options & self-contained Both/Neither shuffle; positional options stay fixed */
  const quizSrc = read("js/engines/quiz.js");
  assert(/\\b\[A-D\] \(and\|or\|nor\) \[A-D\]\\b/.test(quizSrc), "CC-32: case-sensitive [A-D] joiner check");
  const boolTopic = K.content.get("compsci", "4.6.4.1");
  const halfAdder = boolTopic.quiz.find((q0) => /half adder.*carry/i.test(q0.q));
  assert(halfAdder, "CC-32: 4.6.4.1 half-adder carry MCQ present");
  const seenFirst = new Set();
  for (let i = 0; i < 30; i++) {
    const h = D.createElement("div");
    K.quiz.mountMCQ(h, "compsci", "4.6.4.1", [halfAdder], { shuffle: true, bare: true });
    const firstOpt = h.querySelector(".k-qz-opt");
    if (firstOpt) seenFirst.add(firstOpt.textContent.trim());
  }
  assert(seenFirst.size >= 2, "CC-32: Boolean MCQ ('A AND B') shuffles across attempts: " + JSON.stringify([...seenFirst]));
  for (const posOpt of ["All of the above", "All of them", "None of them"]) {
    const posSeen = new Set();
    for (let i = 0; i < 15; i++) {
      const h = D.createElement("div");
      K.quiz.mountMCQ(h, "compsci", "4.6.4.1", [{ q: "Pick:", opts: ["First", "Second", "Third", posOpt], ans: 3 }], { shuffle: true, bare: true });
      const firstOpt = h.querySelector(".k-qz-opt");
      if (firstOpt) posSeen.add(firstOpt.textContent.trim());
    }
    eq([...posSeen].length, 1, "CC-32: positional option '" + posOpt + "' stays unshuffled");
  }

  /* CC-33: all cs-m-* authored exam src strings normalised */
  const csmFiles = fs.readdirSync(path.join(ROOT, "js/data/content")).filter((f) => /^cs-m-.*\.js$/.test(f));
  assert(csmFiles.length >= 10, "CC-33: cs-m-* files present");
  let csmExamCount = 0;
  for (const f of csmFiles) {
    const txt = read("js/data/content/" + f);
    for (const km of txt.matchAll(/C\["(compsci:[^"]+)"\]/g)) {
      const topic = W.KOS_CONTENT[km[1]];
      for (const ex of (topic && topic.exam) || []) {
        if (!ex.src) continue;
        csmExamCount++;
        assert(/^AQA (June )?\d{4} · P[12] Q\d{2}/.test(ex.src), "CC-33 (" + f + " " + km[1] + "): unnormalised src: " + ex.src);
      }
    }
  }
  assert(csmExamCount >= 33, "CC-33: checked all 33+ cs-m-* exam items, got " + csmExamCount);

  /* CC-34: F201 notes render zero literal ** and backticked card mask */
  for (const ref of ["F201.3.1", "F201.4.2", "F201.5.2"]) {
    const t = K.content.get("it", ref);
    const blocks = t.pages ? t.pages.flatMap((pg) => pg.blocks || []) : (t.notes || []);
    const html = K.content.renderBlocks(blocks);
    const tmp = D.createElement("div");
    tmp.innerHTML = html;
    const stripped = tmp.textContent.replace(/\*{4}/g, "");
    assert(!/\*\*/.test(stripped), "CC-34 (" + ref + "): leftover literal ** in rendered notes");
    if (ref === "F201.4.2") assert(html.includes("<code>**** **** **** 1234</code>"), "CC-34: masked card digits rendered as code span");
  }

  /* CC-36: [0] 'Do not accept' lines render as non-tickable note AND real points score 0 -> 1 -> 2 accurately */
  for (const ref of ["F201.2.1", "F201.2.4", "F201.2.6"]) {
    const item = (K.content.get("it", ref).exam || [])[0];
    assert(item, "CC-36: it:" + ref + " exam[0] present");
    const qHost = D.createElement("div");
    K.quiz.mountExam(qHost, "it", ref, [item]);
    const reveal = Array.from(qHost.querySelectorAll("button")).find((b) => /mark scheme/i.test(b.textContent));
    assert(reveal, "CC-36 (" + ref + "): Show mark scheme button present");
    reveal.click();
    await app.settle();
    const noteEl = qHost.querySelector("[data-ui~='quiz.point-note']");
    assert(noteEl && /Do not accept/i.test(noteEl.textContent), "CC-36 (" + ref + "): [0] Do not accept line rendered as non-tickable .k-qz-note");
    const cbLabels = Array.from(qHost.querySelectorAll("label")).filter((l) => l.querySelector("input[type='checkbox']")).map((l) => l.textContent);
    assert(cbLabels.every((t) => !/Do not accept/i.test(t)), "CC-36 (" + ref + "): no checkbox wraps Do not accept line");
    const cbs = Array.from(qHost.querySelectorAll("input[type='checkbox']"));
    const award = () => qHost.querySelector("[data-ui~='quiz.award']").textContent.trim();
    eq(award(), "0", "CC-36 (" + ref + "): initial award 0");
    cbs[0].checked = true; cbs[0].dispatchEvent(new W.Event("change"));
    eq(award(), "1", "CC-36 (" + ref + "): 1 ticked point awards 1");
    cbs[1].checked = true; cbs[1].dispatchEvent(new W.Event("change"));
    eq(award(), "2", "CC-36 (" + ref + "): 2 ticked points award 2");
  }
  /* CC-36 / splitPoints: 4-mark Benefit + Limitation (F201.2.2 exam[3]) strips trailing [2] on split (1) bullets */
  const blItem = (K.content.get("it", "F201.2.2").exam || [])[3];
  assert(blItem, "CC-36: it:F201.2.2 exam[3] present");
  const blHost = D.createElement("div");
  K.quiz.mountExam(blHost, "it", "F201.2.2", [blItem]);
  Array.from(blHost.querySelectorAll("button")).find((b) => /mark scheme/i.test(b.textContent)).click();
  await app.settle();
  const blCbs = Array.from(blHost.querySelectorAll("input[type='checkbox']"));
  eq(blCbs.length, 4, "CC-36: F201.2.2 exam[3] splits into 4 single-mark checkboxes");
  blCbs[0].checked = true; blCbs[0].dispatchEvent(new W.Event("change"));
  blCbs[2].checked = true; blCbs[2].dispatchEvent(new W.Event("change"));
  eq(blHost.querySelector("[data-ui~='quiz.award']").textContent.trim(), "2", "CC-36: ticking points [0, 2] on 4-mark Benefit + Limitation scores 2");

  /* CC-37: subParts avoids mid-sentence breaks & strips dangling · */
  const inl = K.content.inline;
  assert(!/k-subpart-br/.test(inl("AQA's answer to (d) is False")), "CC-37: no break before (d) in cross-reference");
  assert(!/k-subpart-br/.test(inl("State the purpose of (a) the start bit and (b) the stop bit")), "CC-37: no break after of/and");
  assert(!/k-subpart-br/.test(inl("Stationary at (a, b) and in (a) we found f'(a) = 0")), "CC-37: no break in Maths prose");
  const middot = inl("(a) True · (b) False · (c) True");
  assert(/k-subpart-br/.test(middot) && !/·\s*<span class="k-subpart-br"/.test(middot), "CC-37: strips dangling · before subpart break: " + middot);
  assert(/k-subpart-br/.test(inl("Calculate: (a) the mean (b) the variance")), "CC-37: preserves legitimate subpart breaks");

  /* CC-38: no BLE in 4.7.3.5; Fib(5) states base case n <= 2 */
  const b47 = read("js/data/content/bank-cs-47.js");
  assert(!/\bBLE\b/.test(b47) && /CMP R1, #91.*BLT skip/.test(b47), "CC-38: 4.7.3.5 replaces non-AQA BLE with CMP R1, #91 / BLT skip");
  const fibQ = K.content.get("compsci", "4.1.1.16").quiz.find((x) => /Fib\(5\)/.test(x.q));
  assert(fibQ && /n <= 2/.test(fibQ.q) && fibQ.opts[fibQ.ans] === "9", "CC-38: Fib(5) quiz explicitly states base case n <= 2");
});

/* ---------------- E · Exams, Ink, Files & Study Cardstats (EX-53/60/64, ST-57) ---------------- */
step("E · EX-53, EX-60, EX-64, ST-57: F201 subpart labels, cleanTex prose fences, Paper files copy & forecast mobile label", async () => {
  await fresh();

  /* EX-53: (b) (i) formatted with space and (ii) omits repeated (b) */
  const f201 = K.exams.add({ title: "OCR F201", subject: "it", preset: "ocr-f201", date: "2027-01-12", tier: "real_exam" }, { quiet: true });
  K.show("exams", { id: f201.id, tab: "paper", sub: "1" });
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
  const partLabels = qa("#main .k-ex-pq-part > span:first-child").map((n) => n.textContent.trim());
  assert(partLabels.includes("(b) (i)"), "EX-53: '(b)(i)' formatted as '(b) (i)': " + JSON.stringify(partLabels));
  assert(partLabels.includes("(ii)") && !partLabels.includes("(b)(ii)") && !partLabels.includes("(b) (ii)"), "EX-53: consecutive '(ii)' omits repeated '(b)': " + JSON.stringify(partLabels));
  const exCss = read("css/views/exams.css");
  assert(/minmax\(var\(--sp-26\),\s*max-content\)/.test(exCss) && /\.k-ex-pq-part\s*>\s*span:first-child\s*\{\s*white-space:\s*nowrap/.test(exCss), "EX-53: nowrap max-content label column in exams.css");

  /* EX-60: cleanTex strips prose around fenced code blocks and display math */
  eq(K.ink.geo.cleanTex("Sure! ```latex\n\\frac{1}{2} + x^2\n```"), "\\frac{1}{2} + x^2", "EX-60: fenced block inside prose");
  eq(K.ink.geo.cleanTex("Here is the LaTeX: $$a^2 + b^2 = c^2$$ hope that helps."), "a^2 + b^2 = c^2", "EX-60: $$ span inside prose");
  eq(K.ink.geo.cleanTex("Result: \\[\\int_0^1 x\\,dx\\] done."), "\\int_0^1 x\\,dx", "EX-60: \\[...\\] span inside prose");

  /* EX-64: Files uses 'Paper files' and 'Exams & Papers › Practice › Paper files' */
  K.show("files");
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
  const filesTxt = q("#main").textContent;
  assert(filesTxt.includes("Paper files") && !filesTxt.includes("Exams' Library"), "EX-64: empty Files card renamed to Paper files");
  const filesSrc = read("js/modules/files.js");
  assert(filesSrc.includes("Exams & Papers › Practice › Paper files") && !filesSrc.includes("Exams & Papers › Library"), "EX-64: Getting files in copy updated");

  /* ST-57: cardstats overdue forecast label shortens to '!' below 480 px */
  const csSrc = read("js/modules/cardstats.js");
  assert(/w && w < 480 \? "!" : "over"/.test(csSrc) && /hint:\s*"Overdue: "\s*\+\s*overdue/.test(csSrc), "ST-57: narrow forecast bar uses '!' with Overdue hint preserved");
});

/* ---------------- F · Code & Japanese Polish (CO-44, CO-46, SY-35, JM-45/46/47/49/50) ---------------- */
step("F · CO-44, CO-46, SY-35, JM-45/46/47/49/50: Code error-log/retrieval & Japanese run/settings polish", async () => {
  await fresh();

  /* CO-44: Code task '+ Log mistake' uses lesson title, not task title */
  const codeSrc = read("js/modules/code.js");
  assert(/topicTitle:\s*\(L && L\.title\)\s*\|\|\s*t\.title\s*\|\|\s*t\.id/.test(codeSrc), "CO-44: code.js logs lesson title as topicTitle");

  /* CO-46: t1-select uses 'bakery items' in prompt while keeping SQL category = 'bakery' */
  const card = K.code.card("t1-select");
  assert(card && typeof card.vary === "function", "CO-46: t1-select card loaded");
  const v0 = card.vary(() => 0, 0), v1 = card.vary(() => 0, 1);
  assert(/List the drinks that cost less than/.test(v0.prompt), "CO-46: drinks prompt: " + v0.prompt);
  assert(/List the bakery items that cost less than/.test(v1.prompt) && !/List the bakery that/.test(v1.prompt), "CO-46: bakery items prompt: " + v1.prompt);
  assert(/category = 'bakery'/.test(v1.answer), "CO-46: SQL answer keeps category = 'bakery'");

  /* JM-49: unknown learn-bogus redirects cleanly to Japanese desk without throwing */
  K.show("japanese", { page: "session", id: "learn-bogus" });
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
  eq(app.errors, [], "JM-49: learn-bogus causes zero errors");
  assert(W.location.hash === "#/subject/ja", "JM-49: learn-bogus lands on #/subject/ja, got " + W.location.hash);

  /* JM-45: ✕ on practice-H1 and zero-answer learn-H1 returns to #/ref/ja/H1 */
  K.show("japanese", { page: "session", id: "practice-H1" });
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
  const closePr = q("#main [data-ui~='ja.exit']");
  assert(closePr, "JM-45: practice-H1 close button present");
  closePr.click();
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
  eq(W.location.hash, "#/ref/ja/H1", "JM-45: ✕ on practice-H1 returns to lesson H1");

  K.show("japanese", { page: "session", id: "learn-H1" });
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
  const closeLn = q("#main [data-ui~='ja.exit']");
  assert(closeLn, "JM-45: learn-H1 close button present");
  closeLn.click();
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
  eq(W.location.hash, "#/ref/ja/H1", "JM-45: ✕ on zero-answer learn-H1 returns to lesson H1");

  /* SY-35, JM-46, JM-47: seed 2 due kana facets, test redraw counter/chip, end-card + Log, and Try-misses-again ✕ */
  K.ja.startLesson("H1");
  const st = K.ja.peek();
  Object.keys(st.facets).forEach((k) => { st.facets[k].due = "2099-01-01"; });
  const dueKeys = ["k:あ|R", "k:い|R"];
  dueKeys.forEach((k) => { st.facets[k] = { due: "2026-12-01", reps: 1, lapses: 0, s: 1, d: 5, ivl: 1 }; });
  K.store.save();

  K.show("japanese", { page: "session", id: "reviews" });
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
  const prog1 = q("#main [data-ui~='ja.progress']").textContent.trim();
  eq(prog1, "1 / 2", "SY-35: initial review progress is 1 / 2");

  /* Submit wrong answer for item 1 so we have 1 answered + 1 miss */
  const submitWrong = async () => {
    const dunno = q("#main [data-ui~='ja.dont-know']");
    if (dunno) { dunno.click(); await app.settle(); return; }
    const inp = q("#main [data-ui~='ja.answer']");
    const chk = q("#main [data-ui~='ja.check']");
    if (inp && chk) {
      inp.value = "zzz";
      inp.dispatchEvent(new W.Event("input", { bubbles: true }));
      chk.click();
      await app.settle();
      return;
    }
    const wrong = qa("#main [data-ui~='ja.option']").find((b) => b.textContent.trim() !== "a" && b.textContent.trim() !== "i");
    assert(wrong, "review option/input present");
    wrong.click();
    await app.settle();
  };
  await submitWrong();
  const nxt1 = q("#main [data-ui~='ja.next']");
  if (nxt1) { nxt1.click(); await app.settle(); }

  /* SY-35: in-place redraw keeps counter at 2 / 2 and shows NO Picked up chip */
  K.rerender();
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
  eq(q("#main [data-ui~='ja.progress']").textContent.trim(), "2 / 2", "SY-35: redraw preserves 2 / 2 progress instead of resetting to 1 / 1");
  assert(!/Picked up/.test(q("#main").textContent), "SY-35: in-place redraw does not display 'Picked up' chip");

  /* Answer item 2 to finish session */
  await submitWrong();
  const nxt2 = q("#main [data-ui~='ja.next']");
  if (nxt2) { nxt2.click(); await app.settle(); }
  await wait(30);

  /* JM-46: end card + Log files human skill name, no answer leak, and lesson H1 ref/link */
  const logBtn = q("#main [data-ui~='ja.log-error']");
  assert(logBtn, "JM-46: end card + Log button present for missed kana");
  logBtn.click();
  await app.settle();
  const logged = K.errorLog.all().filter((e) => e.subject === "ja");
  assert(logged.length >= 1, "JM-46: Japanese error logged");
  const item = logged[0];
  eq(item.topicRef, "H1", "JM-46: topicRef is lesson id H1, not raw k:あ");
  assert(/Reading missed/.test(item.title) && !/\(a\)|\(i\)/.test(item.title), "JM-46: title uses Reading and does not leak reading answer: " + item.title);
  assert(!/\ba\b|\bi\b/.test(item.context || ""), "JM-46: context does not leak reading answer: " + item.context);
  eq(item.deepLink, { view: "ref", arg: { subject: "ja", ref: "H1" } }, "JM-46: deepLink points to lesson H1");

  /* JM-47: Try the misses again -> ✕ returns to end card without confirm or re-saving run; ✕ on end card exits */
  eq(K.sessions.run.get("ja:reviews"), null, "JM-47: finished session dropped ja:reviews run");
  const retryBtn = q("#main [data-ui~='ja.retry-misses']");
  assert(retryBtn, "JM-47: Try the misses again button present");
  retryBtn.click();
  await app.settle();
  const closeRetry = q("#main [data-ui~='ja.exit']");
  assert(closeRetry, "JM-47: ✕ present during retry");
  closeRetry.click();
  await app.settle();
  assert(!q(".k-dialog-overlay"), "JM-47: ✕ during retry opens no leave-confirm dialog");
  eq(K.sessions.run.get("ja:reviews"), null, "JM-47: ✕ during retry never re-saves finished run");
  assert(q("#main [data-ui~='ja.runner']").getAttribute("data-done") === "1", "JM-47: ✕ during retry returns to finished end card");
  q("#main [data-ui~='ja.exit']").click();
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
  eq(W.location.hash, "#/subject/ja", "JM-47: ✕ on finished end card exits cleanly");

  /* JM-50: .k-ja-side align-self: start in css/views/japanese.css */
  const jaCss = read("css/views/japanese.css");
  assert(/\.k-ja-side\s*\{\s*align-self:\s*start/.test(jaCss), "JM-50: .k-ja-side uses align-self: start");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 5).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE211 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE211 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();

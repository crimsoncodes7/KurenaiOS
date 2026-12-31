/* Kurenai OS — smoke206.test.js
   Phase 3 Wave 1 N1 regressions (neon/phase3-wave1-n1, 9 P1s):

     A · Zero boot JS growth (<= 5,390,002 B), gen_lazy_index --check,
         gen_badge_small --check (254 badges), and run_smoke discovery
     B · EX-54: viewed-but-unmarked parts ({}) are never 0 marks; explicit 0
         counts via _zero; Finish and log warns cleanly on unmarked parts
     C · EX-59: Ink Text tool commits typed table cells and free text when
         tapping another cell/spot; Escape still discards
     D · EX-63: Files writing() and withWriting() find file:<fileId>: ink
         even after alsoPaper merges a past paper with the same bytes
     E · ST-44: Error Log inline pill Undo only removes entries created in
         this session, never older annotated entries
     F · MI-27 & CO-43: .k-topic-tabrow wraps cleanly onto 2 rows at <= 700px
         across Mind, Code, and Japanese (#/ref/ja/*)
     G · EX-52: compact ⋯ header menu on exam pages/Revise, ‹ Papers kept
         visible, and deep-linked non-PHONE sections keep their own row
     H · CARBON-4-pre-1 & AG-39: saved VN/Games mount vault.watch-field in
         taxonomy; all 254 sm/ badges exist + one-shot onerror fallback

   Run: node tools/smoke206.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { boot } = require("./lib/app-harness");

const ROOT = path.resolve(__dirname, "..");
const BOOT_CAP = 5390002;
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) {
  if (JSON.stringify(a) !== JSON.stringify(b)) {
    throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b));
  }
}

let app, K, D, W;
const q = (s, r) => (r || D).querySelector(s);
const qa = (s, r) => Array.from((r || D).querySelectorAll(s));

step("boot", async () => {
  app = await boot({ eager: true, clock: "2026-12-05T12:00:00" });
  K = app.KOS;
  D = app.document;
  W = app.window;
  await app.settle();
  eq(app.errors, [], "boot errors");
});

/* ---------------- A · Boot budget, generators & discovery ---------------- */
step("A · Zero boot JS growth (<= 5,390,002 B), generators current & run_smoke discovery", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) {
    for (const s of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(s[1]);
  }
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((s) => !/^https?:/.test(s) && s !== "js/env.local.js");
  const bootBytes = all.filter((s) => !held.has(s)).reduce((n, s) => n + fs.statSync(path.join(ROOT, s)).size, 0);
  assert(bootBytes <= BOOT_CAP, "bootBytes must stay <= " + BOOT_CAP + " B: got " + bootBytes);

  const gl = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(gl.status === 0, "gen_lazy_index --check failed: " + gl.stdout + gl.stderr);

  const gb = spawnSync("python3", [path.join(ROOT, "tools/gen_badge_small.py"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(gb.status === 0 && /all 254 badges have a 192 px copy/.test(gb.stdout), "gen_badge_small --check failed: " + gb.stdout + gb.stderr);

  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke206/.test(ls.stdout), "run_smoke --list must discover smoke206");
});

/* ---------------- B · EX-54 ---------------- */
step("B · EX-54: unmarked {} parts are null (not 0), explicit 0 works, Finish warns on unmarked parts", async () => {
  const a = K.exams.add({ preset: "ocr-f201", tier: "real_exam", title: "EX-54 F201", date: "2027-01-15" }, { quiet: true });
  const paper = K.examPaper.build(a, 1);
  const q0 = paper.questions[0];

  /* Empty {} from merely viewing a part must never count as 0 marks */
  const emptyAtt = K.examPaper.toAttempt(paper, { [q0.n]: { 0: {} } }, { timed: true, mins: 60 });
  eq(emptyAtt.marks, null, "empty {} tick object yields marks: null");
  eq(emptyAtt.questions[0].got, null, "empty {} tick object yields q0.got: null");
  eq(K.examPaper.partMarked({}), false, "partMarked({}) is false");

  /* Explicit zero (_zero: true) DOES count as marked 0 */
  const zeroAtt = K.examPaper.toAttempt(paper, { [q0.n]: { 0: { _zero: true } } }, { timed: true, mins: 60 });
  eq(zeroAtt.marks, 0, "explicit _zero yields marks: 0");
  eq(zeroAtt.questions[0].got, 0, "explicit _zero yields q0.got: 0");
  eq(K.examPaper.partMarked({ _zero: true }), true, "partMarked({_zero:true}) is true");

  /* UI flow: viewing part 1 must not mutate M.ticks; Finish and log warns cleanly */
  K.show("exams", { id: a.id, tab: "paper", sub: "1" }); await app.settle();
  q("[data-ui~='exams.timed-start']").click(); await app.settle();
  q("[data-ui~='exams.tend']").click(); await app.settle();
  q("[data-ui~='ui.confirm-yes']").click(); await app.settle();
  const sess = K.store.state.ui.examSits[a.id + "|1"];
  assert(sess && sess.marking && Object.keys(sess.marking.ticks || {}).length === 0, "rendering marking screen does not mutate M.ticks with {}");

  const trBefore = K.tracker.all().length;
  q("[data-ui~='exams.tally-log']").click(); await app.settle();
  const warnDlg = q("[data-ui~='ui.confirm']");
  assert(warnDlg && /None of the \d+ parts are marked/i.test(warnDlg.textContent), "0-marked Finish warns clearly");
  q("[data-ui~='ui.confirm-no']").click(); await app.settle();
  eq(K.tracker.all().length, trBefore, "Keep marking cancels without logging");
  assert(!!K.store.state.ui.examSits[a.id + "|1"], "Keep marking preserves marking session");

  /* Confirm logging with 0 marked -> marks: null, not 0/60 */
  q("[data-ui~='exams.tally-log']").click(); await app.settle();
  q("[data-ui~='ui.confirm-yes']").click(); await app.settle();
  eq(K.tracker.all().length, trBefore + 1, "confirming logs one attempt");
  const unmRec = K.tracker.all().slice(-1)[0];
  eq(unmRec.marks, null, "unmarked sitting logs marks: null");
  assert(/Not yet marked/i.test(unmRec.notes || ""), "unmarked attempt notes state it is not yet marked");

  /* Partial marking: tick 1 chip on part 1, Finish warns with unmarked count, confirm records partial note */
  K.show("exams", { id: a.id, tab: "paper", sub: "1" }); await app.settle();
  q("[data-ui~='exams.timed-start']").click(); await app.settle();
  q("[data-ui~='exams.tend']").click(); await app.settle();
  q("[data-ui~='ui.confirm-yes']").click(); await app.settle();
  const chip = q("[data-ui~='exams.mchip']:not([disabled])");
  assert(chip, "first part has a mark chip");
  chip.click(); await app.settle();
  const trBefore2 = K.tracker.all().length;
  q("[data-ui~='exams.tally-log']").click(); await app.settle();
  const partialDlg = q("[data-ui~='ui.confirm']");
  assert(partialDlg && /\d+ of \d+ parts are not marked/i.test(partialDlg.textContent), "partial-marked Finish warns with unmarked part count");
  q("[data-ui~='ui.confirm-yes']").click(); await app.settle();
  eq(K.tracker.all().length, trBefore2 + 1, "confirming partial logs one attempt");
  const partRec = K.tracker.all().slice(-1)[0];
  assert(partRec.marks > 0 && /Partially marked/i.test(partRec.notes || ""), "partial attempt records clear partial-mark note");

  K.exams.remove(a.id);
});

/* ---------------- C · EX-59 ---------------- */
step("C · EX-59: Ink Text tool commits table cells & free text on tap-away; Escape discards", async () => {
  const host = D.createElement("div");
  D.body.appendChild(host);
  const dk = K.inkUI.desk();
  const page = {
    id: "ex59-p1", doc: "topic:compsci:4.5.4.1",
    items: [{ id: "tbl1", k: "table", x: 50, y: 50, cw: [100, 100, 100], rh: [40, 40], c: [["", "", ""], ["", "", ""]] }]
  };
  const sf = K.inkUI.surface(host, page, dk);

  const ta1 = sf._textAt({ x: 80, y: 70 });
  ta1.value = "A1";
  const ta2 = sf._textAt({ x: 180, y: 70 });
  ta2.value = "B1";
  const ta3 = sf._textAt({ x: 280, y: 70 });
  ta3.value = "C1";
  sf._closeText();
  eq(page.items.find((x) => x.id === "tbl1").c[0], ["A1", "B1", "C1"], "tapping across table cells commits every cell");

  /* Re-tapping cell (0,0) reads back the committed value; Escape discards edit */
  const taAgain = sf._textAt({ x: 80, y: 70 });
  eq(taAgain.value, "A1", "re-tapping committed cell loads A1");
  taAgain.value = "DISCARD_ME";
  taAgain.dispatchEvent(new W.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  eq(page.items.find((x) => x.id === "tbl1").c[0][0], "A1", "Escape still discards open cell edits");

  /* Free text boxes: tapping a second spot keeps the first box too */
  const f1 = sf._textAt({ x: 100, y: 300 });
  f1.value = "hello";
  const f2 = sf._textAt({ x: 100, y: 400 });
  f2.value = "world";
  sf._closeText();
  const texts = page.items.filter((x) => x.k === "text").map((x) => x.s);
  eq(texts, ["hello", "world"], "tapping to a second free-text spot keeps the first box");
  host.remove();
});

/* ---------------- D · EX-63 ---------------- */
step("D · EX-63: Files detects and exports file:<fileId>: ink even after alsoPaper merges", async () => {
  const fid = "fid_ex63_smoke206";
  const pid = "pap_ex63_smoke206";
  await new Promise((res, rej) => K.ink.savePage(
    { id: "p1", doc: "file:" + fid + ":default", n: 0, items: [{ k: "pen", id: "s1", p: [0, 0, 10, 10] }] },
    (e) => e ? rej(e) : res()
  ));
  const plain = { store: "files", fileId: fid, name: "worksheet.pdf", mime: "application/pdf", alsoPaper: null };
  const merged = { store: "files", fileId: fid, name: "worksheet.pdf", mime: "application/pdf", alsoPaper: pid };
  eq(K.files.writing(plain), 1, "plain file writing() sees file:<fileId>:default");
  eq(K.files.writing(merged), 1, "merged file (with alsoPaper) writing() still sees file:<fileId>:default");

  await new Promise((res, rej) => K.ink.savePage(
    { id: "p2", doc: "paper:" + pid + ":att1", n: 0, items: [{ k: "pen", id: "s2", p: [0, 0, 20, 20] }] },
    (e) => e ? rej(e) : res()
  ));
  eq(K.files.writing(merged), 2, "merged file writing() counts both file: and paper:<alsoPaper>: without duplicates");

  /* Verify withWriting resolves ink:true on a merged record whose writing lives under file:<fileId>:default */
  const fidOnly = "fid_ex63_export";
  await new Promise((res, rej) => K.ink.savePage(
    { id: "p3", doc: "file:" + fidOnly + ":default", n: 0, items: [{ k: "pen", id: "s3", p: [0, 0, 15, 15] }] },
    (e) => e ? rej(e) : res()
  ));
  const mergedOnlyFileInk = { store: "files", fileId: fidOnly, name: "sheet.pdf", mime: "application/pdf", alsoPaper: "pap_empty_99" };
  const origFlatten = K.inkExport && K.inkExport.flattenPDF;
  K.inkExport = K.inkExport || {};
  K.inkExport.flattenPDF = async () => new Uint8Array([37, 80, 68, 70]);
  const fakeBlob = { type: "application/pdf", arrayBuffer: async () => new ArrayBuffer(4) };
  try {
    const out = await K.files.withWriting(mergedOnlyFileInk, fakeBlob);
    eq(out.ink, true, "withWriting finds file:<fileId>:default ink on merged file");
    assert(/with my writing/.test(out.name), "withWriting names the flattened PDF cleanly");
  } finally {
    if (origFlatten) K.inkExport.flattenPDF = origFlatten;
  }
});

/* ---------------- E · ST-44 ---------------- */
step("E · ST-44: Error Log inline pill Undo never deletes an older annotated entry", async () => {
  const E = K.errorLog;
  K.store.state.errorLog = { v: 1, items: [], settings: { autoLogQuiz: false } };

  const old = E.add({ subject: "compsci", topicRef: "4.2.1.2", source: "exam", title: "Base case", dedupeKey: "exam:cs:4.2.1.2:q1" });
  E.update(old.id, { wrongNote: "Forgot base case", ruleNote: "Write base case first", mistakeTypes: ["careless"] });

  /* Adopted existing entry (manual & auto): NO Undo button */
  const pillManual = E.inlinePill({ subject: "compsci", topicRef: "4.2.1.2", source: "exam", title: "Base case", dedupeKey: "exam:cs:4.2.1.2:q1" }, { hook: "quiz.log-error", undoHook: "quiz.log-undo" });
  assert(/Logged/i.test(pillManual.textContent), "adopted entry shows Logged · Tag reason");
  eq(pillManual.querySelector("[data-ui~='quiz.log-undo']"), null, "adopted older entry has NO inline Undo button (manual)");

  const pillAutoExisting = E.inlinePill({ subject: "compsci", topicRef: "4.2.1.2", source: "exam", title: "Base case", dedupeKey: "exam:cs:4.2.1.2:q1" }, { auto: true, hook: "quiz.log-error", undoHook: "quiz.log-undo" });
  eq(pillAutoExisting.querySelector("[data-ui~='quiz.log-undo']"), null, "adopted older entry has NO inline Undo button (auto)");
  assert(!!E.get(old.id) && E.get(old.id).wrongNote === "Forgot base case", "older annotated entry remains intact");

  /* Newly created entry via tap: Undo IS shown and removes only that new entry */
  const pillFresh = E.inlinePill({ subject: "compsci", topicRef: "4.2.1.2", source: "exam", title: "Fresh miss", dedupeKey: "exam:cs:4.2.1.2:q2" }, { hook: "quiz.log-error", undoHook: "quiz.log-undo" });
  pillFresh.querySelector("[data-ui~='quiz.log-error']").click();
  eq(E.openCount(), 2, "tapping + Log mistake adds fresh entry");
  const undoFresh = pillFresh.querySelector("[data-ui~='quiz.log-undo']");
  assert(!!undoFresh, "freshly logged entry offers inline Undo");
  undoFresh.click();
  eq(E.openCount(), 1, "inline Undo removes only the freshly created entry");
  assert(!!E.get(old.id), "older annotated entry is untouched after fresh Undo");

  /* Newly created entry via auto: Undo IS shown and removes it */
  const pillAutoNew = E.inlinePill({ subject: "compsci", topicRef: "4.2.1.2", source: "quiz", title: "Auto miss", dedupeKey: "quiz:cs:4.2.1.2:q3" }, { auto: true, hook: "quiz.log-error", undoHook: "quiz.log-undo" });
  eq(E.openCount(), 2, "auto mode creates fresh entry");
  const undoAuto = pillAutoNew.querySelector("[data-ui~='quiz.log-undo']");
  assert(!!undoAuto, "auto-created fresh entry offers inline Undo");
  undoAuto.click();
  eq(E.openCount(), 1, "auto-created Undo removes only that entry");
  assert(!!E.get(old.id), "older entry still intact");
});

/* ---------------- F · MI-27 & CO-43 ---------------- */
step("F · MI-27 & CO-43: .k-topic-tabrow wraps cleanly at <= 700px across Mind, Code & Japanese", async () => {
  const studyCss = fs.readFileSync(path.join(ROOT, "css/views/study.css"), "utf8");
  const m700 = studyCss.slice(studyCss.indexOf("@media (max-width: 700px)"));
  assert(/\.k-topic-tabrow\s*\{[^}]*flex-wrap:\s*wrap/.test(m700), "study.css @media (max-width: 700px) wraps .k-topic-tabrow");
  assert(/\.k-topic-tabrow\s*>\s*\.k-scroller\s*\{[^}]*flex:\s*1\s+0\s+100%/.test(m700), "study.css gives .k-scroller full row 1 width at <= 700px");
  assert(/\.k-topic-more:empty\s*\{\s*display:\s*none;?\s*\}/.test(m700), "study.css hides empty .k-topic-more at <= 700px");

  const mindCss = fs.readFileSync(path.join(ROOT, "css/views/mind.css"), "utf8");
  const codeCss = fs.readFileSync(path.join(ROOT, "css/views/code.css"), "utf8");
  const jaCss = fs.readFileSync(path.join(ROOT, "css/views/japanese.css"), "utf8");
  assert(/\.k-mind-headtools\s*\{[^}]*margin-inline-start:\s*auto/.test(mindCss), "mind.css aligns .k-mind-headtools with margin-inline-start: auto");
  assert(/\.k-cx-mode\s*\{[^}]*margin-inline-start:\s*auto/.test(codeCss), "code.css aligns .k-cx-mode with margin-inline-start: auto");
  assert(/\.k-ja-mode\s*\{[^}]*margin-inline-start:\s*auto/.test(jaCss), "japanese.css aligns .k-ja-mode with margin-inline-start: auto");

  /* Verify Mind, Code, and Japanese topic pages all mount .k-scroller + mode switch in .k-topic-tabrow */
  K.show("ref", { subject: "mind", ref: "F1.1" }); await app.settle();
  const mRow = q(".k-topic-tabrow");
  assert(mRow && mRow.querySelector(".k-scroller") && mRow.querySelector("[data-ui~='mind.mode']"), "Mind topic mounts scroller + mode switch in .k-topic-tabrow");

  K.show("ref", { subject: "code", ref: "1.1" }); await app.settle();
  const cRow = q(".k-topic-tabrow");
  assert(cRow && cRow.querySelector(".k-scroller") && cRow.querySelector("[data-ui~='code.mode']"), "Code topic mounts scroller + mode switch in .k-topic-tabrow");

  K.show("ref", { subject: "ja", ref: "H1" }); await app.settle();
  const jRow = q(".k-topic-tabrow");
  assert(jRow && jRow.querySelector(".k-scroller") && jRow.querySelector("[data-ui~='ja.mode']"), "Japanese topic mounts scroller + mode switch in .k-topic-tabrow");
});

/* ---------------- G · EX-52 ---------------- */
step("G · EX-52: compact ⋯ header menu, ‹ Papers preserved, non-PHONE deep-link row at <= 700px", async () => {
  const examsCss = fs.readFileSync(path.join(ROOT, "css/views/exams.css"), "utf8");
  const m700 = examsCss.slice(examsCss.indexOf("@media (max-width: 700px)"));
  assert(/\.k-xs-head\[data-phone-menu\]\s+\.k-ex-actions\s*\{\s*display:\s*none;?\s*\}/.test(m700), "exams.css only hides .k-ex-actions when data-phone-menu is present");
  assert(/\.k-xs-headr\s*>\s*\.k-xs-headmore\s*\{[^}]*display:\s*inline-flex/.test(m700), "exams.css displays compact ⋯ menu at <= 700px");
  for (const sec of ["plan", "questions", "cards", "papers", "day"]) {
    assert(new RegExp("\\[data-section=\"" + sec + "\"\\]\\s*\\{\\s*--o:\\s*\\d+").test(m700), "exams.css defines phone order --o for " + sec);
  }

  const a = K.exams.add({ preset: "ocr-f201", tier: "real_exam", title: "EX-52 F201", date: "2027-01-15" }, { quiet: true });

  /* Today & Revise carry data-phone-menu and exams.phone-more */
  K.show("exams", { id: a.id, tab: "today" }); await app.settle();
  assert(q("[data-ui~='exams.ahead'][data-phone-menu]") && q("[data-ui~='exams.phone-more']"), "Today header exposes compact phone ⋯ menu");

  K.show("exams", { id: a.id, tab: "revise" }); await app.settle();
  const revMore = q("[data-ui~='exams.phone-more']");
  assert(q("[data-ui~='exams.ahead'][data-phone-menu]") && revMore, "Revise header exposes compact phone ⋯ menu");
  revMore.click(); await app.settle();
  const menuText = (q("[data-ui~='ui.menu']") || D.body).textContent;
  assert(/Card drill/.test(menuText) && /Print the guide/.test(menuText) && /Edit scope/.test(menuText) && /Log a result/.test(menuText), "Revise phone ⋯ menu contains Card drill, Print, Edit scope & Log a result");

  /* Paper view does NOT set data-phone-menu so ‹ Papers stays visible */
  K.show("exams", { id: a.id, tab: "paper", sub: "1" }); await app.settle();
  const pHead = q("[data-ui~='exams.ahead']");
  assert(pHead && !pHead.hasAttribute("data-phone-menu") && q("[data-ui~='exams.paper-back']"), "Paper view keeps ‹ Papers visible without data-phone-menu");

  /* Deep-linked non-PHONE sections render their own row with data-phone and aria-current */
  for (const sec of ["papers", "plan", "questions", "day"]) {
    K.show("exams", { id: a.id, tab: sec }); await app.settle();
    const row = q("[data-ui~='exams.section'][data-section='" + sec + "']");
    assert(row && row.hasAttribute("data-phone") && row.getAttribute("aria-current") === "page", "deep-linked " + sec + " keeps its own phone row");
  }

  K.exams.remove(a.id);
});

/* ---------------- H · CARBON-4-pre-1 & AG-39 ---------------- */
step("H · CARBON-4-pre-1 (saved VN/Game watch-field) & AG-39 (all 254 sm/ badges + onerror fallback)", async () => {
  const M = K.mediadb;
  const addRec = (row) => new Promise((r, j) => M.add(M.normalise(row), (err, rec) => err ? j(err) : r(rec)));
  const getRec = (id) => new Promise((r, j) => M.get(id, (err, rec) => err ? j(err) : r(rec)));

  const vnRec = await addRec({ module: "vn", title: "Smoke206 VN", status: "inProgress" });
  K.mediaEditors.vn(await getRec(vnRec.id), () => {}); await app.settle();
  let dlg = qa("[data-ui~='vault.editor']").pop();
  assert(dlg && dlg.querySelector("[data-edit-section='taxonomy'] [data-ui~='vault.watch-field']"), "saved VN mounts vault.watch-field in taxonomy");
  qa("button", dlg).find((b) => b.textContent === "Cancel").click(); await app.settle();

  const gameRec = await addRec({ module: "game", title: "Smoke206 Game", status: "inProgress" });
  K.mediaEditors.game(await getRec(gameRec.id), () => {}); await app.settle();
  dlg = qa("[data-ui~='vault.editor']").pop();
  assert(dlg && dlg.querySelector("[data-edit-section='taxonomy'] [data-ui~='vault.watch-field']"), "saved Game mounts vault.watch-field in taxonomy");
  qa("button", dlg).find((b) => b.textContent === "Cancel").click(); await app.settle();

  /* AG-39: all 254 badge defs exist in assets/app/img/sm/ + one-shot error fallback */
  const artSet = new Set(W.KOS_ACH_ART || []);
  const defs = K.achievements.defs().filter((d) => d.art && artSet.has(d.art));
  eq(defs.length, 254, "254 listed achievement & badge art defs");
  const missing = defs.filter((d) => !fs.existsSync(path.join(ROOT, "assets/app/img/sm", d.art + ".webp")));
  eq(missing.map((d) => d.art), [], "zero missing sm/ badge copies");

  const unitDef = defs.find((d) => d.art.startsWith("app.badge."));
  assert(unitDef, "found an app.badge.* def");
  const v = K.achievements.viewOf(unitDef, K.achievements.makeCtx(), 0);
  const img = K.achUI.medal(v, { size: "base" }).querySelector("img");
  eq(img.getAttribute("src"), "assets/app/img/sm/" + unitDef.art + ".webp", "small app.badge.* medal reads sm/ copy");
  img.dispatchEvent(new W.Event("error"));
  eq(img.getAttribute("src"), "assets/app/img/" + unitDef.art + ".webp", "error falls back once to full art");
  img.setAttribute("src", "sentinel.webp");
  img.dispatchEvent(new W.Event("error"));
  eq(img.getAttribute("src"), "sentinel.webp", "fallback is strictly one-shot");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); }
    catch (e) {
      failed++;
      console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 6).join("\n       "));
    }
  }
  console.log(failed ? "\nsmoke206: " + failed + " failed" : "\nsmoke206: all " + steps.length + " passed");
  process.exit(failed ? 1 : 0);
})();

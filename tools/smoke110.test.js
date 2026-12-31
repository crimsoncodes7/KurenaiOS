/* Kurenai OS — smoke110.test.js
   Mind (roadmap 5.9, design turn 32): the registry and the pages.

     A · THE REGISTRY. Mind is a subject (`mind`, not an exam subject) in the study-space group
         with Code and Japanese; the --mind hue and its ink are tokens in Graphite and in every
         theme block; the spine carries every released lesson as a leaf.
     B · THE ROUTES. #/subject/mind (the desk), #/ref/mind/<lesson> (a lesson, a checkpoint) and
         every #/mind/<page> render their own hooks with no error; Study is lit on the rail, the
         subject pills are the study spaces, and Mind's own pages have no spine.
     C · THE DESK READS AS EVERY DESK. Its hero is the shared mastery ring (a percentage, as
         Code's and Japanese's), with no streak of its own (decision C), and a lesson page carries
         Mind's Ask Kurenai in the inspector rather than the generic exam strip.
     D · A RENDER WRITES NOTHING. Drawing the desk, the path, the Journal, the positions and a
         lesson leaves state.mind as it was (invariant 137: reads write nothing).

   Run: node tools/smoke110.test.js                                                            */
"use strict";
const fs = require("fs");
const path = require("path");
const { boot, ROOT } = require("./lib/app-harness");

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }

step("A · Mind is a study space, not an exam subject", async (app) => {
  const S = app.KOS.subjects;
  assert(S.ids().indexOf("mind") >= 0, "ids: " + S.ids());
  assert(S.ids("exam").indexOf("mind") < 0, "Mind is not an exam subject");
  assert(S.hue("mind") === "var(--mind)", "Mind's hue is the --mind role");
  const n = app.KOS.mind.lessons().length;
  assert(n >= 8 && app.KOS.hub.LEAVES.mind.length === n, "every released lesson is a leaf: " + app.KOS.hub.LEAVES.mind.length + " of " + n);
});
step("A · the --mind hue is a token in Graphite and every theme", () => {
  const tokens = fs.readFileSync(path.join(ROOT, "css/tokens.css"), "utf8");
  assert(/--mind:/.test(tokens) && /--mind-ink:/.test(tokens), "Graphite carries --mind and --mind-ink");
  const themes = fs.readFileSync(path.join(ROOT, "css/themes.css"), "utf8");
  const blocks = themes.match(/:root\[data-theme="[\w-]+"\][^{]*\{[^}]*\}/g) || [];
  assert(blocks.length >= 2, "theme blocks found (Dusk and Dawn since the cull, W5): " + blocks.length);
  blocks.forEach((b) => assert(/--mind:/.test(b) && /--mind-ink:/.test(b), "a theme without --mind: " + b.slice(0, 60)));
});
step("B · routes: the desk, a lesson, the checkpoint and every Mind page", async (app) => {
  const K = app.KOS;
  for (const [v, a, id, spine] of [["subject", "mind", "mind.hero", true], ["ref", { subject: "mind", ref: "F1.1" }, "mind.ask-open", true],
    ["ref", { subject: "mind", ref: "F1.8" }, "study.grid", true],
    ["mind", { page: "path" }, "mind.path-card", false], ["mind", { page: "journal" }, "ui.page-head", false],
    ["mind", { page: "positions" }, "ui.page-head", false], ["mind", { page: "daily" }, "mind.daily-strip", false]]) {
    K.show(v, a); await app.settle();
    assert(app.document.querySelector('[data-ui~="' + id + '"]'), v + " " + JSON.stringify(a) + " did not render " + id);
    assert(app.document.querySelector('[data-ui~="shell.rail-item"][data-section="study"][aria-current="page"]'), v + " " + JSON.stringify(a) + " does not light Study");
    const pills = [...app.document.querySelectorAll("#subnav [data-ui~='shell.subnav-item']")].map((b) => b.textContent.trim());
    assert(pills.some((t) => /Mind/.test(t)) && pills.some((t) => /Japanese/.test(t)) && !pills.some((t) => /Maths|Mathematics|Computer Science/.test(t)),
      v + ": the subject pills are not the study spaces: " + pills.join(", "));
    if (!spine) assert(app.document.querySelector("#cols").getAttribute("data-tree") === "none", v + " " + JSON.stringify(a) + " keeps the spine");
    if (v === "mind" && a.page === "daily") { K.show("subject", "mind"); await app.settle(); }
  }
  assert(app.errors.length === 0, "errors: " + app.errors.join(" | "));
});
step("C · the desk's hero is the shared mastery ring, with no streak", async (app) => {
  const K = app.KOS;
  K.show("subject", "mind"); await app.settle();
  const ring = app.document.querySelector('[data-ui~="mind.hero"] .k-subj-ring');
  assert(ring && /% mastery$/.test(ring.getAttribute("aria-label")), "the ring is a mastery percentage: " + (ring && ring.getAttribute("aria-label")));
  assert(/^--p: \d+%/.test(ring.getAttribute("style") || ""), "and it is drawn by --p");
  assert(!/streak/i.test(app.document.querySelector('[data-ui~="mind.hero"]').textContent), "Mind has no streak of its own");
});
step("C · a lesson's inspector carries Mind's Ask Kurenai, not the generic exam strip", async (app) => {
  const K = app.KOS;
  K.show("ref", { subject: "mind", ref: "F1.1" }); await app.settle();
  assert(!app.document.querySelector('[data-ui~="asst.ctx"]'), "the generic strip is gone");
  K.show("ref", { subject: "ja", ref: "H1" }); await app.settle();
  assert(app.document.querySelector('[data-ui~="asst.ctx"]') || !K.assistant, "other subjects keep theirs");
});
step("D · drawing the desk and the reading pages writes nothing", async (app) => {
  const K = app.KOS;
  K.show("home"); await app.settle();
  const before = JSON.stringify(K.store.state.mind || null);
  for (const [v, a] of [["subject", "mind"], ["mind", { page: "path" }], ["mind", { page: "journal" }],
    ["mind", { page: "positions" }], ["ref", { subject: "mind", ref: "F1.8" }]]) {
    K.show(v, a); await app.settle();
    assert(JSON.stringify(K.store.state.mind || null) === before, v + " " + JSON.stringify(a) + " changed the Mind record");
  }
});
step("E · Mind batch 6 regressions (#539 #551 #552 #553 #554 #555 #557 #559)", async (app) => {
  const K = app.KOS, doc = app.document;
  const css = fs.readFileSync(path.join(ROOT, "css/views/mind.css"), "utf8");

  /* #557: empty Positions sends a beginner to F1.1, naming F1.7 as where positions begin */
  K.show("mind", { page: "positions" }); await app.settle();
  const posMain = doc.getElementById("main");
  assert(/Your first position comes in F1\.7\.\s*Start with F1\.1/.test(posMain.textContent), "557 body: " + posMain.textContent);
  const posBtn = posMain.querySelector("button.k-btn--primary");
  assert(posBtn && /F1\.1/.test(posBtn.textContent), "557 button: " + (posBtn && posBtn.textContent));
  posBtn.click(); await app.settle();
  assert(K.currentNav().viewId === "ref" && K.currentNav().arg.ref === "F1.1", "557 button opens F1.1");

  /* #559: Path headings have bottom gap, locked crossing is plain text, last card stays 1 column */
  K.show("mind", { page: "path" }); await app.settle();
  const xLock = doc.querySelector('[data-ui~="mind.start-crossing"][data-state="locked"]');
  assert(xLock && xLock.classList.contains("k-mind-xlock") && !xLock.classList.contains("k-btn"), "559 locked crossing is plain text button");
  assert(xLock.querySelector('[data-ui~="study.lock-foot"]'), "559 locked crossing keeps studyLock foot");
  xLock.click(); await app.settle();
  assert(doc.querySelector('[data-ui~="study.lock-dialog"]'), "559 locked crossing still opens lock dialog");
  K.ui.closeDialogs(); await app.settle();
  assert(/\.k-mind-hsec\s*\{[^}]*gap:\s*var\(--sp-12\)/.test(css), "559 heading gap below");
  assert(!/\.k-mind-pgrid\s*>\s*:last-child:nth-child/.test(css) && /\.k-mind-pcard\[data-layout="wide"\]\s*\{[^}]*grid-column:\s*1\s*\/\s*-1/.test(css), "559 single cards do not stretch");

  /* #551, #552, #553, #555: Daily 15 width, phone header/stacking, honest parts/total, no empty span */
  assert(/\.k-mind-run\s*\{[^}]*inline-size:\s*100%/.test(css), "551 .k-mind-run has inline-size: 100%");
  assert(/\.k-mind-run-b\s*\{[^}]*flex-direction:\s*column/.test(css) && /\.k-mind-run-b\s*>\s*\.k-mind-thumb\s*\{[^}]*margin-block-start:\s*auto/.test(css), "552 phone stack + pinned button");
  assert(!/align-content:\s*space-between/.test(css), "552 no space-between gaps");
  K.show("mind", { page: "daily" }); await app.settle();
  const run = doc.querySelector('[data-ui~="mind.daily-run"]');
  assert(run && run.hasAttribute("data-phone-notitle"), "552 Daily 15 suppresses duplicate phone title");
  const h1 = run.querySelector("h1");
  const parts = [...run.querySelectorAll(".k-mind-parts li")];
  assert(h1 && /About 11 minutes, two parts/.test(h1.textContent), "553 title totals non-empty parts: " + (h1 && h1.textContent));
  assert(parts.length === 2 && !parts.some((li) => /No cards due/.test(li.textContent)), "553 empty Reviews omitted");
  run.querySelector('[data-ui~="mind.daily-go"]').click(); await app.settle();
  const sitNext = doc.querySelector('[data-ui~="mind.sit-next"]');
  assert(sitNext && sitNext.parentElement.children.length === 1 && !sitNext.parentElement.classList.contains("k-mind-sitnav"), "555 sitting page 1 omits spacer span");
  sitNext.click(); await app.settle();
  const sitNext2 = doc.querySelector('[data-ui~="mind.sit-next"]');
  assert(sitNext2 && sitNext2.parentElement.children.length === 2 && sitNext2.parentElement.classList.contains("k-mind-sitnav"), "555 sitting page 2 shows back + next");
  if (K.focus && K.focus.endEarly) K.focus.endEarly({ confirmed: true, review: false });
  /* With a due card, Daily 15 returns to all three parts and fifteen minutes */
  const firstC = K.mind.lesson("F1.1").concepts[0];
  K.mind.introduce(firstC, "2020-01-01");
  delete K.store.state.ui.mind.daily;
  K.show("mind", { page: "daily" }); await app.settle();
  assert(/Fifteen minutes, in three parts/.test(doc.querySelector('[data-ui~="mind.daily-run"] h1').textContent) &&
    doc.querySelectorAll(".k-mind-parts li").length === 3, "553 all three parts show when cards are due");

  /* #539, #554, #555: Journal Big Question button, single-print 121-char Reflection, word-boundary ellipsis, capture footer */
  await new Promise((r) => K.mindJournal.ready(r));
  const longRefl = "This is a one hundred and twenty one character reflection written to test the title slicing behaviour and see how it wraps!";
  const longQ = "A Question about why a claim needs a reason, long enough to test card edges";
  const refl = await new Promise((r) => K.mindJournal.add({ kind: "reflection", text: longRefl }, (_, e) => r(e)));
  const qEnt = await new Promise((r) => K.mindJournal.add({ kind: "question", text: longQ }, (_, e) => r(e)));
  const expl = await new Promise((r) => K.mindJournal.add({ kind: "insight", title: "Explicit title", text: "Separate body text." }, (_, e) => r(e)));
  /* Storage untouched (invariant: issue 554 changes display only) */
  assert(refl.title === longRefl.slice(0, 120) && refl.text === longRefl, "554 stored record untouched");
  K.show("mind", { page: "journal" }); await app.settle();
  const reflCard = doc.querySelector('[data-id="' + refl.id + '"]');
  assert(reflCard && !reflCard.querySelector(".k-mind-entry-t") && reflCard.querySelector(".k-mind-entry-x").textContent === longRefl, "554 121-char Reflection prints text once without cut bold title");
  /* after a reload the store has trimmed a title cut at a space: still printed once */
  const spaced = "Because " + "reason ".repeat(16) + "and more to say after the cut, well past it.";
  const kept = K.mindJournal.normalise(JSON.parse(JSON.stringify(K.mindJournal.normalise({ kind: "reflection", text: spaced }))));
  assert(spaced[119] === " " && kept.title.length < 120, "the title really lost its last space: " + kept.title.length);
  assert(/…$/.test(K.mindPages.entryTitle(kept, 120)), "554 a trimmed title still counts as cut from the text: " + K.mindPages.entryTitle(kept, 120));
  assert(K.mindPages.entryTitle(expl, 120) === "Explicit title", "554 a title of its own is not");
  const explCard = doc.querySelector('[data-id="' + expl.id + '"]');
  assert(explCard && explCard.querySelector(".k-mind-entry-t").textContent === "Explicit title" && explCard.querySelector(".k-mind-entry-x").textContent === "Separate body text.", "554 explicit title still prints title + text");
  const clipped = K.mindPages.entryTitle(refl, 120);
  assert(/…$/.test(clipped) && !/wra/.test(clipped), "554 elsewhere title clips at word boundary with ellipsis: " + clipped);
  const bq = doc.querySelector('[data-ui~="mind.big-question"]');
  const bqBtn = bq && bq.querySelector("button");
  assert(bq && bq.querySelector(".k-mind-bq-pick").textContent === longQ && bqBtn && bqBtn.textContent === "Use this one", "539 Big Question wraps text and uses short button");
  bqBtn.click(); await app.settle();
  assert(K.mind.bq() && K.mind.bq().q === longQ, "539 Use this one sets Big Question");
  /* a Question with notes under it: the button stores the line the card shows, as Capture does */
  const multi = await new Promise((r) => K.mindJournal.add({ kind: "question", text: "Why keep promises?\nNotes: Kant says one thing, Mill another." }, (_, e) => r(e)));
  K.mind.setBq("", null); K.show("mind", { page: "journal" }); await app.settle();
  const bq2 = doc.querySelector('[data-ui~="mind.big-question"]');
  const shown = bq2.querySelector(".k-mind-bq-pick").textContent;
  bq2.querySelector("button").click(); await app.settle();
  assert(multi && shown === "Why keep promises?" && K.mind.bq().q === shown, "539 stores the first line it shows: " + shown + " / " + K.mind.bq().q);
  K.mindRun.capture(); await app.settle();
  const capFoot = doc.querySelector('[data-ui~="mind.sheet"][data-ui~="mind.capture"] .k-dialog-foot');
  assert(capFoot && capFoot.children.length === 1 && capFoot.firstElementChild.tagName === "BUTTON", "555 Quick capture footer omits spacer span");
  K.ui.closeDialogs(); await app.settle();
});

(async () => {
  let failed = 0;
  const app = await boot();
  for (const [name, fn] of steps) {
    try { await fn(app); console.log("  ok  " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + e.message); }
  }
  console.log("\n" + "=".repeat(30));
  if (failed) { console.log("SMOKE110 FAIL — " + failed + " step(s)"); process.exit(1); }
  console.log("SMOKE110 PASS — Mind's registry, routes and pages (" + steps.length + " steps).");
})();

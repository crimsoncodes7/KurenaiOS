/* Kurenai OS — smoke108.test.js
   Creatives (roadmap 5.7 item 3, docs/creatives-plan.md revision 2, design turn 31): the platform.

     A · THE REGISTRY. Six subjects, Creatives the sixth and not an exam subject; the --cr hue
         (Moegi) and its ink are tokens in Graphite and in every theme block; the spine carries
         every released lesson as a leaf, and every lesson holds its contract (studies with a
         given 80% and one variable, a check with "Good for this unit" and the later skills
         struck, notes pages with an expected beginner output, theory cards).
     B · THE ROUTES. The desk, a lesson, and every #/creatives/<page> render their own hooks with
         no error; Study is lit, and the pills are Creatives' own three spaces (invariant 156a; smoke271 holds the switch).
     C · A RENDER WRITES NOTHING. Drawing the desk and every reading page leaves the state as it
         was (invariant 154: reads write nothing).
     D · EVIDENCE, NOT CLAIMS (invariant 154). Reading every page ticks Notes; saving each study
         ticks Studies; a check is self-marked, "Not yet" ticks nothing and pays nothing, a pass
         ticks the check and pays 8 XP and 1 gold ONCE per study; a theory card rated ticks the
         fourth check and the lesson is done.
     E · PROJECTS AND DRILLS PAY ONCE. Every milestone pays the project once (150/40/+10); a
         drill batch pays 6 XP once a day per type; promoting pays nothing.
     F · PRIVATE BY DEFAULT (invariant 156). A desk never draws the Practice Log, only its counts;
         the Portfolio holds only promoted work; files stay in kurenai-os-creatives and ride the
         full backup, never the state document.
     G · THE DAILY CREATIVE. Computed, never stored: it names the next study, rests on a day not
         chosen, and pauses in Exam Season (on by default).
     H · THE WRITING DESK. The word diff is exact; a study opens a draft with its setup written.

   Run:
     npm install jsdom fake-indexeddb   (one-time)
     node tools/smoke108.test.js                                           */
"use strict";
const fs = require("fs");
const path = require("path");
const { boot, ROOT } = require("./lib/app-harness");

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
/* wait for a selector: IndexedDB reads and a stubbed reply land a few ticks later */
async function until(app, sel, n) { for (let i = 0; i < (n || 40) && !app.document.querySelector(sel); i++) { await app.settle(); await new Promise((r) => setTimeout(r, 5)); } return app.document.querySelector(sel); }
function assert(c, m) { if (!c) throw new Error(m); }
const SID = "creatives";
/* the per-device choices without the space you are in: opening a space remembers it (156a) */
const choices = (K) => { const u = Object.assign({}, K.store.state.ui.creatives || {}); delete u.track; return JSON.stringify(u); };

step("A · seven subjects; Creatives is not an exam subject", async (app) => {
  const S = app.KOS.subjects;
  assert(JSON.stringify(S.ids()) === JSON.stringify(["compsci", "maths", "it", "code", "ja", "mind", "creatives"]), "ids: " + S.ids());
  assert(S.ids("exam").indexOf(SID) < 0, "Creatives is not an exam subject");
  assert(S.hue(SID) === "var(--cr)", "Creatives' hue is the --cr role");
  assert(JSON.stringify(S.group(SID)) === JSON.stringify(["creatives"]) && JSON.stringify(S.group("code")) === JSON.stringify(["code", "ja", "mind"]), "Creatives is a group of its own (156a)");
  const lessons = Object.keys(app.window.KOS_CR.LESSONS);
  assert(lessons.length >= 3 && app.KOS.hub.LEAVES.creatives.length === lessons.length, "every released lesson is a leaf");
  assert(app.KOS.spec.level(SID, "W1.1") === "leaf", "the spec index knows Creatives' lessons");
});
step("A · the --cr hue is a token in Graphite and every theme", () => {
  const tokens = fs.readFileSync(path.join(ROOT, "css/tokens.css"), "utf8");
  assert(/--cr: oklch\(0\.85 0\.135 118\)/.test(tokens) && /--cr-ink:/.test(tokens), "Graphite's --cr is Moegi, with its ink");
  const themes = fs.readFileSync(path.join(ROOT, "css/themes.css"), "utf8");
  const blocks = themes.match(/:root\[data-theme="[\w-]+"\][^{]*\{[^}]*\}/g) || [];
  assert(blocks.length >= 2, "theme blocks found (Dusk and Dawn since the cull, W5): " + blocks.length);
  blocks.forEach((b) => assert(/--cr:/.test(b) && /--cr-ink:/.test(b), "a theme without --cr: " + b.slice(0, 60)));
  assert(/data-theme="atelier-dawn"[^{]*\{[^}]*--cr: oklch\(0\.53 0\.125 116\)/.test(themes), "Dawn uses the deep Moegi");
});
step("A · every released lesson holds the lesson contract", (app) => {
  const C = app.window.KOS_CR, K = app.window.KOS_CONTENT;
  Object.keys(C.LESSONS).forEach((id) => {
    const L = C.LESSONS[id], c = K[SID + ":" + id];
    assert(C.UNITS[L.unit] && C.UNITS[L.unit].lessons.indexOf(id) >= 0, id + ": not in its unit");
    assert(L.skill && L.studies.length >= 1, id + ": a skill and at least one study");
    L.studies.forEach((s) => {
      assert(s.id && s.t && s.min >= 5 && s.min <= 20, id + "·" + s.id + ": a micro-study is 5–20 minutes");
      assert(s.give && s.vary, id + "·" + s.id + ": what is given and the one variable");
      assert(s.tool !== "desk" || s.setup, id + "·" + s.id + ": a Writing Desk study opens with its setup written");
    });
    assert(L.check && L.check.rows.length >= 1 && L.check.rows.length <= 2, id + ": one or two check rows");
    assert(L.check.good && L.check.ignore.length >= 1, id + ": Good for this unit, with the later skills struck");
    assert(c && c.pages && c.pages.length >= 3, id + ": notes pages");
    assert(c.pages.some((p) => p.blocks.some((b) => b.beginner)), id + ": an expected beginner output");
    assert(c.flashcards && c.flashcards.length >= 4, id + ": theory cards");
  });
  Object.keys(C.UNITS).forEach((u) => { const U = C.UNITS[u]; if (U.project) assert(U.project.milestones.length >= 2 && C.LESSONS[U.project.after], u + ": a project needs milestones and the lesson it follows"); });
});

step("A · beside the hero, a study space's side column never sets the row's height", () => {
  const css = fs.readFileSync(path.join(ROOT, "css/views/study.css"), "utf8");
  assert(/\.k-subj-hero:is\([^)]*\.k-mind-hero[^)]*\.k-cr-hero[^)]*\) \+ \.k-subj-side \{ contain: size;/.test(css), "the study spaces' side column is size-contained beside the hero (30 October 2026)");
});
step("B · routes: the desk, a lesson and every Creatives page", async (app) => {
  const K = app.KOS;
  for (const [v, a, id] of [["subject", SID, "cr.hero"], ["ref", { subject: SID, ref: "W1.1" }, "cr.checks"],
    ["creatives", { page: "path" }, "cr.path-card"], ["creatives", { page: "write" }, "ui.page-head"], ["creatives", { page: "portfolio" }, "ui.page-head"],
    ["creatives", { page: "log" }, "ui.page-head"], ["creatives", { page: "project", id: "W1" }, "cr.project"],
    ["creatives", { page: "add", id: "W1.1.a" }, "cr.add"], ["creatives", { page: "settings" }, "cr.settings"]]) {
    K.show(v, a); await app.settle();
    assert(app.document.querySelector('[data-ui~="' + id + '"]'), v + " " + JSON.stringify(a) + " did not render " + id);
    assert(app.document.querySelector('[data-ui~="shell.rail-item"][data-section="study"][aria-current="page"]'), v + " does not light Study");
    const pills = [...app.document.querySelectorAll("#subnav [data-ui~='shell.subnav-item']")].map((b) => b.textContent.trim());
    assert(pills.slice(0, 5).join("|") === "Art|Design|Writing|A-levels|Study spaces", v + ": the pills are not Creatives' spaces: " + pills.join(", "));
  }
  K.show("ref", { subject: SID, ref: "W1.2" }); await app.settle();
  const tabs = [...app.document.querySelectorAll('[data-ui~="topic.tabs"] [role="tab"]')].map((b) => b.textContent.replace(/\d+$/, "").trim());
  assert(tabs.join("|") === "Notes|Micro-studies|Theory cards|Project", "a lesson's tabs: " + tabs.join("|"));
  assert(app.errors.length === 0, "errors: " + app.errors.join(" | "));
});

step("C · drawing the desk and the pages writes nothing", async (app) => {
  const K = app.KOS;
  K.show("home"); await app.settle();
  const before = JSON.stringify(K.store.state.creatives), ui = choices(K);
  for (const [v, a] of [["subject", SID], ["creatives", { space: "art" }], ["creatives", { space: "design" }], ["creatives", { space: "writing" }], ["creatives", { page: "path" }],
    ["creatives", { space: "art", page: "sketchbook" }], ["creatives", { space: "design", page: "toolkit" }], ["creatives", { space: "writing", page: "prompts" }], ["creatives", { page: "portfolio" }], ["creatives", { page: "log" }],
    ["creatives", { page: "project", id: "W1" }], ["creatives", { page: "settings" }]]) {
    K.show(v, a); await app.settle();
    assert(JSON.stringify(K.store.state.creatives) === before, v + " " + JSON.stringify(a) + " changed the Creatives record");
  }
  assert(choices(K) === ui, "a render changed the per-device choices");
});

function addText(app, rec, text) {
  return new Promise((res) => app.KOS.creatives.addWork(rec, { text }, res));
}
step("D · evidence, not claims: the four checks and pay once", async (app) => {
  const K = app.KOS, CR = K.creatives, L = CR.lesson("W1.1");
  const ev0 = CR.evidence("W1.1");
  assert(ev0.checks.every((c) => !c), "nothing is ticked before any work");
  CR.pagesOf("W1.1").forEach((_, i) => CR.markPage("W1.1", i));
  assert(CR.evidence("W1.1").checks[0] && !CR.evidence("W1.1").checks[1], "reading every page ticks Notes, and only Notes");
  assert(!CR.done("W1.1"), "reading alone never completes a lesson");
  const gold0 = K.store.state.governor.gold, xp0 = K.store.state.governor.xp;
  const w1 = await addText(app, { lesson: "W1.1", study: "a", kind: "text", title: "ten", words: 60 }, "The kettle hisses.");
  await app.settle();
  assert(!CR.evidence("W1.1").checks[1], "one study of two saved is not Studies");
  const r0 = CR.setCheck(w1, { rows: [true, false] });
  assert(!r0.pass && !r0.paid && K.store.state.governor.xp === xp0, "Not yet is a normal answer: no tick, no pay");
  const r1 = CR.setCheck(w1, { rows: [true, true], note: "fine" });
  assert(r1.pass && r1.paid === "study:W1.1.a", "a first pass pays: " + JSON.stringify(r1));
  assert(K.store.state.governor.gold === gold0 + 1 && K.store.state.governor.xp >= xp0 + 8, "8 XP and 1 gold");
  const w2 = await addText(app, { lesson: "W1.1", study: "a", kind: "text", title: "ten again" }, "Again.");
  const r2 = CR.setCheck(w2, { rows: [true, true] });
  assert(r2.pass && !r2.paid && K.store.state.governor.gold === gold0 + 1, "a second pass of the same study pays nothing");
  const w3 = await addText(app, { lesson: "W1.1", study: "b", kind: "text", title: "verbs" }, "He hurried.");
  CR.setCheck(w3, { rows: [true, true] });
  let ev = CR.evidence("W1.1");
  assert(ev.checks[0] && ev.checks[1] && ev.checks[2] && !ev.checks[3], "notes, studies and the check, not yet a card: " + JSON.stringify(ev.checks));
  K.srs.rate(CR.cardKeys("W1.1")[0], 2);
  CR.syncChecks("W1.1");
  ev = CR.evidence("W1.1");
  assert(ev.checks.every(Boolean) && CR.done("W1.1"), "a held card completes the lesson");
  const p = K.store.peekProgress(SID, "W1.1");
  assert(p && p.check.every(Boolean), "the shared progress record carries the four checks");
  assert(L.studies.length === 2 && K.store.state.sessions.filter((e) => e.type === SID && e.metrics.kind === "study" && e.metrics.first).length === 2, "one study entry per first pass");
});
step("D · the check page: Not yet, then a pass", async (app) => {
  const K = app.KOS, CR = K.creatives, doc = app.document;
  const w = await addText(app, { lesson: "W1.2", study: "a", kind: "text", title: "rhythm" }, "Short. Then a longer one that runs on.");
  K.show("creatives", { page: "check", id: w }); await app.settle();
  assert(doc.querySelector('[data-ui~="cr.calibration"]') && /varies?|vary/i.test(doc.querySelector('[data-ui~="cr.calibration"]').textContent), "the calibration shows");
  assert(doc.querySelector('[data-ui~="cr.calibration"] s'), "the later skills are struck through");
  const save = doc.querySelector('[data-ui~="cr.check-save"]');
  assert(save.disabled, "Save check waits for every row");
  const ch = [...doc.querySelectorAll('[data-ui~="cr.choice"]')];
  ch[1].click(); ch[2].click(); await app.settle();
  assert(!save.disabled, "every row answered enables Save check");
  save.click(); await app.settle();
  assert(doc.querySelector('[data-ui~="cr.check-notyet"]'), "Not yet shows the next step");
  ch[0].click(); await app.settle(); save.click(); await app.settle();
  assert(doc.querySelector('[data-ui~="cr.check-pass"]') && CR.studyPassed("W1.2", "a"), "a pass shows and is recorded");
});

step("E · projects and drills pay once; promoting pays nothing", async (app) => {
  const K = app.KOS, CR = K.creatives, g = K.store.state.governor;
  const xp0 = g.xp, gold0 = g.gold;
  /* a milestone's work saved with it (CR-20: bare ticks pay nothing, smoke131) */
  CR.addWork({ title: "ms 0", kind: "text", unit: "W1", ms: 0 }); CR.addWork({ title: "ms 1", kind: "text", unit: "W1", ms: 1 });
  assert(g.xp === xp0 && !CR.projectState("W1").done, "two of three milestones pay nothing");
  CR.addWork({ title: "ms 2", kind: "text", unit: "W1", ms: 2 });
  assert(CR.projectState("W1").done && g.gold === gold0 + 40 && g.xp >= xp0 + 150, "every milestone pays the project once");
  CR.markMilestone("W1", 2, true); CR.markMilestone("W1", 2);
  assert(g.gold === gold0 + 40, "undoing and redoing a milestone does not pay twice");
  const xp1 = g.xp;
  assert(CR.logDrill("kerning") === true && g.xp === xp1 + 6, "a drill batch pays 6 XP");
  assert(CR.logDrill("kerning") === false && g.xp === xp1 + 6, "the same drill type again today pays nothing");
  const w = CR.works()[0].id, xp2 = g.xp;
  CR.promote(w, true);
  assert(g.xp === xp2 && CR.portfolio().length === 1, "promoting pays nothing and puts it in the Portfolio");
});

step("F · private by default; files in their own store and the full backup", async (app) => {
  const K = app.KOS, CR = K.creatives, doc = app.document;
  K.show("creatives", { space: "writing" }); await app.settle();
  const log = doc.querySelector('[data-ui~="cr.log-card"]');
  assert(log && CR.works().every((w) => log.textContent.indexOf(w.title) < 0), "the desk's Practice Log card holds counts, never a title");
  assert(!doc.querySelector('[data-ui~="cr.work"]') && !doc.querySelector('[data-ui~="cr.log"]'), "the desk never draws the Practice Log");
  const rows = [...doc.querySelectorAll('[data-ui~="cr.portfolio-side"] .k-cr-portrow .k-day-title')].map((n) => n.textContent);
  assert(JSON.stringify(rows) === JSON.stringify(CR.portfolio("write").map((w) => w.title)), "the desk's side list is the Portfolio only: " + rows.join(", "));
  assert(JSON.stringify(K.store.state.creatives).indexOf("The kettle hisses") < 0, "no work's text is in the state document");
  const snap = await new Promise((res, rej) => K.store.snapshotFull((e, r) => (e ? rej(e) : res(r))));
  assert(snap.creatives && snap.creatives.files.some((f) => f.text === "The kettle hisses."), "the full backup carries the files");
  K.show("creatives", { page: "portfolio" }); await app.settle();
  assert(doc.querySelectorAll('[data-ui~="cr.piece"]').length === CR.portfolio().length, "the Portfolio shows promoted work only");
});

step("G · the Daily Creative: computed, rests, pauses in Exam Season", async (app) => {
  const K = app.KOS, CR = K.creatives;
  const before = JSON.stringify(K.store.state.creatives);
  const p = CR.planDay();
  assert(p.state === "today" && p.study && p.study.lesson === "W1.2", "it names the next study: " + JSON.stringify(p.study));
  assert(JSON.stringify(K.store.state.creatives) === before, "planning writes nothing");
  const dow = new Date(p.day + "T12:00:00").getDay(), days = [true, true, true, true, true, true, true];
  days[dow] = false;
  CR.setPrefs({ days });
  assert(CR.planDay().state === "rest" && CR.planDay().nextDay === (dow + 1) % 7, "a day not chosen rests and names the next");
  CR.setPrefs({ days: [true, true, true, true, true, true, true] });
  const orig = K.exams.season;
  K.exams.season = () => ({ on: true, last: { date: "2027-06-19" } });
  try {
    assert(CR.planDay().state === "paused", "Exam Season pauses it");
    CR.setPrefs({ examPause: false });
    assert(CR.planDay().state === "today", "the pause can be turned off");
    CR.setPrefs({ examPause: true });
    K.show("subject", SID); await app.settle();
    assert(app.document.querySelector('[data-ui~="cr.daily"][data-state="paused"]'), "the desk says it is paused");
  } finally { K.exams.season = orig; }
});

step("H · the Writing Desk: a study opens its setup; the diff is exact", async (app) => {
  const K = app.KOS, W = K.crWrite;
  const d = W.diff("The cat sat on the mat.", "The black cat sat on the mat today.");
  const ins = d.filter((p) => p.op === "ins").map((p) => p.t.trim()).filter(Boolean), del = d.filter((p) => p.op === "del").map((p) => p.t.trim()).filter(Boolean);
  assert(JSON.stringify(ins) === JSON.stringify(["black", "mat today."]) && JSON.stringify(del) === JSON.stringify(["mat."]), "diff: " + JSON.stringify(d));
  assert(d.filter((p) => p.op !== "ins").map((p) => p.t).join("") === "The cat sat on the mat.", "the old text is the same and the deleted parts");
  W.openStudy("W1.3", "b"); await app.settle(); await app.settle();
  assert(/#\/creatives\/writing\/write\//.test(app.window.location.hash), "a study opens a draft: " + app.window.location.hash);
  const paper = app.document.querySelector('[data-ui~="cr.paper"]');
  assert(paper && /lights go out/.test(paper.value), "the draft opens with the study's setup written");
  assert(app.document.querySelector('[data-ui~="cr.sprint"]') && app.document.querySelector('[data-ui~="cr.versions"]'), "sprint and versions beside it");
  assert(app.errors.length === 0, "errors: " + app.errors.join(" | "));
});

step("I · Design's drills: each renders and checks; a batch pays once a day; a study's batch saves to it", async (app) => {
  const K = app.KOS, CR = K.creatives, D = K.crDrills, doc = app.document;
  assert(Math.abs(D.contrast({ l: 0, c: 0, h: 0 }, { l: 1, c: 0, h: 0 }) - 21) < 0.05, "black on white is 21 : 1");
  assert(D.contrast({ l: 0.6, c: 0.03, h: 20 }, { l: 0.6, c: 0.03, h: 200 }) < 1.3, "two colours of one lightness barely contrast");
  K.show("creatives", { page: "drills" }); await app.settle();
  assert(doc.querySelectorAll('[data-ui~="cr.drill-tile"]').length === 6, "six drills");
  for (const T of D.TYPES) {
    K.show("creatives", { page: "drills", id: T.id }); await app.settle();
    const c = doc.querySelector('[data-ui~="cr.drill-check"]');
    assert(c, T.id + " has a Check");
    c.click(); await app.settle();
    assert(doc.querySelector('[data-ui~="cr.drill-next"]') && doc.querySelector(".k-crd-verdict b"), T.id + " gives a verdict");
    if (T.id === "kerning") assert(/Still uneven/.test(doc.querySelector(".k-crd-verdict b").textContent), "an untouched kerning word never passes");
  }
  const g = K.store.state.governor, xp0 = g.xp;
  async function batch(id) {
    K.show("creatives", { page: "drills", id }); await app.settle();
    for (let i = 0; i < 6 && !doc.querySelector('[data-ui~="cr.drill-summary"]'); i++) {
      /* a round counts as work only when a control moved (CR-32) */
      const ctl = [...doc.querySelectorAll(".k-crd-stage button")].find((b) => !b.matches('[data-ui~="cr.drill-check"], [data-ui~="cr.drill-next"]'));
      if (ctl) { ctl.click(); await app.settle(); }
      doc.querySelector('[data-ui~="cr.drill-check"]').click(); await app.settle();
      doc.querySelector('[data-ui~="cr.drill-next"]').click(); await app.settle();
    }
    assert(doc.querySelector('[data-ui~="cr.drill-summary"]'), id + ": the batch ends in a summary");
  }
  await batch("hierarchy");
  assert(g.xp === xp0 + 6 && CR.peek().paid["drill:hierarchy:" + K.srs.todayISO()], "a finished batch pays 6 XP");
  await batch("hierarchy");
  assert(g.xp === xp0 + 6, "the same drill again today pays nothing");
  /* smoke227: D2 opens after D1 and its project, unless begun — this learner has begun D2 */
  K.store.setStatus(SID, "D2.3", "started");
  K.show("creatives", { page: "drills", id: "measure@D2.3.a" }); await app.settle();
  doc.querySelector('[data-ui~="cr.drill-check"]').click(); await app.settle();
  doc.querySelector('[data-ui~="cr.drill-next"]').click(); await app.settle();
  doc.querySelector('[data-ui~="cr.drill-save"]').click(); await app.settle(); await app.settle();
  const w = CR.studyWorks("D2.3", "a")[0];
  assert(w && w.track === "design", "the batch is saved as D2.3·a's work");
  assert(/#\/creatives\/design\/check\//.test(app.window.location.hash), "and its check opens: " + app.window.location.hash);
  assert(app.errors.length === 0, "errors: " + app.errors.join(" | "));
});

step("J · the reference generator: deterministic by seed, no file, construction on request", async (app) => {
  const K = app.KOS, R = K.crRefs, doc = app.document;
  for (const k of R.KINDS) {
    for (const s of [1, 2, 77, 9001]) {
      const a = R.build(k.id, s), b = R.build(k.id, s);
      assert(JSON.stringify(a) === JSON.stringify(b), k.id + " seed " + s + " is not repeatable");
      assert(!/NaN|Infinity/.test(JSON.stringify(a)), k.id + " seed " + s + " has a NaN");
      assert(a.items.some((x) => x.role === "form") && a.facts.length, k.id + " draws a form and names it");
    }
    assert(JSON.stringify(R.build(k.id, 1)) !== JSON.stringify(R.build(k.id, 2)), k.id + ": two seeds, two drawings");
  }
  const before = choices(K);
  K.show("creatives", { page: "refs" }); await app.settle();
  assert(choices(K) === before, "opening References writes nothing");
  const stage = () => doc.querySelectorAll('[data-ui~="cr.refs"] .k-crg').length;
  const kinds = doc.querySelectorAll('[data-ui~="cr.ref-kind"]');
  assert(kinds.length === 4 && stage() > 0, "four kinds, and a drawing on the stage");
  const withCons = doc.querySelectorAll('[data-ui~="cr.refs"] .k-crg-cons').length;
  doc.querySelector('[data-ui~="cr.ref-cons"]').click(); await app.settle();
  assert(withCons > 0 && doc.querySelectorAll('[data-ui~="cr.refs"] .k-crg-cons').length === 0, "Show construction toggles the teal lines");
  for (const b of kinds) { b.click(); await app.settle(); assert(stage() > 0, "a kind draws nothing"); }
  const s0 = K.store.state.ui.creatives.ref.seed;
  doc.querySelector('[data-ui~="cr.ref-next"]').click(); await app.settle();
  assert(K.store.state.ui.creatives.ref.seed !== s0, "Next draws a new seed");
  assert(!app.fetches.some((f) => /cr-refs|reference/i.test(String(f))), "no reference is fetched");
  assert(app.errors.length === 0, "errors: " + app.errors.join(" | "));
});

step("K · a critique: What is sent is the request, one press one request, a stray reply refused, nothing paid", async (app) => {
  const K = app.KOS, CR = K.creatives, doc = app.document, g = K.store.state.governor, L = CR.lesson("W1.1");
  const w = await addText(app, { lesson: "W1.1", study: "a", kind: "text", title: "Secret title", words: 4 }, "The kettle hisses loudly.");
  await app.settle();
  const rq = CR.critiqueRequest(w, { text: "The kettle hisses loudly." });
  assert(rq && rq.prompt.indexOf(L.check.skill) >= 0 && rq.prompt.indexOf(L.check.good) >= 0 && rq.prompt.indexOf("The kettle hisses loudly.") >= 0, "the request carries the piece, the one skill and the bar");
  assert(rq.prompt.indexOf("Secret title") === -1 && /never rewrite/i.test(rq.system), "no title; the system says never rewrite");
  assert(rq.sections.some((x) => x.text.indexOf(L.check.good) >= 0) && rq.sections.some((x) => x.text.indexOf(rq.instruction) >= 0), "the dialog's sections print the bar and the instruction");
  const long = Array.from({ length: 700 }, (_, i) => "w" + i).join(" ");
  const rl = CR.critiqueRequest(w, { text: long });
  assert(rl.text.split(" ").length === CR.EXCERPT && /first 600 of its 700/.test(rl.sections[0].text), "a long piece is sent as an excerpt, and says so");
  assert(CR.stray({ worked: "Your dialogue sparkles.", next: "" }, "W1.1"), "a later skill (Dialogue) strays");
  assert(CR.stray({ worked: "Like a professional.", next: "" }, "W1.1"), "a professional comparison strays");
  assert(!CR.stray({ worked: "Each sentence holds one clear idea.", next: "Cut one word from the longest." }, "W1.1"), "the unit's own skill does not stray");
  const sent = [];
  let replyText = JSON.stringify({ worked: "Each sentence does one thing.", next: "Swap one weak verb." });
  const chat0 = K.ai.chat;
  K.ai.chat = (cat, req, cb) => { sent.push(req); setTimeout(() => cb(null, { text: replyText }), 0); return "c" + sent.length; };
  const xp0 = g.xp, gold0 = g.gold;
  try {
    K.show("creatives", { page: "check", id: w }); await app.settle();
    doc.querySelector('[data-ui~="cr.critique-open"]').click(); await until(app, '[data-ui~="cr.critique-send"]');
    assert(doc.querySelector('[data-ui~="cr.what-is-sent"]') && sent.length === 0, "What is sent shows first; nothing is sent");
    assert(doc.activeElement && doc.activeElement.getAttribute("data-ui") === "cr.critique-cancel", "Cancel is focused first");
    assert(doc.querySelector('[data-ui~="cr.not-sent"]'), "what is not sent is named");
    doc.querySelector('[data-ui~="cr.critique-send"]').click(); await until(app, '[data-ui~="cr.critique-keep"]');
    assert(sent.length === 1 && sent[0].messages[0].content.indexOf("The kettle hisses loudly.") >= 0, "one press, one request with the piece");
    assert(doc.querySelector('[data-ui~="cr.critique"]'), "the reply shows: what worked, one thing");
    doc.querySelector('[data-ui~="cr.critique-keep"]').click();
    doc.querySelector('[data-ui~="cr.critique-pin"]').click(); await app.settle();
    assert(CR.work(w).critique && CR.work(w).critique.worked === "Each sentence does one thing.", "Keep with this rep keeps it on the work");
    assert(CR.tip("W1.1", "a") && CR.tip("W1.1", "a").text === "Swap one weak verb.", "Try it pins the tip to the study's next rep");
    assert(g.xp === xp0 && g.gold === gold0, "a critique pays nothing");
    doc.querySelectorAll(".k-dialog-overlay").forEach((o) => o.close ? o.close() : o.remove());
    await app.settle();
    K.show("ref", { subject: SID, ref: "W1.1", tab: "studies" }); await app.settle();
    replyText = JSON.stringify({ worked: "Lovely dialogue.", next: "Add a voice." });
    K.show("creatives", { page: "log" }); await app.settle();
    K.crCritique(w); await until(app, '[data-ui~="cr.critique-send"]');
    doc.querySelector('[data-ui~="cr.critique-send"]').click(); await until(app, '[data-ui~="cr.critique-stray"]');
    assert(doc.querySelector('[data-ui~="cr.critique-stray"]') && !doc.querySelector('[data-ui~="cr.critique"]:not([data-ui~="cr.critique-kept"])'), "a reply past the unit's bar is refused");
    assert(CR.work(w).critique.worked === "Each sentence does one thing.", "and keeps nothing");
  } finally {
    K.ai.chat = chat0;
    doc.querySelectorAll(".k-dialog-overlay").forEach((o) => o.close ? o.close() : o.remove());
  }
  assert(app.errors.length === 0, "errors: " + app.errors.join(" | "));
});

step("L · the joins: Goals read Creatives' ledger and works; Reports hold totals only", async (app) => {
  const K = app.KOS;
  ["cr-studies", "cr-drill-days", "cr-words"].forEach((id) => assert(K.goals.typeDef(id).id === id && K.goals.typeDef(id).domain === "creatives", id + " is a Creatives goal"));
  const t = K.srs.todayISO(), ctx = { from: K.srs.addDays(t, -6), to: t };
  const m = (id) => new Promise((r) => K.goals.typeDef(id).measure({ links: {}, params: {} }, ctx, r));
  assert((await m("cr-studies")).current >= 2, "studies passed are counted from the ledger");
  assert((await m("cr-drill-days")).current >= 1, "drill days are counted");
  assert((await m("cr-words")).current >= 60, "words are summed from the writing works");
  const p = K.report.week(t);
  const f = K.report.compute({ ledger: K.store.state.sessions.slice(), tally: {}, reminders: [], habits: [], routineDays: [], reviewDays: {},
    creatives: Object.values(K.store.state.creatives.works).map((w) => ({ at: w.at, track: w.track, words: w.words, portfolio: w.portfolio })) }, p);
  assert(f.creatives && f.creatives.studies >= 2 && f.creatives.pieces >= 1 && f.creatives.words >= 60, "f.creatives: " + JSON.stringify(f.creatives));
  const json = JSON.stringify(f.creatives);
  Object.values(K.store.state.creatives.works).forEach((w) => assert(json.indexOf(w.title) === -1, "a report never names a piece"));
  const pay = JSON.stringify(K.reportWords.payload({ facts: Object.assign({ study: { bySubject: {}, sessions: 0, days: 0, of: 7 } }, f) }));
  assert(/creatives_studies_passed/.test(pay) && pay.indexOf("Secret title") === -1, "the words' payload gets totals only");
  assert(app.errors.length === 0, "errors: " + app.errors.join(" | "));
});

step("M · the phone desk, the Portfolio strip (opt-in) and the art slots", async (app) => {
  const K = app.KOS, CR = K.creatives, doc = app.document, fs = require("fs"), path = require("path");
  /* the phone (31s): a study made elsewhere puts cards first and opens the lesson; CSS hides the rest */
  const css = fs.readFileSync(path.join(__dirname, "..", "css", "views", "creatives.css"), "utf8");
  const phone = css.slice(css.lastIndexOf("@media (max-width: 700px)"));
  ["k-cr-hero-path", "k-cr-path", "k-cr-log-card", "k-subj-next", "k-cr-daily-phone"].forEach((c) => assert(phone.indexOf(c) >= 0, "the phone rules name ." + c));
  K.show("subject", SID); await app.settle();
  const p = CR.planDay();
  if (p.state === "today" && p.study && p.study.tool !== "desk") {
    assert(doc.querySelector('[data-ui~="cr.daily-phone"] [data-ui~="cr.daily-lesson"]'), "the phone's Daily card opens the lesson");
  }
  /* the strip: ids in a month's facts, never in a week's or the words' payload; drawn only when on */
  const t = K.srs.todayISO(), month = K.report.month(t), week = K.report.week(t);
  const works = Object.keys(K.store.state.creatives.works).map((id) => Object.assign({ id }, K.store.state.creatives.works[id]));
  const pid = works[0].id; CR.promote(pid, true);
  const input = () => ({ ledger: K.store.state.sessions.slice(), tally: {}, reminders: [], habits: [], routineDays: [], reviewDays: {},
    creatives: Object.keys(K.store.state.creatives.works).map((id) => { const w = K.store.state.creatives.works[id]; return { id, at: w.at, track: w.track, words: w.words, portfolio: w.portfolio }; }) });
  const fm = K.report.compute(input(), month), fw = K.report.compute(input(), week);
  assert(fm.creatives.promotedIds && fm.creatives.promotedIds.indexOf(pid) >= 0 && !fw.creatives.promotedIds, "a month keeps the promoted ids; a week does not");
  assert(JSON.stringify(K.reportWords.payload({ facts: Object.assign({ study: { bySubject: {}, sessions: 0, days: 0, of: 30 } }, fm) })).indexOf(pid) === -1, "the payload never carries an id");
  const rep = { period: "month", facts: fm };
  assert(K.reportsKit.creativesStrip(rep) === null, "the strip is off by default");
  CR.setPrefs({ reportStrip: true });
  const strip = K.reportsKit.creativesStrip(rep);
  const shown = () => { const x = K.reportsKit.creativesStrip(rep); return x ? x.querySelectorAll('[data-ui~="reports.cr-strip"] > *').length : 0; };
  const n1 = shown();
  assert(n1 >= 1, "turned on, it shows the promoted pieces");
  CR.promote(pid, false);
  assert(shown() === n1 - 1, "a piece taken out of the Portfolio leaves the strip");
  CR.setPrefs({ reportStrip: false });
  /* the art: a manifest, a sheet, and nothing drawn until an id is imported */
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "art-source", "creatives", "manifest.json"), "utf8"));
  const ids = M.assets.map((a) => a.id);
  assert(new Set(ids).size === ids.length && ids.length >= 40, "the manifest's ids are unique");
  M.assets.forEach((a) => a.attach.forEach((f) => assert(/^inbox\//.test(f) ? ids.indexOf(f.slice(6, -4)) >= 0 : fs.existsSync(path.join(__dirname, "..", "art-source", "creatives", f)), a.id + " attaches a missing " + f)));
  assert(K.crArt("cr.step.Z9.9.9") === null, "an id not imported draws nothing");
  (app.window.KOS_CR.ART || []).forEach((id) => {
    assert(ids.indexOf(id) >= 0, id + " is in the manifest");
    assert(fs.existsSync(path.join(__dirname, "..", "assets", "creatives", "img", id + ".webp")), id + " is listed but not imported");
  });
  assert(fs.existsSync(path.join(__dirname, "..", "prototypes", "creatives-space", "art.html")), "the prompt sheet exists");
  assert(app.errors.length === 0, "errors: " + app.errors.join(" | "));
});

step("N · Art units 1–5: the sketchbook, Momentum, and pictures that match their captions", async (app) => {
  const K = app.KOS, CR = K.creatives, doc = app.document, fs = require("fs"), path = require("path");
  const M = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "art-source", "creatives", "manifest.json"), "utf8"));
  const byId = {}; M.assets.forEach((a) => { byId[a.id] = a; });
  ["A1", "A2", "A3", "A4", "A5"].forEach((u) => assert(CR.unit(u).lessons.length === 3 && CR.unit(u).project, u + " is released whole with its project"));
  /* every step list's caption is its picture's caption, word for word; every beginner page is in the manifest */
  ["A1.1", "A1.2", "A1.3", "A2.1", "A2.2", "A2.3", "A3.1", "A3.2", "A3.3", "A4.1", "A4.2", "A4.3", "A5.1", "A5.2", "A5.3"].forEach((lid) => {
    const c = CR.content(lid); let steps = 0, beg = 0;
    c.pages.forEach((pg) => pg.blocks.forEach((b) => {
      if (b.steps && b.art) { steps++; b.steps.forEach((t, i) => { const a = byId["cr.step." + b.art + "." + (i + 1)]; assert(a && a.caption === t, lid + " step " + (i + 1) + " caption: " + t + " ≠ " + (a && a.caption)); }); }
      if (b.beginner && b.beginner.art) { beg++; assert(byId["cr.beginner." + b.beginner.art], lid + "'s beginner page is in the manifest"); }
    }));
    assert(steps === 1 && beg === 1, lid + " has its step pictures and its beginner page");
    /* real colour needs a painting app (the sketchbook has a pen); shading is on light paper */
    const colour = lid.slice(0, 2) === "A5", tools = CR.lesson(lid).studies.map((s) => s.tool);
    assert(tools.every((t) => t === "sketch" || (colour && t === "outside")), lid + "'s studies are drawn in the sketchbook" + (colour ? " or painted outside" : "") + ": " + tools);
    if (lid.slice(0, 2) === "A4") assert(CR.lesson(lid).studies.every((s) => s.light === true), lid + "'s shading is on light paper");
  });
  /* every Art lesson's five pictures are in (25 December 2026): none is left "to come" */
  ["A1.1", "A1.2", "A1.3", "A2.1", "A2.2", "A2.3", "A3.1", "A3.2", "A3.3", "A4.1", "A4.2", "A4.3", "A5.1", "A5.2", "A5.3"].forEach((lid) => {
    ["cr.beginner." + lid].concat([1, 2, 3, 4].map((n) => "cr.step." + lid + "." + n)).forEach((id) => assert(app.window.KOS_CR.ART.indexOf(id) >= 0, id + " is imported and listed"));
  });
  /* the pictures draw all-or-none: A1.2 has all four, A2.1 is still being redone */
  const ui = K.store.state.ui.creatives = K.store.state.ui.creatives || {};
  const page0 = Object.assign({}, ui.page || {});
  ui.page = Object.assign({}, ui.page || {}, { "A1.2": 1, "A2.1": 1 });   /* page 2 is "Step by step" */
  K.store.setStatus(SID, "A2.1", "started");   /* smoke227: A2 opens after A1 and its project, unless begun */
  K.show("ref", { subject: SID, ref: "A1.2" }); await app.settle();
  const has = (ids) => ids.every((i) => (app.window.KOS_CR.ART || []).indexOf(i) >= 0);
  if (has([1, 2, 3, 4].map((n) => "cr.step.A1.2." + n))) assert(doc.querySelectorAll('[data-ui~="cr.steps"] img').length === 4, "A1.2's four step pictures draw");
  K.show("ref", { subject: SID, ref: "A2.1" }); await app.settle();
  if (!has([1, 2, 3, 4].map((n) => "cr.step.A2.1." + n))) assert(doc.querySelectorAll('[data-ui~="cr.steps"] img').length === 0, "a step list with a picture missing draws none");
  /* one picture out: all four keep their places, named by their steps, and none is half drawn */
  const ART = app.window.KOS_CR.ART, artWas = ART.slice();
  ART.splice(ART.indexOf("cr.step.A1.2.3"), 1); ART.splice(ART.indexOf("cr.beginner.A1.2"), 1);
  K.show("ref", { subject: SID, ref: "A1.2" }); await app.settle();
  const waits = [].slice.call(doc.querySelectorAll('[data-ui~="cr.steps"] [data-ui~="cr.art-wait"]')), stepsOf = CR.content("A1.2").pages[1].blocks.filter((b) => b.steps)[0].steps;
  assert(waits.length === 4 && !doc.querySelector('[data-ui~="cr.steps"] img'), "a picture still to come keeps the four places: " + waits.length);
  assert(waits.every((w, i) => w.getAttribute("aria-label") === "Picture to come: " + stepsOf[i]), "each place says what it will show");
  assert(K.crBeginner({ text: "x", note: "y", art: "A1.2" }).querySelector('[data-ui~="cr.art-wait"]'), "so does the beginner page");
  ART.splice(0, ART.length, ...artWas);
  ui.page = page0;
  /* the sketchbook: a study opens it; drawing nothing writes nothing */
  const before = JSON.stringify(K.store.state.creatives);
  K.crStartStudy("A1.1", "a"); await app.settle();
  assert(/#\/creatives\/art\/sketch\/A1\.1\.a/.test(app.window.location.hash), "a sketch study opens the sketchbook: " + app.window.location.hash);
  assert(doc.querySelector('[data-ui~="cr.sketch"] [data-ui~="pad.sheet"]') && doc.querySelector('[data-ui~="cr.sketch-save"]').disabled, "a page, and Save waits for ink");
  assert(doc.querySelector('[data-ui~="ink.undo"]') && doc.querySelectorAll('[data-ui~="ink.toolbar"] [data-ui~="ink.tool"]').length >= 1, "the bar has its tools and undo");
  const mom = doc.querySelector('[data-ui~="cr.sketch-momentum"]');
  assert(mom, "A1.1·a offers Momentum");
  mom.checked = true; mom.dispatchEvent(new app.window.Event("change")); await app.settle();
  assert(!doc.querySelector('[data-ui~="cr.sketch"] [data-ui~="ink.undo"]'), "Momentum takes undo away");
  assert(K.store.state.ui.creatives.momentum === true, "Momentum is remembered on this device");
  K.store.state.ui.creatives.momentum = false;
  assert(JSON.stringify(K.store.state.creatives) === before, "opening the sketchbook writes nothing to the record");
  K.show("creatives", { page: "sketch", id: "A2.1.b" }); await app.settle();
  assert(doc.querySelector('[data-ui~="cr.sketch-ref"] svg path'), "a study with a reference draws one from the generator");
  /* an image work keeps its Momentum mark through the gate */
  const n = CR.normalise({ works: { x: { at: 1, kind: "image", title: "t", momentum: true }, y: { at: 1, title: "u" } } });
  assert(n.works.x.momentum === true && !("momentum" in n.works.y), "momentum survives the gate, and only where set");
  assert(app.errors.length === 0, "errors: " + app.errors.join(" | "));
});

step("O · Design 4 shows the colours it names: a chip per code, the words unchanged", async (app) => {
  const K = app.window.KOS, doc = app.window.document;
  K.store.setStatus(SID, "D4.1", "started");
  const ui = K.store.state.ui.creatives = K.store.state.ui.creatives || {};
  const pages = K.creatives.pagesOf("D4.1"), i = pages.findIndex((p) => p.t === "The number");
  ui.page = Object.assign({}, ui.page || {}, { "D4.1": i });
  K.show("ref", { subject: SID, ref: "D4.1" }); await app.settle();
  const ex = doc.querySelector('[data-ui~="cr.example"] blockquote'), chips = [...ex.querySelectorAll('[data-ui~="cr.colour"]')];
  const text = pages[i].blocks.filter((b) => b.ex)[0].ex.text;
  assert(ex.textContent === text.split("\n\n").join(""), "the words are as written");
  assert(chips.length === (text.match(/#[0-9A-F]{6} on #[0-9A-F]{6}/g) || []).length && chips.length > 0, "one chip a pair: " + chips.length);
  assert(chips[0].getAttribute("style") === "--ink: #000000; --on: #FFFFFF" && chips[0].getAttribute("data-pair") === "on" && chips[0].getAttribute("aria-hidden") === "true", "text on its background: " + chips[0].outerHTML);
  K.show("ref", { subject: SID, ref: "D3.1" }); await app.settle();
  assert(!doc.querySelector('[data-ui~="cr.colour"]'), "a page that names no colour gets none");
  assert(app.errors.length === 0, "errors: " + app.errors.join(" | "));
});

step("P · batch 7 regressions: lesson next-step (#560), check layout (#561), phone drafts (#563), drill copy (#564), path grid (#565)", async (app) => {
  const K = app.KOS, CR = K.creatives, doc = app.document;
  const ui = K.store.state.ui.creatives = K.store.state.ui.creatives || {};
  const page0 = Object.assign({}, ui.page || {});

  /* #560: last notes page offers studies, then theory cards, then next lesson */
  const pages = CR.pagesOf("D1.1"), L = CR.lesson("D1.1");
  ui.page = Object.assign({}, ui.page || {}, { "D1.1": pages.length - 1 });
  K.show("ref", { subject: SID, ref: "D1.1" }); await app.settle();
  const stepStudy = doc.querySelector('[data-ui~="cr.next-study"]');
  assert(stepStudy && !doc.querySelector('[data-ui~="cr.next-lesson"]'), "#560: last page offers study before next lesson");
  assert(stepStudy.textContent.indexOf("do study " + L.studies[0].id) >= 0 && stepStudy.textContent.indexOf(L.studies[0].t) >= 0, "#560: names first study: " + stepStudy.textContent);
  stepStudy.click(); await app.settle();
  assert(doc.querySelector('[data-ui~="cr.studies"]'), "#560: clicking study step opens Micro-studies tab");

  const wd1 = await addText(app, { lesson: "D1.1", study: L.studies[0].id, kind: "text", title: "d1a" }, "draft");
  K.show("ref", { subject: SID, ref: "D1.1" }); await app.settle();
  const stepChk = doc.querySelector('[data-ui~="cr.next-study"]');
  assert(stepChk && stepChk.textContent.indexOf("check study " + L.studies[0].id) >= 0, "#560: saved unchecked study offers check: " + (stepChk && stepChk.textContent));

  CR.setCheck(wd1, { rows: L.check.rows.map(() => true) });
  for (let i = 1; i < L.studies.length; i++) {
    const wi = await addText(app, { lesson: "D1.1", study: L.studies[i].id, kind: "text", title: "d1-" + i }, "draft");
    CR.setCheck(wi, { rows: L.check.rows.map(() => true) });
  }
  K.show("ref", { subject: SID, ref: "D1.1" }); await app.settle();
  const stepCards = doc.querySelector('[data-ui~="cr.next-cards"]');
  assert(stepCards && !doc.querySelector('[data-ui~="cr.next-lesson"]'), "#560: after studies pass, offers theory cards before next lesson");
  stepCards.click(); await app.settle();
  assert(doc.querySelector('[data-ui~="topic.tabs"] [data-tab="cards"][aria-selected="true"]'), "#560: clicking cards step opens Theory cards tab");

  K.srs.rate(CR.cardKeys("D1.1")[0], 2);
  CR.syncChecks("D1.1");
  K.show("ref", { subject: SID, ref: "D1.1" }); await app.settle();
  const stepNext = doc.querySelector('[data-ui~="cr.next-lesson"]');
  assert(stepNext && stepNext.textContent.indexOf("D1.2") >= 0, "#560: after studies and a held card, offers next lesson: " + (stepNext && stepNext.textContent));
  ui.page = page0;

  /* #561: check questions sit under Your work in the left column; calibration and beginner example stay in the right */
  K.show("creatives", { page: "check", id: wd1 }); await app.settle();
  const cols = [...doc.querySelectorAll('[data-ui~="cr.check"] .k-cr-checkcol')];
  assert(cols.length === 2, "#561: two columns on check page");
  assert(cols[0].querySelector(".k-cr-checkcard") && cols[0].querySelector('[data-ui~="cr.check-form"]'), "#561: Your work and check form share the left column");
  assert(cols[1].querySelector('[data-ui~="cr.calibration"]') && cols[1].querySelector('[data-ui~="cr.beginner"]'), "#561: calibration and beginner example stay in the right column");
  assert(!cols[1].querySelector('[data-ui~="cr.check-form"]'), "#561: check form is no longer buried at the bottom of the right column");

  /* #563 & #565: phone draft rows wrap title onto full line; path grid holds every unit card to one width */
  const css = fs.readFileSync(path.join(ROOT, "css/views/creatives.css"), "utf8");
  const phoneCss = css.slice(css.lastIndexOf("@media (max-width: 700px)"));
  assert(/\.k-cr-draftopen\s*\{[^}]*flex-wrap:\s*wrap/.test(phoneCss) && /\.k-cr-draftrow-t\s*\{[^}]*flex:\s*1 0 100%[^}]*white-space:\s*normal/.test(phoneCss), "#563: phone draft rows give the title its own wrapping line");
  assert(/\.k-cr-checkform\s*\{\s*order:\s*-1;\s*\}/.test(phoneCss), "#561: phone keeps the check form first");
  assert(/\.k-cr-pathgrid\s*\{\s*display:\s*grid;\s*grid-template-columns:\s*repeat\(auto-fill,/.test(css), "#565: path grid holds every unit card to one column width");

  /* #564: kerning avoids /1000 em, explains target + worst pair, and makes Another batch primary when 0 pass */
  K.show("creatives", { page: "drills", id: "kerning" }); await app.settle();
  for (let i = 0; i < 3; i++) {
    doc.querySelector('[data-ui~="cr.drill-check"]').click(); await app.settle();
    const vtxt = doc.querySelector(".k-crd-verdict").textContent;
    assert(vtxt.indexOf("/1000 em") === -1 && /25 or under/.test(vtxt) && /Worst pair:/.test(vtxt), "#564: kerning verdict uses plain wording and worst pair: " + vtxt);
    doc.querySelector('[data-ui~="cr.drill-next"]').click(); await app.settle();
  }
  const sum = doc.querySelector('[data-ui~="cr.drill-summary"]');
  assert(sum && sum.textContent.indexOf("/1000 em") === -1, "#564: summary drops /1000 em");
  assert(sum.querySelector('[data-ui~="cr.drill-range"]') && /25 or under/.test(sum.querySelector('[data-ui~="cr.drill-range"]').textContent), "#564: summary explains within range");
  assert(/gaps still uneven/i.test(sum.textContent) && /worst pair:/i.test(sum.textContent), "#564: summary names gap issue and worst pair");
  assert(sum.querySelector('[data-ui~="cr.drill-again"]').getAttribute("data-intent") === "primary", "#564: Another batch is primary when 0 passed");
  assert(!sum.querySelector('[data-ui~="cr.drill-save"]').getAttribute("data-intent"), "#564: Save is secondary when 0 passed");

  /* passing batch keeps Save primary */
  K.show("creatives", { page: "drills", id: "measure" }); await app.settle();
  const sliders = [...doc.querySelectorAll(".k-crd-range")];
  sliders[0].value = "60"; sliders[0].dispatchEvent(new app.window.Event("input", { bubbles: true }));
  sliders[1].value = "1.5"; sliders[1].dispatchEvent(new app.window.Event("input", { bubbles: true }));
  doc.querySelector('[data-ui~="cr.drill-check"]').click(); await app.settle();
  doc.querySelector('[data-ui~="cr.drill-next"]').click(); await app.settle();
  const sumPass = doc.querySelector('[data-ui~="cr.drill-summary"]');
  assert(sumPass && sumPass.querySelector('[data-ui~="cr.drill-save"]').getAttribute("data-intent") === "primary", "#564: Save stays primary when a round passes");
  assert(!sumPass.querySelector('[data-ui~="cr.drill-again"]').getAttribute("data-intent"), "#564: Another batch is secondary when a round passes");
  assert(app.errors.length === 0, "errors: " + app.errors.join(" | "));
});

(async () => {
  let failed = 0;
  const app = await boot();
  for (const [name, fn] of steps) {
    try { await fn(app); console.log("  ok  " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + e.message); }
  }
  console.log("\n" + "=".repeat(30));
  if (failed) { console.log("SMOKE108 FAIL — " + failed + " step(s)"); process.exit(1); }
  console.log("SMOKE108 PASS — Creatives' platform (" + steps.length + " steps).");
})();

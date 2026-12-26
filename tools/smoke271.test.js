/* Kurenai OS — smoke271.test.js
   Creatives' three spaces (invariant 156a, 25 December 2026): Art, Graphic design and Writing,
   each with its own desk, colour, path, pages, days and figures, behind one switch.

     A · THE SPACES. Three, each with content, its own hue in every theme and its own pages.
         Editing has no content, so it has no space, page, pill or word on a desk.
     B · THE SWITCH. The pills are the three spaces, then the way back to the A-levels and the
         Study spaces; the loose pills are the pages of the space you are in and no other's. On a
         page the space's own pill stays marked. From Code, "Creatives" leads in.
     C · THE ADDRESSES. #/creatives/<space>[/<page>[/<id>]] both ways, and every address from
         before the spaces lands on the page it meant.
     D · THE COLOUR. The body names the space on its desk, pages and lessons, and nothing else's.
     E · A DESK IS ITS OWN. Each has the card, row and figures of its own space alone; another
         space's work is in none of them; work with no space shows in all.
     F · DAYS AND MINUTES ARE EACH SPACE'S; the ones set before the spaces are where all start.
     G · THE TOOLKIT. Its hex, contrast and column width are exact; a drag is kept on this device,
         a bad record is read as the defaults, and it pays, logs and ticks nothing.
     H · PROMPTS. The day's is the same all day; a draft starts with its prompt beside it; opening
         the page writes nothing.
     I · THE SKETCHBOOK. An empty page writes nothing; a drawn one is listed, resumes from its
         address and saves once to the Practice Log as Art's, with no lesson.
     J · THE DESK'S LOCKS, THE DAY AND SEARCH name the space.
     K · A SKETCH FROM ANOTHER DEVICE, known by its key, title and meta, is listed and carries on.
     L · THE FIGURES AND THE DAY: a free drawing is no study, time with no lesson shows in every
         space, and a desk only glanced at never takes the day.

   Run: node tools/smoke271.test.js   (needs jsdom, fake-indexeddb) */
"use strict";
const fs = require("fs"), path = require("path");
const { boot, ROOT } = require("./lib/app-harness");
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }
let app, K, D, W;
const q = (h, r) => (r || D).querySelector(`[data-ui~='${h}']`), qa = (h, r) => Array.from((r || D).querySelectorAll(`[data-ui~='${h}']`));
const pills = () => qa("shell.subnav-item").filter((b) => b.closest("#subnav"));
const words = (b) => b.textContent.trim();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function show(v, a) { K.show(v, a); for (let i = 0; i < 3; i++) { await app.settle(); await wait(5); } }
const SPACES = [["art", "art", "Art"], ["design", "design", "Graphic design"], ["write", "writing", "Writing"]];

step("A · three spaces, each with its hue and pages; Editing has none", async () => {
  const CR = K.creatives;
  eq(CR.spaces().map((s) => [s.id, s.slug, s.name]), SPACES, "the spaces");
  CR.spaces().forEach((s) => {
    assert(CR.lessons(s.id).length > 0, s.name + " has lessons");
    eq(s.pages[0][0] + " " + s.pages.slice(-2).map((p) => p[0]).join(" "), "path log portfolio", s.name + "'s shared pages");
    assert(s.pages.length > 3, s.name + " has pages of its own");
  });
  const own = CR.spaces().map((s) => s.pages.slice(1, -2).map((p) => p[0]));
  eq(own, [["sketchbook", "refs"], ["drills", "toolkit"], ["write", "prompts"]], "no page is shared but those");
  const files = { tokens: fs.readFileSync(path.join(ROOT, "css/tokens.css"), "utf8"), themes: fs.readFileSync(path.join(ROOT, "css/themes.css"), "utf8") };
  const dawn = /:root\[data-theme="atelier-dawn"\][^{]*\{[^}]*\}/.exec(files.themes)[0];
  ["art", "design", "write"].forEach((id) => {
    assert(new RegExp("--cr-" + id + ":").test(files.tokens) && new RegExp("--cr-" + id + ":").test(dawn), id + "'s hue is a token in Graphite and in Dawn");
    assert(files.themes.includes(`[data-cr-space="${id}"]`), id + " turns --cr into its own");
  });
  for (const [, slug] of SPACES) { await show("creatives", { space: slug }); assert(!/Editing/.test(D.getElementById("app").textContent), slug + "'s desk names no Editing"); }
});

step("B · the switch: the three, the way back, and the pages of the one you are in", async () => {
  for (const [id, slug] of SPACES) {
    const s = K.creatives.space(id);
    await show("creatives", { space: slug });
    eq(pills().map(words), ["Art", "Design", "Writing", "A-levels", "Study spaces"].concat(s.pages.map((p) => p[2] || p[1])), slug + "'s pills");
    const on = pills().filter((b) => b.getAttribute("aria-current") || b.getAttribute("aria-selected") === "true");
    eq(on.map(words), [s.short || s.name], slug + "'s desk lights its own pill");
    await show("creatives", { space: slug, page: "log" });
    const pill = pills().find((b) => words(b) === (s.short || s.name));
    assert(/within/.test(pill.getAttribute("data-state") || ""), slug + "'s pill stays marked on its Practice Log");
    assert(pills().find((b) => words(b) === "Log").getAttribute("aria-label") === "Practice Log", "a short pill says its whole name");
  }
  pills().find((b) => words(b) === "Study spaces").click(); await app.settle(); await app.settle();
  assert(["code", "ja", "mind"].includes(K.currentNav().arg), "Study spaces leads to one: " + JSON.stringify(K.currentNav()));
  assert(!pills().some((b) => /^(Art|Design|Writing)$/.test(words(b))), "and shows none of Creatives' pills");
  pills().find((b) => words(b) === "Creatives").click(); await app.settle(); await app.settle();
  assert(q("cr.hero"), "Creatives leads back in"); eq(W.location.hash, "#/creatives/writing", "to the space you were in");
});

step("C · every address, old and new", async () => {
  const d = "my1abc";
  for (const [from, to] of [
    ["#/creatives/art", "#/creatives/art"], ["#/creatives/writing/write", "#/creatives/writing/write"], ["#/creatives/design/drills/kerning", "#/creatives/design/drills/kerning"],
    ["#/creatives/write", "#/creatives/writing/write"], ["#/creatives/write/" + d, "#/creatives/writing/write/" + d], ["#/creatives/drills/kerning", "#/creatives/design/drills/kerning"],
    ["#/creatives/refs", "#/creatives/art/refs"], ["#/creatives/sketch/A1.1.a", "#/creatives/art/sketch/A1.1.a"], ["#/creatives/project/W1", "#/creatives/writing/project/W1"],
    ["#/creatives/add/D1.1.b", "#/creatives/design/add/D1.1.b"], ["#/creatives/tracks/design", "#/creatives/design/path"], ["#/creatives/tracks", "#/creatives/design/path"],
    ["#/creatives/log", "#/creatives/design/log"], ["#/subject/creatives", "#/creatives/design"], ["#/creatives/art/bogus", "#/creatives/art/path"], ["#/creatives/art/drills", "#/creatives/design/drills"]
  ]) {
    W.location.hash = from; await wait(15); await app.settle(); await app.settle();
    eq(W.location.hash, to, from);
    assert(D.querySelector("#main").textContent.trim().length > 40, from + " drew a page");
  }
});

step("D · the page wears its space, and nothing else does", async () => {
  const at = () => D.body.getAttribute("data-cr-space");
  for (const [id, slug] of SPACES) {
    await show("creatives", { space: slug }); eq(at(), id, slug + "'s desk");
    await show("creatives", { space: slug, page: "path" }); eq(at(), id, slug + "'s path");
  }
  await show("ref", { subject: "creatives", ref: "D1.1" }); eq(at(), "design", "a lesson wears its own space");
  await show("ref", { subject: "mind", ref: "F1.1" }); eq(at(), null, "Mind's lesson wears none");
  await show("home"); eq(at(), null, "nor does Home");
});

step("E · a desk is its own space's alone", async () => {
  const CR = K.creatives, add = (r, t) => new Promise((res) => CR.addWork(r, { text: t || "x" }, () => res()));
  await add({ title: "Heron study", kind: "image", track: "art" }); await add({ title: "Tea poster", kind: "text", track: "design" });
  await add({ title: "The late train", kind: "text", track: "write", words: 40 }); await add({ title: "A film cut", kind: "text", track: "edit" });
  CR.works().forEach((w) => CR.promote(w.id, true));
  const cards = { art: ["cr.draw-today", "cr.sketches-card"], design: ["cr.drills-today", "cr.kit-card"], write: ["cr.prompt-today", "cr.drafts-card"] };
  const mine = { art: "Heron study", design: "Tea poster", write: "The late train" };
  for (const [id, slug, name] of SPACES) {
    await show("creatives", { space: slug });
    eq(words(D.querySelector("#main h1")), name, "its name");
    Object.keys(cards).forEach((k) => cards[k].forEach((h) => eq(!!q(h), k === id, slug + " and " + h)));
    eq([CR.stats(id).portfolio, CR.stats(id).studies], [2, 0], name + " counts its piece and the one with no space, and neither is a lesson's study");
    eq(CR.stats(id).lessons, CR.lessons(id).length, name + "'s lessons");
    const side = q("cr.portfolio-side").textContent;
    Object.keys(mine).forEach((k) => eq(side.includes(mine[k]), k === id, slug + "'s Portfolio and " + mine[k]));
    assert(side.includes("A film cut"), "work whose track has no space is not lost: " + slug);
    assert(!q("cr.log-card").textContent.includes(mine[id]), "the Practice Log card names nothing");
    await show("creatives", { space: slug, page: "log" });
    const log = qa("cr.work").map((r) => r.textContent).join("|");
    Object.keys(mine).forEach((k) => eq(log.includes(mine[k]), k === id, slug + "'s Log and " + mine[k]));
    await show("creatives", { space: slug, page: "path" });
    const units = qa("cr.path-card").map((c) => c.textContent);
    eq(units.length, CR.track(id).units.filter((u) => CR.unit(u).lessons.length).length, slug + "'s Path has its written units");
  }
  eq(CR.stats().portfolio, 4, "the subject's own figures still count everything");
  ["art", "design", "write"].forEach((id) => assert(CR.planDay(null, { space: id, force: true }).study.lesson[0] === CR.track(id).letter, id + "'s Daily Creative is its own"));
});

step("F · days and minutes are each space's own", async () => {
  const CR = K.creatives, st = K.store.state.ui.creatives, all = [true, true, true, true, true, true, true];
  st.settings = { days: [false, true, true, true, true, true, false], minutes: 30, examPause: true };
  ["art", "design", "write"].forEach((id) => { eq(CR.prefs(id).minutes, 30, "the old minutes are where " + id + " starts"); eq(CR.prefs(id).days[0], false, "and the old days"); });
  CR.setPrefs({ minutes: 10 }, "art"); CR.setPrefs({ days: all }, "write");
  eq(["art", "design", "write"].map((id) => CR.prefs(id).minutes), [10, 30, 30], "Art's minutes are Art's");
  eq(["art", "design", "write"].map((id) => CR.prefs(id).days[0]), [false, false, true], "Writing's days are Writing's");
  eq(CR.planDay(null, { space: "art", force: true }).budget, 10, "and its day runs by them");
  CR.setPrefs({ examPause: false }, "design");
  eq(["art", "design", "write"].map((id) => CR.prefs(id).examPause), [false, false, false], "the Exam Season pause is shared");
  CR.setPrefs({ examPause: true }); st.settings = { days: all, minutes: 20 };
  await show("creatives", { space: "art", page: "settings" });
  eq([words(D.querySelector("#main h1")), words(D.querySelector("#main .k-pagehead .k-kicker"))], ["Settings", "Art"], "the page says whose they are");
});

step("G · the Toolkit: exact figures, kept on this device, paying nothing", async () => {
  const T = K.crKit, g = K.store.state.governor, xp = g.xp, n = K.store.state.sessions.length, rec = JSON.stringify(K.store.state.creatives);
  eq([T.hex({ l: 0, c: 0, h: 0 }), T.hex({ l: 1, c: 0, h: 0 })], ["#000000", "#FFFFFF"], "black and white");
  eq(T.colWidth({ width: 1200, margin: 48, cols: 12, gutter: 24 }), 70, "twelve columns of 70 px");
  await show("creatives", { space: "design", page: "toolkit" });
  assert(!K.store.state.ui.creatives.kit, "opening it writes nothing");
  eq(qa("cr.kit-grid")[0].children.length, 12, "the grid draws its columns");
  eq(Array.from(q("cr.kit-scale").querySelectorAll(".k-mono")).map(words).slice(-3), ["20 px", "16 px", "12.8 px"], "the scale's sizes");
  const s = D.querySelector("[aria-label='Text lightness']"); s.value = "0.4"; s.dispatchEvent(new W.Event("input"));
  assert(!K.store.state.ui.creatives.kit, "a drag waits until it stops");
  await show("home");
  eq(K.store.state.ui.creatives.kit.pal.fg.l, 0.4, "and leaving keeps it");
  K.store.state.ui.creatives.kit = { pal: { fg: { l: "x", c: 9 } }, cols: 400, ratio: 7 };
  const k = T.kit(); eq([k.pal.fg.l, k.pal.fg.c, k.cols, k.ratio, k.base], [0.27, 0.3, 16, 1.25, 16], "a bad record is brought into range");
  delete K.store.state.ui.creatives.kit;
  eq([g.xp, K.store.state.sessions.length, JSON.stringify(K.store.state.creatives)], [xp, n, rec], "nothing paid, logged or ticked");
});

step("H · prompts: the day's own, and a draft that keeps its prompt", async () => {
  const P = K.crPrompts;
  eq(P.day("2026-12-25"), P.day("2026-12-25"), "one day, one prompt");
  assert(new Set(Array.from({ length: 30 }, (_, i) => P.day("2026-11-" + String(i + 1).padStart(2, "0")).join())).size > 25, "days differ");
  P.LISTS.forEach((l) => { eq(new Set(l[1]).size, l[1].length, l[0] + " has no line twice"); });
  const rec = () => JSON.stringify([K.store.state.creatives, Object.assign({}, K.store.state.ui.creatives, { track: 0 })]), before = rec();
  await show("creatives", { space: "writing", page: "prompts" });
  const was = q("cr.prompt-view").textContent; qa("cr.prompt-change")[0].click(); await app.settle();
  assert(q("cr.prompt-view").textContent !== was, "Change gives another person");
  const said = q("cr.prompt-view").textContent;
  eq(rec(), before, "trying prompts writes nothing");
  q("cr.prompt-start").click(); await app.settle(); await wait(20); await app.settle();
  assert(/^#\/creatives\/writing\/write\/./.test(W.location.hash), "a draft opens: " + W.location.hash);
  assert(q("cr.brief") && q("cr.brief").textContent.includes(said.split(".")[0]), "its prompt is beside it: " + (q("cr.brief") || {}).textContent);
  eq(q("cr.paper").value, "", "and the paper is the learner's to fill");
});

step("I · the Sketchbook: nothing until there is ink, then one piece", async () => {
  const I = K.ink, CR = K.creatives, docs = () => K.crSketch.sketches().length, n = CR.works().length;
  await show("creatives", { space: "art", page: "sketchbook", id: "ref-forms-7" });
  for (let i = 0; i < 40 && !q("cr.sketch-save"); i++) { await app.settle(); await wait(5); }
  assert(q("cr.sketch-save").disabled, "Save waits for ink");
  assert(q("cr.sketch-ref"), "the reference it was opened with is beside it");
  eq(docs(), 0, "an empty page is no sketch");
  const key = "sketch:s271abc:free", pg = I.blankPage(key, "blank", I.H);
  pg.items.push({ id: "s1", kind: "stroke", tool: "pen", color: "ink", width: 2, pts: [[10, 10, 0.5], [40, 40, 0.5]] });
  await new Promise((r) => I.savePage(pg, r)); I.setDocMeta(key, { item: "sketch:free", title: "Hands" });
  await show("creatives", { space: "art", page: "sketchbook" });
  eq(qa("cr.sketch-tile").length, 1, "a drawn one is listed");
  qa("cr.sketch-tile")[0].click();
  for (let i = 0; i < 60 && !(q("cr.sketch-save") && !q("cr.sketch-save").disabled); i++) { await app.settle(); await wait(5); }
  eq(decodeURIComponent(W.location.hash), "#/creatives/art/sketchbook/" + key, "it has an address");
  eq([q("cr.sketch-title").value, q("cr.sketch-save").disabled], ["Hands", false], "and resumes there");
  eq(CR.works().length, n, "drawing puts nothing in the Practice Log by itself");
  assert(K.crSketch.unsaved().length === 1, "and it counts as not saved");
  /* saved once: the page then leads to its piece, and never makes a second */
  const w = CR.addWork({ kind: "image", track: "art", title: "Hands" }, null), saves = CR.works().length;
  await new Promise((r) => I.setDocMeta(key, { meta: { logged: 1, work: w } }, r));
  await show("creatives", { space: "art", page: "sketchbook" });
  eq([K.crSketch.unsaved().length, q("cr.sketch-tile").getAttribute("data-state")], [0, null], "a saved one says so");
  await show("creatives", { space: "art", page: "sketchbook", id: key });
  for (let i = 0; i < 40 && !q("cr.sketch-save"); i++) { await app.settle(); await wait(5); }
  eq(q("cr.sketch-save").textContent, "Open the saved piece", "Back to a saved page offers the piece");
  q("cr.sketch-save").click(); await app.settle();
  eq(CR.works().length, saves, "and saves no copy");
  CR.removeWork(w);
  eq(K.crSketch.unsaved().length, 1, "a piece deleted from the Practice Log is no longer saved");
});

step("K · a sketch on another device: its key, title and meta are all that arrive", async () => {
  const I = K.ink, key = "sketch:s271far:A1.1.a", pg = I.blankPage(key, "blank", I.H);
  pg.items.push({ id: "s2", kind: "stroke", tool: "pen", color: "ink", width: 2, pts: [[10, 10, 0.5], [40, 40, 0.5]] });
  await new Promise((r) => I.savePage(pg, r));
  const d = I.doc(key);
  eq([d.item, d.logged], [undefined, undefined], "as a pull leaves it");
  assert(K.crSketch.sketches().some((x) => x.key === key), "it is still a sketch");
  await show("creatives", { space: "art", page: "sketchbook" });
  const tile = qa("cr.sketch-tile").find((t) => /A1\.1·a/.test(t.textContent));
  assert(tile, "listed under its study"); tile.click();
  for (let i = 0; i < 60 && !(q("cr.sketch-save") && !q("cr.sketch-save").disabled); i++) { await app.settle(); await wait(5); }
  assert(q("cr.sketch-brief") && !q("cr.sketch-title"), "opens as the study it is, with its brief, never as a free page");
  assert(!q("cr.sketch-save").disabled, "carrying its ink on");
  for (const k of ["db:ink", "creatives"]) assert(K.changes._views.creatives.includes(k), "the view redraws for " + k);
});

step("L · figures and the day: a free drawing is no study, loose time is in every space, a glance takes nothing", async () => {
  const CR = K.creatives, S = K.store.state, a = CR.stats("art");
  const id = CR.addWork({ kind: "image", track: "art", title: "Loose" }, null), b = CR.stats("art");
  eq([b.studies - a.studies, b.drawings - a.drawings], [0, 1], "a drawing, not a study");
  CR.removeWork(id);
  const before = ["art", "design", "write"].map((t) => CR.stats(t).week), keep = S.sessions.slice();
  S.sessions.push({ id: "s271w", type: "focus", date: K.srs.todayISO(), subject: "creatives", dur: 1500, metrics: {} });
  eq(["art", "design", "write"].map((t, i) => CR.stats(t).week - before[i]), [25, 25, 25], "time with no lesson shows on each desk");
  S.sessions = keep;
  const was = JSON.stringify(S.creatives), wasP = JSON.stringify(S.progress);
  CR.spaces().forEach((s) => CR.works((w) => w.track === s.id).forEach((w) => CR.removeWork(w.id)));
  Object.keys(S.progress).filter((k) => /^creatives:/.test(k)).forEach((k) => delete S.progress[k]);
  S.creatives.lessons = {}; S.creatives.projects = {};
  CR.addWork({ lesson: "W1.1", study: "a", kind: "text", track: "write", title: "x" }, null);
  await show("creatives", { space: "design" });
  const row = K.today.build().spaces.find((s) => s.sid === "creatives");
  assert(/^Writing · /.test(row.title), "the space begun keeps the day: " + row.title);
  S.creatives = JSON.parse(was); S.progress = JSON.parse(wasP);
});

step("J · the lock, the day, search and the Assistant name the space", async () => {
  await show("ref", { subject: "creatives", ref: "D2.1" });
  assert(q("study.lock-panel") && /Graphic design/.test(q("study.lock-panel").textContent), "a locked lesson says whose it is");
  const row = K.today.build().spaces.find((s) => s.sid === "creatives");
  assert(row && /^(Art|Graphic design|Writing) · /.test(row.title), "the day's row: " + (row && row.title));
  const found = await new Promise((r) => K.search.run("toolkit", (g, done) => { if (done) r(JSON.stringify(g)); }));
  assert(/Toolkit/.test(found), "Search finds a space's page");
  eq(app.errors, [], "no page errors");
});

(async () => {
  let failed = 0;
  app = await boot(); K = app.KOS; D = app.document; W = app.window; await app.settle();
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e.stack || e).split("\n").slice(0, 3).join("\n       ")); }
  }
  console.log("\nsmoke271: " + (failed ? failed + " of " + steps.length + " step(s) failed" : "PASS — " + steps.length + " steps"));
  process.exit(failed ? 1 : 0);
})();

/* Kurenai OS — smoke258.test.js
   Mind: every concept can climb the whole ladder (roadmap 5.9; invariant 137).

   The claims:

     A · THE WHOLE LADDER. Every concept of a released unit has a real exercise behind each of
         Recall, Explain, Apply and Evaluate, and tools/mind_tree_check.mjs fails when one loses its
         way up, when a scenario's answer gives itself away, or when a judged case drops a side.
     B · EACH RUNG NEEDS ITS EVIDENCE. One concept climbs all four on its own routes: an explain-back
         that is too short or covers too little gives no Explain; a scenario right after its answer
         was shown gives no Apply that day; a judgement that is too short or leaves out a row gives no
         Evaluate. Nothing below a rung is given by the rung above it.
     C · WRITING PAYS NOTHING, and a rewrite never takes Evaluate away.
     D · THE STORE. `climb` is a keyed map through the gate and the cloud merge, counts as this
         device's own data, and a rebuild keeps the finished Daily 15 days. Writing merges whole with
         its own ticks, so a merge makes no rung neither device earned and loses none.
     E · THE DAILY 15 asks for a rung only when every rung below it holds and it can be done there,
         takes turns with the Field Guide and the Big Question, holds its pick all day, and rests in
         Exam Season.
     F · THE PAGE. A concept's card offers its next rung once its lesson is begun, redraws when the
         rung moves, keeps what was written within reach, and writes nothing when drawn.
     G · THE CHECKPOINT KEEPS THE SAME BARS. A synthesis under twenty words passes nothing, pays
         nothing and gives no rung, whatever is ticked; a scenario right straight after its answer
         was shown counts for the pass and not for Apply until another day; and a record saved
         before these rules keeps its pass, its pay and every rung.

   Run: node tools/smoke258.test.js                                                            */
"use strict";
const fs = require("fs"), os = require("os"), path = require("path");
const { spawnSync } = require("child_process");
const { boot, ROOT } = require("./lib/app-harness");

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }

const TUESDAY = "2026-12-22", CID = "straw-man", LESSON = "F1.5";
const DAY = 864e5;
let app, K, M, doc;
const words = (n) => Array.from({ length: n }, (_, i) => "word" + i).join(" ");
const rungs = (id) => M.ladder(id).rungs.map((on) => (on ? 1 : 0)).join("");
const purse = () => { const g = K.store.state.governor; return JSON.stringify([g.xp, g.gold, g.hp, K.sessions.all().length]); };
const ui = (hook, root) => (root || doc).querySelector("[data-ui~='" + hook + "']");
const card = (id) => doc.querySelector("[data-ui~='mind.concept'][data-concept='" + id + "']");
function finish(id) {
  M.pages(id).forEach((_, i) => M.markPage(id, i));
  M.checkItems(id).forEach((it, qi) => M.answerCheck(id, qi, it.a));
}
const hold = (id) => M.cardKeys(id).forEach((k) => M.rateCard(k, 3));

/* ---------------- A ---------------- */
function check(root) { return spawnSync(process.execPath, [path.join(ROOT, "tools/mind_tree_check.mjs")].concat(root ? [root] : []), { encoding: "utf8" }); }
step("A · every concept reaches all four rungs", async () => {
  app = await boot({ clock: TUESDAY + "T10:00:00" });
  K = app.KOS; M = K.mind; doc = app.document;
  eq(app.errors, [], "boot errors");
  const ids = M.concepts().map((c) => c.id);
  assert(ids.length >= 16, "F1's sixteen concepts and more: " + ids.length);
  ids.forEach((id) => {
    eq(M.reach(id), [true, true, true, true], id + "'s reach");
    [0, 1, 2, 3].forEach((i) => assert(M.waysTo(id, i).length, id + " has a way to " + M.RUNGS[i]));
  });
  eq(check().status, 0, "the release check passes");
});
step("A · the release check fails on a rung with no way up, a longest right answer, or a missing side", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kos-smoke258-"));
  try {
    ["js/core", "js/data/content", "assets/mind"].forEach((d) => fs.mkdirSync(path.join(dir, d), { recursive: true }));
    fs.symlinkSync(path.join(ROOT, "assets/mind/img"), path.join(dir, "assets/mind/img"));
    const files = ["js/core/mindtree.js", "js/core/mind.js", "js/data/mind.js"]
      .concat(fs.readdirSync(path.join(ROOT, "js/data/content")).filter((f) => /^mind-/.test(f)).map((f) => "js/data/content/" + f));
    files.forEach((f) => fs.copyFileSync(path.join(ROOT, f), path.join(dir, f)));
    eq(check(dir).status, 0, "the copy passes as it is");
    const tail = path.join(dir, "js/data/content/mind-zz.js"), C = 'window.KOS_MIND.CONCEPTS["straw-man"].routes';
    [["delete " + C + ".explain;", /straw-man: cannot reach Explain/],
      ["delete " + C + ".apply;", /straw-man: cannot reach Apply/],
      ["delete " + C + ".evaluate;", /straw-man: cannot reach Evaluate/],
      ['window.KOS_MIND.CONCEPTS["straw-man"].cards = [];', /straw-man: cannot reach Recall/],
      ["var it = " + C + ".apply[0]; it.options[it.a] += ' and a good deal more than any other option says';", /the right option is the longest/],
      [C + ".apply[0].why.pop();", /a why for every option/],
      [C + ".apply[0].q = window.KOS_MIND.LESSONS['F1.5'].check[0].q;", /already asks this/],
      [C + ".evaluate.rubric.splice(1, 1);", /not a reason, the other side and a limit/]
    ].forEach(([js, want]) => {
      fs.writeFileSync(tail, js);
      const r = check(dir);
      assert(r.status === 1 && want.test(r.stderr), js + " should fail with " + want + ": " + r.status + " " + r.stderr.slice(0, 300));
    });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

/* ---------------- F, first half: nothing offered before the lesson is begun ---------------- */
step("F · a concept you have not met offers no rung", async () => {
  K.show("ref", { subject: "mind", ref: LESSON, tab: "concepts" }); await app.settle();
  assert(card(CID), "the concept's card is drawn");
  assert(!ui("mind.next-rung"), "and offers nothing yet");
});

/* ---------------- B, C ---------------- */
let paid;
step("B · Recall is the cards', and gives nothing above it", () => {
  finish(LESSON);
  eq(rungs(CID), "0000", "a lesson finished is no rung of this concept");
  eq([M.nextRung(CID).name, M.nextRung(CID).via, M.nextRung(CID).ready], ["Explain", "own", false], "the next rung to write, not ready before the cards hold");
  hold(CID);
  eq(rungs(CID), "1000", "the cards hold");
  eq(M.nextRung(CID).ready, true, "now Explain is ready");
  paid = purse();
});
step("B · Explain needs twelve words and 60% of the key points", () => {
  const n = M.concept(CID).keyPoints.length, all = {}; for (let i = 0; i < n; i++) all[i] = true;
  let r = M.saveExplain(CID, [words(M.EXPLAIN_WORDS - 1)], all);
  assert(r.short && !r.reached, "one word short"); eq(rungs(CID), "1000", "too short holds nothing");
  r = M.saveExplain(CID, [words(20)], { 0: true });
  eq([r.reached, rungs(CID)], [false, "1000"], "one key point of three is not enough");
  r = M.saveExplain(CID, [words(M.EXPLAIN_WORDS)], { 0: true, 2: true });
  eq([r.reached, r.ticked, r.of, rungs(CID)], [true, 2, n, "1100"], "two of three in twelve words reaches Explain");
  eq(M.ladder(CID).explain, { lesson: CID, ticked: 2, of: n }, "and says what holds it");
  eq(M.saveExplain("argument", [words(20)], all), null, "a concept whose explain-back is a lesson's has none of its own");
});
step("B · Apply needs a scenario right at the first try, or on a later day than a miss", () => {
  const sc = M.routes(CID).apply; assert(sc.length >= 2, "two scenarios");
  eq([M.nextRung(CID).name, M.nextRung(CID).i], ["Apply", 0], "the first scenario is next");
  let r = M.answerApply(CID, 0, (sc[0].a + 1) % sc[0].options.length);
  assert(!r.ok && r.why === sc[0].why[(sc[0].a + 1) % sc[0].options.length] && r.right === sc[0].why[sc[0].a], "a miss says why, for the option picked and the right one");
  r = M.answerApply(CID, 0, sc[0].a);
  eq([r.ok, r.counts, rungs(CID)], [true, false, "1100"], "right after the answer was shown is no evidence");
  eq([M.nextRung(CID).i, M.nextRung(CID).wait], [1, false], "the other scenario is next");
  M.answerApply(CID, 1, (sc[1].a + 1) % sc[1].options.length);
  eq(M.nextRung(CID).wait, true, "both missed today: nothing to answer until tomorrow");
  assert(!M.rungItem(TUESDAY) || M.rungItem(TUESDAY).concept !== CID, "and the Daily 15 does not ask");
  Object.values(K.store.state.mind.climb[CID].apply).forEach((a) => { a.at -= DAY; });
  eq([M.nextRung(CID).i, M.nextRung(CID).wait], [0, false], "a day later it can be tried again");
  r = M.answerApply(CID, 0, sc[0].a);
  eq([r.counts, rungs(CID)], [true, "1110"], "right on a later day reaches Apply");
  eq([M.answerApply(CID, 9, 0), M.answerApply(CID, 0, 9)], [null, null], "no such scenario, no such option");
  /* a first-try right answer, on another concept, counts at once */
  M.answerApply("bandwagon", 0, M.routes("bandwagon").apply[0].a);
  eq(rungs("bandwagon"), "0010", "and gives Apply alone, not the rungs below it");
});
step("B · a miss on a later day shows the answer again, so the day starts over", () => {
  const id = "deduction", it = M.routes(id).apply[1], bad = (it.a + 1) % it.options.length;
  const older = () => { K.store.state.mind.climb[id].apply[1].at -= DAY; };
  M.answerApply(id, 1, bad); M.answerApply(id, 1, it.a);       /* missed, then right with the answer in view */
  older(); M.answerApply(id, 1, bad);                          /* next day: missed again */
  eq([M.answerApply(id, 1, it.a).counts, rungs(id)], [false, "0000"], "right straight after that miss is no evidence");
  older();
  eq([M.answerApply(id, 1, it.a).counts, rungs(id)], [true, "0010"], "right first on the day after is");
  delete K.store.state.mind.climb[id];
  finish("F1.3");                                              /* a lesson's check keeps the same rule */
  const chk = () => K.store.state.mind.lessons["F1.3"].check[3], q = M.checkItems("F1.3")[3];
  Object.assign(chk(), { apply: false, at: chk().at - DAY });
  M.answerCheck("F1.3", 3, (q.a + 1) % q.options.length);
  eq([M.answerCheck("F1.3", 3, q.a).counts, M.checkPassed("F1.3")], [false, true], "in a lesson's check too, which stays passed");
  paid = purse();                                              /* F1.3's own first finish, not the climb */
});
step("B · Evaluate needs twenty words, a reason, the other side and a limit", () => {
  eq([M.nextRung(CID).name, M.nextRung(CID).via, M.nextRung(CID).ready], ["Evaluate", "own", true], "the judged case is next");
  const all = { 0: true, 1: true, 2: true };
  let r = M.saveJudgement(CID, [words(M.JUDGE_WORDS - 1)], all);
  eq([r.short, r.reached, rungs(CID)], [true, false, "1110"], "a word short");
  [0, 1, 2].forEach((out) => {
    const t = Object.assign({}, all); delete t[out];
    r = M.saveJudgement(CID, [words(40)], t);
    eq([r.reached, rungs(CID)], [false, "1110"], "without row " + out);
  });
  eq(M.saveJudgement(CID, ["  "], all), null, "ticks with no words save nothing");
  r = M.saveJudgement(CID, [words(M.JUDGE_WORDS)], all);
  eq([r.reached, rungs(CID), M.ladder(CID).level, M.nextRung(CID)], [true, "1111", 4, null], "all three in twenty words: the top of the ladder");
  assert(M.rungCounts()[3] >= 1, "and the desk and the badge count it");
});
step("C · none of it paid, and a rewrite never takes Evaluate away", () => {
  eq(purse(), paid, "no XP, gold, HP or ledger entry from the climb");
  M.saveJudgement(CID, ["I have changed my mind."], { 0: true });
  eq(rungs(CID), "1111", "still at Evaluate");
  eq(K.store.state.mind.climb[CID].judge.bullets, ["I have changed my mind."], "with the newest words kept");
  eq(purse(), paid, "still nothing paid");
});

/* ---------------- D ---------------- */
step("D · climb goes through the gate, and a rebuild keeps the finished days", () => {
  const keep = K.store.state.mind;
  const old = JSON.parse(JSON.stringify(keep)); delete old.climb; old.daily15 = { "2026-12-21": 1 };
  K.store.state.mind = old;                          /* an account from before this release */
  eq(M.ladder(CID).rungs, [true, true, false, false], "read as nothing answered yet");
  assert(!("climb" in K.store.state.mind), "and a read writes nothing");
  M.answerApply(CID, 0, 0);
  assert(K.store.state.mind.climb[CID], "the first write makes the map");
  eq(K.store.state.mind.daily15, { "2026-12-21": 1 }, "the finished days survive the rebuild");
  K.store.state.mind.climb = "x"; M.answerApply(CID, 0, 0);
  assert(K.store.state.mind.climb[CID].apply[0], "a malformed map is rebuilt");
  K.store.state.mind = keep;
});
step("D · two devices' climbs both survive the merge", () => {
  const base = JSON.parse(JSON.stringify(K.store.state)), a = JSON.parse(JSON.stringify(base)), b = JSON.parse(JSON.stringify(base));
  a.mind.climb.premise = { apply: { 0: { ok: true, at: 1, apply: true } } };
  a.mind.climb.deduction = { apply: { 0: { ok: true, at: 1, apply: true } } };
  b.mind.climb.premise = { judge: { bullets: ["b"], ticks: { 0: true }, at: 2 } };
  b.mind.climb.deduction = { apply: { 1: { ok: false, at: 2, apply: false } } };
  const out = K.cloudmerge.merge(base, a, b).doc.mind.climb;
  assert(out.premise.apply[0].ok && out.premise.judge.bullets[0] === "b", "one concept, two rungs: " + JSON.stringify(out.premise));
  eq(Object.keys(out.deduction.apply), ["0", "1"], "two scenarios of one concept");
  assert(out[CID].judge.heldAt, "and what both had is kept");
  assert(/"mind\.climb"/.test(fs.readFileSync(path.join(ROOT, "js/core/cloudsync.js"), "utf8")), "a climb is this device's own data on a first link");
});

step("D · the merge never makes a rung from one device's words and the other's ticks, nor loses one", () => {
  const base = JSON.parse(JSON.stringify(K.store.state)), a = JSON.parse(JSON.stringify(base)), b = JSON.parse(JSON.stringify(base));
  a.mind.climb.premise = { judge: { bullets: [words(30)], ticks: { 0: true }, at: 10 } };
  b.mind.climb.premise = { judge: { bullets: ["short"], ticks: { 1: true, 2: true }, at: 20 } };
  a.mind.explains.premise = { bullets: [words(30)], ticks: { 0: true }, at: 20 };
  b.mind.explains.premise = { bullets: ["short"], ticks: { 1: true }, at: 10 };
  a.mind.climb.deduction = { apply: { 0: { ok: false, at: 30, apply: false } } };
  b.mind.climb.deduction = { apply: { 0: { ok: true, at: 20, apply: true } } };
  a.mind.climb.soundness = { judge: { bullets: [words(30)], ticks: { 0: true, 1: true, 2: true }, at: 5, heldAt: 5 } };
  b.mind.climb.soundness = { judge: { bullets: ["newer"], ticks: { 0: true }, at: 9 } };
  const keep = K.store.state.mind;
  [[a, b], [b, a]].forEach(([l, r], i) => {
    const m = K.cloudmerge.merge(base, l, r).doc.mind;
    K.store.state.mind = m;
    try {
      eq([rungs("premise"), rungs("deduction"), rungs("soundness").slice(3)], ["0000", "0010", "1"], "either way round (" + i + ")");
      eq([m.climb.premise.judge, m.explains.premise], [b.mind.climb.premise.judge, a.mind.explains.premise], "the later writing, whole");
      eq(m.climb.soundness.judge, { bullets: ["newer"], ticks: { 0: true }, at: 9, heldAt: 5 }, "a bar met once stays met");
    } finally { K.store.state.mind = keep; }
  });
});

/* ---------------- E ---------------- */
step("E · a lesson not begun is never the question: its card says to read it first", async () => {
  const id = "charity", own = M.routes(id), ev = own.evaluate;
  finish("F1.6"); hold(id); M.saveExplain("F1.6", [words(20)], { 0: true, 1: true, 2: true });
  assert(!K.store.state.mind.lessons["F1.7"], "F1.7 is unread");
  eq([M.nextRung(id).via, M.nextRung(id).unread], ["own", false], "its own case comes before an unread lesson's position");
  /* the same concept with only F1.7's position above it */
  eq(M.waysTo(id, 3).map((w) => w.via), ["lesson", "own"], "two ways to Evaluate");
  const ways = M.waysTo(id, 3), cut = ways.splice(1, 1);
  try {
    eq([M.nextRung(id).via, M.nextRung(id).lesson, M.nextRung(id).unread], ["lesson", "F1.7", true], "then the way up is unread");
    for (let i = 0; i < 40; i++) { const n = M.rungItem(K.srs.addDays(TUESDAY, i)); assert(!n || n.concept !== id, "the Daily 15 does not ask it"); }
    const c = K.mindRun.rungCard(id);
    assert(/F1\.7 asks for this one/.test(c.textContent) && ui("mind.rung-go", c).textContent === "Open F1.7", "the card opens the lesson: " + c.textContent);
  } finally { ways.push(cut[0]); }
  assert(ev, "and the case is still there");
});
step("E · the Daily 15 asks for a rung whose lower rungs all hold, one it can do there", () => {
  ["F1.1", "F1.2"].forEach(finish);
  ["false-dilemma", "premise", "argument", "conclusion"].forEach(hold);
  const days = Array.from({ length: 60 }, (_, i) => K.srs.addDays(TUESDAY, i));
  const seen = {};
  days.forEach((d) => {
    const n = M.rungItem(d); if (!n) return;
    seen[n.concept] = n;
    const l = M.ladder(n.concept);
    assert(l.rungs.slice(0, n.rung).every(Boolean) && !l.rungs[n.rung], n.concept + " is asked its lowest open rung");
    assert(/^(own|lesson)$/.test(n.via) && !n.wait, n.concept + " by " + n.via);
  });
  assert(seen.premise && seen["false-dilemma"] && seen.argument, "the ready ones take turns: " + Object.keys(seen));
  eq([seen.argument.via, seen.argument.lesson], ["lesson", "F1.1"], "a lesson's own prompt is the way when it has one");
  assert(!seen["standard-form"] && !seen["bandwagon"], "never one whose cards do not hold");
  eq(M.rungItem(TUESDAY), M.rungItem(TUESDAY), "one pick a day");
});
step("E · it takes turns with the Field Guide and the Big Question, and rests in Exam Season", () => {
  const week = () => [1, 2, 3, 4, 5, 6, 7].map((i) => M.question(K.srs.addDays("2026-12-20", i)).kind);
  eq(week(), ["field", "rung", "field", "rung", "field", "rung", "rung"], "with no Big Question this week, Monday to Sunday");
  M.setBq("Is a promise an argument?");
  const on = [2, 4, 6, 7].map((i) => M.question(K.srs.addDays("2026-12-20", i)).kind);
  eq(on, ["rung", "rung", "bq", "bq"], "an open Big Question keeps the weekend");
  M.park("F1.2");
  eq(M.question(TUESDAY).kind, "parked", "a parked prompt still comes first");
  delete K.store.state.mind.parked["F1.2"];
  const season = K.exams.season; K.exams.season = () => ({ on: true });
  try { eq(M.planDay(TUESDAY).question, null, "reviews only"); } finally { K.exams.season = season; }
});
step("E · the Daily 15's question is the rung, and Not today ends it without a mark", async () => {
  const q = M.question(TUESDAY), before = JSON.stringify(K.store.state.mind.climb);
  K.show("mind", { page: "daily" }); await app.settle();
  assert(ui("mind.daily-run").textContent.includes(K.mindRun.RUNG_WORD[q.rung] + " · " + M.concept(q.concept).name), "the plan names it");
  K.store.state.ui.mind.daily.step = "question"; K.rerender(); await app.settle();
  const c = ui("mind.next-rung");
  assert(c && c.getAttribute("data-rung") === M.RUNGS[q.rung], "the rung's card is the question");
  ui("mind.rung-skip", c).click(); await app.settle();
  assert(ui("mind.daily-done"), "the day is done");
  eq(JSON.stringify(K.store.state.mind.climb), before, "and nothing was recorded");
});

/* ---------------- F ---------------- */
step("F · the concept's card climbs: write, answer, judge", async () => {
  const id = "false-dilemma";
  K.show("ref", { subject: "mind", ref: LESSON, tab: "concepts" }); await app.settle();
  assert(!ui("mind.next-rung", card(CID)), "nothing is left to offer at the top");
  assert(ui("mind.own-explain", card(CID)) && ui("mind.own-judge", card(CID)), "what was written is within reach");
  const drawn = JSON.stringify(K.store.state.mind);
  K.rerender(); await app.settle();
  eq(JSON.stringify(K.store.state.mind), drawn, "drawing writes nothing");
  async function write(kind, text, ticks) {
    ui("mind.rung-go", card(id)).click(); await app.settle();
    const sh = ui("mind." + kind), t = sh.querySelector("textarea");
    t.value = text; t.dispatchEvent(new app.window.Event("input"));
    ui("mind." + kind + "-next", sh).click(); await app.settle();
    [...sh.querySelectorAll("input[type='checkbox']")].forEach((cb, i) => { if (ticks[i] !== cb.checked) cb.click(); });
    ui("mind." + kind + "-save", sh).click(); await app.settle();
    const said = ui("mind." + kind + "-saved", sh).textContent;
    sh.querySelector("[data-intent='primary']").click(); await app.settle();
    return said;
  }
  assert(/reaches Explain/.test(await write("explain", words(15), [true, true, false])), "Explain");
  eq(ui("mind.next-rung", card(id)).getAttribute("data-rung"), "Apply", "the card moves on to Apply");
  ui("mind.rung-go", card(id)).click(); await app.settle();
  const it = M.routes(id).apply[0];
  card(id).querySelectorAll("[data-ui~='mind.check-option']")[it.a].click(); await app.settle();
  assert(card(id).textContent.includes(it.why[it.a]), "the answer says why");
  ui("mind.rung-done", card(id)).click(); await app.settle();
  eq(ui("mind.next-rung", card(id)).getAttribute("data-rung"), "Evaluate", "then to Evaluate");
  assert(ui("mind.next-rung", card(id)).textContent.includes(M.routes(id).evaluate.case), "with its case");
  ui("mind.rung-go", card(id)).click(); await app.settle();
  { const sh = ui("mind.judge"), t = sh.querySelector("textarea"), ev = M.routes(id).evaluate;
    t.value = words(30); t.dispatchEvent(new app.window.Event("input"));
    ui("mind.judge-next", sh).click(); await app.settle(); ui("mind.ask-push", sh).click(); await app.settle();
    let ask = ui("mind.ask");
    if (!ui("mind.what-is-sent", ask)) { [...ask.querySelectorAll("button")].find((x) => /what is sent/.test(x.textContent)).click(); await app.settle(); }
    assert(ui("mind.what-is-sent", ask).textContent.includes(ev.case) && ui("mind.ask-payload", ask).textContent.includes(ev.q), "a push back carries the case, and shows it first");
    [...ask.querySelectorAll("button")].find((x) => x.textContent === "Cancel").click(); await app.settle();
    [...sh.querySelectorAll("button")].find((x) => /Edit/.test(x.textContent)).click(); await app.settle();
    [...sh.querySelectorAll("button")].find((x) => x.textContent === "Not now").click(); await app.settle(); }
  assert(/Still to add for Evaluate: a limit/.test(await write("judge", words(30), [true, true, false])), "a missing row is named");
  assert(/still to add a limit/.test(ui("mind.next-rung", card(id)).textContent), "and the card remembers it");
  assert(/reaches Evaluate/.test(await write("judge", words(30), [true, true, true])), "Evaluate");
  assert(!ui("mind.next-rung", card(id)), "the top of the ladder");
  eq(app.errors, [], "no errors");
});

/* ---------------- G ---------------- */
/* each step starts from a fresh app: the checkpoint's record is what is under test */
const F1 = () => app.window.KOS_MIND.CHECKPOINTS.F1;
const SAID = "The friend is half right, since losing a streak does sting, but many people feeling it is not a reason that the argument holds.";
const ALL = { 0: true, 1: true, 2: true, 3: true };
async function anew() {
  if (app && app.close) app.close();
  app = await boot({ clock: TUESDAY + "T10:00:00" });
  K = app.KOS; M = K.mind; doc = app.document;
}
const wrong = (qi) => (F1().apply[qi].a + 1) % F1().apply[qi].options.length;
const answer = (qi, ok) => M.answerScenario("F1", qi, ok ? F1().apply[qi].a : wrong(qi));
const back = (days) => { const r = K.store.state.mind.checkpoints.F1; if (r.lastAt) r.lastAt -= days * DAY; Object.values(r.answers || {}).forEach((a) => { a.at -= days * DAY; }); };
const rungsOf = () => F1().concepts.map((c) => c + ":" + rungs(c)).join(" ");

step("G · one letter with every box ticked passes nothing, pays nothing and gives no rung", async () => {
  await anew();
  const p0 = purse();
  [["x"], ["x", "y", "z"], [words(19)], ["- - - . . . ! ! ! ? ? ? - - - . . . ! ! ! ? ? ?"]].forEach((bullets) => {
    const out = M.recordCheckpoint("F1", { cards: 8, apply: { 0: true, 1: true, 2: true }, synth: { bullets, ticks: ALL } });
    eq([out.pass, out.paid, out.rubric, out.missing.words > 0, out.missing.rubric], [false, false, 0, true, 0], JSON.stringify(bullets).slice(0, 30));
  });
  eq(purse(), p0, "nothing paid, nothing logged");
  const r = K.store.state.mind.checkpoints.F1;
  eq([r.doneAt, r.paidAt, Object.keys(r.synth.ticks)], [undefined, undefined, []], "not passed, and no tick is kept");
  ["argument", "hidden-premise"].forEach((c) => assert(!M.ladder(c).rungs[1], c + ": no Explain"));
  ["induction", "steelman"].forEach((c) => assert(!M.ladder(c).rungs[3], c + ": no Evaluate"));
  assert(!M.finished("F1.8"), "the lesson is not finished");
  eq(M.JUDGE_WORDS, 20, "the bar is a judged case's");
  const out = M.recordCheckpoint("F1", { cards: 8, apply: { 0: true, 1: true, 2: true }, synth: { bullets: [words(20)], ticks: ALL } });
  eq([out.pass, out.paid, out.missing], [true, true, { apply: 0, rubric: 0, words: 0 }], "twenty words pass, and pay once");
});
step("G · ticks beside short words never lean on an older, longer answer, nor replace it", () => {
  const r = K.store.state.mind.checkpoints.F1;
  r.synth = { bullets: [SAID], ticks: { 0: true } };
  M.recordCheckpoint("F1", { apply: {}, synth: { bullets: ["x"], ticks: ALL } });
  eq([r.synth.bullets, r.synth.ticks], [[SAID], { 0: true }], "the long answer and its own tick stand");
  assert(!M.ladder("steelman").rungs[3], "and the new ticks give nothing");
});
step("G · a scenario missed and retaken the same day counts for the pass, and not for Apply until another day", async () => {
  await anew();
  eq(answer(0, false), { ok: false, counts: false }, "a miss"); answer(1, true); answer(2, true);
  eq(M.ladder("argument").rungs[2], false, "no Apply from a miss");
  M.recordCheckpoint("F1", { apply: { 1: true, 2: true }, synth: { bullets: [SAID], ticks: {} } });
  eq(answer(0, true), { ok: true, counts: false }, "right straight after: right, and it does not count");
  answer(1, true); answer(2, true);
  const out = M.recordCheckpoint("F1", { apply: { 0: true, 1: true, 2: true }, synth: { bullets: [SAID], ticks: ALL } });
  eq([out.pass, out.right], [true, 3], "it is right for the pass, as in a lesson's check");
  assert(!K.store.state.mind.checkpoints.F1.apply[0], "nothing is kept for Apply");
  eq(M.ladder("argument").rungs[2], false, "argument, whose only way to Apply is this scenario, has none");
  eq([M.nextRung("argument").name, M.nextRung("argument").wait], ["Apply", true], "its next rung waits for tomorrow");
  back(1);
  eq(M.nextRung("argument").wait, false, "a day on, it can be asked");
  eq(answer(0, false), { ok: false, counts: false }, "missed again on a later day");
  eq(answer(0, true).counts, false, "that miss showed the answer again, so the day starts over");
  back(1);
  eq(answer(0, true), { ok: true, counts: true }, "right on another day counts");
  assert(M.ladder("argument").rungs[2], "and argument reaches Apply");
  answer(0, false);
  assert(M.ladder("argument").rungs[2], "a later miss never takes it away");
});
step("G · leaving a checkpoint half way and starting again is no way round it", async () => {
  await anew();
  answer(0, false);
  delete M.ui().cp;
  eq(answer(0, true).counts, false, "the miss is remembered though that try was never finished");
  eq([M.answerScenario("F1", 9, 0), M.answerScenario("F1", 0, 99), M.answerScenario("ZZ", 0, 0)], [null, null, null], "what is not there is refused");
});
step("G · a record from before these rules keeps its pass, its pay and every rung", async () => {
  await anew();
  const at = Date.now() - 30 * DAY;
  /* as kos-code-25 wrote it: a one-word judgement, no answers map */
  K.store.state.mind.checkpoints.F1 = { cards: 6, apply: { 0: true, 1: true }, synth: { bullets: ["fine"], ticks: { 0: true, 1: true, 2: true } }, lastAt: at, tries: 2, doneAt: at, paidAt: at };
  K.store.state.mind.lessons["F1.8"] = { pages: { 0: at }, doneAt: at };
  M.normalise(K.store.state.mind);
  const had = rungsOf(), p0 = purse();
  assert(/argument:0110/.test(had) && /hidden-premise:011/.test(had) && /induction:0001/.test(had), "the old evidence still counts: " + had);
  assert(M.finished("F1.8"), "still passed");
  K.show("ref", { subject: "mind", ref: "F1.8" }); await app.settle();
  assert(/Passed: .* 3 of 4 rubric points/.test(ui("mind.checkpoint").textContent), "the page says so");
  eq(rungsOf(), had, "opening it changes nothing");
  answer(0, false); answer(1, false);
  M.recordCheckpoint("F1", { apply: {}, synth: { bullets: ["x"], ticks: ALL } });
  eq(rungsOf(), had, "a bad retake lowers nothing, and its short words raise nothing");
  M.recordCheckpoint("F1", { apply: { 0: true, 1: true, 2: true }, synth: { bullets: [SAID], ticks: ALL } });
  eq(purse(), p0, "a second pass is not paid");
  /* a failed one from before: the scenario it missed that day waits, on a later day it counts */
  K.store.state.mind.checkpoints.F1 = { cards: 0, apply: { 1: true }, synth: { bullets: ["?"], ticks: {} }, lastAt: Date.now(), tries: 1 };
  eq([answer(0, true).counts, answer(1, true).counts], [false, true], "missed today: not yet; right before: it stands");
  K.store.state.mind.checkpoints.F1 = { cards: 0, apply: {}, synth: { bullets: ["?"], ticks: {} }, lastAt: at, tries: 1 };
  eq(answer(0, true).counts, true, "missed last month: it counts");
});
step("G · two devices' answers merge whole: a miss on one never takes the other's Apply, and none is made", () => {
  const merge = (l, r) => K.cloudmerge.merge({ mind: M.normalise({}) }, { mind: M.normalise({ checkpoints: { F1: l } }) }, { mind: M.normalise({ checkpoints: { F1: r } }) }).doc.mind.checkpoints.F1;
  const now = Date.now(), hit = { apply: { 0: true }, answers: { 0: { ok: true, at: now, apply: true } } }, miss = { apply: {}, answers: { 0: { ok: false, at: now + 5, apply: false } } },
    late = { apply: {}, answers: { 0: { ok: true, at: now + 9, apply: false } } };
  [[hit, miss], [miss, hit]].forEach(([l, r]) => { const m = merge(l, r); eq([m.answers[0], m.apply], [hit.answers[0], { 0: true }], "the counted answer is kept"); });
  [[late, miss], [miss, late]].forEach(([l, r]) => { const m = merge(l, r); eq([m.answers[0], m.apply], [late.answers[0], {}], "right but late stays late"); });
  /* a miss on a LATER day than the late answer holds Apply for its own day too */
  const y = { apply: {}, answers: { 0: { ok: true, at: now - DAY, apply: false } } };
  [[y, miss], [miss, y]].forEach(([l, r]) => {
    K.store.state.mind.checkpoints.F1 = merge(l, r);
    eq(answer(0, true).counts, false, "missed today on one device: the merge doesn't let it count today");
    eq(M.ladder("argument").rungs[2], false, "and no Apply");
  });
  const rec = (t, k) => ({ apply: {}, synth: { bullets: [t], ticks: k } });
  [[rec("x", {}), rec(SAID, { 0: true })], [rec(SAID, { 0: true }), rec("x", {})]].forEach(([l, r]) => eq(merge(l, r).synth, { bullets: [SAID], ticks: { 0: true } }, "a short text never replaces a long one"));
});
step("G · one letter typed twenty times is not an answer, and the page counts what is saved", () => {
  const n = (...b) => M.synthWords(b);
  eq([n("a ".repeat(20)), n("b c d e f g h j k l m n o p q r s t u v"), n("asdf ".repeat(20)), n("", "- . ,")], [3, 0, 3, 0], "filler");
  eq([n(words(20)), n("I think a fair case is stronger than a loud one.")], [20, 11], "ordinary words all count");
  eq(n(...words(20).split(" ")), 12, "only the twelve bullets that are kept are counted");
  assert(n(SAID) >= 20, "a real judgement passes: " + n(SAID));
  const out = M.recordCheckpoint("F1", { apply: { 0: true, 1: true, 2: true }, synth: { bullets: ["a ".repeat(20)], ticks: ALL } });
  eq([out.pass, out.missing.words], [false, 17], "every box ticked, and still no pass");
});
step("G · the page: the count as it is typed, Finish refused while short, and a late answer said so", async () => {
  await anew();
  K.store.setStatus("mind", "F1.8", "started");
  K.show("ref", { subject: "mind", ref: "F1.8" }); await app.settle();
  assert(/at least 20 words/.test(ui("mind.cp-rule").textContent), "the rule is stated: " + ui("mind.cp-rule").textContent);
  answer(0, false);
  M.ui().cp = { F1: { step: "apply", i: 0, cards: 0, apply: {}, map: null, synth: [], ticks: {} } };
  K.show("ref", { subject: "mind", ref: "F1.8" }); await app.settle();
  doc.querySelectorAll("[data-ui~='mind.checkpoint'] .k-qz-opt")[F1().apply[0].a].click();
  assert(/^Right, but after the answer was shown: it counts for Apply on another day\./.test(ui("mind.cp-why").textContent), ui("mind.cp-why").textContent);
  M.ui().cp = { F1: { step: "synth", i: 0, cards: 8, apply: { 0: true, 1: true, 2: true }, map: null, synth: ["x"], ticks: ALL } };
  K.show("ref", { subject: "mind", ref: "F1.8" }); await app.settle();
  eq(ui("mind.cp-words").textContent, "0 words · 20 more to go", "the count");
  const tries = () => K.store.state.mind.checkpoints.F1.tries || 0, t0 = tries();
  ui("mind.cp-finish").click();
  assert(ui("mind.cp-finish") && tries() === t0, "Finish does not finish");
  assert(/20 words or more/.test(ui("mind.checkpoint").querySelector("[role='alert']").textContent), "and says why");
  const t = ui("mind.checkpoint").querySelector("textarea"); t.value = SAID; t.dispatchEvent(new app.window.Event("input", { bubbles: true }));
  assert(/ · enough$/.test(ui("mind.cp-words").textContent) && ui("mind.cp-words").getAttribute("data-state") === "enough", "enough");
  ui("mind.cp-finish").click();
  assert(ui("mind.cp-done") && /Checkpoint passed/.test(ui("mind.cp-done").textContent), "then it passes");
  eq(app.errors, [], "errors");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + (e && e.stack || e)); }
  }
  console.log("\n" + "=".repeat(30));
  if (failed) { console.log("SMOKE258 FAIL — " + failed + " step(s)"); process.exit(1); }
  console.log("SMOKE258 PASS — every Mind concept can climb the whole ladder (" + steps.length + " steps).");
  process.exit(0);
})();

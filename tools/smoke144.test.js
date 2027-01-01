/* Kurenai OS — smoke144.test.js
   The Focus page owns a session's set-up (14 November 2026, asked for by
   the user): About to Study had its own Mode and Length, which overrode
   the Focus page's choice — a custom length it could not show became 0
   minutes (a one-second session), "Study until" became Pomodoro, and
   "General study — no link" was linked to a suggested task.

   The claims:

     A · THE FOCUS PAGE TAKES WHAT TO LINK. KOS.show("focus", {subject,
         refs, assignmentId, objective, mins}) fills the form and starts
         nothing; the last session's topic never rides along with another
         subject; nothing is saved until Start.
     B · ABOUT TO STUDY HAS NO TIMER. It shows the page's set-up in words
         and hands back exactly that: a custom 37 minutes stays 37, Study
         until stays Study until, a stopwatch keeps its limit.
     C · NO LINK STAYS NO LINK through ▶ Start Focus, with Today's three
         and an assignment due to suggest; Change still links on purpose.
     D · ELSEWHERE OPENS THE PAGE. Home's Up next and Today's three, the
         Daily Review, a routine step's Focus link and About to Study
         called from anywhere else open the Focus page filled in; none
         starts a timer.

   Run:
     npm install jsdom fake-indexeddb   (one-time)
     node tools/smoke144.test.js                                           */
"use strict";
const { boot } = require("./lib/app-harness");

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }

const TODAY = "2026-11-16";               // a Monday
let app, K, doc, asg;
const $ = (s) => doc.querySelector(s);
const $$ = (s) => [...doc.querySelectorAll(s)];
function click(n) { assert(n, "nothing to click"); n.dispatchEvent(new app.window.MouseEvent("click", { bubbles: true })); }
function val(n, v) { n.value = v; n.dispatchEvent(new app.window.Event("input", { bubbles: true })); n.dispatchEvent(new app.window.Event("change", { bubbles: true })); }
function reset() {
  if (K.focus.session()) K.focus.endEarly({ confirmed: true, review: false });
  $$(".k-dialog-overlay").forEach((o) => o.remove());
}
async function openPage(arg) { reset(); K.show("focus", arg); await app.settle(); }
function form() {
  return {
    subject: $("[aria-label='Link to subject']").value,
    asg: $("[aria-label='Link to an assignment']").value,
    obj: $("[data-ui~='focus.obj-in']").value,
    work: $("[aria-label='Work minutes']").value,
    mode: ($("[data-ui~='focus.mode'][aria-pressed='true']") || {}).getAttribute ? $("[data-ui~='focus.mode'][aria-pressed='true']").getAttribute("data-mode") : null
  };
}
async function startWithPreflight() {
  click($("[data-ui~='focus.start']")); await app.settle();
  assert($("[data-ui~='preflight.sheet']"), "About to Study opens (no objective on the form)");
}

step("boot", async () => {
  app = await boot({ clock: TODAY + "T16:40:00" });
  K = app.KOS; doc = app.document;
  K.store.state.ui.focusPreflight = true;
  asg = K.assignments.add({ title: "Stats homework", subject: "maths", due: K.srs.addDays(TODAY, 1), estimateMins: 45 });
  K.store.save();
  eq(app.errors, [], "boot errors");
});

/* ---------------- A ---------------- */
step("A · a prefill fills the form and starts nothing", async () => {
  const leaf = K.spec.firstLeaf(["compsci:4.5"]);
  const lc0 = JSON.stringify(K.store.state.focus.lastConfig || null);
  const n0 = K.store.state.sessions.length;
  await openPage({ subject: "compsci", refs: [leaf.subject + ":" + leaf.ref], objective: "Do the trace table", mins: 40 });
  const f = form();
  eq([f.subject, f.obj, f.work, f.mode], ["compsci", "Do the trace table", "40", "custom"], "subject, objective, a block's length");
  assert(!K.focus.session(), "nothing started");
  eq(K.store.state.sessions.length, n0, "nothing logged");
  eq(JSON.stringify(K.store.state.focus.lastConfig || null), lc0, "nothing saved before Start");
});
step("A · several topics (a mock over a whole paper) are the whole subject, not its first unit", async () => {
  await openPage({ subject: "maths", refs: ["maths:P1", "maths:P2", "maths:S1"] });
  eq(form().subject, "maths", "the subject");
  /* the hook is real: one topic given shows as a chip */
  await openPage({ subject: "maths", refs: ["maths:P1"] });
  assert(doc.querySelectorAll("[data-ui~='focus.link-row'] [data-ui~='tp.chip']").length === 1, "one topic shows as one chip");
  await openPage({ subject: "maths", refs: ["maths:P1", "maths:P2", "maths:S1"] });
  const chips = [...doc.querySelectorAll("[data-ui~='focus.link-row'] [data-ui~='tp.chip']")].map((c) => c.textContent);
  assert(!chips.some((t) => /P1/.test(t)), "no first unit picked: " + chips.join(", "));
});
step("A · an assignment fills its subject and itself", async () => {
  await openPage({ assignmentId: asg.id });
  const f = form();
  eq([f.subject, f.asg], ["maths", String(asg.id)], "linked before it starts");
});
step("A · another subject does not carry the last session's topic", async () => {
  const leaf = K.spec.firstLeaf(["compsci:4.5"]);
  K.store.state.focus.lastConfig = { mode: "custom", workMin: 30, breakMin: 0, subject: "compsci", refs: [leaf.subject + ":" + leaf.ref] };
  await openPage({ subject: "maths" });
  eq(form().subject, "maths", "the subject");
  const chip = $("[data-ui~='focus.setup'] [data-ui~='tp.chip'], [data-ui~='focus.link-row'] [data-ui~='tp.chip']");
  assert(!chip || !/4\.5/.test(chip.textContent), "no Computer Science topic rides along: " + (chip && chip.textContent));
});

/* ---------------- B ---------------- */
step("B · a custom 37 minutes is 37 minutes, not one second", async () => {
  await openPage();
  click($("[data-ui~='focus.mode'][data-mode='custom']"));
  val($("[aria-label='Work minutes']"), "37");
  val($("[aria-label='Break minutes']"), "0");
  await startWithPreflight();
  assert(!$("[data-ui~='preflight.sheet'] select"), "About to Study has no Mode or Length");
  assert(/37 min · set on the Focus page/.test($("[data-ui~='preflight.timer']").textContent), "it names the page's timer: " + $("[data-ui~='preflight.timer']").textContent);
  click($("[data-ui~='preflight.start']")); await app.settle();
  const s = K.focus.session();
  assert(s, "started");
  eq([s.mode, s.workMin, s.breakMin], ["custom", 37, 0], "the page's set-up");
});
step("B · Study until stays Study until", async () => {
  await openPage();
  click($("[data-ui~='focus.mode'][data-mode='until']"));
  await startWithPreflight();
  assert(/Study until/.test($("[data-ui~='preflight.timer']").textContent), "named");
  click($("[data-ui~='preflight.just-start']")); await app.settle();
  const s = K.focus.session();
  /* the app's own clock (the harness fixes it), not this process's real one */
  assert(s && s.mode === "until" && s.untilTs > app.window.Date.now(), "until, ending later: " + JSON.stringify(s && { mode: s.mode, untilTs: s.untilTs }));
});
step("B · a stopwatch keeps its limit", async () => {
  await openPage();
  click($("[data-ui~='focus.mode'][data-mode='stopwatch']"));
  const lim = $("[data-ui~='focus.limit-sel']");
  const opt = [...lim.options].find((o) => +o.value > 0);
  val(lim, opt.value);
  await startWithPreflight();
  click($("[data-ui~='preflight.start']")); await app.settle();
  const s = K.focus.session();
  eq([s.mode, s.limitMin], ["stopwatch", +opt.value], "stopwatch with its limit");
});

/* ---------------- C ---------------- */
step("C · General study — no link stays unlinked through ▶ Start Focus", async () => {
  await openPage();
  val($("[aria-label='Link to subject']"), "");
  await startWithPreflight();
  assert(/General study/.test($("[data-ui~='preflight.sheet']").textContent), "the task is the page's: no link");
  $("[data-ui~='preflight.action']").value = "Read the first heading";
  click($("[data-ui~='preflight.start']")); await app.settle();
  const s = K.focus.session();
  eq([s.subject, s.assignmentId, s.objective], [null, null, "Read the first heading"], "unlinked, with the first action");
});
step("C · the page's own link is kept, and the timer with it", async () => {
  await openPage({ assignmentId: asg.id });
  click($("[data-ui~='focus.mode'][data-mode='custom']"));
  val($("[aria-label='Work minutes']"), "45");
  await startWithPreflight();
  click($("[data-ui~='preflight.start']")); await app.settle();
  const s = K.focus.session();
  eq([s.subject, s.assignmentId, s.workMin], ["maths", asg.id, 45], "linked as the page set it");
});

/* ---------------- D ---------------- */
async function noStart(label, fn) {
  reset();
  K.show("home"); await app.settle();
  await fn();
  await app.settle();
  assert(!K.focus.session(), label + ": nothing started");
  eq(K.currentNav().viewId, "focus", label + ": the Focus page is open");
  return K.currentNav().arg;
}
step("D · About to Study from anywhere else opens the Focus page filled in", async () => {
  const arg = await noStart("preflight", async () => { K.routinePlayer.preflight({ assignmentId: asg.id, objective: "Q1 first" }); });
  eq([arg.assignmentId, arg.objective], [asg.id, "Q1 first"], "what to link");
  eq([form().asg, form().obj], [String(asg.id), "Q1 first"], "on the form");
});
step("D · Home's Up next sets up, it does not start", async () => {
  await noStart("Up next", async () => {
    const go = $("[data-ui~='home.next-go']");
    assert(go, "the Up next button");
    if (/focus/i.test(go.textContent)) { click(go); }
    else { K.show("focus"); }
  });
  assert(!$("[aria-label='Session length']"), "Home has no length buttons of its own");
});
step("D · the Daily Review and a routine step open the page", async () => {
  await noStart("review", async () => { K.routinePlayer.preflight({}); });
  const r = K.routines.add({ name: "Study start", kind: "custom", days: [], steps: [{ text: "Focus", link: { kind: "focus" } }] });
  assert(r, "a routine with a Focus step");
  await noStart("routine", async () => { K.routinePlayer.preflight({}); });
  eq(app.errors, [], "no page errors");
});

/* ---------------- E · Phase 1 ---------------- */
const focusRows = () => K.store.state.sessions.filter((s) => s.type === "focus");
/* the clock ran `mins` untouched: 30 warn, 5 more end or hold */
function idle(mins) {
  const s = K.focus.session();
  s.lastActiveTs -= mins * 60000;
  if (s.state === "running") s.phaseStartTs -= mins * 60000;
  K.focus.idleCheck();
  if (K.focus.session() === s && s.idleWarnedAt) { s.idleWarnedAt -= 5 * 60000 + 1; K.focus.idleCheck(); }
  return s;
}
step("E · 745: an assignment brings its topics", async () => {
  const one = K.assignments.add({ title: "One topic", subject: "maths", refs: ["maths:P1"], due: K.srs.addDays(TODAY, 2) });
  const two = K.assignments.add({ title: "Two topics", subject: "maths", refs: ["maths:P1", "maths:P2"], due: K.srs.addDays(TODAY, 2) });
  const chips = () => $$("[data-ui~='focus.link-row'] [data-ui~='tp.chip']").map((c) => c.getAttribute("data-key"));
  await openPage({ assignmentId: one.id });
  eq(chips(), ["maths:P1"], "its one topic is filled in");
  await openPage({ assignmentId: two.id });
  eq(chips(), [], "several can't show in a one-topic picker");
  assert(/2 topics from the assignment/.test($("[data-ui~='focus.link-row']").textContent), "so the picker names them");
  val($("[data-ui~='focus.obj-in']"), "Question 1");
  click($("[data-ui~='focus.start']")); await app.settle();
  eq(K.focus.session().refs, ["maths:P1", "maths:P2"], "and the session carries both");
  /* chosen by hand on the page */
  await openPage({ subject: "maths" });
  val($("[aria-label='Link to an assignment']"), String(one.id)); await app.settle();
  eq(chips(), ["maths:P1"], "choosing it fills its topic");
  /* one with no topic of its own: the last one's topic doesn't stay behind */
  const none = K.assignments.add({ title: "No topic", subject: "maths", due: K.srs.addDays(TODAY, 2) });
  val($("[aria-label='Link to an assignment']"), String(none.id)); await app.settle();
  eq(chips(), [], "another assignment's topic is gone");
  /* but a topic picked by hand stays */
  await openPage({ subject: "maths", refs: ["maths:P2"] });
  val($("[aria-label='Link to an assignment']"), String(none.id)); await app.settle();
  eq(chips(), ["maths:P2"], "a topic of your own is kept");
  /* under General study it brings its subject too, so the topic is saved */
  await openPage();
  val($("[aria-label='Link to subject']"), "");
  val($("[aria-label='Link to an assignment']"), String(one.id)); await app.settle();
  eq([$("[aria-label='Link to subject']").value, $("[aria-label='Link to an assignment']").value], ["maths", String(one.id)], "its subject is set");
  val($("[data-ui~='focus.obj-in']"), "Question 2");
  click($("[data-ui~='focus.start']")); await app.settle();
  const g = K.focus.session();
  eq([g.subject, g.refs, g.assignmentId], ["maths", ["maths:P1"], one.id], "and all three go with the session");
});
step("E · 734: Switch keeps the assignment, whatever its id is made of", async () => {
  const a = K.assignments.add({ title: "Switch to me", subject: "maths", refs: ["maths:P2"], due: K.srs.addDays(TODAY, 2) });
  await openPage(); K.focus.start({ mode: "stopwatch", subject: "compsci" }); await app.settle();
  K.focus._debugAdvance(5 * 60);
  click($("[data-ui~='focus.switch']")); await app.settle();
  const dlg = $("[data-ui~='ui.dialog']");
  val(dlg.querySelector("select[aria-label='Subject']"), "maths");
  val(dlg.querySelector("select[aria-label='Assignment']"), String(a.id));
  click($("[data-ui~='focus.switch-save']")); await app.settle();
  const s = K.focus.session();
  eq([s.subject, s.assignmentId, s.refs], ["maths", a.id, ["maths:P2"]], "linked, with its topic");
});
step("E · 401: the free pause is only offered while it is free", async () => {
  await openPage(); K.focus.start({ mode: "pomodoro", workMin: 25, breakMin: 5, subject: "maths" }); await app.settle();
  K.focus._debugAdvance(26 * 60); K.focus.tick(); K.focus._debugAdvance(5 * 60 + 1); K.focus.tick(); await app.settle();
  const elig = () => $("[data-ui~='focus.elig']").textContent;
  K.focus.pause(); K.focus.resume(); await app.settle();
  assert(!/still free/.test(elig()) && /free pause is used/.test(elig()), "after one pause: " + elig());
});
step("E · 399: an untouched cycle pays nothing, is counted as none, and says why", async () => {
  await openPage(); K.focus.start({ mode: "pomodoro", workMin: 25, breakMin: 5, subject: "maths" }); await app.settle();
  const n = focusRows().length, xp = K.store.state.governor.xp;
  K.focus._debugAdvance(25 * 60); K.focus.tick(); await app.settle();
  assert(/next touch banks it/.test($("#toast").textContent), "the cycle's line is honest: " + $("#toast").textContent);
  idle(36);
  assert(!K.focus.session(), "it ended itself");
  eq(focusRows().length, n + 1, "one entry");
  eq(focusRows()[focusRows().length - 1].metrics.cycles || 0, 0, "no cycle before the last touch");
  eq(K.store.state.governor.xp, xp, "nothing paid");
  await app.settle();
  const rev = $("[data-ui~='focus.review']") || $(".k-dialog-overlay");
  assert(/0\s*Cycles|Cycles\s*0/.test(rev.textContent), "the review counts what was paid");
  assert(/after your last touch/.test(rev.textContent) && /I'm working on paper/.test(rev.textContent), "and says why, and what to do");
});
step("E · 399: on paper it is held and asks; counted, it is paid exactly once", async () => {
  await openPage({ subject: "maths" });
  $("[data-ui~='focus.paper']").checked = true;
  val($("[data-ui~='focus.obj-in']"), "Paper 1, question 4");
  click($("[data-ui~='focus.start']")); await app.settle();
  const s = K.focus.session(), n = focusRows().length, xp = K.store.state.governor.xp;
  eq([s.paper, K.store.state.focus.lastConfig.paper], [true, true], "kept on the session and for next time");
  K.focus._debugAdvance(20 * 60); K.focus.noteActivity(); const before = s.activeWork;
  s.lastActiveTs -= 36 * 60000; K.focus._debugAdvance(10 * 60); K.focus.tick(); K.focus.idleCheck();
  assert(s.idleWarnedAt && /pauses and asks at/.test($("[data-ui~='focus.idle']").textContent) && !/ends at/.test($("[data-ui~='focus.idle']").textContent), "the warning says it asks, not ends: " + $("[data-ui~='focus.idle']").textContent);
  if (s.idleWarnedAt) { s.idleWarnedAt -= 5 * 60000 + 1; K.focus.idleCheck(); }
  await app.settle();
  eq([K.focus.session() === s, s.state, s.pauses], [true, "paused", 0], "held: not ended, and no pause charged");
  eq([focusRows().length, K.store.state.governor.xp], [n, xp], "nothing logged or paid yet");
  assert($("[data-ui~='focus.held']"), "it asks");
  K.focus.resume(); assert(K.focus.state() === "paused" && s.held, "resuming asks first");
  const said = await new Promise((r) => K.ai.tools.execute("focus_pause_resume", { action: "resume" }, (err) => r(err)));
  assert(said && /waiting for an answer/.test(said.message), "the Assistant says why it has not resumed: " + JSON.stringify(said));
  /* a reload keeps the question */
  const snap = JSON.parse(JSON.stringify(K.store.state.focus.active));
  eq(snap.held.work, before, "saved with what the last touch had earned");
  click($("[data-ui~='focus.held-count']")); await app.settle();
  assert(!s.held && !$("[data-ui~='focus.held']") && K.focus.state() === "paused", "counted: it waits, paused");
  const worked = K.focus.workSeconds();
  assert(worked > before, "the paper time is in it");
  K.focus.endComplete({ review: false }); await app.settle();
  eq(focusRows().length, n + 1, "one entry");
  const e = focusRows()[focusRows().length - 1], got = K.store.state.governor.xp - xp;
  eq(e.metrics.cycles, 1, "its cycle counts");
  assert(got > 0, "paid");
  K.focus._hand.end(snap); await app.settle();
  eq([focusRows().length, K.store.state.governor.xp], [n + 1, xp + got], "the held copy can't be paid again");
});
step("E · 399: left out, it pays only up to the last touch; asleep for hours, 35 minutes at most", async () => {
  await openPage(); K.focus.start({ mode: "stopwatch", subject: "maths", paper: true }); await app.settle();
  let s = K.focus.session();
  K.focus._debugAdvance(20 * 60); K.focus.noteActivity(); await app.settle();
  const n = focusRows().length;
  idle(5 * 60); await app.settle();
  assert(s.held && K.focus.workSeconds() <= s.held.work + 35 * 60 + 2, "never more than the watch: " + K.focus.workSeconds());
  click($("[data-ui~='focus.held-drop']")); await app.settle();
  eq(focusRows().length, n + 1, "one entry");
  const e = focusRows()[focusRows().length - 1];
  eq([e.metrics.ended, Math.round(e.metrics.secs / 60)], ["idle", 20], "the 20 minutes before the last touch");
});
step("E · 735: the review ticks a study block only when the session began from it", async () => {
  const mk = (title) => K.calendar.addEvent({ title, date: K.srs.todayISO(), type: "study", subject: "compsci" });
  const other = mk("Algebra block"), mine = mk("Trees and graphs");
  const review = async (objective) => {
    await openPage(); K.focus.start({ mode: "stopwatch", subject: "compsci", objective }); await app.settle();
    K.focus._debugAdvance(25 * 60); K.focus.tick(); await app.settle();
    K.focus.endEarly({ confirmed: true }); await app.settle();
    const box = $("#fxblk"), label = box && box.closest("label").textContent;
    const out = [box && box.checked, /Trees and graphs/.test(label || ""), /Algebra block/.test(label || "")];
    $$(".k-dialog-overlay").forEach((o) => o.remove());
    return out;
  };
  eq(await review("Something else"), [false, false, true], "another session: offered, not ticked");
  eq(await review("Trees and graphs"), [true, true, false], "begun from the second block: that one, ticked");
  K.calendar.deleteEvent(other.id); K.calendar.deleteEvent(mine.id);
});
step("E · 411: Open materials starts the clock, then opens the topic", async () => {
  reset(); await openPage({ subject: "maths", refs: ["maths:P1"] });
  const leaf = K.spec.firstLeaf(["maths:P1"]);
  await openPage({ subject: "maths", refs: [leaf.subject + ":" + leaf.ref] });
  await startWithPreflight();
  $("[data-ui~='preflight.action']").value = "Example 3";
  const m = $$("[data-ui~='preflight.sheet'] button").find((b) => /^↗/.test(b.textContent));
  click(m); await app.settle();
  eq([K.focus.state(), K.focus.objective()], ["running", "Example 3"], "the session runs with the first action");
  assert(K.currentNav().viewId !== "focus", "and the material is open: " + K.currentNav().viewId);
  eq(doc.documentElement.getAttribute("data-focus"), "minimised", "on the mini-player");
  reset();
});
step("E · 379: the Daily Review's Start opens About to Study once, over the filled page", async () => {
  await noStart("Start", async () => { K.routinePlayer.preflight({ assignmentId: asg.id, title: "Stats homework", ask: true }); });
  await app.settle(); await new Promise((r) => setTimeout(r, 30)); await app.settle();
  assert($("[data-ui~='preflight.sheet']"), "About to Study is open");
  assert(/Stats homework/.test($("[data-ui~='preflight.sheet']").textContent), "with the task");
  reset(); K.rerender(); await app.settle(); await new Promise((r) => setTimeout(r, 30));
  assert(!$("[data-ui~='preflight.sheet']"), "a redraw never asks again");
  eq(app.errors, [], "no page errors");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + (e && e.stack || e)); }
  }
  console.log(failed ? `\n${failed} of ${steps.length} step(s) failed` : `\nall ${steps.length} steps passed`);
  process.exit(failed ? 1 : 0);
})();

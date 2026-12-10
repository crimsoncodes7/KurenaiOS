/* Kurenai OS — smoke213.test.js
   Phase 3 Wave 2, C2-A: fifteen P2 findings, each pinned to its id.

     A · budget      boot JS at or below 5,370,002 B (smoke205), the lazy index current
                     and run_smoke finds this suite.
     B · CARBON-SWEEP2-2  KOS.show("tasks") lands on Routines: the address is
                     #/routines, the view id routines, and READS.tasks is
                     READS.routines.
     C · CARBON-1-2  #/files and a topic read folders, #/mind/daily exams,
                     #/calendar sessions, #/code and #/japanese errorLog; a
                     folder deleted elsewhere stops being the open one on the
                     next paint of the folder row. (smoke139 N now draws
                     #/mind/daily and seeds a folder and an exam ahead.)
     D · ST-50       Due today's Reviewed and Accuracy count only flashcard
                     ratings: a quiz answer (q:), an exam self-mark (e:) and a
                     redo item (x:) are not reviewed cards.
     E · PR-45       KOS.pacing.visible(): a hidden row leaves pacingCovered,
                     nextInPacing, leafCovered, a month report's plan rows
                     and the exam plan's sent count.
     F · EX-50       the exam plan's weeks stay inside its hours a week (1, 2
                     and 4 h): a paper, the redo items and the cheat sheet are
                     placed only where they fit; the night before comes first.
     G · DI-28       a first link that re-keys an event and a session rewrites
                     a session's metrics.eventId, focus.active.eventId, an
                     assessment's links.calendarId and a correction's
                     metrics.reverses (invariant 33a).
     H · SY-39       a provider cycle that pulled (KOS.ext.inbound writes)
                     notes calendar/reminders on the change bus, so the open
                     Reminders or Calendar page redraws; one that pulled
                     nothing notes nothing.
     I · SY-28       on a topic, a held change stays said (the chip or a run's
                     line) when Flashcards gives way to Quiz, back again, and
                     after Edit › Done remounts the deck.
     J · SY-29       the chip rides under ‹ ›, absolutely placed in
                     .k-topic-steps, so its arrival never narrows the title row.
     K · SY-30       Focus's set-up (mode, nudge, limit, subject) is kept in
                     KOS.view.memo across a background redraw of the visit; a
                     new visit starts from lastConfig.
     L · SY-31       the Quick Error Drill keeps its queue, place, revealed card
                     and tallies (KOS.view.memo) through Refresh and Undo; a
                     drill under way is a run ([data-run-line]): a held change
                     waits for its end.
     M · SY-40       an update confirmed in another tab reloads this tab only
                     when nothing would be lost: a dialog or a page guard
                     holds it (a toast offers Reload now); the confirming tab
                     reloads at once.
     N · EX-90       a file stored before v3 (hash null, bytes held) is hashed
                     before add() looks one up, so adding the same bytes again
                     (another topic or the same one) links it: one copy.
     O · AP-90       a checkpoint is a v2 record and ~1 MB chunks (a long
                     ledger is several), verified chunk by chunk, read() and
                     restore() rebuild it; a v1 one-string record still
                     verifies and reads. (smoke123 B/D read the chunks now.)
     P · AP-23       sw.js: stale-while-revalidate only for the CDN cache;
                     the same-origin path is cache-first (smoke121 C runs it).

   Run: node tools/smoke213.test.js */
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

let app, K, D, W;
const q = (s, r) => (r || D).querySelector(s);
const qa = (s, r) => Array.from((r || D).querySelectorAll(s));
async function fresh(opts) {
  if (app && app.close) app.close();
  app = await boot(Object.assign({ eager: true, clock: "2026-12-05T12:00:00" }, opts || {}));
  K = app.KOS; D = app.document; W = app.window;
  await app.settle();
}

step("A · boot JS <= 5,370,002 B, the lazy index current, run_smoke finds smoke213", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) {
    for (const s of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(s[1]);
  }
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((s) => !/^https?:/.test(s) && s !== "js/env.local.js");
  const bootBytes = all.filter((s) => !held.has(s)).reduce((n, s) => n + fs.statSync(path.join(ROOT, s)).size, 0);
  assert(bootBytes <= BOOT_CAP, "boot JS must stay <= " + BOOT_CAP + " B: got " + bootBytes);
  const gl = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(gl.status === 0, "gen_lazy_index --check failed: " + gl.stdout + gl.stderr);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke213/.test(ls.stdout), "run_smoke --list must discover smoke213");
});

step("B · CARBON-SWEEP2-2: KOS.show('tasks') is Routines, its address and its reads", async () => {
  await fresh();
  K.show("home"); await app.settle();
  K.show("tasks"); await app.settle();
  eq(K.currentNav().viewId, "routines", "the view on screen");
  assert(/^#\/routines/.test(W.location.hash), "the address is #/routines: " + W.location.hash);
  assert(q("[data-ui~='routine.page']"), "the Routines page is drawn");
  eq(K.changes.reads("tasks"), K.changes.reads("routines"), "READS.tasks is READS.routines");
  K.show("planner"); await app.settle();
  eq(K.currentNav().viewId, "wishlist", "the Planner is the Wishlist through KOS.show too");
  eq(app.errors, [], "no errors");
});

step("C · CARBON-1-2: the declared reads (folders, exams, sessions, errorLog) and a folder deleted elsewhere", async () => {
  const rel = (v, arg, k) => K.changes.relevant(v, arg, [k]);
  assert(rel("files", null, "folders"), "#/files reads folders");
  assert(rel("ref", { subject: "compsci", ref: "4.2.3.1" }, "folders"), "a topic (its Files tab) reads folders");
  assert(rel("mind", { page: "daily" }, "exams"), "#/mind/daily reads exams (Exam Season)");
  assert(rel("calendar", null, "sessions"), "#/calendar reads sessions (start-by dates)");
  assert(rel("code", { page: "map" }, "errorLog"), "#/code reads errorLog (the inline pill)");
  assert(rel("japanese", { page: "path" }, "errorLog"), "#/japanese reads errorLog (the inline pill)");
  /* the open folder deleted on another device: the next paint of the
     folder row lets it go, so the list is not filtered by a folder that is gone */
  const a = K.files.addFolder("Alpha"); K.files.addFolder("Beta");
  K.store.state.ui.files = Object.assign(K.store.state.ui.files || {}, { folder: a.id });
  K.show("files"); await app.settle();
  const pressed = () => qa("[data-ui~='files.folder']").filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.getAttribute("data-folder") || "");
  eq(pressed(), [a.id], "Alpha is open");
  delete K.store.state.folders[a.id];
  K.files.addFolder("Gamma"); await app.settle();
  eq(K.store.state.ui.files.folder, "", "the deleted folder is no longer the open one");
  eq(pressed(), [""], "All files is lit");
  eq(app.errors, [], "no errors");
});

step("D · ST-50: Due today's Reviewed and Accuracy count flashcards, not questions back or redo items", async () => {
  await fresh();
  const today = K.srs.todayISO();
  K.srs.rate("compsci:4.2.1.2:0", 2); K.srs.rate("compsci:4.2.1.2:1", 2); K.srs.rate("compsci:4.2.1.2:1", 0);
  K.srs.rate("q:compsci:4.2.1.2:0", 2); K.srs.rate("e:compsci:4.2.1.2:3", 0); K.srs.rate("x:abc:2", 2);
  await app.settle();
  const rows = await new Promise((res) => K.reviewLog.range(today, today, (e, r) => res(e ? [] : r)));
  eq(rows.length, 6, "six ratings logged");
  eq(rows.filter(K.reviewLog.isCard).map((r) => r.key).sort(), ["compsci:4.2.1.2:0", "compsci:4.2.1.2:1", "compsci:4.2.1.2:1"], "isCard keeps only the flashcards");
  K.show("review", { tab: "due" }); await app.settle();
  await new Promise((r) => setTimeout(r, 50)); await app.settle();
  eq(q("[data-ui~='review.today-n']").textContent, "2", "Reviewed is the two cards");
  eq(q("[data-ui~='review.today-acc']").textContent, "67%", "Accuracy is 2 of the 3 card ratings");
  eq(app.errors, [], "no errors");
});

step("E · PR-45: a hidden Pacing row leaves the exam scope, 'next in pacing', the sent count and a month's plan rows", async () => {
  await fresh();
  K.pacing.ensureSeeded();
  const weeks = K.pacing.weeks();
  const used = new Set(K.pacing.entries().filter((e) => e.subject === "compsci").flatMap((e) => e.refs || []));
  const leaf = K.spec.resolve(["compsci:4.1"]).map((k) => k.split(":")[1]).find((r) => !used.has(r));
  assert(leaf, "a CS leaf no row reaches");
  const key = "compsci:" + leaf, wb = weeks[0].wb, end = weeks[weeks.length - 1].wb;
  const row = K.pacing.addEntry({ wb: wb, subject: "compsci", source: "personal", title: "Only row on " + leaf, refs: [leaf], tag: "exam:zz" });
  assert(row, "the row is added");
  assert(K.exams.pacingCovered(end, "compsci").indexOf(key) !== -1, "a visible row puts its leaf in the plan's scope");
  eq(K.exams.nextInPacing(key, wb), wb, "and is next in pacing");
  K.pacing.updateEntry(row.id, { hidden: true });
  assert(K.pacing.entries().indexOf(row) !== -1 && K.pacing.visible().indexOf(row) === -1, "entries() keeps it, visible() leaves it out");
  assert(K.exams.pacingCovered(end, "compsci").indexOf(key) === -1, "hidden, it is out of the scope");
  eq(K.exams.nextInPacing(key, wb), null, "and nowhere next");
  K.pacing.updateEntry(row.id, { done: true });
  assert(!K.exams.leafCovered(key), "a ticked hidden row does not cover its leaf");
  /* nor is it a ticked row for the On the plan badge or a Tick plan rows goal */
  K.pacing.setDone(row.id, true);
  const onPlan = async () => { K.achievements.touch("organise"); return (await new Promise((res) => K.achievements.list(res, { ids: ["on-the-plan"] })))[0].value; };
  const gl = K.goals.add({ type: "plan-ticked", title: "Tick 5", target: 5 }); gl.startDate = "2020-01-01";
  const ticked = async () => (await new Promise((res, rej) => K.goals.compute((e, v) => e ? rej(e) : res(v)))).find((x) => x.id === gl.id)._current;
  const [b1, g1] = [await onPlan(), await ticked()];
  K.pacing.updateEntry(row.id, { hidden: false });
  eq([await onPlan(), await ticked()], [b1 + 1, g1 + 1], "shown again, the badge and the goal count it");
  K.pacing.updateEntry(row.id, { hidden: true });
  if (K.goals.remove) K.goals.remove(gl.id);
  const input = await new Promise((res) => K.report.gather({ period: "month", start: wb, end: K.srs.addDays(wb, 30) }, {}, res));
  assert(!input.planRows.some((e) => e.id === row.id), "a month's plan rows leave it out");
  if (K.examSession && K.examSession.schedule) {
    const st = K.examSession.schedule({ id: "zz", subject: "compsci", tier: "real_exam", date: K.srs.addDays(K.srs.todayISO(), 30), scope: {} }).sent;
    assert(!st || st.n === 0, "the exam plan's sent count leaves it out: " + JSON.stringify(st));
  }
  eq(app.errors, [], "no errors");
});

step("F · EX-50: the exam plan keeps every week inside its hours", async () => {
  const day = (n) => K.srs.addDays(K.srs.todayISO(), n);
  const a = K.exams.add({ preset: "ocr-f201", tier: "real_exam", title: "F201", date: day(38), time: "09:00" }, { quiet: true });
  for (const h of [1, 2, 4]) {
    const sch = K.examSession.schedule(a, { hours: h });
    const over = sch.weeks.filter((w) => w.mins > h * 60).map((w) => w.wb + " " + w.mins);
    eq(over, [], "at " + h + " h a week no week is over");
    const last = sch.days[sch.days.length - 2];
    eq(last.items.map((i) => i.kind), ["night"], "the night before stays, the day before the exam (" + h + " h)");
    if (h >= 2) assert(sch.days.some((d) => d.items.some((i) => i.kind === "paper")), "a paper still fits at " + h + " h");
  }
  K.exams.remove(a.id);
  eq(app.errors, [], "no errors");
});

step("G · DI-28: a re-keyed event or session takes metrics.eventId, focus.active.eventId, links.calendarId and metrics.reverses with it", async () => {
  const M = K.cloudmerge;
  const base = { calendar: { events: [], nextId: 1, notified: {} }, sessions: [], goals: { items: [], nextId: 1 } };
  const local = JSON.parse(JSON.stringify(base)), remote = JSON.parse(JSON.stringify(base));
  local.calendar = { nextId: 8, notified: {}, events: [{ id: 7, title: "Local study block", date: "2026-12-08", time: "16:00", type: "study", created: "2026-11-01" }] };
  local.sessions = [
    { id: 2, ts: 1796000000000, date: "2026-12-04", type: "quiz", dur: 10, metrics: {} },
    { id: 3, ts: 1796000100000, date: "2026-12-04", type: "correction", dur: 0, metrics: { reverses: 2 } },
    { id: 5, ts: 1796000200000, date: "2026-12-04", type: "focus", dur: 50, metrics: { eventId: 7 } }];
  local.focus = { active: { eventId: 7, segs: [] } };
  local.exams = { v: 1, assessments: { x1: { id: "x1", title: "CS", links: { calendarId: 7 } } } };
  remote.calendar = { nextId: 8, notified: {}, events: [{ id: 7, title: "CS deadline", date: "2026-12-20", type: "deadline", created: "2026-10-01" }] };
  remote.sessions = [{ id: 2, ts: 1795000000000, date: "2026-11-20", type: "media", dur: 30, metrics: {} },
    { id: 5, ts: 1795000100000, date: "2026-11-20", type: "media", dur: 30, metrics: {} }];
  const r = M.merge(null, local, remote);
  const doc = r.doc, ev = doc.calendar.events.filter((e) => e.title === "Local study block")[0];
  assert(ev && ev.id !== 7, "the local event was re-keyed: " + (ev && ev.id));
  const quiz = doc.sessions.filter((x) => x.type === "quiz")[0], cor = doc.sessions.filter((x) => x.type === "correction")[0];
  const foc = doc.sessions.filter((x) => x.type === "focus")[0];
  assert(quiz.id !== 2, "the local quiz session was re-keyed: " + quiz.id);
  eq(foc.metrics.eventId, ev.id, "the Focus session's metrics.eventId");
  eq(doc.focus.active.eventId, ev.id, "focus.active.eventId");
  eq(doc.exams.assessments.x1.links.calendarId, ev.id, "the assessment's links.calendarId");
  eq(cor.metrics.reverses, quiz.id, "the correction's metrics.reverses");
});

step("H · SY-39: a provider pull reaches the open Reminders and Calendar pages", async () => {
  await fresh({ clock: "2026-12-05T12:00:00" });
  const X = K.ext;
  K.cloud.signedIn = () => true; K.cloud.userId = () => "u1";
  X._setEdge((body) => {
    if (body.action === "token") return Promise.resolve({ token: "t", expires_at: new W.Date(W.Date.now() + 3600e3).toISOString() });
    if (body.action === "lease" || body.action === "release") return Promise.resolve({ ok: true });
    return Promise.reject(new Error("?"));
  });
  X._setCloud(() => {});
  let pull = null;
  X.register({ name: "fake", provider: "todoist", on: () => true, cycle: () => { const c = { pulled: 0 }; if (pull) { X.inbound(pull); c.pulled = 1; } return c; } });
  X.S().todoist.on = true;
  const sync = async () => { await X.syncProvider("todoist", "test"); for (let i = 0; i < 4; i++) await app.settle(); };
  K.show("reminders"); await app.settle();
  pull = () => K.reminders.add({ title: "Pulled from Todoist", due: "2026-12-06" });
  await sync();
  assert(q("#main").textContent.indexOf("Pulled from Todoist") !== -1 || K.changes.pending(), "the reminder is drawn, or a change is held");
  assert(q("#main").textContent.indexOf("Pulled from Todoist") !== -1, "the page redrew with the pulled reminder");
  K.show("calendar"); await app.settle();
  pull = () => K.calendar.addEvent({ title: "Pulled from Google", date: "2026-12-05", time: "18:00", type: "personal" });
  await sync();
  assert(q("#main").textContent.indexOf("Pulled from Google") !== -1, "the calendar redrew with the pulled event");
  /* nothing pulled: no note */
  pull = null;
  const n0 = K.changes.pending();
  await sync();
  eq(K.changes.pending(), n0, "a cycle that pulled nothing notes nothing");
  X.S().todoist.on = false;
  eq(app.errors, [], "no errors");
});

const text = (n) => (n ? n.textContent.replace(/\s+/g, " ").trim() : "");
const chipShown = () => { const c = q("[data-ui~='shell.refresh']"); return !!c && !c.hidden && c.isConnected; };
/* the held change is said somewhere on the page: the chip, or a run's line */
const said = () => chipShown() || qa("#main [data-run-line]").some((l) => !l.hidden && /Updated on another device/.test(text(l)));
async function topicTab(tab) {
  const t = qa("#main [role='tab']").find((x) => new RegExp("^" + tab).test(text(x)));
  assert(t, "the " + tab + " tab");
  t.click(); await app.settle();
}

step("I · SY-28: a held update stays said when Flashcards gives way to Quiz, and after Edit › Done", async () => {
  await fresh({ longTimers: true });
  K.show("ref", { subject: "compsci", ref: "4.2.3.1" }); await app.settle();
  await topicTab("Flashcards");
  assert(q("[data-ui~='fc.held']"), "a deck is mounted");
  K.rerender({ background: "hard", changed: ["progress"], source: "device" }); await app.settle();
  assert(K.changes.pending(), "the change is held");
  assert(said(), "the run line says it");
  await topicTab("Quiz");
  assert(K.changes.pending(), "still held");
  assert(said(), "after the Quiz tab it is still said (chip or the quiz's line)");
  await topicTab("Flashcards");
  assert(said(), "back on Flashcards, the new deck's line says it");
  const edit = q("[data-ui~='topic.edit']");
  if (edit) {
    edit.click(); await app.settle();
    const done = q("[data-ui~='topic.edit']"); if (done) { done.click(); await app.settle(); }
    assert(K.changes.pending() ? said() : true, "after Edit › Done it is still said");
  }
  eq(app.errors, [], "no errors");
});

step("J · SY-29: the chip floats under ‹ › and never takes the title row's width", async () => {
  const css = fs.readFileSync(path.join(ROOT, "css/views/study.css"), "utf8");
  assert(/\.k-topic-steps\s*\{\s*position:\s*relative;/.test(css), ".k-topic-steps is the chip's containing block");
  const rule = (css.match(/\.k-topic-steps > \.k-held-chip\s*\{([^}]*)\}/) || [])[1] || "";
  assert(/position:\s*absolute/.test(rule) && /inset-block-start:\s*calc\(100%/.test(rule), "the chip is out of the flex row, under ‹ ›: " + rule);
  /* and the redraw core still puts it beside a topic's ‹ › (invariant 165) */
  K.show("ref", { subject: "compsci", ref: "4.2.3.1" }); await app.settle();
  await topicTab("Notes");
  K.rerender({ background: "hard", changed: ["progress"], source: "device" }); await app.settle();
  const c = q("[data-ui~='shell.refresh']");
  assert(c && !c.hidden && c.parentNode.classList.contains("k-topic-steps"), "the chip is in .k-topic-steps");
});

function change(node, value) { node.value = value; node.dispatchEvent(new W.Event("change", { bubbles: true })); }
step("K · SY-30: Focus's unstarted set-up survives a background redraw", async () => {
  await fresh();
  K.show("focus"); await app.settle();
  const form = () => ({
    mode: (qa("[data-ui~='focus.mode']").find((b) => b.getAttribute("aria-pressed") === "true") || {}).textContent,
    nudge: q("[data-ui~='focus.nudge-sel']").value, limit: q("[data-ui~='focus.limit-sel']").value,
    subj: q("select[aria-label='Link to subject']").value
  });
  qa("[data-ui~='focus.mode']").find((b) => b.getAttribute("data-mode") === "stopwatch").click(); await app.settle();
  change(q("[data-ui~='focus.nudge-sel']"), "90");
  change(q("[data-ui~='focus.limit-sel']"), "120");
  change(q("select[aria-label='Link to subject']"), "maths"); await app.settle();
  const before = form();
  eq(before, { mode: "Stopwatch", nudge: "90", limit: "120", subj: "maths" }, "the reader's choices");
  const page = q("#main").firstElementChild;
  K.changes.note(["sessions"], { source: "device" }); await app.settle();
  assert(q("#main").firstElementChild !== page, "the page did redraw");
  eq(form(), before, "a background redraw keeps them");
  K.changes.note(["sessions"], { source: "tab" }); await app.settle();
  eq(form(), before, "and again, from another tab");
  /* a new visit starts from the last session's settings again */
  K.show("home"); await app.settle(); K.show("focus"); await app.settle();
  assert(form().mode !== "Stopwatch" || K.store.state.focus.lastConfig.mode === "stopwatch", "a new visit is drawn from lastConfig");
  eq(app.errors, [], "no errors");
});

step("L · SY-31: the Quick Error Drill keeps its place through Refresh, the safe moment and Undo", async () => {
  await fresh();
  for (let i = 0; i < 6; i++) K.errorLog.add({ subject: "compsci", title: "Mistake " + (i + 1), wrongNote: "w", ruleNote: "r", source: "manual" });
  K.show("errorlog", { mode: "drill" }); await app.settle();
  const kicker = () => text(q("#main .k-el-drill-k"));
  const shaky = async () => {
    q("[data-ui~='errorlog.drill-reveal']").click(); await app.settle();
    q("[data-ui~='errorlog.drill-revisit']").click(); await app.settle();
  };
  await shaky(); await shaky();
  eq(kicker(), "DRILL · 3 OF 6", "two marked");
  q("[data-ui~='errorlog.drill-reveal']").click(); await app.settle();
  const line = q("[data-ui~='errorlog.held']");
  assert(line && line.hasAttribute("data-run-line"), "a drill under way is a run");
  K.changes.note(["srs"], { source: "device" }); await app.settle();
  assert(!line.hidden && /Updated on another device/.test(text(line)), "the held change is said on the run line: " + text(line));
  eq(K.changes.safePoint("idle"), false, "nothing applies by itself mid-drill");
  K.changes.apply(); await app.settle();
  eq(kicker(), "DRILL · 3 OF 6", "Refresh keeps the place");
  assert(q("[data-ui~='errorlog.drill-resolve']"), "and the revealed card");
  q("[data-ui~='errorlog.drill-resolve']").click(); await app.settle();
  eq(kicker(), "DRILL · 4 OF 6", "resolved, on to the next");
  const undo = qa(".k-toast-act").find((b) => b.textContent === "Undo");
  assert(undo, "the Undo");
  undo.click(); await app.settle();
  eq(kicker(), "DRILL · 4 OF 6", "Undo keeps the place");
  eq(K.store.state.errorLog.items.filter((x) => x.status === "resolved").length, 0, "the mistake is not resolved any more");
  /* the end of the drill: the line goes and the tallies are the run's */
  for (let i = 0; i < 3; i++) await shaky();
  assert(/0 resolved · 5 marked to revisit/.test(text(q("#main"))), "the tallies survive: " + text(q("#main")).slice(0, 160));
  assert(!q("[data-run-line]"), "no run line once the drill is done");
  eq(app.errors, [], "no errors");
});

step("M · SY-40: an update confirmed in another tab never reloads this one over unsaved work", async () => {
  await fresh();
  let reloads = 0;
  K.pwa._reload = () => { reloads++; };
  const flushTo = async () => { for (let i = 0; i < 6; i++) await app.settle(); await new Promise((r) => setTimeout(r, 20)); await app.settle(); };
  K.show("home"); await app.settle();
  K.pwa._control(false); await flushTo();
  eq(reloads, 1, "nothing to lose: it reloads at once");
  /* a dialog open (a capture sheet, an editor) */
  K.ui.confirm({ title: "Leave?", body: "x", confirm: "Leave" }, () => {}); await app.settle();
  assert(K.ui.topDialog(), "a dialog is open");
  K.pwa._control(false); await flushTo();
  eq(reloads, 1, "a dialog open: no reload");
  assert(qa("[data-ui~='shell.toast-row']").some((n) => /Updated in another window/.test(n.textContent)), "it says so, with Reload now");
  /* the tab that confirmed reloads whatever it holds */
  K.pwa._control(true); await flushTo();
  eq(reloads, 2, "the confirming tab reloads at once");
  K.ui.closeDialogs(); await app.settle();
  /* a page guard (unsaved work) */
  K.show("governor", "edit"); await app.settle();
  K.view.guard(() => true);
  K.pwa._control(false); await flushTo();
  eq(reloads, 2, "a page with unsaved work: no reload");
  eq(app.errors, [], "no errors");
});

step("N · EX-90: a file stored before v3 (no hash) is hashed before add() looks, so adding it again links it", async () => {
  await fresh();
  const bytes = "%PDF-1.4 an old handout";
  const pa = (fn) => new Promise((res, rej) => fn((err, ...out) => err ? rej(err) : res(out)));
  /* jsdom has no WebCrypto (Node's stands in, as smoke106), and the
     fake IndexedDB keeps a stored Blob's bytes nowhere: a blob read back
     is hashed as the bytes it was stored with */
  if (!W.crypto || !W.crypto.subtle) Object.defineProperty(W, "crypto", { value: globalThis.crypto, configurable: true });
  const realHash = K.attach.hashOf;
  K.attach.hashOf = (blob, cb) => realHash(blob && typeof blob.arrayBuffer === "function" ? blob : new W.Blob([bytes]), cb);
  await pa((cb) => K.attach.getByFileId("none", () => cb(null)));          /* the app opens its store */
  const name = "kurenai-os-files" + ((K.dataMode && K.dataMode.suffix) || "");
  const db = await new Promise((res, rej) => { const r = W.indexedDB.open(name); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const old = { subject: "compsci", ref: "4.5.1.1", name: "handout.pdf", mime: "application/pdf", size: bytes.length,
    blob: new W.Blob([bytes], { type: "application/pdf" }), note: "", added: 1780000000000, fileId: "oldfile1", updatedAt: 1780000000000,
    hash: null, kind: "handout", aliases: [], links: [], linkKeys: ["topic:compsci:4.5.1.1"] };
  await new Promise((res, rej) => { const t = db.transaction("files", "readwrite"); t.objectStore("files").add(old); t.oncomplete = res; t.onerror = () => rej(t.error); });
  db.close();
  const all = async () => new Promise((res) => { const r = W.indexedDB.open(name); r.onsuccess = () => { const q = r.result.transaction("files").objectStore("files").getAll(); q.onsuccess = () => { r.result.close(); res(q.result); }; }; });
  const [, info] = await pa((cb) => K.attach.add("compsci", "4.5.2.1", new W.File([bytes], "handout again.pdf", { type: "application/pdf" }), cb));
  for (let i = 0; i < 4; i++) await app.settle();
  assert(info && info.linked, "added again elsewhere, it is linked: " + JSON.stringify(info));
  const [, info2] = await pa((cb) => K.attach.add("compsci", "4.5.1.1", new W.File([bytes], "handout.pdf", { type: "application/pdf" }), cb));
  assert(info2 && info2.linked, "added again in the same topic, it is linked: " + JSON.stringify(info2));
  const rows = await all();
  eq(rows.length, 1, "one copy");
  assert(rows[0].hash && rows[0].hash.length === 64, "the old row has its SHA-256");
  eq(rows[0].linkKeys.sort(), ["topic:compsci:4.5.1.1", "topic:compsci:4.5.2.1"], "and both links");
  K.attach.hashOf = realHash;
  eq(app.errors, [], "no errors");
});

step("O · AP-90: a checkpoint is stored, read back and verified a chunk at a time, and restores whole", async () => {
  await fresh();
  if (!W.crypto || !W.crypto.subtle) Object.defineProperty(W, "crypto", { value: globalThis.crypto, configurable: true });
  const B = K.backup;
  /* a long ledger: the state's sessions run past one chunk */
  const S = K.store.state, pad = "x".repeat(400);
  for (let i = 0; i < 4000; i++) S.sessions.push({ id: 900000 + i, ts: 1790000000000 + i, date: "2026-11-01", type: "quiz", dur: 1, metrics: { note: pad } });
  K.store.save(); await app.settle();
  const cp = await B.checkpoint("chunked");
  assert(cp.ok, "the checkpoint verifies: " + cp.reason);
  const rec = await B._raw.get(cp.id);
  eq([rec.v, "text" in rec], [2, false], "a v2 record carries no text");
  const keys = await B._raw.keys(cp.id, "state");
  let biggest = 0, sess = 0;
  for (const k of keys) { const c = await B._raw.chunk(k); biggest = Math.max(biggest, c.t.length); if (c.key === "sessions") sess++; }
  assert(sess >= 2, "the ledger is more than one chunk: " + sess);
  assert(biggest < 1.2 * (1 << 20), "no chunk is much over a megabyte: " + biggest);
  eq((await B.verify(cp.id)).ok, true, "verify reads it back");
  const st = await B.read(cp.id, "state");
  eq(st.sessions.length, S.sessions.length, "read() rebuilds the part");
  eq(B.canon(st.sessions), B.canon(S.sessions), "exactly");
  /* restore: the document is put back together from its chunks */
  const n = S.sessions.length, gold = S.governor.gold;
  S.sessions.splice(0, 100); S.governor.gold = gold + 7; K.store.save();
  await B.restore(cp.id); await app.settle();
  eq([K.store.state.sessions.length, K.store.state.governor.gold], [n, gold], "restored");
  /* a checkpoint saved before (one string, v1) still verifies and reads */
  const snap = await new Promise((res, rej) => K.store.snapshotFull((e, s) => e ? rej(e) : res(s)));
  const hashes = {}, counts = {};
  for (const p of B.PARTS) { hashes[p] = await B.sha256(snap[p] === undefined ? "" : B.canon(snap[p])); counts[p] = Array.isArray(snap[p]) ? snap[p].length : snap[p] && typeof snap[p] === "object" ? (Object.values(snap[p]).some(Array.isArray) ? Object.values(snap[p]).filter(Array.isArray).reduce((a, x) => a + x.length, 0) : Object.keys(snap[p]).length) : snap[p] == null ? 0 : 1; }
  await B._raw.put({ id: "bk-1-old", label: "old", at: 1, bytes: 1, counts, hashes, text: JSON.stringify(snap) });
  eq((await B.verify("bk-1-old")).ok, true, "a v1 record verifies");
  eq((await B.read("bk-1-old", "state")).sessions.length, K.store.state.sessions.length, "and reads");
  eq(app.errors, [], "no errors");
});

step("P · AP-23: the app shell is cache-first and never refreshed behind the page", async () => {
  const fs = require("fs"), path = require("path");
  const sw = fs.readFileSync(path.join(__dirname, "..", "sw.js"), "utf8");
  const calls = [...sw.matchAll(/(?<!function )staleWhileRevalidate\(e, (\w+)\)/g)].map((m) => m[1]);
  eq(calls, ["RUNTIME_CACHE"], "stale-while-revalidate is for the CDN's cache only");
  const tail = sw.slice(sw.lastIndexOf("e.respondWith("));
  assert(/caches\.open\(STATIC_CACHE\)/.test(tail) && /cache\.match\(req\)/.test(tail) && /if \(hit\) return hit/.test(tail), "the same-origin path answers from the version's own cache first");
  /* the behaviour itself (A's script served again, no background fetch) is smoke121 C */
  assert(/never B's/.test(fs.readFileSync(path.join(__dirname, "smoke121.test.js"), "utf8")), "smoke121 C holds the behaviour");
});

let ran = 0;
process.on("exit", (code) => { if (!code && ran !== steps.length) { console.log("smoke213: only " + ran + " of " + steps.length + " steps ran"); process.exitCode = 1; } });
(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    ran++;
    try { await fn(); console.log("  ok  " + name); }
    catch (e) {
      failed++;
      console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 6).join("\n       "));
    }
  }
  if (app && app.close) app.close();
  console.log(failed ? "\nsmoke213: " + failed + " failed" : "\nsmoke213: all " + steps.length + " passed");
  process.exit(failed ? 1 : 0);
})();

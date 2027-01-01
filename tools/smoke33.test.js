/* Kurenai OS — smoke33.test.js
   Build 6.4: the Assignment Tracker.

   The point of this suite is the ONE-RECORD claim. Every surface — Study,
   Calendar, Countdown, Home, Focus — must render the same canonical
   assignment, never a copy, so:
     · editing the record changes every surface at once, and
     · deleting it removes every surface with it, leaving no orphan.

   Also covers the lifecycle the brief names: create, edit, submit, complete,
   reopen, overdue, delete, reload and backup/restore.
   Run: node tools/smoke33.test.js                                          */
const { JSDOM } = require("jsdom");
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const dom = new JSDOM(html, { url: "http://localhost/index.html", runScripts: "outside-only", pretendToBeVisual: true });
const { window } = dom;
const { document } = window;
const errors = [];
window.addEventListener("error", e => errors.push("window error: " + e.message));
const noop = () => {};
const ctxStub = new Proxy({}, { get: (t, k) => k === "measureText" ? () => ({ width: 10 }) : (typeof k === "string" ? noop : undefined), set: () => true });
window.HTMLCanvasElement.prototype.getContext = () => ctxStub;
window.requestAnimationFrame = cb => setTimeout(cb, 0);
window.confirm = () => true; window.__kosAutoConfirm = true;
if (!window.AbortController) window.AbortController = class { constructor() { this.signal = {}; } abort() {} };
const { indexedDB, IDBKeyRange } = require("fake-indexeddb");
const { byName } = require("./lib/ui-query");
window.indexedDB = indexedDB; window.IDBKeyRange = IDBKeyRange;
window.fetch = () => Promise.reject(new Error("network disabled in this suite"));
window.URL.createObjectURL = () => "blob:stub/1";
window.URL.revokeObjectURL = () => {};

const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
for (const src of scripts) {
  try { window.eval(fs.readFileSync(path.join(ROOT, src), "utf8")); }
  catch (e) { errors.push(`LOAD FAIL ${src}: ${e.message}`); }
}
const KOS = window.KOS;
if (KOS.autosync) KOS.autosync.stop();
const A = () => KOS.assignments;
const steps = [];
const step = (n, f) => steps.push([n, f]);
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const click = n => n.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
const tick = ms => new Promise(r => setTimeout(r, ms || 40));
const T = () => KOS.srs.todayISO();
const todoSessions = () => KOS.sessions.all().filter(s => s.type === "todo").length;

function reset() { KOS.store.state.assignments = { v: 1, nextId: 1, items: [] }; }

/* ============ 1 · the canonical record ============ */
console.log("== the canonical record ==");
step("create stores every field the brief names", () => {
  reset();
  const a = A().add({
    title: "NEA analysis", subject: "compsci", type: "coursework",
    description: "Write the analysis section", assigned: KOS.srs.addDays(T(), -3),
    due: KOS.srs.addDays(T(), 5), dueTime: "16:00",
    status: "inProgress", progress: 30, priority: 3,
    estimateMins: 600, actualMins: 0,
    notes: "check the mark scheme", topics: [{ subject: "compsci", ref: "4.1.1.1" }],
    alerts: [1440, 0], showInCalendar: true, showInCountdown: true
  });
  if (!a) throw new Error("create failed");
  ["id", "title", "subject", "type", "description", "assigned", "due", "dueTime", "status",
   "progress", "priority", "estimateMins", "actualMins", "subtasks", "notes", "refs",
   "alerts", "showInCalendar", "showInCountdown", "created", "updatedAt"].forEach(k => {
    if (!(k in a)) throw new Error("field missing from the record: " + k);
  });
  if (a.alerts.join() !== "0,1440") throw new Error("alerts not normalised: " + a.alerts);
  /* roadmap 1.1: the pre-1.1 `topics` pair is accepted and stored as the
     one "sid:ref" link list */
  if (a.refs.join() !== "compsci:4.1.1.1" || "topics" in a) throw new Error("topic links not normalised: " + JSON.stringify(a.refs));
  if (!A().add({ title: "" })) { /* expected */ } else throw new Error("a blank title was accepted");
});

step("edit changes the ONE record — no copy is left behind", () => {
  const a = A().all()[0];
  const before = A().all().length;
  const up = A().update(a.id, { title: "NEA analysis (v2)", priority: 2 });
  if (A().all().length !== before) throw new Error("editing created a second record");
  if (up.title !== "NEA analysis (v2)" || up.priority !== 2) throw new Error("edit did not apply");
  if (up.due !== a.due || up.estimateMins !== a.estimateMins) throw new Error("edit clobbered untouched fields");
  if (up.id !== a.id) throw new Error("edit changed the identity");
});

step("subtasks drive progress and lift Not started into In progress", () => {
  reset();
  const a = A().add({ title: "Essay", subject: "maths", status: "notStarted" });
  A().subAdd(a.id, "plan"); A().subAdd(a.id, "draft"); A().subAdd(a.id, "proof");
  const subs = A().get(a.id).subtasks;
  A().subToggle(a.id, subs[0].id, true);
  const mid = A().get(a.id);
  if (mid.progress !== 33) throw new Error("progress should follow subtasks: " + mid.progress);
  if (mid.status !== "inProgress") throw new Error("first tick should start it: " + mid.status);
  if (A().nextSubtask(mid).text !== "draft") throw new Error("next subtask wrong: " + A().nextSubtask(mid).text);
});

/* ============ 2 · the lifecycle ============ */
console.log("== lifecycle: submit, complete, reopen ==");
step("submit stamps the record and forces progress to 100", () => {
  reset();
  const a = A().add({ title: "Lab report", subject: "compsci", progress: 40 });
  A().setStatus(a.id, "submitted");
  const s = A().get(a.id);
  if (s.status !== "submitted") throw new Error("status");
  if (s.progress !== 100) throw new Error("a submitted assignment showing " + s.progress + "% would make every surface lie");
  if (!s.submittedAt) throw new Error("no submittedAt stamp");
  if (s.completedAt) throw new Error("submitting is not completing");
});

step("handing in pays the governor ONCE; complete stamps, and never pays again (issue 333)", () => {
  reset();
  const before = todoSessions();
  const a = A().add({ title: "Lab report", subject: "compsci" });
  if (todoSessions() !== before) throw new Error("adding one paid");
  A().setStatus(a.id, "submitted");
  if (todoSessions() - before !== 1) throw new Error("handing in should log exactly one governor session");
  A().setStatus(a.id, "complete");
  const c = A().get(a.id);
  if (c.status !== "complete" || !c.completedAt) throw new Error("complete did not stamp");
  if (todoSessions() - before !== 1) throw new Error("the later mark paid a second time");
  /* straight to complete pays once too */
  const b = A().add({ title: "Straight there" });
  A().setStatus(b.id, "complete");
  if (todoSessions() - before !== 2) throw new Error("completion should log exactly one governor session");
  const paid = KOS.sessions.all().filter(s => s.type === "todo").pop();
  if (paid.metrics.source !== "assignment") throw new Error("the log does not identify its source");

  /* reopen → complete again must NOT pay: the status field is not a faucet */
  const before2 = todoSessions();
  A().setStatus(a.id, "inProgress");
  A().setStatus(a.id, "complete");
  if (todoSessions() !== before2) throw new Error("re-completing farmed another reward");
});

step("reopening clears the terminal stamps and stops claiming 100%", () => {
  reset();
  const a = A().add({ title: "Reopen me", subject: "it" });
  A().subAdd(a.id, "one"); A().subAdd(a.id, "two");
  A().setStatus(a.id, "complete");
  if (A().get(a.id).progress !== 100) throw new Error("complete should be 100");
  A().setStatus(a.id, "inProgress");
  const r = A().get(a.id);
  if (r.completedAt || r.submittedAt) throw new Error("reopening left a terminal stamp behind");
  if (r.progress === 100) throw new Error("a reopened assignment must stop claiming to be finished");
  if (r.progress !== 0) throw new Error("progress should fall back to what the subtasks say: " + r.progress);
});

step("333 · Hand in: one press finishes, pays, and Undo takes back exactly that", () => {
  reset();
  const g = KOS.store.state.governor, was = { xp: g.xp, gold: g.gold };
  const a = A().add({ title: "Undo me", subject: "it", progress: 40 });
  const r = A().finish(a.id);
  if (A().get(a.id).status !== "submitted" || !r.entry) throw new Error("not handed in, or not paid");
  r.undo(); r.undo();
  const back = A().get(a.id);
  if (back.status !== "notStarted" || back.progress !== 40 || back.submittedAt || back.rewarded) throw new Error("not put back: " + JSON.stringify(back));
  if (g.xp !== was.xp || g.gold !== was.gold) throw new Error("the pay stayed: " + JSON.stringify([was, g.xp, g.gold]));
  /* the edited record keeps a change made since */
  const r2 = A().finish(a.id); A().setStatus(a.id, "complete"); r2.undo();
  if (A().get(a.id).status !== "complete") throw new Error("Undo overwrote a later change");
});

step("333 · handed in counts everywhere Complete did: the badges, by the day it went in, and the review's Done is undone whole", () => {
  reset();
  const a = A().add({ title: "Early", subject: "it", due: KOS.srs.addDays(T(), 5) });
  A().finish(a.id);
  const n = id => { let v = null; KOS.achievements.measureOne(KOS.achievements.def(id), KOS.achievements.makeCtx(), x => { v = x; }); return v; };
  if (n("handed-in") !== 1 || n("ahead-of-time") !== 1) throw new Error("the badges do not count it: " + [n("handed-in"), n("ahead-of-time")]);
  /* marked after the deadline: it was still handed in early */
  A().setStatus(a.id, "complete");
  A().get(a.id).completedAt = Date.now() + 9 * 86400000;
  if (n("handed-in") !== 1 || n("ahead-of-time") !== 1) throw new Error("the late mark took the badge's count away");
  const g = KOS.store.state.governor, xp = g.xp;
  const b = A().add({ title: "From the review", subject: "it", due: T(), dueTime: "23:59" });
  const r = KOS.dayReview.triage({ kind: "assignment", id: b.id }, "done");
  if (!r.ok || A().isOpen(A().get(b.id))) throw new Error("the review's Done did not finish it");
  r.undo();
  if (!A().isOpen(A().get(b.id)) || A().get(b.id).rewarded || g.xp !== xp) throw new Error("the review's Undo left the pay");
});

step("738 · new homework starts with alerts; an old record is never given any", () => {
  reset();
  const a = A().add({ title: "New", due: KOS.srs.addDays(T(), 3), dueTime: "08:40" });
  if (a.alerts.join() !== "0,1440") throw new Error("no default alerts: " + a.alerts);
  if (A().add({ title: "None, by choice", due: T(), alerts: [] }).alerts.length) throw new Error("a chosen empty list was overridden");
  KOS.store.state.assignments.items.push({ id: 9001, title: "Old", due: KOS.srs.addDays(T(), 3), alerts: [], status: "notStarted", subtasks: [] });
  if (A().update(9001, { title: "Old, renamed" }).alerts.length) throw new Error("an old record was given alerts");
  /* made after its alert's moment: that alert is not news */
  A().add({ title: "Late start", due: T(), dueTime: "00:00" });
  if (A().checkAlerts().some(f => f.assignment.title === "Late start")) throw new Error("an alert from before the record existed fired");
});

step("overdue is judged by the clock, not just the date", () => {
  reset();
  const past = A().add({ title: "Late", subject: "maths", due: KOS.srs.addDays(T(), -1) });
  const soon = A().add({ title: "Later", subject: "maths", due: KOS.srs.addDays(T(), 2) });
  const earlyToday = A().add({ title: "This morning", subject: "maths", due: T(), dueTime: "00:01" });
  const lateToday = A().add({ title: "Tonight", subject: "maths", due: T(), dueTime: "23:59" });
  if (!A().isOverdue(A().get(past.id))) throw new Error("yesterday is overdue");
  if (A().isOverdue(A().get(soon.id))) throw new Error("the future is not overdue");
  if (!A().isOverdue(A().get(earlyToday.id))) throw new Error("00:01 today is overdue by now");
  if (A().isOverdue(A().get(lateToday.id))) throw new Error("23:59 today is not overdue yet");
  /* a completed assignment is never overdue, however late */
  A().setStatus(past.id, "complete");
  if (A().isOverdue(A().get(past.id))) throw new Error("a completed assignment cannot be overdue");
});

/* ============ 3 · filters, sorting, counts ============ */
console.log("== filters and sorting ==");
step("filter by subject, status and due date; sort by each key", () => {
  reset();
  A().add({ title: "CS one", subject: "compsci", due: KOS.srs.addDays(T(), 1), priority: 1 });
  A().add({ title: "CS two", subject: "compsci", due: KOS.srs.addDays(T(), 20), priority: 3, status: "blocked" });
  A().add({ title: "Maths one", subject: "maths", due: KOS.srs.addDays(T(), -2) });
  A().add({ title: "No date", subject: "maths" });

  const t = o => A().query(o).map(x => x.title);
  if (t({ subject: "compsci" }).length !== 2) throw new Error("subject filter");
  if (t({ status: "blocked" }).join() !== "CS two") throw new Error("status filter");
  if (t({ due: "overdue" }).join() !== "Maths one") throw new Error("overdue filter");
  if (t({ due: "week" }).join() !== "CS one") throw new Error("next-7-days filter: " + t({ due: "week" }));
  if (t({ due: "nodate" }).join() !== "No date") throw new Error("no-deadline filter");
  if (t({ sort: "due" })[0] !== "Maths one") throw new Error("due sort: " + t({ sort: "due" }));
  if (t({ sort: "priority" })[0] !== "CS two") throw new Error("priority sort");
  if (t({ sort: "title" })[0] !== "CS one") throw new Error("title sort");
  if (t({ search: "maths one" }).join() !== "Maths one") throw new Error("search");
  const c = A().counts();
  if (c.total !== 4 || c.overdue !== 1 || c.blocked !== 1) throw new Error("counts: " + JSON.stringify(c));
});

/* ============ 4 · the derived surfaces ============ */
console.log("== derived surfaces (one record, many views) ==");
step("the deadline appears on the Calendar without ever becoming an event", async () => {
  reset();
  const evsBefore = KOS.store.state.calendar.events.length;
  const a = A().add({ title: "Calendar visible", subject: "compsci", due: T() });
  if (KOS.store.state.calendar.events.length !== evsBefore)
    throw new Error("an assignment wrote a calendar event — the deadline must stay derived");
  if (!A().forDate(T()).some(x => x.id === a.id)) throw new Error("forDate did not surface it");
  KOS.show("calendar");
  await tick(70);
  if (!$$("[data-ui~='cal.event'][data-ui~='cal.asg']").some(n => /Calendar visible/.test(n.textContent)))
    throw new Error("the deadline did not render on the grid");
  /* where it shows is derived (roadmap 5.10, invariant 147): with no date
     it leaves the calendar; there is no "show on the calendar" switch */
  A().update(a.id, { due: null });
  KOS.show("calendar", undefined, { _nav: true });
  await tick(70);
  if ($$("[data-ui~='cal.event'][data-ui~='cal.asg']").some(n => /Calendar visible/.test(n.textContent)))
    throw new Error("an undated assignment stayed on the calendar");
});

step("only major assignments reach the Countdown rail: the rule, or a pin", () => {
  reset();
  A().add({ title: "Ordinary work", subject: "compsci", due: KOS.srs.addDays(T(), 4) });
  const major = A().add({ title: "Major deadline", subject: "compsci", type: "coursework", due: KOS.srs.addDays(T(), 6) });
  const pinned = A().add({ title: "Pinned homework", subject: "compsci", due: KOS.srs.addDays(T(), 8) });
  A().pinCountdown(pinned.id, true);
  const hidden = A().add({ title: "Unpinned project", subject: "compsci", type: "project", due: KOS.srs.addDays(T(), 9) });
  A().pinCountdown(hidden.id, false);
  const rail = A().countdownItems().map(x => x.assignment.title);
  if (rail.join() !== "Major deadline,Pinned homework") throw new Error("countdown rail: " + rail.join());
  /* The widget shows the four NEAREST countdowns, and the seeded weekly plan
     contributes its class milestones (invariant 82b). In a week that holds
     four of them they take every slot and this check fails on the calendar
     date alone, so the plan's milestones are set aside for this one read. */
  const milestones = KOS.pacing.classMilestones;
  KOS.pacing.classMilestones = () => [];
  let widget;
  try { widget = KOS.calendar.countdownWidget(null); }
  finally { KOS.pacing.classMilestones = milestones; }
  if (!/Major deadline/.test(widget.textContent)) throw new Error("the widget did not merge the assignment");
  if (/Ordinary work/.test(widget.textContent)) throw new Error("ordinary work must not become a major countdown");
  /* completing it retires it from the rail */
  A().setStatus(major.id, "complete");
  if (A().countdownItems().some(x => x.assignment.id === major.id)) throw new Error("a completed assignment stayed in the countdown");
});

step("urgent assignments surface on Home, overdue first", async () => {
  reset();
  A().add({ title: "Due in a fortnight", subject: "maths", due: KOS.srs.addDays(T(), 14) });
  A().add({ title: "Due tomorrow", subject: "maths", due: KOS.srs.addDays(T(), 1) });
  A().add({ title: "Was due", subject: "maths", due: KOS.srs.addDays(T(), -1) });
  const u = A().urgent().map(x => x.title);
  if (u[0] !== "Was due") throw new Error("overdue should lead: " + u.join());
  if (u.indexOf("Due in a fortnight") !== -1) throw new Error("a fortnight away is not urgent");
  KOS.show("home");
  await tick(90);
  const card = $("[data-ui~='asg.urgent']");
  if (!card) throw new Error("no urgent card on Home");
  if (!/Was due/.test(card.textContent)) throw new Error("Home card does not show the overdue item");
});

step("736, 737 · every piece of homework overdue or due within 48 hours is on Home and leads the Daily goal", async () => {
  reset();
  const names = ["One", "Two", "Three", "Four"].map((n, i) => A().add({ title: "HW " + n, subject: "maths", due: KOS.srs.addDays(T(), i - 1), dueTime: "23:59" }).title);
  A().add({ title: "HW far", subject: "maths", due: KOS.srs.addDays(T(), 9) });
  const auto = KOS.todo.autoItems();
  if (auto.slice(0, 4).map(x => x.kind).join() !== "asg,asg,asg,asg") throw new Error("homework does not lead: " + auto.map(x => x.key));
  if (auto.some(x => /HW far/.test(x.label))) throw new Error("homework nine days off is in today's goal");
  KOS.show("home", undefined, { _nav: true });
  await tick(90);
  const main = $("#main");
  const goal = $("[data-ui~='habit.panel']") || main;
  const cards = [...main.querySelectorAll("[data-ui~='asg.urgent']")].map(n => n.textContent);
  names.forEach(n => {
    if (cards.filter(t => t.includes(n)).length !== 1) throw new Error(n + " is on Home's cards " + cards.filter(t => t.includes(n)).length + " times");
    if (goal.textContent.indexOf(n) === -1) throw new Error(n + " is not in the Daily goal");
  });
  /* one of them worked on today (sealed, not handed in) folds none of the others away */
  const keep = KOS.store.state.sessions, first = A().all().find(a => a.title === "HW One");
  KOS.store.state.sessions = [{ id: 1, ts: Date.now(), date: T(), type: "focus", subject: "maths", dur: 1800, metrics: { assignmentId: first.id } }];
  KOS.show("home", undefined, { _nav: true });
  await tick(90);
  const shown = ($("[data-ui~='habit.panel']") || $("#main")).textContent;
  KOS.store.state.sessions = keep;
  if (!/HW Four/.test(shown)) throw new Error("a sealed row pushed open homework behind +N more");
  /* handed in: sealed, and gone from the cards */
  A().finish(A().all().find(a => a.title === "HW One").id);
  const it = KOS.todo.autoItems().find(x => /HW One/.test(x.label));
  if (!it || !it.done) throw new Error("handing in did not seal the row");
});

step("735 · time given to one assignment seals no other's row", () => {
  reset();
  const a = A().add({ title: "Mine", subject: "maths", due: T(), dueTime: "23:59" }), b = A().add({ title: "Other", subject: "maths", due: T(), dueTime: "23:59" });
  const keep = KOS.store.state.sessions;
  KOS.store.state.sessions = [{ id: 1, ts: Date.now(), date: T(), type: "focus", subject: "maths", dur: 1800, metrics: { assignmentId: a.id } }];
  const items = KOS.todo.autoItems(), by = id => items.find(x => x.key === "as" + id);
  const ok = [by(a.id).done, by(b.id).done, KOS.todo.minsFor("maths")];
  KOS.store.state.sessions = keep;
  if (!ok[0] || ok[1]) throw new Error("sealed the wrong row: " + JSON.stringify(ok));
});

step("335 · finished work wears no pin and no Focus, and offers the next deadline", async () => {
  reset();
  const a = A().add({ title: "First", subject: "maths", due: T(), dueTime: "23:59", showInCountdown: true });
  A().add({ title: "Next one", subject: "maths", due: KOS.srs.addDays(T(), 3) });
  KOS.show("assignments", { id: a.id }, { _nav: true });
  await tick(90);
  KOS.assignmentHandIn(a.id);
  KOS.show("assignments", undefined, { _nav: true });
  await tick(60);
  KOS.assignmentDetail(a.id);
  await tick(60);
  const d = [...document.querySelectorAll("[data-ui~='asg.detail']")].pop();
  if (!d.querySelector("[data-ui~='asg.next']") || !/Next one/.test(d.textContent)) throw new Error("no next deadline offered");
  if (/Focus on this/.test(d.textContent)) throw new Error("finished work still asks for focus");
  if (/counts down/.test(d.textContent)) throw new Error("a finished assignment still counts down");
  KOS.ui.closeDialogs();
});

step("332 · a new assignment takes the filter's subject, and never hides behind a filter", async () => {
  reset();
  KOS.show("assignments", { subject: "maths" }, { _nav: true });
  await tick(90);
  click(byName($("#main"), /New assignment/));
  await tick(60);
  const dlg = [...document.querySelectorAll("[data-ui~='ui.dialog']")].pop();
  const subj = [...dlg.querySelectorAll("select")].find(s => [...s.options].some(o => o.value === "compsci"));
  if (subj.value !== "maths") throw new Error("the subject was not filled in: " + subj.value);
  const title = dlg.querySelector("input[type=text], input:not([type])");
  title.value = "Behind the filter"; subj.value = "compsci";
  click(byName(dlg, /^Save$/));
  await tick(90);
  if (!$$("#main [data-ui~='asg.row']").some(r => /Behind the filter/.test(r.textContent))) throw new Error("the saved record is hidden by the Maths filter");
  const det = $("[data-ui~='asg.detail']");
  if (!det || !/Behind the filter/.test(det.textContent)) throw new Error("the panel shows another assignment");
  KOS.show("assignments", { subject: "" }, { _nav: true });
});

step("334 · the last subtask turns the main button into Hand in", async () => {
  reset();
  const a = A().add({ title: "Ticked", subject: "it", due: KOS.srs.addDays(T(), 2) });
  ["a", "b"].forEach(t => A().subAdd(a.id, t));
  const ready = () => { KOS.ui.closeDialogs(); KOS.assignmentDetail(a.id); return [...document.querySelectorAll("[data-ui~='asg.detail-modal']")].pop().querySelector("[data-ui~='asg.ready']"); };
  A().subToggle(a.id, A().get(a.id).subtasks[0].id, true);
  if (ready()) throw new Error("ready with a subtask left");
  A().subToggle(a.id, A().get(a.id).subtasks[1].id, true);
  if (!ready()) throw new Error("nothing says it is ready to hand in");
  const d = [...document.querySelectorAll("[data-ui~='asg.detail-modal']")].pop();
  if (!/Hand in/.test(d.querySelector(".k-btn--primary").textContent)) throw new Error("the main button is not Hand in");
  KOS.ui.closeDialogs();
});

step("336 · reopening through Edit does not leave the work at 100%", async () => {
  reset();
  const a = A().add({ title: "Reopen me", subject: "maths", due: KOS.srs.addDays(T(), -7) });
  A().setStatus(a.id, "complete");
  KOS.show("assignments", undefined, { _nav: true });
  await tick(60);
  KOS.assignmentDetail(a.id);
  click(byName([...document.querySelectorAll("[data-ui~='asg.detail-modal']")].pop(), /Edit/));
  await tick(60);
  const dlg = [...document.querySelectorAll("[data-ui~='ui.dialog']")].filter(d => byName(d, /^Save$/)).pop();
  const st = [...dlg.querySelectorAll("select")].find(s => [...s.options].some(o => o.value === "blocked"));
  st.value = "inProgress";
  click(byName(dlg, /^Save$/));
  await tick(60);
  const r = A().get(a.id);
  if (r.status !== "inProgress" || r.progress === 100 || r.completedAt) throw new Error("still finished: " + JSON.stringify([r.status, r.progress, r.completedAt]));
  KOS.ui.closeDialogs();
});

step("749 · homework hours late says so in the tracker's words, once", async () => {
  reset();
  A().add({ title: "Hours late", subject: "maths", due: T(), dueTime: "00:00" });
  KOS.show("home", undefined, { _nav: true });
  await tick(90);
  const rows = $$("#main [data-ui~='asg.urgent']").filter(n => /Hours late/.test(n.textContent));
  if (rows.length !== 1 || !/since 00:00/.test(rows[0].textContent) || /\b0 ?d/.test(rows[0].textContent)) throw new Error("reads " + rows.map(r => r.textContent));
});

step("326, 327 · the stat row keeps its height, and touch can see its ✕", () => {
  const css = fs.readFileSync(ROOT + "/css/views/study.css", "utf8");
  if (!/\.k-asg-panel > \*, \.k-asg-dialog > \* \{ flex: 0 0 auto; \}/.test(css)) throw new Error("the panel's parts can be squashed");
  const x = css.lastIndexOf("\n.k-asg-x {"), h = css.indexOf("@media (hover: none)", x);
  if (x === -1 || h === -1 || !/k-asg-x[^}]*opacity: 1/.test(css.slice(h, h + 400))) throw new Error("the touch rule is overridden");
});

step("Home stays quiet when nothing is urgent", async () => {
  reset();
  A().add({ title: "Far away", subject: "maths", due: KOS.srs.addDays(T(), 30) });
  KOS.show("home", undefined, { _nav: true });
  await tick(90);
  if ($("[data-ui~='asg.urgent']")) throw new Error("the urgent card appeared with nothing urgent");
});

step("a focus session can link to an assignment and banks its effort", () => {
  reset();
  const a = A().add({ title: "Focus target", subject: "compsci", estimateMins: 120 });
  if (!A().linkable("compsci").some(x => x.id === a.id)) throw new Error("not offered to the timer");
  A().addEffort(a.id, 25);
  A().addEffort(a.id, 25);
  const after = A().get(a.id);
  if (after.actualMins !== 50) throw new Error("effort should accumulate: " + after.actualMins);
  if (after.status !== "inProgress") throw new Error("logging effort should start it");
  /* a completed assignment is no longer offered */
  A().setStatus(a.id, "complete");
  if (A().linkable("compsci").some(x => x.id === a.id)) throw new Error("a finished assignment is still linkable");
});

step("related topics are navigable", async () => {
  reset();
  const key = Object.keys(window.KOS_CONTENT)[0];
  const sid = key.slice(0, key.indexOf(":")), ref = key.slice(key.indexOf(":") + 1);
  const a = A().add({ title: "Topic linked", subject: sid, topics: [{ subject: sid, ref }] });
  KOS.assignmentDetail(a.id);
  await tick(60);
  const link = $$("button[data-ui~='asg.topic']").find(n => new RegExp(ref.replace(/\./g, "\\.")).test(n.textContent));
  if (!link) throw new Error("no navigable topic link in the detail view");
  click(link);
  await tick(60);
  if (KOS.store.state.ui.view !== "ref") throw new Error("the topic link did not navigate: " + KOS.store.state.ui.view);
});

/* ============ 5 · the page ============ */
console.log("== the tracker page ==");
/* The subject desk's Overview/Assignments switcher was retired: its only
   other page is already a first-class Study subnav entry, so the strip was a
   second navigation grammar for one destination. The tracker must stay
   reachable and stay owned by Study. */
step("the tracker is reached from the Study subnav, not a desk tab strip", async () => {
  KOS.show("subject", "compsci");
  await tick(80);
  if ($(".subject-workspace-tabs")) throw new Error("the desk tab switcher is back");
  if (KOS.sectionOf("assignments") !== "study") throw new Error("assignments must belong to Study");
  const entry = [...document.querySelectorAll("#subnav [data-ui~='shell.subnav-item']")]
    .find(b => (b.getAttribute("aria-label") || b.textContent).trim() === "Assignments");
  if (!entry) throw new Error("Assignments is not in the Study subnav");
  click(entry);
  await tick(80);
  if (KOS.store.state.ui.view !== "assignments") throw new Error("the subnav entry did not open the tracker");
});

step("the page lists title, subject, deadline, status, progress, priority and next subtask", async () => {
  reset();
  const a = A().add({ title: "Shown fully", subject: "compsci", type: "essay",
    due: KOS.srs.addDays(T(), 3), status: "inProgress", priority: 3 });
  A().subAdd(a.id, "outline"); A().subAdd(a.id, "write");
  KOS.show("assignments");
  await tick(90);
  const row = $("[data-ui~='asg.row']");
  if (!row) throw new Error("no rows rendered");
  const txt = row.textContent;
  ["Shown fully", "CS", "In progress", "outline"].forEach(bit => {
    if (txt.indexOf(bit) === -1) throw new Error("the row omits " + bit + ": " + txt);
  });
  if (!row.querySelector("[data-ui~='asg.track']")) throw new Error("no progress bar");
  if (!row.querySelector("[data-ui~='asg.priority']")) throw new Error("no priority mark");
  if (!row.querySelector("[data-ui~='asg.status']")) throw new Error("no status pill");
});

step("the page filters and the full detail view both work", async () => {
  KOS.show("assignments", { subject: "" });
  await tick(90);
  const sels = $$("[data-ui~='asg.tools'] [data-ui~='ui.status-select']");
  if (sels.length !== 4) throw new Error("expected subject/status/due/sort filters, got " + sels.length);
  const row = $("[data-ui~='asg.row']");
  click(byName(row, /^Open$/));
  await tick(60);
  /* Graphite (frame 9c): the detail is a panel beside the list */
  const modal = $("[data-ui~='asg.detail']");
  if (!modal || !/Shown fully/.test(modal.textContent)) throw new Error("the detail view did not open");
  ["Progress", "Priority", "Estimated", "Actual", "Deadline", "Subtasks"].forEach(h => {
    if (modal.textContent.indexOf(h) === -1) throw new Error("detail is missing " + h);
  });
  if (!modal.querySelector("[data-ui~='asg.detail-actions'] button")) throw new Error("no status transitions offered");
  const ov = $("[data-ui~='ui.dialog-overlay']");
  if (ov) ov.remove();
});

/* ============ 6 · delete, reload, backup ============ */
console.log("== delete, reload, backup ==");
step("deleting removes the record AND every surface derived from it", async () => {
  reset();
  const a = A().add({ title: "Delete me", subject: "compsci", due: T(),
    showInCalendar: true, showInCountdown: true });
  if (!A().forDate(T()).length) throw new Error("precondition: should be on the calendar");
  if (!A().countdownItems().length) throw new Error("precondition: should be in countdowns");
  if (!A().urgent().length) throw new Error("precondition: should be urgent on Home");
  const evs = KOS.store.state.calendar.events.length;

  A().remove(a.id);

  if (A().get(a.id)) throw new Error("the record survived");
  if (A().forDate(T()).length) throw new Error("a calendar chip outlived the assignment");
  if (A().countdownItems().length) throw new Error("a countdown row outlived the assignment");
  if (A().urgent().length) throw new Error("a Home card outlived the assignment");
  if (KOS.store.state.calendar.events.length !== evs)
    throw new Error("deleting an assignment touched real calendar events");
  KOS.show("calendar", undefined, { _nav: true });
  await tick(70);
  if ($$("[data-ui~='cal.event'][data-ui~='cal.asg']").some(n => /Delete me/.test(n.textContent))) throw new Error("the grid still shows it");
});

step("records survive a reload of the page", async () => {
  reset();
  A().add({ title: "Persist me", subject: "maths", due: KOS.srs.addDays(T(), 2) });
  KOS.show("assignments");
  await tick(80);
  const before = $$("[data-ui~='asg.row']").length;
  KOS.show("home", undefined, { _nav: true });
  await tick(50);
  KOS.show("assignments", undefined, { _nav: true });
  await tick(80);
  if ($$("[data-ui~='asg.row']").length !== before) throw new Error("rows did not survive a re-render");
  if (!A().all().some(x => x.title === "Persist me")) throw new Error("the record did not persist");
});

step("backup carries every assignment field and restore returns them", async () => {
  reset();
  const a = A().add({ title: "Round trip", subject: "compsci", type: "project",
    description: "d", assigned: T(), due: KOS.srs.addDays(T(), 9), dueTime: "12:30",
    status: "blocked", priority: 2, estimateMins: 90, actualMins: 45,
    notes: "n", topics: [{ subject: "compsci", ref: "4.1.1.1" }],
    alerts: [60], showInCalendar: true, showInCountdown: true });
  A().subAdd(a.id, "step one");
  const fp = () => A().all().map(x => [x.title, x.subject, x.type, x.description, x.assigned, x.due,
    x.dueTime, x.status, x.progress, x.priority, x.estimateMins, x.actualMins,
    (x.subtasks || []).length, x.notes, JSON.stringify(x.refs), (x.alerts || []).join("/"),
    x.showInCalendar, x.showInCountdown].join("|")).sort();
  const before = fp();

  const snap = await new Promise((res, rej) => KOS.store.snapshotFull((e, s) => e ? rej(e) : res(s)));
  const json = JSON.stringify(snap);
  if (json.indexOf('"assignments"') === -1) throw new Error("the backup does not carry the assignments branch");
  reset();
  if (A().all().length) throw new Error("wipe failed");
  KOS.store.replaceState(JSON.parse(json).state);
  if (A().all().length !== 1) throw new Error("restore lost the assignment");
  if (JSON.stringify(fp()) !== JSON.stringify(before)) throw new Error("a field changed across the round-trip");
});

step("a pre-6.4 backup with no assignments branch restores without throwing", () => {
  KOS.store.replaceState({ progress: {}, todo: { nextId: 1, manual: [], autoChecked: {} } });
  if (!Array.isArray(A().all())) throw new Error("the store did not self-heal for an old backup");
  A().add({ title: "still works", subject: "maths" });
  if (A().all().length !== 1) throw new Error("cannot write after restoring an old backup");
});

/* ============ runner ============ */
(async () => {
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); }
    catch (e) { errors.push(`STEP "${name}": ${e.stack.split("\n").slice(0, 2).join(" | ")}`); console.log("FAIL  " + name); }
  }
  console.log("");
  if (errors.length) {
    console.log("SMOKE33 FAILURES (" + errors.length + "):");
    errors.forEach(e => console.log("  - " + e));
    process.exit(1);
  }
  console.log("SMOKE33 PASS — Assignment Tracker verified (" + steps.length + " steps).");
  process.exit(0);
})();

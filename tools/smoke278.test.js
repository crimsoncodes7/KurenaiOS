/* Kurenai OS — smoke278.test.js
   Ask Claude or Gemini (invariant 170): a pack copied out, its answer brought back as
   changes you tick.

     A · PACKS. Each kind gathers from its owners; a part switched off is not in the copy;
         drawing one writes nothing of the user's.
     B · PRIVATE. Money, the Journal, the Practice Log, credentials: never in any pack, every
         part on. A personal event is "busy" until its name is asked for.
     C · THE REPLY. The whole reply, a wrong format, another pack's answer, an older copy of the
         same pack; one bad change never costs the rest; a verb not offered is refused.
     D · EVERY VERB writes through its owner, says when it is already there, refuses a bad date
         or id, and is taken back. A verb with no case here fails the suite.
     E · UNDO keeps what was done or changed since; Apply reads the world again.
     F · THE FOLLOW-UP. The next copy says what was suggested and how each change went; the runs
         are capped; a cloud merge that re-keys a record moves the run's reference (33a).
     G · THE DIALOG. Copy, preview, paste, untick, make, undo, earlier; a bad reply changes
         nothing; markup in a reply is text; it opens on the second page once copied.
     H · NOTHING IS SENT, PAID OR LOGGED. The buttons are where the work is.

   Run: node tools/smoke278.test.js   (needs jsdom, fake-indexeddb) */
"use strict";
const { boot } = require("./lib/app-harness");
const { seedAccount } = require("./lib/seed");
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }

let app, K, O, D, S, W, ids = {};
const wait = async (n) => { for (let i = 0; i < (n || 6); i++) await app.settle(); };
const gather = async (kind, arg) => { const p = O.gather(kind, arg); await wait(8); return p; };
const all = (p) => { const on = {}; p.sections.forEach((s) => { on[s.id] = true; }); return on; };
const say = (p, changes, more) => "Here is the plan.\n\n```json\n" + JSON.stringify(Object.assign({ kos: "plan/1", pack: p.uid, model: "Test model", summary: "A short plan.", advice: [{ title: "Start small", text: "Ten minutes." }], changes }, more || {}), null, 1) + "\n```";
const one = (p, c) => { const r = O.parse(say(p, [c]), p); assert(r.ok, "the reply reads: " + r.errors); return r.data.changes[0]; };
const make = (p, cs) => { const r = O.parse(say(p, cs), p); assert(r.ok, "reads: " + r.errors); return O.apply(p, r.data, r.data.changes.map((c) => c.i)); };
const q = (h, r) => (r || D).querySelector(`[data-ui~='${h}']`), qa = (h, r) => Array.from((r || D).querySelectorAll(`[data-ui~='${h}']`));
const type = (ta, v) => { ta.value = v; ta.dispatchEvent(new W.Event("input", { bubbles: true })); };
const plus = (n) => K.srs.addDays(K.srs.todayISO(), n);
const nextMon = () => { const w = K.pacing.weeks(), c = K.pacing.currentWeek(); return w[K.pacing.indexOfWb(c.wb) + 1].wb; };

step("the app boots with an account, an exam and private things in it", async () => {
  app = await boot({}); W = app.window; K = app.KOS; D = app.document;
  await seedAccount(app); await wait();
  O = K.outPack; S = K.store.state;
  assert(O && K.outUI && K.askOutBtn, "the engine, the dialog and the button exist");
  ids.exam = K.exams.add({ tier: "real_exam", title: "Maths Paper 1", subject: "maths", date: plus(40), scope: { include: ["maths:1.1", "maths:2.8"], exclude: [] } }).id;
  ids.goal = K.goals.add({ title: "Ten hours of maths", type: "study-hours", target: 10, repeat: "week", links: { subject: "maths" } }).id;
  ids.money = K.goals.add({ title: "SECRETMONEY pot", type: "custom-manual", target: 5 }).id;
  ids.asg = K.assignments.all().find((a) => K.assignments.isOpen(a)).id;
  K.calendar.addEvent({ title: "SECRETDENTIST", type: "personal", date: plus(2), time: "16:00", endTime: "17:00" });
  await wait();
});

const ARGS = () => ({ goal: ids.goal, exam: ids.exam, assignment: ids.asg, topic: "maths:1.1" });
step("A · every kind of pack gathers, and says what it is about", async () => {
  for (const kind of O.kinds()) {
    const p = await gather(kind, ARGS()[kind]);
    assert(p, kind + " makes a pack"); eq(p.missing, [], kind + " reads every part");
    const t = O.build(p);
    assert(t.includes(p.uid) && t.includes('"kos": "plan/1"'), kind + " asks for its own answer");
    p.verbs.forEach((v) => assert(t.includes(`"do": "${v}"`), kind + " offers " + v));
    assert(!/undefined|\[object|NaN|="null"/.test(t), kind + " holds no broken value: " + (t.match(/.{40}(undefined|\[object|NaN|="null").{20}/) || [])[0]);
    const doc = new W.DOMParser().parseFromString("<r>" + p.sections.map((s) => s.text).join("") + "</r>", "text/xml");
    assert(!doc.querySelector("parsererror"), kind + " is well formed");
    p.sections.filter((s) => !s.always).forEach((s) => assert(!O.build(p, { on: Object.assign(all(p), { [s.id]: false }) }).includes(s.text), kind + ": " + s.id + " can be left out"));
  }
  eq(await gather("goal", 987654), null, "a goal that is gone makes none");
  eq(await gather("nonsense", 1), null, "an unknown kind makes none");
  const e = O.build(await gather("exam", ids.exam));
  assert(/<main_exam[^>]*title="Maths Paper 1"[^>]*days_left="40"/.test(e), "the exam and its days");
  assert(/<weakest_topics/.test(e), "its topics");
  assert(O.build(await gather("goal", ids.goal), { words: "Only <evenings> please" }).includes("Only &lt;evenings&gt; please"), "your words go in, escaped");
});
step("A · gathering writes nothing of yours", async () => {
  const skip = { ui: 1, achievements: 1, goals: 1 }, snap = () => JSON.stringify(Object.keys(S).filter((k) => !skip[k]).map((k) => S[k]));
  const a = snap(), n = S.goals.items.length;
  for (const kind of O.kinds()) O.build(await gather(kind, ARGS()[kind]));
  assert(snap() === a, "no record changed"); eq(S.goals.items.length, n, "no goal made");
  assert(!S.outside || !Object.keys(S.outside.runs || {}).length, "and no run is kept until an answer is");
});
step("B · private things are in no pack, every part on", async () => {
  const types = K.goals.types().filter((t) => t.domain === "money" || t.domain === "governor");
  assert(types.length, "there are money goals to leave out");
  S.goals.items.find((g) => g.id === ids.money).type = types[0].id;
  const spy = [];
  ["mindJournal", "money", "jaMined"].forEach((o) => { if (K[o] && K[o].all) { const f = K[o].all; K[o].all = function () { spy.push(o); return f.apply(this, arguments); }; } });
  for (const kind of O.kinds()) {
    const p = await gather(kind, ARGS()[kind]), t = O.build(p, { on: all(p) });
    assert(!t.includes("SECRETMONEY"), kind + " leaves money goals out");
    assert(!/token|api_key|apikey|"password|journal text/i.test(p.sections.map((s) => s.text).join("")), kind + " holds no credential");
    assert(!O.build(p).includes("SECRETDENTIST"), kind + " keeps a personal event's name back");
    if (p.sections.some((s) => s.id === "calendar")) assert(new RegExp(`<busy date="${plus(2)}" from="16:00" to="17:00"/>`).test(O.build(p)), kind + " says the time is busy");
    if (p.sections.some((s) => s.id === "personal")) assert(t.includes("SECRETDENTIST"), kind + " names it when asked");
  }
  eq(spy, [], "no private store was even read");
  eq(await gather("goal", ids.money), null, "a money goal makes no pack");
});

step("C · the reply: read whole, or refused with a reason", async () => {
  const p = await gather("goal", ids.goal);
  eq(O.parse("", p).ok, false, "nothing pasted");
  assert(/No JSON block/.test(O.parse("Sure, study more!", p).errors[0]), "no block");
  assert(!O.parse(say(p, [], { kos: "exam-feedback/1" }), p).ok, "another format");
  assert(!O.parse(say(p, [], { pack: "ozzz" }), p).ok, "a pack never copied here");
  const other = await gather("exam", ids.exam); O.copied(other);
  assert(/Maths Paper 1/.test(O.parse(say(other, []), p).errors[0]), "another pack's answer names what it is about");
  const older = await gather("goal", ids.goal); O.copied(older);
  assert(O.parse(say(older, []), p).ok, "an older copy of the same question still counts");
  const r = O.parse(say(p, [{ do: "reminder.add", title: "Good one" }, { do: "money.spend", title: "x" }, null, "text", { do: "reminder.add" }, { do: "constructor" }, { do: "reminder.add", title: "good one" }]), p);
  eq(r.data.changes.map((c) => c.state), ["ok", "bad", "bad", "bad", "bad", "bad", "same"], "each change stands alone");
  assert(one(p, { do: "step.add", assignment: ids.asg, text: "x" }).state === "bad", "a verb this pack did not offer");
  const many = O.parse(say(p, Array.from({ length: 60 }, (_, i) => ({ do: "reminder.add", title: "R" + i }))), p);
  eq(many.data.changes.length, O.MAX_CHANGES, "capped"); assert(/60 changes/.test(many.warnings.join()), "and said");
  const cur = say(p, [{ do: "reminder.add", title: "Curly" }]).replace(/"/g, "\u201d");
  assert(O.parse(cur, p).ok, "curly quotes from a phone are repaired");
});

const CASES = {
  "plan.add": { kind: "goal", ok: () => ({ week: nextMon(), subject: "maths", title: "Proof practice", topics: ["maths:1.1", "maths:99.9"] }), bad: [() => ({ week: "2020-01-06", subject: "maths", title: "x" }), () => ({ week: nextMon(), subject: "history", title: "x" }), () => ({ week: nextMon(), subject: "maths" })],
    there: (m) => { const e = K.pacing.entryById(m.planId); return e && e.source === "personal" && e.refs.join() === "1.1" && e.wb === nextMon(); }, gone: (m) => !K.pacing.entryById(m.planId) },
  "plan.move": { kind: "week", ok: () => ({ id: ids.row, week: plus(21) }), bad: [() => ({ id: "p99999", week: nextMon() }), () => ({ id: ids.school, week: nextMon() }), () => ({ id: ids.row, week: "2020-01-06" })], repeats: true,
    there: (m) => K.pacing.entryById(ids.row).wb > nextMon(), gone: () => K.pacing.entryById(ids.row).wb === nextMon() },
  "goal.add": { kind: "goal", ok: () => ({ title: "Five hours of IT", type: "study-hours", target: 5, repeat: "week", subject: "it" }), bad: [() => ({ title: "x", type: "level-reach", target: 1 }), () => ({ title: "x", type: "study-hours", target: -3 }), () => ({ title: "x", type: "recall-rate", target: 140 }), () => ({ title: "x", type: "custom-manual", target: 3, repeat: "week" }), () => ({ title: "x", type: "custom-manual", target: 3, deadline: plus(-1) })],
    there: (m) => { const g = K.goals.get(m.goalId); return g && g.repeat === "week" && g.links.subject === "it" && g.target === 5; }, gone: (m) => !K.goals.get(m.goalId) },
  "goal.change": { kind: "goal", ok: () => ({ id: ids.goal, target: 7 }), bad: [() => ({ id: 98765, target: 3 }), () => ({ id: ids.money, target: 3 }), () => ({ id: ids.goal, target: 0 })],
    there: () => K.goals.get(ids.goal).target === 7, gone: () => K.goals.get(ids.goal).target === 10 },
  "event.add": { kind: "goal", ok: () => ({ title: "Maths block", date: plus(3), time: "17:00", minutes: 50, subject: "maths" }), bad: [() => ({ title: "x", date: "2026-02-31", time: "17:00" }), () => ({ title: "x", date: plus(-1), time: "17:00" }), () => ({ title: "x", date: plus(3) }), () => ({ title: "x", date: plus(3), time: "23:50", minutes: 60 }), () => ({ title: "x", date: plus(900), time: "10:00" })],
    there: (m) => { const e = S.calendar.events.find((v) => v.id === m.eventId); return e && e.type === "study" && e.endTime === "17:50" && e.subject === "maths"; }, gone: (m) => !S.calendar.events.some((v) => v.id === m.eventId) },
  "reminder.add": { kind: "goal", ok: () => ({ title: "Print the formula sheet", date: plus(1), time: "18:00" }), bad: [() => ({ title: "x", date: "soon" }), () => ({ title: "x", date: plus(1), time: "6pm" }), () => ({})],
    there: (m) => { const r = K.reminders.get(m.reminderId); return r && r.due === plus(1) && r.dueTime === "18:00"; }, gone: (m) => !K.reminders.get(m.reminderId) },
  "habit.add": { kind: "goal", ok: () => ({ text: "Ten cards at breakfast", days: ["Mon", "Wed"] }), bad: [() => ({ text: "" })],
    there: (m) => { const r = K.routines.get(m.routineId); return r && r.kind === "habit" && r.days.join() === "1,3"; }, gone: (m) => !K.routines.get(m.routineId) },
  "step.add": { kind: "assignment", ok: () => ({ assignment: ids.asg, text: "Write the questions" }), bad: [() => ({ assignment: 98765, text: "x" }), () => ({ assignment: ids.asg, text: " " })],
    there: () => K.assignments.get(ids.asg).subtasks.some((s) => s.text === "Write the questions"), gone: () => !K.assignments.get(ids.asg).subtasks.some((s) => s.text === "Write the questions") },
  "target.add": { kind: "exam", ok: () => ({ text: "State the domain every time", kind: "technique" }), bad: [() => ({})],
    there: (m) => K.examSession.targets(ids.exam).some((t) => t.id === m.targetId && t.state === "open"), gone: (m) => !K.examSession.targets(ids.exam).some((t) => t.id === m.targetId) },
  "card.add": { kind: "topic", ok: () => ({ topic: "maths:1.1", q: "What does <b>QED</b> mean?", a: "It is shown." }), bad: [() => ({ topic: "maths:99", q: "a", a: "b" }), () => ({ topic: "maths:1.1", q: "a" })],
    there: (m) => { const c = S.custom.cards.find((v) => v.id === m.cardId); return c && c.q.includes("&lt;b&gt;"); }, gone: (m) => !S.custom.cards.some((v) => v.id === m.cardId) }
};
step("D · every verb has a case, and is offered by a pack", () => {
  eq(Object.keys(CASES).sort(), Object.keys(O.VERBS).sort(), "the cases");
  O.kinds().forEach((k) => O.kind(k).verbs.forEach((v) => assert(O.VERBS[v], k + " offers " + v)));
  Object.keys(O.VERBS).forEach((v) => assert(!/delete|remove|done|tick|pay|spend|log/.test(v), v + " only adds or moves"));
  ids.row = K.pacing.addEntry({ source: "personal", subject: "maths", wb: nextMon(), title: "A row to move", kind: "Lessons" }).id;
  ids.school = K.pacing.addEntry({ source: "school", subject: "maths", wb: nextMon(), title: "Class row", kind: "Lessons" }).id;
});
Object.keys(CASES).forEach((v) => step("D · " + v, async () => {
  const c = CASES[v], p = await gather(c.kind, ARGS()[c.kind]), ch = () => Object.assign({ do: v, why: "because" }, c.ok());
  c.bad.forEach((b, i) => { const r = one(p, Object.assign({ do: v }, b())); assert(r.state === "bad" && r.note, v + " refuses bad case " + i + ": " + JSON.stringify(r)); });
  const read = one(p, ch()); assert(read.state === "ok", v + " reads: " + read.note);
  const { run } = make(p, [ch()]);
  eq(run.made.length, 1, v + " made one"); const m = run.made[0];
  assert(c.there(m), v + " is there"); assert(!/removed|undefined/.test(O.outcome(m)), "its outcome: " + O.outcome(m));
  const again = one(p, ch()); assert(again.state === "same", v + " twice is said: " + again.state + " " + again.note);
  eq(O.undo(run.id), { undone: 1, kept: 0 }, v + " is taken back"); assert(c.gone(m), v + " is gone");
  eq(O.canUndo(run.id), false, "and only once"); O.removeRun(run.id);
}));

step("D · a clash is flagged, not refused", async () => {
  const p = await gather("goal", ids.goal);
  assert(/SECRETDENTIST/.test(one(p, { do: "event.add", title: "Block", date: plus(2), time: "16:30", minutes: 60 }).note), "over an event of yours");
  const r = O.parse(say(p, [{ do: "event.add", title: "One", date: plus(9), time: "10:00", minutes: 60 }, { do: "event.add", title: "Two", date: plus(9), time: "10:30", minutes: 60 }]), p);
  assert(/in this reply/.test(r.data.changes[1].note), "two in one reply");
});
step("E · undo keeps what was done or changed since", async () => {
  const p = await gather("goal", ids.goal);
  const { run } = make(p, [{ do: "reminder.add", title: "Done since" }, { do: "goal.change", id: ids.goal, target: 8 }, { do: "reminder.add", title: "Not done" }]);
  K.reminders.get(run.made[0].reminderId).done = true;
  K.goals.update(ids.goal, { target: 12 });
  eq(O.undo(run.id), { undone: 1, kept: 2 }, "one of three");
  eq(K.goals.get(ids.goal).target, 12, "your own edit stands"); assert(K.reminders.get(run.made[0].reminderId), "the done one stays");
  K.goals.update(ids.goal, { target: 10 }); O.removeRun(run.id);
});
step("E · undo leaves what you have edited or used, of every kind that can be", async () => {
  const p = await gather("goal", ids.goal), t = await gather("topic", "maths:1.1");
  const adds = [{ do: "event.add", title: "Block A", date: plus(12), time: "10:00" }, { do: "event.add", title: "Block B", date: plus(13), time: "10:00" }, { do: "plan.add", week: nextMon(), subject: "it", title: "Row A" },
    { do: "reminder.add", title: "Rem A" }, { do: "goal.add", title: "Goal A", type: "custom-manual", target: 4 }, { do: "habit.add", text: "Habit A" }, { do: "habit.add", text: "Habit B" }];
  const { run } = make(p, adds), m = run.made; eq(m.length, adds.length, "all made");
  K.calendar.updateEvent(m[0].eventId, { time: "15:00" }); K.pacing.updateEntry(m[2].planId, { title: "Row A, my way" });
  K.reminders.update(m[3].reminderId, { notes: "mine" }); K.goals.update(m[4].goalId, { current: 1 });
  const h = K.routines.get(m[5].routineId); K.routines.tick(h.id, h.steps[0].id); await wait();
  eq(O.undo(run.id), { undone: 2, kept: 5 }, "only the untouched event and habit go");
  assert(S.calendar.events.some((e) => e.id === m[0].eventId) && K.goals.get(m[4].goalId) && K.pacing.entryById(m[2].planId) && K.routines.get(h.id), "yours stay");
  const c = make(t, [{ do: "card.add", topic: "maths:1.1", q: "Used?", a: "Yes" }, { do: "card.add", topic: "maths:1.1", q: "Fresh?", a: "Yes" }]).run;
  K.srs.rate("u" + c.made[0].cardId, "good"); await wait();
  eq(O.undo(c.id), { undone: 1, kept: 1 }, "a card you have reviewed stays");
  O.removeRun(run.id); O.removeRun(c.id);
});
step("E · a time already gone today is refused; a Governor goal makes no pack", async () => {
  const p = await gather("goal", ids.goal), d = new W.Date();
  if (d.getHours() > 0) assert(/today has passed/.test(one(p, { do: "event.add", title: "Late", date: plus(0), time: "00:00", minutes: 15 }).note), "midnight has gone");
  const lv = K.goals.types().find((x) => x.domain === "governor"), g = K.goals.add({ title: "SECRETLEVEL", type: lv.type || lv.id, target: 50 });
  if (g) eq(await gather("goal", g.id), null, "none");
});
step("E · apply reads the world again", async () => {
  const p = await gather("goal", ids.goal), r = O.parse(say(p, [{ do: "reminder.add", title: "Meanwhile" }]), p);
  K.reminders.add({ title: "Meanwhile" });
  const res = O.apply(p, r.data, [0]);
  eq([res.run.made.length, res.left.length], [0, 1], "made elsewhere meanwhile, not doubled"); O.removeRun(res.run.id);
  const old = make(p, [{ do: "reminder.add", title: "Old one" }]).run;
  S.outside.runs[old.id].date = plus(-8); eq(O.canUndo(old.id), false, "undo lasts a week"); O.removeRun(old.id);
});
step("F · the next copy says what came of the last answer", async () => {
  let p = await gather("goal", ids.goal);
  assert(!p.sections.some((s) => s.id === "before"), "nothing before the first");
  const { run } = make(p, [{ do: "reminder.add", title: "Buy squared paper" }]);
  K.reminders.get(run.made[0].reminderId).done = true;
  p = await gather("goal", ids.goal);
  assert(/<last_time[\s\S]*<change now="done">Buy squared paper/.test(O.build(p)), "the change and its outcome");
  assert(!(await gather("goals", null)).sections.some((s) => s.id === "before"), "only where it was asked");
  for (let i = 0; i < O.KEEP + 4; i++) { const r = make(p, []).run; S.outside.runs[r.id].at = W.Date.now() - 1000 + i; }
  eq(O.runs().length, O.KEEP, "the newest are kept"); O.runs().forEach((r) => O.removeRun(r.id));
});
step("F · a re-keyed record keeps its run", async () => {
  const base = JSON.parse(JSON.stringify(S)), p = await gather("goal", ids.goal);
  const { run } = make(p, [{ do: "goal.add", title: "Mine here", type: "custom-manual", target: 3 }, { do: "plan.add", week: nextMon(), subject: "it", title: "Mine too" }]);
  const local = JSON.parse(JSON.stringify(S)), remote = JSON.parse(JSON.stringify(base));
  const g = run.made[0].goalId, pl = run.made[1].planId;
  remote.goals.items.push(Object.assign(JSON.parse(JSON.stringify(local.goals.items.find((x) => x.id === g))), { title: "Theirs", createdAt: 5 })); remote.goals.nextId = local.goals.nextId;
  remote.pacing.entries.push(Object.assign(JSON.parse(JSON.stringify(local.pacing.entries.find((x) => x.id === pl))), { title: "Theirs too" })); remote.pacing.nextId = local.pacing.nextId;
  const doc = K.cloudmerge.merge(base, local, remote).doc, made = doc.outside.runs[run.id].made;
  eq(doc.goals.items.find((x) => x.id === made[0].goalId).title, "Mine here", "the goal's reference followed it");
  eq(doc.pacing.entries.find((x) => x.id === made[1].planId).title, "Mine too", "the row's too");
  O.undo(run.id); O.removeRun(run.id);
});

const openPack = async (kind, arg, o) => { K.outUI.ask(kind, arg, o); for (let i = 0; i < 60 && !q("out.dialog"); i++) await app.settle(); await wait(3); return q("out.dialog"); };
step("G · the dialog, from the copy to the undo", async () => {
  let copied = null;
  S.ui.outCopies = {};
  Object.defineProperty(W.navigator, "clipboard", { configurable: true, value: { writeText: (t) => { copied = t; return Promise.resolve(); } } });
  let d = await openPack("goal", ids.goal);
  assert(d && d.getAttribute("role") === "dialog" && !q("out.paste", d), "opens on the copy");
  assert(/Always in:/.test(q("out.always", d).textContent) && /sends nothing/.test(q("out.not-sent", d).textContent), "says what is in it and that nothing is sent");
  const personal = q("out.part", d) && qa("out.part", d).find((x) => x.getAttribute("data-part") === "personal"); assert(personal && !personal.checked, "personal names start off");
  const cal = qa("out.part", d).find((x) => x.getAttribute("data-part") === "calendar"); cal.click();
  type(q("out.words", d), "Mornings are best");
  q("out.copy", d).click(); await wait();
  assert(copied && copied.includes("Mornings are best") && !copied.includes("<calendar>") && !copied.includes("SECRETDENTIST"), "the copy is what was chosen");
  assert(/Copied/.test(q("out.copy", d).textContent), "said");
  q("ui.dialog-close", d).click(); await wait();
  d = await openPack("goal", ids.goal);
  const ta = q("out.paste", d); assert(ta, "once copied, it opens for the answer");
  const uid = copied.match(/"pack": "(\w+)"/)[1], n = S.reminders.items.length;
  type(ta, "hello"); assert(q("out.bad", d) && q("out.apply", d).disabled, "a reply it can't use");
  type(ta, say({ uid }, [{ do: "reminder.add", title: "First <img src=x onerror=1>", why: "why" }, { do: "reminder.add", title: "Second" }, { do: "nope" }]));
  eq(qa("out.pick", d).length, 2, "two to tick"); assert(!q("out.found", d).querySelector("img"), "markup in a reply is text");
  assert(/Make 2 changes/.test(q("out.apply", d).textContent), q("out.apply", d).textContent);
  eq(S.reminders.items.length, n, "nothing changes until it is pressed");
  qa("out.pick", d)[1].click(); assert(/Make 1 change$/.test(q("out.apply", d).textContent), "one unticked");
  q("out.apply", d).click(); await wait();
  eq(S.reminders.items.length, n + 1, "one made"); assert(/1 change made/.test(q("out.result", d).textContent), "and said");
  q("out.undo", d).click(); eq(S.reminders.items.length, n, "taken back"); assert(q("out.undone", d), "and said");
  q("out.done", d).click(); await wait(); assert(!q("out.dialog"), "closed");
  d = await openPack("goal", ids.goal, { start: "copy" });
  [...d.querySelectorAll("[role=tab], .k-out-tabs button")].find((b) => /Earlier/.test(b.textContent)).click();
  eq(qa("out.run", d).length, 1, "it is under Earlier"); q("out.run-forget", d).click(); eq(O.runs().length, 0, "and can be forgotten");
  q("ui.dialog-close", d).click(); await wait();
});
step("G · a clash starts unticked, and Undo leaves no second Undo", async () => {
  S.ui.outCopies = {};
  let d = await openPack("goal", ids.goal, { start: "copy" }); q("out.preview-toggle", d).click();
  const uid = q("out.preview", d).textContent.match(/"pack": "(\w+)"/)[1]; q("out.next", d).click();
  type(q("out.paste", d), say({ uid }, [{ do: "event.add", title: "Over dinner", date: plus(2), time: "16:30", minutes: 30 }, { do: "reminder.add", title: "Clear one" }]));
  eq(qa("out.pick", d).map((x) => x.checked), [false, true], "only the clear one is ticked");
  q("out.apply", d).click(); await wait(); q("out.undo", d).click();
  assert(!q("out.undo", d) && !q("out.result", d) && /1 change taken back/.test(q("out.undone", d).textContent), "says only that");
  q("out.done", d).click(); await wait(); O.runs().forEach((r) => O.removeRun(r.id));
});
step("G · a refused clipboard shows the text", async () => {
  Object.defineProperty(W.navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("no")) } });
  D.execCommand = () => false;
  const d = await openPack("goals", null); q("out.copy", d).click(); await wait();
  assert(!q("out.preview", d).hidden && !/Copied/.test(q("out.copy", d).textContent), "never says copied when it was not");
  assert(!Object.keys(O.copies()).some((k) => O.copies()[k].kind === "goals"), "and does not wait for an answer");
  q("ui.dialog-close", d).click(); await wait();
});
step("G · a Creatives critique goes out by the same dialog, under its own rules", async () => {
  const CR = K.creatives, X = K.crCritiqueOut, w = await new Promise((r) => CR.addWork({ lesson: "W1.1", study: "a", kind: "text", title: "SECRETTITLE", words: 4, name: "text" }, { text: "The <kettle> hisses." }, (id) => r(id)));
  await wait(); assert(w, "a piece is kept");
  X.open(w); for (let i = 0; i < 60 && !q("out.critique"); i++) await app.settle();
  const d = q("out.critique"); assert(d, "opens"); q("out.preview-toggle", d).click();
  const t = q("out.preview", d).textContent;
  assert(t.includes("The &lt;kettle&gt; hisses.") && t.includes(CR.lesson("W1.1").check.skill) && !t.includes("SECRETTITLE") && !/Kurenai/.test(t), "the piece and the one skill, never its title");
  assert(/"kos": "critique\/1"/.test(t) && !/Return \{/.test(t), "one format asked for");
  const good = { kos: "critique/1", pack: "c-" + w, model: "M", worked: "Each sentence does one thing.", next: "Cut one adjective." }, rep = (o) => "```json\n" + JSON.stringify(Object.assign({}, good, o)) + "\n```";
  assert(!X.parse(rep({ pack: "c-other" }), w, "W1.1").ok, "another piece's");
  assert(!X.parse(rep({ worked: "" }), w, "W1.1").ok, "an empty one");
  assert(!X.parse(rep({ worked: "Better than most professional writers." }), w, "W1.1").ok, "one that compares with professionals is refused");
  q("out.next", d).click(); type(q("out.paste", d), rep({}));
  assert(!CR.work(w).critique, "kept only when pressed"); const xp = S.governor.xp;
  q("out.apply", d).click(); await wait();
  eq(CR.work(w).critique.worked, good.worked, "kept with the rep"); eq(CR.tip("W1.1", "a").text, good.next, "its tip pinned"); eq(S.governor.xp, xp, "nothing paid");
  q("out.done", d).click(); await wait();
});
step("H · the buttons are where the work is, and one opens its pack", async () => {
  const has = async (view, arg, kind) => { K.show(view, arg); await wait(10); assert(qa("out.ask", D.querySelector("#main")).some((b) => b.getAttribute("data-kind") === kind), view + " offers " + kind); };
  await has("goals", "all", "goals"); await has("goals", { id: ids.goal }, "goal"); await has("pacing", undefined, "week");
  await has("exams", { id: ids.exam, tab: "plan" }, "exam"); await has("ref", { subject: "maths", ref: "1.1" }, "topic");
  K.show("goals", { id: ids.goal }); await wait(10); qa("out.ask")[0].click(); for (let i = 0; i < 60 && !q("out.dialog"); i++) await app.settle();
  assert(/How do I reach this goal/.test(q("out.dialog").textContent), "opens"); q("ui.dialog-close", q("out.dialog")).click(); await wait();
  K.show("ref", { subject: "code", ref: K.spec.leaves ? "PY1.1" : "" }); await wait(10);
  assert(!qa("out.ask").length, "not on a study space's lesson");
});
step("H · nothing was sent, paid or logged", async () => {
  const f = app.fetches.length, led = S.sessions.length, gold = S.governor.gold, xp = S.governor.xp;
  const p = await gather("review", null); O.build(p); const { run } = make(p, [{ do: "habit.add", text: "Stretch" }, { do: "goal.add", title: "Free goal", type: "custom-manual", target: 2 }]); await wait(10);
  eq([app.fetches.length, S.sessions.length, S.governor.gold, S.governor.xp], [f, led, gold, xp], "no request, no entry, no pay"); O.undo(run.id);
  eq(app.errors, [], "no page error");
});

(async () => {
  let bad = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); } catch (e) { bad++; console.log("  FAIL " + name + "\n       " + (e && e.stack || e).toString().split("\n").slice(0, 4).join("\n       ")); }
  }
  console.log(bad ? `\n${bad} of ${steps.length} failed` : `\nAll ${steps.length} steps passed`);
  process.exit(bad ? 1 : 0);
})();

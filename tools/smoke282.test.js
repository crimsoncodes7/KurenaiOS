/* Kurenai OS — smoke282.test.js
   The Assistant's tools: everything in every area, one or many in a call,
   and what was saved said back (invariants 71a, 171a; core.md 5).

   Run:  node tools/smoke282.test.js

   A · a write returns the record as saved: every field it was given.
   B · one or many: items, ids, both old and new forms, part failures, one
       undo for all, and nothing at all when a list is malformed.
   C · deletes: by ids or a filter, the whole plan in one call, put back
       exactly; a delete that names nothing deletes nothing.
   D · the approval card names what goes, and a target that changed since
       cancels it.
   E · one bulk change to the Collection is one session.
   F · the last review: blanks pick nothing, an edited record cancels its
       approval, an Undo is exact and never takes newer work, a confirmed
       bill stands, a field that cannot apply is an error, long lists page. */
"use strict";
const { boot } = require("./lib/app-harness");
const steps = [], step = (n, f) => steps.push([n, f]);
const assert = (c, m) => { if (!c) throw new Error(m); };
const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); };
let app, K, T, O;
const ex = (name, args) => new Promise((r) => T.execute(name, args, (err, res, undo) => r({ err, res, undo })));
const ok = async (name, args) => { const x = await ex(name, args); assert(!x.err, name + " failed: " + (x.err && x.err.message)); return x; };
const undo = (x) => new Promise((r) => x.undo.run(r));
const clone = (o) => JSON.parse(JSON.stringify(o));
const count = (o) => Object.values(o).reduce((a, b) => a + b.length, 0);

step("boot", async () => {
  app = await boot({}); K = app.KOS; T = K.ai.tools; O = K.ai.orchestrator;
  O._config({ auditApi: { insert: (r, cb) => cb(null), update: (i, p, cb) => cb(null) } });
  K.show("home");
});

/* ---------------- A · what was saved is said ---------------- */
/* every value given is somewhere in what comes back */
function missing(given, res) {
  const all = JSON.stringify(res), out = [];
  (function walk(v, at) {
    if (Array.isArray(v)) v.forEach((x, i) => walk(x, at + "[" + i + "]"));
    else if (v && typeof v === "object") Object.keys(v).forEach((k) => walk(v[k], at ? at + "." + k : k));
    else if (typeof v === "boolean" ? !all.includes(String(v)) : !all.includes(JSON.stringify(v).replace(/^"|"$/g, ""))) out.push(at + "=" + v);
  })(given, "");
  return out;
}
step("A · a timed reminder says its time (the one that made the model doubt)", async () => {
  const { res } = await ok("todo_add_task", { text: "Ring the dentist", date: "2027-01-05", time: "09:00" });
  eq([res.due, res.dueTime], ["2027-01-05", "09:00"], "date and time come back");
});
step("A · every add and update returns every field it was given", async () => {
  const leaf = Object.keys(K.hub.BYREF.compsci)[0], key = "compsci:" + leaf, bad = [];
  const say = async (name, args) => { const x = await ex(name, args); if (x.err) { bad.push(name + " FAILED " + x.err.message); return {}; }
    const m = missing(Object.assign({}, args, args.changes ? { changes: args.changes } : {}), x.res); if (m.length) bad.push(name + " leaves out " + m.join(", ")); return x.res; };
  const r = await say("todo_add_task", { text: "Pack bag", date: "2027-01-06", time: "08:15", priority: 2, list: "School", tags: ["kit"], notes: "Blue one", recur: "weekly", alerts: [10], subtasks: ["Pens"] });
  await say("todo_update_task", { id: r.id, changes: { text: "Pack the bag", time: "08:20", tags: ["kit", "daily"], notes: "The red one", priority: 3 } });
  const ev = await say("calendar_add_event", { title: "Dentist", date: "2027-01-07", time: "10:00", endTime: "10:30", type: "personal", description: "Check-up", location: "High Street", recur: "monthly", recurUntil: "2027-06-07", alerts: [30] });
  await say("calendar_update_event", { id: ev.id, changes: { time: "11:00", endTime: "11:45", location: "Mill Lane" } });
  const as = await say("assignments_add", { title: "Essay", subject: "it", type: "essay", description: "1,000 words", assigned: "2027-01-02", due: "2027-01-20", dueTime: "16:00", priority: 2, estimateMins: 90, notes: "Harvard", alerts: [60], refs: [key], workOn: ["2027-01-10"], subtasks: ["Plan", "Draft"] });
  await say("assignments_update", { id: as.id, changes: { due: "2027-01-21", dueTime: "09:30", notes: "APA" }, status: "inProgress" });
  const pr = await say("pacing_add_row", { source: "personal", subject: "compsci", title: "Trees", detail: "Traversals", note: "Slowly", day: "tue", refs: [key] });
  await say("pacing_update_row", { id: pr.id, changes: { title: "Binary trees", note: "Twice", day: "wed" } });
  const g = await say("goals_add", { title: "Read more", detail: "Any book", notes: "Library", deadline: "2027-05-01", kind: "manual", target: 12, current: 2 });
  await say("goals_update", { id: g.id, changes: { title: "Read a lot", target: 15 } });
  const w = await say("wishlist_add_item", { module: "books", title: "Akane Volume", price: 9.99, author: "A. Writer", retailer: "Shop", releaseDate: "2027-02-01", notes: "Signed" });
  await say("wishlist_update_item", { id: w.id, changes: { price: 8.5, notes: "Unsigned" } });
  const xa = await say("exam_add", { title: "January mock", tier: "mock", subject: "maths", date: "2027-01-14", time: "09:00", durationMins: 120, board: "AQA", location: "Hall", seat: "B12", marks: 100, notes: "Pure only" });
  await say("exam_update", { id: xa.id, changes: { date: "2027-01-15", seat: "C1" } });
  const er = await say("errorlog_add", { title: "Lost a sign", subject: "maths", context: "Mock Q4", wrongNote: "Dropped minus", ruleNote: "Bracket it" });
  await say("errorlog_update", { id: er.id, changes: { ruleNote: "Always bracket it", context: "Mock Q5" } });
  const tx = await say("money_add_transaction", { date: "2026-12-20", amount: 12.5, kind: "out", payee: "Cafe", note: "Lunch", tags: ["food"] });
  await say("money_update_transaction", { id: tx.id, changes: { amount: 13.25, note: "Late lunch" } });
  const ru = await say("money_add_rule", { name: "Music", amount: 5.99, start: "2027-01-03", every: 1, unit: "month", kind: "out", payee: "Tunes", note: "Student", subscription: true });
  await say("money_update_rule", { id: ru.id, changes: { note: "Family" } });
  const pot = await say("money_add_pot", { name: "Laptop", target: 800, by: "2027-08-01", why: "Uni" });
  await say("money_update_pot", { id: pot.id, changes: { target: 900, why: "University" } });
  const fc = await say("study_add_flashcard", { subject: "compsci", ref: leaf, q: "What is a stack?", a: "Last in, first out" });
  await say("study_update_flashcard", { id: fc.id, a: "LIFO" });
  await say("study_set_topic_status", { subject: "compsci", ref: leaf, status: "started" });
  await say("study_set_topic_note", { subject: "compsci", ref: leaf, note: "Go over this" });
  const ex1 = await say("study_log_exam_result", { kind: "paper", subject: "maths", paper: "Paper 1", marks: 61, max: 100, grade: "B", date: "2026-12-12", well: "Algebra", badly: "Vectors", notes: "Rushed", assessmentId: xa.id, role: "practice", timed: true, mins: 118 });
  await say("study_update_exam_result", { id: ex1.id, changes: { marks: 63, notes: "Re-marked" } });
  const vn = await say("collection_add_entry", { module: "vn", title: "Snow Letters", status: "planned", score: 7.5, notes: "From a friend", genres: ["Drama"], developer: "Studio" });
  await say("collection_update_entry", { entryId: vn.id, changes: { score: 8.1, notes: "Better now", contentWarnings: ["Loss"] } });
  await say("collection_add_quote", { entryId: vn.id, text: "It snows", context: "Prologue" });
  const bk = await say("collection_add_entry", { module: "books", title: "Paper Shelf", format: "manga", author: "B. Writer" });
  await say("books_add_physical_volume", { entryId: bk.id, number: 1, condition: "good", price: 6.5, purchaseDate: "2026-11-02" });
  await say("books_update_volume", { entryId: bk.id, number: 1, status: "completed", score: 9, started: "2026-11-03", finished: "2026-11-05" });
  const ro = await say("routine_add", { name: "Evening", steps: ["Tidy", "Plan"], days: [1, 2], from: "20:00", to: "21:00" });
  await say("routine_update", { id: ro.id, name: "Late evening", from: "20:30", to: "21:30", remind: true, steps: [{ id: ro.steps[0].id, text: "Tidy up", mins: 5 }, { text: "Read" }] });
  const sc = await say("schedule_add", { prompt: "Plan my day", time: "07:00", days: ["mon", "tue"], name: "Morning" });
  await say("schedule_update", { id: sc.id, time: "07:30", enabled: false });
  assert(!bad.length, "\n         " + bad.join("\n         "));
});
step("A · every tool says what it is, twice: to the model and to the user", async () => {
  const names = T.names(), S = T.schemas();
  eq(names.filter((n) => !T.BLURBS[n]), [], "tools with no words for the Permissions list");
  eq(Object.keys(T.BLURBS).filter((n) => !names.includes(n)), [], "words for a tool that is gone");
  assert(S.every((s) => s.description && s.parameters.additionalProperties === false), "schemas");
  (function walk(o, at) { if (!o || typeof o !== "object") return; if (o.type === "array") assert(o.items && o.items.type, at + " is a list of nothing"); Object.keys(o).forEach((k) => walk(o[k], at + "." + k)); })(S, "schemas");
});
step("A · each area can be read, added to, changed and deleted from", async () => {
  const names = new Set(T.names());
  const areas = { reminders: ["reminders_list", "todo_add_task", "todo_update_task", "todo_delete_task"], calendar: ["calendar_list_events", "calendar_add_event", "calendar_update_event", "calendar_delete_event"],
    plan: ["pacing_list_rows", "pacing_add_row", "pacing_update_row", "pacing_delete_rows"], weeks: ["pacing_list_weeks", "pacing_set_week", "pacing_delete_weeks"], assignments: ["assignments_list", "assignments_add", "assignments_update", "assignments_delete"],
    exams: ["exams_overview", "exam_add", "exam_update", "exam_delete", "exam_set_scope"], results: ["study_list_exam_results", "study_log_exam_result", "study_update_exam_result", "study_delete_exam_result"],
    mistakes: ["errorlog_list", "errorlog_add", "errorlog_update", "errorlog_delete"], goals: ["goals_list", "goals_add", "goals_update", "goals_delete"], wishlist: ["wishlist_list", "wishlist_add_item", "wishlist_update_item", "wishlist_remove_item"],
    money: ["money_transactions", "money_add_transaction", "money_update_transaction", "money_delete_transaction", "money_rules", "money_add_rule", "money_update_rule", "money_delete_rule", "money_add_pot", "money_update_pot"],
    cards: ["study_list_flashcards", "study_add_flashcard", "study_update_flashcard", "study_delete_flashcard"], collection: ["collection_list_entries", "collection_add_entry", "collection_update_entry", "collection_delete_entry"],
    quotes: ["collection_list_quotes", "collection_add_quote", "collection_delete_quotes"], volumes: ["books_add_physical_volume", "books_update_volume", "books_remove_volumes"], routines: ["routines_list", "routine_add", "routine_update", "routine_delete"],
    files: ["files_list", "file_update", "files_folders", "attachments_delete"], memory: ["memory_list", "memory_save", "memory_update", "memory_delete"], schedules: ["schedule_list", "schedule_add", "schedule_update", "schedule_remove"],
    notices: ["notifications_list", "notifications_mark_read", "notifications_clear"], reports: ["reports_list", "report_get"], badges: ["achievements_list"] };
  eq(Object.values(areas).flat().filter((n) => !names.has(n)), [], "no such tool");
});

/* ---------------- B · one or many ---------------- */
step("B · many at once: each is returned, one undo takes all of them back", async () => {
  const n = K.reminders.query({ section: "all" }).length;
  const x = await ok("todo_add_task", { items: [{ text: "One", time: "09:00", date: "2027-01-05" }, { text: "Two" }, { text: "Three", tags: ["t"] }] });
  eq([x.res.count, x.res.items.length, x.res.items[0].dueTime], [3, 3, "09:00"], "three saved");
  await undo(x); eq(K.reminders.query({ section: "all" }).length, n, "and undone together");
});
step("B · ids: the same change to each; the old single form still works; one id gives a plain result", async () => {
  const a = await ok("calendar_add_event", { items: [{ title: "L1", date: "2027-02-01", type: "lesson" }, { title: "L2", date: "2027-02-02", type: "lesson" }] }), ids = a.res.items.map((e) => e.id);
  const x = await ok("calendar_update_event", { items: [{ ids, changes: { location: "Room 4" } }] });
  eq(x.res.items.map((e) => e.location), ["Room 4", "Room 4"], "both");
  const one = await ok("calendar_update_event", { id: ids[0], changes: { location: "Room 5" } });
  eq([one.res.location, one.res.items], ["Room 5", undefined], "one is not a list");
  await undo(one); await undo(x); assert(!K.store.state.calendar.events.filter((e) => ids.includes(e.id)).some((e) => /Room/.test(e.location || "")), "undone in turn");
});
step("B · part of a list fails: the rest is saved, and what failed says why", async () => {
  const x = await ok("study_add_flashcard", { items: [{ subject: "personal", ref: "mix", q: "Good?", a: "Yes" }, { subject: "compsci", ref: "9.9.9.9", q: "Bad", a: "No" }] });
  eq([x.res.count, x.res.failed.length, x.res.failed[0].item], [1, 1, 2], "one and one");
  assert(/spec point/.test(x.res.failed[0].error), "why");
  const none = await ex("study_add_flashcard", { items: [{ subject: "compsci", ref: "9.9.9.9", q: "Bad", a: "No" }, { subject: "compsci", ref: "8.8.8.8", q: "Bad", a: "No" }] });
  assert(none.err && /Nothing was done/.test(none.err.message), "none done is an error");
});
step("B · a malformed list runs nothing", async () => {
  const before = JSON.stringify(K.store.state.reminders);
  for (const bad of [{ items: [] }, { items: [{ text: "ok" }, { nonsense: 1 }] }, { items: [{ text: "ok" }], text: "both" }, { items: "x" }, { items: Array.from({ length: 101 }, () => ({ text: "n" })) }, { items: [null] }]) assert((await ex("todo_add_task", bad)).err, "refused: " + JSON.stringify(bad).slice(0, 60));
  eq(JSON.stringify(K.store.state.reminders), before, "nothing was added");
});

/* ---------------- C · deletes ---------------- */
step("C · the whole plan, every week, in one call; undo puts every row back", async () => {
  K.pacing.ensureSeeded && K.pacing.ensureSeeded();
  await ok("pacing_add_row", { items: Array.from({ length: 5 }, (_, i) => ({ source: "personal", subject: "maths", title: "Row " + i })) });
  const was = JSON.parse(JSON.stringify(K.pacing.entries())).sort((a, b) => (a.id < b.id ? -1 : 1)), weeks = K.pacing.weeks().length;
  assert(was.length >= 5, "there is a plan");
  const x = await ok("pacing_delete_rows", { all: true });
  eq([x.res.deleted, K.pacing.entries().length], [was.length, 0], "all gone"); eq(K.pacing.weeks().length, weeks, "the weeks stay");
  await undo(x); eq(JSON.parse(JSON.stringify(K.pacing.entries())).sort((a, b) => (a.id < b.id ? -1 : 1)), was, "exactly as it was");
});
step("C · whole weeks go with their rows and come back with them", async () => {
  const wb = K.pacing.entries()[0].wb, rows = K.pacing.entries().filter((e) => e.wb === wb).length, n = K.pacing.weeks().length;
  const x = await ok("pacing_delete_weeks", { ids: [wb] });
  assert(new RegExp("with " + rows + " row").test(x.res.title), "says how many rows went: " + x.res.title);
  eq([K.pacing.weeks().length, K.pacing.entries().filter((e) => e.wb === wb).length], [n - 1, 0], "gone");
  await undo(x); eq([K.pacing.weeks().length, K.pacing.entries().filter((e) => e.wb === wb).length], [n, rows], "back");
});
step("C · a filter takes only what it matches; no filter, an empty one, or both forms take nothing", async () => {
  await ok("errorlog_add", { items: [{ title: "A", subject: "it" }, { title: "B", subject: "it" }, { title: "C", subject: "maths" }] });
  const maths = K.store.state.errorLog.items.filter((x) => x.subject === "maths").length;
  const x = await ok("errorlog_delete", { subject: "it" });
  eq([x.res.deleted, K.store.state.errorLog.items.filter((i) => i.subject === "maths").length], [2, maths], "only IT's");
  const size = () => count({ a: K.pacing.entries(), b: K.store.state.calendar.events, c: K.goals.all(), d: K.store.state.custom.cards, e: K.reminders.query({ section: "all" }) }), n = size();
  for (const t of T.list({ tier: "consequential" }).map((t) => t.name).filter((t) => /_(delete|remove)/.test(t) && !/lists|quotes|volumes|memory/.test(t))) {
    assert((await ex(t, {})).err, t + " with nothing said must refuse");
    if (T.schemas([t])[0].parameters.properties.all) assert((await ex(t, { all: false })).err, t + " with all: false must refuse");
    if (T.schemas([t])[0].parameters.properties.search) assert((await ex(t, { search: "" })).err, t + " with an empty search must refuse");
  }
  const id = K.pacing.entries()[0].id;
  assert((await ex("pacing_delete_rows", { ids: [id], all: true })).err, "ids and a filter together are refused");
  eq(size(), n, "and nothing went");
});
step("C · several ids, one unknown: the rest go and it is named", async () => {
  const a = await ok("goals_add", { items: [{ title: "G1", kind: "manual", target: 1 }, { title: "G2", kind: "manual", target: 1 }] }), ids = a.res.items.map((g) => g.id);
  const x = await ok("goals_delete", { ids: ids.concat(987654) });
  eq([x.res.deleted, x.res.failed.length], [2, 1], "two of three"); await undo(x);
  eq(K.goals.all().filter((g) => ids.includes(g.id)).length, 2, "back under their own ids");
});
step("C · a routine is deleted and put back; quotes and volumes too", async () => {
  const r = await ok("routine_add", { name: "Stretch", steps: ["Reach"], days: [] }); await ok("routine_tick_step", { id: r.res.id, done: true });
  const d = await ok("routine_delete", { id: r.res.id }); assert(!K.routines.get(r.res.id), "gone"); await undo(d); eq(K.routines.get(r.res.id).name, "Stretch", "back");
  const b = await ok("collection_add_entry", { module: "books", title: "Long Series", format: "manga" });
  const v = await ok("books_add_physical_volume", { items: [{ entryId: b.res.id, numbers: [1, 2, 3, 4], condition: "mint" }] }); eq([v.res.count, v.res.items[3].volumeCount], [4, 4], "four volumes in one");
  const rm = await ok("books_remove_volumes", { entryId: b.res.id, numbers: [2, 3] }); eq([rm.res.deleted, rm.res.volumeCount], [2, 2], "two off"); await undo(rm);
  await ok("collection_add_quote", { items: [{ entryId: b.res.id, text: "First" }, { entryId: b.res.id, text: "Second" }] });
  const l = await ok("collection_list_quotes", { entryId: b.res.id }); eq(l.res.total, 2, "listed");
  const q = await ok("collection_delete_quotes", { entryId: b.res.id, quoteIds: [l.res.quotes[0].quoteId] }); eq([q.res.deleted, q.res.quoteCount], [1, 1], "one gone"); await undo(q);
  eq((await ok("collection_list_quotes", { entryId: b.res.id })).res.quotes.map((x) => x.text), ["First", "Second"], "back in order");
});

step("C · files: details, folders and deletes; the file itself is never touched", async () => {
  const W = app.window, add = (n) => new Promise((r, j) => K.files.add([new W.File(["%PDF " + n], n, { type: "application/pdf" })], {}, (e, res) => (e ? j(e) : r(res))));
  await add("Trees.pdf"); await add("Graphs.pdf"); await new Promise((r) => K.files.refresh(r));
  const mine = K.files.all().filter((f) => /^(Trees|Graphs)/.test(f.name)); eq(mine.length, 2, "two files");
  const x = await ok("file_update", { items: [{ fileIds: mine.map((f) => f.fileId), kind: "worksheet", note: "Half term", folder: "Revision" }] });
  eq(x.res.items.map((f) => [f.kind, f.note, f.folder]), [["worksheet", "Half term", "Revision"], ["worksheet", "Half term", "Revision"]], "both, and the folder was made");
  const one = await ok("file_update", { fileId: mine[0].fileId, name: "Renamed.pdf", folder: "" }); eq([one.res.name, one.res.folder], ["Renamed.pdf", undefined], "renamed and out of the folder"); await undo(one);
  const l = await ok("files_folders", { action: "list" }); eq(l.res.folders.map((f) => [f.name, f.files]), [["Revision", 2]], "back in it");
  eq((await ok("files_folders", { action: "rename", folder: "revision", name: "Mocks" })).res.name, "Mocks", "renamed by name");
  const d = await ok("files_folders", { action: "delete", folder: "Mocks" }); eq([d.res.filesKept, K.files.all().filter((f) => mine.some((m) => m.fileId === f.fileId)).length], [2, 2], "the files stay");
  await undo(d); eq((await ok("files_folders", { action: "list" })).res.folders[0].files, 2, "folder and files back together");
  const gone = await ok("attachments_delete", { ids: mine.map((f) => f.id) }); eq(gone.res.deleted, 2, "deleted"); assert(!gone.undo, "for good: no false Undo");
});
step("C · reports and badges are read, never written", async () => {
  const before = JSON.stringify(K.store.state.achievements);
  const l = await ok("reports_list", {}); assert(Array.isArray(l.res.reports), "a list");
  const none = await ex("report_get", { id: "week:1999-01-04" }); assert(/No saved report/.test(none.err.message), "says so");
  await new Promise((r) => K.reportStore.putReport({ id: "week:2026-12-14", period: "week", start: "2026-12-14", end: "2026-12-20", savedAt: 1, words: { headline: "A good week" }, facts: { v: 1, study: { mins: 300 }, focus: { sessions: 4 } } }, r));
  const r = await ok("report_get", { sections: ["study"] }); eq([r.res.facts.study.mins, r.res.facts.focus, r.res.sections], [300, undefined, ["study", "focus"]], "the newest, and only the part asked for");
  const b = await ok("achievements_list", { state: "locked" }); assert(b.res.counts.badges > 0 && b.res.badges.every((x) => x.name), "badges have names: " + JSON.stringify(b.res.badges[0]));
  eq(JSON.stringify(K.store.state.achievements), before, "nothing written");
});

/* ---------------- D · the approval card ---------------- */
const ask = (name, args) => new Promise((res) => { const ev = {}; ev.done = new Promise((r) => { ev.end = r; });
  O.runTool(name, args, { onConfirmationNeeded: (p) => { ev.card = p; res(ev); }, onReceipt: (p) => { ev.receipt = p; }, onError: (p) => { ev.error = p.message; }, onToolResult: (p) => { ev.result = p; }, onDone: (p) => { ev.over = p; ev.end(p); res(ev); } }); });
const confirm = (id) => new Promise((r) => O.confirm(id, (e) => r(e || null)));
step("D · one card for the whole plan, naming every row; nothing goes before Confirm", async () => {
  const n = K.pacing.entries().length, ev = await ask("pacing_delete_rows", { all: true });
  assert(ev.card && ev.card.target.startsWith(n + " plan rows: "), "says how many of what: " + (ev.card && ev.card.target));
  assert(ev.card.description === T.BLURBS.pacing_delete_rows, "in the user's words, not the model's");
  eq(ev.card.targets.length, Math.min(n, 201), "names them"); eq(K.pacing.entries().length, n, "all still there");
  await new Promise((r) => O.reject(ev.card.confirmationId, r)); await ev.done; eq(K.pacing.entries().length, n, "a no leaves all of it");
  const again = await ask("pacing_delete_rows", { all: true }); eq(await confirm(again.card.confirmationId), null, "confirmed"); await again.done;
  eq([K.pacing.entries().length, again.receipt.summary], [0, "deleted " + n], "one yes, all gone");
  await new Promise((r) => O.undoReceipt(again.receipt, r)); eq(K.pacing.entries().length, n, "Undo on the receipt");
});
step("D · what it would act on changed after the card: cancelled, not run", async () => {
  const a = await ok("goals_add", { items: [{ title: "Keep A", kind: "manual", target: 1 }, { title: "Keep B", kind: "manual", target: 1 }] });
  const ev = await ask("goals_delete", { search: "Keep" }); eq(ev.card.targets.length, 2, "two");
  await ok("goals_add", { title: "Keep C", kind: "manual", target: 1 });
  assert(/changed/.test((await confirm(ev.card.confirmationId)).message), "cancelled"); await ev.done;
  eq(K.goals.all().filter((g) => /^Keep/.test(g.title)).length, 3, "all three are there");
});
step("D · nothing there, or arguments that could never run: an answer, never a card", async () => {
  for (const [t, a, why] of [["goals_delete", { id: 987654 }, /No goal/], ["pacing_delete_rows", {}, /Say which/], ["collection_delete_entry", { entryId: 987654 }, /No title/], ["goals_delete", { nonsense: 1 }, /unknown field/]]) {
    const ev = await ask(t, a); assert(!ev.card, t + " asked for approval"); assert(why.test(JSON.stringify(ev)) || why.test(ev.error || ""), t + ": " + JSON.stringify([ev.error, ev.result, ev.over]));
  }
});

/* ---------------- E · the Collection ---------------- */
step("E · one bulk change is one session, and rewards nothing twice (core.md 5)", async () => {
  const a = await ok("collection_add_entry", { items: [1, 2, 3].map((i) => ({ module: "game", title: "Game " + i })) }), ids = a.res.items.map((e) => e.id), n = K.store.state.sessions.length;
  const x = await ok("collection_update_entry", { items: [{ entryIds: ids, changes: { status: "completed", completionTier: "storyComplete" } }] });
  eq(x.res.items.map((e) => [e.status, e.completionTier]), ids.map(() => ["completed", "storyComplete"]), "all three saved");
  eq(K.store.state.sessions.length - n, 1, "one session for three titles");
  const s = K.store.state.sessions[K.store.state.sessions.length - 1]; eq([s.metrics.action, s.metrics.count], ["bulk-update", 3], "it says how many");
  assert(!s.award || !s.award.hp, "leisure never moves HP");
  await undo(x); eq(K.store.state.sessions.length - n, 1, "undo pays nothing");
});
step("E · a title that mirrors AniList is refused, the others go", async () => {
  const mk = (o) => new Promise((r) => K.mediadb.add(Object.assign({ module: "anime", status: "planned" }, o), (e, rec) => r(rec)));
  const m = await mk({ title: "Mirrored", syncSource: "anilist", externalIds: { anilistId: 5 } }), o = await mk({ title: "Mine", syncSource: "manual" });
  const x = await ok("collection_delete_entry", { entryIds: [m.id, o.id] });
  eq([x.res.deleted, x.res.failed.length], [1, 1], "one of two"); assert(/AniList/.test(x.res.failed[0].error), "why");
});
step("E · search finds plan rows, assignments, exams, mistakes, routines and cards", async () => {
  await ok("pacing_add_row", { source: "personal", subject: "it", title: "Quokka row" }); await ok("assignments_add", { title: "Quokka essay" }); await ok("exam_add", { title: "Quokka test", tier: "topic_test", date: "2027-03-01" });
  await ok("errorlog_add", { title: "Quokka slip" }); await ok("routine_add", { name: "Quokka walk", steps: ["Go"] }); await ok("study_add_flashcard", { subject: "personal", ref: "zoo", q: "Quokka?", a: "Yes" });
  const { res } = await ok("search_app", { query: "quokka" });
  eq(["plan", "assignments", "exams", "errorlog", "routines", "cards"].filter((k) => !(res[k] && res[k].length)), [], "scopes that found nothing");
  assert(!app.errors.filter((e) => !/env\.local/.test(e)).length, app.errors.join(" | "));
});

/* ---------------- F · what the last review found ---------------- */
const no = async (name, args, why, m) => { const x = await ex(name, args); assert(x.err && why.test(x.err.message), (m || name) + ": " + (x.err ? x.err.message : "it went through " + JSON.stringify(x.res).slice(0, 200))); };
step("F · deletes: null, blanks and false pick nothing; a date that isn't one is an error", async () => {
  await ok("todo_add_task", { items: [{ text: "Stay 1" }, { text: "Stay 2" }] }); await ok("pacing_add_row", { source: "personal", subject: "maths", title: "Stay" });
  const n = [K.reminders.all().length, K.pacing.entries().length];
  for (const a of [{ search: "  " }, { openOnly: false }, { all: false }]) { const x = await ex("todo_delete_task", a); assert(x.err, JSON.stringify(a) + " deleted " + JSON.stringify(x.res)); }
  for (const t of ["pacing_delete_rows", "pacing_delete_weeks"]) await no(t, { from: "next week" }, /real YYYY-MM-DD/, t);
  await no("money_delete_transaction", { from: "2026-13-01" }, /real YYYY-MM-DD/); await no("pacing_list_rows", { wb: "soon" }, /real YYYY-MM-DD/);
  eq([K.reminders.all().length, K.pacing.entries().length], n, "all still there");
});
step("F · an approval is for the record as it was: an edit since cancels it, and so does a No while it is being checked", async () => {
  const g = (await ok("goals_add", { title: "Edited since", kind: "manual", target: 5 })).res, ev = await ask("goals_delete", { id: g.id });
  await ok("goals_update", { id: g.id, changes: { target: 50 } }); assert(/changed/.test((await confirm(ev.card.confirmationId)).message), "cancelled"); await ev.done; assert(K.goals.all().some((x) => x.id === g.id), "still there");
  const b = (await ok("collection_add_entry", { module: "game", title: "Kept by a No" })).res, c = await ask("collection_delete_entry", { entryId: b.id }), yes = confirm(c.card.confirmationId);
  O.reject(c.card.confirmationId, () => {}); assert(/no longer active/.test((await yes || {}).message), "the No wins"); await c.done; await ok("collection_get_entry", { entryId: b.id });
});
step("F · put back where it was, the same record: order, id and every field", async () => {
  const ids = (await ok("goals_add", { items: ["P1", "P2", "P3", "P4"].map((title) => ({ title, kind: "manual", target: 1 })) })).res.items.map((g) => g.id), order = () => K.goals.all().map((g) => g.id), was = order();
  const x = await ok("goals_delete", { ids: [ids[0], ids[2]] }); await undo(x); eq(order(), was, "goals in order");
  const r = (await ok("todo_add_task", { text: "Whole", notes: "All of it", tags: ["x"], recur: "weekly", date: "2027-01-05", time: "09:00", subtasks: ["a"] })).res, rec = clone(K.reminders.get(r.id));
  await undo(await ok("todo_delete_task", { id: r.id })); eq(K.reminders.get(r.id), rec, "the reminder is the same one");
  const e = (await ok("calendar_add_event", { title: "Whole", date: "2027-01-05", time: "09:00", type: "personal", location: "L" })).res, ev = clone(K.store.state.calendar.events.find((y) => y.id === e.id));
  await undo(await ok("calendar_delete_event", { id: e.id })); eq(K.store.state.calendar.events.find((y) => y.id === e.id), ev, "the event is the same one");
  const live = K.reminders.get(r.id), uid = live.uid; live.ext = { p: "todoist", id: "9", list: "1", base: null }; await undo(await ok("todo_delete_task", { id: r.id }));
  assert(!K.reminders.get(r.id).ext && K.reminders.get(r.id).uid !== uid, "one linked to Todoist comes back as a new one to it");
});
step("F · an Undo never takes newer work with it", async () => {
  const b = (await ok("collection_add_entry", { module: "books", title: "Quoted" })).res, q = async () => (await ok("collection_list_quotes", { entryId: b.id })).res.quotes;
  await ok("collection_add_quote", { items: [{ entryId: b.id, text: "One" }, { entryId: b.id, text: "Two" }] });
  const d = await ok("collection_delete_quotes", { entryId: b.id, quoteIds: [(await q())[0].quoteId] }); await ok("collection_add_quote", { entryId: b.id, text: "Newer" }); await undo(d);
  eq((await q()).map((x) => x.text).sort(), ["Newer", "One", "Two"], "the quote added since stays");
  const ref = Object.keys(K.hub.BYREF.compsci)[0], a = await ok("study_edit_append", { subject: "compsci", ref, kind: "notes", blocks: ["First"] }); await ok("study_edit_append", { subject: "compsci", ref, kind: "notes", blocks: ["Second"] });
  assert(/edited since/.test((await undo(a) || {}).message), "refused"); assert(JSON.stringify(K.edits.material("compsci", ref, "notes")).includes("Second"), "the newer edit is still there");
  const n = K.store.state.sessions.length, gold = K.store.state.governor.xp, t = await ok("study_log_exam_result", { subject: "maths", kind: "paper", marks: 40, max: 50 });
  assert(K.store.state.governor.xp > gold && K.store.state.sessions.length === n + 1, "it paid"); await undo(t); eq(K.store.state.governor.xp, gold, "and the pay goes back with it");
});
step("F · bills: a confirmed one is never written over; a skip comes back; a later price is said", async () => {
  const r = (await ok("money_add_rule", { name: "Phone", amount: 10, start: "2026-01-05" })).res;
  const s = await ok("money_skip_bill", { rule: r.id, date: "2026-02-05" }), again = await ok("money_skip_bill", { rule: r.id, date: "2026-02-05" }); assert(again.res.unchanged && !again.undo, "already skipped");
  const c = await ok("money_confirm_bill", { rule: r.id, date: "2026-02-05", amount: 12 }); assert(s.undo, "a skip has an Undo"); await undo(c); eq(K.money.rule(r.id).marks["2026-02-05"].s, "skip", "the skip is back");
  await ok("money_confirm_bill", { rule: r.id, date: "2026-03-05" }); const tx = K.money.rule(r.id).marks["2026-03-05"].tx;
  await no("money_confirm_bill", { rule: r.id, date: "2026-03-05", amount: 99 }, /already confirmed/); await no("money_skip_bill", { rule: r.id, date: "2026-03-05" }, /already confirmed/); await no("money_skip_bill", { rule: r.id, date: "2026-03-05", undo: true }, /delete it to clear it/);
  eq(K.money.rule(r.id).marks["2026-03-05"].tx, tx, "its transaction stands");
  const p = await ok("money_update_rule", { id: r.id, changes: { amount: 15, amountFrom: "2099-01-05" } }); eq(p.res.laterPrices, [{ from: "2099-01-05", amount: 15 }], "the price to come");
  await no("money_update_rule", { id: r.id, changes: { amountFrom: "2099-01-05" } }, /needs the new amount/); await no("money_transactions", { from: "soon" }, /real YYYY-MM-DD/);
});
step("F · a field that cannot apply is an error, never a yes", async () => {
  const leaf = "maths:" + Object.keys(K.hub.BYREF.maths)[0];
  await no("pacing_add_row", { source: "personal", subject: "compsci", title: "X", refs: [leaf] }, /compsci topics only/); await no("todo_add_task", { text: "X", time: "25:00" }, /time/i); await no("todo_add_task", { text: "   " }, /too short|required/);
  await no("goals_add", { title: "X", kind: "manual", target: 1, subject: "latin" }, /subject/i); await no("assignments_add", { title: "X", dueTime: "09:00" }, /due date/); await no("wishlist_update_item", { id: (await ok("wishlist_add_item", { module: "books", title: "Lamp" })).res.id, changes: { linkedEntryId: 987654 } }, /exist in the vault/);
  const t = (await ok("study_log_exam_result", { subject: "maths", kind: "paper", marks: 40, max: 50 })).res; await no("study_update_exam_result", { id: t.id, changes: { marks: 60 } }, /cannot exceed/);
  const ro = (await ok("routine_add", { name: "Win", steps: ["a"], from: "20:00", to: "21:00" })).res; await no("routine_add", { name: "Win", steps: ["a"], from: "20:00", to: "20:00" }, /two different/); await ok("routine_update", { id: ro.id, from: "", to: "" }); eq(K.routines.get(ro.id).window, null, "a window can be cleared");
  const e = (await ok("calendar_add_event", { title: "Timed", date: "2027-01-05", time: "09:00", type: "personal" })).res; await no("calendar_update_event", { id: e.id, changes: { date: "" } }, /needs a date/); assert(!(await ok("calendar_update_event", { id: e.id, changes: { time: "" } })).res.time, "a time can be cleared");
});
step("F · a list says how many there are and where the rest starts; one alone is read whole", async () => {
  const long = "word ".repeat(200).trim(); await ok("todo_add_task", { items: Array.from({ length: 50 }, (_, i) => ({ text: "Bulk " + i, notes: i ? "" : long })).concat() }); await ok("todo_add_task", { items: Array.from({ length: 50 }, (_, i) => ({ text: "Bulk " + (50 + i) })) });
  for (let i = 0; i < 3; i++) await ok("todo_add_task", { items: Array.from({ length: 50 }, (_, k) => ({ text: "Bulk more " + i + "-" + k })) });
  const p = (await ok("reminders_list", { search: "Bulk" })).res; eq([p.total, p.reminders.length, p.nextOffset], [250, 200, 200], "the first page"); const q = (await ok("reminders_list", { search: "Bulk", offset: 200 })).res; eq([q.reminders.length, q.nextOffset], [50, undefined], "the rest");
  assert(new Set(p.reminders.concat(q.reminders).map((r) => r.id)).size === 250, "none twice"); const cut = p.reminders.concat(q.reminders).find((r) => r.cut); assert(cut && /999 characters/.test(cut.cut.notes), "says it was cut");
  eq((await ok("reminders_list", { search: "Bulk 0" })).res.reminders[0].notes.length, 999, "whole when it is the only one"); await ok("todo_delete_task", { search: "Bulk" });
});
step("F · files: a shared one only leaves the topic; a delete names the files that go with it", async () => {
  const W = app.window, ref = Object.keys(K.hub.BYREF.maths)[0], add = (n, link) => new Promise((r, j) => K.files.add([new W.File(["%PDF " + n], n, { type: "application/pdf" })], { link }, (e, res) => (e ? j(e) : r(res))));
  const as = (await ok("assignments_add", { title: "With a file" })).res, topic = { kind: "topic", id: "maths:" + ref }, find = (n) => K.files.all().find((f) => f.name === n);
  await add("Shared.pdf", topic); await add("Alone.pdf", topic); await add("Mine.pdf", { kind: "assignment", id: String(as.id) }); await new Promise((r) => K.files.refresh(r));
  await new Promise((r) => K.attach.addLink(find("Shared.pdf").fileId, { kind: "assignment", id: String(as.id) }, r)); await new Promise((r) => K.files.refresh(r));
  eq((await ok("attachments_list", { ref })).res.total, 2, "found by its topic alone");
  const ev = await ask("assignments_delete", { id: as.id }); assert(/its file “Mine\.pdf”/.test(ev.card.target), "names what goes: " + JSON.stringify(ev.card.target)); await new Promise((r) => O.reject(ev.card.confirmationId, r)); await ev.done;
  const gone = (await ok("attachments_delete", { subject: "maths", ref })).res; eq([gone.deleted, gone.kept.map((x) => x.title)], [1, ["Shared.pdf (linked in 2 places)"]], "says which one was kept"); await new Promise((r) => K.files.refresh(r)); eq([!!find("Shared.pdf"), !!find("Alone.pdf")], [true, false], "the shared one is kept"); eq((await ok("attachments_list", { ref })).res.total, 0, "and off the topic");
});
step("F · results, IT units and the feed: an Undo puts back what went with them", async () => {
  const add = async (n) => (await ok("study_log_exam_result", { subject: "maths", kind: "paper", paper: n, marks: 4, max: 5 })).res.id, a = await add("R1"); await add("R2"); const t = K.store.state.tracker.entries.find((x) => x.id === a), was = K.store.state.tracker.entries.map((x) => x.id);
  t.questions = [{ q: "3", redo: true }]; K.store.state.srs["x:" + t.uid + ":3"] = { due: "2027-02-01", reps: 4 }; const del = await ok("study_delete_exam_result", { id: a }); assert(!K.store.state.srs["x:" + t.uid + ":3"], "its redo card goes"); await undo(del);
  eq([K.store.state.tracker.entries.map((x) => x.id), K.store.state.srs["x:" + t.uid + ":3"].reps], [was, 4], "in its place, with its schedule");
  const exams = K.exams.all().length, it = await ok("it_units_set", { unit: "F201", status: "sitting", series: "January 2027", date: "2027-01-12" }); eq([it.res.series, it.res.date], ["January 2027", "2027-01-12"], "said back"); await undo(it); eq(K.exams.all().length, exams, "no exam left behind");
});
step("F · a list with nothing in it is an empty list, never a missing one", async () => {
  const none = "zzqqx", bad = [];
  for (const [t, a, k] of [["money_transactions", { search: none }, "transactions"], ["reminders_list", { search: none }, "reminders"], ["calendar_list_events", { search: none }, "events"], ["assignments_list", { search: none }, "assignments"], ["pacing_list_rows", { search: none }, "rows"], ["wishlist_list", { search: none }, "items"], ["goals_list", { search: none }, "goals"], ["collection_list_quotes", { search: none }, "quotes"], ["study_list_exam_results", { assessmentId: none }, "results"], ["errorlog_list", { subject: "it", offset: 9999 }, "items"], ["attachments_list", { ref: none }, "attachments"], ["exams_overview", { tier: "retrieval_test", past: true }, "past"]]) {
    const x = await ex(t, a); if (x.err || !Array.isArray(x.res[k]) || x.res[k].length) bad.push(t + ": " + (x.err ? x.err.message : JSON.stringify(x.res).slice(0, 120)));
  }
  assert(!bad.length, bad.join("\n         "));
});
step("F · part of a list was so already: the Undo is for the rest", async () => {
  const w = (await ok("wishlist_add_item", { items: [{ module: "books", title: "W1" }, { module: "books", title: "W2" }] })).res.items.map((i) => i.id); await ok("wishlist_set_status", { id: w[0], status: "waitingForRelease" });
  const x = await ok("wishlist_set_status", { ids: w, status: "waitingForRelease" }); assert(x.undo, "there is one"); await undo(x); eq(w.map((i) => K.wishlist.get(i).status), ["waitingForRelease", "wantToBuy"], "only what it changed");
});

(async () => {
  let failed = 0;
  for (const [n, f] of steps) { try { await f(); console.log("  ok  " + n); } catch (e) { failed++; console.log("  FAIL " + n + "\n       " + e.message + (process.env.V ? "\n" + e.stack : "")); } }
  console.log(failed ? "SMOKE282 FAILED — " + failed + " step(s)" : "SMOKE282 PASSED — " + steps.length + " steps");
  process.exit(failed ? 1 : 0);
})();

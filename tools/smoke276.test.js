/* Kurenai OS — smoke276.test.js
   Settings › Connections: "Needs a look" (invariants 157–160, data-integrity#2).

     A · NOTHING TO SHOW, NOTHING SHOWN. A provider in step, or not connected, has no such block.
     B · A REFUSED CHANGE (Todoist) is listed by its title, with Todoist's reason and a way to the
         record. "Try again" clears the mark and sends it once in one cycle, as no change of the
         user's own (no second cycle); refused again it says so and stays; changed since, it is not
         listed; a refused deletion is listed too and can be sent again before its day is up.
     C · GOOGLE. A 400 or 403 on an event or a task is counted, named and listed; a limit, a
         timeout and Google's own trouble are not. Only ids are kept with the last cycle, no title.
     D · DUPLICATES LEFT UNJOINED are listed with "Join duplicates", which asks first, runs the one
         checkpointed fold and says what came of it: with no verified backup nothing changes.
     E · FIVE, THEN "SHOW ALL", which holds through a redraw.
     F · THE PAGE ONLY READS: drawing it writes no state, sends nothing and logs no title.

   Fakes only: no real service is reached.
   Run: node tools/smoke276.test.js   (needs jsdom, fake-indexeddb) */
"use strict";
const { boot } = require("./lib/app-harness");
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const answer = (status, json) => Promise.resolve({ ok: status < 300, status, text: () => Promise.resolve(json === undefined ? "" : JSON.stringify(json)) });

/* Todoist, as little of it as this needs: `no[title or id]` is what it answers a command with */
function todoist() {
  const st = { seq: 0, items: {}, cmds: [], reads: 0, no: {} };
  st.fetch = (url, init) => {
    const f = new URLSearchParams(init.body);
    if (!f.get("commands")) { st.reads++; return answer(200, { items: Object.values(st.items), projects: [{ id: "P1", name: "School" }], full_sync: f.get("sync_token") === "*", sync_token: "t" + st.seq }); }
    const out = { sync_status: {}, temp_id_mapping: {} };
    JSON.parse(f.get("commands")).forEach((c) => {
      st.cmds.push(c);
      const no = st.no[c.args.id] || st.no[c.args.content];
      if (no) { out.sync_status[c.uuid] = no; return; }
      if (c.type === "item_add") { const id = "T" + (++st.seq); out.temp_id_mapping[c.temp_id] = id; st.items[id] = { id, content: c.args.content, project_id: "P1", parent_id: null, labels: [], priority: 1, checked: false }; }
      if (c.type === "item_update") Object.assign(st.items[c.args.id], c.args);
      if (c.type === "item_delete") delete st.items[c.args.id];
      out.sync_status[c.uuid] = "ok";
    });
    return answer(200, out);
  };
  return st;
}
/* Google Calendar and Tasks: writes answer with `st.write` (a status and a body) when it is set */
function google() {
  const st = { writes: [], write: null, seq: 0 };
  st.fetch = (url, init) => {
    const m = (init && init.method) || "GET", body = init && init.body ? JSON.parse(init.body) : {};
    if (m === "GET") return answer(200, { items: [], nextSyncToken: "s1" });
    st.writes.push([m, url, body]);
    if (st.write) return answer(st.write[0], st.write[1]);
    return answer(200, Object.assign({}, body, { id: body.id || "g" + (++st.seq), etag: "e" + (++st.seq) }));
  };
  return st;
}
async function device() {
  const app = await boot({ clock: "2026-12-26T10:00:00", seed: 276 }), K = app.KOS, X = K.ext;
  K.cloud.signedIn = () => true; K.cloud.userId = () => "u1";
  const td = todoist(), g = google(), plain = app.window.fetch;
  app.window.fetch = (url, init) => {
    const s = String(url);
    if (s.startsWith("https://api.todoist.com/")) return td.fetch(s, init);
    if (s.startsWith("https://www.googleapis.com/") || s.startsWith("https://tasks.googleapis.com/")) return g.fetch(s, init);
    return plain(url, init);
  };
  X._setEdge((b) => Promise.resolve(b.action === "token" ? { token: "FAKE", expires_at: new app.window.Date(app.window.Date.now() + 3600e3).toISOString() } : { ok: true }));
  X._setCloud(() => Promise.resolve());
  const d = { app, K, X, td, g, D: app.document };
  d.q = (h, r) => (r || d.D).querySelector(`[data-ui~='${h}']`);
  d.qa = (h, r) => Array.from((r || d.D).querySelectorAll(`[data-ui~='${h}']`));
  d.settle = async () => { for (let i = 0; i < 6; i++) { await app.settle(); await wait(4); } };
  d.page = async () => { K.show("home"); await d.settle(); K.show("connections"); await d.settle(); };
  d.toast = () => { const t = d.D.getElementById("toast"); return t ? t.textContent : ""; };
  d.list = K.reminders.addList("School");
  X.S().todoist.on = true;
  K.extTasks.link(d.list.id, "todoist", { id: "P1", name: "School" });
  d.sync = async (p) => { const r = await X.syncProvider(p || "todoist", "test"); await d.settle(); return r; };
  d.titles = (p) => d.qa("cx.refused", d.q("cx." + p + "-look")).flatMap((u) => Array.from(u.children)).map((li) => li.querySelector(".k-cx-look-name").textContent);
  if (app.errors.length) throw new Error("boot: " + app.errors[0]);
  return d;
}

step("A · a provider in step, or not connected, has no block", async () => {
  const d = await device();
  d.K.reminders.add({ title: "Fine", listId: d.list.id });
  const r = await d.sync(); assert(r.ok, "synced");
  await d.page();
  assert(d.q("cx.todoist-look").hidden && !d.q("cx.todoist-look").children.length, "Todoist, in step: nothing");
  assert(!d.q("cx.google-look"), "Google, not connected: nothing");
});

step("B · a refused change is named with its reason, opens its reminder, and goes again on Try again", async () => {
  const d = await device(), { K, X, td } = d;
  const r0 = K.reminders.add({ title: "Past paper 2", listId: d.list.id });
  td.no["Past paper 2"] = { error: "Maximum number of tasks reached", http_code: 403 };
  await d.sync(); await d.page();
  const box = d.q("cx.todoist-look");
  assert(!box.hidden, "shown"); eq(d.titles("todoist"), ["Past paper 2"], "by its title");
  eq(d.q("cx.refused-why", box).textContent, "Todoist said: “Maximum number of tasks reached”.", "with the reason");
  /* still refused: one command, one cycle, and it says so */
  td.cmds.length = 0; let notes = 0;
  const real = X.syncAll; X.syncAll = (...a) => { notes++; return real(...a); };
  d.q("cx.refused-retry", box).click(); await d.settle();
  eq(td.cmds.map((c) => c.type), ["item_add"], "sent again, once");
  eq(d.titles("todoist"), ["Past paper 2"], "refused again: it stays"); assert(/Refused again/.test(d.toast()), "and is said: " + d.toast());
  /* unchanged, a plain cycle does not send it */
  td.cmds.length = 0; await d.sync(); eq(td.cmds.length, 0, "the mark is back: a plain sync sends nothing");
  /* taken this time */
  delete td.no["Past paper 2"]; await d.page();
  d.q("cx.refused-retry").click(); await d.settle();
  assert(K.reminders.get(r0.id).ext.id && !K.reminders.get(r0.id).ext.refused, "linked, and the mark gone");
  assert(d.q("cx.todoist-look").hidden, "nothing left to look at"); assert(/Sent/.test(d.toast()), "said: " + d.toast());
  assert(d.D.activeElement === d.q("cx.todoist-sync"), "the keyboard is still on Todoist's card: " + d.D.activeElement.outerHTML.slice(0, 200));
  /* an update refused, opened, then edited: no longer listed, since the next sync sends it */
  const tid = K.reminders.get(r0.id).ext.id;
  td.no[tid] = "Invalid label name"; K.reminders.update(r0.id, { tags: ["bad label"] });
  await d.sync(); await d.page(); eq(d.titles("todoist"), ["Past paper 2"], "listed");
  const seen = []; const show = K.show; K.show = (v, a) => { seen.push([v, a]); };
  d.q("cx.refused-open").click(); K.show = show;
  eq(seen, [["reminders", { id: r0.id, section: "all" }]], "its title opens the reminder");
  K.reminders.update(r0.id, { tags: ["cs"] }); await d.page();
  assert(d.q("cx.todoist-look").hidden, "changed since: not listed");
  /* a refused deletion */
  delete td.no[tid]; await d.sync();
  td.no[tid] = { error: "Try later" }; K.reminders.remove(r0.id); await d.sync(); await d.page();
  eq(d.titles("todoist"), ["Delete “Past paper 2”"], "the deletion, by the title Todoist's copy has");
  assert(!d.q("cx.refused-open"), "with nothing to open");
  td.cmds.length = 0; delete td.no[tid]; d.q("cx.refused-retry").click(); await d.settle();
  eq([td.cmds.map((c) => c.type), Object.keys(X.S().deletes)], [["item_delete"], []], "sent before its day was up, and done");
  await wait(20); eq(notes, 0, "no cycle but the ones asked for"); X.syncAll = real;
  eq(d.app.errors, [], "no errors");
});

step("B · clearing the mark is the page's work, never a change sent back", async () => {
  const d = await device(), { K, X, td } = d;
  const r0 = K.reminders.add({ title: "Quiet", listId: d.list.id });
  td.no.Quiet = "No"; await d.sync();
  let noted = [], up = K.reminders.update;
  K.reminders.update = function (id, p) { noted.push(X.isInbound()); return up.call(K.reminders, id, p); };
  K.extTasks.retry("todoist", { kind: "reminder", uid: K.reminders.get(r0.id).uid });
  K.reminders.update = up;
  eq(noted, [true], "written inside inbound");
  eq(K.reminders.get(r0.id).ext, { p: "todoist", list: "P1" }, "only the refusal is gone");
});

step("C · Google: a no to an event or a task is named; a limit or Google's own trouble is not", async () => {
  const d = await device(), { K, X, g } = d, G = X.S().google;
  G.on = true; G.cal = true; G.tasks = true; G.export.on = false;
  K.store.state.calendar.events.slice().forEach((e) => K.calendar.deleteEvent(e.id));      // the sample's own
  const ev = K.calendar.addEvent({ title: "Mock exam", date: "2027-01-08", type: "personal" });
  const gl = K.reminders.addList("Errands"); K.extTasks.link(gl.id, "gtasks", { id: "L1", name: "My Tasks" });
  const r1 = K.reminders.add({ title: "Post the form", listId: gl.id });
  for (const [st, body] of [[503, {}], [429, {}], [403, { error: { errors: [{ reason: "rateLimitExceeded" }], message: "Rate Limit Exceeded" } }]]) {
    g.write = [st, body]; const r = await d.sync("google");
    eq([r.counts.calendar.refused, r.counts.tasks.refused], [undefined, undefined], st + " is not a refusal");
  }
  g.write = [400, { error: { message: "Invalid start time." } }];
  await d.sync("google"); await d.page();
  eq(d.titles("google").sort(), ["Mock exam", "Post the form"], "both listed");
  const why = d.qa("cx.refused-why", d.q("cx.google-look")).map((x) => x.textContent).sort();
  eq(why, ["Google Calendar said: “Invalid start time”.", "Google Tasks said: “Invalid start time”."], "each with its service and reason");
  assert(/2 changes refused/.test(d.q("cx.google-status").textContent), "and counted: " + d.q("cx.google-status").textContent);
  const kept = JSON.stringify(await X.status("google"));
  assert(!/Mock exam|Post the form/.test(kept), "the last cycle keeps ids, never a title: " + kept);
  let opened = null; const show = K.show, det = K.calendar.eventDetail; K.show = () => {}; K.calendar.eventDetail = (e) => { opened = e.id; };
  d.qa("cx.refused-open", d.q("cx.google-look")).find((b) => b.textContent === "Mock exam").click(); K.show = show; K.calendar.eventDetail = det;
  eq(opened, ev.id, "an event opens as the event");
  /* a merge gave its id to another reminder (33a): the same one is still named, opened and not mixed up */
  const uid = r1.uid || K.reminders.get(r1.id).uid, rec = K.reminders.get(r1.id), other = K.reminders.add({ title: "Buy milk", listId: null }), was = [rec.id, other.id];
  K.reminders.get(was[1]).id = was[0]; rec.id = was[1]; await d.page();
  eq(d.titles("google").sort(), ["Mock exam", "Post the form"], "still the one that was refused");
  let went = null; K.show = (v, a) => { went = [v, a && a.id]; }; d.qa("cx.refused-open", d.q("cx.google-look")).find((b) => b.textContent === "Post the form").click(); K.show = show;
  eq(went, ["reminders", K.reminders.all().find((r) => r.uid === uid).id], "and the one that opens");
  K.reminders.all().filter((r) => r.title === "Buy milk").forEach((r) => { r.id = was[1]; }); rec.id = was[0];
  /* Google busy or away at the press: never said to be sent */
  for (const no of [[503, {}], [429, {}], [412, {}]]) {
    g.write = [400, { error: { message: "Invalid start time." } }]; await d.sync("google"); await d.page();
    g.write = no; d.D.getElementById("toast").textContent = ""; d.q("cx.refused-retry", d.q("cx.google-look")).click(); await d.settle();
    assert(!/Sent/.test(d.toast()) && /didn't take it this time/.test(d.toast()), no[0] + " at the press: " + d.toast());
  }
  g.write = [400, { error: { message: "Invalid start time." } }]; await d.sync("google"); await d.page();
  g.write = null; d.q("cx.refused-retry", d.q("cx.google-look")).click(); await d.settle(); assert(/Sent/.test(d.toast()), "taken, and said: " + d.toast());
  assert(d.q("cx.google-look").hidden, "taken: nothing left");
  assert(K.reminders.get(r1.id).ext.id && K.store.state.calendar.events.find((e) => e.id === ev.id).ext.g.id, "both linked");
  g.write = [403, { error: { errors: [{ reason: "forbiddenForNonOrganizer" }] } }];
  K.calendar.updateEvent(ev.id, { title: "Mock exam 2" }); await d.sync("google"); await d.page();
  eq(d.q("cx.refused-why").textContent, "Google Calendar: this Google account isn't allowed to change it.", "a 403 in plain words");
});

step("D · duplicates left unjoined are listed, and Join duplicates runs the checkpointed fold after asking", async () => {
  const d = await device(), { K, X } = d;
  d.td.items.T60 = { id: "T60", content: "Twice", project_id: "P1", parent_id: null, labels: [], priority: 1, checked: false };
  X.inbound(() => ["b", "a"].forEach((c) => K.reminders.add({ title: "Twice", listId: d.list.id, uid: c.repeat(32), notes: "note " + c, ext: { p: "todoist", id: "T60", list: "P1", base: null } })));
  const twice = () => K.reminders.all().filter((r) => r.title === "Twice"), real = K.backup.withCheckpoint, labels = [];
  K.backup.withCheckpoint = (l) => { labels.push(l); return Promise.resolve({ ok: false, reason: "no room" }); };
  await d.sync(); await d.page();
  eq(twice().length, 2, "the cycle left them"); assert(/1 duplicate left as they are/.test(d.q("cx.todoist-status").textContent), "the status says so: " + d.q("cx.todoist-status").textContent);
  assert(/Twice/.test(d.q("cx.twins").textContent) && /2 copies/.test(d.q("cx.twins").textContent), "which one: " + d.q("cx.twins").textContent);
  const press = async (yes) => {
    d.q("cx.twins-join").click(); await d.settle();
    const c = d.q("ui.confirm"); assert(c, "it asks first");
    assert(/backup is taken first/.test(c.textContent) && /kept/.test(c.textContent) && /Nothing is deleted in Todoist/.test(c.textContent), "says what is kept and that a backup is taken: " + c.textContent);
    Array.from(c.querySelectorAll("button")).find((b) => (yes ? /^Join duplicates$/ : /^Cancel$/).test(b.textContent.trim())).click(); await d.settle();
  };
  labels.length = 0; await press(false); eq([labels.length, twice().length], [0, 2], "Cancel does nothing");
  await press(true); eq([labels.length, twice().length], [1, 2], "no verified backup: nothing changed");
  assert(/No backup could be verified/.test(d.toast()), "and it says so: " + d.toast()); assert(d.q("cx.twins-join"), "still offered");
  /* joined elsewhere (another tab, a cycle) while the question was open */
  const fold = K.extTasks.foldTwins; K.extTasks.foldTwins = () => Promise.resolve(0); await press(true); K.extTasks.foldTwins = fold;
  assert(/already joined/.test(d.toast()), "nothing left to join is not a failed backup: " + d.toast());
  K.backup.withCheckpoint = (l, fn) => { labels.push(l); return real.call(K.backup, l, fn); };
  const reads = d.td.reads;
  await press(true); for (let i = 0; i < 40 && twice().length > 1; i++) await wait(50); await d.settle();
  eq(twice().map((r) => r.uid), ["a".repeat(32)], "one left, the smaller uid, as the automatic join keeps");
  assert(/note a/.test(twice()[0].notes) && /note b/.test(twice()[0].notes), "both notes kept");
  assert(/1 duplicate joined/.test(d.toast()), "said: " + d.toast());
  assert(d.q("cx.todoist-look").hidden && !/left as they are/.test(d.q("cx.todoist-status").textContent), "gone from the card and the status");
  eq(d.td.reads, reads, "Todoist was not asked");
  assert((await K.backup.list()).some((b) => /Before joining 1 duplicate/.test(b.label)), "a checkpoint was kept");
});

step("E, F · five, then all; and drawing the page writes, sends and logs nothing", async () => {
  const d = await device(), { K, X, td } = d;
  for (let i = 1; i <= 7; i++) { K.reminders.add({ title: "Secret " + i, listId: d.list.id }); td.no["Secret " + i] = "No"; }
  await d.sync(); K.show("home"); await d.settle();
  const logs = [], W = d.app.window; ["log", "info", "warn", "error", "debug"].forEach((k) => { const o = W.console[k]; W.console[k] = (...a) => { logs.push(a.join(" ")); return o && o.apply(W.console, a); }; });
  const domain = () => JSON.stringify(["reminders", "calendar", "ext", "sessions", "governor"].map((k) => K.store.state[k]));
  const before = domain(), cmds = td.cmds.length, reads = td.reads;
  K.show("connections"); await d.settle(); K.rerender(); await d.settle();
  eq(domain(), before, "the state is as it was"); eq([td.cmds.length, td.reads], [cmds, reads], "nothing was sent");
  assert(!logs.some((l) => /Secret/.test(l)), "no title in the console");
  await d.page(); eq(d.titles("todoist").length, 5, "five at first");
  const all = d.q("cx.refused-all"); eq(all.textContent, "Show all 7", "and a way to the rest"); all.click(); await d.settle();
  eq(d.titles("todoist").length, 7, "all of them"); assert(!d.q("cx.refused-all"), "the button is gone");
  K.rerender(); await d.settle(); eq(d.titles("todoist").length, 7, "still all of them after a redraw");
  eq(d.app.errors, [], "no errors");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + (e && e.stack || e)); }
  }
  console.log(failed ? `\n${failed} of ${steps.length} step(s) failed` : `\nsmoke276: all ${steps.length} steps passed`);
  process.exit(failed ? 1 : 0);
})();

/* Kurenai OS — smoke273.test.js
   Your picture picks follow you (invariant 30a; js/core/visualpicks.js): the
   vault heroes, the season scenery and your own art-slot pictures, between two
   fake devices on one fake cloud.

     A · THE WHITELIST. Eleven kinds of key and no other: a token's key, an
         unknown slot or another key's file is refused on the way up and down,
         and no token is in what a push sends.
     B · THE MERGE. One key at a time, the later choice whole; a tie falls the
         same way on both sides; a removal is a choice like any other.
     C · A CHOICE TRAVELS. A hero with an upload and a crop, a web picture for
         a season and a Home picture reach the other device: the title by its
         syncId (another row id there), the bytes the same, no picture in the
         state. Nothing is written back, and the same choice again writes nothing.
     D · A CROP CHANGED THERE comes back; A REMOVAL TRAVELS, and the file nothing
         names any more goes.
     E · NOT HERE YET. A picture whose binary, or a hero whose title, has not
         arrived draws the default, leaves the reference and is taken later.
     F · THE FIRST RUN. Picks from before are recorded only after a good cycle;
         where the account has one, it is shown and this device's own picture is
         kept, comes back when asked for and then travels.
     G · A CHOICE MADE ON PURPOSE beats a pick recorded from before, whichever
         device syncs last; a picture it replaces is kept.
     H · THE FILES. In no list, count or search; a sweep leaves a named one; one
         another device removed is put back from the copy here; one a topic links
         to stays.
     I · THE FILE STORE REFUSES: shown here, no picture in the state, recorded at
         the next pass.
     J · THE UNLOCK gates a new upload only: a picture that arrives is shown.
     K · SIGNED OUT nothing from before is touched, and a new choice is complete.
     L · A TITLE FOLDED into another takes its hero with it.
     M · THE REDRAW. Only the page that draws the picture, named as `art`; the
         vault page holds it behind its chip.
     N · A FULL BACKUP takes all of it there and back.
     O · THE MENUS offer the earlier picture only where one is kept.
     P · A DOWNLOAD THAT FAILED once is tried at the next cycle, though that one
         brings nothing new; once in step a quiet cycle reads nothing.

   Run: node tools/smoke273.test.js   (needs jsdom, fake-indexeddb) */
"use strict";
const { boot } = require("./lib/app-harness");
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + String(JSON.stringify(a)).slice(0, 500) + ", want " + String(JSON.stringify(b)).slice(0, 500)); }

const b64 = (bytes) => Buffer.from(bytes).toString("base64");
const img = (n, mime) => "data:" + (mime || "image/jpeg") + ";base64," + b64([255, 216, 255, n, 1, 2, 3, n]);
const apps = [];
async function settleAll() { for (const a of apps) await a.settle(); }
async function wait(promise) {
  let done = false, val, err;
  promise.then((v) => { done = true; val = v; }, (e) => { done = true; err = e; });
  for (let i = 0; i < 1500 && !done; i++) await settleAll();
  if (!done) throw new Error("a promise never settled");
  if (err) throw err;
  return val;
}
const cb = (fn) => wait(new Promise((res, rej) => fn((e, v) => (e ? rej(e) : res(v)))));

/* ---- the fake cloud (smoke17's boundary), with a bucket ---- */
function server() {
  const sv = { clock: Date.parse("2026-09-24T09:00:00Z"), state: null, media: new Map(), files: new Map(), storage: new Map(), pushes: 0, bucketDown: false };
  sv.stamp = () => new Date(sv.clock += 1000).toISOString();
  return sv;
}
function api(sv) {
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const since = (map, iso) => [...map.values()].filter((r) => !iso || Date.parse(r.updated_at) > Date.parse(iso)).sort((a, b) => Date.parse(a.updated_at) - Date.parse(b.updated_at));
  return {
    fetchState: (c) => c(null, sv.state ? clone(sv.state) : null),
    upsertState: (json, expected, c) => {
      if (expected !== null && expected !== undefined) {
        const cur = sv.state ? (sv.state.state_json.__seq || 0) : 0;
        if (expected === 0 ? !!sv.state : cur !== expected) { c(null, null); return; }
      }
      sv.pushes++;
      sv.state = { state_json: clone(json), updated_at: sv.stamp() };
      c(null, { updated_at: sv.state.updated_at });
    },
    fetchMediaSince: (iso, o, c) => c(null, since(sv.media, iso).slice(o, o + 500).map(clone)),
    upsertMedia: (rows, c) => c(null, rows.map((r) => { const rec = Object.assign(clone(r), { updated_at: sv.stamp() }); sv.media.set(r.entry_id, rec); return { entry_id: r.entry_id, updated_at: rec.updated_at }; })),
    countMedia: (c) => c(null, [...sv.media.values()].filter((r) => !r.deleted).length),
    listMediaIds: (o, c) => c(null, [...sv.media.values()].filter((r) => !r.deleted).slice(o, o + 1000).map((r) => ({ entry_id: r.entry_id }))),
    fetchFilesSince: (iso, o, c) => c(null, since(sv.files, iso).slice(o, o + 500).map(clone)),
    upsertFiles: (rows, c) => c(null, rows.map((r) => { const was = sv.files.get(r.file_id); const rec = Object.assign({ binary_uploaded: !!(was && was.binary_uploaded && !r.deleted) }, clone(r), { updated_at: sv.stamp() }); sv.files.set(r.file_id, rec); return { file_id: r.file_id, updated_at: rec.updated_at }; })),
    listFileIds: (o, c) => c(null, [...sv.files.values()].filter((r) => !r.deleted).map((r) => ({ file_id: r.file_id }))),
    markUploaded: (id, c) => { const r = sv.files.get(id); r.binary_uploaded = true; r.updated_at = sv.stamp(); c(null, [{ updated_at: r.updated_at }]); },
    uploadBinary: (p, blob, mime, c) => { if (sv.bucketDown) { c(new Error("no")); return; } sv.storage.set(p, blob); c(null, {}); },
    downloadBinary: (p, c) => (!sv.linkDown && sv.storage.has(p) ? c(null, sv.storage.get(p)) : c(new Error("object not found"))),
    removeBinary: (paths, c) => { paths.forEach((p) => sv.storage.delete(p)); c(null); }
  };
}
let seedN = 100;
/* a device. filler: rows of its own first, so its row ids are not another device's */
async function device(sv, filler) {
  const app = await boot({ seed: seedN++ });
  apps.push(app);
  const JBlob = app.window.Blob;
  app.window.Blob = Blob;       /* one whose bytes survive fake-indexeddb, as a browser's do */
  const K = app.KOS, d = { app, K, V: K.visualPicks, JBlob };
  K.show("help"); await app.settle();
  for (let i = 0; i < (filler || 0); i++) await cb((c) => K.mediadb.add({ module: "vn", title: "Filler " + filler + "-" + i, status: "planned" }, c));
  d.get = (k) => cb((c) => K.mediadb.getKV(k, c));
  d.put = (k, v) => cb((c) => K.mediadb.setKV(k, v, c));
  d.choose = async (k, v) => { await cb((c) => K.visualPicks.set(k, v, c)); await wait(K.visualPicks.idle()); };
  d.rec = (k) => (K.store.state.visuals || {})[k];
  d.files = async () => (await cb((c) => K.attach.listMeta(c))).filter((m) => /^profile:visual:/.test(m.origin || ""));
  d.signIn = (cloud) => K.cloudsync._config({ api: api(cloud || sv), session: { userId: "u1", email: "a@test" }, quiet: true, pushDebounce: 6e8, minPullGap: 0, bootDelay: 0 });
  d.up = async () => { K.cloudsync.autoUpload(); for (let i = 0; i < 12; i++) await app.settle(); };
  d.sync = async () => {
    await cb((c) => K.cloudsync.syncNow(c));
    for (let i = 0; i < 6; i++) await app.settle();
    await wait(K.visualPicks.idle());
  };
  /* all of it: what a pass recorded goes up too, then the pictures */
  d.full = async () => { await d.sync(); await d.sync(); await d.up(); };
  if (sv) d.signIn();
  return d;
}
const noPictures = (doc, m) => assert(JSON.stringify(doc).indexOf("data:image") === -1, m + ": a picture is in the state document");
const add = (d, e) => cb((c) => d.K.mediadb.add(e, c));

step("A · the whitelist, both ways", async () => {
  const sv = server(), a = await device(sv), V = a.V;
  eq(V.keys(), ["hero.anime", "hero.books", "hero.vn", "hero.game", "hero.season.WINTER", "hero.season.SPRING", "hero.season.SUMMER", "hero.season.FALL",
    "art.own.home", "art.own.focus", "art.own.shrine", "art.own.banner"], "the keys");
  await a.put("anilist.token", "SECRET-A"); await a.put("vndb.token", "SECRET-V");
  for (const k of ["anilist.token", "vndb.token", "github.token", "hero.manga", "art.own.nope", "hero.season.MONSOON", "__proto__", "kept.hero.anime"]) {
    let err = null;
    await new Promise((r) => V.set(k, { src: img(1), source: img(1), banner: img(1), entryId: 1 }, (e) => { err = e; r(); }));
    assert(err, k + " is refused");
    assert(!Object.prototype.hasOwnProperty.call(a.K.store.state.visuals || {}, k), k + " is not in the state");
  }
  a.K.reminders.add({ title: "Real data" });
  await a.full();
  const sent = JSON.stringify(sv.state) + JSON.stringify([...sv.files.values()]);
  assert(!/SECRET|token/i.test(JSON.stringify(sv.state.state_json.visuals || {})) && !/SECRET/.test(sent), "no token is sent");
  /* the way down: a document that names them, and a picture that is here but is another key's */
  await wait(a.K.profilePics.writeVerified("avatar", img(9), { fileId: "profile-avatar-abc" }));
  sv.state.state_json.visuals = { "anilist.token": { updatedAt: 9e15, url: "https://x/a.jpg" }, "vndb.token": { updatedAt: 9e15, off: true }, "cloudsync.meta.u1": { updatedAt: 9e15, off: true },
    "hero.season.WINTER": { updatedAt: 9e15, file: "profile-avatar-abc" }, "hero.season.SPRING": { updatedAt: 9e15, url: "javascript:alert(1)" },
    "hero.season.FALL": { updatedAt: "soon", url: "https://x/a.jpg" }, "art.own.home": { updatedAt: 9e15, file: "profile-visual-hero-anime-abc" } };
  sv.state.state_json.__seq++; sv.state.updated_at = sv.stamp();
  await a.sync();
  eq([await a.get("anilist.token"), await a.get("vndb.token")], ["SECRET-A", "SECRET-V"], "the tokens are untouched");
  for (const k of ["hero.season.WINTER", "hero.season.SPRING", "hero.season.FALL", "art.own.home"]) eq(await a.get(k), null, k + ": a record that is not one of ours writes nothing");
});

step("B · the merge: the later choice whole, a tie the same on both sides", () => {
  const M = (b, l, r) => apps[0].KOS.cloudmerge.merge(b, l, r).doc.visuals;
  const k = "hero.season.WINTER", o = { updatedAt: 5, file: "f0", crop: { x: 1, y: 1, zoom: 1 } };
  const l = { updatedAt: 9, file: "f1", crop: { x: 2, y: 2, zoom: 2 } }, r = { updatedAt: 7, url: "https://x/y.jpg", title: "t" };
  const doc = (v) => ({ progress: {}, visuals: v });
  for (const base of [doc({ [k]: o }), null]) {
    eq(M(base, doc({ [k]: l }), doc({ [k]: r })), { [k]: l }, "the later, whole (local)");
    eq(M(base, doc({ [k]: r }), doc({ [k]: l })), { [k]: l }, "the later, whole (remote)");
    eq(M(base, doc({ [k]: { updatedAt: 10, off: true } }), doc({ [k]: l })), { [k]: { updatedAt: 10, off: true } }, "a later removal stands");
    eq(M(base, doc({ [k]: { updatedAt: 6, off: true } }), doc({ [k]: l })), { [k]: l }, "an earlier one does not");
    const t1 = { updatedAt: 1, file: "a" }, t2 = { updatedAt: 1, file: "b" };
    eq(M(base, doc({ [k]: t1 }), doc({ [k]: t2 })), M(base, doc({ [k]: t2 }), doc({ [k]: t1 })), "a tie falls the same way");
    eq(M(base, doc({ [k]: { updatedAt: 1, file: "a", url: "b" } }), doc({ [k]: { url: "b", updatedAt: 1, file: "b" } }))[k].file, "b", "whatever order the fields are in");
  }
  eq(M(doc({}), doc({ "hero.vn": l }), doc({ "hero.anime": r })), { "hero.vn": l, "hero.anime": r }, "different keys both stay");
});

let sv1, A, B, FRIEREN;
step("C · a choice made on one device shows on the other, and nothing is written back", async () => {
  sv1 = server(); A = await device(sv1); B = await device(sv1, 3);
  const e = await add(A, { module: "anime", title: "Frieren", status: "inProgress", coverUrl: "https://x/c.jpg" });
  FRIEREN = e.syncId;
  await A.choose("hero.anime", { entryId: e.id, banner: img(1), crop: { x: 20, y: 30, zoom: 1.5 } });
  await A.choose("hero.season.WINTER", { source: "https://x/winter.jpg", crop: { x: 40, y: 60, zoom: 1.2 } });
  await cb((c) => A.K.art.setOwn("home", { src: img(2, "image/png"), crop: { x: 10, y: 90, zoom: 2 } }, () => c(null)));
  await wait(A.V.idle());
  A.K.art.setCfg("home", { mode: "own" });
  const ra = A.rec("hero.anime");
  eq([ra.title, ra.crop, /^profile-visual-hero-anime-/.test(ra.file), "entryId" in ra], [FRIEREN, { x: 20, y: 30, zoom: 1.5 }, true, false], "the record names the title by syncId and the picture by file");
  eq(A.rec("hero.season.WINTER").url, "https://x/winter.jpg", "a web picture stays an address");
  noPictures(A.K.store.state, "A");
  await A.full();
  noPictures(sv1.state, "the cloud");
  eq(sv1.storage.size, 2, "two pictures in the bucket");
  await B.sync();
  const hero = await B.get("hero.anime"), row = await cb((c) => B.K.mediadb.get(hero.entryId, c));
  assert(row.syncId === FRIEREN && row.id !== e.id, "the same title, under this device's own row id: " + row.id + " / " + e.id);
  eq([hero.banner, hero.crop], [img(1), { x: 20, y: 30, zoom: 1.5 }], "the banner's bytes and its crop");
  eq([(await B.get("hero.season.WINTER")).source, (await B.get("art.own.home")).src], ["https://x/winter.jpg", img(2, "image/png")], "the season and Home");
  assert(B.K.art.rotated("home").own.src === img(2, "image/png"), "Home draws it without a reload");
  /* nothing loops */
  const pushes = sv1.pushes, before = JSON.stringify(B.K.store.state.visuals);
  await B.full(); await A.sync(); await B.sync();
  eq(JSON.stringify(B.K.store.state.visuals), before, "an applied pick is not restamped");
  eq(sv1.pushes, pushes, "nor sent back");
  /* the same choice again */
  await A.choose("hero.anime", { entryId: e.id, banner: img(1), crop: { x: 20, y: 30, zoom: 1.5 } });
  eq(A.rec("hero.anime"), ra, "saving the same thing writes nothing");
  /* drawn */
  B.K.show("anime"); for (let i = 0; i < 8; i++) await B.app.settle();
  const sec = B.app.document.querySelector("[data-ui~='vault.hero']");
  assert(sec && sec.querySelector("[data-ui~='vault.hero-title']").textContent === "Frieren", "the vault's hero is that title");
  eq(sec.querySelector("[data-ui~='crop.bg'] img").getAttribute("src"), img(1), "with the banner");
  B.K.show("help"); await B.app.settle();
});

step("D · a crop changed there comes back, and a removal travels", async () => {
  const hb = await B.get("hero.anime"), file = A.rec("hero.anime").file;
  await B.choose("hero.anime", { entryId: hb.entryId, banner: hb.banner, crop: { x: 77, y: 5, zoom: 1 } });
  eq(B.rec("hero.anime").file, file, "the same picture is the same file");
  assert(B.rec("hero.anime").updatedAt > A.rec("hero.anime").updatedAt, "a later choice");
  await B.full(); await A.sync();
  eq((await A.get("hero.anime")).crop, { x: 77, y: 5, zoom: 1 }, "the crop on A");
  const own = B.rec("art.own.home").file;
  await cb((c) => B.K.art.setOwn("home", null, () => c(null))); await wait(B.V.idle());
  eq(B.rec("art.own.home").off, true, "the removal is a record");
  assert(!(await B.files()).some((f) => f.fileId === own), "and its file is gone here");
  await B.full(); await A.sync(); await A.sync();
  assert(!A.K.art.ownOf("home") && !(await A.get("art.own.home")).src, "gone on A");
  assert(!A.K.art.rotated("home"), "Home draws the default");
  assert(sv1.files.get(own).deleted && ![...sv1.storage.keys()].some((k) => k.includes(own)), "and gone from the bucket");
});

step("E · what is not here yet draws the default and is taken when it comes", async () => {
  const sv = server(), a = await device(sv), b = await device(sv, 2);
  sv.bucketDown = true;
  await a.choose("hero.season.FALL", { source: img(3), crop: null });
  await a.full(); await b.sync();
  eq(await b.get("hero.season.FALL"), null, "nothing drawn from a picture that is not here");
  eq(b.rec("hero.season.FALL"), a.rec("hero.season.FALL"), "the reference is left alone");
  await b.full(); await a.sync();
  assert(a.rec("hero.season.FALL").file, "and stays in the account");
  sv.bucketDown = false;
  await a.full(); await b.sync();
  eq((await b.get("hero.season.FALL")).source, img(3), "it is taken once it is up");
  /* a hero before its title */
  const e = await add(a, { module: "books", title: "Yotsuba", status: "inProgress" });
  await a.choose("hero.books", { entryId: e.id, banner: null, crop: null });
  await a.full();
  const row = sv.media.get(e.syncId); sv.media.delete(e.syncId);
  await b.sync();
  eq([await b.get("hero.books"), b.rec("hero.books").title], [null, e.syncId], "the title is still to come");
  row.updated_at = sv.stamp(); sv.media.set(e.syncId, row);
  await b.sync();
  const hero = await b.get("hero.books");
  eq((await cb((c) => b.K.mediadb.get(hero.entryId, c))).title, "Yotsuba", "and is found when it does");
});

let F;
step("F · the first run: the account's pick is shown, this device's own picture is kept", async () => {
  const sv = server(), a = await device(null), b = await device(null, 2);
  const e = await add(a, { module: "vn", title: "Muv-Luv", status: "inProgress" });
  await a.put("hero.vn", { entryId: e.id, banner: img(10), crop: null });
  await a.put("hero.season.SUMMER", { source: img(11), crop: null });
  await b.put("hero.season.SUMMER", { source: img(12), crop: { x: 1, y: 2, zoom: 1.1 } });
  await b.put("hero.season.SPRING", { source: img(13), crop: null });
  await b.put("hero.game", { entryId: 999, banner: null, crop: null });      /* a title long gone: nothing to record */
  a.K.store.replaced("tab", null); await wait(a.V.idle());
  assert(!a.K.store.state.visuals, "nothing is recorded before a good cycle");
  /* the bucket is down at first: b waits with its own picture on screen */
  sv.bucketDown = true;
  a.signIn(sv); await a.full();
  eq([a.rec("hero.vn").updatedAt, a.rec("hero.vn").title, a.rec("hero.season.SUMMER").updatedAt], [1, e.syncId, 1], "recorded, as from before");
  eq((await a.get("hero.vn")).banner, img(10), "and shown as it was");
  b.signIn(sv); await b.sync();
  eq((await b.get("hero.season.SUMMER")).source, img(12), "b's own stays until the account's is here");
  sv.bucketDown = false; await a.up();
  await b.full();
  const s = await b.get("hero.season.SUMMER");
  eq([s.source, s.kept], [img(11), true], "the account's is shown, and something is kept");
  eq((await b.get("kept.hero.season.SUMMER")).source, img(12), "b's own picture is kept, whole");
  assert(b.rec("hero.season.SPRING") && b.rec("hero.season.SPRING").updatedAt === 1, "b's pick for a key the account has none of joins it");
  assert(!b.rec("hero.game"), "a title that is not here records nothing");
  await a.sync();
  eq((await a.get("hero.season.SPRING")).source, img(13), "and reaches a");
  /* back again */
  await cb((c) => b.V.useKept("hero.season.SUMMER", c)); await wait(b.V.idle());
  const back = await b.get("hero.season.SUMMER");
  eq([back.source, back.crop, back.kept], [img(12), { x: 1, y: 2, zoom: 1.1 }, true], "the earlier picture is back, its crop with it");
  eq((await b.get("kept.hero.season.SUMMER")).source, img(11), "and the one it replaced is kept in its place");
  await b.full(); await a.sync();
  eq((await a.get("hero.season.SUMMER")).source, img(12), "it travels");
  F = { sv, a, b };
});

step("G · a choice made on purpose beats a pick from before, whichever syncs last", async () => {
  const sv = server(), a = await device(sv), b = await device(sv, 1);
  a.K.reminders.add({ title: "x" }); await a.full(); await b.full();
  /* a chooses and does not sync; b records an old pick later */
  await a.choose("art.own.focus", { src: img(20), crop: null });
  await b.put("art.own.focus", { src: img(21), crop: null });
  await b.K.visualPicks.run(); await wait(b.V.idle());
  eq(b.rec("art.own.focus").updatedAt, 1, "recorded from before");
  await b.full(); await a.full(); await b.full();
  eq([(await a.get("art.own.focus")).src, (await b.get("art.own.focus")).src], [img(20), img(20)], "the choice stands on both");
  eq((await b.get("kept.art.own.focus")).src, img(21), "b's old picture is kept");
  assert(!(await a.get("art.own.focus")).kept, "a has nothing to bring back");
});

step("H · the files: in no list, never swept while named, put back, and kept when linked", async () => {
  const { a, b, sv } = F, id = b.rec("hero.season.SUMMER").file;
  assert((await b.files()).some((f) => f.fileId === id), "b holds the file");
  await wait(new Promise((r) => b.K.files.ready(r)));
  assert(!JSON.stringify(b.K.files.all()).includes("profile-visual"), "not on the Files page");
  eq(await cb((c) => b.K.stores.count("files", c)), 0, "not in Storage's count");
  eq((await cb((c) => b.K.attach.list("_", "_", c))).length, 0, "nobody's attachment");
  /* old enough to sweep, and named */
  const rec = await cb((c) => b.K.attach.getByFileId(id, c));
  const data = "data:image/jpeg;base64," + b64(new Uint8Array(await rec.blob.arrayBuffer()));
  await cb((c) => b.K.attach.importOne(Object.assign({}, rec, { blob: undefined, blobBase64: data, added: 1 }), c));
  await wait(b.K.profilePics.sweep());
  assert((await b.files()).some((f) => f.fileId === id), "a named file is never swept");
  assert(!(await wait(b.K.profilePics.release(id))), "nor released");
  /* another device removed it as replaced, while this device's choice still names it */
  const mine = (await b.files()).find((f) => f.fileId === id);
  await cb((c) => b.K.attach.remove(mine.id, c, { skipTombstone: true }));
  assert(!(await b.files()).some((f) => f.fileId === id), "gone");
  await wait(b.V.run());
  assert((await b.files()).some((f) => f.fileId === id && f.hasBlob), "put back from the copy here");
  /* something else links to it */
  await cb((c) => b.K.attach.addLink(id, { kind: "topic", id: "compsci:4.1.1" }, c));
  await b.choose("hero.season.SUMMER", null);
  const left = await cb((c) => b.K.attach.getByFileId(id, c));
  assert(left && !left.origin, "a linked file stays, as an ordinary one");
  assert(a && sv, "two devices");
});

step("I · the file store refuses: shown here, not in the state, recorded later", async () => {
  const a = await device(server()), real = a.K.attach.add;
  a.K.attach.add = (x, y, z, c) => c(new Error("full"));
  await a.choose("hero.season.WINTER", { source: img(30), crop: null });
  eq((await a.get("hero.season.WINTER")).source, img(30), "shown here");
  assert(!a.rec("hero.season.WINTER"), "no reference to a file that is not there");
  noPictures(a.K.store.state, "refused");
  a.K.attach.add = real;
  await wait(a.V.run());
  const r = a.rec("hero.season.WINTER"), v = await a.get("hero.season.WINTER");
  assert(r && r.file && !v.pend && v.rec.file === r.file, "recorded at the next pass");
});

step("J · the unlock gates a new upload, never a picture that arrives", async () => {
  const sv = server(), a = await device(sv), b = await device(sv, 1), D = b.app.document;
  await a.choose("art.own.home", { src: img(40), crop: null }); a.K.art.setCfg("home", { mode: "own" });
  await a.full(); await b.sync();
  assert(!b.K.art.canUpload("home"), "b has no unlock");
  eq(b.K.art.rotated("home").own.src, img(40), "the picture is shown all the same");
  b.K.artSlot.open("home"); await b.app.settle();
  assert(D.querySelector("[data-ui~='art.lock']"), "a new upload is still an unlock");
  assert(/your own picture\.$/.test(D.querySelector("[data-ui~='art.now']").textContent), "and the drawer says what shows");
});

step("K · signed out: nothing from before is touched, a new choice is whole", async () => {
  const a = await device(null);
  await a.put("hero.season.FALL", { source: img(50), crop: null });
  await a.choose("hero.season.WINTER", { source: img(51), crop: null });
  a.K.store.replaced("tab", null); await wait(a.V.idle());
  eq(await a.get("hero.season.FALL"), { source: img(50), crop: null }, "the old pick is as it was");
  eq(Object.keys(a.K.store.state.visuals), ["hero.season.WINTER"], "the new one is recorded");
  await a.choose("hero.season.WINTER", null);
  assert(!(await a.get("hero.season.WINTER")).source, "and can be removed");
  assert(a.K.cloudsync.userData(a.K.store.state), "a pick counts as the user's data");
});

step("L · a title folded into another takes its hero with it", async () => {
  const hb = await B.get("hero.anime"), old = await cb((c) => B.K.mediadb.get(hb.entryId, c));
  const twin = await add(B, { module: "anime", title: "Frieren (kept)", status: "inProgress" });
  const at = B.rec("hero.anime").updatedAt;
  B.K.mediaLink.repoint(old, twin); await wait(B.V.idle());
  eq([B.rec("hero.anime").title, B.rec("hero.anime").updatedAt], [twin.syncId, at], "the record follows, not as a new choice");
  eq((await B.get("hero.anime")).entryId, twin.id, "and the hero is the row kept");
  /* a row that took another identity (the first link) */
  const row = await cb((c) => A.K.mediadb.get(1, c)), a = await device(server());
  const e = await add(a, { module: "anime", title: "Solo", status: "inProgress" });
  await a.choose("hero.anime", { entryId: e.id, banner: null, crop: null });
  e.syncId = "00-other"; await cb((c) => a.K.mediadb.put(e, c));
  await wait(a.V.run());
  eq(a.rec("hero.anime").title, "00-other", "is named by it");
  assert(row, "A still has its rows");
});

step("M · only the page that draws the picture is redrawn", async () => {
  const sv = server(), a = await device(sv), b = await device(sv, 1), seen = [];
  await a.full(); await b.sync();
  b.K.changes.on((keys, source) => { if (keys && keys.includes("art")) seen.push([b.K.currentNav().viewId, keys.join(), source]); });
  await a.choose("hero.season.WINTER", { source: "https://x/1.jpg", crop: null }); await a.full();
  b.K.show("money"); await b.app.settle(); await b.sync();
  eq(seen, [], "Money is left alone");
  await a.choose("hero.season.WINTER", { source: "https://x/2.jpg", crop: null }); await a.full();
  b.K.show("seasonal"); await b.app.settle(); await b.sync();
  eq(seen, [["seasonal", "art", "device"]], "the season's page hears of it");
  assert(b.K.changes.held(), "and holds it for the reader");
});

step("N · a full backup takes them there and back", async () => {
  const a = await device(null);
  await a.put("anilist.token", "SECRET-A");
  const e = await add(a, { module: "anime", title: "Mushishi", status: "completed" });
  await a.choose("hero.anime", { entryId: e.id, banner: img(60), crop: { x: 3, y: 4, zoom: 1 } });
  await a.choose("hero.season.WINTER", { source: img(61), crop: null });
  const rec = a.K.backup.canon(a.K.store.state.visuals), hero = await a.get("hero.anime");
  const snap = await cb((c) => a.K.store.snapshotFull(c)), text = JSON.stringify(snap);
  assert(!/SECRET/.test(text), "no token in it");
  noPictures(snap.state, "the backup's state");
  await a.choose("hero.anime", { entryId: null, banner: img(62), crop: null }); await a.choose("hero.season.WINTER", null);
  await wait(new Promise((res, rej) => a.K.store.importFull(new a.JBlob([text], { type: "application/json" }), (err) => (err ? rej(err) : res())))); await wait(a.V.idle());
  eq(a.K.backup.canon(a.K.store.state.visuals), rec, "the records");
  eq(await a.get("hero.anime"), hero, "what the vault draws");
  const f = await cb((c) => a.K.attach.getByFileId(a.rec("hero.season.WINTER").file, c));
  eq([...new Uint8Array(await f.blob.arrayBuffer())], [...Buffer.from(img(61).split(",")[1], "base64")], "and the files");
});

step("O · the menus offer the earlier picture only where one is kept", async () => {
  const { a, b } = F, words = /earlier picture/;
  async function menuOf(d, view, season, label) {
    const doc = d.app.document;
    d.K.show(view); for (let i = 0; i < 8; i++) await d.app.settle();
    if (season) { const s = doc.querySelector("[data-ui~='anime.season-picker'] select"); s.value = season; s.dispatchEvent(new d.app.window.Event("change", { bubbles: true })); await d.app.settle(); }
    const btn = [...doc.querySelectorAll("#main button")].find((x) => label.test(x.textContent)); btn.click(); await d.app.settle();
    const items = [...doc.querySelectorAll("[role^='menuitem']")];
    return { text: items.map((i) => i.textContent).join(" | "), items };
  }
  assert(!words.test((await menuOf(a, "seasonal", "SPRING", /^Art/)).text), "nothing kept, nothing offered");
  const m = await menuOf(b, "seasonal", "SUMMER", /^Art/);
  assert(words.test(m.text), "offered on the device that has one: " + m.text);
  m.items.find((i) => words.test(i.textContent)).click(); for (let i = 0; i < 6; i++) await b.app.settle(); await wait(b.V.idle());
  eq((await b.get("hero.season.SUMMER")).source, img(11), "and it comes back");
  for (const x of apps) eq(x.errors, [], "no page errors");
});

step("P · a download that failed is tried again at a cycle that brings nothing", async () => {
  const sv = server(), a = await device(sv), b = await device(sv, 1);
  a.K.reminders.add({ title: "x" }); await a.full(); await b.full();
  await a.choose("hero.season.SPRING", { source: img(70), crop: null }); await a.full();
  sv.linkDown = true; await b.sync();
  eq([await b.get("hero.season.SPRING"), b.V.due()], [null, true], "the record is here, the picture is not");
  sv.linkDown = false; await b.sync();
  eq([((await b.get("hero.season.SPRING")) || {}).source, b.V.due()], [img(70), false], "and it is there at the next cycle");
  const run = b.V.run; let ran = 0; b.V.run = () => { ran++; return run(); };
  await b.sync(); await b.sync(); b.V.run = run;
  eq(ran, 0, "in step, a cycle that brings nothing asks for nothing");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e.stack || e).split("\n").slice(0, 4).join("\n       ")); }
  }
  console.log("\nsmoke273: " + (failed ? failed + " of " + steps.length + " step(s) failed" : "PASS — " + steps.length + " steps"));
  process.exit(failed ? 1 : 0);
})();

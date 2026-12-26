/* Kurenai OS — smoke277.test.js
   Creatives' Portfolio at full size, and sharing one piece (invariant 156, bk:creatives#1).

     A · THE VIEWER opens from the Portfolio page and from a desk's side card: title, made from,
         date, place in the row; a picture named by its title, a text in a column, a link with its
         address; only that space's Portfolio is in the row.
     B · THE ROW: the buttons, the arrow keys and a swipe turn it, stop at its ends, and a zoomed
         picture takes the arrows and the drag for itself.
     C · ZOOM: fit, 100%, the buttons, the wheel and a pinch, within bounds; the drag cannot lose it.
     D · SHARE sends exactly the chosen piece and only at the press, after a line that says what:
         a picture's own bytes under its title, a text as .txt or .md, a link as its address; with no
         share sheet it is saved, or the link copied.
     D2 · A PHOTO GOES WITHOUT WHERE AND WHEN IT WAS TAKEN: a JPEG, PNG or WebP loses its Exif, XMP,
         IPTC, comment and hidden second picture, keeps every byte of the picture, its colour profile
         and which way up it is; a kind that cannot be read (HEIC) says it may carry them.
     E · NEVER THE PRACTICE LOG: a piece not promoted gives nothing to share and opens no viewer; one
         taken out while the panel is open is refused at the press; no other piece's title goes.
     F · NOTHING IS STORED, SENT OR PAID by looking or sharing; "Details" opens the piece's dialog.

   Run: node tools/smoke277.test.js   (needs jsdom, fake-indexeddb) */
"use strict";
const { boot } = require("./lib/app-harness");
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/* a 1×1 PNG: the bytes that must come back unchanged */
const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
let app, K, W, D, CR, V, t, id = {}, shared = [], saved = [], copied = [], net = [], can = true;
const q = (h, r) => (r || D).querySelector(`[data-ui~='${h}']`), qa = (h, r) => Array.from((r || D).querySelectorAll(`[data-ui~='${h}']`));
const settle = async () => { for (let i = 0; i < 5; i++) { await app.settle(); await wait(4); } };
const view = () => q("cv.dialog"), title = () => q("ui.dialog-title", view()).textContent;
const key = (k, on, o) => (on || D.activeElement).dispatchEvent(new W.KeyboardEvent("keydown", Object.assign({ key: k, bubbles: true, cancelable: true }, o || {})));
const add = (rec, file) => new Promise((r) => CR.addWork(rec, file, r));
const bytes = (b) => new Promise((r) => { const f = new W.FileReader(); f.onload = () => r(Buffer.from(f.result.split(",")[1] || "", "base64").toString("base64")); f.readAsDataURL(b); });
function pointer(type, x, y, o) {
  const e = new W.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 });
  Object.defineProperty(e, "pointerId", { value: (o && o.id) || 1 }); Object.defineProperty(e, "pointerType", { value: (o && o.kind) || "touch" });
  q("cv.stage").dispatchEvent(e);
}
/* jsdom loads no picture and lays nothing out: a 2000 by 1000 one in a 1000 by 600 window */
async function loaded(w, h) {
  const img = q("cv.img"), st = q("cv.stage");
  Object.defineProperty(img, "naturalWidth", { value: w || 2000 }); Object.defineProperty(img, "naturalHeight", { value: h || 1000 });
  Object.defineProperty(st, "clientWidth", { value: 1000, configurable: true }); Object.defineProperty(st, "clientHeight", { value: 600, configurable: true });
  st.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 600 });
  img.onload(); await settle();
}
const at = () => ["z", "x", "y"].map((k) => Math.round(parseFloat(q("cv.img").style.getPropertyValue("--cv-" + k)) * 1000) / 1000);
const close = async () => { if (view()) { q("cv.close").click(); await settle(); } };
async function openAt(name, space) { await close(); V.open(id[name], space || "art"); await settle(); }

step("the pieces", async () => {
  app = await boot({ clock: "2026-12-26T10:00:00", seed: 277 }); K = app.KOS; W = app.window; D = app.document; CR = K.creatives; V = K.crView;
  assert(V, "the viewer is there");
  id.rain = await add({ kind: "image", track: "art", title: "Rain / study: \"one\"" }, { dataUrl: "data:image/png;base64," + PNG, name: "IMG_1.PNG" });
  id.note = await add({ kind: "text", track: "art", title: "On light" }, { text: "First.\n\nSecond <b>line</b>.", name: "light.md" });
  id.link = await add({ kind: "link", track: "art", title: "The film", url: "https://example.test/film?x=1" }, null);
  id.story = await add({ kind: "text", track: "write", title: "Kettle" }, { text: "The kettle hisses." });
  id.secret = await add({ kind: "text", track: "art", title: "SECRET LOG" }, { text: "private words" });
  CR.editWork(id.rain, { madeFrom: "Violet Evergarden" });
  t = W.Date.now();
  CR.promote(id.rain, true, t); CR.promote(id.note, true, t - 1000); CR.promote(id.link, true, t - 2000); CR.promote(id.story, true, t - 3000);
  const nav = W.navigator, own = (k, v) => Object.defineProperty(nav, k, { value: v, configurable: true, writable: true });
  own("share", (d) => { shared.push(d); return Promise.resolve(); });
  own("canShare", (d) => can && !!d.files);
  own("clipboard", { writeText: (s) => { copied.push(s); return Promise.resolve(); } });
  W.URL.createObjectURL = (b) => { saved.push(b); return "blob:x" + saved.length; }; W.URL.revokeObjectURL = () => {};
  W.HTMLAnchorElement.prototype.click = function () { if (this.download) saved.push(this.download); };
  const f = W.fetch; W.fetch = (u, i) => { net.push(String(u)); return f(u, i); };
});

step("A · from the Portfolio and from the desk, each kind as it is", async () => {
  K.show("creatives", { space: "art", page: "portfolio" }); await settle();
  qa("cr.piece")[0].click(); await settle();
  assert(view() && view().getAttribute("role") === "dialog", "a dialog"); eq(title(), "Rain / study: \"one\"", "the piece pressed");
  eq([q("cv.meta").textContent.includes("from Violet Evergarden"), /2026/.test(q("cv.meta").textContent), q("cv.count").textContent], [true, true, "1 of 3"], "made from, date, place");
  eq(q("cv.img").getAttribute("alt"), "Rain / study: \"one\"", "the picture is named by its title");
  await openAt("note"); eq(qa("cv.text")[0].querySelectorAll("p").length, 2, "a text, paragraph by paragraph"); assert(!q("cv.text").querySelector("b"), "as text, never as markup");
  await openAt("link"); eq([q("cv.url").textContent, q("cv.url").getAttribute("href"), q("cv.url").getAttribute("rel")], ["https://example.test/film?x=1", "https://example.test/film?x=1", "noopener noreferrer"], "a link and its address");
  await close(); assert(!view(), "closed");
  K.show("creatives", { space: "writing" }); await settle();
  q("cr.portfolio-side").querySelector(".k-cr-portrow").click(); await settle();
  eq([title(), q("cv.count").textContent, !!q("cv.next")], ["Kettle", "", false], "the desk's side card opens it too, in its own space's row of one");
  key("Escape"); await settle(); assert(!view(), "Escape closes it");
});

step("B · the row by buttons, keys and swipe, to its ends", async () => {
  await openAt("rain");
  assert(q("cv.prev").disabled && !q("cv.next").disabled, "at the start");
  q("cv.next").focus(); q("cv.next").click(); await settle(); eq([title(), q("cv.count").textContent], ["On light", "2 of 3"], "next");
  key("ArrowRight", view()); await settle(); eq(title(), "The film", "the arrow key"); assert(q("cv.next").disabled, "the end");
  assert(D.activeElement === q("cv.prev"), "the keyboard moves off the arrow that went out");
  key("ArrowRight", view()); await settle(); eq(title(), "The film", "and no further");
  key("ArrowLeft", view()); await settle(); eq(title(), "On light", "back");
  pointer("pointerdown", 100, 100); pointer("pointerup", 260, 110); await settle(); eq(title(), "Rain / study: \"one\"", "a swipe across a text");
  await loaded();
  pointer("pointerdown", 500, 300); pointer("pointermove", 380, 300); pointer("pointerup", 380, 305); await settle(); eq(title(), "On light", "and across a picture that is fitted");
  pointer("pointerdown", 100, 100); pointer("pointerup", 160, 300); await settle(); eq(title(), "On light", "a scroll is no swipe");
  await openAt("rain"); await loaded(); q("cv.zoom-toggle").click();
  pointer("pointerdown", 500, 300); pointer("pointermove", 380, 300); pointer("pointerup", 380, 300); await settle();
  eq([title().slice(0, 4), at()], ["Rain", [1, -120, 0]], "zoomed, the drag moves the picture");
  key("ArrowRight", q("cv.stage")); eq(at(), [1, -180, 0], "and so do the arrows on it");
  key("ArrowRight", q("cv.details")); await settle(); eq(title(), "On light", "off it they still turn the piece");
});

step("C · zoom, bounded, and never lost", async () => {
  await openAt("rain"); await loaded();
  eq([at(), q("cv.zoom").textContent, q("cv.zoom-out").disabled], [[0.5, 0, 0], "50%", true], "fitted to the window");
  q("cv.zoom-toggle").click(); eq([at()[0], q("cv.zoom").textContent, q("cv.zoom-toggle").textContent], [1, "100%", "Fit"], "100%");
  pointer("pointerdown", 0, 0, { kind: "mouse" }); pointer("pointermove", 9000, 9000, { kind: "mouse" }); pointer("pointerup", 9000, 9000, { kind: "mouse" });
  eq(at(), [1, 500, 200], "a drag stops at its edge");
  q("cv.zoom-toggle").click(); eq(at(), [0.5, 0, 0], "and Fit brings it back");
  q("cv.zoom-in").click(); eq(at()[0], 0.75, "the button");
  const wheel = new W.WheelEvent("wheel", { deltaY: 100000, bubbles: true, cancelable: true }); q("cv.stage").dispatchEvent(wheel);
  eq([at()[0], wheel.defaultPrevented], [0.5, true], "the wheel, no smaller than fitted");
  q("cv.stage").dispatchEvent(new W.WheelEvent("wheel", { deltaY: -100000, cancelable: true })); eq([at()[0], q("cv.zoom-in").disabled], [4, true], "and no larger than four times");
  key("0", view()); eq(at()[0], 0.5, "0 fits it");
  pointer("pointerdown", 400, 300, { id: 1 }); pointer("pointerdown", 600, 300, { id: 2 }); pointer("pointermove", 800, 300, { id: 2 });
  eq(at()[0], 1, "a pinch"); pointer("pointerup", 800, 300, { id: 2 }); pointer("pointerup", 400, 300, { id: 1 }); await settle();
  eq(title().slice(0, 4), "Rain", "whose end is no swipe");
  await openAt("rain"); await loaded(200, 100); eq([at()[0], q("cv.zoom-toggle").hasAttribute("hidden")], [1, true], "a small picture is never blown up, and has no 100% to go to");
});

step("D · one piece, only at the press, after saying what", async () => {
  await openAt("rain"); await loaded(); shared.length = saved.length = 0;
  q("cv.share").click(); await settle();
  eq([shared.length, saved.length], [0, 0], "opening the panel sends nothing");
  eq(q("cv.what").textContent, "What is shared: this picture alone, as “Rain study one.png” (1 KB).", "what goes");
  assert(D.activeElement === q("cv.share-go") && q("cv.share").getAttribute("aria-expanded") === "true", "the keyboard is on Share");
  q("cv.share-go").click(); await settle();
  eq([shared.length, Object.keys(shared[0]), shared[0].files.length, shared[0].files[0].name, shared[0].files[0].type], [1, ["files"], 1, "Rain study one.png", "image/png"], "one file and nothing beside it");
  eq(await bytes(shared[0].files[0]), PNG, "its own bytes");
  assert(q("cv.share-panel").hasAttribute("hidden") && D.activeElement === q("cv.share"), "the panel closes, the keyboard is back on its button");
  q("cv.share").click(); q("cv.save").click(); await settle(); eq(saved.map((s) => typeof s === "string" ? s : s.type), ["image/png", "Rain study one.png"], "or saved under the same name");
  /* no share sheet for files: a download only */
  can = false; await openAt("note"); q("cv.share").click(); await settle(); assert(!q("cv.share-go") && q("cv.save"), "no share sheet: Save alone"); can = true;
  await openAt("note"); shared.length = 0; q("cv.share").click(); q("cv.share-go").click(); await settle();
  eq([shared[0].files[0].name, Buffer.from(await bytes(shared[0].files[0]), "base64").toString()], ["On light.md", "First.\n\nSecond <b>line</b>."], "a text that came as Markdown goes as Markdown");
  await openAt("story", "write"); shared.length = 0; q("cv.share").click(); q("cv.share-go").click(); await settle(); eq(shared[0].files[0].name, "Kettle.txt", "any other as .txt");
  await openAt("link"); shared.length = 0; q("cv.share").click(); q("cv.share-go").click(); await settle(); eq(shared, [{ url: "https://example.test/film?x=1" }], "a link as its address");
  q("cv.share").click(); q("cv.copy").click(); await settle(); eq(copied, ["https://example.test/film?x=1"], "or copied");
  eq([V.fileName("../../a:b*c?.", "txt"), V.fileName("雨の夜", "png"), V.fileName(" . ", "png")], ["a b c.txt", "雨の夜.png", "Untitled.png"], "a sensible name from any title");
  /* a cancelled share says nothing; one that fails says so and offers the other way */
  W.navigator.share = () => Promise.reject(Object.assign(new Error("x"), { name: "AbortError" })); D.getElementById("toast").textContent = "";
  q("cv.share").click(); q("cv.share-go").click(); await settle(); assert(!/work/.test(D.getElementById("toast").textContent), "a cancel is quiet");
  W.navigator.share = () => Promise.reject(new Error("no")); q("cv.share-go").click(); await settle(); assert(/Copy the link instead/.test(D.getElementById("toast").textContent), "a failure is said");
  W.navigator.share = (d) => { shared.push(d); return Promise.resolve(); };
});

step("D2 · a photo goes without the place, time and camera in its file", async () => {
  const L = (s) => Buffer.from(s, "latin1"), seg = (m, b) => Buffer.concat([Buffer.from([0xff, m, (b.length + 2) >> 8, (b.length + 2) & 255]), b]);
  const send = async (type, buf) => { const s = V.share({ portfolio: 1, kind: "image", title: "P" }, { dataUrl: "data:" + type + ";base64," + buf.toString("base64") }); return [Buffer.from(await bytes(s.blob), "base64"), s.line]; };
  const exif = (turn, le) => { const b = Buffer.alloc(26); b.write(le ? "II" : "MM", 0, "latin1"); const w2 = (v, o) => le ? b.writeUInt16LE(v, o) : b.writeUInt16BE(v, o), w4 = (v, o) => le ? b.writeUInt32LE(v, o) : b.writeUInt32BE(v, o); w2(42, 2); w4(8, 4); w2(1, 8); w2(0x0112, 10); w2(3, 12); w4(1, 14); w2(turn, 18); return Buffer.concat([L("Exif\0\0"), b, L("GPS 51.5007N 0.1246W")]); };
  const soi = Buffer.from([0xff, 0xd8]), eoi = Buffer.from([0xff, 0xd9]), jfif = seg(0xe0, L("JFIF\0\x01\x02\0\0\x01\0\x01\0\0")), icc = seg(0xe2, L("ICC_PROFILE\0\x01\x01P3")), dqt = seg(0xdb, L("table"));
  /* a stuffed FF and a restart marker inside the picture, two scans, then a second picture after the end */
  const scan = Buffer.concat([seg(0xda, L("head")), Buffer.from([1, 2, 0xff, 0, 3, 0xff, 0xd0, 4]), seg(0xc4, L("huff")), seg(0xda, L("head")), Buffer.from([9, 0xff, 0, 8])]);
  for (const le of [true, false]) {
    const j = Buffer.concat([soi, jfif, seg(0xe1, exif(6, le)), seg(0xe1, L("http://ns.adobe.com/xap/1.0/\0GPS xmp")), icc, seg(0xe2, L("MPF\0GPS")), seg(0xed, L("Photoshop GPS")), seg(0xfe, L("GPS note")), dqt, scan, eoi, soi, seg(0xe1, exif(1, le)), eoi]);
    const [out, line] = await send("image/jpeg", j);
    assert(!/GPS/.test(out.toString("latin1")), "no place in what goes"); assert(/place, time and camera details in the file are left out/.test(line), "and it says so: " + line);
    const turned = out.subarray(2, 38); eq([turned.subarray(0, 10).toString("latin1"), turned[29]], ["\xff\xe1\0\x22Exif\0\0", 6], "it stays the right way up");
    eq(Buffer.concat([out.subarray(0, 2), out.subarray(38)]).toString("hex"), Buffer.concat([soi, jfif, icc, dqt, scan, eoi]).toString("hex"), "the picture, byte for byte");
  }
  const plain = Buffer.concat([soi, jfif, dqt, scan, eoi]), same = await send("image/jpeg", plain); eq(same[0].toString("hex"), plain.toString("hex"), "one with nothing to leave out is unchanged"); assert(!/left out/.test(same[1]), "and says nothing of it");
  const chunk = (t, b) => { const n = Buffer.alloc(4); n.writeUInt32BE(b.length); return Buffer.concat([n, L(t), b, Buffer.alloc(4)]); }, png = Buffer.from(PNG, "base64"), ihdr = png.subarray(0, 33), rest = png.subarray(33);
  eq((await send("image/png", Buffer.concat([ihdr, chunk("eXIf", L("GPS")), chunk("tEXt", L("GPS")), chunk("iTXt", L("GPS")), rest])))[0].toString("base64"), PNG, "a PNG");
  const rc = (t, b) => { const n = Buffer.alloc(4); n.writeUInt32LE(b.length); return Buffer.concat([L(t), n, b, Buffer.alloc(b.length % 2)]); }, riff = (b) => { const n = Buffer.alloc(4); n.writeUInt32LE(b.length + 4); return Buffer.concat([L("RIFF"), n, L("WEBP"), b]); }, x = (f) => rc("VP8X", Buffer.from([f, 0, 0, 0, 0, 0, 0, 0, 0, 0]));
  eq((await send("image/webp", riff(Buffer.concat([x(0x1c), rc("VP8L", L("abc")), rc("EXIF", L("GPS")), rc("XMP ", L("GPS"))]))))[0].toString("hex"), riff(Buffer.concat([x(0x10), rc("VP8L", L("abc"))])).toString("hex"), "a WebP");
  const heic = await send("image/heic", L("\0\0\0\x18ftypheic GPS")); assert(/can carry the place and time/.test(heic[1]), "a kind it cannot read says so: " + heic[1]);
});

step("E · never a Practice Log piece, and no other piece's title", async () => {
  await close(); shared.length = saved.length = 0;
  const get = (i) => new Promise((r) => CR.files.get(i, (e, f) => r(f)));
  eq(V.share(CR.work(id.secret), await get(id.secret)), null, "a piece never promoted gives nothing");
  V.open(id.secret, "art"); await settle(); assert(!view(), "and opens no viewer"); assert(q("cr.dialog") && !q("cv.share"), "only its own dialog, which has no Share");
  q("cr.dialog-close").click(); await settle();
  for (const s of ["art", "write"]) { V.open(id[s === "art" ? "rain" : "story"], s); await settle(); assert(!/SECRET LOG/.test(view().textContent), "the row names no Practice Log piece"); await close(); }
  await openAt("rain"); q("cv.share").click(); await settle(); CR.promote(id.rain, false);
  q("cv.share-go").click(); await settle(); eq(shared.length, 0, "taken out meanwhile: refused at the press"); assert(/Portfolio any more/.test(D.getElementById("toast").textContent), "and said");
  CR.promote(id.rain, true, t); await openAt("note"); q("cv.share").click(); q("cv.share-go").click(); await settle();
  const sent = JSON.stringify(shared.map((d) => [d.title, d.text, d.url, d.files.map((f) => f.name)])) + Buffer.from(await bytes(shared[0].files[0]), "base64");
  assert(!/Rain|film|Kettle|SECRET/.test(sent), "nothing of another piece went: " + sent);
});

step("F · nothing stored, sent or paid; Details is the piece's own dialog", async () => {
  await close(); const snap = () => JSON.stringify([K.store.state.creatives, K.store.state.governor, K.store.state.sessions]);
  const before = snap(), calls = net.length;
  await openAt("rain"); await loaded(); q("cv.next").click(); await settle(); q("cv.share").click(); q("cv.share-go").click(); await settle();
  eq(snap(), before, "the state is as it was"); eq(net.length, calls, "nothing went over the network");
  q("cv.details").click(); await settle(); assert(!view() && q("cr.dialog") && q("cr.promote"), "Details closes it and opens the dialog"); eq(q("ui.dialog-title", q("cr.dialog")).textContent, "On light", "of this piece");
  q("cr.dialog-close").click(); await settle(); eq(app.errors, [], "no errors");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + (e && e.stack || e)); }
  }
  console.log(failed ? `\n${failed} of ${steps.length} step(s) failed` : `\nsmoke277: all ${steps.length} steps passed`);
  process.exit(failed ? 1 : 0);
})();

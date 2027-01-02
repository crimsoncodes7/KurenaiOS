/* Kurenai OS — sw.js (Build 4b)
   The versioned service worker. Strategy, per resource class:

   - APP SHELL (same-origin statics: js/css/icons/manifest): precached at
     install, then CACHE-FIRST from this worker's own version cache and never
     refreshed behind the page (AP-23: a background refresh wrote the next
     deploy's scripts under the old shell). A deploy bumps VERSION and
     arrives whole through the waiting worker; a file not precached is
     fetched once and kept; local development hosts stay network-first.
     The precache list is DERIVED from index.html's own script and
     stylesheet tags at install time, so it can never drift from the app.
   - NAVIGATIONS: the index.html of THIS worker's version, from the same
     cache as its scripts and styles — a page is always one version. It
     used to be network-first, which paired a freshly deployed index.html
     with the previous version's cached scripts for one load (the page came
     up half-styled until "Reload now"). A new deploy reaches the page by
     its new worker: installed in the background, applied when the user
     accepts the update. Network only when nothing is cached yet; local
     development hosts stay network-first so an edited index.html shows.
   - CDN statics (Google fonts, jsdelivr): stale-while-revalidate in a
     runtime cache.
   - THE FULL C# RUNTIME (assets/code/runtime/<id>/, Code units 7+): an
     optional download the page asks for, CACHE-FIRST in its own cache,
     kos-csharp-<id>. Its folder is versioned by the runner's id, so its
     files never change in place; a deploy does not clear it (it is not a
     VERSION cache) and the page prunes an older id's cache itself.
   - SQLITE IN WEBASSEMBLY (assets/code/sqlite/, Code's T1 SQL lessons):
     fetched only when a lesson first runs SQL, then CACHE-FIRST in its own
     cache, kos-sqlite-<SQLITE_ID>, kept across deploys; a new SQLite build
     bumps SQLITE_ID and the old cache is cleared.
   - PDF.JS AND PDF-LIB (assets/pdf/, the file viewer and flattened
     export): fetched the first time a PDF opens or exports, then
     CACHE-FIRST in kos-pdf-<PDF_ID>, kept across deploys like SQLite.
   - EVERYTHING ELSE — Supabase, AniList, VNDB, Open Library, Google Books,
     any non-GET — is NOT intercepted at all. Authenticated and personalised
     responses must never sit in Cache Storage.

   ONE RELEASE, WHOLE (invariant 37): for some seconds after a deploy the
   server can still answer with the last release's files, and with the home
   page for a file it does not know yet. So the deployed copy of this script
   carries a fingerprint of every file it installs (FILES, stamped into dist/
   by tools/stamp_sw.mjs) and keeps a file only when it matches. One that
   does not is asked for again for about 40 seconds; if it never does, the
   install fails, the version already here goes on as it was, and the browser
   tries again at a later visit, keeping what it had.

   ONLY WHAT CHANGED IS DOWNLOADED: before asking the server for a file, an
   install looks for its bytes in the caches earlier releases left on this
   device, and copies them when the fingerprint matches (`stored`). The
   pictures and sound kept as they were used are carried across the same way,
   against sw-assets.json (`carry`). A match is by content, so a stale or
   damaged copy is never taken, whatever release it came from.

   VERSION bumps on deploy build a new cache and clear the old one once the
   new worker takes over. Updates are SAFE by default: no
   skipWaiting at install — the new worker waits until the page offers the
   user a reload (js/core/pwa.js posts SKIP_WAITING on confirmation), so a
   running session never mixes old page + new assets.                       */
/* eslint-env serviceworker */
"use strict";

var VERSION = "kos-foundations-1";
/* both stamped at the deploy (tools/stamp_sw.mjs), never here: {"js/core/store.js":
   the first 16 hex digits of its SHA-256, …}, and one fingerprint of them all */
var FILES = null;
var BUILD = "";
var ASSETS = "";   // the fingerprint of sw-assets.json, which lists every other picture and sound
var STATIC_CACHE = "kos-static-" + VERSION + (BUILD && "-" + BUILD);
var WAITS = [1000, 3000, 8000, 14000, 14000];   // between the rounds of an install
var CARRY = { list: 10000, all: 25000, room: 200 * 1024 * 1024 };   // ms for the list and for the whole step; bytes left free for the user's own work
var RUNTIME_CACHE = "kos-runtime-" + VERSION;
var SQLITE_CACHE = "kos-sqlite-1.14.2";
var PDF_CACHE = "kos-pdf-6.3.289-1.17.1";

var CDN_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com", "cdn.jsdelivr.net"];
/* local development: navigations stay network-first (see header) */
var DEV_HOST = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(self.location.hostname);

/* Stylesheets are not listed here: every css/*.css layer the page links is
   derived from index.html at install, like the scripts (UI rebuild M2). */
var EXTRA_PRECACHE = [
  "manifest.webmanifest",
  /* Code's in-app runner: a worker script, never a <script> tag (roadmap 5.3) */
  "js/labs/cs-interp.js",
  "js/labs/cs-wasm-worker.js",
  "js/labs/sql-worker.js",
  "js/labs/sql-run.js",
  "js/labs/py-worker.js",
  "js/labs/py-harness.js",
  /* the Rider validator, zipped into every exported project (offline export) */
  "assets/code/validator/validate.cs",
  "assets/brand/kurenai-bloom.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png",
  "assets/assistant/logo/whispering-bloom-emblem-production.png",
  /* Kurenai's redesign (34d): her base and five faces, so she works offline */
  "assets/app/img/app.base.kurenai.webp",
  "assets/app/img/app.face.kurenai.thinking.webp",
  "assets/app/img/app.face.kurenai.working.webp",
  "assets/app/img/app.face.kurenai.success.webp",
  "assets/app/img/app.face.kurenai.concerned.webp",
  "assets/app/img/app.face.kurenai.asking.webp",
  "assets/assistant/voice/state/idle.mp3",
  "assets/assistant/voice/state/thinking.mp3",
  "assets/assistant/voice/state/working.mp3",
  "assets/assistant/voice/state/success.mp3",
  "assets/assistant/voice/state/error.mp3",
  "assets/assistant/voice/state/confirmation.mp3",
  "assets/assistant/voice/interaction/hover-01.mp3",
  "assets/assistant/voice/interaction/hover-02.mp3",
  "assets/assistant/voice/interaction/hover-03.mp3",
  "assets/assistant/voice/interaction/hover-04.mp3",
  "assets/assistant/voice/interaction/head-01.mp3",
  "assets/assistant/voice/interaction/head-02.mp3",
  "assets/assistant/voice/interaction/head-03.mp3",
  "assets/assistant/voice/interaction/head-04.mp3",
  "assets/assistant/voice/interaction/flower-01.mp3",
  "assets/assistant/voice/interaction/flower-02.mp3",
  "assets/assistant/voice/interaction/flower-03.mp3",
  "assets/assistant/voice/interaction/flower-04.mp3",
  "assets/assistant/voice/interaction/tablet-01.mp3",
  "assets/assistant/voice/interaction/tablet-02.mp3",
  "assets/assistant/voice/interaction/tablet-03.mp3",
  "assets/assistant/voice/interaction/tablet-04.mp3"
];

/* what the shell is made of: the extras, and every script and stylesheet
   index.html names (tools/stamp_sw.mjs asks this too) */
function shellFiles(html) {
  var urls = new Set(EXTRA_PRECACHE);
  var m;
  var scriptRe = /<script[^>]*\ssrc="([^"]+)"/g;
  while ((m = scriptRe.exec(html))) { if (!/^https?:/.test(m[1])) urls.add(m[1]); }
  var linkRe = /<link[^>]*\shref="([^"]+\.css)"/g;
  while ((m = linkRe.exec(html))) { if (!/^https?:/.test(m[1])) urls.add(m[1]); }
  return Array.from(urls);
}

async function fingerprint(buf) {
  var d = new Uint8Array(await crypto.subtle.digest("SHA-256", buf)), s = "";
  for (var i = 0; i < 8; i++) s += (d[i] < 16 ? "0" : "") + d[i].toString(16);
  return s;
}
/* a copy to keep when these are this release's bytes for u, else null */
async function verified(res, u, want) {
  if (!res || !res.ok) return null;
  var buf = await res.arrayBuffer();
  if (await fingerprint(buf) !== (want || FILES[u])) return null;
  return new Response(buf, { headers: { "Content-Type": res.headers.get("Content-Type") || "" } });
}
/* this file's bytes from an earlier release's cache here, else null. Read by
   name through caches.match, which never creates a cache that has gone. */
async function stored(names, u, want) {
  for (var i = 0; i < names.length; i++) {
    try { var ok = await verified(await caches.match(u, { cacheName: names[i] }), u, want); if (ok) return ok; } catch (err) { /* cleared meanwhile */ }
  }
  return null;
}
async function earlier() {
  return (await caches.keys()).filter(function (n) { return n.indexOf("kos-static-") === 0 && n !== STATIC_CACHE; }).reverse();
}
/* what earlier releases kept as it was used (pictures, sound): copied when it
   is still this release's. Nothing is downloaded for it but the list. It is
   only a saving, so it never fails an install or holds one up (a list that
   never answers, `CARRY`), and never takes the room a device has left for
   what the user saves. */
async function carry(cache, names) {
  var added = [], by = Date.now() + CARRY.all;
  try {
    var room = self.navigator && navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate() : null;
    if (room && room.quota - room.usage < CARRY.room) return;
    var at = new URL("./", self.location).href, want = {}, n;
    for (n = 0; n < names.length; n++) (await (await caches.match("index.html", { cacheName: names[n] }) ? (await caches.open(names[n])).keys() : [])).forEach(function (q) {
      var u = q.url.indexOf(at) === 0 ? q.url.slice(at.length) : "";
      if (u.indexOf("assets/") === 0 && !FILES[u]) want[u] = 1;
    });
    if (!Object.keys(want).length) return;
    var res = await fetch("sw-assets.json", { cache: "reload", signal: AbortSignal.timeout(CARRY.list) }), buf = res.ok ? await res.arrayBuffer() : null;
    if (!buf || await fingerprint(buf) !== ASSETS) return;
    var list = JSON.parse(new TextDecoder().decode(buf));
    for (var u in want) {
      if (Date.now() > by) return;
      if (!list[u] || await cache.match(u)) continue;
      var ok = await stored(names, u, list[u]);
      if (ok) { added.push(u); await cache.put(u, ok); }
    }
  } catch (err) {
    /* they are fetched again when they are next used; and a full device gets
       back what this step took */
    if (err && err.name === "QuotaExceededError") for (var i = 0; i < added.length; i++) await cache.delete(added[i]).catch(function () {});
  }
}
/* is every file of this release in its cache, asked by name? The handle an
   install holds goes on answering after the cache itself has been deleted
   (an older worker taking over just then clears the others) */
async function isWhole() {
  if (!(await caches.has(STATIC_CACHE))) return false;
  var kept = {}, at = new URL("./", self.location).href;
  (await (await caches.open(STATIC_CACHE)).keys()).forEach(function (q) { kept[q.url.slice(at.length)] = 1; });
  return Object.keys(FILES).every(function (u) { return kept[u]; });
}
/* every file of this release or none: what is already right stays (an install
   cut short carries on), the rest is asked for in rounds, twelve at a time */
async function installWhole(cache) {
  var left = Object.keys(FILES), names = await earlier();
  for (var round = 0; ; round++) {
    var todo = left; left = [];
    await Promise.all(Array.from({ length: 12 }, async function () {
      for (var u; (u = todo.pop());) {
        if (!round && await verified(await cache.match(u), u)) continue;
        var ok = round ? null : await stored(names, u);
        /* past the browser's own cache; a second try is a new address too */
        if (!ok) try { ok = await verified(await fetch(round ? u + "?kos=" + FILES[u] + "-" + round : u, { cache: "reload" }), u); } catch (err) { /* offline: next round */ }
        if (ok) await cache.put(u, ok); else left.push(u);
      }
    }));
    if (!left.length) { await carry(cache, names); return; }
    if (round === WAITS.length) throw new Error("Not updated: the server is still sending another release's " + left.slice(0, 3).join(", ") + (left.length > 3 ? " and " + (left.length - 3) + " more" : ""));
    await new Promise(function (go) { setTimeout(go, WAITS[round]); });
  }
}
/* may a file fetched later be kept? This release's own bytes; and never the
   home page, which the server sends for a file it does not have */
async function keepable(req, res) {
  if (!res || !res.ok) return false;
  var u = new URL(req.url).pathname.slice(new URL("./", self.location).pathname.length);
  if (FILES && FILES[u]) return !!(await verified(res.clone(), u));
  return /\.html$/.test(u) || !/^text\/html/.test(res.headers.get("Content-Type") || "");
}

self.addEventListener("install", function (e) {
  e.waitUntil((async function () {
    var cache = await caches.open(STATIC_CACHE);
    if (FILES) {
      for (var go = 0; go < 3; go++) { await installWhole(cache); if (await isWhole()) return; cache = await caches.open(STATIC_CACHE); }
      throw new Error("Not updated: this release's files were cleared while they were being stored");
    }
    /* a checkout, not a deploy: nothing to check against */
    var res = await fetch("index.html", { cache: "no-cache" });
    if (!res.ok) throw new Error("shell fetch failed: " + res.status);
    var html = await res.text();
    await cache.put("index.html", new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } }));
    /* individually, tolerating misses — js/env.local.js is gitignored and
       absent on a fresh checkout; its 404 must not fail the whole install */
    await Promise.all(shellFiles(html).map(function (u) {
      return cache.add(u).catch(function () { return null; });
    }));
  })());
  /* deliberately NO self.skipWaiting() — see header */
});

self.addEventListener("activate", function (e) {
  e.waitUntil((async function () {
    var names = await caches.keys(), mine = names.indexOf(STATIC_CACHE), newer = !!(self.registration.installing || self.registration.waiting);
    await Promise.all(names.map(function (n, i) {
      /* made after this one while another worker installs or waits: the next release's */
      if (newer && mine !== -1 && i > mine && n.indexOf("kos-static-") === 0) return null;
      if (n.indexOf("kos-") === 0 && n.indexOf("kos-csharp-") !== 0 && n.indexOf("kos-python-") !== 0 && n !== STATIC_CACHE && n !== RUNTIME_CACHE && n !== PDF_CACHE && n !== SHARE_INBOX && n !== SQLITE_CACHE) return caches.delete(n);
      return null;
    }));
    await self.clients.claim();
  })());
});

self.addEventListener("message", function (e) {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});

/* A tapped device notification (core/notify.js shows them through this
   registration so an installed phone app gets them): focus an open
   client and hand it the view to show, or open one on the route. */
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var data = (e.notification && e.notification.data) || {};
  e.waitUntil((async function () {
    var clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    /* the router's own address when the notice carries one (audit SH-30);
       only a "#/…" route, never a URL */
    var hash = typeof data.hash === "string" && /^#\/[\w\-./%~!'()*]*$/.test(data.hash) ? data.hash
      : data.view ? "#/" + data.view + (data.arg != null && typeof data.arg !== "object" ? "/" + data.arg : "") : "";
    if (clients.length) {
      var c = clients[0];
      try { await c.focus(); } catch (err) { /* focus can be refused */ }
      c.postMessage({ type: "kos-open", view: data.view || null, arg: data.arg == null ? null : data.arg });
      return;
    }
    if (self.clients.openWindow) await self.clients.openWindow("./" + hash);
  })());
});

/* Closed-app delivery (roadmap 5.7, docs/server-runner-plan.md §5): the
   runner's Web Push carries one notification the device published in its
   outlook, under the ledger's own id as the tag, so a repeat replaces
   rather than stacks. A tap is the notificationclick above. */
self.addEventListener("push", function (e) {
  var m = {};
  try { m = e.data ? e.data.json() : {}; } catch (err) { m = {}; }
  if (!m || !m.title) return;
  e.waitUntil(self.registration.showNotification(String(m.title).slice(0, 200), {
    body: String(m.body || "").slice(0, 300), tag: m.id || undefined,
    icon: "icons/icon-192.png", badge: "icons/icon-192.png",
    data: { view: m.view || null, arg: m.arg == null ? null : m.arg, hash: typeof m.hash === "string" ? m.hash : null }
  }));
});

/* Background Sync (progressive enhancement — correctness never depends on
   it; cloudsync retries on online/boot/focus/manual regardless). The engine
   lives in the page, so the event just nudges any open client. */
self.addEventListener("sync", function (e) {
  if (e.tag !== "kos-cloud-sync") return;
  e.waitUntil((async function () {
    var clients = await self.clients.matchAll({ type: "window" });
    clients.forEach(function (c) { c.postMessage({ type: "kos-cloud-sync" }); });
  })());
});

function staleWhileRevalidate(e, cacheName) {
  e.respondWith((async function () {
    var cache = await caches.open(cacheName);
    var cached = await cache.match(e.request, { ignoreSearch: false });
    var refresh = fetch(e.request).then(function (res) {
      if (res && (res.ok || res.type === "opaque")) cache.put(e.request, res.clone());
      return res;
    }).catch(function () { return null; });
    if (cached) { e.waitUntil(refresh); return cached; }
    var fresh = await refresh;
    if (fresh) return fresh;
    return new Response("", { status: 504, statusText: "offline" });
  })());
}

/* SHARE TO KURENAIOS (files plan §6, the Web Share Target API: Chrome on
   Android and desktop; iOS Safari has none). The one POST the worker
   answers: the shared files are filed under the `kos-share-inbox` cache —
   a hand-off, never a cached request (invariant 37) — and the page opens
   Files, which takes them in once (KOS.files.takeShared). */
var SHARE_INBOX = "kos-share-inbox";
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "POST" || !/\/share-target$/.test(new URL(req.url).pathname)) return;
  e.respondWith((async function () {
    try {
      var form = await req.formData(), cache = await caches.open(SHARE_INBOX), files = form.getAll("files"), n = 0;
      for (var i = 0; i < files.length; i++) {
        var f = files[i];
        if (!f || typeof f === "string" || !f.size) continue;
        await cache.put(new Request("./share-inbox/" + Date.now() + "-" + (n++)), new Response(f, { headers: { "content-type": f.type || "application/octet-stream", "x-name": encodeURIComponent(f.name || "Shared file") } }));
      }
    } catch (err) { /* nothing shared survives a bad form */ }
    return Response.redirect("./index.html#/files", 303);
  })());
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;                       // mutations: untouched
  var url = new URL(req.url);

  if (url.origin !== self.location.origin) {
    /* only known static CDNs are cached; APIs (Supabase/AniList/VNDB/books)
       and cover art pass straight through — never into Cache Storage */
    if (CDN_HOSTS.indexOf(url.hostname) !== -1) staleWhileRevalidate(e, RUNTIME_CACHE);
    return;
  }

  var rt = /\/assets\/code\/runtime\/([^/]+)\//.exec(url.pathname);
  var py = /\/assets\/code\/python\/([^/]+)\//.exec(url.pathname);
  var sq = /\/assets\/code\/sqlite\//.test(url.pathname);
  if (/\/assets\/pdf\//.test(url.pathname)) {
    e.respondWith((async function () {
      var cache = await caches.open(PDF_CACHE);
      var hit = await cache.match(req);
      if (hit) return hit;
      var res = await fetch(req);
      if (await keepable(req, res)) cache.put(req, res.clone());
      return res;
    })());
    return;
  }
  if (rt || sq || py) {
    e.respondWith((async function () {
      var cache = await caches.open(sq ? SQLITE_CACHE : py ? "kos-python-" + py[1] : "kos-csharp-" + rt[1]);
      var hit = await cache.match(req);
      if (hit) return hit;
      var res = await fetch(req);
      if (await keepable(req, res)) cache.put(req, res.clone());
      return res;
    })());
    return;
  }

  if (req.mode === "navigate") {
    e.respondWith((async function () {
      var cache = await caches.open(STATIC_CACHE);
      if (!DEV_HOST) {
        var shell = await cache.match("index.html");
        if (shell) return shell;
      }
      try {
        var fresh = await fetch(req);
        if (fresh && fresh.ok && (!FILES || await verified(fresh.clone(), "index.html"))) cache.put("index.html", fresh.clone());
        return fresh;
      } catch (err) {
        var cached = await cache.match("index.html");
        if (cached) return cached;
        throw err;
      }
    })());
    return;
  }

  e.respondWith((async function () {
    var cache = await caches.open(STATIC_CACHE), hit = DEV_HOST ? null : await cache.match(req);
    if (hit) return hit;
    try {
      var res = await fetch(req);
      if (await keepable(req, res)) cache.put(req, res.clone());
      return res;
    } catch (err) {
      return (await cache.match(req)) || new Response("", { status: 504, statusText: "offline" });
    }
  })());
});

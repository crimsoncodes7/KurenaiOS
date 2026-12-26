/* Kurenai OS — modules/crview.js · KOS.crView
   The Portfolio's full-size viewer, and sharing one piece (invariant 156).

     open(id, space)   a picture fitted to the window (fit, 100%, pinch, wheel,
                       the buttons, a drag to pan), a text in a reading column, a
                       link with its address; the pieces beside it in that space's
                       Portfolio by button, arrow key or swipe; Details is the
                       dialog the Practice Log opens.
     share(work, file) what a press on "Share or save" would send, or null:
                       {kind, blob, name, line} for a picture (its own bytes, less
                       what a camera writes beside it: bare()) or a text, {kind: "link", url, line} for a link. PURE.

   ONLY A PORTFOLIO PIECE can be shared, one at a time, by that press: a work
   that was never promoted, or has been taken out since, gives null here, so
   nothing on the page can send it. What goes is the piece alone (its title is
   the file's name); nothing is uploaded, stored, logged or paid.          */
(function () {
  "use strict";
  var KOS = window.KOS, el = KOS.ui.el;
  function CR() { return KOS.creatives; }
  function announce(m) { if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce(m); }
  function btn(text, hook, fn, cls, label) { return el("button", { type: "button", class: cls || "k-btn", "data-ui": hook, text: text, "aria-label": label || null, onclick: fn }); }
  function show(n, on) { if (on) n.removeAttribute("hidden"); else n.setAttribute("hidden", ""); }

  /* ---------------- what is shared ---------------- */
  var EXT = { "image/jpeg": "jpg", "image/svg+xml": "svg", "image/x-icon": "ico", "image/vnd.microsoft.icon": "ico" };
  function fileName(title, ext) {
    var t = String(title || "").replace(/[\u0000-\u001f\/\\:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80).replace(/^[. ]+|[. ]+$/g, "");
    return (t || "Untitled") + "." + ext;
  }
  /* a data: address → the bytes it was read from */
  function bytesOf(url) {
    var m = /^data:([^;,]*)((?:;[^;,]*)*),([\s\S]*)$/.exec(String(url || "")); if (!m) return null;
    try {
      var s = /;base64/i.test(m[2]) ? atob(m[3]) : unescape(m[3]), a = new Uint8Array(s.length);
      for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
      return a;
    } catch (e) { return null; }
  }
  /* A PHOTO CARRIES MORE THAN THE PICTURE: where and when it was taken, the camera, a thumbnail of
     the whole frame. bare(bytes) leaves that out of a JPEG, PNG or WebP without touching the
     picture (a JPEG's turn is kept), or gives null for a kind it cannot read (HEIC). */
  function be(a, i) { return a[i] * 256 + a[i + 1]; }
  function tag4(a, i) { return String.fromCharCode(a[i], a[i + 1], a[i + 2], a[i + 3]); }
  /* 1..8 from an Exif block, 1 when it says nothing */
  function turnOf(a, at, end) {
    var t = at + 6, le = a[t] === 0x49;
    function n2(i) { return i + 1 < end ? (le ? a[i] + a[i + 1] * 256 : be(a, i)) : 0; }
    function n4(i) { return le ? n2(i) + n2(i + 2) * 65536 : n2(i) * 65536 + n2(i + 2); }
    var d = t + n4(t + 4), n = n2(d);
    for (var i = 0; i < n && d + 14 + 12 * i <= end; i++) if (n2(d + 2 + 12 * i) === 0x0112) { var v = n2(d + 10 + 12 * i); return v > 0 && v < 9 ? v : 1; }
    return 1;
  }
  function bareJpeg(a) {
    var out = [a.subarray(0, 2)], i = 2, turn = 1;
    while (i + 3 < a.length) {
      if (a[i] !== 0xff) { i++; continue; }
      var m = a[i + 1];
      if (m === 0xff) { i++; continue; }
      if (m === 0xd9) { out.push(a.subarray(i, i + 2)); i = a.length; break; }      // what follows the end is another picture
      if (m === 0 || m === 1 || m >= 0xd0 && m <= 0xd8) { i += 2; continue; }
      var end = Math.min(a.length, i + 2 + be(a, i + 2)), p = i + 4;
      if (m === 0xe1 && tag4(a, p) === "Exif") turn = turnOf(a, p, end);
      var keep = m < 0xe0 || m === 0xe0 && tag4(a, p) === "JFIF" || m === 0xe2 && tag4(a, p) === "ICC_" || m === 0xee && tag4(a, p) === "Adob";
      if (m === 0xda) { while (end + 1 < a.length && !(a[end] === 0xff && a[end + 1] !== 0 && a[end + 1] !== 0xff && !(a[end + 1] >= 0xd0 && a[end + 1] <= 0xd7))) end++; if (end + 1 >= a.length) end = a.length; }
      if (keep) out.push(a.subarray(i, end));
      i = end;
    }
    if (i < a.length) out.push(a.subarray(i));
    if (turn > 1) out.splice(1, 0, new Uint8Array([0xff, 0xe1, 0, 34, 69, 120, 105, 102, 0, 0, 77, 77, 0, 42, 0, 0, 0, 8, 0, 1, 1, 18, 0, 3, 0, 0, 0, 1, 0, turn, 0, 0, 0, 0, 0, 0]));
    return out;
  }
  function barePng(a) {
    var out = [a.subarray(0, 8)], ok = /^([A-Z]...|tRNS|cHRM|gAMA|iCCP|sBIT|sRGB|cICP|bKGD|pHYs|hIST|sPLT|acTL|fcTL|fdAT)$/;
    for (var i = 8; i + 12 <= a.length;) {
      var t = tag4(a, i + 4), end = Math.min(a.length, i + 12 + be(a, i) * 65536 + be(a, i + 2));
      if (ok.test(t)) out.push(a.subarray(i, end));
      i = t === "IEND" ? a.length : end;
    }
    return out;
  }
  function bareWebp(a) {
    var out = [a.slice(0, 12)], n = 4;
    for (var i = 12; i + 8 <= a.length;) {
      var t = tag4(a, i), len = a[i + 4] + a[i + 5] * 256 + a[i + 6] * 65536 + a[i + 7] * 16777216, end = Math.min(a.length, i + 8 + len + len % 2);
      if (/^(VP8[ LX]|ALPH|ANIM|ANMF|ICCP)$/.test(t)) { var c = a.slice(i, end); if (t === "VP8X") c[8] &= 0xf3; out.push(c); n += c.length; }
      i = end;
    }
    for (var k = 0; k < 4; k++) out[0][4 + k] = Math.floor(n / Math.pow(256, k)) % 256;
    return out;
  }
  function bare(a) {
    if (a[0] === 0xff && a[1] === 0xd8) return bareJpeg(a);
    if (a[0] === 0x89 && tag4(a, 0).slice(1) === "PNG") return barePng(a);
    if (tag4(a, 0) === "RIFF" && tag4(a, 8) === "WEBP") return bareWebp(a);
    return null;
  }
  function sizeWords(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }
  function address(w) { return w.kind === "link" && /^https?:\/\//i.test(w.url || "") ? w.url : null; }
  function share(w, f) {
    if (!w || !w.portfolio) return null;
    if (address(w)) return { kind: "link", url: w.url, line: "What is shared: this link's address, and nothing else." };
    var raw = f && f.dataUrl ? bytesOf(f.dataUrl) : null;
    if (raw) {
      var type = (/^data:([^;,]+)/.exec(f.dataUrl) || [])[1] || "image/png", clean = bare(raw), pic = new Blob(clean || [raw], { type: type });
      var more = pic.size !== raw.length ? " The place, time and camera details in the file are left out." : clean || /svg|gif|bmp|icon/.test(type) ? "" : " A photo of this kind can carry the place and time it was taken.";
      var x = EXT[pic.type] || String(pic.type).replace(/^image\//, "").replace(/[^a-z0-9]/gi, "").toLowerCase() || "png";
      return { kind: "image", blob: pic, name: fileName(w.title, x), line: "What is shared: this picture alone, as “" + fileName(w.title, x) + "” (" + sizeWords(pic.size) + ")." + more };
    }
    if (!f || !f.text) return null;
    var md = /\.(md|markdown)$/i.test(f.name || ""), n = fileName(w.title, md ? "md" : "txt");
    return { kind: "text", blob: new Blob([f.text], { type: md ? "text/markdown" : "text/plain" }), name: n, line: "What is shared: this text alone, as “" + n + "”." };
  }
  function shareData(s) {
    if (!navigator.share) return null;
    if (s.kind === "link") return { url: s.url };
    if (!navigator.canShare) return null;
    try { var f = new File([s.blob], s.name, { type: s.blob.type }); return navigator.canShare({ files: [f] }) ? { files: [f] } : null; } catch (e) { return null; }
  }
  function save(s) {
    var u = URL.createObjectURL(s.blob), a = el("a", { href: u, download: s.name, class: "k-ink-file" });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 30000);
  }

  /* ---------------- the picture: fit, zoom and pan ---------------- */
  function picture(stage, img, onZoom, onSwipe) {
    var z = 1, x = 0, y = 0, fitted = true, down = {}, start = null;
    function size() { return { sw: stage.clientWidth, sh: stage.clientHeight, w: img.naturalWidth || img.clientWidth || 1, h: img.naturalHeight || img.clientHeight || 1 }; }
    function fit() { var s = size(); return s.sw && s.sh ? Math.min(1, s.sw / s.w, s.sh / s.h) : 1; }
    function draw() {
      var s = size(), mx = Math.max(0, (s.w * z - s.sw) / 2), my = Math.max(0, (s.h * z - s.sh) / 2);
      x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y));
      img.style.setProperty("--cv-z", z); img.style.setProperty("--cv-x", x + "px"); img.style.setProperty("--cv-y", y + "px");
      KOS.ui.state(stage, "zoomed", !fitted && z > fit());
      onZoom({ z: z, fitted: fitted, min: z <= fit() + 1e-6, max: z >= most() - 1e-6, same: fit() === 1 });
    }
    function most() { return Math.max(4, fit() * 8); }
    /* to a zoom, holding the point of the picture under (px, py), from the stage's middle */
    function to(next, px, py) {
      var f = fit(); next = Math.max(f, Math.min(most(), next));
      px = px || 0; py = py || 0;
      x = px - (px - x) * next / z; y = py - (py - y) * next / z;
      z = next; fitted = next <= f + 1e-6;
      draw();
    }
    function toFit() { z = fit(); x = y = 0; fitted = true; draw(); }
    function mid(e) { var r = stage.getBoundingClientRect(); return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]; }
    function ids() { return Object.keys(down); }
    function pair() { var k = ids(), a = down[k[0]], b = down[k[1]]; return { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1, m: mid({ clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2 }) }; }
    function onDown(e) {
      if (e.button) return;
      down[e.pointerId] = e;
      try { stage.setPointerCapture(e.pointerId); } catch (er) { /* a pointer already gone */ }
      if (ids().length === 2) { var p = pair(); start = { pinch: p.d, z: z }; }
      else start = { px: e.clientX, py: e.clientY, x: x, y: y, touch: e.pointerType !== "mouse", swipe: z <= fit() + 1e-6 };
    }
    function onMove(e) {
      if (!down[e.pointerId] || !start) return;
      down[e.pointerId] = e;
      if (start.pinch) { if (ids().length === 2) { var p = pair(); to(start.z * p.d / start.pinch, p.m[0], p.m[1]); } return; }
      if (start.swipe) return;
      x = start.x + e.clientX - start.px; y = start.y + e.clientY - start.py; draw();
    }
    function onUp(e) {
      if (!down[e.pointerId]) return;
      delete down[e.pointerId];
      var s = start; if (!ids().length) start = null; else if (s && s.pinch) start = { done: true, swipe: true };
      if (e.type === "pointerup" && s && s.swipe && !s.done && s.touch) swiped(e.clientX - s.px, e.clientY - s.py, onSwipe);
    }
    function onWheel(e) { e.preventDefault(); var m = mid(e); to(z * Math.exp(-(e.deltaMode ? e.deltaY * 16 : e.deltaY) * (e.ctrlKey ? 0.01 : 0.002)), m[0], m[1]); }
    stage.addEventListener("pointerdown", onDown); stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerup", onUp); stage.addEventListener("pointercancel", onUp);
    stage.addEventListener("wheel", onWheel, { passive: false });
    toFit();
    return {
      fit: toFit, full: function () { to(1); }, by: function (k) { to(z * k); }, pan: function (dx, dy) { x += dx; y += dy; draw(); },
      zoomed: function () { return !fitted; }, resize: function () { if (fitted) toFit(); else to(z); },
      off: function () { stage.removeEventListener("pointerdown", onDown); stage.removeEventListener("pointermove", onMove); stage.removeEventListener("pointerup", onUp); stage.removeEventListener("pointercancel", onUp); stage.removeEventListener("wheel", onWheel); KOS.ui.state(stage, "zoomed", false); }
    };
  }
  function swiped(dx, dy, go) { if (Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(dy)) go(dx < 0 ? 1 : -1); }

  /* ---------------- the viewer ---------------- */
  function open(wid, space) {
    var list = CR().portfolio(space).map(function (w) { return w.id; }), at = list.indexOf(wid);
    if (at < 0) { if (KOS.crOpenWork) KOS.crOpenWork(wid); return null; }
    var w = null, file = null, pic = null, gen = 0, closed = false;
    var many = list.length > 1;
    var title = el("h2", { class: "k-dialog-title", "data-ui": "ui.dialog-title" });
    var meta = el("p", { class: "k-muted k-cv-meta", "data-ui": "cv.meta" });
    var count = el("span", { class: "k-mono k-muted k-cv-count", "data-ui": "cv.count" });
    var stage = el("div", { class: "k-cv-stage", "data-ui": "cv.stage", tabindex: "0", role: "group" });
    var prev = btn("‹", "cv.prev", function () { go(-1); }, "k-iconbtn", "Previous piece"), next = btn("›", "cv.next", function () { go(1); }, "k-iconbtn", "Next piece");
    var out = btn("−", "cv.zoom-out", function () { if (pic) pic.by(1 / 1.5); }, "k-iconbtn", "Zoom out"), into = btn("+", "cv.zoom-in", function () { if (pic) pic.by(1.5); }, "k-iconbtn", "Zoom in");
    var pct = el("span", { class: "k-mono k-cv-pct", "data-ui": "cv.zoom" });
    var toggle = btn("100%", "cv.zoom-toggle", function () { if (!pic) return; if (pic.zoomed()) pic.fit(); else pic.full(); }, "k-btn k-btn--sm");
    var zoom = el("div", { class: "k-cv-zoom", role: "group", "aria-label": "Zoom" }, [out, pct, into, toggle]);
    var details = btn("Details", "cv.details", function () { var id = w.id; close(); if (KOS.crOpenWork) KOS.crOpenWork(id); }, "k-btn k-cv-details");
    var shareBtn = btn("Share or save", "cv.share", function () { panel(sheet.hasAttribute("hidden")); }, "k-btn k-btn--primary");
    shareBtn.setAttribute("data-intent", "primary"); shareBtn.setAttribute("aria-expanded", "false");
    var sheet = el("div", { class: "k-cv-share", "data-ui": "cv.share-panel", role: "group", "aria-label": "Share or save", hidden: "" });
    var x = btn("✕", "cv.close", function () { close(); }, "k-iconbtn", "Close");
    var box = el("div", { class: "k-dialog k-cv", "data-ui": "ui.dialog cv.dialog" }, [
      el("div", { class: "k-dialog-head" }, [el("div", { class: "k-cv-head" }, [title, meta]), count, x]),
      stage, sheet,
      el("div", { class: "k-cv-bar" }, [many ? prev : null, many ? next : null, zoom, details, shareBtn].filter(Boolean))
    ]);
    var overlay = el("div", { class: "k-dialog-overlay", onclick: function (e) { if (e.target === overlay) close(); } }, [box]);
    function close() { overlay.close(); }
    overlay.close = function () { if (closed) return; closed = true; clear(); window.removeEventListener("resize", onSize); overlay.remove(); };
    function onSize() { if (pic) pic.resize(); }
    function clear() { gen++; file = null; if (pic) { pic.off(); pic = null; } }
    function go(d) {
      var n = at + d; if (n < 0 || n >= list.length) return;
      at = n; draw(); announce(title.textContent + ", " + count.textContent);
    }
    function panel(on) {
      var s = on ? share(CR().work(list[at]), file) : null;
      if (!s && sheet.contains(document.activeElement)) shareBtn.focus();
      sheet.innerHTML = "";
      show(sheet, !!s); shareBtn.setAttribute("aria-expanded", String(!!s));
      if (on && !s) { KOS.ui.toast("This piece can't be shared from here.", true); return; }
      if (!s) { if (pic) pic.resize(); return; }
      var data = shareData(s), acts = [];
      /* read again at the press: a piece taken out of the Portfolio meanwhile goes nowhere */
      function still() { var now = CR().work(list[at]); if (now && now.portfolio) return true; panel(false); KOS.ui.toast("This piece isn't in your Portfolio any more, so nothing was shared.", true); return false; }
      if (data) acts.push(btn("Share…", "cv.share-go", function () {
        if (!still()) return;
        navigator.share(data).then(function () { panel(false); }, function (e) { if (!e || e.name !== "AbortError") KOS.ui.toast("Sharing didn't work here. " + (s.kind === "link" ? "Copy the link" : "Save it") + " instead.", true); });
      }, "k-btn k-btn--primary"));
      acts.push(s.kind === "link" ? btn("Copy the link", "cv.copy", function () {
        if (!still()) return;
        var p = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(s.url) : Promise.reject();
        p.then(function () { panel(false); KOS.ui.toast("Link copied."); }, function () { KOS.ui.toast("The link couldn't be copied. Select it and copy it by hand.", true); });
      }) : btn("Save a copy", "cv.save", function () { if (!still()) return; save(s); panel(false); }));
      sheet.appendChild(el("p", { "data-ui": "cv.what", text: s.line }));
      sheet.appendChild(el("div", { class: "k-cv-share-go" }, acts));
      if (pic) pic.resize();
      acts[0].focus();
    }
    function draw() {
      clear(); panel(false);
      var g = gen;
      w = CR().work(list[at]);
      if (!w) { close(); return; }
      title.textContent = w.title;
      meta.textContent = [w.madeFrom ? "from " + w.madeFrom : null, new Date(w.portfolio || w.at).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })].filter(Boolean).join(" · ");
      count.textContent = many ? (at + 1) + " of " + list.length : "";
      /* the end of the row keeps the keyboard: it moves to the other arrow */
      var onEnd = document.activeElement;
      prev.disabled = at === 0; next.disabled = at === list.length - 1;
      if (onEnd && onEnd.disabled && many) (prev.disabled ? next : prev).focus();
      stage.innerHTML = ""; stage.scrollTop = 0;
      stage.setAttribute("aria-label", w.title);
      stage.setAttribute("data-kind", w.kind);
      show(zoom, false); shareBtn.disabled = true;
      if (address(w)) {
        stage.appendChild(el("div", { class: "k-cv-link" }, [el("span", { class: "k-kicker", text: "Link" }),
          el("a", { class: "k-cv-url", "data-ui": "cv.url", href: w.url, target: "_blank", rel: "noopener noreferrer", text: w.url })]));
        shareBtn.disabled = false;
        return;
      }
      stage.appendChild(el("p", { class: "k-muted k-cv-note", text: "Loading…" }));
      CR().files.get(w.id, function read(err, f) {
        if (closed || g !== gen) return;
        /* a file kept as a blob is read once, so it is shown and shared like any other */
        if (f && f.blob && !f.dataUrl) { var rd = new FileReader(); rd.onloadend = function () { read(null, { dataUrl: rd.result || "", name: f.name }); }; rd.readAsDataURL(f.blob); return; }
        file = f;
        stage.innerHTML = "";
        var src = f && f.dataUrl;
        if (src) {
          var img = el("img", { class: "k-cv-img", "data-ui": "cv.img", alt: w.title, draggable: "false" });
          img.onload = function () {
            if (closed || g !== gen) return;
            show(zoom, true);
            pic = picture(stage, img, function (s) {
              pct.textContent = Math.round(s.z * 100) + "%";
              out.disabled = s.min; into.disabled = s.max;
              toggle.textContent = s.fitted ? "100%" : "Fit"; toggle.setAttribute("aria-label", s.fitted ? "Show at 100%" : "Fit to the window");
              show(toggle, !(s.same && s.fitted));
            }, go);
          };
          img.onerror = function () { if (closed || g !== gen) return; stage.innerHTML = ""; stage.appendChild(el("p", { class: "k-muted k-cv-note", text: "This picture can't be shown here. You can still save it." })); };
          stage.appendChild(img);
          img.src = src;
        } else if (f && f.text) stage.appendChild(el("div", { class: "k-cv-text", "data-ui": "cv.text" }, f.text.split(/\n{2,}/).map(function (p) { return el("p", { text: p }); })));
        else { stage.appendChild(el("p", { class: "k-muted k-cv-note", text: "The file is on another device; the record is here." })); return; }
        shareBtn.disabled = false;
      });
    }
    /* a text is read by scrolling; a swipe across it turns to the next piece */
    var touch = null;
    stage.addEventListener("pointerdown", function (e) { touch = !pic && e.pointerType !== "mouse" ? [e.pointerId, e.clientX, e.clientY] : null; });
    stage.addEventListener("pointerup", function (e) { var t = touch; touch = null; if (t && t[0] === e.pointerId) swiped(e.clientX - t[1], e.clientY - t[2], go); });
    stage.addEventListener("pointercancel", function () { touch = null; });
    box.addEventListener("keydown", function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      var k = e.key, d = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[k];
      /* on a zoomed picture the arrows move over it; everywhere else ← and → turn the piece */
      if (d && pic && pic.zoomed() && e.target === stage) pic.pan(d[0] * 60, d[1] * 60);
      else if (k === "ArrowLeft") go(-1);
      else if (k === "ArrowRight") go(1);
      else if (pic && (k === "+" || k === "=")) pic.by(1.5);
      else if (pic && k === "-") pic.by(1 / 1.5);
      else if (pic && k === "0") pic.fit();
      else return;
      e.preventDefault(); e.stopPropagation();
    });
    window.addEventListener("resize", onSize);
    KOS.ui.openDialog(overlay, { labelledBy: title, initialFocus: stage });
    draw();
    return overlay;
  }

  KOS.crView = { open: open, share: share, fileName: fileName };
})();

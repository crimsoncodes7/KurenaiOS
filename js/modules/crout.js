/* Kurenai OS — modules/crout.js · KOS.crCritiqueOut
   A CRITIQUE FROM A MODEL YOU CHOOSE (invariants 155 and 170): the same
   request Ask Kurenai makes (KOS.creatives.critiqueRequest: the piece, the
   brief, the unit's one skill), copied out by hand, a picture downloaded
   beside it, and the two-part answer pasted back. The app sends nothing.
   The reply is held to the same rule (`stray`): one that judges a later
   skill or compares with professionals is refused. It rates and pays
   nothing, and nothing here writes or finishes a piece.                 */
(function () {
  "use strict";
  var KOS = window.KOS, el = KOS.ui.el, VERSION = "critique/1";
  function CR() { return KOS.creatives; }
  function uid(wid) { return "c-" + wid; }

  function build(rq, wid, words) {
    return ["<instructions>", "You are a kind critic for a complete beginner learning a creative skill for fun. You critique; you never rewrite, redraw, finish or produce any part of the piece. Write to the learner in plain British English.",
      rq.image ? "The learner's picture is attached to this message. If you cannot see one, say so and stop." : null,
      "First say it in words. Then give ONE fenced ```json block exactly as in <answer_format>, with nothing after it.", "</instructions>",
      words ? "<in_their_words>" + esc(words) + "</in_their_words>" : null,
      "<request>", esc(rq.prompt.replace(/\n\nReturn \{"worked"[\s\S]*$/, "").replace("The picture is the learner's piece.", "The attached picture is the learner's piece.")), "</request>",
      "<answer_format>", "```json", '{ "kos": "' + VERSION + '", "pack": "' + uid(wid) + '", "model": "<your model name>",', '  "worked": "<two or three sentences on what worked against this unit\'s bar>",', '  "next": "<ONE thing to try on the next rep, one or two sentences>" }', "```", "</answer_format>"].filter(Boolean).join("\n");
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  /* → {ok, data: {worked, next, model}, errors, warnings} */
  function parse(text, wid, lid) {
    var got = KOS.reviewPack.readJSON(text, VERSION), j = got && got.v, errors = [];
    if (!j) return { ok: false, errors: [got && got.err ? "The JSON block could not be read: " + got.err + "." : "No JSON block was found. Paste the whole reply, including the ```json block at its end."], warnings: [] };
    if (j.kos !== VERSION) errors.push("This reply is not a critique.");
    else if (j.pack != null && j.pack !== uid(wid)) errors.push("This reply is about another piece.");
    var d = { worked: typeof j.worked === "string" ? j.worked.trim().slice(0, 600) : "", next: typeof j.next === "string" ? j.next.trim().slice(0, 400) : "", model: typeof j.model === "string" ? j.model.slice(0, 60) : "" };
    if (!errors.length && !d.worked) errors.push("It does not say what worked.");
    if (!errors.length && CR().stray(d, lid)) errors.push("It judges a skill this unit does not teach yet, or compares you with professionals. Ask it to judge only this unit's skill.");
    return { ok: !errors.length, data: errors.length ? null : d, errors: errors, warnings: j.pack == null && !errors.length ? ["The reply does not say which piece it is about."] : [] };
  }
  function open(wid, opts) {
    opts = opts || {};
    var c = CR().critiqueOf(wid); if (!c) return Promise.resolve(null);
    return KOS.lazy.need(["outside"]).then(function () { return new Promise(function (res) { CR().files.get(wid, function (e, f) { res(f); }); }); }).then(function (f) {
      var rq = CR().critiqueRequest(wid, f), kept = false;
      if (!rq) { KOS.ui.toast("This piece's text or picture is on another device.", true); return null; }
      var files = [];
      if (rq.imageUrl) {
        var ext = { "image/jpeg": "jpg", "image/webp": "webp" }[rq.mime] || "png";
        files.push(el("div", { class: "k-out-row" }, [el("a", { class: "k-btn", "data-ui": "out.file", href: rq.imageUrl, download: "piece." + ext, text: "Download the picture" }), el("span", { class: "k-out-muted", text: "Attach it to your message there." })]));
      }
      return KOS.outUI.hand({ title: "A critique from Claude or Gemini", mark: "評", sub: c.L.id + "·" + c.s.id + " " + c.L.check.skill, hook: "out.critique",
        sections: rq.sections.map(function (s, i) { return { id: "s" + i, label: s.h, always: true }; }), files: files,
        wordsHint: "Optional: what you were trying to do", notSent: "The app sends nothing: this leaves only when you paste it. Not in it: " + rq.notSent,
        build: function (on, words) { return build(rq, wid, String(words || "").trim()); },
        read: function (text) {
          var r = parse(text, wid, c.L.id);
          if (!r.ok) return r;
          var pin = r.data.next ? el("input", { type: "checkbox", class: "k-box", "data-ui": "out.pin" }) : null;
          if (pin) pin.checked = true;
          return { ok: true, warnings: r.warnings, label: function () { return "Keep with this rep"; },
            nodes: [el("ul", { class: "k-out-advice" }, [el("li", {}, [el("b", { text: "What worked" }), el("span", { text: r.data.worked })]), r.data.next ? el("li", {}, [el("b", { text: "One thing to try on the next rep" }), el("span", { text: r.data.next })]) : null].filter(Boolean)),
              pin ? el("label", { class: "k-out-part" }, [pin, el("span", { class: "k-out-parttxt" }, [el("b", { text: "Show the tip on my next rep" })])]) : null].filter(Boolean),
            commit: function (finish) {
              kept = !!CR().keepCritique(wid, r.data);
              if (kept && pin && pin.checked) CR().pinTip(c.L.id, c.s.id, r.data.next);
              finish({ nodes: [el("p", { class: "k-out-summary", "data-ui": "out.result", text: kept ? "Kept with this rep." : "This piece is no longer here." })], say: kept ? "Critique kept." : "" });
            } };
        },
        keep: uid(wid),
        onDone: function () { if (kept) { if (opts.onKept) opts.onKept(); else KOS.rerender(); } } });
    }).catch(function (e) { if (window.console) console.error("[crout]", e); KOS.ui.toast("This could not be loaded. Check the connection and try again.", true); return null; });
  }
  KOS.crCritiqueOut = { open: open, build: build, parse: parse, VERSION: VERSION };
})();

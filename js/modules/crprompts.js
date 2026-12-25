/* Kurenai OS — modules/crprompts.js (KOS.crPrompts)
   Writing's Prompts (#/creatives/writing/prompts): a person, a place, a want and a rule, drawn from
   four authored lists. Original to this app and never AI's: Kurenai critiques, it never creates
   (invariant 155). A prompt is four numbers, [who, where, want, rule]; the day's is the date's, so
   it is the same all day. "Start a draft" opens the Writing Desk with the prompt beside the page,
   out of the word count. A prompt pays nothing and is not a study.                               */
(function () {
  "use strict";
  var el = KOS.ui.el;
  var LISTS = [
    ["Who", ["a night-shift baker", "a lift engineer who hates heights", "the last pupil at a village school", "a retired stunt double", "a girl who repairs umbrellas", "a ferry captain on his final crossing",
      "twins who no longer speak", "a piano tuner with one deaf ear", "a new teacher nobody has noticed yet", "a courier who reads the postcards", "a lighthouse keeper's grandson", "the understudy",
      "a chess player who has started losing", "a florist working alone in December", "a boy who has just moved house", "a translator who changed one word", "a museum guard on her first night", "a swimmer who is afraid of the sea",
      "someone wearing a borrowed uniform", "a radio host with one listener"]],
    ["Where", ["on a train that has stopped between stations", "in a laundrette at two in the morning", "in a greenhouse during a storm", "on the roof of a closed school", "in a shop that sells only clocks", "at a bus stop with no timetable",
      "in the kitchen, during someone else's party", "in a hotel out of season", "on a frozen lake", "in the back row of an empty cinema", "at a wedding, by the coats", "in a library that is being packed away",
      "on a ferry in thick fog", "in a lift with the lights off", "at a night market in the rain", "in a car with the engine still warm", "in a flat with no furniture yet", "under a bridge at low tide",
      "in the waiting room of a vet", "on the last day of a fair"]],
    ["Wants", ["to return something before anyone notices", "to be asked to stay", "to say sorry without using the word", "to finish before the lights come on", "to find out who has been leaving the notes", "to keep a promise that no longer makes sense",
      "to be mistaken for somebody else", "to sell the one thing they love", "to get home without being seen", "to win, once", "to tell the truth and be thought joking", "to give back a key",
      "to hear a voice they have forgotten", "to be left alone, until they are", "to stop a stranger making the same mistake", "to deliver bad news gently", "to prove it was always there", "to leave without a goodbye",
      "to swap places for an hour", "to hide how much it matters"]],
    ["Your rule", ["Start with something ending.", "Nobody says what they want.", "One object appears three times.", "No sentence longer than twelve words.", "Only what can be heard, never what can be seen.", "It all happens in five minutes.",
      "The weather changes once, and it matters.", "Write it in the present tense.", "Someone lies in the first line of dialogue.", "Never name the feeling.", "End one moment before the reader expects.", "Use no adjectives in the first paragraph.",
      "The most important thing is said by a child.", "Give the place a smell.", "Somebody laughs at the wrong time.", "Use one question, and leave it unanswered."]]
  ];
  var FIRST = ["The key still turned, which was the first surprise.", "Nobody had told the dog.", "By the time the soup was cold, there were nine of us.", "He kept the receipt for eleven years.", "The second time the phone rang, she picked it up and said nothing.",
    "There was one chair too many.", "It is easier to steal a boat than you would think.", "Mum had labelled everything except the box.", "The sign had said No Entry, but it had said it politely.", "I was winning until they explained the rules.",
    "Snow makes everyone a stranger.", "The photograph was of our house, taken from inside.", "On Thursdays the old man bought two tickets.", "Whoever had cut the hedge had been very angry.", "She was dressed for a different ending.", "The lights went out in order, left to right."];

  /* a whole-number hash of a word: the same day, the same prompt */
  function hash(t) { var x = 2166136261; String(t).split("").forEach(function (c) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); }); return (x ^ x >>> 13) >>> 0; }
  function day(iso) { iso = iso || KOS.srs.todayISO(); return LISTS.map(function (l, i) { return hash(iso + "|" + l[0] + i) % l[1].length; }); }
  function other(i, now) { var n = LISTS[i][1].length, k = Math.floor(Math.random() * (n - 1)); return k >= now ? k + 1 : k; }
  function random(at) { return (at || day()).map(function (v, i) { return other(i, v); }); }
  /* a stored prompt read back: anything out of the lists falls to the first line */
  function valid(at) { return LISTS.map(function (l, i) { var v = Array.isArray(at) ? at[i] : 0; return v >= 0 && v < l[1].length ? Math.floor(v) : 0; }); }
  function parts(at) { return valid(at).map(function (v, i) { return LISTS[i][1][v]; }); }
  function words(at) { var p = parts(at); return p[0].charAt(0).toUpperCase() + p[0].slice(1) + ", " + p[1] + ", wants " + p[2] + ". " + p[3]; }
  function view(at) {
    var p = parts(at);
    return el("div", { class: "k-cr-prompt", "data-ui": "cr.prompt-view" }, [
      el("p", { class: "k-cr-prompt-t", text: p[0].charAt(0).toUpperCase() + p[0].slice(1) + ", " + p[1] + ", wants " + p[2] + "." }),
      el("p", { class: "k-cr-prompt-r", text: p[3] })
    ]);
  }
  var busy = false;
  function draft(rec) {
    if (busy) return;
    busy = true;
    KOS.crWrite.create(rec, function (id) {
      busy = false;
      if (id) KOS.show("creatives", { space: "writing", page: "write", id: id }); else KOS.ui.toast("Drafts can't be kept on this device.", true);
    });
  }
  function start(at) { var p = parts(at); draft({ title: p[0].charAt(0).toUpperCase() + p[0].slice(1), prompt: valid(at) }); }

  function page(main) {
    var memo = KOS.view && KOS.view.memo ? KOS.view.memo("cr.prompt", function () { return { at: day() }; }) : { at: day() };
    var box = el("div", { class: "k-cr-promptbox" }), rows = el("div", { class: "k-cr-promptrows", role: "group", "aria-label": "Change one part" });
    function paint(focus) {
      box.innerHTML = ""; box.appendChild(view(memo.at));
      rows.innerHTML = "";
      LISTS.forEach(function (l, i) {
        rows.appendChild(el("div", { class: "k-cr-promptrow" }, [el("span", { class: "k-kicker", text: l[0] }), el("span", { text: parts(memo.at)[i] }),
          el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "cr.prompt-change", "aria-label": "Change: " + l[0], text: "Change", onclick: function () { memo.at = memo.at.slice(); memo.at[i] = other(i, memo.at[i]); paint(i); say(parts(memo.at)[i]); } })]));
      });
      if (focus != null) { var b = rows.querySelectorAll("button")[focus]; if (b) b.focus(); }
    }
    function say(t) { if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce(t); }
    paint();
    var iso = KOS.srs.todayISO(), from = hash(iso) % FIRST.length;
    var lines = [0, 1, 2, 3, 4, 5].map(function (i) { return FIRST[(from + i * 5) % FIRST.length]; });
    main.appendChild(el("div", { class: "k-cr-prompts", "data-ui": "cr.prompts" }, [
      el("section", { class: "k-card k-cr-promptcard", "aria-label": "The prompt" }, [box, rows,
        el("div", { class: "k-cr-daily-go" }, [
          el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "cr.prompt-start", text: "Start a draft", onclick: function () { start(memo.at); } }),
          el("button", { type: "button", class: "k-btn", "data-ui": "cr.prompt-another", text: "New prompt", onclick: function () { memo.at = random(memo.at); paint(); say(words(memo.at)); } })])]),
      el("section", { class: "k-card k-cr-firstlines", "aria-label": "First lines for today" }, [
        el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "First lines" }), el("span", { class: "k-card-meta", text: "today's six" })]),
        el("div", { class: "k-cr-linelist" }, lines.map(function (t) {
          return el("button", { type: "button", class: "k-cr-line", "data-ui": "cr.first-line", "aria-label": "Start a draft from: " + t, onclick: function () { draft({ title: t.length > 60 ? t.slice(0, 57) + "…" : t.replace(/\.$/, ""), text: t + " " }); } }, [
            el("span", { text: t }), el("span", { "aria-hidden": "true", text: "›" })]);
        }))])
    ]));
  }

  KOS.crPrompts = { LISTS: LISTS, FIRST: FIRST, day: day, random: random, parts: parts, words: words, view: view, start: start, page: page };
})();

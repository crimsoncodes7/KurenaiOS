/* Kurenai OS — labs/memory.js (KOS.memory)
   The pure half of Mind's three memory labs (Y1; docs/mind-plan.md §8.1, §8.2, invariant 141): the
   word lists, the two scenes and every sum. No store and no DOM; the views are KOS.mindSelf.

   order   LISTS (15 plain words each) · shuffle(list, rnd) · score(shown, typed)
           → { got: [15 × bool], thirds: [first five, middle five, last five], n, repeats, extra, slips }
           Case, spaces, accents, a plural and one slip in the spelling are forgiven: this is a test of
           memory, not of spelling. `slips` says which ([typed, word]); `extra` is what was not on the list.
   scene   SCENES (two, each with six questions and twelve statements) · deal(scene, rnd) picks the
           three details the questions will slip in; the other three are asked about plainly, so the
           same false details are a fair comparison · tally(deal, answers)
   curve   bins(rows) → reviews by days since the last one, each { t, n, ok, pct } · needs(b) → how
           many more reviews before it says anything (invariant 76)                              */
(function (root) {
  "use strict";

  /* ================= order: a word list and free recall ================= */
  /* short, plain, neutral nouns, all singular; no two on a list go together */
  var LISTS = [
    ["candle", "river", "button", "ladder", "pepper", "violin", "carpet", "tunnel", "pencil", "garden", "helmet", "magnet", "acorn", "statue", "lemon"],
    ["window", "basket", "engine", "feather", "bottle", "island", "hammer", "ticket", "mirror", "tractor", "pillow", "onion", "lantern", "bridge", "jacket"],
    ["kettle", "forest", "wallet", "anchor", "cushion", "planet", "spanner", "biscuit", "curtain", "whistle", "chimney", "envelope", "saddle", "drum", "mushroom"],
    ["table", "rocket", "sponge", "castle", "needle", "orange", "shovel", "calendar", "marble", "bicycle", "parcel", "fountain", "trumpet", "suitcase", "cloud"]
  ];
  function shuffle(list, rnd) {
    var a = list.slice(), r = rnd || Math.random;
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /* letters only, lower case: "  Can dle " and "3. candle" are both candle */
  function plain(s) { return String(s == null ? "" : s).normalize("NFKD").toLowerCase().replace(/[^a-z]/g, ""); }
  function plurals(w) {
    var out = [w, w + "s"];
    if (/(s|x|z|ch|sh|o)$/.test(w)) out.push(w + "es");
    if (/[^aeiou]y$/.test(w)) out.push(w.slice(0, -1) + "ies");
    if (/fe?$/.test(w)) out.push(w.replace(/fe?$/, "ves"));
    return out;
  }
  function same(a, b) { return !!a && !!b && (plurals(a).indexOf(b) >= 0 || plurals(b).indexOf(a) >= 0); }
  /* one letter wrong, missing or too many, or two next to each other swapped; never the first letter
     (candle, handle), and never in a short word */
  function near(w, typed) {
    if (w.length < 5 || typed.length < 5 || w === typed || w.charAt(0) !== typed.charAt(0) || Math.abs(w.length - typed.length) > 1) return false;
    var i = 0, a = w.length, b = typed.length;
    while (i < a && i < b && w.charAt(i) === typed.charAt(i)) i++;
    if (a !== b) return a > b ? w.slice(i + 1) === typed.slice(i) : w.slice(i) === typed.slice(i + 1);
    return w.slice(i + 1) === typed.slice(i + 1) ||
      (w.charAt(i) === typed.charAt(i + 1) && w.charAt(i + 1) === typed.charAt(i) && w.slice(i + 2) === typed.slice(i + 2));
  }
  /* which word on the list this is: as spelt, else the only one it is a slip away from; -1 for none */
  function find(words, w) {
    var i, hit = [];
    for (i = 0; i < words.length; i++) if (same(words[i], w)) return { i: i, slip: false };
    words.forEach(function (x, k) { if (plurals(x).some(function (p) { return near(p, w); })) hit.push(k); });
    return hit.length === 1 ? { i: hit[0], slip: true } : { i: -1, slip: false };
  }
  /* one word a line; a comma works too, and a line of several words is read word by word when it is
     not one word as a whole ("a candle and the river" is candle and river) */
  var SMALL = /^(a|an|the|and|or|then)$/;
  function lines(typed, words) {
    var out = [];
    String(typed == null ? "" : typed).split(/[\n\r,;/&+]+/).forEach(function (l) {
      var whole = plain(l), parts = l.trim().split(/\s+/).filter(function (p) { return plain(p) && !SMALL.test(plain(p)); });
      function on(w) { return find(words, w).i >= 0; }
      if (!whole) return;
      if (!on(whole) && parts.length > 1 && parts.some(function (p) { return on(plain(p)); })) parts.forEach(function (p) { out.push({ w: plain(p), t: p }); });
      else out.push({ w: whole, t: l.trim().replace(/^[\d.)\s]+/, "") || whole });
    });
    return out;
  }
  function score(shown, typed) {
    var words = shown.map(plain), got = words.map(function () { return false; }), repeats = 0, extra = [], seen = [], slips = [];
    lines(typed, words).forEach(function (x) {
      var f = find(words, x.w), i = f.i;
      if (i >= 0) { if (got[i]) repeats++; else if (f.slip) slips.push([x.t, shown[i]]); got[i] = true; return; }
      if (seen.some(function (w) { return same(w, x.w); })) { repeats++; return; }
      seen.push(x.w); extra.push(x.t);
    });
    var third = words.length / 3, thirds = [0, 0, 0];
    got.forEach(function (g, i) { if (g) thirds[Math.floor(i / third)]++; });
    return { got: got, thirds: thirds, n: thirds[0] + thirds[1] + thirds[2], repeats: repeats, extra: extra, slips: slips };
  }

  /* ================= scene: a detail that came from a question ================= */
  /* ask: a question about something the scene really says (`o`, the first option is right). `plain`
     asks it as it is; `slip` asks it with `said`, a detail the scene never gave, taken for granted.
     claim: the statement about that detail in the test. real: statements the scene does make.
     key: the words that must not be (ask) or must be (real) in the scene's text. */
  var SCENES = [
    { id: "library", t: "The wrong book", text: [
        "It is ten to five on a Thursday. Amina hurries into the town library with a heavy rucksack. She puts a book on the returns desk and goes upstairs to look for a seat.",
        "The librarian, a tall man with a grey beard, opens the book to check it in. He frowns. It is not a library book at all. It is somebody's diary.",
        "He asks a boy in a school blazer to mind the desk, and starts up the stairs. Halfway, he meets Amina coming down with a library book in her hand, looking worried.",
        "They both start to laugh. They swap the two books. On her way out, Amina buys a hot chocolate from the machine by the door."],
      ask: [
        { plain: "After Amina put the book on the desk, where did she go?", slip: "After Amina put the book and her wet umbrella on the desk, where did she go?", said: "her wet umbrella", o: ["Upstairs", "To the machine", "Back outside"], claim: "Amina had an umbrella.", key: ["umbrella", "wet"] },
        { plain: "What did the librarian find when he opened the book?", slip: "What did the librarian find when he put on his glasses and opened the book?", said: "put on his glasses", o: ["It was a diary", "It was overdue", "A page was torn"], claim: "The librarian wore glasses.", key: ["glasses"] },
        { plain: "What was the boy asked to do?", slip: "What was the boy who was reading a comic asked to do?", said: "reading a comic", o: ["Mind the desk", "Carry the bag", "Call Amina"], claim: "The boy was reading a comic.", key: ["comic", "reading"] },
        { plain: "Whose diary was it?", slip: "Whose red diary was it?", said: "red", o: ["Amina's", "The boy's", "The librarian's"], claim: "The diary was red.", key: ["red "] },
        { plain: "Where did the librarian meet Amina?", slip: "Where did the librarian meet Amina, after the phone on the desk rang?", said: "the phone on the desk rang", o: ["On the stairs", "By the window", "At the door"], claim: "The phone on the desk rang.", key: ["phone", "rang"] },
        { plain: "What did Amina buy on her way out?", slip: "What did Amina buy on her way out, after she dropped her coins?", said: "she dropped her coins", o: ["Hot chocolate", "A bottle of water", "Crisps"], claim: "Amina dropped some coins.", key: ["coin", "dropped"] }
      ],
      real: [["It was a Thursday.", "Thursday"], ["Amina carried a rucksack.", "rucksack"], ["The librarian had a beard.", "beard"], ["The boy wore a school blazer.", "blazer"], ["Amina looked worried.", "worried"], ["The drinks machine was by the door.", "machine by the door"]] },
    { id: "cafe", t: "Two plates", text: [
        "It is Saturday morning in a small café near the station. Daniel orders cheese on toast and a pot of tea, and sits beside the piano. A woman in a yellow coat orders next. She sits by the door with her dog.",
        "After a while the waiter comes out with two plates. He puts pancakes in front of Daniel, and carries the cheese on toast to the woman.",
        "Daniel looks at the pancakes. The woman looks at the toast. The dog looks at both.",
        "Then the waiter puts a hand to his forehead. He has been holding the order slip upside down, and a 6 has turned into a 9. The plates are swapped, and Daniel gets a free biscuit."],
      ask: [
        { plain: "Where did Daniel sit?", slip: "Where did Daniel sit to read his newspaper?", said: "read his newspaper", o: ["Beside the piano", "By the door", "By the window"], claim: "Daniel had a newspaper.", key: ["newspaper", "read"] },
        { plain: "Where did the woman sit?", slip: "Where did the woman in the straw hat sit?", said: "in the straw hat", o: ["By the door", "Beside the piano", "By the window"], claim: "The woman wore a hat.", key: ["straw", " hat"] },
        { plain: "What did the waiter put in front of Daniel?", slip: "What did the waiter in the striped apron put in front of Daniel?", said: "in the striped apron", o: ["Pancakes", "Cheese on toast", "Soup"], claim: "The waiter wore a striped apron.", key: ["apron", "striped"] },
        { plain: "What did Daniel look at when his plate came?", slip: "With the radio playing, what did Daniel look at when his plate came?", said: "the radio playing", o: ["The pancakes", "His watch", "The woman"], claim: "A radio was playing.", key: ["radio", "playing"] },
        { plain: "What had the waiter done with the order slip?", slip: "What had the waiter done with the coffee-stained order slip?", said: "coffee-stained", o: ["Held it upside down", "Left it on a table", "Given it to the cook"], claim: "The order slip had a coffee stain.", key: ["coffee", "stain"] },
        { plain: "What did Daniel get for free?", slip: "What did Daniel get for free when he paid by card?", said: "paid by card", o: ["A biscuit", "A second tea", "A slice of cake"], claim: "Daniel paid by card.", key: ["card", "paid"] }
      ],
      real: [["It was a Saturday.", "Saturday"], ["The café was near the station.", "near the station"], ["The woman wore a yellow coat.", "yellow coat"], ["The woman had a dog.", "dog"], ["Daniel ordered a pot of tea.", "pot of tea"], ["The waiter put a hand to his forehead.", "hand to his forehead"]] }
  ];
  function sceneById(id) { return SCENES.filter(function (s) { return s.id === id; })[0] || null; }
  /* one try: which three details are slipped in, the options' order and the test's order */
  function deal(scene, rnd) {
    var six = [0, 1, 2, 3, 4, 5], slipped = shuffle(six, rnd).slice(0, 3).sort();
    return { scene: scene.id, slipped: slipped,
      asks: six.map(function (i) { var a = scene.ask[i]; return { i: i, q: slipped.indexOf(i) >= 0 ? a.slip : a.plain, o: shuffle(a.o, rnd) }; }),
      test: shuffle(six.map(function (i) { return { kind: slipped.indexOf(i) >= 0 ? "slipped" : "never", i: i, t: scene.ask[i].claim }; })
        .concat(scene.real.map(function (r, i) { return { kind: "real", i: i, t: r[0] }; })), rnd) };
  }
  /* answers[k] is true when the learner said statement k was in the scene */
  function tally(d, answers) {
    var out = { slipped: [], never: [], real: [] };
    d.test.forEach(function (x, k) { out[x.kind].push({ i: x.i, t: x.t, yes: answers[k] === true }); });
    function yes(k) { return out[k].filter(function (x) { return x.yes; }).length; }
    return { slipped: out.slipped, never: out.never, real: out.real, caught: yes("slipped"), guessed: yes("never"), right: yes("real") };
  }

  /* ================= curve: the learner's own review log ================= */
  var BINS = [["1 day", 1, 1], ["2–3 days", 2, 3], ["4–7 days", 4, 7], ["1–3 weeks", 8, 21], ["3+ weeks", 22, Infinity]];
  var MIN_ALL = 30, MIN_BIN = 10, MIN_CARDS = 3;
  /* a card seen before and brought back a day or more later. A first look and a second go the same
     day are not a test of keeping; exam questions, quiz questions and redo items are not cards. */
  function counts(r) { return !!r && !/^[xqe]:/.test(String(r.key)) && r.s0 != null && +r.el >= 1 && +r.g >= 1 && +r.g <= 4; }
  function pct(ok, n) {
    if (!n) return null;
    var p = Math.round(100 * ok / n);
    return ok < n && p === 100 ? 99 : ok > 0 && p === 0 ? 1 : p;   /* 100% and 0% only when they are */
  }
  /* Again (1) is forgotten; Hard, Good and Easy are remembered */
  function bins(rows) {
    var cards = {}, out = BINS.map(function (b) { return { t: b[0], from: b[1], to: b[2], n: 0, ok: 0 }; });
    (rows || []).filter(counts).forEach(function (r) {
      var d = Math.round(+r.el), b = out.filter(function (x) { return d >= x.from && d <= x.to; })[0];
      b.n++; if (+r.g >= 2) b.ok++;
      cards[r.key] = 1;
    });
    out.forEach(function (b) { b.few = b.n < MIN_BIN; b.pct = b.few ? null : pct(b.ok, b.n); });
    var n = out.reduce(function (a, b) { return a + b.n; }, 0), ok = out.reduce(function (a, b) { return a + b.ok; }, 0);
    return { bins: out, n: n, ok: ok, pct: pct(ok, n), cards: Object.keys(cards).length };
  }
  /* the fewest more reviews before the lab can say anything: 30 in all, on 3 cards, and two gaps
     with 10 each, since one gap has no shape; 0 when it can */
  function needs(b) {
    var top = b.bins.map(function (x) { return x.n; }).sort(function (x, y) { return y - x; });
    var short = Math.max(0, MIN_BIN - top[0]) + Math.max(0, MIN_BIN - top[1]);
    return Math.max(0, MIN_ALL - b.n, short, MIN_CARDS - b.cards);
  }

  var api = { LISTS: LISTS, SCENES: SCENES, shuffle: shuffle, plain: plain, same: same, score: score,
    sceneById: sceneById, deal: deal, tally: tally, counts: counts, bins: bins, needs: needs, pct: pct, MIN_ALL: MIN_ALL, MIN_BIN: MIN_BIN };
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) { root.KOS = root.KOS || {}; root.KOS.memory = api; }
})(typeof window !== "undefined" ? window : null);

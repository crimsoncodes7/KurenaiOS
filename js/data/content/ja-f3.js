/* Kurenai OS — data/content/ja-f3.js
   Stage 1, unit F3 (Things and places): six lessons, AUTHORED and original (docs/japanese-plan.md §4.2), on
   the same eight pages as F1 and F2 (KOS_JA.author.page). Speakers: akari, yota, makoto, narrator.
   The unit's thread: a white cat that isn't Akari's turns up wherever Yōta goes, until 3.6 finds its home. */
(function () {
  "use strict";
  var page = window.KOS_JA.author.page;
  var A = "akari", Y = "yota", M = "makoto", N = "narrator";
  function L(who, ja, en) { return { who: who, ja: ja, en: en }; }
  function F(who, ja, en, face, other) { var l = L(who, ja, en); l.face = face; if (other) l.other = other; return l; }
  function pt(f, en, eg, egEn) { return { pattern: { f: f, en: en, eg: eg, egEn: egEn } }; }

  /* ================= 3.1 ================= */
  page("3.1", {
    media: { scene: { title: "Akari's room", bg: "ja.bg.room", left: Y, right: A, alt: "Akari's bedroom in the afternoon: a desk and chair, a bed, a small television, flowers by the window, and a white cat on the ledge outside.", lines: [
      F(A, "どうぞ。わたしの{部屋|へや}です。", "Come in. This is my room.", "happy"),
      F(Y, "あ、テレビがあります！", "Oh, there's a TV!", "happy"),
      L(A, "はい。つくえとベッドもあります。", "Yes. There's a desk and a bed too."),
      F(Y, "まどに{花|はな}があります。", "There are flowers at the window.", "thinking"),
      F(Y, "…ねこもいます。", "…There's a cat too.", "surprised"),
      F(A, "え？わたしのねこじゃないです！", "What? That's not my cat!", "surprised")
    ] } },
    hook: [{ p: "Yōta lists what he sees: あります for the furniture, います for the visitor. Press the text box to move through the scene." }],
    core: [
      { p: "Japanese has two verbs for “there is”. Choose by what is there:" },
      { table: { head: ["Verb", "For", "Such as"], rows: [["あります", "things, plants, places, events", "つくえ, {花|はな}, {駅|えき}, じゅぎょう"], ["います", "people and animals", "{先生|せんせい}, ともだち, ねこ"]] } },
      { p: "What is there takes が: つくえがあります — there's a desk." },
      { p: "The place takes に, and usually comes first: {部屋|へや}につくえがあります — there's a desk in the room." },
      { p: "と joins two nouns: つくえといす — a desk and a chair." },
      { p: "Answer with the verb itself: テレビがありますか。— はい、あります。" },
      { p: "Nothing marks one or many: {花|はな}があります is one flower or a hundred." }
    ],
    patterns: [
      pt("Ｔが　あります。", "There is a T (a thing).", "つくえがあります。", "There's a desk."),
      pt("Ｐに　Ｔが　あります。", "There is a T in P: the place takes に.", "{部屋|へや}にテレビがあります。", "There's a TV in the room."),
      pt("Ｐに　Ａが　います。", "There is an A (a person or an animal) in P.", "{駅|えき}に{学生|がくせい}がいます。", "There are students at the station."),
      pt("Ａと　Ｂ", "A and B — nouns only.", "つくえといすがあります。", "There's a desk and a chair.")
    ],
    listen: "Listen to the last word: あります is a thing, います is a person or an animal.",
    lines: [
      L(A, "{部屋|へや}に{何|なに}がありますか。", "What is there in the room?"),
      L(Y, "つくえとベッドがあります。", "There's a desk and a bed."),
      L(A, "テレビもありますか。", "Is there a TV too?"),
      L(Y, "はい、あります。", "Yes, there is."),
      L(N, "カフェに{花|はな}があります。", "There are flowers in the café."),
      L(Y, "あ、あそこにねこがいます。", "Oh, there's a cat over there."),
      L(A, "いぬもいます。", "There's a dog too."),
      L(A, "イギリスにともだちがいます。", "I have a friend in Britain.")
    ],
    pitfalls: [
      ["People are not things", "{先生|せんせい}があります turns the teacher into furniture. People and animals take います, down to the smallest insect."],
      ["Flowers take あります", "Plants are alive, but they count as things here: {花|はな}があります."],
      ["に, not で", "Where a thing or a person IS takes に. で comes later (4.4), for where something is done."],
      ["も takes が's place", "Just as it does with は: テレビもあります, never テレビがもあります."],
      ["何 reads なに here", "Before が, {何|なに} is なに: {何|なに}がありますか. Before です it is なん."]
    ],
    culture: [
      ["Shoes off", "In a Japanese home you take your shoes off just inside the door, then step up into the house in socks or slippers."],
      ["“I have” is “there is”", "Japanese often says there IS where English says you HAVE: ともだちがいます, I have a friend; あしたじゅぎょうがあります, I have a class tomorrow."]
    ],
    passage: { title: "In Akari's room", lines: [
      L(Y, "ここはあかりさんの{部屋|へや}ですか。", "Is this your room, Akari?"), L(A, "はい、そうです。", "Yes, it is."),
      L(Y, "つくえに{本|ほん}とペンがあります。", "There's a book and a pen on the desk."), L(A, "いすにかばんがあります。", "There's a bag on the chair."),
      L(Y, "まどにねこがいます。あかりさんのねこですか。", "There's a cat at the window. Is it your cat?"), L(A, "いいえ、ちがいます。", "No, it isn't.")
    ], q: { q: "What is on the chair?", options: ["a book", "a pen", "a bag", "a cat"], a: 2, why: "いすにかばんがあります — there's a bag on the chair." } },
    shadow: [L(A, "{部屋|へや}につくえがあります。", "There's a desk in the room."), L(Y, "ねこがいます。", "There's a cat."), L(A, "つくえといすがあります。", "There's a desk and a chair.")],
    go: "words, three kanji and four patterns · about 15 minutes"
  });
})();

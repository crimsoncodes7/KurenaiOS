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

  /* ================= 3.2 ================= */
  page("3.2", {
    media: { panel: {
      img: "ja.panel.room.1", w: 1800, h: 1344,
      alt: "Manga panel in Akari's room: on the right, Yōta is on his hands and knees by the bed, searching in a panic; on the left, Akari points down at an open cardboard box where a white cat sits on top of a smartphone.",
      bubbles: [
        { who: Y, ja: "スマホは\nどこに\nありますか！？", en: "Where's my phone!?", x: 85, y: 18, rx: 11, ry: 15, tail: [76, 38], size: 2.6 },
        { who: A, ja: "ねこの\n{下|した}に\nあります。", en: "It's under the cat.", x: 14, y: 18, rx: 10, ry: 14, tail: [24, 34], size: 2.7 }
      ] } },
    hook: [{ p: "Yōta's phone is missing, and the visitor is sitting on it. One pattern pins down where anything is: thing, の, position, に." }],
    core: [
      { p: "English puts the position first: “ON the desk”. Japanese puts it last: つくえの{上|うえ}, “the desk's top”." },
      { table: { head: ["Position", "Reading", "Where"], rows: [["{上|うえ}", "うえ", "on, above"], ["{下|した}", "した", "under, below"], ["{中|なか}", "なか", "in, inside"], ["{前|まえ}", "まえ", "in front of"],
        ["{後|うし}ろ", "うしろ", "behind"], ["となり", "となり", "next to"], ["{近|ちか}く", "ちかく", "near"], ["{外|そと}", "そと", "outside"]] } },
      { p: "Then に, as after any place: つくえの{上|うえ}に{本|ほん}があります — there's a book on the desk." },
      { p: "To say where something you both know about is, make it the topic: {本|ほん}はつくえの{上|うえ}にあります — the book is on the desk." },
      { p: "Ask with どこに: {本|ほん}はどこにありますか. For a person or an animal: どこにいますか." }
    ],
    patterns: [
      pt("Ｘの{上|うえ}に　Ｙが　あります。", "There is a Y on X. Any position can stand where 上 does.", "つくえの{上|うえ}に{本|ほん}があります。", "There's a book on the desk."),
      pt("Ｙは　Ｘの{上|うえ}に　あります。", "The Y is on X: you know the Y, and the place is the news.", "スマホはかばんの{中|なか}にあります。", "The phone is in the bag."),
      pt("Ｙは　どこに　ありますか。", "Where is the Y (a thing)?", "スマホはどこにありますか。", "Where is the phone?"),
      pt("Ａは　どこに　いますか。", "Where is A (a person or an animal)?", "ねこはどこにいますか。", "Where is the cat?")
    ],
    listen: "Listen for の: the word before it is the landmark, the word after it is the position.",
    lines: [
      L(Y, "スマホはどこにありますか。", "Where is my phone?"),
      L(A, "つくえの{上|うえ}にありますか。", "Is it on the desk?"),
      L(Y, "つくえの{上|うえ}に{本|ほん}があります。", "There's a book on the desk."),
      L(A, "ベッドの{下|した}にはこがあります。", "There's a box under the bed."),
      L(Y, "はこの{中|なか}にねこがいます！", "There's a cat in the box!"),
      L(N, "かばんはドアの{後|うし}ろにあります。", "The bag is behind the door."),
      L(N, "カフェは{駅|えき}の{前|まえ}にあります。", "The café is in front of the station."),
      L(A, "もしもし、{今|いま}{学校|がっこう}の{外|そと}にいます。", "Hello? I'm outside the school now.")
    ],
    pitfalls: [
      ["The order turns round", "“On the desk” is つくえの上. 上のつくえ means “the desk above”, the upper one."],
      ["Keep the の", "Landmark and position are two nouns, so の joins them: つくえの上に, not つくえ上に."],
      ["が or は?", "New to your listener: {部屋|へや}にねこがいます, there's A cat in the room. Already known: ねこは{部屋|へや}にいます, THE cat is in the room."],
      ["となり or 近く", "となり is the very next one, side by side. {近|ちか}く is anywhere around: a few minutes' walk still counts."],
      ["あります or います, still", "The verb must match what you look for: スマホはどこにありますか, but ねこはどこにいますか."]
    ],
    culture: [
      ["Directions by landmark", "Most streets in Japan have no name, so people give directions by what you can see: {駅|えき}の{前|まえ}, カフェのとなり."],
      ["駅前", "The area in front of a station has its own word, {駅前|えきまえ}. It is often the busiest part of a town: shops, buses, taxis and rows of bicycles."]
    ],
    passage: { title: "Where is the phone?", lines: [
      L(Y, "わたしのスマホはどこにありますか。", "Where is my phone?"), L(A, "つくえの{上|うえ}にありますか。", "Is it on the desk?"),
      L(Y, "いいえ。つくえの{上|うえ}に{本|ほん}と{花|はな}があります。", "No. There's a book and some flowers on the desk."), L(A, "ベッドの{下|した}にはこがあります。", "There's a box under the bed."),
      L(Y, "はこの{中|なか}に…ねこがいます！", "In the box… there's a cat!"), L(A, "スマホは？", "And the phone?"), L(Y, "…ねこの{下|した}にあります。", "…It's under the cat.")
    ], q: { q: "Where is the phone?", options: ["on the desk", "in the bag", "under the cat", "behind the door"], a: 2, why: "ねこの{下|した}にあります — it's under the cat." } },
    shadow: [L(A, "つくえの{上|うえ}に{本|ほん}があります。", "There's a book on the desk."), L(Y, "スマホはどこにありますか。", "Where is the phone?"), L(A, "ねこはベッドの{下|した}にいます。", "The cat is under the bed.")],
    go: "words, four kanji and three patterns · about 15 minutes"
  });
})();

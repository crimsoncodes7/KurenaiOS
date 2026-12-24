/* Kurenai OS — data/ja-s1-f3.js
   Stage 1 (基 Foundations), unit F3: Things and places. Its words, kanji, grammar, lessons and checkpoint
   (docs/japanese-plan.md §3.1), AUTHORED and original, in the shape js/data/ja-s1.js describes.
   A sentence may carry `alt` (kana): other ways to say the same thing, accepted when it is typed. */
(function () {
  "use strict";
  var J = window.KOS_JA, B = J.author, word = B.word, kanji = B.kanji, gram = B.gram, s = B.s, build = B.build, form = B.form, lesson = B.lesson;
  function also(sentence, alt) { sentence.alt = alt; return sentence; }

  /* ================= 3.1 There is, there are ================= */
  var L31 = [
    word("あります", "あります", ["there is (a thing)", "there are (things)", "there is", "there are", "exists", "have"], { note: "for things, plants, places and events" }),
    word("います", "います", ["there is (a person or animal)", "there are (people or animals)", "there is", "there are", "exists", "have"], { note: "for people and animals" }),
    word("部屋", "へや", ["room"], { ruby: "{部屋|へや}" }),
    word("つくえ", "つくえ", ["desk"], { note: "often written 机" }),
    word("いす", "いす", ["chair"], { note: "often written 椅子" }),
    word("まど", "まど", ["window"], { note: "often written 窓" }),
    word("ベッド", "べっど", ["bed"]),
    word("テレビ", "てれび", ["tv", "television"]),
    word("スマホ", "すまほ", ["smartphone", "phone", "mobile phone", "mobile", "cell phone"], { note: "short for スマートフォン" }),
    word("かばん", "かばん", ["bag", "schoolbag"], { note: "sometimes written 鞄" }),
    word("花", "はな", ["flower", "flowers"], { ruby: "{花|はな}" }),
    kanji("花", "はな", "w:花", ["flower"], "Grass 艹 on top, and 化, “change”, below: the plant that turns into a flower."),
    kanji("部", "へ", "w:部屋", ["part", "section"], "In 部屋 it reads へ, which is special to this word; elsewhere it is usually ぶ."),
    kanji("屋", "や", "w:部屋", ["house", "shop"], "A hanging roof 尸 over the place you arrive 至: a building, a room, a shop."),
    gram("arimasu", "〜があります", "there is … (a thing)", {
      note: "が marks what is there; あります says that it exists. For things, plants, places and events — not for people or animals.",
      says: [s("つくえがあります。", "つくえがあります", "There's a desk."), s("{花|はな}があります。", "はながあります", "There are flowers."),
        s("テレビがありますか。", "てれびがありますか", "Is there a TV?"), s("あした、じゅぎょうがあります。", "あしたじゅぎょうがあります", "There's a class tomorrow.")],
      particles: [
        { before: "つくえ", after: "あります。", en: "There's a desk.", target: "が", options: ["が", "は", "を", "に"],
          accept: { "は": "Also grammatical: は sets the desk against something else — “a desk, yes, there is one”. To say for the first time that something is there, use が." },
          wrong: { "を": "を marks what a verb acts on; あります acts on nothing.", "に": "に marks the place: つくえにあります says “it's on the desk”." } },
        { before: "あした、じゅぎょう", after: "あります。", en: "There's a class tomorrow.", target: "が", options: ["が", "を", "の", "に"],
          wrong: { "を": "を marks what a verb acts on; あります acts on nothing.", "の": "の links two nouns; a verb follows here.", "に": "に marks a place; the class is what there is, so it takes が." } }],
      builds: [build("There's a class tomorrow.", ["あした", "じゅぎょうが", "あります"], { lastWhy: "The verb, あります, comes last." })]
    }),
    gram("ni-place", "〜に〜があります", "there is … in …", {
      note: "に goes after the place. The place usually comes first, then the thing with が.",
      says: [s("{部屋|へや}につくえがあります。", "へやにつくえがあります", "There's a desk in the room."), s("ここにかばんがあります。", "ここにかばんがあります", "There's a bag here."),
        s("{駅|えき}にトイレがあります。", "えきにといれがあります", "There's a toilet at the station."), s("{部屋|へや}に{何|なに}がありますか。", "へやになにがありますか", "What is there in the room?")],
      particles: [
        { before: "{部屋|へや}", after: "つくえがあります。", en: "There's a desk in the room.", target: "に", options: ["に", "で", "を", "の"],
          wrong: { "で": "で is for where something is DONE. Where a thing IS takes に.", "を": "を marks what a verb acts on; the room is the place.", "の": "部屋のつくえ is “the room's desk”: it says whose, not where." } },
        { before: "ここにかばん", after: "あります。", en: "There's a bag here.", target: "が", options: ["が", "に", "を", "の"],
          wrong: { "に": "ここに already says where; the thing that is there takes が.", "を": "を marks what a verb acts on; あります acts on nothing.", "の": "の links two nouns; a verb follows here." } }],
      builds: [build("There's a desk in the room.", ["{部屋|へや}に", "つくえが", "あります"], { lastWhy: "The verb, あります, comes last." }),
        build("What is there in the room?", ["{部屋|へや}に", "{何|なに}が", "ありますか"], { lastWhy: "The verb and its か come last." })]
    }),
    gram("imasu", "〜がいます", "there is … (a person or an animal)", {
      note: "Same shape, other verb: people and animals take います. It also says what friends or pets you have.",
      says: [s("ねこがいます。", "ねこがいます", "There's a cat."), s("{駅|えき}に{学生|がくせい}がいます。", "えきにがくせいがいます", "There are students at the station."),
        s("{部屋|へや}にいぬがいますか。", "へやにいぬがいますか", "Is there a dog in the room?"), s("イギリスにともだちがいます。", "いぎりすにともだちがいます", "I have a friend in Britain.")],
      particles: [
        { before: "ねこ", after: "います。", en: "There's a cat.", target: "が", options: ["が", "を", "に", "の"],
          wrong: { "を": "を marks what a verb acts on; います acts on nothing.", "に": "に would make the cat the place.", "の": "の links two nouns; います is a verb." } },
        { before: "{駅|えき}", after: "{学生|がくせい}がいます。", en: "There are students at the station.", target: "に", options: ["に", "で", "と", "を"],
          wrong: { "で": "で is for where something is done. Where someone IS takes に.", "と": "と is “and”: the station and some students.", "を": "を marks what a verb acts on; the station is the place." } }],
      builds: [build("I have a friend in Britain.", ["イギリスに", "ともだちが", "います"], { lastWhy: "The verb, います, comes last." }),
        build("Is there a dog in the room?", ["{部屋|へや}に", "いぬが", "いますか"], { lastWhy: "The verb and its か come last." })]
    }),
    gram("to-and", "〜と〜", "… and …", {
      note: "と joins nouns into one list. It never means “and” between two sentences.",
      says: [s("つくえといすがあります。", "つくえといすがあります", "There's a desk and a chair."), s("ねこといぬがいます。", "ねこといぬがいます", "There's a cat and a dog."),
        s("{部屋|へや}にベッドとテレビがあります。", "へやにべっどとてれびがあります", "There's a bed and a TV in the room."), s("コーヒーとケーキをください。", "こーひーとけーきをください", "A coffee and a cake, please.")],
      particles: [
        { before: "つくえ", after: "いすがあります。", en: "There's a desk and a chair.", target: "と", options: ["と", "の", "に", "も"],
          wrong: { "の": "つくえのいす is one thing: “the desk's chair”.", "に": "つくえに would make the desk the place: “there's a chair at the desk”.", "も": "も means “too”; to join two nouns into one list, use と." } },
        { before: "コーヒー", after: "ケーキをください。", en: "A coffee and a cake, please.", target: "と", options: ["と", "を", "の", "は"],
          wrong: { "を": "One を is enough, after the whole list: コーヒーとケーキを.", "の": "コーヒーのケーキ is one cake that tastes of coffee.", "は": "は marks a topic; it doesn't join two things." } }],
      builds: [build("There's a cat and a dog.", ["ねこと", "いぬが", "います"], { lastWhy: "The verb, います, comes last.", before: [["a", "b", "と sits between the two nouns, so ねこと comes first."]] }),
        build("A coffee and a cake, please.", ["コーヒーと", "ケーキを", "ください"], { lastWhy: "ください closes the request.", before: [["a", "b", "と sits between the two nouns; を follows the whole list."]] })]
    })
  ];

  /* ================= the unit ================= */
  var F3 = [
    lesson("3.1", "There is, there are", "Say what there is, and who, with あります and います; say where with に, and join things with と.",
      L31, ["w:あります", "w:います", "w:部屋", "w:つくえ", "w:いす", "w:かばん"])
  ];
  J.addUnit("s1", { id: "F3", name: "Things and places", lessons: F3, checkpoint: "cp-F3",
    can: { R: "Read what is where in a room or a town, and a short description of a place.", L: "Catch where something is, whether there is any, and what a place is like.",
      W: "Write what there is and where, and describe a place with both kinds of adjective.", S: "Ask for a place nearby and describe your room (when speaking is on)." } });
  J.addCheckpoint({ id: "cp-F3", unit: "F3", title: "Things and places checkpoint", skills: ["R", "W", "L"] });

  J.spine();
})();

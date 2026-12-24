/* Kurenai OS — data/ja-s1-f3.js
   Stage 1 (基 Foundations), unit F3: Things and places. Its words, kanji, grammar, lessons and checkpoint
   (docs/japanese-plan.md §3.1), AUTHORED and original, in the shape js/data/ja-s1.js describes.
   A sentence may carry `alt` (kana): other ways to say the same thing, accepted when it is typed. */
(function () {
  "use strict";
  var J = window.KOS_JA, B = J.author, word = B.word, kanji = B.kanji, gram = B.gram, s = B.s, build = B.build, form = B.form, lesson = B.lesson;
  function also(sentence, alt) { sentence.alt = alt; return sentence; }

  /* one everyday word for another inside a typed sentence (jarun.js sayCheck): w as printed, r its kana */
  J.SAME = [{ w: "{店|みせ}", r: "みせ", also: "おみせ" }, { w: "スマホ", r: "すまほ", also: "けいたい" }];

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
        also(s("テレビがありますか。", "てれびがありますか", "Is there a TV?"), ["てれびはありますか"]), also(s("あした、じゅぎょうがあります。", "あしたじゅぎょうがあります", "There's a class tomorrow."), ["あしたはじゅぎょうがあります", "じゅぎょうがあしたあります"])],
      particles: [
        { before: "つくえ", after: "あります。", en: "There's a desk.", target: "が", options: ["が", "は", "を", "に"],
          accept: { "は": "Also grammatical: は sets the desk against something else — “a desk, yes, there is one”. To say for the first time that something is there, use が." },
          wrong: { "を": "を marks what a verb acts on; あります acts on nothing.", "に": "に marks the place: つくえにあります says “it's on the desk”." } },
        { before: "あした、じゅぎょう", after: "あります。", en: "There's a class tomorrow.", target: "が", options: ["が", "を", "の", "に"],
          wrong: { "を": "を marks what a verb acts on; あります acts on nothing.", "の": "の links two nouns; a verb follows here.", "に": "に marks a place; the class is what there is, so it takes が." } }],
      builds: [build("There's a class tomorrow.", ["あした", "じゅぎょうが", "あります"], { lastWhy: "The verb, あります, comes last." })]
    }),
    gram("ni-place", "〜に〜があります", "there is … in …", {
      note: "に goes after the place where something is. The place usually comes first, then the thing with が.",
      says: [also(s("{部屋|へや}につくえがあります。", "へやにつくえがあります", "There's a desk in the room."), ["へやにはつくえがあります", "つくえがへやにあります"]), also(s("ここにかばんがあります。", "ここにかばんがあります", "There's a bag here."), ["かばんがここにあります"]),
        also(s("{駅|えき}にトイレがあります。", "えきにといれがあります", "There's a toilet at the station."), ["えきにはといれがあります", "といれがえきにあります"]), also(s("{部屋|へや}に{何|なに}がありますか。", "へやになにがありますか", "What is there in the room?"), ["へやにはなにがありますか", "なにがへやにありますか"])],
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
      says: [s("ねこがいます。", "ねこがいます", "There's a cat."), also(s("{駅|えき}に{学生|がくせい}がいます。", "えきにがくせいがいます", "There are students at the station."), ["えきにはがくせいがいます", "がくせいがえきにいます"]),
        also(s("{部屋|へや}にいぬがいますか。", "へやにいぬがいますか", "Is there a dog in the room?"), ["へやにいぬはいますか", "いぬがへやにいますか", "いぬはへやにいますか"]), also(s("イギリスにともだちがいます。", "いぎりすにともだちがいます", "I have a friend in Britain."), ["わたしはいぎりすにともだちがいます", "いぎりすにはともだちがいます", "ともだちがいぎりすにいます"])],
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
        also(s("{部屋|へや}にベッドとテレビがあります。", "へやにべっどとてれびがあります", "There's a bed and a TV in the room."), ["へやにはべっどとてれびがあります", "べっどとてれびがへやにあります"]), s("コーヒーとケーキをください。", "こーひーとけーきをください", "A coffee and a cake, please.")],
      particles: [
        { before: "つくえ", after: "いすがあります。", en: "There's a desk and a chair.", target: "と", options: ["と", "の", "に", "も"],
          wrong: { "の": "つくえのいす is one thing: “the desk's chair”.", "に": "つくえに would make the desk the place: “there's a chair at the desk”.", "も": "も means “too”; to join two nouns into one list, use と." } },
        { before: "コーヒー", after: "ケーキをください。", en: "A coffee and a cake, please.", target: "と", options: ["と", "を", "の", "は"],
          wrong: { "を": "One を is enough, after the whole list: コーヒーとケーキを.", "の": "コーヒーのケーキ is one cake that tastes of coffee.", "は": "は marks a topic; it doesn't join two things." } }],
      builds: [build("There's a cat and a dog.", ["ねこと", "いぬが", "います"], { lastWhy: "The verb, います, comes last.", before: [["a", "b", "と sits between the two nouns, so ねこと comes first."]] }),
        build("A coffee and a cake, please.", ["コーヒーと", "ケーキを", "ください"], { lastWhy: "ください closes the request.", before: [["a", "b", "と sits between the two nouns; を follows the whole list."]] })]
    })
  ];

  /* ================= 3.2 On, under, next to ================= */
  var L32 = [
    word("上", "うえ", ["on top", "on", "above", "top", "up"], { ruby: "{上|うえ}" }),
    word("下", "した", ["under", "below", "beneath", "underneath", "down"], { ruby: "{下|した}" }),
    word("中", "なか", ["inside", "in", "middle"], { ruby: "{中|なか}" }),
    word("前", "まえ", ["in front", "front", "before"], { ruby: "{前|まえ}", note: "a place here; in the word for “a.m.” the same kanji reads ぜん" }),
    word("後ろ", "うしろ", ["behind", "back"], { ruby: "{後|うし}ろ" }),
    word("となり", "となり", ["next to", "next door", "beside"], { note: "the very next one; often written 隣" }),
    word("近く", "ちかく", ["near", "nearby", "close by", "close"], { ruby: "{近|ちか}く" }),
    word("外", "そと", ["outside", "out"], { ruby: "{外|そと}" }),
    word("はこ", "はこ", ["box"], { note: "often written 箱" }),
    word("ドア", "どあ", ["door"]),
    kanji("上", "うえ", "w:上", ["on", "above", "up"], "A line with something standing on it: on top."),
    kanji("下", "した", "w:下", ["under", "below", "down"], "The same line with something hanging from it: under."),
    kanji("中", "なか", "w:中", ["inside", "middle"], "A box with a line straight through its middle: inside."),
    kanji("外", "そと", "w:外", ["outside"], "Evening 夕 and a fortune-teller's stick 卜: someone reading fortunes out in the street at dusk."),
    gram("ue-ni", "〜の上に", "on, under, in … something", {
      note: "Thing, の, position, に: つくえの上に is “on the desk” — word for word, “at the desk's top”.",
      says: [also(s("つくえの{上|うえ}に{本|ほん}があります。", "つくえのうえにほんがあります", "There's a book on the desk."), ["つくえのうえにはほんがあります", "つくえにほんがあります", "ほんがつくえのうえにあります"]), also(s("いすの{下|した}にかばんがあります。", "いすのしたにかばんがあります", "There's a bag under the chair."), ["いすのしたにはかばんがあります", "かばんがいすのしたにあります"]),
        also(s("はこの{中|なか}にねこがいます。", "はこのなかにねこがいます", "There's a cat in the box."), ["はこのなかにはねこがいます", "はこにねこがいます", "ねこがはこのなかにいます"]), also(s("{駅|えき}の{前|まえ}にカフェがあります。", "えきのまえにかふぇがあります", "There's a café in front of the station."), ["えきのまえにはかふぇがあります", "えきまえにかふぇがあります", "かふぇがえきのまえにあります"]),
        also(s("ドアの{後|うし}ろにかさがあります。", "どあのうしろにかさがあります", "There's an umbrella behind the door."), ["どあのうしろにはかさがあります", "かさがどあのうしろにあります"])],
      particles: [
        { before: "つくえ", after: "{上|うえ}に{本|ほん}があります。", en: "There's a book on the desk.", target: "の", options: ["の", "に", "は", "と"],
          wrong: { "に": "に comes once, after the whole place: つくえの上に.", "は": "は marks a topic; the top belongs to the desk, so の joins them.", "と": "つくえと上 is “the desk and the top”." } },
        { before: "はこの{中|なか}", after: "ねこがいます。", en: "There's a cat in the box.", target: "に", options: ["に", "で", "を", "の"],
          wrong: { "で": "で is for where something is done. Where the cat IS takes に.", "を": "を marks what a verb acts on; います acts on nothing.", "の": "はこの中のねこ is “the cat in the box”: it names the cat, but doesn't say where it is." } }],
      builds: [build("There's a bag under the chair.", ["いすの", "{下|した}に", "かばんがあります"], { lastWhy: "What is there, and the verb, come last.", before: [["a", "b", "The thing (いすの) comes before the position (下) — the reverse of English."]] }),
        build("There's a café in front of the station.", ["{駅|えき}の", "{前|まえ}に", "カフェがあります"], { lastWhy: "What is there, and the verb, come last.", before: [["a", "b", "The landmark (駅の) comes before the position (前) — the reverse of English."]] })]
    }),
    gram("wa-ni", "〜は〜にあります・います", "… is in / on / at …", {
      note: "For something you both know about: it is the topic, with は, and the place is the news. 〜は〜です can say the same: トイレはあそこです.",
      says: [also(s("スマホはかばんの{中|なか}にあります。", "すまほはかばんのなかにあります", "The phone is in the bag."), ["すまほはかばんのなかです", "すまほはかばんにあります"]),
        also(s("ねこはベッドの{下|した}にいます。", "ねこはべっどのしたにいます", "The cat is under the bed."), ["ねこはべっどのしたです"]),
        also(s("トイレは{出口|でぐち}のとなりにあります。", "といれはでぐちのとなりにあります", "The toilet is next to the exit."), ["といれはでぐちのとなりです"]),
        also(s("あかりさんは{外|そと}にいます。", "あかりさんはそとにいます", "Akari is outside."), ["あかりさんはそとです"]),
        also(s("わたしの{学校|がっこう}は{駅|えき}の{近|ちか}くにあります。", "わたしのがっこうはえきのちかくにあります", "My school is near the station."), ["わたしのがっこうはえきのちかくです", "がっこうはえきのちかくにあります", "がっこうはえきのちかくです"])],
      particles: [
        { before: "スマホ", after: "かばんの{中|なか}にあります。", en: "The phone is in the bag.", target: "は", options: ["は", "が", "を", "に"],
          accept: { "が": "Also grammatical: が puts the weight on the phone — it's the PHONE that is in the bag. For a phone you were both looking for, は." },
          wrong: { "を": "を marks what a verb acts on; あります acts on nothing.", "に": "に marks the place, and the place here is the bag." } },
        { before: "ねこはベッドの{下|した}", after: "います。", en: "The cat is under the bed.", target: "に", options: ["に", "で", "が", "を"],
          wrong: { "で": "で is for where something is done. Where the cat IS takes に.", "が": "が marks who is there, and that is already said: ねこは. The place takes に.", "を": "を marks what a verb acts on; います acts on nothing." } }],
      builds: [build("The cat is under the bed.", ["ねこは", "ベッドの", "{下|した}に", "います"], { lastWhy: "The verb, います, comes last.", before: [["a", "b", "The topic (ねこは) comes first."], ["b", "c", "The thing (ベッドの) comes before the position (下)."]] }),
        build("My school is near the station.", ["わたしの", "{学校|がっこう}は", "{駅|えき}の", "{近|ちか}くに", "あります"], { lastWhy: "The verb, あります, comes last.",
          before: [["a", "b", "わたしの says whose, so it comes before 学校."], ["b", "c", "The topic (わたしの学校は) comes first."], ["c", "d", "The landmark (駅の) comes before the position (近く)."]] })]
    }),
    gram("doko-ni", "〜はどこにありますか・いますか", "where is …?", {
      note: "どこに asks for the place. どこですか is shorter and just as right. Match the verb to what you are looking for: あります or います.",
      says: [also(s("スマホはどこにありますか。", "すまほはどこにありますか", "Where is the phone?"), ["すまほはどこですか"]), also(s("ねこはどこにいますか。", "ねこはどこにいますか", "Where is the cat?"), ["ねこはどこですか"]),
        also(s("{入口|いりぐち}はどこにありますか。", "いりぐちはどこにありますか", "Where is the entrance?"), ["いりぐちはどこですか"]),
        also(s("ようたさんは{今|いま}どこにいますか。", "ようたさんはいまどこにいますか", "Where is Yōta now?"), ["いまようたさんはどこにいますか", "ようたさんはいまどこですか"])],
      particles: [
        { before: "ねこはどこ", after: "いますか。", en: "Where is the cat?", target: "に", options: ["に", "で", "を", "は"],
          wrong: { "で": "で is for where something is done. Where the cat IS takes に.", "を": "を marks what a verb acts on; います acts on nothing.", "は": "The topic is already ねこは, and a question word doesn't take は." } },
        { before: "{入口|いりぐち}", after: "どこにありますか。", en: "Where is the entrance?", target: "は", options: ["は", "に", "を", "の"],
          wrong: { "に": "に would make the entrance the place; here it is the thing you are looking for.", "を": "を marks what a verb acts on; あります acts on nothing.", "の": "入口のどこに asks “whereabouts in the entrance?” — a question about something else." } }],
      builds: [build("Where is the entrance?", ["{入口|いりぐち}は", "どこに", "ありますか"], { lastWhy: "The verb and its か come last.", before: [["a", "b", "The topic (入口は) comes before the question word."]] }),
        build("Where is Yōta now?", ["ようたさんは", "{今|いま}", "どこに", "いますか"], { lastWhy: "The verb and its か come last.", before: [["a", "c", "The topic (ようたさんは) comes before the question word."], ["b", "c", "今 comes before どこに: the question word sits next to the verb."]] })]
    })
  ];

  /* ================= 3.3 Around town ================= */
  var L33 = [
    word("コンビニ", "こんびに", ["convenience store", "corner shop"], { note: "a shortened English word" }),
    word("スーパー", "すーぱー", ["supermarket"]),
    word("店", "みせ", ["shop", "store"], { ruby: "{店|みせ}", forms: [{ w: "店", r: "みせ" }, { w: "お店", r: "おみせ" }, { w: "おみせ", r: "おみせ" }], note: "often said with a polite お in front" }),
    word("お金", "おかね", ["money"], { ruby: "お{金|かね}" }),
    word("公園", "こうえん", ["park"], { ruby: "{公園|こうえん}" }),
    word("病院", "びょういん", ["hospital"], { ruby: "{病院|びょういん}" }),
    word("銀行", "ぎんこう", ["bank"], { ruby: "{銀行|ぎんこう}" }),
    word("郵便局", "ゆうびんきょく", ["post office"], { ruby: "{郵便局|ゆうびんきょく}" }),
    word("おにぎり", "おにぎり", ["rice ball", "onigiri"]),
    word("おべんとう", "おべんとう", ["boxed lunch", "packed lunch", "lunch box", "bento"], { note: "often written お弁当" }),
    word("だれ", "だれ", ["who"], { note: "often written 誰" }),
    word("人", "ひと", ["person", "people"], { ruby: "{人|ひと}", note: "on its own ひと; after a country it reads じん" }),
    kanji("店", "みせ", "w:店", ["shop"], "Under a wide roof 广, someone has claimed a spot 占: a shop."),
    kanji("銀", "ぎん", "w:銀行", ["silver"], "Metal 金 on the left: silver. A bank, 銀行, began as a “silver business”."),
    kanji("公", "こう", "w:公園", ["public"], "八 opens out over ム: something shared out to everyone — public."),
    kanji("園", "えん", "w:公園", ["garden", "park"], "A fence 囗 all the way round: a garden. 公園 is the public one, a park."),
    gram("arimasuka", "〜に〜がありますか・いますか", "is there … in …?", {
      note: "Add か. The thing you ask about often takes は instead of が — 近くにコンビニはありますか — and both are right.",
      says: [also(s("{近|ちか}くに{銀行|ぎんこう}がありますか。", "ちかくにぎんこうがありますか", "Is there a bank nearby?"), ["ちかくにぎんこうはありますか", "ぎんこうはちかくにありますか"]),
        also(s("{店|みせ}の{中|なか}にトイレがありますか。", "みせのなかにといれがありますか", "Is there a toilet inside the shop?"), ["みせのなかにといれはありますか", "といれがみせのなかにありますか", "といれはみせのなかにありますか"]),
        also(s("{公園|こうえん}に{人|ひと}がいますか。", "こうえんにひとがいますか", "Are there people in the park?"), ["こうえんにひとはいますか"]),
        also(s("{学校|がっこう}のとなりに{何|なに}がありますか。", "がっこうのとなりになにがありますか", "What is there next to the school?"), ["がっこうのとなりにはなにがありますか", "なにががっこうのとなりにありますか"]),
        also(s("{部屋|へや}にだれがいますか。", "へやにだれがいますか", "Who is in the room?"), ["だれがへやにいますか", "へやにはだれがいますか"])],
      particles: [
        { before: "{近|ちか}くに{銀行|ぎんこう}", after: "ありますか。", en: "Is there a bank nearby?", target: "が", options: ["が", "は", "を", "に"],
          accept: { "は": "Just as natural in a question: は makes the bank the topic — “banks: is there one nearby?”. The pattern taught here uses が." },
          wrong: { "を": "を marks what a verb acts on; あります acts on nothing.", "に": "The place, 近く, already has its に. What you are looking for takes が." } },
        { before: "{部屋|へや}にだれ", after: "いますか。", en: "Who is in the room?", target: "が", options: ["が", "は", "も", "を"],
          wrong: { "は": "A question word doesn't take は: ask with だれが, 何が.", "も": "だれも needs a negative verb: だれもいません, nobody is there.", "を": "を marks what a verb acts on; います acts on nothing." } }],
      builds: [build("Who is in the room?", ["{部屋|へや}に", "だれが", "いますか"], { lastWhy: "The verb and its か come last." }),
        build("Is there a toilet inside the shop?", ["{店|みせ}の", "{中|なか}に", "トイレがありますか"], { lastWhy: "What may be there, and the verb with its か, come last.", before: [["a", "b", "The landmark (店の) comes before the position (中)."]] })]
    }),
    gram("arimasen", "〜がありません・いません", "there isn't …, there aren't …", {
      note: "ます becomes ません: あります → ありません, います → いません. The が often becomes は here too.",
      says: [also(s("お{金|かね}がありません。", "おかねがありません", "I have no money."), ["おかねはありません", "わたしはおかねがありません"]),
        also(s("{近|ちか}くにスーパーがありません。", "ちかくにすーぱーがありません", "There isn't a supermarket nearby."), ["ちかくにすーぱーはありません", "すーぱーはちかくにありません", "ちかくにはすーぱーがありません"]),
        also(s("{今日|きょう}はじゅぎょうがありません。", "きょうはじゅぎょうがありません", "There are no classes today."), ["きょうはじゅぎょうはありません", "きょうじゅぎょうはありません", "きょうじゅぎょうがありません"]),
        also(s("{公園|こうえん}に{人|ひと}がいません。", "こうえんにひとがいません", "There are no people in the park."), ["こうえんにひとはいません", "こうえんにはひとがいません", "こうえんにだれもいません", "こうえんにはだれもいません"])],
      particles: [
        { before: "{近|ちか}くにスーパー", after: "ありません。", en: "There isn't a supermarket nearby.", target: "が", options: ["が", "は", "を", "に"],
          accept: { "は": "Just as common: は sets the supermarket against what there is — no supermarket, but perhaps a convenience store." },
          wrong: { "を": "を marks what a verb acts on; ありません acts on nothing.", "に": "The place, 近く, already has its に. What isn't there takes が." } },
        { before: "{公園|こうえん}", after: "{人|ひと}がいません。", en: "There are no people in the park.", target: "に", options: ["に", "で", "を", "と"],
          wrong: { "で": "で is for where something is done. Where someone is, or isn't, takes に.", "を": "を marks what a verb acts on; the park is the place.", "と": "と is “and”: the park and people." } }],
      builds: [build("There are no classes today.", ["{今日|きょう}は", "じゅぎょうが", "ありません"], { lastWhy: "The verb, ありません, comes last.", before: [["a", "b", "The topic (今日は) comes first."]] }),
        build("There are no people in the park.", ["{公園|こうえん}に", "{人|ひと}が", "いません"], { lastWhy: "The verb, いません, comes last." })]
    }),
    gram("nanimo", "何もありません・だれもいません", "there's nothing / there's nobody", {
      note: "A question word with も and a negative verb: 何も〜ません is “nothing”, だれも〜ません “nobody”. も takes the place of が.",
      says: [s("{何|なに}もありません。", "なにもありません", "There's nothing."), s("だれもいません。", "だれもいません", "There's nobody."),
        also(s("はこの{中|なか}に{何|なに}もありません。", "はこのなかになにもありません", "There's nothing in the box."), ["はこのなかにはなにもありません", "はこになにもありません", "はこにはなにもありません"]),
        also(s("{部屋|へや}にだれもいません。", "へやにだれもいません", "There's nobody in the room."), ["へやにはだれもいません"]),
        also(s("{駅|えき}の{近|ちか}くに{何|なに}もありません。", "えきのちかくになにもありません", "There's nothing near the station."), ["えきのちかくにはなにもありません"])],
      particles: [
        { before: "はこの{中|なか}に{何|なに}", after: "ありません。", en: "There's nothing in the box.", target: "も", options: ["も", "が", "は", "を"],
          wrong: { "が": "何が asks “what?”. “Nothing” is 何も.", "は": "A question word doesn't take は.", "を": "を marks what a verb acts on; ありません acts on nothing." } },
        { before: "{部屋|へや}にだれ", after: "いません。", en: "There's nobody in the room.", target: "も", options: ["も", "が", "に", "と"],
          wrong: { "が": "だれが asks “who?”. “Nobody” is だれも.", "に": "部屋に already says where; “nobody” is だれも.", "と": "と joins two nouns, and there is no second one." } }],
      builds: [build("There's nothing in the box.", ["はこの{中|なか}に", "{何|なに}も", "ありません"], { lastWhy: "The verb, ありません, comes last." }),
        build("There's nobody in the room.", ["{部屋|へや}に", "だれも", "いません"], { lastWhy: "The verb, いません, comes last." })]
    })
  ];

  /* ================= 3.4 Big, small, old, new ================= */
  function adj(dict, kana, o) { var v = { dict: dict, kana: kana, cls: "i" }; if (o) v.ii = true; return v; }
  var OOKII = adj("大きい", "おおきい"), CHIISAI = adj("小さい", "ちいさい"), ATARASHII = adj("新しい", "あたらしい"), FURUI = adj("古い", "ふるい"),
    TAKAI = adj("高い", "たかい"), YASUI = adj("安い", "やすい"), NAGAI = adj("長い", "ながい"), II = adj("いい", "いい", true);
  var L34 = [
    word("大きい", "おおきい", ["big", "large"], { ruby: "{大|おお}きい" }),
    word("小さい", "ちいさい", ["small", "little"], { ruby: "{小|ちい}さい" }),
    word("新しい", "あたらしい", ["new", "fresh"], { ruby: "{新|あたら}しい" }),
    word("古い", "ふるい", ["old"], { ruby: "{古|ふる}い", note: "of things, not of a person's age" }),
    word("高い", "たかい", ["expensive", "high", "tall"], { ruby: "{高|たか}い", note: "both a high price and a high place" }),
    word("安い", "やすい", ["cheap", "inexpensive"], { ruby: "{安|やす}い" }),
    word("いい", "いい", ["good", "nice", "fine"], { forms: [{ w: "いい", r: "いい" }, { w: "よい", r: "よい" }], note: "also よい, a little more formal; sometimes written 良い" }),
    word("長い", "ながい", ["long"], { ruby: "{長|なが}い" }),
    word("みじかい", "みじかい", ["short"], { note: "in length or time; often written 短い" }),
    word("車", "くるま", ["car"], { ruby: "{車|くるま}" }),
    word("くつ", "くつ", ["shoes", "shoe"], { note: "often written 靴" }),
    kanji("大", "おお", "w:大きい", ["big"], "A person 人 with both arms stretched wide: this big."),
    kanji("小", "ちい", "w:小さい", ["small"], "A thin stroke with a crumb falling on each side: small."),
    kanji("高", "たか", "w:高い", ["high", "expensive"], "A tall gatehouse, roof on top and a doorway below: high — and so is the price."),
    kanji("安", "やす", "w:安い", ["cheap", "peaceful"], "A woman 女 under a roof 宀: at ease — and a price that lets you be."),
    kanji("車", "くるま", "w:車", ["car", "wheel"], "A cart seen from above: a wheel at each end and the axle straight through."),
    gram("i-desu", "〜いです", "is … (い-adjective)", {
      note: "The adjective stands straight before です, just as it is: 新しいです. It never changes for one or many, or for who owns it.",
      says: [s("ようたさんのくつは{新|あたら}しいです。", "ようたさんのくつはあたらしいです", "Yōta's shoes are new."), s("ケーキは{小|ちい}さいです。", "けーきはちいさいです", "The cake is small."),
        also(s("わたしのかばんは{古|ふる}いです。", "わたしのかばんはふるいです", "My bag is old."), ["かばんはふるいです"]), s("コーヒーは{安|やす}いですか。", "こーひーはやすいですか", "Is the coffee cheap?"),
        s("{昼休|ひるやす}みはみじかいです。", "ひるやすみはみじかいです", "The lunch break is short.")],
      particles: [
        { before: "ケーキ", after: "{小|ちい}さいです。", en: "The cake is small.", target: "は", options: ["は", "が", "を", "に"],
          accept: { "が": "Also grammatical: が picks the cake out — it's the CAKE that is small. To describe something, は." },
          wrong: { "を": "を marks what a verb acts on; there is no verb here.", "に": "に marks a place; the cake is what you are describing." } },
        { before: "ようたさん", after: "くつは{新|あたら}しいです。", en: "Yōta's shoes are new.", target: "の", options: ["の", "は", "と", "に"],
          wrong: { "は": "ようたさんは、くつは… sets up two topics. “Yōta's shoes” is ようたさんのくつ.", "と": "と is “and”: Yōta and the shoes, all new.", "に": "に marks a place; Yōta is the owner, so の." } }],
      builds: [build("Yōta's shoes are new.", ["ようたさんの", "くつは", "{新|あたら}しい", "です"], { before: [["a", "b", "The owner (ようたさんの) comes before the thing."], ["b", "c", "The topic (くつは) comes before what you say about it."]] }),
        build("My bag is old.", ["わたしの", "かばんは", "{古|ふる}い", "です"], { before: [["a", "b", "The owner (わたしの) comes before the thing."], ["b", "c", "The topic (かばんは) comes before what you say about it."]] })]
    }),
    gram("i-noun", "〜い ＋ noun", "a … (thing)", {
      note: "Straight before the noun, with nothing between: 大きい車. No の, no な.",
      says: [s("{新|あたら}しいくつです。", "あたらしいくつです", "They're new shoes."), also(s("{大|おお}きい{車|くるま}があります。", "おおきいくるまがあります", "There's a big car."), ["おおきなくるまがあります"]),
        also(s("{小|ちい}さいいぬがいます。", "ちいさいいぬがいます", "There's a small dog."), ["ちいさないぬがいます"]), s("これは{古|ふる}い{本|ほん}です。", "これはふるいほんです", "This is an old book."),
        also(s("{近|ちか}くにいい{店|みせ}がありますか。", "ちかくにいいみせがありますか", "Is there a good shop nearby?"), ["ちかくによいみせがありますか", "ちかくにいいみせはありますか", "いいみせがちかくにありますか", "いいみせはちかくにありますか"])],
      conj: [form(FURUI, "attr", "an old (book)", "{古|ふる}い"), form(ATARASHII, "attr", "a new (bag)", "{新|あたら}しい"), form(TAKAI, "attr", "an expensive (car)", "{高|たか}い"), form(II, "attr", "a good (shop)")],
      builds: [build("There's a big car.", ["{大|おお}きい", "{車|くるま}が", "あります"], { lastWhy: "The verb, あります, comes last.", before: [["a", "b", "The adjective comes straight before the noun it describes."]] }),
        build("Is there a good shop nearby?", ["{近|ちか}くに", "いい", "{店|みせ}がありますか"], { lastWhy: "What may be there, and the verb with its か, come last.", before: [["a", "b", "いい comes straight before the noun it describes, so 近くに comes first."]] })]
    }),
    gram("i-neg", "〜くないです", "is not … (い-adjective)", {
      note: "Take off the last い and add くないです: 高い → 高くないです. いい is the exception: よくないです. More formally, 〜くありません.",
      says: [also(s("{車|くるま}は{安|やす}くないです。", "くるまはやすくないです", "Cars aren't cheap."), ["くるまはやすくありません"]),
        also(s("くつは{新|あたら}しくないです。", "くつはあたらしくないです", "The shoes aren't new."), ["くつはあたらしくありません"]),
        also(s("{今日|きょう}のじゅぎょうは{長|なが}くないです。", "きょうのじゅぎょうはながくないです", "Today's class isn't long."), ["きょうのじゅぎょうはながくありません"]),
        also(s("かばんは{大|おお}きくないです。", "かばんはおおきくないです", "The bag isn't big."), ["かばんはおおきくありません"]),
        also(s("よくないです。", "よくないです", "It's not good."), ["よくありません"])],
      conj: [form(TAKAI, "neg", "it isn't expensive", "{高|たか}い"), form(OOKII, "neg", "it isn't big", "{大|おお}きい"), form(CHIISAI, "neg", "it isn't small", "{小|ちい}さい"), form(ATARASHII, "neg", "it isn't new", "{新|あたら}しい"),
        form(FURUI, "neg", "it isn't old", "{古|ふる}い"), form(YASUI, "neg", "it isn't cheap", "{安|やす}い"), form(NAGAI, "neg", "it isn't long", "{長|なが}い"), form(II, "neg", "it isn't good")],
      builds: [build("Today's class isn't long.", ["{今日|きょう}の", "じゅぎょうは", "{長|なが}く", "ないです"], { lastWhy: "ないです closes the sentence.", before: [["a", "b", "今日の says which class, so it comes first."], ["b", "c", "The topic (じゅぎょうは) comes before what you say about it."]] }),
        build("The shoes aren't new.", ["くつは", "{新|あたら}しく", "ないです"], { lastWhy: "ないです closes the sentence.", before: [["a", "b", "The topic (くつは) comes before what you say about it."]] })]
    })
  ];

  /* ================= 3.5 This quiet town ================= */
  function na(dict, kana) { return { dict: dict, kana: kana, cls: "na" }; }
  var SHIZUKA = na("しずか", "しずか"), NIGIYAKA = na("にぎやか", "にぎやか"), KIREI = na("きれい", "きれい"), BENRI = na("べんり", "べんり"), YUUMEI = na("ゆうめい", "ゆうめい"), GENKI = na("元気", "げんき");
  var L35 = [
    word("町", "まち", ["town"], { ruby: "{町|まち}" }),
    word("山", "やま", ["mountain", "hill"], { ruby: "{山|やま}" }),
    word("川", "かわ", ["river"], { ruby: "{川|かわ}" }),
    word("海", "うみ", ["sea", "ocean"], { ruby: "{海|うみ}" }),
    word("きれい", "きれい", ["beautiful", "pretty", "clean"], { note: "a な-adjective, though it ends in い" }),
    word("しずか", "しずか", ["quiet", "calm", "peaceful"], { note: "a な-adjective; often written 静か" }),
    word("にぎやか", "にぎやか", ["lively", "busy", "bustling"], { note: "a な-adjective, of a place full of people" }),
    word("べんり", "べんり", ["convenient", "handy", "useful"], { note: "a な-adjective; often written 便利" }),
    word("ゆうめい", "ゆうめい", ["famous", "well known", "well-known"], { note: "a な-adjective; often written 有名" }),
    word("元気", "げんき", ["well", "healthy", "full of energy", "energetic", "fine"], { ruby: "{元気|げんき}", note: "a な-adjective, of people and animals" }),
    kanji("町", "まち", "w:町", ["town"], "A rice field 田 beside a street corner 丁: a town."),
    kanji("山", "やま", "w:山", ["mountain"], "Three peaks, the tallest in the middle."),
    kanji("川", "かわ", "w:川", ["river"], "Three lines of water flowing side by side."),
    kanji("元", "げん", "w:元気", ["origin", "beginning"], "The source of something. 元気 is the spirit you start out with: being well."),
    gram("kono", "この・その・あの・どの ＋ noun", "this … / that … / which …", {
      note: "これ stands alone; この always has its noun: この本. The distances are the same: near me, near you, far from us both, which?",
      says: [s("この{店|みせ}は{安|やす}いです。", "このみせはやすいです", "This shop is cheap."), s("そのかばんは{新|あたら}しいですか。", "そのかばんはあたらしいですか", "Is that bag (near you) new?"),
        s("あの{山|やま}は{高|たか}いです。", "あのやまはたかいです", "That mountain over there is high."), s("あの{人|ひと}はだれですか。", "あのひとはだれですか", "Who is that person over there?"),
        also(s("{先生|せんせい}の{車|くるま}はどの{車|くるま}ですか。", "せんせいのくるまはどのくるまですか", "Which car is the teacher's car?"), ["せんせいのくるまはどれですか", "どのくるまがせんせいのくるまですか", "どれがせんせいのくるまですか"])],
      builds: [build("That mountain over there is high.", ["あの", "{山|やま}は", "{高|たか}い", "です"], { before: [["a", "b", "あの comes straight before its noun."], ["b", "c", "The topic (あの山は) comes before what you say about it."]] }),
        build("Who is that person over there?", ["あの", "{人|ひと}は", "だれ", "ですか"], { before: [["a", "b", "あの comes straight before its noun."], ["b", "c", "The topic (あの人は) comes before the question word."]] })]
    }),
    gram("na-desu", "〜です・〜じゃないです", "is …, is not … (な-adjective)", {
      note: "Before です a な-adjective behaves like a noun: しずかです, しずかじゃないです. きれい and ゆうめい end in い but belong here.",
      says: [s("この{町|まち}はしずかです。", "このまちはしずかです", "This town is quiet."), also(s("{海|うみ}はきれいです。", "うみはきれいです", "The sea is beautiful."), ["うみがきれいです"]),
        s("このスマホはべんりです。", "このすまほはべんりです", "This phone is handy."), s("あの{店|みせ}はゆうめいですか。", "あのみせはゆうめいですか", "Is that shop over there famous?"),
        also(s("わたしの{町|まち}はにぎやかじゃないです。", "わたしのまちはにぎやかじゃないです", "My town isn't lively."), ["わたしのまちはにぎやかじゃありません", "わたしのまちはにぎやかではありません", "わたしのまちはにぎやかではないです"])],
      conj: [form(SHIZUKA, "neg", "it isn't quiet"), form(KIREI, "neg", "it isn't clean"), form(YUUMEI, "neg", "it isn't famous"), form(BENRI, "neg", "it isn't convenient"),
        form(NIGIYAKA, "neg", "it isn't lively"), form(GENKI, "neg", "he isn't well", "{元気|げんき}")],
      builds: [build("This town is quiet.", ["この", "{町|まち}は", "しずか", "です"], { before: [["a", "b", "この comes straight before its noun."], ["b", "c", "The topic (この町は) comes before what you say about it."]] }),
        build("My town isn't lively.", ["わたしの", "{町|まち}は", "にぎやか", "じゃないです"], { lastWhy: "じゃないです takes the place of です at the end.", before: [["a", "b", "わたしの says whose, so it comes before 町."], ["b", "c", "The topic (わたしの町は) comes before what you say about it."]] })]
    }),
    gram("na-noun", "〜な ＋ noun", "a … (thing)", {
      note: "な joins a な-adjective to its noun: しずかな町. It appears only there, never before です.",
      says: [s("しずかな{町|まち}です。", "しずかなまちです", "It's a quiet town."), s("きれいな{花|はな}があります。", "きれいなはながあります", "There are some beautiful flowers."),
        s("ここはゆうめいな{店|みせ}です。", "ここはゆうめいなみせです", "This (place) is a famous shop."), s("ようたさんは{元気|げんき}な{学生|がくせい}です。", "ようたさんはげんきながくせいです", "Yōta is an energetic student."),
        s("これはべんりなかばんです。", "これはべんりなかばんです", "This is a handy bag.")],
      particles: [
        { before: "しずか", after: "{町|まち}です。", en: "It's a quiet town.", target: "な", options: ["な", "の", "に", "は"],
          wrong: { "の": "の joins two nouns. A な-adjective joins with な.", "に": "しずかに is “quietly”: it goes with a verb, not a noun.", "は": "は would make “quiet” the topic of the sentence." } },
        { before: "きれいな{花|はな}", after: "あります。", en: "There are some beautiful flowers.", target: "が", options: ["が", "を", "な", "に"],
          wrong: { "を": "を marks what a verb acts on; あります acts on nothing.", "な": "な joins an adjective to a noun; 花 is the noun already.", "に": "に would make the flowers the place." } }],
      conj: [form(SHIZUKA, "attr", "a quiet (town)"), form(KIREI, "attr", "a beautiful (sea)"), form(YUUMEI, "attr", "a famous (shop)"), form(BENRI, "attr", "a handy (bag)"),
        form(NIGIYAKA, "attr", "a lively (town)"), form(GENKI, "attr", "an energetic (person)", "{元気|げんき}")],
      builds: [build("There are some beautiful flowers.", ["きれいな", "{花|はな}が", "あります"], { lastWhy: "The verb, あります, comes last.", before: [["a", "b", "きれいな comes straight before the noun it describes."]] }),
        build("This (place) is a famous shop.", ["ここは", "ゆうめいな", "{店|みせ}", "です"], { before: [["a", "b", "The topic (ここは) comes first."], ["b", "c", "ゆうめいな comes straight before the noun it describes."]] })]
    })
  ];

  /* ================= 3.6 What kind of room? ================= */
  var L36 = [
    word("家", "いえ", ["house", "home"], { ruby: "{家|いえ}", forms: [{ w: "家", r: "いえ" }, { w: "いえ", r: "いえ" }, { w: "うち", r: "うち" }], note: "the building" }),
    word("広い", "ひろい", ["spacious", "wide", "roomy"], { ruby: "{広|ひろ}い", note: "with lots of space" }),
    word("せまい", "せまい", ["narrow", "cramped", "small"], { note: "with little space; often written 狭い" }),
    word("明るい", "あかるい", ["bright", "light", "cheerful"], { ruby: "{明|あか}るい" }),
    word("暗い", "くらい", ["dark", "gloomy"], { ruby: "{暗|くら}い" }),
    word("あたたかい", "あたたかい", ["warm"], { note: "of the weather, a room or a drink; written 暖かい or 温かい" }),
    word("でも", "でも", ["but", "however"], { note: "starts a new sentence" }),
    word("色", "いろ", ["colour", "color"], { ruby: "{色|いろ}" }),
    word("白い", "しろい", ["white"], { ruby: "{白|しろ}い" }),
    word("黒い", "くろい", ["black"], { ruby: "{黒|くろ}い" }),
    word("赤い", "あかい", ["red"], { ruby: "{赤|あか}い" }),
    kanji("家", "いえ", "w:家", ["house", "home", "family"], "A pig 豕 under a roof 宀: long ago, that made it a home."),
    kanji("白", "しろ", "w:白い", ["white"], "The sun 日 with one ray on top: white light."),
    kanji("赤", "あか", "w:赤い", ["red"], "Earth 土 on top with a fire burning below: it glows red."),
    gram("donna", "どんな ＋ noun", "what kind of … ?", {
      note: "どんな goes before a noun, like この. It asks what something is like; answer with an adjective: 広い部屋です.",
      says: [s("どんな{部屋|へや}ですか。", "どんなへやですか", "What kind of room is it?"), s("{先生|せんせい}はどんな{人|ひと}ですか。", "せんせいはどんなひとですか", "What kind of person is the teacher?"),
        also(s("ようたさんの{家|いえ}はどんな{家|いえ}ですか。", "ようたさんのいえはどんないえですか", "What kind of house is Yōta's house?"), ["ようたさんのうちはどんなうちですか", "ようたさんのうちはどんないえですか", "ようたさんのいえはどんなうちですか"]),
        also(s("{駅|えき}の{近|ちか}くにどんな{店|みせ}がありますか。", "えきのちかくにどんなみせがありますか", "What kind of shops are there near the station?"), ["えきのちかくにはどんなみせがありますか", "どんなみせがえきのちかくにありますか"])],
      builds: [build("What kind of person is the teacher?", ["{先生|せんせい}は", "どんな", "{人|ひと}", "ですか"], { before: [["a", "b", "The topic (先生は) comes first."], ["b", "c", "どんな comes straight before its noun."]] }),
        build("What kind of house is Yōta's house?", ["ようたさんの", "{家|いえ}は", "どんな", "{家|いえ}", "ですか"], { before: [["a", "b", "The owner (ようたさんの) comes before the thing."], ["b", "c", "The topic (ようたさんの家は) comes before the question."], ["c", "d", "どんな comes straight before its noun."]] })]
    }),
    gram("ga-but", "〜が、〜", "…, but …", {
      note: "At the end of a sentence's first half, after です or ます, が means “but”. でも says the same at the start of a new sentence.",
      says: [also(s("{部屋|へや}は{古|ふる}いですが、{広|ひろ}いです。", "へやはふるいですがひろいです", "The room is old, but it's spacious."), ["へやはふるいですでもひろいです"]),
        also(s("この{店|みせ}は{小|ちい}さいですが、ゆうめいです。", "このみせはちいさいですがゆうめいです", "This shop is small, but it's famous."), ["このみせはちいさいですでもゆうめいです"]),
        also(s("このくつは{高|たか}いですが、いいくつです。", "このくつはたかいですがいいくつです", "These shoes are expensive, but they're good shoes."), ["このくつはたかいですでもいいくつです"]),
        also(s("テレビはありますが、いすはありません。", "てれびはありますがいすはありません", "There's a TV, but there are no chairs."), ["てれびはありますがいすがありません", "てれびがありますがいすがありません", "てれびがありますがいすはありません", "てれびはありますでもいすはありません"])],
      particles: [
        { before: "{部屋|へや}は{古|ふる}いです", after: "、{広|ひろ}いです。", en: "The room is old, but it's spacious.", target: "が", options: ["が", "と", "は", "から"],
          wrong: { "と": "と joins nouns into a list; it doesn't mean “but”.", "は": "は marks a topic, not the join between two halves of a sentence.", "から": "After です, から means “because”: old, and SO spacious?" } },
        { before: "テレビ", after: "ありますが、いすはありません。", en: "There's a TV, but there are no chairs.", target: "は", options: ["は", "が", "を", "に"],
          accept: { "が": "Also grammatical. With は on both sides, though, the contrast is clearer: a TV, yes; chairs, no." },
          wrong: { "を": "を marks what a verb acts on; あります acts on nothing.", "に": "に would make the TV the place." } }],
      builds: [build("The room is old, but it's spacious.", ["{部屋|へや}は", "{古|ふる}いです", "が、", "{広|ひろ}いです"], { lastWhy: "“It's spacious” is the second half, after “but”.", before: [["a", "b", "The topic (部屋は) comes first."], ["b", "c", "が follows the first half of the sentence."]] }),
        build("There's a TV, but there are no chairs.", ["テレビは", "ありますが、", "いすは", "ありません"], { lastWhy: "“There are none” is the second half, after “but”.", before: [["a", "b", "The thing (テレビは) comes before its verb."], ["b", "c", "The first half, up to が, comes before the second."]] })]
    }),
    gram("yo-ne", "〜ね・〜よ", "…, isn't it? / …, you know", {
      note: "At the very end. ね shares something with your listener and expects a yes; よ tells them something they may not know.",
      says: [s("{今日|きょう}はあたたかいですね。", "きょうはあたたかいですね", "It's warm today, isn't it?"), s("きれいな{部屋|へや}ですね。", "きれいなへやですね", "It's a beautiful room, isn't it?"),
        s("あの{店|みせ}は{安|やす}いですよ。", "あのみせはやすいですよ", "That shop over there is cheap, you know."), also(s("{外|そと}にねこがいますよ。", "そとにねこがいますよ", "There's a cat outside, you know."), ["ねこがそとにいますよ"])],
      particles: [
        { before: "{今日|きょう}はあたたかいです", after: "。", en: "It's warm today, isn't it?", target: "ね", options: ["ね", "よ", "が", "を"],
          wrong: { "よ": "Grammatical, but it says “it's warm, you know”, as if they hadn't noticed. For “isn't it?”, ね.", "が": "が leaves the sentence hanging: “it's warm today, but …”.", "を": "を marks what a verb acts on; it can't end a sentence here." } },
        { before: "あの{店|みせ}は{安|やす}いです", after: "。", en: "That shop over there is cheap, you know. (It's news to them.)", target: "よ", options: ["よ", "ね", "か", "を"],
          wrong: { "ね": "Grammatical, but it says “it's cheap, isn't it?”, as if they already knew. For news, よ.", "か": "か would ask: “is that shop cheap?”.", "を": "を marks what a verb acts on; it can't end a sentence here." } }],
      builds: [build("It's a beautiful room, isn't it?", ["きれいな", "{部屋|へや}", "です", "ね"], { lastWhy: "ね goes at the very end, after です.", before: [["a", "b", "きれいな comes straight before the noun it describes."], ["b", "c", "です follows the noun."]] }),
        build("There's a cat outside, you know.", ["{外|そと}に", "ねこが", "います", "よ"], { lastWhy: "よ goes at the very end, after the verb.", before: [["a", "c", "The verb, います, comes after the place."], ["b", "c", "The verb, います, comes after what is there."]] })]
    })
  ];

  /* ================= the unit ================= */
  var F3 = [
    lesson("3.1", "There is, there are", "Say what there is, and who, with あります and います; say where with に, and join things with と.",
      L31, ["w:あります", "w:います", "w:部屋", "w:つくえ", "w:いす", "w:かばん"]),
    lesson("3.2", "On, under, next to", "Say exactly where something is — on, under, in, next to — and ask where with どこに.",
      L32, ["w:上", "w:下", "w:中", "w:前", "w:となり", "w:近く"]),
    lesson("3.3", "Around town", "Ask whether there is a shop or a bank nearby, say there isn't, and say there is nothing or nobody at all.",
      L33, ["w:コンビニ", "w:店", "w:お金", "w:公園", "w:銀行", "w:だれ"]),
    lesson("3.4", "Big, small, old, new", "Describe things with い-adjectives, before です and before a noun, and say they are not.",
      L34, ["w:大きい", "w:小さい", "w:新しい", "w:高い", "w:安い", "w:いい"]),
    lesson("3.5", "This quiet town", "Point out this, that or which thing with この・その・あの・どの, and describe a place with な-adjectives.",
      L35, ["w:町", "w:山", "w:川", "w:海", "w:きれい", "w:しずか"]),
    lesson("3.6", "What kind of room?", "Ask what something is like with どんな, set two facts against each other with が, and end a sentence with ね or よ.",
      L36, ["w:家", "w:広い", "w:明るい", "w:白い", "w:黒い", "w:赤い"])
  ];
  J.addUnit("s1", { id: "F3", name: "Things and places", lessons: F3, checkpoint: "cp-F3",
    can: { R: "Read what is where in a room or a town, and a short description of a place.", L: "Catch where something is, whether there is any, and what a place is like.",
      W: "Write what there is and where, and describe a place with both kinds of adjective.", S: "Ask for a place nearby and describe your room (when speaking is on)." } });
  J.addCheckpoint({ id: "cp-F3", unit: "F3", title: "Things and places checkpoint", skills: ["R", "W", "L"] });

  J.spine();
})();

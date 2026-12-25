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
    media: { scene: { title: "Akari's room", bg: "ja.bg.room", left: Y, right: A, alt: "Akari's bedroom in the afternoon: a desk and chair, a bed, a small television under the window, flowers on the sill, and a white cat sitting in the open window.", lines: [
      F(A, "どうぞ。わたしの{部屋|へや}です。", "Come in. This is my room.", "happy"),
      F(Y, "あ、テレビがあります！", "Oh, there's a TV!", "happy"),
      L(A, "はい。つくえとベッドもあります。", "Yes. There's a desk and a bed too."),
      F(Y, "{花|はな}もあります。", "There are flowers too.", "thinking"),
      F(Y, "…あ、まどにねこがいます。", "…Oh, there's a cat at the window.", "surprised"),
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
      ["に, not で", "Where a thing or a person IS takes に. で comes later (4.4), for where something is done, and for where an event, such as a class, takes place."],
      ["も takes が's place", "Just as it does with は: テレビもあります, never テレビがもあります."],
      ["何 reads なに here", "Before が, {何|なに} is なに: {何|なに}がありますか. Before です it is なん."]
    ],
    culture: [
      ["Shoes off", "In a Japanese home you take your shoes off just inside the door, then step up into the house in socks or slippers."],
      ["“I have” is “there is”", "Japanese often says there IS where English says you HAVE: ともだちがいます, I have a friend; あしたじゅぎょうがあります, I have a class tomorrow."]
    ],
    passage: { title: "In Akari's room", lines: [
      L(Y, "ここはあかりさんの{部屋|へや}ですか。", "Is this your room, Akari?"), L(A, "はい、そうです。", "Yes, it is."),
      L(Y, "つくえに{本|ほん}とペンがあります。", "There's a book and a pen on the desk."), L(A, "いすとベッドもあります。", "There's a chair and a bed too."),
      L(Y, "まどにねこがいます。あかりさんのねこですか。", "There's a cat at the window. Is it your cat?"), L(A, "いいえ、ちがいます。", "No, it isn't.")
    ], q: { q: "What is on the desk?", options: ["a bag", "a book and a pen", "a cat", "flowers"], a: 1, why: "つくえに{本|ほん}とペンがあります — there's a book and a pen on the desk." } },
    shadow: [L(A, "{部屋|へや}につくえがあります。", "There's a desk in the room."), L(Y, "ねこがいます。", "There's a cat."), L(A, "つくえといすがあります。", "There's a desk and a chair.")],
    go: "words, three kanji and four patterns · about 15 minutes"
  });

  /* ================= 3.2 ================= */
  page("3.2", {
    media: { panel: {
      img: "ja.panel.room.1", w: 1800, h: 1350,
      alt: "Manga panel in Akari's room: on the right, Yōta is on his hands and knees by the bed, searching in a panic; on the left, Akari points down at an open cardboard box where a white cat sits, eyes shut and content, on top of a smartphone.",
      bubbles: [
        { who: Y, ja: "スマホは\nどこに\nありますか！？", en: "Where's my phone!?", x: 82, y: 20, rx: 11, ry: 17, tail: [67, 46], size: 2.6 },
        { who: A, ja: "ねこの\n{下|した}に\nあります。", en: "It's under the cat.", x: 15, y: 18, rx: 10, ry: 14, tail: [30, 32], size: 2.7 }
      ] } },
    hook: [{ p: "Yōta's phone is missing, and the visitor is sitting on it. One pattern pins down where anything is: thing, の, position, に." }],
    core: [
      { p: "English puts the position first: “ON the desk”. Japanese puts it last: つくえの{上|うえ}, “the desk's top”." },
      { table: { head: ["Position", "Reading", "Where"], rows: [["{上|うえ}", "うえ", "on, above"], ["{下|した}", "した", "under, below"], ["{中|なか}", "なか", "in, inside"], ["{前|まえ}", "まえ", "in front of"],
        ["{後|うし}ろ", "うしろ", "behind"], ["となり", "となり", "next to"], ["{近|ちか}く", "ちかく", "near"], ["{外|そと}", "そと", "outside"]] } },
      { p: "Then に, as in 3.1: つくえの{上|うえ}に{本|ほん}があります — there's a book on the desk." },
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
    ], q: { q: "What is on the desk?", options: ["the phone", "a book and some flowers", "a box", "a cat"], a: 1, why: "つくえの{上|うえ}に{本|ほん}と{花|はな}があります — there's a book and some flowers on the desk." } },
    shadow: [L(A, "つくえの{上|うえ}に{本|ほん}があります。", "There's a book on the desk."), L(Y, "スマホはどこにありますか。", "Where is the phone?"), L(A, "ねこはベッドの{下|した}にいます。", "The cat is under the bed.")],
    go: "words, four kanji and three patterns · about 15 minutes"
  });

  /* ================= 3.3 ================= */
  page("3.3", {
    media: { scene: { title: "The last rice ball", bg: "ja.bg.konbini", left: Y, right: A, alt: "Inside a convenience store at midday: bright shelves, a chilled cabinet with nothing left but a few bottles of tea and one rice ball half hidden behind them, and a white cat sitting outside the glass doors.", lines: [
      L(A, "あ、{店|みせ}の{前|まえ}にねこがいます。", "Oh, there's a cat in front of the shop."),
      F(Y, "おにぎりがありません！", "There aren't any rice balls!", "surprised"),
      F(A, "おべんとうは？", "What about the boxed lunches?", "thinking"),
      F(Y, "おべんとうもありません。{何|なに}もありません！", "There aren't any of those either. There's nothing!", "troubled"),
      F(A, "おにぎりはあそこです。お{茶|ちゃ}の{後|うし}ろにあります。", "The rice balls are over there, behind the tea.", "happy", { yota: "surprised" }),
      F(Y, "ありがとうございます！…あ、お{金|かね}がありません。", "Thank you!… Oh. I have no money.", "troubled", { akari: "surprised" })
    ] } },
    hook: [{ p: "What there is, what there isn't, and when there is nothing at all. Press the text box to move through the scene." }],
    core: [
      { p: "To ask whether there is one, add か: {近|ちか}くにコンビニがありますか — is there a convenience store nearby?" },
      { p: "Answer with the verb. For “no”, ます becomes ません:" },
      { table: { head: ["", "Yes, there is", "No, there isn't"], rows: [["things, places", "はい、あります。", "いいえ、ありません。"], ["people, animals", "はい、います。", "いいえ、いません。"]] } },
      { p: "In questions and negatives が often becomes は: お{金|かね}はありません. Both are right." },
      { p: "“Nothing” is {何|なに}も with a negative: {何|なに}もありません. “Nobody” is だれも with a negative: だれもいません." },
      { p: "だれ is “who”: {部屋|へや}にだれがいますか — who is in the room?" }
    ],
    patterns: [
      pt("Ｐに　Ｔが　ありますか。", "Is there a T in P?", "{近|ちか}くに{銀行|ぎんこう}がありますか。", "Is there a bank nearby?"),
      pt("Ｔが　ありません。", "There isn't a T; I have no T.", "お{金|かね}がありません。", "I have no money."),
      pt("{何|なに}も　ありません。", "There is nothing.", "はこの{中|なか}に{何|なに}もありません。", "There's nothing in the box."),
      pt("だれも　いません。", "There is nobody.", "{公園|こうえん}にだれもいません。", "There's nobody in the park.")
    ],
    listen: "Listen to the very end: ます says there is, ません says there isn't.",
    lines: [
      L(Y, "すみません、{近|ちか}くに{銀行|ぎんこう}はありますか。", "Excuse me, is there a bank nearby?"),
      L(A, "はい、{郵便局|ゆうびんきょく}のとなりにあります。", "Yes, it's next to the post office."),
      L(Y, "{駅|えき}の{前|まえ}にスーパーがありますか。", "Is there a supermarket in front of the station?"),
      L(A, "いいえ、ありません。コンビニがあります。", "No, there isn't. There's a convenience store."),
      L(N, "{病院|びょういん}は{公園|こうえん}の{後|うし}ろにあります。", "The hospital is behind the park."),
      L(Y, "{店|みせ}の{中|なか}にだれがいますか。", "Who is inside the shop?"),
      L(A, "だれもいません。{今日|きょう}は{休|やす}みです。", "Nobody. It's closed today."),
      L(Y, "かばんの{中|なか}に{何|なに}もありません！", "There's nothing in my bag!")
    ],
    pitfalls: [
      ["No じゃないです after a verb", "じゃないです belongs to です: {本|ほん}じゃないです. A verb makes its own negative: あります → ありません."],
      ["何も needs ません", "{何|なに}もあります does not mean “there is something”. In this meaning {何|なに}も and だれも always end in a negative."],
      ["No が with も", "{何|なに}がもありません is wrong: も takes が's place."],
      ["だれ goes with います", "People take います, and so does the question: だれがいますか, never だれがありますか."],
      ["人: ひと or じん", "On its own it is {人|ひと}. After a country it is じん: イギリス{人|じん}."]
    ],
    culture: [
      ["More than a shop", "コンビニ is short for コンビニエンスストア. Many are open day and night, and they do far more than sell snacks: people pay bills, send parcels, print documents and take out cash there."],
      ["Asking a stranger", "Begin with すみません, then ask whether there is one: すみません、{近|ちか}くにトイレはありますか. It is softer than going straight to どこですか."],
      ["〒", "The mark 〒 means the post: look for it on post offices and red post boxes, and in front of a postcode in an address."]
    ],
    passage: { title: "Lunch, somehow", lines: [
      L(Y, "すみません、{近|ちか}くにスーパーがありますか。", "Excuse me, is there a supermarket nearby?"), L(N, "スーパーはありません。{駅|えき}の{前|まえ}にコンビニがあります。", "There's no supermarket. There's a convenience store in front of the station."),
      L(Y, "おべんとうはありますか。", "Do they have boxed lunches?"), L(N, "はい、おべんとうとおにぎりがあります。", "Yes, there are boxed lunches and rice balls."),
      L(Y, "お{金|かね}がありません。{銀行|ぎんこう}はどこにありますか。", "I have no money. Where is the bank?"), L(N, "コンビニのとなりにあります。", "It's next to the convenience store.")
    ], q: { q: "What is next to the convenience store?", options: ["a supermarket", "a bank", "a post office", "a park"], a: 1, why: "{銀行|ぎんこう}はどこにありますか。— コンビニのとなりにあります。 The bank is next to it." } },
    shadow: [L(Y, "{近|ちか}くに{銀行|ぎんこう}がありますか。", "Is there a bank nearby?"), L(A, "いいえ、ありません。", "No, there isn't."), L(A, "{部屋|へや}にだれもいません。", "There's nobody in the room.")],
    go: "words, four kanji and three patterns · about 16 minutes"
  });

  /* ================= 3.4 ================= */
  page("3.4", {
    media: { scene: { title: "New shoes", bg: "ja.bg.station", left: Y, right: A, alt: "A station platform on a clear morning.", lines: [
      F(Y, "あかりさん、{新|あたら}しいくつです！", "Akari, look: new shoes!", "happy"),
      F(A, "{高|たか}いくつですか。", "Are they expensive shoes?", "thinking"),
      F(Y, "いいえ、{高|たか}くないです。{安|やす}いです！", "No, they're not expensive. They're cheap!", "happy"),
      F(A, "…{大|おお}きくないですか。", "…Aren't they a bit big?", "troubled"),
      F(Y, "{大|おお}きくないです。ちょうどいいです！", "They're not big. They're just right!", "surprised"),
      F(A, "くつの{上|うえ}にねこがいます。", "There's a cat on your shoes.", "happy", { yota: "troubled" })
    ] } },
    hook: [{ p: "Words that end in い describe things: before です, or straight before a noun. Press the text box to move through the scene." }],
    core: [
      { p: "Every adjective in this lesson ends in い. It works in two places, and looks the same in both:" },
      { table: { head: ["Where", "Example", "Means"], rows: [["before です", "くつは{新|あたら}しいです。", "The shoes are new."], ["before a noun", "{新|あたら}しいくつ", "new shoes"]] } },
      { p: "Nothing goes between the adjective and its noun: no の, no な." },
      { p: "For “not”, the adjective itself changes. Take off the last い and add くないです:" },
      { table: { head: ["", "It is …", "It isn't …"], rows: [["expensive", "{高|たか}いです", "{高|たか}くないです"], ["big", "{大|おお}きいです", "{大|おお}きくないです"], ["long", "{長|なが}いです", "{長|なが}くないです"], ["good", "いいです", "よくないです"]] } },
      { p: "いい is the odd one out. Its other forms come from its older twin, よい: よくないです." }
    ],
    patterns: [
      pt("Ｘは　〜いです。", "X is …", "ようたさんのくつは{新|あたら}しいです。", "Yōta's shoes are new."),
      pt("〜い　Ｘ", "a … X: the adjective goes straight before the noun.", "{大|おお}きい{車|くるま}があります。", "There's a big car."),
      pt("〜くないです。", "It isn't …: い comes off, くないです goes on.", "{今日|きょう}のじゅぎょうは{長|なが}くないです。", "Today's class isn't long."),
      pt("いい　→　よくないです。", "good → not good: the exception.", "よくないです。", "It's not good.")
    ],
    listen: "Listen for く before ないです: it is the sign that the い has gone.",
    lines: [
      L(Y, "すみません、ケーキは{大|おお}きいですか。", "Excuse me, is the cake big?"),
      L(M, "いいえ、{大|おお}きくないです。{小|ちい}さいケーキです。", "No, it isn't big. It's a small cake."),
      L(A, "{駅|えき}の{近|ちか}くに{新|あたら}しい{店|みせ}があります。", "There's a new shop near the station."),
      L(Y, "{安|やす}い{店|みせ}ですか。", "Is it a cheap shop?"),
      L(A, "いいえ、{安|やす}くないです。", "No, it isn't cheap."),
      L(Y, "あれはいい{車|くるま}です。", "That's a nice car over there."),
      L(N, "{長|なが}いでんしゃです。", "It's a long train."),
      L(Y, "{昼休|ひるやす}みはみじかいです。", "The lunch break is short.")
    ],
    pitfalls: [
      ["Not 高いじゃないです", "“It isn't expensive” is {高|たか}くないです. じゃないです is for nouns, as in {本|ほん}じゃないです; an い-adjective changes its own ending."],
      ["No の before the noun", "{新|あたら}しいのくつ is a common slip. The adjective needs no helper: {新|あたら}しいくつ. (You will also meet {大|おお}きな and {小|ちい}さな before a noun: two set forms, as right as {大|おお}きい and {小|ちい}さい.)"],
      ["いい → よくないです", "People don't say いくないです. Only the form いい keeps its い: いいです, いい{店|みせ}, but よくないです."],
      ["古い is for things", "An old bag is {古|ふる}い. An old person is not: {古|ふる}い{人|ひと} would be someone old-fashioned."],
      ["高い does two jobs", "It means both “expensive” and “high”. The noun tells you which: a car's price, a mountain's height."]
    ],
    culture: [
      ["大, 中, 小", "Menus and cups often mark sizes with one kanji each: {大|だい} large, {中|ちゅう} medium, {小|しょう} small. Many toilets also have a {大|だい} and a {小|しょう} flush."],
      ["Aren't they big?", "Asking with a negative is a gentle way to give an opinion: {大|おお}きくないですか, “aren't they a bit big?”. It invites the other person to agree."]
    ],
    passage: { title: "At the shoe shop", lines: [
      L(Y, "あ、いいくつがあります。", "Oh, there are some nice shoes."), L(A, "{高|たか}いですか。", "Are they expensive?"),
      L(Y, "いいえ、{高|たか}くないです。{三千円|さんぜんえん}です。", "No, they aren't. They're 3,000 yen."), L(A, "{大|おお}きくないですか。", "Aren't they a bit big?"),
      L(Y, "あ、{大|おお}きいです。…{小|ちい}さいくつはありますか。", "Oh, they are big… Are there any small ones?"), L(A, "{店|みせ}の{人|ひと}はあそこにいます。", "The shop assistant is over there.")
    ], q: { q: "What is wrong with the shoes?", options: ["They're expensive.", "They're old.", "They're big.", "They're short."], a: 2, why: "{大|おお}きいです — they're big. At 3,000 yen, they aren't expensive." } },
    shadow: [L(Y, "{新|あたら}しいくつです。", "They're new shoes."), L(Y, "{高|たか}くないです。", "They aren't expensive."), L(A, "{近|ちか}くにいい{店|みせ}がありますか。", "Is there a good shop nearby?")],
    go: "words, five kanji, three patterns and the くない form · about 17 minutes"
  });

  /* ================= 3.5 ================= */
  page("3.5", {
    media: { panel: {
      img: "ja.panel.town.1", w: 1800, h: 1326,
      alt: "Manga panel on a hill path above a small town with a river, mountains and the sea: on the right, Yōta, the view behind him, shouts with his hands cupped round his mouth; on the left, Akari watches him with a wry smile; a white cat on the fence bristles in fright.",
      bubbles: [
        { who: Y, ja: "きれいな\n{海|うみ}です！\nやっほー！！", en: "What a beautiful sea! Yoo-hoo!!", x: 87, y: 17, rx: 11, ry: 15, tail: [79, 35], size: 2.6 },
        { who: A, ja: "…しずかな\n{町|まち}でした。", en: "…It was a quiet town.", x: 14, y: 17, rx: 10, ry: 14, tail: [25, 34], size: 2.7 }
      ] } },
    hook: [{ p: "Akari shows Yōta her quiet town. It stays quiet for about a minute. Look at the な: きれいな{海|うみ}, しずかな{町|まち}." }],
    core: [
      { p: "この, その, あの and どの point at a noun, and never stand without one:" },
      { table: { head: ["", "near me", "near you", "far from us both", "which?"], rows: [["alone", "これ", "それ", "あれ", "どれ"], ["with a noun", "この{町|まち}", "その{町|まち}", "あの{町|まち}", "どの{町|まち}"]] } },
      { p: "Japanese has a second kind of adjective, the な-adjective: しずか, にぎやか, きれい, べんり, ゆうめい, {元気|げんき}." },
      { p: "Before です it needs nothing: この{町|まち}はしずかです. Before a noun it takes な: しずかな{町|まち}." },
      { p: "Side by side with the い-adjectives of 3.4:" },
      { table: { head: ["", "い-adjective", "な-adjective"], rows: [["it is", "{高|たか}いです", "しずかです"], ["it isn't", "{高|たか}くないです", "しずかじゃないです"], ["before a noun", "{高|たか}い{山|やま}", "しずかな{町|まち}"]] } }
    ],
    patterns: [
      pt("この　Ｘは　〜です。", "This X is …", "この{店|みせ}は{安|やす}いです。", "This shop is cheap."),
      pt("Ｘは　しずかです。", "X is quiet: a な-adjective, as it is, before です.", "この{町|まち}はしずかです。", "This town is quiet."),
      pt("Ｘは　しずかじゃないです。", "X isn't quiet: just like a noun.", "わたしの{町|まち}はにぎやかじゃないです。", "My town isn't lively."),
      pt("しずかな　Ｘ", "a quiet X: な joins it to its noun.", "ここはゆうめいな{店|みせ}です。", "This (place) is a famous shop.")
    ],
    listen: "Listen for な: it tells you that the noun is coming next.",
    lines: [
      L(Y, "この{町|まち}はしずかです。", "This town is quiet."),
      L(A, "{駅|えき}の{前|まえ}はにぎやかです。", "In front of the station, it's lively."),
      L(Y, "あの{山|やま}は{高|たか}いですか。", "Is that mountain over there high?"),
      L(A, "いいえ、{高|たか}くないです。きれいな{山|やま}です。", "No, it isn't. It's a beautiful mountain."),
      L(Y, "{川|かわ}の{近|ちか}くに{公園|こうえん}がありますか。", "Is there a park near the river?"),
      L(A, "はい。ゆうめいな{公園|こうえん}です。", "Yes. It's a famous park."),
      L(Y, "あの{人|ひと}はだれですか。", "Who is that person over there?"),
      L(M, "ようたさんは{今日|きょう}も{元気|げんき}です。", "Yōta is full of energy today, as always.")
    ],
    pitfalls: [
      ["この can't stand alone", "このはいいです is missing its noun. Say これはいいです, or この{店|みせ}はいいです."],
      ["これ can't take a noun", "これ{本|ほん} is wrong: この{本|ほん}. これ already means “this THING”."],
      ["きれい and ゆうめい end in い", "They are な-adjectives all the same: きれいな{花|はな}, きれいじゃないです — never きれくないです."],
      ["No な before です", "しずかなです is wrong. な is only for a noun that follows: しずかな{町|まち}です."],
      ["No な after an い-adjective", "{高|たか}いな{山|やま} mixes the two kinds. い-adjectives go straight on: {高|たか}い{山|やま}."]
    ],
    culture: [
      ["Mountains in view", "Most of Japan is mountainous, and its towns fill the flat land between the hills and the sea. From many towns you can see both."],
      ["お元気ですか", "お{元気|げんき}ですか is “how are you?”, but people keep it for someone they haven't seen for a while, not for every morning. The answer: はい、{元気|げんき}です."],
      ["やっほー", "The call people shout from a mountain or a hilltop, to hear the echo come back. Not for quiet towns."]
    ],
    passage: { title: "Akari's town", lines: [
      L(Y, "あかりさんの{町|まち}は{大|おお}きいですか。", "Is your town big, Akari?"), L(A, "いいえ、{小|ちい}さい{町|まち}です。{山|やま}と{川|かわ}があります。", "No, it's a small town. There are mountains and a river."),
      L(Y, "しずかな{町|まち}ですか。", "Is it a quiet town?"), L(A, "はい、{毎日|まいにち}しずかです。{海|うみ}も{近|ちか}くにあります。", "Yes, it's quiet every day. The sea is nearby too."),
      L(Y, "ゆうめいな{店|みせ}がありますか。", "Is there a famous shop?"), L(A, "いいえ、ありません。いいカフェがあります。", "No, there isn't. There's a good café.")
    ], q: { q: "What is Akari's town like?", options: ["big and quiet", "small and quiet", "small and lively", "big and famous"], a: 1, why: "{小|ちい}さい{町|まち}です and {毎日|まいにち}しずかです — small, and quiet every day." } },
    shadow: [L(A, "この{町|まち}はしずかです。", "This town is quiet."), L(Y, "きれいな{海|うみ}です。", "It's a beautiful sea."), L(Y, "あの{人|ひと}はだれですか。", "Who is that person over there?")],
    go: "words, four kanji, three patterns and the な of な-adjectives · about 17 minutes"
  });

  /* ================= 3.6 ================= */
  page("3.6", {
    media: { scene: { title: "Whose cat?", bg: "ja.bg.cafe", left: Y, right: M, alt: "The café in the afternoon; Makoto has come out from behind the counter, looking for something.", lines: [
      F(M, "うちのねこがいません…。", "I can't find my cat…", "troubled"),
      F(Y, "どんなねこですか。", "What kind of cat is it?", "thinking"),
      L(M, "{白|しろ}いねこです。{名前|なまえ}は「コーヒー」です。", "A white cat. Its name is “Coffee”."),
      F(Y, "{白|しろ}いですが、{名前|なまえ}は「コーヒー」ですか！？", "It's white, but its name is “Coffee”!?", "surprised"),
      F(M, "はい、「コーヒー」です。", "Yes, “Coffee”.", "happy"),
      F(Y, "いい{名前|なまえ}ですね。…あ、ドアの{外|そと}にいますよ。", "That's a nice name. …Oh, it's just outside the door, you know.", "happy", { makoto: "surprised" }),
      F(M, "あ、コーヒー！", "Ah — Coffee!", "happy")
    ] } },
    hook: [{ p: "The white cat has a home after all. どんな asks what something is like, が turns the sentence round, and よ breaks the news. Press the text box to move through the scene." }],
    core: [
      { p: "どんな goes before a noun and asks what it is like: どんな{部屋|へや}ですか." },
      { p: "Either kind of adjective can answer: {広|ひろ}い{部屋|へや}です, or しずかな{部屋|へや}です." },
      { p: "To set two facts against each other, end the first with が: {古|ふる}いですが、{広|ひろ}いです — it's old, but it's spacious." },
      { p: "でも means “but” too, and opens a new sentence: {古|ふる}いです。でも、{広|ひろ}いです." },
      { p: "Two little words go at the very end and change the feeling, not the facts:" },
      { table: { head: ["Ending", "What it does", "Example"], rows: [["ね", "shares it: you see it too, don't you?", "きれいですね。"], ["よ", "tells it: you may not know this", "{外|そと}にいますよ。"]] } }
    ],
    patterns: [
      pt("どんな　Ｘですか。", "What kind of X is it?", "どんな{部屋|へや}ですか。", "What kind of room is it?"),
      pt("〜ですが、〜です。", "It's …, but it's …", "{部屋|へや}は{古|ふる}いですが、{広|ひろ}いです。", "The room is old, but it's spacious."),
      pt("〜です。でも、〜です。", "It's … . But it's … : the same, in two sentences.", "{部屋|へや}はせまいです。でも、{明|あか}るいです。", "The room is cramped. But it's bright."),
      pt("〜ですね。", "It's …, isn't it?", "{今日|きょう}はあたたかいですね。", "It's warm today, isn't it?"),
      pt("〜ですよ。", "It's …, you know.", "あの{店|みせ}は{安|やす}いですよ。", "That shop over there is cheap, you know.")
    ],
    listen: "Listen to the last sound: ね waits for you to agree, よ hands you something new.",
    lines: [
      L(Y, "あかりさんの{家|いえ}はどんな{家|いえ}ですか。", "What kind of house is yours, Akari?"),
      L(A, "{古|ふる}いですが、{明|あか}るい{家|いえ}です。", "It's old, but it's a bright house."),
      L(Y, "いいですね。", "That's nice."),
      L(M, "わたしの{家|いえ}は{暗|くら}いです。でも、{広|ひろ}いですよ。", "My house is dark. But it's spacious, you know."),
      L(M, "{今日|きょう}はあたたかいですね。", "It's warm today, isn't it?"),
      L(A, "そうですね。", "It is, isn't it."),
      L(M, "この{赤|あか}いかさはだれのかさですか。", "Whose is this red umbrella?"),
      L(A, "ようたさんのかさですよ。", "It's Yōta's umbrella."),
      L(N, "{黒|くろ}い{車|くるま}の{中|なか}にだれもいません。", "There's nobody in the black car.")
    ],
    pitfalls: [
      ["Two different が", "After a noun, が marks what is there: ねこがいます. After です or ます, が is “but”: {古|ふる}いですが、…"],
      ["が ends, でも begins", "が closes the first half of one sentence; でも opens a new one. {古|ふる}いです、でも{広|ひろ}いです is fine in a chat, but write it as two sentences."],
      ["広い for a room", "How much space a room has is {広|ひろ}い or せまい. {大|おお}きい is about the size of a thing: {大|おお}きいつくえ, {大|おお}きい{車|くるま}."],
      ["Don't put よ on everything", "よ tells people something. On every sentence it sounds pushy, and to a teacher who already knows, a little rude."],
      ["どんな or どの", "どの picks one out of several: どの{部屋|へや}ですか, which room? どんな asks what it is like."]
    ],
    culture: [
      ["いえ or うち", "{家|いえ} is the building. うち is “my place”, home and the people in it, and you'll hear it more in conversation: うちのねこ is “our cat”. Both can be written 家."],
      ["Weather first", "Many conversations open with {今日|きょう}はあたたかいですね. No answer is easier: そうですね."],
      ["The colour of a green light", "A green traffic light is called {青|あお}, “blue”: the old word covered both blue and green."]
    ],
    passage: { title: "Yōta's room", lines: [
      L(A, "ようたさんの{部屋|へや}はどんな{部屋|へや}ですか。", "What kind of room is yours, Yōta?"), L(Y, "せまいですが、{明|あか}るいです。", "It's small, but it's bright."),
      L(Y, "{黒|くろ}いつくえと{赤|あか}いいすがあります。", "There's a black desk and a red chair."), L(A, "いい{色|いろ}ですね。まどの{外|そと}に{何|なに}がありますか。", "Nice colours. What is there outside the window?"),
      L(Y, "きれいな{川|かわ}がありますよ。", "There's a beautiful river."), L(Y, "…あ、{白|しろ}いねこがいます！", "…Oh, there's a white cat!"), L(A, "コーヒーですね。", "That'll be Coffee.")
    ], q: { q: "What is Yōta's room like?", options: ["spacious, but dark", "small, but bright", "old, but warm", "small and dark"], a: 1, why: "せまいですが、{明|あか}るいです — it's small, but it's bright." } },
    shadow: [L(Y, "どんな{部屋|へや}ですか。", "What kind of room is it?"), L(A, "{古|ふる}いですが、{広|ひろ}いです。", "It's old, but it's spacious."), L(M, "{今日|きょう}はあたたかいですね。", "It's warm today, isn't it?")],
    go: "words, three kanji and three patterns · about 16 minutes"
  });
})();

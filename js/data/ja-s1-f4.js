/* Kurenai OS — data/ja-s1-f4.js
   Stage 1 (基 Foundations), unit F4: Doing things. Its words, kanji, grammar, lessons and checkpoint
   (docs/japanese-plan.md §3.1), AUTHORED and original, in the shape js/data/ja-s1.js describes.
   A sentence may carry `alt` (kana): other ways to say the same thing, accepted when it is typed. */
(function () {
  "use strict";
  var J = window.KOS_JA, B = J.author, word = B.word, kanji = B.kanji, gram = B.gram, s = B.s, build = B.build, form = B.form, lesson = B.lesson;
  function also(sentence, alt) { sentence.alt = alt.filter(function (a) { return a !== sentence.kana; }); return sentence; }
  /* Japanese lets the pieces before the verb change places: every order of `parts`, then `end` */
  function ways(parts, end) {
    if (!parts.length) return [end];
    return parts.reduce(function (out, p, i) {
      return out.concat(ways(parts.slice(0, i).concat(parts.slice(i + 1)), end).map(function (rest) { return p + rest; }));
    }, []);
  }
  /* “I …”: わたしは is usually dropped, and right when it is there */
  function me(sentence, alt) { var all = [sentence.kana].concat(alt || []); return also(sentence, all.concat(all.map(function (a) { return "わたしは" + a; }))); }

  /* the unit's verbs, for the forms to pick and to make */
  function g1(dict, kana, o) { var v = { dict: dict, kana: kana, cls: "godan" }; if (o) v.iku = true; return v; }
  function g2(dict, kana) { return { dict: dict, kana: kana, cls: "ichidan" }; }
  var TABERU = g2("食べる", "たべる"), MIRU = g2("見る", "みる"), NOMU = g1("飲む", "のむ"), YOMU = g1("読む", "よむ"), KAKU = g1("書く", "かく"), KIKU = g1("聞く", "きく"),
    SURU = { dict: "する", kana: "する", cls: "suru" };
  var G1 = "the dictionary form · group 1 (godan)", G2 = "the dictionary form · group 2 (ichidan)";

  /* ================= 4.1 Eat, drink, read, watch ================= */
  var L41 = [
    word("食べる", "たべる", ["eat"], { ruby: "{食|た}べる", note: G2 }),
    word("飲む", "のむ", ["drink"], { ruby: "{飲|の}む", note: G1 }),
    word("見る", "みる", ["watch", "see", "look at", "look"], { ruby: "{見|み}る", note: G2 }),
    word("読む", "よむ", ["read"], { ruby: "{読|よ}む", note: G1 }),
    word("書く", "かく", ["write"], { ruby: "{書|か}く", note: G1 }),
    word("聞く", "きく", ["listen to", "listen", "hear", "ask"], { ruby: "{聞|き}く", note: G1 }),
    word("する", "する", ["do"], { note: "the dictionary form · irregular" }),
    word("ごはん", "ごはん", ["rice", "cooked rice", "meal"], { note: "cooked rice, and also a meal" }),
    word("肉", "にく", ["meat"], { ruby: "{肉|にく}" }),
    word("魚", "さかな", ["fish"], { ruby: "{魚|さかな}" }),
    word("まんが", "まんが", ["manga", "comic", "comics", "comic book"], { note: "often written 漫画 or マンガ" }),
    word("おんがく", "おんがく", ["music"], { note: "often written 音楽" }),
    kanji("食", "た", "w:食べる", ["eat", "food"], "A lid 𠆢 over a bowl of something good 良: time to eat."),
    kanji("飲", "の", "w:飲む", ["drink"], "Food 食 beside a person with a wide-open mouth 欠: drinking."),
    kanji("見", "み", "w:見る", ["see", "look"], "An eye 目 on a pair of legs: going to have a look."),
    kanji("読", "よ", "w:読む", ["read"], "Words 言 beside 売, “sell”: words that sell, so you read them."),
    kanji("書", "か", "w:書く", ["write"], "A hand holding a brush upright 聿 over the page: writing."),
    gram("verb-groups", "食べる → 食べます・飲む → 飲みます", "the two verb groups, and the ます form of each", {
      note: "Group 2 (ichidan) drops る: 食べる → 食べます. Group 1 (godan) moves its last sound from う to い: 飲む → 飲みます. する is irregular: します.",
      says: [me(s("{毎日|まいにち}ごはんを{食|た}べます。", "まいにちごはんをたべます", "I eat rice every day."), ways(["まいにち", "ごはんを"], "たべます")),
        me(s("まんがを{読|よ}みます。", "まんがをよみます", "I read manga.")),
        me(s("コーヒーを{飲|の}みます。", "こーひーをのみます", "I drink coffee.")),
        me(s("おんがくを{聞|き}きます。", "おんがくをききます", "I listen to music.")),
        me(s("{電話|でんわ}をします。", "でんわをします", "I'll make a phone call."), ["でんわします"])],
      conj: [form(TABERU, "masu", "I eat", "{食|た}べる"), form(NOMU, "masu", "I drink", "{飲|の}む"), form(MIRU, "masu", "I watch", "{見|み}る"), form(YOMU, "masu", "I read", "{読|よ}む"),
        form(KAKU, "masu", "I write", "{書|か}く"), form(KIKU, "masu", "I listen", "{聞|き}く"), form(SURU, "masu", "I do")],
      builds: [build("I read manga every day.", ["{毎日|まいにち}", "まんがを", "{読|よ}みます"], { lastWhy: "The verb, 読みます, comes last." }),
        build("I listen to music every day.", ["{毎日|まいにち}", "おんがくを", "{聞|き}きます"], { lastWhy: "The verb, 聞きます, comes last." })]
    }),
    gram("masu", "〜ます", "do, will do", {
      note: "One form for habits and for the future: 見ます is “I watch” and “I'll watch”. Add か to ask. It is not “I am watching”.",
      says: [me(s("あした、テレビを{見|み}ます。", "あしたてれびをみます", "I'll watch TV tomorrow."), ways(["あした", "てれびを"], "みます").concat(["あしたはてれびをみます"])),
        s("あかりさんは{本|ほん}を{読|よ}みます。", "あかりさんはほんをよみます", "Akari reads books."),
        also(s("{肉|にく}を{食|た}べますか。", "にくをたべますか", "Do you eat meat?"), ["にくはたべますか"]),
        also(s("はい、{食|た}べます。", "はいたべます", "Yes, I eat it."), ["はいわたしはたべます"]),
        s("{先生|せんせい}は{何|なに}を{飲|の}みますか。", "せんせいはなにをのみますか", "What does the teacher drink?")],
      particles: [
        { before: "あかりさん", after: "{本|ほん}を{読|よ}みます。", en: "Akari reads books.", target: "は", options: ["は", "が", "を", "の"],
          accept: { "が": "Also grammatical: が answers “who reads books?” — it's AKARI who does. To say what Akari does, は." },
          wrong: { "を": "を marks what is read, and 本 already has it. Akari does the reading.", "の": "あかりさんの本を読みます is “I read Akari's book”." } },
        { before: "{先生|せんせい}は{何|なに}を{飲|の}みます", after: "。", en: "What does the teacher drink?", target: "か", options: ["か", "ね", "よ", "が"],
          wrong: { "ね": "ね expects the listener to agree; a real question ends in か.", "よ": "よ tells something; to ask, use か.", "が": "が here is “but”, and leaves the sentence hanging." } }],
      builds: [build("What does the teacher drink?", ["{先生|せんせい}は", "{何|なに}を", "{飲|の}みますか"], { lastWhy: "The verb and its か come last.", before: [["a", "b", "The topic (先生は) comes before the question word."]] }),
        build("I'll watch TV tomorrow.", ["あした", "テレビを", "{見|み}ます"], { lastWhy: "The verb, 見ます, comes last." })]
    }),
    gram("o-object", "〜を 〜ます", "do something to X", {
      note: "を marks what you eat, drink, read, watch, write or listen to. The verb comes last.",
      says: [me(s("{水|みず}を{飲|の}みます。", "みずをのみます", "I drink water.")),
        s("{何|なに}を{食|た}べますか。", "なにをたべますか", "What will you eat?"),
        me(s("{名前|なまえ}を{書|か}きます。", "なまえをかきます", "I'll write my name."), ["わたしのなまえをかきます"]),
        me(s("{魚|さかな}と{肉|にく}を{食|た}べます。", "さかなとにくをたべます", "I eat fish and meat."), ["さかなもにくもたべます"]),
        also(s("{毎日|まいにち}{何|なに}をしますか。", "まいにちなにをしますか", "What do you do every day?"), ["まいにちはなにをしますか"])],
      particles: [
        { before: "{水|みず}", after: "{飲|の}みます。", en: "I drink water.", target: "を", options: ["を", "が", "に", "は"],
          accept: { "は": "Also grammatical: は sets water against other drinks — “water, yes, I drink that”. Plainly, use を." },
          wrong: { "が": "が would make the water do the drinking.", "に": "に marks a place; the water is what you drink, so を." } },
        { before: "{何|なに}", after: "{食|た}べますか。", en: "What will you eat?", target: "を", options: ["を", "が", "は", "の"],
          wrong: { "が": "何が would ask what is going to do the eating.", "は": "A question word doesn't take は.", "の": "の links two nouns; a verb follows here." } }],
      builds: [build("I eat fish and meat.", ["{魚|さかな}と", "{肉|にく}を", "{食|た}べます"], { lastWhy: "The verb, 食べます, comes last.", before: [["a", "b", "と sits between the two nouns; を follows the whole list."]] }),
        build("What do you do every day?", ["{毎日|まいにち}", "{何|なに}を", "しますか"], { lastWhy: "The verb and its か come last.", before: [["a", "b", "毎日 comes first: the question word sits next to the verb."]] })]
    })
  ];

  /* ================= the unit ================= */
  var F4 = [
    lesson("4.1", "Eat, drink, read, watch", "Tell the two verb groups apart, make the polite ます form, and say what you eat, drink, read or watch with を.",
      L41, ["w:食べる", "w:飲む", "w:見る", "w:読む", "w:する", "w:ごはん"])
  ];
  J.addUnit("s1", { id: "F4", name: "Doing things", lessons: F4, checkpoint: "cp-F4",
    can: { R: "Read a short account of someone's day, their plans and their weekend.", L: "Catch what people do, when, where and with whom, and an invitation.",
      W: "Write what you do and did, where you go and how, and an invitation.", S: "Talk about your day and invite a friend out (when speaking is on)." } });
  J.addCheckpoint({ id: "cp-F4", unit: "F4", title: "Doing things checkpoint", skills: ["R", "W", "L"] });

  J.spine();
})();

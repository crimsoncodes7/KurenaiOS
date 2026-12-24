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

  /* ================= 4.2 Every day ================= */
  var OKIRU = g2("起きる", "おきる"), NERU = g2("寝る", "ねる"), BENKYOU = { dict: "勉強する", kana: "べんきょうする", cls: "suru" };
  var L42 = [
    word("起きる", "おきる", ["get up", "wake up"], { ruby: "{起|お}きる", note: G2 }),
    word("寝る", "ねる", ["go to bed", "sleep", "go to sleep"], { ruby: "{寝|ね}る", note: G2 }),
    word("朝", "あさ", ["morning"], { ruby: "{朝|あさ}", note: "the part of the day; 午前 is “a.m.”" }),
    word("昼", "ひる", ["daytime", "midday", "noon"], { ruby: "{昼|ひる}" }),
    word("夜", "よる", ["night", "evening"], { ruby: "{夜|よる}" }),
    word("朝ごはん", "あさごはん", ["breakfast"], { ruby: "{朝|あさ}ごはん" }),
    word("毎朝", "まいあさ", ["every morning"], { ruby: "{毎朝|まいあさ}" }),
    word("毎晩", "まいばん", ["every night", "every evening"], { ruby: "{毎晩|まいばん}" }),
    word("いつも", "いつも", ["always", "usually"]),
    word("ときどき", "ときどき", ["sometimes"], { note: "often written 時々" }),
    word("ぜんぜん", "ぜんぜん", ["not at all", "never", "at all"], { note: "with a negative verb; often written 全然" }),
    word("勉強する", "べんきょうする", ["study"], { ruby: "{勉強|べんきょう}する", note: "the dictionary form · irregular, like する" }),
    kanji("朝", "あさ", "w:朝", ["morning"], "The sun 日 coming up through the grass while the moon 月 is still in the sky: morning."),
    kanji("夜", "よる", "w:夜", ["night", "evening"], "Under a roof, a person 亻 and the evening moon 夕: night."),
    kanji("昼", "ひる", "w:昼", ["daytime", "noon"], "A measure 尺 held over the sun and the horizon 旦: measuring out the middle of the day."),
    gram("ni-time", "〜に", "at …, on … (a time)", {
      note: "に after a clock time, a day of the week or a date. No に after 今日, あした, 毎朝, 毎日 or いつ. After 朝, 昼 and 夜 it is usually left out.",
      says: [me(s("{七時|しちじ}に{起|お}きます。", "しちじにおきます", "I get up at seven.")),
        me(s("{十一時半|じゅういちじはん}に{寝|ね}ます。", "じゅういちじはんにねます", "I go to bed at half past eleven.")),
        s("{何時|なんじ}に{起|お}きますか。", "なんじにおきますか", "What time do you get up?"),
        me(s("{土曜日|どようび}にテレビを{見|み}ます。", "どようびにてれびをみます", "I watch TV on Saturdays."), ["どようびはてれびをみます", "どようびてれびをみます", "てれびをどようびにみます"]),
        me(s("{毎朝|まいあさ}コーヒーを{飲|の}みます。", "まいあさこーひーをのみます", "I drink coffee every morning."), ways(["まいあさ", "こーひーを"], "のみます"))],
      particles: [
        { before: "{七時|しちじ}", after: "{起|お}きます。", en: "I get up at seven.", target: "に", options: ["に", "を", "で", "が"],
          wrong: { "を": "を marks what a verb acts on; seven o'clock is when.", "で": "で is for where something is done. A clock time takes に.", "が": "が would make seven o'clock the one who gets up." } },
        { before: "{土曜日|どようび}", after: "テレビを{見|み}ます。", en: "I watch TV on Saturdays.", target: "に", options: ["に", "は", "が", "と"],
          accept: { "は": "Also right: は makes Saturday the topic — “as for Saturdays, I watch TV” — often against the other days." },
          wrong: { "が": "が would make Saturday the one who watches.", "と": "と is “and”: Saturday and the TV." } }],
      builds: [build("What time do you get up every morning?", ["{毎朝|まいあさ}", "{何時|なんじ}に", "{起|お}きますか"], { lastWhy: "The verb and its か come last.", before: [["a", "b", "毎朝 comes first: the question word sits next to the verb."]] }),
        build("I watch TV on Saturdays.", ["{土曜日|どようび}に", "テレビを", "{見|み}ます"], { lastWhy: "The verb, 見ます, comes last." })]
    }),
    gram("masen", "〜ません", "do not, will not", {
      note: "ます becomes ません, for every verb. を often becomes は: 肉は食べません. “Nothing” is 何も with ません.",
      says: [me(s("{肉|にく}を{食|た}べません。", "にくをたべません", "I don't eat meat."), ["にくはたべません"]),
        me(s("{朝|あさ}はテレビを{見|み}ません。", "あさはてれびをみません", "I don't watch TV in the morning."), ["あさてれびをみません", "あさはてれびはみません", "あさてれびはみません", "あさにてれびをみません"]),
        me(s("あしたは{勉強|べんきょう}しません。", "あしたはべんきょうしません", "I'm not going to study tomorrow."), ["あしたべんきょうしません", "あしたはべんきょうをしません", "あしたべんきょうをしません", "あしたはべんきょうはしません"]),
        me(s("{夜|よる}は{何|なに}も{食|た}べません。", "よるはなにもたべません", "I don't eat anything at night."), ["よるなにもたべません", "よるになにもたべません"]),
        also(s("あかりさんはテレビを{見|み}ません。", "あかりさんはてれびをみません", "Akari doesn't watch TV."), ["あかりさんはてれびはみません"])],
      particles: [
        { before: "{肉|にく}", after: "{食|た}べません。", en: "I don't eat meat.", target: "を", options: ["を", "は", "が", "に"],
          accept: { "は": "Just as natural, and very common in a negative: meat, no — but perhaps fish." },
          wrong: { "が": "が would say that the meat doesn't eat.", "に": "に marks a time or a place; the meat is what you don't eat." } },
        { before: "{夜|よる}は{何|なに}", after: "{食|た}べません。", en: "I don't eat anything at night.", target: "も", options: ["も", "を", "が", "は"],
          wrong: { "を": "何を asks “what?”. “Nothing” is 何も, and the を drops out.", "が": "何が asks “what?”, for the one who eats. “Nothing” is 何も.", "は": "A question word doesn't take は." } }],
      conj: [form(TABERU, "masen", "I don't eat", "{食|た}べる"), form(NOMU, "masen", "I don't drink", "{飲|の}む"), form(OKIRU, "masen", "I don't get up", "{起|お}きる"), form(NERU, "masen", "I don't sleep", "{寝|ね}る"),
        form(YOMU, "masen", "I don't read", "{読|よ}む"), form(KIKU, "masen", "I don't listen", "{聞|き}く"), form(SURU, "masen", "I don't do"), form(BENKYOU, "masen", "I don't study", "{勉強|べんきょう}する")],
      builds: [build("I don't watch TV in the morning.", ["{朝|あさ}は", "テレビを", "{見|み}ません"], { lastWhy: "The verb, 見ません, comes last.", before: [["a", "b", "The topic (朝は) comes first."]] }),
        build("I don't eat anything at night.", ["{夜|よる}は", "{何|なに}も", "{食|た}べません"], { lastWhy: "The verb, 食べません, comes last.", before: [["a", "b", "The topic (夜は) comes first."]] })]
    }),
    gram("itsumo", "いつも・ときどき・ぜんぜん", "always, sometimes, never", {
      note: "They need no particle, and stand before the verb or earlier. ぜんぜん goes with ません: ぜんぜん食べません.",
      says: [me(s("いつも{十時|じゅうじ}に{寝|ね}ます。", "いつもじゅうじにねます", "I always go to bed at ten."), ways(["いつも", "じゅうじに"], "ねます")),
        me(s("ときどきまんがを{読|よ}みます。", "ときどきまんがをよみます", "I sometimes read manga."), ways(["ときどき", "まんがを"], "よみます").concat(["まんがはときどきよみます"])),
        me(s("ぜんぜん{勉強|べんきょう}しません。", "ぜんぜんべんきょうしません", "I don't study at all."), ["べんきょうはぜんぜんしません", "ぜんぜんべんきょうをしません", "べんきょうをぜんぜんしません"]),
        also(s("あかりさんはいつも{朝|あさ}ごはんを{食|た}べます。", "あかりさんはいつもあさごはんをたべます", "Akari always has breakfast."), ["いつもあかりさんはあさごはんをたべます", "あかりさんはあさごはんをいつもたべます"]),
        me(s("{夜|よる}はぜんぜんコーヒーを{飲|の}みません。", "よるはぜんぜんこーひーをのみません", "I never drink coffee at night."),
          ["よるはこーひーをぜんぜんのみません", "よるはこーひーはぜんぜんのみません", "よるはぜんぜんこーひーはのみません", "よるこーひーをぜんぜんのみません", "よるぜんぜんこーひーをのみません", "こーひーはよるはぜんぜんのみません"])],
      builds: [build("Akari always has breakfast.", ["あかりさんは", "いつも", "{朝|あさ}ごはんを", "{食|た}べます"], { lastWhy: "The verb, 食べます, comes last.", before: [["a", "c", "The topic (あかりさんは) comes before what she eats."]] }),
        build("I never study at night.", ["{夜|よる}は", "ぜんぜん", "{勉強|べんきょう}しません"], { lastWhy: "The verb, 勉強しません, comes last.", before: [["a", "b", "The topic (夜は) comes first."]] })]
    })
  ];

  /* ================= 4.3 Going home ================= */
  var IKU = g1("行く", "いく", true), KURU = { dict: "来る", kana: "くる", cls: "kuru" }, KAERU = g1("帰る", "かえる"), ARUKU = g1("歩く", "あるく");
  var L43 = [
    word("行く", "いく", ["go"], { ruby: "{行|い}く", note: G1 }),
    word("来る", "くる", ["come"], { ruby: "{来|く}る", note: "the dictionary form · irregular: the kanji reads く here and き before ます" }),
    word("帰る", "かえる", ["go home", "return", "go back", "come home", "come back"], { ruby: "{帰|かえ}る", note: "the dictionary form · group 1 (godan), though it ends in える" }),
    word("歩く", "あるく", ["walk"], { ruby: "{歩|ある}く", note: G1 }),
    word("自転車", "じてんしゃ", ["bicycle", "bike", "cycle"], { ruby: "{自転車|じてんしゃ}" }),
    word("会社", "かいしゃ", ["company", "office", "firm", "workplace"], { ruby: "{会社|かいしゃ}", note: "also the place you go to work" }),
    word("旅行", "りょこう", ["trip", "travel", "journey", "travelling"], { ruby: "{旅行|りょこう}" }),
    word("国", "くに", ["country", "home country"], { ruby: "{国|くに}" }),
    word("早く", "はやく", ["early", "quickly", "soon"], { ruby: "{早|はや}く", note: "says when, or how fast, something is done" }),
    word("おそく", "おそく", ["late"], { note: "says when something is done; often written 遅く" }),
    kanji("来", "く", "w:来る", ["come"], "A plant 木 with an ear of grain on each side: the harvest is coming."),
    kanji("帰", "かえ", "w:帰る", ["return", "go home"], "A broom at the door on the right: you are home again, and it needs sweeping."),
    kanji("会", "かい", "w:会社", ["meet", "meeting"], "People 人 gathered under one roof: a meeting. A company, 会社, is people brought together."),
    kanji("国", "くに", "w:国", ["country"], "A border 囗 with a jewel 玉 inside it: a country and what it treasures."),
    gram("iku-kuru", "行きます・来ます・帰ります", "go, come, go home", {
      note: "行く leaves here, 来る comes here, 帰る goes back to where you belong. 来る is irregular: 来ます is read きます. 帰る is group 1: 帰ります.",
      says: [also(s("あした{来|き}ますか。", "あしたきますか", "Are you coming tomorrow?"), ["あしたはきますか"]),
        me(s("{今日|きょう}は{早|はや}く{帰|かえ}ります。", "きょうははやくかえります", "I'm going home early today."), ["きょうはやくかえります"]),
        me(s("いつもおそく{帰|かえ}ります。", "いつもおそくかえります", "I always go home late.")),
        also(s("{先生|せんせい}は{今日|きょう}{来|き}ません。", "せんせいはきょうきません", "The teacher isn't coming today."), ["きょうせんせいはきません", "きょうはせんせいはきません", "せんせいはきょうはきません", "きょうはせんせいがきません"]),
        me(s("{毎朝|まいあさ}{駅|えき}まで{歩|ある}きます。", "まいあさえきまであるきます", "I walk to the station every morning."), ["えきまでまいあさあるきます"])],
      conj: [form(IKU, "masu", "I go", "{行|い}く"), form(KURU, "masu", "she comes", "{来|く}る"), form(KAERU, "masu", "I go home", "{帰|かえ}る"), form(ARUKU, "masu", "I walk", "{歩|ある}く"),
        form(KURU, "masen", "she doesn't come", "{来|く}る"), form(KAERU, "masen", "I don't go home", "{帰|かえ}る"), form(IKU, "masen", "I don't go", "{行|い}く")],
      builds: [build("I walk to the station every morning.", ["{毎朝|まいあさ}", "{駅|えき}まで", "{歩|ある}きます"], { lastWhy: "The verb, 歩きます, comes last." }),
        build("I always go home late.", ["いつも", "おそく", "{帰|かえ}ります"], { lastWhy: "The verb, 帰ります, comes last.", before: [["a", "b", "いつも comes first: おそく stands right beside the verb it describes."]] })]
    }),
    gram("ni-e", "〜に・〜へ", "to … (a place)", {
      note: "Where you go, come or go home to takes に or へ, and both are right. As a particle, へ is said え.",
      says: [me(s("あした{東京|とうきょう}に{行|い}きます。", "あしたとうきょうにいきます", "I'm going to Tokyo tomorrow."), ["あしたとうきょうへいきます", "あしたはとうきょうにいきます", "あしたはとうきょうへいきます", "とうきょうにあしたいきます", "とうきょうへあしたいきます"]),
        me(s("{毎日|まいにち}{学校|がっこう}へ{行|い}きます。", "まいにちがっこうへいきます", "I go to school every day."), ["まいにちがっこうにいきます", "がっこうにまいにちいきます", "がっこうへまいにちいきます"]),
        also(s("どこへ{行|い}きますか。", "どこへいきますか", "Where are you going?"), ["どこにいきますか"]),
        also(s("ともだちが{家|いえ}に{来|き}ます。", "ともだちがいえにきます", "A friend is coming to my house."), ["ともだちがいえへきます", "ともだちがうちにきます", "ともだちがうちへきます", "ともだちがわたしのいえにきます", "ともだちがわたしのうちにきます", "いえにともだちがきます", "うちにともだちがきます"]),
        me(s("{日曜日|にちようび}に{旅行|りょこう}に{行|い}きます。", "にちようびにりょこうにいきます", "I'm going on a trip on Sunday."), ["にちようびりょこうにいきます", "にちようびはりょこうにいきます", "にちようびにりょこうへいきます", "にちようびりょこうへいきます", "にちようびはりょこうへいきます"])],
      particles: [
        { before: "あした{東京|とうきょう}", after: "{行|い}きます。", en: "I'm going to Tokyo tomorrow.", target: "に", options: ["に", "へ", "で", "を"],
          accept: { "へ": "Just as right: へ points in the direction, に at the arrival. In conversation に is the more common." },
          wrong: { "で": "で is for where something is done. Where you are going takes に or へ.", "を": "を marks what a verb acts on; Tokyo is where you're going." } },
        { before: "{毎日|まいにち}{学校|がっこう}", after: "{行|い}きます。", en: "I go to school every day.", target: "へ", options: ["へ", "を", "が", "と"],
          wrong: { "を": "を marks what a verb acts on; the school is where you go.", "が": "が would make the school itself go somewhere.", "と": "と is “and”, or “together with”: the school would be coming along." } }],
      builds: [build("I'm going to Tokyo tomorrow.", ["あした", "{東京|とうきょう}に", "{行|い}きます"], { lastWhy: "The verb, 行きます, comes last." }),
        build("A friend is coming to my house.", ["ともだちが", "{家|いえ}に", "{来|き}ます"], { lastWhy: "The verb, 来ます, comes last." })]
    }),
    gram("de-by", "〜で", "by … (how you travel)", {
      note: "で marks the means: バスで, by bus. On foot you simply walk: 歩きます, with まで for how far.",
      says: [me(s("{自転車|じてんしゃ}で{学校|がっこう}に{行|い}きます。", "じてんしゃでがっこうにいきます", "I go to school by bike."), ["じてんしゃでがっこうへいきます", "がっこうにじてんしゃでいきます", "がっこうへじてんしゃでいきます", "がっこうにはじてんしゃでいきます"]),
        me(s("バスで{帰|かえ}ります。", "ばすでかえります", "I'll go home by bus."), ["ばすでいえにかえります", "ばすでうちにかえります", "ばすでいえへかえります"]),
        s("{先生|せんせい}は{車|くるま}で{来|き}ます。", "せんせいはくるまできます", "The teacher comes by car."),
        me(s("でんしゃで{会社|かいしゃ}へ{行|い}きます。", "でんしゃでかいしゃへいきます", "I go to the office by train."), ["でんしゃでかいしゃにいきます", "かいしゃにでんしゃでいきます", "かいしゃへでんしゃでいきます"])],
      particles: [
        { before: "バス", after: "{帰|かえ}ります。", en: "I'll go home by bus.", target: "で", options: ["で", "に", "を", "と"],
          wrong: { "に": "に marks where you are going. The bus is how, so で.", "を": "を marks what a verb acts on; the bus is how you travel.", "と": "バスと帰ります is “I'll go home with the bus”, as if it were a friend." } },
        { before: "{自転車|じてんしゃ}", after: "{学校|がっこう}に{行|い}きます。", en: "I go to school by bike.", target: "で", options: ["で", "の", "が", "に"],
          wrong: { "の": "自転車の学校 is a school for bicycles.", "が": "が would have the bicycle going to school by itself.", "に": "に marks where you are going, and that is the school." } }],
      builds: [build("The teacher comes by car.", ["{先生|せんせい}は", "{車|くるま}で", "{来|き}ます"], { lastWhy: "The verb, 来ます, comes last.", before: [["a", "b", "The topic (先生は) comes first."]] }),
        build("I go to the office by train.", ["でんしゃで", "{会社|かいしゃ}へ", "{行|い}きます"], { lastWhy: "The verb, 行きます, comes last." })]
    }),
    gram("nande", "何で", "how? (by what?)", {
      note: "何で asks for the means: 何で行きますか. It is read なにで, or なんで; but なんで is also “why?”, so なにで is never misunderstood.",
      says: [also(s("{何|なに}で{行|い}きますか。", "なにでいきますか", "How are you going to get there? (by what?)"), ["なんでいきますか"]),
        also(s("{毎日|まいにち}{何|なに}で{学校|がっこう}に{来|き}ますか。", "まいにちなにでがっこうにきますか", "How do you come to school every day?"),
          ["まいにちなんでがっこうにきますか", "まいにちなにでがっこうへきますか", "まいにちなんでがっこうへきますか", "まいにちがっこうになにできますか", "まいにちがっこうへなにできますか", "まいにちがっこうになんできますか"]),
        also(s("{先生|せんせい}は{何|なに}で{帰|かえ}りますか。", "せんせいはなにでかえりますか", "How does the teacher go home?"), ["せんせいはなんでかえりますか"]),
        also(s("{東京|とうきょう}まで{何|なに}で{行|い}きますか。", "とうきょうまでなにでいきますか", "How are you getting to Tokyo?"),
          ["とうきょうまでなんでいきますか", "とうきょうになにでいきますか", "とうきょうへなにでいきますか", "なにでとうきょうにいきますか", "なにでとうきょうへいきますか", "なにでとうきょうまでいきますか", "とうきょうにはなにでいきますか"])],
      particles: [
        { before: "{先生|せんせい}は{何|なに}", after: "{帰|かえ}りますか。", en: "How does the teacher go home? (By bus? By train?)", target: "で", options: ["で", "を", "が", "も"],
          wrong: { "を": "を marks what a verb acts on; here you are asking about the means.", "が": "何が asks what it is that goes home.", "も": "何も needs a negative verb, and means “nothing”." } },
        { before: "{毎日|まいにち}{何|なに}", after: "{学校|がっこう}に{来|き}ますか。", en: "How do you come to school every day?", target: "で", options: ["で", "に", "の", "は"],
          wrong: { "に": "に marks where you are going, and that is the school.", "の": "何の学校 asks “what kind of school?”.", "は": "A question word doesn't take は." } }],
      builds: [build("How does the teacher go home?", ["{先生|せんせい}は", "{何|なに}で", "{帰|かえ}りますか"], { lastWhy: "The verb and its か come last.", before: [["a", "b", "The topic (先生は) comes before the question word."]] }),
        build("How do you come to school every day?", ["{毎日|まいにち}", "{何|なに}で", "{学校|がっこう}に", "{来|き}ますか"], { lastWhy: "The verb and its か come last.", before: [["a", "b", "毎日 comes before the question word."]] })]
    })
  ];

  /* ================= the unit ================= */
  var F4 = [
    lesson("4.1", "Eat, drink, read, watch", "Tell the two verb groups apart, make the polite ます form, and say what you eat, drink, read or watch with を.",
      L41, ["w:食べる", "w:飲む", "w:見る", "w:読む", "w:する", "w:ごはん"]),
    lesson("4.2", "Every day", "Say what time you do things with に, what you don't do with ません, and how often with いつも, ときどき and ぜんぜん.",
      L42, ["w:起きる", "w:寝る", "w:朝", "w:夜", "w:毎朝", "w:勉強する"]),
    lesson("4.3", "Going home", "Say where you go, come and go home to with に or へ, and how you travel with で.",
      L43, ["w:行く", "w:来る", "w:帰る", "w:歩く", "w:自転車", "w:早く"])
  ];
  J.addUnit("s1", { id: "F4", name: "Doing things", lessons: F4, checkpoint: "cp-F4",
    can: { R: "Read a short account of someone's day, their plans and their weekend.", L: "Catch what people do, when, where and with whom, and an invitation.",
      W: "Write what you do and did, where you go and how, and an invitation.", S: "Talk about your day and invite a friend out (when speaking is on)." } });
  J.addCheckpoint({ id: "cp-F4", unit: "F4", title: "Doing things checkpoint", skills: ["R", "W", "L"] });

  J.spine();
})();

/* Kurenai OS — data/ja-s1-f5.js
   Stage 1 (基 Foundations), unit F5: Describing. Its words, kanji, grammar, lessons and checkpoint
   (docs/japanese-plan.md §3.1), AUTHORED and original, in the shape js/data/ja-s1.js describes.
   A sentence may carry `alt` (kana): other ways to say the same thing, accepted when it is typed. */
(function () {
  "use strict";
  var J = window.KOS_JA, B = J.author, word = B.word, kanji = B.kanji, s = B.s, build = B.build, form = B.form, lesson = B.lesson;
  /* every polite “not”: くないです is also くありません; じゃないです also じゃありません, ではありません, ではないです */
  var NOT = [["くなかったです", ["くありませんでした"]], ["くないです", ["くありません"]],
    ["じゃなかったです", ["じゃありませんでした", "ではありませんでした", "ではなかったです"]], ["じゃないです", ["じゃありません", "ではありません", "ではないです"]]];
  function nots(list) {
    return list.reduce(function (out, a) {
      out.push(a);
      NOT.forEach(function (n) { if (a.indexOf(n[0]) >= 0) n[1].forEach(function (t) { out.push(a.replace(n[0], t)); }); });
      return out;
    }, []);
  }
  function also(sentence, alt) {
    var all = nots([sentence.kana].concat(alt || []));
    sentence.alt = all.filter(function (a, i) { return a !== sentence.kana && all.indexOf(a) === i; });
    return sentence;
  }
  /* the pieces before the last word change places freely: every order of `parts`, then `end` */
  function ways(parts, end) {
    if (!parts.length) return [end];
    return parts.reduce(function (out, p, i) {
      return out.concat(ways(parts.slice(0, i).concat(parts.slice(i + 1)), end).map(function (rest) { return p + rest; }));
    }, []);
  }
  /* “I …” and “my …”: わたしは and わたしの are usually dropped, and right when they are there */
  function lead(w, sentence, alt) { var all = [sentence.kana].concat(alt || []); return also(sentence, all.concat(all.map(function (a) { return w + a; }))); }
  function me(sentence, alt) { return lead("わたしは", sentence, alt); }
  /* “I have …” (people): わたしは, or わたしには */
  function have(sentence, alt) {
    var all = [sentence.kana].concat(alt || []);
    return also(sentence, all.concat(all.map(function (a) { return "わたしは" + a; }), all.map(function (a) { return "わたしには" + a; })));
  }
  function my(sentence, alt) { return lead("わたしの", sentence, alt); }
  /* the same answers with one piece said another way: どちら / どっち, みっつ / さんこ */
  function swap(list, a, b) { return list.concat(list.map(function (x) { return x.replace(a, b); })); }
  /* a point's sentences all take the other polite “not”, whether or not they list more answers */
  function gram(slug, w, en, o) { o.says.forEach(function (x) { also(x, x.alt); }); return B.gram(slug, w, en, o); }

  function adj(dict, kana, ii) { var v = { dict: dict, kana: kana, cls: "i" }; if (ii) v.ii = true; return v; }
  function na(dict, kana) { return { dict: dict, kana: kana || dict, cls: "na" }; }

  /* ================= 5.1 It was good ================= */
  var TANOSHII = adj("楽しい", "たのしい"), OMOSHIROI = adj("おもしろい", "おもしろい"), TSUMARANAI = adj("つまらない", "つまらない"), OISHII = adj("おいしい", "おいしい"),
    ATSUI = adj("暑い", "あつい"), SAMUI = adj("寒い", "さむい"), MUZUKASHII = adj("むずかしい", "むずかしい"), YASASHII = adj("やさしい", "やさしい"), II = adj("いい", "いい", true);
  var L51 = [
    word("楽しい", "たのしい", ["fun", "enjoyable", "pleasant"], { ruby: "{楽|たの}しい", note: "of something you enjoy" }),
    word("おもしろい", "おもしろい", ["interesting", "funny", "entertaining", "fun", "amusing"], { note: "of something that holds your attention, or makes you laugh; often written 面白い" }),
    word("つまらない", "つまらない", ["boring", "dull", "uninteresting"], { note: "an い-adjective like the rest" }),
    word("おいしい", "おいしい", ["delicious", "tasty", "good"], { note: "of food and drink" }),
    word("まずい", "まずい", ["bad (to eat or drink)", "bad", "awful", "horrible", "disgusting", "not tasty", "tastes bad"], { note: "of food and drink, and blunt" }),
    word("暑い", "あつい", ["hot"], { ruby: "{暑|あつ}い", note: "of the weather or a room, not of a drink" }),
    word("寒い", "さむい", ["cold"], { ruby: "{寒|さむ}い", note: "of the weather or a room, not of a drink" }),
    word("むずかしい", "むずかしい", ["difficult", "hard"], { note: "of a question, a book, a job; often written 難しい" }),
    word("やさしい", "やさしい", ["easy", "kind", "gentle"], { note: "“easy” of a question, “kind” of a person" }),
    word("天気", "てんき", ["weather"], { ruby: "{天気|てんき}" }),
    word("雨", "あめ", ["rain"], { ruby: "{雨|あめ}" }),
    kanji("楽", "たの", "w:楽しい", ["enjoyment", "ease"], "A drum on a wooden 木 stand, with its tassels flying: music, and a good time."),
    kanji("天", "てん", "w:天気", ["sky", "heaven"], "A line drawn above a big 大 person: the sky over everyone's head."),
    kanji("気", "き", "w:天気", ["air", "spirit"], "Vapour rising in the air. 天気 is the mood of the sky, 元気 a person's."),
    kanji("雨", "あめ", "w:雨", ["rain"], "A cloud under the sky, with four drops falling from it."),
    gram("i-past", "〜かったです", "was … (い-adjective)", {
      note: "Take off the last い and add かったです: 楽しい → 楽しかったです. The past is all in かった, so です stays です.",
      says: [also(s("{映画|えいが}はおもしろかったです。", "えいがはおもしろかったです", "The film was interesting."), ["えいががおもしろかったです"]),
        also(s("きのうは{暑|あつ}かったです。", "きのうはあつかったです", "It was hot yesterday."), ["きのうあつかったです"]),
        s("{旅行|りょこう}は{楽|たの}しかったですか。", "りょこうはたのしかったですか", "Was the trip fun?"),
        also(s("ケーキはおいしかったです。", "けーきはおいしかったです", "The cake was delicious."), ["けーきがおいしかったです"]),
        also(s("ゆうべは{寒|さむ}かったですね。", "ゆうべはさむかったですね", "It was cold last night, wasn't it?"), ["ゆうべさむかったですね", "きのうのよるはさむかったですね", "きのうのよるさむかったですね"])],
      conj: [form(TANOSHII, "past", "it was fun", "{楽|たの}しい"), form(OMOSHIROI, "past", "it was interesting"), form(OISHII, "past", "it was delicious"), form(ATSUI, "past", "it was hot", "{暑|あつ}い"),
        form(SAMUI, "past", "it was cold", "{寒|さむ}い"), form(MUZUKASHII, "past", "it was difficult"), form(TSUMARANAI, "past", "it was boring"), form(YASASHII, "past", "it was easy")],
      builds: [build("It was cold last night, wasn't it?", ["ゆうべは", "{寒|さむ}かった", "です", "ね"], { lastWhy: "ね goes at the very end, after です.", before: [["a", "b", "The topic (ゆうべは) comes first."], ["b", "c", "です follows the adjective, which already carries the past."]] }),
        build("Yesterday's film was interesting.", ["きのうの", "{映画|えいが}は", "おもしろかったです"], { lastWhy: "What you say about the film comes last.", before: [["a", "b", "きのうの says which film, so it comes before 映画."]] })]
    }),
    gram("i-pastneg", "〜くなかったです", "was not … (い-adjective)", {
      note: "Start from “is not”, 〜くないです, and put its ない into the past: 楽しくないです → 楽しくなかったです. More formally, 〜くありませんでした.",
      says: [s("じゅぎょうはむずかしくなかったです。", "じゅぎょうはむずかしくなかったです", "The class wasn't difficult."),
        also(s("きのうは{寒|さむ}くなかったです。", "きのうはさむくなかったです", "It wasn't cold yesterday."), ["きのうさむくなかったです"]),
        s("レストランは{高|たか}くなかったです。", "れすとらんはたかくなかったです", "The restaurant wasn't expensive."),
        s("この{本|ほん}はおもしろくなかったです。", "このほんはおもしろくなかったです", "This book wasn't interesting."),
        s("サンドイッチはおいしくなかったです。", "さんどいっちはおいしくなかったです", "The sandwich wasn't tasty.")],
      conj: [form(TANOSHII, "pastneg", "it wasn't fun", "{楽|たの}しい"), form(OISHII, "pastneg", "it wasn't tasty"), form(ATSUI, "pastneg", "it wasn't hot", "{暑|あつ}い"), form(SAMUI, "pastneg", "it wasn't cold", "{寒|さむ}い"),
        form(MUZUKASHII, "pastneg", "it wasn't difficult"), form(adj("高い", "たかい"), "pastneg", "it wasn't expensive", "{高|たか}い"), form(OMOSHIROI, "neg", "it isn't interesting"), form(TSUMARANAI, "neg", "it isn't boring")],
      builds: [build("The class wasn't difficult.", ["じゅぎょうは", "むずかしく", "なかったです"], { lastWhy: "なかったです closes the sentence.", before: [["a", "b", "The topic (じゅぎょうは) comes before what you say about it."]] }),
        build("This book wasn't interesting.", ["この", "{本|ほん}は", "おもしろく", "なかったです"], { lastWhy: "なかったです closes the sentence.", before: [["a", "b", "この comes straight before its noun."], ["b", "c", "The topic (この本は) comes before what you say about it."]] })]
    }),
    gram("yokatta", "いい → よかったです", "was good; I'm glad", {
      note: "いい takes all its other forms from よい: よくないです, よかったです, よくなかったです. On its own, よかったです is also “I'm glad!”; with ね, “I'm glad for you”.",
      says: [also(s("{天気|てんき}はよかったです。", "てんきはよかったです", "The weather was good."), ["てんきがよかったです", "いいてんきでした"]),
        also(s("きのうは{天気|てんき}がよくなかったです。", "きのうはてんきがよくなかったです", "The weather wasn't good yesterday."), ["きのうはてんきはよくなかったです", "きのうてんきがよくなかったです", "きのうのてんきはよくなかったです", "きのうはいいてんきじゃなかったです"]),
        s("よかったですね。", "よかったですね", "I'm glad for you! (good news for someone)"),
        s("このかばんはよかったですよ。", "このかばんはよかったですよ", "This bag was good, you know.")],
      particles: [
        { before: "きのうは{天気|てんき}", after: "よかったです。", en: "The weather was good yesterday.", target: "が", options: ["が", "は", "を", "に"],
          accept: { "は": "Also right: は sets the weather apart from the rest — the weather, at least, was good." },
          wrong: { "を": "を marks what a verb acts on; よかったです is an adjective.", "に": "に marks a time or a place; the weather is what was good." } }],
      conj: [form(II, "past", "it was good"), form(II, "pastneg", "it wasn't good"), form(II, "neg", "it isn't good"), form(II, "attr", "good (weather)")],
      builds: [build("The weather was good yesterday.", ["きのうは", "{天気|てんき}が", "よかった", "です"], { before: [["a", "c", "The topic (きのうは) comes first."], ["a", "b", "The topic (きのうは) comes first."], ["b", "c", "What was good (天気が) comes before the adjective."]] }),
        build("This bag was good, you know.", ["この", "かばんは", "よかったです", "よ"], { lastWhy: "よ goes at the very end, after です.", before: [["a", "b", "この comes straight before its noun."], ["b", "c", "The topic (このかばんは) comes before what you say about it."]] })]
    })
  ];

  /* ================= 5.2 It was lively ================= */
  var TAIHEN = na("たいへん"), KANTAN = na("かんたん"), NIGIYAKA = na("にぎやか"), KIREI = na("きれい"), SHIZUKA = na("しずか"), YUUMEI = na("ゆうめい"), GENKI = na("元気", "げんき"), HIMA = na("ひま");
  var L52 = [
    word("まつり", "まつり", ["festival"], { forms: [{ w: "まつり", r: "まつり" }, { w: "おまつり", r: "おまつり" }], note: "often said with a polite お in front; often written 祭り" }),
    word("花火", "はなび", ["fireworks", "firework"], { ruby: "{花火|はなび}" }),
    word("ゆかた", "ゆかた", ["summer kimono", "yukata", "cotton kimono", "light kimono"], { note: "a light cotton kimono for summer; often written 浴衣" }),
    word("たいへん", "たいへん", ["tough", "hard", "hard work", "difficult", "terrible"], { note: "a な-adjective, of something that takes it out of you; often written 大変" }),
    word("かんたん", "かんたん", ["simple", "easy"], { note: "a な-adjective; often written 簡単" }),
    word("同じ", "おなじ", ["the same", "same"], { ruby: "{同|おな}じ", note: "goes straight before a noun, with nothing between" }),
    word("去年", "きょねん", ["last year"], { ruby: "{去年|きょねん}" }),
    word("今年", "ことし", ["this year"], { ruby: "{今年|ことし}" }),
    word("夏", "なつ", ["summer"], { ruby: "{夏|なつ}" }),
    word("冬", "ふゆ", ["winter"], { ruby: "{冬|ふゆ}" }),
    kanji("夏", "なつ", "w:夏", ["summer"], "A head 頁 on top, legs 夂 dragging below: a person slowed down by the summer heat."),
    kanji("冬", "ふゆ", "w:冬", ["winter"], "Feet 夂 above two drops of ice: walking over frozen ground."),
    kanji("年", "ねん", "w:去年", ["year"], "Once a person carrying grain on their back: one harvest, one year. In the word for “this year” the reading is special."),
    gram("na-past", "〜でした", "was … (な-adjective or noun)", {
      note: "です becomes でした after a な-adjective, just as it does after a noun: しずかでした, 雨でした.",
      says: [also(s("まつりはにぎやかでした。", "まつりはにぎやかでした", "The festival was lively."), ["おまつりはにぎやかでした"]),
        also(s("{花火|はなび}はきれいでした。", "はなびはきれいでした", "The fireworks were beautiful."), ["はなびがきれいでした"]),
        also(s("きのうはいい{天気|てんき}でした。", "きのうはいいてんきでした", "It was nice weather yesterday."), ["きのういいてんきでした", "きのうはてんきがよかったです", "きのうてんきがよかったです", "きのうのてんきはよかったです"]),
        also(s("しゅくだいはかんたんでした。", "しゅくだいはかんたんでした", "The homework was simple."), ["しゅくだいはやさしかったです"]),
        also(s("{去年|きょねん}の{冬|ふゆ}はたいへんでした。", "きょねんのふゆはたいへんでした", "Last year's winter was tough."), ["きょねんはふゆがたいへんでした"])],
      conj: [form(NIGIYAKA, "past", "it was lively"), form(KIREI, "past", "it was beautiful"), form(SHIZUKA, "past", "it was quiet"), form(TAIHEN, "past", "it was tough"),
        form(KANTAN, "past", "it was simple"), form(YUUMEI, "past", "it was famous"), form(GENKI, "past", "she was well", "{元気|げんき}"), form(HIMA, "past", "I was free")],
      builds: [build("It was nice weather yesterday.", ["きのうは", "いい", "{天気|てんき}", "でした"], { before: [["a", "b", "The topic (きのうは) comes first."], ["b", "c", "いい comes straight before the noun it describes."]] }),
        build("Last year's winter was tough.", ["{去年|きょねん}の", "{冬|ふゆ}は", "たいへん", "でした"], { before: [["a", "b", "去年の says which winter, so it comes first."], ["b", "c", "The topic (去年の冬は) comes before what you say about it."]] })]
    }),
    gram("na-pastneg", "〜じゃなかったです", "was not … (な-adjective or noun)", {
      note: "じゃないです puts its ない into the past: しずかじゃなかったです, 雨じゃなかったです. More formally, 〜ではありませんでした.",
      says: [also(s("アルバイトはたいへんじゃなかったです。", "あるばいとはたいへんじゃなかったです", "The part-time job wasn't tough."), ["ばいとはたいへんじゃなかったです"]),
        also(s("きのうは{雨|あめ}じゃなかったです。", "きのうはあめじゃなかったです", "It wasn't rainy yesterday."), ["きのうあめじゃなかったです"]),
        s("この{町|まち}はにぎやかじゃなかったです。", "このまちはにぎやかじゃなかったです", "This town wasn't lively."),
        s("トイレはきれいじゃなかったです。", "といれはきれいじゃなかったです", "The toilet wasn't clean."),
        s("ようたさんは{元気|げんき}じゃなかったです。", "ようたさんはげんきじゃなかったです", "Yōta wasn't well.")],
      conj: [form(KIREI, "pastneg", "it wasn't clean"), form(SHIZUKA, "pastneg", "it wasn't quiet"), form(TAIHEN, "pastneg", "it wasn't tough"), form(KANTAN, "pastneg", "it wasn't simple"),
        form(NIGIYAKA, "pastneg", "it wasn't lively"), form(YUUMEI, "pastneg", "it wasn't famous"), form(GENKI, "pastneg", "he wasn't well", "{元気|げんき}"), form(HIMA, "pastneg", "I wasn't free")],
      builds: [build("The part-time job wasn't tough.", ["アルバイトは", "たいへん", "じゃなかったです"], { lastWhy: "じゃなかったです takes the place of でした at the end.", before: [["a", "b", "The topic (アルバイトは) comes before what you say about it."]] }),
        build("This town wasn't lively.", ["この", "{町|まち}は", "にぎやか", "じゃなかったです"], { lastWhy: "じゃなかったです takes the place of でした at the end.", before: [["a", "b", "この comes straight before its noun."], ["b", "c", "The topic (この町は) comes before what you say about it."]] })]
    }),
    gram("dou", "〜はどうでしたか", "how was …?", {
      note: "どう asks what something is like. Answer with an adjective: 楽しかったです, にぎやかでした. In the present, どうですか asks how something is, and also offers it: how about …?",
      says: [also(s("まつりはどうでしたか。", "まつりはどうでしたか", "How was the festival?"), ["おまつりはどうでしたか", "まつりどうでしたか", "おまつりどうでしたか"]),
        also(s("しゅうまつはどうでしたか。", "しゅうまつはどうでしたか", "How was your weekend?"), ["しゅうまつどうでしたか"]),
        also(s("{去年|きょねん}の{夏|なつ}はどうでしたか。", "きょねんのなつはどうでしたか", "How was last year's summer?"), ["きょねんはなつはどうでしたか"]),
        s("{新|あたら}しい{部屋|へや}はどうですか。", "あたらしいへやはどうですか", "How is your new room?"),
        also(s("コーヒーはどうですか。", "こーひーはどうですか", "How about a coffee?"), ["こーひーどうですか"])],
      particles: [
        { before: "まつり", after: "どうでしたか。", en: "How was the festival?", target: "は", options: ["は", "が", "を", "の"],
          wrong: { "が": "The festival is the topic you are asking about, so は. が doesn't lead into どう here.", "を": "を marks what a verb acts on, and there is no verb here.", "の": "の links two nouns, and どう is not one." } },
        { before: "{去年|きょねん}", after: "{夏|なつ}はどうでしたか。", en: "How was last year's summer?", target: "の", options: ["の", "に", "と", "を"],
          wrong: { "に": "去年 takes no に, and here it tells you which summer, so の.", "と": "と is “and”: last year and the summer.", "を": "を marks what a verb acts on, and there is no verb here." } }],
      builds: [build("How was your weekend?", ["しゅうまつは", "どう", "でしたか"], { lastWhy: "でした and its か come last.", before: [["a", "b", "The topic (しゅうまつは) comes before the question word."]] }),
        build("How is your new room?", ["{新|あたら}しい", "{部屋|へや}は", "どう", "ですか"], { lastWhy: "です and its か come last.", before: [["a", "b", "新しい comes straight before the noun it describes."], ["b", "c", "The topic (新しい部屋は) comes before the question word."]] })]
    })
  ];

  /* ================= 5.3 I like it ================= */
  var SUKI = na("好き", "すき"), KIRAI = na("きらい"), JOUZU = na("上手", "じょうず"), HETA = na("下手", "へた");
  var L53 = [
    word("好き", "すき", ["like", "liked", "fond of", "favourite", "favorite"], { ruby: "{好|す}き", note: "a な-adjective in Japanese, not a verb" }),
    word("きらい", "きらい", ["dislike", "hate", "don't like"], { note: "a な-adjective, and a strong word; often written 嫌い" }),
    word("上手", "じょうず", ["good at", "skilful", "skillful", "skilled", "good (at something)"], { ruby: "{上手|じょうず}", note: "a な-adjective, of other people" }),
    word("下手", "へた", ["bad at", "poor at", "not good at", "unskilful", "unskilled", "clumsy"], { ruby: "{下手|へた}", note: "a な-adjective; mostly said of yourself" }),
    word("とても", "とても", ["very", "really", "very much"]),
    word("あまり", "あまり", ["not very", "not much", "not really", "not very much", "not often"], { note: "always with a negative" }),
    word("すこし", "すこし", ["a little", "a bit", "slightly", "a few"], { forms: [{ w: "すこし", r: "すこし" }, { w: "ちょっと", r: "ちょっと" }], note: "often written 少し" }),
    word("スポーツ", "すぽーつ", ["sport", "sports"]),
    word("サッカー", "さっかー", ["football", "soccer"]),
    word("絵", "え", ["picture", "drawing", "painting"], { ruby: "{絵|え}" }),
    word("料理", "りょうり", ["cooking", "dish", "food", "cuisine"], { ruby: "{料理|りょうり}" }),
    word("日本語", "にほんご", ["japanese (the language)", "japanese", "japanese language"], { ruby: "{日|に}{本|ほん}{語|ご}" }),
    word("歌手", "かしゅ", ["singer"], { ruby: "{歌手|かしゅ}" }),
    kanji("好", "す", "w:好き", ["like", "fond"], "A woman 女 holding her child 子: what she likes best in the world."),
    kanji("手", "しゅ", "w:歌手", ["hand"], "An open hand: the wrist below, the fingers spread on each side. A singer is a “song hand”, someone who works at songs. On its own it reads て."),
    kanji("絵", "え", "w:絵", ["picture"], "Threads 糸 of many colours meeting 会 on one cloth: a picture."),
    kanji("語", "ご", "w:日本語", ["language", "word"], "Words 言 on the left; five 五 mouths 口 on the right, all talking: a language."),
    gram("suki", "〜が好きです・きらいです", "like …, dislike …", {
      note: "好き is an adjective, so what you like takes が, not を. For “I don't like it”, 好きじゃないです is softer than きらいです.",
      says: [me(s("サッカーが{好|す}きです。", "さっかーがすきです", "I like football."), ["さっかーはすきです"]),
        also(s("あかりさんは{料理|りょうり}が{好|す}きです。", "あかりさんはりょうりがすきです", "Akari likes cooking."), ["あかりさんがりょうりがすきです"]),
        s("{何|なに}が{好|す}きですか。", "なにがすきですか", "What do you like?"),
        me(s("{魚|さかな}がきらいです。", "さかながきらいです", "I hate fish."), ["さかなはきらいです"]),
        me(s("{冬|ふゆ}は{好|す}きじゃないです。", "ふゆはすきじゃないです", "I don't like winter."), ["ふゆがすきじゃないです", "ふゆはきらいです", "ふゆがきらいです"])],
      particles: [
        { before: "サッカー", after: "{好|す}きです。", en: "I like football.", target: "が", options: ["が", "は", "を", "に"],
          accept: { "は": "Also right: は sets football against something else — football, yes, I like that. Plainly, use が." },
          wrong: { "を": "English “likes football”, but 好き is an adjective, not a verb: what you like takes が.", "に": "に marks a time or a place; football is what you like." } },
        { before: "あかりさん", after: "{料理|りょうり}が{好|す}きです。", en: "Akari likes cooking.", target: "は", options: ["は", "と", "を", "に"],
          wrong: { "と": "Grammatical, but it says “I like Akari and cooking”.", "を": "を marks what a verb acts on; Akari is the one who likes something.", "に": "に marks a time or a place; Akari is the one you are talking about." } }],
      conj: [form(SUKI, "neg", "I don't like it", "{好|す}き"), form(SUKI, "past", "I liked it", "{好|す}き"), form(SUKI, "pastneg", "I didn't like it", "{好|す}き"),
        form(KIRAI, "neg", "I don't dislike it"), form(KIRAI, "past", "I hated it"), form(JOUZU, "neg", "she isn't good at it", "{上手|じょうず}")],
      builds: [build("Akari likes cooking.", ["あかりさんは", "{料理|りょうり}が", "{好|す}き", "です"], { before: [["a", "b", "The topic (あかりさんは) comes first."], ["b", "c", "What she likes (料理が) comes before 好き."]] }),
        build("I don't like winter.", ["{冬|ふゆ}は", "{好|す}き", "じゃないです"], { lastWhy: "じゃないです takes the place of です at the end.", before: [["a", "b", "The topic (冬は) comes before what you say about it."]] })]
    }),
    gram("suki-na", "好きな 〜", "favourite …, a … I like", {
      note: "Before a noun, 好き takes な like its fellow adjectives: 好きなスポーツ, a sport you like. It is the everyday way to say “favourite”.",
      says: [also(s("{好|す}きなスポーツは{何|なん}ですか。", "すきなすぽーつはなんですか", "What's your favourite sport?"), ["いちばんすきなすぽーつはなんですか"]),
        also(s("{好|す}きなまんががありますか。", "すきなまんががありますか", "Do you have a favourite manga?"), ["すきなまんがはありますか"]),
        also(s("{好|す}きな{歌手|かしゅ}はだれですか。", "すきなかしゅはだれですか", "Who's your favourite singer?"), ["いちばんすきなかしゅはだれですか"]),
        also(s("どんなおんがくが{好|す}きですか。", "どんなおんがくがすきですか", "What kind of music do you like?"), ["おんがくはどんなおんがくがすきですか"]),
        also(s("これはわたしの{好|す}きな{絵|え}です。", "これはわたしのすきなえです", "This is a picture I like."), ["これはすきなえです", "これはわたしがすきなえです"])],
      particles: [
        { before: "{好|す}き", after: "スポーツは{何|なん}ですか。", en: "What's your favourite sport?", target: "な", options: ["な", "の", "が", "に"],
          wrong: { "の": "の joins two nouns. A な-adjective joins its noun with な.", "が": "が comes before 好き, not after it: サッカーが好きです.", "に": "に goes with a verb; a noun follows here, so な." } }],
      conj: [form(SUKI, "attr", "a favourite (song)", "{好|す}き"), form(KIRAI, "attr", "a (dish) I hate"), form(JOUZU, "attr", "a skilful (drawing)", "{上手|じょうず}"), form(HETA, "attr", "a clumsy (drawing)", "{下手|へた}")],
      builds: [build("What's your favourite sport?", ["{好|す}きな", "スポーツは", "{何|なん}", "ですか"], { lastWhy: "です and its か come last.", before: [["a", "b", "好きな comes straight before the noun it describes."], ["b", "c", "The topic (好きなスポーツは) comes before the question word."]] }),
        build("This is a picture I like.", ["これは", "わたしの", "{好|す}きな", "{絵|え}です"], { lastWhy: "The noun, with です, comes last.", before: [["a", "b", "The topic (これは) comes first."], ["b", "c", "わたしの goes with 好きな here: it says who likes it. The other way round, the picture itself would be yours."]] })]
    }),
    gram("jouzu", "〜が上手です・下手です", "good at …, bad at …", {
      note: "The skill takes が. 上手 is praise, so say it of other people, not of yourself. 下手 is the opposite, and mostly said of yourself.",
      says: [also(s("あかりさんは{絵|え}が{上手|じょうず}です。", "あかりさんはえがじょうずです", "Akari is good at drawing."), ["あかりさんはえはじょうずです"]),
        also(s("{日|に}{本|ほん}{語|ご}が{上手|じょうず}ですね。", "にほんごがじょうずですね", "Your Japanese is good! (praising someone, with ね)"), ["にほんごじょうずですね", "にほんごがおじょうずですね"]),
        me(s("{歌|うた}が{下手|へた}です。", "うたがへたです", "I'm bad at singing."), ["うたはへたです"]),
        also(s("ようたさんは{歌|うた}が{上手|じょうず}じゃないです。", "ようたさんはうたがじょうずじゃないです", "Yōta isn't good at singing."), ["ようたさんはうたはじょうずじゃないです", "ようたさんはうたがへたです"]),
        s("{先生|せんせい}はサッカーが{上手|じょうず}ですか。", "せんせいはさっかーがじょうずですか", "Is the teacher good at football?")],
      particles: [
        { before: "あかりさんは{絵|え}", after: "{上手|じょうず}です。", en: "Akari is good at drawing.", target: "が", options: ["が", "は", "を", "の"],
          accept: { "は": "Also grammatical, but it hints at the rest: at DRAWING she is good. Plainly, use が." },
          wrong: { "を": "を marks what a verb acts on; 上手 is an adjective.", "の": "の links two nouns; 上手です is what you say about the drawing." } },
        { before: "わたしは{歌|うた}", after: "{下手|へた}です。", en: "I'm bad at singing.", target: "が", options: ["が", "を", "に", "と"],
          wrong: { "を": "を marks what a verb acts on; 下手 is an adjective.", "に": "English says “bad AT”, but in Japanese the skill takes が.", "と": "と is “and”, or “with”; the skill takes が." } }],
      builds: [build("Akari is good at drawing.", ["あかりさんは", "{絵|え}が", "{上手|じょうず}", "です"], { before: [["a", "b", "The topic (あかりさんは) comes first."], ["b", "c", "The skill (絵が) comes before 上手."]] }),
        build("Is the teacher good at football?", ["{先生|せんせい}は", "サッカーが", "{上手|じょうず}", "ですか"], { lastWhy: "です and its か come last.", before: [["a", "b", "The topic (先生は) comes first."], ["b", "c", "The skill (サッカーが) comes before 上手."]] })]
    }),
    gram("totemo", "とても・すこし・あまり", "very, a little, not very", {
      note: "They go before the adjective. とても and すこし take a positive; あまり always takes a negative: あまり高くないです.",
      says: [also(s("この{絵|え}はとてもきれいです。", "このえはとてもきれいです", "This picture is very beautiful."), ["とてもきれいなえです", "これはとてもきれいなえです"]),
        also(s("{今日|きょう}はすこし{寒|さむ}いです。", "きょうはすこしさむいです", "It's a little cold today."), ["きょうはちょっとさむいです", "きょうすこしさむいです", "きょうちょっとさむいです"]),
        s("この{本|ほん}はあまりおもしろくないです。", "このほんはあまりおもしろくないです", "This book isn't very interesting."),
        me(s("{料理|りょうり}はあまり{上手|じょうず}じゃないです。", "りょうりはあまりじょうずじゃないです", "I'm not very good at cooking."), ["りょうりがあまりじょうずじゃないです", "あまりりょうりがじょうずじゃないです"]),
        me(s("この{歌|うた}がとても{好|す}きです。", "このうたがとてもすきです", "I like this song very much."), ["このうたはとてもすきです", "とてもこのうたがすきです", "このうたがだいすきです"])],
      builds: [build("This book isn't very interesting.", ["この{本|ほん}は", "あまり", "おもしろく", "ないです"], { lastWhy: "ないです closes the sentence.", before: [["a", "b", "The topic (この本は) comes first."], ["b", "c", "あまり comes before the adjective."]] }),
        build("It's a little cold today.", ["{今日|きょう}は", "すこし", "{寒|さむ}い", "です"], { before: [["a", "b", "The topic (今日は) comes first."], ["b", "c", "すこし comes before the adjective."]] })]
    })
  ];

  /* ================= 5.4 Three, please ================= */
  var TSU = [["一つ", "ひとつ", "一|ひと", "one", "1"], ["二つ", "ふたつ", "二|ふた", "two", "2"], ["三つ", "みっつ", "三|みっ", "three", "3"], ["四つ", "よっつ", "四|よっ", "four", "4"], ["五つ", "いつつ", "五|いつ", "five", "5"],
    ["六つ", "むっつ", "六|むっ", "six", "6"], ["七つ", "ななつ", "七|なな", "seven", "7"], ["八つ", "やっつ", "八|やっ", "eight", "8"], ["九つ", "ここのつ", "九|ここの", "nine", "9"]];
  function things(n, d) { return [n + " (thing" + (d === "1" ? ")" : "s)"), n, d, n + " thing" + (d === "1" ? "" : "s")]; }
  var L54 = TSU.map(function (n) { return word(n[0], n[1], things(n[3], n[4]), { ruby: "{" + n[2] + "}つ" }); }).concat([
    word("とお", "とお", things("ten", "10"), { note: "the last of the set, and the one without つ; often written 十" }),
    word("いくつ", "いくつ", ["how many"], { note: "of things, not of people" }),
    word("個", "こ", ["counter for small things", "small things", "piece", "pieces", "item", "items"], { ruby: "{個|こ}", note: "after a number, for small, roundish things" }),
    word("枚", "まい", ["counter for flat things", "flat things", "thin things", "sheet", "sheets", "slice", "slices"], { ruby: "{枚|まい}", note: "after a number, for thin, flat things" }),
    word("たこやき", "たこやき", ["octopus balls", "takoyaki", "octopus ball", "octopus dumplings"], { note: "small balls of batter with a piece of octopus inside; often written たこ焼き" }),
    word("かきごおり", "かきごおり", ["shaved ice"], { note: "with syrup on top, in summer; often written かき氷" }),
    word("りんご", "りんご", ["apple", "apples"]),
    word("たまご", "たまご", ["egg", "eggs"], { note: "often written 卵 or 玉子" }),
    word("全部で", "ぜんぶで", ["in total", "altogether", "in all", "all together"], { ruby: "{全部|ぜんぶ}で" }),
    kanji("個", "こ", "w:個", ["piece", "individual"], "A person 亻 beside something hard and solid 固: single, solid pieces, counted one by one."),
    kanji("枚", "まい", "w:枚", ["flat thing", "sheet"], "A tree 木 and a hand with a tool 攵: wood cut into thin, flat sheets."),
    kanji("全", "ぜん", "w:全部で", ["all", "whole"], "A roof over the king 王: everything under it, the whole lot."),
    gram("tsu", "一つ・二つ・三つ", "one, two, three (things)", {
      note: "These old numbers count almost anything that isn't alive, from one to ten. The number stands after the particle and takes none of its own: りんごを三つください. From eleven on, use the ordinary numbers.",
      says: [also(s("りんごを{三|みっ}つください。", "りんごをみっつください", "Three apples, please."), swap(["りんごをみっつください", "りんごみっつください", "みっつりんごをください", "みっつのりんごをください"], "みっつ", "さんこ")),
        me(s("ケーキを{二|ふた}つ{買|か}います。", "けーきをふたつかいます", "I'll buy two cakes."), swap(["けーきをふたつかいます", "ふたつけーきをかいます", "ふたつのけーきをかいます"], "ふたつ", "にこ")),
        me(s("たまごを{一|ひと}つ{食|た}べました。", "たまごをひとつたべました", "I ate one egg."), swap(["たまごをひとつたべました", "ひとつたまごをたべました", "ひとつのたまごをたべました"], "ひとつ", "いっこ")),
        also(s("つくえの{上|うえ}にはこが{四|よっ}つあります。", "つくえのうえにはこがよっつあります", "There are four boxes on the desk."), swap(["つくえのうえにはこがよっつあります", "はこがよっつつくえのうえにあります", "はこがつくえのうえによっつあります", "つくえのうえによっつはこがあります", "つくえのうえによっつのはこがあります", "つくえにはこがよっつあります", "つくえのうえにははこがよっつあります", "つくえにははこがよっつあります"], "よっつ", "よんこ")),
        also(s("コーヒーを{二|ふた}つとケーキを{一|ひと}つください。", "こーひーをふたつとけーきをひとつください", "Two coffees and one cake, please."), ["こーひーふたつとけーきひとつください", "こーひーをふたつけーきをひとつください", "こーひーふたつとけーきをひとつください", "こーひーふたつとけーきひとつをください", "けーきをひとつとこーひーをふたつください", "けーきひとつとこーひーふたつください", "ふたつのこーひーとひとつのけーきをください"])],
      particles: [
        { before: "りんご", after: "{三|みっ}つください。", en: "Three apples, please.", target: "を", options: ["を", "の", "が", "に"],
          wrong: { "の": "The number doesn't belong to the apples. It stands on its own, just before the verb: りんごを三つ.", "が": "が would make the apples do the giving; what you ask for takes を.", "に": "に marks a time or a place; the apples are what you ask for." } },
        { before: "つくえの{上|うえ}にはこ", after: "{四|よっ}つあります。", en: "There are four boxes on the desk.", target: "が", options: ["が", "を", "と", "の"],
          wrong: { "を": "を marks what a verb acts on; あります acts on nothing.", "と": "と is “and”: a box and four of something else.", "の": "The number stands on its own, just before the verb: はこが四つ." } }],
      builds: [build("Three apples, please.", ["りんごを", "{三|みっ}つ", "ください"], { lastWhy: "ください closes the request." }),
        build("There are four boxes on the desk.", ["つくえの{上|うえ}に", "はこが", "{四|よっ}つあります"], { lastWhy: "The verb, あります, comes last." })]
    }),
    gram("ko-mai", "〜個・〜枚", "so many small things, so many flat things", {
      note: "個 counts small, roundish things, and is just as good as つ for them. 枚 counts flat ones: tickets, photos, plates, slices of bread. 1, 6, 8 and 10 change before 個: いっこ, ろっこ, はっこ, じゅっこ. Before 枚 nothing changes.",
      says: [me(s("たまごを{六個|ろっこ}{買|か}いました。", "たまごをろっこかいました", "I bought six eggs."), swap(["たまごをろっこかいました", "ろっこたまごをかいました", "ろっこのたまごをかいました"], "ろっこ", "むっつ")),
        also(s("きっぷを{二枚|にまい}ください。", "きっぷをにまいください", "Two tickets, please."), ["きっぷにまいください", "にまいきっぷをください", "にまいのきっぷをください"]),
        me(s("しゃしんを{十枚|じゅうまい}とりました。", "しゃしんをじゅうまいとりました", "I took ten photos."), ["じゅうまいしゃしんをとりました", "じゅうまいのしゃしんをとりました", "しゃしんじゅうまいとりました"]),
        me(s("{毎朝|まいあさ}パンを{一枚|いちまい}{食|た}べます。", "まいあさぱんをいちまいたべます", "I eat a slice of bread every morning."), ways(["まいあさ", "ぱんをいちまい"], "たべます").concat(["まいあさいちまいぱんをたべます", "まいあさいちまいのぱんをたべます"]))],
      particles: [
        { before: "きっぷ", after: "{二枚|にまい}ください。", en: "Two tickets, please.", target: "を", options: ["を", "と", "に", "は"],
          accept: { "は": "Also grammatical: は sets the tickets against the other things you are ordering. Plainly, use を." },
          wrong: { "と": "と is “and”: a ticket and two sheets of something.", "に": "に marks a time or a place; the tickets are what you ask for." } }],
      builds: [build("I bought six eggs.", ["たまごを", "{六個|ろっこ}", "{買|か}いました"], { lastWhy: "The verb, 買いました, comes last." }),
        build("I took ten photos in the park.", ["{公園|こうえん}で", "しゃしんを", "{十枚|じゅうまい}", "とりました"], { lastWhy: "The verb, とりました, comes last." })]
    }),
    gram("ikutsu", "いくつ・何個・何枚", "how many?", {
      note: "Ask with the word that will count the answer: いくつ for 三つ, 何個 (なんこ) for 三個, 何枚 (なんまい) for 三枚. It stands where the number will stand. 全部で before a number gives the total.",
      says: [also(s("りんごはいくつありますか。", "りんごはいくつありますか", "How many apples are there?"), swap(["りんごはいくつありますか", "りんごがいくつありますか", "いくつりんごがありますか", "いくつのりんごがありますか"], "いくつ", "なんこ")),
        also(s("きっぷは{何枚|なんまい}{買|か}いますか。", "きっぷはなんまいかいますか", "How many tickets will you buy?"), ["きっぷをなんまいかいますか", "なんまいきっぷをかいますか", "なんまいのきっぷをかいますか"]),
        also(s("たまごは{何個|なんこ}{食|た}べますか。", "たまごはなんこたべますか", "How many eggs will you eat?"), swap(["たまごはなんこたべますか", "たまごをなんこたべますか", "なんこたまごをたべますか", "なんこのたまごをたべますか"], "なんこ", "いくつ")),
        also(s("{全部|ぜんぶ}でいくつですか。", "ぜんぶでいくつですか", "How many is that altogether?"), ["ぜんぶでなんこですか", "ぜんぶでいくつありますか", "ぜんぶでなんこありますか"]),
        s("{全部|ぜんぶ}で{千二百円|せんにひゃくえん}です。", "ぜんぶでせんにひゃくえんです", "That's 1,200 yen altogether.")],
      particles: [
        { before: "りんご", after: "いくつありますか。", en: "How many apples are there?", target: "は", options: ["は", "が", "を", "に"],
          accept: { "が": "Also right. In a question about how many, は is the more usual: the apples are already the topic." },
          wrong: { "を": "を marks what a verb acts on; あります acts on nothing.", "に": "に would make the apples the place." } },
        { before: "{全部|ぜんぶ}", after: "いくつですか。", en: "How many is that altogether?", target: "で", options: ["で", "に", "を", "と"],
          wrong: { "に": "に marks a time or a place. “Taken all together” is 全部で.", "を": "を marks what a verb acts on, and there is no verb here.", "と": "と is “and”; “altogether” is 全部で." } }],
      builds: [build("How many tickets will you buy?", ["きっぷは", "{何枚|なんまい}", "{買|か}いますか"], { lastWhy: "The verb and its か come last.", before: [["a", "b", "The topic (きっぷは) comes before the question word."]] }),
        build("How many is that altogether?", ["{全部|ぜんぶ}で", "いくつ", "ですか"], { lastWhy: "です and its か come last.", before: [["a", "b", "全部で comes before the number, and before the word that asks for it."]] })]
    })
  ]);

  /* ================= 5.5 My family ================= */
  var L55 = [
    word("家族", "かぞく", ["family"], { ruby: "{家族|かぞく}" }),
    word("父", "ちち", ["my father", "father", "dad", "my dad"], { ruby: "{父|ちち}", note: "when you tell someone outside the family about him" }),
    word("母", "はは", ["my mother", "mother", "mum", "my mum", "mom", "my mom"], { ruby: "{母|はは}", note: "when you tell someone outside the family about her" }),
    word("お父さん", "おとうさん", ["someone's father", "father", "dad", "your father"], { ruby: "お{父|とう}さん", note: "someone else's; also what you call your own to his face" }),
    word("お母さん", "おかあさん", ["someone's mother", "mother", "mum", "your mother", "mom"], { ruby: "お{母|かあ}さん", note: "someone else's; also what you call your own to her face" }),
    word("兄", "あに", ["my older brother", "older brother", "big brother", "elder brother", "brother", "my big brother", "my brother", "my elder brother"], { ruby: "{兄|あに}", note: "your own" }),
    word("姉", "あね", ["my older sister", "older sister", "big sister", "elder sister", "sister", "my big sister", "my sister", "my elder sister"], { ruby: "{姉|あね}", note: "your own" }),
    word("弟", "おとうと", ["younger brother", "little brother", "brother", "my younger brother", "my little brother"], { ruby: "{弟|おとうと}" }),
    word("妹", "いもうと", ["younger sister", "little sister", "sister", "my younger sister", "my little sister"], { ruby: "{妹|いもうと}" }),
    word("一人", "ひとり", ["one person", "one", "1 person"], { ruby: "{一人|ひとり}", note: "counting people" }),
    word("二人", "ふたり", ["two people", "two", "2 people"], { ruby: "{二人|ふたり}", note: "counting people" }),
    word("子ども", "こども", ["child", "children", "kid", "kids"], { ruby: "{子|こ}ども" }),
    kanji("父", "ちち", "w:父", ["father"], "Two crossed axes: the one who cut the wood for the family."),
    kanji("母", "はは", "w:母", ["mother"], "A woman holding her baby close: the two dots are the milk."),
    kanji("子", "こ", "w:子ども", ["child"], "A baby with a big head and open arms, its legs still wrapped up."),
    kanji("族", "ぞく", "w:家族", ["family", "tribe"], "A flag 方 with an arrow 矢 beneath it: the people who gather under one banner."),
    gram("kazoku", "父 ／ お父さん", "my father, your father", {
      note: "Japanese has two sets: a plain one for your own family, 父, 母, 兄, 姉, and a polite one with お and さん for everyone else's. 弟 and 妹 are plain; politely they are 弟さん and 妹さん.",
      says: [my(s("{父|ちち}は{先生|せんせい}です。", "ちちはせんせいです", "My father is a teacher.")),
        s("お{父|とう}さんは{先生|せんせい}ですか。", "おとうさんはせんせいですか", "Is your father a teacher?"),
        my(s("{母|はは}は{料理|りょうり}が{上手|じょうず}です。", "はははりょうりがじょうずです", "My mother is good at cooking."), ["はははりょうりはじょうずです"]),
        also(s("あかりさんのお{母|かあ}さんはお{元気|げんき}ですか。", "あかりさんのおかあさんはおげんきですか", "Is Akari's mother well?"), ["あかりさんのおかあさんはげんきですか"]),
        my(s("{妹|いもうと}は{高校生|こうこうせい}です。", "いもうとはこうこうせいです", "My little sister is a high-school student."))],
      particles: [
        { before: "あかりさん", after: "お{母|かあ}さんはお{元気|げんき}ですか。", en: "Is Akari's mother well?", target: "の", options: ["の", "と", "を", "に"],
          wrong: { "と": "Grammatical, but it asks after two people: Akari, and her mother or yours.", "を": "を marks what a verb acts on; here one noun says whose mother.", "に": "に marks a time or a place; “Akari's” is あかりさんの." } }],
      builds: [build("Is Akari's mother well?", ["あかりさんの", "お{母|かあ}さんは", "お{元気|げんき}", "ですか"], { lastWhy: "です and its か come last.", before: [["a", "b", "あかりさんの says whose mother, so it comes before お母さん."], ["b", "c", "The topic (お母さんは) comes before what you ask about her."]] }),
        build("My mother is good at cooking.", ["{母|はは}は", "{料理|りょうり}が", "{上手|じょうず}", "です"], { before: [["a", "b", "The topic (母は) comes first."], ["b", "c", "The skill (料理が) comes before 上手."]] })]
    }),
    gram("nin", "一人・二人・三人", "one, two, three people", {
      note: "People are counted with 人: ひとり and ふたり are special, and from three on it is さんにん, よにん, ごにん. Four is よにん, never よんにん; seven is しちにん or ななにん. Ask with 何人 (なんにん); read なにじん, it would ask someone's nationality.",
      says: [have(s("{兄|あに}が{二人|ふたり}います。", "あにがふたりいます", "I have two older brothers."), ["あにはふたりいます", "ふたりあにがいます", "ふたりのあにがいます"]),
        also(s("{公園|こうえん}に{子|こ}どもが{三人|さんにん}います。", "こうえんにこどもがさんにんいます", "There are three children in the park."), ["こどもがこうえんにさんにんいます", "こうえんにさんにんこどもがいます", "こうえんにさんにんのこどもがいます", "こうえんにはこどもがさんにんいます", "こどもがさんにんこうえんにいます"]),
        also(s("ともだちが{四人|よにん}{来|き}ました。", "ともだちがよにんきました", "Four friends came."), ["よにんともだちがきました", "よにんのともだちがきました"]),
        also(s("{学生|がくせい}は{何人|なんにん}いますか。", "がくせいはなんにんいますか", "How many students are there?"), ["がくせいがなんにんいますか", "なんにんがくせいがいますか", "なんにんのがくせいがいますか"]),
        have(s("{妹|いもうと}が{一人|ひとり}います。", "いもうとがひとりいます", "I have one younger sister."), ["いもうとはひとりいます", "ひとりいもうとがいます", "ひとりのいもうとがいます"])],
      particles: [
        { before: "{兄|あに}", after: "{二人|ふたり}います。", en: "I have two older brothers.", target: "が", options: ["が", "は", "の", "を"],
          accept: { "は": "Also right: は sets older brothers against the rest: older brothers, I have two of those. Plainly, use が." },
          wrong: { "の": "The number stands on its own, just before the verb: 兄が二人.", "を": "を marks what a verb acts on; います acts on nothing." } },
        { before: "{公園|こうえん}", after: "{子|こ}どもが{三人|さんにん}います。", en: "There are three children in the park.", target: "に", options: ["に", "で", "を", "が"],
          wrong: { "で": "で marks where something is done. Where someone simply is takes に.", "を": "を marks what a verb acts on; います acts on nothing.", "が": "が marks who is there, the children; the park is where." } }],
      builds: [build("I have two older brothers.", ["わたしは", "{兄|あに}が", "{二人|ふたり}", "います"], { lastWhy: "The verb, います, comes last.", before: [["a", "b", "The topic (わたしは) comes first."], ["a", "c", "The topic (わたしは) comes first."]] }),
        build("Four friends came.", ["ともだちが", "{四人|よにん}", "{来|き}ました"], { lastWhy: "The verb, 来ました, comes last." })]
    }),
    gram("nin-kazoku", "〜人家族です", "a family of …", {
      note: "Put the number of people straight before 家族: 四人家族です, there are four of us. Count yourself in. To ask: 何人家族ですか (なんにんかぞく).",
      says: [me(s("{四人|よにん}{家族|かぞく}です。", "よにんかぞくです", "There are four of us in my family."), ["かぞくはよにんです", "わたしのかぞくはよにんです", "わたしのかぞくはよにんかぞくです", "かぞくはよにんいます", "わたしのかぞくはよにんいます", "かぞくがよにんいます"]),
        also(s("{何人|なんにん}{家族|かぞく}ですか。", "なんにんかぞくですか", "How many people are there in your family?"), ["かぞくはなんにんですか", "ごかぞくはなんにんですか", "かぞくはなんにんいますか", "ごかぞくはなんにんいますか"]),
        my(s("{家族|かぞく}は{父|ちち}と{母|はは}とわたしです。", "かぞくはちちとははとわたしです", "My family is my father, my mother and me."), ["かぞくはははとちちとわたしです"]),
        also(s("ようたさんは{六人|ろくにん}{家族|かぞく}です。", "ようたさんはろくにんかぞくです", "Yōta comes from a family of six."), ["ようたさんのかぞくはろくにんです", "ようたさんのかぞくはろくにんかぞくです", "ようたさんのかぞくはろくにんいます"])],
      particles: [
        { before: "{父|ちち}", after: "{母|はは}とわたしです。", en: "It's my father, my mother and me.", target: "と", options: ["と", "の", "が", "に"],
          wrong: { "の": "Grammatical, but 父の母 is your father's mother, one person.", "が": "と joins the people in a list; が would leave your father without a verb.", "に": "に marks a time or a place; a list is joined with と." } }],
      builds: [build("My family is my father, my mother and me.", ["{家族|かぞく}は", "{父|ちち}と", "{母|はは}と", "わたしです"], { lastWhy: "わたし, with です, closes the list.", before: [["a", "b", "The topic (家族は) comes first."], ["a", "c", "The topic (家族は) comes first."]] }),
        build("Yōta comes from a family of six.", ["ようたさんは", "{六人|ろくにん}", "{家族|かぞく}", "です"], { before: [["a", "b", "The topic (ようたさんは) comes first."], ["b", "c", "The number comes straight before 家族."]] })]
    }),
    gram("hon", "一本・二本・三本", "one, two, three (long, thin things)", {
      note: "本 is also the counter for long, thin things: pens, umbrellas, bottles, flowers, trees, even trains and films. Its h changes: いっぽん, さんぼん, ろっぽん, はっぽん, じゅっぽん, なんぼん. The others are plain ほん.",
      says: [also(s("ペンが{二本|にほん}あります。", "ぺんがにほんあります", "There are two pens."), ["ぺんはにほんあります", "にほんぺんがあります", "にほんのぺんがあります"]),
        me(s("{水|みず}を{三本|さんぼん}{買|か}いました。", "みずをさんぼんかいました", "I bought three bottles of water."), ["さんぼんみずをかいました", "さんぼんのみずをかいました"]),
        also(s("この{花|はな}を{六本|ろっぽん}ください。", "このはなをろっぽんください", "Six of these flowers, please."), ["このはなろっぽんください"]),
        also(s("かさは{何本|なんぼん}ありますか。", "かさはなんぼんありますか", "How many umbrellas are there?"), ["かさがなんぼんありますか", "なんぼんかさがありますか", "なんぼんのかさがありますか"])],
      particles: [
        { before: "{水|みず}", after: "{三本|さんぼん}{買|か}いました。", en: "I bought three bottles of water.", target: "を", options: ["を", "が", "の", "に"],
          wrong: { "が": "が would make the water do the buying; what you buy takes を.", "の": "The number stands on its own, just before the verb: 水を三本.", "に": "に marks a time or a place; the water is what you bought." } }],
      builds: [build("I bought three bottles of water.", ["{水|みず}を", "{三本|さんぼん}", "{買|か}いました"], { lastWhy: "The verb, 買いました, comes last." }),
        build("How many umbrellas are there?", ["かさは", "{何本|なんぼん}", "ありますか"], { lastWhy: "The verb and its か come last.", before: [["a", "b", "The topic (かさは) comes before the question word."]] })]
    })
  ];

  /* ================= 5.6 The best one ================= */
  var HAYAI = adj("速い", "はやい"), OSOI = adj("遅い", "おそい");
  /* “A is more … than B”: the three usual orders, each with より or よりも */
  function than(a, b, end) { return [a + "は" + b + "より" + end, b + "より" + a + "のほうが" + end, a + "のほうが" + b + "より" + end, a + "は" + b + "よりも" + end, b + "より" + a + "は" + end, b + "より" + a + "が" + end, b + "よりも" + a + "は" + end, b + "よりも" + a + "が" + end, a + "が" + b + "より" + end, b + "よりも" + a + "のほうが" + end, a + "のほうが" + b + "よりも" + end]; }
  /* “which, A or B?”: どちら or どっち, with と, や or a pause between the two */
  function which(a, b, end) {
    var out = [];
    [[a, b], [b, a]].forEach(function (p) {
      ["と" + p[1] + "と", "と" + p[1] + "では", "と" + p[1]].forEach(function (j) { ["どちらが", "どっちが", "どちらのほうが", "どっちのほうが"].forEach(function (d) { out.push(p[0] + j + d + end); }); });
    });
    return out;
  }
  var L56 = [
    word("いちばん", "いちばん", ["the most", "most", "best", "the best", "number one", "first"], { note: "goes before an adjective; often written 一番" }),
    word("どちら", "どちら", ["which (of two)", "which", "which one", "which one of two"], { note: "as “which”, of two only; a polite word that everyone uses", forms: [{ w: "どちら", r: "どちら" }, { w: "どっち", r: "どっち" }] }),
    word("ひこうき", "ひこうき", ["plane", "aeroplane", "airplane", "aircraft"], { note: "often written 飛行機" }),
    word("しんかんせん", "しんかんせん", ["bullet train", "shinkansen"], { note: "Japan's high-speed railway; often written 新幹線" }),
    word("速い", "はやい", ["fast", "quick"], { ruby: "{速|はや}い", note: "of speed: a car, a runner" }),
    word("遅い", "おそい", ["slow", "late"], { ruby: "{遅|おそ}い", note: "of speed, and of the hour" }),
    word("春", "はる", ["spring"], { ruby: "{春|はる}", note: "the season" }),
    word("秋", "あき", ["autumn", "fall"], { ruby: "{秋|あき}" }),
    word("味", "あじ", ["taste", "flavour", "flavor"], { ruby: "{味|あじ}" }),
    word("世界", "せかい", ["world", "the world"], { ruby: "{世界|せかい}" }),
    kanji("春", "はる", "w:春", ["spring"], "Three 三 people 人 out in the sun 日: the first warm day of the year."),
    kanji("秋", "あき", "w:秋", ["autumn"], "Grain 禾 beside fire 火: the harvest is in, and the stubble burns."),
    kanji("速", "はや", "w:速い", ["fast"], "A bundle 束 on the road 辶: tie it up and be off, quickly."),
    gram("yori", "ＡはＢより〜", "A is more … than B", {
      note: "より is “than”, and stands after the thing you compare with. The adjective doesn't change; there is no “-er”: ひこうきはでんしゃより速いです.",
      says: [also(s("ひこうきはでんしゃより{速|はや}いです。", "ひこうきはでんしゃよりはやいです", "Planes are faster than trains."), than("ひこうき", "でんしゃ", "はやいです")),
        also(s("{今日|きょう}はきのうより{寒|さむ}いです。", "きょうはきのうよりさむいです", "It's colder today than yesterday."), than("きょう", "きのう", "さむいです").concat(["きのうよりさむいです", "きのうよりきょうはさむいです"])),
        me(s("{夏|なつ}は{冬|ふゆ}より{好|す}きです。", "なつはふゆよりすきです", "I like summer better than winter."), than("なつ", "ふゆ", "すきです").concat(["なつがふゆよりすきです", "ふゆよりなつがすきです"])),
        also(s("この{店|みせ}はあの{店|みせ}より{安|やす}いです。", "このみせはあのみせよりやすいです", "This shop is cheaper than that one (over there)."), than("このみせ", "あのみせ", "やすいです"))],
      particles: [
        { before: "ひこうきはでんしゃ", after: "{速|はや}いです。", en: "Planes are faster than trains.", target: "より", options: ["より", "と", "から", "に"],
          wrong: { "と": "と is “and”, or “with”; “than” is より.", "から": "から is “from”; “than” is より.", "に": "に marks a time or a place; “than” is より." } },
        { before: "{今日|きょう}", after: "きのうより{寒|さむ}いです。", en: "It's colder today than yesterday.", target: "は", options: ["は", "を", "の", "より"],
          wrong: { "を": "を marks what a verb acts on, and there is no verb here.", "の": "の would tie today to yesterday: “today's yesterday”.", "より": "より goes after the thing you compare WITH, which is yesterday." } }],
      conj: [form(HAYAI, "neg", "it isn't fast", "{速|はや}い"), form(HAYAI, "past", "it was fast", "{速|はや}い"), form(OSOI, "neg", "it isn't slow", "{遅|おそ}い"), form(OSOI, "pastneg", "it wasn't late", "{遅|おそ}い")],
      builds: [build("Planes are faster than trains.", ["ひこうきは", "でんしゃより", "{速|はや}い", "です"], { before: [["a", "c", "The topic (ひこうきは) comes before what you say about it."], ["b", "c", "でんしゃより comes before the adjective."]] }),
        build("This shop is cheaper than that one.", ["この{店|みせ}は", "あの{店|みせ}より", "{安|やす}い", "です"], { before: [["a", "c", "The topic (この店は) comes before what you say about it."], ["b", "c", "あの店より comes before the adjective."]] })]
    }),
    gram("nohouga", "ＢよりＡのほうが〜", "A is more … (of the two)", {
      note: "のほうが puts the weight on the winner: the A side is the faster one. It answers “which?”. If it is clear what you compare with, leave Bより out: 秋のほうが好きです.",
      says: [me(s("{春|はる}より{秋|あき}のほうが{好|す}きです。", "はるよりあきのほうがすきです", "I like autumn better than spring."), than("あき", "はる", "すきです").concat(["あきがはるよりすきです", "はるよりあきがすきです"])),
        also(s("しんかんせんのほうが{速|はや}いです。", "しんかんせんのほうがはやいです", "The bullet train is faster. (of the two)"), ["しんかんせんがはやいです"]),
        also(s("{肉|にく}より{魚|さかな}のほうが{高|たか}いです。", "にくよりさかなのほうがたかいです", "Fish is more expensive than meat."), than("さかな", "にく", "たかいです")),
        also(s("{今年|ことし}より{去年|きょねん}のほうが{暑|あつ}かったです。", "ことしよりきょねんのほうがあつかったです", "It was hotter last year than this year."), than("きょねん", "ことし", "あつかったです"))],
      particles: [
        { before: "{春|はる}より{秋|あき}のほう", after: "{好|す}きです。", en: "I like autumn better than spring.", target: "が", options: ["が", "を", "に", "と"],
          wrong: { "を": "好き is an adjective, not a verb: what you like takes が.", "に": "に marks a time or a place; what you like takes が.", "と": "と is “and”, or “with”; what you like takes が." } },
        { before: "{秋|あき}", after: "ほうが{好|す}きです。", en: "I like autumn better.", target: "の", options: ["の", "が", "は", "より"],
          wrong: { "が": "ほう is a noun, “side”, so a noun before it is joined with の.", "は": "ほう is a noun, “side”, so a noun before it is joined with の.", "より": "より marks the loser. The winner takes のほうが." } }],
      builds: [build("I like autumn better than spring.", ["わたしは", "{春|はる}より", "{秋|あき}のほうが", "{好|す}きです"], { lastWhy: "The adjective, with です, comes last.", before: [["a", "b", "The topic (わたしは) comes first."], ["a", "c", "The topic (わたしは) comes first."]] }),
        build("In this shop, fish is more expensive than meat.", ["この{店|みせ}は", "{肉|にく}より", "{魚|さかな}のほうが", "{高|たか}いです"], { lastWhy: "The adjective, with です, comes last.", before: [["a", "b", "The topic (この店は) comes first."], ["a", "c", "The topic (この店は) comes first."]] })]
    }),
    gram("dochira", "ＡとＢと、どちらが〜か", "which is more …, A or B?", {
      note: "For two things ask どちら, whatever they are: things, people, places, times. と goes after both. Answer with のほうが, or どちらも好きです, I like both. Among friends, どっち.",
      says: [also(s("{春|はる}と{秋|あき}と、どちらが{好|す}きですか。", "はるとあきとどちらがすきですか", "Which do you like better, spring or autumn?"), which("はる", "あき", "すきですか")),
        also(s("ひこうきとしんかんせんと、どちらが{速|はや}いですか。", "ひこうきとしんかんせんとどちらがはやいですか", "Which is faster, the plane or the bullet train?"), which("ひこうき", "しんかんせん", "はやいですか")),
        also(s("{肉|にく}と{魚|さかな}と、どちらがいいですか。", "にくとさかなとどちらがいいですか", "Which would you like, meat or fish?"), which("にく", "さかな", "いいですか")),
        me(s("どちらも{好|す}きです。", "どちらもすきです", "I like both."), ["どっちもすきです"])],
      particles: [
        { before: "{春|はる}と{秋|あき}と、どちら", after: "{好|す}きですか。", en: "Which do you like better, spring or autumn?", target: "が", options: ["が", "は", "を", "も"],
          wrong: { "は": "A question word doesn't take は: ask with どちらが.", "を": "好き is an adjective, not a verb: what you like takes が.", "も": "Grammatical, but どちらも is “both”: do you like both?" } }],
      builds: [build("Which do you like better, spring or autumn?", ["{春|はる}と", "{秋|あき}と", "どちらが", "{好|す}きですか"], { lastWhy: "好きですか comes last.", before: [["a", "c", "Name the two first, then ask どちらが."], ["b", "c", "Name the two first, then ask どちらが."]] })]
    }),
    gram("ichiban", "〜がいちばん〜", "the most …, the best", {
      note: "いちばん before an adjective makes it “the most”. The group takes で: 世界で, この中で. Among three or more ask with the word that fits, never どちら: 何, どれ, だれ, どこ or いつ, and が.",
      says: [me(s("{夏|なつ}がいちばん{好|す}きです。", "なつがいちばんすきです", "I like summer best."), ["いちばんなつがすきです", "いちばんすきなのはなつです"]),
        also(s("{世界|せかい}でいちばん{高|たか}い{山|やま}はどこですか。", "せかいでいちばんたかいやまはどこですか", "What's the highest mountain in the world?"), ["せかいでいちばんたかいやまはなんですか", "せかいでいちばんたかいやまはどれですか", "せかいでどのやまがいちばんたかいですか", "せかいのなかでいちばんたかいやまはどこですか"]),
        also(s("{家族|かぞく}の{中|なか}で、だれがいちばん{料理|りょうり}が{上手|じょうず}ですか。", "かぞくのなかでだれがいちばんりょうりがじょうずですか", "Who is the best cook in your family?"), ["かぞくでだれがいちばんりょうりがじょうずですか", "かぞくのなかでいちばんりょうりがじょうずなのはだれですか", "かぞくでいちばんりょうりがじょうずなのはだれですか", "かぞくのなかでいちばんりょうりがじょうずなひとはだれですか", "かぞくでいちばんりょうりがじょうずなひとはだれですか", "かぞくのなかでだれがりょうりがいちばんじょうずですか", "かぞくでだれがりょうりがいちばんじょうずですか", "ごかぞくのなかでだれがいちばんりょうりがじょうずですか"]),
        also(s("この{中|なか}で、どれがいちばん{安|やす}いですか。", "このなかでどれがいちばんやすいですか", "Which of these is the cheapest?"), ["このなかでいちばんやすいのはどれですか", "どれがいちばんやすいですか"])],
      particles: [
        { before: "{世界|せかい}", after: "いちばん{高|たか}い{山|やま}はどこですか。", en: "What's the highest mountain in the world?", target: "で", options: ["で", "に", "を", "と"],
          wrong: { "に": "に says where something is. The group you choose from takes で.", "を": "を marks what a verb acts on, and there is no verb here.", "と": "と is “and”, or “with”; the group you choose from takes で." } },
        { before: "この{中|なか}で、どれ", after: "いちばん{安|やす}いですか。", en: "Which of these is the cheapest?", target: "が", options: ["が", "は", "を", "も"],
          wrong: { "は": "A question word doesn't take は: ask with どれが.", "を": "を marks what a verb acts on; 安い is an adjective.", "も": "どれも is “all of them”, and all of them can't be the cheapest." } }],
      builds: [build("Which of these is the cheapest?", ["この{中|なか}で、", "どれが", "いちばん", "{安|やす}いですか"], { lastWhy: "The adjective, with ですか, comes last.", before: [["a", "b", "The group (この中で) comes first, then the question."], ["a", "c", "The group (この中で) comes first, then the question."], ["b", "c", "いちばん goes straight before the adjective."]] }),
        build("I like summer best.", ["わたしは", "{夏|なつ}が", "いちばん", "{好|す}きです"], { lastWhy: "好きです comes last.", before: [["a", "b", "The topic (わたしは) comes first."], ["a", "c", "The topic (わたしは) comes first."]] })]
    })
  ];

  /* ================= the unit ================= */
  var F5 = [
    lesson("5.1", "It was good", "Say what something was like, and what it wasn't, with い-adjectives: 楽しかったです, 楽しくなかったです and よかったです.",
      L51, ["w:楽しい", "w:おもしろい", "w:おいしい", "w:暑い", "w:寒い", "w:天気"]),
    lesson("5.2", "It was lively", "Say what something was and wasn't like with な-adjectives and nouns, and ask how it was with どうでしたか.",
      L52, ["w:まつり", "w:たいへん", "w:かんたん", "w:去年", "w:今年", "w:夏"]),
    lesson("5.3", "I like it", "Say what you like and dislike and what someone is good at, with が, and how much with とても, すこし and あまり.",
      L53, ["w:好き", "w:上手", "w:とても", "w:あまり", "w:絵", "w:日本語"]),
    lesson("5.4", "Three, please", "Count things from one to ten with つ, small things with 個 and flat things with 枚, and ask how many, and how much altogether.",
      L54, ["w:一つ", "w:二つ", "w:三つ", "w:いくつ", "w:りんご", "w:全部で"]),
    lesson("5.5", "My family", "Talk about your own family and someone else's, count people with 人, and long, thin things with 本.",
      L55, ["w:家族", "w:父", "w:母", "w:兄", "w:一人", "w:二人"]),
    lesson("5.6", "The best one", "Compare two things with より and のほうが, ask which with どちら, and pick out the best with いちばん.",
      L56, ["w:いちばん", "w:どちら", "w:速い", "w:遅い", "w:春", "w:秋"])
  ];
  J.addUnit("s1", { id: "F5", name: "Describing", lessons: F5, checkpoint: "cp-F5",
    can: { R: "Read what a day out, a family or a dish was like, and which of several is the best.", L: "Catch what someone thought of something, how many they want, and what they like best.",
      W: "Write what something was like, what you like, how many you want, and which you prefer.", S: "Talk about your weekend and your family, and order by number (when speaking is on)." } });
  J.addCheckpoint({ id: "cp-F5", unit: "F5", title: "Describing checkpoint", skills: ["R", "W", "L"] });

  J.spine();
})();

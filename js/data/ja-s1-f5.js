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
    word("ゆかた", "ゆかた", ["yukata", "summer kimono", "cotton kimono", "light kimono"], { note: "a light cotton kimono for summer; often written 浴衣" }),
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
    word("上手", "じょうず", ["good at", "skilful", "skillful", "good (at something)"], { ruby: "{上手|じょうず}", note: "a な-adjective, of other people" }),
    word("下手", "へた", ["bad at", "poor at", "not good at", "unskilful", "clumsy"], { ruby: "{下手|へた}", note: "a な-adjective; mostly said of yourself" }),
    word("とても", "とても", ["very", "really"]),
    word("あまり", "あまり", ["not very", "not much", "not really", "not very much", "not often"], { note: "always with a negative" }),
    word("すこし", "すこし", ["a little", "a bit", "slightly", "a few"], { note: "often written 少し" }),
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

  /* ================= the unit ================= */
  var F5 = [
    lesson("5.1", "It was good", "Say what something was like, and what it wasn't, with い-adjectives: 楽しかったです, 楽しくなかったです and よかったです.",
      L51, ["w:楽しい", "w:おもしろい", "w:おいしい", "w:暑い", "w:寒い", "w:天気"]),
    lesson("5.2", "It was lively", "Say what something was and wasn't like with な-adjectives and nouns, and ask how it was with どうでしたか.",
      L52, ["w:まつり", "w:たいへん", "w:かんたん", "w:去年", "w:今年", "w:夏"]),
    lesson("5.3", "I like it", "Say what you like and dislike and what someone is good at, with が, and how much with とても, すこし and あまり.",
      L53, ["w:好き", "w:上手", "w:とても", "w:あまり", "w:絵", "w:日本語"])
  ];
  J.addUnit("s1", { id: "F5", name: "Describing", lessons: F5, checkpoint: "cp-F5",
    can: { R: "Read what a day out, a family or a dish was like, and which of several is the best.", L: "Catch what someone thought of something, how many they want, and what they like best.",
      W: "Write what something was like, what you like, how many you want, and which you prefer.", S: "Talk about your weekend and your family, and order by number (when speaking is on)." } });
  J.addCheckpoint({ id: "cp-F5", unit: "F5", title: "Describing checkpoint", skills: ["R", "W", "L"] });

  J.spine();
})();

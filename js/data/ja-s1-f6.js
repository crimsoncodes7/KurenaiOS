/* Kurenai OS — data/ja-s1-f6.js
   Stage 1 (基 Foundations), unit F6: The て-form. Its words, kanji, grammar, lessons and checkpoint
   (docs/japanese-plan.md §3.1), AUTHORED and original, in the shape js/data/ja-s1.js describes.
   A sentence may carry `alt` (kana): other ways to say the same thing, accepted when it is typed. */
(function () {
  "use strict";
  var J = window.KOS_JA, B = J.author, word = B.word, kanji = B.kanji, gram = B.gram, s = B.s, build = B.build, form = B.form, lesson = B.lesson;
  function also(sentence, alt) { sentence.alt = alt.filter(function (a, i) { return a !== sentence.kana && alt.indexOf(a) === i; }); return sentence; }
  /* the pieces before the verb change places freely: every order of `parts`, then `end` */
  function ways(parts, end) {
    if (!parts.length) return [end];
    return parts.reduce(function (out, p, i) {
      return out.concat(ways(parts.slice(0, i).concat(parts.slice(i + 1)), end).map(function (rest) { return p + rest; }));
    }, []);
  }
  /* “I …”: わたしは is usually dropped, and right when it is there */
  function me(sentence, alt) { var all = [sentence.kana].concat(alt || []); return also(sentence, all.concat(all.map(function (a) { return "わたしは" + a; }))); }
  /* the same answers with one piece said another way: いえ / うち, に / へ */
  function swap(list, a, b) { return list.concat(list.map(function (x) { return x.replace(a, b); })); }
  /* 食べています as people also say it, 食べてます */
  function iru(list) { return list.concat(list.map(function (x) { return x.replace(/([てで])いま/, "$1ま"); })); }

  function now(sentence, alt) { return me(sentence, iru([sentence.kana].concat(alt || []))); }
  function is(sentence, alt) { return also(sentence, iru([sentence.kana].concat(alt || []))); }

  /* the unit's verbs, for the forms to pick and to make */
  function g1(dict, kana, iku) { var v = { dict: dict, kana: kana, cls: "godan" }; if (iku) v.iku = true; return v; }
  function g2(dict, kana) { return { dict: dict, kana: kana, cls: "ichidan" }; }
  var SURU = { dict: "する", kana: "する", cls: "suru" }, KURU = { dict: "来る", kana: "くる", cls: "kuru" };
  var G1 = "the dictionary form · group 1 (godan)", G2 = "the dictionary form · group 2 (ichidan)";

  /* ================= 6.1 Please eat ================= */
  var TABERU = g2("食べる", "たべる"), MIRU = g2("見る", "みる"), NERU = g2("寝る", "ねる"), OKIRU = g2("起きる", "おきる"),
    AKERU = g2("開ける", "あける"), SHIMERU = g2("閉める", "しめる"), MISERU = g2("見せる", "みせる"), OSHIERU = g2("教える", "おしえる");
  var L61 = [
    word("開ける", "あける", ["open"], { ruby: "{開|あ}ける", note: "a door, a window, a box · " + G2 }),
    word("閉める", "しめる", ["close", "shut"], { ruby: "{閉|し}める", note: G2 }),
    word("見せる", "みせる", ["show"], { ruby: "{見|み}せる", note: G2 }),
    word("教える", "おしえる", ["teach", "tell"], { ruby: "{教|おし}える", note: "also telling someone a fact: a name, a number, the way · " + G2 }),
    word("もう一度", "もういちど", ["once more", "again", "one more time", "once again"], { ruby: "もう{一度|いちど}" }),
    word("ゆっくり", "ゆっくり", ["slowly", "without hurrying", "at your own pace"]),
    word("教科書", "きょうかしょ", ["textbook", "schoolbook"], { ruby: "{教科書|きょうかしょ}" }),
    word("答え", "こたえ", ["answer"], { ruby: "{答|こた}え" }),
    word("質問", "しつもん", ["question"], { ruby: "{質問|しつもん}" }),
    kanji("開", "あ", "w:開ける", ["open"], "The two leaves of a gate 門, and inside it two hands lifting the bar: open."),
    kanji("閉", "し", "w:閉める", ["close", "shut"], "The same gate 門 with a bar 才 wedged across the inside: shut."),
    kanji("教", "おし", "w:教える", ["teach"], "On the left a child 子 under an elder 耂, on the right a hand with a pointer: teaching. In 教科書 it reads きょう."),
    gram("te-g2", "食べる → 食べて・する → して・来る → 来て", "the て-form of group 2, する and 来る", {
      note: "Group 2 drops る and adds て: 食べて, 見て. する → して. 来る → 来て, read きて. For these verbs it is the ます form with て in place of ます.",
      says: [also(s("{朝|あさ}ごはんを{食|た}べてください。", "あさごはんをたべてください", "Please eat your breakfast."), ["あさごはんはたべてください"]),
        also(s("まどの{外|そと}を{見|み}てください。", "まどのそとをみてください", "Please look out of the window."), ["まどからそとをみてください"]),
        also(s("あした{八時|はちじ}に{来|き}てください。", "あしたはちじにきてください", "Please come at eight tomorrow."), ["あしたのはちじにきてください", "あしたははちじにきてください", "はちじにあしたきてください"]),
        also(s("しゅくだいをしてください。", "しゅくだいをしてください", "Please do your homework."), ["しゅくだいはしてください", "しゅくだいをやってください"]),
        also(s("{今日|きょう}は{早|はや}く{寝|ね}てください。", "きょうははやくねてください", "Please go to bed early today."), ["きょうはやくねてください"])],
      conj: [form(TABERU, "te", "eat", "{食|た}べる"), form(MIRU, "te", "look", "{見|み}る"), form(AKERU, "te", "open", "{開|あ}ける"), form(SHIMERU, "te", "close", "{閉|し}める"),
        form(OSHIERU, "te", "tell", "{教|おし}える"), form(NERU, "te", "go to bed", "{寝|ね}る"), form(SURU, "te", "do"), form(KURU, "te", "come", "{来|く}る")],
      builds: [build("Please come at eight tomorrow.", ["あした", "{八時|はちじ}に", "{来|き}てください"], { lastWhy: "The verb and its ください come last." }),
        build("Please look out of the window.", ["まどの", "{外|そと}を", "{見|み}てください"], { lastWhy: "The verb and its ください come last.", before: [["a", "b", "まどの comes before 外: the window's outside."]] })]
    }),
    gram("te-kudasai", "〜てください", "please do …", {
      note: "A thing takes をください; an action takes てください. It is polite, but it expects a yes: it suits an instruction, or something good for the listener. The person you show, tell or ask takes に.",
      says: [also(s("まどを{開|あ}けてください。", "まどをあけてください", "Please open the window."), ["まどはあけてください"]),
        s("ドアを{閉|し}めてください。", "どあをしめてください", "Please close the door."),
        also(s("{教科書|きょうかしょ}を{見|み}せてください。", "きょうかしょをみせてください", "Please show me your textbook."), ways(["わたしに", "きょうかしょを"], "みせてください")),
        also(s("{答|こた}えを{教|おし}えてください。", "こたえをおしえてください", "Please tell me the answer."), ways(["わたしに", "こたえを"], "おしえてください")),
        also(s("{先生|せんせい}に{質問|しつもん}してください。", "せんせいにしつもんしてください", "Please ask the teacher a question."), ways(["せんせいに", "しつもんを"], "してください"))],
      particles: [
        { before: "まど", after: "{開|あ}けてください。", en: "Please open the window.", target: "を", options: ["を", "は", "が", "に"],
          accept: { "は": "Also grammatical: は sets the window against something else — the window, yes, but perhaps not the door. Plainly, use を." },
          wrong: { "が": "が would make the window the one who opens something.", "に": "に marks a place, a time or a person; the window is what you open, so を." } },
        { before: "{先生|せんせい}", after: "{質問|しつもん}してください。", en: "Please ask the teacher a question.", target: "に", options: ["に", "を", "が", "で"],
          wrong: { "を": "English “asks the teacher”, but in Japanese the question goes TO the teacher, so に.", "が": "が would have the teacher asking the question.", "で": "で marks a place or a means, not a person." } }],
      conj: [form(AKERU, "tekudasai", "please open it", "{開|あ}ける"), form(SHIMERU, "tekudasai", "please close it", "{閉|し}める"), form(MISERU, "tekudasai", "please show me", "{見|み}せる"), form(OSHIERU, "tekudasai", "please tell me", "{教|おし}える"),
        form(OKIRU, "tekudasai", "please get up", "{起|お}きる"), form(KURU, "tekudasai", "please come", "{来|く}る"), form(SURU, "tekudasai", "please do it")],
      builds: [build("Please tell Akari the answer.", ["あかりさんに", "{答|こた}えを", "{教|おし}えてください"], { lastWhy: "The verb and its ください come last." }),
        build("Please show me your textbook.", ["{教科書|きょうかしょ}を", "{見|み}せて", "ください"], { lastWhy: "ください closes the request.", before: [["a", "b", "What you want to see comes before the verb."]] })]
    }),
    gram("mou-ichido", "もう一度・ゆっくり", "once more; slowly", {
      note: "They say how, and take no particle: もう一度見せてください. もう here is “more”, not the “already” of もう食べました.",
      says: [also(s("もう{一度|いちど}{見|み}せてください。", "もういちどみせてください", "Please show me once more."), ways(["もういちど", "わたしに"], "みせてください").concat(["もういっかいみせてください"])),
        s("ゆっくり{食|た}べてください。", "ゆっくりたべてください", "Please eat slowly."),
        also(s("ドアをゆっくり{閉|し}めてください。", "どあをゆっくりしめてください", "Please close the door slowly."), ["ゆっくりどあをしめてください"]),
        also(s("もう{一度|いちど}、ゆっくり{教|おし}えてください。", "もういちどゆっくりおしえてください", "Please tell me once more, slowly."), ["ゆっくりもういちどおしえてください", "もういっかいゆっくりおしえてください", "わたしにもういちどゆっくりおしえてください", "もういちどわたしにゆっくりおしえてください"])],
      builds: [build("Please show me the answer once more.", ["もう{一度|いちど}", "{答|こた}えを", "{見|み}せてください"], { lastWhy: "The verb and its ください come last." }),
        build("Please close the door slowly.", ["ドアを", "ゆっくり", "{閉|し}めてください"], { lastWhy: "The verb and its ください come last." })]
    })
  ];

  /* ================= 6.2 Please write it here ================= */
  var TSUKAU = g1("使う", "つかう"), TATSU = g1("立つ", "たつ"), SUWARU = g1("座る", "すわる"), ISOGU = g1("急ぐ", "いそぐ"), DASU = g1("出す", "だす"),
    MOTSU = g1("持つ", "もつ"), MAGARU = g1("曲がる", "まがる"), KAERU = g1("帰る", "かえる"), NOMU = g1("飲む", "のむ"), YOMU = g1("読む", "よむ"),
    ASOBU = g1("遊ぶ", "あそぶ"), KAKU = g1("書く", "かく"), KIKU = g1("聞く", "きく"), ARUKU = g1("歩く", "あるく"), HANASU = g1("話す", "はなす"), IKU = g1("行く", "いく", true);
  var L62 = [
    word("使う", "つかう", ["use"], { ruby: "{使|つか}う", note: G1 }),
    word("立つ", "たつ", ["stand up", "stand"], { ruby: "{立|た}つ", note: G1 }),
    word("座る", "すわる", ["sit down", "sit", "take a seat", "have a seat"], { ruby: "{座|すわ}る", note: G1 }),
    word("急ぐ", "いそぐ", ["hurry", "hurry up", "rush"], { ruby: "{急|いそ}ぐ", note: G1 }),
    word("出す", "だす", ["hand in", "take out", "put out", "submit", "get out"], { ruby: "{出|だ}す", note: "make something come out: homework, a book from a bag, the bins · " + G1 }),
    word("言う", "いう", ["say", "tell"], { ruby: "{言|い}う", note: G1 }),
    word("持つ", "もつ", ["hold", "carry", "have"], { ruby: "{持|も}つ", note: G1 }),
    word("右", "みぎ", ["right"], { ruby: "{右|みぎ}", note: "the side, not “correct”" }),
    word("左", "ひだり", ["left"], { ruby: "{左|ひだり}" }),
    word("まっすぐ", "まっすぐ", ["straight", "straight on", "straight ahead"]),
    word("曲がる", "まがる", ["turn", "turn a corner"], { ruby: "{曲|ま}がる", note: "change direction · " + G1 }),
    kanji("使", "つか", "w:使う", ["use"], "A person 亻 beside an official 吏 with orders to carry out: someone being put to use."),
    kanji("立", "た", "w:立つ", ["stand"], "A person seen from the front, both feet flat on the ground: standing."),
    kanji("言", "い", "w:言う", ["say", "word"], "A mouth 口 with the words rising out of it: saying. It is the left side of 話 and 読."),
    kanji("右", "みぎ", "w:右", ["right"], "A hand 𠂇 and a mouth 口: the hand most people eat with, the right."),
    kanji("左", "ひだり", "w:左", ["left"], "The same hand 𠂇, now holding a tool 工: the left hand keeps the work steady."),
    gram("te-tte", "使う → 使って・待つ → 待って・帰る → 帰って", "the て-form of verbs in う, つ and る", {
      note: "In group 1 the last sound decides. う, つ and る all become って: 使って, 待って, 帰って. Group 2 る simply drops: 食べて.",
      says: [also(s("ちょっと{待|ま}ってください。", "ちょっとまってください", "Please wait a moment."), ["すこしまってください", "ちょっとまっていてください"]),
        also(s("もう{一度|いちど}{言|い}ってください。", "もういちどいってください", "Please say that once more."), ["もういっかいいってください", "それをもういちどいってください"]),
        also(s("どうぞ、{座|すわ}ってください。", "どうぞすわってください", "Please, do sit down."), ["すわってください", "どうぞおすわりください"]),
        s("{立|た}ってください。", "たってください", "Please stand up."),
        also(s("このペンを{使|つか}ってください。", "このぺんをつかってください", "Please use this pen."), ["どうぞこのぺんをつかってください"])],
      conj: [form(TSUKAU, "te", "use", "{使|つか}う"), form(MOTSU, "te", "hold", "{持|も}つ"), form(SUWARU, "te", "sit down", "{座|すわ}る"), form(MAGARU, "te", "turn", "{曲|ま}がる"),
        form(KAERU, "te", "go home", "{帰|かえ}る"), form(TATSU, "tekudasai", "please stand up", "{立|た}つ"), form(SUWARU, "tekudasai", "please sit down", "{座|すわ}る"), form(MOTSU, "tekudasai", "please hold this", "{持|も}つ")],
      builds: [build("Please use this pen.", ["この", "ペンを", "{使|つか}ってください"], { lastWhy: "The verb and its ください come last.", before: [["a", "b", "この goes straight before its noun."]] }),
        build("Please say it once more, slowly.", ["もう{一度|いちど}", "ゆっくり", "{言|い}ってください"], { lastWhy: "The verb and its ください come last." })]
    }),
    gram("te-nde", "飲む → 飲んで・遊ぶ → 遊んで", "the て-form of verbs in む and ぶ", {
      note: "む and ぶ become んで, with a voiced で: 飲んで, 遊んで. ぬ joins them, but only one common verb ends in it, 死ぬ, to die.",
      says: [also(s("この{本|ほん}を{読|よ}んでください。", "このほんをよんでください", "Please read this book."), ["どうぞこのほんをよんでください"]),
        s("{水|みず}を{飲|の}んでください。", "みずをのんでください", "Please drink some water."),
        also(s("つぎを{読|よ}んでください。", "つぎをよんでください", "Please read the next one."), ["つぎのをよんでください"]),
        s("{公園|こうえん}で{遊|あそ}んでください。", "こうえんであそんでください", "Please play in the park.")],
      conj: [form(YOMU, "te", "read", "{読|よ}む"), form(NOMU, "te", "drink", "{飲|の}む"), form(ASOBU, "te", "play", "{遊|あそ}ぶ"),
        form(YOMU, "tekudasai", "please read it", "{読|よ}む"), form(NOMU, "tekudasai", "please drink it", "{飲|の}む"), form(ASOBU, "tekudasai", "please play", "{遊|あそ}ぶ")],
      builds: [build("Please play in the park.", ["{公園|こうえん}で", "{遊|あそ}んで", "ください"], { lastWhy: "ください closes the request.", before: [["a", "b", "The place comes before the verb."]] }),
        build("Please read this book.", ["この", "{本|ほん}を", "{読|よ}んでください"], { lastWhy: "The verb and its ください come last.", before: [["a", "b", "この goes straight before its noun."]] })]
    }),
    gram("te-ite", "書く → 書いて・急ぐ → 急いで・話す → 話して", "the て-form of verbs in く, ぐ and す", {
      note: "く → いて, ぐ → いで: ぐ keeps its voice in で. す → して. One exception: 行く → 行って.",
      says: [s("{急|いそ}いでください。", "いそいでください", "Please hurry."),
        also(s("しゅくだいを{出|だ}してください。", "しゅくだいをだしてください", "Please hand in your homework."), ["しゅくだいはだしてください"]),
        also(s("この{歌|うた}を{聞|き}いてください。", "このうたをきいてください", "Please listen to this song."), ["どうぞこのうたをきいてください"]),
        also(s("{先生|せんせい}と{話|はな}してください。", "せんせいとはなしてください", "Please talk to the teacher."), ["せんせいにはなしてください"]),
        also(s("{駅|えき}までまっすぐ{行|い}ってください。", "えきまでまっすぐいってください", "Please go straight on to the station."), ["まっすぐえきまでいってください", "まっすぐえきにいってください", "えきにまっすぐいってください", "えきへまっすぐいってください", "まっすぐえきへいってください"])],
      conj: [form(KAKU, "te", "write", "{書|か}く"), form(ISOGU, "te", "hurry", "{急|いそ}ぐ"), form(HANASU, "te", "talk", "{話|はな}す"), form(IKU, "te", "go", "{行|い}く"),
        form(ARUKU, "te", "walk", "{歩|ある}く"), form(DASU, "tekudasai", "please hand it in", "{出|だ}す"), form(KIKU, "tekudasai", "please listen", "{聞|き}く"), form(IKU, "tekudasai", "please go", "{行|い}く")],
      builds: [build("Please go straight on to the station.", ["{駅|えき}まで", "まっすぐ", "{行|い}ってください"], { lastWhy: "The verb and its ください come last." }),
        build("Please listen to this song.", ["この", "{歌|うた}を", "{聞|き}いてください"], { lastWhy: "The verb and its ください come last.", before: [["a", "b", "この goes straight before its noun."]] })]
    }),
    gram("ni-saki", "〜に曲がる・〜に書く・〜に座る", "right, here, on a chair: where it ends up", {
      note: "に marks where a movement ends: the way you turn, the line you write on, the chair you sit on. The corner you turn at takes を.",
      says: [also(s("ここに{名前|なまえ}を{書|か}いてください。", "ここになまえをかいてください", "Please write your name here."), ["なまえをここにかいてください", "ここにおなまえをかいてください", "おなまえをここにかいてください"]),
        also(s("つぎを{右|みぎ}に{曲|ま}がってください。", "つぎをみぎにまがってください", "Please take the next right."), ["つぎをみぎへまがってください", "つぎのかどをみぎにまがってください", "つぎのかどをみぎへまがってください"]),
        also(s("{駅|えき}の{前|まえ}を{左|ひだり}に{曲|ま}がってください。", "えきのまえをひだりにまがってください", "Please turn left in front of the station."), ["えきのまえでひだりにまがってください", "えきのまえをひだりへまがってください", "えきのまえでひだりへまがってください"]),
        also(s("そのいすに{座|すわ}ってください。", "そのいすにすわってください", "Please sit on that chair (near you)."), ["どうぞそのいすにすわってください"]),
        also(s("{右|みぎ}に{病院|びょういん}があります。", "みぎにびょういんがあります", "There's a hospital on the right."), ["みぎにはびょういんがあります", "びょういんがみぎにあります", "みぎがわにびょういんがあります", "びょういんがみぎがわにあります", "みぎのほうにびょういんがあります", "びょういんがみぎのほうにあります"])],
      particles: [
        { before: "つぎを{右|みぎ}", after: "{曲|ま}がってください。", en: "Please take the next right.", target: "に", options: ["に", "へ", "を", "で"],
          accept: { "へ": "Just as right: へ gives the direction. In conversation に is the more common." },
          wrong: { "を": "The corner you turn at takes を, and つぎ already has it. The way you turn takes に.", "で": "で marks where you do something, or what you do it with. Right is the way you end up facing, so に." } },
        { before: "ここ", after: "{名前|なまえ}を{書|か}いてください。", en: "Please write your name here (on this line).", target: "に", options: ["に", "で", "を", "が"],
          wrong: { "で": "ここで is where you stay while you write. The line your name ends up on takes に.", "を": "を marks what you write, and 名前 already has it.", "が": "が would ask “here” to do the writing." } }],
      builds: [build("Please take the next right.", ["つぎを", "{右|みぎ}に", "{曲|ま}がってください"], { lastWhy: "The verb and its ください come last.", before: [["a", "b", "First the corner, then the way you turn there."]] }),
        build("Please write your name here.", ["ここに", "{名前|なまえ}を", "{書|か}いてください"], { lastWhy: "The verb and its ください come last." })]
    })
  ];

  /* ================= 6.3 And then ================= */
  var ABIRU = g2("あびる", "あびる"), KIRU_WEAR = g2("着る", "きる"), DERU = g2("出る", "でる"), KAKERU = g2("かける", "かける"), ORIRU = g2("おりる", "おりる"),
    ARAU = g1("洗う", "あらう"), NORU = g1("乗る", "のる");
  var L63 = [
    word("手", "て", ["hand", "hands"], { ruby: "{手|て}" }),
    word("顔", "かお", ["face"], { ruby: "{顔|かお}" }),
    word("洗う", "あらう", ["wash"], { ruby: "{洗|あら}う", note: G1 }),
    word("シャワー", "しゃわー", ["shower"]),
    word("あびる", "あびる", ["take a shower", "have a shower", "shower"], { note: "with シャワーを · " + G2 }),
    word("着る", "きる", ["put on", "wear"], { ruby: "{着|き}る", say: "{着|き}る", note: "clothes that go over the shoulders · " + G2 }),
    word("出る", "でる", ["leave", "go out", "come out", "get out"], { ruby: "{出|で}る", note: G2 }),
    word("乗る", "のる", ["get on", "ride", "take", "board", "get in"], { ruby: "{乗|の}る", note: "a bus, a train, a bike, a car · " + G1 }),
    word("おりる", "おりる", ["get off", "get out of", "go down"], { note: G2 + "; often written 降りる" }),
    word("かける", "かける", ["make a phone call", "make a call", "call", "phone", "put on glasses", "put on"], { forms: [{ w: "かける", r: "かける" }, { w: "電話をかける", r: "でんわをかける" }, { w: "でんわをかける", r: "でんわをかける" }, { w: "電話する", r: "でんわする" }, { w: "でんわする", r: "でんわする" }], note: "for calls and for glasses: でんわをかける, めがねをかける · " + G2 }),
    word("それから", "それから", ["after that", "and then", "then", "and also"]),
    word("オムライス", "おむらいす", ["omurice", "omelette rice", "rice omelette", "omelette over rice"], { note: "fried rice under a thin omelette" }),
    kanji("着", "き", "w:着る", ["wear", "put on", "arrive"], "A sheep 羊 over an eye 目: a woolly jumper going on over your eyes."),
    kanji("乗", "の", "w:乗る", ["ride", "get on"], "A person who has climbed to the very top of a tree 木: up on it, riding."),
    kanji("洗", "あら", "w:洗う", ["wash"], "Water 氵 beside 先, “first”: wash first."),
    gram("te-list", "〜て、〜て、〜ます", "do this, do that, and …", {
      note: "て joins actions in the order they happen. Only the last verb shows the time and the politeness: 起きて、食べました is all in the past.",
      says: [me(s("{七時|しちじ}に{起|お}きて、シャワーをあびます。", "しちじにおきてしゃわーをあびます", "I get up at seven and take a shower.")),
        me(s("{家|いえ}に{帰|かえ}って、しゅくだいをします。", "いえにかえってしゅくだいをします", "I go home and do my homework."), ["うちにかえってしゅくだいをします", "いえへかえってしゅくだいをします", "うちへかえってしゅくだいをします", "かえってしゅくだいをします"]),
        me(s("{朝|あさ}ごはんを{食|た}べて、コーヒーを{飲|の}んで、{家|いえ}を{出|で}ます。", "あさごはんをたべてこーひーをのんでいえをでます", "I have breakfast, drink a coffee and leave the house."), ["あさごはんをたべてこーひーをのんでうちをでます"]),
        me(s("きのうはともだちに{会|あ}って、{映画|えいが}を{見|み}ました。", "きのうはともだちにあってえいがをみました", "Yesterday I met a friend and saw a film."), ["きのうともだちにあってえいがをみました", "きのうはともだちとあってえいがをみました", "きのうともだちとあってえいがをみました"]),
        s("{手|て}を{洗|あら}って、{座|すわ}ってください。", "てをあらってすわってください", "Please wash your hands and sit down.")],
      conj: [form(ARAU, "te", "wash", "{洗|あら}う"), form(ABIRU, "te", "take a shower"), form(KIRU_WEAR, "te", "put it on", "{着|き}る"), form(DERU, "te", "go out", "{出|で}る"),
        form(NORU, "te", "get on", "{乗|の}る"), form(ORIRU, "te", "get off"), form(KAKERU, "te", "make a call"), form(OKIRU, "te", "get up", "{起|お}きる")],
      builds: [build("I get up at seven, take a shower and leave the house.", ["{七時|しちじ}に{起|お}きて、", "シャワーをあびて、", "{家|いえ}を{出|で}ます"], { lastWhy: "The last action carries ます, so it closes the sentence.", before: [["a", "b", "The actions are said in the order they happen: up first, then the shower."]] }),
        build("I go home and do my homework.", ["{家|いえ}に{帰|かえ}って、", "しゅくだいを", "します"], { lastWhy: "The verb, します, comes last.", before: [["a", "b", "The actions are said in the order they happen: home first, then homework."]] })]
    }),
    gram("te-kara", "〜てから", "after doing …", {
      note: "The first thing is finished, and only then the second. から is the “from” of 九時から. て never shows the past; the last verb does: 食べてから、行きました.",
      says: [me(s("{手|て}を{洗|あら}ってから、{食|た}べます。", "てをあらってからたべます", "I'll eat after I've washed my hands."), ["てをあらったあとでたべます"]),
        me(s("しゅくだいをしてから、テレビを{見|み}ました。", "しゅくだいをしてからてれびをみました", "I watched TV after doing my homework."), ["てれびはしゅくだいをしてからみました", "しゅくだいをしたあとでてれびをみました", "しゅくだいをやってからてれびをみました"]),
        also(s("{電話|でんわ}をかけてから、{来|き}てください。", "でんわをかけてからきてください", "Please come after you've phoned."), ["でんわしてからきてください", "でんわをしてからきてください", "でんわをかけたあとできてください"]),
        also(s("シャワーをあびてから、{寝|ね}ますか。", "しゃわーをあびてからねますか", "Do you go to bed after taking a shower?"), ["しゃわーをあびたあとでねますか"]),
        me(s("{毎朝|まいあさ}コーヒーを{飲|の}んでから、{会社|かいしゃ}に{行|い}きます。", "まいあさこーひーをのんでからかいしゃにいきます", "Every morning I go to the office after having a coffee."), ["まいあさこーひーをのんでからかいしゃへいきます", "こーひーをのんでからまいあさかいしゃにいきます"])],
      builds: [build("Please eat after you've washed your hands.", ["{手|て}を", "{洗|あら}ってから、", "{食|た}べてください"], { lastWhy: "What comes second, eating, is said last.", before: [["a", "b", "What you wash comes before 洗って."]] }),
        build("I watched TV after doing my homework.", ["しゅくだいを", "してから、", "テレビを", "{見|み}ました"], { lastWhy: "The verb, 見ました, comes last, and puts it all in the past.", before: [["a", "b", "What you do, しゅくだいを, comes before して."], ["b", "c", "First the homework is finished; the TV comes after から."]] })]
    }),
    gram("sorekara", "それから", "after that; and also", {
      note: "It opens a new sentence, after a finished ます or ください. In a list it adds one more thing: コーヒーと、それからケーキ.",
      says: [me(s("{顔|かお}を{洗|あら}います。それから、{朝|あさ}ごはんを{食|た}べます。", "かおをあらいますそれからあさごはんをたべます", "I wash my face. After that, I have breakfast.")),
        also(s("{駅|えき}まで{歩|ある}いてください。それから、バスに{乗|の}ってください。", "えきまであるいてくださいそれからばすにのってください", "Please walk to the station. After that, please get on a bus."), ["えきまであるいていってくださいそれからばすにのってください"]),
        me(s("{銀行|ぎんこう}に{行|い}きました。それから、スーパーで{魚|さかな}を{買|か}いました。", "ぎんこうにいきましたそれからすーぱーでさかなをかいました", "I went to the bank. After that, I bought some fish at the supermarket."), ["ぎんこうへいきましたそれからすーぱーでさかなをかいました", "ぎんこうにいきましたそれからさかなをすーぱーでかいました"]),
        also(s("コーヒーと、それからケーキをください。", "こーひーとそれからけーきをください", "A coffee, and also a cake, please."), ["こーひーそれからけーきをください", "こーひーをくださいそれからけーきもください", "こーひーをくださいそれからけーきをください", "こーひーとけーきをください"])],
      builds: [build("After that, please get on a bus.", ["それから、", "バスに", "{乗|の}ってください"], { lastWhy: "The verb and its ください come last.", before: [["a", "b", "それから opens the sentence."]] }),
        build("I wash my face. After that, I have breakfast.", ["{顔|かお}を{洗|あら}います。", "それから、", "{朝|あさ}ごはんを", "{食|た}べます"], { lastWhy: "The verb, 食べます, comes last.", before: [["a", "b", "それから comes after the first thing."], ["b", "c", "それから opens the second sentence."]] })]
    }),
    gram("noru-oriru", "〜に乗る・〜をおりる・〜を出る", "get on, get off, leave", {
      note: "You get on with に and off with を. を also marks a place you leave: 家を出ます. For how you travel, it is still で: バスで行きます.",
      says: [me(s("{駅|えき}でバスに{乗|の}ります。", "えきでばすにのります", "I get on the bus at the station."), ["ばすにえきでのります"]),
        me(s("つぎの{駅|えき}ででんしゃをおります。", "つぎのえきででんしゃをおります", "I'll get off the train at the next station."), ["つぎのえきでおります", "でんしゃをつぎのえきでおります", "つぎのえきででんしゃからおります"]),
        me(s("{八時|はちじ}に{家|いえ}を{出|で}ます。", "はちじにいえをでます", "I leave the house at eight."), ["はちじにうちをでます", "いえをはちじにでます", "うちをはちじにでます"]),
        also(s("バスをおりて、まっすぐ{行|い}ってください。", "ばすをおりてまっすぐいってください", "Please get off the bus and go straight on."), ["ばすからおりてまっすぐいってください"]),
        also(s("どこでおりますか。", "どこでおりますか", "Where do you get off?"), ["どのえきでおりますか"])],
      particles: [
        { before: "{駅|えき}でバス", after: "{乗|の}ります。", en: "I get on the bus at the station.", target: "に", options: ["に", "を", "で", "と"],
          wrong: { "を": "English takes a bus, but in Japanese you get ON to it, so に. を is for getting off.", "で": "バスで says how you travel: バスで行きます. The thing you climb on to takes に.", "と": "と would mean getting on together with the bus." } },
        { before: "つぎの{駅|えき}ででんしゃ", after: "おります。", en: "I'll get off the train at the next station.", target: "を", options: ["を", "から", "に", "が"],
          accept: { "から": "Also right: から, “from”, stresses coming down out of it. を is the usual choice for a train or a bus." },
          wrong: { "に": "に is for getting on: でんしゃに乗ります.", "が": "が would have the train doing the getting off." } },
        { before: "{八時|はちじ}に{家|いえ}", after: "{出|で}ます。", en: "I leave the house at eight.", target: "を", options: ["を", "に", "で", "と"],
          wrong: { "に": "に is where you arrive: 家に帰ります. The place you leave takes を.", "で": "で is where you do something. The place you leave takes を.", "と": "と would mean leaving together with the house." } }],
      builds: [build("I get on the bus at the station.", ["{駅|えき}で", "バスに", "{乗|の}ります"], { lastWhy: "The verb, 乗ります, comes last." }),
        build("I leave the house at eight.", ["{八時|はちじ}に", "{家|いえ}を", "{出|で}ます"], { lastWhy: "The verb, 出ます, comes last." })]
    })
  ];

  /* ================= 6.4 What are you doing? ================= */
  var WARAU = g1("笑う", "わらう"), HASHIRU = g1("走る", "はしる"), HATARAKU = g1("働く", "はたらく"), SUMU = g1("住む", "すむ"), SHIRU = g1("知る", "しる"),
    MATSU = g1("待つ", "まつ");
  var L64 = [
    word("笑う", "わらう", ["laugh", "smile"], { ruby: "{笑|わら}う", note: G1 }),
    word("走る", "はしる", ["run"], { ruby: "{走|はし}る", note: "the dictionary form · group 1 (godan), against appearances" }),
    word("働く", "はたらく", ["work"], { ruby: "{働|はたら}く", note: "at a job · " + G1 }),
    word("住む", "すむ", ["live", "live in", "reside"], { ruby: "{住|す}む", note: "have your home somewhere · " + G1 }),
    word("知る", "しる", ["know", "get to know", "find out", "learn"], { ruby: "{知|し}る", note: "“I know” is 知っています · the dictionary form · group 1 (godan), against appearances" }),
    word("ふる", "ふる", ["fall", "rain", "come down"], { note: "of rain and snow · " + G1 + "; often written 降る" }),
    word("電話する", "でんわする", ["phone", "call", "make a phone call", "make a call", "telephone"], { ruby: "{電話|でんわ}する", note: "the dictionary form · irregular, like する" }),
    word("ねむい", "ねむい", ["sleepy"], { note: "an い-adjective; often written 眠い" }),
    word("おなか", "おなか", ["stomach", "tummy", "belly"], { note: "often written お腹" }),
    word("すく", "すく", ["get empty", "become empty", "be empty"], { note: "おなかがすく, get hungry · " + G1 }),
    kanji("走", "はし", "w:走る", ["run"], "Earth 土 on top, and below it a foot kicking off: running."),
    kanji("住", "す", "w:住む", ["live", "reside"], "A person 亻 beside the master of the house 主: living there."),
    kanji("知", "し", "w:知る", ["know"], "An arrow 矢 and a mouth 口: an answer as quick as an arrow, from someone who knows."),
    gram("te-imasu", "〜ています", "am, is, are doing (now)", {
      note: "The て-form and います: in the middle of it at this moment. います changes as usual: 食べていません, 食べていました. In quick speech い drops: 食べてます.",
      says: [now(s("{今|いま}、{朝|あさ}ごはんを{食|た}べています。", "いまあさごはんをたべています", "I'm having breakfast now."), ["あさごはんをいまたべています", "いまはあさごはんをたべています"]),
        is(s("{何|なに}をしていますか。", "なにをしていますか", "What are you doing?"), ["いまなにをしていますか"]),
        is(s("あかりさんは{今|いま}{電話|でんわ}しています。", "あかりさんはいまでんわしています", "Akari is on the phone now."), ["あかりさんはいまでんわをしています", "いまあかりさんはでんわしています", "あかりさんはいまでんわではなしています", "あかりさんはいまでんわちゅうです"]),
        is(s("{雨|あめ}がふっています。", "あめがふっています", "It's raining."), ["いまあめがふっています"]),
        is(s("{子|こ}どもが{公園|こうえん}で{走|はし}っています。", "こどもがこうえんではしっています", "Some children are running in the park."), ["こうえんでこどもがはしっています", "こどもたちがこうえんではしっています", "こうえんでこどもたちがはしっています", "こどもがこうえんをはしっています", "こうえんをこどもがはしっています"]),
        is(s("{先生|せんせい}が{笑|わら}っています。", "せんせいがわらっています", "The teacher is laughing."), ["せんせいはわらっています"])],
      particles: [
        { before: "{雨|あめ}", after: "ふっています。", en: "It's raining.", target: "が", options: ["が", "を", "に", "で"],
          wrong: { "を": "を marks what a verb acts on. Nobody does this to the rain: the rain itself falls, so が.", "に": "に marks a time or a place; the rain is what falls, so が.", "で": "雨で would be “because of the rain”." } },
        { before: "{子|こ}どもが{公園|こうえん}", after: "{走|はし}っています。", en: "Some children are running in the park.", target: "で", options: ["で", "を", "に", "と"],
          accept: { "を": "Also right: を is the ground they cover, running through the park or round it. で is simply where they do it." },
          wrong: { "に": "に says where someone IS: 公園にいます. Running is something they do there, so で.", "と": "と would have the park running with them." } }],
      conj: [form(WARAU, "teimasu", "she is laughing", "{笑|わら}う"), form(HASHIRU, "teimasu", "he is running", "{走|はし}る"), form(NOMU, "teimasu", "I'm drinking it", "{飲|の}む"), form(KAKU, "teimasu", "I'm writing", "{書|か}く"),
        form(MATSU, "teimasu", "I'm waiting", "{待|ま}つ"), form(HANASU, "teimasu", "they are talking", "{話|はな}す"), form(TABERU, "teimasu", "I'm eating", "{食|た}べる"), form(SURU, "teimasu", "I'm doing it")],
      builds: [build("Akari is reading a book now.", ["あかりさんは", "{今|いま}", "{本|ほん}を", "{読|よ}んでいます"], { lastWhy: "The verb, 読んでいます, comes last.", before: [["a", "c", "The topic (あかりさんは) comes before what she reads."]] }),
        build("Some children are running in the park.", ["{子|こ}どもが", "{公園|こうえん}で", "{走|はし}っています"], { lastWhy: "The verb, 走っています, comes last." })]
    }),
    gram("mada-te", "まだ〜ています・まだ〜ていません", "still … / not … yet", {
      note: "まだ with ています is “still”; with ていません it is “not yet”. The full answer to もう食べましたか is いいえ、まだ食べていません, not 食べませんでした.",
      says: [is(s("ようたさんはまだ{寝|ね}ています。", "ようたさんはまだねています", "Yōta is still asleep."), ["まだようたさんはねています"]),
        is(s("{雨|あめ}はまだふっていますか。", "あめはまだふっていますか", "Is it still raining?"), ["まだあめがふっていますか", "まだあめはふっていますか", "あめがまだふっていますか", "まだふっていますか"]),
        now(s("まだバスを{待|ま}っています。", "まだばすをまっています", "I'm still waiting for the bus."), ["ばすをまだまっています"]),
        now(s("まだ{朝|あさ}ごはんを{食|た}べていません。", "まだあさごはんをたべていません", "I haven't had breakfast yet."), ["あさごはんをまだたべていません", "あさごはんはまだたべていません", "まだあさごはんはたべていません"]),
        now(s("しゅくだいはまだ{出|だ}していません。", "しゅくだいはまだだしていません", "I haven't handed in my homework yet."), ["まだしゅくだいをだしていません", "しゅくだいをまだだしていません", "まだしゅくだいはだしていません"])],
      builds: [build("I haven't had breakfast yet.", ["まだ", "{朝|あさ}ごはんを", "{食|た}べていません"], { lastWhy: "The verb, 食べていません, comes last." }),
        build("Yōta is still asleep.", ["ようたさんは", "まだ", "{寝|ね}ています"], { lastWhy: "The verb, 寝ています, comes last." })]
    }),
    gram("te-state", "住んでいます・働いています・知っています", "live, work, know: true for now", {
      note: "ています is also for what goes on being true: your home, your job, what you know. “I know” is 知っています; “I don't know” is the odd one: 知りません.",
      says: [now(s("{東京|とうきょう}に{住|す}んでいます。", "とうきょうにすんでいます", "I live in Tokyo.")),
        is(s("どこに{住|す}んでいますか。", "どこにすんでいますか", "Where do you live?"), ["どちらにすんでいますか", "いまどこにすんでいますか"]),
        is(s("{母|はは}は{銀行|ぎんこう}で{働|はたら}いています。", "はははぎんこうではたらいています", "My mother works at a bank."), ["わたしのはははぎんこうではたらいています"]),
        is(s("あの{人|ひと}を{知|し}っていますか。", "あのひとをしっていますか", "Do you know that person over there?"), ["あのひとはしっていますか"]),
        also(s("いいえ、{知|し}りません。", "いいえしりません", "No, I don't know them."), ["いいえわたしはしりません", "いいえあのひとはしりません", "いいえあのひとをしりません"])],
      particles: [
        { before: "{東京|とうきょう}", after: "{住|す}んでいます。", en: "I live in Tokyo.", target: "に", options: ["に", "で", "を", "が"],
          wrong: { "で": "で is where you do something, such as 働く. 住む is about where your home is, so に.", "を": "を marks what a verb acts on; Tokyo is where you live.", "が": "が would make Tokyo the one who lives somewhere." } },
        { before: "{母|はは}は{銀行|ぎんこう}", after: "{働|はたら}いています。", en: "My mother works at a bank.", target: "で", options: ["で", "に", "を", "が"],
          wrong: { "に": "に goes with 住む and います. Working is something she does there, so で.", "を": "を marks what a verb acts on; the bank is where she works.", "が": "が would have the bank doing the work." } }],
      conj: [form(SUMU, "teimasu", "I live there", "{住|す}む"), form(SHIRU, "teimasu", "I know it", "{知|し}る"), form(HATARAKU, "teimasu", "I work there", "{働|はたら}く"),
        form(SHIRU, "masen", "I don't know it", "{知|し}る"), form(SUMU, "te", "live", "{住|す}む"), form(HATARAKU, "te", "work", "{働|はたら}く")],
      builds: [build("My mother works at a bank.", ["{母|はは}は", "{銀行|ぎんこう}で", "{働|はたら}いています"], { lastWhy: "The verb, 働いています, comes last.", before: [["a", "b", "The topic (母は) comes first."]] }),
        build("Where do you live?", ["どこに", "{住|す}んで", "いますか"], { lastWhy: "います and its か close the question.", before: [["a", "b", "The place comes before the verb."]] })]
    }),
    gram("onaka", "おなかがすきました・ねむいです", "I'm hungry; I'm sleepy", {
      note: "Hunger is said of the stomach: it has emptied, おなかがすきました, or it is empty, おなかがすいています. Both are everyday. ねむい is an ordinary い-adjective.",
      says: [now(s("おなかがすきました。", "おなかがすきました", "I'm hungry."), ["おなかがすいています", "おなかすきました", "おなかすいています"]),
        is(s("おなかがすいていますか。", "おなかがすいていますか", "Are you hungry?"), ["おなかがすきましたか", "おなかはすいていますか", "おなかすいていますか", "おなかすきましたか"]),
        me(s("{今日|きょう}はとてもねむいです。", "きょうはとてもねむいです", "I'm very sleepy today."), ["きょうとてもねむいです"]),
        me(s("まだねむくないです。", "まだねむくないです", "I'm not sleepy yet."), ["まだねむくありません"])],
      particles: [
        { before: "おなか", after: "すきました。", en: "I'm hungry.", target: "が", options: ["が", "を", "に", "で"],
          wrong: { "を": "You don't empty it: it is the stomach that has become empty, so が.", "に": "に marks a time or a place; the stomach is what has become empty, so が.", "で": "で marks a place or a means; the stomach is what has become empty, so が." } }],
      builds: [build("I'm very sleepy today.", ["{今日|きょう}は", "とても", "ねむいです"], { lastWhy: "The adjective and です come last.", before: [["a", "b", "The topic (今日は) comes first."]] }),
        build("Are you hungry?", ["おなかが", "すいて", "いますか"], { lastWhy: "います and its か close the question.", before: [["a", "b", "The stomach comes before the verb."]] })]
    })
  ];

  /* ================= 6.5 May I? ================= */
  var HAIRU = g1("入る", "はいる"), SUU = g1("すう", "すう"), TOMERU = g2("止める", "とめる"), KARIRU = g2("借りる", "かりる"), KAESU = g1("返す", "かえす"), TORU = g1("とる", "とる");
  /* 〜てもいいですか as people also ask it: without も, or more formally */
  function ii(list) { return ["もいいですか", "いいですか", "もよろしいですか"].reduce(function (out, e) { return out.concat(list.map(function (x) { return x.replace("もいいですか", e); })); }, []); }
  /* the other ways to say “must not”: 〜てはだめです, and ては said ちゃ */
  function ban(list) {
    return list.reduce(function (out, x) {
      var short = x.replace(/ではいけません$/, "じゃいけません").replace(/てはいけません$/, "ちゃいけません");
      return out.concat([x, x.replace(/いけません$/, "だめです"), short, short.replace(/いけません$/, "だめです")]);
    }, []);
  }
  var L65 = [
    word("入る", "はいる", ["go in", "enter", "come in", "get in"], { ruby: "{入|はい}る", note: "the dictionary form · group 1 (godan), against appearances" }),
    word("止める", "とめる", ["stop", "park", "turn off"], { ruby: "{止|と}める", note: "make something stop; of a car or a bike, park · " + G2 }),
    word("借りる", "かりる", ["borrow", "rent"], { ruby: "{借|か}りる", note: G2 }),
    word("返す", "かえす", ["give back", "return", "pay back"], { ruby: "{返|かえ}す", note: G1 }),
    word("すう", "すう", ["smoke", "breathe in", "inhale"], { note: "smoke a cigarette, breathe in air · " + G1 + "; often written 吸う" }),
    word("たばこ", "たばこ", ["cigarette", "cigarettes", "tobacco"], { note: "also written タバコ" }),
    word("ペット", "ぺっと", ["pet"]),
    word("大丈夫", "だいじょうぶ", ["all right", "fine", "ok", "okay", "no problem"], { ruby: "{大丈夫|だいじょうぶ}", note: "a な-adjective" }),
    word("だめ", "だめ", ["not allowed", "no good", "not ok", "not okay", "no"], { note: "a な-adjective; direct, so take care with it" }),
    word("静かに", "しずかに", ["quietly"], { ruby: "{静|しず}かに", note: "how something is done, from しずか" }),
    kanji("止", "と", "w:止める", ["stop"], "A footprint, planted on the ground: stopped."),
    kanji("借", "か", "w:借りる", ["borrow"], "A person 亻 beside 昔, “long ago”: something borrowed so long ago that it is time to give it back."),
    gram("te-mo-ii", "〜てもいいですか", "may I …?", {
      note: "Word for word: “even if I do it, is it all right?”. In conversation も often drops: 入っていいですか. Start with すみません to someone you don't know.",
      says: [also(s("{入|はい}ってもいいですか。", "はいってもいいですか", "May I come in?"), ii(["はいってもいいですか"])),
        also(s("ここに{座|すわ}ってもいいですか。", "ここにすわってもいいですか", "May I sit here?"), ii(["ここにすわってもいいですか", "ここすわってもいいですか"])),
        also(s("しゃしんをとってもいいですか。", "しゃしんをとってもいいですか", "May I take a photo?"), ii(["しゃしんをとってもいいですか", "しゃしんとってもいいですか"])),
        also(s("すみません、トイレを{使|つか}ってもいいですか。", "すみませんといれをつかってもいいですか", "Excuse me, may I use the toilet?"), ii(["すみませんといれをつかってもいいですか", "すみませんといれをかりてもいいですか"])),
        also(s("このペンを{借|か}りてもいいですか。", "このぺんをかりてもいいですか", "May I borrow this pen?"), ii(["このぺんをかりてもいいですか", "このぺんをつかってもいいですか"]))],
      particles: [
        { before: "しゃしんをとって", after: "いいですか。", en: "May I take a photo?", target: "も", options: ["も", "は", "を", "が"],
          wrong: { "は": "ては is how a ban begins: とってはいけません. To ask whether you may, ても.", "を": "を marks what a verb acts on, and しゃしん already has it.", "が": "が can't follow the て-form here. “Even if I do” is ても." } },
        { before: "すみません、ここ", after: "{座|すわ}ってもいいですか。", en: "Excuse me, may I sit here?", target: "に", options: ["に", "で", "を", "が"],
          wrong: { "で": "The seat you end up on takes に. で is where you do something else, once you're sitting: ここで食べてもいいですか.", "を": "を marks what a verb acts on; the seat is where you end up, so に.", "が": "が would have the seat sitting down." } }],
      conj: [form(HAIRU, "temoii", "you may go in", "{入|はい}る"), form(SUWARU, "temoii", "you may sit down", "{座|すわ}る"), form(TSUKAU, "temoii", "you may use it", "{使|つか}う"), form(TORU, "temoii", "you may take a photo"),
        form(KARIRU, "temoii", "you may borrow it", "{借|か}りる"), form(KAERU, "temoii", "you may go home", "{帰|かえ}る"), form(NOMU, "temoii", "you may drink it", "{飲|の}む"), form(TABERU, "temoii", "you may eat it", "{食|た}べる")],
      builds: [build("Excuse me, may I use the toilet?", ["すみません、", "トイレを", "{使|つか}っても", "いいですか"], { lastWhy: "いいですか asks the question, so it closes the sentence.", before: [["a", "b", "すみません comes first."], ["b", "c", "What you want to use comes before the verb."]] }),
        build("May I sit here?", ["ここに", "{座|すわ}っても", "いいですか"], { lastWhy: "いいですか asks the question, so it closes the sentence.", before: [["a", "b", "The place comes before the verb."]] })]
    }),
    gram("yes-no-may", "はい、どうぞ・すみません、ちょっと…", "answering “may I?”", {
      note: "Yes: はい、どうぞ, or はい、大丈夫です. No: say sorry, name the thing with は, and let ちょっと… do the rest. A bare だめです is for rules, children and cats.",
      says: [also(s("はい、どうぞ。", "はいどうぞ", "Yes, go ahead."), ["どうぞ"]),
        also(s("はい、{大丈夫|だいじょうぶ}です。", "はいだいじょうぶです", "Yes, that's fine."), ["はいだいじょうぶですよ", "はいいいです", "はいいいですよ"]),
        also(s("すみません、しゃしんはちょっと…。", "すみませんしゃしんはちょっと", "I'm sorry, photos are a bit difficult…"), ["ごめんなさいしゃしんはちょっと"]),
        also(s("いいえ、{今日|きょう}はだめです。", "いいえきょうはだめです", "No, not today. (it isn't allowed)"), ["いいえきょうはいけません"])],
      builds: [build("I'm sorry, photos are a bit difficult…", ["すみません、", "しゃしんは", "ちょっと…"], { lastWhy: "ちょっと… trails off, so it comes last.", before: [["a", "b", "The apology comes first and softens what follows."]] }),
        build("No, not today. (it isn't allowed)", ["いいえ、", "{今日|きょう}は", "だめです"], { lastWhy: "だめです closes the sentence.", before: [["a", "b", "いいえ comes first."]] })]
    }),
    gram("te-wa-ikemasen", "〜てはいけません", "must not …", {
      note: "は here is said わ. It is the voice of rules, teachers and parents. To a guest or a stranger use a request, 静かにしてください, or すみません、ちょっと….",
      says: [also(s("ここでたばこをすってはいけません。", "ここでたばこをすってはいけません", "You must not smoke here."), ban(["ここでたばこをすってはいけません", "ここではたばこをすってはいけません", "たばこをここですってはいけません"])),
        also(s("この{部屋|へや}に{入|はい}ってはいけません。", "このへやにはいってはいけません", "You must not go into this room."), ban(["このへやにはいってはいけません", "このへやにははいってはいけません"])),
        also(s("{店|みせ}の{前|まえ}に{車|くるま}を{止|と}めてはいけません。", "みせのまえにくるまをとめてはいけません", "You must not park your car in front of the shop."), ban(["みせのまえにくるまをとめてはいけません", "くるまをみせのまえにとめてはいけません"])),
        also(s("ここで{電話|でんわ}してはいけません。", "ここででんわしてはいけません", "You must not phone here."), ban(["ここででんわしてはいけません", "ここででんわをしてはいけません", "ここででんわをかけてはいけません", "ここではでんわしてはいけません", "ここではでんわをしてはいけません", "ここではでんわをかけてはいけません"])),
        also(s("{図書館|としょかん}では{静|しず}かにしてください。", "としょかんではしずかにしてください", "Please be quiet in the library."), ["としょかんでしずかにしてください", "としょかんのなかではしずかにしてください"])],
      particles: [
        { before: "ここでたばこをすって", after: "いけません。", en: "You must not smoke here.", target: "は", options: ["は", "も", "を", "が"],
          wrong: { "も": "ても begins a permission: すってもいいです. A ban takes ては.", "を": "を marks what a verb acts on, and たばこ already has it.", "が": "が can't follow the て-form here. A ban takes ては." } },
        { before: "この{部屋|へや}", after: "{入|はい}ってはいけません。", en: "You must not go into this room.", target: "に", options: ["に", "を", "で", "が"],
          wrong: { "を": "English enters a room, but in Japanese you go IN TO it, so に. を is for the place you leave: 部屋を出ます.", "で": "で is where you do something. The place you end up in takes に.", "が": "が would forbid the room itself to go in." } }],
      conj: [form(SUU, "te", "smoke"), form(HAIRU, "te", "go in", "{入|はい}る"), form(TOMERU, "te", "stop, park", "{止|と}める"), form(HASHIRU, "te", "run", "{走|はし}る"), form(KARIRU, "te", "borrow", "{借|か}りる"), form(KAESU, "te", "give back", "{返|かえ}す")],
      builds: [build("You must not go into this room.", ["この", "{部屋|へや}に", "{入|はい}っては", "いけません"], { lastWhy: "いけません, the ban, closes the sentence.", before: [["a", "b", "この goes straight before its noun."], ["b", "c", "The place comes before the verb."]] }),
        build("You must not smoke here.", ["ここで", "たばこを", "すっては", "いけません"], { lastWhy: "いけません, the ban, closes the sentence.", before: [["a", "c", "The place comes before the verb."], ["b", "c", "What you smoke comes before the verb."]] })]
    }),
    gram("kariru-kaesu", "〜に借ります・〜に返します", "borrow from, give back to", {
      note: "The person takes に both ways: ともだちに借ります, ともだちに返します. For borrowing, から is right too. A library or a shop you borrow from is a place: で.",
      says: [me(s("ともだちにまんがを{借|か}りました。", "ともだちにまんがをかりました", "I borrowed a manga from a friend."), ["ともだちからまんがをかりました", "まんがをともだちにかりました", "まんがをともだちからかりました"]),
        me(s("{図書館|としょかん}で{本|ほん}を{借|か}ります。", "としょかんでほんをかります", "I'll borrow some books from the library."), ["としょかんからほんをかります", "ほんをとしょかんでかります"]),
        also(s("あした{先生|せんせい}にその{本|ほん}を{返|かえ}してください。", "あしたせんせいにそのほんをかえしてください", "Please give that book (near you) back to the teacher tomorrow."), ways(["あした", "せんせいに", "そのほんを"], "かえしてください").concat(["そのほんはあしたせんせいにかえしてください"])),
        now(s("まだお{金|かね}を{返|かえ}していません。", "まだおかねをかえしていません", "I haven't paid the money back yet."), ["おかねをまだかえしていません", "おかねはまだかえしていません", "まだおかねはかえしていません"])],
      particles: [
        { before: "ともだち", after: "まんがを{借|か}りました。", en: "I borrowed a manga from a friend.", target: "に", options: ["に", "から", "を", "で"],
          accept: { "から": "Just as right: “from a friend”. に is the shorter, everyday choice." },
          wrong: { "を": "を marks what you borrow, and まんが already has it.", "で": "で is for a place: 図書館で借ります. A person takes に or から." } },
        { before: "{先生|せんせい}", after: "{本|ほん}を{返|かえ}してください。", en: "Please give the book back to the teacher.", target: "に", options: ["に", "から", "を", "で"],
          wrong: { "から": "から is where it comes from. The book is going TO the teacher, so に.", "を": "を marks what you give back, and 本 already has it.", "で": "で marks a place or a means. The person who gets it back takes に." } }],
      builds: [build("I borrowed a manga from a friend.", ["ともだちに", "まんがを", "{借|か}りました"], { lastWhy: "The verb, 借りました, comes last." }),
        build("I haven't paid the money back yet.", ["お{金|かね}は", "まだ", "{返|かえ}していません"], { lastWhy: "The verb, 返していません, comes last." })]
    })
  ];

  /* ================= 6.6 A simple recipe ================= */
  var KIRU_CUT = g1("切る", "きる"), MAZERU = g2("まぜる", "まぜる"), IRERU = g2("入れる", "いれる"), YAKU = g1("やく", "やく");
  var L66 = [
    word("切る", "きる", ["cut", "cut up", "slice", "chop"], { ruby: "{切|き}る", say: "{切|き}る", note: "the dictionary form · group 1 (godan), against appearances" }),
    word("まぜる", "まぜる", ["mix", "stir", "blend"], { note: G2 + "; often written 混ぜる" }),
    word("入れる", "いれる", ["put in", "add", "pour in", "insert"], { ruby: "{入|い}れる", note: "also make tea or coffee: コーヒーを入れる · " + G2 }),
    word("やく", "やく", ["fry", "bake", "grill", "roast", "toast"], { note: "cook with dry heat or a little oil · " + G1 + "; often written 焼く" }),
    word("しお", "しお", ["salt"], { note: "often written 塩" }),
    word("さとう", "さとう", ["sugar"], { note: "often written 砂糖" }),
    word("なべ", "なべ", ["saucepan", "pot", "pan"], { note: "often written 鍋" }),
    word("フライパン", "ふらいぱん", ["frying pan", "pan"]),
    word("野菜", "やさい", ["vegetables", "vegetable"], { ruby: "{野菜|やさい}" }),
    word("できる", "できる", ["be ready", "be done", "be finished", "can do", "be able to"], { note: G2 }),
    kanji("切", "き", "w:切る", ["cut"], "Seven 七 beside a sword 刀: cut into seven pieces."),
    kanji("野", "や", "w:野菜", ["field"], "A village 里 and what lies beyond it 予: open fields."),
    kanji("菜", "さい", "w:野菜", ["vegetable", "greens"], "Grass 艹 over a hand 爫 picking from a plant 木: greens."),
    gram("mazu", "まず・つぎに・さいごに", "first, next, last", {
      note: "Each opens its step. A recipe tells its steps in ます alone: 野菜を切ります. To guide a person, use てください. それから fits between つぎに and さいごに.",
      says: [also(s("まず、{手|て}を{洗|あら}ってください。", "まずてをあらってください", "First, please wash your hands."), ["まずはてをあらってください", "はじめにてをあらってください", "さいしょにてをあらってください"]),
        also(s("つぎに、たまごをまぜます。", "つぎにたまごをまぜます", "Next, you mix the eggs."), ["つぎはたまごをまぜます"]),
        also(s("さいごに、しおを{入|い}れます。", "さいごにしおをいれます", "Last, you add the salt."), ["しおをさいごにいれます", "しおはさいごにいれます"]),
        also(s("まず{野菜|やさい}を{切|き}って、つぎに{肉|にく}をやきます。", "まずやさいをきってつぎににくをやきます", "First you cut up the vegetables, and next you fry the meat."), ["まずやさいをきりますつぎににくをやきます", "はじめにやさいをきってつぎににくをやきます"])],
      particles: [{ before: "さいご", after: "、しおを{入|い}れます。", en: "Last, you add the salt.", target: "に", options: ["に", "を", "で", "が"],
        wrong: { "を": "を marks what you add, and しお already has it.", "で": "さいごで is not how you name the last step: さいごに, like つぎに.", "が": "が would have the end adding the salt." } }],
      builds: [build("First, please cut up the vegetables.", ["まず、", "{野菜|やさい}を", "{切|き}ってください"], { lastWhy: "The verb and its ください come last.", before: [["a", "b", "まず opens the step."]] }),
        build("Last, you add the salt.", ["さいごに、", "しおを", "{入|い}れます"], { lastWhy: "The verb, 入れます, comes last.", before: [["a", "b", "さいごに opens the step."]] })]
    }),
    gram("ireru", "〜に入れる・〜でやく", "into the pan; in the pan", {
      note: "Where a thing ends up takes に: なべに水を入れます. What you cook with takes で: フライパンでやきます. The same pan, two particles.",
      says: [also(s("なべに{水|みず}を{入|い}れてください。", "なべにみずをいれてください", "Please put some water in the saucepan."), ["みずをなべにいれてください", "なべのなかにみずをいれてください", "みずをなべのなかにいれてください"]),
        me(s("フライパンで{魚|さかな}をやきます。", "ふらいぱんでさかなをやきます", "I'll fry the fish in the frying pan."), ["さかなをふらいぱんでやきます", "さかなはふらいぱんでやきます"]),
        also(s("コーヒーにさとうを{入|い}れますか。", "こーひーにさとうをいれますか", "Do you put sugar in your coffee?"), ["さとうをこーひーにいれますか", "こーひーにさとうはいれますか", "こーひーにはさとうをいれますか"]),
        also(s("{野菜|やさい}と{肉|にく}をまぜてください。", "やさいとにくをまぜてください", "Please mix the vegetables and the meat."), ["にくとやさいをまぜてください"]),
        also(s("{野菜|やさい}を{小|ちい}さく{切|き}ってください。", "やさいをちいさくきってください", "Please cut the vegetables up small."), ["ちいさくやさいをきってください", "やさいはちいさくきってください"])],
      particles: [
        { before: "なべ", after: "{水|みず}を{入|い}れてください。", en: "Please put some water in the saucepan.", target: "に", options: ["に", "で", "を", "が"],
          wrong: { "で": "で is what you cook with: なべで作ります. The water ends up in the pan, so に.", "を": "を marks what you put in, and 水 already has it.", "が": "が would ask the pan to do it." } },
        { before: "フライパン", after: "{魚|さかな}をやきます。", en: "I'll fry the fish in the frying pan.", target: "で", options: ["で", "に", "を", "と"],
          wrong: { "に": "に goes with 入れます, for what ends up in the pan. What you fry with takes で.", "を": "を marks what you fry, and 魚 already has it.", "と": "と would mean frying it together with the pan." } }],
      conj: [form(KIRU_CUT, "te", "cut", "{切|き}る"), form(IRERU, "te", "put in", "{入|い}れる"), form(MAZERU, "te", "mix"), form(YAKU, "te", "fry"),
        form(KIRU_CUT, "tekudasai", "please cut it", "{切|き}る"), form(IRERU, "tekudasai", "please put it in", "{入|い}れる"), form(MAZERU, "tekudasai", "please mix it"), form(YAKU, "tekudasai", "please fry it")],
      builds: [build("Please put some water in the saucepan.", ["なべに", "{水|みず}を", "{入|い}れてください"], { lastWhy: "The verb and its ください come last." }),
        build("I'll fry the fish in the frying pan.", ["フライパンで", "{魚|さかな}を", "やきます"], { lastWhy: "The verb, やきます, comes last." })]
    }),
    gram("dekita", "できました", "it's ready, it's done", {
      note: "What is ready takes が: 朝ごはんができました. “Not yet” is まだできていません. できます is also “can do”: 料理ができます, I can cook.",
      says: [also(s("{朝|あさ}ごはんができましたよ。", "あさごはんができましたよ", "Breakfast is ready!"), ["あさごはんができました", "あさごはんできましたよ", "あさごはんできました"]),
        also(s("オムライスはもうできましたか。", "おむらいすはもうできましたか", "Is the omurice ready yet?"), ["もうおむらいすはできましたか", "もうおむらいすができましたか", "おむらいすはできましたか"]),
        is(s("いいえ、まだできていません。", "いいえまだできていません", "No, it isn't ready yet."), ["いいえまだです"]),
        also(s("ようたさんは{料理|りょうり}ができます。", "ようたさんはりょうりができます", "Yōta can cook."), ["ようたさんはりょうりできます"])],
      particles: [
        { before: "{朝|あさ}ごはん", after: "できましたよ。", en: "Breakfast is ready!", target: "が", options: ["が", "を", "に", "で"],
          wrong: { "を": "作る takes を: 朝ごはんを作りました, I made breakfast. With できる the breakfast itself is ready, so が.", "に": "に marks a time or a place; breakfast is what is ready, so が.", "で": "で marks a place or a means; breakfast is what is ready, so が." } }],
      builds: [build("Is the omurice ready yet?", ["オムライスは", "もう", "できましたか"], { lastWhy: "The verb and its か come last." }),
        build("No, it isn't ready yet.", ["いいえ、", "まだ", "できていません"], { lastWhy: "The verb, できていません, comes last.", before: [["a", "b", "いいえ comes first."]] })]
    }),
    gram("te-all", "〜て ＋ …", "one form, many uses", {
      note: "What follows て decides: nothing, and then; ください, please do; から, after; います, doing now; もいいですか, may I?; はいけません, you must not.",
      says: [now(s("{今|いま}、{野菜|やさい}を{切|き}っています。", "いまやさいをきっています", "I'm cutting up the vegetables now."), ["やさいをいまきっています"]),
        me(s("{野菜|やさい}を{切|き}ってから、{肉|にく}をやきます。", "やさいをきってからにくをやきます", "I'll fry the meat after cutting up the vegetables."), ["やさいをきったあとでにくをやきます"]),
        also(s("もう{食|た}べてもいいですか。", "もうたべてもいいですか", "May I eat now?"), ii(["もうたべてもいいですか", "いまたべてもいいですか", "たべてもいいですか"])),
        also(s("まだ{食|た}べてはいけません。", "まだたべてはいけません", "You mustn't eat yet."), ban(["まだたべてはいけません"])),
        also(s("ここに{来|き}て、{見|み}てください。", "ここにきてみてください", "Please come here and have a look."), ["こちらにきてみてください", "ここへきてみてください"])],
      conj: [form(KIRU_CUT, "teimasu", "I'm cutting it", "{切|き}る"), form(YAKU, "teimasu", "I'm frying it"), form(IKU, "te", "go", "{行|い}く"), form(KIRU_WEAR, "te", "put it on", "{着|き}る"),
        form(KURU, "tekudasai", "please come", "{来|く}る"), form(TABERU, "temoii", "you may eat it", "{食|た}べる"), form(TSUKAU, "temoii", "you may use it", "{使|つか}う"), form(ISOGU, "tekudasai", "please hurry", "{急|いそ}ぐ")],
      builds: [build("I'll fry the meat after cutting up the vegetables.", ["{野菜|やさい}を", "{切|き}ってから、", "{肉|にく}を", "やきます"], { lastWhy: "The verb, やきます, comes last.", before: [["a", "b", "What you cut comes before 切って."], ["b", "c", "First the cutting is finished; the meat comes after から."]] }),
        build("I'm cutting up the vegetables now.", ["{今|いま}、", "{野菜|やさい}を", "{切|き}っています"], { lastWhy: "The verb, 切っています, comes last." })]
    })
  ];

  /* ================= the unit ================= */
  var F6 = [
    lesson("6.1", "Please eat", "Make the て-form of group 2 verbs, する and 来る, and ask someone to do something with てください.",
      L61, ["w:開ける", "w:閉める", "w:見せる", "w:教える", "w:もう一度", "w:ゆっくり"]),
    lesson("6.2", "Please write it here", "Make the て-form of group 1 verbs, say where something goes with に, and give and follow directions.",
      L62, ["w:使う", "w:立つ", "w:座る", "w:言う", "w:右", "w:左"]),
    lesson("6.3", "And then", "Join actions in order with て, say what comes after what with てから and それから, and get on and off a bus.",
      L63, ["w:顔", "w:洗う", "w:着る", "w:出る", "w:乗る", "w:それから"]),
    lesson("6.4", "What are you doing?", "Say what is happening now, what is still going on and what hasn't happened yet, and where you live, all with ています.",
      L64, ["w:走る", "w:働く", "w:住む", "w:知る", "w:ねむい", "w:おなか"]),
    lesson("6.5", "May I?", "Ask whether you may do something, say yes or gently no, and understand a rule that says you must not.",
      L65, ["w:入る", "w:止める", "w:借りる", "w:返す", "w:大丈夫", "w:静かに"]),
    lesson("6.6", "A simple recipe", "Follow and give a recipe step by step with まず, つぎに and さいごに, say it is ready, and use the て-form in every way you know.",
      L66, ["w:切る", "w:入れる", "w:やく", "w:しお", "w:野菜", "w:できる"])
  ];
  J.addUnit("s1", { id: "F6", name: "The て-form", lessons: F6, checkpoint: "cp-F6",
    can: { R: "Read a request, a rule, a set of directions and a short recipe.", L: "Follow directions and instructions step by step, and catch what someone is doing now.",
      W: "Write a request, tell a day in order, and ask for permission.", S: "Ask someone to do something, ask if you may, and say what you are doing (when speaking is on)." } });
  J.addCheckpoint({ id: "cp-F6", unit: "F6", title: "The て-form checkpoint", skills: ["R", "W", "L"] });

  J.spine();
})();

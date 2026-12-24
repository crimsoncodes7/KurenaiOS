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
      says: [also(s("もう{一度|いちど}{見|み}せてください。", "もういちどみせてください", "Please show me once more."), ways(["もういちど", "わたしに"], "みせてください")),
        s("ゆっくり{食|た}べてください。", "ゆっくりたべてください", "Please eat slowly."),
        also(s("ドアをゆっくり{閉|し}めてください。", "どあをゆっくりしめてください", "Please close the door slowly."), ["ゆっくりどあをしめてください"]),
        also(s("もう{一度|いちど}、ゆっくり{教|おし}えてください。", "もういちどゆっくりおしえてください", "Please tell me once more, slowly."), ["ゆっくりもういちどおしえてください", "わたしにもういちどゆっくりおしえてください", "もういちどわたしにゆっくりおしえてください"])],
      builds: [build("Please show me the answer once more.", ["もう{一度|いちど}", "{答|こた}えを", "{見|み}せてください"], { lastWhy: "The verb and its ください come last." }),
        build("Please close the door slowly.", ["ドアを", "ゆっくり", "{閉|し}めてください"], { lastWhy: "The verb and its ください come last." })]
    })
  ];

  /* ================= the unit ================= */
  var F6 = [
    lesson("6.1", "Please eat", "Make the て-form of group 2 verbs, する and 来る, and ask someone to do something with てください.",
      L61, ["w:開ける", "w:閉める", "w:見せる", "w:教える", "w:もう一度", "w:ゆっくり"])
  ];
  J.addUnit("s1", { id: "F6", name: "The て-form", lessons: F6, checkpoint: "cp-F6",
    can: { R: "Read a request, a rule, a set of directions and a short recipe.", L: "Follow directions and instructions step by step, and catch what someone is doing now.",
      W: "Write a request, tell a day in order, and ask for permission.", S: "Ask someone to do something, ask if you may, and say what you are doing (when speaking is on)." } });
  J.addCheckpoint({ id: "cp-F6", unit: "F6", title: "The て-form checkpoint", skills: ["R", "W", "L"] });

  J.spine();
})();

/* Kurenai OS — data/content/ja-f6.js
   Stage 1, unit F6 (The て-form): six lessons, AUTHORED and original (docs/japanese-plan.md §4.2), on
   the same eight pages as F1 and F2 (KOS_JA.author.page). Speakers: akari, yota, makoto, narrator.
   The unit's thread: Yōta is learning to cook at the café, to thank Akari for all her help, and is
   very bad at keeping it from her; 6.6 is the meal. */
(function () {
  "use strict";
  var page = window.KOS_JA.author.page;
  var A = "akari", Y = "yota", M = "makoto", N = "narrator";
  function L(who, ja, en) { return { who: who, ja: ja, en: en }; }
  function F(who, ja, en, face, other) { var l = L(who, ja, en); l.face = face; if (other) l.other = other; return l; }
  function pt(f, en, eg, egEn) { return { pattern: { f: f, en: en, eg: eg, egEn: egEn } }; }

  /* ================= 6.1 ================= */
  page("6.1", {
    media: { scene: { title: "The answers", bg: "ja.bg.classroom", left: Y, right: A, alt: "The classroom after lessons, in low golden light.", lines: [
      F(Y, "あかりさん、しゅくだいの{答|こた}えを{教|おし}えてください！", "Akari, please tell me the answers to the homework!", "happy"),
      F(A, "{答|こた}えはちょっと…。{教科書|きょうかしょ}を{見|み}てください。", "Not the answers, I'm afraid… Please look in your textbook.", "troubled"),
      F(Y, "{教科書|きょうかしょ}は…{家|いえ}にあります。", "My textbook is… at home.", "troubled", { akari: "surprised" }),
      F(A, "じゃあ、わたしの{教科書|きょうかしょ}を{見|み}せます。", "Then I'll show you mine.", "happy"),
      F(Y, "ありがとうございます！…すみません、{質問|しつもん}があります。", "Thank you! …Sorry, I have a question.", "thinking"),
      L(A, "はい、どうぞ。", "Yes, go ahead."),
      F(Y, "おにぎりを{食|た}べますか。", "Would you like a rice ball?", "happy", { akari: "surprised" })
    ] } },
    hook: [{ p: "Yōta asks for the answers, and Akari sends him to the book: two requests, both in てください. Press the text box to move through the scene." }],
    core: [
      { p: "Every verb has a て-form. On its own it leaves the sentence open; what you add after it decides the meaning. This whole unit is things to add, and the first is ください, for “please do …”." },
      { p: "Today, the verbs whose て-form is easy to make. Group 1 comes in the next lesson." },
      { table: { head: ["Verb", "How", "Examples"], rows: [
        ["group 2", "take off る, add て", "{食|た}べる → {食|た}べて, {開|あ}ける → {開|あ}けて"],
        ["する", "して", "{勉強|べんきょう}する → {勉強|べんきょう}して"],
        ["{来|く}る", "{来|き}て, read きて", "{来|き}てください。"]] } },
      { p: "You know the sound already: it is what stands before ます. {食|た}べます, {食|た}べて; します, して; {来|き}ます, {来|き}て." },
      { p: "Add ください: まどを{開|あ}けてください — please open the window. What you open, close or show keeps its を. The person you show it to, or tell, takes に." },
      { p: "Compare the café: コーヒーをください asks for a thing, {見|み}せてください for an action." },
      { p: "もう{一度|いちど}, once more, and ゆっくり, slowly, go before the verb with no particle." }
    ],
    patterns: [
      pt("Ｘを　〜てください。", "Please do … to X.", "ドアを{閉|し}めてください。", "Please close the door."),
      pt("Ａに　Ｘを　〜てください。", "Please show, tell or teach A X.", "ようたさんに{答|こた}えを{見|み}せてください。", "Please show Yōta the answer."),
      pt("もう{一度|いちど}　〜てください。", "Please … once more.", "もう{一度|いちど}{教|おし}えてください。", "Please tell me again."),
      pt("ゆっくり　〜てください。", "Please … slowly, please take your time.", "どうぞ、ゆっくり{食|た}べてください。", "Here you are. Please take your time over it.")
    ],
    listen: "Listen for て just before ください: one light, short beat.",
    lines: [
      L(N, "{教科書|きょうかしょ}を{見|み}てください。", "Please look at your textbooks."),
      L(A, "ようたさん、{教科書|きょうかしょ}を{見|み}せてください。", "Yōta, please show me your textbook."),
      L(Y, "{教科書|きょうかしょ}ですか。…まんがもありますよ。", "My textbook? …I've got a manga too, you know."),
      L(A, "まんがはちょっと…。", "Not the manga, thank you…"),
      L(N, "{学生|がくせい}は{先生|せんせい}に{質問|しつもん}をします。", "The students ask the teacher questions."),
      L(Y, "すみません、もう{一度|いちど}{教|おし}えてください。", "Sorry, please tell me again."),
      L(M, "すみません、ドアを{閉|し}めてください。{外|そと}にコーヒーがいます。", "Sorry, please close the door. Coffee is outside."),
      L(M, "どうぞ、ゆっくり{食|た}べてください。", "Here you are. Please take your time over it."),
      L(A, "ここに{来|き}てください。きれいな{花|はな}がありますよ。", "Come over here, please. There are some beautiful flowers.")
    ],
    pitfalls: [
      ["る goes before て arrives", "{食|た}べてください, not {食|た}べるてください."],
      ["来て is きて", "The kanji stays and the reading is き, as in {来|き}ます. {来|く}る never becomes くて."],
      ["This rule is for group 2", "{飲|の}む, {書|か}く and {帰|かえ}る are group 1, and change their sound before て. That is the next lesson."],
      ["Two jobs for もう", "もう{食|た}べました: I've already eaten. もう{一度|いちど}: one more time."],
      ["For a book, usually 開く", "{開|あ}ける is for doors, windows, boxes and bags. For a book the usual verb is {開|ひら}く, with the same kanji: a teacher says {教科書|きょうかしょ}を{開|ひら}いてください."],
      ["Polite, but it expects a yes", "てください is fine for an instruction, or when you offer something. To ask a favour of a teacher or a stranger, soften it: start with すみません, or ask {見|み}せてくださいませんか, “would you show me?”."]
    ],
    culture: [
      ["教える is more than teaching", "Any fact you pass on is {教|おし}える. {電話番号|でんわばんごう}を{教|おし}えてください asks for a phone number, not for a lesson."],
      ["どうぞ、ごゆっくり", "Café and restaurant staff often say ごゆっくりどうぞ when they have set down your order: take your time. You don't need to answer; a small nod is plenty."]
    ],
    passage: { title: "The new menu", lines: [
      L(M, "いらっしゃいませ。どうぞ、{新|あたら}しいメニューを{見|み}てください。", "Welcome. Here you are: please have a look at the new menu."), L(Y, "ありがとうございます。…{魚|さかな}のケーキですか！？", "Thank you. …A cake with fish in it!?"),
      L(M, "それはねこのケーキです。{下|した}を{見|み}てください。", "That one is for the cat. Please look below it."), L(Y, "あ、りんごのケーキをください！", "Oh! The apple cake, please!"),
      L(M, "はい。すみません、まどを{閉|し}めてください。コーヒーが{来|き}ます。", "Certainly. Sorry, could you close the window? Coffee's coming."), L(Y, "…もう{来|き}ましたよ。", "…Coffee's already here."),
      L(M, "コーヒー、どうぞ。ゆっくり{食|た}べてください。", "Here you are, Coffee. Please eat slowly.")
    ], q: { q: "Who is the cake with fish for?", options: ["Yōta", "Makoto", "the cat", "Akari"], a: 2, why: "それはねこのケーキです — that one is the cat's. Yōta asks for the apple cake." } },
    shadow: [L(A, "まどを{開|あ}けてください。", "Please open the window."), L(Y, "もう{一度|いちど}{教|おし}えてください。", "Please tell me again."), L(M, "ゆっくり{食|た}べてください。", "Please eat slowly.")],
    go: "words, three kanji, two patterns and the て-form of group 2 · about 16 minutes"
  });

  /* ================= 6.2 ================= */
  page("6.2", {
    media: { panel: {
      img: "ja.panel.street.1", w: 1800, h: 1297,
      alt: "Manga panel at a T-junction in a quiet street: on the right, in the foreground and seen from behind, Akari points firmly to the right; on the left, Yōta strides off round the corner to the left, a shopping bag on his arm, waving back at her with a big smile.",
      bubbles: [
        { who: A, ja: "つぎを\n{右|みぎ}に{曲|ま}がって\nください！", en: "Take the next right!", x: 84, y: 18, rx: 11, ry: 16, tail: [76, 39], size: 2.5 },
        { who: Y, ja: "はい！\n{右|みぎ}ですね！", en: "OK! Right, yes?", x: 16, y: 16, rx: 9, ry: 14, tail: [26, 35], size: 2.6 }
      ] } },
    hook: [{ p: "Yōta wants the new supermarket, and Akari knows the way. {曲|ま}がる is a group 1 verb, and its て-form is {曲|ま}がって. The words are right. The feet are going left." }],
    core: [
      { p: "In group 1 the last sound of the dictionary form decides the て-form. There are four changes to learn, and one exception:" },
      { table: { head: ["Ends in", "て-form", "Examples"], rows: [
        ["う, つ, る", "って", "{使|つか}う → {使|つか}って, {待|ま}つ → {待|ま}って, {帰|かえ}る → {帰|かえ}って"],
        ["む, ぶ, ぬ", "んで", "{飲|の}む → {飲|の}んで, {遊|あそ}ぶ → {遊|あそ}んで"],
        ["く, ぐ", "いて, いで", "{書|か}く → {書|か}いて, {急|いそ}ぐ → {急|いそ}いで"],
        ["す", "して", "{話|はな}す → {話|はな}して"],
        ["{行|い}く", "{行|い}って", "the exception"]] } },
      { p: "With a る verb, settle the group first: {食|た}べる is group 2, so {食|た}べて; {座|すわ}る is group 1, so {座|すわ}って." },
      { p: "Then add ください as before: {急|いそ}いでください — please hurry." },
      { p: "To give directions, the corner takes を and the way you turn takes に: つぎを{右|みぎ}に{曲|ま}がってください. まっすぐ needs no particle." },
      { p: "に is also where something ends up: ここに{書|か}いて, write it here; いすに{座|すわ}って, sit on the chair." }
    ],
    patterns: [
      pt("ここに　〜てください。", "Please … here. に marks where it ends up.", "ここに{名前|なまえ}を{書|か}いてください。", "Please write your name here."),
      pt("つぎを　{右|みぎ}に　{曲|ま}がってください。", "Take the next right. With 左 in its place, the next left.", "つぎを{左|ひだり}に{曲|ま}がってください。", "Please take the next left."),
      pt("Ｐまで　まっすぐ　{行|い}ってください。", "Go straight on as far as P.", "{銀行|ぎんこう}までまっすぐ{行|い}ってください。", "Please go straight on as far as the bank."),
      pt("ちょっと　{待|ま}ってください。", "Please wait a moment.", "すみません、ちょっと{待|ま}ってください。", "Sorry, please wait a moment."),
      pt("もう{一度|いちど}　{言|い}ってください。", "Please say that again.", "もう{一度|いちど}、ゆっくり{言|い}ってください。", "Please say that again, slowly.")
    ],
    listen: "Listen for the short catch in って and the hum in んで: they are what is left of the verb's last sound.",
    lines: [
      L(Y, "すみません、{新|あたら}しいスーパーはどこですか。", "Excuse me, where's the new supermarket?"),
      L(A, "{駅|えき}までまっすぐ{行|い}って…ようたさん、{聞|き}いてください。", "Go straight on to the station… Yōta, please listen."),
      L(Y, "すみません、もう{一度|いちど}{言|い}ってください。", "Sorry, please say that again."),
      L(A, "{駅|えき}の{前|まえ}を{左|ひだり}に{曲|ま}がってください。…それは{右|みぎ}です。", "Turn left in front of the station. …No, that's your right."),
      L(A, "スーパーで{何|なに}を{買|か}いますか。", "What are you going to buy at the supermarket?"),
      L(Y, "え？たまごを…いいえ、{何|なに}も{買|か}いません！", "Eh? Some eggs… No, I'm not buying anything!"),
      L(N, "{立|た}ってください。…はい、{座|すわ}ってください。", "Please stand up. …Right, please sit down."),
      L(N, "しゅくだいを{出|だ}してください。", "Please hand in your homework."),
      L(Y, "{先生|せんせい}、ちょっと{待|ま}ってください！", "Sorry, please wait a moment!"),
      L(M, "このかばんを{持|も}ってください。{中|なか}にコーヒーがいますよ。", "Please hold this bag. Coffee is in it, mind.")
    ],
    pitfalls: [
      ["The ます sound doesn't help here", "{書|か}きます, but {書|か}いて; {飲|の}みます, but {飲|の}んで. In group 1 only the す verbs keep it: {話|はな}します, {話|はな}して."],
      ["行く is alone", "It ends in く, but it is {行|い}って, never {行|い}いて. {歩|ある}く and {聞|き}く follow the rule: {歩|ある}いて, {聞|き}いて."],
      ["いって is two verbs", "{行|い}ってください and {言|い}ってください sound the same. The rest of the sentence tells you: まっすぐ is about going, もう{一度|いちど} is nearly always about saying."],
      ["で is part of the word", "{飲|の}んで, {急|いそ}いで: this で is て with a voiced sound. It has nothing to do with the particle で."],
      ["ここに or ここで", "ここに{書|か}いてください: on this line. ここで{書|か}いてください: stay here while you write it."],
      ["持つ is to hold", "{持|も}ってください asks someone to hold or carry a thing. To ask if a shop has pens, it is still ありますか: ペンはありますか."]
    ],
    culture: [
      ["Finding the way", "Most streets in Japan have no name, so people give directions by what you can see: a station exit, a convenience store, a bank, the second corner. A map on the phone does the rest."],
      ["ちょっと待って", "Between friends and in the family the て-form is a request by itself: ちょっと{待|ま}って, {早|はや}く{来|き}て. With anyone else, keep the ください."]
    ],
    passage: { title: "Lost", lines: [
      L(Y, "もしもし、あかりさん。スーパーがありません！", "Hello, Akari? There's no supermarket!"), L(A, "{今|いま}、どこにいますか。", "Where are you now?"),
      L(Y, "{公園|こうえん}の{前|まえ}にいます。", "I'm in front of the park."), L(A, "じゃあ、まっすぐ{行|い}ってください。つぎを{左|ひだり}に{曲|ま}がってください。", "Then go straight on, please. Take the next left."),
      L(Y, "はい。…あ、{大|おお}きい{病院|びょういん}がありますよ。", "OK. …Oh, there's a big hospital."), L(A, "スーパーはその{病院|びょういん}のとなりです。", "The supermarket is next to that hospital."),
      L(Y, "ありました！…あ、{今日|きょう}は{休|やす}みです。", "Found it! …Oh. It's closed today.")
    ], q: { q: "Where is the supermarket?", options: ["in front of the park", "next to the hospital", "behind the station", "next to the bank"], a: 1, why: "スーパーはその{病院|びょういん}のとなりです — next to the hospital. The park is only where Yōta started from." } },
    shadow: [L(A, "つぎを{右|みぎ}に{曲|ま}がってください。", "Please take the next right."), L(Y, "もう{一度|いちど}{言|い}ってください。", "Please say that again."), L(M, "ちょっと{待|ま}ってください。", "Please wait a moment.")],
    go: "words, five kanji, directions and the て-form of group 1 · about 19 minutes"
  });

  /* ================= 6.3 ================= */
  page("6.3", {
    media: { scene: { title: "The first lesson", bg: "ja.bg.kitchen", left: Y, right: M, alt: "The café's small kitchen: a steel worktop with eggs in a bowl, a hob, pans on hooks, and a white cat sitting by the door.", lines: [
      F(Y, "すみません、{料理|りょうり}を{教|おし}えてください！", "Excuse me, please teach me to cook!", "happy", { makoto: "surprised" }),
      F(M, "いいですよ。{何|なに}を{作|つく}りますか。", "Of course. What are you going to make?", "happy"),
      F(Y, "オムライスです。あかりさんは…あ、いえ、わたしはオムライスが{好|す}きです！", "Omurice. Akari lov… no, I love omurice!", "surprised"),
      F(M, "…そうですか。じゃあ、{手|て}を{洗|あら}ってから、ここに{来|き}てください。", "…I see. Well then, wash your hands first and come over here.", "happy"),
      F(Y, "{手|て}を{洗|あら}って、{顔|かお}を{洗|あら}って、{来|き}ました！", "I've washed my hands, washed my face, and here I am!", "happy", { makoto: "surprised" }),
      F(M, "それから、コーヒーを{外|そと}に{出|だ}してください。", "Next, please put Coffee outside.", "thinking"),
      F(Y, "はい！…コーヒー、{出|で}てください。…{出|で}てください…。", "Right! …Coffee, out you go, please. …Please go out…", "troubled", { makoto: "happy" })
    ] } },
    hook: [{ p: "A new plan at the café, and it is a secret. て without ください joins one action to the next: {洗|あら}って、{洗|あら}って、{来|き}ました. Press the text box to move through the scene." }],
    core: [
      { p: "Take ください away and て leaves the sentence open for the next action: {七時|しちじ}に{起|お}きて、シャワーをあびて、{家|いえ}を{出|で}ます." },
      { p: "The actions come in the order you say them, and only the last verb shows the time. …{家|いえ}を{出|で}ました would put the whole morning in the past." },
      { table: { head: ["Say", "It means", "Example"], rows: [
        ["〜て、〜", "one thing, and then the next", "{起|お}きて、{食|た}べます。"],
        ["〜てから、〜", "finish this first, and only then the next", "{食|た}べてから、{行|い}きます。"],
        ["それから、〜", "a new sentence: after that", "{食|た}べます。それから、{行|い}きます。"]] } },
      { p: "Getting on takes に, getting off takes を: バスに{乗|の}って、つぎの{駅|えき}でおります. を is also for the place you leave: {家|いえ}を{出|で}ます." },
      { p: "て can also say how you do it: {歩|ある}いて{行|い}きます — I'll go on foot." },
      { p: "Of the new verbs, あびる, {着|き}る, {出|で}る, かける and おりる are group 2: {着|き}て, {出|で}て. {洗|あら}う and {乗|の}る are group 1: {洗|あら}って, {乗|の}って." }
    ],
    patterns: [
      pt("〜て、〜ます。", "I do … and then …", "{顔|かお}を{洗|あら}って、{朝|あさ}ごはんを{食|た}べます。", "I wash my face and have breakfast."),
      pt("〜てから、〜ます。", "I do … after …", "シャワーをあびてから、{寝|ね}ます。", "I go to bed after taking a shower."),
      pt("〜ます。それから、〜ます。", "I do … . After that, I …", "{図書館|としょかん}で{勉強|べんきょう}します。それから、{家|いえ}に{帰|かえ}ります。", "I'll study at the library. After that, I'll go home."),
      pt("Ｘに　{乗|の}ります。　Ｘを　おります。", "I get on X. I get off X.", "バスをおりて、でんしゃに{乗|の}ります。", "I get off the bus and get on a train."),
      pt("{歩|ある}いて　{行|い}きます。", "I go on foot.", "{公園|こうえん}まで{歩|ある}いて{行|い}きます。", "I'll walk to the park.")
    ],
    listen: "Listen for each て: it tells you more is coming. ます tells you the speaker has finished.",
    lines: [
      L(A, "{六時|ろくじ}に{起|お}きて、シャワーをあびて、{朝|あさ}ごはんを{作|つく}ります。", "I get up at six, take a shower and make breakfast."),
      L(Y, "わたしは{八時|はちじ}に{起|お}きて、{家|いえ}を{出|で}ます。", "I get up at eight and leave the house."),
      L(A, "…{顔|かお}を{洗|あら}ってください。", "…Please wash your face."),
      L(M, "いつもコーヒーを{飲|の}んでから、{店|みせ}を{開|あ}けます。", "I always have a coffee before I open the café."),
      L(N, "つぎの{駅|えき}ででんしゃをおりて、バスに{乗|の}ってください。", "Please get off the train at the next station and get on a bus."),
      L(A, "ようたさん、ゆうべは{何|なに}をしましたか。", "What did you do last night, Yōta?"),
      L(Y, "カフェに{行|い}きました。それから…{勉強|べんきょう}しました！", "I went to the café. After that… I studied!"),
      L(A, "カフェで{何|なに}を{勉強|べんきょう}しましたか。", "What did you study at the café?"),
      L(Y, "{手|て}を{洗|あら}って、たまごを…あ、いえ、{本|ほん}を{読|よ}みました！", "I washed my hands, and the eggs… no, I read a book!"),
      L(N, "{夏|なつ}は、ゆかたを{着|き}て、まつりに{行|い}きます。", "In summer people put on a yukata and go to a festival.")
    ],
    pitfalls: [
      ["One ます is enough", "{起|お}きます、{食|た}べます、{行|い}きます sounds like three separate sentences. Join them, and keep ます for the end: {起|お}きて、{食|た}べて、{行|い}きます."],
      ["Never 食べましたから for “after”", "{食|た}べてから、{行|い}きました is “I went after eating”. {食|た}べましたから means “because I ate”."],
      ["と joins things, て joins actions", "パンと{水|みず}, but パンを{食|た}べて、{水|みず}を{飲|の}みます. と can't stand between two verbs like this."],
      ["The bus takes に", "バスを{乗|の}ります follows the English. It is バスに{乗|の}ります and バスをおります."],
      ["着る is not for shoes", "{着|き}る is for what goes over your shoulders: a shirt, a coat, a yukata. Shoes and trousers go on with はく, and a hat with かぶる."],
      ["出る and 出す", "{出|で}る is going out yourself; {出|だ}す is putting something else out. The same kanji, read で and だ."]
    ],
    culture: [
      ["Wash, then soak", "At home many people take a bath in the evening. You wash and rinse beside the tub first and get in clean, because the whole household shares the hot water."],
      ["Off before on", "On a platform people wait at the marks on the ground, to the side of the doors. The passengers inside get off first: おりてから、{乗|の}ります."]
    ],
    passage: { title: "The egg shop", lines: [
      L(Y, "{安|やす}いたまごはどこにありますか。", "Where can I find cheap eggs?"), L(M, "{山|やま}の{近|ちか}くにいい{店|みせ}がありますよ。{駅|えき}からバスに{乗|の}ってください。", "There's a good shop near the mountain. Take a bus from the station."),
      L(Y, "はい。どこでおりますか。", "OK. Where do I get off?"), L(M, "{病院|びょういん}の{前|まえ}でおりて、{川|かわ}まで{歩|ある}いてください。", "Get off in front of the hospital, and walk to the river."),
      L(Y, "じゃあ、あした、{学校|がっこう}に{行|い}ってから、バスに{乗|の}ります。", "Then tomorrow I'll go to school and get the bus after that."), L(M, "あしたは{土曜日|どようび}ですよ。", "Tomorrow's Saturday, you know."),
      L(Y, "あ！…じゃあ、{朝|あさ}ごはんを{食|た}べてから、{行|い}きます！", "Oh! …Then I'll go after breakfast!")
    ], q: { q: "What is Yōta going to do before he gets on the bus?", options: ["go to school", "have breakfast", "walk to the river", "take a shower"], a: 1, why: "{朝|あさ}ごはんを{食|た}べてから、{行|い}きます — breakfast, then the bus. There is no school on Saturday, and the river comes after the bus." } },
    shadow: [L(Y, "{七時|しちじ}に{起|お}きて、シャワーをあびます。", "I get up at seven and take a shower."), L(A, "{手|て}を{洗|あら}ってから、{食|た}べます。", "I'll eat after I've washed my hands."), L(M, "{駅|えき}でバスに{乗|の}ります。", "I get on the bus at the station.")],
    go: "words, three kanji, three ways to say “and then”, and the bus · about 19 minutes"
  });

  /* ================= 6.4 ================= */
  page("6.4", {
    media: { panel: {
      img: "ja.panel.class.1", w: 1800, h: 1336,
      alt: "Manga panel in the classroom: on the right, Yōta sits bolt upright behind a textbook standing on its end, startled, with a cookery book open on the desk at a picture of a big omelette; on the left, Akari leans over from the next desk and looks straight at the pictures.",
      bubbles: [
        { who: Y, ja: "{今|いま}、\n{勉強|べんきょう}を\nしています！", en: "I'm studying at the moment!", x: 57, y: 18, rx: 11, ry: 15, tail: [68, 33], size: 2.6 },
        { who: A, ja: "…おなかが\nすいて\nいますか。", en: "…Are you hungry?", x: 14, y: 18, rx: 10, ry: 15, tail: [25, 37], size: 2.6 }
      ] } },
    hook: [{ p: "Yōta's secret has followed him to school, and Akari has only asked {何|なに}をしていますか, what are you doing? ています is what you are in the middle of. It is even true, in a way." }],
    core: [
      { p: "Put います after a て-form and you are in the middle of it. {食|た}べます: I eat, or I'm going to eat. {食|た}べています: I'm eating." },
      { p: "It has other uses, and they all come from the same idea, something that goes on:" },
      { table: { head: ["Use", "Example", "Means"], rows: [
        ["happening now", "{雨|あめ}がふっています。", "It's raining."],
        ["these days, as a habit", "{毎朝|まいあさ}{走|はし}っています。", "I run every morning."],
        ["a home, a job, what you know", "{東京|とうきょう}に{住|す}んでいます。", "I live in Tokyo."],
        ["still", "まだ{寝|ね}ています。", "He's still asleep."],
        ["not yet", "まだ{食|た}べていません。", "I haven't eaten yet."]] } },
      { p: "まだです was the short “not yet” in 4.5. This is the long one: まだ{食|た}べていません." },
      { p: "{知|し}る means “get to know”. Once you know, {知|し}っています. If you don't, {知|し}りません." },
      { p: "{走|はし}る and {知|し}る are two of the group 1 verbs in disguise from 4.1: {走|はし}って, {知|し}って." }
    ],
    patterns: [
      pt("〜ています。", "I'm doing … now.", "{今|いま}、{図書館|としょかん}で{本|ほん}を{読|よ}んでいます。", "I'm reading a book at the library now."),
      pt("{何|なに}を　していますか。", "What are you doing?", "{今|いま}{何|なに}をしていますか。", "What are you doing now?"),
      pt("Ｐに　{住|す}んでいます。", "I live in P.", "{山|やま}の{近|ちか}くに{住|す}んでいます。", "I live near the mountains."),
      pt("まだ　〜ていません。", "I haven't … yet.", "まだ{映画|えいが}を{見|み}ていません。", "I haven't seen the film yet."),
      pt("おなかが　すきました。", "I'm hungry.", "もうおなかがすきました。", "I'm hungry already.")
    ],
    listen: "Listen for the い of います. In quick speech it slips away: してます, {食|た}べてます.",
    lines: [
      L(A, "もしもし、ようたさん。{今|いま}{何|なに}をしていますか。", "Hello, Yōta. What are you doing just now?"),
      L(Y, "え？…{家|いえ}で{勉強|べんきょう}しています！", "Me? …I'm at home, studying!"),
      L(A, "…まことさんが{笑|わら}っていますね。", "…That's Makoto laughing, isn't it?"),
      L(Y, "あ、{今|いま}はカフェにいます。おなかがすきました！", "Oh, right now I'm at the café. I'm hungry!"),
      L(A, "まだ{雨|あめ}がふっていますか。", "Is it still raining?"),
      L(Y, "はい、まだふっています。", "Yes, it still is."),
      L(M, "{父|ちち}もこの{町|まち}に{住|す}んでいます。{今|いま}も{毎朝|まいあさ}{走|はし}っていますよ。", "My father lives in this town too. He still goes running every morning, you know."),
      L(N, "あの{人|ひと}を{知|し}っていますか。", "Do you know that person over there?"),
      L(A, "いいえ、{知|し}りません。", "No, I don't."),
      L(Y, "ゆうべは{二時|にじ}に{寝|ね}ました。とてもねむいです…。", "I went to bed at two last night. I'm very sleepy…")
    ],
    pitfalls: [
      ["Plans are not ています", "“I'm going to Tokyo tomorrow” is あした{東京|とうきょう}に{行|い}きます. {東京|とうきょう}に{行|い}っています says that someone has gone to Tokyo and is there now."],
      ["住んでいます, not 住みます", "{住|す}みます is about the future: I'm going to live there. Where you live now is {住|す}んでいます."],
      ["知りません for no", "はい、{知|し}っています, but いいえ、{知|し}りません. Said sharply, it can sound like “no idea, and I don't care”; すみません、ちょっとわかりません, “sorry, I'm not sure”, is kinder."],
      ["住む takes に, 働く takes で", "{東京|とうきょう}に{住|す}んでいます, but {東京|とうきょう}で{働|はたら}いています. The verb decides, not the place."],
      ["“Not yet” is not ませんでした", "もう{食|た}べましたか. — いいえ、まだ{食|た}べていません. {食|た}べませんでした closes the matter: I didn't, and I won't now."],
      ["Having it with you", "{持|も}っています is “I have it”: ペンを{持|も}っていますか, do you have a pen on you?"]
    ],
    culture: [
      ["Quiet on the train", "In trains people set their phones to silent and don't usually talk on them; announcements ask for it. If someone calls, a quick message will do: {今|いま}でんしゃに{乗|の}っています."],
      ["今何してる？", "The message friends send all day long: {今|いま}{何|なに}をしていますか, worn down to its casual form. Read it now; casual forms are for Stage 2."]
    ],
    passage: { title: "Where is Yōta?", lines: [
      L(M, "いらっしゃいませ。あ、あかりさん！まだ{雨|あめ}がふっていますか。", "Welcome. Oh, Akari! Is it still raining?"), L(A, "はい。ようたさんはいますか。", "Yes. Is Yōta here?"),
      L(M, "ようたさんは…{家|いえ}で{寝|ね}ています。", "Yōta is… at home, asleep."), L(A, "でも、ようたさんのかさがありますね。", "But his umbrella is here, isn't it?"),
      L(M, "あ、{外|そと}を{見|み}てください！コーヒーが{走|はし}っていますよ！", "Oh, look outside! Coffee is running!"), L(A, "コーヒーはここで{寝|ね}ています。", "Coffee is asleep right here."),
      L(M, "…{紅茶|こうちゃ}をどうぞ。", "…Here, have some tea.")
    ], q: { q: "What is Coffee really doing?", options: ["running outside", "sleeping in the café", "sleeping at Yōta's house", "waiting in the rain"], a: 1, why: "コーヒーはここで{寝|ね}ています — asleep, right there in the café. The running cat is Makoto's way of changing the subject." } },
    shadow: [L(A, "{何|なに}をしていますか。", "What are you doing?"), L(Y, "おなかがすきました。", "I'm hungry."), L(N, "{雨|あめ}がふっています。", "It's raining.")],
    go: "words, three kanji, ています in all its uses, and hunger · about 19 minutes"
  });

  /* ================= 6.5 ================= */
  page("6.5", {
    media: { scene: { title: "Behind the door", bg: "ja.bg.cafe", left: A, right: M, alt: "The café in the afternoon sun. Makoto is standing between Akari and the kitchen.", lines: [
      F(A, "すみません、ここに{座|すわ}ってもいいですか。", "Excuse me, may I sit here?", "happy"),
      F(M, "はい、どうぞ。", "Yes, please do.", "happy"),
      F(A, "…あ、ようたさんのかばんです。ようたさんはどこですか。", "…Oh, that's Yōta's bag. Where is he?", "thinking"),
      F(M, "え？ようたさんは…いませんよ。", "Hm? Yōta… isn't here.", "troubled"),
      F(A, "その{部屋|へや}に{入|はい}ってもいいですか。", "May I go into that room behind you?", "thinking"),
      F(M, "すみません、ここはちょっと…。", "I'm sorry, in here is a bit difficult…", "troubled"),
      F(A, "でも、コーヒーは{入|はい}りましたよ。", "But Coffee has just gone in, you know.", "surprised", { makoto: "surprised" }),
      F(M, "コーヒー！{入|はい}ってはいけません！", "Coffee! You're not allowed in there!", "surprised", { akari: "happy" })
    ] } },
    hook: [{ p: "Akari asks twice, politely, with てもいいですか. She gets one はい、どうぞ and one ちょっと…. The cat asks nobody. Press the text box to move through the scene." }],
    core: [
      { p: "To ask whether you may, take the て-form and add もいいですか: {入|はい}ってもいいですか — may I come in?" },
      { p: "The answers matter as much as the question:" },
      { table: { head: ["", "Say", "When"], rows: [
        ["yes", "はい、どうぞ。", "nearly always"],
        ["yes", "はい、{大丈夫|だいじょうぶ}です。", "it's no trouble"],
        ["no, gently", "すみません、しゃしんはちょっと…。", "to a customer, a guest, anyone you don't know well"],
        ["no, firmly", "だめです。", "for a rule, a small child or a cat"]] } },
      { p: "A rule that forbids turns も into は: {入|はい}ってはいけません — you must not go in. This は is said わ." },
      { p: "Often a request is enough. {静|しず}かにしてください, please be quiet, tells people the rule without the ban." },
      { p: "{借|か}りる is borrow, {返|かえ}す is give back. The person takes に for both, and から also works for borrowing." }
    ],
    patterns: [
      pt("〜ても　いいですか。", "May I …?", "まどを{開|あ}けてもいいですか。", "May I open the window?"),
      pt("はい、どうぞ。／　すみません、〜はちょっと…。", "Yes, go ahead. / I'm sorry, … is a bit difficult.", "すみません、{今日|きょう}はちょっと…。", "I'm sorry, today's a bit difficult…"),
      pt("〜ては　いけません。", "You must not …", "ここで{走|はし}ってはいけません。", "You must not run here."),
      pt("〜は　だめです。", "… is not allowed.", "この{部屋|へや}は、ペットはだめです。", "Pets are not allowed in this room."),
      pt("Ａに　Ｘを　{借|か}ります・{返|かえ}します。", "I borrow X from A. I give X back to A.", "あかりさんにペンを{返|かえ}しました。", "I gave Akari her pen back.")
    ],
    listen: "Listen for one small sound: ても opens the door, ては closes it.",
    lines: [
      L(Y, "すみません、{自転車|じてんしゃ}をここに{止|と}めてもいいですか。", "Excuse me, may I leave my bike here?"),
      L(M, "すみません、そこはちょっと…。{店|みせ}の{後|うし}ろに{止|と}めてください。", "I'm sorry, that spot's a bit difficult… Please leave it behind the shop."),
      L(N, "ここでたばこをすってはいけません。", "You must not smoke here."),
      L(A, "このいすを{使|つか}ってもいいですか。", "May I use this chair?"),
      L(M, "はい、どうぞ。…あ、コーヒーが{寝|ね}ていますね。", "Yes, go ahead. …Oh, Coffee is asleep on it."),
      L(A, "ようたさん、ペンを{借|か}りてもいいですか。", "Yōta, may I borrow a pen?"),
      L(Y, "はい、どうぞ。…あ、それはあかりさんのペンです。", "Yes, here you are. …Oh, that one's yours."),
      L(A, "{先週|せんしゅう}{借|か}りて、まだ{返|かえ}していませんね。", "You borrowed it last week, and you still haven't given it back."),
      L(M, "この{店|みせ}は、ペットも{大丈夫|だいじょうぶ}ですよ。", "Pets are fine in this café too, you know."),
      L(N, "{図書館|としょかん}の{中|なか}では、{静|しず}かに{話|はな}してください。", "Please talk quietly in the library.")
    ],
    pitfalls: [
      ["Answer with どうぞ", "はい、{入|はい}ってもいいです is grammatical, but it sounds as if you were in charge. はい、どうぞ is warmer, and right for anyone."],
      ["入る is group 1", "It looks like group 2, but it is {入|はい}って, {入|はい}ります. And you go in with に: {部屋|へや}に{入|はい}ります."],
      ["大丈夫です can be a no", "When you are offered something, {大丈夫|だいじょうぶ}です often means “I'm fine, thank you”: no. Watch the face and the hand."],
      ["借りる goes one way only", "It is borrow, never lend. Lend is {貸|か}す: ペンを{貸|か}してください, please lend me a pen."],
      ["帰る and 返す", "You go back home: {家|いえ}に{帰|かえ}ります. You give a book back: {本|ほん}を{返|かえ}します. かえって or かえして tells them apart."],
      ["Don't use てはいけません on people you serve", "It is for rules and for those in charge. From a waiter, or to a stranger on a train, it sounds like a telling-off."]
    ],
    culture: [
      ["Where people smoke", "Since 2020 the law has banned smoking inside offices and restaurants, except in separate smoking rooms. Some small, older bars and restaurants may still allow it, with a sign at the door, and many city streets don't. The sign to know is {禁煙|きんえん}, no smoking."],
      ["Ask before the photo", "Some shops, temples and museums don't allow photos. If you see no sign, ask: すみません、しゃしんをとってもいいですか."]
    ],
    passage: { title: "At the library", lines: [
      L(Y, "この{図書館|としょかん}で{本|ほん}を{借|か}りてもいいですか。", "May I borrow books from this library?"), L(A, "はい。でも、{来週|らいしゅう}{返|かえ}してください。", "Yes. But please bring them back next week."),
      L(Y, "ここでおにぎりを{食|た}べてもいいですか。", "May I eat a rice ball here?"), L(A, "いいえ、{食|た}べてはいけません。{水|みず}は{大丈夫|だいじょうぶ}です。", "No, you mustn't eat. Water is fine."),
      L(Y, "じゃあ、{寝|ね}てもいいですか。", "Then may I sleep?"), L(A, "…{静|しず}かに{寝|ね}てください。ようたさん、それは{何|なん}の{本|ほん}ですか。", "…Please sleep quietly. Yōta, what is that book about?"),
      L(Y, "え？{料理|りょうり}の…あ、いえ、まんがです！", "Eh? It's a cookery… no, it's a manga!")
    ], q: { q: "What must Yōta not do in the library?", options: ["drink water", "borrow a book", "eat a rice ball", "sleep"], a: 2, why: "{食|た}べてはいけません — eating. Water is {大丈夫|だいじょうぶ}, and even sleeping is allowed, as long as it is quiet." } },
    shadow: [L(A, "{入|はい}ってもいいですか。", "May I come in?"), L(M, "はい、どうぞ。", "Yes, go ahead."), L(N, "ここでたばこをすってはいけません。", "You must not smoke here.")],
    go: "words, two kanji, asking, allowing and forbidding · about 18 minutes"
  });

  /* ================= 6.6 ================= */
  page("6.6", {
    media: { panel: {
      img: "ja.panel.cook.1", w: 1800, h: 1316,
      alt: "Manga panel at a café table: on the right, Yōta, in an apron and with a plaster on one hand, holds out both arms in triumph over a plate of omurice; on the left, Akari sits with the spoon still at her mouth, eyes wide, two identical jars in front of her; a white cat sits on the table between them.",
      bubbles: [
        { who: Y, ja: "できました！\n{食|た}べて\nください！", en: "It's ready! Please, eat!", x: 52, y: 18, rx: 11, ry: 16, tail: [64, 33], size: 2.6 },
        { who: A, ja: "…これは\nしおですか。\nさとうですか。", en: "…Is this salt? Or sugar?", x: 14, y: 19, rx: 11, ry: 17, tail: [22, 37], size: 2.5 }
      ] } },
    hook: [{ p: "So that was the secret: omurice, by Yōta, to thank Akari for all her help. Every step was a て-form. Two of the jars look exactly the same." }],
    core: [
      { p: "A recipe is a row of verbs with signposts. まず starts it, つぎに and それから carry it on, さいごに ends it:" },
      { table: { head: ["Step", "Say", "Means"], rows: [
        ["first", "まず、{野菜|やさい}を{小|ちい}さく{切|き}ります。", "First, cut the vegetables up small."],
        ["next", "つぎに、フライパンで{肉|にく}と{野菜|やさい}をやきます。", "Next, fry the meat and vegetables."],
        ["after that", "それから、ごはんを{入|い}れて、まぜます。", "After that, add the rice and mix it in."],
        ["last", "さいごに、しおを{入|い}れます。", "Last, add the salt."],
        ["done", "できました！", "It's ready!"]] } },
      { p: "What goes into the pan takes に, なべに{入|い}れます; what you cook with takes で, フライパンでやきます. {小|ちい}さく, “small”, says how you cut: {小|ちい}さい becomes {小|ちい}さく before a verb, just like {早|はや}く." },
      { p: "You have now met every use of て in this unit. Here they are around one plate:" },
      { table: { head: ["After て", "Example", "Means"], rows: [
        ["〜、", "{切|き}って、やきます。", "I cut it and fry it."],
        ["ください", "{食|た}べてください。", "Please eat."],
        ["から", "{切|き}ってから、やきます。", "I fry it after cutting it."],
        ["います", "やいています。", "I'm frying it."],
        ["もいいですか", "{食|た}べてもいいですか。", "May I eat it?"],
        ["はいけません", "まだ{食|た}べてはいけません。", "You mustn't eat it yet."]] } },
      { p: "And this is all of Stage 1, at the same table:" },
      { table: { head: ["Unit", "You can say", "Means"], rows: [
        ["F1", "オムライスをください。いくらですか。", "Omurice, please. How much is it?"],
        ["F2", "{昼|ひる}ごはんは{何時|なんじ}からですか。", "What time does lunch start?"],
        ["F3", "しおはどこにありますか。", "Where is the salt?"],
        ["F4", "いっしょに{食|た}べませんか。", "Would you like to eat with me?"],
        ["F5", "とてもおいしかったです。", "It was delicious."],
        ["F6", "もう{一度|いちど}{作|つく}ってください。", "Please make it again."]] } }
    ],
    patterns: [
      pt("まず、〜。つぎに、〜。さいごに、〜。", "First … . Next … . Last … .", "まず、{手|て}を{洗|あら}います。つぎに、{野菜|やさい}を{切|き}ります。", "First, wash your hands. Next, cut up the vegetables."),
      pt("Ｐに　Ｘを　{入|い}れます。", "Put X in P.", "なべに{肉|にく}と{野菜|やさい}を{入|い}れます。", "Put the meat and vegetables in the saucepan."),
      pt("Ｔで　Ｘを　やきます。", "Fry X in T, using T.", "フライパンでたまごをやきます。", "Fry the eggs in the frying pan."),
      pt("Ｘが　できました。", "X is ready.", "オムライスができました。", "The omurice is ready.")
    ],
    listen: "The whole stage is in these lines: numbers, places, invitations, the past, and every kind of て.",
    lines: [
      L(Y, "いらっしゃいませ！どうぞ、ここに{座|すわ}ってください。", "Welcome! Please, sit here."),
      L(A, "え！？これはようたさんの{料理|りょうり}ですか。", "What!? Is this your cooking?"),
      L(Y, "はい！{毎晩|まいばん}{勉強|べんきょう}してから、ここで{作|つく}りました。", "Yes! I cooked here every night, after studying."),
      L(M, "たまごを{百|ひゃっ}{個|こ}{使|つか}いましたよ。", "He used a hundred eggs, you know."),
      L(A, "{食|た}べてもいいですか。", "May I eat it?"),
      L(Y, "はい、どうぞ！", "Yes, go ahead!"),
      L(M, "あ、ちょっと{待|ま}ってください。それはしおじゃないです。さとうです。", "Oh, wait a moment, please. That isn't salt. It's sugar."),
      L(A, "…でも、とてもおいしいです。ようたさん、ありがとうございます。", "…It's very good, though. Thank you, Yōta."),
      L(Y, "もう{一度|いちど}{作|つく}ります！こんどは、しおを{入|い}れます！", "I'll make it again! With salt this time!"),
      L(M, "コーヒーはもう{食|た}べていますよ。{魚|さかな}ですが。", "Coffee has started already, by the way. On fish, though.")
    ],
    pitfalls: [
      ["切る or 着る", "Both are きる. {切|き}る, cut, is group 1: {切|き}って, {切|き}ります. {着|き}る, put on, is group 2: {着|き}て, {着|き}ます. きって is cutting; きて is getting dressed, or coming."],
      ["入る or 入れる", "{入|はい}る is going in yourself: {部屋|へや}に{入|はい}って. {入|い}れる is putting something in: なべに{入|い}れて. One kanji, two readings."],
      ["やく is not every kind of cooking", "It is for a pan, a grill or an oven: {肉|にく}, {魚|さかな}, パン, ケーキ. Boiling and deep-frying have verbs of their own, and so does frying small pieces while you stir them: a real recipe for omurice would say {肉|にく}と{野菜|やさい}をいためます. For cooking in general, say {作|つく}る."],
      ["できました, not しました", "Food that is ready is できました. しました only says that you did something."],
      ["まず is not いちばん", "まず is the first step. いちばん is the most, the best of all: いちばんおいしいです."]
    ],
    culture: [
      ["オムライス", "The name joins オムレツ, omelette, and ライス, rice. It was invented in Japan, and it is a favourite at home and in cafés, often with ketchup on top."],
      ["Salt or sugar", "On the packet, salt is {塩|しお} and sugar is {砂糖|さとう}. Both are white and are often sold in much the same bags, so these are kanji worth knowing early."],
      ["Where you are now", "This is the end of Stage 1. In Stage 2 you will meet the forms friends use with each other; the て-forms you have just learnt stay exactly as they are."]
    ],
    passage: { title: "Omurice, the second time", lines: [
      L(Y, "まず、{手|て}を{洗|あら}って、{野菜|やさい}を{小|ちい}さく{切|き}ります。", "First I wash my hands and cut the vegetables up small."), L(Y, "つぎに、フライパンで{肉|にく}と{野菜|やさい}をやいて、ごはんを{入|い}れて、まぜます。", "Next I fry the meat and vegetables in the frying pan, add the rice and mix it in."),
      L(M, "ようたさん、しおはもう{入|い}れましたか。", "Have you put the salt in yet, Yōta?"), L(Y, "はい！…あ、まだ{入|い}れていません。", "Yes! …Oh. No, not yet."),
      L(Y, "しおを{入|い}れてから、たまごを{三|みっ}つまぜて、やきます。", "I add the salt, then mix three eggs and fry them."), L(Y, "さいごに、ケチャップで{名前|なまえ}を{書|か}きます。できました！", "Last, I write a name in ketchup. It's ready!"),
      L(A, "「あかり」ですね。…もう{食|た}べてもいいですか。", "It says “Akari”. …May I eat now?"), L(Y, "はい。いっしょに{食|た}べましょう！", "Yes. Let's eat together!")
    ], q: { q: "What does Yōta do just before the eggs?", options: ["he washes his hands", "he adds the salt", "he writes a name", "he adds the rice"], a: 1, why: "しおを{入|い}れてから、たまごを{三|みっ}つまぜて… — the salt first, and only then the eggs. He had nearly forgotten it." } },
    shadow: [L(Y, "まず、{野菜|やさい}を{切|き}ります。", "First, I cut up the vegetables."), L(Y, "オムライスができました。", "The omurice is ready."), L(A, "もう{食|た}べてもいいですか。", "May I eat now?")],
    go: "words, three kanji, a recipe from first to last, and every use of て · about 20 minutes, and then the unit's checkpoint"
  });
})();

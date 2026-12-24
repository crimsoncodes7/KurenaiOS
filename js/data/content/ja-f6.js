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
      ["来て is きて", "The kanji stays and the reading is き, as in {来|き}ます. くて does not exist."],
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
      img: "ja.panel.street.1", w: 1800, h: 1344,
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
      pt("つぎを　{右|みぎ}に　{曲|ま}がってください。", "Take the next right. For the left, {左|ひだり}に.", "つぎを{左|ひだり}に{曲|ま}がってください。", "Please take the next left."),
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
})();

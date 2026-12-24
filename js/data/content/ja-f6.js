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
})();

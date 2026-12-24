/* Kurenai OS — data/content/ja-f4.js
   Stage 1, unit F4 (Doing things): six lessons, AUTHORED and original (docs/japanese-plan.md §4.2), on
   the same eight pages as F1 and F2 (KOS_JA.author.page). Speakers: akari, yota, makoto, narrator.
   The unit's thread: Yōta always means to study, and always does something else, until 4.6. */
(function () {
  "use strict";
  var page = window.KOS_JA.author.page;
  var A = "akari", Y = "yota", M = "makoto", N = "narrator";
  function L(who, ja, en) { return { who: who, ja: ja, en: en }; }
  function F(who, ja, en, face, other) { var l = L(who, ja, en); l.face = face; if (other) l.other = other; return l; }
  function pt(f, en, eg, egEn) { return { pattern: { f: f, en: en, eg: eg, egEn: egEn } }; }

  /* ================= 4.1 ================= */
  page("4.1", {
    media: { scene: { title: "A good book", bg: "ja.bg.classroom", left: Y, right: A, alt: "The classroom in warm light, with bags on a few of the desks.", lines: [
      L(A, "ようたさん、{昼休|ひるやす}みは{何|なに}をしますか。", "Yōta, what are you doing this lunch break?"),
      F(Y, "{本|ほん}を{読|よ}みます！", "I'm going to read a book!", "happy"),
      F(A, "いいですね。どんな{本|ほん}を{読|よ}みますか。", "That's nice. What kind of book are you going to read?", "happy"),
      F(Y, "まんがです！", "A manga!", "happy", { akari: "surprised" }),
      F(A, "…ごはんは{食|た}べますか。", "…And are you going to eat?", "troubled"),
      F(Y, "あ、{食|た}べます！", "Oh. Yes, I am!", "surprised", { akari: "happy" })
    ] } },
    hook: [{ p: "Your first verbs that DO something. Each one ends its sentence, in ます. Press the text box to move through the scene." }],
    core: [
      { p: "A dictionary lists every verb in one form, its dictionary form: {食|た}べる, {飲|の}む. Use it to look a verb up and to see its group. In your sentences, use the polite form, in ます." },
      { p: "Almost every verb belongs to one of two groups:" },
      { table: { head: ["Group", "From dictionary form to ます", "Examples"], rows: [
        ["1 (godan)", "the last sound moves from う to い: む → み, く → き", "{飲|の}む → {飲|の}みます, {書|か}く → {書|か}きます"],
        ["2 (ichidan)", "take off る", "{食|た}べる → {食|た}べます, {見|み}る → {見|み}ます"],
        ["irregular", "only two verbs: する, and one in 4.3", "する → します"]] } },
      { p: "To tell them apart, look at the end. Not る: group 1. る after an あ, う or お sound: group 1 too, apart from the irregular pair. る after an い or え sound: usually group 2." },
      { p: "What you eat, drink, read or watch takes を: ごはんを{食|た}べます." },
      { p: "ます covers habits and the future: テレビを{見|み}ます is “I watch TV” or “I'll watch TV”. The rest of the sentence tells you which." },
      { p: "You already know two: あります and います come from ある (group 1) and いる (group 2)." }
    ],
    patterns: [
      pt("Ｘを　{食|た}べます。", "I eat X. The verb comes last.", "ごはんを{食|た}べます。", "I eat rice."),
      pt("Ａは　Ｘを　{読|よ}みます。", "A reads X.", "あかりさんは{本|ほん}を{読|よ}みます。", "Akari reads books."),
      pt("{何|なに}を　しますか。", "What do you do? What are you going to do?", "あした{何|なに}をしますか。", "What are you doing tomorrow?"),
      pt("Ｘを　{飲|の}みますか。", "Do you drink X? Will you have X?", "お{茶|ちゃ}を{飲|の}みますか。", "Will you have some tea?")
    ],
    listen: "Listen to the sound just before ます: たべ, み, のみ, よみ, きき.",
    lines: [
      L(Y, "{何|なに}を{食|た}べますか。", "What will you eat?"),
      L(A, "{魚|さかな}を{食|た}べます。", "I'll have fish."),
      L(Y, "わたしは{肉|にく}を{食|た}べます！", "I'm going to have meat!"),
      L(M, "{何|なに}を{飲|の}みますか。", "What will you have to drink?"),
      L(A, "{水|みず}を{飲|の}みます。", "I'll have water."),
      L(N, "{学生|がくせい}は{名前|なまえ}を{書|か}きます。", "The students write their names."),
      L(Y, "{毎日|まいにち}おんがくを{聞|き}きます。", "I listen to music every day."),
      L(A, "テレビを{見|み}ますか。まんがを{読|よ}みますか。", "Will you watch TV? Or read manga?")
    ],
    pitfalls: [
      ["ます is not stuck on the end", "The dictionary form changes first: {飲|の}みます, not {飲|の}むます; {食|た}べます, not {食|た}べるます."],
      ["Group 1 verbs in disguise", "A few common verbs look like group 2 but are group 1. {帰|かえ}る, go home, is one you will meet in 4.3: {帰|かえ}ります, not {帰|かえ}ます. Others are {入|はい}る (enter), {走|はし}る (run), {知|し}る (get to know) and {切|き}る (cut)."],
      ["Not “I am eating”", "{食|た}べます is what you do, or are going to do. What you are in the middle of has its own form, which comes in unit F6."],
      ["Listening takes を", "English listens TO music. In Japanese the music is simply what you hear: おんがくを{聞|き}きます."],
      ["See and watch", "{見|み}る does the work of see, watch and look at. テレビを{見|み}ます, but also {花|はな}を{見|み}ます, I look at the flowers."]
    ],
    culture: [
      ["いただきます", "Before eating, people say いただきます, often with their hands together, and afterwards ごちそうさまでした. Both thank everyone, and everything, behind the meal."],
      ["Rice and meals", "ごはん is cooked rice, and also a meal of any kind. So a breakfast of bread is still {朝|あさ}ごはん, “morning rice”."]
    ],
    passage: { title: "At Makoto's café", lines: [
      L(M, "ようたさん、{今日|きょう}は{何|なに}を{飲|の}みますか。", "What will you have to drink today, Yōta?"), L(Y, "コーヒーを{飲|の}みます。", "I'll have a coffee."),
      L(M, "{何|なに}を{食|た}べますか。", "And what will you eat?"), L(Y, "サンドイッチを{食|た}べます。", "I'll have a sandwich."),
      L(M, "あかりさんは？", "And you, Akari?"), L(A, "{紅茶|こうちゃ}を{飲|の}みます。ケーキも{食|た}べます！", "I'll have tea. And some cake too!")
    ], q: { q: "What does Akari have?", options: ["coffee and cake", "tea and cake", "tea and a sandwich", "coffee and a sandwich"], a: 1, why: "{紅茶|こうちゃ}を{飲|の}みます。ケーキも{食|た}べます — tea, and cake too." } },
    shadow: [L(A, "ごはんを{食|た}べます。", "I eat rice."), L(Y, "{何|なに}を{飲|の}みますか。", "What will you have to drink?"), L(A, "{毎日|まいにち}{本|ほん}を{読|よ}みます。", "I read books every day.")],
    go: "words, five kanji, three patterns and the ます form · about 17 minutes"
  });
})();

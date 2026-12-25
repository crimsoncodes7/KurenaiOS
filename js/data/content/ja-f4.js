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
    shadow: [L(A, "ごはんを{食|た}べます。", "I eat rice."), L(Y, "{何|なに}を{飲|の}みますか。", "What will you have to drink?"), L(A, "{毎日|まいにち}、{本|ほん}を{読|よ}みます。", "I read books every day.")],
    go: "words, five kanji, three patterns and the ます form · about 17 minutes"
  });

  /* ================= 4.2 ================= */
  page("4.2", {
    media: { panel: {
      img: "ja.panel.morning.1", w: 1800, h: 1316,
      alt: "Manga panel on a quiet street in the morning: on the right, Yōta runs to school with wild hair, his bag swinging behind him and a slice of toast with a bite out of it in his hand; on the left, Akari, neat and unhurried, looks at the toast.",
      bubbles: [
        { who: Y, ja: "{朝|あさ}ごはんは\nぜんぜん\n{食|た}べません！", en: "I never eat breakfast!", x: 85, y: 18, rx: 11, ry: 16, tail: [76, 38], size: 2.6 },
        { who: A, ja: "…それは\nパンですね。", en: "…That's bread, isn't it?", x: 12, y: 17, rx: 10, ry: 14, tail: [21.5, 33], size: 2.7 }
      ] } },
    hook: [{ p: "Half past eight, more or less, on an ordinary morning. ぜんぜん with ません is “never”. The toast disagrees." }],
    core: [
      { p: "に pins an action to a point on the clock or the calendar: {七時|しちじ}に{起|お}きます — I get up at seven." },
      { table: { head: ["Time word", "に?", "Example"], rows: [
        ["a clock time, a date", "yes", "{七時|しちじ}に, {四月|しがつ}{十日|とおか}に"],
        ["a day of the week", "yes, though it can drop", "{土曜日|どようび}に"],
        ["{朝|あさ}, {昼|ひる}, {夜|よる}", "usually not", "{朝|あさ}、コーヒーを{飲|の}みます。"],
        ["{今日|きょう}, あした, {毎朝|まいあさ}, {毎日|まいにち}, いつ", "no", "{毎朝|まいあさ}コーヒーを{飲|の}みます。"]] } },
      { p: "For “don't” and “won't”, ます becomes ません. No exceptions: {食|た}べません, {飲|の}みません, しません." },
      { p: "How often? The word goes before the verb, with no particle:" },
      { table: { head: ["Word", "Means", "Example"], rows: [["いつも", "always, usually", "いつも{見|み}ます。"], ["ときどき", "sometimes", "ときどき{見|み}ます。"], ["ぜんぜん", "never, not at all", "ぜんぜん{見|み}ません。"]] } }
    ],
    patterns: [
      pt("Ｔに　{起|お}きます。", "I get up at T.", "{七時|しちじ}に{起|お}きます。", "I get up at seven."),
      pt("Ｘを　{食|た}べません。", "I don't eat X. は is just as common as を here.", "{肉|にく}を{食|た}べません。", "I don't eat meat."),
      pt("いつも　〜ます。", "I always …", "いつも{十時|じゅうじ}に{寝|ね}ます。", "I always go to bed at ten."),
      pt("ぜんぜん　〜ません。", "I never …; I don't … at all.", "ぜんぜん{勉強|べんきょう}しません。", "I don't study at all.")
    ],
    listen: "Listen to the end again: ます is yes, ません is no. ぜんぜん warns you early that a no is coming.",
    lines: [
      L(Y, "あかりさんは{何時|なんじ}に{起|お}きますか。", "What time do you get up, Akari?"),
      L(A, "いつも{六時|ろくじ}に{起|お}きます。", "I always get up at six."),
      L(Y, "わたしは{八時|はちじ}に{起|お}きます。", "I get up at eight."),
      L(A, "{朝|あさ}ごはんを{食|た}べますか。", "Do you have breakfast?"),
      L(Y, "ときどきパンを{食|た}べます。", "I sometimes have some bread."),
      L(M, "{朝|あさ}はコーヒー、{昼|ひる}はコーヒー、{夜|よる}もコーヒーです。", "Coffee in the morning, coffee at midday, and coffee at night too."),
      L(A, "{毎晩|まいばん}{九時|くじ}から{十一時|じゅういちじ}まで{勉強|べんきょう}します。", "I study from nine to eleven every night."),
      L(Y, "わたしは{日曜日|にちようび}はぜんぜん{勉強|べんきょう}しません。", "I never study on Sundays.")
    ],
    pitfalls: [
      ["No に after 毎朝", "{毎朝|まいあさ}に is wrong, and so are あしたに and {今日|きょう}に. Words that move with the day you say them, and words with {毎|まい}, take no に."],
      ["Not じゃないです", "{食|た}べますじゃないです is a mix of two rules. A verb makes its own negative: {食|た}べません."],
      ["ぜんぜん needs ません", "ぜんぜん{食|た}べます won't do for “I never eat”. In casual talk you will hear ぜんぜん with a positive, for “totally fine”; keep it with ません for now."],
      ["Get up, wake up; go to bed, sleep", "{起|お}きる and {寝|ね}る each do both jobs. {十時|じゅうじ}に{寝|ね}ます is “I go to bed at ten”."],
      ["に is not only “at”", "It is “on” for days, {土曜日|どようび}に, and “in” for a month: {四月|しがつ}に. One particle for them all."]
    ],
    culture: [
      ["Radio exercises", "ラジオ{体操|たいそう} is a few minutes of simple exercises to piano music, on the radio early every morning. In the summer holidays many children do them together in a park."],
      ["Good night", "おやすみなさい is what you say when someone goes to bed, or when you part late in the evening. おやすみ is enough for family and friends."]
    ],
    passage: { title: "Akari's day", lines: [
      L(Y, "あかりさんは{何時|なんじ}に{起|お}きますか。", "What time do you get up, Akari?"), L(A, "{毎朝|まいあさ}{六時|ろくじ}に{起|お}きます。", "I get up at six every morning."),
      L(Y, "{六時|ろくじ}ですか！？{夜|よる}は{何|なに}をしますか。", "Six!? What do you do at night?"), L(A, "いつも{勉強|べんきょう}します。ときどき{本|ほん}を{読|よ}みます。テレビは{見|み}ません。", "I always study. Sometimes I read a book. I don't watch TV."),
      L(Y, "{何時|なんじ}に{寝|ね}ますか。", "What time do you go to bed?"), L(A, "{十一時|じゅういちじ}に{寝|ね}ます。ようたさんは？", "At eleven. And you?"), L(Y, "わたしは…{夜|よる}はいつもまんがを{読|よ}みます。", "Me? …At night I always read manga.")
    ], q: { q: "What does Akari sometimes do at night?", options: ["study", "watch TV", "read a book", "read manga"], a: 2, why: "ときどき{本|ほん}を{読|よ}みます — she sometimes reads a book. Studying is いつも, and the manga is Yōta's." } },
    shadow: [L(A, "{六時|ろくじ}に{起|お}きます。", "I get up at six."), L(Y, "{何時|なんじ}に{寝|ね}ますか。", "What time do you go to bed?"), L(Y, "ぜんぜん{勉強|べんきょう}しません。", "I don't study at all.")],
    go: "words, three kanji, two patterns and the ません form · about 16 minutes"
  });

  /* ================= 4.3 ================= */
  page("4.3", {
    media: { scene: { title: "The bicycle", bg: "ja.bg.station", left: Y, right: A, alt: "A station platform under a clear blue sky, after school.", lines: [
      F(Y, "あかりさんは{何|なに}で{帰|かえ}りますか。", "How do you get home, Akari?", "happy"),
      L(A, "でんしゃで{帰|かえ}ります。ようたさんもでんしゃですか。", "By train. Are you taking the train too?"),
      F(Y, "いいえ、わたしはいつも{自転車|じてんしゃ}で{帰|かえ}ります！", "No, I always go home by bike!", "happy"),
      F(A, "…{自転車|じてんしゃ}はどこにありますか。", "…Where is your bike?", "thinking"),
      F(Y, "え？…あ。{学校|がっこう}にあります。", "Hm? …Oh. It's at school.", "surprised", { akari: "surprised" }),
      F(Y, "…{学校|がっこう}まで{歩|ある}きます。", "…I'll walk back to school.", "troubled", { akari: "happy" })
    ] } },
    hook: [{ p: "Yōta has come to the station with Akari. Something of his has not. で says how you travel. Press the text box to move through the scene." }],
    core: [
      { p: "Three verbs of moving, seen from where you are:" },
      { table: { head: ["Verb", "ます form", "Which way"], rows: [
        ["{行|い}く", "{行|い}きます", "away from here"],
        ["{来|く}る", "{来|き}ます", "to here"],
        ["{帰|かえ}る", "{帰|かえ}ります", "back to where you belong: home, your country"]] } },
      { p: "{来|く}る is the second irregular verb, and the last. Its kanji stays, but the reading changes: {来|く}る, {来|き}ます, {来|き}ません." },
      { p: "Where you are going takes に or へ: {東京|とうきょう}に{行|い}きます, {東京|とうきょう}へ{行|い}きます. The meaning is the same." },
      { p: "How you travel takes で: バスで{行|い}きます — I'm going by bus." },
      { p: "Put them together, and any of the pieces before the verb can go first: {自転車|じてんしゃ}で{学校|がっこう}に{行|い}きます." }
    ],
    patterns: [
      pt("Ｐに　{行|い}きます。", "I go to P. へ works too.", "あした{東京|とうきょう}に{行|い}きます。", "I'm going to Tokyo tomorrow."),
      pt("Ｖで　{行|い}きます。", "I go by V (a vehicle).", "バスで{行|い}きます。", "I'll go by bus."),
      pt("Ｐまで　{歩|ある}きます。", "I walk to P, as far as P.", "{駅|えき}まで{歩|ある}きます。", "I walk to the station."),
      pt("{何|なに}で　{行|い}きますか。", "How will you get there?", "{学校|がっこう}に{何|なに}で{行|い}きますか。", "How do you get to school?")
    ],
    listen: "Listen for the small word before the verb: に or へ is where to, で is how.",
    lines: [
      L(Y, "{毎朝|まいあさ}{自転車|じてんしゃ}で{学校|がっこう}に{行|い}きます。", "I go to school by bike every morning."),
      L(A, "わたしは{駅|えき}まで{歩|ある}きます。", "I walk to the station."),
      L(M, "{今日|きょう}は{早|はや}く{帰|かえ}りますか。", "Are you going home early today?"),
      L(Y, "いいえ、おそく{帰|かえ}ります。", "No, I'm going home late."),
      L(N, "{会社|かいしゃ}の{人|ひと}はでんしゃで{来|き}ます。", "The people from the company come by train."),
      L(A, "{先生|せんせい}はあした{国|くに}へ{帰|かえ}ります。", "The teacher is going back to her own country tomorrow."),
      L(Y, "{先生|せんせい}の{国|くに}はどこですか。", "Which country is she from?"),
      L(A, "イギリスです。{四月|しがつ}にまた{来|き}ますよ。", "Britain. She'll be here again in April.")
    ],
    pitfalls: [
      ["帰る is group 1", "It ends in える and looks like group 2, but it is {帰|かえ}ります and {帰|かえ}りません, never {帰|かえ}ます."],
      ["来ます is きます", "The dictionary form reads くる, and every form in this unit reads き: {来|き}ます, {来|き}ません."],
      ["Going home is 帰る", "To go to your own home, say {家|いえ}に{帰|かえ}ります. {家|いえ}に{行|い}きます sounds like a visit to someone else's."],
      ["Not 歩くで", "で follows a noun. For “on foot” people say {歩|ある}いて{行|い}きます, with a form from unit F6; until then, use まで: {駅|えき}まで{歩|ある}きます."],
      ["へ is said え", "Written へ, spoken え, just as は is spoken わ when it is a particle."]
    ],
    culture: [
      ["ただいま", "Coming in at the front door, people call ただいま, “I'm home”, and whoever is in answers おかえりなさい, “welcome back”. Many say it to an empty house too."],
      ["Off you go", "Leaving in the morning has its own pair: いってきます from the one who goes, いってらっしゃい from the one who stays."]
    ],
    passage: { title: "A day in Tokyo", lines: [
      L(Y, "あかりさん、{土曜日|どようび}はどこへ{行|い}きますか。", "Where are you going on Saturday, Akari?"), L(A, "{東京|とうきょう}に{行|い}きます。", "I'm going to Tokyo."),
      L(Y, "いいですね。バスで{行|い}きますか。", "Nice! Are you going by bus?"), L(A, "いいえ、でんしゃで{行|い}きます。{朝|あさ}{早|はや}く{起|お}きます。", "No, I'm going by train. I'm getting up early in the morning."),
      L(Y, "{何時|なんじ}に{帰|かえ}りますか。", "What time are you coming home?"), L(A, "おそく{帰|かえ}ります。{夜|よる}の{十時|じゅうじ}ごろです。", "Late. About ten at night."),
      L(Y, "わたしは{土曜日|どようび}も{日曜日|にちようび}も{家|いえ}にいます…。", "I'll be at home on Saturday, and on Sunday too…")
    ], q: { q: "How is Akari going to Tokyo?", options: ["by bus", "by car", "by train", "by bike"], a: 2, why: "いいえ、でんしゃで{行|い}きます — not by bus, but by train." } },
    shadow: [L(A, "{駅|えき}まで{歩|ある}きます。", "I walk to the station."), L(Y, "{自転車|じてんしゃ}で{学校|がっこう}に{行|い}きます。", "I go to school by bike."), L(A, "{今日|きょう}は{早|はや}く{帰|かえ}ります。", "I'm going home early today.")],
    go: "words, four kanji, three patterns and the verbs of coming and going · about 17 minutes"
  });

  /* ================= 4.4 ================= */
  page("4.4", {
    media: { scene: { title: "Waiting for Coffee", bg: "ja.bg.park", left: Y, right: A, alt: "A small park on a sunny afternoon: a bench under a tree, swings and a slide, and a white cat sitting on the path behind Yōta.", lines: [
      F(A, "あ、ようたさん。ひとりですか。", "Oh, Yōta. Are you on your own?", "happy"),
      L(Y, "はい。ここでコーヒーを{待|ま}ちます。", "Yes. I'm going to wait for Coffee here."),
      F(A, "コーヒーですか。カフェはあそこですよ。", "Coffee? The café is over there, you know.", "thinking"),
      F(Y, "いいえ、ねこのコーヒーです。いっしょに{遊|あそ}びます！", "No, Coffee the cat. We're going to play together!", "happy"),
      F(A, "…ようたさんの{後|うし}ろにいますよ。", "…Coffee is right behind you, you know.", "happy", { yota: "surprised" }),
      F(Y, "あ、コーヒー！", "Oh! Coffee!", "happy")
    ] } },
    hook: [{ p: "で is where it happens, と is who with, and を is who, or what, you wait for. Press the text box to move through the scene." }],
    core: [
      { p: "In unit F3 a place took に, because something WAS there. When something is DONE there, the place takes で:" },
      { table: { head: ["Particle", "The place is where …", "Example"], rows: [
        ["に", "something or someone is", "{図書館|としょかん}にいます。"],
        ["に, へ", "you are going", "{図書館|としょかん}に{行|い}きます。"],
        ["で", "you do something", "{図書館|としょかん}で{勉強|べんきょう}します。"]] } },
      { p: "と after a person is “with”: ともだちと{遊|あそ}びます. Add いっしょに for “together”. On your own is ひとりで." },
      { p: "To ask, put a question word where the answer will go: だれと{行|い}きますか, どこで{食|た}べますか." },
      { p: "Two verbs choose a particle English doesn't lead you to expect: ともだちに{会|あ}います, I meet a friend; ともだちを{待|ま}ちます, I wait for a friend." },
      { p: "Four new endings, う, す, つ and ぶ: all group 1, and all the same move from う to い. {会|あ}う → {会|あ}います, {買|か}う → {買|か}います, {話|はな}す → {話|はな}します, {待|ま}つ → {待|ま}ちます, {遊|あそ}ぶ → {遊|あそ}びます." }
    ],
    patterns: [
      pt("Ｐで　〜ます。", "I do something at P.", "{公園|こうえん}でおべんとうを{食|た}べます。", "I'll eat my packed lunch in the park."),
      pt("Ａと　いっしょに　〜ます。", "I do something together with A.", "ともだちといっしょに{帰|かえ}ります。", "I go home together with my friends."),
      pt("だれと　〜ますか。", "Who … with?", "だれと{行|い}きますか。", "Who are you going with?"),
      pt("Ａに　{会|あ}います。", "I meet A, I see A.", "あした{先生|せんせい}に{会|あ}います。", "I'm seeing the teacher tomorrow."),
      pt("Ａを　{待|ま}ちます。", "I wait for A.", "ここでバスを{待|ま}ちます。", "I'll wait for the bus here.")
    ],
    listen: "Listen for the particle after each place: で means something happens there, に that someone is there or on the way.",
    lines: [
      L(A, "{日曜日|にちようび}はどこで{遊|あそ}びますか。", "Where will you hang out on Sunday?"),
      L(Y, "{公園|こうえん}で{遊|あそ}びます。", "In the park."),
      L(A, "だれと{遊|あそ}びますか。", "Who with?"),
      L(Y, "コーヒーと{遊|あそ}びます！", "With Coffee!"),
      L(A, "スーパーで{魚|さかな}を{買|か}います。", "I'll buy some fish at the supermarket."),
      L(M, "{毎朝|まいあさ}、{近|ちか}くの{店|みせ}でパンを{買|か}います。", "Every morning I buy bread at a shop nearby."),
      L(N, "{学生|がくせい}は{図書館|としょかん}で{先生|せんせい}を{待|ま}ちます。", "The students wait for their teacher in the library."),
      L(A, "{今日|きょう}はひとりで{帰|かえ}ります。", "I'm going home on my own today.")
    ],
    pitfalls: [
      ["いる and ある keep に", "{公園|こうえん}で{遊|あそ}びます, but {公園|こうえん}にいます. The verb decides, not the place. One exception: an event happens, so it takes で even with あります: {学校|がっこう}でコンサートがあります, there's a concert at school."],
      ["会う: に, not を", "ともだちを{会|あ}います is a very common slip. The person takes に, or と."],
      ["待つ: を, not “for”", "The bus, the friend, the coffee: whatever you wait for takes を."],
      ["ひとりで", "“Alone” is ひとりで, with で. ひとりと would be “with one person”."],
      ["遊ぶ is not for sports and instruments", "{遊|あそ}ぶ is playing, or spending time for fun. Playing a sport or a piano takes other verbs."],
      ["“Your” is not needed", "おべんとうを{食|た}べます is already “eat my lunch”. Japanese says whose only when it isn't clear."]
    ],
    culture: [
      ["アルバイト", "The word comes from German, Arbeit, “work”, and means a part-time job, above all a student's. Some high schools don't allow it, or ask pupils to get permission first. Everyday talk shortens the word to バイト."],
      ["On your own is fine", "Eating alone is ordinary in Japan. Many ramen and noodle shops have a counter with single seats, and some have little else."]
    ],
    passage: { title: "Saturday", lines: [
      L(A, "ようたさん、{土曜日|どようび}は{何|なに}をしますか。", "What are you doing on Saturday, Yōta?"), L(Y, "{駅|えき}でともだちに{会|あ}います。いっしょに{映画館|えいがかん}に{行|い}きます。", "I'm meeting a friend at the station. We're going to the cinema together."),
      L(A, "いいですね。{昼|ひる}はどこで{食|た}べますか。", "Nice! Where are you having lunch?"), L(Y, "レストランで{食|た}べます。あかりさんは？", "At a restaurant. And you?"),
      L(A, "わたしは{図書館|としょかん}で{勉強|べんきょう}します。", "I'm going to study at the library."), L(Y, "だれと{勉強|べんきょう}しますか。", "Who with?"), L(A, "ひとりで{勉強|べんきょう}します。", "On my own.")
    ], q: { q: "Where will Yōta meet his friend?", options: ["at the cinema", "at the station", "at a restaurant", "at the library"], a: 1, why: "{駅|えき}でともだちに{会|あ}います — at the station. The cinema and the restaurant come later." } },
    shadow: [L(A, "{図書館|としょかん}で{勉強|べんきょう}します。", "I study at the library."), L(Y, "ともだちと{遊|あそ}びます。", "I'll hang out with my friends."), L(A, "{駅|えき}でともだちに{会|あ}います。", "I'm meeting a friend at the station.")],
    go: "words, four kanji and four patterns · about 18 minutes"
  });

  /* ================= 4.5 ================= */
  page("4.5", {
    media: { panel: {
      img: "ja.panel.weekend.1", w: 1800, h: 1325,
      alt: "Manga panel in the classroom on Monday morning: on the right, Yōta proudly holds up an exercise book, his face sunburnt except for the pale shape of swimming goggles around his eyes, a rubber ring sticking out of his bag; on the left, Akari looks up at him with a knowing smile.",
      bubbles: [
        { who: Y, ja: "しゅうまつは\n{勉強|べんきょう}を\nしました！", en: "I studied at the weekend!", x: 47, y: 19, rx: 11, ry: 16, tail: [60, 31], size: 2.6 },
        { who: A, ja: "…{海|うみ}に\n{行|い}きましたね。", en: "…You went to the sea, didn't you?", x: 14, y: 19, rx: 10, ry: 17, tail: [25, 38], size: 2.6 }
      ] } },
    hook: [{ p: "Monday morning. ました says what you did over the weekend, and Yōta's face says the rest." }],
    core: [
      { p: "The past is one change at the very end, and every verb makes it the same way:" },
      { table: { head: ["", "do, will do", "did"], rows: [
        ["yes", "{食|た}べます", "{食|た}べました"],
        ["no", "{食|た}べません", "{食|た}べませんでした"]] } },
      { p: "The irregular verbs behave too: しました, しませんでした; {来|き}ました, {来|き}ませんでした." },
      { p: "Words such as きのう, ゆうべ and {先週|せんしゅう} take no に. しゅうまつ can go with it or without." },
      { p: "もう with ました is “already”: もう{食|た}べました — I've already eaten. In a question it is “yet?”: もう{食|た}べましたか." },
      { p: "If it isn't done, answer いいえ、まだです — no, not yet." }
    ],
    patterns: [
      pt("〜ました。", "I did …", "きのうまんがを{読|よ}みました。", "I read manga yesterday."),
      pt("〜ませんでした。", "I didn't …", "きのうは{勉強|べんきょう}しませんでした。", "I didn't study yesterday."),
      pt("{何|なに}を　しましたか。", "What did you do?", "しゅうまつは{何|なに}をしましたか。", "What did you do at the weekend?"),
      pt("もう　〜ましたか。　— まだです。", "Have you … yet? — Not yet.", "しゅくだいはもうしましたか。", "Have you done your homework yet?")
    ],
    listen: "Listen to the last beats: ました is done, ませんでした is not. After a verb, でした only ever follows ません.",
    lines: [
      L(M, "{先週|せんしゅう}、{新|あたら}しいケーキを{作|つく}りました。", "I made a new kind of cake last week."),
      L(Y, "もう{食|た}べましたか。", "Have you eaten it yet?"),
      L(M, "はい。コーヒーと{食|た}べました。…ねこじゃないですよ。", "Yes. I had it with coffee. …Not the cat, mind you."),
      L(A, "ゆうべは{何時|なんじ}に{寝|ね}ましたか。", "What time did you go to bed last night?"),
      L(Y, "{一時|いちじ}に{寝|ね}ました。{本|ほん}を{読|よ}みました。", "At one. I read a book."),
      L(A, "…まんがですね。", "…You mean manga."),
      L(Y, "{今週|こんしゅう}はおべんとうを{買|か}いませんでした。", "I didn't buy any boxed lunches this week."),
      L(N, "{学生|がくせい}は{川|かわ}の{近|ちか}くでしゃしんをとりました。", "The students took photos near the river."),
      L(A, "でんしゃはまだですか。", "Isn't the train here yet?")
    ],
    pitfalls: [
      ["Not ますでした", "でした belongs to です. A verb has its own past: {食|た}べました, never {食|た}べますでした. Only ませんでした ends in でした."],
      ["“Not yet” is まだです", "Not まだ{食|た}べませんでした: that would mix “not yet” with “didn't”. The long answer uses a form from unit F6; まだです is always enough."],
      ["No に after 先週", "Words that move with today take no に: きのう, ゆうべ, {先週|せんしゅう}, {今週|こんしゅう}. A date still does: {七月|しちがつ}{二日|ふつか}に{行|い}きました."],
      ["One past for two in English", "{食|た}べました is “I ate” and “I have eaten”. もう makes it the second."],
      ["とります or 作ります", "A photo is taken, しゃしんをとります. Food is made, ケーキを{作|つく}ります; {作|つく}る also does the work of “cook”."]
    ],
    culture: [
      ["Homework for the holidays", "Japanese schools set homework for the summer holidays: workbooks, a book report, often a project. Doing it all in the last few days of August is a running joke."],
      ["The sea has a season", "Many beaches are open for swimming only in summer, from a day called {海開|うみびら}き until about the end of August. Outside those weeks few people go in."]
    ],
    passage: { title: "At the café on Monday", lines: [
      L(M, "ようたさん、しゅうまつは{何|なに}をしましたか。", "What did you do at the weekend, Yōta?"), L(Y, "{土曜日|どようび}は{海|うみ}でおよぎました。しゃしんもとりましたよ。", "On Saturday I swam in the sea. I took some photos too."),
      L(M, "いいですね。{日曜日|にちようび}は？", "Nice! And on Sunday?"), L(Y, "{家|いえ}でケーキを{作|つく}りました。", "I made a cake at home."),
      L(M, "どんなケーキですか。", "What kind of cake?"), L(Y, "…{黒|くろ}いケーキです。", "…A black one."),
      L(A, "しゅくだいはもうしましたか。", "Have you done your homework yet?"), L(Y, "…まだです。", "…Not yet.")
    ], q: { q: "What has Yōta not done yet?", options: ["swum in the sea", "taken any photos", "made a cake", "done his homework"], a: 3, why: "しゅくだいはもうしましたか。— まだです。 The homework is still to do. The cake is done — rather too well done." } },
    shadow: [L(Y, "{海|うみ}でおよぎました。", "I swam in the sea."), L(A, "しゅくだいはもうしましたか。", "Have you done your homework yet?"), L(Y, "いいえ、まだです。", "No, not yet.")],
    go: "words, three kanji, もう and まだ, and the two past forms · about 17 minutes"
  });

  /* ================= 4.6 ================= */
  page("4.6", {
    media: { panel: {
      img: "ja.panel.invite.1", w: 1800, h: 1326,
      alt: "Manga panel outside the school gate in the late afternoon: on the right, Yōta bows low, eyes shut tight, holding out two cinema tickets; on the left, Akari raises her hands, a little flustered, but she is smiling.",
      bubbles: [
        { who: Y, ja: "{土曜日|どようび}に\n{映画|えいが}を\n{見|み}ませんか。", en: "Would you like to see a film on Saturday?", x: 86, y: 18, rx: 11, ry: 16, tail: [77, 39], size: 2.6 },
        { who: A, ja: "{土曜日|どようび}は\nちょっと…。", en: "Saturday's a bit difficult…", x: 43, y: 15, rx: 9, ry: 13, tail: [34, 30], size: 2.5 },
        { who: A, ja: "{日曜日|にちようび}に\n{見|み}ましょう！", en: "Let's see it on Sunday!", x: 9.5, y: 18, rx: 8.5, ry: 15.5, tail: [18, 37], size: 2.6 }
      ] } },
    hook: [{ p: "An invitation, a gentle no and a happy yes, all in one panel: ませんか, ちょっと…, ましょう." }],
    core: [
      { p: "To invite someone, ask with a negative: {見|み}ませんか, “won't you watch it?”. It is warm, and it leaves room for a no." },
      { p: "When you both want to, use ましょう: {行|い}きましょう — let's go." },
      { table: { head: ["Step", "Say", "Means"], rows: [
        ["Invite", "いっしょに{映画|えいが}を{見|み}ませんか。", "Would you like to see a film together?"],
        ["Yes", "いいですね。{見|み}ましょう！", "Sounds good. Let's!"],
        ["Not this time", "すみません、{土曜日|どようび}はちょっと…。", "Sorry, Saturday's a bit difficult…"],
        ["Fix the plan", "{何時|なんじ}に{会|あ}いましょうか。", "What time shall we meet?"]] } },
      { p: "ちょっと means “a little”. Here it stands for the rest of the sentence, the part nobody needs to hear." },
      { p: "If you like the idea but not the day, say so: another day, or こんど, “another time”, keeps the door open." }
    ],
    patterns: [
      pt("いっしょに　〜ませんか。", "Would you like to … with me?", "いっしょに{映画|えいが}を{見|み}ませんか。", "Would you like to see a film together?"),
      pt("〜ましょう。", "Let's …", "{駅|えき}の{前|まえ}で{会|あ}いましょう。", "Let's meet in front of the station."),
      pt("〜ましょうか。", "Shall we …?", "{何時|なんじ}に{会|あ}いましょうか。", "What time shall we meet?"),
      pt("Ｘは　ちょっと…。", "X is a bit difficult…", "すみません、{土曜日|どようび}はちょっと…。", "Sorry, Saturday's a bit difficult…")
    ],
    listen: "Listen to how each one lands: ませんか goes up, ましょう settles it, and ちょっと… is left hanging.",
    lines: [
      L(Y, "あかりさん、{来週|らいしゅう}はひまですか。", "Akari, are you free next week?"),
      L(A, "{来週|らいしゅう}はいそがしいです。でも、{日曜日|にちようび}はひまですよ。", "I'm busy next week. But I'm free on Sunday."),
      L(Y, "いっしょに{映画|えいが}を{見|み}ませんか。", "Would you like to see a film together?"),
      L(A, "しゅくだいはもうしましたか。", "Have you done your homework yet?"),
      L(Y, "はい、ゆうべしました！まんがは{読|よ}みませんでした！", "Yes, I did it last night! I didn't read any manga!"),
      L(A, "いいですね。ぜひ{行|い}きましょう。", "Sounds good. Yes, let's go."),
      L(M, "{夜|よる}、カフェに{来|き}ませんか。", "Would you both like to come to the café in the evening?"),
      L(M, "{魚|さかな}のサンドイッチを{作|つく}ります。", "I'll make fish sandwiches."),
      L(Y, "{魚|さかな}ですか。コーヒーも{来|き}ますよ。", "Fish? Then Coffee will come too, you know.")
    ],
    pitfalls: [
      ["ませんか, not ますか", "{映画|えいが}を{見|み}ますか only asks for information: do you watch films? To invite, use ませんか."],
      ["Don't open with ましょう", "It takes the yes for granted. Ask first with ませんか; once they agree, ましょう."],
      ["A bare いいえ is blunt", "Answering an invitation with いいえ、{行|い}きません shuts the door hard. すみません、… はちょっと… says the same and hurts nobody."],
      ["ちょっと… is a no", "It sounds unfinished, but it isn't “maybe”. Don't ask why; suggest another day, or leave it."],
      ["Two kinds of adjective", "いそがしい is an い-adjective: いそがしくないです. ひま is a な-adjective: ひまじゃないです, ひまな{人|ひと}."],
      ["こんど or つぎ", "On its own, こんど is loose: “sometime”, or “next time”. With a day it is usually the nearest one to come: こんどの{土曜日|どようび}. つぎの{土曜日|どようび} can be that one or the one after, even for Japanese speakers, so say the date when it matters."]
    ],
    culture: [
      ["Karaoke in a small room", "カラオケ is から, “empty”, plus オーケストラ, “orchestra”. Most places rent you a private room by the hour, so you sing only to your friends."],
      ["こんど…", "こんど{遊|あそ}びましょう can be a real plan or just a friendly thing to say when you part. A day and a time turn it into a plan."],
      ["Asking ひまですか", "Fine between friends. To a teacher or someone older it can sound as if they had nothing to do, so ask about the day instead."]
    ],
    passage: { title: "A phone call", lines: [
      L(Y, "もしもし、ようたです。こんど、いっしょにカラオケに{行|い}きませんか。", "Hello, it's Yōta. Would you like to go to karaoke sometime?"), L(A, "いいですね！いつ{行|い}きますか。", "Sounds good! When?"),
      L(Y, "{来週|らいしゅう}の{水曜日|すいようび}はひまですか。", "Are you free on Wednesday next week?"), L(A, "ごめんなさい、{水曜日|すいようび}はちょっと…。でも、{金曜日|きんようび}はひまです。", "Sorry, Wednesday's a bit difficult… But I'm free on Friday."),
      L(Y, "じゃあ、{金曜日|きんようび}に{行|い}きましょう！{五時|ごじ}に{駅|えき}で{会|あ}いませんか。", "Then let's go on Friday! Shall we meet at the station at five?"), L(A, "はい。ねこのコーヒーも{来|き}ますか。", "Yes. Is Coffee the cat coming too?"), L(Y, "コーヒーは…{歌|うた}いませんよ。", "Coffee… doesn't sing.")
    ], q: { q: "When are they going to karaoke?", options: ["on Wednesday", "on Friday", "on Saturday", "on Sunday"], a: 1, why: "{水曜日|すいようび}はちょっと… was the no; {金曜日|きんようび}に{行|い}きましょう is the plan." } },
    shadow: [L(Y, "いっしょに{映画|えいが}を{見|み}ませんか。", "Would you like to see a film together?"), L(A, "すみません、{土曜日|どようび}はちょっと…。", "Sorry, Saturday's a bit difficult…"), L(A, "{駅|えき}の{前|まえ}で{会|あ}いましょう。", "Let's meet in front of the station.")],
    go: "words, three kanji, ませんか and ましょう, and a gentle no · about 17 minutes"
  });
})();

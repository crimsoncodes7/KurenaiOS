/* Kurenai OS — data/content/ja-f5.js
   Stage 1, unit F5 (Describing): six lessons, AUTHORED and original (docs/japanese-plan.md §4.2), on
   the same eight pages as F1 and F2 (KOS_JA.author.page). Speakers: akari, yota, makoto, narrator.
   The unit's thread: a summer festival, with Coffee the cat in the wrong place and Yōta always hungry. */
(function () {
  "use strict";
  var page = window.KOS_JA.author.page;
  var A = "akari", Y = "yota", M = "makoto", N = "narrator";
  function L(who, ja, en) { return { who: who, ja: ja, en: en }; }
  function F(who, ja, en, face, other) { var l = L(who, ja, en); l.face = face; if (other) l.other = other; return l; }
  function pt(f, en, eg, egEn) { return { pattern: { f: f, en: en, eg: eg, egEn: egEn } }; }

  /* ================= 5.1 ================= */
  page("5.1", {
    media: { scene: { title: "A long film", bg: "ja.bg.station", left: Y, right: A, alt: "A station platform under a clear sky, on the way home from the cinema.", lines: [
      F(A, "{映画|えいが}はおもしろかったですね。", "The film was interesting, wasn't it?", "happy"),
      F(Y, "はい、おもしろかったです！", "Yes, it was!", "happy"),
      F(A, "…どんな{映画|えいが}でしたか。", "…What kind of film was it?", "thinking"),
      F(Y, "え？…{長|なが}い{映画|えいが}でした。", "Huh? …It was a long film.", "surprised"),
      F(A, "ようたさん、{寝|ね}ましたね。", "You fell asleep, didn't you?", "troubled"),
      F(Y, "…すみません。{暗|くら}かったです。", "…Sorry. It was dark.", "troubled"),
      F(A, "でも、{楽|たの}しかったですよ。", "I had fun, though.", "happy", { yota: "happy" })
    ] } },
    hook: [{ p: "They went to that film in the end. かった puts an adjective into the past: おもしろい, it's interesting; おもしろかった, it was. Press the text box to move through the scene." }],
    core: [
      { p: "An い-adjective carries its own past. Take off the last い, add かった, and leave です alone:" },
      { table: { head: ["", "is", "was"], rows: [
        ["yes", "{楽|たの}しいです", "{楽|たの}しかったです"],
        ["no", "{楽|たの}しくないです", "{楽|たの}しくなかったです"],
        ["いい: yes", "いいです", "よかったです"],
        ["いい: no", "よくないです", "よくなかったです"]] } },
      { p: "The no row is the same rule used twice. ない ends in い too, so ない becomes なかった." },
      { p: "いい is the exception you met in 3.4. Only いい itself keeps its い; every other form comes from よい." },
      { p: "Before a noun the adjective doesn't change, and the noun takes でした: {楽|たの}しい{旅行|りょこう}でした — it was a fun trip." },
      { p: "よかったです on its own is “I'm glad!”, for good news of any kind." }
    ],
    patterns: [
      pt("Ｘは　〜かったです。", "X was …", "{映画|えいが}はおもしろかったです。", "The film was interesting."),
      pt("Ｘは　〜くなかったです。", "X wasn't …", "じゅぎょうはむずかしくなかったです。", "The class wasn't difficult."),
      pt("Ｘは　よかったです。", "X was good: from いい.", "{天気|てんき}はよかったです。", "The weather was good."),
      pt("〜い　Ｘでした。", "It was a … X: now the noun takes the past.", "{長|なが}い{映画|えいが}でした。", "It was a long film.")
    ],
    listen: "Listen for かった just before です. くなかった is the same かった with “not” in front of it.",
    lines: [
      L(Y, "{海|うみ}は{楽|たの}しかったです！", "The sea was fun!"),
      L(A, "{天気|てんき}はよかったですか。", "Was the weather good?"),
      L(Y, "いいえ、{雨|あめ}でした。…{寒|さむ}かったです。", "No, it was raining. …It was cold."),
      L(M, "{新|あたら}しいケーキはおいしかったですか。", "Was the new cake good?"),
      L(A, "はい、おいしかったです。{高|たか}くなかったですよ。", "Yes, it was delicious. And it wasn't expensive."),
      L(N, "きのうのじゅぎょうはむずかしかったです。", "Yesterday's class was difficult."),
      L(N, "でも、しゅくだいはやさしかったです。", "But the homework was easy."),
      L(Y, "この{本|ほん}はつまらなかったです。", "This book was boring."),
      L(A, "その{本|ほん}ですか。わたしはおもしろかったですよ。", "That one? I found it interesting."),
      L(Y, "わたしもケーキを{作|つく}りました。…まずかったです。", "I made a cake too. …It was awful."),
      L(M, "…{黒|くろ}かったですね。", "…It was black, wasn't it.")
    ],
    pitfalls: [
      ["No でした after an い-adjective", "{楽|たの}しいでした and {楽|たの}しかったでした are both wrong. One past is enough, and it goes in the adjective: {楽|たの}しかったです."],
      ["Not じゃなかったです", "That is for nouns: {雨|あめ}じゃなかったです. An い-adjective says {寒|さむ}くなかったです."],
      ["いい → よかった", "There is no いかったです in standard Japanese. Learn よかったです as a word of its own; you will use it every day."],
      ["つまらない is not a “not”", "It ends in ない, but it simply means “boring”. So つまらなかったです is “it was boring”, and “it isn't boring” is つまらなくないです."],
      ["Hot day, hot coffee", "{暑|あつ}い is for weather and rooms. Hot coffee is also あつい, but written 熱い. A cold day is {寒|さむ}い; a cold drink is つめたい, another word altogether."],
      ["やさしい, twice", "やさしい{本|ほん} is an easy book, やさしい{人|ひと} a kind person. They are written differently, 易しい and 優しい, but sound the same."]
    ],
    culture: [
      ["Say おいしい out loud", "Many people say おいしい at the first bite, to nobody in particular. Cooks like to hear it. When you leave a small restaurant, ごちそうさまでした、おいしかったです is a kind goodbye."],
      ["まずい is strong", "To a host or a cook, まずいです is rude. ちょっと…, as in 4.6, is enough."],
      ["The rainy season", "In most of Japan, early June to the middle of July is {梅雨|つゆ}, weeks of grey, wet weather before the real heat of summer."]
    ],
    passage: { title: "Akari's trip", lines: [
      L(M, "あかりさん、{旅行|りょこう}は{楽|たの}しかったですか。", "Was your trip fun, Akari?"), L(A, "はい、{楽|たの}しかったです。でも、{土曜日|どようび}は{天気|てんき}がよくなかったです。", "Yes, it was. But the weather wasn't good on Saturday."),
      L(M, "{雨|あめ}でしたか。", "Was it raining?"), L(A, "はい。{寒|さむ}かったです。でも、{日曜日|にちようび}はいい{天気|てんき}でした。", "Yes. It was cold. But Sunday was lovely."),
      L(M, "ごはんはおいしかったですか。", "Was the food good?"), L(A, "はい、{魚|さかな}がおいしかったです。{高|たか}くなかったですよ。", "Yes, the fish was delicious. And it wasn't expensive."),
      L(M, "よかったですね。", "I'm glad.")
    ], q: { q: "What was the weather like on Saturday?", options: ["wet and cold", "wet but warm", "fine but cold", "fine and warm"], a: 0, why: "{天気|てんき}がよくなかったです, and then {雨|あめ}, and {寒|さむ}かったです. The good weather, いい{天気|てんき}, was on Sunday." } },
    shadow: [L(A, "{映画|えいが}はおもしろかったです。", "The film was interesting."), L(Y, "きのうは{寒|さむ}くなかったです。", "It wasn't cold yesterday."), L(M, "よかったですね。", "I'm glad for you!")],
    go: "words, four kanji, two past forms and よかった · about 16 minutes"
  });

  /* ================= 5.2 ================= */
  page("5.2", {
    media: { panel: {
      img: "ja.panel.festival.1", w: 1800, h: 1333,
      alt: "Manga panel by a river at night, the last sparks of a firework fading in the sky: on the right, Akari in a yukata smiles up at the sky; on the left, Yōta, his yukata crooked and his hair on end, has a frightened white cat clinging to the top of his head.",
      bubbles: [
        { who: A, ja: "{花火|はなび}は\nきれい\nでしたね。", en: "The fireworks were beautiful, weren't they?", x: 88, y: 16, rx: 10, ry: 14, tail: [80, 33], size: 2.7 },
        { who: Y, ja: "…たいへん\nでした。", en: "…It was tough.", x: 50, y: 19, rx: 9, ry: 15, tail: [38, 37], size: 2.7 }
      ] } },
    hook: [{ p: "The summer festival, a minute after the last firework. Akari watched the sky. The cat held on to Yōta. Two な-adjectives, both in the past: きれいでした, たいへんでした." }],
    core: [
      { p: "な-adjectives take the past the easy way. They end like nouns, so です becomes でした, and じゃないです becomes じゃなかったです." },
      { table: { head: ["", "い-adjective", "な-adjective", "noun"], rows: [
        ["is", "{楽|たの}しいです", "しずかです", "{雨|あめ}です"],
        ["isn't", "{楽|たの}しくないです", "しずかじゃないです", "{雨|あめ}じゃないです"],
        ["was", "{楽|たの}しかったです", "しずかでした", "{雨|あめ}でした"],
        ["wasn't", "{楽|たの}しくなかったです", "しずかじゃなかったです", "{雨|あめ}じゃなかったです"]] } },
      { p: "Those are all the endings you need to describe things politely. Only the first column goes its own way." },
      { p: "To ask how something was, use どう: まつりはどうでしたか. Answer with any adjective in the past." },
      { p: "{同|おな}じ is a law to itself: straight before a noun, with no な: {同|おな}じゆかた. “The same as” takes と: {去年|きょねん}と{同|おな}じです." },
      { p: "{去年|きょねん} and {今年|ことし} take no に, like {先週|せんしゅう}. To say which summer or which winter, join them with の: {去年|きょねん}の{夏|なつ}." }
    ],
    patterns: [
      pt("Ｘは　〜でした。", "X was …: after a な-adjective or a noun.", "まつりはにぎやかでした。", "The festival was lively."),
      pt("Ｘは　〜じゃなかったです。", "X wasn't …", "きのうは{雨|あめ}じゃなかったです。", "It wasn't rainy yesterday."),
      pt("Ｘは　どうでしたか。", "How was X?", "しゅうまつはどうでしたか。", "How was your weekend?"),
      pt("Ａと　{同|おな}じです。", "It's the same as A.", "{天気|てんき}は{去年|きょねん}と{同|おな}じです。", "The weather is the same as last year.")
    ],
    listen: "Listen for the join: an い-adjective runs into かった, a な-adjective stays whole and then comes でした.",
    lines: [
      L(M, "{花火|はなび}はどうでしたか。", "How were the fireworks?"),
      L(A, "きれいでした。{白|しろ}い{花火|はなび}と{赤|あか}い{花火|はなび}がありました。", "They were beautiful. There were white ones and red ones."),
      L(Y, "わたしはたいへんでした。", "I had a hard time."),
      L(M, "{去年|きょねん}の{夏|なつ}は{暑|あつ}かったですね。", "Last year's summer was hot, wasn't it?"),
      L(A, "{今年|ことし}も{同|おな}じですね。", "It's the same this year, isn't it?"),
      L(Y, "わたしのゆかたは{去年|きょねん}と{同|おな}じです。…みじかいです。", "My yukata is the same one as last year's. …It's short."),
      L(A, "しゅくだいはかんたんでしたか。", "Was the homework simple?"),
      L(Y, "いいえ、かんたんじゃなかったです。", "No, it wasn't."),
      L(N, "{冬|ふゆ}の{海|うみ}はしずかでした。", "The sea in winter was quiet.")
    ],
    pitfalls: [
      ["きれい is still not an い-adjective", "きれかったです is a common slip. It is きれいでした, and きれいじゃなかったです."],
      ["でした or かったです", "Ask which kind it is before you reach the end: にぎやかでした, but {楽|たの}しかったです. Mixing them, {楽|たの}しいでした, is the slip people notice most."],
      ["No な after 同じ", "{同|おな}じな{店|みせ} is wrong: {同|おな}じ{店|みせ}. No の before the noun either."],
      ["たいへん or むずかしい", "むずかしい is hard to understand or to do well. たいへん is hard on you: tiring, or a lot of trouble. A long day at work is たいへん."],
      ["How are you?", "To ask after a person, say お{元気|げんき}ですか, not どうですか. どう asks about a thing, a place or an event."]
    ],
    culture: [
      ["Summer festivals", "Many towns and shrines hold a {夏|なつ}まつり in July or August, with rows of food stalls, lanterns and often dancing. In Japan fireworks belong above all to summer, not to New Year."],
      ["Yukata, left over right", "A ゆかた is closed with the left side on top. Right over left is how the dead are dressed, for men and women alike, so someone may well stop you and put it right."],
      ["たいへんですね", "Said to someone who has had a hard time, たいへんですね, or たいへんでしたね, shows that you feel for them. It is a kind thing to say."]
    ],
    passage: { title: "After the festival", lines: [
      L(M, "あかりさん、{土曜日|どようび}のまつりはどうでしたか。", "How was Saturday's festival, Akari?"), L(A, "{楽|たの}しかったです。にぎやかでしたよ。", "It was fun. And lively!"),
      L(M, "{花火|はなび}はきれいでしたか。", "Were the fireworks beautiful?"), L(A, "はい！{去年|きょねん}は{雨|あめ}でしたが、{今年|ことし}はいい{天気|てんき}でした。", "Yes! Last year it rained, but this year the weather was lovely."),
      L(M, "よかったですね。ようたさんも{元気|げんき}でしたか。", "I'm glad. And was Yōta well too?"), L(A, "ようたさんはたいへんでした。コーヒーが…。", "Yōta had a hard time. Coffee was…"), L(M, "…わたしのねこですね。ごめんなさい。", "…My cat, you mean. I'm sorry.")
    ], q: { q: "What was different about last year's festival?", options: ["It rained.", "It was quiet.", "There were no fireworks.", "Yōta wasn't there."], a: 0, why: "{去年|きょねん}は{雨|あめ}でしたが、{今年|ことし}はいい{天気|てんき}でした — rain last year, good weather this year." } },
    shadow: [L(M, "まつりはどうでしたか。", "How was the festival?"), L(A, "{花火|はなび}はきれいでした。", "The fireworks were beautiful."), L(Y, "かんたんじゃなかったです。", "It wasn't simple.")],
    go: "words, three kanji, どうでしたか and the past of な-adjectives · about 16 minutes"
  });

  /* ================= 5.3 ================= */
  page("5.3", {
    media: { scene: { title: "A portrait of Coffee", bg: "ja.bg.festival", left: Y, right: A, alt: "The second evening of the summer festival: a street of food stalls under strings of plain paper lanterns, just after sunset.", lines: [
      F(Y, "あかりさん、これ、わたしの{絵|え}です！", "Akari, look: this is my picture!", "happy"),
      L(A, "{絵|え}が{好|す}きですか。", "Do you like drawing?"),
      F(Y, "はい、とても{好|す}きです！", "Yes, very much!", "happy"),
      F(A, "いい{色|いろ}ですね。…いぬですか。", "Lovely colours. …Is it a dog?", "thinking"),
      F(Y, "ねこです！コーヒーです！", "It's a cat! It's Coffee!", "surprised", { akari: "surprised" }),
      F(A, "あ…ごめんなさい。", "Oh… I'm sorry.", "troubled"),
      F(Y, "{絵|え}はあまり{上手|じょうず}じゃないです。でも、{好|す}きです！", "I'm not very good at drawing. But I like it!", "happy", { akari: "happy" })
    ] } },
    hook: [{ p: "At the festival you can paint your own paper lantern. Yōta has painted a cat, more or less. What you like and what you are good at both take が. Press the text box to move through the scene." }],
    core: [
      { p: "“Like” is a verb in English. In Japanese it is a な-adjective, so there is nothing for を to mark. What you like takes が: サッカーが{好|す}きです." },
      { p: "Four words work this way. All four are な-adjectives, きらい included:" },
      { table: { head: ["Word", "Means", "Example"], rows: [
        ["{好|す}き", "like", "おんがくが{好|す}きです。"],
        ["きらい", "dislike, hate", "{冬|ふゆ}がきらいです。"],
        ["{上手|じょうず}", "good at", "{料理|りょうり}が{上手|じょうず}です。"],
        ["{下手|へた}", "bad at", "{歌|うた}が{下手|へた}です。"]] } },
      { p: "The person is the topic: あかりさんは{絵|え}が{好|す}きです. は for who, が for what. You used the same pair in 5.1: きのうは{天気|てんき}がよかったです." },
      { p: "Say how much, just before the adjective:" },
      { table: { head: ["Word", "How much", "Example"], rows: [
        ["とても", "very", "とても{好|す}きです。"],
        ["すこし", "a little", "すこし{寒|さむ}いです。"],
        ["あまり", "not very", "あまり{好|す}きじゃないです。"],
        ["ぜんぜん", "not at all", "ぜんぜん{好|す}きじゃないです。"]] } }
    ],
    patterns: [
      pt("Ａは　Ｘが　{好|す}きです。", "A likes X.", "あかりさんは{料理|りょうり}が{好|す}きです。", "Akari likes cooking."),
      pt("{好|す}きな　Ｘは　{何|なん}ですか。", "What's your favourite X?", "{好|す}きなスポーツは{何|なん}ですか。", "What's your favourite sport?"),
      pt("Ａは　Ｘが　{上手|じょうず}です。", "A is good at X.", "あかりさんは{絵|え}が{上手|じょうず}です。", "Akari is good at drawing."),
      pt("あまり　〜ないです。", "It isn't very …", "この{本|ほん}はあまりおもしろくないです。", "This book isn't very interesting.")
    ],
    listen: "Listen for あまり: like ぜんぜん, it warns you that a “not” is on its way.",
    lines: [
      L(Y, "どんなスポーツが{好|す}きですか。", "What kind of sport do you like?"),
      L(A, "スポーツはあまり{好|す}きじゃないです。", "I'm not very keen on sport."),
      L(Y, "わたしはサッカーがとても{好|す}きです。", "I like football very much."),
      L(M, "{好|す}きな{歌手|かしゅ}はだれですか。", "Who's your favourite singer?"),
      L(Y, "わたしです！…でも、{歌|うた}は{下手|へた}です。", "Me! …But I'm bad at singing."),
      L(M, "わたしは{夏|なつ}がきらいです。カフェの{中|なか}はとても{暑|あつ}いです。", "I hate the summer. It's very hot inside the café."),
      L(N, "{先生|せんせい}は{日|に}{本|ほん}{語|ご}がとても{上手|じょうず}です。", "The teacher's Japanese is very good."),
      L(A, "このまんがはすこし{古|ふる}いですが、おもしろいですよ。", "This manga is a little old, but it's interesting."),
      L(Y, "あかりさんもまんがが{好|す}きですか！？", "You like manga too, Akari!?")
    ],
    pitfalls: [
      ["が, not を", "サッカーを{好|す}きです is the English showing through. Think of {好|す}き as “likeable”: the football is likeable, to you."],
      ["Don't call yourself 上手", "わたしは{絵|え}が{上手|じょうず}です sounds like boasting. For yourself, {絵|え}が{好|す}きです says enough."],
      ["きらい is strong", "It is nearer “hate” than “don't like”. For food someone offers you, あまり{好|す}きじゃないです or ちょっと… is much kinder. And it is きらいじゃないです, never きらくないです."],
      ["とても and あまり don't swap", "とても{高|たか}くないです is not how you say “not very expensive”. That is あまり{高|たか}くないです."],
      ["Two special readings", "{上手|じょうず} and {下手|へた} are read as whole words. The kanji mean “upper hand” and “lower hand”, but you can't work out the reading from them one by one."]
    ],
    culture: [
      ["日本語が上手ですね", "You may hear this after one sentence of Japanese. It is friendly encouragement rather than an exam mark. ありがとうございます is a good answer, and so is まだまだです, “I still have a long way to go”."],
      ["好きです, on its own", "Said to a person, face to face, {好|す}きです is how someone in a manga confesses their love, and people really do say it. About a song or a dish it is only “I like it”."]
    ],
    passage: { title: "Yōta asks the questions", lines: [
      L(Y, "あかりさん、{好|す}きな{料理|りょうり}は{何|なん}ですか。", "What's your favourite food, Akari?"), L(A, "{魚|さかな}の{料理|りょうり}が{好|す}きです。{肉|にく}はあまり{食|た}べません。", "I like fish dishes. I don't eat much meat."),
      L(Y, "{料理|りょうり}は{上手|じょうず}ですか。", "Are you good at cooking?"), L(A, "ときどき{作|つく}りますが、あまり{上手|じょうず}じゃないです。", "I cook sometimes, but I'm not very good at it."),
      L(Y, "まんがは{好|す}きですか。", "Do you like manga?"), L(A, "…とても{好|す}きです。", "…Very much."),
      L(Y, "え！？こんど、いっしょに{読|よ}みましょう！", "What!? Let's read some together sometime!")
    ], q: { q: "What does Akari say about meat?", options: ["She likes it very much.", "She doesn't eat much of it.", "She never eats it.", "She is good at cooking it."], a: 1, why: "{肉|にく}はあまり{食|た}べません — she doesn't eat much of it. “Never” would be ぜんぜん{食|た}べません." } },
    shadow: [L(Y, "サッカーがとても{好|す}きです。", "I like football very much."), L(A, "{好|す}きなスポーツは{何|なん}ですか。", "What's your favourite sport?"), L(M, "{日|に}{本|ほん}{語|ご}が{上手|じょうず}ですね。", "Your Japanese is good!")],
    go: "words, four kanji and four patterns · about 18 minutes"
  });

  /* ================= 5.4 ================= */
  page("5.4", {
    media: { scene: { title: "Makoto's other shop", bg: "ja.bg.stall", left: Y, right: M, alt: "A takoyaki stall at the summer festival in the evening: a counter with a hot iron plate of takoyaki and a stack of trays, a hand-cranked ice shaver beside it, and plain lanterns above.", lines: [
      F(M, "いらっしゃいませ！たこやきはいくつですか。", "Welcome! How many takoyaki would you like?", "happy"),
      F(Y, "え、まことさん！？カフェは{休|やす}みですか。", "What, Makoto!? Is the café closed?", "surprised"),
      F(M, "はい。{今日|きょう}はたこやきの{店|みせ}です。", "Yes. Today I'm a takoyaki shop.", "happy"),
      F(Y, "じゃあ、{三|みっ}つください！", "Then three, please!", "happy"),
      F(M, "{三|みっ}つですか。…あかりさんも{三|みっ}つですか。", "Three? …And three for Akari too?", "thinking"),
      F(Y, "あ、あかりさんは{一|ひと}つです。", "Oh, just one for Akari.", "surprised"),
      F(M, "じゃあ、{全部|ぜんぶ}で{四|よっ}つですね。", "Then that's four altogether.", "happy", { yota: "happy" })
    ] } },
    hook: [{ p: "At a stall, “three” is {三|みっ}つ: the numbers you order with. One takoyaki here is one tray of eight. Press the text box to move through the scene." }],
    core: [
      { p: "Japanese doesn't put a bare number next to a thing. It uses a counting word, and the handiest set is つ, for almost anything that isn't alive:" },
      { table: { head: ["", "つ: things", "{個|こ}: small things", "{枚|まい}: flat things"], rows: [
        ["1", "{一|ひと}つ ひとつ", "いっこ", "いちまい"], ["2", "{二|ふた}つ ふたつ", "にこ", "にまい"], ["3", "{三|みっ}つ みっつ", "さんこ", "さんまい"], ["4", "{四|よっ}つ よっつ", "よんこ", "よんまい"], ["5", "{五|いつ}つ いつつ", "ごこ", "ごまい"],
        ["6", "{六|むっ}つ むっつ", "ろっこ", "ろくまい"], ["7", "{七|なな}つ ななつ", "ななこ", "ななまい"], ["8", "{八|やっ}つ やっつ", "はっこ", "はちまい"], ["9", "{九|ここの}つ ここのつ", "きゅうこ", "きゅうまい"], ["10", "とお", "じゅっこ", "じゅうまい"],
        ["?", "いくつ", "なんこ", "なんまい"]] } },
      { p: "つ stops at ten. For eleven apples, say {十一個|じゅういっこ}." },
      { p: "The number goes after the thing and its particle, just before the verb: りんごを{三|みっ}つください." },
      { p: "To ask, put the question word in the same place: りんごはいくつありますか." },
      { p: "{全部|ぜんぶ}で gives the total: {全部|ぜんぶ}で{四|よっ}つです — four altogether; {全部|ぜんぶ}で{八百円|はっぴゃくえん}です — 800 yen altogether." }
    ],
    patterns: [
      pt("Ｘを　{三|みっ}つ　ください。", "Three X, please.", "りんごを{三|みっ}つください。", "Three apples, please."),
      pt("Ｘを　{二枚|にまい}　ください。", "Two X, please: X is flat.", "きっぷを{二枚|にまい}ください。", "Two tickets, please."),
      pt("Ｘは　いくつ　ありますか。", "How many X are there?", "りんごはいくつありますか。", "How many apples are there?"),
      pt("{全部|ぜんぶ}で　Ｎです。", "It's N altogether.", "{全部|ぜんぶ}で{千二百円|せんにひゃくえん}です。", "That's 1,200 yen altogether.")
    ],
    listen: "Listen for the small っ in よっつ and やっつ: only the first sound tells four from eight.",
    lines: [
      L(A, "すみません、かきごおりを{二|ふた}つください。", "Excuse me, two shaved ices, please."),
      L(M, "はい。{全部|ぜんぶ}で{六百円|ろっぴゃくえん}です。", "Certainly. That's 600 yen altogether."),
      L(A, "はこの{中|なか}にりんごが{八|やっ}つあります。", "There are eight apples in the box."),
      L(Y, "{四|よっ}つですか。", "Four?"),
      L(A, "いいえ、{八|やっ}つです。{一|ひと}つどうぞ。", "No, eight. Here, have one."),
      L(M, "ようたさん、{朝|あさ}はパンを{何枚|なんまい}{食|た}べますか。", "How many slices of bread do you eat in the morning, Yōta?"),
      L(Y, "{五枚|ごまい}です。たまごも{二個|にこ}{食|た}べます。", "Five. And two eggs."),
      L(N, "{映画|えいが}のきっぷを{三枚|さんまい}{買|か}いました。", "They bought three cinema tickets."),
      L(N, "りんごは{十一個|じゅういっこ}あります。", "There are eleven apples.")
    ],
    pitfalls: [
      ["No を after the number", "りんご{三|みっ}つを is fine in some written sentences, but to order, say りんごを{三|みっ}つください: を after the thing, nothing after the number. You will also see {三|みっ}つのりんご: with の, the number may stand before its noun."],
      ["よっつ, やっつ, むっつ", "Four, eight and six differ by one sound. If you are not sure you heard right, repeat it as a question: {四|よっ}つですか."],
      ["とお has no つ", "Ten is とお. In this set there is no じゅっつ."],
      ["Never for people", "People have their own counting word, and it comes in 5.5. {三|みっ}つ for three friends turns them into objects."],
      ["つ or 個", "For small things both are right: たまごを{二|ふた}つ, たまごを{二個|にこ}. For something you can't hold in your hand, or can't touch, つ is the safer one."],
      ["枚 is not for books", "A sheet of paper is {一枚|いちまい}; a book has its own counter, {冊|さつ}: {本|ほん}を{一冊|いっさつ}."]
    ],
    culture: [
      ["Festival food", "Food stalls at a festival are called {屋台|やたい}. たこやき come from Osaka, and are usually sold six or eight to a tray, very hot inside. かきごおり is the cure."],
      ["How old? いくつ", "おいくつですか is also a polite way to ask someone's age, most often a child's or an older person's. Small children answer with the same set: {三|みっ}つ, “I'm three”."]
    ],
    passage: { title: "Shopping for Akari", lines: [
      L(Y, "すみません、りんごを{五|いつ}つください。", "Excuse me, five apples, please."), L(N, "はい、{五|いつ}つですね。たまごはどうですか。{安|やす}いですよ。", "Five, certainly. How about some eggs? They're cheap."),
      L(Y, "{何個|なんこ}ありますか。", "How many are there?"), L(N, "{十個|じゅっこ}で{三百円|さんびゃくえん}です。", "They're 300 yen for ten."),
      L(Y, "じゃあ、たまごもください。{全部|ぜんぶ}でいくらですか。", "Then I'll take the eggs too. How much is it altogether?"), L(N, "{全部|ぜんぶ}で{八百円|はっぴゃくえん}です。", "800 yen altogether."),
      L(Y, "{今日|きょう}はお{金|かね}があります！よかったです！", "I've got money today! What a relief!")
    ], q: { q: "How many apples does Yōta buy?", options: ["three", "five", "eight", "ten"], a: 1, why: "りんごを{五|いつ}つください — five. Ten is the number of eggs; three and eight are only in the prices." } },
    shadow: [L(Y, "たこやきを{三|みっ}つください。", "Three takoyaki, please."), L(A, "きっぷを{二枚|にまい}ください。", "Two tickets, please."), L(M, "{全部|ぜんぶ}で{六百円|ろっぴゃくえん}です。", "That's 600 yen altogether.")],
    go: "words, three kanji, three counters and いくつ · about 19 minutes"
  });

  /* ================= 5.5 ================= */
  page("5.5", {
    media: { panel: {
      img: "ja.panel.family.1", w: 1800, h: 1325,
      alt: "Manga panel at a café table: on the right, Yōta proudly holds up a large family photo of six people, father, mother, three sons and a small daughter, nearly all with the same wild black hair and every one with the same wide grin; on the left, Akari leans in, looking from one face to the next, quite lost.",
      bubbles: [
        { who: Y, ja: "わたしの\n{家族|かぞく}\nです！", en: "This is my family!", x: 89, y: 16, rx: 9, ry: 14, tail: [82, 31], size: 2.7 },
        { who: A, ja: "…どの{人|ひと}が\nようたさん\nですか。", en: "…Which one is you?", x: 13, y: 17, rx: 10, ry: 15, tail: [20, 34], size: 2.6 }
      ] } },
    hook: [{ p: "Six people, and one grin between them. In Japanese you will need two words for each of them: one when the family is yours, another when it is someone else's." }],
    core: [
      { p: "Your own family gets a plain, modest word. Someone else's gets a polite one, with さん:" },
      { table: { head: ["", "mine", "yours, or someone else's"], rows: [
        ["father", "{父|ちち}", "お{父|とう}さん"], ["mother", "{母|はは}", "お{母|かあ}さん"], ["older brother", "{兄|あに}", "お{兄|にい}さん"], ["older sister", "{姉|あね}", "お{姉|ねえ}さん"],
        ["younger brother", "{弟|おとうと}", "{弟|おとうと}さん"], ["younger sister", "{妹|いもうと}", "{妹|いもうと}さん"], ["child", "{子|こ}ども", "お{子|こ}さん"], ["family", "{家族|かぞく}", "ご{家族|かぞく}"]] } },
      { p: "At home the polite words come back: children call out お{母|かあ}さん! and お{兄|にい}さん! to their own. Younger ones are called by name." },
      { p: "People have their own counter. The first two are special, and four is よにん:" },
      { table: { head: ["", "{人|にん}: people", "{本|ほん}: long, thin things"], rows: [
        ["1", "{一人|ひとり}", "いっぽん"], ["2", "{二人|ふたり}", "にほん"], ["3", "さんにん", "さんぼん"], ["4", "よにん", "よんほん"], ["5", "ごにん", "ごほん"], ["6", "ろくにん", "ろっぽん"],
        ["7", "しちにん, ななにん", "ななほん"], ["8", "はちにん", "はっぽん"], ["9", "きゅうにん", "きゅうほん"], ["10", "じゅうにん", "じゅっぽん"], ["?", "なんにん", "なんぼん"]] } },
      { p: "Both go where {三|みっ}つ goes, just before the verb: {兄|あに}が{二人|ふたり}います." }
    ],
    patterns: [
      pt("Ａは　{父|ちち}です。／　お{父|とう}さんです。", "A is my father. / A is someone else's father.", "お{父|とう}さんは{先生|せんせい}ですか。", "Is your father a teacher?"),
      pt("Ｘが　{二人|ふたり}　います。", "There are two X, or I have two X (people).", "{兄|あに}が{二人|ふたり}います。", "I have two older brothers."),
      pt("Ｎ{人|にん}{家族|かぞく}です。", "There are N of us in my family.", "{四人|よにん}{家族|かぞく}です。", "There are four of us in my family."),
      pt("Ｘを　{三本|さんぼん}　ください。", "Three X, please: X is long and thin.", "{水|みず}を{三本|さんぼん}ください。", "Three bottles of water, please.")
    ],
    listen: "Listen for お and さん: with them it is somebody else's mother, without them it is the speaker's.",
    lines: [
      L(Y, "{父|ちち}と{母|はは}と{兄|あに}{二人|ふたり}と{妹|いもうと}です。わたしはここです。", "That's my father, my mother, my two older brothers and my little sister. I'm here."),
      L(A, "{妹|いもうと}さんは{何|なん}さいですか。", "How old is your little sister?"),
      L(Y, "{九|きゅう}さいです。サッカーがとても{上手|じょうず}ですよ。", "She's nine. She's very good at football."),
      L(M, "わたしは{弟|おとうと}が{一人|ひとり}います。", "I have one younger brother."),
      L(Y, "まことさんはお{子|こ}さんがいますか。", "Do you have any children, Makoto?"),
      L(M, "いいえ。でも、コーヒーは{家族|かぞく}です。", "No. But Coffee is family."),
      L(N, "カフェに{人|ひと}が{四人|よにん}います。", "There are four people in the café."),
      L(A, "すみません、{水|みず}を{二本|にほん}ください。", "Excuse me, two bottles of water, please."),
      L(N, "{駅|えき}にかさが{十本|じゅっぽん}ありました。", "There were ten umbrellas at the station.")
    ],
    pitfalls: [
      ["父 and お父さん", "わたしのお{父|とう}さん to a teacher or a stranger sounds childish. Say {父|ちち}. Among friends you will hear うちのお{父|とう}さん all the same."],
      ["お元気ですか, not わたしはお元気です", "The お is respect for the other person. About yourself or your own family, say {元気|げんき}です."],
      ["よにん", "Four people is よにん: not よんにん, and not しにん, which means a dead person."],
      ["No “have”", "Japanese says that they exist: {妹|いもうと}がいます. Living things take います, so not {妹|いもうと}があります."],
      ["Sisters come in two sizes", "There is no everyday word for just “a sister” or “a brother”. You have to say older or younger. For all of them together, say {兄弟|きょうだい}, “brothers and sisters”."],
      ["本, and a book", "{本|ほん} the counter never counts books. Books take {冊|さつ}; pens and bottles take {本|ほん}."]
    ],
    culture: [
      ["How to ask", "ご{家族|かぞく}は{何人|なんにん}ですか and {何人家族|なんにんかぞく}ですか are ordinary small talk once you know someone a little. People usually answer with the number and then the list, themselves last."],
      ["The youngest names the rest", "In many homes everyone is called what the youngest child calls them. So a mother may call her own husband お{父|とう}さん, and her eldest son お{兄|にい}ちゃん."]
    ],
    passage: { title: "Akari's family", lines: [
      L(M, "あかりさんは{何人|なんにん}{家族|かぞく}ですか。", "How many are there in your family, Akari?"), L(A, "{四人|よにん}{家族|かぞく}です。{父|ちち}と{母|はは}と{姉|あね}とわたしです。", "There are four of us: my father, my mother, my older sister and me."),
      L(M, "お{姉|ねえ}さんは{学生|がくせい}ですか。", "Is your sister a student?"), L(A, "はい。{今|いま}、イギリスにいます。{歌|うた}がとても{上手|じょうず}ですよ。", "Yes. She's in Britain now. She's a very good singer, you know."),
      L(M, "お{父|とう}さんも{絵|え}が{好|す}きですか。", "Does your father like drawing too?"), L(A, "いいえ、{父|ちち}はしゃしんが{好|す}きです。{絵|え}は{母|はは}がとても{上手|じょうず}です。", "No, my father likes photography. My mother is the one who draws very well.")
    ], q: { q: "Who is good at drawing?", options: ["Akari's father", "Akari's mother", "Akari's older sister", "Makoto"], a: 1, why: "{絵|え}は{母|はは}がとても{上手|じょうず}です. Her father likes photography, and her sister is good at singing." } },
    shadow: [L(A, "{四人|よにん}{家族|かぞく}です。", "There are four of us in my family."), L(Y, "{兄|あに}が{二人|ふたり}います。", "I have two older brothers."), L(M, "お{母|かあ}さんはお{元気|げんき}ですか。", "Is your mother well?")],
    go: "words, four kanji, two counters and four patterns · about 18 minutes"
  });

  /* ================= 5.6 ================= */
  page("5.6", {
    media: { scene: { title: "Takoyaki or sandwiches?", bg: "ja.bg.cafe", left: Y, right: M, alt: "Makoto's café on a quiet afternoon, the week after the festival.", lines: [
      F(M, "ようたさん、サンドイッチとたこやきと、どちらが{好|す}きですか。", "Yōta, which do you like better, sandwiches or takoyaki?", "thinking"),
      F(Y, "え…たこやきのほうが{好|す}きです。", "Er… I like takoyaki better.", "troubled"),
      F(M, "そうですか。…サンドイッチのほうが{安|やす}いですよ。", "I see. …The sandwiches are cheaper, you know.", "troubled"),
      F(Y, "でも、まことさんのコーヒーは{世界|せかい}でいちばんおいしいです！", "But your coffee is the best in the world!", "happy"),
      F(M, "ありがとうございます。…{水|みず}ですよ、それは。", "Thank you. …That's water, though.", "happy", { yota: "surprised" })
    ] } },
    hook: [{ p: "Makoto went back to sandwiches after the festival, and wants to know if he was right. Which of two is どちら; the winner takes のほうが; the champion of them all is いちばん. Press the text box to move through the scene." }],
    core: [
      { p: "Japanese adjectives have no “-er” and no “-est”. The words around them do the comparing, and the adjective stays as it is." },
      { table: { head: ["You want to say", "Pattern", "Example"], rows: [
        ["A is faster than B", "ＡはＢより〜", "ひこうきはでんしゃより{速|はや}いです。"],
        ["A is the faster of the two", "ＢよりＡのほうが〜", "でんしゃよりひこうきのほうが{速|はや}いです。"],
        ["Which of the two is faster?", "ＡとＢと、どちらが〜か", "ひこうきとでんしゃと、どちらが{速|はや}いですか。"],
        ["A is the fastest", "Ａがいちばん〜", "ひこうきがいちばん{速|はや}いです。"]] } },
      { p: "より goes on the loser, のほうが on the winner. Keep that straight and the order hardly matters: でんしゃよりひこうきのほうが and ひこうきのほうがでんしゃより say the same." },
      { p: "Two things or many? For two, always どちら. For three or more, the usual question words: {何|なに}, どれ, だれ, どこ, いつ." },
      { p: "Where English says “in” or “of”, the group takes で: {世界|せかい}で, {日|に}{本|ほん}で, {家族|かぞく}の{中|なか}で." }
    ],
    patterns: [
      pt("Ａは　Ｂより　〜です。", "A is more … than B.", "{今日|きょう}はきのうより{寒|さむ}いです。", "It's colder today than yesterday."),
      pt("Ｂより　Ａのほうが　〜です。", "A is more … than B: A is the winner.", "{春|はる}より{秋|あき}のほうが{好|す}きです。", "I like autumn better than spring."),
      pt("ＡとＢと、どちらが　〜ですか。", "Which is more …, A or B?", "{肉|にく}と{魚|さかな}と、どちらがいいですか。", "Which would you like, meat or fish?"),
      pt("〜で　Ｘが　いちばん　〜です。", "X is the most … in the group.", "この{店|みせ}でケーキがいちばんおいしいです。", "The cake is the best thing in this shop.")
    ],
    listen: "Listen for what より is stuck to: that one is the loser, wherever it stands in the sentence.",
    lines: [
      L(Y, "{春|はる}と{秋|あき}と、どちらが{好|す}きですか。", "Which do you like better, spring or autumn?"),
      L(A, "{秋|あき}のほうが{好|す}きです。{山|やま}がきれいです。", "I like autumn better. The mountains are beautiful."),
      L(Y, "わたしは{夏|なつ}がいちばん{好|す}きです。", "I like summer best."),
      L(M, "{東京|とうきょう}までしんかんせんで{行|い}きますか、ひこうきで{行|い}きますか。", "Will you go to Tokyo by bullet train or by plane?"),
      L(A, "しんかんせんで{行|い}きます。ひこうきはあまり{好|す}きじゃないです。", "By bullet train. I'm not very fond of planes."),
      L(M, "わたしの{自転車|じてんしゃ}はとても{遅|おそ}いです。バスのほうが{速|はや}いです。", "My bicycle is very slow. The bus is faster."),
      L(A, "このケーキは{味|あじ}がいいですね。", "This cake tastes good, doesn't it?"),
      L(M, "はい。きのうのケーキよりおいしいです。", "Yes. It's better than yesterday's."),
      L(N, "この{町|まち}でいちばん{古|ふる}い{店|みせ}はカフェです。", "The oldest shop in this town is the café.")
    ],
    pitfalls: [
      ["より on the wrong one", "ひこうきよりでんしゃは{速|はや}いです says that trains are faster than planes. The loser takes より, whichever comes first."],
      ["Two takes どちら", "{春|はる}と{秋|あき}と、どれが… is wrong. どれ needs three or more to choose from."],
      ["Don't say いちばんの…い", "いちばん goes straight before the adjective, with no の: いちばん{高|たか}い{山|やま}."],
      ["速い and 早い", "Both are はやい. {速|はや}い is speed: a fast car. {早|はや}い is time: an early morning. {遅|おそ}い covers both “slow” and “late”."],
      ["“Not as … as”", "より can't say it. きのうより{寒|さむ}くないです is not the usual way to say “not as cold as yesterday”: that takes another word, ほど, which comes later. Turn it round instead: きのうのほうが{寒|さむ}かったです."]
    ],
    culture: [
      ["Four seasons", "The seasons are a favourite topic of small talk. {春|はる} brings the cherry blossom, {秋|あき} the red leaves, and people travel a long way to see both. {食欲|しょくよく}の{秋|あき}, “autumn, the season of appetite”, is a set phrase."],
      ["どちらでもいいです", "Asked to choose, people often answer どちらでもいいです, “either is fine”. It is meant politely, but to a host who really wants to know, a clear 〜のほうがいいです is kinder."]
    ],
    passage: { title: "A trip in autumn", lines: [
      L(A, "{秋|あき}に、{家族|かぞく}と{旅行|りょこう}をします。{山|やま}と{海|うみ}と、どちらがいいですか。", "I'm going on a trip with my family in the autumn. Which is better, the mountains or the sea?"), L(M, "{秋|あき}は{山|やま}のほうがいいですよ。とてもきれいです。", "In autumn the mountains are better. They're very beautiful."),
      L(Y, "わたしは{海|うみ}のほうが{好|す}きです。{魚|さかな}がおいしいです。", "I like the sea better. The fish is delicious."), L(A, "ようたさんは、{何|なに}がいちばん{好|す}きですか。", "What do you like best, Yōta?"),
      L(Y, "ごはんです！{母|はは}の{料理|りょうり}が{世界|せかい}でいちばんおいしいです。", "Food! My mother's cooking is the best in the world."), L(A, "…じゃあ、{山|やま}へ{行|い}きます。", "…Right, I'm going to the mountains.")
    ], q: { q: "Why does Makoto recommend the mountains?", options: ["They are cheaper than the sea.", "They are beautiful in autumn.", "They are nearer than the sea.", "The food there is the best."], a: 1, why: "{秋|あき}は{山|やま}のほうがいいですよ。とてもきれいです. The food is Yōta's reason, and he prefers the sea." } },
    shadow: [L(A, "{春|はる}より{秋|あき}のほうが{好|す}きです。", "I like autumn better than spring."), L(M, "どちらがいいですか。", "Which would you like?"), L(Y, "{世界|せかい}でいちばんおいしいです！", "It's the best in the world!")],
    go: "words, three kanji and four patterns, and unit F5 is complete · about 18 minutes"
  });
})();

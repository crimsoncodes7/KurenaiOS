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
      L(Y, "この{本|ほん}はつまらなかったです。", "This book was boring."),
      L(A, "その{本|ほん}ですか。わたしはおもしろかったですよ。", "That one? I found it interesting."),
      L(Y, "しゅくだいはやさしかったです！", "The homework was easy!"),
      L(Y, "でも、わたしのケーキはまずかったです。", "But my cake was awful."),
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
})();

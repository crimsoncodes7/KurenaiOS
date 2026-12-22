/* Kurenai OS — data/content/mind-y1d.js
   Mind · Psychology · Y1.U2, Learning on purpose: Y1.14 to Y1.16 (docs/mind-plan.md §2.1). AUTHORED and original.
   Two lessons on the six-page contract and the unit's checkpoint, in F2's shape (js/data/content/mind-f2.js
   says what each part is). Every study is named with its evidence mark; every score, plan and pupil
   outside a study is invented. */
(function () {
  "use strict";
  var M = window.KOS_MIND;
  if (!M) return;
  var C = M.concept, L = M.lesson;
  function R(id, routes) { M.CONCEPTS[id].routes = routes; }
  function judge(text, ask, reason, other, limit) {
    return { "case": text, q: ask, rubric: [{ k: "reason", t: reason }, { k: "other", t: other }, { k: "limit", t: limit }] };
  }
  function c(t, keys, next, took) { return { t: t, keys: keys, next: next, took: took }; }
  function q(who, face, say, choices, other) { return { who: who, face: face, say: say, choices: choices, other: other }; }
  function end(who, face, say) { return { end: true, who: who, face: face, say: say }; }

  /* ================= Y1.14 Myths that will not die ================= */
  C({ id: "learning-styles", name: "Learning styles", lesson: "Y1.14", gist: "The claim that you learn more when teaching matches your own style, such as visual or auditory.",
    keyPoints: ["People do have preferences for how they take things in", "The myth is the next step: that you learn more when teaching matches your style", "Tested fairly, matching has not reliably helped", "Fit the method to the material, not to a type of person"],
    cards: [["What does the learning styles claim say, exactly?", "That you learn more when teaching matches your own style, such as visual or auditory. Having a preference is not the claim."],
      ["What result would show that matching teaching to a style works?", "Each group learns most from its own method. If one method is best for everybody, that shows nothing about styles."],
      ["Preference and learning style: what is the difference?", "A preference is what you like. A learning style claims that you also learn more that way.", "distinction"]],
    links: [{ to: "fluency-illusion", type: "kept alive by" }, { to: "random-assignment", type: "tested by" }, { to: "deliberate-practice", type: "another half-truth" }] });
  C({ id: "deliberate-practice", name: "Deliberate practice", lesson: "Y1.14", gist: "Working on one thing you can't do yet, with quick feedback, then correcting it.",
    keyPoints: ["It aims at one thing you can't do well yet", "It needs quick feedback, so that you can correct it and try again", "Repeating what is already easy teaches you much less", "It matters a great deal, but no number of hours makes an expert"],
    cards: [["What makes practice deliberate?", "It aims at one thing you can't do well yet, and quick feedback lets you correct it and try again."],
      ["What is wrong with \"10,000 hours makes you an expert\"?", "The number was an average for one group of violinists. People reach the top with very different totals, and what fills the hours matters."]],
    links: [{ to: "feedback", type: "needs" }, { to: "desirable-difficulty", type: "feels like" }, { to: "learning-styles", type: "another half-truth" }] });
  R("learning-styles", {
    apply: [{ q: "In a study, both \"visual\" and \"auditory\" learners remembered a map better by looking at it than by hearing it described. What does that show?", options: ["Most people turn out to be visual learners", "A map is easier to learn by looking", "Auditory learners need better descriptions"], a: 1,
      why: ["It would look the same if nobody had a style at all. The map is what favours looking.", "One method won for both groups. That is about the material, not about types of people.", "Better descriptions might help everybody a little. Nothing here singles out one group."] }],
    evaluate: judge("A school buys a learning styles quiz for every new pupil. \"Even if matching does nothing,\" the head says, \"it gets them thinking about how they learn. And they enjoy it.\"",
      "Is the quiz worth having?",
      "Takes a side, and gives a reason that goes beyond \"it is a myth\"",
      "Gives the head's best point its due",
      "Says what would change your mind, or how the quiz could be used without harm") });
  R("deliberate-practice", {
    explain: { q: "Explain to a friend why two people can practise for the same number of hours and end up far apart." },
    apply: [{ q: "Two friends each have an hour for chess. Kemi plays ten fast games. Jo plays two games, then works through each mistake with a stronger player. Whose hour is deliberate practice?", options: ["Kemi's: she plays more games", "Both: an hour is an hour of chess, however you spend it", "Jo's: she works on her mistakes"], a: 2,
      why: ["More games, but nothing tells her which moves were wrong, so the same mistakes can come back.", "The clock can't tell them apart. What they do in the hour can.", "One weak point at a time, feedback straight away, then another try. That is the pattern."] }],
    evaluate: judge("A coach tells every new swimmer: \"Talent is an excuse. Ten thousand hours of the right practice would take any one of you to the very top.\"",
      "Should the coach say that?",
      "Takes a side, and says what practice can and can't promise",
      "Gives the best reason for the other side: what the speech does well, or what harm it does",
      "Names a swimmer, or a goal, for whom your answer would change") });
  L({ id: "Y1.14", n: 5, unit: "Y1.U2", title: "Myths that will not die", kind: "explain",
    can: "Take a popular claim about learning, and find the part that is true and the part that was added.",
    concepts: ["learning-styles", "deliberate-practice"], main: "learning-styles", sittings: [3],
    prompt: { q: "Ren calls himself a visual learner. Explain to him what the studies found, and what he can keep." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Ren has made a poster for the study room. \"Four facts,\" he says proudly. Kurenai reads it with her pen in her hand, and doesn't put the pen down." },
        { list: ["You learn best in your own learning style.", "10,000 hours of practice makes you an expert.", "People now have a shorter attention span than a goldfish.", "Highlighting is a good way to learn a chapter."] },
        { vote: { q: "How many of Ren's four facts are true, just as he wrote them?", options: ["None", "One", "Two or three", "All four"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "A myth needs a grain of truth" },
        { p: "None of the four is true as written. But each one starts from something real. That is why they last." },
        { table: { head: ["The poster", "What is true", "What was added"], rows: [
          ["Learning styles", "You do have preferences", "Matching them makes you learn more"],
          ["10,000 hours", "Experts have practised a great deal", "That number makes an expert"],
          ["The goldfish", "Attention wanders, and screens tempt it", "It lasts a fixed number of seconds"],
          ["Highlighting", "Marked words are a bit easier to recall", "Marking a page means learning it"]] } },
        { h: "What would show that styles matter?" },
        { list: ["Sort people by style.", "Toss a coin to give each person one method: pictures or listening.", "Give everybody the same test."] },
        { p: "Matching works only if each group does best with its own method. Here are two invented results, as average scores:" },
        { table: { head: ["Result", "Visual people", "Auditory people", "So"], rows: [
          ["A", "pictures 70, listening 60", "pictures 60, listening 70", "matching works"],
          ["B", "pictures 70, listening 60", "pictures 68, listening 58", "pictures are better for everyone"]] } },
        { callout: { t: "Result B fools people", body: "The visual group did do better with pictures, so they feel sure of their style. But the other group did too. Always ask what happened to the others." } },
        { h: "Hours of what?" },
        { list: ["Deliberate practice takes one thing you can't do yet.", "You try it, find out at once what went wrong, and try again.", "Playing the song you already play well is pleasant. It teaches you far less."] },
        { concepts: ["learning-styles", "deliberate-practice"] }
      ] },
      { t: "The case", blocks: [
        { h: "Learning styles: a popular idea that keeps failing its test" },
        { evidence: { tag: "failed", t: "Matching doesn't reliably help", body: "A 2008 review found hardly any studies that could test the claim fairly, and several of those contradicted it. A later fair test gave adults a book to hear or to read: their preferred way made no reliable difference, that day or two weeks later. A 2024 pooling of 21 studies did find a small average gain. But the pattern that matching needs, result A, turned up in only about a quarter of the measures, and the studies were weak.", src: "Pashler, McDaniel, Rohrer & Bjork 2008; Rogowsky, Calhoun & Tallal 2015; Clinton-Lisell & Litzinger 2024" } },
        { p: "Most teachers believe it all the same. Across surveys in 18 countries, about 89% of the educators asked said that matching works (Newton & Salvi 2020)." },
        { h: "10,000 hours: an average that became a promise" },
        { evidence: { tag: "debated", t: "Practice matters. How much is argued over", body: "In 1993 the best student violinists at one academy had practised more than the good ones, and the good ones more than the rest. A 2019 repeat with 39 violinists agreed about the rest, but the best had not practised reliably more than the good. Pooled across many studies, practice went with about 26% of the differences in skill in games, 21% in music and 18% in sport. Ericsson replied that such totals mix in practice that wasn't deliberate.", src: "Ericsson, Krampe & Tesch-Römer 1993; Macnamara, Hambrick & Oswald 2014; Macnamara & Maitra 2019; reply, Ericsson & Harwell 2019" } },
        { h: "The goldfish: a number with nobody behind it" },
        { list: ["In 2015 a company's marketing report said that our attention span had fallen to eight seconds, and that a goldfish's is nine.", "The report took both numbers from a statistics website. Reporters who went looking could not find a study behind either.", "How long you attend depends on what you are doing. There is no single span to measure."] },
        { evidence: { tag: "robust", t: "Goldfish can learn, and remember", body: "Goldfish learned to press a lever for food. Then the lever paid out for only one hour a day, always the same hour. They came to press as if they expected that hour, and went on doing it for some days after the food stopped.", src: "Gee, Stephenson & Wright 1994" } },
        { h: "Highlighting: a little, not a lot" },
        { evidence: { tag: "debated", t: "Weak by itself", body: "A review of ten study methods rated highlighting low, and testing yourself and spreading study out high. A later pooling of 36 papers was a bit kinder: marking a text helped people remember it a little, but did less for understanding it.", src: "Dunlosky, Rawson, Marsh, Nathan & Willingham 2013; Ponce, Mayer & Méndez 2022" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"But it works for me\"" },
        { p: "The best case for keeping your style:" },
        { list: ["You enjoy it, so you study for longer. That is worth something.", "The studies are about averages. You might be an exception.", "Switching between pictures and words can help anyone."] },
        { p: "What it leaves out:" },
        { list: ["Liking a method, and finding it easy, can feel like learning. Only a test a few days later can tell.", "A label can close doors. \"I'm visual\" is a poor reason to skip a listening exam.", "Some material picks its own method. Everybody needs to see a map and hear an accent."] },
        { h: "\"So practice is a myth too?\"" },
        { p: "No. The good half of the 10,000 hours story is that skill is built. Keep that. Drop the promise, and drop the number." },
        { callout: { t: "Four questions for the next poster", body: "Who measured it? Compared with what? How big was the difference? And if there is an exact number, where did it come from?" } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "Which result would show that matching teaching to a style works?", options: ["Each group learns most from its own method", "Both groups learn most from the very same method", "Most people say which method they prefer"], a: 0,
        why: ["The two groups would need different methods to do their best. That is what the claim says.", "Then that method is simply better. The style made no difference.", "That shows that people have preferences. Nobody doubts it, and it isn't the claim."] },
      { q: "Apply · Ren's Japanese test has a listening part. He calls himself a visual learner, so he plans to study it with drawings. What would you tell him?", options: ["Good: play to your strength", "Listen: that is what the test asks", "Take a proper style quiz before you decide"], a: 1, apply: true, concept: "learning-styles",
        why: ["Drawings may help him remember a word. They can't train his ear.", "The skill is hearing it, so he has to practise hearing it. That goes for everyone.", "A quiz would tell him what he likes. The listening part would still be there."] },
      { q: "Apply · A pianist always stumbles at bar 12. She has half an hour. Which plan is deliberate practice?", options: ["Play the whole piece through three times", "Play the pieces she already knows, to warm up well", "Work slowly on bar 12, and check each try"], a: 2, apply: true, concept: "deliberate-practice",
        why: ["Most of that time goes on bars she can already play, and she stumbles through bar 12 three times.", "Pleasant, and fine as a warm-up. It does nothing about bar 12.", "One weak spot, a check on every try, then another go."] },
      { q: "An article says, \"Teenagers can now focus for only 65 seconds.\" What should you ask first?", options: ["Who measured it, doing what?", "How does that compare with a goldfish's attention?", "What can we do to get it back up?"], a: 0,
        why: ["Attention depends on the task. Without a study and a task, the number means nothing.", "That swaps one number without a source for another.", "That takes the number as true. Find out first whether there is anything to fix."] },
      { q: "Apply · \"I've driven to work every day for twenty years. That's thousands of hours, so I must be an expert driver.\" What is missing?", options: ["A few thousand more hours at the wheel", "Nothing: that is a great deal of practice", "Work on what he does badly"], a: 2, apply: true, concept: "deliberate-practice",
        why: ["More of the same trip would mostly add more of the same driving.", "It is a lot of repeating. Once a drive is easy, it stops teaching him much.", "He needs something he can't do well yet, and somebody or something to tell him how it went."] }
    ],
    stories: "Give your world a proverb that everybody repeats and nobody has checked. Let the grain of truth in it help your hero once, early on. Then let the part that was added let them down.",
    ref: "Learning styles: preferences are real, matching has not been shown to help. Deliberate practice: one weak point, quick feedback, again; no magic number. For any claim, ask who measured it, and compared with what.",
    dialogue: { id: "Y1.14", title: "The visual learner", start: "a",
      nodes: {
        a: q("ren", "serious", "I'm a visual learner. I did a quiz and everything. So why do you keep giving me things to read aloud?", [
          c("A quiz only shows what you like.", ["quiz", "like", "prefer", "only"], "b1", "You told Ren that a quiz measures what he likes."),
          c("Fair enough. Let's use pictures, then.", ["fair", "picture", "use"], "b2", "You let Ren keep to pictures."),
          c("Because the exam has a speaking part.", ["exam", "speaking", "part", "because"], "b1", "You pointed at what the exam asks for.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("ren", "sceptical", "But last week I drew the water cycle, and I remembered all of it. Doesn't that prove it?", [
          c("Would a listener have drawn it and done well too?", ["listener", "too", "others", "everyone"], "c", "You asked how other people would have done with the drawing."),
          c("It shows that drawing worked that time.", ["shows", "time", "worked", "once"], "c", "You took one good result as one good result."),
          c("Maybe it does prove it.", ["maybe", "does", "prove"], "c", "You thought Ren might have a point.")],
          c("", [], "c", "You weighed Ren's one good result.")),
        b2: q("kurenai", "curious", "And how will he learn to hear the difference between two sounds from a picture?", [
          c("He can't. He'll have to listen.", ["cant", "listen", "hear"], "c", "You saw that some material picks its own method."),
          c("He could draw the shape of the mouth.", ["draw", "mouth", "shape"], "c", "You found a use for a picture, even for a sound.")],
          c("", [], "c", "You tried to learn a sound from a picture.")),
        c: q("kurenai", "thinking", "Suppose he wanted to find out whether pictures are really better for him. What would you have him do?", [
          c("Learn half each way, then test both later.", ["half", "test", "both", "later"], "e1", "You designed a fair test: half each way, then the same quiz later."),
          c("Ask himself which way felt easier.", ["felt", "easier", "ask", "feel"], "e2", "You let the feeling of ease decide."),
          c("Nothing. He should do what he enjoys.", ["nothing", "enjoy", "fun"], "e2", "You said that enjoying it was reason enough.")],
          c("", [], "e1", "You thought of a way to find out.")),
        e1: end("ren", "conceding", "Half in pictures, half aloud, and a quiz on Friday. Fine. But if the pictures win, I'm framing the poster."),
        e2: end("kurenai", "thinking", "Then he'll study happily, and that counts. But easy and learned are different things, and Friday's quiz only asks about one of them.")
      } }
  });
  M.spine();
})();

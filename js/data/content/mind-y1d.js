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
        { evidence: { tag: "debated", t: "Practice matters. How much is argued over", body: "In 1993 the best student violinists at one academy had practised more than the good ones, and the good ones more than the rest, by their own estimates. A 2019 repeat with 39 violinists agreed about the rest, but the best had not practised reliably more than the good. Pooled across many studies, practice went with about 24% of the differences in skill in games, 23% in music and 20% in sport. That is a link, not proof of a cause: people who do well may choose to practise more. Ericsson replied that such totals mix in practice that wasn't deliberate.", src: "Ericsson, Krampe & Tesch-Römer 1993; Macnamara, Hambrick & Oswald 2014, corrected 2018; Macnamara & Maitra 2019; reply, Ericsson & Harwell 2019" } },
        { h: "The goldfish: a number with nobody behind it" },
        { list: ["In 2015 a company's marketing report said that our attention span had fallen to eight seconds, and that a goldfish's is nine.", "The report took both numbers from a statistics website. Reporters who went looking could not find a study behind either.", "How long you attend depends on what you are doing. There is no single span to measure."] },
        { evidence: { tag: "robust", t: "Goldfish can learn, and remember", body: "Goldfish learned to press a lever for food. Then the lever paid out for only one hour a day, always the same hour. They came to press as if they expected that hour, and went on doing it for some days after the food stopped. It is one small study, but fish have been shown to learn in many others.", src: "Gee, Stephenson & Wright 1994; review, Brown 2015" } },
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
    ref: "Learning styles: preferences are real, matching has not reliably helped. Deliberate practice: one weak point, quick feedback, again; no magic number. For any claim, ask who measured it, and compared with what.",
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

  /* ================= Y1.15 Worth remembering? (contested: a position) ================= */
  C({ id: "cognitive-offloading", name: "Cognitive offloading", lesson: "Y1.15", gist: "Letting something outside your head do some of the thinking or remembering.",
    keyPoints: ["Something outside your head does part of the work: a list, a phone, your fingers", "It frees your mind for the task in front of you", "What you hand over, you tend to remember less well", "If you set out to remember it anyway, you can win much of that back"],
    cards: [["What is cognitive offloading?", "Letting something outside your head do part of the thinking or remembering, such as a list, a calculator or a phone."],
      ["What does offloading give you, and what does it cost?", "It frees your mind for the task in hand. What you handed over tends to be remembered less well."],
      ["You want to use notes and still remember what is in them. What helps?", "Decide that you mean to remember it, and test yourself without the notes. Storing it won't do that for you."]],
    links: [{ to: "working-memory", type: "takes a load off" }, { to: "background-knowledge", type: "can't replace" }, { to: "fluency-illusion", type: "can feed" }] });
  C({ id: "background-knowledge", name: "Background knowledge", lesson: "Y1.15", gist: "What you already know about a subject, which new things have to be understood through.",
    keyPoints: ["It is what you already know before you read, hear or look something up", "New things make sense by joining on to it", "It tells you what to look up, and whether to believe what you find", "It has to be in your head at the moment you need it"],
    cards: [["Why does background knowledge help you to understand a text?", "New things join on to what you know, and you can fill in what the writer left out."],
      ["Why can't a search fully replace background knowledge?", "You need some knowledge to know what to ask, to follow the answer, and to judge whether it is any good."]],
    links: [{ to: "schema", type: "is built into" }, { to: "chunking", type: "makes possible" }, { to: "cognitive-offloading", type: "limits" }] });
  R("cognitive-offloading", {
    explain: { q: "Explain to a friend what you gain and what you lose when your phone remembers something for you." },
    apply: [{ q: "Sana is following a long recipe. She keeps losing her place, because she is trying to hold every step in her head. She doesn't need to know it by heart. What should she do?", options: ["Prop the recipe up and tick off the steps", "Learn the recipe properly before she starts to cook", "Try harder to concentrate on each step"], a: 0,
      why: ["Nothing is lost: she never needed to remember it. Now her mind is free for the cooking.", "That works, but it is a lot of effort for something she doesn't want to keep.", "She is already concentrating. The trouble is how much she is trying to hold at once."] }] });
  R("background-knowledge", {
    explain: { q: "Explain to a friend why somebody who can look up every word may still not understand a page." },
    apply: [{ q: "A strong reader who has never sailed and a weaker reader who sails every week both read a page about a boat race. Who is likely to follow the race better?", options: ["The strong reader, because reading is reading", "The sailor, who can picture it", "Neither: they have the same page in front of them"], a: 1,
      why: ["Reading skill helps a great deal. But the page will leave out what every sailor knows.", "Each sentence joins on to something the sailor has already seen. That can make up for weaker reading.", "The page is the same. What they bring to it isn't."] }] });
  L({ id: "Y1.15", n: 6, unit: "Y1.U2", title: "Is it worth remembering what you can look up?", kind: "contested",
    can: "Say what looking things up can and can't do for you, and take a position on what is worth keeping in your head.",
    concepts: ["cognitive-offloading", "background-knowledge"], main: "background-knowledge", sittings: [2],
    prompt: { q: "Is it worth remembering what you can look up?", options: ["Yes: you can't think with what isn't in your head", "Only the basics: look up the rest", "Mostly no: learn to search and to judge instead", "It depends how often, and how fast, you need it"] },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "\"Why would anyone learn dates?\" Ren holds up his phone. \"Every date there is, in my pocket.\" Kurenai doesn't look up from her book. \"Then ask it something about the year 1600.\" Ren gets his thumbs ready. Then he stops. \"…Ask it what?\"" },
        { vote: { q: "Suppose you could look anything up in five seconds, anywhere. How much would still be worth knowing by heart?", options: ["Almost nothing", "Only what I need in a hurry", "Quite a lot", "As much as now"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Handing it over" },
        { p: "A shopping list, a calculator, an alarm, counting on your fingers. Each lets something outside your head do part of the work. That is cognitive offloading." },
        { table: { head: ["What you gain", "What you pay"], rows: [["Your mind is free for the task in hand", "You tend to remember less of what you handed over"], ["It doesn't forget, or get tired", "It isn't there in an exam, or with a flat battery"], ["It can hold far more than you can", "You have to know what to ask it for"]] } },
        { callout: { t: "An old worry", body: "In one of Plato's dialogues, Socrates tells a story in which writing is accused of making people forgetful. We know about the worry because Plato wrote it down." } },
        { h: "What knowing already does" },
        { p: "Read this once:" },
        { callout: { t: "From a match report", body: "With one wicket left, the better batter turned down an easy run." } },
        { list: ["If you know cricket, you see why at once. One run would put the weaker batter in to face the next ball.", "If you don't, you may know every word and still be lost.", "You can look up \"wicket\" and still not see it. What is missing is something the writer thought you knew."] },
        { p: "That is background knowledge: what you already know, which everything new has to be understood through." },
        { concepts: ["cognitive-offloading", "background-knowledge"] }
      ] },
      { t: "The case", blocks: [
        { h: "What you hand over, you tend to lose" },
        { evidence: { tag: "robust", t: "Hand it over, and less stays", body: "People wrote down lists of words, and had their lists beside them at each test. Before the last test the lists were taken away. Those who had been warned remembered about half the words. Those who had counted on the list remembered little more than a third. A copying task found the same kind of loss. But when people there had to lean on the model, and knew that a memory test was coming, almost all of the loss went away.", src: "Kelly & Risko 2019; Grinschgl, Papenmeier & Meyerhoff 2021" } },
        { evidence: { tag: "debated", t: "Does taking a photo do the same?", body: "Sometimes. Museum visitors remembered less about objects they had photographed whole than about objects they had only looked at. But people who chose their own shots remembered more of what they saw, and less of what they heard. And after an online lecture, students remembered the slides they had photographed better than the others.", src: "Henkel 2014; Barasch, Diehl, Silverman & Zauberman 2017; Ditta, Soares & Storm 2022" } },
        { evidence: { tag: "debated", t: "\"The computer will remember it\"", body: "In 2011, people who typed facts into a computer remembered fewer of them if they thought the computer would keep them. Another experiment in that paper, on whether hard questions bring computers to mind, did not work when a larger team repeated it in 2018. The saving result did come back in 2021, but only when people had seen for themselves that the saving worked.", src: "Sparrow, Liu & Wegner 2011; Camerer and colleagues 2018; Schooler & Storm 2021" } },
        { h: "But handing over can help" },
        { evidence: { tag: "debated", t: "Save it, and learn the next thing better", body: "People studied one list of words, then another. When they could save the first list before going on, they remembered more of the second. Other teams have found this too, but not with every way of running the test.", src: "Storm & Stone 2015; Runge, Frings & Tempel 2021; Tsai and colleagues 2023" } },
        { h: "And knowing helps you to understand" },
        { evidence: { tag: "robust", t: "Weak readers who knew the game", body: "Sixty-four pupils read about part of a baseball game, then acted it out with figures on a model field. Those who knew baseball did better, and strong readers who didn't know it did no better than weak readers who didn't. That is one small study with one text. A review of 23 studies of younger pupils agrees that knowledge helps, by an amount that depends on the text and the reader.", src: "Recht & Leslie 1988; review, Smith, Snow, Serry & Hammond 2021" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "The best case for looking it up" },
        { list: ["Time is short. An hour spent on facts you can find is an hour not spent on using them.", "Memory makes mistakes. A good reference makes fewer, and can be corrected.", "Pilots use checklists and cooks use recipes. Nobody thinks less of them."] },
        { h: "The best case for remembering" },
        { list: ["Ideas can only meet in your head if they are both in there.", "You need to know something to ask a good question, and to notice a bad answer.", "Looking up one thing is quick. Looking up every third thing on a page isn't reading any more."] },
        { evidence: { tag: "debated", t: "Finding it can feel like knowing it", body: "After looking up explanations online, people thought they could explain other, unrelated things better than people who hadn't searched. Later teams found extra confidence after searching too, though not when the results were held back for 25 seconds.", src: "Fisher, Goddu & Keil 2015; Ward 2021; Eliseev & Marsh 2023" } },
        { callout: { t: "Where they really disagree", body: "Both sides use lists, and both sides know things. The argument is about which knowledge you think WITH, and which you only need to find. Where would you draw that line in your own subject?" } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "Which of these is cognitive offloading?", options: ["Forgetting a name as soon as you hear it", "Learning a phone number by saying it over", "Setting an alarm for the end of a break"], a: 2,
        why: ["That is just forgetting. Nothing outside your head is keeping the name for you.", "That is the opposite: you are putting it into your own head.", "The alarm watches the clock, so your mind is free for something else."] },
      { q: "Apply · Ren and Kurenai each go to buy the same ten things. Ren types his list into his phone and thinks no more of it. Kurenai has no phone with her, and knows it. In the shop, Ren's battery dies. Who is likely to remember more?", options: ["Ren: typing it out fixed it in his mind", "Kurenai: she knew she'd have to", "Neither: they were sent for the same things"], a: 1, apply: true, concept: "cognitive-offloading",
        why: ["Writing a thing down can help, if you mean to keep it. He was counting on the phone to do that.", "The studies find the same. People who count on having a list remember less of it without one.", "The things are the same. What each of them did to remember them isn't."] },
      { q: "Apply · You are writing about why a war began, and you know nothing about the period. You can look up any fact you like. What will you miss most?", options: ["Knowing which facts to ask for", "The exact date on which it was declared", "How to spell the names of the generals"], a: 0, apply: true, concept: "background-knowledge",
        why: ["A search answers questions. It takes some knowledge to have the right ones.", "One search will find it. That is what looking things up is good at.", "Easy to look up, and it matters least of the three."] },
      { q: "Apply · Dev is learning how to plan a fair experiment. He can do long division well, but the sums keep making him lose the thread of the plan. Should he use a calculator?", options: ["No: what you hand over is lost for good", "Yes, but only after doing each sum by hand", "Yes: the sums aren't what he is learning"], a: 2, apply: true, concept: "cognitive-offloading",
        why: ["What he may not remember is the answers to these few sums. He doesn't need to.", "Then his mind is just as busy as before, and the calculator has saved him nothing.", "He hands over the part he can already do, and his mind is free for the plan."] },
      { q: "Apply · Mira looks up every unknown word in an article on chess, and still can't follow it. Why, most likely?", options: ["Her dictionary gave the wrong meanings", "The writer left out what players know", "She should have read it faster"], a: 1, apply: true, concept: "background-knowledge",
        why: ["Possible, but even perfect meanings wouldn't tell her why a move was brave.", "Writers skip what they think you know. No single word marks the gap, so she can't look it up.", "Speed isn't the trouble. She is missing something that isn't on the page."] }
    ],
    stories: "A society where a machine remembers everything has one person who still knows things by heart. Don't let the machine break. Let it give a perfect answer to the wrong question, and let your character be the only one who notices.",
    ref: "Offloading: hand part of the work to a list or a phone. It frees your mind, and less of it stays. Background knowledge: what new things are understood through. Keep what you think with; look up what you only need to find.",
    dialogue: { id: "Y1.15", title: "Every date in my pocket", start: "a",
      nodes: {
        a: q("ren", "amused", "I have every fact in the world in my pocket. Tell me one good reason to learn any of them.", [
          c("You won't know what to ask.", ["ask", "wont", "question"], "b1", "You said that you need to know something before you can ask."),
          c("There isn't one. Save your energy.", ["isnt", "save", "energy", "none"], "b2", "You agreed that there was no need to learn facts."),
          c("Your battery will die one day.", ["battery", "die", "flat", "phone"], "b2", "You said that a phone can let you down.")],
          c("", [], "b1", "You gave Ren a reason of your own.")),
        b1: q("ren", "thinking", "I can ask it what to ask! \"What matters about the year 1600?\" There. Done.", [
          c("How will you tell if the answer is any good?", ["good", "tell", "judge", "true"], "c", "You asked how he would judge the answer."),
          c("That's a decent start, actually.", ["decent", "start", "actually"], "c", "You gave Ren credit for a good first question.")],
          c("", [], "c", "You looked at what Ren's search would give him.")),
        b2: q("kurenai", "curious", "Say your phone never lets you down. You're reading, and every line has something you don't know. How does that go?", [
          c("Slowly. I'd lose the thread.", ["slow", "thread", "lose", "lost"], "c", "You saw that looking everything up breaks the thread."),
          c("Fine. I'd look each one up.", ["fine", "each", "look"], "c", "You were happy to look up every line.")],
          c("", [], "c", "You imagined reading with nothing in your head.")),
        c: q("kurenai", "thinking", "So where would you draw the line? What goes in your head, and what stays in the phone?", [
          c("In my head: whatever I use all the time.", ["use", "time", "often", "head"], "e1", "You kept what you use all the time, and left the rest."),
          c("In my head: what I need to understand the rest.", ["understand", "rest", "need"], "e1", "You kept what makes the rest make sense."),
          c("As little as possible in my head.", ["little", "possible", "nothing"], "e2", "You kept as little as you could.")],
          c("", [], "e1", "You drew your own line.")),
        e1: end("kurenai", "pleased", "Good. Then you're not choosing between a head and a phone. You're choosing what each of them is for."),
        e2: end("ren", "surprised", "Even I'd keep more than that! If my head is empty, who's reading the answers?")
      } }
  });

  /* ================= Y1.16 Checkpoint: repair a study plan ================= */
  L({ id: "Y1.16", n: 7, unit: "Y1.U2", title: "Checkpoint: repair a study plan", kind: "checkpoint",
    can: "Find what is wrong with a study plan, repair it without adding an hour, and say what your repair can't promise.",
    concepts: [], main: null,
    pages: [
      { t: "Tomo's plan", blocks: [
        { h: "Fourteen days, three topics, twelve hours" },
        { story: "Tomo has a physics test in fourteen days: circuits, waves and forces, all in one paper, with no notes allowed. He can spare twelve hours. He puts his plan on the table with a flourish. \"It's a good plan,\" he says. \"I like it already.\" Kurenai reads it twice. \"It is a very comfortable plan,\" she says." },
        { table: { head: ["When", "What Tomo will do", "Why, he says"], rows: [
          ["Days 1 to 10", "Nothing yet", "\"I'd only forget it before the test.\""],
          ["Day 11", "Circuits, 4 hours", "\"One topic at a time, so I don't mix them up.\""],
          ["Day 12", "Waves, 4 hours", "\"Same again.\""],
          ["Day 13", "Forces, 4 hours", "\"Freshest for the day after!\""],
          ["Day 14", "The test", "\"Easy.\""]] } },
        { p: "And each evening will go like this:" },
        { list: ["He highlights the chapter, then reads it three times. \"By the third time it goes straight in.\"", "He listens to talks instead of drawing the circuits. \"I'm an auditory learner.\"", "He saves the formulas on his phone. \"No point learning those.\"", "He skips the practice paper. \"I'd only get things wrong.\""] },
        { p: "Every one of his reasons has something in it. Look for what each one gets right before you repair it. You may move his twelve hours about, but you can't add to them." }
      ] }
    ]
  });
  M.checkpoint({ unit: "Y1.U2", title: "Learning on purpose · repair a study plan",
    concepts: ["testing-effect", "feedback", "spacing-effect", "interleaving", "desirable-difficulty", "metacognition", "fluency-illusion", "learning-styles", "deliberate-practice", "cognitive-offloading", "background-knowledge"],
    cards: ["testing-effect:0", "feedback:0", "spacing-effect:0", "interleaving:0", "desirable-difficulty:0", "metacognition:0", "fluency-illusion:0", "learning-styles:1", "deliberate-practice:0", "cognitive-offloading:1", "background-knowledge:1"],
    apply: [
      { q: "Tomo has twelve hours and not a minute more. Which change to his timetable would help him most?", options: ["One hour on each of twelve evenings", "The same three evenings, but a whole week earlier", "Two evenings of six hours, right before the test"], a: 0, concept: "spacing-effect",
        why: ["Still twelve hours. But now he can come back to each topic several times, after a gap.", "That leaves a week to forget in, and he still meets each topic only once.", "Even more crowded together. Some of it may last until the morning, and little for long after."] },
      { q: "He plans to read each chapter three times. What should take the place of the second and third readings?", options: ["Reading it aloud, so that he hears it as well", "Copying the key points into a neater set of notes", "Closing the book and writing what he recalls"], a: 2, concept: "testing-effect",
        why: ["He would still be going over what is in front of him, and never fetching it from memory.", "Neat notes are pleasant to own. But the book is open the whole time he makes them.", "Fetching it is what strengthens it, and what the test will ask of him. Then he opens the book to check."] },
      { q: "\"By the third time it goes straight in,\" says Tomo. What does that ease tell him?", options: ["That he will be able to recall it in the test", "That the page has become familiar", "That he is reading too fast to learn from it"], a: 1, concept: "fluency-illusion",
        why: ["That is just how it feels. But recognising a page isn't the same as producing it without one.", "Easy reading comes from having just read it. Whether he can recall it is another question, and he hasn't asked it.", "His speed isn't the trouble. The feeling would be the same if he read slowly."] },
      { q: "By day 9 he has met all three topics, but in mixed questions he keeps picking the wrong formula. What should he practise with?", options: ["A shuffled set, so that he has to choose", "A full set on circuits, then waves, then forces", "The list of formulas, written out until it is perfect"], a: 0, concept: "interleaving",
        why: ["Choosing is what he gets wrong, and only a mixed set makes him choose. The test will be mixed too.", "The heading would tell him which formula to use. He would never practise choosing.", "He would know all the formulas, and still not know which one a question wants."] },
      { q: "Tomo listens to talks about circuits because he is \"an auditory learner\". What would you tell him?", options: ["Keep to the talks: you know your own style best", "Draw the circuits, as the test will ask you to", "Switch to videos: most people are visual learners"], a: 1, concept: "learning-styles",
        why: ["He knows what he likes. The studies don't show that matching it will teach him more.", "A circuit is a drawing, whoever is learning it. He can still enjoy a talk on the way to school.", "That swaps one label for another. Choose by the material, not by a type of person."] },
      { q: "Tomo wants his phone to do some of the remembering. Which of these should he hand over to it?", options: ["The formulas, which are quick to look up", "What the symbols mean, which is in the book", "The timetable of what to study, and when"], a: 2, concept: "cognitive-offloading",
        why: ["No notes are allowed. What is on his phone will be outside the room.", "He needs those to read the questions at all, and the book stays outside too.", "A reminder does that job perfectly, and his mind is free for the physics."] },
      { q: "He gives in and tries the practice paper: 14 out of 20. What should he do with it?", options: ["Study the 6 he missed, and retry them later", "Put it away: 14 is a good score already", "Do the whole of the same paper again straight away"], a: 0, concept: "feedback",
        why: ["The wrong answers show him where to work. Trying again after a gap shows whether it worked.", "The score is the least useful part of it. The 6 misses are the part that can help him.", "With the answers fresh, he would do well, and learn mostly that he can remember for an hour."] }
    ],
    map: { claims: ["Tomo's plan will probably let him down.", "He meets each topic on one evening and never comes back to it.", "What is learnt in one go tends to fade sooner than the same hours spread out.", "He never has to answer anything until the test.", "He is giving the test a full twelve hours."],
      model: [{ t: 0, j: null, d: 0 }, { t: 1, j: "because", d: 1 }, { t: 2, j: "because", d: 2 }, { t: 3, j: "because", d: 1 }, { t: 4, j: "but", d: 1 }] },
    synthesis: { q: "Write Tomo a repaired plan for the same twelve hours, in a few bullets: what he does, when, and how he will find out what he doesn't know yet. He will say that it feels harder than his. Answer that too, and end with one thing your plan can't promise.",
      rubric: [
        { t: "Comes back to every topic at least once after a gap, and stays within twelve hours", concept: "spacing-effect", rung: "Explain" },
        { t: "Has him answer from memory first, then check", concept: "testing-effect", rung: "Explain" },
        { t: "Says why feeling harder isn't a sign that the plan is worse", concept: "desirable-difficulty", rung: "Explain" },
        { t: "Gives him a way to find out what he doesn't know that isn't just how it feels", concept: "metacognition", rung: "Evaluate" },
        { t: "Names a real limit of the plan, or something that Tomo's own plan got right", concept: "spacing-effect", rung: "Evaluate" }] }
  });
  M.spine();
})();

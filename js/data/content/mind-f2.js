/* Kurenai OS — data/content/mind-f2.js
   Mind · Foundation · F2, Evidence and belief (docs/mind-plan.md §2.3; frames 32v–32w).
   AUTHORED and original. Six lessons on the six-page contract and a checkpoint, in F1's shape
   (js/data/content/mind-f1.js says what each part is), each lesson with its own concepts and their
   routes. F2 adds these page blocks, all drawn by js/modules/mindlab.js or mindtopic.js:
     { freq: { n, base, hit, wrong, crowd, has, not, pos, neg, caption } }   a frequency tree
     { people: { base, hit, wrong, … } }      1,000 people as a picture
     { lab: { case, t } }                     the Bayes box, opened in place
     { also: { ref: "maths:S3.2", t } }       the same idea in another subject
   base is in tenths of a percent (js/labs/bayes.js). EVERY number is worked out again from its
   inputs by tools/mind_numbers_check.mjs, and every test, town and school here is invented.   */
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

  /* ================= F2.1 Belief comes in degrees ================= */
  C({ id: "credence", name: "Credence", lesson: "F2.1", gist: "How sure you are that a claim is true, from 0% to 100%.",
    keyPoints: ["A credence is how sure you are, as a number from 0% to 100%", "50% means you can't tell either way", "0% and 100% leave no room to change your mind", "A fair bet shows what your number really is"],
    cards: [["What is a credence?", "How sure you are that a claim is true, from 0% (certainly false) to 100% (certainly true)."],
      ["Why avoid a credence of exactly 0% or 100%?", "It says that no evidence could ever change your mind."],
      ["How can a bet reveal your credence?", "Swap your claim for a jar of balls. The share of winning balls at which you don't mind which you bet on is your credence."]],
    confusables: ["calibration"], links: [{ to: "calibration", type: "tested by" }, { to: "induction", type: "measures" }] });
  C({ id: "calibration", name: "Calibration", lesson: "F2.1", gist: "How well your numbers match how often you turn out right.",
    keyPoints: ["Calibration compares how sure you were with how often you were right", "Of the things you call 80% likely, about 80% should be true", "It takes many claims: one result can't show it", "Being right less often than you said is overconfidence"],
    cards: [["What does it mean to be well calibrated?", "Of the claims you give 80%, about 80% turn out true, and the same at every other level."],
      ["Credence and calibration: what is the difference?", "A credence is how sure you are of one claim. Calibration is how well your credences match the results over many claims.", "distinction"],
      ["What is overconfidence, in terms of calibration?", "Being right less often than you said you would be."]],
    confusables: ["credence"], links: [{ to: "credence", type: "tests" }] });
  R("credence", {
    evaluate: judge("A friend won't give a number. \"I either believe something or I don't,\" she says. \"Sixty percent of a belief isn't a thing.\"",
      "Should she put numbers on what she believes?",
      "Takes a side, and says what a number adds, or what it falsely suggests",
      "Gives the best point for the other side",
      "Names a belief, or a moment, where your answer would change") });
  R("calibration", {
    explain: { q: "Explain to a friend how to find out whether someone is well calibrated." },
    evaluate: judge("Two friends predict quiz scores. Noor says 60% every time and is right 60% of the time. Eli says 90% or 10%, and is right a bit less often than he says.",
      "Whose predictions would you rather have?",
      "Picks one, and says what makes those predictions more use to you",
      "Says what someone who picked the other would point to",
      "Says when, or for what decision, your choice would change") });
  L({ id: "F2.1", n: 1, unit: "F2", title: "Belief comes in degrees", kind: "explain",
    can: "Say how sure you are with a number, and test whether your numbers are any good.",
    concepts: ["credence", "calibration"], main: "credence", sittings: [2],
    prompt: { q: "Explain to a friend what a credence is, and why it shouldn't be 100%." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Chapter three of a murder mystery. \"It's the gardener,\" Ren says. \"I'm certain.\" Kurenai puts her favourite pen on the table. \"Certain enough to bet your whole manga shelf against this?\" Ren looks at the shelf. \"…Fairly certain.\"" },
        { vote: { q: "Did Ren change his mind about the gardener?", options: ["Yes, he stopped believing it", "No, he just found out how sure he was", "He never really believed it"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Belief is a dial, not a switch" },
        { list: ["You don't only believe or disbelieve. You are more or less sure.", "Your credence is how sure you are, from 0% to 100%.", "50%: you can't tell either way.", "0% or 100%: nothing could ever change your mind. Almost nothing deserves that."] },
        { h: "Find your number with a jar" },
        { p: "You win a prize in one of two ways. Pick one:" },
        { list: ["You win if it is the gardener.", "You win if you draw a red ball from a jar of 100."] },
        { table: { head: ["Red balls in the jar", "You would rather bet on", "So your credence is"], rows: [["50", "The gardener", "above 50%"], ["95", "The jar", "below 95%"], ["70", "Either: you don't mind", "about 70%"]] } },
        { callout: { t: "Why the slider here stops at 99", body: "When you take a position in Mind, the confidence slider ends at 99%. The gap to 100% is where a new reason gets in." } },
        { concepts: ["credence", "calibration"] }
      ] },
      { t: "The case", blocks: [
        { h: "Are your numbers any good?" },
        { p: "One claim can't tell you. Keep a record of many. Here is an invented one, with 20 claims at each level." },
        { table: { head: ["She said", "She was right", "So at that level she is"], rows: [["60% sure", "12 of 20, or 60%", "spot on"], ["80% sure", "14 of 20, or 70%", "a little too sure"], ["99% sure", "16 of 20, or 80%", "far too sure"]] } },
        { list: ["Well calibrated: the first two columns match.", "Overconfident: right less often than you said."] },
        { evidence: { tag: "robust", t: "\"Certain\" is often wrong", body: "People answered general-knowledge questions and said how sure they were. When they said they were certain, they were wrong far more often than certainty allows. How big the gap is depends a lot on which questions are asked.", src: "Fischhoff, Slovic & Lichtenstein 1977; on the choice of questions, Gigerenzer, Hoffrage & Kleinbölting 1991" } },
        { evidence: { tag: "robust", t: "Some people are well calibrated", body: "When experienced weather forecasters gave a chance of rain, it rained about that often. They make the same kind of forecast again and again, and soon find out whether they were right.", src: "Murphy & Winkler 1977, US forecasters" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"A number is fake precision\"" },
        { p: "Nobody can feel the difference between 71% and 72%. So why pretend?" },
        { list: ["Fair. Use round numbers: 60, 70, 80, 90.", "But 60% and 90% call for different actions, and \"probably\" hides which one you mean.", "A number can be shown to be wrong. \"Probably\" never can."] },
        { h: "Is being nearly certain enough to know?" },
        { list: ["A raffle has 1,000 tickets. You hold one. You are 99.9% sure it has lost.", "Most people still won't say \"I know it lost\" before the draw.", "So knowing may be more than having a high number. Philosophers still argue about what the extra is."] }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "Your credence that a claim is true is 50%. What does that mean?", options: ["You think it is half true", "You can't tell which way it goes", "You have decided not to believe it"], a: 1,
        why: ["The claim is still true or false. The 50% is about you, not about it.", "50% is the middle of the dial: true and false seem equally likely to you.", "Deciding it is false would be a low credence, well under 50%."] },
      { q: "A friend says she is 90% sure of each of 20 predictions. If she is well calibrated, about how many come true?", options: ["All 20", "About 18", "About 10"], a: 1,
        why: ["That would mean she was less sure than she should have been.", "90% of 20 is 18. A few misses are part of the deal.", "That is what 50% would look like. She would be badly overconfident."] },
      { q: "Apply · An app gives a 30% chance of rain. It rains. Was the app wrong?", options: ["Yes: it said it wouldn't rain", "No: rain proves that it was right", "You can't tell from one day"], a: 2, apply: true, concept: "calibration",
        why: ["It didn't say that. It said rain was less likely than not, but quite possible.", "One wet day doesn't show that 30% was the right number either.", "Look at all its 30% days. If it rained on about 30% of them, the app is well calibrated."] },
      { q: "Apply · Ren says, \"I'm 100% sure the café is open.\" You show him a photo of a \"Closed\" sign from this morning. If he meant 100%, what should he do?", options: ["Drop to about 50%", "Stay at 100%", "Drop to 0%"], a: 1, apply: true, concept: "credence",
        why: ["That would be sensible, but it means that he was never at 100%.", "Absurd, and that is the point. 100% leaves no room for any evidence, even a photo.", "That swaps one certainty for another. Moving at all shows he wasn't at 100%."] }
    ],
    stories: "Give two characters the same belief and different numbers. The one at 60% checks the door. The one at 99% walks through it.",
    ref: "Credence: how sure you are, from 0% to 100%. Keep off both ends. Calibration: of the things you call 80% likely, about 80% turn out true.",
    dialogue: { id: "F2.1", title: "How sure is \"certain\"?", start: "a",
      nodes: {
        a: q("ren", "amused", "I'm certain it's the gardener. Why does Kurenai keep asking me for a number?", [
          c("Because \"certain\" can mean anything.", ["certain", "mean", "anything", "vague"], "b1", "You told Ren that \"certain\" is too vague to test."),
          c("To find out what you'd bet.", ["bet", "find", "risk"], "b2", "You told Ren that a bet shows how sure he is."),
          c("No idea. A feeling isn't a number.", ["feeling", "idea", "no"], "b1", "You doubted that a feeling can be a number.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "Suppose Ren says 80%. What would show me that it was a bad number?", [
          c("If the gardener didn't do it.", ["gardener", "didnt", "wrong"], "c", "You tested the number by one result."),
          c("If his 80% guesses often miss.", ["guesses", "often", "miss", "many"], "c", "You tested the number against many guesses.")],
          c("", [], "c", "You looked for a test of the number.")),
        b2: q("kurenai", "thinking", "He'd bet a pen, but not the shelf. Does that mean he doesn't believe it?", [
          c("No. He believes it, but not fully.", ["fully", "believes", "partly", "no"], "c", "You said that believing something comes in amounts."),
          c("Yes. Real belief would risk the shelf.", ["yes", "real", "risk", "shelf"], "c", "You held that real belief means risking a lot.")],
          c("", [], "c", "You weighed what a bet shows.")),
        c: q("ren", "thinking", "Say I'm at 80% and it turns out to be the cook. Was I wrong to say 80%?", [
          c("Not from that alone: 80% can miss.", ["alone", "miss", "not", "sometimes"], "e1", "You saw that one miss doesn't make 80% a bad number."),
          c("Yes. You backed the wrong person.", ["yes", "backed", "person"], "e2", "You judged the number by how it turned out."),
          c("It depends on what you'd seen so far.", ["depend", "seen", "evidence"], "e1", "You judged the number by the evidence he had.")],
          c("", [], "e1", "You answered Ren in your own words.")),
        e1: end("kurenai", "pleased", "So judge a number by the evidence behind it, and a person by all their numbers. Next: where a starting number comes from."),
        e2: end("kurenai", "thinking", "Then a forecaster who says 80% is wrong one day in five, however good she is. Keep that in mind for F2.2.")
      } }
  });

  /* ================= F2.2 Base rates ================= */
  C({ id: "base-rate", name: "Base rate", lesson: "F2.2", gist: "How common something is in the group, before you look at this case.",
    keyPoints: ["A base rate is how common something is in a group, before you look at the case in front of you", "It is where your credence should start", "When something is rare, false alarms can outnumber real finds", "Which group you count changes the base rate"],
    cards: [["What is a base rate?", "How common something is in a group, before you look at the particular case."],
      ["Something is rare and a good test says yes. Why might it still be wrong?", "The many who don't have it can produce more false alarms than the few who have it produce real finds."],
      ["Where does a base rate fit when you form a credence?", "It is the starting point. The evidence about this case then moves you up or down from it."]],
    links: [{ to: "credence", type: "starts" }, { to: "base-rate-neglect", type: "ignored in" }] });
  C({ id: "base-rate-neglect", name: "Base-rate neglect", lesson: "F2.2", gist: "Judging by the evidence in front of you and forgetting how rare the thing is.",
    keyPoints: ["The vivid evidence gets all the attention", "How common the thing is gets left out", "Rare things then seem far likelier than they are", "The cure is to ask: out of how many?"],
    cards: [["What is base-rate neglect?", "Judging how likely something is from the evidence in front of you, while leaving out how common it is."],
      ["What question protects you from base-rate neglect?", "\"Out of how many?\" Picture the whole group, then count everyone who would give the same result."]],
    links: [{ to: "base-rate", type: "forgets" }] });
  C({ id: "test-errors", name: "Two ways to be wrong", lesson: "F2.2", gist: "A test can miss what is there, or raise a false alarm. Those are two separate numbers.",
    keyPoints: ["A miss: it says no when the answer is yes", "A false alarm: it says yes when the answer is no", "Each has its own rate, and one can be good while the other is bad", "\"99% accurate\" doesn't say which rate it means"],
    cards: [["Name the two ways a yes-or-no test can be wrong.", "A miss (it says no when the answer is yes) and a false alarm (it says yes when the answer is no)."],
      ["Hit rate and false-alarm rate: what is each one a share of?", "Hit rate: of those who have it, how many test positive. False-alarm rate: of those who don't, how many test positive.", "distinction"],
      ["A test is \"99% accurate\". What should you ask?", "How often is it right for those who have it, and how often is it wrong for those who don't?"]],
    links: [{ to: "base-rate", type: "combines with" }] });
  R("base-rate", {
    evaluate: judge("A music teacher tells every beginner: \"Most people who start the violin have stopped within two years.\" One beginner says, \"That's about them. It isn't about me.\"",
      "How much should the beginner let that base rate shape her plans?",
      "Takes a side, and says what the base rate does or doesn't tell her",
      "Gives the best point for the other side",
      "Names something about her, or the group, that would change the answer") });
  R("base-rate-neglect", {
    explain: { q: "Explain to a friend why a rare thing can seem likelier than it is." },
    evaluate: judge("A shop's alarm beeps at a customer. The guard knows that nearly every beep turns out to be a tag someone forgot to remove. He stops and searches her anyway, \"because the alarm went off\".",
      "Was he right to act on the beep?",
      "Gives a verdict that uses how rare real thefts are among the beeps",
      "Gives the best point for the opposite verdict",
      "Says what would have to be different for you to change your verdict") });
  R("test-errors", {
    explain: { q: "Explain to a friend why \"99% accurate\" is not enough to judge a test by." },
    evaluate: judge("A school is choosing a smoke alarm for the science block. One never misses a fire but goes off by mistake most weeks. The other is almost never wrong when it sounds, but misses a slow fire now and then.",
      "Which one should the school choose?",
      "Picks one, and says which kind of mistake matters more here",
      "Gives the best point for the other alarm",
      "Says what could happen over time that would weaken your choice") });
  L({ id: "F2.2", n: 2, unit: "F2", title: "Base rates: the test that is 99% accurate", kind: "explain",
    can: "Ask \"out of how many?\" before you trust a positive result.",
    concepts: ["base-rate", "base-rate-neglect", "test-errors"], main: "base-rate", sittings: [2],
    prompt: { q: "Explain to a friend how a test that is 99% accurate can be wrong half the time it says yes." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "In a mountain town, one person in every 100 is a fox in disguise. The town keeps a lantern that glows near foxes. It is right 99% of the time, for foxes and for people. Tonight, as your new friend walks past, it glows." },
        { vote: { q: "How likely is it that your friend is a fox?", options: ["About 99%", "About 90%", "About 50%", "About 1%"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Don't calculate. Count." },
        { p: "Send 10,000 townsfolk past the lantern." },
        { freq: { n: 10000, base: 10, hit: 99, wrong: 1, crowd: "townsfolk", has: ["fox", "foxes"], not: ["person", "people"], pos: "lantern glows", neg: "lantern dark", caption: "Of 10,000 townsfolk, 100 are foxes. The lantern gets 1 in 100 of each group wrong." } },
        { list: ["The lantern glows for 99 foxes.", "It also glows for 99 people, by mistake.", "So it glows 198 times, and 99 of those are foxes.", "Exactly half. When it glows, your friend is as likely a person as a fox."] },
        { callout: { t: "The base rate did that", body: "Only 1% of the town are foxes. The lantern is rarely wrong about a person, but there are so many people that its few mistakes match its hits." } },
        { h: "What \"99% accurate\" leaves out" },
        { list: ["Hit rate: of the foxes, how many make it glow?", "False-alarm rate: of the people, how many make it glow?", "These are two separate numbers. \"99% accurate\" squeezes them into one."] },
        { p: "Take a broken lantern that never glows. It is right about all 9,900 people and wrong about all 100 foxes. That makes it 99% accurate, and it has never found a fox." },
        { concepts: ["base-rate", "base-rate-neglect", "test-errors"] }
      ] },
      { t: "The case", blocks: [
        { h: "Same lantern, three towns" },
        { table: { head: ["Foxes in the town", "When it glows, chance of a fox"], rows: [["1 in 1,000", "about 9%"], ["1 in 100", "50%"], ["1 in 2", "99%"]] } },
        { list: ["The lantern didn't change. The town did.", "\"99%\" is the right answer only where half the town are foxes."] },
        { h: "Doctors got it wrong too" },
        { evidence: { tag: "robust", t: "Base-rate neglect", body: "Sixty doctors and medical students were given a made-up test: 1 person in 1,000 has the disease, and 5% of healthy people test positive by mistake. What is the chance that someone who tests positive has it? The usual answer is about 2%. Only 11 of the 60 said so. The most common reply was 95%.", src: "Casscells, Schoenberger & Graboys 1978; asked again with similar results, Manrai and colleagues 2014" } },
        { p: "Count it. Of 1,000 people, 1 has the disease. About 50 of the other 999 test positive by mistake. So about 1 positive in 51 is real, even if the test never misses." },
        { callout: { t: "About real test results", body: "These numbers are made up to show the counting. A real result depends on things you can't see from here, such as why the test was done. Ask whoever ordered it what it means." } }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"But my friend isn't a random person\"" },
        { p: "True. So which group should you count?" },
        { list: ["In the whole town, 1 in 100 is a fox.", "Among people who leave no footprints in snow, it could be 1 in 2.", "Pick the narrowest group that fits your friend AND that you have good numbers for."] },
        { list: ["A group too wide ignores what you know.", "A group too narrow has nobody left in it to count.", "There is no perfect rule for choosing. Say which group you used, so that others can argue with it."] }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What is a base rate?", options: ["How often a test gives the right answer", "How common something is in a group", "How sure you feel at the start"], a: 1,
        why: ["That is about the test. The base rate is about the group, before any test.", "It's the share of the group that has it, before you look at one case.", "A feeling may start anywhere. The base rate is a count of a group."] },
      { q: "The lantern is moved to a town where 1 in 1,000 is a fox. It glows. Compared with the first town, a fox is now…", options: ["less likely", "just as likely", "more likely, as foxes are special there"], a: 0,
        why: ["Fewer foxes means fewer real glows, while the mistakes stay about as common.", "The lantern is the same, but the group isn't. The answer depends on both.", "Being special doesn't make them common. Rarer foxes make each glow weaker."] },
      { q: "Apply · 2,000 people leave a library. 1% have a book they forgot to check out, and the gate beeps for 90% of them. It also beeps for 5% of everyone else. It beeps at Sam. Which is likelier?", options: ["Sam forgot a book", "Sam did nothing wrong", "The two are equally likely"], a: 1, apply: true, concept: "base-rate",
        why: ["That is 18 people: 90% of 20. The gate also beeps for 99 people with nothing to hide.", "5% of the other 1,980 is 99 false alarms, against 18 real ones.", "Count both groups: 18 forgot a book, and 99 didn't."] },
      { q: "Apply · In a game, 1% of players cheat. A cheat detector is \"right about 99% of players\". What must you ask before you trust it?", options: ["How many players there are", "How many cheats it catches", "How long it has been running"], a: 1, apply: true, concept: "test-errors",
        why: ["More players would not tell you what kind of mistakes it makes.", "It could reach 99% by never accusing anyone. You need its hit rate and its false-alarm rate.", "A detector that catches nobody can run for years."] },
      { q: "Apply · \"She reads poetry and wears black. She must be a poet, not a nurse.\" What has been left out?", options: ["There are far more nurses than poets", "Not all poets wear black or read poetry", "Nurses are often very busy people"], a: 0, apply: true, concept: "base-rate-neglect",
        why: ["Even if few nurses fit the picture, there are so many nurses that plenty will.", "True, but it isn't what makes the guess weak. The sizes of the two groups do.", "That says nothing about how many people of each kind fit the description."] }
    ],
    field: [
      { line: "\"The scanner beeped, and it's 95% accurate. So there's a 95% chance he's stealing.\"", a: "base-rate-neglect", options: ["base-rate-neglect", "ad-hominem", "bandwagon", "false-dilemma"] },
      { line: "\"He's tall and quick, so he's probably a professional basketball player.\"", a: "base-rate-neglect", options: ["straw-man", "slippery-slope", "base-rate-neglect", "ad-hominem"] }
    ],
    stories: "Give your world a perfect-looking test for a rare thing: the witch-stone, the android scan. Then follow someone it was wrong about. Your readers will side with the test at first.",
    ref: "Base rate: how common it is before you look. Out of how many? Count the real finds and the false alarms, then compare. A test has two error rates: misses and false alarms.",
    dialogue: { id: "F2.2", title: "The lantern glowed. Now what?", start: "a",
      nodes: {
        a: q("ren", "serious", "The lantern glowed at her. It's right 99% of the time. I'm not sitting next to a fox. What would you tell me?", [
          c("Ask how many foxes there are first.", ["how many", "foxes", "rare", "base"], "b1", "You asked Ren how many foxes there are."),
          c("99% is good enough. Move seats.", ["99", "enough", "move", "seat"], "b2", "You began by trusting the 99%."),
          c("Test her again.", ["again", "test", "twice"], "b1", "You wanted a second test.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "One person in 100 is a fox. Out of 10,000 people, who makes the lantern glow?", [
          c("99 foxes and 99 people.", ["foxes and", "both", "99 people"], "c", "You counted 99 foxes and 99 people."),
          c("Mostly foxes.", ["mostly", "most"], "c", "You expected mostly foxes, before counting the people.")],
          c("", [], "c", "You tried to count who sets it off.")),
        b2: q("kurenai", "thinking", "It is wrong about 1 person in 100. There are 9,900 people. How many glow by mistake?", [
          c("99. As many as the foxes.", ["99", "many as", "same"], "c", "You found 99 mistakes, the same as the number of foxes caught."),
          c("Hardly any.", ["hardly", "few", "any"], "c", "You guessed hardly any, though 1% of 9,900 is 99.")],
          c("", [], "c", "You looked for the mistakes.")),
        c: q("ren", "conceding", "So it's a coin flip. Then the lantern is useless?", [
          c("No. It took her from 1% to 50%.", ["from", "50", "moved", "no"], "e1", "You saw that the glow still moved her from 1% to 50%."),
          c("Yes. A coin flip tells you nothing.", ["yes", "nothing", "useless", "coin"], "e2", "You called a 50% answer useless."),
          c("It's good for choosing who to test again.", ["again", "choosing", "who", "second"], "e1", "You used the lantern to choose who to test again.")],
          c("", [], "e1", "You judged the lantern in your own words.")),
        e1: end("kurenai", "pleased", "It moved you a long way, just not all the way. F2.4 is about how far a clue should move you."),
        e2: end("kurenai", "thinking", "Look at where you started, though: 1%. A clue that takes you from 1% to 50% has done a great deal.")
      } }
  });

  /*NEXT*/
  M.spine();
})();

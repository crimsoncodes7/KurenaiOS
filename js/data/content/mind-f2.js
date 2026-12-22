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

  /* ================= F2.3 Bayes' rule ================= */
  C({ id: "natural-frequencies", name: "Natural frequencies", lesson: "F2.3", gist: "Counting whole people in one group instead of juggling percentages.",
    keyPoints: ["Start with a round number of people, such as 1,000", "Split them by who has it, using the base rate", "Split each part by the test's result", "The answer is then one count out of another"],
    cards: [["What are natural frequencies?", "Counts of people from one starting group, such as \"40 of the 50\", used in place of percentages."],
      ["What are the first two splits when you count your way through a test?", "First by who has it (the base rate), then each part by who tests positive."]],
    links: [{ to: "base-rate", type: "starts from" }, { to: "bayes-rule", type: "shows" }] });
  C({ id: "bayes-rule", name: "Bayes' rule", lesson: "F2.3", gist: "Of everyone with this evidence, what share has the thing?",
    keyPoints: ["It turns a starting chance and some evidence into a new chance", "Count those who have it AND show the evidence", "Divide by everyone who shows the evidence, right or wrong", "It needs a base rate, a hit rate and a false-alarm rate"],
    cards: [["Say Bayes' rule in plain words.", "Of everyone who shows this evidence, take the share who really have the thing."],
      ["Which three numbers does Bayes' rule need for a yes-or-no test?", "The base rate, the hit rate and the false-alarm rate."],
      ["In P(A | B), what does the line mean?", "\"Given\". P(A | B) is the chance of A among the cases where B is true."]],
    links: [{ to: "natural-frequencies", type: "worked with" }, { to: "flipped-conditional", type: "corrects" }, { ref: "maths:S3.2", type: "same idea" }] });
  C({ id: "flipped-conditional", name: "The flipped conditional", lesson: "F2.3", gist: "Mixing up \"if it's a fox, it glows\" with \"if it glows, it's a fox\".",
    keyPoints: ["\"Most As are Bs\" does not mean \"most Bs are As\"", "The chance of the evidence, given the claim, is one number", "The chance of the claim, given the evidence, is another", "To turn one into the other you need the base rate"],
    cards: [["What is a flipped conditional?", "Treating the chance of the evidence given the claim as if it were the chance of the claim given the evidence."],
      ["\"Nearly all dogs have four legs.\" What does the flipped version say?", "That nearly everything with four legs is a dog."]],
    links: [{ to: "bayes-rule", type: "corrected by" }, { to: "base-rate-neglect", type: "a cousin of" }, { ref: "maths:S3.2", type: "same idea" }] });
  R("natural-frequencies", {
    explain: { q: "Explain to a friend how to work out what a positive test means by counting people." },
    evaluate: judge("A leaflet can say \"your chance rises by 50%\", or \"2 in 1,000 people become 3 in 1,000\". Both are true. The first makes more people act.",
      "Which wording should the leaflet use?",
      "Picks one, and says what it helps the reader to see or to do",
      "Gives the best point for the other wording",
      "Names a case where you would want the other wording, or both") });
  R("bayes-rule", {
    evaluate: judge("A teacher's essay checker flags one student's essay. The sum says 51%. The school's rule is that anything over 50% counts as cheating.",
      "Is that a fair rule?",
      "Gives a verdict, and says what a 51% chance can or can't justify",
      "Gives the best point for the opposite verdict",
      "Says what else you would want to know, or where you would put the line") });
  R("flipped-conditional", {
    explain: { q: "Explain to a friend why \"most foxes make it glow\" is not \"most glows are foxes\"." },
    evaluate: judge("A streamer says: \"Every successful streamer I know posted daily for years. So if you post daily for years, you'll succeed.\"",
      "Is her advice still worth following?",
      "Gives a verdict, and says which way round her evidence runs",
      "Gives the best point for the opposite verdict",
      "Says what numbers you would need, and what might still be true in the advice") });
  L({ id: "F2.3", n: 3, unit: "F2", title: "Bayes' rule, by counting people", kind: "explain",
    can: "Turn a base rate and a test's two error rates into one honest answer.",
    concepts: ["natural-frequencies", "bayes-rule", "flipped-conditional"], main: "bayes-rule", sittings: [2],
    prompt: { q: "Explain Bayes' rule to a friend, using people instead of percentages." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "A school buys an essay checker. The box says it catches 80% of essays written by AI. On Monday it flags your friend's essay. She says that she wrote every word. The teacher says, \"Well, it is 80% likely that you didn't.\"" },
        { vote: { q: "Is the teacher right about the 80%?", options: ["Yes, that's what 80% means", "No, it's a different number", "No, it's even higher"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Three numbers, two splits, one answer" },
        { p: "You need three numbers. Here they are, for this invented checker:" },
        { list: ["Base rate: 5% of the essays are AI-written.", "Hit rate: it flags 80% of those.", "False-alarm rate: it flags 4% of essays that students wrote."] },
        { p: "Now take 1,000 essays, and split them twice." },
        { freq: { n: 1000, base: 50, hit: 80, wrong: 4, crowd: "essays", has: ["AI essay", "AI essays"], not: ["student essay", "student essays"], pos: "flagged", neg: "not flagged", caption: "Split by who wrote it, then by what the checker said." } },
        { list: ["Flagged: 40 AI essays and 38 student essays. That is 78.", "AI-written among the flagged: 40 of 78, or about 51%.", "Not 80%. Close to a coin flip."] },
        { callout: { t: "Bayes' rule in words", body: "Of everyone who shows this evidence, what share really has the thing? Those who have it and show it, divided by everyone who shows it." } },
        { h: "The teacher's mistake" },
        { table: { head: ["The question", "Look only at", "Answer"], rows: [["If it's AI, will it be flagged?", "the 50 AI essays", "40 of 50, or 80%"], ["If it's flagged, is it AI?", "the 78 flagged essays", "40 of 78, or about 51%"]] } },
        { p: "He answered the first question. She needed the second. Swapping them is called flipping the conditional." },
        { concepts: ["natural-frequencies", "bayes-rule", "flipped-conditional"] }
      ] },
      { t: "The case", blocks: [
        { h: "Now try it yourself" },
        { lab: { "case": "essays", t: "It starts on the essay checker. Move \"How common is it?\" and watch the 51%." } },
        { h: "Why count people?" },
        { evidence: { tag: "robust", t: "Counts are easier than percentages", body: "Psychologists set the same kind of puzzle in two ways: as percentages, or as counts of people. Across 35 papers, about 4% of people solved it with percentages and about 24% with counts. That is a big help, though most people still got it wrong. Why counts help is still debated.", src: "Gigerenzer & Hoffrage 1995; review by McDowell & Jacobs 2017" } },
        { h: "The same thing in symbols" },
        { p: "P(AI | flag) means \"the chance of AI, given a flag\". The line is read \"given\"." },
        { std: { premises: ["P(AI and flag) = 0.80 × 0.05 = 0.04", "P(student and flag) = 0.04 × 0.95 = 0.038", "P(any flag) = 0.04 + 0.038 = 0.078"], conclusion: "P(AI | flag) = 0.04 ÷ 0.078, or about 0.51" } },
        { p: "Those are the counts again: 40, 38 and 78, each divided by 1,000." },
        { also: { ref: "maths:S3.2", t: "This is conditional probability from your Maths course." } }
      ] },
      { t: "The pushback", blocks: [
        { h: "The sum is exact. The inputs are guesses." },
        { p: "Nobody at the school knows how many essays are AI-written. The 5% is somebody's estimate. Change it, and the answer moves." },
        { table: { head: ["If this many are AI-written", "A flag means AI"], rows: [["1%", "about 17%"], ["5%", "about 51%"], ["20%", "about 83%"]] } },
        { list: ["So give a range, not one proud number.", "The sum still helps: it shows which guess matters most.", "And it is about an average essay. Your friend's drafts are evidence too, and the checker never saw them."] }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "The checker flags 40 AI essays and 38 student essays. What is the chance that a flagged essay is AI-written?", options: ["40 out of 50", "40 out of 78", "40 out of 1,000"], a: 1,
        why: ["That is how many AI essays get flagged. It leaves out the students' ones.", "All 78 were flagged, and 40 of them are AI-written.", "Most of the 1,000 were never flagged, so they don't belong in this count."] },
      { q: "Which three numbers do you need?", options: ["Base rate, hit rate, false-alarm rate", "Hit rate, price of the test, base rate", "Hit rate, false-alarm rate, how long the test takes"], a: 0,
        why: ["The first splits the group. The other two split each half by the result.", "The price tells you nothing about what a result means.", "The time doesn't matter, and without the base rate you can't make the first split."] },
      { q: "Apply · 1,000 phones pass a scanner that looks for stolen ones. 20 are stolen, and it beeps for 18 of them. It also beeps for 98 of the other 980. It beeps at yours. What is the chance that yours is stolen?", options: ["18 out of 20", "98 out of 980", "18 out of 116"], a: 2, apply: true, concept: "bayes-rule",
        why: ["That is the hit rate: how many stolen phones it catches.", "That is the false-alarm rate: how many honest phones it beeps at.", "It beeped 18 + 98 = 116 times, and 18 of those were stolen. That is about 16%."] },
      { q: "Apply · \"Nearly all chess champions drink coffee. Ana drinks coffee. So Ana is probably a chess champion.\" What went wrong?", options: ["The champions might all be lying about it", "Most coffee drinkers aren't champions", "Ana may prefer another game, like cards"], a: 1, apply: true, concept: "flipped-conditional",
        why: ["Even if every one of them told the truth, the conclusion wouldn't follow.", "\"Most champions drink coffee\" was flipped into \"most coffee drinkers are champions\".", "Her taste in games isn't the point. Even among chess players, champions are rare."] },
      { q: "Apply · A quiz says: \"1% of parcels are damaged. The sensor spots 90% of damaged ones and wrongly flags 10% of good ones.\" What is the best first step?", options: ["Picture 1,000 parcels, 10 damaged", "Take the 10% away from the 90%", "Multiply all three of the percentages"], a: 0, apply: true, concept: "natural-frequencies",
        why: ["Then split each group: 9 of the 10 get flagged, and so do 99 of the other 990.", "Those are shares of two different groups, so subtracting them means nothing.", "That mixes two groups into one number that answers no question."] }
    ],
    field: [
      { line: "\"Most people who win the lottery bought a ticket every week. I buy one every week, so I'll probably win.\"", a: "flipped-conditional", options: ["base-rate", "flipped-conditional", "straw-man", "bandwagon"] },
      { line: "\"The culprit had muddy boots. He has muddy boots. So he's almost certainly the culprit.\"", a: "flipped-conditional", options: ["flipped-conditional", "slippery-slope", "false-dilemma", "bandwagon"] }
    ],
    stories: "A detective who says \"a killer would be nervous, and you're nervous\" has flipped a conditional. Let someone in the room ask how many innocent people would be nervous too.",
    ref: "Bayes' rule: of everyone with this evidence, what share has the thing? Take 1,000. Split by the base rate, then by the test. Never swap \"if A then B\" for \"if B then A\".",
    dialogue: { id: "F2.3", title: "Which question did he answer?", start: "a",
      nodes: {
        a: q("kurenai", "curious", "The checker catches 80% of AI essays, and it flagged hers. The teacher says it is 80% likely to be AI. What would you ask him?", [
          c("How many honest essays does it flag?", ["honest", "false", "flags", "mistake"], "b1", "You asked how often it flags honest essays."),
          c("How many essays are AI at all?", ["at all", "how common", "base"], "b1", "You asked how common AI essays are."),
          c("Nothing. 80% is fairly clear.", ["nothing", "clear", "fair"], "b2", "You started by taking the 80% at its word.")],
          c("", [], "b1", "You questioned the teacher in your own words.")),
        b1: q("ren", "thinking", "Right: 40 AI essays flagged, and 38 honest ones. So what do I divide by what?", [
          c("40 by 78: everything flagged.", ["78", "everything", "all flagged"], "c", "You divided by everything that was flagged."),
          c("40 by 50: all the AI ones.", ["50", "ai ones"], "c", "You divided by all the AI essays, which gives back the 80%.")],
          c("", [], "c", "You looked for the right group to divide by.")),
        b2: q("kurenai", "thinking", "Nearly every fox has a tail. This animal has a tail. How sure are you that it's a fox?", [
          c("Not sure. Lots of animals have tails.", ["lots", "animals", "not", "other"], "c", "You saw that a tail fits plenty of other animals."),
          c("Very sure. Foxes have tails.", ["very", "foxes have"], "c", "You stayed with the fox, though a cat would fit as well.")],
          c("", [], "c", "You tried the same step on a fox.")),
        c: q("ren", "serious", "51%, then. If you were the teacher, what would you do on Monday?", [
          c("Talk to her and look at her drafts.", ["talk", "drafts", "look", "ask"], "e1", "You would look for more evidence before you judge."),
          c("Punish her: it's over half.", ["punish", "half", "over"], "e2", "You would act on anything over half."),
          c("Ignore the checker completely.", ["ignore", "bin", "completely"], "e2", "You would throw the evidence away.")],
          c("", [], "e1", "You chose what to do in your own words.")),
        e1: end("kurenai", "pleased", "A flag is a reason to look, not a verdict. The next lesson is about how much each new look should move you."),
        e2: end("kurenai", "thinking", "At 51%, nearly half the students you punished would be honest. And 5% went up to 51%, so the flag did say something.")
      } }
  });

  /*NEXT*/
  M.spine();
})();

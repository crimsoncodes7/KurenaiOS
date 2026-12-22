/* Kurenai OS — data/content/mind-f2.js
   Mind · Foundation · F2, Evidence and belief (docs/mind-plan.md §2.3; frames 32v–32w).
   AUTHORED and original. Six lessons on the six-page contract and a checkpoint, in F1's shape
   (js/data/content/mind-f1.js says what each part is), each lesson with its own concepts and their
   routes. F2 adds these page blocks, all drawn by js/modules/mindlab.js or mindtopic.js:
     { freq: { n, base, hit, wrong, crowd, has, not, pos, neg, caption } }   a frequency tree
     { fork: { from, to: [a, b], caption } }  one cause with two effects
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
    evaluate: judge("Two friends give the home team's chance before every match. Noor always says 60%, and home teams do win 60% of the time. Eli says 90% or 10%, and he is a bit too sure: his 90% teams win about 80% of the time.",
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
        { p: "One claim can't tell you. Keep a record of many. Here is an invented one, with 100 claims at each level." },
        { table: { head: ["She said", "Right, out of 100", "So at that level she is"], rows: [["60% sure", "60 times", "spot on"], ["80% sure", "70 times", "too sure"], ["99% sure", "80 times", "far too sure"]] } },
        { list: ["Well calibrated: the first two columns match.", "Overconfident: right less often than you said."] },
        { evidence: { tag: "robust", t: "\"Certain\" is often wrong", body: "People answered general-knowledge questions and said how sure they were. When they said they were certain, they were wrong far more often than certainty allows. How big the gap is depends a lot on which questions are asked.", src: "Fischhoff, Slovic & Lichtenstein 1977; on the choice of questions, Gigerenzer, Hoffrage & Kleinbölting 1991" } },
        { evidence: { tag: "robust", t: "Some people are well calibrated", body: "When experienced weather forecasters gave a chance of rain, it rained about that often. They make the same kind of forecast again and again, and soon find out whether they were right.", src: "Murphy & Winkler 1977, US forecasters" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"A number is fake precision\"" },
        { p: "Nobody can feel the difference between 71% and 72%. So why pretend?" },
        { list: ["Fair. Use round numbers: 60, 70, 80, 90.", "But 60% and 90% call for different actions, and \"probably\" hides which one you mean.", "A number can be shown to be wrong. \"Probably\" never can."] },
        { h: "Is being nearly certain enough to know?" },
        { list: ["A raffle has 1,000 tickets and one prize. You hold one ticket. You are 99.9% sure it has lost.", "Most people still won't say \"I know it lost\" before the draw.", "So knowing may be more than having a high number. Philosophers still argue about what the extra is."] }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "Your credence that a claim is true is 50%. What does that mean?", options: ["You can't tell which way it goes", "You think it is half true", "You have decided not to believe it"], a: 0,
        why: ["50% is the middle of the dial: true and false seem equally likely to you.", "The claim is still true or false. The 50% is about you, not about it.", "Deciding it is false would be a low credence, well under 50%."] },
      { q: "A friend says she is 90% sure of each of 20 predictions. If she is well calibrated, about how many come true?", options: ["All 20", "About 18", "About 10"], a: 1,
        why: ["That would mean she was less sure than she should have been.", "90% of 20 is 18. A few misses are part of the deal.", "That is what 50% would look like. She would be badly overconfident."] },
      { q: "Apply · An app gives a 30% chance of rain. It rains. Was the app wrong?", options: ["Yes: it said it wouldn't rain", "No: rain proves that it was right", "You can't tell from one day"], a: 2, apply: true, concept: "calibration",
        why: ["It didn't say that. It said rain was less likely than not, but quite possible.", "One wet day doesn't show that 30% was the right number either.", "Look at all its 30% days. If it rained on about 30% of them, the app is well calibrated."] },
      { q: "Apply · Ren says, \"I'm 100% sure the café is open.\" You show him a photo of a \"Closed\" sign from this morning. If he really meant 100%, where does the photo leave him?", options: ["Down at about 50%", "Still at 100%", "Down at 0%"], a: 1, apply: true, concept: "credence",
        why: ["A drop would be sensible, but it would show that he was never at 100%.", "Absurd, and that is the point. 100% leaves no room for any evidence, even a photo.", "That swaps one certainty for another. Moving at all shows he wasn't at 100%."] }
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
        e2: end("kurenai", "thinking", "Then a well-calibrated forecaster who says 80% is wrong one day in five, and she is doing her job perfectly.")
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
        { p: "Send 10,000 townsfolk past the lantern. (When a test says yes, that is called a positive. Here, a glow is a positive.)" },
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
      { q: "Apply · In a game, 1% of players cheat. A cheat detector is \"right about 99% of players\". What must you ask before you trust it?", options: ["How many players there are", "How long it has been running", "How many cheats it catches"], a: 2, apply: true, concept: "test-errors",
        why: ["More players would not tell you what kind of mistakes it makes.", "A detector that catches nobody can run for years.", "It could reach 99% by never accusing anyone. You need its hit rate and its false-alarm rate."] },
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
  C({ id: "bayes-rule", name: "Bayes' rule", proper: true, lesson: "F2.3", gist: "Of everyone with this evidence, what share has the thing?",
    keyPoints: ["It turns a starting chance and some evidence into a new chance", "Count those who have it AND show the evidence", "Divide by everyone who shows the evidence, right or wrong", "It needs a base rate, a hit rate and a false-alarm rate"],
    cards: [["Say Bayes' rule in plain words.", "Of everyone who shows this evidence, take the share who really have the thing."],
      ["Which three numbers does Bayes' rule need for a yes-or-no test?", "The base rate, the hit rate and the false-alarm rate."],
      ["In P(A | B), what does the line mean?", "\"Given\". P(A | B) is the chance of A among the cases where B is true."]],
    links: [{ to: "natural-frequencies", type: "worked with" }, { to: "flipped-conditional", type: "corrects" }, { ref: "maths:S3.2", type: "same idea" }] });
  C({ id: "flipped-conditional", name: "The flipped conditional", lesson: "F2.3", gist: "Mixing up \"if it's a fox, it glows\" with \"if it glows, it's a fox\".",
    keyPoints: ["\"Most As are Bs\" does not mean \"most Bs are As\"", "The chance of the evidence, given the claim, is one number", "The chance of the claim, given the evidence, is another", "To turn one into the other you need the base rate and the false-alarm rate"],
    cards: [["What is a flipped conditional?", "Treating the chance of the evidence given the claim as if it were the chance of the claim given the evidence."],
      ["\"Nearly all dogs have four legs.\" What does the flipped version say?", "That nearly everything with four legs is a dog."]],
    links: [{ to: "bayes-rule", type: "corrected by" }, { to: "base-rate-neglect", type: "a cousin of" }, { ref: "maths:S3.2", type: "same idea" }] });
  R("natural-frequencies", {
    explain: { q: "Explain to a friend how to work out what a positive test means by counting people." },
    evaluate: judge("A leaflet can say \"your chance rises by 50%\", or \"2 in 1,000 people become 3 in 1,000\". Both are true. Suppose that the first makes more people act.",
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
        { table: { head: ["In symbols", "The sum", "Answer"], rows: [["P(AI and flag)", "0.80 × 0.05", "0.04"], ["P(student and flag)", "0.04 × 0.95", "0.038"], ["P(any flag)", "0.04 + 0.038", "0.078"], ["P(AI | flag)", "0.04 ÷ 0.078", "about 0.51"]] } },
        { p: "The first three are the counts again: 40, 38 and 78, each divided by 1,000." },
        { also: { ref: "maths:S3.2", t: "This is conditional probability from your Maths course." } }
      ] },
      { t: "The pushback", blocks: [
        { h: "The sum is exact. The inputs are guesses." },
        { p: "Nobody at the school knows how many essays are AI-written. The 5% is somebody's estimate. Change it, and the answer moves." },
        { table: { head: ["If this many are AI-written", "Chance that a flagged essay is AI"], rows: [["1%", "about 17%"], ["5%", "about 51%"], ["20%", "about 83%"]] } },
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
      { q: "Apply · \"Nearly all chess champions drink coffee. Ana drinks coffee. So Ana is probably a chess champion.\" What went wrong?", options: ["The champions might all be lying about it", "Ana may prefer another game, like cards", "Most coffee drinkers aren't champions"], a: 2, apply: true, concept: "flipped-conditional",
        why: ["Even if every one of them told the truth, the conclusion wouldn't follow.", "Her taste in games isn't the point. Even among chess players, champions are rare.", "\"Most champions drink coffee\" was flipped into \"most coffee drinkers are champions\"."] },
      { q: "Apply · A quiz says: \"1% of parcels are damaged. The sensor spots 90% of damaged ones and wrongly flags 10% of good ones.\" What is the best first step?", options: ["Picture 1,000 parcels, 10 damaged", "Take the 10% away from the 90%", "Multiply all three of the percentages"], a: 0, apply: true, concept: "natural-frequencies",
        why: ["Then split each group: 9 of the 10 get flagged, and so do 99 of the other 990.", "Those are shares of two different groups, so subtracting them means nothing.", "That mixes two groups into one number that answers no question."] }
    ],
    field: [
      { line: "\"Most people who win the lottery bought a ticket every week. I buy one every week, so I'll probably win.\"", a: "flipped-conditional", options: ["false-dilemma", "flipped-conditional", "straw-man", "bandwagon"] },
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

  /* ================= F2.4 Updating ================= */
  C({ id: "likelihood-ratio", name: "Likelihood ratio", lesson: "F2.4", gist: "How many times likelier the clue is if the claim is true than if it isn't.",
    keyPoints: ["Ask how likely the clue is if the claim is true", "Ask again supposing the claim is false", "Divide the first by the second: that is the clue's strength", "A ratio of 1 tells you nothing, and below 1 counts against the claim"],
    cards: [["What is a likelihood ratio, in plain words?", "How many times likelier you are to see the clue if the claim is true than if it is false."],
      ["A clue is just as likely whether or not the claim is true. How far should it move you?", "Not at all. Its ratio is 1."],
      ["What does a likelihood ratio below 1 mean?", "The clue is likelier if the claim is false, so it should make you less sure."]],
    links: [{ to: "updating", type: "sets the size of" }, { to: "test-errors", type: "built from" }] });
  C({ id: "updating", name: "Updating", lesson: "F2.4", gist: "Moving your credence by as much as the evidence is worth, and no more.",
    keyPoints: ["Begin from where you were, not from zero", "Move by the strength of the clue", "Strong evidence moves you a lot, weak evidence a little", "Your new credence is the starting point for the next clue"],
    cards: [["What two things decide where you land after a new clue?", "Where you started, and how strong the clue is."],
      ["After updating on one clue, where do you start for the next?", "From your new credence. What you believed after the first clue is the start for the second."]],
    links: [{ to: "credence", type: "changes" }, { to: "likelihood-ratio", type: "uses" }, { to: "bayes-rule", type: "the everyday form of" }] });
  C({ id: "confirmation-bias", name: "Confirmation bias", lesson: "F2.4", gist: "Looking for, noticing and trusting what fits the view you already hold.",
    keyPoints: ["You look for cases that fit your view", "You notice and remember the ones that do", "Clues that would show up either way get counted as support", "The cure is to look where you would expect to be proved wrong"],
    cards: [["What is confirmation bias?", "Looking for, noticing and trusting evidence that fits what you already believe, more than evidence that doesn't."],
      ["What is a good test to run against confirmation bias?", "One that would come out differently if you were wrong."]],
    links: [{ to: "updating", type: "gets in the way of" }, { to: "likelihood-ratio", type: "ignores" }] });
  R("likelihood-ratio", {
    explain: { q: "Explain to a friend why a clue that fits your idea can still be worth nothing." },
    evaluate: judge("Your friend hasn't replied since lunch. You think, \"She's annoyed with me.\" She is also in lessons all afternoon, and she often forgets her phone.",
      "How much should her silence count as evidence that she is annoyed?",
      "Compares how likely the silence is if she is annoyed with how likely it is if she isn't",
      "Gives the best point for reading it the other way",
      "Names a further clue that would really tell the two apart") });
  R("updating", {
    evaluate: judge("For years Dev has been sure that he is bad at maths. He gets the top mark in a test. \"That was luck,\" he says, and he doesn't change his mind at all.",
      "Is Dev being reasonable?",
      "Gives a verdict, and says how far one good mark should move someone who was very sure",
      "Gives the best point for the opposite verdict",
      "Says what would have to happen next for your verdict to change") });
  R("confirmation-bias", {
    explain: { q: "Explain to a friend what confirmation bias is, and one thing to do about it." },
    evaluate: judge("Kaya has decided which phone to buy. She now reads only good reviews of it. \"I'm not testing my choice,\" she says. \"I'm enjoying it.\"",
      "Is there anything wrong with what she is doing?",
      "Takes a side, and says what her reading is for",
      "Gives the best point for the other side",
      "Says what would have to change for your answer to flip") });
  L({ id: "F2.4", n: 4, unit: "F2", title: "Updating: how much should this change my mind?", kind: "explain",
    can: "Judge how strong a clue is, and move by that much.",
    concepts: ["updating", "likelihood-ratio", "confirmation-bias"], main: "updating", sittings: [2],
    prompt: { q: "Explain to a friend how to decide how far a new clue should move you." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "First day at a new school. The girl two rows in front has a keyring on her bag, from the odd little series that you love and nobody else has heard of. Your heart jumps. Finally, someone to talk to about episode nine." },
        { vote: { q: "How sure are you that she's a fan?", options: ["Certain", "More likely than not", "A bit less likely than not", "No surer than before"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Two questions about any clue" },
        { list: ["If she IS a fan, how likely is that keyring?", "If she ISN'T, how likely is it?"] },
        { p: "Suppose 30% of fans carry one, and so do 2% of everyone else: gifts, second-hand bags, \"it looked cute\"." },
        { list: ["30 ÷ 2 = 15.", "The keyring is 15 times likelier on a fan than on anyone else.", "That number is the strength of the clue. Its name is the likelihood ratio."] },
        { h: "Then start from where you were" },
        { p: "Say 5% of students are fans: 1 fan for every 19 others. The keyring makes the fan side 15 times heavier." },
        { list: ["Before: 1 to 19.", "After: 15 to 19.", "That is 15 out of 34, or about 44%."] },
        { p: "So a bit less likely than not. But it was 5% a minute ago. Say hello." },
        { callout: { t: "Updating", body: "Where you land = where you started, moved by the strength of the clue. Don't jump to certain. Don't stay still either." } },
        { concepts: ["updating", "likelihood-ratio", "confirmation-bias"] }
      ] },
      { t: "The case", blocks: [
        { h: "How far different clues move you" },
        { table: { head: ["You start at", "Clue 3 times likelier", "10 times likelier", "100 times likelier"], rows: [["1%", "about 3%", "about 9%", "about 50%"], ["10%", "25%", "about 53%", "about 92%"], ["50%", "75%", "about 91%", "about 99%"]] } },
        { list: ["The same clue leaves you in a different place each time. It depends on where you started.", "From 1%, even a clue 100 times likelier only gets you to a coin flip."] },
        { lab: { "case": "keyring", t: "It starts on the keyring. Find what makes the clue worth nothing." } },
        { h: "What gets in the way" },
        { evidence: { tag: "robust", t: "Testing only where you expect a yes", body: "People were told that 2, 4, 6 fits a secret rule, and could try other sets of three to work it out. Most tried sets that fitted their own idea, such as 8, 10, 12, heard \"yes\", and announced a wrong rule. The rule was any three numbers going up. Trying 1, 2, 3 would have given a surprise.", src: "Wason 1960. Klayman & Ha 1987 argue that testing where you expect a yes is often sensible, and fails when your idea is too narrow" } },
        { p: "Say your idea is \"goes up by 2\". A \"yes\" to 8, 10, 12 was coming if you were right, and coming just the same if the real rule was wider. Between those two, the ratio is 1. It felt like proof, but it couldn't tell them apart." }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"I never have these numbers\"" },
        { p: "True. Nobody has counted keyrings. So what is the use?" },
        { list: ["You can still ask the two questions, and answer \"about the same\", \"a bit likelier\" or \"much likelier\".", "\"About the same\" is the answer that saves you most often.", "Decide how you will read a clue BEFORE you see it. Afterwards it is easy to pick numbers that suit you."] },
        { h: "\"Then why do honest people still disagree?\"" },
        { list: ["They started in different places.", "One goes from 1% to about 9%, another from 50% to about 91%, on the very same clue.", "Both moved the right way. More evidence should bring them closer, if they agree on how strong each clue is."] }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "A clue is 10 times likelier if the claim is true than if it is false. What does the 10 tell you?", options: ["That the clue is strong", "That the claim is 10% likely", "That the claim is now true"], a: 0,
        why: ["It says how hard the clue pushes, not where you end up.", "The 10 describes the clue. How likely the claim is also depends on where you started.", "No ratio makes a claim certain. It moves you from your starting point."] },
      { q: "Apply · Ren thinks the café's owner is a retired spy. \"She never talks about her past!\" What is that clue worth?", options: ["A lot: a spy would keep quiet", "Very little: few owners ever do", "Nothing yet: he has to ask her first"], a: 1, apply: true, concept: "likelihood-ratio",
        why: ["A spy would. So would nearly every other café owner, and that is what counts.", "The silence is about as likely either way, so the ratio is close to 1.", "He can judge the clue now. It is weak because it fits both stories."] },
      { q: "Apply · You are 10% sure that a shop has moved. Then you see a sign that is 3 times likelier if it has. Where should you be now?", options: ["About 25%", "About 30%", "About 90%"], a: 0, apply: true, concept: "updating",
        why: ["10% is 1 to 9. Three times heavier is 3 to 9, and that is 3 out of 12.", "Close, but you can't just multiply the percentage. Three times 40% would be over 100%.", "A clue with a ratio of 3 is a nudge. It can't take you nearly all the way."] },
      { q: "Apply · Mia thinks that her wifi is only slow on Mondays. It has been slow for the last three Mondays. What should she check next?", options: ["Another Monday", "Whether her friends agree", "A few other days"], a: 2, apply: true, concept: "confirmation-bias",
        why: ["She expects a yes, and she would get one even if it were slow every day.", "They may only be agreeing with her. The wifi on other days is what settles it.", "If it is slow on Tuesday too, her idea is wrong. This is the test that could show it."] },
      { q: "Apply · Which clue is the stronger evidence that he is the gardener?", options: ["Muddy boots: 90% of gardeners have them, and so do 80% of others here", "A seed packet: 20% of gardeners carry one, and so do 1% of others here", "A straw hat: 40% of gardeners wear one, and so do 40% of all the others here"], a: 1, apply: true, concept: "likelihood-ratio",
        why: ["90 against 80 is barely more than 1. Everyone here has muddy boots.", "20 ÷ 1 = 20 times likelier for a gardener, even though most gardeners don't carry one.", "40 against 40 is exactly 1. The hat tells you nothing."] }
    ],
    field: [
      { line: "\"I knew he was unreliable. He was late today. Last week? Oh, he was on time, but that doesn't count.\"", a: "confirmation-bias", options: ["confirmation-bias", "false-dilemma", "bandwagon", "base-rate-neglect"] },
      { line: "\"My horoscope said I'd have a small worry today, and I did. It's never wrong!\"", a: "confirmation-bias", options: ["ad-hominem", "straw-man", "slippery-slope", "confirmation-bias"] }
    ],
    stories: "A red herring is a clue that would be there anyway. Let your detective be thrilled by it, and leave a quiet clue on the same page that could only point one way.",
    ref: "How likely is this clue if I'm right, and if I'm wrong? The ratio is its strength. Start from where you were, and move by that much. A clue that fits both stories is worth nothing.",
    dialogue: { id: "F2.4", title: "She laughed at my joke", start: "a",
      nodes: {
        a: q("ren", "pleased", "She laughed at my joke. She definitely wants to be friends. That's evidence, isn't it?", [
          c("Some. Does she laugh at everyone's jokes?", ["everyone", "some", "others"], "b1", "You asked whether she laughs at everyone's jokes."),
          c("Yes! That's a clear sign.", ["yes", "clear", "sign", "definitely"], "b2", "You took the laugh as a clear sign."),
          c("No. A laugh isn't evidence.", ["isnt", "no", "not"], "b2", "You said that a laugh isn't evidence at all.")],
          c("", [], "b1", "You weighed the laugh in your own words.")),
        b1: q("ren", "thinking", "She laughs at everything, to be fair. Even the fire drill. So what's my laugh worth?", [
          c("Hardly anything: it was coming anyway.", ["hardly", "anyway", "little", "nothing"], "c", "You saw that a laugh she gives everyone is worth very little."),
          c("Still a lot. She was looking at you.", ["still", "lot", "looking"], "c", "You added a second clue: that she was looking at him.")],
          c("", [], "c", "You decided what the laugh was worth.")),
        b2: q("kurenai", "curious", "Then tell me two things. How likely is that laugh if she wants to be friends? And if she doesn't?", [
          c("Likely either way: she laughs a lot.", ["either way", "both", "laughs a lot"], "c", "You found the laugh likely either way."),
          c("Much likelier if she wants to be friends.", ["much", "wants", "likelier"], "c", "You judged the laugh much likelier from a friend.")],
          c("", [], "c", "You answered both halves of the question.")),
        c: q("kurenai", "thinking", "What could Ren look for that would really tell the two apart?", [
          c("Whether she comes over to talk to him.", ["comes", "talk", "over", "starts"], "e1", "You picked a clue that a stranger would rarely give."),
          c("Whether she laughs again tomorrow.", ["again", "tomorrow", "laughs"], "e2", "You picked another laugh."),
          c("He could just ask her.", ["ask", "just"], "e1", "You told Ren to ask.")],
          c("", [], "e1", "You suggested a better clue.")),
        e1: end("kurenai", "pleased", "Good. You looked for something that would come out differently if he were wrong. That is the whole skill."),
        e2: end("ren", "conceding", "She'll laugh tomorrow whatever happens, won't she? I need a clue that could let me down.")
      } }
  });

  /* ================= F2.5 Extraordinary claims (contested: a position) ================= */
  C({ id: "extraordinary-claims", name: "Extraordinary claims", lesson: "F2.5", gist: "The less likely a claim was to begin with, the more evidence it takes to make it likely.",
    keyPoints: ["An extraordinary claim starts with a very low credence", "The same evidence takes it less far up", "So it needs stronger evidence, or more of it, to become likely", "Low is not zero: enough evidence can still get there"],
    cards: [["Why does an unlikely claim need stronger evidence?", "It starts from a lower credence, so the same clue leaves it lower. It takes more to make it likely."],
      ["What goes wrong if you give a strange claim a credence of 0%?", "No evidence could ever move you, even if the claim turned out to be true."]],
    links: [{ to: "base-rate", type: "starts from" }, { to: "updating", type: "is a case of" }] });
  C({ id: "independent-evidence", name: "Independent evidence", lesson: "F2.5", gist: "Clues that could not both be wrong for the same reason.",
    keyPoints: ["Two sources are independent if they wouldn't both be wrong for the same reason", "The strengths of independent clues multiply", "A copy of a clue adds nothing", "Many voices may trace back to one source"],
    cards: [["When are two pieces of evidence independent?", "When they wouldn't both be wrong for the same reason: neither copies the other, and nothing else could fool both."],
      ["Ten sites repeat one post. How many pieces of evidence do you have?", "About one. The other nine are copies, and would be wrong for the same reason."]],
    links: [{ to: "likelihood-ratio", type: "multiplies" }, { to: "extraordinary-claims", type: "can support" }, { to: "bandwagon", type: "guards against" }] });
  R("extraordinary-claims", {
    explain: { q: "Explain to a friend why you'd believe her about a deer but not, at first, about a wolf." } });
  R("independent-evidence", {
    explain: { q: "Explain to a friend why ten people saying the same thing might be only one piece of evidence." } });
  L({ id: "F2.5", n: 5, unit: "F2", title: "Extraordinary claims", kind: "contested",
    can: "Weigh a strange claim fairly, and take a position on how much evidence it should need.",
    concepts: ["extraordinary-claims", "independent-evidence"], main: "extraordinary-claims", sittings: [2],
    prompt: { q: "Should extraordinary claims need extraordinary evidence?", options: ["Yes: the stranger the claim, the more it needs", "Yes, but only because it starts lower", "No: every claim should meet the same standard", "It depends who decides what is extraordinary"] },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Your friend messages you from the park. She is honest, and she is careful. Version one: \"I just saw a deer!\" Version two: \"I just saw a wolf!\" Version three: \"I just saw a dragon!\" Same friend, same park, same word for it." },
        { vote: { q: "Which would you believe on her word alone?", options: ["All three", "The deer and the wolf", "Only the deer", "None of them"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Same clue, different start" },
        { p: "Say that, for each animal, her message is 90 times likelier if she really saw one than if she didn't. That is strong evidence. Now watch where it lands." },
        { table: { head: ["She says she saw", "Before her message", "After it"], rows: [["a deer", "1 in 10", "about 91%"], ["a wolf", "1 in 10,000", "about 0.9%"], ["a dragon", "1 in a billion", "about 1 in 11 million"]] } },
        { list: ["You trusted her equally each time.", "The claims began in different places, so they ended in different places.", "For the wolf, an honest mistake, such as a big grey dog, is still far likelier than a wolf."] },
        { h: "How a strange claim can win" },
        { p: "A second friend, just as careful, messages you about a wolf on the far side of the park. She hasn't heard from the first. If the two clues are independent, their strengths multiply: 90 × 90 = 8,100." },
        { table: { head: ["Who says wolf", "How sure you should be"], rows: [["One friend", "about 0.9%"], ["Two, separately", "about 45%"], ["Three, separately", "about 99%"], ["Three, but two only heard it from the first", "still about 0.9%"]] } },
        { callout: { t: "Copies don't count", body: "Two clues are independent if nothing that would make one wrong would make the other wrong too. A repeat isn't a second clue. Nor is a second friend fooled by the same grey dog." } },
        { concepts: ["extraordinary-claims", "independent-evidence"] }
      ] },
      { t: "The case", blocks: [
        { h: "For the slogan: the psychologist who found the future" },
        { evidence: { tag: "failed", t: "\"Feeling the future\"", body: "A respected psychologist reported nine experiments, with more than 1,000 people, which seemed to show that events can affect us before they happen. The results passed the usual tests of the time and appeared in a leading journal. When other teams repeated two of the experiments with far more people, the effect was not there. The author and a few others still defend it.", src: "Bem 2011; repeats by Ritchie, Wiseman & French 2012 and by Galak and colleagues 2012" } },
        { list: ["The evidence was of the usual kind. The claim was not.", "\"Something small went wrong in the method\" started out far likelier than \"the future reaches back\".", "It helped push psychologists to tighten their methods."] },
        { h: "Against it: the continents that moved" },
        { p: "In 1912 Alfred Wegener argued that the continents drift. He had matching fossils and rocks on both sides of an ocean. Many geologists found the idea absurd: what could push a continent? It was widely accepted only in the 1960s, when new evidence came from the sea floor. He had died in 1930. He was right that they move, though not about what moves them." },
        { list: ["The claim was extraordinary, and at its heart it was right.", "Were the doubters careful, or was the bar set too high? People still disagree."] }
      ] },
      { t: "The pushback", blocks: [
        { h: "Who decides what is extraordinary?" },
        { p: "The best case against the slogan:" },
        { list: ["\"Extraordinary\" often means \"surprising to me\". That tells you about me, not about the world.", "It can be used to wave away evidence that would be good enough for anything else.", "The bar can be raised again each time somebody reaches it."] },
        { p: "The best case for it:" },
        { list: ["There are countless strange claims, and nearly all are false. Treat them like ordinary ones and you will believe many.", "It isn't a special rule. It is what updating does from a low start.", "It is fair if you say, in advance, what evidence would be enough."] },
        { callout: { t: "Where they really disagree", body: "Both sides can accept the arithmetic. The argument is about where the starting number comes from, and who gets to set it." } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "You trust your friend just as much each time. Why is her word enough for a deer but not for a wolf?", options: ["Wolves are harder to describe well", "People often lie about seeing wolves", "The wolf starts from far less likely"], a: 2,
        why: ["Her description is as good either way. It is the start that differs.", "She needn't be lying. A big grey dog and an honest mistake would do it.", "The same push from a much lower start ends up much lower."] },
      { q: "Apply · Four news sites say that a game is cancelled. Each of them links to the same anonymous post. How much evidence is that?", options: ["Four sources' worth", "One post's worth", "None at all"], a: 1, apply: true, concept: "independent-evidence",
        why: ["If the post is wrong, all four are wrong together. They aren't independent.", "The sites are copies of one clue. A second person with their own knowledge would add to it.", "One anonymous post is weak, but it isn't nothing. It is a little likelier if the news is true."] },
      { q: "Apply · A friend who is usually honest says he beat the hardest boss on his first try. Only 1 in 1,000 players do. His word is 90 times likelier if it's true. What should you think?", options: ["It is true, since he is honest", "He must be lying, just to impress you", "Probably not, but well worth asking"], a: 2, apply: true, concept: "extraordinary-claims",
        why: ["That skips the start. From 1 in 1,000, his word gets you to about 8%.", "A joke, or a forgotten first try, would explain it too. Low odds don't make him a liar.", "About 8%: up from 0.1%, and still unlikely. A recording would settle it."] },
      { q: "Apply · You want a second witness to the wolf. Whose word would add most?", options: ["A walker who reported it before hearing of hers", "Her brother, who read her message and agrees", "Her best friend, who says she never makes things up"], a: 0, apply: true, concept: "independent-evidence",
        why: ["The walker's mistake, if it is one, didn't come from hers. That is a second clue.", "He saw nothing himself. If she is wrong, then so is he.", "That speaks for her honesty, and you already trusted it. It isn't a second sighting."] }
    ],
    stories: "In a fantasy, somebody has to be the first to say \"dragon\". Decide what the sensible people around them should have believed, and what finally makes them look up.",
    ref: "An unlikely claim starts low, so the same evidence leaves it lower. Independent clues multiply; copies add nothing. Low is not zero: say what would be enough.",
    dialogue: { id: "F2.5", title: "I saw a wolf", start: "a",
      nodes: {
        a: q("ren", "serious", "I saw a wolf in the park. You believed me about the deer last week. Why not now?", [
          c("Wolves are far rarer here than deer.", ["rarer", "rare", "deer", "far"], "b1", "You told Ren that wolves start out far less likely."),
          c("I do believe you.", ["do believe", "trust", "believe you"], "b2", "You believed Ren on his word."),
          c("You might have seen a dog.", ["dog", "might", "mistake"], "b1", "You offered Ren a likelier story: a dog.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("ren", "sceptical", "So I need better evidence than for a deer? That's a double standard!", [
          c("No: the same rule, from a lower start.", ["same", "rule", "lower", "start"], "c", "You said it was one rule with two starting points."),
          c("Yes, and it's a fair one.", ["yes", "fair"], "c", "You accepted a higher bar for stranger claims."),
          c("Maybe it is. I should trust you more.", ["maybe", "trust", "more"], "c", "You wondered whether the bar was unfair to Ren.")],
          c("", [], "c", "You answered the charge of a double standard.")),
        b2: q("kurenai", "curious", "And if he had said \"dragon\", with the same honest face?", [
          c("Then no. That can't be right.", ["cant", "no", "then"], "c", "You drew the line at a dragon."),
          c("I'd still want to go and look.", ["still", "look", "want"], "c", "You would go and look, even for a dragon.")],
          c("", [], "c", "You tested your trust on a dragon.")),
        c: q("kurenai", "thinking", "What would be enough to convince you that there is a wolf?", [
          c("Someone else who saw it separately.", ["someone", "separate", "else"], "e1", "You asked for a second, independent witness."),
          c("A clear photo, or tracks.", ["photo", "tracks", "clear"], "e1", "You asked for evidence that a dog couldn't fake."),
          c("Nothing would. There are no wolves here.", ["nothing", "no wolves", "never"], "e2", "You said that nothing could convince you.")],
          c("", [], "e1", "You said what would be enough.")),
        e1: end("kurenai", "pleased", "You named your price before seeing the goods. That is what keeps a high bar honest."),
        e2: end("ren", "conceding", "Nothing? Then you're at 0%, and F2.1 had something to say about that.")
      } }
  });

  /* ================= F2.6 Correlation, causation and confounders ================= */
  C({ id: "correlation", name: "Correlation", lesson: "F2.6", gist: "Two things that go up and down together. It is a clue, not a cause.",
    keyPoints: ["A correlation means two things vary together", "One may cause the other, in either direction", "Something else may cause both, or it may be chance", "It is a reason to look closer, not proof of a cause"],
    cards: [["What does a correlation tell you?", "That two things vary together. It doesn't tell you why."],
      ["Name four things that could explain a correlation between A and B.", "A causes B. B causes A. Something else causes both. Chance."]],
    links: [{ to: "confounder", type: "may come from" }, { ref: "maths:S2.2", type: "measured in" }] });
  C({ id: "confounder", name: "Confounder", lesson: "F2.6", gist: "Something else that affects both things, and makes them look linked.",
    keyPoints: ["A confounder affects both of the things you are comparing", "It can create a link where neither causes the other", "It can also hide or shrink a real effect", "To check, compare people who are alike on it"],
    cards: [["What is a confounder?", "Something else that affects both things you are comparing, and so can make them look linked."],
      ["How can you check whether a suspected confounder explains a link?", "Compare only people who are alike on it. If the link disappears, the confounder explained it."]],
    links: [{ to: "correlation", type: "explains some" }, { to: "random-assignment", type: "defeated by" }] });
  C({ id: "random-assignment", name: "Random assignment", lesson: "F2.6", gist: "Let chance decide who gets what, so the groups start out alike.",
    keyPoints: ["Chance decides who goes in which group", "On average the groups then start out alike, even in ways you never thought of", "So a clear difference afterwards points to the thing you changed", "It isn't always possible, or right, to do"],
    cards: [["Why assign people to groups at random?", "So that the groups start out alike on average, even in ways nobody thought of. A later difference then points to what you changed."],
      ["Random assignment and a random sample: what is the difference?", "A random sample decides who is studied. Random assignment decides who gets which treatment.", "distinction"]],
    links: [{ to: "confounder", type: "balances out" }, { ref: "maths:S1.1", type: "compare with" }] });
  C({ id: "post-hoc", name: "Post hoc", lesson: "F2.6", gist: "It came after, so it was caused by it. Not necessarily.",
    keyPoints: ["One thing follows another, so the first gets the credit", "A cause does come first, but plenty of other things came first too", "Ask what would have happened anyway"],
    cards: [["What is the post hoc fallacy?", "Deciding that one thing caused another only because it came first."],
      ["What question tests a post hoc claim?", "\"What would have happened anyway?\""]],
    links: [{ to: "correlation", type: "a cousin of" }, { to: "slippery-slope", type: "also guesses causes" }] });
  R("correlation", {
    explain: { q: "Explain to a friend what a correlation can and can't tell you." },
    evaluate: judge("A headline says, \"Teens who eat breakfast get better grades.\" A parent reads it and starts making breakfast every day. A neighbour shrugs: \"Correlation isn't causation.\"",
      "Who is being more sensible?",
      "Picks one, and says what the correlation does or doesn't support",
      "Gives the best point for the other person",
      "Says how the answer would change if breakfast were costly or risky") });
  R("confounder", {
    evaluate: judge("A friend answers every study you mention with, \"There's probably a confounder.\" She never says what it might be.",
      "Is she thinking well?",
      "Gives a verdict, and says what naming a possible confounder adds",
      "Gives the best point for the opposite verdict",
      "Names a kind of study where her reply would be fair, or unfair") });
  R("random-assignment", {
    explain: { q: "Explain to a friend why tossing a coin can make a comparison fair." },
    evaluate: judge("A school wants to know whether a new reading course works. It could toss a coin for every pupil, or give the course to the pupils who are furthest behind.",
      "Which should it do?",
      "Picks one, and says what the school would learn, or who would gain",
      "Gives the best point for the other choice",
      "Suggests what would change your answer, or a way to get some of both") });
  R("post-hoc", {
    explain: { q: "Explain to a friend why \"it happened after\" is not enough to show \"it happened because\"." },
    evaluate: judge("Every time Theo wears his grandfather's watch to a match, his team seems to win. He knows that it can't matter. He still won't go without it.",
      "Is it unreasonable of him to keep wearing it?",
      "Gives a verdict, and separates what he believes from what he does",
      "Gives the best point for the opposite verdict",
      "Names a case where the same habit would do harm") });
  L({ id: "F2.6", n: 6, unit: "F2", title: "Correlation, causation and confounders", kind: "explain",
    can: "Look for what else could explain a link before you call it a cause.",
    concepts: ["correlation", "confounder", "random-assignment", "post-hoc"], main: "confounder", sittings: [2],
    prompt: { q: "Explain to a friend what a confounder is, with an example of your own." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "A school counts. Of 100 students who use the library, 70 passed the mock. Of 100 who don't, only 50 did. The head is delighted. From Monday, an hour in the library is compulsory for everybody." },
        { vote: { q: "Will the new rule raise the pass rate?", options: ["Yes, the numbers show it", "Maybe: something else could explain them", "No, it will make things worse"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Ask who goes to the library" },
        { p: "Someone thinks to ask when each student started revising. Split both groups by that (the school is invented):" },
        { table: { head: ["", "Uses the library", "Doesn't"], rows: [["Started early", "60 of 75 passed: 80%", "20 of 25 passed: 80%"], ["Started late", "10 of 25 passed: 40%", "30 of 75 passed: 40%"], ["Everyone", "70 of 100: 70%", "50 of 100: 50%"]] } },
        { list: ["Among early starters, the library makes no difference.", "Among late starters, it makes no difference.", "Early starters go to the library more AND pass more. That made the whole 20-point gap."] },
        { fork: { from: "Started early", to: ["Uses the library", "Passes the mock"], caption: "Starting early leads to both. Nothing here runs from the library to the pass." } },
        { callout: { t: "That is a confounder", body: "Something else that affects both things you are comparing. It makes them look linked when neither causes the other." } },
        { h: "Four usual stories behind a link" },
        { table: { head: ["A and B go together because…", "For example"], rows: [["A causes B", "The library helps people pass"], ["B causes A", "Doing well makes people want to revise there"], ["Something else causes both", "Starting early leads to both"], ["Chance", "It wouldn't happen again next year"]] } },
        { p: "A correlation says that two things move together. It never says which story is true." },
        { concepts: ["correlation", "confounder", "random-assignment", "post-hoc"] }
      ] },
      { t: "The case", blocks: [
        { h: "Storks and babies" },
        { p: "Across 17 European countries, those with more storks tend to have more births each year. Storks don't bring babies. One likely reason is size: a big country has room for more of both (Matthews 2000)." },
        { h: "One marshmallow now, or two later" },
        { evidence: { tag: "debated", t: "Waiting for a second treat", body: "Small children who waited longer for a second treat did better at school years later. That was often read as \"self-control causes success\". A larger study found a link about half as big. It shrank by about two thirds once children were compared with others from similar homes and with similar early skills.", src: "Shoda, Mischel & Peake 1990; Watts, Duncan & Quan 2018" } },
        { h: "How to beat a confounder" },
        { list: ["Toss a coin for each student: heads goes to the library, tails doesn't.", "Now early starters land in both groups, in about equal numbers.", "With enough students, chance evens out even what you never thought of.", "If the library group then clearly passes more, the library is the likely reason."] },
        { p: "That is random assignment. It is why one good experiment can show a cause when one survey can't." },
        { also: { ref: "maths:S2.2", t: "Maths measures how strong a correlation is." } },
        { h: "After it, so because of it?" },
        { list: ["\"I drank ginger tea, and my cold was gone within the week.\"", "Most colds go away on their own. Ask what would have happened anyway.", "This slip is called post hoc, from the Latin for \"after this\"."] }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"Correlation isn't causation\" can be lazy too" },
        { p: "Said on its own, it ends a conversation that should be starting." },
        { list: ["A correlation IS evidence. If A causes B, you would expect one.", "Nobody assigned people at random to smoke. The case against smoking was built mostly from correlations.", "Many studies agreed, heavier smokers were at more risk, the risk fell in people who stopped, and rival explanations failed one by one."] },
        { p: "So the useful reply isn't \"correlation isn't causation\". It is \"what else could explain this, and how would we check?\"" }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What makes something a confounder?", options: ["It affects both things you compare", "It happens between the two things", "It just makes the results hard to read"], a: 0,
        why: ["That is how it can make two things move together when neither causes the other.", "Something in between is part of how one causes the other. A confounder sits behind both.", "Untidy results are a nuisance. A confounder can sit behind a very tidy one."] },
      { q: "Apply · In a primary school, children with bigger feet read better. What is the best explanation?", options: ["Reading more makes feet grow", "Bigger feet help with balance and focus", "Older children have both"], a: 2, apply: true, concept: "confounder",
        why: ["Nothing about reading could do that. Look for something behind both.", "It sounds like a mechanism, but ask first what else differs between the children.", "Age affects both. Compare children of the same age, and the link should go."] },
      { q: "Apply · A maker wants to know whether its app improves spelling. Which plan would tell it most?", options: ["Compare people who chose the app with people who didn't", "Ask the app's users if their spelling has got better", "Toss a coin for each volunteer: app or no app"], a: 2, apply: true, concept: "random-assignment",
        why: ["People who choose a spelling app may care more about spelling already.", "They have nobody to compare themselves with, and they would like it to have worked.", "Chance makes the two groups much alike at the start, so a clear gap at the end points to the app."] },
      { q: "Apply · \"I changed my pillow and slept badly that night. The pillow did it.\" What should you ask first?", options: ["How often do you sleep badly anyway?", "Which shop did you buy the pillow from?", "Why didn't you change it earlier than that?"], a: 0, apply: true, concept: "post-hoc",
        why: ["If one night in three is bad anyway, one bad night says very little about the pillow.", "The brand might matter later. First find out whether there is anything to explain.", "That is about the decision. It says nothing about what caused the bad night."] },
      { q: "Apply · People who keep their phone by the bed sleep worse. Which explanation fits?", options: ["The phone keeps them awake, and nothing else would fit", "Bad sleepers reach for a phone, and nothing else would fit", "Either could, and so could a worry that causes both"], a: 2, apply: true, concept: "correlation",
        why: ["It may well do. But the same link would appear if poor sleep came first.", "That is B causing A, and it is possible. So is the other direction.", "The link alone can't choose between them. You would need a comparison that can."] }
    ],
    field: [
      { line: "\"I started wearing this bracelet in May, and I haven't been ill since. It works.\"", a: "post-hoc", options: ["post-hoc", "confounder", "straw-man", "bandwagon"] },
      { line: "\"People who own a boat live longer. So buy a boat!\" (Boat owners also tend to be richer.)", a: "confounder", options: ["ad-hominem", "post-hoc", "confounder", "false-dilemma"] },
      { line: "\"The new manager came, and then sales went up. What a manager!\"", a: "post-hoc", options: ["false-dilemma", "post-hoc", "ad-hominem", "slippery-slope"] }
    ],
    stories: "A village blames the stranger because the well went dry after she arrived. Let your reader notice the confounder before the villagers do: what brought her there also dried the well.",
    ref: "Correlation: they move together. Ask: does A cause B, does B cause A, does something else cause both, or is it chance? A confounder affects both. Random assignment evens confounders out. After is not because.",
    dialogue: { id: "F2.6", title: "The compulsory library hour", start: "a",
      nodes: {
        a: q("ren", "sceptical", "70% against 50%! And you're still telling the head not to do it? What more do you want?", [
          c("To know who chooses the library.", ["who", "chooses", "kind"], "b1", "You asked who chooses to use the library."),
          c("Nothing. That's a big gap.", ["nothing", "big", "gap"], "b2", "You found the gap convincing."),
          c("A fair test: toss a coin.", ["coin", "test", "random", "toss"], "b1", "You asked for a fair test.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "Early starters use the library more, and they pass more. What happens if you compare only early starters with each other?", [
          c("The gap disappears.", ["disappear", "gone", "vanish", "gap"], "c", "You saw the gap disappear once like was compared with like."),
          c("Library users still win.", ["still", "win", "users"], "c", "You expected the library to matter anyway.")],
          c("", [], "c", "You compared like with like.")),
        b2: q("kurenai", "thinking", "Tall children are better at long division than short ones. That is a big gap too. Would you stretch them?", [
          c("No: they're just older.", ["older", "age", "no"], "c", "You spotted age behind the tall children."),
          c("That's different, though.", ["different", "though"], "c", "You weren't sure the two cases were alike.")],
          c("", [], "c", "You looked at a gap with another cause.")),
        c: q("ren", "thinking", "But an hour in the library can't hurt. Even if it's only a correlation, why not do it?", [
          c("It costs an hour they could use better.", ["costs", "hour", "better", "time"], "e1", "You counted what the hour costs."),
          c("Fine, but measure whether it works.", ["measure", "fine", "check"], "e1", "You let it go ahead, as long as someone checks."),
          c("True. Do it anyway.", ["true", "anyway", "do it"], "e2", "You said to do it anyway.")],
          c("", [], "e1", "You weighed a cheap guess.")),
        e1: end("kurenai", "pleased", "A cheap guess can be worth trying. Just don't call it proved, and look at what happens. Next: the checkpoint, and a missing score."),
        e2: end("kurenai", "thinking", "Then promise me one thing: someone writes down the pass rate, and what else changed that year.")
      } }
  });

  /* ================= F2.7 Checkpoint: the detective's update ================= */
  L({ id: "F2.7", n: 7, unit: "F2", title: "Checkpoint: the detective's update", kind: "checkpoint",
    can: "Follow a mystery clue by clue, and end exactly as sure as the evidence allows.",
    concepts: [], main: null,
    pages: [
      { t: "The case of the missing score", blocks: [
        { h: "Friday, 7 p.m., the music room" },
        { story: "The orchestra's only handwritten score has gone from its case. The concert is tomorrow. A visiting orchestra rehearsed here this afternoon, and the first violin is already pointing at them. Kurenai opens a notebook instead. \"Before anybody accuses anybody,\" she says, \"how do things usually go missing here?\"" },
        { p: "The school keeps a log of 1,000 things that went missing on days with visitors in the building, like today. It says what had really happened each time, and what the room looked like." },
        { table: { head: ["What had happened", "Of 1,000", "Case left open", "Window unlatched"], rows: [["Tidied away", "600", "10%", "20%"], ["Borrowed by a player", "300", "40%", "20%"], ["Taken by a visitor", "100", "60%", "80%"]] } },
        { list: ["Clue A: the case was left open.", "Clue B: the caretaker tells you that the window is unlatched.", "Clue C: the second violin says, \"I heard from the caretaker that the window was unlatched.\""] },
        { p: "Take the clues one at a time. Count, and keep the counts: you will need them. Suppose that within each row the two clues don't affect each other: of the tidied cases, 20% have an unlatched window whether the case was open or shut." }
      ] }
    ]
  });
  M.checkpoint({ unit: "F2", title: "F2 checkpoint · the detective's update",
    concepts: ["credence", "base-rate", "test-errors", "bayes-rule", "flipped-conditional", "likelihood-ratio", "updating", "confirmation-bias", "extraordinary-claims", "independent-evidence", "confounder"],
    cards: ["base-rate:0", "test-errors:1", "bayes-rule:0", "flipped-conditional:0", "likelihood-ratio:1", "independent-evidence:0", "calibration:1", "confounder:0"],
    apply: [
      { q: "Clue A: the case was left open. Count the cases in the log that fit. Which explanation is now the likeliest?", options: ["A visitor took it", "A player borrowed it", "It was only tidied away"], a: 1, concept: "base-rate",
        why: ["An open case fits a visitor best, but there are only 60 of those: 60% of 100. The base rate matters.", "60 tidied, 120 borrowed and 60 taken fit an open case. So 120 of 240 were borrowed: 50%.", "It was the likeliest before the clue. Now only 60 of those 600 cases still fit."] },
      { q: "Clue B: the window is unlatched too. Start from the 60, 120 and 60 that are left. How likely is it now that a visitor took the score?", options: ["80%", "About 57%", "About 33%"], a: 1, concept: "bayes-rule",
        why: ["That flips the conditional: 80% of visitors leave the window unlatched. You need the share of these cases that are visitors.", "12 tidied, 24 borrowed and 48 taken still fit. 48 out of 84 is about 57%.", "That is one explanation out of three, as if all were equally likely. The clues say otherwise."] },
      { q: "Clue C: the second violin says that the window was unlatched. She heard it from the caretaker, who told you the same. How far should you move?", options: ["Up again: that is two witnesses", "Down: she is only gossiping", "Not at all: it is the same clue"], a: 2, concept: "independent-evidence",
        why: ["Two voices, one source. If the caretaker is wrong, so is she.", "A repeat gives you no reason to doubt the window. It just gives you nothing new.", "It repeats clue B, so you would hear it whoever took the score. You stay at about 57%."] },
      { q: "You can check one more thing before the first violin makes a scene. Which would help you most?", options: ["Footprints under the window: 90% likely with a visitor, 1% otherwise", "A chair out of place: 50% likely with a visitor, 50% likely otherwise", "The visitors were in a hurry: 95% likely with a visitor, 90% otherwise"], a: 0, concept: "likelihood-ratio",
        why: ["90 times likelier with a visitor. Finding them would take you from about 57% to about 99%. Finding none would take you well down.", "As likely either way, so it is worth nothing, whatever you find.", "95 against 90 is barely above 1. People are nearly always in a hurry."] }
    ],
    map: { claims: ["A visitor probably took the score.", "Of the 84 cases that fit both clues, 48 were visitors.", "An unlatched window is 4 times likelier with a visitor.", "Most things that go missing here were only tidied away.", "When things are tidied away, the case is rarely left open."],
      model: [{ t: 0, j: null, d: 0 }, { t: 1, j: "because", d: 1 }, { t: 2, j: "because", d: 2 }, { t: 3, j: "but", d: 1 }, { t: 4, j: "but", d: 2 }] },
    synthesis: { q: "The first violin says: \"Open case, open window, and two people say so. It was the visitors. I'm telling the head tonight.\" In a few bullets: how sure should she be, and what should she do first?",
      rubric: [
        { t: "Gives a number near 57%, or says \"more likely than not, but far from certain\"", concept: "updating", rung: "Explain" },
        { t: "Says that the second person adds nothing, because she only repeats the caretaker", concept: "independent-evidence", rung: "Explain" },
        { t: "Gives the other explanations their due: tidied or borrowed is still about 43%", concept: "base-rate", rung: "Evaluate" },
        { t: "Suggests a check that could show the visitors did NOT take it", concept: "confirmation-bias", rung: "Evaluate" }] }
  });
  M.spine();
})();

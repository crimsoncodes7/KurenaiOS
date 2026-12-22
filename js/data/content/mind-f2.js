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

  /*NEXT*/
  M.spine();
})();

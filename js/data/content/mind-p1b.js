/* Kurenai OS — data/content/mind-p1b.js
   Mind · Philosophy · P1.U1, Living well: Aristotle: P1.6 to P1.9 (docs/mind-plan.md §2.1).
   AUTHORED and original, on F2's shape (js/data/content/mind-f2.js lists the page blocks). Aristotle
   is quoted only in W. D. Ross's translation, by book and chapter; everyone later is in our own words
   with a name and a year. A finding carries its evidence tag (invariant 141); a philosopher's view
   never does. The people, the band and the boat club are invented. */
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

  /* ================= P1.6 Practical wisdom ================= */
  C({ id: "phronesis", name: "Practical wisdom (phronesis)", lesson: "P1.6", gist: "Judging well what to do, here and now, for the sake of a good life.",
    keyPoints: ["Practical wisdom is judging well what to do, here and now", "Rules aren't enough: you also have to see what this case is like", "It grows with experience, not only with lessons", "It needs good aims, while cleverness can serve any aim", "It ends in acting, not only in a good opinion"],
    cards: [["What is practical wisdom (phronesis)?", "The skill of judging well what to do, here and now, for the sake of a good life, and then doing it."],
      ["Practical wisdom and cleverness: what is the difference?", "Cleverness finds the way to any goal, good or bad. Practical wisdom needs a good goal as well.", "distinction"],
      ["Why did Aristotle think that young people don't yet have practical wisdom?", "It deals with particular cases, and those become familiar only through experience, which takes time."]],
    links: [{ to: "virtue", type: "guides" }, { to: "golden-mean", type: "finds" }, { to: "akrasia", type: "can be beaten by" }] });
  C({ id: "akrasia", name: "Akrasia", lesson: "P1.6", gist: "Judging that one thing is best, and freely doing another.",
    keyPoints: ["Akrasia is acting against what you yourself judge best", "You do it freely: nobody makes you", "It can be weak: you decided, then gave way", "It can be hasty: you acted before you thought", "Someone who sees nothing wrong in the act isn't akratic"],
    cards: [["What is akrasia?", "Judging that one thing is best, and freely doing something else. It is often called weakness of will."],
      ["What two kinds of akrasia did Aristotle describe?", "Weakness: you think it through, then give way. Impetuosity: feeling moves you before you have thought."],
      ["Why did Socrates say that akrasia never happens?", "He held that nobody does what they judge to be worse. If they seem to, they are mistaken about what is best."]],
    links: [{ to: "phronesis", type: "defeats" }, { to: "habituation", type: "is weakened by" }] });
  R("phronesis", {
    evaluate: judge("A school wants one rule for late homework: a mark off, and no excuses. \"Leave it to my judgement instead,\" says a teacher. \"I know my pupils.\"",
      "Should the school use the rule, or the teacher's judgement?",
      "Takes a side, and says what the rule misses, or what judgement can get wrong",
      "Gives the best reason that someone would have for the other choice",
      "Names a school, a teacher or a case where your answer would change") });
  R("akrasia", {
    explain: { q: "Explain to a friend how someone can know what is best and still not do it." },
    evaluate: judge("Dov says that practising the cello matters more to him than games. Most evenings he plays games. \"Then you don't really believe it,\" says his sister. \"I do,\" he says. \"I'm just weak.\"",
      "Who is right about Dov?",
      "Picks an answer, and says what in Dov's evenings supports it",
      "Says fairly what the other one of them would point to",
      "Says what you would need to know about Dov to change your mind") });
  L({ id: "P1.6", n: 6, unit: "P1.U1", title: "Practical wisdom", kind: "explain",
    can: "Say what good judgement adds to good rules, and what goes wrong when you know better and don't do it.",
    concepts: ["phronesis", "akrasia"], main: "phronesis", sittings: [2],
    prompt: { q: "Explain to a friend what practical wisdom is, and why knowing the right rules isn't enough." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "The interval at the winter concert. Sora lost his place twice in the first half, and everyone heard. He finds Ren by the stage door. \"How did I do?\" he says. \"Honestly.\" He goes back on in ten minutes. Ren opens his mouth. \"Be honest\" and \"be kind\" are both good rules, and neither of them has told him what to say." },
        { vote: { q: "What is Ren missing?", options: ["A better rule", "A clearer look at this moment", "Nothing: he should just say it", "Practice at moments like this"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Knowing the rule isn't knowing what to do" },
        { p: "Virtue gives you good aims. The mean tells you to avoid too much and too little. But how much is too much, today, with this person? Something has to read the moment." },
        { p: "Aristotle calls that skill phronesis. In English it is usually \"practical wisdom\"." },
        { list: ["It asks what a good life calls for, here and now.", "It sees which facts of the case matter.", "It ends in doing something, not in a fine opinion."] },
        { table: { head: ["What you have", "What it gives you", "What it can't do alone"], rows: [["Good rules", "What is true in general", "Tell you what this case is like"], ["Cleverness", "A way to reach any goal", "Tell you which goals are worth reaching"], ["Practical wisdom", "A good goal, and the act that fits", "Come quickly: it takes experience"]] } },
        { callout: { t: "Aristotle, Nicomachean Ethics VI.12, trans. W. D. Ross", body: "\"…it is impossible to be practically wise without being good.\" A clever thief finds the best way in. That is skill, and it isn't wisdom." } },
        { h: "When you know, and still don't" },
        { p: "Good judgement can lose. You judge that one thing is best, and you freely do another. The Greek word is akrasia. Ross translates it as \"incontinence\"; people now often say \"weakness of will\"." },
        { fork: { from: "You act against your own judgement", to: ["Weak: you thought it through, then gave way", "Hasty: feeling moved first, and thinking came after"], caption: "Aristotle's two kinds (Nicomachean Ethics VII.7). Both leave you sorry." } },
        { list: ["If you see nothing wrong in it, that isn't akrasia. You are doing what you think best.", "If you are tempted and hold on, that isn't akrasia either. That is self-control."] },
        { concepts: ["phronesis", "akrasia"] }
      ] },
      { t: "The case", blocks: [
        { h: "Aristotle orders lunch" },
        { callout: { t: "Nicomachean Ethics VI.7, trans. W. D. Ross", body: "\"…if a man knew that light meats are digestible and wholesome, but did not know which sorts of meat are light, he would not produce health, but the man who knows that chicken is wholesome is more likely to produce health.\"" } },
        { p: "Never mind the diet. Look at the shape. To act, you need a general truth and a particular one." },
        { std: { premises: ["Light meat is good for you. (the rule)", "This is light meat. (what is in front of you)"], conclusion: "So eat this." } },
        { list: ["The first man has line 1, and no line 2. He can recite the rule and still not know what to eat.", "The second man has no theory at all, and he gets lunch right.", "It is best to have both, Aristotle says. If you can have only one, take the second."] },
        { h: "Back at the stage door" },
        { table: { head: ["Ren asks himself", "What he sees"], rows: [["What matters here?", "Honesty, kindness, and that Sora plays well"], ["What is this moment like?", "He goes back on in ten minutes. The first half can't be mended"], ["What is he really asking?", "Perhaps, \"Can I still do this?\""], ["So what fits?", "\"You lost your place twice, and you found it again both times. Do that.\""]] } },
        { list: ["It is true, it is kind, and he can use it now.", "Tomorrow, with an hour to spare, a wise friend would say more. Same rules, different moment."] },
        { h: "The gap between meaning to and doing" },
        { evidence: { tag: "robust", t: "Meaning to changes more than doing does", body: "Two researchers put together 47 experiments that had made people mean more strongly to do something. What people did changed as well, but by less. A medium-to-large change in what they meant to do went with a small-to-medium change in what they did.", src: "Webb & Sheeran 2006, 47 experimental tests added up" } },
        { evidence: { tag: "robust", t: "Deciding before the moment comes", body: "Some people don't only set a goal. They decide when, where and how: \"If I sit down on the bus, then I open my cards.\" Over 94 tests, people with a plan like that got further with their goals on average, and the effect was medium to large.", src: "Gollwitzer & Sheeran 2006, 94 tests added up" } },
        { note: "Not every gap is akrasia. People also forget, change their minds, or find the door locked." }
      ] },
      { t: "The pushback", blocks: [
        { h: "Socrates: it can't happen" },
        { callout: { t: "Aristotle reporting Socrates, Nicomachean Ethics VII.2, trans. W. D. Ross", body: "\"…no one, he said, when he judges acts against what he judges best—people act so only by reason of ignorance.\"" } },
        { p: "It is stronger than it looks. Here is the best case for it:" },
        { list: ["You start one more episode at midnight. Nobody made you.", "So at that moment it must have looked best to you.", "\"I knew better\" is what you say in the morning. At midnight you didn't."] },
        { h: "Aristotle goes half way" },
        { list: ["This view, he says, \"plainly contradicts the observed facts\". We do seem to see people act against their judgement.", "But something is wrong with their knowledge in that moment. He compares them with people who are asleep or drunk (VII.3).", "They can say the right words, as an actor says lines. The words aren't doing any work."] },
        { h: "Is it really about judgement?" },
        { p: "Richard Holton (1999) thinks that weakness of will is something else: giving up a resolution too easily. You can do that even if you have changed your mind about what is best." },
        { callout: { t: "A worry to keep for lesson 8", body: "If practical wisdom can't be written down as rules, how do you check who has it? And what should the rest of us do until we get there?" } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What does practical wisdom add to knowing good rules?", options: ["Seeing what they ask for in this case", "A longer list of rules for the rarer cases", "Permission to drop any rule that doesn't suit"], a: 0,
        why: ["A rule speaks in general. Somebody still has to see what is in front of them, and act on it.", "However long the list gets, somebody has to see which rule this case falls under.", "Someone wise doesn't drop honesty at the stage door. They find the honest thing that fits."] },
      { q: "Apply · Ana has read every guide to running a food stall. Bo has run one for years, and has read nothing. The queue is long, the rice is low and a child has lost her purse. By Aristotle's chicken, who is likelier to do well?", options: ["Ana, since general knowledge covers every case", "Bo, since he knows cases like this one", "Neither, since this isn't a question of ethics"], a: 1, apply: true, concept: "phronesis",
        why: ["The guides say what is true in general. They can't tell her which thing in front of her matters first.", "He is the man who knows that chicken is wholesome. Both kinds are best, but if you have one, this is the one to have.", "The purse and the queue are about how to treat people. Practical wisdom covers small days as well as large ones."] },
      { q: "Apply · Vera always knows just what to say, and when. She uses it to get other people blamed for her mistakes. Is she practically wise?", options: ["Yes, since she reads each moment so well", "Yes, but only about her own affairs", "No, she is clever with a bad aim"], a: 2, apply: true, concept: "phronesis",
        why: ["Reading the moment is half of it. The other half is having an aim that is worth it.", "Getting other people blamed isn't part of a good life for her either, on Aristotle's view.", "That is just the line he draws. Without good aims, the same skill is only cleverness."] },
      { q: "Apply · Which of these is akrasia?", options: ["Ivo thinks he should sleep, and starts another episode", "Jun sees nothing wrong with late nights, and stays up again", "Kit goes to bed early, and a fire alarm keeps him awake"], a: 0, apply: true, concept: "akrasia",
        why: ["He judges that sleep is best, and freely does something else. That is the whole of it.", "He acts on his judgement. You may think it a poor one, but he isn't going against it.", "He did what he thought best. The alarm wasn't his choice."] },
      { q: "Apply · Lena snaps at her brother over a joke before she has thought at all. A moment later she sees that it was wrong, and she is sorry. If this is her habit, what would Aristotle call it?", options: ["A bad character, because she chose to hurt him", "The hasty kind, as feeling got there first", "The weak kind, as she decided and then gave way"], a: 1, apply: true, concept: "akrasia",
        why: ["She didn't choose it as a good thing to do. Being sorry shows that her judgement was against it.", "She would have decided against it, if she had stopped to decide. Feeling didn't wait.", "The weak kind thinks first and then loses. She never got as far as thinking."] }
    ],
    stories: "A character who knows better is more use to you than one who doesn't. Let the reader hear the right decision being made, out loud and in good faith. Then put the one thing that undoes it behind the next door.",
    ref: "Practical wisdom is judging well what to do, here and now. It takes good aims, a true look at the case, and experience. Cleverness serves any aim. Akrasia is acting against your own judgement: weak if you gave way, hasty if you never stopped to think.",
    dialogue: { id: "P1.6", title: "At the stage door", start: "a",
      nodes: {
        a: q("ren", "serious", "Be honest: it's a good rule, and I kept it. Sora went back on in tears. What did I do wrong?", [
          c("You picked the wrong moment.", ["moment", "picked"], "b1", "You told Ren that he picked the wrong moment."),
          c("Nothing. He asked and you answered.", ["nothing", "asked", "answered"], "b2", "You said that Ren did nothing wrong."),
          c("You kept one rule and forgot the rest.", ["one rule", "forgot", "rest"], "b3", "You said that Ren had kept one rule and forgotten the rest.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "So there is a right moment. How could he have found it?", [
          c("By looking at Sora, not at the rule.", ["looking", "sora"], "c", "You sent him to look at Sora."),
          c("By having been there before.", ["been", "before"], "c", "You trusted experience to show it."),
          c("He needs a rule about timing.", ["timing", "needs"], "b4", "You wanted a rule about timing.")],
          c("", [], "c", "You looked for how he could have known.")),
        b4: q("kurenai", "thinking", "Then write it: \"Never tell the truth in an interval.\" Now suppose his music is upside down on the stand, and he hasn't noticed.", [
          c("Then I'd add an exception.", ["exception", "add"], "c", "You added an exception, and the rule grew."),
          c("Then the rule is no good.", ["no good", "useless"], "c", "You gave up the rule at the first hard case.")],
          c("", [], "c", "You tested your rule on a new case.")),
        b2: q("kurenai", "curious", "He asked how he did. Was that all he was asking?", [
          c("No. He was asking if he could go on.", ["go on", "could"], "c", "You heard a second question under the first."),
          c("Yes. Guessing is how friends start lying.", ["guess", "lying", "yes"], "c", "You held him to the words that he used."),
          c("I'd have to see his face.", ["face", "see"], "c", "You wanted to see his face before you answered.")],
          c("", [], "c", "You asked what Sora really meant.")),
        b3: q("kurenai", "curious", "Honest, kind, brave. When they all speak at once, which one wins?", [
          c("It depends on what's needed.", ["depends", "needed"], "c", "You let the case decide between the virtues."),
          c("Honesty, every time.", ["honesty", "every"], "c", "You put honesty first, whatever the case."),
          c("Find words that keep them all.", ["find", "words", "keep"], "c", "You looked for words that keep all the virtues.")],
          c("", [], "c", "You weighed the virtues in your own way.")),
        c: q("ren", "thinking", "Now the awkward part. I did think, \"Wait until tomorrow.\" Then I said it anyway. So did I really know?", [
          c("Yes. You knew, and you gave way.", ["yes", "gave way"], "e1", "You said that Ren knew, and gave way."),
          c("No, or you'd have waited.", ["no", "waited"], "e2", "You said that he can't really have known."),
          c("You had the words, like an actor.", ["words", "actor"], "e3", "You said that he had the words and not the knowledge.")],
          c("", [], "e1", "You answered Ren in your own words.")),
        e1: end("kurenai", "pleased", "Then you side with what we seem to see every day: people do act against their own judgement. Next time, he could decide before the door opens."),
        e2: end("kurenai", "thinking", "Then you stand with Socrates. It's a tidy view. The price is that nobody has ever knowingly done the worse thing, and that includes you."),
        e3: end("ren", "conceding", "The right words, and nobody at home behind them. That's Aristotle's own picture. I'm not sure I'm flattered.")
      } }
  });

  M.spine();
})();

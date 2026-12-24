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
    cards: [["What is practical wisdom (phronesis)?", "The virtue of judging well what to do, here and now, for the sake of a good life, and then doing it."],
      ["Practical wisdom and cleverness: what is the difference?", "Cleverness finds the way to any goal, good or bad. Practical wisdom needs a good goal as well.", "distinction"],
      ["Why did Aristotle think that young people don't yet have practical wisdom?", "It deals with particular cases, and those become familiar only through experience, which takes time."]],
    links: [{ to: "virtue", type: "guides" }, { to: "golden-mean", type: "finds" }, { to: "akrasia", type: "rules out" }] });
  C({ id: "akrasia", name: "Akrasia", lesson: "P1.6", gist: "Judging that one thing is best, and freely doing another.",
    keyPoints: ["Akrasia is acting against what you yourself judge best", "You do it freely: nobody makes you", "It can be weak: you decided, then gave way", "It can be hasty: you acted before you thought", "Someone who sees nothing wrong in the act isn't akratic"],
    cards: [["What is akrasia?", "Judging that one thing is best, and freely doing something else. It is often called weakness of will."],
      ["What two kinds of akrasia did Aristotle describe?", "Weakness: you think it through, then give way. Impetuosity: feeling moves you before you have thought."],
      ["Why did Socrates say that akrasia never happens?", "He held that nobody does what they judge to be worse. If they seem to, they are mistaken about what is best."]],
    links: [{ to: "phronesis", type: "falls short of" }, { to: "habituation", type: "is weakened by" }] });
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
        { p: "Aristotle calls it phronesis. In English it is usually \"practical wisdom\". He counts it as a virtue too, but one of thinking." },
        { list: ["It asks what a good life calls for, here and now.", "It sees which facts of the case matter.", "It ends in doing something, not in a fine opinion."] },
        { table: { head: ["What you have", "What it gives you", "What it can't do alone"], rows: [["Good rules", "What is true in general", "Tell you what this case is like"], ["Cleverness", "A way to reach any goal", "Tell you which goals are worth reaching"], ["Practical wisdom", "A good goal, and the act that fits", "Come quickly: it takes experience"]] } },
        { callout: { t: "Aristotle, Nicomachean Ethics VI.12, trans. W. D. Ross", body: "\"…it is impossible to be practically wise without being good.\" A clever thief finds the best way in. That is skill, and it isn't wisdom." } },
        { h: "When you know, and still don't" },
        { p: "Judging well isn't the end of it. You can judge that one thing is best, and freely do another. The Greek word is akrasia. Ross translates it as \"incontinence\"; people now often say \"weakness of will\"." },
        { fork: { from: "You act against your own judgement", to: ["Weak: you thought it through, then gave way", "Hasty: feeling moved first, and thinking came after"], caption: "Aristotle's two kinds (Nicomachean Ethics VII.7). Both leave you sorry." } },
        { list: ["If you see nothing wrong in it, that isn't akrasia. You are doing what you think best.", "If you are tempted and hold on, that isn't akrasia either. That is self-control.", "So someone who gives way isn't yet practically wise, he says (VII.10). To have that, you must be able to act on what you know."] },
        { concepts: ["phronesis", "akrasia"] }
      ] },
      { t: "The case", blocks: [
        { h: "Aristotle orders lunch" },
        { callout: { t: "Nicomachean Ethics VI.7, trans. W. D. Ross", body: "\"…if a man knew that light meats are digestible and wholesome, but did not know which sorts of meat are light, he would not produce health, but the man who knows that chicken is wholesome is more likely to produce health.\"" } },
        { p: "Never mind the diet. Look at the shape. To act, you need a general truth and a particular one." },
        { std: { premises: ["Light meat is good for you. (the rule)", "This is light meat. (what is in front of you)"], conclusion: "So eat this." } },
        { list: ["The first man has the rule and not the second line. He can recite it and still not know what to eat.", "The second man has no theory at all, and he gets lunch right.", "It is best to have both, Aristotle says. If you can have only one, take the second."] },
        { h: "Back at the stage door" },
        { table: { head: ["Ren asks himself", "What he sees"], rows: [["What matters here?", "Honesty, kindness, and that Sora plays well"], ["What is this moment like?", "He goes back on in ten minutes. The first half can't be mended"], ["What is he really asking?", "Perhaps, \"Can I still do this?\""], ["So what fits?", "\"You lost your place twice, and you found it again both times. Do that.\""]] } },
        { list: ["It is true, it is kind, and he can use it now.", "Tomorrow, with an hour to spare, a wise friend would say more. Same rules, different moment."] },
        { h: "The gap between meaning to and doing" },
        { evidence: { tag: "robust", t: "Meaning to do it is only part of the way", body: "Two researchers put together 47 experiments that had made people mean more strongly to do something. What people did changed as well, but by less. A medium-to-large change in what they meant to do went with a small-to-medium change in what they did.", src: "Webb & Sheeran 2006, 47 experimental tests added up" } },
        { evidence: { tag: "robust", t: "Deciding before the moment comes", body: "Some people don't only set a goal. They decide when, where and how: \"If I sit down on the bus, then I open my cards.\" People with a plan like that do get further on average. In 2006, 94 tests added up to a medium-to-large effect. By 2024 there were 642. Studies that find nothing often go unpublished, and once the reviewers allowed for that, the effect was small.", src: "Gollwitzer & Sheeran 2006; Sheeran, Listrom & Gollwitzer 2024" } },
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

  /* ================= P1.7 Friendship ================= */
  C({ id: "friendship-of-virtue", name: "Friendship of virtue", lesson: "P1.7", gist: "Friends who like each other for who they are, and want good things for each other for the other's sake.",
    keyPoints: ["You like your friend for their character, not for what you get", "You each want good things for the other, for the other's sake", "It takes time and trust, so you can't have many", "It lasts while your characters do; use and fun can stop sooner", "It is useful and pleasant too, but it doesn't rest on that"],
    cards: [["What are Aristotle's three kinds of friendship?", "Friendship for use, friendship for pleasure, and friendship of virtue, which rests on each other's character."],
      ["What does a friendship of virtue rest on?", "On each other's character. Each wants good things for the other, for the other's own sake."],
      ["Why do friendships for use or pleasure end more easily?", "They rest on something that can stop. When the use or the fun goes, so does the reason for the friendship."],
      ["Friendship of virtue and friendship for pleasure: both are fun, so what is the difference?", "In one, the fun is why you are friends. In the other it comes along with liking who the person is.", "distinction"]],
    links: [{ to: "virtue", type: "rests on" }, { to: "eudaimonia", type: "is part of" }, { to: "phronesis", type: "is helped by" }] });
  R("friendship-of-virtue", {
    explain: { q: "Explain to a friend what makes a friendship of virtue different from Aristotle's other two kinds." } });
  L({ id: "P1.7", n: 7, unit: "P1.U1", title: "Friendship", kind: "contested",
    can: "Tell Aristotle's three kinds of friendship apart, and take a position on which of them are real.",
    concepts: ["friendship-of-virtue"], main: "friendship-of-virtue", sittings: [2],
    prompt: { q: "Is a friendship that rests on good character the only real kind?", options: ["Yes: the other two are only useful or pleasant company", "It is the best kind, but the other two are real as well", "No: a shared history matters more than good character", "No: no kind is better, as long as both people want it"] },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "The exams are over, and the study group's chat has gone quiet. Ren scrolls back. Mika sent him her notes every single week. Theo made him laugh at every lunch. And Sana told him, one wet Tuesday, that he had been unfair to someone. Then she waited for him while he put it right." },
        { vote: { q: "Suppose Ren moves to another town. Who will still be a friend in a year?", options: ["Mika, who shared her notes", "Theo, who made him laugh", "Sana, who told him off", "Nobody could tell from this"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Ask what it rests on" },
        { p: "Aristotle gives friendship two whole books of the Nicomachean Ethics. His question is simple. What do you like this person for? He finds three answers." },
        { table: { head: ["A friendship for", "You like them for", "It ends when"], rows: [["Use", "The help you get", "You no longer need it"], ["Pleasure", "The fun you have", "It stops being fun"], ["Virtue", "Who they are", "One of you stops being that person"]] } },
        { list: ["In all three, both people wish each other well, and both know it. Liking somebody from a distance isn't friendship yet.", "Use and pleasure aren't bad reasons. They are only easy to lose.", "The third kind is useful and pleasant as well. That isn't what holds it up."] },
        { h: "What the third kind is like" },
        { callout: { t: "Aristotle, Nicomachean Ethics VIII.3, trans. W. D. Ross", body: "\"Now those who wish well to their friends for their sake are most truly friends…\"" } },
        { list: ["You want things to go well for them, even when you gain nothing. He calls such a friend \"another self\" (IX.4).", "You can trust each other, because you have seen each other tested.", "It is slow: \"a wish for friendship may arise quickly, but friendship does not\" (VIII.3).", "It is rare. It takes time, and it takes two people worth it."] },
        { note: "Aristotle's word, philia, is wider than ours. It covers family, business partners and fellow citizens, so \"a friend for use\" sounded less odd in Greek." },
        { concepts: ["friendship-of-virtue"] }
      ] },
      { t: "The case", blocks: [
        { h: "Take away the reason" },
        { p: "Here is a way to find out what a friendship rests on. Take the reason away in your head, and look at what is left." },
        { table: { head: ["Ren's friend", "Take away", "What might be left"], rows: [["Mika", "The notes", "A polite nod, unless there was more to it"], ["Theo", "The jokes", "Not much to say on a bad day"], ["Sana", "Any use or fun she brings", "Someone who still wants him to be fair, and to be well"]] } },
        { list: ["It is only a guess. One wet Tuesday doesn't prove a character.", "Friendships move. Mika's could grow into the third kind, if they stay long enough to find out who the other is."] },
        { h: "What goes wrong between friends" },
        { p: "Aristotle doesn't blame people for ending a friendship of use when the use ends. The harm comes from pretending." },
        { callout: { t: "Nicomachean Ethics IX.3, trans. W. D. Ross", body: "\"…most differences arise between friends when they are not friends in the spirit in which they think they are.\"" } },
        { list: ["If I like you for your notes and let you think it is for yourself, you have a real complaint.", "If a good friend starts to go wrong, help first, he says. You may let go if they can't be helped.", "Even then, remember what you were to each other."] },
        { h: "Is it true that it takes time?" },
        { evidence: { tag: "debated", t: "Hours, not days", body: "Jeffrey Hall asked 355 adults who had moved home in the last six months about somebody new they had met, and followed 112 first-year students for some weeks. By his estimate, it took about 50 hours together to become casual friends, and more than 200 to become close ones. Hours spent working together counted for less. It is one researcher's estimate, and it rests on people's own guesses at the hours.", src: "Hall 2019, two studies" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "Would anybody just as good do?" },
        { p: "Suppose I like you for your good character. Then along comes someone with the same character, or a better one. Shouldn't I swap? That sounds wrong. A friend isn't a post to be filled." },
        { list: ["David Brink (1999) thinks that the missing piece is history. What counts isn't only what you are like, but what we have been through.", "A defender of Aristotle can answer that he saw this. Friends must live side by side and learn to trust each other. You can't swap in someone you haven't done that with."] },
        { h: "The best case that the other two are real" },
        { list: ["The friend who makes you laugh in a hard week has done you real good.", "We are all mixed. If only good people have friends, most of us have none.", "John Cooper (1977) reads Aristotle himself more gently: even friends for use or fun can want good things for each other, for the other's sake."] },
        { h: "The best case that only the third is" },
        { list: ["Ask who would tell you a hard truth, and stay afterwards.", "If somebody goes when the fun goes, then it was the fun they liked, and not you.", "Calling all three \"real\" hides the one difference you will most need to know."] },
        { h: "And is it always good to be a good friend?" },
        { p: "Dean Cocking and Jeanette Kennett (2000) think not. You can be a perfectly good friend to someone while helping them to do something wrong. If so, being a good friend and being a good person can come apart, and Aristotle's best kind isn't what makes a friendship close. A defender answers that a friend who cares how your life goes would try to stop you." },
        { callout: { t: "Where they really disagree", body: "Everyone here can agree that Sana is a good friend to have. The question is what makes her one: her character, the years, or how much the two of them want it. Decide that, and you have your position." } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What makes a friendship of virtue last longer than the others, on Aristotle's view?", options: ["Good people never have quarrels with one another", "Good people are of more use to one another", "Character changes less than use or fun does"], a: 2,
        why: ["He doesn't say that. He says that they trust each other, so slander and doubt do less harm.", "They are useful to each other, but the friendship doesn't rest on it.", "It rests on who the two of them are. That is steadier than what they need or enjoy this year."] },
      { q: "Apply · Two neighbours share lifts to work. One changes jobs. They wave, and stop calling. Both seem content. What would Aristotle say?", options: ["It was for use, and nobody has been wronged", "One of them must have been pretending all along", "It was a friendship of virtue that went wrong"], a: 0, apply: true, concept: "friendship-of-virtue",
        why: ["The use ended, and so did the friendship. He finds nothing strange in that, as long as nobody pretended.", "Nothing here suggests it. Both knew what it was, and that is why neither feels cheated.", "It never rested on character. We only hear about the lifts."] },
      { q: "Apply · Ife finds out that her friend only ever rang her to get concert tickets. He had always said, \"It's you I like, not the tickets.\" What is her complaint?", options: ["He used her, and use has no place in friendship", "He let her think it was about who she is", "He should have liked her for longer than he did"], a: 1, apply: true, concept: "friendship-of-virtue",
        why: ["Use can be a fair basis if both of them know it. Plenty of friends start that way.", "That is Aristotle's point: the trouble comes when friends aren't friends in the way they think they are.", "Nobody owes a feeling for a set time. What hurts is that the feeling was never what he said."] },
      { q: "Apply · Which of these is the best sign of a friendship of virtue?", options: ["They've spoken every day for years, mostly about the same game", "They agree on everything, and neither has ever upset the other", "She lost a prize to him, and was glad for him all the same"], a: 2, apply: true, concept: "friendship-of-virtue",
        why: ["Time is needed, but it isn't enough. This could rest on the game.", "That may be good luck, or it may be that hard things never get said. It doesn't show what either is liked for.", "She wanted good things for him when it cost her something. That is wishing him well for his own sake."] },
      { q: "Apply · Ola's old friend has begun to lie to people for money. Ola doesn't know what to do. What comes first, for Aristotle?", options: ["To help him change, if he still can", "To end it, since it can't be real now", "To stay whatever happens, as a friend would"], a: 0, apply: true, concept: "friendship-of-virtue",
        why: ["Helping a friend's character matters more than helping with money, he says. Letting go comes later, if it comes.", "He says that there would be nothing strange in it, but only when the friend can't be saved.", "His view is that nobody has to go on loving what is bad, or become like it."] }
    ],
    stories: "Give your hero one friend of each kind, and don't say which is which. Then take something away: the money, the fame, the jokes. The reader learns who was who at the same moment as the hero does.",
    ref: "Ask what a friendship rests on: use, pleasure or character. The first two end when the use or the fun does. The third wants good things for you, for your sake, and takes time. The hard question is whether character is enough, or whether it is your history that makes this friend this friend.",
    dialogue: { id: "P1.7", title: "Take away the jokes", start: "a",
      nodes: {
        a: q("ren", "thinking", "Theo stopped being funny last week. His dog is ill. I noticed that I didn't want to sit with him. So was he ever my friend?", [
          c("Yes. You had fun, and that's real.", ["fun", "real", "yes"], "b1", "You said that fun was enough to make it real."),
          c("Not much of one, it seems.", ["not much", "seems"], "b2", "You told Ren that it wasn't much of a friendship."),
          c("Go and sit with him, then ask.", ["sit", "go and"], "b3", "You sent Ren to sit with him first.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "Real while it lasted. What did Ren like, then: Theo, or laughing?", [
          c("Laughing. Any joker would have done.", ["laughing", "joker", "any"], "c", "You said that it was the laughing that Ren liked."),
          c("Theo. Those jokes are who he is.", ["theo", "who he is"], "c", "You said that the jokes are part of who Theo is."),
          c("Both. You can't split them.", ["both", "split"], "c", "You said that the person and the fun can't be split.")],
          c("", [], "c", "You looked for what Ren really liked.")),
        b2: q("kurenai", "thinking", "That's a hard thing to say of someone after one bad week. What would change your mind?", [
          c("If Ren goes to him anyway.", ["goes", "anyway"], "c", "You would change your mind if Ren went to him anyway."),
          c("Nothing. It rested on jokes.", ["nothing", "rested"], "c", "You held that it only ever rested on jokes."),
          c("If Theo would do it for Ren.", ["would do", "for ren"], "c", "You wanted to know what Theo would do for Ren.")],
          c("", [], "c", "You looked for a better test.")),
        b3: q("ren", "conceding", "Fine. Say I go, and he's no fun at all, and I stay. What does that make us?", [
          c("On the way to the better kind.", ["way", "better"], "c", "You saw one kind of friendship turning into another."),
          c("What you always were: friends.", ["always", "were"], "c", "You said that they had been friends all along."),
          c("It makes you kind. That's not the same.", ["kind", "same"], "c", "You kept kindness and friendship apart.")],
          c("", [], "c", "You named what staying would make them.")),
        c: q("kurenai", "curious", "Now suppose that somebody else has Theo's heart and better jokes. Should Ren swap?", [
          c("No. They haven't got the years.", ["years", "history"], "e1", "You wouldn't swap, because of the years between them."),
          c("No. You don't rank your friends.", ["rank", "dont"], "e2", "You wouldn't swap, because friends aren't for ranking."),
          c("If character is all, why not?", ["character", "why not"], "e3", "You followed the argument all the way to a swap.")],
          c("", [], "e1", "You answered Kurenai in your own words.")),
        e1: end("kurenai", "pleased", "Then history is part of the answer, and good character isn't the whole of it. See whether your position says so."),
        e2: end("kurenai", "thinking", "Then something about this one person matters, beyond any list of good points. Try to say what it is. That is the hard part."),
        e3: end("ren", "sceptical", "I followed that too, and I don't like where it stops. Either the argument has a hole in it, or friendship isn't about being good.")
      } }
  });

  /* ================= P1.8 Whose virtues? The objections ================= */
  C({ id: "action-guidance-problem", name: "The action-guidance problem", lesson: "P1.8", gist: "Virtue ethics says what sort of person to be. Does it ever say what to do?",
    keyPoints: ["It is an objection to building ethics on virtues", "\"Be a good person\" doesn't tell you what to do today", "\"Do what a wise person would do\" is little help if you aren't wise", "One reply: words like honest and cruel already guide you", "The hard cases left are the ones where virtues clash"],
    cards: [["What is the action-guidance problem?", "The objection that virtue ethics says what sort of person to be, and doesn't tell you what to do."],
      ["How does Rosalind Hursthouse reply to the action-guidance problem?", "Each virtue and vice gives a rule: do what is honest, don't do what is cruel, and so on."],
      ["When does \"do what is honest, do what is kind\" stop helping?", "When the two pull apart. Then you need judgement about this very case."]],
    links: [{ to: "virtue", type: "is an objection to" }, { to: "phronesis", type: "is one reason for" }] });
  C({ id: "cultural-relativism", name: "Cultural relativism", lesson: "P1.8", gist: "The claim that right and wrong hold only within a culture, with no standard above them all.",
    keyPoints: ["It says that right and wrong hold only within a culture", "It says more than \"cultures disagree\", which is only a report", "Disagreement alone doesn't prove it", "It warns us not to take our own habits for the truth", "It makes it hard to say that your own culture is wrong"],
    cards: [["What does cultural relativism claim?", "That right and wrong hold only within a culture, and that no standard stands above all cultures to settle it."],
      ["\"Cultures disagree about right and wrong\" and cultural relativism: what is the difference?", "The first reports what people think. The second says that no view is right beyond its own culture.", "distinction"],
      ["Why is a reformer a problem for cultural relativism?", "If right means what your culture approves, then anyone who calls its customs wrong is mistaken by definition. That seems too quick."]],
    confusables: ["moral-disagreement"], links: [{ to: "moral-disagreement", type: "starts from" }, { to: "is-ought-gap", type: "has to cross" }] });
  R("action-guidance-problem", {
    explain: { q: "Explain to a friend why some people say that virtue ethics doesn't tell you what to do, and how it can answer." } });
  R("cultural-relativism", {
    explain: { q: "Explain to a friend what cultural relativism says, and why \"people disagree\" isn't enough to prove it." } });
  L({ id: "P1.8", n: 8, unit: "P1.U1", title: "Whose virtues? The objections", kind: "contested",
    can: "State the two strongest objections to virtue ethics, answer each at its best, and say where you stand.",
    concepts: ["action-guidance-problem", "cultural-relativism"], main: "cultural-relativism", sittings: [2],
    prompt: { q: "Can Aristotle's way of doing ethics guide people everywhere?", options: ["Yes: human lives have enough in common", "Partly: the virtues are shared, but not their local shape", "No: each society has virtues of its own", "No: even at home, it doesn't tell you what to do"] },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "The boat club gives one cup a year, for good character. It's down to two. \"I was the best rower here,\" says Halle, \"and I worked for it.\" It's true. Jonah steers better than anyone they have ever had. \"It was nothing,\" he says. \"Anybody could have done it.\" Half the committee wants to give it to Halle because of what she said. The other half wants Jonah, for the same reason." },
        { vote: { q: "Going by those words, who shows the better character?", options: ["Halle, who knows what she is worth", "Jonah, who doesn't claim it", "It depends on where they grew up", "Words like that can't tell us"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Objection one: what do I actually do?" },
        { p: "Virtue ethics starts with \"What sort of person should I be?\" But you came with a different question. You have to do something, and it is nearly nine o'clock." },
        { list: ["\"Do what a good and wise person would do.\" You aren't sure that you are one.", "\"Then copy somebody who is.\" You would need to be wise to pick the right person.", "\"Then be brave, honest and kind.\" Today, honest and kind point in different directions."] },
        { p: "This is the action-guidance problem. The complaint isn't that virtue doesn't matter. It is that virtue isn't an answer." },
        { h: "Objection two: whose list is it?" },
        { p: "Going by those words, Aristotle would find more fault with Jonah than with Halle. To claim just what you have, no more and no less, is a virtue for him (IV.7). So is knowing your own worth when it is great. Ross calls that one \"pride\"." },
        { callout: { t: "Aristotle, Nicomachean Ethics IV.3, trans. W. D. Ross", body: "\"Now the man is thought to be proud who thinks himself worthy of great things, being worthy of them…\" Someone who claims less than they deserve he calls \"unduly humble\"." } },
        { p: "Many other traditions, religious ones among them, put humility near the top of the list. So is there one list for everybody, or one for each place?" },
        { table: { head: ["The claim", "What kind of claim it is"], rows: [["\"Cultures disagree about what is good.\"", "A report. You can go and check it"], ["\"So nothing is good beyond its own culture.\"", "Cultural relativism. No survey can show it by itself"]] } },
        { p: "People have disagreed about the shape of the Earth too. A disagreement may mean that nobody is right, or only that somebody is wrong." },
        { concepts: ["action-guidance-problem", "cultural-relativism"] }
      ] },
      { t: "The case", blocks: [
        { h: "A reply to the first: the words are the rules" },
        { p: "Rosalind Hursthouse (1999) says that virtue ethics has plenty of rules. Every virtue gives one: do what is honest. Every vice gives one too: don't do what is cruel. And our list of vices is very long." },
        { p: "Try it. Halle's friend Bea missed training, and asks Halle to tell the coach that she was there." },
        { table: { head: ["Halle asks", "What it tells her"], rows: [["Would it be honest?", "No. That is a strong reason against"], ["Would refusing be disloyal?", "Not if she tells Bea first, and to her face"], ["Would it be unfair to the others?", "Yes. They got up at six"], ["Am I only afraid that she'll be cross?", "A little. That is a poor reason to lie"]] } },
        { list: ["That is a good deal of guidance, and she didn't have to be a saint to use it.", "It didn't come as one line to obey. She still had to weigh the answers."] },
        { h: "A reply to the second: the same lives, the same needs" },
        { p: "Martha Nussbaum (1988) starts somewhere else. Forget the lists. Look at what every human life has in it." },
        { table: { head: ["Everybody has to deal with", "So everybody needs a way to do it well", "It may look like"], rows: [["Danger and fear", "Courage", "Fighting here, refusing to fight there"], ["Food, drink and comfort", "Self-control", "A fast here, a shared feast there"], ["Things to share out", "Justice", "Equal shares here, larger shares for elders there"]] } },
        { p: "On this view the question is shared, and people can argue about the best answer. Nussbaum allows that there may sometimes be more than one good answer." },
        { evidence: { tag: "debated", t: "Seven kinds of helping, in 60 societies", body: "Three researchers went through written descriptions of 60 societies. They looked for seven kinds of behaviour, such as helping family, returning favours, being brave and sharing fairly. Of the 962 times that the texts judged such behaviour, they called it good 961 times. That doesn't settle the matter. Not every society's texts mentioned all seven, and visiting researchers wrote them. And what people call good may still not be good.", src: "Curry, Mullins & Whitehouse 2019" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "The best case for relativism" },
        { list: ["The labels match because they say so little. \"Be brave\" is shared. Who must be brave, and for whom, is the whole quarrel.", "Aristotle took his own city's habits for human nature. In the Politics (Book I) he argued that some people are slaves by nature, and that men are by nature fitter to lead than women.", "Many others have \"found\" that their own way was everybody's. A little doubt would have saved a lot of harm.", "A relativist can still praise a reformer. Often she calls her people back to something that they already believe, and shows them that they aren't living up to it."] },
        { h: "The best case against it" },
        { list: ["If \"right\" only means \"what my culture approves\", then the first people to attack slavery, in a place that approved of it, were mistaken by definition. James Rachels (1986) presses this kind of point.", "Which culture is yours? Your family, your town, your faith and your friends may not agree.", "\"So we should respect every culture\" is a rule for everybody. Relativism can't give you that rule. You have to bring it with you."] },
        { h: "What about Aristotle's mistakes?" },
        { p: "Both sides use them. One side says: see what comes of trusting one man's list. The other says: we can call it a mistake only if there is something to be mistaken about. And his own question, what a human life needs to go well, is a good tool for finding it." },
        { h: "And the first objection?" },
        { p: "A defender can say that every theory needs judgement in the end. A rule doesn't tell you when it applies. A critic can answer that a clear rule at least lets others see when you have broken it, and \"I judged it best\" doesn't." },
        { callout: { t: "Where they really disagree", body: "Not about whether cultures differ. They do. The question is whether, when two people disagree about how to live, there is anything for one of them to be wrong about." } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "Which of these is cultural relativism, and not only a report?", options: ["People in different places praise different things", "What is right is right only within a culture", "Most people grow up with their parents' values"], a: 1,
        why: ["That is a report about people. Someone who believes in one right answer for all can agree with it.", "It says something about right itself: that nothing makes it so beyond a culture.", "That is a report too, about how values are passed on. It doesn't say whether they are right."] },
      { q: "Apply · Nadia knows that a teammate cheated in a race. \"I just ask what a good person would do,\" she says, \"and I get nowhere.\" Which question would move her on most?", options: ["What would Aristotle have done about a race like this?", "Which kind of person do I want to be when I'm older?", "Is staying quiet loyal here, or is it only cowardly?"], a: 2, apply: true, concept: "action-guidance-problem",
        why: ["That is \"copy a wise person\" again. She would have to guess what he would say.", "It's a fine question, but it's the one that left her stuck. She has to act this week.", "The names of virtues and vices are sharper than \"good\". This one gives her something to look at."] },
      { q: "Apply · \"Every culture has its own right and wrong,\" says Rui. \"So everyone, everywhere, must respect every culture.\" What is the trouble?", options: ["His last step is a rule for all cultures", "Cultures don't really differ in what they value", "Respect isn't a value that anyone shares"], a: 0, apply: true, concept: "cultural-relativism",
        why: ["If nothing holds beyond a culture, \"everyone must respect\" doesn't either. He may be right about respect, but not for this reason.", "They do differ, at least in part. That isn't where his argument goes wrong.", "Plenty of people value it. The trouble is that his first line doesn't allow him to demand it of everyone."] },
      { q: "Apply · \"Two honest, kind people can still disagree about what to do,\" says a critic. \"So virtue ethics is no use.\" What is the best reply?", options: ["People who are truly good never disagree about anything", "So can two people who follow the same rule", "Then one of them can't be as kind as they seem"], a: 1, apply: true, concept: "action-guidance-problem",
        why: ["Nobody can show that, and it doesn't look true. Good people do disagree.", "Rules need reading as well. This doesn't remove the problem, but it shows that everybody has it.", "That saves the theory by blaming a person. We have been told nothing against either of them."] },
      { q: "Apply · In one village the host gives a guest the best food. In the next, a guest brings food to the host. Both villages call it generous. What does this show most clearly?", options: ["That generosity is only a word, with nothing behind it", "That one village has got generosity the wrong way round", "That one value can be shown in more than one way"], a: 2, apply: true, concept: "cultural-relativism",
        why: ["Both of them mean something by it: giving to others gladly. The word has the same job in each.", "Nothing here shows a mistake. Either custom can be a way to give gladly.", "They differ in the custom and agree on the value. That is a difference, and it isn't yet relativism."] }
    ],
    stories: "When you build a people for a story, don't give them strange virtues. Give them yours, in a different order. A place where loyalty always beats honesty will feel foreign, and it will make sense.",
    ref: "Objection one: \"be good\" doesn't say what to do. Reply: \"honest\", \"cruel\" and \"cowardly\" say a lot, and judgement does the rest. Objection two: whose list? Cultures differ, but that is a report. Relativism adds that nothing is right beyond a culture, and that needs an argument of its own.",
    dialogue: { id: "P1.8", title: "What do I do on Monday?", start: "a",
      nodes: {
        a: q("ren", "sceptical", "\"Do what a wise person would do.\" I'm not wise yet, so it's no help. What do I do on Monday?", [
          c("Name the vice, and avoid it.", ["vice", "avoid", "name"], "b1", "You told Ren to name the vice and avoid it."),
          c("Ask somebody wiser than you.", ["ask", "wiser"], "b2", "You sent Ren to somebody wiser."),
          c("You're right. It gives you nothing.", ["right", "nothing"], "b3", "You agreed with Ren that it gives him nothing.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "Good. Don't be cruel, and don't be a coward. Now suppose the truth would be cruel, and saying nothing would be cowardly.", [
          c("Find a way that's neither.", ["find", "neither"], "c", "You looked for a way to avoid both vices."),
          c("Then the words have run out.", ["words", "run out"], "c", "You said that the words can run out."),
          c("Tell the truth, even so.", ["truth", "tell"], "c", "You put the truth first.")],
          c("", [], "c", "You faced two vices at once.")),
        b2: q("ren", "thinking", "My grandmother is the wisest person I know. A friend of mine has one too, and she'd tell him the opposite. Who's right?", [
          c("Listen to the reasons they give.", ["reasons", "listen"], "c", "You wanted to hear the reasons first."),
          c("Yours. She knows your life.", ["yours", "life"], "c", "You trusted the one who knows Ren's life."),
          c("Both, each in their own home.", ["both", "home"], "c", "You said that each could be right at home.")],
          c("", [], "c", "You weighed one wise person against another.")),
        b3: q("kurenai", "thinking", "Would a rule give him more? \"Never lie.\" Somebody still has to see what counts as a lie.", [
          c("Yes. A rule is clearer, at least.", ["clearer", "yes"], "c", "You held that a rule is clearer."),
          c("So everybody needs judgement.", ["everybody", "judgement"], "c", "You saw that every rule needs judgement."),
          c("Then no theory is any help.", ["theory", "no"], "c", "You doubted that any theory helps.")],
          c("", [], "c", "You compared virtues with rules.")),
        c: q("kurenai", "curious", "Now go further from home. Somewhere, people praise what you were taught to be ashamed of. Is one of you wrong?", [
          c("Yes, one of us could be.", ["could be", "yes"], "e1", "You said that one side could be wrong."),
          c("No. Each place has its own right.", ["each", "place", "own"], "e2", "You said that each place has its own right."),
          c("Perhaps it's one virtue, shown two ways.", ["perhaps", "virtue", "ways"], "e3", "You looked for one virtue under two customs.")],
          c("", [], "e1", "You answered Kurenai in your own words.")),
        e1: end("kurenai", "curious", "Then there is something to be wrong about. The harder question is how you would find out, and whether you'd notice if it was you."),
        e2: end("kurenai", "thinking", "That is generous, and it has a price. You can't call your own place wrong either, and one day you may need to."),
        e3: end("ren", "amused", "One virtue in two coats. I like that. But when the coats don't match the weather, somebody still has to say so.")
      } }
  });

  /* ================= P1.9 Checkpoint: does Aristotle explain what makes a life good? ================= */
  L({ id: "P1.9", n: 9, unit: "P1.U1", title: "Checkpoint: does Aristotle explain what makes a life good?", kind: "checkpoint",
    can: "Use Aristotle's ideas on one whole life, and say what they explain and what they leave out.",
    concepts: [], main: null,
    pages: [
      { t: "Edda's last day at the boat club", blocks: [
        { h: "Saturday, the boathouse" },
        { story: "Edda Marlow has run the boat club for forty years, and today she hands over the keys. There is cake. There are speeches. \"So was it a good life?\" says Ren, with his mouth full. \"It isn't over,\" says Kurenai. \"But we can look at how it's going.\" She opens Edda's old log book." },
        { h: "What people say about her" },
        { table: { head: ["Who", "What they say"], rows: [
          ["Her great-nephew", "\"She was cold, wet and tired half the time. All that counts is whether she enjoyed it.\""],
          ["Her brother", "\"Our family have always been lawyers. She had the mind for it, and she spent it on boats.\""],
          ["Tobias, a friend", "\"I once told her that she'd been hard on a beginner. She was furious. Next morning she said sorry to him.\""],
          ["A guest from abroad", "\"Where I come from, nobody would praise you for staying in one village.\""]] } },
        { h: "What her log book shows" },
        { list: [
          "At nine she was afraid of the water. Her aunt took her out every morning until she wasn't.",
          "She was offered a job in the city at twice the pay, and she turned it down.",
          "Most weeks for forty years, she stayed late to teach whoever turned up.",
          "The club has a rule: nobody rows in a flood. One night in a flood she stopped a man from going out for his empty boat. An hour later she went out herself, for a child on a raft. She was trained for it, and roped to the bank.",
          "Every winter she decided to write to her brother. Every winter she put it off, and was sorry in the spring."] },
        { p: "Nobody is asking you to give her a mark. You have to say what Aristotle would see in this life, and whether he sees enough." }
      ] }
    ]
  });
  M.checkpoint({ unit: "P1.U1", title: "Living well checkpoint · Edda's last day at the boat club",
    concepts: ["ethics-question", "moral-disagreement", "eudaimonia", "final-end", "function-argument", "is-ought-gap", "virtue", "habituation", "golden-mean", "phronesis", "akrasia", "friendship-of-virtue", "action-guidance-problem", "cultural-relativism"],
    cards: ["ethics-question:0", "moral-disagreement:0", "eudaimonia:0", "final-end:0", "function-argument:0", "is-ought-gap:0", "virtue:0", "habituation:0", "golden-mean:0", "phronesis:1", "akrasia:1", "friendship-of-virtue:0", "action-guidance-problem:0", "cultural-relativism:1"],
    apply: [
      { q: "\"She was cold, wet and tired half the time,\" says her great-nephew. \"That can't be a good life.\" What would Aristotle answer?", options: ["It was good only on the days that she enjoyed", "What counts is how she has lived, year on year", "He would agree, as a good life is one without pain"], a: 1, concept: "eudaimonia",
        why: ["That would make it a feeling that comes and goes. He means something you do, over a whole life.", "Living and acting well is what he is asking about. Cold mornings don't settle that.", "He does think that a good life is pleasant to the person living it. He never says that it has no hard days."] },
      { q: "\"A good boat floats and steers well,\" says Ren. \"So a good human being…\" How would Aristotle finish it?", options: ["…lives by reason, and does that well.", "…does a job better than others can.", "…stays strong and healthy for longest."], a: 0, concept: "function-argument",
        why: ["He looks for what is special to human beings, and finds it in a life guided by reason.", "A job is one part of a life. He wants what a human being is for, not what a boat-keeper is for.", "Plants and animals grow and stay healthy too. He sets that aside, since it isn't special to us."] },
      { q: "\"Our family have always been lawyers,\" says her brother. \"So she ought to have been one.\" What does his argument still need?", options: ["More examples of lawyers from the family's past", "Nothing more, as long as the first part is true", "A reason to do as the family has always done"], a: 2, concept: "is-ought-gap",
        why: ["A longer list only makes the \"is\" surer. It never turns into an \"ought\".", "Even if every one of them was a lawyer, that is a fact about them. It doesn't say what she should do.", "That is the missing premise. Once it is said aloud, you can ask whether it is a good one."] },
      { q: "Which of these would be the best sign that Edda's generosity is a virtue, and not only one kind act?", options: ["She has gladly stayed late, year on year", "She once gave a beginner her own dry coat", "She taught more people than anyone else did"], a: 0, concept: "virtue",
        why: ["A virtue is a settled part of a character. It shows in what someone does again and again, and is glad to do.", "It was kind. One act can come from a good mood, or from being watched.", "A large number could have other reasons, such as wanting to be admired. How and why she did it matters more."] },
      { q: "At nine she was afraid of the water. Every morning she went out with her aunt, until she wasn't. How would Aristotle describe it?", options: ["She had been brave all along, and only found it out", "She learned what courage is, and the rest followed", "She became brave by doing what brave people do"], a: 2, concept: "habituation",
        why: ["He says that nobody is born with the virtues. We are born able to gain them.", "Knowing what courage is doesn't make anyone brave, just as knowing music theory doesn't make a player.", "We learn it the way that we learn to play an instrument: by doing it, well, and often."] },
      { q: "In the flood she stopped the man from going out for his boat. Then she went out herself for the child. Did she contradict herself?", options: ["Yes, since courage asks for the same act each time", "No, since each act fitted what was at stake", "Yes, since the mean is halfway between two dangers"], a: 1, concept: "golden-mean",
        why: ["Courage is about the right amount of risk, for the right reason. That isn't one fixed act.", "Risking a life for an empty boat is rash. Taking a careful risk for a child isn't. The mean moves with the case.", "The mean isn't a midpoint you can measure. It is what is right for this person in this case."] },
      { q: "\"Nobody rows in a flood\" is the club's rule. Which of these shows practical wisdom about it?", options: ["Seeing that the rule wasn't made for this case", "Keeping to it that night, because a rule is a rule", "Scrapping it next day, since she had to break it"], a: 0, concept: "phronesis",
        why: ["The rule is there to save lives. She saw that this once, with her training, a rope and a child in danger, keeping it would do the opposite.", "That is safe from blame, and it stops looking. Somebody has to see what the rule is for.", "One rare case doesn't make it a bad rule. On most nights it is still the right thing to do."] },
      { q: "Each winter she decided to write to her brother, and put it off, and was sorry. What is the best name for it?", options: ["A vice, as she no longer saw any reason to write", "Self-control, as she held back from writing to him", "Akrasia, as she went against her own judgement"], a: 2, concept: "akrasia",
        why: ["She did see a reason. She decided to do it every year, and was sorry when she hadn't.", "Self-control is feeling a pull and doing what you judge best all the same. She did the other thing.", "She judged that writing was best, was free to do it, and didn't. Someone fully wise, Aristotle thinks, would have written."] },
      { q: "Tobias told her that she'd been hard on a beginner. She was furious, and then she put it right. They are still friends. What does that suggest?", options: ["It rests on use, as he helps her to run the club", "It rests on character, and can bear the truth", "It rests on fun, so one quarrel couldn't end it"], a: 1, concept: "friendship-of-virtue",
        why: ["We aren't told that he helps. And a friend for use has little reason to risk a quarrel over somebody else.", "He wanted her to be fair, for her own sake and the beginner's. She could take it from him.", "There was no fun in that week. If fun were all they had, it was a good moment to stop."] },
      { q: "\"If I were Edda, I'd know what to do,\" says Ren. \"But I'm not.\" Which reply helps him most to decide something today?", options: ["\"Then do what she did, whatever the case is.\"", "\"Would it be cowardly? Would it be unkind?\"", "\"Wait until you've lived as long as she has.\""], a: 1, concept: "action-guidance-problem",
        why: ["She did two opposite things in one night. Copying the act misses what she saw.", "The names of the vices are something he can use now, before he is wise.", "Experience does help. But he has to act today, and that is just his complaint."] },
      { q: "\"Where I come from, nobody would praise you for staying in one village,\" says the guest. What has the guest shown so far?", options: ["That people there admire something different", "That a life can be good only in its own village", "That there is no such thing as a good life at all"], a: 0, concept: "cultural-relativism",
        why: ["It is a report about what is praised. What follows from it is a further question.", "That is cultural relativism. It may be true, but it takes more than one report to show it.", "People can disagree about something that has an answer. Disagreement alone doesn't prove that there is none."] },
      { q: "Two guests agree that she gave up the better-paid job, and that it did the village good. One says that she chose well. The other says that she owed more to her own talent. What is left between them?", options: ["A fact about her life, which the log book could settle", "A word that the two of them are using differently", "Which of two good things should have come first"], a: 2, concept: "moral-disagreement",
        why: ["They agree on the facts. Another page of the log book wouldn't move either of them.", "Nothing suggests that. They mean the same by \"job\", \"village\" and \"good\".", "Serving others and using your gifts are both good. They weigh them differently, and that is the real quarrel."] }
    ],
    map: { claims: ["Aristotle can explain why Edda's life is going well.", "Her life shows virtues at work over many years.", "In the flood she saw when to hold back, and when to go.", "She has a friend who likes her for who she is.", "She was cold, wet and tired half the time.", "Eudaimonia is living well, and not feeling good all day."],
      model: [{ t: 0, j: null, d: 0 }, { t: 1, j: "because", d: 1 }, { t: 2, j: "because", d: 2 }, { t: 3, j: "because", d: 1 }, { t: 4, j: "but", d: 1 }, { t: 5, j: "but", d: 2 }] },
    synthesis: { q: "Does Aristotle explain what makes Edda's life a good one? Answer in a few bullets. What is a good life, for him? Which facts about Edda fit, and how did she come to be like that? Is living by reason really what makes a human life good? Would his answer hold for someone whose people live quite differently? Finish with where you stand, and what would change your mind.",
      rubric: [
        { t: "Says what a good life is for Aristotle: living and acting well over a whole life, and not a feeling", concept: "eudaimonia", rung: "Explain" },
        { t: "Uses a fact about Edda to show a virtue, and says that it grew through practice", concept: "habituation", rung: "Explain" },
        { t: "Points to a moment when she had to judge the case, and says why a rule wasn't enough", concept: "phronesis", rung: "Explain" },
        { t: "Weighs the function argument: says why living by reason might, or might not, be what makes a human life good", concept: "function-argument", rung: "Evaluate" },
        { t: "Asks whether his answer would hold for people who live quite differently, and gives a reason either way", concept: "cultural-relativism", rung: "Evaluate" },
        { t: "Says where you stand, whichever side that is, and names something that would change your mind", concept: "eudaimonia", rung: "Evaluate" }] }
  });

  M.spine();
})();

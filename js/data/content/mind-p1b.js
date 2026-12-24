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
        { list: ["You want things to go well for them, even when you gain nothing.", "You can trust each other, because you have seen each other tested.", "It is slow: \"a wish for friendship may arise quickly, but friendship does not\" (VIII.3).", "It is rare. It takes time, and it takes two people worth it."] },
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
        { evidence: { tag: "debated", t: "Hours, not days", body: "Jeffrey Hall asked 355 adults who had just moved home about somebody new they had met, and followed 112 first-year students for some weeks. By his estimate, it took about 50 hours together to become casual friends, and more than 200 to become close ones. Hours spent working together counted for less. It is one researcher's estimate, and it rests on people's own guesses at the hours.", src: "Hall 2019, two studies" } }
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
        { p: "Dean Cocking and Jeanette Kennett (2000) think not. You can be a perfectly good friend to someone while helping them to do something wrong. If so, being a good friend and being a good person can come apart, and Aristotle's best kind isn't what makes a friendship close." },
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

  M.spine();
})();

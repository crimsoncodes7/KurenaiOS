/* Kurenai OS — data/content/mind-p1c.js
   Mind · Philosophy · P1.U2, Consequences and duties: P1.10 to P1.13 (docs/mind-plan.md §2.1). AUTHORED and original.
   Bentham, Mill, the case against the sum, and Kant's good will, on F2's page contract and blocks
   (js/data/content/mind-f2.js says what each part is). Bentham and Mill are quoted in their own English
   and Kant in T. K. Abbott's translation, all out of copyright and copied from the text; everything
   after 1930 is in our own words with its author, work and year. The scores in the worked sums are made up,
   and the pages say so. */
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

  /* ================= P1.10 Judge by the outcome ================= */
  C({ id: "consequentialism", name: "Consequentialism", lesson: "P1.10", gist: "What makes an act right is how good its results are.",
    keyPoints: ["An act is right or wrong because of its results", "Motives, rules and promises matter only through what they lead to", "It compares: what else could you have done, and how would that have turned out?", "Utilitarianism is the best-known kind: the good is happiness, and everyone's counts the same"],
    cards: [["What makes an act right, according to consequentialism?", "Its results: how good they are, compared with what else you could have done."],
      ["Consequentialism and utilitarianism: what is the difference?", "Consequentialism says that results decide what is right. Utilitarianism adds which results: happiness, with everyone's counted the same.", "distinction"],
      ["Why does a promise matter, on a consequentialist view?", "Only because of what keeping or breaking it leads to, such as trust, hurt or help."]],
    links: [{ to: "hedonic-calculus", type: "worked out by" }, { to: "rule-utilitarianism", type: "has a version" }, { to: "rights-as-limits", type: "challenged by" }, { to: "good-will", type: "contrasts with" }] });
  C({ id: "hedonic-calculus", name: "The hedonic calculus", lesson: "P1.10", gist: "Bentham's list of what to weigh in a pleasure or a pain, for everybody it reaches.",
    keyPoints: ["It weighs pleasures against pains", "It asks how strong, how long, how sure and how soon", "It asks what will follow: more of the same, or the opposite", "It counts everybody affected, and nobody counts for extra", "Bentham didn't expect anyone to work it out before every choice"],
    cards: [["What does the hedonic calculus weigh?", "All the pleasure and all the pain an act would bring, for everybody it affects."],
      ["In Bentham's list, what is the \"extent\" of a pleasure?", "How many people it reaches."],
      ["Did Bentham expect people to work through his list before every choice?", "No. He said so himself. It is a model to come as close to as you can."]],
    links: [{ to: "consequentialism", type: "puts into numbers" }, { to: "higher-pleasures", type: "questioned by" }] });
  R("consequentialism", {
    evaluate: judge("Nia finds a wallet with £40 in it. The owner is very rich, and would never notice. Nia thinks of giving the money to a food bank. In the end she hands the wallet in, money and all. \"Then you've just made the world a little worse,\" says her friend.",
      "Is her friend right?",
      "Takes a side, and says whether results are all that matters here",
      "Gives the best point for the other side",
      "Names a change to the story that would change your answer") });
  R("hedonic-calculus", {
    explain: { q: "Explain to a friend how Bentham would compare two ways of spending a Saturday, and what is hard about it." },
    evaluate: judge("A head teacher has £500 for the common room. Every pupil scores five ideas from 0 to 10, and she buys the one with the highest total: a table-tennis table. Three pupils who can't play say that nobody asked how much it mattered to them.",
      "Was that a good way to decide?",
      "Gives a verdict, and says what adding up the scores gets right or misses",
      "Gives the best point for the opposite verdict",
      "Suggests a decision this method would suit better, or worse") });
  L({ id: "P1.10", n: 1, unit: "P1.U2", title: "Judge by the outcome", kind: "explain",
    can: "Judge an act by its results, as Bentham would, and say what that leaves out.",
    concepts: ["consequentialism", "hedonic-calculus"], main: "consequentialism", sittings: [2],
    prompt: { q: "Explain to a friend what consequentialism says makes an act right, and what it says about motives and promises." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "One cinema ticket is left. \"I asked first,\" says Ren, \"so it's mine.\" Kurenai is counting something on her fingers. \"What are you doing?\" \"Working out who would enjoy it most.\" \"That isn't how tickets work!\" She looks up. \"Isn't it?\"" },
        { vote: { q: "What should decide who gets the ticket?", options: ["Who asked first", "Who would enjoy it most", "A coin toss: that's fair to both"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Look at what happens next" },
        { p: "Was it kind? Was it allowed? Had you promised? There are many ways to judge an act. One family of theories asks a single question: how did it turn out?" },
        { list: ["Consequentialism: an act is right because of how good its results are.", "It compares. What else could you have done, and how would that have gone?", "Motives, rules and promises matter only through what they lead to."] },
        { h: "Good results for whom, and of what kind?" },
        { p: "Jeremy Bentham (1748–1832), an English thinker and reformer of the law, gave a famous answer." },
        { callout: { t: "How his book opens", body: "\"Nature has placed mankind under the governance of two sovereign masters, pain and pleasure.\" (Bentham, An Introduction to the Principles of Morals and Legislation, 1789, ch. I)" } },
        { p: "His view is now called utilitarianism. It has three parts:" },
        { table: { head: ["Part", "What it says"], rows: [["Results", "They alone make an act right or wrong"], ["Happiness", "The good in a result is pleasure, and being free of pain"], ["Everyone", "Each person's happiness counts the same. Yours gets no extra weight."]] } },
        { callout: { t: "Why this was bold", body: "It counts a servant's pain exactly as it counts a king's. If a law makes more misery than happiness, being old or holy can't save it." } },
        { concepts: ["consequentialism", "hedonic-calculus"] }
      ] },
      { t: "The case", blocks: [
        { h: "Seven things to ask about a pleasure" },
        { p: "Bentham listed what to weigh. Later writers call his list the hedonic calculus. Try it on staying up all night with a new game." },
        { table: { head: ["Bentham's word", "What it asks", "The all-nighter"], rows: [["Intensity", "How strong is it?", "Very"], ["Duration", "How long will it last?", "One night"], ["Certainty", "How sure is it?", "Fairly: the reviews are good"], ["Propinquity", "How soon will it come?", "Now, which is why it tempts you"], ["Fecundity", "Will more of the same follow?", "Not much"], ["Purity", "Will it stay free of pain?", "No: think of tomorrow"], ["Extent", "How many people does it reach?", "You, and whoever meets you at breakfast"]] } },
        { h: "A Saturday in numbers" },
        { p: "You could go to the match with a friend, or help a neighbour who is moving house today. Bentham gave no units, so these scores are made up. Plus is pleasure, minus is pain." },
        { table: { head: ["Who", "You go to the match", "You help"], rows: [["You", "+6", "−2"], ["Your friend", "+3", "−1"], ["Your neighbour", "−5", "+9"], ["Total", "+4", "+6"]] } },
        { list: ["Looking only at yourself, you would go to the match.", "Counting everybody the same, you would help."] },
        { std: { premises: ["The right act is the one with the best results.", "Helping has better results than going to the match."], conclusion: "Helping is the right act." } },
        { p: "It is valid. So if you think the match was just as right, one of those two lines has to go. Which one?" }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"Nobody can do that sum\"" },
        { list: ["You can't see happiness, so where do the scores come from?", "Results run on for years. Which of them count?", "By the time you have added it up, the neighbour has moved."] },
        { evidence: { tag: "debated", t: "We aren't sure how things will make us feel", body: "Many studies find that people expect a good or bad event to affect them more, or for longer, than it does. How far this goes is argued over. One team found that part of the mistake came from the way people understood the question. Others replied that it is real all the same.", src: "Wilson & Gilbert 2005; Levine, Lench, Kaplan & Safer 2012; reply, Wilson & Gilbert 2013" } },
        { h: "Two replies" },
        { list: ["Bentham agreed about the sum. \"It is not to be expected that this process should be strictly pursued\" before every judgement, he wrote (the same book, ch. IV). The closer we come to it, the more exact we are.", "A test of what is right needn't be a method for deciding. A good diet is one that keeps you healthy. You don't take a blood test before every meal."] },
        { h: "\"I couldn't have known\"" },
        { p: "You lend a friend your bike, and it is stolen from her. Did you do wrong? Some consequentialists judge by what did happen. Others judge by what you had reason to expect." },
        { callout: { t: "The deeper worry", body: "Say the sum could be done perfectly. Would it be all that matters? A promise broken for a tiny gain, or one person hurt so that others can be happier: does a good total make those right? Keep that question for P1.12." } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "According to a consequentialist, what makes an act right?", options: ["The good motive that lay behind it", "The rule or the promise that it kept", "How good its results turn out to be"], a: 2,
        why: ["A good motive often leads to good results. On this view, that is the only reason to want one.", "Rules and promises count only through what keeping them leads to.", "Results are the whole test: how good they are, set against what else you could have done."] },
      { q: "Bentham asks about the \"fecundity\" of a pleasure. What does he want to know?", options: ["Will more pleasures like it follow?", "Is it strong enough to drown out a pain?", "How many other people will be able to share it?"], a: 0,
        why: ["Learning to swim has it: one pleasure that leads to many more.", "Strength is what he calls intensity.", "That is extent, the last question on his list."] },
      { q: "Apply · Two people each give £10 to the same charity, with exactly the same results. One is moved by kindness. The other is showing off. What would a strict consequentialist say?", options: ["The kind one did right and the other did wrong", "The two gifts were equally good", "Neither gift counts, because £10 changes so little"], a: 1, apply: true, concept: "consequentialism",
        why: ["That is a natural thought, and P1.13 makes a case for it. But it judges the motive, not the results.", "Same results, same verdict. She might still say that kindness is a better habit to have, because of what it leads to.", "Small results are still results. £10 does a little more good than nothing."] },
      { q: "Apply · You are planning a birthday. A surprise party would be +10 if she loves it and −6 if she hates it, and it is an even chance. A quiet dinner is a sure +4. Going by the sum, which should you choose?", options: ["The party: +10 is the best result of all", "Either: the two come out exactly level", "The dinner: the party averages only +2"], a: 2, apply: true, concept: "hedonic-calculus",
        why: ["That looks at the best case and forgets how sure it is.", "Half of +10 and half of −6 make +2. The dinner's +4 is ahead.", "Half of +10 is +5, and half of −6 is −3. That leaves +2, against a sure +4."] },
      { q: "Apply · It is one in the morning. Sam scores his loud music: strong, long and certain. \"The sum says yes,\" he decides. What did he leave out?", options: ["Intensity: how strong his own pleasure is", "Extent: everyone else it reaches", "Propinquity: how soon the pleasure will come"], a: 1, apply: true, concept: "hedonic-calculus",
        why: ["He counted that. It is the first thing he scored.", "The people next door are in the sum too, and at one in the morning their score won't be a plus.", "It would come at once. That isn't what is wrong with his sum."] }
    ],
    stories: "A ruler who really does want the most happiness makes a better antagonist than one who is merely cruel. Give her the right total and let your hero love somebody on the wrong side of it.",
    ref: "Consequentialism: results make an act right. Utilitarianism: the results that count are happiness, and everyone's counts the same. The hedonic calculus: how strong, how long, how sure, how soon, what follows, how many. A standard to aim at, not a sum to do every time.",
    dialogue: { id: "P1.10", title: "The last ticket", start: "a",
      nodes: {
        a: q("ren", "serious", "I asked first. Why should it matter who would enjoy the film more?", [
          c("More enjoyment is a better result.", ["enjoy", "better", "result"], "b1", "You told Ren that the better result should win."),
          c("It shouldn't. First come, first served.", ["first", "served", "shouldnt"], "b2", "You stood by the rule: first come, first served."),
          c("You could ask what's fair instead.", ["fair", "instead"], "b2", "You asked what was fair, not what felt best.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("ren", "sceptical", "Then the person who gets most excited always wins! Doesn't that seem odd?", [
          c("Yes. It rewards making a fuss.", ["yes", "fuss", "reward"], "c", "You saw that the sum could reward whoever makes the most fuss."),
          c("No, if they really would be happier.", ["no", "really", "happier"], "c", "You held on: real happiness should count, whoever has it.")],
          c("", [], "c", "You thought about who the sum would favour.")),
        b2: q("kurenai", "curious", "Why do we have that rule at all? What would queues be like without it?", [
          c("Chaos. The rule keeps the peace.", ["chaos", "peace", "keeps"], "c", "You defended the rule by what it does for everyone."),
          c("Unfair, even if nobody minded.", ["unfair", "nobody", "minded"], "c", "You said that fairness counts even when nobody minds.")],
          c("", [], "c", "You looked at what the rule is for.")),
        c: q("kurenai", "thinking", "Suppose I told Ren that he could have the ticket. Now I find that you would enjoy it a little more. Do I take it back?", [
          c("No. You gave him your word.", ["word", "gave"], "e1", "You said that her word should hold, even for a slightly smaller total."),
          c("Yes. The total is what counts.", ["total", "counts", "yes"], "e2", "You followed the total, and took the ticket back."),
          c("No. Nobody would trust you next time.", ["trust", "next", "nobody"], "e3", "You counted the trust that a broken promise would cost.")],
          c("", [], "e1", "You weighed a promise against a slightly better result.")),
        e1: end("kurenai", "pleased", "Then you think a promise has some weight of its own. A consequentialist has to explain that away. P1.12 will ask whether they can."),
        e2: end("ren", "surprised", "At least you mean it! Remind me to get your promises in writing."),
        e3: end("kurenai", "pleased", "That is a consequentialist's answer. You kept the promise because of what breaking it would do. See how far that can stretch.")
      } }
  });
  M.spine();
})();
